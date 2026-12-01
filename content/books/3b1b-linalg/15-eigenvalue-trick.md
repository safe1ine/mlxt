# 快速计算特征值的技巧

一种快速计算 2×2 矩阵特征值的方法。

*2021 年 5 月 7 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns · [观看视频](https://www.youtube.com/watch?v=e50Bj7jn9IQ)*

这一课面向已经知道特征值和特征向量是什么、并且想学一种快速计算 $2\times2$ 矩阵特征值方法的人。如果你不熟悉特征值，先看上一章的介绍。

如果你只想看技巧，可以跳过前面的铺垫；但最好还是自己重新发现它，所以先铺一点背景。

快速回顾：如果一个线性变换作用在某个向量上的效果，是把它缩放一个常数，我们就说这个向量是变换的特征向量，并把这个缩放倍数叫做对应的特征值，通常用字母 $\lambda$ 表示。

![快速回顾线性变换](assets/quick-eigen/introduction/QuickReviewLinearTransformation.light.svg)

把它写成方程并稍作整理，你会看到：如果数 $\lambda$ 是矩阵 $A$ 的特征值，那么矩阵 $(A-\lambda I)$ 必须把某个非零向量（也就是对应特征向量）送到零向量；这又意味着这个修改后的矩阵行列式必须为 $0$。

$$
\begin{aligned}
A\vec{\mathbf{v}}&=\lambda I\vec{\mathbf{v}}\\
A\vec{\mathbf{v}}-\lambda I\vec{\mathbf{v}}&=\vec{\mathbf{0}}\\
(A-\lambda I)\vec{\mathbf{v}}&=\vec{\mathbf{0}}\\
\det(A-\lambda I)&=0
\end{aligned}
$$

这段话有点绕，但再次说明，我们假设读者是在复习。

通常的计算方法，也是大多数学生学的方法，是从矩阵对角线减去变量 $\lambda$，解出行列式等于 $0$ 的时候。例如，求矩阵 $\left[\begin{array}{cc}3&1\\4&1\end{array}\right]$ 的特征值，会写成：

$$
\det\left(\begin{bmatrix}3-\lambda&1\\4&1-\lambda\end{bmatrix}\right)
=(3-\lambda)(1-\lambda)-(1)(4)=0
$$

这总要经过几步展开、化简，得到一个干净的二阶多项式，叫做矩阵的「特征多项式」。特征值就是这个多项式的根，所以还要套二次公式，通常又需要一两步化简。

$$
\begin{aligned}
\det\left(\begin{bmatrix}3-\lambda&1\\4&1-\lambda\end{bmatrix}\right)
&=(3-\lambda)(1-\lambda)-(1)(4)\\
&=(3-4\lambda+\lambda^2)-4\\
&=\lambda^2-4\lambda-1=0\\
\lambda_1,\lambda_2&=\frac{4\pm\sqrt{16+4}}{2}=2\pm\sqrt5
\end{aligned}
$$

这个过程不算太糟，但至少对 $2\times2$ 矩阵，有一种直接得多的方法。如果你想自己重新发现这个技巧，需要知道三个相关事实；每一个本身都值得知道，也能帮助解决其他问题。

1. 矩阵的迹（trace），也就是两个对角元素之和，等于两个特征值之和。

$$
\operatorname{tr}\left(\begin{bmatrix}a&b\\c&d\end{bmatrix}\right)=a+d=\lambda_1+\lambda_2
$$

换一种对我们的目的更有用的说法：两个特征值的平均值，等于两个对角元素的平均值。

$$
\frac12\operatorname{tr}\left(\begin{bmatrix}a&b\\c&d\end{bmatrix}\right)
=\frac{a+d}{2}
=\frac{\lambda_1+\lambda_2}{2}
$$

2. 矩阵的行列式，也就是通常的 $ad-bc$ 公式，等于两个特征值的乘积。

$$
\det\left(\begin{bmatrix}a&b\\c&d\end{bmatrix}\right)=ad-bc=\lambda_1\lambda_2
$$

如果你理解「特征值描述算子在某个方向上拉伸空间的程度，而行列式描述算子缩放面积（或体积）的程度」，这就说得通了。

3. （马上讲到……）

在讲第三个事实之前，注意前两个值几乎可以直接从矩阵里读出来。以矩阵 $\left[\begin{array}{cc}8&4\\2&6\end{array}\right]$ 为例。马上就能知道，特征值的平均值等于 $8$ 和 $6$ 的平均值，也就是 $7$。

$$
m=\frac{\lambda_1+\lambda_2}{2}=7
$$

同样，大多数线性代数学生都练熟了求行列式；这里 $8\cdot6-4\cdot2=48-8$，所以两个特征值的乘积是 $40$。

$$
p=\lambda_1\lambda_2=40
$$

花点时间看看如何推出第三个相关事实：已知两个数的平均值和乘积，如何恢复这两个数。

看这个例子。两个值均匀地分布在 $7$ 两边，所以形如 $7\pm d$；把 $d$ 叫做距离。

![平均值与乘积的设置](assets/quick-eigen/introduction/MeanProductSetup.light.svg)

还知道这两个数的乘积是 $40$。

$$
40=(7+d)(7-d)
$$

要求 $d$，注意这个乘积可以漂亮地展开成平方差，从而干净地解出 $d$：

$$
\begin{aligned}
40&=(7+d)(7-d)\\
40&=7^2-d^2\\
d^2&=7^2-40\\
d^2&=9\\
d&=3
\end{aligned}
$$

换句话说，这个具体例子的两个值是 $4$ 和 $10$。

![具体例子的两个值](assets/quick-eigen/introduction/MeanProductSpecific.light.svg)

但我们的目标是快速技巧，你不想每次都这样推一遍，所以把刚才做的总结成一般公式。

对任意平均值 $m$ 和乘积 $p$，距离的平方总是 $m^2-p$。这给出第三个关键事实：当两个数有平均值 $m$ 和乘积 $p$ 时，可以写成

$$
m\pm\sqrt{m^2-p}.
$$

![平均值—乘积公式](assets/quick-eigen/introduction/MeanProductFormula.light.svg)

如果忘了，现场重新推也很快；它本质上只是平方差公式的改写。尽管如此，这个事实仍值得记住。事实上，Acapella Science 的 Tim 还为我们写了一段小广告歌，让它更好记。

## 例子

以矩阵 $\left[\begin{array}{cc}3&1\\4&1\end{array}\right]$ 为例，看看它怎么用。先在脑中想这个公式。

![想着公式](assets/quick-eigen/examples/ThinkingOfTheFormula.light.svg)

写下来时，边写边填入 $m$ 和 $p$。这里特征值的平均值等于 $3$ 和 $1$ 的平均值，也就是 $2$，所以先写：

$$
\lambda_1,\lambda_2=2\pm\sqrt{2^2-\dots}
$$

特征值的乘积是行列式；这里 $3\cdot1-1\cdot4=-1$，把它填进去。

$$
\lambda_1,\lambda_2=2\pm\sqrt{2^2-(-1)}
$$

所以特征值是 $2\pm\sqrt5$。你可能注意到，这就是开头用的矩阵；但和特征多项式路线相比，这样直接多了。

![更直接的方法](assets/quick-eigen/examples/MoreDirect.light.svg)

再试一个矩阵 $\left[\begin{array}{cc}2&7\\1&8\end{array}\right]$。这次特征值的平均值等于 $2$ 和 $8$ 的平均值，也就是 $5$。同样先写公式，用 $5$ 代替 $m$：

$$
\lambda_1,\lambda_2=5\pm\sqrt{5^2-\dots}
$$

行列式是 $2\cdot8-7\cdot1=9$。所以这个例子里，特征值是 $5\pm\sqrt{16}$，也就是 $9$ 和 $1$。

$$
\lambda_1,\lambda_2=5\pm\sqrt{5^2-9}=9,1
$$

看到我们的意思了吧？你几乎可以盯着矩阵，直接把特征值写下来；通常最后只需要一点点化简。

**矩阵 $\left[\begin{array}{cc}2&3\\2&4\end{array}\right]$ 的特征值是什么？**

- $3\pm\sqrt{11}$
- $3\pm\sqrt{7}$
- $3\pm\sqrt{2}$
- $3\pm\sqrt{10}$

当你需要从小例子里快速读出特征值、又不想被计算拖住而偏离主线时，这个技巧特别有用。

再练一个：量子力学中常见的一组矩阵，叫做泡利自旋矩阵。

![泡利自旋矩阵](assets/quick-eigen/examples/PauliSpinMatrices.light.svg)

如果你懂量子力学，就会知道这些矩阵的特征值对它们描述的物理非常重要；如果不懂，就把它当成一个窥视「这些计算如何真正应用于现实」的小窗口。

这三种情况下，对角线的平均值都是 $0$，所以特征值的平均值都是 $0$，公式变得特别简单。

![泡利矩阵的平均值](assets/quick-eigen/examples/PauliSpinMatricesMean.light.svg)

特征值的乘积（行列式）呢？第一个是 $0-1=-1$。第二个看起来也是 $0-1$，不过由于复数，需要多看一会儿。最后一个看起来是 $-1-0$。所以三种情况下，特征值都是 $\pm1$。

![泡利矩阵的特征值](assets/quick-eigen/examples/PauliSpinMatricesEigenvalues.light.svg)

不过在这个例子里，甚至不需要公式：两个数围绕 $0$ 等距分布，乘积为 $-1$，很容易看出是 $\pm1$。

如果你好奇：在量子力学中，这些矩阵对应你对粒子在 $x$、$y$ 或 $z$ 方向自旋的观测；特征值为 $\pm1$，对应「你观测到的自旋值要么完全朝一个方向、要么完全朝另一个方向」，而不是在两者之间连续变化。

你可能会问：这到底怎么运作？为什么用带复数的 $2\times2$ 矩阵描述三维中的自旋？这些都是好问题，只是超出了这里的范围。

说来有趣，这一节本来想展示「$2\times2$ 矩阵不只是玩具或作业题，而是真正出现在实践中」的例子，量子力学很适合。但这个例子有点拆自己的台：对这些特定矩阵，用传统的特征多项式方法其实一样快，甚至可能更快。

对第一个矩阵，相关的行列式直接给出特征多项式 $\lambda^2-1$，根显然是 $\pm1$。第二个矩阵同理。最后一个根本不用算，它已经是对角矩阵，对角元素就是特征值！

![泡利矩阵的特征多项式](assets/quick-eigen/examples/PauliSpinMatricesCharacteristicPolynomial.light.svg)

不过这个例子并没有完全失去意义：真正能感受到加速的，是更一般的情形——取这些矩阵的线性组合，再求特征值。

![泡利矩阵的一般情形](assets/quick-eigen/examples/PauliSpinMatricesGeneralCase.light.svg)

可以写成 $a$ 乘第一个，加 $b$ 乘第二个，加 $c$ 乘第三个。在物理中，这描述沿向量 $\left[\begin{array}{c}a\\b\\c\end{array}\right]$ 方向的自旋观测。

![一般方向](assets/quick-eigen/examples/PauliSpinMatricesGeneralDirection.light.svg)

更具体地说，假设这个向量是归一化的，即 $a^2+b^2+c^2=1$。看这个新矩阵，马上能看出特征值的平均值仍然是 $0$；你可以暂停一下，确认特征值乘积仍然是 $-1$，并由此推出特征值是什么。

![暂停确认](assets/quick-eigen/examples/PauliSpinMatricesGeneralDirectionPauseAndConfirm.light.svg)

相比之下，特征多项式方法现在在脑中算起来就麻烦多了。

![一般情形的特征多项式](assets/quick-eigen/examples/PauliSpinMatricesGeneralCaseCharacteristicPolynomial.light.svg)

## 与二次公式的关系

说清楚：使用「平均值—乘积」公式，和求特征多项式的根是一回事，必然如此。事实上，这个公式是理解一般二次方程求解的一个好方式，频道的一些观众可能认得。

![二次方程例子](assets/quick-eigen/relation-to-quadratic-formula/QuadraticExample.light.svg)

如果已知二次方程的系数、要求根，可以把它想成一个谜题：知道两个数的和与积，要恢复这两个数。

![带方程的二次例子](assets/quick-eigen/relation-to-quadratic-formula/QuadraticExampleWithEquations.light.svg)

具体来说，如果多项式归一化到首项系数为 $1$，那么根的平均值是线性系数的 $-\frac12$ 倍（屏幕上的例子是 $5$），根的乘积更简单，就是常数项。然后套用平均值—乘积公式求根。

![套用平均值—乘积公式](assets/quick-eigen/relation-to-quadratic-formula/ApplyMeanProductFormula.light.svg)

你可以把「平均值—乘积」公式看成传统二次公式的一种更轻量的改写。但真正的优势在于，这些项更有意义。

这个特征值技巧的关键在于：因为可以直接从矩阵读出平均值和乘积，你就能直接写出根，而不必想特征多项式长什么样。要做到这一点，我们需要一个「各项带有含义」的二次公式版本。

![跳过特征多项式](assets/quick-eigen/relation-to-quadratic-formula/SkipCharacteristicPolynomial.light.svg)

**矩阵 $\left[\begin{array}{cc}3&1\\5&7\end{array}\right]$ 的特征值是什么？**

- $5$
- $3$ 和 $7$
- $2$ 和 $8$
- $4$ 和 $6$

**矩阵 $\left[\begin{array}{cc}8&4\\2&6\end{array}\right]$ 的特征值是什么？**

- $7$
- $6$ 和 $8$
- $3$ 和 $11$
- $4$ 和 $10$

## 最后

希望这不仅仅是一个要多背的东西，而是这个框架能强化其他值得知道的事实，比如迹和行列式与特征值的关系。顺便说，如果你想证明这些事实，可以展开一般矩阵的特征多项式，仔细想想每个系数的含义。

![想想这些系数](assets/quick-eigen/last-thoughts/ThinkAboutTheseCoefficients.light.svg)

非常感谢 Tim，让「平均值—乘积」公式至少能在我们脑中停留几个月。

如果你不知道他的频道，一定要去看看。尤其是《The Molecular Shape of You》，堪称互联网上最伟大的作品之一。

---

**下一课：** [致谢](https://www.3blue1brown.com/lessons/quick-eigen/#thanks)

---

来源：[A quick trick for computing eigenvalues | Chapter 15](https://www.3blue1brown.com/lessons/quick-eigen) · 2021 年 5 月 7 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns
