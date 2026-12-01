# 注意力机制

揭开注意力机制的神秘面纱——Transformer 与 LLM 的核心。

上一章开始拆解 Transformer 的内部。Transformer 因著名论文《Attention is All You Need》登场；本章通过可视化数据处理，深入注意力机制。

先回顾上下文。

目标：输入文本，预测接下来是什么。

输入先切成 token（词或词片段）。分词是进入 Transformer 前的预处理。

为便于理解，本课假设 token 就是词。

![原站插图](assets/attention/read-001.jpg)

token 进入 Transformer 后，第一步把每个 token 关联到高维向量，叫嵌入。

继续之前要记住：在所有可能嵌入构成的高维空间中，方向可以对应含义。

![原站插图](assets/attention/read-002.jpg)

例如上一章看到方向对应性别：在这个空间加某一步，可以把阳性名词嵌入变成对应阴性名词。

![原站插图](assets/attention/read-003.jpg)

这只是高维空间方向对应词义众多例子之一。

Transformer 的目标是逐步调整嵌入，使其不只编码单个词，而编码丰富得多的上下文含义。

![原站插图](assets/attention/read-004.jpg)

## 注意力

很多人觉得注意力机制难懂。在进入计算细节和矩阵乘法前，先想几个希望它实现的行为例子。

### 动机例子

看三个短语：

- American shrew mole.
- One mole of carbon dioxide.
- Take a biopsy of the mole.

mole 在每个句子里含义不同，取决于上下文。

但 Transformer 第一步——把 token 关联向量的嵌入步骤——中，与 mole 关联的向量在三种情况下相同，因为初始 token 嵌入本质是查表，不参考上下文。

![原站插图](assets/attention/read-005.jpg)

只有下一步注意力块，周围嵌入才有机会把信息传入 mole 嵌入并更新其值。

![原站插图](assets/attention/read-006.jpg)

可以想象，训练好的模型会把嵌入空间中多个不同方向，关联 mole 的多个不同含义。注意力块的任务，就是根据上下文计算：要向通用嵌入加什么，才能把它移到某个具体方向。

![原站插图](assets/attention/read-007.jpg)

另一个例子：tower 的嵌入。它大概是空间中非常通用、不具体的方向，与许多高大名词相关。

如果前面紧跟 Eiffel，你会希望机制更新向量，使它指向更具体编码埃菲尔铁塔的方向，或许与 Paris、France、铁制物品的向量相关。

如果前面还有 miniature，向量应进一步更新，不再与高大事物相关。

![原站插图](assets/attention/read-008.jpg)

信息可以从一个 token 的嵌入传到另一个，可能跨越很长距离，包含远多于单个词的信息。

![原站插图](assets/attention/read-009.jpg)

为体会这一点，回想上一章 Transformer 最后一步：只用序列最后一个向量做最终预测。

![原站插图](assets/attention/read-010.jpg)

例如输入是一整本悬疑小说的大部分，接近结尾处写着：

Therefore the murderer was...

模型要准确预测下一个词，序列最后一个向量（最初只是 was 的嵌入）必须被所有注意力块更新，代表远多于单个词的东西。

它必须以某种方式编码整个上下文窗口中与预测下一个词相关的全部信息。

![原站插图](assets/attention/read-011.jpg)

### 注意力模式

先描述单个注意力头；后面看注意力块如何由许多头并行组成。

![原站插图](assets/attention/read-012.jpg)

用一个简单例子。输入短语：

A fluffy blue creature roamed the verdant forest.

暂时只关心一种更新：形容词调整对应名词的初始嵌入。

![原站插图](assets/attention/read-013.jpg)

每个词的初始嵌入是高维向量，不含上下文。

其实这只部分正确：嵌入也编码词的位置。位置如何编码后面再说；现在只需知道，向量条目足以告诉你词是什么、在上下文中哪里。把这些嵌入记作 $\vec E$。

![原站插图](assets/attention/read-014.jpg)

