# 克拉默法则的几何解释

克拉默法则是什么，以及它为什么成立的一个几何理由。

*2019 年 3 月 17 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=jBsC34PxzoM)*

> Jerry：啊，你疯了！Kramer：我疯了吗？还是我清醒得让你大脑当机了？Jerry：这不可能！Kramer：不可能吗？！还是说这太可能了，以至于你的脑袋像陀螺一样转个不停？

在前面某一章，我们讲过线性方程组，但把「实际计算解」的讨论放到了一边。虽然数值计算通常交给计算机，但深入一些计算方法，是检验你是否真正理解的好办法——毕竟这里才是理论落地的地方。

这一章要讲一种求解线性方程组的方法背后的几何，它叫克拉默法则。需要的背景是行列式、点积和线性方程组；如果陌生或生疏，先去读相关章节。

不过先说清楚：克拉默法则并不是求解线性方程组的最佳方法。比如高斯消元通常更快，尤其是矩阵较大的时候。那为什么还要学它？

把它当成一次文化远足：它是一个有用的练习，能加深你对这些方程组**理论**的理解。理解这个概念，会通过「看清行列式与线性方程组如何相互关联」，帮你巩固线性代数的想法。而且，纯粹从美学角度看，最终的结果想出来非常漂亮，比高斯消元漂亮多了。

![求解线性方程组](assets/cramers-rule/introduction/ComputingSolutions.light.svg)

这里的设定是某个线性方程组，比如两个未知数 $x$、$y$ 和两个方程。原则上，我们讲的一切对更多未知数、且方程个数相同的方程组也成立。但为了简单，较小的例子更容易在脑中把握。

![线性方程组](assets/cramers-rule/introduction/SystemOfEquations.light.svg)

正如前面某一章所说，可以把这个问题几何地理解成：一个已知矩阵在变换一个未知向量 $\left[\begin{array}{c}x\\y\end{array}\right]$，而你知道输出是什么，在这个例子里是 $\left[\begin{array}{c}-4\\-2\end{array}\right]$。记住，矩阵的列告诉你它作为变换如何作用：每一列说明输入空间的基向量落到哪里。

![几何设定](assets/cramers-rule/introduction/GeometricSetup.light.svg)

这是一个谜题：哪个输入 $\left[\begin{array}{c}x\\y\end{array}\right]$，会给出这个输出 $\left[\begin{array}{c}-4\\-2\end{array}\right]$？

![方程组谜题](assets/cramers-rule/introduction/SystemOfEquationsPuzzle.light.svg)

## 假设行列式不为零

记住，答案的类型取决于这个变换是否把整个空间压进更低维——也就是行列式是否为零。如果是零，那么要么没有任何输入落在给定输出上，要么有一大堆输入都落在这个输出上。

![行列式为零：没有输入落在这里](assets/cramers-rule/assume-determinant-is-nonzero/DeterminantIsZeroNoInputLandsHere.light.svg)

![行列式为零：许多输入落在这里](assets/cramers-rule/assume-determinant-is-nonzero/DeterminantIsZeroManyInputsLandHere.light.svg)

本章只讨论行列式不为零的情形：变换的输出仍然张成它出发时的完整 $n$ 维空间；每个输入落在唯一一个输出上，每个输出也唯一对应一个输入。

![行列式不为零：输入](assets/cramers-rule/assume-determinant-is-nonzero/DeterminantIsNonzeroInput.light.svg)

![行列式不为零：输出](assets/cramers-rule/assume-determinant-is-nonzero/DeterminantIsNonzeroOutput.light.svg)

理解这个谜题的一种方式是：我们知道给定输出向量是矩阵各列的某个线性组合，即 $x\cdot(\hat{\imath}\text{ 的落点}) + y\cdot(\hat{\jmath}\text{ 的落点})$；我们想算出 $x$ 和 $y$ 到底是多少。

