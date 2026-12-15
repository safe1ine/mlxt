# 动手改 nano-vllm

本讲要解决的问题：把我们的投机解码移植过去。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

前两讲读完了 nano-vllm。读懂一个引擎最好的检验，是往里面加一个它没有的功能。这一讲把第 130 讲的 n-gram 投机解码移植进去。

在 miniinfer 里，投机解码新增了 spec.py，另外改了 4 个文件：引擎里起草和验证，模型多返回几个位置的打分，调度器和块管理器多留几个位置。到了 nano-vllm，同样的想法要穿过调度器、块管理器、请求的序列化、执行器、Context、输出层、CUDA Graph 的判断：新增 spec.py，另外改 7 个文件。这一讲的重点不在代码量，而在**每一处为什么要改**：一个功能在真实引擎里碰到的，往往是你没想到的那些地方。

![nano-vllm 的架构](assets/figures/134-0.png)

> **注意**
>
> 本站没有 GPU，这一讲的修改**没有运行验证过**，只做了语法检查。下文最后给出在 GPU 上验证的方法和脚本。读的时候请把它当成一份经过仔细推敲、但还没跑过的补丁：逻辑上的每一步都对照了源码，但真正的 bug 往往要跑起来才看得见。

## 先想清楚六个问题

动手之前，先回答六个设计问题。每个问题的答案都对应 nano-vllm 里一处具体的约束。

**1. 草稿放在哪里**？放在 `Sequence` 的一个新字段 `draft` 里，**不放进 `token_ids`**。`token_ids` 牵动太多东西：`num_tokens`、已生成的数量、前缀缓存的哈希（`seq.block(i)` 直接切 `token_ids`）。草稿随时可能被拒绝，放进去再删，就得保证这期间没有任何代码读到它们。单独放，验证完再把接受的部分 `append_token` 进去，其余代码看到的永远是真实的 token。

**2. 验证走哪条路**？decode 的那条路（`flash_attn_with_kvcache` + CUDA Graph）假定每个请求正好 1 个查询。验证要送“最后一个真实 token + k 个草稿”，每个请求 1 + k 个查询。nano-vllm 里正好有一条现成的路能处理“查询比键少、键在块池里”：**带前缀缓存的 prefill**（第 133 讲）。验证就是一次这样的 prefill：已缓存的是前面的全部 token，这一步算最后一个真实 token 和草稿。所以新写一个 `prepare_verify`，拼出 `cu_seqlens` 和块表，走 `flash_attn_varlen_func`。代价是验证步不能用 CUDA Graph。

**3. 输出层算哪些位置**？原来 prefill 只算每个请求最后一个位置的打分。验证要的是每个送入位置的打分（第 j 个位置的打分用来验证第 j + 1 个草稿）。在 `Context` 里加一个标志 `all_logits`，输出层看到它就不再只取最后一个位置。

**4. 有温度时怎么接受**？miniinfer 只有贪心，“草稿等于贪心预测”就接受。nano-vllm 只有温度采样。好在 n-gram 草稿是**确定的**（草稿分布在 d 上的概率是 1），这时第 96 讲的接受-拒绝规则会简化成一个非常简单的形式：

在每个位置照常采样 $x\sim p$；$x=d$ 就接受 $d$，否则输出 $x$，丢弃后面的位置。

为什么分布不变：第 96 讲的规则是以 min(1, p(d) ⁄ q(d)) = p(d) 的概率接受；拒绝时从 (p − q)₊ 归一化后的分布里重新采样，也就是 p 去掉 d 之后再归一化。而“采样 x ~ p，看 x 是否等于 d”：x = d 的概率正好是 p(d)；x ≠ d 时，x 的分布正好是 p 去掉 d 再归一化。两者完全相同。所以 `verify` 函数一个字都不用改：把“贪心预测”换成“采样出的 token”就行。nano-vllm 的采样器对每个位置独立加噪声，正好满足要求。

**5. 块怎么管**？草稿要占位置，可能跨进新的块。原来的 `can_append` / `may_append` 假定每步只多一个 token（第 132 讲），要改成“要放下 len + k 个位置，还差几块”。块不够时，**先放弃草稿，再考虑抢占别人**：草稿只是可能的加速，不值得把别的请求赶出去。验证之后，被拒绝的草稿如果独占了末尾的块，把块还回去，让块表重新等于请求的实际块数（`prepare_decode` 用块表的最后一块算写入槽位，多一块就写错地方）。

**6. 回滚和前缀缓存怎么协调**？和 miniinfer 一样，回滚只是让 `num_cached_tokens` 只推进到有效的位置。但 nano-vllm 的 `hash_blocks` 用 `num_cached_tokens + num_scheduled_tokens` 决定登记哪些块，所以验证之后要先把 `num_scheduled_tokens` 改成**有效的位置数**，再登记；而且登记必须在接受的 token 追加进 `token_ids` **之后**，否则算哈希时块里的 token 还不全。

