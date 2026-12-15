# 分页 KV 管理

本讲要解决的问题：KV 按块按需分配，同样的显存放下更多请求。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

v2 给每个请求按“提示 + 最大输出”预留一整块连续的 KV Cache。请求刚进来时，它只用了提示那一小段，后面的空间要等它慢慢生成才用得上；可这块空间从一开始就被占住了，别的请求用不了。KV 的空间一紧张，能同时跑的请求数就由“最大长度”而不是“实际用了多少”决定。

第 75 讲的 PagedAttention 给出了办法：把 KV 的空间切成固定大小的块，所有请求共用一个块池；每个请求用一张**块表**记下自己的 KV 放在哪些块里，用到哪里拿到哪里。这一讲把它写进 miniinfer，顺带处理分页带来的新问题：块用完了怎么办。

![miniinfer 的架构](assets/figures/127-0.png)

## 设计：块池、块表、和一个“看起来连续”的视图

三样东西：

- **块池**（KVPool）：一开始就分配好一大块内存，形状 [层数, 块数, 块大小, KV 头数, 头维度]，K、V 各一份。块大小取 16 个位置，Qwen3-0.6B 在 FP32 下一个块（28 层合计）是 16 × 224 KiB = 3.5 MiB。
- **块表**：每个请求一个整数列表。第 j 项是“我的第 j 个 16 位置的段，放在池子里的第几块”。位置 p 在第 `table[p // 16]` 块的第 `p % 16` 格。
- **块管理器**（BlockManager）：一个空闲块的列表。请求进来时按提示长度拿块；decode 时位置跨进新块，再拿一块；请求结束，块还回来。

用一个例子看块表：块大小 16，请求 A 有 20 个 token，请求 B 有 40 个。

```text
块池：  [ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ] …
         A    B    A    B    B
A 的块表 = [0, 2]       位置 0–15 在块 0，16–19 在块 2 的前 4 格
B 的块表 = [1, 3, 4]    位置 0–15、16–31、32–39
```

A 的两个块在池子里并不相邻，中间夹着 B 的块，这正是分页的意义：不需要连续的空间。

模型怎么办？注意力要的是“从位置 0 到现在的全部 K、V”。我们给每个请求包一个小对象 `SeqKV`，它和 v1 的 `KVCache` **接口完全一样**（`write(layer, pos, k, v)` 和 `read(layer, end)`），内部按块表把位置换算成块和格子。这样 model.py 一行都不用改：模型只管调用 write 和 read，不知道背后是一整块还是很多小块。

## block_manager.py：分页的部分

这个文件里和前缀缓存有关的部分（allocate 里算哈希、查表的几行，以及 register）留到下一讲，这一讲只看分页本身。

**代码走读：`v3/block_manager.py`**

