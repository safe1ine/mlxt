# 矩阵乘法作为复合变换

如何把矩阵乘法看成依次施加两个线性变换。

“我的经验是，把矩阵扔掉，涉及矩阵的证明可以缩短 50%。”

—— Emil Artin

## 回顾

上一课说明：线性变换就是输入输出都是向量的函数。但更方便的看法是：线性变换移动空间，同时保持网格线平行等距。

![原站插图](assets/matrix-multiplication/read-001.jpg)

变换完全由基向量落点决定，这些落点构成矩阵的列。任意向量变换后的落点，用“矩阵—向量乘法”计算。二维矩阵和向量的计算如下。

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
x\begin{bmatrix}a\\c\end{bmatrix}
+y\begin{bmatrix}b\\d\end{bmatrix}
=
\begin{bmatrix}ax+by\\cx+dy\end{bmatrix}
$$

## 变换的复合

常常想描述“先施加一个线性变换，再施加另一个”的效果。例如先逆时针旋转 90 度，再剪切。整个效果仍是线性变换，且不同于旋转和剪切本身。这个新变换叫两个变换的“复合”。

![原站插图](assets/matrix-multiplication/read-002.svg)

像任何线性变换一样，它也有自己的矩阵；跟踪 $\hat i,\hat j$ 即可。

![原站插图](assets/matrix-multiplication/read-003.svg)

例子里，$\hat i$ 经过两次变换最终落在：

$$
\begin{bmatrix}1\\1\end{bmatrix}
$$

所以这是矩阵第一列。$\hat j$ 最终落在：

$$
\begin{bmatrix}-1\\0\end{bmatrix}
$$

所以这是第二列。新矩阵捕获“先旋转再剪切”的整体效果，但作为单个动作，而不是两个连续动作。

## 复合就是乘法

理解新矩阵的一种方式：取一个向量，先经过旋转，再经过剪切。长算法是先左乘旋转矩阵，再把结果左乘剪切矩阵。数值上，这就是“对给定向量先旋转再剪切”的含义。但无论选什么向量，结果都应等于直接左乘新复合矩阵，因为新矩阵要捕获同样的整体效果。

![原站插图](assets/matrix-multiplication/read-004.svg)

从写法看，把这个新矩阵叫两个原矩阵的“乘积”很合理，对吧？

$$
\underbrace{\begin{bmatrix}1&1\\0&1\end{bmatrix}}_{\text{剪切}}
\underbrace{\begin{bmatrix}0&-1\\1&0\end{bmatrix}}_{\text{旋转}}
=
\underbrace{\begin{bmatrix}1&-1\\1&0\end{bmatrix}}_{\text{复合}}
$$

稍后讲一般计算，但别迷失在数字森林里。始终记住：两个矩阵相乘的几何意义，是依次施加两个变换。

有点怪的是，这让我们从右往左读：先施加右边矩阵表示的变换，再施加左边矩阵表示的变换。这来自函数记号——函数写在变量左边，所以复合总要从右往左读。对希伯来语读者是好消息，对其余人不是。

$$
\begin{aligned}
&\qquad f(g(x)) \\
&\underleftarrow{\text{从右往左读}} \\
&\underbrace{\begin{bmatrix}1&1\\0&1\end{bmatrix}}_{\text{剪切}}
\underbrace{\begin{bmatrix}0&-1\\1&0\end{bmatrix}}_{\text{旋转}}
=
\underbrace{\begin{bmatrix}1&-1\\1&0\end{bmatrix}}_{\text{复合}}
\end{aligned}
$$

### 计算新矩阵

另一个例子。两个矩阵 $M_1,M_2$ 做不同变换。

![原站插图](assets/matrix-multiplication/read-005.svg)

先施加 $M_1$，再施加 $M_2$，得到新变换；求它的矩阵。

![原站插图](assets/matrix-multiplication/read-006.svg)

试试不用图像，只用矩阵里的数值。

先确定 $\hat i$ 去哪。施加 $M_1$ 后，$\hat i$ 的新坐标是 $M_1$ 的第一列。要看去 $M_2$ 后怎样，用 $M_2$ 乘 $M_1$ 的第一列。按上一章方法算：

$$
\begin{aligned}
M_2(M_1(\hat i))
&=
\begin{bmatrix}0&2\\1&0\end{bmatrix}
\begin{bmatrix}1&-2\\1&0\end{bmatrix}
\begin{bmatrix}1\\0\end{bmatrix} \\
&=
1\begin{bmatrix}0\\1\end{bmatrix}
+1\begin{bmatrix}2\\0\end{bmatrix} \\
&=
\begin{bmatrix}2\\1\end{bmatrix}
\end{aligned}
$$

同样，可以求 $\hat j$ 经过两次变换后的落点：

$$
\begin{aligned}
M_2(M_1(\hat j))
&=
\begin{bmatrix}0&2\\1&0\end{bmatrix}
\begin{bmatrix}1&-2\\1&0\end{bmatrix}
\begin{bmatrix}0\\1\end{bmatrix} \\
&=
-2\begin{bmatrix}0\\1\end{bmatrix}
+0\begin{bmatrix}2\\0\end{bmatrix} \\
&=
\begin{bmatrix}0\\-2\end{bmatrix}
\end{aligned}
$$

所以两矩阵的乘积是：

$$
\begin{bmatrix}0&2\\1&0\end{bmatrix}
\begin{bmatrix}1&-2\\1&0\end{bmatrix}
=
\begin{bmatrix}2&0\\1&-2\end{bmatrix}
$$

### 一般形式

再用变量走一遍同样过程，说明推理对任意矩阵都成立。符号更多、占空间更大，但对以前按传统方式学矩阵乘法的人应该很满足。

