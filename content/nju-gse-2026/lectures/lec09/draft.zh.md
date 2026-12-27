---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 9 讲 DeepSeek Harness · 课堂、幻灯片与讲义
video: DeepSeek Harness [09-Raw/26生成式软件工程/NJU] · BV144nc6KEA4 · 单 P · 1:29:24
license: 官网课程文字按 CC BY-NC 4.0 署名改编。录像、现场界面和第三方资料的权利边界见页底。
status: 按原片顺序译述，标出快速翻页、口头更正和模型自述。讲义按话题折叠；第 6 页另附的 14 节规格书只节选相关条款。
---

# DeepSeek Harness

## 从一个人的代码到一群 Agent 的工作

### 00:00–01:38　手下多了一群 Agent，为什么还需要版本管理？

开场时投屏还是编辑器。前面几讲反复谈软件工程、项目管理，今天不再复述定义。蒋老师提到，前不久他看到一种来自 Anthropic 的说法，连 Git 也开始不够用了。他想追问的是：明明从一个人开始写程序，工作方式究竟变了多少，才会重新遇上版本管理的问题？

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">00:12</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读法：</strong>紫色带 AI 标记的文字是原课件标出的模型扩写，不等同于老师的口头判断。下方折叠的是另行发表的讲义。</p>
<h5>软件工程</h5>
<ul>
<li>Intent、spec、impl 之间的 gap</li>
<li><span class="aigc"><a href="https://llis.nasa.gov/lesson/641">Mars Climate Orbiter (1999)</a>：接口规格已规定公制，交付的数据仍是英制。</span></li>
</ul>
<h5>项目管理</h5>
<ul>
<li>Git, Jujutsu, ...</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜版本管理怎样衔接架构</summary>
<p>前几讲从人的意图（Intent）、规格说明（Spec）和实现（Implementation）之间的缝隙出发，讨论了版本管理、需求分析与架构设计。Git、Jujutsu 帮助我们管理变化，架构帮助我们组织复杂性；到了 <a href="https://jyywiki.cn/GSE/2026/lect8.md">Agent Native 开发</a>，我们又把工作区看成状态，把 Agent 的工作看成状态迁移，用持续集成与交付（CI/CD）检查和发布这些变化。</p>
</details>
</section>

想想自己刚入学时学 C++、Python、JavaScript，写一个自己的小项目。人的注意力一次管一件事，近似一个单线程的 Agent。现在老师在黑板上画了一棵树：你坐到 CTO 的位置上，产品、界面、前端、后端分别有人负责，领到任务的 Agent 还能再带一批子 Agent。你仍对全部结果负责，却未必亲手写那几行代码。

分工并没有把产品分成几件互不相干的东西。大家既要解决需求本身的问题，又要对付工具和组织方式带来的麻烦。最后交给用户的还是同一个产品，代码要汇到一处，还得经过 CI/CD 上线。老师在树旁边又画了一个公共仓库。

### 01:38–03:13　同是写代码，改一个小错和重构要争同一把锁吗？

接着看树的叶子。现在每个“人”手里都有一项任务。把任务放回仓库，会覆盖代码的什么地方？重构某个子系统可能整块铺开；加一项小功能看起来只是一件事，却可能在好几个模块里各动一点。两项任务有没有冲突，不能只看它们在组织图上归不归同一个人管。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">Review &amp; Comments</h4><time class="recording">01:40</time></header>
<div class="slide-copy">
<h5>需求和架构</h5>
<ul>
<li>不可避免的 essential complexity 和 accidental complexity</li>
<li>各种弥补 gap 的实践范式、方法、工具……</li>
<li><span class="aigc"><a href="https://worrydream.com/refs/Brooks_1986_-_No_Silver_Bullet.pdf">Brooks (1986)</a>：若花在 accidental complexity 上的工作不到九成，即使全部消除，也换不来十倍提升。</span></li>
</ul>
<h5>Agent-Native 开发</h5>
<ul>
<li>开发状态管理</li>
<li>CI/CD</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜Harness 要组织哪些东西</summary>
<p>这一讲把这些线索收拢到一个具体系统：DeepSeek Harness，简称 dsh。Harness 是模型周围的运行与协作环境，负责把模型调用、工具、状态、交互和执行控制组织起来。我们关心的不是它提供了多少按钮，而是一个软件工程问题：一个很小的 Agent 循环，怎样容纳不断增加、甚至突然改变的需求？</p>
</details>
</section>

老师设想给任务加锁，先分读和写，再问写的性质：是会改变别人所依赖的接口，还是不引起破坏性变化的小修正？后者如果彼此独立，就有理由让好几项一起做。这里的细分是老师在黑板上的设想，他特意说，前面提到的方案还没做到他这里说的这一步。

接下来又有两种策略：先拿到许可再动手，或者先各做各的，之后检测冲突。老师借操作系统里的锁和数据库的冲突检测来讲悲观与乐观两种思路。与其凭空讨论谁会替代 Git，不如先把组织图、手里的任务和它们会改的范围画出来。投屏短暂翻到一张照片，又退回这页。

### 03:13–04:33　为什么选这个开源项目？

概念差不多讲齐了，换一个真的能从头追问“为什么这么做”的项目。老师选的是 DeepSeek Harness，后面常把它简称为 dsh。他前两天刚在北京参加了围绕这个项目的线下交流。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">北京线下聚会的纪念卡（原页无标题）</h4><time class="recording">03:35</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原页无标题。</strong>官网这一页只有照片，这里按画面补题。首次短暂闪现后退回了上一页，标注的是再次停留的时刻。</p>
<figure class="art" id="p03-art" title="北京线下聚会的纪念卡"><img alt="背景投影写着 OMDSH、首次北京线下聚会和 DeepSeek Harness 插件交流；前景是仿对话框的透明卡片，人物旁写着“誓死捍卫深度求索”。" height="428" src="assets/slides/p03.webp" width="640"/></figure>
</div>
</section>

会场里不少同学和在座的学生差不多年纪，不一定像老师这样经历过多年手写程序，有人已经习惯描述愿望、让 Agent 去实现。可他们愿意带着自己做的东西来交流。这批人再成长几年，会不会就是开源项目很核心的开发者？

于是把问题倒过来：假如我们自己从零开始做，先不求长到现在这么复杂，最早会在哪里卡住？这一讲从需求、架构讲到具体设计，再看普通开发者怎样在已有程序上做二次开发。仓库里还有大量与 CI/CD 有关的东西，开发过程留到下一讲。

### 04:33–06:15　“好像什么都没讲”，那就先改动一个真的项目

有同学在评论里说，前一讲听下来讲了很多，又好像什么都没讲。老师认同这种感受：说“网上有很多 Skills”太容易了。拿一套会追问细节的工作流去做 Lab 1，才知道它会不会一头扎进你本来不打算管的问题。尤其是自己还不知道任务怎么做时，看它反复派出子 Agent、反复测试和验证，可能连它为什么这么忙都说不清。换成公司要交付的产品，那些检查却未必多余。

他举到 Superpowers 等工具，建议亲手试，接着切到已经在本机编译好的程序。这个会话里先有一句问候，再问它是谁。

<figure class="demo" id="d01" data-time="05:55" title="先问一句“你是谁？”">
<img src="assets/screen/d01.webp" width="542" height="185" alt="Greeting 对话中，用户问“你是谁？”，助手自称是 DeepSeek Harness 中的编码智能体，界面在回复上方显示 Completed in 1s。" />
<samp>你是谁？<br/>我是 <strong>DeepSeek Harness</strong> 中的编码智能体〔节略〕</samp>
</figure>

答复列出自己能在工作区里做的事情。这一步至多说明能发消息、能收到回复，列出来的能力还没逐一试过。老师问大家，以前用过稍微复杂些的开源软件，有多少人真的把它拿来改过？过去可能连把工程跑起来都要费一番功夫；他这次从部署到定制，很多事只是先判断“它应该能编出来”，再把这个愿望交给 Agent 去做。

## 能跑一个任务，离能交付还有多远

### 06:15–07:34　把一百五十行的小循环拿去做长任务

要做一个自己的 Harness，起点不是刚才那个大界面，而是上一讲写的 Mini-Agent。投屏在课件、讲义、终端和源文件之间切换。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">Agent Harness: 需求</h4><time class="recording">06:20</time></header>
<div class="slide-copy">
<h5>上节课：150 行的 Mini-Agent</h5>
<ul>
<li>它<strong>完全可以工作</strong><ul>
<li>
<blockquote>
<p>生成一个相对真实的南大仙林校区3D图。</p>
</blockquote>
</li>
<li>让我们看看 one-shot 直出的结果</li>
</ul>
</li>
</ul>
<h5>不，它不能</h5>
<ul>
<li>上一个版本假设了网络／服务不会中断，结果直接断了</li>
<li>这就是 <strong>essential complexity</strong>（来自需求）<ul>
<li>如果 API 中断，应该怎么办？</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从一个小循环到仙林校区</summary>
<p>上一讲展示的 mini-agent 只有大约 150 行。它的核心机制很简单：接收用户目标，把当前上下文交给模型；模型提出工具调用，程序执行工具，把结果放回上下文；继续请求模型，直到这一轮结束。模型不只是生成一段回答，还能通过工具改变工作区，再根据结果决定下一步。</p>
<p>于是，我们可以交给它一个看起来颇有挑战的任务：</p>
<blockquote>
<p>生成一个相对真实的南大仙林校区 3D 图。</p>
</blockquote>
<p>课程中的项目用 OpenStreetMap 的建筑与道路轮廓构造三维场景：把经纬度转换成平面坐标，根据建筑多边形生成楼体，再加上道路、水域、绿地和相机交互。建筑高度在资料缺失时需要估计，立面、屋顶、树木与路灯也有程序化的示意成分。因此，“相对真实”有具体含义：校园的空间布局有数据依据，但它不是逐栋实测的数字孪生。这样的结果，已经足以让人感受到一个简单 Agent 循环能完成多少工作。</p>
</details>
</section>

模型端的 Responses API 在这里仍然是一问一答。一次回答可以交给人，也可以是要求调用某个工具。后一种情况下，程序去执行、拿回结果，再把它带进下一次请求。把模型放在这个循环里，它就可以干远不止答一句话的事。

<figure class="demo" id="d02" data-time="06:40" title="小程序里已经多了一个重试参数">
<img src="assets/screen/d02.webp" width="353" height="220" alt="miniagent 的源文件中，RETRY_DELAY、系统提示和工具描述紧挨着。这里只截取声明部分。" />
<samp><strong>RETRY_DELAY = 3</strong><br/>SYSTEM_PROMPT = “使用 bash 完成当前目录下的任务，中文回复。”</samp>
</figure>

有人会问，这就能用了吗？老师先给了肯定的回答。他在高铁上正好想试试新模型，特意找了个不太可能一下做完的任务。给的要求却只有一句：生成一个比例基本真实的南京大学仙林校区三维图。课件说的 one-shot 是人只交代了一次需求，不是模型在后台只请求了一次。画面里这份代码也已经有重试间隔参数；稍后谈故障，说的是更早的一版。

### 07:34–09:10　缩小看像校园，放大以后像哪里？

老师调出先前生成的项目，把三维校园转给大家看，问这个结果有没有超过预期。先认楼：计算机楼有十来层，眼前这个高度明显不对；可换到俯视角度看杜厦图书馆，轮廓又相当接近。模型怎么知道楼从上面看是什么形状？

<figure class="demo" id="d03" data-time="08:23" title="仙林校区：缩小看布局">
<img src="assets/screen/d03.webp" width="730" height="410" alt="在南京大学仙林校区三维页面上，校门、道路、运动场、宿舍、图书馆等建筑分布在一张可转动的地图里。" />
</figure>

按老师对先前执行轨迹的回顾，Agent 找到了 OpenStreetMap。他上学时就注意到这份开放地图，有的地方细到连篮球场上的线都标了。程序取来地图数据，并没用尽所有细节。底图能告诉它这里有一块什么形状的区域，三维场景里这块地方应该长成什么样，却还有一段要自己补。

再看校门。地图上一片绿色，可能实际是个小公园，有通路、有椅子，能坐下休息。生成的模型把大门也当成了一座楼，进门的地方铺了满地的树。数据里有轮廓，并不等于知道人在这里做什么。

### 09:10–10:20　再给它一轮工作，要求该怎么写？

<figure class="demo" id="d04" data-time="09:19" title="放大到校门口，细节开始可疑">
<img src="assets/screen/d04.webp" width="576" height="357" alt="公共教学楼、逸夫楼和潘忠来楼一带，入口附近排着成片的树，建筑以相似的盒子和窗格表示。" />
</figure>

老师不准备只补一句“精致一点”。可以先让它逐块划出区域，判断这片区域在校园里干什么，按用途单独建模，再回头检查。愿意多付出一大笔 token，就有机会把门前那片绿地改得像个入口，而不只是把树画得更漂亮。

网上拿不同模型展示图形效果，看起来像一句话就能得到很漂亮的结果；实际还可以把反复修正的经验整理成 Skill。老师顺势开起玩笑：校园模型都有了，是不是还可以做个校园开放世界游戏？哪些地方能走、什么地方可以躲着等人，这时还得给场景补上游戏逻辑。到这里，他再次承认这个小程序确实可以工作。

### 10:20–11:23　高铁一断网，刚才的“能用”就得改口

投屏回到“它完全可以工作”的那页。老师立刻接上一句相反的话：不，把它当成产品就不能这么说。课堂上玩一两轮，可能碰巧一次都没出事；那次列车上已经跑了相当久，有些中间结果了，网络一断，进程当场退出。

那一版小程序既没保存会话，也没有恢复入口，连请求断了再试一次都没写。中间文件可能还在，但“刚才做到哪一步，下一轮应该给模型看什么”没有跟着保留下来。他要么另开一次、重新交代怎么接着做，要么干脆叫它从头再来。刚才大家看到的是地图成品，这里的崩溃是高铁上的经历，不是讲台上的程序刚刚崩了一次。

原来的循环其实悄悄要求网络和服务一直可用。把它放到真实用户手里，这个要求守不住。要让长任务经得起中断，复杂性就从这里冒了出来。

### 11:23–12:42　加一句“失败就重试”，到底隔多久？

老师先让大家回想平时用 Coding Agent 见过的重连提示。即便先假定操作可以重试，也马上要定超时：在离服务很近的数据中心里发请求，与隔着很长、很不稳定的链路使用同一个服务，正常要等的时间就不一样。〔网络环境举例节述，只保留时延与可靠性的差异。〕

再问下一次等多久。刚等了一秒，还是不通；紧接着每秒试一次，很可能一直撞上同一场故障。网络课学过的指数退避在这里就派上用场了：等一秒，再等两秒、四秒、八秒，间隔渐渐放长。有时断的是现实里的设备，重新启动就得两三分钟。课堂拿这些数字说明等待尺度的差别，没有给所有 API 定一张固定重试表。

### 12:42–14:34　手机没收到结果，机票到底买成没有？

老师让 AI 先补了一页可能的麻烦，但他自己接着讲的是订单。手机发起支付，服务端收到了，还得去跟别的系统确认。假设你在淘宝下单，或者买一张机票，钱和银行、航空公司那边都已经结算了，难道能让这些参与者一直等到手机收到了答复，才算这笔业务结束？

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">API 中断，应该怎么办？</h4><time class="recording">12:55</time></header>
<div class="slide-copy">
<p class="class-note">本页列的故障分类、移文件例子和延伸阅读是模型扩写。课堂从请求中断谈起，不是一次文件移动故障的实录。</p>
<h5>先弄清楚发生了什么</h5>
<ul>
<li><span class="aigc">暂时断网、服务限流：保留进度，有限重试。</span></li>
<li><span class="aigc">输入损坏、权限不足：需要改变条件，原样重试没有用。</span></li>
<li><span class="aigc">执行结果未知：<strong>没收到结果，不等于没有执行。</strong></span></li>
</ul>
<h5>“接着做”会不会变成“再做一遍”？</h5>
<ul>
<li><span class="aigc">例如：文件已经移动，但工具结果还没来得及记录，进程就崩了。</span><ul>
<li><span class="aigc">恢复后先核实实际状态；不能直接重放有副作用的操作。</span></li>
</ul>
</li>
<li><span class="aigc"><a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS 的重试设计经验</a>：可靠性不只是“失败后再试一次”，还包括“不多做一次”。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜中断、结果未知与幂等性</summary>
<p>不过，前一个版本很快用实际故障反驳了“它完全可以工作”：网络或者模型服务中断，程序就直接断了。原来，它悄悄假设了每次请求都能顺利结束。</p>
<p>如果需求只是“在网络正常时演示一次”，这个假设或许可以接受。如果需求是“让用户把真实工作交给它，遇到中断也能接着做”，故障处理就是问题本身的一部分。这里的本质复杂性（essential complexity），来自我们对产品行为的要求。把主循环写得更短，不会让网络变得永远可靠。</p>
<p>“失败就重试”也没有听起来那么简单。暂时断网、服务限流，可以保留进度并有限重试；输入损坏、权限不足，原样再来几遍通常没有帮助。更麻烦的是结果未知：<strong>没有收到成功消息，不等于操作没有执行。</strong> 假设文件已经移动，工具结果还没来得及记录，进程就崩溃了。恢复时若直接重放，可能再次移动、覆盖文件，或者误把“原文件不存在”当成另一个错误。</p>
<p>幂等性（idempotency）就是处理这类问题的重要工具：同一个逻辑操作重复提交，不应产生额外的业务效果。比如用稳定的操作标识识别重试，记录已执行的结果，并让重复请求得到相应回复。记录标识和执行修改还必须协调好，不能留下“记录说做过，实际上没做”或相反的缝隙。<a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS 的重试设计经验</a>讨论了这种接口设计。对 Agent 来说，“接着做”必须建立在对实际状态的判断上。</p>
</details>
</section>

