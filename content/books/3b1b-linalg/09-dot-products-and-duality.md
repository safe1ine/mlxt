# 点积与对偶性

点积是什么？它代表什么？为什么公式长这样？这一课用可视化来解释。

*2016 年 8 月 24 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=LyGKycYT2v0)*

> **Calvin**：你知道吗，我不觉得数学是一门科学，我觉得它是一种宗教。
>
> **Hobbes**：宗教？
>
> **Calvin**：对。这些方程就像奇迹。你拿两个数相加，它们就神奇地变成了一个**新**数！没人说得清这是怎么发生的。你要么信，要么不信。

传统上，点积在线性代数课程很早就出现了，通常一开头就讲；所以我把点积推迟到这个系列的这个位置，可能显得有些奇怪。

这样做是因为：虽然有一种标准的引入方式，只需要理解向量是什么，但要想更完整地理解点积在数学中扮演的角色，就必须借助线性变换的光。先简短讲一下标准的引入方式；我猜对不少读者来说，这部分至少有一部分是复习。

## 数值方法

数值上，如果你有两个同维度的向量——两个长度相同的数字列表——求它们的点积，就是把对应坐标配对、两两相乘，再把结果相加。

![点积](assets/dot-products/numerical-method/dot-product.svg)

例如，两个长度为 $2$ 的向量点乘：

$$
\left[\begin{array}{l}1 \\ 2\end{array}\right] \cdot \left[\begin{array}{l}3 \\ 4\end{array}\right] = 1 \cdot 3+2 \cdot 4 = 11
$$

两个长度为 $4$ 的向量点乘：

$$
\left[\begin{array}{l}6 \\ 2 \\ 8 \\ 3\end{array}\right] \cdot \left[\begin{array}{l}1 \\ 8 \\ 5 \\ 3\end{array}\right] = 6 \cdot 1+2 \cdot 8+8 \cdot 5+3 \cdot 3 = 71
$$

**$\left[\begin{array}{l}4 \\ 6\end{array}\right]$ 和 $\left[\begin{array}{l}-3 \\ 2\end{array}\right]$ 的点积是多少？**

- $-9$
- $11$
- $9$
- $0$

## 几何解释

幸运的是，这个计算有一个漂亮的几何解释。要理解两个向量 $\mathbf{v}$ 和 $\mathbf{w}$ 的点积，想象把 $\mathbf{w}$ 投影到一条直线上：这条直线穿过原点和 $\mathbf{v}$ 的箭尖。

![几何解释的准备](assets/dot-products/geometric-interpretation/GeometricInterpretationSetup.svg)

把投影的长度乘以 $\mathbf{v}$ 的长度，就得到 $\mathbf{v}$ 与 $\mathbf{w}$ 的点积。

![几何解释](assets/dot-products/geometric-interpretation/GeometricInterpretation.svg)

当 $\mathbf{w}$ 的投影指向与 $\mathbf{v}$ 相反的方向时，点积实际上是负的。

![几何解释：负值](assets/dot-products/geometric-interpretation/GeometricInterpretationNegative.svg)

注意，这意味着点积的符号告诉你 $\mathbf{v}$ 和 $\mathbf{w}$ 有多同向。

- 当它们指向相近方向时，$\mathbf{v}\cdot\mathbf{w}>0$。
- 当它们垂直时，$\mathbf{v}\cdot\mathbf{w}=0$，也就是一个向量在另一个向量上的投影是零向量。
- 当它们指向相反方向时，$\mathbf{v}\cdot\mathbf{w}<0$。

![正负输出](assets/dot-products/geometric-interpretation/PositiveAndNegativeOutput.svg)

*如果 $\mathbf{w}$ 的箭尖落在绿色区域，点积为正；落在红色区域，点积为负；落在与 $\mathbf{v}$ 垂直的蓝线上，点积为零。*

**下面这张图对应的哪个说法是正确的？**

![正负输出判断题](assets/dot-products/geometric-interpretation/PositiveAndNegativeOutputQuestion.svg)

**从下列语句中选择：**