目标是通过一系列计算产生精炼后的新嵌入 $\vec E'$；本例中，名词对应的嵌入吸收了形容词含义。

说明：形容词更新名词只是示意注意力头可能的行为。真实行为难解析得多——深度学习大多如此——它基于大量参数调整以最小化代价函数。

探索这些参数矩阵时，有一个可视化例子会让概念更具体。

### 查询

注意力块第一步：想象每个名词在问：“嘿，我前面有形容词吗？”

这些问题（比如 creature 问的）被编码成另一个向量，叫查询（query）。

![原站插图](assets/attention/read-015.jpg)

查询向量维度比嵌入向量小得多。

计算查询：取矩阵 $W_Q$，乘词的嵌入。查询向量记作 $\vec Q$。

![原站插图](assets/attention/read-016.jpg)

矩阵放在箭头旁，表示“矩阵乘箭头起点向量，得到箭头终点向量”。这里用 $W_Q$ 乘上下文中所有嵌入，为每个 token 产生一个查询向量。

![原站插图](assets/attention/read-017.jpg)

$W_Q$ 的元素是模型参数，真实行为从数据学习。实践中，某个注意力头的查询矩阵在做什么很难解析。

记住，名词—形容词例子是编的。我们展示相关矩阵运算可能实现的一种行为。具体想象 $W_Q$ 把名词嵌入映射到较小查询空间中的某个方向，该方向（以某种方式）编码“寻找前面位置的形容词”。

![原站插图](assets/attention/read-018.jpg)

你可能会问：$W_Q$ 对非名词嵌入做什么？

谁知道。也许它同时用它们完成别的目标。现在只关注名词发生了什么。

### 键

同时，第二个矩阵——键矩阵——也乘每个嵌入。键矩阵同样装满可调参数。

乘积得到第二组向量，叫键（key）。概念上，把键想成查询的可能答案。键矩阵记 $W_K$，键记 $\vec K$。

![原站插图](assets/attention/read-019.jpg)

键矩阵和查询矩阵一样，把嵌入映射到同一个较小维度空间。

概念上，键与查询高度对齐时就算匹配。编的例子中，可以想象键矩阵把 fluffy、blue 等形容词映射到与 creature 查询高度对齐的向量。

![原站插图](assets/attention/read-020.jpg)

fluffy 产生的键与 creature 产生的查询高度对齐。

衡量一对键、查询对齐程度：取点积。点积越大，对齐越强。

可以可视化成点阵网格，点越大表示点积越大。

![原站插图](assets/attention/read-021.jpg)

点积越大，键与查询对齐越高；越小，对齐越弱。

形容词—名词例子中，网格如上。fluffy、blue 的键与 creature 的查询高度对齐，所以这两处点积是大正数。

机器学习术语：fluffy 的嵌入“关注”creature 的嵌入。相反，the 等无关词的键与 creature 查询的点积很小或为负，反映不相关。

算完所有键—查询点积，得到网格，值从 $-\infty$ 到 $\infty$，显示每个词对更新其他词含义的相关性分数。

![原站插图](assets/attention/read-022.jpg)

接下来要按每列做加权和，权重就是相关性。

但首先，不希望值从 $-\infty$ 到 $\infty$；希望每列在 0 到 1 之间，且每列和为 1，像概率分布。

上一章已熟悉：对每列做 softmax 归一化。

![原站插图](assets/attention/read-023.jpg)

对每列应用 softmax 后，用归一化值填满网格。这个网格叫“注意力模式”。

![原站插图](assets/attention/read-024.jpg)

此时可以安全地把每列看成权重：左边词对顶部对应值的相关程度。

原始 Transformer 论文给出非常紧凑的写法；下面按本课约定（键在左、查询在上）写出：

$$
\text{Attention}(Q,K,V)=\text{softmax}\left(\frac{K^TQ}{\sqrt{d_k}}\right)V
$$

![原站插图](assets/attention/read-025.jpg)

这里 $Q,K$ 分别表示查询、键向量的完整数组——嵌入乘查询/键矩阵得到的小向量。

