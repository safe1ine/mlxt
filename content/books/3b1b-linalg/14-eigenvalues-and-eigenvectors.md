# 特征向量与特征值

特征值和特征向量是线性代数最重要的思想之一，但它们到底是什么？

上次我问：“数学对你意味着什么？”有人回答：“操作数字，操作结构。”如果我问音乐对你意味着什么，你会回答“操作音符”吗？

—— Serge Lang

特征向量和特征值常让学生觉得不直观。“为什么要做这个？”“这到底什么意思？”这些问题常在计算海洋中漂浮无解。本系列更新时，很多人说特别期待可视化这个主题。

我怀疑原因不是特征东西特别复杂或解释得差；其实它相对直接，大多数书也解释得不错。问题在于，只有对前面许多主题有扎实视觉理解，它才真正说得通。最重要的是把矩阵看成线性变换；还需要熟悉行列式、线性方程组、基变换。对特征东西的困惑，通常来自这些基础之一不稳，而不是特征向量和特征值本身。

## 一个例子

先看二维中的线性变换。

![原站插图](assets/eigenvalues/read-001.svg)

它把 $\hat{\imath}$ 送到：

$$
\begin{bmatrix}3\\0\end{bmatrix}
$$

把 $\hat{\jmath}$ 送到：

$$
\begin{bmatrix}1\\2\end{bmatrix}
$$

所以矩阵是：

$$
\begin{bmatrix}3&1\\0&2\end{bmatrix}
$$

关注它对单个向量的作用，以及该向量的张成——过原点和尖端的直线。

![原站插图](assets/eigenvalues/read-002.svg)

大多数向量变换后会离开这条线。向量落点恰好还在这条线上，似乎很巧合。但有些特殊向量确实留在自己的张成上，矩阵对它们的作用只是像标量一样拉伸或压缩。

![原站插图](assets/eigenvalues/read-003.svg)

本例中，基向量 $\hat{\imath}$ 就有这个特殊性质。$\hat{\imath}$ 的张成是 $x$ 轴；矩阵第一列说明 $\hat{\imath}$ 移到自身的 3 倍，仍在 $x$ 轴上。而且由于线性变换，$x$ 轴上任何其他向量也被拉伸 3 倍，留在自己的张成上。

![原站插图](assets/eigenvalues/read-004.svg)

一个稍隐蔽的向量：

$$
\begin{bmatrix}1\\-1\end{bmatrix}
$$

也留在自己的张成上，被拉伸 2 倍。线性性意味着它张成的对角线上所有向量都被拉伸 2 倍。

![原站插图](assets/eigenvalues/read-005.svg)

对这个变换，具有“留在自己张成上”性质的向量只有这些：$x$ 轴上被拉伸 3 倍的向量，以及这条对角线上被拉伸 2 倍的向量。其他向量都会被旋转，离开自己的张成。

![原站插图](assets/eigenvalues/read-006.svg)

这些特殊向量叫变换的“特征向量”；每个特征向量对应一个“特征值”，即变换中拉伸/压缩的倍数。本例中，$x$ 轴上的特征向量特征值为 3，对角线上的为 2。

![原站插图](assets/eigenvalues/read-007.svg)

拉伸还是压缩、特征值正负都不重要。另一个例子可能有特征值 $-\frac12$，表示向量翻转并压缩一半；关键仍是它留在自己的张成上，没有被转出去。

![原站插图](assets/eigenvalues/read-008.svg)

特征值为 $-\frac12$ 的特征向量。

## 三维旋转轴

为什么这有用？看三维旋转。如果能找到旋转的特征向量——留在自己张成上的向量——就找到了旋转轴。

![原站插图](assets/eigenvalues/read-009.svg)

用旋转轴和旋转角度理解三维旋转，比用完整 $3\times3$ 矩阵容易得多。

## 三维旋转轴

![原站插图](assets/eigenvalues/read-010.svg)

![原站插图](assets/eigenvalues/read-011.svg)

这种情况下特征值必须是 1，因为三维旋转不拉伸、不压缩。

