# 三维线性变换

如何把 3×3 矩阵看成对三维空间的变换。

*2016 年 8 月 9 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=rHLEWRxRGiM)*

> Lisa：我爸爸在哪儿？
>
> Frink：嗯，任何拥有双曲拓扑学高级学位的人，哪怕再迟钝，也应该很明显地看出，Homer Simpson 跌进了……*戏剧性的停顿*……第三维。

过去两章我们讲了线性变换和矩阵，但只展示了把二维向量变成二维向量的特例。整个系列主要会在二维中工作，主要是因为二维更容易在屏幕上看见、也更容易在脑中把握。更重要的是，一旦掌握了二维中的核心想法，它们会很自然地延伸到更高维。

尽管如此，偶尔把头探出平面国，看看这些想法应用到更多维度时意味着什么，也是有好处的。

## 三维

例如，考虑一个以三维向量为输入、以三维向量为输出的线性变换。

![变换函数](assets/3d-transformations/three-dimensions/TransformationFunction.svg)

和二维一样，我们可以把变换可视化成输入向量*移动*到输出向量。

![三维向量的变换](assets/3d-transformations/three-dimensions/Transform3dVector.svg)

要理解整个变换，就想象每一个可能的向量都移动到它对应的输出向量。

![多个向量的变换](assets/3d-transformations/three-dimensions/TransformManyVectors.svg)

把所有向量都画成箭头、一次性考虑，会非常拥挤。替代办法是：让网格发生变换，同时保持网格线平行且等距，以此感受函数的行为。

![变换网格](assets/3d-transformations/three-dimensions/TransformGrid.svg)

和二维一样，这类变换完全由基向量的去向决定。但现在有三个基向量：$x$ 方向的单位向量 $\hat{\imath}$、$y$ 方向的单位向量 $\hat{\jmath}$，以及 $z$ 方向的单位向量 $\hat{k}$。

![三个基向量](assets/3d-transformations/three-dimensions/BasisVectors.svg)

事实上，只跟踪基向量会更容易思考这些变换，因为表示所有点的完整三维网格会变得很乱。在背景里保留一份原来的坐标轴，我们就能看清三个基向量各自落在什么坐标。

![跟踪基向量](assets/3d-transformations/three-dimensions/FollowBasisVectors.svg)

把这三个结果向量的坐标记录成一个 $3\times3$ 矩阵的三列。这样，九个数字就完整描述了这个变换。

![变换矩阵](assets/3d-transformations/three-dimensions/TransformMatrix.svg)

要知道坐标为 $x$、$y$、$z$ 的向量落在哪里，推理和二维几乎一样：每个坐标都可以看成「把对应基向量缩放多少」的指令，缩放后的三个向量相加，就得到原来的向量。

![变换前的向量分解](assets/3d-transformations/three-dimensions/VectorAsTransformationBefore.svg)

和二维情形一样，关键之处在于：这种「缩放再相加」的过程，在变换前后都成立。注意下图中坐标轴倾斜了：

![变换后的向量分解](assets/3d-transformations/three-dimensions/VectorAsTransformationAfter.svg)

要知道向量落在哪里，就把这些坐标分别乘以矩阵中对应的列，再把三个结果相加。

![用矩阵计算落点](assets/3d-transformations/three-dimensions/TransformationMatrix.svg)

**已知变换函数由矩阵 $\left[\begin{array}{ccc} 0 & 0.5 & -0.5 \\ 0 & 0.5 & 1 \\ 1 & 0 & 0.5\end{array}\right]$ 定义，输入向量是 $\left[\begin{array}{c} 1 \\ 0 \\ -2 \end{array}\right]$，输出向量是什么？作为参考，下图展示了基向量的落点。**

![三维变换问题](assets/3d-transformations/three-dimensions/Question1Transformation3d.svg)

**从下列向量中选择：**

- $\left[\begin{array}{c} -2 \\ 1 \\ -2 \end{array}\right]$
- $\left[\begin{array}{c} 0 \\ 2 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} 2 \\ -1 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ -2 \\ 0 \end{array}\right]$

## 例子

考虑这里这个绕 $y$ 轴把空间旋转 $90$ 度的变换。

![绕 y 轴旋转 90 度](assets/3d-transformations/examples/Rotate90DegreesAroundYAxis.svg)

它把 $\hat{\imath}$ 送到 $\left[\begin{array}{c} 0 \\ 0 \\ -1 \end{array}\right]$，所以这是矩阵的第一列。它不动 $\hat{\jmath}$，所以第二列是 $\left[\begin{array}{c} 0 \\ 1 \\ 0 \end{array}\right]$。它把 $\hat{k}$ 移到 $x$ 轴上的 $\left[\begin{array}{c} 1 \\ 0 \\ 0 \end{array}\right]$，这成为矩阵的第三列。

$$
\hat{\imath} \rightarrow \begin{bmatrix}0\\0\\-1\end{bmatrix},\qquad
\hat{\jmath} \rightarrow \begin{bmatrix}0\\1\\0\end{bmatrix},\qquad
\hat{k} \rightarrow \begin{bmatrix}1\\0\\0\end{bmatrix}
$$

**绕 $z$ 轴把空间逆时针旋转 $90$ 度的变换矩阵是什么？为了区分顺时针和逆时针，想象一个平躺在 $xy$ 平面里、正面朝向 $z$ 轴正方向的时钟。**

- $\left[\begin{array}{ccc} 0 & 1 & 0 \\ -1 & 0 & 0 \\ 0 & 0 & -1 \end{array}\right]$
- $\left[\begin{array}{ccc} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{array}\right]$
- $\left[\begin{array}{ccc} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{array}\right]$
- $\left[\begin{array}{ccc} -1 & 0 & 0 \\ 0 & -1 & 0 \\ 0 & 0 & 1 \end{array}\right]$

## 组合变换

两个矩阵相乘也和二维类似：每当你看到两个 $3\times3$ 矩阵相乘，就应该想象先施加右边矩阵所编码的变换，再施加左边矩阵所编码的变换。

![三维矩阵乘法](assets/3d-transformations/combining-transformations/MatrixMultiplication.svg)

得到的变换，就是依次施加这两个矩阵所对应变换的组合。

![复合变换](assets/3d-transformations/combining-transformations/ComposingTransformations.svg)

三维矩阵乘法对计算机图形学和机器人学非常重要：三维中的旋转之类的东西很难直接描述，但如果把它拆成不同变换的复合，就更容易理解。

从数值上完成这个矩阵乘法，同样和二维情形非常类似。事实上，检验你上一章理解程度的一个好办法，就是推理出它具体应该长什么样，并仔细思考它和「连续施加两个空间变换」之间的关系。

## 小问题

再给你一个思考题：从二维空间到三维空间，或者从三维降到二维的线性变换，也是有意义的。你能想象这样的变换吗？能用矩阵表示它们吗？每个矩阵有几行几列？在什么情况下讨论这种矩阵的乘法才有意义，为什么？

下一章我们讲行列式。

---

**下一课：** [行列式](https://www.3blue1brown.com/lessons/determinant)

---

来源：[Three-dimensional linear transformations | Chapter 5](https://www.3blue1brown.com/lessons/3d-transformations) · 2016 年 8 月 9 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