还有两处不改会出错、却很容易漏掉的地方，后面讲到时再说：跨进程序列化请求时要带上草稿；`run_model` 判断要不要用 CUDA Graph 的那个条件。

## 改了哪些地方

*图 134-2 每个文件增删了多少行（只比较源码文本）。新增 132 行，其中 27 行是新文件 spec.py；改动最大的是调度器和执行器。*

```text
   +1   -0  config.py
  +17   -4  engine/block_manager.py
  +38   -3  engine/model_runner.py
  +42  -11  engine/scheduler.py
   +3   -2  engine/sequence.py
  +27   -0  engine/spec.py（新文件）
   +1   -1  layers/embed_head.py
   +3   -2  utils/context.py
 +132  -23  合计 8 个文件
```

修改后的文件放在 `miniinfer/nano_spec/nanovllm/`，目录结构和 nano-vllm 相同，覆盖过去就能用。

### 配置、Context、输出层：各一两行

*图 134-3 Config 多一个字段 `num_spec_tokens`，默认 0 表示不投机。LLMEngine 会把同名的关键字参数筛进来，所以用法是 LLM(path, `num_spec_tokens`=4)，引擎的代码不用改。*

```diff
…… 省略 16 行没变的代码
  17      kvcache_block_size: int = 256
  18      num_kvcache_blocks: int = -1
+ 19      num_spec_tokens: int = 0          # 每步最多给每个请求起草几个 token，0 表示不投机
  20
  21      def __post_init__(self):
…… 省略 5 行没变的代码
```

*图 134-4 Context 多一个 `all_logits` 标志，`set_context` 多一个参数，默认 False，原有的调用都不受影响。*

```diff
…… 省略 12 行没变的代码
  13      context_lens: torch.Tensor | None = None
  14      block_tables: torch.Tensor | None = None
+ 15      all_logits: bool = False          # 验证草稿时：每个送入位置都要打分，而不只是每个请求的最后一个
  16
  17  _CONTEXT = Context()
…… 省略 2 行没变的代码
  20      return _CONTEXT
  21
+ 22  def set_context(is_prefill, cu_seqlens_q=None, cu_seqlens_k=None, max_seqlen_q=0, max_seqlen_k=0, slot_mapping=None, context_lens=None, block_tables=None, all_logits=False):
- 21  def set_context(is_prefill, cu_seqlens_q=None, cu_seqlens_k=None, max_seqlen_q=0, max_seqlen_k=0, slot_mapping=None, context_lens=None, block_tables=None):
  23      global _CONTEXT
+ 24      _CONTEXT = Context(is_prefill, cu_seqlens_q, cu_seqlens_k, max_seqlen_q, max_seqlen_k, slot_mapping, context_lens, block_tables, all_logits)
- 23      _CONTEXT = Context(is_prefill, cu_seqlens_q, cu_seqlens_k, max_seqlen_q, max_seqlen_k, slot_mapping, context_lens, block_tables)
  25
  26  def reset_context():
…… 省略 2 行没变的代码
```

*图 134-5 输出层：验证草稿时（`is_prefill` 且 `all_logits`），每个送入位置都算打分。*

```diff
…… 省略 55 行没变的代码
  56      def forward(self, x: torch.Tensor):
  57          context = get_context()
+ 58          if context.is_prefill and not context.all_logits:
- 58          if context.is_prefill:
  59              last_indices = context.cu_seqlens_q[1:] - 1
  60              x = x[last_indices].contiguous()
…… 省略 6 行没变的代码
```

### 请求状态：草稿要跟着请求跨进程

*图 134-6 Sequence 多一个 draft 字段；序列化时也带上它。*

```diff
…… 省略 26 行没变的代码
  27          self.is_prefill = True
  28          self.block_table = []
+ 29          self.draft = []                   # 这一步的草稿 token：只在一步之内存在，不进 token_ids
  30          self.temperature = sampling_params.temperature
  31          self.max_tokens = sampling_params.max_tokens
…… 省略 41 行没变的代码
  73      def __getstate__(self):
  74          last_state = self.last_token if not self.is_prefill else self.token_ids
+ 75          return (self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state, self.draft)
- 74          return (self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state)
  76
  77      def __setstate__(self, state):
+ 78          self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state, self.draft = state
- 77          self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state = state
  79          if isinstance(last_state, list):
  80              self.token_ids = last_state
…… 省略 4 行没变的代码
```

第二处改动很容易漏掉。第 132 讲说过，张量并行时 rank 0 每一步把请求列表 pickle 之后发给其他卡，`__getstate__` 只发必要的字段，decode 时连 `token_ids` 都不发。如果不把 `draft` 加进去，其他卡上的请求 `draft` 是空的：rank 0 送进模型的是 1 + k 个 token，其他卡只送 1 个，张量形状对不上，All-Reduce 会卡住或报错。**单卡测试完全发现不了这个 bug**，一开张量并行就出问题。

### 块管理器：一次多要几个位置，回滚后退块

