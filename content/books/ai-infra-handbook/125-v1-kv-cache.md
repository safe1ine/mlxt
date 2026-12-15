# KV Cache：实现（v1）

本讲要解决的问题：生成第 N 个 token 时，不再重算前面的 N − 1 个。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

v0 每生成一个 token，都把整段序列从头算一遍。199 个 token 的提示生成 64 个 token，第 1 步 419 ms，第 64 步 724 ms，一共 34 秒；其中绝大部分计算是在重复上一步已经做过的事。

第 69 讲给出了解决办法：每层把算过的 K、V 存起来，新 token 只需要算自己的 q、k、v，再和存好的 K、V 做注意力。这一讲把它写进 miniinfer。改动不大：新增一个 18 行的 `kv_cache.py`，模型的注意力多两行，生成循环分出 prefill 和 decode 两种调用。

![miniinfer 的架构](assets/figures/125-0.png)

## 为什么只存 K 和 V 就够了

先确认一件事：新 token 的计算到底依赖前面 token 的哪些东西？

沿着一层 Transformer 看。RMSNorm、q/k/v 投影、RoPE、SwiGLU 都是**逐位置**的：位置 p 的输出只依赖位置 p 的输入。只有注意力会跨位置：位置 p 的查询 $q_p$ 要和所有 ≤ p 位置的键 $k_j$ 做点积，再对值 $v_j$ 加权求和。而这些 $k_j$、$v_j$ 一旦算出来就不会再变（因果掩码保证了后面的 token 不影响前面的计算）。

所以，位置 p 的新 token 需要的“历史”，恰好就是每一层前面所有位置的 K 和 V。把它们存下来，新 token 走完 28 层，每层只多读一次缓存。这就是 KV Cache，第 69 讲的推导这里不再重复。

## 数据结构：一块按最大长度分好的连续内存

最简单的存法：每个请求一开始就按“提示长度 + 最多生成多少个”分配好一整块，形状是 [层数, 最大长度, KV 头数, 头维度]，K、V 各一份。生成时往里写，用到哪里读到哪里。

Qwen3-0.6B 每个 token 的 KV 有多大？2（K 和 V）× 28 层 × 8 个 KV 头 × 128 维 × 4 字节（FP32）：

*图 125-2 Qwen3-0.6B 的 KV Cache：FP32 下每个 token 224 KiB，一个 2048 token 的请求 448 MiB。GQA 让 KV 头只有查询头的一半，KV 也随之减半。*

```text
FP32：每个 token 224 KiB；一个 2048 token 的请求 448 MiB
BF16：每个 token 112 KiB；一个 2048 token 的请求 224 MiB
```

**代码走读：`v1/kv_cache.py`**

```python
"""v1：一个请求一份连续的 KV Cache。按最大长度一次分配好，生成时往后追加。"""
import torch

class KVCache:
    def __init__(self, cfg, max_len, dtype=torch.float32, device="cpu"):
        shape = (cfg.num_layers, max_len, cfg.num_kv_heads, cfg.head_dim)
        self.k = torch.zeros(shape, dtype=dtype, device=device)
        self.v = torch.zeros(shape, dtype=dtype, device=device)

    def write(self, layer, pos, k, v):
        # pos: 这次新 token 的位置 [T]；k、v: [T, KV 头数, head_dim]
        self.k[layer, pos] = k
        self.v[layer, pos] = v

    def read(self, layer, end):
        # 读出前 end 个位置的全部 K、V，给注意力用
        return self.k[layer, :end], self.v[layer, :end]
```

**代码步骤**

1. **一次分配好**（第 5–9 行）

   形状 [28, 最大长度, 8, 128]。第一维是层号，这样第 i 层读写时用 `self.k[i]` 取出这一层的那一片。

   一开始就按最大长度分配，是因为生成过程中不知道每一步会不会结束；预先分好，写的时候就不用扩容和复制。代价是：请求提前结束时，后面没用到的空间也被占着。这个毛病在第 127 讲解决。

