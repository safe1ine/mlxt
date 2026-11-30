# 高斯 + 高斯 = 高斯

两个正态随机变量相加，结果仍然是正态分布。这一章解释均值、方差如何相加，以及为什么这个性质如此重要。

*3Blue1Brown · 中文精读版 · 根据 CC BY-NC-SA 4.0 许可翻译，非商业用途。*

## 结论

若

$$
X\sim\mathcal N(\mu_1,\sigma_1^2),\qquad
Y\sim\mathcal N(\mu_2,\sigma_2^2)
$$

且 $X,Y$ 独立，则

$$
X+Y\sim\mathcal N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2).
$$

均值相加，方差相加。

## 为什么

把两个高斯密度代入卷积公式：

$$
f_Z(z)=\int f_X(x)f_Y(z-x)\,dx.
$$

指数里的二次式可以配方，积分配方后仍然是高斯形式；前面的归一化系数也正好匹配。

## 与中心极限定理的联系

中心极限定理说，大量独立随机变量之和趋向高斯。高斯分布在这个运算下「封闭」：高斯加高斯还是高斯。这使它成为稳定分布，也让正态近似在反复卷积下保持不变。

## 直观理解

两个独立的误差源叠加，均值相加，波动（方差）相加。这就是为什么测量误差、噪声和许多自然波动常常可以用正态分布描述。

---

来源：[A pretty reason why Gaussian + Gaussian = Gaussian](https://www.3blue1brown.com/lessons/gaussian-convolution) · 3Blue1Brown · 中文精读版。