右边 softmax 分子 $K^TQ$，紧凑表示所有键—查询点积网格。

![原站插图](assets/attention/read-026.jpg)

原论文约定与本课不同。他们把键、查询放在矩阵 $K,Q$ 的行，我们放在列。

注意力模式他们写 $QK^T$；我们是键在左、查询在上，他们是查询在左、键在上，整张图沿对角线翻转。

一个技术细节：为数值稳定，常把所有值除以键—查询空间维度的平方根，所以分母 $\sqrt{d_k}$。

外层 softmax 理解为逐列应用。

![原站插图](assets/attention/read-027.jpg)

至于 $V$，马上讲。

前面说训练时模型在给定文本上运行，再根据给真实下一个词的概率奖励/惩罚并调权重。

其实不止如此。为高效，模型还同时预测文本中每个子序列之后所有可能的下一个 token。

![原站插图](assets/attention/read-028.jpg)

训练短语“A fluffy blue creature roamed the verdant forest.”时，模型也可能预测 creature 后面是什么、the 后面是什么，以及沿途一切。

这使训练高效得多：本来一个训练例子，实际变成许多个。

对注意力模式而言，这也意味着：绝不能让后面的词影响前面的词，否则等于泄露答案。

为防止这一点，所有“后面的 token 影响前面”的位置都应强制为 0。常见做法：在 softmax 前把这些位置设为负无穷；softmax 后它们变成 0，列仍归一化。

![原站插图](assets/attention/read-029.jpg)

这个过程叫掩码（masking）。

有些注意力变体不总用掩码；但 GPT 例子中总用掩码，确保后面的 token 不影响前面的。训练时尤其重要，模型作为聊天机器人运行时没那么重要。

另一个值得想的事实：注意力模式大小等于上下文长度的平方。

![原站插图](assets/attention/read-030.jpg)

每个 token 一行一列。

这就是上下文长度成为 LLM 重要限制、扩展它并非易事的原因。

当然，近年为扩大上下文窗口，出现了一些注意力变体；现在先关注基础。

有了描述“哪些词与更新哪些词相关”的注意力模式，下一步真正更新嵌入。

例如，希望 fluffy 的嵌入以某种方式改变 creature 的嵌入，把它移到高维嵌入空间中更具体编码“毛茸茸生物”的位置。

![原站插图](assets/attention/read-031.jpg)

最直接方式：用第三个矩阵，叫值矩阵（value matrix）。真正多头注意力中它被分解成两部分，现在先看成一个操作。用值矩阵乘第一个词（如 fluffy）的嵌入。记 $W_V$。

![原站插图](assets/attention/read-032.jpg)

结果叫值向量（value vector），要加到第二个词的嵌入上。本例中，把值向量加到 creature 嵌入，把它移到编码“毛茸茸生物”的位置。

值向量和嵌入住在同一个高维空间。值矩阵乘词的嵌入，可以看成回答：

如果这个词与调整另一个词的含义相关，那么应给另一个词的嵌入做什么具体调整，才能准确反映这种相关性？

值矩阵乘每个嵌入，产生一组值向量。

可以认为值向量与对应键关联。对网格每列，把每个值向量乘该列对应权重。

![原站插图](assets/attention/read-033.jpg)

在 creature 嵌入下，会加大比例地加入 fluffy、blue 的值向量，其他值向量几乎归零。

最后，更新该列对应的嵌入（原先编码无上下文的 creature 含义）：把列中所有重新缩放的值向量相加。

![原站插图](assets/attention/read-034.jpg)

得到想加入的变化，记 $\Delta\vec E$。把它加到原嵌入，希望得到精炼向量 $\vec E'$，编码远为丰富的上下文含义，比如本例的“毛茸茸蓝色生物”。

当然，不只一个嵌入这样做。对图中所有列做同样加权和，产生一组变化；把它们加到对应嵌入，注意力块就输出一整组更精炼的嵌入。

![原站插图](assets/attention/read-035.jpg)

拉远看，整个过程叫单个注意力头。

