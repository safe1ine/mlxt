# 说同一种语言：VUI 设计指南

新一代技术界面正借助更细腻、更自然的人类语音信号，带我们超越滑动、点按和点击的固有局限。图形用户界面（GUI）的设计手法和隐喻，在语音交互的新时代根本不再适用。新一轮语音用户界面（VUI）设计必须建立在对话之上——这是我们最先学会、也最熟悉的沟通系统。

对话是一种高度复杂却自成体系的媒介，其核心原则远比“不要用‘而且’开头”或“不要打断别人”这类小学式的告诫来得微妙而有力。当我们与他人互动时，我们想当然地接受对话的复杂性；它已是我们的第二天性。但当我们着手设计一段与设备的语音对话时，如果不理解*对话*真正的内在机制，就会导致令人沮丧的用户体验。而且，由于声音是个人社会身份的鲜明标志，风险尤其高：设计不佳的 VUI 用户报告称感到“愚蠢”“犯傻”和被技术操控，因而避免再次使用。但事情不必如此。

以下六条规则基于日常对话的原则，不仅能令对话保持正轨，还能帮助 VUI 设计师驾驭这个轻松、以人为本的 UI 新时代。

![柔和的渐变背景，配有半透明的对话气泡和沟通图标](assets/speaking-the-same-language-vui/img-01.webp)

## 对话式设计：说同一种语言

![一个浅蓝色的思考气泡，呈青绿色到粉色的渐变，漂浮在柔和的浅色背景上。](assets/speaking-the-same-language-vui/img-02.webp)

## 1. 为你的 VUI 赋予个性

你可能觉得简单的语音应用不需要个性。但问题不在于“需不需要”。比较下面两个日历应用，第一个任由助手的角色（或称“人设”）随意发展，第二个则经过精心设计：

