# 极限、洛必达法则与 ε-δ 定义

导数的定义里有一个「让 h 趋近于 0」的极限。这一章解释极限的严格含义、为什么它不是一个可以随便代入的算术，以及洛必达法则从何而来。

*2017 年 5 月 4 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 导数的正式定义

对函数 $f(x)$，在 $x$ 处的导数定义为

$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}.
$$

这里 $h$ 不是 $0$，而是「越来越接近 $0$」的一个小量。我们关心的是：当 $h$ 变小时，这个比值趋向哪个数。

![给输入一个小增量](assets/limits/derivative-dx-nudge.svg)

![增量越来越小](assets/limits/derivative-dx-smaller-nudge.svg)

如果直接令 $h=0$，分子分母都变成 $0$，什么都得不到。极限的意义，是绕过这个「$0/0$」，看比值在 $h$ 接近 $0$ 时的趋势。

![导数定义的极限](assets/limits/derivative-definition-limit-dx.svg)

## ε-δ 的严格含义

「$h$ 趋近于 $0$」听起来模糊，数学家把它写成 $\varepsilon$-$\delta$ 语言：

> 对任意 $\varepsilon>0$，存在 $\delta>0$，使得只要 $0<|h|<\delta$，就有 $\left|\frac{f(x+h)-f(x)}{h}-L\right|<\varepsilon$。

这时我们说极限是 $L$。$\varepsilon$ 是允许的误差，$\delta$ 是为达到这个误差需要把 $h$ 控制得多小。这个定义不要求 $h$ 真的等于 $0$，也不要求我们「无限靠近」；它只要求：**无论你给多小的误差，我都能找到一个足够小的邻域。**

## 洛必达法则

当极限出现 $\frac00$ 或 $\frac{\infty}{\infty}$ 时，可以使用洛必达法则：

$$
\lim_{x\to a}\frac{f(x)}{g(x)}
=\lim_{x\to a}\frac{f'(x)}{g'(x)},
$$

前提是右边的极限存在（或为 $\pm\infty$），且 $f,g$ 在 $a$ 附近可导、$g'(x)\neq0$。

它的直觉是：在 $a$ 附近，两个函数都近似于各自的切线；当两者都趋近于 $0$ 时，比值的极限由「一阶变化率」决定，而不是由函数值本身决定。

## 为什么需要极限

极限不只是为了给导数下一个漂亮定义。它让「瞬时速度」「切线斜率」「曲线下的面积」这些看似矛盾的对象的严格意义成为可能，也为连续性、级数、积分和微分方程提供基础。

![指数函数的局部放大](assets/limits/exponential-function-zoom.svg)

如果没有极限，我们只能在「$h$ 很小」的近似里打转；有了极限，才能说某个量**精确地**等于某个值。微积分的力量，正是建立在「用越来越好的近似逼近精确值」这件事上。

---

来源：[Limits, L'Hôpital's rule, and epsilon delta definitions](https://www.3blue1brown.com/lessons/limits) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
