# g6 · 装进 GPT-2 的权重

本讲要解决的问题：同一份代码换上公开的权重，怎么确认装对了。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

我们的模型在 30 万个 token 上训练，十分钟就背下了训练集。OpenAI 的 GPT-2 small 是在约 40 GB 的网页文本（WebText）上训练的，参数是我们的 23 倍，训练用的 token 是我们的几万倍。我们没有条件训练它，但它的权重是公开的。

第 55 讲说过，GPT-2 small 的结构和我们的 `GPT` 类相同：V = 50,257、$T_{\mathrm{max}}$ = 1024、d = 768、12 个头、12 层；尺寸之外，还有几处配置和权重存法的差异，下面一一说明。那么，**能不能把它的权重原封不动地装进我们自己写的模型里**？能。这一讲就做这件事，重点是第二个问题：装完之后，怎么确认装对了。

这也是所有推理引擎都要做的事。第五章 miniinfer 的 `weights.py`（第 124 讲）、vLLM 里每个模型文件的 `load_weights`，做的都是同一件事：把别人训练好的权重文件，按名字对应到自己写的模型里。

![minigpt 的结构](assets/figures/058-0.png)

## 名字对上，形状对上

HuggingFace 的 GPT-2 权重是一个“名字 → 张量”的字典，一共 149 个张量。拿我们的模型对照，每个都能找到对应：

| HuggingFace 的名字 | 我们的名字 | 要做什么 |
| --- | --- | --- |
| `wte.weight` [50257, 768] | `tok_emb.weight` | 直接复制 |
| `wpe.weight` [1024, 768] | `pos_emb.weight` | 直接复制 |
| `h.i.ln_1.weight` / `.bias` | `blocks[i].norm1.scale` / `.shift` | 直接复制 |
| `h.i.attn.c_attn.weight` [768, 2304] | `W_q`、`W_k`、`W_v` 的权重 | 按列切成三份，各自转置 |
| `h.i.attn.c_attn.bias` [2304] | `W_q`、`W_k`、`W_v` 的偏置 | 切成三份 |
| `h.i.attn.c_proj.weight` [768, 768] | `out_proj.weight` | 转置 |
| `h.i.mlp.c_fc.weight` [768, 3072] | `ff.net[0].weight` | 转置 |
| `h.i.mlp.c_proj.weight` [3072, 768] | `ff.net[2].weight` | 转置 |
| `ln_f.weight` / `.bias` | `final_norm.scale` / `.shift` | 直接复制 |
| `lm_head.weight` | `out_head.weight` | 就是 `wte`，复制一份 |

有两处存法和我们不同。

**第一，Conv1D 的权重要转置**。GPT-2 最早是用 TensorFlow 写的，它的线性层叫 Conv1D（名字是历史遗留，其实就是线性层），权重存成 [输入, 输出]，计算是 x · W。PyTorch 的 `nn.Linear` 存成 [输出, 输入]，计算是 $x\cdot W^{\mathsf{T}}$。同一个变换，两种存法互为转置。HuggingFace 为了能直接读 OpenAI 原始的权重文件，保留了 Conv1D 的存法。

**第二，q、k、v 拼在一起**。GPT-2 用一个 [768, 2304] 的 `c_attn` 一次算出 q、k、v，2304 = 3 × 768，前 768 列是 q，接着 768 列是 k，最后 768 列是 v。我们的模型是三个分开的线性层，所以要按列切成三份。这和第 54 讲“所有头的投影合成一个矩阵”是同一个道理，只是再往前走了一步：把 q、k、v 三个矩阵也合成一个。vLLM 里叫 `QKVParallelLinear`，也是这样合并的，一次矩阵乘法比三次快。

还有一处配置要打开：GPT-2 的 q、k、v 投影带偏置，所以 `qkv_bias=True`。LayerNorm 的 ε = $10^{-5}$、GELU 用 tanh 近似、方差除以 d，这些第 55 讲写模型时就是照 GPT-2 来的，不用改。

## gpt2.py

**代码走读：`minigpt/g6/gpt2.py`**