2. **写：新 token 的 K、V 放到它们的位置**（第 11–14 行）

   `pos` 是这一次送进来的 token 的位置，比如 prefill 时是 0–198，decode 第一步是 199。用张量做下标，一次写入一批位置。

3. **读：前 end 个位置的全部 K、V**（第 16–18 行）

   注意力要的是从位置 0 到当前位置的全部 K、V。`self.k[layer, :end]` 是一个视图，不复制数据。

## 模型：注意力多两行

注意力的改动只有两处：算出新 token 的 k、v 之后，**先写进缓存，再从缓存读出全部**，后面的计算照旧；掩码不再是 T × T 的下三角，而是“查询位置 p 只看键位置 ≤ p”。下面是和 v0 的差别：

*图 125-3 model.py 和 v0 的差别。`+` 表示新增，`-` 表示删除。注意力多了写缓存、读缓存，掩码改成按位置比较；forward 多了起始位置和缓存两个参数，最后只取一个位置的打分。*

```diff
…… 省略 23 行没变的代码
  24          self.cfg, self.w = cfg, w
  25
+ 26      def attention(self, i, x, pos, cache):
- 26      def attention(self, i, x, pos):
  27          c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
  28          T = x.shape[0]
…… 省略 4 行没变的代码
  33          k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
  34          q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
+ 35          cache.write(i, pos, k, v)                                # 新 token 的 K、V 存进缓存
+ 36          end = int(pos[-1]) + 1
+ 37          k, v = cache.read(i, end)                                # 取出从第 0 个位置到现在的全部 K、V
  38          rep = c.num_heads // c.num_kv_heads                      # GQA：每组 K、V 给 rep 个查询头用
  39          k, v = k.repeat_interleave(rep, dim=1), v.repeat_interleave(rep, dim=1)
  40          scores = torch.einsum("qhd,khd->hqk", q, k) / c.head_dim ** 0.5
+ 41          mask = torch.arange(end, device=x.device)[None, :] <= pos[:, None]   # 位置 p 的查询只看 ≤ p 的键
- 38          mask = torch.ones(T, T, dtype=torch.bool, device=x.device).tril()   # 因果掩码：只看自己和前面
  42          scores = scores.masked_fill(~mask, float("-inf"))
  43          out = torch.einsum("hqk,khd->qhd", scores.softmax(-1), v).reshape(T, -1)
…… 省略 6 行没变的代码
  50
  51      @torch.no_grad()
+ 52      def forward(self, tokens, start, cache):
+ 53          # tokens: 这次新来的 [T] 个 token，从位置 start 开始；它们之前的 K、V 已经在 cache 里
- 49      def forward(self, tokens):
- 50          # tokens: [T] 的 token 编号。返回每个位置对下一个 token 的打分 logits: [T, vocab]
  54          c, w = self.cfg, self.w
+ 55          pos = torch.arange(start, start + len(tokens), device=tokens.device)
- 52          pos = torch.arange(len(tokens), device=tokens.device)
  56          x = w["model.embed_tokens.weight"][tokens]
  57          for i in range(c.num_layers):
  58              p = f"model.layers.{i}."
+ 59              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, cache)
- 56              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos)
  60              x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
+ 61          x = rms_norm(x[-1:], w["model.norm.weight"], c.rms_eps)   # 只需要最后一个位置的打分
- 58          x = rms_norm(x, w["model.norm.weight"], c.rms_eps)
  62          return x @ w["lm_head.weight"].T
```

**代码走读：`v1/model.py`**