*图 134-7 原来的“长度除以块大小余 1 就要一块新的”换成一般的“要放下 len + extra 个位置还差几块”；新增 trim，回滚后把多出来的块还回去。*

```diff
…… 省略 100 行没变的代码
  101          seq.block_table.clear()
  102
+ 103      def num_missing_blocks(self, seq: Sequence, extra: int) -> int:
+ 104          # 要放下 len(seq) + extra 个位置（extra 是草稿数），块表还差几块。extra = 0 时就是原来的 len(seq) % 块大小 == 1
+ 105          need = (len(seq) + extra + self.block_size - 1) // self.block_size
+ 106          return max(0, need - len(seq.block_table))
+ 107
+ 108      def can_append(self, seq: Sequence, extra: int = 0) -> bool:
+ 109          return len(self.free_block_ids) >= self.num_missing_blocks(seq, extra)
- 103      def can_append(self, seq: Sequence) -> bool:
- 104          return len(self.free_block_ids) >= (len(seq) % self.block_size == 1)
  110
+ 111      def may_append(self, seq: Sequence, extra: int = 0):
+ 112          for _ in range(self.num_missing_blocks(seq, extra)):
- 106      def may_append(self, seq: Sequence):
- 107          if len(seq) % self.block_size == 1:
  113              seq.block_table.append(self._allocate_block())
  114
+ 115      def trim(self, seq: Sequence):
+ 116          # 回滚之后：末尾只装了被拒草稿的块还给空闲列表，让块表重新等于 seq.num_blocks 块
+ 117          while len(seq.block_table) > seq.num_blocks:
+ 118              block_id = seq.block_table.pop()
+ 119              self.blocks[block_id].ref_count -= 1
+ 120              if self.blocks[block_id].ref_count == 0:
+ 121                  self._deallocate_block(block_id)
+ 122
  123      def hash_blocks(self, seq: Sequence):
  124          start = seq.num_cached_tokens // self.block_size
…… 省略 9 行没变的代码
```

**代码走读：`nano_spec/nanovllm/engine/block_manager.py`**

```python
    def num_missing_blocks(self, seq: Sequence, extra: int) -> int:
        # 要放下 len(seq) + extra 个位置（extra 是草稿数），块表还差几块。extra = 0 时就是原来的 len(seq) % 块大小 == 1
        need = (len(seq) + extra + self.block_size - 1) // self.block_size
        return max(0, need - len(seq.block_table))

    def can_append(self, seq: Sequence, extra: int = 0) -> bool:
        return len(self.free_block_ids) >= self.num_missing_blocks(seq, extra)

    def may_append(self, seq: Sequence, extra: int = 0):
        for _ in range(self.num_missing_blocks(seq, extra)):
            seq.block_table.append(self._allocate_block())

    def trim(self, seq: Sequence):
        # 回滚之后：末尾只装了被拒草稿的块还给空闲列表，让块表重新等于 seq.num_blocks 块
        while len(seq.block_table) > seq.num_blocks:
            block_id = seq.block_table.pop()
            self.blocks[block_id].ref_count -= 1
            if self.blocks[block_id].ref_count == 0:
                self._deallocate_block(block_id)
```

**代码步骤**

1. **还差几块**（第 103–106 行）

   放下 len(seq) + extra 个位置要 ⌈(len + extra) ÷ 块大小⌉ 块，减去块表里已有的。extra = 0 时：块表原来覆盖前 len − 1 个位置，如果 len 除以块大小余 1，最后一个 token 正好在新的一块里，差 1 块，否则差 0 块，和原来的判断完全一样。

2. **`can_append` / `may_append` 多一个参数**（第 108–113 行）

   默认 extra = 0，所以没有草稿时，调度器原来的调用方式照样成立。

3. **trim：退还只装了被拒草稿的块**（第 115–121 行）

   假设块大小 256，请求长度 254，起草 4 个：要放下 258 个位置，多拿了 1 块。验证后只接受了 1 个草稿，长度变成 256（加上模型自己的那个 token），只需要 1 块。多拿的那块里只有被拒草稿的 K、V，退还给空闲队列。

   它不会被登记进前缀缓存：`hash_blocks` 只登记有效位置以内的满块，而这一块完全在有效位置之外。

### 调度器：起草、验证、回滚

*图 134-8 scheduler.py 的改动：decode 时起草并按草稿数要块，新增 propose，postprocess 改成逐请求验证、追加、回滚。*

