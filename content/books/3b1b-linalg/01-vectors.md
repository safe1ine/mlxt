# 向量

这一课讲的是向量的多种理解方式，以及向量的运算。

*2016 年 8 月 6 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way · [观看视频](https://www.youtube.com/watch?v=fNk_zzaMoSs)*

## 对向量的几种理解

> 把数字引入为坐标，是一种暴力。
>
> \- Hermann Weyl

线性代数最基本的构件是向量，所以值得先确认一下：我们说的「向量」到底指什么。

![向量示例](assets/vectors/introduction/VectorExample.svg)

从广义上说，向量有三种彼此不同又相互关联的理解，我分别称为物理学生的视角、计算机科学的视角和数学家的视角。

![三种视角](assets/vectors/introduction/perspectives.svg)

### 物理视角

物理学生的视角是：向量是空间中的箭头。决定一个给定向量的是它的长度和方向；只要这两点相同，你把它平移到任何地方，它仍然是同一个向量。

![长度与方向](assets/vectors/introduction/MagnitudeAndDirection.svg)

位于平面中的向量是二维的，位于我们所在的更广阔空间中的向量是三维的。

![二维与三维向量](assets/vectors/introduction/2dAnd3DVectors.jpg)

### 计算机科学视角

计算机科学的视角是：向量是有序的一组数。比如，如果你在做房价分析，只关心面积和价格这两个特征，就可以把每套房子建模成一对数：第一个表示面积，第二个表示价格。

$$
\left[\begin{array}{l}
2,600 \mathrm{ft}^2 \\
\$ 300,000
\end{array}\right]
$$

注意，顺序在这里很重要。用行话说，你是在把房子建模成二维向量；这里的「向量」基本上就是「列表」的时髦说法，而它之所以是二维的，是因为这个列表的长度为 2。

### 数学家的视角

数学家把上面两种观点都推广了：只要一个对象有合理的「两个向量相加」和「向量乘一个数」的概念，它就可以是向量——这两个运算我们会在本章后面讲到。

![数学家的视角](assets/vectors/introduction/MathematiciansPerspective.svg)

这种视角的细节相当抽象，在本系列后面讲到它之前，暂时忽略它是有好处的，先停留在更具体的场景中。我们在这里提它，是因为它暗示了一件事：向量加法和数乘这两个想法，会在后面的所有主题中扮演重要角色。

## 关于坐标系

虽然你们中的许多人已经熟悉坐标系，还是值得明确地走一遍，因为线性代数两个主要视角之间所有重要的来回转换，都发生在这里。先把注意力放在二维：你有一条水平线，叫 $x$ 轴；一条竖直线，叫 $y$ 轴。

![坐标轴](assets/vectors/coordinate-systems/CoordinateSystemAxes.svg)

它们相交的地方叫原点，你应该把它想成空间的中心，也是所有向量的起点。

![原点](assets/vectors/coordinate-systems/CoordinateSystemOrigin.svg)

选定任意一段距离作为长度 $1$，然后在每条轴上按这个间距画刻度。

![刻度](assets/vectors/coordinate-systems/CoordinateSystemTickMarks.svg)

当我们想表达「整个二维空间」这个概念时——这在本书中会经常出现——我们会把这些刻度延长成网格线，就像这样：

![网格](assets/vectors/coordinate-systems/CoordinateSystemGrid.svg)

我们约定：说到「向量」这个词时，心里要有一个固定的画面。考虑到这里追求的是几何直觉，每引入一个与向量有关的新主题，我们都希望你首先想到一支箭头——具体来说，是坐标系里的一支箭头，比如 $xy$ 平面中箭尾落在原点的一支箭头。

![向量是一支箭头](assets/vectors/coordinate-systems/VectorAsArrow.svg)

向量的坐标是一对数，它基本上是在说明：如何从位于原点的箭尾走到箭尖。第一个数告诉你沿 $x$ 轴走多远，正数表示向右，负数表示向左；第二个数告诉你接着沿平行于 $y$ 轴的方向走多远，正数表示向上，负数表示向下。

![向量坐标](assets/vectors/coordinate-systems/VectorCoordinates.svg)

为了把向量和点区分开，惯例是竖着写这对数，并在外面加方括号。每一对数都给出**唯一**一个向量，每一个向量也**唯一**对应一对数。

**先向下走 $4$ 个单位，再向右走 $7$ 个单位，对应哪个向量？**

- $\begin{bmatrix}-4 \\ 7\end{bmatrix}$
- $\begin{bmatrix}-7 \\ 4\end{bmatrix}$
- $\begin{bmatrix}7 \\ -4\end{bmatrix}$
- $\begin{bmatrix}4 \\ 7\end{bmatrix}$

在三维中，要再加一条 $z$ 轴，它同时垂直于 $x$ 轴和 $y$ 轴。这时，每个向量对应一个有序三元组：第一个数告诉你沿 $x$ 轴移动多远，第二个数告诉你沿平行于 $y$ 轴的方向移动多远，第三个数告诉你沿平行于新 $z$ 轴的方向移动多远。

![三维向量坐标](assets/vectors/coordinate-systems/VectorCoordinates3d.svg)

每一组三个数都给出空间中唯一一个向量，空间中的每一个向量也恰好对应一组三个数。

## 向量运算

那么向量加法，以及用数去乘向量，又是怎么回事？毕竟线性代数的每个主题都围绕这两个运算展开。幸运的是，它们都相当直接。

### 加法

假设我们有两个向量，一个指向上方、略微偏右，另一个指向右方、略微偏下。

![相加前的两个向量](assets/vectors/vector-operations/VectorAdditionPrep.svg)

要把这两个向量相加，就把第二个向量的箭尾移到第一个向量的箭尖上。然后，从第一个向量的箭尾画一支新箭头，画到第二个向量现在的箭尖位置，这支新向量就是它们的和。

![首尾相接求向量和](assets/vectors/vector-operations/VectorAddition.svg)

为什么这样做是合理的？为什么这样定义加法，而不是别的定义？一种理解方式是：每个向量都表示一段运动，一段有距离和方向的位移。如果你先沿第一个向量走一步，再沿第二个向量描述的方向和距离走一步，总效果等同于直接沿这两个向量的和走一步。

你可以把这看成数轴上加法的一种延伸。我们教孩子理解加法时，比如 $2+5$，有一种方式是想成先向右走 $2$ 步，再向右走 $5$ 步；总效果等同于直接向右走 $7$ 步。

![数轴上的加法](assets/vectors/vector-operations/NumberLine.svg)

事实上，我们来看看向量加法用数字表示是什么样。这里第一个向量的坐标是 $\left[\begin{array}{l}1 \\ 2\end{array}\right]$，第二个是 $\left[\begin{array}{c}3 \\ -1\end{array}\right]$。用首尾相接法求它们的和时，你可以把从第一个箭尾到第二个箭尖的路径想成四步：向右走 $1$，向上走 $2$，向右走 $3$，向下走 $1$。

![向量加法的分量](assets/vectors/vector-operations/VectorAdditionComponents.svg)

重新组织这些步骤：先完成所有水平方向的运动，再完成所有竖直方向的运动。这样读出来就是：先向右走 $1+3$，再向上走 $2-1$。所以新向量的坐标是 $4$ 和 $1$。

![重新组织加法步骤](assets/vectors/vector-operations/VectorAdditionComponentsReorganizeSteps.svg)

一般地，在「向量是数字列表」的观点下，把两个向量相加，就是把对应项分别相加。

$$
\left[\begin{array}{l}
x_1 \\
y_1
\end{array}\right]+\left[\begin{array}{l}
x_2 \\
y_2
\end{array}\right]=\left[\begin{array}{l}
x_1+x_2 \\
y_1+y_2
\end{array}\right]
$$

**已知两个向量相加：$\begin{bmatrix}4\\-2\end{bmatrix}+\begin{bmatrix}6\\2\end{bmatrix}$。描述如何从原点走到它们的和。**

- 沿 $x$ 轴正方向走 $10$ 个单位，再沿 $y$ 轴正方向走 $4$ 个单位。
- 沿 $x$ 轴正方向走 $10$ 个单位，$y$ 方向不动。
- 不动，和就在原点。
- $x$ 方向不动，沿 $y$ 轴正方向走 $10$ 个单位。

### 缩放

另一个基本的向量运算，是把向量乘上一个数。看几个例子最容易理解。如果你取数字 $2$，乘以一个给定的向量，就会把这个向量拉长到原来的两倍。

![乘以 2](assets/vectors/vector-operations/VectorScalingByTwo.svg)

如果你把向量乘以 $\frac13$，就会把它压缩到原来长度的三分之一。

![乘以三分之一](assets/vectors/vector-operations/VectorScalingByOneOverThree.svg)

如果你把它乘以一个负数，比如 $-1.5$，向量会先翻转方向，再拉长到 $1.5$ 倍。

![乘以 -1.5](assets/vectors/vector-operations/VectorScalingByNegativeOnePointFive.svg)

这种拉伸、压缩、有时还反转方向的过程，叫做「缩放」。每当你看到像 $2$、$\frac13$ 或 $-1.5$ 这样的数在缩放某个向量，就把它叫做「标量」。事实上，在整个线性代数中，数字的主要作用之一就是缩放向量，所以「标量」和「数」经常可以互换使用。用数字来说，把一个向量拉长到 $2$ 倍，就是把它的每个坐标都乘以 $2$。所以，在「向量是数字列表」的观点下，把一个向量乘以一个标量，就是把它的每个分量都乘以这个标量。

$$
2 \vec{\mathbf{v}}=2 \cdot\left[\begin{array}{l}
x \\
y
\end{array}\right]=\left[\begin{array}{l}
2 x \\
2 y
\end{array}\right]
$$

**$\frac{1}{3} \cdot \left[\begin{array}{c} 12 \\ 9 \end{array}\right]$ 等于多少？**

- $\left[\begin{array}{c} 6 \\ 4.5 \end{array}\right]$
- $\left[\begin{array}{c} 4 \\ 3 \end{array}\right]$
- $\left[\begin{array}{c} 3 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} 4 \\ 4 \end{array}\right]$

