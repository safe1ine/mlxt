# Continuous Batching：实现（v2）

本讲要解决的问题：让多个请求共享一次前向，随到随走。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

v1 的 decode 每步约 65 ms，几乎全花在把 3 GB 的权重从内存读一遍上，而这一遍读取只为一个请求算出一个 token。第 70 讲算过：decode 是读内存受限的，batch 里多放几个请求，读一遍权重就能同时为它们各算一个 token，每步的耗时并不会按请求数成比例增长。

v1 的 `generate(prompt)` 一次只能接一个请求。这一讲把引擎改成真正的“服务”：请求随时进队列，引擎一步一步地跑，**每一步由调度器决定 batch 里有谁**；生成完的请求立刻离开，空出的位置马上给等着的请求，这就是第 74 讲的 continuous batching。

![miniinfer 的架构](assets/figures/126-0.png)

## 设计：从“一个循环”到“一步一步”

v1 的结构是“一个请求从头跑到尾”。要同时服务多个请求，得把这个循环拆开：

- **请求要有自己的状态**。每个请求处在不同的阶段：有的还在排队，有的刚进来要做 prefill，有的已经生成了 50 个 token。每个请求自己记住 token 序列、已经算进缓存的位置数、状态和它的 KV Cache。这就是 `Sequence`。
- **每一步做什么由调度器决定**。调度器维护两个队列：等待中的和运行中的。每一步，运行中的请求各 decode 一个 token；batch 里还有空位，就从等待队列放新请求进来做 prefill。
- **引擎只负责“执行一步”**。`step()`：问调度器要这一步的 batch，把所有请求要算的 token 拼成一批送进模型，采样，更新每个请求，生成完的交给调度器移出。

模型这一侧的问题是：一个 batch 里的请求长度各不相同，prefill 的请求一次送进几十个 token，decode 的只有一个。常见的做法是**把所有请求这一步的 token 首尾相接拼成一维**，再记下每个请求占其中哪一段。线性层、RMSNorm、SwiGLU 都是逐 token 的，拼起来直接一次算完，batch 的收益就在这里；只有注意力要按段分开，每个请求只和自己的上下文做注意力。这种“拼成一维”的格式叫 varlen（变长），vLLM、nano-vllm 都是这样组织 batch 的。

用一个例子看拼出来的样子：请求 A 正在 decode，已有 20 个 token；请求 B 刚进来，提示 6 个 token。

```text
tokens = [A 的第 20 个 token,  B 的 6 个提示 token]      共 7 个
pos    = [19,                 0, 1, 2, 3, 4, 5]
segs   = [(0, 1, A 的缓存),   (1, 7, B 的缓存)]           每个请求占 tokens 的哪一段
```

模型算完，A 取拼起来后第 0 行、B 取第 6 行的打分，各自得到下一个 token。

## sequence.py：一个请求的全部状态

**代码走读：`v2/sequence.py`**

```python
"""一个请求在引擎里的全部状态。"""
from enum import Enum, auto
from itertools import count

class Status(Enum):
    WAITING = auto()     # 还没进 batch
    RUNNING = auto()     # 在 batch 里，每步生成一个 token
    FINISHED = auto()    # 生成完了

class Sequence:
    _ids = count()

    def __init__(self, prompt_ids, max_new_tokens):
        self.id = next(Sequence._ids)
        self.tokens = list(prompt_ids)          # 提示 + 已生成的 token
        self.num_prompt = len(prompt_ids)
        self.max_new_tokens = max_new_tokens
        self.num_computed = 0                   # 有多少个位置的 K、V 已经在缓存里
        self.status = Status.WAITING
        self.cache = None                       # 进入 batch 时才分配 KV Cache

    @property
    def num_generated(self):
        return len(self.tokens) - self.num_prompt

    def new_tokens(self):
        # 这一步要送进模型的 token：prefill 时是整个提示，decode 时是最后生成的那一个
        return self.tokens[self.num_computed:]
```

**代码步骤**

1. **三种状态**（第 6–9 行）

   等待（还没进 batch）、运行（在 batch 里，每步生成一个 token）、结束。下一版加上抢占后，运行中的请求还可能退回等待。

2. **要记的东西**（第 15–22 行）

   `tokens` 是提示加上已生成的全部 token；`num_prompt` 记提示有多长，用来区分哪些是生成的。

   **`num_computed` 是这个类里最重要的数**：有多少个位置的 K、V 已经写进了缓存。刚进来时是 0；prefill 之后等于提示长度；之后每步加一。第 125 讲说过，缓存总是比 token 序列少最后一个位置（刚生成的 token 还没送进模型）。