![线性组合谜题](assets/cramers-rule/assume-determinant-is-nonzero/LinearCombinationPuzzle.light.svg)

### 与基向量求点积，行不行？

先看一个错误但方向正确的想法。

这个神秘输入向量的 $x$ 坐标，就是它与 $\hat{\imath}$ 的点积；同样，$y$ 坐标就是它与 $\hat{\jmath}$ 的点积。

![变换前与基向量求点积](assets/cramers-rule/wrong-but-helpful-approach/DotProductsWithBasisVectorsBefore.light.svg)

你可能会希望：变换之后，把「变换后的神秘向量」与「变换后的基向量」求点积，得到的仍然是 $x$ 和 $y$。

![变换后与基向量求点积](assets/cramers-rule/wrong-but-helpful-approach/DotProductsWithBasisVectorsAfter.light.svg)

那会非常棒，因为这些向量变换后的版本我们都知道了。但问题在于：这根本不是真的！对大多数线性变换来说，变换前后的点积会差别很大。

例如，两个大致同向的向量原本点积为正，但在变换过程中被拉开，最后点积变成负的。

![同向向量被拉开](assets/cramers-rule/wrong-but-helpful-approach/SameDirection.light.svg)

同样，如果两个向量一开始垂直、点积为零（比如两个基向量），也不能保证变换后仍然垂直、保持点积为零。

![垂直关系被破坏](assets/cramers-rule/wrong-but-helpful-approach/Perpendicular.light.svg)

在我们看的例子里，点积显然没有被保持，反而往往变大，因为大多数向量被拉伸了。事实上，能保持点积的变换特殊到有自己的名字：正交变换。它们让所有基向量保持互相垂直、长度不变。

![正交变换](assets/cramers-rule/wrong-but-helpful-approach/Orthonormal.light.svg)

你通常会把它们想成旋转矩阵。它们对应刚体运动，没有拉伸、压缩或形变。

用正交矩阵解线性方程组非常容易：因为点积被保持，输出向量与矩阵各列求点积，等同于输入向量与各基向量求点积，也就是直接得到输入向量的坐标。

在这个非常特殊的情况下，$x$ 就是第一列与输出向量的点积，$y$ 就是第二列与输出向量的点积。

![正交情形的放大图](assets/cramers-rule/wrong-but-helpful-approach/OrthonormalZoomed.light.svg)

### 更好的办法

虽然这个想法对大多数线性方程组不成立，但它指出了一个值得寻找的方向：有没有另一种几何方式来理解输入向量的坐标，而且这种理解在变换后保持不变？

如果你一直在想行列式，可能会想到这个聪明的点子：取第一个基向量 $\hat{\imath}$ 与神秘输入向量 $\left[\begin{array}{c}x\\y\end{array}\right]$ 定义的平行四边形。它的面积等于底（$1$）乘以垂直于底的高，而这个高就是输入向量的 $y$ 坐标。

![由 i 和输入向量构成的平行四边形](assets/cramers-rule/a-better-approach/ParallelogramIhatAndInputVector.light.svg)

用这个平行四边形的面积来描述向量的 $y$ 坐标，确实绕得有点奇怪；这是一种古怪的谈坐标的方式，但先跟着走。

更准确地说，应该考虑这个平行四边形的**有符号面积**，也就是行列式那一课里说的意思。这样，$y$ 坐标为负的向量，对应这个平行四边形的负面积。

![有符号面积](assets/cramers-rule/a-better-approach/ParallelogramIhatAndInputVectorSignedArea.light.svg)

对称地，看这个向量与第二个基向量 $\hat{\jmath}$ 张成的平行四边形，它的面积就是该向量的 $x$ 坐标。同样，这是一种奇怪的表示 $x$ 坐标的方式，但马上就能看到它有什么用。

![由 j 和输入向量构成的平行四边形](assets/cramers-rule/a-better-approach/ParallelogramJhatAndInputVector.light.svg)

