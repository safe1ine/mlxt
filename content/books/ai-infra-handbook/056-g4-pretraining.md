# g4 · 预训练

本讲要解决的问题：在讲义上训练，让模型学会预测下一个 token。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

上一讲组装好的 GPT 会说话了，说的是“底元就是这样最低]推理系统得很原本领亏”。530 万个参数都是随机数，它给 4096 个 token 的打分没有任何规律。

这一讲让它学。要做的事第 2 篇都讲过：定义一个衡量“猜得多准”的数，叫 loss（第 16 讲）；用反向传播算出每个参数该往哪个方向改（第 18 讲）；用优化器沿着这个方向走一小步（第 19 讲）；一个 batch 接一个 batch 地重复（第 20 讲）。区别只在规模：这次是 530 万个参数、30 万个 token，在 GPU 上跑 3000 步。

跑完你会看到一个第 6 篇只用文字讲过的现象：训练集上的 loss 一路降到 1.0，验证集上的 loss 却在第 900 步之后掉头往上走。

![minigpt 的结构](assets/figures/056-0.png)

## loss：正确答案拿到了多少概率

模型在每个位置输出 4096 个打分，softmax 之后是一个概率分布。这个位置的正确答案是 y[t]，模型给它的概率是 p。交叉熵 loss 就是 −ln p（第 16 讲）：

- 模型把握十足，p = 0.9，loss = 0.105；
- 模型完全没把握，在 4096 个 token 里平均地猜，p = 1/4096，loss = ln 4096 = 8.318；
- 模型猜错了方向，p = 0.0001，loss = 9.21。

一个 batch 是 16 × 256 = 4096 个位置，每个位置一个 loss，取平均，就是这一步的 loss。它的指数 $e^{\mathrm{loss}}$ 叫困惑度（perplexity）：loss = 8.318 时困惑度是 4096，意思是“模型的犹豫程度相当于在 4096 个选项里瞎猜”；loss 降到 3，困惑度是 20，相当于在 20 个选项里挑。

所以，**没训练过的模型，loss 应该在 8.3 附近**。如果一开始就远大于它，说明初始化有问题，某些 token 的打分被放得特别大；如果远小于它，多半是数据泄漏了答案（比如掩码写反，模型看得到下一个 token）。这是训练开始时第一个要看的数。

## train.py

**代码走读：`minigpt/g4/train.py`**

```python
def pick_device():
    if torch.cuda.is_available():
        return "cuda"
    if torch.backends.mps.is_available():       # Apple 芯片的 GPU
        return "mps"
    return "cpu"

def loss_batch(model, x, y):
    logits = model(x)                                         # [B, T, V]
    # 交叉熵要的形状是 [N, V] 和 [N]：把 B、T 两维摊平，B·T 个位置各算一个 loss，再取平均
    return F.cross_entropy(logits.flatten(0, 1), y.flatten())

@torch.no_grad()
def estimate_loss(model, loader, device, n_batches):
    model.eval()                                              # 关掉 dropout
    total, n = 0.0, 0
    for i, (x, y) in enumerate(loader):
        if i >= n_batches:
            break
        total += loss_batch(model, x.to(device), y.to(device)).item()
        n += 1
    model.train()
    return total / n

def lr_at(step, total, peak, warmup):
    if step < warmup:                                         # 预热：从 0 线性升到峰值
        return peak * (step + 1) / warmup
    p = (step - warmup) / max(1, total - warmup)              # 余弦退火：从峰值降到峰值的 10%
    return peak * (0.1 + 0.9 * 0.5 * (1 + math.cos(math.pi * p)))
```

**代码步骤**

1. **选设备**（第 20–25 行）

   有 NVIDIA GPU 用 CUDA，Apple 芯片用 MPS，都没有就用 CPU。代码其余部分不关心是哪一种：只要把模型和数据 `.to(device)` 搬过去。

