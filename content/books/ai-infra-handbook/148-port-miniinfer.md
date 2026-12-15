# 实操 · 把 miniinfer 移植到非 CUDA

本讲要解决的问题：在 Apple MPS 上真实走一遍移植。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

前七讲的原理，这一讲全部落到代码上。目标是把第 16 篇写的 miniinfer 搬到一块非 NVIDIA 的加速器上，真实运行、真实比对、真实计时。

本机没有国产卡，但有一块能用的非 CUDA 加速器：Apple M2 的 GPU，PyTorch 通过 MPS 后端支持它。它和一块国产 GPGPU 的处境相似——不是 CUDA，算子库不全，低精度支持有缺口，profiler 工具另一套。所以这一讲的流程、踩的坑和验收标准都可以照搬；只有最后调 kernel 那一步，各家的工具不同。

起点选 **v1**（KV Cache 版，第 125 讲）：它只有五个文件、160 行，prefill 和 decode 两条路径都有，足够暴露移植的问题，又不会被调度、分页这些东西干扰。

## 第一步：把设备收到一个地方

v1 的代码里，设备这件事散在三处：`LLM.__init__` 的默认参数 `device="cpu"`、`load_weights` 的参数、`KVCache` 的参数。移植的第一件事不是改它们，而是**先建一个地方专管设备**，之后所有和“哪块卡”相关的决定都走这里。

**代码走读：`port/device.py`**

```python
"""设备抽象：引擎里所有和“哪块卡”有关的地方都走这里，换后端只改这一个文件（第 141 讲）。"""
import torch

def pick_device(name=None):
    # 没指定时按 CUDA（含 ROCm、海光 DCU 这类沿用 cuda 设备名的后端）→ MPS → CPU 的顺序挑
    if name:
        return torch.device(name)
    if torch.cuda.is_available():
        return torch.device("cuda")
    if torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")

def synchronize(device):
    # GPU 上的 kernel 是异步执行的：计时之前必须等它们跑完，否则量到的只是“发射”的时间
    if device.type == "cuda":
        torch.cuda.synchronize()
    elif device.type == "mps":
        torch.mps.synchronize()

def supports(device, dtype):
    # 试着在这块设备上建一个这种类型的张量，再做一次乘法：不支持的组合会在这里报错，而不是跑到一半才报
    try:
        x = torch.ones(4, 4, dtype=dtype, device=device)
        (x @ x).sum().item()
        return True
    except (RuntimeError, TypeError):
        return False
```

**代码步骤**

1. **挑一块设备**（第 5–13 行）

   顺序是 CUDA → MPS → CPU。注意第一个分支：`torch.cuda.is_available()` 在一块海光 DCU 上也会返回真——那份 PyTorch 是用 HIP 编译的，对外仍自称 cuda（第 144 讲）。所以这一行代码同时覆盖了 NVIDIA 和走 ROCm 式接法的国产卡；走 PrivateUse1 式接法的硬件要在这里加一个分支（`torch.npu.is_available()` 一类）。

2. **同步**（第 16–21 行）

   GPU 上 kernel 是异步执行的：Python 里一行 `x @ w` 返回时，设备可能还没开始算。计时之前必须同步，否则量到的是“发射完了”的时间，不是“算完了”的时间。CUDA 和 MPS 的同步函数名字不同，所以包一层。

   这是移植时第一个容易出错的地方：忘了同步，压测数字会小得离谱，而且越优化越“快”。

3. **这块卡支持这种精度吗**（第 24–31 行）

   不要去查文档或者维护一张表，直接试一次：建一个这种类型的小张量，做一次乘法，再取出结果。不支持的组合会在这里立刻报错，而不是在第 17 层算到一半时报。

   `.sum().item()` 里的 `item()` 是故意的：它强制等设备算完，这样“能建张量但不能算”的情况也会被挡住。

然后引擎只改四行：设备从参数里拿到后统一用 `self.device`，并在建模型之前先检查精度。

*图 148-1 引擎的改动。device 的默认值从写死的 cpu 变成 None（由 device.py 决定），权重和 KV Cache 都用挑出来的设备；generate 里把 start 提成一个变量，为下一步做准备。*

