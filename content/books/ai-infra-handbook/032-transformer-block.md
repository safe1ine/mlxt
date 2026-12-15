# Transformer Block

本讲要解决的问题：这些部件怎么组合成一层。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

第 25 到 31 讲，我们一个一个地造好了 Transformer 的零件：位置编码、自注意力、因果掩码、多头、残差连接、LayerNorm、前馈网络。这一讲把它们组装起来：先拼成**一层**，叫一个 **Transformer Block**（Transformer 块）；再把很多层叠起来，加上入口和出口，就是一个完整的大语言模型。

这一讲没有新的计算，重点是看清结构：数据按什么顺序经过哪些部件，形状怎么变，参数都在哪里。

## 一层由两个子层组成

一个 Transformer Block 由两个**子层**组成，每个子层的模式都一样：“做一件事，加回残差流，归一化”。下面两行依次对应多头注意力（Attn）和前馈网络（FFN），LN 表示 LayerNorm：

$$
\begin{aligned}
  \mathbf{x}&\leftarrow\operatorname{LN}(\mathbf{x}+\operatorname{Attn}(\mathbf{x})) \\
  \mathbf{x}&\leftarrow\operatorname{LN}(\mathbf{x}+\operatorname{FFN}(\mathbf{x}))
\end{aligned}
$$

第一个子层让词与词交换信息（第 26–28 讲），第二个子层让每个词各自加工收集到的信息（第 31 讲）。两个子层都用残差连接（第 29 讲）保证梯度能传回去，都用 LayerNorm（第 30 讲）把数值拉回统一的尺度。这是 2017 年原始 Transformer 的排法，归一化在残差之后，叫 Post-Norm，TinyLM 用的就是它。

一层的输入是 [s, d]，输出也是 [s, d]：注意力和 FFN 都把形状还原了回来。正因为形状不变，一层的输出可以直接作为下一层的输入，**同样结构的层可以一层接一层地叠下去**，叠多少层都行。每一层有自己独立的一套权重，结构相同，参数不共享。

## 入口和出口

把 N 层叠起来之后，前后各加一段：

- **入口**：token 编号查词嵌入表（第 22 讲），加上位置编码（第 25 讲），得到 [s, d] 的初始残差流。
- **出口**：最后一层的输出乘输出层 `lm_head`，变成 [s, V] 的 logits，再过 softmax，得到每个位置下一个词的概率（第 33 讲、第 23 讲）。

完整的数据流是：

编号 → 词嵌入 + 位置编码 → [注意力 → 残差 → LN → FFN → 残差 → LN] × $N$ → `lm_head` → softmax → 下一个词的概率

下面的结构图是原站交互界面的静态截图：每个部件做什么、形状怎么变、有多少参数，以及讲它的是哪一讲，都标在图中。原站上面的按钮可以切换到 Llama-3-8B，看现代大模型的结构有哪些不同。

![Transformer 的结构（静态截图）：绿框内是一层，叠 ×2 层](assets/figures/032-0.png)

图中绿框是一层 Transformer Block（右上角标着 ×2 层，表示 TinyLM 叠了两层），框内从上到下依次是多头自注意力、残差相加、LayerNorm、FFN、残差相加、LayerNorm。

## 数一数参数

TinyLM 小到可以把参数一个个数清楚：

| 部件 | 形状 | 参数 |
| --- | --- | --- |
| 词嵌入 | 6 × 4 | 24 |
| 每层注意力 | $W_q$、$W_k$、$W_v$、$W_o$ 各 4 × 4 | 64 |
| 每层 FFN | $W_1$ 4 × 8，$W_2$ 8 × 4 | 64 |
| 2 层合计 |  | 256 |
| 输出层 | 4 × 6 | 24 |
| 合计 |  | 304 |

位置编码是算出来的，LayerNorm 的 $\gamma$、$\beta$ 在 TinyLM 里固定为 1 和 0，都不算参数。

用同样的方法数 Llama-3-8B，得到 8,030,261,248 个，正是官方公布的“8B”。其中 32 层一共 6,979,584,000 个，嵌入表和输出层各 525,336,576 个。

> **要点**
>
> 一个 Transformer Block = 注意力子层 + FFN 子层，每个子层都带残差和归一化。输入输出形状相同，所以同样的块可以叠很多层；整个模型 = 入口（嵌入 + 位置）+ N 个块 + 出口（`lm_head` + softmax）。

## 现代模型改了什么

切换到 Llama-3-8B 时，结构图有几处变化。它们是第 5 篇（第 36–44 讲）的主题，这里先列出来：

