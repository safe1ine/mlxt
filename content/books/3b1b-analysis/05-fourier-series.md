# 傅里叶级数：用旋转画出任何图形

傅里叶级数处理的是周期函数：把周期为 T 的函数拆成一系列正弦、余弦，或者等价地拆成一组匀速旋转的复数。



## 从热方程开始

热方程描述温度如何随时间和空间扩散。对一根均匀金属杆，温度 $u(x,t)$ 满足：

$$
\frac{\partial u}{\partial t}=\alpha\frac{\partial^2 u}{\partial x^2}
$$

其中 $\alpha$ 是热扩散率。对一根金属杆，如果初始温度是一个正弦波：

$$
u(x,0)=\sin(kx)
$$

那么后续温度会保持同样的空间形状，只是整体幅度按指数衰减：

$$
u(x,t)=e^{-\alpha k^2t}\sin(kx)
$$

高频（$k$ 大）衰减得快，低频衰减得慢。这就是热方程“抹平细节”的数学原因。


## 把一般初值拆成正弦模式

任意一个足够好的周期函数，都可以写成正弦和余弦的叠加：

$$
f(x)=a_0+\sum_{n=1}^{\infty}\left(a_n\cos\frac{2\pi nx}{T}+b_n\sin\frac{2\pi nx}{T}\right)
$$

每个正弦模式都按自己的速率衰减，所以热方程的解得：

$$
u(x,t)=a_0+\sum_{n=1}^{\infty}e^{-\alpha(2\pi n/T)^2t}\left(a_n\cos\frac{2\pi nx}{T}+b_n\sin\frac{2\pi nx}{T}\right)
$$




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


## 收敛与 Gibbs 现象

傅里叶级数在光滑函数上收敛得很好；在跳变处，部分和会在跳变附近产生过冲，这就是 Gibbs 现象。增加项数不会让过冲消失，只会让它更靠近跳变点。





## 本课要点

- 周期函数可以拆成频率为 $n/T$ 的正弦/余弦；
- 系数由正交性投影得到；
- 复数形式把每一项看成旋转的圆；
- 热方程中各频率独立衰减，高频更快；
- 跳变处会出现 Gibbs 过冲。

---

## Read 中文翻译

> 以下根据原站 Read 页逐节翻译整理，保留全部公式和插图。

### 引言

傅里叶级数处理的是周期函数：把周期为 $T$ 的函数拆成一系列正弦、余弦，或者等价地拆成一组匀速旋转的复数。

一个周期信号可以写成：

$$
f(t)=f(t+T)
$$

傅里叶级数说：只要 $f$ 足够好，就能写成

$$
f(t)=\sum_{n=-\infty}^{\infty}c_n e^{2\pi int/T}
$$

每一项都是一个以频率 $n/T$ 旋转的圆。把它们首尾相接，就能画出原函数的图像。

### 热方程（回顾）

热方程描述温度如何随时间和空间扩散。对一根金属杆，如果初始温度是一个正弦波：

$$
u(x,0)=\sin(kx)
$$

那么后续温度保持同样的空间形状，只是幅度按指数衰减：

$$
u(x,t)=e^{-\alpha k^2t}\sin(kx)
$$

高频（$k$ 大）衰减得快，低频衰减得慢。这就是热方程“抹平细节”的原因。

热方程是线性的：如果 $u_1$ 和 $u_2$ 都是解，那么 $u_1+u_2$ 也是解。因此，只要知道每个正弦模式如何衰减，就能把任意初始温度拆成模式，再逐个衰减、最后相加。

如果初始温度是多个正弦模式的叠加，每个模式独立衰减：

$$
u(x,t)=\sum_n a_n e^{-\alpha k_n^2t}\sin(k_nx)
$$

这就是傅里叶级数与热方程的联系：热流把高频成分先抹掉。

热方程还是线性的：如果 $u_1$ 和 $u_2$ 都是解，那么 $u_1+u_2$ 也是解。所以只要知道每个正弦模式如何衰减，就能把任意初始温度拆成模式，逐个衰减后相加。