```diff
…… 省略 3 行没变的代码
    4  from nanovllm.engine.sequence import Sequence, SequenceStatus
    5  from nanovllm.engine.block_manager import BlockManager
+   6  from nanovllm.engine.spec import propose, verify
    7
    8
…… 省略 6 行没变的代码
   15          self.block_size = config.kvcache_block_size
   16          self.block_manager = BlockManager(config.num_kvcache_blocks, config.kvcache_block_size)
+  17          self.num_spec_tokens = config.num_spec_tokens
+  18          self.num_accepted = 0                     # 一共接受了多少个草稿 token
   19          self.waiting: deque[Sequence] = deque()
   20          self.running: deque[Sequence] = deque()
…… 省略 37 行没变的代码
   58              return scheduled_seqs, True
   59
+  60          # decode（可以带草稿）
-  57          # decode
   61          while self.running and len(scheduled_seqs) < self.max_num_seqs:
   62              seq = self.running.popleft()
+  63              seq.draft = self.propose(seq, self.max_num_batched_tokens - num_batched_tokens)
+  64              while not self.block_manager.can_append(seq, len(seq.draft)):
+  65                  if seq.draft:
+  66                      seq.draft = []                    # 块不够：先放弃草稿，再考虑抢占别人
+  67                  elif self.running:
-  60              while not self.block_manager.can_append(seq):
-  61                  if self.running:
   68                      self.preempt(self.running.pop())
   69                  else:
…… 省略 1 行没变的代码
   71                      break
   72              else:
+  73                  seq.num_scheduled_tokens = 1 + len(seq.draft)
+  74                  num_batched_tokens += seq.num_scheduled_tokens
-  67                  seq.num_scheduled_tokens = 1
   75                  seq.is_prefill = False
+  76                  self.block_manager.may_append(seq, len(seq.draft))
-  69                  self.block_manager.may_append(seq)
   77                  scheduled_seqs.append(seq)
   78          assert scheduled_seqs
…… 省略 1 行没变的代码
   80          return scheduled_seqs, False
   81
+  82      def propose(self, seq: Sequence, budget: int) -> list[int]:
+  83          # 草稿数不超过：设定的上限、这个请求还能生成的数量减一、这一步剩下的 token 预算减一
+  84          k = min(self.num_spec_tokens, seq.max_tokens - seq.num_completion_tokens - 1, budget - 1)
+  85          return propose(seq.token_ids, k) if k > 0 else []
+  86
   87      def preempt(self, seq: Sequence):
   88          seq.status = SequenceStatus.WAITING
…… 省略 3 行没变的代码
   92
   93      def postprocess(self, seqs: list[Sequence], token_ids: list[int], is_prefill: bool):
+  94          i = 0
+  95          for seq in seqs:
+  96              draft, seq.draft = seq.draft, []
+  97              pred = token_ids[i:i + 1 + len(draft)]    # 这个请求的 1 + 草稿数 个位置上采样出的 token
+  98              i += 1 + len(draft)
+  99              if is_prefill and seq.num_cached_tokens + seq.num_scheduled_tokens < seq.num_tokens:
+ 100                  self.block_manager.hash_blocks(seq)   # 分块 prefill 的中间一段：不出 token
+ 101                  seq.num_cached_tokens += seq.num_scheduled_tokens
+ 102                  seq.num_scheduled_tokens = 0
+ 103                  continue
+ 104              new = verify(draft, pred)                 # 没有草稿时就是 [pred[0]]，和原来一样
+ 105              self.num_accepted += len(new) - 1
+ 106              finished = False
+ 107              for n, token_id in enumerate(new, 1):
+ 108                  seq.append_token(token_id)
+ 109                  if (not seq.ignore_eos and token_id == self.eos) or seq.num_completion_tokens == seq.max_tokens:
+ 110                      finished = True
+ 111                      break
+ 112              if not is_prefill:
+ 113                  # 回滚：KV 有效的只有最后一个真实 token 和被接受（并且追加了）的草稿
+ 114                  seq.num_scheduled_tokens = min(n + 1, len(new))
+ 115              self.block_manager.hash_blocks(seq)       # 要在追加之后：被接受的草稿所在的块，这时才有完整的 token
-  82          for seq, token_id in zip(seqs, token_ids):
-  83              self.block_manager.hash_blocks(seq)
  116              seq.num_cached_tokens += seq.num_scheduled_tokens
  117              seq.num_scheduled_tokens = 0
+ 118              if finished:
-  86              if is_prefill and seq.num_cached_tokens < seq.num_tokens:
-  87                  continue
-  88              seq.append_token(token_id)
-  89              if (not seq.ignore_eos and token_id == self.eos) or seq.num_completion_tokens == seq.max_tokens:
  119                  seq.status = SequenceStatus.FINISHED
  120                  self.block_manager.deallocate(seq)
  121                  self.running.remove(seq)
+ 122              else:
+ 123                  self.block_manager.trim(seq)
```

**代码走读：`nano_spec/nanovllm/engine/scheduler.py`**

