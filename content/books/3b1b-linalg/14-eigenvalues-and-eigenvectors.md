# 特征向量与特征值

特征值和特征向量是线性代数中最重要的概念之一，但它们到底是什么？

*2016 年 9 月 15 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=PFDu9oVAE-g)*

> 上次我问：『数学对你意味着什么？』有人回答：『对数字的操作，对结构的操作。』那如果我问音乐对你意味着什么，你会回答『对音符的操作』吗？
>
> \- Serge Lang

特征向量和特征值是很多学生觉得特别不直观的主题。『我们为什么要做这个？』『这到底意味着什么？』这类问题，常常在计算的海洋里漂着，得不到回答。我在这个系列里更新章节时，很多观众留言说特别期待把这个主题可视化。

我猜原因并不在于「特征」相关的东西特别复杂或讲得不好。事实上，它相对直接，大多数教材也讲得不错。问题在于：只有当你对前面许多主题建立了扎实的视觉理解，它才真正说得通。最重要的是，你要会把矩阵看成线性变换；此外还要熟悉行列式、线性方程组和基变换。对特征值的困惑，通常更多来自这些基础中的某一个不牢，而不是特征向量和特征值本身。

## 一个例子

先考虑二维中的某个线性变换，就像这里展示的。

![线性变换](assets/eigenvalues/an-example/LinearTransformation.light.svg)

它把基向量 $\hat{\imath}$ 送到 $\left[\begin{array}{c}3\\0\end{array}\right]$，把 $\hat{\jmath}$ 送到 $\left[\begin{array}{c}1\\2\end{array}\right]$，所以用矩阵 $\left[\begin{array}{cc}3&1\\0&2\end{array}\right]$ 表示。现在关注它对某个向量的作用，并想想这个向量的张成空间——穿过原点和它箭尖的那条直线。

![向量被撞离张成空间](assets/eigenvalues/an-example/VectorGetsKnockedOffSpan.light.svg)

大多数向量在变换中会被撞离那条直线。一个向量恰好落在自己张成的直线上，看起来会非常巧合。但确实有一些特殊向量，会留在自己的张成空间里，也就是说，矩阵对它们的作用只是像标量一样拉伸或压缩。

![向量留在张成空间上](assets/eigenvalues/an-example/VectorRemainsOnSpan.light.svg)

在这个例子里，基向量 $\hat{\imath}$ 就是这样的特殊向量。$\hat{\imath}$ 的张成空间是 $x$ 轴；从矩阵第一列可以看出，$\hat{\imath}$ 移动到自己的 $3$ 倍，仍然在 $x$ 轴上。更重要的是，由于线性变换的性质，$x$ 轴上的任何其他向量也只会被拉伸 $3$ 倍，因此留在自己的张成空间里。

![x 轴上的向量留在张成空间上](assets/eigenvalues/an-example/VectorOnXAxisRemainsOnSpan.light.svg)

还有一个更隐蔽的向量，也在这个变换中留在自己的张成空间里：$\left[\begin{array}{c}1\\-1\end{array}\right]$。它最终被拉伸 $2$ 倍。同样，线性性意味着这条对角线上的任何其他向量也只会被拉伸 $2$ 倍。

![对角线上向量的拉伸](assets/eigenvalues/an-example/VectorRemainsOnSpanWithTex.light.svg)

对这个变换来说，具有「留在自己张成空间」这一特殊性质的向量就这些：$x$ 轴上被拉伸 $3$ 倍的向量，以及这条对角线上被拉伸 $2$ 倍的向量。任何其他向量都会在变换中受到一定旋转，被撞离它张成的直线。

![所有留在张成空间上的向量](assets/eigenvalues/an-example/VectorsThatRemainOnSpan.light.svg)

这些特殊向量叫做变换的「特征向量」；每个特征向量都对应一个「特征值」，也就是它在变换中被拉伸或压缩的倍数。在这个例子里，$x$ 轴上的向量是特征值为 $3$ 的特征向量，对角线上的向量是特征值为 $2$ 的特征向量。

![特征向量与特征值](assets/eigenvalues/an-example/EigenvectorsAndEigenvalues.light.svg)

