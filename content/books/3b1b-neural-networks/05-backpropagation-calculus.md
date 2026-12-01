# 反向传播的微积分

反向传播的数学——神经网络借以学习的算法。

*2017 年 11 月 3 日 · 讲解 Grant Sanderson · 文字改编 Josh Pullen · [观看视频](https://www.youtube.com/watch?v=tIeHLnjs5U8)*

这一课有一个硬性前提：你读过上一课，也就是反向传播算法的直观讲解。这里我们会更正式一些，深入相关微积分。觉得有点困惑很正常，记得随时暂停、消化。

快速回顾：反向传播是一种计算网络代价函数梯度的算法。

$$
\nabla C =
\left[\begin{array}{c}
\frac{\partial C}{\partial w^{(1)}} \\[0.6em]
\frac{\partial C}{\partial b^{(1)}} \\[0.4em]
\vdots \\[0.4em]
\frac{\partial C}{\partial w^{(L)}} \\[0.6em]
\frac{\partial C}{\partial b^{(L)}}
\end{array}\right]
$$

梯度向量的每个元素，都是代价函数对网络中不同权重和偏置的偏导数；所以反向传播真正帮我们找的，就是这些导数。

上一课我们讲了反向传播如何工作的直觉；现在重点是把这种直觉和相应的微积分联系起来。

（如果对相关微积分不熟悉，我有[一整个系列](/topics/calculus)讲这个主题。）

主要目标是展示机器学习中的人如何在网络语境下思考链式法则；这可能和大多数微积分入门课的讲法不太一样。

## 用反向传播计算梯度

从一个极简网络开始：每层只有一个神经元。

![简单网络](assets/backpropagation-calculus/simple-network.svg)

*从一个非常简单的神经网络开始。*

这个网络由 $3$ 个权重（每条连接一个）和 $3$ 个偏置（除第一个神经元外，每个神经元一个）决定。目标是理解改变它们各自会如何影响代价函数，从而知道哪些调整能最有效地降低代价。

![简单网络的权重与偏置](assets/backpropagation-calculus/simple-weights-and-biases.svg)

*这六个权重和偏置对代价函数的值影响有多大？*

先只关注最后两个神经元之间的连接。用上标 $L$ 标记最后一个神经元的激活值，表示它所在的层；因此前一个神经元的激活值是 $a^{(L-1)}$。

![激活值标记](assets/backpropagation-calculus/activation-labels.jpg)

*我们根据神经元所在的层来标记激活值，其中 $L$ 是网络的最后一层。*

说明一下：这些不是指数，只是标记我们在说哪一层；因为后面要留出下标来表示不同的索引。

假设对某个训练样本，期望输出是 $\textcolor{orange}{y}$。那么单个训练样本的代价是

$$
\textcolor{red}{C_0}=\left(a^{(L)}-\textcolor{orange}{y}\right)^2.
$$

![单样本代价](assets/backpropagation-calculus/cost-of-one-example.jpg)

*这个训练样本给网络带来的代价，就是实际输出与期望输出之差的平方。*

提醒一下，最后一个激活值 $a^{(L)}$ 由一个权重、一个偏置和前一个神经元的激活值决定，再经过 sigmoid 或 ReLU 之类的特殊非线性函数。

$$
a^{(L)}=\sigma\left(\textcolor{blue}{w^{(L)}}a^{(L-1)}+\textcolor{pink}{b^{(L)}}\right)
$$

给这个加权和起个特别的名字会方便些，比如 $\textcolor{green}{z}$，上标与激活值相同：

$$
\begin{aligned}
\textcolor{green}{z^{(L)}}&=\textcolor{blue}{w^{(L)}}a^{(L-1)}+\textcolor{pink}{b^{(L)}}\\
a^{(L)}&=\sigma\left(\textcolor{green}{z^{(L)}}\right)
\end{aligned}
$$

可以这样理解：权重、前一个激活值和偏置一起算出 $\textcolor{green}{z^{(L)}}$，它再算出 $a^{(L)}$，而 $a^{(L)}$ 与常数 $\textcolor{orange}{y}$ 一起算出代价。

![依赖树](assets/backpropagation-calculus/tree.jpg)

*这棵树展示了网络中哪些值依赖哪些值。*

当然，$a^{(L-1)}$ 也受它自己的权重和偏置影响，所以这棵树其实还能往上延伸……

![扩展的依赖树](assets/backpropagation-calculus/tree-extended.jpg)

……但现在先不管。

这些全都只是数字，所以把每个变量想成有一条自己的小坐标轴会很好。

![带坐标轴的依赖树](assets/backpropagation-calculus/tree-with-number-lines.jpg)

*每个变量的值，都可以放在它自己的小坐标轴上。*

### 计算第一个导数

第一个目标是理解代价 $\textcolor{red}{C_0}$ 对权重 $\textcolor{blue}{w^{(L)}}$ 的微小变化有多敏感，也就是求导数

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}.
$$