从服务端看，它可以有一整套措施完成订单；偏偏从手机看，点下去之后就断网了。界面先转圈，接着怎么办？不能让应用崩掉，也不能替服务端宣布失败。到了这里投屏短暂变暗，又切到 dsh，老师停了一下问了声还好吗，继续强调这个容易漏掉的答复：**我现在不知道。**

可能下成了，也可能没下成；没有跟服务端同步的客户端，暂时不能从两者中选一个。这个“未知”说的是客户端掌握的信息。把网络错误直接翻译成“没有买到”，就会鼓励用户再下一单。老师随后退回课件，这不是一场真的购票演示。

### 14:34–16:09　让老板挑一个要对标的产品，会列出多长的需求？

把课上的小程序往办公产品推一步。一个人可能同时开好几个工作目录，那就要有地方看项目、切项目。换了项目，可用的工具、Skills 也会变。工具要在什么范围内运行，什么时候应该停下来问用户能不能做？平时看到的沙箱和审批弹窗，都是有人把这些问题做成了产品。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">需求可太多了</h4><time class="recording">14:56</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原页另附文件。</strong>《办公 Agent 产品需求规格说明书》是内嵌的 Markdown 附件，共 14 节。此处保留课件正文；下文对照现场选读规格，不把产品目标当成 dsh 实测值。</p>
<h5>围绕 Agent 的能力</h5>
<ul>
<li>项目、工具、Skills、沙箱和权限……</li>
<li>上下文压缩、记忆、索引……</li>
<li>用户交互、文件编辑……</li>
<li>远程访问、App 同步、备份和恢复……</li>
</ul>
<h5>办公 Agent 产品需求规格说明书</h5>
<ul>
<li><span class="aigc">执行控制：排队、暂停／停止、中途改要求、预算与用量。</span></li>
<li><span class="aigc">交付与验收：可编辑产物、版本、来源、检查、部分完成。</span></li>
<li><span class="aigc">隐私与诊断：账号隔离、外部指令隔离、数据外发、脱敏反馈。</span></li>
<li><span class="aigc">使用体验：响应与停止时限、平台与格式兼容、键盘可访问性。</span></li>
</ul>
</div>
<details><summary>附录 · 规格书节选｜“搭档”怎样验收中途停机</summary>
<p class="class-note">以下是第 6 页内嵌的《办公 Agent 产品需求规格说明书》1.0（2026 年 10 月 18 日）节选。省略其余条目。编号按附件，非官网讲义段号。</p>
<h5>FR10 暂停 停止与恢复</h5>
<p>用户可以暂停任务、恢复暂停任务，或停止任务。暂停后保留检查点且不启动新步骤；停止后保留已产生的结果和记录，任务进入“已取消”。取消并不自动撤销已经发生的文件操作，用户可另行发起恢复。</p>
<p>客户端关闭、进程异常或设备重启后，应在下次启动时恢复任务列表和已保存检查点。对于执行结果不明确的写入，应先核实实际状态，不得直接重放操作。重新运行已经完成或取消的任务，应创建关联的新任务，保留原记录。</p>
<h5>FR11 失败处理与重试</h5>
<p>网络暂时失败、服务限流等可恢复错误允许自动重试，每个步骤最多自动重试两次，并显示状态。权限不足、输入损坏、目标不存在等错误应直接给出处理入口，避免无效循环。</p>
<p>重试读取和计算不得额外修改源资料；重试写入必须先确定上一次是否成功。相同输入和工具结果连续三次没有产生进展时，应停止该路径，说明阻塞原因和可选处理方式。</p>
<h5>AC08（对应 FR10、FR11、NFR05、NFR06）</h5>
<p>在文件写入前、写入后但记录确认前分别模拟崩溃</p>
<p>重启后核实实际结果；不重复移动、不重复生成同一版本、不丢失源文件、不把半成品标为完成</p>
</details>
<details><summary>附录 · 讲义原文｜可交付的周报和真正的暂停</summary>
<p>可靠恢复只是需求清单的开头。用户还会要求项目管理、工具和 Skills、沙箱和权限、上下文压缩、记忆和索引、文件编辑、远程访问、App 同步，以及备份和恢复。Skills 是可复用的任务流程和操作知识；沙箱则限制代码与工具能够接触的资源。每增加一种能力，都会出现新的状态与边界。</p>
<p>以课程中的办公 Agent 需求规格说明书为例，用户说“把本周项目记录整理成周报”，期望的是找到资料、核对内容、生成可以继续编辑的文件。只在聊天框里输出一段建议，还不能算完成。生成了文件也不够：它能否打开，是否包含要求的内容，数字与来源有没有核对，哪些地方还缺资料，都属于交付。</p>
<p>执行过程中，用户还可能改变主意。“补充这个文件”“暂停一下”“不要修改原件”“先把已经完成的部分给我”，分别意味着什么？暂停通常要保留进度并停止发起新步骤；取消之后，已经完成的文件修改不会自动消失；恢复则要检查外部文件是否发生变化。一个“停止”按钮的背后，已经有一组需要讲清楚的状态迁移。</p>
</details>
</section>

老师编了一段老板布置任务的情境：打听一下哪款面向普通用户的 Agent 卖得好，假定选中了 WorkBuddy，那就照这个方向做一款。这里不是在公布销售排名。他请模型代拟需求，点开课件里的附件，屏幕换成长长一份纯文本，又放大字号向下滚。原本只想写一条消息，现在先要回答：普通用户拿它办的究竟是哪件事？

### 16:09–17:10　“周报我写好了”算不算交付？

模型先拟了典型场景。老师在开头选中一段：文件夹里放着这一周的项目记录，要整理成周报，把延期的事列出来，还要交一份 Word 文件。用户要拿走的是那个文件，不是聊天框里一句完成声明。

<figure class="demo" id="d05" data-time="16:20" title="选中周报需求，后面还有交付条件">
<img src="assets/screen/d05.webp" width="718" height="291" alt="《办公 Agent 产品需求规格说明书》开头列出版本 1.0、代号“搭档”，并说明仅有聊天文字不算交付。" />
<samp>把这个文件夹里的本周项目记录<strong>整理成周报</strong>，列出延期事项，生成 Word 文件。</samp>
</figure>

这种事下周还要做，于是有了查历史、复用任务、记住模板与偏好；运行起来要知道预算和用量，换账号要管数据，读进来的外部内容不能一概当成命令，出了问题还得能反馈、诊断。页面在这些条目间快速下滚。

<figure class="demo" id="d06" data-time="16:37" title="滚到暂停、恢复与重试条款">
<img src="assets/screen/d06.webp" width="721" height="291" alt="规格书 FR10 区分暂停和停止，要求对不明确的写入先核实；其下为 FR11，可恢复错误才允许有限重试。" />
<samp>对于执行结果不明确的写入，应<strong>先核实实际状态</strong>，不得直接重放操作。</samp>
</figure>

屏幕经过执行控制那几条时，可以对照前面的机票：对于写入结果不明的任务，规格要求先查实际状态。这里是附件上的验收要求，老师没有逐字念，也没有在 dsh 上演练断电恢复。功能列表还没到底，后面又有一批关于时限、可靠性等非功能要求。

### 17:10–17:55　MVP 的一次失败能替你找出什么？

如果把这一长串要求原封不动交给 Agent，说“请全部实现”，老师担心会堆出一大批看似做完、很难继续改的东西。它很愿意完成眼前交代的任务，却不一定会停下来替你猜下一版的产品会变成什么。投屏一度又经过前面的故障页，随后是这张小循环图。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">一个小循环，被真实世界包围</h4><time class="recording">17:32</time></header>
<div class="slide-copy">
<figure class="art" id="p07-art" title="每条要求都在改变最小循环"><img alt="左图从上下文调用模型，有请求就执行工具、将结果放回上下文，否则回答用户、结束本轮。右边依次是恢复、暂停与改需求、权限、预算、验收和同步六种要求。" height="650" src="assets/slides/p07.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜预算、权限与多设备进度</summary>
<p>类似地，预算不是界面右上角的一个数字。模型请求、工具调用和执行时间要计量，到达限制后要有明确行为。权限也不能只写进提示词：读取一个目录、修改其中的文件、把内容发给外部服务，是不同的动作。网页或文档里出现的命令，只是待处理资料，不能自行变成新的用户授权。</p>
<p>历史与同步还会把问题拉长：关闭窗口后任务是否继续？重启之后怎样恢复？两个设备看到的是不是同一个进度？一份产物被用户手工修改后，再从旧检查点恢复，应该保留谁的版本？这些要求彼此交叉，不能靠每个按钮各写一份状态来解决。</p>
<p>最小 Agent Loop 仍然重要，它让我们看到能力的核心。但周围这些要求不会因为核心简洁就消失。处理需求时，重复保存状态、到处复制恢复逻辑，又会引入附带复杂性（accidental complexity），也就是实现方式额外制造的麻烦。软件工程要做的，是让复杂性有合理的位置，让一类问题可以统一处理，而不是每增加一个功能，就把整个循环重新改一遍。</p>
</details>
</section>

所以做一个 MVP 和做一个能长期交付的产品，目的并不一样。把最小版本带上高铁，原本藏着的“服务不会断”就被检验了一次。这个假设被推翻，比多演示一次顺利跑通更能告诉你下一版少了什么。

## 当项目列表变成了一群同事

### 17:55–19:16　五十万行代码交付了，老板却说下版做成群聊

把情境再往后推。假定那份办公需求真的做完了，写了五十万行代码，已经上线。偏偏这时另一种交互火起来，老师翻到 Grok Bot 的界面。

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">Agent Harness: 需求的改变</h4><time class="recording">18:10</time></header>
<div class="slide-copy">
<h5>Grok Bot 火了</h5>
<ul>
<li>之前的需求全崩了 😂</li>
</ul>
<figure class="art" id="p08-art" title="一个入口，多种助手"><img alt="Grok Bot 界面左侧有 Master Bot、Claude Code、Morning Paper、Kid’s Daily News 和 Codex。选中 Morning Paper，右侧可见论文介绍与 GitHub Trending。" height="1064" src="assets/slides/p08.webp" width="1600"/></figure>
</div>
<details><summary>附录 · 讲义原文｜从一次任务到持续服务</summary>
<p>需求不只是越列越长，还会换方向。</p>
<p>课堂以 Grok Bot 的走红引出这种变化：界面里不再只有一次性的问答，而是出现“论文晨报”“每日新闻”“编程助手”等不同身份和用途的 Bot。用户开始期待持续工作的助手、定时任务，以及不同助手之间的协作。原来围绕“打开一个项目，发起一次编码任务”组织起来的产品设想，就需要重新审视。</p>
</details>
</section>

原来左边是项目，右边根据正在处理的东西切换视图，例如演示文稿。现在干脆把 AI 当成一个个同事，每个有自己的身份和记忆。可以拉两个人进群一起做事，也可以对其中一位说，以后每天到了某个时间就去办某件事。入口从“我打开哪一个项目”变成了“我把事交给谁”。

老板只用说一句“下个版本就照它来”，原来非常详细的界面需求就失去了根基。老师拿改三次需求就能把程序员折腾垮的笑话打趣。这里的五十万行是假设，不是对屏幕上任何一个仓库的统计。

### 19:16–21:10　大厂还在对齐，为什么已经有人做出了 Bot？

前一版跑得快、功能完成度高，不能证明下一版容易改。如果团队选择的是对确定的需求做高质量交付，架构往往也会围着这套需求收紧。等交互方式整个换掉，产品、开发、交付各方不得不重新谈清楚。老师把这种过程戏称为一串“拉通、对齐”，随即解释，这里面确实有交付质量的代价。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">Agent Harness: 需求的改变</h4><time class="recording">19:40</time></header>
<div class="slide-copy">
<p class="class-note">图中既有执行者的报告，也有审阅者提出的反例。它是课件示例，不是课堂现场运行测试的结果。</p>
<ul>
<li>大厂开始疯狂拉通对齐闭环沉淀复用 v.s. <a href="https://github.com/Nothing1024/dsh-bot">dsh-bot</a> 秒发</li>
</ul>
<figure class="art" id="p09-art" title="执行、审阅、改进接力"><img alt="dsh-bot 界面在第 1/2 轮，改进正在发言。用户指定三人依次处理；执行报告测试结果，审阅指出工具栏外观回归等问题。" height="1304" src="assets/slides/p09.webp" width="1600"/></figure>
</div>
<details><summary>附录 · 讲义原文｜角色接力复用了什么</summary>
<p>“之前的需求全崩了”，是一句夸张但贴切的感叹。底层模型未必换了，用户理解产品的方式却变了。大型团队可能开始重新划分职责、调整路线、拉通对齐；而 dsh 的扩展生态很快出现了 <a href="https://github.com/Nothing1024/dsh-bot">dsh-bot</a>。它提供不同 Bot 的配置、定时例程和相互通信，课堂中的协作界面还让“执行”“审阅”“改进”三个角色围绕同一项工作接续发言。</p>
<p>这个对照关心的是变化的成本。新需求出现时，能否复用已有的会话、模型执行和工具能力，再组织出新的交互方式？还是必须从产品入口一路修改到最深处的循环？</p>
</details>
</section>

反过来看，dsh 上很快就有不止一位开发者做出了 Bot 方案。老师先说明自己没有安装眼前这一款，接着回翻上一张，再翻回来比对：能设好几个 Bot，能拉进一个群，甚至群的图标都做得很像。他说的“像素级复刻”是在看两张界面，并不是现场跑了一套兼容性测试。

老师自己还有另一种不满意：面向普通人的产品如果把设置藏起来，他这样的程序员可能恰好想拿到 YAML 配置，直接改提示词。反过来，多数用户并不愿意先学怎么写提示词。要不要把这些选项都摆出来，本来就没有一个让所有人都满意的答案。

### 21:10–22:11　再换个视角：我能不能只找 CTO？

既然界面能换，为什么一定要做出另一个聊天列表？老师回到开头画的那棵树，设想一个多 Agent 的交付看板。自己现在升成 CEO，只跟项目组或 CTO 说一声，下面各层再把工作分下去。

<figure class="demo" id="d07" data-time="21:45" title="从分工树回到同一份仓库">
<img src="assets/screen/d07.webp" width="251" height="100" alt="黑板上层层分工的树，最上端标 CTO；右侧画成圆柱体的 repo 与下面领取任务的人相连。" />
<samp>CTO　·　task　·　repo</samp>
</figure>

那左边就可以按部门展开，缩小聊天区，让人在一个视图里看到谁管哪一组。老师笑说这还能提供一点坐在老板办公室里的情绪价值。板书还是先前的分工树，讲的是有开发者可以去试的想法，并没有再切出一套已经做好的组织管理系统。

### 22:11–23:27　为什么第一个提交就在谈微内核？

时间退回到 2026 年 6 月 10 日。那时已经有 Claude Code、OpenCode、CodeBuddy 等产品。老师还提到他后来了解到的情况：外观和用户群不同的 WorkBuddy、CodeBuddy，可以共享底下的 Agent 编排。这就更值得问了：如果界面不是最先该决定的东西，一个新项目先决定什么？

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">回到 2026 年 6 月 10 日 22:57</h4><time class="recording">22:30</time></header>
<div class="slide-copy">
<h5>主流产品</h5>
<ul>
<li>Claude Code, OpenCode, Trae, CodeBuddy, ...</li>
</ul>
<h5>一个神秘的项目启动了</h5>
<ul>
<li>Initialize repo with README, AGENTS.md, and CLAUDE.md symlink</li>
<li>Link MVP requirement analysis and microkernel architecture docs in AGENTS.md</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜第一批提交固定了什么</summary>
<p>把时间拨回 2026 年 6 月 10 日 22:57，DeepSeek Harness 的仓库刚刚建立。最初的提交创建 README、AGENTS.md 和 CLAUDE.md 符号链接，随后把最小可行产品的需求分析与微内核架构文档接入开发入口。当时已经有 Claude Code、OpenCode、Trae、CodeBuddy 等不同形态的编码工具。这个项目从起点就在面对同一个问题：今天可以选定一组需求，但怎样为明天的变化留下空间？</p>
</details>
</section>

看时间，22:57，老师笑说这不是快到晚上十一点了吗。再看仓库里有什么：README、给 Agent 读的项目说明、让不同工具都能找到说明的符号链接。连“同一份项目约定怎样让几个不同的 Agent 看懂”都会成为一项需求。

真正引人注意的是紧接着的记录：除了 MVP 的需求分析，已经挂上了微内核架构文档。东西还没有造出来，第一天就想做个操作系统，老师形容它是想“造航母”。那究竟先造什么，才能留得下刚才那些后来才出现的变化？

## 架构确定下来，哪些事省了，哪些事更难了？

### 23:27–24:57　从需求书的名词出发，很快就能画出一套架构

回到那份办公需求书。假如现在请 Agent 帮忙设计架构，它的注意力自然会落在纸上这些名词上。既然规格里有“工作区”，很可能先给工作区做一个类；总得说清这个类和系统里别的东西怎么来往，设计才算交差。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">架构：没有免费的午餐</h4><time class="recording">24:00</time></header>
<div class="slide-copy">
<p>架构是 “受限” 和 “自由” 之间的平衡。</p>
<h5>“在架构下” 意味着牺牲了什么？</h5>
<ul>
<li>操作系统上的进程：<span class="aigc">不能任意控制硬件、访问其他进程的内存</span></li>
<li>高级语言程序：<span class="aigc">接受语言的表达规则，把部分控制权交给编译器和运行时</span></li>
<li>LAMP (Linux, Apache, MySQL, PHP)：<span class="aigc">把业务放进 Web 请求、应用逻辑、关系数据库的分工</span></li>
<li>Event sourcing：<span class="aigc">不能随意覆写状态，变更必须通过记录事件表达</span></li>
</ul>
<h5>得到了什么？</h5>
<ul>
<li>干净、解耦合、容易理解和维护的代码<span class="aigc">——前提是边界划分与需求吻合</span></li>
<li>复用框架带来的基础设施工具 (测试、日志……)</li>
<li><span class="aigc">共同的接口和约定：团队可以分别开发，模块可以替换</span></li>
<li><span class="aigc">把一类问题交给基础设施统一解决：隔离、优化、恢复，不必每个业务重写一遍</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜约束、便利与抽象泄漏</summary>
<p>架构是“受限”和“自由”之间的平衡。“在某个架构下开发”意味着接受它的表达方式、接口和边界。你不能随意做所有事情，但也因此获得一批不必自己重写的能力。</p>
<p>这些例子共同说明：边界与需求吻合时，我们得到解耦、复用、可测试性，以及团队共同理解的接口；假设改变时，被隐藏的细节重新影响上层，这就是抽象泄漏。架构开始成为阻力，往往不是因为它突然“变坏”，而是它替我们固定下来的选择不再合适。</p>
</details>
</section>