这是线性代数常见模式：矩阵的列告诉你基向量落点，由此理解变换；但更不依赖坐标系、更接近变换本质的方式，是找特征向量和特征值。

## 计算注记

这里不展开特征向量/特征值的全部计算方法，只概述对概念理解最重要的计算思想。

符号上，特征值问题写成：

$$
A\vec v=\lambda\vec v
$$

$A$ 是变换矩阵，$\vec v$ 是特征向量，$\lambda$ 是对应特征值。

![原站插图](assets/eigenvalues/read-012.svg)

这个式子说的是：矩阵—向量乘积 $A\vec v$ 得到的结果，与用特征值 $\lambda$ 缩放特征向量 $\vec v$ 相同。

![原站插图](assets/eigenvalues/read-013.svg)

求矩阵 $A$ 的特征向量和特征值，就是找出使这个式子成立的 $\vec v$ 和 $\lambda$ 值。左边是矩阵—向量乘法，右边是标量—向量乘法，一开始处理起来有点别扭。把右边改写成矩阵—向量乘法：用一个把向量缩放 $\lambda$ 倍的矩阵。

![原站插图](assets/eigenvalues/read-014.svg)

这个矩阵的列是各基向量的像；每个基向量乘 $\lambda$，所以矩阵对角线上是 $\lambda$，其他为 0。通常写成 $\lambda I$，$I$ 是对角线为 1 的单位矩阵。

![原站插图](assets/eigenvalues/read-015.svg)

两边都像矩阵—向量乘法后，移项并提取 $\vec v$：

$$
(A-\lambda I)\vec v=0
$$

![原站插图](assets/eigenvalues/read-016.svg)

零向量当然总满足这个式子，但那很无聊；我们要找的是非零特征向量。

### 行列式为零

第 5、6 章说过：矩阵乘非零向量得到零，唯一可能是矩阵把空间压到更低维，即行列式为 0。

![原站插图](assets/eigenvalues/read-017.svg)

具体地，设矩阵：

$$
\begin{bmatrix}2&2\\1&3\end{bmatrix}
$$

从每个对角元素减去变量 $\lambda$。

![原站插图](assets/eigenvalues/read-018.svg)

转动 $\lambda$ 旋钮，矩阵变化，行列式也变化。

![原站插图](assets/eigenvalues/read-019.svg)

目标是找使行列式为 0 的 $\lambda$：此时被调整的变换压缩空间。本例最佳点是 $\lambda=1$。

![原站插图](assets/eigenvalues/read-020.svg)

$\lambda$ 与矩阵绑定；换矩阵，$\lambda$ 可能不是 1。$\lambda=1$ 时，$A-\lambda I$ 把空间压到一条线，所以存在非零 $\vec v$ 使：

$$
(A-\lambda I)\vec v=0
$$

于是：

$$
A\vec v=\lambda\vec v
$$

即 $\vec v$ 是 $A$ 的特征向量，在变换中留在自己张成上；本例特征值为 1，所以它其实固定不动。

停一下，确认这条推理舒服。

### 特征多项式

“矩阵减 $\lambda I$，令行列式为 0，把 $\lambda$ 当变量”这个表达式是特征值的基础。这正是引言里提到的那种东西。若没有扎实理解行列式及其与线性方程组非零解的关系，这个表达式会显得凭空出现。

回到开头矩阵：

$$
\begin{bmatrix}3&1\\0&2\end{bmatrix}
$$

![原站插图](assets/eigenvalues/read-021.svg)

要判断 $\lambda$ 是否是特征值，从对角线减去它，算行列式：

$$
\det\begin{bmatrix}3-\lambda&1\\0&2-\lambda\end{bmatrix}
=(3-\lambda)(2-\lambda)
$$

这是关于 $\lambda$ 的二次多项式。只有当这个行列式为 0 时，$\lambda$ 才可能是特征值，所以特征值只有 $\lambda=2$ 和 $\lambda=3$。要看特征向量，比如 $\lambda=2$，把它代入矩阵，解哪些向量被送到零：

$$
\begin{bmatrix}3-2&1\\0&2-2\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}0\\0\end{bmatrix}
$$

解出来是：