看到 $\textcolor{blue}{\partial w^{(L)}}$ 时，把它想成「对 $\textcolor{blue}{w^{(L)}}$ 的一个微小拨动」，比如改变 $0.01$；把 $\textcolor{red}{\partial C_0}$ 想成「由此造成的代价的微小变化」。我们要的是它们的比值。

概念上，对 $\textcolor{blue}{w^{(L)}}$ 的微小拨动会引起 $\textcolor{green}{z^{(L)}}$ 的微小变化，进而引起 $a^{(L)}$ 的变化，而 $a^{(L)}$ 直接影响代价 $\textcolor{red}{C_0}$。

所以我们把它拆开：先取 $\textcolor{green}{z^{(L)}}$ 的微小变化与 $\textcolor{blue}{w^{(L)}}$ 的微小变化之比，也就是 $\textcolor{green}{z^{(L)}}$ 对 $\textcolor{blue}{w^{(L)}}$ 的导数；再取 $a^{(L)}$ 的微小变化与引起它的 $\textcolor{green}{z^{(L)}}$ 的微小变化之比；最后取 $\textcolor{red}{C_0}$ 的最终变化与 $a^{(L)}$ 的中间变化之比。

![链式法则拆解](assets/backpropagation-calculus/chain-rule-breakdown.svg)

这就是链式法则：把这三个比值乘起来，就得到 $\textcolor{red}{C_0}$ 对 $\textcolor{blue}{w^{(L)}}$ 微小变化的敏感度。

#### 组成它的各个导数

我们已经把想要求的导数拆成了组成部分，现在只需算出这三个单独导数的值。

计算每个导数时，我们会用到定义神经网络时给出的相关公式。

$$
\begin{aligned}
\textcolor{green}{z^{(L)}}&=\textcolor{blue}{w^{(L)}}a^{(L-1)}+\textcolor{pink}{b^{(L)}}
&\longrightarrow&&
\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{blue}{\partial w^{(L)}}}&=a^{(L-1)}\\[0.4em]
a^{(L)}&=\sigma\left(\textcolor{green}{z^{(L)}}\right)
&\longrightarrow&&
\frac{\partial a^{(L)}}{\textcolor{green}{\partial z^{(L)}}}&=\sigma'\left(\textcolor{green}{z^{(L)}}\right)\\[0.4em]
\textcolor{red}{C_0}&=\left(a^{(L)}-\textcolor{orange}{y}\right)^2
&\longrightarrow&&
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}&=2\left(a^{(L)}-\textcolor{orange}{y}\right)
\end{aligned}
$$

可以看到，只要知道从哪个方程出发，每个导数都很直接。

值得花点时间想想这些表达式的实际含义。看第一个导数 $\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{blue}{\partial w^{(L)}}}$：它告诉我们，当前一个神经元越活跃时，改变权重对 $\textcolor{green}{z^{(L)}}$（从而对代价）的影响越强。这正是「一起激发的神经元连在一起」这一生物学想法在数学中的映射。

还要注意最后一个导数 $\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}$：它正比于实际输出与期望输出之差。也就是说，当实际输出与期望差得很远时，即使对激活值的微小拨动，也可能对代价造成很大影响。

#### 合在一起

我们最初用链式法则把 $\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}$ 拆成三个导数：

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}
=
\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{blue}{\partial w^{(L)}}}
\frac{\partial a^{(L)}}{\textcolor{green}{\partial z^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}
$$

把组成它的导数代进去，得到：

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}
=
a^{(L-1)}\sigma'\left(\textcolor{green}{z^{(L)}}\right)2\left(a^{(L)}-\textcolor{orange}{y}\right)
$$

这个公式告诉我们：对最后一层某个特定权重的拨动，会如何影响某个特定训练样本的代价。这只是一条非常具体的信息；要得到整个梯度向量，还需要算很多。

好消息是，我们已经为剩下的工作打下了基础。接下来只是把结果推广，直到用梯度向量的形式理解网络中所有权重和偏置如何影响总代价。

