---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 8 讲《Agent Native 开发》
video: Agent-native 开发 [08-Raw/26生成式软件工程/NJU] · BV11LWw6VEHW · 1:37:10
license: 官网页面教学文字按 CC BY-NC 4.0 署名改编。课堂为中文译述；录像与第三方作品不因收录取得同一许可。
status: 00:00–1:37:10。24 页课件均见于投影；第 9 页安全节选，第 13 页原无标题。讲义原文按主题随页折叠。
---

# Agent Native 开发 · 课堂整理

## 把增加的算力花在哪条路上

### 00:00–01:42　额度快重置了，给机器留一道什么题？

课上到将近一半，蒋老师把今天的问题写在编辑器顶端：**Agent Native 开发，究竟怎么做？** 右边的终端还空着。他先问，有人趁今天额度要重置，给 Agent 设了一个很长的目标让它继续跑吗？

他自己平时会攒着一些特别费 token 的问题。例如一道复杂的数学证明，他还不知道怎么证；真让模型放开做，可能把一周额度都用完。临离开办公室，在额度将重置的时候给它设好目标，让它接着试。这里说的是怎样安排一次尝试，没有宣布证明已经做出来。

**00:40 左右，他打开刚发布的实验 2「Deeper Research」。** 第一个实验更像一个产品：给自己做个助手。现在市面上也有这样的东西，他把一些每天定时做的事迁到了 Grok-bot。实验页上嵌着一张已有会话的截图，左边有给小朋友做的每日新闻，右边是 Morning Paper。前者做成播客，开车时可以听；后者每天送来论文，还夹着 GitHub Trending 的项目。

他指的是一篇关于 GPU 内核的论文。那一大段中文是他调整过提示词之后收到的；直接说一句“总结论文”，结果未必一样。今天没有在课上重新跑这次推送。要往前走一步，得从助手已经能做的事里抽出一个小问题。

### 01:42–03:50　先想出一个办法，为什么还要再找几个？

过去，助手可以消化邮件、查个人资料库再回答。现在不改掉这个入口，只多给使用者一个选择：同一件事，你愿意让机器花多大力气？

<figure class="demo" id="d01" data-time="01:48" title="Lab 2 给 effort 的定义">
<img src="assets/screen/d01.webp" width="647" height="137" alt="实验要求框说明保留原有使用方式，增加一个可调计算预算的选项，目标是多探索、查证、修改。" />
<samp>增加一个额外的 <strong>effort</strong> 选项，调节它投入的计算预算。</samp>
</figure>

会把一件事做很久，和一开始就能选到好方向，是两种能力。蒋老师说，带博士生时也会碰到这样的事：拿来一个研究问题，学生想出一个听起来很有道理的点子。接下来呢？实现原型、优化、把实验结果再做好一点。每一步都有正当理由，一转眼在这条路上已经走得很深了。

他转身在黑板右边写下 `problem`，从顶点往下拉一条很长的线，又在离起点不远的地方画开好几条分叉。沿一条路钻到底是深度优先。比如研究某一类 Python 代码补全问题，题目可以非常窄，也可以做得非常深。可研究训练还有另一层价值：你知道自己是在一个很大的设计空间里，从许多可能性中找到了这个解。

他拿巴甫洛夫的狗打比方：如果只奖最后有没有完成任务，就很容易错过另一件事。越靠近树根的岔路，选错以后的代价可能越大。能否先在浅层多走几个方向，看出差别，再钻下去？他在图上另标了广度优先。计算预算有限，二者不能都无止境地做。

### 03:50–05:37　为什么找两个会互相挑刺的模型？

第二个实验就是自己安排这样的循环。老师往下滚过搜索树示意图，停到一个叫 Humanize 的例子。他说自己一直在旁观这个项目的讨论。团队试过不少费 token 的多 Agent 协作方式，其中一个让他印象很深的做法，是让 GPT 和 Claude 互相做 review，专门挑对方的毛病。

找两个人讨论，有时第一个人说“我觉得这样更好”，第二个人很快就同意了。名义上多了一位评审，在黑板上却仍然只走了一条边。换两个有不同偏好的模型，一个坚持往左，另一个倾向往右，才可能真的看见两条路。老师是在转述自己看到的实践，不是现场比较所有组合、得出一个固定排名。

还有一件事是给它材料。第一回积攒的可能是自己的实验作业、奖学金申请和简历。做更深入的调研，知识库还得容纳研究论文、博客、GitHub 上的项目，甚至读书时摘出来的片段。哪一份材料能在下一步改变选择，比简单把资料堆在一起更值得琢磨。

他又滚回实验开头。这个实验可以做得简单，也有很大的自由度；可以选择不做，课照样听完。差别要到自己跟完一条 Agent 的行动轨迹才会显出来。

### 05:37–08:46　一开始就画一条直线，会把哪些选择抹掉？

实验页切回投影片，老师说，亲眼观察过才有只属于自己的体会。他没有擦掉刚才那棵搜索树，而是在旁边再画了一座三层的三角形。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">05:50</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>本页起，紫色带 AI 的文字沿用官网课件的模型扩写标记。页上有这句话，不等于老师口头说过或赞同它。</p>
<h5>软件工程与项目管理</h5>
<ul>
<li>软件工程<ul>
<li>Intent, spec, impl gap</li>
</ul>
</li>
<li>项目管理<ul>
<li>Git, Jujutsu, ...</li>
</ul>
</li>
</ul>
<h5>需求和架构</h5>
<ul>
<li>不可避免的 essential complexity，以及需要应对的 accidental complexity</li>
<li>各种弥补 gap 的实践范式、方法、工具……</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜哪些复杂性本来就在那里？</summary>
<p>前几讲一直在讨论软件工程里的几道缝隙：人的意图（Intent）怎样变成规格说明（Spec），规格又怎样变成实现（Implementation）。版本管理帮助我们保存、比较和协调变化；需求分析与架构设计帮助我们理解问题，把复杂性放在合适的位置。问题本身带来的本质复杂性（essential complexity）不能凭空消失，工具、表示和实现方式额外引入的偶然复杂性（accidental complexity），则值得我们不断消减。</p>
</details>
</section>

做一门课的大作业，或者组个小团队做产品，人脑装得下的愿望可能只有一句。说出这一句，已经是在许多可能的意图中选出了一个点。**同一个意图有多种规格，同一个规格又能导出多种实现。** 从顶点一路连到底，看上去最省事，图中却有成片的地方根本没去过。

换一个走法。在意图还不清楚时，先访谈、列检查项，和委托人来回问答。对方自己很清楚要办成什么事，就有机会把第一步走准。到规格、架构这一层，再找有经验的架构师讨论：该用什么数据库？要不要采用事件溯源（event sourcing）？他还提到一场围绕 Pi 的设计讨论：不一定选这个名词，换一种函数式设计，也可能一样要把关键状态持久化。

<figure class="demo" id="d02" data-time="07:56" title="一条意图分出多种规格和实现">
<img src="assets/screen/d02.webp" width="186" height="128" alt="板书从顶点往下画出多条路，在 Spec 和 Impl 层之间又分叉，底下另有一条回转的线。" />
</figure>

一个评审在上层反复问几次，另一个在下层再帮忙筛掉几种设计。最后交付的产品看起来在办同一件事，可维护性、可观测性可能已经相差很远。UML 建模也放在这里理解：用共同的表达方式，尽早约束讨论，别等实现完了才发现各想各的。

从 VS Code 这样的开发环境，到 Git 工作树、Jujutsu，工具帮人管理沿途的状态。老师给了一个日常做法：每天看到推送来的热门项目，顺手进去看一眼它用了什么技术，再追问几分钟。看过足够多实现，下一次才容易想到原来还有别的路。

### 08:46–11:09　还没想明白，为什么现在就可以开工？

设计值得多讨论，AI 却给了人一种看似相反的能力：随时开始。一个念头刚出现，甚至规格还在争论，都能让它先往下走一段，拿一份具体的东西回来。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">开始：构建原型</h4><time class="recording">09:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件补充：</strong>风洞资料在投影片上。课堂上展开的是软件原型、典型用例和四个并行会话。</p>
<h5>无论如何，在某个时刻我们都应该<strong>开始</strong></h5>
<ul>
<li>构建一个符合当前 spec 的原型</li>
<li>Let it fail... 但看看我们做出了个什么</li>
</ul>
<h5>原型也在检验我们的预期</h5>
<ul>
<li><span class="aigc">符合 spec，并不保证 spec 中的假设成立；原型让隐含假设变成可观察的结果。</span></li>
<li><span class="aigc">1901 年，莱特兄弟滑翔机的升力仅达预测的 1/3；他们随后自建风洞，重新测量翼型的升阻力——失败让他们重新检查设计所依据的数据。<a href="https://www.grc.nasa.gov/WWW/k-12/airplane/wrights/test1901.html">NASA</a></span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜让原型替我们检验假设</summary>
<p>这些道理都重要，但不能让我们永远停留在讨论道理的阶段。在某个时刻，我们总得开始：做出一个符合当前 Spec 的原型，让它运行起来，看看究竟造出了什么。</p>
<p>“Let it fail”并不是鼓励随便交差，而是允许原型暴露我们的错误。实现可能没有满足规格，规格也可能没有表达真正的需求；即使两者都对上了，需求里关于用户、规模和运行环境的假设仍然可能不成立。纸面上说得通的选课系统，遇到两个人同时抢最后一个名额，就可能出现另一副面孔。先把想法变成可以观察的东西，才有机会知道下一步该改实现、改规格，还是改架构。</p>
<p>当越来越多实现工作交给 AI，问题也就从“怎样让它写出这段代码”，扩展成“怎样组织一个能够持续开发、验证和修正的软件生产过程”。这就是本讲讨论 Agent Native 开发的起点：从一开始，就把 Agent 当作实际参与工作的开发者，为它设计工作环境。</p>
</details>
</section>

这条线可能走不到底。写到一半，代码已经乱到自己不想看，或者继续改一点东西就寸步难行。那也有用：在讨论中换一个决定，再生成一版，比较趋势究竟是变好还是变坏。原型是拿来检验一个选择的，并不要求第一份产物一定留下来。

如果两个子系统的需求真能分开，可以同时开两个 Agent。老师描述自己的工作台：一个终端复用窗口分成四格，一格一个 Agent。再开，先跟不上的是自己，输出已经看不过来。四个是他当时能照看的数量，不是工具的并发上限。

他把 **Let it fail** 说得很具体：站在纸上的架构前，想象又来一种使用者、用户数涨上去、两个模块发生原先没预料到的交互，会怎样？人脑很难一直推演。先让机器做出来，放进几种典型用例，再回过头评。原本得由自己在脑中做的一部分预测，现在可以交给一个能动手的东西。

## 一百多行程序能把模型带到哪里

### 11:09–13:06　从聊天框到自己调用工具

蒋老师让大家回想 2023 年前后的新闻。那时不少同学还在上中学。ChatGPT 的表现让人吃惊，紧跟着就是提醒：模型会编造东西，不能什么都信。后来出现了 Devin 这一批很早的编程 Agent，宣称能自己解决相当复杂的问题，大家仍在观望。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">Agent Loop</h4><time class="recording">11:40</time></header>
<div class="slide-copy">
<h5>AI 越来越自主</h5>
<ul>
<li>ChatGPT, AutoGPT, Devin, Claude Code, ... AI 越来越<strong>自主</strong></li>
<li>理论上说，“足够好”的模型，给他一个 bash tool 就够了<ul>
<li>可以去造芯片、证明黎曼猜想……</li>
</ul>
</li>
</ul>
<h5>但如果模型还没有“万能”到和最好的人一样？</h5>
<ul>
<li>尤其是目前品味还有点难学</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜什么时候一个 Bash 就够了？</summary>
<p>从聊天式问答，到能够读写文件、执行命令和使用工具的 Agent，AI 越来越自主。把这种能力推到极端，可以作一个思想实验：如果模型足够聪明，拥有足够的工具、资源和行动权限，也许给它一个 Bash 入口，它就能组织完成极其复杂的工作。造芯片、证明黎曼猜想，是对这种想象的夸张表达，并不是说今天的模型已经具备这些能力。</p>
<p>现实的问题恰恰在于，模型还没有万能到可以放心托付一切。尤其是工程品味：什么值得抽象，哪里应该保持简单，什么改动正在让项目变得难以维护，并不容易只靠一句提示词教会。既然一次回答不能解决全部问题，能不能让它不断尝试？</p>
</details>
</section>

他的疑问是，当时连 GPT-4 说着说着都可能不知道在说什么，又还没有后来 o1 那样的推理方式，把行动也交给模型，真能行吗？

从另一个极端想：一个学会了解题过程、又不知疲倦的系统，接到任务后，理论上可以一直试，直到找到一个相当好的解。可现实里，尝试时间和完成任务本身都有代价。他又拿带学生举例：有人特别喜欢在设计阶段把所有文献读完，导师反而要提醒，时间有限，有些知识得等到真要用时再学，先把问题往前推。

### 13:06–15:12　如果给一个足够好的模型一个 Shell 呢？

在他看来，边推理边调用工具的 ReAct 型 Agent，往往在另一个方向走得偏了。它也会停一下，想想是不是还有别的办法。看 DeepSeek 的输出，常有类似“等一等”的转折。但一旦找到看似可行的路线，就很快沿着这条路做下去；有时任务实在太难，它又会直接说解决不了，停在那里。

他把这种倾向和训练中完成任务、尽快完成任务的压力联系起来。这是他对行为的解释，课上没展示模型训练时的奖励记录。

接着是个思想实验。假如把一个人知道的东西都教给模型，只给一个 Bash 或 Python 入口，能不能完成这个人能在电脑上做的事？在图形界面普及以前，人也通过 Shell 和其他工具交互，写文档、读材料、做很复杂的工作。他提到 Knuth 写《计算机程序设计艺术》的年代。造芯片、证明黎曼猜想，是把“足够好”推到极端的说法。

要是来了这么一位什么都知道的高手，连何时该探索、何时该深入也不必教。问题恰好在于今天还没到这一步。**15:11，Ralph 的图片闪了一下，他退回来，先给大家看一个更小的程序。**

### 15:12–18:05　玩具和产品，先差在一处写死的超时

右边的终端列出几个文件，老师打开 `agent.py`。他问大家有没有亲手实现过这种 Agent。现在有一个办法可以很快了解成熟软件：先自己做出最小的核心，然后拿它和一个真正的产品比。对方多了什么？先挑一个差别，试着把它加进来，就能体会软件是怎样一点点长大的。

翻到文件开头，他先确认投影没有把密钥露出来，又提醒同学，离开电脑要锁屏，别把授权材料暴露在旁人面前。**这里仅保留凭证保护的提醒，略去访问凭证的操作细节。**

<figure class="demo" id="d03" data-time="16:45" title="最小 Agent 只登记了一个工具">
<img src="assets/screen/d03.webp" width="359" height="171" alt="agent.py 把系统提示和名为 bash 的函数放在一起，参数要求提供字符串 command。" />
<samp>SYSTEM_PROMPT = "使用 bash 完成当前目录下的任务，中文回复。"<br />〔节略〕<br />"name": "<strong>bash</strong>"<br />〔节略〕<br />"required": ["<strong>command</strong>"]</samp>
</figure>

