# 用手写数字识别入门神经网络

从感知机、Sigmoid 神经元到梯度下降，亲手写出一个识别手写数字的网络。

*Michael Nielsen · 中文译文 · 根据 CC BY-NC 3.0 许可翻译，非商业用途。*

人类的视觉系统是世界奇观之一。看看下面这串手写数字：

![手写数字](assets/chapter-1/digits.png)

大多数人毫不费力就能认出它们是 504192。这种轻松具有欺骗性。我们大脑的每个半球都有一个初级视觉皮层，也叫 V1，包含约 1.4 亿个神经元，彼此之间有数百亿条连接。而且人类视觉不只依赖 V1，还包括 V2、V3、V4、V5 等一系列视觉皮层，逐级进行越来越复杂的图像处理。我们脑袋里装着一台经过数亿年进化调校的超级计算机，极其擅长理解视觉世界。识别手写数字并不简单；真正厉害的是我们人类，只是这一切大多在无意识中完成，所以我们通常体会不到视觉系统解决的问题有多难。

如果你尝试写一个程序来识别上面的数字，困难就会显现。我们自己做起来很容易的事，突然变得极其困难。「9 上面有个圈，右下有一竖」这类直觉，很难用算法精确表达；一旦试图写成规则，就会陷入大量例外、条件和特殊情况，看起来毫无希望。

神经网络用另一种方式处理这个问题。它的想法是：取大量手写数字作为训练样本，

![MNIST 的 100 个数字](assets/chapter-1/mnist_100_digits.png)

然后开发一个能从这些样本中学习的系统。换句话说，神经网络利用样本自动推断识别手写数字的规则。而且，增加训练样本数量，网络就能学到更多关于手写的知识，从而提高准确率。上面只显示了 100 个训练数字；如果用几千、几百万甚至几十亿个样本，也许能造出更好的识别器。

这一章我们会写一个实现神经网络的程序，让它学会识别手写数字。程序只有 74 行，不使用任何专门的神经网络库，却能以超过 96% 的准确率识别数字，无需人工干预。后面的章节还会把准确率提高到 99% 以上。事实上，最好的商业神经网络已经好到被银行用来处理支票、被邮局用来识别地址。

我们聚焦手写识别，因为它是学习神经网络的绝佳原型问题：它足够有挑战性——识别手写数字绝非易事——但又没有难到需要极其复杂的方案或巨大算力。它也是发展深度学习等更高级技术的好起点。因此，全书会反复回到手写识别；后面还会讨论这些想法如何用于计算机视觉、语音、自然语言处理等领域。

当然，如果这一章只是为了写一个识别数字的程序，那它会短得多。沿途我们会发展许多关于神经网络的关键想法，包括两类重要的人工神经元（感知机和 Sigmoid 神经元），以及神经网络的标准学习算法——随机梯度下降。我会重点解释「为什么这样做」，帮你建立直觉；这比只讲机械步骤要长，但能带来更深的理解。到本章结束时，你将能理解什么是深度学习，以及它为什么重要。

## 感知机

什么是神经网络？先从一种人工神经元讲起：**感知机**（perceptron）。感知机由 Frank Rosenblatt 等人在 20 世纪 50—60 年代提出，受 Warren McCulloch 和 Walter Pitts 更早工作的启发。今天更常用的是 Sigmoid 神经元；但要理解 Sigmoid 神经元为什么这样定义，值得先理解感知机。

感知机接收若干二进制输入 $x_1,x_2,\ldots$，产生一个二进制输出：

![感知机模型](assets/chapter-1/tikz0.png)

你可以把感知机想成一个「通过权衡证据来做决定」的装置。举个不太现实但容易理解的例子：假设周末城市里有一场奶酪节，你想决定去不去。你可以权衡三个因素：

1. 天气好吗？
2. 你的伴侣想一起去吗？
3. 节庆地点离公共交通近吗？（你没有车。）

假设你极其热爱奶酪，即使伴侣不想去、交通不便也愿意去；但你非常讨厌坏天气，天气不好就绝不去。可以用感知机建模：给天气权重 $w_1=6$，另外两个条件权重 $w_2=2$、$w_3=2$，阈值设为 $5$。这样，天气好时输出 $1$，天气不好时输出 $0$；伴侣和交通几乎不影响结果。

