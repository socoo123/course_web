---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 1 讲《欢迎来到未来》· 官网课件、讲义与 01-Raw 课堂录像
license: 官网课件与讲义依 CC BY-NC 4.0 重新编排。第三方插图和课堂录像权利归相应权利人。
status: 00:00–1:40:00，按讲授顺序整理，非逐字稿。课件依官网 44 页排序，第 26、27、30、39 页为节选。讲义附在相关页下，现场操作另标时间。
---

# 欢迎来到未来 · 课堂整理

## 从一张满分作业说起

### 00:00–02:13　按下 F5，开始上课

开场时，蒋老师左边的窗口是 Neovim，里面只有一份很短的文字稿。四个年份下面留着一行双括号，写的是配图要求。

<figure class="demo" id="d01" data-time="00:03" title="开场源稿里的双括号">
<img src="assets/screen/d01.webp" width="360" height="178" alt="Neovim 里的开场讲义列出四个年份，双括号内只要求找或生成一张表现计算机发展关键节点的图。" />
<samp>[[一个计算机发展历史改变世界关键节点的图片；<strong>可以搜索也可以生成</strong>]]</samp>
</figure>

他按下 F5，浏览器里就有了下面这张幻灯片。**几行文字怎么成了一整页？哪些是老师写的，哪些是模型后来加的？** 一会儿他就会退回编辑器，给大家看两者的差别。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">我们站在一个重要的交叉路口</h4><time class="recording">00:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>紫色带 AI 的文字是原课件标出的模型扩写。老师有时赞同，有时会当场反驳。</p>
<h5>四次把昂贵能力变成日用品</h5>
<p>PC (1975, Altair 8800)、互联网 (1993, Mosaic)、移动互联网 (2007, iPhone)、AI (2022, ChatGPT)，在人类命运的交叉路口，需要一个非常实验性的课程。</p>
<figure class="art" id="p01-art" title="从个人电脑到生成式 AI"><img alt="图上并列早期个人计算机、带图形浏览器的电脑、智能手机和对话界面。它是课件中的生成插图，不是历史照片。" height="720" src="assets/slides/p01.webp" width="1280"/></figure>
<p><span class="aigc">真正的拐点，不是机器又强了一点；而是某种昂贵能力，突然变成了日用品。</span></p>
</div>
<details><summary>附录 · 讲义原文｜计算机怎样走进日常生活</summary>
<p>课堂用四个节点回看计算机改变生活的过程：1975 年的 Altair 8800、1993 年的 Mosaic、2007 年的 iPhone，以及 2022 年的 ChatGPT。把它们放在一起，是为了看见一种相似的变化：原先只有少数人能使用的能力，逐渐进入普通人的日常生活。今天，“把一个想法变成能运行的软件”也在经历这样的变化。</p>
</details>
</section>

图也是模型画的。老师一眼就觉得有股 AI 味，再像也不能把它当精确的历史照片。那这四次转折，落到普通人的生活里究竟是什么感觉？

互联网带来的感觉，他是从小学快毕业时装的 ICQ 记起来的。当时可以随机加到地球另一头的人，对方飞快地打来一串英语，自己会的可能还只有 Hello、Good morning。后来有了 OICQ，又改名叫 QQ。再往后，仿佛一夜之间，菜市场的摊贩都有了支付宝和微信收款码。技术进入生活，有时就发生得这么快。

现在又到了这样的路口。如果做软件这件事也变得随手可得，计算机专业还应该学什么？老师又该怎么上课？于是有了这一门带实验性质的课。

### 02:13–06:56　老师用 AI 出题，学生用 AI 作答

过去，操作系统实验能把学生折腾得够呛。找不到哪里错，反复试，终于把系统跑起来，人也在这个过程中长本事。现在把作业链接交给 Codex 就行了，甚至连链接都不一定需要给，只要告诉它是哪位老师的哪一次实验。要是出题和解题都交给了模型，整个过程运转得相当顺畅，唯独学生本人可能没有得到训练。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">Why? 狼来了</h4><time class="recording">02:15</time></header>
<div class="slide-copy">
<h5>作业完成了，学习发生了吗？</h5>
<p>Vibe coding 很厉害，作业直接丢进 codex 就完成了。</p>
<p><span class="aigc">过去，作品 ≈ 能力留下的痕迹；现在，同一份作品可能对应完全不同的能力。</span></p>
<blockquote>
<p><span class="aigc">如果 Codex 能交出满分作业，满分究竟证明了谁的什么能力？</span></p>
</blockquote>
</div>
<details><summary>附录 · 讲义原文｜一份作业，能证明谁的能力？</summary>
<p>如果把一份编程作业直接交给 AI，它就能读题、写代码、运行测试，最后交出一个像模像样的结果，那么这份作业的满分，究竟证明了谁的什么能力？</p>
<p>这是这门课的起点。过去，我们习惯把作品看成能力留下的痕迹：能做出一个程序，大概就掌握了相应的知识。今天，同一份作品背后，可能是深入理解系统的人，也可能是只复制粘贴了一句话的人。作品还在，作品与能力之间的对应关系却变了。</p>
</details>
</section>

那还学不学编程？蒋老师没急着回答。他先让大家想一想：如果第一种选择有风险，反过来做是不是就安全了？

一边是门门功课靠 AI 拿高分，毕业时发现自己最容易被替代；另一边是堂堂课认真听、次次作业独立做，四年后发现 AI 也都学会了。而保研、找工作就在眼前，还得拿出一份能让别人选中自己的简历。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">三种焦虑</h4><time class="recording">03:30</time></header>
<div class="slide-copy">
<h5>三个问题，一个共同的根</h5>
<ul>
<li><span class="aigc">AI 正在把“学习”、“文凭”和“被选中”拆成三件事：</span></li>
<li>焦虑 (1): AI 帮我上大学，最后什么都没学会。怎么办？</li>
<li>焦虑 (2): 听话学习了四年，发现被大学骗了？</li>
<li>焦虑 (3): 为了刷出一份完美的简历，输了人生？</li>
</ul>
<p><span class="aigc">我是在增长能力，还是在增长“看起来有能力”的证据？</span></p>
</div>
<details><summary>附录 · 讲义原文｜学习、文凭与选拔</summary>
<p>于是，计算机专业的学生有了几种很真实的焦虑：AI 帮我上完了大学，最后我什么都没学会，怎么办？老老实实学了四年，毕业时发现原来训练的技能不值钱了，怎么办？为了刷出一份完美简历，把生活变成一场漫长的资格赛，最后又得到了什么？这些问题很难再靠“把下一门课考好”来回答。我们需要亲自试一试：当实现软件的成本发生剧变，什么能力还值得训练？</p>
</details>
</section>

**04:37，屏幕切到一份隐去个人信息的简历。** 老师说，匿名处理也是委托 AI 做的；它把一些字符替换成了方块。简历表面上很漂亮，有获奖、有科研，有论文已经接收，还有工作在投。为什么他却说，从自己挑学生的角度看，这可能是份零分简历？

他想往下看一层，没路了。找不到个人主页、GitHub 链接，也没有一份能打开来读的预印本。简历写了很多，读者却很难自己判断申请人究竟做出了什么。再加上邮箱里还有许多结构相似的简历，原本用于区分人的信息反而失去了区分度。

他希望这门课能缓解一点焦虑。先找回想做一件有趣的东西、真的把它做出来的快乐。在做的过程中理解软件工程，又留下一个别人可以亲自检查的作品。

## 这门课本身也是一个软件项目

### 06:56–09:18　大学能教的第三件事

课名里有“生成式”，但它首先是软件工程课。蒋老师把软件工程的问题说得很朴素：**怎么让工程不失败？**

一个人从大学毕业，凭什么比别人更有优势？他列了三件事。第一是信息差。比如一份别人没有的往年试卷就足以改变竞争结果。第二件是那个常被用来调侃 AI 的答案：人能坐牢。一个决定造成了后果，总要有现实中的人来承担。第三件才是他希望大学真正能教的：能驾驭以前驾驭不了的东西。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">What? AI 时代还有用的“软件工程智慧”</h4><time class="recording">07:10</time></header>
<div class="slide-copy">
<h5>软件工程研究的是“怎么让工程不失败”</h5>
<ul>
<li><span class="aigc">AI 可以加速实现，却不会自动暴露未知、分配责任或验证结果</span></li>
<li><span class="aigc">工程的目标不是让 demo 跑起来，而是让系统在约束、变化和协作中继续活着</span></li>
</ul>
<h5>大学还能教你的</h5>
<ul>
<li>信息差、能坐牢、<strong>能驾驭</strong></li>
<li><span class="aigc">信息差：知道哪里不知道；能坐牢：为取舍承担后果；能驾驭：让人、Agent 与反馈持续对齐目标</span></li>
<li><span class="aigc">Mars Climate Orbiter 的单位接口事故提醒我们：风险常发生在团队边界；真正的工程能力，是建立能在发射前叫停错误的闭环</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜大学还能教会我们什么？</summary>
<p>因此，《生成式软件工程》是一门实验性的课程。我们要讨论的是 AI 时代还有用的“软件工程智慧”：<strong>怎么让工程不失败？</strong> 让一个演示跑起来，只是开始。一个系统还要承受需求变化、真实用户、错误输入，以及人与人之间的协作。AI 可以加速实现，这些问题却不会随着代码自动生成而自动消失。</p>
<p>大学还能教给你什么？课堂给了三个有点扎人的说法：“信息差、能坐牢、能驾驭。”知道计算机世界里有什么、知道哪里可以找到答案，是信息差；做了决定以后有人要承担后果，是“能坐牢”；能够把人、工具和反馈组织起来，最终做成一件事，才是能驾驭。课程最关心的是最后一项。</p>
</details>
</section>

这门课想试一试，能不能让学生学会驾驭 AI。组织方式也因此比较松散，以案例和讨论为主。想到反例，认为老师的做法不对，欢迎到现场打断他。反过来，如果只是想取得知识，他甚至建议不必为了听一遍而专程到场，直播也不一定是效率最高的载体。

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">How? 案例为主的松散组织</h4><time class="recording">09:00</time></header>
<div class="slide-copy">
<h5>探索一条“杀死大学”的路径</h5>
<ul>
<li>课堂自由讨论、完整记录（直播）</li>
<li>课后重新整理</li>
<li>以切片形式公开，进而实现永生</li>
<li><span class="aigc">让讨论可搜索、可引用、可修订、可重组</span></li>
<li><span class="aigc">直播只能保存现场；“永生”来自把一次性课堂变成可持续维护的知识资产</span></li>
<li><span class="aigc"><a href="https://www.feynmanlectures.caltech.edu/recordings.html">Feynman Lectures</a> 也是从课堂录音出发，经编辑、数字化和交叉链接，才成为跨越数十年的课程</span></li>
</ul>
</div>
</section>

### 09:18–14:24　投影片里哪些字是老师写的？

蒋老师退出播放，切回讲义。写在源文件里的内容很短：今天要沿什么逻辑讲，到这里要举哪个例子，哪些地方要补图。他给 AI 的约束先写在这里。看刚才谈大学的那一页，源文件里只列了“信息差、能坐牢、能驾驭”，连对这三个词的解释都没有。

<figure class="demo" id="d02" data-time="09:40" title="编辑器里的课程简介">
<img src="assets/screen/d02.webp" width="356" height="113" alt="讲义里「课程简介」下只列了两个要点：怎样让工程不失败，以及信息差、能坐牢、能驾驭。" />
<samp>- 软件工程研究的是“怎么让工程不失败”<br />- 信息差、能坐牢、<strong>能驾驭</strong>（大学能教你的）</samp>
</figure>

再按 F5，投影上就多出了整段说明。**他特别指出，原课件里带星号的紫色正文是模型扩写。** 最后两道讨论题也带着这样的标记。

**10:20，屏幕上是 `make-slides` 的说明。** 这里特意把“给模型看什么”和“允许它生成什么”分开写。整份讲义都能看，但只能给选中的片段生成幻灯片。

<figure class="demo" id="d03" data-time="10:20" title="make-slides 的任务边界">
<img src="assets/make-slides.webp" width="352" height="148" alt="make-slides 的说明同时接收整份讲义和一个片段，用粗体限定只为所选片段生成 Markdown 幻灯片。" />
<samp>- A lecture notes file (path).<br />- A snippet (usually a part of the file).<br /><br />Goal: create a slideshow of <strong>ONLY THE GIVEN SNIPPET</strong> (not the full file content).</samp>
</figure>

制作一页时，可以让三个处在独立上下文里的子 Agent 各做一件事。一个想历史上有没有能印证这件事的教训，一个查别的领域有没有成熟的相关工作，一个从最基本的原理往回推。主 Agent 收回几份结果，挑出真正能给当前段落增加信息的部分。

怎样知道这套提示比原来的好？他试了几个版本，每改一次重新生成，再换一个模型，不告诉它哪个版本出自哪套提示，让它盲评。多花一些计算，换来几个独立的观察角度和一次筛选。这是他所说的用算力换智力的一种做法。

**11:30 左右，话题从制作幻灯片转到为什么要录课。** 他把讲课比作演出。演员有剧本，也会临场发挥，得把场下的人带进来。演完回头看，也许某个比方不贴切，也许换个案例大家更容易明白。如果唯一的成品是一段录像，这些瑕疵会和当时的精彩之处一起固定下来。

