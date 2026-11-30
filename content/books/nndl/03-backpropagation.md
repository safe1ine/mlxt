# 反向传播算法如何工作

反向传播是神经网络学习背后的核心算法；这一章讲清它如何计算梯度。

*Michael Nielsen · 中文译文 · 根据 CC BY-NC 3.0 许可翻译，非商业用途。*

上一章我们看到神经网络如何用梯度下降学习权重和偏置，但留下了一个大缺口：**如何计算代价函数的梯度**。这一章介绍一个快速计算梯度的算法——反向传播。

反向传播最早在 20 世纪 70 年代被提出，但直到 1986 年 Rumelhart、Hinton 和 Williams 的著名论文，人们才充分认识到它的重要性。那篇论文展示了多个神经网络，反向传播比早期学习方法快得多，使一些原本无法解决的问题变得可行。今天，反向传播是神经网络训练的主力。

这一章比全书其他部分数学味更重。如果你不喜欢数学，可以把反向传播当成黑箱，跳到下一章；但花时间理解细节是值得的。反向传播的核心，是代价函数 $C$ 对任意权重 $w$（或偏置 $b$）的偏导数 $\partial C/\partial w$ 的表达式。它告诉我们：改变权重和偏置时，代价变化得有多快。这个表达式虽然复杂，但每个元素都有自然、直观的解释。所以反向传播不只是一个快速学习算法，它还让我们深入理解权重和偏置的变化如何改变网络的整体行为。

## 热身：用矩阵快速计算网络输出

先用矩阵记号快速计算网络输出。用 $w^l_{jk}$ 表示从第 $(l-1)$ 层第 $k$ 个神经元，连接到第 $l$ 层第 $j$ 个神经元的权重：

![权重记号](assets/chapter-2/tikz16.png)

类似地，$b^l_j$ 是第 $l$ 层第 $j$ 个神经元的偏置，$a^l_j$ 是它的激活值：

![偏置与激活值记号](assets/chapter-2/tikz17.png)

把函数逐元素作用到向量上，比如对向量每个元素平方：

$$
f\left(\left[\begin{array}{c}2\\3\end{array}\right]\right)
=\left[\begin{array}{c}f(2)\\f(3)\end{array}\right]
=\left[\begin{array}{c}4\\9\end{array}\right].
$$

*（式 24）*

有了这些记号，第 $l$ 层的激活值可以写成

$$
a^l=\sigma\left(w^l a^{l-1}+b^l\right).
$$

*（式 25）*

这是一个更「全局」的看法：把权重矩阵作用到上一层的激活向量上，加上偏置向量，再逐元素应用 $\sigma$。它比逐个神经元写更简洁，也避开了下标地狱。实践中，矩阵库对矩阵乘法、向量加法和逐元素函数都有快速实现，所以这种写法也更快。

顺便定义**加权输入**：

$$
z^l\equiv w^l a^{l-1}+b^l,
$$

于是 $a^l=\sigma(z^l)$。后面会大量使用 $z^l$。注意权重下标 $w^l_{jk}$ 的顺序：$j$ 是输出神经元，$k$ 是输入神经元；这样权重矩阵的每一行对应一个输出神经元，每一列对应一个输入神经元，正好与矩阵乘法 $w^l a^{l-1}$ 一致。

## 对代价函数的两个假设

反向传播要计算 $\partial C/\partial w$ 和 $\partial C/\partial b$。为了让算法成立，需要对代价函数做两个假设。

先回顾二次代价函数：

$$
C=\frac{1}{2n}\sum_x\left\|y(x)-a^L(x)\right\|^2,
$$

*（式 26）*

其中 $n$ 是训练样本总数，$x$ 是单个样本，$y=y(x)$ 是期望输出，$L$ 是网络层数，$a^L=a^L(x)$ 是输入 $x$ 时网络的输出向量。

**假设一：** 代价函数可以写成单个样本代价的平均：

$$
C=\frac{1}{n}\sum_x C_x.
$$

对二次代价，$C_x=\frac{1}{2}\|y-a^L\|^2$。本书后面遇到的其他代价函数也满足这个假设。之所以需要它，是因为反向传播实际计算的是单个样本的 $\partial C_x/\partial w$ 和 $\partial C_x/\partial b$；再对所有样本平均，就得到整体的偏导数。因此可以先把 $x$ 固定，把 $C_x$ 简写成 $C$。

