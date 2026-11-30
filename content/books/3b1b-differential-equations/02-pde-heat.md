# 偏微分方程与热方程

当未知函数同时依赖空间和时间，方程里会出现偏导数。这一章以热方程为例，说明 PDE 如何描述「局部规则产生全局行为」。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 从 ODE 到 PDE

常微分方程的解是一个函数 $y(t)$；偏微分方程的解是一个多变量函数 $u(x,t)$，同时依赖位置和时间。

![温度分布](assets/pdes/setup_1.jpg)

热方程写作

$$
\frac{\partial u}{\partial t}=\alpha\frac{\partial^2 u}{\partial x^2}.
$$

左边是某一点温度随时间的变化率；右边是温度分布在该点的「弯曲程度」。如果该点比邻居冷，二阶导数为正，温度会上升；比邻居热则下降。

## 边界与初始条件

PDE 需要初始条件 $u(x,0)$ 和边界条件（例如两端温度固定、绝热、周期）。不同的边界条件会选出不同的解。

![边界条件](assets/pdes/represent_1.jpg)

## 分离变量

对热方程，可以尝试

$$
u(x,t)=X(x)T(t).
$$

代入后，两边分别只依赖 $x$ 和 $t$，于是等于同一个常数。空间部分给出正弦/余弦模式，时间部分给出指数衰减：

$$
T(t)=e^{-\alpha k^2t}.
$$

高频模式（$k$ 大）衰减得快，低频模式保留得久。所以加热后的温度分布会逐渐变得平滑。

![模式的衰减](assets/pdes/partial_1.jpg)

## 离散化

把空间切成网格，用差分近似二阶导数：

$$
\frac{\partial^2 u}{\partial x^2}\approx\frac{u_{i+1}-2u_i+u_{i-1}}{(\Delta x)^2}.
$$

再对时间用欧拉步进，就得到一个可以编程模拟的更新规则。网格越细，模拟越接近连续 PDE，但计算量也越大。

![离散网格](assets/pdes/discrete_1.jpg)

## 从热到波

同一套思路可以处理波动方程

$$
\frac{\partial^2 u}{\partial t^2}=c^2\frac{\partial^2 u}{\partial x^2},
$$

以及拉普拉斯方程 $\nabla^2u=0$。它们都描述局部规则如何传播成整体模式；区别在于时间导数的阶数，以及模式是衰减还是振荡。

---

来源：[But what is a partial differential equation?](https://www.3blue1brown.com/lessons/pdes)、[Solving the heat equation](https://www.3blue1brown.com/lessons/heat-equation) · 3Blue1Brown · 中文精读版。
