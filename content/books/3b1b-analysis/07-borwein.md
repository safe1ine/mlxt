# Borwein 积分：看起来像 bug 的 π

有一类积分，前几项都精确等于 $\pi/2$，让人以为规律会永远持续；到某一项却突然失效。这就是 Borwein 积分的故事。

## sinc 函数

定义：

$$
\mathrm{sinc}(x)=\frac{\sin x}{x}
$$

在 $x=0$ 处取极限值 1。最基本的积分是：

$$
\int_0^\infty \frac{\sin x}{x}\,dx=\frac{\pi}{2}
$$

## 连乘模式

把不同尺度的 sinc 函数乘起来：

$$
I_n=\int_0^\infty \prod_{k=0}^{n}\mathrm{sinc}\!\left(\frac{x}{2k+1}\right)dx
$$

当 $n=0,1,2,\dots,7$ 时，计算结果是：

$$
I_n=\frac{\pi}{2}
$$

看起来像一条永远成立的恒等式。但到 $n=8$ 时：

$$
I_8<\frac{\pi}{2}
$$

差值非常小，早期数值计算很容易把它误判成“仍然是 $\pi/2$”。这就是“研究人员以为这是 bug”的由来。

## 为什么前面能一直成立

每个 sinc 的傅里叶变换是一个矩形窗。连乘的积分可以用卷积的语言理解：把一系列矩形窗卷积起来，在某个范围内，卷积结果在 0 点的值保持不变；当窗口宽度累积到某个临界点，新的项开始影响 0 点，模式就破了。

这不是巧合，也不是计算误差，而是有限项模式在某个阶数后自然失效。数学里有很多“前若干项看起来有规律、后面突然改变”的例子；Borwein 积分因为数值上非常接近，特别容易骗过直觉。

## 本课要点

- $\int_0^\infty \mathrm{sinc}(x)dx=\pi/2$；
- 连乘 sinc 的积分在前 8 项保持 $\pi/2$；
- 第 9 项（$n=8$）开始偏离；
- 这是真实的数学现象，不是浮点 bug。

---

来源：[Researchers thought this was a bug (Borwein integrals)](https://www.3blue1brown.com/lessons/borwein) · 3Blue1Brown · 中文精读/导读。
