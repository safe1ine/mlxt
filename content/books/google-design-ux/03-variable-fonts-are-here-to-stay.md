# 可变字体已然成为常态

*随着可变字体进入 Google Fonts，了解它们是什么，以及它们为数字设计带来的好处——为开发者带来更好的压缩效果，为设计师带来更强的表现力，为读者带来更精细的文字排版。*

![复古电脑图形，展示可变字体技术。滑块和按钮控制字重、字宽及其他参数，改变字母“a”的形状和大小。](assets/variable-fonts-are-here-to-stay/img-01.webp)

在最初的 20 年里，网络在排版方面存在一个问题。字体选择仅限于电脑上预装的字体，样式选项也仅限于粗体和斜体。不同的电脑预装的字体不同，因此同一个页面会呈现得不一致，而且很难创建出与印刷设计一样出色的网页布局。妥协和取巧的手段主导了这一切。

如今，开发者使用现代 CSS 创建在所有浏览器上都能稳定运行的网站。响应式布局能够流畅、智能地适应微小的手机屏幕，也能适应巨大的桌面显示器，而且自 2010 年网页字体问世以来，浏览器可用的字体选择已经与桌面应用大致相同。一切都很好，对吧？

嗯，并不尽然。网页开发者会衡量每一项资源（包括字体）对延迟的影响。如果布局中的信息层级需要使用多种字重和样式，开发者可能会做出决定——比如使用更小的字体、更少的字体——为了页面加载时间而牺牲排版效果。子集化和 [WOFF2](https://en.wikipedia.org/wiki/Web_Open_Font_Format) 格式可以通过移除未使用的字形并应用字体专用压缩来提供帮助，但限制网页字体样式的数量仍然是设计师面临的常见问题。

此外，如果 CSS 布局能够如此流畅、精确地自我调整，为什么字体不可以呢？这里稍微粗一点，那里稍微宽一点？如今许多字体家族提供 30 种或更多的字体样式来帮助构建信息结构，因此使用它们似乎是合理的——甚至可以让浏览器根据设备特性或用户偏好来选择理想的字体。

## 你好，可变字体
2016 年底，Microsoft、Apple、Adobe 和 Google [提出了一项卓越的解决方案](https://www.youtube.com/watch?v=6kizDePhcFU)：[OpenType 可变字体](https://docs.microsoft.com/en-us/typography/opentype/spec/otvaroverview)。

一个可变字体文件可以包含传统静态字体家族中的每一种字体。这在原始文件大小方面是立竿见影的胜利，因为它将整个字体家族紧凑地打包在一起。被替换的静态字体越多，节省的效果就越显著——对于非常庞大的字体家族，压缩率甚至可达 70%。

更棒的是，设计师和开发者还可以使用那些位于静态样式“之间”的字体。例如，一个存储了常规、粗体和窄体的可变字体，还可以提供它们之间无数的选项。想把常规体向粗体方向调整 70%、向窄体方向调整 30% 吗？没问题！

## 全光谱的风格变化
![带有可调滑块的可变字体“wght”。](assets/variable-fonts-are-here-to-stay/img-02.webp)

*一个具有两个字轴（字重和字宽）的可变字体。所有字轴都可以组合，因此你可以将常规体向粗体方向调整 70%、向窄体方向调整 30%。*

可变字体中的每一种变化都定义在一个字轴上——本质上是一个具有最小值、最大值和默认值的滑动刻度。

当在可变字体的字轴上设定数值时，它们会产生所谓的实例——一种独特的字体，其工作方式与老式静态字体完全相同。由于任何给定的可变字体都有数百万个可能的实例，字体设计师通过提供预设的“命名实例”来让事情更易于管理，这些实例会显示在字体菜单中以便于选择（即使在 Word 和 TextEdit 这类原本不支持可变字体的应用中也是如此）。

目前，Microsoft OpenType 规范本身有五个已注册的字轴——字重、字宽、斜体、倾斜和光学尺寸。注册意味着字轴设置有明确的定义，并在许多不同的字体中普遍使用，而且在字体之间切换时可以保留其设置而不是丢弃。到目前为止，Microsoft 已定义了以下字轴：

- 字重，值 100 为细体，400 为常规体，800 为特粗体
- 字宽，值 100 为正常宽度，200 为双倍宽度，50 为半宽度
- 斜体，0 表示罗马体字母，1 表示斜体形式
- 倾斜，其值以度为单位设置倾斜角度
- 光学尺寸，其值设置设计可以响应的点大小

除了这 5 个轴之外，字体还可以拥有自己的轴，以定制任何其他元素，例如 x 高度、衬线风格、笔画对比度和垂直对齐。设计师和开发者必须去了解它们如何运作，因此字体设计师可能会在字体样张中说明更复杂的轴如何在字体中发挥作用。以下是 Google Fonts 近期委托的两个字体项目示例，用以展示可变字体能够实现的效果：

“Recursive 使用其 Casual 轴提供一系列个性，让你能为任何语境找到恰到好处的语调。沿着这个轴，字形在笔画曲率、对比度和端点上进行调节，从坚实、理性的 Linear 过渡到友好、充满活力的 Casual。”——[recursive.design](http://recursive.design/)

“Wonk 轴控制‘古怪’字符的替换。这些替换会在较小字号（18 pt 及以下）自动切换，但在较大的光学字号下可以手动切换。h、n 和 m 字形中的‘倾斜’是借自 Windsor 的一个特征。”——[fraunces.undercase.xyz](https://fraunces.undercase.xyz/)

## 如何在 CSS 中使用可变字体
![展示“font-variation-settings”的 CSS 代码片段。](assets/variable-fonts-are-here-to-stay/img-03.webp)

*使用 CSS font-variation-settings 属性设置四个轴：字重、字宽和两个自定义轴。*

在 CSS 中，[font-weight](https://developer.mozilla.org/en-US/docs/Web/CSS/font-weight) 和 [font-stretch](https://developer.mozilla.org/en-US/docs/Web/CSS/font-stretch) 使用数值直接控制 Weight 和 Width 轴。对于其他轴，新的 [font-variation-settings](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variation-settings) 属性可以可靠地设置任何轴的值，不过若要实现级联值，使用 CSS 自定义属性会有所帮助。轴通过其标签名指定，即四字符代码，例如“wght”表示字重、“wdth”表示字宽，等等。如果你想把轴的控制权交给用户，可以尝试使用 [range 滑块控件](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range) 作为滑块，再加一点 JavaScript（如这个 [CodePen](https://codepen.io/lorp/pen/ZEbqGYG) 示例所示）。

一个新的 CSS 属性是 [font-optical-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/font-optical-sizing)，它默认开启。这会告诉浏览器自动控制光学尺寸轴——标题、段落和说明文字的样式都能完美调校，且全部来自同一款字体。Type Network 的 [Amstelvar](https://github.com/TypeNetwork/Amstelvar) 和 [Roboto Flex](https://github.com/TypeNetwork/Roboto-Flex) 字族提供全套光学尺寸，从极细极窄到极粗极宽，从 8 pt 到 144 pt。

这些字体还开创了一组额外的参数化轴，使视觉设计师和自动化系统都能精细调整排版，例如以全新水平的精度指定字干宽度、字怀高度和其他细节。这种新的排版控制水平可用于在布局中紧密搭配其他字体和图形元素，如 [TypeNetwork 的可变字体手册](https://variablefonts.typenetwork.com/)中的示例所示。

在 Firefox 中，页面检查器针对可变字体进行了增强；其强大的新[字体面板](https://developer.mozilla.org/en-US/docs/Tools/Page_Inspector/How_to/View_fonts)提供易于使用的滑块来编辑轴设置，还有一个下拉列表用于选择字体预定义的命名实例。

![代码编辑器展示在“Fonts”设置中自定义斜体样式。“Hello, World!”以大型、粗体、非斜体字体显示。](assets/variable-fonts-are-here-to-stay/img-04.webp)

*Firefox v63+ 中的页面检查器面板允许你在任何使用可变字体的元素上调整轴并选择命名实例（[观看完整演示](https://youtu.be/aQDglz5sZSk)，来自 Mozilla Hacks）。*

## 但它们是如何工作的？
数学让这一切成为可能。与静态字体一样，在可变字体内部，字形轮廓由[贝塞尔曲线](https://en.wikipedia.org/wiki/B%C3%A9zier_curve)定义（每条曲线有三到四个点，类似于[可缩放矢量图形](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths)的曲线）。默认的字形轮廓集由一到两个额外的轮廓补充，用于每个轴的两端。额外的轮廓也可以穿插其间。

获得无数中间形态的数学原理被称为线性插值。自 20 世纪 90 年代以来，[Adobe](https://en.wikipedia.org/wiki/Multiple_master_fonts) 和 [Apple](https://en.wikipedia.org/wiki/Apple_Advanced_Typography) 等科技公司就一直将其用于字体变体，相关工具也早已成为字体设计师工作流程中的标准组成部分。多年来，大多数字体家族都被设计为少量主字体样式，再通过插值生成作为独立字体样式发布的所有实例。

## 探索设计空间
为了直观呈现大型字体家族，字体设计师常常会谈及字体的设计空间。可变字体的每个轴都可以视为坐标系中的一个维度；例如，单轴字体的设计空间是一条线，双轴字体的设计空间是一个正方形，三轴字体的设计空间是一个立方体，依此类推。设计空间内的任意一组数值（或位置）都代表字体的一个不同实例。

如果这听起来很复杂，那是因为它确实复杂；大多数人的大脑无法构想二维以上的概念，更不用说十个或更多维度了。探索这些令人费解的空间的一个好方法，是通过运动穿行其中。每秒多次更新多个变体设置，我们就能创造动画。

![带有“Animation”字样的 CSS 动画窗口。](assets/variable-fonts-are-here-to-stay/img-05.webp)

*在网页上，借助简单的 JS，甚至纯 CSS，就能轻松为可变字体制作动画。上图所示的涟漪效果使用了一个字重轴。如需了解更多细节，请[查看制作此插图的 Codepen 网页代码](https://codepen.io/davelab6/pen/QWEJpWa)。*

在网页上，JavaScript 是快速调整 CSS 变体设置以创造动效的一种方式，但通常更好的做法是使用 [CSS transition](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Transitions/Using_CSS_transitions) 和 [CSS animation](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations)；这些属性与 font-weight、font-stretch 和 font-variation-settings 配合使用效果很好。

UI 中的细腻动画正日益成为设计师工具包的一部分，正如 [Material Design：理解动效](https://material.io/design/motion/understanding-motion.html)中的示例所示。运用得当，动效可以帮助 UX 设计师建立层级、提供反馈、避免不连续、增添个性，并传达可能的操作。一个非常简单却令人愉悦的效果，可以通过 CSS transition 和 :hover 伪类实现，在光标进入元素时逐渐改变一个字重轴的值。

还要记住，如今的字体远不止字母数字字符。Emoji 表情集在日常使用中随处可见，并且可以重新设计、重新诠释为可变字体，还可以制作动画——因此，字体中也可以出现[奔跑的马 emoji](https://codepen.io/lorp/pen/PRdNYq/)！

![HTML 代码将一张小的静态马匹图像转换为一段大幅的黑色剪影奔马动画。](assets/variable-fonts-are-here-to-stay/img-06.webp)

*以可变字体实现的 Muybridge 动画。该字体在时间轴上放置了 16 个主样式中的一个字形。插值通过 CSS animation 属性实现。如需了解更多细节，请[查看制作此插图的代码](https://codepen.io/lorp/pen/PRdNYq)。*

## 将控制权交给设计师和开发者
首批支持可变字体的大型设计软件是 Adobe Photoshop、Illustrator 和 InDesign。如今，这些程序中已捆绑了多款可变字体，因此使用 Creative Cloud 的数百万人现在都能体验这种全新的排版潜力。数字设计工具 [Sketch](https://blog.sketchapp.com/variable-fonts-improved-opentype-support-and-a-new-data-plugin-whats-new-in-sketch-e16f81bf8b75) 已加入全面支持，[CorelDRAW](https://learn.corel.com/tutorials/coreldraw-variable-fonts/) 也是如此。

在网页方面，所有主流浏览器现已在桌面端和移动端支持可变字体。Windows、macOS、iOS 和 Android 最新版本的底层 API 也为应用开发者提供了访问途径。如果你想查找一份精心维护的可变字体可用平台列表，设计师 Nick Sherman 在 [v-fonts.com/support](https://v-fonts.com/support) 维护着一个数据库。

Google Fonts [现已提供仅显示可变字体的筛选功能](https://fonts.google.com/?vfonly=true)，并提供了[面向开发者的表格](http://fonts.google.com/variablefonts)，列出所有轴及其最小值、默认值和最大值。

终于，字体设计师多年来一直在使用的插值能力，现已能在标准应用中使用，并且人人皆可掌握。这类新型字体既可以通过肉眼或自动化方式精细调节：无论是为了一份简单文档只调一次，还是为了实时交互与动画每秒调节多次，都能胜任。使用可变字体去探索并进一步拓展设计的灵活性与新边界——同时还能节省网络带宽。

## 资源
**来自 Google 的可变字体与文档**

- [Google Fonts 字体目录](https://fonts.google.com/?vfonly=true)（筛选：可变字体）
- [Google Fonts 轴值表](https://fonts.google.com/variablefonts)
- [Google Fonts 开发者文档 CSS API 更新](https://developers.google.com/fonts/docs/css2)
- [web.dev 网络上的可变字体入门](https://web.dev/variable-fonts/)

**带交互控件的试验场**

- [v-fonts](https://v-fonts.com/)
- [Axis-Praxis](https://www.axis-praxis.org/)
- [Dinamo Font Gauntlet](https://dinamodarkroom.com/gauntlet/)
- [Font Playground](https://play.typedetail.com/)
- [TypeShift](http://typeshiftapp.com/)
- [Typetura App](https://app.typetura.com/)

**可变字体使用指南**

- [可变字体入门指南](http://variablefonts.io/)，Jason Pamental
- [面向开发者的可变字体](http://variablefonts.dev/)，Mandy Michael
- [Type Network 的可变字体手册](https://variablefonts.typenetwork.com/)，David Berlow
- [灵活排版](http://flexibletypesetting.com/)，Tim Brown
- [流式字体排印](https://typetura.scottkellum.com/)，Scott Kellum
- [如何在真实项目中使用可变字体](https://medium.com/clear-left-thinking/how-to-use-variable-fonts-in-the-real-world-e6d73065a604)，Richard Rutter

---
*原文：[Variable Fonts Are Here to Stay](https://design.google/library/variable-fonts-are-here-to-stay)，Google Design，2020-11-10。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