| 部件 | 原始 Transformer（TinyLM） | Llama-3 等现代模型 | 详见 |
| --- | --- | --- | --- |
| 归一化的位置 | 残差相加之后（Post-Norm） | 每个子层之前（Pre-Norm），最后再补一个 | 第 36 讲 |
| 归一化的方式 | LayerNorm | RMSNorm（不减均值） | 第 36 讲 |
| 位置信息 | 正弦编码加到输入上 | RoPE，在注意力里旋转 Q、K | 第 37 讲 |
| FFN | ReLU，两个矩阵 | SwiGLU，三个矩阵 | 第 38 讲 |
| 注意力的 K、V | 每个头一份 | 多个查询头共享一份（GQA） | 第 39 讲 |

Pre-Norm 的写法是：

$$
\begin{aligned}
  \mathbf{x}&\leftarrow\mathbf{x}+\operatorname{Attn}(\operatorname{Norm}(\mathbf{x})) \\
  \mathbf{x}&\leftarrow\mathbf{x}+\operatorname{FFN}(\operatorname{Norm}(\mathbf{x}))
\end{aligned}
$$

残差流本身不再被归一化，只有送进子层的那一份被归一化。这让梯度沿着残差流的“捷径”传得更顺畅，深层网络更好训。代价是残差流的数值不受约束，所以在出口处要补一个最后的归一化。改动虽多，但“两个子层、各带残差、叠 N 层”这个骨架一点没变。

## 用代码复现

下面的代码自带全部数据，不读任何外部文件：用固定种子生成一套与 TinyLM 同构的权重（词表 6、d = 4、2 层、2 个头、FFN 8 维），再用前几讲的零件写出一个 `block` 函数，把两层串起来，并和一个逐站展开的参考实现核对；最后用同一组形状数出 TinyLM 和 Llama-3-8B 各部分的参数。固定种子保证每次运行得到同样的结果；这套权重与第 34 讲演示里的随机权重不同，但形状和计算顺序完全一致。

```python
import numpy as np

# 与 TinyLM 同构的最小模型：词表 6、d = 4、2 层、2 个头（每头 2 维）、FFN 8 维
rng = np.random.default_rng(32)                 # 固定种子：每次运行得到同样的权重
E = rng.normal(0, 0.5, (6, 4))                  # 词嵌入表
layers = []
for _ in range(2):
    layers.append({
        "W_q": rng.normal(0, 0.5, (4, 4)), "W_k": rng.normal(0, 0.5, (4, 4)),
        "W_v": rng.normal(0, 0.5, (4, 4)), "W_o": rng.normal(0, 0.5, (4, 4)),
        "W_1": rng.normal(0, 0.5, (4, 8)), "W_2": rng.normal(0, 0.5, (8, 4)),
    })

def sinusoid(n, d):                             # 第 25 讲
    pos, freq = np.arange(n)[:, None], 1 / 10000 ** (np.arange(0, d, 2) / d)
    P = np.zeros((n, d)); P[:, 0::2], P[:, 1::2] = np.sin(pos * freq), np.cos(pos * freq)
    return P

def layer_norm(x, eps=1e-5):                    # 第 30 讲
    mu = x.mean(-1, keepdims=True)
    return (x - mu) / np.sqrt(((x - mu) ** 2).mean(-1, keepdims=True) + eps)

def attention(x, L, n_heads=2):                 # 第 26–28 讲
    Q, K, V = x @ L["W_q"], x @ L["W_k"], x @ L["W_v"]
    s, dh = x.shape[0], x.shape[1] // n_heads
    mask = np.triu(np.full((s, s), -np.inf), 1)
    out = []
    for h in range(n_heads):
        c = slice(h * dh, (h + 1) * dh)
        S = Q[:, c] @ K[:, c].T / np.sqrt(dh) + mask
        A = np.exp(S - S.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
        out.append(A @ V[:, c])
    return np.concatenate(out, 1) @ L["W_o"]

def ffn(x, L):                                  # 第 31 讲
    return np.maximum(0, x @ L["W_1"]) @ L["W_2"]

def block(x, L):                                # 一层：注意力 → 残差 → LN → FFN → 残差 → LN
    x = layer_norm(x + attention(x, L))
    return layer_norm(x + ffn(x, L))

def block_steps(x, L):                          # 同一个 Block 逐站写开，用作核对
    Q, K, V = x @ L["W_q"], x @ L["W_k"], x @ L["W_v"]
    heads = []
    for h in range(2):
        c = slice(2 * h, 2 * h + 2)
        S = Q[:, c] @ K[:, c].T / np.sqrt(2) + np.triu(np.full((x.shape[0], x.shape[0]), -np.inf), 1)
        A = np.exp(S - S.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
        heads.append(A @ V[:, c])
    x1 = layer_norm(x + np.concatenate(heads, 1) @ L["W_o"])     # 残差 + LN
    return layer_norm(x1 + np.maximum(0, x1 @ L["W_1"]) @ L["W_2"])

x = E[[0, 1, 2, 3]] + sinusoid(4, 4)            # 入口：“我 爱 学 AI”的嵌入 + 位置编码
for i, L in enumerate(layers):
    y = block(x, L)
    print(f"第 {i + 1} 层：block 与逐站一致 {np.allclose(y, block_steps(x, L))}，形状 {y.shape}")
    x = y
print("两层之后，第 4 个词：", x[3].round(3))

# 参数清单
def count(d, d_ff, V, n_layers, kv_dim, gated, norm_params, final_norm):
    attn = 2 * d * d + 2 * d * kv_dim
    mlp = (3 if gated else 2) * d * d_ff
    per_layer = attn + mlp + 2 * norm_params
    return {"嵌入": V * d, "每层": per_layer, "全部层": per_layer * n_layers,
            "最后的归一化": norm_params if final_norm else 0, "输出层": d * V}
tiny = count(4, 8, 6, 2, 4, False, 0, False)
llama = count(4096, 14336, 128256, 32, 1024, True, 4096, True)
for name, c in [("TinyLM", tiny), ("Llama-3-8B", llama)]:
    total = c["嵌入"] + c["全部层"] + c["最后的归一化"] + c["输出层"]
    print(name, {k: f"{v:,}" for k, v in c.items()}, f"合计 {total:,}")
```

