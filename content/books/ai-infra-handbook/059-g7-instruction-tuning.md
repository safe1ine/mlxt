# g7 · 指令微调

本讲要解决的问题：只在回答上算 loss，让模型学会按格式回答问题。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

预训练出来的模型只会做一件事：接着写。给它“用一句话说明‘流水并行’解决什么问题。”，它不会回答，只会猜“这句话后面，讲义里一般接什么”。第 47 讲说过，要让模型学会“按指令回答”，要在预训练之后再做一步**监督微调**（SFT，也叫指令微调）：用一批“指令 → 回答”的样本接着训练。

这一讲是 minigpt 的最后一版 g7。我们用课程目录自己出题，在第 900 步的存档上做指令微调，然后诚实地看它学会了什么、没学会什么。

![minigpt 的结构](assets/figures/059-0.png)

## 数据：用课程目录出题

指令微调要的是成对的数据。我们手边正好有一份：`site/src/data/course.ts` 里每一讲都有“技术点”和“解决什么问题”两栏。每讲出两道题：

- 技术点 → 问题：“用一句话说明‘KV Cache’解决什么问题。” → “怎么避免重复计算历史 token”
- 问题 → 技术点：“哪个技术点回答了：怎么避免重复计算历史 token？” → “KV Cache”

**代码走读：`minigpt/data/make_sft.py`**

```python
HERE = os.path.dirname(os.path.abspath(__file__))
COURSE = os.path.join(HERE, "..", "..", "site", "src", "data", "course.ts")

rows = re.findall(r"^  '(\d+)\|([^|]+)\|([^|]+)\|[^']*',$", open(COURSE, encoding="utf-8").read(), flags=re.M)
items = []
for part, title, q in rows:
    if int(part) >= 15:                     # 第五章是项目讲，“问题”栏写法不同，不收
        continue
    title = re.sub(r"\s*⭐|（选读）", "", title).strip()
    title = re.sub(r"^g\d · ", "", title)
    items.append((title, q.strip()))

random.seed(0)
random.shuffle(items)
data = {"train": [], "test": []}
for k, (title, q) in enumerate(items):
    split = "test" if k % 10 == 0 else "train"
    data[split].append({"instruction": f"用一句话说明“{title}”解决什么问题。", "output": q})
    data[split].append({"instruction": f"哪个技术点回答了：{q.rstrip('？?')}？", "output": title})
json.dump(data, open(os.path.join(HERE, "sft.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(items)} 讲 → 训练 {len(data['train'])} 条，测试 {len(data['test'])} 条")
print("例：", json.dumps(data["train"][0], ensure_ascii=False))
```

**代码步骤**

1. **从课程目录里取两栏**（第 17–24 行）

   正则表达式取出每一行的篇号、技术点、问题。第五章的项目讲（“v0 · 从权重文件到第一个 token”这类）问题栏的写法不同，不收；第 7 篇的讲名去掉 “g0 · ” 这样的前缀。去掉 ⭐ 和“（选读）”标记，剩下 112 讲。

2. **每 10 讲留 1 讲做测试**（第 26–32 行）

   固定种子打乱，每 10 讲里留 1 讲进测试集，**这一讲的两道题都不进训练集**。如果只把一道题放进测试，另一道反着问的题在训练集里，模型等于见过答案。最后训练 200 条，测试 24 条。

*图 59-2 112 讲出 224 道题，200 条训练、24 条测试。*

```text
112 讲 → 训练 200 条，测试 24 条
例： {"instruction": "用一句话说明“路由与负载均衡”解决什么问题。", "output": "请求该发给哪台机器"}
```

两百条很少。真实的 SFT 数据集通常有几万到几十万条，而且题目五花八门（第 47 讲）。我们的题只有两种句式，答案都是课程目录里的短语。这决定了后面的结果：模型能学会的，只能是这两种句式和这 112 讲的对应关系。

## 提示模板，和只在回答上算 loss

每条样本拼成一段文字，用固定的模板标出哪里是指令、哪里是回答，回答后面接结束符：

