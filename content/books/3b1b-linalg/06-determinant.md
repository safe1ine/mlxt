# 行列式

行列式有非常自然的视觉直觉，尽管公式让它看起来比实际复杂。

“计算的目的是洞见，不是数字。”

—— Richard Hamming

## 缩放面积

理解一个变换时，一个出乎意料有用的做法，是精确测量它把东西拉伸、压缩多少。更具体地说，测量给定区域的面积增加或减少的倍数。

![原站插图](assets/determinant/read-001.svg)

例如矩阵：

$$
\begin{bmatrix}3&0\\0&2\end{bmatrix}
$$

把 $\hat i$ 放大 3 倍，把 $\hat j$ 放大 2 倍。怎么知道空间被拉伸的倍数？关注底边在 $\hat i$ 上、左边在 $\hat j$ 上的 $1\times1$ 正方形；变换后变成 $2\times3$ 矩形。

![原站插图](assets/determinant/read-002.svg)

这个区域开始面积 1，结束面积 $2\times3=6$，所以线性变换把面积放大了 6 倍。

![原站插图](assets/determinant/read-003.svg)

即使变换把东西挤来挤去，似乎也保持面积不变。其实，只要知道那一个单位正方形面积如何变化，就知道空间中任何区域的面积如何变化。首先，网格中一个正方形发生什么，任何其他正方形也发生什么，无论大小；因为网格线保持平行等距。

![原站插图](assets/determinant/read-004.svg)

然后，任何不是网格正方形的形状，都可以用网格正方形近似；网格足够小时近似任意好。既然所有小正方形面积都按某倍数缩放，整个形状面积也按该倍数缩放。

![原站插图](assets/determinant/read-005.svg)

这个特殊缩放因子——线性变换改变面积的倍数——叫变换的“行列式”。

![原站插图](assets/determinant/read-006.svg)

后面会讲如何用矩阵计算行列式；但理解它代表什么，比计算重要得多。

例如，变换把区域面积放大 3 倍，行列式就是 3。

![原站插图](assets/determinant/read-007.svg)

变换把所有面积压缩到 1/2，行列式就是 $\frac12$。

![原站插图](assets/determinant/read-008.svg)

下面变换的行列式是多少？

![原站插图](assets/determinant/read-009.svg)

二维变换把所有空间压缩到一条直线，甚至一个点，行列式就是 0，因为每个区域面积都变成 0。

![原站插图](assets/determinant/read-010.svg)

最后一点尤其重要：检查矩阵行列式是否为 0，可以判断变换是否把一切压缩到更低维度。后面会讲为什么有用；现在先建立视觉直觉，这本身就很美。

## 负行列式

其实，前面说的不完全对。行列式允许负值，但“把面积缩放负数倍”是什么意思？

$$
\det\begin{bmatrix}1&2\\3&4\end{bmatrix}=-2
$$

这和“定向”有关。注意通常 $\hat j$ 在 $\hat i$ 左边。

![原站插图](assets/determinant/read-011.svg)

但经过这个变换后，$L(\hat j)$ 在 $L(\hat i)$ 右边。

![原站插图](assets/determinant/read-012.svg)

如果把二维空间想成一张纸，这种变换像把纸翻到另一面。做这种事的变换叫“反转空间定向”。此时行列式为负；行列式绝对值仍告诉你面积缩放倍数。

$$
\det\begin{bmatrix}1.5&1\\2&-2\end{bmatrix}=-5
$$

矩阵：

$$
\begin{bmatrix}1&2\\3&4\end{bmatrix}
$$

的行列式告诉我们空间的什么？

为什么“负面积”能自然描述定向翻转？想一系列变换：让 $\hat i$ 慢慢靠近 $\hat j$。$\hat i$ 越近，空间中所有面积被压得越小，行列式趋近 0；$\hat i$ 与 $\hat j$ 重合时，行列式为 0。然后 $\hat i$ 继续沿原方向走，行列式继续减小到负数，感觉是不是很自然？

## 三维

二维理解了，三维呢？它仍告诉你变换缩放多少，但这次是体积。

二维里关注一个面积 1 的正方形；三维里关注边落在 $\hat i,\hat j,\hat k$ 上的 $1\times1\times1$ 立方体。

