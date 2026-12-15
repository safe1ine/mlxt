# nano-vllm 多做了什么

本讲要解决的问题：FlashAttention、CUDA Graph、张量并行怎么接进来。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

第 131 讲测过，miniinfer 在 CPU 上的时间 76% 花在线性层、24% 在注意力；同时也指出，换到 GPU 上，注意力里“逐请求循环 + 复制 KV”的写法、每个运算一次的 kernel 发射，会变成主要矛盾。上一讲看到，nano-vllm 比 miniinfer 多出来的约 800 行，几乎都在执行一侧。这一讲逐项读这部分：

1. **启动**：怎么装权重、怎么算出能放多少个 KV 块；
2. **拼输入**：一步的请求怎么变成 GPU 上的几个数组；
3. **注意力**：写 KV 的 Triton kernel，和两个 flash-attn 函数；
4. **CUDA Graph**：decode 怎么按 batch 大小分档录图、重放；
5. **张量并行**：每种线性层怎么切，进程之间怎么同步；
6. 几个小的优化：合并矩阵、融合逐元素运算、在 GPU 上采样。

![nano-vllm 的架构](assets/figures/133-0.png)

> **注意**
>
> 和上一讲一样，本站没有 GPU，这一讲只读源码、没有运行 nano-vllm（提交 `bb823b3`）。下面的交互演示按源码里的公式计算，不是运行结果。

## 启动：ModelRunner 的构造函数

**代码走读：`third_party/nano-vllm/nanovllm/engine/model_runner.py`**

```python
class ModelRunner:

    def __init__(self, config: Config, rank: int, event: Event | list[Event]):
        self.config = config
        hf_config = config.hf_config
        self.block_size = config.kvcache_block_size
        self.enforce_eager = config.enforce_eager
        self.world_size = config.tensor_parallel_size
        self.rank = rank
        self.event = event

        dist.init_process_group("nccl", "tcp://localhost:2333", world_size=self.world_size, rank=rank)
        torch.cuda.set_device(rank)
        default_dtype = torch.get_default_dtype()
        torch.set_default_dtype(hf_config.dtype)
        torch.set_default_device("cuda")
        self.model = Qwen3ForCausalLM(hf_config)
        load_model(self.model, config.model)
        self.sampler = Sampler()
        self.warmup_model()
        self.allocate_kv_cache()
        if not self.enforce_eager:
            self.capture_cudagraph()
        torch.set_default_device("cpu")
        torch.set_default_dtype(default_dtype)

        if self.world_size > 1:
            if rank == 0:
                self.shm = SharedMemory(name="nanovllm", create=True, size=2**20)
                dist.barrier()
            else:
                dist.barrier()
                self.shm = SharedMemory(name="nanovllm")
                self.loop()
```

**代码步骤**

1. **每张卡一个进程，先连成一组**（第 26–27 行）

   用 NCCL 建一个进程组（第 100 讲的集合通信库），地址写死成本机的 2333 端口，所以只支持单机多卡。每个进程绑定自己那张卡（rank 号就是卡号）。

2. **在 GPU 上直接建模型**（第 28–31 行）

   把默认 dtype 设成模型的 dtype（Qwen3-0.6B 是 BF16），默认设备设成 cuda，再构造模型。这样模型的每个参数一创建就是 GPU 上的 BF16 张量，不用先在 CPU 上建、再整体搬过去。

3. **装权重，建采样器**（第 32–33 行）

   `load_model` 逐个读 safetensors 里的张量，交给对应参数的 `weight_loader`（见下一节）。

4. **预热 → 分 KV → 录图**（第 34–37 行）

   顺序不能换：先用最大的 batch 跑一次 prefill，量出激活最多占多少显存；然后把剩下的显存全部切给 KV Cache；最后录 CUDA Graph（录图时 KV Cache 已经在了，图里记录的是它的真实地址）。

5. **恢复默认设置**（第 38–39 行）

   默认设备和 dtype 是全局的，用完改回去，免得后面拼输入时在 CPU 上建的张量（比如锁页内存）用错设备。

6. **张量并行：共享内存当信箱**（第 41–48 行）

   rank 0 建一块 1 MiB 的共享内存，其余 rank 等它建好（`barrier`）之后打开同一块，然后进入 `loop()` 等命令，**构造函数不再返回**。这些进程从此只做一件事：收命令、执行、再收。

### 装权重：一个参数一个 weight_loader

HuggingFace 的权重文件里，q、k、v 是三个矩阵，gate、up 是两个矩阵；nano-vllm 的模型里，它们分别合成了一个 `qkv_proj` 和一个 `gate_up_proj`（一次矩阵乘算出三样或两样，少发射几个 kernel）。张量并行时，每张卡还只要其中自己那一片。所以“把文件里的张量拷进参数”这件事，每种层的做法都不一样。

nano-vllm 的办法是：每个参数身上挂一个 `weight_loader` 函数，由定义这个参数的层自己说明怎么装。读权重的代码只负责把名字对上：

**代码走读：`third_party/nano-vllm/nanovllm/utils/loader.py`**

```python
import os
from glob import glob
import torch
from torch import nn
from safetensors import safe_open

def default_weight_loader(param: nn.Parameter, loaded_weight: torch.Tensor):
    param.data.copy_(loaded_weight)

def load_model(model: nn.Module, path: str):
    packed_modules_mapping = getattr(model, "packed_modules_mapping", {})
    for file in glob(os.path.join(path, "*.safetensors")):
        with safe_open(file, "pt", "cpu") as f:
            for weight_name in f.keys():
                for k in packed_modules_mapping:
                    if k in weight_name:
                        v, shard_id = packed_modules_mapping[k]
                        param_name = weight_name.replace(k, v)
                        param = model.get_parameter(param_name)
                        weight_loader = getattr(param, "weight_loader")
                        weight_loader(param, f.get_tensor(weight_name), shard_id)
                        break
                else:
                    param = model.get_parameter(weight_name)
                    weight_loader = getattr(param, "weight_loader", default_weight_loader)
                    weight_loader(param, f.get_tensor(weight_name))
```

