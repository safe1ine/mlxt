# 高斯积分：π 为什么出现在正态分布里

正态分布的公式里有根号 2π。这个 π 不是硬塞进去的，而是来自高斯积分。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 高斯积分

$$
\int_{-\infty}^{\infty}e^{-x^2}\,dx=\sqrt\pi.
$$

证明的巧妙之处是把一维积分平方，变成二维平面上的积分：

$$
\left(\int e^{-x^2}dx\right)^2
=\iint e^{-(x^2+y^2)}\,dx\,dy.
$$

换成极坐标，$x^2+y^2=r^2$，面积元变成 $r\,dr\,d\theta$，积分分离并算出 $\pi$。

## 正态分布

均值为 $\mu$、方差为 $\sigma^2$ 的正态分布密度是

$$
f(x)=\frac1{\sqrt{2\pi\sigma^2}}
\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right).
$$

前面的系数保证整条曲线下的面积为 $1$。

## 为什么重要

高斯积分是正态分布归一化的关键，也是傅里叶变换、热方程和概率论里反复出现的基本积分。$\pi$ 的出现，来自二维平面的旋转对称性。

---

来源：[Why π is in the normal distribution](https://www.3blue1brown.com/lessons/gaussian-integral) · 3Blue1Brown · 中文精读版。
