# 基变换

什么是基变换，怎么做？

*2016 年 9 月 11 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=P2LTAUO1TdA)*

> 数学是一门给不同的事物起同一个名字的艺术。
>
> \- Henri Poincaré

如果有一个向量待在二维空间里，我们有一种标准的坐标描述方式。在这个例子里，向量的坐标是 $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$，意思是：从箭尾走到箭尖，需要向右移动 $3$ 个单位，向上移动 $2$ 个单位。

![向量坐标](assets/change-of-basis/introduction/VectorCoordinates.light.svg)

更「线性代数」的坐标描述方式，是把每个数字看成一个标量，也就是一个拉伸或压缩向量的东西。第一个坐标缩放 $\hat{\imath}$（长度为 $1$、指向右的向量），第二个坐标缩放 $\hat{\jmath}$（长度为 $1$、竖直向上的向量）。这两个缩放后向量首尾相接的和，就是坐标要描述的东西。

![坐标与基向量](assets/change-of-basis/introduction/VectorCoordinatesBasis.light.svg)

可以把这两个特殊向量看成浓缩了我们坐标系的所有隐含假设：第一个数表示向右、第二个数表示向上、一个单位距离究竟有多远……所有这些，都绑定在「选择 $\hat{\imath}$、$\hat{\jmath}$ 作为标量坐标所缩放的向量」这件事上。我们用来把向量翻译成一对数字的具体方式，叫做「坐标系」；这两个特殊向量 $\hat{\imath}$、$\hat{\jmath}$，叫做标准坐标系的「基」向量。

## 另一套坐标系

这里想讨论的是：使用另一组基向量。例如，你有一个朋友 Jennifer，她用另一组基向量，记作 $\vec{\mathbf{b}}_1$、$\vec{\mathbf{b}}_2$。她的第一个基向量 $\vec{\mathbf{b}}_1$ 指向右上方，第二个基向量 $\vec{\mathbf{b}}_2$ 指向左上方。

![另一组基向量](assets/change-of-basis/alternate-system/AlternativeBasisVectors.light.svg)

再看之前那个向量：用我们的基向量 $\hat{\imath}$、$\hat{\jmath}$，它的坐标是 $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$。

![原坐标](assets/change-of-basis/alternate-system/VectorCoordinatesOriginal.light.svg)

Jennifer 实际上会用坐标 $\left[\begin{array}{c} 5/3 \\ 1/3 \end{array}\right]$ 来描述这个向量。意思是：用她的两个基向量得到这个向量的具体方式，是把 $\vec{\mathbf{b}}_1$ 缩放 $5/3$、把 $\vec{\mathbf{b}}_2$ 缩放 $1/3$，再相加。

![另一套坐标](assets/change-of-basis/alternate-system/VectorCoordinatesAlternative.light.svg)

稍后会展示如何算出这两个数。一般来说，Jennifer 用坐标描述向量时，她把第一个坐标看成缩放 $\vec{\mathbf{b}}_1$，第二个坐标看成缩放 $\vec{\mathbf{b}}_2$，再把结果相加。

![另一套坐标的构成](assets/change-of-basis/alternate-system/AlternativeVectorCoordinates.light.svg)

她得到的结果，通常和我们认为「拥有这些坐标」的那个向量完全不同。

![两套坐标的对比](assets/change-of-basis/alternate-system/AlternativeVectorCoordinatesOriginal.light.svg)

更精确地说，她的第一个基向量 $\vec{\mathbf{b}}_1$，用我们的坐标描述是 $\left[\begin{array}{c} 2 \\ 1 \end{array}\right]$；她的第二个基向量 $\vec{\mathbf{b}}_2$，我们描述为 $\left[\begin{array}{c} -1 \\ 1 \end{array}\right]$。

![具体的另一组基向量](assets/change-of-basis/alternate-system/AlternativeBasisVectorsSpecific.light.svg)

要意识到：从她的视角看，在她的系统里，这两个向量的坐标是 $\left[\begin{array}{c} 1 \\ 0 \end{array}\right]$ 和 $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$。它们定义了「$\left[\begin{array}{c} 1 \\ 0 \end{array}\right]$ 和 $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$」在她世界里的含义。

![另一套坐标系](assets/change-of-basis/alternate-system/AlternativeCoordinateSystem.light.svg)

所以实际上，我们在说不同的语言。我们看着空间中同样的向量，但 Jennifer 用不同的词和数字来描述它们。

## 网格