![原站插图](assets/determinant/read-013.svg)

变换后，立方体可能变成斜的立方体。这种形状有个最好的名字：平行六面体。如果教授有浓重俄语口音，这个名字更可爱[^1]。

![原站插图](assets/determinant/read-014.svg)

立方体开始体积 1；行列式给出任何体积的缩放倍数，所以行列式就是立方体变成的平行六面体体积。

$$
\det\left(\begin{bmatrix}-1.0&0.0&0.05\\0.15&1.0&0.05\\0.0&0.25&1.0\end{bmatrix}\right)
=\text{这个平行六面体的体积}
$$

行列式为 0，意味着所有空间被压缩到体积为零的东西上：平面、直线，或在最极端的情况下，压缩到原点处的一个点。

![原站插图](assets/determinant/read-015.svg)

上面的单位立方体变成扁平平行六面体，也就是平行四边形。

$$
\det\left(\begin{bmatrix}1.0&0.0&1.0\\0.5&1.0&1.5\\1.0&0.0&1.0\end{bmatrix}\right)=0
$$

### 三维负行列式

三维负行列式是什么意思？

描述三维定向的一种方式是用右手定则：右手食指指向 $\hat i$，中指指向 $\hat j$，竖起拇指，拇指指向 $\hat k$。

![原站插图](assets/determinant/read-016.svg)

如果变换后仍能用右手这样做，定向没变，行列式为正；如果只能用左手，定向翻转，行列式为负。

![原站插图](assets/determinant/read-017.svg)

下面变换的行列式符号是什么？

![原站插图](assets/determinant/read-018.svg)

## 计算

行列式怎么算？

### 二维

$2\times2$ 矩阵公式：

$$
\det\begin{bmatrix}a&b\\c&d\end{bmatrix}=ad-bc
$$

部分直觉：假设 $b,c$ 为 0。那么 $a$ 告诉 $\hat i$ 在 $x$ 方向被拉伸多少，$d$ 告诉 $\hat j$ 在 $y$ 方向被拉伸多少。若其他项为 0，$a\cdot d$ 就是单位正方形变成的矩形面积，比如前面的 $\begin{bmatrix}3&0\\0&2\end{bmatrix}$。

![原站插图](assets/determinant/read-019.svg)

即使 $b,c$ 只有一个为 0，也会得到底为 $a$、高为 $d$ 的平行四边形，面积仍是 $a\cdot d$。

![原站插图](assets/determinant/read-020.svg)

粗略说，如果 $b,c$ 都非零，$b\cdot c$ 项告诉你矩形在斜方向被拉伸/压缩多少；它反映 $\hat i$ 在 $y$ 方向变化多少、$\hat j$ 在 $x$ 方向变化多少。更精确的图示可说明 $bc$ 项。

![原站插图](assets/determinant/read-021.svg)

如果觉得手算行列式是必须掌握的，只能拿几个矩阵练习；我讲不出太多能替代练习的东西。

### 三维

三维行列式同样如此。有公式；如果觉得必须会算，就练几个矩阵，或者去看 Sal Khan 演算几个。

$$
\begin{aligned}
\det\left(\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}\right)
&= a\det\left(\begin{bmatrix}e&f\\h&i\end{bmatrix}\right) \\
&\quad - b\det\left(\begin{bmatrix}d&f\\g&i\end{bmatrix}\right) \\
&\quad + c\det\left(\begin{bmatrix}d&e\\g&h\end{bmatrix}\right)
\end{aligned}
$$

坦白说，我不认为这些计算属于线性代数的本质；但理解行列式代表什么，绝对属于本质。

## 矩阵乘法

一个有趣问题：两个矩阵相乘，结果矩阵的行列式，等于两个原矩阵行列式的乘积。

$$
\det(M_1M_2)=\det(M_1)\det(M_2)
$$

若试图用数值验证，会一团糟。但你能用一句话解释为什么吗？

## 致谢

感谢支持本课制作的赞助者。

[^1]: 每次读到“parallelepiped”这个词，我都会听到我最喜欢的一位教授 Yakov Eliashberg 的声音。

---

来源：[The determinant](https://www.3blue1brown.com/lessons/determinant) · 3Blue1Brown · 中文翻译。

