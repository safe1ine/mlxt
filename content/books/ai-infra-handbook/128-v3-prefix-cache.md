# 前缀缓存

本讲要解决的问题：相同的前缀只算一次。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

真实的服务里，大量请求的开头是一样的：同一个应用的系统提示，同一段多轮对话的历史，同一份被反复提问的文档。v3 的每个请求都把自己的提示从头算一遍，哪怕前面 300 个 token 和上一个请求一字不差。

第 76 讲讲过前缀缓存的原理：KV 只取决于“这个位置之前的全部 token”，开头相同，前几个块里的 K、V 就一模一样，后来的请求可以直接用。有了 v3 的块表，这件事变得很自然：**让后来的请求的块表，直接指向已经算好的块**。这一讲在 `block_manager.py` 里加上它，大约 30 行。

![miniinfer 的架构](assets/figures/128-0.png)

## 设计：怎么认出“同一个块”

要复用一个块，得能快速判断“这个块里存的，就是我要的 KV”。直接比 KV 的数值太慢，我们比它的**来源**：一个块的 KV 由“它之前的全部 token + 它自己的 16 个 token”唯一决定。

所以给每个装满的块算一个哈希：

```text
h(第 0 块) = hash(无,          第 0 块的 16 个 token)
h(第 1 块) = hash(h(第 0 块),  第 1 块的 16 个 token)
h(第 2 块) = hash(h(第 1 块),  第 2 块的 16 个 token)
```

每一块的哈希都把前一块的哈希算进去，链式地连到开头。这样两个块哈希相同，就说明它们的整个前缀都相同，而不只是这 16 个 token 碰巧一样（第 76 讲的链式块哈希）。

块管理器维护一张表：哈希 → 块号。剩下的规则：

1. **只登记装满的块**。没装满的块，后面还会写入，内容没定下来。
2. **算完才登记**。块的 K、V 要真正写进去之后，才能给别人用；所以登记放在每一步 forward 之后。
3. **新请求从头逐块查**，连续命中就继续，第一次没命中就停：前缀缓存只能从开头连续地复用。
4. **一个块可以被多个请求共用**，用引用计数记有几个人在用。
5. **没人用的块，内容先留着**。它回到空闲列表，但哈希表里的登记不删，后来的请求还能命中；只有它被拿去装别的内容时，登记才作废。这让空闲列表自然地变成了一个按释放先后淘汰的缓存。
6. **不复用含最后一个 token 的块**。新请求总得算出最后一个位置的打分，才能得到下一个 token；如果它的提示全部命中，最后一个 token 也就没有被“算”过。所以最后一个 token 所在的块总是自己算。

## block_manager.py：前缀缓存的部分

**代码走读：`v3/block_manager.py`**

