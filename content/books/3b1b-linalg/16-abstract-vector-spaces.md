# 抽象向量空间

什么是向量空间？虽然最初是在空间中的箭头、或者数字列表的语境里教的，但这个概念要普遍和深远得多。

*2016 年 9 月 24 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=TgKwz5Ikpc8)*

> 这类公理，连同其他缺乏动机的定义，对数学家的主要作用，是让门外汉难以掌握这门学科，从而抬高它的权威。
>
> \- Vladmir Arnold

我们想回到本系列第一课提出的一个看似简单的问题：向量是什么？

例如，一个二维向量，本质上究竟是平面上的箭头（我们为了方便才用坐标描述它），还是本质上就是那对实数（只是恰好可以漂亮地可视化成平面上的箭头）？又或者，两者都只是某种更深层东西的表现？

一方面，把向量主要定义为数字列表，感觉非常清晰、没有歧义。它让「四维向量」「一百维向量」听起来像真正具体、可以操作的东西。

![四维、五维、一百维向量](assets/abstract-vector-spaces/introduction/4d5d100dVectors.light.svg)

否则，它们就只是一些模糊的几何概念，不挥挥手比划一下很难说清。

![维度的挥手比划](assets/abstract-vector-spaces/introduction/DimensionsWavingHands.light.svg)

另一方面，真正做线性代数的人常有的一种感觉——尤其是当你换基越来越熟练时——是你面对的空间独立于你给它的坐标；坐标其实有点任意，取决于你碰巧选了什么基向量。

线性代数的核心主题，比如行列式和特征向量，似乎对你的坐标系选择无动于衷。行列式告诉你变换把面积缩放了多少；特征向量则是在变换中留在自己张成空间里的向量。

![标准坐标系](assets/abstract-vector-spaces/introduction/StandardCoordinateSystem.light.svg)

这两个性质本质上都是空间的；你可以自由改变坐标系，而不改变其中任何一个的值。例如，下图展示的是和上图相同的变换，行列式和特征向量都一样，只是用不同坐标系表示。

![不同坐标系](assets/abstract-vector-spaces/introduction/DifferentCoordinateSystem.light.svg)

如果向量本质上不是实数列表，而它们的底层本质更偏空间，那么就引出一个问题：数学家说「空间」时，到底指什么？

## 函数作为向量

为了逐步走到目标，这一课的大部分时间来讲一种既不是箭头、也不是数字列表，却同样具有「向量味」的东西：函数。

你看，从某种意义上说，函数只是另一类向量。正如我们可以把两个向量相加，我们也有一种合理的方式把两个函数 $f$、$g$ 相加，得到新函数 $f+g$。

$$
(f+g)(x)=f(x)+g(x)
$$

这个表达式需要花点时间消化。新函数 $(f+g)$ 在任意输入 $x$（比如 $x=-4$）处的输出，等于把 $f$、$g$ 分别在同一输入处求值后相加。

![两个函数相加](assets/abstract-vector-spaces/functions-as-vectors/AddingTwoFunctions.light.svg)

![相加的结果](assets/abstract-vector-spaces/functions-as-vectors/AddingTwoFunctionsResult.light.svg)

更一般地，和函数在任意输入 $x$ 处的值，就是 $f$、$g$ 在该处的值之和。这非常像逐坐标相加向量；只不过从某种意义上说，这里有无限多个坐标要处理。

![一般情形下的函数相加](assets/abstract-vector-spaces/functions-as-vectors/AddingTwoFunctionsGeneral.light.svg)

*非常像向量相加：$\left[\begin{array}{l}x_1\\y_1\\z_1\end{array}\right]+\left[\begin{array}{l}x_2\\y_2\\z_2\end{array}\right]=\left[\begin{array}{l}x_1+x_2\\y_1+y_2\\z_1+z_2\end{array}\right]$。*