$$
\begin{bmatrix}-1\\1\end{bmatrix}
$$

它张成的对角线上所有向量；这对应原矩阵把这些向量拉伸 2 倍。

![原站插图](assets/eigenvalues/read-022.svg)

### 旋转

二维变换不一定有特征向量。例如 90 度旋转：每个向量都被转离自己的张成，所以没有特征向量。

![原站插图](assets/eigenvalues/read-023.svg)

实际算 90 度旋转的特征值：矩阵：

$$
\begin{bmatrix}0&-1\\1&0\end{bmatrix}
$$

对角线减 $\lambda$，令行列式为 0。

得到：

$$
\lambda^2+1=0
$$

根只有虚数 $i,-i$。没有实数解，说明没有特征向量。

### 剪切

另一个有趣例子：剪切。它固定 $\hat{\imath}$，把 $\hat{\jmath}$ 移一格，矩阵：

$$
\begin{bmatrix}1&1\\0&1\end{bmatrix}
$$

![原站插图](assets/eigenvalues/read-024.svg)

$x$ 轴上所有向量都是特征值为 1 的特征向量，因为固定不动。事实上只有这些特征向量。对角线减 $\lambda$ 算行列式，得到：

$$
(1-\lambda)^2
$$

唯一根 $\lambda=1$，与几何观察一致。

![原站插图](assets/eigenvalues/read-025.svg)

### 缩放

也可能只有一个特征值，但有一整平面的特征向量。简单例子：把所有东西放大 2 倍的矩阵。唯一特征值是 2，但平面上每个向量都是特征向量。

![原站插图](assets/eigenvalues/read-026.svg)

把所有东西放大 2 倍。

现在又适合停下来想一想。

### 问题

矩阵 $\begin{bmatrix}3&2\\2&3\end{bmatrix}$ 的特征值是什么？

- $3$
- $5$
- $5$ 和 $1$
- $2$

矩阵 $\begin{bmatrix}2&1\\-1&2\end{bmatrix}$ 的特征值是什么？

- 没有实特征值。
- $2$
- $3$ 和 $1$
- $1$

矩阵 $\begin{bmatrix}-2&1\\0&-2\end{bmatrix}$ 的特征值是什么？

- 没有。
- $2$
- $3$
- $-2$

## 在特征基中工作

最后讲“特征基”，它大量依赖上一章。

如果基向量恰好是特征向量会怎样？例如 $\hat{\imath}$ 被缩放 $-1$，$\hat{\jmath}$ 被缩放 2。把新坐标写成矩阵列，注意 $-1,2$ 这两个特征值在对角线上，其他元素为 0。

![原站插图](assets/eigenvalues/read-027.svg)

任何除对角线外全为 0 的矩阵叫“对角矩阵”。解释是：所有基向量都是特征向量，对角线元素是对应特征值。

$$
\begin{bmatrix}
-5&0&0&0\\
0&-2&0&0\\
0&0&-4&0\\
0&0&0&4
\end{bmatrix}
$$

对角矩阵有不少好处。一个大好处是：计算它自乘很多次更容易。

$$
\begin{aligned}
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
&=\begin{bmatrix}3x\\2y\end{bmatrix},\\
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\begin{bmatrix}3x\\2y\end{bmatrix}
&=\begin{bmatrix}3^2x\\2^2y\end{bmatrix},\\
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\begin{bmatrix}3^2x\\2^2y\end{bmatrix}
&=\begin{bmatrix}3^3x\\2^3y\end{bmatrix},\\
&\dots
\end{aligned}
$$

因为这种矩阵只是把每个基向量缩放某个特征值，应用 100 次，就是把每个基向量缩放对应特征值的 100 次方。

$$
\underbrace{
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\cdots
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\begin{bmatrix}3&0\\0&2\end{bmatrix}
\begin{bmatrix}3&0\\0&2\end{bmatrix}
}_{\text{100 次}}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}3^{100}&0\\0&2^{100}\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
$$

对比非对角矩阵的 100 次方：真要想想，和简单地对元素取幂相比，那简直是噩梦！

### 基变换

