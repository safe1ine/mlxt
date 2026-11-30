# 卷积：为什么 X+Y 很漂亮

两个随机变量相加，分布怎么变？离散时是求和，连续时是积分；这个运算叫卷积。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 离散情形

若 $X,Y$ 独立，则

$$
P(X+Y=k)=\sum_i P(X=i)P(Y=k-i).
$$

把 $X=i$ 的概率与 $Y=k-i$ 的概率相乘，再对所有可能的 $i$ 求和。

## 连续情形

若 $X,Y$ 有密度 $f_X,f_Y$，则 $Z=X+Y$ 的密度是

$$
f_Z(z)=\int_{-\infty}^{\infty}f_X(x)f_Y(z-x)\,dx.
$$

这就是卷积。它把所有「$x+(z-x)=z$」的配对加起来。

## 两种可视化

一种是把 $f_Y$ 翻转平移，与 $f_X$ 相乘后积分；另一种是在二维平面上看直线 $x+y=z$，沿这条线累积联合密度。两种视角给出同一个结果。

## 例子

两个均匀分布相加，得到三角形分布；多个均匀分布相加，逐渐接近钟形。这正是中心极限定理的直观来源。

卷积不是抽象公式，而是「两个独立来源的随机性如何合并」的自然语言。

---

来源：[Convolutions | Why X+Y in probability is a beautiful mess](https://www.3blue1brown.com/lessons/convolutions2) · 3Blue1Brown · 中文精读版。