```python
    def attention(self, i, x, pos, cache):
        c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
        T = x.shape[0]
        q = (x @ w[p + "q_proj.weight"].T).view(T, c.num_heads, c.head_dim)
        k = (x @ w[p + "k_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        v = (x @ w[p + "v_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        q = rms_norm(q, w[p + "q_norm.weight"], c.rms_eps)        # Qwen3 在 RoPE 之前对 q、k 各做一次 RMSNorm
        k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
        q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
        cache.write(i, pos, k, v)                                # 新 token 的 K、V 存进缓存
        end = int(pos[-1]) + 1
        k, v = cache.read(i, end)                                # 取出从第 0 个位置到现在的全部 K、V
        rep = c.num_heads // c.num_kv_heads                      # GQA：每组 K、V 给 rep 个查询头用
        k, v = k.repeat_interleave(rep, dim=1), v.repeat_interleave(rep, dim=1)
        scores = torch.einsum("qhd,khd->hqk", q, k) / c.head_dim ** 0.5
        mask = torch.arange(end, device=x.device)[None, :] <= pos[:, None]   # 位置 p 的查询只看 ≤ p 的键
        scores = scores.masked_fill(~mask, float("-inf"))
        out = torch.einsum("hqk,khd->qhd", scores.softmax(-1), v).reshape(T, -1)
        return out @ w[p + "o_proj.weight"].T

    def mlp(self, i, x):
        w, p = self.w, f"model.layers.{i}.mlp."
        gate, up = x @ w[p + "gate_proj.weight"].T, x @ w[p + "up_proj.weight"].T
        return (torch.nn.functional.silu(gate) * up) @ w[p + "down_proj.weight"].T   # SwiGLU（第 38 讲）

    @torch.no_grad()
    def forward(self, tokens, start, cache):
        # tokens: 这次新来的 [T] 个 token，从位置 start 开始；它们之前的 K、V 已经在 cache 里
        c, w = self.cfg, self.w
        pos = torch.arange(start, start + len(tokens), device=tokens.device)
        x = w["model.embed_tokens.weight"][tokens]
        for i in range(c.num_layers):
            p = f"model.layers.{i}."
            x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, cache)
            x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
        x = rms_norm(x[-1:], w["model.norm.weight"], c.rms_eps)   # 只需要最后一个位置的打分
        return x @ w["lm_head.weight"].T
```

**代码步骤**

1. **先写，再读**（第 34–37 行）

   RoPE 之后的 k 和原始的 v 写进缓存。注意存的是**旋转之后**的 k：旋转只和它自己的位置有关，存旋转后的结果，以后就不用再转一次。

   `end` 是这一批里最后一个 token 的位置加一。读出来的 k、v 是 [end, 8, 128]，包含了历史和这一次的新 token。

2. **掩码按位置比较**（第 40–43 行）

   现在查询有 T 个（prefill 时是整个提示，decode 时只有 1 个），键有 end 个。`arange(end)[None, :] <= pos[:, None]` 得到 [T, end] 的掩码：第 t 个查询（位置 pos[t]）只能看位置 ≤ pos[t] 的键。

   prefill 时 pos = 0…198、end = 199，这正是 v0 的下三角；decode 时只有一个查询，位置 199，可以看全部 200 个键，掩码全是 True。同一行代码同时处理了两种情况。

3. **位置从 start 开始**（第 52–55 行）

   forward 多了两个参数：这一批 token 从哪个位置开始（`start`），以及这个请求的缓存。位置不再总是从 0 开始：decode 第一步送进来的 token，位置是 199。

   位置错一位，RoPE 转的角度就错了，模型会悄悄地输出不一样的结果。这是加 KV Cache 时最常见的 bug。

4. **只算最后一个位置的输出层**（第 61–62 行）

   只有最后一个位置的打分有用。输出层是 [151936, 1024] 的大矩阵，prefill 199 个 token 时，只算一行比算 199 行省了 99% 的输出层计算。

## 引擎：prefill 一次，之后每步一个

**代码走读：`v1/engine.py`**

```python
class LLM:
    def __init__(self, model_dir, device="cpu", dtype=torch.float32):
        self.cfg = Config.load(model_dir)
        self.tok = Tokenizer.from_file(f"{model_dir}/tokenizer.json")
        self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, device))
        self.device, self.dtype = device, dtype

    def generate(self, prompt, max_new_tokens=32):
        ids = self.tok.encode(prompt).ids
        cache = KVCache(self.cfg, len(ids) + max_new_tokens, self.dtype, self.device)
        new = list(ids)                             # 第一步（prefill）送入整个提示
        for _ in range(max_new_tokens):
            logits = self.model.forward(torch.tensor(new, device=self.device), len(ids) - len(new), cache)
            nxt = int(logits[-1].argmax())          # 贪心：取打分最高的 token
            ids.append(nxt)
            new = [nxt]                             # 之后（decode）每步只送入刚生成的那一个
            if nxt == self.cfg.eos_token_id:
                break
        return ids
```

