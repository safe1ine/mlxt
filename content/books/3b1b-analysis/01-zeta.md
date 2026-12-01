# 黎曼猜想与 zeta 函数

这一课回答三个问题：zeta 函数是什么、为什么它能从实数扩展到整个复平面、黎曼猜想到底在猜什么。核心不是记住一个公式，而是理解“把一个无穷级数解析延拓成复函数”这件事。

## 从实数的无穷和开始

对实数 $s>1$，黎曼 zeta 函数定义为：

$$
\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}
=\frac{1}{1^s}+\frac{1}{2^s}+\frac{1}{3^s}+\cdots
$$

例如 $\zeta(2)=\pi^2/6$，$\zeta(4)=\pi^4/90$。当 $s$ 只比 1 大一点时，级数仍然收敛；当 $s\le 1$ 时，这个无穷和在通常意义下发散。

zeta 函数与素数有深刻联系。欧拉乘积给出：

$$
\zeta(s)=\prod_{p\ \mathrm{prime}}\frac{1}{1-p^{-s}}
$$

右边只涉及素数 $2,3,5,7,\dots$。这个恒等式把“所有正整数的倒数和”重新编码成“素数的乘积”，也是解析数论研究素数分布的起点。

## 把输入扩展到复数

把 $s$ 写成 $\sigma+it$。只要实部 $\sigma>1$，$\sum n^{-s}$ 仍然绝对收敛，于是 zeta 函数自然定义在复平面的右半部分。

复函数很难用一条曲线画出来：输入是二维的，输出也是二维的。常见办法是**定义域着色**：给每个输入点按输出相位上色，用亮度表示模长。这样，零点、极点和对称结构会直接显现出来。


## 解析延拓

$\sum n^{-s}$ 只在 $\mathrm{Re}(s)>1$ 有效，但 zeta 函数可以唯一地延拓到整个复平面，除了 $s=1$ 处的一个单极点。延拓后的函数满足函数方程，并在负偶数 $-2,-4,-6,\dots$ 处有“平凡零点”。


为什么可以延拓？一种构造是使用 Dirichlet eta 函数：

$$
\eta(s)=\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{n^s}=(1-2^{1-s})\zeta(s)
$$

$\eta$ 的级数在 $\mathrm{Re}(s)>0$ 收敛，于是可以把 $\zeta(s)$ 写成 $\eta(s)/(1-2^{1-s})$，从而越过 $\mathrm{Re}(s)=1$。再通过函数方程继续向左延拓。解析延拓的关键是：如果两个解析函数在一个有聚点的区域上相同，它们在整个连通区域上就只能相同。


## 黎曼猜想

延拓后，zeta 函数有一类非平凡零点，位于 $0<\mathrm{Re}(s)<1$ 的“临界带”中。黎曼猜想断言：

> 所有非平凡零点都位于临界线 $\mathrm{Re}(s)=1/2$ 上。

这不是“已经证明的定理”，而是数学中最著名的未解问题之一。它的意义远超一个函数：素数的分布、误差项、随机矩阵、密码学与计算数论都与它相关。


## 为什么会出现 $1+2+3+\cdots=-1/12$

在通常的实数求和意义下，$1+2+3+\cdots$ 显然发散，不可能等于 $-1/12$。但在解析延拓的意义下，可以定义 $\zeta(-1)$，而函数方程给出：

$$
\zeta(-1)=-\frac{1}{12}
$$

于是“$1+2+3+\cdots=-1/12$”是一种**正则化**的简写，不是普通级数求和。理解这一点，就不会把“解析延拓的值”和“逐项相加的和”混为一谈。

## 本课要点

- zeta 函数最初由 $\sum n^{-s}$ 定义在 $\mathrm{Re}(s)>1$。
- 欧拉乘积把 zeta 与素数连接起来。
- 解析延拓把定义扩展到几乎整个复平面，$s=1$ 是唯一极点。
- 黎曼猜想说非平凡零点都在 $\mathrm{Re}(s)=1/2$。
- $-1/12$ 是解析延拓/正则化的结果，不是普通无穷和。

---

## Read 原文（完整）

> 以下为原站 Read 页的完整英文正文，保留全部公式、图注和插图；未删节、未做机器翻译。

What is the Riemann zeta function? What is analytic continuation? This video lays out the complex analysis needed to answer these questions.