**代码步骤**

1. **逐个读张量**（第 13–16 行）

   `packed_modules_mapping` 由模型类提供（`models/qwen3.py` 第 187–193 行）：`q_proj` → (`qkv_proj`, "q")，`gate_proj` → (`gate_up_proj`, 0)，等等。

2. **被合并的权重：换个名字，带上“第几份”**（第 17–24 行）

   文件里叫 `…self_attn.q_proj.weight` 的张量，名字换成 `…self_attn.qkv_proj.weight` 找到参数，再调用它的 `weight_loader(参数, 张量, "q")`：由 `QKVParallelLinear` 决定 q 放在合并矩阵的哪几行，以及这张卡取哪一片。

3. **其余的权重**（第 25–28 行）

   名字一一对应，有 `weight_loader` 就用它（比如按卡切片），没有就直接拷贝（比如 RMSNorm 的缩放）。

QKV 合并矩阵的 `weight_loader` 是最绕的一个，看懂它，其余的都好懂：

**代码走读：`third_party/nano-vllm/nanovllm/layers/linear.py`**

```python
class QKVParallelLinear(ColumnParallelLinear):

    def __init__(
        self,
        hidden_size: int,
        head_size: int,
        total_num_heads: int,
        total_num_kv_heads: int | None = None,
        bias: bool = False,
    ):
        tp_size = dist.get_world_size()
        total_num_kv_heads = total_num_kv_heads or total_num_heads
        self.head_size = head_size
        self.num_heads = divide(total_num_heads, tp_size)
        self.num_kv_heads = divide(total_num_kv_heads, tp_size)
        output_size = (total_num_heads + 2 * total_num_kv_heads) * self.head_size
        super().__init__(hidden_size, output_size, bias)

    def weight_loader(self, param: nn.Parameter, loaded_weight: torch.Tensor, loaded_shard_id: str):
        param_data = param.data
        assert loaded_shard_id in ["q", "k", "v"]
        if loaded_shard_id == "q":
            shard_size = self.num_heads * self.head_size
            shard_offset = 0
        elif loaded_shard_id == "k":
            shard_size = self.num_kv_heads * self.head_size
            shard_offset = self.num_heads * self.head_size
        else:
            shard_size = self.num_kv_heads * self.head_size
            shard_offset = self.num_heads * self.head_size + self.num_kv_heads * self.head_size
        param_data = param_data.narrow(self.tp_dim, shard_offset, shard_size)
        loaded_weight = loaded_weight.chunk(self.tp_size, self.tp_dim)[self.tp_rank]
        param_data.copy_(loaded_weight)
```

**代码步骤**

1. **每张卡上的合并矩阵有多大**（第 106–112 行）

   Qwen3-0.6B 有 16 个查询头、8 个 KV 头，每头 128 维。不切时合并矩阵的输出维是 (16 + 2 × 8) × 128 = 4096。两张卡时，`ColumnParallelLinear` 把输出维除以 2：每张卡 2048 行，放 8 个查询头、4 个 K 头、4 个 V 头。

2. **q、k、v 各放在哪几行**（第 114–125 行）

   每张卡上的合并矩阵按 [q | k | v] 排：q 占前 8 × 128 行，k 接着占 4 × 128 行，v 再占 4 × 128 行（两张卡时）。`narrow` 取出参数里对应的那一段。

3. **这张卡取文件里的哪一片**（第 126–128 行）

   文件里的 q 矩阵是 [2048, 1024]（16 个头），按输出维切成 tp 份，rank r 取第 r 份：rank 0 拿头 0–7，rank 1 拿头 8–15。k、v 同理。拷进上一步取出的那一段。

   这样每张卡上算出的 q、k、v 正好是它负责的那几个头，注意力可以完全在本卡上算，不需要通信（第 105 讲：注意力按头切）。

### KV Cache 能放多少块

**代码走读：`third_party/nano-vllm/nanovllm/engine/model_runner.py`**

```python
    def warmup_model(self):
        torch.cuda.empty_cache()
        torch.cuda.reset_peak_memory_stats()
        max_num_batched_tokens, max_model_len = self.config.max_num_batched_tokens, self.config.max_model_len
        seq_len = min(max_num_batched_tokens, max_model_len)
        num_seqs = min(max_num_batched_tokens // seq_len, self.config.max_num_seqs)
        seqs = [Sequence([0] * seq_len) for _ in range(num_seqs)]
        for seq in seqs:
            seq.num_scheduled_tokens = seq_len
        self.run(seqs, True)
        torch.cuda.empty_cache()

    def allocate_kv_cache(self):
        config = self.config
        hf_config = config.hf_config
        free, total = torch.cuda.mem_get_info()
        used = total - free
        peak = torch.cuda.memory_stats()["allocated_bytes.all.peak"]
        current = torch.cuda.memory_stats()["allocated_bytes.all.current"]
        num_kv_heads = hf_config.num_key_value_heads // self.world_size
        head_dim = getattr(hf_config, "head_dim", hf_config.hidden_size // hf_config.num_attention_heads)
        block_bytes = 2 * hf_config.num_hidden_layers * self.block_size * num_kv_heads * head_dim * hf_config.dtype.itemsize
        config.num_kvcache_blocks = int(total * config.gpu_memory_utilization - used - peak + current) // block_bytes
        assert config.num_kvcache_blocks > 0
        self.kv_cache = torch.empty(2, hf_config.num_hidden_layers, config.num_kvcache_blocks, self.block_size, num_kv_heads, head_dim)
        layer_id = 0
        for module in self.model.modules():
            if hasattr(module, "k_cache") and hasattr(module, "v_cache"):
                module.k_cache = self.kv_cache[0, layer_id]
                module.v_cache = self.kv_cache[1, layer_id]
                layer_id += 1
```

