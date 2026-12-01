# 叉积

叉积是三维中两个向量相乘的一种方式。本课展示如何可视化它的含义。

“每个维度都很特别。”

—— Jeff Lagarias

上一章讲点积，既讲标准引入，也讲与线性变换相关的更深视角。叉积也一样，有标准引入和线性变换光照下的更深理解；不过这次分成两章。

本章讲学生通常看到的叉积要点；下一章讲不常教、但学起来很满足的视角。

## 二维

先从二维开始。有两个向量 $\mathbf v,\mathbf w$，想它们张成的平行四边形：复制 $\mathbf v$，尾巴移到 $\mathbf w$ 尖端；复制 $\mathbf w$，尾巴移到 $\mathbf v$ 尖端；四个向量围成一个平行四边形。

![原站插图](assets/cross-products/read-001.svg)

$\mathbf v$ 与 $\mathbf w$ 的叉积（写作 $\times$）是这个平行四边形的面积。

![原站插图](assets/cross-products/read-002.svg)

几乎是这样；还要考虑定向。如果 $\mathbf w$ 是从 $\mathbf v$ 逆时针转过去，那么 $\mathbf v\times\mathbf w$ 为正，等于平行四边形面积。

![原站插图](assets/cross-products/read-003.svg)

如果 $\mathbf w$ 是从 $\mathbf v$ 顺时针转过去，叉积是面积的 $-1$ 倍。

![原站插图](assets/cross-products/read-004.svg)

所以顺序重要。交换 $\mathbf v,\mathbf w$，考虑 $\mathbf w\times\mathbf v$，叉积变成原来的相反数。

$$
\mathbf{v}\times\mathbf{w}=-\mathbf{w}\times\mathbf{v}
$$

我的记法：按顺序取两个基向量的叉积 $\hat{\imath}\times\hat{\jmath}$，结果应为正。基向量的顺序定义了定向。既然 $\hat{\imath}$ 在 $\hat{\jmath}$ 右边，我记住：只要 $\mathbf w$ 从 $\mathbf v$ 逆时针转，$\mathbf v\times\mathbf w$ 就为正。

![原站插图](assets/cross-products/read-005.svg)

例如图中向量，平行四边形面积是 7（下面讲怎么算）。因为 $\mathbf w$ 从 $\mathbf v$ 顺时针转，叉积应为负，所以 $\mathbf v\times\mathbf w=-7$。

![原站插图](assets/cross-products/read-006.svg)

**给定下图：**

![原站插图](assets/cross-products/read-007.svg)

**小测：** $\mathbf v\times\mathbf w$ 为正吗？

- 是
- 否

**答案：** 是。$\mathbf w$ 从 $\mathbf v$ 逆时针转，叉积为正。

**给定下图：**

![原站插图](assets/cross-products/read-008.svg)

**小测：** $\mathbf v\times\mathbf w$ 为正吗？

- 是
- 否

**答案：** 否。$\mathbf w$ 从 $\mathbf v$ 顺时针转，叉积为负。

## 用行列式计算

当然，你希望能自己算面积。第 6 章的行列式登场。二维叉积 $\mathbf v\times\mathbf w$：把 $\mathbf v$ 坐标写矩阵第一列，$\mathbf w$ 坐标写第二列，算行列式。

![原站插图](assets/cross-products/read-009.svg)

因为列是 $\mathbf v,\mathbf w$ 的矩阵，对应把基向量 $\hat{\imath},\hat{\jmath}$ 送到 $\mathbf v,\mathbf w$ 的线性变换。

行列式衡量变换如何改变面积；典型区域是坐在 $\hat{\imath},\hat{\jmath}$ 上的单位正方形。变换后，正方形变成我们关心的平行四边形。行列式一般衡量面积缩放倍数；由于正方形原面积 1，行列式就给出平行四边形面积。

![原站插图](assets/cross-products/read-010.svg)

更进一步，如果 $\mathbf w$ 从 $\mathbf v$ 顺时针转，说明变换翻转了定向；这正是行列式为负的含义。

![原站插图](assets/cross-products/read-011.svg)

因为定向翻转，行列式为负。

![原站插图](assets/cross-products/read-012.svg)

因为定向没翻转，行列式为正。

### 行列式例子

![原站插图](assets/cross-products/read-013.svg)

例如：

$$
\mathbf v=\begin{bmatrix}-3\\1\end{bmatrix},
\quad
\mathbf w=\begin{bmatrix}2\\1\end{bmatrix}
$$

行列式：

$$
\det\begin{bmatrix}-3&2\\1&1\end{bmatrix}
=(-3)(1)-(2)(1)=-5
$$

平行四边形面积是 5；因为 $\mathbf w$ 从 $\mathbf v$ 顺时针转，值为负，所以是 $-5$。

![原站插图](assets/cross-products/read-014.svg)

建议在脑中玩一玩这个概念，建立叉积直觉。