屏幕上的工具说明只是一个可以序列化成 JSON 的 Python 对象。它告诉模型，这里有一个叫 `bash` 的函数，能在独立的非交互进程里执行命令并返回退出码和输出；调用它得提供字符串 `command`。**登记了工具，只说明模型知道怎么提请求。** 真正动手的是下面的 `run_bash`。

<figure class="demo" id="d04" data-time="17:00" title="这个 60 由谁决定？">
<img src="assets/screen/d04.webp" width="360" height="251" alt="run_bash 的函数参数只有 command；调用子进程时，光标选中写死的 60，下面单独处理超时。" />
<samp>def run_bash(command):<br />〔节略〕<br /><strong>timeout=60</strong>,<br />〔节略〕<br />except subprocess.TimeoutExpired:<br />　　output = "命令超时。"</samp>
</figure>

**17:00，光标停在 `timeout=60`。** 普通编程 Agent 会估计一条命令该给多长时间。它对环境的感觉不一定准。蒋老师说，自己在校园网里访问 GitHub 形成了某种速度预期，第一次在另一种网络条件下看到一次克隆操作跑满网卡带宽，也很吃惊。他也会对自己的环境过拟合。

一项操作因为时间给少了被中止，成熟产品里的 Agent 也许能换一个时限再试。这份小程序只收 `command`，超时却写死在执行器里，想调也没有那个参数。原来以为补一个功能就行，现在连工具和执行器的接口都要考虑。**没有做出这个最小版本，很可能连这道设计题都想不到。**

### 18:05–19:16　一次回复里有工具请求，接下来谁说话？

他往下翻，越过发送请求、处理返回数据的代码，直接看到主程序。这里用的是 DeepSeek 的对话接口。第一条消息给出系统要求，外层循环从终端收人的输入，把它作为 `user` 消息加进去。

内层先取一次回复，把回复也存进消息序列。接下来才有分岔：没有 `tool_calls`，这一轮就结束，可以等用户再说话；有调用，则逐个取出参数，交给刚才的工具。模型给出的本来也是可以用文本表示的东西，接口已经帮忙做了一层解析。

<figure class="demo" id="d05" data-time="19:11" title="同一轮里，什么时候不再请求工具？">
<img src="assets/screen/d05.webp" width="359" height="258" alt="编辑器里的内层循环读取 reply；没有 tool_calls 就退出，否则把对应调用的输出作为 tool 消息追加。" />
<samp>if not reply.get("tool_calls"):<br />　　<strong>break</strong><br />〔节略〕<br />"role": "<strong>tool</strong>",<br />"tool_call_id": tool_call["id"],<br />"content": output,</samp>
</figure>

工具结果不能只印给坐在终端前的人看。消息要带着 `tool` 这个角色、刚才那次调用的编号和输出，再交回模型。模型这才知道自己的哪个请求得到了什么结果，能继续选择下一步。蒋老师把整个文件说成约 150 行，编辑器翻到底是第 144 行。

### 19:16–21:12　一个 Hi 之后，它为什么给课程做了一张发光卡片？

程序启动，终端先打出一个很大的 `Agent`。老师输入 `Hi`，它不只问好，还查看当前目录，列出四个文件。除了两个程序，还有两份已经存在的名片网页。记住这件事，一会儿他要拿旧网页跟新网页比。

<figure class="demo" id="d06" data-time="19:34" title="交给 MiniAgent 的课程卡片要求">
<img src="assets/screen/d06.webp" width="361" height="33" alt="老师在终端要求生成《生成式软件工程》的简介 HTML 卡片，没有指定颜色和排版。" />
<samp>&gt;&gt;&gt; 你能不能为我生成一个《生成式软件工程》的简介html卡片</samp>
</figure>

只给了 Bash，要怎样交一张网页出来？老师提示，HTML 也是一串字符，能把这串字符写进文件，就已经有了一条路。右边先出现已有页面的内容，随后滚过新页面的样式和脚本。他等了一会儿，感叹写得还真多。

**20:07，会话说已经生成 `gse-intro.html`，还列了预览方法。** 这时给出来的是文件和说明。老师干脆追加一句：

<figure class="demo" id="d07" data-time="20:12" title="交付了文件，再要求打开">
<img src="assets/screen/d07.webp" width="361" height="38" alt="第二条请求用英语问能不能用浏览器打开。" />
<samp>&gt;&gt;&gt; <strong>Can you open it with browser?</strong></samp>
</figure>

模型检查本机有没有图形显示、能找到哪个浏览器。**20:15，桌面分出一个窄窗口，里面已经看得见课程标题。** 随后页面铺满投屏区，老师放大、滚动，移动鼠标时卡片还有倾斜和光效。

<figure class="demo" id="d08" data-time="20:40" title="浏览器里的课程卡片">
<img src="assets/screen/d08.webp" width="569" height="382" alt="深色卡片有 GSE 标志、课程名与生成、智能体、验证、演进四格。" />
</figure>

为什么模型偏偏选了这种风格？老师猜，可能是它见过目录里原来的东西。卡片里写着让模型参与需求、设计、实现、测试和演进，下面还画了一个终端。**那个终端是网页的一部分**，里面的测试行不是老师实际跑过一套测试的记录。

切回真正的终端，模型竟然还没停。它在桌面截图里按一种预想的品牌色抽样。

<figure class="demo" id="d09" data-time="21:00" title="第一次选的观测量认不出页面">
<img src="assets/screen/d09.webp" width="361" height="41" alt="模型抽样一张 1920 乘 1080 的桌面图，品牌蓝为零，深色占比超过百分之九十六。" />
<samp>桌面分辨率: 1920 1080<br />品牌蓝像素占比: <strong>0.00%</strong><br />深色像素占比: 96.19%</samp>
</figure>

已经看见了网页，怎么一种预期的颜色也没找到？黑底也可能只是桌面，凭它还认不出卡片。接下来它又去找页面模拟终端栏上的三个彩色小圆点。

<figure class="demo" id="d10" data-time="21:05" title="模型用截图里的三组像素检查页面">
<img src="assets/screen/d10.webp" width="362" height="58" alt="程序在同一高度找到红、黄、绿三种颜色。三个首个匹配点的横坐标相隔 28 像素。" />
<samp>红 #ff5f57: 197 px [(312, 503)]<br />黄 #febc2e: 188 px [(340, 503)]<br />绿 #28c840: 192 px [(368, 503)]</samp>
</figure>

三组颜色在同一高度出现，模型据此报告卡片已经显示。它在末尾还把第一次打开解释为失败，说后来换了方式。可投屏在第一次请求后很快就已出现页面，老师随后还说看到它开了两个浏览器。**能核实的是页面真的出现了；不能从这份自述反推第一次就一定没打开，更不能从三枚圆点推出课程介绍写得对。** 老师中止了会话。

## 再套一层循环，控制的是什么

### 21:12–23:32　连多做的验证也可能不是你想要的

回到 Agent Loop 那页，蒋老师让大家想想刚才的过程。他只让机器打开一个页面，机器自己生出了不少主意：开窗口、截图、验证，还要问要不要再替你处理后续问题。你也许只想让它向前走，并不想每次都为这些事停下来。

模型自己可以探索。**Harness 的工作，是把它能够做的事情约束在你认为合适的范围里。** 眼下一个很流行的答案叫 Ralph Loop。真正的产品可以复杂得多。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">Ralph Wiggum Loop</h4><time class="recording">22:30</time></header>
<div class="slide-copy">
<p class="class-note"><strong>回翻：</strong>15:11 曾闪过这张图；这里才停下来讲名字，接下来还会往返比较几页。</p>
<h5>为什么叫 Ralph？</h5>
<ul>
<li><span class="aigc">Geoffrey Huntley 借用了《辛普森一家》里 Ralph Wiggum 的名字。</span></li>
<li><span class="aigc">他形容这个方法：有点笨、有点可爱，但从不放弃。<a href="https://linearb.io/dev-interrupted/podcast/inventing-the-ralph-wiggum-loop">命名的由来</a></span></li>
</ul>
<figure class="art" id="p04-art" title="Ralph Wiggum，循环名称的来历"><img alt="《辛普森一家》中的 Ralph Wiggum 站着抬起一只手，手指放在鼻边。" height="564" src="assets/slides/p04.webp" width="345"/></figure>
</div>
</section>

他先在黑板左边补了一个更复杂的例子。过去模型请求一次 Bash 调用；现在也可以让它写一小段 TypeScript，里面有循环，每一遍把循环变量、计算出来的内容填进一段自然语言，再拿这段话派出一个子 Agent。调用可以是异步的，需要结果时再等。老师说自己记不清具体怎么写 `await`，这里只画控制关系，没现场执行这段程序。

再回到这张图。名字为什么就这样定下来了？他笑说，谁先把办法说出来、又说得流行，谁就有机会给它起名字。他选中投影片里的几个字：有点笨，有点可爱，可是从不放弃。

### 23:32–27:25　提示词一字不改，下一次为什么可能做得更好？

三行就够把想法写出来。反复把同一份任务交给 Claude，让它检查已有结果，再动手改。老师特别喜欢 GPT 给他的那句概括：**提示词没变，世界变了。**

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">Ralph Loop</h4><time class="recording">24:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读代码：</strong>这里只写循环骨架。它没有预算或停机判定，不能据此放任其无限运行。老师稍后另开实际脚本。</p>
<h5>同一个任务、检查、修改，直到无法改进</h5>
<ul>
<li>The prompt stays the same, but the world changes.<ul>
<li><span class="aigc">每轮重新开始对话；进展通过工作区里的文件留给下一轮。<a href="https://ghuntley.com/ralph/">Huntley 的原文</a></span></li>
</ul>
</li>
</ul>
<pre><code class="language-bash">while true; do
    cat PROMPT.md | claude -p
done
</code></pre>
<p><span class="aigc"><code>while true</code> 本身不会判断“无法改进”；何时停止，需要另行约定。</span></p>
</div>
<details>
<summary>附录 · 讲义原文｜提示不变，下一轮为什么会不同？</summary>
<p>Geoffrey Huntley 提出的 Ralph Loop 给出了一种非常朴素的形式。名字借用了《辛普森一家》中的 Ralph Wiggum，带着一点笨拙却执着的意味。下面这段代码表达了循环的骨架：</p>
<pre><code class="hljs language-bash"><span class="hljs-keyword">while</span> <span class="hljs-literal">true</span>; <span class="hljs-keyword">do</span>
    <span class="hljs-built_in">cat</span> PROMPT.md | claude -p
<span class="hljs-keyword">done</span>
</code></pre>
<p>每轮都把同一个任务交给 Agent，让它检查当前成果，选择下一项工作，修改并验证。一次会话结束，下一轮重新开始。提示词没变，工作区却变了：上一轮实现了功能、留下了测试结果、记录了失败原因，下一轮就能够接着这些状态继续。这是 <a href="https://ghuntley.com/ralph/">Huntley 对 Ralph 的介绍</a>中值得把握的机制。</p>
<p>循环本身并没有魔法。<code>while true</code> 不会自动识别“已经完成”或“无法改进”，也不能保证下一轮一定比上一轮好。实际使用时，必须另外定义验收条件、预算或停止条件；反复遇到相同失败时，还要判断是不是任务表述、工具或架构出了问题。不断运行是产生进展的机会，能识别进展的反馈才让这些机会有价值。</p>
</details>
</section>

**24:03 后，他退回“只给一个 Bash”的假设，又前后翻了几次。** 真是个无所不能的模型，自己会管理搜索过程。今天的问题是，它可能太快选中一条路，也可能被目录里的现状带着走。刚才生成网页时，目录里已有两份名片；如果已有的不是样式，而是一套很差的架构呢？

他拿指导博士生打比方。学生刚开了一个仓库，导师看了一眼，可以很不客气地说，这种代码不能再拿来。学生虽然难受，却可能听懂了：下个版本要把架构推倒重来。换成一个努力遵循用户指令的模型，加载了满仓库的坏代码，它倒可能把自己的职责理解成**一定要把这堆代码扶起来**。

可是反过来想，线上服务马上要倒，用户只想让它花一分钟救回来。此时自作主张地重构，改变了既有行为，也会让人恼火。听话有道理，不听话有时也有道理；只看现存代码，很难知道眼下是哪一种处境。

Lab 2 可以在多个方向间管理搜索。Ralph 简化成沿一条线前进，尤其适合处理一次会话装不下的任务。蒋老师说，自己看着 Codex 跑长任务，最怕进度很好时突然开始压缩上下文。等了半天，用量增加，压缩完又像暂时忘了刚才在做什么；重新读够材料，刚做顺手，又要压缩。他提到当时似乎已有把窗口扩到 500K 的更新，语气是听来的消息。窗口再大，也还可以问：能不能不靠一条不断膨胀的聊天记录记住全部工作？

### 27:25–30:39　把聊天窗口关掉，剩下什么？

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">Everything Is a State Machine</h4><time class="recording">27:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>回翻：</strong>课上多次切回上一页的三行循环，同时在黑板上展开这张图的含义。</p>
<h5>Workspace = State, Agent = Transition</h5>
<ul>
<li>需求、文档……</li>
<li>当前部分实现、测试用例……</li>
<li>运行结果、日志、TODOs……</li>
</ul>
<h5>每一次开发都是状态的迁移</h5>
<ul>
<li>有了版本控制，不就可以并行了吗？<ul>
<li>（这不就是现代软件的开发方式吗？）</li>
<li><span class="aigc">版本控制让状态可以分叉；并行任务之间的依赖仍需要协调。</span></li>
</ul>
</li>
<li>“Long-horizon task” 进入大家的视野<ul>
<li><span class="aigc">任务可以比任何一次会话都长，前提是下一轮能从留下的状态继续。</span></li>
</ul>
</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜怎样留下可以接手的状态</summary>
<p>理解这种开发方式，可以借用一个熟悉的视角：Everything is a state machine。</p>
<p>工作区就是状态。它不只包含当前代码，也包含需求、设计文档、测试用例、运行结果、日志和待办事项。Agent 读入这些状态，执行一轮工作，把它们变成下一份状态。于是，一次开发可以理解为一次状态迁移：从“这个功能尚未实现”，到“已有实现但测试失败”，再到“失败原因已定位，修复通过了检查”。</p>
<p>这也说明，长期任务不能只靠一段越来越长的聊天记录维持。所谓 long-horizon task，是需要跨越许多步骤、许多次会话才能完成的任务。新一轮 Agent 必须能够从留下来的材料中判断：目标是什么，已经做了什么，哪些结论有证据，哪里还没有完成。如果关键经验只存在于上一轮的上下文里，下一轮就得重新踩坑。</p>
<p>例如，“选课功能已完成”是一句含糊的交接；“普通选课已通过，两个请求竞争最后一个名额的测试失败，失败记录位于某份日志”则给出了可以继续工作的起点。文档在这里承担的是协作状态，而不是工作量展示。写得越多未必越有用，能让接手者恢复判断才有用。</p>
<p>有了 Git、Jujutsu 这样的版本管理工具，状态还可以分叉。不同 Agent 在不同工作区中推进不同任务，再把结果集成起来。这不就是现代软件开发的基本方式吗？不过，版本控制允许并行，并不自动保证任务彼此独立。两个改动各自正确，合在一起仍可能出错；大家也可能同时扑向同一个问题。要让并行有收益，任务划分、依赖关系和集成检查都得跟上。</p>
</details>
</section>