老师在黑板上顺着画：工作区里可以找到 Session，也就是一次会话。会话把聊天输入交给 Agent，Agent 运行自己的循环、使用工具，把结果或者画出的画布放回会话。还得选个地方长期保存会话，于是添上数据库。没有哪个局部决定显得很奇怪，这也是实际团队经常会用的办法。问题在于，画出这些框和箭头的同时，我们还答应了哪些以后不容易改口的事？

### 24:57–26:14　为什么第一天就能并行开发，换需求时却处处要改？

无论是刚才那种按产品拆模块的架构，还是 dsh 的架构，都绕不过同一笔交换。接口一旦定好，开发工作区的人不用先读完整个 Agent 循环，只要知道自己能向会话交什么、会得到什么。知道得少一点，反而可以同时干活。

<figure class="demo" id="d08" data-time="25:38" title="从需求逐项画出工作区、会话和 Agent">
<img src="assets/screen/d08.webp" width="233" height="137" alt="板书从左侧的需求连到工作区，再把会话、执行者与保存结果的位置画成相连的框和箭头。" />
<samp>需求　·　工作区　·　Agent</samp>
</figure>

这也是为什么第一天分好边界，马上就能派很多子 Agent 去各自实现一块。可如果现在变成先找一个人、再把他拉进群，原先理所当然的“从工作区进入会话”就可能处处需要例外。为了办一件看起来很普通的事，每个模块又得知道别的模块藏起来的细节。老师把这种情况叫作抽象泄漏。那就倒过来，干脆把限制放到最少，行不行？

### 26:14–27:30　只规定大家靠消息通信，算不算有了架构？

老师把刚才几个模块改画成彼此独立的进程。工作区是一个，Session 是一个，Agent 和 UI 也各是一个。相互之间不碰对方的内部变量，只传消息。现在图很干净，想说什么都行。

课堂上出现了一个说法：“这就是 Actor Model。”老师接了一句“说得好”，承认完全可以这么实现。他随即追问：消息怎么管？

<figure class="demo" id="d09" data-time="27:18" title="只有几个进程和箭头，还缺什么？">
<img src="assets/screen/d09.webp" width="186" height="74" alt="黑板上几个独立的方框以消息箭头相连，下方有 process、session、agent、UI 等标记。" />
<samp>process　·　session　·　agent　·　UI</samp>
</figure>

如果约定工作区只能经某个 API、某条会话消息队列把输入交给 Agent，即使很受限，开发者至少知道从哪里接、往哪里送。换成任何时候可以给任何人发任何消息，这些决定一个没少，全留给了写各个模块的人。老师说这种架构“没有用”，针对的是拿一个通用通信办法代替了本系统真正需要的约定，不是在否定 Actor Model。

### 27:30–29:03　操作系统给的自由，为什么上层还要主动放弃？

老师让大家带着这副眼光去看平时用的每一层系统。操作系统把进程做得很通用，正因为它不该替上层决定你要写浏览器、Coding Agent 还是虚拟机。可拿到一个进程以后，到底用什么语言开发，还得自己选。人们光为这件事就能争几十年，老师念书时“PHP 是最好的编程语言”还是个流行的梗。

上移一层，选 C 可以更贴近机器，什么时候取得、释放某块内存，控制得很细；相应地也可能出现泄漏，许多麻烦得自己处理。换成替你管理更多事情的语言，一些本来自由的决定就交给了别人。没有一个位置能把两头的好处同时拿满。接着，他把这个尺度从一门语言扩大到一整套建站方法。

### 29:03–30:00　从一台服务器开始，哪里会先成为瓶颈？

Linux、Apache、MySQL、PHP 组合起来就是 LAMP。老师拿 WordPress 举例：在很长一段时间里，要搭一个网站，有现成的系统、Web 服务、数据库和语言配合，非常合适。

可如果沿用最初那种单机组织方式，想把服务做给一亿、十亿人呢？原先可以放心交给单机数据库的部分可能先撑不住，只好分库分表；再往后，前面的服务器也得拆。拆开以后，应用不得不关心本来由一台机器包办的事。老师这里是把规模不断放大的思想实验，不是在给 WordPress 测一个用户数上限。

再换一种听起来很干净的架构：把发生过的事一件件往后记，人看到的东西都从这些事实推导出来。这就是 Event Sourcing，事件溯源。

### 30:00–31:28　教务员有个必须特批的例外，能不能只改毕业状态？

从历史计算现状，先有个实际成本：历史很长时，既要算对又要算得快，不像直接读一个字段那么简单。老师接着编了个带点荒诞的情境：一位按通常规则还不能毕业的同学，教务员偏偏要让他毕业。现实业务有时真会冒出常规规则没覆盖到的例外。

如果唯一可信的东西是历史，只把屏幕上的“未毕业”改成“已毕业”有什么用？下一遍从原记录推导，结果又会变回去。这套系统得承认有“特批毕业”这么一件事，还得规定计算毕业资格时怎么解释它。如此一来，什么时候、谁提交了这条例外也能查到，事后就很难再用“不知道当时怎么回事”搪塞过去。

不能随手覆盖现状，换来的正是追溯和审计，历史保存得足够完整时，还能回看过去某个版本的状态。老师说这件事有意思，也提醒大家注意这笔交换。

### 31:28–33:03　一个合适的答案为什么会过期？

只要一台机器还足够，LAMP 可以是很省事的答案。换个规模，原来省掉的决定又会找上门。判断一个架构是否方便，总得连同它假设的环境一起说。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">架构的假设，也有有效期</h4><time class="recording">31:44</time></header>
<div class="slide-copy">
<p>架构与需求吻合时，就是便利；假设改变时，抽象开始泄漏，架构就成为阻力。</p>
<h5>社会不断打破旧假设</h5>
<ul>
<li>人类社会的进步导致旧系统做出的假设不断被打破</li>
<li>新产业诞生，旧产业消亡</li>
<li>人才的流转、阶级的流动</li>
</ul>
<h5>电力改变的不只是动力源</h5>
<ul>
<li><span class="aigc">蒸汽工厂：机器布局受传动轴、皮带约束；独立电机让设备可以按生产流程重新排列。<a href="https://gwern.net/doc/economics/automation/1990-david.pdf">David, 1990</a></span></li>
<li><span class="aigc">沿用旧厂房布局，也能用上电；重组设备与生产流程，才能进一步兑现新技术的收益。</span></li>
<li><span class="aigc">旧假设会固化在厂房、岗位、流程和投资里；技术已经变了，组织可能还在围着“传动轴”转。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜组织中的架构假设</summary>
<p>从架构向外看，产业和组织也在使用某种“架构”：岗位怎样分工，流程怎样审批，谁掌握客户与信息，哪些事情值得投入成本。它们同样建立在一组假设上。</p>
</details>
</section>

老师把这个说法类比到社会里的新旧更替。需求、技术和组织方式变了，有行业兴起，也有原来熟悉的工作消失。有人得换位置，有人由此获得以前没有的机会。他从自己经历过、而同学们可能只听过的国企改革，谈到房地产市场的变化，又谈到互联网、云计算和 AI 的几波浪潮。

他说，许多变化要在自己身边经历几次才有切身的感受。原先很好用的办法为什么突然成了阻力？因为使它成立的那些条件不再是原来的样子。课件另用电机和传动轴作了补充类比，课堂没有沿着那段文字逐行讲。

### 33:03–33:21　只用了十几秒翻过的五页，哪些留给课后？

AI 如果把这种更替再加速，接下来也许会更有意思。老师说到这里，接连向后翻，又回翻了几页，说明这些材料是 AI 帮忙补的，有兴趣可以回去看幻灯片。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">AI：产业的超级加速器</h4><time class="recording">33:06</time></header>
<div class="slide-copy">
<p class="class-note">紫字区分了一项客服研究和对产业的推演。课堂没有在这里逐项说明统计口径。</p>
<h5>已经观察到的变化</h5>
<ul>
<li><span class="aigc">一项覆盖 5,172 名客服人员的研究：AI 辅助使每小时解决的问题数平均提高 15%，收益因经验而异。QJE, 2025</span></li>
<li><span class="aigc">任务的成本与技能门槛正在改变；从一个任务的提效，到整个产业的重组，中间还有组织与流程。</span></li>
</ul>
<h5>推演：当搜索、表达、试错变便宜</h5>
<ul>
<li><span class="aigc">过去不划算的小需求变得值得满足：给一个班写工具、给一种设备做定制界面，供给和需求一起扩张。</span></li>
<li><span class="aigc">实现更快，需求也更快改变：“需求稳定、开发昂贵”的旧假设开始松动，固定流程可能成为新的等待点。</span></li>
<li><span class="aigc">瓶颈可能移向验收、信任与物理执行：方案能批量生成，谁来判断对不对，谁来把它做出来？</span></li>
<li><span class="aigc">新人更容易跨过部分技能门槛；掌握数据、客户和分发渠道的人也可能扩大优势。产业、人才与阶层会重新流动，收益如何分配仍取决于组织和制度。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜什么值得开发，谁来验收</summary>
<p>如果实现一个小工具要几个月，很多个人需求根本不会进入开发计划。假如 AI 让表达、搜索和试错便宜很多，给一个班写工具、给某个设备做专用界面，就可能突然值得做了。供给方式改变，也会催生原先没有被表达出来的需求。</p>
<p>沿着这个变化推演，过去“需求相对稳定、实现相对昂贵”的组织方式，可能开始把大量时间花在等待审批和交接上。瓶颈也可能转移到验收、信任和物理执行：方案容易生成了，谁来判断它是否正确，谁来把它落实到真实世界？</p>
<p>这也是“AI 是产业的超级加速器”所包含的更大判断。新产业诞生，旧产业衰退，人才和社会阶层随之流动；有人更容易跨过技能门槛，也有人因为掌握数据、客户和渠道而扩大优势。这些是值得警惕和探索的可能方向，不能从一次成功的代码生成就推导出确定的社会结局。对工程师来说，眼前可以做的，是不断检查：自己的系统和组织还在依赖哪些已经松动的前提？</p>
</details>
</section>

下面几页是原片里真实闪过的画面，所标的是看得见这一页的时刻。进程、高级语言、LAMP、事件溯源都已在前面谈过，**这里没有再讲一遍课件中的具体案例**。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">操作系统：进程的自由有边界</h4><time class="recording">33:13</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻过，未逐条讲授。</strong>本页到第 17 页是给同学课后读的扩写。</p>
<h5>接受隔离，获得“自己的机器”</h5>
<ul>
<li><span class="aigc">约束：在自己的地址空间里执行，通过系统调用申请资源；不能想改谁的内存就改谁的。</span></li>
<li><span class="aigc">便利：编辑器、编译器和播放器同时运行；一个进程的非法访存可以被终止，而不直接改坏另一个进程的地址空间。</span></li>
</ul>
<h5>当“内存够用”的假设被打破</h5>
<ul>
<li><span class="aigc">程序逻辑没变，活跃数据却放不进物理内存；启用交换时，频繁换页可能让机器忙于搬数据。工作集与抖动</span></li>
<li><span class="aigc">本机能跑的程序，放进有限额的运行环境却被杀掉：Linux 的 <code>memory.max</code> 达到上限且无法回收时，会触发组内 OOM。<a href="https://docs.kernel.org/admin-guide/cgroup-v2.html">内核文档</a></span></li>
<li><span class="aigc">独立地址空间隐藏了地址映射，物理资源的容量和竞争仍会进入程序的性能与可靠性。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜进程隔离与资源竞争</summary>
<p>操作系统中的进程就是一个熟悉例子。普通进程在自己的地址空间里运行，通过系统调用申请资源，不能任意修改别的进程的内存。接受这些限制，编辑器、编译器和播放器才能同时运行，一个程序的非法访存也不至于直接改坏另一个程序的数据。操作系统替我们组织隔离、调度和资源访问。</p>
<p>但“仿佛拥有自己的机器”，并不等于真的拥有无限资源。当活跃数据放不进物理内存，频繁换页会让程序慢下来；多个程序竞争 CPU 和磁盘，也会互相影响。独立地址空间隐藏了地址映射，却没有消灭物理资源的容量和竞争。想解释性能问题时，我们仍要走到抽象背后。</p>
</details>
</section>

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">高级语言：内存管理交出去之后</h4><time class="recording">33:14.4</time></header>
<div class="slide-copy">
<p class="class-note"><strong>闪过后又回翻。</strong>33:14.4 与 33:16.8 可见本页，未逐条讲授。</p>
<h5>以 Java 等托管语言为例</h5>
<ul>
<li><span class="aigc">约束：按语言的对象、类型与引用规则写程序；对象布局和回收时机主要交给运行时。</span></li>
<li><span class="aigc">便利：实现课程论坛时，专注帖子、评论和业务规则，不必逐个决定对象何时 <code>free</code>。</span></li>
</ul>
<h5>从“算得对”到“必须及时响应”</h5>
<ul>
<li><span class="aigc">论坛加入实时互动：突然大量创建短命对象，GC 的暂停与 CPU 开销可能进入用户可感知的延迟。</span></li>
<li><span class="aigc">降低暂停、提高吞吐、减少内存占用，是需要权衡的目标；调一个参数不能保证同时改善三者。<a href="https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html">HotSpot GC 调优</a></span></li>
<li><span class="aigc">业务代码仍然正确，却要重新理解分配速率、活跃对象和堆大小——运行时隐藏的成本又回到了开发者面前。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜垃圾回收与延迟</summary>
<p>高级语言也作了类似交换。以 Java 这样的托管语言为例，程序员接受对象、类型与引用的规则，把对象布局和垃圾回收交给运行时。写课程论坛时，可以集中处理帖子和评论，不必逐个判断对象何时释放。但如果论坛加入低延迟互动，垃圾回收的暂停与 CPU 开销就可能进入用户体验。降低暂停、提高吞吐、减少内存占用之间有取舍，运行时隐藏的成本又回到了开发者面前。<a href="https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html">HotSpot 的垃圾回收调优说明</a>明确讨论了这些目标。</p>
</details>
</section>

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">LAMP：从表单网站到在线协作</h4><time class="recording">33:14.8</time></header>
<div class="slide-copy">
<p class="class-note"><strong>闪过后又回翻。</strong>33:14.8 与 33:17.2 可见本页，未逐条讲授。</p>
<h5>请求、业务、数据，各司其职</h5>
<ul>
<li><span class="aigc">约束：典型表单网站把一次操作组织成“HTTP 请求 → PHP 处理 → MySQL 读写 → 返回页面”。</span></li>
<li><span class="aigc">便利：课程报名的名额检查和报名记录可放进同一数据库事务；Web 服务、持久化与备份都有现成基础设施。</span></li>
</ul>
<h5>请求要结束，协作却要一直在线</h5>
<ul>
<li><span class="aigc">新增课堂实时讨论：若用 PHP-FPM 请求一直等待消息，工作进程就一直被占用；并发上限由进程池容量约束。<a href="https://www.php.net/manual/en/install.fpm.configuration.php">PHP-FPM 文档</a></span></li>
<li><span class="aigc">可以接入 WebSocket 与消息广播，但要重新安排连接、共享状态和后台任务；Apache 本身已有 WebSocket 代理支持。<a href="https://httpd.apache.org/docs/2.4/mod/mod_proxy_wstunnel.html">Apache 文档</a></span></li>
<li><span class="aigc">再加入外部支付：数据库回滚不能自动撤销已完成的扣款。重试、去重和补偿需要业务自己定义，单库事务的边界显现出来。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜进程池和数据库事务各管到哪儿</summary>
<p>LAMP，即 Linux、Apache、MySQL 和 PHP 的组合，曾让大量 Web 应用有了直接的组织方式：接收 HTTP 请求，执行应用逻辑，读写数据库，返回页面。课程报名、信息查询等业务可以复用成熟的 Web 服务、事务和备份设施。它也鼓励我们按请求、业务与数据来划分职责。</p>
<p>可是，新增“所有人一直在线的课堂讨论”之后，请求结束、释放资源的惯常节奏就变了。假设让 PHP-FPM 的工作进程一直等消息，它就持续占用处理名额，而进程池限制了同时服务的请求数。这是从 <a href="https://www.php.net/manual/en/install.fpm.configuration.php">PHP-FPM 的进程管理机制</a>可以推得的容量约束。系统可以扩展长连接、消息广播和后台任务，但连接与共享状态需要重新安排。进一步接入外部支付时，MySQL 回滚也不会替你撤销已经完成的外部扣款。</p>
</details>
</section>

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">Event Sourcing：能回放什么？</h4><time class="recording">33:15.4</time></header>
<div class="slide-copy">
<p class="class-note"><strong>短暂展示。</strong>校园卡与汇率例子在课件和讲义中，课堂没有停下来演算。</p>
<h5>接受事件历史，获得审计与重建</h5>
<ul>
<li><span class="aigc">约束：把已发生的事实作为记录，状态由事件推导；纠错也要说明发生了什么。</span></li>
<li><span class="aigc">例如校园卡：<code>充值 100 → 消费 12 → 退款 12</code>，既能计算余额，也能回答“为什么是这个数”。</span></li>
<li><span class="aigc">便利：从同一份历史重建余额、生成流水、查询过去状态。<a href="https://martinfowler.com/eaaDev/EventSourcing.html">Event Sourcing</a></span></li>
</ul>
<h5>“重新计算”遇上现实世界</h5>
<ul>
<li><span class="aigc">重算余额可以，回放事件时再扣一次钱就错了；外部调用必须区分真实执行与历史回放。<a href="https://martinfowler.com/eaaDev/EventSourcing.html#ExternalUpdates">外部副作用</a></span></li>
<li><span class="aigc">历史外币消费不能按今天的汇率重算；需要保存当时的输入，并处理规则、事件格式的版本变化。<a href="https://martinfowler.com/eaaDev/EventSourcing.html#ExternalQueries">外部查询与代码变化</a></span></li>
<li><span class="aigc">事件保存了历史事实；重现当时的结果，还依赖解释这些事实所需的上下文。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜回放余额不等于重扣款</summary>
<p>事件溯源（Event Sourcing）则要求把发生过的事实记录下来，再从这些事实计算状态。例如，校园卡先充值 100 元，消费 12 元，再退款 12 元，最终余额与只充值 100 元相同，历史却不同。接受事件记录的约束，就能同时回答“现在是多少”和“为什么是这个数”。</p>
<p>它的边界也很明确：回放消费记录以重算余额，不能再扣一次钱；要重现历史外币消费的计算，不能偷偷换成今天的汇率。外部副作用、历史输入与规则变化仍然需要处理。<a href="https://martinfowler.com/eaaDev/EventSourcing.html">Fowler 对 Event Sourcing 的讨论</a>分析了这些问题。保存事件给了我们重建的依据，怎样解释事件仍是设计责任。</p>
</details>
</section>

