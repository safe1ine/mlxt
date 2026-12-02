# 当 Google Home 变得个性化

*Miche Alvarez 是一位拥有十余年经验的数字设计师。他们在 Google 的旅程始于 Material Design，致力于塑造和统一 Google 各产品线的设计系统语言。他们现在是 Google 设备与服务团队的一名资深设计师，将 Google AI、软件与硬件的优势融为一体。*

*在此——[作为我们庆祝 Material Design 十周年的一部分](https://design.google/library/celebrating-ten-years-of-material-design)——Miche 分享了他们在将 Material 应用于 Google Home 应用时，团队所经历的挑战与成功——展示了适应性与可扩展性在 Google 实践中真正的含义。*

我在 2021 年 3 月加入 Google Home，那是一个关键时刻——正值疫情高峰期，许多人都花大量时间待在家里！我刚加入时，团队才刚刚开始在 Google Home 应用中使用 Material You——这是一个集中式系统，让你的智能家居易于浏览，同时协调从 Nest 到 Chromecast 再到 WiFi 的一切。你可以在一个地方、从任何界面上控制所有设置，所有兼容设备都能协同工作。

当 Google 在大约十年前推出第一版 Home 应用时，我们的普通用户家中拥有的联网设备不到三台；如今，美国家庭平均拥有 25 台。全新的 Google Home 应用专注于个性化定制，让客户能够以个性化的视角查看所有设备，并拥有控制它们的能力。

[![视频画面](assets/google-home-ux-miche-alvarez/video-01.webp)](https://storage.googleapis.com/gd-prod/media/d9ea58cc-28cd-4766-85e7-ec9aa4284186_GOOGLE_M10_MTM_MICHE_16X9.mp4)

*视频：原站视频*

### “Material 让系统更好地服务于所有人”

[![视频画面](assets/google-home-ux-miche-alvarez/video-02.webp)](https://storage.googleapis.com/gd-prod/media/9c6c138a-7d8c-4663-80c4-6de94bb900cf_Miche_Alvarez_2.mp4)

*视频：在 Google Home 中，配色方案里的细微之处会带来巨大的差异。*

在为 Google Home 实施 Material 时，颜色是我们面临的最大挑战之一。这是因为，为了让应用易于使用，我们赋予了每种颜色以含义：橙色表示恒温器处于制热模式；黄色意味着你的灯处于开启状态。细微之处很重要。由于 Google Home 应用用于安全和安防，我们需要保留红色来表示错误或紧急情况；这就是为什么我们在气候空间中使用了橙红色。

所有这些语义化颜色带来了一个需要解决的有趣问题：我们如何在采用 Material 的同时，保留客户所依赖的核心色彩原则？

更复杂的是，每个垂直业务由不同团队负责。作为一名系统设计师，我可能会为气候团队做设计，其成员想要使用某种特定颜色，然后又与安全团队合作，他们可能想将同样的颜色用于完全不同的用途。我的工作是确保颜色、字体和组件在用户的最终体验中不会发生冲突，并且它们都能很好地与 Material You 的标志性功能——[动态色彩](https://m3.material.io/styles/color/system/how-the-system-works#2551e0db-8ec9-4fb1-a109-3707f1cae023)——协同工作。

动态色彩允许用户从设备的壁纸中选择一种颜色作为其操作系统的调色板。这意味着 Google Home 应用中所有没有语义含义的默认颜色，都会像其他任何应用一样发生完整的色彩转变。

但表示重要信息的语义化颜色不能完全改变，否则就会失去其含义。因此，我与 Android 和 Material 的同事合作，创造了一种叫做“[协调色彩](https://m3.material.io/styles/color/advanced/adjust-existing-colors#1cc12e43-237b-45b9-8fe0-9a3549c1f61e)”的东西。借助协调色彩，所有语义化颜色——如照明、制热、制冷和错误——都保留其既定色相，但会向从壁纸中选取的整体主题偏移十五度。仅仅是一层淡淡的色调。

创造协调色彩是一个巨大的里程碑——我们需要采用 Material，但在这样做的同时，我们希望让系统更好地、更无障碍地服务于所有人。确保我们为每个人创造良好的产品体验，对我来说非常重要。

Google Home 团队面临的另一个挑战是，这些体验存在于许多界面上——显示器、平板电脑、手表——也跨越不同的生态系统，既在应用内，也在 Android 操作系统内。可以想象，在如此多的形态因素之间适配用户体验会带来很大的复杂性。

![Google Home 应用显示在手机、平板电脑和手表上。该应用展示了安全摄像头、照明控制和智能家居设备。](assets/google-home-ux-miche-alvarez/img-01.webp)

*得益于自适应设计团队的努力，Google Home 能在各类界面上无缝扩展。*

作为同一次重新设计流程的一部分，我与 Android 和 Material 的团队合作，创建了一个框架，使我们能够将 Google Home 应用扩展到所有这些不同的设备上。Material 的自适应设计团队创建了一套新的界面扩展系统，明确聚焦于当时尚未发布的 Pixel 平板电脑——但我的团队希望推动一种更系统化的解决方案。

我们为应用创建了一个自适应框架，当它发布时，我们感到震惊。它甚至在我们未曾测试过的极端离群值和边缘情况下也能正常工作！在我看来，最令人印象深刻的例子是它在 Motorola Razr 上的表现，这是一款可垂直和水平折叠的设备。事实证明，即使是一个完美的小正方形，该应用也完全可用！这是一个巨大的里程碑，凸显了系统设计能够以超出你规划范围的方式扩展事物。

![马克笔绘制的“M”，形似 Material Design 标志，位于一位没有笑容的艺术人物上方。署名 Miche Alvarez。](assets/google-home-ux-miche-alvarez/img-02.webp)

*设计：Specht Studio x Google Design。动效：Yanis Berrewaerts。*

---
*原文：[When Google Home Got Personal](https://design.google/library/google-home-ux-miche-alvarez)，Google Design，2024-10-15。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