**代码步骤**

1. **预热：用最大的 batch 跑一次**（第 91–101 行）

   构造最坏情况的 prefill：一步能放的 token 数（默认 16384）和最长上下文（默认 4096）取小，凑出几个这么长的假请求，跑一遍。目的不是结果，而是让 PyTorch 的显存分配器记下**激活的峰值**。

2. **量显存**（第 106–109 行）

   `total`：卡的总显存；`used`：现在被占的（包括其他进程、CUDA 上下文）；`peak`：PyTorch 在预热时分配过的最大量；`current`：现在 PyTorch 还占着的（主要是权重）。

3. **一块多大，能放几块**（第 110–113 行）

   一块 = 2（K、V）× 层数 × 256 个位置 × 本卡的 KV 头数 × 头维度 × 每个数的字节数。Qwen3-0.6B、BF16、单卡：2 × 28 × 256 × 8 × 128 × 2 = 28 MiB，也就是每个 token 112 KiB（第 125 讲 FP32 下是 224 KiB）。

   能用的显存 = 总显存 × 0.9 − 已用 − 峰值 + 当前。“− 峰值 + 当前”的意思是：给激活留出预热时量到的那么多，权重已经算在“已用”里了，不要重复扣。剩下的除以每块的字节数，就是块数。

4. **一个大张量，每层挂两个视图**（第 115–121 行）

   整个块池是一个形状为 [2, 层数, 块数, 256, KV 头数, 头维度] 的张量。遍历模型里所有带 `k_cache` 属性的模块（就是每层的 `Attention`），按顺序把第 i 层的 K、V 两片挂上去。之后注意力层写 KV、读 KV，都直接对着这两个视图。

这一步替代了 miniinfer 里手动指定的 `num_blocks=256`。它让 nano-vllm 在不同的卡上都能“尽量用满显存”，这也是第 99 讲说的：权重和激活之外的显存，越多留给 KV，能同时服务的请求就越多。

## 拼输入：prepare_prefill 和 prepare_decode

miniinfer 的注意力是“按请求循环”的：`segs` 记下每个请求占哪一段，Python 循环里一个一个算。GPU 上要的是**一个 kernel 处理整个 batch**，所以执行器要把这一步的全部请求描述成几个一维数组，交给 kernel：

- `input_ids`、`positions`：所有请求这一步的 token 和位置，拼成一维。
- `cu_seqlens_q`、`cu_seqlens_k`：前缀和，第 i 个请求的查询是 `[cu_q[i], cu_q[i+1])`，键的个数是 `cu_k[i+1] − cu_k[i]`（含已缓存的部分）。这是 flash-attn 变长接口的约定。
- `slot_mapping`：每个新 token 的 K、V 写到块池的哪个槽位。槽位号 = 块号 × 块大小 + 块内偏移，把整个块池看成一个一维的数组。
- `block_tables`：每个请求的块表，补齐成一个矩形（短的行补 −1）。
- `context_lens`：decode 时每个请求有多少个位置的 K、V。

![一步的输入：slot_mapping、cu_seqlens 和块表](assets/figures/133-1.png)

**代码走读：`third_party/nano-vllm/nanovllm/engine/model_runner.py`**

```python
    def prepare_block_tables(self, seqs: list[Sequence]):
        max_len = max(len(seq.block_table) for seq in seqs)
        block_tables = [seq.block_table + [-1] * (max_len - len(seq.block_table)) for seq in seqs]
        block_tables = torch.tensor(block_tables, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        return block_tables

    def prepare_prefill(self, seqs: list[Sequence]):
        input_ids = []
        positions = []
        cu_seqlens_q = [0]
        cu_seqlens_k = [0]
        max_seqlen_q = 0
        max_seqlen_k = 0
        slot_mapping = []
        block_tables = None
        for seq in seqs:
            start = seq.num_cached_tokens
            seqlen_q = seq.num_scheduled_tokens
            end = start + seqlen_q
            seqlen_k = end
            input_ids.extend(seq[start:end])
            positions.extend(range(start, end))
            cu_seqlens_q.append(cu_seqlens_q[-1] + seqlen_q)
            cu_seqlens_k.append(cu_seqlens_k[-1] + seqlen_k)
            max_seqlen_q = max(seqlen_q, max_seqlen_q)
            max_seqlen_k = max(seqlen_k, max_seqlen_k)
            if not seq.block_table:    # warmup
                continue
            start_block = start // self.block_size
            end_block = (end + self.block_size - 1) // self.block_size
            for i in range(start_block, end_block):
                slot_start = seq.block_table[i] * self.block_size
                if i == start_block:
                    slot_start += start % self.block_size
                if i != end_block - 1:
                    slot_end = seq.block_table[i] * self.block_size + self.block_size
                else:
                    slot_end = seq.block_table[i] * self.block_size + end - i * self.block_size
                slot_mapping.extend(range(slot_start, slot_end))
        if cu_seqlens_k[-1] > cu_seqlens_q[-1]:    # prefix cache
            block_tables = self.prepare_block_tables(seqs)
        input_ids = torch.tensor(input_ids, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        positions = torch.tensor(positions, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        cu_seqlens_q = torch.tensor(cu_seqlens_q, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        cu_seqlens_k = torch.tensor(cu_seqlens_k, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        slot_mapping = torch.tensor(slot_mapping, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        set_context(True, cu_seqlens_q, cu_seqlens_k, max_seqlen_q, max_seqlen_k, slot_mapping, None, block_tables)
        return input_ids, positions

    def prepare_decode(self, seqs: list[Sequence]):
        input_ids = []
        positions = []
        slot_mapping = []
        context_lens = []
        for seq in seqs:
            input_ids.append(seq.last_token)
            positions.append(len(seq) - 1)
            context_lens.append(len(seq))
            slot_mapping.append(seq.block_table[-1] * self.block_size + seq.last_block_num_tokens  - 1)
        input_ids = torch.tensor(input_ids, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        positions = torch.tensor(positions, dtype=torch.int64, pin_memory=True).cuda(non_blocking=True)
        slot_mapping = torch.tensor(slot_mapping, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        context_lens = torch.tensor(context_lens, dtype=torch.int32, pin_memory=True).cuda(non_blocking=True)
        block_tables = self.prepare_block_tables(seqs)
        set_context(False, slot_mapping=slot_mapping, context_lens=context_lens, block_tables=block_tables)
        return input_ids, positions

    def prepare_sample(self, seqs: list[Sequence]):
        temperatures = [seq.temperature for seq in seqs]
        temperatures = torch.tensor(temperatures, dtype=torch.float32, pin_memory=True).cuda(non_blocking=True)
        return temperatures
```