[![视频画面](assets/speaking-the-same-language-vui/video-01.webp)](https://www.youtube.com/watch?v=2VQuX2FHC3s)

*视频：这个 VUI 的人设是随意形成的*

[![视频画面](assets/speaking-the-same-language-vui/video-02.webp)](https://www.youtube.com/watch?v=wtWTdk6Xo2I)

*视频：这个 VUI 的人设是经过设计的*

无论你是否刻意规划，所有声音都会投射出某种人设。像第一个例子那样据称在设计时未考虑人设的 VUI，在“友好”和“有帮助”等人格特质上得分一贯偏低，而在“无聊”维度上得分偏高。

得益于几十万年的进化，我们人类不由自主地会从人格特质的角度来评价语音——即使说话的是智能手表或 GPS 系统。这不是主观看法。这是社会语言学家（如 Labov 1964）充分记录的事实：即使是最微小的语音样本，也会引发对说话者性格的印象。我们已经进化成仅凭声音就能迅速判断他人的专家。

在一项引人注目的研究（Giles & Powesland 1975）中，教师被要求根据三样东西来评估八名虚构的学生：一份书面作品样本、一张照片和一段录音语音样本。结果令人惊讶——语音样本产生的正面印象压过了对书面作品和照片的负面印象。反过来，对学生语音的负面印象也压过了另外两项来源的正面印象。其他研究表明，我们依赖语音来评价他人的友好度、诚实度、可信度、智力、教育水平、守时性、慷慨程度、浪漫程度、“优越感”以及就业适合度。简而言之：语音的力量很强大！

**要点：** 不要让人设听天由命。从一开始就打造代表你品牌的理想员工。他们是什么样的人？应该听起来如何？最重要的是，他们如何行事？以这个人设作为锚点，为你的用户体验奠定基础，赋予其熟悉的一致性。有关人设设计的更多信息，请访问 [Actions on Google](https://developers.google.com/actions/design/principles#create_a_persona)。

## 2. 推动对话向前发展

在日常对话中，有很多问题看似需要回答“是”或“否”。但实际上，它们是在索取多得多的信息。以下是两个例子：

[![视频画面](assets/speaking-the-same-language-vui/video-03.webp)](https://www.youtube.com/watch?v=gZQkQ_BX6YA)

*视频：像“你知道谁会来参加派对吗？”这样的问题，并不是在要求一个简单的“是”或“否”答案*

[![视频画面](assets/speaking-the-same-language-vui/video-04.webp)](https://www.youtube.com/watch?v=iDPSYIk17Uk)

*视频：用“是”或“否”来回应“你能给我放首歌吗？”，并不符合对话的期待*

你大概在想，这些说话人为什么这么不配合。这是因为他们违反了一条对话的核心规则——数量准则。根据这条会话行为原则，说话人应当向听者提供推进互动目的所需的足够信息。因此，即便说话人回应了问题的字面意图，除非他们以有信息量的方式推动对话向前，否则互动仍不会令人满意。在这些例子中，我们始终不知道到底谁会来参加派对，也没听到一个令人满意的、说明为什么不肯弹一曲的理由。

正如这些说话人让我们意犹未尽，虚拟助手也可能如此。比较一下处理同一情境的两种方式——用户对价格上涨不太满意：

[![视频画面](assets/speaking-the-same-language-vui/video-05.webp)](https://www.youtube.com/watch?v=MsfKi4SOEqg)

*视频：这个 VUI 促使互动结束，未能推动对话向前*

[![视频画面](assets/speaking-the-same-language-vui/video-06.webp)](https://www.youtube.com/watch?v=guvsEIcMCLE)

*视频：这个 VUI 为用户提供了更多选项，让对话像自然的人类对话一样持续推进*

显然，第二个 VUI 的人设更胜任、更讨人喜欢。

但不只是助手具备推动对话向前所需的社会智能——你的用户同样如此。而这种本能是无法被压抑的。下面是一个用户试图推动对话向前的例子，就像他在和人交谈一样：

[![视频画面](assets/speaking-the-same-language-vui/video-07.webp)](https://www.youtube.com/watch?v=ztbT5fF2S24)

*视频：这位用户自然而然地期望 VUI 能从一些个人信息中推断出一个数字*

现在，如果识别语法被设计为只接受数字，比如“two”，这位用户就会仅仅因为提供了信息量而被错误提示打断。如果识别器无法处理这样的回答，可以考虑用轻松随意的对话式重新提示让对话回到正轨，比如“Sorry, how many people was that?”（升调）。研究表明，在出现误识别错误时，用户往往只需要一个简单的重新提示。无需用机械、生硬的行业陈词滥调来强调错误，比如“I’m sorry I didn’t understand. Please speak the number of people in your party now. You can say, for example, ‘two.’”

**要点：** 设计对话流程时，要超越字面。试着预判你的 VUI 可以通过提供更多信息、识别用户的信息性回答来让对话继续下去的时刻。同时也要认识到，行业所谓的“识别错误”，实际上是我们那种想要提供合作性、信息性贡献的人类本能的副产品。

## 3. 简洁、相关

言语与写作不同，它与时间的流逝密不可分。一个人占用话语权的时间越长，给听者带来的脑力负担就越重。我们只能在脑中处理有限的信息，超过之后就会成为短期记忆的过度负担。与说话被视为更“主动”“有产出”相比，倾听常被视为一种“被动”技能。实际上，倾听涉及大量工作。因此，你的 VUI 很重要的一点是让听者从倾听中歇一歇，也让他们有自己的发言机会。比较这两个例子，第一个 VUI 让听者不堪重负，而第二个更简洁：

[![视频画面](assets/speaking-the-same-language-vui/video-08.webp)](https://www.youtube.com/watch?v=8iICNRGIZRo)

*视频：这个 VUI 用航班信息让听者不堪重负*

[![视频画面](assets/speaking-the-same-language-vui/video-09.webp)](https://www.youtube.com/watch?v=aeIomC4FS2o)

*视频：这个 VUI 保持简洁、切中要点，提供更自然、更愉快的互动*

与书写的“恒久性”不同，语音是转瞬即逝的，说完就消散了。语音信号还是线性的，这让无关信息在 VUI（语音用户界面）中格外惹人厌烦，因为与 GUI 不同，用户无法快速略过这些内容。设计不佳的 VUI 强迫用户费力地听完无用信息，白白耗费他们宝贵的时间。我认为，无关冗词是人们厌恶客服应用的首要原因。许多 VUI 设计师和开发者把无关信息强加给公众，形式包括促销消息、追加销售以及操作指令。你一定很熟悉这种显而易见的提示：“请输入您的十位电话号码，以区号开头。”

用户对收益的感知至关重要。人们不喜欢为了弄清事情或办成事情而多花时间、绕来绕去。研究表明，如果 VUI 相比完成同一任务的其他方式没有明显优势，用户就会避开它。毕竟，这么做有什么意义呢？因此，成功的 VUI 设计能带来相关性（relevance）和便捷性（expedience）这两大好处。

**要点：** 让消息简短且相关。让用户轮到发言。除非用户能明显获益，否则不要深入繁冗的细节。

![柔和粉色到奶油色渐变背景上的圆角聊天气泡。](assets/speaking-the-same-language-vui/img-03.webp)

## 4. 善用上下文

要做到相关，我们必须关注上下文：一位优秀的对话参与者会跟踪对话进程，记得之前的轮次和之前的交互，并表现出对用户处境的觉察——例如，用户身处异国、一场强风暴即将来袭，或者用户今天已经尝试过三次更改某种设置。

同样，VUI 设计应尽可能善用用户的上下文。如果用户把信息托付给界面，界面就应基于用户的所作所为、已知信息以及对话前文来做出回应。明显忽视上下文，实际上会削弱用户对智能助手的感知。一个众所周知、人人讨厌的例子，是 VUI 提示“请注意听，因为我们的菜单选项最近有所变更”。这是另一个版本：

[![视频画面](assets/speaking-the-same-language-vui/video-10.webp)](https://www.youtube.com/watch?v=nFf38NVk3fk)

*视频：这条消息本意是想帮忙，却既耗时又无关*

这类消息是我称为“VUI 媚俗”（VUI kitsch）的一种典型代表，它之所以惹人厌烦，是因为它粗暴地无视了用户的上下文。想想它乐于承认的所有假设吧。它假设用户以前打过电话。它假设以前打过电话的用户听到的是不同的设计（不同的“选项”）——也就是说，他们不是几分钟前才打过。它还常常假设“最近”被理解为“几个月前”。它假设听过不同设计的用户居然还记得那个设计！由于这条提示无视用户上下文，它最终对几乎所有听到它的人都无关，而我们已经谈过，VUI 世界里的无关为何以及如何让人觉得像惩罚。

**要点：** 在这个行业里，我们大谈个性化、人工智能和数据驱动的创新。但仅仅能够跟踪对话、保持对用户上下文的“觉察”的设计，就能有效提升人们对人类智能的感知。

![一个圆角矩形对话气泡，左下角带一个小三角尖，悬浮在柔和的粉彩渐变背景上。](assets/speaking-the-same-language-vui/img-04.webp)

## 5. 通过词序和重音引导用户的注意力

VUI 对已说内容的觉察，对于决定单条消息应如何组织同样至关重要。否则，未能“跟踪”对话会加重听者的理解负担，造成隐约的不适。来听听两个不同的 VUI 如何回应用户预订某个不存在的日期的航班：

[![视频画面](assets/speaking-the-same-language-vui/video-11.webp)](https://www.youtube.com/watch?v=LQMR_Sq4gec)

*视频：这段录音把新信息放在旧信息之前，打破了正常对话的句末焦点惯例*

[![视频画面](assets/speaking-the-same-language-vui/video-12.webp)](https://www.youtube.com/watch?v=R8PxWIL9n2s)

*视频：这段录音把新信息放到了它该在的位置：句末*

为什么第一段录音听起来怪异又机械，而第二段却像日常对话？答案在于句末焦点原则（End-Focus Principle）。这条对话规则——此处已大幅简化——是说，语言使用者对一句话中信息的排列方式有着无意识的预期。默认情况下，“新”信息出现在句末或接近句末的位置，并加以重读；而“旧”信息则位于其前。在你刚听到的例子中，“新”信息是“30 天”，所以它出现在句末并得到适当重读，听起来就很自然。而在那段听起来怪异的版本里，旧信息——即话题“六月”——被错误地当成了对听众而言的新信息。为了听起来自然，它不应被重读，也不应出现在句末。

违反句末焦点会造成交互中不必要的摩擦。但如果尊重用户对信息结构方式的预期，用户体验不仅会显得更直观，还能额外让用户确认 VUI 确实听清了他们的话。

[![视频画面](assets/speaking-the-same-language-vui/video-13.webp)](https://www.youtube.com/watch?v=1sl0fcoVYYo)

*视频：先陈述已知信息，能让用户知道自己被正确听懂了，从而增强对技术的信任*

这个例子表明，把旧信息（“印度的总理”）放在前面，用户就能立刻知道识别器听到的是“印度的总理”，而不是比如“意大利的总理”——若是后者，用户就完全没必要去留意后面那个（错误的）名字了。

**要点：** 要把用户的注意力聚焦到重要内容上，就利用他们对词序和重读位置的预期。除非你的 VUI 人格设定是《星球大战》里的尤达（Yoda），否则请尽可能把已知信息放在新信息之前。

## 6. 不要“教”用户说命令——说话本就是直觉

我最反感的一件事，恰恰是业余 VUI 设计的典型表现：“教”用户该怎么说话。下面有两个例子：

[![视频画面](assets/speaking-the-same-language-vui/video-14.webp)](https://www.youtube.com/watch?v=86JruBeHKlI)

*视频：这些教用户如何沟通的提示语，模仿的是典型的按键式电话界面提示*

这些提示语暗示你需要被教会如何使用英语，否则 VUI 就不会给你这些说明。这种提示风格——“要执行某动词，请说/做 X”“要选择某名词，请说/做 X”等等——是客服按键式电话应用留下的遗风：“技术支持请按 1。付款和账单请按 2……”事实上，这些提示确实提供了信息……但只在按键式电话的世界里才成立。因为没有人从小就知道“1”代表“技术支持”；我们对开发者或设计师给井号键赋予了什么含义毫无直觉。但在 VUI 的世界里，这种提示风格听起来很荒谬。它暴露出一种误解：向公众提供 VUI 的全部意义、真正好处，正在于语音是直觉的，无需被教导。

把那些按键式电话风格的提示，与下面这个令人愉快的对话式替代方案对比一下……

[![视频画面](assets/speaking-the-same-language-vui/video-15.webp)](https://www.youtube.com/watch?v=KyLOaMkBTqI)

*视频：这个提示语运用对话结构，传递出熟悉感、舒适感和自然感*

很难想象有人会被如此简单直白的提示语难住。即便真有人遇到困难，你也可以在重新提示中解决。我们已经谈过要简洁、要相关、要利用上下文。所以还是那句话：只在必要时才处理错误。

**要点：** 在 VUI 中避免“教命令”。如果你非得解释一条命令，那就说明出了问题；回去重新设计吧。与其把命令嚼碎了喂给用户，为什么不直接问一个问题、并明确表示轮到用户来说了呢——听起来耳熟吗？这就是对话！

随着聊天机器人、助手和各种应用的出现，令大众惊叹不已，我们现在有机会传播这样一个理念：*对话*才是成功用户体验的关键。而这不仅仅意味着说话要亲切随和，把“you are”说成“you're”，说“哦”和“谢谢”，或者征求用户对冰淇淋的看法。对话是自然最伟大的杰作之一，也是我们通过声音进行沟通的最强大手段。如果不依照与人类同样古老的规则来塑造我们的交互，那就太愚蠢了。第一步，是在技术层面认识到*对话*究竟是怎么一回事。

## 资源与推荐阅读：

[*Voice User Interface Design*](https://play.google.com/store/books/details/Michael_Harris_Cohen_Voice_User_Interface_Design?id=PI_n2EcJfT0C&e=-EnableAppsDetailsPageRedesignLoggedOut)，作者 Michael Cohen、James P. Giangola 和 Jennifer Balogh

[*The Social Stratification of English in New York City*](https://assets.cambridge.org/97805215/28054/frontmatter/9780521528054_frontmatter.pdf)，作者 William Labov（PDF）

[*Speech Style and Social Evaluation*](https://books.google.com/books/about/Speech_style_and_social_evaluation.html?id=G0JsAAAAIAAJ)，作者 Howard Giles 和 Peter Powesland

[*The Media Equation: How People Treat Computers, Television, and New Media Like Real People and Places*](https://web.stanford.edu/group/cslipublications/cslipublications/site/1575860538.shtml)，作者 Clifford Nass 和 Byron Reeves

“[Logic and Conversation](http://www.ucl.ac.uk/ls/studypacks/Grice-Logic.pdf)”，作者 H. P. Grice（PDF）

[*A Concise Grammar of Contemporary English*](https://books.google.com/books/about/A_Concise_Grammar_of_Contemporary_Englis.html?id=CNZ4AAAAIAAJ)，作者 Randolph Quirk 和 Sidney Greenbaum

*James Giangola 是 Google 对话设计团队的语言学家兼创意主管。他是美国专利*[*“VUIs with Personality”*](https://www.google.com/patents/US6334103)*的共同发明人和语言学家，也是*[*Voice User Interface Design*](https://play.google.com/store/books/details/Michael_Harris_Cohen_Voice_User_Interface_Design?id=PI_n2EcJfT0C&e=-EnableAppsDetailsPageRedesignLoggedOut)*一书的合著者。他拥有十余年课堂语言教学经验，还著有*The Pronunciation of Brazilian Portuguese *和* u aufabetu brazileiru regularizadu*，后者提出了一种过渡性“教学”字母表，旨在让巴西的年轻人和老年人只需几个月而非几年就能识字。*

---
*原文：[Speaking the Same Language](https://design.google/library/speaking-the-same-language-vui)，Google Design，2017-08-08。版权归 Google 所有；本页为中文译文，仅供个人学习使用。*
