# 投机解码：实现（v5）

本讲要解决的问题：一次前向验证多个 token。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

到 v4 为止，每个请求每一步 decode 只出一个 token。第 125 讲测过，decode 一个 token 要 63 ms，而 prefill 199 个 token 只要 357 ms：一次前向多算几个 token，时间涨得很少，因为大头是把权重读一遍。

第 96 讲的投机解码就是利用这一点：先用一个很便宜的办法**猜**接下来的几个 token（草稿），再让模型一次前向把它们全部**验证**一遍。猜对了几个，这一步就多出几个 token；猜错了，最多只损失这一步多算的那几个位置。在贪心采样下，它生成的结果和不投机时**完全一样**。

![miniinfer 的架构](assets/figures/130-0.png)

## 设计：草稿从哪里来

第 96 讲的标准做法是用一个小模型起草。我们用一个更简单、完全不需要第二个模型的办法：**n-gram 查找**（也叫 prompt lookup decoding）。

思路是：很多生成任务会大段地重复已有的内容。改写代码时，大部分代码原样抄过来；总结文档时，会引用原文的短语；多轮对话里，会重复上一轮提过的名字。所以，看看当前序列结尾的几个 token，**在前面出现过没有**；出现过，就把那次出现之后紧跟着的几个 token 当作草稿。

```text
已有的 token： … for i, v in enumerate(values):  …  total += v  …  for i, v
结尾 3 个：                                                       [for, i, v]
前面出现过，后面跟着：                     [in, enumerate, (, values]          ← 草稿（k = 4）
```

先找结尾 3 个 token，找不到就退到 2 个、1 个；从近往远找，越近的上下文越可能相关。整个过程只是在列表里做比较，比一次前向便宜几个数量级。

## 设计：一次前向怎么验证

草稿接在最后一个真实 token 后面，一起送进模型。设最后一个真实 token 是 t，草稿是 $d_1$ $d_2$ $d_3$ $d_4$，送进去的就是 5 个 token：t $d_1$ $d_2$ $d_3$ $d_4$，位置连续。模型对这 5 个位置各给出一个“下一个 token”的贪心预测 $p_0$ … $p_4$：

- $p_0$ 是看完 t 之后的预测。如果 $p_0$ = $d_1$，说明草稿第一个猜对了。
- $p_1$ 是看完 t $d_1$ 之后的预测。如果前面猜对了，而且 $p_1$ = $d_2$，第二个也猜对了。
- 依此类推，直到第一个不一致的位置。

假设 $d_1$、$d_2$ 对了，$d_3$ 错了：这一步接受 $d_1$、$d_2$，再加上 $p_2$（模型在“看完 t $d_1$ $d_2$”之后真正想要的 token），一共新增 **3 个** token。全猜错也有 $p_0$，至少和不投机一样多出 1 个。

为什么结果和不投机完全一样？因为每个被接受的 token，都是模型在“同样的前缀”下的贪心选择，和一步一步生成时选的完全相同（第 96 讲）。

**KV 怎么办**。这一步把 5 个位置的 K、V 都写进了缓存。被接受的位置（t、$d_1$、$d_2$）的 K、V 是正确的；被拒绝的位置（$d_3$、$d_4$）写进去的是错的。不需要专门去删：把 `num_computed` 只推进到被接受的位置，那两格就算作“没写过”，下一步会被新的 token 覆盖。这就是投机解码的“回滚”，在分页的块里只是一个数的事。

## spec.py

**代码走读：`v5/spec.py`**

```python
"""v5：投机解码。用 n-gram（prompt lookup）起草：在已有的 token 里找和结尾相同的片段，把它后面的几个 token 当作草稿。"""

def propose(tokens, k=4, max_n=3):
    """从最长的 n-gram 开始找：结尾的 n 个 token 之前出现过，就把那次出现之后的 k 个 token 当草稿。"""
    for n in range(max_n, 0, -1):
        if len(tokens) <= n:
            continue
        tail = tokens[-n:]
        for start in range(len(tokens) - n - 1, -1, -1):     # 从近往远找
            if tokens[start:start + n] == tail:
                draft = tokens[start + n:start + n + k]
                if draft:
                    return draft
    return []

def verify(draft, pred):
    """pred[j] 是模型在第 j 个送入位置上的贪心预测。草稿第 j 个 token 被接受，当且仅当它等于 pred[j]。
    返回这一步真正新增的 token：接受的草稿，加上第一个不一致处（或末尾）模型自己的预测。"""
    out = []
    for j, t in enumerate(draft):
        if t != pred[j]:
            break
        out.append(t)
    out.append(pred[len(out)])
    return out
```