```python
"""v3：分页的 KV Cache。所有请求共用一个块池，每个请求用一张块表记下自己的 KV 在哪些块里。"""
import torch

class KVPool:
    """一大块预先分配好的显存，切成 num_blocks 个块，每块放 block_size 个位置的 K、V。"""

    def __init__(self, cfg, num_blocks, block_size, dtype=torch.float32, device="cpu"):
        shape = (cfg.num_layers, num_blocks, block_size, cfg.num_kv_heads, cfg.head_dim)
        self.k = torch.zeros(shape, dtype=dtype, device=device)
        self.v = torch.zeros(shape, dtype=dtype, device=device)
        self.block_size = block_size

class SeqKV:
    """一个请求看到的 KV Cache。接口和 v1 的 KVCache 一样，所以 model.py 不用改。"""

    def __init__(self, pool, block_table):
        self.pool, self.table = pool, block_table

    def _slots(self, pos):
        # 第 p 个位置在第 table[p // B] 个块里的第 p % B 格
        B = self.pool.block_size
        table = torch.tensor(self.table, device=pos.device)
        return table[pos // B], pos % B

    def write(self, layer, pos, k, v):
        blk, off = self._slots(pos)
        self.pool.k[layer, blk, off] = k
        self.pool.v[layer, blk, off] = v

    def read(self, layer, end):
        # 按块表把这个请求的块取出来，拼成连续的 [end, KV 头数, head_dim]
        B = self.pool.block_size
        n = (end + B - 1) // B
        table = self.table[:n]
        k = self.pool.k[layer, table].reshape(-1, *self.pool.k.shape[3:])[:end]
        v = self.pool.v[layer, table].reshape(-1, *self.pool.v.shape[3:])[:end]
        return k, v

class BlockManager:
    """管块的分配和回收。前缀缓存（第 76 讲）也在这里：内容相同的整块可以被多个请求共用。"""

    def __init__(self, num_blocks, block_size, prefix_cache=False):
        self.block_size = block_size
        self.free = list(range(num_blocks))         # 空闲块的编号
        self.ref = [0] * num_blocks                 # 每个块被几个请求用着
        self.prefix_cache = prefix_cache
        self.hash_of = [None] * num_blocks          # 块里存的是哪段内容（只记装满的块）
        self.block_of = {}                          # 内容的哈希 → 块编号

    def num_free(self):
        return len(self.free)

    def _take(self):
        blk = self.free.pop(0)                      # 取最早空出来的块
        if self.hash_of[blk] is not None:           # 它原来缓存的内容要作废了
            del self.block_of[self.hash_of[blk]]
            self.hash_of[blk] = None
        self.ref[blk] = 1
        return blk

    def blocks_needed(self, n_tokens):
        return (n_tokens + self.block_size - 1) // self.block_size

    def allocate(self, seq):
        """请求进 batch：给它要算的全部 token（提示，被抢占过的还有已生成的部分）分配块。
        返回能直接复用的位置数（前缀缓存命中）。"""
        B, h, hit, n = self.block_size, None, 0, len(seq.tokens)
        seq.block_table, seq.block_hashes = [], []
        for i in range(self.blocks_needed(n)):
            chunk = tuple(seq.tokens[i * B:(i + 1) * B])
            full = len(chunk) == B
            h = hash((h, chunk)) if full else None  # 哈希连着前面所有块：前缀相同才算相同
            # 只复用不含最后一个 token 的整块：最后一个 token 总要算一遍，才能得到下一个 token 的打分
            if self.prefix_cache and full and h in self.block_of and hit == i * B and (i + 1) * B < n:
                blk = self.block_of[h]              # 命中：直接用别人算好的块
                if self.ref[blk] == 0:
                    self.free.remove(blk)
                self.ref[blk] += 1
                hit += B
            else:
                blk = self._take()
            seq.block_table.append(blk)
            seq.block_hashes.append(h)
        return hit

    def append_slot(self, seq):
        """decode 前调用：如果下一个位置要进新块，就再拿一块。拿不到返回 False。"""
        if len(seq.tokens) > len(seq.block_table) * self.block_size:
            if not self.free:
                return False
            seq.block_table.append(self._take())
            seq.block_hashes.append(None)
        return True

    def register(self, seq):
        """一步算完后，把这个请求新装满的块登记进前缀缓存。"""
        if not self.prefix_cache:
            return
        B = self.block_size
        for i, blk in enumerate(seq.block_table):
            if (i + 1) * B > seq.num_computed:      # 这一块还没装满，或者还没算完
                break
            if seq.block_hashes[i] is None:         # decode 新装满的块：现在才知道它的内容
                prev = seq.block_hashes[i - 1] if i else None
                seq.block_hashes[i] = hash((prev, tuple(seq.tokens[i * B:(i + 1) * B])))
            h = seq.block_hashes[i]
            if self.hash_of[blk] is None and h not in self.block_of:
                self.block_of[h], self.hash_of[blk] = blk, h

    def release(self, seq):
        # 请求结束或被抢占：引用计数减一，没人用的块回到空闲列表（内容先留着，还可能被命中）
        for blk in reversed(seq.block_table):
            self.ref[blk] -= 1
            if self.ref[blk] == 0:
                self.free.append(blk)
        seq.block_table, seq.block_hashes = [], []
```