### Introduction

The Riemann zeta function is one of the most important objects in modern math, and yet simply explaining what it is can be surprisingly tricky. The goal of this lesson is to do just that.

Don't worry, I'll explain that animation you just saw further below. A lot of people know about this function because there's a million dollar prize out for anyone who can figure out when it equals 0, an open problem known as the "Riemann hypothesis".

Some of you may have heard of it in the context of the following divergent sum:

$$
1+2+3+4+\cdots = -\frac{1}{12}
$$
This expression might seem nonsensical, if not obviously wrong.
Indeed, the symbol "$=$" is being used a bit loosely in this expression, but there is a true fact which it is trying to express which has everything to do with the zeta function.

However, as any casual math enthusiast who's searched "Riemann zeta function" knows, its definition references a certain idea known as "analytic continuation". This is a topic concerning complex functions, and can be frustratingly opaque and unintuitive. What I'd like to do here is explain what this idea of analytic continuation is in a visual and intuitive way, in the service of showing very concretely what the zeta function looks like.

I'm assuming you know about complex numbers, and that you're comfortable working with them. And I'm tempted to say you should know calculus, since analytic continuation is all about derivatives, but for the way I plan to present things I think you might be okay without that.

### Define zeta function for real s > 1

First, let's define what this zeta function is. For a given input s, the zeta function is a sum of $\frac{1}{n^s}$ for all natural numbers $n$.

