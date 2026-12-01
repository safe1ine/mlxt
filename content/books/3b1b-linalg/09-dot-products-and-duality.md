# 点积与对偶性

什么是点积？它代表什么？为什么公式是这样？本课用可视化解释。

Calvin：你知道，我不觉得数学是科学，我觉得它是宗教。
Hobbes：宗教？
Calvin：对。所有这些方程都像奇迹。你拿两个数相加，它们神奇地变成一个全新的数！没人说得出这是怎么发生的。你要么信，要么不信。

传统上，点积在线性代数课程很早就介绍，通常一开头就讲；所以本系列把它推到现在，可能显得奇怪。

原因是：标准引入只需要知道向量是什么；但要更完整理解点积在数学中的作用，需要线性变换的光照。先简单回顾标准引入，假设对不少读者是复习。

## 数值方法

数值上，有两个同维向量——两个等长数列——点积就是把对应坐标配对相乘，再把结果相加。

例如，两个长度为 2 的向量点积如下：

$$
\begin{bmatrix}1\\2\end{bmatrix}\cdot
\begin{bmatrix}3\\4\end{bmatrix}
=1\cdot3+2\cdot4=11
$$

两个长度为 4 的向量点积如下：

$$
\begin{bmatrix}6\\2\\8\\3\end{bmatrix}\cdot
\begin{bmatrix}1\\8\\5\\3\end{bmatrix}
=6\cdot1+2\cdot8+8\cdot5+3\cdot3=71
$$

![原站插图](assets/dot-products/read-001.svg)

$\begin{bmatrix}4\\6\end{bmatrix}$ 与 $\begin{bmatrix}-3\\2\end{bmatrix}$ 的点积是多少？

## 几何解释

这个计算有漂亮的几何解释。想 $\mathbf v$ 与 $\mathbf w$ 的点积：把 $\mathbf w$ 投影到过原点和 $\mathbf v$ 尖端的直线上。

![原站插图](assets/dot-products/read-002.svg)

把投影长度乘 $\mathbf v$ 的长度，就是 $\mathbf v\cdot\mathbf w$。

![原站插图](assets/dot-products/read-003.svg)

当 $\mathbf w$ 的投影与 $\mathbf v$ 方向相反，点积为负。

![原站插图](assets/dot-products/read-004.svg)

所以点积的符号告诉你两个向量有多对齐。

![原站插图](assets/dot-products/read-005.svg)

如果 $\mathbf w$ 的尖端落在绿色区域，点积为正；落在红色区域，为负；落在垂直于 $\mathbf v$ 的蓝线上，点积为 0。

下面关于图像的陈述哪个准确？

![原站插图](assets/dot-products/read-006.svg)

$\begin{bmatrix}4\\1\end{bmatrix}$ 与 $\begin{bmatrix}-2\\-3\end{bmatrix}$ 的点积是多少？

### 顺序无关

![原站插图](assets/dot-products/read-007.svg)

几何解释回顾。

这个几何解释非常不对称，对两个向量区别对待。我初学时很惊讶：顺序居然无关；也可以把 $\mathbf v$ 投影到 $\mathbf w$，用投影长度乘 $\mathbf w$ 长度，得到同样结果。

![原站插图](assets/dot-products/read-008.svg)

虽然过程看起来完全不同，结果相同。

为什么顺序无关？直觉：如果 $\mathbf v,\mathbf w$ 等长，可以利用对称性；把 $\mathbf w$ 投影到 $\mathbf v$ 再乘 $\mathbf v$ 长度，和把 $\mathbf v$ 投影到 $\mathbf w$ 再乘 $\mathbf w$ 长度，是完全镜像。

![原站插图](assets/dot-products/read-009.svg)

现在把其中一个（比如 $\mathbf v$）缩放 2 倍，长度不等，对称性破了；但想想新向量 $2\mathbf v$ 与 $\mathbf w$ 的点积。

如果把 $\mathbf w$ 投影到 $\mathbf v$，$(2\mathbf v)\cdot\mathbf w$ 正好是 $\mathbf v\cdot\mathbf w$ 的两倍。因为缩放 $\mathbf v$ 不改变 $\mathbf w$ 投影长度，但把被投影到的向量长度加倍。

![原站插图](assets/dot-products/read-010.svg)

把 $\mathbf w$ 投影到 $2\mathbf v$：投影长度不变，$2\mathbf v$ 长度加倍。

反过来，把 $\mathbf v$ 投影到 $\mathbf w$：投影长度会随 $\mathbf v$ 乘 2 而缩放，被投影到的 $\mathbf w$ 长度不变，整体效果仍是点积加倍。

![原站插图](assets/dot-products/read-011.svg)