**代码步骤**

1. **块池：一次分配好**（第 5–12 行）

   [28, 块数, 16, 8, 128]，K、V 各一份。压测里用 20 块（320 个位置），只有 70 MiB；真实服务会把扣掉权重之后的显存几乎全部分给块池（第 71 讲的显存账本）。

2. **SeqKV：位置换算成块和格子**（第 15–25 行）

   `table[pos // B]` 是块号，`pos % B` 是块内的格子。`pos` 是一批位置，换算也是一批一起做。

   块表是请求自己的那个列表，SeqKV 只是引用它。decode 时块管理器往块表里追加新块，SeqKV 立刻就能看到。

3. **写：每个位置写到它的格子**（第 27–30 行）

   用两个下标张量（块号、格子号）一次写入一批位置。和 v1 的 `self.k[layer, pos] = k` 相比，只是多了一次换算。

4. **读：按块表取出来，拼成连续的**（第 32–39 行）

   前 end 个位置占前 ⌈end ÷ 16⌉ 个块。`self.pool.k[layer, table]` 按块号取出这些块，[n, 16, 8, 128]，reshape 成 [n × 16, 8, 128]，再截到 end。

   这一步会把这个请求的 KV **复制**成一块连续的内存，每层、每步都要复制一次。我们用它换来代码的简单：注意力还是原来的写法。工业引擎的 PagedAttention kernel 直接按块表去读，不做这次复制（第 85 讲）。第 131 讲会看到这次复制的代价。

5. **块管理器的状态**（第 42–54 行）

   空闲块列表 `free`，每个块的引用计数 `ref`（这一讲里每个块只属于一个请求，计数非 0 即 1；下一讲的前缀缓存会让一个块被多个请求共用）。后面两个字段是前缀缓存用的。

6. **拿一块**（第 56–65 行）

   从空闲列表头部取一块，引用计数设为 1。中间三行是前缀缓存的善后（下一讲）。`blocks_needed` 算 n 个位置要几块：向上取整。

7. **请求进来：为它要算的 token 分配块**（第 67–87 行）

   不看前缀缓存的部分，这个函数就是“要算的 token 有几块，就拿几块”，依次放进块表。注意用的是 `len(seq.tokens)` 而不是提示长度：被抢占过的请求重新进来时，要连同已经生成的部分一起重算（见下面的调度器）。

8. **decode 前：要进新块就再拿一块**（第 89–96 行）

   这一步要写的位置是 `len(tokens) − 1`。如果 token 数超过了块表能放的位置数（块数 × 16），说明这个位置落在一个新块里，再拿一块。每 16 步才会拿一次。

   池子空了就返回 False，交给调度器处理。

9. **还块**（第 113–119 行）

   请求结束（或者被抢占）时，块的引用计数减一，减到 0 的块回到空闲列表。倒序还回去，是为了让一个请求的后几块（下一讲：往往是没装满、不会被复用的块）先被别人拿走。

## scheduler.py：按块放行，块不够就抢占

分页之后，调度器要回答的问题变了：v2 问的是“KV 空间够不够预留一整份”，现在问的是“空闲块够不够”。还多了一种情况：请求进来时块是够的，可它一边生成一边要新块，几个请求一起长，池子可能在半路用完。这时要有人让出来，这就是第 78 讲的**抢占**。

*图 127-2 scheduler.py 和 v2 的差别：放行条件从“预留得下一整份”换成“空闲块够放下这次要算的 token”；运行中的请求每步先保证有块可写，拿不到就抢占；新增 preempt。*

