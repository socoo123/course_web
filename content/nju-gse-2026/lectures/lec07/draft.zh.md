---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 7 讲《需求和架构 (2)》· 官网课件、讲义与 07-Raw 课堂录像
video: 需求和架构 (2) [07-Raw/26生成式软件工程/NJU] · 1:39:42
license: 官网课件、讲义依 CC BY-NC 4.0 重新编排。第三方材料、课堂录像与必要的现场摘帧权利归各自权利人。
status: 00:00–1:39:42 按原片顺序译述，非逐字记录。保留课件中的英文、紫字和原图；折叠内是配套讲义原文。涉及不当收集凭证的反例只述合规边界。
---

# 需求和架构 (2) · 课堂整理

## 做出来的那一刻，哪些决定就留给了将来的自己？

### 00:00–02:13　上次还原出了需求，为什么不能照单实现？

今天接着讲需求和架构。两件事有时很难分开。第一节课就提出过一个问题：产品足够复杂以后，从想做什么，到写下来的规格，再到实际交付的程序，中间总会有距离。开场能看到老师备课的源稿：这里要画的不是三只首尾相接的方框，而是两个地方都能分叉的图。

<figure class="demo" id="d01" data-time="00:04" title="源稿里的一条绘图要求">
<img src="assets/screen/d01.webp" width="358" height="102" alt="编辑器题为「需求和架构 (2)」，双括号内要求从左到右画出意图、规约、实现的一对多关系及漂移。" />
<samp>intent/spec/impl gap：画成一个图，从左到右，突出<strong>每一个 intent 都对应多种 spec，每个 spec 都可以有很多种 impl</strong>，体现容易漂移</samp>
</figure>

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Intent → Spec → Impl</h4><time class="recording">00:06</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>后面带 AI 标记的紫字是课件标出的模型扩写。课上另开的 Pi 会话是现场操作；它给出的判断也要核对。</p>
<h5>看似明确的需求，其实都有很多开放的空间</h5>
<figure class="art" id="p01-art" title="从公平分配和空余名额到不同的实现"><img alt="公平分配可以抽签或按紧迫度排序；同优先级抽签又可以在数据库集中处理或用队列分批处理。另一项意图是让空余名额被利用。" height="560" src="assets/slides/p01.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜方便选课可以有哪些规约？</summary>
<p>从意图（Intent）到规约（Spec），再到实现（Impl），并不是一条唯一的翻译路径。“让学生方便地选课”可以对应先到先得、志愿排序、抽签等不同规约；即使选定其中一种规约，也还有许多数据结构、模块划分和交互方式可供选择。每一步都在作决定，每一个未经确认的决定也都可能让结果逐渐偏离原来的意图。</p>
</details>
</section>

从瀑布模型讲到根据依赖关系先做最小可行产品（MVP），我们一直在找办法控制这种复杂性。再想想上节课那句话：代码之外有客户的规律，客户之外有社会的规律，社会之外还有宇宙的规律。你站在哪一层看需求？

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">架构无处不在</h4><time class="recording">00:36</time></header>
<div class="slide-copy">
<blockquote>
<p>代码之外有客户的规律；客户之外有社会的规律；社会之外有宇宙的规律</p>
</blockquote>
<h5>从 10 行到 500,000 行</h5>
<ul>
<li>10 行的架构：Tower of Hanoi</li>
<li>20,000 行的架构：QRGen</li>
<li>500,000 行的架构：教务系统（今天继续）</li>
</ul>
<h5>可行架构仍有改进的空间</h5>
<ul>
<li>“脑子一热”的可行架构往往还有改进的空间</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从十行程序到教务系统</summary>
<p><a href="https://jyywiki.cn/GSE/2026/lect6.md">上一讲</a>从教务系统的需求泥潭出发，讨论了几个规模很不一样的程序：十行左右的汉诺塔、不断长大的二维码生成工具，以及服务整个学校的教务系统。它们都有架构问题。即使需求看起来已经明确，实现它的方式仍然很多；一个“脑子一热”想出来、确实能够工作的架构，也往往还有很大的改进空间。</p>
<p>“代码之外有客户的规律；客户之外有社会的规律；社会之外有宇宙的规律。”跳出当前的代码，可能发现一个更合适的数学结构、一套已经成熟的业务规则，或者一种能够重新组织问题的抽象。这一讲继续追问：好的架构究竟替我们做了什么？当需求还在变化、未来还没有到来时，我们又能设计什么？</p>
</details>
</section>

上次从浏览器操作反推了教务系统的需求。老师说到「整个教务系统」，马上缩小范围：是和教师有关的那部分。最后得到的需求规格说明书写得相当好。做产品的人去了解使用过程，得到这样一份说明书，没什么问题。

但轮到你设计整个系统，不能只盯着这份说明书。今天挑一种架构、一个数据库，照着它把功能全写出来，很可能百分之百满足客户要求，往后的维护却越做越难。作出决定的那一刻，就背上了一定的技术债。仔细看，十行程序也有这样的决定，更不用说五十万行、一百万行乃至一千万行的系统。

### 02:13–05:35　选文件还是数据库，多出来的麻烦归谁？

上次那张图从什么也没有的地方画起。偏偏在这个时候就得作决定，作完就会影响未来。比如大家做第一个实验，可以像课上那样把需求整个贴给 AI，等它做出一个东西，再一轮轮聊、一轮轮改。老师说这两天会放出下一个实验。现在先养成一个习惯：当第一反应是「这个东西就这么做，数据库就这么设计」的时候，回过头想一下，还有没有更好的方案？

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">软件工程的本质：驾驭复杂性</h4><time class="recording">03:00</time></header>
<div class="slide-copy">
<h5>Problem Domain → Essential Complexity</h5>
<ul>
<li><span class="aigc">所选问题本身要求处理的复杂性：课程容量、先修要求、时间冲突。</span><ul>
<li><span class="aigc">即使换成人工办理，这些约束仍然存在。</span></li>
</ul>
</li>
</ul>
<h5>技术实现 → Accidental Complexity</h5>
<ul>
<li><span class="aigc">实现方式额外引入的复杂性：重复数据、格式转换、缓存同步、部署配置。</span><ul>
<li><span class="aigc">业务规则没变，换一种实现，就可能省掉许多麻烦。</span></li>
</ul>
</li>
<li><span class="aigc">这一区分来自 Brooks 的 <a href="https://www.cs.unc.edu/techreports/86-020.pdf">No Silver Bullet</a>：区分问题本身的困难与表达、实现它时附带的困难。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜换回纸笔，哪些麻烦仍在？</summary>
<p>软件工程的本质，是驾驭这些不断增长的复杂性。其中一部分来自问题领域本身，称为本质复杂性（essential complexity）。一门课有容量限制，学生要满足先修条件，两门课的时间不能冲突，转专业后还要认定已经修过的课程。即使完全不用计算机，改成教务员拿纸笔办理，这些问题也依然存在。</p>
<p>另一部分是实现方式额外带来的附带复杂性（accidental complexity）。同一个学生的信息保存了五份，改一份就要同步另外四份；几个模块使用不同的日期格式，连接起来需要不断转换；一套规则被复制到多个页面，修改时总会漏掉一处。这些麻烦并非客户的工作天然要求，而是我们组织软件的方式制造出来的。</p>
</details>
</section>

Brooks 谈软件工程，绕不开驾驭复杂性。看一眼现实里的需求说明就知道，有些复杂性消不掉。选课有容量、先修要求和时间冲突；排课还要管教室。学校又允许老师和同学借教室。物理世界里这些事本来就相互牵连，投射到信息世界里不会凭空消失。这是问题本身的复杂性，架构要让它比较好管。

另外一些麻烦却是选择了某种实现才来的。拿文件管数据，打开看、随手改、拿现成的 Unix 工具处理，都方便。性能可能吃亏，几个人同时修改怎么办？一次操作要读好几处、写好几处，希望要么全做成、要么一点也不做；从外边看，好像把世界停了一下，一口气办完。普通文件操作并没有白送你这样一组跨文件的事务保证。也有人专门研究在文件系统层做事务。

数据库能把事务交给你，调试时却隔了一层。还能不能把查询和别的工具接起来？当然能，但先得写查询，转出工具能吃的东西；叫 Agent 去做也多了一道转换。别把这一类代价和排课本来就难混为一谈。长期观察不同的设计，既要学它怎样拆开不可避免的困难，也要学它怎样少给自己添困难。

### 05:35–08:15　只写“我要登录”，模型得替你猜多少事？

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">需求工程：直面 Essential Complexity</h4><time class="recording">05:35</time></header>
<div class="slide-copy">
<h5>收缩 Intent Space 的不确定性</h5>
<ul>
<li>需求越完备，歧义越小<ul>
<li><span class="aigc">“课程容量 100 人”：候补算不算？跨院预留名额能否借用？</span></li>
</ul>
</li>
</ul>
<h5>但管理代价也越大</h5>
<ul>
<li>每个需求点都带来审计的代价</li>
<li>换到今天，是 token 开销（和模型潜在的错误发挥）<ul>
<li><span class="aigc">每补上一条约束，也多了一条需要持续核对的承诺。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜容量 100 还没说明什么？</summary>
<p>需求工程首先要直面本质复杂性，收缩意图空间中的不确定性。说“课程容量为 100 人”还不够：候补学生算不算？跨院预留名额能不能借用？特殊批准能不能突破上限？补充这些条件，会减少实现者自行猜测的空间。但需求也不是越长越好。每写下一条承诺，就多了一条需要检查、维护并在需求变化时重新审视的约束。到了生成式软件工程里，这些工作还会体现为上下文长度、token 开销，以及模型在复杂约束下出错的机会。</p>
</details>
</section>

需求工程直接面对前一类复杂性：承认事情本来就复杂，得反复和客户确认到底要什么。可以请 GPT 写说明书，也可以让一个专门追问需求的 Skill 反过来问自己。老师举的只是一个购物车，追问起来很快就到了身份认证。接微信公众号一类的外部认证，还是自己做登录页？

只说「我要登录」，模型也能继续做，因为它会替你猜。假定它猜的是注册本地用户，就有用户名、密码，初次设置要再确认一次。紧接着一个问题：要不要「忘记密码」？不做，总会有人把密码忘掉。数据还在系统里，本人却再也进不去，体验极差。做呢？发短信还是发邮件？邮件用什么发？

本来觉得别人都有用户名密码，我也理应有一套。沿这个决定往后走，已经扯出一长串事情。那就用微信、支付宝登录，许多网站注册时确实方便。换条路又有另一组要求：接入成本、个人开发者能不能申请、是否需要公司主体。个人和公司能承担的责任不一样。仅仅一个登录入口就能问出这么多细节，进去以后还有更多。

### 08:15–10:50　先做一条能走通的路，同时留意别的路

在需求上做深度优先和广度优先并不矛盾。向下先做一个 MVP，赶紧看最要紧的功能到底满足了没有，满足到了什么程度，值不值得推倒重来一轮。横着又得看还剩哪些选择：登录选哪种、界面怎么布置、第一屏怎么给人看。这些都在需求的选择范围里。

有朝一日，总要把要做的东西以某种形式写下来。可以反过来做个思想实验：把真实项目的文档全删掉，让模型读代码、运行程序。它能把大量需求点还原出来。从这个意义上说，代码也说明了需求。可还原出来的东西会非常长。再往上问一句：这些选择贯穿着一种怎样的设计主张？

<figure class="demo" id="d02" data-time="09:30" title="从一大片可能性走向 MVP">
<img src="assets/screen/d02.webp" width="99" height="96" alt="黑板上一组向外展开的线下方，只有一条曲折的线向下连到 MVP。" />
<samp>板书下端：<strong>MVP</strong></samp>
</figure>

例如这个产品希望尽量简单，凡是自己实现起来很麻烦的，最好交给外部服务。另一个产品可能恰恰需要自己管理账户。老师还举了一个明显不合规的反面动机，强调那样做不合规。**此处节述：管理账户不等于可以擅自收集用户凭证。**

横着多想几种方案、纵着把一个方案做出来，比例怎么掌握？得亲手做了才知道。看到一个系统，问它为什么这样设计，换个选择会变好还是变坏。上节课看完教务系统，有没有试着想过，轮到自己来写会怎么做？这件事没有特别的捷径，得看得多，也得做得多。

### 10:50–14:17　把一部分责任交出去，接口要承诺什么？

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">架构设计</h4><time class="recording">10:51</time></header>
<div class="slide-copy">
<h5>分解 Essential Complexity；减少 Accidental Complexity</h5>
<ul>
<li>好的架构能更容易地实现需求、承受需求的变更<ul>
<li><span class="aigc">把容量、资格、时间冲突分开建模，让每一部分都能单独理解。</span></li>
<li><span class="aigc">让页面、批处理共用规则接口，减少重复实现与口径不一。</span></li>
</ul>
</li>
</ul>
<h5>收缩 Spec / Impl Space 的可能性</h5>
<ul>
<li><span class="aigc">明确模块职责、数据归属和接口约定，排除大量随意组合。</span></li>
<li><span class="aigc">一个实用判断：<strong>需求改一处，需要跟着改多少处？</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜改一条需求，要改几处？</summary>
<p>架构设计承担另一项工作：分解本质复杂性，减少附带复杂性。我们不能通过“分模块”让先修要求凭空消失，却可以把资格、容量、时间冲突分别建模，让学生选课、管理员补选和批量导入都调用相同的规则。模块职责、数据归属和接口一旦明确，规约与实现中大量随意组合的可能性就被排除了。判断一个架构是否有帮助，可以从一个很朴素的问题开始：需求改了一处，系统里需要跟着改多少处？</p>
</details>
</section>

架构的一个作用，是把没法避免的复杂性隔在不同模块里，替它们划好接口。数据库就是现成的例子。数据放进去，通常不必再自己操心底层怎样存；服务给出契约，告诉你能依靠哪些性质。用云数据库，备份、故障时的接替也可以由供应方负责。出问题可能有一段时间可用性降低，但如果备份很快顶上，访问方感受到的变化就很小。这里说的是在相应的服务承诺下，把可靠性、原子性这一类工作交出去，自己更专心做业务。

除了采用通用系统，也能在自己的系统里这样分工。学校一直希望各套信息系统打通：同样的资料不该在这里填一遍，到那里再填一遍。统一身份认证已经花了很长时间。还有些系统本科生不一定碰到，比如领工资、管项目、替老师报销要用的财务系统。它和别的系统还没完全打通，某种程度可以理解。凭证怎样做、审计怎样过，本身就是大量专门知识。可是共享数据、把通知送到相关的人手上，又确实是大家希望有的功能。

于是老师从「架构设计」往回翻，翻到第一张图，再在黑板上分三层画。一个意图有好几种可能的规格，每种规格又能落成好几种实现。一步步选下去就有漂移的可能。

<figure class="demo" id="d03" data-time="14:14" title="意图、规约、实现各占一层">
<img src="assets/screen/d03.webp" width="110" height="106" alt="黑板上三个圈从上到下标为 Intent、Spec、Impl，一个点连向下一层的多个点。" />
<samp>Intent → Spec → Impl</samp>
</figure>

需求所做的，是把意图中不确定的部分收窄；架构则进一步收窄规格和实现可以怎样组合。第二个作用就在这里。你得到一套大家可以沿着走的约束，也从此得承担这些选择的代价。到这里才算回顾完上节课。

## 读一本旧书，看见抽象是怎样长出来的

### 14:17–16:30　连循环怎样画，都得专门讲一遍？

说到这里，大家也许还是觉得，刚才到底说了什么？老师最近重读了一批老文章，发现早在软件工程刚刚成形，甚至更早，就有人很仔细地想过程序该怎样构造。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">On Our Inability to Do Much</h4><time class="recording">14:24</time></header>
<div class="slide-copy">
<ul>
<li><em>Structured Programming</em> (O.-J. Dahl, E. W. Dijkstra, and C. A. R. Hoare)<span class="aigc">，1972</span></li>
</ul>
<blockquote>
<p>...I have a very small head and I had better learn to live with it and to respect my limitations and give them full credit, rather than to try to ignore them...</p>
</blockquote>
<figure class="art" id="p06-art" title="一次只关注少数概念"><img alt="尊重有限的注意力：此刻关注输入、处理、输出三个概念，更多实现细节封装在各层之下。" height="720" src="assets/slides/p06.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜为什么要尊重自己的认知限度？</summary>
<p>Dahl、Dijkstra 和 Hoare 的《Structured Programming》讨论的许多程序，今天看来都很小。但它们面对的问题一点也不过时：人能同时精确理解的东西非常有限，怎样让这种有限的能力足以构造和检查一个大程序？</p>
<p>Dijkstra 在第一部分的“On our inability to do much”里直言，自己的脑袋很小，最好学会尊重这种限制，而不是假装它不存在。程序规模增大，并不只是多写几遍同样的代码。能在脑中追踪十个状态，不意味着能用同样的办法追踪一万个状态。接着，他讨论了三种思维辅助：枚举、归纳和抽象。枚举帮助检查有限的分支，归纳帮助理解循环与递归，抽象则让我们使用一个操作时，只依赖它承诺的效果，不必每次重新展开内部过程。<a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html">原文：Notes on Structured Programming</a>。</p>
</details>
</section>

老师离开课件找电子书，先看见一份文字材料，决定还是打开 PDF，进书目找《结构化程序设计》。刚翻开会觉得奇怪：今天讲软件工程，会拿这样小的程序当主要例子吗？Dijkstra 那一篇里还有下面这样的流程图。

<figure class="demo" id="d04" data-time="15:45" title="两种循环的流程图">
<img src="assets/screen/d04.webp" width="218" height="109" alt="原书印刷页 19 并排画了先判断和后判断两种结构，条件判断的位置不同。" />
<samp><strong>while</strong> 与 <strong>repeat … until</strong></samp>
</figure>

顺序、选择、循环，条件放在前面和后面分别怎样走。在那个还争论 `goto` 有没有害处的年代，得专门论证：不用到处跳转，靠这些结构也能表达程序的逻辑。哪怕一个很小的函数，怎样组织都值得争论。老师继续翻页，想找一小段真正的程序。找到的例子依旧不大，不过已经看得出结构了。

<figure class="demo" id="d05" data-time="16:21" title="表示决定落到 LINER 这一层">
<img src="assets/screen/d05.webp" width="347" height="140" alt="原书中 LINER 把 image 实现为行的数组，在这一层出现 lineprint、lineclear 和 linemark。" />
<samp>LINER<br />image: {array <strong>line</strong>[0 : 49]};</samp>
</figure>