```text
### 指令：
用一句话说明“路由与负载均衡”解决什么问题。

### 回答：
请求该发给哪台机器<|endoftext|>
```

编码之后是 34 个 token，其中前 28 个是模板和指令，后 6 个是回答和结束符。

训练还是“预测下一个 token”，但有一处不同：**只在回答部分算 loss**。指令是用户给的，模型不需要学会“写出指令”；我们只关心看到指令之后，它能不能写出回答。做法是把 y 里落在指令部分的目标设成 −100，`F.cross_entropy` 遇到 −100 会跳过这个位置。batch 里长短不一的样本要补齐到一样长，补齐的位置同样设成 −100。

回答后面的结束符**要**算 loss：模型得学会“说完了就停”。上一讲给 `generate` 加的 `eos` 参数，就是在这里派上用场。

## sft.py

**代码走读：`minigpt/g7/sft.py`**

```python
IGNORE = -100            # F.cross_entropy 会跳过目标等于 −100 的位置

def prompt_of(instruction: str) -> str:
    return f"### 指令：\n{instruction}\n\n### 回答：\n"

def encode_example(tok, ex):
    """返回整条序列的编号，以及回答从第几个 token 开始。"""
    p = tok.encode(prompt_of(ex["instruction"]))
    a = tok.encode(ex["output"]) + [tok.eot]          # 回答后面接结束符，模型要学会“说完了就停”
    return p + a, len(p)

def collate(batch, pad_id):
    """batch：[(ids, n_prompt), ...]。补齐到同一长度，并做出 x、y。"""
    L = max(len(ids) for ids, _ in batch)
    xs, ys = [], []
    for ids, n_prompt in batch:
        n = len(ids)
        ids = ids + [pad_id] * (L - n)
        x = torch.tensor(ids[:-1])
        y = torch.tensor(ids[1:])                     # y[t] 是第 t+1 个 token
        y[: n_prompt - 1] = IGNORE                    # 目标还落在指令里的位置不算 loss
        y[n - 1 :] = IGNORE                           # 补齐用的位置也不算
        xs.append(x); ys.append(y)
    return torch.stack(xs), torch.stack(ys)
```

**代码步骤**

1. **−100 和模板**（第 17–21 行）

   `IGNORE = −100` 是 PyTorch `cross_entropy` 默认的 `ignore_index`。模板用“### 指令：”“### 回答：”标出两部分，和书里的 Alpaca 格式一样，只是换成了中文。

2. **一条样本**（第 24–28 行）

   指令部分（含模板）和回答部分分别编码再拼起来，记下回答从第几个 token 开始。分开编码是为了让这个边界准确：如果拼成一个字符串再编码，BPE 可能把边界两边的字合并成一个 token。

3. **补齐和屏蔽**（第 31–43 行）

   补齐到 batch 里最长的那条，补的是结束符的编号（补什么都行，反正不算 loss）。x、y 还是错一位。

   两处屏蔽的下标要想清楚：y[t] 是第 t+1 个 token。回答从第 `n_prompt` 个 token 开始，所以 y[0] 到 y[`n_prompt` − 2] 的目标都还在指令里，屏蔽 `y[: n_prompt − 1]`；原始长度是 n，最后一个真实目标是 y[n − 2]，从 y[n − 1] 起都是补齐的，屏蔽 `y[n − 1 :]`。差一位，要么指令的最后一个 token 漏进了 loss，要么回答的第一个 token 被屏蔽了。下面的检查专门测这一点。

**代码走读：`minigpt/g7/sft.py`**