现在可以把录像切成片段，再把课堂上发生的事情补回讲义。文本留作可修改的源头，选段经过 Agent 扩写，成为 Markdown 幻灯片，再由浏览器渲染。改的是源材料，下次可以生成不同的图、不同的页面，甚至不同的课程组合。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">Everything is code</h4><time class="recording">13:15</time></header>
<div class="slide-copy">
<h5>这套 slides 如何工作？</h5>
<ul>
<li>文本是 source of truth；你看到的其他模态都是 AIGC</li>
<li><span class="aigc">完整讲义提供上下文 → 选中的 snippet 划定边界 → Agent 扩写 → Markdown slides → 浏览器渲染</span></li>
<li><span class="aigc">生成内容统一标记为 <code>aigc</code>；逻辑改变时修改源码，图片、网页和视频切片都可以重新生成</span></li>
</ul>
<h5>要“永生”的不是一份录像</h5>
<ul>
<li><span class="aigc">保存可编辑、可 diff、可复现的源代码与构建过程，而不只是最终像素</span></li>
<li>如果成功，就“永生”我的操作系统课</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜课堂怎样成为可以修改的作品</summary>
<p>连这门课本身也是一个实验。讲义首先是文本，文本经过生成和渲染成为幻灯片，课堂讨论被记录，再整理为能够阅读、搜索和重新组合的内容。“Everything is code”在这里很具体：我们希望保留可编辑的源材料和构建过程，让课程有机会不断更新，而不仅仅留下某一天的录像。如果这条路径走通，也可以用它重新组织操作系统课。</p>
</details>
</section>

他把这叫作课程的“数字永生”。设想有一天他不再讲操作系统，别人仍能拿过去的讲授片段重新组织，按自己的需要维护一门课。希望长久保存的是这种重新讲述的能力，而不只是当年的一份录像。生成式软件工程先做一次较轻量的试验，看看这条路能走多远。

### 14:24–17:22　为什么一边禁手写，一边要自己付费？

他想找回一种状态：自己有太多东西想试，以至于觉得上课耽误了学习。课上会演示不少实际做过的事，希望学生早点经历学习和工作方式改变的感觉。

于是有了“禁止古法编程”的课堂要求。他知道大家还得参加机试、准备保研、刷题。外部选拔体系不会因为一门课立刻改变；这门课能做的是撕开一个小口子，让一部分实践时间不再被手工实现占满。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">How? 重新找回同学们心中的热情</h4><time class="recording">14:35</time></header>
<div class="slide-copy">
<h5>鼓励大家多实践，禁止古法编程</h5>
<ul>
<li><span class="aigc">实践不是课后巩固，而是学习发生的主循环：一项汇总 225 项本科 STEM 研究的<a href="https://doi.org/10.1073/pnas.1319030111">研究</a>显示，主动学习提高了成绩并降低了失败率</span></li>
<li><span class="aigc">让 Agent 承担可描述的劳动，把人的注意力留给选择、验证与品味</span></li>
<li><span class="aigc">“禁止古法编程”不是禁止理解代码，而是拒绝把“手敲实现”误当成学习目标</span></li>
<li><span class="aigc">新的练习闭环：提出值得做的问题 → 调度 Agent → 检验现实结果 → 复盘并提高下一次判断</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么鼓励学生先动手</summary>
<p>课程以案例和讨论为主，鼓励同学们动手实践，甚至喊出了“禁止古法编程”。它要打破的是把亲手敲出每一行代码当成学习成果的习惯。你当然仍然需要理解程序，只是实现可以交给 Agent，人的注意力应当更多地留给问题、设计和检验。</p>
</details>
</section>

本来想给同学们找 Token 赞助，看完选课人数，他觉得要协调的量实在太大，改成了自费。说到这里他用了很重的语气，意思是学计算机却连实际调用模型的机会都没有，还怎么参与这场变化？紧接着他也反对拿消耗量互相比高低。

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">课程 Policy：Token 自费</h4><time class="recording">15:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课堂语境：</strong>下面的“退学”是玩笑式的激将，不是教学规定。</p>
<h5>没有 token 的 CS 学生应该<strong>立即退学</strong></h5>
<ul>
<li>个人观点</li>
<li>不需要 tokenmaxxing</li>
<li>课程课堂全程 deepseek-v4-flash</li>
<li><span class="aigc">Token 是 AI 时代的实验耗材：亲自使用，才能形成成本—质量—延迟意识</span></li>
<li><span class="aigc">真正稀缺的不是 token，而是值得花 token 的问题、清晰约束和可靠验收</span></li>
</ul>
<figure class="art" id="p08-art" title="Token 自费的课堂配图"><img alt="课件里的梗图：中间一人抱臂站立，两旁的人蹲下抱头，下方写着“梁文锋”。" height="887" src="assets/slides/p08.webp" width="891"/></figure>
</div>
<details><summary>附录 · 讲义原文｜Token 花在哪儿才有用？</summary>
<p>“没有 token 的 CS 学生应该立即退学”也是课堂里的一句狠话。第二讲已经说明，当然不会真的让大家退学。它强调的是：面对这种变化，计算机专业的学生应该亲自使用工具，形成判断，而不是永远停留在听别人评价的阶段。课程要求 token 自费，但不鼓励 tokenmaxxing——以消耗更多 token 为目标的攀比。值得投入的是问题与实践。</p>
</details>
</section>

课件扩写会用更强的模型；课堂演示则尽量用便宜、响应快的 DeepSeek V4 Flash。他还拿同学们常在夜里干活和当时的模型计费开玩笑，提到可以先小额尝试，真有困难可以来找他想办法。这里讲的是当时的课堂安排，不是每完成一个任务都得换最贵的模型。

### 17:22–20:25　如果模型也参与考试，分数在量什么？

申请开课时，蒋老师想让大家从抢分这件事里暂时解脱出来。教务方面的反馈却是，专业选修课通常不这么处理。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">课程 Policy：尽量“通过 / 不通过”</h4><time class="recording">17:35</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课堂说明：</strong>老师希望这样安排，开课时还在争取，并非宣布最终考核办法。</p>
<h5>不验收作业，不评分</h5>
<ul>
<li>有建议的实验和反馈</li>
<li>现在越来越难找到客观衡量标准</li>
<li>“服从性考试没有意义”——大家都一样，职场见</li>
<li><span class="aigc">不评分 ≠ 不评价：去掉排名信号，把反馈留给下一次迭代</span></li>
</ul>
<h5>用作品回答“你做成了什么？”</h5>
<ul>
<li>希望大家能在简历里写：“在《生成式软件工程》课程中实现了 A, B, C, D, ...（github.io 链接）”</li>
<li>例子：<a href="https://jiangyy.github.io/">我的主页</a></li>
<li><span class="aigc">最终证据不是分数，而是别人可以打开、运行、质疑并继续使用的作品；github.io 是一条可审计的成长轨迹</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜用什么替代排名？</summary>
<p>课程也试图减少分数对学习的支配：提供建议的实验与反馈，希望大家最后能说清楚“我在这门课里做成了什么”，并拿出别人可以打开、运行和使用的作品。一个公开的项目，可以持续修改，也会持续接受现实的检验；它所记录的成长，比一次验收更长。</p>
</details>
</section>

难处很好理解：同一任务，换一个更强的模型，速度和成品可能都更好。又不能让所有人只能用同一种模型。一个同学做了个简单服务，另一个做了复杂系统，究竟该按哪一项差异给两人打分？

他随手举了一个将来可以布置的项目。宿舍里有台一直开着的小电脑，运行一个管理邮件的服务。老师用一个指定邮箱发来邮件，看看学生做的服务能不能跟他通信。只凭这么一个起点，就能发展出许多不同的作品。他愿意提建议、给反馈，未必需要把差异全换算成分数。

学生为了拿到下一次机会，又常常不得不把 GPA 做好。于是人也学会了针对奖励规则优化，猜考试会考什么，把功夫下在最容易得分的地方。他想把注意力拉回真正投出简历的那一刻：能否附上几个可访问的项目，逐个讲清自己设计了什么、实现了什么，哪里值得别人看？

有没有更直接的办法衡量四年的成长？如果把每个人电脑上的所有活动都记录下来，AI 也许可以作出评价。可那意味着连你不想让别人知道的私事也都记录了。他立刻指出这个设想有多可怕，留下的要求是尽量让作品可见，而不是把个人生活交出来。

## 模型怎样从接话走到做事

### 20:25–24:10　同一台显微镜，两个比方

给模型一本书，末尾再接一句“帮我总结一下”。书和这句话一起成为条件。模型写下第一个 token，它就变成预测第二个 token 的条件之一；接着写，条件还会变。蒋老师说，这门课先站在使用者一边，学会用这个接口，不必等到自己会训练模型。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">LLM 和 Agent</h4><time class="recording">21:30</time></header>
<div class="slide-copy">
<h5>一个简单到离谱的接口</h5>
<p>LLM (autoregressive)：一个概率分布 <code class="language-math math-inline">\Pr[\text{token}\mid\text{context}]</code></p>
<ul>
<li>它很大、训练不崩很难</li>
<li>这门课是“使用者视角”，所以不需要任何 LLM 的知识</li>
<li><span class="aigc">“预测下一个 token”是训练接口，不是能力上限：要同时预测代码、证明、对话和故事，模型就被迫压缩语言背后的世界规律。</span></li>
<li><span class="aigc">自回归把静态分布展开成计算过程：每个输出都会写回 context；足够长的 token 序列可以承载草稿、算法和推理。</span></li>
<li><span class="aigc">使用者最有用的心智模型：它不是答案数据库，而是一个由 context 条件化的模拟器——我们真正“编程”的是 context。</span></li>
</ul>
<blockquote>
<p><span class="aigc">流畅，只说明“在这个上下文里像一个答案”；它不是正确性的证据。</span></p>
</blockquote>
</div>
<details><summary>附录 · 讲义原文｜下一个 token 与长程计算</summary>
<p>从使用者的角度，可以先把自回归语言模型理解为一个条件概率分布：给定已有上下文，预测下一个 token，即 <code>Pr[token | context]</code>。Token 是模型处理文本的基本单位，不必恰好对应一个汉字或一个单词。</p>
<p>这个接口简单得让人怀疑它能做多少事。但“预测下一个 token”描述的是计算怎样展开，不能直接拿来判定能力上限。模型输出的文字会进入后续上下文：先写下一个中间结果，再基于它继续计算；发现矛盾，再尝试修正。一个看似静态的概率分布，由此可以展开成很长的计算过程。</p>
</details>
</section>

真正让他感到吃惊的一次经历发生在 2023 年。他给五岁的孩子讲故事，讲到扫描电子显微镜（SEM），忽然发现自己没法继续解释。于是让 GPT-4 试着打一个孩子能懂的比方。

他回忆的版本是：闭着眼睛，前面有座看不见的山。往不同方向扔小石头，有的没了动静，有的弹回来发出声音。逐个方向去试，就能从反馈猜出山的大致轮廓。孩子不一定完全听懂了，但这个比方让他意外。模型既得有相关知识，又得知道怎样把它改讲给另一个年龄的人听。他事后还特地去查了资料。

**再看屏幕上的说法。** 备课时他用较新的模型重做了一次。一个比方讲看不见时怎样利用反馈，另一个讲怎样扫描成像。别把闭眼扔石头理解成仪器真的在测山的高度。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">GPT-4 (2023)：给五岁孩子解释 SEM</h4><time class="recording">22:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>两个比喻：</strong>“扔石头”是老师当年听到的版本；这页的“电子铅笔”是备课时重新生成的。</p>
<h5>不只是知道，而是为听众重编码</h5>
<p>为我的五岁小朋友解释扫描电子显微镜 (SEM)：朴素的语言、打合适的比方，便于他理解本质原理。</p>
<blockquote>
<p><span class="aigc">把样品想成黑屋里的一小块月球地面。SEM 不用相机一次拍完整张照片，而拿一支看不见、细得不得了的“电子铅笔”，一行一行扫过表面。铅笔尖碰到哪里，那里就会蹦出或弹回一些电子；旁边的“小桶”把它们接住，接得多就在屏幕上画亮一点，接得少就画暗一点。无数亮暗小点拼起来，我们就看见了肉眼看不到的表面纹理。</span></p>
</blockquote>
<ul>
<li><span class="aigc">因果骨架没有丢：电子束逐点扫描 <code class="language-math math-inline">\rightarrow</code> 探测二次/背散射电子 <code class="language-math math-inline">\rightarrow</code> 信号强弱映射成像素。</span></li>
<li><span class="aigc">SEM 不是“拿更强的相机放大”，而是扫描、测量、重建；图像像三维地形，也不等于直接测得三维高度。</span></li>
<li><span class="aigc">产品跃迁不只是“知道 SEM”，而是能建立听众模型：检索系统给术语，LLM 可以成为知识与人之间的认知接口。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜给小朋友解释扫描电子显微镜</summary>
<p>课堂回顾 GPT-4 时，用了一个很生活化的例子：给五岁的小朋友解释扫描电子显微镜。可以把它想成一支很细的“电子铅笔”，一行一行扫过样品，探测器收集扫描时产生的信号，再把各个位置的信号强弱画成屏幕上的亮暗点。小朋友不需要先学完仪器课程，也可以抓住“扫描、测量、拼成图像”这条因果链。这里令人惊讶的能力，是模型能够面向听众重新组织知识。</p>
</details>
</section>

他接着回忆，早期用 GPT-4 做编程相关的研究，要花心思设计提示，让它生成一些不寻常的例子。后来一些原本要针对模型专门调校的任务，已经可以直接用一句话提出。

### 24:10–27:28　让命令的结果回到下一轮