**代码步骤**

1. **propose：找草稿**（第 4–15 行）

   n 从 3 退到 1：取结尾 n 个 token，从近往远在前面找一样的片段，找到就返回它后面的最多 k 个 token。都找不到就没有草稿，这一步退化成普通的 decode。

   这里用的是最朴素的线性查找，每步 O(序列长度 × n)。序列很长时可以用哈希表记录每个 n-gram 最近出现的位置，做到常数时间。

2. **verify：接受到哪里**（第 18–27 行）

   `pred[j]` 是模型在第 j 个送入位置的贪心预测（第 0 个位置是最后一个真实 token）。逐个比较：草稿第 j 个等于 `pred[j]` 就接受，第一次不相等就停。最后总是再加上 `pred[已接受的个数]`：它是模型在已接受的前缀之后真正想要的 token。

   所以返回值的长度在 1 到 k + 1 之间。

## 模型和调度器的小改动

模型原来每个请求只返回最后一个位置的打分，现在要返回“最后一个真实 token + 每个草稿”的位置。forward 多一个参数 `out_idx`，指定要哪些位置的打分。

*图 130-2 model.py 和 v4 的差别：forward 可以指定返回哪些位置的打分，默认仍是每个请求的最后一个位置。*

```diff
…… 省略 57 行没变的代码
  58
  59      @torch.no_grad()
+ 60      def forward(self, tokens, pos, segs, out_idx=None):
- 60      def forward(self, tokens, pos, segs):
  61          # tokens、pos: batch 里所有请求的新 token 和它们的位置，拼成一维 [N]
  62          # segs: [(起点, 终点, 缓存), ...]，第 j 个请求的 token 是 tokens[起点:终点]
…… 省略 4 行没变的代码
  67              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, segs)
  68              x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
+ 69          if out_idx is None:                                       # 默认每个请求只要最后一个位置的打分
+ 70              out_idx = [b - 1 for _, b, _ in segs]
+ 71          x = rms_norm(x[torch.tensor(out_idx, device=x.device)], w["model.norm.weight"], c.rms_eps)
- 69          last = torch.tensor([b - 1 for _, b, _ in segs], device=x.device)
- 70          x = rms_norm(x[last], w["model.norm.weight"], c.rms_eps)  # 每个请求只需要最后一个位置的打分
  72          return x @ w["lm_head.weight"].T
```

调度器给 decode 的请求拿块时，要多留草稿的位置；块管理器的 `append_slot` 相应地多一个参数。

*图 130-3 scheduler.py 和 v4 的差别：保证块表能放下“下一个位置 + 草稿”，token 预算也按 1 + 草稿数来算。*

```diff
…… 省略 4 行没变的代码
   5
   6  class Scheduler:
+  7      def __init__(self, block_manager, max_num_seqs=8, max_num_tokens=2048, num_draft=0):
-  7      def __init__(self, block_manager, max_num_seqs=8, max_num_tokens=2048):
   8          self.bm = block_manager
+  9          self.num_draft = num_draft                  # 每步最多给每个请求起草几个 token（0 表示不投机）
  10          self.max_num_seqs = max_num_seqs
  11          self.max_num_tokens = max_num_tokens
…… 省略 11 行没变的代码
  23              if seq not in self.running:             # 已经在本轮被抢占了
  24                  continue
+ 25              while not self.bm.append_slot(seq, self.num_draft):
- 24              while not self.bm.append_slot(seq):
  26                  victim = self.running[-1]           # 抢占最晚进来的那个，把它的块让出来
  27                  self.preempt(victim)
…… 省略 2 行没变的代码
  30              if seq in self.running:
  31                  batch.append(seq)
+ 32          budget = self.max_num_tokens - len(batch) * (1 + self.num_draft)
- 31          budget = self.max_num_tokens - len(batch)
  33          # 2. 有空位、有空闲块，就从等待队列放新请求进来做 prefill
  34          while self.waiting and len(batch) < self.max_num_seqs:
…… 省略 30 行没变的代码
```

