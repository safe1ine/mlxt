# g2 · 因果多头注意力

本讲要解决的问题：从打分、掩码到多头，一次矩阵乘算完所有头。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

经过上一讲的两次查表，每个位置有了一个 256 维的向量。可这些向量互不相干：位置 34 的“的”不知道它前面是“KV Cache 的大小”还是“模型的参数”。要猜下一个 token，每个位置都得能看到它前面的所有位置，从中挑出有用的信息。这就是注意力做的事。

第 26–28 讲把注意力拆成了三步来讲：自注意力怎么打分、加权（第 26 讲），因果掩码怎么挡住未来（第 27 讲），为什么要多个头（第 28 讲）。这一讲把它们写成一个 PyTorch 模块，`attention.py`，39 行。重点不在公式，公式前面都推过了；重点在**形状**：怎么用几次矩阵乘法，一次算完 batch 里所有样本、所有头、所有位置的注意力。

![minigpt 的结构](assets/figures/054-0.png)

## 先把公式和形状对上

回忆一下单个头的计算（第 26、27 讲）。输入 X 是 T × d，三个投影矩阵把它变成查询、键、值：

$$
Q = XW_q,\quad K = XW_k,\quad V = XW_v
$$

打分是 $QK^{\mathsf{T}}/\sqrt{h_d}$，T × T，第 t 行第 j 列是位置 t 对位置 j 的打分。j &gt; t 的位置是未来，打成 −∞；每行做 softmax 得到权重，再乘 V，得到每个位置的输出。

多头（第 28 讲）就是 H 组独立的 $W_q$、$W_k$、$W_v$，每组的输出维度是 $h_d$ = d / H。我们的模型 d = 256、H = 4，每个头 64 维。H 个头的输出拼起来，又是 d 维，再乘一个 d × d 的矩阵 $W_o$（代码里叫 `out_proj`）把各头的信息混合起来。

直接照这个描述写，会是一个 `for` 循环：对每个头，算一遍 Q、K、V、打分、softmax、加权。能跑，但 GPU 最怕的就是一堆小矩阵乘法（第 62 讲的 Roofline：矩阵越小，算术强度越低）。实际的写法是把循环“压平”到张量的维度里。

**第一步：所有头的投影合成一个矩阵**。H 个头的 $W_q$ 各是 d × $h_d$，并排放在一起正好是 d × d。所以 `W_q` 就是一个 d × d 的线性层，输出的 d 维里，前 64 维是头 0 的 q，接着 64 维是头 1 的 q，依此类推。一次矩阵乘法算出所有头的 q。

**第二步：把 d 维拆开，头这一维提到前面**。输出是 [B, T, d]，`view` 成 [B, T, H, $h_d$]，再交换第 1、2 维变成 [B, H, T, $h_d$]。现在前两维 B、H 可以看成“一共 B·H 个独立的小问题”，每个小问题是一个 T × $h_d$ 的矩阵。

**第三步：批量矩阵乘法**。PyTorch 的 `@` 遇到超过两维的张量，会把最后两维当成矩阵、前面的维度当成批：[B, H, T, $h_d$] @ [B, H, $h_d$, T] = [B, H, T, T]。一条语句，算完 B·H 个打分矩阵。

**第四步：拼回去**。加权求和得到 [B, H, T, $h_d$]，交换回 [B, T, H, $h_d$]，再 `view` 成 [B, T, d]，就是 H 个头的输出拼在一起。

## attention.py

**代码走读：`minigpt/g2/attention.py`**

