# 基变换

什么是基变换，怎样做？

“数学是把不同东西赋予同一个名字的艺术。”

—— Henri Poincaré

如果二维空间中有一个向量，我们有标准坐标描述。例如此向量坐标：

$$
\begin{bmatrix}3\\2\end{bmatrix}
$$

意思是从尾巴到尖端，向右 3 个单位，向上 2 个单位。

![原站插图](assets/change-of-basis/read-001.svg)

更线性代数的描述：把每个数看成一个标量，一个拉伸/压缩向量的东西。第一个坐标缩放 $\hat{\imath}$（向右、长度 1），第二个缩放 $\hat{\jmath}$（向上、长度 1）。坐标描述的是这两个缩放向量的尖端接尾巴之和。

![原站插图](assets/change-of-basis/read-002.svg)

可以把这两个特殊向量看成坐标系所有隐含假设的封装：第一个数表示向右、第二个表示向上、一个单位距离有多远；这些都绑定在“以 $\hat{\imath},\hat{\jmath}$ 作为标量所缩放的向量”这一选择上。把向量翻译成数对的具体方式叫“坐标系”，$\hat{\imath},\hat{\jmath}$ 叫标准坐标系的“基”向量。

## 另一套系统

这里想讨论使用不同基向量。比如朋友 Jennifer 用另一组基，叫 $\mathbf b_1,\mathbf b_2$。她的第一基向量 $\mathbf b_1$ 向右上，第二基向量 $\mathbf b_2$ 向左上。

![原站插图](assets/change-of-basis/read-003.svg)

再看之前的向量，用我们的 $\hat{\imath},\hat{\jmath}$ 描述坐标是：

$$
\begin{bmatrix}3\\2\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-004.svg)

Jennifer 会用坐标：

$$
\begin{bmatrix}5/3\\1/3\end{bmatrix}
$$

意思是：用她的基得到这个向量的方式是，把 $\mathbf b_1$ 缩放 $5/3$，把 $\mathbf b_2$ 缩放 $1/3$，再相加。

![原站插图](assets/change-of-basis/read-005.svg)

稍后展示怎样算出这两个数。一般地，Jennifer 用坐标描述向量时，把第一坐标看成缩放 $\mathbf b_1$，第二坐标缩放 $\mathbf b_2$，再相加。

![原站插图](assets/change-of-basis/read-006.svg)

她得到的结果，通常和我们认为具有同样坐标的向量完全不同。

![原站插图](assets/change-of-basis/read-007.svg)

更精确地说，她的第一基向量 $\mathbf b_1$，用我们的坐标描述是：

$$
\begin{bmatrix}2\\1\end{bmatrix}
$$

她的第二基向量 $\mathbf b_2$ 是：

$$
\begin{bmatrix}-1\\1\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-008.svg)

重要的是，从她的视角，在她的系统里，这两个向量坐标是：

$$
\begin{bmatrix}1\\0\end{bmatrix},
\quad
\begin{bmatrix}0\\1\end{bmatrix}
$$

它们定义了在她世界里 $\begin{bmatrix}1\\0\end{bmatrix}$ 和 $\begin{bmatrix}0\\1\end{bmatrix}$ 的含义。

![原站插图](assets/change-of-basis/read-009.svg)

所以实际上我们在说不同语言。大家看的是同一批空间向量，但 Jennifer 用不同的词和数描述它们。

## 网格

说明表示方式：画二维空间时，通常用方形网格。但网格只是构造物，是可视化坐标系的方式，取决于基向量选择。空间本身没有内在网格。

![原站插图](assets/change-of-basis/read-010.svg)

Jennifer 可能画自己的网格；那同样是虚构构造，只是帮助跟随她的坐标含义。

![原站插图](assets/change-of-basis/read-011.svg)

她的原点与我们的重合，因为大家都同意：

$$
\begin{bmatrix}0\\0\end{bmatrix}
$$

应表示什么：任何向量乘 0 得到的东西。

![原站插图](assets/change-of-basis/read-012.svg)

