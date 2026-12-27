---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 5 讲《软件工程的来龙去脉》
video: 软件工程的来龙去脉 [05-Raw/26生成式软件工程/NJU] · BV1Nyeq6qEt8 · 1:40:00
license: 官网课件、讲义依 CC BY-NC 4.0 整理。课堂为中文译述、局部画面为教学引用；论文、报道、录像、短片等不随官网许可一并授权。
status: 从开课到下课按原片顺序译述；课件 39 页，末 9 页只速翻。展开附录可读对应讲义。课件嵌入视频和论文附件仅节选课堂画面，设备通信个案只述设计问题。
---

# 软件工程的来龙去脉

## 新闻播报：快到什么程度，才换得了做事的方式？

### 00:00–01:57　Jev 不说一句话，怎么知道它做了决定？

上次讲了版本管理。今天才算正式进软件工程？老师随即收回这道分界线：管版本当然也在做软件工程。开课先过一下这一周的消息。第一件，TypeSafe AI 展示了一个能实时玩《毁灭战士》（Doom）的模型。大概怎么做的？老师先把自己的“盲猜”摆在前面：也许是只做输入处理、像只需给出一个 token 就结束的 Transformer，也完全可能是别的架构。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">00:01</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>紫字是原幻灯片标出的模型扩写。Jev 的模型结构是讲者猜测；“Sillcon Valley”照录，剧名为 Silicon Valley。</p>
<h5>摧毁性的事情一直都在发生</h5>
<ul>
<li>
<p>Typesafe AI 的 <a href="https://www.bilibili.com/video/BV1x1ex6TEFu/">Jev</a></p>
<ul>
<li>我猜是一个 prefill only 的 transformer 😂<ul>
<li><span class="aigc">官方披露：一次并行输出全部概率，无需逐 token 自回归生成。见 <a href="https://typesafe.ai/blog/introducing-system-one-models-and-jev">技术介绍</a>。</span></li>
</ul>
</li>
<li>System I (人类意义上的实时决策)</li>
</ul>
</li>
</ul>
<h5>感受一下 <a href="https://www.bilibili.com/video/BV1B6YR6gEyd/">AI 进化的速度</a></h5>
<ul>
<li>很难想象 <a href="https://www.bilibili.com/bangumi/play/ep817870/?t=1374">Sillcon Valley</a> 里的 Pied Piper 到今天会怎么样</li>
<li>以及我们每个人在就业市场上面临的挑战</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜快反应必须逐字作答吗？</summary>
<h5>不断移动的能力边界</h5>
<p>摧毁性的事情一直都在发生。我们刚开始习惯让大语言模型逐字生成答案，就会看到另一种交互方式。课堂讨论的 <a href="https://www.bilibili.com/video/BV1x1ex6TEFu/">Jev 演示</a> 让人联想到人类的 System I：不需要先在脑海中写完一篇分析，就能对眼前发生的事情作出快速反应。TypeSafe AI 的<a href="https://typesafe.ai/blog/introducing-system-one-models-and-jev">技术介绍</a>强调，在一次查询中并行输出结构化结果。课堂上“是不是一个 prefill only 的 Transformer”的说法，是对实现方式的猜测；真正值得追问的是，实时决策是否一定要经过我们已经习惯的逐字生成过程。</p>
</details>
</section>

看投影。画面在打游戏，旁边还有一份不断变动的、很像 JSON 的清单。是谁、什么类型、相距多远、相对方向如何，再往下还有记住的对象。送进模型的可以是**游戏状态**，不是要先看完这段视频再写攻略。

<figure class="demo" id="d01" data-time="00:54" title="Jev 演示里的状态字段">
<img src="assets/screen/d01.webp" width="314" height="157" alt="绿色的清单按物体列出名称、类型、距离和相对方位，下面另有 remembered 一组。" />
<samp><strong>label</strong> · kind · range · bearing<br/>remembered</samp>
</figure>

注意底下一闪而过的选择。分支亮起，右边有转向、移动之类的动作。老师用“出一个 token”比喻一次就给决策，不需要挨个字组织成人话。小到以前学的决策树，大到能接许多任务的语言模型，中间有没有一种既通用、又快到能直接办事的东西？他估的是毫秒到百毫秒这个量级，把这种接近人的即时反应叫 System I。课件补的厂方说明说的是**一次查询并行输出概率**。两者都不是课堂测得的推理时延，也不能据此确定内部结构。

<figure class="demo" id="d02" data-time="01:10" title="从条件分支到动作">
<img src="assets/screen/d02.webp" width="503" height="139" alt="演示下方的决策图亮起一条绿色路径，右侧可见 FACE 和 MOVE 两种输出。" />
<samp><strong>FACE</strong>　／　<strong>MOVE</strong></samp>
</figure>

想让模型快起来的人以前就有。这次演示传得广，老师觉得重要的是更多人突然能从这个速度出发想应用了。

### 01:57–03:23　在数字人开口之前，脸能先有反应吗？

如果一次决定只花 100 毫秒，模型再小一点，乐观些，50 毫秒呢？老师把问题抛给生在 AI 时代的同学。为什么跟机器说话和跟人说话感觉差那么远？最近有人转一段和 AI 演员对话的片子，几个人原在说英语，数字人突然蹦出广东话。这是很好笑，可就算话说对，人说完了，它还迟迟没有动静，照样不像在跟你交流。

换一道小题给模型做。别等整句回复生完，光听你刚才说的几个字，每隔一两百毫秒决定一下脸上该有什么细微变化。大模型也许早就会挑表情，只是选好时已经错过了那个瞬间。老师从打游戏一路想到了有人味儿的数字人，连哄睡不着的小朋友也拿来开玩笑。这里展示过的是游戏，后面几样是用这个响应速度设想的产品。

### 03:23–05:49　快进几十年，后面的年份越来越挤

投影换成一部讲 AI 历程的短片。老师先说这是 GPT-6 做的，随后跟着年份往前看。开头从四十年代的神经元模型、五十年代的机器智能问题，走到 1956 年前后、感知机、规划、机器人走出实验室。再往后是几轮热潮和寒冬。到 1997 年，靠搜索下棋的机器击败人类世界冠军。这一路过了相当久。

2012 年 AlexNet 往后，换画面的速度就很不一样了。看到 2016 年的围棋，老师想起当时守着直播看比赛；放到词向量、Transformer、BERT，他记得自己也在琢磨这些东西能派什么用场。2017 年各位是在上高中，还是初中？恐怕有的还没到。讲课时说起这件事，已经快十年。

2020 年看到 GPT-3，当时许多人吃惊的是：干吗把参数做得那么大？老师说到 2022 年大家才直观地明白这件事有什么用。再过一年，就有了能看图、据草图做出网页的演示。接着是 GPT-4o 处理语音与多种输入，画面又跳到开放模型、Gemini、生成视频。现在刷短视频随处可见，连计算机学院楼下板子上都放着 AI 做的内容，可他提醒大家回想，Sora 第一次亮相才是 2024 年。

再看 2024 年 9 月的 o1，讲到让模型多走几步推理；紧接着又提到 DeepSeek-R1。在老师的时间尺上，从那时到他现在用的 GPT-6 Astra，中间才隔了多久？他请大家留意的是**两次能力变化之间的间隔**，没有在课上逐项评测这些模型。

### 05:49–08:06　片尾的一条宣告，和《硅谷》里的一群人

老师停了一阵让画面自己往前走。短片把日期打到 2026 年 9 月 8 日，写的是 OpenAI 宣布给出 Navier–Stokes 问题的证明。老师说这是刚发生的事，感叹千禧年难题竟能靠大力出奇迹。片中还出现了 Lean。**画面能核对的是这部片子作了这样的宣告。** 课堂没有展开证明、核查形式化命题或出示数学界的认定；不能把老师的感叹改写成“该难题已获确认解决”。

<figure class="demo" id="d03" data-time="06:00" title="短片在 2026 年 9 月写下的说法">
<img src="assets/screen/d03.webp" width="285" height="155" alt="短片画面左下写着 2026.09.08 和 OpenAI 宣布给出 Navier–Stokes 问题的证明。这是片中文字，不是核验结论。" />
<samp>2026.09.08<br/>OpenAI <strong>宣布给出</strong> Navier–Stokes 问题的证明</samp>
</figure>

再等一会儿，彩蛋才出来：片尾把制作归给 GPT-6 Astra。老师不知道是哪位博主做的，也没有当场复现制作过程。他想到另一端：有庞大的素材库，能用工具找到、取用合适的片段，创作就会容易很多。过去看 YouTube、B 站像看一个又一个视频，现在还会把它们看作找材料的入口。

他又问，有同学看过《硅谷》吗？短暂切进剧里的一个场面：几位做 Pied Piper 的伙伴想靠技术干件改变世界的事，书呆子也有扬眉吐气的一天。切回来，问题就落到坐在教室里的人身上：如果这样的团队活在今天，会碰上什么？就业竞争会更难，可新的机会也从同一处冒出来。

比如 Jev 带起的这一类应用，是一下子来，还是要等几年、等硬件也跟上？老师说不知道。他用春晚的人形机器人打比方：今年看还没多少人味，假如明年脸上已经能实时做出很像人的表情，那会有点吓人。注意这个“假如”。

### 08:06–10:08　品味难验证，数学就一定好验证吗？

接下来是老师转述的一次访谈。人名按课件写作 Noam Brown。模型已经能做掉工作的一大部分，剩下不顺手的那一点反倒格外显眼。所谓 taste，老师在这里不拿它说审美，而说**接下来该做什么的直觉**。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">工作性质在改变</h4><time class="recording">08:10</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>“一两代”是课上转述的个人预测，90% 是假设。</p>
<h5>OpenAI Noam Brown 的访谈</h5>
<ul>
<li>如果 AI 能做一个人 <strong>90%</strong> 的工作，那个人的注意力就会集中到 AI 做不好的 <strong>10%</strong> 上</li>
<li>Taste (“<strong>对接下来该做什么</strong>” 的直觉)：他预计，一两代模型之后就比他强了<ul>
<li>“可验证” v.s. “不可验证”</li>
</ul>
</li>
</ul>
<figure class="art" id="p02-art" title="Noam Brown 访谈画面"><img alt="课件中的访谈截帧：Noam Brown 坐在话筒前，谈工作与研究判断的变化。" height="405" src="assets/slides/p02.webp" width="1000"/></figure>
</div>
<details><summary>附录 · 讲义原文｜剩下的工作会一直留给人吗？</summary>
<p>课堂还讨论了 Noam Brown 关于工作和 taste 的访谈。Taste 可以理解为“对接下来该做什么的直觉”：面对许多可能的方向，哪一个问题值得问，哪一个实验值得做。如果 AI 能完成一个人工作中的 90%，这个人的注意力自然会转向剩下的 10%。但剩下的部分并不因此成为永久属于人的领地。他预测，再过一两代模型，模型在这种判断上也会超过自己。这个预测提醒我们，不要把今天模型的短板当作人类的永恒优势。</p>
<p>一个相关的问题是：某种能力能不能获得可靠的反馈？写程序至少可以运行测试，数学证明可以检查推导；选择研究方向、澄清需求、管理长期记忆，看起来更难评价。但“难以评价”也未必意味着永远无法训练。研究方向可以通过后续实验检验，需求澄清可以通过最终交付是否符合用户意图来评价。反馈可能更晚、更贵、更有噪声，这些都是工程问题。</p>
</details>
</section>

你刚交代一句，它盯着这句话猛干，抄最近的路，哪怕办法很脏，也赶紧让你看到任务完成。为什么？做完眼下的任务就有奖励，长期会留下什么麻烦，未必有同样及时的信号。老师把这和钻奖励机制的空子联系起来。那有没有根本道理说模型永远不会想远一点？如果在开始推理、刚决定往哪个方向走时，就能从更多合成经验里学到后果呢？他并不敢把今天的短板当作人的永久优势。

投影一度翻到下一页又退回来，话还停在“可验证”这条界线上。品味看似没法判，也许能造出反馈；数学有证明可以查，反倒别太早放心。自然语言里的原题先要译成形式语言，**这次翻译做对了吗？**

老师讲了个他自己也记不清题名的笑话，先后提到黎曼猜想和 P、NP 问题。有人号称解决了大难题，结果形式化时把关键对象定义空了。几千页推下来，他打比方说，差不多只证明了 $1=1$。这里没有指认哪一项数学成果有误；笑点是验证器可能很认真地验完了另一个问题。

### 10:08–11:55　只增加数据量，还是改变下一批要学的东西？

从课件上的 All In RSI，老师又想到 The Bitter Lesson。规模带来的提升到今天会不会还没走完？他试着给自己使用 GPT-6 后的印象起一个名字，叫“数据分布工程”。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">The Bitter Lesson</h4><time class="recording">10:12</time></header>
<div class="slide-copy">
<h5>OpenAI All In RSI</h5>
<ul>
<li>
<p><a href="https://www.cs.utexas.edu/~eunsol/courses/data/bitter_lesson.pdf">The Bitter Lesson</a></p>
<ul>
<li>“数据分布工程”的飞轮</li>
</ul>
</li>
</ul>
<h5>支撑新一轮 Scaling Law：数据分布工程</h5>
<ul>
<li><span class="aigc"><strong>学什么、何时学</strong>：在什么阶段，接触哪些经验</span></li>
<li><span class="aigc"><strong>怎样学</strong>：比例、难度、顺序与训练方式</span></li>
<li><span class="aigc"><strong>持续调整</strong>：根据学习进展、跨域迁移与泛化表现，改变训练分布</span><ul>
<li><span class="aigc"><a href="https://arxiv.org/abs/2305.10429">DoReMi</a> 的实验：某领域的训练占比降低后，该领域的困惑度仍然可以改善</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜算力怎样变成学习机会？</summary>
<p>Richard Sutton 的 <a href="https://www.cs.utexas.edu/~eunsol/courses/data/bitter_lesson.pdf">The Bitter Lesson</a> 为这类讨论提供了一个背景：能够持续吸收更多计算资源的通用方法，往往会超过依赖人手编码领域知识的方法。沿着这个思路，课堂提出“数据分布工程”的设想。训练的关键不只是收集多少数据，还包括在什么阶段，以什么比例、难度、顺序和训练方式接触哪些经验，再根据学习进展、跨领域迁移和泛化表现不断调整。</p>
</details>
</section>

使他意外的是空间推理。模型似乎很能把握一张图里物体的相对关系，表现在画图和生成模型的效果上。他猜训练时加进了相应材料，也许基座就见过，后训练又得到更多“这样摆对不对”的反馈。这里没有展示厂商的训练配方。

以往讲规模，最容易想到的是谁能多收一些语料。他拿有关 Anthropic 买书、数字化后销毁纸本的说法打趣，想说明稀缺资料曾被看作优势。现在他更关心另一件事：已经很强的基座，再学一个没见过的领域，能不能连别的任务一起改善？如果能，训练什么、什么时候加进去、各占多少，就和总共有多少一样值得研究。

### 11:55–14:25　模拟器里，脚边那一点亮光也会成为捷径

回想刚才的短片。先是语言的 token，再有视觉等多模态材料、数学、编程，进而把空间关系也学得更好。老师边讲边调整先后；他不是在给某个模型列精确的训练日程，而是问，已有的本领能不能替下一门课省数据。

假设从零练一个和物理环境打交道的模型。现实数据太贵，先上模拟器。只要脚边某个像素恰好随着动作成败明暗变化，模型就可能学会盯着它领奖。模拟器里成绩很好，换个光照，或真把它放到外面，这个线索就没了。一个已经会用语言、会算数学、会写程序的基座，再去学空间关系，是否少举一些例子就能抓住更普遍的规律？老师的猜想相当大胆：每扩进一个新领域，达到泛化所需的新数据反而可能更少。

人的顺序差不多倒过来。婴儿先跟世界打交道，练一两年才慢慢会说话；幼儿园还说不利索，后来学数学，有人读到博士才练所谓 research taste。两条路方向不同，都可以走出很强的能力。那么，有没有人已经摸到一种循环：看眼下学得怎样，调下一阶段投喂的比例和次序，再用学到的能力继续调？

他把这个假设一路推到很远：别把训练跑崩，训练和推理得一致，工程问题得能解决；在这个前提下，如果还能加十倍、百倍的数据和投入，单换一种算法、模型结构的边际帮助，也许就不如把循环转下去。**前面这个“如果”还在**，不是在课堂上推出了一条可以无限外推的定律。

### 14:25–15:32　一篇小实验，到底谁有条件把它放大？

老师把两件事摆到一起。一面是学术会议投稿越来越多，学生想发论文、想保研，AI 还加快了生产质量不一的稿件；一面是掌握大规模训练的厂商，如果真正的差别在于何时给模型加什么数据，那在外面做小实验的人连它当时见过什么都不知道。

有没有可能你在小规模上想到一个很漂亮的点子，还没必要写成整篇论文，发篇博客，另一边的研究助手就已经拿它到自己的数据上试了？老师把这称为递归自我改进，也就是 RSI。模型参与找点子、做实验，结果又用于改进下一轮研究能力。要是这条路走通，学生、研究者原来靠什么参与竞争，就要重想。这是他对研究方式的担忧，不是展示了某家公司内部已经跑通的循环。

### 15:32–17:37　下一轮如果专门训练系统设计呢？

老师把那个循环画得更大：能否连“找一个值得训练的新领域”这一步也让模型参与？

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">数据分布工程的飞轮</h4><time class="recording">15:32</time></header>
<div class="slide-copy">
<h5>自动化能力生产过程</h5>
<ul>
<li><span class="aigc">增强后的模型参与寻找领域、构建环境与验证器，并优化数据分布与训练方法。</span></li>
</ul>
<figure class="art" id="p04-art" title="数据分布工程：把哪一环交给下一代模型？"><img alt="发现新领域、建立可靠反馈、优化训练分布、获得并组合新能力、改进下一轮训练。五个环节围绕独立验证的净收益。" height="720" src="assets/slides/p04.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜下一轮有没有独立验证的净收益？</summary>
<p>更强的模型又能参与寻找新领域、构建训练环境和验证器、调整数据分布。这就形成了一个可能的循环：发现领域，建立反馈，获得新能力，再用新能力改进下一轮训练。递归自我改进，也就是 RSI，关心的正是能力生产过程本身能否被持续改进。这个循环能不能转起来，要看每一轮是否带来经过独立验证的净收益。模型给自己打了更高的分，并不等于能力真的提高了。</p>
</details>
</section>

下一处会是情感计算、化学，还是别的？他提到听来的企业建设实验室的消息，连预测动物行为都拿来作可能的新任务。这里只讲假想的研究组织方式：如果一个新方向能给出可靠反馈，就可能成为下一批可学习的经验。到那时，投资一家实验室也许会被当作可以预期一次能力提升的投入。相比之下，个人想一个点子、做完等同行评议，究竟有多少用，事先并不知道。他甚至担心这套学术评价方式会垮掉，问同学们想想：若真如此，还剩什么？

