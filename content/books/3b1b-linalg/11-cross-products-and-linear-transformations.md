# 从线性变换看叉积

叉积公式看起来像谜团，或某种疯狂巧合。但它不是。叉积与行列式之间有根本联系。

“从 Grothendieck 那里，我还学到不要以证明困难为荣：困难意味着我们没理解。目标是画出一幅风景，使证明在其中显而易见。”

—— Pierre Deligne

上一章讲如何计算两个三维向量的叉积 $\mathbf v\times\mathbf w$。做法很怪：写一个矩阵，第二列是 $\mathbf v$ 坐标，第三列是 $\mathbf w$ 坐标，第一列却放基向量 $\hat{\imath},\hat{\jmath},\hat{k}$，计算时把它们当数。

$$
\begin{bmatrix}v_1\\v_2\\v_3\end{bmatrix}\times\begin{bmatrix}w_1\\w_2\\w_3\end{bmatrix}=\det\left(\begin{bmatrix}\hat{\imath}&v_1&w_1\\\hat{\jmath}&v_2&w_2\\\hat{k}&v_3&w_3\end{bmatrix}\right)
$$

如果不管怪异，一路算下去，会得到某个常数乘 $\hat{\imath}$，加某个常数乘 $\hat{\jmath}$，加某个常数乘 $\hat{k}$，定义一个新三维向量。

$$
\mathbf p=\hat{\imath}\underbrace{(v_2w_3-v_3w_2)}_{\text{某个数}}+\hat{\jmath}\underbrace{(v_3w_1-v_1w_3)}_{\text{某个数}}+\hat{k}\underbrace{(v_1w_2-v_2w_1)}_{\text{某个数}}
$$

![原站插图](assets/cross-products-extended/read-001.svg)

然后学生通常被告知：直接相信这个结果向量具有以下几何性质。

- 它的长度等于 $\mathbf v$ 与 $\mathbf w$ 张成的平行四边形面积；
- 它的方向垂直于 $\mathbf v$ 和 $\mathbf w$；
- 这个方向遵循右手定则：食指指向 $\mathbf v$，中指指向 $\mathbf w$，伸出的拇指就指向这个新向量的方向。

![原站插图](assets/cross-products-extended/read-002.svg)

有暴力计算方法验证，但我想分享一条非常优雅的推理。它需要一些背景：第 6 章行列式、第 9 章对偶性。需要的话回去看。

## 变换光照下

回顾对偶性：任何从某空间到数轴的线性变换，都对应该空间中唯一向量；施加变换等于与该向量做点积。

![原站插图](assets/cross-products-extended/read-003.svg)

任何二维到一维的线性变换都对应某个向量。

数值上，因为这种变换由只有一行的矩阵描述，每列告诉基向量落到的数。用这个矩阵乘向量 $\mathbf v$，计算上等于把矩阵横过来得到的向量与 $\mathbf v$ 做点积。

![原站插图](assets/cross-products-extended/read-004.svg)

结论：在数学荒野中遇到一个到数轴的线性变换，就能把它匹配到某个向量，叫变换的“对偶向量”；施加变换等于与该向量点积。

## 想法

叉积给这个过程一个漂亮例子。需要一点功夫，但值得。我要定义一个三维到数轴的线性变换，它由两个向量 $\mathbf v,\mathbf w$ 定义。然后把这个变换与它在三维空间中的对偶向量对应起来，这个对偶向量就是 $\mathbf v\times\mathbf w$。理解这个变换，就能看清叉积的几何与计算之间的联系。

![原站插图](assets/cross-products-extended/read-005.svg)

先退一步：二维中，计算二维叉积要取一个矩阵的行列式，矩阵列是两向量坐标。没有基向量塞进矩阵的胡闹，只是普通行列式，返回数。几何上，它给出两向量张成的平行四边形面积，符号取决于定向。

![原站插图](assets/cross-products-extended/read-006.svg)

如果不知道三维叉积，你可能会想：取三个三维向量 $\mathbf u,\mathbf v,\mathbf w$，把坐标作为 $3\times3$ 矩阵的列，算行列式。第 6 章说过，几何上这给出三向量张成的平行六面体体积，符号取决于右手定则定向。

