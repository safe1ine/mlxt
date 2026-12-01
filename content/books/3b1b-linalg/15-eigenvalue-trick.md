# 快速计算特征值的技巧

快速计算 2×2 矩阵特征值的方法。

本课面向已经知道特征值/特征向量、并想学 $2\times2$ 矩阵快速算法的人。不熟特征值，先看上一章。

想直接看技巧可以跳过；但最好让你自己重新发现，所以先铺垫。

快速回顾：如果线性变换对某向量的效果是把它缩放某个常数，这个向量叫变换的特征向量，缩放因子叫对应特征值，常用 $\lambda$ 表示。

![原站插图](assets/quick-eigen/read-001.svg)

写成方程并整理：如果 $\lambda$ 是 $A$ 的特征值，那么矩阵 $(A-\lambda I)$ 必须把某个非零向量（特征向量）送到零向量；因此这个调整后矩阵的行列式必须为 0。

$$
\begin{aligned}
A\vec{\mathbf v}&=\lambda I\vec{\mathbf v}\\
A\vec{\mathbf v}-\lambda I\vec{\mathbf v}&=\vec{\mathbf 0}\\
(A-\lambda I)\vec{\mathbf v}&=\vec{\mathbf 0}\\
\det(A-\lambda I)&=0
\end{aligned}
$$

有点绕，但假设读者已复习过。

常规计算方法：从矩阵对角线减去变量 $\lambda$，解行列式为 0。例如矩阵：

$$
\begin{bmatrix}3&1\\4&1\end{bmatrix}
$$

计算过程：

$$
\det\begin{bmatrix}3-\lambda&1\\4&1-\lambda\end{bmatrix}=(3-\lambda)(1-\lambda)-(1)(4)=0
$$

这总要展开、化简，得到“特征多项式”二次式；特征值是它的根，再用二次公式，通常还要再化简一两步。

$$
\begin{aligned}
\det\begin{bmatrix}3-\lambda&1\\4&1-\lambda\end{bmatrix}
&=(3-\lambda)(1-\lambda)-(1)(4)\\
&=(3-4\lambda+\lambda^2)-4\\
&=\lambda^2-4\lambda-1=0\\
\lambda_1,\lambda_2&=\frac{4\pm\sqrt{4^2-4(1)(-1)}}{2}=2\pm\sqrt5
\end{aligned}
$$

这过程不算糟，但对 $2\times2$ 矩阵有更直接的方法。想重新发现技巧，需要三个相关事实，每个本身都值得知道，也能帮助其他问题求解。

矩阵的“迹”是对角线元素之和，等于特征值之和。

$$
\operatorname{tr}\begin{bmatrix}a&b\\c&d\end{bmatrix}=a+d=\lambda_1+\lambda_2
$$

换句话说，特征值的平均数，等于对角线元素的平均数。

$$
\frac12\operatorname{tr}\begin{bmatrix}a&b\\c&d\end{bmatrix}=\frac{a+d}{2}=\frac{\lambda_1+\lambda_2}{2}
$$

矩阵的行列式（$ad-bc$）等于特征值之积。

$$
\det\begin{bmatrix}a&b\\c&d\end{bmatrix}=ad-bc=\lambda_1\lambda_2
$$

如果理解“特征值描述算子在某方向拉伸多少”“行列式描述算子缩放面积/体积多少”，这应说得通。

（这个我们之后会讲到……）

第三事实之前，注意前两个值可以直接从矩阵读出。例如：

$$
\begin{bmatrix}8&4\\2&6\end{bmatrix}
$$

特征值平均等于 8 和 6 的平均，即 7。

$$
m=\frac{\lambda_1+\lambda_2}{2}=7
$$

行列式是 $8\cdot6-4\cdot2=48-8=40$，所以特征值之积为 40。

$$
p=\lambda_1\lambda_2=40
$$

花点时间推导第三事实：知道两个数的平均和乘积，怎样恢复这两个数？

看例子。两个值围绕 7 等距，所以形如 $7\pm d$，$d$ 是距离。

![原站插图](assets/quick-eigen/read-002.svg)

它们的乘积是 40。