他和 AI 聊过一些规模小一点、眼下就值得试的问题，翻到下一页。

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">增加可训练领域</h4><time class="recording">17:05</time></header>
<div class="slide-copy">
<h5>把更多智力活动变成可以规模化训练的对象</h5>
<ul>
<li><span class="aigc"><strong>空间变换、图形规则归纳、几何构造</strong></span><ul>
<li><span class="aigc">生成器与约束检查：构造任务，验证结果</span></li>
</ul>
</li>
<li><span class="aigc"><strong>系统架构、并发协议、故障诊断</strong></span><ul>
<li><span class="aigc">运行、模型检查、故障注入与需求变化：检验方案</span></li>
</ul>
</li>
<li><span class="aigc"><strong>主动实验、记忆管理、需求澄清</strong></span><ul>
<li><span class="aigc">后续预测与任务结果：评价此前的选择</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜哪些活动可能得到反馈？</summary>
<p>例如，空间变换、图形规律和几何构造可以由生成器出题，再用约束检查答案；并发协议和故障诊断可以通过实际运行、模型检查和故障注入获得反馈；主动实验、记忆管理和需求澄清，则可以联系后续预测与任务结果。于是，“增加可训练的领域”本身也可能成为扩展能力的方向。</p>
</details>
</section>

离这门课最近的是**系统架构也能不能练出品味**。今天老师还会拿模型生成的代码开玩笑：架构糟到加一条需求整个东西就散架。假设新一代模型把系统设计也纳入训练，等这学期结束，这个笑话说不定就讲不成了。说归说，课还是得上。

## 回到软件开发：先看一个能出纸的原型

### 17:37–19:19　有了版本管理，空仓库里先放什么？

为什么还要学？老师把刚才的担忧讲得很直白。人不能完全依靠 AI，社会里的竞争也不会自动消失。他用进化里的适者生存打比方：那条他戏称为“斩杀线”的门槛一直往上移，每个人都想在赶不上之前搭到下一班车。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">Review: 版本管理</h4><time class="recording">18:03</time></header>
<div class="slide-copy">
<h5>软件是 Intent、Spec、Impl 的组合体</h5>
<ul>
<li>以文件系统快照的形式存储 (版本管理)</li>
<li>所谓“软件开发”，就是不断推出新的版本，直到满足客户需求<ul>
<li>这其中很自然会遇到分叉、冲突……</li>
<li>于是你能理解 SVN、Git、Jujutsu、……的设计原因</li>
</ul>
</li>
</ul>
<h5>从零开始构造软件</h5>
<ul>
<li>上次起了个头：从空的项目 (模糊的 intent) 开始，我们可以做什么？</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜第一份软件从哪里来？</summary>
<h5>软件工程的来龙去脉</h5>
<p>前两讲把软件看作意图、规约和实现的组合体，并用版本管理保存它们的演化。这一讲回到更早的问题：从一个空项目、一句模糊的需求出发，我们怎样得到一个真正能用的软件系统？</p>
<p>今天，一个很自然的答案是：先让 AI 做出来看看。课堂展示的 Office Assistant 就是由 GLM-5.3 直接生成的原型。以前需要花很多时间补齐的细节，现在模型可以迅速替我们完成。但软件工程曾经并不是这样开始的。理解前人为什么发明需求分析、开发流程、契约和建模语言，能帮助我们判断：当写代码的成本骤降，哪些困难随之消失，哪些困难只是换了一个位置。</p>
<h5>从空项目出发，AI 补全了什么</h5>
<p>回到软件开发。Intent 是人的意图，Spec 是明确写下的要求，Impl 是满足要求的实现。我们把这些内容存成文件系统的快照，不断推出新版本，直到软件符合需求。多人从同一版本出发，自然会出现分叉；不同修改重新汇合，自然会遇到冲突。SVN、Git 和 Jujutsu 的许多设计，都可以从这些实际需要中理解。</p>
</details>
</section>

他不认为几家做模型的公司盼着人类消失；说要用 AI 推动进步和许多人担心自己的生活会失去意义，两件事可以同时发生。怎么办？至少让自己更有能力去找意义。他特意补了一句：并不只是对同学这样说，自己也在里面。

说回技术。前几节课来回讲的是三样东西：想要什么，Intent；把它说成怎样的约定，Specification；最终拿到什么，Implementation。要是三者天然一样，做软件不会成为一个这么久也没解决干净的难题。上次先解决了管理软件的问题，手里已经有版本控制工具，可以留下一个又一个状态。但今天给你一个空项目，**记录版本的办法有了，第一个版本究竟怎么做？**

### 19:19–20:08　可以扔的是实现，最好别白扔这一次试验

老师现在的答案很干脆：先做一个 MVP，Minimum Viable Product。他在这里也叫它最小原型。多做就多了犯错的机会，少做就少错一点；那索性什么都不做？还得加一个条件：做得尽量少，同时又要足够接近想交到人手里的那个东西。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">今天的答案：直接做一个 MVP</h4><time class="recording">19:25</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>原页另嵌一段约 47 秒的演示短片；下文用课堂投屏的几个瞬间对照，不嵌播放器。第一条是讲者的预测。</p>
<h5>Office Assistant (GLM-5.3 直出)</h5>
<ul>
<li>“软件” 公司的彻底消亡 (Jev, 豆包手机, ...)</li>
<li>以后可以想象：说好需求，自动下单零部件，3D 打印定制件，回家 Lab 就建好了</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜能点开的原型替谁做了决定？</summary>
<p>版本管理回答了怎样保存、组织和比较变化，却还没有回答第一份软件从哪里来。面对一句“我想要一个办公助手”，今天可以先生成一个最小可行产品，也就是 MVP，让人实际使用，再继续修正。原型把抽象的想象变成了可以点击、可以批评的对象。</p>
<p>这个过程之所以快，是因为模型替我们补齐了大量没有说出口的决定：界面如何组织，数据如何保存，操作失败时如何反馈。第一次演示很顺利，只能说明这些决定在演示场景下能够组成一个可运行的系统。它们是否符合用户真正的需要，还要继续检验。</p>
</details>
</section>

这个版本的代码如果只是 AI 很便宜地拼出来的一堆东西，丢了也不心疼。值得留下的是拿到实物之后才冒出来的两个问题：原来我以为自己想要的，哪儿想错了？按现在的规约、架构往下搭，还有哪些地方该变？拿这些回答去做下一版，再迭代几次。说到这里，老师把前几天晚上做的一个东西放了出来。

### 20:08–21:22　先是标签，接着才是扫描件

屏幕上是 Office Assistant。老师说当时开着豆包输入法，面前几个终端，挨个窗口口述要求，看结果不对再挨个说一遍。他形容整个过程就是来回“骂”助手。正在播放的是**事先录下的使用过程**，不是课堂上几秒写完了整套软件。

<figure class="demo" id="d04" data-time="20:09" title="助手首页：四个格子，两个入口">
<img src="assets/screen/d04.webp" width="289" height="214" alt="Office Assistant 短片中，屏幕上方是标签打印与文档扫描；下面两个格子还写着敬请期待。" />
<samp>标签打印　／　文档扫描<br/><strong>敬请期待</strong>　／　<strong>敬请期待</strong></samp>
</figure>

首页看着有四块，能进的先看上面两个。点标签打印，画面里有带选框的条码，右边能改内容。接下来别只盯着界面，镜头从屏幕挪开了。

<figure class="demo" id="d05" data-time="20:19" title="先看屏幕里的标签">
<img src="assets/screen/d05.webp" width="304" height="222" alt="白色编辑区内的条码带有选框，右上角有蓝色打印图标。右侧能修改内容。" />
</figure>

<figure class="demo" id="d06" data-time="20:26" title="再看出纸口">
<img src="assets/screen/d06.webp" width="345" height="333" alt="演示的镜头移向机器，带有黑色条码的实体标签从出纸口伸出。" />
</figure>

纸口真的伸出一张白底黑条的标签。这就是老师要强调的那个区别：这次写的软件碰到了物理世界。实验室以前陆续买了不少设备，大家都要用，每台却要学一遍随它一起给的那套很难用的软件。他索性把原来面向人的那些界面挡在后面，做一个自己的入口。

回到首页，第二个入口换成扫描。进纸示意在左边，右边要决定灰度还是黑白、分辨率选哪档、单面还是双面、朝向和裁切怎样设。老师这时已经在讲抽象了，画面还在继续演示。

<figure class="demo" id="d07" data-time="20:40" title="文档扫描：模式、分辨率和方向">
<img src="assets/screen/d07.webp" width="305" height="233" alt="左边是进纸方向与开始扫描，右侧可以选择颜色、分辨率、双面或单面、朝向和裁切。" />
<samp><strong>开始扫描</strong>　／　150 · 300 · 600　／　双面 · 单面</samp>
</figure>

<figure class="demo" id="d08" data-time="20:46" title="扫描仪走纸">
<img src="assets/screen/d08.webp" width="393" height="343" alt="白色 Canon 扫描仪进纸口和出纸口都能看到纸。" />
</figure>

纸过了 Canon 扫描仪。投影短暂跳到下一张讲课用的提纲，又回到这个例子。老师开始在黑板上画一台计算机，总线上接着打印机、扫描仪，以及其他想得到的设备。投影里的文档预览这时才出现。左栏眼下能看见三张缩略图，**上面的计数却是第 1 页，共 4 页**；52% 是显示比例。不要拿此刻露出来的缩略图数当文件页数。

<figure class="demo" id="d09" data-time="21:11" title="缩略图能看到三张，文件共几页？">
<img src="assets/screen/d09.webp" width="248" height="226" alt="预览左边同时看得见三张缩略图，工具栏显示 1 / 4。右侧的领件码已裁去。" />
<samp><strong>1 / 4</strong>　　52%</samp>
</figure>

老师说原流程会把文件传到他们 ICS 的站点，可以扫码取，随即叫大家不用扫，这只是示例空白件。镜头能看到预览，没在课上另找收件人下载、核对文件；这里也没有保留领件码。

### 21:22–23:11　设备驱动已经抽象过一次，为什么还要再包一层？

接着看黑板。在操作系统课上会说，设备驱动把不同硬件抽象出 `read`、`write`、`ioctl` 这样的接口。可如果我只是来扫一份文件，最关心的会是哪几个操作？老师想再往上走一步。

给扫描仪一个 `scan`。纸的正面向上还是向下，扫单面还是双面，DPI 多少，尽管把这些告诉它。给打印机一个 `print`，送进去一幅图像。弧线底下怎么同具体设备交涉，放到各自的实现里。

<figure class="demo" id="d10" data-time="21:57" title="板书：把打印和扫描变成两种调用">
<img src="assets/screen/d10.webp" width="154" height="104" alt="弧线上有两个接口，分别连向下方的设备。老师举例，一个接收图像去打印，另一个按参数去扫描。" />
<samp>print(img)　／　scan(…)</samp>
</figure>

这条界线划出来，上层的自助软件就可以对着两个操作来设计，不用研究两家厂商各做了几层菜单。老师看这台机器，觉得已经有点像宿舍楼下、食堂旁边那种拿来就可以自己用的产品了。

他补充这次特意用国产模型，恰好手里的额度可用，差不多耗掉一个五小时窗口的额度。**课件写的是 GLM-5.3，前面说的豆包是输入法；额度也不是生成耗时。** 由此他又放了句狠话：给设备做配套软件的公司怎么办？标签打印机要给软件，佳能扫描仪要配驱动，还要跨平台，过去这都是成本很高的事。今天是不是都不用再花这份钱了？他决定不光看成品，切到代码那里去问。

### 23:11–25:21　谁在连谁，又是谁在判断浓淡？

老师在 Pi 里直接打字，请 AI 解释打印机和扫描仪是怎么连的。“仪”还打成了“一”。他坦白说，手边这台标签机并不是什么他熟悉的标准设备，起初连究竟是哪一种都说不上来。

<figure class="demo" id="d11" data-time="23:27" title="现场给 Pi 的提问">
<img src="assets/screen/d11.webp" width="357" height="33" alt="输入框里正写询问打印机与扫描的连接关系，其中把“仪”打成了“一”。" />
<samp>解释一下打印机和扫描一是如何连接</samp>
</figure>

终端回了一张表。老师选中其中的型号看，念到 EZSCAN。按这份**助手读项目后的解释**，一边是 EZSCAN／ZMIN GL70，一边是 Canon imageFORMULA R40，各自用 USB 接到同一台 Linux 主机。不是打印机连着扫描仪，更不是扫描结果会自动送去标签机。

<figure class="demo" id="d12" data-time="23:45" title="解释一：两个设备接到哪里？">
<img src="assets/screen/d12.webp" width="358" height="264" alt="模型给出的表把标签打印机和扫描仪列在不同的栏，首行的设备型号被选中，下方可见内核路径与应用如何访问设备。" />
<samp>两者<strong>互不连接</strong>，各自以 USB 连到同一台主机（Linux 机器），在软件里是两条独立的通路。<br/>EZSCAN / ZMIN GL70　／　Canon imageFORMULA R40<br/>不经 CUPS　／　scanimage 经 SANE 读图</samp>
</figure>

怎么让一台不熟悉的机器先动起来？想想单位里贴在固定资产上的标签。老师用加热点把碳带上的颜色转到纸上来解释热转印。一个参数和加热程度、印出来的深浅有关，初始该给多少，老师不知道，助手也不知道。于是打出一张，把这次试验的编号也印上去，譬如第十五次就有个 15。再来问人：这张太淡，还是太浓？根据回答接着试。

讲到这里，老师自己点出了还没自动化的地方：**它看不到那张纸。** 假如有摄像头对着出纸口，也许它连这句都不用问了。这是设想；前面那轮试验，给反馈的还是人。

他回忆最初从系统能识别的 `lp` 入口试起，后来把设备当作通用打印机处理。口述里后一个驱动的缩写不够清楚，不据此给这台机器指定协议。投影上这份回答描述的则是项目现在的分工：打印这边把图像变成设备要的点阵，扫描这边通过 SANE 读图；两个入口落到不同脚本，应用从同一套 Web 服务分派工作。

<figure class="demo" id="d13" data-time="25:05" title="解释二：谁把两路操作放在一起？">
<img src="assets/screen/d13.webp" width="361" height="208" alt="应用层一节列出 scan 与 label-print 两个脚本，以及由服务端调度的方式。" />
<samp>scripts/scan、scripts/label-print<br/>marker 存页数，<strong>done 最后写</strong><br/>共享的是<strong>同一台 USB 主机 + 同一套 web 调度</strong>，不是设备之间的连线。</samp>
</figure>

仔细读这次投屏，扫描一栏还分开写了两件事：用 `marker` 记页数，最后写 `done`。这是在解释服务端怎样区分进度和完成，不是又做了一遍实际扫描。老师说自己没有守着它规定每个中间步骤，只向它要一个能验收的结果。这样一轮一轮改通，再在外面包上前端，很多要求靠说就能交代。别把“没监管过程”听成“没有人给结果判对错”。

### 25:21–27:00　从扫描仪跳到手机，应用会不会也只剩下接口？

老师把这条弧线又画了一次。这一回下面不是打印机，是手机上的 App。他提到豆包手机，觉得它押的事情和刚才的抽象很像。假如有 Jev 这一类足够快、也足够聪明的决策模型，就可能以接近人手的速度使用手机。开始做产品的时候还达不到，不妨先按将来能达到来设计。

例如我要点外卖。如果模型通过 computer use 就能操作界面，那么从使用者这边看，那个 App 变成一个接受下单请求的接口，或者一次数据查询。更进一步，App 的图形界面原是做给人看的；要是来办事的主要是 agent，服务是不是给 API 就够了？

<figure class="demo" id="d14" data-time="26:35" title="板书：如果 App 只剩下接口">
<img src="assets/screen/d14.webp" width="151" height="99" alt="弧线下方画出几个应用方框，箭头连向上方的 Jev。右端另写 API，讨论人机入口改变的可能性。" />
<samp>Jev　／　App　／　API</samp>
</figure>

老师把阿里整合旗下服务、希望经由千问调用的尝试也放到这里理解。他个人觉得产品推得急，猜测模型速度、能力或者算力还没有同时跟上，所以用起来有点像未来的半成品。这些是他对产品时机的判断。由助手去点既有界面、服务方直接提供 API 是两种途径，课堂没有拿两部手机做对照试验。

### 27:00–28:56　卖一台几百元的机器，为何要养两套软件？

顺着“软件公司会消亡”的说法，老师想找一帧能看清标签机的画面，找了一下，没找到更合适的，干脆请同学们换个身份：毕业打算创业，发现学校、单位都得打资产标签，一台卖几百元也许还有不错的利润。

成熟的硬件在国内不难找到供应链，软件账怎么算？先有 Windows 驱动，再来一批用 Mac 的客户。人家买回去发现不支持，抱怨起来，产品就可能卖不好。算上应用、外包，原来这么一条链上养着多少人？现在如果最终用户自己就能拿现成硬件做一个完全合自己手的版本，这笔账就不一样了。

他打开 `label-print`。不用抽象谈定制，脚本里就能看到标签宽 60 毫米、高 30 毫米、203 DPI，还有一个叫 `MIDTONE_CUT` 的阈值。

<figure class="demo" id="d15" data-time="28:34" title="标签脚本把哪些选择写死了？">
<img src="assets/screen/d15.webp" width="361" height="225" alt="label-print 脚本中能读到宽 60、高 30、DPI 203，以及区分连续色调的阈值。" />
<samp>LABEL_W_MM = <strong>60.0</strong><br/>LABEL_H_MM = <strong>30.0</strong><br/>DPI = <strong>203</strong><br/>MIDTONE_CUT = 0.08</samp>
</figure>

老师说自己没去一点点填这些参数，助手试过打印机，做出来的东西就针对当下装进去的那卷标签。他甚至反过来要求：别给我做一个什么场合都能用的，按我最舒服的办法来。眼前能见到的是这些具体取值和前面的出纸结果；“生产软件、生产智能会便宜到改写整个产业”是他从这里推出的未来图景。

### 28:56–30:54　既然“软件都死了”，为什么还要开这门课？

玩笑讲到这一步，题目才出来。就算今天真的可以这样做，以前的人不是这样造软件的。他们是遇到了什么，才发明了今天还在用的办法？

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">今天的内容</h4><time class="recording">29:00</time></header>
<div class="slide-copy">
<h5>但其实曾经的软件工程不是这样的 😁</h5>
<ul>
<li>有必要了解一下“构造软件”的历史中，大家发现、发明了什么<ul>
<li>软件工程的诞生</li>
<li>软件工程的智慧</li>
<li>UML</li>
</ul>
</li>
</ul>
</div>
</section>

老师先透露了一个当时还没布置的实验想法：让第一个实验做出来的系统和一个实物接起来。也许是自己的手表、宿舍里已经有的东西，也许花两百块买个小设备。它不见得有标准接口，甚至连 Linux 驱动都没有，你还是很想让它工作。这里讲的是设想，不是已经发布的实验要求。

比如他办公室里的电子墨水屏，原本要从一个很难用的 Android 应用更新。可以走刚才手机那条路，让助手代操作；他回忆自己选的是另一条路，用 Claude Opus 4.6 帮助理解已有应用和屏幕之间的蓝牙通信，最后也得到了自己能用的入口。**此处节述接口取舍，不展开对第三方应用的分析步骤。** 课堂没有现场重做这一过程。

工具变得这么多，刚才却还是在做分解、抽象、验收。老师说这正是回头看的理由。明白计算机世界里这些软件是怎样造出来的，再去和 agent 合作，才知道哪些事值得自己抓住。

## 从昂贵的机器，到软件危机

### 30:54–32:38　比会编程的人更贵的，是他面前的机器