**假设二：** 代价可以写成网络输出 $a^L$ 的函数：

![代价是输出的函数](assets/chapter-2/tikz18.png)

## Hadamard 积

反向传播主要用向量加法、矩阵乘法等常见线性代数运算，但有一个不太常见的运算：两个同维向量 $s$、$t$ 的**逐元素乘积**，记作 $s\odot t$，其分量为 $(s\odot t)_j=s_jt_j$。例如

$$
\left[\begin{array}{c}1\\2\end{array}\right]\odot
\left[\begin{array}{c}3\\4\end{array}\right]
=\left[\begin{array}{c}1\times3\\2\times4\end{array}\right]
=\left[\begin{array}{c}3\\8\end{array}\right].
$$

*（式 28）*

这叫做 Hadamard 积（或 Schur 积）。矩阵库通常有快速实现，写反向传播时会用到。

## 反向传播的四个基本方程

反向传播要理解：改变权重和偏置，代价函数如何变化。最终要算 $\partial C/\partial w^l_{jk}$ 和 $\partial C/\partial b^l_j$。为此先引入中间量 $\delta^l_j$，称为第 $l$ 层第 $j$ 个神经元的**误差**。

想象网络里有一个「好恶魔」，它想帮你降低代价。假设 $\partial C/\partial z^l_j$ 很大（正或负），恶魔只要让 $\Delta z^l_j$ 与它符号相反，就能明显降低代价；如果这个偏导数接近 $0$，说明神经元已经接近最优，怎么微调都没什么用。因此，$\partial C/\partial z^l_j$ 可以看成神经元误差的一种度量。于是定义

$$
\delta^l_j\equiv\frac{\partial C}{\partial z^l_j}.
$$

*（式 29）*

用 $\delta^l$ 表示第 $l$ 层的误差向量。反向传播会给出计算每层 $\delta^l$ 的方法，再把误差和真正关心的 $\partial C/\partial w$、$\partial C/\partial b$ 联系起来。

![误差的传播](assets/chapter-2/tikz19.png)

下面是四个基本方程。不要指望一下子全部消化；它们很丰富，需要反复琢磨。

**输出层误差 $\delta^L$：**

$$
\delta^L_j=\frac{\partial C}{\partial a^L_j}\sigma'\left(z^L_j\right).
$$

*（式 BP1）*

右边第一项衡量代价随第 $j$ 个输出激活值变化得有多快；第二项衡量激活函数在 $z^L_j$ 处变化得有多快。写成向量形式：

$$
\delta^L=\nabla_a C\odot\sigma'\left(z^L\right).
$$

*（式 BP1a）*

对二次代价，$\nabla_a C=(a^L-y)$，所以

$$
\delta^L=(a^L-y)\odot\sigma'\left(z^L\right).
$$

*（式 30）*

**用下一层误差表示当前层误差 $\delta^l$：**

$$
\delta^l=\left((w^{l+1})^T\delta^{l+1}\right)\odot\sigma'\left(z^l\right).
$$

*（式 BP2）*

这里 $(w^{l+1})^T$ 是第 $(l+1)$ 层权重矩阵的转置。可以直观理解为：先用转置权重把误差「反向传播」回第 $l$ 层，再逐元素乘以 $\sigma'(z^l)$，把误差穿过激活函数，得到第 $l$ 层加权输入上的误差。

**代价对任意偏置的变化率：**

$$
\frac{\partial C}{\partial b^l_j}=\delta^l_j.
$$

*（式 BP3）*

也就是说，误差 $\delta^l_j$ 正好等于代价对偏置的偏导数。写成向量形式就是 $\partial C/\partial b=\delta$。

**代价对任意权重的变化率：**

$$
\frac{\partial C}{\partial w^l_{jk}}=a^{l-1}_k\delta^l_j.
$$

*（式 BP4）*

它告诉我们：只要知道第 $l$ 层的误差 $\delta^l$ 和上一层的激活 $a^{l-1}$，就能算出权重梯度。用更少的指标写成

$$
\frac{\partial C}{\partial w}=a_{\text{in}}\delta_{\text{out}},
$$

