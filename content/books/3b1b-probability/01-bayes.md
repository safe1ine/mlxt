# 贝叶斯定理：信念的几何

看到新证据后，原来的判断应该改变多少？贝叶斯定理给出精确答案：后验概率正比于先验乘以似然。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 条件概率

$P(A\mid B)$ 表示「在 $B$ 发生的条件下，$A$ 发生的概率」。它定义为

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)},
$$

前提是 $P(B)>0$。

## 贝叶斯定理

由条件概率的对称性，可以得到

$$
P(H\mid E)=\frac{P(E\mid H)\,P(H)}{P(E)}.
$$

- $P(H)$：**先验**，看到证据前对假设的信念；
- $P(E\mid H)$：**似然**，假设为真时证据出现的概率；
- $P(E)$：**证据**，无论假设真假，证据出现的总概率；
- $P(H\mid E)$：**后验**，看到证据后的更新信念。

![先验](assets/bayes-theorem/prior.jpg)

![似然](assets/bayes-theorem/likelihood.jpg)

![后验](assets/bayes-theorem/posterior.jpg)

## 几何理解

把样本空间想成一块面积。假设 $H$ 占一块区域，$E$ 占另一块；两者的交集是「假设为真且证据出现」的区域。贝叶斯定理说的就是：

$$
\text{后验}=\frac{\text{交集面积}}{\text{证据面积}}.
$$

这解释了为什么先验很重要：即使证据在假设下很常见，如果假设本身很罕见，后验也可能很小。

![贝叶斯几何](assets/bayes-theorem/bayes-geometric.jpg)

## 一个直觉例子

假设某种病在人群中患病率是 $1\%$。检测的灵敏度是 $90\%$（有病时阳性），特异度是 $90\%$（没病时阴性）。如果一个人检测阳性，他真正有病的概率是多少？

用贝叶斯：

$$
P(\text{病}\mid+)=\frac{0.9\times0.01}{0.9\times0.01+0.1\times0.99}
\approx0.083.
$$

只有约 $8.3\%$。这就是下一章要展开的「基础率谬误」：检测阳性不等于高概率患病，因为健康人基数太大。

## 小结

贝叶斯定理不是一条需要死记的公式，而是一个更新规则：**先验 × 似然，再归一化。** 它把「新证据应该让信念改变多少」变成可计算的问题。

---

来源：[Bayes theorem, the geometry of changing beliefs](https://www.3blue1brown.com/lessons/bayes-theorem) · 3Blue1Brown · 中文精读版。
