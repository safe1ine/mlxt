# 隐函数求导到底在做什么

有些曲线不是写成 y=f(x)，而是写成 x 与 y 的关系式，例如圆方程 x²+y²=25。这一章解释如何在这种曲线上的每一点求切线斜率。

*2017 年 5 月 3 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 隐式曲线

圆 $x^2+y^2=25$ 是一个典型的隐式曲线：它没有把 $y$ 单独解出来，但每一点附近仍然有局部斜率。

![圆与切线](assets/implicit-differentiation/circle-radius-5.svg)

在圆上取一点 $(x,y)$，切线斜率记作 $\frac{dy}{dx}$。把方程两边都对 $x$ 求导，注意 $y$ 也是 $x$ 的函数：

$$
\frac{d}{dx}(x^2+y^2)=\frac{d}{dx}25.
$$

左边第一项是 $2x$；第二项用链式法则，得到 $2y\frac{dy}{dx}$。因此

$$
2x+2y\frac{dy}{dx}=0,
\qquad
\frac{dy}{dx}=-\frac{x}{y}.
$$

![圆上的切线斜率](assets/implicit-differentiation/circle-tangent-line.svg)

这个结果很直观：在圆的最右端 $(5,0)$，切线竖直，斜率无穷大；在圆的最上端 $(0,5)$，切线水平，斜率为 $0$。

## 相关变化率

隐函数求导也适合处理「几个量同时随时间变化」的问题。例如一架梯子靠在墙上，底端以一定速度向外滑，顶端下降得多快？

![梯子问题](assets/implicit-differentiation/ladder-setup.jpg)

设梯子底端离墙 $x(t)$，顶端高 $y(t)$，梯子长度为 $L$：

$$
x^2+y^2=L^2.
$$

两边对时间 $t$ 求导：

$$
2x\frac{dx}{dt}+2y\frac{dy}{dt}=0,
\qquad
\frac{dy}{dt}=-\frac{x}{y}\frac{dx}{dt}.
$$

底端向外滑得越快、$x/y$ 越大，顶端下降得越快。

## 更一般的隐函数

对任意方程 $F(x,y)=0$，在一点附近，若 $F$ 对 $y$ 的偏导不为零，就可以把 $y$ 看成 $x$ 的隐函数，并用

$$
\frac{dy}{dx}=-\frac{F_x}{F_y}
$$

求斜率。这里 $F_x$、$F_y$ 分别是 $F$ 对 $x$、$y$ 的偏导。

![隐式曲线与局部斜率](assets/implicit-differentiation/function-of-two-variables.svg)

## 用隐函数求 $\ln x$ 的导数

设 $y=\ln x$，则 $e^y=x$。两边对 $x$ 求导：

$$
e^y\frac{dy}{dx}=1,
\qquad
\frac{dy}{dx}=\frac1{e^y}=\frac1x.
$$

![指数与对数曲线](assets/implicit-differentiation/implicit-natural-log.svg)

这个方法展示了隐函数求导的威力：即使不能显式解出 $y$，只要关系式成立，就能求导。

## 小结

隐函数求导的步骤只有一句话：**把方程两边都对 $x$ 求导，把 $y$ 当成 $x$ 的函数，然后解出 $\frac{dy}{dx}$。** 它把「曲线方程」直接翻译成「切线斜率」，不需要先解出 $y=f(x)$。

---

来源：[Implicit differentiation, what's going on here?](https://www.3blue1brown.com/lessons/implicit-differentiation) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
