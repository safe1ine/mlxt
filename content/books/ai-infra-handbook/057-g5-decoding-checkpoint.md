# g5 · 解码与存档

本讲要解决的问题：温度、Top-k、Top-p 怎么改变生成；训练怎么存档、续训。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

上一讲留下两个毛病。第一，`train.py` 只在最后存一次档，存下的是第 3000 步、验证 loss 5.86 的模型；第 900 步那个验证 loss 4.84 的模型，训练过程中出现过，却没有留下来。第二，生成一直是贪心的：同一个开头，永远得到同一句话，而且这句话常常不太好。

g5 解决这两件事。存档这边：验证 loss 创新低时存一份，训练可以从存档接着跑；顺便把 dropout 从 0.1 加到 0.2，看能不能推迟过拟合。解码这边：加上温度、Top-k、Top-p 三种控制随机性的办法（原理在第 73 讲），在我们自己训练的模型上看它们的实际效果。

![minigpt 的结构](assets/figures/057-0.png)

## checkpoint.py：存什么

**代码走读：`minigpt/g5/checkpoint.py`**

```python
"""存档和读档（第 57 讲）。

存档里放三样东西：模型配置、模型参数、优化器状态。只想用模型生成，前两样就够；
要接着训练，最好带上优化器状态（AdamW 给每个参数记了两份滑动平均，丢了它就要从 0 重新攒）。
"""
import torch

from model import GPT, GPTConfig

def save(path, model, opt=None, **extra):
    torch.save({"config": model.c.__dict__, "model": model.state_dict(),
                "optimizer": opt.state_dict() if opt is not None else None, **extra}, path)

def load(path, device="cpu"):
    ck = torch.load(path, map_location=device)     # map_location：在 GPU 上存的，也能读到 CPU 上
    model = GPT(GPTConfig(**ck["config"])).to(device)
    model.load_state_dict(ck["model"])
    return model, ck
```

**代码步骤**

1. **三样东西放进一个字典**（第 11–13 行）

   模型配置（重建同样形状的模型要用）、模型参数（`state_dict`，一个“名字 → 张量”的字典）、优化器状态，外加调用者想存的任何东西：这里会存步数、已看的 token 数和训练日志。

   为什么要存配置？只存参数的话，读档时得先知道 d、H、L 是多少，才能建出形状对得上的模型。把配置和参数放在一起，存档就是自描述的。

2. **读档**（第 16–20 行）

   `map_location` 指定把张量读到哪个设备：在 GPU 上存的存档，在一台没有 GPU 的机器上也能读。按配置建模型，再 `load_state_dict` 把参数装进去。名字或形状对不上会直接报错，这是 PyTorch 帮我们做的检查（第 58 讲 gpt2.py 里的 `put` 做的是同样的事）。

优化器状态是什么？AdamW 给每个参数记两个数：梯度的滑动平均（动量）和梯度平方的滑动平均（第 19 讲）。530 万个参数，就是 1060 万个额外的数，所以存档里优化器状态是模型参数的两倍大。只用模型生成，不需要它；要接着训练，最好带上，后面会实测不带会怎样。

## train.py：存最好的、能续训

*图 57-2 g5 的 train.py 和 g4 的差别：多了 --resume 参数；dropout 默认值从 0.1 改成 0.2；验证 loss 创新低时存 _best.pt；存档改用 checkpoint.save，带上步数、token 数和日志。下面是逐行的差异，`-` 行是 g4 里被删掉的行（行号按 g4 计），`+` 行是 g5 新增的行（行号按 g5 计），其余是两边都有的行。*

