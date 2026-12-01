# 逆矩阵、列空间与零空间

如何直观地理解矩阵的列空间与零空间？如何理解矩阵的逆？

*2016 年 8 月 15 日 · 讲解 Grant Sanderson · 文字改编 River Way · [观看视频](https://www.youtube.com/watch?v=uQhTuRlWMxw)*

> 提出正确的问题，比回答它更难。
>
> \- Georg Cantor

到现在你大概已经看出来，这个系列的大部分内容，都是用线性变换这个更直观的视角来理解矩阵和向量运算。本章也不例外：我们会用同样的视角讲逆矩阵、列空间、秩和零空间。

不过先提醒一句：我完全不讲这些量的计算方法，而有些人会认为这相当重要。这个系列之外有很多好资源可以学这些方法，关键词是「高斯消元」和「行阶梯形」。我认为我在这里能提供的主要价值，在于直觉那一半。况且在实践中，我们通常都会让软件替我们算这些。

## 线性方程组

你现在已经能隐约看出，线性代数在描述空间操作方面很有用，这对计算机图形学、机器人学之类很有帮助。但线性代数之所以应用更广、几乎成为所有技术学科的基础，主要原因之一是：它能让我们求解某些方程组。所谓「方程组」，就是有一组未知变量，以及一组把它们联系起来的方程。

$$
\begin{matrix}
\underbrace{x\quad y\quad z}_{\text{未知变量}}
&
\begin{aligned}
6x-3y+2z&=7\\
x+2y+5z&=0\\
2x-8y-z&=-2
\end{aligned}
\end{matrix}
$$

这些变量可以是电路中各元件的电压、某些股票的价格、机器学习网络中的参数，或者任何需要处理多个彼此依赖的未知数的情况。

它们究竟如何相互依赖，取决于你的学科内容——无论是建模电路的物理、经济的动态，还是神经网络中的相互作用；但最终你常常会得到一组把这些变量联系起来的方程。很多情况下，这些方程会变得**非常**复杂。

$$
\begin{aligned}
\frac1{1-e^{2x-3y+4z}}&=1\\
\sin(xy)+z^2&=\sqrt{y}\\
x^2+y^2&=e^{-z}
\end{aligned}
$$

但如果运气好，它们可能具有一种特殊形式：在每个方程里，变量只被某个常数缩放，缩放后的变量只被彼此相加。没有指数、没有花哨的函数，也没有两个变量相乘。

$$
\begin{aligned}
2x+5y+3z&=-3\\
4x+0y+8z&=0\\
1x+3y+0z&=2
\end{aligned}
$$

整理这种特殊方程组的一般做法，是把所有变量放到左边，把剩下的常数放到右边；再把相同的变量竖直对齐，某个变量没有出现在某个方程里时，就补一个零系数。这叫做「线性方程组」。

你可能注意到，这很像矩阵向量乘法。事实上，你可以把所有方程打包成一个向量方程：一个包含所有常数系数的矩阵，乘以一个包含所有变量的向量，等于另一个常数向量。

$$
\begin{bmatrix}2&5&3\\4&0&8\\1&3&0\end{bmatrix}
\begin{bmatrix}x\\y\\z\end{bmatrix}
=
\begin{bmatrix}-3\\0\\2\end{bmatrix}
$$

**下面这个方程组对应哪个矩阵向量方程？$\;3x+0y=5,\quad 2x-5y=2$**

- $\begin{bmatrix}2&-5\\ 3&0\end{bmatrix}\begin{bmatrix}x\\ y\end{bmatrix}=\begin{bmatrix}5\\2\end{bmatrix}$
- $\begin{bmatrix}3&0\\ 2&-5\end{bmatrix}\begin{bmatrix}2\\ 5\end{bmatrix}=\begin{bmatrix}x\\y\end{bmatrix}$
- $\begin{bmatrix}2&x\\ 5&y\end{bmatrix}\begin{bmatrix}3\\ 2\end{bmatrix}=\begin{bmatrix}0\\-5\end{bmatrix}$
- $\begin{bmatrix}3&0\\ 2&-5\end{bmatrix}\begin{bmatrix}x\\ y\end{bmatrix}=\begin{bmatrix}5\\2\end{bmatrix}$

把这个系数矩阵记作 $A$，把所有变量组成的向量记作加粗的 $\vec{\mathbf{x}}$，把右边的常数向量记作 $\vec{\mathbf{v}}$。这不仅仅是一种把方程组写成一行记号的技巧；它揭示了这个问题的美妙几何解释。矩阵 $A$ 对应某个线性变换，所以求解 $A\vec{\mathbf{x}}=\vec{\mathbf{v}}$，就是在找一个向量 $\vec{\mathbf{x}}$，它经过这个变换后落在 $\vec{\mathbf{v}}$ 上。

![变换 A 把 x 送到 v](assets/inverse-matrices/transformation_ax-v.svg)

稍微想一想这里发生了什么。你可以把「多个变量相互纠缠」这个复杂想法，转化成「挤压、形变空间，并找出哪个向量落在另一个向量上」。很酷，对吧？

先从简单的开始：假设有一个两个方程、两个未知数的方程组。这意味着矩阵 $A$ 是 $2\times2$ 矩阵，$\vec{\mathbf{x}}$ 和 $\vec{\mathbf{v}}$ 都是二维向量。

$$
\begin{aligned}
2x+2y&=-4\\
1x+3y&=-1
\end{aligned}
\;\to\;
\begin{bmatrix}2&2\\1&3\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}-4\\-1\end{bmatrix}
$$

