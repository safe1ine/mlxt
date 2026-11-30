# 链式法则与乘积法则的可视化

这一章用「小变化如何传播」来解释求导的四条基本规则：和、常数倍、乘积、复合。公式不再需要硬背，而是能从图形中读出来。

*2017 年 5 月 1 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 和法则

如果两个函数相加，输入的小变化会分别引起两个输出的变化，再把它们相加：

$$
\frac{d}{dx}\big(f(x)+g(x)\big)=f'(x)+g'(x).
$$

几何上，把两条曲线的高度相加，斜率也相加。

![和法则](assets/chain-rule-and-product-rule/sum-rule.svg)

## 常数倍

常数倍只是把输出整体拉伸，斜率也按同样倍数拉伸：

$$
\frac{d}{dx}\big(c\,f(x)\big)=c\,f'(x).
$$

![常数倍](assets/chain-rule-and-product-rule/constant-multiplication-area.svg)

## 乘积法则

乘积 $f(x)g(x)$ 可以看成一个矩形的面积：宽是 $f$，高是 $g$。当 $f$ 和 $g$ 都发生小变化时，矩形新增的面积由两部分组成：

$$
d(fg)\approx (df)g+f(dg).
$$

忽略两个小变化相乘的二阶项，就得到**乘积法则**：

$$
\frac{d}{dx}\big(f(x)g(x)\big)=f'(x)g(x)+f(x)g'(x).
$$

![乘积法则的面积解释](assets/chain-rule-and-product-rule/product-rule-example-area.svg)

![新增面积的两条边](assets/chain-rule-and-product-rule/product-rule-example-area-small-df.svg)

## 链式法则

复合函数 $f(g(x))$ 说的是：输入先经过 $g$，再经过 $f$。如果 $x$ 变化 $dx$，$g$ 的输出变化 $dg\approx g'(x)dx$；这个 $dg$ 又会让 $f$ 的输出变化 $df\approx f'(g(x))\,dg$。把两步接起来：

$$
\frac{d}{dx}f(g(x))=f'(g(x))\,g'(x).
$$

直观地说：**外层函数在「内层输出处」的斜率，乘以内层函数对输入的斜率。**

![链式法则的层层传递](assets/chain-rule-and-product-rule/chain-rule-x-1-2.svg)

![小变化如何穿过两层](assets/chain-rule-and-product-rule/chain-rule-dx.svg)

## 例子：$\sin^2(x)$

把 $\sin^2(x)$ 看成 $u^2$ 与 $u=\sin x$ 的复合：

$$
\frac{d}{dx}\sin^2(x)
=2\sin x\cdot\cos x.
$$

也可以把它看成 $\sin x\cdot\sin x$，用乘积法则得到同样结果：

$$
\frac{d}{dx}(\sin x\sin x)
=\cos x\sin x+\sin x\cos x
=2\sin x\cos x.
$$

![复合与乘积两种视角](assets/chain-rule-and-product-rule/exercise-1-chain-rule-unfolding.svg)

## 小结

四条规则都可以用同一句话概括：**看输入的小变化如何一步步传播到输出。**

- 相加：变化相加；
- 乘常数：变化按比例缩放；
- 相乘：一块变化乘另一块的当前值，再加上反过来的一块；
- 复合：外层斜率乘以内层斜率。

真正需要记住的不是四行公式，而是这种「变化传播」的图景。

---

来源：[Visualizing the chain rule and product rule](https://www.3blue1brown.com/lessons/chain-rule-and-product-rule) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
