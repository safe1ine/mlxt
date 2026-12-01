# 链式法则与乘积法则

微积分里的乘积法则和链式法则看起来像是凭空出现的，但有没有直觉理解？

使用链式法则像剥洋葱：一次处理一层；如果太大，你会开始流泪。

## 引言

前几课讲了简单函数的导数，比如 $x$ 的幂、$\sin x$、指数函数；目标是给出清晰图像或直觉，解释这些公式从哪来。

建模世界的大多数函数，都以某种方式混合、组合、调整这些简单函数。所以现在要理解更复杂组合的导数；同样，每条规则都要有清晰图像。

组合函数基本只有三种方式：相加、相乘、把一个放进另一个（复合）。减法其实就是把第二个乘 $-1$ 再相加；除法其实就是把函数塞进 $1/x$ 再相乘。

大多数函数只是这三种组合的层层叠加，可以变得非常庞大。只要知道导数如何应对这三种组合，就能一步步剥开。

所以问题是：已知两个函数的导数，它们的和、积、复合的导数是什么？

## 和法则

![原站插图](assets/chain-rule-and-product-rule/read-001.svg)

$f(x)=g(x)+h(x)$ 的导数加法法则。

和法则最简单，虽然念起来绕口：两个函数之和的导数，等于它们导数之和。但值得用例子热身，真正想清楚“对和求导”意味着什么；因为乘积和复合的导数模式没那么直接，需要这种更深的思考。

例如 $f(x)=\sin x+x^2$：对每个输入，把 $\sin x$ 与 $x^2$ 的值相加。

![原站插图](assets/chain-rule-and-product-rule/read-002.svg)

输入 $x=0.5$ 时，输出是蓝色条表示的 $\sin$ 图高度，加上绿色条表示的 $x^2$ 抛物线高度。

![原站插图](assets/chain-rule-and-product-rule/read-003.svg)

求导时，问输入稍微增加，比如到 $0.5+dx$，函数值变化 $df$ 是多少。

![原站插图](assets/chain-rule-and-product-rule/read-004.svg)

这样画出来，总高度变化就是 $\sin$ 图的变化 $d(\sin x)$ 加上 $x^2$ 的变化 $d(x^2)$。

![原站插图](assets/chain-rule-and-product-rule/read-005.svg)

所以 $df$ 是两个函数变化之和。

![原站插图](assets/chain-rule-and-product-rule/read-006.svg)

知道 $\sin$ 的导数是 $\cos$，所以微小变化 $d(\sin x)$ 约为 $\cos x\cdot dx$：与 $dx$ 成正比，比例常数是起点处的余弦。同理，$x^2$ 的导数是 $2x$，所以 $x^2$ 图高度变化约为 $2x\cdot dx$。

![原站插图](assets/chain-rule-and-product-rule/read-007.svg)

于是 $\frac{df}{dx}$，即和函数的微小变化除以造成它的 $x$ 微小变化，确实是：

$$
\frac{df}{dx}=\cos x+2x
$$

也就是各部分导数之和。

![原站插图](assets/chain-rule-and-product-rule/read-008.svg)

## 乘积法则

两个函数的乘积不一样。用微小扰动想一想。这里图像不是最好的可视化工具。数学中——各个层次都一样——处理两个东西的乘积时，把它理解成某种面积通常有帮助。

例如 $f(x)=\sin x\cdot x^2$，可以想象一个盒子，边长分别是 $\sin x$ 和 $x^2$。

![原站插图](assets/chain-rule-and-product-rule/read-009.svg)

这什么意思？因为它们是函数，边可以调整，取决于 $x$；把 $x$ 想成可以自由调节的数。

先感受一下：关注顶边，它随 $\sin x$ 变化。$x$ 从 0 增大，顶边长度增加到 1，因为 $\sin x$ 到峰值；之后 $\sin x$ 从 1 下降，顶边变短。高度则随 $x^2$ 变化。

所以 $f(x)$ 是这个盒子的面积。求导时，想 $x$ 增加 $dx$ 如何影响面积；面积变化就是 $df$。$x$ 的扰动使宽度变化 $d(\sin x)$，高度变化 $d(x^2)$。

![原站插图](assets/chain-rule-and-product-rule/read-010.svg)

这产生三块新面积：底部细矩形，面积是宽 $\sin x$ 乘薄高 $d(x^2)$；右侧细矩形，面积是高 $x^2$ 乘薄宽 $d(\sin x)$；角落还有一小块。角落可以忽略，因为面积最终正比于 $dx^2$，当 $dx\to0$ 时消失。

这和上一章 $x^2$ 图非常像。记住图中变化画得较粗以便看见；原则上 $dx$ 非常小，所以 $d(x^2)$ 和 $d(\sin x)$ 也非常小。

![原站插图](assets/chain-rule-and-product-rule/read-011.svg)

