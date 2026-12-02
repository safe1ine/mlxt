# 日常产品中的种族平等

我记得拿到第一个智能助手的那天。我简直不敢相信技术已经如此先进，一台设备能听到我的声音、回答问题、响应我的指令！

我激活了它。用我平常的黑人女孩口音问道：

“今天天气咋样啊？”

一片沉默。

然后它回答说：“抱歉，我很难理解你在说什么。”

*真奇怪。查天气明明是这款产品宣传的主要功能之一。*

我试了一次又一次。我换了发音方式。我变了音调。最后，在忍无可忍之下，我用我能拿出的最刻板的白人美式口音问道：

“What's the weather going to be like today?”

这次它管用了！我的智能助手自信地告诉了我所在位置、天气情况，甚至还祝我度过愉快的一天。

尽管取得了这点小小的胜利，我的体验却让人非常难过。为了使用这款产品，我不得不通过改变说话方式来[进行语码转换](https://en.wikipedia.org/wiki/Code-switching)，最终改变我自己是谁。那一刻我意识到，技术并非对所有人都触手可及——那仍然只是一个愿景。即便在现在，如果人们不以某种特定的方式说话、行事或长相，他们仍然很容易被排除在外。

作为一个在跨种族家庭中长大的孩子，我一直对种族在日常互动、人际关系和经历中所扮演的角色很感兴趣。如今在 Google，我负责领导多项工作，帮助理解和应对 AI 可能放大既有不平等、歧视和偏见的方式。

回想与智能助手相处的第一天，我意识到，我在驱动语音控制应用的语音技术——自动语音识别（Automated Speech Recognition，ASR）——上的糟糕体验并不罕见。一些[近期研究](https://www.pnas.org/content/117/14/7684)表明，在某些情况下，ASR 系统对黑人说话者（说非裔美国人白话英语，即 AAVE）的词错误率可能高达白人说话者（通常说[标准英语](https://en.wikipedia.org/wiki/Standard_English)）的两倍。

在我与资深 UX 研究员 Michal Lahav 共同主持的一项日记研究中，美国的黑人语音技术用户明确指出了这些不公平的语音技术体验。他们将其描述为“种族不敏感”和“缺乏文化包容性”。鉴于非裔美国人早已面临[悠久的语言歧视历史](https://www.latimes.com/opinion/story/2020-07-14/african-american-english-racism-discrimination-speech)，尽管[AAVE 是对非裔美国人韧性、力量与文化的礼赞](https://www.youtube.com/watch?v=k9fmJ5xQ_mc)，这些令人疏离的体验加剧了黑人用户在自己家中和空间里的“异类”感。

不幸的是，语音技术并不是黑人用户遭遇偏见的唯一领域。公司在开发 AI 时不考虑下游影响的例子并不少见——比如旨在预测累犯的风险评估算法[可能错误地将更多黑人送进监狱](https://www.technologyreview.com/2019/01/21/137783/algorithms-criminal-justice-ai/)，或者用于计算贷款资格的 AI 信用评分[可能无意中重现了高科技版的划红线拒贷](https://www.brookings.edu/research/credit-denial-in-the-age-of-ai/)。每一次这样的事件都在加深偏见。作为行业从业者，我们能够也必须要做得更好。将种族公平视角纳入我们的设计实践，是起步的一种方式。

![一位梳着时尚盘发的黑人女性正在端详架子上的一台 Google Home 设备。](assets/racial-equity-everyday-products/img-01.webp)

![色彩缤纷、带有纹理的对话气泡相互交叠，暗示着一场生动而持续的对话。](assets/racial-equity-everyday-products/img-02.webp)

## 没有我们的参与，就不要做关于我们的决定

打造公平产品最重要的方式，是让多元化的团队成员和参与者共同参与。在 AIUX 团队，我们一直在努力做得更好。

“没有我们的参与，就不要做关于我们的决定”这句话的意思是，任何政策或产品都不应在受影响者未直接参与的情况下被决定。太多时候，我们这个行业试图用并不代表全球视角的团队来设计全球性产品。我们必须努力招聘具有不同背景和经验的队友，并在研究、设计和原型制作的整个过程中与社区互动和咨询。

AIUX 团队1 将这一原则付诸实践的一个例子是我们的自动语音识别（ASR）研究。我们与 Carnegie Mellon University 的人机交互研究所、Stanford 语言学系以及 Black 社区成员合作，开展[基于社区的参与式研究](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2774214/)，以解决语音技术中的问题，并将 Black 声音带到前沿。通过积极整合社区的专业知识来解决我们在 ASR 系统中看到的差异，所有合作伙伴都能贡献专业知识，并共同参与决策和享有所有权。

![粉色爱心和金色星星在跷跷板上保持平衡。](assets/racial-equity-everyday-products/img-03.webp)

## 像重视意图一样重视影响

即使怀着让产品更具包容性的最佳意图，团队也可能犯错。

以面部识别为例。为了确保所有人都能获得引人入胜、积极的体验，数据集必须包含使用该产品的所有人群的代表性样本。这意味着，比如说，对于智能相机，数据集应包含更广泛的深色肤色范围，以确保深色肤色个体能够体验所有设备功能——就像非边缘化群体一样。这很好，对吧？但收集这些数据也可能引发潜在的伦理问题。能够赋能的技术，落到错误的人手中也可能造成伤害，甚至加剧过度警务和监控等现有问题。

即使团队并不打算伤害边缘化社区，[也必须认识到*这不仅仅是意图的问题*](https://design.google/library/fair-not-default/)。正如作者 Ruha Benjamin 在《Race After Technology》中指出的：问题不在于程序员本身阴险或种族主义，而在于对客观性、效率、盈利能力和进步的渴望推动了对技术修复方案的追求，而这些方案无意中造成了更多的不公平。

对用户负责，意味着要像重视意图一样对影响承担责任，并在每一步都留意潜在的下游影响。

![三只举起的拳头，背景为有纹理的粉色。](assets/racial-equity-everyday-products/img-04.webp)

## 重新分配权力

通常，UX 流程植根于制造自上而下权力动态的方法。这意味着少数人设计大规模使用的东西，并据此规定规范。当我们想到“好设计”或“好产品”时，往往只是复制那些我们认为是行业“专家”的人的品味（这些品味通常是西方中心且同质的），以及我们被赋予的文化输入。设计尤其要处理[创意救世主情结](https://thecreativeindependent.com/guides/how-to-think-differently-about-doing-good-as-a-creative-person/)的问题，而不是真正将我们的才能与弱势社区的需求相结合并增强他们的权力。

相反，应考虑团队如何开放其设计流程，以赋权用户，甚至让这些社区影响或拥有最终产品。在设计过程本身中，纳入共同创造或参与式设计方法，并确保科技通常不首先服务的人群参与或共同引导流程。例如，在我们[自己的工作](https://medium.com/people-ai-research/q-a-ground-truth-supporting-farmers-with-machine-learning-b95796d5196b)中，我们直接与 Global South 的小农户接触，了解农民不断变化的需求和挑战。在此过程中，我们努力确保产品、服务和体验的结果反映当地社区的需求。

![由线条连接的抽象形状，背景为青柠绿色。](assets/racial-equity-everyday-products/img-05.webp)

## 以更宏观的系统为考量进行设计

种族主义的核心并不仅仅是个体歧视。关于种族主义和特权的讨论，本质上关乎*权力*——谁在历史上掌握了塑造我们所处世界的权力，谁设定了我们周围的默认规则并创建了我们运作其中的系统，以及谁未能从这些默认规则中获益。

作为科技公司的员工，我们拥有为广泛受众构建产品的特权。但正如我与语音助手的那次初体验一样，显而易见的是，并非所有受众都能在最终产品中得到体现。我们不能指望技术专家真正为所有人构建产品，除非我们先审视并解决我们默认在服务谁的需求，又在忽视谁的需求。

Antionette Carroll说得最透彻：“把我们的工作看作是系统建设，而非物件建设。”我们团队在启动每个项目前都会问：我们正在制作的东西以及制作方式，是在维护现有系统，还是在挑战它以实现更公平的结果？我们如何才能更多地做到后者？

整个行业和我们所有的流程都是由人创造的；继承了人的偏见；最终，也可以被人改变。由我们所有人来改变。这是一个持续的过程，也是我们团队将继续下去的对话，以便我们能够真正为所有人构建产品。

## 延伸阅读

* [为所有人构建：用Google产品包容团队的设计实践拓展你的市场](https://www.google.com/books/edition/_/n2PyDwAAQBAJ?linkId=99410134)（2020），Annie Jean-Baptiste
* 构建社会包容性设计系统（2019），Tatiana Mac
* [技术之后的种族](https://www.ruhabenjamin.com/race-after-technology)（2019），Ruha Benjamin
* [压迫的算法](https://nyupress.org/9781479837243/algorithms-of-oppression/)（2018），Safiya Noble
* [实地指南：以公平为中心的社区设计](https://www.creativereactionlab.com/store/field-guide-equity-centered-community-design)（2018），Creative Reaction Lab
* [数学毁灭性武器](https://weaponsofmathdestructionbook.com/)（2016），Cathy O'Neill
* [设计正义](https://designjustice.org/)（成立于2016年），Sasha Constaza-Chock

注释

1. 本研究是Google、斯坦福大学和卡内基梅隆大学的合作成果。由Courtney Heldreth和Michal Lahav领导，Zion Mengesha、Tiffanie Horne、Aaron Donsbach和Tiffany Deng提供支持。

---
*原文：[Racial Equity in Everyday Products](https://design.google/library/racial-equity-everyday-products)，Google Design，2021-05-13。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
