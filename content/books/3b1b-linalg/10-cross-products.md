# 叉积

叉积是在三维中把两个向量相乘的一种方式。这一课用可视化展示它的含义。

*2016 年 9 月 1 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=eu6i7WJeinw)*

> 每一个维度都是特殊的。
>
> \- Jeff Lagarias

上一章讲点积时，我既介绍了标准的引入方式，也讲了它和线性变换相关的更深层视角。叉积也一样：既有标准引入，也有在线性变换光照下的更深理解；不过这次我把它分成两章。

这一章讲学生通常会学到的叉积要点；下一章再讲一个不太常见、但学起来非常痛快的视角。

## 二维

先从二维开始。有两个向量 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，想象它们张成的平行四边形。具体说：复制一份 $\vec{\mathbf{v}}$，把箭尾移到 $\mathbf{w}$ 的箭尖；再复制一份 $\vec{\mathbf{w}}$，把箭尾移到 $\vec{\mathbf{v}}$ 的箭尖；这四个向量围成一个平行四边形。

![平行四边形的面积](assets/cross-products/two-dimensions/AreaOfParallelogram.svg)

$\vec{\mathbf{v}}$ 与 $\vec{\mathbf{w}}$ 的叉积，用叉形乘号（$\times$）表示，就是这个平行四边形的面积。

![面积公式](assets/cross-products/two-dimensions/AreaOfParallelogramFormula.svg)

嗯，差不多，但还要考虑定向。如果 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 逆时针转过去的方向，那么 $\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 为正，等于那个平行四边形的面积。

![正面积](assets/cross-products/two-dimensions/AreaOfParallelogramPositive.svg)

但如果 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 顺时针转过去的方向，叉积就是那个平行四边形面积的 $-1$ 倍。

![负面积](assets/cross-products/two-dimensions/AreaOfParallelogramNegative.svg)

注意，这意味着顺序很重要。交换 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，考虑 $\vec{\mathbf{w}}\times\vec{\mathbf{v}}$，叉积就变成原来的相反数。

$$
\vec{\mathbf{v}} \times \vec{\mathbf{w}} = -\vec{\mathbf{w}} \times \vec{\mathbf{v}}
$$

我记住这一点的方法是：按顺序取两个基向量的叉积 $\hat{\imath}\times\hat{\jmath}$，结果应该是正的。事实上，基向量的顺序定义了定向。既然 $\hat{\imath}$ 在 $\hat{\jmath}$ 的右边，我就记住：只要 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 逆时针转过去的方向，$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 就是正的。

![基向量的符号](assets/cross-products/two-dimensions/BasisVectorsSign.svg)

例如，图中两个向量张成的平行四边形面积是 $7$（下面会讲怎么算）。因为 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 顺时针转过去的方向，叉积应为负，所以 $\vec{\mathbf{v}}\times\vec{\mathbf{w}}=-7$。

![面积计算](assets/cross-products/two-dimensions/AreaOfParallelogramCalculation.svg)

**根据下图：**

![判断题一](assets/cross-products/two-dimensions/AreaOfParallelogramQuestion1.svg)

**$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 是正的吗？**

- 是
- 否

**根据下图：**

![判断题二](assets/cross-products/two-dimensions/AreaOfParallelogramQuestion2.svg)

**$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 是正的吗？**

- 是
- 否

## 用行列式计算

当然，你希望能自己算出这个面积，而不是别人告诉你。这里就要用到第 5 章的行列式。对二维叉积 $\vec{\mathbf{v}}\times\vec{\mathbf{w}}$，把 $\vec{\mathbf{v}}$ 的坐标写成矩阵第一列，把 $\vec{\mathbf{w}}$ 的坐标写成第二列，然后求行列式。

![计算叉积](assets/cross-products/compute-with-determinant/ComputeCrossProduct.svg)