三维中是这样的：通常你会用向量与第三个标准基向量 $\hat{k}$ 的点积来想它的 $z$ 坐标；但换个方式，考虑它与另外两个基向量 $\hat{\imath}$、$\hat{\jmath}$ 形成的平行六面体。

![三维平行六面体的设置](assets/cramers-rule/a-better-approach/ParallelepipedVIJSetup.light.svg)

如果把 $\hat{\imath}$、$\hat{\jmath}$ 张成的面积为 $1$ 的正方形看成它的底，那么它的体积就等于高，也就是这个向量的第三个坐标。

![由 i、j 和向量构成的平行六面体](assets/cramers-rule/a-better-approach/ParallelepipedVIJ.light.svg)

同样，想这个向量的其他任何一个坐标，也可以用这种古怪方式：把它与「除了你要求的那个基向量之外的所有基向量」组成平行六面体，取体积。

![由 i、k 和向量构成的平行六面体](assets/cramers-rule/a-better-approach/ParallelepipedVIK.light.svg)

![由 j、k 和向量构成的平行六面体](assets/cramers-rule/a-better-approach/ParallelepipedVJK.light.svg)

更准确地说，应该讨论这些平行六面体的**有符号体积**，也就是行列式那一课里的意思：三个向量的排列顺序很重要，并用右手定则判断符号。这样负坐标也说得通。

### 把它带到输出空间

那么，为什么要把坐标想成面积和体积？施加矩阵变换后，平行四边形的面积不会保持不变，可能被放大或缩小。但——这是行列式的关键想法——所有面积都按同一个倍数缩放，也就是变换矩阵的行列式。

![面积按行列式缩放](assets/cramers-rule/output-space/AreaGetsScaledByDeterminant.light.svg)

例如，看「第一个基向量的落点（矩阵第一列）」与「$\left[\begin{array}{c}x\\y\end{array}\right]$ 变换后的版本」张成的平行四边形，它的面积是多少？

它就是之前那个平行四边形的变换版本，而那个平行四边形的面积是神秘输入向量的 $y$ 坐标。所以它的面积，等于变换的行列式乘以那个值。

![有符号面积按行列式缩放](assets/cramers-rule/output-space/AreaGetsScaledByDeterminantSignedArea.light.svg)

神秘输入向量的 $y$ 坐标，等于「矩阵第一列与输出向量张成的平行四边形面积」，除以整个变换的行列式。

$$
y=\frac{\text{面积}}{\det(A)}
$$

怎么得到这个面积？我们知道神秘输入向量落在哪里——这正是线性方程组的全部意义。所以，构造一个矩阵：第一列与原矩阵第一列相同，第二列是输出向量，然后求它的行列式。

![求 y](assets/cramers-rule/output-space/SolveForY.light.svg)

看，只用变换输出的数据——矩阵的列和输出向量的坐标——就能恢复神秘输入向量的 $y$ 坐标。

同样，这个想法也能得到 $x$ 坐标。看之前定义的那个平行四边形，它编码了神秘输入向量的 $x$ 坐标，由输入向量和 $\hat{\jmath}$ 张成。它变换后的版本，由输出向量和矩阵第二列张成，面积也被矩阵的行列式乘过。

![x 的面积同样按行列式缩放](assets/cramers-rule/output-space/AreaGetsScaledByDeterminantX.light.svg)

神秘输入向量的 $x$ 坐标，就是这个面积除以变换的行列式。和前面类似，你可以构造一个矩阵：第一列是输出向量，第二列与原矩阵第二列相同，求它的行列式，就得到那个输出平行四边形的面积。

![求 x](assets/cramers-rule/output-space/SolveForX.light.svg)

再次，只用输出空间的数据——也就是原线性方程组里看到的数字——就能恢复神秘输入向量的 $x$ 坐标。这个求解线性方程组的公式，就是克拉默法则。