先回到二十世纪六十年代。说程序员贵，老师马上提醒，硬件比他还贵。一台计算机得占一个大房间。当时是顶尖设备，制造技术刚刚摸索出来，怎么敢随便省料？跟刚学造建筑时宁可把材料堆厚一点类似。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">软件还是新生事物的年代</h4><time class="recording">31:00</time></header>
<div class="slide-copy">
<h5>回到 1960s：昂贵的码农</h5>
<ul>
<li>码农很贵：越早，编程工具越不成熟，码农越贵<ul>
<li>高智力需求的工种，成本极高</li>
<li>当然那时候硬件更贵 😂</li>
</ul>
</li>
<li>码农还经常缺少对客户的同理心、商业的理解等“软技能”，也不懂业务</li>
</ul>
<h5>把客户的需求翻译成软件系统</h5>
<ul>
<li>软件企业的任务是把<strong>客户</strong>的需求翻译成软件系统<ul>
<li>客户不理解计算机能做什么</li>
<li>Intent-spec-impl gap 天然存在</li>
</ul>
</li>
<li><span class="aigc">这还是个年轻的职业：Dijkstra 回忆，1957 年结婚登记时，“程序员”不被承认为职业，最后登记成了“理论物理学家”。<a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html">本人回忆</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜两边都不会说对方的语言</summary>
<h5>软件危机从哪里来</h5>
<p>回到 1960 年代，软件还是新生事物。编程工具不成熟，写程序需要大量专门知识，程序员很贵；当然，计算机硬件往往更贵。一个人擅长编程，并不自动意味着他理解客户的业务、商业目标，或者能设身处地地理解使用者。客户同样未必知道计算机能做什么，更难直接给出一份没有歧义的技术规格。</p>
<p>软件企业承担的任务，就是把客户的意图翻译成可以工作的系统。Intent、Spec 和 Impl 之间的差距，从一开始就存在。</p>
</details>
</section>

他顺嘴岔到一条手机传闻，说听到 iPhone 18 Pro 用 QLC 闪存的消息，又拿重要资料都放 iCloud、保修时换主板开玩笑。没有课上拆机或保修政策的证据。绕这一圈，是为了对比一个行业成熟后才敢做的成本取舍，和连怎样造机器都还没摸熟的时代。

再看人。编程工具越不成熟，对写程序的人的要求越高。以前写汇编甚至机器码，为什么先画流程图？如果不画，把脑子里的过程一步变成二进制序列，哪怕今天看着模型能直接吐出一串看似像样的东西，轮到自己也很难做到。图是当时的人让自己先把过程想明白的工具。老师问，现在还有几位同学每写段程序都先画它？

### 32:38–34:35　一个人能造操作系统，就能替客户决定做什么吗？

程序员很贵，也很聪明。老师对着经历过层层筛选的学生开了个不太客气的玩笑：数学练得多，并不自动练出了对客户的同理心，或者对一桩生意的理解。他特地补了一句，当然见过各方面都厉害的人。只是有人真的更关心怎样把操作系统做到世界最好，未必想当客户经理。他拿 Linus 这样的技术人打比方。

企业却要把客户的要求变成可以签合同、交付的东西。假定有人愿意出一千万美元请你做操作系统，老师又用“V 我 50”和今天是不是星期四打趣。把价钱抹掉，问题还在：客户当时知道计算机能做什么吗？政府部门、航天工程师可能知道要把人送上月球，飞机需要飞控系统，也不等于知道软件该怎么写，甚至不一定把希望它在各种情形下做什么想完整了。

这份职业有多年轻？Dijkstra 在自己的图灵奖演讲里回忆，1957 年登记结婚，要填职业，办事的人不认“程序员”，最后填上的是理论物理学家。职业还没站稳脚跟，大家对计算机的想象已经跑得很远。

### 34:35–36:18　1968 年的学生，竟然已经能按自己的进度上课？

投影上是一本老杂志。老师没有直接照着念，先切去看生成课件时留下的原始文字。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">1968 年想象中的“明日学校”</h4><time class="recording">34:35</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>这是杂志对未来课堂的想象，不是当时已经普及的教学实况。</p>
<h5>计算机可以怎样教学生？</h5>
<figure class="art" id="p10-art" title="1968 年 9 月《Boys’ Life》封面"><img alt="标题 Tomorrow’s School。几名学生坐在各自的学习终端前，配有显示屏、耳机和输入装置。" height="1309" src="assets/slides/p10.webp" width="1000"/></figure>
<ul>
<li>
<p><span class="aigc">《Boys’ Life》1968 年 9 月号：终端即时判分，针对薄弱环节辅导，让学生按自己的节奏学习。<a href="https://books.google.com/books?id=gmA305LImsYC&amp;printsec=frontcover">封面与原刊</a> · <a href="https://books.google.com/books?id=gmA305LImsYC&amp;pg=PA24">Computerized School House，第 24 页</a></span></p>
</li>
<li>
<p><span class="aigc">课堂思考：“因材施教”是意图；程序怎样判断学生已经学会？</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜什么算学会了？</summary>
<p>当时的人已经对计算机抱有很大的期待。<a href="https://books.google.com/books?id=gmA305LImsYC&amp;pg=PA24">1968 年 9 月的《Boys’ Life》</a>描绘了“明日学校”：计算机参与评分、发现学生的薄弱环节，让学生按自己的节奏学习。这些想象今天读来依然熟悉。可是，从“因材施教”到系统实现，中间还有许多决定：怎样判断一个人掌握了知识？答对一次算不算？做题快是不是理解得好？教育愿望不会自动变成清晰的程序规格。</p>
</details>
</section>

他在编辑器里指出两个中括号。前面是他自己写的，生成课件时基本照搬，也许修个拼写。括号里是给制作课件的助手的指示：找一张六十年代杂志里对软件的想象，最好有扫描图，找不到就别放。后面怎样挑材料，则有制作课件的 skill 在发挥。

<figure class="demo" id="d16" data-time="35:00" title="生成“明日学校”那一页的原始要求">
<img src="assets/screen/d16.webp" width="364" height="65" alt="编辑器中的双括号指定要找一张六十年代杂志扫描图，并允许找不到就不放。" />
<samp>[[去互联网上找一个1960s杂志对软件的幻想(扫描图)，<strong>如果没找到就不放</strong>]]</samp>
</figure>

从编辑器退回到上一页，再翻进来，看到的是《Boys’ Life》1968 年 9 月号。画面里的“明日学校”，学生面对终端，做完当场判分，薄弱的地方得到辅导，每个人能按自己的节奏学。标题里的“明日”不能丢。老师指着面前的课堂说，都到今天了，你们还在这里一起上两节、每节五十分钟的课呢。

如果销售人员把未来说得这样动人，客户也真愿意投一千万美元，他脑子里就是这样一所学校。老师又向前后翻了一下：同一年程序员脑子里是什么？汇编、`goto`。这两幅画面离得有多远？

### 36:18–39:01　选课系统里的先修课，究竟是硬限制还是提醒？

要把人想要的制度投到信息世界里，跟造桥、炼钢有什么不同？老师拿物理工程作比较。材料有多强，厂里出来就有物性的限制；楼要容纳多少人，人有多大，也不能由设计者任意重写。于是许多设计在稳固的模式上代代改进，想整体推倒另来一遍很难。软件则连“明日学校”这样的需求都能先想出来，远在能造出来之前。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">软件工程和其他工程的区别</h4><time class="recording">36:20</time></header>
<div class="slide-copy">
<h5>需求是高度定制化的</h5>
<ul>
<li>需求是<strong>高度定制化</strong>的<ul>
<li>也因此一直认为是高度需要人类智慧的 (编程，谁学谁知道)</li>
</ul>
</li>
<li><span class="aigc">以“选课系统”为例，同一个功能名称，可能对应完全不同的规则</span><ul>
<li><span class="aigc">名额先到先得、抽签，还是按专业保留？</span></li>
<li><span class="aigc">不满足先修课要求时，老师能否特批？谁负责批准？</span></li>
<li><span class="aigc">退课空出的名额交给候补队首，还是重新开放抢课？</span></li>
</ul>
</li>
</ul>
<h5>程序也在执行客户的制度与例外</h5>
<ul>
<li><span class="aigc">这些选择决定了谁能选上课。我们的理解：业务规则与责任边界，本身就是要构造的软件的一部分。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜同叫选课，名额究竟给谁？</summary>
<p>软件需求还有很强的定制性。同样叫“选课系统”，有的学校先到先得，有的抽签，有的给本专业学生预留名额。先修课不满足时是否允许例外，谁来批准？有人退课后，空出的名额给候补学生，还是重新开放抢选？这些差别对应的是学校的制度和责任分配。“做一个选课功能”还远远没有把需求说完。</p>
</details>
</section>

这不只难在程序复杂。操作系统、编译器需要很多年积累，大家容易承认；另一种复杂性是提出意图的人自己都没想过全部边界。老师拿 AI 补进来的选课例子往下问。就叫“选课系统”，满额时是先到先得、抽签，还是给本专业留名额？决定不同，选上的就不是同一批人。

比如领导对软件公司说，课程有先修要求。上操作系统之前，得先修计算机系统基础。能在页面里看见这句话，就算做完了？如果没修，系统该拦死还是提醒一下？老师能不能特批，谁有权越过限制？举个极端的例子，一个人只差这门就能毕业，到了最后一刻，学校也许会为他想办法开个口子。这是用来逼出例外的假设，不是许诺学校一定会放行。

软件里会连进物理条件、社会制度、人与人的偏好。每一项都可能很定制，而它们最后要在一台计算机上变成一个确定的处理结果。到当年真正接手这类系统的时候，问题就不止是程序很难写了。

### 39:01–41:41　说 goto 有害，为什么 Linux 内核还在用？

进度没法预计，开发成本失控，交付日期一拖再拖，质量和以后谁来改也成问题。老师谈软件危机，先不从管理办法说起，而是请大家看一篇 1968 年谈程序怎么写的短文。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">Software Crisis</h4><time class="recording">39:03</time></header>
<div class="slide-copy">
<h5>进度、成本、质量一起失控</h5>
<ul>
<li>软件开发进度无法预测</li>
<li>软件开发成本崩溃</li>
<li>质量、维护都是问题</li>
</ul>
<h5>E. W. Dijkstra 的“暴论”</h5>
<ul>
<li>暴论：<span class="aigc">Go To Statement Considered Harmful（1968）</span><ul>
<li><span class="aigc">挑衅性的开场：程序员的水平随程序中 goto 密度上升而下降；背后的关切是<strong>人的推理能力有限，程序结构应帮助人理解执行过程</strong>。</span></li>
</ul>
</li>
<li><a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html">The Humble Programmer</a>（1972 ACM Turing Lecture）<ul>
<li><span class="aigc">硬件越强，社会越敢提出更大的目标；新的野心把软件开发推向能力边界。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜硬件更强，目标为什么也会变大？</summary>
<p>人们想做的事情越来越多，开发进度、成本、质量和维护却越来越难控制，这些问题被称为“软件危机”。更快的机器并没有自动消除危机，因为它也让人们开始尝试规模更大、要求更高的系统。</p>
<p>Dijkstra 在 1972 年的图灵奖演讲 <a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html">The Humble Programmer</a> 中回忆，1957 年结婚登记时，“程序员”还不能被接受为一种职业，他最后填写了“理论物理学家”。十几年之后，软件已经成为一个必须认真面对的大问题。他在 Go To Statement Considered Harmful 中关于程序员水平与 <code>goto</code> 数量关系的尖锐评论，也不只是语言风格之争：人的推理能力有限，程序的结构应该帮助我们理解执行过程。</p>
</details>
</section>

Dijkstra，*Go To Statement Considered Harmful*。他把链接交给助手，让它读一下、做个摘要。趁终端在跑，他先问：上编程课都听过 `goto` 不好，可 Linux 内核里怎么有那么多？

<figure class="demo" id="d17" data-time="39:34" title="让助手读 Dijkstra 短文">
<img src="assets/screen/d17.webp" width="358" height="68" alt="终端中把指向 Dijkstra68.pdf 的地址交给助手并要求摘要。" />
<samp>Read　…/Dijkstra68.pdf　and summary</samp>
</figure>

想想用 C 写一个函数，要接连申请几份资源。走到一半办不下去了，随手 `return`，前面的东西谁释放？约定中途退出都跳到清理处。在那里逐一检查，拿到过的就归还。中间新加一次申请，就得记着把相应的检查和释放也放到出口去。这种 `goto release` 的用法，把许多条出错路径收进一个看得清的规矩里。做在线判题养成的“反正进程要退，申请了就不管”在这里可不行。

Dijkstra 开篇却说，程序员水平跟程序中 `goto` 的密度反着来。老师说这是故意先放一句很扎眼的话，就像自己拿“没 token 就退学”开玩笑一样。另一边，还有人会专门讨论怎样用好跳转。究竟哪边对？

<figure class="demo" id="d18" data-time="41:01" title="助手把问题改写成两种对象的关系">
<img src="assets/screen/d18.webp" width="357" height="95" alt="模型摘要区分静态程序文本与随时间展开的动态过程。" />
<samp>核心论证：<strong>静态文本 vs. 动态过程</strong></samp>
</figure>

屏幕上的摘要把一边叫静态文本，另一边叫动态过程。纸上是一些不会动的行，运行时却有一条随时间展开的路径。任意跨来跨去，人就很难从纸面推断现在为什么会在这里。如果限制成前面那一种离开方式，反而容易推断。老师说，背后关心的是写出来的代码能不能让人读明白。读得懂，才谈得上交给别人长期维护。

### 41:41–43:55　机器太弱惹的祸，还是机器突然太强？

换到 1972 年的图灵奖演讲。老师等页面切过来，念出题目 *The Humble Programmer*。现在能让助手帮忙消化第一手文章，不妨直接去问当事人：软件危机是怎么来的？

<figure class="demo" id="d19" data-time="42:42" title="第二次摘读：更强的机器反而带来危机？">
<img src="assets/screen/d19.webp" width="364" height="160" alt="模型提炼图灵奖演讲中关于机器、目标和程序员处境的段落，蓝色选区是原来的预期。" />
<samp>天真的期待：<strong>机器变强后编程自然不再是问题。</strong><br/>主因恰恰是机器变得太强。</samp>
</figure>

一种天真的期待是机器性能提高，编程就不再构成问题。演讲却把危机和机器能力的跃升连到一起。只写在线判题那种小程序，算个结果，调对，交掉，也不必管几年后谁来维护。机器越能干，人越敢把更多现实任务压上去。要容纳的意图越多，不确定性也就跟着来。能解决的旧题没把人难住，新冒出来的目标却又把人推到了能力边上。

老师接着往下看助手列出的几项，特意选中 *nicely factored solutions*，把它念出来。

<figure class="demo" id="d20" data-time="43:08" title="演讲摘要中的六个论据">
<img src="assets/screen/d20.webp" width="357" height="190" alt="助手列出六项，最后一项 nicely factored solutions 在屏幕上被选中。" />
<samp><strong>层次化 / 良好分解</strong>（nicely factored solutions）</samp>
</figure>

良好的分解听起来老生常谈。可刚才要让办公室那台机器同时管标签和扫描，他自己做了什么？不就是把事情拆开，让每部分有一条干净的边界？再往下，助手还提到教育机构和舍不得重写旧程序的用户可能成为保守力量。老师说放到今天看，还是能有恍然大悟的感觉。隔了这么多年，奖得得值。

### 43:55–45:18　一份会议报告，和一摞差不多有人高的程序

先把时间拨回 1968 年。软件开始在大项目里出事，NATO 就软件工程召开会议。老师请大家有兴趣去看原报告，自己把一个阅读任务开到后台，没有在这里念完那份报告。关于会议名字为什么带点挑衅、参加者是否都认同“危机”，是课件补足的背景。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">“软件工程”成为共同议题</h4><time class="recording">44:00</time></header>
<div class="slide-copy">
<h5>1968 年：一场刻意的“挑衅”</h5>
<ul>
<li><span class="aigc">1968 年 10 月，50 多位专家在德国 Garmisch 参加 NATO 软件工程会议。会议报告，Background</span></li>
<li><span class="aigc">“Software Engineering”被刻意选作带挑衅意味的名称：软件生产也应有成熟工程学科的<strong>理论基础与实践纪律</strong>。报告前言</span></li>
</ul>
<h5>连“危机”也有争议</h5>
<ul>
<li><span class="aigc">会上有人反对一概而论：排序、工资处理已有成熟办法；困难集中在规模和要求超出已有经验的系统。会议讨论，§7.1.2</span></li>
<li><span class="aigc">由此理解“危机”：过去成功的经验，未必能支撑下一种规模与野心。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么取名“软件工程”？</summary>
<p>1968 年的 NATO 软件工程会议报告 则把工程的理论基础和实践纪律带进了对软件生产的讨论。“软件工程”这个名字本身就带着挑战意味：能否像对待其他复杂工程一样，有组织、有依据地开发和维护软件，而不是只依靠少数高手的个人能力？</p>
</details>
</section>

差不多同一时期，在另一条线上，Margaret Hamilton 和她的同事也在争取把做软件当成真正的工程工作。讲课时老师说到他们提出这个概念；结合刚才会议的时间线，不能仅凭这两分钟就给某个人判定一个唯一的造词优先权。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">把软件当作工程：Apollo</h4><time class="recording">44:21</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>下列告警与恢复的细节来自课件，别和现场让助手转述的故事混作一种证据。</p>
<h5>Margaret Hamilton 与她的团队</h5>
<ul>
<li><a href="https://www.technologyreview.com/2019/08/16/579/">Margaret Hamilton</a><ul>
<li><span class="aigc">领导 MIT 仪器实验室的软件工程部门，参与 Apollo 飞行软件开发，推动软件工程观念获得承认。<a href="https://science.nasa.gov/people/margaret-hamilton/">NASA／MIT 介绍</a></span></li>
</ul>
</li>
</ul>
<h5>“能工作”还包括发生意外的时候</h5>
<ul>
<li><span class="aigc">Apollo 11 登月下降时，计算机过载，出现 1201／1202 警报。<a href="https://history.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.1201-pa.html">亲历者解释</a></span><ul>
<li><span class="aigc">软件的优先级与恢复机制，让关键的下降控制任务得以继续。</span></li>
<li><span class="aigc">MIT 团队事先充分测试过恢复能力，地面团队才有依据判断可以继续登月。</span></li>
</ul>
</li>
<li><span class="aigc">这个案例里的工程工作包括：决定必须保住什么、实现恢复机制，并验证它确实有效。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜阿波罗过载后保住了什么？</summary>
<h5>在约束下，让系统继续工作</h5>
<p>Margaret Hamilton 及其参与的阿波罗软件工作，是理解软件工程的一个具体入口。登月软件面对的要求不只是“算法算得对”，还包括有限的存储空间、严格的时间要求，以及意外发生时系统还能做什么。NASA 的 <a href="https://science.nasa.gov/people/margaret-hamilton/">Hamilton 介绍</a>记录了她在这一领域的工作。</p>
<p>阿波罗 11 号登月过程中出现了 1201、1202 程序警报。按照参与者在 <a href="https://history.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.1201-pa.html">Apollo 11 Program Alarms</a> 中的回忆，系统在资源不足后重新初始化，并恢复关键任务，使发动机控制等重要工作得以继续。这套恢复机制事先经过了大量测试，地面人员也因此能够判断可以继续任务。</p>
<p>这件事把“正确”的含义向前推进了一步。只考虑正常路径，程序可能很漂亮；把资源限制、异常情况、恢复能力和人的操作一起考虑，才是在构造一个能够交付的系统。</p>
</details>
</section>

老师打开一篇人物报道，把照片放大。1969 年，Hamilton 站在 Apollo 的程序打印稿旁边，纸堆几乎同她一样高。老师说这是应该进史册的一张照片。