当然，拉伸还是压缩并没有特殊之处，这些特征值恰好为正也没有。另一个例子里，特征值可以是 $-\frac12$，意味着那个向量被翻转并压缩到原来的 $\frac12$；关键在于它留在自己张成的直线上，没有被旋转出去。

![特征值为 -1/2 的例子](assets/eigenvalues/an-example/AnotherExampleVectorRemainsOnSpan.light.svg)

*特征值为 $-\frac12$ 的特征向量。*

## 三维旋转轴

想初步感受一下这为什么有用，考虑某个三维旋转。如果你能找到这个旋转的一个特征向量——一个留在自己张成空间里的向量——你就找到了旋转轴。

![旋转轴就是特征向量](assets/eigenvalues/3d-rotational-axis/AxisOfRotationEigenvector.light.svg)

用「旋转轴 + 旋转角度」来理解三维旋转，比盯着这个变换对应的完整 $3\times3$ 矩阵容易得多。

![完整的 3x3 矩阵](assets/eigenvalues/3d-rotational-axis/Full3x3Matrix.light.svg)

![旋转轴](assets/eigenvalues/3d-rotational-axis/AxisOfRotation.light.svg)

在这种情况下，对应的特征值必须是 $1$，因为三维旋转不拉伸也不压缩任何东西。

这是线性代数中经常出现的模式：对于任何由矩阵描述的线性变换，你可以把矩阵的列读成基向量的落点，从而理解它在做什么。但通常更好的办法——更不依赖你特定的坐标系——是找到特征向量和特征值，直击这个变换的核心。

## 关于计算

这里不会完整讲计算特征向量和特征值的方法，但会概述对概念理解最重要的计算思路。

用符号表示，特征向量和特征值的想法是这样的：$A$ 是表示某个变换的矩阵，$\vec{\mathbf{v}}$ 是特征向量，$\lambda$（lambda）是一个数，也就是对应的特征值。

![符号表示](assets/eigenvalues/notes-on-computation/SymbolicIdea.light.svg)

这个表达式说的是：矩阵向量乘积 $A\vec{\mathbf{v}}$，等同于把特征向量 $\vec{\mathbf{v}}$ 按特征值 $\lambda$ 缩放。

![符号表示的含义](assets/eigenvalues/notes-on-computation/SymbolicIdeaMeaning.light.svg)

求矩阵 $A$ 的特征向量和特征值，就是找使这个表达式成立的 $\mathbf{v}$ 和 $\lambda$。一开始会有点别扭：左边是矩阵向量乘法，右边是标量向量乘法。先把右边改写成某种矩阵向量乘法，用一个「把向量缩放 $\lambda$ 倍」的矩阵。

![改写标量乘法](assets/eigenvalues/notes-on-computation/RewriteScalarMultiplication.light.svg)

这个矩阵的列表示每个基向量发生了什么；每个基向量都被乘以 $\lambda$，所以矩阵对角线上是 $\lambda$，其他位置是 $0$。通常写成 $\lambda I$，其中 $I$ 是对角线为 $1$ 的单位矩阵。

![用单位矩阵改写](assets/eigenvalues/notes-on-computation/RewriteScalarMultiplicationIdentityMatrix.light.svg)

两边都写成矩阵向量乘法后，把右边减过来，并提取出 $\vec{\mathbf{v}}$。于是得到一个矩阵 $(A-\lambda I)$，我们要找一个向量 $\vec{\mathbf{v}}$，使这个新矩阵乘以它得到零向量。

![令其等于零](assets/eigenvalues/notes-on-computation/SymbolicSetEqualToZero.light.svg)

当 $\vec{\mathbf{v}}$ 是零向量时，这总是成立；但那很无聊，我们要的是非零特征向量。

### 行列式为零

看过第 5、6 章的观众会知道：一个矩阵与非零向量的乘积要变成零，唯一的可能是这个矩阵对应的变换把空间压进了更低维。而这种压缩对应矩阵的行列式为零。

![行列式为零的变换](assets/eigenvalues/notes-on-computation/ZeroDeterminantTransformation.light.svg)

具体来说，假设矩阵是 $\left[\begin{array}{cc}2&2\\1&3\end{array}\right]$，想象从每个对角元素中减去变量 $\lambda$。

![具体例子](assets/eigenvalues/notes-on-computation/ZeroDeterminantConcreteExample.light.svg)

