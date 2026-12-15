# 从权重文件到第一个 token

本讲要解决的问题：不借助任何框架，自己写出 Qwen3 的前向。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

我们手里有一个 1.5 GB 的文件 `model.safetensors`，和一句提示 “The capital of France is”。这一讲的目标只有一个：**不用 transformers，自己写代码，让这个文件算出下一个词是 “Paris”**，而且接下来生成的 32 个 token 和 HuggingFace 一个不差。

这就是 v0。它很慢（下一讲就会看到慢在哪里），但它是后面所有版本的地基：模型前向写对了，之后的 KV Cache、批处理、分页都只是在“怎么组织调用”上做文章。

![miniinfer 的架构](assets/figures/124-0.png)

## 权重文件里有什么

先打开文件看一眼。safetensors 是一种很简单的格式：文件头是一段 JSON，记录每个张量的名字、形状、数据类型和在文件里的位置，后面是连续存放的原始数据。

*图 124-2 Qwen3-0.6B 的权重：311 个张量，BF16。这里只列出第 0 层和层外的张量，其余 27 层的名字和形状都一样。*

```text
311 个张量，共 752 M 个参数，数据类型 BF16
  lm_head.weight                                [151936, 1024]
  model.embed_tokens.weight                     [151936, 1024]
  model.layers.0.input_layernorm.weight         [1024]
  model.layers.0.mlp.down_proj.weight           [1024, 3072]
  model.layers.0.mlp.gate_proj.weight           [3072, 1024]
  model.layers.0.mlp.up_proj.weight             [3072, 1024]
  model.layers.0.post_attention_layernorm.weight [1024]
  model.layers.0.self_attn.k_norm.weight        [128]
  model.layers.0.self_attn.k_proj.weight        [1024, 1024]
  model.layers.0.self_attn.o_proj.weight        [1024, 2048]
  model.layers.0.self_attn.q_norm.weight        [128]
  model.layers.0.self_attn.q_proj.weight        [2048, 1024]
  model.layers.0.self_attn.v_proj.weight        [1024, 1024]
  model.norm.weight                             [1024]
```

对照第 34 讲的完整前向，每个名字都能对上号：

- `embed_tokens`：嵌入表，[151936, 1024]，每个 token 一行 1024 维（第 22 讲）。
- 每层 4 个注意力投影：`q_proj` 是 [2048, 1024]，`k_proj`、`v_proj` 是 [1024, 1024]，`o_proj` 是 [1024, 2048]。注意 q 的输出是 2048 维 = 16 个头 × 128，而 k、v 只有 1024 维 = 8 个头 × 128：这就是 GQA（第 39 讲），两个查询头共用一组 K、V。还要注意 16 × 128 = 2048 比隐藏维度 1024 大，Qwen3 的头维度不等于 d ÷ 头数。
- `q_norm`、`k_norm`：只有 128 个数。这是 Qwen3 特有的：在 RoPE 之前，对每个头的 q、k 各做一次 RMSNorm，让注意力打分更稳定。
- 每层 3 个 FFN 矩阵：`gate_proj`、`up_proj` 是 [3072, 1024]，`down_proj` 是 [1024, 3072]，这是 SwiGLU（第 38 讲）。
- 两个 RMSNorm 的缩放（各 1024 个数），加上最后的 `model.norm`。
- `lm_head`：输出层，[151936, 1024]。它和嵌入表一模一样（`tie_word_embeddings`），文件里存了两份，所以 752 M 个参数里有 1.56 亿是重复的，模型实际约 6 亿参数，这就是“0.6B”。

PyTorch 的线性层把权重存成 [输出, 输入]，所以 $y=x\cdot W^{\mathsf{T}}$。后面的代码里到处是 `x @ W.T`，就是这个原因。

## config.py 和 weights.py：读进来

层数、头数这些数从 `config.json` 读，代码里不写死任何一个尺寸，换一个同结构的模型（比如 Qwen3-1.7B）也能直接用。

**代码走读：`v0/config.py`**

