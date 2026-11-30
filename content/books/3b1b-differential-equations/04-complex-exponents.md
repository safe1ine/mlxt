# 复指数与 e^{iπ}

欧拉恒等式 e 的 iπ 次方等于 -1，这不是魔法，而是「以虚数速度为速度的运动」。这一章用动力学解释复指数为什么表示旋转。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 从指数增长到旋转

实数指数 $e^{kt}$ 描述「变化率与当前值成正比」的增长或衰减：

$$
\frac{d}{dt}e^{kt}=k\,e^{kt}.
$$

如果比例常数是虚数 $i$，变化率就垂直于当前值。二维平面中，「速度始终垂直于位置」正是圆周运动。

![旋转向量](assets/eulers-formula-dynamically/RotatedVectors.jpg)

## 欧拉公式

令 $z(t)=e^{it}$。它的导数是

$$
z'(t)=i\,e^{it}=i\,z(t).
$$

在复平面上，乘以 $i$ 表示逆时针旋转 $90^\circ$。所以 $z(t)$ 以单位速度沿单位圆运动：

$$
e^{it}=\cos t+i\sin t.
$$

当 $t=\pi$，点走到 $-1$，于是

$$
e^{i\pi}=-1.
$$

![单位圆上的运动](assets/eulers-formula-dynamically/ExpVectorField.jpg)

![e^{iπ}](assets/eulers-formula-dynamically/e-ipi.jpg)

## 复指数解微分方程

线性微分方程经常有 $e^{rt}$ 形式的解。把 $r$ 换成复数 $a+bi$，解就同时包含增长/衰减（$e^{at}$）和振荡（$e^{ibt}$）。这就是为什么复指数能统一描述指数增长、振动和波。

## 小结

复指数不是「虚数进、实数出」的怪东西，而是复平面上的运动：

- 实部控制增长/衰减；
- 虚部控制旋转/振荡；
- 导数乘以 $i$ 就是旋转 $90^\circ$。

理解了这一点，$e^{i\pi}=-1$ 就只是「走了半圈」的自然结果。

---

来源：[e^(iπ) in 3.14 minutes, using dynamics](https://www.3blue1brown.com/lessons/eulers-formula-dynamically) · 3Blue1Brown · 中文精读版。