简单说明一下这里的表示方式：画二维空间时，我们通常用正方形网格。但网格只是一种构造，是可视化坐标系的方式，所以它取决于我们选择的基向量。空间本身没有固有的网格。

![正方形网格](assets/change-of-basis/the-grid/SquareGrid.light.svg)

Jennifer 可能画她自己的网格；那同样是人为构造，只是帮助追踪她坐标含义的视觉工具。

![另一套网格](assets/change-of-basis/the-grid/AlternativeGrid.light.svg)

她的原点会和我们的原点重合，因为大家都同意坐标 $\left[\begin{array}{c} 0 \\ 0 \end{array}\right]$ 的含义：把任何向量缩放 $0$ 倍得到的东西。

![网格原点](assets/change-of-basis/the-grid/GridOrigin.light.svg)

她坐标轴的方向和网格线的间距会不同，取决于她选择的基向量。

## 基变换矩阵

这时一个很自然的问题是：如何在坐标系之间翻译？例如，如果 Jennifer 把一个向量描述成 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$，它在我们的系统里坐标是多少？如何从她的语言翻译到我们的语言？

![从她的语言翻译到我们的语言](assets/change-of-basis/change-of-basis-matrix/TranslateHersToOurs.light.svg)

她的坐标在说：这个向量是 $-1\vec{\mathbf{b}}_1 + 2\vec{\mathbf{b}}_2$。从我们的视角看，$\vec{\mathbf{b}}_1$ 的坐标是 $\left[\begin{array}{c} 2 \\ 1 \end{array}\right]$，$\vec{\mathbf{b}}_2$ 的坐标是 $\left[\begin{array}{c} -1 \\ 1 \end{array}\right]$。把她的基向量在我们的坐标里的表示按系数缩放再相加，得到 $\left[\begin{array}{c} -4 \\ 1 \end{array}\right]$。所以，这就是我们用来描述「她认为坐标是 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$ 的向量」的方式。

![翻译的设定](assets/change-of-basis/change-of-basis-matrix/TranslateHersToOursSetup.light.svg)

这个过程——把她的每个基向量按 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$ 的对应坐标缩放再相加——可能很熟悉：它就是矩阵向量乘法，矩阵的列是 Jennifer 的基向量。

![用矩阵翻译](assets/change-of-basis/change-of-basis-matrix/TranslateHersToOursMatrix.light.svg)

### 为什么这是一个变换

事实上，一旦你把矩阵向量乘法理解成施加某个线性变换——比如看过本系列也许最重要的一章第 3 章——这里发生的事就有很直观的解释。

一个以 Jennifer 的基向量为列的矩阵，可以看成一个变换：把我们的基向量 $\hat{\imath}$、$\hat{\jmath}$（我们说 $\left[\begin{array}{c} 1 \\ 0 \end{array}\right]$、$\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$ 时想的东西），送到 Jennifer 的基向量（她说 $\left[\begin{array}{c} 1 \\ 0 \end{array}\right]$、$\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$ 时想的东西）。

![另一组基的矩阵](assets/change-of-basis/change-of-basis-matrix/AlternativeBasisMatrix.light.svg)

例如，走一遍：取我们认为坐标为 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$ 的向量，施加这个变换。变换前，我们把这个向量看成基向量的某个线性组合：$-1\hat{\imath} + 2\hat{\jmath}$。

![变换前](assets/change-of-basis/change-of-basis-matrix/BeforeTransformation.light.svg)

*我们如何理解 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$。*

线性变换的关键特征是：结果向量会是「新基向量」的同一个线性组合：$-1\cdot(\hat{\imath}\text{ 的落点}) + 2\cdot(\hat{\jmath}\text{ 的落点})$。

![变换后](assets/change-of-basis/change-of-basis-matrix/AfterTransformation.light.svg)

*Jennifer 如何理解 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$。*

这个矩阵所做的，是把「我们对 Jennifer 意思的误解」变成她真正指的那个向量。

![结果](assets/change-of-basis/change-of-basis-matrix/Result.light.svg)

这感觉有点反。几何上，这个矩阵把我们的网格变成 Jennifer 的网格；数值上，它却是在把她语言描述的向量翻译成我们的语言。

![感觉反过来的原因](assets/change-of-basis/change-of-basis-matrix/CanFeelBackwards.light.svg)

理清这一点的一个办法是：它把我们「对 Jennifer 意思的误解」（在我们自己的系统里使用同样坐标得到的向量），变换成她真正想表达的向量，只不过现在用我们的坐标系表示。