```python
class BlockManager:
    """管块的分配和回收。前缀缓存（第 128 讲）也在这里：内容相同的整块可以被多个请求共用。"""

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

1. **两张表**（第 45–51 行）

   `block_of`：哈希 → 块号，用来查“这段前缀算过没有”。`hash_of`：块号 → 哈希，用来在块被重新使用时，把它的旧登记删掉。`prefix_cache` 开关默认关闭，方便对比。

2. **拿块时作废旧内容**（第 56–62 行）

   空闲列表里的块可能还带着之前的内容和登记。要拿它装新东西，就先把登记删掉，否则以后有请求查到这个哈希，会读到别的内容。

   空闲列表从头部取、从尾部还，最早还回来的块最先被覆盖，相当于按释放先后淘汰（近似 LRU）。

3. **逐块算链式哈希**（第 70–75 行）

   `h` 从“无”开始，每一块用上一块的哈希加上自己的 token 算新的哈希。没装满的最后一块不算哈希。Python 的 `hash` 对元组在同一个进程里是确定的，够用；跨进程、跨机器共享缓存时要换成 SHA 这类稳定的哈希（vLLM 就是这样做的）。

4. **命中：直接用别人的块**（第 76–82 行）

   四个条件同时满足才复用：打开了前缀缓存；这一块是满的；哈希表里有它；前面的块也都命中了（`hit == i * B`，保证是从开头连续的）。再加上第 6 条规则：这一块不能含最后一个 token（`(i + 1) * B < n`）。

   命中的块如果引用计数是 0（正躺在空闲列表里），先从空闲列表里拿出来，再把计数加一。

5. **没命中：拿新块**（第 83–87 行）

   第一次没命中之后，后面的块都拿新的。返回命中的位置数，调度器把它直接记进请求的 `num_computed`：这些位置的 K、V 已经在块里了，这一步只需要算剩下的 token。

6. **算完之后登记**（第 98–111 行）

   每一步 forward 之后，引擎调用 `register`：这个请求里已经算完（位置 &lt; `num_computed`）、装满了的块，如果还没登记，就登记进哈希表。

   提示里的满块在 allocate 时已经算好了哈希；decode 一路写满的块，到这里才知道它的内容，现在补算。哈希表里已经有同样内容的块（别人先算了一份），就不重复登记。

7. **还块：计数归零也不删内容**（第 113–119 行）

   和上一讲一样，只是现在一个块可能被多个请求共用：引用计数减到 0 才回到空闲列表，而且它的登记还在，后来的请求仍然可以命中它。

调度器只多了一行统计，引擎在每步之后多调用一次 `register`，上一讲的差异图里已经能看到。

## 先验证

前缀缓存最怕的是“命中了不该命中的块”：两个请求只是某一块的 16 个 token 相同、前面不同，却共用了块，后面的请求就会读到别人的 KV，悄悄地生成不同的结果。上一讲的小块池检查已经打开了前缀缓存；下面的压测还会比较打开和关闭时的输出。

## 测一测：共用系统提示的 8 个请求

8 个请求共用一段很长的系统提示（约 330 个 token），后面各接一个不同的问题。先跑第 1 个，它的提示块留在块池里；再一起跑后 7 个，比较前缀缓存打开和关闭。

*图 128-2 后 7 个请求的提示共 2356 个 token。打开前缀缓存后，2240 个位置直接命中，只 prefill 了 116 个，用时从 5.5 s 降到 2.4 s；两种情况的输出完全一致。*

```text
前缀缓存关闭：后 7 个请求的提示共 2356 个 token，命中 0 个，实际 prefill 2356 个，用时 5.5 s
前缀缓存打开：后 7 个请求的提示共 2356 个 token，命中 2240 个，实际 prefill 116 个，用时 2.4 s
两种情况的输出完全一致： True
```

逐项看：

- **命中 2240 个位置** = 7 个请求 × 20 个块 × 16。系统提示加上 “Question: ” 共约 330 个 token，前 20 个满块（320 个位置）对所有请求都一样，全部命中。
- **只 prefill 116 个 token**：每个请求剩下的十几个 token（第 21 块里的系统提示尾巴和它自己的问题）。
- **时间少了一半多，而不是少 95%**：prefill 省掉了，但每个请求还要 decode 8 个 token，这部分时间没变；而且命中的请求在 decode 时，注意力仍要读完整的 330 多个位置的 K、V。
- **输出完全一致**：共用的块里存的 K、V，和自己算出来的一模一样。

第 76 讲提过的多轮对话也是同样的道理：第二轮的输入是“第一轮的全部 + 新问题”，第一轮结束时它的块都还在池子里（引用计数归零，但登记还在），第二轮进来就能命中。

> **要点**
>
> 前缀缓存建在块表之上：给装满、算完的块按“前一块的哈希 + 本块的 token”算链式哈希并登记；新请求从头逐块查，连续命中的块直接放进自己的块表、引用计数加一，这些位置不用再算。没人用的块内容先留着，被重新拿去用时才作废登记。

## 回顾

前缀缓存全部写在块管理器里：链式块哈希保证“哈希相同 = 整个前缀相同”；只登记装满并且已经算完的块；新请求从头逐块查，连续命中就复用，最后一个 token 所在的块总是自己算；引用计数让一个块被多个请求共用，归零的块保留内容、被覆盖时才作废。8 个共用系统提示的请求，后 7 个的 prefill 从 2356 个 token 降到 116 个，用时从 5.5 s 降到 2.4 s，输出完全一致。

到这里，KV 的组织已经比较完整了。剩下最大的一块内存是权重：FP32 下线性层就有 1.6 GB 多。能不能用更少的位数存权重？下一讲：**权重量化**。

---

来源：[第128讲 前缀缓存](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/128/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
