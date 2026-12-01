# 行列式

行列式有非常自然的视觉直觉；虽然它的公式看起来比实际复杂得多。

*2016 年 8 月 10 日 · 讲解 Grant Sanderson · 文字改编 River Way · [观看视频](https://www.youtube.com/watch?v=Ip3X9LOh2dk)*

> 计算的目的在于洞察，而不在于数字。
>
> \- Richard Hamming

## 面积缩放

有一件事对理解一个给定变换出奇地有用：精确测量这个变换把东西拉伸或压缩了多少。更具体地说，测量某个区域的面积增大或缩小了多少倍。

![面积缩放](assets/determinant/scale_areas.svg)

例如，矩阵 $\begin{bmatrix}3&0\\0&2\end{bmatrix}$ 把 $\hat{\imath}$ 放大 $3$ 倍，把 $\hat{\jmath}$ 放大 $2$ 倍。怎么看出空间被拉伸了多少倍？把注意力集中在这样一个 $1\times1$ 正方形上：底边落在 $\hat{\imath}$ 上，左边落在 $\hat{\jmath}$ 上。经过变换，它变成一个 $2\times3$ 的矩形。

![缩放矩形](assets/determinant/scale_rectangle.svg)

这个区域一开始面积是 $1$，最后面积是 $2\times3=6$，所以可以说这个线性变换把面积放大了 $6$ 倍。

![剪切矩形](assets/determinant/shear_rectangle.svg)

所以，尽管这个变换把东西推来推去，它似乎没有改变面积。不过，如果你知道那一个单位正方形的面积如何变化，也就知道了空间中任何区域的面积如何变化。首先注意：网格中一个正方形发生了什么，网格中任何其他正方形也会发生同样的事，不管那个正方形多大。这是因为网格线保持平行且等距。

![任意正方形](assets/determinant/any_square.svg)

其次，任何不是网格正方形的形状，都可以用网格正方形来近似；网格正方形取得足够小，近似就可以任意好。既然所有小网格正方形的面积都按同一个倍数缩放，整个不规则形状的面积也会按这个倍数缩放。

![任意形状](assets/determinant/arbitrary_shape.svg)

这个特殊的缩放倍数——线性变换改变面积的倍数——叫做这个变换的「行列式」。

![行列式为 6](assets/determinant/determinant_6.svg)

稍后我会展示如何用矩阵计算变换的行列式；但理解它代表什么，比会计算重要得多。

例如，如果一个变换把区域面积放大 $3$ 倍，它的行列式就是 $3$。

![行列式为 3](assets/determinant/determinant_3.svg)

如果一个变换把所有面积压缩到原来的 $\frac12$，它的行列式就是 $\frac12$。

![行列式为 0.5](assets/determinant/determinant_0.5.svg)

**下面这个变换的行列式是多少？**

![行列式选择题](assets/determinant/determinant_scale_question.svg)

- $1$
- $2$
- $4$
- $8$

如果一个二维变换把整个空间压到一条直线上，甚至压到一个点上，那么它的行列式就是 $0$，因为每个区域的面积都变成了 $0$。

![行列式为 0](assets/determinant/determinant_0.svg)

最后这一点尤其重要：检查一个矩阵的行列式是否为 $0$，就能判断它对应的变换是否把一切压进了更低的维度。后面几章你会看到，为什么值得思考这件事。现在我只想先建立视觉直觉——这件事本身就很美。

## 负的行列式

其实，我目前说的还不完全对。完整的行列式概念允许负值；但「把面积缩放一个负数倍」是什么意思？

$$
\det\left(
\begin{bmatrix}1 & 2 \\3 & 4\end{bmatrix}
\right)
=
-2
$$

这和「定向」这个概念有关。例如，正常情况下 $\hat{\jmath}$ 在 $\hat{\imath}$ 的左边。

![j 在 i 左边](assets/determinant/j_left_of_i.svg)

但经过这个变换后，$L(\hat{\jmath})$ 跑到了 $L(\hat{\imath})$ 的右边。

![j 在 i 右边](assets/determinant/j_right_of_i.svg)

如果把二维空间想成一张纸，这样的变换就像把纸翻到了另一面。做这种事的变换，叫做「反转了空间的定向」。只要发生这种事，行列式就是负的。行列式的绝对值，仍然告诉你面积被缩放的倍数。

$$
\det\left(
\begin{bmatrix}1.5 & 1 \\2 & -2\end{bmatrix}
\right)
=
-5
$$

**矩阵 $\begin{bmatrix}1&2\\3&4\end{bmatrix}$ 的行列式告诉了我们关于空间的什么？**

为什么「负面积」会是描述定向翻转的一种自然方式？想一想：让 $\hat{\imath}$ 慢慢靠近 $\hat{\jmath}$，会得到一系列变换。$\hat{\imath}$ 越靠近，空间中所有面积就被压得越扁，行列式越接近 $0$。当 $\hat{\imath}$ 与 $\hat{\jmath}$ 重合时，行列式是 $0$。如果 $\hat{\imath}$ 继续沿着原来的方向越过 $\hat{\jmath}$，行列式继续减小、变成负数，是不是很自然？

## 三维情形

好了，这就是二维行列式的理解。那么三维中它应该意味着什么？它同样告诉你变换把东西缩放了多少倍，只不过这次是**体积**被缩放的倍数。

就像二维中最容易的办法是盯住一个面积为 $1$ 的特定正方形、只看它发生了什么；三维中，可以盯住一个特定的 $1\times1\times1$ 立方体，它的三条棱分别落在基向量 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$ 上。

![单位立方体](assets/determinant/unit_cube.svg)

经过变换，这个立方体可能被扭曲成一个斜的立方体。这个形状有一个绝妙的名字：**平行六面体**。如果教授带着浓重的俄语口音念出这个词，会更令人愉快。

![平行六面体](assets/determinant/parallelepiped.svg)

这个立方体一开始体积是 $1$，而行列式给出任何体积被缩放的倍数，所以你可以直接把行列式理解成：这个立方体变成的平行六面体的体积。

$$
\det\left(
\begin{bmatrix}-1.0 & 0.0 & 0.05 \\0.15 & 1.0 & 0.05 \\0.0 & 0.25 & 1.0\end{bmatrix}
\right)
=
\begin{matrix}\text{这个平行六面体的}\\\text{体积}\end{matrix}
$$

行列式为 $0$ 意味着整个空间被压到体积为零的东西上：一个平面、一条直线，或者最极端的情况下，压成原点处的一个点。

![扁平的平行六面体](assets/determinant/flat_parallelepiped.svg)

上面的单位立方体变成了一个扁平的平行六面体，也就是平行四边形。

$$
\det\left(
\begin{bmatrix}1.0 & 0.0 & 1.0 \\0.5 & 1.0 & 1.5 \\1.0 & 0.0 & 1.0\end{bmatrix}
\right)
=
0
$$

### 三维中的负行列式

三维中的负行列式又意味着什么？

描述三维定向的一种方式，是右手定则：右手食指指向 $\hat{\imath}$，中指指向 $\hat{\jmath}$，这时竖起大拇指，它指向 $\hat{k}$。

![右手基](assets/determinant/hand_basis.svg)

如果变换后你仍然能用右手做出这个动作，定向没有改变，行列式为正。否则，如果变换后只有用左手才说得通，定向就翻转了，行列式为负。

![左手与右手](assets/determinant/hands.svg)

**下面这个变换的行列式是什么符号？**

![判断行列式的符号](assets/determinant/question_parallelepiped.svg)

- 正
- 负

## 计算

那么，行列式到底怎么算？

### 二维

这是 $2\times2$ 矩阵的公式：

$$
\det\left(
\begin{bmatrix}a&b \\c&d\end{bmatrix}
\right)
=
ad-bc
$$

这个公式有一部分直觉。假设 $b$ 和 $c$ 都是 $0$。那么 $a$ 告诉你 $\hat{\imath}$ 在 $x$ 方向被拉伸了多少，$d$ 告诉你 $\hat{\jmath}$ 在 $y$ 方向被拉伸了多少。所以如果其他项都是 $0$，$a\cdot d$ 给出我们那个单位正方形变成的矩形面积，这就说得通了——就像前面的 $\begin{bmatrix}3&0\\0&2\end{bmatrix}$ 例子。

![缩放矩阵的行列式](assets/determinant/scale_determinant.svg)

即使 $b$、$c$ 中只有一个为 $0$，你也会得到一个底为 $a$、高为 $d$ 的平行四边形，面积仍然是 $a\cdot d$。

![剪切矩阵的行列式](assets/determinant/shear_determinant.svg)

粗略地说，如果 $b$ 和 $c$ 都不为 $0$，$b\cdot c$ 这一项告诉你这个矩形在对角线方向上被拉伸或压缩了多少。它反映了 $\hat{\imath}$ 在 $y$ 方向改变了多少，以及 $\hat{\jmath}$ 在 $x$ 方向改变了多少。下面这张图给出了 $b\cdot c$ 这一项更精确的说明。

![行列式公式示意图](assets/determinant/determinant_diagram.svg)

如果你觉得自己必须会手算行列式，那唯一的办法就是拿几个矩阵练一练；关于计算本身，我没有什么更多可讲或可展示的。

### 三维

对三维行列式来说，这些话要再乘以三。确实有一个公式；如果你觉得自己必须会算，就练几个矩阵，或者去看 Sal Khan 演示几个例子。

$$
\det\left(
\begin{bmatrix}a & b & c \\d & e & f \\g & h & i\end{bmatrix}
\right)
=
a\det\left(\begin{bmatrix}e&f \\h&i\end{bmatrix}\right)
-
b\det\left(\begin{bmatrix}d&f \\g&i\end{bmatrix}\right)
+
c\det\left(\begin{bmatrix}d&e \\g&h\end{bmatrix}\right)
$$

说实话，我不认为这些计算属于线性代数的本质；但我**绝对**认为，理解行列式代表什么，属于线性代数的本质。

## 矩阵乘法

有一个有趣的问题值得思考：两个矩阵相乘后，乘积矩阵的行列式，等于原来两个矩阵行列式的乘积。

$$
\det(M_1M_2)=\det(M_1)\det(M_2)
$$

如果你想用数字证明它，那会是一团可怕的乱麻。**但你能用一句话解释为什么吗？**

---

**下一课：** [逆矩阵、列空间与零空间](https://www.3blue1brown.com/lessons/inverse-matrices)

---

来源：[The determinant | Chapter 6](https://www.3blue1brown.com/lessons/determinant) · 2016 年 8 月 10 日 · 讲解 Grant Sanderson · 文字改编 River Way
