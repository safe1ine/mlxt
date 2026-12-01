# 线性变换与矩阵

当你把矩阵看成对空间的变换，而不是一堆排成网格的数时，线性代数里很多内容就开始讲得通了。

*2016 年 8 月 7 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way · [观看视频](https://www.youtube.com/watch?v=kYB8IZa5AuE)*

> 很遗憾，没有人能告诉你矩阵是什么。你必须亲自去看。
>
> \- Morpheus

如果线性代数里有一节课能让其他所有内容突然串起来，那大概就是这一节。我们要学习线性变换这个概念，以及它和矩阵的关系。本章只关注二维情形下线性变换长什么样，以及它和矩阵与向量乘法之间的关系。特别是，我们想给你一种不必死记硬背的理解矩阵乘法的方式。

## 变换就是函数

先来拆解「线性变换」这个词。*变换*基本上就是函数的一个花哨说法：它接收输入，并为每个输入给出输出。具体到线性代数，我们考虑的是接收一个向量、输出另一个向量的变换。

![输入与输出](assets/linear-transformations/transformations-are-functions/InputOutput.svg)

既然意思一样，为什么用「变换」而不是「函数」？这是为了暗示一种可视化输入输出关系的方式。画函数图像这种办法，只适合接收一两个数、输出一个数的函数；理解向量函数的一个好办法，是利用**运动**。

如果一个变换把某个输入向量变成某个输出向量，我们就想象这个输入向量*移动*到了输出向量。

![向量的变换](assets/linear-transformations/transformations-are-functions/VectorTransformation.svg)

要理解整个变换，就想象每一个可能的向量都移动到它对应的输出向量。

把每个向量都画成箭头、再一次性考虑所有向量，画面会非常拥挤。所以我们不把向量想成箭头，而把它想成一个点：箭尖所在的那个点。这样，要理解一个把所有输入向量送到对应输出向量的变换，就只要看空间中的每个点如何移动到另一个点。

对于二维变换，为了更好地感受变换的形状，可以让无限网格上的所有点一起动。在背景里保留一份静止的网格也很有用，方便看清每个点最终落在起点的什么位置。

用这种方式可视化「二维输入、二维输出」的函数可以非常漂亮，而这种想法在黑板这样的静态媒介上往往很难传达。下面再看两个特别漂亮的例子。

![抛物线示例](assets/linear-transformations/transformations-are-functions/ex_parabola.jpg)

![圆示例](assets/linear-transformations/transformations-are-functions/ex_circle.jpg)

## 什么让一个变换成为「线性」的？

可以想象，任意的变换可能相当复杂；幸运的是，线性代数只研究一类更容易理解的变换，叫做**线性变换**。从视觉上说，一个变换是「线性」的，需要满足两个性质：所有直线仍然是直线，不能被弯曲；原点必须保持不动。

![直线保持为直线，原点保持不动](assets/linear-transformations/what-makes-a-transformation-linear/LinesRemainLinesAndOriginRemainsFixed.jpg)

比如，下面这个就不是线性变换，因为直线被弯成了曲线。

![非线性变换：直线弯曲](assets/linear-transformations/what-makes-a-transformation-linear/NonLinearTransformationCurvedLines.jpg)

这个也不是线性变换，因为原点移动了。

![非线性变换：原点移动](assets/linear-transformations/what-makes-a-transformation-linear/NonLinearTransformationOriginMoves.jpg)

这一个保持原点不动，看起来也像是让直线保持笔直；但那只是因为画面里只画了水平和竖直的网格线。

![非线性变换：斜线尚未画出](assets/linear-transformations/what-makes-a-transformation-linear/NonLinearTransformationDiagonalLines.jpg)

一旦看到它对一条斜线做了什么，就很清楚：它根本不是线性变换，因为它把那条斜线弯成了曲线。

![非线性变换：斜线被弯曲](assets/linear-transformations/what-makes-a-transformation-linear/NonLinearTransformationDiagonalLinesGetCurved.jpg)

一般来说，应该把线性变换想成：让网格线保持平行、等距，尽管它可能改变原本垂直的网格线之间的夹角。有些线性变换很容易理解，比如绕原点旋转。

![网格线保持平行且等距](assets/linear-transformations/what-makes-a-transformation-linear/GridLinesRemainParallelAndEvenlySpaced.jpg)

![绕原点旋转的示例](assets/linear-transformations/what-makes-a-transformation-linear/ExampleRotateAboutOrigin.jpg)

另一些变换，我们后面会看到，用语言描述起来会稍微麻烦一些。

**下图中的哪些变换是线性的？**

![判断题：哪些是线性变换](assets/linear-transformations/what-makes-a-transformation-linear/question1.jpg)

- $A$
- $B$
- $C$
- $D$

## 矩阵

你觉得怎样才能用数字完成这些变换？比如，你要编程制作一段讲解这个主题的动画：你会给计算机什么公式，使它拿到一个向量的坐标后，就能告诉你这个向量最终落在哪里？

![如何描述一个变换](assets/linear-transformations/matrices/HowToDescribeTransformation.svg)

结果是：你只需要记录两个基向量 $\hat{\imath}$ 和 $\hat{\jmath}$ 去了哪里，其余的一切都会随之确定。

例如，考虑坐标为 $\begin{bmatrix}-1\\2\end{bmatrix}$ 的向量 $\vec{\mathbf{v}}$，它等于 $-1\hat{\imath} + 2\hat{\jmath}$。

![线性变换的准备](assets/linear-transformations/matrices/LinearTransformationSetup.svg)

如果我们播放某个变换，跟踪这三个向量各自去了哪里，那么「网格线保持平行且等距」这个性质会带来一个非常重要的结果：$\vec{\mathbf{v}}$ 落到的位置，等于 $(-1)$ 乘以 $\hat{\imath}$ 落到的向量，再加上 $2$ 乘以 $\hat{\jmath}$ 落到的向量。

![线性变换](assets/linear-transformations/matrices/LinearTransformation.svg)

换句话说，它一开始是 $\hat{\imath}$ 和 $\hat{\jmath}$ 的某个线性组合，最后就落在「这两个向量落点」的同一个线性组合上。

![线性变换保持线性组合](assets/linear-transformations/matrices/LinearTransformationCombination.svg)

当然，既然我们直接把整个变换展示给你看，你完全可以看一眼就发现 $\vec{\mathbf{v}}$ 的坐标变成了 $\left[\begin{array}{c} 5 \\ 2 \end{array}\right]$。但真正妙的地方在于：这给了我们一种技巧，不必观看变换过程，也能推算出向量落在哪里。

![推算落点的技巧](assets/linear-transformations/matrices/LinearTransformationTechnique.svg)

这里值得停下来想一想，因为这一点相当重要。

**已知一个变换把 $\hat{\imath}\to\begin{bmatrix}-1\\1\end{bmatrix}$、$\hat{\jmath}\to\begin{bmatrix}-2\\-1\end{bmatrix}$，它会把输入向量 $\begin{bmatrix}-3\\-1\end{bmatrix}$ 变成什么？**

- $\begin{bmatrix}5\\-2\end{bmatrix}$
- $\begin{bmatrix}4\\-1\end{bmatrix}$
- $\begin{bmatrix}-5\\2\end{bmatrix}$
- $\begin{bmatrix}5\\1\end{bmatrix}$

只要记录下 $\hat{\imath}$ 和 $\hat{\jmath}$ 的落点，这个技巧对任何传给变换函数的向量都成立。

把向量写成更一般的形式，坐标为 $x$ 和 $y$：它会落在 $x$ 乘以 $\hat{\imath}$ 的落点 $\left[\begin{array}{c} 1 \\ -2 \end{array}\right]$，再加上 $y$ 乘以 $\hat{\jmath}$ 的落点 $\left[\begin{array}{c} 3 \\ 0 \end{array}\right]$。

$$
L(\vec{\mathbf{v}}) = x\left[\begin{array}{c}1 \\-2\end{array}\right]+y\begin{bmatrix}3\\0\end{bmatrix}
$$

把和算出来，它落在 $\left[\begin{array}{c} 1x+3y \\ -2x+0y \end{array}\right]$。给定任意向量，你都能用这个公式说出它的落点。

$$
L(\vec{\mathbf{v}}) = \begin{bmatrix}1x + 3y \\ -2x + 0y\end{bmatrix}
$$

这些都在说明：一个二维线性变换，完全由四个数决定——$\hat{\imath}$ 落点的两个坐标，以及 $\hat{\jmath}$ 落点的两个坐标。是不是很酷？

![线性变换公式](assets/linear-transformations/matrices/LinearTransformationFormula.svg)

通常把这四个数打包成一个 $2\times2$ 的数字网格，叫做「$2\times2$ 矩阵」。你可以把它的两列分别理解成 $\hat{\imath}$ 和 $\hat{\jmath}$ 落到的两个特殊向量。

![2x2 矩阵记号](assets/linear-transformations/matrices/MatrixNotation2x2.svg)

如果给你一个描述线性变换的 $2\times2$ 矩阵和一个具体的向量，想知道变换把这个向量送到哪里：取该向量的坐标，分别乘以矩阵中对应的列，再把结果相加。这正好对应「把新的基向量按坐标缩放后再相加」的想法。

![矩阵与输入输出](assets/linear-transformations/matrices/MatrixNotation2x2InputOutput.svg)

把这件事做得非常一般：矩阵的四个元素是 $\left[\begin{array}{cc}a & b \\c & d\end{array}\right]$，向量是 $\left[\begin{array}{c} x \\ y \end{array}\right]$，结果向量是什么？记住，第一列 $\left[\begin{array}{c} a \\ c \end{array}\right]$ 对应第一个基向量的落点，第二列 $\left[\begin{array}{c} b \\ d \end{array}\right]$ 对应第二个基向量的落点。

结果就是 $x\left[\begin{array}{c} a \\ c \end{array}\right] + y\left[\begin{array}{c} b \\ d \end{array}\right]$，合起来得到向量 $\left[\begin{array}{c} ax+by \\ cx+dy \end{array}\right]$。

![一般矩阵与向量相乘](assets/linear-transformations/matrices/MatrixNotation2x2InputOutputGeneral.svg)

你甚至可以把矩阵写在向量左边、像函数一样，把它定义为「矩阵向量乘法」。然后就可以让高中生莫名其妙地背下这个公式。

![矩阵记号的直觉](assets/linear-transformations/matrices/MatrixNotationIntuition.svg)

但是，把矩阵的两列看成基向量变换后的版本，再把结果看成这些向量的适当线性组合，不是更有意思吗？

![矩阵乘法的可视化直觉](assets/linear-transformations/matrices/MatrixIntuitionVisual.svg)

**已知线性变换由矩阵 $\left[\begin{array}{cc} 1 & -6 \\ 4 & 2 \end{array}\right]$ 描述，输入是 $\left[\begin{array}{c} 3 \\ -4 \end{array}\right]$，变换会得到什么向量？**

- $\left[\begin{array}{c} 28 \\ 8 \end{array}\right]$
- $\left[\begin{array}{c} -22 \\ 10 \end{array}\right]$
- $\left[\begin{array}{c} 27 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} 22 \\ 10 \end{array}\right]$