```python
"""模型配置：从 config.json 读出前向计算需要的几个数。"""
import json
from dataclasses import dataclass

@dataclass
class Config:
    vocab_size: int
    hidden_size: int          # d，每个 token 的向量长度
    intermediate_size: int    # FFN 中间层的宽度
    num_layers: int
    num_heads: int            # 查询头数
    num_kv_heads: int         # KV 头数（GQA：几个查询头共用一组 K、V）
    head_dim: int
    rope_theta: float
    rms_eps: float
    eos_token_id: int

    @staticmethod
    def load(model_dir):
        c = json.load(open(f"{model_dir}/config.json"))
        return Config(
            vocab_size=c["vocab_size"],
            hidden_size=c["hidden_size"],
            intermediate_size=c["intermediate_size"],
            num_layers=c["num_hidden_layers"],
            num_heads=c["num_attention_heads"],
            num_kv_heads=c["num_key_value_heads"],
            head_dim=c["head_dim"],
            rope_theta=c["rope_theta"],
            rms_eps=c["rms_norm_eps"],
            eos_token_id=c["eos_token_id"],
        )
```

**代码步骤**

1. **需要的只有这几个数**（第 6–17 行）

   前向计算只需要 10 个数：词表大小、隐藏维度 d、FFN 宽度、层数、查询头数、KV 头数、头维度、RoPE 的 θ、RMSNorm 的 ε，以及结束符的编号。

   用 `dataclass` 而不是直接用字典，是为了在代码里写 `c.num_kv_heads` 这样有名字的属性，写错名字会立刻报错。

2. **从 config.json 对应过来**（第 19–33 行）

   HuggingFace 的字段名比较长（`num_hidden_layers`），这里换成短一点的名字。Qwen3-0.6B：28 层、d = 1024、16 个查询头、8 个 KV 头、头维度 128、θ = 1,000,000、ε = $10^{-6}$，结束符是 151645（`<|im_end|>`）。

**代码走读：`v0/weights.py`**

```python
"""从 safetensors 文件读出全部权重，按名字放进一个字典。"""
import torch
from safetensors.torch import load_file

def load_weights(model_dir, dtype=torch.float32, device="cpu"):
    raw = load_file(f"{model_dir}/model.safetensors")
    w = {name: t.to(dtype=dtype, device=device) for name, t in raw.items()}
    # Qwen3-0.6B 的输出层和嵌入表是同一份权重（config.json 里 tie_word_embeddings 为 true）。
    # 这个文件里另存了一份一模一样的 lm_head；没有的话，直接用嵌入表
    if "lm_head.weight" not in w:
        w["lm_head.weight"] = w["model.embed_tokens.weight"]
    return w
```

**代码步骤**

1. **读出来，转成需要的精度**（第 6–8 行）

   `safetensors.torch.load_file` 把整个文件读成一个“名字 → 张量”的字典。文件里是 BF16，这里统一转成 FP32：精度和 HuggingFace 的参考答案一致，才能逐 token 比对（第 123 讲）。

   FP32 的权重有 752 M × 4 字节 ≈ 3 GB，16 GB 内存的笔记本放得下。

2. **共用的输出层**（第 9–13 行）

   有的模型文件不单独存 `lm_head`，这时直接让它指向嵌入表：两个名字引用同一个张量，不多占内存。

## model.py：一层一层地算

这是这一讲的主体。整个 Qwen3 的前向只有 59 行，用到的运算只有矩阵乘、逐元素运算、softmax 和查表。左边是代码，右边逐段解释；点步骤或者“下一步”，左边会高亮对应的行。

**代码走读：`v0/model.py`**