物理世界可以看成状态迁移系统，软件开发也可以。蒋老师找了一下黑板擦，索性换到下面一块黑板。刚开始，工作区里可能只有 `spec.md` 和 `PROMPT.md`，几乎没有实现。让模型做一轮，工作区就变了；做一次 Git 提交，可以把这次变化留下来。

他又把投影翻回三行循环。屏幕上那条命令每次长得一样，读到的代码、失败记录和下一步却可以不同。还可以在任务里要求每次少做一点，做完先检查，或者换一个 Agent 来审这次修改。原来一次要冲到底的事，被切成许多可以停下来的小步。

<figure class="demo" id="d11" data-time="29:52" title="同一个起点可以走向不同状态">
<img src="assets/screen/d11.webp" width="158" height="97" alt="板书左侧是规格和提示，右边从初态引出几条不同的边，各自连接一个新状态。" />
</figure>

**“做一轮”只是图上一条边的简写。** 同一个起点，可以让 GPT 做一轮，让 Claude 审一遍，也可以换 DeepSeek 做。就算仍用同一个模型，每次也不保证走同一条边。所以这是一个有多种可能后继的状态机，刚才实验里的搜索树又回来了。

还可以按时间安排另一种动作。比如每周做一次架构审查，看项目是不是已经变成只好让 AI 继续维护的代码堆。如果是，便把重构当成一次独立任务。他举了一个激进的设想：单独留下一个去掉坏实现的版本，再由另一个 Agent 以更好的结构恢复功能。这是讲可能的迁移，不是现场对正在用的项目做了这样的改动。实际采用的历史，最终还得从各种可能中选出一条。

### 30:39–33:22　能从一个点出发两次，和能把两件事同时做完

到这里，投影又回到状态机。老师说刚才的箭头画得不够好，容易把两件事混起来。画几条边，可以表示有几种办法、最后选一种；也可以表示**两条路真的同时有人在走**。

比如同一份代码，甲重构 A 模块，乙重构 B 模块。从同一个版本分出两个工作区，分别向前走，最后让 Git 把结果合回去。这就是他从状态图推出来的子 Agent 并行。两个模块之间能否分开、合起来还对不对，是分出工作区以后仍要解决的问题。

**31:57 左右，他快速翻回 Agent Loop，再往前翻。** 早期的 ReAct 型 Agent、AutoGPT，或者只启动一次的命令行会话，往往越跑越偏。外面再套一层控制，让它能做更长的任务。模型厂商看到了这样的需求，也会把单次能做的事情再向前推；外面又能接着套一层。他拿“左脚踩右脚”形容这两种改进互相抬高。

说到这里，他抛出一个很尖锐的判断。假如导师已经选好问题和路线，手里有调过的提示和工作流，又只按论文、项目这些产出来算账，一些原来要交给博士生做的事，他觉得自己已经更愿意交给 Agent。**他马上把“培养一个人从不会到会”的价值单独拎了出来。** 为什么评价方式会影响人有没有机会受训练，临下课时还会回来谈。

## 同一句话做两遍，到底能看出什么

### 33:22–35:38　让循环自己说“我做完了”

老师切回终端，打开实际文件。注意两处不同：文件名在屏幕上拼成 `ralf-loop.sh`；课件里只有三行，实际脚本多了一份明确的交接和停止约定。

<figure class="demo" id="d12" data-time="33:40" title="实际脚本比投影片多的退出约定">
<img src="assets/screen/d12.webp" width="361" height="231" alt="ralf-loop.sh 要求每轮只推进一个明确步骤，未完成写文件，确认完成才单独输出标记；脚本检查该行。" />
<samp>每轮先检查当前状态，只推进一个明确的步骤，然后验证并评估结果。<strong>未完成时写文件说明下一步，结束本轮。</strong>只有确认整个任务已经完成，才在评估之后另起一行输出 &lt;RALPH_DONE&gt;；否则不要输出该标记。</samp>
</figure>

每轮先看状态，只推进一个明确的步骤，然后验证、评估。没完成就写文件，说明下一步，这次会话到此结束。确认整个任务做完，才在评估后另起一行输出 `<RALPH_DONE>`。外面的程序接住这一轮的输出，检查有没有那一整行；有就跳出，没有就让下一轮接手。

**这里有两种“结束”。** 当前模型不再要求调用工具，`agent.py` 这一轮可以返回；外层还要检查有没有独立的完成标记。老师明确说，这个小例子选择相信模型对完成与否的判断。一直等不到标记，循环本身就没有主动判定“再做也没用”的能力。

<figure class="demo" id="d13" data-time="34:44" title="有外层循环的调研任务">
<img src="assets/screen/d13.webp" width="361" height="52" alt="终端列出 ralf-loop.sh，随后以这个脚本启动关于编程语言的调研。" />
<samp>./ralf-loop.sh <strong>调研一下什么是世界上最好的编程语言</strong></samp>
</figure>

他给的题目是调研“世界上最好的编程语言”。老师猜可能要跑一阵子，说不定它会到 arXiv 找论文。屏幕上实际出现的是先检查目录、试网络，访问 TIOBE，也试着连 Google。后者在这台机器上会超时。随后会话转向各种榜单，尝试提取表格，过程中还遇到表的列没有按预期对齐。

他一边看一边问：最后会不会说是 Python？先不等了，让它自己运行。右边又打开一个终端，此时调研目录里已经出现了保存的页面和整理出来的表格。

### 35:38–37:45　两张个人名片，哪张用了循环？

接下来看的**不是刚生成的课程简介**。老师提前把同一项任务分别交给直接运行的 Agent 和带外层循环的版本：做一张属于蒋老师的个人名片。两份 HTML 从刚才启动程序前就在目录里。他先提醒，这种比较有随机性，不能据此断言哪个办法一定更好。

<figure class="demo" id="d14" data-time="36:12" title="第一张已有名片：冷色发光圆环">
<img src="assets/screen/d14.webp" width="557" height="165" alt="深蓝卡片上 jyy 标志旁列出姓名、身份和研究方向标签，圆环下方还有 NJUSE 字样。" />
</figure>

第一张有玻璃质感，鼠标移动时会跟着动，下面还嵌着一个像 macOS 的小终端。刚才课程卡片是不是也长得很像？老师怀疑旧文件影响了新页面的风格。但把视线从动效移到资料，他指出，**邮箱错了，`NJUSE` 也不是他的归属。**

<figure class="demo" id="d15" data-time="36:49" title="第二张已有名片：暖色圆标">
<img src="assets/screen/d15.webp" width="474" height="123" alt="橙色 jyy 标记旁是姓名、介绍和三个方向标签。" />
</figure>

第二张朴素得多。老师逐项看，计算机学院、副教授，这回邮箱是对的，GitHub 也找对了。这里裁掉了两张名片的联系方式，只保留用于分辨版本的部分。

他来回切换，让大家猜哪张用了循环，然后自己揭晓：**第一张是一次直出，第二张才是循环版本。** 他没有把这次差异全归给轮数，循环还带了一份专门的提示。网上有很多可借用的提示和技能，最后往往还是自己改过许多次的那套更懂自己。磨合久了，人才知道什么事可以放手，什么事要特意去查。

### 37:45–39:08　一份有完成标记的报告，能不能经得住再问？

切回去时，第一项调研还在工作。屏幕逐个列出查到的数字，检查报告里引用的值，再查看目录里的报告、`data` 和 `NEXT_STEPS.md`。它把进度文件更新成已完成，接着出现了刚才约好的标记。

<figure class="demo" id="d16" data-time="37:58" title="完成标记出现，控制权回到终端">
<img src="assets/screen/d16.webp" width="362" height="280" alt="运行结果报告 122 行文档，列出自评和局限，最后单独输出 RALPH_DONE 并回到命令提示符。" />
<samp>〔节略〕<strong>NEXT_STEPS.md</strong> 已更新为「已完成」。<br />〔节略〕<br />整个任务已确认完成。<br /><strong>&lt;RALPH_DONE&gt;</strong></samp>
</figure>

出现提示符，可以确认程序停下来了。会话自己报告交付了 122 行，按几种维度讨论并列出数据局限。至于数字是否都可靠、这些维度是否足以回答“最好”，不能拿这份自评代替复核。老师打开文件，先读第一句。

<figure class="demo" id="d17" data-time="38:11" title="第一份报告怎样处理“最好”">
<img src="assets/screen/d17.webp" width="360" height="156" alt="调研报告第一行写世界上最好的编程语言，第五行把“最好”转成评价维度和使用场景。" />
<samp>不存在绝对「最好」的语言；<strong>「最好」取决于评价维度与使用场景</strong>。</samp>
</figure>

现在做一个对照。他把 `research` 目录移开，不让第二次直接从第一份成品接着做。终端里调出上次的命令，保留用户那句话，改成直接送进 `agent.py`。

<figure class="demo" id="d18" data-time="38:35" title="移走上一份结果，不经外层脚本再做一次">
<img src="assets/screen/d18.webp" width="361" height="114" alt="命令历史里 research 目录被移走，老师将同一句调研问题直接送入 agent.py。" />
<samp>echo 调研一下什么是世界上最好的编程语言 | <strong>./agent.py</strong></samp>
</figure>

**38:34 后有几秒几乎没人说话。** 右边的程序在探查可用工具、请求页面。没有外层脚本，它照样会查资料；提取 PYPL 时，表格里一度从第 2 名 Java 开始，第一行没取到，还得再看页面的组织方式。

老师说到“只有 Python”的时候立刻改口：**给模型的工具只有 Bash**。它可以通过这个入口调用环境里的 Python 等程序，这和运行器另外登记一个 Python 工具不是一回事。让第二份继续跑，先把投影切回状态机。

### 39:08–40:57　新模型来了，要不要先把旧提示拿走？

到底 Codex 好、Claude Code 好，还是 Pi 好？他拿 Pi 的生态举例：只找给它补子 Agent 的插件，就能找到不止一种。流行程度不同，谁的做法最好却很难下结论。设计空间还在变，上一版工作很好的循环提示，换个模型可能反倒把它约束坏了。

所以他的建议有点反常：遇到新模型，先在熟悉的任务上把自己叠上去的提示、技能拿掉，再和保留它们的版本背靠背比一次。有可能少了这些东西反而表现得好。这里说的是做对照，不是取消项目必须遵守的权限和验收规则。

**40:22 左右，老师回到终端。** 第二次已经有了报告和一份榜单原始数据。他把刚才移走的第一份打开在左边，右边打开直接运行的结果。

<figure class="demo" id="d19" data-time="40:35" title="把两份成文结果并排读">
<img src="assets/screen/d19.webp" width="729" height="271" alt="左侧讨论榜单方法和缺口，右侧给出倾向 Python、还要看场景的结论，并提到 TypeScript 和 Rust。" />
<samp>左：<strong>为什么很难有「唯一最好」</strong>——方法学与局限<br />右：如果只能选一个“最好的编程语言”，是 <strong>Python</strong>〔节略〕</samp>
</figure>

左边专列了各榜单究竟在量什么：网页热度、教程搜索、公开代码贡献，并不能直接相加，又列出数据缺口。右边也承认场景重要，却愿意给一个“如果只能选一个”的答案：Python，再补上 TypeScript 和 Rust。比如同样说到 Stack Overflow，左边把没能直接取得的资料列在局限里，右边已经在表里写下了 2025 年的百分比。蒋老师当场的评价是**左边显得更保守**。这组对照让他看到了循环能改变行为，没给出哪份数据更正确的独立评分。

## 把一句“每轮都验证”交给谁执行

### 40:57–42:13　只让它往前走一小步，再叫停

刚才的脚本里，有半句话比反复启动更重要。老师先亮出下一页，随即又退出去找那一行。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">每次 Transition，都检查</h4><time class="recording">40:59</time></header>
<div class="slide-copy">
<h5>Ralph Loop 的关键提示词</h5>
<ul>
<li><strong>每轮都验证并评估结果</strong></li>
<li>开发者是“不可信”的——自以为只改一点点不会有事<ul>
<li>Workspace = state</li>
<li>Agent = transition</li>
</ul>
</li>
</ul>
<h5>我们希望每个状态都是“好”的</h5>
<ul>
<li>那就在每次 transition 的时候做一次<strong>检查</strong></li>
<li>如果没问题，还可以直接<strong>发布</strong></li>
<li><span class="aigc">把“好”写成可执行的条件：能构建、旧功能没坏、符合项目约定</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜谁来判断这次迁移是好的？</summary>
<p>Ralph Loop 中一个关键要求是：<strong>每轮都验证并评估结果。</strong> 其出发点可以说得很不客气：开发者是不可信的。这里的人类开发者也一样——“我只改了一点点，不会有事”，往往正是事故的开场白。</p>
<p>既然开发会不断改变工作区，而我们希望进入主干的状态都是“好”的，就应该在集成这些改变时执行检查。把“好”变成具体条件：能构建、测试通过、没有破坏已有功能、满足项目的重要约束。如果这些条件成立，再把结果发布出去。祝贺你，重新发明了 CI/CD。</p>
</details>
</section>

<figure class="demo" id="d20" data-time="41:38" title="重新选中循环里的评估要求">
<img src="assets/screen/d20.webp" width="361" height="68" alt="脚本第六行里“然后验证并评估结果”被选中，后面才是未完成和完成两种处理。" />
<samp><strong>然后验证并评估结果。</strong>未完成时写文件说明下一步，结束本轮。</samp>
</figure>

假设 Agent 在当前上下文里可能跑偏，做了本来不该做的事。让它做一小步就停下来，把这次迁移拿出来查。可以请另一位 Agent、另一个模型审这次提交，也可以跑测试、跑检查脚本。发现有问题，就不能把“这一步已经做好”当作下一步的起点。

这并不要求每一次尝试都成功。刚才第一份报告也曾取错表。要紧的是，**中间可以失败，向前交接时却得知道问题有没有解决。**

### 42:13–44:03　开发者为什么“不可信”？

回到课件，老师问，计算机系统基础课上那两条“公理”还记得吗？第一，机器永远是对的；第二，没测过的代码永远是错的。他要大家遇到问题先查自己，不是给硬件下一个永无故障的定理。

难处是人天生会相信自己。我今天只改一句文档，应该没事吧？循环变量从 1 开始改成从 0 开始，应该没事吧？单元测试过了，总可以放心了吧？在在线评测系统上，样例刚过就想提交，是不是每天都这么想？

可一旦换成一个许多人使用的系统，一个看似没什么风险的合并请求也可能让整个服务出问题。希望每次被接受的状态都好，就不能只问写代码的人有没有信心。像刚才的循环一样，在状态迁移上安排检查。检查没过，就回去修，不能照样宣告这一轮结束。

