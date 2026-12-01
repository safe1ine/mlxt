# 傅里叶级数：用旋转画出任何图形

傅里叶级数处理的是周期函数：把周期为 $T$ 的函数拆成一系列正弦、余弦，或者等价地拆成一组匀速旋转的复数。

![周期信号的频率分解](assets/fourier-series/fourier_intro_2.jpeg)

## 从热方程开始

热方程描述温度如何随时间和空间扩散。对一根金属杆，如果初始温度是一个正弦波：

$$
u(x,0)=\sin(kx)
$$

那么后续温度会保持同样的空间形状，只是整体幅度按指数衰减：

$$
u(x,t)=e^{-\alpha k^2t}\sin(kx)
$$

高频（$k$ 大）衰减得快，低频衰减得慢。这就是热方程“抹平细节”的数学原因。

![热量从尖峰向两侧扩散](assets/fourier-series/heat_0.jpeg)

## 把一般初值拆成正弦模式

任意一个足够好的周期函数，都可以写成正弦和余弦的叠加：

$$
f(x)=a_0+\sum_{n=1}^{\infty}\left(a_n\cos\frac{2\pi nx}{T}+b_n\sin\frac{2\pi nx}{T}\right)
$$

每个正弦模式都按自己的速率衰减，所以热方程的解得：

$$
u(x,t)=a_0+\sum_{n=1}^{\infty}e^{-\alpha(2\pi n/T)^2t}\left(a_n\cos\frac{2\pi nx}{T}+b_n\sin\frac{2\pi nx}{T}\right)
$$

![不同频率模式独立衰减](assets/fourier-series/heat_1.jpeg)

![热扩散的中间状态](assets/fourier-series/heat_2.jpeg)

![高频细节先衰减](assets/fourier-series/heat_3.jpeg)

## 系数从哪里来：正交性

正弦和余弦在一个周期上互相正交。例如：

$$
\int_0^T \cos\frac{2\pi mx}{T}\cos\frac{2\pi nx}{T}\,dx=0\quad(m\ne n)
$$

利用正交性，可以把系数“投影”出来：

$$
a_n=\frac{2}{T}\int_0^T f(x)\cos\frac{2\pi nx}{T}\,dx
$$

$$
b_n=\frac{2}{T}\int_0^T f(x)\sin\frac{2\pi nx}{T}\,dx
$$

这就是傅里叶级数的积分公式。

## 复数形式与旋转

用欧拉公式 $e^{i\theta}=\cos\theta+i\sin\theta$，可以把正弦、余弦合并成复指数：

$$
f(x)=\sum_{n=-\infty}^{\infty}c_n e^{2\pi inx/T}
$$

$$
c_n=\frac{1}{T}\int_0^T f(x)e^{-2\pi inx/T}\,dx
$$

每一项 $c_ne^{2\pi inx/T}$ 都是一个以频率 $n/T$ 旋转的圆。把许多圆首尾相接，就能画出复杂的图形。

![用旋转的圆画图](assets/fourier-series/imm_1.jpeg)

## 收敛与 Gibbs 现象

傅里叶级数在光滑函数上收敛得很好；在跳变处，部分和会在跳变附近产生过冲，这就是 Gibbs 现象。增加项数不会让过冲消失，只会让它更靠近跳变点。

![用有限项逼近方波](assets/fourier-series/heat_4.jpeg)

![增加项数后的逼近](assets/fourier-series/heat_5.jpeg)

## 本课要点

- 周期函数可以拆成频率为 $n/T$ 的正弦/余弦；
- 系数由正交性投影得到；
- 复数形式把每一项看成旋转的圆；
- 热方程中各频率独立衰减，高频更快；
- 跳变处会出现 Gibbs 过冲。

---

来源：[But what is a Fourier series? From heat flow to drawing with circles](https://www.3blue1brown.com/lessons/fourier-series) · 3Blue1Brown · 中文精读/导读。