```python
class MultiHeadAttention(nn.Module):
    def __init__(self, d: int, H: int, T_max: int, dropout: float, qkv_bias: bool = False):
        super().__init__()
        assert d % H == 0, "d 必须能被头数整除"
        self.H, self.hd = H, d // H
        self.W_q = nn.Linear(d, d, bias=qkv_bias)   # 所有头的 W_q 并排放在一个 d × d 矩阵里
        self.W_k = nn.Linear(d, d, bias=qkv_bias)
        self.W_v = nn.Linear(d, d, bias=qkv_bias)
        self.out_proj = nn.Linear(d, d)             # 把各头的结果混合回 d 维
        self.dropout = nn.Dropout(dropout)
        # 上三角（不含对角线）为 True 的位置是“未来”，要屏蔽。register_buffer：跟着模型搬到 GPU，但不是参数
        self.register_buffer("mask", torch.triu(torch.ones(T_max, T_max, dtype=torch.bool), diagonal=1))

    def forward(self, x):
        B, T, d = x.shape
        # [B, T, d] → [B, T, H, hd] → [B, H, T, hd]：把头这一维提到前面，后面的矩阵乘对每个头分别做
        q = self.W_q(x).view(B, T, self.H, self.hd).transpose(1, 2)
        k = self.W_k(x).view(B, T, self.H, self.hd).transpose(1, 2)
        v = self.W_v(x).view(B, T, self.H, self.hd).transpose(1, 2)

        scores = q @ k.transpose(2, 3) / math.sqrt(self.hd)        # [B, H, T, T]
        scores = scores.masked_fill(self.mask[:T, :T], float("-inf"))  # 未来的位置打成 −∞
        w = torch.softmax(scores, dim=-1)                          # −∞ 经过 softmax 变成 0
        w = self.dropout(w)                                        # 训练时随机丢掉一部分注意力

        out = w @ v                                                # [B, H, T, hd]
        out = out.transpose(1, 2).contiguous().view(B, T, d)       # 拼回 [B, T, d]
        return self.out_proj(out)
```

**代码步骤**

1. **头数要整除 d**（第 13–16 行）

   每个头 $h_d$ = d / H 维。d = 256、H = 4 时 $h_d$ = 64。如果 d 不能被 H 整除，拆头的 `view` 就会失败，所以先用 `assert` 挡住。

2. **四个 d × d 的线性层**（第 17–20 行）

   `W_q`、`W_k`、`W_v` 各是一个 d × d 的线性层，里面并排放着 H 个头的投影。GPT-2 给它们加了偏置（`qkv_bias=True`），书里和我们自己训练时不加，第 58 讲装 GPT-2 权重时再打开。

   `out_proj` 带偏置，它把 H 个头拼起来的 d 维混合成新的 d 维。没有它，头 0 的输出永远只在前 64 维，头与头之间没有交流。

3. **掩码是 buffer，不是参数**（第 21–23 行）

   `torch.triu(…, diagonal=1)` 取上三角、不含对角线：第 t 行里 j &gt; t 的位置是 True，表示“未来，要屏蔽”。

   用 `register_buffer` 登记：它会跟着 `model.to("mps")` 一起搬到 GPU，会存进 `state_dict`，但不是参数，优化器不会去更新它。如果写成普通属性 `self.mask = …`，模型搬到 GPU 后掩码还留在 CPU，第 33 行会报设备不一致的错。

   掩码按最长上下文 $T_{\mathrm{max}}$ 建一次，前向时按实际长度 T 切左上角。

4. **投影、拆头、转置**（第 25–30 行）

   三次矩阵乘法得到 [B, T, d] 的 q、k、v，`view` 成 [B, T, H, $h_d$]，`transpose(1, 2)` 成 [B, H, T, $h_d$]。

   `view` 只改“怎么看”这块内存，不搬数据：d 维里本来就是头 0 的 64 维在前，所以直接切成 H 段就对了。`transpose` 也不搬数据，只是改了步长（stride），这一点在第 38 行会用到。

