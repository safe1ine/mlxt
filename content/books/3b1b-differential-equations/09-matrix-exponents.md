# 矩阵指数：把 e 提升到矩阵

标量方程 y'=ay 的解是指数函数。对线性系统 x'=Ax，解由矩阵指数给出。这一章解释矩阵指数怎么定义、怎么算。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 定义

仿照标量指数，定义

$$
e^{At}=I+At+\frac{(At)^2}{2!}+\frac{(At)^3}{3!}+\cdots
$$

对任意方阵 $A$，这个级数收敛。它不是「对每个元素分别取 exp」，而是矩阵乘法意义下的指数。

## 为什么解线性系统

对 $\mathbf x(t)=e^{At}\mathbf x_0$ 求导：

$$
\frac{d}{dt}e^{At}=A e^{At}=e^{At}A,
$$

所以 $\mathbf x'=A\mathbf x$，且 $\mathbf x(0)=\mathbf x_0$。矩阵指数把「解耦」和「耦合」的线性系统统一起来。

## 对角化

若 $A=PDP^{-1}$，$D$ 是对角矩阵，则

$$
e^{At}=P e^{Dt}P^{-1},
$$

而 $e^{Dt}$ 只是对角线上每个元素取 $e^{\lambda_i t}$。这把系统拆成若干个独立模式。

## 一个例子

若

$$
A=\begin{pmatrix}0&1\\-\omega^2&0\end{pmatrix},
$$

则 $e^{At}$ 描述简谐振动，等价于 $\cos\omega t$ 和 $\sin\omega t$ 的组合。

## 注意

矩阵指数一般不等于逐元素指数；$e^{A+B}\ne e^Ae^B$，除非 $A,B$ 可交换。理解这一点，才能正确使用矩阵指数解耦合系统。

---

来源：[How (and why) to raise e to the power of a matrix](https://www.3blue1brown.com/lessons/matrix-exponents) · 3Blue1Brown · 中文精读版。