总结：单个注意力头由三个不同矩阵参数化：键矩阵、查询矩阵、值矩阵，都装满可调参数。

### 参数计数

继续上一章，用 GPT-3 数字数参数。

GPT-3 中，键、查询矩阵各有 12,288 列（匹配嵌入维度）和 128 行（匹配较小键—查询空间），每个矩阵增加 1,572,864 个参数。

![原站插图](assets/attention/read-036.jpg)

值矩阵按目前描述应是方阵：12,288 列、12,288 行，因为输入输出都在大嵌入空间。若如此，会增加 150,994,944 个参数，远多于键、查询。

虽然可以投入这么多参数，但实践中更高效的是让值矩阵参数量与查询/键相当。

![原站插图](assets/attention/read-037.jpg)

并行多头时尤其重要。做法：把值映射分解成两个较小矩阵的乘积。

![原站插图](assets/attention/read-038.jpg)

概念上仍应看成一个大嵌入空间到自身的大线性映射，只是拆成两步。

右边矩阵有 12,288 列，行数较少，通常等于键—查询空间大小（本例 128）。可看成把大嵌入向量映射到小空间。暂叫 $Value_\downarrow$（不是常规名称）。

![原站插图](assets/attention/read-039.jpg)

更正：$d_{\text{output}}=128$

第二个矩阵从小空间映射回嵌入空间，产生用于更新的向量。叫 $Value_\uparrow$（也不是常规名称）。

![原站插图](assets/attention/read-040.jpg)

线性代数上，这是把整体值映射约束成低秩变换。

多数论文写法略有不同，概念上更绕；后面解释。

回到参数：四个矩阵大小相同，加起来一个注意力头约 630 万参数。

![原站插图](assets/attention/read-041.jpg)

小注：更准确说，以上叫自注意力头（self-attention head），不同于其他模型中的交叉注意力头（cross-attention head）。

这与 GPT 例子无关；好奇的话，交叉注意力用于处理两类不同数据的模型，比如一种语言文本与另一种语言文本的翻译生成。

![原站插图](assets/attention/read-042.jpg)

交叉注意力头与自注意力头几乎一样，区别是键、查询映射作用于不同数据集。

![原站插图](assets/attention/read-043.jpg)

翻译模型中，键可能来自一种语言，查询来自另一种；注意力模式描述两种语言中哪些词对应。此时通常不掩码，因为没有“后面的 token 影响前面”的概念。

如果理解到这里就停下，你已掌握注意力本质。剩下的是：这个过程在 Transformer 内许多注意力块（和 MLP）中重复许多次。

中心例子聚焦形容词更新名词，但上下文影响词义的方式很多。

例如“they crashed the”出现在 car 前，会影响那辆车的形状和结构。

![原站插图](assets/attention/read-044.jpg)

有些关联不那么语法化。如果 wizard 与 Harry 在同一段，可能指 Harry Potter；如果 Queen、Sussex、William 也在，Harry 的嵌入也许应更新为指王子。

![原站插图](assets/attention/read-045.jpg)

要点：每种上下文更新类型，都需要不同的键/查询矩阵参数来捕捉不同注意力模式，值映射参数也不同，取决于应给嵌入加什么。

![原站插图](assets/attention/read-046.jpg)

实践中，这些映射的真实行为更难解释；权重被调成模型预测下一个 token 所需的样子。

以上都在单个注意力头内。完整注意力块叫多头注意力（multi-headed attention）：许多操作并行，各有自己的键、查询、值映射。

![原站插图](assets/attention/read-047.jpg)

例如 GPT-3 每个块用 96 个注意力头。即 96 个不同键、查询矩阵，产生 96 个不同注意力模式；每个头有自己的值矩阵，产生 96 组值向量。值向量按对应注意力模式加权相加。

![原站插图](assets/attention/read-048.jpg)

这意味着，对每个 token（上下文每个位置），每个头都提出一个变化 $\Delta\vec E$，加到该位置嵌入上。所有头的提议相加，再加到原嵌入。