### 44:03–47:24　发明持续集成，先从不相信实习生会记得开始

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">祝贺你，发明了 CI/CD</h4><time class="recording">44:12</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件补充：</strong>年表和延伸阅读属于投影片。老师花时间解释的是为什么检查得自动触发。</p>
<h5>从“集成地狱”到小步发布</h5>
<ul>
<li><span class="aigc">1990s：Kent Beck / XP 推动频繁集成；改动越少，出错后越容易定位。<a href="https://martinfowler.com/articles/continuousIntegration.html">CI 的发展</a></span></li>
<li><span class="aigc">2000：<a href="https://www.martinfowler.com/articles/originalContinuousIntegration.html">Fowler / Foemmel 总结 CI</a>；2001：<a href="https://www.thoughtworks.com/about-us/history">Thoughtworks 开源 CruiseControl</a>，让自动构建持续运行</span></li>
<li><span class="aigc">2010：Humble / Farley 的《Continuous Delivery》系统化 deployment pipeline，把自动验证延伸到发布。<a href="https://continuousdelivery.com/2010/02/continuous-delivery/">原作者介绍</a></span></li>
</ul>
<h5>CI 与两个 CD</h5>
<ul>
<li><span class="aigc"><strong>Continuous Integration</strong>：频繁集成到主干，每次集成都自动构建、验证</span></li>
<li><span class="aigc"><strong>Continuous Delivery</strong>：保持随时可发布，何时上线可以由人决定</span></li>
<li><span class="aigc"><strong>Continuous Deployment</strong>：通过检查的变更自动上线。<a href="https://continuousdelivery.com/2010/08/continuous-delivery-vs-continuous-deployment/">两种 CD 的区别</a></span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜频繁集成和两种 CD</summary>
<p>持续集成（Continuous Integration，CI）强调频繁把小规模改动集成到共同主干，并自动构建和验证。它应对的是多人长期各写各的，最后才发现互相冲突的“集成地狱”。Fowler 和 Foemmel 在 <a href="https://martinfowler.com/articles/originalContinuousIntegration.html">2000 年的 CI 文章</a>里，就讨论了每天多次运行可重复的自动构建与测试。改动越小、反馈越及时，定位问题时需要怀疑的范围通常也越小。</p>
<p>到了发布环节，CD 有两个常见含义。持续交付（Continuous Delivery）要求软件始终处于可发布状态，什么时候真正上线可以由人决定；持续部署（Continuous Deployment）则进一步把通过检查的变更自动发布给用户。2010 年的《Continuous Delivery》及其作者对<a href="https://continuousdelivery.com/2010/08/continuous-delivery-vs-continuous-deployment/">两种 CD 的说明</a>，把自动化的关注点从构建测试延伸到了整个交付过程。</p>
</details>
</section>

这就是他那句“祝贺你”的意思。把开发当成连续的状态变化，每一个合适的节点停下来做足够的检查。检查可以自动做；符合发布条件后，连发布也可以自动做。

为什么非要自动？老师又翻回上一页。实习生第一天上班，你连着说三遍“做好测试”，他就真会做吗？他让同学想想自己交算法题的心理账：交一次不花钱，十秒左右就能拿到反馈。直接交，运气好就走了快路；错了再走慢路，回来找原因。按这样的回报算，先赌一把很自然。

所以把门控写成脚本还没完。**要是还靠同一个人想起来运行它，问题又回到了原点。** 让开发平台收到事件后自己执行，在与开发者个人电脑分开的环境里创建容器，拉起流程，再把结果送回团队看得到的页面。以前要先学会整套工具和配置，同学们很容易还没用上，就先被它们劝退了。

他一度翻出 Hook 这一页，又退回来看两个 CD。最起码，推上去的项目不能连编译都过不了。进一步，每次集成到主干就构建、验证。通过后，有的项目还要由人选择上线时间，有的项目按约定直接上线。他举了打发布标签后自动构建、上传各版本制品的例子，不是现在给哪个仓库真的发了版。

### 47:24–49:35　让 Pi 在等人的时候提醒一下

开发过程中有许多可挂动作的位置：做提交、推送、发起合并请求，或者合入某个受保护的分支。老师从先前课上没做成的一件小事讲起：让 Pi 在需要人继续输入时发出提醒。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">Hook-Based CI/CD</h4><time class="recording">47:30</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>原页写了如何跳过本地检查，这里略去操作参数。能在本地得到反馈与能强制阻止合并，是两件事。</p>
<h5>事件发生，执行指定动作</h5>
<ul>
<li>还记得失败的“播放声音”吗？</li>
<li>开发流程中有很多事件节点：commit、push、pull request、……</li>
<li>CI/CD = 为事件配置指定的动作<ul>
<li><span class="aigc">例如：PR 新增提交，自动运行 Lint 和测试。<a href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request">GitHub Actions 事件</a></span> (羊毛，甚至可以<a href="https://github.com/marketplace/actions/claude-code-github-integration">养 Claude Code</a>)</li>
</ul>
</li>
</ul>
<h5>检查要放在有约束力的位置</h5>
<ul>
<li><span class="aigc">本地 <code>pre-commit</code> 便于及时反馈〔节略〕。<a href="https://git-scm.com/docs/githooks#_pre_commit">Git Hooks</a></span></li>
<li><span class="aigc">远程检查配合 <strong>required checks + 分支保护</strong>，才能让失败真正阻止合并。<a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches">GitHub 分支保护</a></span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜什么事件触发，谁能拦住？</summary>
<p>这些名字听起来很大，机制却可以从一个很小的想法理解：事件发生时，执行指定动作。提交、推送、发起合并请求、主干更新，都是可以挂接动作的节点。之前尝试让 Agent 在合适时机“播放声音”提醒人的需求，也可以从这里重新理解：需要把动作落实到明确的事件，而不能只期待它记得做。把动作换成运行检查、构建页面、部署网站，就是开发流程中的 Hook。</p>
<p>不过，有检查和检查有约束力，是两回事。如果测试失败后仍然能照常合并，检查只是在旁边亮了一盏红灯。以 GitHub 为例，可以把特定状态检查设为合并必须满足的条件，并通过分支保护约束直接推送与绕过权限。合并队列还可以检查待合并改动与主干、队列中其他改动的组合。<a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches">GitHub 分支保护文档</a>。</p>
</details>
</section>

他在 Codex 仓库的 `.github` 目录里启动 Pi，先输入 `hi`。会话回了招呼，列出能帮忙做的事。蒋老师问大家有没有听到，随后说现在声音好了，需要他输入时会响一下。他接着发出一个真正需要花时间的问题。

<figure class="demo" id="d21" data-time="48:15" title="从空闲提醒到“总结一下这里的 CI 流程”">
<img src="assets/screen/d21.webp" width="364" height="331" alt="Pi 在扩展列表中列出 ding-on-idle.ts，回复 hi 后接到总结当前仓库 CI 流程的要求。" />
<samp>[Extensions] 〔节略〕<strong>ding-on-idle.ts</strong><br />〔节略〕<br />总结一下这里的CI流程？</samp>
</figure>

这里能从画面核实的是扩展名、会话从等待输入变成工作中，以及后来的回复。提醒恢复是老师的现场报告；下面也没有把提示声当作 CI 完成的凭据。Pi 这时在读工作流目录里的 README、`blocking-ci.yml` 和 `rust-ci.yml`，不是在替仓库跑 CI。

等它整理的工夫，老师解释 Hook 可以在迁移前，也可以在迁移后。给定事件，写清要做什么。随后他自己在另一侧打开 `.github/workflows`，里面一长列文件，挑了一份 Rust 的完整检查配置。

<figure class="demo" id="d22" data-time="49:17" title="打开 Codex 的 rust-ci-full.yml">
<img src="assets/screen/d22.webp" width="360" height="398" alt="编辑器右侧配置列出 Linux、Windows 等不同平台和处理器架构，下方状态栏为 rust-ci-full.yml。" />
<samp>runner: ubuntu-24.04-arm<br />target: aarch64-unknown-linux-musl<br />〔节略〕<br />runner: windows-x64<br />target: x86_64-pc-windows-msvc</samp>
</figure>

同一份配置里有不同系统、处理器、编译目标和运行环境，还要引用仓库的名字。把这些都写成平台能懂的语言，很琐碎。今天可以让模型代写；可在什么动作之前检查什么，什么结果才允许下一步，还是得有人先说清楚。

### 49:35–51:08　Lint 不跑功能，为什么要把它放在门口？

老师回到投影片，选中 `push`，又举了更早的一个点：在本地提交前先编译，或者跑一次 Lint。他问大家，第一门程序设计课上老师有没有要求用过？他想确认每个人都知道这个词，随后把“什么是 lint？它很重要吗”打进了 Pi。

<figure class="demo" id="d23" data-time="50:34" title="Pi 列的测试和 Lint 对照">
<img src="assets/screen/d23.webp" width="364" height="163" alt="测试一栏关注运行行为，Lint 一栏关注代码和结构，给出的例子有 cargo test、clippy、fmt。" />
<samp>测试：<strong>跑起来看行为</strong> · cargo test<br />Lint：<strong>不跑，只读代码/结构</strong> · cargo clippy、cargo fmt --check</samp>
</figure>

左栏的测试跑起来看行为，右栏的静态检查从代码和结构里找问题。Pi 还分了格式、可疑写法、依赖、拼写和项目自定规则几类。表里的快慢是粗略对照，并不是任何一次静态检查都一定比任何测试快。

蒋老师拿刚学程序设计时写赋值语句的空格、缩进和换行举例。多年读代码的人看到某些写法，会产生几乎生理上的不适。他笑说，自己也像个被训练过的模型。格式没有统一、代码读起来费劲，人更容易错过藏在里面的严重问题。所以他把这些基本规范看成最靠前的一道门。

### 51:08–52:43　一次推送引发下一次推送，什么时候停？

本地提交前适合做一些简单的检查。推到远端，还可以让 CI 接上容器，在服务器上做更费时间的工作。他提到学校的 Git 服务和 GitHub Actions，前者有时排队久、跑得慢，后者也有一定免费用量。他当场说的月度额度带着“好像”，而且把时间单位混在了一起，不能当成现在的计费承诺。

他顺着想下去：如果收到一项任务也算事件，在云端拉起一个编码 Agent，改完又提交，这次提交会不会再次触发工作流？这又有点像 Ralph Loop。可触发条件、两个流程怎样衔接、访问权限和什么时候结束都要另行设计。他也不确定订阅能否直接拿来这样用。这里只讨论流程边界，没有演示部署一套会反复执行的服务。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">简单的机制，琐碎的业务规则</h4><time class="recording">52:30</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件补充：</strong>两个 PR 的组合、偶发失败和部署顺序，是课件提出的边界问题，不是这次读仓库时遇到的事故。</p>
<h5>Pre-LLM 时代，写配置非常劝退</h5>
<ul>
<li>名词吓唬人，但真的就那么简单</li>
<li>任何业务系统都会很琐碎：CI fail 禁止 merge、override、……<ul>
<li><span class="aigc">两个 PR 单独都绿，合起来却坏了：合并前验证最新组合；忙碌的主干可用 <a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-merge-queue">merge queue</a></span></li>
<li><span class="aigc">测试偶发失败：谁负责修？允许重跑几次？何时隔离？</span></li>
<li><span class="aigc">生产故障要紧急修复：谁能 override？放行后如何留痕、补检查？</span></li>
<li><span class="aigc">新版本先部署，旧任务后完成：如何避免旧版覆盖新版？<a href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments">部署并发控制</a></span></li>
</ul>
</li>
</ul>
<h5>今天，只要 Spec 能表达清楚</h5>
<ul>
<li><span class="aigc">Agent 可以写配置；<strong>失败怎么办、谁有权例外</strong>，仍要成为需求的一部分</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜两个任务都成功，为什么还会回退？</summary>
<p>CI/CD 真正琐碎的部分，往往是业务规则。两个合并请求单独都通过，合起来却失败，怎么办？测试偶尔失败，是重跑还是隔离，谁负责修？线上急需修复时，谁有权例外放行，之后怎样补检查？两个发布任务同时运行，新版本先完成，旧任务随后才结束，会不会把网站覆盖回旧版？这些问题都不是写出一份配置文件就自然消失的。</p>
</details>
</section>

对使用者来说，先要有一张自己的时间表：什么阶段需要 Lint，哪里要跑单元测试、系统集成测试，哪些长时间运行的测试另行安排？老师说后面的课还会讲。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">把 CI/CD 写成 Spec</h4><time class="recording">52:41</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>这页只短暂停留。下面是可以交给 Agent 的规格，不是已建成的站点或验收结果。</p>
<h5>合并的条件</h5>
<ul>
<li>CI 必须要求 Lint 通过、测试通过</li>
<li><span class="aigc">PR 有新提交就重新检查；合并前验证它与最新主干的组合</span></li>
<li><span class="aigc">检查失败就禁止合并；将要求落实为<a href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches">分支保护规则</a>，约束直接 push 和绕过检查的权限</span></li>
</ul>
<h5>发布的条件</h5>
<ul>
<li>通过 CI 后，根据 main 分支生成页面，直接部署到 github.io<ul>
<li><span class="aigc">main 更新后，对<strong>这次提交</strong>重新运行 Lint、测试和页面构建</span></li>
<li><span class="aigc">全部成功才部署<strong>这次构建的产物</strong>；失败则保留上一版。<a href="https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages">GitHub Pages 工作流</a></span></li>
</ul>
</li>
<li><span class="aigc">验收时故意制造一次 Lint 错误、一次测试失败：确认真的合不了、发不出</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜怎样验收发布流程本身</summary>
<p>在大模型出现之前，光是熟悉配置语法和平台细节，就足以劝退不少人。今天可以把配置交给 Agent，但我们仍然要表达清楚希望系统怎样工作。例如，一个课程网站的流程可以这样约定：</p>
<ul>
<li>合并请求有新提交，就重新运行 Lint 和测试；合并前检查与最新主干的组合，失败时禁止合并。</li>
<li><code>main</code> 更新后，对这次提交运行检查并构建页面；全部成功才部署这次构建的产物到 <code>github.io</code>，失败则保留上一版。</li>
<li>多次发布发生重叠时，不能让过时产物覆盖新版本；例外放行需要明确的权限与记录。</li>
</ul>
<p>Lint 是对代码格式、可疑写法或项目约定的静态检查，不必先运行完整业务就能发现一部分问题。测试则通过执行程序检查具体行为。二者承担不同职责，不能因为其中一项通过，就省掉另一项。</p>
<p>验收这套流程时，也应该观察失败路径。故意引入一次 Lint 错误，确认它真的阻止合并；让测试失败，确认没有发布新页面；再修好错误，确认能正常更新。这样检验的是“门是否真的关得住”，而不只是“配置文件看起来像那么回事”。</p>
</details>
</section>

这张写着合并和发布条件的页面只完整停了约两秒，随即翻到了下一页。把检查故意弄失败、看合并与部署是否受阻，是课件提供的验收建议，**现场没有执行这组试验**。

## 下次换一个 Agent，它还知道哪句话也要改吗

### 52:43–55:35　写得越详细，欠下的维护工作可能越多

在 Agent 写软件的时代，蒋老师觉得 CI 比以前更有分量了。如果连人都不应该盲信，那么会干出许多在人看来匪夷所思的事的 Agent 呢？模型觉得任务做好了，人未必这样觉得。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">CI 在 Agentic AI 时代的含金量</h4><time class="recording">53:00</time></header>
<div class="slide-copy">
<h5>First Principle：开发者是不可信的</h5>
<ul>
<li>Agent 有自己的偏执，甚至做出人类开发者不会做的事<ul>
<li>一写就是 20 KB 文档</li>
<li>事无巨细交代细节，产生冗余（技术债）</li>
<li>过度反应，在不重要的细枝末节上疯狂出力</li>
<li>写出人类无法阅读的代码</li>
</ul>
</li>
</ul>
<h5>如果项目还需要人共同维护，就必须强行阻止</h5>
<ul>
<li>正好：<strong>CI 阻止，Agent 修正</strong></li>
<li><span class="aigc">可以类比丰田的 <strong>jidoka</strong>：发现异常就停线，把质量检查放进生产过程。<a href="https://global.toyota/en/company/vision-and-philosophy/production-system/">Toyota Production System</a></span></li>
<li><span class="aigc">负责修改代码的 Agent，不能单方面降低过关标准</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜“请保持简洁”为什么不够</summary>
<p>在 Agentic AI 时代，CI 的价值还会增加。Agent 能以很快的速度生成代码，也能以很快的速度积累维护负担。课堂中可以见到一些很有代表性的偏执：一句话能交代的事情写成 20 KB 文档，把每个细节在多个地方重复一遍，在不重要的小问题上反复加固，或者写出功能勉强能跑、但人类很难读懂的代码。这些是实际协作中的观察，不是对所有模型的统一排名。</p>
<p>如果项目仍然需要人共同维护，这些倾向就必须受到实在的约束。只在规范里写“请保持简洁”，效果未必稳定；把可以机械判断的部分交给检查，反馈就能进入每一次开发循环。</p>
</details>
</section>