3. **这一步要送进模型的 token**（第 28–30 行）

   就是 `tokens[num_computed:]`：还没进缓存的那些。刚进来时是整个提示（prefill），之后每步正好是最后一个 token（decode）。同一个式子统一了两种情况，调度器和引擎都不用区分“这是 prefill 还是 decode”。

## scheduler.py：每一步谁进 batch

**代码走读：`v2/scheduler.py`**

```python
"""v2：continuous batching 的调度器。每一步都重新决定 batch 里有谁。"""
from collections import deque
from sequence import Status

class Scheduler:
    def __init__(self, max_num_seqs=8, max_num_tokens=2048, static=False, kv_budget=None):
        self.max_num_seqs = max_num_seqs        # batch 里最多几个请求（同时占几份 KV Cache）
        self.max_num_tokens = max_num_tokens    # 一步最多送进模型多少个 token（限制 prefill 的大小）
        self.static = static                    # True：静态批处理，等整批都结束才放新请求进来
        self.kv_budget = kv_budget              # KV Cache 最多能放多少个位置（None 表示不限）
        self.kv_reserved = 0                    # 已经分出去的位置数：每个请求按“提示 + 最大输出”预留
        self.waiting, self.running = deque(), []

    def add(self, seq):
        self.waiting.append(seq)

    def schedule(self):
        # 1. 正在运行的请求，这一步各 decode 一个 token
        batch = list(self.running)
        budget = self.max_num_tokens - len(batch)
        # 2. 有空位就从等待队列里放新请求进来，这一步做它们的 prefill
        can_admit = not (self.static and self.running)
        while can_admit and self.waiting and len(batch) < self.max_num_seqs:
            seq = self.waiting[0]
            if seq.num_prompt > budget:         # 这一步的 token 预算不够了，下一步再说
                break
            need = seq.num_prompt + seq.max_new_tokens
            if self.kv_budget is not None and self.kv_reserved + need > self.kv_budget:
                break                           # KV Cache 的空间不够预留一整份了
            self.kv_reserved += need
            self.waiting.popleft()
            seq.status = Status.RUNNING
            self.running.append(seq)
            batch.append(seq)
            budget -= seq.num_prompt
        return batch

    def finish(self, seq):
        seq.status = Status.FINISHED
        self.running.remove(seq)
        seq.cache = None                        # 释放这个请求的 KV Cache
        self.kv_reserved -= seq.num_prompt + seq.max_new_tokens

    def has_work(self):
        return bool(self.waiting or self.running)
```

**代码步骤**

1. **几个上限**（第 7–13 行）

   `max_num_seqs`：batch 里最多几个请求，也就是同时占着几份 KV Cache。`max_num_tokens`：一步最多送进模型多少个 token，防止一下子放进好几个长提示，让这一步变得很慢（第 77 讲的思路）。

   `static` 打开时是静态批处理，用来对比。`kv_budget` 限制 KV 一共能放多少个位置，第 127 讲对比分页时用。

2. **先排运行中的请求**（第 18–21 行）

   运行中的请求优先：它们已经占着 KV Cache，每步各 decode 一个 token。剩下的 token 预算留给新请求的 prefill。

3. **再放新请求进来**（第 22–36 行）

   只要 batch 没满，就从等待队列头部取请求：token 预算放得下它的提示，KV 空间也够预留一整份（提示 + 最大输出），就放进来，这一步做它的 prefill。

   按先来后到放，遇到放不下的就停（不跳过它去放后面的短请求），保证先来的请求不会被一直插队。

   **静态批处理和 continuous batching 只差第 23 行**：静态时，只要还有请求在运行，就一个新请求都不放。

4. **结束：立刻让出位置**（第 39–43 行）

   生成完的请求移出运行队列，释放 KV Cache，下一步它的位置就可以给等待的请求。这就是 “continuous” 的含义：batch 不是一批一批地换，而是每一步都在变。

## model.py：拼起来的 batch，分段的注意力

*图 126-2 model.py 和 v1 的差别：forward 的参数从“起始位置 + 一份缓存”换成“每个 token 的位置 + 每个请求的段”；注意力拆成两部分，attention 做投影，attend 对一个请求做注意力；最后每个请求取自己最后一个位置的打分。*