她坐标轴的方向、网格线间距会不同，取决于基向量选择。

## 基变换矩阵

自然的问题：怎样在坐标系之间翻译？例如 Jennifer 把向量描述为：

$$
\begin{bmatrix}-1\\2\end{bmatrix}
$$

它在我们系统中坐标是什么？怎样从她的语言翻译成我们的？

![原站插图](assets/change-of-basis/read-013.svg)

她的坐标说的是：这个向量是 $-1\mathbf b_1+2\mathbf b_2$。从我们视角，$\mathbf b_1$ 坐标：

$$
\begin{bmatrix}2\\1\end{bmatrix}
$$

$\mathbf b_2$ 坐标：

$$
\begin{bmatrix}-1\\1\end{bmatrix}
$$

把这些“她基向量在我们坐标中的表示”缩放相加，得到：

$$
-1\begin{bmatrix}2\\1\end{bmatrix}+2\begin{bmatrix}-1\\1\end{bmatrix}
=
\begin{bmatrix}-4\\1\end{bmatrix}
$$

所以我们把她的：

$$
\begin{bmatrix}-1\\2\end{bmatrix}
$$

描述成：

$$
\begin{bmatrix}-4\\1\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-014.svg)

这个过程——用坐标分别缩放她的基向量再相加——可能很熟悉：就是矩阵—向量乘法，矩阵的列是 Jennifer 的基向量。

![原站插图](assets/change-of-basis/read-015.svg)

### 这是一种变换

事实上，一旦你把矩阵—向量乘法理解成施加某种线性变换——比如去看看本系列中或许最重要的那期视频（第 3 章）——你就会有一种很直观的方式来思考这里发生了什么。

列是 Jennifer 基向量的矩阵，可以看成把我们的基向量 $\hat{\imath},\hat{\jmath}$（我们说 $\begin{bmatrix}1\\0\end{bmatrix},\begin{bmatrix}0\\1\end{bmatrix}$ 时想的东西）送到 Jennifer 的基向量（她说这些坐标时想的东西）的变换。

![原站插图](assets/change-of-basis/read-016.svg)

例如，走一遍“取我们坐标中的：

$$
\begin{bmatrix}-1\\2\end{bmatrix}
$$

并施加这个变换”。变换前，我们把它看成基向量的线性组合 $-1\hat{\imath}+2\hat{\jmath}$。

![原站插图](assets/change-of-basis/read-017.svg)

线性变换的关键性质：结果向量是同样的线性组合，只是用新基向量：$-1$ 乘 $\hat{\imath}$ 的落点，加 2 乘 $\hat{\jmath}$ 的落点。

![原站插图](assets/change-of-basis/read-018.svg)

这个矩阵把我们“对 Jennifer 意思的误解”变成她真正指的向量。

![原站插图](assets/change-of-basis/read-019.svg)

这可能感觉反了：几何上，矩阵把我们的网格变成 Jennifer 的网格；数值上，却把她语言描述的向量翻译成我们的语言。

![原站插图](assets/change-of-basis/read-020.svg)

一种理清思路的方法是：它拿我们对她意思的误解（用我们系统同样坐标得到的向量），变换成她真正指的向量，只不过用我们的坐标系表达。

**小测：** 当 Jennifer 在她那个由基 $\mathbf b_1=\begin{bmatrix}2\\1\end{bmatrix}$ 和 $\mathbf b_2=\begin{bmatrix}-1\\1\end{bmatrix}$ 定义的坐标系中想到向量 $\begin{bmatrix}2\\-3\end{bmatrix}$ 时，用标准基该怎样描述同一个向量？

- $\begin{bmatrix}8\\1\end{bmatrix}$
- $\begin{bmatrix}7\\-1\end{bmatrix}$
- $\begin{bmatrix}5\\-2\end{bmatrix}$
- $\begin{bmatrix}5\\2\end{bmatrix}$