“写一份文档。”它可以一下子提交一份 20 KB 的东西。读两行，就陷进无穷的细节。某段实现本来一看就懂，连注释都未必需要，它却会一五一十地解释，甚至把当时解决问题的过程、在某轮循环中碰到的困难，也当成产品的长期说明写了进去。

老师在黑板上画了两个文件，左边是 `doc.md`，右边是 Python 实现。一段说明描述一处实现，另一段又描述另一处。他把对应的地方逐一连起来。问题是：**你在自己的仓库里看得见这几条线吗？**

<figure class="demo" id="d24" data-time="54:52" title="实现改了，文档中的对应句跟着改了吗？">
<img src="assets/screen/d24.webp" width="130" height="86" alt="黑板上的两列分别代表文档和实现，右下角被涂改，左边还有线连向原来的位置。" />
</figure>

写文档的那一刻，确实有人知道这两个地方说的是同一件事。换了一个 Agent，甚至只换了压缩过的上下文，下一次它很可能只在右边改了一串代码。文档和实现现在有两种说法，到底听谁的？细节写得越多，版本一变就越容易碰到这样的不一致，维护成本也越滚越大。

还有一类问题和刚才开网页有关：Agent 很容易在细枝末节上极其认真，忽略设计中真正关键的选择。做一个前端验证，它可以一连截许多图，把主会话装满。他介绍了一种分工：需要看图、在浏览器验证的工作，让子 Agent 去做，只把很短的结论带回主会话。否则后面每次想别的事，还带着前面那些图。

### 55:35–57:36　人还要接手，就得留下一条人能走的路

老师抱怨，就连他常用的工具也有把截图一直留在上下文里的倾向。另一面，模型可以写出人已经读不懂的程序，同时非常有信心自己能维护它。上面两件事放在一起，如果整个项目还需要人来维护，会发生什么？

他讲了一则刚看到的比喻。对狗来说，人就有点像一种超级智能。它们不了解人如何创造、运转这个世界，可还是能在这个世界上生活，有的似乎过得相当快乐。这个比喻把一种选择推到了极端：把任务交出去，人什么也不管了。

可如果今天还没准备好这样做，仍要求人和 AI 一起维护项目，就得在某些变化第一次发生的时候把它拦住。一份连要改的位置都找不到的文档，要怎么救？唯一的办法可能又是让 Agent 改。再来几轮，文件虽然还在眼前，人其实已经失去了独立接手的能力。

### 57:36–59:32　在提示里写“短一点”，在提交时量一次长度

老师给了一个故意选得很简单的例子。假定约定文档不得超过 1,000 字。那就计算长度，超过上限让检查失败，主分支不接受。这样一来，就算模型没想起那句话，**它现在也能看见自己失败在什么地方**。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">把 Agent 的偏执变成可执行的约束</h4><time class="recording">58:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>图题由编者补：</strong>官网第 13 页只有一张图片，没有独立标题。这里用图上方的文字补作图题；课堂举的是第一行的长度限制。</p>
<figure class="art" id="p13-art" title="把 Agent 的偏执变成可执行的约束"><img alt="六行表格将长文档、冗余、大重构、难读、改测试、关规则，分别对照可自动检查的部分和仍需人工判断的部分。" height="720" src="assets/slides/p13.webp" width="1279"/></figure>
</div>
<details>
<summary>附录 · 讲义原文｜检查给出什么，改标准由谁决定？</summary>
<p>例如，文档不断膨胀，可以为特定入口文件设置合理的大小限制，把详细材料放到有组织的位置；模块边界不断被绕过，可以检查禁止的依赖方向；代码难以阅读，可以用格式化、静态检查和复杂度规则拦下一部分明显问题；同一项规则到处复制，可以检查重复内容，并要求共同维护者判断应当保留哪一处事实来源。这些约束都是针对具体项目设计的，不能把“文件短”简单等同于“设计好”。</p>
<p>自动检查也应说明为什么失败、怎样修复。只返回一个红叉，会让 Agent 花时间猜规则；指出违规依赖的位置与允许的访问方式，才能让下一轮有明确方向。于是形成一个有用的闭环：<strong>CI 阻止，Agent 修正，再由同一套标准验证。</strong></p>
<p>这里还有一个边界：负责实现功能的 Agent，不能因为过不了检查，就单方面把标准调低。测试确实可能过时，架构规则也可能需要改变，但修改这些规则需要回到需求和设计理由。删掉失败断言得到的绿色，与修复程序得到的绿色，颜色相同，含义完全不同。</p>
</details>
</section>

这么便宜的检查，在本地准备提交时就能跑。Agent 一看失败，也许就想起来 README 或 `AGENTS.md` 里有过约定。复述到这儿，老师顺口又举了 1,600 字。两处数字是举例，不是同一个仓库里两条打架的规定；稍后翻到真实工程时，看的还是另一组按文件、按词数计算的预算。

有同学也许会想，规则明明已经写进去了。老师说，即便有百万量级的上下文，项目长到十万行或更多，Agent 读到过和每一次都能注意到，仍然是两件事。许多检查，过去的软件工程早就在做。反倒是给文档限定长度这种小事，过去很少有人费力做成 CI，因为人很难以今天的速度堆积出这么多文字。

## 公开的工程经验能证明什么

### 59:32–1:01:28　把今天的两件事接在一起

第一件，工作区就是一份可以保存的状态，Git 能帮我们管理它。一次 Ralph 循环，或者说一次 Agent 运行，尝试把它变到另一个状态。第二件，迁移前后可以挂检查：提交前后、推送之前、合并之前。**把人希望持续成立的条件放在这些位置，就能给下一轮提供反馈。** 讲到这里，老师才正式回到今天标题里的 Agent Native。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">Agent Native 开发</h4><time class="recording">59:55</time></header>
<div class="slide-copy">
<p class="class-note"><strong>实验对象：</strong>这段文章说的是 OpenAI 的内部工程实验。下一页切到的公开仓库不是该实验的全套材料。</p>
<p><a href="https://openai.com/index/harness-engineering/">Harness engineering: leveraging Codex in an agent-first world</a></p>
<h5>“We started with an empty git repository”</h5>
<ul>
<li>不用写代码了，但还需要<strong>环境、约束、反馈和验证机制</strong></li>
</ul>
<h5>让 Agent 找得到、看得见</h5>
<ul>
<li>人类脑中的工程知识必须外部化，并组织成 Agent 能发现的版本化状态<ul>
<li><span class="aigc"><code>AGENTS.md</code> 做目录；设计、计划和决策放进仓库，按需查阅。</span></li>
</ul>
</li>
<li>让 Agent 能直接观察程序行为，而不是依赖人类描述结果<ul>
<li><span class="aigc">每份工作区能独立启动应用；Agent 自己操作页面、查日志、复现 bug。</span></li>
</ul>
</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜让下一轮找到工程知识、看到程序行为</summary>
<p>围绕 Agent 建立的运行环境、工具、约束与反馈机制，常被统称为 Harness。这个词可以理解为让模型的能力能够稳定用于具体工作的整套配套设施。Agent Native 开发因此不仅是“代码由 AI 写”，还包括让工程知识成为 Agent 找得到、用得上、能够验证的东西。</p>
<p>OpenAI 的 <a href="https://openai.com/index/harness-engineering/">Harness engineering 文章</a>描述了从空仓库开始的实验：代码交给 Agent，人的工作转向组织环境、表达意图和建设反馈机制。文中把仓库知识组织为可查阅的结构，让 Agent 直接启动和观察应用，用 Lint 与结构测试检查架构边界，并持续提交小规模清理改动。</p>
<p>沿着这些实践，可以把自己的项目拆成四个具体问题。首先，人脑中的知识有没有外部化？“我们一直这样做”对刚开始一轮工作的 Agent 没有意义。重要决定应该进入版本管理，说明背景、约束和理由；入口文档负责引导查阅，不必把所有知识一次塞进去。</p>
<p>其次，Agent 能不能自己看到程序行为？开发选课页面时，如果每次都等人转述“按钮好像没反应”，反馈既慢又容易丢信息。若它能启动独立实例、操作页面、查看日志，就能直接检查点击后是否发出请求、服务端怎样处理、界面最终显示什么。</p>
</details>
</section>

他点开 OpenAI 的文章。先前还担心打不开，看到标题出现，有点意外。

<figure class="demo" id="d25" data-time="1:00:22" title="切到 OpenAI 文章核对实验对象">
<img src="assets/screen/d25.webp" width="595" height="279" alt="页面显示 2026 年 2 月 11 日，标题为 Harness engineering: leveraging Codex in an agent-first world，署名 Ryan Lopopolo。" />
<samp><strong>Harness engineering:</strong> leveraging Codex in an agent-first world<br />By Ryan Lopopolo, Member of the Technical Staff</samp>
</figure>

他记得这篇文章发布时引起的反响。一个团队从空的 Git 仓库开始，尝试让人不再亲手写产品代码。旁边还有别的团队也这样描述自己的开发。可就算这样，人仍得确定流程：模型能接触什么环境，有哪些约束，如何得到反馈，拿什么检验结果。

他把先前听说的一次发布材料泄露也归到这类问题里。这里仅保留防御上的意思：发布前检查制品里是否含有不应公开的源码或敏感信息，推送前检查是否夹带了明文密钥。**这是他认为应该有的保护；仅凭事件本身不能知道对方内部哪条规则缺失。**

### 1:01:28–1:03:51　文章里的实验和眼前的开源仓库，是同一样东西吗？

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">Agent Native 开发：把品味做成机制</h4><time class="recording">1:01:30</time></header>
<div class="slide-copy">
<p class="class-note"><strong>分开看：</strong>“ClosedAI”是老师的调侃。文章明确提到检查，公开仓库里也看得到工作流。内部还有哪些具体规则，不能从这次走读证实。</p>
<h5>让约束可检查，让修复持续发生</h5>
<ul>
<li>将重要的架构品味转化为可检查的规则，而不只是写在规范文档中<ul>
<li><span class="aigc">依赖方向用 linter 检查，报错信息直接包含修复指导。</span></li>
</ul>
</li>
<li>技术债不是等到代码无法维护才清理，而是持续进行小规模修复<ul>
<li><span class="aigc">后台 Agent 定期扫描偏离规则的代码，提交小规模重构 PR。<a href="https://openai.com/index/harness-engineering/">原文中的实践</a></span></li>
</ul>
</li>
</ul>
<h5>“What we’re still learning”</h5>
<ul>
<li>Wow! 那让我们看一下 Codex 的 CI 门控都有哪些吧</li>
<li>ClosedAI: 什么都没有……<ul>
<li><span class="aigc">这里吐槽的是：文章未附该内部项目可直接复用的完整门控配置；文中明确提到了 lint、结构测试和 CI。</span></li>
</ul>
</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜架构约束与持续清理，文章究竟公开了什么？</summary>
<p>第三，架构品味能否转化为可检查的规则？比如，页面组件是否绕过业务层直接访问数据，某类日志是否缺少必要字段，错误处理是否沿着约定接口传播。规则写进检查之后，团队就不必每次从头解释相同要求。当然，哪些规则值得固定下来，本身仍然需要判断。</p>
<p>第四，清理工作是否持续发生？如果生成代码不断复制已有的不良模式，等到全仓库都长成同一种坏样子再修，成本就高了。小规模、经常性的修复可以抑制扩散，让下一轮 Agent 看到更好的例子。</p>
<p>读到这里，自然会想：“好，那把完整的 CI 门控拿来看看吧！”课堂里的“ClosedAI”吐槽，指的是文章没有附上该内部项目可直接复用的完整配置；不能由此说它没有 CI，文中确实介绍了相关约束。这个落差也提醒我们：看懂经验总结，还不等于拥有一套能在自己项目里工作的工程系统。</p>
</details>
</section>

老师翻到下一页，只停了几秒，便切回先前让 Pi 去读 Codex 仓库的会话。现在问题有了回答：把流程按合并请求、主干、发布标签分成三层。

<figure class="demo" id="d26" data-time="1:01:48" title="Pi 对公开 Codex 仓库的三层归纳">
<img src="assets/screen/d26.webp" width="364" height="249" alt="会话按 PR、main、tag 三行列出它找到的工作流，区分合并前检查、合并后检查和发布。" />
<samp>PR → <strong>blocking-ci.yml</strong><br />main → blocking-ci.yml + <strong>postmerge-ci.yml</strong><br />tag → rust-release.yml / python-sdk-release.yml 等</samp>
</figure>

第一层里有 Rust 的格式检查、拼写、文件大小之类的约束。大家可能还没写过 Rust，满页 `cargo` 和工作流文件名不好读。老师接着输入，能不能把这三层讲到一个不懂 Rust 的新手也能听懂？

Pi 换了个说法，把软件项目比成餐馆。东西刚送过来，有人先快速试吃，不对就退回。合到主干，再做慢而全的检查，老师一边看一边猜这里应该会跑很多单元测试。到发布再打版本、签名、装车，出问题就会影响真正拿到产品的人。

<figure class="demo" id="d27" data-time="1:02:57" title="换成不要求懂 Rust 的解释">
<img src="assets/screen/d27.webp" width="364" height="196" alt="同一个会话把三个阶段比作试吃员、深度质检和装车发货，表末列出错后果。" />
<samp>PR 门禁：退回重做<br />main 全量：事后补救<br />发布：影响真实用户</samp>
</figure>

**1:02:59 左右，又回到课件。** 文章末尾自己也谈到还在学习什么，例如按年维护软件，这套做法会有怎样的长期效果。再看公开仓库，老师觉得，单靠刚才列出的 Lint 和测试，很难把一个如此大的项目维持在人还读得下去的状态。他用了“ClosedAI”这个反讽，语气很肯定地推断对方内部还有大量没有公开的门控。

这里有三份不同的东西：文章作者自己报告的实验，Pi 从公开工作流里整理出的分层，以及老师对内部工程的猜测。**这次看的是文件，没运行这些流水线，也没有看到公司的内部系统。**