```python
        # decode（可以带草稿）
        while self.running and len(scheduled_seqs) < self.max_num_seqs:
            seq = self.running.popleft()
            seq.draft = self.propose(seq, self.max_num_batched_tokens - num_batched_tokens)
            while not self.block_manager.can_append(seq, len(seq.draft)):
                if seq.draft:
                    seq.draft = []                    # 块不够：先放弃草稿，再考虑抢占别人
                elif self.running:
                    self.preempt(self.running.pop())
                else:
                    self.preempt(seq)
                    break
            else:
                seq.num_scheduled_tokens = 1 + len(seq.draft)
                num_batched_tokens += seq.num_scheduled_tokens
                seq.is_prefill = False
                self.block_manager.may_append(seq, len(seq.draft))
                scheduled_seqs.append(seq)
        assert scheduled_seqs
        self.running.extendleft(reversed(scheduled_seqs))
        return scheduled_seqs, False

    def propose(self, seq: Sequence, budget: int) -> list[int]:
        # 草稿数不超过：设定的上限、这个请求还能生成的数量减一、这一步剩下的 token 预算减一
        k = min(self.num_spec_tokens, seq.max_tokens - seq.num_completion_tokens - 1, budget - 1)
        return propose(seq.token_ids, k) if k > 0 else []

    def preempt(self, seq: Sequence):
        seq.status = SequenceStatus.WAITING
        seq.is_prefill = True
        self.block_manager.deallocate(seq)
        self.waiting.appendleft(seq)

    def postprocess(self, seqs: list[Sequence], token_ids: list[int], is_prefill: bool):
        i = 0
        for seq in seqs:
            draft, seq.draft = seq.draft, []
            pred = token_ids[i:i + 1 + len(draft)]    # 这个请求的 1 + 草稿数 个位置上采样出的 token
            i += 1 + len(draft)
            if is_prefill and seq.num_cached_tokens + seq.num_scheduled_tokens < seq.num_tokens:
                self.block_manager.hash_blocks(seq)   # 分块 prefill 的中间一段：不出 token
                seq.num_cached_tokens += seq.num_scheduled_tokens
                seq.num_scheduled_tokens = 0
                continue
            new = verify(draft, pred)                 # 没有草稿时就是 [pred[0]]，和原来一样
            self.num_accepted += len(new) - 1
            finished = False
            for n, token_id in enumerate(new, 1):
                seq.append_token(token_id)
                if (not seq.ignore_eos and token_id == self.eos) or seq.num_completion_tokens == seq.max_tokens:
                    finished = True
                    break
            if not is_prefill:
                # 回滚：KV 有效的只有最后一个真实 token 和被接受（并且追加了）的草稿
                seq.num_scheduled_tokens = min(n + 1, len(new))
            self.block_manager.hash_blocks(seq)       # 要在追加之后：被接受的草稿所在的块，这时才有完整的 token
            seq.num_cached_tokens += seq.num_scheduled_tokens
            seq.num_scheduled_tokens = 0
            if finished:
                seq.status = SequenceStatus.FINISHED
                self.block_manager.deallocate(seq)
                self.running.remove(seq)
            else:
                self.block_manager.trim(seq)
```

**代码步骤**

1. **每个 decode 的请求先起草**（第 62–63 行）

   用 n-gram 在这个请求已有的 token 里找草稿（第 130 讲）。起草是纯 Python 的列表比较，在调度器里做，执行器不用知道草稿是怎么来的。

2. **块不够：先放弃草稿，再抢占**（第 64–71 行）

   原来的抢占循环多了第一个分支：块不够、而且有草稿，就先把草稿清空再试。清空后 extra = 0，就回到了原来的逻辑：还不够才抢占运行队列末尾的请求。

3. **这一步算 1 + 草稿数个位置**（第 72–77 行）

   记进 `num_scheduled_tokens`，并累计到这一步的 token 数里（原来 decode 不需要算预算，每个请求 1 个）。块按草稿数一次要够。

4. **草稿数的三个上限**（第 82–85 行）

   不超过设定的 `num_spec_tokens`；不超过这个请求还能生成的数量减一（这一步最多出草稿数 + 1 个 token，不能超过 `max_tokens`）；不超过这一步剩下的 token 预算减一（要给最后一个真实 token 留一个位置）。

5. **取出这个请求的那几个预测**（第 94–98 行）

   执行器返回的 token 列表是所有请求的所有位置拼起来的：每个请求占 1 + 草稿数个。按顺序切出来。草稿用完就清空，下一步重新起草。

6. **分块 prefill 的中间一段：照旧**（第 99–103 行）

   和原来一样：提示还没算完，只记账、登记哈希，不出 token。

7. **验证，追加**（第 104–111 行）

   `verify` 和 miniinfer 的完全相同：接受到第一个不一致处，再加上那个位置采样出的 token。没有草稿时返回的就是 [pred[0]]，和原来的“接上新 token”一样。

   逐个追加，遇到结束符或到了长度上限就停，后面的不要。

8. **回滚：有效的位置数**（第 112–114 行）

   这一步写了 1 + 草稿数个位置的 K、V，有效的是：最后一个真实 token，加上被接受**并且追加了**的草稿。设追加了 n 个 token、verify 返回了 len(new) 个：正常情况下 n = len(new)，有效的是 len(new) 个（最后追加的那个是采样出来的，它的 K、V 还没算）；中途遇到结束符时 n 更小，有效的是 n + 1 个。合起来就是 min(n + 1, len(new))。

   prefill 步不用改：算了几个就有效几个。

