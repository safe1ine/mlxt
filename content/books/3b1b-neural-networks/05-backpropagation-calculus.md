# 反向传播的微积分

反向传播的数学，即神经网络学习的算法。

前提：你已读上一部分，对反向传播有直觉。这里更正式，深入微积分。觉得困惑很正常，务必停下来思考。

快速提醒：反向传播是计算网络代价函数梯度的算法。

$$
\nabla C=
\begin{bmatrix}
\dfrac{\partial C}{\partial w^{(1)}}\\
\dfrac{\partial C}{\partial b^{(1)}}\\
\vdots\\
\dfrac{\partial C}{\partial w^{(L)}}\\
\dfrac{\partial C}{\partial b^{(L)}}
\end{bmatrix}
$$

梯度向量的分量，是代价函数对网络各权重和偏置的偏导数；反向传播帮我们找的就是这些导数。

上一课讲直觉；现在把直觉与微积分连接起来。

（不熟微积分，我有一整套相关课程。）

主要目标：展示机器学习中人们通常如何在网络语境下思考链式法则；这与入门微积分课的感觉不同。

## 用反向传播计算梯度

从极简网络开始：每层只有一个神经元。

![原站插图](assets/backpropagation-calculus/read-001.svg)

从非常简单的网络开始。

这个网络由 3 个权重（每条连接一个）和 3 个偏置（除第一层外每个神经元一个）决定。目标：理解改变每个参数如何影响代价，从而知道哪些调整最有效降低代价。

![原站插图](assets/backpropagation-calculus/read-002.svg)

这六个权重和偏置对代价函数影响多强？

先关注最后两个神经元之间的连接。把最后神经元的激活值记作 $a^{(L)}$，上标表示层；上一层神经元激活值为 $a^{(L-1)}$。

![原站插图](assets/backpropagation-calculus/read-003.jpg)

按所在层标记激活值，$L$ 是最后一层。

说明：这些不是指数，只是层的索引；下标留给以后不同神经元索引。

设某训练样本期望输出为 $y$。那么单样本代价：

$$
C_0=(a^{(L)}-y)^2
$$

![原站插图](assets/backpropagation-calculus/read-004.jpg)

单样本代价就是实际输出与期望输出之差的平方。

最后激活值 $a^{(L)}$ 由权重、偏置和上一层激活值决定，再经过 sigmoid 或 ReLU 等非线性函数。

给加权和起名 $z$，上标与激活值一致：

$$
z^{(L)}=w^{(L)}a^{(L-1)}+b^{(L)}
$$

$$
a^{(L)}=\sigma\left(z^{(L)}\right)
$$

可以这样理解：权重、上一层激活值、偏置一起算出 $z^{(L)}$，再算出 $a^{(L)}$，再与常数 $y$ 一起算出代价。

![原站插图](assets/backpropagation-calculus/read-005.jpg)

这棵树显示网络中哪些值依赖哪些值。

当然，$a^{(L-1)}$ 也受自己的权重和偏置影响，所以树还向上延伸……

![原站插图](assets/backpropagation-calculus/read-006.jpg)

但先不关注那里。

这些都是数，可以把每个变量想成有自己的小数字线。

![原站插图](assets/backpropagation-calculus/read-007.jpg)

每个变量都有一个值，可放在自己的小数字线上。

### 计算第一个导数

第一个目标：理解代价 $C_0$ 对权重 $w^{(L)}$ 微小变化有多敏感，即导数：

$$
\frac{\partial C_0}{\partial w^{(L)}}
$$

看到 $\partial w^{(L)}$，想成“对 $w^{(L)}$ 的微小扰动”，比如改变 0.01；$\partial C_0$ 想成“代价随之产生的扰动”。我们要求比值。

概念上：对 $w^{(L)}$ 的微小扰动，引起 $z^{(L)}$ 的扰动，再引起 $a^{(L)}$ 的变化，直接影响代价 $C_0$。

所以拆成：$z^{(L)}$ 微小变化与 $w^{(L)}$ 微小变化之比（即 $z^{(L)}$ 对 $w^{(L)}$ 的导数）；$a^{(L)}$ 微小变化与引起它的 $z^{(L)}$ 变化之比；以及最终 $C_0$ 扰动与 $a^{(L)}$ 中间扰动之比。

![原站插图](assets/backpropagation-calculus/read-008.svg)

这就是链式法则：三个比值相乘，得到 $C_0$ 对 $w^{(L)}$ 微小变化的敏感度。

#### 组成导数

把目标导数拆成组成部分，现在只需计算三个单独导数。