```diff
1-"""在讲义语料上预训练（第 56 讲）。
2-用法：python g4/train.py [--steps 3000] [--out g4]
3-每 eval_every 步在训练集、验证集上各估一次 loss，记到 outputs/train_log_<out>.json；训练完存 checkpoints/<out>.pt。"""
1+"""在讲义语料上预训练，加上存档、续训和按验证集挑最好的存档（第 57 讲）。
2+用法：python g5/train.py [--steps 3000] [--resume checkpoints/gpt.pt]
3+每 eval_every 步估一次 loss，记到 outputs/train_log_<out>.json；验证 loss 创新低时存 checkpoints/<out>_best.pt，训练完存 checkpoints/<out>.pt。"""
4 import argparse
5 import json
…… 中间 5 行没变 ……
11 import torch.nn.functional as F
12 
13+import checkpoint
14 from data import load_corpus, make_loader
15 from generate import generate_greedy
…… 中间 46 行没变 ……
62-    ap.add_argument("--dropout", type=float, default=0.1)
62+    ap.add_argument("--dropout", type=float, default=0.2)
63     ap.add_argument("--out", default="gpt")
64+    ap.add_argument("--resume", default=None, help="从这个存档接着训练")
65     a = ap.parse_args()
…… 中间 7 行没变 ……
74     val_loader = make_loader(val_ids, c.T_max, c.T_max, a.batch, shuffle=False)
75 
76+    os.makedirs(os.path.join(ROOT, "checkpoints"), exist_ok=True)
77     model = GPT(c).to(device)
78     opt = torch.optim.AdamW(model.parameters(), lr=a.lr, weight_decay=0.1)
79+    log, step, seen = [], 0, 0
80+    if a.resume:                                              # 续训：参数、优化器状态、步数、日志都接上
81+        model, ck = checkpoint.load(os.path.join(ROOT, a.resume), device)
82+        opt = torch.optim.AdamW(model.parameters(), lr=a.lr, weight_decay=0.1)
83+        opt.load_state_dict(ck["optimizer"])
84+        log, step, seen = ck["log"], ck["step"], ck["seen"]
85+        print(f"从 {a.resume} 接着训练：已经训练了 {step} 步")
86     print(f"设备 {device}，参数 {sum(p.numel() for p in model.parameters()):,}；"
87           f"训练集每轮 {len(train_loader)} 个 batch，每个 batch {a.batch} × {c.T_max} = {a.batch * c.T_max:,} 个 token")
88 
89     prompt = torch.tensor([tok.encode("KV Cache")], device=device)
90+    best, t0 = min((r["val"] for r in log), default=float("inf")), time.time()
80-    log, step, seen, t0 = [], 0, 0, time.time()
91     while step < a.steps:
92         for x, y in train_loader:
…… 中间 15 行没变 ……
108                 log.append({"step": step, "tokens": seen, "train": round(tr, 4), "val": round(va, 4),
109                             "lr": opt.param_groups[0]["lr"]})
110+                if va < best:                                 # 验证 loss 创新低：存一份“最好的”
111+                    best = va
112+                    checkpoint.save(os.path.join(ROOT, "checkpoints", f"{a.out}_best.pt"), model, opt,
113+                                    step=step, seen=seen, log=log)
114                 print(f"step {step:>5}  已看 {seen / 1e6:5.2f} M token  训练 loss {tr:.3f}  验证 loss {va:.3f}"
115                       f"  ({time.time() - t0:.0f} s)")
…… 中间 3 行没变 ……
119                     model.train()
120                     print("    样例：" + s.replace("\n", " "))
107-    os.makedirs(os.path.join(ROOT, "checkpoints"), exist_ok=True)
108-    torch.save({"config": c.__dict__, "model": model.state_dict(), "optimizer": opt.state_dict(), "step": step},
109-               os.path.join(ROOT, "checkpoints", f"{a.out}.pt"))
121+    checkpoint.save(os.path.join(ROOT, "checkpoints", f"{a.out}.pt"), model, opt, step=step, seen=seen, log=log)
122     json.dump(log, open(os.path.join(ROOT, "outputs", f"train_log_{a.out}.json"), "w"), indent=0)
123     best = min(log, key=lambda r: r["val"])
…… 中间 6 行没变 ……
```

改动有四处。

