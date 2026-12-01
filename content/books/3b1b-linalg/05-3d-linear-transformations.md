# 三维线性变换

如何把 $3\times3$ 矩阵看成变换三维空间。

Lisa：我爸爸在哪？
Frink：即使是最愚钝、拥有双曲拓扑高等学位的人也该明显看出，Homer Simpson 跌进了……戏剧性停顿……第三维。

前两章讲线性变换和矩阵，但只展示二维向量到二维向量的情况。本系列主要停留在二维，因为屏幕上更容易看、脑中更容易想。更重要的是，掌握二维核心思想后，它们能相当无缝地推广到更高维。

不过，偶尔探出头看看平面之外，理解这些思想在更多维度中意味着什么，也有好处。

## 三维

考虑一个输入、输出都是三维向量的线性变换。

和二维一样，可以把它可视化为输入向量移动到输出向量。

理解整个变换，就想象每个可能向量移动到对应输出。

所有向量同时画成箭头会很拥挤。改为变换网格，保持网格线平行等距，从而感受函数行为。

和二维一样，变换完全由基向量去哪决定。但现在有三个基向量：$x$ 方向的单位向量 $\hat{\imath}$、$y$ 方向的 $\hat{\jmath}$、$z$ 方向的 $\hat{k}$。

实际上，只跟踪基向量更容易，因为代表所有点的完整三维网格会乱。背景保留原坐标轴，思考三个基向量落点的坐标。

把三个结果向量的坐标记录为 $3\times3$ 矩阵的列。九个数字就完全描述了变换。

看坐标 $x,y,z$ 的向量落在哪，推理和二维几乎一样：每个坐标都是缩放对应基向量的指令，缩放后相加得到原向量。

关键和二维一样：这个“缩放再相加”的过程，在变换前后都成立。注意下图坐标轴是倾斜的：

要看向量落点，把坐标分别乘矩阵对应列，再把三个结果相加。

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

输出向量是什么？可参考基向量落点可视化。

## 例子

考虑绕 $y$ 轴旋转 90 度的变换。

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

## 组合变换

两个矩阵相乘也类似二维：看到两个 $3\times3$ 矩阵相乘，先施加右边矩阵的变换，再施加左边矩阵的变换。

结果变换就是两个矩阵依次作用后的组合。

三维矩阵乘法对计算机图形学和机器人学非常重要；三维旋转很难直接描述，但拆成不同变换的复合就更容易理解。

数值计算同样类比二维。测试上一章理解的好方法，是具体推导它长什么样，并思考它与“连续施加两个空间变换”的关系。

## 谜题

另一个谜题：二维空间到三维空间、或三维到二维的线性变换也有意义。你能可视化这种变换吗？能用矩阵表示吗？各需要多少行多少列？什么时候谈这种矩阵相乘有意义，为什么？

下一章讲行列式。

## 致谢

感谢支持本课制作的赞助者。

## 原站插图

以下 14 张图按原站 Read 页顺序保留。
![原站插图](assets/3d-transformations/read-001.svg)
![原站插图](assets/3d-transformations/read-002.svg)
![原站插图](assets/3d-transformations/read-003.svg)
![原站插图](assets/3d-transformations/read-004.svg)
![原站插图](assets/3d-transformations/read-005.svg)
![原站插图](assets/3d-transformations/read-006.svg)
![原站插图](assets/3d-transformations/read-007.svg)
![原站插图](assets/3d-transformations/read-008.svg)
![原站插图](assets/3d-transformations/read-009.svg)
![原站插图](assets/3d-transformations/read-010.svg)
![原站插图](assets/3d-transformations/read-011.svg)
![原站插图](assets/3d-transformations/read-012.svg)
![原站插图](assets/3d-transformations/read-013.svg)
![原站插图](assets/3d-transformations/read-014.svg)

---

来源：[Three-dimensional linear transformations](https://www.3blue1brown.com/lessons/3d-transformations) · 3Blue1Brown · 中文翻译。