想象拧动旋钮，改变 $\lambda$ 的值。$\lambda$ 变化时，矩阵变化，行列式也随之变化。

![不同的 λ](assets/eigenvalues/notes-on-computation/ZeroDeterminantConcreteExampleDifferentLambdas.light.svg)

目标是找到一个使行列式为零的 $\lambda$，也就是让调整后的变换压缩空间。在这个例子里，最佳位置出现在 $\lambda=1$。

![最佳位置](assets/eigenvalues/notes-on-computation/ZeroDeterminantConcreteExampleSweetSpot.light.svg)

记住 $\lambda$ 是与矩阵绑定的；换一个矩阵，$\lambda$ 可能就不是 $1$。当 $\lambda=1$ 时，矩阵 $A-\lambda I$ 把空间压到一条直线上，这意味着存在非零向量 $\mathbf{v}$，使 $(A-\lambda I)\mathbf{v}=0$。

我们关心这一点，是因为它意味着 $A\mathbf{v}=\lambda\mathbf{v}$；也就是说 $\mathbf{v}$ 是 $A$ 的特征向量，在变换 $A$ 中留在自己的张成空间里。在这个例子里，对应特征值是 $1$，所以它其实原地不动。

$$
\begin{aligned}
A\vec{\mathbf{v}}&=\lambda\vec{\mathbf{v}}\\
A\vec{\mathbf{v}}-\lambda I\vec{\mathbf{v}}&=0\\
(A-\lambda I)\vec{\mathbf{v}}&=0\\
\det(A-\lambda I)&=0
\end{aligned}
$$

暂停一下，确保这条推理让你觉得顺畅。

### 特征多项式

这个表达式——用给定矩阵减去 $\lambda$ 倍单位矩阵，把 $\lambda$ 看成变量，并令行列式为零——是特征值的基础。这正是引言里提到的那类东西。如果你没有扎实理解行列式，以及它为什么和「线性方程组有非零解」相关，这样的表达式会显得完全凭空出现。

回到开头的例子，矩阵是 $\left[\begin{array}{cc}3&1\\0&2\end{array}\right]$。

![特征多项式例子](assets/eigenvalues/notes-on-computation/CharacteristicPolynomialExample.light.svg)

要判断某个 $\lambda$ 是不是特征值，就从对角线减去它，再算行列式。

$$
\det\left(\begin{bmatrix}3-\lambda & 1 \\0 & 2-\lambda\end{bmatrix}\right)
$$

算出来，会得到一个关于 $\lambda$ 的二次多项式。

$$
\det\left(\begin{bmatrix}3-\lambda & 1 \\0 & 2-\lambda\end{bmatrix}\right)=(3-\lambda)(2-\lambda)
$$

只有当这个行列式为零时，$\lambda$ 才可能是特征值，所以可以断定特征值只有 $\lambda=2$ 和 $\lambda=3$。想看哪些特征向量对应这些特征值，比如 $\lambda=2$，就把这个值代进矩阵，解出哪些向量会被这个「对角线被改过」的矩阵送到零。

$$
\begin{bmatrix}3-2 & 1 \\0 & 2-2\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}0\\0\end{bmatrix}
$$

算一下就会发现，解是所有落在 $\left[\begin{array}{c}-1\\1\end{array}\right]$ 张成的对角线上的向量。这对应一个事实：原矩阵 $\left[\begin{array}{cc}3&1\\0&2\end{array}\right]$ 把这些向量拉伸 $2$ 倍。

![特征多项式与特征值](assets/eigenvalues/notes-on-computation/CharacteristicPolynomialEigenvalues.light.svg)

### 旋转

二维变换不一定有特征向量。例如，考虑旋转 $90$ 度。它没有任何特征向量，因为每个向量都被旋转出了自己的张成空间。

![旋转变换](assets/eigenvalues/notes-on-computation/RotationTransformation.light.svg)

如果真的去算 $90$ 度旋转的特征值，注意会发生什么。它的矩阵是 $\left[\begin{array}{cc}0&-1\\1&0\end{array}\right]$。从对角元素减去 $\lambda$，找行列式为零的时候。