我们关心黄色高亮的两块小矩形带来的面积变化。

![原站插图](assets/chain-rule-and-product-rule/read-012.svg)

用已知导数：$d(x^2)=2x\,dx$，$d(\sin x)=\cos x\,dx$。

![原站插图](assets/chain-rule-and-product-rule/read-013.svg)

除以 $dx$，导数 $\frac{df}{dx}$ 是：

$$
\frac{df}{dx}=\sin x\cdot 2x+x^2\cdot\cos x
$$

即“左边函数乘右边导数，加上右边函数乘左边导数”。

![原站插图](assets/chain-rule-and-product-rule/read-014.svg)

这个推理适用于任意两个函数。

![原站插图](assets/chain-rule-and-product-rule/read-015.svg)

$f(x)=g(x)h(x)$ 的一般乘积法则。

一个常见口诀是“左 d 右，右 d 左”。在 $\sin x\cdot x^2$ 中，“左 d 右”是左函数 $\sin x$ 乘右函数导数 $2x$；“右 d 左”是右函数 $x^2$ 乘左函数导数 $\cos x$。

脱离情境，这规则有点怪；但想这个可调盒子，就能看到两项分别代表两块面积：“左 d 右”是底部矩形，“右 d 左”是右侧矩形。

## 常数乘法

顺便说，乘以常数，比如 $2\sin x$，会简单得多：导数就是常数乘函数导数，这里是 $2\cos x$。留给你停下来验证这合理。

一种验证方式：把常数乘函数看成矩形面积，宽等于函数，高等于常数。

![原站插图](assets/chain-rule-and-product-rule/read-016.svg)

给函数输入一个微小 $dx$，测量黄色高亮面积变化。

![原站插图](assets/chain-rule-and-product-rule/read-017.svg)

对 $g(x)=\sin x$、$c=2$，已知 $d(g(x))=\cos x\,dx$，所以面积变化 $df=2\cos x\,dx$。解出 $\frac{df}{dx}=2\cos x$。

## 链式法则

除了加法和乘法，另一种常见组合是函数复合。比如把 $x^2$ 塞进 $\sin x$，得到 $\sin(x^2)$；也就是 $x^2$ 的输出作为 $\sin$ 的输入。

这个新函数的导数是什么？

这里换一种可视化，强调创造性数学里有很多选择。画三条数轴：第一条放 $x$，第二条放 $x^2$，第三条放 $\sin(x^2)$。

![原站插图](assets/chain-rule-and-product-rule/read-018.svg)

也就是说，$x^2$ 把线 1 送到线 2，$\sin$ 把线 2 送到线 3。图中第一条线取 $x=0.5$，第二条线显示内层函数输出 $0.25$，第三条线显示 $\sin(0.25)\approx0.247$。

把 $x$ 移到 3，第二条线变成 9，第三条线变成 $\sin 9$。

![原站插图](assets/chain-rule-and-product-rule/read-019.svg)

求导时，再次想给 $x$ 一个微小 $dx$。可以想象 $x$ 从实际数 1.5 开始，$dx$ 是趋近 0 的小数，比如 0.1。

![原站插图](assets/chain-rule-and-product-rule/read-020.svg)

第二个值的变化，即 $dx$ 引起的 $x^2$ 变化，叫 $d(x^2)$，可展开为 $2x\,dx$。对具体输入，长度是 $2(1.5)dx$；但先保留 $d(x^2)$。进一步把 $x^2$ 命名为 $h$，于是这个扰动 $d(x^2)$ 就是 $dh$。

![原站插图](assets/chain-rule-and-product-rule/read-021.svg)

$\sin(h)$ 向左移动，而 $dh$ 向右，只说明变化 $d(\sin h)$ 是负数。

第三个值固定在 $\sin h$，变化是 $d(\sin h)$，由 $dh$ 引起。已知 $\sin$ 的导数是 $\cos$，所以：

$$
d(\sin h)=\cos h\cdot dh
$$

现在展开变换，把 $h$ 换成 $x^2$，$dh$ 换成 $d(x^2)$。底部扰动变成 $\cos(x^2)d(x^2)$，中间扰动是 $d(x^2)$。又知道 $d(x^2)=2x\,dx$，也代入图中。

![原站插图](assets/chain-rule-and-product-rule/read-022.svg)

$f(x)=\sin(x^2)$ 的导数，通过变换 $h=x^2$ 重新表达。

始终提醒自己这意味着什么。从 $x=1.5$ 出发，第三条线的扰动量约为 $\cos(1.5^2)\cdot2(1.5)$ 乘 $dx$；与 $dx$ 成正比，导数就是比例常数。

第三条线的扰动表示输入 $dx$ 引起的初始函数变化 $df$，整理得到：

$$
\frac{df}{dx}=\cos(x^2)\cdot2x
$$