`image` 这个名字下面，到这一层才出现一排 `line`，再往下有打印一行、清除一行的动作。没有把所有细节摊在同一处。书是好书，今天是不是还得这样从头一页一页往后翻？

### 16:30–19:30　第一轮只要一张阅读地图

老师转到 Pi，先不指定特别难的一段，直接问能不能把整本书的脉络梳理出来。

<figure class="demo" id="d06" data-time="16:46" title="第一轮只问全书脉络">
<img src="assets/screen/d06.webp" width="357" height="49" alt="Pi 收到中文请求，要求先梳理《结构化程序设计》的全书脉络。" />
<samp>我想阅读结构化程序设计。能先帮我总结一下<strong>全书的脉络</strong>吗？</samp>
</figure>

读书不可避免。变化是，如果手边有用得好的 AI 工具，读起来可能比以前容易。老师给自己每位博士生的建议里都有一条：读一些经典文献。他做的是操作系统、程序设计语言、软件工程。在他看来，大约 1980 到 2010 年是个很有意思的时期。后来很多工作越做越专门，早年的论文却常常要回答：眼前还根本没有这个系统，怎样把一个天马行空的设想做出来？

<figure class="demo" id="d07" data-time="17:47" title="模型画出的三篇结构">
<img src="assets/screen/d07.webp" width="435" height="202" alt="终端用字符把 Dijkstra、Hoare、Dahl 和 Hoare 的三篇文章并列，下方汇合到抽象和层次分解。" />
<samp>I. Dijkstra　／　II. Hoare　／　III. Dahl &amp; Hoare<br />共同主线：用「抽象 + 层次分解」把「人不能一次理解的东西」变成「人可以逐层理解的东西」</samp>
</figure>

屏幕上的回答先把书分成三篇：Dijkstra 讲程序怎样组织，Hoare 讲数据怎样组织，Dahl 和 Hoare 再把两者合在一起。老师同时讲起前两天试过的另一件事。他让一个带云端电脑的 Agent 去找那三十年里值得读的系统文献，目标是一千篇。几个方向各找了几百篇。因为其中相当一部分自己读过，他逐项看了列表，发现里面有很多确实也是自己会推荐给学生的文章。

名单只是开始。文献建过索引、模型能拿到全文以后，就可以在路上用语音和 GPT 或 Claude 聊一篇论文。以前讲过怎样读论文：从自己已经懂的一块出发。它在解一个什么问题，这个问题为什么你以前没听说过？手段里又有哪些你不知道的东西？最后得出了什么结论？顺着问题把新东西和原来的知识连成一个网，文章才变成自己能理解的东西。

### 19:30–21:45　“我有一个很小的脑袋”

老师切回第一篇的引文，沿着英文读到要正视自己的限度，选中了 `respect my limitations` 一带。为什么刚才讲需求复杂，接着就得讲架构？因为我们的能力有限。老师开玩笑说，人也是个参数有限的大模型。既然脑袋小，应该学会跟这个限制相处，充分算上它，别装作限制不存在。

今天再听「结构化程序设计」，可能觉得已经过时了。现在会说面向对象，会说 React、Vue；两个社区还在争，跟 Vim 和 Emacs 当年的争论似的，尽管两边越来越像。回头读这本书，它早就在想同一个问题：人没法一下子理解这么多东西，能不能逐层拆开，让人每次只须理解其中一层？

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">Our Mental Aids</h4><time class="recording">21:01</time></header>
<div class="slide-copy">
<h5>枚举、归纳、抽象</h5>
<ul>
<li>Dijkstra 的 Part I 讨论了 our mental aids：<strong>枚举、归纳、抽象</strong>。</li>
<li>虽然讨论的案例在今天看来都是“小程序”，但 necklace (pearls) 的比喻就是在分解复杂性。</li>
</ul>
<h5>Necklace (Pearls)：设计决策之间的依赖</h5>
<ul>
<li><span class="aigc">每颗 pearl 承载一项独立设计决策；决定的先后，会改变其他层必须知道多少细节。</span><ul>
<li><span class="aigc">过早把 image 解释成 lines，中间各层就都要理解 lines；推迟表示决策，更多层才能独立于它。<a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html">原文：On What We Have Achieved</a></span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把图像解释成行，该在哪一层决定？</summary>
<p>书中的“珍珠项链”比喻，进一步把程序看成一串相互衔接的抽象层。每颗珍珠承担一项设计决定，上层使用下层提供的概念。如果两种实现提供相同的接口，就有机会替换其中一颗，而保留其余部分。重要的不只是切出了多少块，还包括决定的顺序：例如，过早把一幅图像解释成一行一行的表示，中间各层就都被迫理解“行”；推迟这个表示决定，它们便能继续用“图像”思考。表示细节传播得越远，修改时牵动的地方通常就越多。</p>
</details>
</section>

第一篇给人脑找了三种帮手：枚举、归纳、抽象。书里的例子虽小，比喻却非常形象。做一个程序，或者说做一套软件，好像要做一条项链。你面对的是整条项链，动手时可以一颗珍珠一颗珍珠地做，再把它们串起来。所谓分解复杂性，就是让原来没法一口吃下去的东西变成能逐个理解的东西。

### 21:45–24:30　从教材的一条脚注，走到协程为何出现

这种书通常怎么到你面前？可能是今天老师在课上推荐，也可能是读一本教材，翻到脚注才知道某个想法来自这本书。看程序设计语言或软件设计的经典教材，经常会碰到这样的引用。

<figure class="demo" id="d08" data-time="22:03" title="AI 给 Dijkstra 第一篇排的阅读路标">
<img src="assets/screen/d08.webp" width="719" height="87" alt="模型把第 4 章的三项工作简列为枚举、数学归纳、抽象，并区分做什么与怎样做。" />
<samp><strong>枚举</strong>（顺序／条件）、<strong>数学归纳</strong>（循环／递归）、<strong>抽象</strong>（命名操作，只看 “what it does” 不看 “how it works”）</samp>
</figure>

以前很容易作一个选择：知道 Dijkstra 写过，跳过去。要把书找出来再花足够长的时间读它，代价太大。现在却可以直接拿到第一手材料，再按自己想要的方式处理。老师顺着导读看下去：1972 年的书已经在说 class、object，还在说 coroutine。为什么要发明协程？

想想操作系统课上怎样比喻线程。把一个线程比作一个人，共享内存就像人们共同生活和工作的物理空间。每个人有自己的记忆，知道做到了哪一步，今天做什么，明天接着做什么。又有些事情必须在共享空间里合作完成。人之间怎么说、怎么交接，就成了协议。

现在可以把一个工作拆成三条线，每条线按自己的进度往前走，通过共享的数据结构和彼此的通信把事情办完。这样每条线内部的复杂性就隔开了。书里有对弈的例子，也有编译器的例子，再往下是概念层次的金字塔。拿今天设计得不错的系统对照，许多事情其实这本书里已经谈过了。

### 24:30–26:51　把“第七章”说准确，让模型带本科生读

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">Hierarchical Program Structures</h4><time class="recording">24:36</time></header>
<div class="slide-copy">
<h5>Small Head</h5>
<ul>
<li>Part III：“precise thinking is possible only in terms of a small number of elements at a time...”</li>
<li>SIMULA class/object abstraction</li>
</ul>
<h5>控制流解耦：Subroutine vs. Coroutine</h5>
<ul>
<li><span class="aigc">原书的例子：让两个下棋程序互相对弈。谁应当是主程序，谁应当是子程序？</span></li>
<li><span class="aigc">子程序服从“调用—返回”；协程让双方保留各自的执行位置，交替恢复。<a href="https://www.informatik.uni-bremen.de/agbkb/lehre/programmiersprachen/artikel/dahl-hoare-hierarchical.pdf">Part III, §4, pp. 184–185</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜两个程序对弈，谁调用谁？</summary>
<p>第三部分“Hierarchical Program Structures”把这些想法落实到 SIMULA 的语言机制里。类描述一组相关对象的结构和行为，对象保存自己的状态。这样，我们可以先用业务概念思考，再把概念逐层落到机器能够执行的操作上。对象抽象解决了“这一份数据和哪些操作属于同一个概念”的问题；协程则帮助处理另一种耦合：几个程序片段之间，谁必须服从谁的控制流？</p>
<p>子程序的基本关系是调用与返回：主程序调用它，它完成工作后返回。协程可以在执行中暂停，保留自己的局部状态和执行位置，之后从暂停处恢复。书中用两个游戏程序互相对弈来说明这个区别：双方都要计算自己的下一步、交给对方、等待回应，再继续。强行把其中一方改成另一方的子程序，会让原本对等的合作关系变得别扭。把它们看作交替恢复的协程，就能保留双方各自的程序结构。<a href="https://www.informatik.uni-bremen.de/agbkb/lehre/programmiersprachen/artikel/dahl-hoare-hierarchical.pdf">原文第四节，184—185 页</a>。</p>
</details>
</section>

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">让 AI 带我们读第七章</h4><time class="recording">24:45</time></header>
<div class="slide-copy">
<p class="class-note">这里的“第七章”指第三篇的第 7 节，不是全书从头数的第七章。</p>
<h5>Part III, §7: Concept Hierarchies</h5>
<ul>
<li><span class="aigc"><a href="https://www.informatik.uni-bremen.de/agbkb/lehre/programmiersprachen/artikel/dahl-hoare-hierarchical.pdf">原文 pp. 208–220</a>：逐层缩短问题概念与机器概念之间的距离。</span></li>
<li><span class="aigc">给 AI 的任务：沿 <strong>TWLIST → MINISIM → Job Shop Model</strong> 阅读。</span><ul>
<li><span class="aigc">每层新增了什么概念，让使用者可以暂时忘掉什么细节？请用原文和页码说明。</span></li>
</ul>
</li>
</ul>
<h5>站在今天的角度</h5>
<ul>
<li>在每个系统中都能看到这些想法的影子；有些成功、有些失败。</li>
<li><span class="aigc">带着证据比较：<a href="https://peps.python.org/pep-0342/">Python 协程</a>保留了什么？<a href="https://go.dev/doc/faq#inheritance">Go 不采用类型继承层次</a>又舍弃了什么？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从双向链表到车间调度</summary>
<p>第三部分第七节“Concept Hierarchies”尤其值得顺着读一次：先有 <code>TWLIST</code> 提供双向链表操作，再在其上构造离散事件模拟机制 <code>MINISIM</code>，最后用这些机制描述车间里的订单和机器。底层负责链表连接，中层负责模拟时间、等待和唤醒，上层则可以表达“请求一台机器，加工一段时间，再释放机器”。每向上一层，使用者就获得一套更贴近问题的词汇，也能暂时忘掉一批已经处理好的细节。</p>
<p>今天可以让 AI 带着我们读这段程序，但有价值的提问应当落到原文上：这一层新引入了什么概念？调用者因此不再需要关心什么？哪些操作会破坏底层的假设？让 AI 指出对应代码和页码，再去核对，比让它概括“这本书很经典”有用得多。我们并不需要照搬几十年前的全部设计；要理解的是，那些设计怎样帮助有限的头脑掌控更大的系统。</p>
</details>
</section>

姑且假定前面的概念大家多少知道一点。其实呢？有的同学可能直到操作系统课才第一次听说协程，而且今天听到的多是性能方面的解释。老师指回导读里选中的词。

<figure class="demo" id="d09" data-time="25:04" title="导读里选中的 coroutine">
<img src="assets/screen/d09.webp" width="720" height="141" alt="第三篇的导读列出对象类、协程和表结构，第 4 章的 coroutine 被选中。" />
<samp>4 章：协程（<strong>coroutine</strong>）……对弈、两遍编译器</samp>
</figure>

比如 Go 里常用轻量级并发单元，写起来可以像用线程一样方便，希望切换、维护每个执行单元状态的成本都很低。要是回到书里那个时间点，还没有今天这样普及的线程编程模型。再看这些机制是为什么设计的，就会发现一个更早的动机：对付程序本身的复杂性。

说到第七章，老师既没有假定自己已经仔细读过，也没有让模型随便挑一处。翻回课件确认，给问题加上 `part III`，还指定面向正在上课的本科生。

<figure class="demo" id="d10" data-time="25:54" title="再问一次：哪一篇的第七章？">
<img src="assets/screen/d10.webp" width="401" height="50" alt="输入行加入 part III，还明确了读者是上课的本科生。" />
<samp>可以带我们读一下<strong>part III</strong>的第七章吗？面向上课的本科生</samp>
</figure>

模型开始读材料。即使只做翻译，再略去自己眼下不需要的部分，这样用也很好。回答先提炼出一个动作：数据和作用在数据上的操作，打包成一个概念；再用前缀机制把概念一层层搭起来。说它是模块也好，class 加 method 也好，名字并不关键。比如教务系统里「上这门课」和教室管理有关，却不能把上课的内部细节铺遍系统。课程和教室各管什么，关联留在哪里，这才是要作的分类。

### 26:51–30:37　为什么两百行动态规划比模拟题难调？

老师读到一条很有意思的观察：学生程序写得不好，可能是一次得在脑子里装太多东西。屏幕上的模型还在往下讲怎样拆开模拟和调度，老师把问题换成大家自己做过的 OJ 题。

<figure class="demo" id="d11" data-time="27:12" title="导读把计时与调度拆开">
<img src="assets/screen/d11.webp" width="721" height="135" alt="回答第 2、3 步讨论模拟时间和真实计算时间，按唤醒时间递减排列 SQS。" />
<samp>模拟时间和真实计算时间是两码事。<br />把所有“将来要醒来的进程”放进一张表 SQS，按唤醒时间<strong>递减</strong>排序。</samp>
</figure>

什么题调起来最难？也许还不是模拟题，而是要用到一点数学性质的题，比如动态规划。要是写完第一次就过了，样例和测试都对，当然好。一两百行的程序交上去错了，从哪里下手？

模拟题多少能按事情本身拆出几个大块，单独封装成类、单独测。走到中间某一步，也比较容易把程序状态对应到现实里自己懂的一个情形。两三百行动态规划却可能只剩下一片数学表示。书上写 `dp[i][j][k]`，自己也写三个下标，再套几层循环。只要一个地方错，后面就全错。越界崩溃反而有线索，最麻烦的是没崩溃，转移弄错了，就这么算出一个错误的值。

想想原来解题时是怎样想的。背后常常有个优化问题，有某种结构。我们在状态空间上考虑它，讲无后效性，考虑状态之间的依赖怎样形成一张有向无环图。这已经有一层抽象。想题的时候人站在这层上，写成三重下标以后，反倒把自己赖以思考的那层东西扔了。

有没有可能放回去？给定一组 `i、j、k`，先让程序说清楚它代表什么。能不能把这个状态画出来？能不能把和它相关的状态、可能的转移打印出来？老师一边说一边在黑板上写，设想做一个给定这三个下标就能列出后续状态的操作。

<figure class="demo" id="d12" data-time="30:15" title="状态下标和转移">
<img src="assets/screen/d12.webp" width="155" height="70" alt="黑板在 dp 和三个下标下方写了一个取依赖项的函数，旁边标出「转移」。" />
<samp>板书：dp，i、j、k；<strong>转移</strong></samp>
</figure>

还觉得三个下标难懂，干脆让一个 `State` 来代表它。做了这些以后，就能拿自己想问题时使用的概念调试程序。调通了，再把它改写成等价而效率更高的形式。程序虽小，这里已经有一次架构设计了。

### 30:37–34:14　同一节书，换两种问法会得到什么？

再回到书里模拟并行的例子。你可以直接做一台大状态机，自己一步一步模拟。也可以先做出协程这层东西，让上面一层用 `hold`、`wait`、`activate` 和 `simulate` 来表达等待、唤醒以及模拟时间的推进。手里有了这样一组概念，再来写仿真，跟上来就模拟每一个细节很不一样。

<figure class="demo" id="d13" data-time="31:26" title="MINISIM 的骨架">
<img src="assets/screen/d13.webp" width="430" height="250" alt="导读中 MINISIM 建立在 TWLIST 上，当前进程由 SQS.last 给出，下面出现 hold、wait 与 activate。" />
<samp>TWLIST class MINISIM<br />current :- <strong>SQS.last</strong>;<br />hold (T)　／　wait (Q)　／　activate (X)</samp>
</figure>

屏幕是模型给的骨架。它用 `SQS.last` 取当前进程，接着上面「按唤醒时间递减排列」那段看，才知道为什么取最后一个。老师没有在这里逐行展开：自己已有这些概念，知道回答在说什么；如果还没懂，恰好可以顺着同一本书继续问。

老师讲起最近觉得好用的语音对话：简单的事情可以当即回答，需要多想的问题交给后台模型处理，同时前面的对话还能继续。能问出什么，取决于你能想出什么问题。他在终端试了一条，事先也不知道会得到什么。

<figure class="demo" id="d14" data-time="32:33" title="先限定为现代软件前端">
<img src="assets/screen/d14.webp" width="717" height="159" alt="问题指定现代软件前端，回答标题落在 React 调度器与 Fiber，并把它和 MINISIM 对读。" />
<samp>给我讲一个符合<strong>现代软件前端</strong>的例子，体现了这个思想<br />现代前端里的「第七章」：React 调度器 + Fiber</samp>
</figure>

第一次要求举一个符合现代软件前端的例子。模型找来 React 的调度器和 Fiber，拿任务排队、先让出控制再回来接着做，类比刚看到的调度。老师确认它确实找到了一个对应，接着又把问题往上提了一层。这是模型作的类比，没有在现场验证两套调度器的实现相同。

<figure class="demo" id="d15" data-time="33:11" title="把问题从前端实例改成抽象本身">
<img src="assets/screen/d15.webp" width="717" height="211" alt="第二次追问去掉具体产品，输出改为接口与分层，并提到表示隐藏和实现替换。" />
<samp>如果我不想读具体的例子，只是这个软件抽象的想法，有什么现在最经典的案例？<br />……<strong>接口 + 分层</strong></samp>
</figure>

第二次不限定某个具体产品，直接问软件抽象本身有哪些经典例子。回答的标题变成了「接口 + 分层」，谈概念、隐藏表示、分层以后下面一层可以更换。老师指出，这次没用网络搜索，回答更多是模型从预训练里找出来的直觉。如果可以检索，完全可以让它去读一百篇、一千篇，或者从自己那批论文里选出最合适的。