**代码步骤**

1. **为这个请求分配缓存**（第 17–20 行）

   最大长度 = 提示长度 + 最多生成的数量。第一步要送进模型的是整个提示，这一步就是 **prefill**。

2. **一次 forward，一个新 token**（第 21–23 行）

   起始位置 = 已有 token 数 − 这次要送进去的数：prefill 时是 0，之后每一步都是“上一个 token 的位置”。

3. **之后每步只送一个**（第 24–27 行）

   新生成的 token 接到后面，下一步只把它送进去，这一步就是 **decode**。它的 K、V 在这一步里写进缓存，下一步就成了“历史”。

   注意：生成出来的那个 token，在被送进模型之前，它的 K、V 还不在缓存里。所以任何时刻，缓存里都比 token 序列少最后一个位置。第 126 讲的 `num_computed` 记录的就是这个数。

## 先验证，再测速度

*图 125-4 v1 和 HuggingFace 逐 token 一致：缓存的读写、位置、掩码都对了。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v1：4/4 条与 HuggingFace 逐 token 一致
```

再用和 v0 一样的设置比一比：199 个 token 的提示，生成 64 个，记录每一步 forward 的耗时。

*图 125-5 v0 每步都在重算，第 64 步比第 1 步慢了七成；v1 只有第 1 步（prefill）慢，之后每步约 65 ms，64 步共 4.55 s，是 v0 的 7.5 分之一。*

```text
v0：提示 199 个 token
  第 1 步    419 ms，第 2 步    417 ms，第 64 步    724 ms，64 步共 34.12 s
v1：提示 199 个 token
  第 1 步    357 ms，第 2 步     63 ms，第 64 步     66 ms，64 步共  4.55 s
```

逐项看这组数：

- **第 1 步两者差不多**（419 ms 与 357 ms）：都是把 199 个 token 完整算一遍。v1 稍快，因为输出层只算了最后一行。
- **第 2 步起分道扬镳**：v0 还要算 200 个 token，417 ms；v1 只算 1 个 token，63 ms。
- **v1 的 decode 每步几乎不变**（63 → 66 ms）：每步的计算量只和 1 个 token 有关，注意力多读的 K、V 从 200 个涨到 262 个，在 CPU 上只占很小一部分。
- **v0 越来越慢**：第 64 步要算 262 个 token，724 ms。

一个 token 的 decode 要 63 ms，而 199 个 token 的 prefill 只要 357 ms，也就是每个 token 不到 2 ms。为什么 decode 一个 token 这么“贵”？因为无论算 1 个还是 199 个 token，每一步都要把全部权重（FP32 约 3 GB）从内存读一遍；token 越少，读一遍权重摊到每个 token 上的代价越大。这就是第 70 讲说的：decode 是读内存受限的。

> **要点**
>
> KV Cache 把“每步重算整段”变成“每步只算一个新 token”：v1 生成 64 个 token 从 34 s 降到 4.55 s。改动集中在注意力的两行（先写缓存，再读全部）和位置（从 start 开始）。剩下的问题是，decode 每一步都要把全部权重读一遍，却只为一个 token 服务。

## 回顾

v1 给每个请求按“提示 + 最大输出”分配一块连续的 KV Cache（FP32 下每个 token 224 KiB），注意力里先把新 token 的 K、V 写进去，再读出全部历史；生成循环分成一次 prefill 和之后每步一个 token 的 decode。和 HuggingFace 仍然逐 token 一致，64 个 token 从 34 s 降到 4.55 s，decode 每步稳定在 65 ms 左右。

可这 65 ms 里，绝大部分时间花在把 3 GB 权重读一遍，只为一个请求算出一个 token。如果同时有 8 个请求，能不能让它们共用这一遍读取？下一讲：**Continuous Batching**。

---

来源：[第125讲 KV Cache](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/125/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