```python
"""把 GPT-2 的权重装进我们的 GPT（第 58 讲）。

HuggingFace 的 GPT-2 和我们的结构一样，只是名字不同，还有两处存法不同：
  1. 它的线性层是 Conv1D，权重存成 [输入, 输出]；nn.Linear 是 [输出, 输入]，要转置。
  2. 它把 W_q、W_k、W_v 拼成一个 c_attn，[d, 3d]；要切成三份。
输出层和 token 嵌入共用一份权重（weight tying），文件里只有 wte。
"""
import torch

from model import GPT, GPTConfig

def config_from_hf(hf: dict) -> GPTConfig:
    return GPTConfig(V=hf["vocab_size"], T_max=hf["n_positions"], d=hf["n_embd"], H=hf["n_head"],
                     L=hf["n_layer"], dropout=0.0, qkv_bias=True)

@torch.no_grad()
def load_gpt2(sd: dict, c: GPTConfig) -> GPT:
    """sd：GPT-2 的 state_dict（名字不带 “transformer.” 前缀也行）。"""
    sd = {k.removeprefix("transformer."): v for k, v in sd.items()}
    m = GPT(c).eval()

    def put(param, w, transpose=False):
        w = w.t() if transpose else w
        assert param.shape == w.shape, f"形状对不上：{tuple(param.shape)} vs {tuple(w.shape)}"
        param.copy_(w)

    put(m.tok_emb.weight, sd["wte.weight"])
    put(m.pos_emb.weight, sd["wpe.weight"])
    for i, b in enumerate(m.blocks):
        p = f"h.{i}."
        put(b.norm1.scale, sd[p + "ln_1.weight"]); put(b.norm1.shift, sd[p + "ln_1.bias"])
        qw, kw, vw = sd[p + "attn.c_attn.weight"].split(c.d, dim=1)       # [d, 3d] 按列切成三份
        qb, kb, vb = sd[p + "attn.c_attn.bias"].split(c.d)
        put(b.att.W_q.weight, qw, True); put(b.att.W_q.bias, qb)
        put(b.att.W_k.weight, kw, True); put(b.att.W_k.bias, kb)
        put(b.att.W_v.weight, vw, True); put(b.att.W_v.bias, vb)
        put(b.att.out_proj.weight, sd[p + "attn.c_proj.weight"], True); put(b.att.out_proj.bias, sd[p + "attn.c_proj.bias"])
        put(b.norm2.scale, sd[p + "ln_2.weight"]); put(b.norm2.shift, sd[p + "ln_2.bias"])
        put(b.ff.net[0].weight, sd[p + "mlp.c_fc.weight"], True); put(b.ff.net[0].bias, sd[p + "mlp.c_fc.bias"])
        put(b.ff.net[2].weight, sd[p + "mlp.c_proj.weight"], True); put(b.ff.net[2].bias, sd[p + "mlp.c_proj.bias"])
    put(m.final_norm.scale, sd["ln_f.weight"]); put(m.final_norm.shift, sd["ln_f.bias"])
    put(m.out_head.weight, sd["wte.weight"])          # 共用 token 嵌入
    return m
```

**代码步骤**

1. **从 HuggingFace 的配置换算**（第 13–15 行）

   HuggingFace 的 `config.json` 里，词表叫 `vocab_size`，上下文叫 `n_positions`，隐藏维度叫 `n_embd`，头数、层数是 `n_head`、`n_layer`。换成我们的名字，打开 q/k/v 偏置；dropout 设成 0，因为只用来推理。

2. **一个带检查的复制函数**（第 18–27 行）

   先建一个同尺寸的空模型，权重是随机的；然后一个个覆盖掉。

   `put` 做三件事：需要的话转置；检查形状一致，不一致就报错并打印两边的形状；用 `copy_` 原地复制。原地复制保证参数还是模型里原来那个张量对象，优化器、设备都不受影响。

   名字去掉 `transformer.` 前缀：HuggingFace 的 `GPT2LMHeadModel` 存的名字带这个前缀，OpenAI 原始格式转来的文件有的不带，两种都能读。

3. **嵌入：直接复制**（第 29–32 行）

   `nn.Embedding` 的权重本来就是 [词表, d]，和 `wte` 的存法一样，不用转置。

4. **注意力：切开、转置**（第 33–38 行）

   `split(c.d, dim=1)` 把 [768, 2304] 按列切成三个 [768, 768]，依次是 q、k、v。每个都是 Conv1D 的存法 [输入, 输出]，转置后装进 `nn.Linear`。偏置是一维的 [2304]，切成三段，不用转置。

   切的方向很重要：`c_attn.weight` 是 [768, 2304]，按行切（`split(768, dim=0)`）只会返回一个张量，解包时立刻报错；换成 `chunk(3, dim=0)` 会得到三个 [256, 2304]，转置成 [2304, 256] 后在 `put` 的形状检查处报错。必须按列（`dim=1`）切成三个 [768, 768]。