投屏已经短暂翻到 MapReduce，又往前退了一次。等老师说要讲一个具体的架构变化案例，才停到下一组。

## 把计算写得受限一点，集群就能替人做更多事

### 33:21–34:44　读 MapReduce 论文，为什么先放大一段词频统计？

老师先说到了 2010 年，马上否定了这个年份，改成 **2004 年**。Jeffrey Dean 和 Sanjay Ghemawat 的这篇论文，提供了一个很具体的例子：原来由一台中心服务器包办的事情，怎样借助一群机器来做？

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">MapReduce：接受计算形式，换取集群能力</h4><time class="recording">33:23</time></header>
<div class="slide-copy">
<h5>案例：<a href="https://usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean_html/index.html">MapReduce</a></h5>
<ul>
<li>MapReduce 要求把计算组织成 <code>map → 按 key 分组 → reduce</code></li>
<li>接受这个形式，就能获得自动并行、任务调度、负载均衡、失败重试</li>
<li><span class="aigc">例如统计网站访问量：每条日志输出 <code>(URL, 1)</code>，按 URL 分组求和；某台机器坏了，就重新执行它的任务。</span></li>
</ul>
<h5>哪些细节仍要自己处理？</h5>
<ul>
<li><span class="aigc">热门 key：大量数据汇聚到同一个 reduce 调用，自动调度无法替你拆开任意的归约逻辑；可能需要预聚合或重新设计 key。</span></li>
<li><span class="aigc">外部副作用：若 map 顺手发邮件，重试可能重复发送。原论文 §4.5 就要求应用作者保证额外副作用的原子性与幂等性。</span></li>
<li><span class="aigc">“失败就重算”的便利，建立在重新执行仍能得到正确结果的约束上。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜框架重试与额外副作用</summary>
<p><a href="https://usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean_html/index.html">MapReduce</a>把这种交换表现得非常清楚。它要求开发者将计算组织成 <code>map → 按 key 分组 → reduce</code>。例如统计网站访问量，每条日志输出 <code>(URL, 1)</code>，相同 URL 的记录被分到一起，再由 reduce 求和。</p>
<p>接受这种形式，就能把切分输入、并行执行、任务调度、负载均衡和失败重试交给运行系统。程序员描述的是计算，框架负责把它放到许多机器上执行。某台工作机器坏了，相关任务可以重新调度。</p>
<p>不过，重试之所以有用，是因为计算能够按约定重新执行。如果 map 在处理记录时顺手发一封邮件，任务重试可能再发一封。原论文的副作用部分明确把额外输出的原子性和幂等性留给应用作者。再比如某个热门 key 汇聚了大量数据，框架的自动调度也不能替应用任意拆开它的归约逻辑。便利建立在限制上。</p>
</details>
</section>

投屏又短暂经过后一页，随后打开论文 *MapReduce: Simplified Data Processing on Large Clusters*。老师说文章很好读，不必先淹没在一大套分布式代码里，可以先只看这个例子。

<figure class="demo" id="d10" data-time="34:20" title="原论文把词频统计拆成两个函数">
<img src="assets/screen/d10.webp" width="361" height="202" alt="Map 逐词给出一条计数，Reduce 对相同单词的一列数求和。课堂放大的是论文的伪代码。" />
<samp><strong>EmitIntermediate(w, "1")</strong>;<br/>result += ParseInt(v);</samp>
</figure>

先用 Python 等语言里熟悉的函数式操作来想。给定一张表和一个函数，逐项映射，得到另一张表；再拿一个函数把元素不断合在一起。到了论文里的词频统计，读到一个词就送出这个词和一个 1，同一个词的一串 1 交给另一个函数累加。老师接着问，假如合并时还有一些好的数学性质，为什么一定要从第一个元素一路等到最后一个？

### 34:44–36:07　到底是谁把不同机器上的同一个词送到了一起？

比如求和有结合律，可以先算左半边、右半边，再把两个结果合起来。老师先用这个性质说明分块计算为什么有机会并行，再回到论文实际提供的约束：你交给框架 Map 和 Reduce，中间还需要按键把数据聚到一起，有分区、传输、排序这些工作。这才让每个归约函数拿到它要的那一组值。

<figure class="demo" id="d11" data-time="35:20" title="两个函数背后的调度与数据搬运">
<img src="assets/screen/d11.webp" width="493" height="358" alt="Dean 与 Ghemawat 的 MapReduce 论文图 1，输入切成五块，经多个 Map worker 把中间文件交给两个 Reduce worker，最后写入两份输出。" />
<samp>Figure 1: <strong>Execution overview</strong></samp>
</figure>

看投屏的执行图。输入切成好几份，左边的工作进程处理各自的片段，写出中间结果；右边的工作进程要从不同机器取回属于自己的部分。程序员不必给图上的每条线都手写一段传送程序。

老师把文章滚到末尾的 C++ 例子。包含框架的头文件，写类，告诉它 Map 做什么、Reduce 做什么，表面上仍像在写一个普通程序。变化在于，手上操作的已经不只是本机的指针和列表，而是一组可以分布到不同机器上的对象。

### 36:07–37:30　一百、两千和一百兆，各管哪一件事？

要在分布式文件系统上的数据里数单词，程序还得说明输入输出和任务怎么安排。老师在示例里选中几行：输出端指定了任务数，做归约的是一个加法器。同一个加法器还可以先在本地算部分和，少往外传些东西。

<figure class="demo" id="d12" data-time="36:11" title="在 C++ 示例中选中输出规格">
<img src="assets/screen/d12.webp" width="366" height="201" alt="WordCount 程序的输出设置被高亮，Reduce 任务数是 100，Reducer 类是 Adder；下方可选的 Combiner 也使用 Adder。" />
<samp>out-&gt;set_num_tasks(<strong>100</strong>);<br/>out-&gt;set_reducer_class("<strong>Adder</strong>");</samp>
</figure>

紧接着往下选，又出现一组数字。

<figure class="demo" id="d13" data-time="36:23" title="机器数和每个任务的内存不是一回事">
<img src="assets/screen/d13.webp" width="398" height="89" alt="注释说最多两千台机器，每个任务一百 MB，下面分别设置机器数以及 Map 和 Reduce 任务的内存。" />
<samp>use at most <strong>2000</strong> machines and <strong>100 MB</strong> of memory per task</samp>
</figure>

这里的 2,000 是最多使用多少台机器，100 MB 是**每个任务**的内存设置；上一处的 100 是输出端的任务数。指定这些条件以后，具体在哪台机器上跑、怎样让很多台机器把活干完，才是框架来操心的。老师在读论文示例，并没有在教室里启动两千台机器。

更重要的是出故障以后怎么办。大家在自己电脑上做大作业，常常默认机器不会突然消失；真坏了还可以去跟老师解释。要给整个互联网做索引，机器一多、作业一长，掉线或损坏就不再是能靠事后解释解决的小概率麻烦。系统必须把重新安排失败任务当成正常工作的一部分。

### 37:30–38:21　离线索引可以重算，刚到的银行订单也能等一批吗？

所以老师先说这种抽象成功了，紧接着又说它也“失败了”。前一个判断针对大规模离线任务；后一个判断针对把同一套受限的计算形式拿去套所有分布式需求。已经到来的银行订单，不能一律等这一大轮作业全部跑完再处理。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">当计算不再是一轮批处理</h4><time class="recording">37:40</time></header>
<div class="slide-copy">
<h5>Spark：迭代计算需要复用数据</h5>
<ul>
<li>批处理不够灵活：Spark<span class="aigc"> 用更一般的计算 DAG 组织多阶段处理，缓存可复用的数据集。</span></li>
<li><span class="aigc">例如反复迭代同一批训练数据：不用每轮都经外部存储交换结果；分区丢失时按依赖关系重算。<a href="https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia">RDD 论文</a></span></li>
<li><span class="aigc">新的取舍：哪些数据缓存、如何分区、内存不足时怎么办，又成为性能问题。<a href="https://spark.apache.org/docs/latest/rdd-programming-guide.html#rdd-persistence">RDD 缓存</a></span></li>
</ul>
<h5>Flink：实时需求不能等数据全部到齐</h5>
<ul>
<li>传统批处理难以满足低延迟实时需求：Flink<span class="aigc"> 让算子持续处理到达的数据，并维护状态。</span></li>
<li><span class="aigc">例如“最近五分钟的访问量”：日志会乱序、迟到；事件时间、水位线和迟到处理策略一起定义什么时候产出或修正结果。<a href="https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/">时间与水位线</a></span></li>
<li><span class="aigc">技术栈也随之重组：输入可来自 Kafka 等可重放日志；执行变成常驻算子；恢复要协调输入位置与算子状态的检查点。<a href="https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/">有状态流处理</a></span></li>
<li><span class="aigc">“等多久算完整”“保留多少状态”成为新的架构约束，性能与结果语义一起进入设计。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从缓存到水位线和检查点</summary>
<p>当需求变成反复迭代同一批数据，一轮轮 MapReduce 作业之间交换中间结果就可能成为负担。Spark 用更一般的计算依赖组织多阶段处理，并允许缓存可复用的数据。RDD，即弹性分布式数据集，可以分区存放；丢失分区时，系统根据产生它的转换重新计算。哪些数据值得缓存、怎样分区、内存不足时怎么办，则成为新的取舍。<a href="https://spark.apache.org/docs/latest/rdd-programming-guide.html#rdd-persistence">Spark RDD 文档</a>。</p>
<p>如果问题又变成“持续显示最近五分钟的访问量”，我们不能等所有数据到齐再开始。Flink 的流处理让算子持续接收记录、维护状态。但日志可能乱序，也可能迟到：按事件发生的时间统计，还是按系统收到它的时间统计？等多久才输出结果？Flink 用水位线表达事件时间的处理进度，迟到记录则需要相应策略。<a href="https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/">时间与水位线</a>。</p>
<p>变化因此不只是换一个计算 API。输入可能改成可重放的消息日志，算子长期运行，恢复时还要把输入读取位置与算子状态一起恢复到一致的检查点。<a href="https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/">Flink 的有状态流处理说明</a>展示了这组配套机制。新的需求会带着整个技术栈一起重组。</p>
</details>
</section>

老师点到 Spark 这样的计算引擎，以及面向流式数据的 Flink，还提到它们与函数式编程、事件溯源一类想法的联系。课件列出的缓存和迟到数据等细节没有现场展开。说到这是历史上的一个具体例子时，他快速向前回翻，直到“没有免费的午餐”那一页。接下来要用同样的问题打量 dsh：它究竟要求大家接受什么限制？

## 插件怎样共享一个正在工作的 Agent

### 38:21–40:13　把每个模块都变成插件，为什么还不够？

回到最早的提交。既然说要像操作系统一样做微内核，第一条原则是什么？老师请大家想想 Unix 刚诞生时还没有今天这样的桌面浏览器和图形界面。难道操作系统得事先知道将来每一个程序是干什么的，才能让它们一起运行吗？

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">设计 Agent Harness: First Principle</h4><time class="recording">38:50</time></header>
<div class="slide-copy">
<h5>Everything Is a Plugin</h5>
<ul>
<li>彻底解耦合：每个 plugin 都有私有的状态</li>
<li>但我不讲 Cordis（虽然这也是架构的一部分 😂）<ul>
<li>服务解析、依赖激活、作用域、卸载</li>
<li>就跟操作系统提供了进程生命周期和访问控制一样</li>
</ul>
</li>
</ul>
<h5>真正的难点是协同</h5>
<ul>
<li>不协同 = 没用</li>
<li>随便协同 = 没法用</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜服务、作用域与协同</summary>
<p>回到 DeepSeek Harness，它选择的第一条原则是：<strong>Everything is a plugin。</strong> 模型适配器、工具、会话日志，乃至默认的 Agent Loop，都可以作为插件组织。希望增加行为时，优先使用共同的扩展接口，而不必每次修改一个越来越大的中心程序。</p>
<p>底层 Cordis 负责服务解析、依赖激活、作用域与卸载。服务解析回答“这个插件需要的能力由谁提供”，依赖激活处理“所需能力何时可用”，作用域界定注册项在哪些上下文里生效，卸载则撤销相应的注册与监听。我们可以把这种职责类比为操作系统管理进程生命周期和资源访问，但插件框架的作用域并不等于操作系统级的安全隔离。</p>
<p>每个插件可以有自己的私有状态。接下来，真正困难的事情才开始：它们怎样协同？</p>
<p>不协同，工具、界面、记忆和执行循环就是一堆孤岛；随便协同，大家直接修改彼此内部状态，系统又会变成无法管理的混乱。把文件分成很多包，并不会自动得到解耦。插件需要共同理解少量稳定的概念，并通过有含义的接口交换信息。</p>
</details>
</section>

这个类比引出的答案是 Everything Is a Plugin。把每个插件想成一个独立工作的人，私有状态由它自己保管，需要配合时发消息，也许还能等到对方返回一个结果。它和前面谈到的 Actor Model 有相似之处，老师特意说这里不是把两者画等号，更不是说每个插件都真的要起一个操作系统进程。

事实上，任何软件都可以试着这样重新画：把模块提出来，原来的函数调用改成远程过程调用。画完当然很统一，但仅凭这张图还回答不了“为什么这群插件能合起来做一个 Agent”。

### 40:13–42:00　卸载插件能收回什么，收不回什么？

谈到 dsh，大家很容易先去看带着许多公式的 Cordis。老师说它当然属于架构的一部分，不过今天不准备推那些公式。他把它放回操作系统的类比里：一个服务由谁提供，依赖什么时候激活，插件何时装入、退出以后还留下哪些东西，这些像是进程的生命周期管理。

写在线评测题时，很多人并不在退出前特地释放每一块内存，因为进程结束后操作系统会收走它管理的资源。理想情况下，插件也可以声明自己依赖什么、占用什么，让框架处理激活和清理。老师讲到这里特意收窄了说法：**当然不可能所有副作用都能收回。** 能撤掉一份注册，和能把它工作期间在外界造成的改变一笔勾销，是两件事。

再看协同。如果每个插件想跟谁说什么就说什么，最后不比把一堆函数塞进同一个地址空间有条理；完全不协同又干不了事。下一步要找的，是这些插件都得承认的一小套共同概念。

### 42:00–43:40　为什么已经有了插件，还要定义 Session？

老师把这套概念叫作 Agent Harness 的“世界模型”。就像操作系统会让人从进程、文件、网络来想问题，这里也得有一套大家说得通的名词。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">构建 Agent Harness 的“世界模型”</h4><time class="recording">42:03</time></header>
<div class="slide-copy">
<p class="class-note">本页先短暂出现，随后切到应用与说明文字；47:22 左右又回到这里。</p>
<h5>操作系统有进程、文件、网络</h5>
<ul>
<li><code>Session = list[Event]</code><ul>
<li>模型上下文、业务状态……都是 Session state 的投影</li>
<li>这不就是 <strong>Event Sourcing</strong> 吗</li>
<li><span class="aigc">一个历史类比：Pacioli（1494）记述的日记账 → 分类账，把同一笔交易按账户组织。<a href="https://exhibits.lib.ku.edu/exhibits/show/keeping-the-books--the-rubinst/under-the-tuscan-sum---the-ita">历史账簿</a></span></li>
</ul>
</li>
</ul>
<h5>再加上执行与交互</h5>
<ul>
<li>Agent 接收输入、推动执行</li>
<li>用于装配 UI 的 slots</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜领域对象如何分工</summary>
<p>操作系统为程序提供进程、文件和网络这些基本对象。Agent Harness 也需要自己的“世界模型”，也就是软件对领域对象的组织方式。在本讲的抽象层次上，dsh 的几个核心概念是 Session、Agent，以及装配界面的 slots。</p>
<p>Session 记录发生过什么；Agent 接收输入并推动执行；slot 是界面预留的插入位置，让插件贡献按钮、面板或其他组件。底层的服务、工具和模型提供执行能力，业务插件围绕这些共同对象组合。一个插件不必知道另一个插件的全部内部结构，就能参与同一段工作。</p>
</details>
</section>

很快，投屏从课件切到两边并排的窗口。老师指着一份由助手整理的架构说明来看：底下的能力本身也以 Cordis 插件出现，并不需要为了叫“内核”就先指定一个无所不能的特权模块。但是，既然做的是以大模型为中心的应用，就需要再约定一次会话中到底有哪些事值得记下来。