- $\vec{\mathbf{v}} \cdot \vec{\mathbf{c}}$ 等于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{d}}$ 小于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{b}}$ 大于零。
- $\vec{\mathbf{v}} \cdot \vec{\mathbf{a}}$ 等于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{d}}$ 大于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{b}}$ 小于零。
- $\vec{\mathbf{v}} \cdot \vec{\mathbf{c}}$ 等于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{d}}$ 大于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{b}}$ 小于零。
- $\vec{\mathbf{v}} \cdot \vec{\mathbf{a}}$ 等于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{d}}$ 小于零，$\vec{\mathbf{v}} \cdot \vec{\mathbf{b}}$ 大于零。

**$\left[\begin{array}{l}4 \\ 1\end{array}\right]$ 和 $\left[\begin{array}{l}-2 \\ -3\end{array}\right]$ 的点积是多少？**

- $10$
- $-11$
- $14$
- $11$

### 顺序无关

![几何解释回顾](assets/dot-products/geometric-interpretation/GeometricInterpretationRecap.svg)

*几何解释回顾。*

这个几何解释非常不对称：它对两个向量的处理方式完全不同。我第一次学到这里时很惊讶：顺序居然无关——你也可以把 $\mathbf{v}$ 投影到 $\mathbf{w}$ 上，用投影后的 $\mathbf{v}$ 长度乘以 $\mathbf{w}$ 的长度，得到同样的结果。

![顺序无关](assets/dot-products/geometric-interpretation/OrderDoesNotMatter.svg)

*虽然感觉是完全不同的过程，结果却一样。*

为什么顺序无关？直觉是这样的：如果 $\mathbf{v}$ 和 $\mathbf{w}$ 长度相同，就可以利用对称性；把 $\mathbf{w}$ 投影到 $\mathbf{v}$ 上、用投影长度乘以 $\mathbf{v}$ 的长度，与把 $\mathbf{v}$ 投影到 $\mathbf{w}$ 上、用投影长度乘以 $\mathbf{w}$ 的长度，完全是镜像关系。

![同长度时的对称性](assets/dot-products/geometric-interpretation/OrderDoesNotMatterSameLength.svg)

现在，如果你把其中一个，比如 $\mathbf{v}$，乘上一个常数（比如 $2$），使它们长度不再相等，对称性就被打破了；但我们可以想想如何解释新向量（$2\mathbf{v}$）与 $\mathbf{w}$ 的点积。

如果你把 $\mathbf{w}$ 投影到 $\mathbf{v}$ 上，那么 $(2\mathbf{v})\cdot\mathbf{w}$ 恰好是 $\mathbf{v}\cdot\mathbf{w}$ 的两倍。因为把 $\mathbf{v}$ 放大 $2$ 倍，并不会改变 $\mathbf{w}$ 的投影长度，但会把「被投影到的那条向量」的长度加倍。

![投影 w 到 2v](assets/dot-products/geometric-interpretation/OrderDoesNotMatterSymmetryIsBrokenProjectedW.svg)

*把 $\mathbf{w}$ 投影到 $2\mathbf{v}$ 上，投影长度不变，而 $2\mathbf{v}$ 的长度加倍。*

另一方面，如果你把 $\mathbf{v}$ 投影到 $\mathbf{w}$ 上，那么随着 $\mathbf{v}$ 乘以 $2$，被缩放的是投影长度，而「被投影到的那条向量」长度不变，所以总效果仍然是点积加倍。

![投影 2v 到 w](assets/dot-products/geometric-interpretation/OrderDoesNotMatterSymmetryIsBrokenProjected2V.svg)

*把 $2\mathbf{v}$ 投影到 $\mathbf{w}$ 上，投影长度加倍，而 $\mathbf{w}$ 的长度不变。*

所以，尽管对称性被打破，缩放对点积数值的影响在两种解释下是一样的。

除了顺序，还有一个大问题：为什么这种「对应坐标、两两相乘、再相加」的数值过程，会和投影扯上关系？要给出令人满意的答案，并充分说明点积的意义，我们需要挖出这里更深层的东西，它通常被称为「对偶性」。在进入对偶性之前，我需要花点时间讲讲从多维空间到一维空间（也就是数轴）的线性变换。

![二维向量到数字的变换](assets/dot-products/geometric-interpretation/LinearTransformationVectorToNumber.svg)