<figure class="demo" id="d21" data-time="44:46" title="Hamilton 身旁那摞打印稿">
<img src="assets/screen/d21.webp" width="366" height="349" alt="课堂放大 MIT Technology Review 文章中的照片：Margaret Hamilton 站在一摞几乎与人等高的程序打印稿旁。" />
</figure>

切换时投影一度退到前面“明日学校”的图，老师说了声抱歉，又回到报道，交给助手继续读。屏幕上这篇人物文章的日期在 2019 年 8 月，跟照片的年代别混了。文章写一个早期的软件工程师怎样一遍遍查错，参与把人送上月球。光看这一摞纸，还不知道软件在出事时做了什么。

### 45:18–47:52　“绝不会发生”的事发生了，哪件工作不能停？

今天的学生一开始学编程，读到 SICP 一类的材料，就有人提醒写断言、写规格、做防御性编程。老师请大家试试站回那个年代：有件事，设计时所有人都说绝对不会发生。真拿软件去做一件不能失败的事时，能不能只靠这句话？

让助手说说那个软件本身的故事。老师一边等一边说，手边这个 DeepSeek Flash 会不会上网找，有没有这么多背景知识，他也不确定。终端先给出制导计算机的名字，再冒出一句很合他心意的话：以为不可能发生的，偏偏可能发生。

<figure class="demo" id="d22" data-time="46:50" title="从人物报道再追问软件本身">
<img src="assets/screen/d22.webp" width="360" height="187" alt="会话里老师追问软件的故事，助手给出 Apollo Guidance Computer，随后概括设计态度。" />
<samp>讲一讲那个软件的故事<br/>阿波罗制导计算机（<strong>AGC, Apollo Guidance Computer</strong>）<br/>“the never-going-to-happen can happen”</samp>
</figure>

他觉得这样读原来的故事，比从已经转过三四手的教材里背条目好懂得多。硬件就一定可靠？程序里一项任务崩溃，整个系统是不是也非得跟着停？如果不允许，得预先留什么退路？他切回 Apollo 那页，指着“能工作还包括发生意外的时候”。

Apollo 11 下降时响起警报，计算机过载，靠优先级和恢复机制，关键的下降控制工作还能继续。具体警报码 1201、1202 和事先做过的恢复试验在课件及它所指的亲历者说明里。这里的要点不是出错后所有事情照旧做，而是知道**资源不够时先保什么**。当时连一套成熟的教材都没有可照抄，仍可以从这个问题往回设计。老师把这叫从第一性原理出发。

### 47:52–50:01　在线判题悄悄替你担保了几件事

到这个时候，把软件在成本、时间和团队等约束下交出去，已经是一项独立的大挑战。老师给“能工作”又添了两层意思：要能维护，时间过去、需求变了，它还得活得下去。

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">软件工程的诞生</h4><time class="recording">48:00</time></header>
<div class="slide-copy">
<h5>在成本、时间等约束下交付软件</h5>
<ul>
<li>
<p>在成本、时间等约束下，把人的意图变成可工作的软件系统。</p>
<ul>
<li>从大到团队组织管理，小到代码风格都会覆盖的学科</li>
</ul>
</li>
</ul>
<h5>IEEE：把工程应用于软件</h5>
<blockquote>
<p>IEEE: (1) The application of a systematic, disciplined, quantifiable approach to the development, operation, and maintenance of software; that is, the application of engineering to software. (2) The study of approaches as in (1).</p>
</blockquote>
<ul>
<li><span class="aigc">系统化、有纪律、可量化；覆盖开发、运行与维护。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜交付还受哪些条件约束？</summary>
<p>因此，软件工程研究的是：<strong>在成本、时间等约束下，怎样把人的意图变成可以工作、可以运行和维护的软件系统。</strong> 它覆盖团队组织、需求沟通、设计、测试，也覆盖代码风格等看似细小的约定。IEEE 定义中强调的系统化、纪律性和可量化，正是希望把这些工作变成能够组织、检查和改进的过程。</p>
</details>
</section>

再拿在线判题作对照。你拿到一道题，默认题面是对的，默认存在可以通过的解。做得越多，这两个假设越容易被练成习惯。放回开放的世界呢？题面可能本来就有错，条件中途会改，最后甚至变成另一道题。要设计的东西还得接得住这样的变化。

这不是说算法题白做。老师肯定它训练逻辑、算法和多步推理的作用，刚才理解这些关系也用得上。只是不可连那两个没写在纸上的保证一起带走。

他转向 IEEE 的定义，挑出系统化、有纪律、可量化几个词，特意把开发之外的运行和维护也念到。假如每个项目都非得碰上一位特别出色的带头人，换个人就完了，这个行业怎么继续？能不能把昂贵失败换来的经验沉淀成别人也能用的检查表，一项一项对过去？全打了勾并不保证成功，但本来反复犯的一批错，可以少犯一些。老师提到耗资巨大的项目，甚至一枚火箭出事，教训的价格不止一份程序。

### 50:01–51:12　空仓库、两台设备、两个窗口

假定还没有大语言模型，今天刚接下一个开发任务。最后动手写代码的是程序员，负责人可不可以马上把人都叫过来开写？老师说不行。各人看见的部分不同，怎么拆，谁做哪块，大家之间要约定什么，总得先有人做决定。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">软件工程的智慧</h4><time class="recording">50:01</time></header>
<div class="slide-copy">
<h5>回到 Pre-LLM 时代</h5>
<ul>
<li>接到开发任务，肯定不能立即安排码农干活——虽然最终产物是他们生产的</li>
<li>如何减少 <strong>intent-spec-impl gap</strong> 带来的影响？</li>
</ul>
<figure class="art" id="p16-art" title="“好用”的会议室预约系统"><img alt="左边只提了一个要求，中间三人分别理解为先到先得、管理员审批、付费优先。右边同一场预约同时显示预约成功、待审批和请先付款。" height="720" src="assets/slides/p16.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜为什么不能把任务直接分给程序员？</summary>
<p>在大语言模型出现以前，补齐这些细节需要昂贵的人力。接到任务就立即安排所有程序员写代码，往往会让不同的人沿着不同的理解前进。等代码拼在一起，大家才发现“同一个需求”在每个人脑海里根本不是同一件事。这正是软件工程要面对的问题。</p>
</details>
</section>

回到办公室那个例子。两台设备**已经同时接在他的电脑上**。他起两个 agent，开两个窗口，一个去弄打印机，另一个去弄扫描仪。看着像是软件自己长出来了，其实在开第二个窗口以前，他就替系统做了一次任务划分。

如果从空仓库出发，今天还能说“先把这一句话交给它，做个 MVP”。把时钟拨到 1970 年，没有这样的模型，也还没有今天这个叫法，当时的人拿什么回答同一道题？

## 把瀑布图下面的第一句话也读完

### 51:12–52:52　先搜一下“瀑布模型”，认认这张楼梯图

1970 年，软件工程刚成了大家讨论的事。项目大起来，怎样按时做完、别超预算？老师选了 Winston W. Royce 的 *Managing the Development of Large Software Systems*。注意题目说的是管理大型软件系统的开发，并没有说在推销一种叫瀑布的模型。

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">Royce 与瀑布模型</h4><time class="recording">51:12</time></header>
<div class="slide-copy">
<h5>如何按时、不超预算地交付大型软件？</h5>
<ul>
<li>
<p>Winston Royce: <a href="https://dl.acm.org/doi/10.5555/41765.41801">Managing the development of large software systems</a></p>
<ul>
<li>这篇论文画出了后来被称为“瀑布模型”的经典阶段图</li>
<li><span class="aigc">1970 年的背景：航天器任务规划、指令与飞行后分析，时间和存储都有硬约束。</span></li>
<li><span class="aigc">原文在这张图之后就指出：这样的实施方式风险很高，容易失败。</span></li>
</ul>
</li>
</ul>
<h5>“瀑布假设”</h5>
<ul>
<li>希望迭代只发生在<strong>相邻阶段</strong>之间</li>
<li>实际测试中暴露的问题，却会一路回溯到<strong>设计与需求</strong></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜返工真的只走一步吗？</summary>
<h5>Royce 真正在担心什么</h5>
<p>Winston Royce 在 1970 年发表了 <a href="https://dl.acm.org/doi/10.5555/41765.41801">Managing the Development of Large Software Systems</a>。他讨论的背景包括航天器任务规划、指令和任务后的数据分析，核心问题很直接：怎样按时、不超预算地交付大型软件？</p>
<p>这篇文章画出了后来与“瀑布模型”联系在一起的阶段图：先分析需求，再设计、编码、测试，最后投入运行。但只记住这张图，很容易读反文章的意思。Royce 随后就指出，照这样简单地推进风险很大，会招致失败。</p>
<p>这种流程隐藏了一个乐观假设：即使需要返工，也主要发生在相邻阶段之间。编码时发现局部设计不好，就修改一下设计；测试时发现代码错误，就回去修代码。只要回退范围不大，进度似乎仍然可控。</p>
</details>
</section>

他没急着打开论文，先问学过软件工程的同学见没见过一张图。打开浏览器，搜“瀑布模型”，决定不细读百科词条，去图册里找，把页面放大一些。两幅图的方框都从左上往右下排成台阶，其中一幅旁边还拖了长长的回线。

<figure class="demo" id="d23" data-time="52:41" title="先看百科词条里的两种阶梯图">
<img src="assets/screen/d23.webp" width="493" height="228" alt="瀑布模型词条图册里的两幅图都是由左上排向右下的台阶，右图还有长回线。" />
</figure>

只要上过一点计算机、软件相关的课，多半认得。可这幅反复在教材里出现的图，究竟从哪儿来的？老师说，就沿着这个问题找到 Royce。接下来要看的是图被放在了怎样一段论证里。

### 52:52–54:06　同一篇论文，为什么一个窗口能看图，另一个满是字符？

他回忆前一天备课。找到文章链接以后，只交代平时用的 agent 把这篇 paper 收进资料库。现在打开的是已经做好的文字整理版。他想了想，以前也许展示过这套东西，又不确定是不是在这门课上，于是从实际文件看起。

原稿按页分开，每页的正文还在，图也直接装进 Markdown。普通编辑器里会看到页界、图像摘要，后面连着很长的字符。那一长串可以是图像本身，**图像摘要则是整理过程另加的文字**，不能把它当成 Royce 的原句。

<figure class="demo" id="d24" data-time="53:30" title="同一个文件，右边为什么是一长串字符？">
<img src="assets/screen/d24.webp" width="359" height="190" alt="阅读文件中有 Figure summary 和 Page 3 分隔符，图用内嵌 WebP 数据表示。" />
<samp><strong>Figure summary</strong> …<br/>Page 3<br/>Image #1: Staircase diagram of software development phases …</samp>
</figure>

他还有一套在命令行读它的工具，能抽文字、取图，也有个像 `less` 一样可以往下翻的阅读器。窗口太宽，先调一下。工具也是他用口述要求让 AI 帮忙写出来的。换一种打开方式，同一个文件里的图这才重新变成图。

<figure class="demo" id="d25" data-time="53:51" title="Royce 图 1：小程序只有两步">
<img src="assets/screen/d25.webp" width="348" height="142" alt="课件附件在终端阅读器中显示 Figure 1，箭头从 Analysis 指向 Coding。" />
<samp><strong>ANALYSIS → CODING</strong></samp>
</figure>

图 1 很短：分析，然后编码。再向下滚，图 2 加上系统需求、软件需求、程序设计、测试、运行，熟悉的楼梯就出现了。老师说，瀑布图的出处找到了。

<figure class="demo" id="d26" data-time="54:01" title="Royce 图 2：请把图下的第一句也读完">
<img src="assets/screen/d26.webp" width="362" height="305" alt="七级阶梯从系统需求走到运行；图注下面紧接着写明这种实施方式的风险。" />
<samp>SYSTEM REQUIREMENTS → SOFTWARE REQUIREMENTS → ANALYSIS → PROGRAM DESIGN → CODING → TESTING → OPERATIONS<br/>… the implementation described above is <strong>risky and invites failure</strong>.</samp>
</figure>

### 54:06–55:31　一边看原图，一边看助手究竟读进了什么

最有意思的倒是图下那句话。我们平常说学软件工程就学瀑布，老师却说这篇文章恰恰在批评这样做。把话说全一点：作者认可分出这些阶段的想法，紧接着说按上面那种办法实施风险很高，很容易失败。**保留阶段名**和**赞成把阶段一次走到底**，不是一件事。

讲到隔了好几次转述容易把原意丢掉，老师又想试一件事：让右边的助手也用自己那套读论文的工具读这篇文章。左边已经能看图，右边却先碰上了环境问题。虚拟环境里的 Python 指到了一个不存在的解释器。

<figure class="demo" id="d27" data-time="54:57" title="阅读器在运行，助手却找不到解释器">
<img src="assets/screen/d27.webp" width="358" height="185" alt="右侧工具输出显示虚拟环境里的 Python 指向 Homebrew 路径，调用时文件不存在。" />
<samp>python3.14 → /opt/homebrew/opt/python@3.14/bin/python3.14<br/><strong>No such file or directory</strong></samp>
</figure>

他说需要一点时间，没关系，人这边接着往下读。左边依次念系统需求、软件需求、分析、设计、编码、测试、上线运行；右边尝试抽文字，报找不到 `html5lib`，数出来是零行、零字节。

<figure class="demo" id="d28" data-time="55:13" title="第一次抽取文本是空的">
<img src="assets/screen/d28.webp" width="354" height="121" alt="解析器提示找不到 html5lib，目标文本的行数与字节数都是零。" />
<samp>bs4.exceptions.FeatureNotFound … <strong>html5lib</strong><br/>0 0 /tmp/royce.txt</samp>
</figure>

再往后文字终于能取到了，换到图又卡住，缺的是 `magick`。

<figure class="demo" id="d29" data-time="55:21" title="文字出来了，读图还报错">
<img src="assets/screen/d29.webp" width="357" height="124" alt="助手调用读图程序，结果提示找不到 magick。" />
<samp>error: [Errno 2] No such file or directory: <strong>'magick'</strong></samp>
</figure>

几秒以后回复开头写着“读完了”。往下看，助手自己也交代这次跑通的是 `read-md`，`read-img` 还缺东西，没有修。

<figure class="demo" id="d30" data-time="55:26" title="“读完了”后面还有一条限制">
<img src="assets/screen/d30.webp" width="357" height="119" alt="模型回复第一行是读完了，下一段说 read-md 可以运行，read-img 仍缺 magick，没修。" />
<samp>读完了 …<br/>用它跑通了 read-md（<strong>read-img 还缺 magick，未修</strong>）。</samp>
</figure>

因此接下来有两条不同的阅读路径：人能在左窗直接看原图，右窗能利用文字和文件里已有的图像说明。不能从一段流畅的回答倒推，认为右窗这次也已经逐图读通了。老师没有停课把这个工具修好。

### 55:31–57:42　为什么要等到测试，才算头一次碰到真实的系统？

助手把它说成瀑布图的原始出处，也是遭到严重误读的一篇。老师猜也许早期就有一两篇转述没讲全。他顺着助手给出的现代说法重读最前面的图：程序小到由做分析的那个人自己写、自己用，分析和编码两步也就够了。像同学们过一道在线判题，今天的经验完全能对上。

可把同样的想法摊大，补足七个台阶，为什么反而容易失败？他抓住原文的一处观察：在那种组织方式里，测试是整条链上头一次让许多东西**实际发生**的地方。在此之前有需求、有报告、有设计，程序还没有真正作为系统跑起来。写在纸上的执行时间、存储用量、输入输出负担，跟在设备上亲自碰一次是两件事。

他换了一个大家都有切身感受的问题。让你写实验文档，你敢不敢担保它是对的？认真一点的同学也许能担保自己尽过力。可文档交上去，后来代码改了，设计也改了，文档没跟着改，往往就放在那儿。它没有被后面一件非做不可的事紧紧约束住。

写代码的时候也许隐隐觉得不对，等到测试，行为终于摆到眼前；从意图到规约再到实现，前面任何一次传递要是已经走样，问题会冒在最后。那要回到哪里去修呢？老师记得文章里还有张图，往后翻着找。

### 57:42–59:16　图 3 只退一级，图 4 一口气退到需求

先看第一张带回线的。你做下一步，发现前一步有问题，退回去修；如果每次迭代都只发生在紧邻的两个框之间，事情还算好办。

<figure class="demo" id="d31" data-time="57:51" title="Royce 图 3：只往回走一级">
<img src="assets/screen/d31.webp" width="362" height="181" alt="相邻方框间都有返回箭头，设想问题只需回上一步修正。" />
</figure>

再看下一张。右下角同样写着 Testing，却有两条线拐了大弯。一条回 Program Design，另一条一直回到 Software Requirements。已经跑起来才知道，照约定做根本达不到约束。要是设计、甚至原先承诺的事情得一起改，后面做过的工作还剩多少算数？超支和拖期就有了很具体的来处。

<figure class="demo" id="d32" data-time="57:56" title="Royce 图 4：测试可以推翻需求">
<img src="assets/screen/d32.webp" width="362" height="186" alt="主阶梯没变，Testing 另有两条长回路回到 Program Design 和 Software Requirements。" />
<samp><strong>TESTING</strong> → PROGRAM DESIGN<br/><strong>TESTING</strong> → SOFTWARE REQUIREMENTS</samp>
</figure>

老师说，自己做过软件，再读原图，会觉得很顺。既然风险攒到测试时才爆出来，许多补救措施其实都在回答同一个问题：**有没有办法把发现它的时刻提前？** 他接连翻找设计先行、文档，停在一个很有名的提法上，Do It Twice。

<figure class="demo" id="d33" data-time="58:35" title="Royce 图 7：交付前先试做一次">
<img src="assets/screen/d33.webp" width="360" height="215" alt="左边有一个较小的开发循环，停在 Usage；从这里伸出的长箭头连向正式项目的不同阶段。" />
<samp>PRELIMINARY PROGRAM DESIGN　／　USAGE</samp>
</figure>

左边还有一条小得多的开发路径，走到使用，再把学到的东西送回正式系统的不同环节。老师叫它先做一个 pilot，哪怕并不完整，也得能体现系统中值得试的功能。小的一遍可能失败，代价却小得多，来得及影响真正的设计。他问，站在今天看，这像不像我们刚才说的 MVP？这是他拿现在的概念帮助理解，不是说论文当年已经提出了这个产品术语。

论文最后还有一张总图。他往后找，认出这才是作者想交代的一整套开发办法。把它同一开始搜出来的单向阶梯比一比。

<figure class="demo" id="d34" data-time="59:15" title="Royce 图 10：全文最后的总图">
<img src="assets/screen/d34.webp" width="362" height="233" alt="最终总图里能看见试做、回线和一系列评审节点，不只是单向楼梯。" />
<samp>Figure 10. <strong>Summary</strong></samp>
</figure>

### 59:16–1:00:20　今天是 AI 写代码，还会经过这些决定吗？

当时讨论的是航天器任务规划一类项目，机器、运行环境、约束同今天的日常开发很不一样。老师重述了一遍这篇文章怎样讲故事：先把那种后来被叫作“瀑布”的直观过程画出来，再追着它会怎样失败往下分析。若只带走开头那张图，就漏了后面费力要解决的事。

现在用自然语言指挥模型写代码，也常常从一个空项目开始。用哪种版本管理工具都一样，总要先知道打算做什么，大体上怎么组织，再把它做出来。写代码的是工程师还是 AI，不改变某些决定必须有依据这件事。

所以他觉得今天的人反而有一种读老文章的便利：一手文字在，自己的新经验也在，助手还可以帮忙把两个年代的说法接起来。回到原先他们卡住的地方试一次，比凭印象判断当年的方法过不过时有用。

