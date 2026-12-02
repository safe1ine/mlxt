# 为全球无障碍而设计：第 2 部分

*在我们的三部分系列文章中，Google 的用户体验研究员 Astrid Weber 和 Nithya Sambasivan 探讨了构建全球无障碍产品背后的原则，并为设计和开发社区提供了实用资源。在[第一部分](https://design.google/library/designing-global-accessibility-part-1)中，他们概述了设计师和开发者如何提高对无障碍问题的认识。*

*在第二部分中，他们将探讨为什么在设计过程中考虑网络成本和可靠性、不同代际和型号的设备以及无障碍设置等后勤因素至关重要。他们还将解释，理解这些更广泛的因素将如何扩展应用的可用性和实用性。快进到[第三部分](https://design.google/library/designing-global-accessibility-part-iii)，了解设计师和开发者如何做出策略性的 UX 决策，以打造普遍包容的应用。*

![不同人群在手机信号塔附近使用手机。](assets/designing-global-accessibility-part-2/img-01.webp)

## 什么是全球无障碍？快速回顾

没有两个用户是完全相同的。身体和认知障碍以及环境因素都可能阻碍人们充分使用技术：硬件、软件以及其他方面。

作为 UX 研究员，我们经常发现影响用户与技术交互能力的相似——有时甚至完全相同——的问题；尽管不同用户和使用场景面临的限制各不相同，但设计上的影响是相似的。例如，强烈的阳光、低视力或破裂的手机屏幕都可能是促使需要更好对比度的因素。

生活在一个日益全球化的世界中，意味着有机会主动构建包容全球社会和文化的、合乎道德且有意义的產品。让我们通过进一步了解全球无障碍设计来继续这段旅程。

![三只手举起手机，屏幕上分别显示低电量、低数据和加载符号，背景为浅蓝色。](assets/designing-global-accessibility-part-2/img-02.webp)

## 为普通设备打造出色的用户体验

生活在新兴市场的人们往往依赖廉价设备。Jonah 三岁时在印度尼西亚雅加达长大，一次眼部感染使他的视力受损，而当时人们对无障碍需求的认知还很有限。如今，Jonah 19 岁，帮助父母经营社区商店。他使用价格亲民的 Evercross 手机上的摄像头离线放大物体，并通过预付费移动数据包访问网络世界。要认识到，较旧、较便宜的设备可能内部存储有限，或处理器卡顿、运行过时的操作系统，这会拖慢使用速度——甚至让人完全不愿使用——因此请为多种型号设计你的产品。

**策略：**

* 在 480 x 800 px 和小于 4 英寸的屏幕尺寸上测试你的布局和渲染效果。
* 减小应用的下载体积，或提供“轻量”版本。
* 提供设备存储的控制和可见性，并允许用户轻松删除内容。
* 控制长时间运行或高延迟的进程，以尽量减少应用的电池消耗。

**资源：**

* [Material Design Device Metrics](https://material.io/devices/)
* [Build for Billions: Device capability](https://developer.android.com/develop/quality-guidelines/building-for-billions-device-capacity.html)

## 确保你的应用在间歇性网络中无缝运行——以及离线时

新兴市场的网络覆盖往往缓慢、稀疏和/或不可预测；因此，用户可能选择 2G 等较慢的速度，或手动关闭移动数据以节省费用。请记住，无障碍服务可能需要额外的网络带宽。例如，一个支持屏幕阅读器的应用——允许为盲人或视障人士朗读页面——但在间歇性网络上表现不佳，其效用就很有限。

**策略：**

* 让你的应用内容可以离线使用。
* 为通过屏幕阅读器访问手机的用户提供进度指示器以及其他状态变更信息，并配有有意义的替代文本。在连接质量差的情况下，用户体验至关重要，对使用辅助技术的用户同样如此。
* 支持对表单输入进行本地缓存，以免丢失数据，也避免让用户感到沮丧。
* 逐步渲染内容，并预先缓存常用内容。
* 在飞行模式下测试你的应用，以模拟无连接的情况。

**资源：**

* [Build for Billions: Connectivity](https://developer.android.com/develop/quality-guidelines/building-for-billions-connectivity.html)
* [Design for Offline](https://design.google/library/offline-design/)

## 保持较低的使用成本

联网可能很昂贵；例如在乌干达，互联网访问的费用通常相当于普通人收入的 11%。因此，许多人会仔细留意自己的数据用量，并避免安装和/或使用耗费大量数据的应用。请记住，辅助技术通常会拖慢用户的旅程，这会导致在线会话时间更长，最终带来更高的成本。

**策略：**

* 尽量减少高带宽消耗，包括视频、复杂图形和自动刷新。
* 为数据密集型应用提供透明度和控制能力。
* 让更新保持最少且相关。用直白的语言说明每次更新的价值。
* 允许用户免费试用你的应用或服务。

**资源：**

* [Build for Billions: Cost](https://developer.android.com/develop/quality-guidelines/building-for-billions-data-cost.html)
* [Design for Offline](https://design.google/library/offline-design/)

## 把无障碍设置视为关键事项，而不只是一份检查清单

残障人士会使用各种辅助技术来访问应用。如果你在构建应用时考虑到这些功能，就能让更多人可以使用你的产品。我们建议你定期在开启各种辅助技术和无障碍设置的情况下，测试应用中的组件和用户流程。

**策略：**

* 熟悉你所基于构建的操作系统的无障碍设置。
* 在构建和测试新功能时，让辅助技术触手可及，以确保所有用户都能顺畅使用。
* 在启用无障碍设置的情况下，模拟最重要的用例和用户旅程。
* 尽可能经常与不同国家的真实用户一起测试，以跟踪应用表现，并获得如何改善用户体验的洞察。

**资源：**

* [Accessibility Scanner](http://g.co/accessibilityscanner)
* [Testing your App’s Accessibility](https://developer.android.com/training/accessibility/testing.html)
* [Chrome Accessibility Developer Tools](https://developers.google.com/web/updates/2018/01/devtools#a11y)

*在本系列的[第三部分](https://design.google/library/designing-global-accessibility-part-iii)中，了解设计师和开发者如何做出战术性的 UX 决策，以打造普遍包容的应用。或者回到[第一部分](https://design.google/library/designing-global-accessibility-part-1)，回顾设计师和开发者如何提高自身对无障碍问题的认识*

---
*原文：[Designing for Global Accessibility: Part 2](https://design.google/library/designing-global-accessibility-part-2)，Google Design，2018-07-30。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