**验证 loss 创新低时存档**。每 100 步估一次验证 loss，比之前所有的都低，就存一份 `gpt_best.pt`。训练结束时，我们手里有两份：最后一步的 `gpt.pt`，和验证 loss 最低的 `gpt_best.pt`。这就是常说的**早停**（early stopping）的思路：不必真的停下训练，只要留住最好的那一份。

**续训**。`--resume` 读回存档里的参数、优化器状态、步数和日志，从那一步接着跑。学习率按步数算，所以续训后学习率曲线也是接着走的。训练跑到一半机器重启、或者想再多训几百步，都用得上。

**存档里带上日志**。续训之后，日志是接起来的一整条，曲线不会断。

**dropout 的默认值从 0.1 改成 0.2**。改的是模型配置，下一节看它有没有把过拟合推迟。

## 加大 dropout 再训一次

*图 57-3 静态截图，只展示 g5（dropout 0.2）这一组曲线：验证 loss 最低 4.876（第 900 步），最后 5.250。g4（dropout 0.1）的数见上一讲。最好的存档存在 checkpoints/`gpt_best.pt`。*

```text
设备 mps，参数 5,319,168；训练集每轮 147 个 batch，每个 batch 16 × 256 = 4,096 个 token
step     1  已看  0.00 M token  训练 loss 8.454  验证 loss 8.447  (3 s)
step   100  已看  0.41 M token  训练 loss 5.654  验证 loss 6.166  (22 s)
step   200  已看  0.82 M token  训练 loss 5.189  验证 loss 5.776  (41 s)
step   300  已看  1.23 M token  训练 loss 4.817  验证 loss 5.393  (61 s)
step   400  已看  1.64 M token  训练 loss 4.548  验证 loss 5.168  (81 s)
step   500  已看  2.05 M token  训练 loss 4.273  验证 loss 5.037  (101 s)
step   600  已看  2.46 M token  训练 loss 4.004  验证 loss 4.927  (120 s)
step   700  已看  2.87 M token  训练 loss 3.800  验证 loss 4.921  (139 s)
step   800  已看  3.28 M token  训练 loss 3.633  验证 loss 4.907  (159 s)
step   900  已看  3.69 M token  训练 loss 3.432  验证 loss 4.876  (179 s)
step  1000  已看  4.10 M token  训练 loss 3.291  验证 loss 4.895  (198 s)
    样例：KV Cache Cache 是 1000000000000000000000000
step  1100  已看  4.51 M token  训练 loss 3.134  验证 loss 4.889  (218 s)
step  1200  已看  4.92 M token  训练 loss 2.989  验证 loss 4.914  (238 s)
step  1300  已看  5.32 M token  训练 loss 2.871  验证 loss 4.897  (258 s)
step  1400  已看  5.73 M token  训练 loss 2.713  验证 loss 4.939  (278 s)
step  1500  已看  6.14 M token  训练 loss 2.598  验证 loss 4.966  (298 s)
step  1600  已看  6.55 M token  训练 loss 2.479  验证 loss 4.983  (318 s)
step  1700  已看  6.96 M token  训练 loss 2.443  验证 loss 5.006  (336 s)
step  1800  已看  7.37 M token  训练 loss 2.357  验证 loss 5.043  (355 s)
step  1900  已看  7.78 M token  训练 loss 2.255  验证 loss 5.067  (373 s)
step  2000  已看  8.19 M token  训练 loss 2.201  验证 loss 5.082  (392 s)
    样例：KV Cache 的 KV Cache 大小，读回来就够了。 KV Cache 能同时服务多少个请求。第 71 讲
step  2100  已看  8.60 M token  训练 loss 2.144  验证 loss 5.132  (411 s)
step  2200  已看  9.01 M token  训练 loss 2.092  验证 loss 5.135  (430 s)
step  2300  已看  9.42 M token  训练 loss 2.036  验证 loss 5.149  (451 s)
step  2400  已看  9.83 M token  训练 loss 2.001  验证 loss 5.177  (471 s)
step  2500  已看 10.24 M token  训练 loss 1.974  验证 loss 5.181  (491 s)
step  2600  已看 10.65 M token  训练 loss 1.921  验证 loss 5.189  (511 s)
step  2700  已看 11.06 M token  训练 loss 1.918  验证 loss 5.219  (531 s)
step  2800  已看 11.47 M token  训练 loss 1.900  验证 loss 5.216  (550 s)
step  2900  已看 11.88 M token  训练 loss 1.857  验证 loss 5.237  (569 s)
step  3000  已看 12.29 M token  训练 loss 1.861  验证 loss 5.250  (587 s)
    样例：KV Cache Cache 是 128 KiB，能放约 1.8 GiB，能放约 12 GiB，8
用时 587 s。验证 loss 最低 4.876（第 900 步），最后 5.250；存到 checkpoints/gpt.pt
```