往下看，模型列出了 Unix、关系数据库、接口和协议、TCP/IP。老师觉得有意思：这里好几样恰好就是自己今天准备讲的。课程无论讲什么，都不可能把那一千篇论文带大家读完，读博士去接触这一大批工作也是很重的任务。这一段更希望大家带走一件事：读书也许没有那么困难。

## 如果一种语言能自己长大

### 34:14–36:40　打开原稿，为什么不像在讲编程语言？

刚才的书是 1972 年的。备课时老师接着想，到了 1980、1990 年代，人们又怎样看这个问题？找着找着，碰到一场很有意思的演讲。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">阅读经典 (1990s)</h4><time class="recording">34:23</time></header>
<div class="slide-copy">
<p class="class-note"><strong>版本校注：</strong>这句出自 Steele 署于 2021 年的 SICP JavaScript 版序言。1998 年的是下方那场演讲。链接文字保留了幻灯片上的拼法。</p>
<blockquote>
<p>One thing the human mind seems to do well is to name things; we have powerful associative memories. Given a name, we can quickly recall some associated thing to mind. (Foreword of SICP, Guy L. Steele Jr)</p>
</blockquote>
<h5>Guy L. Steele Jr.</h5>
<ul>
<li><span class="aigc">与 Gerald Jay Sussman 共同设计了 <a href="https://standards.scheme.org/r7rs-html5/index.html">Scheme</a>，也是 SICP 所用语言的创造者之一。</span></li>
<li><span class="aigc"><a href="https://www.cs.cmu.edu/Groups/AI/html/cltl/cltl2.html">Common Lisp: The Language</a> 的作者。</span></li>
<li><span class="aigc"><a href="https://docs.oracle.com/javase/specs/jls/se8/html/index.html">The Java Language Specification</a> 的合著者。</span></li>
</ul>
<p>然后我意外地发现了
<a href="https://langev.com/pdf/steele99growing.pdf">Growing a langauge</a> (OOPSLA'98 Keynote)</p>
</div>
<details><summary>附录 · 讲义原文｜命名与逐步扩大词汇</summary>
<p>Guy L. Steele Jr. 在 SICP 的前言中谈到，人类很擅长给东西命名；看到一个名字，就能借助联想记忆唤起相关的概念。一个好名字可以承载已经理解过的知识。程序员于是可以用“事务”“队列”“选课资格”思考，而不必每次都回到它们的全部实现细节。</p>
<p>Steele 本人也是这些抽象工具的重要创造者：他与 Gerald Jay Sussman 共同设计了 <a href="https://standards.scheme.org/r7rs-html5/index.html">Scheme</a>，撰写了 <a href="https://www.cs.cmu.edu/Groups/AI/html/cltl/cltl2.html">Common Lisp: The Language</a>，并参与编写 <a href="https://docs.oracle.com/javase/specs/jls/se7/html/">Java 语言规范</a>。在 1998 年的 OOPSLA 主题演讲 <a href="https://langev.com/pdf/steele99growing.pdf">Growing a Language</a> 中，他甚至让听众亲身经历了一次语言的“生长”：从单音节词出发，逐步定义新词、建立构词规则，再用这套共同词汇表达复杂思想。</p>
</details>
</section>

讲者 Guy Steele 参与设计了 Scheme，也是 Java 语言规范的合著者。老师自己读过 Java 的语言规范和虚拟机规范，这类材料让人知道语言和机器究竟是怎样设计的。1998 年，Steele 在面向对象编程领域的 OOPSLA 大会上作主题报告。讲的时候他已经很有名，题目却是 *Growing a Language*，让一门语言长大。

老师离开投影页，在终端找文章，决定请 Agent 直接打开。两边会话在做不同的事：一边检索书库，列出同名的文字版和 PDF，读文章、整理回答；另一边要求能看到 PDF 本身。阅读器打开，一缩小就能看到十几页纸，再把第一页放大。

<figure class="demo" id="d16" data-time="36:14" title="演讲先从 man 和 woman 讲起">
<img src="assets/screen/d16.webp" width="537" height="65" alt="Steele 的 PDF 开头由 man 引出 woman，再定义 person，而非直接给出一段语言设计术语。" />
<samp>I think you know what a <strong>man</strong> is. A <strong>woman</strong> is more or less like a man, but not of the same sex.</samp>
</figure>

假如你偶然找到这份材料，先看到讲者解释平时不照着稿子念演讲，接下来讲的却是 `man`、`woman`、`person`。这是什么？再往后随便翻几页，全是英语。你很可能就把它关了。老师问大家，你会停下来吗？这次应该停一下。

### 36:40–39:00　这场演讲为什么非得照稿念？

这是一场带表演性质的演讲。讲者说今天必须念稿子，是因为他给自己定了一条极难遵守的规则。

<figure class="demo" id="d17" data-time="37:05" title="模型识别出的特殊演讲规则">
<img src="assets/screen/d17.webp" width="721" height="69" alt="模型在「形式与内容同构」下列出 woman、machine 等例子，写明多音节词需要定义。" />
<samp>形式与内容同构。……遇到双音节以上的词（woman, machine, vocabulary, programming, computer…）必须当场定义。</samp>
</figure>

起步时能自由用的，是单音节的英语词。要引入多音节的词，先得设法用已有词汇把它定义出来。`woman`、`machine`、`vocabulary`、`programming`、`computer`，平常张口就来的词，现在每一个都有引入成本。老师把它比作写藏头诗，或给整篇文章限定一种读音。看似炫技，恰好把要讲的道理演给了听众看。

这种选题和铺陈，在老师看来，跟批量生成的平庸文字很不一样。至少要有人先想到可以这样讲。不过要是今天向 AI 挑战一下，也许它真能只靠单音节的词，写出一篇读起来很流畅的文章。这里的 `language` 有双关：对人来说，词汇一受限，想把复杂的事讲清楚，先得费很大力气铺路。写程序何尝不是这样？

任何编程语言比起英语、比起用户会提出的所有要求，都很小。原因之一是，交给计算机执行的操作得有足够明确的形式语义。把日常语言里的每一个概念都放进去，比如 `woman`，它在这台机器上到底意味着什么操作？反过来说，如果追求最小，一直小下去，又会怎样？

### 39:00–41:09　机器能跑，和人能轻松写，是两回事

老师提了一种极小的语言，看大家的反应，索性在右边窗口问了一句。左边仍然是刚才的演讲导读。

<figure class="demo" id="d18" data-time="39:18" title="只问了介绍一种语言">
<img src="assets/screen/d18.webp" width="355" height="60" alt="右侧给另一会话输入的任务只有一句话，语言名末尾用星号代替。" />
<samp>介绍一下 <strong>brainf***</strong> 语言</samp>
</figure>

本以为模型应该知道这个语言，结果它竟动手写起工具来。可以想象一条纸带，有个读写位置，可以左右移、修改格子里的数、根据值判断。右边先出现了解释器，再出现一长排符号，老师指给大家看，那就是一个 Hello World 程序。

<figure class="demo" id="d19" data-time="39:33" title="解释器跑出的三段输出">
<img src="assets/screen/d19.webp" width="359" height="311" alt="模型调用工具，上方先给出 Hello World! 和回显的 Hello, GenSE!，下方的循环返回字节串中的制表符。" />
<samp>Hello World!<br />--- cat: ,[.,] ---<br />Hello, GenSE!<br />结果：<strong>b'\t'</strong></samp>
</figure>

画面上确实有工具执行的输出：先是 `Hello World!`，再是把输入回显成 `Hello, GenSE!`。另一个小循环把 3 加三次，输出的是值为 9 的字节，显示成 `b'\t'`，并非打印了十进制字符 `9`。**这是读屏补足的区别**。语言可以非常小，也可以跑出结果，人类却几乎读不下去。

实际使用的语言没那么极端。C 已经很好用了，也相当精简。但换到某些任务，精简的代价很明显。没有一般的用户自定义运算符重载，要给不同类型的数据写入队操作，写过不少 C 的同学会懂得麻烦在哪儿。老师又调出 `qsort` 的手册，选中原型。

<figure class="demo" id="d20" data-time="40:32" title="qsort 手册把什么交给了调用者？">
<img src="assets/screen/d20.webp" width="359" height="96" alt="右半屏的 qsort 手册中选中了函数签名，比较器在参数列表末端。" />
<samp>void qsort(… , <strong>int (*compar)(const void [.size], const void [.size])</strong>);</samp>
</figure>

看那个返回 `int` 的比较函数指针。传给比较器的两个东西是什么具体类型，从 `const void` 看不出来。已经给了数组，还要另交元素个数 `n`（常写作 `nmemb`）和单个元素的大小 `size`。老师觉得这个接口实在不好用。语言没有给你足够方便的手段去自定义更高一层的抽象，表达具体意思时，就要反复带上这些细节。绕了一圈，又回到了单音节词的处境。

### 41:09–44:41　小语言和大语言之间，还有一种选择

小语言容易实现、容易移植，却很难把不断冒出来的需求一一填满。一次把大语言全设计好呢？体量大，交付慢，也许还没来得及成功，已经被某个小而不漂亮的语言取代了。C 的成功恰恰和它精简的一面有关。人们喜欢它很接近机器，少好多层额外抽象，几乎什么地方都能移植过去。尤其在编译器主要靠人手写的年代，做一个编译器本身就很复杂。

老师提醒，今天本来就在讲架构。谈到架构，大家容易想到用什么数据库，`Student` 和 `Course` 两个类怎样设计。当然这是架构，但一门语言里应该有些什么，也是在做架构。前面课程讲二维码时，老师就造过一门很小的语言。

演讲给出的出路并不是从大和小里选一个，而是让它能生长。第一节课说希望软件能经得起需求变化。世界会变，你眼下多少能预见一点。只为目前这一份清单做设计，根本没考虑它以后怎么长，未来就可能陷进技术债里。

老师看着模型归纳的老语言举例，说自己还用过 Pascal。从 C 到 C++ 是长出来了，但他不认为每一步都长得好。模板是很有力量的机制；反过来，为了实现后来几个标准才逐步支持的功能，早先有些库把模板用到了很难读懂的程度。拿 Boost 里的某些代码给同学看，光弄明白那是什么就得花很长时间。好机制也可能长出很奇怪的东西。

<figure class="demo" id="d21" data-time="44:12" title="导读自行给出的错误版本号">
<img src="assets/screen/d21.webp" width="721" height="66" alt="模型在建议追问处声称 Java 8 才有泛型。这不是 Java 的版本史。" />
<samp>模型文字（有误）：实际上 Java 直到 2014 年 Java 8 才有泛型</samp>
</figure>

**校注：画面中“直到 2014 年 Java 8 才有泛型”是模型写错了。** Java 5.0 已经引入泛型；Java 8 又有类型推断方面的改进。老师此处讲的是为什么需要泛型，没有把屏幕上的年份当作结论。

回到当年的 Java 建议，模型概括成三种可供人继续使用的工具：泛型、运算符重载、轻量的用户自定义类型。老师解释，没有泛型，造抽象时就像写 C 或早期 Java，到处要自己做强制类型转换；说到一般的用户自定义运算符重载，他的印象是 Java 至今没加。第三项他顺口说现在有了。这里没有具体演示一种 Java 类型，也不能据此把某个现有特性等同于演讲设想的全部语义。

### 44:41–47:19　为什么刷题刷得好，也可能不太想扩展？

读同一篇文章，每个人的偏好不一样，自然会问出不同的问题，得到不同的结果。老师这次把追问收回软件架构。

<figure class="demo" id="d22" data-time="45:08" title="改问能带走什么架构经验">
<img src="assets/screen/d22.webp" width="722" height="185" alt="输入转为软件架构，第一项回答区分今天作出的选择与留待后来作出的选择。" />
<samp>如果我想从这里得到一些<strong>软件架构的启发</strong>，有什么呢？<br />1. 设计「做事的方式」，而不是设计「物」</samp>
</figure>

模型把这次演讲读成一种关于可生长性（growability）的架构主张。屏幕第一条是设计一种做事的方式，而不只设计一个物件。接着老师选中第二条：扩展本身要有一等地位。别人写出来的扩展还应该能和别的东西继续组合。

有份需求清单，全部实现了，这叫正确。可是大家从进大学开始做了大量 OJ 题，很容易被训练成只想把题解掉。题做对了，代码大多不再维护。习惯这种写完就扔的程序，平时不知不觉也会朝这个方向走，少想了软件能否继续扩充。所以这门课想把大家往回拉一点。

<figure class="demo" id="d23" data-time="46:39" title="第三条建议被选中了">
<img src="assets/screen/d23.webp" width="714" height="104" alt="回答高亮「给原语和组合机制，而不是用例清单」，下方以复数、区间等是否内建为例。" />
<samp>3. <strong>给原语和组合机制，而不是用例清单</strong></samp>
</figure>

第三条是给出原语和组合的机制，不只给一张用例清单。可以照着清单一条一条写，也可以跳出来看一遍：这些要求能否分解成少数几个概念？它们是不是这个领域里真正有意义的东西？能不能再组合起来？如果能，也许就找到了比较好的设计。

老师停在这里，不再把模型的回答读到底，切回 Steele 那张投影。刚上大二、大三，读这些东西肯定慢。要从已知知识往外推，起点知道得少，还没建立起计算机科学的核心知识，常有一段很痛苦的时期，读着读着就不懂为什么。老师现在读得快，一方面是已经知道得比较多，另一方面才是有 AI 帮忙整理。好在今天不理解的地方可以接着问。

### 47:19–49:21　如果把一门课的知识拆开重排

翻页很快。先是演讲的要点，再是整张解空间示意图，往前翻到下一张又退回来。老师正在收束刚才的读书方法，并没有停在这两页上逐条念。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">Growing a Language</h4><time class="recording">47:19</time></header>
<div class="slide-copy">
<p class="class-note"><strong>这页在投屏上只一闪而过。</strong>前面读到的是演讲原稿和模型的解读。</p>
<blockquote>
<p>It is good to design a thing, but it can be far better (and far harder) to design a pattern...We should now think of a language design as being a pattern for language designs, a tool for making more tools of the same kind.</p>
</blockquote>
<h5>让听众经历语言的“生长”</h5>
<ul>
<li><span class="aigc">演讲从单音节词开始；多音节词要先定义，或用已说明的构词规则生成。听众亲身经历：先建立词汇，才能表达复杂思想。(<a href="https://langev.com/pdf/steele99growing.pdf">原文，pp. 3–4</a>)</span></li>
</ul>
<h5>使用模式：长程任务中积累的顶级人类智慧</h5>
<ul>
<li>保留 slots、允许以后选择和演化的 design space</li>
<li><span class="aigc">Steele 引用建筑师 Christopher Alexander 的《俄勒冈实验》：预先定死总体规划，会夺走使用者塑造未来的机会。<strong>哪些选择留给后来的人，也是一项设计。</strong> (<a href="https://langev.com/pdf/steele99growing.pdf">原文，pp. 8–9</a>)</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜给未来的使用者留下哪些位置？</summary>
<p>这场演讲的一个关键观点，是设计一个东西固然很好，设计一种允许后来者继续创造的模式，可能更有价值，也更困难。模式规定各部分怎样配合，同时留下可以以后填入的空位。哪些选择现在固定，哪些选择交给未来的使用者，本身就是设计的一部分。语言设计因而不仅是在决定今天有哪些功能，也是在设计人们以后怎样扩充这门语言。</p>
</details>
</section>

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">好的架构：设计解空间</h4><time class="recording">47:22</time></header>
<div class="slide-copy">
<p class="class-note">这张图短暂出现，老师随即转到阅读和学习的讨论。</p>
<h5>固定协作规则，保留局部选择</h5>
<ul>
<li>好的架构不是选出一个解，而是设计<strong>开放需求空间对应的解空间</strong></li>
</ul>
<figure class="art" id="p12-art" title="协作规则固定，后来者选择具体组合"><img alt="开放需求经由架构的约束、接口与组合规则，对应一族可选择、可演化的解" height="720" src="assets/slides/p12.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜为一类变化安排落脚点</summary>
<p>把这个思想放回软件架构，就得到本讲的核心观点：<strong>好的架构不是只选出一个解，而是设计开放需求空间所对应的解空间。</strong> 今天可以确定数据交换的规则，未来仍然允许增加新的处理步骤；今天可以确定业务对象的接口，未来仍然允许更换实现。我们不可能提前猜中所有需求，但可以让一类未来变化有合理的落脚点。</p>
</details>
</section>

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">阅读经典，建立品味</h4><time class="recording">47:28</time></header>
<div class="slide-copy">
<h5>Comment: 有太多宝藏被“埋在”这个快速发展的时代了</h5>
<ul>
<li>海量人类产物 (CSDN、防自学教科书……)、AI slop 在疯狂污染大家的品味</li>
<li>阅读经典是成长必备的道路</li>
<li>我真的很期待一个 “大学毁灭计划”<ul>
<li>所有学校的改进空间都实在太大了</li>
</ul>
</li>
</ul>
<h5>把经典读进自己的设计</h5>
<ul>
<li><span class="aigc">拿自己的系统追问：作者把哪些判断交还给了使用者？这些选择，需要什么共同规则才能彼此兼容？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜经典可以训练什么判断？</summary>
<p>这也解释了为什么经典值得阅读。海量教程、拼凑的经验和 AI Slop 很容易让人习惯于“这样能跑就行”，有些“防自学教科书”又把有用的思想埋在术语里。经典中的许多设计，是顶级工程师在长期工作中反复碰壁后积累下来的判断。读它们，可以帮助我们建立品味：看到一个系统时，能辨认它固定了什么、开放了什么，以及这些决定会把使用者带向哪里。</p>
</details>
</section>

老师的感慨是，发展得这么快的时代反而埋掉了很多宝藏。进了课题组，常听的是最近又发了一篇刷新最好结果的文章，师兄又做了什么最新工作。与此同时，网上大量粗制滥造的文章、读得人无法自学的教材，再加上批量生成的文字，都在影响大家的判断。讲到这里又短短翻回演讲页，随即回到读经典的这一页。

今天只是随手挑了两个例子。同类的好材料可能有成百上千。从本科高年级读到博士毕业，老师自认已经算读得不少，也只读过一小部分，从中得出了一点自己的想法。现在大家却有机会很快接近原作者想说的话，先看到原来的论证，再去判断后来的讲法。

所以他开玩笑说，很期待一个「大学毁灭计划」。比如大一第一门程序设计课，先把知识点全部拆散，暂时不用那本可能就是任课老师写的教科书。把七十、八十、九十年代这些经典里的东西也拆开，再照学习者需要的顺序串起来，为这个人生成一本教材。想想就挺有意思。

## 哪些约定让系统长出了新用途？

### 49:21–51:31　为什么偏偏是文本流？

从 *Growing a Language* 读到「好的架构能够生长」，接下来就问：设计这样一片空间，已经有哪些大家熟悉的例子？第一个自然是 Unix。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">设计解空间：UNIX Philosophy</h4><time class="recording">49:39</time></header>
<div class="slide-copy">
<h5>三条原则</h5>
<ul>
<li>Do one thing and do it well.</li>
<li>Write programs to work together.</li>
<li>Write programs to handle text streams, because that is a universal interface.</li>
</ul>
<h5>精髓是第三条</h5>
<ul>
<li>文本接口统一了人-程序、程序-程序的接口，使用者可以<ul>
<li>自由组合程序</li>
<li>随时检查程序的中间结果</li>
</ul>
</li>
<li><span class="aigc">McIlroy 在 1964 年就提出：像连接花园水管一样连接程序。<a href="https://cm-bell-labs.github.io/who/dmr/mdmpipe.html">原始备忘录</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么文本流有利于组合和排错？</summary>
<p>UNIX 哲学常被概括为三句话：每个程序做好一件事；让程序能够协作；让程序处理文本流，因为文本是一种通用接口。前两条容易赞同，真正让它们落地的关键往往是第三条。没有共同接口，“各自做好一件事”的工具仍可能是一堆无法连接的孤岛。</p>
<p>文本流让人和程序、程序和程序有机会使用同一种接口。一个工具的输出，既可以直接显示给人看，也可以保存到文件，或交给下一个工具。流水线出了问题，我们还能在中间截取结果，看看前一步究竟产生了什么。组合和检查，因而成为日常操作的一部分。</p>
</details>
</section>

一件事情做好，程序之间能合作，用文本流。老师觉得第三条尤其精妙：它把人和程序之间的接口、程序和程序之间的接口统一了。如果拿到手的只是一串二进制字节，人很难直接读。想想前面说的数据库，明知道它好用，看东西时却总像隔着层纱。想马上看一个结果，先得把意思组织成一条 SQL 查询。

人并不喜欢每做一件事都多绕一层。模型倒可以遵守很机械的指令，比如叫它每说完一句话都加一声「喵」。让人自己始终记得这么做，马上就会觉得痛苦。

老师又从课件切到终端，给大家看这次 Agent 搜集、总结的旧材料。Pi 把 Dennis Ritchie 保存下来的那页备忘录归成四点，第一点被选中。

<figure class="demo" id="d24" data-time="51:09" title="Pi 找到的旧备忘录">
<img src="assets/screen/d24.webp" width="716" height="119" alt="模型概述 1964 年内部备忘录，称原文有四条要点。画面下端选中第一条，旁边是花园水管的比喻。" />
<samp>原页四条要点：<strong>像接花园水管一样连接程序</strong>……</samp>
</figure>

像接花园水管一样连接程序，需要加工数据时再接上一段。1964 年已经有人这样想了。后面提到的装载、库的索引等，也让老师联想到动态链接等后来影响很深的设计。**年份校注：**老师回忆管道引入 Unix 时带着「应该是」的保留，说到 1983 年。Ritchie 本人的系统史在 *Pipes* 一节写的是 **1972 年**。这和 McIlroy 在 1964 年留下这条设想又是两件事。

### 51:31–53:29　统一的调用习惯能给用户什么？

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">UNIX：组合需要共同约定</h4><time class="recording">51:37</time></header>
<div class="slide-copy">
<h5>POSIX：命令与进程的公共接口</h5>
<ul>
<li><span class="aigc">参数：短选项、选项参数、操作数；<code>--</code> 结束选项解析（个别工具有历史例外）。<a href="https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap12.html">语法约定</a></span></li>
<li><span class="aigc">数据与诊断分开：<code>stdin</code> 输入、<code>stdout</code> 输出、<code>stderr</code> 诊断；<code>|</code> 默认连接前者的标准输出与后者的标准输入。<a href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html">Shell</a></span></li>
<li><span class="aigc">退出状态单独传递：0 通常表示成功，其他值按工具约定解释；例如 <code>grep</code> 的 1 表示未匹配。<a href="https://pubs.opengroup.org/onlinepubs/9799919799/xrat/V4_xcu_chap01.html">退出状态</a></span></li>
</ul>
<h5>社区实践：让文本成为稳定的数据接口</h5>
<ul>
<li><span class="aigc">简单记录常用“一行一条”、固定字段；复杂结构用 TSV、JSON 等明确格式。</span></li>
<li><span class="aigc">机器模式保持稳定；彩色、进度条、提示语不混入数据流。</span></li>
<li><span class="aigc">分隔符也是协议：文件名可以包含换行，传文件列表可用 NUL 分隔。<a href="https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html">GNU 工具实践</a></span></li>
<li><span class="aigc">排序、字符分类会受 locale 影响；需要可复现规则时可固定 <code>LC_ALL=C</code>。<a href="https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap08.html">POSIX 环境变量</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜参数、输出与分隔符也是接口</summary>
<p>不过，“都是文本”还不足以保证协作。命令行参数怎样区分选项与操作数，数据从哪里输入，诊断信息输出到哪里，成功与失败怎样报告，都需要共同约定。POSIX 的工具语法约定区分短选项、选项参数和操作数，并规定了用 <code>--</code> 结束选项解析的通用规则；具体工具仍可能保留历史例外。标准输入、标准输出和标准错误提供不同通道，Shell 的管道默认把前一个程序的标准输出连接到后一个程序的标准输入。<a href="https://pubs.opengroup.org/onlinepubs/9699919799.orig/basedefs/V1_chap12.html">POSIX 工具约定</a>、<a href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html">Shell 命令语言</a>。</p>
<p>长期的工具实践还形成了一些很有用的习惯：简单记录一行一条，复杂结构选择 TSV、JSON 等明确格式；供机器处理的输出不要随意混入进度条、颜色控制符和“操作成功！”；数据与错误说明分开；退出状态另行表达执行结果。分隔符也是接口的一部分，文件名能包含换行时，就不能假设“按行切开”总能无歧义地还原文件列表。看似琐碎的约定，正是在保护组合的可靠性。</p>
</details>
</section>

Unix 自己也有很多值得挑毛病的地方，甚至专门有书收集这些抱怨。但整个环境逐渐长出了相当统一的语言。命令行参数形状相近，人懂了一批工具，上手另一批就容易。输出也会彼此适应。有了 `sed`、`awk` 这样的常用工具，别的程序写输出时也会朝着便于它们处理、同时便于人看的方向靠。程序出了问题，退出状态可以把消息送给调用它的程序。再加上管道，这几件事放在一起就很有力量。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">UNIX：使用者创造新的用途</h4><time class="recording">52:36</time></header>
<div class="slide-copy">
<h5>现代工具继续扩展组合的边界</h5>
<ul>
<li><span class="aigc"><a href="https://jqlang.org/manual/"><code>jq</code></a>：把 JSON 中需要的字段提取成文本流，API 响应也能进入流水线。</span></li>
<li><span class="aigc"><a href="https://github.com/junegunn/fzf"><code>fzf</code></a>：从标准输入读取候选项，让人选择，再把结果写回标准输出。</span><ul>
<li><span class="aigc">书目 JSON → <code>jq</code> 提取书名 → <code>fzf</code> 人工选择：人的判断也是可组合的一步。</span></li>
</ul>
</li>
<li><span class="aigc"><a href="https://github.com/jordansissel/xdotool"><code>xdotool</code></a>：把窗口搜索、键盘和鼠标操作变成命令（适用于 X11）。</span><ul>
<li><span class="aigc">窗口 ID 列表 → <code>fzf</code> 选择 → <code>xdotool windowactivate</code>：组合出自己的窗口切换器。</span></li>
</ul>
</li>
</ul>
<p><strong>设计者提供了组合的规则，使用者可以创造设计者没有想到的用途</strong></p>
</div>
<details><summary>附录 · 讲义原文｜人在流水线的哪一步参与？</summary>
<p>现代工具继续扩展了这种组合能力。<a href="https://jqlang.org/manual/"><code>jq</code></a> 能把 JSON 中需要的字段提取出来，<a href="https://github.com/junegunn/fzf"><code>fzf</code></a> 能从输入候选中让人交互选择，再输出选中的结果。于是“读取书目数据、提取书名、让人选一本”可以成为一条流水线，人的判断也被安插进程序之间。面向 X11 的 <a href="https://github.com/jordansissel/xdotool"><code>xdotool</code></a> 又把窗口查找、键盘输入、鼠标操作等变成命令接口。将窗口候选交给选择器，再激活选定的窗口，就可以组合出自己的窗口切换工具。</p>
<p>这些工具的作者不必提前设计好每一种书目管理或窗口管理需求。<strong>设计者提供组合的规则，使用者便可以创造设计者没有想到的用途。</strong> UNIX 留给后来者的，不只是若干好用的命令，还有一个可以继续生长的解空间。</p>
</details>
</section>

现在来做一个软件，需要一只「打开文件」的菜单。要么自己实现，要么用操作系统提供的对话框。老师想到学校买的视频编辑软件，印象中它会用自己的界面，也许是为了提供预览。合你的习惯时很好用，不合习惯时也真难用。系统的对话框集成了大部分常用功能，也不见得就是你要的。如果这两套都不喜欢，作为用户还能怎么办？

### 53:29–55:00　给一个没改过的编辑器配自己的打开菜单

Unix 下可以换一种回答。老师切到命令行，先写下 Vim。用 Vim 还是 Emacs？今天不打这场仗。换个更简单的也行。

<figure class="demo" id="d25" data-time="53:32" title="先在命令行里写下 vim">
<img src="assets/screen/d25.webp" width="190" height="25" alt="提示符后输入 vim 和括号中的 fzf，光标留在末尾，尚未运行。" />
<samp>$ <strong>vim</strong> (fzf)</samp>
</figure>

问一句「我有没有 nano」，接着把外面那个名字改成 `nano`，留着括号里的 `fzf`。第一条只在输入行出现，没有先开一次 Vim。这里括号是现场所用 shell 的命令替换写法。

<figure class="demo" id="d26" data-time="53:44" title="把编辑器换成 nano">
<img src="assets/screen/d26.webp" width="190" height="25" alt="同一条命令的前半部分换为 nano，括号中的选择器没变。" />
<samp>$ <strong>nano</strong> (fzf)</samp>
</figure>

执行以后，先出来的不是编辑界面，而是一列文件。光标可以在候选项之间移动，下面有输入位置。这不就得到一个自己配的打开菜单了吗？刚开始停在别的讲次的文件上，接着老师随便挑一个，选中第一讲的 `index.md`。

<figure class="demo" id="d27" data-time="54:08" title="选择器停在第一讲的文件">
<img src="assets/screen/d27.webp" width="194" height="76" alt="候选列表中，p1/lect/index.md 这一行已经反色。" />
<samp><strong>p1/lect/index.md</strong></samp>
</figure>

<figure class="demo" id="d28" data-time="54:11" title="打开的文件名与选择一致">
<img src="assets/screen/d28.webp" width="723" height="64" alt="编辑器顶栏显示 GNU nano 8.4 和 p1/lect/index.md；第一行是 Welcome to GenSE。" />
<samp>GNU nano 8.4　<strong>p1/lect/index.md</strong><br /># Welcome to GenSE</samp>
</figure>

选定以后，顶栏确实变成 GNU nano 和同一个 `p1/lect/index.md`，正文开头是 `Welcome to GenSE`。画面验证到文件已经打开，并没有演示保存修改。选择器产生文件名，shell 把这个结果作为参数交给编辑器。它们不需要事先为对方开发一个专门菜单。

老师切回投影，又退回上一页看共同约定。shell 这门语言、Unix 管道和文本接口放到一起，组合与复用的空间一下子就打开了。操作系统课上他经常说，开始用 Unix，每个人就是程序员。每条命令都是一小段程序，把各自只做好一件事的工具拼起来。今天在一般图形界面里仍很难得到同等的组合能力。GUI 能不能也这样做？老师觉得可以畅想一下。

### 55:00–57:40　把文件藏到表的后面，能换来什么？

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">案例二：关系数据库</h4><time class="recording">55:03</time></header>
<div class="slide-copy">
<blockquote>
<p>A relation model of data as a basis for protecting users of formatted data systems from the potentially disruptive changes in data representation caused by growth in the data bank and changes in traffic. (<a href="https://research.ibm.com/publications/a-relational-model-of-data-for-large-shared-data-banks">E. F. Codd, 1970</a>)</p>
</blockquote>
<h5>把物理世界状态投射到关系数据库中</h5>
<ul>
<li>分离 “数据的理解” 与 “数据在机器中的组织”</li>
<li><span class="aigc">“谁借了哪本书”保持不变，数据页、索引、访问路径可以改变。<a href="https://research.ibm.com/publications/a-relational-model-of-data-for-large-shared-data-banks">Codd 的数据独立性</a></span></li>
</ul>
<h5>在逻辑关系上构建应用</h5>
<ul>
<li>SQL、查询优化器、事务实现使 CRUD 成为标准的软件架构 pattern</li>
<li><span class="aigc">随后发展的关系数据库系统，把“声明要什么”落实为可选择的执行计划。<a href="https://research.ibm.com/publications/system-r-relational-approach-to-database-management">System R (1976)</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜数据独立性保护谁？</summary>
<p>关系数据库提供了另一种影响深远的分离。E. F. Codd 在 1970 年的论文中，希望保护用户，使他们不必因为数据表示方式、数据规模和访问需求变化，就跟着重写对数据的使用方式。关键是把“数据在逻辑上意味着什么”和“数据在机器里怎样组织”分开。<a href="https://research.ibm.com/publications/a-relational-model-of-data-for-large-shared-data-banks">A Relational Model of Data for Large Shared Data Banks</a>。</p>
</details>
</section>

第二个例子是讲过几次的关系数据库。老师读到 Codd 的话：数据越来越多，访问流量也在变化，底层表示可能必须变，怎样把用户从这些会造成破坏的变化中保护起来？直接管理文件，拿到的是很原始的接口。好处是 Unix 一大批工具都能用，坏处是自由到缺少统一管理。

老师做过一段时间的程序合成。只要想合成的程序跟人类世界的数据有关，就绕不开 Codd 1970 年的工作。它在给世界建模。可以用很多张二维表，再加上一批作用在表上的操作来表示数据。比如把两张表做 `join`，就能处理形形色色的数据管理问题。底下怎么存、怎么管、怎样保持可靠，则交给数据库系统。

关系代数往上又有了 SQL。注意，刚说过的 shell、Bash 是语言，SQL 也是语言。一个东西能够生长，往往就会带上一些语义。接口足够灵活时，看上去很像一门编程语言。

在黑板上，老师把两张表画到一起。把这些表看作世界现在的一个状态，经过一次事务（transaction），得到下一个状态。还可以站在一个角度，用查询定义视图（view），得到对这个世界当前状况的一种理解。底下还有查询优化器和不断改进的数据库实现，能把相同的用法带到大得多的规模上。

### 57:40–59:27　表由应用自己定，网络也不替应用作决定

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">关系数据库：现实、关系与存储</h4><time class="recording">57:43</time></header>
<div class="slide-copy">
<h5>同一份数据，支持不同的问题</h5>
<ul>
<li><span class="aigc">记录当前借阅：按读者查“借了什么”，按馆藏查“被谁借走”。</span></li>
</ul>
<figure class="art" id="p18-art" title="小林借走馆藏 B42 这一册书"><img alt="小林的读者号 S17 和《操作系统》的馆藏号 B42 组成一条借阅关系，右侧给出两种物理组织。" height="720" src="assets/slides/p18.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜借阅关系和存放位置如何分开？</summary>
<p>以图书馆为例，现实里发生了“某位读者借走某册书”。系统可以用读者、馆藏和借阅关系表达这个事实。我们既可以问某位读者借了哪些书，也可以问某册书被谁借走；这些问题都建立在同一组逻辑关系上。底层究竟采用哪种索引，记录放在哪个数据页，执行查询时先扫描哪张表，则属于另一个层次。</p>
<p>在这一抽象之上，SQL 用声明式查询描述要得到什么结果，查询优化器选择具体执行方案，事务机制组织需要作为一个整体处理的读写。由此，创建、读取、更新、删除，即 CRUD，成为大量业务系统的共同骨架。一个程序员可以把精力放在课程和选课关系上，不必先写一个磁盘存储系统。</p>
<p>这里同样存在开放空间：数据库设计者没有提前列出全世界的图书馆报表、商城查询和教务统计，却提供了表达关系、约束和查询的规则。用户可以在其上提出新的问题，底层也可以改进存储与执行方式。逻辑关系稳定下来，双方就获得了一定程度的独立演化能力。</p>
</details>
</section>

<figure class="demo" id="d29" data-time="57:48" title="关系、事务和视图在同一张黑板上">
<img src="assets/screen/d29.webp" width="270" height="122" alt="两张表中间画着连接符，整个状态圈外分别写出 Tx 和 View。" />
<samp>板书：状态、<strong>Tx</strong>、<strong>View</strong></samp>
</figure>

图书馆藏书、学籍管理、财务、在线商城的订单，多少现实中的事情因此可以信息化。它抽出来的是实体之间的逻辑关系。关系理清楚，系统就有了可落脚的表示。妙处还在于，数据库只给你表、操作以及定义模式的办法，至于这个应用的 schema 究竟应该是什么，由你来定。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">案例三：The Internet</h4><time class="recording">58:20</time></header>
<div class="slide-copy">
<h5>手机与数据中心如何通信：<span class="aigc"><a href="https://www.rfc-editor.org/rfc/rfc1122.html">TCP/IP 分层</a></span></h5>
<figure class="art" id="p19-art" title="多跳链路和端到端传输"><img alt="以 HTTPS over TCP 为例，手机与数据中心的协议栈通过地球上的多跳链路通信" height="720" src="assets/slides/p19.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜手机怎样跨网络访问服务？</summary>
<p>Internet 把类似的思想带到了全球通信中。以手机通过 TCP 访问 HTTPS 服务为例，应用提出请求，安全与传输协议处理相应的数据，IP 层组织跨网络传递，链路层负责相邻设备之间的传送。请求经过多个网络到达数据中心，接收端再逐层处理。应用不必知道途中每一段链路使用什么硬件，也不必为每一次物理路径变化重新设计业务逻辑。</p>
</details>
</section>

投影在图书馆和互联网之间来回了一下。第三个例子就在教室里：老师为什么能站在这里上课，同时向外推流，拿手机又能看到推流的结果和弹幕？屏幕短暂切到录制窗口，预览里套着自己的画面，又经过终端，回到网络图。这里没有把手机弹幕另投上来。

把世界连在一起，也是一种能生长的架构。它替上层解决一部分问题。比如应用选择 TCP，就可以在连接的两个端点间使用可靠的字节流，而不必每个应用从头处理传输细节。至于字节流上跑哪一种应用，不要事先替它规定死。

### 59:27–1:01:00　互联网究竟答应做哪件事？

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">Internet：在持续变化中演化</h4><time class="recording">59:31</time></header>
<div class="slide-copy">
<p><a href="https://www.rfc-editor.org/rfc/rfc1958.html">RFC 1958: Architectural Principles of the Internet</a> (1996)</p>
<blockquote>
<p>In searching for Internet architectural principles, we must remember that technical change is continuous in the information technology industry.</p>
</blockquote>
<h5>做好“数据传输”这一件事</h5>
<ul>
<li>Telnet → ssh</li>
<li>FTP/HTTP/... → HTTPS <span class="aigc">（许多常见用途的迁移）</span></li>
<li>SMTP/IMAP 一直到今天还在使用</li>
</ul>
<h5>在共同规则之上，持续更换局部</h5>
<ul>
<li><span class="aigc">RFC 用城市作比喻：街道与建筑逐步更新，城市仍持续运转。</span></li>
<li><span class="aigc">少量合作规则，可以生成庞大、多样、不断演化的技术空间。<a href="https://www.rfc-editor.org/rfc/rfc1958.html#section-1">RFC 1958 §1</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜协议变化，协作仍在</summary>
<p>1996 年的 <a href="https://www.rfc-editor.org/rfc/rfc1958.html">RFC 1958：Architectural Principles of the Internet</a> 开篇就强调，信息技术一直在变化，因此不能把架构理解为一张永远不变的施工图。文中用城市作类比：街道和建筑不断改建，城市仍然继续运转。共同的协作规则，使局部替换和整体延续能够同时发生。</p>
<p>从用途看，远程登录逐渐从 Telnet 转向 SSH，许多文件传输和信息访问场景转向 HTTPS，电子邮件则延续了 SMTP、IMAP 等协议体系。应用在变化，安全要求在变化，承载它们的基础通信能力仍然可以继续服务。这里的“做好数据传输这一件事”，是说基础设施应提供足够通用的通信抽象，让上层应用有自己的演化空间。</p>
</details>
</section>

老师推荐去读 RFC 1958，又打开模型对这份文档的整理。标题是 *Architectural Principles of the Internet*，1996 年 6 月。屏幕把它标成 Informational，是对当时设计原则的说明。

<figure class="demo" id="d30" data-time="59:51" title="RFC 1958 在模型眼里是什么？">
<img src="assets/screen/d30.webp" width="719" height="198" alt="Pi 标明文档类别为 Informational，列出目标、工具与端到端这三项。" />
<samp>RFC 1958 — Architectural Principles of the Internet（IAB，1996 年 6 月，Informational）<br />connectivity　／　IP　／　end-to-end</samp>
</figure>

里面有句很适合今天这堂课的话：唯一看来能长久不变的，就是变化本身。要承载这个世界的变化，先问网络要做的那一件事是什么。答案是 connectivity，让端点能连起来。上面会长出多少应用，网络不需要知道。今天有些数据中心仍在使用 TCP/IP；真要专门在 GPU 之间搬数据，也可能选用更适合的协议。

<figure class="demo" id="d31" data-time="1:00:34" title="选中端到端论证">
<img src="assets/screen/d31.webp" width="718" height="59" alt="高亮段落将端到端功能与网络中的数据报转发分开，并提到 fate-sharing。" />
<samp>模型用语：<strong>fate-sharing</strong>……网络内部状态必须自愈、最小化</samp>
</figure>

老师选中端到端那一段。网络内部着重传数据报，端到端的事情留给端点。这并不意味着传输层已经无事可做。TCP 要考虑拥塞控制、连接的管理，链路出了问题，到什么时候才判定这条连接真的中断？这些界面以内还有非常重要的设计，其他的事情则能交给别人。

### 1:01:00–1:03:38　街道还通着，街上的建筑早换了几轮

回到投影，老师讲自己读书时的上网经验。那时没有今天这么普及的 HTTPS，很多网页用的是明文 HTTP。上南京大学小百合 BBS，会用 Telnet。以今天的安全要求看，这种方式已经不合适，远程登录有了 SSH。

以前在校园网传文件，FTP 有一样非常实在的好处：支持断点续传。网络不稳，或者下到一半不得不停，下次还能接着来。后来基本协议的安全性不够，虽然也可以加安全扩展，但开发软件变容易了，许多需要的能力可以直接放到一个通过 HTTPS 访问的服务接口里。

于是 HTTPS 在许多服务之间又像是更上一层的公共接口。今天出了本机去调用另一家服务、访问微服务，经常就在用这一层。上面还会形成 REST 风格的约定，不是非得一条不差地遵守，却又方便大家在上面做新东西。好比一座城市，先有了四通八达的交通网，建筑物可以一座座更换，城市还在继续运转。

为什么上大学要学这些课？当然要学具体技术。真有一天断了网，想写条 SQL，自己得有概念，能对着手册把它写出来。另一面是看这些经受住时间考验的东西，为什么能成为经典。尤其从今天这个角度，看一种设计怎么在变化之中仍然撑得起一整个生态。

## 从数据库里的世界，到浏览器里的世界

### 1:03:38–1:07:04　如果回到 1998 年，给学校做一套系统

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">Systems：每一轮浪潮的新抽象</h4><time class="recording">1:03:44</time></header>
<div class="slide-copy">
<h5>为通用应用搭建抽象层</h5>
<ul>
<li>刚才三个都是 “Systems”，是为了支撑通用应用做的抽象层</li>
</ul>
<figure class="art" id="p21-art" title="从兼容机器家族到声明式集群管理"><img alt="计算浪潮中的代表系统：从 System/360、UNIX、Smalltalk 到 Web、Android 和 Kubernetes，以及它们提供的抽象" height="580" src="assets/slides/p21.webp" width="1280"/></figure>
<p><span class="aigc">史料：<a href="https://www.ibm.com/history/system-360">IBM</a> · <a href="https://cm-bell-labs.github.io/who/dmr/hist.html">UNIX 原作者</a> · <a href="https://ics.uci.edu/~jajones/INF102-S18/readings/11_KaySmalltalkHistory.pdf">Alan Kay</a> · <a href="https://home.cern/science/computing/the-birth-of-the-web/short-history-web/">CERN</a> · <a href="https://android-developers.googleblog.com/2008/09/announcing-android-10-sdk-release-1.html">Android</a> · <a href="https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/">Kubernetes</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜从基础平台转向应用</summary>
<p>UNIX、关系数据库和 Internet 都属于支撑通用应用的系统。它们的价值不仅是自己解决了多大的问题，还在于它们让多少别的问题变得可以解决。操作系统、图形交互系统、Web 平台乃至移动平台，每一轮计算浪潮中都能看到这种抽象层的力量。接下来，把视线从这些基础设施移到具体客户的软件：一个教务系统，又应该怎样组织？</p>
</details>
</section>

刚才看的是支撑应用的通用系统。底下这一层要在漫长的演化中活下来，抽象得做得特别好。老师沿图往后数：IBM System/360、Unix、面向对象的语言、互联网、Android，再到云原生的 Kubernetes。Android 也许还会另外拿一堂课来讲。可这里毕竟是生成式软件工程课，面向具体客户需求的软件呢？

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">如果是面向客户需求的软件呢？</h4><time class="recording">1:04:24</time></header>
<div class="slide-copy">
<h5>操作系统、CRUD 数据库、Internet 连接了服务器和世界</h5>
<ul>
<li>最直接的想法：每个页面就是一个 SQL Transaction<ul>
<li>就可以支持在线商城、社交网络、教务系统……</li>
<li><span class="aigc">选课请求：读课程 → 检查能否选 → 写选课记录 → 返回页面</span></li>
</ul>
</li>
</ul>
<h5>业务代码应该放在哪里？</h5>
<ul>
<li><span class="aigc">学生选课页、管理员补选页，都要遵守课程容量限制</span></li>
<li><span class="aigc">把规则复制到每个页面，改一次规则就得找遍所有入口</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一次请求能不能只靠一组数据库操作？</summary>
<p>有了操作系统、数据库和网络，最直接的 Web 应用思路就是：一个页面对应一段请求处理，背后执行一组数据库操作。学生点击选课，服务器读取课程信息，检查条件，写入选课记录，再返回页面。把其中需要保持一致的数据库读写放进事务，一个朴素的业务流程就能工作起来。</p>
</details>
</section>

操作系统有了，上面能用数据库，还能接入互联网，地基已经打好，教务系统、图书管理系统这一类业务系统可以登场了。设想回到 1998 年或者 2000 年，要给学校、企业设计一套软件。手里有这些东西，最直接的想法是什么？给每个页面、每项功能配上相应的数据库操作。

物理世界里的过程已经投射到信息世界里，分解成许多表。上面说过，事务驱动状态改变。这时就能把需求接上去看：构建一套业务系统，把需求拆成不同的需求点，改变状态的那些点落实成一次次事务。同时对当前状态还可以提供许多视图。数据库视图其实也是查询。比如老师想知道哪些学生选了这门生成式软件工程课，就写一条 `SELECT`，从当前状态中切出自己想看的一片，再把它显示在什么地方。

老师在两页之间前翻、退回，一边把这一组关系画到黑板上。从同一份状态向外，既能看到好几条改变它的路径，也能看到不同的观察角度。

<figure class="demo" id="d32" data-time="1:07:01" title="从一组事务向外提供不同视图">
<img src="assets/screen/d32.webp" width="191" height="121" alt="黑板正中圈起了两张表，一侧引出 view，另一侧的 Tx 连向多条操作。" />
<samp>板书：view　／　Tx</samp>
</figure>

如果每项需求大致能落到一次事务或者一次查询上，这个架构相当好用。操作系统、数据库、互联网都已经就位，再遇上刚才 OOPSLA ’98 所处的那个 Java 如日中天的年代，一大批应用就能这样做出来。

### 1:07:04–1:09:07　你平时怎么拼一段提示词？

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">Java Web：直接在 HTML 里写代码</h4><time class="recording">1:07:10</time></header>
<div class="slide-copy">
<h5>Java Web 浪潮 (1990s 后期)</h5>
<ul>
<li>Java Virtual Machine: Write once, configure everywhere 😁</li>
<li>自动内存管理，程序员的救星</li>
</ul>
<h5>页面模板：让 HTML 留在 HTML 里</h5>
<ul>
<li><span class="aigc"><a href="https://www.php.net/manual/en/history.php.php">PHP/FI 的前身 (1995)</a>、<a href="https://news.microsoft.com/source/1996/12/10/microsoft-ships-internet-information-server-3-0/">ASP (1996)</a> 已探索在页面里嵌入服务器端脚本</span></li>
<li><span class="aigc">Servlet：在 Java 中输出 HTML；<a href="https://docs.oracle.com/cd/E13222_01/wls/docs45/classdocs/API_jsp.html">JSP 1.0 (1999)</a>：在 HTML 中嵌入 Java</span><ul>
<li><span class="aigc"><a href="https://docs.oracle.com/cd/B32110_01/web.1013/b28961/genlovw.htm">JSP 由容器翻译成 Servlet</a>：改变的是编写方式</span></li>
</ul>
</li>
<li><span class="aigc">页面结构清楚了，业务逻辑也很容易“顺手”写进页面</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜页面为什么要写成模板？</summary>
<p>20 世纪 90 年代后期的 Java Web 浪潮，让这类应用开发变得普及。虚拟机提供了跨平台的运行基础，自动内存管理解救了许多需要手工管理内存的程序员。当然，部署配置又贡献了新的复杂性，于是“Write once, run anywhere”也被调侃成了“Write once, configure everywhere”。</p>
<p>页面生成还有一个很实际的问题：如果在 Java 代码里一行行输出 HTML，页面结构很快就会淹没在字符串拼接里。JSP 把这个关系反了过来，允许在 HTML 模板里嵌入服务器端代码，容器再把页面翻译成 Servlet 执行。早期写法使用脚本片段和表达式，之后又引入表达式语言与标准标签，让循环展示用户列表之类的工作更接近模板描述。<a href="https://docs.oracle.com/cd/B32110_01/web.1013/b28961/genlovw.htm">Oracle 的 JSP 说明</a>。</p>
</details>
</section>

在 HTML 里带代码，背后有一个今天同样好用的想法，叫模板语言。老师没有先去写网页，反而问大家：有没有自己写过 AI 应用，需要定制一段提示词？你们怎么拼？

想象先写 `PROMPT = A + B + C`。当然可以。老师从投影切到一个没有文件名的编辑窗口，直接从 `A + B` 接上一大块三引号文本，用一行又一行省略号代表很长的提示词，写到中间再插入一个 `D`，然后又接下一大块。读到后半截还记得开头在说什么吗？

<figure class="demo" id="d33" data-time="1:08:09" title="一条被拆成几截的提示词">
<img src="assets/screen/d33.webp" width="179" height="324" alt="无标题编辑缓冲区里，PROMPT 从 A、B 和多行字符串拼起，中途又插入了 D。" />
<samp>PROMPT = A + B + &quot;&quot;&quot;<br />…<br />&quot;&quot;&quot; + &#92;<br />　<strong>D</strong> + &#92;<br />&quot;&quot;&quot;</samp>
</figure>

老师反问，真会想这样写吗？随后用 `:q!` 退出，这只是现场写给大家看的反例，没有运行。换成模板，整段话可以照原来想说的顺序写，「你是……」后面需要哪一部分，就把名为 `instructions` 的位置留在那里。渲染时把值传进去，文字就补到相应位置。又是一门有语义、能扩展的语言。Python 里可以用 Jinja2，今天的日期需要变，也可以作为参数传入，不必拆成一串很难维护的 Python 表达式。

这样的办法并不始于 Java。PHP、ASP 那个时候已经在探索怎样把服务端脚本嵌进页面里。

### 1:09:07–1:10:48　数据拿到了，怎样把一组人排到网页上？

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">JSP：从 Java 片段到表达式与标签</h4><time class="recording">1:09:10</time></header>
<div class="slide-copy">
<p class="class-note">这是模板的写法示例，课堂没有运行这段 JSP。</p>
<h5>同一张页面，两代写法</h5>
<ul>
<li><span class="aigc"><code>&lt;% ... %&gt;</code> / <code>&lt;%= ... %&gt;</code>：执行 Java / 输出表达式</span></li>
<li><span class="aigc"><a href="https://jcp.org/en/jsr/detail?id=52">JSTL 1.0 (2002)</a> 提供标准标签与 EL；<a href="https://jcp.org/en/jsr/detail?id=152">JSP 2.0 (2003)</a> 将 EL 纳入页面语言</span></li>
</ul>
<pre><code class="language-jsp">&lt;%@ page contentType="text/html;charset=UTF-8" %&gt;
&lt;%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %&gt;
&lt;html&gt;&lt;body&gt;
    &lt;% String msg = "Hello, JSP!"; %&gt; &lt;!-- Scriptlet --&gt;
    &lt;h1&gt;&lt;%= msg %&gt;&lt;/h1&gt;
    &lt;ul&gt;
        &lt;c:forEach var="user" items="${users}"&gt; &lt;!-- JSTL + EL --&gt;
            &lt;li&gt;${user.name}&lt;/li&gt;
        &lt;/c:forEach&gt;
    &lt;/ul&gt;
&lt;/body&gt;&lt;/html&gt;
</code></pre>
<ul>
<li><span class="aigc"><strong>换成标签，不会自动得到 MVC：业务规则仍需要独立的归属。</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜换用标签能解决规则重复吗？</summary>
<p>这在当时是非常直接、实用的改进：页面仍然长得像页面。但“能直接写进去”，也意味着业务规则很容易被顺手塞进页面。学生选课页检查一次课程容量，管理员补选页再写一次，批量导入又补一份。以后修改容量规则，就要找到所有入口。如果漏掉一个，页面看起来都正常，业务却开始自相矛盾。把脚本改成标签，也不会自动解决这种职责混杂。</p>
</details>
</section>

老师在同一个代码框里指了两种写法。前面是直接把 Java 代码嵌进 HTML，定义了 `msg`，再把这条消息放到标题的位置。选区往下拉，圈住从列表开始到 `c:forEach` 结束的一段：拿 `users` 逐个循环，每次把这个用户的名字排进一个列表项。今天看 Jinja2，也会碰到这种能力。

这使得以数据库为中心的应用一下子好写了很多。一个页面要用的数据，可以在一次事务里取出来，放进列表或映射，再由模板把这些数据投射成 HTML。HTML 这里还有个很好的分工：DOM 树是一回事，样式是另一回事。用 CSS 给不同元素安排样式，就能排出非常多的界面。某个地方放按钮，另一个地方放代码生成的动态内容，信息系统就能搭起来。图书管理之类的软件为什么曾集中涌现，也就好理解了。

老师在模板、页面事务和下一张图之间又翻了几次。把一次用户操作怎样改动数据、怎样看到结果这两件事放在一起，就可以接到一个很重要的模式：MVC。

### 1:10:48–1:12:45　两页纸里的 Model、View 和 Controller

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">MVC：让不同的变化各有归属</h4><time class="recording">1:10:53</time></header>
<div class="slide-copy">
<h5>Separation Of Concerns</h5>
<ul>
<li><a href="https://jyywiki.cn/GSE/2026/p7/1979-12-MVC.pdf">Models–Views–Controllers (1979)</a>: Separation of concerns</li>
<li><span class="aigc">最初面向交互式界面：同一个业务对象，可以有不同的展示和操作方式</span></li>
</ul>
<h5>教务系统的标准架构</h5>
<ul>
<li>Model：封装数据、状态和业务逻辑<ul>
<li><span class="aigc">课程、选课记录、容量与冲突规则；不只是数据库里的几张表</span></li>
</ul>
</li>
<li>View：展示界面</li>
<li>Controller：接收用户输入，协调 Model 和 View</li>
<li><span class="aigc">课表从列表换成周历，主要改 View；选课限制变化，主要改 Model</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜MVC 的三个问题</summary>
<p>MVC，即 Model–View–Controller，提供了关注点分离的思路。它在 <a href="https://jyywiki.cn/GSE/2026/p7/1979-12-MVC.pdf">1979 年的早期设计</a>中面向交互式界面，后来又在 Web 应用中形成了不同的具体组织方式。我们可以用三个问题来理解它：系统知道什么、怎样展示这些知识、怎样接收和解释用户的操作？</p>
<p>Model 封装数据、状态与业务规则；View 负责展示；Controller 接收输入并协调后续处理。在教务系统里，Model 包括课程、选课记录，以及容量和时间冲突等规则，并不只是数据库表的另一个名字。Controller 把一次“选课”请求转交给相应业务操作，View 则把成功结果或失败原因呈现出来。</p>
</details>
</section>

既然刚才在读原文，MVC 的也拿出来读读。老师给 Pi 一条读本地 PDF 的要求。它找到文件，整理出了中文说明，还归纳了模型、视图、控制器的分工。但有了一段回答，不等于把原文摊开给全班看。于是又补一句，明确让它用 Evince 打开。

<figure class="demo" id="d34" data-time="1:11:10" title="读文件和打开阅读器是两件事">
<img src="assets/screen/d34.webp" width="722" height="161" alt="模型刚总结完 MVC，老师补了一条 open it with evince；底部仍显示 Working。" />
<samp>模型小结：模型不关心 UI，视图不碰输入，控制器不替视图作图<br />追问：<strong>open it with evince</strong><br />界面：Working</samp>
</figure>

这时底下还是 `Working`。过了一会儿，真正的 PDF 才在投影里打开。老师先说了 1972，随即改口：**1979 年**，很短，只有两页。

<figure class="demo" id="d35" data-time="1:11:19" title="1979 年原稿从知识讲模型">
<img src="assets/screen/d35.webp" width="478" height="205" alt="阅读器显示 Models–Views–Controllers 原稿，Models 段有删除线，并要求模型节点处于同一个问题层次。" />
<samp><strong>Models represent knowledge.</strong></samp>
</figure>

第一句就说，模型代表知识。把它放到今天这个问题上，系统对当前世界知道些什么？谁选了什么课，有哪些订单。再往下，View 是模型的一种可视表示。按老师接下来采用的说法，我看见的东西是状态的函数，最好是纯函数。你不希望因为看了一眼，世界就被改变了。

真要操作这个世界，就需要 Controller。它把用户和系统接起来。老师往下读原文，选中了 `user output` 所在的位置。

<figure class="demo" id="d36" data-time="1:12:07" title="从用户的角度读 input 和 output">
<img src="assets/screen/d36.webp" width="470" height="125" alt="控制器段落在 user output 附近有蓝色选区；前文说的是向用户提供输入。" />
<samp>It provides the user with <strong>input</strong> …<br />It provides means for <strong>user output</strong> …</samp>
</figure>

读这两句要留意站在哪一边。把有关视图安排到屏幕上，给**用户**提供输入；给出菜单等下命令、给数据的办法，才是让**用户**有办法输出。控制器接收这些命令，再把它们翻译成系统能处理的消息。

老师把它接回刚才的事务图：有些需求点能修改状态，就把它们翻译成事务；用户看到的东西，则是这个状态的一种投射。教务系统的课程、选课记录等放进模型，页面负责显示，用户点按钮、在输入框操作，由控制器接过来协调后续处理。这是老师用 Web 业务解释的分工。原稿还谈到视图可以向模型提问、发送消息，不能把课堂的纯函数类比当成 1979 年文稿逐字规定的实现。

### 1:12:45–1:14:42　数据库一点没变，画面怎么变了？

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">MVC：一次选课请求</h4><time class="recording">1:12:50</time></header>
<div class="slide-copy">
<h5>Web MVC 中的业务流程与界面</h5>
<ul>
<li><span class="aigc"><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/sequence.html">请求处理</a>：Controller 组织请求，Model 执行业务规则，View 呈现结果</span></li>
</ul>
<figure class="art" id="p26-art" title="一次选课请求在 Web MVC 中怎样往返"><img alt="学生请求选课，控制器确认身份并调用业务模型，模型在事务中检查并写入，返回结果经模板显示。图中余量从 1 变为 0。" height="620" src="assets/slides/p26.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜改界面、改规则和增加入口</summary>
<p>这样，课表从列表换成周历，主要牵涉展示方式；选课限制变化，主要牵涉业务规则；新增管理员补选入口，则应复用已有业务能力，并显式表达它与普通选课不同的授权规则。真正重要的是变化有了归属。同一项业务决定无需散落在每个页面里，理解界面时也不必同时展开所有数据库和业务细节。</p>
</details>
</section>

哪里还有问题？如果拿到一张 HTML 页面，每点一次按钮，就从服务器把整页刷新一遍，刚才那个模型说得通。可看看现在的界面，里面有大量东西，状态根本不在刚才说的那个 Model 里。老师短暂翻到下一页，又回来指着这张图问。

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">把 ViewState 也当成 Model</h4><time class="recording">1:13:21</time></header>
<div class="slide-copy">
<h5>同一份业务数据，不同的界面</h5>
<ul>
<li><code class="language-math math-inline">\mathrm{View} = \mathrm{render}(\mathrm{Model}, \mathrm{ViewState})</code></li>
<li>但有一个割裂的地方：ViewState 通常不会进入业务数据库<ul>
<li>展开的菜单、hover 的 Element、……</li>
</ul>
</li>
<li><span class="aigc">课程数据没变，只改筛选词 <code>query</code>，显示的列表就变了</span></li>
</ul>
<h5>为什么不把 ViewState 也当成一个 Model 呢？</h5>
<ul>
<li><span class="aigc"><a href="https://martinfowler.com/eaaDev/PresentationModel.html">Presentation Model (Fowler, 2004)</a>：将界面状态与行为从具体控件中提取出来</span></li>
<li><span class="aigc"><strong>是否持久化，与是否值得建模，是两件事。</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜不进业务数据库的状态</summary>
<p>不过，仅有业务数据，还不足以决定用户看到的界面。同一份课程列表，搜索框里的关键词不同，显示的课程就不同；展开哪个菜单、选中了哪一行、鼠标停在哪个元素上，也都会改变界面。这些信息通常不进入业务数据库，却仍然是程序需要管理的状态。</p>
<p>因此，我们可以把界面写成一个概念上的关系：<code>View = render(Model, ViewState)</code>。其中 <code>ViewState</code> 表示界面自身的状态。是否需要持久保存，与是否值得认真建模，是两件事。如果把这部分信息藏在各个控件和事件回调里，程序员仍然要记住“点这里之后，要顺手改那三个地方”。</p>
</details>
</section>

比如菜单可以随时展开。再比如页面上已经有这门课的学生名单，我要找某个名字或者某个学号。老师吐槽教务系统有时把搜索也做成了一次数据库请求，得先填搜索框，再按搜索，再等结果回来。

可要是整个列表已经给我了，我只想在这批人里过滤一下呢？既不修改业务数据，也不必再查一次。画面却要变。还有一些更临时的变化，鼠标经过一个元素，它应该亮起来。这些东西也有状态，显然不应该为了鼠标移过一下就往数据库里写一条记录。

既然如此，为什么不能把视图本身的状态，也当成一个模型来处理？从这个问题出发，就走到了 MVVM。

### 1:14:42–1:17:29　先写一个没有副作用的界面函数，代价是什么？

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">MVVM：让界面绑定状态</h4><time class="recording">1:14:49</time></header>
<div class="slide-copy">
<h5>用 Vue 理解 ViewModel</h5>
<ul>
<li><span class="aigc">Model：课程数据；View：筛选框与课程列表</span></li>
<li><span class="aigc">ViewModel：筛选词 <code>query</code>、派生列表 <code>visibleCourses</code> 及相关行为</span></li>
<li><span class="aigc">用 <code>ref</code> 保存 <code>query</code>，用 <a href="https://vuejs.org/guide/essentials/computed.html"><code>computed</code></a> 描述列表怎样依赖它</span></li>
</ul>
<h5>绑定关系写一次，变化由框架追踪</h5>
<ul>
<li><span class="aigc"><a href="https://vuejs.org/guide/essentials/forms.html"><code>&lt;input v-model="query"&gt;</code></a> 封装了两条连接：</span><ul>
<li><span class="aigc">状态 → 控件：<code>:value="query"</code></span></li>
<li><span class="aigc">输入 → 状态：<code>@input="query = $event.target.value"</code></span></li>
</ul>
</li>
<li><span class="aigc">只保存 <code>query</code> 等必要状态；<code>visibleCourses</code> 从课程与筛选词派生，避免手工同步两份状态</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜筛选词、派生列表与双向绑定</summary>
<p>MVVM，即 Model–View–ViewModel，把面向展示的状态和行为进一步组织成 ViewModel。用课程筛选理解它很直观：原始课程数据是一部分状态，筛选词 <code>query</code> 是另一部分，当前可见课程 <code>visibleCourses</code> 则由二者共同决定。我们应描述这个依赖关系，让框架维护展示结果。</p>
<p>Vue 提供了一种实现这种思路的方式：用响应式状态保存筛选词，用 <code>computed</code> 表达“可见课程由课程列表和筛选词计算而来”。计算属性会追踪它读到的响应式依赖，并在相关依赖变化时更新结果。这样，就不必在每个输入事件里手工维护另一份可见课程列表。<a href="https://vuejs.org/guide/essentials/computed.html">Vue 计算属性</a>。</p>
<p>输入框与筛选词之间又有两条连接：状态决定输入框显示的值，用户输入反过来更新状态。Vue 的 <code>v-model</code> 把这两条连接包装起来。所谓双向绑定，落实到这里就是明确的值传递和输入事件处理，并不意味着所有数据都可以随意双向流动。<a href="https://vuejs.org/guide/essentials/forms.html">Vue 表单输入绑定</a>。</p>
</details>
</section>

老师看了一眼时间，还有一点时间，来比较两种相关的设计。Vue 和 React 两张投影来回切了几次。他先声明不想引发框架之争，自己偏向 React。Vue 对开发者相当直观，写过一点前端的人很快就能上手；他喜欢 React 的一点是，能把刚才的想法保留得更纯粹一些。

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">React：用状态快照描述界面</h4><time class="recording">1:15:25</time></header>
<div class="slide-copy">
<h5>每次 Render 都描述“此刻应该显示什么”</h5>
<ul>
<li><span class="aigc"><code>const [query, setQuery] = useState('')</code>：状态与更新入口</span></li>
<li><span class="aigc">组件根据本轮 <code>query</code> 筛选课程、返回 JSX；<a href="https://react.dev/learn/thinking-in-react">派生列表不必另存为 State</a></span></li>
<li><span class="aigc"><a href="https://react.dev/learn/state-as-a-snapshot"><code>setQuery</code></a> 请求下一次渲染，本轮拿到的状态仍是原来的快照</span></li>
</ul>
<h5>同一个输入框，显式连接事件与更新</h5>
<ul>
<li><span class="aigc">状态 → 控件：<code>value={query}</code></span></li>
<li><span class="aigc">输入 → 更新：<code>onChange={e =&gt; setQuery(e.target.value)}</code></span></li>
<li><span class="aigc"><a href="https://react.dev/reference/react-dom/components/input">受控输入框</a>：事件 → 更新状态 → Render → 界面</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么本轮渲染仍读到旧值？</summary>
<p>React 采用另一种表达方式：组件根据当前的属性与状态描述界面，用户事件通过状态更新函数请求下一次渲染。对于相同的筛选功能，可以用 <code>useState</code> 保存 <code>query</code>，在渲染时从课程列表和 <code>query</code> 计算出可见课程。既然列表能够从现有数据算出来，就没有必要再给它安排一份独立的 State。<a href="https://react.dev/learn/thinking-in-react">Thinking in React</a>。</p>
<p>React 的状态还可以理解为每次渲染拿到的一份快照。调用 <code>setQuery</code> 请求更新，不会把当前这次渲染已经得到的变量立即改掉；下一次渲染会使用新的状态。这使得“某次界面是由哪些输入算出来的”更容易说清楚。<a href="https://react.dev/learn/state-as-a-snapshot">State as a Snapshot</a>。</p>
</details>
</section>

网页可以看成对业务数据的一个投影，网页自身又有一些能随时改变的状态。哪个元素现在被鼠标悬停了？搜索词 `query` 现在是什么？它对应着文本框，输入框和这个值有联系，Vue 当然也能绑定。沿这个方向想下去，能不能直接写一个函数，把 DOM 树算出来？

老师画到一半，发现刚才写数据库的地方已经擦掉了，又把关系接回来。设想把此刻决定界面的所有状态交给一个没有副作用的函数，算出整个 DOM 树。能不能做？当然能。但性能问题马上来了。页面上可能有几万个元素，在搜索框敲一个字符，难道要不分青红皂白，把整套东西重做一遍？

<figure class="demo" id="d37" data-time="1:17:21" title="界面自身的状态也要有地方放">
<img src="assets/screen/d37.webp" width="210" height="129" alt="黑板上方的 DOM 旁画出一组界面内容，下方另有 db 和多条事务路径。" />
<samp>板书上方：<strong>DOM</strong>；下方：<strong>db</strong></samp>
</figure>

于是框架内部做了大量工作，老师提到虚拟 DOM。你按框架给的模型声明有什么状态、状态怎么变，其余的更新工作让框架接过去。这里讨论的是把界面写成状态的函数，不能由此推出每次按键都会把真实 DOM 的每个节点拆掉重建。

### 1:17:29–1:19:04　从两个方向读同一个输入框

翻回 Vue 那页，老师换了个比喻：它更像是帮你建起一张依赖关系图。写输入框和状态之间的绑定，框架记住这条关系，帮你维持同步。然后再切到把两种写法放在一起的图。

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">Vue 与 React：同一个课程筛选框</h4><time class="recording">1:17:58</time></header>
<div class="slide-copy">
<h5>都由状态决定界面，区别在如何表达更新</h5>
<ul>
<li><span class="aigc">Vue 用绑定语法连接输入与状态；React 在事件中显式调用状态更新函数</span></li>
</ul>
<figure class="art" id="p30-art" title="课程筛选器的两种更新方式"><img alt="同一个课程筛选框：Vue 的响应式状态与 v-model 绑定，对比 React 状态快照、事件回调与显式更新" height="620" src="assets/slides/p30.webp" width="1280"/></figure>
<p><span class="aigc"><code>v-model</code> 的双向连接针对绑定点；<a href="https://vuejs.org/guide/components/props.html#one-way-data-flow">Vue 的组件 Props</a> 与 <a href="https://react.dev/learn/thinking-in-react">React 的组件数据流</a> 都是从父到子。</span></p>
</div>
<details><summary>附录 · 讲义原文｜两种框架怎样表达依赖？</summary>
<p>Vue 的绑定和响应式依赖追踪，与 React 的状态快照和显式更新，在编程体验上有明显区别，但它们都把“界面应该怎样依赖状态”放到了更显眼的位置。课程列表变化或筛选词变化之后，我们希望程序沿着已表达的依赖得到新界面，而不必靠程序员记住一串零散的同步操作。这个问题很快就会超出前端的范围。</p>
</details>
</section>

两种办法其实很接近。老师觉得随着新版本发布，两者好像更像了，不过自己用 Vue 较少，不打算据此评判优劣。读图时也要把课件中的课程筛选和刚才口头举的学生名单分开看：例子不同，都是同一份数据换一个过滤条件。这里对照的是写法，没有现场运行两个筛选器。

共同的设计要求是把会变的和不会变的东西分开，把数据从哪儿来和怎样处理它分开。又回到那句话，我们的脑袋很小。想状态有哪些、怎样变的时候，最好先别同时操心它会变成哪些 DOM 节点。等状态确定了，再专心看怎样从这组输入翻译成画面。两个例子都是由状态决定界面，更新的办法稍微不同。做前端的同学大概已经很熟悉了。

## 只留下“现在”，出了问题怎么追回去？

### 1:19:04–1:21:08　订单表里写一个 status 够不够？

<section class="lecture-slide" id="p31" aria-labelledby="p31-title" tabindex="-1">
<header><span>PPT 31</span><h4 id="p31-title">应对复杂性</h4><time class="recording">1:19:10</time></header>
<div class="slide-copy">
<h5>MVC/CRUD 解决了许多业务系统的架构问题</h5>
<ul>
<li>个人博客、社交网络、课程信息系统等相对简单的信息管理系统</li>
<li>特点：业务对象比较稳定、一次请求完成一小段局部操作</li>
</ul>
<h5>把复杂性放进 Model，不解决 Essential Complexity</h5>
<ul>
<li>长流程：下单 → 锁库存 → 优惠计算 → 支付 → 风控 → 发货 → 退款 → 售后 → 对账</li>
<li>强规则：修满学分 → 毕业设计 → 归还资产 → 特殊政策 → 毕业</li>
<li>会计账本：复式记账法</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜目录名叫 Model 以后还有哪些难题？</summary>
<p>MVC 和 CRUD 对许多信息管理功能非常有效：业务对象比较稳定，一次请求完成一小段局部操作，页面展示已有信息，再提供新增、修改或删除入口。个人博客、课程信息查询，以及社交网络中的许多基础功能，都能从中受益。</p>
<p>但业务一旦跨越很长的时间，情况就变了。电商的一笔订单可能经历下单、锁库存、优惠计算、支付、风控、发货、退款、售后和对账。任何一步失败，都可能影响前后多个环节。教务系统也一样：修满学分之后，还有毕业设计、资产归还、特殊政策与批准记录。把这些代码统一挪进一个叫 <code>Model</code> 的目录，并没有解决本质复杂性。</p>
</details>
</section>

但是，MVC、MVVM 并没有替我们解决业务里真正的本质复杂性，尤其是持续很久的任务。假设让你做一个淘宝这样的网站，当然课堂上不会真的让大家做这么大的系统。麻烦在哪儿？下单很容易说。下完单要锁定库存、计算优惠，然后是支付。注意，支付这一步必须等用户确认。往后还有风控、发货、退款、售后、对账。

到这里又能看出刚才那个有点不切实际的假设：我们一直拿**当前状态**表示整个世界。用二维表表示，当然可以。那这张表里究竟哪一样东西表示一笔订单走到哪一步了？

最直接的办法，建一张 `order` 表，加一列叫 `status`。约定 1 表示已经下单，2 表示库存处理到位，再往下继续编号。也可以把这些东西展开来写，是否下单、库存怎么样、支付没有，各自占一处。老师在黑板上把这两种想法画出来。一路往前走，好像都行。

### 1:21:08–1:23:06　风控写着失败，订单却走到了下一步

<figure class="demo" id="d38" data-time="1:21:10" title="把整笔订单压进一个状态字段">
<img src="assets/screen/d38.webp" width="183" height="127" alt="板书把订单表与 order、status 联系起来，状态下面列出下单、库存等阶段。" />
<samp>order → <strong>status</strong>；1 下单、2 库存……</samp>
</figure>

现在偏偏在某个节点触发了风控，回来怎么走？前面的动作要怎么处理？把这些分支全部接进来，状态机很快就复杂了。这又是业务本身的逻辑，不会因为用了一个框架就少掉。

再往后，这类管理订单的系统，或者教务系统，都可能出现一种怪现象：同一个学生，仿佛既能毕业，又不能毕业。有时是程序有 bug，有时却是有人做了特批。比如一笔订单本来触发了风控，另外一个人核实后判定没有问题，允许继续。系统里一个地方还写着风控失败，另一个地方却已经进了下一环节。后来的人拿到这份数据，到底应该怎样解释？

有些错误不会立刻报出来，数据悄悄变得不一致。老师推测，常要靠工程师手工修正的教务系统里，恐怕不乏类似记录。反正最后没影响这名学生毕业，就这么放过去了。这里谈的是他对这类系统的担心，不是现场从学校数据库查到的个案。

问题出在整条流程很长。想在一份当前快照里，既编码过去发生了什么，又编码现在走到哪里，还编码将来该做什么。现在是从过去推演过来的，**可它是怎么过来的，这部分信息丢了。** 要解释一处矛盾就很麻烦。老师短暂翻出下一张图，决定先换一个更小的例子。

### 1:23:06–1:24:22　为什么会计会想到记两面？

有没有同学记过账？比如支付宝里就能看到收支记录。要是认真做会计，有一种要求叫复式记账法。老师在右边开了一个会话，直接问什么是复式记账。左边留着刚才打开 MVC 文稿的记录，两边不是同一个问题。

<figure class="demo" id="d39" data-time="1:23:34" title="模型对复式记账的第一句回答">
<img src="assets/screen/d39.webp" width="357" height="175" alt="右侧输入框问复式记账是什么，回答中强调每笔涉及两个或以上账户，并说借贷必相等。" />
<samp>复式记账法 是什么？<br />……<strong>有借必有贷，借贷必相等</strong></samp>
</figure>

模型回答，一笔交易同时记入两个或更多账户，有借必有贷，借贷必相等。老师关注的不是背会计术语，而是人为什么发明这种办法：为了防错。只记一条，当然简单，却很难反映业务的完整结构，也没有一种内在的平衡关系供你核验。

<figure class="demo" id="d40" data-time="1:23:51" title="试算平衡的限制">
<img src="assets/screen/d40.webp" width="353" height="115" alt="右侧回答第三条把借贷合计相等写成账目正确性的必要条件。" />
<samp>3. 试算平衡：把所有账户汇总，借贷合计相等是账目正确性的<strong>必要条件</strong>。</samp>
</figure>

再往下读，能做试算平衡。一个放在眼前的当前状态，很可能已经错了。让同一件事在几个地方以有约束的方式表现出来，某些错误就能被发现。注意模型第三条里的用词是**必要条件**。它没有说只要两边加起来相等，就能保证每一笔业务都记对。

### 1:24:22–1:25:21　先问清楚要交出怎样一张表

回到幻灯片，先是原来的订单页，接着是借款的图。老师说，大家不必先成为会计，自己也不是会计，但确实有这个记账需求。

<section class="lecture-slide" id="p32" aria-labelledby="p32-title" tabindex="-1">
<header><span>PPT 32</span><h4 id="p32-title">复式记账：同一笔业务，保持会计等式</h4><time class="recording">1:24:28</time></header>
<div class="slide-copy">
<p class="class-note">注意金额：下图画的是借款 10,000 元。前面 Pi 的回答和随后老师举的例子要分别看。</p>
<figure class="art" id="p32-art" title="一万元借款，存款和负债同时增加"><img alt="公司向银行借入一万元，借记银行存款一万元、贷记短期借款一万元，资产和负债同增，所有者权益不变。" height="720" src="assets/slides/p32.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜借贷相等能保证记账无误吗？</summary>
<p>会计账本是一个特别值得研究的例子。复式记账要求同一笔业务通过相互对应的账户记录出来，借方金额合计等于贷方金额合计。这里的“借”“贷”是记账方向，不能简单理解为日常语言里的借入和借出。例如，一笔借款到账，银行存款增加，同时债务也增加；归还其中一部分本金，存款和债务相应减少。这些变化共同维持“资产 = 负债 + 所有者权益”的关系。<a href="https://openstax.org/books/principles-financial-accounting/pages/3-3-define-and-describe-the-initial-steps-in-the-accounting-cycle">复式记账的基本说明</a>。</p>
<p>这套结构提供了可检查的约束，但算得平不等于记得对。把业务归错类、重复录入一笔金额相同的借贷记录，都可能仍然平衡。原始凭证、业务含义和记账动作之间的对应关系，仍然需要核对。</p>
</details>
</section>

<section class="lecture-slide" id="p33" aria-labelledby="p33-title" tabindex="-1">
<header><span>PPT 33</span><h4 id="p33-title">记账架构：Event Sourcing &amp; LLM as a Compiler</h4><time class="recording">1:24:42</time></header>
<div class="slide-copy">
<h5>从原始凭证到可执行的分录</h5>
<ul>
<li>原始凭证 (事件) → <a href="https://jyywiki.cn/GSE/2026/p7/rules.html">分录</a> (<code>报表_支出_财务费用(CNY(75))</code>, ...) → State Change</li>
<li><span class="aigc">借贷平衡是可检查的约束，不代表业务真实；分录仍须核对凭证。<a href="https://openstax.org/books/principles-financial-accounting/pages/3-6-prepare-a-trial-balance">试算平衡的局限</a></span></li>
</ul>
<pre><code class="language-python">@Curry
def pay_payroll(state, category, amount, *, kind):
    """按实际付款金额结算薪酬或个人劳务；代扣款先单独记账，再支付净额。"""
    flow = PAYROLL_FLOWS[category]
    key = payable(flow, kind == "个人劳务")
    state.require(key, amount)
    cash(state, -amount, flow, balances={key: -amount})
</code></pre>
</div>
<details><summary>附录 · 讲义原文｜语言模型负责翻译什么？</summary>
<p>课堂中的记账工具采用“Event Sourcing 与 LLM as a Compiler”的思路：把原始凭证和发生的业务交给语言模型理解，翻译成受约束的记账动作，再由程序按规则执行状态变化。模型在这里像一个编译器前端，把人的材料翻译成系统可以检查和执行的表示。例如，<code>报表_支出_财务费用(CNY(75))</code> 表达的是一项具体记账动作，<code>CNY</code> 则把金额放进人民币的金额表示里。案例的<a href="https://jyywiki.cn/GSE/2026/p7/rules.html">记账规则表</a>列出了各类动作怎样影响资产负债表、利润表和现金流量表。</p>
</details>
<details><summary>附录 · 讲义原文｜为什么结算时不能再次计入费用？</summary>
<p>工资或个人劳务的结算，也可以用受约束的操作表达。下面是案例中的一个实现片段，它依赖项目内的金额类型、分类表和账本操作，不能脱离这些定义单独运行：</p>
<pre><code class="language-python">@Curry
def pay_payroll(state, category, amount, *, kind):
    """按实际付款金额结算薪酬或个人劳务；代扣款先单独记账，再支付净额。"""
    flow = PAYROLL_FLOWS[category]
    key = payable(flow, kind == "个人劳务")
    state.require(key, amount)
    cash(state, -amount, flow, balances={key: -amount})
</code></pre>
<p>这里先按业务类别确定应付款项，检查相应余额是否满足结算要求，再同时减少现金和对应的应付余额。代扣款应先通过独立动作记账，然后支付净额。这样，“确认费用”“形成应付”“实际支付”就能够被区分，避免每次付款时又把费用重复算一遍。语言模型负责提出符合材料的动作，账本代码负责这些动作的确定含义和约束；编译出来的动作是否符合真实业务，仍然是需要审查的环节。</p>
</details>
</section>

既然做信息系统，直觉还是去做一张「资产负债表」。究竟要做成什么样？老师又切回刚才的终端，让 Pi 介绍资产负债表。不是请它立刻给真实业务记账，而是先看一张表的样子。

<figure class="demo" id="d41" data-time="1:25:18" title="模型列出的资产负债表">
<img src="assets/screen/d41.webp" width="270" height="177" alt="资产侧为 50、80、170，右侧为应付 30、短借 70 和权益 200，合计各为 300。" />
<samp>资产：50 + 80 + 170 = <strong>300</strong><br />负债与权益：30 + 70 + 200 = <strong>300</strong></samp>
</figure>

回答里，资产这边有现金、存货、固定资产；另一边有应付账款、短期借款和所有者权益。按画面里的简表，左边是 50、80、170，合计 300；右边是 30、70、200，也合计 300。它和投影上那笔一万元的借款是两个例子。老师把问题留给大家：想按要求交出这样的报表，可我又不熟悉会计，软件该怎么设计？

### 1:25:21–1:27:21　先计提，后实付，利润在哪一次改变？

老师这次选的是 Event Sourcing，事件溯源。不再把重点放在记录眼下这个状态上，而是记录所有状态迁移。一个数据结构，可以直接把它此刻长什么样记下来，也可以保留它一步步怎样走到今天。拿账本说，就是保留一笔一笔的流水：今天收了一千块，明天又少了一千块，还要记为什么。

可我不会记账。我没有上来就设计一整套管理这些结果的数据库，而是让 AI 帮我做了个像小编译器一样的东西。老师切回上一张代码页，中间还闪过一张报表，随后从代码页的链接打开了记账规则。刚打开时一屏挤着许多行，放大后才看得清每种动作怎么影响几张表。

这些动作是倒过来，从最后要交付的表里可能出现的条目提取出来的。比如要付一笔营业成本。每付一份，货币资金怎样变，应付款怎样变，所有者权益有没有变化，现金流量表上又该记什么？老师把表放大、横着移到右边，又移回来。

<figure class="demo" id="d42" data-time="1:26:47" title="实付已确认的应付款">
<img src="assets/screen/d42.webp" width="698" height="176" alt="规则表中实付应付账款的营业成本一行，货币资金与应付账款各减 1 元，利润表不变。" />
<samp>实付应付账款　营业成本<br />货币资金 <strong>−1.00</strong>　应付账款 <strong>−1.00</strong>　利润表 <strong>不变</strong></samp>
</figure>

**读这行要带上“实付应付账款”几个字。** 付掉先前已经确认的 1 元应付，资金少 1 元，应付账款少 1 元，利润表这一列写着「不变」。表里还有资产合计、负债合计等行，那是对应的小计，不是多付了几次钱。横向滚动到右边，可以看到现金净增加额、期末现金余额也减了 1 元。

<figure class="demo" id="d43" data-time="1:27:17" title="对照计提时发生了什么">
<img src="assets/screen/d43.webp" width="627" height="181" alt="规则表上方展示应付账款和营业成本各增加一元，净利润减少一元，现金流量表不变。" />
<samp>应付账款 <strong>+1.00</strong>　营业成本 <strong>+1.00</strong>　净利润 <strong>−1.00</strong>　现金流量表 <strong>不变</strong></samp>
</figure>

移回去后，屏幕上方还能读到另一个时点。计提这笔营业成本时，应付账款已经增加 1 元，营业成本增加 1 元，净利润减少 1 元，那时的现金流量表不变。这里按投屏和规则表补出两行的差别，老师现场主要是在问一笔动作会牵动哪些项目。他说这张规则表完全是 AI 生成的，自己选择先相信它，再依靠最后的校验找问题。**此处展示的是规则表，不是一次校验通过的报告。**

### 1:27:21–1:29:13　模型翻译，程序执行：黑板上的两段箭头

回到「接下来我做了什么样的架构设计」。投影快速回到前面的长流程页，又转回分录和代码。老师在黑板上把原先记的一千元进、一千元出接着往下画。

第一层是持久保存的历史，发生过什么就写什么，不能事后偷偷抹掉。再拿毕业开个例子，即使这回决定让一个照普通规则不能毕业的学生毕业，这个「决定允许他毕业」本身也必须记成一条历史记录。

下一层用 LLM 做编译器。它把一条人看得懂的流水翻译成刚才那张表里若干个小动作。每个动作都知道第一张资产负债表怎么改，第二张怎么改，现金流量表上又要做什么。把这些操作依次作用到状态上，老师用的是 `reduce` 这个说法。全部重放一遍，就能得到现在这份可以提交的报表。

<figure class="demo" id="d44" data-time="1:28:48" title="先把流水翻译成动作，再算状态">
<img src="assets/screen/d44.webp" width="276" height="127" alt="黑板上方画出流水记录，LLM 向下指到一组操作，下面的长箭头连向状态。" />
<samp>流水账 → LLM → op → 状态</samp>
</figure>

这是大架构。里面还有小架构。最初 GPT 写的代码很长，许多相似的操作铺了一大片。老师拿投影上的 `@Curry` 和 `pay_payroll` 举例，讲函数式编程里的一个小办法：给函数先固定一部分参数，得到一个等着接收其余参数的函数。共同的工作可以合并，没必要每种情况都从头写一遍。

对照前面代码，先从类别确定对应的应付项，检查余额够不够，再同时扣掉现金和这笔应付。这里是在解释代码的组织，课堂没有另起一个进程实际发放工资。

### 1:29:13–1:30:58　报表背后的两笔钱，和改旧数据的风险

<section class="lecture-slide" id="p34" aria-labelledby="p34-title" tabindex="-1">
<header><span>PPT 34</span><h4 id="p34-title">从分录到报表</h4><time class="recording">1:29:16</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读小字：</strong>左边分录为 <code>报表_支出_财务费用(CNY(75))</code> 和 <code>报表_收入_投资收益_利息(CNY("22.07"))</code>。右侧依次是资产负债表、利润表、现金流量表各项目的变化量。</p>
<figure class="art" id="p34-art" title="两笔银行收支引起三张报表变化"><img alt="银行收支中财务费用支出 75 元，投资收益中的利息收入 22.07 元。货币资金、净利润和现金净增加额均变动负 52.93 元。" height="167" src="assets/slides/p34.webp" width="1600"/></figure>
</div>
<details><summary>附录 · 讲义原文｜两个动作怎样同时影响三张表？</summary>
<p>这个例子中的银行收支记录包含两笔动作：财务费用支出 75 元，投资收益中的利息收入 22.07 元。执行后，货币资金的净变化是 <code>22.07 - 75 = -52.93</code> 元；利润表上相应记录费用与收益，净利润减少 52.93 元，相关权益和现金流量项目也按该工具的规则得到结果。报表上的许多数字共同变化，但我们不希望让模型逐格填写这些数字，而希望它们来自同一组动作及其计算规则。</p>
</details>
</section>

老师举了自己隔一段时间整理一次的银行收支。左边是实际要记的条目，右边是它们在报表上带来的各种影响。按时间顺序把操作都做一遍，就得到了现在的报表。这就是他在这里使用事件溯源的方式。

图里字很小。按图读，财务费用流出 75 元，投资收益项下的利息流入 22.07 元，合起来资金变化为 $22.07-75=-52.93$ 元。资产负债表里的货币资金、利润表里的净利润，以及现金流量表里的现金净增加额，都能对上这个例子的变化额。**这些数字来自投影，不是老师又口算了三笔不同的收支。**

<section class="lecture-slide" id="p35" aria-labelledby="p35-title" tabindex="-1">
<header><span>PPT 35</span><h4 id="p35-title">记账为什么麻烦？</h4><time class="recording">1:29:53</time></header>
<div class="slide-copy">
<h5>“当前状态” 同时编码了过去、现在、未来</h5>
<ul>
<li><strong>过去</strong>：合同签订</li>
<li><strong>现在</strong>：等待打款</li>
<li><strong>未来</strong>：货物交接、潜在坏账……</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一个状态字段里的三种时间</summary>
<p>记账为什么麻烦？一个“当前状态”，常常同时背着过去、现在和未来。过去签订过合同，现在可能正在等待付款，未来还要交货、结算，也可能发生坏账。如果只盯着当前余额和一个状态字段，很多不同的历史会被压进同一种表示，很多尚未发生的预期又会与已经发生的事实混在一起。</p>
</details>
</section>

从这里看，设计一个信息系统，直接用数据库管信息，很自然就开始管「现在」。现在学校有哪些学生、有哪些课，这一学期又开哪些课？它表示一份当前事实。这份状态可以改。问题是，一旦逻辑有错，或者逻辑改变，就很容易从一个对的状态走到一个错的状态。

前面一直在问，好架构是不是能生长，能不能容纳一个突然多出来的需求？如果过去适用的某条规则改了，现在就得给已经存下来的状态打补丁。这种数据迁移很危险。到底有多少地方需要跟着改？

### 1:30:58–1:33:35　先修课后来没过，已经选上的课怎么办？

培养方案写错了，要修正。或者有一份成绩要更正。老师讲了个故意反过来的例子：一位同学想找老师要分，老师劝他算了，他非要查卷。结果一查，最后一题本来空着，当时还给了 20 分。现在只好把这 20 分扣掉，反而从及格变成不及格。

改分数也许只是一处修改，却不一定在原来设计好的业务路径里。这门课没过，原来算进去的学分要减掉。学分变化又会影响够不够毕业、能不能准出、接下来能不能选别的课。还有更难的：假设选操作系统需要先修计算机系统基础（ICS）。当时 ICS 显示已通过，所以学生已经选上了操作系统。现在 ICS 改成不通过，操作系统还能不能选？

这里没有现场宣布一条退课政策。老师要指出的是，这些相互牵连的依赖本来就存在。如果数据库只管当前状态，过没过这门课，把 1 改成 0 很容易。难的是评估这一下对其余所有数据做了什么，尤其容易漏掉一处。

这就是他为什么愿意换一种表示。先把原始数据之间的依赖弄清楚。前面让语言模型把记账条目翻译成动作，那一步当然也可能错。比如当期有人审账，发现这一条翻译错了，可以把这条翻译改正，再把后面的计算重做，不必到每个结果格子里手工找补。能改正翻译，不等于发生过的收支可以随意改写。再换成选课，一门课改了，确实会影响别的课。

### 1:33:35–1:35:46　重放不只能追过去，还能试一试将来

<section class="lecture-slide" id="p36" aria-labelledby="p36-title" tabindex="-1">
<header><span>PPT 36</span><h4 id="p36-title">Event Sourcing 和复杂性分解</h4><time class="recording">1:33:41</time></header>
<div class="slide-copy">
<h5>把事实、视图、预期分开</h5>
<ul>
<li><strong>过去是事实</strong>，不可更改</li>
<li><strong>现在是视图</strong>，是事实经 dependency 计算得到的</li>
<li><strong>未来是预期</strong>，不是事实<ul>
<li>如果世界没有按预期发展，就追加新的事实来矫正</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样更正和重放，又不重复付款？</summary>
<p>事件溯源（Event Sourcing）提供了一种重新分解问题的方法：保存已经发生的事件，再从事件计算需要的状态。这里的事件是“发生了什么”，例如某笔支付已经完成、某项费用已经确认；它与“希望接下来付款”这样的命令或预期应当区分。当前状态由历史事实逐步处理得到，也可以为了查询效率保存计算结果。<a href="https://martinfowler.com/eaaDev/EventSourcing.html">Event Sourcing</a>。</p>
<p>在这种架构中，过去是事实，现在是事实经规则计算得到的视图，未来则是预期。如果事情没有按预期发展，就追加新的事实来解释变化。之前记录错了，也可以记录更正、撤销或冲销，让系统保留发生过什么、后来为什么改变的线索。“过去不可更改”的含义，是不靠悄悄抹掉历史来解释今天的状态。</p>
<p>比如，先前预计一笔应收款会收到，后来确认无法收回。这个结果不应使“曾经形成过应收”以及后续处理过程从历史中消失。新的业务事实应按照相应规则改变当前的计算结果。同样，已经支付又发生退款，与从未支付过，虽然可能具有相同的净现金变化，却不是同一段业务历史。</p>
<p>这里并没有消灭复杂性。事件怎样定义、先后怎样处理、更正作用于哪个事实，仍然需要设计。但原来揉在一起的问题开始有了边界：哪些是我们知道发生过的事，哪些是对这些事的解释，哪些是还没有兑现的期待。解释可以检查，计算可以重新执行，预期也可以由后来的事实修正。</p>
<p>重算能力还有两个具体前提。第一，要复现当时的结果，就必须知道当时使用的规则和外部输入，例如哪一版培养方案、某次计算采用的汇率，而不能偷偷换成今天的数据。第二，重放账本可以重新计算余额，却不能把已经完成的付款再执行一次。对外部世界的动作，需要与内部状态重建区分开来。Fowler 对事件溯源的讨论也专门分析了外部查询与外部更新带来的这两类问题。</p>
</details>
</section>

老师换回 ICS 这个例子。某个同学通过了 ICS，后面好些结论是拿这个事实算出来的。现在它反转了。如果不把最后每一个数字都当成独立维护的状态，手里还有当初怎样算出这些数字的过程，就可以把计算全部重做一遍。甚至可以做自动的数据流分析，追问从通过变成不通过会影响哪些结论。数据怎么流动已经写在计算里，不再隐身在这一份当前状态中。

重放还有很好玩的用途。如果现在由过去决定，就能从现在开始假设一些未来。老师特地从这里翻回刚才的订单页，拿着那一串步骤讲：下单、锁库存、算优惠，现在到了支付。就从这一点试算，风控通过，接下来是什么状态？风控失败，又是什么状态？

换到自己的账本，老师觉得很有价值的是能往前推演：有多少应收账款收不回来，我就会破产？要是再有一个模型，就能尝试评估未来的风险。这是从当前账本出发试不同假设，没有说账本里已经发生了坏账，也没有当场算出一个破产概率。讲完以后，他从长流程页向前翻过几张，回到「事实、视图、预期」。

### 1:35:46–1:37:56　一次特批和一门课的学分，分别该怎样留下来？

事件溯源的好处是什么？它没法取消本质复杂性。先修关系、毕业条件，本来就在那儿。它把事实、视图、预期分开了。世界没有照预期发展，就追加一条新事实。不是每出一次意外，就找一位工程师把数据库手工改一下，越改越难解释。

再看黑板，左边连成一条的是已经发生的历史。右边从眼前这一点分出几种可能。假设这时有负责人决定，尽管别的条件没满足，这位同学仍可以毕业。把这一项特批作为新的决定记下来。以后之所以得出「可以毕业」，是因为有这项例外，而不是因为原先的条件神秘地全变成了满足。

<figure class="demo" id="d45" data-time="1:36:32" title="左边连成历史，右边长出分支">
<img src="assets/screen/d45.webp" width="353" height="129" alt="板书左侧是顺次排列的事实，右边从当前节点画出几种可能的发展。" />
<samp>板书摘记：左侧为已经发生的事，右边是多条可能的路。</samp>
</figure>

<section class="lecture-slide" id="p37" aria-labelledby="p37-title" tabindex="-1">
<header><span>PPT 37</span><h4 id="p37-title">跳出问题看问题：“现在” 是 “过去” 的结果</h4><time class="recording">1:36:43</time></header>
<div class="slide-copy">
<h5>显式建模 Data Dependency</h5>
<ul>
<li>选课记录 / 成绩表 → 当前已修课程集合、学分数</li>
<li>已通过课程集合 + 培养方案 → 是否满足课程准出的毕业条件</li>
</ul>
<h5>一个可查证、可溯源的计算过程</h5>
<ul>
<li>解决 “反悔将导致多处修改，遗漏一处即崩溃” 的问题</li>
<li>复杂性仍然可能带来不一致，但容易发现、容易修复</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜成绩复核、学分认定与特批</summary>
<p>把同样的想法带回教务系统，就能看见一个熟悉的问题。数据库里可能同时存着成绩记录、已修课程列表、总学分、各类别学分和“是否满足毕业条件”。如果把这些都当作可以各自修改的独立事实，更正一门课的成绩时，就必须记得去修改后面的每一项。遗漏一处，系统里便同时存在几个互相矛盾的“现在”。</p>
<p>其实，其中许多状态本来就是别的信息的结果。选课、成绩与认定记录决定当前通过了哪些课程；通过的课程加上去重、替代和分类规则，决定各类学分；这些结果再结合适用的培养方案，决定课程准出条件是否满足。毕业设计、资产归还等其他要求，则应进入各自明确的判断。课程条件满足，不能悄悄被当成所有毕业条件都已满足。</p>
<p>假设某门必修课的成绩经过复核，从“不通过”更正为“通过”。我们希望系统记录这次更正，重新计算受影响的已通过课程、学分和审核结论，并能解释为什么发生变化。如果某门交换课程只能计入一个类别，或者两门交换课程合抵一门必修课，就应让认定记录和对应规则参与计算，而不是在总学分字段上直接加一个数字了事。</p>
<p>经过批准的特例也要有自己的位置。某个学生获得了课程替代或条件豁免，应当保存批准对象、适用范围和依据，使后续计算可以使用它。否则，一个没有来由的“审核通过”只是在隐藏复杂性，下一次重新审核时，系统仍然不知道为什么要通过。</p>
<p>这是一条显式的数据依赖链：事实与规则作为输入，逐层产生结果。每个结论都可以追问“依据哪些数据，经过哪个计算得到”。发生“反悔”时，不再靠人到处寻找需要手工修改的副本，而是沿依赖关系重新得到派生结果。当然，计算规则仍可能有错误，派生结果的更新也可能暂时滞后；区别在于，我们保留了查证与修复所需的依据。</p>
</details>
</section>

跳出来看，一句话，现在是过去的结果。你有了一段可查证、可追溯的计算过程，就把这个系统里的各种数据依赖明确表达了出来。不一定还得在数据库里单独造一张「依赖图」，逐项声明这个字段依赖另一个字段。计算逻辑本身就可以把这件事说清楚。

比如我通过了 ICS，所以总学分应该加几？先去取**通过这门课的那个时刻**，ICS 算多少学分，再把这个数加进去。为什么要带时间？因为计算机系统基础这门课的学分也可能改。要是只看到现在的学分，以后课程减了学分，就可能连带冒出一个莫名其妙的问题：原来这个学生已经够毕业了，现在还算不算够？

### 1:37:56–1:39:30　明明有视图，为什么还拿 SQL 开玩笑？

<section class="lecture-slide" id="p38" aria-labelledby="p38-title" tabindex="-1">
<header><span>PPT 38</span><h4 id="p38-title">SQL 的 Billion Dollar Mistake 😁</h4><time class="recording">1:38:06</time></header>
<div class="slide-copy">
<h5>一个设计缺陷：任意计算关系没有成为 First-Class Citizen</h5>
<ul>
<li>SQL 没能把跨数据的<strong>任意计算关系</strong>作为 first-class citizen</li>
<li><span class="aigc">SQL 已有视图 / <a href="https://www.postgresql.org/docs/current/rules-materializedviews.html">物化视图</a>；这里追问的是：跨数据库与应用代码的任意计算依赖，谁来统一维护？</span></li>
</ul>
<h5>现代框架以不同方式找补</h5>
<ul>
<li>MVVM、React、Dataflow、Event Sourcing……</li>
<li>把 <strong>derived state / dependency</strong> 显式化</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜SQL 视图和跨系统依赖</summary>
<p>看到这里，可以对 SQL 提出一个带点挑衅的批评：它没有把跨数据的任意计算关系充分作为一等公民来表达和维护。这也算一个“Billion Dollar Mistake”吧。所谓一等公民，是说这类关系应当成为可以直接声明、组合、检查和追踪的对象，而不只是散落在应用代码里的一些约定。</p>
<p>SQL 当然能够表达查询，数据库也有视图、约束和物化视图；例如 PostgreSQL 的物化视图可以保存查询结果，并通过刷新重新生成。这里批评的焦点，是跨过数据库、应用逻辑、缓存乃至界面的计算依赖：一条基础记录变了，所有依赖它的结果由谁负责更新，怎样判断哪些结果已经失效，又怎样追溯一个结果的来源？<a href="https://www.postgresql.org/docs/current/rules-materializedviews.html">PostgreSQL 物化视图</a>。</p>
<p>从这个角度看，MVVM、React、Dataflow 和 Event Sourcing 都在用不同方式补上这类表达能力。Dataflow 把数据之间的计算关系组织为流动和依赖；前端框架让界面从状态派生；事件溯源让当前状态从历史事实派生。它们所处的层次和具体机制各不相同，但都在尝试把“这个结果依赖什么”显式化。把它们放在一起，是一种理解架构的视角，不是在断言它们都因 SQL 的某个缺陷而诞生。</p>
</details>
</section>

老师借了 Tony Hoare 自嘲空指针的那句话，说在这个意义上，SQL 或者关系代数也犯了一个「十亿美元的错误」。空指针可能使程序崩溃，严重起来，控制着火箭的程序一崩，代价可就大了。这是他用来引出标题的比方。

随即他又收了一下这句话：也不能就说是设计缺陷。放回当时看，关系数据库当然是一种非常好、非常能扩展的架构。现在追问的是，管理数据的时候，能否把任意复杂的计算关系也当作一等公民一起管理？在这一点上，关系数据库本身并不特别擅长。

譬如学生表里有一项「能不能毕业」，记 0 或 1。为了查得快，很容易就这样设计了。背后如果是一个很复杂的计算，分散在表和应用逻辑里，那么这个方便查询的 0 或 1，恰好也成了一个可能不一致的点。老师在右边又画了一张小表和它牵连的另一块数据。

今天许多框架用不同的办法来补这一块。MVVM、React、Dataflow、Event Sourcing，从这个角度看，都是想把派生状态以及它依赖什么明确表达出来。并不是说 SQL 没有视图，这一页的紫字专门把这两件事区分开了。

### 1:39:30–1:39:42　最后一张图和最后一句话

<section class="lecture-slide" id="p39" aria-labelledby="p39-title" tabindex="-1">
<header><span>PPT 39</span><h4 id="p39-title">从状态一致性到计算正确性</h4><time class="recording">1:39:34</time></header>
<div class="slide-copy">
<p class="class-note">片尾很短。紫字给出的历史输入和重放注意事项是课件扩写，不表示现场逐条作了演示。</p>
<h5>保存足以重建其余信息的 Source of Truth</h5>
<ul>
<li>其他状态尽可能作为 computation 的结果</li>
<li>复杂性没有消失，但从 <strong>state consistency problem</strong> 变成了 <strong>computation correctness problem</strong></li>
</ul>
<h5>计算可以重跑、测试、审计、依赖分析</h5>
<ul>
<li>逻辑错误也更好补救：修正规则，从某个点开始使用新规则计算</li>
<li><span class="aigc">复现当时的结果，需要当时的规则与外部输入：哪一年的培养方案、哪一天的汇率？<a href="https://martinfowler.com/eaaDev/EventSourcing.html#ExternalQueries">Event Sourcing</a></span></li>
<li><span class="aigc">重放可以重算余额，不能再次打款。<a href="https://martinfowler.com/eaaDev/EventSourcing.html#ExternalUpdates">隔离外部副作用</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把要同步的副本变成可重建的计算</summary>
<p>由此得到一个很有力量的设计原则：<strong>系统应保存足以重建其余信息的事实依据（source of truth），其他状态尽可能成为计算的结果。</strong> 为了性能，可以保存汇总、索引和缓存，但应当清楚它们从哪里来、何时失效，以及怎样重建。一个业务决定如果必须由人作出，就把决定及其依据保存下来；能够推导的东西，则尽量不要再引入一份独立的决定。</p>
<p>复杂性仍然存在，却从“怎样保证许多份状态永远一致”，转移到了“这段计算是否正确”。后一个问题往往更容易管理：给定输入可以重跑，可以写有意义的测试，可以审计计算步骤，可以分析依赖。发现旧规则有错误时，也有机会修正规则，在明确的适用范围和时间边界内重新计算，而不是对着一堆已经失去来源的数字逐个打补丁。</p>
<p>对生成式软件工程而言，这种转移尤其重要。让 AI 面对散落各处的隐含同步要求，它就需要反复猜测哪些地方必须一起改；把事实、规则和依赖表达清楚之后，生成与检查才有了共同的对象。代码越容易生产，我们越有理由认真选择这种表示：让系统中的每一个重要结果，都能回答“我是怎样算出来的”。</p>
</details>
</section>

<figure class="demo" id="d46" data-time="1:39:36" title="临下课加上的表与另一块数据">
<img src="assets/screen/d46.webp" width="336" height="127" alt="沿用左边的历史链和中间的计算，右侧画了小表格、矩形以及连接线。" />
</figure>

最后翻到「从状态一致性到计算正确性」。老师收在读经典这件事上：再去看一看这些老东西，回头就比较能理解新设计为什么要这样做，比如为什么要做 Event Sourcing，也就觉得有意思了。画面停在这页，录像到此结束。

## 来源与校订说明

- 蒋炎岩，南京大学[《生成式软件工程》2026 秋课表](https://jyywiki.cn/GSE/2026/)第 7 讲《需求和架构 (2)》：[讲义原页](https://jyywiki.cn/GSE/2026/lect7.md) · [原课件](https://jyywiki.cn/GSE/2026/slides7.html) · [关联的 Lab2: Deeper Research](https://jyywiki.cn/GSE/2026/lab2.md)。原课件、配套讲义按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 重新编排，保留原题、强调、课件标出的生成文字和配图，按讲授位置插入折叠讲义。课件分组重新计数，这里依原始页序连续编号。
- [作者课程合集](https://space.bilibili.com/202224425/lists/8942017?type=season)第 7 项：[07-Raw 原片](https://www.bilibili.com/video/BV1JGap6LE74/)，单 P，标称 1:39:42。课堂按先后译述，问句保留提问语气；没有辨出可独立转述的学生发言，不代拟回答。时间为原片位置，投影反复出现时取能读清的一次。播放器最后一章标到 1:39:41，最后一帧仍是第 39 页，实际音画轨在该秒内结束，章节写到标称时长。课堂画面只裁取理解演示所需的原帧，不对录像、屏幕所引书刊、软件或其他第三方材料另作许可声明。
- 原书核读：Dahl、Dijkstra、Hoare，*Structured Programming*，1972；[Dijkstra 第一篇](https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html)，参看 *Our Mental Aids* 和 *On What We Have Achieved*；[Dahl 与 Hoare 第三篇](https://www.informatik.uni-bremen.de/agbkb/lehre/programmiersprachen/artikel/dahl-hoare-hierarchical.pdf)，纸本页 184–185、208、211–214、218–219。投影「第七章」按第三篇 §7 理解，模型的纲要和代码骨架不是原书逐字引文。
- 版本核读：Steele，[SICP JavaScript 版序言](https://sicp.sourceacademy.org/sicpjs.md)，署 2021；[Growing a Language](https://langev.com/pdf/steele99growing.pdf)，OOPSLA 1998 演讲，1999 刊本；Oracle，[Java 语言特性版本表](https://docs.oracle.com/javase/8/docs/technotes/guides/language/enhancements.html)，Java SE 5.0 一节列有 Generics。
- 历史与原稿：[McIlroy 的备忘录，Ritchie 转录](https://cm-bell-labs.github.io/who/dmr/mdmpipe.html) · [Ritchie 的 Unix 系统史，Pipes 一节](https://cm-bell-labs.github.io/who/dmr/hist.html) · [Codd 1970，IBM 论文页](https://research.ibm.com/publications/a-relational-model-of-data-for-large-shared-data-banks) · [RFC 1958](https://www.rfc-editor.org/rfc/rfc1958.html) · [Reenskaug 1979 年 MVC 原稿](https://jyywiki.cn/GSE/2026/p7/1979-12-MVC.pdf) · [本讲记账规则表](https://jyywiki.cn/GSE/2026/p7/rules.html)。后两份采用与课件内嵌附件相同的官网文件。个别受限的书目链接保留文字或改指同一文献的可读页面；课堂运行结果、模型意见、讲者说明及校注分开标示。
