# 线性组合、张成空间与基向量

线性代数中的一些基础概念：张成空间、线性组合与线性相关。

*2016 年 8 月 6 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way · [观看视频](https://www.youtube.com/watch?v=k7RM-ot2NWY)*

> 数学所需要的，不是一点点天才，而是一点点想象力的自由；这种自由如果剂量再大一些，就会变成疯狂。
>
> \- Angus K. Rodgers

上一章我们讲了向量加法和数乘，也讲了向量的坐标：一对数与二维向量之间可以来回转换。

![向量坐标回顾](assets/span/introduction/VectorRecap.svg)

很多人可能已经熟悉向量坐标，但还有一种理解坐标的有趣方式，它是线性代数的核心。当你有一对数用来描述一个向量，比如 $(3,-2)$，可以把每个坐标看成一个标量，也就是想成它在拉伸或压缩某个向量。

![坐标作为标量](assets/span/introduction/VectorCoordinatesAsScalars.svg)

在 $xy$ 坐标系里有两个特殊的向量。一个指向右、长度为 $1$，通常叫「$i$ 帽」$\hat{\imath}$，或者「$x$ 方向的单位向量」。另一个竖直向上、长度为 $1$，通常叫「$j$ 帽」$\hat{\jmath}$，或者「$y$ 方向的单位向量」。

![单位向量](assets/span/introduction/UnitVectors.svg)

现在把 $x$ 坐标想成一个标量，它缩放 $\hat{\imath}$，把它拉长到 $3$ 倍；把 $y$ 坐标想成一个标量，它缩放 $\hat{\jmath}$，把它翻转并拉长到 $2$ 倍。在这个意义上，这对坐标描述的向量，就是两个缩放后的向量之和。

![坐标是单位向量的标量倍数](assets/span/introduction/VectorCoordinatesAsScalarsOfUnitVectors.svg)

把两个缩放后的向量相加，这个想法重要得令人意外。这两个向量 $\hat{\imath}$ 和 $\hat{\jmath}$ 有一个特别的名字：合起来叫做坐标系的「基」。意思是，当你把坐标看成标量时，基向量正是这些标量所缩放的对象。

![坐标是基向量的标量倍数](assets/span/introduction/CoordinatesAsScalarsOfBasisVectors.svg)

基还有一个更技术化的定义，我们后面再讲。用这两个特殊的基向量来理解熟悉的坐标系，会引出一个有趣而微妙的点：我们完全可以选另一对基向量，得到一个同样合理的**新**坐标系。

## 选择不同的基向量

比如，取一个指向右上方的向量，再取一个指向右下方的向量。

![不同的基向量](assets/span/different-basis-vectors/DifferentBasisVectors.svg)

花点时间想想：任选两个标量，分别缩放这两个向量，再把结果相加，你能得到哪些向量？改变标量的取值，你能到达哪些二维向量？

![不同基向量张成的示例一](assets/span/different-basis-vectors/DifferentBasisSpanExample1.svg)

![不同基向量张成的示例二](assets/span/different-basis-vectors/DifferentBasisSpanExample2.svg)

答案是：用这两个向量，你可以这样描述**每一个**可能的二维向量；为什么，值得你自己想一想。这样一对新的基向量，仍然能让你在一对数与二维向量之间来回转换，只是对应关系和使用标准基 $\hat{\imath}$、$\hat{\jmath}$ 时明显不同。

![不同基向量张成的示例三](assets/span/different-basis-vectors/DifferentBasisSpanExample3.svg)

$$
\left[\begin{array}{c}-0.8 \\ 1.3\end{array}\right] \neq \left[\begin{array}{c}3.1 \\ -2.9\end{array}\right]
$$

我们会在后面某一章详细讨论不同坐标系之间的关系；现在你只需要体会到：任何用数字描述向量的方式，都取决于你选择的基向量。

## 线性组合

像这样把两个向量分别缩放再相加，就叫做这两个向量的「线性组合」。

![带说明的线性组合](assets/span/linear-combination/LinearCombinationWithDescription.svg)

这里的「线性」一词从何而来？它和直线有什么关系？当你用一个标量乘一个向量时，改变的是这个向量的长度。让所有实数轮流去乘这个向量，就会得到一条穿过原点、也穿过该向量所对应点的无限长直线。

![线性组合与直线](assets/span/linear-combination/LinearCombinationVectorsAndLines.svg)

所以，两个向量的线性组合，就是把这两条直线组合起来的一种方式。对大多数向量对来说，如果让两个标量自由变化，考虑所有可能得到的向量，你就能到达平面上的每一个点。每一个二维向量都在你的掌握之中。

![标量自由变化](assets/span/linear-combination/LinearCombinationScalarsRangeFree.svg)

但是，如果你最初的两个向量恰好共线，那么标量乘法产生的直线就是同一条；把它们相加，也不可能得到这条直线以外的向量。

![线性相关的两个向量](assets/span/linear-combination/LinearCombinationLinearlyDependent.svg)

还有第三种可能：两个向量都是零向量，那你就只能停在原点。

## 张成空间

给定一对向量，用它们的线性组合能够到达的所有向量的集合，叫做这两个向量的「张成空间」。用行话重述刚才的结论：大多数二维向量对的张成空间是整个二维空间；当它们共线时，张成空间是所有箭尖落在某条直线上的向量。

![线性组合的张成空间](assets/span/span/SpanOfLinearCombination.svg)

还记得我们说过，线性代数围绕向量加法和数乘展开吗？两个向量的张成空间，本质上就是在问：只使用向量加法和数乘这两个基本运算，你能到达哪些向量？

**由 $a\vec{\mathbf{v}} + b\vec{\mathbf{w}}$ 组成的线性组合，哪两个向量只会产生落在同一条直线上的向量？**

- $\vec{\mathbf{v}} = \left[\begin{array}{c}2 \\ 3\end{array}\right]$ 和 $\vec{\mathbf{w}} = \left[\begin{array}{c}-1 \\ -1.5\end{array}\right]$
- $\vec{\mathbf{v}} = \left[\begin{array}{c}2 \\ 3\end{array}\right]$ 和 $\vec{\mathbf{w}} = \left[\begin{array}{c}3 \\ 2\end{array}\right]$
- $\vec{\mathbf{v}} = \left[\begin{array}{c}2 \\ 3\end{array}\right]$ 和 $\vec{\mathbf{w}} = \left[\begin{array}{c}-3 \\ 2\end{array}\right]$
- $\vec{\mathbf{v}} = \left[\begin{array}{c}2 \\ 3\end{array}\right]$ 和 $\vec{\mathbf{w}} = \left[\begin{array}{c}1 \\ 2\end{array}\right]$

**$\begin{bmatrix}3\\ -2\end{bmatrix}$ 和 $\begin{bmatrix}-6\\ 4\end{bmatrix}$ 的张成空间是什么？**

- 一个点
- 一条直线
- 整个二维平面

## 向量与点

这里适合谈一谈人们常把向量看成点的习惯。如果想着一条直线上坐着一整族向量，画面会很拥挤；如果想着所有二维向量同时填满整个平面，就更拥挤了。

![箭头](assets/span/vectors-vs-points/arrow.jpg)

所以，处理这样一族向量时，通常只用空间中的一个点来表示每个向量，也就是箭头尖所在的那个点。这样，如果你想考虑箭尖落在某条直线上的所有向量，直接想那条直线本身就可以了。

![点与直线](assets/span/vectors-vs-points/point_line.jpg)

同样，要思考所有可能的二维向量，可以把每个向量想成它箭尖所在的点；要一次性思考它们全体，就只要想那张无限延伸的平面——二维空间本身，把箭头留在想象之外。

![点与空间](assets/span/vectors-vs-points/point_space.jpg)

一般地，如果只考虑单个向量，就把它想成箭头；如果要考虑一族向量，把它们想成点会更方便。

## 三维空间中的张成空间

如果把向量放到三维空间里，张成空间会变得更有意思。比如，在三维空间中取两个方向不同的向量，它们的张成空间是什么？

![三维中两个向量的张成空间（未画出平面）](assets/span/span-in-3d/SpanOfTwoVectorsIn3dNoPlane.svg)

它们的张成空间，就是这两个向量所有可能线性组合的集合；也就是说，分别用某个标量缩放这两个向量，再相加，能得到的所有向量。

![三维中的线性组合](assets/span/span-in-3d/LinearCombination3d.svg)

你可以想象有两个旋钮，分别控制线性组合里的两个标量。转动旋钮，把缩放后的向量相加，再跟着结果向量的箭尖看：箭尖会描出一张穿过三维空间原点的平面。

![三维中两个向量的张成空间](assets/span/span-in-3d/SpanOfTwoVectorsIn3d.svg)

这张平面就是这两个向量的张成空间。更准确地说，所有箭尖落在这张平面上的向量，构成这两个向量的张成空间。这个画面是不是很漂亮？

如果再加入第三个向量，考虑三个向量的张成空间，会怎样？三个向量的线性组合，定义和两个向量差不多：选三个标量，分别缩放三个向量，再把它们相加。它们的张成空间，仍然是所有可能线性组合的集合。

![三个向量的线性组合与直线](assets/span/span-in-3d/LinearCombinationOfThreeVectorsWithLines.svg)

*$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$、$\vec{\mathbf{u}}$ 的线性组合：$a\vec{\mathbf{v}} + b\vec{\mathbf{w}} + c\vec{\mathbf{u}}$*

加入第三个向量后，有两种可能：

1. 如果第三个向量恰好落在前两个向量的张成空间里，那么张成空间不变，你仍然被困在那张平面上。换句话说，把第三个向量的某个缩放版本加到前两个向量的线性组合上，不会让你到达任何新的向量。

![第三个向量在张成空间内](assets/span/span-in-3d/ThirdVectorIsInSpan.svg)

2. 如果你随便选一个第三个向量，它几乎不可能落在前两个向量的张成空间里。这时它指向一个独立的方向，于是打开了通往所有三维向量的大门！可以这样理解：当你缩放这个新的第三个向量时，它会带着前两个向量的张成空间移动，从而扫过整个空间。

![第三个向量不在张成空间内](assets/span/span-in-3d/ThirdVectorIsNotInSpan.svg)

这有点像你充分利用了手头三个自由变化的标量，去访问空间的三整个维度。

在第三种向量落在前两个向量张成空间里的情况，或者两个向量恰好共线的情况，我们需要一些术语，来描述「至少有一个向量是多余的、没有为张成空间增加任何东西」这件事。只要出现这种情况——你有一组向量，去掉其中一个也不会缩小张成空间——我们就说这些向量「线性相关」。

![线性相关](assets/span/span-in-3d/LinearlyDependent.svg)

换一种说法：其中一个向量可以表示成其他向量的线性组合。也就是说，它已经在另外两个向量的张成空间里了。

![三维中的线性相关](assets/span/span-in-3d/LinearlyDependent3d.svg)

反过来，如果每个向量都确实为张成空间增加了一个维度，我们就说它们「线性无关」。

![三维中的线性无关](assets/span/span-in-3d/LinearlyIndependent3d.svg)

下一章我们进入矩阵与空间变换。到时见！

## 问题

**已知下图所示的两个向量 $\left[\begin{array}{c} 0 \\ 3 \\ 2 \end{array}\right]$ 和 $\left[\begin{array}{c} 0 \\ 1 \\ -2 \end{array}\right]$ 的张成空间：**

![三维中判断线性相关或无关](assets/span/questions/IndepentOrDependent3d.svg)

**下列哪个向量与向量 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 线性相关？**

- $\left[\begin{array}{c} 1 \\ 0 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} -2 \\ 4 \\ 0 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ 2 \\ 3 \end{array}\right]$
- $\left[\begin{array}{c} 0 \\ -2 \\ 4 \end{array}\right]$

**「基」的技术定义是：一组线性无关、且能张成该空间的向量。结合我们前面关于基的描述，以及你对「张成」和「线性无关」的理解，为什么这个定义说得通？**

**已知下图两个向量的线性组合：**

![正交基](assets/span/questions/OrthogonalBasis.svg)

**要得到向量 $\left[\begin{array}{c} 7 \\ 4 \end{array}\right]$，标量 $a$ 和 $b$ 分别是多少？**

- $a=1,b=-2$
- $a=-1,b=2$
- $a=2,b=-1$
- $a=-2,b=-1$

---

**下一课：** [线性变换与矩阵](https://www.3blue1brown.com/lessons/linear-transformations)

---

来源：[Linear combinations, span, and basis vectors | Chapter 2](https://www.3blue1brown.com/lessons/span) · 2016 年 8 月 6 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way
