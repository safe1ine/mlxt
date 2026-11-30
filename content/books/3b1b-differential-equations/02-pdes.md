# 偏微分方程：当函数同时依赖空间和时间

当未知函数同时依赖位置和时间，方程里会出现偏导数。这一章解释 PDE 在描述什么，以及热、波、稳态三类方程的直觉。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 从 ODE 到 PDE

常微分方程的解是 $y(t)$；偏微分方程的解是 $u(x,t)$，同时依赖位置和时间。

![温度分布](assets/pdes/setup_1.jpg)

热方程写作

$$
\frac{\partial u}{\partial t}=\alpha\frac{\partial^2 u}{\partial x^2}.
$$

左边是某点温度随时间的变化率；右边是温度分布在该点的弯曲程度。若该点比邻居冷，二阶导数为正，温度上升；比邻居热则下降。

## 边界与初始条件

PDE 需要初始条件 $u(x,0)$ 和边界条件（两端温度固定、绝热、周期等）。不同的边界条件选出不同的解；没有边界条件，解通常不唯一。

![边界条件](assets/pdes/represent_1.jpg)

## 三类基本方程

- **热方程**：$u_t=\alpha u_{xx}$，描述扩散和 smoothing；
- **波动方程**：$u_{tt}=c^2u_{xx}$，描述振动和传播；
- **拉普拉斯方程**：$\nabla^2u=0$，描述稳态（没有时间变化）。

## 离散化

把空间切成网格，用差分近似二阶导数：

$$
\frac{\partial^2 u}{\partial x^2}\approx\frac{u_{i+1}-2u_i+u_{i-1}}{(\Delta x)^2}.
$$

再对时间用欧拉步进，就得到可编程模拟的更新规则。网格越细，模拟越接近连续 PDE，但计算量越大。

![离散网格](assets/pdes/discrete_1.jpg)

## 线性与叠加

热方程、波动方程、拉普拉斯方程都是线性的：两个解相加仍是解。这让我们能把复杂初始条件拆成简单模式（如正弦波），分别演化后再叠加。

---

来源：[But what is a partial differential equation?](https://www.3blue1brown.com/lessons/pdes) · 3Blue1Brown · 中文精读版。