**代码步骤**

1. **块表补齐成矩形**（第 123–127 行）

   每个请求的块数不同，补 −1 到最长的那个，变成一个 [请求数, 最多块数] 的 int32 张量。`pin_memory` + `non_blocking`：先放进锁页内存，再异步拷到 GPU，CPU 不用等拷完。

2. **prefill：每个请求算 [start, end) 这一段**（第 138–148 行）

   `start` 是已缓存的位置数（前缀缓存命中，或分块 prefill 的前几段），`end` 是这一步算到哪里。查询长度是 end − start，键的长度是 end：已缓存的部分也要参与注意力。

3. **预热时没有块表**（第 149–150 行）

   预热用的假请求没有分配块（那时 KV Cache 还没建），不写 KV。注意力层看到 `k_cache` 是空张量，也会跳过写入。

4. **逐块算出写入的槽位**（第 151–161 行）

   [start, end) 可能跨好几块。第一块从 start 在块内的偏移开始，最后一块写到 end 为止，中间的块整块写满。每块对应一段连续的槽位，`range` 一次加进去。

   miniinfer 的 `SeqKV._slots` 做的是同一件事，只是逐个位置算。

5. **有缓存的部分才传块表**（第 162–163 行）

   如果所有请求都是从头算（`cu_seqlens_k` 的总数等于 `cu_seqlens_q` 的总数），这一批的 K、V 刚算出来就紧挨着放在一起，注意力直接用它们，不需要块表。只要有一个请求有已缓存的部分，就要传块表，让 flash-attn 从块池里读。

6. **放进全局的 Context**（第 164–170 行）

   转成 GPU 张量后，不作为参数传给模型，而是写进一个全局变量 `Context`。模型的 forward 只收 token 和位置；注意力层和输出层要用元数据时，自己去 `get_context()` 拿。好处是模型的代码和 HuggingFace 的结构几乎一样，不用每一层都多传几个参数；代价是一个隐式的全局状态，跑完一步要 `reset_context()`。

7. **decode：每个请求一个 token**（第 172–188 行）

   送最后一个 token，位置是长度 − 1，上下文长度就是长度。写入槽位 = 块表最后一块 × 块大小 + 最后一块里的 token 数 − 1。块表总是要传：decode 的 K、V 全在块池里。

8. **每个请求一个温度**（第 190–193 行）

   采样在 GPU 上对整个 batch 一起做，所以每个请求的温度也拼成一个张量。

## 注意力：一个 Triton kernel，两个 flash-attn 函数

**代码走读：`third_party/nano-vllm/nanovllm/layers/attention.py`**

```python
import torch
from torch import nn
import triton
import triton.language as tl

from flash_attn import flash_attn_varlen_func, flash_attn_with_kvcache
from nanovllm.utils.context import get_context

@triton.jit
def store_kvcache_kernel(
    key_ptr,
    key_stride,
    value_ptr,
    value_stride,
    k_cache_ptr,
    v_cache_ptr,
    slot_mapping_ptr,
    D: tl.constexpr,
):
    idx = tl.program_id(0)
    slot = tl.load(slot_mapping_ptr + idx)
    if slot == -1: return
    key_offsets = idx * key_stride + tl.arange(0, D)
    value_offsets = idx * value_stride + tl.arange(0, D)
    key = tl.load(key_ptr + key_offsets)
    value = tl.load(value_ptr + value_offsets)
    cache_offsets = slot * D + tl.arange(0, D)
    tl.store(k_cache_ptr + cache_offsets, key)
    tl.store(v_cache_ptr + cache_offsets, value)

def store_kvcache(key: torch.Tensor, value: torch.Tensor, k_cache: torch.Tensor, v_cache: torch.Tensor, slot_mapping: torch.Tensor):
    N, num_heads, head_dim = key.shape
    D = num_heads * head_dim
    assert key.stride(-1) == 1 and value.stride(-1) == 1
    assert key.stride(1) == head_dim and value.stride(1) == head_dim
    assert k_cache.stride(1) == D and v_cache.stride(1) == D
    assert slot_mapping.numel() == N
    store_kvcache_kernel[(N,)](key, key.stride(0), value, value.stride(0), k_cache, v_cache, slot_mapping, D)

class Attention(nn.Module):

    def __init__(
        self,
        num_heads,
        head_dim,
        scale,
        num_kv_heads,
    ):
        super().__init__()
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.scale = scale
        self.num_kv_heads = num_kv_heads
        self.k_cache = self.v_cache = torch.tensor([])

    def forward(self, q: torch.Tensor, k: torch.Tensor, v: torch.Tensor):
        context = get_context()
        k_cache, v_cache = self.k_cache, self.v_cache
        if k_cache.numel() and v_cache.numel():
            store_kvcache(k, v, k_cache, v_cache, context.slot_mapping)
        if context.is_prefill:
            if context.block_tables is not None:    # prefix cache
                k, v = k_cache, v_cache
            o = flash_attn_varlen_func(q, k, v,
                                       max_seqlen_q=context.max_seqlen_q, cu_seqlens_q=context.cu_seqlens_q,
                                       max_seqlen_k=context.max_seqlen_k, cu_seqlens_k=context.cu_seqlens_k,
                                       softmax_scale=self.scale, causal=True, block_table=context.block_tables)
        else:    # decode
            o = flash_attn_with_kvcache(q.unsqueeze(1), k_cache, v_cache,
                                        cache_seqlens=context.context_lens, block_table=context.block_tables,
                                        softmax_scale=self.scale, causal=True)
        return o
```

