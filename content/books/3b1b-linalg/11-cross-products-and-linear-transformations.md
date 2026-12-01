# 从线性变换看叉积

叉积的公式可能显得神秘，或者像某种疯狂巧合。但它不是。叉积与行列式之间存在根本联系。

*2016 年 9 月 1 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=BaM7OCEm3G0)*

> 从 [Grothendieck] 那里，我还学到不要以证明的困难为荣：困难意味着我们还没有理解。目标应该是画出这样一幅风景，让证明在其中变得显然。
>
> \- Pierre Deligne

上一章我们讲了如何计算两个向量的三维叉积 $\vec{\mathbf{v}}\times\vec{\mathbf{w}}$。这个做法很古怪：写一个矩阵，第二列是 $\vec{\mathbf{v}}$ 的坐标，第三列是 $\vec{\mathbf{w}}$ 的坐标；但第一列的元素竟然是基向量 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$，并在计算时假装它们是数字。

$$
\left[\begin{array}{l}v_1 \\v_2 \\v_3\end{array}\right]
\times
\left[\begin{array}{l}w_1 \\w_2 \\w_3\end{array}\right]
=
\det\left(\left[\begin{array}{lll}\hat{\imath} & v_1 & w_1 \\\hat{\jmath} & v_2 & w_2 \\\hat{k} & v_3 & w_3\end{array}\right]\right)
$$

如果你不管这种古怪，硬着头皮算下去，就会得到「某个常数乘以 $\hat{\imath}$，加某个常数乘以 $\hat{\jmath}$，再加某个常数乘以 $\hat{k}$」，这定义了一个新的三维向量。

$$
\vec{\mathbf{p}} = \hat{\imath}\underbrace{\left(v_2 w_3-v_3 w_2\right)}_{\text{某个数}}+\hat{\jmath}\underbrace{\left(v_3 w_1-v_1 w_3\right)}_{\text{某个数}}+\hat{k}\underbrace{\left(v_1 w_2-v_2 w_1\right)}_{\text{某个数}}
$$

![叉积与平行四边形](assets/cross-products-extended/introduction/CrossProductParallelogram.svg)

到这里，学生通常被告知「相信就好」：得到的向量具有以下几何性质：

- 长度等于 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 张成的平行四边形面积。
- 方向垂直于 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$。
- 方向服从右手定则：食指指向 $\vec{\mathbf{v}}$，中指指向 $\vec{\mathbf{w}}$，竖起大拇指，拇指就指向新向量的方向。

![右手定则](assets/cross-products-extended/introduction/RightHandRule.svg)

有一些暴力计算的方法可以验证这些事实，但我想分享一条非常优雅的推理。不过它需要一点背景，所以我假设大家都读过第 5 章（行列式）和第 9 章（对偶性）。如果需要，回去看看。

## 在变换的光照下

回顾一下：对偶性的意思是，只要你有一个从某个空间到数轴的线性变换，就存在该空间中唯一一个向量与它对应——执行这个线性变换，等同于与那个向量求点积。

![线性变换与 1x2 矩阵](assets/cross-products-extended/transformations/LinearTransformationVectorRelatedTo1x2Matrix.svg)

*任何二维到一维的线性变换，都对应某个向量。*

从数值上看，这是因为这类变换由一个只有一行的矩阵描述，每一列告诉你对应基向量落在哪个数字上。用这个矩阵乘某个向量 $\vec{\mathbf{v}}$，在计算上等同于把矩阵横过来得到向量，再与 $\vec{\mathbf{v}}$ 求点积。

![点积与对应的变换](assets/cross-products-extended/transformations/DotProductAndCorrespondingTransformation.svg)

结论是：当你在数学的野外遇到一个到数轴的线性变换时，你总能把它匹配到某个向量，叫做这个变换的「对偶向量」；执行该变换，等同于与这个对偶向量求点积。

## 核心想法

叉积为这个过程提供了一个非常漂亮的例子。需要花点力气，但绝对值得。我要定义一个从三维空间到数轴的线性变换，它由两个向量 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$ 定义。然后，当我们把这个变换与它在三维空间中的对偶向量对应起来时，那个对偶向量就是 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$ 的叉积。理解这个变换，就能看清叉积的几何与计算之间的联系。

![几何与计算的联系](assets/cross-products-extended/the-idea/ConnectionBetweenGeometryAndComputation.svg)

先退一步：在二维中，计算 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 的二维叉积，就是求一个矩阵的行列式，矩阵的两列分别是这两个向量的坐标。这里没有把基向量塞进矩阵的荒唐做法，只是一个普通的行列式，返回一个数字。几何上，它给出这两个向量张成的平行四边形面积，并根据定向可能取负值。

![回顾二维叉积](assets/cross-products-extended/the-idea/Recall2dCrossProduct.svg)

如果你还不知道三维叉积，你可能会猜：它是不是取三个独立的三维向量 $\vec{\mathbf{u}}$、$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$，把坐标作为 $3\times3$ 矩阵的三列，然后求行列式？正如第 5 章所说，几何上这会给出这三个向量张成的平行六面体体积，正负号取决于这三个向量按右手定则的定向。