```diff
…… 省略 23 行没变的代码
  24          self.cfg, self.w = cfg, w
  25
+ 26      def attention(self, i, x, pos, segs):
+ 27          # x: batch 里所有请求的新 token 拼在一起 [N, d]；segs: 每个请求占其中哪一段、用哪份缓存
- 26      def attention(self, i, x, pos, cache):
  28          c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
  29          T = x.shape[0]
…… 省略 4 行没变的代码
  34          k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
  35          q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
+ 36          out = torch.empty_like(q)
+ 37          for a, b, cache in segs:                                 # 注意力按请求分开算：各看各的上下文
+ 38              out[a:b] = self.attend(i, q[a:b], k[a:b], v[a:b], pos[a:b], cache)
+ 39          return out.reshape(T, -1) @ w[p + "o_proj.weight"].T
+ 40
+ 41      def attend(self, i, q, k, v, pos, cache):
+ 42          c = self.cfg
  43          cache.write(i, pos, k, v)                                # 新 token 的 K、V 存进缓存
  44          end = int(pos[-1]) + 1
…… 省略 2 行没变的代码
  47          k, v = k.repeat_interleave(rep, dim=1), v.repeat_interleave(rep, dim=1)
  48          scores = torch.einsum("qhd,khd->hqk", q, k) / c.head_dim ** 0.5
+ 49          mask = torch.arange(end, device=q.device)[None, :] <= pos[:, None]   # 位置 p 的查询只看 ≤ p 的键
- 41          mask = torch.arange(end, device=x.device)[None, :] <= pos[:, None]   # 位置 p 的查询只看 ≤ p 的键
  50          scores = scores.masked_fill(~mask, float("-inf"))
+ 51          return torch.einsum("hqk,khd->qhd", scores.softmax(-1), v)
- 43          out = torch.einsum("hqk,khd->qhd", scores.softmax(-1), v).reshape(T, -1)
- 44          return out @ w[p + "o_proj.weight"].T
  52
  53      def mlp(self, i, x):
…… 省略 3 行没变的代码
  57
  58      @torch.no_grad()
+ 59      def forward(self, tokens, pos, segs):
+ 60          # tokens、pos: batch 里所有请求的新 token 和它们的位置，拼成一维 [N]
+ 61          # segs: [(起点, 终点, 缓存), ...]，第 j 个请求的 token 是 tokens[起点:终点]
- 52      def forward(self, tokens, start, cache):
- 53          # tokens: 这次新来的 [T] 个 token，从位置 start 开始；它们之前的 K、V 已经在 cache 里
  62          c, w = self.cfg, self.w
- 55          pos = torch.arange(start, start + len(tokens), device=tokens.device)
  63          x = w["model.embed_tokens.weight"][tokens]
  64          for i in range(c.num_layers):
  65              p = f"model.layers.{i}."
+ 66              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, segs)
- 59              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, cache)
  67              x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
+ 68          last = torch.tensor([b - 1 for _, b, _ in segs], device=x.device)
+ 69          x = rms_norm(x[last], w["model.norm.weight"], c.rms_eps)  # 每个请求只需要最后一个位置的打分
- 61          x = rms_norm(x[-1:], w["model.norm.weight"], c.rms_eps)   # 只需要最后一个位置的打分
  70          return x @ w["lm_head.weight"].T
```

**代码走读：`v2/model.py`**

```python
    def attention(self, i, x, pos, segs):
        # x: batch 里所有请求的新 token 拼在一起 [N, d]；segs: 每个请求占其中哪一段、用哪份缓存
        c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
        T = x.shape[0]
        q = (x @ w[p + "q_proj.weight"].T).view(T, c.num_heads, c.head_dim)
        k = (x @ w[p + "k_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        v = (x @ w[p + "v_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        q = rms_norm(q, w[p + "q_norm.weight"], c.rms_eps)        # Qwen3 在 RoPE 之前对 q、k 各做一次 RMSNorm
        k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
        q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
        out = torch.empty_like(q)
        for a, b, cache in segs:                                 # 注意力按请求分开算：各看各的上下文
            out[a:b] = self.attend(i, q[a:b], k[a:b], v[a:b], pos[a:b], cache)
        return out.reshape(T, -1) @ w[p + "o_proj.weight"].T

    def attend(self, i, q, k, v, pos, cache):
        c = self.cfg
        cache.write(i, pos, k, v)                                # 新 token 的 K、V 存进缓存
        end = int(pos[-1]) + 1
        k, v = cache.read(i, end)                                # 取出从第 0 个位置到现在的全部 K、V
        rep = c.num_heads // c.num_kv_heads                      # GQA：每组 K、V 给 rep 个查询头用
        k, v = k.repeat_interleave(rep, dim=1), v.repeat_interleave(rep, dim=1)
        scores = torch.einsum("qhd,khd->hqk", q, k) / c.head_dim ** 0.5
        mask = torch.arange(end, device=q.device)[None, :] <= pos[:, None]   # 位置 p 的查询只看 ≤ p 的键
        scores = scores.masked_fill(~mask, float("-inf"))
        return torch.einsum("hqk,khd->qhd", scores.softmax(-1), v)

```