5. **打分、掩码、softmax、dropout**（第 32–35 行）

   `k.transpose(2, 3)` 把 k 变成 [B, H, $h_d$, T]，和 q 相乘得到 [B, H, T, T]，再除以 $\sqrt{h_d}$ = 8（第 26 讲：不除的话 $h_d$ 越大打分越大，softmax 会变得极尖）。

   `masked_fill` 把未来的位置填成 −∞，softmax 后正好是 0，每行剩下的权重仍然和为 1。

   Dropout 加在注意力权重上：训练时随机把 10% 的权重置零（其余放大 1/0.9 倍），让模型不要只依赖某一两个位置。`model.eval()` 之后 dropout 自动关掉。

6. **加权求和，拼回 d 维**（第 37–39 行）

   [B, H, T, T] @ [B, H, T, $h_d$] = [B, H, T, $h_d$]。转置回 [B, T, H, $h_d$] 之后要先 `contiguous()` 再 `view`：转置只改了步长，内存里的顺序还是 [B, H, T, $h_d$]，`view` 要求内存连续，不连续就报错。`contiguous()` 会把数据按新的顺序复制一份。

   最后过 `out_proj`，输出和输入一样是 [B, T, d]。注意力层不改变形状，这让它可以一层一层地叠起来。

## 一步一步看

`scripts/attention_steps.py` 用 4 个 token、d = 4、2 个头的小例子把中间结果全印出来，再和 PyTorch 自带的实现比一比：

*图 54-2 因果多头注意力的中间结果：打分、盖掩码、softmax。和 `F.scaled_dot_product_attention` 的差在 $10^{-8}$ 量级；改第 3 个 token，只有位置 3 的输出变。*

```text
x (1, 4, 4) → q、k、v 拆头后 (1, 2, 4, 2)  （B, H, T, hd）
头 0 的打分 q·kᵀ/√hd：
 tensor([[-0.06,  0.13,  0.30, -0.23],
        [ 0.69,  0.56,  0.06, -0.55],
        [-0.24, -0.09,  0.16,  0.02],
        [-0.03, -0.09, -0.12,  0.13]])
盖上因果掩码：
 tensor([[-0.06,  -inf,  -inf,  -inf],
        [ 0.69,  0.56,  -inf,  -inf],
        [-0.24, -0.09,  0.16,  -inf],
        [-0.03, -0.09, -0.12,  0.13]])
softmax 之后（每行和为 1，右上角全是 0）：
 tensor([[1.00, 0.00, 0.00, 0.00],
        [0.53, 0.47, 0.00, 0.00],
        [0.27, 0.32, 0.41, 0.00],
        [0.25, 0.23, 0.23, 0.29]])
每行的和： tensor([1.00, 1.00, 1.00, 1.00])

和 F.scaled_dot_product_attention 的最大差：2.98e-08
改第 3 个 token 后各位置输出的变化： ['0.00e+00', '0.00e+00', '0.00e+00', '3.18e-01']

d = 256、H = 4 的注意力层：参数 262,400（4 个 256 × 256 矩阵 + out_proj 的 256 个偏置）
掩码 buffer (256, 256)，不算参数：1 个 buffer
输入 (16, 256, 256) → 输出 (16, 256, 256)；注意力权重 [16, 4, 256, 256] 有 4,194,304 个数
```

**拆头之后的形状**是 (1, 2, 4, 2)：1 个样本、2 个头、4 个位置、每头 2 维。

**头 0 的打分**是一个 4 × 4 矩阵。盖上掩码后，右上角全是 −∞；softmax 之后右上角全是 0，每行的和都是 1。第 0 行只有一个非零元素，是 1：位置 0 只能看自己。第 1 行是 0.53、0.47：位置 1 把一半多的注意力给了位置 0。这些权重是随机初始化的模型算出来的，没有意义；训练之后，它们才会变成“这个位置该看哪里”。

**和 PyTorch 对比**：`F.scaled_dot_product_attention(q, k, v, is_causal=True)` 是 PyTorch 自带的注意力，在 GPU 上会自动选 FlashAttention 这类融合实现（第 84 讲）。用同一组 q、k、v，两者的最大差是 $3\times 10^{-8}$，只是浮点数加法顺序不同带来的舍入误差。我们的实现是对的。