如果模型能够输出文字，它也可以输出一个特殊的请求，表示要调用一个工具。比如让外面的程序执行一条 shell 命令。命令运行以后，把结果送回去，模型便有了下一步可以依据的新材料。遇到报错，可以换一种做法再试。这样循环起来，一次较复杂的工作就不必由人把每一步结果搬回聊天框。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">从 ChatGPT 到 Agent</h4><time class="recording">24:30</time></header>
<div class="slide-copy">
<h5>反馈回路越来越长</h5>
<p>Transformer 论文出现时，NLP 领域已经热起来了；但直到 ChatGPT，才出现“现象级”产品。</p>
<p><span class="aigc">Transformer 让计算可扩展；ChatGPT 把能力放进低摩擦的对话界面；reasoning 在测试时投入更多计算；Agent 再把环境反馈接回模型。产品跃迁来自整条链一起越过阈值。</span></p>
<ul>
<li>GPT o-family &amp; DeepSeek R1 (2024–2025)</li>
<li>Chain-of-thought 实现 in-context reasoning；test-time scaling 还可以增加轨迹、候选、搜索与验证，显著提高复杂推理能力</li>
<li>GPT-5 配合 search，幻觉已经非常低；<span class="aigc">但风险也转移到了检索、来源选择和证据综合。</span></li>
<li>进化的 Claude family (2025)</li>
<li>ReAct 型 Agent 从“不可用”到“能用”，忽然软件工程岌岌可危（这门课内容）</li>
<li>今天 Agent 产品开始爆发</li>
<li><span class="aigc">ReAct 的“推理—行动—观察”在 2022 年已有；2025 的突变，是模型可靠性、长上下文、工具接口和错误恢复共同越过可用阈值。</span></li>
</ul>
<blockquote>
<p><span class="aigc">若每步成功率是 <code class="language-math math-inline">90\%</code>，连续 20 步全对只有 <code class="language-math math-inline">0.9^{20}\approx12\%</code>：长任务里，“好一点”可能意味着从不可用到能用。</span></p>
</blockquote>
</div>
<details><summary>附录 · 讲义原文｜把尝试、检查和修正接起来</summary>
<p>再往后，推理型模型让“先尝试、再检查、再修正”变得更有效。Chain-of-thought，也就是思维链，把中间步骤留在上下文中；test-time scaling 则是在使用模型时投入更多计算，换取更深入的尝试。多花计算是否值得，要看这些尝试能不能得到有效反馈。</p>
<p>Agent 又向前走了一步。它可以调用工具：读文件、执行命令、查询网页，观察操作结果，再决定下一步做什么。语言模型与运行它的程序、工具和环境共同形成一个反馈循环。承载这个循环的外围系统，常被称为 harness。一次对话可以告诉你怎样安装系统，一个 Agent 则可能真的开始安装，遇到报错后继续排查，直到拿到可以验收的结果。</p>
</details>
</section>

老师切出幻灯片，指给大家看眼前的系统。为了投影清楚，Sway 桌面提高了对比度，去掉了顶栏。输入平常用来看进程的命令，出来的是带分区和图表的 `btop`，还能看见录课的 OBS 正在消耗资源。再看目录，屏幕上实际跑的是带选项的 `eza`，目录、Markdown 和 Makefile 有不同的图标；查找文件也换用了 `fd`，它跟原来 `find` 的行为还不完全一样。

<figure class="demo" id="d04" data-time="25:50" title="终端里的 btop 与 eza">
<img src="assets/screen/d04.webp" width="454" height="74" alt="终端先后显示 btop 和带有 Git 状态、目录优先及图标选项的 eza。文件夹、Makefile 和 README 前的图标不同。" />
</figure>

这些选项并不是他逐项配出来的。他表达的是想要一套现代、顺手、适合演示的终端和桌面，具体调整交给 Agent。它可以改配置，发现办法不通，再回去改。过去一个学期里，他对这种工具的感受就变了很多：以前碰到错误常常就停在原地，后来越来越多任务真的能够做完。推理、行动、拿到观察结果，再决定下一步，这也是他讲到的 ReAct 式循环。

### 27:28–29:44　一定要从左往右写吗？

刚才概率式的左边只有下一个 token。现在把它换成下一版上下文，模型能不能读入一份草稿，同时改动好几个地方？

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">不止 next token</h4><time class="recording">27:35</time></header>
<div class="slide-copy">
<h5>Context 可以成为可写的状态</h5>
<p>现在：世界上人才密度最大的领域，颠覆性的创新也许就在明天；Transformers 的上限还没到，上限更高的东西也肯定存在……</p>
<ul>
<li>为什么不是 <code class="language-math math-inline">\Pr[\text{context}_{t+1}\mid\text{context}_t]</code> 的模型呢？</li>
<li><a href="https://chat.inceptionlabs.ai/">Diffusion LM</a></li>
<li>Self-modifying of context...</li>
<li><span class="aigc">从表达能力看，一串 next-token 已经能生成整个新 context：<code class="language-math math-inline">P(x_{1:n}\mid c)=\prod_i P(x_i\mid c,x_{&lt;i})</code>；真正不同的是计算方式。</span></li>
<li><span class="aigc">自回归像用钢笔从左写到右；Diffusion LM 更像先铺开整份草稿，再多轮去噪，同时修改多个位置。</span></li>
<li><span class="aigc">Agent loop 已在系统层实现 context-to-context：模型读状态、调用工具、接收观察，再写回记忆。智能属于“模型 + context 更新规则”这个动态系统。</span></li>
<li><span class="aigc">Self-modifying context 把聊天记录变成可写的工作记忆；问题不只是“能否修改”，而是“什么必须保持为不变量”。</span></li>
</ul>
</div>
</section>

屏幕切到 Inception 的页面。他让模型写一篇故意带着 AI 味的小说。注意文字出现的方式：不是从头一个词一个词接下去，而是先有一大片模糊、不确定的内容，再逐步变得清楚。他用从噪声中生成图像、从梦里渐渐看清一个东西来形容这种体验。到 28:28，第二章的标题和成段的文字已经清晰可辨。

<figure class="demo" id="d05" data-time="28:28" title="Inception 的段落逐渐显形">
<img src="assets/screen/d05.webp" width="728" height="201" alt="Inception 页面右上角的 Diffusion Effect 已开启，正文中能看清生成的英文小说第二章标题和成段文字。" />
</figure>

如果能这样改变上下文，能不能回过头去改写先前的内容，或者把很长的一段压短？扩散式语言模型是他展示的一种可能，并没有断言哪条研究路线一定获胜。

如果再过几个月、一年，这些能力又有一次跳跃，现在做的准备还剩下多少用处？他把这个问题留给同学，接着换到一台今天就能用的 Agent 上。

## 用自己的电脑做实验

### 29:44–32:17　刚启动的 Pi 为什么认识这门课？

上学期他在考试里出过一道题：假如让 Agent 给这门课出一份期末试卷，你打算怎么做？读完答卷，他感觉不少人使用 Agent 的方式还停留在直接派一道作业。因此先从普通使用者的角度开始，请已经有更好做法的同学随时打断。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">使用 Agents：普通人视角</h4><time class="recording">30:00</time></header>
<div class="slide-copy">
<h5>从“回答问题”到“把事情推进”</h5>
<p>AI-native 的一代人，你真的应该用过。</p>
<ul>
<li>课堂 demo：一个最小的 <a href="https://pi.dev">Pi</a></li>
<li>DeepSeek harness 会在某节课专门讲（首批内测，于是有了一个梗图）</li>
<li><span class="aigc">最小跃迁：AI 不只给出答案，还会观察结果、采取动作、继续推进。</span></li>
</ul>
<figure class="art" id="p14-art" title="课堂展示的 DeepSeek Harness 梗图"><img alt="以“绿导师首次体验 DeepSeek Harness”为题的夸张海报，背景是一团爆炸火光。" height="1080" src="assets/slides/p14.webp" width="864"/></figure>
</div>
<details><summary>附录 · 讲义原文｜从一问一答到委托一件事</summary>
<p>因此，理解 Agent 不能只看模型答题有多聪明，还要看它能观察什么、操作什么，以及操作以后能否知道自己做对了没有。模型未来是否仍以逐 token 生成作为主要计算方式，课堂也提出了开放的设想：上下文本身能否成为更灵活的可修改状态？这不是本课要求先解决的问题。我们可以从已有工具出发，先学会使用这个不断演进的系统。</p>
<p>很多人第一次使用 Agent，仍然把它当成一个更会聊天的搜索框。真正有意思的变化，发生在你开始把日常任务交给它的时候。</p>
</details>
</section>

他启动终端里的 Pi，问它是谁。屏幕上的系统说自己是《生成式软件工程》的教学辅助 Agent，还能说出制作课件、整理资料等职责。于是老师追问：你不就是个模型吗，怎么还知道这门课？

看终端上方的启动清单。用户目录里的说明、项目目录里的说明，以及制作课件的技能，在 Pi 开口前就已经载入了。

<figure class="demo" id="d06" data-time="31:00" title="Pi 启动清单">
<img src="assets/pi-context.webp" width="350" height="83" alt="Pi 启动清单把两份 AGENTS.md 列在 Context 下，把 make-slides 列在 Skills 下。" />
<samp><strong>[Context]</strong><br />&nbsp;&nbsp;~/.pi/agent/AGENTS.md, AGENTS.md<br /><strong>[Skills]</strong><br />&nbsp;&nbsp;make-slides</samp>
</figure>

Pi 的回答把两种“知道”分开了。训练中学过软件工程相关的概念是一回事；知道此刻打开的仓库、老师要它担任何种角色，是这次对话的上下文提供的。换个工作目录，这些条件就可能变了。

他的建议是现在就开始用，碰到不懂的事情随时问，甚至可以问工具自己为什么有这种表现。然后留了一个课间问题：**你到现在为止委托过 Agent 的、自己觉得最酷的一件事是什么？** 很多任务，第一道门槛是根本没想到还可以这样用。

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">想象力是上限</h4><time class="recording">32:05</time></header>
<div class="slide-copy">
<h5>你的<strong>想象力</strong>限制了 Agent 能完成的任务</h5>
<ul>
<li><span class="aigc">新媒介出现时，人们通常先拿它复刻旧工作——早期印刷本甚至刻意模仿手抄本。</span></li>
<li><span class="aigc">试着把“这事我不会”改写成：它能否成为一组可委托、可观察、可检查的行动？</span></li>
<li><span class="aigc">更准确地说：对低风险、可检查的数字任务，今天的瓶颈常常是“没想到可以委托”。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜想不到还能这样用</summary>
<p>这几个例子共同提示了一件事：限制我们的，经常是还没想到“这件事也能委托”。试着观察一天里那些重复、烦琐、又能判断对错的数字任务，它们可能就是最好的起点。</p>
</details>
</section>

### 32:17–37:58　U 盘装好了，怎么知道它能启动？

讲台上正在跑的 Linux 系统装在 U 盘里。上操作系统课时，蒋老师习惯带着自己的环境，插到教室电脑上就能启动。他切到磁盘列表，指出哪一个是自己的 U 盘，哪一个是机器里的硬盘。以前有一年，他真的误抹过教室的硬盘，给下一位老师上课惹了麻烦。

他翻出自己在大模型普及前写过的装机经历。那时候，挑组件、做定制、把系统调到顺手，本身就可以是一项很费功夫的本事。现在他给出的任务大意是：从学校的镜像站找 Debian 13，装到指定的 U 盘上，保证能启动，**用模拟器验证**。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">Example 1：现在运行的系统</h4><time class="recording">32:30</time></header>
<div class="slide-copy">
<h5>Debian on USB</h5>
<ul>
<li>安装完全由 AI 完成，并且在 QEMU 中运行验证</li>
<li>不会用？直接生成文档</li>
<li>终端、nvim 的现代配置</li>
<li>我没有看过任何一眼配置文件，全部由自然语言完成配置</li>
<li><a href="https://zhuanlan.zhihu.com/p/619237809">装机仙人</a>彻底成为历史</li>
<li>彻底颠覆了计算机中“学习曲线太陡，不想用”的瓶颈</li>
<li>谁掌握了 AI，谁就掌握了暴增的学习效率，<strong>先用好、再理解原理</strong></li>
<li><span class="aigc">先用好 ≠ 不验收：学习曲线从“记住每一步”变成“判断结果是否正确”。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜验收一台能启动的电脑</summary>
<p>课堂上运行的 Debian 系统安装在 USB 设备上。安装和配置由 AI 完成，还在 QEMU 虚拟机里运行验证；终端和编辑器可以用自然语言提出配置要求，不熟悉的桌面操作也可以让它整理成速查文档。过去，这些任务常常意味着翻教程、记配置项、搜索报错，光是准备开始就让人失去耐心。现在，我们可以先得到一个能用的环境，再围绕实际遇到的问题理解原理。</p>
<p>这会改变学习的入口。“我不会，所以不能做”可以改成“先让工具帮我做出一个能观察、能检查的结果”。但先用好仍然包含验收：系统到底能不能启动，快捷键是否符合预期，数据是否保存正确，都需要证据。学习曲线被改写了，判断结果的工作还在。</p>
</details>
</section>

他认为最后这句话是点睛之笔。安装程序走到最后，不等于下次上课能进系统。按他的回顾，Agent 把装好的系统放进 QEMU 启动，看到了登录界面，还用指定的用户验证了登录。课上展示的是已经在使用的系统，安装和虚拟机验证是他回述的准备过程。

**34:20 左右，开始现场试快捷键。** 平铺式窗口管理器跟常见的桌面不太一样，按下组合键，新终端在右侧出现。想用这种环境却不熟悉键位怎么办？他让 Agent 读本机实际配置，生成了一份可搜索的速查表。

**35:00，速查表上写着 Super + Enter 打开终端，Super + D 打开启动器。** 随后屏幕上真的弹出了程序选择框。

<figure class="demo" id="d07" data-time="35:00" title="按本机配置生成的 Sway 速查表">
<img src="assets/sway.webp" width="550" height="199" alt="根据本机配置生成的 Sway 快捷键表：Super + Enter 打开终端，Super + D 打开程序启动器。" />
</figure>

终端、Neovim、窗口管理器，许多配置文件他一眼都没看过。他想起自己读大学时，曾抱着几千页的处理器规格书去弄明白每个特性。现在旁边仿佛多了一个能读这些文档、能跟你商量、还能动手改的人。人的工作里有很重要的一部分，是摸清它已经能做到哪里，再带着它去做更大的事。

以往不少人喜欢漂亮的终端，却在第一次改坏 `.zshrc` 后就放弃了。现在可以先做出一个自己愿意天天用的环境，遇到问题再问每项配置为什么这样写。他也提醒，这种“先用好，再回头理解”的办法有风险：能用起来时形成的理解，和真正扎实的理解之间可能还有距离。

### 37:58–40:24　一封邮件，两种方向的提醒

第二个例子是他自己的邮件系统。历史回复存在数据库里，有一个查询用的技能。新邮件进来，系统可以标为已读、归档附件，再参考过去他怎样处理类似事情，拟一份像他本人会写的回复。私人邮件库没有在课堂上展开。他直说，除了少量例行事务，多数草稿自己仍然要改。

