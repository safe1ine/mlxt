# 克拉默法则的几何解释

克拉默法则是什么，以及它为什么成立的几何理由。

Jerry：你疯了！Kramer：是吗？还是我太清醒，让你脑子炸了？Jerry：不可能！Kramer：是吗？！还是太可能，让你的头转得像陀螺？

前面一章讲线性方程组，但略过了“实际计算解”的讨论。数值计算通常交给电脑；不过深挖一些计算方法，是检验你是否真正理解的好方式，因为这里才是见真章的地方。

![原站插图](assets/cramers-rule/read-001.svg)

这里讲一种求解方法背后的几何：克拉默法则。需要行列式、点积、线性方程组的基础；不熟就回去补。

先说清楚：克拉默法则不是解线性方程组的最好方法。高斯消元通常更快，尤其大矩阵。那为什么学？

把它当作一次文化远足：这是加深理论理解的有益练习，把行列式、线性方程组等思想联系起来。而且纯从艺术角度，最终结果比高斯消元漂亮得多。

设置：两个未知数 $x,y$、两个方程的线性方程组。原则上，更大规模、未知数等于方程数也适用；但小例子更好在脑中保持。

![原站插图](assets/cramers-rule/read-002.svg)

前面讲过，可以几何地看成一个已知矩阵变换未知向量：

$$
\begin{bmatrix}x\\y\end{bmatrix}
$$

输出已知，这里是：

$$
\begin{bmatrix}-4\\-2\end{bmatrix}
$$

矩阵的列告诉你变换如何作用，每列是输入空间基向量的落点。

![原站插图](assets/cramers-rule/read-003.svg)

这是一个谜题：哪个输入：

$$
\begin{bmatrix}x\\y\end{bmatrix}
$$

会给出这个输出：

$$
\begin{bmatrix}-4\\-2\end{bmatrix}
$$

![原站插图](assets/cramers-rule/read-004.svg)

## 假设行列式非零

答案取决于变换是否把空间压到更低维，即行列式是否为 0。若是，可能没有输入落在给定输出上，也可能有一大堆输入落在上面。

![原站插图](assets/cramers-rule/read-005.svg)

![原站插图](assets/cramers-rule/read-006.svg)

本章只看非零行列式的情形：输出仍张成原来的 $n$ 维空间；每个输入落在唯一输出，每个输出有唯一输入。

![原站插图](assets/cramers-rule/read-007.svg)

![原站插图](assets/cramers-rule/read-008.svg)

一种看法：已知输出向量是矩阵列的某个线性组合：

$$
x\cdot(\hat{\imath}\text{ 的落点})+y\cdot(\hat{\jmath}\text{ 的落点})
$$

但想算出 $x,y$ 到底是多少。

![原站插图](assets/cramers-rule/read-009.svg)

### 用基向量做点积？

先看一个错误但方向正确的想法。

神秘输入向量的 $x$ 坐标，等于它与 $\hat{\imath}$ 的点积；$y$ 坐标等于与 $\hat{\jmath}$ 的点积。

![原站插图](assets/cramers-rule/read-010.svg)

也许你希望变换后，神秘向量与变换后基向量的点积，仍是这些坐标 $x,y$。

![原站插图](assets/cramers-rule/read-011.svg)

那就太好了，因为变换后的基向量已知。但问题是一个大问题：根本不成立！对大多数线性变换，变换前后的点积差别很大。

例如，两个大体同向、点积为正的向量，可能在变换中被拉开，变成点积为负。

![原站插图](assets/cramers-rule/read-012.svg)

同样，如果原本垂直、点积为 0（比如两个基向量），变换后不保证仍垂直、点积仍为 0。

![原站插图](assets/cramers-rule/read-013.svg)

例子里点积显然不保持；大多数向量被拉伸，点积变大。实际上，保持点积的变换特殊到有专门名字：正交变换。它让所有基向量保持单位长度且相互垂直。

![原站插图](assets/cramers-rule/read-014.svg)

通常把它想成旋转矩阵，对应无拉伸、压缩、形变的刚体运动。

用正交矩阵解线性方程组很容易：点积保持，所以输出向量与矩阵各列的点积，等于输入向量与各基向量的点积，也就是输入向量的坐标。

在这个非常特殊的情况下，$x$ 是第一列与输出向量的点积，$y$ 是第二列与输出向量的点积。

![原站插图](assets/cramers-rule/read-015.svg)

### 更好的方法

虽然这个想法对大多数线性方程组失效，但它指向一个值得寻找的东西：输入向量的坐标，有没有另一种几何理解，在变换后保持不变？

如果你一直在想行列式，可能会想到：取第一个基向量 $\hat{\imath}$ 与神秘输入向量：

$$
\begin{bmatrix}x\\y\end{bmatrix}
$$

定义的平行四边形。面积等于底 1 乘垂直于底的高，而高正是输入向量的 $y$ 坐标。

![原站插图](assets/cramers-rule/read-016.svg)

用平行四边形面积描述 $y$ 坐标，绕得有点远；但先跟着走。

更准确地说，应取有符号面积，按行列式视频的意义。这样 $y$ 坐标为负的向量，对应负面积。

![原站插图](assets/cramers-rule/read-017.svg)

对称地，看向量与第二个基向量 $\hat{\jmath}$ 张成的平行四边形，面积是向量的 $x$ 坐标。用面积表示 $x$ 坐标很怪，但马上会看到好处。

![原站插图](assets/cramers-rule/read-018.svg)

三维中：通常想某坐标（比如 $z$ 坐标），会与第三个标准基向量 $\hat{k}$ 做点积。但也可以考虑它与另外两个基向量 $\hat{\imath},\hat{\jmath}$ 形成的平行六面体。

