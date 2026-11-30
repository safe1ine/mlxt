# 自然常数 e 的特殊之处

为什么自然常数 e 这么重要？这一章从指数增长出发，说明它是「导数等于自身」的那个底数，并解释自然对数为什么自然。

*2017 年 5 月 2 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 指数增长

考虑一个按固定比例增长的量，例如细菌种群。若每个个体在单位时间内按相同比例繁殖，种群大小可以写成

$$
N(t)=N_0\,a^t,
$$

其中 $a>0$ 是每个单位时间的增长倍数。

![指数增长](assets/eulers-number/base-2-plot.svg)

指数函数的特殊之处在于：**它的变化率与当前值成正比**。种群越大，增长得越快；这正是「指数增长」的含义。

## 指数函数的导数

对 $a^t$ 求导，会得到

$$
\frac{d}{dt}a^t=k\,a^t,
$$

其中比例常数 $k$ 只依赖于底数 $a$，与 $t$ 无关。也就是说，指数函数的导数仍然是同一个指数函数，只是乘了一个常数。

![底数为 2 时的斜率](assets/eulers-number/base-2-derivative-setup.svg)

底数不同，常数 $k$ 不同。底数越大，增长越快，$k$ 也越大。

![不同底数的指数函数](assets/eulers-number/base-1-through-10.svg)

## 找到 e

在所有底数中，有一个特别的底数，使这个比例常数恰好等于 $1$：

$$
\frac{d}{dt}e^t=e^t.
$$

这个底数就是**自然常数**

$$
e\approx2.718281828\ldots
$$

![e 的斜率等于自身](assets/eulers-number/eulers-number-value-derivative.svg)

也就是说，$e^t$ 是唯一（差一个常数倍）「导数等于自身」的指数函数。这个性质让 $e$ 成为微积分里最自然的底数。

## 自然对数

$e^t$ 的反函数是自然对数 $\ln x$。因为指数函数把加法变成乘法：

$$
e^{s+t}=e^s e^t,
$$

对数则把乘法变回加法：

$$
\ln(xy)=\ln x+\ln y.
$$

![指数与对数互为反函数](assets/eulers-number/natural-logarithm-and-exponential-functions.svg)

对 $\ln x$ 求导，可以得到

$$
\frac{d}{dx}\ln x=\frac1x.
$$

这个结果可以从反函数关系推出：若 $y=\ln x$，则 $x=e^y$，两边对 $x$ 求导，$1=e^y\frac{dy}{dx}=x\frac{dy}{dx}$，所以 $\frac{dy}{dx}=1/x$。

## 为什么是 e

$e$ 不是人为规定的「漂亮数字」，而是由「导数等于自身」这个性质唯一确定的底数。它把指数增长、复利、自然对数和微积分联系在一起。

![e 与 2 的对比](assets/eulers-number/base-2-and-e.svg)

在后续课程里，$e$ 会反复出现：解微分方程、描述振荡、计算连续复利、研究概率分布，都离不开它。理解 $e$ 的关键，不是记住 $2.718\ldots$，而是记住它所满足的那条微分关系。

---

来源：[What's so special about Euler's number e?](https://www.3blue1brown.com/lessons/eulers-number) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