$$
\zeta (s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = 1 + \frac{1}{2^s} + \frac{1}{3^s} + \frac{1}{4^s} + ...
$$
For example, when you plug in s=2, you get

$$
\zeta (2) = \sum_{n=1}^{\infty} \frac{1}{n^2} = 1 + \frac{1}{2^2} + \frac{1}{3^2} + \frac{1}{4^2} + ...
$$
Delightfully, this particular sum converges to $\pi^2 / 6$.

$$
1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + ... = \frac{\pi^2}{6} \approx 1.645
$$
There's a nice reason for $\pi$ showing up here, covered in , but that's just the tip of the iceberg for why this function is beautiful. You can plug in other values, like 3 or 4 and get some interesting values, and so far it feels pretty reasonable: You're adding up smaller and smaller amounts, and these sums approach some number.

Yet, if you read about it, you might see people say $\zeta(-1) = -1/12$. But looking at this infinite sum, that makes no sense.

$$
\zeta (-1) = \sum_{n=1}^{\infty} \frac{1}{n^{-1}} = 1 + 2 + 3 + 4 ...
$$
By raising each term to $-1$, you get $1+2+3+4..$ which obviously doesn't approach anything, certainly not $-\frac{1}{12}$, right?

And as any mercenary looking into the Riemann hypothesis knows, this function is said to have "trivial" zeros at negative even numbers. For example, this would mean $\zeta(-2) = 0$. But plugging in $-2$ gives you $1+4+9+16+...$, which also doesn't approach anything, much less 0. Right?

We'll get to negative values in a few minutes, but right now let's just say the only thing that seems reasonable: This function only makes sense when s > 1 , which is when this sum converges. So far, it's simply not defined for other values.

### Extend to complex inputs with Re(s) > 1

Bernhard Riemann, the mathematician whose name is forever tied to this deceptively simple infinite sum, was a father to complex analysis. This is the study of functions that have complex numbers as inputs and outputs. More specifically, complex functions with which you can do calculus, but more on that in just a bit.

So rather than just thinking about how this sum takes a number $s$ on the real number line to another number on the real number line, Riemann asked what happens when you plug in a complex number for s. For example, maybe instead of plugging in $2$ to this function, you plug in $2+i$.

$$
\zeta (2 + i) = \sum_{n=1}^{\infty} \frac{1}{n^{2+i}} = 1 + \frac{1}{2^{2+i}} + \frac{1}{3^{2+i}} + \frac{1}{4^{2+i}} + ...
$$
If you've never seen the idea of raising a number to the power of a complex value, it can feel kind of strange at first, because it no longer has anything to do with repeated multiplication. But there's a very natural way to extend the definition of exponents beyond their familiar territory of real numbers, into the realm of complex values.

The basic idea is that when you write something like $\left( \frac{1}{2} \right)$ to the power of a complex number, you can split it up as $\left( \frac{1}{2} \right)$ to the real part, times $\left( \frac{1}{2} \right)$ to the pure imaginary part.

$$
\left( \frac{1}{2} \right)^{2+i} = \left( \frac{1}{2} \right)^{2} \left( \frac{1}{2} \right)^{i}
$$
The term $\left(\frac{1}{2}\right)^2$ is familiar real number exponentiation, no issues there. But what about raising something to a pure imaginary number? If you want to really understand this, I've made on this very question.
The upshot is that when you raise to the power of a purely imaginary number, which is to say $t \cdot i$ for a real value $t$, the result sits on the unit circle in the complex plane.

![原站插图](assets/zeta/read-001.jpg)

As you let that pure imaginary input walk up and the imaginary line, the resulting output walks around the unit circle. For a base like $\frac{1}{2}$, this output walks around the unit circle somewhat slowly. For a base farther away from $1$, like $\frac{1}{9}$, then as you let the input walk up and down the imaginary axis, the corresponding output would walk around the unit circle more quickly.

$\left( \frac{1} {2} \right)^{2 + i}$ is not repeated multiplication

What does this mean for our purposes? I you take an expression like

$$
\left(\frac{1}{2}\right)^{2 + i} = \left( \frac{1}{2} \right)^{2} \left( \frac{1}{2} \right)^{i},
$$
that $\left( \frac{1}{2} \right)^{i}$ part has an absolute value of 1, sitting on the unit circle. Therefore multiplying by it doesn't change the size of the number; the final result will still have a length of $\frac{1}{4}$, it's just rotated in the complex plane.

This offers a very beautiful way to think about plugging in $2+i$ into the zeta function. Start by thinking of each term $\frac{1}{1^2}$, $\frac{1}{2^2}$, $\frac{1}{3^2}$, etc., perhaps visualized as little lines whose lengths are the reciprocals of square numbers.

![原站插图](assets/zeta/read-002.jpg)

Once you change the input from 2 to 2+i, each of these lines will get rotated by some amount. The amount that each term $\frac{1}{n^2}$ is rotated depends on $\frac{1}{n}$, and the larger the value of $n$, the more the rotation, which results in a kind of spiral for our new sum.

$$
\zeta (2+i) = 1 + \left( \frac{1}{2^{2}} \right) \underbrace{\left( \frac{1}{2^{i}} \right)}_{\substack{\text{Rotate} \\ \text{a bit}}} + \left( \frac{1}{3^{2}} \right) \underbrace{\left( \frac{1}{3^{i}} \right)}_{\substack{\text{Rotate} \\ \text{a more}}} + \left( \frac{1}{4^{2}} \right) \underbrace{\left( \frac{1}{4^{i}} \right)}_{\substack{\text{Rotate} \\ \text{even more}}} + \cdots
$$
![原站插图](assets/zeta/read-003.jpg)

Importantly, the lengths of those lines won't change, so this sum still converges, it just does so in a spiral to some specific point on the complex plane which is no longer a real number.

Let's see what it looks like if we vary the input s, represented with a yellow dot, and follow the effect on the spiral sum converging to some output $\zeta(s)$.

What this means is that $\zeta(s)$, defined as the infinite sum $\displaystyle \sum_{n = 1}^\infty \frac{1}{n^s}$, is a perfectly reasonable complex function as long as the real part of the input is greater than 1, meaning the input sits somewhere on this right half of the complex plane.

![原站插图](assets/zeta/read-004.jpg)

Again, this is because it's the real part of $s$ that determines the size of each term in this sum, and those sizes determine whether the sum converges. Well, that's not exactly true, in principle once rotation enters the game you could get some cancelation. For example the sum

$\displaystyle \frac{1}{1} + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} \cdots$

diverges, but if we rotate every other term $180^\circ$, getting the alternating series

$\displaystyle \frac{1}{1} - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} \cdots$

it then converges. However, in the case of the zeta function the rotation applied to terms where the real part of $s$ is less than $1$ is not enough to make it converge. In the jargon, we'd say this sum converges if and only if it's absolutely convergent.

### Visualizing Complex Functions

Let's try visualizing this function. It takes in inputs on this right half of the complex plane, and spits out outputs somewhere else on the complex plane. A nice way to understand complex functions is to picture them as transformations, meaning you look at each input to the function, and let it move over to its corresponding output.

How can we visualize this for all complex inputs?