改变权重和阈值，就能得到不同的决策模型。比如阈值设为 $3$，那么天气好，或者「交通近且伴侣愿意去」时，感知机都会输出 $1$。降低阈值意味着你更愿意去。

感知机当然不是人类决策的完整模型，但这个例子说明它能权衡不同证据。由许多感知机组成的网络，可以做出相当微妙的决定：

![感知机网络](assets/chapter-1/tikz1.png)

顺便说明：前面说感知机只有一个输出，上图却像有多个输出。实际上仍然是单输出；多条箭头只是表示同一个输出被送入多个后续感知机，比画一条分叉线更清爽。

把感知机写得更简洁。条件 $\sum_j w_j x_j > \text{threshold}$ 很笨重，可以做两个记号上的改变。第一，把 $\sum_j w_j x_j$ 写成点积 $w\cdot x\equiv\sum_j w_j x_j$，其中 $w$、$x$ 分别是权重和输入向量。第二，把阈值移到不等式另一边，用感知机的**偏置** $b\equiv-\text{threshold}$ 代替它。于是感知机规则可以写成：

$$
\text{output}=\begin{cases}
0 & \text{if } w\cdot x+b\le 0\\
1 & \text{if } w\cdot x+b>0
\end{cases}
$$

*（式 2）*

偏置可以理解为「让感知机输出 $1$ 有多容易」。偏置很大，感知机很容易「点火」；偏置很负，就很难输出 $1$。引入偏置只是记号上的小改动，但后面会带来更多简化；所以全书不再使用阈值，而一直使用偏置。

感知机还可以计算基本的逻辑函数，比如 **AND**、**OR**、**NAND**。以 **NAND** 为例，一个两输入感知机，两个权重都是 $-2$，偏置为 $3$：

![NAND 感知机](assets/chapter-1/tikz2.png)

**NAND** 是通用逻辑门：用 NAND 门可以搭出任何计算。因此，感知机网络也能模拟任意逻辑电路。例如，用 NAND 门搭一个两位加法器，需要计算按位和 $x_1\oplus x_2$，以及进位 $x_1x_2$：

![加法器一](assets/chapter-1/tikz3.png)

![加法器二](assets/chapter-1/tikz4.png)

![加法器三](assets/chapter-1/tikz5.png)

![加法器四](assets/chapter-1/tikz6.png)

![加法器五](assets/chapter-1/tikz7.png)

这个例子说明，感知机网络可以模拟包含许多 NAND 门的电路；既然 NAND 是通用的，感知机网络也是通用的。这既让人安心——感知机网络和其他计算设备一样强大；又让人失望——这似乎只说明感知机是「另一种 NAND 门」，没什么新鲜。

但情况比这好。我们可以设计**学习算法**，自动调整人工神经元网络的权重和偏置，而不需要程序员直接干预。这样，神经网络就不再是手工搭电路，而是能从数据中学会解决问题——有时是传统电路极难直接设计的问题。

## Sigmoid 神经元

学习算法听起来很棒，但怎么为神经网络设计这样的算法？假设有一个感知机网络，输入是手写数字图像的原始像素，我们希望它学会权重和偏置，从而正确分类。先设想：如果对某个权重（或偏置）做一点小改变，网络的输出也只发生一点小改变，会怎样？

![小改变](assets/chapter-1/tikz8.png)

如果这个性质成立，我们就可以利用它：网络把一张图误判成 8，而正确是 9；那就找出让权重和偏置小幅改变、使输出更接近「9」的方向，反复调整。网络就在学习。

但感知机不具备这个性质。单个感知机的权重或偏置稍微一变，输出可能从 $0$ 完全翻到 $1$，进而让整个网络的行为以难以控制的方式彻底改变。这样一来，就很难「逐步」调整权重和偏置，让网络慢慢变好。

解决办法是引入一种新的人工神经元：**Sigmoid 神经元**。它和感知机相似，但权重和偏置的小变化只会引起输出的小变化。这正是让网络可学习的关键。

![Sigmoid 神经元](assets/chapter-1/tikz9.png)

Sigmoid 神经元的输入可以是任意实数，输出在 $0$ 到 $1$ 之间。它的输出由

$$
\sigma(z)=\frac{1}{1+e^{-z}}
$$

