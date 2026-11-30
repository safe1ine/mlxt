# 泰勒级数

很多函数很难直接计算，但在某一点附近，可以用多项式无限逼近。泰勒级数告诉我们：怎样用函数在该点的各阶导数，构造出这个多项式。

*2017 年 5 月 7 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 用多项式逼近 cos

考虑 $\cos x$ 在 $x=0$ 附近。我们知道

$$
\cos0=1,\qquad \cos'(0)=0,\qquad \cos''(0)=-1.
$$

如果用一个二次多项式

$$
P(x)=a_0+a_1x+a_2x^2
$$

去逼近，要求它在 $0$ 处的值、一阶导、二阶导都与 $\cos x$ 相同，就能定出系数：

$$
a_0=1,\qquad a_1=0,\qquad a_2=-\frac12.
$$

于是

$$
\cos x\approx1-\frac{x^2}{2}.
$$

![cos 与二次逼近](assets/taylor-series/cosine-and-second-order-approximation.svg)

## 更高阶的逼近

二次逼近在 $0$ 附近很好，但离得越远误差越大。加入更高次项，可以匹配更高阶导数：

$$
\cos x\approx1-\frac{x^2}{2!}+\frac{x^4}{4!}-\frac{x^6}{6!}+\cdots
$$

![逐阶逼近 cos](assets/taylor-series/cosine-approximation-4.svg)

每加一项，多项式在 $0$ 处的某阶导数就与 $\cos$ 一致，因此局部拟合更精确。

## 一般公式

对在 $x=a$ 处足够光滑的函数 $f$，泰勒级数为

$$
f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}(x-a)^n.
$$

在 $a=0$ 时，称为麦克劳林级数：

$$
f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(0)}{n!}x^n.
$$

系数中的 $n!$ 来自「求 $n$ 次导后，$x^n$ 变成 $n!$」这一事实。

![系数与导数的关系](assets/taylor-series/approximation-coeffecients-and-derivatives.svg)

## 在其他点展开

不一定非要在 $0$ 附近展开。在 $x=\pi$ 附近，可以用 $(x-\pi)$ 的幂来逼近 $\cos x$：

$$
\cos x=-1+\frac{(x-\pi)^2}{2!}-\frac{(x-\pi)^4}{4!}+\cdots
$$

![在 π 附近展开](assets/taylor-series/cosine-approximation-at-pi-general.svg)

## 收敛与局限

泰勒级数不一定在整个实数轴上收敛。对 $\ln x$ 在 $x=1$ 附近展开：

$$
\ln x=(x-1)-\frac{(x-1)^2}{2}+\frac{(x-1)^3}{3}-\cdots
$$

这个级数只在 $0<x\le2$ 时收敛；离 $1$ 太远，部分和会发散或表现异常。

![ln x 的收敛半径](assets/taylor-series/natural-logarithm-radius-of-convergence.svg)

因此，泰勒级数是一个**局部**工具：在展开点附近很好，但超出收敛范围就不能随便使用。

## 小结

泰勒级数的核心是「用导数匹配局部行为」：

$$
f(x)\approx f(a)+f'(a)(x-a)+\frac{f''(a)}{2!}(x-a)^2+\cdots
$$

它把函数在某一点的全部局部信息（各阶导数）打包成一个多项式。理解这一点，比记住展开式更重要。

---

来源：[Taylor series](https://www.3blue1brown.com/lessons/taylor-series) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