**代码步骤**

1. **写 KV 的 kernel：一个 token 一个程序**（第 10–30 行）

   启动 N 个程序（N 是这一步的 token 数），第 idx 个程序负责第 idx 个 token：读出它的槽位，**如果是 −1 就直接返回**；否则把这个 token 的 K（KV 头数 × 头维度 = 1024 个数，单卡时）整段读进来，写到块池里第 slot 个位置；V 同样。

   块池按 [块, 块内位置, KV 头, 头维度] 存，第 slot 个位置的数据正好从 slot × D 开始，连续 D 个数。所以一个 token 的写入就是一段连续的拷贝，访存是合并的（第 86 讲）。

2. **检查内存布局，然后启动**（第 33–40 行）

   kernel 假定每个 token 的 K 在内存里是连续的一段（最后一维连续、头之间紧挨着），块池里每个位置也是连续的 D 个数。`assert` 把这些前提写明，布局不对时立刻报错，而不是写乱数据。

3. **先写，再算**（第 59–63 行）

   和 miniinfer 一样，新 token 的 K、V 先写进块池。预热时 KV Cache 还没建（空张量），跳过。

4. **prefill：变长的 FlashAttention**（第 64–70 行）

   `flash_attn_varlen_func` 一次处理所有请求：q、k、v 都是拼成一维的 [总 token 数, 头数, 头维度]（k、v 的头数是 KV 头数），用 `cu_seqlens` 区分每个请求，`causal=True` 做因果掩码。这就是第 84 讲的 FlashAttention：分块读 K、V，在片上维护在线 softmax，不把 [T, T] 的打分矩阵写回显存。

   有缓存的部分时（前缀命中、分块 prefill），k、v 换成整个块池，再传块表：kernel 按块表去块池里读这个请求的全部 K、V。查询比键少时，因果掩码按“右下角对齐”：最后一个查询看全部的键。

5. **decode：按块表读 KV**（第 71–74 行）

   `flash_attn_with_kvcache` 是专门给 decode 的：每个请求 1 个查询，按 `cache_seqlens` 和块表直接从块池读 K、V，这正是第 85 讲的 PagedAttention 式 decode kernel。

   对比 miniinfer：`SeqKV.read` 每层每步把这个请求的块**复制**成一块连续内存，再交给 Python 循环逐个请求算。这里没有复制，也没有循环，整个 batch 一个 kernel。

几个读代码时容易忽略的点：

**为什么要自己写 Triton kernel 写 KV**。用 PyTorch 写就是一行 `k_cache.view(-1, D)[slot_mapping] = k`。问题出在 −1：CUDA Graph 补齐出来的空位，槽位填的是 −1（下面会看到），而 PyTorch 的下标里 −1 表示“最后一个”，空位的垃圾数据就会写进块池的最后一个槽位，把别人的 KV 覆盖掉。要跳过 −1，在 PyTorch 里得先用布尔掩码挑出有效的行，而布尔掩码选出多少行要等 GPU 算完才知道，CPU 必须同步等待，这在 CUDA Graph 里是不允许的。Triton kernel 里一个 `if slot == -1: return` 就解决了，形状固定，可以录进图里。顺带，K 和 V 在同一个 kernel 里写完，少一次发射。

**为什么块大小是 256。**`Config` 里有一条 `assert kvcache_block_size % 256 == 0`。这是 flash-attn 分页 KV 接口（传 `block_table` 的用法）的要求：块大小必须是 256 的倍数。上一讲说过这让前缀缓存的粒度变粗；vLLM 的注意力后端支持更小的块：早期版本默认 16，第 135 讲读的提交里默认 64；16、32、64 都可以。

**输出层只算需要的位置。**`ParallelLMHead`（`layers/embed_head.py` 第 56–66 行）在 prefill 时用 `cu_seqlens_q[1:] − 1` 取出每个请求最后一个位置的向量，只算这几行的打分。decode 时每个请求本来就只有一个位置。这和 miniinfer v1 起的做法一样（第 125 讲）。

## CUDA Graph：decode 按 batch 分档录图

第 89 讲讲过 CUDA Graph 解决的问题：decode 一步要发射几百个 kernel，每个都很小，CPU 发射的速度跟不上 GPU 执行的速度，GPU 就在 kernel 之间空等。把一整步提前录成一张图，之后 CPU 只发射一次。

图有一个硬限制：录的时候张量的形状、地址都固定了，重放时只能换内容，不能换形状。而 decode 每一步的 batch 大小都在变。nano-vllm 的办法是**分档**：为几个固定的 batch 大小各录一张图，运行时挑不小于实际 batch 的最小那一档，多出来的行补成空位。

![decode 用哪一张图](assets/figures/133-2.png)

**代码走读：`third_party/nano-vllm/nanovllm/engine/model_runner.py`**