![原站插图](assets/chain-rule-and-product-rule/read-023.svg)

注意：外层函数的导数，仍然代入未改变的内层函数，再乘内层函数的导数。

![原站插图](assets/chain-rule-and-product-rule/read-024.svg)

$\sin x$ 和 $x^2$ 没有特殊性。对两个函数 $g(x)$ 和 $h(x)$，复合函数 $g(h(x))$ 的导数是：

$$
\frac{d}{dx}g(h(x))=g'(h(x))\cdot h'(x)
$$

这就是“链式法则”。

![原站插图](assets/chain-rule-and-product-rule/read-025.svg)

$f(x)=g(h(x))$ 的链式法则。

注意，外层 $g$ 的导数写成 $\frac{d}{dh}$ 而不是 $\frac{d}{dx}$。符号上提醒你仍要把内层函数代入这个导数；同时它也反映外层导数真正代表什么。

回想三条数轴：对底部 $\sin$ 求导时，把扰动 $d(\sin)$ 展开为 $\cos(h)\cdot dh$。这是因为我们还不知道底部扰动如何依赖 $x$——这正是要解决的问题——但可以先对中间变量 $h$ 求导，把扰动表示成 $dh$ 的倍数；再展开 $dh$。

所以链式法则说的是：先看 $g$ 的微小变化与造成它的 $h$ 微小变化之比（$h$ 是喂给 $g$ 的值），再乘 $h$ 的微小变化与造成它的 $x$ 微小变化之比。

![原站插图](assets/chain-rule-and-product-rule/read-026.svg)

$dh$ 相消，得到最终输出微小变化与输入微小变化之比。这个相消不只是记号技巧，它真实反映微积分的微小扰动。

## 总结

处理复杂组合函数的导数，有三件基本工具：和法则、乘积法则、链式法则。知道规则是什么，和在最棘手情况下熟练应用，是两回事。

系列开头说过，但值得重复：看和读微积分的机械过程，永远不能替代自己练习、自己练出计算肌肉。我希望替你练，但球在你那边，朋友，去找练习。

我能提供、也希望已经提供的是：展示这些规则从哪来，它们不是要背、要反复操练的公式，而是你也能通过耐心思考导数含义发现的自然模式。

## 练习

### $\sin(x)^2$

有趣练习：想 $\sin(x)^2$ 的导数。先用链式法则，把它看成 $\sin x$ 塞进 $x^2$，外层导数乘内层导数。

再用乘积法则，把它看成 $\sin x\cdot\sin x$，并联系上一课 $x^2$ 的视觉图。这会加深对链式法则的感觉。

建立三条数轴表示复合。给输入 $x$ 一个 $dx$。记住关心 $df$，即底部数轴函数的变化。

![原站插图](assets/chain-rule-and-product-rule/read-027.svg)

把 $h=\sin x$ 代入复合，于是 $(\sin x)^2$ 变成 $h^2$。已知 $h^2$ 由 $dh$ 引起的变化是 $2h\,dh$。

![原站插图](assets/chain-rule-and-product-rule/read-028.svg)

展开复合，注意 $dh=\cos x\,dx$，因为 $\sin$ 的变化是 $d(\sin x)=\cos x\,dx$。

![原站插图](assets/chain-rule-and-product-rule/read-029.svg)

于是：

$$
df=2\sin x\cdot\cos x\,dx
$$

整理得导数：

$$
\frac{df}{dx}=2\sin x\cos x
$$

也可以用面积建模：把函数看成边长为 $\sin x$ 的正方形面积。

![原站插图](assets/chain-rule-and-product-rule/read-030.svg)

给输入 $x$ 一个 $dx$，出现三块新矩形。

![原站插图](assets/chain-rule-and-product-rule/read-031.svg)

由前面知道 $d(\sin x)=\cos x\,dx$。代入，右下角小矩形可忽略。

![原站插图](assets/chain-rule-and-product-rule/read-032.svg)

两边除以 $dx$，得到与链式法则相同的导数：

$$
\frac{df}{dx}=2\sin x\cos x
$$

**上一课**

![通过几何理解三角函数的导数](assets/chain-rule-and-product-rule/read-033.jpg)

通过几何理解三角函数的导数。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- $f(x)=g(x)+h(x)$ 的导数加法法则。
- $f(x)=g(x)h(x)$ 的一般乘积法则。
- $f(x)=g(h(x))$ 的链式法则。
- $\sin(h)$ 向左移动，而 $dh$ 向右，只说明 $d(\sin h)$ 是负数。
- $f(x)=\sin(x^2)$ 的导数，通过 $h=x^2$ 重新表达。

---

来源：[Visualizing the chain rule and product rule](https://www.3blue1brown.com/lessons/chain-rule-and-product-rule) · 3Blue1Brown · 中文翻译。