<figure class="demo" id="d14" data-time="42:55" title="读代码助手给出的会话抽象">
<img src="assets/screen/d14.webp" width="355" height="164" alt="终端里是模型整理的核心抽象表。core/session 一栏把只追加的 SessionEvent 日志称为唯一真相，强调模型历史从日志派生。" />
<samp>core/session　<strong>append-only 的 SessionEvent 日志</strong>〔节略〕<br/>deriveMessages()</samp>
</figure>

在这份说明里，`core/session` 下面最重要的是只往后追加的 `SessionEvent` 日志。下一轮发给模型的消息序列，不是另存一份、让两份历史分别改，而是用 `deriveMessages()` 从会话事实中导出。老师认出这里又用上了事件溯源。他一边说一边把黑板上的进程图往下扩：有一条大家都能接入的总线，旁边还有一份长期保留的历史。

### 43:40–45:19　总线上能听见什么，由谁规定？

现在再问消息怎么管，已经不只是画箭头了。说明里分出服务的定义、提供者和使用者，还有权限、作用域，以及按领域分类的事件。插件可以把希望别的部件知道的事送上总线，也可以只订阅自己关心的那一种。

<figure class="demo" id="d15" data-time="44:01" title="黑板上的事件总线和历史">
<img src="assets/screen/d15.webp" width="263" height="111" alt="小方块接在一条横线上，总线边写着 event bus；下方另有指向 history 的箭头。" />
<samp>event bus　·　<strong>history</strong>　·　dsh</samp>
</figure>

比如约定一个事件应当带哪些字段，发布方在 TypeScript 里传了对不上的东西，就有机会在编译时先被拦下来。订阅它的插件则知道收到的载荷是什么，可以据此更新自己的状态。老师还提到，在某些允许介入的阶段，处理者甚至能改变正在传递的内容。后面讲 Hook 时才把这个“某些阶段”分清楚。

具体到模型推理，想显示这次已经输出了多少 token 的插件，没必要持有推理插件的全部内部数据。只要它能在约定的通道上看见进度，就有了做统计的材料。可是，正在变化的一条输出，难道每一瞬间都要当成一件已经完结的历史事实吗？

### 45:19–46:13　答案没结束，为什么进度已经可以显示？

老师区分了还敞着的条目和已经提交的记录。模型这次还没说完，新 token 不断到来，参与者可以看到这份临时状态；这不等于每一帧变化都已经作为最终结果持久化。

他试着让模型随便找点东西认真想一想。

<figure class="demo" id="d16" data-time="45:56" title="还没有最终答复，界面已经在动">
<img src="assets/screen/d16.webp" width="290" height="156" alt="用户发出 think hard of anything，界面显示 Think 和正在计时的 Deep diving，还没有完整回复。" />
<samp><strong>think hard of anything</strong><br/>Deep diving for 7s …</samp>
</figure>

左边的界面已经出现不断更新的 Think 区和计时提示，完整答复还没出来。能把进展及时画出来，靠的是运行中也能收到变化。把这个显示当成下一次启动时一定能原样读回的历史，就把两种保证混在了一起。

### 46:13–47:22　一个用量插件要改动推理循环吗？

如果插件只想知道花了多少 token、有多少输入命中缓存，同样可以旁听推理相关的事件，把统计值放进自己的状态，再在 UI 留出的一个位置上显示。这个位置就是后面反复说的 slot，插槽。老师把指针移到用量上，悬浮窗展开了明细。

<figure class="demo" id="d17" data-time="46:29" title="把鼠标停在用量上，看三项如何组成总数">
<img src="assets/screen/d17.webp" width="234" height="122" alt="用量悬浮窗显示总数 30,777，缓存命中 69%，未缓存输入 8,828，已缓存输入 19,840，输出 2,109。" />
<samp>Token usage　<strong>30,777 tok</strong><br/>Uncached input　8,828 tok<br/>Cached input　19,840 tok<br/>Output　2,109 tok</samp>
</figure>

把现场数字加一遍：8,828 个未缓存输入，加 19,840 个缓存输入，再加 2,109 个输出，正好是 30,777。69% 则是缓存输入占全部**输入**的比例，不是拿它去除以上述总数。这是对画面数字的核算，不是老师另外做的一次计费实验。

老师回忆，早期内测的界面非常空，开发者群里很快就有人提议加用量、上下文统计。做这项功能，不必让原来的循环认识某个具体的表盘；别人只公开推理进度，插件自己决定怎么算、怎么画。需要协同的事上总线，剩下的大部分状态就可以继续留在自己这里。

### 47:22–48:42　我不喜欢这个聊天窗，能不能整个换掉？

投屏回到前面的“世界模型”。把已经说过的部分和还缺的一半接起来看：Session 里是一串事件，Agent 接收输入、把事情往下做；上面再留出安放 UI 的位置。工作区里要做的许多事，现在可以用这几种东西组织起来。

如果明天想改成 Bot，或者单纯嫌现在的对话框难看呢？老师指着 Chat 窗口说，这块地方本来就是把历史算成一种给人看的样子。不用它，可以把它藏起来，另写一个。

他打开旁边的 Trajectory 标签。刚才的 Hi、询问身份、让模型认真想想这些输入都还在，旁边却多了准备每一步时采样的上下文、回合和时间条。给使用者看一段对话，给开发者看执行轨迹，原料可以是同一个 Session。

### 48:42–49:38　一轮工具调用里，603 毫秒和退出码 128 是同一件事吗？

为了让轨迹里有工具可看，老师故意只说了一句 `Call some bash`。现在第四轮下面有了三个工具条目。他选中第一项，先看发过去的参数：查当前工作目录，列出里面的文件。再点结果、模式、计时几个标签。条目之间可以单独切换。

<figure class="demo" id="d18" data-time="49:09" title="Trajectory：三个工具条目和一笔耗时">
<img src="assets/screen/d18.webp" width="691" height="257" alt="第 4 轮的 Call some bash 下方有三个工具条目。第一个选中，Timing 显示 603 ms，另一个条目里有 not a git repository。" />
<samp>Call some bash<br/>Duration　<strong>603 ms</strong>　·　Timing source　Session timestamps</samp>
</figure>

第一项的耗时栏是 603 ms，来源注明为会话时间戳。旁边另一项已经露出一行错误。切回 Chat，模型没有因为有一个命令失败就停止答复，它把目录内容、系统和磁盘等信息整理成了几条。

<figure class="demo" id="d19" data-time="49:32" title="回到聊天，看到 Git 那一项没有成功">
<img src="assets/screen/d19.webp" width="527" height="81" alt="模型在聊天摘要里明确说当前目录不是 Git 仓库，git status 返回 128。" />
<samp><strong>fatal: not a git repository</strong>（exit 128）</samp>
</figure>

出错的是检查 Git 状态的那一项：这里不是 Git 仓库，退出码 128。不能把前一张选中项的 603 ms 贴到这个错误上，也不能因为有一段完整的中文回答，就判定三次工具调用全部成功。老师借这两个窗口说，如果最底下的事件和会话设计得不好，后面的视图一个也很难维护；设计得好，许多插件只需读很少几种事件。

### 49:38–50:27　换一个视图，在程序里要找哪两个入口？

老师解释自己为什么会对一次看起来很平常的发布如此兴奋。他说 API 单独看没有哪一个出奇，关键是刚才那两种完全不同的界面能建立在同一批入口上。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">Session: 从事实到投影</h4><time class="recording">50:00</time></header>
<div class="slide-copy">
<h5>1. 记录与观察事实</h5>
<ul>
<li>插件记录自己负责的业务事件，观察已经提交的事实</li>
</ul>
<pre><code class="language-ts">session.append(type, data)
ctx.on('session/event', (session, event) =&gt; { ... })
</code></pre>
<h5>2. 从事实生成投影</h5>
<ul>
<li>模型消息历史、业务状态……都是同一个 Session 的投影</li>
</ul>
<pre><code class="language-ts">session.deriveMessages() // 模型消息历史
ctx.sessionProjections.register(definition)
ctx.sessionProjections.stateOf(session, key) // 读取业务投影
</code></pre>
</div>
<details><summary>附录 · 讲义原文｜事件、提交与多种投影</summary>
<p>可以把 Session 的核心表示写成 <code>Session = list[Event]</code>：会话是一串有序事件。它不只是“用户说一句、模型说一句”的聊天记录，还可以包含工具操作、执行边界与插件负责的业务事实。</p>
<p>当前模型应该看到哪些消息，界面应该显示什么，某项业务处于什么状态，都可以从事件历史推导。这个过程叫投影（projection）：按一组规则处理同一份事实，得到某种用途需要的表示。模型消息历史是一种投影，业务状态和界面也可以有各自的投影。前几讲的 Event Sourcing，在这里又出现了。</p>
<p>接口可以分成两组。<code>session.append(type, data)</code> 追加插件负责的业务事件；监听 <code>session/event</code>，则能观察已经提交到会话中的事实。这里的“提交”表示事件已进入会话历史，是否已经写入持久存储，还取决于相应的持久化机制。</p>
<p>另一组接口负责解释事实。<code>session.deriveMessages()</code> 生成模型消息历史；插件通过 <code>ctx.sessionProjections.register(definition)</code> 注册业务投影，再用 <code>ctx.sessionProjections.stateOf(session, key)</code> 读取相应状态。理解它们时，关键不是记住函数名，而是区分“记录一件事”和“计算这件事意味着什么”。</p>
<p>例如，某个工具执行完成后，会话留下对应结果。聊天界面可以显示工具结果卡片，业务插件可以据此更新任务状态，下一次模型请求也可以获得这项结果。它们使用共同的事实依据，不必靠某个界面组件顺手通知另外几个模块，才能勉强维持一致。</p>
<p>这还提供了诊断路径：如果模型看到了某段上下文，应该能找到它进入请求的依据；如果界面显示“任务完成”，应该能追问它是从哪些事实得出的。重建状态依然需要正确的投影规则，外部操作的恢复也仍需核实，但系统至少保留了可检查的起点。</p>
</details>
</section>

顺着他在课件上指的两组操作读。先有地方把负责记录的事追加进去，也有地方登记监听器，接收已经发生的事实；再有从历史导出消息、注册并读取业务投影的入口。`deriveMessages()` 针对模型所需的消息历史，聊天窗和调试轨迹说明的是更一般的投影思想，不是说这个函数直接返回了两套界面。

### 50:27–51:11　你在它工作时又说了一句话，该什么时候让它听见？

老师换成大家用 Codex 时常遇到的事：模型还在输出，自己又想到一个要求。等这一整轮的工具都做完再送过去？等这一次模型响应结束就尽快送进去？还是干脆按 Esc 停掉，重新开始？输入框看上去只有一个，执行端得分清用户想要的是哪种效果。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">Agent: 接收输入与动态上下文</h4><time class="recording">50:44</time></header>
<div class="slide-copy">
<h5>3. 向 Agent 提交输入</h5>
<ul>
<li><code>followup</code>：新的一轮用户输入，唤醒执行</li>
<li><code>inject</code>：补充上下文，等待后续 step，不唤醒</li>
<li><code>steer</code>：尽快进入后续 step，可以唤醒</li>
</ul>
<pre><code class="language-ts">agent.followup(message)
agent.inject(message)
agent.steer(message)
</code></pre>
<h5>4. 持续贡献动态上下文</h5>
<ul>
<li><code>text</code> 动态读取当前状态</li>
</ul>
<pre><code class="language-ts">ctx.systemPrompt.context({ ..., text: () =&gt; describeCurrentState() })
</code></pre>
</div>
<details><summary>附录 · 讲义原文｜三种输入和动态上下文</summary>
<p>Session 负责历史，Agent 负责推动执行。为了让不同插件能表达各自的意图，“给模型一段话”需要进一步区分。</p>
<ul>
<li><code>agent.followup(message)</code> 提交普通的后续输入，排入新的一轮，并唤醒执行。用户发出下一个任务，适合这种语义。</li>
<li><code>agent.inject(message)</code> 补充模型上下文，等待后续步骤使用，本身不唤醒空闲 Agent。例如插件获得一项补充资料，并不意味着应该立即开始一项新任务。</li>
<li><code>agent.steer(message)</code> 将中途引导交给最近的后续步骤；Agent 空闲时也可以唤醒它。例如用户补充“先处理第二份文件”，希望正在进行的工作尽快调整方向。</li>
</ul>
<p>这里的“尽快”仍然有执行边界。正在进行的模型调用或外部操作，不会因为一句新消息就自动倒退。把三种入口分开，恰恰是为了明确消息何时进入执行，以及它是否应当启动工作。</p>
<p>插件还可以持续贡献动态上下文。通过 <code>ctx.systemPrompt.context(...)</code> 注册一个读取当前状态的文本函数，就能在组装上下文时提供最新信息。例如，画布当前选中了哪些对象、编辑器打开哪个文件，都可能随用户操作改变。如果只在插件启动时把它们写入一次提示词，模型很快就会面对过期状态。</p>
</details>
</section>

按课件的接口，`followup` 是新一轮，`inject` 是先补一条、没在工作时也不为它单独启动，`steer` 则争取尽快进入后续步骤。强制停止是老师另提的一种操作，不是 `steer` 的同义词。除此之外，还有每一轮都可能改变、需要临时去读的上下文。

### 51:11–52:44　已经写下的事实和还没执行的决定，能改的是哪一个？

这里投屏先到 Hooks，退回刚才的 Session 接口，又往后翻。老师口头指到 `ctx.on` 和 `session/event`，说插件不一定只能看完再发一条新的，也可能在一个东西刚进来、还没定下来时丢弃或者改写它。接着他把指针落到真正的执行前入口 `agent/pre-step`。

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">Hooks: 参与执行决策</h4><time class="recording">51:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>区分时序：</strong>现场一度指着 session/event 谈可修改的消息；本页明确把已提交的会话事实和执行前的决定分开。示例把后续处理链的决定原样交回去。</p>
<h5>5. 在执行前介入</h5>
<ul>
<li>插件能 hook（改写）pending 决策</li>
</ul>
<pre><code class="language-ts">ctx.on('agent/pre-step', async (payload, next) =&gt; {
  const decision = await next()
  return decision
})
</code></pre>
<h5>已经发生的事实，与尚未执行的决策</h5>
<ul>
<li><span class="aigc"><code>session/event</code>：观察已提交的事实；要补充或纠正，追加新事件。</span></li>
<li><span class="aigc"><code>agent/pre-step</code>：参与待执行的决策；调用 <code>next()</code> 才会委托后续处理链。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜委托后续处理链的含义</summary>
<p>最后一类接口参与尚未执行的决策。Hook 是挂在明确执行节点上的处理逻辑。比如下面这个处理器把决策交给后续处理链，再原样返回；其中 <code>ctx</code> 是插件上下文：</p>
<pre><code class="language-ts">ctx.on('agent/pre-step', async (payload, next) =&gt; {
  const decision = await next()
  return decision
})
</code></pre>
<p><code>next()</code> 的意义是委托后续处理链。真正的插件可以按接口约定检查或调整待执行的决策；如果不调用它，就可能短路后续处理。这不是无关紧要的回调细节，而是决定多个插件怎样共同影响执行的规则。</p>
<p>要特别区分两种时间方向：<code>session/event</code> 面向已经发生的事实，补充或纠正应留下新的记录；<code>agent/pre-step</code> 面向尚未进入的步骤，可以参与决定下一步怎样走。过去的事实和未来的决策如果混在一起，“插件想改变行为”就很容易变成“插件悄悄改写历史”。</p>
</details>
</section>

要按最后这个区分读，不能把前半句听成允许任意改旧账。`session/event` 在本讲课件里的约定是**通知已提交的事实**；错了可以再补充或纠正。`agent/pre-step` 面对的是**尚未执行的决定**。示例里的 `next()` 把决定交给后面的处理者，等它返回再把结果交回去。这个示例本身没有改写任何一条历史。

老师让大家想一个具体需求：希望每一轮都带上当前时区。按照那一百五十行的写法，直接找到组装上下文的 `buildContext`，在那里添一段即可。换成插件，就可以利用执行前的扩展点贡献当时的内容，让主循环不必为这一项需求单独改版。至于设备信息，能读到不等于应该发送。〔此处仅保留最少必要信息与隐私边界的讨论。〕

### 52:44–53:25　把刚才的几层接口放在同一张图上

现在再看“总线”这张图。插件的大部分状态仍留在自己手里，但当它需要知道模型推理进行到哪儿、别的插件已经贡献了什么，或者当前会话是什么样子时，可以在约定的位置观察、取投影，必要时参与下一步。

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">插件挂在“总线”上</h4><time class="recording">53:02</time></header>
<div class="slide-copy">
<figure class="art" id="p25-art" title="共享的是协作接口，不是所有插件的内部状态"><img alt="业务插件给 Agent 提供输入、上下文并介入待决策步骤，模型与工具返回结果；执行记入只追加的 Session。模型消息投影提供请求上下文，业务投影向 UI 插件提供状态，Cordis 管理依赖、作用域和卸载。" height="720" src="assets/slides/p25.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜卸载监听和撤销操作的区别</summary>
<p>这些接口让插件像挂在一条总线上：可以观察往来的事件，贡献输入和上下文，在约定节点参与决策，也可以注册工具与界面组件。Cordis 管理相应注册的生命周期，插件卸载时撤销已登记的监听与其他 effects。这里的 effect 指注册等需要清理的作用；它不会自动撤回插件此前已经发出的邮件或修改过的文件。</p>
</details>
</section>

老师强调，这里不是突然做了个与模型无关的万能消息系统。恰恰因为把模型推理、会话和 Agent 循环当成共同中心，插件才不用彼此猜测对方的内部结构。刚才那个第一方的轨迹视图，就是用这个底座做出的一个很朴素、但调试时非常有用的功能。

## 当场请 Agent 改掉自己的工作界面

### 53:25–55:50　不要网页的那些插槽，还能有一个终端界面吗？