同样，把函数按实数缩放也有合理定义：把所有输出都乘以这个数。再次，这和逐坐标缩放向量非常类似。

![缩放一个函数](assets/abstract-vector-spaces/functions-as-vectors/ScalingAFunction.light.svg)

*非常像缩放向量：$2\cdot\left[\begin{array}{l}x\\y\\z\end{array}\right]=\left[\begin{array}{l}2x\\2y\\2z\end{array}\right]$。*

既然向量真正能做的只有相加和缩放，那么线性代数里那些最初用空间中箭头来理解的有用构造和解题技巧，应该也能应用到函数上。

例如，函数上的线性变换有完全合理的定义。一个熟悉的例子来自微积分：导数。它把一个函数变成另一个函数。

![导数作为变换](assets/abstract-vector-spaces/functions-as-vectors/DerivativeAsTransformation.light.svg)

*导数可以表示成线性变换：$L\left(\frac19x^3-x\right)=\frac13x^2-1$。*

在函数语境里，你有时会听到它们被称为「算子」而不是「变换」，但意思一样。一个自然的问题是：函数的变换「线性」是什么意思？

### 线性的标准定义

第 3 章给出了一个刻画线性变换的几何约束：它们把直线变成直线，让网格线保持等距，并固定原点。

线性真正的形式化定义更抽象；但抽象定义的回报是，它能普遍到同时适用于函数和箭头，最终适用于更广泛的一类配得上「向量」之名的数学对象。

变换 $L$ 是线性的，如果对任意两个向量 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 和任意标量 $s$，下面两个等式成立：

$$
L(\vec{\mathbf{v}}+\vec{\mathbf{w}})=L(\vec{\mathbf{v}})+L(\vec{\mathbf{w}})
$$

$$
L(s\vec{\mathbf{v}})=sL(\vec{\mathbf{v}})
$$

第一个等式说的是：先把任意两个向量 $\vec{\mathbf{v}}$、$\vec{\mathbf{w}}$ 相加，再施加变换，结果等同于先分别变换、再相加。

![可加性](assets/abstract-vector-spaces/standard-definition-of-linear/AdditivityProperty.light.svg)

第二个性质说的是：先把向量 $\vec{\mathbf{v}}$ 缩放 $s$ 倍，再施加变换，最终向量等同于先变换、再缩放 $s$ 倍。

![缩放性](assets/abstract-vector-spaces/standard-definition-of-linear/ScalingProperty.light.svg)

你常听到的说法是：线性变换「保持」向量加法和数乘运算。我们之前说的「网格线保持平行且等距」，其实只是这两个性质在二维空间点集这一特殊情况下的图示。

这些性质最重要的推论之一——也是矩阵向量乘法得以成立的原因——是：线性变换完全由它把基向量送到哪里决定。因为任何向量都可以通过某种方式缩放、相加基向量来表示；要找到变换后的向量，只需用同样的方式缩放、相加变换后的基向量。马上你会看到，这对函数和箭头同样成立。

### 导数作为线性变换

学微积分的学生一直在用「导数可加、且具有缩放性质」这两件事，即使他们从未听过这种说法。先把两个函数相加再求导，等同于先分别求导再相加。

![导数的可加性](assets/abstract-vector-spaces/derivative-as-linear-transformation/DerivativeIsLinearAdditivity.light.svg)

同样，先把函数缩放再求导，等同于先求导再缩放结果。

![导数的缩放性](assets/abstract-vector-spaces/derivative-as-linear-transformation/DerivativeIsLinearScaling.light.svg)

为了真正打通这个类比，我们展示一种用矩阵描述导数的方法。这会有点棘手，因为函数空间往往是无限维的；但这个练习其实很令人满足。

先把范围限制在多项式，比如 $x^2+3x+5$ 或 $4x^7-5x^2$。每个多项式只有有限多项，但完整的多项式空间会包含次数任意大的多项式。