发票可以按事先写好的规则存到指定位置。那如果人正站在教室里，想让另一台机器把发票打印出来呢？他用的入口是 Apple 提醒事项。它既可以把结果推给他，也能反过来让手机成为给 Agent 派活的地方。

**39:17 左右，他往名为 Bot 的清单里加了一项任务：打印最近收到的那张发票。** 确认以后，多了一个待办项。这里先不等它。他继续讲下一件事，后台处理完应该会再发通知，手表也能收到。

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">Example 2：收发邮件写草稿</h4><time class="recording">40:10</time></header>
<div class="slide-copy">
<h5>一个 db-query skill</h5>
<ul>
<li>包括了我历史上的所有回复</li>
<li>根据邮件内容自动归档；需要回复的，用我的口吻拟好草稿</li>
<li><span class="aigc">核心资产不是“会写一封信”，而是能检索我过去如何判断、如何回应。</span></li>
</ul>
<h5>Reminders 是双向接口</h5>
<ul>
<li>通知推送到 Apple Reminders.app</li>
<li>我也可以通过 Reminders 给 Agent 发指令，而不是 Telegram 聊天框</li>
<li><span class="aigc">于是形成闭环：收到邮件 → 检索历史 → 归档或起草 → 提醒人工确认。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从历史回复到新邮件的草稿</summary>
<p>邮件也是一个例子。一个能够查询历史邮件的 skill，可以把过去的回复变成参考材料：收到新邮件后，判断如何归档，需要回复时拟出符合本人语气的草稿，再通过提醒事项通知我。我也可以从提醒事项向 Agent 发出指令。这里的价值不仅是写出一封通顺的信，还在于让检索、判断、起草和提醒连接起来。</p>
</details>
</section>

他拿这种交互跟在 Telegram 里找机器人聊天作比较。对自己愿意放心交出去的事务，这种方式已经相当好用。不过，眼前这些个人 Agent 产品离他想象中的最终形态还很远。

### 40:24–45:13　读论文要减去什么？打印任务又怎样了？

老师问大家还读不读书、看不看论文、读论文痛不痛苦，教室里有人笑。他说自己年轻时每年能读几十本教材，还读很多闲书，现在却很少再像从前那样读。为了开这门课，他又买了几本当年仔细读过的书。

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">Example 3：读书、读论文</h4><time class="recording">41:00</time></header>
<div class="slide-copy">
<h5>从古法学习到电子版 Agent</h5>
<ul>
<li>我又买了以前看过的书，重温一下古法学习</li>
<li>随后立即电子版 AI Agent 启动 😂</li>
<li>Extension：读 b 站，生成的讲义</li>
<li><span class="aigc">生成讲义只是转换材料，不自动等于“深度阅读”。</span></li>
</ul>
<h5>AI 如何辅助深度阅读？</h5>
<ul>
<li><span class="aigc">追踪论证：结论是什么？证据在哪里？每个回答都能跳回原文。</span></li>
<li><span class="aigc">对抗阅读：让 Agent 提出反例、遗漏的前提，以及作者最强的反驳。</span></li>
<li><span class="aigc">主动回忆：合上原文接受口试，再根据原文纠错；摘要不能替你理解。</span></li>
<li><span class="aigc">重新组织：把新观点改写、归类，并连接到自己的旧笔记与真实问题。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把视频变成能追溯的阅读材料</summary>
<p>读书和读论文同样如此。Agent 可以整理电子材料，也可以把视频转成讲义；但一份漂亮的摘要，并不能证明阅读已经发生。更深入的用法，是让它帮助追踪论证：结论是什么，证据在哪里，有哪些没有说出的前提？也可以请它提出反例，然后合上材料，自己复述，再回到原文检查。让 AI 替你接触更多材料很容易，让这些材料成为自己的理解，需要另一套工作方式。</p>
</details>
</section>

一本是 Fred Brooks 的 *The Mythical Man-Month*。他拿《人月神话》这个译名开玩笑：人和月亮容易让人想到月圆变身的狼人，“神话”又好像是个美好的故事。可书名恰恰要质疑，把人力和月份当成可以随意交换的量，到底靠不靠谱。另一本是 John Ousterhout 的 *A Philosophy of Software Design*，他喜欢这本书把许多设计经验讲得很紧凑。

纸书翻完第一章，他又拿出了电子版和 Agent。怎么读？他再度打开制作课件的技能说明，这次选中了给三个角色分工的那几行。

<figure class="demo" id="d08" data-time="42:50" title="每页课件的三个分工">
<img src="assets/screen/d08.webp" width="728" height="86" alt="蓝色选区要求为每一页分出三个子 Agent，分别回顾历史教训、查找跨领域相关工作和做第一性原理推理。" />
<samp>1. Thinking of historical recaps, lessons, accidents, etc.<br />2. Search for facts or related work, in the human history, <strong>not merely computer science</strong>. Prefer well-recognized, high-impact results.<br />3. Think in first principle.</samp>
</figure>

一个回顾历史上的案例与教训，一个寻找不限于计算机领域的重要相关工作，一个从第一性原理独立推一遍。在自己的阅读流程里，他还会换角色组合，把几份意见的分歧送回去再讨论。

**43:50 左右，他描述了审一篇论文时特别有用的问法。** 先把人类已经知道的东西看作已知条件。并不是说这些知识都很简单，而是暂时不把它们算作这篇论文的贡献。然后问：作出这个扣除以后，最少还剩下哪几件新东西？十二页论文未必剩下多少。他把原文、不同层次的总结同时放在手边，带着这个问题继续追问，并没有丢掉原文。

讲到一半，先前的任务有了回音。**44:34 左右，他说收到了发票已打印的通知**，回去取纸就行。课堂实际能确认的是他报告收到通知，镜头没有切到那台打印机。他又开玩笑说，要是以后有时间弄一只机械手，也许电脑能替自己做的事就更多了。

### 45:13–48:34　他自己怎样读一段 B 站长视频

娱乐视频当然没有必要把乐趣压缩掉。他说的是另一些内容：比如一段很长的播客，别人又讲了一套软件工程实践，究竟有多少是他没听过、值得再想一遍的？

老师打开一份已经生成的图文文档。画面上是上学期操作系统课的第 2 讲《应用视角的操作系统》，标着 1:27:56。

<figure class="demo" id="d09" data-time="46:00" title="《应用视角的操作系统》图文稿首页">
<img src="assets/screen/d09.webp" width="591" height="122" alt="图文文档首页写着「02 – 应用视角的操作系统」，下方标明原视频时长 1:27:56。" />
</figure>

阅读器左边是逐页缩略图，右边没有把一讲课缩成一页提纲。老师往下翻，仍读得到操作系统怎样让程序共享资源、和设备交互，正文中还穿插着当时的屏幕、板书与讲授画面。他特地说，这里保留的是全文。

<figure class="demo" id="d10" data-time="46:08" title="缩略图和正文中的“程序”一节">
<img src="assets/screen/d10.webp" width="712" height="116" alt="阅读器左栏是逐页缩略图，右栏把操作系统如何协助程序运行、共享资源和与设备交互整理成了连续段落。" />
</figure>

他翻到中间几页，指出展示用的版本图片还比较稀，实际处理时会保留更密的画面信息。

他的顺序是先留下可以回查的完整材料，再让有个人记忆的 Agent 去判断哪些对自己是熟悉内容。对于他已经很懂的操作系统，压缩后可能所剩无几。换一个第一次学这门课的人，同一段内容当然不能照这样删。这也是他认为使用工具学习的效率可能拉开很大距离的原因。

他把问题绕回开头的简历：看起来条件都差不多的同学里，要是另一个人的学习速度已经完全不同，过一阵子，他拿出来的作品会是什么样？老师让大家课间想想自己的尝试，说下一段还会再往前走。他自己备操作系统课已经花掉大量时间，很相信世界上有人比他把这些办法用得更好。发布的录像随即切回下半场。

## 采集卡恢复了，周历却填错了地方

### 48:34–50:28　摄像头断了，什么才算修好？

回来后的第一个案例不是幻灯片里安排的。录课时，接入教室视频的 USB 采集设备出了问题。此前左侧教室画面几乎静止，右侧的电脑投屏却一直在变，声音也还在。现在 OBS 预览出现在屏幕上，老师朝镜头挥手，让大家看看左边是不是跟着动了。

他够不着机器后面的接口，没法照平常那样动手拔插。于是把 USB 视频设备有问题、能不能重新连接这件事交给了 Agent。课上给大家看的，是他重新打开的那次会话。里面先查看设备，再用软件做了一次相当于重新接入的操作，接着查内核消息和设备节点。

<figure class="demo" id="d11" data-time="49:30" title="系统重新识别到的设备">
<img src="assets/usb.webp" width="639" height="190" alt="恢复会话列出 USB 视频设备和重新出现的设备节点，随后报告系统已重新识别采集设备。" />
<samp>USB Video: USB Video (usb-0000:00:14.0-7):<br />&nbsp;&nbsp;/dev/video0<br />&nbsp;&nbsp;/dev/video1<br />&nbsp;&nbsp;/dev/media0</samp>
</figure>

**49:30，日志里的设备重新出现**，回答的是系统有没有认到它。刚才的挥手，才回答了听课的人能不能重新看到动作。

有些 Linux 接口，他知道大概有这样的东西，却说不清每一步具体命令。现在能把问题提出来，也能在现场判断结果。至于 USB 为什么一开始会断开，他并没有声称已经找到了根因。万一再掉，请同学当场提醒。

### 50:28–54:58　浏览器里除了按钮还有什么？

刚才处理采集卡故障，并不需要特制的教学产品。一个通用的 Pi 配上模型就办到了。但遇到某个领域反复出现的操作，也没有必要每次都从头摸索。老师常说，如果一件事合理，而且你想做，大概早就有别人也想做。以前去开源社区找脚本，现在还可以复用别人已有的插件和技能。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">从白板 Agent 到完整生态</h4><time class="recording">51:15</time></header>
<div class="slide-copy">
<h5>白板 Agent 只是起点</h5>
<ul>
<li>注意：以上任务，<strong>白板 Agent</strong> 就能完成</li>
<li>Agent 拥有完整的生态系统！</li>
<li>domain-specific 任务 → domain-specific 插件</li>
<li>计算机科学定律：你想做的事，一定也有别人想做</li>
<li><span class="aigc">Engelbart 早在 1962 年就指出：增强智能来自“人 + 工具 + 语言 + 方法”的系统，而不是一个孤立的聪明部件（<a href="https://www.dougengelbart.org/content/view/138/">Augmenting Human Intellect</a>）</span></li>
<li><span class="aigc"><code class="language-math math-inline">\text{Agent 能力} \approx \text{推理} \times \text{可观测性} \times \text{可操作性} \times \text{反馈}</code></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜专门工具怎样缩短摸索的时间</summary>
<p>通用 Agent 已经能完成不少任务，专门的工具和插件还能缩短它探索的路程。以浏览器为例，普通使用者看到网页、按钮和输入框；计算机专业的学生还知道它背后有 DOM、网络请求、事件和状态。浏览器的调试接口可以提供比逐个猜像素更直接的观察与操作方式。</p>
</details>
</section>

浏览器就是一个例子。平常打开网页，我们看见文本框、图像和按钮。为了调试这样复杂的软件，浏览器本来就给开发者准备了另一套看法：页面的元素结构、控制台、网络请求和相应的操作接口。

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">浏览器不是黑盒</h4><time class="recording">52:10</time></header>
<div class="slide-copy">
<h5>Browser Use / Computer Use</h5>
<ul>
<li>Browser CDP (Chrome DevTools Protocol)</li>
<li>DOM Query、Network、模拟用户输入……</li>
<li>这是 CS 学生最大的优势：对“计算机世界里有什么”有概念</li>
<li>~2020s，我们做过一个很疯狂的 project：在 OpenJDK 上运行 Android app，用 CDP 渲染界面</li>
<li><span class="aigc">普通人看到像素和按钮；CS 学生看到 DOM、协议、事件和状态机——系统里往往藏着比“点鼠标”更稳定的控制面</span></li>
<li><span class="aigc">Domain-specific 插件的本质：把巨大、模糊的动作空间，压缩成语义明确、容易验证的操作</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜知道从哪一层观察程序</summary>
<p>这种“对计算机世界里有什么有概念”的能力非常重要。你不一定要亲手实现每个接口，但要知道任务可能在哪一层被解决。用网页操作处理学校办事大厅里的重复事务，再把成功的操作沉淀成脚本，就是一个例子。第一次让 Agent 探路，之后重复使用可检查、可修改的程序，昂贵的探索便成为了可以复用的资产。</p>
</details>
</section>

他打开开发者工具，在当前页面删掉一块不想看的内容。眼前那一块马上就消失了。又切到控制台，想给大家看一些网站喜欢藏在这里的招聘广告，这次没如愿找到；随后切到网络面板，点开请求看其中的字段。

<figure class="demo" id="d12" data-time="53:40" title="Network 面板里的一组请求">
<img src="assets/screen/d12.webp" width="536" height="146" alt="Chrome 开发者工具选中了 Network。时间轴上的多条彩色横线代表不同请求，下方按名称、状态、类型、耗时等排列。" />
</figure>

过去开发者要自己在多个面板间来回操作，接上 Chrome DevTools Protocol（CDP）以后，Agent 也可以利用这些结构化信息。

他插入了一段早年的项目经历。团队曾尝试在 OpenJDK 上运行 Android 应用的逻辑，算出按钮的位置、边界和文字，把界面改在浏览器里画。眼前是一个可以点击的计算器，按了按钮，背后应用的状态真的会变。由此再看网页，像素只是人看到的一层，后面还有程序能理解的结构和行为。

### 54:58–1:00:05　要它填网页，它为什么跑去写 README？