**答案：** $\begin{bmatrix}7\\-1\end{bmatrix}$（第二项）。这个向量等于 $2\mathbf b_1-3\mathbf b_2=2\begin{bmatrix}2\\1\end{bmatrix}-3\begin{bmatrix}-1\\1\end{bmatrix}=\begin{bmatrix}4\\2\end{bmatrix}+\begin{bmatrix}3\\-3\end{bmatrix}=\begin{bmatrix}7\\-1\end{bmatrix}$。

**小测：** 假设还有一个人叫 Olive，他们使用的基与 Jennifer 和我们的都不同，基向量是 $\mathbf b_1=\begin{bmatrix}2\\3\end{bmatrix}$ 和 $\mathbf b_2=\begin{bmatrix}-3\\2\end{bmatrix}$。他们用坐标 $\begin{bmatrix}-1\\2\end{bmatrix}$ 描述的向量，翻译到我们的坐标系中是什么？

- $\begin{bmatrix}4\\7\end{bmatrix}$
- $\begin{bmatrix}-8\\1\end{bmatrix}$
- $\begin{bmatrix}4\\1\end{bmatrix}$
- $\begin{bmatrix}-4\\7\end{bmatrix}$

**答案：** $\begin{bmatrix}-8\\1\end{bmatrix}$（第二项）。按他们的坐标组合基向量：$-1\mathbf b_1+2\mathbf b_2=-\begin{bmatrix}2\\3\end{bmatrix}+2\begin{bmatrix}-3\\2\end{bmatrix}=\begin{bmatrix}-2\\-3\end{bmatrix}+\begin{bmatrix}-6\\4\end{bmatrix}=\begin{bmatrix}-8\\1\end{bmatrix}$。

### 从我们的到她

反过来呢？本章前面例子中，我们系统中向量坐标：

$$
\begin{bmatrix}3\\2\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-021.svg)

怎么知道它在 Jennifer 系统中是：

$$
\begin{bmatrix}5/3\\1/3\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-022.svg)

先取把她语言翻译成我们语言的基变换矩阵，再取逆。逆变换就是把第一个变换倒放。

![原站插图](assets/change-of-basis/read-023.svg)

这里，列是 Jennifer 基向量的基变换矩阵，其逆的列是：

$$
\begin{bmatrix}1/3\\-1/3\end{bmatrix},
\quad
\begin{bmatrix}1/3\\2/3\end{bmatrix}
$$

$$
\begin{bmatrix}2&-1\\1&1\end{bmatrix}^{-1}
=
\begin{bmatrix}1/3&1/3\\-1/3&2/3\end{bmatrix}
$$

所以要看：

$$
\begin{bmatrix}3\\2\end{bmatrix}
$$

在 Jennifer 系统中长什么样，用逆基变换矩阵乘它，得到：

$$
\begin{bmatrix}5/3\\1/3\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-024.svg)

实际中，尤其超过二维，用电脑算逆矩阵。小矩阵：

$$
M=\begin{bmatrix}a&b\\c&d\end{bmatrix}
$$

的逆可以通过交换一条对角线、给另一条取负、再除以行列式得到。

$$
M^{-1}=\frac{1}{\det(M)}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}
$$

**小测：** 在由基 $\mathbf b_1=\begin{bmatrix}2\\3\end{bmatrix}$ 和 $\mathbf b_2=\begin{bmatrix}-3\\2\end{bmatrix}$ 定义的 Olive 语言中，他们会怎样描述我们用坐标 $\begin{bmatrix}-5\\-1\end{bmatrix}$ 描述的那个向量？

- $\begin{bmatrix}-1\\1\end{bmatrix}$
- $\begin{bmatrix}1\\1\end{bmatrix}$
- $\begin{bmatrix}-1\\-1\end{bmatrix}$
- $\begin{bmatrix}-1\\0\end{bmatrix}$

**答案：** $\begin{bmatrix}-1\\1\end{bmatrix}$（第一项）。基矩阵 $\begin{bmatrix}2&-3\\3&2\end{bmatrix}$ 的行列式为 $13$，其逆为 $\frac{1}{13}\begin{bmatrix}2&3\\-3&2\end{bmatrix}$；用它乘 $\begin{bmatrix}-5\\-1\end{bmatrix}$，得 $\frac{1}{13}\begin{bmatrix}-13\\13\end{bmatrix}=\begin{bmatrix}-1\\1\end{bmatrix}$。

