# 贝叶斯定理的快速证明

贝叶斯定理为什么成立？只需要一个恒等式：两个条件概率从不同方向计算同一个交集。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 交集的两个算法

对事件 $A,B$：

$$
P(A\cap B)=P(A\mid B)P(B)=P(B\mid A)P(A).
$$

两边相等，于是

$$
P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}.
$$

这就是贝叶斯定理。它没有引入新假设，只是把同一个交集用两种方式写出来。

## 全概率公式

分母 $P(B)$ 常常通过全概率公式计算：

$$
P(B)=\sum_i P(B\mid A_i)P(A_i),
$$

其中 $A_i$ 是互斥且完备的情形。

## 常见误解

$P(A\mid B)$ 和 $P(B\mid A)$ 不是一回事。检测阳性时患病的概率，不等于患病时检测阳性的概率；两者相差一个先验比。

## 一句话总结

贝叶斯定理是「交集对称」的直接结果：先固定 $B$ 看 $A$，和先固定 $A$ 看 $B$，算的是同一块面积。

---

来源：[The quick proof of Bayes' theorem](https://www.3blue1brown.com/lessons/bayes-theorem-quick) · 3Blue1Brown · 中文精读版。