这是因为，一个以 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 为列的矩阵，对应一个把基向量 $\hat{\imath}$、$\hat{\jmath}$ 送到 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 的线性变换。

行列式正是测量变换如何改变面积的工具，而最典型的观察对象，就是坐落在 $\hat{\imath}$、$\hat{\jmath}$ 上的单位正方形。经过变换，这个正方形变成我们关心的平行四边形。所以，行列式——它一般测量面积被改变的倍数——给出的就是这个平行四边形的面积，因为它来自一个面积为 $1$ 的正方形。

![基向量变换后的定向](assets/cross-products/compute-with-determinant/DeterminantBasisVectorsTransformedOrientation.svg)

更重要的是，如果 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 顺时针转过去的方向，就意味着变换过程中定向被翻转了，这正是行列式为负的含义。

![行列式为负](assets/cross-products/compute-with-determinant/DeterminantNegative.svg)

*因为定向被翻转，行列式为负。*

![行列式为正](assets/cross-products/compute-with-determinant/DeterminantPositive.svg)

*因为定向没有被翻转，行列式为正。*

### 行列式例子

![行列式例子](assets/cross-products/determinant-example/DeterminantExample.svg)

例如，$\vec{\mathbf{v}}$ 的坐标是 $\begin{bmatrix}-3\\1\end{bmatrix}$，$\vec{\mathbf{w}}$ 的坐标是 $\begin{bmatrix}2\\1\end{bmatrix}$，行列式为：

$$
\det\left(\begin{bmatrix}-3 & 2 \\ 1 & 1\end{bmatrix}\right)=(-3)\cdot1 - 2\cdot1 = -5
$$

显然，这两个向量形成的平行四边形面积是 $5$；又因为 $\vec{\mathbf{w}}$ 是从 $\vec{\mathbf{v}}$ 顺时针转过去的方向，这个值为负就说得通了。

![行列式对应的变换](assets/cross-products/determinant-example/DeterminantTransformation.svg)

建议在脑中多玩味一下这个概念，建立对叉积的直觉。

**$\vec{\mathbf{v}}=\begin{bmatrix}1\\-2\end{bmatrix}$、$\vec{\mathbf{w}}=\begin{bmatrix}4\\3\end{bmatrix}$ 时，$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 是多少？**

- $5$
- $-11$
- $11$
- $10$

## 性质

例如，你可能会注意到：当两个向量垂直或接近垂直时，它们的叉积比指向相近方向时更大，因为平行四边形的边垂直时面积更大。

![更大与更小](assets/cross-products/properties/BiggerSmaller.svg)

*两个向量越接近垂直，$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 越大；越接近同向，叉积越小。*

另一个可能注意到的性质：如果把其中一个向量放大，比如把 $\vec{\mathbf{v}}$ 乘以 $3$，平行四边形的面积也放大 $3$ 倍，所以 $(3\vec{\mathbf{v}})\times\vec{\mathbf{w}}=3(\vec{\mathbf{v}}\times\vec{\mathbf{w}})$。

![缩放](assets/cross-products/properties/Scaling.svg)

## 标准三维视角

虽然我们刚才做的都是完全合法的数学运算，但我描述的东西严格来说并不是叉积。真正的叉积，是把两个三维向量组合成一个新的三维向量。

$$
\left[\begin{array}{l}v_1 \\ v_2 \\ v_3\end{array}\right]
\times
\left[\begin{array}{l}w_1 \\ w_2 \\ w_3\end{array}\right]
=
\left[\begin{array}{l}p_1 \\ p_2 \\ p_3\end{array}\right]
$$

你仍然要考虑这两个向量定义的平行四边形，它的面积仍然扮演重要角色。具体来说，图中两个向量对应的面积是 $9$ 个单位。

![平行四边形的面积](assets/cross-products/standard-view/AreaOfParallelogram.svg)