## 例子

我们来练习用矩阵描述几个线性变换。

### 旋转

例如，把整个空间逆时针旋转 $90$ 度，那么 $\hat{\imath}$ 落在 $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$，$\hat{\jmath}$ 落在 $\left[\begin{array}{c} -1 \\ 0 \end{array}\right]$。所以得到的矩阵，两列分别是 $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$ 和 $\left[\begin{array}{c} -1 \\ 0 \end{array}\right]$。

想知道任意向量在逆时针旋转 $90$ 度后变成什么，只要把它的坐标乘上这个矩阵。

![旋转矩阵](assets/linear-transformations/examples/RotationMatrix.svg)

**把向量 $\left[\begin{array}{c} 2 \\ 3 \end{array}\right]$ 乘以旋转矩阵 $\left[\begin{array}{cc}0 & -1 \\ 1 & 0\end{array}\right]$，结果是什么？**

- $\left[\begin{array}{c} -3 \\ 2 \end{array}\right]$
- $\left[\begin{array}{c} -2 \\ 3 \end{array}\right]$
- $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$
- $\left[\begin{array}{c} 3 \\ -2 \end{array}\right]$

### 剪切

这里有一个有趣、且有专门名字的变换，叫做「剪切」。

在这个变换里，$\hat{\imath}$ 保持不动，所以矩阵第一列是 $\left[\begin{array}{c} 1 \\ 0 \end{array}\right]$；但 $\hat{\jmath}$ 移动到了 $\left[\begin{array}{c} 1 \\ 1 \end{array}\right]$，这成为矩阵的第二列。