```python
"""Qwen3 的前向计算：只用 torch 的基本运算，一层一层写出来。"""
import torch

def rms_norm(x, weight, eps):
    # 每个向量除以自己的均方根，再乘可学习的缩放（第 36 讲）
    var = x.pow(2).mean(-1, keepdim=True)
    return x * torch.rsqrt(var + eps) * weight

def rope(x, pos, theta):
    # x: [T, 头数, head_dim]，pos: [T]。把每个头的向量两两配对，按位置旋转（第 37 讲）
    half = x.shape[-1] // 2
    freq = 1.0 / theta ** (torch.arange(half, dtype=torch.float32, device=x.device) / half)
    angle = pos[:, None].float() * freq[None, :]                 # [T, half]
    cos, sin = angle.cos()[:, None, :], angle.sin()[:, None, :]  # 在“头”这一维上广播
    x1, x2 = x[..., :half].float(), x[..., half:].float()
    out = torch.cat([x1 * cos - x2 * sin, x1 * sin + x2 * cos], dim=-1)
    return out.to(x.dtype)

class Qwen3:
    def __init__(self, cfg, w):
        self.cfg, self.w = cfg, w

    def attention(self, i, x, pos):
        c, w, p = self.cfg, self.w, f"model.layers.{i}.self_attn."
        T = x.shape[0]
        q = (x @ w[p + "q_proj.weight"].T).view(T, c.num_heads, c.head_dim)
        k = (x @ w[p + "k_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        v = (x @ w[p + "v_proj.weight"].T).view(T, c.num_kv_heads, c.head_dim)
        q = rms_norm(q, w[p + "q_norm.weight"], c.rms_eps)        # Qwen3 在 RoPE 之前对 q、k 各做一次 RMSNorm
        k = rms_norm(k, w[p + "k_norm.weight"], c.rms_eps)
        q, k = rope(q, pos, c.rope_theta), rope(k, pos, c.rope_theta)
        rep = c.num_heads // c.num_kv_heads                      # GQA：每组 K、V 给 rep 个查询头用
        k, v = k.repeat_interleave(rep, dim=1), v.repeat_interleave(rep, dim=1)
        scores = torch.einsum("qhd,khd->hqk", q, k) / c.head_dim ** 0.5
        mask = torch.ones(T, T, dtype=torch.bool, device=x.device).tril()   # 因果掩码：只看自己和前面
        scores = scores.masked_fill(~mask, float("-inf"))
        out = torch.einsum("hqk,khd->qhd", scores.softmax(-1), v).reshape(T, -1)
        return out @ w[p + "o_proj.weight"].T

    def mlp(self, i, x):
        w, p = self.w, f"model.layers.{i}.mlp."
        gate, up = x @ w[p + "gate_proj.weight"].T, x @ w[p + "up_proj.weight"].T
        return (torch.nn.functional.silu(gate) * up) @ w[p + "down_proj.weight"].T   # SwiGLU（第 38 讲）

    @torch.no_grad()
    def forward(self, tokens):
        # tokens: [T] 的 token 编号。返回每个位置对下一个 token 的打分 logits: [T, vocab]
        c, w = self.cfg, self.w
        pos = torch.arange(len(tokens), device=tokens.device)
        x = w["model.embed_tokens.weight"][tokens]
        for i in range(c.num_layers):
            p = f"model.layers.{i}."
            x = x + self.attention(i, rms_norm(x, w[p + "input_layernorm.weight"], c.rms_eps), pos)
            x = x + self.mlp(i, rms_norm(x, w[p + "post_attention_layernorm.weight"], c.rms_eps))
        x = rms_norm(x, w["model.norm.weight"], c.rms_eps)
        return x @ w["lm_head.weight"].T
```

**代码步骤**

1. **RMSNorm**（第 5–8 行）

   每个向量除以自己的均方根，再乘一组可学习的缩放（第 36 讲）。`mean(-1, keepdim=True)` 沿最后一维（1024 维）求平均，保留这一维方便广播。

   用 `rsqrt`（平方根的倒数）再相乘，而不是相除，是常见的写法；ε 防止除以零。

2. **RoPE：按位置旋转**（第 11–19 行）

   输入 `x` 是 [T, 头数, 128]。RoPE 把每个头的 128 维分成 64 对，第 j 对按角度 pos × $\theta^{-j/64}$ 旋转（第 37 讲）。

   **最容易写错的地方是“怎么配对”**。Qwen3（和 Llama 一样）把**前一半和后一半**配对：第 j 维和第 j + 64 维是一对，所以这里把 x 切成 `x1 = x[..., :64]`、`x2 = x[..., 64:]`。如果按相邻两维（0 和 1、2 和 3）配对，数学上也是一种 RoPE，但和训练时的不一样，模型会输出乱码。

   角度在 FP32 下计算，`cos`、`sin` 在“头”这一维上广播，所有头用同样的旋转。

