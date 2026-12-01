# 线性变换与矩阵

把矩阵看成空间变换，而不是数字网格，线性代数的大量内容就开始说得通。

“不幸的是，没人能告诉你 Matrix 是什么。你必须自己去看。”

—— Morpheus

如果有一个主题能让线性代数其他内容突然开窍，可能就是它：线性变换以及它与矩阵的关系。本章聚焦二维线性变换长什么样，以及它与矩阵—向量乘法的关系。特别地，我们要展示一种不靠死记硬背理解矩阵乘法的方式。

## 变换就是函数

先拆词：“线性变换”。变换基本上是函数的花哨说法：接收输入，为每个输入吐出输出。在线性代数语境中，变换接收一个向量，吐出另一个向量。

![原站插图](assets/linear-transformations/read-001.svg)

既然变换和函数同义，为什么用“变换”？因为它暗示一种可视化输入—输出关系的方式。图像只适合一两个数输入、一个数输出的函数；理解向量函数，运动是很好的方式。

如果变换把输入向量送到输出向量，就想象输入向量移动到输出向量。

![原站插图](assets/linear-transformations/read-002.svg)

要理解整个变换，就想象每个可能向量都移动到对应输出向量。

所有向量同时画成箭头会很拥挤。所以把每个向量想成一个点——箭头尖端所在点。这样，变换就是空间中每个点移动到另一个点。

二维变换中，为感受形状，可以让无限网格的所有点一起动。保留一张静态背景网格，有助于追踪起点和终点。

用这种方式可视化二维输入、二维输出函数很漂亮，静态黑板往往难以传达。这里还有两个特别漂亮的例子。

![原站插图](assets/linear-transformations/read-003.jpg)

![原站插图](assets/linear-transformations/read-004.jpg)

## 什么让变换“线性”？

任意变换可能很复杂；线性代数只研究一类更容易理解的变换，叫线性变换。视觉上，变换是“线性”的，需要两个性质：所有直线仍是直线，不能弯曲；原点保持不动。

![原站插图](assets/linear-transformations/read-005.jpg)

例如，这个不是线性变换，因为线弯了。

![原站插图](assets/linear-transformations/read-006.jpg)

这个也不是，因为原点移动了。

![原站插图](assets/linear-transformations/read-007.jpg)

这个保持原点，看起来也保持直线，但那只是因为我们只画了水平、垂直网格线。

![原站插图](assets/linear-transformations/read-008.jpg)

看它对一条斜线做什么，就会清楚它不是线性变换：它把斜线弄弯了。

![原站插图](assets/linear-transformations/read-009.jpg)

一般地，线性变换保持网格线平行且等距，但可能改变原本相互垂直的网格线之间的角度。有些线性变换容易想，比如绕原点旋转。

![原站插图](assets/linear-transformations/read-010.jpg)

![原站插图](assets/linear-transformations/read-011.jpg)

其他一些，后面会看到，用语言描述比较棘手。

**第 1 题：** 下图哪些变换是线性的？

![原站插图](assets/linear-transformations/read-012.jpg)

- A
- B
- C
- D

**答案：** C。A、B、D 中都有一组网格线变弯，不再满足“所有直线仍是直线、网格线平行且等距”；只有 C 的网格线仍是直线、平行且等距，原点也保持不动。

## 矩阵

怎样用数值完成这些变换？比如你在编程做教学动画，给电脑什么公式，使你给出向量坐标后，它能告诉你落点的坐标？

![原站插图](assets/linear-transformations/read-013.svg)

事实证明，只需记录两个基向量 $\hat{\imath}$ 和 $\hat{\jmath}$ 去了哪里，其余全都会跟上。

例如向量 $\vec v$ 坐标：

$$
\begin{bmatrix}-1\\2\end{bmatrix}
$$

即 $-1\hat{\imath}+2\hat{\jmath}$。

![原站插图](assets/linear-transformations/read-014.svg)

播放某个变换，跟踪三个向量。网格线保持平行等距这一性质有一个重要推论：$\vec v$ 落点等于 $(-1)$ 乘 $\hat{\imath}$ 的落点，加 $2$ 乘 $\hat{\jmath}$ 的落点。

![原站插图](assets/linear-transformations/read-015.svg)

换句话说，它原本是 $\hat{\imath},\hat{\jmath}$ 的某个线性组合，最后落在两个基向量落点的同一个线性组合上。

![原站插图](assets/linear-transformations/read-016.svg)

既然我们展示了完整变换，你本可以直接看到 $\vec v$ 落在：

$$
\begin{bmatrix}5\\2\end{bmatrix}
$$

但酷的是，这给了我们一种不用看动画就能推断落点的方法。

![原站插图](assets/linear-transformations/read-017.svg)

值得停下来想，这很重要。