$$
40=(7+d)(7-d)
$$

求 $d$：乘积展开为平方差：

$$
\begin{aligned}
40&=(7+d)(7-d)\\
40&=7^2-d^2\\
d^2&=7^2-40\\
d^2&=9\\
d&=3
\end{aligned}
$$

两个值是 4 和 10。

![原站插图](assets/quick-eigen/read-003.svg)

但目标是一个快速技巧，不想每次重推。把过程写成一般公式。

对任意平均 $m$、乘积 $p$，距离平方是 $m^2-p$。第三事实：两个数可写成：

$$
m\pm\sqrt{m^2-p}
$$

![原站插图](assets/quick-eigen/read-004.svg)

忘了可以现场快速重推，它本质是平方差公式的改写；但仍值得记住。Acapella Science 的 Tim 还写了小曲帮助记忆。

## 例子

用矩阵：

$$
\begin{bmatrix}3&1\\4&1\end{bmatrix}
$$

先想公式，在脑中陈述。

![原站插图](assets/quick-eigen/read-005.svg)

写下时填入 $m,p$。特征值平均等于 3 和 1 的平均，即 2，所以先写：

$$
\lambda_1,\lambda_2=2\pm\sqrt{2^2-\dots}
$$

特征值乘积是行列式：

$$
3\cdot1-1\cdot4=-1
$$

填入：

$$
\lambda_1,\lambda_2=2\pm\sqrt{2^2-(-1)}=2\pm\sqrt5
$$

所以特征值是 $2\pm\sqrt5$。这就是开头矩阵，但比特征多项式路线直接得多。

![原站插图](assets/quick-eigen/read-006.svg)

再试：

$$
\begin{bmatrix}2&7\\1&8\end{bmatrix}
$$

特征值平均等于 2 和 8 的平均，即 5，所以写：

$$
\lambda_1,\lambda_2=5\pm\sqrt{5^2-\dots}
$$

行列式：

$$
2\cdot8-7\cdot1=16-7=9
$$

所以：

$$
\lambda_1,\lambda_2=5\pm\sqrt{5^2-9}=5\pm4
$$

特征值是 9 和 1。

看到了吗？基本可以盯着矩阵直接写出特征值，最后只需极少量化简。

**第 1 题：** 矩阵 $\begin{bmatrix}2&3\\2&4\end{bmatrix}$ 的特征值是什么？

- $3\pm\sqrt{11}$
- $3\pm\sqrt7$
- $3\pm\sqrt2$
- $3\pm\sqrt{10}$

**答案：** $3\pm\sqrt7$（第二项）。对角线平均是 $3$，行列式是 $2\cdot4-3\cdot2=2$，所以特征值为 $3\pm\sqrt{9-2}=3\pm\sqrt7$。

这个技巧在从小例子读特征值、又不想被计算打断思路时特别有用。[^1]

再练：量子力学常见的 Pauli 自旋矩阵。

![原站插图](assets/quick-eigen/read-007.svg)

懂量子力学就知道，这些矩阵的特征值与所描述物理高度相关；不懂也可瞥见这些计算如何用于真实应用。

三个矩阵对角线平均都是 0，所以特征值平均都是 0，公式特别简单。

![原站插图](assets/quick-eigen/read-008.svg)

特征值乘积（行列式）呢？第一个是 $0-1=-1$；第二个也像 $0-1$，只因复数要多看一会；最后一个是 $-1-0$。三个矩阵特征值都是 $\pm1$。

![原站插图](assets/quick-eigen/read-009.svg)

这个例子里甚至不需要公式，就能找到围绕 0 等距、乘积为 $-1$ 的两个数。

量子力学中，这些矩阵对应沿 $x,y,z$ 方向观察粒子自旋；特征值为 $\pm1$，对应观测到的自旋完全沿一个方向或相反方向，而不是在两者之间连续取值。

你可能问：这到底怎样工作？为什么用复数 $2\times2$ 矩阵描述三维自旋？问题合理，但超出本课范围。

有趣的是，本节本应展示 $2\times2$ 矩阵不只是玩具/作业，而是真实应用；量子力学很好。但这个例子有点削弱论点：对这些特定矩阵，传统特征多项式法几乎一样快，甚至更快。

