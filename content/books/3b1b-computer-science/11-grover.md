# 量子计算与 Grover 算法

在 N 个选项中找一个满足条件的答案，经典计算机平均要试 N/2 次。Grover 算法用量子叠加和干涉，把次数降到约根号 N。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 量子比特

一个量子比特的状态是

$$
\alpha|0\rangle+\beta|1\rangle,
\qquad |\alpha|^2+|\beta|^2=1.
$$

测量时以概率 $|\alpha|^2$ 得到 0，以 $|\beta|^2$ 得到 1。多个量子比特可以处于所有基态的叠加。

## Grover 的两个步骤

1. **Oracle**：把目标状态的相位翻转（乘以 $-1$），其他状态不变；
2. **扩散操作**：关于平均振幅做反射，把目标状态的振幅放大。

重复约 $\frac{\pi}{4}\sqrt N$ 次后，测量得到目标状态的概率接近 1。

## 为什么是平方加速

经典搜索需要 $O(N)$ 次查询；Grover 需要 $O(\sqrt N)$ 次。对 $N=10^6$，从一百万次降到一千次，但并不是「瞬间遍历所有答案」。

## 重要限制

Grover 只给出平方加速，不能解决 NP 完全问题；它要求能够构造 oracle，且量子硬件需要低噪声和纠缠。对 256 位对称密钥，Grover 把有效安全级别降到 128 位。

---

来源：[But what is quantum computing? (Grover's Algorithm)](https://www.3blue1brown.com/lessons/grover) · 3Blue1Brown · 中文精读版。