老师又把 Chat 和 Trajectory 切给大家看了一遍。现在更进一步：假如偏不喜欢 Web 界面，就想在平时上课用的终端里和它打交道呢？

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">一切都是为了插件生态</h4><time class="recording">53:50</time></header>
<div class="slide-copy">
<h5>TUI</h5>
<ul>
<li>不管任何 slot，直接调用 session / agent API</li>
</ul>
<h5>pdf-reader</h5>
<ul>
<li><code>inject = ['tools']</code></li>
<li>生命周期由 Cordis 管理</li>
</ul>
<h5>dsh-better-sidebar</h5>
<ul>
<li>把整个 Session 投射成 VS Code 的样子</li>
</ul>
<h5>那为什么不许愿插件呢？</h5>
<ul>
<li>恭喜，你发明了 <strong>Creator Mode</strong> (Agent 可以直接热插拔插件)</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜界面、工具和插件创作</summary>
<p>这种组合方式允许不同产品外形共享同一套能力。终端用户界面（TUI）可以完全不使用图形界面的 slots，直接驱动 Session 和 Agent API；pdf-reader 可以声明依赖 <code>tools</code> 服务，再向其中注册 PDF 阅读工具；dsh-better-sidebar 则可以把会话信息重新组织成类似 VS Code 的工作界面。它们不需要都长成同一个聊天窗口。</p>
<p>DeepSeek Harness 的吸引力之一，是共同接口足够小，许多个性化需求可以直接通过插件尝试。这里的 vibe，就是用自然语言表达想法，让 Agent 快速实现，再观察和修改：“我想要这样的侧边栏”“给这个应用加一种编辑方式”“让几个角色接力处理任务”。</p>
<p>沿着这个思路，插件开发也可以进入 Agent 的工作范围：用户许愿，Agent 编写并装配插件，用户在实际环境里体验。这正是 Creator Mode 所指向的方向。重要的反馈发生在使用现场，用户不用先把所有细节整理成一份完美规格，再等待别人排期。</p>
</details>
</section>

网页为图形界面留的那些 slot，终端可以一个也不接。回翻到列着 Session、Agent 和插槽的那页，留下前两者；再订阅会话的变化，包括没输出完的那次响应，把它投到自己的终端上。甚至可以想象网页和终端同时跟着一次会话更新，不必维护两套 Agent。

老师在当前聊天里又发了一句 Hi。回答却不止是问候，还提起刚才检查过的目录，说这个地方不是 Git 仓库，问接下来要不要看看 `dsh-dynui/`。他选中其中两行。

<figure class="demo" id="d20" data-time="55:07" title="一句 Hi 带回了刚才的目录信息">
<img src="assets/screen/d20.webp" width="540" height="177" alt="模型回答 Hi 时提到刚看过工作区，提出查看 dsh-dynui 等选项；其中两行被蓝色选中。" />
<samp>刚才看了工作区〔节略〕不是 git 仓库。<br/>看看 <strong>dsh-dynui/</strong> 里是什么、在做什么</samp>
</figure>

这里能看到的是网页上的回答；两台界面同时显示一样的内容是老师说明的可行方案，没有在投屏上做双端同步验收。他回忆内测时仓库里曾有 TUI，后来移出，又有第三方来做。要加一个 PDF 阅读工具，思路又不同：在提供工具的阶段把自己接进去，让生命周期由框架管理。

### 55:50–57:04　只有一扇聊天窗，能不能把它用成编辑器？

接着把问题抛给同学：如果由你写插件，打算做什么？不能只说这些 Agent 看起来都像 Codex 或 OpenCode。把想象放大一点，能不能用成一个像 VS Code 的工作台？

先拆开这个愿望。以一个目录为工作区，边栏按需要装进文件、编辑器、浏览一类的小面板。哪个窗口开着、面板摆在哪里、当前选中什么，都可以交给一个插件自己管。老师把 dsh 的侧栏打开。

<figure class="demo" id="d21" data-time="56:51" title="右侧的 Start 面板">
<img src="assets/screen/d21.webp" width="344" height="371" alt="聊天右侧面板列出 Files、Git、New terminal、Tasks、Side Chat 等入口。" />
<samp>Files　·　Git　·　New terminal　·　Tasks　·　Side Chat (beta)</samp>
</figure>

现在主聊天没有换，旁边已经能选 Files、Git、New terminal、Tasks 和 Side Chat。点开文件区，就从工作目录往下看到实际的目录树。关键不是把 VS Code 从头造一次，而是主会话不需要认识侧栏里的每一种窗口。

### 57:04–58:18　主聊、终端和侧聊可以各记各的事吗？

为了腾出空间，老师调整大小，指着下方新出现的一条区域说，终端也可以放在这里。这个扩展叫 Better Sidebar。终端下方已经出现课程项目里的文件和目录，主聊天还在上面。

<figure class="demo" id="d22" data-time="57:35" title="同一会话的下方出现终端">
<img src="assets/screen/d22.webp" width="499" height="82" alt="Terminal 标签下的目录列表中能看到课程的 p1 至 p9 等目录以及 AGENTS.md、README.md。" />
</figure>

再加 Git，再加一个 Side Chat。现在下方的标签栏里多出一条对话，里面同样只打了个招呼。

<figure class="demo" id="d23" data-time="58:04" title="终端和 Git 标签旁又开出一条侧聊">
<img src="assets/screen/d23.webp" width="534" height="97" alt="在下方面板里，Hi! 标签和 Terminal、Git 并排。模型把自己称作新开的侧边对话。" />
<samp>Terminal　·　Git　·　<strong>Hi!</strong><br/>这是新开的侧边对话。之前那些临时文件和检查都不会延续到这里。</samp>
</figure>

有意思的是对照两条 Hi：上面的回答还提到上一轮检查过的东西，下面的回答却说这是新开的侧边对话。后一句是模型对自己的描述，不能拿它证明上下文一定隔离。能直接看见的是，两处对话、终端和 Git 面板已经能在一个工作界面里并存。老师说，这种以聊天为主、周围配好开发工具的感觉，已经很像 Cursor 的 Agent 模式了。

### 58:18–59:48　如果写插件的人就是正在工作的 Agent 呢？

做到这一步，老师觉得最有意思的问题才刚开始。普通产品预先选一套需求，让大家在里面办事；如果临时想到的新需求也能让正在运行的 Agent 动手实现呢？

平时给一个工作会话的权限，大致是读写当前目录、使用给定工具，外面还可能有沙箱。要改的是程序本身装了哪些插件，显然已经越过这个范围。投屏切到新会话，打开模式菜单。

<figure class="demo" id="d24" data-time="59:30" title="新会话选择 Creator mode">
<img src="assets/screen/d24.webp" width="209" height="241" alt="四个模式是 Standard、PTC、Minimal、Creator。最后一项打勾，说明允许通过对话定制 dsh。" />
<samp><strong>Creator mode</strong><br/>Customize DSH through conversation.</samp>
</figure>

Creator mode 的说明是通过对话定制 dsh。这件事依赖 Cordis 的动态生命周期：整个系统不用退出，就有机会增加、撤下总线旁的部件。老师把它比作操作系统仍在运行，人可以启动一个进程，又可以让它退出。看起来只有一块白板，一旦允许用户在白板上不断添自己的工具，产品就有了另一种长大的办法。

### 59:48–1:01:15　第一个愿望：请把 token 数字放得特别大

老师问现场有没有人想许个愿，又笑说也可以回去自己试。接下来由他先来：现在的界面不满意，想在原来显示用量的旁边，再加一个很大的数字。

<figure class="demo" id="d25" data-time="1:00:11" title="把用量数字放得很大">
<img src="assets/screen/d25.webp" width="478" height="82" alt="Creator mode 的输入框里，老师要求在现在的用量旁边再放一个超大号的 token 消耗。" />
<samp>我对现在的 UI 不太满意。能不能在 token 消耗旁边放一个<strong>超大号</strong>的 token 消耗？</samp>
</figure>

为了课堂上快一点，他先前把思考关了，想了想又调成 Low，多少还是让它想一下。任务提交后，界面开始列出查看工作区、找组件和样式的活动。它究竟会把新数字摆成什么样，老师说现在自己也不知道。

等待的时候他展开原有统计，既能看 token 用量，又能看近期推理速度、模型耗时、工具时间和首个 token 的等待。早上大约每秒两百、现在有时到两百五十上下，是他当时看到的量级，面板上的数还在变。这些现成小面板本身就是插件可以提供的功能。

### 1:01:15–1:01:51　补一句“直接用 Cordis 的插件实现”，什么时候送进去？

看着它在工作区里转来转去，老师觉得前面的上下文似乎有些干扰，补充一句要用 Cordis 的插件来实现。这时输入框上方多了一行，原来的任务还在工作。

<figure class="demo" id="d26" data-time="1:01:40" title="要求已经写好，还在排队">
<img src="assets/screen/d26.webp" width="524" height="83" alt="直接用 Cordis 的插件实现它还停在输入框上方的队列里。指针停在箭头上，黑色提示写着 Steer queued message。" />
<samp>直接用 Cordis 的插件实现它<br/><strong>Steer queued message</strong></samp>
</figure>

把指针放在队列旁的箭头上，提示是 **Steer queued message**。它和让这句话先排着、以后再处理不是一种操作。接着这句话从输入框上方移进了对话，工具活动还在继续。刚才课件里“尽快把新要求送进后续步骤”的选择，现在落实成了一个用户看得见的按钮。

### 1:01:51–1:02:13　停止当前回合，会把已经出现的插件也停掉吗？

接下来没先出来大号数字，而是一个需要人作决定的弹窗。老师指出，这次申请的权限和在项目里改个文件不是一回事。

<figure class="demo" id="d27" data-time="1:01:57" title="改界面之前，系统弹出了授权提示">
<img src="assets/screen/d27.webp" width="487" height="138" alt="界面进入 Waiting for approval。它警告配置会跨会话保留，已经安装的宿主代码在工作区沙箱之外运行。" />
<samp><strong>Waiting for approval</strong><br/>Profile changes persist across sessions; installed host code runs outside the workspace sandbox.</samp>
</figure>

界面提示，配置改变会跨会话保留，装入的宿主代码也不在当前工作区沙箱的限制之内。老师在自己的课堂环境中确认了这次请求。〔授权过程节述，只保留影响范围和现场结果。〕

<figure class="demo" id="d28" data-time="1:02:04" title="第一版：普通用量旁多了大号数字">
<img src="assets/screen/d28.webp" width="425" height="43" alt="输入框下面的用量信息仍在，旁边出现 TOTAL TOKENS 1.1M 的黑体大字。" />
<samp>TOTAL TOKENS　<strong>1.1M</strong></samp>
</figure>

看输入框下沿：原来那排小字还在，旁边多了一块黑色的 **1.1M**。老师随即表示这一轮先不要了。

<figure class="demo" id="d29" data-time="1:02:08" title="本轮显示 Stopped，大字没有一起消失">
<img src="assets/screen/d29.webp" width="486" height="365" alt="对话中显示 Stopped，此前的工具活动仍有记录，输入框下的大号数字已经变成 1.2M。" />
<samp><strong>Stopped</strong><br/>Ran commands, wrote files, called tools, etc.<br/>TOTAL TOKENS　<strong>1.2M</strong></samp>
</figure>

对话里出现 Stopped，下面的大号显示却没有消失，已经是 **1.2M**。停止眼下这轮工作，不等于把此前已经发生的变更倒着做一遍。反过来，这个瞬间还看不出程序重启以后会是什么样子。

### 1:02:13–1:03:01　第二个愿望：再改成“高达驾驶舱”

黑色大字已经做出来了，老师临时改主意：干脆换成驾驶舱。还在上课，他又追了一句，做快些，不要想太久，先随便做一个。

<figure class="demo" id="d30" data-time="1:02:37" title="追加要求：把数字改成驾驶舱">
<img src="assets/screen/d30.webp" width="263" height="212" alt="屏幕先后有直接用 Cordis 插件实现、换成高达驾驶舱以及快一点的请求。" />
<samp>直接用 Cordis 的插件实现它<br/>干脆把我这个改造成一个<strong>高达驾驶舱</strong>吧<br/>快一点。不要多想。随便做一个</samp>
</figure>

老师趁它工作时收回来一点：能在运行中加许多功能，不等于这些东西可以绝对自由地组合。这种把改造权交给使用者的设计，特别适合愿意亲手试的开发者。他先把任务留在后面跑，约定一会儿再回来看看有没有惊喜。

### 1:03:01–1:04:18　十个各自很合理的压缩插件，为什么能把信息压没？

投屏回到课件，刚才说的“不能随便组合”究竟要付什么代价？总线能要求大家用同一类事件，字段、类型要对得上。可是 Better Sidebar 里面窗口怎么排、终端怎么表示，仍然是它自己的状态。它也可以再公开一个新事件，这并不保证别的插件和它对同一件事的理解相同。

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">那么，代价呢？</h4><time class="recording">1:03:40</time></header>
<div class="slide-copy">
<p class="class-note">下式以十次依次减半为前提，不是安装十个真实插件后的测量。</p>
<h5>生态碎片：插件之间的语义冲突，得自己管理</h5>
<ul>
<li>A 改写输入，B 检查输入；先后顺序可能改变结果</li>
<li>两个 Hook 都合法，但一个要求继续，另一个要求停止<ul>
<li><span class="aigc">电话系统也如此：“遇忙转移”遇上“呼叫等待”，新来电该转走，还是留下？Feature Interaction</span></li>
</ul>
</li>
<li>插件开始依赖另一个插件产生的事件、注册顺序或副作用</li>
</ul>
<h5>10 个自动上下文压缩插件</h5>
<ul>
<li>每个都压缩 <code class="language-math math-inline">1/2</code>，最后被压缩到没法用 😂</li>
</ul>
<pre><code class="language-math math-display">\left(\frac{1}{2}\right)^{10} = \frac{1}{1024}</code></pre>
<ul>
<li><span class="aigc">即使顺序不影响结果，“每个插件单独合理”也不保证“组合起来合理”。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜先后顺序和叠加效应</summary>
<p>但没有免费的午餐。框架能管理插件何时加载、何时卸载，却不能自动裁决所有业务语义。</p>
<p>假设插件 A 改写输入，插件 B 检查输入。先检查再改写，与先改写再检查，检查到的就不是同一份东西。两个 Hook 也可能各自合理，却一个要求继续执行、另一个要求停止。或者，插件表面上没有依赖彼此，实际上已经依赖另一个插件产生的事件、注册顺序或某项副作用。</p>
<p>一个夸张的思想实验是安装十个自动上下文压缩插件，每个都把前一个的输出压缩到一半。如果它们确实依次作用于同一份上下文，剩余长度就是 <code>(1/2)^10 = 1/1024</code>。这个算式不是对真实压缩算法的实验结论，却很好地说明了组合风险：每个插件单独都觉得自己在节省上下文，合起来可能把有用信息压没了。即使不存在顺序争议，局部合理也不保证整体合理。</p>
<p>因此，“彻底解耦合”并不意味着不需要共同规则。哪些事件由谁负责，哪些行为可以同时存在，冲突时如何决定，卸载后有哪些状态需要处理，都需要明确。接口把协作集中到了可讨论的位置，也把原来藏在实现里的语义冲突暴露了出来。</p>
</details>
</section>

老师举一个不需要类型错误就会出事的例子。一个上下文压缩插件，每次把交给它的内容减到一半，单看也许挺有用。现在十位开发者各做一个，十个依次接手前一个的结果，还剩多少？老师口算约千分之一，课件写出精确的 1/1,024。到这一步，大家都完成了自己的任务，需要留下来的信息却可能已经看不懂了。

### 1:04:18–1:05:27　先检查再改写，和先改写再检查，一样吗？

再少装几个，只留两个。一个插件检查输入，另一个改写输入。检查发生在前面，检查过的可能不是最后送出去的那份；检查发生在后面，看到的已经是另一个版本。两个 Hook 也都可以完全合法，一个要求继续，一个要求停止。如果运行到要求停止的地方就结束了，后面的处理者甚至没有机会发言。

老师把问题带回开头。让插件少写一些接线和界面代码，确实减轻了偶然复杂性。可什么样的输入才合格，冲突时听谁的，属于应用自己的语义，框架没有办法替所有应用作一个决定。

也许再加一块公共黑板，让有关的插件在必要时共享状态。这样做又让它们必须知道彼此的约定，先前好不容易藏起来的细节开始漏出来。插件和架构都不是万能的。讲到这里，老师切回去验收那个还在运行的愿望。

### 1:05:27–1:05:56　回来验收：怎么有两个 1.5M？

老师第一眼还在问，是不是就只有这么一点。仔细看底部，除了原生小字，先前的黑色大字旁边已经挤进来一块发光的深色面板。

<figure class="demo" id="d31" data-time="1:05:32" title="新面板出现了，旧数字还在">
<img src="assets/screen/d31.webp" width="403" height="50" alt="输入框下，原先的黑字 1.5M 和新出现的深色发光面板 1.5M 并排显示，旁边还有原生小字统计。" />
<samp>TOTAL TOKENS　<strong>1.5M</strong>　｜　MAIN MONITOR　<strong>1.5M</strong></samp>
</figure>

两边都是 **1.5M**。这是两个显示同时存在，不是把两个数加起来才叫总用量。转眼又弹出一个确认框。

<figure class="demo" id="d32" data-time="1:05:33" title="移除旧插件是另一个待确认动作">
<img src="assets/screen/d32.webp" width="494" height="138" alt="系统再次提示 Waiting for approval，这一次对象是旧的大字插件，操作是 remove_bundle。" />
<samp><strong>Waiting for approval</strong>　·　remove_bundle　·　@local/giant-token-usage</samp>
</figure>

这回等待确认的是**移除旧的大字插件**。安装新显示和撤下旧显示，在界面上确实是两件事。任务仍显示在思考，老师等了一会儿。

<figure class="demo" id="d33" data-time="1:05:53" title="最后保留的是哪一块？">
<img src="assets/screen/d33.webp" width="396" height="52" alt="原生用量仍在，额外的黑色大字消失了，发光面板显示 1.7M，底部另有 IN、OUT 和 CACHE。" />
<samp>MAIN MONITOR // TOKEN　·　<strong>1.7M</strong> TOTAL TOKENS</samp>
</figure>