```diff
+  1  """v3：调度器按块的数量决定放谁进来；块不够时，把最晚进来的请求抢占回等待队列（之后重算）。"""
-  1  """v2：continuous batching 的调度器。每一步都重新决定 batch 里有谁。"""
   2  from collections import deque
   3  from sequence import Status
…… 省略 1 行没变的代码
   5
   6  class Scheduler:
+  7      def __init__(self, block_manager, max_num_seqs=8, max_num_tokens=2048):
+  8          self.bm = block_manager
+  9          self.max_num_seqs = max_num_seqs
+ 10          self.max_num_tokens = max_num_tokens
-  7      def __init__(self, max_num_seqs=8, max_num_tokens=2048, static=False, kv_budget=None):
-  8          self.max_num_seqs = max_num_seqs        # batch 里最多几个请求（同时占几份 KV Cache）
-  9          self.max_num_tokens = max_num_tokens    # 一步最多送进模型多少个 token（限制 prefill 的大小）
- 10          self.static = static                    # True：静态批处理，等整批都结束才放新请求进来
- 11          self.kv_budget = kv_budget              # KV Cache 最多能放多少个位置（None 表示不限）
- 12          self.kv_reserved = 0                    # 已经分出去的位置数：每个请求按“提示 + 最大输出”预留
  11          self.waiting, self.running = deque(), []
+ 12          self.num_preempted = 0
+ 13          self.num_cached = 0                         # 一共有多少个位置是前缀缓存命中、没有重算的
  14
  15      def add(self, seq):
…… 省略 1 行没变的代码
  17
  18      def schedule(self):
+ 19          # 1. 正在运行的请求各 decode 一个 token；下一个位置要进新块时先拿块，拿不到就抢占
+ 20          batch = []
+ 21          for seq in list(self.running):
+ 22              if seq not in self.running:             # 已经在本轮被抢占了
+ 23                  continue
+ 24              while not self.bm.append_slot(seq):
+ 25                  victim = self.running[-1]           # 抢占最晚进来的那个，把它的块让出来
+ 26                  self.preempt(victim)
+ 27                  if victim is seq:
+ 28                      break
+ 29              if seq in self.running:
+ 30                  batch.append(seq)
- 19          # 1. 正在运行的请求，这一步各 decode 一个 token
- 20          batch = list(self.running)
  31          budget = self.max_num_tokens - len(batch)
+ 32          # 2. 有空位、有空闲块，就从等待队列放新请求进来做 prefill
+ 33          while self.waiting and len(batch) < self.max_num_seqs:
- 22          # 2. 有空位就从等待队列里放新请求进来，这一步做它们的 prefill
- 23          can_admit = not (self.static and self.running)
- 24          while can_admit and self.waiting and len(batch) < self.max_num_seqs:
  34              seq = self.waiting[0]
+ 35              need = self.bm.blocks_needed(len(seq.tokens))
+ 36              if len(seq.tokens) > budget or need > self.bm.num_free():
- 26              if seq.num_prompt > budget:         # 这一步的 token 预算不够了，下一步再说
  37                  break
- 28              need = seq.num_prompt + seq.max_new_tokens
- 29              if self.kv_budget is not None and self.kv_reserved + need > self.kv_budget:
- 30                  break                           # KV Cache 的空间不够预留一整份了
- 31              self.kv_reserved += need
  38              self.waiting.popleft()
+ 39              seq.num_computed = self.bm.allocate(seq)  # 前缀缓存命中的部分不用再算
+ 40              self.num_cached += seq.num_computed
  41              seq.status = Status.RUNNING
  42              self.running.append(seq)
  43              batch.append(seq)
+ 44              budget -= len(seq.tokens) - seq.num_computed
- 36              budget -= seq.num_prompt
  45          return batch
  46
+ 47      def preempt(self, seq):
+ 48          # 抢占：释放它所有的块，放回等待队列最前面；它已经生成的 token 留着，下次连同提示一起重算
+ 49          self.running.remove(seq)
+ 50          self.bm.release(seq)
+ 51          seq.num_computed, seq.status = 0, Status.WAITING
+ 52          seq.cache = None
+ 53          self.waiting.appendleft(seq)
+ 54          self.num_preempted += 1
+ 55
  56      def finish(self, seq):
  57          seq.status = Status.FINISHED
  58          self.running.remove(seq)
+ 59          self.bm.release(seq)
+ 60          seq.cache = None
- 42          seq.cache = None                        # 释放这个请求的 KV Cache
- 43          self.kv_reserved -= seq.num_prompt + seq.max_new_tokens
  61
  62      def has_work(self):
…… 省略 1 行没变的代码
```

