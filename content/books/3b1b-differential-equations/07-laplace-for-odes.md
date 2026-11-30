# 用拉普拉斯变换解 ODE

拉普拉斯变换最实用的性质是：导数变成乘法。这一章用它把微分方程变成代数方程，并解释传递函数和极点。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 导数法则

$$
\mathcal{L}\{f'\}(s)=sF(s)-f(0),
$$

$$
\mathcal{L}\{f''\}(s)=s^2F(s)-sf(0)-f'(0).
$$

高阶导数会带出初始条件。这正是拉普拉斯变换适合解初值问题的原因。

## 一阶例子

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

## 二阶例子

对 $y''+\omega^2y=0$，$y(0)=1,y'(0)=0$：

$$
s^2Y-s+\omega^2Y=0
\quad\Rightarrow\quad
Y(s)=\frac{s}{s^2+\omega^2}.
$$

逆变换得到 $y(t)=\cos\omega t$。

## 传递函数与极点

对输入 $u(t)$、输出 $y(t)$，定义

$$
H(s)=\frac{Y(s)}{U(s)}.
$$

$H(s)$ 的极点（分母为零的位置）决定系统的自然响应：左半平面极点对应衰减，右半平面对应增长，虚轴对应持续振荡。

拉普拉斯变换把「解微分方程」变成「做代数 + 查表 + 看极点」，这就是它在控制理论中无处不在的原因。

---

来源：[Why Laplace transforms are so useful](https://www.3blue1brown.com/lessons/laplace-for-odes) · 3Blue1Brown · 中文精读版。