最后，单独那块黑体大字不见了，深色面板留了下来，数字变成 1.7M。老师打趣说，好吧，就算这也叫驾驶舱。看见新东西、确认旧东西不再显示，和证明所有后台注册都已经清理完毕，仍然是不同的验收范围。

## 把已经好用的应用接进来

### 1:05:56–1:07:28　发布时没有把需求做满，剩下的交给谁？

老师回到这门课一开始为讲解而采用的简化模型：先确定需求，造出产品，发布以后开始挣钱。dsh 的路线有些不同。他夸张地说它发布了个“什么也没有”，随即自己补上限定：有基础抽象，也有一批第一方能力，只是把许多还没想到的东西交给了开源开发者。

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">维护和生态</h4><time class="recording">1:06:30</time></header>
<div class="slide-copy">
<h5>DeepSeek Harness 的好处</h5>
<ul>
<li>接口简单，复杂性低，可以<strong>随便 vibe</strong></li>
<li>说什么就 vibe 什么<ul>
<li>所以其实我觉得 dsh 的开源社区走远了</li>
</ul>
</li>
</ul>
<h5>把试错留在用户现场</h5>
<ul>
<li><span class="aigc"><a href="https://web.mit.edu/people/evhippel/papers/Toolkits%20JPIM%20final.pdf">用户创新工具包</a>（von Hippel，2001）：把依赖具体需求的设计交给用户，减少反复转述需求的成本。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜成品插件还是现场试错</summary>
<p>讲者对社区方向甚至有一句尖锐的评价：“我觉得 dsh 的开源社区走远了。”放在这里，更值得继续追问的是：一个开放架构究竟是在鼓励大家收集一批现成插件，还是在让每个使用者有能力满足自己的小需求？已有插件当然有复用价值，但如果只围绕成品功能竞争，就容易忽略“需求来了，可以自己改”的能力。</p>
<p>这并不免除维护责任。越容易生成插件，越需要明确它影响哪些对象、怎样观察结果、失败后怎样退出。共同接口与可验证的行为，让快速试错有机会积累成长期可用的扩展。</p>
</details>
</section>

再说开场提到的北京聚会。老师说，那是开发者自己组织的活动，和官方没有关系，没有 DeepSeek 的人到场；他也只是去北京办事时顺路过去看看。接口简单、把想法变成一次实验的成本很低，才使这么多人能在同一个项目上试不同的主意。

他也不完全满意这些主意。拿到这么一条总线，如果是自己，会只把它用来做更显眼的用量表，或者刚才那个驾驶舱吗？下面他要试两种更大一些的改动。

### 1:07:28–1:09:26　让 AI 改第二页，第一、第三页能不能接着编辑？

第一件事是接入一整个大型应用。工具当然可以各自加入、互相配合，但如果用户已经有一个用得很熟的程序，能否连那个程序里的对象和编辑能力一起利用起来？

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">方向一：大型 App 的 AI 增强</h4><time class="recording">1:08:00</time></header>
<div class="slide-copy">
<h5>一个非常小的抽象层</h5>
<ul>
<li>对现有应用只需接入一个非常小的抽象层<ul>
<li>lock objects + serialize objects + UI</li>
</ul>
</li>
<li>还要什么 WorkBuddy?</li>
</ul>
<h5>复用现有应用的能力</h5>
<ul>
<li><span class="aigc"><a href="https://learn.microsoft.com/en-us/office/vba/library-reference/concepts/getting-started-with-vba-in-office/">VBA</a> 已让 Office 的功能可以通过对象编程；现在，模型可以根据意图临时组合这些能力。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜锁住选区，暂存通过校验的结果</summary>
<p>第一个值得探索的方向，是把 Harness 接入已有应用。很多应用早已有成熟的对象模型和编辑能力：画布里有图形，文档里有段落，表格里有单元格。我们可以保留这些能力，在用户意图与应用对象之间接入一层很小的抽象。</p>
<p>课堂把它概括成三件事：<code>lock objects + serialize objects + UI</code>。</p>
<p>锁定对象，是在模型修改期间明确它负责的范围，避免用户与模型同时改动相同对象。序列化对象，是把应用内部数据转换成模型和工具能处理的表示，例如 JSON。UI 则负责让用户选择对象、表达要求、查看结果，并在必要时停止工作。</p>
<p>课程中的 Excalidraw 插件把这个思路落实到了画布。用户选中若干图形，点击 AI，输入修改要求。系统锁定选区及其绑定文字，把这些对象的 JSON 交给相应 Session；画布其他部分仍可继续编辑。</p>
<p>模型通过 <code>replace_selection</code> 工具提出替换内容。工具检查输出，禁止修改选区外的对象，先暂存通过检查的结果，在本轮成功结束后应用到画布。停止、超时或失败时，系统解锁并保留原选区。每张画布对应一个会话，因而可以继续讨论、切换和恢复。</p>
<p>这个过程比“把整张画布交给模型随便改”多了一点约束，却给人和 Agent 留出了清楚的协作边界。应用负责对象含义与编辑规则，Harness 负责会话、模型执行和工具协作。失败恢复也从一开始就进入设计，而不是等用户图画丢了再补。</p>
<p>“还要什么 WorkBuddy？”背后是一种带着挑衅的产品判断：许多 AI 增强可以直接生长在用户已经工作的应用里。现有应用提供对象和操作，模型根据人的意图临时组合它们，小的连接层就可能创造新的工作方式。</p>
</details>
</section>

老师以 WPS 的幻灯片为例。假设我把第二页交给 Agent，得先让那一页暂时不能再被改；把选中的对象用模型能理解的表示交过去；结果回来以后，把改变过的对象换回原来的位置。老师起头说只要两个操作，随后实际数到了第三步。可以把它们看成一次受控的交接：**锁住选区，交出去，再接回来**。

有 Web 界面的应用可以考虑嵌在页面里，没有也可以另搭一个桥。接上以后，应用继续管自己擅长的对象，模型这边可以利用原有的工具生态。老师说自己花几分钟试了个例子，马上说明并没有去做 WPS。黑板上是设想，接下来真正上屏的是另一套现成的编辑器。

### 1:09:26–1:10:44　只选一个矩形，其他地方还能不能动？

打开 Excalidraw。老师问大家有没有用过这个画图工具，随手拖出几个形状，写了个 `Hello!`，把这张图当作用户正在工作的文档。上方有文字和菱形，下方留着一个大矩形。他只选中这一个框，调出右侧的 AI 编辑区，说要向以前的 turtle 致敬。

<figure class="demo" id="d34" data-time="1:10:13" title="只选矩形，请 AI 在框里画一只乌龟">
<img src="assets/screen/d34.webp" width="373" height="316" alt="画布右侧 AI 编辑面板写着已选中 1 个元素。框上方另有 Hello! 和菱形，输入要求用图形元素和文字标签画 turtle。" />
<samp>在框里画一个 <strong>turtle</strong>。用 diagram 的元素，有一些文本标签。</samp>
</figure>

要求不只是画只乌龟，还要用图表里的元素来画，带上几处文字标签。提交以后，右侧编辑区收起，框里一时还是空的。老师继续操作框外的形状，让大家注意什么东西被锁住了。

<figure class="demo" id="d35" data-time="1:10:23" title="AI 编辑中，框外仍能操作">
<img src="assets/screen/d35.webp" width="363" height="370" alt="矩形还空着。上面有菱形和 Hello!，右上角是 AI 编辑中，底部明确提示已锁定一个元素。" />
<samp>已锁定 <strong>1 个元素</strong> · 其余画布可继续编辑</samp>
</figure>

底边写得很具体：“已锁定 1 个元素”，后半句是其余画布可以继续编辑。也就是说，等待模型的这段时间没有把整个应用冻住。这个提示和框外仍可操作是现场所见；至于有人同时写同一对象会怎样，后面才请代码助手去解释。

### 1:10:44–1:11:45　生成了一只乌龟，为什么还要把龟壳拖走？

等了一会儿，右边先出现说明，关掉面板再看画面。框里多了一只绿色乌龟，头、眼睛、四肢和尾巴由不同图形组成，几处标签用引线指到相应的位置。框外的 `Hello!` 和菱形还在。

<figure class="demo" id="d36" data-time="1:10:55" title="乌龟由图形、箭头和文字组成">
<img src="assets/screen/d36.webp" width="315" height="210" alt="矩形里出现绿色乌龟，圆形头部有黑色眼睛，周围有头部、尾巴和鳍足等箭头标签，框外仍有菱形与 Hello!。" />
</figure>

老师反问：有些产品先让 AI 生成一份演示文稿，再由产品团队另写一个编辑器，让你拖框、加注释、不满意再叫模型改。手上已经有成熟的编辑工具，为什么不把这件事反过来做？

为了说明差别，他没有只读模型写的“已完成”。他直接选中绿色的大椭圆，往旁边拖。

<figure class="demo" id="d37" data-time="1:11:35" title="老师拖开龟壳，标签留在原地">
<img src="assets/screen/d37.webp" width="317" height="219" alt="大椭圆被选中并拖到左边，原来的龟壳文字留在中央。四肢、头和箭头没有随椭圆整体移动。" />
</figure>

龟壳移走了，原来中央的“龟壳”字样还在，头和引线也没有整张跟着跑。老师说，不满意还可以把壳删掉。实际画面最清楚地验证的是**能单独选中、移动一个组成图形**，不是展示了一次删除，也不是说模型把所有标签的关联都处理好了。

### 1:11:45–1:12:30　画布关掉以后，刚才那轮工作还在吗？

下一步能不能给 Blender 也接一座这样的桥？老师想到，可以把对象交接的共同部分变成一个很小的协议，甚至由 dsh 的一个插件专门负责，不一定每个应用都得重新搭一整套通信机制。Blender 是他提出的下一个例子，眼前仍然是画布。

这次原型做得很简单，画布里只有一个直接提要求的小面板。他从画布切回普通对话，在列表中找到刚才画 turtle 的会话。

<figure class="demo" id="d38" data-time="1:12:19" title="在会话列表里找到画乌龟的记录">
<img src="assets/screen/d38.webp" width="511" height="406" alt="从画布切回对话，标题是“在框内绘制带标签的 turtle”。界面给出本轮耗时，输入框下驾驶舱显示 14.1K。" />
<samp>Completed in <strong>27s</strong>　·　面板：<strong>14.1K</strong><br/>整体布局紧凑、居中、留白均匀，不超出原有矩形边框。</samp>
</figure>

标题、助手对图形的说明都还在，界面标出 Completed in 27s。再往下看，驾驶舱也还在工作，这个会话里显示 14.1K，已经不是前一个会话的 1.7M。不要把回复中“整体布局紧凑”一类自评当成验收；刚才实际拖动图形才是对可编辑性的检查。

## 让对话长出可以操作的界面

### 1:12:30–1:14:02　如果界面也临时生成，一次点击怎样回到模型？

第二个方向倒过来想。刚才有一套成熟的界面，让模型去改里面的对象；现在手头只有一段对话，能不能让模型临时为它做一块界面？老师在黑板上把两个方向都画出来。

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">方向二：GenUI</h4><time class="recording">1:13:00</time></header>
<div class="slide-copy">
<h5>建立 Session（卡片）和模型的双向通道</h5>
<ul>
<li>允许模型输出一个 HTML + JS 卡片</li>
<li>允许卡片里的代码注入信息到上下文中</li>
</ul>
<h5>我甚至可以和 DeepSeek 下棋了 😁</h5>
<ul>
<li><span class="aigc">点棋盘落子 → 棋局写入上下文 → 模型应手 → 卡片更新。</span></li>
<li><span class="aigc">把<a href="https://www.cs.umd.edu/~ben/papers/Shneiderman1983Direct.pdf">直接操纵</a>接进对话：用点击精确表达动作，用自然语言表达意图。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从棋盘点击到模型应手</summary>
<p>第二个方向是生成式界面（Generative UI，GenUI）。除了让模型输出文字，还可以让它生成 HTML 与 JavaScript 构成的交互卡片，并在卡片与 Session 之间建立双向通道。</p>
<p>单向生成一个页面，只完成了一半。更有意思的是，卡片中的代码能够把用户操作和当前状态送回上下文，模型再据此回应或更新界面。这样，界面不只是回答的装饰，而是用户参与工作的入口。</p>
<p>下棋就是一个直观例子。用户在棋盘上点击落子，卡片把走子与棋局送入会话；模型读取局面，选择应手；卡片据此更新。于是，“我甚至可以和 DeepSeek 下棋了”不再要求每一步都手动输入坐标、再在脑中重建棋盘。</p>
<p>这里仍然要分清职责：棋盘表示、回合顺序与合法走子可以由程序维护，模型负责选择和解释应手。把棋盘画出来，并不证明模型棋力高，也不保证它永远不会提出非法走法。明确对象和规则，才能让互动持续进行。</p>
<p>同样的方法可以用于图表、任务卡片或参数面板：点击精确表达操作，自然语言表达目的，状态变化回到同一个会话。用户不必在“聊天”与“使用软件”之间反复搬运信息。一个小的双向接口，便为原本没有预先设计好的交互留下了空间。</p>
</details>
</section>

去程是把回复里约定的 HTML 和 JavaScript 片段识别成一张卡片，放到界面能承载它的位置。卡片能有按钮、输入框，理论上也能有更复杂的组件。可是如果只显示出来，它和一张图没有多大分别。

回程才是关键：用户按了哪个按钮，当时界面是什么状态，把这些信息整理成一次输入，交还给会话。下一次模型作答，又可以给出更新过的界面。鼠标擅长指出“就是这个”，自然语言擅长说“我希望接下来怎样”。老师要演示的是把两件事接起来，不是让一段模型生成的代码任意支配整个应用。

### 1:14:02–1:15:03　生成的文字怎样变成八个能点的选项？

老师说这也是几分钟试出来的原型，很多细节还很粗。他打开之前的成语接龙会话，先不看卡片，往上翻到模型的回答，选中其中一个特别的标记。

<figure class="demo" id="d39" data-time="1:14:18" title="回答中可以直接看到卡片源码">
<img src="assets/screen/d39.webp" width="457" height="73" alt="成语接龙会话中，模型文字下面是一段 HTML 与样式，外层 div 的 _dsh_dynui 标记被选中。" />
<samp>&lt;div class="<strong>_dsh_dynui</strong>"&gt;〔节略〕</samp>
</figure>

口头说的是 dsh 的动态 UI；画面上实际用的是外层 `div` 的 `_dsh_dynui` 类名。双方约定好这个记号，插件才知道要把回复里的哪一块作为交互界面。老师把画面缩小，滚到可以看到整张卡片的地方。

<figure class="demo" id="d40" data-time="1:14:46" title="开局不是文本输入框，而是八个候选">
<img src="assets/screen/d40.webp" width="474" height="267" alt="Interactive UI 的成语接龙卡片列出两排候选，第一排有画蛇添足、守株待兔、世外桃源和大器晚成，第二排有惊弓之鸟等。" />
<samp><strong>成语接龙</strong>　·　选一个，然后开局</samp>
</figure>

空白的成语链下面有两排按钮。老师提醒大家，目前每轮要求模型把带行为的整块代码重写一遍，所以输出很长。若把通用部件留下，只让模型描述变化，表达可以短得多。不过接下来看到的仍然是整张重生的版本。

### 1:15:03–1:15:58　点“惊弓之鸟”以后，是谁在输入框里说话？

老师挑了“惊弓之鸟”开局，让大家盯着按钮以外的地方。卡片进入等待，对话下面多出一条用户消息。他没有手工把整段要求再打一遍；卡片把所点的词、当前链和下一轮要求拼成了一段话。

<figure class="demo" id="d41" data-time="1:15:08" title="一次点击变成一条新消息">
<img src="assets/screen/d41.webp" width="474" height="250" alt="卡片选中惊弓之鸟并显示等待，下面新出现的用户消息带有轮次、选择、当前链和下一轮的要求。" />
<samp>〔节略〕我选了「<strong>惊弓之鸟</strong>」〔节略〕请接「<strong>鸟</strong>」，并给出新的一轮 8 个备选。</samp>
</figure>

模型接了“鸟语花香”。老师说理论上可以回一个界面补丁，马上又纠正：眼下并没有做 patch，模型直接重新生成一张卡。等它回来，前两个词都还在，轮到人接“香”。

<figure class="demo" id="d42" data-time="1:15:40" title="下一轮带着旧状态，也带着不合规则的候选">
<img src="assets/screen/d42.webp" width="465" height="236" alt="顶部的成语链是惊弓之鸟、鸟语花香。卡片写着请你接“香”字，候选却包括书香门第。" />
<samp>惊弓之鸟 → 鸟语花香<br/>请你接「<strong>香</strong>」字　·　候选有“<strong>书香门第</strong>”</samp>
</figure>

问题也跟着来了。明明写的是接“香”，候选里却有“书香门第”，第二个字是香，第一个不是。老师说这里有些 bug，提到自己关掉了思考。能看出的事实是前面的链被带到了下一轮，而候选并不全合规则；没有开关思考做对照，不能把错误原因就此定下来。

### 1:15:58–1:17:32　让界面存棋盘，让模型来下棋，能不能分开做？

接龙还没结束，老师又开了一个会话。既然可以当场说出自己要的界面，这次让 dynui 做个五子棋：状态放在 UI 里，落子要经过模型思考；要让大家少等一会儿，代码尽可能短。

<figure class="demo" id="d43" data-time="1:16:42" title="新会话：谁来走五子棋？">
<img src="assets/screen/d43.webp" width="358" height="53" alt="老师要求用 dynui 做五子棋，把状态留在 UI，落子由模型思考，代码尽量短。" />
<samp>用 dynui 做一个五子棋。要求五子棋的状态在 <strong>UI</strong> 里〔节略〕代码要尽可能短一点</samp>
</figure>

等新任务运行时，他切回接龙。链条已经从“鸟语花香”往后接了“香火不绝”“绝处逢生”，老师又选一项。再看卡片，后面是“生龙活虎”“虎头蛇尾”，轮到接“尾”。

