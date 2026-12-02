# 永远要读评论

网上有句老话：**如果你想保持理智，就永远不要看评论。**

超过[四分之一的美国人曾因网络恶意评论而毁掉一天的心情](https://today.yougov.com/society/articles/19047-26-americans-say-negative-internet-comment-has-rui)，许多网红和品牌干脆完全关闭了评论功能。然而，研究表明这并非最佳做法。[《哈佛商业评论》的一项研究](https://hbr.org/2024/08/research-what-happens-when-influencers-turn-off-comments)发现，关闭评论反而会让人们觉得网红更不讨喜、更不真诚——甚至比保留负面评论还要糟糕。

作为一名 UX 设计师兼 [Material 3 Design Kit](https://www.figma.com/community/file/1035203688168086460) 的负责人——这是一个拥有 350 万用户且仍在增长的 Figma 资源库——我曾吃过苦头，才学会[不把负面反馈当作针对个人](https://uxdesign.cc/dont-take-design-critique-as-an-insult-6cf187ca6308)。如今，我已完全拥抱评论。我相信，阅读并认真考虑这些反馈是打造有价值的设计资源不可或缺的一部分。无论正面还是负面，用户反馈都在帮助我和 Material 团队更好地满足人们的需求。

继续阅读，了解我们在 Figma 资源库上收到的最有帮助的评论，以及我一路走来的收获。

![评论气泡和 UI 按钮上的开心、悲伤和中性表情](assets/figma-comments-material-ux-euphrates-dahout/img-01.webp)

### “开关组件一团糟。”

![开关组件上的开心和悲伤表情](assets/figma-comments-material-ux-euphrates-dahout/img-02.webp)

这条评论让我注意到 Material 开关组件中的一个重大缺陷——这个 UI 元素虽小，却出奇地复杂，有 40 种可能的变体。我们深入排查了开关组件，发现它的设置存在问题，从图标逻辑不一致到操作和状态层错误，问题层出不穷。获得批准后，我们从零开始重新构建了开关组件——随后意识到这个问题其实是整个资源库的缩影。

我借助这条评论，帮助说明了为什么我的团队应当接手 M3 Design Kit 的管理工作。我们需要一套连贯的方法来构建资源库中所有其他组件。我们还建立了一套质量保证流程，在组件发布前发现其构建和功能上的错误。

### “请加上键盘和数字键盘。”

![带有笑脸的移动键盘](assets/figma-comments-material-ux-euphrates-dahout/img-03.webp)

在开发像 Material Design 这样复杂的系统时，我们很容易陷入自己的小圈子。这条反馈——资源库中缺少键盘和数字键盘元素——让我们意识到产品存在空白。由于键盘属于 Android System UI 的一部分，我们并没有把它当作 Material Design 的一部分来考虑。但这条评论及时提醒了我们：Figma 用户并不在意 Google 内部团队之间的细微区分，他们只是在寻找制作产品所需的 UI 元素！通过将这些实用元素加入资源库，我们能更好地帮助用户。此后，我们又陆续加入了头像、设备边框、示例界面等更多实用元素。

### “我收不到 Google 的更新，那有什么意义？”

![资源库图标上的开心和悲伤表情。](assets/figma-comments-material-ux-euphrates-dahout/img-04.webp)

这条评论提出了一个极其合理的质疑：如何在你自己所在的 Figma 组织之外分发设计系统？是的，Figma 有社区文件，但使用它们只能通过创建副本——而副本在原文件更改时不会收到更新。如果我向社区文件添加了新功能，用户就得重新创建一份副本，并手动将更新移植到现有设计中——这根本行不通。Material Design 在不断演进，我们希望所有创作者都能用上 Material 最新、最出色的成果。

我把这条评论放在心上，深入研究了各种可行方案，并向 Figma 提交了功能请求。最终，Figma 开发了 [UI kits 功能](https://help.figma.com/hc/en-us/articles/24037724065943-Start-designing-with-UI-kits)，并于 2024 年 6 月推出。Material 3 Kit、Apple 的 iOS UI kit 和 Figma 的 Simple Design System 现在都是新 Figma 文件中的默认资源库，用户可以继承作者的更新。

### “文件损坏了！全是空白！组件去哪了？”

![错误图标旁边的开心、悲伤和中性表情。](assets/figma-comments-material-ux-euphrates-dahout/img-05.webp)

UI kit 功能上线后，我们页面上的提示语从“Get a copy”变成了“Open in Figma”。随之而来的大量类似上述的评论让我们意识到，获取该 kit 的全新体验*有些*不对劲。点击“Open in Figma”会打开一个启用了该 kit 的新无标题文件——但用户无法看到它已启用，因为文件是空白的，而且资源面板没有立即显示。我们与 Figma 合作改进了 UI kit 的流程和措辞，并做了调整：当你用该 UI kit 创建新文件时，资源面板会自动展开。当收到的评论开始转向其他话题时，我就知道这项努力见效了 😉。

### 要点

综合以上所有经验，以下是为任何制作 Figma Community 文件或 UI kit 的人提供的建议：

**1. 倾听你的用户。** 无论他们是在善意地指出 bug，还是愤怒地吐槽某处很烂，这都是反馈！放下自尊，[把反馈当作改进的工具](https://www.uxmatters.com/mt/archives/2023/12/the-importance-of-user-feedback-and-data-in-ux-design.php)。

**2. 测试一切。** 当你制作新组件或添加属性和变体时，要测试以确保它们正常工作。作为用户，试着引入你的组件实例并应用到每一个选项上。当你选择不同属性时，实例是否按预期运行？[一致性和质量](https://www.nngroup.com/articles/consistency-and-standards/)始终会为用户带来更好的体验，值得投入。

**3. 设计系统不是“设置完就忘”。** 它们需要精心照料，[就像一座花园](https://design.google/library/euphrates-dahout-material-design-figma)，随着事物演进和季节更替而变化。不要指望建好一个文件后就可以置之不理。

为数百万人构建设计系统是一场持续的对话——需要倾听、迭代，并拥抱意外。但我学到的是，当我们与社区一起设计时，结果对每个人来说都可能是真正具有变革性的。

衷心感谢每一位留下评论、报告 bug 或请求功能的人。你们的反馈推动了 Material Design 的演进。

有疑问、建议或大胆的设计想法？告诉我们：
* [Material 3 Design Kit](https://www.figma.com/community/file/1035203688168086460)
* [Instagram 上的 @GoogleDesign](https://www.instagram.com/googledesign/)
* [X 上的 @GoogleDesign](https://twitter.com/googledesign)

*本文早期版本发表于 [Medium](https://uxdesign.cc/always-read-the-comments-e0a95ac18dca)。*

*插图由 Arthur Ribeiro Vergani 绘制。*

---
*原文：[Always Read the Comments](https://design.google/library/figma-comments-material-ux-euphrates-dahout)，Google Design，2025-04-22。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