```python
    @torch.inference_mode()
    def run_model(self, input_ids: torch.Tensor, positions: torch.Tensor, is_prefill: bool):
        if is_prefill or self.enforce_eager or input_ids.size(0) > 512:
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
        input_ids, positions = self.prepare_prefill(seqs) if is_prefill else self.prepare_decode(seqs)
        temperatures = self.prepare_sample(seqs) if self.rank == 0 else None
        logits = self.run_model(input_ids, positions, is_prefill)
        token_ids = self.sampler(logits, temperatures).tolist() if self.rank == 0 else None
        reset_context()
        return token_ids

    @torch.inference_mode()
    def capture_cudagraph(self):
        config = self.config
        hf_config = config.hf_config
        max_bs = min(self.config.max_num_seqs, 512)
        max_num_blocks = (config.max_model_len + self.block_size - 1) // self.block_size
        input_ids = torch.zeros(max_bs, dtype=torch.int64)
        positions = torch.zeros(max_bs, dtype=torch.int64)
        slot_mapping = torch.zeros(max_bs, dtype=torch.int32)
        context_lens = torch.zeros(max_bs, dtype=torch.int32)
        block_tables = torch.zeros(max_bs, max_num_blocks, dtype=torch.int32)
        outputs = torch.zeros(max_bs, hf_config.hidden_size)
        self.graph_bs = [1, 2, 4, 8] + list(range(16, max_bs + 1, 16))
        self.graphs = {}
        self.graph_pool = None

        for bs in reversed(self.graph_bs):
            graph = torch.cuda.CUDAGraph()
            set_context(False, slot_mapping=slot_mapping[:bs], context_lens=context_lens[:bs], block_tables=block_tables[:bs])
            outputs[:bs] = self.model(input_ids[:bs], positions[:bs])    # warmup
            with torch.cuda.graph(graph, self.graph_pool):
                outputs[:bs] = self.model(input_ids[:bs], positions[:bs])    # capture
            if self.graph_pool is None:
                self.graph_pool = graph.pool()
            self.graphs[bs] = graph
            torch.cuda.synchronize()
            reset_context()

        self.graph_vars = dict(
            input_ids=input_ids,
            positions=positions,
            slot_mapping=slot_mapping,
            context_lens=context_lens,
            block_tables=block_tables,
            outputs=outputs,
        )
```

**代码步骤**

1. **固定的输入缓冲区**（第 222–233 行）

   按最大的 batch（最多 512）建好一组缓冲区：token、位置、槽位、上下文长度、块表（按最长上下文能有的块数）、输出。录图和重放都用这同一组张量，图里记住的是它们的地址。

2. **档位**（第 234–236 行）

   1、2、4、8，然后 16、32、…，一直加到 `max_bs = min(max_num_seqs, 512)`。小 batch 的档位密，因为 batch 小时补齐的浪费占比大。

3. **从大到小依次录**（第 238–248 行）

   对每个档位：设好这个大小的 Context，先跑一遍（预热，让 Triton、cuBLAS 选好算法、分配好显存），再在 `torch.cuda.graph` 里跑一遍，这一遍的所有 kernel 被录进图里。

   从大到小录，并且所有图共用一个显存池（`graph_pool`）：最大的那张图先把中间结果要的显存分好，后面的小图复用这些显存，36 张图不会占 36 份显存。

4. **记下缓冲区**（第 250–257 行）

   重放时要往这些张量里写新的输入。

5. **什么时候不用图**（第 196–198 行）

   prefill（形状太多变，而且 prefill 本来就是计算受限的，发射开销占比很小）、关闭了 CUDA Graph（`enforce_eager`）、batch 超过 512 时，直接执行。

6. **重放：拷进缓冲区，跑图，取前 bs 行**（第 199–212 行）

   挑档位，把这一步的输入拷进缓冲区的前 bs 行。槽位先整个填 −1、上下文长度先整个填 0，这样补齐的那几行：写 KV 时被 kernel 跳过，注意力时长度为 0，什么都不读。块表只覆盖前 bs 行、前几列，其余位置是旧数据，但上下文长度把读取的范围限住了，不会读到。

   重放之后取输出的前 bs 行，再算输出层（`compute_logits` 不在图里：图只录到模型的隐状态，算出的打分直接交给采样）。

这里读出一个源码没有处理的边界情况：档位从 16 开始每 16 一档，到 `max_bs = min(max_num_seqs, 512)` 为止。如果 `max_num_seqs` 设成 24，档位就是 1、2、4、8、16，batch 为 17–24 时 `next(x for x in self.graph_bs if x >= bs)` 找不到档位，会抛出 `StopIteration`。默认的 512 是 16 的倍数，碰不到。改法是在档位列表最后补上 `max_bs` 本身。读开源代码时，留意这种“默认配置下碰不到”的分支，是找 bug 最常见的地方。

## 张量并行：线性层怎么切，进程之间怎么同步

### 四种线性层

第 105 讲的 Megatron 切法：一对线性层，第一个**按列切**（每张卡算一部分输出），第二个**按行切**（每张卡用自己那部分输入算出一个部分和），最后 All-Reduce 把部分和加起来。中间的逐元素运算（激活函数）各卡独立做，不用通信。

![一个 FFN 拆到两张卡上](assets/figures/133-3.png)

nano-vllm 的 `layers/linear.py` 和 `layers/embed_head.py` 正好把这几种情况各写成一个类：

| 类 | 用在哪里 | 怎么切 | 通信 |
| --- | --- | --- | --- |
| `QKVParallelLinear` | q、k、v 投影（合并） | 按列（按头） | 无 |
| `MergedColumnParallelLinear` | gate、up（合并） | 按列 | 无 |
| `RowParallelLinear` | o 投影、down | 按行 | All-Reduce |
| `VocabParallelEmbedding` | 嵌入表 | 按词表 | All-Reduce |
| `ParallelLMHead` | 输出层 | 按词表 | gather 到 rank 0 |

**代码走读：`third_party/nano-vllm/nanovllm/layers/linear.py`**

```python
class RowParallelLinear(LinearBase):

    def __init__(
        self,
        input_size: int,
        output_size: int,
        bias: bool = False,
    ):
        tp_size = dist.get_world_size()
        super().__init__(divide(input_size, tp_size), output_size, bias, 1)

    def weight_loader(self, param: nn.Parameter, loaded_weight: torch.Tensor):
        param_data = param.data
        if param_data.ndim == 1:
            param_data.copy_(loaded_weight)
            return
        shard_size = param_data.size(self.tp_dim)
        start_idx = self.tp_rank * shard_size
        loaded_weight = loaded_weight.narrow(self.tp_dim, start_idx, shard_size)
        param_data.copy_(loaded_weight)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        y = F.linear(x, self.weight, self.bias if self.tp_rank == 0 else None)
        if self.tp_size > 1:
            dist.all_reduce(y)
        return y
```