For example, let's take a moment to try visualizing something a little easier than the zeta function. Say $f(s) = s^2$. When you plug in $s=2$, you get $4$, so we'll end up moving the point at $2$ over to $4$. When you plug in $-1$, you get $1$, so the point at $-1$ will end up moving over to 1. When you plug in $i$, by definition its square is $-1$, so it's going to move to $-1$.

![原站插图](assets/zeta/read-005.jpg)

Let's add a more colorful grid, since things are about to start moving and it's nice to have something to distinguish grid lines during this movement.

![原站插图](assets/zeta/read-006.jpg)

I'll tell the computer to move every point $s$ on this grid over to its corresponding output under the function $f(s)=s^2$. Here's what it looks like.

Focus on one of the yellow points, and notice how it moves to the blue point corresponding to its square.

It's a bit complicated to see all points moving all at once, but the reward is that it gives a very rich picture for what a complex function is doing, and it all happens in two-dimensions.

### Analytic Continuation

Back to the zeta function. We have this infinite sum, which is a function of a complex number $s$, and we feel good and happy about plugging in values of $s$ whose real part is greater than 1, and getting some meaningful output via some converging spiral sum.

To visualize this, let's begin with a portion of the grid sitting on the right side of the complex plane here, with real part greater than 1, like this:

![原站插图](assets/zeta/read-007.jpg)

We've added more lines near 1, since it gets stretched out

Again, I'll tell the computer to move each point of this grid to the appropriate output; the place where this sum converges when you set s equal to the complex number at that point.

First of all, can we all take a moment to appreciate how beautiful this is? If this doesn't make you want to learn more about complex functions, you have no heart! But more pertinently for our final aim today, this transformed grid is just begging to be extended a little bit .

![原站插图](assets/zeta/read-008.jpg)

For example, let's highlight two lines representing all complex numbers with imaginary part $i$ or $-i$.

![原站插图](assets/zeta/read-009.jpg)

After the transformation, these lines make such lovely arcs before they abruptly stop.

![原站插图](assets/zeta/read-010.jpg)

Don't you just want to, you know, continue those arcs.

![原站插图](assets/zeta/read-011.jpg)

In fact, you can imagine how some altered version of the function, with a definition extended into the left half of the plane, might be able to complete this picture, which otherwise seems so arbitrarily cut off.

![原站插图](assets/zeta/read-012.jpg)

Well, this is exactly what mathematicians working with complex functions do; they continue the function beyond the original domain where it was defined.

As soon as we start talking about inputs where the real part is less than 1, the infinite sum we saw before doesn't make sense anymore. You'll get nonsense like adding $1+2+3+4+...$ But just looking at this transformed version of the right half of the plane, where the sum does make sense, it's begging us to extend the set of points we're considering as inputs, even if it means defining the extended function in some way which doesn't necessarily use that sum.

#### How to extend?

Of course, the question is then how to define the function on the rest of the plane. You might think you could extend this function in any number of ways. Maybe you define an extension that makes it so that the input point at, say, $s=-1$ land on $-\frac{1}{12}$, but maybe you squiggle some extension that makes it land on any other value.

![原站插图](assets/zeta/read-013.jpg)

As soon as you open yourself up to the idea of defining the function differently for values outside that domain of convergence, the world is your oyster and you can have any number of extensions...right?

Well...not exactly. I mean yes, you can give any child a marker and have them extend these lines any which way, but if you add the restriction that the new extended function has a derivative everywhere, it (rather surprisingly!) locks us into one and only one possible extension.

What's the derivative of a complex function?

"Derivatives," I hear you ask, "for a complex function?" Luckily, there's a very approachable geometric intuition you can keep in mind for when I say a phrase like "has a derivative everywhere".

Let's go back to that $f(s) = s^2$ example. Again, we'll think of this function as a transformation, moving every point s of the complex plane to the point $s^2$.

![原站插图](assets/zeta/read-014.jpg)

For those of you who know calculus, you know you can take the derivative of $s^2$ at any input.

But here's an interesting property of the transformation that turns out to be more or less equivalent to that fact.
If you look at any two lines in the input space that intersect at a certain angle, and consider what they turn into after the transformation, they will still intersect each other at that same angle.

For instance, consider this pair of lines before transformation. They make an angle of $67^{\circ}$.

![原站插图](assets/zeta/read-015.jpg)