把 $2\mathbf v$ 投影到 $\mathbf w$：投影长度加倍，$\mathbf w$ 长度不变。

所以虽然对称性破了，缩放对点积的影响在两种解释下相同。

除了顺序，还有个大问题：为什么“配对坐标、相乘、相加”这种数值过程会和投影有关？要满意回答，并充分说明点积的意义，需要挖出更深的东西，常叫“对偶性”。在此之前，先讲从多维到一维（数轴）的线性变换。

![原站插图](assets/dot-products/read-012.svg)

这些函数输入二维向量，输出数；但因为变换线性，它们比普通二维输入、一维输出函数受限得多。

![原站插图](assets/dot-products/read-013.svg)

## 线性变换

和高维变换一样，有一些形式性质使函数线性。第 3 章讨论过，没看可以去补。

![原站插图](assets/dot-products/read-014.svg)

第 3 章的线性变换例子与性质。

这里故意忽略形式性质，避免分散目标，转而关注等价的视觉性质：取任意一条等距排列的点，施加线性变换后，这些点落在输出数轴上仍等距。

所以如果某条线的点间距不均，变换就不是线性。

和以前一样，线性变换完全由 $\hat{\imath},\hat{\jmath}$ 落点决定；但这次每个只落在一个数上。把落点记录为矩阵的列，每列只有一个数。

![原站插图](assets/dot-products/read-015.svg)

这个线性变换函数是 $1\times2$ 矩阵。

走一个例子：线性变换把 $\hat{\imath}$ 送到 2，把 $\hat{\jmath}$ 送到 $-1$。看坐标：

$$
\begin{bmatrix}3\\2\end{bmatrix}
$$

的向量落在哪；把它拆成 $3\hat{\imath}+2\hat{\jmath}$。

![原站插图](assets/dot-products/read-016.svg)

把变换叫 $L$，用线性性算落点：

$$
L\left(3\hat{\imath}+2\hat{\jmath}\right)
=3L(\hat{\imath})+2L(\hat{\jmath})
=3(2)+2(-1)=4
$$

![原站插图](assets/dot-products/read-017.svg)

纯数值地算，这就是矩阵—向量乘法：

$$
\begin{bmatrix}2&-1\end{bmatrix}
\begin{bmatrix}3\\2\end{bmatrix}=4
$$

这个“$1\times2$ 矩阵乘向量”的数值操作，感觉就像两个向量点积。

![原站插图](assets/dot-products/read-018.svg)

事实上，现在可以说：$1\times2$ 矩阵和二维向量之间有漂亮对应——把向量的数值表示横过来，就是关联矩阵；把矩阵竖起来，就是关联向量。

![原站插图](assets/dot-products/read-019.svg)

既然看的是数值表达式，在向量和 $1\times2$ 矩阵之间来回切换可能显得傻。但这暗示几何上一个真正了不起的事：把向量送到数的线性变换，和向量本身之间有某种联系。

![原站插图](assets/dot-products/read-020.svg)

下一节用例子说明这种联系，并顺便回答前面的点积谜题；先做几个理解题。

下面变换对应的矩阵是什么？

![原站插图](assets/dot-products/read-021.svg)

下面变换对应的矩阵是什么？

![原站插图](assets/dot-products/read-022.svg)

### 单位向量

假设你还不知道点积与投影有关。现在复制一条数轴，斜放在空间中，数字 0 放在原点。有个二维单位向量，尖端落在数轴数字 1 的位置；叫它 $\hat u$。

![原站插图](assets/dot-products/read-023.svg)

这个小家伙在接下来很重要，先记在心里。把二维向量投影到这条斜数轴上，实际上定义了一个“二维向量到数”的函数。

![原站插图](assets/dot-products/read-024.svg)

一些示例向量。

![原站插图](assets/dot-products/read-025.svg)

示例向量投影到 $\hat u$ 定义的直线上。

更重要的是，这个函数是线性的：它通过视觉测试——任意等距点落到数轴上仍等距。

![原站插图](assets/dot-products/read-026.svg)

说明一下：虽然我把数轴嵌进二维空间，函数输出是数，不是二维向量。应把它想成输入两个坐标、输出一个坐标的函数。

![原站插图](assets/dot-products/read-027.svg)

但 $\hat u$ 是二维向量，住在输入空间，只是位置和数轴嵌入重叠。我们定义了二维向量到数的线性变换，所以有某个 $1\times2$ 矩阵描述它。

![原站插图](assets/dot-products/read-028.svg)

找这个矩阵：放大斜数轴，思考 $\hat{\imath},\hat{\jmath}$ 去哪；它们的落点是矩阵列。

![原站插图](assets/dot-products/read-029.svg)