![原站插图](assets/cramers-rule/read-019.svg)

把 $\hat{\imath},\hat{\jmath}$ 张成的面积 1 正方形当底，体积等于高，也就是向量的第三个坐标。

![原站插图](assets/cramers-rule/read-020.svg)

同样，任何其他坐标都可以用“该向量与除目标基向量外的所有基向量形成的平行六面体体积”来理解。

![原站插图](assets/cramers-rule/read-021.svg)

![原站插图](assets/cramers-rule/read-022.svg)

更准确地说，应谈有符号体积，按行列式视频的意义：三个向量的顺序重要，使用右手定则。这样负坐标也说得通。

### 跟着它走进输出空间

为什么把坐标想成面积和体积？施加矩阵变换后，平行四边形面积不会保持不变，可能被缩放。但行列式的关键思想是：所有面积都按同一倍数缩放，即变换矩阵的行列式。

![原站插图](assets/cramers-rule/read-023.svg)

例如，第一个基向量落点（矩阵第一列）与变换后的神秘向量张成的平行四边形，面积是多少？

它是之前那个平行四边形的变换版本，原面积是神秘输入向量的 $y$ 坐标。所以新面积等于变换行列式乘该值。

![原站插图](assets/cramers-rule/read-024.svg)

于是神秘输入向量的 $y$ 坐标，等于“矩阵第一列与输出向量张成的平行四边形面积”除以整个变换的行列式。

$$
y=\frac{\text{面积}}{\det(A)}
$$

怎么得到这个面积？已知神秘输入向量的落点坐标——这正是线性方程组的输出。所以构造一个矩阵：第一列与原矩阵相同，第二列是输出向量，取行列式。

![原站插图](assets/cramers-rule/read-025.svg)

看！只用输出空间的数据——矩阵的列和输出向量坐标——就恢复了神秘输入向量的 $y$ 坐标。

同样，可以恢复 $x$ 坐标。看之前定义的、编码 $x$ 坐标的平行四边形：由输入向量与 $\hat{\jmath}$ 张成。它的变换版本由输出向量与矩阵第二列张成，面积也被矩阵行列式乘过。

![原站插图](assets/cramers-rule/read-026.svg)

神秘输入向量的 $x$ 坐标，等于这个面积除以变换行列式。和前面类似，可以构造新矩阵：第一列是输出向量，第二列与原矩阵相同，取行列式。

![原站插图](assets/cramers-rule/read-027.svg)

再次，只用输出空间的数据——原线性方程组中看到的数——就恢复了神秘输入向量的 $x$ 坐标。这个求解公式就叫克拉默法则。

### 检验

代入数字检验。上面修改后的矩阵的行列式是 $4+2=6$，下面的行列式是 $2$，所以 $x$ 坐标应为 3。

$$
x=\frac{\text{面积}}{\det(A)}=\frac{\det\left(\begin{bmatrix}4&-1\\2&1\end{bmatrix}\right)}{\det\left(\begin{bmatrix}2&-1\\0&1\end{bmatrix}\right)}=\frac{(4)(1)-(-1)(2)}{(2)(1)-(-1)(0)}=\frac{6}{2}=3
$$

回看输入向量，$x$ 坐标确实是 3。

![原站插图](assets/cramers-rule/read-028.svg)

同样，克拉默法则给出 $y$ 坐标：

$$
y=\frac{\text{面积}}{\det(A)}=\frac{\det\left(\begin{bmatrix}2&4\\0&2\end{bmatrix}\right)}{\det\left(\begin{bmatrix}2&-1\\0&1\end{bmatrix}\right)}=\frac{(2)(2)-(4)(0)}{(2)(1)-(-1)(0)}=\frac{4}{2}=2
$$

而输入向量的 $y$ 坐标确实是 2。

### 二维问题

满足下面线性方程组的向量是什么？

$$
\begin{bmatrix}1&3\\-2&0\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}5\\2\end{bmatrix}
$$

- $\begin{bmatrix}2\\-1\end{bmatrix}$
- $\begin{bmatrix}0\\1\end{bmatrix}$
- $\begin{bmatrix}1\\3\end{bmatrix}$
- $\begin{bmatrix}-1\\2\end{bmatrix}$

满足下面线性方程组的向量是什么？

$$
\begin{bmatrix}1&2\\-1&1\end{bmatrix}
\begin{bmatrix}x\\y\end{bmatrix}
=
\begin{bmatrix}8\\1\end{bmatrix}
$$

- $\begin{bmatrix}3\\-3\end{bmatrix}$
- $\begin{bmatrix}2\\1\end{bmatrix}$
- $\begin{bmatrix}1\\3\end{bmatrix}$
- $\begin{bmatrix}2\\3\end{bmatrix}$

### 三维

![原站插图](assets/cramers-rule/read-029.svg)

三维情况类似，强烈建议你停下来自己推。这里先给你一点推动力。

![原站插图](assets/cramers-rule/read-030.svg)

已知 $3\times3$ 矩阵变换和输出向量（线性方程组右边），想知道哪个输入向量落在输出上。

例如，把输入向量的 $z$ 坐标想成 $\hat{\imath},\hat{\jmath}$ 与神秘输入向量张成的平行六面体体积。变换后，这个体积怎样？怎么算新体积？

![原站插图](assets/cramers-rule/read-031.svg)

真的，停下来把推广到高维的细节想清楚：为更大线性方程组的每个解坐标找表达式。自己思考一般情形并说服自己，才是学习发生的地方，远胜于被动再看一遍课。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Cramer's rule, explained geometrically](https://www.3blue1brown.com/lessons/cramers-rule) · 3Blue1Brown · 中文翻译。