### 验算

为了验算，把数字代进去。上面那个改过的矩阵行列式是 $4+2=6$，下面原矩阵的行列式是 $2$，所以 $x$ 坐标应该是 $3$。

$$
x=\frac{\text{面积}}{\det(A)}
=
\frac{\det\left(\begin{bmatrix}4 & -1 \\2 & 1\end{bmatrix}\right)}
{\det\left(\begin{bmatrix}2 & -1 \\0 & 1\end{bmatrix}\right)}
=
\frac{(4)(1)-(-1)(2)}{(2)(1)-(-1)(0)}
=
\frac{6}{2}=3
$$

回头看一开始的输入向量，它的 $x$ 坐标确实是 $3$。

![验算](assets/cramers-rule/sanity-check/SanityCheck.light.svg)

同样，克拉默法则给出 $y$ 坐标应为 $\frac42=2$，而这确实是一开始输入向量的 $y$ 坐标。

$$
y=\frac{\text{面积}}{\det(A)}
=
\frac{\det\left(\begin{bmatrix}2 & 4 \\0 & 2\end{bmatrix}\right)}
{\det\left(\begin{bmatrix}2 & -1 \\0 & 1\end{bmatrix}\right)}
=
\frac{(2)(2)-(4)(0)}{(2)(1)-(-1)(0)}
=
\frac{4}{2}=2
$$

### 二维问题

**哪个向量满足这个线性方程组？$\left[\begin{array}{cc}1 & 3 \\ -2 & 0\end{array}\right]\left[\begin{array}{l}x \\ y\end{array}\right]=\left[\begin{array}{l}5 \\ 2\end{array}\right]$**

- $\left[\begin{array}{c} 2 \\ -1 \end{array}\right]$
- $\left[\begin{array}{c} 0 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ 3 \end{array}\right]$
- $\left[\begin{array}{c} -1 \\ 2 \end{array}\right]$

**哪个向量满足这个线性方程组？$\left[\begin{array}{cc}1 & 2 \\ -1 & 1\end{array}\right]\left[\begin{array}{l}x \\ y\end{array}\right]=\left[\begin{array}{l}8 \\ 1\end{array}\right]$**

- $\left[\begin{array}{c} 3 \\ -3 \end{array}\right]$
- $\left[\begin{array}{c} 2 \\ 1 \end{array}\right]$
- $\left[\begin{array}{c} 1 \\ 3 \end{array}\right]$
- $\left[\begin{array}{c} 2 \\ 3 \end{array}\right]$

### 三维情形

![三维方程组](assets/cramers-rule/three-dimensions/SystemOfEquations3d.light.svg)

三维情形类似，强烈建议你暂停一下，自己推一遍。这里给你一点推动。

![三维中的神秘输入](assets/cramers-rule/three-dimensions/MysteryInput3d.light.svg)

我们有一个已知变换（由 $3\times3$ 矩阵给出），还有一个已知输出向量（线性方程组右边），想知道哪个输入向量落在该输出向量上。

如果把输入向量的 $z$ 坐标想成由 $\hat{\imath}$、$\hat{\jmath}$ 和神秘输入向量张成的平行六面体体积，那么变换后这个体积会怎样？你如何计算新的体积？

![平行六面体的体积](assets/cramers-rule/three-dimensions/VolumeOfParallelepiped.light.svg)

真的，暂停一下，想想如何把它推广到更高维：为更大线性方程组的每个解坐标找出表达式。真正学习发生的地方，是想清楚更一般的情形、并说服自己它成立——这比被动地再看一遍课有效得多。

---

**下一课：** [致谢](https://www.3blue1brown.com/lessons/cramers-rule/#thanks)

---

来源：[Cramer’s rule, explained geometrically | Chapter 12](https://www.3blue1brown.com/lessons/cramers-rule) · 2019 年 3 月 17 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