**小测：** 设 $\mathbf v=\begin{bmatrix}1\\-2\end{bmatrix}$，$\mathbf w=\begin{bmatrix}4\\3\end{bmatrix}$，$\mathbf v\times\mathbf w$ 等于多少？

- $5$
- $-11$
- $11$
- $10$

**答案：** $11$（第三项）。按行列式计算：$\det\begin{bmatrix}1&4\\-2&3\end{bmatrix}=1\cdot3-4\cdot(-2)=11$。

## 性质

例如，两个向量垂直或接近垂直时，叉积比方向很接近时大，因为平行四边形边垂直时面积更大。

![原站插图](assets/cross-products/read-015.svg)

$\mathbf v\times\mathbf w$ 在向量越垂直时越大，越同向时越小。

另一个性质：把一个向量放大，比如 $\mathbf v$ 乘 3，平行四边形面积放大 3 倍，所以：

$$
(3\mathbf v)\times\mathbf w=3(\mathbf v\times\mathbf w)
$$

![原站插图](assets/cross-products/read-016.svg)

## 标准三维视角

虽然刚才做的都是合理数学操作，但严格说，那不是真正的叉积。真正的叉积把两个三维向量组合成一个新的三维向量。

$$
\begin{bmatrix}
v_1\\v_2\\v_3
\end{bmatrix}
\times
\begin{bmatrix}
w_1\\w_2\\w_3
\end{bmatrix}
=
\begin{bmatrix}
p_1\\p_2\\p_3
\end{bmatrix}
$$

仍考虑两个向量定义的平行四边形，面积仍很重要。图中向量张成的平行四边形面积为 9 平方单位。

![原站插图](assets/cross-products/read-017.svg)

三维叉积不返回数，而返回向量。新向量长度等于平行四边形面积（本例 9），方向垂直于该平行四边形。

![原站插图](assets/cross-products/read-018.svg)

但朝哪边？垂直于给定平面、长度为 9 的向量有两个。这时用右手定则：右手食指指向 $\mathbf v$，中指指向 $\mathbf w$，竖起拇指，拇指方向就是叉积方向。

![原站插图](assets/cross-products/read-019.svg)

例如，$\mathbf v$ 是 $z$ 方向长度 2 的向量，$\mathbf w$ 是 $y$ 方向长度 2 的向量。它们垂直，平行四边形其实是正方形，面积 4。用右手定则，叉积指向负 $x$ 方向，所以是 $-4\hat{\imath}$。

![原站插图](assets/cross-products/read-020.svg)

**小测：** 设 $\mathbf v=\begin{bmatrix}2\\0\\0\end{bmatrix}$，$\mathbf w=\begin{bmatrix}0\\-3\\0\end{bmatrix}$，$\mathbf v\times\mathbf w$ 是什么？

- $\begin{bmatrix}0\\0\\6\end{bmatrix}$
- $\begin{bmatrix}-6\\0\\0\end{bmatrix}$
- $\begin{bmatrix}6\\0\\0\end{bmatrix}$
- $\begin{bmatrix}0\\0\\-6\end{bmatrix}$

**答案：** $\begin{bmatrix}0\\0\\-6\end{bmatrix}$（第四项）。按分量计算：$0\cdot0-0\cdot(-3)=0$，$0\cdot0-2\cdot0=0$，$2\cdot(-3)-0\cdot0=-6$。

## 计算

可以背这个叉积公式：

$$
\mathbf v\times\mathbf w=
\begin{bmatrix}
v_2w_3-v_3w_2\\
v_3w_1-v_1w_3\\
v_1w_2-v_2w_1
\end{bmatrix}
$$

但更常见、更好记的是三维行列式过程。乍看很怪：写一个三维矩阵，第二列是 $\mathbf v$ 坐标，第三列是 $\mathbf w$ 坐标；第一列写基向量 $\hat{\imath},\hat{\jmath},\hat{k}$；然后算行列式。

![原站插图](assets/cross-products/read-021.svg)

荒谬之处很明显：把向量放进矩阵元素是什么意思？学生常被告知这只是记号技巧；把 $\hat{\imath},\hat{\jmath},\hat{k}$ 当成数做完全部计算，会得到这些基向量的某个线性组合；学生又被告知，由这个线性组合定义的向量，就是唯一垂直于 $\mathbf v,\mathbf w$、长度等于平行四边形面积、方向符合右手定则的向量。

![原站插图](assets/cross-products/read-022.svg)

当然，某种意义上是记号技巧，但这样做有原因。行列式再次重要并非巧合，把基向量放进槽位也不是随机的。要理解来源，需要上一章的对偶性。这个概念有点重，所以放到下一章给好奇的读者。

可以说，它超出了线性代数的本质；想跳过下一章直接看克拉默法则也没问题。但愿意深入的人会发现，它真的很酷。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 因为定向翻转，行列式为负。
- 因为定向没翻转，行列式为正。
- $\mathbf v\times\mathbf w$ 在向量越垂直时越大，越同向时越小。

---

来源：[Cross products](https://www.3blue1brown.com/lessons/cross-products) · 3Blue1Brown · 中文翻译。

