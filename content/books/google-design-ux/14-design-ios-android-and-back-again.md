# 从 iOS 到 Android（再回到 iOS）

在不同平台之间进行设计和开发，很像是在不同国家旅行。无论你身在何处，你都会经历相同的动作——睡觉、吃饭、观光——但你所在国家的习俗决定了你如何去做这些事情。在某些国家，可以把人推上火车，或者用刀叉吃汉堡。同样地，如果你的产品首先是为 iOS 开发的，你不应该简单地期望可以毫无问题地将其移植到 Android，因为你的应用会显得水土不服。在开始设计和开发之前，理解每个平台的习惯用法和行为方式非常重要。这样，你的用户才能在他们原生的平台上使用并轻松理解你的应用，而你也能获得产品最清晰、最真实的版本——无论在哪里使用。本指南将带你了解一些实用技巧，帮助你在从 iOS 迁移到 Android（以及再回来）的过程中避免文化隔阂。

## 熟悉 Material Design

Material Design 是一种跨产品、跨平台设计的新方法，它使用有形的表面、大胆的图形设计和有意义的动效来帮助定义软件应有的行为方式。它也是 Android 5.0+ 设备的默认视觉语言，因此无论你从哪里开始开发，学习该系统的原则都将对你的项目大有裨益。

![在深色背景上，带有空白屏幕和粉色悬浮操作按钮（FAB）的智能手机形成对角线排列。](assets/design-ios-android-and-back-again/img-01.webp)

## 从 iOS 到 Android 的设计（以及再回来）

![带有浮动卡片和悬浮操作按钮（FAB）的智能手机等距视图。](assets/design-ios-android-and-back-again/img-02.webp)