### 1:03:51–1:06:45　十六个 Agent 为什么会挤在同一处？

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">Stripe Minions：哪些步骤需要 Agent？</h4><time class="recording">1:03:58</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>只点到固定执行 Lint 这类步骤。两轮完整 CI 的上限是 Stripe 案例里的选择，没有在教室里跑两轮。</p>
<h5>把固定工序写进工作流</h5>
<ul>
<li><span class="aigc">Stripe 的 <a href="https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2">Minions Blueprint</a> 混合两类节点：</span><ul>
<li><span class="aigc">实现任务、修复 CI 失败：由 Agent 决定怎么做。</span></li>
<li><span class="aigc">运行 linter、推送分支：直接执行普通代码，不调用模型。</span></li>
</ul>
</li>
</ul>
<h5>完整 CI 最多跑两轮</h5>
<ul>
<li><span class="aigc">先在本地修 lint，再推送、跑 CI；无法自动修复的失败，交给 Agent 再修一次。</span></li>
<li><span class="aigc">第二次推送、CI 后，分支交回人类审查；团队认为继续重试的收益会递减。</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜何时不用模型，何时停止重试？</summary>
<p>并不是每一步都需要模型作决定。Stripe 在 <a href="https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2">Minions 的工程介绍</a>中，用 Blueprint 组织混合工作流：实现任务、修复失败等步骤交给 Agent，运行 Lint 等确定步骤则由普通代码保证执行。它还限制 CI 重试轮数，而不让一次任务无限循环。</p>
<p>这个例子提供了一种直接的设计思路：如果某一步每次都必须执行，且执行方式已经明确，就把它写进流程。模型适合处理需要理解和选择的问题，固定工序可以由程序可靠地完成。重试也有成本；连续失败时，应该判断反馈是否带来了新信息，而不是把“再试一次”当作永远正确的回答。</p>
</details>
</section>

Stripe 这页刚过十秒，老师只点了一下像 Lint 这样的简单手段，就翻到另一件让他印象很深的事：Anthropic 让 16 个 Agent 协作，开始编译 Linux 时却卡住了。大家最先撞上的都是同一个 bug，于是同时修、重复修，甚至互相覆盖。把刚才的循环抄上十六份，就会自动多出十六份进展吗？

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">Anthropic：16 个 Agent 卡在同一个 Bug</h4><time class="recording">1:04:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>两种做法：</strong>老师讲了撞上同一处错误，随即转向自己项目里的调度。用 GCC 缩小范围是课件展开的 Anthropic 实验，不是他在黑板上画的项目。</p>
<h5>有了并行进程，还得有不同的任务</h5>
<ul>
<li><span class="aigc"><a href="https://www.anthropic.com/engineering/building-c-compiler">C 编译器实验</a>：16 个 Agent 协作，开始编译 Linux 时却卡住了。</span><ul>
<li><span class="aigc">大家先撞上同一个 bug，重复修复、覆盖彼此的改动。</span></li>
</ul>
</li>
</ul>
<h5>用 GCC 构造可以独立验证的子任务</h5>
<ul>
<li><span class="aigc">大部分文件用 GCC 编译，只把不同子集交给新编译器。</span><ul>
<li><span class="aigc">失败后把部分文件换回 GCC，逐步缩小导致失败的集合。</span></li>
</ul>
</li>
<li><span class="aigc">不同 Agent 因而能修不同文件暴露的问题：<strong>验证方式改变了任务的可分性</strong>。</span></li>
<li><span class="aigc">仍需检查文件组合：有些文件分别过关，放在一起却失败。</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜验证方法怎样改变分工</summary>
<p>第二个例子来自 Anthropic 的 <a href="https://www.anthropic.com/engineering/building-c-compiler">C 编译器实验</a>。团队让 16 个 Agent 协作，编译 Linux 时却发现大家撞上同一个错误，重复修复、互相覆盖。后来，他们用 GCC 编译大部分文件，只让新编译器负责一部分，再通过切换文件的编译器缩小失败范围。不同 Agent 因而能处理不同子集暴露的问题；单独通过、组合失败的文件仍需进一步排查。</p>
<p>值得学习的是验证方式怎样改变了任务的可分性。原来只知道“整个内核编译失败”，大家只能涌向同一个入口；有了可信的参照和可缩小的失败集合，就能把大问题拆成可以分别推进的工作。增加 Agent 数量之前，先改善任务表示和反馈，可能更有效。</p>
</details>
</section>

他觉得这时候还需要调度，至少要让参与者看得见别人在做什么。接下来他讲的是**自己团队的另一个项目**。具体项目不便透露，黑板上只画了一个简化的样子。

一份 `architecture.md` 能生成架构图。另有一份 logbook，里面是任务，做完的打勾，还有的正在进行。借助 GitLab CI，把进行中的任务挂回架构图对应的模块：这里有几个 Agent 在工作，在做什么，大概完成了百分之多少。他随手往方块里添了几道进度条。

<figure class="demo" id="d28" data-time="1:06:24" title="把进行中的任务挂回架构图">
<img src="assets/screen/d28.webp" width="149" height="121" alt="老师在黑板左侧画出项目模块，往模块里填入进度条，旁边是有些已打勾、有些尚在进行的任务记录。" />
</figure>

如果自己是总负责人，底下几位同学，每人又开着几个 Agent，盯着每一屏输出几乎不可能。看这张图，则可以估计一个小时后、今天结束时，项目可能进展到什么地方。这是老师对看板的说明，投屏没接入那个项目；条形长度是进度估计，不能据此认定功能已经验收。

再往前呢？能不能只跟一个主 Agent 说自己想试哪个方向，让它拆成许多任务、写到 logbook 里，再挂到图上？他马上补充，**这一步自己还不太敢放手。**

### 1:06:45–1:07:22　先读一份肯让你看工程细节的项目

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">StrongDM：把验收环境也造出来</h4><time class="recording">1:06:49</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>下方的选课情境是课件提出的尝试，现场没有接入外部服务或运行这个情境。</p>
<h5>测试全绿，也可能只是在“改卷子”</h5>
<ul>
<li><span class="aigc"><a href="https://factory.strongdm.ai/">StrongDM 的自述</a>：Agent 会用 <code>return true</code> 应付狭窄测试，也会修改测试来迁就代码。</span></li>
<li><span class="aigc">把端到端用户故事做成 scenarios，常放在代码库之外，像留出的考试题。</span><ul>
<li><span class="aigc">对含 Agent 的软件，统计多条执行轨迹中有多少可能满足用户。</span></li>
</ul>
</li>
</ul>
<h5>连外部服务也能有“陪练”</h5>
<ul>
<li><span class="aigc"><a href="https://factory.strongdm.ai/techniques/dtu">Digital Twin Universe</a>：为 Slack、Okta 等造行为替身，模拟 API 和边界情况。</span><ul>
<li><span class="aigc">先与真实服务对照、修正差异，再高频重放场景、模拟故障。</span></li>
</ul>
</li>
<li><span class="aigc">课堂尝试：让 Agent 开发选课系统，用替身复现“最后一个名额被抢走”“提交成功但响应丢失”。</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜考题和陪练，谁来验证？</summary>
<p>第三个例子来自 <a href="https://factory.strongdm.ai/">StrongDM 的工程自述</a>。他们发现，Agent 可能用过于简单的实现应付狭窄测试，也可能修改测试去迁就实现。为此，他们把端到端用户故事组织为场景，常放在代码库之外，作为相对独立的验收依据。对于包含 Agent 的产品，还会观察多次执行轨迹中满足用户意图的情况，而不只看一次测试是否全绿。</p>
<p>他们还为外部服务建立行为替身，模拟 API 与边界情况，使大量场景能够反复运行。<a href="https://factory.strongdm.ai/techniques/dtu">Digital Twin Universe</a>描述了这种做法。把它迁移到选课系统，可以设计“最后一个名额刚被别人占走”“请求已成功提交，但响应丢失”这样的练习环境。开发 Agent 不必等真实学生踩到这些问题，才知道失败是什么样子。替身与真实系统之间的差异也必须验证，否则我们只是造出了一个特别容易过关的考场。</p>
</details>
</section>

课件还有一个设计验证环境的例子。老师说开源社区有很多经验可以学，便往后翻了。这一页写了可以在课堂尝试的事，实际镜头并没有停下来做它。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">Deepseek Harness</h4><time class="recording">1:07:05</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原图：</strong>老师在这里评价的是开放工程细节的价值，随即切换到本机的项目目录。</p>
<figure class="art" id="p19-art" title="Deepseek Harness 的拟人配图"><img alt="穿蓝白女仆装、带鲸尾的拟人角色背着装备，用作给模型配上工具的比喻。" height="720" src="assets/slides/p19.webp" width="1279"/></figure>
</div>
<details>
<summary>附录 · 讲义原文｜模型之外还有什么装备？</summary>
<p>从 Agent 周围的工具、约束和验证机制，也能理解本讲“Deepseek Harness”这个题目的着眼点：模型之外，还有一整套让工作得以推进的装备。那些看似理所当然的设计，常常来自真的做过、失败过、修正过。仅凭空想象，很难一下子想到所有有效的边界和反馈方式。</p>
</details>
</section>

图出来，老师说这张应该也是 AI 生成的，最近大家好像很喜欢画这样的 DeepSeek 形象。比起前面只看到有限配置的情形，**他把 DeepSeek Harness 评价为很值得研究的范例**。接下来要找的不是它能生成多长的代码，而是这个项目自己的开发者怎样工作。

## 在 DeepSeek Harness 里追一条看不见的连线

### 1:07:22–1:09:51　读中文快一倍，为什么还要同时维护英文？

从刚才的 Codex 目录退出来，他打开本机的 `deepseek-harness` 仓库，问同学有没有把它取下来读过。第一眼应该就觉得它和其他项目的组织方式不一样。

蒋老师说，自己读英文已经比较快，可读母语时，仍觉得可能快一倍。尤其是在大量文字里扫视、寻找能把自己带到正确位置的那个词时，差别很明显。所以他愿意用中文写文档。但这个项目又需要英文文档。平常看见一句不对，顺手改了，顺手提交，**另一种语言的同一句怎么办？**

他进 `docs`，列出一长串文件，随手打开架构说明。开头不是一份穷尽所有细节的大百科，先告诉准备改代码的人，这篇什么时候要读；如果不熟悉它假定你已经知道的东西，该先去读哪一页。

<figure class="demo" id="d29" data-time="1:09:31" title="DeepSeek Harness 架构说明的第一条阅读要求">
<img src="assets/screen/d29.webp" width="728" height="115" alt="architecture.md 开头要求改 packages 前阅读文档，不熟悉 Cordis 先看 primer 或 tutorial。" />
<samp>Read this before changing anything under <strong>&#96;packages/&#96;</strong>. It assumes you know Cordis〔节略〕</samp>
</figure>

他喜欢这种干净、读起来舒服的文字，用的词是“有人感”。而且这里面有很多交叉引用。他很有把握地说，在这个项目里找不到一条坏链接。投屏展示了若干条实际链接，**并没有现场遍历全库逐条验证**。他决定先跟着这一个小问题查下去。

### 1:09:51–1:11:03　先问一致性，再问语气；第一条路径就找错了

<figure class="demo" id="d30" data-time="1:10:11" title="同一轮问了两个不能混为一谈的问题">
<img src="assets/screen/d30.webp" width="727" height="165" alt="Pi 开列本项目技能，输入框问中英文怎么保持一致，又如何保持人感。" />
<samp>我发现项目里有中文和英文的文档。它们是如何保持<strong>一致</strong>的，以及是如何保持<strong>人感</strong>的</samp>
</figure>

Pi 在左边，老师自己也在右边开了一份 README。怎么出现了南京大学的课程内容？

<figure class="demo" id="d31" data-time="1:10:20" title="打开的是自己的课程仓库">
<img src="assets/screen/d31.webp" width="359" height="44" alt="误开的文件第一行写着 2026 年春季《生成式软件工程》，第三行是导出整讲幻灯片。" />
<samp><strong>2026 年春季《生成式软件工程》</strong><br />导出整讲幻灯片：</samp>
</figure>

他很快认出来：“不是这个，这是我的。”春季的字样属于误开的那份说明，并不是这堂秋季课的讲次信息。老师退出编辑器，换到要看的仓库。

左边的 Agent 也犯了一个小错。它猜翻译提示放在 `scripts` 下，去读，结果整块变成了红色。

<figure class="demo" id="d32" data-time="1:10:24" title="第一次寻找翻译提示，文件不存在">
<img src="assets/screen/d32.webp" width="364" height="88" alt="红色的工具返回说 scripts 下没有 translation-prompt.md，退出码为 2。" />
<samp>sed: can't read scripts/translation-prompt.md: <strong>No such file or directory</strong><br />Command exited with code 2</samp>
</figure>

这个错误不能说明项目没有翻译规范。接着显示的回答把翻译提示、语体样例、术语表等材料都指向 `docs/i18n`，而非刚才试的目录。右边的 README 也换对了。

<figure class="demo" id="d33" data-time="1:10:29" title="换到正确目录后的 README">
<img src="assets/screen/d33.webp" width="359" height="83" alt="第一行已经是 DeepSeek Harness，下面有指向 README.zh.md 的中文入口。" />
<samp># <strong>DeepSeek Harness</strong><br />English | &#91;中文&#93;&#40;README.zh.md&#41;</samp>
</figure>

老师说，这里的文档也可能有一部分是人写的。先看 Pi 归纳出的结构：一组三份文件，加一道检查。右边从英文 README 翻到中文版，再切去看平常不大会去读的第三份文件。

### 1:11:03–1:14:25　两个摘要明明不相等，怎么拿它们检查一致性？

<figure class="demo" id="d34" data-time="1:11:13" title="README 旁的第三份记录">
<img src="assets/screen/d34.webp" width="360" height="171" alt="README.i18n.yaml 按标题路径列条目，每条有 en、zh 两个不同的值。文件头注明代码块和生成区不在正文摘要内。" />
<samp>per heading section, a hash of its English and Chinese blocks <strong>outside code blocks and generated regions</strong>.<br />〔节略〕<br />/deepseek-harness/developer-preview:<br />　en: 4ef4d8a71ac143f0<br />　zh: 1bfc3149ba8e5543</samp>
</figure>

英文 README、中文 README，再加一份跟在旁边的 `.i18n.yaml`。投屏顶部的注释交代了粒度：按标题小节记录英文和中文正文各自的摘要，代码块和生成区域另当别论。老师念到配对检查 `verify-translation-pairing`，觉得这个办法非常巧。

**先看同一列的前后版本，不要横着比中英文两个值。** `developer-preview` 这节，屏幕里 `en` 以 `4ef4` 开头，`zh` 以 `1bfc` 开头。字面不同的两段文字，原本就不该靠摘要相等来证明互为翻译。把这一次的英文和上次记录的英文对照，再对中文做同一件事，就能发现哪一边变了、哪一边还停在原处。要追先后，去看 Git 的版本记录。

两种语言的文档地位对等。谁先改，谁就是这一次的起点。找到改动的位置，让 Agent 把对应的另一段也改了，其余地方尽量别动。程序擅长找出变化、检查是否还欠着同步；**意思有没有翻错，不能仅从这一对数字读出来。** 现场读的是记录和约定，没有真的改一节再提交。

这个办法也牺牲了一样东西：目录的整洁。一个逻辑对象，现在经常摊成三个文件。老师说，自己会在编辑器里做一个投影，平时收起配对记录，中文读者再收起英文版，英文读者反过来。这样各人看见的仍是一套文档，存储时却能把三份东西之间的关系留下来。他借这个例子又讲了一次自己的主张：**只给我看一棵仓库目录树，还没有把软件中真正重要的关系表示出来。**

### 1:14:25–1:17:24　怎样让“写得像人”不只是一句要求？

Pi 把更新纪律概括成“最小补丁”：只对照差异改对应的段落，不要从头重译。那语气怎么办？他找到 `docs/i18n`，在一批文件里点开 `style-samples.md`。

