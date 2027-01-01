---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 1: Introduction；原语言英文自动字幕，视频 ID WtZ7pcRSkOA
video: Lecture 1: Introduction · 79:08 · 2021-02-16 · MIT 6.824: Distributed Systems
license: 视频元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明确；本页为中文整理、删去口头重复并另标编者校注，配图取自本讲实录，含课堂在 Dean 与 Ghemawat 论文上所作的现场批注。
status: 已逐段阅读全部 1906 条英文自动字幕，按原顺序整理讲授、演示说明及问答，覆盖 00:00–79:08；非逐字听写，取样核对电子板书与共享屏幕，未逐段回听音轨，少量识别疑点及课堂简化见页底校订说明。
---

# L1 中文译稿：导论与 MapReduce

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
</style>

## 从一台电脑到一群协作的机器

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–01:30 今天从什么问题开始

大家应该已经看到，我共享的屏幕上是课程网站的一部分。这门课的大部分安排都从课表页面进入；希望大家已经找到网址和课表，稍后我会更具体地介绍。

<section class="lecture-slide rag-ppt" id="s0015" aria-labelledby="s0015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0015-original" title="共享课表 00:15 · 开课那天，第一行课表怎么读？"><img src="assets/screen/mit-6824-01-t0015.webp" width="1890" height="422" alt="共享课表 00:15：6.824 Schedule: Spring 2021，第一周的周二和周四标出导论、RPC 与线程。" /></figure>
<div><span>共享课表</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=15" title="从 00:15 打开原片（新标签页，原站可能有声音）" aria-label="从 00:15 打开原片（新标签页，原站可能有声音）"><time>00:15</time></a></div></header>
<div>
<h4 id="s0015-title">开课那天，第一行课表怎么读？</h4>
<p>2 月 16 日的格子里有三件不同的事：Introduction 是课堂入口，MapReduce (2004) 是课前阅读，Lab 1 是要动手实现的任务。右边 2 月 18 日的代码链接是下一讲的内容。</p>
</div>
</div>
</div>
</section>

今天先讲什么是分布式系统，介绍一下过去几十年的发展背景；然后说明课程结构，以及整个学期会反复出现的主要问题。最后用今天指定阅读的 MapReduce 论文作为第一个案例，看看这些问题怎样落到一个实际系统上。

<section class="lecture-slide rag-ppt" id="s0075" aria-labelledby="s0075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0075-original" title="课堂板书 01:15 · 从一个定义走到一个要自己写的库"><img src="assets/screen/mit-6824-01-t0075.webp" width="1641" height="922" alt="课堂板书 01:15：6.824 Distributed Systems：问题、历史背景、课程结构、核心主题和 MapReduce。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=75" title="从 01:15 打开原片（新标签页，原站可能有声音）" aria-label="从 01:15 打开原片（新标签页，原站可能有声音）"><time>01:15</time></a></div></header>
<div>
<h4 id="s0075-title">从一个定义走到一个要自己写的库</h4>
<p>看 Plan 最后一行的 maprec。前四项介绍研究对象、历史、上课方式与核心问题；到最后一项，再拿同一套问题去拆 MapReduce。</p>
</div>
</div>
</div>
</section>

MapReduce 也是第一个实验的主题。我们刚刚在 Piazza 发布了实验链接，大家可以开始做，当年的截止时间是下周五。

<span class="lecture-point" id="t0090" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=90" title="从 01:30 打开原片（新标签页，原站可能有声音）">01:30</a>–03:37 什么是分布式系统

先画一个简单的图：中间是互联网，周围连着客户端和服务器。有些服务器背后其实是整个数据中心，而数据中心内部又由许多通过内部网络连接的机器组成。数据中心之间也可能有不经过公共互联网的专用连接。

<section class="lecture-slide rag-ppt" id="s0195" aria-labelledby="s0195-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0195-original" title="课堂板书 03:15 · 看起来是一台服务器的地方，里面又有一张网"><img src="assets/screen/mit-6824-01-t0195.webp" width="1641" height="920" alt="课堂板书 03:15：客户端经互联网连接服务器和数据中心，数据中心内有多台机器，中心之间另有连接。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=195" title="从 03:15 打开原片（新标签页，原站可能有声音）" aria-label="从 03:15 打开原片（新标签页，原站可能有声音）"><time>03:15</time></a></div></header>
<div>
<h4 id="s0195-title">看起来是一台服务器的地方，里面又有一张网</h4>
<p>从左边的 client 出发，穿过 Internet。右上角连的是服务器，下面的框却装着一排互联的机器。两个数据中心之间还多出一条直连线，所以不能把所有通信都想成经过同一条公网路径。</p>
</div>
</div>
</div>
</section>

我对分布式系统的非正式理解是：**多台计算机通过发送、接收网络消息，相互协作，提供某种服务。** 这里的计算机不止一台，主要通过网络通信；这和通过共享内存交互的多处理器系统有所不同。

使用一个应用时，你不一定意识到自己正在使用分布式系统。例如，现在大家运行的只是一个 Zoom 客户端，但它背后有一个甚至多个数据中心，支撑我们正在进行的远程课堂。没有这些系统，我们也就无法这样上课。

因此，分布式系统往往是应用背后的基础设施。用户看到一个服务，实际工作却由大量相互配合的机器完成。

<span class="lecture-point" id="t0217" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=217" title="从 03:37 打开原片（新标签页，原站可能有声音）">03:37</a>–07:28 为什么要把系统分布到多台机器上

大体上有四类理由。

**第一，连接物理上分离的机器。** 大家身处不同地方，通过笔记本、手机或平板连接到世界上另一处的服务器。只要计算机本来就分处不同位置，又需要彼此协作，网络和分布式系统就自然出现了。

连接还带来共享：你和我能够访问同一台计算机，就能共享数据。文件共享、屏幕共享、共享计算资源以及各种协作应用，都建立在这种能力上。

**第二，通过并行增加容量。** 今天的 MapReduce 就是一个例子。另一个例子是 Zoom：同一时间有大量会议，服务商必须用很多计算机共同支持这些并行会话。只靠一台机器，无法提供所需的整体处理能力。

**第三，容忍故障。** 系统的一部分可能停机，但我们希望其他部分还能继续提供服务。机器分散开后，一处发生故障不必让全部服务一起消失。如何获得高可用性，是这门课的重要主题。

**第四，利用隔离改善安全性。** 比如某个服务管理用户的密码或登录凭据，我们可能希望把它放在专用机器上，不让不相关的应用也运行在那里。给这台机器提供一个很窄的接口，只允许外部通过这个接口交互，保护的边界就比较清楚。

物理分离本身不是完整的安全方案，但把敏感功能放到独立机器上、限制接口，可以成为实现安全隔离的一个基础。

<section class="lecture-slide rag-ppt" id="s0435" aria-labelledby="s0435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0435-original" title="课堂板书 07:15 · 为什么要多用几台机器？"><img src="assets/screen/mit-6824-01-t0435.webp" width="1641" height="920" alt="课堂板书 07:15：Why：连接异地机器和共享、通过并行增加容量、容错、通过隔离改善安全。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=435" title="从 07:15 打开原片（新标签页，原站可能有声音）" aria-label="从 07:15 打开原片（新标签页，原站可能有声音）"><time>07:15</time></a></div></header>
<div>
<h4 id="s0435-title">为什么要多用几台机器？</h4>
<p>第一行下方的 sharing 是连接之后得到的能力。再往下才是并行扩容、容忍故障和隔离：它们对应不同设计。把一份计算切开能提高吞吐，未必能在机器坏掉时保留那份计算。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0448" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=448" title="从 07:28 打开原片（新标签页，原站可能有声音）">07:28</a>–11:05 从局域网走向大型网站

现在回顾一下历史。我们今天熟悉的这类分布式系统，大约随着局域网的出现，在 20 世纪 80 年代开始形成。

例如，MIT 校园网络把 Athena 机房里的工作站连接到服务器，AFS 这样的文件系统也是那个时代的典型系统。当时互联网已经存在，但还没有今天这么多大规模互联网应用。互联网尺度上最典型的分布式应用，是域名系统 DNS 和电子邮件。早年讲授分布式系统时，这些就是主要案例。

后来情况发生了很大变化。互联网商业应用和大型网站的发展，推动了数据中心的兴起。搜索、购物等应用面对两个同时增长的需求：**海量数据，以及海量用户。**

以网页搜索为例，先要抓取网页，再构建倒排索引，最后才能支持查询。网页数量太多，数据放不进一台机器；建立索引的计算量也超过一台机器能够有效完成的范围。因此，企业把许多计算机放进数据中心，让它们共同处理这些任务。