5. **其余的线性层：转置**（第 39–42 行）

   `c_proj`、`c_fc`、`mlp.c_proj` 都要转置。注意 `c_fc` 是 [768, 3072]，我们的是 [3072, 768]，忘了转置会被形状检查拦下来；但 `attn.c_proj` 是 768 × 768 的方阵，转不转置形状都对，检查拦不住。下面会专门试一下这种错误。

6. **最后的 LayerNorm 和输出层**（第 43–45 行）

   GPT-2 的输出层和 token 嵌入共用一份权重，文件里只有 `wte`。我们的模型输出层是单独的参数，就把 `wte` 复制一份进去。这样做多占一份 50257 × 768 的内存（FP32 约 147 MiB）；想省的话，可以写 `m.out_head.weight = m.tok_emb.weight`，让两者指向同一个张量。

## 不联网，怎么确认装对了

最直接的验证是：同一份权重，同一串输入，我们的模型和 HuggingFace 的 `GPT2LMHeadModel` 算出的 logits 应该一样。

但这需要先下载 GPT-2 的权重（约 550 MB）。其实不必：**要验证的是“结构和名字的对应关系”，不是权重本身**。transformers 可以按 GPT-2 small 的配置建一个随机初始化的模型，它的权重名字、形状、存法和真正的 GPT-2 完全一样，只是数值是随机的。用它的权重装进我们的模型，两边 logits 一致，就说明 `gpt2.py` 的每一个对应都是对的；换成真正的权重，还是同一套对应。

*图 58-2 和 transformers 的 GPT-2 small 逐位比较：2 条 × 64 个 token、每个位置 50,257 个打分，最大差 $5\times 10^{-6}$，每个位置选出的 token 都一样。故意不转置一个方阵，形状照样对，结果全错。*

```text
HuggingFace GPT-2 small（随机初始化）：149 个张量，124,439,808 个参数
  transformer.wte.weight                 (50257, 768)
  transformer.h.0.attn.c_attn.weight     (768, 2304)
  transformer.h.0.attn.c_proj.weight     (768, 768)
  transformer.h.0.mlp.c_fc.weight        (768, 3072)
  lm_head.weight                         (50257, 768)
  lm_head 和 wte 是同一个张量： True
装进我们的 GPT：163,037,184 个参数（输出层单独存了一份）

2 条 × 64 个随机 token：logits (2, 64, 50257)
  最大绝对误差 5.01e-06，每个位置的 argmax 都一样：True

故意不转置 out_proj：形状照样对得上、不报错，但 logits 最大误差 3.29e+00，argmax 一样的比例 0%
```

**149 个张量、1.24 亿个参数**：这就是“GPT-2 124M”。`lm_head` 和 `wte` 的 `data_ptr` 相同，是同一块内存，印证了共用权重。装进我们的模型是 1.63 亿个参数，多出来的 3860 万就是复制出来的那份输出层，和第 55 讲算的一致。

**最大绝对误差 $5\times 10^{-6}$**。为什么不是 0？两边的数学一样，但运算的顺序不完全一样：Conv1D 用 `addmm` 一次算 x · W + b，我们的 `nn.Linear` 走的是另一条路径；softmax、LayerNorm 的实现细节也不同。浮点数加法不满足结合律，加的顺序不同，最后一位就会有差别（第 10 讲）。12 层算下来，差别累积到 $10^{-6}$ 量级，相对于几十量级的打分，是第 7 位有效数字的差别。判断标准是 argmax：每个位置选出的 token 都一样，这对生成来说才是重要的。

**故意不转置 `out_proj`**：这个矩阵是 768 × 768，转置前后形状一样，`put` 的形状检查拦不住，程序正常跑完。可 logits 的最大误差变成了 3.29，128 个位置里没有一个选对 token。这是装权重最危险的一类错误：**不报错，只是结果不对**。形状检查只能抓住一部分错误，最后一定要和参考实现逐位比对。第五章 miniinfer 每一版都和 HuggingFace 逐 token 比对，也是这个原因（第 123 讲）。