![剪切矩阵](assets/linear-transformations/examples/ShearMatrix.svg)

再说一遍也不嫌多：想知道剪切如何变换一个给定向量，归根结底就是用这个矩阵去乘那个向量。

![剪切矩阵的公式](assets/linear-transformations/examples/ShearMatrixTex.svg)

### 从矩阵反推变换

反过来呢？如果给你一个矩阵，比如两列分别是 $\left[\begin{array}{c} 1 \\ 2 \end{array}\right]$ 和 $\left[\begin{array}{c} 3 \\ 1 \end{array}\right]$，你能推断出它对应的变换长什么样吗？暂停一下，试着在脑中想象。

### 线性相关的列

如果 $\hat{\imath}$ 和 $\hat{\jmath}$ 落到的两个向量线性相关——回忆上一章，这意味着其中一个是另一个的缩放版本——那么这个线性变换会把整个二维空间压到这两个向量所在的那条直线上，也就是这两个线性相关向量的一维张成空间。

## 形式化性质

可能的变换多得难以想象，其中很多都相当复杂。正如前面所说，线性代数只研究一类特殊的变换，叫做**线性变换**；我们把它定义为「网格线保持平行且等距」的变换。除了这种几何上的「线性」概念，我们还可以说：一个函数满足下面两条性质，它就是线性的：