给出，其中 $z\equiv w\cdot x+b$。这个函数叫 Sigmoid 函数，也叫 logistic 曲线。它的形状是一个平滑的 S 形：$z$ 很大且为正时，$e^{-z}\approx0$，$\sigma(z)\approx1$；$z$ 很负时，$e^{-z}\to\infty$，$\sigma(z)\approx0$。只有在 $z$ 接近 $0$ 时，它才明显偏离阶跃函数。

换句话说，Sigmoid 神经元像一个「平滑版的感知机」。真正重要的不是 $\sigma$ 的精确形式，而是它的**平滑性**：权重和偏置的小变化 $\Delta w_j$、$\Delta b$，只会引起输出的小变化 $\Delta\text{output}$。微积分告诉我们：

$$
\Delta\text{output}\approx\sum_j\frac{\partial\,\text{output}}{\partial w_j}\Delta w_j+\frac{\partial\,\text{output}}{\partial b}\Delta b.
$$

*（式 5）*

不要被偏导数吓到。这个式子说的其实是一件很简单、也是好消息的事：$\Delta\text{output}$ 是权重和偏置变化的**线性函数**。因此，选择小的权重/偏置变化来实现任意期望的小输出变化，很容易。Sigmoid 神经元在定性行为上很像感知机，但让我们更容易看清「改变权重和偏置会如何改变输出」。

Sigmoid 神经元的输出不只有 $0$ 或 $1$，而是 $0$ 到 $1$ 之间的任意实数，比如 $0.173\ldots$、$0.689\ldots$。这有时很有用，比如用输出表示图像像素的平均亮度。但有时也麻烦：如果我们只想要「是 9」或「不是 9」，可以约定输出至少 $0.5$ 表示「是 9」，小于 $0.5$ 表示「不是 9」。书中使用这类约定时会明确说明。

### 练习

1. **用 Sigmoid 神经元模拟感知机（一）**：取一个感知机网络的所有权重和偏置，统一乘以正数 $c>0$。证明网络行为不变。
2. **用 Sigmoid 神经元模拟感知机（二）**：沿用上题设置，并固定网络输入。假设对每个感知机都有 $w\cdot x+b\neq0$。把所有感知机换成 Sigmoid 神经元，权重和偏置乘以 $c>0$。证明当 $c\to\infty$ 时，Sigmoid 网络的行为与感知机网络完全一致。如果某个感知机满足 $w\cdot x+b=0$，这个结论为什么会失效？

## 神经网络的架构

下一节会介绍一个能不错地分类手写数字的网络。先说明一些术语。假设有这样一个网络：

![网络架构一](assets/chapter-1/tikz10.png)

![网络架构二](assets/chapter-1/tikz11.png)

输入层和输出层的设计通常比较直接。比如判断一张图是不是 9：可以把 $64\times64$ 灰度图像的像素强度编码进输入神经元，共 $4{,}096=64\times64$ 个输入，强度缩放到 $0$ 到 $1$；输出层只有一个神经元，小于 $0.5$ 表示「不是 9」，大于 $0.5$ 表示「是 9」。

隐藏层的设计则更像一门艺术，很难用几条简单规则概括。研究者发展了许多启发式方法，比如如何在隐藏层数量和训练时间之间权衡。后面的章节会遇到一些。

到目前为止，我们讨论的都是「一层的输出作为下一层的输入」的网络，这叫**前馈**神经网络：没有回路，信息始终向前流动。如果有回路，Sigmoid 函数的输入就会依赖输出，很难解释，所以不允许。

