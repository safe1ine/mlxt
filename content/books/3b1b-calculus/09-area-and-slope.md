# 面积与斜率有什么关系

这一章用一个看似简单的问题——函数在区间上的平均值——把「面积」和「斜率」再次联系起来，并说明积分为什么能表示平均高度。

*2017 年 5 月 6 日 · 3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 平均高度

给定一个函数 $f(x)$，它在区间 $[a,b]$ 上的「平均高度」应该怎么定义？如果函数是常数，答案显然就是这个常数；如果函数上下起伏，就需要把它的所有取值平均起来。

一个自然的想法是：把曲线下的面积，平均摊到整个区间宽度上：

$$
\bar f=\frac{1}{b-a}\int_a^b f(x)\,dx.
$$

也就是说，**平均高度 = 总面积 ÷ 区间宽度**。这等价于找一个高度为 $\bar f$ 的矩形，使它的面积与曲线下面积相同。

![平均高度的直觉](assets/area-and-slope/quick-intuition.svg)

## 正弦函数的平均

以 $\sin x$ 在 $[0,\pi]$ 上为例。曲线下的面积是 $2$，区间宽度是 $\pi$，所以平均高度是 $2/\pi$。这个值约等于 $0.637$，比最大值 $1$ 小，比最小值 $0$ 大，符合直觉。

![正弦曲线下的面积](assets/area-and-slope/average-height-of-sine-from-0-to-pi.svg)

如果换成一天中的日照时间，函数会随季节变化；平均日照就是全年日照总量除以天数。积分给出的正是这种「连续平均」。

![日照的平均](assets/area-and-slope/average-height-of-sine-daylight-example.svg)

## 面积函数与斜率

设

$$
A(x)=\int_a^x f(t)\,dt.
$$

前面已经看到 $A'(x)=f(x)$。所以面积函数的斜率，就是原函数的高度。反过来，如果我们知道某个函数的斜率，就能通过积分还原它的面积（差一个常数）。

![面积与斜率](assets/area-and-slope/computing-a-result-visualize-change-of-height-and-area.svg)

这也解释了为什么「平均高度」可以写成积分：它本质上是在用面积函数的斜率信息，恢复函数在区间上的整体水平。

## 另一种视角

把区间分成许多小段，每段取一个函数值，再求平均；当小段越来越细，离散平均就趋近于积分平均。

![离散平均到连续平均](assets/area-and-slope/another-perspective.svg)

如果函数有正有负，积分会把负值算作负面积；这时的「平均」也会带上符号。处理实际问题时，常常需要先取绝对值，或者分别处理正负部分。

## 推广

这个想法可以推广到任意连续函数：

$$
\bar f=\frac{1}{b-a}\int_a^b f(x)\,dx,
\qquad
\int_a^b \big(f(x)-\bar f\big)\,dx=0.
$$

第二式说：高于平均值的部分和低于平均值的部分，带符号面积正好抵消。这是「平均」的另一种定义方式。

![平均值与带符号面积](assets/area-and-slope/generalize-signed-area.svg)

---

来源：[What does area have to do with slope?](https://www.3blue1brown.com/lessons/area-and-slope) · 3Blue1Brown · 中文精读版，仅用于非商业阅读。