### 1:00:20–1:02:57　教材为什么只有两页，反倒读两遍也不懂？

老师说，书里浓缩成两页的瀑布模型，有人读两遍还摸不着头脑；看完原文里那几条折回去的线，马上明白了。过去为什么一定要有人替你压成那两页？

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">AI 时代的一手信息</h4><time class="recording">1:00:20</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>royce.md 是官网课件内嵌的论文阅读文件，含原文、原图及图像说明。这里保留文件名，节选上面的现场对读，不再分发附件。</p>
<h5>我的 AI 阅读助手：<code>royce.md</code></h5>
<ul>
<li>每个人都可以阅读<strong>一手信息</strong>，直接代入历史背景</li>
<li>理解产生的原因，复原学科逻辑</li>
</ul>
<h5>谁来决定知识怎样压缩？</h5>
<ul>
<li>过去：查证知识网络非常费时，需要教科书“<strong>有损压缩</strong>”</li>
<li>现在：自己建立无损知识网络，<strong>按需压缩</strong></li>
<li>
<p>你说 <a href="https://www.proj101.cn/">101 计划</a>是不是 💊</p>
</li>
<li>
<p><span class="aigc">例如：只留下那张瀑布图，就丢掉了作者接下来要解决的返工问题。</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜读原文能找回哪些被压掉的东西？</summary>
<p>这也解释了为什么值得重新阅读经典。过去，查找原始论文、恢复历史背景、沿着引用继续查证，成本很高，教材承担了知识的“有损压缩”。压缩当然有用，但如果只留下了 Royce 的阶段图，丢掉紧随其后的批评，得到的知识就可能与原文相反。</p>
<p>AI 降低了查找、翻译和串联一手材料的成本，让我们更容易建立自己的知识网络，再根据问题按需压缩。课堂阅读 Royce 的尝试就在做这件事。经典即使有一部分已经过时，也常常保留着发明者第一次面对问题时的观察。把背景恢复出来，我们才能区分：哪些做法依赖当年的工具条件，哪些洞见至今仍然成立。</p>
</details>
</section>

想查一个知识点连出去的整张网，要跑图书馆，一份材料翻到下一份材料。图书馆当然有索引，可要精确地找到你卡住的那一处，太费时间。很难让每个人都靠一手资料自学，于是教科书得做“有损压缩”。好教材和他笑称“防自学”的教材，区别在哪儿？看过原始材料的人还得能站到学生那边，知道他会在哪儿不明白。东西压短了，偏偏把他缺的那一步留了下来，才算压得好。

问题是，同一堂课给所有人压同样一次，每个人丢掉的可能恰好是不同的部分。一对一可以专门为一个人重排。现在老师更想做的是把知识拆成一个个当时的发现，点和点之间的关系、各自的原文都留着。需要什么，就围着自己的问题重新压一次。

他打开“101 计划”的页面，屏幕按课程列了教材、主编、出版社。老师说，自己认识的许多前辈、老师也在其中。

<figure class="demo" id="d35" data-time="1:02:23" title="101 计划页面上的课程与教材">
<img src="assets/screen/d35.webp" width="487" height="235" alt="网页按课程分组列出教材、主编和出版社，老师用它讨论由谁来压缩知识。" />
</figure>

他先肯定这件事：在查证极费时间的时候，真正的专家来做高质量的压缩，当然有价值。翻回前几张课件，他担心的是，若一个人已经可以拿着原文随时追问，即使投了很多钱建设的整套课程，某些工作也可能被很便宜的模型替代。投影上的玩笑和口头上对将来的判断，都不等于这个计划已经停止或被证明没用。

### 1:02:57–1:04:40　瀑布这么容易误读，究竟是哪一步传走样了？

现成就有个问题。老师把它交给刚才的助手：在软件工程里，瀑布模型到底为什么、又是怎样被误读的？上面那句“可能早先漏讲了”能不能往下查？

<figure class="demo" id="d36" data-time="1:03:28" title="有了原图，再追问误读从何而来">
<img src="assets/screen/d36.webp" width="359" height="68" alt="会话末尾的输入要求解释为什么瀑布模型在软件工程中被误读。" />
<samp>你能解释一下，这个瀑布模型在软件工程里到底是为什么、<strong>怎么误读了</strong>？</samp>
</figure>

他设想要是一直追，可以让它再找原文，沿不同年份、不同教材一站站走，也许能把这个说法怎样传到你手里的书还原出来。注意，下面实际等到的是一组解释，**不是已经做完的传播史考证**。

<figure class="demo" id="d37" data-time="1:03:55" title="助手给出的传播解释">
<img src="assets/screen/d37.webp" width="360" height="152" alt="回答把“教学价值”和“完美的稻草人”列为解释，并提醒相邻迭代原本有文本依据。" />
<samp>为什么这个误读流传这么久<br/>教学价值　／　完美的稻草人　／　<strong>它并不纯属虚构</strong></samp>
</figure>

一条是教学上太方便。那几级台阶好画、好背、好出题，第一次介绍流程时放上去多合适。另一条更有意思：每个新方法讲自己的优点，都需要一个好用的反面角色，瀑布恰好很称职。老师读到这里笑了，觉得说得挺像那么回事；如果不信，可以接着追问，或者换个能更好地找原文的工具核对。

他也注意到回答并没有说整个故事都是捏造：那些阶段、希望相邻反馈能解决问题，原文确实有。错在把作者接着要批评的实施办法当成最后的主张。拿老师今天的话来重说，1970 年人家就已经在提醒“别这样一路瀑布下去，先做一次试试”了。

## 把旧图换一种读法：一处改动，多少工作得跟着改？

### 1:04:40–1:06:29　用 TDD 看 Royce，再用 Royce 解释 TDD

回到投影，老师说既然已经一起读过原文，后面几页 AI 帮忙整理的概括就不必再逐字讲了。他指向测试时才第一次真正经历系统行为的观察，接着翻到 Do It Twice。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">Testing：第一次“被经历”</h4><time class="recording">1:04:41</time></header>
<div class="slide-copy">
<h5>全文最锋利的观察</h5>
<ul>
<li>Testing 是 <strong>timing / storage / I/O</strong> 第一次“被经历”，而非“被分析”的地方</li>
<li>Royce 的观察：这些系统行为难以在实际运行前精确分析</li>
<li>如果实际运行不满足约束，局部修补代码往往不够</li>
</ul>
<h5>代价沿着依赖一路向上</h5>
<blockquote>
<p>不满足约束 → 大改设计 → 推翻需求基线 → 一切重来</p>
</blockquote>
<ul>
<li>成本、进度可能翻倍</li>
<li><span class="aigc">例如：正确算出结果，却赶不上控制周期；算法正确，也无法挽救系统设计。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么不能只删几条指令？</summary>
<p>问题是，实际测试可能暴露的根本不是一个局部编码错误。Royce 最锋利的观察是：运行时间、存储占用和输入输出等约束，常常到了测试阶段才第一次真正被“经历”，此前只是被“分析”。对复杂系统而言，分析并不总能准确预测运行时会发生什么。</p>
<p>例如，一个控制算法在数学上完全正确，却无法在规定的控制周期内完成。此时删掉几条指令可能毫无帮助，需要更换算法、重新划分任务，甚至重新协商系统原本承诺的功能。问题就从测试一路回到了设计和需求。此前围绕旧假设完成的大量工作，都可能需要重做。</p>
</details>
</section>

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">Do It Twice</h4><time class="recording">1:05:00</time></header>
<div class="slide-copy">
<h5>用今天的 MVP 理解 Royce 的 Pilot Model</h5>
<ul>
<li>Minimum Viable Product：先做一遍，从中学习，再完善产品</li>
<li>Royce 的 <strong>do it twice</strong>：先用 pilot model 经历关键问题</li>
<li><span class="aigc">Pilot 重点验证技术与运行风险；<a href="https://www.startuplessonslearned.com/2010/09/good-enough-never-is-or-is-it.html">MVP</a> 更关注用最小投入验证用户与业务假设。</span></li>
</ul>
<h5>用敏捷开发理解“反复做 Pilot”</h5>
<ul>
<li>不必把 pilot 单独隔成一个大阶段，而是把试做、反馈、修正反复快速做</li>
<li><span class="aigc">共同点：让关键假设尽早遇到证据；<a href="https://agilemanifesto.org/principles">敏捷原则</a>将频繁交付、合作与调整变成持续过程。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜试做、MVP 和敏捷各问什么？</summary>
<p>Royce 的建议之一是“do it twice”：在正式交付之前，先用一个 pilot model，也就是试验性系统，尽早接触那些最危险的不确定性。第一次实现的价值，在于让实际运行给设计提供反馈。</p>
<p>用今天的语言看，这与 MVP 有共同之处：先花有限的代价获得证据，再决定后续投入。但两者的关注点并不完全相同。MVP 常用来检验用户需求和产品假设，Royce 的 pilot 尤其关心大型系统的技术和运行风险。敏捷开发则把短周期的实现、反馈和调整反复进行，让这种学习不只发生在一个单独的预演阶段。</p>
</details>
</section>

除了拿试做来理解今天的 MVP，还能换个角度吗？他往终端里写下一个双向的问题。第一句，用 Test-Driven Development，也就是测试驱动开发，怎样读这篇工作？第二句掉转头来，拿这篇工作又怎样解释 TDD？他笑称看看这个“700B 的小模型”怎么回答。

<figure class="demo" id="d38" data-time="1:05:39" title="把 TDD 和 Royce 放到同一个问题里">
<img src="assets/screen/d38.webp" width="363" height="112" alt="老师既要用 TDD 看论文，也要反过来用这篇文章解释 TDD。" />
<samp>那如果我们用 TDD 去理解这个工作，<strong>如何用这个工作来解释 TDD</strong>？</samp>
</figure>

等回答时他先拿同学都会碰到的事打比方。做一道算法题，脑子一热觉得有办法了，冲下去写。样例过不了，顺着它手算一遍，才发现根本不是哪一行敲错，是整套算法就不行。如果开始前先走一遍这个样例呢？这里也有个小小的瀑布，越晚发现上面那一步错了，后面白做的就越多。

<figure class="demo" id="d39" data-time="1:06:10" title="助手尝试逐条映射">
<img src="assets/screen/d39.webp" width="357" height="217" alt="模型把设计先行对到 Red，把文档对到可执行测试即规格。" />
<samp>Royce　／　TDD 里的对应物<br/>设计先行　→　<strong>Red 阶段</strong><br/>文档　→　<strong>可执行测试即规格</strong></samp>
</figure>

助手试着把设计先行、文档等逐条放到 TDD 的语言里。老师抓住的做法是：不妨先把测试用例定下来，给什么输入，该走过什么过程，期待什么输出。代码还没写，已经被迫对期待的行为做了一次决定。这里是在找两种实践共同解决的麻烦，不是说 Royce 发明了 TDD。

### 1:06:29–1:08:24　把“做两遍”讲成“做无数遍”

老师为什么喜欢翻图灵奖得主那些老工作？往往是大家还不知道该往哪里走的时候，有人把最根本的几件事挑出来，说清为什么该这样做。Royce 这篇也是一例。他来回翻过几张投影，又特意退回题名页，纠正自己的简称：嘴里一直开玩笑叫“瀑布模型那篇”，人家的题名明明是管理大型软件系统的开发。

当然，读奠基文章也可能发现，起初某一处想错了，后面几代人跟着拐了弯。他顺口提到直流电与交流电、爱迪生与特斯拉，把换一条技术路线会怎样留作想象，然后又翻回 Do It Twice。

用敏捷开发的眼光看，pilot 不必是孤零零、从头到尾做完的一条小流水线。与其做两遍，倒不如说做上无数遍。第一版哪怕只打个 Hello World，或者每个模块各自报一下名字，能串起来，有些项目里这就已经是个有用的产品雏形。因为你原先不确定的也许正是：**这几块接得上吗？**

接得上，再沿着它把软件一点点往前推。用课件上的话说，让关键假设尽早遇到证据。新方法可以不断地变，这个要求从当年一直留了下来。

### 1:08:24–1:09:17　如果 AI 连判断力也学会，人还要不要读这些？

说到这里，老师把开课时的焦虑又捡了回来。读论文能增长人的品味，难道 AI 就不能从中学到品味？一边盼着它替我们做事，一边人还有点“傲慢”，想弄明白它究竟做了什么，想有能力判断对不对。

他把设想推到极端：真有那么一天，所有东西它都远胜人类，只有人错、它永远不错，也许人就放弃理解了。但那是假设。至少以课堂当天的处境，能力门槛还在上升，能驾驭它、理解它的人仍有优势。那就试一次，不要只听助手把名词互相配对，自己给这篇论文一个解释。

### 1:09:17–1:11:39　把人也暂时当作程序，试着画依赖

老师的读法来自计算机科学。他回到开发流程，往助手里提出一个说法：把 Royce 的模型理解成数据依赖，再加上“修改是有代价的”，行不行？先别等它批改，老师自己沿这条路讲。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">瀑布模型就是 Data Dependency Graph</h4><time class="recording">1:10:03</time></header>
<div class="slide-copy">
<h5>需求分析 → 系统设计 → 系统实现 → 测试验证 → 交付维护</h5>
<ul>
<li>不做需求（intent / spec），设计就会漂移</li>
<li>设计（spec）错了，实现就会漂移</li>
<li>没有实现（impl），谁会想去测试？</li>
<li>当然，交付之后还得有人擦屁股</li>
</ul>
<h5>TDD：拿 Testcase 当需求与设计</h5>
<ul>
<li>后来大家才反应过来：可以先写 testcase</li>
<li><span class="aigc">写下预期行为只需要需求；验证实现是否满足预期，才需要实现。</span></li>
<li><span class="aigc"><strong>产物之间有依赖，不等于所有阶段只能完整地做一遍。</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜先写测试，先有的究竟是什么？</summary>
<h5>把开发流程看成数据依赖</h5>
<p>课堂给出了另一种理解阶段图的方法：把它看成一张数据依赖图。</p>
<p>设计需要消费需求中的信息，否则设计会沿着自己的想象漂移；实现依赖设计和规约，否则不同模块可能各说各话；运行测试需要实际实现，判断结果是否正确又需要需求或规约提供依据；交付后的使用和维护，则不断产生新的事实，推动下一轮变化。</p>
<p>这些依赖真实存在，但它们并没有规定所有需求必须一次写完，所有设计必须一次完成，也没有规定每个阶段只能经过一次。我们完全可以只选一小部分需求，完成对应的设计、实现和验证，再根据反馈扩展。</p>
<p>测试驱动开发，也就是 TDD，进一步提醒我们分清两种工作：写出期望行为，与执行程序检查行为。前者可以发生在实现之前，后者需要实现。先写一个测试用例，往往就是在澄清需求：空输入该返回什么，余额不足时该发生什么，同一个请求重复提交算几次？</p>
</details>
</section>

需求分析、系统设计、实现、测试验证，再到交付维护。把每道工序想成一段程序，即使做这件事的是人，也暂且这样想。人拿到一些东西，想一阵，又产出另一些东西。他还岔开说，自己想问题时即使不说出声，心里也常用语言组织“这样做会怎么样，换一种又如何”。这让他觉得模型的多步推理机制很有意思。

把程序和它消费、产出的东西都摆出来，在这一轮里画出谁用到了谁，就得到一张数据依赖图。他在黑板上展开几个点，称之为有向无环图。需求不是一个点，有的互相关联，有的彼此独立；一项设计用到其中几个点，另一项设计又依赖第一项。这样的关系会传下去。

一路做到底，末端一测，错了。沿着依赖追到上面，如果发现不只是最后一小段代码，而是**几个设计决定本身就错了**，所有靠它们做出来的东西都要重新检查，甚至重做。为什么改动会贵？图里已经有了答案。回头改一次会产生新版本；这里的无环说的是一轮产物间的依赖，不是说整个开发从不回头。

### 1:11:39–1:13:42　不要先做完整的一层，先走通最要紧的一条路

为什么他这么在意每个人能有自己的读法？经历不同，拿来解释世界的东西也不同。他举自己做操作系统的经历为例，很自然就拿计算机科学里的依赖解释这篇论文。屏幕上这时能看到他先前提的问题。先有老师的说法，才有下面那段回答。

<figure class="demo" id="d40" data-time="1:11:46" title="老师另提一个解释：依赖与代价">
<img src="assets/screen/d40.webp" width="362" height="135" alt="主张先来自老师的问题。下方助手先同意，接着表示有三个地方要修补。" />
<samp>我把 royce 的模型，理解成一种 <strong>data dependency</strong>，然后修改是有代价的，这样可以吗？</samp>
</figure>

助手同意这个方向，同时说还有三处得补。老师认为用依赖解释得通，说到后来软件工程用形式化方式处理这些关系。屏幕上还值得分清两句**助手的补充**：仅从图里推不出全部外部判据，改动的成本也会受设计影响。于是“程序合不合规约”和“规约是否就是人要的”不能只查同一批依赖。

<figure class="demo" id="d41" data-time="1:12:17" title="模型提醒，流程内部推不出外部标准">
<img src="assets/screen/d41.webp" width="360" height="184" alt="回答把纯依赖图不包含的判断依据称为外部 oracle，区分验证实现和确认规格。" />
<samp>补丁 2：存在图中无法推出的<strong>外部 oracle</strong>。<br/>补丁 3：代价函数是被设计出来的。</samp>
</figure>

既然改了上游，已经堆起来的下游就跟着遭殃，能不能先把这一大坨依赖切小？老师借了两个遍历顺序。以前像宽度优先，第一层全做完，再做整个第二层，继而第三层。换个思路，先顺着优先级最高的那条路下到底，把一个最小版本从要求做到能试，再向旁边扩。

<figure class="demo" id="d42" data-time="1:13:00" title="板书：测试端的叉会牵动哪些点？">
<img src="assets/screen/d42.webp" width="191" height="137" alt="右下角的测试端打了叉。沿斜线往左上回查，会遇到不止一层被圈在一起、彼此关联的点。" />
</figure>

图上右下角还留着测试端那个叉。要是上游错了，早点碰到这个叉，牵连的工作就少些。老师连着反问，这不就是 MVP、就是敏捷吗？这里借用 BFS、DFS 的形象，说明的是何时得到反馈，并不要求项目真的去跑某一个图算法。

### 1:13:42–1:15:06　瀑布图里也有说对了的地方

按老师刚刚画的，早期需求阶段，是要把 intent 尽量弄明白；到了设计，要把 spec 大致定下来。他又补了一句，实际并不切得这么整齐，有些规约在提需求时就已经开始形成。再到编码、测试，手里才有了具体实现。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">用 Data Dependency 理解开发过程</h4><time class="recording">1:13:42</time></header>
<div class="slide-copy">
<h5>MVP 与敏捷：让反馈更早回来</h5>
<figure class="art" id="p22-art" title="瀑布、试做和敏捷的反馈距离"><img alt="图中实线标产物依赖，虚线标反馈。第一行到测试才回到设计和需求；第二行先实现高风险假设；第三行把需求、实现、验证分在多轮小迭代中。" height="720" src="assets/slides/p22.webp" width="1280"/></figure>
<ul>
<li><span class="aigc">比较的不只是阶段顺序，还有：<strong>多晚才得到反馈，得到反馈时已经做了多少依赖它的工作。</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜反馈到来之前已经押上多少工作？</summary>
<p>于是，比较开发方法时，一个有用的问题是：<strong>关键反馈会在什么时候到来，在它到来之前，有多少工作已经建立在未经检验的假设上？</strong> 原型、MVP 和短周期迭代，都可以从这个角度理解。它们帮助我们调整工作的顺序，控制错误假设影响的范围。</p>
</details>
</section>

