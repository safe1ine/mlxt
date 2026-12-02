# 当设计套件走向动态化

*Euphrates Dahout 是一位杰出的 Figma 专家。她把自己比作园丁——精心照料着那座不断生长的花园，里面种满了用于阐释 Material 指南和 Design Kit 的视觉素材。“好的用户体验，是你根本不会注意到它在运作。一旦你感到摩擦，那就是糟糕的体验。我的职责就是确保你察觉不到任何摩擦。”*

*作为[Material Design 十周年庆祝活动](https://design.google/m10)的一部分，Euphrates 回顾了促使她打造“素材创建库”（Asset Creation Library）的那次领悟。这个库简化了组件更新的流程，大幅减少了 Google 设计师的手动工作量。她的贡献推动了这一广泛使用的设计系统不断成长，而在各个项目中，她始终强调持续学习与灵活适应。*

2021 年我以制作设计师的身份加入 Google 时，Material 团队刚刚开始设计 Material 3 的首批组件，我们正要着手一项艰巨的任务——制作所有的指南素材。

所谓“指南素材”，指的是用来阐释 Material 指南的视觉图。比如，在 [m3.material.io](http://material.io) 上，你可以找到关于如何在应用里放置按钮的所有规范，但你需要示意图来展示这些规范在实践中意味着什么。

这听起来挺简单……其实不然。这样的视觉图有成千上万张，每一张都包含细微的艺术指导细节，精细到描边的样式。我刚加入时，设计师们使用的是各自文件里保存的本地模板，所以每当做出一个新决定，他们就得手动修改每一个组件。

举个例子，我们之前在整套指南中统一使用默认的虚线来做标注。后来某一天，我们的创意总监决定把它改成点线，让这个元素更有手工质感，在各种使用场景中也更对称。于是团队不得不翻遍大约 2,000 张图，手动选中每一条线，把描边值从虚线改成点线！我们在 Google 有这么多出色的 UX 设计人才，而他们却在通宵达旦地硬编码这些改动。

[![视频画面](assets/euphrates-dahout-material-design-figma/video-01.webp)](https://storage.googleapis.com/gd-prod/media/2516e6ec-ab29-4e5a-a4f8-cf2bfb726bbf_0_Header_M10_MTM_Euphrates_Final_1.mp4)

*视频：原站视频*

### “能力越大，责任越大”

[![视频画面](assets/euphrates-dahout-material-design-figma/video-02.webp)](https://storage.googleapis.com/gd-prod/media/e2010cac-d08a-4e7e-962c-baeb26e63182_1_Euphrates_Dahout.mp4)

*视频：在 Euphrates Dahout 为 Material 开发素材创建库之前，每当系统更新时，设计师都得手动完成每一处修改。*

当我看到他们逐张素材、逐条描边地修改时，我心里想：“这太荒谬了。”于是我做出了一个叫素材创建库的东西，它汇集了用 Figma 制作视觉素材所需的一切。在 Figma 里，每一个视觉细节都可以做成所谓的“组件”（component），也就是可以反复复用的东西；当原始实例发生变化时，其他所有实例也会随之改变。所以，如果你有一个绿底白字的按钮，想把它改成蓝色，只需更新原始组件，其他所有副本就都变成蓝色了。当我们借助 Figma 组件的力量之后，设计师们如释重负，再也不用手工做这些事了。

除了素材本身，组件自身逻辑清晰、易于使用也很重要。组件在 UI 系统里的含义与在 Figma 里略有不同——比如，一个完整的按钮，包括各种状态和动画，在 UI 系统里就是一个组件。最让我头疼的 UI 组件是[开关](https://m3.material.io/components/switch/overview)——就是那个可以打开或关闭的切换控件，常用于“设置”中。我不得不把它彻底拆解，在 Figma 里完全重做，因为它实在太复杂了，有那么多变体、状态层和动效。

![开关组件的多种可能设计。](assets/euphrates-dahout-material-design-figma/img-01.webp)

*使用 Figma，每一个视觉细节都可以做成组件。所以，如果你想从虚线改成点线，或者尝试不同样式的开关或列表，改动会一次性应用到所有地方。*

[![视频画面](assets/euphrates-dahout-material-design-figma/video-03.webp)](https://storage.googleapis.com/gd-prod/media/1877096e-ba8d-44f7-8004-1c6ff9faa804_3_Euphrates_Dahout.mp4)

*视频：借助 Material Design Kit，设计师可以实时制作原型，查看组件的运行效果。*

另一个至关重要的 UI 组件是[列表](https://m3.material.io/components/lists/overview)。列表比许多人意识到的要复杂得多，它们承担着许多功能，从驱动菜单到为设置提供选项。列表可以由许多不同的元素组合构成：单选按钮、图像、头像。在创建 Material 3 指南时，我们起初有超过 700 种不同的列表变体，最终将其精简到了约 45 种。我们都是人，事物变化时难免出错。维护 700 多种变体可比维护 45 种难多了。

然后，在 2022 年，资深视觉设计师 [Ayan Daniels](https://design.google/library/material-design-color-ayan-daniels) 不断要求我为 Material Design 构建一个类似的组件库。我一直拒绝；那是另一项完全不同的工作！但她还是把这件事交给了我，从那一刻起，我就全心全意地拥有了这个[设计套件](https://m3.material.io/blog/material-3-figma-design-kit)。我对其进行了彻底的改造，这是必要的，因为之前有很多设计师零散地贡献内容——没有编辑统筹，就像读一本书，每一段都是不同的人写的。

Material 1 和 Material 2 都是革命性的。但它们依赖默认值——我记得自己曾把 Material 2 浅色模式和深色模式的主 HEX 色值背得滚瓜烂熟。Material 3 是一次我极为欣赏的大胆跨越，其重大创新之一就是令人惊叹的用户自选个性化功能。因此，我们的库和贴纸表（sticker sheet）必须准确无误，以确保个性化功能正常工作，这一点比以往任何时候都更加重要。

在我们当前的套件中，所有组件都接入了原型交互：如果你在 mock 中放入一个开关或按钮并点击它，它的操作就和在现实生活中一样。在我们的外部套件中，我们为 Dev Mode 提供了代码片段，这是与 Figma 合作完成的。一个只有少量元素的贴纸表，与这个集成了所有最新 Figma 能力的、强大而酷炫的变量驱动系统之间，有着天壤之别。

[![视频画面](assets/euphrates-dahout-material-design-figma/video-04.webp)](https://storage.googleapis.com/gd-prod/media/60235053-d178-4c5f-8339-03a2711f8f43_4_Euphrates_Dahout.mp4)

*视频：常见的开关拥有令人难以置信的丰富变体、状态层和动效选项。*

对于 Material 3，我们拥有有史以来最完整、最健壮、最灵活的设计套件。而且人们正在使用它。使用我们套件的设计师数量是第二受欢迎套件的十倍。在外部，设计套件迄今已有 150 万用户；在内部，有 1,500 个团队在使用它。能力越大，责任越大。如果我们的组件不准确，就会造成混乱。比以往更重要的是，要整体地审视一个系统，让事物易于理解，这样就不会有任何东西最终需要被硬编码。

设计系统和 Figma 都在不断演进。我们做的不是一劳永逸的工作。我用的比喻是园艺。设计系统会生长和演化，季节也会更替。你需要一位园丁来照料它，确保它健康而多产，这样我们才能享受劳动果实。

![插图](assets/euphrates-dahout-material-design-figma/img-02.webp)

*设计：Specht Studio x Google Design。动效：Yanis Berrewaerts。*

---
*原文：[When the Design Kit Went Dynamic](https://design.google/library/euphrates-dahout-material-design-figma)，Google Design，2024-12-02。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