我们如何思考这个方程的解，取决于 $A$ 对应的变换是把整个空间压进更低维——比如一条直线或一个点——还是让一切仍然张成原来的完整二维空间。

![压进更低维](assets/inverse-matrices/lower_dim.svg)

用上一章的语言，我们把它分成两种情形：$A$ 的行列式为零，以及 $A$ 的行列式不为零。

## 逆

先看最常见的情形：行列式不为零，空间没有被压到一条面积为零的直线上。这时，永远有且只有一个向量 $\vec{\mathbf{x}}$ 落在 $\vec{\mathbf{v}}$ 上；把变换倒着播放，就能找到它。

![逆变换把 v 送回 x](assets/inverse-matrices/inverse_ax-v.svg)

像倒带一样倒放变换，跟着 $\vec{\mathbf{v}}$ 走，你就会找到满足 $A\vec{\mathbf{x}}=\vec{\mathbf{v}}$ 的向量 $\vec{\mathbf{x}}$。

### 逆矩阵

把变换倒着播放，其实对应另一个线性变换，通常叫做 $A$ 的逆，记作 $A^{-1}$。例如，如果 $A$ 是逆时针旋转 $90^\circ$，那么 $A$ 的逆就是顺时针旋转 $90^\circ$。

![旋转的逆](assets/inverse-matrices/rotation_inverse.svg)

如果 $A$ 是把 $\hat{\jmath}$ 向右推一个单位的右向剪切，那么 $A$ 的逆就是把 $\hat{\jmath}$ 向左推一个单位的左向剪切。

![剪切的逆](assets/inverse-matrices/shear_inverse.svg)

一般来说，$A^{-1}$ 是唯一具有这种性质的变换：先施加 $A$，再施加 $A$ 的逆，你会回到起点。

**$180^\circ$ 旋转的逆矩阵是什么？$\begin{bmatrix}-1&0\\0&-1\end{bmatrix}$**

- $\begin{bmatrix}-1&0\\0&-1\end{bmatrix}$
- $\begin{bmatrix}1&0\\0&-1\end{bmatrix}$
- $\begin{bmatrix}0&-1\\1&0\end{bmatrix}$
- $\begin{bmatrix}1&-1\\-1&1\end{bmatrix}$