2. **一个 batch 的 loss**（第 28–31 行）

   模型输出 [B, T, V]，目标是 [B, T]。`F.cross_entropy` 要的是 [N, V] 的打分和 [N] 的正确编号，所以把 B、T 两维摊平成 N = B·T = 4096 个位置。它内部先做 log-softmax 再取正确编号那一项的负数，最后对 N 个位置取平均。

   不要自己先 softmax 再取对数：概率很小时 softmax 会下溢成 0，ln 0 是 −∞。`cross_entropy` 直接从打分算 log-softmax，数值上是稳定的。

3. **估一次 loss**（第 34–44 行）

   每次在训练集、验证集上各取 20 个 batch（8 万多个位置）算平均 loss，比单个 batch 的 loss 稳得多。

   两个开关：`model.eval()` 关掉 dropout，否则估出来的 loss 带着随机性，而且偏高；`@torch.no_grad()` 不记录反向传播要用的中间结果。估完切回 `model.train()`。

4. **学习率：先预热，再余弦下降**（第 47–51 行）

   前 100 步从 0 线性升到峰值 $10^{-3}$；之后按余弦曲线降到峰值的 10%。

   为什么要预热？AdamW 用梯度的滑动平均来调步长，最开始几步这些平均值还没攒起来，估得很不准，一上来就用大学习率，参数可能被推到很远的地方。先用小步长走一段，等统计量稳定了再加大。为什么最后要降？训练后期，loss 已经在一个低谷附近，大步长会在谷底来回跳，降低学习率才能走到更深的地方。

**代码走读：`minigpt/g4/train.py`**

```python
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--steps", type=int, default=3000)
    ap.add_argument("--batch", type=int, default=16)
    ap.add_argument("--lr", type=float, default=1e-3)
    ap.add_argument("--warmup", type=int, default=100)
    ap.add_argument("--eval_every", type=int, default=100)
    ap.add_argument("--dropout", type=float, default=0.1)
    ap.add_argument("--out", default="gpt")
    a = ap.parse_args()

    torch.manual_seed(123)
    device = pick_device()
    c = GPTConfig(dropout=a.dropout)
    tok, train_ids, val_ids = load_corpus()
    assert len(tok) == c.V
    # 训练集：窗口一半重叠（stride = T/2），样本多一倍；验证集：不重叠、不打乱
    train_loader = make_loader(train_ids, c.T_max, c.T_max // 2, a.batch, shuffle=True)
    val_loader = make_loader(val_ids, c.T_max, c.T_max, a.batch, shuffle=False)

    model = GPT(c).to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=a.lr, weight_decay=0.1)
    print(f"设备 {device}，参数 {sum(p.numel() for p in model.parameters()):,}；"
          f"训练集每轮 {len(train_loader)} 个 batch，每个 batch {a.batch} × {c.T_max} = {a.batch * c.T_max:,} 个 token")

    prompt = torch.tensor([tok.encode("KV Cache")], device=device)
    log, step, seen, t0 = [], 0, 0, time.time()
    while step < a.steps:
        for x, y in train_loader:
            if step >= a.steps:
                break
            for g in opt.param_groups:
                g["lr"] = lr_at(step, a.steps, a.lr, a.warmup)
            x, y = x.to(device), y.to(device)
            loss = loss_batch(model, x, y)
            opt.zero_grad()
            loss.backward()                                   # 反向传播：算出每个参数的梯度
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)   # 梯度总长度超过 1 就等比缩小
            opt.step()                                        # 按梯度更新参数
            step += 1
            seen += x.numel()
            if step % a.eval_every == 0 or step == 1:
                tr = estimate_loss(model, train_loader, device, 20)
                va = estimate_loss(model, val_loader, device, 20)
                log.append({"step": step, "tokens": seen, "train": round(tr, 4), "val": round(va, 4),
                            "lr": opt.param_groups[0]["lr"]})
                print(f"step {step:>5}  已看 {seen / 1e6:5.2f} M token  训练 loss {tr:.3f}  验证 loss {va:.3f}"
                      f"  ({time.time() - t0:.0f} s)")
                if step % (a.eval_every * 10) == 0:
                    model.eval()
                    s = tok.decode(generate_greedy(model, prompt, 30)[0].tolist())
                    model.train()
                    print("    样例：" + s.replace("\n", " "))
    os.makedirs(os.path.join(ROOT, "checkpoints"), exist_ok=True)
    torch.save({"config": c.__dict__, "model": model.state_dict(), "optimizer": opt.state_dict(), "step": step},
               os.path.join(ROOT, "checkpoints", f"{a.out}.pt"))
    json.dump(log, open(os.path.join(ROOT, "outputs", f"train_log_{a.out}.json"), "w"), indent=0)
    best = min(log, key=lambda r: r["val"])
    print(f"用时 {time.time() - t0:.0f} s。验证 loss 最低 {best['val']:.3f}（第 {best['step']} 步），"
          f"最后 {log[-1]['val']:.3f}；存到 checkpoints/{a.out}.pt")
```