## 翻译变换

简言之，这就是向量描述在坐标系之间来回翻译：列是 Jennifer 基向量（用我们坐标写出）的矩阵，把她语言中的向量翻译成我们语言中的向量。

![原站插图](assets/change-of-basis/read-025.svg)

它的逆做相反方向：把我们语言翻译成她的语言。

![原站插图](assets/change-of-basis/read-026.svg)

但向量不是唯一用坐标描述的东西。下一部分需要你熟悉用矩阵表示变换，以及矩阵乘法对应复合变换。不确定就回去看第 3、4 章。

### 跟随旋转

考虑某个线性变换，比如逆时针旋转 90 度。在我们的坐标系中，矩阵是：

$$
\begin{bmatrix}0&-1\\1&0\end{bmatrix}
$$

第一列说明 $\hat{\imath}$ 落到：

$$
\begin{bmatrix}0\\1\end{bmatrix}
$$

第二列说明 $\hat{\jmath}$ 落到：

$$
\begin{bmatrix}-1\\0\end{bmatrix}
$$

![原站插图](assets/change-of-basis/read-027.svg)

这个表示与基选择高度绑定：我们跟踪的是 $\hat{\imath},\hat{\jmath}$，而且用我们自己的坐标系记录落点。Jennifer 会怎样描述“空间逆时针旋转 90 度”？

![原站插图](assets/change-of-basis/read-028.svg)

你可能想把旋转矩阵的列直接翻译成她的语言；但这不完全对。那些列表示我们的基向量去了哪，而 Jennifer 要的矩阵应表示她的基向量落到哪，并且用她的语言描述落点。

### 过程

常见的思考方式：从任意一个用 Jennifer 语言写的向量开始。不要直接在她的语言里跟踪它，而先用基变换矩阵（列是她的基向量在我们语言中的表示）翻译成我们的语言。这样就得到同一个向量在我们语言中的写法。

![原站插图](assets/change-of-basis/read-029.svg)

然后左乘变换矩阵；这告诉我们向量落在哪，但用我们的语言。

![原站插图](assets/change-of-basis/read-030.svg)

最后左乘逆基变换矩阵，把变换后的向量翻译回她的语言。

![原站插图](assets/change-of-basis/read-031.svg)

既然对任何她的语言向量都能这样做，那么“基变换矩阵 → 变换矩阵 → 逆基变换矩阵”这三个矩阵的复合，就是 Jennifer 语言中的变换矩阵。它接收她的向量，吐出她语言中的变换结果。

本例中，Jennifer 的基向量在我们看来是：

$$
\begin{bmatrix}2\\1\end{bmatrix},
\quad
\begin{bmatrix}-1\\1\end{bmatrix}
$$

把 90 度旋转翻译过去时，三个矩阵乘积的列是：

$$
\begin{bmatrix}1/3\\5/3\end{bmatrix},
\quad
\begin{bmatrix}-2/3\\-1/3\end{bmatrix}
$$

所以 Jennifer 用这个矩阵乘她系统中向量坐标，就得到她向量旋转 90 度后的结果，仍用她的坐标系表达。

![原站插图](assets/change-of-basis/read-032.svg)

一般地，看到：

$$
A^{-1}MA
$$

就想到“数学同理心”。中间矩阵是你眼中的变换；外面两个矩阵是同理心、视角转换；整个乘积是别人眼中的同一变换。

为什么关心其他坐标系？下一章特征值与特征向量会给出重要例子。我们下章见！

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 我们怎样看 $\begin{bmatrix}-1\\2\end{bmatrix}$。
- Jennifer 怎样看 $\begin{bmatrix}-1\\2\end{bmatrix}$。

---

来源：[Change of basis](https://www.3blue1brown.com/lessons/change-of-basis) · 3Blue1Brown · 中文翻译。