$$
\det\left(\begin{bmatrix}-\lambda & -1 \\1 & -\lambda\end{bmatrix}\right)
=(-\lambda)(-\lambda)-(-1)(1)
=\lambda^2+1=0
$$

这里得到多项式 $\lambda^2+1$。它唯一的根是虚数 $i$ 和 $-i$。没有实数解，说明没有特征向量。

### 剪切

另一个有趣的例子是剪切。它固定 $\hat{\imath}$，把 $\hat{\jmath}$ 平移一格，所以矩阵是 $\left[\begin{array}{cc}1&1\\0&1\end{array}\right]$。

![剪切变换](assets/eigenvalues/notes-on-computation/ShearTransformation.light.svg)

$x$ 轴上的所有向量都是特征值为 $1$ 的特征向量，因为它们原地不动。事实上，这些就是全部特征向量。从对角线减去 $\lambda$ 再算行列式，得到 $(1-\lambda)^2$，它唯一的根是 $\lambda=1$。

$$
\det\left(\begin{bmatrix}1-\lambda & 1 \\0 & 1-\lambda\end{bmatrix}\right)
=(1-\lambda)^2=0
\quad\Rightarrow\quad
\lambda=1
$$

这与几何上看到的「所有特征向量特征值都是 $1$」一致。

![剪切的特征向量](assets/eigenvalues/notes-on-computation/ShearTransformationEigenvectors.light.svg)

### 缩放

也可能只有一个特征值，但特征向量不止一条直线那么多。一个简单的例子是把一切放大 $2$ 倍的矩阵。唯一的特征值是 $2$，但平面上的每个向量都是特征值为 $2$ 的特征向量。

![缩放变换](assets/eigenvalues/notes-on-computation/ScalingTransformation.light.svg)

*把所有东西放大 $2$ 倍。*

现在又是暂停、消化一下的好时机。

### 问题

**矩阵 $\left[\begin{array}{cc}3&2\\2&3\end{array}\right]$ 的特征值是什么？**

- $3$
- $5$
- $5$ 和 $1$
- $2$

**矩阵 $\left[\begin{array}{cc}2&1\\-1&2\end{array}\right]$ 的特征值是什么？**

- 没有实数特征值
- $2$
- $3$ 和 $1$
- $1$

**矩阵 $\left[\begin{array}{cc}-2&1\\0&-2\end{array}\right]$ 的特征值是什么？**

- 没有
- $2$
- $3$
- $-2$

## 在特征基中工作

最后讲「特征基」这个概念，它大量依赖上一章的想法。

看看如果基向量恰好是特征向量，会发生什么。例如，$\hat{\imath}$ 被缩放 $-1$ 倍，$\hat{\jmath}$ 被缩放 $2$ 倍。把它们的新坐标写成矩阵的列，会注意到这些倍数 $-1$ 和 $2$——也就是 $\hat{\imath}$、$\hat{\jmath}$ 的特征值——出现在对角线上，其他元素都是 $0$。

![两个基向量都是特征向量](assets/eigenvalues/working-in-an-eigenbasis/BothBasisVectorsAreEigenvectors.light.svg)

只要一个矩阵除了对角线之外全是零，就叫做「对角矩阵」；它的含义是：所有基向量都是特征向量，对角线上的元素就是对应的特征值。

$$
\begin{bmatrix}
-5 & 0 & 0 & 0 \\
0 & -2 & 0 & 0 \\
0 & 0 & -4 & 0 \\
0 & 0 & 0 & 4
\end{bmatrix}
$$

对角矩阵有不少好处。一个很大的好处是：把矩阵自己乘很多次时，计算更容易。

$$
\left(\begin{bmatrix}3&0\\0&2\end{bmatrix}\right)^n
=
\begin{bmatrix}3^n&0\\0&2^n\end{bmatrix}
$$

因为这种矩阵所做的，只是按某个特征值缩放每个基向量；把它施加 $100$ 次，就相当于把每个基向量按对应特征值的 $100$ 次方缩放。

$$
\begin{bmatrix}3&0\\0&2\end{bmatrix}^{100}
=
\begin{bmatrix}3^{100}&0\\0&2^{100}\end{bmatrix}
$$

对比一下，计算一个非对角矩阵的 $100$ 次方有多难。真的想一想：和简单地对元素取幂相比，那简直是噩梦！

### 基变换