前一层的一个意图要拆成好几个决定，每个决定又牵出后续工作。每一次传递都有走样的可能。这就是为什么他能从一幅老的阶段图里，看出今天试做、敏捷、先写测试的理由。流程不必整批只走一次；哪些决定依赖哪些，不能随意抹掉。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">阅读“开天辟地”的经典</h4><time class="recording">1:14:41</time></header>
<div class="slide-copy">
<h5>即便今天已经过时，通常仍然信息量巨大</h5>
<ul>
<li><span class="aigc">经典记录了一个领域最初遇到的问题，以及怎样找到出路。</span></li>
<li>在今天的背景下，反而非常容易理解</li>
</ul>
<h5>带着今天的经验，回到当年的问题</h5>
<ul>
<li><span class="aigc">读 Royce 时，可以追问：哪条建议来自当年的硬件约束，哪条来自多人协作，哪条来自“必须运行以后才知道”？</span></li>
</ul>
</div>
</section>

他再一次推荐读这些开头的经典。它们常把一个领域最先遇到、也最要紧的难题记得很清楚，并且试着指出一条出路。后来的人可以找更好的概念重讲，像他偏爱的 data dependency，就能继续拿来解释接下来一批看上去不太相干的工具。

## 从检查表走向设计语言

### 1:15:06–1:17:00　“你跟客户谈过了吗？”为什么值得单设一格？

短暂停顿后，老师把上面当作学习软件工程的起点。问软件是什么，说代码和数据当然可以。若从前面那些相互依赖的产物看，就能继续推：从需求到维护，每一步都可能造成返工，那是不是每一步都可以想一点办法、造一些工具，降低白做一遍的概率？

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">软件工程的方法和工具</h4><time class="recording">1:15:37</time></header>
<div class="slide-copy">
<h5>为每个阶段创建方法学和工具</h5>
<ul>
<li>软件工程：为每个阶段都创建<strong>方法学</strong>和<strong>工具</strong>，尽可能减少返工概率。</li>
</ul>
<h5>不同阶段，不同的“语言”</h5>
<ul>
<li>
<p>在没有 LLM 这种“万能编译器”的时代，不同阶段需要不同的“语言”：</p>
<ul>
<li>需求分析：文档、用例、界面原型 → “我们到底想要什么”</li>
<li>系统设计：实体关系、状态迁移、模块和接口 → “系统怎样组织起来”</li>
<li>代码实现<ul>
<li>Computer Science 大部分课程集中在这里，算是 bottom-up 的学习方法了</li>
</ul>
</li>
</ul>
</li>
<li>
<p>在这里诞生了非常多有智慧的方法和工具。</p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从需求到代码各用什么来表达？</summary>
<h5>方法和工具怎样减少返工</h5>
<p>软件工程为不同阶段创造了不同的表达方法和工具。需求文档、用例和界面原型帮助人们讨论“到底想要什么”；实体关系、状态迁移、模块和接口帮助人们讨论“系统怎样组织起来”；编程语言则把这些决定落实为可执行的行为。计算机专业的大部分课程集中在实现层，相当于从底向上认识这个过程。</p>
</details>
</section>

他朝教室里问有没有软件学院的同学。设计阶段是不是还有相应的 ISO 标准？他说自己不是做这个方向的，印象也不深，没有在课堂上指定一份标准或一个编号。倒是那种课很容易想起来：写一份文档，后面跟着一张很长的 checklist。这项做了没有，那一项问了没有，跟谁沟通过没有？

习惯做在线判题的同学会想，这不是废话吗？可其中常有最后一项：**有没有再和客户谈过？** 要是真去谈了，确认了，再回来打勾，发现自己理解错意图的机会就大了，照着错误意图做下去的机会就小了。老师说这是一种有人文关怀的工具，一行代码都不需要。说完才切去大家更熟悉的、已经有代码以后可以研究的问题。

### 1:17:00–1:18:44　等号旁边没空格，还是可靠的坏味道吗？

有了代码，能不能自动测试？能不能找出 bad smell？老师开玩笑说，光这一片就有写不完的论文。拿大家最容易看见的风格来说，等号左右连空格也不留，你也许第一眼就觉得这人写的代码不怎么样。在 AI 之前，他也经常用这类信号作判断。

但老师近来碰到另一件事。他用的 GPT-6 为了省 token，会往一行塞很多语句，看得人非常难受，偏偏在他的任务上又做对了。他说自己都不知道它怎么弄对的，甚至半开玩笑说，也许人不该去读那样的代码。这里改变的是他对一个**间接信号**的信心，课堂并没有证明压成一行的代码一定正确。

<figure class="demo" id="d43" data-time="1:17:40" title="板书：把检查表放到意图旁边">
<img src="assets/screen/d43.webp" width="188" height="97" alt="左边写 checklist，右边从 intent 经过 spec 到 impl。先问用户能否逐项确认，再问程序能否实现。" />
<samp>checklist　／　intent → spec → impl</samp>
</figure>

再看板上那一列，光支撑开发过程就有许多很细的研究问题。读研究生选了软件工程，最后做的可能只是编码这个环节、Java 这一种语言、某一类坏味道的一种更好检测法。老师不反对钻进去；深度能练出更长的思考链条。他提醒偶尔抬头看一眼整片树林，读读当初为什么要有这个学科，广度给人的是对问题全貌的感觉。

### 1:18:44–1:21:49　检查表也是一种语言，勾和叉比散文多了什么？

给每一阶段造方法和工具，很快就碰到语言问题。以前一张检查表可能是 `.docx` 文件，打印出来，跟客户谈完手写记录；今天很多人会用 Markdown。总之，没几个人会用写程序的方式跟客户填这张表。另一头，机器要执行的东西却得用编程语言表达。

还没有大模型这类他戏称的“万能编译器”时，中间设计阶段拿什么说话？老师从 1970 年左右的情形讲到自己上软件工程课：先写需求文档，然后照着瀑布流程写设计文档。两份都是自然语言的东西。文档有什么最大的缺点？他停了一下，答道，**写它的是人**。

人会凭空想当然，会打错字。就算你每个字都写对，室友听出来的也可能是另一件事，回头得花许多时间对齐。他还拿跟恋人沟通打趣。现在请坐在这里的人来当软件工程师：还是那条原则，给设计阶段造个办法，少返工。会想造什么？

一种介乎自然语言和编程语言之间的设计语言，专门表达这类问题，也就有了做领域专用语言的动机。先别急着找一个宏大的名字，回头看那张人人嫌烦的检查表。每条还用自然语言写，可它要求一项一项列开，每一项都得勾或者叉。哪怕仍由人来判，大家对一个勾代表什么，已经比对一大段散文更容易取得一致。

从意图走向规约再走向实现，表达逐渐更形式化。老师在这里用一个朴素的尺度解释“形式化”：其中有多少意思，读的人可以相当确定地按同一种方式理解？

### 1:21:49–1:23:08　能不能把第一学期的第一门课倒过来上？

<figure class="demo" id="d44" data-time="1:21:50" title="板书：自然语言和程序之间">
<img src="assets/screen/d44.webp" width="281" height="134" alt="左边有 NL、检查表，中央有向下的箭头和 intent、spec、impl，右侧的线把阶段连到依赖图。" />
<samp><strong>NL</strong>　／　checklist　／　intent · spec · impl</samp>
</figure>

过去怎么学计算机？自底向上，先学编程。因为如果不知道最终的代码是什么，往往没法理解把产品做出来的整个过程。老师说 AI 来了以后，他想把顺序改一改：第一步就让新生当产品经理。

他说到“产品”，在黑板前一时想不起“产”字怎么写，自己也觉得突然短路，索性换成英文 product，把话接了下去。假如由他来改培养方案，第一学期就可以让大家做产品。后头先请模型帮忙写，哪怕暂时还不懂代码、也还管不住内部质量，第一门课也可以先体验一遍从想法到成品。

这并不是说这样的学生立刻就能为所有底层质量签字。老师恰恰说，第一门课先不把这件事压给还没学过实现的人。有好想法，仍可以先体会怎样把它变成一个好用的产品。

### 1:23:08–1:25:21　把两份文档并排，和让工具去找反例

沿着这种看似不太“理工”的方法，还有决策表、决策树。老师学这门课时也不耐烦过：一个理科生，怎么到了软件学院倒像在学文科？必须把勾全打上才能进入下一步，什么道理？

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">方法和工具的智慧</h4><time class="recording">1:23:37</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>这一页的三种方法和例子均标为模型扩写。</p>
<h5>需求与测试：把规则变得可检查</h5>
<ul>
<li><span class="aigc"><strong>决策表</strong>：把条件组合与预期结果对应起来，暴露遗漏和矛盾。<a href="https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf">ISTQB §4.2.3</a></span><ul>
<li><span class="aigc">例：学生优惠遇到满减，究竟能叠加，还是只能选一个？</span></li>
</ul>
</li>
<li><span class="aigc"><strong>基于性质的测试</strong>：<a href="https://www.cs.tufts.edu/~nr/cs257/archive/john-hughes/quick.pdf">QuickCheck</a> 让人描述性质，由工具生成输入、寻找反例。</span><ul>
<li><span class="aigc">例：排序结果既要有序，也要保留所有元素及其出现次数；只检查“有序”，返回空数组也能过关。</span></li>
</ul>
</li>
</ul>
<h5>维护：改一句需求，会牵动什么？</h5>
<ul>
<li><span class="aigc"><strong>需求追踪矩阵</strong>：维护需求、设计与测试之间的关联，用于检查覆盖情况和分析变更影响。<a href="https://www.nasa.gov/reference/6-2-requirements-management/">NASA</a></span><ul>
<li><span class="aigc">例：“允许退课”改成“开课后一周内允许退课”，哪些设计和测试需要重新检查？</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜优惠叠加、空数组和退课规则</summary>
<p>这些方法通常会迫使我们回答一些容易遗漏的问题。例如，商店说“学生有优惠，满一定金额也有优惠”，把条件列成决策表，就必须决定学生折扣能否与满减叠加，门槛按原价还是折后价计算。表格本身并不复杂，它的价值在于把含糊的组合情况摆到了人面前。</p>
<p><a href="https://www.cs.tufts.edu/~nr/cs257/archive/john-hughes/quick.pdf">QuickCheck</a> 所代表的基于性质的测试，则让我们先表达一类输入都应该满足的要求，再生成输入寻找反例。以排序为例，“输出有序”还不够，因为一个永远返回空列表的函数也满足它。我们还需要要求输出保留输入中各个元素及其出现次数。写性质的过程，也是在发现自己究竟想让程序做什么。</p>
<p>需求可追踪性关心的是另一类遗漏：需求、设计、实现和测试之间是否还保持联系。假设退课规则改成“仅开学第一周允许”，我们需要知道哪些界面、权限检查、状态迁移和测试受到影响。把这些关系维护起来，才能从一项变化找到受影响的工作。NASA 的<a href="https://www.nasa.gov/reference/6-2-requirements-management/">需求管理说明</a>讨论了这类追踪关系。</p>
<p>这些例子的共同作用，是让决定更明确，让矛盾更早暴露，让后续工作有可以依赖的依据。接下来看的契约和 UML，则进一步追问：能否为这些依据设计一种更准确、也更容易由机器检查的语言？</p>
</details>
</section>

可是“没有检查完就不能往下走”已经赋予了勾和叉明确的后果。有的检查表甚至要求把几份文档两两摊在一起，各审一遍。写程序的人很不想做，做过却可能发现前后承诺的已经不是同一件事。团队吃过这类亏，才把管理经验留下来。

再看测试领域的 QuickCheck。老师挑出一句：人写下性质，工具生成输入，试着找能推翻这个性质的例子。从规约翻译到代码会错，何况还有一些经常压根没写出来的要求：别崩溃、别出空指针问题、别把资源漏掉。能不能把其中某个要求写成一条 property，让工具替你试出许许多多的情形？

拿到自己刚写的一份代码，你真的知道它对了吗？看过测试结果，心里踏实一点；独立做的质量保障越多，通常越有信心。老师又加了一层：如果最后还能写出一份形式化证明，那是另一种强度的理由。课件里有个很短的提醒，排序若只写“结果有序”，永远返回空数组也能过。工具并不会自动把没写的要求补齐。

### 1:25:21–1:28:00　从一堆文件里找回依赖，再想象有 2500 个程序员

还有一个前面讲过的词，traceability，可追踪性。老师在黑板上从文件系统的角度重画一个项目。`docs` 下面几个 Markdown，`src` 下面一个 TypeScript 文件，旁边还有些别的东西和 `README`。他把这种组织方式叫作沿用文件系统以后不得不做的一种变通。

<figure class="demo" id="d45" data-time="1:26:30" title="板书：目录相邻，含义就相连吗？">
<img src="assets/screen/d45.webp" width="130" height="115" alt="黑板上把文档、源代码和 README 列成几行。单凭目录还不知道一条需求关联哪些实现和测试。" />
<samp>/docs/ …<br/>/src/ … .ts<br/>README.md</samp>
</figure>

软件装在这些文件里，可打开目录，能看出来哪一行需求对应哪段设计、哪段代码吗？先前那张数据依赖图里的线，在这个视图里不见了。追踪要做的就是补上这些线。用链接、文档，或者课件说的需求追踪矩阵，把需求之间、需求和设计、设计与实现和测试对应起来。几份原本独立的工作能够互相检查，质量才又多一层依据。

为什么要费这么多力气？老师说，学生容易把自己和社会之间的约定理解为：只要我成为最会写代码的人，就会有一份好工作。换到出钱办项目的人那边，先看到的却是，没有哪个程序员能一个人把这项工程全做完。人有强有弱，花多少钱，雇多少，怎么一起把东西交出来？

把两边放到今天。老师觉得手边的 DeepSeek 已经像一位有经验的开发者。假设你马上就能有 2500 路这样的并发，相当于手里一下来了 2500 个人，你怎么管？刚高考完的学生，以前做梦也没想到自己要答这个问题。这是用来转换视角的假设，并没有在课上启动 2500 名助手。

## 契约和建模：把已经决定的事写在哪里？

### 1:28:00–1:29:59　先把 do 空出来，能不能发现业务还没想清楚？

软件工程里还有个名字很好玩：Design by Contract，契约式设计。老师指到 Bertrand Meyer 的文章，说这篇今天不另外打开读了，直接看 Eiffel 这门语言想干什么。

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">契约编程：Design by Contract</h4><time class="recording">1:28:06</time></header>
<div class="slide-copy">
<ul>
<li><a href="https://ieeexplore.ieee.org/document/161279">Applying “design by contract”</a> by Bertrand Meyer's Eiffel</li>
</ul>
<h5>调用者与实现者，各自负责什么？</h5>
<ul>
<li>
<p><span class="aigc">像人类合作中的契约一样，接口写清双方的义务与权利。<a href="https://www.eiffel.com/values/design-by-contract/introduction/">Eiffel 官方介绍</a></span></p>
<ul>
<li><span class="aigc"><strong>前置条件</strong>：调用者保证，调用前满足使用条件。</span></li>
<li><span class="aigc"><strong>后置条件</strong>：在前置条件成立时，实现者保证正常返回后的结果。</span></li>
</ul>
</li>
</ul>
<h5>例：不允许透支的账户取款</h5>
<ul>
<li><span class="aigc">调用 <code>withdraw(amount)</code> 前：<code class="language-math math-inline">0 &lt; amount \le balance</code>。</span></li>
<li><span class="aigc">正常返回后：<code class="language-math math-inline">balance = balance_{\mathrm{old}} - amount</code>；<code class="language-math math-inline">balance_{\mathrm{old}}</code> 是调用前的余额。</span></li>
<li>
<p><span class="aigc"><strong>类不变量</strong>：<code class="language-math math-inline">balance \ge 0</code>，在对象对外可用时成立；各公开操作都须维护它。</span></p>
</li>
<li>
<p><span class="aigc">这个设计也迫使我们做业务选择：如果“余额不足”是正常结果，就应把“返回失败、余额不变”写进接口约定。</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜谁保证输入，谁保证结果？</summary>
<h5>契约：调用者与实现者各自承诺什么</h5>
<p>Bertrand Meyer 在 <a href="https://ieeexplore.ieee.org/document/161279">Applying “Design by Contract”</a> 中讨论了契约式设计。它的出发点很朴素：一个组件调用另一个组件时，双方应该明确各自的责任。</p>
<p>前置条件规定调用者需要保证什么；在前置条件成立的情况下，后置条件规定实现者需要保证什么。类不变量则描述对象在对外可用的稳定状态下应当满足的条件。它们一起构成了接口的语义，而不只是参数和返回值的类型。<a href="https://www.eiffel.com/values/design-by-contract/introduction/">Eiffel 的契约介绍</a> 给出了这种方法在语言中的表达。</p>
</details>
</section>

他记得大约在 1986 年前后，就有人想把霍尔三元组直接写到代码里。给定一个开始时应满足的条件，执行一段程序，在正常结束的地方应该能保证什么？先看一段他笑称“上古语法”的东西。比如赋值写 `:=`，其实后来也有不少语言沿用了这一支写法。

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">把契约写进语言</h4><time class="recording">1:28:37</time></header>
<div class="slide-copy">
<h5>上古语法：Eiffel</h5>
<pre><code class="language-eiffel">function(args) is
    -- Comment
require
    Precondition
do
    Routine
ensure
    Postcondition
end
</code></pre>
<ul>
<li><span class="aigc">契约既是接口文档，也能在开启断言检查时检验本次执行。<a href="https://www.eiffel.com/values/design-by-contract/introduction/">Eiffel 文档</a></span></li>
</ul>
<h5>今天依然活跃的方向</h5>
<ul>
<li>
<p>今天依旧是个不算太小众的领域：<a href="https://dafny.org/">Dafny</a>, <a href="https://github.com/verus-lang/verus">Verus</a>, ...</p>
<ul>
<li><span class="aigc">Dafny 内置规约与静态验证器；Verus 为 Rust 子集提供静态验证。</span></li>
<li><span class="aigc">它们进一步尝试证明：在给定假设下，实现满足写出的规约。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜账户取款：余额不足该归谁处理？</summary>
<p>例如，一个不允许透支的账户，可以把取款操作的前置条件设为“金额为正，且不超过当前余额”，把后置条件设为“新余额等于旧余额减去取款金额”。下面用 Eiffel 风格的代码表示这个过程，省略外围的类定义：</p>
<pre><code class="language-text">withdraw (amount: INTEGER)
    require
        positive_amount: amount &gt; 0
        sufficient_balance: amount &lt;= balance
    do
        balance := balance - amount
    ensure
        balance_decreased: balance = old balance - amount
    end
</code></pre>
<p>这里的 <code>old balance</code> 表示调用开始时的余额。账户还可以有一个类不变量 <code>balance &gt;= 0</code>。具体实现怎样存储余额，调用者不必知道；但只要满足前置条件，就有权依赖后置条件。</p>
<p>这份契约也明确划出了边界：余额不足的请求没有满足它的前置条件。如果产品要求把“余额不足”作为一种正常业务结果返回，就应该另行设计契约，例如规定请求失败时返回失败状态且余额不变。不能一边接受任意取款请求，一边在余额不足时用“调用者不该这样调用”逃避业务要求。契约描述的是双方真正同意的责任。</p>
<p>把条件写进语言后，工具可以在运行时检查某次调用是否违反约定，也可以在适当的语言和逻辑系统中，对实现是否满足规约作静态验证。<a href="https://dafny.org/">Dafny</a> 和 <a href="https://github.com/verus-lang/verus">Verus</a> 都延续了把规约与实现联系起来的方向。一次断言检查通过，说明这次执行没有触发相应违例；一个验证结论，则取决于写下的规约、假设及工具所支持的推理。它们都需要我们先把真正关心的性质表达出来。</p>
</details>
</section>