### 所有训练数据的代价

注意我们算出的导数里有个下标 $0$：$\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}$。这是因为 $\textcolor{red}{C_0}$ 只是单个训练样本的代价。

网络的完整代价函数（$\textcolor{red}{C}$）是所有训练样本单独代价的平均：

$$
\textcolor{red}{C}=\frac1n\sum_{k=0}^{n-1}\textcolor{red}{C_k}
$$

所以，如果要求 $\textcolor{red}{C}$ 对权重的导数（而不是 $\textcolor{red}{C_0}$ 对权重的导数），就要把所有单独导数平均：

$$
\frac{\textcolor{red}{\partial C}}{\textcolor{blue}{\partial w^{(L)}}}
=
\frac1n\sum_{k=0}^{n-1}\frac{\textcolor{red}{\partial C_k}}{\textcolor{blue}{\partial w^{(L)}}}
$$

这个表达式告诉我们：拨动最后一个权重时，网络的总代价会如何变化。

回想一下，梯度向量的元素是代价函数 $\textcolor{red}{C}$ 对网络中每个权重和偏置的偏导数。所以这个导数 $\frac{\textcolor{red}{\partial C}}{\textcolor{blue}{\partial w^{(L)}}}$ 就是其中一个元素！

### 所有权重和偏置的导数

但要计算完整梯度，还需要整个网络中所有其他权重和偏置的导数。

接下来算最后一层的偏置。

#### 偏置

好消息是，代价函数对偏置变化的敏感度，与对权重变化的公式几乎一样。

提醒一下，之前得到的最后一层权重导数是：

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L)}}}
=
\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{blue}{\partial w^{(L)}}}
\frac{\partial a^{(L)}}{\textcolor{green}{\partial z^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}
$$

这是新的、对最后一层偏置（而不是权重）的导数：

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{pink}{\partial b^{(L)}}}
=
\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{pink}{\partial b^{(L)}}}
\frac{\partial a^{(L)}}{\textcolor{green}{\partial z^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}
$$

我们只是把 $\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{blue}{\partial w^{(L)}}}$ 换成了 $\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{pink}{\partial b^{(L)}}}$。

幸运的是，这个新导数就是 $1$：

$$
\textcolor{green}{z^{(L)}}=\textcolor{blue}{w^{(L)}}a^{(L-1)}+\textcolor{pink}{b^{(L)}}
\quad\longrightarrow\quad
\frac{\textcolor{green}{\partial z^{(L)}}}{\textcolor{pink}{\partial b^{(L)}}}=1
$$

所以偏置的导数比权重的导数还简单。这样梯度里就有两个元素搞定了。

#### 前面各层的权重和偏置

现在我们已经确定：在这个极简网络中，改变最后一个权重和最后一个偏置会如何影响总代价。这意味着梯度向量已经有两个元素了。

其他所有权重和偏置都在更早的层里，它们对代价的影响更间接。处理方法是：先看代价对倒数第二层那个神经元的激活值 $a^{(L-1)}$ 有多敏感，再看这个激活值对前面所有权重和偏置有多敏感。

![高亮激活值](assets/backpropagation-calculus/tree-activation-highlighted.jpg)

*我们还需要处理前一层神经元的激活值。*

不出所料，代价对该激活值的导数，看起来和我们已经见过的很像：

$$
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L-1)}}
=
\frac{\textcolor{green}{\partial z^{(L)}}}{\partial a^{(L-1)}}
\frac{\partial a^{(L)}}{\textcolor{green}{\partial z^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a^{(L)}}
$$

要求它，只需算出 $\frac{\textcolor{green}{\partial z^{(L)}}}{\partial a^{(L-1)}}$；回想 $\textcolor{green}{z^{(L)}}$ 的定义即可。

$$
\textcolor{green}{z^{(L)}}=\textcolor{blue}{w^{(L)}}a^{(L-1)}+\textcolor{pink}{b^{(L)}}
\quad\longrightarrow\quad
\frac{\textcolor{green}{\partial z^{(L)}}}{\partial a^{(L-1)}}=\textcolor{blue}{w^{(L)}}
$$

所以，当倒数第二层的激活值改变时，对 $\textcolor{green}{z^{(L)}}$ 的影响正比于权重。

但我们并不真的关心「直接改变激活值」会发生什么，因为我们控制不了它。通过梯度下降改进网络时，我们能改的只有权重和偏置的值。

这里的诀窍是记住：前一层的激活值其实由它自己的一组权重和偏置决定。现实中，我们的树比目前画出的还要往后延伸：

![进一步扩展的树](assets/backpropagation-calculus/tree-extended-2.jpg)

*倒数第二层的激活值由它自己的权重和偏置决定。事情变得更复杂了。*

这就是「反向传播」的由来。虽然我们不能直接改变那个激活值，但记录它是有帮助的；因为我们可以继续把链式法则往后迭代，看代价函数对前面权重和偏置有多敏感。

例如，权重 $\textcolor{blue}{w^{(L-1)}}$ 与代价 $\textcolor{red}{C_0}$ 之间有一条很长的依赖链。数学上，这表现为：代价对该权重的偏导数，会是一长串中间步骤的偏导数。

你会如何用链式法则把 $\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w^{(L-1)}}}$ 拆成一口一口的小步骤？花点时间沿着树追一遍。（可以参考上面那张扩展的树。）