输出：

```text
第 1 层：block 与逐站一致 True，形状 (4, 4)
第 2 层：block 与逐站一致 True，形状 (4, 4)
两层之后，第 4 个词： [ 1.296 -1.508  0.213 -0.002]
TinyLM {'嵌入': '24', '每层': '128', '全部层': '256', '最后的归一化': '0', '输出层': '24'} 合计 304
Llama-3-8B {'嵌入': '525,336,576', '每层': '218,112,000', '全部层': '6,979,584,000', '最后的归一化': '4,096', '输出层': '525,336,576'} 合计 8,030,261,248
```

前两行：`block` 把两层各串了一遍，结果和逐站展开的参考实现一致，每层的输出都是 4 × 4。中间一行是第二层结束后第 4 个词（“AI”）的向量——权重是随机生成的，这个向量没有语义，只看形状与一致性。后两行是参数清单：TinyLM 合计 304 个；Llama-3-8B 每层 218,112,000 个（注意力、FFN 和两个 RMSNorm），32 层加上嵌入、最后的归一化和输出层，合计 8,030,261,248 个。

## 到了大模型里

**层数和宽度是模型规模的两个旋钮**。Llama-3-8B 是 32 层、宽 4096；Llama-3-70B 是 80 层、宽 8192。把层数记作 $L$、宽度记作 $d$，参数量大致与 $Ld^2$ 成正比，第 35 讲会把它写成公式。

**同样的块，同样的代码**。因为每一层的结构完全一样，推理引擎只需要为“一层”写好高度优化的算子，然后循环 N 次。模型的权重文件也是按层组织的：`layers.0.attention.wq`、`layers.0.feed_forward.w1`……一直到 `layers.31`。

**按层切分到多卡**。层与层之间是串行的，前一层算完才能算后一层。模型太大、一张卡放不下时，一种办法是把前一半的层放在一张卡上、后一半放在另一张卡上，像流水线一样传递，叫流水线并行（第 13 篇）；另一种是把每一层内部的矩阵切开，叫张量并行（第 105 讲）。两种切法都以“一层”为基本单位。

## 容易混淆的地方

1. **“一层”指的是一个 Block**。说 Llama-3-8B 有 32 层，指的是 32 个 Transformer Block。每个 Block 里面有 7 个线性层（第 13 讲）、2 个归一化，所以按线性层数会多得多。
2. **各层的结构相同，权重不同**。32 层不是把同一组权重用 32 遍，而是 32 组各自训练出来的权重。
3. **原始 Transformer 还有“编码器”**。2017 年的论文是为翻译设计的，有一个编码器（读原文，无因果掩码）和一个解码器（写译文）。GPT、Llama 这类语言模型只用了解码器那一半，所以也叫“仅解码器”（decoder-only）结构。

## 回顾

Transformer Block 由两个子层组成：多头注意力负责词与词交换信息，FFN 负责每个词各自加工；每个子层都加回残差流、做归一化。一层的输入输出形状相同，所以可以叠 N 层；再加上入口（词嵌入 + 位置编码）和出口（`lm_head` + softmax），就是完整的语言模型。TinyLM 有 304 个参数，Llama-3-8B 有 8,030,261,248 个，绝大部分在 32 个块里。现代模型在这个骨架上做了几处改动：Pre-Norm、RMSNorm、RoPE、SwiGLU、GQA，留到第 5 篇。

结构图的最后两站，`lm_head` 和 softmax，我们还没有细讲：最后一层那个 4 维（或 4096 维）的向量，是怎么变成词表上每个词的概率的？下一讲：**输出层**。

---

来源：[第32讲 Transformer Block](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/32/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
