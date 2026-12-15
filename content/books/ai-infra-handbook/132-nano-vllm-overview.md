# nano-vllm 的整体结构

本讲要解决的问题：一个一千多行的引擎是怎么组织的。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

第 16 篇的 miniinfer 是为了讲清楚而写的：只用 torch 的基本运算，在 CPU 上逐 token 对得上 HuggingFace。它和真正能用的引擎差在哪里，第 131 讲列了一张表。这一篇换个方向：读一个**真实可用、又小到能一口气读完**的开源引擎，看它怎么把那张表上的几项补上。

我们读的是 [nano-vllm](https://github.com/GeeeekExplorer/nano-vllm)（作者 Xingkai Yu，MIT 许可）。它用约 1200 行 Python 实现了 vLLM 的核心：分页 KV、前缀缓存、continuous batching、分块 prefill、CUDA Graph、张量并行，接口也和 vLLM 一样。按它 README 里的测试（RTX 4070 笔记本 GPU，Qwen3-0.6B，256 个请求，输入、输出长度各在 100–1024 之间随机），vLLM 是 1361.84 token/s，nano-vllm 是 1434.13 token/s。这组数字是作者测的，本站没有复现。

这一讲读调度一侧：请求怎么进来、调度器每一步挑谁、块管理器怎么分块和做前缀缓存。这些全是普通的 Python 代码，和 miniinfer 的 v2、v3 一一对应。下一讲读执行一侧：模型怎么在 GPU 上跑、FlashAttention 和 CUDA Graph 怎么接进来、张量并行怎么切。

> **注意**
>
> nano-vllm 依赖 NVIDIA GPU（flash-attn、Triton、NCCL）。本站的机器没有 GPU，这一篇**只读源码，没有运行它**；文中的行数统计只读源码文本。读的是 2026 年 4 月 26 日的提交 `bb823b3`，之后的版本行号可能不同。

拿到同一份代码：

```bash
cd miniinfer && git clone https://github.com/GeeeekExplorer/nano-vllm third_party/nano-vllm
cd third_party/nano-vllm && git checkout bb823b3
```

## 全局：三块，两个进程边界

![nano-vllm 的架构](assets/figures/132-0.png)

和 miniinfer 比，最大的结构差别是**调度和执行分开了**。miniinfer 的 `engine.step()` 一个函数里既问调度器、又拼 batch、又跑模型；nano-vllm 把它拆成三段：

1. **调度器**（`Scheduler`）只决定这一步跑哪些请求、每个请求算几个 token，顺带管块。它只碰 Python 对象，不碰张量。
2. **执行器**（`ModelRunner`）拿到这份名单，把它变成 GPU 上的张量（token、位置、写 KV 的槽位、块表），跑模型，采样，返回每个请求的新 token。
3. **引擎**（`LLMEngine`）把两者串起来，再把新 token 交回调度器更新状态。

拆开的原因是张量并行：有 N 张卡时，执行器有 N 份，每张卡一个进程；调度只需要一份，放在主进程里。调度器做完决定，rank 0 的执行器把“要跑哪些请求”广播给其余的执行器，大家一起算同一步。第 133 讲会看到这条广播是怎么做的。

整个仓库的文件：

```text
nanovllm/
├── llm.py, config.py, sampling_params.py   入口和配置
├── engine/
│   ├── llm_engine.py      引擎：generate() 和 step()
│   ├── sequence.py        一个请求的状态
│   ├── scheduler.py       调度器
│   ├── block_manager.py   块管理、前缀缓存
│   └── model_runner.py    执行器（第 133 讲）
├── models/qwen3.py        模型结构（第 133 讲）
├── layers/                注意力、线性层、归一化、RoPE、采样等（第 133 讲）
└── utils/                 读权重、全局的注意力元数据
```

逐模块数一下行数，和 miniinfer 的最后一版对照：

*图 132-2 nano-vllm 和 miniinfer v5 每个模块的行数（不算空行）。调度一侧（请求状态、调度器、块管理）两者差不多大；多出来的 800 行几乎都在执行一侧：执行器 256 行、模型 479 行、注意力 66 行。*

```text
nano-vllm  miniinfer v5  模块
      114            30  入口、配置
       65            23  请求状态
       80            57  调度器
      102           100  块管理、前缀缓存
      256            76  执行器（拼 batch、跑模型）
      479            62  模型
       66             —  注意力、写 KV
        9             —  采样
       24            11  读权重
        —            25  量化
        —            23  投机解码
     1195           407  合计（不含 __init__.py）
```

这张表本身就说明了一件事：**调度的逻辑不需要很多代码**。请求状态、调度器、块管理器加起来 nano-vllm 是 247 行，miniinfer 是 180 行。真正多出来的，是让模型在 GPU 上跑得快的那部分：模型层要支持张量并行切分（每种线性层都有自己的切法和装权重的方法），执行器要管 CUDA Graph、KV 显存的估算和多进程通信。

## 一个请求走一圈：llm_engine.py

nano-vllm 的用法和 vLLM 一样：

```python
llm = LLM("/path/to/Qwen3-0.6B", enforce_eager=True, tensor_parallel_size=1)
outputs = llm.generate(["introduce yourself"], SamplingParams(temperature=0.6, max_tokens=256))
```

`LLM` 只是 `LLMEngine` 的别名。引擎的全部代码：

**代码走读：`third_party/nano-vllm/nanovllm/engine/llm_engine.py`**

```python
class LLMEngine:

    def __init__(self, model, **kwargs):
        config_fields = {field.name for field in fields(Config)}
        config_kwargs = {k: v for k, v in kwargs.items() if k in config_fields}
        config = Config(model, **config_kwargs)
        Sequence.block_size = config.kvcache_block_size
        self.ps = []
        self.events = []
        ctx = mp.get_context("spawn")
        for i in range(1, config.tensor_parallel_size):
            event = ctx.Event()
            process = ctx.Process(target=ModelRunner, args=(config, i, event))
            process.start()
            self.ps.append(process)
            self.events.append(event)
        self.model_runner = ModelRunner(config, 0, self.events)
        self.tokenizer = AutoTokenizer.from_pretrained(config.model, use_fast=True)
        config.eos = self.tokenizer.eos_token_id
        self.scheduler = Scheduler(config)
        atexit.register(self.exit)

    def exit(self):
        self.model_runner.call("exit")
        del self.model_runner
        for p in self.ps:
            p.join()

    def add_request(self, prompt: str | list[int], sampling_params: SamplingParams):
        if isinstance(prompt, str):
            prompt = self.tokenizer.encode(prompt)
        seq = Sequence(prompt, sampling_params)
        self.scheduler.add(seq)

    def step(self):
        seqs, is_prefill = self.scheduler.schedule()
        num_tokens = sum(seq.num_scheduled_tokens for seq in seqs) if is_prefill else -len(seqs)
        token_ids = self.model_runner.call("run", seqs, is_prefill)
        self.scheduler.postprocess(seqs, token_ids, is_prefill)
        outputs = [(seq.seq_id, seq.completion_token_ids) for seq in seqs if seq.is_finished]
        return outputs, num_tokens

    def is_finished(self):
        return self.scheduler.is_finished()

    def generate(
        self,
        prompts: list[str] | list[list[int]],
        sampling_params: SamplingParams | list[SamplingParams],
        use_tqdm: bool = True,
    ) -> list[str]:
        pbar = tqdm(total=len(prompts), desc="Generating", dynamic_ncols=True, disable=not use_tqdm)
        if not isinstance(sampling_params, list):
            sampling_params = [sampling_params] * len(prompts)
        for prompt, sp in zip(prompts, sampling_params):
            self.add_request(prompt, sp)
        outputs = {}
        prefill_throughput = decode_throughput = 0.
        while not self.is_finished():
            t = perf_counter()
            output, num_tokens = self.step()
            if num_tokens > 0:
                prefill_throughput = num_tokens / (perf_counter() - t)
            else:
                decode_throughput = -num_tokens / (perf_counter() - t)
            pbar.set_postfix({
                "Prefill": f"{int(prefill_throughput)}tok/s",
                "Decode": f"{int(decode_throughput)}tok/s",
            })
            for seq_id, token_ids in output:
                outputs[seq_id] = token_ids
                pbar.update(1)
        pbar.close()
        outputs = [outputs[seq_id] for seq_id in sorted(outputs.keys())]
        outputs = [{"text": self.tokenizer.decode(token_ids), "token_ids": token_ids} for token_ids in outputs]
        return outputs
```

**代码步骤**

1. **配置：把关键字参数筛进 Config**（第 17–21 行）

   只挑出 `Config` 里有的字段，其余的忽略。`Config` 的默认值值得记一下：每步最多 16384 个 token、最多 512 个请求、上下文最长 4096、用 90% 的显存、**每块 256 个位置**（miniinfer 是 16）。块大小为什么这么大，下一讲讲 flash-attn 时解释。

   `Sequence.block_size` 是类属性，所有请求共用。

2. **每张卡一个执行器**（第 22–31 行）

   张量并行数为 N 时，先用 `spawn` 起 N − 1 个子进程，每个进程里构造一个 `ModelRunner`（rank 1 到 N − 1），它们一启动就进入循环、等待命令；再在主进程里构造 rank 0 的执行器。每个子进程配一个 `Event`，rank 0 用它通知“有新命令了”。

   单卡时这段循环一次也不执行，只有主进程里的 rank 0。

3. **分词器和调度器**（第 32–35 行）

   分词器直接用 transformers 的。结束符编号从分词器拿，交给调度器判断请求是否结束。

   调度器要在执行器之后构造：执行器启动时会量出显存还能放多少个 KV 块，写进 `config.num_kvcache_blocks`，调度器的块管理器按这个数建块池。miniinfer 里这个数是手动传的。

4. **`add_request`：变成一个 Sequence 放进等待队列**（第 43–47 行）

   提示可以是文本，也可以已经是 token 编号。每个请求一个 `Sequence`，带上自己的采样参数。

5. **step：调度 → 执行 → 更新**（第 49–55 行）

   整个引擎的心跳只有这三行：

   1. `schedule()` 返回这一步的请求，以及这是 prefill 步还是 decode 步；
   2. `model_runner.call("run", …)` 让所有卡一起跑这一步，返回每个请求新采样的 token；
   3. `postprocess()` 把新 token 接到请求后面，判断谁结束了。

   `num_tokens` 只用来算吞吐：prefill 步是这一步处理的提示 token 数，decode 步用负数表示请求数，方便 `generate` 区分两种步。

6. **generate：跑到所有请求结束**（第 60–90 行）

   先把所有请求加进去，再不停地 `step()`，每结束一个请求就记下它的输出。最后按请求编号排序，保证输出顺序和输入一致（先结束的请求不一定是先进来的）。

   这是**离线**推理的接口：一次给一批请求，全部跑完才返回。没有 HTTP 服务，也没有流式输出。

## 请求状态：sequence.py

**代码走读：`third_party/nano-vllm/nanovllm/engine/sequence.py`**

```python
from copy import copy
from enum import Enum, auto
from itertools import count

from nanovllm.sampling_params import SamplingParams

class SequenceStatus(Enum):
    WAITING = auto()
    RUNNING = auto()
    FINISHED = auto()

class Sequence:
    block_size = 256
    counter = count()

    def __init__(self, token_ids: list[int], sampling_params = SamplingParams()):
        self.seq_id = next(Sequence.counter)
        self.status = SequenceStatus.WAITING
        self.token_ids = copy(token_ids)
        self.last_token = token_ids[-1]
        self.num_tokens = len(self.token_ids)
        self.num_prompt_tokens = len(token_ids)
        self.num_cached_tokens = 0
        self.num_scheduled_tokens = 0
        self.is_prefill = True
        self.block_table = []
        self.temperature = sampling_params.temperature
        self.max_tokens = sampling_params.max_tokens
        self.ignore_eos = sampling_params.ignore_eos

    def __len__(self):
        return self.num_tokens

    def __getitem__(self, key):
        return self.token_ids[key]

    @property
    def is_finished(self):
        return self.status == SequenceStatus.FINISHED

    @property
    def num_completion_tokens(self):
        return self.num_tokens - self.num_prompt_tokens

    @property
    def prompt_token_ids(self):
        return self.token_ids[:self.num_prompt_tokens]

    @property
    def completion_token_ids(self):
        return self.token_ids[self.num_prompt_tokens:]

    @property
    def num_blocks(self):
        return (self.num_tokens + self.block_size - 1) // self.block_size

    @property
    def last_block_num_tokens(self):
        return self.num_tokens - (self.num_blocks - 1) * self.block_size

    def block(self, i):
        assert 0 <= i < self.num_blocks
        return self.token_ids[i*self.block_size: (i+1)*self.block_size]

    def append_token(self, token_id: int):
        self.token_ids.append(token_id)
        self.last_token = token_id
        self.num_tokens += 1

    def __getstate__(self):
        last_state = self.last_token if not self.is_prefill else self.token_ids
        return (self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state)

    def __setstate__(self, state):
        self.num_tokens, self.num_prompt_tokens, self.num_cached_tokens, self.num_scheduled_tokens, self.block_table, last_state = state
        if isinstance(last_state, list):
            self.token_ids = last_state
            self.last_token = self.token_ids[-1]
        else:
            self.token_ids = []
            self.last_token = last_state
```

**代码步骤**

1. **三种状态**（第 8–11 行）

   和 miniinfer 一样：等待、运行、结束。被抢占的请求回到等待。

2. **字段**（第 18–31 行）

   对照 miniinfer 的 `Sequence`：

   - `token_ids`：提示加已生成的 token，对应 `tokens`。
   - `num_cached_tokens`：有多少个位置的 K、V 已经在缓存里，对应 `num_computed`。
   - `num_scheduled_tokens`：**这一步**要算几个 token。miniinfer 没有这个字段，因为它每步总是把 `num_computed` 之后的全部 token 送进去；nano-vllm 支持分块 prefill，一步可能只算提示的一段，所以要单独记。
   - `is_prefill`：还没进入 decode。跨进程传请求时，要靠它决定发什么（见最后一步）。
   - `last_token`：最后一个 token，decode 时只送它。单独存一份，是为了跨进程时不用发整个 `token_ids`。

3. **块的辅助函数**（第 55–65 行）

   `num_blocks`：放下全部 token 要几块；`last_block_num_tokens`：最后一块里有几个 token（下一讲算 decode 的写入槽位时用）；`block(i)`：第 i 块的 token，算前缀缓存的哈希时用。

4. **跨进程时只发必要的字段**（第 72–83 行）

   张量并行时，rank 0 每一步都要把这一步的请求序列化发给其他卡。其他卡要的只是：长度、缓存了几个、这一步算几个、块表，以及这一步要送进模型的 token。

   所以 `__getstate__` 在 prefill 时发整个 `token_ids`（要从中切出这一段），decode 时**只发 `last_token` 一个数**。一个 4000 token 的请求，decode 时每步省下几千个整数的序列化，而这件事每一步、每个请求都要做一次。

## 调度器：scheduler.py

nano-vllm 的调度规则可以概括成一句话：**能 prefill 就只 prefill，没有可 prefill 的才 decode**。一步要么全是 prefill，要么全是 decode，不混在一起。

这和 miniinfer 不同。miniinfer 从 v2 起，每一步先让运行中的请求各 decode 一个 token，再用剩下的预算放新请求进来 prefill，两种混在同一步（第 126 讲）。两种做法的取舍：

|  | miniinfer：混在一步 | nano-vllm：prefill 优先，分开跑 |
| --- | --- | --- |
| 新请求的首 token | 要和 decode 分预算 | 最快：有空间就立刻 prefill |
| 正在生成的请求 | 每一步都前进 | 有新请求进来的那一步，全部停一下 |
| 一步的形状 | 长短混杂 | 整齐：要么全是长段，要么每个请求一个 token |
| 对执行一侧的要求 | 注意力要同时处理两种 | prefill 和 decode 各用一个专门的 kernel；decode 可以录成 CUDA Graph |

最后一行是 nano-vllm 这样选的主要原因：decode 步的形状非常规整（每个请求正好一个 token），才能用 CUDA Graph 预先录好（第 133 讲）。vLLM V1 走的是另一条路：把 prefill 和 decode 统一成“每个请求这一步算几个 token”，混在同一步里，靠一个能处理变长查询的注意力 kernel 兼顾两者（第 77 讲的分块 prefill，第 135 讲）。

**代码走读：`third_party/nano-vllm/nanovllm/engine/scheduler.py`**

```python
from collections import deque

from nanovllm.config import Config
from nanovllm.engine.sequence import Sequence, SequenceStatus
from nanovllm.engine.block_manager import BlockManager

class Scheduler:

    def __init__(self, config: Config):
        self.max_num_seqs = config.max_num_seqs
        self.max_num_batched_tokens = config.max_num_batched_tokens
        self.eos = config.eos
        self.block_size = config.kvcache_block_size
        self.block_manager = BlockManager(config.num_kvcache_blocks, config.kvcache_block_size)
        self.waiting: deque[Sequence] = deque()
        self.running: deque[Sequence] = deque()

    def is_finished(self):
        return not self.waiting and not self.running

    def add(self, seq: Sequence):
        self.waiting.append(seq)

    def schedule(self) -> tuple[list[Sequence], bool]:
        scheduled_seqs = []
        num_batched_tokens = 0

        # prefill
        while self.waiting and len(scheduled_seqs) < self.max_num_seqs:
            seq = self.waiting[0]
            remaining = self.max_num_batched_tokens - num_batched_tokens
            if remaining == 0:
                break
            if not seq.block_table:
                num_cached_blocks = self.block_manager.can_allocate(seq)
                if num_cached_blocks == -1:
                    break
                num_tokens = seq.num_tokens - num_cached_blocks * self.block_size
            else:
                num_tokens = seq.num_tokens - seq.num_cached_tokens
            if remaining < num_tokens and scheduled_seqs:  # only allow chunked prefill for the first seq
                break
            if not seq.block_table:
                self.block_manager.allocate(seq, num_cached_blocks)
            seq.num_scheduled_tokens = min(num_tokens, remaining)
            num_batched_tokens += seq.num_scheduled_tokens
            if seq.num_cached_tokens + seq.num_scheduled_tokens == seq.num_tokens:
                seq.status = SequenceStatus.RUNNING
                self.waiting.popleft()
                self.running.append(seq)
            scheduled_seqs.append(seq)

        if scheduled_seqs:
            return scheduled_seqs, True

        # decode
        while self.running and len(scheduled_seqs) < self.max_num_seqs:
            seq = self.running.popleft()
            while not self.block_manager.can_append(seq):
                if self.running:
                    self.preempt(self.running.pop())
                else:
                    self.preempt(seq)
                    break
            else:
                seq.num_scheduled_tokens = 1
                seq.is_prefill = False
                self.block_manager.may_append(seq)
                scheduled_seqs.append(seq)
        assert scheduled_seqs
        self.running.extendleft(reversed(scheduled_seqs))
        return scheduled_seqs, False

    def preempt(self, seq: Sequence):
        seq.status = SequenceStatus.WAITING
        seq.is_prefill = True
        self.block_manager.deallocate(seq)
        self.waiting.appendleft(seq)

    def postprocess(self, seqs: list[Sequence], token_ids: list[int], is_prefill: bool):
        for seq, token_id in zip(seqs, token_ids):
            self.block_manager.hash_blocks(seq)
            seq.num_cached_tokens += seq.num_scheduled_tokens
            seq.num_scheduled_tokens = 0
            if is_prefill and seq.num_cached_tokens < seq.num_tokens:
                continue
            seq.append_token(token_id)
            if (not seq.ignore_eos and token_id == self.eos) or seq.num_completion_tokens == seq.max_tokens:
                seq.status = SequenceStatus.FINISHED
                self.block_manager.deallocate(seq)
                self.running.remove(seq)
```

**代码步骤**

1. **两个队列和一个块管理器**（第 10–17 行）

   等待队列和运行队列都是 `deque`。块管理器按执行器量出来的块数建块池。

2. **prefill：看等待队列的第一个**（第 29–41 行）

   只要等待队列不空、请求数没满，就看队首的请求。

   它还没有块表时（新请求，或者被抢占过），先问块管理器 `can_allocate`：前缀缓存能命中几块、剩下的块够不够。不够就停，**不跳过它去看后面的**：队首的请求先来，不能被后来的小请求一直插队（避免饿死）。

   要算的 token 数 = 总长 − 命中的部分。已经有块表的，说明它正在分块 prefill，要算的是还没算的那部分。

3. **分块 prefill：只有第一个请求能被切开**（第 42–43 行）

   预算不够放下这个请求的全部 token 时：如果它是这一步的第一个请求，就切一段（下一步接着算）；如果前面已经有请求了，就停下，留给下一步。

   所以 nano-vllm 的分块 prefill 只在“一个提示比整步的预算（默认 16384）还长”时才会发生。这和第 77 讲讲的分块 prefill 用意不同：那里切开长提示，是为了让它和 decode 混在一起，不让 decode 停太久。

4. **分块，记下这一步算几个**（第 44–52 行）

   第一次进来时才分配块（一次分配全部提示需要的块）。`num_scheduled_tokens` 是这一步实际算的 token 数。整个提示都算完了，才从等待队列移到运行队列；没算完的留在队首，下一步还是它。

5. **有 prefill 就直接返回**（第 54–55 行）

   只要这一步放进了任何 prefill，就不再看 decode 了。

6. **decode：块不够就抢占**（第 57–73 行）

   依次取运行中的请求，每个算 1 个 token。要算的位置进了新块，就要先拿一块（`can_append` / `may_append`）。拿不到就抢占：**运行队列末尾**的请求（最晚进来的）被赶回等待队列，块全部释放；如果只剩它自己，就抢占它自己。这和 miniinfer 的 v3 完全一样（第 127 讲）。

   Python 的 `while … else`：循环没有被 `break` 打断时才执行 else，也就是“拿到块了”。

7. **保持运行队列的顺序**（第 71–73 行）

   前面用 `popleft` 把这一步的请求取了出来，最后再按原来的顺序放回队首，这样下一步还是先轮到它们，被抢占的总是最晚进来的那几个。

8. **抢占：放回等待队列的最前面**（第 75–79 行）

   释放全部块、标记成 prefill，放回等待队列的**最前面**，下次有空间时它最先被放进来，连同已生成的 token 一起重算。它已生成的 token 还在 `token_ids` 里，不会丢。

9. **postprocess：记账，接上新 token**（第 81–92 行）

   每个请求：先给这一步算完的块登记前缀缓存的哈希，`num_cached_tokens` 加上这一步算的数量。

   分块 prefill 还没算完的请求，这一步采样出来的 token 是“提示中间某个位置的下一个 token”，没有意义，直接跳过。其余的接上新 token，遇到结束符或者到了长度上限，就标记结束、释放块、移出运行队列。

## 块管理器：block_manager.py

**代码走读：`third_party/nano-vllm/nanovllm/engine/block_manager.py`**

```python
from collections import deque
import xxhash
import numpy as np

from nanovllm.engine.sequence import Sequence

class Block:

    def __init__(self, block_id):
        self.block_id = block_id
        self.ref_count = 0
        self.hash = -1
        self.token_ids = []

    def update(self, hash: int, token_ids: list[int]):
        self.hash = hash
        self.token_ids = token_ids

    def reset(self):
        self.ref_count = 1
        self.hash = -1
        self.token_ids = []

class BlockManager:

    def __init__(self, num_blocks: int, block_size: int):
        self.block_size = block_size
        self.blocks: list[Block] = [Block(i) for i in range(num_blocks)]
        self.hash_to_block_id: dict[int, int] = dict()
        self.free_block_ids: deque[int] = deque(range(num_blocks))
        self.used_block_ids: set[int] = set()

    @classmethod
    def compute_hash(cls, token_ids: list[int], prefix: int = -1):
        h = xxhash.xxh64()
        if prefix != -1:
            h.update(prefix.to_bytes(8, "little"))
        h.update(np.array(token_ids).tobytes())
        return h.intdigest()

    def _allocate_block(self) -> int:
        block_id = self.free_block_ids.popleft()
        block = self.blocks[block_id]
        assert block.ref_count == 0
        if block.hash != -1 and self.hash_to_block_id.get(block.hash) == block_id:
            del self.hash_to_block_id[block.hash]
        block.reset()
        self.used_block_ids.add(block_id)
        return block_id

    def _deallocate_block(self, block_id: int):
        assert self.blocks[block_id].ref_count == 0
        self.used_block_ids.remove(block_id)
        self.free_block_ids.append(block_id)

    def can_allocate(self, seq: Sequence) -> int:
        h = -1
        num_cached_blocks = 0
        num_new_blocks = seq.num_blocks
        for i in range(seq.num_blocks - 1):
            token_ids = seq.block(i)
            h = self.compute_hash(token_ids, h)
            block_id = self.hash_to_block_id.get(h, -1)
            if block_id == -1 or self.blocks[block_id].token_ids != token_ids:
                break
            num_cached_blocks += 1
            if block_id in self.used_block_ids:
                num_new_blocks -= 1
        if len(self.free_block_ids) < num_new_blocks:
            return -1
        return num_cached_blocks

    def allocate(self, seq: Sequence, num_cached_blocks: int):
        assert not seq.block_table
        h = -1
        for i in range(num_cached_blocks):
            token_ids = seq.block(i)
            h = self.compute_hash(token_ids, h)
            block_id = self.hash_to_block_id[h]
            block = self.blocks[block_id]
            if block_id in self.used_block_ids:
                block.ref_count += 1
            else:
                block.ref_count = 1
                self.free_block_ids.remove(block_id)
                self.used_block_ids.add(block_id)
            seq.block_table.append(block_id)
        for i in range(num_cached_blocks, seq.num_blocks):
            seq.block_table.append(self._allocate_block())
        seq.num_cached_tokens = num_cached_blocks * self.block_size

    def deallocate(self, seq: Sequence):
        for block_id in reversed(seq.block_table):
            block = self.blocks[block_id]
            block.ref_count -= 1
            if block.ref_count == 0:
                self._deallocate_block(block_id)
        seq.num_cached_tokens = 0
        seq.block_table.clear()

    def can_append(self, seq: Sequence) -> bool:
        return len(self.free_block_ids) >= (len(seq) % self.block_size == 1)

    def may_append(self, seq: Sequence):
        if len(seq) % self.block_size == 1:
            seq.block_table.append(self._allocate_block())

    def hash_blocks(self, seq: Sequence):
        start = seq.num_cached_tokens // self.block_size
        end = (seq.num_cached_tokens + seq.num_scheduled_tokens) // self.block_size
        if start == end: return
        h = self.blocks[seq.block_table[start - 1]].hash if start > 0 else -1
        for i in range(start, end):
            block = self.blocks[seq.block_table[i]]
            token_ids = seq.block(i)
            h = self.compute_hash(token_ids, h)
            block.update(h, token_ids)
            self.hash_to_block_id[h] = block.block_id
```

**代码步骤**

1. **一个块的元数据**（第 8–23 行）

   每个物理块一个 `Block` 对象：块号、引用计数、哈希、以及它装的 token。miniinfer 用几个并列的数组（`ref`、`hash_of`）存同样的信息。

   多存一份 `token_ids` 是为了防哈希碰撞，见第 5 步。

2. **空闲队列、已用集合、哈希表**（第 28–33 行）

   `free_block_ids` 是一个队列：从头部取、往尾部还，最早还回来的块最先被重新使用。`hash_to_block_id` 是前缀缓存的表：哈希 → 块号。

3. **链式哈希：xxhash64**（第 35–41 行）

   和第 128 讲一样，一块的哈希 = hash(前一块的哈希, 本块的 token)。nano-vllm 用 xxhash64，输入是前一块哈希的 8 个字节加上本块 token 编号的字节，结果在不同进程、不同次运行之间都稳定（Python 自带的 `hash` 只在一个进程里稳定）。

4. **拿一块、还一块**（第 43–56 行）

   拿块时，如果这块之前登记过哈希、而且表里的登记还指向它，就把登记删掉：它马上要装别的内容了。这和 miniinfer 的 `_take` 一样。

   还块时不清内容、不删登记：块回到空闲队列，但在被重新拿走之前，后来的请求仍能命中它。

5. **`can_allocate`：能命中几块，块够不够**（第 58–73 行）

   从第 0 块开始逐块算哈希、查表，第一次没命中就停（只能复用连续的前缀）。注意循环只到 `num_blocks − 1`：**最后一块永远不复用**，哪怕它是满的。原因和第 128 讲的规则 6 一样：最后一个 token 总要算一遍，才能得到下一个 token 的打分。

   查到了还要再比一次 `token_ids`：两段不同的内容哈希碰撞的概率极小，但比一次很便宜，碰上了就是悄悄算错的严重 bug。

   计算要几个新块：命中的块如果正被别人用着（在已用集合里），直接共用，不占空闲块；如果命中的块躺在空闲队列里（引用计数为 0），要把它从空闲队列里拿出来，仍然算占一个空闲块。

6. **allocate：命中的共用，其余拿新块**（第 75–92 行）

   再走一遍同样的哈希：命中的块引用计数加一（在空闲队列里的先拿出来），没命中的部分各拿一个新块。`num_cached_tokens` 直接设成命中的位置数，调度器据此只算剩下的部分。

   新拿的块这时还没有哈希：内容要等 forward 算完才定下来，由 `hash_blocks` 补上。

7. **deallocate：倒着还**（第 94–101 行）

   引用计数减一，减到 0 才回空闲队列。**倒着还**有讲究：请求的最后几块先进空闲队列，开头的块最后进，于是开头的块最晚被覆盖。开头的块（系统提示、对话历史）最可能被别的请求共用，让它们在缓存里多留一会儿。miniinfer 的 `release` 也是倒着还的。

8. **decode 时是否要新块**（第 103–108 行）

   decode 前，最后一个 token 已经接在序列后面，但它的 K、V 还没写。如果它是新一块的第一个位置（长度除以块大小余 1），就需要一个新块。这个判断假定每步只多一个 token，第 134 讲加投机解码时要改掉它。

9. **`hash_blocks`：算完之后登记**（第 110–120 行）

   每步结束后调用：这一步新填满的块（从“算之前的位置数 ÷ 块大小”到“算之后的位置数 ÷ 块大小”），逐个算哈希，存进块的元数据，登记进哈希表。它对应 miniinfer 的 `register`。

   如果表里已经有同样的哈希（别的请求先算了一份），这里会把登记改指向新的这块。两块内容相同，指向哪块都对。

把调度一侧和 miniinfer 对照：

|  | miniinfer v3+ | nano-vllm |
| --- | --- | --- |
| 块大小 | 16 | 256（flash-attn 分页 KV 的要求，第 133 讲） |
| 一步里 | decode 和 prefill 混在一起 | 只 prefill 或只 decode |
| 分块 prefill | 没有 | 有，只用于超过一步预算的长提示 |
| 前缀缓存的哈希 | Python `hash`，单进程内稳定 | xxhash64，可跨进程；命中后再比一遍 token |
| 不复用的块 | 含最后一个 token 的块 | 最后一块（效果相同） |
| 抢占 | 运行队列末尾，释放后重算 | 相同 |
| 空闲块的淘汰 | 先还先用，倒着还 | 相同 |
| 块数 | 手动指定 | 启动时按剩余显存算出 |

块大小 256 有代价：前缀缓存的粒度变粗了，两个请求要有 256 个 token 完全相同的前缀才能共用一块；每个请求最后一块平均浪费约 128 个位置。第 128 讲的例子（共用约 330 个 token 的系统提示）在 nano-vllm 里只能命中 1 块（256 个位置），miniinfer 能命中 20 块（320 个位置）。

> **要点**
>
> nano-vllm 把一步拆成三段：调度器（只碰 Python 对象，决定这一步跑谁、算几个 token、管块）、执行器（把名单变成 GPU 张量、跑模型、采样，每张卡一个）、引擎（串起两者）。调度规则是 prefill 优先、一步只做一种，这让 decode 步的形状规整到可以录成 CUDA Graph。块管理和前缀缓存的逻辑和 miniinfer v3 几乎一样，只是块大 16 倍、哈希稳定、命中后多比一次 token。

## 回顾

nano-vllm 约 1200 行，调度一侧（请求状态、调度器、块管理器）只占 247 行，和 miniinfer 的 180 行差不多，逻辑也几乎一一对应：等待和运行两个队列、按块数放行、块不够就抢占最晚进来的、链式哈希做前缀缓存、引用计数共用块、倒着还块让前缀留得更久。不同的地方有三处：一步只做 prefill 或只做 decode；超长提示可以分块 prefill；块大小是 256。

多出来的约 800 行都在执行一侧。下一讲：**nano-vllm 多做了什么**——FlashAttention、写 KV 的 Triton kernel、CUDA Graph 和张量并行是怎么接进来的。

---

来源：[第132讲 nano-vllm 的整体结构](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/132/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
