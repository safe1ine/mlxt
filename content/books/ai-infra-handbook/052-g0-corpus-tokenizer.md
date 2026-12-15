# g0 · 语料与分词器

本讲要解决的问题：把一门课的讲义变成模型能读的编号。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

第 2–5 篇把 GPT 拆成了零件：分词、嵌入、注意力、掩码、LayerNorm、残差、FFN、输出层，第 6 篇又讲了预训练和微调在做什么。每个零件我们都手算过、拖动过，但还没有把它们装在一起，真正训练出一个会写字的模型。

这一篇就做这件事：**从一个空目录开始，写出一个 GPT，在这门课自己的讲义上把它训练出来**。这个仓库叫 minigpt，一共 8 版，每讲一版，每一版都能跑。到最后一版，它能读懂“用一句话说明‘KV Cache’解决什么问题”这样的指令，并按格式作答。

这一讲是 g0：先准备语料，再写一个分词器，把 50 万字的讲义变成一串编号。

> **参考了哪本书**
>
> 这一篇的路线参考了 Sebastian Raschka 的《Build a Large Language Model (From Scratch)》（中文译本见 [skindhu.github.io/Build-A-Large-Language-Model-CN](https://skindhu.github.io/Build-A-Large-Language-Model-CN/)）：同样从数据加载器写起，经过注意力、GPT 模型、预训练，最后装进 GPT-2 的权重、做指令微调。不同的地方有三处：语料换成了这门课的中文讲义，分词器我们自己写、自己训练，代码按版本分目录，读者用 `diff -r g2 g3` 就能看出一讲改了什么。

## 要写出什么

先看最后的样子。下面这张图是 minigpt 的结构，左边是数据，中间是模型，右边是用模型的几种方式。这是一张静态截图，只展示 g0 这一个版本：左边数据列里实心的是语料和分词器两块，其余格子是“g1 加入”“g7 加入”这样的占位框，中间、右边两列也全是占位框。强调色是这一版新增或改动的部分。每个模块对应哪个文件、哪一讲写，见下面的版本表。

![minigpt 的结构](assets/figures/052-0.png)

8 个版本是这样安排的：

| 版本 | 这一讲写什么 | 主要文件 | 讲 |
| --- | --- | --- | --- |
| g0 | 语料、BPE 分词器 | `data/prepare.py`、`tokenizer.py` | 52 |
| g1 | 滑动窗口的数据加载器；token 嵌入和位置嵌入 | `data.py` | 53 |
| g2 | 因果多头注意力 | `attention.py` | 54 |
| g3 | LayerNorm、GELU、FFN、残差，组装 GPT，贪心生成 | `model.py`、`generate.py` | 55 |
| g4 | 预训练循环：交叉熵、AdamW、学习率预热和余弦退火 | `train.py` | 56 |
| g5 | 温度、Top-k、Top-p；存档、续训、按验证集挑存档 | `generate.py`、`checkpoint.py` | 57 |
| g6 | 把 GPT-2 的权重装进同一个模型，和 HuggingFace 逐个比对 | `gpt2.py` | 58 |
| g7 | 指令微调：只在回答上算 loss | `sft.py` | 59 |

和第五章的 miniinfer 一样，每个版本是一个完整目录，后一版从前一版复制再改。每一版都有一组检查（`tests/check.py`），写完先跑检查，确认对了再往下走。

模型的尺寸定得很小：词表 4096、隐藏维度 d = 256、4 个头、4 层，约 530 万个参数。一台 M2 芯片的 MacBook，用它的 GPU（PyTorch 叫 MPS）训练 3000 步大约 10 分钟；有 NVIDIA GPU 会更快，只用 CPU 也能跑，就是慢一些。

## 准备环境

只需要 PyTorch。第 58 讲要和 HuggingFace 的实现比对，再装一个 transformers：

```bash
cd minigpt
python3 -m venv .venv && .venv/bin/pip install torch transformers
.venv/bin/python -c "import torch; print(torch.__version__, torch.backends.mps.is_available(), torch.cuda.is_available())"
```

最后一行打印 PyTorch 的版本，以及有没有 Apple 的 GPU、NVIDIA 的 GPU。本文的数字是在 PyTorch 2.15、M2 芯片上跑出来的，换一台机器，训练的 loss 会有小数点后两三位的差别，结论不变。

## 语料：用这门课自己的讲义

训练语言模型先得有文字。书里用的是一篇两万字的英文短篇小说，我们换成这门课自己的讲义，原因有三个：不用下载，是中文，而且你读过它，模型学会了什么、学歪了什么，一眼就看得出来。

讲义是 MDX 文件，里面除了正文，还有元数据、组件、代码块和公式。`data/prepare.py` 把这些都去掉，只留下正文段落：

**代码走读：`minigpt/data/prepare.py`**

````python
def clean(s: str) -> str:
    s = re.sub(r"^---\n.*?\n---\n", "", s, flags=re.S)           # 元数据
    s = re.sub(r"^import .*$", "", s, flags=re.M)                # import 行
    s = re.sub(r"```.*?```", "", s, flags=re.S)                  # 代码块
    s = re.sub(r"\$\$.*?\$\$", "", s, flags=re.S)                # 公式
    s = re.sub(r"<([A-Z]\w*)\b[^>]*?/>", "", s, flags=re.S)      # 自闭合组件 <X ... />
    s = re.sub(r"<([A-Z]\w*)\b.*?</\1>", "", s, flags=re.S)      # 成对组件 <X>...</X>（Note 等）
    s = re.sub(r"<[^>]+>", "", s)                                # 剩下的 HTML 标签
    s = re.sub(r"^\|.*$", "", s, flags=re.M)                     # 表格
    s = re.sub(r"^#+\s*", "", s, flags=re.M)                     # 标题的 #
    s = re.sub(r"^\s*(?:[-*]|\d+\.)\s+", "", s, flags=re.M)      # 列表符号
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", s)               # 链接只留文字
    s = s.replace("**", "").replace("`", "")
    lines = [l.strip() for l in s.split("\n")]
    return "\n".join(l for l in lines if len(l) >= 8)            # 太短的行多半是残渣

def main():
    files = sorted(glob.glob(os.path.join(LECTURES, "*.mdx")), key=lambda p: int(os.path.basename(p).split("-")[0]))
    files = [p for p in files if not 52 <= int(os.path.basename(p).split("-")[0]) <= 59]   # 不收第 7 篇自己
    docs = [clean(open(p, encoding="utf-8").read()) for p in files]
    text = "\n<|endoftext|>\n".join(docs)
    out = os.path.join(HERE, "corpus.txt")
    open(out, "w", encoding="utf-8").write(text)
    print(f"{len(files)} 讲，{len(text):,} 个字符，写入 {os.path.relpath(out)}")

if __name__ == "__main__":
    main()
````

**代码步骤**

1. **去掉不是正文的东西**（第 17–24 行）

   按顺序用正则表达式删：开头 `---` 之间的元数据、`import` 行、用三个反引号围起来的代码块、`$$` 包起来的公式、组件（大写字母开头的标签，比如 `<CodeWalk ... />`），最后是剩下的 HTML 标签。

   顺序有讲究：组件的属性里常常有 `>` 和换行，必须先按“整个组件”删，再删零散的标签，否则会留下半截属性。

2. **去掉 Markdown 的格式**（第 25–31 行）

   表格整行去掉（表格里多是数字和短语，不成句子）；标题的 `#`、列表的 `-` 和 `1.`、链接的网址、加粗的 `**` 都去掉，只留文字。

   最后丢掉短于 8 个字的行：经过前面几步，这种行多半是组件删剩的残渣。

3. **一讲一篇，中间放分隔符**（第 34–41 行）

   按讲号排好，每讲清理一遍，讲与讲之间插一个 `<|endoftext|>`。它告诉模型“这里换了一篇文章”：分隔符后面的内容和前面没有关系，模型不该拿上一讲的结尾去猜下一讲的开头。GPT-2 训练时也是这样把网页拼起来的。

   第 7 篇自己（第 52–59 讲）不收进去：语料定在写这一篇之前的 121 讲，后面各讲的数字才不会随着这一篇的写作而变。仓库里放着生成好的 `corpus.txt`，一般不用重新运行。

结果是 499,220 个字符，UTF-8 编码后约 1.1 MB。它和第 6 篇说的“几万亿个 token”差了七个数量级，所以我们不指望模型学到什么知识，只指望它学会这门课的句式和用词：知道“KV Cache”后面常跟“的大小”，“第 N 讲”的 N 是个数字，句子以“。”结尾。

## 为什么不直接用 GPT-2 的分词器

GPT-2 的分词器是现成的，词表 50,257 个 token。直接用它有两个问题。

第一，它是在英文网页上训练的，很多中文常用字没有被合并成一个 token，要用两三个字节 token 表示，序列变长，模型看到的上下文就短了。

第二，词表太大，对我们这个小模型不划算。嵌入表的参数是 V × d，V = 50,257、d = 256 时是 1287 万个，输出层再来一份，光这两张表就是 2500 多万个参数，是 4 层 Transformer 本身（约 316 万）的 8 倍。词表里绝大多数 token 在我们的语料里一次都不出现，这些参数白白占着。

所以我们自己训练一个分词器，词表定为 4096。

## 设计：从字符出发，生僻字退回字节

第 21 讲讲过 BPE：从最小的单位出发，一遍遍地把最常相邻出现的两个单位合并成一个新单位。“最小的单位”有两种选法。

GPT-2 从**字节**出发：任何文字都是一串 UTF-8 字节，初始词表就是 256 个字节，永远不会遇到不认识的字。代价是一个常用汉字占 3 个字节，要先花两次合并把它拼出来。

我们从**字符**出发：语料里出现过 3 次以上的字符，各占一个初始编号。这样一个汉字一开始就是一个 token，合并直接用在“模型”“请求”这样的词上。出现不到 3 次的生僻字，以及训练时根本没见过的字，**退回到字节**：按 UTF-8 拆成 1–4 个字节（汉字 3 个、emoji 4 个），每个字节有自己的编号。这就是 Llama、Qwen 的分词器里常见的 byte fallback，它让“任何文字都能编码”这条保证依然成立。

于是词表的编号这样排：0–255 是 256 个字节，256 是分隔符 `<|endoftext|>`，257 起是字符（越常见编号越小），再往后是合并出来的 token，按学到的先后排。

还有一个细节：**合并只在一个“块”之内发生**。编码之前先把文字切成块：一串连续的英文字母、单个数字、一串连续的汉字、单个空白、单个其他符号。这样，“token”可以合成一个，但“token，”不会把逗号也粘进去；数字一位一位地切，模型看到的 2048 永远是 2、0、4、8 四个 token，不会因为“2048”恰好常见就单独成词。GPT-2 用的也是这种先切块、再合并的办法，只是它的规则针对英文。

## tokenizer.py：训练

**代码走读：`minigpt/g0/tokenizer.py`**

```python
"""BPE 分词器：从字符出发合并，生僻字退回到字节（第 52 讲）。

词表的编号这样排：
  0–255      256 个字节（生僻字、没见过的字拆成 UTF-8 字节，任何文字都能编码）
  256        <|endoftext|>（文章之间的分隔符）
  257 起     语料里出现过至少 min_freq 次的字符
  再往后     按学到的顺序排的合并结果
"""
import json
import re
from collections import Counter, defaultdict

EOT = "<|endoftext|>"
# 预切分：英文单词、单个数字、一串连续的汉字、单个空白、单个其他符号。合并只在一块之内发生。
CHUNK = re.compile(r"[A-Za-z]+|[0-9]|[\u4e00-\u9fff]+|\s|[^\sA-Za-z0-9\u4e00-\u9fff]")

class Tokenizer:
    def __init__(self):
        self.vocab: list[bytes] = [bytes([i]) for i in range(256)] + [EOT.encode()]
        self.char_id: dict[str, int] = {}             # 字符 → 编号
        self.merges: dict[tuple[int, int], int] = {}  # (左, 右) → 合并后的编号，编号越小越先合并
        self.cache: dict[str, list[int]] = {}

    @property
    def eot(self) -> int:
        return 256

    def __len__(self):
        return len(self.vocab)

    # ---------- 训练 ----------
    def train(self, text: str, vocab_size: int, min_freq: int = 3):
        chunks = Counter(c for part in text.split(EOT) for c in CHUNK.findall(part))
        chars = Counter()
        for c, n in chunks.items():
            for ch in c:
                chars[ch] += n
        for ch, n in sorted(chars.items(), key=lambda x: (-x[1], x[0])):   # 常见的字编号小
            if n >= min_freq:
                self.char_id[ch] = len(self.vocab)
                self.vocab.append(ch.encode())

        words = [self._base(c) for c in chunks]      # 每个不同的块一份 id 序列
        freq = list(chunks.values())                 # 这个块在语料里出现了几次
        pairs, where = Counter(), defaultdict(set)   # 相邻对的总次数；每个对出现在哪些块里
        for i, w in enumerate(words):
            for p in zip(w, w[1:]):
                pairs[p] += freq[i]
                where[p].add(i)

        while len(self.vocab) < vocab_size and pairs:
            best = max(pairs, key=lambda p: (pairs[p], -p[0], -p[1]))   # 次数最多；平局取编号小的
            if pairs[best] < 2:
                break
            new = len(self.vocab)
            self.merges[best] = new
            self.vocab.append(self.vocab[best[0]] + self.vocab[best[1]])
            for i in list(where[best]):              # 只更新含有这一对的块
                w = words[i]
                for p in zip(w, w[1:]):              # 先把这个块原来的相邻对减掉
                    pairs[p] -= freq[i]
                    if pairs[p] == 0:
                        del pairs[p]
                words[i] = w = self._merge(w, best, new)
                for p in zip(w, w[1:]):              # 再把合并后的相邻对加回来
                    pairs[p] += freq[i]
                    where[p].add(i)
            del where[best]
        self.cache.clear()
```

**代码步骤**

1. **切块的规则**（第 13–15 行）

   `CHUNK` 这个正则表达式按顺序尝试五种模式：英文单词、单个数字、连续汉字（Unicode 里 4E00–9FFF 是常用汉字区）、单个空白、单个其他字符。`findall` 从左到右把整段文字切成块，每个字符恰好属于一块。

2. **词表里有什么**（第 18–30 行）

   `vocab` 是一个列表，第 i 项是编号 i 对应的字节串：开头是 256 个单字节，接着是分隔符。字符和合并结果在训练时往后追加。

   `merges` 记合并规则：键是一对编号，值是合并出来的新编号。字典在 Python 里保持插入顺序，新编号又是按学到的先后递增的，所以“编号越小，越早学到”。编码时要靠这一点。

3. **数块，收字符**（第 33–42 行）

   先把语料切块，用 `Counter` 数每个不同的块出现几次。训练集 449,298 个字符切成 195,389 个块，但不同的块只有 31,493 个：“的”“。”“模型”会出现几千次，只需要存一份，记下次数。后面所有的统计都在“不同的块”上做，再乘以次数，这是 BPE 训练能在几十秒内跑完的关键。

   再数每个字符的总次数，出现 3 次以上的按次数从多到少编号。

4. **数一遍所有相邻对**（第 44–50 行）

   把每个块变成初始编号序列（`_base`，见后面），然后数所有相邻的两个编号：一对在某个块里出现一次，就给它加上这个块的次数。

   `where` 记下每一对出现在哪些块里。下一步合并时，只需要改这些块，不用把几万个块全扫一遍。

5. **挑次数最多的一对，合并**（第 52–58 行）

   每轮从 `pairs` 里挑次数最多的一对；次数相同时取编号小的，保证每次训练结果一样。新 token 的字节串就是两半拼起来。

   只出现 1 次的对不值得合并（合并了也只省 1 个 token），这时提前结束。

6. **只更新受影响的块**（第 59–69 行）

   对每个含有这一对的块：先把它原来所有的相邻对从总数里减掉，做合并，再把合并后的相邻对加回去。比如块“模 型 的”合并“模 型”后变成“模型 的”：减掉（模, 型）和（型, 的），加上（模型, 的）。

   这样每轮只动一小部分块。如果每轮都重新数一遍全部块，2483 轮合并就要把 3 万多个块扫 2483 遍。

`_merge` 和 `_base` 是两个小工具：

**代码走读：`minigpt/g0/tokenizer.py`**

```python
    @staticmethod
    def _merge(ids, pair, new):
        out, i = [], 0
        while i < len(ids):
            if i + 1 < len(ids) and (ids[i], ids[i + 1]) == pair:
                out.append(new)
                i += 2
            else:
                out.append(ids[i])
                i += 1
        return out

    def _base(self, chunk: str) -> list[int]:
        out = []
        for ch in chunk:
            if ch in self.char_id:
                out.append(self.char_id[ch])
            else:
                out.extend(ch.encode("utf-8"))       # 字节回退：生僻字拆成 UTF-8 字节
        return out
```

**代码步骤**

1. **_merge：把一对替换成新编号**（第 72–82 行）

   从左往右扫，遇到这一对就换成新编号、跳过两个，否则原样保留。从左往右的顺序很重要：“a a a”合并（a, a）得到“aa a”，而不是“a aa”。训练和编码都用这同一个函数，两边的结果才会一致。

2. **_base：字符或字节**（第 84–91 行）

   在词表里的字符用它的编号；不在的字符拆成 UTF-8 字节，字节的编号就是字节的值（0–255）。这就是字节回退。

## tokenizer.py：编码和解码

**代码走读：`minigpt/g0/tokenizer.py`**

```python
    def _encode_chunk(self, chunk: str) -> list[int]:
        if chunk in self.cache:
            return self.cache[chunk]
        ids = self._base(chunk)
        while len(ids) >= 2:
            # 在所有相邻对里，找最早学到的那条合并规则
            p = min(zip(ids, ids[1:]), key=lambda q: self.merges.get(q, 1 << 30))
            if p not in self.merges:
                break
            ids = self._merge(ids, p, self.merges[p])
        self.cache[chunk] = ids
        return ids

    def encode(self, text: str) -> list[int]:
        out = []
        for k, part in enumerate(text.split(EOT)):
            if k:
                out.append(self.eot)
            for c in CHUNK.findall(part):
                out.extend(self._encode_chunk(c))
        return out

    def decode(self, ids: list[int]) -> str:
        return b"".join(self.vocab[i] for i in ids).decode("utf-8", errors="replace")

    # ---------- 存取 ----------
    def save(self, path: str):
        json.dump({"chars": list(self.char_id), "merges": [list(p) for p in self.merges]},
                  open(path, "w", encoding="utf-8"), ensure_ascii=False)

    @classmethod
    def load(cls, path: str) -> "Tokenizer":
        t, d = cls(), json.load(open(path, encoding="utf-8"))
        for ch in d["chars"]:
            t.char_id[ch] = len(t.vocab)
            t.vocab.append(ch.encode())
        for a, b in d["merges"]:
            t.merges[(a, b)] = len(t.vocab)
            t.vocab.append(t.vocab[a] + t.vocab[b])
        return t
```

**代码步骤**

1. **编码一块：按学到的顺序合并**（第 94–105 行）

   先变成初始编号，然后反复做一件事：在当前所有相邻对里，找**最早学到**的那条规则（编号最小），合并它；直到没有一对在规则里。

   为什么不是“按规则顺序从头到尾试一遍”？两种做法结果相同，但规则有 2483 条，一个块通常只用得到几条；按“当前的相邻对里谁最早”来找，每轮只看这一块里的几对。

   同一个块编码结果总是一样的，所以用 `cache` 记下来。语料里“的”出现几千次，只算一次。

2. **编码整段**（第 107–114 行）

   先按分隔符切开，分隔符直接给编号 256，不参与切块和合并。这样语料里的 `<|endoftext|>` 就不会被切成 `<`、`|`、`endoftext`、`|`、`>` 这五个普通块。

3. **解码：拼字节，再整体解码**（第 116–117 行）

   每个编号查出它的字节串，全部拼起来，最后整体按 UTF-8 解码。

   不能一个一个 token 分别解码再拼：字节回退时，一个生僻字的 3 个字节是 3 个 token，单独解码其中一个会得到乱码。`errors="replace"` 是给模型生成时用的：模型可能生成一个不完整的字节序列，这时显示成 �，而不是报错。

4. **存和读**（第 119–133 行）

   只需要存两样：字符的列表（顺序就是编号）和合并规则的列表。读的时候按顺序重建词表，每个编号和训练时完全一样。

## 训练分词器

`scripts/train_tokenizer.py` 用语料的前 90% 训练（最后 10% 留作验证集，后面训练模型时也这样切），存成 `data/tokenizer.json`，再拿几个例子看看效果：

*图 52-2 在讲义上训练出的分词器：1356 个字符加 2483 次合并，凑满 4096 个 token。最先学到的合并是“一个”、英文的 token，以及“模型”“请求”。*

```text
训练集 449,298 个字符，1,631 种不同的字符；切成 195,389 个块，其中不同的块 31,493 个
训练用时 22.3 s，词表 4096 个：256 个字节 + 1 个分隔符 + 1356 个字符 + 2483 次合并
最先学到的 12 次合并： 一个 en to tok token 模型 请求 每个 in de ll er
最长的 8 个 token： FlashAttention / PagedAttention / Transformer / edAttention / HuggingFace / InfiniBand / continuous / Attention

例句 41 个字符 → 23 个 token
KV |   | Cache |   | 把 | 每一层 | 的 |   | K | 、 | V |   | 存下来 | ， | 生成 | 下一个 |   | token |   | 时 | 不用 | 重算 | 。
[1628, 257, 1677, 257, 330, 1986, 259, 257, 362, 273, 354, 257, 3515, 258, 1669, 2232, 257, 1617, 257, 296, 2231, 1987, 260]
生僻字“饕餮”不在词表里，退回字节：[233, 165, 149, 233, 164, 174] → 解码回来：饕餮

验证集 49,922 个字符 → 33,048 个 token，平均每个 token 1.51 个字符
```

一行一行地看。

**词表的构成**。256 个字节 + 1 个分隔符 + 1356 个字符 + 2483 次合并 = 4096。训练集里有 1631 种不同的字符，其中出现 3 次以上的 1356 个，剩下的 275 个生僻字和符号走字节回退。

**最先学到的合并**是“一个”，然后是英文的 en、to、tok、token，然后是“模型”“请求”“每个”。“token”分了三步才合成：先合成 “to”，再 “tok”，最后 “token”，每一步都是当时次数最多的一对。这门课讲推理，“token”“模型”“请求”出现得多，自然先被合并。换成小说当语料，最先学到的会是完全不同的一批。

**最长的 token** 大多是 FlashAttention、PagedAttention、Transformer、HuggingFace、InfiniBand 这样的专有名词，也夹杂 `edAttention` 这类跨词合并出来的碎片和 continuous 这样的普通词。英文单词在一个块里，可以一路合并到整个单词；汉字一串也是一个块，但中文的“词”很少像英文专有名词那样一字不差地重复几十次，所以中文 token 大多是两三个字。

**例句**是 41 个字符，切成了 23 个 token。“每一层”“存下来”“下一个”“不用”“重算”都是一个 token。注意空格：讲义的写作规范要求中英文之间空一格，所以“KV”“Cache”之间、“把”之前都有一个单独的空格 token（编号 257，是出现最多的字符）。GPT-2 的做法是把空格粘在后一个单词的开头（“ Cache”是一个 token），可以省下这些空格 token；我们的切块规则把空白单独成块，换来规则简单，代价是序列长了一些。

**生僻字**“饕餮”不在词表里，退回成 6 个字节编号（每个字 3 个），解码回来一字不差。

**压缩率**：验证集 49,922 个字符编码成 33,048 个 token，平均每个 token 1.51 个字符。这个数决定了模型一次能“看”多远：上下文 256 个 token，约等于 390 个字符，差不多是讲义里的两三段。

> **要点**
>
> 分词器决定了模型看到的世界。词表越大，序列越短、一次看得越远，但嵌入表和输出层越大；从字符出发配合字节回退，中文的常用字一开始就是一个 token，任何字符又都能编码。

## 检查

每一版写完都跑 `tests/check.py`。g0 检查三件事：验证集（分词器训练时没见过）编码再解码，和原文一字不差；没见过的字和表情符号也能还原；分隔符 `<|endoftext|>` 编码成一个编号 256。

*图 52-3 g0 的检查：编码再解码可逆，分隔符也是一个单独的 token。*

```text
检查 g0：
  通过  g0 分词器：验证集编码再解码，和原文一字不差（49,922 个字符）
  通过  g0 分词器：没见过的字退回字节，也能还原
  通过  g0 分词器：分隔符编码成一个 token（encode("<|endoftext|>") == [256]）
全部通过
```

“可逆”看起来理所当然，其实很容易写错。比如解码时一个一个 token 分别解码，生僻字就会变成乱码，这一项检查能抓住。另一类错误藏在“可逆”之外：编码时忘了分隔符要单独处理，`<|endoftext|>` 会被切成 `<`、`|`、`endoftext`、`|`、`>` 五个普通块，虽然编码再解码仍然逐字还原（前两项检查都会通过），但语料里就没有了真正的文档边界，模型会把上一讲的结尾和下一讲的开头当成连续的文字。所以还要单独检查 `encode("<|endoftext|>") == [256]`。后面训练出的模型生成的每一个编号，都要靠这个分词器变回文字，所以先把它验证死。

## 容易写错的地方

- **编码时的合并顺序**。必须按“学到的先后”合并，而不是按“这一块里哪一对次数最多”。训练时的次数是对整个语料统计的，编码一个新句子时，句子里的次数没有意义。
- **训练集和验证集要在分词之前切开**。分词器如果见过验证集，它的合并规则就带上了验证集的信息，后面验证集上的 loss 会偏乐观。我们只用前 90% 训练分词器。
- **词表大小要和模型对上**。模型的嵌入表是 V × d，V 必须等于分词器的词表大小。换一个分词器，模型就得从头训练。

## 回顾

g0 做了两件事：`data/prepare.py` 把 121 讲的 MDX 清理成 499,220 个字符的纯文本，讲与讲之间用 `<|endoftext|>` 隔开；`tokenizer.py` 用 133 行实现了一个从字符出发、生僻字退回字节的 BPE 分词器，在语料上训练出 4096 个 token，平均每个 token 1.51 个字符，编码再解码一字不差。

现在语料是一串 30 万个编号。可模型一次只能看 256 个，而且要学的是“看到前面，猜下一个”。这一长串编号怎么切成一个个训练样本？编号又怎么变成模型能计算的向量？下一讲：**g1 · 数据加载器与嵌入**。

---

来源：[第52讲 g0 · 语料与分词器](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/52/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