9. **先追加，再登记，再推进**（第 115–117 行）

   顺序和原来不同：原来是先登记哈希，再追加 token。现在被接受的草稿可能正好填满一块，这一块的最后几个 token 在追加之前还不在 `token_ids` 里，算出来的哈希就错了。改成先追加再登记，对 prefill 也没有影响（追加的 token 不在 prefill 登记的范围内）。

10. **结束，或者退还多余的块**（第 118–123 行）

   结束的请求释放全部块；没结束的，用 `trim` 把只装了被拒草稿的块还回去。

### 执行器：新的拼输入函数，和一个容易漏的条件

*图 134-9 `model_runner.py` 的改动：新增 `prepare_verify`；温度按位置展开；`run_model` 判断是否用 CUDA Graph 的条件改成看 Context；run 按有没有草稿选择拼输入的函数。*

```diff
…… 省略 187 行没变的代码
  188          return input_ids, positions
  189
+ 190      def prepare_verify(self, seqs: list[Sequence]):
+ 191          # 带草稿的 decode：每个请求送入“最后一个真实 token + 草稿”，按带前缀缓存的 prefill 那条路走
+ 192          input_ids = []
+ 193          positions = []
+ 194          cu_seqlens_q = [0]
+ 195          cu_seqlens_k = [0]
+ 196          max_seqlen_q = 0
+ 197          max_seqlen_k = 0
+ 198          slot_mapping = []
+ 199          for seq in seqs:
+ 200              start = len(seq) - 1                      # 最后一个真实 token 的位置
+ 201              ids = [seq.last_token] + seq.draft
+ 202              end = start + len(ids)
+ 203              input_ids.extend(ids)
+ 204              positions.extend(range(start, end))
+ 205              cu_seqlens_q.append(cu_seqlens_q[-1] + len(ids))
+ 206              cu_seqlens_k.append(cu_seqlens_k[-1] + end)
+ 207              max_seqlen_q = max(len(ids), max_seqlen_q)
+ 208              max_seqlen_k = max(end, max_seqlen_k)
+ 209              for p in range(start, end):
+ 210                  slot_mapping.append(seq.block_table[p // self.block_size] * self.block_size + p % self.block_size)
+ 211          block_tables = self.prepare_block_tables(seqs)
+ 212          input_ids = torch.tensor(input_ids, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
+ 213          positions = torch.tensor(positions, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
+ 214          cu_seqlens_q = torch.tensor(cu_seqlens_q, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
+ 215          cu_seqlens_k = torch.tensor(cu_seqlens_k, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
+ 216          slot_mapping = torch.tensor(slot_mapping, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
+ 217          set_context(True, cu_seqlens_q, cu_seqlens_k, max_seqlen_q, max_seqlen_k, slot_mapping, None, block_tables, all_logits=True)
+ 218          return input_ids, positions
+ 219
  220      def prepare_sample(self, seqs: list[Sequence]):
+ 221          temperatures = [seq.temperature for seq in seqs for _ in range(1 + len(seq.draft))]
- 191          temperatures = [seq.temperature for seq in seqs]
  222          temperatures = torch.tensor(temperatures, dtype=torch.float32, pin_memory=True).cuda(non_blocking=True)
  223          return temperatures
…… 省略 1 行没变的代码
  225      @torch.inference_mode()
  226      def run_model(self, input_ids: torch.Tensor, positions: torch.Tensor, is_prefill: bool):
+ 227          if get_context().is_prefill or self.enforce_eager or input_ids.size(0) > 512:   # 验证草稿也走这里，不用 CUDA Graph
- 197          if is_prefill or self.enforce_eager or input_ids.size(0) > 512:
  228              return self.model.compute_logits(self.model(input_ids, positions))
  229          else:
…… 省略 13 行没变的代码
  243
  244      def run(self, seqs: list[Sequence], is_prefill: bool) -> list[int]:
+ 245          if is_prefill:
+ 246              input_ids, positions = self.prepare_prefill(seqs)
+ 247          elif any(seq.draft for seq in seqs):
+ 248              input_ids, positions = self.prepare_verify(seqs)
+ 249          else:
+ 250              input_ids, positions = self.prepare_decode(seqs)
- 215          input_ids, positions = self.prepare_prefill(seqs) if is_prefill else self.prepare_decode(seqs)
  251          temperatures = self.prepare_sample(seqs) if self.rank == 0 else None
  252          logits = self.run_model(input_ids, positions, is_prefill)
…… 省略 40 行没变的代码
```

**代码走读：`nano_spec/nanovllm/engine/model_runner.py`**

