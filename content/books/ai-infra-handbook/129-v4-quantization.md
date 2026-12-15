# 权重量化

本讲要解决的问题：用四分之一的内存放下权重。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

到 v3 为止，miniinfer 的权重全是 FP32：28 层的线性层加起来 1680 MiB，再加上嵌入表和输出层（各 593 MiB），约 2.8 GiB。在 GPU 上，权重占的显存越多，留给 KV 块池的就越少，能同时服务的请求也越少（第 71 讲的显存账本；原文引第 99 讲）；decode 每一步又要把权重读一遍，权重越大，每一步越慢（第 70 讲）。

第 90 讲讲过量化：用更少的位数存权重，计算时再换算回来。这一讲实现最常见的一种：**只量化权重的 INT8，每个输出通道一个 scale**（权重 8 位、激活保持高精度，常写作 W8A16）。新增一个 35 行的 `quant.py`，模型里把 `x @ W.T` 换成一个 `linear(x, W)` 函数。

![miniinfer 的架构](assets/figures/129-0.png)

## 设计：量化什么，怎么量化

**量化哪些权重**。只量化每层的 7 个线性层（q、k、v、o 投影和 FFN 的 3 个矩阵），它们占了 28 层权重的绝大部分。嵌入表是查表，不做矩阵乘，量化它省的是内存而不是计算；输出层直接决定 15 万个词的打分，对误差最敏感；RMSNorm 的缩放只有二十几万个（28 层 × 2 × 4096）。这三样都保持原样。

**一个 scale 管多少个数**。INT8 只有 −127 到 127 这 255 个整数（对称量化，不用 −128），要用一个 scale 把它们映射回实数。scale 管得越细，误差越小，存 scale 的开销越大（第 90 讲）。这里每个**输出通道**（权重矩阵的每一行）一个 scale：`q_proj` 是 [2048, 1024]，就有 2048 个 scale，平均每 1024 个权重多存 4 字节，开销 0.4%。

按行取 scale 还有一个好处：矩阵乘的结果可以先算、后缩放。y 的第 j 个输出 = x · W[j] = x · (q[j] × $s_j$) = (x · q[j]) × $s_j$。所以

$$
y=x\cdot W^{\mathsf{T}}=(x\cdot q^{\mathsf{T}})\odot s
$$

其中 $s$ 是每个输出通道的 scale，$\odot$ 表示按列相乘。

不用先把整个矩阵还原成 FP32，只需要在矩阵乘之后，对每一列乘一个数。

**每个通道的 scale 怎么定**。最简单的对称量化：s = 这一行的最大绝对值 ÷ 127，每个权重除以 s 再四舍五入。最大的那个数正好映射到 ±127，其余的数按比例落在中间（第 90 讲的 RTN，round-to-nearest）。

## quant.py

**代码走读：`v4/quant.py`**

```python
"""v4：只量化权重的 INT8（W8A16 的思路）。每个输出通道（权重矩阵的每一行）一个 scale。"""
import torch

class QuantWeight:
    """一个线性层的 INT8 权重：q 是 [输出, 输入] 的 int8，scale 是每一行的缩放 [输出]。"""

    def __init__(self, w):
        amax = w.abs().amax(dim=1).clamp(min=1e-8)          # 每一行的最大绝对值
        self.scale = (amax / 127).float()                   # 对称量化：[-amax, amax] 映射到 [-127, 127]
        self.q = torch.round(w / self.scale[:, None]).clamp(-127, 127).to(torch.int8)

    def nbytes(self):
        return self.q.numel() + self.scale.numel() * 4

def linear(x, w):
    """y = x · Wᵀ。W 是量化权重时，先算 x · qᵀ，再按输出通道乘回 scale：(x·qᵀ)·scale = x·(q·scale)ᵀ。"""
    if isinstance(w, QuantWeight):
        return (x @ w.q.T.to(x.dtype)) * w.scale.to(x.dtype)
    return x @ w.T

LINEAR = ("q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj")

def quantize_model(w):
    """把每一层的 7 个线性层换成 INT8；嵌入表、归一化和输出层保持原样。返回量化前后线性层的字节数。"""
    before = after = 0
    for name in list(w):
        if name.endswith(".weight") and name.split(".")[-2] in LINEAR:
            before += w[name].numel() * w[name].element_size()
            w[name] = QuantWeight(w[name])
            after += w[name].nbytes()
    return before, after
```

**代码步骤**