**代码步骤**

1. **投影：整个 batch 一起算**（第 26–35 行）

   x 是 [N, 1024]，N 是这一步所有请求的新 token 加起来的数（上面的例子 N = 7）。q、k、v 投影、q/k 归一化、RoPE 都是逐 token 的，整个 batch 一次算完。RoPE 用的是每个 token 自己的位置 `pos`，所以 A 的 token 转 19 个位置的角度，B 的转 0–5。

2. **注意力：按请求分开**（第 36–39 行）

   对每一段（一个请求），取出它那几行的 q、k、v，用它自己的缓存做注意力，结果放回对应的行。最后再整体做 o 投影。

   这里用 Python 循环逐个请求算，写起来最清楚，代价是请求多时循环开销变大。工业引擎用一个 kernel 一次处理所有请求的注意力（第 85 讲），第 133 讲会看 nano-vllm 怎么做。

3. **一个请求的注意力**（第 41–51 行）

   和 v1 的注意力完全一样：写缓存、读缓存、GQA、按位置的因果掩码、softmax、加权求和。只是从 attention 里拆出来，变成对单个请求的函数。

## engine.py：add_request 和 step

**代码走读：`v2/engine.py`**

```python
class LLM:
    def __init__(self, model_dir, device="cpu", dtype=torch.float32, **sched_args):
        self.cfg = Config.load(model_dir)
        self.tok = Tokenizer.from_file(f"{model_dir}/tokenizer.json")
        self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, device))
        self.device, self.dtype = device, dtype
        self.scheduler = Scheduler(**sched_args)
        self.log = []                                    # 每一步的 (prefill 请求数, decode 请求数)

    def add_request(self, prompt_ids, max_new_tokens):
        seq = Sequence(prompt_ids, max_new_tokens)
        self.scheduler.add(seq)
        return seq

    def step(self):
        batch = self.scheduler.schedule()
        # 把 batch 里每个请求这一步的新 token 拼成一维，记下每个请求占哪一段
        tokens, pos, segs = [], [], []
        for seq in batch:
            if seq.cache is None:                        # 刚进 batch：分配一份按最大长度算的 KV Cache
                seq.cache = KVCache(self.cfg, seq.num_prompt + seq.max_new_tokens, self.dtype, self.device)
            new = seq.new_tokens()
            segs.append((len(tokens), len(tokens) + len(new), seq.cache))
            pos += range(seq.num_computed, seq.num_computed + len(new))
            tokens += new
        n_prefill = sum(1 for s in batch if s.num_computed == 0)
        self.log.append((n_prefill, len(batch) - n_prefill))
        logits = self.model.forward(torch.tensor(tokens, device=self.device),
                                    torch.tensor(pos, device=self.device), segs)
        nxt = logits.argmax(-1).tolist()                 # 贪心：每个请求各取打分最高的 token
        for seq, t in zip(batch, nxt):
            seq.num_computed = len(seq.tokens)           # 这一步送进去的 token 都已经写进缓存
            seq.tokens.append(t)
            if t == self.cfg.eos_token_id or seq.num_generated >= seq.max_new_tokens:
                self.scheduler.finish(seq)

    def generate(self, prompts, max_new_tokens):
        # prompts: 提示文本的列表；max_new_tokens: 一个数，或每个请求各一个数
        if isinstance(max_new_tokens, int):
            max_new_tokens = [max_new_tokens] * len(prompts)
        seqs = [self.add_request(self.tok.encode(p).ids, n) for p, n in zip(prompts, max_new_tokens)]
        while self.scheduler.has_work():
            self.step()
        return [s.tokens[s.num_prompt:] for s in seqs]

    def check_generate(self, prompts, max_new_tokens):
        return self.generate(prompts, max_new_tokens)
```

**代码步骤**

1. **加请求：只是放进队列**（第 21–24 行）

   `add_request` 建一个 Sequence 交给调度器就返回，不做任何计算。真正的服务里，网络请求随时到来，调用的就是这个函数。

2. **拼 batch**（第 26–36 行）

   调度器给出这一步的 batch。对每个请求：第一次进来就分配 KV Cache；取出它这一步要算的 token；记下它在拼起来的 `tokens` 里占哪一段，以及每个 token 的位置。

3. **一次前向，所有请求**（第 39–41 行）

   一次 forward 就为 batch 里的每个请求各得到一行打分，`argmax(-1)` 一次给每个请求选出下一个 token。

