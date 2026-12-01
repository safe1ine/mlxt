# 非方阵：不同维度之间的变换

如何把非方阵理解成不同维度之间的变换？

*2016 年 8 月 16 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss · [观看视频](https://www.youtube.com/watch?v=v8VSDg_WQlA)*

> 这次小测，我让大家求一个 $2\times3$ 矩阵的行列式。让我觉得很好笑的是，你们当中居然真的有人试着去算了。
>
> \- 线性代数教授

到目前为止，我们讨论的线性变换，实际上只涉及「二维向量到二维向量」（用 $2\times2$ 矩阵表示），或者「三维向量到三维向量」（用 $3\times3$ 矩阵表示）。学到这里，你其实已经具备了独立思考下面这个问题的大部分背景；不过我们还是先聊一聊，给你一点思维上的推动。

## 从二维到三维

![二维到三维的变换](assets/nonsquare-matrices/2d-to-3d/TransformationFunction2dTo3d.svg)

讨论不同维度之间的变换，比如从二维空间到三维空间的变换，是完全合理的。同样，判断它是否线性，要看网格线是否保持平行且等距，以及原点是否映射到原点。

![输入空间与输出空间](assets/nonsquare-matrices/2d-to-3d/InputSpaceOutputSpace.svg)

图里左边是输入空间，也就是二维空间；右边是变换的输出。我们不像平常那样展示输入如何移动到输出，不只是因为偷懒；更值得强调的是：二维输入向量和三维输出向量是完全不同的东西，它们生活在两个彼此分离、互不相连的空间里。

用矩阵编码这种变换，做法和之前完全一样：看每个基向量落在哪里，把落点的坐标写成矩阵的列。

![输入空间与输出空间的基向量](assets/nonsquare-matrices/2d-to-3d/InputSpaceOutputSpaceBasisVectors.svg)

例如，看这个变换对应的矩阵：它把 $\hat{\imath}$ 送到 $\left[\begin{array}{c} 2 \\ -1 \\ -1 \end{array}\right]$，把 $\hat{\jmath}$ 送到 $\left[\begin{array}{c} 0 \\ 1 \\ 1 \end{array}\right]$。第一列表示 $\hat{\imath}$ 的落点，第二列表示 $\hat{\jmath}$ 的落点。

![3x2 矩阵记号](assets/nonsquare-matrices/2d-to-3d/MatrixNotation3x2.svg)

注意，这意味着编码这个变换的矩阵有三行两列；用标准术语说，它是一个「$3\times2$ 矩阵」。

![3x2 矩阵的行与列](assets/nonsquare-matrices/2d-to-3d/MatrixNotation3x2RowsColumns.svg)

用上一章的语言说，这个矩阵的列空间——所有向量落到的位置——是一张穿过三维空间原点的二维平面。但这个矩阵仍然是满秩的，因为列空间的维数等于输入空间的维数。

所以，如果你在野外看到一个 $3\times2$ 矩阵，就可以知道它的几何解释是「把二维映射到三维」：两列表示输入空间有两个基向量，三行表示每个基向量的落点用三个坐标描述。

![二维到三维的心象](assets/nonsquare-matrices/2d-to-3d-mental-image.jpg)

同样，如果你看到一个两行三列的 $2\times3$ 矩阵，你觉得它意味着什么？

## 从二维到一维

![二维到一维的变换](assets/nonsquare-matrices/2d-to-1d/TransformationFunction2dTo1d.svg)

也可以有从二维到一维的变换。一维空间其实就是数轴，所以这种变换接收二维向量，输出数字。

![向量映射到数字](assets/nonsquare-matrices/2d-to-1d/LinearTransformationVectorToNumber.svg)

由于压缩得太厉害，再用「网格线保持平行且等距」来想会有点乱；在这种情况下，判断线性变换与非线性的视觉标准是：一条等距排列的点，映射到数轴上之后仍然等距。

![等距的点仍然等距](assets/nonsquare-matrices/2d-to-1d/LinearTransformationLinearSpacedDots.svg)

这种变换用一个 $1\times2$ 矩阵编码；它的两列各只有一个元素，分别表示 $\hat{\imath}$ 落到的数字和 $\hat{\jmath}$ 落到的数字。

![变换矩阵](assets/nonsquare-matrices/2d-to-1d/TransformationMatrix.svg)

这其实是一种意味深长的变换，它和下一章要讲的点积密切相关。在那之前，鼓励你自己玩一玩这个想法，思考在「不同维度之间的变换」这个语境下，矩阵乘法和线性方程组分别意味着什么。

---

**下一课：** [点积与对偶性](https://www.3blue1brown.com/lessons/dot-products)

---

来源：[Nonsquare matrices as transformations between dimensions | Chapter 8](https://www.3blue1brown.com/lessons/nonsquare-matrices) · 2016 年 8 月 16 日 · 讲解 Grant Sanderson · 文字改编 Kurt Bruns、James Schloss