### 傅里叶级数

对周期为 $T$ 的函数，傅里叶级数写成：

$$
f(x)=a_0+\sum_{n=1}^{\infty}\left(a_n\cos\frac{2\pi nx}{T}+b_n\sin\frac{2\pi nx}{T}\right)
$$

其中 $a_0$ 是平均值，$a_n,b_n$ 是各频率的振幅。

正弦和余弦在一个周期上正交：

$$
\int_0^T \cos\frac{2\pi mx}{T}\cos\frac{2\pi nx}{T}\,dx=0\quad(m\ne n)
$$

利用正交性，可以把系数投影出来：

$$
a_n=\frac{2}{T}\int_0^T f(x)\cos\frac{2\pi nx}{T}\,dx
$$

$$
b_n=\frac{2}{T}\int_0^T f(x)\sin\frac{2\pi nx}{T}\,dx
$$

这就是傅里叶级数的积分公式。

### 非数学插曲：用圆画画

把每个正弦/余弦看成旋转的圆，傅里叶级数就变成了“用许多圆首尾相接画图”。

一个圆代表一个频率；圆的半径是振幅，初始角度是相位。增加圆的数量，就能逼近更复杂的图形。3Blue1Brown 的动画正是这样画的。

从几何上看，每个复指数 $c_ne^{2\pi int/T}$ 都是一根长度为 $|c_n|$ 的向量，以角速度 $2\pi n/T$ 旋转。把所有向量首尾相接，末端画出的轨迹就是 $f(t)$。频率越高，向量转得越快，贡献的是越细小的细节。

### 无限正弦波？

严格说，傅里叶级数需要无限多项才能精确表示有跳变的函数。有限项只能逼近。

对光滑函数，级数收敛得很快；对跳变函数，跳变附近会出现过冲，这就是 Gibbs 现象。增加项数不会让过冲消失，只会让它更靠近跳变点。

### 如何计算系数？

关键在于正交性。以复指数形式为例：

$$
f(t)=\sum_{n=-\infty}^{\infty}c_n e^{2\pi int/T}
$$

两边乘以 $e^{-2\pi imt/T}$，在一个周期上积分：

$$
\int_0^T f(t)e^{-2\pi imt/T}\,dt
=\sum_n c_n\int_0^T e^{2\pi i(n-m)t/T}\,dt
$$

右边的积分只有在 $n=m$ 时不为零，等于 $T$。于是：

$$
c_m=\frac{1}{T}\int_0^T f(t)e^{-2\pi imt/T}\,dt
$$

这就是复傅里叶系数。它的模长是第 $n$ 个频率的振幅，辐角是该频率的相位。对实函数，$c_{-n}=\overline{c_n}$，所以正负频率成对出现。它的模长是第 $n$ 个频率的振幅，辐角是该频率的相位。对实函数，$c_{-n}=\overline{c_n}$，所以正负频率成对出现。

### 推广

上面的公式对周期 $T$ 成立。令 $T=1$，得到最常见的形式：

$$
c_n=\int_0^1 f(t)e^{-2\pi int}\,dt
$$

如果周期不是 1，只需要把频率改成 $n/T$。周期越短，频率间隔越大；周期越长，频率越密。

### 波与旋转

欧拉公式：

$$
e^{i\theta}=\cos\theta+i\sin\theta
$$

说明复指数就是单位圆上的旋转。因此，傅里叶级数的每一项 $c_ne^{2\pi int/T}$ 都是一个旋转的圆。

正频率逆时针转，负频率顺时针转；实函数的傅里叶系数满足共轭对称，正负频率成对出现。

### 复数

用复数表示傅里叶级数更简洁：

$$
f(t)=\sum_{n=-\infty}^{\infty}c_n e^{2\pi int/T}
$$

$c_n$ 是复数：模长是振幅，辐角是相位。实部和虚部分别对应余弦和正弦。

### 那么常数是什么？