## engine.py：起草、验证、回滚

**代码走读：`v5/engine.py`**

```python
    def step(self):
        batch = self.scheduler.schedule()
        tokens, pos, segs, out_idx, drafts = [], [], [], [], []
        for seq in batch:
            if seq.cache is None:
                seq.cache = SeqKV(self.pool, seq.block_table)
            new = seq.new_tokens()
            # decode 的请求：在已有 token 里找草稿，接在最后一个 token 后面一起送进去
            draft = propose(seq.tokens, self.num_draft) if len(new) == 1 and self.num_draft else []
            room = seq.max_new_tokens - seq.num_generated - 1
            draft = draft[:max(room, 0)]                 # 草稿数最多是还能生成的数量减 1：本次还要由模型出一个
            new = new + draft
            a = len(tokens)
            segs.append((a, a + len(new), seq.cache))
            out_idx += range(a + len(new) - len(draft) - 1, a + len(new))   # 最后一个真实 token 和每个草稿位置的打分
            pos += range(seq.num_computed, seq.num_computed + len(new))
            tokens += new
            drafts.append(draft)
        n_prefill = sum(1 for s, d in zip(batch, drafts) if len(s.new_tokens()) > 1)
        self.log.append((n_prefill, len(batch) - n_prefill))
        logits = self.model.forward(torch.tensor(tokens, device=self.device),
                                    torch.tensor(pos, device=self.device), segs, out_idx)
        pred = logits.argmax(-1).tolist()
        k = 0
        for seq, draft in zip(batch, drafts):
            p, k = pred[k:k + len(draft) + 1], k + len(draft) + 1
            accepted = verify(draft, p)                  # 接受的草稿 + 模型自己预测的下一个 token
            self.num_accepted += len(accepted) - 1
            seq.num_computed = len(seq.tokens) + len(accepted) - 1   # 被拒绝的草稿位置作废，之后会被覆盖
            for t in accepted:
                seq.tokens.append(t)
                if t == self.cfg.eos_token_id or seq.num_generated >= seq.max_new_tokens:
                    break
            self.bm.register(seq)
            if seq.tokens[-1] == self.cfg.eos_token_id or seq.num_generated >= seq.max_new_tokens:
                self.scheduler.finish(seq)
```

**代码步骤**

1. **给 decode 的请求起草**（第 41–46 行）

   只有 decode 的请求（这一步只送 1 个 token）才起草；prefill 的请求照常。草稿的数量不能超过这个请求还能生成的数量减 1：这一步至少还要由模型自己出一个 token，否则会多生成。

2. **要哪些位置的打分**（第 47–51 行）

   这个请求送进去 1 + len(draft) 个 token，占 tokens 的 [a, a + len(new))。需要打分的是最后一个真实 token 和每个草稿，正好是最后 1 + len(draft) 个位置。prefill 的请求没有草稿，就是最后一个位置，和以前一样。

3. **一次前向**（第 55–57 行）

   所有请求、所有草稿一起算。返回的打分按 `out_idx` 的顺序排列，每个请求连续占 1 + len(draft) 行。

4. **逐个请求验证**（第 58–62 行）

   按顺序取出每个请求的那几行预测，交给 `verify`，得到这一步真正新增的 token。统计接受了多少个草稿，用来看效果。

5. **回滚：只推进到被接受的位置**（第 63 行）

   这一步写进缓存的有：最后一个真实 token 和全部草稿。真正有效的是最后一个真实 token 和被接受的草稿，所以 `num_computed` = 这一步之前的 token 数（含最后一个真实 token）+ 被接受的草稿数 = `len(seq.tokens) + len(accepted) − 1`。

   被拒绝的草稿位置不用清理：下一步会从 `num_computed` 开始写，覆盖掉它们。前缀缓存的登记也只看 `num_computed` 以内的块，不会把错的内容登记进去。