```python
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ckpt", default="checkpoints/gpt_best.pt")
    ap.add_argument("--epochs", type=int, default=20)
    ap.add_argument("--batch", type=int, default=8)
    ap.add_argument("--lr", type=float, default=5e-4)
    a = ap.parse_args()

    torch.manual_seed(123)
    device = pick_device()
    tok = Tokenizer.load(os.path.join(ROOT, "data", "tokenizer.json"))
    data = json.load(open(os.path.join(ROOT, "data", "sft.json"), encoding="utf-8"))
    model, _ = checkpoint.load(os.path.join(ROOT, a.ckpt), device)
    train = [encode_example(tok, ex) for ex in data["train"]]
    print(f"训练 {len(train)} 条，最长 {max(len(i) for i, _ in train)} 个 token；测试 {len(data['test'])} 条")

    def answer(ex):
        ids = torch.tensor([tok.encode(prompt_of(ex["instruction"]))], device=device)
        out = generate(model, ids, 30, temperature=0, eos=tok.eot)[0, ids.shape[1]:].tolist()
        if tok.eot in out:
            out = out[: out.index(tok.eot)]
        return tok.decode(out).strip().replace("\n", " ")

    model.eval()
    before = [answer(ex) for ex in data["test"][:6]]

    opt = torch.optim.AdamW(model.parameters(), lr=a.lr, weight_decay=0.1)
    model.train()
    t0, g = time.time(), torch.Generator().manual_seed(0)
    for ep in range(a.epochs):
        order = torch.randperm(len(train), generator=g).tolist()
        total, n = 0.0, 0
        for i in range(0, len(order), a.batch):
            x, y = collate([train[j] for j in order[i : i + a.batch]], tok.eot)
            x, y = x.to(device), y.to(device)
            loss = F.cross_entropy(model(x).flatten(0, 1), y.flatten(), ignore_index=IGNORE)
            opt.zero_grad(); loss.backward(); opt.step()
            total += loss.item(); n += 1
        print(f"第 {ep + 1} 轮  平均 loss {total / n:.3f}  ({time.time() - t0:.0f} s)")

    model.eval()
    print("\n测试集（这些讲的题都没进训练集），贪心解码：")
    for ex, b in zip(data["test"][:6], before):
        print(f"指令：{ex['instruction']}\n  标准答案：{ex['output']}\n  微调前：{b[:40]}\n  微调后：{answer(ex)}")
    for split in ("train", "test"):
        exs = data[split]
        hit = sum(answer(ex) == ex["output"] for ex in exs)
        print(f"{'训练集' if split == 'train' else '测试集'}：{hit}/{len(exs)} 条和标准答案一字不差")
    print("训练集里的两条：")
    for ex in data["train"][:2]:
        print(f"指令：{ex['instruction']}\n  标准答案：{ex['output']}\n  微调后：{answer(ex)}")
    checkpoint.save(os.path.join(ROOT, "checkpoints", "gpt_sft.pt"), model)
```

**代码步骤**

1. **从预训练的存档出发**（第 46–60 行）

   读入上一讲选出的 `gpt_best.pt`（第 900 步）。微调不改模型结构，只是接着训练。学习率 $5\times 10^{-4}$，批大小 8，20 轮。

2. **怎么“回答”**（第 62–70 行）

   把指令套进模板，贪心生成最多 30 个 token，遇到结束符就停，只取模板之后的部分。微调之前先答一遍测试集的前 6 道，留作对比。

3. **训练循环**（第 72–84 行）

   和预训练的循环几乎一样，只有 loss 那一行多了 `ignore_index`。200 条样本 25 个 batch 一轮，20 轮在 M2 的 GPU 上约 11 秒。

4. **评估**（第 86–97 行）

   打印测试集前 6 道的标准答案、微调前、微调后，再统计训练集、测试集各有多少道题和标准答案一字不差。

## 跑起来

*图 59-3 指令微调 20 轮：loss 从 5.23 降到 0.11。训练集 198/200 答得一字不差，测试集 0/24，但测试集的回答都是格式正确的“另一讲的答案”。*