Now, take a look at the same lines and the angle they make after applying the transformation $f(s) = s^2$.

![原站插图](assets/zeta/read-016.jpg)

The lines might get curved, but the important part is that the angle at which they intersect remains unchanged. And this is true for any pair of lines you choose! When I say a function "has a derivative everywhere", I want you to think about this angle-preserving property: Anytime two lines intersect, the angle between them remains unchanged after the transformation. If you're curious about the lingo, we call functions with this property "conformal mappings".

At a glance, this is easiest to appreciate by noticing how all curves that the grid lines turn into still intersect each other at right angles.

![原站插图](assets/zeta/read-017.jpg)

Functions that have a derivative everywhere are called analytic, so you can think of this word "analytic" as meaning "angle-preserving".

Admittedly, I'm lying to you a little here, but only a little. A slight caveat, for those of you here who want the full details, is that at inputs where the derivative of a function is 0, instead of angles being preserved, they get multiplied by some integer. Those points are by far the minority, and for almost all inputs to an analytic function, angles are preserved. So if when I say "analytic", you think "angle-preserving", but you have this small caveat lurking in the back of your mind, that's a fine intuition to have.

Preserving angles like this is incredibly restrictive you think about it. The angle between any pair of intersecting lines has to remain unchanged. And yet, many of the functions you might think to write down, polynomials, $e^x$, $\sin(x)$, etc., are analytic. The field of complex analysis, which Riemann helped to establish in its modern form, is almost entirely about leveraging the highly restrictive properties of analytic functions to understand results and patterns in other fields of math and science.

The zeta function, defined by this infinite sum on the right-half of the plane, is an analytic function. Notice how all these curves that the grid lines turned into still intersect at right angles.

![原站插图](assets/zeta/read-018.jpg)

The surprising fact about complex functions is that if you want to extend an analytic function beyond the domain where it was originally defined, for example extending the zeta function into the left half of the plane, then requiring that the new extended function still be analytic (that it still preserves angles everywhere) forces you into only one possible extension, if one exists at all.

It's kind of like an infinite continuous jigsaw puzzle, where the requirement of preserving angles like this locks you into one and only one choice for how to extend it. This process of extending an analytic function in the only way possible that's still analytic is called, as you may have guessed, "analytic continuation".

### Recap

It's worth quickly summing up where we are. For values of s on the right half of the plane, where the real part of s is greater than one, plugging $s$ into $\sum \frac{1}{n^s}$ converges, where a nice way to picture that sum is with a kind of spiral sum, since the imaginary part of the input $s$ causes a rotation in each term.

![原站插图](assets/zeta/read-019.jpg)

For the rest of the plane, we know that there exists one and only one way to extend this definition so that the function will still be analytic, that will preserve angles at every single point.

That's a very implicit definition; it just says to use the solution of this jigsaw puzzle, which through more abstract derivations which I have not discussed we know must exist, but it doesn't specify exactly how to solve it. Mathematicians have a pretty good grasp on what that extension looks like, but some important parts of it remain a mystery. A million dollar mystery, in fact.

### The Riemann Hypothesis

The places where this function equals zero are quite important. That is, which points get mapped onto the origin after the transformation.

![原站插图](assets/zeta/read-020.jpg)

One thing we know about this extension is that negative even numbers get mapped to zero, and these are called the "trivial zeros" .

![原站插图](assets/zeta/read-021.jpg)
*Here, we have -2, -4 and -6 on the number line prior to the transformation.*

Here, we have -2, -4 and -6 on the number line prior to the transformation.

![原站插图](assets/zeta/read-022.jpg)
*Notice how they all map onto 0*

Notice how they all map onto 0

The naming here stems from the longstanding tradition of Mathematicians calling things trivial when they understand it quite well, even if it's a fact which is not at all obvious from the outset.

We also know that the rest of the points that get mapped to zero sit somewhere in this strip where the real part of $s$ sits between $0$ and $1$, called the "critical strip". The specific placement of those non-trivial zeros encodes a surprising amount of information about prime numbers.

![原站插图](assets/zeta/read-023.jpg)

Why this function carries so much information about primes is pretty interesting , and I might make a follow on video about that later, but for now, I'll have to leave it unexplained.