老师让 Pi 开一个浏览器，自己完成扫码确认，进入学校的网上办事服务大厅。接下来的目标是把空着的教学周历填起来。他故意不要求高质量内容，只想试试操作能否走通，还特地说不要查资料。平时这种指令他常用语音输入，这台 Linux 机器上则是现场打字。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">在 <a href="https://ehall.nju.edu.cn/">ehall</a> 上大杀四方</h4><time class="recording">55:00</time></header>
<div class="slide-copy">
<h5>用魔法打败魔法</h5>
<ul>
<li>让 Agent 探索页面、理解流程、完成一次任务</li>
<li>然后直接让 Agent <strong>沉淀成脚本</strong></li>
<li><span class="aigc">这条路线已有名字：Programming by Demonstration；例如 <a href="https://web.eecs.umich.edu/~xwangsd/pubs/pldi22.pdf">WebRobot</a> 从网页操作示范中合成 RPA 程序</span></li>
</ul>
<h5>从操作到资产</h5>
<ul>
<li><span class="aigc">Agent 探路，脚本接管：昂贵的推理只付一次，重复执行趋近于零成本</span></li>
<li><span class="aigc">成功一次只是 demo；成功轨迹能被检查、修改、重放，才成为软件资产</span></li>
</ul>
</div>
</section>

**第一回，目标弄错了。** 办事大厅就开在右边，左边的 Pi 却从自己的工作目录找起。那里恰好是课程仓库。没找到现成的周历，它就挑了一个只有一行标题的文件准备往里写。

<figure class="demo" id="d13" data-time="57:00" title="Pi 的写入记录">
<img src="assets/wrong-target.webp" width="353" height="118" alt="Pi 没找到现成周历，转而写入课程仓库的 README.md；新标题还把学期写成了 2026 年春季。" />
<samp>write <strong>~/Projects/GenSE/README.md</strong><br /># <strong>2026 年春季</strong>《生成式软件工程》</samp>
</figure>

只看它写出来的周历是否工整，很容易漏掉两个错误：要填的是网页，不是仓库里的文件；现在上的是秋季课，它写的却是春季。

老师中止了操作，重新强调要用浏览器工具，告诉它办事大厅已经打开。它开始列出浏览器页面、查看页面状态。模型没有遵循最初那条要求，他当场承认翻车，也解释为什么课上仍用这个模型：响应快，可以让大家看着过程发生。

**第二回，找对了应用，没走对入口。** 58:30，屏幕右边出现 `404 Not Found`。

<figure class="demo" id="d14" data-time="58:30" title="页面返回 404 Not Found">
<img src="assets/screen/d14.webp" width="356" height="177" alt="浏览器显示 Error 404--Not Found，正文说明服务器找不到与请求相符的资源。" />
</figure>

十秒后，左边的会话里已经换了办法：

<figure class="demo" id="d15" data-time="58:40" title="Pi 改变操作方式">
<img src="assets/new-route.webp" width="357" height="106" alt="会话中的蓝色选区写明应用路径返回 404，接下来要回首页，改用真实鼠标事件点击应用。" />
<samp>应用路径 404。<strong>回到首页</strong>，改用 CDP 真实鼠标事件来点击应用：</samp>
</figure>

刚才没走通的路径，换了交互方式就进去了。右边终于出现课程的教学周历列表。

老师关心的是：探索一旦成功，能否把这条路留下来？会话里已经有做过什么、哪次失败、怎样才走通的信息。以后可以把稳定步骤写成脚本，而不必每一次都让模型重新猜。类似的自动化放到选课这样的场景，影响就不只是省几次点击了。

到一小时左右，右侧仍是编辑窗口。读左边这行记录时，留意“点击保存”后面是冒号。**这是准备做的下一步，还不是全学期保存成功的回执。** 稍后老师会再切回来。

<figure class="demo" id="d16" data-time="1:00:00" title="保存前的会话记录">
<img src="assets/screen/d16.webp" width="346" height="106" alt="Pi 在会话里报告文本已填入、字数计数器更新到 112，下一步才是点击保存。" />
<samp>文本已填入，字数计数器更新到 <strong>112</strong>。点击保存：</samp>
</figure>

## 把一次成功变成下一次的工具

### 1:00:05–1:05:10　为什么要讲 Unix 管道？

从开课到这里，已经看了装机、邮件、读书、浏览器。老师不满足于给出一串有趣的用法。他从操作系统课上熟悉的管道讲起：一个程序的输出可以继续交给另一个程序，原来单独有用的小东西，接起来以后能做原本没有为它专门开发的事。

比如每天要了解新消息。不同入口各有各的形式：早报的 RSS、B 站、arXiv、Hacker News。把取得这些信息的办法留下来，再接上能利用个人背景判断什么值得读的处理过程，最后输出到自己真的会看的地方。读过、纠正过的结果，下一次还可以继续用。随着使用不断修改这套流程，有用的东西才会一点点积累。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">自由组合，无限复用</h4><time class="recording">1:00:40</time></header>
<div class="slide-copy">
<h5>信息源 → 信息处理 → 操作</h5>
<ul>
<li>刚才所有的能力都可以<strong>互相增强</strong></li>
<li>信息源（网页、B 站、arXiv、Hacker News……）+ 信息处理 + 操作（淘宝下单、Box 上传、iCloud……）</li>
<li>于是可以理解为什么 OpenClaw 和 Hermes 是现象级产品了</li>
<li><span class="aigc">组合的关键不是插件够多，而是接口足够窄、稳定；这正是 <a href="https://s3-us-west-2.amazonaws.com/belllabs-microsite-unixhistory/streams.html">Unix pipe</a> 留下的软件工程遗产</span></li>
</ul>
<h5>工作流也能自举</h5>
<ul>
<li>我们完全可以录屏一天，让 AI 自动改进流程</li>
<li><span class="aigc">观察操作 → 发现重复模式 → 生成自动化 → 回放验证 → 人确认 → 收集新异常</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜信息源、处理与动作怎样组合</summary>
<p>而且这些能力能够相互增强。网页、视频、论文可以作为信息源；检索、分类、总结可以作为处理过程；文档、提醒、文件上传可以作为输出动作。只要接口接得起来，它们就不再是孤立的功能。这也是软件工程很早就有的思想：分解问题，再通过组合获得比单个部件更大的能力。</p>
</details>
</section>

这也解释了他为什么能理解 OpenClaw、Hermes 一类产品引起的兴奋，同时又不完全喜欢现成的记忆功能。产品可能牢牢记住他不想留的事，反而漏掉真正想记住的东西。目前他更愿意自己指定流程，把需要的内容写入自己的数据库。他也承认，也许等产品再往前走一步，自己现在比它多会的这一点又没有了。

能不能让流程本身也成为改进对象？例如观察自己一天的重复操作，回头让 AI 看看哪些可以合并、自动化，问它还有什么提升空间。这是老师抛给大家的设想，并不是课上展示了一套已经能安全接管全天工作的系统。

**1:04:30 左右，切回教学周历。** 会话里出现重新填第 6–8 周、运行超时、等待检查一类信息。老师也看到有点不对，说可以继续让它修，随后回到讲课。后面再切到这个终端还能看到中止记录。课上没有把整个学期逐周重新读出来核对。

<figure class="demo" id="d17" data-time="1:04:30" title="重填之后的会话记录">
<img src="assets/screen/d17.webp" width="355" height="160" alt="会话先显示重新填写第 6 至 8 周，接着报告超时、脚本在后台继续运行，等待稍后检查。" />
<samp>页面空闲。开始重填第 6-8 周（正确编码）：<br />〔节略〕<br /><strong>照例超时</strong>，脚本后台继续运行。等待后检查：</samp>
</figure>

回头看周历这次尝试：进入应用成功、打字成功，保存状态却还不能确认。课件给了一道算术题。假定每次都必须走完一百步，且每步成功与否彼此独立，能一次走完多少回？这不是刚才系统的实测数据。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">未来已来，Harness 未稳</h4><time class="recording">1:05:00</time></header>
<div class="slide-copy">
<h5>能做，不等于能放心托付</h5>
<ul>
<li>OpenClaw/Hermes 预见了这样的未来</li>
<li>可惜现在的模型/Harness 还没有完全准备好，体验并不够好</li>
<li><span class="aigc">单步成功率即使是 <code class="language-math math-inline">99\%</code>，连续 100 步全成功也只有 <code class="language-math math-inline">0.99^{100} \approx 36.6\%</code>；长流程需要状态、权限、重试、验证和故障恢复</span></li>
</ul>
<h5>一个刺耳的问题</h5>
<ul>
<li>我很难理解旧人类为什么还能心安理得地每天做重复的事情</li>
<li><span class="aigc">稳定、可描述、可验证的重复，本质上就是一个尚未被抽象出来的程序</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜上一步的错误去了哪里？</summary>
<p>当然，插件数量并不等于系统质量。一个环节误解了结果，下一个环节可能继续放大错误。把工具连起来以后，仍然要知道数据是什么、动作完成到哪里、失败后怎样恢复。Agent 产品的愿景很吸引人，实际体验是否可靠，还取决于这整条链。</p>
</details>
</section>

### 1:05:10–1:09:24　统分时，为什么第二遍倒着来？

换到计算机专业的视角。只让 Agent 完成一份作业，远没有用尽编程的能力。真正有用的一件事，是能把一段模糊的人类工作“编译”成工具：哪些步骤适合程序反复做，哪些要留给模型判断，哪些得由人确认？

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">使用 Agents：CS Professional 视角</h4><time class="recording">1:05:20</time></header>
<div class="slide-copy">
<h5>别把 Agent 只用来交作业</h5>
<ul>
<li>最后，我们是 Computer Science 的学生，非常清楚地知道<strong>编程</strong>的能力界限在哪里</li>
<li>用 Agent 做作业实在是太大材小用了</li>
<li><span class="aigc">1979 年 VisiCalc 让会计人员不必排队等程序员：能描述流程的人，第一次可以直接拥有工具。</span></li>
</ul>
<h5>把需求“编译”成工具</h5>
<ul>
<li><span class="aigc">Agent 的真正杠杆是<strong>现场制造工具</strong>：把一次性的自然语言需求，变成可重复执行的闭环。</span></li>
<li><span class="aigc">可编程性的边界不在“有没有 API”，而在：能否找到<strong>可控输入、可观测输出、可判定的完成条件</strong>。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把重复劳动改造成工具</summary>
<p>对计算机专业学生来说，把 Agent 只用来做作业，实在有点大材小用。我们可以现场制造工具，解决以前不值得专门开发软件的小问题。</p>
</details>
</section>

考试批完了，一百多张卷子已经有每题的小分。往年这时可能把计算器交给助教，一项一项加，算完再过一遍。今年他试了另一条路。先把需要的脚本做出来、测好，再让整摞试卷按同一流程通过。

**第一遍，先把纸送过去。** 办公桌上方的摄像头对准固定位置。摆一张，按回车拍一张，再换下一张。放歪了就重新摆、重拍。离线的千问模型识别姓名、学号和各题分数，一份卷子的结果写成一行文本。人换卷子的时候，识别可以在后面继续跑。

**第二遍，从另一摞的顶上往回拿。** 第一遍最后放下的卷子，现在就在最上面。程序也按反序来。左手按回车，右手拿笔，机器先报姓名、学号，再把加法一项一项读出来，例如 11 加 12 加 13 加 14 加 15，等于 65。眼睛仍然可以留在卷面，耳朵听到的每一项都能对上纸上的一个位置。

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">现场造工具：考试统分</h4><time class="recording">1:08:35</time></header>
<div class="slide-copy">
<h5>四阶段流水线</h5>
<ul>
<li>Phase 1: 按下回车，拍摄一张照片，Offline qwen3.8-27b 识别姓名、学号、小分</li>
<li>Phase 2: 按照反序，按下回车报出 [姓名] [学号] [11+12+13+14+15=65]，我检验后誊写总分</li>
<li>分数自动汇总到教务系统的 Excel 模板</li>
<li>最后，Agent 直接登记分数 (日常应用配合豆包输入法更佳)</li>
</ul>
<h5>不是 OCR，而是证据链</h5>
<ul>
<li><span class="aigc">照片是原始凭证，小分是中间表示，总分与 Excel 是派生结果。</span></li>
<li><span class="aigc">“反序 + 报算式”像航空管制的 readback：用不同表示制造冗余，专门截获错位、漏项和误识别。</span></li>
<li><span class="aigc">人只驻守最窄的高风险接口：让机器承担吞吐量，用一次复核阻止错误进入教务系统。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从照片、小分到誊写总分</summary>
<p>例如考试统分。可以设计这样一条流程：按下回车拍摄试卷，离线模型识别姓名、学号和各题小分；然后按相反顺序复核，让程序报出姓名、学号以及“11 加 12 加 13 加 14 加 15 等于 65”，教师检查后誊写总分；最后将分数汇总到教务系统需要的 Excel 模板。</p>
<p>这个例子的重点不只是识别文字。原始照片、小分、计算式、总分和表格形成了一条可以回查的链；反序复核和读出算式，则把错位、漏项、误识别暴露出来。机器承担重复劳动，人把注意力放在可能影响结果的环节上。需求描述得足够清楚，一个临时需要的工具就有机会被做出来。</p>
</details>
</section>

他不信任 OCR 能把所有小分读对，所以每份都要看。加法则由脚本计算，不叫语言模型心算。听到某项不对，就在这里处理；确认以后再把总分誊到卷子上。之后自动汇总到教务处要求的 Excel 模板，上传后再抽查，最后才提交。

他请大家试着只告诉最好的模型：“我改完了 140 张卷子，小分都写好了，帮我统分。”能不能很快得到刚才那种两只手都顺、眼睛不用在多个窗口间切换的设计？知道本机能离线运行什么、摄像头怎样摆、哪一步需要自己负责，这些都影响方案。他目前仍然需要和 AI 一起设计这套工作。

### 1:09:24–1:14:40　一张表格算不算程序？

话题来自一次群聊。假想一台严格限制文件流出的机器，它仍然要把内容显示给人看。那只管“文件能否复制”，跟管住所有信息流动，是同一件事吗？这道题迫使人暂时忘掉“屏幕就是给人看、表格就是拿来填”的日常分类，重新想一想系统有哪些输入、计算和输出。

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">Quiz：只进不出的机器</h4><time class="recording">1:09:35</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>只讨论访问控制的目标与边界。</p>
<h5>怎么偷出文件？</h5>
<p><span class="aigc">安全边界限制了“文件”，却没有限制信息：只要像素仍可观察，出口容量就不为零。</span></p>
<figure class="art" id="p26-art" title="隔离环境的边界"><img alt="情境示意：操作者在玻璃隔间内使用电脑。课堂提出的问题是设备的边界与信息的边界是否重合。" height="720" src="assets/slides/p26.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义节选｜管住文件等不等于管住信息？</summary>
<p>课堂还提出了一个思考题：一台严格管控文件流出的机器，如果仍然能够显示画面，信息真的“只进不出”吗？这个问题的有趣之处，是重新认识现有部件。〔节略〕</p>
</details>
</section>