```text
训练 200 条，最长 51 个 token；测试 24 条
第 1 轮  平均 loss 5.227  (1 s)
第 2 轮  平均 loss 3.617  (1 s)
第 3 轮  平均 loss 2.821  (2 s)
第 4 轮  平均 loss 2.202  (2 s)
第 5 轮  平均 loss 1.735  (3 s)
第 6 轮  平均 loss 1.394  (3 s)
第 7 轮  平均 loss 1.099  (4 s)
第 8 轮  平均 loss 0.893  (4 s)
第 9 轮  平均 loss 0.727  (5 s)
第 10 轮  平均 loss 0.597  (6 s)
第 11 轮  平均 loss 0.445  (6 s)
第 12 轮  平均 loss 0.385  (7 s)
第 13 轮  平均 loss 0.325  (7 s)
第 14 轮  平均 loss 0.302  (8 s)
第 15 轮  平均 loss 0.243  (8 s)
第 16 轮  平均 loss 0.191  (9 s)
第 17 轮  平均 loss 0.168  (9 s)
第 18 轮  平均 loss 0.156  (10 s)
第 19 轮  平均 loss 0.135  (10 s)
第 20 轮  平均 loss 0.112  (11 s)

测试集（这些讲的题都没进训练集），贪心解码：
指令：用一句话说明“流水并行”解决什么问题。
  标准答案：怎么把不同层放到不同卡
  微调前：
  微调后：参数该往哪个方向改、改多少
指令：哪个技术点回答了：怎么把不同层放到不同卡？
  标准答案：流水并行
  微调前：
  微调后：SLO 与 All-Reduce
指令：用一句话说明“并行策略与拓扑映射”解决什么问题。
  标准答案：哪种并行该放在哪一层互联上
  微调前：
  微调后：怎么让模型学会对话和遵循指令
指令：哪个技术点回答了：哪种并行该放在哪一层互联上？
  标准答案：并行策略与拓扑映射
  微调前：
  微调后：超节点上的推理
指令：用一句话说明“三角函数与旋转”解决什么问题。
  标准答案：为位置编码和 RoPE 做准备
  微调前：“我 学 吃 学 AI”，“我 爱 爱 爱 学 爱 学 学 学
  微调后：有没有比注意力更省的结构
指令：哪个技术点回答了：为位置编码和 RoPE 做准备？
  标准答案：三角函数与旋转
  微调前：
  微调后：怎么进一步压缩 KV
训练集：198/200 条和标准答案一字不差
测试集：0/24 条和标准答案一字不差
训练集里的两条：
指令：用一句话说明“路由与负载均衡”解决什么问题。
  标准答案：请求该发给哪台机器
  微调后：请求该发给哪台机器
指令：哪个技术点回答了：请求该发给哪台机器？
  标准答案：路由与负载均衡
  微调后：路由与负载均衡
```

**微调之前**，6 道题有 5 道的回答是空的：模型看到“### 回答：”和换行之后，最可能的下一个 token 就是 `<|endoftext|>`。讲义里没有这种模板，它不知道这是什么，干脆认为“文章结束了”。剩下一道，它接着写出了全站贯穿的例句“我 爱 学 AI”那样的东西。

**loss** 从 5.23 一路降到 0.11。注意它比预训练的 loss 低得多：这里只算回答部分的几个 token，而且 200 条样本反复看了 20 遍。

**训练集 198/200 一字不差**：模型几乎把 200 条全背下来了。

**测试集 0/24**，一道也没答对。可是看具体的回答：

- 问“流水并行”解决什么问题，它答“参数该往哪个方向改、改多少”（这是第 17 讲梯度下降的答案）；
- 问“哪个技术点回答了：怎么把不同层放到不同卡？”，它答“SLO 与 All-Reduce”；
- 问“三角函数与旋转”，它答“有没有比注意力更省的结构”（第 44 讲混合架构与线性注意力的答案）。

格式全对：问“解决什么问题”，答的是一个“怎么……”“有没有……”式的问题；问“哪个技术点”，答的多是一个技术名词（6 道里只有最后一道答成了问题的样子）；说完都停下了。答案本身是训练集里别的讲的答案，或者几个技术名词的拼凑。

这就是指令微调能做和不能做的事。**它教会了模型“这种格式的问题该怎么答”：答什么类型的话、答多长、什么时候停。它没法教会模型不知道的东西**。测试集里那 12 讲的“技术点 ↔ 问题”对应关系，模型从来没见过；预训练时它读过这些讲的正文，但一个 530 万参数、在 30 万个 token 上训练的模型，没有能力从正文里归纳出“这一讲在解决什么问题”。它能做的，只有从背下来的 200 个答案里挑一个看起来合适的。