当然，基向量恰好都是特征向量很少见。但如果变换有很多特征向量，足以选出一组张成整个空间，就可以换坐标系，让这些特征向量成为基。

![原站插图](assets/eigenvalues/read-028.svg)

上一章讲过基变换；快速回顾如何在不同坐标系表达变换。

取想作为基的向量坐标（这里是两个特征向量），把它们作为矩阵的列，得到基变换矩阵。把原变换夹在中间：右边基变换矩阵，左边逆基变换矩阵；结果就是同一变换在新基坐标系中的矩阵：

$$
D=S^{-1}AS
$$

![原站插图](assets/eigenvalues/read-029.svg)

用特征向量做这件事的全部意义是：新矩阵保证是对角矩阵，对角线是对应特征值，因为在这个坐标系中，基向量变换时只被缩放。

![原站插图](assets/eigenvalues/read-030.svg)

一组全是特征向量的基叫“特征基”。例如要算这个矩阵的 100 次方，换到特征基、在该系统算 100 次方、再换回标准基，会容易得多。不是所有变换都能这样；剪切就没有足够特征向量张成整个空间。但只要能找到特征基，矩阵运算会变得非常漂亮。

愿意做一个漂亮谜题、看它如何产生惊人结果的人，可以看下面的题。有点工作量，但应该会享受。

取矩阵：

$$
A=\begin{bmatrix}0&1\\1&1\end{bmatrix}
$$

先手算前几次幂 $A^2,A^3$，看有什么模式？能解释为什么吗？这也许会让你好奇：有没有高效方法算任意 $A^n$？

已知这个矩阵的两个特征向量是：

$$
\mathbf v_1=\begin{bmatrix}1/\varphi\\1\end{bmatrix},
\quad
\mathbf v_2=\begin{bmatrix}-\varphi\\1\end{bmatrix}
$$

试着先换到特征基，算 $A^n$ 的新表示，再换回标准基。这个公式告诉你什么？

### 特征向量谜题解答

谜题给出矩阵：

$$
A=\begin{bmatrix}0&1\\1&1\end{bmatrix}
$$

要求算若干次幂。手算前几次：

$$
\begin{aligned}
A^2&=\begin{bmatrix}1&1\\1&2\end{bmatrix},\\
A^3&=\begin{bmatrix}1&2\\2&3\end{bmatrix},\\
A^4&=\begin{bmatrix}2&3\\3&5\end{bmatrix},\\
A^5&=\begin{bmatrix}3&5\\5&8\end{bmatrix},\\
A^6&=\begin{bmatrix}5&8\\8&13\end{bmatrix}.
\end{aligned}
$$

两件事突出。第一，这过程很繁琐！算矩阵幂不好玩，算 $A^{100}$ 简直可怕。即使电脑代劳，重复矩阵乘法也很低效，尤其大矩阵。换到特征基能大大加速，无论手算还是机器。

第二，矩阵里的项似乎在跟斐波那契数列：$1,1,2,3,5,8,13,\dots$。有很好的理由。看矩阵作用在任意向量：

$$
\begin{bmatrix}0&1\\1&1\end{bmatrix}
\begin{bmatrix}a\\b\end{bmatrix}
=
\begin{bmatrix}b\\a+b\end{bmatrix}
$$

输入的第二个分量 $b$ 变成输出的第一个分量；输出的第二个分量是 $a$ 与 $b$ 的和。反复应用：

$$
\begin{bmatrix}a\\b\end{bmatrix}
\to
\begin{bmatrix}b\\a+b\end{bmatrix}
$$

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

这正是斐波那契的迭代：每项是前两项之和。

$A^n$ 乘向量对应重复这个过程 $n$ 次，所以表示 $A^n$ 可以给出第 $n$ 个斐波那契项的显式公式。很酷吧！干净公式不一定显然可得，但特征向量在这里登场。

求特征值：对角线减 $\lambda$，令行列式为 0：

$$
\det\begin{bmatrix}-\lambda&1\\1&1-\lambda\end{bmatrix}
=\lambda^2-\lambda-1=0
$$

两个解：

