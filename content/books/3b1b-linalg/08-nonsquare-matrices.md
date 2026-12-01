# 非方阵：不同维度之间的变换

如何把非方阵看成变换？

“这次测验，我让大家求一个 $2\times3$ 矩阵的行列式。令我忍俊不禁的是，有些人真的尝试了。”

—— 线性代数教授

前面讨论线性变换，基本只讲二维到二维（$2\times2$ 矩阵）或三维到三维（$3\times3$ 矩阵）。现在你已有足够的背景，可以自己思考这类问题；不过我们还是先一起把它讲一遍，给一点思路上的起步动力。

## 二维到三维

![原站插图](assets/nonsquare-matrices/read-001.svg)

谈论不同维度之间的变换完全合理，比如二维空间到三维空间。线性的条件仍是：网格线保持平行等距，原点映到原点。

![原站插图](assets/nonsquare-matrices/read-002.svg)

图中左边是输入空间（二维），右边是变换输出。我们没有像通常那样画出输入移动到输出，原因不只是视觉化上的偷懒；更值得强调的是，二维输入向量和三维输出向量是完全不同的东西，住在两个分离、不连通的空间里。

用矩阵编码这种变换，和以前一样：看每个基向量落在哪，把落点坐标写成矩阵的列。

![原站插图](assets/nonsquare-matrices/read-003.svg)

例如，当前变换把 $\hat{\imath}$ 送到：

$$
\begin{bmatrix}2\\-1\\-1\end{bmatrix}
$$

把 $\hat{\jmath}$ 送到：

$$
\begin{bmatrix}0\\1\\1\end{bmatrix}
$$

第一列表示 $\hat{\imath}$ 的落点，第二列表示 $\hat{\jmath}$ 的落点。

![原站插图](assets/nonsquare-matrices/read-004.svg)

因此这个矩阵有三行两列，标准术语叫“$3\times2$ 矩阵”。

![原站插图](assets/nonsquare-matrices/read-005.svg)

用上一章语言：这个矩阵的列空间（所有向量落点）是穿过三维原点的一张二维平面。但矩阵仍是满秩，因为列空间的维数等于输入空间的维数。

所以如果你在现实中看到一个 $3\times2$ 矩阵，就能知道它把二维映到三维：两列表示输入空间有两个基向量，三行表示每个基向量的落点用三个坐标描述。

![原站插图](assets/nonsquare-matrices/read-006.jpg)

反过来，一个 $2\times3$ 矩阵（两行三列）是什么意思？

## 二维到一维

![原站插图](assets/nonsquare-matrices/read-007.svg)

也可以有二维到一维的变换。一维空间就是数轴，所以这种变换接收二维向量，吐出数。

![原站插图](assets/nonsquare-matrices/read-008.svg)

由于画面被压扁得厉害，思考“网格线保持平行且等距”会有点乱；所以在二维到一维的情形下，理解线性变换与非线性变换之区别的直观方式是：一排等距排列的点映射到数轴上后仍然保持等距。

![原站插图](assets/nonsquare-matrices/read-009.svg)

这种变换用 $1\times2$ 矩阵编码，两列各只有一个数，分别表示 $\hat{\imath}$ 落到的数和 $\hat{\jmath}$ 落到的数。

![原站插图](assets/nonsquare-matrices/read-010.svg)

这其实是一类出奇有意义的变换，和下一章的点积密切相关。在那之前，鼓励你自己玩这个想法，思考矩阵乘法、线性方程组在不同维度变换语境中的含义。

## 致谢

感谢支持本课制作的赞助者。

---

来源：[Nonsquare matrices as transformations between dimensions](https://www.3blue1brown.com/lessons/nonsquare-matrices) · 3Blue1Brown · 中文翻译。