![所有多项式构成的空间](assets/abstract-vector-spaces/derivative-as-linear-transformation/AllPolynomialsSpace.light.svg)

首先要给这个空间坐标，这需要选一组基。既然多项式本来就写成 $x$ 的各次幂的缩放之和，那么选纯幂函数作基函数很自然：第一个基函数是常函数 $b_0(x)=1$，第二个是 $b_1(x)=x$，然后是 $b_2(x)=x^2$、$b_3(x)=x^3$，依此类推。

![基函数](assets/abstract-vector-spaces/derivative-as-linear-transformation/BasisFunctions.light.svg)

这些函数扮演的角色，类似于箭头世界里的 $\hat{\imath}$、$\hat{\jmath}$、$\hat{k}$。因为多项式次数可以任意大，这组基函数是无限的；没关系，这只意味着向量有无限多个坐标。像 $x^2+3x+5$ 这样的多项式，坐标是 $\left[\begin{array}{c}5\\3\\1\\\vdots\end{array}\right]$，后面跟着无限多个 $0$。

![多项式空间中的一个向量](assets/abstract-vector-spaces/derivative-as-linear-transformation/AllPolynomialSpaceExampleVector.light.svg)

读法是：$5$ 倍第一个基函数，加 $3$ 倍第二个，加 $1$ 倍第三个，从此之后不再加任何其他基函数。

多项式 $4x^7-5x^2$ 的坐标是

$$
\left[\begin{array}{c}0\\0\\-5\\0\\0\\0\\0\\4\\\vdots\end{array}\right],
$$

后面跟着无限多个 $0$。一般来说，每个多项式只有有限多项，所以它的坐标是有限个数字，再接一条无限长的零尾巴。

![一般向量](assets/abstract-vector-spaces/derivative-as-linear-transformation/AllPolynomialSpaceGeneralVector.light.svg)

### 导数的矩阵

在这个坐标系里，导数由一个无限矩阵描述：大部分是 $0$，但在偏移对角线上排列着正整数。

![导数矩阵](assets/abstract-vector-spaces/the-matrix-of-a-derivative/DerivativeMatrix.light.svg)

稍后讲怎么找到这个矩阵；但感受它最好的方式，是看它实际作用。取表示多项式 $x^3+5x^2+4x+5$ 的坐标，放在矩阵右边。

![矩阵向量乘法](assets/abstract-vector-spaces/the-matrix-of-a-derivative/DerivativeMatrixVectorMultiplication.light.svg)

对结果第一个坐标有贡献的只有 $1\cdot4$，所以结果中的常数项是 $4$；这对应 $4x$ 的导数。对第二个坐标有贡献的只有 $2\cdot5$，所以导数中 $x$ 前面的系数是 $10$；这对应 $5x^2$ 的导数是 $10x$。同样，结果的第三个坐标来自 $3\cdot1$，对应 $x^3$ 的导数是 $3x^2$。再往后全是 $0$。

之所以能这样，是因为导数是线性的。喜欢暂停思考的读者可以自己构造这个矩阵：对每个基函数求导，把结果的坐标放进对应的列。

![构造矩阵](assets/abstract-vector-spaces/the-matrix-of-a-derivative/CalculateMatrix.light.svg)

结论是：矩阵向量乘法和求导，乍看是完全不同的东西，其实属于同一个家族。事实上，本系列里我们讲过的多数概念——比如点积、特征向量——在函数世界里都有直接对应物，只是可能换了名字，比如内积、特征函数。

![对应的不同名字](assets/abstract-vector-spaces/the-matrix-of-a-derivative/AlternateNames.light.svg)

## 抽象向量空间

回到「向量是什么」这个问题：重点在于，数学里还有其他具有向量味的东西。只要你处理的是一组对象，并且有合理的缩放和相加概念——不管是空间中的箭头、数字列表、函数，还是你自己定义的某种古怪东西——线性代数里围绕向量、线性变换等等发展出的所有工具，都应该能派上用场。