既然「依次施加变换」在代数上由矩阵乘法表示，那么这个逆向变换 $A^{-1}$ 的核心性质就是：$A^{-1}$ 乘以 $A$，等于「什么都不做」对应的矩阵。什么都不做的变换叫做「恒等变换」，它让 $\hat{\imath}$ 和 $\hat{\jmath}$ 留在原地不动，所以它的两列是 $\begin{bmatrix}1\\0\end{bmatrix}$ 和 $\begin{bmatrix}0\\1\end{bmatrix}$。

$$
A^{-1}A=\begin{bmatrix}1&0\\0&1\end{bmatrix}
$$

计算逆矩阵有各种方法。二维情形有一个常被教授的公式，但我得承认，我从来记不住。找到逆矩阵之后——实践中通常用计算机——你就可以用它去乘 $\vec{\mathbf{v}}$，从而解出方程。再说一次，几何意义就是：把变换倒着播放，跟着 $\vec{\mathbf{v}}$ 走，最终到达 $\vec{\mathbf{x}}$。

$$
A^{-1}A\vec{\mathbf{x}}=A^{-1}\vec{\mathbf{v}}
\quad\to\quad
\vec{\mathbf{x}}=A^{-1}\vec{\mathbf{v}}
$$

行列式不为零的情形，对应这样一个想法：如果你有两个未知数和两个线性方程，几乎可以肯定存在唯一的解。

$$
\underbrace{
\begin{matrix}
ax+cy=e\\
bx+dy=f
\end{matrix}
}_{\text{很可能有唯一解}}
$$

### 更高维

当方程个数等于未知数个数时，这个想法在更高维同样成立。方程组仍然可以翻译成几何解释：有一个变换 $A$ 和一个向量 $\vec{\mathbf{v}}$，你要找的是落在 $\vec{\mathbf{v}}$ 上的向量 $\vec{\mathbf{x}}$。

$$
\begin{bmatrix}2&5&3\\4&0&8\\1&3&0\end{bmatrix}
\begin{bmatrix}x\\y\\z\end{bmatrix}
=
\begin{bmatrix}-3\\0\\2\end{bmatrix}
$$

就像二维一样，我们可以把三维变换倒着播放，找出落在 $\vec{\mathbf{v}}$ 上的向量 $\vec{\mathbf{x}}$ 来自哪里。

![三维逆变换](assets/inverse-matrices/inverse_3D.svg)

只要 $A$ 的变换没有把整个空间压进更低维——也就是行列式不为零——就存在逆变换 $A^{-1}$。逆变换的性质是：先做 $A$，再做 $A^{-1}$，等同于什么都不做。把逆变换矩阵乘以 $\vec{\mathbf{v}}$，就得到答案 $\vec{\mathbf{x}}$。

$$
\det(A)\neq0\quad\to\quad A^{-1}\text{ 存在}
$$

## 不可逆

到目前为止，我们只讨论了行列式不为零的情形。但当行列式为零、方程组对应的变换把空间压进更低维时，就不存在逆。你无法把一条直线「反压」成一个平面——至少，这不是一个**函数**能做到的。

![倒放一条直线](assets/inverse-matrices/reverse_line.svg)

那需要把每个向量变回一整条直线上的向量，但函数只能把一个输入变成一个输出。

![一个输入对应多个输出](assets/inverse-matrices/multiple_vectors.svg)

同样，对于三个方程、三个未知数，如果对应变换把三维空间压到一个平面、一条直线或一个点上，就不存在逆。这些情况都对应行列式为零，因为任何区域都被压成了体积为零的区域。

**当 $A=\begin{bmatrix}3&-1\\-9&3\end{bmatrix}$ 时，$A^{-1}$ 存在吗？**

- 存在
- 不存在

### 列空间

即使没有逆，解仍然可能存在；只不过当变换把空间压到比如一条直线上时，你必须运气足够好，让向量 $\vec{\mathbf{v}}$ 恰好落在这条直线上。

![无解的情况](assets/inverse-matrices/no_solution_exists.svg)