```diff
+  1  """移植版引擎：在 v1 的基础上，把设备从写死的 "cpu" 换成 device.py 挑出来的后端。"""
-  1  """v1：带 KV Cache 的生成。prefill 一次算完整个提示，之后每步只算一个新 token。"""
   2  import torch
   3  from tokenizers import Tokenizer
…… 省略 2 行没变的代码
   6  from model import Qwen3
   7  from kv_cache import KVCache
+  8  from device import pick_device, supports
   9
  10
  11  class LLM:
+ 12      def __init__(self, model_dir, device=None, dtype=torch.float32):
+ 13          self.device = pick_device(device)
+ 14          if not supports(self.device, dtype):
+ 15              raise ValueError(f"{self.device.type} 不支持 {dtype}")
- 11      def __init__(self, model_dir, device="cpu", dtype=torch.float32):
  16          self.cfg = Config.load(model_dir)
  17          self.tok = Tokenizer.from_file(f"{model_dir}/tokenizer.json")
+ 18          self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, self.device))
+ 19          self.dtype = dtype
- 14          self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, device))
- 15          self.device, self.dtype = device, dtype
  20
  21      def generate(self, prompt, max_new_tokens=32):
…… 省略 2 行没变的代码
  24          new = list(ids)                             # 第一步（prefill）送入整个提示
  25          for _ in range(max_new_tokens):
+ 26              start = len(ids) - len(new)
+ 27              logits = self.model.forward(torch.tensor(new, device=self.device), start, cache)
+ 28              nxt = int(logits[-1].argmax())          # 每步只在这里把一个数拷回 CPU
- 22              logits = self.model.forward(torch.tensor(new, device=self.device), len(ids) - len(new), cache)
- 23              nxt = int(logits[-1].argmax())          # 贪心：取打分最高的 token
  29              ids.append(nxt)
  30              new = [nxt]                             # 之后（decode）每步只送入刚生成的那一个
…… 省略 11 行没变的代码
```

> **要点**
>
> 移植的第一条经验：**先把“设备”这件事收敞口**。第 141 讲统计过，nano-vllm 里和设备、运行时绑定的写法有 23 行，散在一个文件里。如果不先收口，这 23 行会在后面每一次调试里反复出现。

## 第二步：跑通，和参考答案逐 token 比

改完就能跑。第 124 讲建立的检查脚本原样可用——它用同一组提示、贪心解码，和 HuggingFace 存下来的参考答案逐 token 比对：

*图 148-2 移植版在 Apple MPS 上的正确性检查（FP32，本机真实运行）。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
port：4/4 条与 HuggingFace 逐 token 一致
```

四条提示、每条 32 个 token，全部与 HuggingFace 逐 token 一致。这个结果说明三件事：MPS 上这 23 种算子的实现都是对的；FP32 下的数值差异（$10^{-6}$ 量级，第 146 讲量过）不足以改变贪心选择；KV Cache 的写入和读取在新后端上没有走偏。

> **注意**
>
> 能跑通 FP32 不等于能跑通别的精度。下面第四步就会看到 FP16 的翻车。移植的检查要按“每个精度各跑一遍”来做，而不是跑通一次就宣布完成。

## 第三步：算子盘点，找出不支持的算子

跑通之后先别调性能，而是把这个模型用到的算子完整数一遍，确认没有东西在悄悄回退到 CPU。办法是第 147 讲的 `TorchDispatchMode`：

*图 148-3 算子清单、MPS 的支持情况、以及补上缺失算子的两种办法（本机真实运行）。*

```text
一、Qwen3-0.6B 在 MPS 上用到 31 种 aten 算子；一步 decode 调用 3932 次，其中视图类 1711 次，要在设备上算的 2221 次（23 种）
   要算的：mul×590、add×225、mm×197、pow×169、mean×113、rsqrt×113、arange×85、div×84、reciprocal×56、_to_copy×56、cos×56、sin×56、sub×56、cat×56、index_put_×56、clone×56、bmm×56、le×28、bitwise_not×28、masked_fill×28、_softmax×28、silu×28、index×1
   视图类：permute×477、view×448、unsqueeze×448、slice×169、select×112、expand×56、lift_fresh×1
   回退到 CPU 的算子：0 个
二、推理引擎常用的几个算子在 MPS 上（torch 2.15.0）：
   支持    bf16 矩阵乘
   支持    FP8 类型转换
   不支持  FP8 矩阵乘 _scaled_mm：NotImplementedError
   支持    INT8 矩阵乘 _int_mm
   支持    MoE 分组矩阵乘 _grouped_mm
   支持    注意力 scaled_dot_product_attention
   不支持  FlashAttention 内核 _scaled_dot_product_flash_attention：NotImplementedError
   不支持  FP64：TypeError