> **要点**
>
> 装别人的权重，难点不在复制，而在对应：名字怎么改、哪些要切开、哪些要转置、哪些共用。方阵转置错了不会报错，所以一定要和参考实现比对输出；不需要真的下载权重，同结构的随机权重就能验证对应关系。

## 用真正的权重生成

验证完结构，换上真正的权重就能生成英文了。`scripts/gpt2_generate.py` 用 `huggingface_hub` 下载 `openai-community/gpt2` 的 `model.safetensors`（约 550 MB）和 `tokenizer.json`，装进我们的模型，再用上一讲写的 `generate` 生成：

```bash
.venv/bin/python scripts/gpt2_generate.py "Every effort moves you"
```

注意分词器也要换成 GPT-2 自己的：模型的嵌入表第 i 行，只对它自己的分词器的第 i 个 token 有意义。我们的 4096 词表分词器和它对不上。这里用 tokenizers 库直接读 GPT-2 的 `tokenizer.json`，它是第 21 讲说的字节级 BPE。

本文写作时没有在本机下载、运行这一步，所以这里不贴输出。上面随机权重的比对已经证明，装进去的模型和 transformers 的 GPT-2 逐位一致；换上真正的权重，生成的结果就是 GPT-2 small 本来的水平：语法通顺的英文，内容经常前后不一致。

## 检查

*图 58-3 g6 的检查：一个 2 层、64 维的小号 GPT-2，和 transformers 的 logits 差在 $10^{-7}$ 量级。*

```text
检查 g6：
  通过  g0 分词器：验证集编码再解码，和原文一字不差（49,922 个字符）
  通过  g0 分词器：没见过的字退回字节，也能还原
  通过  g1 数据：y 是 x 往后错一位（第 3 个样本从 12 开始）
  通过  g2 注意力：和 F.scaled_dot_product_attention 一致（最大差 8.9e-08）
  通过  g3 模型：输出形状 [B, T, V]
  通过  g3 模型：改第 10 个 token，前 10 个位置的输出不变（因果）
  通过  g4 训练：未训练时 loss 接近 ln V（相当于在 V 个 token 里瞎猜）（4.47 vs ln 64 = 4.16）
  通过  g4 训练：同一个 batch 训练 50 步，loss 降下来（4.47 → 0.16）
  通过  g5 解码：Top-k = 2 只留 2 个
  通过  g5 解码：Top-p = 0.8 留下累计概率刚好够 0.8 的几个（概率 [0.56, 0.21, 0.13, 0.08, 0.03]）
  通过  g6 GPT-2：和 HuggingFace 的 logits 一致（最大差 1.8e-07）
全部通过
```

检查里用的是一个 2 层、d = 64 的小号 GPT-2，几毫秒就跑完；它覆盖了和 GPT-2 small 完全相同的名字对应关系。

## 容易写错的地方

- **`c_attn` 切错了方向。**`c_attn` 是 [d, 3d]，要按列（`dim=1`）切成三个 [d, d]；按行切在解包或形状检查处就会报错。
- **方阵忘了转置。**`attn.c_proj` 是 d × d，形状检查拦不住，只能靠比对输出。
- **分词器没换**。用自己的分词器编码、喂给 GPT-2 的权重，模型看到的是一串毫无关系的编号，生成的是乱码；这种错误同样不会报错。
- **LayerNorm 的 ε 或 GELU 不一致**。ε 写成 $10^{-6}$、GELU 用了精确版，误差会明显变大，但大多数位置的 argmax 可能还是对的，容易让人以为只是浮点误差。比对时要同时看最大误差和 argmax，误差比 $10^{-5}$ 大很多就要查。

## 回顾

g6 加了 45 行的 `gpt2.py`：把 GPT-2 的 149 个张量改名，`c_attn` 按列切成 q、k、v，Conv1D 的权重转置，`wte` 同时复制进输出层，装进第 55 讲写的 `GPT` 类。和 transformers 的 GPT-2 small 比对，logits 最大差 $5\times 10^{-6}$，每个位置的 argmax 一致；忘了转置一个方阵，程序不报错，结果全错。

到这里，我们有了一个自己训练的、只会写讲义腔调的小模型，也能装进一个见过整个互联网的大一点的模型。但它们都只会“接着写”：给它一个问题，它不会回答，只会顺着问题的语气往下编。怎么让模型学会按指令回答？下一讲：**g7 · 指令微调**。

---

来源：[第58讲 g6 · 装进 GPT-2 的权重](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/58/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