*（式 32）*

其中 $a_{\text{in}}$ 是输入到该权重的神经元激活值，$\delta_{\text{out}}$ 是该权重输出的神经元的误差。

![权重的梯度](assets/chapter-2/tikz20.png)

从这些方程还能得到一些直觉。比如，由 BP1 和 Sigmoid 函数的形状可知：当输出神经元激活值接近 $0$ 或 $1$ 时，$\sigma'$ 接近 $0$，该输出层的权重学得很慢。这时我们说神经元**饱和**了。类似的，BP2 中的 $\sigma'(z^l)$ 也会让前面层的权重学得慢。总结：如果输入神经元激活值很低，或者输出神经元饱和，权重学习就会变慢。这不是什么惊人的结论，但它帮助我们建立网络如何学习的心理模型。

反过来，这四个方程对任何激活函数都成立，不只是标准 Sigmoid。因此我们可以用它们来**设计**具有特定学习性质的激活函数。例如，选一个导数始终为正、且不接近 $0$ 的激活函数，就能避免 Sigmoid 饱和导致的学习变慢。后面的章节会看到这类修改。

![激活函数的选择](assets/chapter-2/tikz21.png)

### 问题

**反向传播方程的另一种写法：** 设 $\Sigma'(z^L)$ 是一个对角矩阵，对角元素为 $\sigma'(z^L_j)$，非对角元素为 $0$。证明：

$$
\delta^L=\Sigma'\left(z^L\right)\nabla_a C,
$$

*（式 33）*

$$
\delta^l=\Sigma'\left(z^l\right)(w^{l+1})^T\delta^{l+1}.
$$

*（式 34）*

并进一步说明，把各层串起来可以得到

$$
\delta^l=\Sigma'\left(z^l\right)(w^{l+1})^T\cdots
\Sigma'\left(z^{L-1}\right)(w^L)^T\Sigma'\left(z^L\right)\nabla_a C.
$$

*（式 35）*

对熟悉矩阵乘法的人，这种写法可能比逐分量的 BP1、BP2 更容易理解。

## 四个基本方程的证明（可选）

我们从 BP1 开始。由定义

$$
\delta^L_j=\frac{\partial C}{\partial z^L_j}.
$$

*（式 36）*

用链式法则，把对 $z^L_j$ 的偏导数展开成对输出激活值的偏导数：

$$
\delta^L_j=\sum_k\frac{\partial C}{\partial a^L_k}\frac{\partial a^L_k}{\partial z^L_j}.
$$

*（式 37）*

但 $a^L_k$ 只依赖 $z^L_j$ 当 $k=j$，其他项为零，所以

$$
\delta^L_j=\frac{\partial C}{\partial a^L_j}\frac{\partial a^L_j}{\partial z^L_j}.
$$

*（式 38）*

又因为 $a^L_j=\sigma(z^L_j)$，第二项就是 $\sigma'(z^L_j)$，于是得到 BP1。

BP2 的证明类似。由定义和链式法则：

$$
\delta^l_j=\sum_k\frac{\partial C}{\partial z^{l+1}_k}\frac{\partial z^{l+1}_k}{\partial z^l_j}
=\sum_k\frac{\partial z^{l+1}_k}{\partial z^l_j}\delta^{l+1}_k.
$$

*（式 40）*

而

$$
z^{l+1}_k=\sum_j w^{l+1}_{kj}a^l_j+b^{l+1}_k
=\sum_j w^{l+1}_{kj}\sigma\left(z^l_j\right)+b^{l+1}_k,
$$

*（式 43）*

求导得

$$
\frac{\partial z^{l+1}_k}{\partial z^l_j}=w^{l+1}_{kj}\sigma'\left(z^l_j\right).
$$

*（式 44）*

代回去：

$$
\delta^l_j=\sum_k w^{l+1}_{kj}\delta^{l+1}_k\sigma'\left(z^l_j\right),
$$

*（式 45）*

这正是 BP2。BP3 和 BP4 留作练习。

### 练习

证明 BP3 和 BP4。

证明看起来复杂，但本质上只是小心地反复应用链式法则。换句话说，反向传播就是「用多元微积分的链式法则，系统地计算代价函数的梯度」；剩下的都是细节。

## 反向传播算法