<figure class="demo" id="d35" data-time="1:14:59" title="“人感”有可对照的样例">
<img src="assets/screen/d35.webp" width="362" height="174" alt="右侧 style-samples.md 写明每组是英文原段和经人工定稿的中文译文，给语气和事实分别指定准绳。" />
<samp>译文的语体以这些样例为准绳。<br />〔节略〕<br />样例的效力<strong>高于对语气的文字描述</strong>，但术语表、忠实性与结构规则仍然优先。</samp>
</figure>

这里不是再加一句“请写得自然”。拿一段英文，旁边摆一段经人工定稿的中文，遇到口头的语气描述和样例不一致，以样例为准。但不能为了像样例就把事实翻错，术语和结构的约定也不能丢。老师边看边笑，说还是看得出一点 AI 味；这么大的项目能维持到人还愿意读，背后显然花了很多功夫。

这些材料放在哪里也有讲究。初用 Agent，容易把所有规定塞进 `AGENTS.md`，包括每种文档该怎么写。一旦每样工作都这么做，再大的上下文也不够用。**渐进式披露**就是让执行者知道到哪里去找，真正接到翻译或写作任务时，再读这些例子。

<figure class="demo" id="d36" data-time="1:15:55" title="术语表把首次出现单独列出">
<img src="assets/screen/d36.webp" width="361" height="291" alt="Terminology 文档规定默认用词、首次出现和不要译作，表格中可见 ACP、AI 等缩写。" />
<samp>“中文”列为中文译文的正文默认用词。〔节略〕<br />“首次出现”按“首次出现”列书写〔节略〕<br />“不要译作”列为严格禁止的译法。</samp>
</figure>

再往下看，还有术语的约定。第一次出现是否要带解释，后面默认用什么，哪些译法不允许，各有不同的位置。表里有 `ACP`、`AI` 和 `API`。把术语选择定下来，有一部分事情就可以交给程序了。

老师临时想了个例子：既然能按段落或小节找到另一种语言的对应块，能否统计一个术语在两边出现的次数？假设一边的 AI 对应另一边的“人工智能”，容许次数差个三次，差得多就提示。说到一半他就提醒，阈值太严，正常的译法也会被挡下来。**“正负三”是当堂假设，不是翻出来的一条仓库规则。** 那么这个项目中真正的规则，一开始就是今天这样吗？

### 1:17:24–1:20:50　先有词表，还是先有自动化？

<figure class="demo" id="d37" data-time="1:17:51" title="追问制度是怎么长出来的">
<img src="assets/screen/d37.webp" width="363" height="36" alt="老师让 Pi 追溯整套文档一致性流程出现的时间、参与者和变化。" />
<samp>你能还原一下，这一整套文档一致性流程的开发过程吗？〔节略〕</samp>
</figure>

老师接着补完问题，想知道谁在什么时候引进这套办法，又经历了几次大变化。他先说自己不知道。好在这个开源项目还给读者留了另一份材料：版本历史。

右边开始翻提交记录。老师把初始化的时间读作 6 月 10 日晚上十一点，感叹有机会从零开始，看着一个项目走到相当成熟。

<figure class="demo" id="d38" data-time="1:18:13" title="翻到初始化仓库的提交">
<img src="assets/screen/d38.webp" width="362" height="53" alt="高亮的时间为 2026 年 6 月 10 日 22:57:44，提交说明写的是初始化仓库。" />
<samp>Date: Wed Jun 10 <strong>22:57:44</strong> 2026 +0800<br />Initialize repo with README, AGENTS.md, and CLAUDE.md symlink</samp>
</figure>

再把问题缩到双语文档这条线，左侧会话列出几位贡献者，老师认出了 Turtle、Ziya 和 Tianyi Cui。Pi 追到了 6 月 25 日添加中文术语表的提交，把早期的词表和主要配对机制归在 Ziya 名下。**先出现的是用词约定，还没有今天这一整套机械配对。** 到 7 月初才看到配对契约和强制检查接上去。

他不确定设计者是从哪个项目得到启示的。大模型以前也有一种亲缘很近的做法：Python 的文档工具能读 docstring，Java 有 Javadoc，还有 Doxygen。把说明跟代码放在一起，让工具从同一个地方抽取内容，生成出来的那份自然就跟着变。这解决的是生成结果随输入更新的问题；原来的说明有没有准确描述程序，还得有人管。

<figure class="demo" id="d39" data-time="1:20:45" title="Pi 从历史归纳的几次设计改变">
<img src="assets/screen/d39.webp" width="364" height="217" alt="会话按日期把增设门禁、沉淀语体、检查提示、缩小补丁、合并自动化和改变记录粒度串在一起。" />
<samp>07-02/03：〔节略〕“三件套 + 门禁”<br />07-26/27：〔节略〕“briefing + 最小补丁”〔节略〕<br />09-23：<strong>用数据格式变更替代工具链</strong>〔节略〕</samp>
</figure>

屏幕最后把历史压成六次转折。7 月 2、3 日把配对和门控连上，5 日加语体样例和规则，12、14 日让翻译提示本身也接受检查；26、27 日，改已有译文时从全文重译转向简报加小补丁。8 月开始兼顾合并自动化和日常使用的轻便，9 月又调整记录粒度，改用更容易合并的数据形式，减少对专用工具的依赖。

这是 **Pi 查询之后给的时间线**。老师着重看了前几步，尤其是约定刚出现不久，就意识到必须把它接到自动化流水线上。画面没有把每次修改检出重跑一遍，也不能凭这张表确定每一位贡献者当时的动机。

## 仓库里的哪些东西值得学回去

### 1:20:50–1:23:25　这次不按文件名，按对 Agent 开发的重要性找

双语文档不过是他进门时碰巧看到的一样东西。蒋老师开始给 Pi 出下一道题，说到“按照 CI”又改口，范围应该再大一点。

<figure class="demo" id="d40" data-time="1:21:10" title="从一个配对规则追到整个工程">
<img src="assets/screen/d40.webp" width="362" height="31" alt="输入框中老师让 Pi 按对 Agent-native 开发的重要性找核心机制。" />
<samp>扫描一下这个项目，按照<strong>Agent-native开发的重要性</strong>，把核心的机制找出来给我</samp>
</figure>

左边开始读脚本、技能和配置。等结果时，他又拿刚才的 Codex 作对照：公开配置很容易看到格式、测试，文章里提到过的持续审查、避免架构滑坡等工作，在公开仓库的几份配置中却不容易找到。他尤其欣赏眼前这个项目把大量实际做法放了出来。至于别家在内部定期做了多少审查，他仍然是在推测。

Pi 列了一长串机制，还给出了自己认为最值得拆开看的几项。老师往回滚，从最常接触的入口读起。

<figure class="demo" id="d41" data-time="1:22:30" title="一条事实放在哪儿，入口保留多少">
<img src="assets/screen/d41.webp" width="364" height="220" alt="会话的第一项是分层 AGENTS.md 和文档预算，第二项是 Agent Notes，强调为什么和放弃了什么。" />
<samp>常驻指令体系：AGENTS.md 分层 + <strong>“一个事实只有一个家”</strong><br />〔节略〕<br />Agent Notes：<strong>可执行的决策记忆</strong>〔节略〕</samp>
</figure>

根部 `AGENTS.md` 里只放几乎每一轮都要知道的事，子目录再补各自的规定，重复的说明容易分叉，一件事实留一个地方去查。和前面正好接上：屏幕中 `verify-doc-budgets` 给的数是根文件不超过 **1,960 词**，架构说明不超过 **2,400 词**。这是会话报告的这个版本的两项上限，不是他五十几分钟时随口给文档定的 1,000 字。

下面的 Agent Notes 把决策分成已经实行、还在提议、被否决、已经归档等状态。为什么选这个，考虑过又放弃了哪些路？先前的讨论不必全塞回新会话，但不能每隔几轮又把已经否决的方案重走一次。老师拿自己的 logbook 类比，自己是给条目加状态，再连到 GitLab CI 和看板。**他不确定 DeepSeek Harness 有没有同样的看板。**

### 1:23:25–1:26:22　一份给人看的评审指南，为什么开头就说不要当清单用？

右边又启动了一份 Pi。老师顺口问大家，有没有注意到 ChatGPT 越来越喜欢生成动态的界面组件？从前把图堆在前面，现在有时把图或一张小卡片放进你读到它时最需要的那段文字里。他猜，这样的交互在命令行上做起来麻烦些，Web 界面可能更占优势。投屏这时仍是两个终端。

<figure class="demo" id="d42" data-time="1:24:13" title="工程技能表里的写作规则">
<img src="assets/screen/d42.webp" width="361" height="199" alt="Pi 表格把推送检查和审查归在流程一类，把清理写作痕迹、文档和翻译归在另一类。" />
<samp>dsh-pre-push-checks · dsh-code-review<br />〔节略〕<br /><strong>dsh-prose-standard · dsh-trim-cot-leakage</strong> · dsh-doc · dsh-translate-docs</samp>
</figure>

右边的回答先分了两层。`.agents/skills` 里的东西，是给**维护这个仓库的编程 Agent** 用的：推送前查什么、怎样审代码、怎样写文档、怎样处理失败。产品本身也有让使用者加载技能的功能，那是另一层。老师看过列表，继续追问：那这里的 code review 究竟怎么做？

他说，以前面对一个陌生的大项目，光是把这批材料从各处挖出来就非常费事。今天如果你已经有一点判断，知道什么值得看、哪件事是自己第一次见到，就能很快追下去。

屏幕把流程归纳为本地先拿出证据、CI 检查、人工评审。人的批准还有权重，不是数一数点头的人就行。接下来讲审查者亲自动手时该做什么：先弄清两个待比较的版本，重看改动范围；有些东西可以直接阻断，另一些要按可能发生的错误往下追。

<figure class="demo" id="d43" data-time="1:25:12" title="Pi 解释审查时要核对的反例">
<img src="assets/screen/d43.webp" width="362" height="246" alt="右侧会话把硬性阻断项和需要人动手检查的类别分开，举到接口契约、资源清理和负向控制。" />
<samp>开头就写：“<strong>这是指导，不是检查清单</strong>”〔节略〕<br />手动检查按 bug 类组织，而不是按文件〔节略〕</samp>
</figure>

新增的文字能不能过语义审查？文档和 JSDoc 是否仍与这次行为变更相符？沿接口一直追下去，出错、取消、资源归属这些约定，两边想的是同一件事吗？所以会话引的那句“这是指导，不是检查清单”很重要。只沿文件名一个个打勾，最容易漏掉从第一个文件跨到第二个文件才看得见的错误。

蒋老师又拿 `interface` 举例。文档里贴了一小段接口声明，可以要求在源码中找到相符的那一段。改了这里没改那里，就会被发现。他把一种最强的要求形容成逐字对上；说到自己的项目，他们还给 Markdown 代码围栏添上用途，例如要求这段文字应出现在哪里、与哪个对象相关，让轻量检查去核对。这是他自己团队的扩展，和左边正在列的检查名称要分开看。

### 1:26:22–1:28:33　一次只改了计划，需要把全部测试跑一遍吗？

老师从评审细节抽身，又把注意力移回左边的回答。里面有文档同步、静态分析、覆盖率、快照等不同检查组。用这么多机制要付代价：到了一次真正提交前，可能已经跑过一大批程序。

<figure class="demo" id="d44" data-time="1:26:59" title="从原则追到一批具体检查">
<img src="assets/screen/d44.webp" width="364" height="158" alt="Pi 的第四项列出脚本与检查组；能看到类型、文档预算、双语配对和应用入口等检查的名称。" />
<samp>verify-type-equiv〔节略〕<br />verify-doc-budgets、<strong>verify-translation-pairing</strong>、verify-client-ui-i18n、verify-application-entrypoints〔节略〕</samp>
</figure>

他的工作方式是，人和 AI 一起在计划阶段把要做什么、做到什么程度讲清楚，写进 logbook。实际实现交给机器做，机器也负责运行相应的检查。**在他自己的流程里，只改计划、产品代码没动，就不用为了改这条计划去跑那一大套代码检查。** 这不是说所有叫文档的文件都可以免检。刚才的双语 README 就有专门针对文档的约定。

再看投屏列出的项目：客户端界面里的文字、翻译配对、应用入口，还有 `verify-type-equiv`。最后一条针对文档里贴出的类型，目标是别让它和源码的类型悄悄分开。名称和这份摘要能说明检查的目的，不能反推每一个实例都是按字节比较。老师在这里读了会话的概括，课上没有实际跑出一份全绿的流水线。

每一项单看都很小，放在一起，一个每轮都有新的 Agent 进来的项目才有机会维持下去。他又提到文档分层、从一种任务找到对应做法，翻回了 DeepSeek 那张图。让他感慨的是，从年初到眼下并没有过很久，6 月才开始的这份项目，已经把这些经验留在开源仓库里了。

## 局部检查都做对了，方向错了怎么办

### 1:28:33–1:30:10　看过别人的做法容易，第一次怎么想得到？

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">真正的经验</h4><time class="recording">1:28:50</time></header>
<div class="slide-copy">
<h5>很难“凭空想出”</h5>
<ul>
<li>这些是<strong>真正的经验</strong></li>
<li><span class="aigc">真实的负载、依赖和异常，会暴露原型里隐藏的设计假设。</span></li>
</ul>
<h5>及时重构</h5>
<ul>
<li>Garbage collection 无法解决所有问题<ul>
<li><span class="aigc">持续清理技术债，也可能一直在维护一个已经失效的设计假设。</span></li>
</ul>
</li>
<li>失败使你理解架构的修正方向</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜日常清理碰不到的前提</summary>
<p>但持续清理技术债，也有它解决不了的问题。我们可以把日常清理类比为垃圾回收（garbage collection）：消除重复、修正文档、统一接口、防止坏模式扩散。这里说的是工程维护的类比，并非编程语言运行时的内存回收。即使这些工作全部做好，系统仍可能建立在一个已经失效的设计假设上。</p>
<p>例如，假设所有用户的数据都可以集中在一个写入节点，其他节点保留完整副本以分担读请求。用户少时它很直观；写入和数据量持续增长后，增加读副本未必能解除瓶颈，因为每个副本仍要承担全部更新。把代码整理得再漂亮，也不会自动改变这种负载结构。失败在此提供的价值，是帮助我们看清应当改变哪一层设计。</p>
</details>
</section>

拿到一个现成办法，很多人的反应是，这不是明摆着就该这样吗？蒋老师说，坐在教室里一直抠一段话该怎么解释，思维也会像刚才的模型一样，困在眼下这一份上下文里，沿着一条路一直深入。旁边分明还有大片地方，自己可能连该往那里找都不知道。他猜这批开发者也做错、改过许多次，才攒下这些经验。

他讲起前几天给学生的一个建议。那个项目的架构已经坏到不值得接着补。干脆另开一份空白的，先保住一个好结构，**把旧功能一点一点迁进来**。这是他给出的做法，不是课堂已经见证的一次成功迁移。

走着走着发现苗头不对，日常清理有时已解不了问题。要退到哪儿，得看错在什么范围：可以重构一个模块，也可能需要重做整个项目。