**代码步骤**

1. **按行切：每张卡只要一部分输入维**（第 133–140 行）

   o 投影的输入是 16 个头拼起来的 2048 维。两张卡时，每张卡只有自己 8 个头的注意力输出（1024 维），所以权重也只要对应的 1024 列（PyTorch 的权重是 [输出, 输入]，切的是第 1 维）。

2. **装权重：取自己那一段输入维**（第 142–150 行）

   偏置是一维的，不切，每张卡都存一份完整的。

3. **部分和，All-Reduce**（第 152–156 行）

   每张卡算出 [N, 1024] 的部分和；偏置只让 rank 0 加，否则 All-Reduce 之后会加 tp 次。All-Reduce 之后，每张卡都有完整的输出，下一层可以接着按列切。

**代码走读：`third_party/nano-vllm/nanovllm/layers/embed_head.py`**

```python
import torch
from torch import nn
import torch.nn.functional as F
import torch.distributed as dist

from nanovllm.utils.context import get_context

class VocabParallelEmbedding(nn.Module):

    def __init__(
        self,
        num_embeddings: int,
        embedding_dim: int,
    ):
        super().__init__()
        self.tp_rank = dist.get_rank()
        self.tp_size = dist.get_world_size()
        assert num_embeddings % self.tp_size == 0
        self.num_embeddings = num_embeddings
        self.num_embeddings_per_partition = self.num_embeddings // self.tp_size
        self.vocab_start_idx = self.num_embeddings_per_partition * self.tp_rank
        self.vocab_end_idx = self.vocab_start_idx + self.num_embeddings_per_partition
        self.weight = nn.Parameter(torch.empty(self.num_embeddings_per_partition, embedding_dim))
        self.weight.weight_loader = self.weight_loader

    def weight_loader(self, param: nn.Parameter, loaded_weight: torch.Tensor):
        param_data = param.data
        shard_size = param_data.size(0)
        start_idx = self.tp_rank * shard_size
        loaded_weight = loaded_weight.narrow(0, start_idx, shard_size)
        param_data.copy_(loaded_weight)

    def forward(self, x: torch.Tensor):
        if self.tp_size > 1:
            mask = (x >= self.vocab_start_idx) & (x < self.vocab_end_idx)
            x = mask * (x - self.vocab_start_idx)
        y = F.embedding(x, self.weight)
        if self.tp_size > 1:
            y = mask.unsqueeze(1) * y
            dist.all_reduce(y)
        return y

class ParallelLMHead(VocabParallelEmbedding):

    def __init__(
        self,
        num_embeddings: int,
        embedding_dim: int,
        bias: bool = False,
    ):
        assert not bias
        super().__init__(num_embeddings, embedding_dim)

    def forward(self, x: torch.Tensor):
        context = get_context()
        if context.is_prefill:
            last_indices = context.cu_seqlens_q[1:] - 1
            x = x[last_indices].contiguous()
        logits = F.linear(x, self.weight)
        if self.tp_size > 1:
            all_logits = [torch.empty_like(logits) for _ in range(self.tp_size)] if self.tp_rank == 0 else None
            dist.gather(logits, all_logits, 0)
            logits = torch.cat(all_logits, -1) if self.tp_rank == 0 else None
        return logits
```

**代码步骤**

1. **嵌入表按词表切**（第 34–42 行）

   15 万个词按编号切成 tp 段，每张卡存一段。查表时，不在自己这段的 token 先换成 0 号（随便查一行），查完再乘一个掩码清成 0；All-Reduce 相加之后，每个 token 正好得到它所在那张卡查出的向量。

2. **输出层：只算需要的行，gather 到 rank 0**（第 56–66 行）

   prefill 时先取出每个请求最后一个位置。每张卡用自己那段词表算出一部分打分，用 `gather` 收到 rank 0 拼成完整的 15 万维，只有 rank 0 采样。这里用 gather 而不是 All-Reduce：拼接不是相加，而且其余的卡不需要打分。

数一下通信：每层两次 All-Reduce（o 投影、down 投影），28 层就是 56 次，加上嵌入表一次、输出层一次 gather，decode 一步 58 次集合通信。56 次 All-Reduce 每次的数据量是 batch × 1024 个 BF16 数，decode 时很小，主要花在延迟上（第 102 讲的 α 项）；输出层的 gather 拼的是完整的词表（15 万维），量更大，但一步也只有这一次。第 110 讲说过，这正是推理中张量并行最怕互联慢的原因。

### 进程之间：共享内存里的“方法名 + 参数”

张量并行的计算需要每张卡在同一时刻执行同一步。nano-vllm 的控制方式非常直接：

**代码走读：`third_party/nano-vllm/nanovllm/engine/model_runner.py`**

```python
    def loop(self):
        while True:
            method_name, args = self.read_shm()
            self.call(method_name, *args)
            if method_name == "exit":
                break

    def read_shm(self):
        assert self.world_size > 1 and self.rank > 0
        self.event.wait()
        n = int.from_bytes(self.shm.buf[0:4], "little")
        method_name, *args = pickle.loads(self.shm.buf[4:n+4])
        self.event.clear()
        return method_name, args

    def write_shm(self, method_name, *args):
        assert self.world_size > 1 and self.rank == 0
        data = pickle.dumps([method_name, *args])
        n = len(data)
        self.shm.buf[0:4] = n.to_bytes(4, "little")
        self.shm.buf[4:n+4] = data
        for event in self.event:
            event.set()

    def call(self, method_name, *args):
        if self.world_size > 1 and self.rank == 0:
            self.write_shm(method_name, *args)
        method = getattr(self, method_name, None)
        return method(*args)
```

**代码步骤**

1. **其余 rank：一个死循环**（第 61–66 行）

   等命令，执行，直到收到 `exit`。