三、补上 FP8 矩阵乘（M=16, K=N=4096，模拟 decode 时的一个线性层）：
     22273 μs   相对误差 3.78e-02   回退到 CPU
      1459 μs   相对误差 3.78e-02   组合：反量化 + BF16 矩阵乘
       526 μs   相对误差 2.88e-03   对照：不量化，BF16 矩阵乘
   （相对误差 = ‖结果 − FP32 精确值‖ ÷ ‖FP32 精确值‖；前两种的误差来自 FP8 量化本身，两者应当接近）
```

对这次移植，三个结论：

**31 种算子，回退到 CPU 的 0 个**。这条最重要——它意味着后面量到的性能数字是真的在设备上跑出来的。如果这里不是 0，所有性能结论都要作废。

**一步 decode 要在设备上算 2221 次**。这个数字解释了第 145 讲的下发开销：两千多次调用，每次都要走分发、算形状、下发。

**MPS 缺 FP8 矩阵乘和 FlashAttention 内核**。对 miniinfer 的当前版本不影响（它用 `bmm` + `softmax` 手写注意力，用 FP32/FP16 权重），但如果要把第 129 讲的量化版或第 84 讲的 FlashAttention 搬过来，这就是缺口。

## 第四步：精度，一个真实的坑

FP32 跑通了，换 FP16 试试——这是移植里必然要走的一步，因为 FP32 在任何加速器上都是浪费（权重大一倍、带宽多读一倍）。

结果是第 146 讲开头那段输出：生成一串句号和换行。逐层比对直接给出了位置：

![哪一层开始偏离](assets/figures/148-0.png)

*图 148-0 逐层误差（本机真实运行）：FP16 naive 在第 4 层从 $4\times10^{-3}$ 跳到 $1$；勾上 fixed 后看修复效果。*

原因在第 146 讲讲透了：RMSNorm 的平方和在 FP16 里溢出（激活值 $6544^2\approx4.28\times10^7$，超过 FP16 的上限 65504）。改法是把平方和升到 FP32：

*图 148-5 model.py 的三处改动：RMSNorm 的平方和升到 FP32（这一步修掉了 FP16 的溢出）；end 改成由调用方传入（下一步会看到它值多少钱）；forward 多一个 trace 参数，用来逐层比对。*

```diff
+  1  """移植版的 Qwen3 前向：和 v1 一样只用 torch 的基本运算；改了两处，让它在 GPU 类的后端上不做多余的同步，并能逐层取出中间结果。"""
-  1  """Qwen3 的前向计算：只用 torch 的基本运算，一层一层写出来。"""
   2  import torch
   3
…… 省略 1 行没变的代码
   5  def rms_norm(x, weight, eps):
   6      # 每个向量除以自己的均方根，再乘可学习的缩放（第 36 讲）
+  7      # 平方和先升到 FP32 再算：FP16 最大只能表示 65504，而 Qwen3 第 0 个位置的激活能到 6500 左右，
+  8      # 平方就是 4000 多万，在 FP16 里直接变成 inf（第 139 讲）。FP32 下这两行和 v1 完全一样
+  9      xf = x.float()
+ 10      var = xf.pow(2).mean(-1, keepdim=True)
+ 11      return (xf * torch.rsqrt(var + eps)).to(x.dtype) * weight
-  7      var = x.pow(2).mean(-1, keepdim=True)
-  8      return x * torch.rsqrt(var + eps) * weight
  12
  13
…… 省略 13 行没变的代码
  27          self.cfg, self.w = cfg, w
  28
+ 29      def attention(self, i, x, pos, end, cache):
- 26      def attention(self, i, x, pos, cache):
  30          c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
  31          T = x.shape[0]
…… 省略 5 行没变的代码
  37          q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
  38          cache.write(i, pos, k, v)                                # 新 token 的 K、V 存进缓存
+ 39          # end 由调用方用 Python 整数传进来。v1 在这里写的是 int(pos[-1]) + 1：
+ 40          # 在 GPU 上这一步要等设备把这个数算完再拷回主机，28 层就停 28 次（第 141 讲量到一次约 140 μs）
- 36          end = int(pos[-1]) + 1
  41          k, v = cache.read(i, end)                                # 取出从第 0 个位置到现在的全部 K、V
  42          rep = c.num_heads // c.num_kv_heads                      # GQA：每组 K、V 给 rep 个查询头用