从上往下念，函数名和参数，`is`，一条注释说明做什么；`require` 是进来以前要求什么，`do` 是实际的工作，`ensure` 列出做完以后能保证什么。老师要大家想象一个写法：**不妨先空着 `do`**，把各模块的文档、前置条件、后置条件先写下来。

退回上一页，拿账户取款来试。写到取款额和余额的关系时，马上就得决定：余额不够怎么办？做第一个 MVP，很可能谁也不管，干脆让它崩掉，或者先假定这种事绝不发生，把它排除在规格之外。真要把软件一版版做下去，就得分清哪一边负责不让这次调用发生，哪一边负责接受它、报告失败。老师再翻到代码：这正是把契约写进语言的意义，逼着还没开写的人先碰一次设计问题。

### 1:29:59–1:32:31　不能证明一条断言，就不让编译？

回头看，老师觉得软件工程研究者这么多年一直在 spec 周围来回试。从自然语言，到有固定格式的半自然语言，再到可以容纳逻辑公式的设计语言。还没写实现时，就可以先问一个模块的保证够不够另一个模块调用时的要求。再往前走，规约和程序进了同一种语言。课件列出今天还在发展的 Dafny、Verus。

他对 AI 以后的想象是，自然语言互相解释、逐项对照检查表，这些事会容易很多。剩下的麻烦也许越来越集中在自己没想明白、没说清楚的地方。想明白就真的都能做到了吗？他接着讲的是做形式化验证的一个愿望。

第一步，写过前置、后置条件，工具能自动证明，满足前提时这段实现会兑现承诺。第二步，把所有这些前提和保证连起来，还要说明整个系统确实符合人的意图。**一段函数符合它写下来的规约，和所有规约加在一起正好是人想要的东西，仍是两个问题。**

老师想起 ChatGPT 出来以前自己在操作系统课上作过一次预言。是 2020 年还是 2022 年左右，他自己也不确定。当时他给了三十年。设想以后写下一条 `assert`，哪怕是业务相关的断言，比如在双向链表上往前走一步再往后走，应当回到原来的节点；反方向走回来也一样。如果编译时不能证明这条断言，就过不了编译。

在这个理想里，为什么还只拿那条 property 去试许多输入呢？直接证明它在约定范围内成立就好了。老师现在觉得，也许从当时算起只需十年、十五年。这里是他把原来的预测往前调，**不是说今天任意断言都能自动证明**，也不是说刚才的性质测试已经没有用处。

### 1:32:31–1:34:18　大家都听懂了同一句话，脑子里是同一幅图吗？

这一系列努力里，软件工程课绕不过去的一个名字就是 Unified Modeling Language，统一建模语言，UML。实现可以用 C、Java，也可以用刚讲的 Eiffel；设计有自己的领域语言，需求又是另一种说法。能否有一种中间语言，把面向对象世界的许多表达统一起来？

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">Unified Modeling Language (UML)</h4><time class="recording">1:32:42</time></header>
<div class="slide-copy">
<h5>能否有一种中间语言，统一整个面向对象世界？</h5>
<ul>
<li>人类的发展：自然语言（直接连接大脑 latent space）→ 数学语言（全世界自然对齐）</li>
<li><span class="aigc">UML 汇合了 Booch、OMT、OOSE 等方法：统一记号与语义，让团队和工具能使用共同的建模语言。<a href="https://www.omg.org/uml/why-uml-is-important.htm">OMG 历史说明</a></span></li>
</ul>
<h5>在没有代码时，尽量减少语义漂移</h5>
<ul>
<li>
<p>通过定义模型元素和（半形式化）<strong>语义</strong>，最大程度减少在没有代码时的语义漂移。</p>
</li>
<li>
<p>东西可能死了（LLM 时代谁还用 UML？），但设计时候的 first principles 一直指导我们。</p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜没有代码时，怎样对齐语义？</summary>
<h5>重新阅读 UML</h5>
<p>UML 是 Unified Modeling Language，统一建模语言。它试图为面向对象系统提供共同的模型元素、记号和语义，让需求和设计在尚未变成代码时，也能被较准确地交流。</p>
<p>自然语言能直接调动人的经验，却容易让同一句话在不同人的脑海里产生不同解释。数学语言则通过共同定义，让来自不同语言背景的人讨论同一个对象。UML 也在做某种语义对齐：一个箭头表示什么，一个对象处于某种状态意味着什么，一个接口承诺了什么，都需要共同的解释。</p>
</details>
</section>

这个野心有多大？老师把它叫作语义对齐。他说，我们平常说一句话，像是直接连到各人大脑里的 latent space，潜在的表示空间。举个老例子，他说今天见到一位美女。教室里每个人都能想出一个形象。现在请各位用 Blender 把她建成三维模型，能一样吗？同样去问 GPT 和 DeepSeek，也不会自动画成同一个人。他又拿有些工具画出来的人总长得很像打趣。

人也有一种对齐得相当好的语言，数学语言。从很小的一组公理开始，大家先把自然数这样的东西讲清楚。老师拿皮亚诺公理作例子：如果起点少而精确，能在这些起点上达成一致，就可以一层层构造更复杂的世界。接下来再遇到同一套记号，不必靠猜对方脑子里浮现的是什么。

### 1:34:18–1:35:59　类里的 name 和图上的上下位置，各能保证什么？

UML 想碰的恰恰是难的那一边。需求、设计很难百分之百对齐，能不能把可以说准的部分和还不能说准的部分分开，给前一部分明确的模型元素和语义？

例如类图上有一个 `Student` 类，里面有个字段 `name`。这两件事讲明以后，可以对应到源代码里的结构。再换顺序图，哪些事件先，哪些事件后？用自然语言说“然后再做”，一出现并发，很容易变成甲以为必须等，乙以为两件事本来就可以同时干。老师说用建模语言就是想让必须有的先后说得准一些，在还没有代码的时候尽量少发生语义漂移。

这里要和片尾课件对照：**说得准，不等于画在上方的一切都必须先做完。** 哪些顺序成立，要看所用的模型元素和约束，不能只看图上高低。老师这时没有展开那一页的弱序规则。

紧接着他又说，在自己看来 UML 也许已经“死了”。过去以为自然语言没法直接同形式语言对齐，只好一层一层造中介；现在 AI 可以来回追问、帮助翻译，他怀疑人还会不会沿用整套工具。话锋随即转回来：当年设计它时要解决的那些问题，却一直在指导我们。为了看看能带走什么，他特地让助手重读了规范。

### 1:35:59–1:37:40　看了两千多行，还只翻到目录

投影切到阅读器，中间有几秒在等页面。老师先说这是一本七百多页的文档，后面给出的数是 796 页。跟前面看 Royce 论文一样，左窗可以滚动查看整理过的正文、图和图像说明。

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">阅读 UML Spec</h4><time class="recording">1:36:01</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>插图沿用第一讲关于 Token 的玩笑，不是退学规定。价格和额度只说这次备课。</p>
<h5>上大学的时候学过，感觉没学懂</h5>
<ul>
<li>
<p>(怀疑老师可能也不太懂。)</p>
<ul>
<li>依稀有一些模糊的印象</li>
<li>PhD 时候也读了一些 papers</li>
<li>Kimi 送了 ¥699 的套餐，直接让 AI 备课，花去 18% 五小时额度 (～¥5.3)</li>
</ul>
</li>
</ul>
<figure class="art" id="p29-art" title="Kimi 赠品上的课程玩笑"><img alt="带有 Kimi 字样的实物照片，印着第一讲有关 Token 的夸张说法。不是课程退学规定。" height="1042" src="assets/slides/p29.webp" width="764"/></figure>
</div>
<details><summary>附录 · 讲义原文｜带着一个问题重读规范</summary>
<p>很多人学 UML 时的印象，是记住各种图形和箭头，考试后再慢慢忘掉。课堂回顾了从本科接触 UML、到博士阶段阅读相关论文，再到借助 AI 重读规范的经历。重新打开这份很长的文档，可以带着一个贯穿全篇的问题：<strong>哪些意图必须明确固定下来，哪些选择可以留白？</strong></p>
</details>
</section>

<figure class="demo" id="d46" data-time="1:36:23" title="把 UML 规范当成可滚动的文本看">
<img src="assets/screen/d46.webp" width="357" height="196" alt="左边的阅读器显示 OMG 标志与 Object Management Group 字样，下面还能看到图像说明。" />
<samp>An OMG® Unified Modeling Language® Publication<br/><strong>Object Management Group</strong></samp>
</figure>

他有意把这套工具做成很长的文档也能连续看，想要接近翻 PDF 的体验。看看左下角的状态：`UML-2.5.1.md`，总共 59767 行，已经到第 2851 行附近，进度约 4%。屏幕里密密排着的却仍是条目和页码。

<figure class="demo" id="d47" data-time="1:36:35" title="翻了两千多行，还在目录里">
<img src="assets/screen/d47.webp" width="360" height="410" alt="屏幕左边仍然是条目和页码，状态行显示 UML-2.5.1.md 共 59767 行，当前位置约 4%。" />
<samp>UML-2.5.1.md　<strong>2851–2880/59767</strong>　4%</samp>
</figure>

老师交代了一下这次备课的背景：Kimi 那边看过他的视频，送了一个 699 元的月度套餐。他说这段可能算广告。有了这份额度，就把转换好的整份规范交给助手，请它帮忙备课。怎么读这么长的东西？不是让一个窗口从头念一遍给自己听。

他转到黑板，画出一根长条，分成一段一段，下面各有箭头。大约每个子助手看 50 页，相接处留一点重叠，以免一句意思正好被页界拆开。他还把自己的 lecture notes 一起给了它们，让各段挑出对今天仍有用的软件工程想法，筛去不适合这次课的枝节，再汇到课件里。

<figure class="demo" id="d48" data-time="1:37:38" title="板书：把长规范分给多个阅读者">
<img src="assets/screen/d48.webp" width="151" height="41" alt="一根长条被分成几段，下面画了向下的箭头。分块页数、重叠和提炼任务由老师口头说明。" />
</figure>

### 1:37:40–1:39:14　18% 的是哪个数？有工具的人，学起来会差多少？

老师报了这趟阅读的账：用去五小时额度的 18%，按他对那个 699 元套餐的折算，大约 5 块 3。**不是花了整个套餐的 18%，也不是用时五小时。** 课堂没有给一张所有人都能复用的按页报价单。

他又想，如果换成他觉得很省 token 的 GPT-6，也许同样的价钱能得到质量更高的结果。于是问题不只是“我备一节课花多少钱”。学生能否用上更好的模型，会不会让学习效率和学习成本拉开很大差别？

按他的经验，拿一个一百美元档的 Codex 做一般学习，也许还够用。最烧 token 的是维护大项目：很多资料同时进上下文，一百万的窗口也很快填满。普通学习未必要像他这样把整份 UML 规范都搬进来，可以先用消化过的版本。

但他也问，这是不是真的会变成以后还学不学得起的问题？如果希望教育机会更平等，却没有那么多算力和资源给所有人用，怎么办？他的回答是还不知道，恐怕会是一个社会问题。这里并没有给同学规定一定要买哪份套餐。

### 1:39:14–1:40:00　连下一刻的自己也要对齐

他把话收回 UML。看完助手整理的东西，如果非要把 796 页压成一句话，在他看来就是：**哪些意图必须明确钉住，哪些可以留白？** 形式的、半形式的语言，给了人一种办法，把已经能够确定的意义记下来，也容许一部分暂时不确定。

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">哪些意图必须显式钉死，哪些可以留白</h4><time class="recording">1:39:18</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读页：</strong>“796 页只在回答一个问题”是对规范的读法，不是规范原句。</p>
<h5>用语言的方法解决 Intent-Spec-Impl Gap</h5>
<blockquote>
<p>796 页规范从头到尾只在反复回答一个问题：<strong>哪些意图必须显式钉死，哪些可以留白</strong>。它的全部设计都是对这个问题的回答。</p>
</blockquote>
<h5>和别人，或者下一时刻的自己对齐</h5>
<ul>
<li>如果你是从不“朝令夕改”的 deterministic people，其实你不需要用 UML<ul>
<li>因为你的行为总是可重复</li>
</ul>
</li>
<li>但如果要和别人，或者下一时刻的自己对齐，UML 的“语义对齐”就很重要了<ul>
<li><span class="aigc">稳定性解决自己会不会变；显式表达解决别人能不能知道。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜今天的自己和下个月的自己</summary>
<p>如果一个人永远不改主意，对同一句话永远给出相同解释，他也许觉得无需把脑海里的设计写出来。但真正的软件开发要与别人协作，也要与下个月的自己协作。一个有用的模型，会把原来没有意识到的问题逼出来：用户连续点击两次“支付”，究竟算一次授权，还是两次？</p>
<p>我们不必先决定 UML 是否还流行，才能从它的设计里学习。即使某种工具不再常用，创造它时面对的问题和采用的第一性原理，仍然可以指导今天的软件开发。下面沿着 <a href="https://www.omg.org/spec/UML/2.5.1">UML 2.5.1 规范</a> 看五个这样的设计问题。</p>
</details>
</section>

对齐不只发生在两个人之间。你甚至不是一个每次都会给出同一答案的人。今天这样想，明天换个想法，下一刻的自己也可能跟此刻对不上。老师说余下有趣的地方请大家回去看 slides，最后说今天下课。

下面保留最后十秒投影上出现的页。老师没有停下来推演这组支付例子。翻到“有意的欠规约”后，画面先退回“契约与实现分层”和“图 ≠ 模型”，再向前翻到底；同一页只列一次。几张之间相隔不到一秒，页头保留了能看到它的小数秒。

<section class="lecture-slide" id="p31" aria-labelledby="p31-title" tabindex="-1">
<header><span>PPT 31</span><h4 id="p31-title">我对 UML 的理解</h4><time class="recording">1:39:50</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:49.6 换到这一页。以下支付例子是课件内容，老师正在说人和下一刻的自己也未必一致。</p>
<h5>把决定存下来，把自由留出来</h5>
<ul>
<li><span class="aigc">后面是 AI 的解读。我的判断：UML 的价值，是让<strong>实现换了以后仍须遵守的决定</strong>有一个可追问、可检查的家。</span></li>
</ul>
<figure class="art" id="p31-art" title="一套承诺，几种画法，两种实现"><img alt="确认后才能扣款、累计扣款不超应付金额是共同约束；向上投影成状态图、时序图和文字契约，向右分别用数据库事务或幂等键加重试实现。" height="720" src="assets/slides/p31.webp" width="1280"/></figure>
<ul>
<li><span class="aigc">最有用的模型，会逼出原本没人问的问题：用户连续点了两次“支付”，究竟算几次授权？</span></li>
</ul>
</div>
</section>

<section class="lecture-slide" id="p32" aria-labelledby="p32-title" tabindex="-1">
<header><span>PPT 32</span><h4 id="p32-title">一、图 ≠ 模型</h4><time class="recording">1:39:52.6</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:52.6 闪过，1:39:54.5 又翻回来。以下几页是课后可细看的解读，课堂没有逐条展开。</p>
<h5>语义只有一个家，其余都是投影</h5>
<ul>
<li>图、文本、表格是底层模型的不同视图；一张图可以省略很多东西<ul>
<li><strong>图上没画多重性，不得据此推断模型的多重性</strong></li>
</ul>
</li>
<li>多视图各自演化，就会漂移；让意义收敛到共同的语义基座</li>
</ul>
<h5>凡需跨工具、跨时间存活的意图，必须落成显式数据</h5>
<ul>
<li>UML 规范自身：所附机器可读 XMI 定义与正文冲突时，以机器可读定义为准。<span class="aigc">（<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=45">UML 2.5.1，§2</a>）</span></li>
<li>连图的布局也有模型：UML DI 让图的呈现信息能够交换</li>
<li><span class="aigc">只交付截图，就失去了稳定的模型元素身份；改了一处，也难以知道哪些视图受影响。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一张图上没画出的关系</summary>
<h5>图与模型：意义保存在哪里</h5>
<p>第一件事是区分图与模型。模型包含元素、关系和约束；图是对其中一部分内容的展示。同一个模型可以有不同视图，分别突出结构、状态或者交互过程。一张图没有画出某项信息，不足以说明底层模型不存在这项信息。</p>
<p>以选课为例，“学生与课程之间存在选课关系”还不足以回答每人能选多少门课、一门课能容纳多少人。这些数量约束属于模型。某张用于介绍整体结构的图省略了多重性标注，我们就不能仅凭省略的画面替模型作决定。</p>
<p>UML 规范本身也把语义落实为机器可读取的数据。它的第 2 节规定，规范正文与随附的规范性 XMI 文件发生冲突时，以后者为准。XMI 是一种用于交换模型信息的格式。这个优先级针对 UML 规范自己的定义文件，并不意味着任何项目都应该无条件相信代码而忽略文档。<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=45">参见规范第 2 节</a>。</p>
<p>这种设计对工具之间的协作很有启发。把一张类图保存成截图，人还能看懂一些意思，但另一个工具很难可靠地知道某条线连接的是哪个模型元素，更难持续追踪这个元素的变化。UML 连图的展示信息也有专门的交换模型 UML DI，用来保留布局等内容。</p>
<p>我们可以把这里的经验推广到自己的项目：凡是需要跨工具、跨时间保留的意图，都应当找到显式的数据表示。图、文字和表格可以各自服务不同的读者，但它们谈论的元素和约束需要能够对应起来。否则需求文档改了，设计图没改，测试还坚持第三种解释，语义就会逐渐分裂。</p>
</details>
</section>

<section class="lecture-slide" id="p33" aria-labelledby="p33-title" tabindex="-1">
<header><span>PPT 33</span><h4 id="p33-title">二、契约与实现分层</h4><time class="recording">1:39:53.2</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:53.2 首次闪过，随后从下一页退回，最后又向前翻。未展开。</p>
<h5>“必须恒真”与“碰巧成立”</h5>
<ul>
<li>实现告诉我们“怎样做”；契约声明“哪些条件下，必须保证什么”<ul>
<li>前置 / 后置条件、不变量、协议状态机、<code>isQuery</code>、多重性</li>
</ul>
</li>
<li>前置条件不满足时行为“未定义”，是在划定契约边界</li>
<li>继承中的 <code>isSubstitutable</code> 表达可替换性承诺；重定义也必须遵守规则</li>
</ul>
<h5>意图必须从这一次实现中独立出来</h5>
<ul>
<li>自然语言能声明“必须恒真”，但仅靠自然语言与样例，不能自动判定实现是否始终满足</li>
<li>LLM 生成代码并跑通样例，只说明“这次跑通了”</li>
<li>
<p><span class="aigc">例如：查询订单是否付费，不应顺手触发一次扣款；这才是 <code>isQuery</code> 要表达的承诺。</span></p>
</li>
<li>
<p><span class="aigc"><code>isSubstitutable</code> 本身不构成行为可替换性的证明；<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=57">规范 §6.3.3</a> 明确把满足行为契约的责任留给建模者。</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜查询什么时候改变了状态？</summary>
<h5>契约与实现：这次成立，还是每次都应成立</h5>
<p>第二件事是区分具体行为与行为必须满足的要求。一个实现成功处理过一次请求，并不能自动说明它在所有约定场景下都会满足要求。</p>
<p>UML 用前置条件、后置条件、不变量、协议状态机和多重性等机制表达这些要求。例如，一个查询支付状态的操作，如果声明为查询，就不应该顺手改变系统状态；“查询是否付款”不能暗中完成一次扣款。协议状态机则可以描述某个操作在什么状态下才允许发生。</p>
<p>继承也带来了类似的问题。如果一个子类声称可以替代父类，使用父类接口的代码能否继续依赖原来的承诺？UML 的 <code>isSubstitutable</code> 可以表达这样的可替换性要求。但写下这个声明，并不等于工具已经证明所有行为都满足它。规范在第 6.3.3 节明确区分高层的稳定要求和详细行为，保证两者一致仍是建模者的责任，工具可以提供帮助。<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=57">参见规范第 6.3.3 节</a>。</p>
<p>自然语言当然也能表达普遍要求。“任何重试都不能重复扣款”就是一个清楚的意图。困难在于，这句话不会自动检查后面的实现是否遵守了它。几个成功样例也覆盖不了所有重试、超时和并发组合。</p>
<p>因此，在 AI 生成代码之前写下约束，在代码生成之后用测试、检查或验证把它们联系起来，才可能让原来的承诺持续生效。否则一次演示中碰巧成立的行为，很容易被当作系统已经具备的性质。</p>
</details>
</section>