**代码步骤**

1. **超参数**（第 54–63 行）

   3000 步，批大小 16，峰值学习率 $10^{-3}$，预热 100 步，每 100 步估一次 loss，dropout 0.1。这些是小模型上常用的取值，没有仔细调过；读者可以用命令行参数改，比如 `--lr 3e-4`，对比曲线。

2. **数据**（第 65–72 行）

   固定随机种子，同样的命令每次得到同样的结果。训练集按 stride = T/2 开窗口、打乱；验证集按 stride = T、不打乱（第 53 讲）。

3. **AdamW**（第 74–77 行）

   AdamW 是 Adam 加上“权重衰减”（第 19 讲）：每一步除了按梯度更新，还把每个参数往 0 拉一点点（这里是 学习率 × 0.1 × 参数值）。它让参数不要长得太大，是一种防止过拟合的手段。几乎所有大模型的预训练都用 AdamW。

4. **一步训练**（第 81–94 行）

   每一步五件事：设这一步的学习率；算 loss；`zero_grad` 清掉上一步留下的梯度（PyTorch 的梯度是累加的，不清就会叠加）；`backward` 反向传播，530 万个参数各得到一个梯度；`step` 按 AdamW 的规则更新。

   中间还有一步**梯度裁剪**：把所有参数的梯度看成一个 530 万维的向量，长度超过 1 就整体缩小到 1。偶尔某个 batch 的 loss 特别大，梯度会大得离谱，一步就把训练带偏；裁剪不改变方向，只限制步子的大小。

   外层的 `while` 让数据加载器一轮一轮地转：147 个 batch 一轮，3000 步大约 20 轮。

5. **记录和样例**（第 95–106 行）

   每 100 步（以及第 1 步）估一次训练、验证 loss，记进日志；每 1000 步从“KV Cache”开始贪心生成 30 个 token，看看模型说话的样子在怎么变。

6. **存下来**（第 107–113 行）

   训练完把模型配置、参数、优化器状态存进一个文件，日志存成 JSON（下面的曲线就是读的它）。这一版只在最后存一次，下一讲会看到为什么这不够。

## 跑起来

*图 56-2 预训练 3000 步：训练 loss 从 8.45 降到 1.0，验证 loss 在第 900 步达到最低的 4.84，之后回升到 5.86。*