```python
    def prepare_verify(self, seqs: list[Sequence]):
        # 带草稿的 decode：每个请求送入“最后一个真实 token + 草稿”，按带前缀缓存的 prefill 那条路走
        input_ids = []
        positions = []
        cu_seqlens_q = [0]
        cu_seqlens_k = [0]
        max_seqlen_q = 0
        max_seqlen_k = 0
        slot_mapping = []
        for seq in seqs:
            start = len(seq) - 1                      # 最后一个真实 token 的位置
            ids = [seq.last_token] + seq.draft
            end = start + len(ids)
            input_ids.extend(ids)
            positions.extend(range(start, end))
            cu_seqlens_q.append(cu_seqlens_q[-1] + len(ids))
            cu_seqlens_k.append(cu_seqlens_k[-1] + end)
            max_seqlen_q = max(len(ids), max_seqlen_q)
            max_seqlen_k = max(end, max_seqlen_k)
            for p in range(start, end):
                slot_mapping.append(seq.block_table[p // self.block_size] * self.block_size + p % self.block_size)
        block_tables = self.prepare_block_tables(seqs)
        input_ids = torch.tensor(input_ids, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        positions = torch.tensor(positions, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        cu_seqlens_q = torch.tensor(cu_seqlens_q, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        cu_seqlens_k = torch.tensor(cu_seqlens_k, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        slot_mapping = torch.tensor(slot_mapping, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        set_context(True, cu_seqlens_q, cu_seqlens_k, max_seqlen_q, max_seqlen_k, slot_mapping, None, block_tables, all_logits=True)
        return input_ids, positions

    def prepare_sample(self, seqs: list[Sequence]):
        temperatures = [seq.temperature for seq in seqs for _ in range(1 + len(seq.draft))]
        temperatures = torch.tensor(temperatures, dtype=torch.float32, pin_memory=True).cuda(non_blocking=True)
        return temperatures

    @torch.inference_mode()
    def run_model(self, input_ids: torch.Tensor, positions: torch.Tensor, is_prefill: bool):
        if get_context().is_prefill or self.enforce_eager or input_ids.size(0) > 512:   # 验证草稿也走这里，不用 CUDA Graph
            return self.model.compute_logits(self.model(input_ids, positions))
        else:
            bs = input_ids.size(0)
            context = get_context()
            graph = self.graphs[next(x for x in self.graph_bs if x >= bs)]
            graph_vars = self.graph_vars
            graph_vars["input_ids"][:bs] = input_ids
            graph_vars["positions"][:bs] = positions
            graph_vars["slot_mapping"].fill_(-1)
            graph_vars["slot_mapping"][:bs] = context.slot_mapping
            graph_vars["context_lens"].zero_()
            graph_vars["context_lens"][:bs] = context.context_lens
            graph_vars["block_tables"][:bs, :context.block_tables.size(1)] = context.block_tables
            graph.replay()
            return self.model.compute_logits(graph_vars["outputs"][:bs])

    def run(self, seqs: list[Sequence], is_prefill: bool) -> list[int]:
        if is_prefill:
            input_ids, positions = self.prepare_prefill(seqs)
        elif any(seq.draft for seq in seqs):
            input_ids, positions = self.prepare_verify(seqs)
        else:
            input_ids, positions = self.prepare_decode(seqs)
        temperatures = self.prepare_sample(seqs) if self.rank == 0 else None
        logits = self.run_model(input_ids, positions, is_prefill)
        token_ids = self.sampler(logits, temperatures).tolist() if self.rank == 0 else None
        reset_context()
        return token_ids
```

**代码步骤**

1. **每个请求：最后一个真实 token + 草稿**（第 199–208 行）

   起点是最后一个真实 token 的位置 len − 1，这一步算 [len − 1, len − 1 + 1 + k)。查询有 1 + k 个，键有 len + k 个（前面的全部，加上这一步的）。和 `prepare_prefill` 处理“前缀缓存命中”的情况一模一样，只是这里的“已缓存”是前面全部的 token。

   没有草稿的请求（这一步没找到草稿）也走这里，就是 1 个查询，混在一起没有问题。

2. **逐个位置算槽位**（第 209–210 行）

   1 + k 个位置可能跨一个块的边界，所以逐个位置算：块表第 p ÷ 块大小 块，块内偏移 p mod 块大小。块管理器已经保证块表够长。

3. **一定传块表，打开 `all_logits`**（第 211–218 行）

   键的大部分在块池里，所以块表总是要传。`is_prefill=True` 让注意力层走 `flash_attn_varlen_func`；`all_logits=True` 让输出层算每个位置的打分。

4. **温度按位置展开**（第 220–223 行）

   采样器对每一行打分用一个温度。现在一个请求有 1 + k 行，温度也要重复 1 + k 次。prefill 时草稿都是空的，和原来一样每个请求一个。

5. **容易漏的条件：看 Context，而不是参数**（第 226–228 行）

   原来的条件是 `if is_prefill or …`，这个 `is_prefill` 是调度器传来的参数。验证步在调度器看来是 decode 步（参数是 False），原来的条件会让它去重放 decode 的 CUDA Graph：把 1 + k 个 token 当成 1 + k 个请求塞进图里。验证步的 Context 里没有 `context_lens`，拷进缓冲区时就会报错；就算补上，图里录的也是“每个请求 1 个查询”的 decode kernel，算的不是我们要的东西。

   更麻烦的是，用 `enforce_eager=True` 调试时根本走不到这个分支，关掉它才出错。

   改成看 `get_context().is_prefill`：真正的 prefill 和验证步都是 True，都直接执行。只有每个请求正好 1 个 token 的普通 decode 才用图。