…… 省略 11 行没变的代码
  54
  55      @torch.no_grad()
+ 56      def forward(self, tokens, start, cache, trace=None):
- 52      def forward(self, tokens, start, cache):
  57          # tokens: 这次新来的 [T] 个 token，从位置 start 开始；它们之前的 K、V 已经在 cache 里
+ 58          # trace: 传一个列表进来，就把每一层的输出依次存进去（精度对齐用，第 139 讲）
  59          c, w = self.cfg, self.w
+ 60          end = start + len(tokens)
+ 61          pos = torch.arange(start, end, device=tokens.device)
- 55          pos = torch.arange(start, start + len(tokens), device=tokens.device)
  62          x = w["model.embed_tokens.weight"][tokens]
  63          for i in range(c.num_layers):
  64              p = f"model.layers.{i}."
+ 65              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, end, cache)
- 59              x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos, cache)
  66              x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
+ 67              if trace is not None:
+ 68                  trace.append(x)
  69          x = rms_norm(x[-1:], w["model.norm.weight"], c.rms_eps)   # 只需要最后一个位置的打分
  70          return x @ w["lm_head.weight"].T
```

改完之后 FP16 和 BF16 都和参考逐 token 一致，FP16 的逐层误差（$3\times10^{-3}$）还比 BF16（$2\times10^{-2}$）更小。

## 第五步：性能，以及一行代码值多少

现在量速度。同一个 199 token 的提示（和第 125 讲同一条），生成 64 个 token，分别计时 prefill 和每步 decode：

*图 148-6 CPU 与 MPS、三种精度下的 prefill 与 decode 耗时（本机 Apple M2，真实运行；每次计时前后都做了设备同步）。*

```text
decode 一步要读的权重：596 M 个参数，FP32 2.38 GB，FP16/BF16 1.19 GB
版本    设备   精度         prefill(199)   decode 每步    64 步合计   生成的前 8 个 token 和 CPU FP32 一致吗
v1    cpu  float32          355 ms     64.9 ms    4.44 s   一致
v1    mps  float32          170 ms     55.5 ms    3.67 s   一致
port  mps  float32          141 ms     49.3 ms    3.25 s   一致
port  mps  float16          130 ms     32.9 ms    2.20 s   一致
port  mps  bfloat16         196 ms     33.1 ms    2.28 s   一致
port  cpu  bfloat16        3683 ms     50.6 ms    6.87 s   一致
MPS 上下发一个很小的 add：平均 5.2 μs
MPS 上int(张量)：等设备算完再拷回一个数：平均 139.9 μs
```

逐行读这张表。

**CPU FP32 → MPS FP32：prefill 355 ms → 170 ms，decode 每步 65 ms → 56 ms**。prefill 快了一倍（它受算力限制，GPU 的算力更高），decode 只快 14%。decode 为什么没跟上？因为它受带宽限制（第 68 讲），而 M2 的 CPU 和 GPU **共用同一块内存**——统一内存架构下，换到 GPU 并不能换来更高的带宽。这个现象在独立显卡上不会出现，但它恰好演示了一件事：**decode 的速度由带宽决定，不由谁在算决定**。

**v1 原样搬到 MPS → port 版：decode 每步 56 ms → 49 ms，快了 13%**。两个版本的数学完全一样，差别只有 `model.py` 里那一行：v1 写 `end = int(pos[-1]) + 1`，port 版把 `end` 作为参数传进来。表最后两行解释了这 7 ms：MPS 上下发一个很小的加法平均 5.2 μs，而把一个数从设备拷回 CPU（`int(tensor)`）平均 139.9 μs——相差 27 倍。28 层每层一次，就是 28 × 140 μs ≈ 3.9 ms；再加上它每次都打断设备上正在排队的 kernel 流水，实际代价更大。

> **要点**
>
> 这是移植性能问题的典型形状：**不是哪个 kernel 慢，而是 CPU 和设备之间的同步太频繁**。这类问题改起来几乎没有成本（把一个数从外面传进来），收益却是百分之十几。调优时先找这类同步点（`int(tensor)`、`.item()`、`tensor.cpu()`、`if tensor > 0`、打印张量），再去看 kernel，顺序和第 149 讲一致。

**FP32 → FP16：decode 每步 49.3 ms → 32.9 ms，快 1.5 倍**。理论上应该快 2 倍：decode 一步要读 596 M 个参数的权重（脚本第一行算出来的），FP32 是 2.38 GB，FP16 是 1.19 GB，字节减半。实际只有 1.5 倍，差的那部分是下发开销和没跑满的带宽——按这两个数算，FP32 下达到的有效带宽是 $2.38/0.0493\approx48$ GB/s，FP16 是 $1.19/0.0329\approx36$ GB/s。精度越低，要读的字节越少，固定开销的占比就越高，所以效率反而下降。这是第 67 讲“实测与理论的差距”在一块新硬件上的具体体现。

**BF16 的 prefill 比 FP16 慢**（196 ms 对 128 ms），decode 却一样快（33 ms）。prefill 受算力限制，这个差别说明 MPS 上 BF16 的矩阵乘走的路径不如 FP16 高效；decode 受带宽限制，两者字节数相同，所以没差别。**同样是 16 位，在同一块卡上也可能不等价**——选精度时要实测，不能只看位数。

**CPU BF16 的 prefill 是 3665 ms，比 CPU FP32 慢 10 倍**。这是全表最反直觉的一行。原因是本机 CPU 没有原生的 BF16 矩阵乘指令，PyTorch 只能把 BF16 转成 FP32 再算，每次矩阵乘都多两次类型转换。**低精度在没有原生支持的硬件上会变慢，而不是变快**——第 152 讲会把这件事展开讲，它也是适配国产卡时最常见的误判之一。

## 还差什么

到这里，一个能跑、跑对、知道瓶颈在哪的移植版完成了。离“能上线”还差这些，每一项对应后面的讲：

| 还缺什么 | 为什么现在没做 | 对应的讲 |
| --- | --- | --- |
| 分页 KV、连续批处理、调度 | 这些是引擎层的逻辑，和硬件无关，v3 已经有了，直接套上来即可 | 126、127 |
| 融合算子（RMSNorm、RoPE、SwiGLU） | 现在每个都是几个基础算子拼出来的，一步多上千次下发 | 83、144 |
| FlashAttention 类的注意力 | MPS 缺这个内核；长上下文下现在的写法会让注意力矩阵落地 | 84、143 |
| 图模式 / 图捕获 | 去掉同步点之后整个前向已经能编成一张图（第 145 讲量过：3319 个节点、0 处中断），但还没接后端 | 145 |
| 量化 | MPS 缺 FP8 矩阵乘；INT8 有 `_int_mm`，可以试 | 129、152 |
| 多卡 | 本机只有一块 GPU，通信这一层完全没碰 | 153 |
| profiler 下的逐 kernel 分析 | 下一讲的主题 | 149 |

在一块真实的国产卡上，这张表还要多两行：**厂商的算子库接进来**（矩阵乘换成厂商的库，注意力换成厂商移植的 FlashAttention），以及**引擎插件**（把这些选择告诉 vLLM 这样的引擎，而不是只在自己的小引擎里用，第 154 讲）。

> **专栏**
>
> 这次移植的全部改动：新增 `port/device.py`（31 行），`engine.py` 改 4 处，`model.py` 改 3 处。总共不到 50 行——和第 141 讲那个“4.4%”的统计是一致的。但要注意这个数字的前提：miniinfer 本来就只用基础算子，没有 CUDA 专有库、没有自写 kernel、没有通信。真实引擎的那 4.4% 里，每一行背后都是一个库。

## 回顾

一次完整的移植，顺序是：把设备收进一个模块（顺手把同步和精度探测也包进去）→ 跑通并和参考答案逐 token 比对 → 盘点算子确认没有东西回退到 CPU → 逐个精度跑逐层比对（FP16 在 RMSNorm 上溢出，升到 FP32 解决）→ 量性能并先解决同步点。本机的实测给出了几个可以带走的结论：decode 的速度由带宽决定，统一内存下换到 GPU 也快不了多少；一行 `int(pos[-1])` 值 13% 的 decode 吞吐；FP16 只快 1.5 倍而不是 2 倍，因为固定开销占比上升；CPU 上的 BF16 比 FP32 慢 10 倍，因为没有原生支持。

第 19 篇到此结束——模型跑通了、跑对了。第 20 篇开始讲怎么跑快。第一个问题是：在一块没有 Nsight 的卡上，怎么知道时间花在哪里？

---

来源：[第148讲 实操 · 把 miniinfer 移植到非 CUDA](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/148/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