```text
设备 mps，参数 5,319,168；训练集每轮 147 个 batch，每个 batch 16 × 256 = 4,096 个 token
step     1  已看  0.00 M token  训练 loss 8.454  验证 loss 8.447  (2 s)
step   100  已看  0.41 M token  训练 loss 5.615  验证 loss 6.132  (21 s)
step   200  已看  0.82 M token  训练 loss 5.122  验证 loss 5.679  (41 s)
step   300  已看  1.23 M token  训练 loss 4.711  验证 loss 5.291  (60 s)
step   400  已看  1.64 M token  训练 loss 4.395  验证 loss 5.105  (79 s)
step   500  已看  2.05 M token  训练 loss 4.095  验证 loss 4.966  (98 s)
step   600  已看  2.46 M token  训练 loss 3.785  验证 loss 4.868  (118 s)
step   700  已看  2.87 M token  训练 loss 3.540  验证 loss 4.878  (137 s)
step   800  已看  3.28 M token  训练 loss 3.327  验证 loss 4.865  (156 s)
step   900  已看  3.69 M token  训练 loss 3.060  验证 loss 4.843  (175 s)
step  1000  已看  4.10 M token  训练 loss 2.888  验证 loss 4.901  (194 s)
    样例：KV Cache Cache 的空间，decode 时吞吐和 TPOT 几乎不变。 prefill 和 decode 每步只量化权重，decode 每步
step  1100  已看  4.51 M token  训练 loss 2.663  验证 loss 4.924  (214 s)
step  1200  已看  4.92 M token  训练 loss 2.480  验证 loss 4.984  (233 s)
step  1300  已看  5.32 M token  训练 loss 2.316  验证 loss 5.028  (252 s)
step  1400  已看  5.73 M token  训练 loss 2.114  验证 loss 5.120  (272 s)
step  1500  已看  6.14 M token  训练 loss 1.951  验证 loss 5.203  (291 s)
step  1600  已看  6.55 M token  训练 loss 1.798  验证 loss 5.236  (310 s)
step  1700  已看  6.96 M token  训练 loss 1.721  验证 loss 5.309  (328 s)
step  1800  已看  7.37 M token  训练 loss 1.604  验证 loss 5.393  (347 s)
step  1900  已看  7.78 M token  训练 loss 1.479  验证 loss 5.442  (366 s)
step  2000  已看  8.19 M token  训练 loss 1.404  验证 loss 5.485  (384 s)
    样例：KV Cache 也被别人的池子里的池子。 KV Cache 是计算受限的，是“我”，我 推理时的条件下，
step  2100  已看  8.60 M token  训练 loss 1.335  验证 loss 5.565  (403 s)
step  2200  已看  9.01 M token  训练 loss 1.267  验证 loss 5.605  (422 s)
step  2300  已看  9.42 M token  训练 loss 1.205  验证 loss 5.638  (441 s)
step  2400  已看  9.83 M token  训练 loss 1.165  验证 loss 5.704  (459 s)
step  2500  已看 10.24 M token  训练 loss 1.113  验证 loss 5.713  (478 s)
step  2600  已看 10.65 M token  训练 loss 1.070  验证 loss 5.751  (496 s)
step  2700  已看 11.06 M token  训练 loss 1.058  验证 loss 5.778  (514 s)
step  2800  已看 11.47 M token  训练 loss 1.031  验证 loss 5.799  (532 s)
step  2900  已看 11.88 M token  训练 loss 1.003  验证 loss 5.826  (551 s)
step  3000  已看 12.29 M token  训练 loss 0.981  验证 loss 5.857  (569 s)
    样例：KV Cache。 为什么今天的主权重 下面的代码完整行 前两篇到这里，进入不依赖的 KV Cache 默认的 KV
用时 569 s。验证 loss 最低 4.843（第 900 步），最后 5.857；存到 checkpoints/g4.pt
```

先看第 1 步：训练、验证 loss 都是 8.45，比 ln 4096 = 8.318 略高一点。PyTorch 默认的初始化让打分有一些随机的起伏，比“完全平均”稍差，这是正常的。

然后 loss 迅速下降。前 100 步降到 5.6，模型学会了最容易的东西：哪些 token 常见（“的”“，”“。”“ ”）。到第 500 步，训练 loss 4.1、验证 loss 5.0。

下面这张图是完整曲线的静态截图，停在训练结束（第 3000 步）的状态，图里的滑杆不能操作；每个记录点的数在上面那段训练日志里。

![训练集和验证集上的 loss](assets/figures/056-1.png)

几个关键点列在表里：

| 步数 | 训练 loss | 验证 loss |
| --- | --- | --- |
| 1 | 8.454 | 8.447 |
| 500 | 4.095 | 4.966 |
| 900 | 3.060 | 4.843 |
| 1500 | 1.951 | 5.203 |
| 2000 | 1.404 | 5.485 |
| 2500 | 1.113 | 5.713 |
| 3000 | 0.981 | 5.857 |

