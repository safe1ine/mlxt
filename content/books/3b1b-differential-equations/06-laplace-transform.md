# 拉普拉斯变换：把时间函数投影到复频率

拉普拉斯变换把时间函数变成复频率函数。它不是玄学，而是一种加权积分，用来探测函数在不同衰减和振荡频率上的成分。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 定义

对 $t\ge0$ 的函数 $f(t)$，拉普拉斯变换定义为

$$
F(s)=\mathcal{L}\{f\}(s)=\int_0^{\infty}f(t)e^{-st}\,dt.
$$

其中 $s=\sigma+i\omega$ 是复变量。积分收敛的 $s$ 的范围称为收敛域。

## 它在测什么

$e^{-st}=e^{-\sigma t}e^{-i\omega t}$。实部 $\sigma$ 控制指数衰减，虚部 $\omega$ 控制振荡。把 $f(t)$ 乘上这个「探测波」再积分，就得到 $f$ 在该频率上的复振幅。

傅里叶变换可以看成拉普拉斯变换在 $\sigma=0$（虚轴）上的特例；拉普拉斯允许 $\sigma\ne0$，因此能处理增长更快的函数。

## 基本变换

$$
\mathcal{L}\{1\}=\frac1s,\qquad
\mathcal{L}\{e^{at}\}=\frac1{s-a},
$$

$$
\mathcal{L}\{\sin\omega t\}=\frac{\omega}{s^2+\omega^2},\qquad
\mathcal{L}\{\cos\omega t\}=\frac{s}{s^2+\omega^2}.
$$

这些表配合线性性和部分分式，可以处理大量工程问题。

## 为什么有用

微分和积分在拉普拉斯域里变成乘法和除法。于是线性微分方程变成代数方程，系统可以用传递函数描述。

拉普拉斯变换不是「换一种写法」，而是把时间域的动态问题，翻译成复频率域的代数问题。

---

来源：[But what is a Laplace Transform?](https://www.3blue1brown.com/lessons/laplace-transform) · 3Blue1Brown · 中文精读版。
