# 高阶导数

什么是二阶导数？三阶导数？怎样理解它们？

## 引言

下一章讲泰勒级数时会频繁提到高阶导数。如果你已经熟悉二阶、三阶导数，可以跳过这一课直接看下一章。

这个系列到现在居然一直没提高阶导数；为完整起见，补一个简短说明。主要讲二阶导数，展示它在图像和运动中的样子；更高阶留给你类比。

## 图像含义

![原站插图](assets/higher-order-derivatives/read-001.svg)

给定函数 $f(x)$，导数可以解释为图像在某输入处的斜率。斜率陡，导数值大；向下倾斜，导数为负。

![原站插图](assets/higher-order-derivatives/read-002.svg)

复习问题：$x=2$ 和 $x=4$ 处的斜率分别是多少？

二阶导数，记号稍后解释，是“导数的导数”，告诉你斜率如何变化。一眼看出的方法是看 $f(x)$ 图像如何弯曲。曲线向上弯的地方，斜率在增加，二阶导数为正；向下弯的地方，斜率在减小，二阶导数为负。

![原站插图](assets/higher-order-derivatives/read-003.svg)

例如，把原函数、导数和二阶导数画在一起。图告诉我们斜率如何变化：$x=1$ 处斜率以 $-2$ 的速率减小；$x=2$ 处斜率不变；$x=3$ 处斜率以 2 的速率增加。

![原站插图](assets/higher-order-derivatives/read-004.svg)

## 记号

记号上，可以这样写：

$$
\frac{d\left(\frac{df}{dx}\right)}{dx}
$$

表示“导数函数的微小变化除以 $x$ 的微小变化”；字母 $d$ 仍表示要看这个比值在 $dx\to0$ 时趋近什么——这里分子、分母中的两个 $dx$ 同时趋近 0。这样写太笨重，标准简写是：

$$
\frac{d^2f}{dx^2}
$$

对理解二阶导数来说，记号不是特别重要；但值得说明怎么读。从某个输入出发，向右走两小步，每步大小 $dx$。图中步子画得较大以便观察，但原则上要很小。

![原站插图](assets/higher-order-derivatives/read-005.svg)

第一步造成函数变化 $df_1$；第二步造成类似但可能略有不同的变化 $df_2$。

![原站插图](assets/higher-order-derivatives/read-006.svg)

两者之差，即“函数变化的变化”，记作 $d(df)$。

![原站插图](assets/higher-order-derivatives/read-007.svg)

它非常小，通常正比于 $(dx)^2$。如果 $dx=0.01$，$d(df)$ 大约正比于 0.0001。

$$
dx=0.01\Rightarrow(dx)^2=0.0001
$$

二阶导数就是“变化的变化”除以 $(dx)^2$；更精确地说，是 $dx\to0$ 时这个比值趋近的值。虽然 $d$ 不是乘在 $f$ 上的变量，为了紧凑仍写成 $\frac{d^2f}{dx^2}$，分母不加括号。

更高阶导数，比如三阶、四阶，也用同样紧凑记号。

![原站插图](assets/higher-order-derivatives/read-008.svg)

## 物理含义

二阶导数最直观的理解，也许是加速度。

$$
\frac{d^2s}{dt^2}(t)\ \Leftrightarrow\ \text{加速度}
$$

考虑沿直线运动，有距离—时间函数，图像可能随时间稳定上升。

![原站插图](assets/higher-order-derivatives/read-009.svg)

它的导数给出每个时刻的速度，图像可能像这个凸起：升到最大值，再降回 0。

![原站插图](assets/higher-order-derivatives/read-010.svg)

它的二阶导数给出速度的变化率，即每个时刻的加速度。

![原站插图](assets/higher-order-derivatives/read-011.svg)

例子里，前半程二阶导数为正，表示加速。你会感觉被压在座椅上，或更准确地说，座椅以恒定力推你。

![原站插图](assets/higher-order-derivatives/read-012.svg)

三阶导数，不是开玩笑，叫“jerk（急动度）”。如果 jerk 不为 0，说明加速度本身的强度在变化。

![原站插图](assets/higher-order-derivatives/read-013.svg)

## 综合问题

一只 π 生物在宇宙飞船上，准备进入太空。飞船离地高度 $s(t)$（米）随时间 $t$（秒）变化，由下式给出：

$$
s(t)=t^4-4t^3+6t^2
$$

根据位移函数 $s(t)$，求飞船的速度函数 $v(t)$。

由上一问的速度函数，求飞船的加速度函数 $a(t)$。

求飞船的急动度函数 $j(t)$，即加速度的变化率。

如果画出加速度函数 $a(t)$，如何解释 $t=1$ 秒时飞船的运动？

## 下一课

高阶导数最有用的地方之一，是帮助近似函数；这正是下一章泰勒级数的主题。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Higher order derivatives](https://www.3blue1brown.com/lessons/higher-order-derivatives) · 3Blue1Brown · 中文翻译。