## 两条线为什么分开

第 900 步之前，两条线一起往下走：模型学到的东西（常用词、句式、哪些词常连在一起）在验证集上一样有用。第 900 步之后，训练 loss 继续下降，从 3.06 一路降到 1.0；验证 loss 却从 4.84 回升到 5.86。

这叫**过拟合**：模型开始背训练集了。训练 loss 1.0 意味着困惑度不到 3，模型几乎能逐字复述训练集里的句子；可验证集是它没见过的讲义，背下来的东西用不上，反而让它对没见过的句子更自信地猜错。验证集是语料的最后 10%，落在第 116 讲到第 129 讲这一段，也就是容量规划、生产部署和手写推理引擎那几讲，话题和训练集（第 1–115 讲，不含第 52–59 讲）也不完全一样，这让两条线的差距又大了一些。

为什么会这样？算一笔账。Chinchilla 论文给出的经验比例是：计算最优的训练，每个参数大约配 20 个 token（Scaling Laws 见第 46 讲）：

```python
N = 5_319_168          # 参数量
D = 302_475            # 训练集 token 数
print(f"计算最优需要约 {20 * N / 1e6:.0f} M 个 token，我们只有 {D / 1e6:.2f} M，差 {20 * N / D:.0f} 倍")
seen = 3000 * 16 * 256
print(f"3000 步一共看了 {seen / 1e6:.1f} M 个 token，相当于把训练集过了 {seen / D:.0f} 遍")
print(f"验证 loss 最低的第 900 步：看了 {900 * 16 * 256 / 1e6:.2f} M 个 token，约 {900 * 16 * 256 / D:.0f} 遍")
```

```text
计算最优需要约 106 M 个 token，我们只有 0.30 M，差 352 倍
3000 步一共看了 12.3 M 个 token，相当于把训练集过了 41 遍
验证 loss 最低的第 900 步：看了 3.69 M 个 token，约 12 遍
```

数据少了三百多倍。大模型预训练通常每个 token 只看一两遍，同一段话看第十几遍时，模型能学到的“规律”早就学完了，剩下的只有“这一段具体写了什么”。

让结论翻转的条件也就清楚了：**要么数据多，要么模型小**。语料扩大几百倍（比如把整个中文维基百科加进来），验证 loss 会和训练 loss 一起降下去很久；或者把模型缩小，它背不下那么多东西，过拟合就来得晚、来得轻。dropout、权重衰减这类正则化也能推迟过拟合，但它们只是让模型“背得慢一点”，不能凭空变出数据。下一讲会把 dropout 加大到 0.2 再跑一次，看看能推迟多少。

## 模型说话的样子

每 1000 步的样例，都是从“KV Cache”开始贪心生成 30 个 token：

- **第 1000 步**：“KV Cache Cache 的空间，decode 时吞吐和 TPOT 几乎不变。prefill 和 decode 每步只量化权重……”
- **第 2000 步**：“KV Cache 也被别人的池子里的池子。KV Cache 是计算受限的，是‘我’……”
- **第 3000 步**：“KV Cache。为什么今天的主权重 下面的代码完整行 前两篇到这里，进入不依赖的 KV Cache 默认的 KV……”

第 1000 步的句子读起来已经很像讲义了：有术语（decode、吞吐、TPOT、prefill），有标点，句子结构完整，只是内容经不起推敲。第 2000、3000 步反而更怪：这时模型已经在背训练集，它把几段不相干的原文片段拼在了一起，到第 3000 步连句子都不成形了。验证 loss 最低的时候，生成的句子往往也最“通顺”，这不是巧合。

> **要点**
>
> 语言模型预训练就是在每个位置上做“下一个 token 是哪个”的分类题，loss 是正确答案概率的负对数，起点约为 ln V。数据远少于参数量的 20 倍时，训练 loss 会一直降，验证 loss 先降后升：模型从学规律变成了背原文。

## 算力用了多少