<figure class="demo" id="d44" data-time="1:17:25" title="回到成语接龙，检查第四轮">
<img src="assets/screen/d44.webp" width="413" height="247" alt="接龙链已经走过香火不绝、绝处逢生、生龙活虎和虎头蛇尾。尾字是尾，候选有尾大不掉、委曲求全和娓娓道来等。" />
<samp>生龙活虎 → <strong>虎头蛇尾</strong>　·　请你接「尾」字</samp>
</figure>

“尾大不掉”能直接接；其余选项里还有“委曲求全”“娓娓道来”。要按相同的字还是允许同音，仍需要游戏自己定清规则。老师此时更关心的是，不断来回生成卡片会把上下文拉得很长，可以让别的插件协助压缩、管理，甚至分叉会话。如果交互已经能围绕任务本身组织，原来占了大半个屏幕的聊天框也不一定非留着。

### 1:17:32–1:17:57　第一手刚落下，棋盘怎么就少了一截？

回到五子棋，模型已经生成了棋盘。老师先挑出了一个显示问题：五子棋应该落在交点上。先不纠结，试着下一手。仔细看第一手之后的瞬间，黑子出现了，方格却只剩上面几行，最后一行也没有画满。

<figure class="demo" id="d45" data-time="1:17:42" title="第一手落下后，棋盘只剩上面几行">
<img src="assets/screen/d45.webp" width="232" height="144" alt="第一手黑子出现，棋盘右下部分不再画方格，下面是一大片空白背景。" />
</figure>

有几秒钟，课堂安静下来等它处理。再看对话里自动产生的那句话，开头还很清楚，X 落在第 7 行第 7 列，接着附上一段棋盘，让模型思考后落 O，再发回一份控件。

<figure class="demo" id="d46" data-time="1:17:53" title="点完黑子，回送的棋盘好像短了一截">
<img src="assets/screen/d46.webp" width="312" height="95" alt="自动生成的用户消息写着 X 落子行 7 列 7，随后的棋盘字符串只有几段，要求模型思考后落 O 并重发控件。" />
<samp>[dynui] 五子棋：<strong>X 落子 行 7 列 7</strong>，棋盘〔节略〕请思考后落 O，并重发控件 HTML〔节略〕</samp>
</figure>

问题不只在格子上：这段随点击送回的棋盘表示看起来也短了。老师提到这里开了低档思考，并没有停下来查每个字符。到片尾问插件原理时，助手才在回答末尾顺便给出一个解释。

### 1:17:57–1:18:47　出现一黑一白两颗子，能证明走对了吗？

老师先承认，这当然不是个成熟的产品。他回想 GPT-3.5 刚出来那阵子，印象里连让它从五十数到一百，也可能数着数着就重复同一个数。看那时的样子，很容易断定它慢又不好用；他自己更愿意追问，既然已经能做到一点点，改掉眼前那些毛病以后还能走多远？这是他看原型的角度，不是把故障说成成功。

<figure class="demo" id="d47" data-time="1:18:35" title="更新后的棋盘出现黑白两子">
<img src="assets/screen/d47.webp" width="239" height="249" alt="卡片左边是方格棋盘，黑子右下方相邻位置有一颗白子。仅凭两颗棋子不能确认整局状态正确。" />
</figure>

新一张卡回来，他指给大家看，黑子在这里，白子在旁边。双向交互确实走过了一轮；再往前一步，说原来整张棋盘都传对了、每一步都合法，单凭这两颗棋子还证明不了。老师于是换了一种用 Agent 的办法：先让它做出想要的东西，现在反过来让它解释自己究竟改了什么。

## 让两个助手反过来解释刚才的程序

### 1:18:47–1:20:25　同一个问题，分别去问做卡片和做画布的助手

他在五子棋下面输入新的要求：不要再做 UI，去看 dynui 插件本身，说明上下文怎样进来、怎样管理，接入到底侵入了多少地方，有没有改动底层，怎样解耦。问题变了，验收对象也从下一手棋变成了代码与系统的边界。

<figure class="demo" id="d48" data-time="1:19:29" title="不再生成界面，改查 dynui 插件的接入方式">
<img src="assets/screen/d48.webp" width="307" height="73" alt="老师要求停止做 UI，转而解释上下文注入、入口数、是否改动 dsh 和 Cordis 以及如何解耦。" />
<samp>不要再做 UI 了。你能看一下 dynui 的插件实现，到底是怎么实现上下文的注入、管理的？〔节略〕</samp>
</figure>

接着另开一个命令行 Coding Agent。投屏分成左右两边，左边是课程讲义，右边是 Pi，所在目录是 `dsh-excalidraw`。这次问的是另一个项目：把这样一个有分量的应用和 dsh 连起来，它们之间究竟怎么通信？

老师说，动手前可以先凭基本原理想清“这种交接应该做得到”，再大胆让模型去实现。现在有两份回答在路上：网页里的 dsh 在解释动态卡片，终端里的 Pi 在读画布插件。下面几次切屏要跟着问题走，不要把一边的答案安到另一边。

### 1:20:25–1:21:34　画布的工具调用结束了，改动就已经生效了吗？

最先看的是 Pi。老师从终端里读到，这个应用以 Cordis 插件的形式进入宿主进程。等了一会儿，答复滚到他最感兴趣的位置：工具调用**不直接改画布，只暂存结果**。

<figure class="demo" id="d49" data-time="1:20:51" title="Pi 怎样解释候选结果与画布提交">
<img src="assets/screen/d49.webp" width="360" height="195" alt="终端里的模型解释说，工具先校验替换内容并暂存，成功结束后才换掉选区；失败、超时或取消时保留原件。" />
<samp>工具调用<strong>不直接改画布</strong>，只“暂存”〔节略〕<br/>replace_selection　→　prepareReplacement()　→　run.result</samp>
</figure>

按这份回答的解释，开始时建立一项任务，记下并锁住选中的对象 ID，其他地方仍能编辑。模型给出的替换内容先经过检查，作为这一轮的候选保留下来。等回合成功收尾，才真正用候选换掉选区。失败、超时或取消时，应该解锁并保留原件。老师把其中的对应关系读了出来：画布对应会话，编辑请求对应工具调用，提交则在回合结束时发生。

这就解释了为什么只要给原应用接上一层很薄的对象交接机制。可它真能和其他插件自然组合吗？老师把这个问题追给 Pi，还说眼下这版可能没做这样的组合。刚才示范过正常返回和拖动图形；超时、取消、重启怎样处理，是终端给出的实现说明，并没有当场逐项触发。

### 1:21:34–1:22:53　模型怎么知道这里必须写一个特别的标记？

切回 dsh 的长答复。老师特别想看它怎么把信息交给模型：假如开发者规定了一个特殊的 `div`，模型又没听过这个规定，正常回答一段文字，怎么会凭空变出一张卡？也可以把约定想成一门小语言，重要的是输出者先知道它的规则。

<figure class="demo" id="d50" data-time="1:21:45" title="dsh 的回答把上下文注入分成几个方向">
<img src="assets/screen/d50.webp" width="438" height="237" alt="模型把提示词、回复中的约定标记和 Session 投影分开解释。可见 ctx.systemPrompt.section、HTML 标记和 session projection。" />
<samp>给模型的上下文注入：<strong>只塞一段静态提示词</strong>。<br/>模型输出 → UI 的状态提取：<strong>不新增消息类型，靠标记 + 投影</strong>。</samp>
</figure>

老师先说这是 Cordis 的设计，随即补上一句，更准确地说还加上了 DeepSeek Harness 的核心抽象。屏幕上显示，插件借 `ctx.systemPrompt.section` 放进约 1.5 KB 的静态协议说明。这是告诉模型**怎么写**，不是每次都把整份棋局偷偷塞进系统提示。

反过来，怎样从模型的输出得到当前界面？回答说，不另造一种聊天消息。助手仍然产生普通文本，插件认出约定的标记，从记录中提取这轮需要的卡片状态。老师又点了一次 Event Sourcing：以前留下来的事实，在这里有了第三种读法。

### 1:22:53–1:24:01　再看回程：每点一下，会不会多跑一轮？

输出结束时，插件检查有没有符合约定的内容，有就更新自己的显示。老师说，具体是否插进某个 slot，他当时不知道；这并不妨碍先看清宿主和插件在哪里交接。答复往下滚到反方向：点击产生的信息怎样送回模型？

<figure class="demo" id="d51" data-time="1:23:09" title="点击回去的消息到底排在哪里？">
<img src="assets/screen/d51.webp" width="442" height="198" alt="dsh 助手的解释分开了交互卡片与对话。卡片的选择会作为普通用户消息排进后续一轮，不是直接调用 Agent 的 inject 接口。" />
<samp><strong>UI 面板 → 模型：复用普通用户消息通道。</strong><br/>〔节略〕queue 表示追加一轮〔节略〕user/message。</samp>
</figure>

按网页助手的说法，卡片的动作复用了普通用户消息的通道，排进新一轮。这里界面协议口中的“注入”不能直接等同于前面那个不主动唤醒 Agent 的 `inject`。点一次，可能就多跑完整一轮，多付一次输入、输出和等待的代价。〔界面执行细节节述：模型生成的内容不可信，应隔离显示、限制能力、核对传回的消息。〕

老师继续看接入点：服务依赖、会话投影、系统提示、浏览器端的消息入口和打包配置。中间他也说了句“这个有点入侵”。所以最后说“没有动底层架构”，并不是说插件没有引入自己的库、没有加入提示词、也不需要任何装配。

<figure class="demo" id="d52" data-time="1:23:55" title="模型追查短棋盘：字符串下标还是数字？">
<img src="assets/screen/d52.webp" width="432" height="116" alt="回复附注声称消息里已是六行，怀疑从 dataset 取出的下标是字符串，拼接后切片起点错了。画面是诊断文字，不是修复后的测试。" />
<samp>〔节略〕<strong>const i = e.target.dataset.i</strong> 是字符串，B.slice(i + 1) 实际成了 <strong>B.slice('961')</strong>〔节略〕</samp>
</figure>

答复末尾还多出一段有关短棋盘的附注。**这是模型的诊断，不是老师已经证实的修复。** 它说日志里的消息只有 147 个字符，只有六行棋盘，怀疑生成的控件把下标当成字符串：读出的若是 `"96"`，加 1 会拼成 `"961"`，截取余下棋盘时便从过远的位置开始，尾巴都丢了。147 是整条消息的字符数，不能当成还剩 147 个格子。课堂没有改完代码再下第二盘来检验。

### 1:24:01–1:25:00　画布插件限制自己的工具，会影响别人的 Agent 吗？

再切回 Pi。答复说它用的是这个 Agent 的作用域，不是拿全局上下文来改所有 Agent。老师特别注意框架在这里提供的约束：有些操作需要一个匹配的作用域，拿错了就不能照常执行。

<figure class="demo" id="d53" data-time="1:24:09" title="Pi 的第二个判断针对作用域">
<img src="assets/screen/d53.webp" width="357" height="94" alt="终端答复强调传给画布 Agent 的 context 不是全局 context，而是一个 Agent 的 scope。" />
<samp>关键在于 setup(agentCtx) 拿到的不是全局 ctx，而是 <strong>agent scope</strong>〔节略〕</samp>
</figure>

还有一种容易串台的地方：插件确实在旁听全局的助手输出流。那另一个会话的结果会不会也被画成一只乌龟？屏幕的说明是，回调要核对发出事件的 Agent 是不是自己这项任务所持有的那个对象，不相同就不处理。老师把过程概括成：后台推进自己的推理会话，再拿回结果给画布。

这仍不等于证明插件在所有方面完全隔离。尤其是刚才追问的组合能力，老师承认这次只是把想要的功能先做出来，没有刻意把它跟其他插件一一配合过。

## 一套个人工具能不能跟着人走？

### 1:25:00–1:26:16　隔开别人的状态，会不会也隔开本来想借的能力？

老师转回黑板，说要看先前那张图。右边投屏还停留在 Pi 的答复，末尾恰好列出另一面。

<figure class="demo" id="d54" data-time="1:25:15" title="模型也列出画布方案的取舍">
<img src="assets/screen/d54.webp" width="359" height="127" alt="终端回答说画布会话同时只能跑一个 job，还有模型选择和兼容既有能力的代价。这是模型对当前实现的解释。" />
<samp>一个真正的取舍点〔节略〕<strong>一个画布同时只能有一个 job</strong>〔节略〕</samp>
</figure>

按 Pi 对这份原型的判断，一张画布同时只跑一项编辑任务，模型配置和能用的工具也有自己的限制。选择一个窄而可控的环境，可能就接不到用户原来选好的模型和整套通用工具。这里是屏幕上助手的补充，老师已经在谈更大的生态了。

图的一边是个人开发者。有经验的人也许能看出某个设计还可以怎样发挥，却未必有时间去试一大堆稀奇的点子。学生有时间动手，做个驾驶舱或把界面改好看一些，其中也会有 Better Sidebar 这样很实用的想法。另一边则是愿不愿意认真接入的厂商。代码开放，和谁愿意为它做产品、谁能挣到钱，还是不同的问题。

### 1:26:16–1:27:28　只做到了七八成功能的办公软件，你会选它吗？

老师给大家出了一道选择题。假设有一款办公软件，功能只有 WPS Office 的七八成，却可以直接接入用户自己的 Agent 环境。面对更完整的原产品和这个替代品，你会用哪一个？

这里变的不是菜单数量。打开文档以后，另一端是自己常用的助手、自己的数据库、习惯的内容生成器。老师说自己就在用 Agent 管个人资料库，最近还碰上一个涉及保密、不便公开的表格。举其中一个可以讨论的要求就够了：把自己从 **2021 年到现在**发表的论文全填进去。

可以让 Coding Agent 看屏幕、找位置、逐项输入，靠 Computer Use 把这件事做完。可记录本来就在自己的数据库里，表格也知道哪几行需要什么数据，为什么还要让两者隔着一张张截图认对方？

### 1:27:28–1:28:28　能不能让“论文列表”直接接到资料库？

设想个人环境里已经有一个接资料库的插件，能按任务提供需要的个人信息、论文记录等。现在大型应用把待填的论文列表作为任务交进公共通道，自己熟悉的工具、记忆和 Bot 可以协作取数，整理成需要的格式，再交回原来的表格。

<figure class="demo" id="d55" data-time="1:28:18" title="收尾的黑板：多个应用和总线相连">
<img src="assets/screen/d55.webp" width="255" height="136" alt="板书上部是连接各方块的总线，下面有应用、Web UI 等字样，左上角标有 db。手写小字不作逐字解读。" />
</figure>

老师指着黑板上接到一起的应用和数据库，说这样一来，中间就不必反复截图、让模型找输入框、模拟点击，省去的是绕道屏幕的那些工作。他把这种能让多种应用共享能力、把事情在里面办完的环境称作一个“操作系统”。这里没有投出一张已经填好的真实表格：收尾用的是板书推演。

### 1:28:28–1:29:24　再往下一层，还有哪些东西可以重做？

这就是老师喜欢这套架构的原因。他希望大家不只在现成的聊天界面上想插件，还可以往上看每一个大型应用应该怎样设计，往下看有没有另一层可以给这些 Agent 提供能力。

他提到自己正在做一个暂时不能细讲的 Agent OS 项目，思路也有 Everything Is a Plugin 的相似之处，所处层次不同，可以并行发展、为上层提供更多能力。老师预期，今天习以为常的许多软件形态可能很快会有根本变化。这是他对未来的判断。最后，他预告下一讲再看 DeepSeek Harness 中 Agent Native 开发的部分，说完“今天下课”，原片结束。

## 来源、许可与校订

- 蒋炎岩，南京大学《生成式软件工程》2026 秋，[课程主页与课表](https://jyywiki.cn/GSE/2026/)、[第 9 讲《DeepSeek Harness》讲义](https://jyywiki.cn/GSE/2026/lect9.md)、[第 9 讲幻灯片](https://jyywiki.cn/GSE/2026/slides9.html)。官网课程内容依 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 署名、非商业使用。重新编排了原页层级、分段、图注和讲义位置，加入时间标记、校订与示例核算。紫色带标记的文字沿用原课件对 AI 扩写的标注；第 3 页原无标题，按照片补题。第 6 页附带的规格书另标节选，不是课堂逐条讲过的产品保证。
- 录像：[作者课程合集](https://space.bilibili.com/202224425/lists/8942017?type=season)第 9 项，[原片 BV144nc6KEA4](https://www.bilibili.com/video/BV144nc6KEA4/)。投稿名没有 “(1)”，合集条目和唯一分 P 带 “(1)”，是同一个视频。时间取自该分 P，页头时间指能见到画面的落点，不一定是第一次闪现。没有可用的公开字幕轨；据音轨两遍错窗识别、疑处另行复识并对照静帧，用自己的话逐段整理。停顿、重复和少数辨不准的英文名作了归并，未补写听不清的同学发言。
- 课堂打开的论文：Jeffrey Dean、Sanjay Ghemawat，[*MapReduce: Simplified Data Processing on Large Clusters*](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean_html/index.html)，OSDI 2004，§2.1、图 1、§4.5 与附录 A。校园底图由老师说明取自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。约 04:47 两个短促的英文名称可对照同类工具 [grill-me](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md)、[grill-with-docs](https://github.com/mattpocock/skills/blob/main/docs/engineering/grill-with-docs.md)，未据读音认定具体安装版本。
- 原课件的 QJE 客服研究、工作集与抖动、Feature Interaction 三处外链在本次核对中无法直接读取，保留原页文字，不把它们当成已核读的论文。终端和网页中的模型说明均按现场材料呈现，未另作源码审计。有关网络环境、设备信息、宿主授权与动态内容执行的例子仅节述工程约束及防护边界。
- 官网许可不自动覆盖录像、论文、地图、软件界面、照片及其他第三方内容。课中截图按讲解需要截取局部，相关权利归原作者或权利人；未提供原片、音轨或逐字字幕。