[Material Design 指南](https://material.google.com/)提供了全面的指导，但我们梳理出了几个当你从 iOS 转过来时需要关注的关键主题。

**表面与深度**

iOS 惯常使用模糊效果来表现深度，但在 Android 中，你需要关注对抬升表面和阴影的审慎运用。这些特性适用于 Material Design 中的对象，有助于创建一个将在各应用中一致应用的空间模型。

**交互与动效**

Material Design 非常强调用户发起的动效和触摸响应。当你触摸一个元素时，除了从手指处扩散的触摸涟漪外，按钮还可以在高度上抬升（本质上是它们的阴影变大）来“迎接”你的手指。这种“磁性”反应有别于 iOS 和整个 Web 上常见的触摸反馈样式，如颜色变化或变暗。这种磁性反应是真正的数字化体验。

[![视频画面](assets/design-ios-android-and-back-again/video-01.webp)](https://storage.googleapis.com/gd-prod/media/4342e9df-c9fb-4d9a-aea2-9b84a725f36d_article-ios-to-android-inline-02.mp4)

*视频：原站视频*

此外，触摸涟漪和磁性反应都会在默认状态和按下状态之间平滑过渡，而不是使用两张离散的图片。这是 Material Design 中视觉连续性概念在近乎微观层面上的绝佳示例。

**布局网格**

平面设计中一个在 Android 和 Material Design 中都无处不在的惯例是严格遵循网格系统。所有内容都对 8dp 网格对齐（参见下方的 DP），从而在各应用中创造一致的视觉节奏。例如，按钮通常高 48dp，[应用栏](https://material.google.com/layout/structure.html#structure-app-bar)默认高 56dp，元素之间的间距是 8dp 的倍数。

> 在开始设计和开发之前，理解每个平台的习惯用法和行为方式非常重要。

![手机显示包含三条消息预览的收件箱。一致的间距和参考线组织着各个元素。粉色和灰色点缀增添了视觉趣味。](assets/design-ios-android-and-back-again/img-03.webp)

此外，文本和其他元素通常与基准线左对齐或右对齐，这些基准线类似于杂志或书籍中定义页边距的垂直线。手机的基准线标准为 16dp 和 72dp，但可以根据具体应用的需求或挑战进行自定义。

**排版**

字体在 Android 和 Material Design 中扮演着极其重要的角色。Roboto 是 Android 的默认字体家族，包含多种字重以及一个窄体变体。然而，与 iOS 一样，你应该将品牌的字体排版体系融入你的应用中。务必在几台 Android 设备上测试你的字体，因为 Android 的字体布局引擎和光栅化器与 OSX 和 iOS 中的不同。有时同一款字体在一种字体格式下看起来比另一种更好，所以一定要分别对字体的 OTF 和 TTF 格式进行采样测试。最后，排版使用 4dp 的稍精细基线网格，因此行高应为 20dp、24dp、32dp、36dp 等。

## Android 有什么不同？

现在你已经对 Material Design 有了一些了解，接下来我们谈谈 Android 与 iOS 及其他平台的不同之处。

**使用密度无关像素（dp），并以 1x 进行矢量设计**

在 Android 上，关键的度量单位是密度无关像素，通常缩写为 DIP 或 DP。如果你来自 iOS 或网页设计背景，DP 本质上等同于 iOS 上的点或 CSS 像素。用 DP 来度量和设定尺寸，可以确保你的设计在不同密度的设备上具有一致的物理尺寸。

![两部手机显示一个粉色圆形。左侧手机的圆形边缘呈像素化；右侧手机的圆形边缘平滑。文字：像素；密度无关像素。](assets/design-ios-android-and-back-again/img-04.webp)

Android 上 DP 的定义很简单：

1dp = 1px @ 1x（Android 上的 1x 即 160dpi）

> 用 DP 来度量和设定尺寸，可以确保你的设计在不同密度的设备上具有一致的物理尺寸。

使用 Sketch 或 Illustrator 等矢量软件（或在 Photoshop 中使用形状）以 DP 为单位设计从布局到图标的一切内容，可以让数学计算轻松许多，并且不会牺牲你通常从位图图像中获得的任何视觉质量。当需要导出图标或其他静态资源时，请按下方列出的关键密度进行导出。

请注意，Android 会为你缩放资源，因此你不必总是为每个密度桶都提供一份资源。开发者也有大量工具可用于自动生成缩小版本。此外，Android 5.0 内置了对矢量图标的支持，市面上也有许多工具可以免除逐密度导出图标资源的麻烦。有关度量单位和密度的更多内容，请查看 [Material Design 指南](https://material.google.com/layout/units-measurements.html)中的建议以及 [Sebastien Gabriel 的 DPI 设计师指南](http://sebastien-gabriel.com/designers-guide-to-dpi/)。

**应用与 Activity**

在底层，Android 应用只是一组“Activity”的集合——每个 Activity 通常对应应用中的一个屏幕。Activity 之间通过“Intent”连接。例如，当你在 Activity A 中按下按钮时，它可以触发一个代表“启动 Activity B”的 Intent。听起来很直接，对吧？Intent 真正强大的地方在于：

* 它们能够跨应用工作（类似于原生桌面和 iOS 应用中自定义 URL scheme 的增强版本）
* 它们可以被通用地定义，甚至能向前一个 Activity 返回信息（例如“启动一个拍照应用并把照片给我”）

> Intent 让你无需重复造轮子。

例如，假设你正在构建一个消息应用。在这类应用中允许用户发送图片是常见做法。你的第一反应可能是设计一个相机界面，再加上一个相册选择器，甚至可能还有一个照片编辑器。幸运的是，意图（intent）让你不必重新造轮子；更妙的是，它们让用户可以选择自己已安装的任意相机应用、相册选择器或照片编辑应用。流程将是：

1. 用户在你的应用中点击“发送照片”。这会触发一个表示“拍摄或选择照片”的意图。Android 上的大多数相机应用都在其“拍摄照片”活动中支持该意图。
2. 用户被带到他们选择的相机应用。拍摄照片后，相机应用可能会向他们显示“编辑照片”选项。相机应用可以触发一个表示“编辑此照片”的意图。
3. 用户可能会看到能够编辑照片的应用列表，并可能选择其中一个。编辑照片后，他们可以按“确定”并被引导回你的应用。照片编辑应用将编辑后的照片传回给相机应用，相机应用再将该照片传回给你的应用。
4. 你的应用接收编辑后的照片，并将其作为消息发送出去。

iOS 8 中提供的许多应用扩展在 Android 上都有使用意图实现的对应功能。例如，要允许应用与你的应用分享照片或一段文本，只需确保你应用中的“撰写消息”活动支持表示“分享这段文本”和“分享这张照片”的意图即可。

意图还允许你用对应的原生应用替换网站。例如，如果你应用中的某个项目详情活动声明它支持表示“查看 www.example.com/item/\*”的意图，那么在网页浏览器中点击此类链接时，用户将可以选择是访问该网页，还是在你的原生应用内查看该项目（并可能保存其偏好）。

**系统状态栏、导航栏和物理按键**

在 Android 上，用户始终可以使用系统的“返回”、“主屏幕”，并且通常还有“概览”（原“最近” Recent）功能。系统的“返回”、“主屏幕”和“概览”控件既可以以硬件按键的形式呈现，也可以以屏幕底部软件渲染的按钮栏形式呈现，后者在 Android 上称为“导航栏”（不要与 iOS 上的导航栏混淆，iOS 的导航栏与 Android 上的[应用栏](https://material.google.com/layout/structure.html#structure-app-bar)类似，用于承载应用标题和操作）。

![一台屏幕为空白、带有粉色导航栏的智能手机，导航栏包含返回、主屏幕和最近应用按钮。](assets/design-ios-android-and-back-again/img-05.webp)

Android 设备同样包含常驻状态栏，可用于访问通知，以及查看本地时间、信号强度、电量等信息。Android 会为软件导航栏（如果存在）以及状态栏预留空间，自动缩减应用可用的屏幕区域。例如，在 Nexus 5 上，屏幕尺寸为 360x640dp，而竖屏模式下导航栏高 48dp、状态栏高 24dp，因此应用可用于呈现内容的区域为 360x568dp。虽然你可以隐藏状态栏（在有限情况下甚至可隐藏导航栏），但最好保留系统 UI，让用户能够即时使用这些系统功能。Android 4.4 和 5.0 引入了新特性，允许你在系统 UI 后方绘制内容，以更具沉浸感的方式呈现应用内容。最后，Android 设备保证配有硬件音量键，因此在大多数情况下，你无需在软件 UI 中加入音量控制。

**系统返回键**

系统 [返回](http://developer.android.com/design/patterns/navigation.html) 键始终存在于每台 Android 设备上，它可以是实体按键，也可以位于屏幕上的系统导航栏中。作为设计师，你很少需要为返回键定义功能。通常你无需自定义 Android 返回键的默认行为。默认情况下，按下返回键会关闭当前屏幕并带你返回上一屏幕，即使该屏幕属于另一个应用（例如，另一个应用通过 intent 打开了你的照片编辑应用）。如果你处于应用的首个屏幕，按下返回键会带你进入用户的主屏幕。在主屏幕按下返回键不会继续后退。请注意，返回键与出现在应用详情屏幕中的 [向上图标](http://developer.android.com/design/patterns/navigation.html) 不同。返回键按时间顺序导航，而向上键则沿应用的层级结构向上导航，且绝不应将用户踢出应用，即使你是从另一个应用进入的。请记住，向上按钮右侧的文字与按钮本身并无关联，这与 iOS 不同。如果该文字存在，它应表示当前屏幕的标题。

**底部标签页**

在 iOS 上，常用底部标签栏在应用内的视图之间切换。[底部导航](https://material.google.com/components/bottom-navigation.html) Material Design 模式包含了在 Android 上采用此导航结构的最佳实践，包括对返回键、滚动与滑动行为以及视觉样式的影响。

在 Android 上，也常在屏幕顶部使用标签栏。在多种情况下，[顶部标签栏](https://material.google.com/components/tabs.html) 更为可取：

* 如果需要在标签间滑动（避免为底部导航使用滑动）
* 如果其他元素（例如音乐播放器的“正在播放”栏）需要占用底部区域

![两部手机展示 iOS 与 Android 的 UI 差异。iOS 具有底部标签栏，而 Android 具有带标题与图标的顶部应用栏。](assets/design-ios-android-and-back-again/img-06.webp)

最后，请牢记这两种方式之间的一些关键差异：

* 底部导航栏可以跨类别和详情页面持续存在，而顶部标签栏则极不鼓励这样做
* 底部导航栏始终代表应用信息层级的最顶层，而顶部标签可用于任何层级
* 与底部导航栏配合使用时，导航抽屉通常包含额外的顶层目标，而顶部标签栏始终从属于导航抽屉中的项目

**手势**

提供触摸手势来操作你的应用，是让体验变得快速、流畅且愉悦的绝佳方式。你应始终留意用户对平台上基于手势的交互的期望。在 Android 上，大多数常见手势都有非常标准化的行为，因此用户会期望你的应用支持这些行为。[material design 指南](https://material.google.com/patterns/gestures.html#gestures-touch-mechanics)中有整整一节介绍手势，但最重要的是把几个关键手势做对。

水平滑动在触摸设备上无处不在。与 iOS 不同，在 Android 上，在标签内水平滑动**必须**切换标签——这是一项关键的预期行为。在标签之外，滑动通常用于轮播，或从集合中移除元素，例如从列表中移除某一项。在 Android 上提供水平滚动并不常见；按页面边界对齐更为常见。

至于垂直轴，Android 上更偏好连续滚动，按页面边界对齐则不太受鼓励。Material design 鼓励使用[滚动技巧](https://material.google.com/patterns/scrolling-techniques.html)（如固定）来优化不同滚动位置下的布局。例如，应用栏可以在你向下滚动时滑走，并在你向上滚动时重新出现。

从屏幕左边缘或右边缘滑动也是一种常见手势。与 iOS 不同（iOS 中左边缘滑动会返回上一屏），Android 将边缘滑动保留给两种行为。第一，如果屏幕左侧或右侧有抽屉，例如导航抽屉（或“汉堡菜单”），从屏幕侧边向内滑动应打开抽屉。第二，如果你的标签内有可内部滑动的内容，从边缘滑动应切换标签。

最后要考虑的一种手势是长按。在 Android 上，长按某一项应[选中它](https://material.google.com/patterns/selection.html)、开始拖动该项，或什么都不做。避免将长按用于上下文菜单，或用于捷径等其他功能的较少预期的行为。由于长按是一种较为隐藏的手势，其行为通常并不明显，因此最好严格遵循平台规范。如果你确实需要在项目上暴露上下文操作，请使用屏幕上的可供性元素，例如[溢出图标和弹出菜单](https://material.google.com/components/menus.html#menus-usage)。

**要点**

* Android 使用 DP 单位，这基本上相当于 iOS 中的点或 CSS 像素。1dp = 1px @ 1x（或 160dpi）
* 在 Android 上，应用可以与其他应用深度集成，从而无需为拍照或分享内容到社交媒体等事情重新造轮子。
* Android 除了 Home 和 Overview（用于任务切换）之外，还提供系统 Back 按钮。
* 在[底部导航](https://material.google.com/components/bottom-navigation.html)和[顶部标签栏](https://material.google.com/components/tabs.html)之间做决定时，请考虑信息层级、跨类别和详情页面的持续性，以及滑动行为。
* 长按应选中某一项、开始拖动它，或什么都不做。不要将长按用于意想不到的行为。

## Android 设计实践

现在我们已经介绍了 Android 的一些核心差异，让我们来看一些最佳实践和实用技巧。

**我的画板应该多大？**

设计师在起步时最常见的问题之一就是使用多大尺寸的画板。虽然没有一套能覆盖所有 Android 设备的精确尺寸，但下表应该是一个不错的起点。作为一般规则，针对 5 英寸手机和 9 英寸平板尺寸进行设计，就能让你完成大部分工作。

**可拉伸 UI 元素怎么办？**

Android 内置支持可拉伸图片（用于自定义按钮等），类似于 iOS 的可拉伸图片构造。在 Android 上，这些被称为“nine-patch”（九宫格图片）。与 iOS 不同，Android 的 nine-patch 图片沿边缘包含像素，用于指示拉伸、内边距和光学边界信息：

由于 nine-patch 包含这些额外信息，其文件名必须以 .9.png 结尾，以便与普通 PNG 文件区分。

如今 nine-patch 已较少使用，因为 Material Design 的简单形状（例如扁平圆角矩形）可以直接用代码描述。不过，它们为自定义 UI 元素提供了极大的灵活性。如果你用它们来构建可拉伸 UI 元素，记得为各种密度提供对应的 nine-patch，以确保你的 UI 元素在任何屏幕上看起来都清晰锐利。有些工具可以简化跨不同密度创建 nine-patch 的过程，例如 [Asset Studio](http://romannurik.github.io/AndroidAssetStudio/nine-patches.html)。

**旧版本的 Android**

为 Android 设计时，一个常见的顾虑是平台版本的多样性，以及这些版本在视觉样式和可用 UI 框架上的差异。例如，虽然 Android 5.0 首次原生支持共享元素转场，但早期版本的平台并不提供这些功能。

你可能立刻会想，需要为应用设计两个版本：一个针对 Material Design 和 Android 5.0 构建，另一个面向更早的版本。虽然这种做法当然可行，但并非必要。

> 对于 Material Design 的大多数元素，都存在一条非常清晰、往往是标准的路径，说明它们如何跨操作系统版本实现。

实际上，为早期版本的 Android 设计（和开发）并没有那么困难。对于 Material Design 的大多数元素，都存在一条非常清晰、往往是标准的路径，说明它们如何跨操作系统版本实现。例如：

* 工具栏、导航抽屉、标签页、FAB、动态着色的表单控件等核心 UI 组件，都可以借助 [AppCompat](https://developer.android.com/tools/support-library/features.html#v7-appcompat) 和 Android Design 库等支持库，在各平台版本上使用。
* 字体、图标和图像等大多数内容元素并不绑定于任何特定的平台版本，可以轻松地跨平台版本实现。
* 虽然许多较新的转场和动画特性（如动画矢量图、圆形揭示和共享元素转场）仅在 Android 5.0 上可用，但你通常可以回退到更简单的转场，如淡入淡出、滑动和缩放，来传达类似的效果。这并不需要构建一个完全独立的应用——只需对较小的功能片段做特殊处理即可。

> 尽早且经常与你的开发者沟通交流，这一点至关重要。

尽早并经常与开发者沟通至关重要，讨论如何针对较早版本的 Android 最好地处理应用的各个方面。你很少需要为旧平台版本做特殊的设计工作。

**为 Android 平板电脑设计**

除非你想为平板电脑用户提供完全不同的体验，否则无需设计一个完全独立的应用。相反，你应该设计一个单一应用，在手机和平板电脑上都能最佳地利用空间。

成功针对大屏幕优化的关键在于适应性。Android 平板电脑屏幕对角线尺寸从 7 英寸到 12 英寸不等，因此你不能只局限于某一个方向上的某一种尺寸。就像响应式网页设计一样，你应该考虑应用如何根据不同的可用屏幕宽度进行布局。更具体地说，思考每一个主要内容元素，并问自己以下问题：

* 行宽达到多少时，这些文本行会变得过长（每行超过约 75 个字符）？
* 宽度达到多少时，图片宽高比或布局会变得不协调？
* 宽度达到多少时，全宽按钮会变得过宽？

这些问题的答案应该能帮助你发现**内容中的自然断点**，从而触发更大的边距、图片尺寸、字体大小，或额外内容面板、导航面板的引入。这种方法会比纯粹基于设备形态因素做设计决策产生更加通用的 UI。它也会让你更容易同时支持平板电脑的横屏和竖屏方向，而这正是 Android 平板电脑用户的普遍期望。

一旦你理解了内容的自然断点，从 iOS 世界转向 Android 平板电脑时还有几点需要记住。与 Apple 的 iPad 不同，大多数 Android 平板电脑采用 16:9 的屏幕比例（Nexus 9 是例外）。这意味着虽然全屏视频看起来总是很棒，但你略矮的横屏布局可能需要一些垂直滚动，而略窄的竖屏布局可能无法容纳你原本以为能放下的那么多内容面板。再次强调，基于内容的断点是你最好的帮手——始终优先考虑内容，其次再考虑屏幕尺寸。

关于为 Android 平板电脑设计的更多内容，请查看 Material Design 指南中的[布局结构](https://material.google.com/layout/structure.html)、应用结构和[线框模板](https://material.google.com/resources/layout-templates.html)资源，以及[这篇虽旧但实用的文章](http://android-developers.blogspot.com/2012/11/designing-for-tablets-were-here-to-help.html)。

**要点**

* 设计一次应用，并针对平板电脑和较旧版本的 Android 优化设计——不要为每种配置设计独立的应用。
* 在所有 Android 版本上实现 Material Design 有一条清晰、标准的路径。
* 在进行线框图或效果图设计时，使用常用画板尺寸列表。
* Android 提供九宫格图（9-patches），其作用类似 iOS 的可拉伸图片，但拉伸信息内置于图形本身之中。

**后续步骤**

使用 Material Design 为 Android 设计与其他以移动端为主的平台设计并没有太大不同。有一小部分核心平台标准，以及一套全面且精心记录的指南和建议。但更重要的是，这里有充足的[创意与创新](https://design.google/library/staying-true-to-your-identity-material-branding)空间。Material Design 旨在灵活且开放，专注于跨产品和平台的交互、视觉和动效设计基础，让设计师可以自由表达自己的想法。当你构思下一个出色的应用时，不妨看看这些[Android 上的 Material Design](https://g.co/materialshowcase)示例。在你发布作品后，请在 Google+ 或 Twitter 上告诉我们！

**延伸阅读**

* [应用图标指南](https://material.google.com/style/icons.html#icons-product-icons)（[使用此工具制作效果图](http://romannurik.github.io/AndroidAssetStudio/icons-launcher.html)）
* [在 Material 中表达品牌](https://design.google/library/staying-true-to-your-identity-material-branding)

---
*原文：[From iOS to Android (and Back Again)](https://design.google/library/design-ios-android-and-back-again)，Google Design，2015-05-25。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