$c_0$ 是函数在一个周期上的平均值：

$$
c_0=\frac{1}{T}\int_0^T f(t)\,dt
$$

它不是“没有频率”，而是频率为 0 的常数项。

### 积分技巧

计算 $c_n$ 的核心技巧是“乘以共轭、积分、利用正交性”。

对任意 $m$：

$$
\int_0^T e^{2\pi i(n-m)t/T}\,dt=
\begin{cases}
T,&n=m\\
0,&n\ne m
\end{cases}
$$

这就是所有傅里叶系数公式的来源。

### 提取其他任意项

因为正交性，乘以 $e^{-2\pi imt/T}$ 后，只有第 $m$ 项留下来，其它项积分都为零。这就是“提取任意一项”的原理。

### 实际计算

实际计算时，通常用离散采样和 FFT：

$$
c_n\approx\frac{1}{N}\sum_{k=0}^{N-1}f(t_k)e^{-2\pi ink/N}
$$

采样点数越多，能表示的最高频率越高；但采样太稀会产生混叠。根据采样定理，采样频率必须大于信号最高频率的两倍，否则高频会被误认为低频。

FFT 把 $N$ 点 DFT 的计算量从 $O(N^2)$ 降到 $O(N\log N)$。这正是音频、图像和雷达能实时处理的原因。

### 与阶跃函数的关系

方波是最典型的例子。它的傅里叶级数只包含奇次谐波：

$$
\frac{4}{\pi}\left(\sin x+\frac{\sin 3x}{3}+\frac{\sin 5x}{5}+\cdots\right)
$$

有限项逼近方波时，跳变处会出现 Gibbs 过冲。增加项数会让过冲更窄，但不会消失；过冲峰值大约比跳变高 9%。

这不是傅里叶级数算错了，而是用连续正弦逼近不连续函数时必然出现的现象。

这不是傅里叶级数“算错了”，而是用连续正弦逼近不连续函数时必然出现的现象。

### 结论

- 周期函数可以拆成频率为 $n/T$ 的正弦/余弦；
- 系数由正交性投影得到；
- 复数形式把每一项看成旋转的圆；
- 热方程中各频率独立衰减，高频更快；
- 跳变处会出现 Gibbs 过冲；
- FFT 让离散傅里叶级数可以高效计算。

### 致谢

感谢支持本课制作的赞助者。

## 原站插图

以下 22 张图按原站 Read 页顺序保留。


![原站插图](assets/fourier-series/read-001.jpeg)
![原站插图](assets/fourier-series/read-002.jpeg)
![原站插图](assets/fourier-series/read-003.jpeg)
![原站插图](assets/fourier-series/read-004.jpeg)
![原站插图](assets/fourier-series/read-005.jpeg)
![原站插图](assets/fourier-series/read-006.jpeg)
![原站插图](assets/fourier-series/read-007.jpeg)
![原站插图](assets/fourier-series/read-008.jpeg)
![原站插图](assets/fourier-series/read-009.jpeg)
![原站插图](assets/fourier-series/read-010.jpeg)
![原站插图](assets/fourier-series/read-011.jpg)
![原站插图](assets/fourier-series/read-012.jpg)
![原站插图](assets/fourier-series/read-013.jpg)
![原站插图](assets/fourier-series/read-014.jpg)
![原站插图](assets/fourier-series/read-015.jpeg)
![原站插图](assets/fourier-series/read-016.jpeg)
![原站插图](assets/fourier-series/read-017.jpeg)
![原站插图](assets/fourier-series/read-018.jpeg)
![原站插图](assets/fourier-series/read-019.jpeg)
![原站插图](assets/fourier-series/read-020.jpeg)
![原站插图](assets/fourier-series/read-021.jpeg)
![原站插图](assets/fourier-series/read-022.jpeg)

---

来源：[But what is a Fourier series? From heat flow to drawing with circles](https://www.3blue1brown.com/lessons/fourier-series) · 3Blue1Brown · 中文精读/导读。