每个导数都用网络定义中的相关公式。

$$
\begin{aligned}
z^{(L)} &= w^{(L)}a^{(L-1)}+b^{(L)}
&\longrightarrow\quad
\frac{\partial z^{(L)}}{\partial w^{(L)}} &= a^{(L-1)}\\[0.5em]
a^{(L)} &= \sigma\left(z^{(L)}\right)
&\longrightarrow\quad
\frac{\partial a^{(L)}}{\partial z^{(L)}} &= \sigma'\left(z^{(L)}\right)\\[0.5em]
C_0 &= \left(a^{(L)}-y\right)^2
&\longrightarrow\quad
\frac{\partial C_0}{\partial a^{(L)}} &= 2\left(a^{(L)}-y\right)
\end{aligned}
$$

知道从哪个方程开始，每个导数都很直接。

值得停下来反思这些表达式。第一个导数：

$$
\frac{\partial z^{(L)}}{\partial w^{(L)}}=a^{(L-1)}
$$

它告诉我们：上一层神经元越活跃，改变权重对 $z^{(L)}$（从而对代价）影响越大。这就是“一起激发的神经元连在一起”在数学中的镜像。

也注意最后一个导数：

$$
\frac{\partial C_0}{\partial a^{(L)}}=2\left(a^{(L)}-y\right)
$$

它与实际输出和期望输出之差成正比。实际输出差得越远，即使激活值微小扰动也会对代价产生大影响。

#### 汇总起来

原来用链式法则拆成三个导数：

$$
\frac{\partial C_0}{\partial w^{(L)}}
=
\frac{\partial z^{(L)}}{\partial w^{(L)}}
\frac{\partial a^{(L)}}{\partial z^{(L)}}
\frac{\partial C_0}{\partial a^{(L)}}
$$

代入各部分：

$$
\frac{\partial C_0}{\partial w^{(L)}}
=
a^{(L-1)}\,
\sigma'\left(z^{(L)}\right)\,
2\left(a^{(L)}-y\right)
$$

这个公式告诉我们：最后层某个权重扰动，对这个训练样本代价的影响。只是一个很具体的信息；要得到完整梯度向量，还需算很多。

但好消息：其余工作的基础已铺好。现在只需推广结果，直到理解（以梯度向量形式）所有参数如何影响总代价。

### 所有训练数据的代价

注意刚算的导数有下标 0：$C_0$ 只是单样本代价。

网络完整代价 $C$ 是所有单样本代价的平均：

$$
C=\frac{1}{n}\sum_{k=0}^{n-1}C_k
$$

所以要求 $C$ 对权重的导数，需要把所有单样本导数平均：

$$
\frac{\partial C}{\partial w^{(L)}}
=
\frac{1}{n}\sum_{k=0}^{n-1}
\frac{\partial C_k}{\partial w^{(L)}}
$$

这个表达式告诉我们：摇动最后权重时，网络总代价如何变化。

回忆梯度向量的分量，就是代价函数 $C$ 对每个权重和偏置的偏导数。所以这个导数就是其中一个分量！

### 所有权重和偏置的导数

但要算完整梯度，还需要对整个网络其他所有参数求导。

$$
\nabla C=
\begin{bmatrix}
\dfrac{\partial C}{\partial w^{(1)}}\\
\dfrac{\partial C}{\partial b^{(1)}}\\
\vdots\\
\dfrac{\partial C}{\partial w^{(L)}}\\
\dfrac{\partial C}{\partial b^{(L)}}
\end{bmatrix}
$$

先算最后一层的偏置。

#### 偏置

好消息：代价对偏置的敏感度，与对权重的公式几乎相同。

前面最后层权重导数：

$$
\frac{\partial C_0}{\partial w^{(L)}}
=
\frac{\partial z^{(L)}}{\partial w^{(L)}}
\frac{\partial a^{(L)}}{\partial z^{(L)}}
\frac{\partial C_0}{\partial a^{(L)}}
$$

最后层偏置导数：

$$
\frac{\partial C_0}{\partial b^{(L)}}
=
\frac{\partial z^{(L)}}{\partial b^{(L)}}
\frac{\partial a^{(L)}}{\partial z^{(L)}}
\frac{\partial C_0}{\partial a^{(L)}}
$$

只是把对 $w$ 的偏导数换成了对 $b$ 的偏导数。

幸运的是，新导数是 1：

$$
\frac{\partial z^{(L)}}{\partial b^{(L)}}=1
$$

所以偏置导数比权重导数更简单。