![学生可能会怎么想](assets/cross-products-extended/the-idea/WhatAStudentMightThink.svg)

当然，你们都知道这不是三维叉积：真正的三维叉积接收两个向量、输出一个向量，而不是接收三个向量、输出一个数字。但这个想法其实已经很接近真正的叉积了。把第一个向量 $\vec{\mathbf{u}}$ 看成变量，$\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$ 固定。

![把 u 看成变量](assets/cross-products-extended/the-idea/ConsiderUToBeAVariable.svg)

于是我们得到一个从三维空间到数轴的函数：输入某个向量 $\vec{\mathbf{u}}$，输出一个数字——取一个矩阵的行列式，第一列是 $\vec{\mathbf{u}}$，另外两列是常向量 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$。几何上，这个函数的意思是：对任意输入 $\vec{\mathbf{u}}$，考虑由 $\vec{\mathbf{u}}$、$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 定义的平行六面体，返回它的体积，并根据定向取正负号。更重要的是，这个函数是线性的。

![三个向量的行列式，u 是变量](assets/cross-products-extended/the-idea/DeterminantOfThreeVectorsVariableU.svg)

现在，我们在数学的野外遇到了一个输出数字的线性变换，对偶性的想法应该在你脑中活跃起来了。我们要找到描述这个变换的矩阵——它是一个 $1\times3$ 矩阵，因为变换从三维到一维。换句话说，我们要找一个 $1\times3$ 矩阵，使得用它乘某个向量 $\vec{\mathbf{u}}$，得到的结果，等同于把 $\vec{\mathbf{u}}$ 放进一个 $3\times3$ 矩阵的第一列（另外两列是 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 的坐标），再求行列式。

![编码三维到一维变换的 1x3 矩阵](assets/cross-products-extended/the-idea/1By3MatrixEncodingThe3dTo1dTransformation.svg)

如果从对偶性的角度想，把这个矩阵横过来，我们要找的是一个特殊的三维向量，记作 $\vec{\mathbf{p}}$，使得 $\vec{\mathbf{p}}$ 与任意向量 $\vec{\mathbf{u}}$ 求点积，等同于把 $\vec{\mathbf{u}}$ 放进矩阵第一列再求行列式。

![把三维到一维变换表示成向量](assets/cross-products-extended/the-idea/3dTo1dTransformationAsVector.svg)

稍后再讲几何，先看看这在计算上意味着什么。$\vec{\mathbf{p}}$ 与 $\vec{\mathbf{u}}$ 的点积会给出

$$
(\text{某个东西})\cdot x + (\text{某个东西})\cdot y + (\text{某个东西})\cdot z
$$

这些「某个东西」就是 $\vec{\mathbf{p}}$ 的坐标。计算右边的行列式，可以整理成

$$
(v_2 w_3 - v_3 w_2)\cdot x + (v_3 w_1 - v_1 w_3)\cdot y + (v_1 w_2 - v_2 w_1)\cdot z
$$

这就显示了那些「某个东西」是什么，也就是向量 $\vec{\mathbf{p}}$ 的坐标。

![p 与 u 的点积](assets/cross-products-extended/the-idea/DotProductBetweenPAndU.svg)

所以，这些「某个东西」的答案，就给出了我们要找的向量 $\vec{\mathbf{p}}$ 的坐标。

![p 的分量](assets/cross-products-extended/the-idea/DotProductBetweenPAndUComponentsOfP.svg)

但任何真正做过叉积计算的人都会觉得这很熟悉：像这样把乘在 $x$、$y$、$z$ 上的常数项收集起来，和代入 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$ 这些符号、看每个符号上聚了哪些系数，是一回事。代入 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$，只是一种信号，告诉我们应该把这三个系数解释成一个向量的坐标。

![叉积与基向量](assets/cross-products-extended/the-idea/CrossProductHats.svg)

换句话说，这个古怪的计算可以看成某个问题的答案：「哪个向量 $\vec{\mathbf{p}}$ 具有这样的特殊性质：它与 $\vec{\mathbf{u}}$ 的点积，等同于把 $\vec{\mathbf{u}}$ 放进一个矩阵第一列（另外两列是 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 的坐标）再求行列式？」

![某个问题的答案](assets/cross-products-extended/the-idea/AnswerToACertainQuestion.svg)

接下来是最精彩的部分，它把这一切与我之前展示的叉积几何理解联系起来。我们再问一遍同样的问题，但这次尝试用几何而不是计算来回答：「哪个三维向量 $\vec{\mathbf{p}}$ 具有这样的性质：它与某个向量 $\vec{\mathbf{u}}$ 的点积，等于由 $\vec{\mathbf{u}}$、$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 定义的平行六面体的有符号体积？」

![几何问题的答案](assets/cross-products-extended/the-idea/AnswerToAGeometricQuestion.svg)