6. **追加 token，检查是否结束**（第 64–70 行）

   把新增的 token 依次接上去；中途遇到结束符或到达长度上限就停，后面的不要。最后和以前一样判断是否结束。

## 先验证：投机不改变结果

*图 130-4 v5（每步最多 4 个草稿）和 HuggingFace 逐 token 一致：起草和验证只改变了“一步出几个 token”，没有改变“出哪些 token”。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v5：4/4 条与 HuggingFace 逐 token 一致
```

v5 默认不打开量化：我们要验证投机解码本身不改变结果，量化会带来另一种差异，混在一起就分不清了。

## 测一测：抄得多，猜得准

投机解码的收益完全取决于草稿猜得准不准。用两种请求对比：一种是“给一个函数加上类型标注，其余不变”，答案大部分是在抄输入的代码；另一种是自由地写一段说明。

*图 130-5 改写代码：128 个 token 只用了 34 步 decode，接受了 93 个草稿，平均每次前向 3.66 个 token，用时从 9.4 s 降到 6.6 s。自由生成：53 步，平均每次前向 2.37 个 token，用时从 9.2 s 降到 8.0 s。两种情况的输出都和不投机时完全一致。*

```text
改写代码（大量照抄），草稿 0 个：128 个 token 用了 127 步 decode，接受草稿 0 个，平均每次前向 1.00 个 token，用时 9.4 s
改写代码（大量照抄），草稿 4 个：128 个 token 用了 34 步 decode，接受草稿 93 个，平均每次前向 3.66 个 token，用时 6.6 s
  两种方式的输出完全一致：True
自由生成，草稿 0 个：128 个 token 用了 127 步 decode，接受草稿 0 个，平均每次前向 1.00 个 token，用时 9.2 s
自由生成，草稿 4 个：128 个 token 用了 53 步 decode，接受草稿 74 个，平均每次前向 2.37 个 token，用时 8.0 s
  两种方式的输出完全一致：True
```

**步数大幅减少**。改写代码时，n-gram 草稿 128 个 token 里猜对了 93 个，decode 从 127 步降到 34 步。连自由生成也有 2.37 个 token 一步：这个小模型在贪心解码下很容易重复自己说过的话，n-gram 正好抓住了这一点。

**时间没有按步数同比例减少**。步数降到约四分之一，时间只降到七成。原因是每一步不再只算 1 个 token，而是 5 个；在 CPU 上，多算 4 个 token 并不是免费的（不像在 GPU 上那样，decode 时算力大量闲置）。第 96 讲的加速比公式里，这对应“验证 k 个草稿的代价”这一项；CPU 上这一项比 GPU 上大得多，所以同样的接受率，CPU 上的加速比更小。

**猜不准时也不亏多少**。草稿全错时，这一步仍然出 1 个 token，只是多算了几个位置。草稿在 batch 很大时会更“贵”：每个请求多出的 k 个位置都要算，batch 已经让硬件很忙时，多算的部分就不再藏在读权重的时间里了。这也是工业引擎在高负载时会自动减少、甚至关闭投机的原因。

> **要点**
>
> 投机解码 = 便宜地起草 + 一次前向验证。n-gram 起草在已有 token 里找和结尾相同的片段，把后面的几个 token 当草稿；验证时逐个比较草稿和模型的贪心预测，接受到第一个不一致处，再加上模型自己的那个 token。被拒绝的草稿位置只要不推进 `num_computed` 就自动作废。贪心采样下结果和不投机完全一样。

## 回顾

v5 新增 spec.py：`propose` 用 n-gram 在已有 token 里找草稿，`verify` 按模型在每个位置的贪心预测决定接受到哪里。引擎在 decode 请求后面接上草稿一起送进模型，模型按 `out_idx` 返回需要的几个位置的打分；回滚只需要把 `num_computed` 推进到被接受的位置。和 HuggingFace 仍然逐 token 一致。改写代码时平均每次前向出 3.66 个 token，用时从 9.4 s 降到 6.6 s；自由生成也有 2.37 个。

到这里，miniinfer 已经有了一个推理引擎的主要零件。它离 vLLM 这样的工业级引擎还差多远？时间到底花在了哪里？下一讲：**时间花在哪里**。

---

来源：[第130讲 投机解码](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/130/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