两个梯度分量搞定。

#### 前面层的权重和偏置

现在知道了极简网络中最后权重和最后偏置如何影响总代价，即已有梯度向量的两个分量。

其他权重和偏置在更早层，对代价影响更间接。处理方式：先看代价对倒数第二层激活值 $a^{(L-1)}$ 多敏感，再看该激活值对前面所有参数多敏感。

![原站插图](assets/backpropagation-calculus/read-009.jpg)

还需要处理上一层神经元的激活值。

不出所料，代价对该激活值的导数与前面很像：

$$
\frac{\partial C_0}{\partial a^{(L-1)}}
=
\frac{\partial z^{(L)}}{\partial a^{(L-1)}}
\frac{\partial a^{(L)}}{\partial z^{(L)}}
\frac{\partial C_0}{\partial a^{(L)}}
$$

只需求：

$$
\frac{\partial z^{(L)}}{\partial a^{(L-1)}}=w^{(L)}
$$

因为 $z^{(L)}=w^{(L)}a^{(L-1)}+b^{(L)}$。所以上一层激活值改变时，对 $z^{(L)}$ 的影响与权重成正比。

但我们并不真正关心直接改变激活值，因为无法控制它。梯度下降中能改的只有权重和偏置。

技巧：上一层激活值其实由自己的权重和偏置决定。现实中，树比目前画得更远：

![原站插图](assets/backpropagation-calculus/read-010.jpg)

倒数第二层激活值由自己的权重和偏置决定。情节更复杂了。

这就是“反向传播”所在。虽然不能直接改激活值，但跟踪它有帮助；因为可以继续反向迭代链式法则，看代价对更早权重和偏置多敏感。

例如，权重 $w^{(L-1)}$ 与代价 $C_0$ 之间有长依赖链。数学上表现为：代价对该权重的偏导数，是一长串中间步骤偏导数的乘积。

如何用链式法则把：

$$
\frac{\partial C_0}{\partial w^{(L-1)}}
$$

拆成小块？花点时间追踪（可参考上面的扩展树）。

通过树追踪依赖、连乘一串偏导数，就能计算代价对网络中任意权重或偏置的导数。我们一直用的就是同一个链式法则思想！

既然能得到任意导数，就能算整个梯度向量。完工！至少对这个网络。

### 更复杂的网络

这就是极简网络的相关导数。

你可能觉得例子过于简单，因为每层只有一个神经元；真实网络会复杂得多。但老实说，给每层多个神经元后变化不大，只是多几个索引。

某层激活值不再只是 $a^{(L)}$，还要加下标表示层内哪个神经元。

![原站插图](assets/backpropagation-calculus/read-011.jpg)

每个神经元的上标表示层，下标表示编号。

用 $k$ 索引第 $L-1$ 层，$j$ 索引第 $L$ 层。

![原站插图](assets/backpropagation-calculus/read-012.jpg)

代价：看期望输出，把最后一层各激活值与期望输出之差的平方加起来，即对 $(a_j^{(L)}-y_j)^2$ 求和。

![原站插图](assets/backpropagation-calculus/read-013.jpg)

每个权重需要更多索引来标记位置。连接第 $k$ 个神经元到第 $j$ 个神经元的权重记作：

$$
w_{jk}^{(L)}
$$

![原站插图](assets/backpropagation-calculus/read-014.jpg)

下标 $jk$ 初看可能反了，但与第一课权重矩阵的索引方式一致。

仍给加权和起名 $z$：

$$
z_j^{(L)}=
w_{j0}^{(L)}a_0^{(L-1)}+
w_{j1}^{(L)}a_1^{(L-1)}+
w_{j2}^{(L)}a_2^{(L-1)}+
b_j^{(L)}
$$

仍用 sigmoid 或 ReLU 包裹，得到最终激活值：

$$
a_j^{(L)}=\sigma\left(z_j^{(L)}\right)
$$

新方程与“每层一个神经元”的情形基本相同。描述代价对某权重敏感度的链式导数表达式，也基本相同。

$$
\frac{\partial C_0}{\partial w_{jk}^{(L)}}
=
\frac{\partial z_j^{(L)}}{\partial w_{jk}^{(L)}}
\frac{\partial a_j^{(L)}}{\partial z_j^{(L)}}
\frac{\partial C_0}{\partial a_j^{(L)}}
$$

唯一区别是多了索引 $j,k$，指明具体哪个权重。毕竟倒数第二层到最后一层现在有很多权重。

真正变化的是：代价对第 $L-1$ 层某个激活值的导数：