3. **注意力：q、k、v 投影**（第 26–31 行）

   `x` 是 [T, 1024]，T 是这一次送进来的 token 数。三次矩阵乘得到 q [T, 2048]、k [T, 1024]、v [T, 1024]，再用 `view` 拆成 [T, 头数, 128]。

   参数 `i` 是层号，`p` 是这一层权重名字的前缀，比如 `model.layers.3.self_attn.`。

4. **q、k 的 RMSNorm，然后 RoPE**（第 32–34 行）

   Qwen3 特有的一步：对每个头的 q、k（128 维）各做一次 RMSNorm，缩放只有 128 个数，所有头共用。顺序很重要：**先归一化，再旋转**。

5. **GQA：把 K、V 复制给多个查询头**（第 35–36 行）

   16 个查询头、8 个 KV 头，每组 K、V 给 2 个查询头用。`repeat_interleave(2, dim=1)` 把 KV 头 0、1、2…… 变成 0、0、1、1、2、2……，正好对上查询头 0、1 用 KV 头 0。

   注意不能用 `repeat`：它会变成 0、1、…、7、0、1、…、7，对应关系就错了。这样复制只是为了代码好懂，K、V 的存储仍然只有 8 个头。

6. **打分、掩码、softmax、加权求和**（第 37–41 行）

   `einsum("qhd,khd->hqk")`：对每个头，每个查询位置和每个键位置做点积，得到 [头数, T, T] 的打分，再除以 $\sqrt{128}$（第 26 讲）。

   因果掩码：下三角为 True，查询位置只能看自己和前面的位置，其余填 −∞，softmax 后权重为 0（第 27 讲）。

   最后用权重对 V 加权求和，拼回 [T, 2048]，乘 `o_proj` 变回 1024 维。

7. **SwiGLU**（第 43–46 行）

   两次投影到 3072 维，一路过 SiLU 当“门”，和另一路逐元素相乘，再投影回 1024 维（第 38 讲）。

8. **整个前向**（第 48–59 行）

   `@torch.no_grad()`：推理不需要梯度，省掉记录计算图的开销。

   位置从 0 开始编号；查嵌入表得到 [T, 1024]；28 层，每层两个子块，都是“先 RMSNorm，再计算，再加回残差”（Pre-Norm，第 36 讲）；最后一次 RMSNorm，乘输出层，得到每个位置对 151,936 个词的打分。

   v0 返回所有 T 个位置的打分，其实只有最后一个位置有用。下一讲会改掉。

> **注意**
>
> 写模型前向时，最容易出错的四个地方：RoPE 的配对方式（前后两半，而不是相邻两维）；GQA 的复制方式（`repeat_interleave`，而不是 `repeat`）；Qwen3 在 RoPE 之前对 q、k 做的 RMSNorm；位置从 0 开始数。这四处任何一处写错，模型都还能输出看似通顺的文字，只有和参考答案逐 token 比对才能发现。

## engine.py：生成循环

有了前向，生成就是一个循环：把当前的全部 token 送进模型，取最后一个位置打分最高的 token，接到后面，再来一遍。

**代码走读：`v0/engine.py`**

```python
"""v0：没有 KV Cache 的生成。每生成一个 token，都把整段序列从头算一遍。"""
import torch
from tokenizers import Tokenizer
from config import Config
from weights import load_weights
from model import Qwen3

class LLM:
    def __init__(self, model_dir, device="cpu", dtype=torch.float32):
        self.cfg = Config.load(model_dir)
        self.tok = Tokenizer.from_file(f"{model_dir}/tokenizer.json")
        self.model = Qwen3(self.cfg, load_weights(model_dir, dtype, device))
        self.device = device

    def generate(self, prompt, max_new_tokens=32):
        ids = self.tok.encode(prompt).ids
        for _ in range(max_new_tokens):
            logits = self.model.forward(torch.tensor(ids, device=self.device))
            nxt = int(logits[-1].argmax())          # 贪心：取最后一个位置打分最高的 token
            ids.append(nxt)
            if nxt == self.cfg.eos_token_id:
                break
        return ids

    def check_generate(self, prompts, max_new_tokens):
        # 给 tests/check.py 用：逐条生成，只返回新生成的 token
        outs = []
        for p in prompts:
            n = len(self.tok.encode(p).ids)
            outs.append(self.generate(p, max_new_tokens)[n:])
        return outs
```