通过跟踪树中的依赖关系，把一长串偏导数乘起来，我们现在可以计算代价函数对整个网络中**任何**权重或偏置的导数。我们只是在一直使用同一个链式法则想法！

既然能得到任意想要的导数，就能计算整个梯度向量。大功告成！至少对这个网络是这样。

### 更复杂的网络

这就是在这个极简网络中求相关导数的方法。

你可能会觉得这个例子过于简单，因为每层只有一个神经元；真实网络会复杂得多。但说实话，给每层多个神经元后，变化并没有那么大；只是多了几个要跟踪的下标。

某一层的激活值不再只是 $a^{(L)}$，还会有一个下标，表示它是该层的第几个神经元。

![更复杂的激活值标记](assets/backpropagation-calculus/complicated-activation-labels.jpg)

*上标表示第几层，下标表示该层的第几个神经元。*

用字母 $k$ 索引第 $(L-1)$ 层，用 $j$ 索引第 $L$ 层。

![用 j、k 索引](assets/backpropagation-calculus/index-by-j-k.jpg)

代价仍然是：看期望输出，然后把最后一层激活值与期望输出之差的平方加起来，也就是对所有 $(a_j^{(L)}-\textcolor{orange}{y_j})^2$ 求和。

![更复杂的代价](assets/backpropagation-calculus/complicated-cost.jpg)

每个权重现在需要更多下标来标记位置；把连接第 $k$ 个神经元到第 $j$ 个神经元的边权记作 $\textcolor{blue}{w_{jk}^{(L)}}$：

![更复杂的权重标记](assets/backpropagation-calculus/complicated-weight-label.jpg)

这些下标 $jk$ 一开始可能觉得反了，但它和本系列第 1 部分讲的权重矩阵索引方式一致。

仍然给相关加权和起个名字，比如 $\textcolor{green}{z}$：

$$
\textcolor{green}{z_j^{(L)}}=
\textcolor{blue}{w_{j0}^{(L)}}a_0^{(L-1)}+
\textcolor{blue}{w_{j1}^{(L)}}a_1^{(L-1)}+
\textcolor{blue}{w_{j2}^{(L)}}a_2^{(L-1)}+
\textcolor{pink}{b_j^{(L)}}
$$

仍然在这个加权和外面套 sigmoid 或 ReLU 之类的特殊函数，得到最终激活值。

这些新方程本质上和「每层一个神经元」时一样。事实上，描述「代价对某个权重有多敏感」的链式法则表达式，和之前几乎完全相同。