![原站插图](assets/cross-products-extended/read-007.svg)

当然，这不是三维叉积；真正的叉积取两个向量，吐出一个向量，而不是取三个向量吐一个数。但这个想法已经很接近。

![原站插图](assets/cross-products-extended/read-008.svg)

把第一个向量 $\mathbf u$ 看成变量，$\mathbf v,\mathbf w$ 固定。

![原站插图](assets/cross-products-extended/read-009.svg)

于是得到一个三维到数轴的函数：输入 $\mathbf u$，取矩阵行列式，矩阵第一列是 $\mathbf u$，另两列是固定向量 $\mathbf v,\mathbf w$。几何上，对任意输入 $\mathbf u$，考虑它和 $\mathbf v,\mathbf w$ 定义的平行六面体，返回其体积，符号取决于定向。而且这个函数是线性的。

![原站插图](assets/cross-products-extended/read-010.svg)

现在我们在数学荒野中有一个输出数的线性变换。对偶性该在脑中亮起了。要找描述这个变换的矩阵；因为三维到一维，它是 $1\times3$ 矩阵。也就是说，找 $1\times3$ 矩阵，使乘 $\mathbf u$ 的结果，等于把 $\mathbf u$ 放进一个 $3\times3$ 矩阵第一列（另两列是 $\mathbf v,\mathbf w$）后算行列式。

![原站插图](assets/cross-products-extended/read-011.svg)

用对偶性，把矩阵横过来，就是找特殊三维向量 $\mathbf p$，使 $\mathbf p\cdot\mathbf u$ 等于“把 $\mathbf u$ 放第一列算行列式”。

稍后讲几何，先看计算。$\mathbf p$ 与 $\mathbf u$ 的点积给出：

$$
(\text{某个东西})\cdot x+(\text{某个东西})\cdot y+(\text{某个东西})\cdot z
$$

其中 $x,y,z$ 是 $\mathbf u$ 的三个分量。那些“某个东西”就是 $\mathbf p$ 的坐标。把右边的行列式展开，可以整理成

$$
(v_2w_3-v_3w_2)\cdot x+(v_3w_1-v_1w_3)\cdot y+(v_1w_2-v_2w_1)\cdot z
$$

这就显示了那些“某个东西”究竟是什么。

![原站插图](assets/cross-products-extended/read-012.svg)

所以，那些“某个东西”的答案，就给出了我们要找的向量 $\mathbf p$ 的坐标。

![原站插图](assets/cross-products-extended/read-013.svg)

做过叉积计算的人会觉得很熟：把乘 $x,y,z$ 的常数项收集起来，和代入符号 $\hat{\imath},\hat{\jmath},\hat{k}$ 后看各系数聚集在哪个项上，没有区别。代入基向量只是信号：应把这三个系数解释为向量坐标。

![原站插图](assets/cross-products-extended/read-014.svg)

换句话说，这个古怪计算可以看成某个问题的答案：“哪个向量 $\mathbf p$ 具有这样的性质：与 $\mathbf u$ 点积，等于把 $\mathbf u$ 放进第一列（另两列是 $\mathbf v,\mathbf w$）后算行列式？”

![原站插图](assets/cross-products-extended/read-015.svg)

现在到最酷的部分，把它和前面叉积的几何理解连起来。再问同一个问题，但这次用几何回答：“哪个三维向量 $\mathbf p$ 具有这样的性质：与任意向量 $\mathbf u$ 点积，等于 $\mathbf u,\mathbf v,\mathbf w$ 定义的平行六面体的有符号体积？”

![原站插图](assets/cross-products-extended/read-016.svg)

即使图中把 $\mathbf u$ 画成：

$$
\begin{bmatrix}-2\\0\\3\end{bmatrix}
$$

让平行六面体有具体体积，仍要把 $\mathbf u$ 看成自由变化的变量。

记住点积的几何解释：把另一个向量投影到 $\mathbf p$，投影长度乘 $\mathbf p$ 长度。

![原站插图](assets/cross-products-extended/read-017.svg)