你可能会注意到，有些行列式为零的情形比其他情形限制更强。给定一个 $3\times3$ 矩阵，把空间压到一条直线时，解存在的难度显然比压到一个平面时大得多。

我们有一些比「行列式为零」更精确的说法。当变换的输出是一条直线，也就是一维时，我们说这个变换的秩为 $1$。

如果所有向量都落在某个二维平面上，我们说这个变换的秩为 $2$。所以「秩」这个词，指的是变换输出空间的维数。

![秩为 2](assets/inverse-matrices/rank_2.svg)

例如，对 $2\times2$ 矩阵来说，秩 $2$ 已经是最好的情况：基向量仍然张成完整的二维空间，行列式不为零。但对 $3\times3$ 矩阵来说，秩 $2$ 意味着空间发生了坍缩，但没有秩 $1$ 变换坍缩得那么厉害。

如果一个三维变换的行列式不为零，输出填满整个三维空间，它的秩就是 $3$。矩阵所有可能输出的集合——无论是一条直线、一个平面还是三维空间——叫做矩阵的「列空间」。你大概能猜到名字的由来：矩阵的列告诉你基向量落在哪里，而这些变换后基向量的张成空间给出了所有可能的输出。换句话说，列空间就是矩阵各列的张成空间。

所以，秩更精确的定义是：列空间的维数。当秩达到最大时——对方阵就是等于列数；对一般矩阵，是等于行数和列数中较小的那个——这个矩阵叫做「满秩」。

**这个矩阵的秩是多少？$\begin{bmatrix}1&-2&4\\-2&4&-8\\5&-10&20\end{bmatrix}$**

- 秩 0
- 秩 1
- 秩 2
- 秩 3（满秩）

### 零空间

注意，零向量总是包含在列空间中，因为线性变换必须让原点保持不动。

对于满秩变换，唯一落在原点的向量就是零向量本身。但对于非满秩矩阵——也就是把空间压进更低维的矩阵——可以有一大堆向量落在零上。如果一个二维变换把空间压到一条直线上，那么还存在另一条方向不同的直线，上面满是会被压到原点的向量。

![二维零空间：一条直线](assets/inverse-matrices/null_line.svg)

如果一个三维变换把空间压到一个平面上，那么有一条直线上的向量会落在原点。

![三维零空间：一条直线](assets/inverse-matrices/null_line_3D.svg)

如果一个三维变换把整个空间压到一条直线上，那么有一整个平面上的向量会落在原点。

![三维零空间：一个平面](assets/inverse-matrices/null_plane.svg)

这些落在原点的向量组成的集合，叫做矩阵的「零空间」或「核」。它是「变成零」的向量空间——这些向量最终落在零向量上。就线性方程组而言，如果 $\vec{\mathbf{v}}$ 恰好是零向量，那么零空间就给出了方程的所有可能解。

**这个矩阵的零空间长什么样？$\begin{bmatrix}1&-2&4\\-2&4&-8\\5&-10&20\end{bmatrix}$**

- 只有向量 $\mathbf{0}$
- 一条直线
- 一个平面
- 整个三维空间

## 结语

以上就是从几何角度理解线性方程组的一个高层概览。每个方程组都对应一个线性变换。当这个变换有逆时，你可以用逆来解方程组；否则，列空间和零空间这两个概念会告诉我们什么时候有解，以及所有可能解长什么样。

再次说明，还有很多东西我没讲，尤其是这些量的计算方法。另外，我把例子限制在未知数个数等于方程个数的情形。但我的目标是：让你对逆矩阵、列空间和零空间建立强烈的直觉，使你以后的学习更有成效。

---

**下一课：** [非方阵：不同维度之间的变换](https://www.3blue1brown.com/lessons/nonsquare-matrices)

---

来源：[Inverse matrices, column space, and null space | Chapter 7](https://www.3blue1brown.com/lessons/inverse-matrices) · 2016 年 8 月 15 日 · 讲解 Grant Sanderson · 文字改编 River Way
