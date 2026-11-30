# 积分与微积分基本定理

这一章把「曲线下的面积」与「原函数」联系起来，解释积分符号的含义，并说明为什么求导和积分互为逆运算。

*2017 年 5 月 5 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 从速度到路程

汽车的速度表告诉我们每个时刻的速度 $v(t)$。想求一段时间内走了多远，可以把时间切成许多小段 $dt$，每段近似匀速，路程为 $v(t)\,dt$，再把所有小段加起来。

![速度表读数](assets/integration/velocity-speedometer-readings.svg)

当时间切得越来越细，这个和趋近于曲线 $v(t)$ 下方的面积。另一方面，路程的变化率就是速度：

$$
\frac{ds}{dt}=v(t).
$$

所以「曲线下的面积」和「原函数的变化」描述的是同一件事。

## 积分记号

函数 $f(x)$ 从 $a$ 到 $b$ 的定积分写作

$$
\int_a^b f(x)\,dx.
$$

这里的 $\int$ 是一个拉长的 S，来自「sum」（求和）；$f(x)\,dx$ 可以理解成宽度为 $dx$、高度为 $f(x)$ 的细条面积；$a,b$ 是积分上下限。

![积分记号](assets/integration/integral-notation-annotated.svg)

![用细条逼近面积](assets/integration/integral-notation-sum-of-areas.svg)

当细条越来越窄，和就趋近于精确面积。

## 面积函数与导数

固定左端点 $a$，让右端点 $x$ 变化，定义

$$
A(x)=\int_a^x f(t)\,dt.
$$

给 $x$ 增加一点点 $dx$，面积增加一条高为 $f(x)$、宽为 $dx$ 的细条：

$$
dA\approx f(x)\,dx,
\qquad
\frac{dA}{dx}=f(x).
$$

![面积函数的导数](assets/integration/derivative-of-area-function-integral.svg)

也就是说：**面积函数 $A(x)$ 的导数，就是原来的函数 $f(x)$。** 这正是微积分基本定理的一半。

## 原函数与 $+C$

如果 $F'(x)=f(x)$，就称 $F$ 是 $f$ 的一个**原函数**。原函数不唯一：加上任意常数 $C$，导数仍然是 $f$。

$$
\frac{d}{dx}\big(F(x)+C\big)=f(x).
$$

![原函数与常数](assets/integration/plus-constant-issue.svg)

定积分则不受 $C$ 影响：

$$
\int_a^b f(x)\,dx=F(b)-F(a).
$$

常数在相减时抵消了。

## 微积分基本定理

把上面的两条结论合起来：

$$
\frac{d}{dx}\int_a^x f(t)\,dt=f(x),
\qquad
\int_a^b f(x)\,dx=F(b)-F(a).
$$

第一条说「先积分再求导，回到原函数」；第二条说「定积分等于原函数在端点的差」。它们把「求面积」与「求原函数」变成同一件事。

![基本定理](assets/integration/fundamental-theorem.svg)

## 负面积

如果曲线在横轴下方，$f(x)\,dx$ 为负，积分也会把这一部分算作负面积。因此定积分表示的是**带符号的面积**：横轴上方为正，下方为负。

![负面积](assets/integration/negative-area.jpg)

这正是积分能表示「净变化」的原因：正负贡献会相互抵消。

---

来源：[Integration and the fundamental theorem of calculus](https://www.3blue1brown.com/lessons/integration) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