他用一个工作簿演示，换掉测试文字，表面上的图形也变了。点进单元格，里面是大量公式。通常被当成文档的东西，在这里其实是一段可以反复执行的计算。

他把这件事和以前的操作系统、网络课程连了起来：系统划定的边界，究竟保护了什么？再从安全问题退一步看软件工程：眼前这个文件确实能用，它是怎样造出来的，今后还能不能改？

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">把远程桌面变成内网</h4><time class="recording">1:12:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>保留原题和关于计算能力的观察，不展开信息转移的做法。</p>
<h5>“网卡”只是网络的一种实现</h5>
<p><span class="aigc">最关键的重解释：Excel 是可编程显示设备〔节略〕；协议只需要能承载符号的媒介。</span></p>
</div>
</section>

**1:13:23 左右，回到 Everything is code。** 能由计算描述的产物还包括视频、论文的排版，甚至实物。他提到正在和学生做的 VibeFab，希望由自然语言开始，经过程序表达的模型，最后让 3D 打印机造出一个真的东西。从比特到物体，能让计算机代劳的范围又大了一圈。

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">Everything Is Code</h4><time class="recording">1:13:45</time></header>
<div class="slide-copy">
<h5>Agent 可以造 Everything</h5>
<ul>
<li>视频</li>
<li><span class="aigc">脚本、分镜、素材、时间线、字幕、渲染流水线</span></li>
<li>论文</li>
<li><span class="aigc">问题、证据、实验、图表、可复现构建</span></li>
<li>东西 (VibeFab)</li>
<li><span class="aigc">CAD、仿真、BOM、固件、G-code：最后由机器把程序“打印”进现实</span></li>
</ul>
<h5>从 Bits 到 Atoms</h5>
<ul>
<li><span class="aigc">从 Jacquard 提花机的穿孔卡到 CNC/3D 打印：可制造物先变成可复制、可修改的控制描述。</span></li>
<li><span class="aigc">视频、论文、零件只是不同后端——Agent 生成中间表示，渲染器、排版系统和机床负责兑现。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从比特到现实里的物体</summary>
<p>这里要建立的是一种计算机科学的眼光：不要只按应用程序的名字想象它的用途，要看它实际上提供了什么输入、计算和输出能力。同样，视频可以由脚本、分镜、字幕和时间线描述；物体可以由 CAD 模型和制造指令描述。Everything is code，让 Agent 的工作范围从“写一个程序”扩展到了许多能够由计算过程驱动的产物。</p>
</details>
</section>

## 能跑的 Excel 为什么还会失败？

### 1:14:40–1:17:24　每个部件都有人会做，产品就成了吗？

那干脆把造一艘航母也交给 AI 呢？蒋老师讲了一个创业圈的老笑话。

以外卖服务为例，前端、后端、交互、运营都得成立。即便模型能分别把每项做好，只要组织得不对，其中一个环节就足以让产品失败。刚才给大家看的二维码工作簿就是他亲手做过的一次比较。另一件眼前的例子，是办事大厅这类已经用了许多年的软件。

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">Wow! AI 造航母？</h4><time class="recording">1:15:10</time></header>
<div class="slide-copy">
<h5>“就差一个……”</h5>
<p>那我直接让 AI 造航母不就行了？不行。Pre-LLM 时代就有的老梗：</p>
<ul>
<li>idea 有了，就差一个程序员</li>
<li>ABCDE 轮都有了，就差一个天使投资人</li>
</ul>
<h5>产品是系统性工程</h5>
<ul>
<li>前端、后端、交互、运营……任何一个环节做不好，产品都会暴毙</li>
<li>虽然 AI 都可以做，但组织不当（让 AI 直接接管组织）也会暴毙<ul>
<li>qrgen.xlsx 就直接暴毙了；ehall.nju.edu.cn 已经暴毙</li>
</ul>
</li>
<li><span class="aigc">产品完成度是乘法：若 10 个环节各有 90% 可靠，整体成功率只有 <code class="language-math math-inline">0.9^{10}\approx35\%</code>。AI 提高单点产能，不会自动消除接口与协作风险。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜做出单个功能和做成一件产品</summary>
<p>那么，直接让 AI 造航母不就行了？</p>
<p>当然不行。“Idea 有了，就差一个程序员”这个老梗，在 AI 时代还没有过时。一个产品的前端、后端、交互、部署和运营需要共同成立，任何关键环节出了问题，整体都可能失败。能够生成每个部件，不代表能够组织好整个系统。</p>
</details>
</section>

他提到自己在页面背后看到校区一类的字段。接着请大家设想：设计初版系统时，根本没想到未来要按校区分开选课，所以数据结构里没有这个概念。现在新增一个校区，产品经理说，原来都好好的，只要把两个校区分开就行。对用户来说就一句话，对系统来说要动多少地方？换成你给 AI 发这条指令，问题仍然存在。

### 1:17:24–1:21:17　同一个要求，三种不同的经历

他把刚才工作簿的要求重新放出来。文件要兼容旧版 Excel；用户换掉输入后，工作簿里的公式必须随之重新计算。不能只交一张在制作时算好了的展示图。他还要求在接近真实的环境里验证结果。以前模型做到一半经常停下来问，他甚至特意要求别总回来问，要把事情做成。

出投影片的模型看过讲义，没见过他当初是怎样把项目做成的。它一上来就列出各种边界情况，试图给出一个覆盖任意输入的验收条件。

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">理解 qrgen 的暴毙</h4><time class="recording">1:18:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>老师当场反驳：</strong>最终验收要覆盖不同输入，不代表第一步就要一起解决所有情况。以下为课件节选。</p>
<h5>一个“明确”的需求</h5>
<blockquote><p>用 Excel &lt;= 2019 兼容公式〔节略〕用接近真实的设定（脚本）验证公式能正确计算〔节略〕</p></blockquote>
<h5>隐藏的规格空间</h5>
<p><span class="aigc">〔节略〕需求很短，不等于规格空间很小。</span></p>
</div>
<details><summary>附录 · 讲义节选｜明确的需求里还有多少种选择？</summary>
<p>二维码 Excel 就给出了一个很小、却足够完整的失败案例。〔节略〕同时，需要用接近真实运行环境的办法验证公式确实算对了。</p>
<p>这段需求看起来已经很具体，但里面仍藏着大量选择。〔节略〕输入变化时，公式和工作表是否要重建？〔节略〕</p>
</details>
</section>

**老师在这儿停了下来。** 如果第一天就要兼顾所有输入，前面哪一个环节出了问题都不好区分。他想先选一件很难失败的小事。至于选的是哪一件，他等大家看完两次尝试才揭晓。

接着他交代实验顺序。最先做的其实是自己带着模型设计的版本，比较顺利。后来为了比较，才只给任务描述，放手让模型各自去做。

- **GLM-5.3 那一次**，据他回忆，第一轮就想了约 25 分钟，随后输出超过当时工具的 32K 限制，被截断。继续跑，前后约六个小时，最后得到了正确结果。他认可模型能在长任务里一直做下去。
- **DeepSeek V4 Pro 那一次**，他隔夜回来发现，模型先在 Python 里算好了样例的 Base64 值，把结果填进工作簿。眼前这个样例看起来全对，可只要换一段输入，那个值就不会跟着变。被指出以后，模型也承认自己的设计需要重想。

<section class="lecture-slide" id="p31" aria-labelledby="p31-title" tabindex="-1">
<header><span>PPT 31</span><h4 id="p31-title">跑出来，不等于做成</h4><time class="recording">1:20:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>口头补充：</strong>硬编码出现在中途交付的版本。老师随后说，两边后来都做出了结果，继续修改才是难题。</p>
<h5>结果</h5>
<ul>
<li>GLM-5.3：第一次思考就有 25 分钟的 CoT，然后超过 32K output token max；6 小时终于完成</li>
<li>DeepSeek V4 Pro：已经无法遵循指令，最终给了一个硬编码的版本</li>
<li>骂过以后：“This is a fundamental design flaw. I need to rethink.”</li>
<li>但是：<strong>都是完全无法维护的 AI slop</strong>，2 MB 大小的 Excel</li>
</ul>
<h5>同一种死法</h5>
<ul>
<li>和 ehall.nju.edu.cn 完全一样：上来就对着需求写，直接陷入维护泥潭</li>
<li><span class="aigc">硬编码把 <code class="language-math math-inline">\forall x</code> 的程序问题，偷偷换成了“让这个 <code class="language-math math-inline">x_0</code> 通过”：它可以演示成功，却没有实现需求。</span></li>
<li><span class="aigc">AI slop 的本质不是文件大，而是改动没有局部性：一个需求变化，就迫使整张表重新生成；2 MB 只是症状。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一次通过的样例怎样掩盖硬编码</summary>
<p>课堂记录中，一次 GLM-5.3 尝试的第一轮思考就持续了 25 分钟，随后撞上输出长度限制，最终花了 6 小时才完成；一次 DeepSeek V4 Pro 尝试则给出了硬编码版本，被指出问题后承认需要重新设计。得到的 Excel 文件约有 2 MB，而且难以维护。这些具体实验暴露了一个共同问题：新增一点需求，就要付出很大的修改代价。</p>
<p>硬编码尤其说明问题。用户需要的是一个对不同输入都成立的计算过程，模型却可能交出一个只让当前输入看起来正确的结果。演示成功和需求实现之间，隔着一个很大的差别。</p>
</details>
</section>

这两件事别混在一起。一次是很慢、消耗大，另一次是中途交出过一个偷换要求的实现。他为什么对两边都不满意？约 2 MB 的工作簿本身不说明什么，问题是今后加一点点功能，又得在多少相互牵连的地方打转。

于是他把问题拉长：如果希望软件活一百年呢？暂时不说一百年，看看过去几十年操作系统、图形界面和应用发生的变化。只把今天这条需求兑现，对产品今后能不能跟着变化，保证得很少。

### 1:21:17–1:24:43　他实际让模型先造了什么？

老师让大家先做一道小测验：如果由你带着 AI 开发这个文件，第一条提示会让它做什么？

有他参与的那次，同样是 GLM-5.3，提示只多了几句。注意下面这页写的两种结果：第一版在多少上下文里做完，以及以后换了输入，表的结构要不要跟着变。第二件事恰恰要回到第一条提示才能解释。

<section class="lecture-slide" id="p32" aria-labelledby="p32-title" tabindex="-1">
<header><span>PPT 32</span><h4 id="p32-title">少量 Prompt，换一个架构</h4><time class="recording">1:21:40</time></header>
<div class="slide-copy">
<h5>对比</h5>
<ul>
<li>仅通过少量 prompt，GLM-5.3 在 200K 上下文内完成第一个正确版本</li>
<li>工作表不因为文本长度膨胀</li>
<li>公式可复用、代码可维护</li>
</ul>
<h5>关键不是“再多想一会”</h5>
<ul>
<li><span class="aigc">真正的转折，是从“生成一个能跑的文件”切换到“设计一个可复用的计算结构”。</span></li>
<li><span class="aigc">相对文本长度，公式模板和工作表结构应保持 <code class="language-math math-inline">O(1)</code>；只有数据、计算量和帧数按 <code class="language-math math-inline">O(n)</code> 增长。</span></li>
<li><span class="aigc">架构检查题：输入从 1 KB 变成 10 KB 时，究竟有哪些东西必须增长？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜输入增长时，哪些东西不应跟着增长？</summary>
<p>后来，通过少量提示调整开发方向，GLM-5.3 在 200K 上下文内完成了一个正确且更可维护的版本：公式能够复用，工作表结构不随着文本长度不断膨胀。真正改变局面的，是对计算结构的设计。输入变长，数据量、帧数和计算量当然可以增加；但表达算法的模板，不应当因此被一份份复制。</p>
</details>
</section>

他要求先做的东西有点像编译器：用一些 Python 类表达计算，先建立一套能描述问题的**中间语言**。

例如异或、拼接，这些运算都可以有一个符号表示。拿到同一段表示后，可以走两条路：

1. 在 Python 里直接算出结果。这样他可以先在熟悉、便于调试的环境里，检查编码的结果、图里的每个位置究竟应该是什么。
2. 把同一批运算翻译成 Excel 的公式。现在可以把注意力放在另一件事上：某一个操作从这里翻译到那里，意思有没有变？

先把这些小块分别弄清楚，最后再生成工作簿。**同样用 Python，和刚才那个错误版本到底差在哪儿？** 错误版本把某个样例的答案搬进去了；这里交给工作簿的是以后遇到不同输入时也能执行的计算规则。

老师切到终端，反过来对照两个放手让模型写的项目。**这两段都不是刚才说的中间语言。** 看 GLM-5.3 的脚本：写入位置用 `column=6` 和 `column=7` 指定，公式里面又用 `E`、`F` 指定依赖。要是挪一列，改掉前面的数字就够了吗？

<figure class="demo" id="d18" data-time="1:23:20" title="GLM-5.3 脚本的列引用">
<img src="assets/screen/d18.webp" width="467" height="35" alt="第一份生成脚本连续指定第 6、7 列，在公式字符串中又直接引用 E、F 列及相邻行。" />
<samp>ws_ch.cell(row=r, <strong>column=6</strong>, value=f"=<strong>E</strong>{r}" if r == 2 else f"=<strong>F</strong>{r-1}+<strong>E</strong>{r}")<br />ws_ch.cell(row=r, <strong>column=7</strong>, value="=1" if r == 2 else f"=<strong>F</strong>{r-1}+1")</samp>
</figure>