![训练集和验证集上的 loss](assets/figures/057-1.png)

结果有点出乎意料。dropout 加大之后：

- 过拟合确实慢了：第 3000 步的训练 loss 是 1.86（g4 是 1.00），验证 loss 是 5.25（g4 是 5.86）。
- 可验证 loss 的**最低点**几乎没变，甚至略差：还是在第 900 步，4.876，g4 是 4.843。

也就是说，dropout 把“背原文”的速度拖慢了，却没让模型多学到一点“规律”。原因还是上一讲那笔账：数据只有计算最优的三百五十分之一，第 900 步时模型已经把训练集看了 12 遍，能从这 30 万个 token 里学到的东西差不多都学到了。正则化能决定模型“背得多快”，决定不了“能学到多少”。真想让验证 loss 更低，只能加数据。

所以这一讲之后，我们用的都是 `gpt_best.pt`：第 900 步、验证 loss 4.876 的那一份。

## generate.py：温度、Top-k、Top-p

第 73 讲讲过这几种解码方式的原理。这里看代码：

**代码走读：`minigpt/g5/generate.py`**

```python
def filter_logits(logits, temperature=1.0, top_k=None, top_p=None):
    """logits：[B, V]。返回处理过的 logits，被去掉的候选设成 −∞。"""
    logits = logits / temperature                # 温度 < 1 拉大差距，> 1 抹平差距
    if top_k is not None:
        kth = torch.topk(logits, top_k, dim=-1).values[:, -1:]          # 第 k 大的分数
        logits = logits.masked_fill(logits < kth, float("-inf"))
    if top_p is not None:
        srt, order = torch.sort(logits, descending=True, dim=-1)
        cum = torch.softmax(srt, dim=-1).cumsum(dim=-1)
        drop = cum - torch.softmax(srt, dim=-1) >= top_p                # 前面的累计概率已经够 p 了
        srt = srt.masked_fill(drop, float("-inf"))
        logits = torch.full_like(logits, float("-inf")).scatter(-1, order, srt)   # 按原来的顺序放回去
    return logits

@torch.no_grad()
def generate(model, idx, max_new: int, temperature=1.0, top_k=None, top_p=None, eos=None, seed=None):
    g = torch.Generator(device=idx.device).manual_seed(seed) if seed is not None else None
    for _ in range(max_new):
        logits = model(idx[:, -model.c.T_max:])[:, -1, :]
        if temperature == 0:                     # 约定：温度 0 就是贪心
            nxt = logits.argmax(dim=-1, keepdim=True)
        else:
            probs = torch.softmax(filter_logits(logits, temperature, top_k, top_p), dim=-1)
            nxt = torch.multinomial(probs, 1, generator=g)              # 按概率抽一个
        idx = torch.cat([idx, nxt], dim=1)
        if eos is not None and (nxt == eos).all():                     # 生成了结束符就停
            break
    return idx
```

**代码步骤**