另一个压力来自用户规模。一个大型网站可能要服务数亿用户，这也需要许多机器。大量分布式系统的创新由这些实际需求推动。我们这学期要读的若干论文，包括今天的 MapReduce，就来自这样的发展背景。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="课堂板书 10:45 · 同样叫联网，压力换了地方"><img src="assets/screen/mit-6824-01-t0645.webp" width="1641" height="686" alt="课堂板书 10:45：历史背景：1980 年代局域网、DNS、电子邮件、AFS；1990 年代大型网站和数据中心。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">同样叫联网，压力换了地方</h4>
<p>先读局域网旁的 AFS，再看大型网站下方的搜索和购物。前一个问题是怎样共享远处的文件；后一个问题还要解释海量网页放在哪、同时来的请求怎么分。年代是板书给出的粗略阶段。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0665" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=665" title="从 11:05 打开原片（新标签页，原站可能有声音）">11:05</a>–15:15 云计算为什么进一步放大了需求

接下来是云计算。用户把自己的计算和数据移到别人运营的数据中心，例如 Amazon、Google 或 Microsoft 的数据中心。许多过去在桌面或笔记本上运行的应用，也转到云端运行，数据中心因而需要继续扩大。

变化还不只是“替别人运行一个应用”。云服务的客户自己也想建立大型网站，处理巨量数据，进行机器学习等大规模计算。他们也需要构建分布式系统。于是，云服务商开始提供更多基础设施，让客户能够利用大量机器，取得并行度、性能和存储容量。

这使分布式系统成为研究和工程开发都非常活跃的领域，变化快到很难完全跟上。即使我们花整个学期学习，也只能看到实际系统中的一小部分。

对学习者来说，一个很幸运的变化是：建设早期数据中心的工程师，虽然主要服务于企业内部需求，却发表了描述这些系统的论文。我们因此可以直接研究他们遇到的规模问题、采取的办法，以及为什么这些办法有效。

云计算又让原先只供企业内部使用的服务，成为其他人也能使用的公共服务。更多系统有了文档和公开接口，我们也能够学习这些案例。

<section class="lecture-slide rag-ppt" id="s0855" aria-labelledby="s0855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0855-original" title="课堂板书 14:15 · 从网站背后的技术，变成别人可以调用的服务"><img src="assets/screen/mit-6824-01-t0855.webp" width="1641" height="920" alt="课堂板书 14:15：历史板书增加 2000 年代云计算和带下划线的 active。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=855" title="从 14:15 打开原片（新标签页，原站可能有声音）" aria-label="从 14:15 打开原片（新标签页，原站可能有声音）"><time>14:15</time></a></div></header>
<div>
<h4 id="s0855-title">从网站背后的技术，变成别人可以调用的服务</h4>
<p>左边两枚箭头把网站应用和云计算连成一条线索。对外提供存储或计算以后，原先只在公司内部约定的失败语义，也得让使用者听得懂。</p>
</div>
</div>
</div>
</section>

我自己在 20 世纪 80 年代做博士研究时，分布式系统已经是一个重要领域，但当时的实际应用更多集中在局域网集群。几十年后，它在研究和工程实践中的重要性都大幅上升。关于这段背景，有问题吗？

## 并发和部分失败怎样叠在一起？

<span class="lecture-point" id="t0915" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=915" title="从 15:15 打开原片（新标签页，原站可能有声音）">15:15</a>–18:34 困难来自并发、部分失败和性能兑现

为什么这个领域值得用一个学期来学习？其中许多困难，大家会在实验里直接遇到。

首先是**大量并发的组成部分**。一个数据中心可能有成千上万台计算机同时运行；在 MapReduce 这样的任务里，许多机器甚至在合作解决同一个问题。大量软件同时推进，很难推理每一种交互下系统是否仍然正确。

其次是**部分失败**。一台机器停止工作，并不意味着整个计算停止。其他机器可能继续运行，甚至需要接管失败机器的工作。并发和部分失败叠加起来，会使正确性推理变得更加困难。

尤其麻烦的是：系统的一部分认为另一部分已经死了，但后者实际上还活着。真正发生的可能只是网络分区——两边不能相互通信，却都在继续计算，甚至都在服务客户端。有时客户端能够分别连接两边，而两边自己却不能互通。

这类情况会引出所谓的**脑裂（split brain）**：系统的不同部分各自行动，却无法协调它们对系统状态的认识。设计能处理这些情况的协议，是一个真正困难的技术问题。

最后，理论上有更多机器，并不意味着实际性能就会按比例提高。前面说增加机器可以增加容量，但只有工作可以非常独立地并行时，这才容易做到。实际系统通常存在相互依赖和共享资源，要让吞吐量随着机器数增长，并不简单。

<section class="lecture-slide rag-ppt" id="s1095" aria-labelledby="s1095-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1095-original" title="课堂板书 18:15 · 网络断了，两边都还在运行"><img src="assets/screen/mit-6824-01-t1095.webp" width="1641" height="920" alt="课堂板书 18:15：Challenges：大量并发部件、部分失败、兑现性能收益的困难。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1095" title="从 18:15 打开原片（新标签页，原站可能有声音）" aria-label="从 18:15 打开原片（新标签页，原站可能有声音）"><time>18:15</time></a></div></header>
<div>
<h4 id="s1095-title">网络断了，两边都还在运行</h4>
<p>上面两行连到 complexity：只要有并发，一边停下就不意味着另一边也停下。下面单列性能收益，是因为把错误处理清楚后，还得算一算多付出了多少协调开销。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1114" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1114" title="从 18:34 打开原片（新标签页，原站可能有声音）">18:34</a>–21:12 为什么学习 6.824

我想有四个理由。

一是它有意思：问题很难，但也有很有力量的解决办法，我们会在整个学期不断看到这些办法。

二是它用于真实系统。现实中对能够理解、建设分布式系统的人有很强的需求。

三是它适合做研究。这里还有很多尚未解决的问题；无论本科生还是研究生，都可以把它作为研究方向。

四是它提供一种独特的编程体验。如果喜欢构建系统，这门课的实验会让你真正动手。你会发现，把分布式程序写对相当困难，也会因此训练出过去可能没有用过的一类编程能力。

<section class="lecture-slide rag-ppt" id="s1245" aria-labelledby="s1245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1245-original" title="课堂板书 20:45 · 实践要回答纸上遗漏的问题"><img src="assets/screen/mit-6824-01-t1245.webp" width="1641" height="920" alt="课堂板书 20:45：学习动机：难题与有力的方案、真实使用、研究、动手。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1245" title="从 20:45 打开原片（新标签页，原站可能有声音）" aria-label="从 20:45 打开原片（新标签页，原站可能有声音）"><time>20:45</time></a></div></header>
<div>
<h4 id="s1245-title">实践要回答纸上遗漏的问题</h4>
<p>最下面的 hands-on 对应后面的编程实验。读论文时“失败就重试”只有一行；写程序时，旧请求忽然回来要不要接收，必须有确定的答案。</p>
</div>
</div>
</div>
</section>

我先停一下，看看大家有没有问题。可以在聊天区提问，也可以举手；助教也会帮忙留意。如果没有问题，我们就进入课程结构。

## 四个实验怎样一步步接起来？

<span class="lecture-point" id="t1272" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1272" title="从 21:12 打开原片（新标签页，原站可能有声音）">21:12</a>–24:41 论文、讲课与四个实验

讲课主要围绕重要思想展开，通常由一篇论文引导。论文往往是某个重要思想的系统案例。

阅读材料都在课表上。大多数论文要求大家回答一个问题，同时自己提出一个问题。我们会尽量在课上讨论这些问题。这样安排的重要目的，是让大家在上课之前已经读过论文，课堂上才能进一步深入。

课程还有编程实验。当年的安排是四个主要实验，每个实验可能再分成若干部分。

第一个是 MapReduce。你需要实现自己的 MapReduce 库，主题与今天的论文相近。

第二个是使用 **Raft** 做容错复制。完成各个部分后，你会得到一个可用于构建复制状态机的库：把状态机复制到多台机器上，即使其中一台停机，服务仍然能够继续运行。

第三个实验使用这个库，构建一个**具有容错能力的键值服务**。多台机器协作，向外提供一个服务。

不过，复制并不会自动给你更多吞吐量。为了保持服务的行为，这些机器需要按某种一致的顺序执行操作。第四个实验因此进一步构建**分片键值服务**：让许多类似第三个实验的服务实例并行工作，每个实例负责整个键空间的一部分，从而获得并行处理能力。

第四个实验还会根据负载变化，在机器之间移动键值数据。因此，大家不仅要保持数据正确，还需要处理重新分配数据的过程。

<section class="lecture-slide rag-ppt" id="s1455" aria-labelledby="s1455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1455-original" title="课堂板书 24:15 · 先复制一份服务，再把键空间拆给多组"><img src="assets/screen/mit-6824-01-t1455.webp" width="1641" height="920" alt="课堂板书 24:15：板书从讲课和论文连到四个实验：MapReduce、Raft、复制 KV、分片 KV。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1455" title="从 24:15 打开原片（新标签页，原站可能有声音）" aria-label="从 24:15 打开原片（新标签页，原站可能有声音）"><time>24:15</time></a></div></header>
<div>
<h4 id="s1455-title">先复制一份服务，再把键空间拆给多组</h4>
<p>右边是 2021 年的四个实验。第 2 项复制日志，第 3 项在其上做键值服务；第 4 项把键交给不同组。给同一组加副本与增加一组负责别的键，得到的并行度不同。</p>
</div>
</div>
</div>
</section>