**Jennifer 用基 $\vec{\mathbf{b}}_1 = \left[\begin{array}{c} 2 \\ 1 \end{array}\right]$、$\vec{\mathbf{b}}_2 = \left[\begin{array}{c} -1 \\ 1 \end{array}\right]$ 定义她的坐标系。当她说向量 $\left[\begin{array}{c} 2 \\ -3 \end{array}\right]$ 时，用标准基我们该如何描述同一个向量？**

- $\left[\begin{array}{c} 8 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 7 \\ -1 \end{array}\right]$
- $\left[\begin{array}{c} 5 \\ -2 \end{array}\right]$
- $\left[\begin{array}{c} 5 \\ 2 \end{array}\right]$

**还有一个人叫 Olive，使用与 Jennifer 和我们都不同的基：$\vec{\mathbf{b}}_1 = \left[\begin{array}{c} 2 \\ 3 \end{array}\right]$、$\vec{\mathbf{b}}_2 = \left[\begin{array}{c} -3 \\ 2 \end{array}\right]$。他们用坐标 $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$ 描述的向量，翻译到我们的坐标系是什么？**

- $\left[\begin{array}{c} 4 \\ 7 \end{array}\right]$
- $\left[\begin{array}{c} -8 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 4 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} -4 \\ 7 \end{array}\right]$

### 从我们的语言到她的语言

如果想反过来呢？本章前面用过这个例子：我们系统里有一个坐标为 $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$ 的向量。

![从我们的语言翻译到她的语言](assets/change-of-basis/change-of-basis-matrix/TranslateOursToHers.light.svg)

我们怎么知道它在 Jennifer 的系统里坐标是 $\left[\begin{array}{c} 5/3 \\ 1/3 \end{array}\right]$？

![另一套坐标的翻译](assets/change-of-basis/change-of-basis-matrix/TranslateOursToHersAlternative.light.svg)

从那个「把 Jennifer 的语言翻译成我们的语言」的基变换矩阵出发，取它的逆。记住，一个变换的逆，就是把这个变换倒着播放的新变换。

![逆矩阵](assets/change-of-basis/change-of-basis-matrix/InverseMatrix.light.svg)

在这个例子里，以 Jennifer 的基为列的基变换矩阵，其逆矩阵的两列是 $\left[\begin{array}{c} 1/3 \\ -1/3 \end{array}\right]$ 和 $\left[\begin{array}{c} 1/3 \\ 2/3 \end{array}\right]$。

$$
\left[\begin{array}{cc}2 & -1 \\1 & 1\end{array}\right]^{-1}
=
\left[\begin{array}{cc}1/3 & 1/3 \\-1/3 & 2/3\end{array}\right]
$$

例如，要看 $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$ 在 Jennifer 系统里的样子，就用这个逆基变换矩阵乘 $\left[\begin{array}{c} 3 \\ 2 \end{array}\right]$，结果是 $\left[\begin{array}{c} 5/3 \\ 1/3 \end{array}\right]$。

![用逆矩阵翻译](assets/change-of-basis/change-of-basis-matrix/TranslateOursToHersMatrix.light.svg)

实践中，尤其是超过二维时，通常用计算机求这个逆矩阵；但对小矩阵，比如 $M=\begin{bmatrix} a & b \\ c & d \end{bmatrix}$，可以通过「交换一条对角线、给另一条对角线取负、再除以行列式」来求逆。

$$
M^{-1}=\frac{1}{\det(M)}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}
$$

**在 Olive 的语言里（基 $\vec{\mathbf{b}}_1 = \left[\begin{array}{c} 2 \\ 3 \end{array}\right]$、$\vec{\mathbf{b}}_2 = \left[\begin{array}{c} -3 \\ 2 \end{array}\right]$），我们用坐标 $\left[\begin{array}{c} -5 \\ -1 \end{array}\right]$ 描述的向量，他们会怎么描述？**

- $\left[\begin{array}{c} -1 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} -1 \\ -1 \end{array}\right]$
- $\left[\begin{array}{c} -1 \\ 0 \end{array}\right]$

## 翻译变换

简而言之，这就是在坐标系之间来回翻译单个向量的方法：一个矩阵，其列是「用我们的坐标写出的 Jennifer 的基向量」，它把用她的语言写的向量翻译成用我们的语言写的向量。

