# 让动效富有意义

动效对于让数字产品焕发生命力至关重要。像点击卡片使其展开并显示更多信息这样简单的操作，也会因流畅的动画而变得更加出色。新内容被引入，共享元素移动到新位置，用户通过清晰的焦点获得引导。在 Material Design 中，我们制定了[四项动效原则](https://material.google.com/motion/material-motion.html)，以帮助设计师和开发者实现有效的动效设计。

在 Material Design 指南中，动效对设计框架的整体感觉和功能发挥着不可或缺的作用。它传递能量，从重力和摩擦力等力中汲取灵感。正如现实世界中的物体不会突然停止或瞬间加速，Material 动效响应用户的输入时也不会出现卡顿。同样，Material Design 力求让动效感觉自然，比如通过沿弧线而非直线路径来获得速度或缓入静止状态。但动效不仅仅是看起来自然，更重要的是它应当帮助引导用户，在恰当的时间为他们提供恰当的信息。动效应当帮助应对复杂的挑战，并向用户清晰地传达元素的阻力、动态性和路径。

在 Google，我们有出色的设计师致力于为你日常使用的产品打造智能而令人愉悦的动效。我们与其中几位负责 Google Photos、YouTube Kids、Android 和 Google Duo 等产品的人聊了聊，以了解他们的工作流程。

**Eric Henry，Google Photos UI 设计师**

![绿色与青色色调的抽象背景。一个较浅的绿色弯曲形状与一个深绿色圆形重叠，后者包含一个青色圆形。](assets/making-motion-meaningful/img-01.webp)

[![视频画面](assets/making-motion-meaningful/video-01.webp)](https://www.youtube.com/watch?v=FXUW8qbbcHw)

*视频：来自 Google Photos 的动画示例：在左侧示例中，删除一张图片后，各个项目从其旧位置动画移动到新位置；在右侧，当删除一张图片时，一种新的模式使用交叉淡入淡出动画和 Material 动效原则，形象地将整个网格向左滑动，从而降低用户的视觉复杂度。*

添加或删除项目的传统做法是将每个项目从其旧位置动画移动到新位置。但这会产生重叠的运动路径，看起来非常杂乱，而且过于拟物化。

在 Google Photos 中，当用户删除一张图片时，我们设计了一个小小的动效“障眼法”。无论删除多少张照片，整个网格都会向左滑动。当删除多张照片时，随着一行移动，过渡中的图片会快速交叉淡入淡出。通过这种模式，我们以象征性而非字面的方式传达结果。这降低了视觉复杂度，实现了快速、响应灵敏的交互，符合 Material Design 的原则。

**Aaron Schurman，YouTube Kids UI 设计师**

[![视频画面](assets/making-motion-meaningful/video-02.webp)](https://www.youtube.com/watch?v=vmOIn_y4Sws)

*视频：一段活泼的动画视频，向孩子们介绍 YouTube 的阅读月。这段奇趣的动画展示了一名水肺潜水员、一位美人鱼和一名热气球乘客愉快地阅读。*

为儿童设计应用与为成人设计可能大不相同，因为孩子们往往更喜欢混乱而非控制，更喜欢杂乱而非整洁。简而言之，我在 YouTube Kids 的工作与“乐趣警察”恰恰相反。在动效和交互方面，我尝试推动团队更大胆、更疯狂、更古怪，通过动效释放他们内心的童真。

当然，在实现这类结果的过程中会遇到许多绊脚石。我们创作的许多动画过于复杂，无法直接转化为代码，因此我们不得不依赖一些有趣的方法，比如内部动效工具，以及使用 .gif 和 MP4 文件。你也许会说我们的工程团队是我们的罗宾（或者也许我们是他们蝙蝠侠身边的罗宾？），没有我们的全力投入和协作，什么都做不成。虽然动效流程始于 After Effects 或 C4D，但没有代码就什么都无法上线。

归根结底，为有趣而令人愉悦的故事和交互制作动画并不容易，但回报是无价的。我们的报酬是笑容和咯咯的笑声。

**Matt Austin，Google Duo UX 动效设计师**

[![视频画面](assets/making-motion-meaningful/video-03.webp)](https://www.youtube.com/watch?v=ydZEMOK2sIE)

*视频：来自 Google Duo 应用的动效示例，展示了径向变换和编排界面等概念。如需更详细的指导，请访问 Material Design 指南的动效部分：material.io/guidelines*

动态设计因产品而异。Google 各产品拥有独特的用例集合，动态效果帮助这些用例生动呈现。

在 Google Duo 中，我们首先聚焦于视频，并运用动态效果将刻意简约、克制的 UI 各元素连接起来。动态效果广泛而优雅，以合乎逻辑的方式将事物周到地串联在一起。转场追求无缝衔接（鉴于界面本身缺乏连接组织，这一点比预期更难实现），时长则更为夸张，以保持流畅感。

**Will Frohn，Android 视觉设计师**

[![视频画面](assets/making-motion-meaningful/video-04.webp)](https://www.youtube.com/watch?v=8Zw2WQzLljc)

*视频：由 Will Frohn 设计的 Android Marshmallow 启动序列。该动画将机械元素与惊喜瞬间和活泼能量融为一体。*

我对机械运动始终怀有孩童般的好奇。能量的传递、重复与节奏，以及系统化的运动，都令人着迷。我百看不厌 [Ralph Steiner 的《机械原理》](https://www.youtube.com/watch?v=mkQ2pXkYjRM)，或是 [Charles 和 Ray Eames 的《太阳能无所事事机》](https://www.youtube.com/watch?v=kv6YvKPXQzk)。

“构造与建造”指引着我设计和制作 Android Marshmallow 启动序列动画的思路。机器循环往复的机械运动，似乎完美地视觉化隐喻了 Android 设备开机时“引擎盖下”所发生的事情。话虽如此，人很容易沉迷于把事物做得过于系统化，最终失去生命力，因此我尝试将机械元素与惊喜瞬间和活泼能量相融合。我最喜欢的是那颗弹跳的黄色小球，因为它为整个序列带来了趣味（我也对循环动画的艺术有了全新的欣赏）。

**动态的力量**

与设计师和工程师并肩合作，将这些概念变为现实，正是 Google 动态设计令人兴奋之处。在我们的创作过程中，有时需要走出 UX 的舒适区，单纯通过动画来测试新概念和新技术。设计师、动画师和工程师彼此需要，以推进创意对话、创造新的交互模式，并拓展我们技术的边界。正是这种形式、功能与纯粹愉悦的融合，让我们的用户（以及我们自己！）保持投入并不断回来探索更多。

---
*原文：[Making Motion Meaningful](https://design.google/library/making-motion-meaningful)，Google Design，2016-09-23。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