*虽然图中把 $\vec{\mathbf{u}}$ 画成 $\left[\begin{array}{c}-2\\0\\3\end{array}\right]$，让平行六面体有了具体体积，但仍要把 $\vec{\mathbf{u}}$ 看成一个可以自由变化的变量。*

记住，向量 $\vec{\mathbf{p}}$ 与另一个向量的点积，几何解释是：把另一个向量投影到 $\vec{\mathbf{p}}$ 上，再用投影长度乘以 $\vec{\mathbf{p}}$ 的长度。

![回顾点积](assets/cross-products-extended/the-idea/RecallDotProduct.svg)

平行六面体（由 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$、$\vec{\mathbf{u}}$ 形成）的体积可以这样理解：取 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 定义的平行四边形面积，乘以的不是 $\vec{\mathbf{u}}$ 的长度，而是 $\vec{\mathbf{u}}$ 垂直于该平行四边形的分量。

![叉积的几何与体积](assets/cross-products-extended/the-idea/CrossProductGeometryVolume.svg)

换句话说，我们的线性函数作用在给定向量上的方式是：把该向量投影到同时垂直于 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$ 的直线上，再用投影长度乘以 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 张成的平行四边形面积。但这等同于：用 $\vec{\mathbf{u}}$ 与一个向量求点积——这个向量垂直于 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，长度等于平行四边形面积！

![叉积、平行四边形与点积](assets/cross-products-extended/the-idea/CrossProductParallelogramAndDotProduct.svg)

如果给这个向量选择合适的方向，那么点积为负的情况，正好对应 $\vec{\mathbf{u}}$、$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 按右手定则定向为负的情况。例如，快速反转定向的办法是交换 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，这会翻转平行六面体体积的符号。

![负向的情况](assets/cross-products-extended/the-idea/CrossProductParallelogramAndDotProductNegative.svg)

这意味着我们刚刚找到了一个向量 $\vec{\mathbf{p}}$：它与某个向量 $\vec{\mathbf{u}}$ 的点积，等同于计算一个 $3\times3$ 矩阵的行列式，而这个矩阵的三列分别是 $\vec{\mathbf{u}}$、$\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 的坐标！

![行列式与点积](assets/cross-products-extended/the-idea/DeterminantAndDotProduct.svg)

所以，之前用记号技巧算出来的答案，必然对应这个向量。这就是计算与几何解释之间存在联系的根本原因！

## 结语

总结一下刚才发生的事：我们定义了一个从三维空间到数轴的线性变换，它由向量 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$ 定义。

![三维到一维的线性变换](assets/cross-products-extended/conclusion/3dTo1dLinearTransformation.svg)

*三维到一维的线性变换。*

然后，我们用两种不同的方式思考这个变换的对偶向量——也就是这样一个向量：执行该变换，等同于与它求点积。

![变换的对偶向量](assets/cross-products-extended/conclusion/DualVectorOfTransformation.svg)

*变换的对偶向量。*

一方面，从计算角度思考对偶向量，会引导我们采用那个技巧：把 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$ 代入矩阵第一列，再求行列式。

![对偶向量的计算视角](assets/cross-products-extended/conclusion/DualVectorComputationalApproach.svg)

但从几何角度思考，可以推出这个对偶向量必然垂直于 $\vec{\mathbf{v}}$ 和 $\vec{\mathbf{w}}$，长度等于这两个向量张成的平行四边形面积；方向由右手定则决定。

![对偶向量的几何视角](assets/cross-products-extended/conclusion/DualVectorGeometricApproach.svg)

无论哪种方式，找到这个线性变换的对偶向量，都能让我们对 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 叉积的结果有比公式本身深得多的理解。

![叉积公式](assets/cross-products-extended/conclusion/CrossProductFormula.svg)

接下来是两个重要的线性代数概念：克拉默法则和基变换。

## 练习

![右手定则一](assets/cross-products-extended/practice/RightHandRule1.svg)

**右手定则是否确认上图画的叉积 $\vec{\mathbf{v}}\times\vec{\mathbf{w}}$ 是正确的？**

- 是
- 否

![叉积练习](assets/cross-products-extended/practice/CrossProduct1.svg)

**根据上图，$\left[\begin{array}{c} 0 \\ 2 \\ -1 \end{array}\right]\times\left[\begin{array}{c} -2 \\ -1 \\ 1 \end{array}\right]$ 是多少？**

- $\left[\begin{array}{c} 1 \\ 2 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ -2 \\ 4 \end{array}\right]$
- $\left[\begin{array}{c} -1 \\ -2 \\ -4 \end{array}\right]$
- $\left[\begin{array}{c} -1 \\ -2 \\ 4 \end{array}\right]$

---

**下一课：** [克拉默法则的几何解释](https://www.3blue1brown.com/lessons/cramers-rule)

---

来源：[Cross products in the light of linear transformations | Chapter 11](https://www.3blue1brown.com/lessons/cross-products-extended) · 2016 年 9 月 1 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