$$
\frac{\partial C_0}{\partial a_k^{(L-1)}}
$$

这个神经元通过多条路径影响代价。

要理解代价对该神经元的敏感度，必须把各路径影响加起来。它一方面影响 $a_0^{(L)}$，另一方面影响 $a_1^{(L)}$，等等；这些都对代价有作用。

因为上一层神经元沿多条路径影响代价，所以代价对该神经元的导数，要把第 $L$ 层全部 $n_L$ 个神经元对应的链式表达式相加：

$$
\frac{\partial C_0}{\partial a_k^{(L-1)}}
=
\sum_{j=0}^{n_L-1}
\frac{\partial z_j^{(L)}}{\partial a_k^{(L-1)}}
\frac{\partial a_j^{(L)}}{\partial z_j^{(L)}}
\frac{\partial C_0}{\partial a_j^{(L)}}
$$

基本就是这样。知道代价对倒数第二层激活值多敏感后，就可对喂入该层的所有权重和偏置重复过程。

## 结论

拍拍自己！如果这些都懂了，你已看到反向传播的核心——神经网络学习的主力。

![原站插图](assets/backpropagation-calculus/read-015.jpg)

用反向传播计算梯度的大部分数学都浓缩在这张图里。

这些链式表达式就是组成梯度向量的导数；梯度让我们反复下坡，最小化网络代价。坐下来想，这里面有很多层复杂度，需要时间消化。

**这值得好好想一想！**

这些公式通常会被整理成几个漂亮的向量表达式，杂乱的索引不会全露在外面。

实际实现通常交给库；这里最重要、最可推广的理解是：如何通过拆解依赖链，推理一个变量对另一个变量的敏感度。

退一步，如果本系列只带走一个想法，我希望你反思：像矩阵乘法、导数这样相对简单的数学，在正确语境下能构建真正惊人的技术。

想想矩阵乘法如何优雅地捕捉信息从一层神经元到下一层的传播；想想我们如何把“智能”这个模糊概念（至少是分类图像所需的那一小片智能）变成微积分——通过找精心定义的代价函数的最小值；想想导数和梯度如何给出找最小值的具体方法（好吧，局部最小值）；再想想链式法则——大多数微积分课里像“又一个做作业的工具”——在这里如何干净地分解一个极其复杂的影响网络，理解代价对每个权重和偏置的敏感度。

## 更多资源

本系列到此结束，但总有更多可学！想深入反向传播微积分，推荐这些资源：

- [http://neuralnetworksanddeeplearning.com/chap2.html](http://neuralnetworksanddeeplearning.com/chap2.html)
- [https://github.com/mnielsen/neural-networks-and-deep-learning](https://github.com/mnielsen/neural-networks-and-deep-learning)
- [http://colah.github.io/posts/2015-08-Backprop/](http://colah.github.io/posts/2015-08-Backprop/)

想整体深入这个主题，强烈推荐 Michael Nielsen 的深度学习与神经网络书。书中有这个例子的代码和数据可下载，他一步步讲解代码在做什么。

很棒的是，这本书免费公开；如果对你有帮助，可以考虑和我一起向 Nielsen 的努力捐款。

也看看 Chris Olah 的博客。他关于神经网络与拓扑的文章尤其漂亮，其他内容也都很好。喜欢的话，你也会喜欢 Distill 的出版物。

更多视频，Welch Labs 也有很棒的机器学习系列：

- [Learning to See](https://www.youtube.com/watch?v=i8D90DkCLhI)
- [Neural Networks Demystified](https://www.youtube.com/watch?v=bxe2T-V8XRs)

“但我已经狼吞虎咽地看完 Nielsen、Olah、Welch 了，”我听到你说。那你可真行。这样的话，推荐继续读 Goodfellow、Bengio、Courville 的《Deep Learning》。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 从非常简单的网络开始。
- 这六个权重和偏置对代价函数影响多强？
- 按所在层标记激活值，$L$ 是最后一层。
- 单样本代价就是实际输出与期望输出之差的平方。
- 这棵树显示网络中哪些值依赖哪些值。
- 每个变量都有一个值，可放在自己的小数字线上。
- 还需要处理上一层神经元的激活值。
- 倒数第二层激活值由自己的权重和偏置决定。情节更复杂了。
- 每个神经元的上标表示层，下标表示编号。
- 用反向传播计算梯度的大部分数学都浓缩在这张图里。

---

来源：[The calculus of backpropagation](https://www.3blue1brown.com/lessons/backpropagation-calculus) · 3Blue1Brown · 中文翻译。

