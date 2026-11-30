# 高阶导数

导数描述函数的变化率；导数的导数，描述「变化率本身如何变化」。这一章讲二阶导数的几何意义、物理意义和记号。

*2017 年 5 月 7 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 二阶导数是什么

给定 $f(x)$，它的一阶导数 $f'(x)$ 给出每一点的斜率。把 $f'(x)$ 再求一次导，就得到**二阶导数**：

$$
f''(x)=\frac{d}{dx}f'(x)
=\frac{d^2f}{dx^2}.
$$

它衡量的是：当 $x$ 变化时，斜率本身变化得多快。

![斜率的变化](assets/higher-order-derivatives/graphical-meaning.svg)

## 几何意义：凹凸性

如果 $f''(x)>0$，斜率在增加，曲线向上弯（凹向上）；如果 $f''(x)<0$，斜率在减小，曲线向下弯（凹向下）。

![斜率为正/负与弯曲方向](assets/higher-order-derivatives/graphical-meaning-positive-negative-slope.svg)

![二阶导数的符号与凹凸性](assets/higher-order-derivatives/graphical-meaning-positive-negative-curvature.svg)

$f''(x)=0$ 的点可能是凹凸性改变的地方，称为拐点；但 $f''(x)=0$ 不一定意味着拐点，还要看两侧符号是否改变。

## 物理意义：加速度

设位置为 $s(t)$，速度是 $v(t)=s'(t)$，加速度是

$$
a(t)=v'(t)=s''(t).
$$

速度描述位置变化得多快，加速度描述速度变化得多快。汽车踩油门时，加速度为正；刹车时，加速度为负。

![位置、速度与加速度](assets/higher-order-derivatives/physical-meaning-displacement-velocity-and-acceleration.svg)

## 记号

高阶导数有多种写法：

$$
f'(x),\quad f''(x),\quad f'''(x),\quad f^{(n)}(x),
$$

以及

$$
\frac{dy}{dx},\quad
\frac{d^2y}{dx^2},\quad
\frac{d^ny}{dx^n}.
$$

注意 $\dfrac{d^2y}{dx^2}$ 不是 $(dy/dx)^2$，而是「对 $x$ 求两次导」的记号。

![高阶导数的记号](assets/higher-order-derivatives/notation-general-case.svg)

## 一个例子

取 $f(x)=x^3$：

$$
f'(x)=3x^2,\qquad
f''(x)=6x,\qquad
f'''(x)=6.
$$

在 $x>0$ 时 $f''>0$，曲线凹向上；在 $x<0$ 时 $f''<0$，曲线凹向下；在 $x=0$ 处凹凸性改变。

高阶导数让我们描述比「当前变化率」更细的结构：斜率如何变化、曲率如何变化，乃至更高阶的规律。

---

来源：[Higher order derivatives](https://www.3blue1brown.com/lessons/higher-order-derivatives) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
