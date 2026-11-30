# 高斯积分与概率密度

正态分布的公式里为什么有圆周率 π？连续随机变量的「概率」为什么用面积表示？这一章把高斯积分和概率密度放在一起解释。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 高斯积分

高斯积分是

$$
\int_{-\infty}^{\infty}e^{-x^2}\,dx=\sqrt\pi.
$$

证明的巧妙之处是把一维积分平方，变成二维平面上的积分：

$$
\left(\int e^{-x^2}dx\right)^2
=\iint e^{-(x^2+y^2)}\,dx\,dy.
$$

换成极坐标，$x^2+y^2=r^2$，面积元变成 $r\,dr\,d\theta$，积分可以分离并算出 $\pi$。这就是 $\pi$ 出现在正态分布里的原因。

## 正态分布

均值为 $\mu$、方差为 $\sigma^2$ 的正态分布密度是

$$
f(x)=\frac1{\sqrt{2\pi\sigma^2}}
\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right).
$$

前面的系数保证整条曲线下的面积为 $1$。

## 概率密度

对连续随机变量，$f(x)$ 不是「$X=x$ 的概率」，而是密度。区间概率是密度曲线下的面积：

$$
P(a\le X\le b)=\int_a^b f(x)\,dx.
$$

因此单个点的概率为零：

$$
P(X=x)=0.
$$

但「概率为零」不等于「不可能」：连续分布中每个具体值概率都是 0，可某个值总会出现。这是连续概率最反直觉、也最重要的一点。

## 小结

- 高斯积分给出 $\sqrt\pi$，解释了正态分布中的 $\pi$；
- 密度是「单位长度的概率」，概率是面积；
- 连续随机变量取单个值的概率为 0，但事件仍然可能发生。

---

来源：[Why π is in the normal distribution](https://www.3blue1brown.com/lessons/gaussian-integral)、[Why "probability of 0" does not mean "impossible"](https://www.3blue1brown.com/lessons/pdfs) · 3Blue1Brown · 中文精读版。