**代码走读：`v3/scheduler.py`**

```python
"""v3：调度器按块的数量决定放谁进来；块不够时，把最晚进来的请求抢占回等待队列（之后重算）。"""
from collections import deque
from sequence import Status

class Scheduler:
    def __init__(self, block_manager, max_num_seqs=8, max_num_tokens=2048):
        self.bm = block_manager
        self.max_num_seqs = max_num_seqs
        self.max_num_tokens = max_num_tokens
        self.waiting, self.running = deque(), []
        self.num_preempted = 0
        self.num_cached = 0                         # 一共有多少个位置是前缀缓存命中、没有重算的

    def add(self, seq):
        self.waiting.append(seq)

    def schedule(self):
        # 1. 正在运行的请求各 decode 一个 token；下一个位置要进新块时先拿块，拿不到就抢占
        batch = []
        for seq in list(self.running):
            if seq not in self.running:             # 已经在本轮被抢占了
                continue
            while not self.bm.append_slot(seq):
                victim = self.running[-1]           # 抢占最晚进来的那个，把它的块让出来
                self.preempt(victim)
                if victim is seq:
                    break
            if seq in self.running:
                batch.append(seq)
        budget = self.max_num_tokens - len(batch)
        # 2. 有空位、有空闲块，就从等待队列放新请求进来做 prefill
        while self.waiting and len(batch) < self.max_num_seqs:
            seq = self.waiting[0]
            need = self.bm.blocks_needed(len(seq.tokens))
            if len(seq.tokens) > budget or need > self.bm.num_free():
                break
            self.waiting.popleft()
            seq.num_computed = self.bm.allocate(seq)  # 前缀缓存命中的部分不用再算
            self.num_cached += seq.num_computed
            seq.status = Status.RUNNING
            self.running.append(seq)
            batch.append(seq)
            budget -= len(seq.tokens) - seq.num_computed
        return batch

    def preempt(self, seq):
        # 抢占：释放它所有的块，放回等待队列最前面；它已经生成的 token 留着，下次连同提示一起重算
        self.running.remove(seq)
        self.bm.release(seq)
        seq.num_computed, seq.status = 0, Status.WAITING
        seq.cache = None
        self.waiting.appendleft(seq)
        self.num_preempted += 1

    def finish(self, seq):
        seq.status = Status.FINISHED
        self.running.remove(seq)
        self.bm.release(seq)
        seq.cache = None

    def has_work(self):
        return bool(self.waiting or self.running)
```

**代码步骤**

1. **运行中的请求：先保证有地方写**（第 18–30 行）

   对每个运行中的请求，先调用 `append_slot` 保证下一个位置有块可写。拿不到，就抢占运行队列里**最晚进来**的请求，把它的块还回池子，再试一次。

   如果最晚进来的就是自己，那就抢占自己，这一步不再给它排 decode。只要还有别的请求能让，最先进来的那个就不会被抢占，所以总有请求在往前走，不会出现大家互相抢、谁都完不成的局面。

2. **新请求：空闲块够才放进来**（第 31–45 行）

   和 v2 一样按先来后到，条件改成：这次要算的 token 数在预算之内，而且空闲块够放下它们。放进来时调用 `allocate` 分配块；返回值是前缀缓存命中的位置数（下一讲），这些位置不用再算，直接记进 `num_computed`。

   这里只要求放得下**现在**的 token，不要求放得下将来要生成的。这就是分页能比 v2 多放请求的原因，代价是半路可能要抢占。