> **要点**
>
> 指令微调和预训练用同一个训练循环，区别在数据和 loss 的位置：指令部分的目标设成 −100，只在回答和结束符上算 loss。它教会的是格式和“什么时候停”；知识还得来自预训练。

大模型的 SFT 之所以能“举一反三”，是因为预训练已经让模型知道了大量的事实和推理方式，SFT 只是教它用问答的形式把这些说出来。公开的研究里（例如 LIMA），约一千条精选的指令数据就能让一个强的基座模型学会对话，原因正在于此：要学的主要是格式。反过来，基座模型不知道的，SFT 的数据再多也只能让它背下来。

如果想在我们的设置下让测试集答对，可以试两个方向：让测试集的题在训练集里有“近亲”（比如同一讲换一种问法），或者换一个更强的基座模型，比如上一讲装进来的 GPT-2（它不懂中文，题目要换成英文）。还有一种更省的微调方式是 LoRA（第 50 讲）：冻结原来的参数，只训练每层旁边加的两个小矩阵，在只有 200 条数据时还能减少背题。这些留给读者去试。

## 检查

*图 59-4 g7 的检查，也是整个 minigpt 的检查：从分词器到指令微调，每一版的性质都还成立。*

```text
检查 g7：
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
  通过  g7 微调：只有回答部分算 loss，补齐的位置不算（[[-100, -100, 4, 5], [-100, 3, -100, -100]]）
全部通过
```

最后一条测的是屏蔽的下标：一条 5 个 token、指令占 3 个的样本，y 应该是 [−100, −100, 4, 5]，第 4、5 个 token 算 loss；一条 3 个 token、指令占 2 个的样本补齐到 5，y 是 [−100, 3, −100, −100]。

## 容易写错的地方

- **屏蔽差一位**。见上面的推导。不报错，只是 loss 算在了错的位置上。
- **回答后面没接结束符**。模型学不会停，回答完会接着编下去，直到长度上限。
- **测试题和训练题来自同一讲**。同一讲正着问、反着问各一道，分在两边，测试集的成绩会虚高。
- **学习率照搬预训练**。在小数据上用 $10^{-3}$ 训练，20 轮后训练集全对（我们试过：200/200），但参数离预训练的权重更远，模型原来“接着写讲义”的能力可能退化得更多（这一点我们没有测）。微调的学习率通常比预训练小。

## 回顾：minigpt 的全部

g7 用课程目录出了 224 道题（200 训练、24 测试，同一讲的题不跨集合），套进“### 指令 / ### 回答”模板，只在回答和结束符上算 loss，在第 900 步的预训练存档上微调 20 轮。训练集 198/200 答对，测试集 0/24，但测试集的回答格式全对：模型学会了怎么答，没有学会它不知道的东西。

这一篇写完了。回头看 minigpt：

- g0：讲义整理成 50 万字的语料，一个从字符出发、生僻字退回字节的 BPE 分词器，词表 4096。
- g1：在 30 万个 token 上开窗口，x、y 错一位；token 嵌入加位置嵌入。
- g2：因果多头注意力，和 PyTorch 自带的实现一致。
- g3：LayerNorm、GELU、FFN、残差组装成 530 万参数的 GPT。
- g4：预训练 3000 步约 10 分钟，验证 loss 在第 900 步最低，之后过拟合。
- g5：温度、Top-k、Top-p，存档、续训、留住最好的存档。
- g6：同一个 `GPT` 类装进 GPT-2 small，和 transformers 逐位一致。
- g7：指令微调。

g7 目录一共 627 行 Python（含注释），用到的每个零件，前面第 2–6 篇都单独讲过。从下一篇起，我们换到另一边：模型训练好之后，怎么让它在硬件上跑得快、跑得省。下一讲：**GPU 架构**。

---

来源：[第59讲 g7 · 指令微调](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/59/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