2. **读命令**（第 68–74 行）

   等 rank 0 设置事件；从共享内存的前 4 个字节读出长度，再反序列化出“方法名和参数”；清掉事件，等下一次。

3. **写命令**（第 76–83 行）

   rank 0 把“方法名和参数”用 pickle 序列化，长度写在前 4 个字节，内容接在后面，然后通知所有其他进程。参数里有这一步的 `Sequence` 列表，这时上一讲的 `__getstate__` 起作用：decode 时每个请求只发几个整数和一个块表。

4. **call：rank 0 先广播，再自己执行**（第 85–89 行）

   引擎调用 `model_runner.call("run", seqs, is_prefill)` 时，rank 0 先把命令写进共享内存，然后自己也执行 `run`。所有 rank 各自拼输入、跑模型；模型里的 All-Reduce 让它们在每一层同步。只有 rank 0 采样、返回结果。

这种做法简单，代价是**每一步都要在 Python 里序列化、反序列化一次请求列表**，而且每张卡都重复拼一遍输入。vLLM 也是集中调度、再广播给各个 worker，但用的是专门的消息队列，并且尽量只发这一步的增量（第 135 讲）。

## 几个小的优化

**合并矩阵**。q、k、v 三个投影合成一个矩阵乘，gate、up 合成一个。矩阵乘的总计算量不变，但 kernel 数从 5 个降到 2 个，读一遍输入就够了。

**融合逐元素运算。**`RMSNorm`、`SiluAndMul`、`RotaryEmbedding` 的 forward 都加了 `@torch.compile`：PyTorch 把一串逐元素运算编译成一个 kernel，中间结果不写回显存（第 83 讲的算子融合）。其中 RMSNorm 还把**残差相加**融合了进来：

**代码走读：`third_party/nano-vllm/nanovllm/layers/layernorm.py`**

```python
    @torch.compile
    def add_rms_forward(
        self,
        x: torch.Tensor,
        residual: torch.Tensor,
    ) -> tuple[torch.Tensor, torch.Tensor]:
        orig_dtype = x.dtype
        x = x.float().add_(residual.float())
        residual = x.to(orig_dtype)
        var = x.pow(2).mean(dim=-1, keepdim=True)
        x.mul_(torch.rsqrt(var + self.eps))
        x = x.to(orig_dtype).mul_(self.weight)
        return x, residual
```

**代码步骤**

1. **一次读写完成“加残差 + 归一化”**（第 28–40 行）

   输入是这一层子模块的输出 x 和残差 residual，返回归一化后的 x 和新的残差 x + residual。不融合时，残差相加要读两个张量、写一个，归一化再读一个、写一个；融合后读两个、写两个。decode 时这些都是读显存受限的运算，少读写一遍就快一截。

   对应的，模型的每层不再写 `x = x + h`，而是把残差一路传下去（`models/qwen3.py` 第 146–159 行）。

**在 GPU 上采样**。`Sampler` 只有一行核心代码。对每个候选 token，记它的概率为 $p_i$，独立抽取一个服从指数分布的随机数 $E_i\sim\operatorname{Exp}(1)$。用概率除以随机数，选比值最大的那个：

$$
i^*=\underset{i}{\operatorname{argmax}}\ \frac{p_i}{E_i}
$$

这样选中第 $i$ 个 token 的概率恰好是 $p_i$。

原因是：$E_i/p_i$ 服从参数为 $p_i$ 的指数分布，几个相互独立的指数分布里，第 i 个最小的概率恰好是 $p_i/\sum_j p_j=p_i$。所以“除以 $E_i$ 取最大”就是“按概率抽样”，而且整个 batch 在 GPU 上一次完成，不用把 15 万维的概率拷回 CPU，也不用 `torch.multinomial`。

nano-vllm 不允许温度为 0（`SamplingParams` 里有 assert），也就不支持纯贪心；想要贪心效果，可以给一个极小的温度。它也没有 top-k、top-p、重复惩罚。

> **要点**
>
> nano-vllm 执行一侧做的事：启动时用预热量出激活峰值，把剩余显存全部切给 KV 块；每一步把请求描述成 `cu_seqlens`、`slot_mapping`、块表等一维数组，写 KV 用一个能跳过 −1 的 Triton kernel，prefill 和 decode 各用一个 flash-attn 函数，有缓存时按块表读 KV；decode 按 batch 分档录 CUDA Graph，补齐的行靠 −1 和长度 0 变成空操作；张量并行用列切、行切一对线性层，每层两次 All-Reduce，rank 0 通过共享内存广播命令。

## 回顾

和 miniinfer 对照，nano-vllm 在执行一侧补上了第 131、132 讲列出的这几项差距：

| 差距 | nano-vllm 的做法 | 代码 |
| --- | --- | --- |
| 注意力逐请求循环、复制 KV | prefill 用变长 FlashAttention，decode 按块表读，一个 kernel 处理整个 batch | `layers/attention.py` |
| 写 KV 逐位置下标 | Triton kernel 按 `slot_mapping` 一次写完，跳过 −1 | `layers/attention.py` |
| 每个运算一次发射 | decode 分 36 档录 CUDA Graph；合并矩阵；torch.compile 融合逐元素运算 | `engine/model_runner.py` |
| 块数手动指定 | 预热量峰值，剩余显存全给 KV | `engine/model_runner.py` |
| 只有贪心 | GPU 上的温度采样 | `layers/sampler.py` |
| 不支持多卡 | 张量并行，共享内存广播命令 | `layers/linear.py`、`engine/model_runner.py` |

没有补上的：量化、投机解码、top-p 等采样参数、在线服务和流式输出。下一讲动手把第 130 讲的投机解码移植进 nano-vllm，看一个真实的引擎里，加一个功能要动多少地方。下一讲：**动手改 nano-vllm**。

---

来源：[第133讲 nano-vllm 多做了什么](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/133/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