**第 2 题：** 已知某变换把 $\hat{\imath}$ 送到 $\begin{bmatrix}-1\\1\end{bmatrix}$，把 $\hat{\jmath}$ 送到 $\begin{bmatrix}-2\\-1\end{bmatrix}$，它会把输入向量 $\begin{bmatrix}-3\\-1\end{bmatrix}$ 变换成什么？

- $\begin{bmatrix}5\\-2\end{bmatrix}$
- $\begin{bmatrix}4\\-1\end{bmatrix}$
- $\begin{bmatrix}-5\\2\end{bmatrix}$
- $\begin{bmatrix}5\\1\end{bmatrix}$

**答案：** $\begin{bmatrix}5\\-2\end{bmatrix}$（第一项）。按坐标组合两列的落点：$-3\begin{bmatrix}-1\\1\end{bmatrix}+(-1)\begin{bmatrix}-2\\-1\end{bmatrix}=\begin{bmatrix}3\\-3\end{bmatrix}+\begin{bmatrix}2\\1\end{bmatrix}=\begin{bmatrix}5\\-2\end{bmatrix}$。

只要记录 $\hat{\imath},\hat{\jmath}$ 的落点，这个方法对任何输入向量都成立。

写成一般坐标 $x,y$：它会落在 $x$ 乘 $\hat{\imath}$ 的落点：

$$
\begin{bmatrix}1\\-2\end{bmatrix}
$$

加 $y$ 乘 $\hat{\jmath}$ 的落点：

$$
\begin{bmatrix}3\\0\end{bmatrix}
$$

求和得到：

$$
\begin{bmatrix}1x+3y\\-2x+0y\end{bmatrix}
$$

给任何向量，都能用这个公式算出落点。

也就是说，二维线性变换完全由四个数描述：$\hat{\imath}$ 落点的两个坐标，$\hat{\jmath}$ 落点的两个坐标。很酷吧？

![原站插图](assets/linear-transformations/read-018.svg)

通常把这四个数打包成 $2\times2$ 数字网格，叫“$2\times2$ 矩阵”；列可以解释为 $\hat{\imath},\hat{\jmath}$ 落点这两个特殊向量。

![原站插图](assets/linear-transformations/read-019.svg)

给定描述线性变换的 $2\times2$ 矩阵和具体向量，想知道变换把向量送到哪：取向量坐标，分别乘对应列，再把结果相加。这对应“缩放后的新基向量相加”。

![原站插图](assets/linear-transformations/read-020.svg)

**第 3 题：** 把输入 $\begin{bmatrix}3\\-4\end{bmatrix}$ 交给矩阵 $\begin{bmatrix}1&-6\\4&2\end{bmatrix}$ 描述的线性变换，会得到什么向量？

- $\begin{bmatrix}28\\8\end{bmatrix}$
- $\begin{bmatrix}-22\\10\end{bmatrix}$
- $\begin{bmatrix}27\\4\end{bmatrix}$
- $\begin{bmatrix}22\\10\end{bmatrix}$

**答案：** $\begin{bmatrix}27\\4\end{bmatrix}$（第三项）。$3\begin{bmatrix}1\\4\end{bmatrix}+(-4)\begin{bmatrix}-6\\2\end{bmatrix}=\begin{bmatrix}3\\12\end{bmatrix}+\begin{bmatrix}24\\-8\end{bmatrix}=\begin{bmatrix}27\\4\end{bmatrix}$。

推广到一般矩阵：

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
$$

和向量：

$$
\begin{bmatrix}x\\y\end{bmatrix}
$$

结果是什么？第一列：

$$
\begin{bmatrix}a\\c\end{bmatrix}
$$

是第一个基向量的落点；第二列：

$$
\begin{bmatrix}b\\d\end{bmatrix}
$$

是第二个基向量的落点。

结果是：

$$
x\begin{bmatrix}a\\c\end{bmatrix}
+y\begin{bmatrix}b\\d\end{bmatrix}
=
\begin{bmatrix}ax+by\\cx+dy\end{bmatrix}
$$

![原站插图](assets/linear-transformations/read-021.svg)

把矩阵放在向量左边，像函数一样，就定义了“矩阵向量乘法”。然后可以让高中生无缘无故背这个公式。

![原站插图](assets/linear-transformations/read-022.svg)

但把列看成基向量的变换版本，把结果看成这些向量的适当线性组合，不是更有趣吗？

![原站插图](assets/linear-transformations/read-023.svg)

## 例子

练习用矩阵描述几个线性变换。

### 旋转

把整个空间逆时针旋转 90 度：$\hat{\imath}$ 落在：

$$
\begin{bmatrix}0\\1\end{bmatrix}
$$

$\hat{\jmath}$ 落在：

$$
\begin{bmatrix}-1\\0\end{bmatrix}
$$

所以矩阵的列是这两者。

想知道任意向量逆时针转 90 度后怎样，用这个矩阵乘它的坐标。

![原站插图](assets/linear-transformations/read-024.svg)

**第 4 题：** 用旋转矩阵 $\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ 乘向量 $\begin{bmatrix}2\\3\end{bmatrix}$，结果是什么？