三维叉积返回的不是数字，而是一个向量。这个新向量的长度，就是那个平行四边形的面积——在这个例子里是 $9$；新向量的方向垂直于那个平行四边形。

![结果向量](assets/cross-products/standard-view/ResultingVector.svg)

但朝哪一边？垂直于给定平面、长度为 $9$ 的向量有两个可能方向。这时就要用右手定则：右手食指指向 $\vec{\mathbf{v}}$，中指指向 $\vec{\mathbf{w}}$，竖起大拇指，拇指的方向就是叉积的方向。

![右手定则](assets/cross-products/standard-view/RightHandRule.svg)

例如，令 $\vec{\mathbf{v}}$ 是 $z$ 方向上长度为 $2$ 的向量，$\vec{\mathbf{w}}$ 是 $y$ 方向上长度为 $2$ 的向量。在这个简单例子里，它们垂直，所以平行四边形其实是正方形，面积是 $4$。用右手定则，它们的叉积应指向 $x$ 轴负方向，所以叉积是 $-4\hat{\imath}$。

![右手定则示例](assets/cross-products/standard-view/RightHandRuleExample1.svg)

**$\vec{\mathbf{v}}=\left[\begin{array}{c}2\\0\\0\end{array}\right]$、$\vec{\mathbf{w}}=\left[\begin{array}{c}0\\-3\\0\end{array}\right]$ 时，$\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 是多少？**

- $\left[\begin{array}{c}0\\0\\6\end{array}\right]$
- $\left[\begin{array}{c}-6\\0\\0\end{array}\right]$
- $\left[\begin{array}{c}6\\0\\0\end{array}\right]$
- $\left[\begin{array}{c}0\\0\\-6\end{array}\right]$

## 计算

有一个可以背下来的叉积公式：

$$
\left[\begin{array}{l}v_1 \\ v_2 \\ v_3\end{array}\right]
\times
\left[\begin{array}{l}w_1 \\ w_2 \\ w_3\end{array}\right]
=
\left[\begin{array}{l}
v_2\cdot w_3-w_2\cdot v_3 \\
v_3\cdot w_1-w_3\cdot v_1 \\
v_1\cdot w_2-w_1\cdot v_2
\end{array}\right]
$$

不过，更常见、也更容易记的，是一个用三维行列式的过程。这个过程乍看很奇怪：写一个 $3\times3$ 矩阵，第二列是 $\vec{\mathbf{v}}$ 的坐标，第三列是 $\vec{\mathbf{w}}$ 的坐标；第一列则填入基向量 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$。然后求这个矩阵的行列式。

![叉积的行列式形式](assets/cross-products/computing/CrossProductDeterminantForm.svg)

这里的荒唐之处大概很明显：把向量当成矩阵的元素，到底是什么意思？学生常被告知，这只是一个记号技巧：把所有计算都当成 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$ 是数字来做，就会得到这些基向量的某个线性组合；而学生又被告知「相信就好」：这个线性组合定义的向量，就是唯一同时满足以下条件的向量——垂直于 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，长度等于相应平行四边形的面积，方向服从右手定则。

![叉积行列式的展开](assets/cross-products/computing/CrossProductDeterminantFormExpanded.svg)

当然，从某种意义上说，这确实是一个记号技巧，但这样做是有原因的。行列式又一次变得重要，并非巧合；把基向量放进这些位置，也不是随便的安排。要理解这一切从何而来，可以借助上一章介绍的对偶性。不过这个概念有点重，所以我把它单独放进下一章，留给好奇的读者。

可以说，它超出了线性代数的本质范围；所以如果你想跳过下一章、直接去看克拉默法则，也完全没问题。但对愿意再深入一点的读者来说，它真的很酷。

---

**下一课：** [从线性变换看叉积](https://www.3blue1brown.com/lessons/cross-products-extended)

---

来源：[Cross products | Chapter 10](https://www.3blue1brown.com/lessons/cross-products) · 2016 年 9 月 1 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
