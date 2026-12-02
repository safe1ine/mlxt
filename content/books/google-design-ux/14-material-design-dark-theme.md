# 步入深色

在计算技术的黎明时期，屏幕是一片漆黑。即使你从未使用过这些早期的终端设备，你也一定能想象出它们的样子：等宽字体的字母和数字，在无尽的黑暗虚空中闪烁着荧光绿，由基本的阴极射线管和一层磷光涂层驱动。夜猫子程序员、工程师以及患有眼部疾病的人长期以来一直偏爱这些深色界面带来的慰藉——既能缓解过亮屏幕造成的视疲劳，又能获得沉浸式的使用环境。

如今，新的深色 UI 正在互联网和操作系统中遍地开花，而且比以往任何时候都更加精致；Material 最近发布的[深色主题指南](https://material.io/design/color/dark-theme.html)在色彩和明暗方面的考量，是那些原始终端所无法实现的。Material 的深色设计系统以低光环境为出发点，重新思考了对比度和色彩饱和度，使界面既美观又清晰易读，同时精心保留了品牌识别度。每个应用或产品在采用深色主题时都会略有不同：Google Calendar 创建了一套全新的、富有表现力的色彩系统，Android Auto 优先考虑一眼可读性，而 Google Photos 和 Google News 则专注于精心选择的对比度，让第三方内容大放异彩。继续阅读，了解更多关于这些产品如何诠释和实施深色主题的内容——以及你该如何做到。

![十五个圆圈展示了月相的变化。每个圆圈内都有一个加号，当黑色阴影悄然掠过白色圆圈时，加号保持静止不动。](assets/material-design-dark-theme/img-01.webp)

![Google Photos 应用的截图展示了照片分享选项、图片查看、照片网格视图和搜索功能。](assets/material-design-dark-theme/img-02.webp)

## 图像：以低对比度灰色保留鲜艳感

设计照片类产品有其精妙之处，因为被整理或存储的图像属于每一位个体用户，代表着个人回忆或专业作品。能够突出并尊重用户的照片——而不对其进行任何调整——需要格外轻柔的处理方式。 [Google Photos](https://play.google.com/store/apps/details?id=com.google.android.apps.photos&referrer=utm_source%3Daboutpage) 团队在实施自己的深色主题时始终将此铭记于心，选择对 Material 的指南进行定制，创造出一种低对比度方案，让每张照片都能闪耀。背景采用深灰色而非纯黑色渲染，因为这种饱和度与明亮像素形成良好对比，能更好地呈现色彩丰富的照片，而图标则以低饱和度的柔和灰色和蓝色呈现，以确保更强的可读性。深色背景甚至能营造出一种幻灯片放映效果，非常适合随意浏览——想象一下在家里关掉灯光观看家庭视频，或将度假照片投影到墙上。

## 色彩：保持情感表达力，同时确保可读性

Material Design 的色彩系统核心在于将主色和辅助色配对，然后在这些色调上创建变化，形成一套完整的色彩组合（你可以使用 [Material 的内联色彩工具](https://material.io/design/color/the-color-system.html#tools-for-picking-colors)亲自尝试）。但将这些相同的颜色放在深色背景上，它们看起来会截然不同。以 [Google Calendar](https://calendar.google.com/calendar/r) 为例，每个人都可以从无限的色调中自定义自己的日历，而安排多人活动时颜色很快就会变得丰富多样。借助 Material 指南，Calendar 打造了一套内部系统，用于[将广泛的色彩适配到深色主题](https://material.io/design/color/dark-theme.html#ui-application)，降低色调饱和度并定义亮度，同时仍然让用户以彩虹中的任何色调来表达自我。最终呈现的是鲜艳的色彩，在炭灰色背景上显得浑然天成。

![三张深色主题日历应用截图展示了二月的活动。](assets/material-design-dark-theme/img-03.gif)

*Google Calendar 的深色主题依赖于一套低饱和度但仍富有表现力的色彩系统。*

![Google News 移动应用首页截图。头条新闻包括 NASA 的 TESS 卫星发射、一场大型风暴以及迈阿密学生的考试成绩。](assets/material-design-dark-theme/img-04.gif)

*深灰色背景让 Google News 能够展示头条新闻和图片，兼顾长文阅读者的需求。*

## 内容：减少高对比度模糊，提升阅读体验

你无法预知当天的新闻内容。与 Google Photos 类似，从事新闻聚合应用设计的设计师必须应对不可预测且不断变化的图像，不过标题和正文内容倒是稳定的常量。为 [Google News](https://play.google.com/store/apps/details?id=com.google.android.apps.magazines&hl=en_US) 设计深色主题时，必须考虑像素渗色问题——即白色小字在深色背景下对比过强而产生模糊（可以想象成印刷报纸上墨水渗色的反面：黑色字母在白色纸张上晕开）。为了减少模糊，设计团队采用了与 Google Photos 相同的深灰色背景，使浅灰色文字清晰可读，并将“视觉振动”降至最低。灰色表面也更容易在明暗之间创建渐变，从而形成[具有层次感的表面](https://material.io/design/color/dark-theme.html#properties)——这是任何 Material Design 界面的关键要素。

## 层级：简化界面，让信息一目了然

驾驶员越来越多地依赖车载仪表盘、智能手表和手机等屏幕来导航或播放音乐。[Android Auto](https://www.android.com/auto/) 巧妙地整合了最相关的媒体应用和 Google Assistant，带来更加免手动的体验，而深色主题的引入让这一切在白天和夜间驾驶时都更加安全。部分原因在于 Android Auto 运行在 OLED 屏幕上，[比传统屏幕发出更少的光线](https://material.io/design/color/dark-theme.html#usage)——尤其是在深色主题下渲染时——从而减少了对驾驶员的眩光。为了进一步提升深色主题下的信息可读性，Android Auto 还选择保持图形简洁。Material 指南建议使用多层图形来构建信息层级，但 Android Auto 使用的层级比大多数 Material 应用都要少。这样，驾驶员无需在视觉上梳理那么多层级的信息，目光可以始终留在路面上。

![Android Auto 界面，展示导航、最近播放的音乐、通讯选项和应用图标。](assets/material-design-dark-theme/img-05.webp)

这些产品各自体现了 Material 深色主题的关键原则——使用烟灰色减轻眼睛疲劳和像素渗色，降低色彩饱和度同时保持其情感共鸣——但 Material Design 的[深色主题指南](https://material.io/design/color/dark-theme.html)探讨得更为深入。从利用多层表面营造幽暗的层次感，到调整插图使其更具“夜间感”，探索这些建议，然后开始[设计](https://codelabs.developers.google.com/codelabs/design-material-darktheme/#0)和[开发](https://material.io/develop/android/theming/dark/)你自己的深色主题体验。

---
*原文：[Into the Dark](https://design.google/library/material-design-dark-theme)，Google Design，2019-06-27。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