4. **更新每个请求**（第 42–46 行）

   这一步送进去的 token 都已经写进缓存，所以 `num_computed` 推进到 token 序列的长度；再把新 token 接上去。遇到结束符或到了长度上限，就交给调度器结束它。

   注意顺序：先更新 `num_computed`，再追加新 token，这样“缓存比 token 序列少最后一个位置”的规律始终成立。

5. **generate：把请求都放进去，跑到没有活为止**（第 48–55 行）

   为了方便测试和压测，`generate` 一次放进一组请求，然后不停地 `step()`，直到等待和运行队列都空了。每个请求可以有不同的最大长度。

## 先验证

*图 126-3 v2 一次放进 4 个请求一起跑，结果仍然和 HuggingFace 逐 token 一致。把 4 个请求拼成一批、分段做注意力，没有改变任何一个请求的计算。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v2：4/4 条与 HuggingFace 逐 token 一致
```

这个检查有分量：4 个请求的提示长度各不相同，第一步是 4 个 prefill 拼在一起，之后是 4 个 decode 拼在一起。只要位置、段的边界、缓存的对应关系有一处错，就会有请求的输出不一样。

## 测一测：16 个请求

16 个请求同时到达，每个要生成的 token 数从 8 到 96 不等，一共 792 个 token。比较三种跑法：一个一个跑（`max_num_seqs=1`，相当于 v1）、静态批处理（8 个一批，整批结束才换下一批）、continuous batching（8 个槽，有空就补）。

*图 126-4 同样 792 个 token：一个一个跑 792 步；静态批处理 192 步；continuous batching 160 步，吞吐是一个一个跑的 1.9 倍。*

```text
输出长度： [64, 64, 8, 32, 96, 64, 64, 32, 64, 32, 96, 16, 96, 16, 32, 16] 共 792 个 token
一个一个跑： 54.7 s， 14.5 token/s，792 步，平均每步 1.0 个请求
静态批处理（8 个一批）： 35.3 s， 22.4 token/s，192 步，平均每步 4.1 个请求
continuous batching（8 个槽）： 28.8 s， 27.5 token/s，160 步，平均每步 5.0 个请求
```

先看步数。一个一个跑，每步只出一个 token，要 792 步。静态批处理分两批，每批要跑到这批里最长的请求结束：两批里都有要生成 96 个 token 的请求，所以各要约 96 步，共 192 步。continuous batching 只要 160 步。

再看每一步的耗时：一个一个跑约 69 ms 一步，continuous batching 约 180 ms 一步，每步的请求平均 5 个。每步的请求数是 5 倍，每步的耗时只是 2.6 倍，所以吞吐从 14.5 提高到 27.5 token/s。这就是第 70 讲的结论在 CPU 上的样子：多出来的请求共享了读权重的那一遍。

下面是两种批处理每一步 batch 里实际有谁（来自同一次运行的记录）：

![每一步 batch 里有谁](assets/figures/126-1.png)

切换两种运行对比：静态批处理 192 步 × 8 个槽里，空着 48%；continuous batching 空着 38%。continuous batching 还有不少空槽，是因为 16 个请求很快全都进了 batch，最后只剩几个长请求在跑，没有新请求可以补。真实的服务里请求源源不断地到来，这部分空槽会被填上。

> **要点**
>
> continuous batching 的关键是“每一步重新决定 batch”：运行中的请求各 decode 一个 token，有空位就放新请求进来 prefill，生成完的立刻离开。模型这边把所有请求的新 token 拼成一维，线性层一次算完，只有注意力按请求分段。

## 还剩什么问题

v2 给每个请求按“提示 + 最大输出”预留一整份 KV Cache。KV 的空间有限时，能同时运行的请求数就由这个“最大值”决定，而不是由实际用了多少决定。比如每个请求声明最多生成 512 个 token、实际只生成了 50 个，预留的空间九成是空的，却挡住了后面的请求。下一讲的压测会看到，KV 空间紧张时，这个毛病直接限制了吞吐。

## 回顾

v2 把引擎拆成三部分：Sequence 记每个请求的状态（关键是 `num_computed`），Scheduler 每一步决定 batch（运行中的先 decode，有空位再放新请求 prefill），`step()` 把这一步所有请求的 token 拼成一维送进模型，注意力按请求分段。和 HuggingFace 仍然逐 token 一致。16 个请求、792 个 token，continuous batching 用 160 步、27.5 token/s，是一个一个跑的 1.9 倍，比静态批处理少用 32 步。

每个请求按最大长度预留 KV，空间不够时放不下几个请求；而且这块空间必须是连续的。下一讲：**分页 KV 管理**。

---

来源：[第126讲 Continuous Batching](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/126/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