6. **三选一**（第 244–250 行）

   prefill 步照旧；decode 步里只要有一个请求带草稿，就整步走验证；全都没有草稿（比如都找不到 n-gram），走原来的 decode，仍然能用 CUDA Graph。

## 怎么验证

在有 NVIDIA GPU 的机器上：克隆 nano-vllm 并切到 `bb823b3`，按它的 README 装好依赖，把 `miniinfer/nano_spec/nanovllm/` 下的 8 个文件覆盖到同名位置，然后运行 `miniinfer/nano_spec/check_spec.py`：

```bash
python check_spec.py ~/huggingface/Qwen3-0.6B 0
```

```bash
python check_spec.py ~/huggingface/Qwen3-0.6B 4
```

第一次关闭投机，第二次每步最多 4 个草稿，三个请求各生成 256 个 token，温度取 $10^{-5}$（效果接近贪心）。第二次运行会打印吞吐、接受的草稿数，以及每个请求和不投机时“前多少个 token 相同”。

为什么不直接要求“完全相同”：在 miniinfer 里，我们在 CPU 上用 FP32，投机和不投机走的是同一段注意力代码，结果逐 token 相同（第 130 讲）。在 GPU 上，验证步走 `flash_attn_varlen_func`，普通 decode 走 `flash_attn_with_kvcache` 和 CUDA Graph，batch 的形状也不同，BF16 下打分会有末位的差异。两个候选的打分很接近时，选择可能翻转，之后的内容就会不同（第 129 讲量化时见过同样的现象）。所以合理的预期是：大多数请求全部相同，少数在很靠后的位置开始不同；如果从前几个 token 就开始不同，那就是移植有 bug。

还应该测的：

- **张量并行**：`LLM(path, num_spec_tokens=4, tensor_parallel_size=2)`，检验草稿的序列化。
- **块很紧的时候**：把 `gpu_memory_utilization` 调小，让抢占和“先放弃草稿”的分支真正跑到。
- **前缀缓存**：同一个提示跑两遍，第二遍应当命中；投机产生的块登记不能出错。
- **长度上限和结束符**：`max_tokens` 取一个很小的数，检查生成的 token 数正好是它。

> **在 GPU 上能快多少**
>
> 第 130 讲在 CPU 上，照抄型任务每次前向出 3.66 个 token，用时只降到七成：CPU 上多算 4 个位置并不便宜。GPU 上小 batch 的 decode 是读权重受限的，多算几个位置几乎不加时间，所以同样的接受率，加速比会更接近“每次前向出几个 token”。但这份移植有两个新的代价：验证步不能用 CUDA Graph，每步多了几百次 kernel 发射的开销（第 89 讲）；调度器每步要在 Python 里为每个请求做一次 n-gram 查找。batch 很大时，decode 本身已经接近计算受限，多算的草稿位置不再免费，投机反而可能变慢。vLLM 的做法是把草稿的验证也录进 CUDA Graph，并在负载高时减少草稿数（第 135 讲）。这些都要实测才知道，本站没有数字。

> **要点**
>
> 把投机解码移植进 nano-vllm：草稿单独放在请求的 draft 字段里，不进 `token_ids`；验证复用“带前缀缓存的 prefill”那条路（变长 FlashAttention + 块表），输出层每个位置都打分；n-gram 草稿是确定的，“每个位置照常采样、等于草稿就接受”就是精确的接受-拒绝采样；块不够先放弃草稿再抢占，验证后退还多余的块；回滚时先追加被接受的 token，再按有效位置数登记哈希、推进 `num_cached_tokens`。另有两处不改就出错：序列化要带上草稿（张量并行），判断用不用 CUDA Graph 要看 Context。

## 回顾

同一个投机解码，miniinfer 里新增 1 个文件、改 4 个，nano-vllm 里新增 1 个、改 7 个，一共新增 132 行。多出来的改动几乎都来自 nano-vllm 为了快而做的设计：调度和执行分开（草稿要在两边都看得见）、多进程张量并行（草稿要序列化）、decode 专用的 kernel 和 CUDA Graph（验证要换一条路走）、prefill 只算最后一个位置的输出层（要加开关）、按块登记的前缀缓存（回滚要和登记的顺序配合）。这也是读大型引擎源码时的常态：一个功能的核心逻辑往往只有几十行，难的是它和已有的每一项优化怎么共存。

第 17 篇到这里结束。第 18 篇去读真正的工业级引擎：vLLM 怎么把 prefill 和 decode 统一调度、怎么做投机解码和量化 kernel，SGLang 的 RadixAttention 和零开销调度。下一讲：**vLLM 的架构**。

---

来源：[第134讲 动手改 nano-vllm](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/134/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