- $\begin{bmatrix}-3\\2\end{bmatrix}$
- $\begin{bmatrix}-2\\3\end{bmatrix}$
- $\begin{bmatrix}3\\2\end{bmatrix}$
- $\begin{bmatrix}3\\-2\end{bmatrix}$

**答案：** $\begin{bmatrix}-3\\2\end{bmatrix}$（第一项）。$2\begin{bmatrix}0\\1\end{bmatrix}+3\begin{bmatrix}-1\\0\end{bmatrix}=\begin{bmatrix}-3\\2\end{bmatrix}$。

### 剪切

一个有趣且专门命名的变换：“剪切”。

$\hat{\imath}$ 不动，所以第一列是：

$$
\begin{bmatrix}1\\0\end{bmatrix}
$$

$\hat{\jmath}$ 移到：

$$
\begin{bmatrix}1\\1\end{bmatrix}
$$

成为第二列。

![原站插图](assets/linear-transformations/read-025.svg)

剪切如何变换给定向量，仍然是用这个矩阵乘向量。

![原站插图](assets/linear-transformations/read-026.svg)

### 从矩阵反推变换

反过来呢？给定矩阵，列是：

$$
\begin{bmatrix}1\\2\end{bmatrix},
\quad
\begin{bmatrix}3\\1\end{bmatrix}
$$

你能推断它的变换长什么样吗？停一下，试着在脑中想象。

### 线性相关的列

如果 $\hat{\imath},\hat{\jmath}$ 的落点线性相关——上一章说过，就是一个是另一个的缩放——线性变换会把整个二维空间压缩到这两个向量所在的直线上，也就是它们的张成直线。

## 形式性质

可能的变换多得不可想象，其中许多颇难理解。线性代数只研究线性变换，定义为网格线保持平行等距的变换。除了几何“线性”，还可以用两个性质表达函数线性：

$$
L(\vec v+\vec w)=L(\vec v)+L(\vec w)
$$

$$
L(c\vec v)=cL(\vec v)
$$

![原站插图](assets/linear-transformations/read-027.svg)

为体会这两个性质限制多强，并推想这对线性变换的外观意味着什么，回想上一章的一个重要事实：当你写出带坐标的向量

$$
\vec v=\begin{bmatrix}-1\\2\end{bmatrix}
$$

实际上就是把它写成两个基向量的线性组合。

![原站插图](assets/linear-transformations/read-028.svg)

分别看变换对 $-1\hat{\imath}$ 和 $2\hat{\jmath}$ 的作用。变换保持加法，意味着：

$$
L(\vec v)=L(-1\hat{\imath})+L(2\hat{\jmath})
$$

![原站插图](assets/linear-transformations/read-029.svg)

变换保持数乘，所以可以把线性组合改写成“变换后的基向量乘以输入向量坐标”。

![原站插图](assets/linear-transformations/read-030.svg)

这就是为什么知道两个基向量去哪，其他全都确定。其实，任何张成二维空间的其他向量对，知道它们去哪也能确定整个变换；但 $\hat{\imath},\hat{\jmath}$ 是标准基，所以矩阵用它们写。

**第 5 题：** 某个线性变换把 $\begin{bmatrix}2\\3\end{bmatrix}$ 送到 $\begin{bmatrix}8\\1\end{bmatrix}$，把 $\begin{bmatrix}-2\\1\end{bmatrix}$ 送到 $\begin{bmatrix}0\\3\end{bmatrix}$，描述它的变换矩阵是什么？

- $\begin{bmatrix}1&2\\-1&1\end{bmatrix}$
- $\begin{bmatrix}2&1\\1&1\end{bmatrix}$
- $\begin{bmatrix}1&-2\\-1&1\end{bmatrix}$
- $\begin{bmatrix}1&2\\1&-1\end{bmatrix}$

**答案：** $\begin{bmatrix}1&2\\-1&1\end{bmatrix}$（第一项）。矩阵的两列是两个基向量的落点，验证：$\begin{bmatrix}1&2\\-1&1\end{bmatrix}\begin{bmatrix}2\\3\end{bmatrix}=\begin{bmatrix}8\\1\end{bmatrix}$，$\begin{bmatrix}1&2\\-1&1\end{bmatrix}\begin{bmatrix}-2\\1\end{bmatrix}=\begin{bmatrix}0\\3\end{bmatrix}$。

用这些形式性质，为什么原点必须不动？

## 结论

把矩阵理解成变换，是理解矩阵各种构造和定义的强大心智工具；后面会探索矩阵乘法、行列式、解方程组、特征值等。所有这些情况，脑中保留线性变换的图像，能让计算好懂很多。

反过来，有些情况你想描述空间操作；图形编程有大量例子。此时知道矩阵能符号化描述这些变换、便于具体计算，极其有用。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Linear transformations and matrices](https://www.3blue1brown.com/lessons/linear-transformations) · 3Blue1Brown · 中文翻译。