把四个方程写成算法：

1. **输入 $x$：** 设置输入层的激活值 $a^1$。
2. **前向传播：** 对 $l=2,3,\ldots,L$，计算 $z^l=w^l a^{l-1}+b^l$ 和 $a^l=\sigma(z^l)$。
3. **输出误差：** 计算 $\delta^L=\nabla_a C\odot\sigma'(z^L)$。
4. **反向传播误差：** 对 $l=L-1,L-2,\ldots,2$，计算 $\delta^l=((w^{l+1})^T\delta^{l+1})\odot\sigma'(z^l)$。
5. **输出梯度：** $\partial C/\partial w^l_{jk}=a^{l-1}_k\delta^l_j$，$\partial C/\partial b^l_j=\delta^l_j$。

可以看出它为什么叫**反向**传播：误差从最后一层开始，逐层往回算。代价是网络输出的函数；要理解代价如何随前面的权重和偏置变化，就必须从后往前反复应用链式法则。

### 练习

1. **修改单个神经元：** 如果把前馈网络中某个神经元的输出改成 $f(\sum_j w_jx_j+b)$，其中 $f$ 不是 Sigmoid，反向传播算法应如何修改？
2. **线性神经元：** 如果整个网络把非线性 $\sigma$ 换成 $\sigma(z)=z$，重写反向传播算法。

实践中，反向传播通常和 SGD 结合，对一个 mini-batch 的 $m$ 个样本计算梯度并更新：

1. 输入一组训练样本。
2. 对每个样本 $x$：前向传播，计算输出误差，反向传播误差。
3. 梯度下降：对每层 $l$，按
   $w^l\to w^l-\frac{\eta}{m}\sum_x\delta^{x,l}(a^{x,l-1})^T$，
   $b^l\to b^l-\frac{\eta}{m}\sum_x\delta^{x,l}$
   更新。

## 反向传播的代码

上一章的代码中，update_mini_batch 和 backprop 两个方法，就是上面算法的直接翻译：

```python
class Network(object):
...
    def update_mini_batch(self, mini_batch, eta):
        """Update the network's weights and biases by applying
        gradient descent using backpropagation to a single mini batch.
        The "mini_batch" is a list of tuples "(x, y)", and "eta"
        is the learning rate."""
        nabla_b = [np.zeros(b.shape) for b in self.biases]
        nabla_w = [np.zeros(w.shape) for w in self.weights]
        for x, y in mini_batch:
            delta_nabla_b, delta_nabla_w = self.backprop(x, y)
            nabla_b = [nb+dnb for nb, dnb in zip(nabla_b, delta_nabla_b)]
            nabla_w = [nw+dnw for nw, dnw in zip(nabla_w, delta_nabla_w)]
        self.weights = [w-(eta/len(mini_batch))*nw 
                        for w, nw in zip(self.weights, nabla_w)]
        self.biases = [b-(eta/len(mini_batch))*nb 
                       for b, nb in zip(self.biases, nabla_b)]
```

```python
class Network(object):
...
   def backprop(self, x, y):
        """Return a tuple "(nabla_b, nabla_w)" representing the
        gradient for the cost function C_x.  "nabla_b" and
        "nabla_w" are layer-by-layer lists of numpy arrays, similar
        to "self.biases" and "self.weights"."""
        nabla_b = [np.zeros(b.shape) for b in self.biases]
        nabla_w = [np.zeros(w.shape) for w in self.weights]
        # feedforward
        activation = x
        activations = [x] # list to store all the activations, layer by layer
        zs = [] # list to store all the z vectors, layer by layer
        for b, w in zip(self.biases, self.weights):
            z = np.dot(w, activation)+b
            zs.append(z)
            activation = sigmoid(z)
            activations.append(activation)
        # backward pass
        delta = self.cost_derivative(activations[-1], y) * \
            sigmoid_prime(zs[-1])
        nabla_b[-1] = delta
        nabla_w[-1] = np.dot(delta, activations[-2].transpose())
        # Note that the variable l in the loop below is used a little
        # differently to the notation in Chapter 2 of the book.  Here,
        # l = 1 means the last layer of neurons, l = 2 is the
        # second-last layer, and so on.  It's a renumbering of the
        # scheme in the book, used here to take advantage of the fact
        # that Python can use negative indices in lists.
        for l in xrange(2, self.num_layers):
            z = zs[-l]
            sp = sigmoid_prime(z)
            delta = np.dot(self.weights[-l+1].transpose(), delta) * sp
            nabla_b[-l] = delta
            nabla_w[-l] = np.dot(delta, activations[-l-1].transpose())
        return (nabla_b, nabla_w)

...

    def cost_derivative(self, output_activations, y):
        """Return the vector of partial derivatives \partial C_x /
        \partial a for the output activations."""
        return (output_activations-y) 

def sigmoid(z):
    """The sigmoid function."""
    return 1.0/(1.0+np.exp(-z))

def sigmoid_prime(z):
    """Derivative of the sigmoid function."""
    return sigmoid(z)*(1-sigmoid(z))
```