当然，你很少会幸运到「基向量恰好就是特征向量」。但如果你的变换有很多特征向量，多到可以选出一组张成整个空间，那么你可以换坐标系，让这些特征向量成为基向量。

![用特征向量作基](assets/eigenvalues/working-in-an-eigenbasis/UseEigenVectorsAsBasis.light.svg)

上一章详细讲了基变换，这里快速回顾一下如何用不同坐标系表示一个变换。

取你想用作基的向量的坐标——这里就是两个特征向量——把这些坐标写成矩阵的列，得到基变换矩阵。把原变换夹在中间：右边乘基变换矩阵，左边乘逆基变换矩阵；结果就是同一个变换，但从新基向量坐标系的角度表示。

![基变换的三明治](assets/eigenvalues/working-in-an-eigenbasis/UseEigenVectorsAsBasisSandwich.light.svg)

用特征向量做这件事的关键在于：新矩阵一定是对角矩阵，对角线上是对应特征值；因为在这个坐标系里，基向量在变换中只是被缩放。

![基变换矩阵](assets/eigenvalues/working-in-an-eigenbasis/ChangeOfBasisMatrix.light.svg)

一组同时都是特征向量的基向量，叫做「特征基」。例如，如果要计算某个矩阵的 $100$ 次方，先换到特征基、在那个系统里算 $100$ 次方、再换回标准基，会容易得多。并非所有变换都能这么做：比如剪切就没有足够多的特征向量来张成整个空间。但只要找得到特征基，矩阵运算就会变得非常漂亮。

如果你愿意做一个小谜题，看看它在实际中如何运作、如何产生令人惊讶的结果，题目如下。会花点功夫，但我觉得你会喜欢。

### 特征向量谜题

取矩阵

$$
A=\begin{bmatrix}0&1\\1&1\end{bmatrix}
$$

先手算它的前几次幂：$A^2$、$A^3$ 等。你看到了什么规律？能解释为什么会出现这个规律吗？这可能会让你好奇：有没有高效的方法计算任意次幂 $A^n$？

已知这个矩阵的两个特征向量是

$$
\vec{\mathbf{v}}_1=\begin{bmatrix}\frac12(-1+\sqrt5)\\1\end{bmatrix},
\qquad
\vec{\mathbf{v}}_2=\begin{bmatrix}\frac12(-1-\sqrt5)\\1\end{bmatrix},
$$

试着找出一种方法：先换到特征基，算出 $A^n$ 在该基下的表示，再换回标准基。这个公式告诉了你什么？

### 谜题解答

先算前几次幂：

$$
A^2=\begin{bmatrix}1&1\\1&2\end{bmatrix},\quad
A^3=\begin{bmatrix}1&2\\2&3\end{bmatrix},\quad
A^4=\begin{bmatrix}2&3\\3&5\end{bmatrix},\quad
A^5=\begin{bmatrix}3&5\\5&8\end{bmatrix},\quad
A^6=\begin{bmatrix}5&8\\8&13\end{bmatrix}
$$

有两点很突出。第一，这个过程很枯燥！求矩阵幂一点也不好玩，想到要算 $A^{100}$ 就让人恐惧。即使有计算机代劳，靠反复矩阵乘法求幂，计算效率也很低，尤其是大矩阵。换到特征基——你马上会看到——能大大加速这个过程，无论是对涂鸦的人类还是对算数字的机器。

第二点很突出：矩阵里的项似乎在遵循斐波那契数列！$1,1,2,3,5,8,13,\dots$。这其实有很好的理由。注意这个矩阵如何作用在任意向量上：

$$
\begin{bmatrix}0&1\\1&1\end{bmatrix}
\begin{bmatrix}a\\b\end{bmatrix}
=
\begin{bmatrix}b\\a+b\end{bmatrix}
$$

输入的第二个分量 $b$ 被移到输出的第一个分量，输出的第二个分量变成 $a+b$。例如：

$$
\begin{bmatrix}1\\1\end{bmatrix}
\to
\begin{bmatrix}1\\2\end{bmatrix}
\to
\begin{bmatrix}2\\3\end{bmatrix}
\to
\begin{bmatrix}3\\5\end{bmatrix}
\to
\begin{bmatrix}5\\8\end{bmatrix}
\to
\begin{bmatrix}8\\13\end{bmatrix}
\to\cdots
$$