![原站插图](assets/attention/read-049.jpg)

整个和只是多头注意力块输出的一片：一个精炼后的嵌入。

![原站插图](assets/attention/read-050.jpg)

内容很多，慢慢消化。总体思想：并行运行许多不同头，模型能学习上下文改变含义的许多不同方式。

继续参数计数：96 个头，每个含四个矩阵的变体，每个多头注意力块约 6 亿参数。

![原站插图](assets/attention/read-051.jpg)

结束前提一个烦人细节，给继续读 Transformer 的人。

回到值映射分解成 $Value_\downarrow$、$Value_\uparrow$：我们的框架暗示这对矩阵出现在每个注意力头内。

![原站插图](assets/attention/read-052.jpg)

这是有效设计，但论文写法和实际实现略有不同。每个头的 $Value_\uparrow$ 被拼进一个巨大矩阵，叫输出矩阵（output matrix），关联整个多头注意力块。

人们说某个注意力头的“值矩阵”时，通常只指第一步，即我称为 $Value_\downarrow$ 的降维投影。

好奇的话，这里有些补充细节。

![原站插图](assets/attention/read-053.jpg)

上一章预览中，数据不只流经一个注意力块，还流经多层感知机；下一章讲。

![原站插图](assets/attention/read-054.jpg)

数据流经许多份这两种操作，过程重复许多次。

这意味着一个词吸收部分上下文后，还有更多机会让更精炼的嵌入受更精炼环境的影响。

![原站插图](assets/attention/read-055.jpg)

越往网络深处，每个嵌入从其他越来越精炼的嵌入中吸收越多含义；希望它能编码比描述词和语法结构更高层、更抽象的东西——情感、语气、是否是一首诗等。

再次回到参数：GPT-3 有 96 个不同层，键、查询、值参数总计略低于 580 亿，全用于注意力头。很多，但只占网络总参数约三分之一。所以注意力虽抢眼，多数参数来自夹在注意力之间的块。

![原站插图](assets/attention/read-056.jpg)

下一章讲这些块——多层感知机——以及训练过程。

注意力成功的一大原因，不是它实现了某种具体行为，而是它极度可并行：能用 GPU 在短时间内做大量计算。过去一二十年深度学习的重大教训之一是：单靠规模就能带来巨大定性提升；可并行、可扩展的架构因此有巨大优势。

### 更多资源

想了解更多，这里有些链接。

- [Let's build GPT: from scratch, in code, spelled out.](https://www.youtube.com/watch?v=kCc8FmEb1nY&t=0s)
- [What does it mean for computers to understand language?](https://www.youtube.com/watch?v=1il-s4mgNdI&t=0s)

Andrej Karpathy 或 Chris Olah 的东西往往是纯金。

本课只讲注意力当前形式；想了解历史、如何自己重新发明，这个视频提供更多动机：

- [Introduction to Language Modeling](https://www.youtube.com/watch?v=1il-s4mgNdI)

The Art of the Problem 频道的 Britt Cruz 也有很好的大语言模型历史视频。

- [30 Year History of ChatGPT](https://www.youtube.com/watch?v=OFS90-FX6pg&t=0s)

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 这只是高维空间方向对应词义众多例子之一。
- 查询向量维度比嵌入向量小得多。
- fluffy 产生的键与 creature 产生的查询高度对齐。
- 点积越大，键与查询对齐越高；越小，对齐越弱。
- 训练短语时，模型也可能预测 creature 后面是什么、the 后面是什么，以及沿途一切。
- 每个 token 一行一列。
- 在 creature 嵌入下，会加大比例地加入 fluffy、blue 的值向量，其他值向量几乎归零。
- 更正：$d_{\text{output}}=128$
- 数据流经许多份注意力与 MLP 操作。
- 注意力参数约占 GPT-3 总参数三分之一。

---

来源：[Attention in transformers, visually explained](https://www.3blue1brown.com/lessons/attention) · 3Blue1Brown · 中文翻译。