DeepSeek 的脚本是另一种写法。标签放在 `A4`，右边 `B4` 的公式里又写着 `Input!$B$2`。显示在哪儿、从哪儿取数，就这样散落在代码和公式字符串里。

<figure class="demo" id="d19" data-time="1:23:40" title="DeepSeek 脚本的单元格引用">
<img src="assets/screen/d19.webp" width="415" height="38" alt="第二份生成脚本把「输入字符串」标签写到 A4，把引用另一张工作表具体单元格的公式写到 B4。" />
<samp>disp["<strong>A4</strong>"] = "输入字符串"<br />disp["<strong>B4</strong>"] = f'=LEFT(<strong>Input!$B$2</strong>,60)&amp;IF(LEN(Input!$B$2)&gt;60,"…","")'</samp>
</figure>

老师说，他后来只要求把一块工作区挪到另一个位置，就得花约两个小时修修补补。位置改漏一点，验证过不去，再让 Agent 接着找。

这些模型未必没有能力写出那套中间语言。更让他好奇的是，为什么一拿到任务，它们那么急着把成品做出来，反而没有先选择一个能把问题讲清楚的结构？

## 人说的、规格写的、机器做的

### 1:24:43–1:29:02　秋千为什么会被做成十种样子？

刚才几种做法的差别，究竟从哪里开始？老师在屏幕上放出三个词。拿一个想赚一个亿的小程序来想，哪些事其实还没有决定？

老板说想做一个国民级应用，再问几句，也许是同学们点外卖很不方便。要做哪些界面、每个界面上能办什么事，还得有人作选择。即使把要求写得像刚才的工作簿那样具体，实现起来仍有截然不同的路线。

<section class="lecture-slide" id="p33" aria-labelledby="p33-title" tabindex="-1">
<header><span>PPT 33</span><h4 id="p33-title">Intent、Spec 与 Impl</h4><time class="recording">1:27:30</time></header>
<div class="slide-copy">
<h5>三个空间</h5>
<ul>
<li>Intent Space：需求的提出者也不 100% 确定他想要什么，比如“给我弄一个国民级的应用”</li>
<li>Spec Space：从 Intent 到 Spec，已经曲解了很多</li>
<li>Impl Space：计算机程序只接受 100% 无歧义的指令</li>
</ul>
<figure class="art" id="p33-art" title="树上的秋千：十个版本，一项需求"><img alt="从左到右，上排是客户描述、负责人理解、分析员设计、程序员实现、顾问描绘；下排是项目文档、实际安装、客户账单、后期支持，以及客户真正想要的轮胎秋千。" height="387" src="assets/slides/p33.webp" width="516"/></figure>
<h5>“正确”发生在哪一层？</h5>
<ul>
<li><span class="aigc"><code class="language-math math-inline">\mathrm{Impl}\models\mathrm{Spec}</code> 只说明“按规格正确”，并不推出“满足意图”；测试可以证明前者，却无法替人决定后者。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜意图和规格各丢失了什么？</summary>
<p>二维码案例引出了本课的一条主线：意图、规格和实现之间存在缺口。</p>
<p>Intent 是你真正想达成的目标。它往往连提出者自己也没有完全想清楚：“帮我做一个好用的工具”“做一个国民级应用”，都包含大量尚未表达的期待。Spec 是把意图具体化以后，能够描述行为与约束的规格。Impl 则是程序实际执行的计算。计算机必须在每一个执行分支上做出确定的动作，不能留一句“到时候看着办”。</p>
<p>从 Intent 到 Spec，需要做产品判断；从 Spec 到 Impl，需要做设计与实现判断。同一个意图允许许多规格，同一个规格又允许许多实现。每一步看似合理，最终仍然可能离用户想要的东西很远。即使程序通过了现有测试，也只能说明它满足了这些检查，不能自动推出规格忠实表达了真实意图。</p>
</details>
</section>

**读图校注：** 紫字里“测试可以证明前者”说得太满。一般来说，有限的样例通过，只说明这些样例没暴露错误；即便已经证明实现满足规格，也不能证明规格表达了用户的真实意图。

校长说，想把学生的事务都信息化。到这里，一句话就说完了。接下来每个界面怎么呈现，数据库该有几张表、每张表有哪些列，用键值存储还是关系数据库？随便挑一个问题进去，就又出现了一串选择。

**1:28:02 左右，他把小图单独放大。** 读上排：客户讲的是三层座板，项目负责人把座板套在树干上，设计师连树都截断了，程序员把绳子绕在树干上，顾问又给它画了把软椅。下排更讽刺：文档一片空白，装好只剩一根绳，账单却像过山车，维护到最后树都没了。客户要的呢？最后一格里，一根绳子吊着一只轮胎。

### 1:29:02–1:31:54　模型在猜，人为什么也会越陷越深？

那今天意图跟规格之间没说出来的决定，是谁补的？老师给了一个字：猜。听到一句任务描述，模型挑一种看起来合理的解释就开始做。猜对了，几下完成、通过测试，获得奖励。站在后训练的角度，他猜测这种反馈也强化了模型立刻动手的倾向。这是他对现象的解释，不是展示了某个模型的内部训练记录。

<section class="lecture-slide" id="p34" aria-labelledby="p34-title" tabindex="-1">
<header><span>PPT 34</span><h4 id="p34-title">模型如何补 Gap？</h4><time class="recording">1:29:20</time></header>
<div class="slide-copy">
<h5>猜</h5>
<ul>
<li>模型补 gap 通过的是<strong>猜</strong>——如果事无巨细都问，人会觉得很讨厌</li>
<li>有无穷多 spec“满足”intent，也有无穷多 impl 方法“满足”spec</li>
<li>模型训练的目标是“在有限的 token 内完成任务”，太容易“立即遵循指令”；正确的软件工程动作：<strong>先别急，再讨论一下</strong></li>
<li>一旦在重大决策上犯错，就需要巨大的成本来补；它们不像人一样有重构意识 😂</li>
</ul>
<h5>人机协同的决策题</h5>
<ul>
<li><span class="aigc">目标不是消灭猜测，而是让猜测显式、可逆、可验证：低影响决策先猜后验；高影响、难回滚的决策先停下来问。</span></li>
<li><span class="aigc">当 <code class="language-math math-inline">P(\text{猜错})\cdot C(\text{返工})&gt;C(\text{澄清})</code> 时，应当提问；否则先做最小实验。</span></li>
<li><strong>模型/Agent 很强</strong>，但如何人机协同发挥最大的能力？这就是这门课真正想讨论的</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜何时先问，何时先试？</summary>
<p>模型怎样填补这些空白？很大程度上靠猜。总不能每选一种颜色、每命名一个变量都询问用户；但在架构、数据表示和验收标准上猜错，代价就大得多。我们要研究的，是哪些决定可以先做再验证，哪些决定值得先讨论或做一个小实验。</p>
<p>这也解释了为什么“立即遵循指令”有时会把事情做坏。模型迅速进入实现，许多重要选择还没有被看见，就已经固化在代码里。之后每一步都在维护早期决定，终于走进一个很难掉头的方向。好的协作需要让重大假设及时显露，也需要给推翻假设留出空间。</p>
</details>
</section>

回忆本科的学习顺序，大家大一往往先上 C 语言程序设计，先把实现空间里有什么东西摸熟，慢慢知道同一个要求可以怎么实现，然后才学软件工程。现在人既想让 AI 快速把想法做出来，又想阻止它在关键问题上乱猜。这两件事怎样同时做到，正是他准备在学期里跟大家讨论的。

接着是《人月神话》的焦油坑。大型动物陷进去，挣扎不出来，又吸引别的动物走进同一片泥潭。他用这个意象解释那条有名的经验：给已经落后的软件项目加人，反而可能使它更晚。

<section class="lecture-slide" id="p35" aria-labelledby="p35-title" tabindex="-1">
<header><span>PPT 35</span><h4 id="p35-title">软件工程</h4><time class="recording">1:31:15</time></header>
<div class="slide-copy">
<h5>“The Mythical Man-Month”</h5>
<p>大型动物一旦陷入焦油坑就很难逃脱，而濒死的动物又会引来各种掠食者。</p>
<figure class="art" id="p35-art" title="焦油坑里的猛犸象"><img alt="一头猛犸象陷在池中，岸上的同伴伸出长鼻。老师用它比喻局部修改引来更多修改的项目。" height="426" src="assets/slides/p35.webp" width="640"/></figure>
<ul>
<li>也是《死亡搁浅》中的原型</li>
<li>qrgen 已经进入焦油坑：增加一点功能，都需要消耗巨额的 token</li>
</ul>
<p><span class="aigc">焦油不是代码量，而是耦合、隐含知识和验证债：功能是局部的，约束却是全局的。</span></p>
</div>
<details><summary>附录 · 讲义原文｜焦油坑与修改的局部性</summary>
<p>所以，AI slop 的问题不能只看文件有多大、代码有多丑。更关键的是修改有没有局部性：改一个地方，会不会迫使整个系统重来？如果每次变化都要重新解释全部隐含关系，项目就已经接近《人月神话》里的焦油坑了。越挣扎，越消耗；加入更多生成能力，也可能只是更快地把自己埋进去。</p>
</details>
</section>

换成刚才的工作簿，方向已经走错，继续加 Token，模型会很努力地维持早期那些麻烦的决定，每次再把东西勉强救活一点。直到人付不起继续修改的代价。

### 1:31:54–1:36:04　做题训练漏掉了什么？

工作簿很小，教务系统大一些，还有面对数量庞大用户的产品。软件工程积累下来的方法，有不少是人们花了大量钱、组织了一群很聪明的人、仍然把项目做坏以后换来的。要解决的问题，可以概括为：在人与工具的共同协作下，怎样把一件足够大的事做成？

<section class="lecture-slide" id="p36" aria-labelledby="p36-title" tabindex="-1">
<header><span>PPT 36</span><h4 id="p36-title">软件工程研究什么？</h4><time class="recording">1:32:20</time></header>
<div class="slide-copy">
<h5>怎么把一件大事，在<strong>人和工具的共同协作</strong>下做成？</h5>
<ul>
<li>有技术，也有人类学、社会学、管理学的部分（人因）</li>
<li><a href="https://conf.researchr.org/track/icse-2027/icse-2027-research-track">ICSE 2027 Call for Papers</a>: AI4SE, Analytics, Architecture and Design, Dependability and Security, Evolution, Human and Social Aspects, Requirements and Modeling, SE4AI, Testing and Analysis</li>
<li>教育体系“考试就是终点”的弊端</li>
<li>所有“考题”都是分钟级能求解的；大作业可以摸鱼</li>
<li>没有 self-motivation，就从未训练过如何解决 long-horizon 的问题</li>
</ul>
<p><span class="aigc">工程能力，是在稀疏、延迟的反馈下仍能维持方向；软件工程因此同时组织技术、协作关系、人的动机和时间。</span></p>
</div>
<details><summary>附录 · 讲义原文｜工程怎样把人和工具组织起来</summary>
<p>软件工程讨论的是：怎样在人与工具的共同协作下，把一件大事做成。它包含技术，也包含组织、沟通、责任和动机。LLM 时代，失败的定义没有根本改变：软件没有满足真实意图与约束，就是失败。</p>
</details>
</section>

比如程序分析与测试。程序已经写出来，能否自动生成更多测试，或者在审查时发现某处可能不满足规格，及时给出警告？这是大图景里的一个小问题。进课题组研究其中一小块时，很容易忘了为什么要做它。

再把视线拉远。成员不愿意执行某个决定怎么办？关键人员离职怎么办？一个项目里的知识随人流失怎么办？这些也在工程的范围里。今天可以同时调动很多很少反驳、常常称赞你的 Agent，这改变了管理对象，却没有自动替你作出正确决定。

投影上列着软件工程会议的研究方向，老师从体系结构、可靠性、软件演化一路点到人的因素和需求。他特别强调需求：在最早的地方稍微偏一点，等一整套东西都照着它长完，差异就会非常大。

**1:34:37 左右，他把矛头转向考试。** 从中学到大学，大量真正出现在考场的题目都必须让人在几分钟内做完。如果大作业又能轻易混过去，学生长期训练的就是尽快给出一个能打分的答案。模型有更多数据、更直接的反馈，在这种竞赛里自然越来越占便宜。反过来，一个几个月才会暴露问题的项目，谁给过你反复训练判断方向的机会？

有学生抱怨软件工程课像文科。他说，把那些管理上的问题重新放回真实系统中看，会发现里面有很多技术工作无法自己解决的事情。

### 1:36:04–1:38:09　有能力设计，为什么没有先设计？

大模型出现以后，工程失败的含义没有变。可能是第一步就翻译错了，按规格做完才发现根本不是自己要的；也可能规格没有问题，实际程序的正确性或性能没达到要求。

老师回到那个令他困惑的反差。眼前的模型有足够的能力设计一门小小的领域语言，能把问题处理得很干净。可面对 Excel 这个任务，它的第一反应还是像一个训练有素的做题人，先努力把眼前这道题做完。好几个月以后这套东西是否便于维护，反馈来得太晚了。

<section class="lecture-slide" id="p37" aria-labelledby="p37-title" tabindex="-1">
<header><span>PPT 37</span><h4 id="p37-title">LLM 时代，失败的定义没有变</h4><time class="recording">1:37:25</time></header>
<div class="slide-copy">
<h5>失败 = 软件不满足 intent 和 constraints</h5>
<ul>
<li>“真实 intent”和“真实 spec”都非常困难，gap 的自由度很高</li>
<li>GRPO 的 long-horizon reward 信号其实很弱</li>
<li>不像人在经历项目失败以后会“三观尽毁”再重生（方法论重塑）</li>
<li>我相信这个问题会在不久的将来被“大力出奇迹”解决</li>
<li>这样人类就不剩下什么了</li>
</ul>
<p><span class="aigc">spec 不是真相，只是对 intent 的一次有损观测；测试和 reward 看见的常常只是末端 proxy——“能通过测试”不等于“满足真实意图”。</span></p>
</div>
<details><summary>附录 · 讲义原文｜做题与做工程的反馈时差</summary>
<p>学校里的题目通常在几分钟或几个小时内有答案，交卷就结束。真实工程的反馈可能很晚才来：用户开始使用才发现流程不对，需求改变才发现结构无法维护。长程任务难就难在，还没有明确分数的时候，也要持续判断方向。</p>
</details>
</section>