1. **量化一个矩阵**（第 5–11 行）

   对每一行求最大绝对值 `amax`，scale = amax ÷ 127。权重除以自己那一行的 scale，四舍五入，截到 [−127, 127]，存成 int8。

   `clamp(min=1e-8)` 防止某一行全是 0 时除以零。

2. **占多少字节**（第 13–14 行）

   int8 每个数 1 字节，scale 每个 4 字节（FP32）。和 FP32 的 4 字节相比，约是四分之一。

3. **linear：先乘整数矩阵，再乘 scale**（第 17–21 行）

   如果是量化权重：把 int8 的 `q` 转成和 x 一样的类型做矩阵乘，结果 [N, 输出] 再按列乘 scale。否则就是普通的 `x @ W.T`。

   注意 `w.q.T.to(x.dtype)` 这一步：它在每次调用时把 int8 矩阵转成 FP32，**临时生成一份 FP32 的矩阵**。内存里常驻的只有 int8，可每次计算都要多做这次转换。这是我们这个简单实现的代价，下面测速度时会看到。

4. **量化整个模型**（第 24–35 行）

   遍历所有权重，名字以 `q_proj.weight` 这 7 种结尾的，换成 QuantWeight；顺便统计量化前后的字节数。权重字典里同一个名字，原来是张量，现在是 QuantWeight，模型通过 `linear()` 统一处理两种情况。

模型的改动是机械的：每一处 `x @ w[...].T` 换成 `linear(x, w[...])`，一共 7 处。输出层保持原来的写法。

*图 129-2 model.py 和 v3 的差别：只是把 7 个线性层的矩阵乘换成 linear()，计算的结构一点没变。*

```diff
   1  """Qwen3 的前向计算：只用 torch 的基本运算，一层一层写出来。"""
   2  import torch
+  3  from quant import linear
   4
   5
…… 省略 23 行没变的代码
  29          c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
  30          T = x.shape[0]
+ 31          q = linear(x, w[p + "q_proj.weight"]).view(T, c.num_heads, c.head_dim)
+ 32          k = linear(x, w[p + "k_proj.weight"]).view(T, c.num_kv_heads, c.head_dim)
+ 33          v = linear(x, w[p + "v_proj.weight"]).view(T, c.num_kv_heads, c.head_dim)
- 30          q = (x @ w[p + "q_proj.weight"].T).view(T, c.num_heads, c.head_dim)
- 31          k = (x @ w[p + "k_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
- 32          v = (x @ w[p + "v_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
  34          q = rms_norm(q, w[p + "q_norm.weight"], c.rms_eps)        # Qwen3 在 RoPE 之前对 q、k 各做一次 RMSNorm
  35          k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
…… 省略 2 行没变的代码
  38          for a, b, cache in segs:                                 # 注意力按请求分开算：各看各的上下文
  39              out[a:b] = self.attend(i, q[a:b], k[a:b], v[a:b], pos[a:b], cache)
+ 40          return linear(out.reshape(T, -1), w[p + "o_proj.weight"])
- 39          return out.reshape(T, -1) @ w[p + "o_proj.weight"].T
  41
  42      def attend(self, i, q, k, v, pos, cache):
…… 省略 11 行没变的代码
  54      def mlp(self, i, x):
  55          w, p = self.w, f"model.layers.{i}.mlp."
+ 56          gate, up = linear(x, w[p + "gate_proj.weight"]), linear(x, w[p + "up_proj.weight"])
+ 57          return linear(torch.nn.functional.silu(gate) * up, w[p + "down_proj.weight"])   # SwiGLU（第 38 讲）
- 55          gate, up = x @ w[p + "gate_proj.weight"].T, x @ w[p + "up_proj.weight"].T
- 56          return (torch.nn.functional.silu(gate) * up) @ w[p + "down_proj.weight"].T   # SwiGLU（第 38 讲）
  58
  59      @torch.no_grad()
…… 省略 12 行没变的代码
```

## 结果和 HuggingFace 不再完全一样

量化有意改变了权重的数值，生成结果不再保证和 HuggingFace 一致。先看检查的结果：