### 问题

**完全矩阵化的 mini-batch 反向传播：** 上面的实现逐个样本循环。可以把一个 mini-batch 的样本按列拼成矩阵 $X=[x_1\,x_2\,\ldots\,x_m]$，一次前向、一次反向，同时算出所有样本的梯度。请写出伪代码，并修改 network.py 使用这种写法。它能充分利用现代线性代数库，通常比逐样本循环快不少。

## 反向传播为什么快？

换一种方法理解「快」。假设回到 20 世纪 50—60 年代，你第一个想到用梯度下降学习，但不知道怎么算梯度。你可能会用有限差分近似：

$$
\frac{\partial C}{\partial w_j}\approx\frac{C(w+\epsilon e_j)-C(w)}{\epsilon},
$$

*（式 46）*

其中 $\epsilon>0$ 很小，$e_j$ 是第 $j$ 个方向的单位向量。这很简单，几行代码就能实现。

但如果有 $100$ 万个权重，对每个权重都要算一次 $C(w+\epsilon e_j)$，再算一次 $C(w)$，总共要做 $100$ 万零一次前向传播。太慢了。

反向传播的巧妙之处在于：它只用**一次前向传播 + 一次反向传播**，就能同时算出所有偏导数。反向传播的计算量和一次前向传播大致相当，所以总成本约等于两次前向传播，而不是一百万次。这个加速在 1986 年被充分认识，极大扩展了神经网络能解决的问题范围。

当然，反向传播不是万灵药。20 世纪 80 年代末，人们在训练深层网络时遇到了限制；后面的章节会看到，现代计算机和一些新想法如何让深层网络训练成为可能。

## 反向传播的全局图景

反向传播还有两个谜团：算法到底在做什么？以及，最初人们怎么可能发现它？

为了建立直觉，想象对某个权重 $w^l_{jk}$ 做一个小改变 $\Delta w^l_{jk}$：

![扰动权重](assets/chapter-2/tikz22.png)

![影响激活值](assets/chapter-2/tikz23.png)

![影响下一层](assets/chapter-2/tikz24.png)

![影响代价](assets/chapter-2/tikz25.png)

这个改变会让第 $l$ 层第 $j$ 个神经元的激活值发生小变化：

$$
\Delta a^l_j\approx\frac{\partial a^l_j}{\partial w^l_{jk}}\Delta w^l_{jk}.
$$

*（式 48）*

这个激活值的变化，又会改变下一层的**所有**激活值。我们只看其中一个 $a^{l+1}_q$：

![传播到下一层](assets/chapter-2/tikz26.png)

![继续传播](assets/chapter-2/tikz27.png)

沿着这条链一直推到代价，就能得到权重扰动对代价的影响。把每条路径的贡献加起来，正是链式法则在做的事。反向传播只是把这个过程组织成高效的矩阵运算。

至于「最初如何发现」：如果沿着上面这条扰动路径把所有细节写出来，会得到一个很长、很复杂的证明；但写完之后，会发现许多显而易见的简化，反复化简，最后就得到本章前面那个简短但看起来有点神秘的证明。它不是天上掉下来的，只是大量化简工作的结果。

---

*来源：[How the backpropagation algorithm works](https://web.archive.org/web/20260106084348/http://neuralnetworksanddeeplearning.com/chap2.html)，Michael Nielsen，Determination Press，2015。根据 CC BY-NC 3.0 许可翻译，非商业用途。*