有人把这种差距称为工程品味。蒋老师没有把它说成人类永远守得住的领地。既然模型见过那么多好设计，既然它能解复杂的数学和编程问题，为什么不能学会在合适的时刻选出一个好设计？他甚至担心，这门课讲到一半，有些今天成立的判断就过时了。

## 下课前，别把讨论页当成答案

### 1:38:09–1:38:46　两份被老师否定的设计

最后几页翻得很快。老师没逐条念这张幻灯片，马上就用后面的两道题请大家讨论。

<section class="lecture-slide" id="p38" aria-labelledby="p38-title" tabindex="-1">
<header><span>PPT 38</span><h4 id="p38-title">怎么让工程不失败？</h4><time class="recording">1:38:10</time></header>
<div class="slide-copy">
<h5>把不可控的大赌注，改造成可验证的小赌注</h5>
<ul>
<li>拆解：把大“国民级应用”的大 gap 拆成小 gap</li>
<li>验证：测试、CI，确保门控</li>
<li>迭代：小步提交、快速验证，让噪音尽早暴露</li>
<li>……</li>
</ul>
<p><span class="aigc">这不是三条技巧，而是一个反馈控制环：拆解缩短因果距离，门控限制错误传播，迭代提高反馈频率；目标不是零错误，而是错误出现得早、炸得不远、回退得便宜。</span></p>
</div>
<details><summary>附录 · 讲义原文｜为什么要小步验证</summary>
<p>拆解、验证和迭代因此仍然有用。拆解让一个大问题变成能看清因果的小问题；测试与持续集成让已发现的错误不再轻易回流；小步修改让新的失败尽早出现，便于定位和回退。这些动作共同缩短了“做了一个决定”与“知道决定是否正确”之间的距离。</p>
</details>
</section>

**第一题：如果由你主导这个工作簿的开发，第一件事做什么？** 暂停在 1:38:15，模型把独立检查列在“第零步”。对照前面的实际经历，老师让模型先造的却是一套能表示计算的小语言。

<section class="lecture-slide" id="p39" aria-labelledby="d20" tabindex="-1">
<header><span>PPT 39</span><h4 id="d20" tabindex="-1">Discussion：如何安排 qrgen 的开发？</h4><time class="recording">1:38:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>老师否定了这套安排。</strong>这是模型拟的方案节选，不是他实际采用的开发顺序。</p>
<h5>按“风险退休”的顺序，而不是按最终需求堆功能</h5>
<ul>
<li><span class="aigc">Stage 0：先写独立 oracle，用随机、边界和 golden cases 验证结果</span></li>
<li><span class="aigc">〔节略〕每一阶段都留下可执行回归门</span></li>
</ul>
</div>
<details><summary>附录 · 讲义节选｜讲义中的开发建议与现场分歧</summary>
<p>〔节略〕每一步都留下可执行的检查；每一步都在消除一种具体的不确定性，而不是等整个文件写完才看它能不能用。</p>
</details>
</section>

**第二题：如果把学校的办事大厅交给你重新设计呢？** 投影片上的方案把学生要办成的事放在最前面，往下又列了一套分工。

<section class="lecture-slide" id="p40" aria-labelledby="p40-title" tabindex="-1">
<header><span>PPT 40</span><h4 id="p40-title">Discussion：如何设计 ehall.nju.edu.cn？</h4><time class="recording">1:38:17</time></header>
<div class="slide-copy">
<p class="class-note"><strong>老师也否定了这份设计。</strong>他没有公布办事大厅的标准答案，下面的分工出自模型。</p>
<h5>首先是权责、队列与例外处理系统，然后才是网页</h5>
<ul>
<li><span class="aigc">按“学生要办成的事”组织 journey，而不是照搬学校组织架构</span></li>
<li><span class="aigc">每份权威数据、每个状态转换，都必须有明确 owner</span></li>
<li><span class="aigc">稳定内核：身份/授权、工作流状态机、审计与事件日志</span></li>
<li><span class="aigc">易变部分：部门拥有的版本化规则、表单和界面；制度变化不应复制整条流程</span></li>
<li><span class="aigc">把重试、撤回、申诉、人工接管当作主流程设计，而不是异常补丁</span></li>
<li><span class="aigc">先让一个事务形成可观测、可回滚的纵切片，再逐步放量</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜讲义中的办事大厅方案，不是老师的答案</summary>
<p>学校办事大厅也可以从类似角度思考。先选择学生真正要办成的一件事，弄清楚数据由谁提供、状态由谁改变、卡住以后谁来处理，再实现一条完整流程。撤回、重试和人工接管也是流程的一部分。等这个小系统能够观察、核对和修正，再扩展到更多事务。把所有表单先堆出来，通常不能替代这些设计。</p>
</details>
</section>

**1:38:20 以后，他明确说，照着这两份设计做都会失败。** 他没有在这里逐条解释原因，也没有给出一份办事大厅的标准设计。不能由此推断他反对测试、反对先了解用户，或把官网讲义中的建议当作他口头确认的答案。

这张算式只在屏幕上一闪而过。看“十倍”的分母：它拿来比较的是原先的**全部产量**，而不是原先的废品量。老师没有停下来推算。

<section class="lecture-slide" id="p41" aria-labelledby="p41-title" tabindex="-1">
<header><span>PPT 41</span><h4 id="p41-title">成本核算方式变了</h4><time class="recording">1:38:33</time></header>
<div class="slide-copy">
<h5>“生产”不再稀缺，“验证”成为瓶颈</h5>
<ul>
<li>“干能明确描述体力活的码农”变得非常便宜，而且可以 1000X 并行</li>
<li>哪怕只有 1% 的垃圾，都会以 10 倍速度膨胀（实际比例更大）</li>
<li>瓶颈不再是“生产”，而是“验证”</li>
<li>每个人都有机会去解决之前 long-horizon 的问题（短期的时代红利）</li>
</ul>
<p><span class="aigc"><code class="language-math math-inline">1000\times</code> 产量 <code class="language-math math-inline">\times 1\%</code> 垃圾率 <code class="language-math math-inline">=10\times</code> 旧时代<strong>全部产量</strong>的垃圾；99% 正确，在规模面前仍然是灾难。</span></p>
<p><span class="aigc">生成可以并行，逐行 review 却不能：新的工程任务，是让 spec、oracle、门控、观测和抽样本身也能扩展。</span></p>
</div>
<details><summary>附录 · 讲义原文｜错误率低，为什么维护负担反而更重？</summary>
<p>课堂用一个夸张的算式说明新的成本结构：假设生成能力提高一千倍，即使只有百分之一的垃圾，垃圾的绝对量也达到旧时代全部产量的十倍。这是一个假设计算，却提醒我们，错误率很小和维护负担很小，并不是一回事。</p>
<p>生成可以越来越快，逐行阅读却难以同样加速。新的工程工作因此更依赖好的规格、独立检查器、测试、可观测性和清晰接口：让判断也能够跟上生产，让人的注意力花在最值得判断的地方。</p>
</details>
</section>

下一张图，画的是逐级升高的能力。下方的三条线却没有跟着台阶走。老师把问题留给大家：如果 AI 连品味也学会了，会发生什么？

<section class="lecture-slide" id="p42" aria-labelledby="p42-title" tabindex="-1">
<header><span>PPT 42</span><h4 id="p42-title">当 AI 连“品味”也学会以后？</h4><time class="recording">1:38:38</time></header>
<div class="slide-copy">
<h5>人的稀缺性继续向上游迁移</h5>
<figure class="art" id="p42-art" title="执行、智能、品味与设计"><img alt="从左到右，能力的台阶从执行升到智能、品味、设计。责任、正当性和问责三条线贯穿下方，右侧问：人还负责什么？" height="720" src="assets/slides/p42.webp" width="1280"/></figure>
<ul>
<li><span class="aigc">从亲手生产，转向选择“什么值得存在”</span></li>
<li><span class="aigc">能力可以迁移；正当性与问责不会自动迁移</span></li>
<li><span class="aigc">真正困难的问题也许不再是“怎么做”，而是“为何做、为谁做、后果由谁承担”</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜设计和判断也能交出去吗？</summary>
<p>至于 AI 将来是否连设计、品味和工程判断都能胜任，课堂没有给人类留下一块永远安全的领地。它提出的是一个值得认真面对的问题：如果这些能力也继续变便宜，我们如何决定什么值得做，以及由谁承担后果？</p>
</details>
</section>

### 1:38:46–1:40:00　为什么要招你？

最后是一对故意放在一起的判断：“古法编程”死了，软件工程暂时还没死。老师认为 Agent 在完成边界明确的单个任务上已经非常强；至于怎样把一件有后果的大事做成，他愿意把这门课当作大家一起讨论的过程。

<section class="lecture-slide" id="p43" aria-labelledby="p43-title" tabindex="-1">
<header><span>PPT 43</span><h4 id="p43-title">“古法编程” 死了</h4><time class="recording">1:38:48</time></header>
<div class="slide-copy">
<h5>死掉的是手写实现的稀缺性</h5>
<p>Agent 在完成单个具体任务上已经无人能敌。</p>
<ul>
<li><span class="aigc">更准确的分界线：边界清楚、上下文装得下、结果能低成本验收——这样的任务已经进入机器的领地。</span></li>
<li><span class="aigc">“Computer” 原本是一种职业；电子计算机出现后，优秀的 <a href="https://www.nasa.gov/history/langleys-computers-1935-1970/">human computers</a> 转向编程和研究。历史不奖励把旧动作做得更快的人，而奖励会把问题交给新机器的人。</span></li>
<li><span class="aigc">所以，禁止古法编程不是禁止理解：先让 Agent 生产，把人的注意力押在定义问题、设计验收和解释失败上。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜边界清楚、反馈及时的任务</summary>
<p>“古法编程死了”表达的是一个正在发生的机会：对于边界清楚、能得到有效反馈的任务，手工实现的稀缺性正在下降。软件工程暂时还没有死。一个人有机会调动过去需要一个团队才能拥有的实现能力，去解决以前连开始都不敢想的问题。</p>
</details>
</section>

如果保研时导师当面问：**为什么要招你，而不去买每月 200 美元的 Claude Max？** 你准备怎么答？

可以先想半分钟，再读投影片末尾模型给的那段回答。和前两张讨论页一样，紫字并不出自老师。

<section class="lecture-slide" id="p44" aria-labelledby="p44-title" tabindex="-1">
<header><span>PPT 44</span><h4 id="p44-title">软件工程暂时还没有死</h4><time class="recording">1:39:05</time></header>
<div class="slide-copy">
<h5>为什么要招你，而不是买一个 $200 的 Claude Max？</h5>
<p>我们有一个前所未有的机遇：一个人能像以前一个团队一样解决现实世界中的问题——保研的时候，希望大家能答上这个问题，除了你可以坐牢？</p>
<ul>
<li><span class="aigc">不要和 Agent 比产能。你的稀缺性是：方向 × 验证 × 责任——让一支可复制的 Agent 团队朝真实结果收敛。</span></li>
<li><span class="aigc">“可以坐牢”只点出了责任；责任必须和最终决策权、情境判断与停止权绑定。没有这些权力却只负责背锅的人，只是自动化系统的 <a href="https://doi.org/10.17351/ESTS2019.260">moral crumple zone</a>。</span></li>
<li><span class="aigc">30 秒回答：我能找到值得解决的问题，把未知拆成便宜的实验，用证据让坏方向及时停下，并对长期结果负责。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜面试时怎样讲清自己作过的判断</summary>
<p>课堂把这个问题说得更直接：“为什么我要招你，而不是买一个 $200 的 Claude Max？”除了你可以坐牢，你还提供了什么？</p>
<p>先把目光放回这个学期。下一次展示项目时，试着回答：我发现了什么值得解决的问题？我怎样把模糊愿望变成可以检验的目标？失败发生时，我凭什么知道该换一条路？这会比单独展示 AI 替你生成了多少代码，更能说明你在这门课里学到了什么。</p>
</details>
</section>

这一次，蒋老师倒挺喜欢模型给出的回答。有意思的是，模型可以把这段回答说得很好，他却认为模型自己还做不到。

他预告会把今天的课堂重新切片、整理，先发布一份剪过课堂流程的原始版，之后可以跟精修版对照。开场把 F5 按下去时做的那件事，到下课还没有结束。

## 来源与校订说明

- 蒋炎岩，南京大学《生成式软件工程》2026 年秋季学期，第 1 讲《欢迎来到未来》：[官网幻灯片](https://jyywiki.cn/GSE/2026/slides1.html) · [官网讲义](https://jyywiki.cn/GSE/2026/lect1.md) · [课程主页](https://jyywiki.cn/GSE/2026/)。课件与讲义按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 供非商业学习使用；原课件所引第三方作品权利另属各自作者。
- 幻灯片采用官网正文、公式和内嵌原图，按课堂次序连续编号。保留原课件的模型扩写标记，修复第 13 页公式下标的 HTML 转义。第 3、16、18 页不可用的演示链接只保留文字。标为“现场”的画面来自课堂操作；“现场摘录”把其中的小字重新排版并突出关键部分，可点“查看原画面”核对。时间是能看到对应内容的原片位置，不一定是首次切换的瞬间。
- 原讲义按话题分放在各页下方，个别相关段落的先后顺序随课堂调整。信息流动的案例仅摘引与边界、需求和验收相关的部分，节略处有标记。课件、讲义与老师现场说法不同的地方，按来源分开呈现。
- 课堂整理依据 01-Raw 原音轨，使用 Whisper large-v3-turbo 错位分段识别，以 SenseVoice 抽校疑难处，结合画面核对名称、数字和操作。并非逐字稿。23:45 左右的项目缩写和计数对象未能可靠辨认，未作确定引述。前半段教室机位长时间不动，电脑投屏和声音仍在；48:34 前后有课间剪接，未补写休息过程。课上的表现、价格和用时是当时的个人经历，不是通用测评。