3. **抢占：还块，回去重排**（第 47–54 行）

   被抢占的请求释放所有的块，`num_computed` 清零，放回等待队列的**最前面**，下次有空就先放它。它已经生成的 token 还留在 `tokens` 里，重新进来时连同提示一起做一次 prefill，把 KV 重新算出来。

   这种做法叫**重算**（recompute）。另一种做法是把它的 KV 换出到 CPU 内存，回来时再换回（swap）。重算的代价是多一次 prefill，好处是简单，也不占额外的内存（第 78 讲）。

引擎的改动只有几行：建块池和块管理器，请求进 batch 时包一个 SeqKV 交给模型。

*图 127-3 engine.py 和 v2 的差别。分配 KV 从引擎挪到了调度器（分配块），引擎只把块表包成 SeqKV；每步算完多一行登记前缀缓存（下一讲）。*

```diff
+  1  """v3：分页的 KV Cache。KV 存在一个共用的块池里，请求按需拿块；还可以打开前缀缓存。"""
-  1  """v2：continuous batching。请求先进队列，引擎一步一步地跑，每一步由调度器决定 batch 里有谁。"""
   2  import torch
   3  from tokenizers import Tokenizer
…… 省略 1 行没变的代码
   5  from weights import load_weights
   6  from model import Qwen3
+  7  from block_manager import KVPool, SeqKV, BlockManager
-  7  from kv_cache import KVCache
   8  from sequence import Sequence
   9  from scheduler import Scheduler
…… 省略 1 行没变的代码
  11
  12  class LLM:
+ 13      def __init__(self, model_dir, device="cpu", dtype=torch.float32,
+ 14                   num_blocks=256, block_size=16, prefix_cache=False, **sched_args):
- 13      def __init__(self, model_dir, device="cpu", dtype=torch.float32, **sched_args):
  15          self.cfg = Config.load(model_dir)
  16          self.tok = Tokenizer.from_file(f"{model_dir}/tokenizer.json")
  17          self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, device))
  18          self.device, self.dtype = device, dtype
+ 19          self.pool = KVPool(self.cfg, num_blocks, block_size, dtype, device)
+ 20          self.bm = BlockManager(num_blocks, block_size, prefix_cache)
+ 21          self.scheduler = Scheduler(self.bm, **sched_args)
- 18          self.scheduler = Scheduler(**sched_args)
  22          self.log = []                                    # 每一步的 (prefill 请求数, decode 请求数)
  23
…… 省略 8 行没变的代码
  32          tokens, pos, segs = [], [], []
  33          for seq in batch:
+ 34              if seq.cache is None:                        # 刚进 batch：块已经由调度器分好，这里包一层给模型用
+ 35                  seq.cache = SeqKV(self.pool, seq.block_table)
- 31              if seq.cache is None:                        # 刚进 batch：分配一份按最大长度算的 KV Cache
- 32                  seq.cache = KVCache(self.cfg, seq.num_prompt + seq.max_new_tokens, self.dtype, self.device)
  36              new = seq.new_tokens()
  37              segs.append((len(tokens), len(tokens) + len(new), seq.cache))
  38              pos += range(seq.num_computed, seq.num_computed + len(new))
  39              tokens += new
+ 40          n_prefill = sum(1 for s in batch if len(s.new_tokens()) > 1)
- 37          n_prefill = sum(1 for s in batch if s.num_computed == 0)
  41          self.log.append((n_prefill, len(batch) - n_prefill))
  42          logits = self.model.forward(torch.tensor(tokens, device=self.device),
…… 省略 2 行没变的代码
  45          for seq, t in zip(batch, nxt):
  46              seq.num_computed = len(seq.tokens)           # 这一步送进去的 token 都已经写进缓存
+ 47              self.bm.register(seq)                        # 新装满的块登记进前缀缓存
  48              seq.tokens.append(t)
  49              if t == self.cfg.eos_token_id or seq.num_generated >= seq.max_new_tokens:
…… 省略 13 行没变的代码
```