最后从 Infra 的角度看一眼这次训练。第 35、46 讲说过，训练一个 token 大约要 6N 次浮点运算（前向 2N，反向 4N），N 是参数量：

```python
N, tokens, seconds = 5_319_168, 3000 * 16 * 256, 569
flops = 6 * N * tokens
print(f"6N × token 数 = {flops:.2e} 次浮点运算")
print(f"用了约 {seconds} s，平均 {flops / seconds / 1e12:.2f} TFLOPS")
print(f"M2 的 10 核 GPU 标称 FP32 约 3.6 TFLOPS，利用率约 {flops / seconds / 3.6e12:.0%}")
```

```text
6N × token 数 = 3.92e+14 次浮点运算
用了约 569 s，平均 0.69 TFLOPS
M2 的 10 核 GPU 标称 FP32 约 3.6 TFLOPS，利用率约 19%
```

不到五分之一。原因有好几个：6N 没有算注意力打分本身的运算（T = 256 时约占一成）；每 100 步要停下来估 40 个 batch 的 loss；矩阵太小（256 × 1024 这种尺寸，GPU 的计算单元喂不饱，第 62 讲的 Roofline）；还有 Python 和 PyTorch 每次调用的开销。大模型训练的利用率（MFU）通常在 40%–60%，靠的是大矩阵、算子融合和更少的调度开销，这些正是第三、四章讲的东西。

## 检查

*图 56-4 g4 的检查：一个 V = 64 的小模型，起点 loss 接近 ln 64；在同一个 batch 上训练 50 步，loss 降到起点的一成以下。*

```text
检查 g4：
  通过  g0 分词器：验证集编码再解码，和原文一字不差（49,922 个字符）
  通过  g0 分词器：没见过的字退回字节，也能还原
  通过  g1 数据：y 是 x 往后错一位（第 3 个样本从 12 开始）
  通过  g2 注意力：和 F.scaled_dot_product_attention 一致（最大差 8.9e-08）
  通过  g3 模型：输出形状 [B, T, V]
  通过  g3 模型：改第 10 个 token，前 10 个位置的输出不变（因果）
  通过  g4 训练：未训练时 loss 接近 ln V（相当于在 V 个 token 里瞎猜）（4.47 vs ln 64 = 4.16）
  通过  g4 训练：同一个 batch 训练 50 步，loss 降下来（4.47 → 0.16）
全部通过
```

第二条检查是调试训练代码最有用的一招：**拿一个 batch 反复训练，看 loss 能不能降到接近 0**。一个正常的模型一定能背下一个 batch；如果连这都做不到，问题一定出在代码里（梯度没清零、学习率没生效、目标错位），而不是数据或超参数。

## 容易写错的地方

- **忘了 `zero_grad`**。梯度一步步累加，相当于学习率越来越大，loss 先降后炸。
- **估 loss 时忘了 `eval()`**。dropout 还开着，估出来的 loss 偏高，而且每次不一样，训练、验证两条线的比较也失去意义。
- **验证集混进了训练集**。最常见的形式是先打乱再切分。验证 loss 会和训练 loss 一起降，看不出过拟合。

## 回顾

g4 加了 `train.py`：`loss_batch` 把 [B, T, V] 摊平后算交叉熵；`estimate_loss` 在 eval 模式下取 20 个 batch 的平均；学习率预热 100 步再余弦下降；AdamW 加权重衰减；梯度裁剪到 1。3000 步约 10 分钟，训练 loss 从 8.45 降到 1.0，验证 loss 在第 900 步达到最低 4.84，之后回升到 5.86。数据只有计算最优的三百五十分之一，模型在训练集上过了 41 遍，后面三分之二的训练是在背原文。

问题来了：我们最后存下的是第 3000 步的模型，验证 loss 5.86，而第 900 步那个更好的模型已经找不回来了。训练应该在什么时候存档？另外，到现在为止生成都是贪心的，同一个开头永远是同一句话。下一讲：**g5 · 解码与存档**。

---

来源：[第56讲 g4 · 预训练](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/56/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