![向量空间](assets/abstract-vector-spaces/abstract-vector-spaces/VectorSpaces.light.svg)

*工具：线性变换、零空间、特征向量、点积。*

花点时间把自己想象成正在发展线性代数理论的数学家：你希望所有定义和发现都能完全一般地适用于所有这些具有向量味的东西。

![你作为数学家](assets/abstract-vector-spaces/abstract-vector-spaces/YouAsAMathematician.light.svg)

一组具有向量味的对象——比如三维空间所有点、所有四个数的列表、所有有限多项式函数等等——叫做「向量空间」。作为数学家，你可能会说：『各位，我不想考虑你们可能想出的所有古怪向量空间。』于是你列出一组规则，要求向量的加法和缩放必须遵守；只要遵守，你发现的结论就能适用于别人选择的向量定义。

![公理](assets/abstract-vector-spaces/abstract-vector-spaces/Axioms.light.svg)

这些规则叫做「公理」。现代线性代数理论中，任何向量空间都必须满足 $8$ 条公理。它们都展示在上图里，供想暂停思考的人细看；基本上，这是一份检查清单，确保向量加法和数乘的概念是合理的。

这些公理与其说是自然的基本规律，不如说是「你（发现结论的数学家）」和「可能想把结论应用到新型向量空间的其他人」之间的接口。

![公理是接口](assets/abstract-vector-spaces/abstract-vector-spaces/AxiomsAreAnInterface.light.svg)

例如，如果有人定义了一种古怪的向量空间，比如「所有 pi 生物」的集合，并定义了 pi 生物的加法和缩放；这些公理就是一份清单，列出他们需要验证的事项，验证完才能开始应用线性代数的结论。

![pi 生物空间](assets/abstract-vector-spaces/abstract-vector-spaces/PiCreatureSpace.light.svg)

作为数学家，你永远不必考虑别人可能定义的所有古怪向量空间；你只需用这些公理证明结论，这样任何定义满足公理的人都能愉快地使用你的结论。因此，你倾向于把所有结论抽象地表述——也就是只用这些公理表述，而不是围绕某种具体的向量类型（如空间箭头或函数）。

例如，这就是为什么你找到的每本教材都会用「可加性」和「缩放性」定义线性变换，而不是讲「网格线保持平行且等距」——尽管后者更直观，至少在我看来，对初学者更有帮助。

所以，数学家对「向量是什么？」的回答，是忽略这个问题。现代理论中，它们采取什么形式并不重要：箭头、数字列表、函数、pi 生物……只要有一种遵循这些规则的向量加法和缩放概念，它们可以是任何东西。

这就像问「数字 3 到底是什么」。每次它具体出现，都是在某三个东西的语境里；但在数学中，它被当作「所有可能的三元组」的抽象，让你用一个概念推理所有三元组。

![三元组](assets/abstract-vector-spaces/abstract-vector-spaces/Triplets.light.svg)

向量也一样：它有很多化身，而数学把它们全部抽象成一个难以捉摸的「向量空间」概念。读过本系列的人都知道，我们认为最好先在具体、可可视化的场景里推理向量，比如二维空间中箭尾在原点的一支支箭头。但当你学更多线性代数时，要知道这些工具的应用范围广得多；这也是教材和课程倾向于用抽象方式表述的深层原因。

## 结语

好了，各位，本系列「线性代数的本质」到这里就结束了。

如果你读过并理解了这个系列的每一章，我们真的相信你已经在内心建立了线性代数直觉的扎实基础。如果你还花时间做了每一课的练习题，那么你已经在掌握整个主题的路上走得很好；有了正确的直觉，之后的学习会高效得多。

祝你愉快地运用这些直觉，并继续热爱数学。

---

**本系列完。**

---

来源：[Abstract vector spaces | Chapter 16](https://www.3blue1brown.com/lessons/abstract-vector-spaces) · 2016 年 9 月 24 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