不过，也有允许反馈回路的人工神经网络模型，叫[循环神经网络](https://en.wikipedia.org/wiki/Recurrent_neural_network)。在这种模型里，神经元会在一段有限时间内放电，然后安静下来；放电可以刺激其他神经元稍后放电，形成一连串活动。因为一个神经元的输出只影响它未来的输入，而不是瞬间影响，所以回路不会造成问题。

循环神经网络的影响力不如前馈网络，部分原因是其学习算法（至少到目前为止）不够强大。但它们仍然非常有趣，在精神上更接近大脑的工作方式，也可能解决一些前馈网络很难解决的问题。为了控制范围，本书主要讨论更常用的前馈网络。

## 一个识别手写数字的简单网络

回到手写识别。识别多位数字可以拆成两个子问题：先把包含多个数字的图像分割成单个数字的图像，再对每个数字分类。

![多位数字](assets/chapter-1/digits-2.png)

![分割后的数字](assets/chapter-1/digits_separate.png)

![第一个数字](assets/chapter-1/mnist_first_digit.png)分割本身也不简单，但一旦有了好的单数字分类器，就可以用「试多种分割方案，看分类器是否自信」等办法解决。我们专注于第二个问题：识别单个手写数字。

用一个三层神经网络：

![三层网络](assets/chapter-1/tikz12.png)

输入层有 $784=28\times28$ 个神经元，对应 $28\times28$ 像素图像的灰度值（$0.0$ 白，$1.0$ 黑）。第二层是隐藏层，设 $n$ 个神经元；图中示例 $n=15$。输出层有 $10$ 个神经元，编号 $0$ 到 $9$；哪个神经元激活值最高，网络就判断输入是哪个数字。

为什么用 $10$ 个输出，而不是用 $4$ 个神经元编码二进制？$4$ 个神经元足够表示 $16$ 种状态，覆盖 $10$ 个数字。经验上，$10$ 个输出的网络在这个问题上学习得更好。直觉是：如果隐藏层神经元检测「左上角有圈」「中间有竖线」等局部形状，那么 $10$ 个输出中每个神经元可以直接对应一个数字，把相关形状的证据加起来；而 $4$ 位二进制的高位与这些局部形状没有自然对应关系。

![左上角特征](assets/chapter-1/mnist_top_left_feature.png)

![其他局部特征](assets/chapter-1/mnist_other_features.png)

![完整的 0](assets/chapter-1/mnist_complete_zero.png)当然，这只是启发式，不是定理。

### 练习

给上面的三层网络再加一层，把原来的 $10$ 个输出转换成二进制表示。假设原输出层中正确数字的激活值至少 $0.99$，错误数字小于 $0.01$。为新输出层找一组权重和偏置。

![二进制输出层](assets/chapter-1/tikz13.png)

## 用梯度下降学习

有了网络结构，它怎么学习？首先需要训练数据。我们用 [MNIST 数据集](http://yann.lecun.com/exdb/mnist/)，包含几万张扫描的手写数字图像及正确分类。MNIST 是 NIST（美国国家标准与技术研究院）收集的两个数据集的修改子集。下面是一些 MNIST 图像：

![MNIST 数字](assets/chapter-1/digits_separate-2.png)

MNIST 原始分为两部分：$60{,}000$ 张训练图像，来自 250 人（一半是美国人口普查局员工，一半是高中生），$28\times28$ 灰度；$10{,}000$ 张测试图像，来自另一组 250 人。测试集用来评估网络对「没见过的人」的书写识别得有多好。

本书后续还会把 $60{,}000$ 张训练图再分成 **$50{,}000$ 张训练集**和 **$10{,}000$ 张验证集**：验证集用来调超参数，本章暂时不用；后文说「训练数据」时，指的是这 $50{,}000$ 张，而不是原始的 $60{,}000$ 张。

用 $x$ 表示一个训练输入，把它看成 $784$ 维向量；用 $y=y(x)$ 表示期望输出，一个 $10$ 维向量。比如图像是 6，则 $y(x)=(0,0,0,0,0,0,1,0,0,0)^T$。

我们希望找到权重和偏置，使网络输出在所有训练输入上接近 $y(x)$。为此定义**代价函数**：

$$
C(w,b)\equiv\frac{1}{2n}\sum_x\|y(x)-a\|^2.
$$

*（式 6）*

其中 $w$ 是所有权重，$b$ 是所有偏置，$n$ 是训练样本数，$a$ 是输入 $x$ 时网络的输出向量。这个函数叫**二次代价函数**，也叫均方误差（MSE）。它非负；当所有训练样本的 $a$ 都接近 $y(x)$ 时，$C$ 接近 $0$。训练目标就是最小化 $C(w,b)$。

为什么用二次代价，而不是直接最大化分类正确的数量？因为「正确分类的数量」对权重和偏置不是光滑函数：微调权重往往根本不改变分类结果，很难指导如何调整。二次代价是光滑的，容易判断怎样的小调整能让代价下降。先最小化代价，再考察分类准确率。

为什么偏偏用二次函数？这确实有点「临时」；后面会重新讨论代价函数并做修改。但二次代价是一个好的起点，先用它把梯度下降讲清楚。

现在暂时忘掉神经网络的具体结构，只把它看成一个多变量函数 $C(v)$，想办法最小化。把 $C$ 想象成两个变量 $v_1,v_2$ 的函数，像一片山谷：

![山谷](assets/chapter-1/valley.png)

我们想找到谷底。对于简单的函数，可以直接看图；但一般函数变量很多，无法靠眼睛。用微积分求解析最小值，在变量很少时也许可行，但神经网络有成千上万甚至几十亿个参数，解析求解不现实。

一个漂亮的类比是：想象一个小球从山坡滚下，最终滚到谷底。我们随机选一个起点，模拟小球滚动。为此需要知道 $C$ 的局部「形状」，也就是导数。

不过我们不是要真的写物理模拟。与其考虑摩擦、重力，不如问：如果让我们制定一套「小球运动定律」，让小球总能滚到谷底，该怎么做？

把小球沿 $v_1$ 方向移动 $\Delta v_1$，沿 $v_2$ 方向移动 $\Delta v_2$。微积分告诉我们：

$$
\Delta C\approx\frac{\partial C}{\partial v_1}\Delta v_1+\frac{\partial C}{\partial v_2}\Delta v_2.
$$

*（式 7）*

定义变化向量 $\Delta v\equiv(\Delta v_1,\Delta v_2)^T$，以及 $C$ 的**梯度**：

$$
\nabla C\equiv\left(\frac{\partial C}{\partial v_1},\frac{\partial C}{\partial v_2}\right)^T.
$$

*（式 8）*

于是

$$
\Delta C\approx\nabla C\cdot\Delta v.
$$

*（式 9）*

这个式子说明 $\nabla C$ 把 $v$ 的变化和 $C$ 的变化联系起来，配得上「梯度」这个名字。更重要的是，它告诉我们如何选 $\Delta v$ 让 $\Delta C$ 为负。取

$$
\Delta v=-\eta\nabla C,
$$

*（式 10）*

其中 $\eta$ 是一个小的正数，叫**学习率**。代入可得 $\Delta C\approx-\eta\|\nabla C\|^2$，只要 $\nabla C\neq0$，$\Delta C$ 就是负的。于是更新规则是：

$$
v\to v'=v-\eta\nabla C.
$$

*（式 11）*

反复计算梯度、朝相反方向走，就像让小球不断滚下山坡：

![小球滚下山谷](assets/chapter-1/valley_with_ball.png)

这和真实物理不同：真实小球有动量，可能冲过山坡甚至短暂上坡；我们的规则只是「现在就往下走」。但对寻找最小值来说，这已经很好用。

学习率要选得足够小，才能保证线性近似成立；太大可能让代价反而上升。对多变量函数 $C(v_1,\ldots,v_m)$，同样的推导给出

$$
\Delta C\approx\nabla C\cdot\Delta v,\qquad
\nabla C\equiv\left(\frac{\partial C}{\partial v_1},\ldots,\frac{\partial C}{\partial v_m}\right)^T,
$$

*（式 12–13）*

以及同样的更新规则

$$
v\to v'=v-\eta\nabla C.
$$

*（式 15）*

这个规则就是梯度下降。它不总能找到全局最小值，后面会讨论失败的情况；但实践中往往非常有效。

从另一个角度看，梯度下降还是在「固定步长下让 $C$ 下降最多」的最优策略：在约束 $\|\Delta v\|=\epsilon$ 下，使 $\nabla C\cdot\Delta v$ 最小化的方向正是 $-\nabla C$。所以梯度下降可以看成每一步都朝「立即下降最多」的方向迈一小步。

### 练习

1. 证明上一段的结论。提示：如果不熟悉，可以先了解柯西—施瓦茨不等式。
2. 上面讲了两个变量和多变量的梯度下降。如果 $C$ 只有一个变量呢？你能给一维情形下的梯度下降一个几何解释吗？

把梯度下降用到神经网络：用

$$
w_k\to w_k'=w_k-\eta\frac{\partial C}{\partial w_k},\qquad
b_l\to b_l'=b_l-\eta\frac{\partial C}{\partial b_l}
$$

*（式 16）*

反复更新权重和偏置，就能「滚下山」，找到代价函数的最小值。

但直接在全部训练样本上计算梯度很慢。为此用**随机梯度下降**（SGD）：随机抽取一小批训练样本，称为 mini-batch，用这批样本估计整体梯度。

设 mini-batch 有 $m$ 个样本 $X_1,\ldots,X_m$。只要 $m$ 足够大，就有

$$
\frac{1}{m}\sum_{j=1}^m\nabla C_{X_j}\approx\frac{1}{n}\sum_x\nabla C_x=\nabla C.
$$

*（式 19）*

于是每次只用 mini-batch 更新：

$$
w_k\to w_k'=w_k-\frac{\eta}{m}\sum_j\frac{\partial C_{X_j}}{\partial w_k},\qquad
b_l\to b_l'=b_l-\frac{\eta}{m}\sum_j\frac{\partial C_{X_j}}{\partial b_l}.
$$

*（式 20）*

遍历完整个训练集叫一个 **epoch**，然后重新打乱、开始下一个 epoch。

可以把 SGD 想成民意调查：抽样一小批人比举行完整选举容易得多。MNIST 有 $60{,}000$ 个样本；如果 mini-batch 取 $10$，估计梯度的速度可提高约 $6{,}000$ 倍。估计不完美，会有统计波动，但我们只需要大致方向正确，不需要精确梯度。SGD 是本书后续学习技术的基础。

### 练习

- 极端情况下，mini-batch 大小为 1：每来一个训练样本就更新一次权重和偏置，这叫**在线学习**（online / incremental learning）。与 mini-batch 大小为 $20$ 的 SGD 相比，在线学习有一个优点和一个缺点，请各举一个。

最后，不必被「高维空间」吓到。代价函数确实定义在成千上万维的空间里，但即使是职业数学家，也很少能真正「看见」四维。大家用的是代数表示和其他思维工具，而不是硬在脑中画图。我们上面用 $\Delta C\approx\nabla C\cdot\Delta v$ 做代数推理，就是一个例子。掌握一整套这样的工具后，你也能相当好地在高维中思考。

## 实现我们的网络

下面用 Python 2.7 写一个 74 行的程序，用 SGD 和 MNIST 训练网络。先克隆代码仓库获取数据：

```bash
git clone https://github.com/mnielsen/neural-networks-and-deep-learning.git
```

核心是 network.py。它定义 Network 类：用 sizes 指定每层神经元数，随机初始化权重和偏置；feedforward 计算输出；SGD 执行小批量训练；update_mini_batch 对每个 mini-batch 计算梯度并更新；backprop 用反向传播计算单个样本的梯度；evaluate 统计测试准确率。

```python
"""
network.py
~~~~~~~~~~

A module to implement the stochastic gradient descent learning
algorithm for a feedforward neural network.  Gradients are calculated
using backpropagation.  Note that I have focused on making the code
simple, easily readable, and easily modifiable.  It is not optimized,
and omits many desirable features.
"""

#### Libraries
# Standard library
import random

# Third-party libraries
import numpy as np

class Network(object):

    def __init__(self, sizes):
        """The list ``sizes`` contains the number of neurons in the
        respective layers of the network.  For example, if the list
        was [2, 3, 1] then it would be a three-layer network, with the
        first layer containing 2 neurons, the second layer 3 neurons,
        and the third layer 1 neuron.  The biases and weights for the
        network are initialized randomly, using a Gaussian
        distribution with mean 0, and variance 1.  Note that the first
        layer is assumed to be an input layer, and by convention we
        won't set any biases for those neurons, since biases are only
        ever used in computing the outputs from later layers."""
        self.num_layers = len(sizes)
        self.sizes = sizes
        self.biases = [np.random.randn(y, 1) for y in sizes[1:]]
        self.weights = [np.random.randn(y, x)
                        for x, y in zip(sizes[:-1], sizes[1:])]

    def feedforward(self, a):
        """Return the output of the network if ``a`` is input."""
        for b, w in zip(self.biases, self.weights):
            a = sigmoid(np.dot(w, a)+b)
        return a

    def SGD(self, training_data, epochs, mini_batch_size, eta,
            test_data=None):
        """Train the neural network using mini-batch stochastic
        gradient descent.  The ``training_data`` is a list of tuples
        ``(x, y)`` representing the training inputs and the desired
        outputs.  The other non-optional parameters are
        self-explanatory.  If ``test_data`` is provided then the
        network will be evaluated against the test data after each
        epoch, and partial progress printed out.  This is useful for
        tracking progress, but slows things down substantially."""
        if test_data: n_test = len(test_data)
        n = len(training_data)
        for j in xrange(epochs):
            random.shuffle(training_data)
            mini_batches = [
                training_data[k:k+mini_batch_size]
                for k in xrange(0, n, mini_batch_size)]
            for mini_batch in mini_batches:
                self.update_mini_batch(mini_batch, eta)
            if test_data:
                print "Epoch {0}: {1} / {2}".format(
                    j, self.evaluate(test_data), n_test)
            else:
                print "Epoch {0} complete".format(j)

    def update_mini_batch(self, mini_batch, eta):
        """Update the network's weights and biases by applying
        gradient descent using backpropagation to a single mini batch.
        The ``mini_batch`` is a list of tuples ``(x, y)``, and ``eta``
        is the learning rate."""
        nabla_b = [np.zeros(b.shape) for b in self.biases]
        nabla_w = [np.zeros(w.shape) for w in self.weights]
        for x, y in mini_batch:
            delta_nabla_b, delta_nabla_w = self.backprop(x, y)
            nabla_b = [nb+dnb for nb, dnb in zip(nabla_b, delta_nabla_b)]
            nabla_w = [nw+dnw for nw, dnw in zip(nabla_w, delta_nabla_w)]
        self.weights = [w-(eta/len(mini_batch))*nw
                        for w, nw in zip(self.weights, nabla_w)]
        self.biases = [b-(eta/len(mini_batch))*nb
                       for b, nb in zip(self.biases, nabla_b)]

    def backprop(self, x, y):
        """Return a tuple ``(nabla_b, nabla_w)`` representing the
        gradient for the cost function C_x.  ``nabla_b`` and
        ``nabla_w`` are layer-by-layer lists of numpy arrays, similar
        to ``self.biases`` and ``self.weights``."""
        nabla_b = [np.zeros(b.shape) for b in self.biases]
        nabla_w = [np.zeros(w.shape) for w in self.weights]
        # feedforward
        activation = x
        activations = [x] # list to store all the activations, layer by layer
        zs = [] # list to store all the z vectors, layer by layer
        for b, w in zip(self.biases, self.weights):
            z = np.dot(w, activation)+b
            zs.append(z)
            activation = sigmoid(z)
            activations.append(activation)
        # backward pass
        delta = self.cost_derivative(activations[-1], y) * \
            sigmoid_prime(zs[-1])
        nabla_b[-1] = delta
        nabla_w[-1] = np.dot(delta, activations[-2].transpose())
        # Note that the variable l in the loop below is used a little
        # differently to the notation in Chapter 2 of the book.  Here,
        # l = 1 means the last layer of neurons, l = 2 is the
        # second-last layer, and so on.  It's a renumbering of the
        # scheme in the book, used here to take advantage of the fact
        # that Python can use negative indices in lists.
        for l in xrange(2, self.num_layers):
            z = zs[-l]
            sp = sigmoid_prime(z)
            delta = np.dot(self.weights[-l+1].transpose(), delta) * sp
            nabla_b[-l] = delta
            nabla_w[-l] = np.dot(delta, activations[-l-1].transpose())
        return (nabla_b, nabla_w)

    def evaluate(self, test_data):
        """Return the number of test inputs for which the neural
        network outputs the correct result. Note that the neural
        network's output is assumed to be the index of whichever
        neuron in the final layer has the highest activation."""
        test_results = [(np.argmax(self.feedforward(x)), y)
                        for (x, y) in test_data]
        return sum(int(x == y) for (x, y) in test_results)

    def cost_derivative(self, output_activations, y):
        """Return the vector of partial derivatives \partial C_x /
        \partial a for the output activations."""
        return (output_activations-y)

#### Miscellaneous functions
def sigmoid(z):
    """The sigmoid function."""
    return 1.0/(1.0+np.exp(-z))

def sigmoid_prime(z):
    """Derivative of the sigmoid function."""
    return sigmoid(z)*(1-sigmoid(z))
```

代码故意写得简单、易读、易改，没有做性能优化。完整代码和数据加载器 mnist_loader.py 都在书附带的 GitHub 仓库里。mnist_loader 负责读取 MNIST 的 pickle/gzip 文件，把图像转换成网络需要的向量格式。

训练示例：用 $30$ 个隐藏神经元、$30$ 个 epoch、mini-batch 大小 $10$、学习率 $3.0$，测试准确率约 $95.42\%$。把隐藏神经元增加到 $100$ 个，准确率可以到 $96\%$ 以上；继续调整结构和超参数，还能更好。这个结果并不完美，但已经说明：几十行代码、没有专用库，神经网络就能从像素中学会识别手写数字。

你可能会遇到一些识别得很差的图像，比如下面这些：

![容易出错的数字](assets/chapter-1/mnist_2_and_1.png)

![非常难认的数字](assets/chapter-1/mnist_really_bad_images.png)

这些例子说明，即使是简单的神经网络，也会在模糊、倾斜或书写奇怪的数字上犯错。后面的章节会讨论如何改进。

## 走向深度学习

我们的网络表现不错，但这种表现有点神秘：权重和偏置是自动学出来的，我们并不立刻理解网络为什么这样分类。能不能找到一些原理，理解它在做什么，并做得更好？

把问题说得更尖锐些：假设几十年后，神经网络真的通向人工智能。我们会理解这样的智能网络如何工作吗？还是说，网络对我们完全不透明，权重和偏置都是自动学出来的，我们既不懂大脑，也不懂人工智能？

回到本章开头对人工神经元的解释：它是在权衡证据。假设要判断一张图是不是人脸：

[![袋鼠](assets/chapter-1/Kangaroo.JPG)](https://commons.wikimedia.org/wiki/File:Kangaroo_ST_03.JPG) [![童年爱因斯坦](assets/chapter-1/Einstein_crop.jpg)](https://commons.wikimedia.org/wiki/File:Albert_Einstein_at_the_age_of_three_(1882).jpg) [![哈勃深场](assets/chapter-1/hubble.jpg)](https://commons.wikimedia.org/wiki/File:The_Hubble_eXtreme_Deep_Field.jpg)

我们可以像识别数字那样，把像素输入网络，用一个输出神经元表示「是脸 / 不是脸」。如果不使用学习算法，而是手工设计网络，可以先把问题拆成子问题：左上角有眼睛吗？右上角有眼睛吗？中间有鼻子吗？下方中间有嘴吗？顶部有头发吗？如果多个问题的答案是「有」或「可能有」，就判断是人脸；多数为「没有」，就判断不是。

这个启发式很粗糙：人可能秃头，脸可能只露出一部分或倾斜，特征会被遮挡。但它提示我们：如果能用神经网络解决这些子问题，也许可以把子网络组合起来做人脸检测。下面是一个可能的架构（矩形表示子网络），它不是为了实际解决人脸检测，而是帮助建立「网络如何工作」的直觉：

![人脸检测的分层网络](assets/chapter-1/tikz14.png)

子网络还可以继续分解。比如「左上角有眼睛吗？」可以拆成「有眉毛吗？」「有睫毛吗？」「有虹膜吗？」等。这些子网络又可以继续拆，直到问题简单到可以直接由连接原始像素的单个神经元回答，比如「图像某个位置有没有某种简单形状」。

![眼睛的子网络](assets/chapter-1/tikz15.png)

最终，网络把一个复杂问题——这张图是不是人脸——拆成许多在像素级别就能回答的简单问题。它通过许多层来实现：浅层回答非常具体、简单的问题，深层逐步构建越来越复杂、抽象的概念。具有这种多层结构（两个或更多隐藏层）的网络，叫**深度神经网络**。

当然，我还没说如何递归地分解子网络。手工设计权重和偏置不现实；我们希望通过学习算法，让网络从训练数据中自动学出权重和偏置，也就是学出概念层级。20 世纪 80—90 年代，研究者尝试用 SGD 和反向传播训练深层网络，但除了少数特殊结构，效果不好：网络能学，但太慢，实践中往往慢到没用。

2006 年以来，一系列技术让深层网络的学习成为可能。这些**深度学习**技术仍基于 SGD 和反向传播，但引入了新想法，使训练更深、更大的网络成为现实。如今人们经常训练 $5$ 到 $10$ 个隐藏层的网络，而它们在许多问题上比只有单个隐藏层的「浅层」网络表现好得多。原因正是深层网络能构建复杂的概念层级。

这有点像传统编程语言用模块化设计和抽象来构建复杂程序。把深层网络和浅层网络相比，有点像把「支持函数调用」的编程语言和「不支持函数调用」的简化语言相比。抽象在神经网络里的形式和传统编程不同，但同样重要。

---

*来源：[Using neural nets to recognize handwritten digits](https://web.archive.org/web/20260106084348/http://neuralnetworksanddeeplearning.com/chap1.html)，Michael Nielsen，Determination Press，2015。根据 CC BY-NC 3.0 许可翻译，非商业用途。*