$$
\lambda_1=\frac{1+\sqrt5}{2}=\varphi,
\quad
\lambda_2=\frac{1-\sqrt5}{2}=-\frac1\varphi
$$

有人会认出第一个是黄金比例 $\varphi=1.618\dots$，第二个是 $-\frac1\varphi=-0.618\dots$。

求特征向量：解非零方程：

$$
(A-\lambda I)\mathbf v=0
$$

得到：

$$
\mathbf v_1=\begin{bmatrix}1/\varphi\\1\end{bmatrix},
\quad
\mathbf v_2=\begin{bmatrix}-\varphi\\1\end{bmatrix}
$$

为什么？$\mathbf v_1$ 是 $A$ 的特征向量，意味着 $A\mathbf v_1$ 只是把它缩放 $\lambda_1$ 倍。重复乘 $A$ 100 次，就是把该向量缩放 $\lambda_1^{100}$ 倍。所以换到以两个特征向量为基的坐标系，$A^n$ 的作用非常简单：对基向量分别乘 $\lambda_1^n,\lambda_2^n$。

怎么换基？上一课：列是 $\mathbf v_1,\mathbf v_2$ 的矩阵，把特征基语言中的坐标翻译成我们的标准坐标。定义：

$$
S=\begin{bmatrix}1/\varphi&-\varphi\\1&1\end{bmatrix}
$$

$S$ 是基变换矩阵：输入特征基坐标，输出同一向量的标准坐标。要在特征基语言中表达 $A$ 的作用：

$$
D=S^{-1}AS
$$

可以先读成：从特征基翻译到标准基，施加 $A$，再翻译回去。得到的 $D$ 表示同一变换，只是用特征基语言。目的就是让 $A$ 的作用看起来像拉伸两个基向量。看看结果！

$S$ 的逆：

$$
S^{-1}=\frac{1}{\sqrt5}
\begin{bmatrix}1&\varphi\\-1&1/\varphi\end{bmatrix}
$$

算出来：

$$
D=
\begin{bmatrix}
\lambda_1&0\\
0&\lambda_2
\end{bmatrix}
=
\begin{bmatrix}
\varphi&0\\
0&-\frac1\varphi
\end{bmatrix}
$$

其实早可预料：$A$ 对第一特征向量缩放 $\lambda_1$，对第二基向量缩放 $\lambda_2$。不过计算确认一下也不错。

最后冲刺！在特征基中，变换 $n$ 次就是：

$$
D^n=
\begin{bmatrix}
\lambda_1^n&0\\
0&\lambda_2^n
\end{bmatrix}
$$

比手算 $A^n$ 前几次容易多了！当然，这是特征基坐标；换回标准坐标：

$$
A^n=SD^nS^{-1}
$$

如果把 $S,S^{-1}$ 中的 $\lambda_1,\lambda_2$ 认出，并把 $\frac1{\sqrt5}$ 提到前面，利用 $\lambda_1\lambda_2=-1$，可以写得更漂亮：

$$
A^n=
\frac{1}{\sqrt5}
\begin{bmatrix}
\lambda_1^{n-1}-\lambda_2^{n-1}&\lambda_1^n-\lambda_2^n\\
\lambda_1^n-\lambda_2^n&\lambda_1^{n+1}-\lambda_2^{n+1}
\end{bmatrix}
$$

和开头算的前几项比较，得到惊人公式。第 $n$ 个斐波那契数：

$$
F_n=\frac{\varphi^n-(-\varphi)^{-n}}{\sqrt5}
=\frac{1}{\sqrt5}\left[\left(\frac{1+\sqrt5}{2}\right)^n-\left(\frac{1-\sqrt5}{2}\right)^n\right]
$$

这个表达式会给出有理数，这一点都不明显，更别说斐波那契数了！

下一章讲快速计算特征值的技巧，然后是系列最后一章抽象向量空间。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 特征值为 $-\frac12$ 的特征向量。

- 把所有东西放大 2 倍。

---

来源：[Eigenvectors and eigenvalues](https://www.3blue1brown.com/lessons/eigenvalues) · 3Blue1Brown · 中文翻译。