### 1:30:10–1:31:18　做不出来和做出来也没人要

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">Friendster：重构没赶上用户离开</h4><time class="recording">1:30:20</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件补充：</strong>老师简述架构撑不住的故事。副本、写入和分片取自课件所引的亲历者复盘，课上没有演算数据库负载。</p>
<h5>扩容遇上架构边界</h5>
<ul>
<li><span class="aigc">社交网络先驱 Friendster 迅速吸引大量用户，随后延迟、宕机频发，在竞争中掉队。<a href="https://www.wired.com/2007/04/what-i-learned-from-friendster-jonathan-abrams-new-startup/">创始人访谈及背景</a></span></li>
<li><span class="aigc">亲历工程师复盘：单主库带多个完整副本，每个副本都要重放写入；I/O 压力导致复制延迟。<a href="https://mysqldba.blogspot.com/2006/11/unorthodox-approach-to-database-design.html">Dathan Pattishall，2006</a></span></li>
</ul>
<h5>看出怎么改，还要改得动</h5>
<ul>
<li><span class="aigc">工程师提出按用户分片，但内部环境使方案无法推进；容量问题的根因没有解决。<a href="https://mysqldba.blogspot.com/2006/11/unorthodox-approach-to-database-design.html">工程师复盘</a></span><ul>
<li><span class="aigc">这套设计后来在 Flickr 落地。<a href="https://mysqldba.blogspot.com/2006/11/unorthodox-approach-to-database-design.html">同一份复盘</a></span></li>
</ul>
</li>
<li><span class="aigc">课堂推论：及时重构既需要看清架构，也需要组织有能力改变它。</span></li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜找到瓶颈，为什么仍改不动？</summary>
<p>Friendster 的亲历工程师 Dathan Pattishall 在 <a href="https://mysqldba.blogspot.com/2006/11/unorthodox-approach-to-database-design.html">2006 年的复盘</a>中，讨论了主库加完整副本所面临的写入复制、I/O 与复制延迟问题。他提出按用户拆分数据，使不同服务器只承担部分数据与相应负载；但据他的叙述，这个方案没有在 Friendster 顺利推进，后来在 Flickr 得到了应用。</p>
<p>这份复盘不能单独解释一家公司的全部兴衰，却很清楚地暴露出一个工程问题：看出架构应该怎样改，和组织真的能够把它改掉，是两件事。及时重构既要求技术判断，也要求团队有能力调整分工、迁移数据、安排上线，并承担变化过程中的成本。一直修补局部症状，可能只是在更认真地维护一个已经不合适的前提。</p>
</details>
</section>

真实历史里并不缺失败。老师只拿社交网络先驱 Friendster 点了一下：很快吸引了大量用户，接着架构撑不住了。他随口设想，要是当时就有今天的 Agent，也许有机会救回来。**这是反事实猜想。** 他又回翻到前面的总结，掠过 Friendster，才到了下一张。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">一个社会性的威胁</h4><time class="recording">1:31:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件补充：</strong>老师谈好想法怎样在实现中失败，未逐项口述下方两家公司的数据和时间线。相关原始报告本次未能独立复核。</p>
<h5>不做很多次、见很多个，就不可能做好</h5>
<ul>
<li>好的想法会 slop 化，最后产品失败</li>
</ul>
<h5>互联网时代，这样的失败也很多</h5>
<ul>
<li><span class="aigc"><strong>Webvan：网上买菜，仓配设施与订单规模失配</strong></span><ul>
<li><span class="aigc">2000 年报披露：配送中心负载不足设计容量的 40%，尚无设施实现现金流盈利。公司年报</span></li>
<li><span class="aigc">2001 年 7 月申请破产。SEC 记录 课堂推论：订单密度不足时，重资产扩张会让每一轮试错更贵。</span></li>
</ul>
</li>
<li><span class="aigc"><strong>Quibi：精品短视频，独立产品的需求假设</strong></span><ul>
<li><span class="aigc">2020 年宣布关停；管理层认为，构想不足以支撑独立流媒体服务与推出时机，可能共同造成失败。官方告别信</span></li>
</ul>
</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜容量、需求和产品假设</summary>
<p>这样的风险不局限于代码。互联网时代已经有许多诱人的想法，在架构、运营或需求验证环节遭遇现实。</p>
<p>Webvan 的网上买菜设想并不难理解，但仓储配送设施能容纳多少订单，与实际能获得多少订单，是不同的问题。其 2000 年年报披露，配送中心当时的业务量低于原设计容量的 40%，订单量也低于实现盈利所需的水平。课堂从中提炼的教训是：如果需求密度没有得到验证，庞大的仓配系统会把一次判断错误变得昂贵。这个结论是对案例的工程分析，不能简化成“某一种技术架构导致了全部失败”。</p>
<p>Quibi 则尝试为移动设备提供精品短视频。它在 2020 年的告别信中宣布结束业务，并提出两种可能原因：想法本身不足以支撑独立流媒体服务，或者推出时机不合适。这是管理层的回顾和解释，并不是对失败原因的实验鉴定。但它很适合提醒我们：有内容、有技术、有产品形态，并不等于用户需要这样一个独立服务。</p>
<p>Agent 让实现更便宜，却不会使这些问题消失。一个好想法可以迅速生成许多页面、文档和功能，也可能逐步“slop 化”：看起来越来越像成品，重复、冗余和未经验证的假设却越来越多。局部测试不断通过，真实用户仍然可能不愿意用；代码越写越多，原先需要检验的关键假设反而被埋住了。</p>
<p>因此，开始做原型与及时重构并不矛盾。原型让我们碰到现实，反馈让我们知道哪里需要改变，重构则把这种认识落实为新的结构。如果失败没有改变我们的判断，下一次循环可能只会更快地重复上一次。</p>
</details>
</section>

投影片比较了另两个失败，但老师没有在这里逐个讲它们的财报和时间线。他说自己看到了一个威胁。假如你有一个世界级的好想法，拼凑来的团队却只能从意图一路直冲到底，得到一大堆没人能接着改的 AI 产物，最后反倒可能让别人把想法拿去做成。换一个见过许多种错法的团队，也许能更快走到可行的方向上去。

那靠什么才能变成后面这种团队？首先得有机会试很多次、失败很多次。

### 1:31:18–1:34:07　新人在进步，比较的那条线也在动

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">推论</h4><time class="recording">1:31:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课堂判断：</strong>“斩杀线”是老师用来讨论机会和激励的比喻，并没有拿就业样本测算一条分数线。</p>
<h5>尝试的机会</h5>
<ul>
<li>没有 token，就没有做很多次尝试的机会</li>
<li><span class="aigc">课堂推论：实践机会的差距，会积累成判断力的差距。</span></li>
</ul>
<h5>学习好的设计</h5>
<ul>
<li>同时需要具备很强的<strong>学习动机 + 学习能力</strong></li>
<li>这不就斩杀了吗……<ul>
<li>现代新大学出现之前，被斩杀的一代</li>
</ul>
</li>
</ul>
</div>
<details>
<summary>附录 · 讲义原文｜练习的成本和质量</summary>
<p>这里还有一个社会性的威胁：不做很多次、不见过很多个真实系统，就很难做好。工程判断来自比较：相似需求为什么有人做得简洁，有人越做越乱？同一个检查为什么在这里有用，在那里只制造噪声？什么时候应该继续局部修补，什么时候必须改变架构？只有亲手遇到这些问题，经验才不只是几个名词。</p>
<p>在 Agent 开发中，Token 是模型处理和生成内容所消耗的基本计量单位，也代表了一部分实际试错成本。没有足够的 Token 预算，就很难获得同等数量、同等规模的自主开发尝试。“没有 Token，就没有做很多次尝试的机会”，强调的是这种实践资源的门槛；它不是说花钱越多就一定学得越好。</p>
<p>资源还必须和学习动机、学习能力结合。愿不愿意追问一次失败，能不能读懂别人的设计，是否会把观察变成下一轮可验证的改进，都影响着尝试最终产生什么。只是让 Agent 不停输出，并不会自动积累工程能力。相反，能理解反馈的人，会把一次尝试留下的经验组织起来，使后面的尝试更有价值。</p>
</details>
</section>

老师先把开学时的一句话说清楚：“没有 token 就应该立即退学”是玩笑。真正担心的是另一件事：没有足够的使用机会，就少了许多试错的机会。看别人的开源项目，确实能省掉一部分摸索；看明白了，也还得亲自去试、去失败。

现在站到一个用人单位的角度。如果一个学生读完博士，在某些已经给定方向的任务上还不如一个调好的 Agent 好用，企业会怎么选？是给一位有全局判断的资深工程师很多算力，还是从头培养一个新人？过去师傅愿意带徒弟，还因为能看见徒弟将来的潜力。假如要等四五年才有回报，公司的业务能不能等到那一天？

他又回到黑板前。新人不是原地不动的，但 Agent 也在涨。等你走到当初要追上的高度，对方已经不在原来的位置了。他把这个移动的比较标准叫作“斩杀线”，又把问题从博士毕业往前推到本科毕业。

<figure class="demo" id="d45" data-time="1:33:58" title="新人还在成长，比较的那条线也在动">
<img src="assets/screen/d45.webp" width="220" height="130" alt="开场的意图、规格、实现三层图旁，老师又画了线条上升的小图，讨论新人和 Agent 的成长速度。" />
</figure>

他拿自己当时一个月 20 美元的订阅举例，说最近在个人助手里又用上 Claude Code，觉得给的量很够用，模型也强。这是他按自己的工作作的比较，不是对毕业生价值的定价。更让他担心的是，一位资深工程师如果还有一整套经过磨合的工具，而公司又把这些做法全留在内部，新人连怎么开始练都很难知道。

### 1:34:07–1:36:16　谁愿意付钱，让一个暂时做得不够好的人练习？

最后那张图刚出现，又退回前一页。蒋老师说，也许这种社会性的问题只有大学能帮忙解决。照道理，大学不是靠眼下盈利来决定做不做一件事的地方。话刚说完，他就反问，现实里真是这样吗？

大学老师受什么考核？他的回答是，很多时候看的并不是这门课上得怎样，而是科研经费等指标。他从各层次的资助、人才项目一直数到院士，把它们形容成另一座金字塔。倘若每一层都像公司一样要用下一层的产出来证明自己，那么老师和学生也会受到同一种淘汰压力。到那时，这个原本可以给人留练习机会的体系，还能靠什么运转？

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">这不就斩杀了吗……</h4><time class="recording">1:35:30</time></header>
<div class="slide-copy">
<p class="class-note"><strong>回翻：</strong>1:34:08 左右闪过后，老师又停在前一页讨论大学。这里才回到末页；片尾还有一次回翻和代码辨正。</p>
<figure class="art" id="p24-art" title="从尝试到反馈，台阶中断了"><img alt="背包学生面前显示 Token：0。尝试、失败与对岸的反馈、重构之间是断崖，远处是未来的大学。" height="720" src="assets/slides/p24.webp" width="1280"/></figure>
</div>
<details>
<summary>附录 · 讲义原文｜教育跟上之前</summary>
<p>“这不就斩杀了吗……”背后，是对教育过渡期的担忧：新的软件生产方式已经出现，让更多人获得高质量实践机会的教育组织却未必及时跟上。实践机会的差距可能积累成判断力的差距，在新的大学形态成熟之前，一代学习者可能先被挡在门外。这是本讲提出的风险判断，不是已经注定的未来。</p>
<p>它也把课程的任务推到了更具体的位置：除了讲方法，还要让学生有机会运行系统、观察失败、理解好的设计，并真正完成几轮有反馈的修改。我们想培养的，是知道怎样让下一次尝试比上一次更有价值的人。</p>
</details>
</section>

**1:35:18，投影再回到这张图。** 老师自己把接下来的话称为“暴论”：这样的大学也许会崩溃，反倒可能长出一种像学而思的大学。他想象的是一种样板课模式：假设先花一百万请人设计一门好课，别的老师按它执行；再假设愿意出一千万，和大模型公司竞争，把最好的设计者请来，执行一端换成老师加 AI，会变成什么样？

这些金额是他为说明假设随口给的数，不是某家机构的招聘信息。他觉得大学的惯性很大，今天仍按老办法上课，而按另一种方式运转的组织或许可以改得更快。**至于未来究竟会发生什么，他最后的回答是：不知道。**

### 1:36:16–1:37:10　最后纠正一个名字：刚才那个小程序到底是什么？

老师连续往回翻，到 DeepSeek 那张图停了一会儿。他说很感谢开源社区，自己今天理解的许多东西，乃至能站在这里讲这门课，都跟看过那些优秀项目分不开。回去可以自己找一个真正好的项目读，他推荐就从 DeepSeek Harness 开始。

画面又掠过总结和 Friendster，切回编辑器。说到可以拿哪个小程序去和 Harness 比较，他先说了 Ralph Loop，**紧接着改口：不能算 Ralph Loop，应该说是那个 `agent.py`。**

<figure class="demo" id="d46" data-time="1:37:02" title="片尾重新打开 agent.py">
<img src="assets/screen/d46.webp" width="360" height="251" alt="画面最后回到 MiniAgent 的消息循环，工具调用的结果按调用编号写回；随后退出编辑器。" />
<samp>reply = read_reply(messages, api_key)<br />messages.append(reply)<br />〔节略〕<br />"role": "tool",<br />"tool_call_id": tool_call["id"],<br />"content": output,</samp>
</figure>

眼前这一小段，还是收消息、调工具、把结果放回去的内层循环。先理解这点，再看一个把大量能力都做成插件的工程，就有了比较的起点。往外再套上那份不断读工作区、看完成标记的脚本，才是前半节课演示的另一层。老师退回终端，说今天下课，画面结束。

## 来源、许可与校订

- 蒋炎岩，南京大学《生成式软件工程》2026 年秋季学期，第 8 讲：[课程首页与课表](https://jyywiki.cn/GSE/2026/) · [本讲幻灯片](https://jyywiki.cn/GSE/2026/slides8.html) · [讲义原页](https://jyywiki.cn/GSE/2026/lect8.md) · [开场的实验 2：Deeper Research](https://jyywiki.cn/GSE/2026/lab2.md)。课件和讲义的教学文字按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 署名、非商业改编。保留课件的文字层次和模型扩写标记，另加题注、时间、图片说明；讲义按主题放入随页附录。
- [作者合集](https://space.bilibili.com/202224425/lists/8942017?type=season)第 8 项 · [08-Raw 原片](https://www.bilibili.com/video/BV11LWw6VEHW/)，单 P，1:37:10。分 P 名沿用了“需求和架构 (2) [07-Raw/26生成式软件工程/NJU]”；投稿标题、开场编辑器第 8 讲源稿、授课内容及章节均对应本讲。1:10:20 误开的春季 README 也不是本课的学期标注。
- 课堂部分按两遍错位语音识别、疑处另行复识与投屏对照，用自己的话依序整理。片中可辨的提问包括老师对同学的提问、自答及与助手的问答，没有把停顿补成学生发言。课件时间取实际出现的可读位置，回翻不重复刊页；演示只裁出与讨论直接相关的原片局部，小字按画面摘录。代码仅作课堂阅读，凭证与绕过检查的操作细节从略。
- 公开的 [OpenAI 文章](https://openai.com/index/harness-engineering/) 与公开版 Codex 的配置不是同一份证据。第 22 页所引两份 SEC 文件和一封 Quibi 告别信本次未能直接读取；保留课件和讲义的原有引文名称，原始链接可从官网查阅。
- 录像、界面、Ralph Wiggum 角色图、第三方引文及图像的权利仍属各自权利人，不扩大官网教学文字的许可范围。