1. **温度**（第 16–18 行）

   打分除以温度 T，再做 softmax。T &lt; 1 把打分之间的差距放大，分布变尖，高分的 token 更容易被选中；T &gt; 1 把差距缩小，分布变平，低分的 token 也有机会。T → 0 就是贪心。

2. **Top-k**（第 19–21 行）

   找出第 k 大的打分，比它小的全部设成 −∞，softmax 后概率为 0。只在打分最高的 k 个里抽。

3. **Top-p**（第 22–28 行）

   把打分从高到低排序，算 softmax 后的累计概率。一个 token 前面所有 token 的累计概率如果已经 ≥ p，它就被去掉。这样留下的是“累计概率刚好凑够 p”的最少几个 token：分布尖的时候只留几个，平的时候留很多。

   `cum − 自己的概率` 是“排在它前面的累计概率”，用它判断，保证第一个 token 永远留着。最后用 `scatter` 按原来的顺序放回去。

4. **生成循环**（第 31–44 行）

   和 g3 的贪心循环一样，只是选 token 的方式换了：温度为 0 时取最大值，否则按处理过的分布用 `torch.multinomial` 抽一个。传了 `seed` 就用固定种子的随机数生成器，同样的参数每次抽出同样的结果，便于对比和写文章。

   新加了 `eos`：生成了结束符就停。后面第 59 讲 g7 的指令微调要靠它：回答说完了，模型会输出 `<|endoftext|>`。

## 在我们的模型上试试

`scripts/sampling_demo.py` 读入 `gpt_best.pt`，在 CPU 上跑（随机数固定，每次结果相同）：

*图 57-5 读入第 900 步的存档：下一个 token 的分布很平；贪心解码陷入了重复；加了随机性之后，句子才像讲义。*

```text
读入 checkpoints/gpt_best.pt：第 900 步的存档，验证 loss 4.876

“生成下一个 token 时，”之后，概率最高的 12 个 token：
  decode:0.032  所以:0.027  所有请求:0.018  再:0.018  TPOT:0.016  这:0.015  第:0.014  注意力:0.014  每步:0.013  每个:0.012  prefill:0.011  模型:0.010
  这 12 个加起来 0.201，剩下 4084 个 token 分掉 0.799
  温度 0.5：最高的概率 0.164，凑够 90% 要 60 个 token
  温度 1.0：最高的概率 0.032，凑够 90% 要 573 个 token
  温度 1.5：最高的概率 0.011，凑够 90% 要 1270 个 token
  Top-k = 10：留下 10 个候选
  Top-p = 0.9：留下 573 个候选

从“KV Cache 的大小”开始各生成 60 个 token（随机的几种都用种子 0）：
【贪心】KV Cache 的大小。 <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> <|endoftext|> 我们把 KV Cache Cache Cache Cache
【温度 0.7 + Top-k 40】KV Cache 的大小，看清楚： 第 1 讲说过 讲清楚：Llama-3-8B 的 个 token。 一张 8 token 在第 2000 亿 个 token，2N 亿，每个 token 10 token
【温度 1.0】KV Cache 的大小，看清楚：不必算一步 30 GiB、按应用，一个 400.056 个请求、平均 2.4 GbE 左右、2.3 ms、decode、2N 里，延迟前面每次差；D decode
【温度 1.5】KV Cache 的大小比较朴素面：不必单字（Sling 返回多段还按上下文便宜万卡的 正是每一块两步、下面的adDecoding 发给专家大模型的参数和计算累加写缓存算出来的几百倍堆相加，存的加权等软烦里常只实验每次快？。Mech
【温度 1.0 + Top-p 0.9】KV Cache 的大小，看清楚：为什么单字（30 讲），还需要一个用户看到第一个 KV Cache Cache。下面的平均参数都是 头 Cache 的空间，耗时也随长度线性增长。MoE 的 等分块 All-to-Reduce（All 份）

只存参数：20.6 MiB；参数 + 优化器状态：61.2 MiB（AdamW 给每个参数存两份滑动平均）
重新读一遍存档，同一句话的 logits 完全一样：True
```