*图 129-3 v4 的检查：4 条里 3 条仍然逐 token 一致；中文那条在中途开始不同。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
不一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  1. 逻辑推理引擎由'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v4：3/4 条与 HuggingFace 逐 token 一致
```

*图 129-4 不一致的那一条，前 25 个 token 和 HuggingFace 相同，第 26 个开始走上了另一条路。*

```text
'The capital of France is'：32 个 token 全部相同
'def fibonacci(n):'：32 个 token 全部相同
'一个推理引擎由哪几部分组成？'：前 25 个 token 相同，第 26 个开始不同（HuggingFace '问题：某'，INT8 '1. '）
'1, 2, 3, 4, 5,'：32 个 token 全部相同
```

第 26 个 token 处，FP32 的模型选了 “问题”，INT8 的模型选了 “1.”。这时两个候选的打分本来就很接近，权重的微小误差让排名翻了过来；一旦选了不同的 token，后面的上下文就不同了，生成的内容自然越走越远。这不说明量化后的模型变差了，“1.” 接在 “答案：” 后面同样通顺。

“逐 token 一致”这个标准对量化太苛刻了，要换一种衡量方法：**让两个模型读同一串 token，比较每一步的打分**。下面让 FP32 的模型先生成 128 个 token，再让两个模型都按这串 token 一步一步地读，看每一步的最高分 token 是否相同，以及两个概率分布的 KL 散度（第 16 讲）有多大。

*图 129-5 线性层权重从 1680 MiB 降到 421 MiB；128 步里最高分的 token 全部相同，平均 KL 散度 0.0011；但在 CPU 上，INT8 版本反而慢了约 20%。*

```text
线性层权重：FP32 1680 MiB → INT8 421 MiB（3.99 倍）
128 步里最高分 token 相同的比例 100.0%，平均 KL 散度 0.0011
FP32：单请求生成 64 个 token 用时 4.27 s
INT8：单请求生成 64 个 token 用时 5.11 s
```

**内存：3.99 倍**。线性层从 1680 MiB 降到 421 MiB，多出来的 0.01 是 scale 的开销。嵌入表和输出层（各 593 MiB，FP32）没有量化，整个模型从约 2.8 GiB 降到约 1.6 GiB。

**精度：几乎没有损失**。128 步里每一步的最高分 token 都相同，平均 KL 散度 0.0011：两个模型给出的概率分布几乎重合。每通道 INT8 对 Qwen3-0.6B 这样的模型足够精确；第 91 讲说过，真正难量化的是有离群激活的大模型，或者 4 位这样更低的位宽。

**速度：反而慢了**。单请求生成 64 个 token，FP32 用 4.27 s，INT8 用 5.11 s。原因就在 `linear()` 那一行：每次矩阵乘之前，都要把 int8 的矩阵转换成一份临时的 FP32 矩阵。转换本身要读 1 字节、写 4 字节，再由矩阵乘读一遍这 4 字节，比直接读 FP32 的权重还多了一道工序。

量化要变快，前提是**计算时直接读 int8**：在 GPU 上，一个融合的 kernel 把 int8 权重从显存读进片上，在寄存器里换算成 BF16 再做乘加（第 83、91 讲），显存只读了四分之一（相对 FP32）或一半（相对 BF16）的字节，decode 才能跟着快起来。这需要专门写 kernel，第 18 篇看 vLLM 时会碰到（原文写第 17 篇/nano-vllm；本书第 17 篇读 nano-vllm，融合 kernel 主要在 18 篇的 vLLM 部分）。我们这一版拿到的是内存的收益：同样的内存，可以把省下来的约 1.2 GiB 给块池，多放约 360 个块。

> **要点**
>
> 每通道的 INT8 权重量化：每一行一个 scale = 最大绝对值 ÷ 127，矩阵乘时先算 $x\cdot q^{\mathsf{T}}$ 再按列乘 scale。线性层内存降到四分之一，Qwen3-0.6B 的打分几乎不变。但在没有专门 kernel 时，每次计算都要把 int8 转回浮点，速度反而变慢；量化的速度收益要靠“直接读 int8 的 kernel”才能兑现。

## 回顾

v4 新增 quant.py：加载权重后，把每层 7 个线性层量化成 INT8，每个输出通道一个 scale；模型的矩阵乘统一走 `linear()`，量化时先算整数矩阵乘、再按列乘 scale。线性层从 1680 MiB 降到 421 MiB；4 条检查里 3 条仍然逐 token 一致，读同一串 token 时 128 步的最高分 token 全部相同，KL 散度 0.0011。在 CPU 上因为每次都要把 int8 转回浮点，单请求反而慢了约 20%。

到这里，引擎每一步 decode 仍然只为每个请求出一个 token。能不能一步多出几个？下一讲：**投机解码**。

---

来源：[第129讲 权重量化](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/129/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
