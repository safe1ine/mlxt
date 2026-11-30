# 通过几何理解导数公式

这一章不靠死记公式，而是用面积、体积和图形的变化，直观地推出平方、立方、幂函数、倒数和根号函数的导数。

*2017 年 4 月 30 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 从 $x^2$ 开始

把 $x^2$ 看成一个边长为 $x$ 的正方形的面积。给 $x$ 增加一点点 $dx$，正方形会多出两条细长条和一个很小的角块：

$$
d(x^2)\approx x\,dx+x\,dx+(dx)^2.
$$

忽略二阶小量 $(dx)^2$，得到

$$
d(x^2)\approx 2x\,dx,
\qquad
\frac{d}{dx}x^2=2x.
$$

![正方形面积的变化](assets/derivatives-power-rule/2.08-alt.svg)

几何直观很清楚：边长增加一点，面积增加的主要部分是两条边上的长条，每条面积 $x\,dx$。

## 从 $x^3$ 到 $x^n$

把 $x^3$ 看成立方体的体积。边长增加 $dx$，新增的部分是三块薄板、三条细棱和一个角块；主导项是三块面积为 $x^2$ 的薄板：

$$
d(x^3)\approx 3x^2\,dx,
\qquad
\frac{d}{dx}x^3=3x^2.
$$

![立方体体积的变化](assets/derivatives-power-rule/4.55.svg)

同样的模式推广到 $n$ 维：

$$
\frac{d}{dx}x^n=n x^{n-1}.
$$

可以把 $x^n$ 想成 $n$ 维「超立方体」的体积；增加边长时，有 $n$ 个面各自贡献一个 $x^{n-1}\,dx$。

![幂函数的模式](assets/derivatives-power-rule/8.11-9.35-base-cases.svg)

## 负指数与 $1/x$

对 $x^{-1}=1/x$，公式仍然成立：

$$
\frac{d}{dx}x^{-1}=-x^{-2}=-\frac{1}{x^2}.
$$

也可以用几何方式理解：把 $1/x$ 看成面积为 $1$ 的长方形的另一边；当 $x$ 增加时，另一边必须缩短，二者变化量之间成反比。

![1/x 的几何](assets/derivatives-power-rule/10.51.svg)

## 根号函数

对 $\sqrt{x}=x^{1/2}$，用幂法则：

$$
\frac{d}{dx}x^{1/2}=\frac12x^{-1/2}
=\frac{1}{2\sqrt{x}}.
$$

![根号函数的切线](assets/derivatives-power-rule/12.34.svg)

在 $x=0$ 附近，这个导数趋向无穷大；这与 $\sqrt{x}$ 在原点处竖直的切线相符。

## 小结

这一章的核心不是记住一串公式，而是看到它们共同的来源：

$$
\frac{d}{dx}x^n=n x^{n-1}.
$$

无论 $n$ 是正整数、负数还是分数，几何上的「边界变化」都给出同一个模式。理解了这一点，幂法则就不再是孤立的记忆项，而是「维度增加时，边界如何贡献变化」的统一描述。

---

来源：[Derivative formulas through geometry](https://www.3blue1brown.com/lessons/derivatives-power-rule) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