**下一个 token 的分布非常平。**“生成下一个 token 时，”之后，概率最高的是“decode”，也只有 0.032；前 12 个加起来才 0.201，剩下 80% 的概率分散在其余 4084 个 token 上。温度 1.0 时要 573 个 token 才能凑够 90% 的概率。这和验证 loss 4.876 是一致的：困惑度 $e^{4.876}$ ≈ 131，模型平均相当于在一百多个选项里犹豫。

这些候选本身是有道理的：decode、TPOT、prefill、注意力、每步、所有请求，都是“生成下一个 token 时”后面在讲义里真会出现的词。模型学到了“这里该谈推理”，只是拿不准具体谈什么。下面的截图是这 12 个候选在温度 1、Top-k 和 Top-p 都不限时的静态样子，滑杆不能操作；图中 12 个候选的概率是在这 12 个之间重新归一化后的值，所以比上面打印的 0.032 大——上面的数才是 4096 个 token 上的真实概率。

![我们的模型在“生成下一个 token 时，”之后的前 12 个候选](assets/figures/057-2.png)

**温度**：0.5 时最高的概率从 0.032 涨到 0.164，凑够 90% 只要 60 个 token；1.5 时最高的只剩 0.011，要 1270 个。**Top-k = 10** 不管分布怎样都留 10 个；**Top-p = 0.9** 留下 573 个，因为分布太平了。在一个“拿不准”的模型上，Top-p 几乎不起作用，Top-k 反而是更有力的约束。这和大模型上的经验相反：大模型的分布通常很尖，Top-p 只留几个候选，比固定的 k 更灵活。

**几种解码方式的输出**，都从“KV Cache 的大小”开始：

- **贪心**：“KV Cache 的大小。”然后一连串的 `<|endoftext|>`，最后又回到“KV Cache Cache Cache Cache”。句号之后，模型认为最可能的是“换一篇文章”；换了文章，开头最可能的还是一个分隔符……贪心每一步都选最可能的，一旦进入这种自我强化的循环，就再也出不来。这是第 73 讲说的贪心的典型毛病，在小模型上格外明显。
- **温度 0.7 + Top-k 40**：“看清楚：第 1 讲说过 讲清楚：Llama-3-8B 的 个 token……”句子的碎片都像讲义（“第 1 讲说过”“Llama-3-8B”），连起来没有意思。
- **温度 1.0**：出现了“30 GiB”“2.4 GbE”“2.3 ms”“decode”：讲义里到处是带单位的数字，模型学会了这种“样子”。
- **温度 1.5**：分布被抹平，低概率的 token 大量出现，开始出现“Sling”“adDecoding”这样的拼凑和不成词的组合。
- **温度 1.0 + Top-p 0.9**：“为什么单字（30 讲），还需要一个用户看到第一个 KV Cache……耗时也随长度线性增长。”有几个片段相当像样。

这些结果说明，一个模型生成得好不好，不只看模型本身，**解码方式能把同一个模型变成“复读机”或“胡言乱语”**。实际服务里，温度和 Top-p 通常由调用方设置，推理引擎负责在采样这一步把它们实现对（第 73 讲；miniinfer 只做了贪心）。

> **要点**
>
> 贪心容易陷进重复的循环；温度控制分布的尖平，Top-k 固定留 k 个，Top-p 留下累计概率够 p 的最少几个。模型越拿不准（分布越平），Top-p 留得越多、约束越弱。

## 存档有多大、读回来对不对

演示的最后一段：只存参数是 20.6 MiB（530 万 × 4 字节，加上名字等少量开销）；带上优化器状态是 61.2 MiB，正好约 3 倍，因为 AdamW 给每个参数存了两份滑动平均。重新读一遍存档，同一句话的 logits 逐位相同。