**因果性**：把第 3 个 token 的向量改掉，位置 0、1、2 的输出一点没变（差为 0），只有位置 3 变了。这说明掩码起作用了：一个位置的输出只依赖它自己和它前面的位置。这条性质后面还会用到两次：训练时它保证“不偷看答案”，推理时它让 KV Cache 成为可能（第 69 讲：前面位置的 K、V 不会因为后面来了新 token 而改变）。

**真实尺寸**：d = 256、H = 4 的注意力层有 262,400 个参数，就是 $4\times 256^2$ = 262,144，加上 `out_proj` 的 256 个偏置。注意参数量和头数无关：H = 1 还是 H = 8，都是四个 d × d 矩阵，变的只是怎么切。掩码是 buffer，不算参数。

最后一行值得多看一眼：B = 16、T = 256 时，注意力权重是 [16, 4, 256, 256]，419 万个数，FP32 下 16 MiB。这还只是一层；每层的打分、softmax 的结果、dropout 的结果都要为反向传播留着，4 层就是上百 MiB。它和 $T^2$ 成正比，T 翻倍就是 4 倍。这就是为什么 FlashAttention 要想办法不把这个 T × T 矩阵写进显存（第 84 讲）。

> **要点**
>
> 多头注意力不需要循环：所有头的投影合成一个 d × d 矩阵，结果 view 成 [B, H, T, $h_d$]，批量矩阵乘法一次算完所有样本、所有头的打分。参数量 $4d^2$ 与头数无关；注意力权重的大小与 $T^2$ 成正比。

## 检查

*图 54-3 g2 的检查：d = 32、4 个头、16 个位置的随机输入，和 PyTorch 的实现一致。*

```text
检查 g2：
  通过  g0 分词器：验证集编码再解码，和原文一字不差（49,922 个字符）
  通过  g0 分词器：没见过的字退回字节，也能还原
  通过  g1 数据：y 是 x 往后错一位（第 3 个样本从 12 开始）
  通过  g2 注意力：和 F.scaled_dot_product_attention 一致（最大差 8.9e-08）
全部通过
```

## 容易写错的地方

- **拆头时直接 view 成 [B, H, T, $h_d$]**。形状对得上，不报错，但结果是错的：内存里是 [B, T, d] 的顺序，必须先 view 成 [B, T, H, $h_d$] 再转置。直接 view 会把不同位置的数混进同一个头。
- **转置后忘了 contiguous**。会报错，比较好查。用 `reshape` 代替 `view` 也可以，它在需要时会自动复制。
- **掩码方向反了。**`triu(diagonal=1)` 屏蔽的是 j &gt; t。写成 `tril`，模型就只能看未来、看不到过去；训练 loss 会降得出奇地快（它在偷看答案），生成时却一塌糊涂。上面“改第 3 个 token”的检查能抓住这种错。
- **除以 $\sqrt{d}$ 而不是 $\sqrt{h_d}$**。多头时每个头的点积是 $h_d$ 维的，缩放要用 $\sqrt{h_d}$。

## 回顾

g2 用 39 行写出因果多头注意力：四个 d × d 线性层；q、k、v 拆成 [B, H, T, $h_d$]，批量矩阵乘法打分，除以 $\sqrt{h_d}$，用上三角掩码填 −∞，softmax，dropout，乘 v，拼回 [B, T, d]，过 `out_proj`。它和 PyTorch 自带的实现差 $3\times 10^{-8}$，改后面的 token 不影响前面的输出。

注意力让每个位置看到了上下文，但它只是在已有的向量之间做加权平均，自己几乎没有“加工”能力；层数一多，数值还会越来越不稳定。下一讲把它和 LayerNorm、FFN、残差连接组装成 Transformer Block，再叠成一个完整的 GPT：**g3 · 组装 GPT**。

---

来源：[第54讲 g2 · 因果多头注意力](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/54/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