![线性变换的代数性质](assets/linear-transformations/formal-properties/AlgebraicProperties.svg)

图中的两条性质，一条是保持加法：$L(\vec{\mathbf{v}} + \vec{\mathbf{w}}) = L(\vec{\mathbf{v}}) + L(\vec{\mathbf{w}})$；另一条是保持数乘：$L(c\vec{\mathbf{v}}) = cL(\vec{\mathbf{v}})$。

为了体会这两条性质有多强的约束力，并推理出线性变换**必然**长什么样，回想上一章的一个重要事实：当你用坐标写出一个向量，比如 $\vec{\mathbf{v}} = \begin{bmatrix}-1\\2\end{bmatrix}$，你实际上是在把它写成两个基向量的线性组合。

![变换前的基向量线性组合](assets/linear-transformations/formal-properties/LinearCombinationOfBasisVectorsBefore.svg)

如果分别考虑变换作用在这个线性组合的两个组成部分上，也就是 $-1\hat{\imath}$ 和 $2\hat{\jmath}$，那么「保持加法」这条性质意味着 $L(\vec{\mathbf{v}}) = L(-1\hat{\imath}) + L(2\hat{\jmath})$。

![变换后的基向量线性组合](assets/linear-transformations/formal-properties/LinearCombinationOfBasisVectorsAfter.svg)

又因为变换保持数乘，我们可以把这个线性组合改写成：变换后的基向量，分别乘以输入向量的坐标。

![应用变换](assets/linear-transformations/formal-properties/ApplyingTheTransformation.svg)

这就是为什么只要知道两个基向量 $\hat{\imath}$ 和 $\hat{\jmath}$ 去了哪里，其他一切就都确定了。其实，如果你有任意一对能张成二维空间的向量，知道它们的落点也能决定其他所有向量的落点；只不过 $\hat{\imath}$ 和 $\hat{\jmath}$ 是基的标准选择，所以我们用它们来写矩阵。

**一个变换的行为是 $\left[\begin{array}{c} 2 \\ 3 \end{array}\right] \to \left[\begin{array}{c} 8 \\ 1 \end{array}\right]$、$\left[\begin{array}{c} -2 \\ 1 \end{array}\right] \to \left[\begin{array}{c} 0 \\ 3 \end{array}\right]$，它的变换矩阵是什么？**

- $\left[\begin{array}{cc}1 & 2 \\ -1 & 1\end{array}\right]$
- $\left[\begin{array}{cc}2 & 1 \\ 1 & 1\end{array}\right]$
- $\left[\begin{array}{cc}1 & -2 \\ -1 & 1\end{array}\right]$
- $\left[\begin{array}{cc}1 & 2 \\ 1 & -1\end{array}\right]$

**利用这些形式化性质，为什么可以知道原点必须保持不动？**

## 结语

把矩阵理解成变换，是理解矩阵各种构造和定义的一件强有力的思维工具；随着系列继续，我们会逐一探索这些内容，包括矩阵乘法、行列式、如何解方程组、特征值是什么，等等。在所有这些情形里，脑中保留「线性变换」这幅图景，都能让计算变得容易理解得多。

反过来，有时你确实想描述对空间的操作；图形编程同样提供了大量例子。在这些情况下，知道矩阵能用一种适合具体计算的符号方式描述这些变换，会非常有帮助。

---

**下一课：** [矩阵乘法作为复合变换](https://www.3blue1brown.com/lessons/matrix-multiplication)

---

来源：[Linear transformations and matrices | Chapter 3](https://www.3blue1brown.com/lessons/linear-transformations) · 2016 年 8 月 7 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way