对第一个矩阵，相应的行列式 $\det(A-\lambda I)$ 直接给出特征多项式 $\lambda^2-1$，根显然 $\pm1$；第二个同理；最后一个本来就是对角矩阵，对角线元素就是特征值！

![原站插图](assets/quick-eigen/read-010.svg)

不过，例子并非完全无用：真正能感到加速的是一般情况——取这些矩阵的线性组合，再算特征值。

![原站插图](assets/quick-eigen/read-011.svg)

写成 $a$ 乘第一，加 $b$ 乘第二，加 $c$ 乘第三。物理上描述沿向量：

$$
\begin{bmatrix}a\\b\\c\end{bmatrix}
$$

方向观察自旋。

![原站插图](assets/quick-eigen/read-012.svg)

更具体地，假设向量归一化：

$$
a^2+b^2+c^2=1
$$

看这个新矩阵，立刻能看出特征值平均仍是 0；你可以停一下确认特征值乘积仍是 $-1$，从而推出特征值。

![原站插图](assets/quick-eigen/read-013.svg)

而特征多项式法在这里反而更麻烦，难以心算。

![原站插图](assets/quick-eigen/read-014.svg)

## 与二次公式的关系

说明：用平均—乘积公式，和求特征多项式根是同一件事；必然如此。实际上，这个公式也是理解一般二次方程的好方式，有些观众可能认得。

![原站插图](assets/quick-eigen/read-015.svg)

给定二次式系数求根，可以看成一个谜题：知道两个值之和、之积，恢复原值。

![原站插图](assets/quick-eigen/read-016.svg)

具体地，如果多项式首项系数为 1，根的平均是线性系数乘以 $-1/2$（屏幕上例子是 5），根的乘积就是常数项。然后用平均—乘积公式求根。

![原站插图](assets/quick-eigen/read-017.svg)

可以把平均—乘积公式看成传统二次公式的轻量改写；真正优点是各项更有意义。

特征值技巧的关键是：平均和乘积可直接从矩阵读出，于是能直接写根，不必想特征多项式长什么样。但要做到这一点，需要二次公式的一个“各项有意义”的版本。

![原站插图](assets/quick-eigen/read-018.svg)

**第 2 题：** 矩阵 $\begin{bmatrix}3&1\\5&7\end{bmatrix}$ 的特征值是什么？

- $5$
- $3$ 和 $7$
- $2$ 和 $8$
- $4$ 和 $6$

**答案：** $2$ 和 $8$（第三项）。对角线平均是 $5$，行列式是 $3\cdot7-1\cdot5=16$，所以特征值为 $5\pm\sqrt{25-16}=5\pm3$，即 $2$ 和 $8$。

**第 3 题：** 矩阵 $\begin{bmatrix}8&4\\2&6\end{bmatrix}$ 的特征值是什么？

- $7$
- $6$ 和 $8$
- $3$ 和 $11$
- $4$ 和 $10$

**答案：** $4$ 和 $10$（第四项）。对角线平均是 $7$，行列式是 $8\cdot6-4\cdot2=40$，所以特征值为 $7\pm\sqrt{49-40}=7\pm3$，即 $4$ 和 $10$。

## 最后想法

希望它不只是多一个要背的东西，而是强化其他值得知道的事实：迹、行列式与特征值的关系。想证明这些事实，可以展开一般矩阵的特征多项式，认真思考每个系数的含义。

![原站插图](assets/quick-eigen/read-019.svg)

非常感谢 Tim，让平均—乘积公式至少能在我们脑中停留几个月。

不知道他的频道可以去看；尤其《The Molecular Shape of You》是互联网上最棒的东西之一。

## 致谢

感谢支持本课制作的赞助者。

[^1]: 例如，制作视频 [How (and why) to raise e to the power of a matrix](https://www.youtube.com/watch?v=O85OWBJ2ayo) 时用过这个技巧。

---

来源：[A quick trick for computing eigenvalues](https://www.3blue1brown.com/lessons/quick-eigen) · 3Blue1Brown · 中文翻译。
