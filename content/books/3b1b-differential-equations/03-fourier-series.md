# 傅里叶级数：把函数拆成波

在常见条件下，周期函数可以展开成正弦和余弦的级数。这一章解释傅里叶级数的系数从何而来，以及它为什么能解热方程。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 周期函数与波

设 $f(x)$ 以 $2L$ 为周期。傅里叶级数写成

$$
f(x)=\frac{a_0}{2}+\sum_{n=1}^{\infty}\left(a_n\cos\frac{n\pi x}{L}+b_n\sin\frac{n\pi x}{L}\right).
$$

每一项都是一个固定频率的波；系数 $a_n,b_n$ 决定这个频率在函数中占多少。

![周期函数](assets/fourier-series/fourier_intro_2.jpeg)

## 系数怎么求

利用正弦、余弦的正交性：不同频率的波在一个周期上相乘再积分，结果为零；同频率的波积分给出非零值。于是

$$
a_n=\frac1L\int_{-L}^{L}f(x)\cos\frac{n\pi x}{L}\,dx,
$$

$$
b_n=\frac1L\int_{-L}^{L}f(x)\sin\frac{n\pi x}{L}\,dx.
$$

这就像把函数投影到每一个频率方向上：系数是投影长度。

## 热方程为什么喜欢傅里叶

热方程对正弦模式的作用非常简单：每个模式独立衰减，

$$
u_n(x,t)=e^{-\alpha(n\pi/L)^2t}\sin\frac{n\pi x}{L}.
$$

把初始温度分布展开成傅里叶级数，再让每个模式按自己的速率衰减，就得到整个解。高频项衰减得快，所以温度分布会迅速变平滑。

![热流的模式](assets/fourier-series/heat_0.jpeg)

![模式叠加](assets/fourier-series/step_1.jpeg)

## 从波到圆

傅里叶级数还有另一种可视化：用旋转的圆（本轮）叠加来画出函数。每个频率对应一个圆，圆的半径是振幅，转速是频率；把所有圆的端点相加，就得到函数图像。

![旋转圆](assets/fourier-series/infinite_1.jpeg)

## 收敛与吉布斯现象

对光滑的周期函数，傅里叶级数通常收敛得很好；对带跳变的函数，部分和在跳变附近会出现振荡，称为吉布斯现象。增加项数能让振荡更窄，但不会完全消失。

傅里叶级数把「函数」翻译成「频率」，让微分方程变成每个频率上的简单代数问题。这是它最重要的力量。

---

来源：[But what is a Fourier series?](https://www.3blue1brown.com/lessons/fourier-series) · 3Blue1Brown · 中文精读版。