平行六面体体积可以这样看：取 $\mathbf v,\mathbf w$ 定义的平行四边形面积，乘以 $\mathbf u$ 垂直于该平面的分量长度（而不是 $\mathbf u$ 的总长度）。

![原站插图](assets/cross-products-extended/read-018.svg)

换句话说，我们的线性函数作用于给定向量，就是把它投影到垂直于 $\mathbf v,\mathbf w$ 的直线上，再乘 $\mathbf v,\mathbf w$ 平行四边形面积。但这等于与一个向量做点积：该向量垂直于 $\mathbf v,\mathbf w$，长度等于平行四边形面积！

![原站插图](assets/cross-products-extended/read-019.svg)

如果选对方向，点积为负的情况，正好对应 $\mathbf u,\mathbf v,\mathbf w$ 右手定则定向为负。例如，交换 $\mathbf v,\mathbf w$ 可快速反转定向，使平行六面体体积变号。

![原站插图](assets/cross-products-extended/read-020.svg)

所以刚找到一个向量 $\mathbf p$：与 $\mathbf u$ 点积，等于计算以 $\mathbf u,\mathbf v,\mathbf w$ 为列的 $3\times3$ 矩阵行列式！

![原站插图](assets/cross-products-extended/read-021.svg)

因此，前面用记号技巧算出的答案，必然对应这个向量。这就是计算与几何解释相关的根本原因！

## 结论

总结：我们定义了一个由 $\mathbf v,\mathbf w$ 决定的三维到数轴线性变换。

![原站插图](assets/cross-products-extended/read-022.svg)

然后从两个角度理解它的对偶向量——施加变换等于与该向量点积。

![原站插图](assets/cross-products-extended/read-023.svg)

一方面，计算角度得到“把 $\hat{\imath},\hat{\jmath},\hat{k}$ 放进第一列算行列式”的技巧。

![原站插图](assets/cross-products-extended/read-024.svg)

另一方面，几何角度推出对偶向量必须垂直于 $\mathbf v,\mathbf w$，长度等于两向量张成的平行四边形面积，方向由右手定则决定。

![原站插图](assets/cross-products-extended/read-025.svg)

两种方法都让我们比只看公式更深入理解 $\mathbf v\times\mathbf w$。

![原站插图](assets/cross-products-extended/read-026.svg)

接下来是线性代数两个重要概念：克拉默法则与基变换。

## 练习

![原站插图](assets/cross-products-extended/read-027.svg)

**第 1 题：** 右手定则是否确认，图中画出的叉积 $\mathbf v\times\mathbf w$ 是正确的？

- 是
- 否

**答案：** 否。把食指指向 $\mathbf v$、中指指向 $\mathbf w$，伸出的拇指所指的方向与图中画出的向量相反，所以图中的叉积方向画错了。

![原站插图](assets/cross-products-extended/read-028.svg)

**第 2 题：** 如上图所示，$\begin{bmatrix}0\\2\\-1\end{bmatrix}\times\begin{bmatrix}-2\\-1\\1\end{bmatrix}$ 等于多少？

- $\begin{bmatrix}1\\2\\4\end{bmatrix}$
- $\begin{bmatrix}1\\-2\\4\end{bmatrix}$
- $\begin{bmatrix}-1\\-2\\-4\end{bmatrix}$
- $\begin{bmatrix}-1\\-2\\4\end{bmatrix}$

**答案：** $\begin{bmatrix}1\\2\\4\end{bmatrix}$（第一项）。按分量计算：$2\cdot1-(-1)\cdot(-1)=1$，$(-1)\cdot(-2)-0\cdot1=2$，$0\cdot(-1)-2\cdot(-2)=4$。

## 致谢

感谢支持本课制作的赞助者。

## 图注

- 任何二维到一维线性变换都对应某个向量。
- 即使图中把 $\mathbf u$ 画成 $\begin{bmatrix}-2\\0\\3\end{bmatrix}$，让平行六面体有具体体积，仍要把 $\mathbf u$ 看成自由变量。
- 三维到一维线性变换。
- 变换的对偶向量。

---

来源：[Cross products in the light of linear transformations](https://www.3blue1brown.com/lessons/cross-products-extended) · 3Blue1Brown · 中文翻译。