## 结语

在接下来的章节里，你会看到我们为什么说，几乎每个线性代数主题都围绕这两个基本运算展开：向量加法和数乘。我们还会在线性代数的最后一章进一步讨论，数学家为什么可以**只**考虑这两个运算，而不依赖你选择用哪种方式表示向量。

说实话，无论你认为向量本质上是空间中的箭头、恰好有一种漂亮的数字表示，还是认为它本质上是数字列表、恰好有一种漂亮的几何解释，都不重要。线性代数的用处，与其说来自其中任何一种观点，不如说来自在两者之间来回转换的能力。它让数据分析师能用可视化的方式理解许多数字列表，从而更清楚地看出数据中的规律，并从全局理解某些运算在做什么。

反过来，它也为物理学家和计算机图形程序员提供了一种语言：用可以交给计算机运算的数字来描述空间以及对空间的操作。比如制作数学动画时，人们会先想清楚空间中发生了什么，再让计算机用数字表示这些内容，最后决定屏幕上每个像素放在哪里；而做这件事，往往离不开对线性代数的理解。

在下一课中，我们会开始接触一些与向量有关的有趣概念，比如张成空间、基和线性相关。

---

**下一课：** [线性组合、张成空间与基向量](https://www.3blue1brown.com/lessons/span)

## 检查答案

1. $\begin{bmatrix}7\\-4\end{bmatrix}$ —— 向下走 $4$ 个单位、向右走 $7$ 个单位，对应 $x=7$、$y=-4$。
2. 沿 $x$ 轴正方向走 $10$ 个单位，$y$ 方向不动 —— 和为 $\begin{bmatrix}10\\0\end{bmatrix}$。
3. $\begin{bmatrix}4\\3\end{bmatrix}$ —— 把 $\begin{bmatrix}12\\9\end{bmatrix}$ 的每个分量都除以 $3$。

---

来源：[Vectors, what even are they?](https://www.3blue1brown.com/lessons/vectors) · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss、River Way · 中文译文