![从她的语言到我们的语言](assets/change-of-basis/translating-transformations/FromHersToOurs.light.svg)

这个矩阵的逆做相反的事：把用我们的语言写的向量翻译成用她的语言写的向量。

![从我们的语言到她的语言](assets/change-of-basis/translating-transformations/FromOursToHers.light.svg)

不过，我们用坐标描述的可不只是向量。接下来这部分，需要你熟悉用矩阵表示变换，并知道矩阵乘法如何对应「依次复合变换」。如果这些让你不安，一定要回去看第 3 章和第 4 章。

### 跟踪一次旋转

考虑某个线性变换，比如逆时针旋转 $90$ 度。在我们的坐标系里，用矩阵 $\left[\begin{array}{cc} 0 & -1 \\ 1 & 0 \end{array}\right]$ 表示。第一列告诉我们 $\hat{\imath}$ 去了 $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$，第二列告诉我们 $\hat{\jmath}$ 去了 $\left[\begin{array}{c} -1 \\ 0 \end{array}\right]$。

![我们的旋转矩阵](assets/change-of-basis/translating-transformations/RotationMatrixOurs.light.svg)

这个表示与我们的基向量选择紧密绑定：从一开始我们跟踪的就是 $\hat{\imath}$、$\hat{\jmath}$，而且我们把它们的落点记录在自己的坐标系里。那么，Jennifer 会如何描述「空间逆时针旋转 $90$ 度」？

![她的旋转矩阵](assets/change-of-basis/translating-transformations/RotationMatrixTheirs.light.svg)

你可能会想直接把旋转矩阵的各列翻译成 Jennifer 的语言，但这并不完全对。那些列表示的是我们的基向量 $\hat{\imath}$、$\hat{\jmath}$ 去了哪里；而 Jennifer 想要的矩阵，应该表示她的基向量落在哪里，并且要用她的语言描述这些落点。

### 过程

一个常见的理解方式是：从任意一个用 Jennifer 的语言写出的向量开始。不要直接在她的语言里跟踪它发生了什么；先用基变换矩阵（其列是用我们的语言表示的她的基向量）把它翻译成我们的语言。这样得到同一个向量，但用我们的语言写。

![翻译：基变换](assets/change-of-basis/translating-transformations/TranslateMatrixChange.light.svg)

然后左乘变换矩阵。这告诉我们那个向量落在哪里，但用我们的语言表示。

![翻译：施加变换](assets/change-of-basis/translating-transformations/TranslateMatrixTransform.light.svg)

最后一步，像平常一样左乘逆基变换矩阵，得到这个变换后的向量在 Jennifer 语言里的表示。

![翻译：逆基变换](assets/change-of-basis/translating-transformations/TranslateMatrixInverse.light.svg)

既然这对任何用她的语言写的向量都成立，那么「先基变换、再施加变换、最后逆基变换」这三个矩阵的复合，就给出了 Jennifer 语言下的变换矩阵。它接收她语言里的向量，输出该向量变换后的版本，仍然用她的语言表示。

在这个例子里，Jennifer 的基向量在我们看来是 $\left[\begin{array}{c} 2 \\ 1 \end{array}\right]$ 和 $\left[\begin{array}{c} -1 \\ 1 \end{array}\right]$，我们翻译的是一个 $90$ 度旋转；把三个矩阵乘起来，算出来两列是 $\left[\begin{array}{c} 1/3 \\ 5/3 \end{array}\right]$ 和 $\left[\begin{array}{c} -2/3 \\ -1/3 \end{array}\right]$。所以，如果 Jennifer 用她系统里某个向量的坐标去乘这个矩阵，就会得到她那个向量旋转 $90$ 度后的版本，并用她的坐标系表示。

![翻译后的矩阵](assets/change-of-basis/translating-transformations/TranslateMatrix.light.svg)

一般来说，每当你看到 $A^{-1}MA$ 这样的表达式，它暗示着一种数学上的「共情」。中间矩阵表示「你所看到的」变换；外面两个矩阵表示共情，也就是视角的切换；整个矩阵乘积表示「别人所看到的」同一个变换。

如果你想知道我们为什么关心使用别的坐标系，下一章「特征向量与特征值」会给出一个非常重要的例子。到时见！

---

**下一课：** [特征向量与特征值](https://www.3blue1brown.com/lessons/eigenvalues)

---

来源：[Change of basis | Chapter 13](https://www.3blue1brown.com/lessons/change-of-basis) · 2016 年 9 月 11 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