$$
\frac{\textcolor{red}{\partial C_0}}{\textcolor{blue}{\partial w_{jk}^{(L)}}}
=
\frac{\textcolor{green}{\partial z_j^{(L)}}}{\textcolor{blue}{\partial w_{jk}^{(L)}}}
\frac{\partial a_j^{(L)}}{\textcolor{green}{\partial z_j^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a_j^{(L)}}
$$

唯一的区别是多了下标 $j$、$k$，告诉我们具体在说哪个权重。毕竟现在倒数第二层到最后一层之间有很多权重。

真正变化的是：代价对第 $(L-1)$ 层某个激活值的导数 $\frac{\textcolor{red}{\partial C_0}}{\partial a_k^{(L-1)}}$。

这个神经元通过多条路径影响代价函数。

所以，要理解代价函数对这个神经元的敏感度，必须把每条路径上的影响加起来。也就是说，它一方面影响 $a_0^{(L)}$，而 $a_0^{(L)}$ 在代价函数中起作用；另一方面它也影响 $a_1^{(L)}$，而 $a_1^{(L)}$ 也在代价函数中起作用。

因为这个前一层神经元沿多条不同路径影响代价，所以代价对它（也就是 $\textcolor{red}{C_0}$ 对 $a_k^{(L-1)}$ 变化）的导数，要把对应每条影响路径的多个链式法则表达式加起来。

$$
\frac{\textcolor{red}{\partial C_0}}{\partial a_k^{(L-1)}}
=
\underbrace{
\sum_{j=0}^{n_L-1}
\frac{\textcolor{green}{\partial z_j^{(L)}}}{\partial a_k^{(L-1)}}
\frac{\partial a_j^{(L)}}{\textcolor{green}{\partial z_j^{(L)}}}
\frac{\textcolor{red}{\partial C_0}}{\partial a_j^{(L)}}
}_{\text{对第 }L\text{ 层求和}}
$$

基本上就是这样。一旦知道代价函数对倒数第二层激活值有多敏感，就可以对喂入这一层的所有权重和偏置重复这个过程。

## 结语

给自己鼓个掌！如果这些都讲得通，你已经看到了反向传播的核心——神经网络学习背后的主力。

![总结](assets/backpropagation-calculus/summary.jpg)

*用反向传播计算梯度的大部分数学，都浓缩在这张图里。*

这些链式法则表达式就是组成梯度向量的导数；有了梯度向量，我们就能反复往山下走，最小化网络的代价。坐下来想想，这有许多层复杂度要消化，需要时间。

这些公式通常会被封装成几个漂亮的向量表达式，这样杂乱的下标就不用全部露在外面。

既然实际实现通常由库来处理，这里最重要、最可推广的理解是：如何通过拆解依赖链，推理一个变量对另一个变量的敏感度。

退后一步，如果这个系列只能带走一个想法，我希望你想想：像矩阵乘法和导数这样相对简单的数学，在合适的语境下，能让你构建真正了不起的技术。

想想矩阵乘法如何优雅地捕捉信息从一层神经元到下一层的传播；想想我们如何把「智能」这个有点模糊的概念——至少是正确分类图像所需的那一小条智能——通过寻找一个精心定义的代价函数的最小值，变成一段微积分；想想导数和梯度如何给了我们一种具体方法来找到这样的最小值（嗯，至少是局部最小值）；再想想链式法则——在大多数微积分课上，它看起来只是「又一件工具」，用来做更多作业题——在这个语境下，它如何让我们干净地拆解一个极其复杂的影响网络，理解代价函数对每个权重和偏置有多敏感。

## 延伸资源

这标志着我们这个系列的结束，但总有更多可学！如果你想更深入地研究反向传播的微积分，我推荐这些资源：

- [http://neuralnetworksanddeeplearning.com/chap2.html](http://neuralnetworksanddeeplearning.com/chap2.html)
- [https://github.com/mnielsen/neural-networks-and-deep-learning](https://github.com/mnielsen/neural-networks-and-deep-learning)
- [http://colah.github.io/posts/2015-08-Backprop/](http://colah.github.io/posts/2015-08-Backprop/)

如果你想整体深入这个主题，强烈推荐 Michael Nielsen 关于深度学习和神经网络的书。书里有可以下载的代码和数据，正好用来玩这个例子；他会一步步带你弄懂代码在做什么。

很棒的是，这本书免费公开；如果你从中受益，可以考虑和我一起给 Nielsen 的工作捐款。

也去看看 Chris Olah 的博客。他关于「神经网络与拓扑」的文章尤其漂亮；说实话，那里所有内容都很棒。如果你喜欢，你一定会爱上 Distill 上的文章。

想看更多视频，Welch Labs 也有很棒的机器学习系列：

- [Learning to See](https://www.youtube.com/watch?v=i8D90DkCLhI)
- [Neural Networks Demystified](https://www.youtube.com/watch?v=bxe2T-V8XRs)

我听到你说：「但我已经如饥似渴地读完 Nielsen、Olah 和 Welch 的作品了。」哎呀，看看你。既然如此，我推荐你继续读 Goodfellow、Bengio 和 Courville 的《Deep Learning》。

---

**下一课：** [大语言模型简明介绍](https://www.3blue1brown.com/lessons/mini-llm)

---

来源：[Backpropagation calculus | Deep Learning Chapter 5](https://www.3blue1brown.com/lessons/backpropagation-calculus) · 2017 年 11 月 3 日 · 讲解 Grant Sanderson · 文字改编 Josh Pullen
