# 拉普拉斯变换

拉普拉斯变换把微分方程变成代数方程。这一章解释它的定义、导数法则，以及它为什么能用来解 ODE。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 定义

对函数 $f(t)$（通常 $t\ge0$），拉普拉斯变换定义为

$$
F(s)=\mathcal{L}\{f\}(s)=\int_0^{\infty}f(t)e^{-st}\,dt.
$$

它把时间函数 $f(t)$ 映射成复变量 $s$ 的函数 $F(s)$。积分收敛的 $s$ 的范围称为收敛域。

## 为什么能简化微分方程

关键性质是导数变成乘法：

$$
\mathcal{L}\{f'\}(s)=sF(s)-f(0),
$$

$$
\mathcal{L}\{f''\}(s)=s^2F(s)-sf(0)-f'(0).
$$

于是线性 ODE 变成关于 $F(s)$ 的代数方程。解出 $F(s)$ 后，再做逆变换回到 $f(t)$。

## 常见变换

$$
\mathcal{L}\{1\}=\frac1s,\qquad
\mathcal{L}\{e^{at}\}=\frac1{s-a},
$$

$$
\mathcal{L}\{\sin\omega t\}=\frac{\omega}{s^2+\omega^2},\qquad
\mathcal{L}\{\cos\omega t\}=\frac{s}{s^2+\omega^2}.
$$

这些表配合部分分式，可以解很多工程中的线性系统。

## 例子

解 $y'+ay=0$，$y(0)=y_0$。两边变换：

$$
sY(s)-y_0+aY(s)=0
\quad\Rightarrow\quad
Y(s)=\frac{y_0}{s+a}.
$$

逆变换得到

$$
y(t)=y_0e^{-at}.
$$

这正是我们熟悉的指数衰减。拉普拉斯变换没有改变答案，只是把「解微分方程」换成了「做代数 + 查表」。

## 系统视角

把输入 $u(t)$ 和输出 $y(t)$ 的变换相除，得到**传递函数** $H(s)=Y(s)/U(s)$。它描述系统对不同频率输入的响应；极点位置决定稳定性。这是控制理论和信号处理的核心语言。

---

来源：[But what is a Laplace Transform?](https://www.3blue1brown.com/lessons/laplace-transform)、[Why Laplace transforms are so useful](https://www.3blue1brown.com/lessons/laplace-for-odes) · 3Blue1Brown · 中文精读版。
