# 面向全球无障碍的设计：第 3 部分

*在我们的三部分系列中，Google 的用户体验研究员 Astrid Weber 和 Nithya Sambasivan 探讨了构建全球无障碍产品背后的原则，并为设计和开发社区提供了实用资源。在*[*第一部分*](https://design.google/library/designing-global-accessibility-part-1/)*中，他们概述了设计师和开发者如何提高对无障碍问题的认识。*[*第二部分*](https://design.google/library/designing-global-accessibility-part-2/)*探讨了关键的后勤考量。在第三部分中，他们将讨论设计师和开发者如何做出战术性的 UX 决策，以打造普遍包容的应用。*

![不同的人们协作拼装带有无障碍图标的大型拼图。](assets/designing-global-accessibility-part-iii/img-01.webp)

## 什么是全球无障碍？快速回顾

没有两个用户是完全相同的。身体和认知障碍以及环境因素都可能阻碍人们充分参与技术互动：硬件、软件以及其他方面。
作为 UX 研究员，我们经常发现影响用户与技术交互能力的相似——有时甚至完全相同——的问题；尽管不同用户和使用场景面临的限制各不相同，但设计上的影响是相似的。例如，强烈的阳光、低视力或碎裂的手机屏幕都可能成为需要更好对比度的驱动因素。

据估计，80% 的残障人士生活在东南亚、撒哈拉以南非洲和中美洲等新兴市场。其中许多人还是新互联网用户。生活在一个日益全球化的世界中，意味着有机会主动构建合乎伦理且有意义的、包容全球社会和文化的产品。让我们通过进一步了解全球无障碍设计来继续这段旅程。

## 考虑阳光和阴影等环境对比

各地的人们都会在直射阳光下使用设备，但在全球南方尤为如此，那里一天中大部分时间往往在户外度过。在这些环境中，低对比度的屏幕设计通常特别难以让低视力人群辨认。如果设计组件与背景之间的对比度不够大，重要信息和可供性可能会丢失或被忽视。

**策略：**

* 默认让应用具有高对比度——包括所有文本和交互设计元素。

* 足够的对比度定义为：普通文本的对比度达到 4.5:1 或更高，大于 18p 的大号文本达到 3:1。

* 在昏暗屏幕、强烈阳光下，以及通过低视力人群的视角（使用视觉模拟工具）测试你的应用。

**资源：**

* [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

* [Accessibility scanner](https://play.google.com/store/apps/details?id=com.google.android.apps.accessibility.auditor&hl=en)

## 颜色有含义——明智地使用它

颜色在不同的文化语境中有各种各样的含义。例如，你不能假设红色在世界各地都像在美国那样意味着警报。此外，超过 5% 的男性人口患有某种形式的色盲——往往未被诊断——可能无法将红色视为红色。最佳实践是避免仅依赖颜色与用户沟通，而是将颜色强调与加粗轮廓、描边或图案等其他视觉线索相结合。

**策略：**

* 纳入设计元素，确保每位使用你应用的人都能获得相同数量的信息，无论其看到或解读颜色的能力如何。

* 使用多种视觉线索来传达应用的重要状态。

* 利用描边、指示器、图案、纹理或触觉反馈来描述操作和内容。

* 始终将视觉元素和图标与文本配对，尤其是在导航和行动号召按钮上，以确保稳健的可访问性。

**资源：**

* [Color Blindness Simulator](http://www.color-blindness.com/coblis-color-blindness-simulator/)
* [Material Design accessibility color and contrast guidelines](https://material.io/design/usability/accessibility.html#color-contrast)

![手与 UI 元素交互：字体选择器、碎裂的屏幕和一个加号按钮。](assets/designing-global-accessibility-part-iii/img-02.webp)

## 针对各种屏幕状况与输入能力进行设计

在新兴市场，使用屏幕碎裂手机的人数比例相当可观，约四分之一的用户表示，即便屏幕破损曾划伤手指，他们仍会继续使用。碎屏可能导致某些触控目标难以激活，甚至完全无法触及。此外，手部灵活性受限或患有震颤的用户，也可能难以触达非常小的 UI 元素。

**策略：**

* 始终确保你的设计在竖屏和横屏模式下均能正常工作。这样可确保需要横向固定设备（例如固定在轮椅前方）的用户，以及屏幕损坏、存在坏点的用户，都能获得完整的功能体验。
* 你的应用应以本地格式呈现文本、日期、时间、地址和电话号码，且不截断或重叠文本。
* 通过放大和缩放的视角检查你的视觉设计，因为设计在放大至 200% 时往往会出现问题。

**资源：**

* [Material Design 度量与关键线](https://material.io/archive/guidelines/layout/metrics-keylines.html)
* [*Digital Trends* 关于碎屏智能手机的报道](https://www.digitaltrends.com/mobile/motorola-shattershield-cracked-smartphone-screen-survey/#/2)

## 做大

小屏设备往往价格更实惠；低廉的价格使其广受欢迎并被广泛使用，尤其是在南半球国家。然而，不同设备的像素质量差异很大。小尺寸手机搭配低质量触摸屏，再加上较小的触控目标，会给所有用户带来无障碍问题。更大的点击目标也能照顾到手部震颤、灵活性受限或低视力的人群。

**策略：**

* 牢记触控目标的最小尺寸标准。48x48px（Android 上为 48x48dp）是推荐的最小触控目标尺寸，有助于灵活性受限、低视力以及屏幕损坏的用户。

* 确保你的界面可缩小适配 4 英寸屏幕，并放大适配 7 英寸以上屏幕。

* 默认将文本和排版元素设置得较大。

**资源：**

* [Android 无障碍帮助](https://support.google.com/accessibility/android/answer/7101858?hl=en)
* [Accessibility Scanner](https://play.google.com/store/apps/details?id=com.google.android.apps.accessibility.auditor&hl=en)

包容性设计与无障碍应用为全球各地的人们打开了大门，帮助他们克服阻碍其充分参与周围科技的障碍。事实上，经过深思熟虑的应用或许能赋能他们，过上更加独立自主的生活。作为用户体验设计师和开发者，我们有责任做出有意识的设计决策，服务于所有场景、所有国家中有残障的新兴互联网用户。技术的可及性应成为全球共同关注的问题，并惠及所有人。

*阅读本系列的前几篇文章：* [*第 1 部分：意识就是一切*](https://design.google/library/designing-global-accessibility-part-1/) *和* [*第 2 部分：情境至关重要*](https://design.google/library/designing-global-accessibility-part-2/)*。*

---
*原文：[Designing for Global Accessibility: Part 3](https://design.google/library/designing-global-accessibility-part-iii)，Google Design，2018-08-28。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