这些函数接收二维向量，输出数字；但因为变换是线性的，它们比普通「二维输入、一维输出」的函数受到的限制多得多。

![二维到一维的线性变换](assets/dot-products/geometric-interpretation/LinearTransformation2dTo1d.svg)

## 线性变换

和更高维的变换一样，这些函数要成为线性，需要满足一些形式化性质。第 3 章讨论过这些，如果你还没看，一定要回去看看。

![线性变换的形式化性质](assets/dot-products/linear-transformations/LinearTransformationFormalProperties.svg)

*第 3 章中的线性变换示例与性质。*

这里我会故意忽略这些形式化性质，以免偏离目标；转而关注一个与所有形式化内容等价的视觉性质：取任意一条等距排列的点，施加变换后，线性变换会让这些点落到输出空间（数轴）上时仍然保持等距。

当然，这意味着如果某条线上的点变得不等距，这个变换就不是线性的。

和之前见过的情形一样，这类线性变换完全由 $\hat{\imath}$ 和 $\hat{\jmath}$ 的落点决定；只不过这次它们各自落在一个数字上。所以，当我们把落点记录成矩阵的列时，每一列只有一个数字。

![变换矩阵](assets/dot-products/linear-transformations/TransformationMatrix.svg)

*这个线性变换函数就是一个 $1\times2$ 矩阵。*

我们走一个例子，看看把这种变换作用到向量上意味着什么。假设一个线性变换把 $\hat{\imath}$ 送到 $2$，把 $\hat{\jmath}$ 送到 $-1$。要跟踪坐标为 $\left[\begin{array}{l}3 \\ 2\end{array}\right]$ 的向量最终落在哪里，先把它拆成 $3\hat{\imath}+2\hat{\jmath}$。

![把向量拆成基向量的缩放](assets/dot-products/linear-transformations/LinearTransformationVectorAsScaledBasis.svg)

把这个线性变换记作 $L$，利用线性性就能算出向量去了哪里。

$$
L(3 \hat{\imath} + 2 \hat{\jmath}) = 3 L(\hat{\imath}) + 2 L(\hat{\jmath}) = 3(2) + 2(-1) = 4
$$

![跟踪缩放基向量的落点](assets/dot-products/linear-transformations/LinearTransformationFollowWhereScaledBasisVectorsLand.svg)

如果纯粹用数值做这个计算，它就是矩阵向量乘法。用一个 $1\times2$ 矩阵去乘一个向量，这种数值操作感觉就像在求两个向量的点积。

![矩阵乘法感觉像点积](assets/dot-products/linear-transformations/TransformationFeelsJustLikeDotProduct.svg)

事实上，现在就可以说：$1\times2$ 矩阵与二维向量之间存在一种漂亮的对应关系——把向量的数值表示横过来，就得到对应的矩阵；把矩阵竖回去，就得到对应的向量。

![向量与矩阵的对应](assets/dot-products/linear-transformations/AssociationBetweenVectorsAndMatrices.svg)

只看数值表达式的话，在向量和 $1\times2$ 矩阵之间来回转换可能显得很傻。但从几何视角看，这暗示了一件真正了不起的事：把向量变成数字的线性变换，和向量本身之间存在某种联系。

![线性变换与 1x2 矩阵](assets/dot-products/linear-transformations/LinearTransformationVectorRelatedTo1x2Matrix.svg)

下一节会用一个例子说明这种对应关系的意义，并顺带回答前面的点积谜题；不过现在，先做几道理解题，关于这种「把向量变成数字」的变换。

**下面这个变换对应的变换矩阵是什么？**

![判断题一](assets/dot-products/linear-transformations/LinearTransformationVectorToNumberQuestion1.svg)

**从下列选项中选择：**

- $\left[\begin{array}{ll}2 & 3\end{array}\right]$
- $\left[\begin{array}{ll}2 & -1\end{array}\right]$
- $\left[\begin{array}{ll}1 & 2\end{array}\right]$
- $\left[\begin{array}{ll}-2 & 3\end{array}\right]$

**下面这个变换对应的变换矩阵是什么？**