$$
\underbrace{\begin{bmatrix}a&b\\c&d\end{bmatrix}}_{M_2}
\underbrace{\begin{bmatrix}e&f\\g&h\end{bmatrix}}_{M_1}
=
\underbrace{\begin{bmatrix}?&?\\?&?\end{bmatrix}}_{M_2M_1}
$$

跟踪 $\hat i$：先看右边矩阵的第一列，这是 $\hat i$ 最初落点。用左边矩阵乘这个列，就是 $\hat i$ 的中间版本经过第二个变换后的落点。所以乘积矩阵的第一列，总等于左矩阵乘右矩阵的第一列。

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
\begin{bmatrix}e\\g\end{bmatrix}
=
e\begin{bmatrix}a\\c\end{bmatrix}
+g\begin{bmatrix}b\\d\end{bmatrix}
=
\begin{bmatrix}ae+bg\\ce+dg\end{bmatrix}
$$

同样，$\hat j$ 最初落在右矩阵第二列；左矩阵乘这个第二列，得到 $\hat j$ 的最终位置，也就是乘积矩阵第二列。

$$
\begin{bmatrix}a&b\\c&d\end{bmatrix}
\begin{bmatrix}f\\h\end{bmatrix}
=
f\begin{bmatrix}a\\c\end{bmatrix}
+h\begin{bmatrix}b\\d\end{bmatrix}
=
\begin{bmatrix}af+bh\\cf+dh\end{bmatrix}
$$

$$
\underbrace{\begin{bmatrix}a&b\\c&d\end{bmatrix}}_{M_2}
\underbrace{\begin{bmatrix}e&f\\g&h\end{bmatrix}}_{M_1}
=
\underbrace{\begin{bmatrix}ae+bg&af+bh\\ce+dg&cf+dh\end{bmatrix}}_{M_2M_1}
$$

传统教学常把这个公式当作要背的东西，再配一套算法。

我真觉得，在背算法之前，应先养成习惯：矩阵乘法真正表示的是“依次施加变换”。相信我，这会给你概念框架，让矩阵乘法的性质更容易理解。

## 不可交换

重要问题：两个矩阵的顺序重要吗？

$$
M_1M_2\stackrel{?}{=}M_2M_1
$$

像之前那个简单例子：取一个剪切（固定 $\hat i$，把 $\hat j$ 向右压）和一个 90 度旋转。

![原站插图](assets/matrix-multiplication/read-007.svg)

整体效果非常不同，所以顺序显然重要！用变换思考，你可以在脑中可视化，不必做矩阵乘法。

也可以用数值计算说明矩阵乘法不满足交换律。例如下面两个矩阵：

$$
\begin{bmatrix}1&0\\0&0\end{bmatrix}
\begin{bmatrix}0&1\\0&0\end{bmatrix}
=
\begin{bmatrix}0&1\\0&0\end{bmatrix}
$$

交换顺序后：

$$
\begin{bmatrix}0&1\\0&0\end{bmatrix}
\begin{bmatrix}1&0\\0&0\end{bmatrix}
=
\begin{bmatrix}0&0\\0&0\end{bmatrix}
$$

两者并不相等：

$$
\begin{bmatrix}0&1\\0&0\end{bmatrix}
\neq
\begin{bmatrix}0&0\\0&0\end{bmatrix}
$$

但用视觉变换展示不可交换性，直观得多。

不过也有例外：$\begin{bmatrix}0&-1\\1&0\end{bmatrix}$ 和 $\begin{bmatrix}-2&0\\0&-2\end{bmatrix}$ 这两个矩阵就是可交换的，按任一顺序相乘，结果都相同。

一个有趣事实：把两个轴按相同倍数缩放的矩阵，与所有矩阵都可交换！因为标量—矩阵乘法可交换。给定矩阵 $M$ 和标量 $a$：

$$
aM=Ma
$$

从缩放矩阵中“提出”标量，得到：

$$
\begin{bmatrix}a&0\\0&a\end{bmatrix}
=
a\begin{bmatrix}1&0\\0&1\end{bmatrix}
$$

其中 $\begin{bmatrix}1&0\\0&1\end{bmatrix}$ 有特殊名字：“单位矩阵”，记作 $I$。它表示“什么都不做”；基向量本来就是矩阵的列。因此 $\begin{bmatrix}a&0\\0&a\end{bmatrix}=aI$，缩放矩阵就是单位矩阵的标量倍。什么都不做与所有矩阵可交换，不奇怪——每次变换前后本来都在“什么都不做”。

因为单位矩阵总可交换，标量乘法也总可交换，所以缩放矩阵总可交换。

$$
(aI)M=aMI=M(aI)
$$

## 结合律

记得初学线代时，作业要求证明矩阵乘法结合律：三个矩阵 $A,B,C$ 相乘，先算 $A$ 乘 $B$ 再乘 $C$，还是先算 $B$ 乘 $C$ 再左乘 $A$，结果一样。换句话说，括号放哪里重要吗？

$$
(AB)C\stackrel{?}{=}A(BC)
$$

如果数值硬算，像我当年那样，非常可怕，也毫无启发。但把矩阵乘法看成依次施加变换，这个性质就显然了。你能看出为什么吗？

它说的是：先施加（$C$ 再 $B$），再施加 $A$，等于施加 $C$，（再 $B$ 再 $A$）。没什么可证的！你只是按同样顺序依次施加三个东西。

这看似作弊，其实不是。这是矩阵乘法结合律的诚实证明；更好的是，它解释了为什么这个性质成立。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Matrix multiplication as composition](https://www.3blue1brown.com/lessons/matrix-multiplication) · 3Blue1Brown · 中文翻译。