**代码步骤**

1. **把三样东西装起来**（第 10–15 行）

   配置、分词器、模型。分词器用 `tokenizers` 库直接读模型自带的 `tokenizer.json`，和 HuggingFace 用的是同一份规则。

2. **每生成一个 token，整段重算一遍**（第 17–25 行）

   “The capital of France is” 分词后是 5 个 token：`[785, 6722, 315, 9625, 374]`。第一次送进 5 个，取最后一个位置的最高分，得到 “ Paris”（编号 12095），接到后面；第二次送进 6 个……

   这就是问题所在：第 n 次要把 5 + n 个 token 全部重算一遍，而前面 5 + n − 1 个 token 的计算结果，和上一次一模一样。

   遇到结束符就停下。`argmax` 是贪心采样（第 73 讲），为了和参考答案比对，这一篇都用贪心。

3. **给测试用的接口**（第 27–33 行）

   `check_generate` 让 `tests/check.py` 能用同样的方式调用每个版本：给一组提示，返回每条新生成的 token。后面的版本内部实现完全不同，但都提供这个接口。

## 跑起来

*图 124-3 v0 的第一次运行。模型接着写出了 “Paris”，还顺着往下列了几个国家的首都。*

```text
生成 8 个 token：1.56 s，平均每个 195 ms
生成 32 个 token：6.95 s，平均每个 217 ms
'The capital of France is Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
```

模型说对了。再用 `tests/check.py` 和 HuggingFace 逐 token 比一比：

*图 124-4 v0 和 HuggingFace 逐 token 一致。四条提示覆盖英文、代码、中文和数字序列。*

```text
一致：'The capital of France is' → ' Paris. The capital of Italy is Rome. The capital of Spain is Madrid. The capital of China is Beijing. The capital of Japan is Tokyo. The capital'
一致：'def fibonacci(n):' → '\n    if n == 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return fibonacci(n'
一致：'一个推理引擎由哪几部分组成？' → '它如何运作？  请提供一个例子，说明如何使用它来解决一个实际问题。\n答案：  问题：某公司需要为员工'
一致：'1, 2, 3, 4, 5,' → ' 6, 7, 8, 9, 10, 11, 12, 13, 14,'
v0：4/4 条与 HuggingFace 逐 token 一致
```

四条全部一致：我们 59 行的前向，和 transformers 的实现算出了同样的结果。

## 它慢在哪里

上面生成 32 个 token 用了约 7 秒，平均每个 200 多毫秒。看起来每个 token 的耗时差不多，那是因为提示很短。把提示加长到 199 个 token、生成 64 个，每一步的耗时就看得出变化了（这个压测下一讲会完整展示）：第 1 步约 419 ms，第 64 步约 724 ms，64 步一共约 34 秒。

原因就在生成循环里：第 n 步要算 199 + n 个 token 的前向，越往后越长。总计算量大约是 64 × 230 ≈ 15,000 个 token 的前向，而真正“新”的只有 199 + 64 = 263 个。

前面的 token 每一步都在重算，结果却和上一步一样。能不能把算过的东西存下来？第 68、69 讲已经给出了答案：把每层的 K、V 存起来，新 token 只需要和存好的 K、V 做注意力。

## 回顾

v0 用四个文件让 Qwen3-0.6B 跑了起来：config.py 读模型的 10 个尺寸，weights.py 把 311 个张量读进字典，model.py 用 59 行写出完整的前向（RMSNorm、RoPE、q/k 归一化、GQA、因果注意力、SwiGLU、残差），engine.py 用一个循环做贪心生成。和 HuggingFace 比对，4 条提示的 32 个 token 全部一致。

它的毛病是每生成一个 token 都要把整段序列重算一遍：199 个 token 的提示，第 64 步要算 263 个 token，耗时从 419 ms 涨到 724 ms。下一讲：**KV Cache**。

---

来源：[第124讲 从权重文件到第一个 token](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/124/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