Actually, we know quite a bit about those zeros. A mathematician will be able to look at the picture above and know that it's not right, since the first of these zeros sits around $\frac{1}{2} \pm 14.135i$. Moreover, the zeros must be symmetrically placed around the line $\frac{1}{2} + it$.

Let's define the prime counting function $\pi(x)$ as the number of primes less than or equal to $x$

![原站插图](assets/zeta/read-024.jpg)

Riemann showed that:

$$
{\displaystyle \pi(x)=\operatorname {li} (x)-\sum _{\rho }\operatorname {li} (x^{\rho })-\log(2)+\int _{x}^{\infty }{\frac {dt}{t(t^{2}-1)\log(t)}}}
$$
Where $\rho$ refers to the non-trivial zeros of the zeta function. Let's visualize this:

As you can see, adding more non-trivial zeros of the zeta function gives us a better approximation of the prime counting function.

Riemann hypothesized that all the remaining zeros lie right in the middle of this strip, on the line of numbers $s$ whose real part is $\frac{1}{2}$, known as the critical line.

![原站插图](assets/zeta/read-025.jpg)

If that's true, it gives us a remarkably tight grasp on the pattern of prime numbers, and all the many other patterns in math that stem from this.

So far, when animating what the zeta function looks like, I've only shown what it does to the portion of the grid on the screen, which undersells some of its complexity. If I highlight this critical line and apply the transformation, it might not seem to cross the origin at all.

![原站插图](assets/zeta/read-026.jpg)
*Here's the critical line, $\mathrm{Re} (s)=\frac{1} {2}$, before the transformation*

Here's the critical line, $\mathrm{Re} (s)=\frac{1} {2}$, before the transformation

![原站插图](assets/zeta/read-027.jpg)
*Here's the critical line, $\mathrm{Re} (s)=\frac{1} {2}$, after the transformation*

Here's the critical line, $\mathrm{Re} (s)=\frac{1} {2}$, after the transformation

However, here's what the transformed version of more of that line looks like... Notice how it passes through 0 multiple times.

![原站插图](assets/zeta/read-028.jpg)
*A longer sample of the critical line after the transformation*

A longer sample of the critical line after the transformation

If you can prove all non-trivial zeros lie on this line, the Clay Mathematics Institute gives you \$1,000,000, and you'd also be proving hundreds if not thousands of modern math results that have been shown contingent on this hypothesis being true.

Here's another way to visualize the zeros of the zeta function. I've graphed the real component and the imaginary component of the zeta function on the $y$-axis, and the $x$-axis is the imaginary component of the input, $s$. I've also highlighted the imaginary components of the first three zeros on the x axis in red.

![原站插图](assets/zeta/read-029.jpg)

Currently, the real component is $\mathrm{Re} (s) = 0.01$. Watch what happens when I vary the real component from $0.01$ to $0.99$.

Let's go back and stop at $\mathrm{Re}(s) = 0.5$. Notice how the imaginary component and the real component equal $0$ at the red circles.

![原站插图](assets/zeta/read-030.jpg)

But if $\mathrm{Re}(s) = 0.75$, the real and imaginary component do not equal $0$ at the same place.

![原站插图](assets/zeta/read-031.jpg)

### What about this -1/12 business?

The next time you see the following sum floating around the internet, you now have the ability to understand what it's trying to say.

$$
1+2+3+4+\cdots=-\frac{1}{12}
$$
Specifically, one thing we know about the extended zeta function is that $\zeta(-1) = -\frac{1}{12}$. This is a statement about the continuation of $\zeta(s)$, not a direct fact about the sum $\sum \frac{1}{n^s}$. Remember, the definition of the zeta function on the left half of the plane is not defined directly from this sum! Instead it comes from analytically continuing this sum beyond the domain where it converges. That is, solving the jigsaw puzzle that began on the right-half of the plane where it more readily makes sense.

So is it okay to write that infinite divergent sum above? Perhaps not, since it runs the risk of misrepresenting very real math as producing nonsense. But then again, considering the uniqueness of this analytic continuation, the fact that the jigsaw puzzle has only one solution, it's very suggestive of some intrinsic connection between these extended values and the original sum.

### Thanks

Special thanks to those below for supporting this lesson.

---

来源：[But what is the Riemann hypothesis? Visualizing the zeta function](https://www.3blue1brown.com/lessons/zeta) · 3Blue1Brown · 中文精读/导读。
