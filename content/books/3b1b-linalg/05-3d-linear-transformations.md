# 三维线性变换

如何把 3×3 矩阵看成三维空间的变换。

> Lisa：我爸爸在哪？
>
> Frink：即使是最愚钝、拥有双曲拓扑高等学位的人也该明显看出，Homer Simpson 跌进了……*戏剧性停顿*……第三维。

前两章讲线性变换和矩阵，但只展示二维向量到二维向量的情况。本系列主要停留在二维，因为屏幕上更容易看、脑中更容易想。更重要的是，掌握二维核心思想后，它们能相当无缝地推广到更高维。

不过，偶尔探出头看看平面之外，理解这些思想在更多维度中意味着什么，也有好处。

## 三维

例如，考虑一个输入、输出都是三维向量的线性变换。

![原站插图](assets/3d-transformations/read-001.svg)

和二维一样，可以把它可视化为输入向量移动到输出向量。

![原站插图](assets/3d-transformations/read-002.svg)

理解整个变换，就想象每个可能向量移动到对应输出。

![原站插图](assets/3d-transformations/read-003.svg)

所有向量同时画成箭头会很拥挤。改为变换网格，保持网格线平行等距，从而感受函数行为。

![原站插图](assets/3d-transformations/read-004.svg)

和二维一样，变换完全由基向量去哪决定。但现在有三个基向量：$x$ 方向的单位向量 $\hat{\imath}$、$y$ 方向的 $\hat{\jmath}$、$z$ 方向的 $\hat{k}$。

![原站插图](assets/3d-transformations/read-005.svg)

实际上，只跟踪基向量会让理解更容易，因为代表所有点的完整三维网格会显得很乱。在背景中保留一份原坐标轴，我们就能思考三个基向量各自落在什么坐标上。

![原站插图](assets/3d-transformations/read-006.svg)

把三个结果向量的坐标记录为 $3\times3$ 矩阵的列。九个数字就完全描述了变换。

![原站插图](assets/3d-transformations/read-007.svg)

看坐标 $x,y,z$ 的向量落在哪，推理和二维几乎一样：每个坐标都是缩放对应基向量的指令，缩放后相加得到原向量。

![原站插图](assets/3d-transformations/read-008.svg)

关键和二维一样：这个“缩放再相加”的过程，在变换前后都成立。注意下图坐标轴是倾斜的：

![原站插图](assets/3d-transformations/read-009.svg)

要看向量落点，把坐标分别乘矩阵对应列，再把三个结果相加。

![原站插图](assets/3d-transformations/read-010.svg)

给定矩阵：

$$
\begin{bmatrix}
0&0.5&-0.5\\
0&0.5&1\\
1&0&0.5
\end{bmatrix}
$$

和输入向量：

$$
\begin{bmatrix}1\\0\\-2\end{bmatrix}
$$

**第 1 题：** 输出向量是什么？可参考基向量落点可视化。

![原站插图](assets/3d-transformations/read-011.svg)

从下列向量中选择：

- $\begin{bmatrix}-2\\1\\-2\end{bmatrix}$
- $\begin{bmatrix}0\\2\\4\end{bmatrix}$
- $\begin{bmatrix}2\\-1\\1\end{bmatrix}$
- $\begin{bmatrix}1\\-2\\0\end{bmatrix}$

**答案：** $\begin{bmatrix}1\\-2\\0\end{bmatrix}$（第四项）。把输入向量的三个坐标分别乘矩阵的三列再相加：

$$
1\begin{bmatrix}0\\0\\1\end{bmatrix}
+0\begin{bmatrix}0.5\\0.5\\0\end{bmatrix}
-2\begin{bmatrix}-0.5\\1\\0.5\end{bmatrix}
=\begin{bmatrix}0\\0\\1\end{bmatrix}
+\begin{bmatrix}1\\-2\\-1\end{bmatrix}
=\begin{bmatrix}1\\-2\\0\end{bmatrix}
$$

## 例子

考虑绕 $y$ 轴旋转 90 度的变换。

![原站插图](assets/3d-transformations/read-012.svg)

$\hat{\imath}$ 落到：

$$
\begin{bmatrix}0\\0\\-1\end{bmatrix}
$$

所以是第一列。$\hat{\jmath}$ 不动，第二列是：

$$
\begin{bmatrix}0\\1\\0\end{bmatrix}
$$

$\hat{k}$ 落到 $x$ 轴：

$$
\begin{bmatrix}1\\0\\0\end{bmatrix}
$$

所以是第三列。

**第 2 题：** 绕 $z$ 轴逆时针旋转 90 度，对应的变换矩阵是什么？为了区分顺时针与逆时针，可以想象一个平放在 $xy$ 平面上、朝向 $+z$ 方向的钟面。

- $\begin{bmatrix}0&1&0\\-1&0&0\\0&0&-1\end{bmatrix}$
- $\begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}$
- $\begin{bmatrix}1&0&0\\0&1&0\\0&0&1\end{bmatrix}$
- $\begin{bmatrix}-1&0&0\\0&-1&0\\0&0&1\end{bmatrix}$

**答案：** $\begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}$（第二项）。逆时针旋转 90 度时，$\hat{\imath}$ 落到 $\begin{bmatrix}0\\1\\0\end{bmatrix}$，$\hat{\jmath}$ 落到 $\begin{bmatrix}-1\\0\\0\end{bmatrix}$，$\hat{k}$ 不动，因此三列依次如上。

## 组合变换

两个矩阵相乘也类似二维：看到两个 $3\times3$ 矩阵相乘，先施加右边矩阵的变换，再施加左边矩阵的变换。

![原站插图](assets/3d-transformations/read-013.svg)

结果变换就是两个矩阵依次作用后的组合。

![原站插图](assets/3d-transformations/read-014.svg)

三维矩阵乘法对计算机图形学和机器人学非常重要；三维旋转很难直接描述，但拆成不同变换的复合就更容易理解。

对这次矩阵乘法做数值计算，也同样和二维情形非常类似。事实上，检验你对上一章理解的一个好方法，就是具体推导它应该长什么样，并仔细思考它与“连续施加两次空间变换”这一想法之间的关系。

## 谜题

另一个谜题：二维空间到三维空间、或三维到二维的线性变换也有意义。你能可视化这种变换吗？能用矩阵表示吗？各需要多少行多少列？什么时候谈这种矩阵相乘有意义，为什么？

下一章讲行列式。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Three-dimensional linear transformations](https://www.3blue1brown.com/lessons/3d-transformations) · 3Blue1Brown · 中文翻译。