<section class="lecture-slide" id="p34" aria-labelledby="p34-title" tabindex="-1">
<header><span>PPT 34</span><h4 id="p34-title">三、有意的欠规约</h4><time class="recording">1:39:53.6</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:53.6 和 1:39:56.5 两次闪过。支付表是课件举例，没有现场演算。</p>
<h5>规定 / 禁止 / 未规定</h5>
<ul>
<li>交互语义区分合法轨迹集 <code class="language-math math-inline">P</code> 与非法轨迹集 <code class="language-math math-inline">I</code>；二者<strong>不必覆盖全部轨迹</strong><ul>
<li><span class="aigc">设全集为 <code class="language-math math-inline">T</code>，未规定部分是 <code class="language-math math-inline">U = T \setminus (P \cup I)</code>。</span></li>
</ul>
</li>
<li>
<p>只钉死跨实现必须一致、违反代价高的骨架，把实现自由显式留白</p>
</li>
<li>
<p><span class="aigc">例如，一份尚未写完的支付交互规约：</span></p>
</li>
</ul>
<table>
<thead>
<tr>
<th><span class="aigc">分类</span></th>
<th><span class="aigc">轨迹</span></th>
</tr>
</thead>
<tbody>
<tr>
<td><span class="aigc">合法 <code class="language-math math-inline">P</code></span></td>
<td><span class="aigc">确认 → 扣款成功</span></td>
</tr>
<tr>
<td><span class="aigc">非法 <code class="language-math math-inline">I</code></span></td>
<td><span class="aigc">未确认 → 扣款成功</span></td>
</tr>
<tr>
<td><span class="aigc">未规定 <code class="language-math math-inline">U</code></span></td>
<td><span class="aigc">确认 → 超时 → 自动重试</span></td>
</tr>
</tbody>
</table>
<h5>形式化按歧义付费</h5>
<ul>
<li>从“够评审”的泳道草图，到可执行模型，同一语言容纳不同精度</li>
<li>
<p><span class="aigc">“尚未裁决”也值得记录：它不是已经授权的业务决策。</span></p>
</li>
<li>
<p><span class="aigc">这里的三态来自<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=609">交互语义，§17.2.3.1</a>；semantic variation point 则是 UML 语言留待具体使用环境补定的语义。</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜超时后自动重试，谁同意过？</summary>
<h5>留白也是一种决定</h5>
<p>第三件事是承认模型可以有意不把一切说完。设计一个语言，并不意味着要求使用者在第一天就穷尽所有细节。</p>
<p>UML 的交互语义区分合法执行轨迹和非法执行轨迹。轨迹可以理解为系统事件发生的一种序列。这两个集合不一定覆盖所有可能的轨迹，因此还可以存在模型尚未表态的行为。<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=608">参见规范第 17.1.2 节</a>。</p>
<p>仍然以支付为例，一份早期模型可能作出这样的区分：</p>
<ul>
<li>合法：用户确认支付，系统扣款成功，再返回成功结果。</li>
<li>非法：用户没有确认，系统已经扣款。</li>
<li>尚未规定：用户确认后请求超时，系统是否自动重试。</li>
</ul>
<p>第三类不能直接当成已经获得业务认可的行为。它说明还有决定没做。如果实现者自行选择自动重试，就必须进一步回答：一次超时是否可能意味着扣款已经完成？怎样保证再次请求不会重复扣款？</p>
<p>规范中的语义变化点，也体现了保留选择空间的设计，不过它与某个用户模型没有写完并不完全相同：前者是语言本身把某些语义选择留给具体使用环境，后者是这份模型还没有约束某种情况。两者都提醒我们关注尚未确定的部分，而不是把它们误认成唯一答案。</p>
<p>形式化有成本，可以把成本花在歧义大、违反代价高、或者需要机器继续推导的地方。早期业务草图只要足以支持评审，就已经有价值；需要执行或验证时，再补足相关语义。明确哪些地方还没有决定，能让这种渐进过程更可控。</p>
</details>
</section>

<section class="lecture-slide" id="p35" aria-labelledby="p35-title" tabindex="-1">
<header><span>PPT 35</span><h4 id="p35-title">四、显式化与语义漂移</h4><time class="recording">1:39:57</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:57.0 闪过，未展开。</p>
<h5>语义上独立的维度，必须有独立的表达</h5>
<ul>
<li>值 vs 身份；specialization 的内涵 vs subsetting 的外延</li>
<li>聚合 vs 导航 vs 所有权；同步 vs 异步；并发边界与责任归属</li>
<li>一个记号承载多个隐含含义，就是漂移的温床</li>
</ul>
<h5>一根线不能替你回答所有问题</h5>
<ul>
<li>UML 把导航、聚合和关联端所有权分开；“可导航”不能直接当作“拥有”</li>
<li><span class="aigc">学生对象能找到课程对象，不代表删除学生就该删除课程。</span></li>
<li>
<p><span class="aigc">“能访问”“谁定义这个属性”“生命周期是否绑定”，需要分别作出决定。</span></p>
</li>
<li>
<p><span class="aigc"><a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=244">UML 2.5.1，§11.5.4</a> 区分这些维度；关联端的模型所有权，也不等同于运行时对象的生命周期。</span></p>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜能找到课程，能不能删掉它？</summary>
<h5>不同的含义，需要不同的表达</h5>
<p>第四件事是把语义上不同的维度分开。自然语言和随手画的图，经常让一个记号同时承担多种没有说清楚的含义。</p>
<p>例如，两条记录当前具有相同的属性值，并不说明它们是同一个对象；修改其中一个，另一个是否跟着改变，取决于身份和共享关系。把某类对象定义成另一类的特化，与规定某个集合中的成员必须属于另一个集合，也是在表达不同层面的约束。</p>
<p>UML 对关联关系的处理提供了更直接的例子。聚合、可导航性和关联端的所有权各有自己的含义和记号。规范还明确废弃了把“可导航”直接等同于某种所有权的旧约定。<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=244">参见规范第 11.5.4 节</a>。</p>
<p>在选课系统里，从学生对象能找到课程，首先回答的是访问关系；关联端的属性归谁拥有，回答的是模型结构；对象是否随另一个对象一起销毁，又涉及生命周期。不能因为画了一根箭头，就默认这些问题都已经获得了相同答案。删除一个学生的选课信息，显然不应该顺手删除整门课程。</p>
</details>
</section>

<section class="lecture-slide" id="p36" aria-labelledby="p36-title" tabindex="-1">
<header><span>PPT 36</span><h4 id="p36-title">顺序也必须有语义边界</h4><time class="recording">1:39:57.5</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:57.5 闪过，未展开。</p>
<h5>从“并发是默认”理解欠规约</h5>
<ul>
<li>模型要陈述哪些顺序<strong>必须成立</strong>；不能把纸面位置当作全部执行顺序</li>
<li><span class="aigc">具体到交互图，<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=625"><code>seq</code> 是弱序</a>：保留各操作数内部顺序，也保留同一生命线上跨操作数的先后。</span><ul>
<li><span class="aigc">不同生命线上的事件，可以在不违反已有约束的前提下交错。</span></li>
</ul>
</li>
</ul>
<h5>少画一条依赖，多留下哪些执行？</h5>
<ul>
<li><span class="aigc">短信服务的通知写在上面，仓库服务的备货写在下面，不足以要求“通知结束后才能备货”。</span></li>
<li><span class="aigc">确实需要这一承诺，就显式表达；<code>strict</code> 可约束片段之间的严格先后。</span></li>
<li><span class="aigc">“并发默认”是提醒我们检查隐含顺序；不同 UML 行为构造仍有各自的规则。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜短信和备货一定串行吗？</summary>
<p>时间顺序也一样。交互图上的上下位置，不能总被解释为全局串行执行。UML 的 <code>seq</code> 表示弱顺序：保留各片段内部的顺序，也保留同一生命线上前后片段的事件顺序；来自不同生命线、不同片段的事件仍可能交错。生命线表示交互中一个参与者随时间发生的行为。<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=625">参见规范第 17.6.3.11 节</a>。</p>
<p>因此，短信通知的行为画在仓库备货行为上方，并不自动要求短信必须全部发送完，仓库才能开始工作。如果业务确实要求两者严格有先后，就需要明确的约束，或者使用相应的严格顺序表达。顺序、并发、失败路径和责任归属，都值得分别说明。</p>
<p>这类细节看起来繁琐，却正是软件接口容易产生分歧的地方。人类程序员会用经验补齐它们，语言模型也会。只要双方的经验不同，或者同一个模型两次补齐的结果不同，模糊之处就会转化成行为差异。</p>
</details>
</section>

<section class="lecture-slide" id="p37" aria-labelledby="p37-title" tabindex="-1">
<header><span>PPT 37</span><h4 id="p37-title">五、语义即约束</h4><time class="recording">1:39:58</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:58.1 闪过，未展开。</p>
<h5>让画图也能接受“类型检查”</h5>
<ul>
<li>良构性不只靠散文，还靠 OCL 不变量等明确约束<ul>
<li>Pin 的类型与多重性、PackageMerge 的匹配规则、重定义的合法性</li>
</ul>
</li>
<li>Profile 可以增加约束，不能违反它所扩展的 UML 语义</li>
<li>UML 以 MOF 元模型组织自身：结构与约束也是可处理的数据</li>
</ul>
<h5>可机检的接缝，也有检查范围</h5>
<ul>
<li><span class="aigc">检查“这份模型写得合法”，与证明“所有执行都遵守业务承诺”，是两项不同任务。</span></li>
<li>规范仍有 “Cannot be expressed in OCL” 的规则；并非全部语义都已形式化。<span class="aigc"><a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=471">§15.7.22 的 ObjectFlow 约束</a> 就有实例。</span></li>
<li>约束是把惯例逐步收编为可机检规则的棘轮<ul>
<li><span class="aigc">但需求改变时，约束也要改；检查器无法替你发现一条已经过时的承诺。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜模型通过了哪一种检查？</summary>
<h5>模型本身也需要检查</h5>
<p>第五件事是让模型受到约束。既然模型由明确的元素和关系组成，就可以像检查程序的类型一样，检查模型是否满足结构上的规则。</p>
<p>OCL，也就是 Object Constraint Language，对象约束语言，是表达这类条件的一种工具。模型中的类型、多重性，以及活动中输入输出之间的兼容要求，都可能成为检查对象。UML 还用元模型描述自身：元模型就是规定“模型可以由什么组成、它们怎样关联”的模型。MOF（Meta Object Facility，元对象设施）为这类定义提供了基础。</p>
<p>扩展机制也需要边界。UML 的 Profile 可以为特定领域增加标记和约束，但扩展需要尊重原有语义。否则大家都声称使用同一个语言，一个工具理解的“对象”却可能是另一个工具眼中的完全不同的东西。</p>
<p>把惯例逐步写成可检查的规则，会让许多错误在执行之前暴露。不过，通过模型的良构性检查，只说明它符合被检查的建模规则，并不自动证明所有实现都符合业务需要。一个语法完全正确的支付模型，仍然可能遗漏重复扣款问题。</p>
<p>UML 规范也没有把全部语义都化为 OCL。文档中的一些约束明确标注“Cannot be expressed in OCL”。这意味着相关规则仍需通过其他方式表达和理解，不能据此宣称所有语义都已实现机械判定。例如，<a href="https://www.omg.org/spec/UML/2.5.1/PDF#page=471">ObjectFlow 的约束</a>就包含这类情况。</p>
<p>机器检查的价值在于稳定执行明确的规则。规则是否写对、是否覆盖真正关心的问题，以及需求改变后是否仍然适用，仍然需要持续维护。</p>
</details>
</section>

<section class="lecture-slide" id="p38" aria-labelledby="p38-title" tabindex="-1">
<header><span>PPT 38</span><h4 id="p38-title">LLM 时代：Gap 没有消失，只是移位</h4><time class="recording">1:39:58.7</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:58.7 闪过，未展开。</p>
<h5>约束集合与某个具体实现</h5>
<ul>
<li>UML 把意图从散文析出为形式骨架；LLM 可以从散文直接生成代码</li>
<li>模型圈定合法行为空间；一个实现必须为具体行为作出选择<ul>
<li><span class="aigc">同一实现也可能产生多条并发轨迹；满足规约，要检查它可能产生的行为。</span></li>
</ul>
</li>
<li>LLM 自动化了这一步，也可能把歧义消解变成没有记录的猜测</li>
</ul>
<h5>模型不得不补全的，可能正是人还没决定的</h5>
<ul>
<li><span class="aigc">“支付超时”之后：继续等待、自动重试，还是告诉用户失败？代码必须选一种处理方式。</span></li>
<li><span class="aigc">一旦把猜出的选择埋进代码，下次重写可能换一个答案，而接口与正常路径测试仍然全绿。</span></li>
<li>谁维护“已经决定 / 明确禁止 / 尚未决定”的边界，谁就在承接当年元模型与 OCL 的工作</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜三份正常路径全通过的程序</summary>
<h5>LLM 时代，差距移到了哪里</h5>
<p>UML 试图通过共同的语言，把意图整理成明确的结构和约束。大语言模型让另一条路径变得可行：直接从自然语言生成程序。以前需要人工补齐的中间步骤，现在经常可以一跃而过。</p>
<p>但规约与实现之间的差距仍然存在。规约约束允许出现的行为，具体实现则要选定数据结构、算法、状态更新和异常处理方式。一个并发实现本身也会有多种执行轨迹，所有相关行为都应当落在承诺的边界内。</p>
<p>当用户没有说明“支付超时后怎么办”，模型为了完成程序，往往会选一种处理方式。第一次可能等待，第二次可能自动重试，第三次可能直接返回失败。三份代码都能运行，接口看起来相同，正常路径的测试甚至全部通过，但它们已经包含了不同的业务决定。</p>
</details>
</section>

<section class="lecture-slide" id="p39" aria-labelledby="p39-title" tabindex="-1">
<header><span>PPT 39</span><h4 id="p39-title">给“已决定的事”一条可检查的接缝</h4><time class="recording">1:39:59.2</time></header>
<div class="slide-copy">
<p class="class-note"><strong>片尾速翻：</strong>约 1:39:59.2 定格到片尾，未展开。这张表是课件给的检查建议，不是课堂验证结果。</p>
<h5>把 UML 的清单带进生成式开发</h5>
<ul>
<li>协议合法序列、不变量、并发边界、纯度约束、所有权</li>
<li>自然语言可以表达这些意图；自动判断是否违反，还需要明确的检查方式</li>
<li><strong>把已决定的事显式化、类型化、尽可能变成机器可检查的约束</strong></li>
</ul>
<h5>把实现细节留在 Opaque 的另一侧</h5>
<table>
<thead>
<tr>
<th><span class="aigc">已决定的事</span></th>
<th><span class="aigc">留下可检查的证据</span></th>
</tr>
</thead>
<tbody>
<tr>
<td><span class="aigc">确认后才允许扣款</span></td>
<td><span class="aigc">状态迁移守卫；拒绝未确认的请求</span></td>
</tr>
<tr>
<td><span class="aigc">累计扣款不超过应付金额</span></td>
<td><span class="aigc">不变量；覆盖超时重试与并发回调的检查</span></td>
</tr>
<tr>
<td><span class="aigc">重试与存储策略可以替换</span></td>
<td><span class="aigc">记录自由项；替换后继续验证上述承诺</span></td>
</tr>
</tbody>
</table>
<ul>
<li><span class="aigc">Prompt 可以承载规约；让约束独立保存并持续检查，才能把一时的对齐变成可维护的承诺。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把承诺留在一次聊天之外</summary>
<p>这就需要有人持续维护三类信息：已经决定的行为，明确禁止的行为，以及尚未决定的行为。对支付系统，我们可以要求扣款前必须获得相应确认；规定同一订单的累计扣款不能超过应付金额，并明确把重试和并发回调纳入这个要求。至于内部采用什么存储结构、如何组织请求，只要满足这些承诺，就可以保留实现自由。</p>
<p>承诺可以先写在自然语言里，再根据问题的代价和工具能力，落实为接口契约、状态机、断言、测试或验证条件。它们需要能独立于某次聊天和某份实现被保存、检查，并在需求变化时一起更新。版本管理保存这些决定的历史，可追踪关系把决定与实现及证据连接起来。</p>
<p>AI 越能快速生产代码，这个接口就越值得认真设计：哪些事已经决定，哪些行为绝不能发生，哪些细节可以交给实现者选择。给已决定的事一个显式、类型化、机器可检查的表达，我们才更有可能在快速改写实现时，继续保有对软件行为的控制。</p>
</details>
</section>

## 引用与来源

- 蒋炎岩，南京大学《生成式软件工程》2026 秋，[课程主页](https://jyywiki.cn/GSE/2026/) · 第 5 讲[官网课件](https://jyywiki.cn/GSE/2026/slides5.html) · [讲义](https://jyywiki.cn/GSE/2026/lect5.md)。课件保留原题、文字、图表与标紫的扩写，讲义按问题收入相邻折叠附录；重排、补充读页说明与时间定位，按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 作非商业学习整理。原页中的个别外部地址不可用时保留原题名。
- 原课录像：[软件工程的来龙去脉（05-Raw）](https://www.bilibili.com/video/BV1Nyeq6qEt8/) · [作者课程合集](https://space.bilibili.com/202224425/lists/8942017?type=season)。按课堂顺序中文译述，报道、剧集、工具界面和板书等截取说明所需的局部。课件第 7 页的视频取课堂中的几帧，第 18 页所附论文按课堂读图节选。录像、软件界面及第三方作品的权利归原权利人，不据课程许可另行授权。
- 对照阅读：[TypeSafe AI 对 Jev 的说明](https://typesafe.ai/blog/introducing-system-one-models-and-jev)；E. W. Dijkstra，[The Humble Programmer](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html)，1972；Peter Adler，[Apollo 11 的 1201／1202 警报](https://history.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.1201-pa.html)；Winston W. Royce，*Managing the Development of Large Software Systems*，1970，图 1–4、7、10，见课件内 `royce.md`；[Eiffel 契约式设计](https://www.eiffel.com/values/design-by-contract/introduction/)；OMG，[UML 2.5.1](https://www.omg.org/spec/UML/2.5.1)。