![判断题二](assets/dot-products/linear-transformations/LinearTransformationVectorToNumberQuestion2.svg)

**从下列选项中选择：**

- $\left[\begin{array}{ll}3 & 2\end{array}\right]$
- $\left[\begin{array}{ll}2 & 3\end{array}\right]$
- $\left[\begin{array}{ll}1 & 2\end{array}\right]$
- $\left[\begin{array}{ll}2 & 1\end{array}\right]$

### 单位向量

假设你还不知道点积和投影有关。现在，我拿一份数轴的副本，把它斜着放进空间里，让数字 $0$ 坐在原点上。有一个二维单位向量，它的箭尖正好落在数轴上数字 $1$ 的位置；我给它起个名字：$\hat{\mathbf{u}}$。

![由单位向量构成的数轴](assets/dot-products/unit-vector/NumberLineFormedByUnitVector.svg)

这个小家伙对接下来要发生的事很重要，先把它记在心里。如果我们把二维向量投影到这条斜着的数轴上，实际上就定义了一个从二维向量到数字的函数。

![多个示例向量](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorManyVectors.svg)

*一些示例向量。*

![投影到数轴上的示例向量](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorManyVectorsProjected.svg)

*示例向量投影到由 $\hat{\mathbf{u}}$ 定义的直线上。*

更重要的是，这个函数实际上是线性的，因为它通过了我们的视觉检验：任何一条等距排列的点，落到数轴上后仍然等距。

![视觉检验](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorVisualTest.svg)

需要说明：虽然我把数轴像这样嵌进了二维空间，但这个函数的输出是数字，不是二维向量。你应该把它想成一个接收两个坐标、输出一个坐标的函数。

![仍然是向量到数字的变换](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorStillVectorToNumber.svg)

但 $\hat{\mathbf{u}}$ 是一个二维向量，生活在输入空间里；它只是恰好与嵌入的数轴重叠。我们刚刚定义了一个从二维向量到数字的线性变换，所以一定能找到某个 $1\times2$ 矩阵来描述它。

![单位向量的投影矩阵](assets/dot-products/unit-vector/UnitVectorProjectionMatrix.svg)

要找这个 $1\times2$ 矩阵，先放大我们的斜数轴设置，想想 $\hat{\imath}$ 和 $\hat{\jmath}$ 去了哪里；它们的落点会成为矩阵的两列。

![i 与 j 的落点](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorIHatJHat.svg)

可以用一个非常优雅的对称性来推理：因为 $\hat{\imath}$ 和 $\hat{\mathbf{u}}$ 都是单位向量，把 $\hat{\imath}$ 投影到经过 $\hat{\mathbf{u}}$ 的直线上，和把 $\hat{\mathbf{u}}$ 投影到 $x$ 轴上，看起来完全对称。所以，$\hat{\imath}$ 投影后落到的数字，等于 $\hat{\mathbf{u}}$ 投影到 $x$ 轴上落到的数字。

![对称性：i 与 u](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorIHatSymmetry.svg)

而把 $\hat{\mathbf{u}}$ 投影到 $x$ 轴上，就是取 $\hat{\mathbf{u}}$ 的 $x$ 坐标；所以由对称性，$\hat{\imath}$ 投影到这条斜数轴上落到的数字，就是 $\hat{\mathbf{u}}$ 的 $x$ 坐标。

![对称性：i 的落点是 u 的 x 坐标](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorIHatSymmetryUHat.svg)

很漂亮吧？同理，$\hat{\mathbf{u}}$ 的 $y$ 坐标，就是 $\hat{\jmath}$ 投影到这条数轴副本上落到的数字。

![对称性：j 的落点是 u 的 y 坐标](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorJHatSymmetryUhat.svg)

所以，描述这个投影变换的 $1\times2$ 矩阵，其元素就是 $\hat{\mathbf{u}}$ 的坐标。要对空间中任意向量计算这个投影变换，只需用这个矩阵去乘该向量。

![投影变换](assets/dot-products/unit-vector/NumberLineFormedByUnitVectorProjectionTransformation.svg)

当然，这个矩阵向量乘法的过程，在计算上和「与 $\hat{\mathbf{u}}$ 求点积」完全相同。