这个迭代过程完美地捕捉了斐波那契数列的定义：每一项都是前两项之和。

既然用 $A^n$ 乘一个向量，相当于把这个过程走 $n$ 遍，那么弄清楚 $A^n$ 的表示，就能得到第 $n$ 个斐波那契数的显式公式。我不知道你怎么想，但我觉得这很了不起！也许 $A^n$ 能有一个简洁公式并不显然，但这正是特征向量的用武之地。

把变量 $\lambda$ 从对角线减去，求行列式为零的时刻，就能找到特征值：

$$
\det(A-\lambda I)
=
\det\left(\begin{bmatrix}-\lambda&1\\1&1-\lambda\end{bmatrix}\right)
=
\lambda^2-\lambda-1=0
$$

这个二次方程有两个解：

$$
\lambda_1=\frac{1+\sqrt5}{2},
\qquad
\lambda_2=\frac{1-\sqrt5}{2}
$$

有些人可能认出，第一个是黄金比例 $\varphi=1.618\dots$，第二个是 $-\frac1\varphi=-0.618\dots$。

对应这两个特征值的特征向量是

$$
\vec{\mathbf{v}}_1=\begin{bmatrix}\frac12(-1+\sqrt5)\\1\end{bmatrix},
\qquad
\vec{\mathbf{v}}_2=\begin{bmatrix}\frac12(-1-\sqrt5)\\1\end{bmatrix}.
$$

为什么要这样做？想一想 $\vec{\mathbf{v}}_1$ 是 $A$ 的特征向量意味着什么：用 $A$ 乘 $\vec{\mathbf{v}}_1$，效果只是把它缩放一个常数 $\lambda_1$。所以反复乘 $100$ 次，效果只是把它缩放 $\lambda_1^{100}$。因此，如果换到以这两个特征向量为基的坐标系，$A^n$ 的形式会非常简单：它对基向量的作用只是乘以 $\lambda_1^n$ 和 $\lambda_2^n$。

定义基变换矩阵

$$
S=\begin{bmatrix}
\frac12(-1+\sqrt5) & \frac12(-1-\sqrt5)\\
1 & 1
\end{bmatrix}.
$$

$S$ 接收用特征基坐标写的向量，输出同一个向量在标准基下的坐标。要把 $A$ 的作用写成特征基的语言，就写

$$
D=S^{-1}AS.
$$

右边可以读成：先把特征基语言翻译成我们的语言，再施加 $A$，最后翻译回去。得到的矩阵 $D$ 表示与 $A$ 相同的变换，只是用特征基语言。算出来：

$$
D=
\begin{bmatrix}
\lambda_1 & 0\\
0 & \lambda_2
\end{bmatrix}.
$$

这其实早就可以预料：$A$ 对第一个特征向量的作用就是乘以 $\lambda_1$，对第二个基向量的作用就是乘以 $\lambda_2$。

于是在特征基下，变换作用 $n$ 次就是

$$
D^n=
\begin{bmatrix}
\lambda_1^n & 0\\
0 & \lambda_2^n
\end{bmatrix}.
$$

和前面手算 $A^n$ 前几次幂相比，这容易多了！当然，这一切都在特征基坐标系里；要换回我们的坐标系，就有

$$
A^n=SD^nS^{-1}.
$$

把最终结果和开头手算的前几次幂对比，会得到一个非常惊人的公式：第 $n$ 个斐波那契数

$$
F_n=\frac{\lambda_1^n-\lambda_2^n}{\sqrt5}
=
\frac{\left(\frac{1+\sqrt5}{2}\right)^n-\left(\frac{1-\sqrt5}{2}\right)^n}{\sqrt5}.
$$

这个表达式居然会给出有理数，甚至给出斐波那契数，光看它可一点也不显然！

下一章讲一个快速计算特征值的技巧，然后是本系列的最后一章：抽象向量空间。

---

**下一课：** [快速计算特征值的技巧](https://www.3blue1brown.com/lessons/quick-eigen)

---

来源：[Eigenvectors and eigenvalues | Chapter 14](https://www.3blue1brown.com/lessons/eigenvalues) · 2016 年 9 月 15 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