## 先验证，再故意把池子开小

*图 127-4 v3 和 HuggingFace 逐 token 一致。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v3：4/4 条与 HuggingFace 逐 token 一致
```

这个检查用的块池很大，一次抢占都没发生。抢占的代码路径也要验证：把块池开到只有 6 块（96 个位置），4 个请求各要 40 个左右的位置，一定会有人被抢占、重算：

*图 127-5 块池只有 6 块时，运行中发生了 2 次抢占，被抢占的请求重算之后接着生成，4 条输出仍然和 HuggingFace 逐 token 一致。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
运行中发生了 2 次抢占
v3：4/4 条与 HuggingFace 逐 token 一致
```

被抢占的请求要把提示和已经生成的 token 一起重算一遍，算出来的 K、V 和被扔掉的那份完全一样，所以输出不受影响。这也说明“重算”在正确性上是安全的：KV 只是一种缓存，扔掉了总可以从 token 重新算出来。

## 测一测：同样只有 320 个位置

还是第 126 讲的 16 个请求，这次把 KV 的空间限制在 320 个位置（20 个块）。v2 按“提示 + 最大输出”整份预留；v3 按块按需分配。

*图 127-6 KV 空间只有 320 个位置时：v2 平均每步只能放 3.3 个请求，240 步、17.0 token/s；v3 平均每步 4.7 个，167 步、22.8 token/s，期间抢占 9 次。*

```text
v2 整份预留： 46.5 s， 17.0 token/s，240 步，平均每步 3.3 个请求
v3 按块分配： 34.7 s， 22.8 token/s，167 步，平均每步 4.7 个请求，抢占 9 次
```

v2 每个请求要预留“十一二个 token 的提示 + 8 到 96 个输出”这么多位置，320 个位置只够同时放 3 到 4 个请求，8 个槽有一半空着。v3 进来时只要提示的 1 个块，8 个槽很快坐满；它们一起往下生成，块用完了就抢占最晚进来的，等有空再重算。抢占了 9 次，多做了 9 次 prefill，但每步多跑的 1.4 个请求远远抵得过，吞吐提高了 34%。

如果 KV 的空间足够大（比如第 126 讲那样不设限），两者就没有区别了：v2 预留的空间本来就够用。分页的价值，在 KV 空间成为瓶颈时才显现出来，而真实的服务几乎总是如此：显存扣掉权重之后剩下的那部分，决定了能同时服务多少个请求。

> **要点**
>
> 分页把“每个请求一整块连续的 KV”换成“共用的块池 + 每个请求一张块表”。请求只按现在要算的 token 拿块，decode 每跨进一个新块再拿一块，结束时还回去。代价是池子可能在半路用完，需要抢占：最晚进来的请求还回所有的块，回到队首，之后连同已生成的 token 一起重算。

## 回顾

v3 新增 `block_manager.py`：KVPool 是一大块按 [层, 块, 16, 头, 维] 分好的内存；BlockManager 管空闲块和引用计数；SeqKV 按块表把位置换算成块和格子，接口和 v1 的 KVCache 一样，所以模型不用改。调度器按空闲块数放行，运行中的请求拿不到新块时抢占最晚进来的那个，被抢占的请求回到队首重算。和 HuggingFace 仍然逐 token 一致，块池只有 6 块、发生抢占时也一样。KV 只有 320 个位置时，吞吐从 v2 的 17.0 提高到 22.8 token/s。

块表还带来一个新的可能：两个请求的提示开头一样（比如同一段系统提示），它们的前几个块里存的 K、V 也一模一样。能不能让第二个请求直接用第一个请求的块？下一讲：**前缀缓存**。

---

来源：[第127讲 分页 KV 管理](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/127/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