放大到真实模型：一个 70 亿参数的模型，BF16 的参数是 14 GB，训练时的存档还要加上 FP32 的主参数和两份 FP32 的滑动平均（每个参数 12 字节），一共约 100 GB。这就是为什么大模型训练的存档要分片、异步地写，存一次档本身就是个工程问题（ZeRO 把优化器状态分到各卡上，见第 103 讲）。

## 续训：优化器状态丢了会怎样

存档里的优化器状态占了三分之二的空间，真的有必要吗？`scripts/resume_demo.py` 从第 900 步的存档出发，用同样的数据顺序、同样的学习率接着训练 140 步，一次读回 AdamW 的状态，一次新建一个 AdamW：

*图 57-7 从第 900 步接着训练：带不带优化器状态，前 40 步的平均 loss 差约 0.02–0.03，60 步之后基本看不出差别。*

```text
从第 900 步的存档接着训练 140 步，每 20 步的平均训练 loss（含 dropout）：
步数       1–20    21–40    41–60    61–80    81–100  101–120  121–140
带上优化器状态   3.701    3.727    3.738    3.734    3.719    3.692    3.674
新建优化器     3.731    3.749    3.742    3.731    3.717    3.687    3.666
第 1 步的 loss：带状态 3.828，新建 3.828；第 2 步：3.754 vs 3.764
```

结果和很多人的直觉相反：差别很小。第 1 步两者完全一样（3.828，这一步的 loss 是在更新之前算的）；前 20 步新建的优化器平均高 0.03，第 21–40 步高 0.02，第 61 步以后，新建的那一次反而略低 0.002–0.008，这已经在噪声的范围内了。

为什么？Adam 有“偏差修正”：滑动平均从 0 开始时，前几步会除以一个小于 1 的系数把它放大回来，所以新建的优化器从第一步起步长就是合理的，并不会因为“没有记忆”而乱走。它丢掉的只是过去的梯度方向信息，几十步就重新攒回来了。

那为什么还要存？一是**可复现**：带上状态，续训和不中断地训练是同一条轨迹，出了问题能对得上；二是在大模型、大学习率的训练里，前几十步的偏差可能触发 loss 尖峰，代价远比这里大。这个实验能说明的只是：在我们这个小模型上，丢了优化器状态不是灾难。

## 检查

*图 57-8 g5 的检查：对一组 5 个打分，Top-k = 2 留下 2 个；Top-p = 0.8 留下累计概率 0.56、0.77、0.90 的前 3 个。*

```text
检查 g5：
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
全部通过
```

## 容易写错的地方

- **Top-p 的边界**。用“自己加上之后的累计概率 ≥ p 就去掉”，会把刚好凑够 p 的那个 token 也去掉；分布特别尖时（第一个就超过 p），会把所有 token 都去掉，softmax 得到一串 NaN。要用“前面的累计概率”判断。
- **温度为 0 时除以 0**。单独处理成贪心。
- **续训时数据顺序和学习率没接上**。我们的 `--resume` 接上了步数和学习率，但数据加载器从新的一轮开头重新打乱，所以续训和不中断的训练不是逐位相同的。要完全复现，还得存随机数生成器的状态。

## 回顾

g5 新增 `checkpoint.py`（配置 + 参数 + 优化器状态），`train.py` 在验证 loss 创新低时存 `gpt_best.pt`、支持 `--resume` 续训，`generate.py` 加入温度、Top-k、Top-p 和结束符。dropout 加到 0.2，过拟合变慢了（最后的验证 loss 从 5.86 降到 5.25），最低点却没有更低（4.876，仍在第 900 步）。在第 900 步的存档上，下一个 token 的分布很平，贪心解码陷入了分隔符的循环，加上温度和 Top-k、Top-p 之后，生成的句子才像讲义。

到这里，模型只会“接着写”。下一讲先换个角度：同一份代码，能不能装下别人训练好的、大得多的模型？**g6 · 装进 GPT-2 的权重**。

---

来源：[第57讲 g5 · 解码与存档](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/57/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
