# 矩阵乘法作为复合变换

如何把矩阵乘法直观地理解成连续施加两个线性变换。

*2016 年 8 月 8 日 · 讲解 Grant Sanderson · 文字改编 River Way · [观看视频](https://www.youtube.com/watch?v=XkY2DOUCWMU)*

> 根据我的经验，只要把矩阵扔掉，涉及矩阵的证明就能缩短一半。
>
> \- Emil Artin

## 回顾

上一课我们说明了：线性变换就是以向量为输入、以向量为输出的函数。不过，更便于思考的方式，是把它看成一种让空间移动、同时保持网格线平行且等距的操作。

![回顾](assets/matrix-multiplication/recap1.jpg)

只要知道变换后基向量落在哪里，就能确定整个变换；这两个落点构成矩阵的两列。要知道任意向量变换后落在哪里，有一种运算叫做矩阵向量乘法。下面是二维矩阵与向量的计算：

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
x\begin{bmatrix}a\\c\end{bmatrix}
+
y\begin{bmatrix}b\\d\end{bmatrix}
=
\begin{bmatrix}ax+by\\cx+dy\end{bmatrix}
$$

## 变换的复合

你经常会想描述「先施加一个线性变换，再施加另一个」的总效果。比如，描述先把平面逆时针旋转 $90^\circ$，再进行一次剪切，会发生什么。从开始到结束的总效果，仍然是另一个线性变换；它不同于单独的旋转或剪切。这个新的线性变换，通常叫做我们施加的两个变换的「复合」。

![旋转与剪切的复合](assets/matrix-multiplication/rotate_shear_composition.svg)

像任何线性变换一样，只要跟踪 $\hat{\imath}$ 和 $\hat{\jmath}$，就可以用它自己的矩阵来描述。

![记录复合后的基向量](assets/matrix-multiplication/rotate_shear_record.svg)

在这个例子里，$\hat{\imath}$ 经过两个变换后的最终落点是 $\begin{bmatrix}1\\1\end{bmatrix}$，把它作为矩阵的第一列；$\hat{\jmath}$ 最终落在 $\begin{bmatrix}-1\\0\end{bmatrix}$，把它作为第二列。这个新矩阵抓住了「先旋转、再剪切」的总效果，但把它表示成一个单一动作，而不是两个先后动作。

## 复合就是乘法

可以这样理解这个新矩阵。取某个向量，先让它经过旋转，再经过剪切；计算最终落点的「笨办法」，是先左乘旋转矩阵，再把结果左乘剪切矩阵。从数值上说，这就是「对一个给定向量先旋转再剪切」的含义。但无论你选哪个向量，这样得到的结果，都应该等于直接用我们找到的复合矩阵去乘该向量；因为这个新矩阵要表达的，正是「先旋转再剪切」的同一个总效果。

![先旋转再剪切的序列](assets/matrix-multiplication/rotate_shear_sequence.svg)

按照这里的写法，我觉得把新矩阵叫做原来两个矩阵的乘积是合理的，你不觉得吗？

$$
\underbrace{\begin{bmatrix}1&1\\0&1\end{bmatrix}}_{\text{剪切}}
\underbrace{\begin{bmatrix}0&-1\\1&0\end{bmatrix}}_{\text{旋转}}
=
\underbrace{\begin{bmatrix}1&-1\\1&0\end{bmatrix}}_{\text{复合}}
$$

稍后我们再一般地讨论如何计算这个乘积；但很容易迷失在数字的森林里。始终记住：像这样把两个矩阵相乘，几何意义就是依次施加两个变换。

有点别扭的是，这让我们从右往左读：先施加右边矩阵表示的变换，再施加左边矩阵表示的变换。这源于函数记号——我们把函数写在变量的左边，所以复合总是要从右往左读。这对希伯来语读者是好消息，对其余的人则是坏消息。

$$
f(g(x)) \qquad \text{从右往左读}
$$

### 计算新矩阵

再看一个例子。有两个矩阵 $M_1$ 和 $M_2$，它们执行不同的变换：

![两个矩阵](assets/matrix-multiplication/multiplication_matrices.svg)

先施加 $M_1$、再施加 $M_2$ 的总效果是一个新变换，我们来求它的矩阵。

![复合乘法](assets/matrix-multiplication/compound_multiply.svg)

不过，我们试着不依赖图像，只用矩阵里的数字来完成。

先确定 $\hat{\imath}$ 去了哪里。施加 $M_1$ 后，$\hat{\imath}$ 的新坐标由 $M_1$ 的第一列给出；要再看施加 $M_2$ 后的结果，就用 $M_2$ 的矩阵去乘 $M_1$ 的第一列。按上一章的方法算，得到向量 $\begin{bmatrix}2\\1\end{bmatrix}$。

$$
M_2(M_1(\hat{\imath}))
=
\begin{bmatrix}0&2\\1&0\end{bmatrix}
\begin{bmatrix}1&-2\\1&0\end{bmatrix}
\begin{bmatrix}1\\0\end{bmatrix}
=
\begin{bmatrix}2\\1\end{bmatrix}
$$

同样，我们可以用相同的办法，找出 $\hat{\jmath}$ 经过两个变换后去了哪里。

$$
M_2(M_1(\hat{\jmath}))
=
\begin{bmatrix}0&2\\1&0\end{bmatrix}
\begin{bmatrix}1&-2\\1&0\end{bmatrix}
\begin{bmatrix}0\\1\end{bmatrix}
=
\begin{bmatrix}0\\-2\end{bmatrix}
$$

**把这两个矩阵相乘：$\begin{bmatrix}0&2\\1&0\end{bmatrix}\begin{bmatrix}1&-2\\1&0\end{bmatrix}=?$**

- $\begin{bmatrix}0&2\\-2&1\end{bmatrix}$
- $\begin{bmatrix}2&0\\1&-2\end{bmatrix}$
- $\begin{bmatrix}-2&1\\0&2\end{bmatrix}$
- $\begin{bmatrix}1&-2\\2&0\end{bmatrix}$

### 一般形式

我们再把同样的过程走一遍，这次把矩阵元素写成变量，说明同样的推理对任意矩阵都成立。这会比较符号密集，也需要更多空间；但如果你以前按传统方式学过矩阵乘法，应该会觉得这样很痛快。

要跟踪 $\hat{\imath}$，先看右边矩阵的第一列，因为这是 $\hat{\imath}$ 最初落到的位置。用左边矩阵去乘这一列，就能知道中间版本的 $\hat{\imath}$ 在施加第二个变换后落到哪里。所以，乘积矩阵的第一列，永远等于左矩阵乘以右矩阵的第一列。

同样，$\hat{\jmath}$ 最初总是落在右边矩阵的第二列；用左矩阵乘这一列，就得到 $\hat{\jmath}$ 的最终位置，也就是乘积矩阵的第二列。

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
\begin{bmatrix}e&f\\g&h\end{bmatrix}
=
\begin{bmatrix}
ae+bg & af+bh\\
ce+dg & cf+dh
\end{bmatrix}
$$

常见的教法，是把这个公式连同某种记忆算法一起让你背下来。

**把这两个矩阵相乘：$\begin{bmatrix}-3&1\\2&5\end{bmatrix}\begin{bmatrix}5&3\\7&-3\end{bmatrix}=?$**

- $\begin{bmatrix}45&-9\\-8&-12\end{bmatrix}$
- $\begin{bmatrix}-12&-8\\-9&45\end{bmatrix}$
- $\begin{bmatrix}-9&45\\-12&-8\end{bmatrix}$
- $\begin{bmatrix}-8&-12\\45&-9\end{bmatrix}$

我真的相信，在背下那套流程之前，你应该养成一个习惯：先想清楚矩阵乘法到底代表什么——依次施加两个变换。相信我，这会给你一个概念框架，让矩阵乘法的各种性质更容易理解。

## 不可交换性

一个重要的问题：两个矩阵的先后顺序重要吗？

$$
M_1 M_2 \stackrel{?}{=} M_2 M_1
$$

用一个简单的例子来想，就像前面那个。取一个剪切——它固定 $\hat{\imath}$，把 $\hat{\jmath}$ 压向右边——再取一个 $90^\circ$ 旋转。

![交换旋转与剪切的顺序](assets/matrix-multiplication/rotate_shear_swap.svg)

总效果差别很大，所以顺序显然很重要！用变换的视角来想，这类事情你完全可以在脑中可视化，根本不需要做矩阵乘法！

我们也可以用数值计算说明矩阵乘法不满足交换律：

$$
\begin{bmatrix}1&0\\0&0\end{bmatrix}
\begin{bmatrix}0&1\\0&0\end{bmatrix}
=
\begin{bmatrix}0&1\\0&0\end{bmatrix},
\qquad
\begin{bmatrix}0&1\\0&0\end{bmatrix}
\begin{bmatrix}1&0\\0&0\end{bmatrix}
=
\begin{bmatrix}0&0\\0&0\end{bmatrix}
$$

不过我认为，用可视化的变换来展示不可交换性，要直观得多。

**这两个矩阵相乘时，$\begin{bmatrix}0&-1\\1&0\end{bmatrix}\begin{bmatrix}-2&0\\0&-2\end{bmatrix}\stackrel{?}{=}\begin{bmatrix}-2&0\\0&-2\end{bmatrix}\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ 成立吗？**

- 是的，这两个矩阵可交换
- 不，这两个矩阵不可交换

一个有趣的事实：如果一个矩阵把两个坐标轴按相同倍数缩放，它其实和**所有**矩阵都可交换！这是因为标量与矩阵的乘法是可交换的。给定矩阵 $M$ 和标量 $a$，有：

$$
aM=Ma
$$

把标量从缩放矩阵里「提出来」，就得到：

$$
\begin{bmatrix}a&0\\0&a\end{bmatrix}
= a
\begin{bmatrix}1&0\\0&1\end{bmatrix}
$$

得到的矩阵有一个特别的名字，叫做「单位矩阵」，记作 $I$。它表示什么都不做；基向量本来就是它的两列。什么都不做能与所有矩阵交换，这并不奇怪——毕竟在任何变换之前和之后，我们本来就在「什么都不做」！

既然单位矩阵总是可交换的，标量与矩阵的乘法也总是可交换的，那么缩放矩阵也总是可交换的：

$$
(aI)M=aMI=M(aI)
$$

## 结合律

我记得第一次学线性代数时，有一道作业题要求证明矩阵乘法满足结合律。意思是：有三个矩阵 $A$、$B$、$C$，把它们全部乘起来时，先算 $A$ 乘 $B$、再把结果乘 $C$，还是先算 $B$ 乘 $C$、再把结果左乘 $A$，结果应该一样。换句话说，括号放在哪里重要吗？

$$
(AB)C\stackrel{?}{=}A(BC)
$$

如果你像我当年那样用数字硬算，那会很可怕，而且毫无启发。但当你把矩阵乘法看成依次施加变换时，这条性质就变得显然了。你能看出为什么吗？

它说的是：先施加（$C$ 再 $B$），再施加 $A$，和先施加 $C$，再（$B$ 再 $A$），是一回事。我的意思是，根本没有什么可证的！你只是把三件事按同一个顺序依次施加而已！

这看起来像在作弊，但其实不是。这是一个货真价实的证明，证明矩阵乘法满足结合律。更棒的是，它还是对「为什么这条性质应该成立」的一个好解释。

---

**下一课：** [三维线性变换](https://www.3blue1brown.com/lessons/3d-transformations)

---

来源：[Matrix multiplication as composition | Chapter 4](https://www.3blue1brown.com/lessons/matrix-multiplication) · 2016 年 8 月 8 日 · 讲解 Grant Sanderson · 文字改编 River Way