![矩阵向量乘法与点积](assets/dot-products/unit-vector/MatrixVectorAndDotProduct.svg)

这就是为什么「与单位向量求点积」可以解释为：把向量投影到该单位向量的张成空间上，再取投影长度。就好像 $\hat{\mathbf{u}}$ 这个向量，其实是一个伪装成向量的线性变换。

![投影任意向量](assets/dot-products/unit-vector/UnitVectorProjectArbitraryVector.svg)

例如，把这个单位向量 $\mathbf{u}$ 放大 $3$ 倍。

![把单位向量放大 3 倍](assets/dot-products/unit-vector/UnitVectorScaleScaleByThree.svg)

数值上，它的每个分量都乘以 $3$；所以看这个向量对应的矩阵，它把 $\hat{\imath}$ 和 $\hat{\jmath}$ 送到之前落点的 $3$ 倍。

![放大后的关联变换](assets/dot-products/unit-vector/UnitVectorScaleScaleByThreeAssociatedTransformation.svg)

由于这是线性的，更一般地说，新矩阵可以解释为：把任意向量投影到数轴副本上，再把落点乘以 $3$。

![先投影再缩放](assets/dot-products/unit-vector/UnitVectorScaleScaleByThreeProjectThenScale.svg)

这就是为什么与「非单位向量」求点积，可以解释为：先投影到该向量上，再按该向量的长度缩放。

**根据上一张图，向量 $\left[\begin{array}{c}-2 \\ 1\end{array}\right]$ 与上面放大 $3$ 倍的单位向量的点积是多少？**

- $1$
- $-3$
- $-1$
- $3$

## 对偶性

注意这里发生了什么：我们有一个从二维空间到数轴的线性变换，它不是用数值向量或数值点积定义的，而是用「把空间投影到一份斜数轴上」定义的。

![把空间投影到斜数轴](assets/dot-products/duality/DualityProjectingSpaceOntoDiagonalNumberLine.svg)

因为这个变换是线性的，它必然由某个 $1\times2$ 矩阵描述；而用一个 $1\times2$ 矩阵乘二维向量，等同于把矩阵横过来求点积。所以这个变换不可避免地与某个二维向量相关。

![变换的对偶](assets/dot-products/duality/DualityTransformationDuality.svg)

这里的教训是：只要你有一个输出空间为数轴的线性变换，不管它是怎么定义的，都存在一个唯一的向量 $\vec{\mathbf{v}}$ 与它对应——把这个变换作用到另一个向量 $\vec{\mathbf{w}}$ 上，等同于求 $\vec{\mathbf{v}}$ 与 $\vec{\mathbf{w}}$ 的点积。在我看来，这美极了。这是数学中所谓「对偶性」的一个例子。

对偶性在数学中以各种方式、各种形式出现，而且很难真正定义。粗略地说，它指的是两类数学对象之间存在一种自然却令人惊讶的对应关系。就你刚学到的线性代数情形而言，可以说：向量的对偶，是它所编码的线性变换；而从某个空间到一维的线性变换的对偶，是该空间中的某个向量。

## 结语

总结一下：表面上，点积是一个非常有用的几何工具，用来理解投影，判断两个向量是否倾向于指向同一方向。这大概是你最该记住的点积知识；但更深一层看，两个向量求点积，是把其中一个向量翻译到「变换的世界」的一种方式。

再说一次，从数值上看，强调这一点可能显得很傻——毕竟只是两个碰巧看起来相似的计算。我觉得它重要的原因是：在数学中，当你处理一个向量、逐渐了解它的「性格」后，有时会发现，把它理解成某个线性变换的具体化身，比理解成空间中的箭头更容易（多元微积分里的梯度向量就是一个例子）。就好像向量只是某种变换的概念简写——因为想空间中的一支箭头，比想「整个空间被压到一条数轴上」的变换要容易。

下一章，我们会进入叉积，你会看到对偶性在行动中的另一个绝佳例子。

---

**下一课：** [叉积](https://www.3blue1brown.com/lessons/cross-products)

---

来源：[Dot products and duality | Chapter 9](https://www.3blue1brown.com/lessons/dot-products) · 2016 年 8 月 24 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