> **版本提示：** 这里讲的是 2021 年四个实验。本课程站采用 2026 年五个实验，编号及接口对照见[公共资料](#/c/mit-6.824-2021)。

<span class="lecture-point" id="t1481" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1481" title="从 24:41 打开原片（新标签页，原站可能有声音）">24:41</a>–27:54 测试、项目、考试与助教支持

第二、三、四个实验逐步建立在前面的实现上。如果第二个实验里有一个 bug，它可能到第四个实验仍然影响你。

我们会提供测试，测试都是公开的，评分也依照这些测试。提交实现后，我们在自己的机器上运行相同测试；全部通过就能拿到对应的完整分数。

但这些测试并不容易通过。它们会尝试触发系统中的各种边界情况，而有些错误非常难调试：你知道某次执行出错，却很难定位它在什么条件下发生，以及原因是什么。

因此，建议大家早点开始。等到截止前一两晚再做，很可能卡在某个难以复现的问题上，还没有时间处理剩下的测试。

还有一个可选的期末项目，可以代替当年的第四个实验。项目由两到三人合作，构建一个与课程论文中讨论的系统同类的系统。你们先提出想法，我们给反馈；有时也可能建议项目范围不合适，最好仍然做第四个实验。如果对项目感兴趣，可以从现在开始思考，逐步讨论出一个值得做的题目。

考试有两次，一次大约在学期中间，一次在期末考试周。课程要求还包括实验、论文阅读，以及提交论文问题和答案。具体评分权重以课程网页为准。

<section class="lecture-slide rag-ppt" id="s1665" aria-labelledby="s1665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1665-original" title="课堂板书 27:45 · 公开的测试仍然可能很难调"><img src="assets/screen/mit-6824-01-t1665.webp" width="1641" height="920" alt="课堂板书 27:45：实验一侧补出公开测试、调试难度、可选项目与两次考试。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1665" title="从 27:45 打开原片（新标签页，原站可能有声音）" aria-label="从 27:45 打开原片（新标签页，原站可能有声音）"><time>27:45</time></a></div></header>
<div>
<h4 id="s1665-title">公开的测试仍然可能很难调</h4>
<p>Labs 边上同时写了 public 和 tricky。知道测试代码不等于知道两台机器的消息这次按什么顺序抵达。下方的 optional project 和两次考试是当年安排。</p>
</div>
</div>
</div>
</section>

四位助教会安排答疑时间，帮助大家处理实验中遇到的问题。下面请他们介绍一下自己。

<span class="lecture-point" id="t1674" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1674" title="从 27:54 打开原片（新标签页，原站可能有声音）">27:54</a>–29:01 助教介绍

**Lily Tsai：** 我是 PDOS 的三年级研究生，Frans 是我的导师。我知道他很擅长教学，希望大家会喜欢这门课，也期待这个学期和大家合作。

**David Morejon：** 我是第二学期的学生，去年春季上过 6.824，当时课程前半段在线下、后半段远程进行。希望这学期能够结合两种方式的优点。

**Jose Javier Gonzalez：** 我是四年级研究生，研究机器学习问题。在研究生第一年上过这门课，很喜欢它，期待和大家一起学习。

**Cel Skeggs：** 我使用 they/them 代词，是 PDOS 的一年级硕士生。几年前上过这门课，有很好的学习体验，很高兴能帮助大家学习。

<span class="lecture-point" id="t1741" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1741" title="从 29:01 打开原片（新标签页，原站可能有声音）">29:01</a>–30:49 问答：实验怎样模拟机器，结果有实际用途吗

**问：实验里的分布式系统怎么运行？多台机器是模拟的吗？**

答：是的。我们在同一台机器上运行多个进程，用它们模拟不同的机器。实验提供自己的 RPC 库，让程序表现得像运行在物理上分开的机器上，虽然实际上都在本机。

> **编者校注：** 这是课堂对实验环境的概述，不意味着每个实验都使用同一套 RPC 实现。2026 Lab 1 的进程与 socket 约定见实验说明。

**问：第四个实验最后做出的系统，和现有软件相似吗？**

答：相似。你构建的系统与实际中常见的键值服务有很多共同点，当然也会有区别，后面的课程会讨论。键值服务是数据中心里非常常见的基础设施，许多公司都在运行；它们面对的问题，与大家实验里面对的问题十分接近。

我们会实现一个具有较强语义的服务，有些实际产品选择的语义会更弱，为什么这样选择也会在课上讨论。Raft 本身就是在实际系统中广泛使用的协议。

<span class="lecture-point" id="t1849" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1849" title="从 30:49 打开原片（新标签页，原站可能有声音）">30:49</a>–32:48 问答：前一个实验有 bug，后面怎么办

**问：如果第二个实验有 bug，甚至没有被测试发现，后续实验会得到标准实现吗？还是继续使用自己的代码？**

答：继续使用自己的代码。

我们尽可能把测试做好，但测试很难覆盖所有情况。每次发现漏掉的情况，我们都会改进测试。通过测试后，我们希望你的实现已经能够支撑后续实验的使用方式。

不过，重写一次甚至两次自己的实现并不罕见。尤其在第二、第三个实验中，程序或库的组织方式很重要，需要认真思考。随着理解加深，你可能会决定回头调整结构。

今年我们还安排几次实验问答课，会介绍、走读我们的解决思路。大家可以把它与自己的设计作比较，为后续实验吸收一些有用的想法。

还有问题吗？欢迎随时打断。我希望课堂逐渐变得更有互动性，可能需要几讲才能适应。

## 应用能向基础设施要什么保证？

<span class="lecture-point" id="t1968" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=1968" title="从 32:48 打开原片（新标签页，原站可能有声音）">32:48</a>–36:07 关注基础设施，以及它向应用提供的抽象

在进入案例之前，先明确课程的视角：我们主要研究的是**支撑应用的基础设施**，而不是应用本身。

这些基础设施大致分三类：

- **存储**：例如键值服务和文件系统，负责保存数据。
- **计算**：用于组织和执行分布式计算的框架，MapReduce 是典型例子。
- **通信**：让不同部分能够互相交互。

我们在通信系统本身上花的时间较少，那更接近网络课程的主题；但网络与分布式系统之间的契约仍然非常重要。周四要讲的远程过程调用 RPC，就是实验的重要构件。

例如，RPC 究竟提供“最多一次”“至少一次”，还是“恰好一次”的语义？这些问题决定上层程序能怎样使用通信接口。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="课堂板书 35:45 · 要隐藏什么，又必须让上层知道什么？"><img src="assets/screen/mit-6824-01-t2145.webp" width="1641" height="920" alt="课堂板书 35:45：课程焦点是基础设施及其抽象，包含存储、计算、通信和 RPC。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">要隐藏什么，又必须让上层知道什么？</h4>
<p>左边的存储与计算是重点；通信下面特意点出 RPC。右边的 abstractions 提醒读者：接口能把发包细节藏起来，却必须说清楚一次调用没收到答复意味着什么。</p>
</div>
</div>
</div>
</section>

我们要寻找的是那些已被证明有用的抽象：RPC、MapReduce 库、键值服务等。很多时候，希望它们在应用看来尽量接近熟悉的单机顺序抽象。

比如，一个分布式存储系统最好看起来像笔记本上的文件系统：操作行为容易理解，但内部借助复制获得更好的容错能力，借助多台机器获得更高性能。

实际做到这一点非常困难。有些系统看起来像单机服务，却不完全具有相同语义。这种差距，会在后续课程反复出现。

<span class="lecture-point" id="t2167" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2167" title="从 36:07 打开原片（新标签页，原站可能有声音）">36:07</a>–38:26 容错：可用性与可恢复性

第一个反复出现的主题是容错，可以从两个角度理解。

**可用性（availability）**：发生故障时，系统仍能提供服务。这种指标经常被表达为“几个九”，即服务在多大比例的时间里可用。

**可恢复性（recoverability）**：机器崩溃之后，重启回来能恢复状态，并重新加入系统。

为什么恢复同样重要？如果机器只会逐台坏掉，却不能被修复并重新加入，那么剩余机器迟早会耗尽，服务最终还是会停止。长期维持可用性，需要持续修复系统。

机器回来以后，不能只启动进程就算完成了。它必须恢复适当的状态，然后才能继续参与分布式协议。这个过程本身很难。

用于提高可用性的关键技术是**复制**。用于恢复的技术则包括**日志和事务**，以及把必要状态写到持久存储。这样即使断电，重新启动之后，磁盘上仍然保留着恢复所需的数据。

<section class="lecture-slide rag-ppt" id="s2295" aria-labelledby="s2295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2295-original" title="课堂板书 38:15 · 机器坏了能否继续，机器回来能否接上"><img src="assets/screen/mit-6824-01-t2295.webp" width="1641" height="688" alt="课堂板书 38:15：容错分成可用性和可恢复性，分别标有复制及日志、事务。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2295" title="从 38:15 打开原片（新标签页，原站可能有声音）" aria-label="从 38:15 打开原片（新标签页，原站可能有声音）"><time>38:15</time></a></div></header>
<div>
<h4 id="s2295-title">机器坏了能否继续，机器回来能否接上</h4>
<p>顺着 fault tolerance 右边的两条线分别读。上面问谁还能对外服务，下面问崩溃后拿什么恢复。正在服务的副本和可重放的日志，回答的不是同一个问题。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2306" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2306" title="从 38:26 打开原片（新标签页，原站可能有声音）">38:26</a>–40:37 一致性：Get 究竟应该读到什么

第二个主题是一致性。它是服务针对并发和故障条件，向操作提供的行为契约。

理想情况是：即使内部由许多机器复制数据、共同工作，对外行为仍然像一台顺序执行的机器。

以键值服务为例，最直接的问题是：**Get 会不会返回最近一次 Put 写入的值？**

如果只有一台机器，而且所有操作一个接一个执行——先做几次 Put，再做几次 Get——答案似乎很简单。我们自然希望读到最后一次写入的值。

但当系统有并发、有故障、还有许多机器时，怎样定义并提供一个恰当的契约，就不再显而易见。

我们会遇到许多不同的契约。有些提供较强一致性，尽量接近顺序机器；有些只提供较弱保证。例如，最终一致性允许某次写入的结果不是立即可见，而是在后续传播后才被读到。

<section class="lecture-slide rag-ppt" id="s2415" aria-labelledby="s2415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2415-original" title="课堂板书 40:15 · 把“一致”变成一个可以询问的结果"><img src="assets/screen/mit-6824-01-t2415.webp" width="1641" height="920" alt="课堂板书 40:15：一致性板书询问 Get 是否返回最后一次 Put 的值，上方并列可用性与恢复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2415" title="从 40:15 打开原片（新标签页，原站可能有声音）" aria-label="从 40:15 打开原片（新标签页，原站可能有声音）"><time>40:15</time></a></div></header>
<div>
<h4 id="s2415-title">把“一致”变成一个可以询问的结果</h4>
<p>看下方写出的 get 和 last put。即使每台机器都还在应答，也要追问这次读允许返回哪次写的值。若两次写重叠，还得先给“最后”下定义。</p>
</div>
</div>
</div>
</section>

这些选择不是随意产生的，它们与性能目标直接相关。

<span class="lecture-point" id="t2437" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2437" title="从 40:37 打开原片（新标签页，原站可能有声音）">40:37</a>–43:44 性能、长尾与实现难题

系统往往希望获得高性能，比如吞吐量随着机器数增长。但强一致性通常需要机器之间通信，复制容错也需要把数据从一台机器传给另一台机器。如果还要等待数据写入持久存储，又会付出额外代价。

因此，容错、一致性和性能很难同时做到理想状态。实际系统会作出不同权衡：为了提高性能，可能选择更弱的一致性，或者减少某些容错保证。我们会研究这个设计范围中的许多不同位置。

性能本身至少有两个方面。

一个是**吞吐量**：买更多机器，希望单位时间能完成更多工作。

另一个是**延迟**：希望单个请求迅速完成。这往往更难。大型网站的一次用户请求，可能需要许多机器共同参与。只要其中一台非常慢，比如磁盘存在问题，整个请求都可能被它拖住。

这种少数慢响应对用户体验的影响，通常涉及**尾延迟（tail latency）**。今天的 MapReduce 论文也会遇到同类问题：最后几个任务很慢，就可能拖延整个作业。

还有一个贯穿课程、尤其贯穿实验的主题，是实现。如何管理并发，怎样实现 RPC，怎样在崩溃和并发同时存在时兼顾性能、一致性和容错，这些都会增加程序复杂度。

<section class="lecture-slide rag-ppt" id="s2595" aria-labelledby="s2595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2595-original" title="课堂板书 43:15 · 快，指单位时间做得多，还是最后一项等得短？"><img src="assets/screen/mit-6824-01-t2595.webp" width="1641" height="920" alt="课堂板书 43:15：性能分为吞吐量和尾延迟，底部写下实现。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2595" title="从 43:15 打开原片（新标签页，原站可能有声音）" aria-label="从 43:15 打开原片（新标签页，原站可能有声音）"><time>43:15</time></a></div></header>
<div>
<h4 id="s2595-title">快，指单位时间做得多，还是最后一项等得短？</h4>
<p>在 performance 右边，一条线指向吞吐量，另一条指向延迟。tail 写在延迟旁：一批任务必须全部完成时，许多机器已经空闲和整个作业仍在等，可以同时发生。</p>
</div>
</div>
</div>
</section>

以上就是主要主题。接下来进入第一个系统案例。

## 谁来处理大规模计算里的失败？

<span class="lecture-point" id="t2624" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2624" title="从 43:44 打开原片（新标签页，原站可能有声音）">43:44</a>–46:04 为什么选 MapReduce

MapReduce 很适合作为第一篇案例，因为它同时涉及课程中的许多问题：容错、性能、尾延迟，以及怎样把这些能力组织成一个系统。

这篇论文影响很大。到授课时，Google 内部已经不再完全按照论文中的原始系统运行，但仍使用从这些思想发展而来的系统；其他地方也有很多类似的库和后续计算模型。我们之后还会学习其中一些。

它也是第一个实验的主题。有的同学可能在 MIT 6.033 或其他地方见过这篇论文，但这里会更深入，因为你要真正实现一个 MapReduce 库。

亲手实现时，许多原本没有仔细想过的问题就会出现。完成实验以后，你对这个系统的理解应当明显不同于只看过它的介绍。

<section class="lecture-slide rag-ppt" id="s2745" aria-labelledby="s2745-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2745-original" title="课堂板书 45:45 · 读 MapReduce 的三个角度"><img src="assets/screen/mit-6824-01-t2745.webp" width="1137" height="794" alt="课堂板书 45:45：MapReduce：课程实例、影响力、第一个实验。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2745" title="从 45:45 打开原片（新标签页，原站可能有声音）" aria-label="从 45:45 打开原片（新标签页，原站可能有声音）"><time>45:45</time></a></div></header>
<div>
<h4 id="s2745-title">读 MapReduce 的三个角度</h4>
<p>Illustration 看它怎样把前面的问题放进同一个系统；Influential 看后来哪些思想还在；Lab 1 则把视角从使用框架的人换成实现框架的人。</p>
</div>
</div>
</div>
</section>

讲师询问是否有问题，等待片刻后继续。

<span class="lecture-point" id="t2764" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2764" title="从 46:04 打开原片（新标签页，原站可能有声音）">46:04</a>–48:30 背景：让非专家也能处理海量数据

论文来自 Google 的 Jeffrey Dean 和 Sanjay Ghemawat。背景是早期数据中心中的大规模数据处理：例如为整个互联网的网页建立倒排索引。

这些计算需要处理 TB 级数据，可能持续数小时。索引是一个代表性应用，其他工程师也希望对已经抓取的网页进行自己的数据分析。

<section class="lecture-slide rag-ppt" id="s2835" aria-labelledby="s2835-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2835-original" title="课堂板书 47:15 · 网页索引的难处不在那一次加法"><img src="assets/screen/mit-6824-01-t2835.webp" width="1641" height="592" alt="课堂板书 47:15：Google 计算的背景：处理 TB 级数据、运行数小时，例子是 Web indexing。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2835" title="从 47:15 打开原片（新标签页，原站可能有声音）" aria-label="从 47:15 打开原片（新标签页，原站可能有声音）"><time>47:15</time></a></div></header>
<div>
<h4 id="s2835-title">网页索引的难处不在那一次加法</h4>
<p>multi-hours 和 terabytes 分别指时间与数据量。两者叠在一起，让“每台参与机器都好好的，一直到最后”成了很昂贵的假设。</p>
</div>
</div>
</div>
</section>

问题在于，在大量机器上运行数小时，期间出现机器故障的可能性很高。编写这样的应用，就必须考虑容错。如果每位想做数据分析的工程师，都要先掌握分布式系统的所有复杂细节，门槛就太高了。

作者希望摆脱这个困境：**让不具备分布式系统专长的程序员，也能编写利用大量机器的应用。**

<span class="lecture-point" id="t2910" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=2910" title="从 48:30 打开原片（新标签页，原站可能有声音）">48:30</a>–50:41 办法：限制编程形式，让框架处理分布式细节

MapReduce 不是一个可以自动接管任意应用的通用库。你必须把程序写成特定形式：提供 Map 函数和 Reduce 函数，这些函数采用函数式、无状态的计算风格。

程序员写的是相对普通的顺序代码，把这两个函数交给框架。框架负责分布式执行的细节：把程序安装、运行到多台机器上，分配负载，处理慢机器，处理崩溃。

<section class="lecture-slide rag-ppt" id="s3015" aria-labelledby="s3015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3015-original" title="课堂板书 50:15 · 分工线画在两个函数外面"><img src="assets/screen/mit-6824-01-t3015.webp" width="1641" height="920" alt="课堂板书 50:15：Map 与 Reduce 是顺序代码，MR 处理分布式工作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3015" title="从 50:15 打开原片（新标签页，原站可能有声音）" aria-label="从 50:15 打开原片（新标签页，原站可能有声音）"><time>50:15</time></a></div></header>
<div>
<h4 id="s3015-title">分工线画在两个函数外面</h4>
<p>在 Approach 处向右分岔：上支是应用作者编写的顺序函数，下支是框架处理的分布式执行。换了机器重跑后，应用函数仍应能从同一份输入得到所需结果。</p>
</div>
</div>
</div>
</section>

于是，应用程序员不必在自己的 Map 和 Reduce 函数里操心这些问题。从应用的角度看，许多分布式机制是透明的。

这种便利依赖计算模型的限制。例如，要构建一个在线键值服务，就不能指望直接用这里的 MapReduce 库来替代服务框架。它主要适合 Google 当时大量存在的那类任务：处理巨量数据，扫描网页，进行批量分析，再从中计算出所需结果。

应用必须适合这个模型，才能从框架的自动处理能力中获益。

## 从三份文件到三组词频

<span class="lecture-point" id="t3041" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3041" title="从 50:41 打开原片（新标签页，原站可能有声音）">50:41</a>–53:21 三份文件的词频统计：Map 阶段

先看一个抽象图。假设有三个输入文件 `f1`、`f2`、`f3`。Google 的真实任务当然会有更多文件，这里只画三个，便于讲解。

每个文件由用户编写的 Map 函数处理，产生一些中间结果。经典例子是词频统计：统计整个数据集中每个词出现了多少次。

每遇到一个词，Map 就输出一个键值对：键是这个词，值是 `1`。同一个词在文件中出现多次，就会输出多个相同的 `(词, 1)`。

按题设与讲义，每个词在对应文件中只出现一次。先算出应有的中间结果，再同板书对照：

| 输入 | Map 的中间输出 |
|---|---|
| `f1` 含 `a`、`b` | `(a,1)`、`(b,1)` |
| `f2` 含 `b` | `(b,1)` |
| `f3` 含 `a`、`c` | `(a,1)`、`(c,1)` |

<section class="lecture-slide rag-ppt" id="s3195" aria-labelledby="s3195-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3195-original" title="课堂板书 53:15 · 先竖着读：每个文件给出了哪几条记录？"><img src="assets/screen/mit-6824-01-t3195.webp" width="1641" height="920" alt="课堂板书 53:15：三个文件向下映射成三列中间记录。第三列末尾的 c,2 与题设不符。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3195" title="从 53:15 打开原片（新标签页，原站可能有声音）" aria-label="从 53:15 打开原片（新标签页，原站可能有声音）"><time>53:15</time></a></div></header>
<div>
<h4 id="s3195-title">先竖着读：每个文件给出了哪几条记录？</h4>
<p>f1 给出 a 和 b，f2 只给 b，f3 给 a 和 c。注意 f3 下方手写成了 c,2；题设、当年文字讲义和稍后的最终输出都是 c 出现一次。这里按 c,1 推演，并保留原笔迹供对照。</p>
</div>
</div>
</div>
</section>

不同 Map 可以完全独立地运行，各自处理自己的输入文件，彼此不需要通信。这正是获得并行度和扩展到大数据集的基础。

<span class="lecture-point" id="t3201" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3201" title="从 53:21 打开原片（新标签页，原站可能有声音）">53:21</a>–55:40 Shuffle 与 Reduce：把同一个词聚到一起

接下来，把不同 Map 产生的相同键放在一起。这一过程称为 **shuffle**。

<section class="lecture-slide rag-ppt" id="s3225" aria-labelledby="s3225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3225-original" title="课堂板书 53:45 · 再横着读：同一个词散在了哪几列？"><img src="assets/screen/mit-6824-01-t3225.webp" width="1641" height="920" alt="课堂板书 53:45：长框横跨三列，把 f1 与 f3 的两个 a,1 交给同一次 Reduce。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3225" title="从 53:45 打开原片（新标签页，原站可能有声音）" aria-label="从 53:45 打开原片（新标签页，原站可能有声音）"><time>53:45</time></a></div></header>
<div>
<h4 id="s3225-title">再横着读：同一个词散在了哪几列？</h4>
<p>横框只穿过第一列和第三列的 a。它把两条记录组成同一组交给 Reduce；中间一列没有 a，不需要补一条虚构的零记录。</p>
</div>
</div>
</div>
</section>

对于键 `a`，框架把两个 Map 输出的值收集起来，把 `a` 和值列表 `[1,1]` 交给 Reduce。注意，此时只是把值聚在一起，还没有替用户完成求和。词频程序的 Reduce 将它们相加，得到 `(a,2)`。

同理，`b` 得到两个 `1`，输出 `(b,2)`；`c` 只有一个 `1`，输出 `(c,1)`。

一旦各自需要的数据已经收集齐，负责不同键的 Reduce 就能独立运行。真正昂贵的部分往往在中间：Reduce 必须从各个 Map 那里取得属于自己的数据。

因此，框架需要联系产生中间结果的机器，取出相关部分，按键排序、归组，再调用 Reduce。论文强调的一个主要成本，就是 Map 与 Reduce 之间的数据搬运。

<section class="lecture-slide rag-ppt" id="s3315" aria-labelledby="s3315-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3315-original" title="课堂板书 55:15 · 两个横框与一条短箭头"><img src="assets/screen/mit-6824-01-t3315.webp" width="1641" height="920" alt="课堂板书 55:15：a 和 b 各成一组、各计两次，c 只计一次。底部写明 shuffle 昂贵。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3315" title="从 55:15 打开原片（新标签页，原站可能有声音）" aria-label="从 55:15 打开原片（新标签页，原站可能有声音）"><time>55:15</time></a></div></header>
<div>
<h4 id="s3315-title">两个横框与一条短箭头</h4>
<p>最右边从上到下是 a,2、b,2、c,1。前两行要把不同文件中的记录会合，第三行只有一条记录。左下角的 Expensive: shuffle 指的是把它们调到一起的成本，不是对 1 做加法的成本。</p>
</div>
</div>
</div>
</section>

关于这个抽象图，有什么问题？

<span class="lecture-point" id="t3340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3340" title="从 55:40 打开原片（新标签页，原站可能有声音）">55:40</a>–56:49 问答：能用 MapReduce 排序吗

**问：并不是所有问题都能写成 MapReduce。那数组排序可以吗？**

答：可以，排序正是论文重点展示的应用之一。可以把输入分成许多部分，再把中间结果分到若干桶里，各个 Reduce 一侧对自己的桶排序，最后得到有序输出。

排序还有一个特点：输入、中间结果和输出的数据规模基本相同。另一些应用可能在 Map 后把数据大幅缩小，而排序不能靠筛掉大部分输入来减少 shuffle 的数据量。

> **编者校注：** 课堂这里只口头概述分桶排序。全局有序还依赖按键范围分区，不能由“任意分桶后桶内有序”推出。具体前提见[课程资料 §2](#/c/mit-6.824-2021/lec/lec01?v=materials)。

<span class="lecture-point" id="t3409" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3409" title="从 56:49 打开原片（新标签页，原站可能有声音）">56:49</a>–57:57 切换到论文与等待

讲师准备切换到论文，查看具体编程接口。共享界面的菜单暂时找不到，因此有一段操作和等待；随后恢复共享，询问大家是否能看到论文。

<section class="lecture-slide rag-ppt" id="s3465" aria-labelledby="s3465-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3465-original" title="论文投屏 57:45 · 从手写的三个文件，切到两个函数"><img src="assets/screen/mit-6824-01-t3465.webp" width="686" height="659" alt="论文投屏 57:45：论文 §2.1 共享屏幕：词频程序中的 Map 和 Reduce 两段伪代码。" /></figure>
<div><span>论文投屏</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3465" title="从 57:45 打开原片（新标签页，原站可能有声音）" aria-label="从 57:45 打开原片（新标签页，原站可能有声音）"><time>57:45</time></a></div></header>
<div>
<h4 id="s3465-title">从手写的三个文件，切到两个函数</h4>
<p>左栏是论文 §2.1 的词频例子。对照刚才的竖列和横框，先找到上半段逐词发出记录的地方，再看下半段遍历的是一组计数而非原文。</p>
</div>
</div>
</div>
</section>

聊天区已有几个问题。讲师表示，其中一些会在接下来的实现讲解中讨论；如果讲完仍未回答，请再次提出。

<span class="lecture-point" id="t3477" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3477" title="从 57:57 打开原片（新标签页，原站可能有声音）">57:57</a>–60:15 词频函数里，应用程序员实际写什么

现在看论文里的词频例子。

Map 接收一个键和一个值。在这个例子里，输入键是文档名，例如 `f1` 或 `f2`；值是文档内容。词频计算并不特别关心文档名，而是遍历内容里的词，逐个输出 `(词,1)`。

程序员只需要写这个简单函数。中间键值对如何被保存、传输到别的机器，并不需要由这个函数安排。

Reduce 也接收两个参数：一个词，以及这个词对应的一组计数。在最简单的词频例子里，就是一串 `1`。它遍历这组值，将计数相加，再输出最终结果。

<section class="lecture-slide rag-ppt" id="s3585" aria-labelledby="s3585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3585-original" title="课堂批注 59:45 · 同样叫 value，走到 Reduce 时已经换了内容"><img src="assets/screen/mit-6824-01-t3585.webp" width="686" height="659" alt="课堂批注 59:45：蓝笔圈出 Map 的输入内容，标出 EmitIntermediate、Reduce 的参数、求和循环和最终 Emit。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3585" title="从 59:45 打开原片（新标签页，原站可能有声音）" aria-label="从 59:45 打开原片（新标签页，原站可能有声音）"><time>59:45</time></a></div></header>
<div>
<h4 id="s3585-title">同样叫 value，走到 Reduce 时已经换了内容</h4>
<p>上面圈出的 value 是一整份文档；下面划线的 values 是同一个词的一串计数。蓝色括号内是累加过程，最后一笔划在输出上。按键分组的代码没出现在这两个函数中。</p>
</div>
</div>
</div>
</section>

所以，从应用作者的角度看，代码几乎就是普通的顺序程序。词频这个例子很简单，复杂应用可能有更多代码，但仍然保持顺序计算的形式。

程序中不必写“某台机器崩溃了怎么办”，也不必自行处理机器间的负载不平衡；这些工作交给 MapReduce 库。

这种抽象使许多程序员能够处理单台机器根本容纳不下的数据集，例如整个互联网的网页数据。这里重要的不是词频函数有多复杂，而是这么简单的函数可以被框架扩展到很多机器上执行。

## 从一段代码到一群 worker

<span class="lecture-point" id="t3615" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3615" title="从 60:15 打开原片（新标签页，原站可能有声音）">60:15</a>–63:38 从用户程序走到 worker 和协调器

下面用论文的执行示意图理解实现。

用户的 Map、Reduce 与 MapReduce 库链接成一个程序，再交给 Google 的作业调度系统。调度系统寻找一批机器，在上面启动 worker 进程。论文评估使用的集群大约有 1,800 台机器；worker 在适当的时候调用用户提供的函数。

<section class="lecture-slide rag-ppt" id="s3645" aria-labelledby="s3645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3645-original" title="课堂批注 60:45 · 先认出控制路径"><img src="assets/screen/mit-6824-01-t3645.webp" width="1609" height="893" alt="课堂批注 60:45：Figure 1：老师在用户程序旁画箭头，虚线通往主控和两类 worker。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3645" title="从 60:45 打开原片（新标签页，原站可能有声音）" aria-label="从 60:45 打开原片（新标签页，原站可能有声音）"><time>60:45</time></a></div></header>
<div>
<h4 id="s3645-title">先认出控制路径</h4>
<p>看最上面的 User Program，虚线标为 fork。主程序要启动执行环境、分配工作，不是从这个椭圆把全部输入复制给每个 worker。实线表示另一条路径。</p>
</div>
</div>
</div>
</section>

另一个重要进程，论文叫 **master**，实验叫 **coordinator（协调器）**。它组织 worker 的工作，给它们分配任务。

整次 MapReduce 应用执行叫一个 **job（作业）**；作业中的 Map 工作或 Reduce 工作叫 **task（任务）**。

协调器先把相应输入分配给 worker。worker 运行 Map，产生中间结果，并把这些结果保存在运行该 Map 的机器的本地磁盘上。

<section class="lecture-slide rag-ppt" id="s3735" aria-labelledby="s3735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3735-original" title="课堂批注 62:15 · 主控知道位置，中间块却留在本地"><img src="assets/screen/mit-6824-01-t3735.webp" width="1609" height="893" alt="课堂批注 62:15：Master 下发任务，中间文件被圈出，图下标明保存在本地磁盘。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3735" title="从 62:15 打开原片（新标签页，原站可能有声音）" aria-label="从 62:15 打开原片（新标签页，原站可能有声音）"><time>62:15</time></a></div></header>
<div>
<h4 id="s3735-title">主控知道位置，中间块却留在本地</h4>
<p>第二个箭头指向 Master，蓝圈圈住中间文件的一块。Map 报告的是在哪里能找到这块；中间块本身并没有沿虚线交给 Master 储存。</p>
</div>
</div>
</div>
</section>

完成后，worker 告诉协调器任务已完成，以及中间结果放在哪里。随后，在课堂描述的两阶段流程里，Map 完成后开始 Reduce：Reduce worker 根据这些位置信息，从各个 Map worker 收集中间结果，按键排序，再针对每个键及其值列表调用 Reduce。

Reduce 的结果写入输出文件。最后得到一组输出文件，构成整个作业的结果。

<section class="lecture-slide rag-ppt" id="s3795" aria-labelledby="s3795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3795-original" title="课堂批注 63:15 · 一个 Reduce 任务，为什么伸出好几条线？"><img src="assets/screen/mit-6824-01-t3795.webp" width="1609" height="893" alt="课堂批注 63:15：蓝笔从 Reduce 侧指向多份中间数据，并指出 output file 0 与 1。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3795" title="从 63:15 打开原片（新标签页，原站可能有声音）" aria-label="从 63:15 打开原片（新标签页，原站可能有声音）"><time>63:15</time></a></div></header>
<div>
<h4 id="s3795-title">一个 Reduce 任务，为什么伸出好几条线？</h4>
<p>右边的 worker 要从不同 Map 的中间文件里取同一分区。最右边分开圈出了两个 output file：文件数由 Reduce 分区数决定，不按词的种类计数。</p>
</div>
</div>
</div>
</section>

输入文件存放在 **GFS（Google File System）** 中，最终输出也写入 GFS。中间文件则不同：它们保存在 worker 所在机器的本地文件系统中，并不写入 GFS。下一周会专门学习 GFS。

> **编者校注：** 一个 Reduce 任务处理一个分区，通常会多次调用用户 Reduce 函数；并非每个键对应一个独立输出文件。课堂的阶段概述也不意味着论文禁止 shuffle 与 Map 重叠。两个细节分别见课程资料 §2、§3。

<span class="lecture-point" id="t3818" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3818" title="从 63:38 打开原片（新标签页，原站可能有声音）">63:38</a>–65:29 问答：远程读取到底有没有传数据

**问：图里的 remote read，真的会把数据传给 reducer 吗？**

答：会。中间结果位于运行 Map 的机器的磁盘上，Reduce 会到各个 Map worker 那里取得属于自己的那部分键值数据。在这个位置，数据确实通过网络传输。

<section class="lecture-slide rag-ppt" id="s3825" aria-labelledby="s3825-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3825-original" title="课堂批注 63:45 · 两端都写着 GFS，中间为什么没有？"><img src="assets/screen/mit-6824-01-t3825.webp" width="1609" height="893" alt="课堂批注 63:45：输入与输出两端标出 GFS，中间数据位于各 Map 机器本地。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3825" title="从 63:45 打开原片（新标签页，原站可能有声音）" aria-label="从 63:45 打开原片（新标签页，原站可能有声音）"><time>63:45</time></a></div></header>
<div>
<h4 id="s3825-title">两端都写着 GFS，中间为什么没有？</h4>
<p>左边的输入和右边的输出都交给全局文件系统。中间一排小块没有这层保障：存它的机器失联，即便曾经报告过完成，别人也未必读得到。</p>
</div>
</div>
</div>
</section>

图的前半段为什么可能几乎没有网络数据传输？因为调度会尽量把 Map 放到已经拥有输入的机器上。

集群机器同时运行 GFS 进程和 MapReduce worker。如果输入的 GFS 副本就在这台机器的本地磁盘，Map 就可以通过 GFS 在本地读到它，然后把中间结果继续写到本地磁盘。

到 Reduce 拉取中间结果时，才发生跨机器的数据传输。Reduce 将最终输出写回 GFS 时，也可能产生网络通信。

这里的关键是区分不同的数据路径：读取本地输入、写本地中间文件、远程拉取中间结果，以及写全局输出，它们的网络成本不同。

<section class="lecture-slide rag-ppt" id="s3915" aria-labelledby="s3915-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3915-original" title="课堂批注 65:15 · 大圈里的工作尽量留在输入所在的机器"><img src="assets/screen/mit-6824-01-t3915.webp" width="1609" height="893" alt="课堂批注 65:15：Figure 1 左半被圈起，net 箭头指向跨机器读取中间结果的位置。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3915" title="从 65:15 打开原片（新标签页，原站可能有声音）" aria-label="从 65:15 打开原片（新标签页，原站可能有声音）"><time>65:15</time></a></div></header>
<div>
<h4 id="s3915-title">大圈里的工作尽量留在输入所在的机器</h4>
<p>左侧的大圈把输入分片、Map 和本地写放在一起。右下方 net 的箭头才是提问中的远程读取。这里画的是利用局部性的机会，不是承诺所有读写都不会走网络。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3929" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=3929" title="从 65:29 打开原片（新标签页，原站可能有声音）">65:29</a>–67:17 问答：谁准备输入，谁按键排序

**问：协调器负责把数据分开，再放到每个 worker 上吗？**

答：不是这里所说的这种工作方式。运行用户程序时，你会指定要处理哪些输入文件，例如 `f1`、`f2`、`f3`、`f4`。这些文件已经存在于 GFS 中。作业描述的一部分，就是列出这些待处理的输入。

**问：排序究竟是谁做的？怎么做？**

答：MapReduce 库在把输入交给用户 Reduce 函数之前，会进行必要的排序和归组。

例如，键 `a`、`b`、`c` 的数据可能都分到同一个 worker。它收到的记录原本是混杂的：`(a,1)`、`(b,1)`、另一个 `(a,1)`、`(c,1)`，等等。

库先按键整理，把所有 `a` 放在一起，所有 `b` 放在一起，所有 `c` 放在一起。然后把某一个键及其对应的值列表，交给用户 Reduce 函数。

所以，用户函数并不负责从一大堆混杂的键里找出属于自己的数据；框架先完成这一准备工作。

<section class="lecture-slide rag-ppt" id="s4035" aria-labelledby="s4035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4035-original" title="课堂批注 67:15 · 最上面的文件名和右边的键值对分属两层"><img src="assets/screen/mit-6824-01-t4035.webp" width="1609" height="893" alt="课堂批注 67:15：顶上追加输入文件名，Reduce 一侧补写未分组的 a、b、c 键值对。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4035" title="从 67:15 打开原片（新标签页，原站可能有声音）" aria-label="从 67:15 打开原片（新标签页，原站可能有声音）"><time>67:15</time></a></div></header>
<div>
<h4 id="s4035-title">最上面的文件名和右边的键值对分属两层</h4>
<p>f1、f2、f3 写在 User Program 旁边，告诉框架从哪里读。右侧混在一起的键值对却要先按键排好，才能把每组值交给应用的 Reduce 函数。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4037" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4037" title="从 67:17 打开原片（新标签页，原站可能有声音）">67:17</a>–68:11 问答：它和函数式编程有什么关系

讲师准备转向容错问题，这时有同学追问。

**问：更大的思路是不是，许多函数式计算可以写成 MapReduce？**

答：是的。名字本身就在提示这个关系：Map 和 Reduce 是函数式语言、函数式编程风格中很常见的操作，MapReduce 的灵感正来自这里。

这也正好把讨论引向容错，因为函数式的性质对于重新执行任务非常重要。

## 何时可以重做，何时必须只交一份？

<span class="lecture-point" id="t4091" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4091" title="从 68:11 打开原片（新标签页，原站可能有声音）">68:11</a>–69:50 worker 不响应，就重新派发任务

如果 worker 失败，协调器负责注意到它，并安排任务重新执行。当然，并不是协调器亲自执行 Map 或 Reduce；它决定哪项工作需要重做，再把任务交给 worker。

典型情况是：某台机器在一段时间内没有响应，协调器就把它当成已经崩溃。等另一个 worker 空闲、请求新任务时，协调器把先前派过的任务再次派出去。

因此，基本的容错方案是：如果协调器迟迟没有收到某个 worker 的完成报告，就让另一个 worker 重做这项工作。

这马上引出一个问题：**同一个 Map 任务有没有可能运行两次，甚至两次都完成？**

<section class="lecture-slide rag-ppt" id="s4185" aria-labelledby="s4185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4185-original" title="课堂板书 69:45 · 暂停一下：第二次派发能取消第一次执行吗？"><img src="assets/screen/mit-6824-01-t4185.webp" width="1641" height="677" alt="课堂板书 69:45：协调器重新安排 Map 或 Reduce；板书追问 Map 能否运行两次。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4185" title="从 69:45 打开原片（新标签页，原站可能有声音）" aria-label="从 69:45 打开原片（新标签页，原站可能有声音）"><time>69:45</time></a></div></header>
<div>
<h4 id="s4185-title">暂停一下：第二次派发能取消第一次执行吗？</h4>
<p>第一行说协调器会重派，第二行留下问号。把自己放在协调器的位置：看不见完成报告，与看见对方已经停止，是两种不同的证据。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4190" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4190" title="从 69:50 打开原片（新标签页，原站可能有声音）">69:50</a>–71:42 问答：为什么 Map 可能完成两次

**同学：** 应该有可能。机器不响应时，无法确定它执行到了哪里，也不能完全知道之前做过的工作是否已经完成。

**讲师：** 对。这里先按 worker 每次处理一个任务来理解：完成后，它再向协调器请求下一项工作。协调器没收到报告时，会请另一个 worker 运行那个任务。

但第一台机器未必真的崩溃了。可能只是网络分区，导致它无法与协调器通信。它本身仍然正常工作，仍然会生成一组中间结果。

这样，同一个 Map 就实际运行了两次。

这也是为什么要强调函数式计算。如果相同程序在相同输入上产生相同输出，那么重复运行本身并不改变计算结果。两次运行得到相同内容，整个作业只采用其中一份即可。

所以，这里的关键是**确定性（determinism）**：相同输入应产生相同输出。我们要使用的是这个逻辑任务的一份结果，而不是要求它在物理上绝对只能被执行一次。

<section class="lecture-slide rag-ppt" id="s4300" aria-labelledby="s4300-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4300-original" title="课堂板书 71:40 · Yes 回答的是执行次数"><img src="assets/screen/mit-6824-01-t4300.webp" width="1641" height="920" alt="课堂板书 71:40：Can map run twice 的答案是 Yes，下面单列函数式和确定性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4300" title="从 71:40 打开原片（新标签页，原站可能有声音）" aria-label="从 71:40 打开原片（新标签页，原站可能有声音）"><time>71:40</time></a></div></header>
<div>
<h4 id="s4300-title">Yes 回答的是执行次数</h4>
<p>下方再写 functional 和 deterministic。只要输入与输出的对应关系固定，就能重做；但如果把两次的记录都加入同一组，确定性也救不了重复计数。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂用确定性函数说明最容易理解的强语义。论文也讨论非确定性函数的较弱语义，见课程资料 §4.3；不要把这一课堂假设理解成论文完全没有讨论其他情形。

<span class="lecture-point" id="t4302" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4302" title="从 71:42 打开原片（新标签页，原站可能有声音）">71:42</a>–73:08 问答：Reduce 重复执行，会不会写坏同一个输出

**讲师：** 同样的问题，Reduce 会不会执行两次？

**同学：** 会。

**讲师：** 对，理由与 Map 相同。执行 Reduce 的机器没有报告完成，另一个 worker 就可能开始做同一个 Reduce；原来的机器却可能也已经完成。

区别在于，两个尝试都会把最终输出写到 GFS 中。怎样避免它们把同一个输出文件写乱？

做法是先把结果写入临时文件，再通过**原子重命名（atomic rename）**把文件放到最终名称下。

最终可见的是某次执行产生的一份完整文件。如果两个尝试都是确定性的，产生的内容相同，那么哪一份成为最终结果并不重要。

这里既用到了函数式计算的性质，也依赖底层文件系统提供的原子操作。

<section class="lecture-slide rag-ppt" id="s4385" aria-labelledby="s4385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4385-original" title="课堂板书 73:05 · Reduce 多出来的是一个公开文件名"><img src="assets/screen/mit-6824-01-t4385.webp" width="1641" height="920" alt="课堂板书 73:05：左边补入原子重命名，下方追问 Reduce 是否也可能重跑。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4385" title="从 73:05 打开原片（新标签页，原站可能有声音）" aria-label="从 73:05 打开原片（新标签页，原站可能有声音）"><time>73:05</time></a></div></header>
<div>
<h4 id="s4385-title">Reduce 多出来的是一个公开文件名</h4>
<p>左侧后来补上 Atomic Rename。两个尝试各自写完再发布，读者看到的是某一份完整结果。这条规则不会自动撤销某次尝试已经发出去的邮件。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4388" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4388" title="从 73:08 打开原片（新标签页，原站可能有声音）">73:08</a>–74:47 问答：本地中间结果与机器故障

**问：一台机器可以先后执行多个 Map。假设它计划做十项，做到第七项时发生故障，之前完成的那些 Map 是否也要由其他机器重新执行？**

答：是的，不过通常按一次执行一个 Map 或 Reduce 任务来理解，而不是一台 worker 同时执行这里提到的全部任务。

**追问：worker 完成 Map 后，会马上把文件放到其他机器能看到的地方吗？还是先留在自己的文件系统？**

答：Map 的输出写在本地磁盘，保存在这台机器自己的文件系统里。

**追问：那即使任务是一个接一个做的，做完多项之后机器再崩溃，不还是会失去这些中间工作吗？**

答：文件已经写到文件系统。当机器重新起来时，数据可能仍然存在于磁盘上。Reduce 会直接联系那些保存中间结果的机器。

> **编者校注：** 此处问答没有完整展开“磁盘数据仍在”与“其他机器现在能访问”之间的区别。不能据此推导出只需等待故障机器重启。论文 §3.3 明确重派失败机器上已完成的 Map，因为本地输出不可访问；已完成的 Reduce 则有全局文件系统保存输出。具体对照见[课程资料 §4.1](#/c/mit-6.824-2021/lec/lec01?v=materials)。

讲师随后指出，这些都是很好的问题；实现 MapReduce 时，大家必须具体决定怎样处理这些情况。

<span class="lecture-point" id="t4487" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4487" title="从 74:47 打开原片（新标签页，原站可能有声音）">74:47</a>–76:11 协调器失败怎么办

**讲师：** 再考虑一种故障：协调器能不能失败？

**同学：** 我想不行。

**讲师：** 对。这里的意思是，这个实现不容忍协调器失败。如果协调器崩溃，整个作业就必须重新运行。

让协调器容错更复杂，因为它拥有不断变化的状态：每当某个 Map 或 Reduce 完成，它都要修改记录。处理这种有状态的管理者，比重新运行一个纯计算任务更困难。

<section class="lecture-slide rag-ppt" id="s4545" aria-labelledby="s4545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4545-original" title="课堂板书 75:45 · 现在把失联对象换成协调器"><img src="assets/screen/mit-6824-01-t4545.webp" width="1373" height="476" alt="课堂板书 75:45：Other failures：如果协调器本身崩溃怎么办？" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4545" title="从 75:45 打开原片（新标签页，原站可能有声音）" aria-label="从 75:45 打开原片（新标签页，原站可能有声音）"><time>75:45</time></a></div></header>
<div>
<h4 id="s4545-title">现在把失联对象换成协调器</h4>
<p>重跑一个 Map 可以从输入重新开始。换成协调器，就要找回谁已经做完、哪些位置仍可用等动态记录。板书把这个问题另起一页。</p>
</div>
</div>
</div>
</section>

后续课程会学习可以让这类组件容错的技术，但这里没有采用。

为什么接受这个限制？因为只有一个协调器，而 worker 可能有数千个。一次作业期间，数千个 worker 中至少一个出故障的机会很大；唯一那台协调器出故障的机会相对较小。作者据此作出了一个工程取舍。

<span class="lecture-point" id="t4571" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4571" title="从 76:11 打开原片（新标签页，原站可能有声音）">76:11</a>–78:08 慢 worker 与备份任务

还有一类问题：worker 没有坏，只是特别慢。

前面说过，一台机器可能还运行着别的计算。例如 GFS 与 MapReduce worker 在同一台机器上，其他活动可能占用 CPU 或带宽；硬件本身也可能有问题，导致它运行缓慢。

系统有没有专门处理这种情况？

**同学：** 论文里说，作业快结束时，会把剩下的任务额外分配给其他机器。如果原来的机器落后了，就使用先完成的结果。

**讲师：** 正是如此。这些特别慢的 worker 叫 **stragglers**，相应办法是 **backup tasks（备份任务）**。

<section class="lecture-slide rag-ppt" id="s4665" aria-labelledby="s4665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4665-original" title="课堂板书 77:45 · 备份一份执行，不是多交一份结果"><img src="assets/screen/mit-6824-01-t4665.webp" width="1641" height="795" alt="课堂板书 77:45：慢执行者及其备份任务，与协调器故障分列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4665" title="从 77:45 打开原片（新标签页，原站可能有声音）" aria-label="从 77:45 打开原片（新标签页，原站可能有声音）"><time>77:45</time></a></div></header>
<div>
<h4 id="s4665-title">备份一份执行，不是多交一份结果</h4>
<p>Slow workers 旁边写的是 stragglers，下面的 backup task 是一种应对办法。它和上一行的协调器故障是两个不同问题，不能靠多启动一个 Map 来恢复调度状态。</p>
</div>
</div>
</div>
</section>

当整个计算接近完成，只剩少量 Map 或 Reduce 任务时，协调器可以在另外的机器上，为这些任务启动第二个，甚至第三个执行尝试。

这依然利用了函数式、确定性的性质：同一输入重复计算，得到相同输出。希望其中某个新的尝试可以很快完成，这样就不必一直等待原先最慢的 worker。

对于被重复执行的那个任务，我们等待的是这些尝试中最快完成的一份结果。这是一种应对落后任务、缓解尾延迟的常见思路：额外执行相同工作，采用首先完成的结果。

<span class="lecture-point" id="t4688" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=WtZ7pcRSkOA&amp;t=4688" title="从 78:08 打开原片（新标签页，原站可能有声音）">78:08</a>–79:08 结束：实验站在框架作者这一侧

今天就到这里，大家还需要去上其他课。上面这些，是 MapReduce 库里会遇到的主要问题。

实现实验时，困难的一大部分会在容错上。但要记住，所有使用你的库的应用程序员，都不用再处理这些分布式细节。

有点不幸的是，大家在这个实验中并不是论文想要帮助的那一方：你不是只写简单 Map 和 Reduce 的应用作者，而是必须承担分布式复杂性的框架作者。你要通过处理这些细节，成为能够构建这种基础设施的人。

我会再待一会儿，有其他课的同学可以离开；想继续问问题的同学可以留下。周四见。

## 引用与来源

- **课堂署名：** MIT 6.824 Spring 2021，讲师 Frans Kaashoek；频道 MIT 6.824: Distributed Systems；视频标题 *Lecture 1: Introduction*，ID `WtZ7pcRSkOA`，上传日期 2021-02-16。视频入口集中在[公共资料](#/c/mit-6.824-2021)。
- **许可与修改：** 2026-11-08 抓取的视频元数据标注 Creative Commons Attribution license (reuse allowed)。本页为中文整理译稿，合并口头重复、修复可核对的字幕识别错误；技术补充以“编者校注”明确标示。具体 CC 版本未从视频元数据得到，不沿用 2020 视频或课程网页的许可版本。YouTube 的许可说明见[官方帮助](https://support.google.com/youtube/answer/2797468)。
- **原始字幕：** `sources/lec01-2021.en-orig.json3`，1906 条非空字幕；规范化文本位于 `sources/lec01-captions-2021/`。英文自动字幕原样保留，校订体现在本中文稿和 `sources/L1-2021-REVIEW.txt` 中，未覆盖原始识别结果。
- **书面核对：** [2021 L1 官方讲义](http://nil.csail.mit.edu/6.824/2021/notes/l01.txt)，核对术语、人员姓名和三文件词频例子；MapReduce Dean 与 Ghemawat 的 [MapReduce 论文](http://nil.csail.mit.edu/6.824/2021/papers/mapreduce.pdf) §2、§3.1–§3.6、§5.3 用于核对函数接口、执行图、故障语义和流水重叠，详解仍集中在课程资料。

### 时间范围与校订边界

课堂配图来自 [MIT 6.824: Distributed Systems 的 2021 年原片](https://www.youtube.com/watch?v=WtZ7pcRSkOA)。仅保留共享内容，裁去界面、遮去通话小窗。手写板书与现场批注分开标示，时间取画面采样点，不代表首次出现。蓝色笔迹来自课堂，图下读图说明由编者补充。

按原片顺序覆盖全部可读字幕，不以官方讲义的章节顺序重排课堂。小节时间取近邻字幕起点，按秒显示；原字幕首条始于 00:00.880，末条止于 79:08.679，略超出元数据的整数时长 79:08，保留原始记录。字幕条目存在显示时间重叠，不代表重复讲授。字幕间空隙未全部认定为静音。

56:49–57:57 的界面切换中，57:45 已可见词频伪代码。画面能确认切换结果，不用停顿时长推测讲师做了哪些操作。约 67:48 的一句短插话无法仅凭字幕可靠还原，未猜写其内容。约 29:57 的某个产品名称识别不可靠，保留“常见键值服务”的问题含义，不擅自指定产品。

自动字幕中的 `map produce`、`shovel`、`fall tolerance` 分别按上下文与讲义校正为 MapReduce、shuffle、fault tolerance；助教姓名以 2021 官方讲义为准。约 49:54 的键值服务例子、59:49 的采用效果存在疑似否定词识别错误，按前后论述与书面来源整理，没有据此声称做过音频核验。

历史背景中的口头年份不稳定，正文保留发展阶段；MapReduce 论文出版年以 2004 年为准。排序、任务粒度、阶段重叠和本地输出的可用性，均将课堂概述与编者校注区分。课堂没有逐项展开的网络带宽计算、Combiner、完整性能评估等，不补写成课堂讲授，见课程资料相应小节。