用优雅的对称性推理：$\hat{\imath}$ 和 $\hat u$ 都是单位向量；把 $\hat{\imath}$ 投影到过 $\hat u$ 的直线，和把 $\hat u$ 投影到 $x$ 轴，完全对称。所以 $\hat{\imath}$ 投影后落到的数，等于 $\hat u$ 投影到 $x$ 轴后落到的数。

![原站插图](assets/dot-products/read-030.svg)

但 $\hat u$ 投影到 $x$ 轴，就是取 $\hat u$ 的 $x$ 坐标；所以 $\hat{\imath}$ 投影到斜数轴落到的数，就是 $\hat u$ 的 $x$ 坐标。

![原站插图](assets/dot-products/read-031.svg)

很妙吧？同理，$\hat u$ 的 $y$ 坐标给出 $\hat{\jmath}$ 投影后的落点。

![原站插图](assets/dot-products/read-032.svg)

所以描述投影变换的 $1\times2$ 矩阵，元素就是 $\hat u$ 的坐标。对任意向量计算投影，就是用这个矩阵乘向量。

![原站插图](assets/dot-products/read-033.svg)

当然，这个矩阵—向量乘法在计算上与“和 $\hat u$ 做点积”完全相同。

![原站插图](assets/dot-products/read-034.svg)

所以与单位向量点积，可以解释为把向量投影到该单位向量的张成上，再取长度。$\hat u$ 就像一个伪装成向量的线性变换。

![原站插图](assets/dot-products/read-035.svg)

例如，把单位向量 $u$ 放大 3 倍。

![原站插图](assets/dot-products/read-036.svg)

数值上，每个分量乘 3；对应矩阵把 $\hat{\imath},\hat{\jmath}$ 送到原来落点的 3 倍。

![原站插图](assets/dot-products/read-037.svg)

因为线性，新矩阵可解释为：先把任意向量投影到数轴副本，再把落点乘 3。

![原站插图](assets/dot-products/read-038.svg)

所以与非单位向量点积，可以解释为：先投影到该向量，再乘该向量长度。

参考上一张图：向量 $\begin{bmatrix}-2\\1\end{bmatrix}$ 与上面放大 3 倍的单位向量的点积是多少？

## 对偶性

注意发生了什么：我们有一个二维空间到数轴的线性变换，它不是用数值向量或数值点积定义的，而是用“把空间投影到斜数轴副本”定义的。

![原站插图](assets/dot-products/read-039.svg)

因为变换线性，它必然由某个 $1\times2$ 矩阵描述；而 $1\times2$ 矩阵乘二维向量，等于把矩阵横过来做点积；所以这个变换不可避免地与某个二维向量相关。

![原站插图](assets/dot-products/read-040.svg)

教训是：任何输出空间为数轴的线性变换，无论怎么定义，都有唯一向量 $\vec v$ 对应它；把变换作用到 $\vec w$，等于 $\vec v\cdot\vec w$。这在我看来美极了。这是数学中“对偶性”的例子。

对偶性以许多形式出现在数学中，很难真正定义。粗略说，它指两类数学对象之间存在自然但令人惊讶的对应。线性代数里，向量的对偶是它编码的线性变换；某个空间到一维的线性变换的对偶，是该空间中的某个向量。

## 结论

总结：表面上，点积是理解投影、判断向量是否同向的很有用的几何工具。这可能是最该记住的。但更深层，两个向量点积，是把其中一个向量翻译到变换世界。

数值上，这可能像在强调一件傻事：两个计算碰巧相似。但我觉得重要，是因为数学中处理一个向量时，了解它的“性格”后，有时会发现：不把它看成空间箭头，而看成线性变换的物理化身，会更容易理解（多变量微积分里的梯度向量就是例子）。向量像是某个变换的概念简写，因为想空间箭头比想“把整个空间搬到数轴”的变换容易。

下一章讲叉积时，你会看到对偶性的另一个好例子。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 如果 $\mathbf w$ 的尖端落在绿色区域，点积为正；红色区域为负；落在垂直于 $\mathbf v$ 的蓝线上，点积为 0。
- 几何解释回顾。
- 虽然过程看起来完全不同，结果相同。
- 把 $\mathbf w$ 投影到 $2\mathbf v$：投影长度不变，$2\mathbf v$ 长度加倍。
- 把 $2\mathbf v$ 投影到 $\mathbf w$：投影长度加倍，$\mathbf w$ 长度不变。
- 第 3 章的线性变换例子与性质。
- 这个线性变换函数是 $1\times2$ 矩阵。
- 一些示例向量。
- 示例向量投影到 $\hat u$ 定义的直线上。

---

来源：[Dot products and duality](https://www.3blue1brown.com/lessons/dot-products) · 3Blue1Brown · 中文翻译。

