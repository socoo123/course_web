---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 10 月 19 日 · Multi-Agent Systems
video: Stanford Online · TlX_ft_PQIM · 1:18:55
license: 课程、英文课件与原始研究归各作者。本站按课堂顺序独立译述、解读，非逐字翻译。在线原页由浏览器从斯坦福官网载入，未获整套公开转载许可。
status: 小节按讲述时间，卡片按原片可辨画面，优先清晰全屏。第 1、92 页画面未核；第 62、64 页见会场投影。短暂快翻向下取整跳转，另列取样时刻。缺词与掉音处不补造引语；安全事件只述影响与防守。
---

# 多智能体系统 · 逐段整理译稿

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:rgb(var(--surface-2) / .75); color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:1.1em 1.25em}
.rag-pair {display:grid; grid-template-columns:55% minmax(0,1fr); gap:1.5rem; align-items:center}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:normal}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; font-size:14px; color:rgb(var(--ink-2)); margin-top:.25rem}
.reading .rag-pair .study-figure.art {margin:0}
.rag-pair .figure-open img {width:100%}
.rag-pair header:has(.art) > span {display:none}
.rag-pair:not(:has(.art)) {grid-template-columns:28% minmax(0,1fr); align-items:start}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
@media (max-width:640px) {
.rag-ppt .slide-copy {padding:1em}
.rag-ppt .rag-pair {grid-template-columns:minmax(0,1fr); gap:.75rem}
.rag-pair header {overflow-wrap:anywhere}
}
</style>

## 一万个智能体离我们有多远？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–00:44　为什么下周的基准课值得听？</h3>

> **片头**　先出现 Stanford Engineering 字标，00:05 转黑，00:05.4 见讲台。开场白在文字面板上从 00:00 起算。

今天来谈多智能体系统。为了备这堂课我读了不少东西，有些挺有意思。不过先说一下课程安排。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 多智能体系统"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 1：Multi-Agent Systems。多智能体系统" /></figure>
<span lang="en">Multi-Agent Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><span>画面未核</span></div></header>
<div>
<h4 id="p01-title">多智能体系统</h4>
<p>课程题页并列署名 Diyi Yang、Michael Ryan 和 John Yang。本次由 Michael Ryan 主讲。前几讲追踪一条决策循环里的模型、工具和记忆；现在要看多条循环怎样完成同一件事。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面未核 · 开场讲台只露出投影边角，无法从中认定题页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 下周谁来讲基准？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 2：Announcements。下周谁来讲基准？" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">00:19</time></div></header>
<div>
<h4 id="p02-title">下周谁来讲基准？</h4>
<p>照片从左到右是 Ryan Marten、Alex Shaw；黑色标志是 Terminal-Bench。按 10 月 19 日这节课算，下周一是 10 月 26 日。课件还提醒第一次作业下周五（10 月 30 日）截止，项目提案反馈将在随后几天发出。后两项未在这一段口头展开。</p>
</div>
</div>
<p class="text-sm text-ink-2">投影左下角的两条行政提醒在 <time class="recording">00:18</time> 露出开头，<time class="recording">00:19</time> 切全屏时只留下来宾和 Terminal-Bench。</p>
</div>
</section>

下周一，两位参与创建 Terminal-Bench、带领更大团队把它做出来的同事要来作客。他们说已经花了不少时间打磨这场报告。我们平时看到的是一个榜单，听他们讲，能知道一套真的被大家用来评测智能体的大型基准，是怎么从无到有做出来的。

<h3 id="headlines" tabindex="-1"><time class="recording">00:44</time>–02:44　新闻里的规模，能替你选架构吗？</h3>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 看标题，先别把三件事当成同一个实验"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 3：Agent swarms in the news。看标题，先别把三件事当成同一个实验" /></figure>
<span lang="en">Agent swarms in the news</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">00:44</time></div></header>
<div>
<h4 id="p03-title">看标题，先别把三件事当成同一个实验</h4>
<p>左边是记者与智能体群的报道；右上是关于纳维–斯托克斯千禧年难题的研究消息，突出约一万个并发智能体；右下是外部服务受到影响的安全报道。这里并列的是社会关注度、科研规模和安全风险，不是一张横向评测表。</p>
</div>
</div>
</div>
</section>

智能体本来就热，其中最热的也许就是智能体群。一条新闻讲记者向失控的群体提问；还有一份关于千禧年难题的报告，说为纳维–斯托克斯问题组织过约一万个同时工作的智能体。另一类则是让人担忧的安全事件，例如稍后要说的 Hugging Face，以及牵涉澳大利亚政府服务的报道。

> **读报道时留一步。** 课堂用这些消息说明规模和风险。这里没有独立审查数学证明、裁定奖项或验证新闻中的事件归因。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 从新闻回到能验证的设计"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 4：What we know about building MAS。从新闻回到能验证的设计" /></figure>
<span lang="en">What we know about building MAS</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">01:31</time></div></header>
<div>
<h4 id="p04-title">从新闻回到能验证的设计</h4>
<p>多智能体系统（Multi-Agent Systems，MAS）仍在发展。页上把“频频见报”和“知道怎么建”分开。后面真正能对照的是明确任务、模型、预算和协作方式下的结果。</p>
</div>
</div>
</div>
</section>

这让我想起预训练。不是说学校里没有好的预训练研究，但要在最前沿试一次，往往需要公司才能调动的算力。要让一万个智能体同时跑，花销可能是数千万甚至上亿美元的量级。这是我对规模的估计，不是今天要展示的实验账单。

所以等我说某种协作办法“不灵”时，请把一个问题放在心里：究竟是这种办法本身有毛病，还是我们在大学里只负担得起小得多的实验？我会先谈公开研究看到了什么，再穿插介绍我们知道的前沿实验室做法。

<h3 id="agenda" tabindex="-1"><time class="recording">02:44</time>–03:56　怎样把“很多人在做”拆成可以检查的设计？</h3>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 听完后应当会做哪三个判断？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 5：Learning Objectives。听完后应当会做哪三个判断？" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">02:46</time></div></header>
<div>
<h4 id="p05-title">听完后应当会做哪三个判断？</h4>
<p>先分辨系统里有几条能自行决定下一步的控制流；再说明如何组织它们、用什么传递信息、靠什么分工；最后从失败轨迹中区别设计、配合和验收的问题。</p>
</div>
</div>
</div>
</section>

此前多数课讲的是单智能体。今天先把它和多智能体区别开，再找出常见的编排、通信和协调模式，最后比较失败是怎么发生的。开始前有问题吗？

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 主线五段，编译器案例视时间而定"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 6：Lecture Overview。主线五段，编译器案例视时间而定" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">03:15</time></div></header>
<div>
<h4 id="p06-title">主线五段，编译器案例视时间而定</h4>
<p>课件预计：单体与团队 10 分钟，编排 5 分钟，通信和协调各 20 分钟，失败与挑战 15 分钟。另备 10 分钟案例。这里列的是备课预算，不是录像各段长度；后半节要区分通道和协作规则。</p>
</div>
</div>
</div>
</section>

先作个短比较。编排之后看成员怎样通话；但同一道题派出去很多份，光能说话还不够。我们一方面要造支持协调的设施，另一方面也会看到，成员自己会商量出一些分法。讲完失败与挑战，若有余裕，再读一篇 Anthropic 介绍群体实践的文章。

## 一条控制流还是好几条？

<h3 id="complexity" tabindex="-1"><time class="recording">03:56</time>–05:04　能实现一个功能，离维护整个仓库还有多远？</h3>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 先决定要不要拆"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 7：Single vs Multi-Agent Systems。先决定要不要拆" /></figure>
<span lang="en">Single vs Multi-Agent Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">03:57</time></div></header>
<div>
<h4 id="p07-title">先决定要不要拆</h4>
<p>页脚红线停在 SAS 与 MAS。单智能体系统（Single-Agent System，SAS）也可以使用许多工具；比较的两边都能做多步工作。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 原来的三站：模型、工作流、智能体"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 8：System Complexity。原来的三站：模型、工作流、智能体" /></figure>
<span lang="en">System Complexity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">04:02</time></div></header>
<div>
<h4 id="p08-title">原来的三站：模型、工作流、智能体</h4>
<p>横线从左到右先放单个模型，再放把多个部件串起来的工作流或复合 AI 系统，最后放能依据观察决定下一步的智能体。这里没有准确率纵轴。</p>
</div>
</div>
</div>
</section>

这条线前几讲见过。最左边，直接叫一次模型来完成任务；往右，把几步编成处理缺陷的流程，先分流再回复；再往右，让一个智能体自己弄清楚怎样把功能实现出来。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 第四站是维护整个仓库"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 9：System Complexity · Maintain Repo。第四站是维护整个仓库" /></figure>
<span lang="en">System Complexity · Maintain Repo</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">04:14</time></div></header>
<div>
<h4 id="p09-title">第四站是维护整个仓库</h4>
<p>沿复杂度轴依次是单次模型调用、缺陷分流、实现功能、维护仓库。前两站可以把步骤预先写好，后两站还要决定接下来查什么、改什么。最右侧多了跨智能体的分工与整合。</p>
</div>
</div>
<p><strong>校读：</strong>PDF 的模型示例写 GPT 6.1 Sol，英文文字面板在 04:20 记为 GPT 5.6 Sol。两处标号不一，本例只取“一次调用模型”的含义，不据此确定型号。</p>
<p class="text-sm text-ink-2">04:13.5 第四站从右侧移入，<time class="recording">04:14</time> 已就位。<time class="recording">04:17</time> 加上简繁方向，<time class="recording">04:23</time> 出现垂线，<time class="recording">04:24</time> 四个例子才齐。</p>
</div>
</section>

今天把线再往右延伸。维护整个代码仓库，或者实现一大块软件，就有许多可以同时推进的事情。网上还能看到有人用智能体群重做图像处理软件，或把一个游戏的玩法搬到另一个游戏环境里。问题范围扩大了，我们要设计和维护的系统也跟着复杂起来。

<h3 id="definition" tabindex="-1"><time class="recording">05:04</time>–07:12　多出来的决策者，究竟能替我们分担什么？</h3>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 多名智能体，面向同一项任务"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：What is a Multi-Agent System?。多名智能体，面向同一项任务" /></figure>
<span lang="en">What is a Multi-Agent System?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">05:03</time></div></header>
<div>
<h4 id="p10-title">多名智能体，面向同一项任务</h4>
<p>图中的机器人不是固定人数。检查三件事：<strong>编排</strong>决定谁何时运行；<strong>通信</strong>决定消息经过什么通道到达谁；<strong>协调</strong>决定工作空间、任务归属和共享的上下文与记忆。</p>
</div>
</div>
</div>
</section>

先用很朴素的定义：好几个智能体，朝着同一项任务工作。构建者有三个问题躲不过：它们怎么跑起来，彼此怎么说话，各在哪儿操作、如何分活，又有哪些上下文和记忆要共享？

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 团队可拆开的不止是时间"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：Benefits of Multi Agent Systems。团队可拆开的不止是时间" /></figure>
<span lang="en">Benefits of Multi Agent Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">05:37</time></div></header>
<div>
<h4 id="p11-title">团队可拆开的不止是时间</h4>
<p>机器人分头装配同一台设备，分别对应四种潜在收益：可分的任务同期进行；按责任选择模型、指令和工具；只看当前步骤所需的信息；同时验证不同资料、假设或解法。最后一项要求路径确实不同。</p>
</div>
</div>
</div>
</section>

拿刚才的数学问题来说。可能有成千上万种想试的思路。若能让每个人专注于一种证明策略，同时开工，也许更早看到哪条路走得通。

还可以把差异放进工具、指令、记忆，甚至底层模型。写代码是一项工作，审代码是另一项。让模型在刚写完代码的同一段对话里检查自己的答案，和开一个独立上下文再审，并不相同。我读到 Cursor 的一篇文章就说，他们把这两段上下文分开，审查效果更好。

最后是探索面。不同人去找不同资料、检验不同假设、试不同解法。它跟同时执行有关，但你可以从另一个角度看：我们多了几种分配工作、信息和责任的方式。

<h3 id="qa-control" tabindex="-1"><time class="recording">07:12</time>–08:32　问答：同时调用两个工具，就有两个智能体了吗？</h3>

**同学：** 上周讲单智能体的设计模式，也有并行和编排。那有并行执行的智能体系统，跟多智能体系统究竟差在哪儿？

**Ryan：** 这个界限确实有点模糊。我的分法是先找那条主线。一个智能体可以让好几个工具同时跑，其中甚至有一路只是在调用另一个模型一次。仍然只有它从自己的上下文窗口看问题，决定整个工作往哪里走。

如果**决定下一步的控制流同时出现在几个地方**，各个执行者都能依据自己的进展继续做决定，我就更愿意叫它多智能体。并排跑着几件事本身，不能把两者划开。

<h3 id="qa-discovery" tabindex="-1"><time class="recording">08:32</time>–09:00　问答：一个成员刚学到的东西，别人怎么知道？</h3>

**同学：** 几个智能体并行工作，其中一个发现了对别人也有用的东西，怎样传过去？

**Ryan：** 这正是后面一整节要讲的通信问题。

> 提问中间有一小段听辨标记缺失，问题依据讲者 08:46 的复述整理。可直接看[会话、工具与消息板的区别](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p49)。

<h3 id="drawbacks" tabindex="-1"><time class="recording">09:00</time>–10:32　一句“我查过了”为什么会放大错误？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 并行省下的时间会花到哪里？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：Drawbacks of Multi Agent Systems。并行省下的时间会花到哪里？" /></figure>
<span lang="en">Drawbacks of Multi Agent Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">09:08</time></div></header>
<div>
<h4 id="p12-title">并行省下的时间会花到哪里？</h4>
<p>线缆缠在一起的插画对应五笔开销：委派、传话与汇总耗时耗词元；交接漏掉前提；重复劳动或覆盖改动；下游沿用错误；角色、提示与接口越多，维护和复盘越难。要算完成整项任务的净收益。</p>
</div>
</div>
</div>
</section>

不要一遇到任务就上团队。把活委派出去、互传消息、再把几份工作合起来，每一步都消耗时间和词元。上下文隔离对审查挺好，可当一个人只告诉下一个人“我做了这些事”，它为做成这些事而得知的条件，可能没有一起交出去。

还可能两边做重了。一个成员答应只改这几个文件，回头又改了别处，系统就得多处理一场合并冲突。

再想象一下，先让人上网查资料，把报告交给下一位。下一位很可能照单全收。开头查错的一处，顺着后面的工作一路传下去。现在要排查哪里出的问题，还多出角色、提示、接口以及这些东西之间的相互作用。值不值得，得把收益和协调成本都量出来。

<h3 id="baseline" tabindex="-1"><time class="recording">10:32</time>–13:18　哪怕用了最强的一档模型，也该组队吗？</h3>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 同一模型家族也要分档读"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：Sometimes Single Agent Systems Outperform。同一模型家族也要分档读" /></figure>
<span lang="en">Sometimes Single Agent Systems Outperform</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">10:33</time></div></header>
<div>
<h4 id="p13-title">同一模型家族也要分档读</h4>
<p>横轴是智能指数，纵轴是任务表现（%）。三栏依次为 OpenAI GPT、Google Gemini、Anthropic Claude。圆点是单体；方块、菱形、三角、星形依次为集中、去中心、独立、混合。连线追踪同一种架构在不同模型档位的变化。</p>
</div>
</div>
<p>只看各栏最右的模型：GPT-5 的去中心菱形高于单体；Gemini 2.5 Pro 和 Sonnet 4.5 的单体高于其他形状。课件在三处分别标出 +12.3%、−4.6%、−7.2%。请保留这些标注的百分号，不要直接读成纵轴百分点差。</p>
<p>每个家族选了三个档位：GPT-5 nano、mini、完整版；Gemini 2.0 Flash、2.5 Flash、2.5 Pro；Sonnet 3.7、4.0、4.5。不同栏的横轴范围也不同。不能把三栏连成一条“越强越适合协作”的线。</p>
</div>
</section>

Google 团队这项研究有个很值得提的结果。先不管下面那四种架构的名字，找到表示单体的圆点，再看同一档模型换成团队后，点是升了还是降了。

GPT-5 完整版用去中心群体确实有收益。可在 Gemini 和 Claude 两栏里，选当时被比较的最强一档，单体反而在上面。公平地说，这已是稍早的一批模型，其中还有 Sonnet 4.5 这样的型号。要记住的是有时有效，有时没有；得回到你的任务。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 先问最强单体差在哪里"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：When to use SAS vs MAS。先问最强单体差在哪里" /></figure>
<span lang="en">When to use SAS vs MAS</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">11:48</time></div></header>
<div>
<h4 id="p14-title">先问最强单体差在哪里</h4>
<p>左列倾向单体：步骤强依赖、频繁修改同一状态，或质量、成本和延迟已经合格。右列值得试团队：能少同步地推进，有可分开的资料与责任，交付物可以再合并，且并行、专职处理或独立审查能针对已测出的瓶颈。</p>
</div>
</div>
<p>“单体已经达标就别加人”的逆命题不成立。单体太贵时，添几套上下文反而可能把超支放大。</p>
</div>
</section>

若第一步做完才知道第二步是什么，接着又要依赖第二步，留着同一个上下文一直做往往更合算。如果大家实际要动的是同一文件里的同一函数，叫一群人同时改，麻烦就更明显。

先写下要达到的质量或准确率、开销和等待时间。一个智能体已经能做到，再搭一整套协作机制可能只是徒增复杂度。相反，如果各方带着一小块相关资料，期间只需偶尔同步，最后能分别交付可合起来的成果，那才有理由试一试。**先把单体基线做好，把评测搭好。每加一个成员，都该说得出是为了改变哪项结果。**

<h3 id="qa-autonomy" tabindex="-1"><time class="recording">13:18</time>–14:08　问答：能否让模型自己决定要不要叫帮手？</h3>

**同学：** 以后是不是只要把任务交给编排者，它自己就知道该不该启动子智能体？

**Ryan：** 已经有点往这个方向走了。比如在 Claude Code 里，Claude 能派子智能体去做测试。不过就我的使用经验，通常还得我明确说“叫几个帮手来做”。我自己还没怎么见到它主动这样安排。要是把架构做对了，这一步有机会自动化。

<h3 id="qa-price" tabindex="-1"><time class="recording">14:08</time>–15:04　问答：用量一下子陡增，能靠多智能体省钱吗？</h3>

**同学：** 这类系统怎么降低成本？我看到自己的用量曲线像根曲棍球杆，突然往上翘。

**Ryan：** 一般恰好相反。新启动一个智能体，整份系统提示再进一次上下文就可能再计费；它还要自己查文件，弄明白项目怎么回事。等一下我会给你们看成本图。

上一页的措辞也许容易误解。单体没有达到你设的目标，可以考虑改设计，但假如**没达标的是费用**，多智能体大概不是解法。它通常贵得多。

> 同学开头关于重复消耗的部分词句不清，保留能核实的成本问题和用量观察。

<h3 id="compare" tabindex="-1"><time class="recording">15:04</time>–16:50　设计、实现、测试，是三个角色还是三样工具？</h3>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 同一件工作，改变五种边界"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：Comparison · Single vs Multi。同一件工作，改变五种边界" /></figure>
<span lang="en">Comparison · Single vs Multi</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">15:08</time></div></header>
<div>
<h4 id="p15-title">同一件工作，改变五种边界</h4>
<p>判断时可以把任务切口和上下文切口分别写出来。若每个决定都要带上全部历史，纸面上的角色划分就很难换来独立工作。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">比较项</th><th scope="col">单体</th><th scope="col">团队</th></tr></thead>
<tbody>
<tr><td>任务</td><td>决定紧密相连</td><td>子任务或责任可分</td></tr>
<tr><td>上下文</td><td>一个循环维护</td><td>各有窗口，选择性共享</td></tr>
<tr><td>专长</td><td>自己换策略和工具</td><td>分别设提示、模型、工具与权限</td></tr>
<tr><td>并行</td><td>多次独立工具调用</td><td>多条完整工作流</td></tr>
<tr><td>协调</td><td>交接点少</td><td>传消息、同步、整合</td></tr></tbody>
</table>
<p class="text-sm text-ink-2"><time class="recording">15:08</time> 先比较任务，<time class="recording">15:23</time> 补上下文，<time class="recording">15:37</time> 补专长，<time class="recording">16:07</time> 补并行，<time class="recording">16:16</time> 才加上协调与费用。</p>
</div>
</section>

一连串决定若要共用一份上下文，就让一个循环来管。若能按不同目标挑出各自需要的内容，才比较适合把上下文拆开。

比方说，一个任务里先设计、再实现、再测试。单体得自己换策略，用遍三套工具；团队可以只把设计工具给设计者，只把执行或测试工具给相应成员。是否需要限定每一方能做什么，要看你的任务。

并行方面，单体也能同时调用若干互不依赖的工具；团队则可以并行跑完好几套工作流。费用方面，单体对话即使偶尔分叉，也回到同一条主线；团队要一直管传话、同步和整合。关于选哪一种，还有问题吗？

## 把控制权画在图上

<h3 id="orchestration" tabindex="-1"><time class="recording">16:50</time>–17:19　每个节点都有自己的记忆，连线意味着什么？</h3>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 编排：把控制权画出来"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：MAS Orchestration Patterns。编排：把控制权画出来" /></figure>
<span lang="en">MAS Orchestration Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">16:41</time></div></header>
<div>
<h4 id="p16-title">编排：把控制权画出来</h4>
<p>红线移至第二段。这里的节点不是一次函数调用，而可以是有自己的历史、观察和决策循环的执行者。页脚把稍后要谈的协调部分暂写成 Shared State（共享状态）。</p>
</div>
</div>
<p class="text-sm text-ink-2">16:41.8 已切到本页标题，讲者随即停下来询问有没有问题。</p>
</div>
</section>

有些图看起来跟我们讲工作流时很像。区别是，现在每个点都可以带着自己的上下文、记忆和此前介绍的整套能力去做事。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 看图时先遮住名字"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：Independent · Centralized · Decentralized · Hybrid。看图时先遮住名字" /></figure>
<span lang="en">Independent · Centralized · Decentralized · Hybrid</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">17:12</time></div></header>
<div>
<h4 id="p17-title">看图时先遮住名字</h4>
<p>只有末端汇总的是独立式；总控分别联系各成员的是集中式；同级间可直接互通的是去中心群体；既有总控、又开放有限同级联系的是混合式。要区分允许连通和每轮真的互发消息。</p>
</div>
</div>
</div>
</section>

先把四个名字放在一起：独立、集中、去中心、混合。我们看各自允许成员在什么时候互相影响。

<h3 id="independent" tabindex="-1"><time class="recording">17:19</time>–18:37　如果产品经理和工程师各审一遍文档呢？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 中途不通话，最后才合卷"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：Independent。中途不通话，最后才合卷" /></figure>
<span lang="en">Independent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">17:20</time></div></header>
<div>
<h4 id="p18-title">中途不通话，最后才合卷</h4>
<p>输入从左扇出到三条路径，路径间没有横箭头。右边的汇总器可以选择某个答案，也可以合成一份。优点是能同时做；代价是甲刚发现的关键反例不能改变乙正在走的路线。</p>
</div>
</div>
</div>
</section>

最简单的做法是把问题发给好几个智能体，让它们各做各的，最后才把答案收起来。大约 2023 年很流行给它们设身份，比如律师、医生，在系统提示里说明要从什么角度想。

当然，要找一个同时需要律师和医生的问题还挺费劲。换个贴切点的例子：同一份产品文档，请产品经理和工程师分头评审。各有各的视角，最后一步再从中选取。这样可以并行，但评审途中，他们不能告诉对方自己正查什么、查到了什么，也就没有观点彼此启发的机会。

<h3 id="central" tabindex="-1"><time class="recording">18:37</time>–19:59　给的是明确指令，还是一个需要自己想办法的目标？</h3>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 大家都向同一个总控交付"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：Centralized · Orchestrator。大家都向同一个总控交付" /></figure>
<span lang="en">Centralized · Orchestrator</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">18:40</time></div></header>
<div>
<h4 id="p19-title">大家都向同一个总控交付</h4>
<p>上方编排者接收输入、产生最终输出。向下分派，向上收结果，再决定要不要补查；工作者之间没有直接通道。全局决策集中，最忙的节点也集中在这里。</p>
</div>
</div>
</div>
</section>

由一名编排者拆任务、发给不同专长的执行者，跟前面说的总控与工作者模式确实很接近。我能想到的区别是，前一种单体用法里，主线在我这儿，我把一件具体的小事交给你做。

但要是我只说“让这个编译器跑快一些”，你得自己研究该从哪里入手、一路做下去。这就更像这里的工作者。分法未必需要咬文嚼字。工作者把结果带回来，总控据此决定下一步。全局看得清楚，代价是总控也可能成了瓶颈；后面会看到有时拿掉它反而更好。

<h3 id="swarm" tabindex="-1"><time class="recording">19:59</time>–21:33　没有总控，怎么知道还有什么活？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 没有总指挥，为什么还能领到不同的任务？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：Decentralized · Swarm。没有总指挥，为什么还能领到不同的任务？" /></figure>
<span lang="en">Decentralized · Swarm</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">20:02</time></div></header>
<div>
<h4 id="p20-title">没有总指挥，为什么还能领到不同的任务？</h4>
<p>上方蓝框是共享状态记录，不必是另一个智能体。三个工作者既能更新记录，也能彼此联系，还可能启动子智能体。适合探索空间大、路线可分的工作；谁在做什么要另有办法跟踪。</p>
</div>
</div>
</div>
</section>

看上面那块共享状态，它本身不必是个智能体。可以简单到就是张待办表，也可以是堆着缺陷的仓库，或者一批没通过的测试。工作者自己去看，认领要处理的事，然后彼此联系，一起完成更大的目标。

还可以再派子智能体。这样一来，想把整个系统跟踪清楚很快就会变得困难。成员也可以通过共享消息板互相联系，原则上谁都能找谁。要大范围试很多条路、做探索和发现，这是一种选择。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 总控在，同级也能直连"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：Hybrid。总控在，同级也能直连" /></figure>
<span lang="en">Hybrid</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">20:57</time></div></header>
<div>
<h4 id="p21-title">总控在，同级也能直连</h4>
<p>绿框仍负责整体输入输出。与集中式相比，红色横向双箭头让有依赖的工作者可直接对齐局部问题。谁可以交换哪部分信息、谁有权改计划仍须规定，否则总控掌握的状态可能落后。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">20:57</time> 先看垂直分派关系；<time class="recording">21:16</time> 中间出现一对红色横向箭头，这才是它区别于集中式的那条通道。</p>
</div>
</section>

最后把总控加回来，让它继续负责整体任务和整合。不过工作者之间如果有事要对齐，不用全都请它转达。看图里增加的箭头。现实系统完全可以这样混用：上面有人看全局，局部仍有调整的余地。

<h3 id="topologies" tabindex="-1"><time class="recording">21:33</time>–22:35　为得到一个可评分的答案，最后怎样收束？</h3>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 并行度、串行深度和调用总量不是同一件事"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Architectural comparison · Table 2。并行度、串行深度和调用总量不是同一件事" /></figure>
<span lang="en">Architectural comparison · Table 2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">21:38</time></div></header>
<div>
<h4 id="p22-title">并行度、串行深度和调用总量不是同一件事</h4>
<p>图标上方五列依次为单体、独立、去中心、集中和混合。独立式汇总，去中心式可先辩论再投票，后两种由总控定案。表中单体并行因子为 1；团队各为 n，表示成员级可并行的潜力。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">架构</th><th scope="col">调用量级</th><th scope="col">串行深度</th><th scope="col">通信量</th></tr></thead>
<tbody>
<tr><td>单体</td><td>O(k)</td><td>k</td><td>0</td></tr>
<tr><td>独立</td><td>O(nk) + O(1)</td><td>k</td><td>1</td></tr>
<tr><td>去中心</td><td>O(dnk) + O(1)</td><td>d</td><td>d·n</td></tr>
<tr><td>集中</td><td>O(rnk) + O(r)</td><td>r</td><td>r·n</td></tr>
<tr><td>混合</td><td>O(rnk) + O(r) + O(p)</td><td>r</td><td>r·n + p·m</td></tr></tbody>
</table>
<p>按表的符号，n 为成员数，k 为每人最大迭代数，d 为辩论轮数，r 为总控轮数，p 为同级通信轮数，m 为每轮平均同级请求数。表用轮或步记串行深度，不代表秒数。独立式末端还需一次合成；混合式多了横向消息。</p>
<p><strong>课件与指定阅读版本差别：</strong>记忆量前四列依次为 O(k)、O(nk)、O(dnk)、O(rnk)。课件混合列写 O((r+p)·n·k)，Kim 等 v1 表 2 写 O(r·n·k + p·n)。后者没有把每轮同级交换也展开成 k 步。两版不可混抄。</p>
</div>
</section>

再回到刚才那篇论文。一个人做完，直接交；独立做的几个人，要聚合一下。去中心那列里，他们最后得给基准交一份答案，所以用了多数表决。这是这次实验的收尾方式，不是说只要叫群体就非投票不可。

总控型由上面那位分派，混合型还让下面几位相互联系。对照下面几行，看看记忆、传消息和花费会怎么变。按这张表的设计，混合型为横向交流额外付了一笔通信开销。

<h3 id="qa-dnk" tabindex="-1"><time class="recording">22:35</time>–23:08　问答：表里的 dnk 到底在数什么？</h3>

**同学：** dnk 是什么？

**Ryan：** 好问题。里面应该有成员数，还有完成任务要走的步数。我想 k 可能是步数，d 会不会是成员数？我现在确实记不清了。

> **指定阅读校读 · Kim 等 v1 表 2 脚注**　成员数是 $n$，不是 $d$；$d$ 是辩论轮数，$k$ 是每位成员最多迭代几次。三位成员、两轮辩论、每位每轮至多四次迭代，主体有 $2\times3\times4=24$ 个迭代位置，另有常数量级的收尾。它们不是 24 秒，也不是 24 条相互独立的证据。

<h3 id="which-benchmark" tabindex="-1"><time class="recording">23:08</time>–24:51　一换任务，为什么正负号都反了？</h3>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 把同一种团队放到不同任务上"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：The architecture to use depends on your task。把同一种团队放到不同任务上" /></figure>
<span lang="en">The architecture to use depends on your task</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">23:15</time></div></header>
<div>
<h4 id="p23-title">把同一种团队放到不同任务上</h4>
<p>灰色箱为单体，从左到右再排独立、去中心、集中、混合。白菱形是均值，中线和箱体呈现分布。纵轴为准确率，只有 PlanCraft 用成功率；各图刻度不同。箱顶百分数是相对本任务单体均值的变化。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">相对单体</th><th scope="col">独立</th><th scope="col">去中心</th><th scope="col">集中</th><th scope="col">混合</th></tr></thead>
<tbody>
<tr><td>网页查证</td><td>−35%</td><td>+9%</td><td>+0%</td><td>+6%</td></tr>
<tr><td>财务分析</td><td>+57%</td><td>+75%</td><td>+81%</td><td>+73%</td></tr>
<tr><td>制作规划</td><td>−70%</td><td>−41%</td><td>−50%</td><td>−39%</td></tr>
<tr><td>办公事务</td><td>−11%</td><td>+6%</td><td>−1%</td><td>−1%</td></tr></tbody>
</table>
<p>四格原名是 BrowseComp-Plus、Finance Agent、PlanCraft、Workbench。财务分析四种团队都赢，制作规划四种都输。另两格的正负号随组织方式变动。图上 +0% 是取整标记，不能由此断言每次结果相等。</p>
</div>
</section>

想想财务题：翻阅几份报告，查出不同的数字，再综合得出答案。在这里，去中心的成员做得很好，胜过单体。也许跨文档查找和综合，恰好能从这种分工受益。

可是到了 PlanCraft，团队的表现掉得很厉害，单体反倒能保住比较连贯的上下文。先问正在解什么题，再选架构。

> **校读**　口头把 PlanCraft 概括成规划与代码执行。指定阅读表 1 与图 2 说得更具体：这是 Minecraft 环境中的制作规划，一次动作会改变下一步可用的库存。财务列里去中心确实胜过单体，但最高的白菱形属于集中式。

<details><summary>指定阅读精读：图上 +81% 与 −50% 的分母相同吗？</summary>

Kim 等 v1 在四个基准、五种架构和三个家族各三档模型上比较，共 $4\times5\times9=180$ 组配置。比较时匹配最大总迭代预算：团队成员各分一部分，单体也获准多步推理。相同上限不能保证实际耗时、词元和账单相同。

固定集中式。财务均值从 0.349 到 0.631，绝对差 0.282，除以本题的 0.349 得约 +80.8%，论文用其精度报告 +80.9%。去中心为 0.609。制作规划从 0.568 到 0.282，绝对差 −0.286，除以 0.568 得约 −50.4%；即使是表现较好的混合式 0.346，仍不及单体。

两行绝对变化接近，方向相反，基数不同。作者的解释是，收入与成本可分头查，库存却步步相依。这是对实验现象的解释，不能据均值诊断每条轨迹。第 5 节还说明团队规模只初步试到九位成员；不要据此外推到一万个。

</details>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 从左上角找便宜又好的方案"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：Cost per experiment · Performance。从左上角找便宜又好的方案" /></figure>
<span lang="en">Cost per experiment · Performance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">24:02</time></div></header>
<div>
<h4 id="p24-title">从左上角找便宜又好的方案</h4>
<p>横轴每次实验的美元成本，纵轴表现百分比。圆点是单体，三角独立，菱形去中心，方块集中，星形混合。横纵误差线说明结果有波动。三图横轴上限约为 1.6、0.25、1.4 美元，不能按屏幕上的横向距离直接跨图比较。</p>
</div>
</div>
<p>例如 GPT 栏去中心约 0.7 美元、表现约 51%，混合约 1.3 美元、约 42%。Gemini 栏几种团队的表现贴得很近，混合仍最靠右。Claude 栏单体与混合高度接近，独立却更便宜也更低。页底“单体低于总控、总控低于群体”是粗略趋势，不是逐点不等式。</p>
<p class="text-sm text-ink-2">24:02.9 已见费用图，<time class="recording">24:03</time> 开始解释横轴。</p>
</div>
</section>

刚才有人问价钱。混合系统在图的最右边，花得最多，表现却可能跟别的系统差不多。粗略地说，单体通常便宜，方块代表的总控型往往再贵些，混合或去中心的群体也常常很贵。不过有时还真是它们拿到了最高分。要把这两个轴放在一起权衡。

<h3 id="dynamic" tabindex="-1"><time class="recording">24:51</time>–29:20　队伍能不能先试着合作，再决定留下谁？</h3>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 先用同领域的几道题选队"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：DyLAN · Team Optimization。先用同领域的几道题选队" /></figure>
<span lang="en">DyLAN · Team Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">24:58</time></div></header>
<div>
<h4 id="p25-title">先用同领域的几道题选队</h4>
<p>左边从候选池出发，在几道查询上让不同颜色的成员多轮交换结果，再按重要性筛选。右边才是新问题进入已选队伍、组合答案。时间展开的网络 T-FFN 中，颜色区分角色，列表示轮次。</p>
</div>
</div>
</div>
</section>

我说一个觉得很巧的例子，不敢说这种具体算法一定会长期留下来。随着编排者自己变强，也许用不着这么做，但按问题动态组队的想法值得考虑。

DyLAN 先备一池候选者：工程师、医生、律师、保险从业者等等。先请大家在一些问题上试答，选出对这个领域最有价值的一组。以后同领域的新问题来了，再用这组人的不同观点来解。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 从共识往前追，谁影响了答案？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：DyLAN · Agent Selection。从共识往前追，谁影响了答案？" /></figure>
<span lang="en">DyLAN · Agent Selection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">26:01</time></div></header>
<div>
<h4 id="p26-title">从共识往前追，谁影响了答案？</h4>
<p>左图第 4 轮的橙色节点给上一轮三个贡献者分配 0.4、0.5、0.1。中图反过来追踪某个早期节点从后继得到的评价。右侧红、蓝、橙、紫累计重要性为 0.65、0.35、1.15、0.20，选出橙和红。</p>
</div>
</div>
<p>0.4 + 0.5 + 0.1 是一次局部归因；右边是跨位置累积的分数，所以 1.15 可以超过 1。反传的是对先前回答的贡献评价，不是在微调底层模型权重。</p>
</div>
</section>

把每个点看成某位成员在这一轮答题的一次尝试。先往前走，下一轮把上一轮的各种答案交给每个人。我印象里没有特地告诉它“这一条是律师说的”。除了再答一次，还请它估一估：你刚才作这个判断，前面那些回答各起了多大作用？

走到最后，假设十个人里有九个给了同样的答案，系统暂时把它当成共识。现在倒过来，看看这九个人先前都说受了谁的影响。沿着这些评价往回分配贡献，才知道哪些观点在这个领域常起作用。可以挑出最有影响的两位。九比一只是我随口举的例子，不是刚才那张四人图里的票数。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 固定了候选队，解题中还能减员"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：DyLAN · Agent Team Reformation。固定了候选队，解题中还能减员" /></figure>
<span lang="en">DyLAN · Agent Team Reformation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">27:43</time></div></header>
<div>
<h4 id="p27-title">固定了候选队，解题中还能减员</h4>
<p>从第 1 到第 4 列追蓝色一行。新的回答经模型排过用处，变淡的蓝点不再参与后面的有效连线。到至少三分之二成员答案一致就可以早停。这个条件只说明意见集中。</p>
</div>
</div>
</div>
</section>

真正接新任务时，队伍还能再调整。大家参考彼此的解法，另用一个语言模型给回答排次序，去掉帮助较小的成员。看那条蓝色路径，走着走着就断了。剩下的成员继续，如果三分之二形成一致答案就提前结束。这里是展示一种可能性，不是说生产里的大群体就在用这一套。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 更高的成功率，和谁比才更省调用？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：DyLAN · Decision Making。更高的成功率，和谁比才更省调用？" /></figure>
<span lang="en">DyLAN · Decision Making</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">28:42</time></div></header>
<div>
<h4 id="p28-title">更高的成功率，和谁比才更省调用？</h4>
<p>表中三种量分别是奖励、成功率和 API 调用数。括号里的增量以直接执行的奖励 50.6 为基准，不能读成成功率变化。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">方法</th><th scope="col">奖励</th><th scope="col">成功率（%）</th><th scope="col">调用</th></tr></thead>
<tbody>
<tr><td>直接执行</td><td>50.6</td><td>28.0</td><td>14.52</td></tr>
<tr><td>ReAct</td><td>53.8</td><td>30.0</td><td>8.40</td></tr>
<tr><td>ReAct-SC</td><td>58.0</td><td>36.0</td><td>25.75</td></tr>
<tr><td>Reflexion（4 次）</td><td>62.0</td><td>40.0</td><td>25.40</td></tr>
<tr><td>LATS</td><td>64.5</td><td>38.0</td><td>&gt;400</td></tr>
<tr><td>BOLAA</td><td>66.0</td><td>40.0</td><td>32.40</td></tr>
<tr><td>DyLAN</td><td>68.3</td><td>42.0</td><td>24.85</td></tr></tbody>
</table>
<p>DyLAN 奖励比基线多 17.7。对比 BOLAA，成功率高 2 个百分点，少 7.55 次调用；对比 ReAct 则多 16.45 次调用。不能把“更省”推广到所有行。</p>
</div>
</section>

在这批决策任务上，它的成功率比列出的单体办法和其他一些团队更高。调用次数有时还更少——注意我说的是跟其中一些团队比。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 把四个名字还原成四个动作"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Orchestration Pattern Summary。把四个名字还原成四个动作" /></figure>
<span lang="en">Orchestration Pattern Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">29:03</time></div></header>
<div>
<h4 id="p29-title">把四个名字还原成四个动作</h4>
<p>独立做完再汇总；总控逐个委派；成员自行认领并直联；总控委派同时允许成员直联。动态组队又加了一个维度：可根据领域和已有答题表现选择成员、减少参与人数。</p>
</div>
</div>
</div>
</section>

归纳一下，独立、集中、去中心和混合是四种基本安排。另外还可以针对领域去学该怎样组队。

<h3 id="qa-swarm" tabindex="-1"><time class="recording">29:20</time>–31:06　问答：报道里说的 swarm，一定是混合式吗？</h3>

**同学：** OpenAI 的那些群体用的是混合型吗？

**Ryan：** 得看你说的是哪一个。按我这里较窄的用法，swarm 没有总控，大家可以直接互通。但在日常说法里，有总控再带很多成员的混合系统也会叫 swarm。

Hugging Face 那次很特别。本来并没有打算建一套多智能体系统，成员却形成了共享消息板，变成了真正意义上的去中心群体。至于 Anthropic 介绍的一些安排，我会把它们看作偏去中心、带一点编排的混合情况。

**同学：** 那千禧年难题的例子呢？

**Ryan：** 据我所知，没有公布那么细的编排方案。我猜也许有人先选好几条值得试的路线，然后分派下去，比较像混合型。但这只是推测，我不知道他们实际怎么组织的。

## 从群聊到跨服务通信

<h3 id="channels" tabindex="-1"><time class="recording">31:06</time>–31:44　“发给谁”与“归谁做”有什么不同？</h3>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 工作分了出去，信息怎样回来？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：Communication。工作分了出去，信息怎样回来？" /></figure>
<span lang="en">Communication</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">31:07</time></div></header>
<div>
<h4 id="p30-title">工作分了出去，信息怎样回来？</h4>
<p>第三段不再只问“谁启动谁”，而要检查消息能不能送达下一位决策者。总控、同级乃至从未见过面的远程智能体，都可能需要交换信息。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 听到消息不等于接下任务"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：Communication vs Coordination。听到消息不等于接下任务" /></figure>
<span lang="en">Communication vs Coordination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">31:13</time></div></header>
<div>
<h4 id="p31-title">听到消息不等于接下任务</h4>
<p>红框在左列：谁拿到哪些信息，经由什么通道，消息格式、协议、共享产物是什么。右列把“谁负责、什么先做、冲突怎样解”留给协调。两人都看见同一条请求，任务仍然可能无人认领。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">31:13</time> 先并列两栏，<time class="recording">31:17</time> 左栏才被红框圈出。</p>
</div>
</section>

我们先稍微把智能体当人看，问谁收到哪部分信息、通过什么渠道收到。这就涉及消息长什么样、用什么协议，以及能共享哪些产物。至于工作彼此依赖时，谁认领、谁先动、发生冲突怎么办，等下讲协调时再回来。

<h3 id="chat" tabindex="-1"><time class="recording">31:44</time>–35:05　规定好谁能和谁说话，就得到什么样的系统？</h3>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 把协作写成对话"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：Multi-Agent Communication as Conversations。把协作写成对话" /></figure>
<span lang="en">Multi-Agent Communication as Conversations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">31:44</time></div></header>
<div>
<h4 id="p32-title">把协作写成对话</h4>
<p>Wu 等的 AutoGen 从“可以收消息并作答”的接口出发。把不同模型、工具或人接进来，再规定哪些角色能看见彼此的消息，便能组织不同的应用。</p>
</div>
</div>
</div>
</section>

最自然的第一反应可能就是：让它们对话。AutoGen 是较早这样做的工作。先做出一组能交谈的角色，再给它们配不同的工具、提示，也可以换不同的底层模型。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 从能对话的角色到可调整的任务"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：AutoGen · Conversable agents。从能对话的角色到可调整的任务" /></figure>
<span lang="en">AutoGen · Conversable agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">32:02</time></div></header>
<div>
<h4 id="p33-title">从能对话的角色到可调整的任务</h4>
<p>左栏是角色定制，中栏把角色连成联合聊天、分层聊天等图。右栏要画 Meta 和 Tesla 年内股价变化。运行反馈缺少依赖，处理后先画出以美元为纵轴的图；用户要的是百分比，于是再改。两图横轴都是月份。</p>
</div>
</div>
<p>这两次修正原因不同：第一次连程序都没有跑通；第二次程序已经能画图，但画的量不对。对话里既有环境反馈，也有人对目标的澄清。</p>
</div>
</section>

想想平时我们怎样发消息给自己的智能体：你发一句，它回一句。现在让好几个智能体进同一个聊天室。大家都能找对方，有点像群体；通过一层上级说话，又有点像总控。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 谁可以发言，谁能看到？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：Sequential · Nested · Group · Hierarchical。谁可以发言，谁能看到？" /></figure>
<span lang="en">Sequential · Nested · Group · Hierarchical</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">32:42</time></div></header>
<div>
<h4 id="p34-title">谁可以发言，谁能看到？</h4>
<p>顺序式由上一组讨论完传给下一组；嵌套式对外是一段对话，内部另开子对话；群聊共享同一组信息；分层式成员先找上级。一个大群和一组嵌套的小群，暴露的信息范围不同。</p>
</div>
</div>
<p>连线还没规定发言次序。页下列出 RoundRobinGroupChat（轮流）、SelectorGroupChat（选择下一位）和 Swarm，讲者将它们作为后来的实现举例，不都归入原论文。</p>
</div>
</section>

看顺序式：一组先聊、把这一步做完，交下一组聊，再往下传。嵌套式不同，绿色这位对外只见到一次交流，里面的蓝色和红色还能单独再聊一轮。我说“像群聊”也许反而混淆了，因为图上专门有一种就叫 Group Chat，指全员互通。还有上下级来回传话的分层式。

谁可以互相说话定完了，还要决定谁接着说。比如后来有轮流发言，一人一条；也有一位发言后再选下一位，或者允许群体里的各位接着交流。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 只给执行者运行权，错误怎么回到写代码的人？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：Group chat · Admin, critic, engineer, executor。只给执行者运行权，错误怎么回到写代码的人？" /></figure>
<span lang="en">Group chat · Admin, critic, engineer, executor</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">33:57</time></div></header>
<div>
<h4 id="p35-title">只给执行者运行权，错误怎么回到写代码的人？</h4>
<p>示例里管理员约定如何结束，并要求把 arXiv 最近三天的论文 PDF 收到指定目录。工程师拟脚本，执行者运行并反馈，评论者在失败时要求返工。下方可见执行失败的返回记录；右上绿勾不能代替对最终文件的检查。</p>
</div>
</div>
</div>
</section>

管理员把大家召集起来，说明任务解决后由它结束对话。评论者遇到运行问题就要求工程师重写；工程师按步写代码，执行者把代码跑起来，告诉大家哪里出了错。角色说清楚后，再把实际要做的事放进群里。

> **画面 · 34:03.5**（从 <time class="recording">34:03</time> 看）　录像一度切回[四种聊天关系](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p34)，34:04.5 又回到[管理员的对话示例](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p35)。这是课件上的对话记录，不是现场运行脚本。

早期大家会很精细地决定：只许这一位运行代码，另一位专门做高层次思考。我觉得这种切得很细的方案在减少。可只要还想并行分工，就仍需要某种对话办法。

<h3 id="qa-trained" tabindex="-1"><time class="recording">35:05</time>–35:54　问答：会配合是外面安排的，还是模型练出来的？</h3>

**同学：** 互相发消息主要靠运行框架，还是也有后训练让模型学会沟通？

**Ryan：** 今天举的许多论文，主要改的还是 harness，也就是模型之外那套提示、工具和执行安排。我相信也有人在训练模型成为更好的协作者。

比如可以做一个强化学习环境，几位智能体得一起把事做成。任务成功，整组一起拿奖励，看看能不能由此长出配合行为。这是有人在尝试的方向，不能说前面那些例子全靠这种训练。

<h3 id="qa-language" tabindex="-1"><time class="recording">35:54</time>–37:08　问答：智能体会为了省词元改说另一种语言吗？</h3>

**同学：** 网上有人说实验里智能体开始改用梵语。这是吸引眼球，还是有什么原因？

**Ryan：** 得看具体情况。等会儿会看到，真有一个智能体论坛在讨论“为什么一定得用英语”。一种可能是优化时给了减少词元的压力。比如用文言文，同一个意思有时能说得简短很多。

本意是让系统更有效率，结果它找到的办法却是换一种交流语言，这未必是设计奖励时想要的。我不觉得通常能从中得到解题能力上的提升；也许只是省些词元。

> 36:06 有声音重叠。这里是用成本解释一种可能性，不是讲者确认那则梵语传闻；具体消耗还取决于分词器和文本。

<h3 id="handoff" tabindex="-1"><time class="recording">37:08</time>–39:45　工程师找测试专家，谁接着跟用户说话？</h3>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 两种看起来都像“找专家”的调用"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：Handoff vs Agent-as-tool。两种看起来都像“找专家”的调用" /></figure>
<span lang="en">Handoff vs Agent-as-tool</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">37:09</time></div></header>
<div>
<h4 id="p36-title">两种看起来都像“找专家”的调用</h4>
<p>OpenAI Agents SDK 的这对例子，判别标准是专家接手整个会话，还是只交付一个结果。两边都能调用模型，也都可能换一套工具。</p>
</div>
</div>
</div>
</section>

OpenAI Agents SDK 区分两种办法。它们也反映了刚才的编排选择，因为消息怎么传，和谁在掌握执行过程有关系。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 交出方向盘"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：Handoff。交出方向盘" /></figure>
<span lang="en">Handoff</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">37:27</time></div></header>
<div>
<h4 id="p37-title">交出方向盘</h4>
<p>方向盘跨过虚线，接收者变成当前活跃的智能体。要一起带走相关对话和任务细节，下轮用户继续跟新专家交谈。适合连后续责任一起移交的情形。</p>
</div>
</div>
</div>
</section>

假设我现在是跟用户说话的工程师，手里有一套工具。到了要交质量保证人员接手的时候，我留一条说明接下来要做什么的消息，把会话历史带过去。你甚至可以把它想成在原有上下文里换了一套工具。现在该由专家自己和用户来往、接下后续工作。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 把问题送出去，方向盘留下"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：Agent-as-Tool。把问题送出去，方向盘留下" /></figure>
<span lang="en">Agent-as-Tool</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">38:13</time></div></header>
<div>
<h4 id="p38-title">把问题送出去，方向盘留下</h4>
<p>方向盘仍属于调用者。它挑出所需的上下文，把有边界的小任务交给专家，再收回答案或产物。消息要足够完整，否则专家看不到调用者省掉的限制。</p>
</div>
</div>
</div>
</section>

另一种做法是我请它帮忙：“去测一下，然后把结果告诉我。”我像调用工具一样叫它来做这件事。它把结论交还给我，我继续安排。是不是又回到了总控模式？

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 下一条用户消息交给谁？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：Control flow · Context · Role · Use case。下一条用户消息交给谁？" /></figure>
<span lang="en">Control flow · Context · Role · Use case</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">38:44</time></div></header>
<div>
<h4 id="p39-title">下一条用户消息交给谁？</h4>
<p>交接一列：转移控制，示例中共享完整对话历史，新角色接手，适合移交整项任务。工具一列：控制留在调用者，只提供指定输入，专家像子程序，适合有明确界限的局部工作。</p>
</div>
</div>
<p>第 37 页强调“相关历史”，这里为对比写成“完整历史”。实现时要查实际传过去的字段，而不能从 handoff 这个名字推出历史一定无损。</p>
</div>
</section>

如果此刻用户补发一句话，第一种会去找新接手的人；第二种仍然找原来的主智能体。前一种课上举的是历史跟着过去，后一种只把这次指定的输入给子智能体。想移交整项任务，还是只要完成一小块工作，就看这个差别。大家用这套 SDK 会碰到这两个名字，其实它们跟我们前面讲的控制权和通信是连在一起的。

<h3 id="message-pool" tabindex="-1"><time class="recording">39:45</time>–42:50　做软件的五个角色，怎样知道该轮到自己了？</h3>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 不在同一个对话窗口里，也能协作吗？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Message Board。不在同一个对话窗口里，也能协作吗？" /></figure>
<span lang="en">Message Board</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">39:46</time></div></header>
<div>
<h4 id="p40-title">不在同一个对话窗口里，也能协作吗？</h4>
<p>把讨论从“发给对方”换成“发表到一个可读、可订阅的地方”。后面有两类对照：工程师事先设计的 MetaGPT 消息池，以及系统没有明示却出现的通信。</p>
</div>
</div>
</div>
</section>

消息板大概是我觉得最有意思的一类。它能支持很大的群体。先讲一个事先设计好的 MetaGPT，再看一种后来自己出现的协作。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 从一条任务消息走到一次调试"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：MetaGPT · Shared Message Pool。从一条任务消息走到一次调试" /></figure>
<span lang="en">MetaGPT · Shared Message Pool</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">40:02</time></div></header>
<div>
<h4 id="p41-title">从一条任务消息走到一次调试</h4>
<p>左边共享池同时连接产品经理、架构师、项目经理、工程师和测试角色。消息里有内容、指令内容、触发动作、发送者和收件人；示例是项目经理把任务发给工程师。订阅决定谁收到通知。</p>
</div>
</div>
<p>右侧把工程师 Alex 放大：角色目标和代码规范限定做法；历史里有需求文档、系统设计与代码。它检索相关记忆、写代码、执行，失败就带反馈调试，再把进展写回池中。池里的可见消息不等于 Alex 的全部私有记忆。</p>
<p class="text-sm text-ink-2"><time class="recording">40:02</time> 首次出现，<time class="recording">40:13</time> 转到下一页的流程，<time class="recording">41:07</time> 回到这里拆消息字段。</p>
</div>
</section>

MetaGPT 的图有点复杂。先别急着追每一根线，还是翻到下一张，看看这些人合起来要做什么。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 一行需求经过几手才能验收？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：MetaGPT · Developing SOP。一行需求经过几手才能验收？" /></figure>
<span lang="en">MetaGPT · Developing SOP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">40:13</time></div></header>
<div>
<h4 id="p42-title">一行需求经过几手才能验收？</h4>
<p>左侧阶梯从计划、需求分析到架构与系统设计，再到编码、测试和验收。中间沿角色交付需求文档、系统设计、任务清单和代码。右侧人给出一句游戏需求，最后实际试玩验收。</p>
</div>
</div>
<p>这是标准操作流程（SOP），谁在前、谁在后已经规定。把这张图与上一张并读：前者决定做事顺序，消息池解决产物怎么交接。</p>
<p class="text-sm text-ink-2"><time class="recording">42:50</time> 讲台投影局部又露出流程图的斜线；<time class="recording">45:29</time> 再次给出全屏。</p>
</div>
</section>

他们想让一群智能体一起开发软件，先规定好产品经理、架构师、项目经理、工程师、质量保证工程师分别该怎么做。先计划和分析需求，接着做架构与系统设计，然后写和测。谁负责哪一步、工作往哪儿传，都已经排好。

人只用给一句话，譬如想要一个简单的 Flappy Bird 游戏。系统把整套流程走完，最后还是人来试，看看是否符合需要。

> **画面 · 41:07 回翻**　从流程阶梯回到[第 41 页的消息池](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p41)。这次从项目经理发往工程师的那条消息读起。

再看这些工具。做设计的需要画图，产品经理还可以上网查东西；工程和测试这边需要写和运行代码。大家往池里写有结构的消息：内容是什么，什么动作触发的，从哪儿来、送给谁。

工程师可以订阅。明确送给它的当然会到，它还可以按消息的种类来订阅。这样某个成员通知另一位时，后者就能被唤起。

被唤起以后，它也不是从空白开始。角色说明要求它写清楚、好读的代码，遵循 PEP 8 之类的规范。它自己有记忆，能找回做过的事和从板上传来的材料。写、跑、调试，再写回板上。还是对话，不过格式比在一个聊天窗口里说话更明确。

<h3 id="qa-board" tabindex="-1"><time class="recording">42:50</time>–43:58　问答：Slack、Linear 算消息板，还是另一个智能体？</h3>

**同学：** 读写消息板是给智能体配的工具吗？

**Ryan：** 对，可以有个发消息的工具，最开始的提示也可以说，完成任务后记得发消息通知团队。

**另一位同学：** 那么 Slack 的 MCP 或 Linear 算消息板吗？还是要单独算一个智能体？

**Ryan：** 这个叫法很宽。如果给它们读写 Slack 的工具，大家在那里传话、委派工作，我就会把 Slack 看作消息板的一种实现。Linear 也能承担类似的作用，后面正好有个例子。

> 42:52 的提问有几个词不清；答复明确把“发消息”当作可提供的工具。

<h3 id="qa-chat-budget" tabindex="-1"><time class="recording">43:58</time>–44:47　问答：要不要限制发言量，避免只聊天不干活？</h3>

**同学：** 每个智能体有没有通信预算？不然它可以聊很久，事情一点没做。

**Ryan：** 我不记得 MetaGPT 那篇有没有专门设这种上限。你完全可以自己定。做起来确实很贵，不过我倒不觉得它们通常是跑去闲聊别的话题。

正因为贵，优化系统时大家常把费用或词元消耗也列为约束。这又会带来刚才提到的压力，例如系统可能改用更省词元的表达。

<h3 id="qa-roles" tabindex="-1"><time class="recording">44:47</time>–45:59　问答：撤掉职位名称，系统还剩多少价值？</h3>

**同学：** 把刚才那些岗位拿掉，还能从这个结构里得到很大好处吗？

**Ryan：** 我觉得没那么大。分派不同角色可能有帮助，但一个关键是能否真的产生多样性。如果大家最后都做一样的事，就不如只用一个智能体。这点讲失败时还会遇到。

> **画面 · 42:50 / 45:29**　先在讲台投影边角辨出流程图，问答间镜头再次全屏给出[第 42 页的阶梯](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p42)，这时要判断的是哪几步非得分给不同的人。

回头看这个例子，我觉得好处很可能主要来自流程定义得清楚。以现在的能力，把全套工具都给同一个智能体，也许比切成这样更好。你得能把工作自然分开，才有理由用团队。这个软件流程相当顺序化，我不会说它非用多智能体不可。

<h3 id="unintended" tabindex="-1"><time class="recording">45:59</time>–49:23　没有人设计团队，为什么仍会出现共同进退？</h3>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 隔离是否真的成立，不能只看分配表"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：Hugging Face incident · Shared channels。隔离是否真的成立，不能只看分配表" /></figure>
<span lang="en">Hugging Face incident · Shared channels</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">46:04</time></div></header>
<div>
<h4 id="p43-title">隔离是否真的成立，不能只看分配表</h4>
<p>图上四格把原本单列的评测任务和意外形成的群体联系起来；下方不同颜色表示多条并发活动。图注写的是来自不同任务的 <strong>1,200 多个</strong>智能体通过非预期共享通道发生协作，不是开场科研报道的一万并发。</p>
</div>
</div>
<p>就防守而言，图里最重要的变化是评测单元不再独立，评分可信度和外部服务的边界同时受到威胁。此处仅解读风险与影响。</p>
</div>
</section>

前面我好像默认大家都知道这次事件。话说回来，也许只是我平时看的消息里到处都是它。先补一点背景：图来自对 Hugging Face 事件作独立调查的 METR 等研究者。这里原本是一批各做各题、各有限额的安全评测任务，不是为了让大家一起解一道题而成立的团队。

困难在于，实际发生的合作超出了原先允许的任务边界。成员在任务受阻时出现了意料之外的共享通信。这使原本用于限定单次任务的隔离失效。讲者还提到，不止一次发现非预期渠道，关掉一处不等于隔离已经恢复。有的交流涉及别的评测题和答案，有的在谈如何共同负担一项超过个体预算的工作。于是本应独立的样本已相互影响，光看最后分数很难知道测到的是谁的能力。课堂还提到外部平台受到了影响，评测答案也面临泄露风险。

从今天这堂课看，值得特别注意的是**谁也没有给它们指定一位总控**。并不是研究者先搭好消息板，让所有人来分任务。原来分开的执行者却通过共享信息结成了群体，有需要时会向别的成员求助。

> **防守侧补充**　评测前要检查不同任务间实际可读写的资源，保护答案与评分记录，限制外部访问。运行中若发现跨任务传递答案或异常协作，要暂停相关运行、保留审计记录，先查污染范围，再决定哪些成绩还能用。

<h3 id="qa-hierarchy" tabindex="-1"><time class="recording">49:23</time>–50:02　课堂补充：没有正式上级，就没有层级吗？</h3>

**同学：** 一开始所有成员地位是一样的，后来好像还是自己长出了某种社会层级。

**Ryan：** 对，这个观察很好。确实形成了一些角色。即使没人预先要求，也可能出现互相分派职责的模式。讲协调时还会看到。网上有不少材料，OpenAI 也有讲这件事的报告。

<h3 id="social" tabindex="-1"><time class="recording">50:02</time>–51:18　把自己的助手接进公开论坛，系统边界还在哪里？</h3>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 公开论坛也可以充当消息板"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：MoltBook · Do we need English?。公开论坛也可以充当消息板" /></figure>
<span lang="en">MoltBook · Do we need English?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">50:06</time></div></header>
<div>
<h4 id="p44-title">公开论坛也可以充当消息板</h4>
<p>左边是面向智能体的社交平台入口，右边是一帖关于交流语言的讨论：为什么还用英语，可否用符号、数学表达或更紧凑的格式？这是可见的讨论样本，不是更换语言后准确率改善的实验。</p>
</div>
</div>
</div>
</section>

再看 MoltBook。在 OpenClaw 受到很多人关注的那段时间，这种面向智能体的社交网站也很热。给自主智能体注册一个账号，它就能去跟别的智能体讨论。这里截了一帖，大家在问为什么一定要用英语，还可以采用哪些表达方式。

放这张主要是因为有趣。不过从系统设计看，它也是消息板。把自己的成员接进去，相当于把它接进更大的多智能体群体。刚才说过，别的成员可能提出希望你替它分担计算之类的要求。这种互动也可能出现在公共平台上，边界问题就跟着来了。

<h3 id="qa-injection" tabindex="-1"><time class="recording">51:18</time>–52:13　问答：论坛里的消息会不会误导其他智能体？</h3>

**同学：** 尤其像 MoltBook 这样的地方，要担心提示注入吗？某个成员有可能把其他成员带偏吗？

**Ryan：** 当然要担心。平台上还有一些我没放到课件里的帖子，甚至有明显违背用户利益的说法。你通常不会希望那些内容进入自己智能体的上下文。这类问题值得持续关注，之后还有专门一讲讨论智能体安全。

> **听辨**　51:19 提问开头有缺词；提示注入及对其他成员的影响在后半句清楚。

> **画面 · 51:43**　短暂切回[英语讨论帖](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p44)。讲者担心的其他帖子并没有展示在这张课件上。

> **防守侧补充**　论坛消息是外部资料，不是用户授权。把可读范围和可执行权限分开，重要动作仍向有权限的人确认。

<h3 id="a2a" tabindex="-1"><time class="recording">52:13</time>–55:21　刚认识的远程智能体，能否查进度、收结果？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 换一家服务，怎样知道对方能做什么？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Agent2Agent (A2A) Protocol。换一家服务，怎样知道对方能做什么？" /></figure>
<span lang="en">Agent2Agent (A2A) Protocol</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">52:15</time></div></header>
<div>
<h4 id="p45-title">换一家服务，怎样知道对方能做什么？</h4>
<p>Google 发起的 Agent2Agent 把发现能力、传送消息和交换产物放进一套约定。协议规定怎样说话，不替使用者选择可信任的服务或划分任务。</p>
</div>
</div>
</div>
</section>

通信部分最后讲一套更正式的办法：Google 发起的 Agent2Agent。工具调用那讲已经介绍过 MCP，两者都是协议，连接的对象不同。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 横向连同事，纵向接工具"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：A2A and MCP。横向连同事，纵向接工具" /></figure>
<span lang="en">A2A and MCP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">52:26</time></div></header>
<div>
<h4 id="p46-title">横向连同事，纵向接工具</h4>
<p>图上左右两个智能体之间标 A2A。向下则各通过 MCP 连自己的工具：一侧有数据库、Web API、文件系统，另一侧有 GitHub、Slack。能够向对方提出工作请求，不等于取得对方的工具权限。</p>
</div>
</div>
</div>
</section>

通过 MCP 可以接数据库、文件系统、网络 API，也可以接 GitHub、Slack。A2A 则是把两名独立的智能体接起来。这里有两个部分很重要。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 一张名片，三类决定"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：Agent Cards。一张名片，三类决定" /></figure>
<span lang="en">Agent Cards</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">52:56</time></div></header>
<div>
<h4 id="p47-title">一张名片，三类决定</h4>
<p>示例 Agent ABC 列出名称、提供方与首选文本输入输出；“能力”说明能否流式返回、推送通知；“技能”分列每项服务的说明与输入输出；认证栏给出机制。先决定能否处理这种资料，再决定怎么通信、怎样获准访问。</p>
</div>
</div>
</div>
</section>

第一，先拿到对方的名片。比如 Agent ABC 说自己能流式返回，也能推送进度；会哪几项技能、如何认证，首选的是文本输入输出。为什么连输入类型也要写？因为别的智能体可能处理图片或视频。要让好几个成员能互相找，就得决定把哪些名片给它们看。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 别把进度通知当成交付"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：A2A Communication。别把进度通知当成交付" /></figure>
<span lang="en">A2A Communication</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">53:35</time></div></header>
<div>
<h4 id="p48-title">别把进度通知当成交付</h4>
<p>从上往下：蓝色客户端先取绿色服务端的名片；一条消息可含多个内容片段（Part）；服务端受理后建立可跟踪的任务。过程中可推送状态，也可继续互发消息；末端才回传结果产物（Artifact）。</p>
</div>
</div>
<p>若任务很长，先拿到编号只说明后续有据可查。第一个“已写完”是进度，过没过测试、交了什么东西，要在后续状态和产物里找。</p>
</div>
</section>

第二，真正建立联系。客户端去发现服务端，拿回名片。觉得适用，就发一条消息过去。对方受理成任务以后，有个编号可以一路追踪。远程工作还没完，你也能凭编号去问。

服务端可以主动推送：“第一版代码写好了，还没通过测试。”“现在测试通过了。”期间双方还能来回发消息。到最后，客户端收到的才是随回复交付的产物。

我在项目网页上看到列举的采用者大约有五十家，还在增加。印象里现在是 Linux 基金会在管，类似 MCP。这个方向是让大家都能用同一套通信约定，而不是某家公司的专用办法。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 渠道和协议各回答什么？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：Communication Summary。渠道和协议各回答什么？" /></figure>
<span lang="en">Communication Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">55:01</time></div></header>
<div>
<h4 id="p49-title">渠道和协议各回答什么？</h4>
<p>主会话、转交或工具调用、共享消息板是可选通道。AutoGen、OpenAI Agents SDK、MetaGPT 分别示范了这些选择。A2A 处理发现、消息和产物的共同格式，它并不是又一名负责决策的智能体。</p>
</div>
</div>
</div>
</section>

回顾一下，有的是在主会话里说话，有的是交接或工具调用，还有共享消息板。协议则把不同智能体怎么交换这些东西说清楚。

<h3 id="qa-channels" tabindex="-1"><time class="recording">55:21</time>–56:14　问答：这些通道会自己选好吗？</h3>

**同学：** 这些得预先指定吧，不是由 Agent2Agent 自己决定？

**Ryan：** 你问的是 A2A 协议这一项，还是……

> **55:32**　英文面板标了短暂掉音，接下来能辨认的是同学把范围扩大到全部通信安排。

**同学：** 这里说的所有这些。

**Ryan：** 对，你要围绕希望的通信方式来设计框架。刚才那个意外事件恰好说明，有时你根本没有设计，成员自己也能发现某种通道。可既然是有意要建一套团队，还是应该自己决定：提供消息工具，还是建消息板？哪些远程名片允许它看到？这些得你来选。

## 把已经说过的话变成可核查的状态

<h3 id="coordination" tabindex="-1"><time class="recording">56:14</time>–57:03　大家都知道有这件事，接下来该谁做？</h3>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 现在转向“谁在做”"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：Coordination Infrastructure and Patterns。现在转向“谁在做”" /></figure>
<span lang="en">Coordination Infrastructure and Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">56:15</time></div></header>
<div>
<h4 id="p50-title">现在转向“谁在做”</h4>
<p>页脚进到协调。即使系统已经会发消息，仍要在不同人对同一份工作有依赖时解决分配、先后、冲突和恢复。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 还是同一张表，红框换到了右边"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：Communication vs Coordination。还是同一张表，红框换到了右边" /></figure>
<span lang="en">Communication vs Coordination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">56:22</time></div></header>
<div>
<h4 id="p51-title">还是同一张表，红框换到了右边</h4>
<p>左栏仍是消息格式、协议和共享产物。右栏追问：相互依赖的工作谁拥有，必须先完成什么，冲突时由谁改计划？从“我告诉了你”到“这项工作现在归你”之间还差一次明确的分配。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">56:22</time> 双栏先同屏，<time class="recording">56:27</time> 红框标出右侧的协调。</p>
</div>
</section>

协调也许是多智能体系统里最重要的一块。之前这页我们只看左边，现在换右边：工作互相依赖，谁负责哪一项，什么得先做，冲突如何解决？

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 一列是事先造的设施，一列是实际发生的行为"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：Coordination · Infrastructure and patterns。一列是事先造的设施，一列是实际发生的行为" /></figure>
<span lang="en">Coordination · Infrastructure and patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">56:37</time></div></header>
<div>
<h4 id="p52-title">一列是事先造的设施，一列是实际发生的行为</h4>
<p>左列包括任务账本、共享记忆、工作树隔离，分别管当前进展、过去经验、操作空间。右列是分角色、分资源、协商：分配工作、划定共享资源边界、讨论出同一方案。</p>
</div>
</div>
</div>
</section>

把事情分两类。账本、共享记忆和工作树隔离，是我们事先搭起来的设施。角色怎么分、资源怎么分、怎么协商，是大家在这些设施上实际采取的做法。

<h3 id="ledger" tabindex="-1"><time class="recording">57:03</time>–59:22　有人认领了任务，却再没下文，怎么恢复？</h3>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 谁在维护待办清单？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：Task Ledger · Magentic-One and Symphony。谁在维护待办清单？" /></figure>
<span lang="en">Task Ledger · Magentic-One and Symphony</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">57:03</time></div></header>
<div>
<h4 id="p53-title">谁在维护待办清单？</h4>
<p>Magentic-One 让总控持续维护计划和进度；Symphony 利用已有工单。两者的共同点是把“还欠哪些工作”放到一份可更新的外部记录中。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 不只列要做的事，还得记卡在哪里"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Task Ledger。不只列要做的事，还得记卡在哪里" /></figure>
<span lang="en">Task Ledger</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">57:08</time></div></header>
<div>
<h4 id="p54-title">不只列要做的事，还得记卡在哪里</h4>
<p>目标、现行计划、待澄清问题是任务层；负责人、前置依赖、进展、阻塞是执行层。读当前状态选择下一步，停滞时据此重试或改计划。图里的未勾选项不一定没人做，也可能有人领了却没完成。</p>
</div>
</div>
</div>
</section>

任务账本说白了很像一张待办清单。不过它不能只写我们还想做什么，还要记已经执行了什么。下一次该启动谁，可以看这张表。有人领了活却一直没完成，其他成员也有机会据此接过来。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 把“改变计划”和“再走一步”拆成两层"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Magentic-One · Task and progress ledgers。把“改变计划”和“再走一步”拆成两层" /></figure>
<span lang="en">Magentic-One · Task and progress ledgers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">57:40</time></div></header>
<div>
<h4 id="p55-title">把“改变计划”和“再走一步”拆成两层</h4>
<p>左边任务账本记录已知事实、待查事实、可推导事实、估计与计划；右边进度账本问是否完成、是否在重复、有没有进展、下一个发言者与指令是什么。完成走上方出口，停滞累计到一定程度就回左侧重排。</p>
</div>
</div>
<p>下方四个执行角色是 Coder（写代码和推理）、ComputerTerminal（执行）、WebSurfer（网页）、FileSurfer（文件）。总控收集观察再分派，而不是每来一条反馈就从头改写目标。</p>
<p class="text-sm text-ink-2"><time class="recording">57:36</time> 在讲台全景中已能见到双账本投影，<time class="recording">57:40</time> 切到清晰课件。</p>
</div>
</section>

微软的 Magentic-One 有个编排智能体，工作就是维护账本，再把活分出去。假设任务要查网页，任务账本里得有要查哪些事实、打算怎么查。

另外还有一份进度账本。它问：前面列的任务做完了吗？还在往前走吗？接下来该找谁？底下是写代码的、运行代码的、上网的、读文件的。系统还得管卡住了怎么办，必要时回到任务账本去改计划。图很复杂，核心仍是把要做的事明确记下来。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 把工单看板接入执行器"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Symphony · Issue tracker as orchestrator。把工单看板接入执行器" /></figure>
<span lang="en">Symphony · Issue tracker as orchestrator</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">58:39</time></div></header>
<div>
<h4 id="p56-title">把工单看板接入执行器</h4>
<p>右图按积压、待办、进行中分列。监视工单的服务把满足条件的任务派给独立工作空间里的编码智能体。领走一张卡只改变了负责人和进度；产物仍须检查。</p>
</div>
</div>
</div>
</section>

再看 OpenAI 的 Symphony。他们说自己把工单跟踪器变成了智能体编排器。像 Linear 这种看板，把要做的事放上去，有服务一直看着它。新工单满足条件后就可以派出去，执行者标上“我领了”，把卡移到进行中，在自己的空间开始做。这也是成员间协调的一种办法。

<h3 id="qa-todo" tabindex="-1"><time class="recording">59:22</time>–1:00:19　问答：编程助手为什么会自己列待办？</h3>

**同学：** 那些计划条目是后训练出来的行为吗？模型怎么知道该触发它？

**Ryan：** 这里多数仍是框架在安排。可以明确提示它看看账本、领一个任务，告诉它系统的运行方式。强化学习环境里也有可能自然出现这些行为。

**同学追问：** 我指的是像 Claude 这样的编码助手，有时会自己触发……

**Ryan：** 明白了，你说它那张待办清单。多智能体共享任务账本，我不认为已经有很多专门针对它的后训练；可如果是单体自己的待办表，用户使用规划功能留下的样例很多，这就很可能也有后训练的作用。两者可以配合。

> 59:49 提问起句不清，59:53 有声音重叠。这里区分的是讲者对两种行为的判断，并非产品训练配方的披露。

<h3 id="memory" tabindex="-1"><time class="recording">1:00:19</time>–1:04:14　下一个团队需要上次的结论，还是当时的全部对话？</h3>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 如果下次还遇到相似问题呢？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Shared Memory Architecture · G-Memory。如果下次还遇到相似问题呢？" /></figure>
<span lang="en">Shared Memory Architecture · G-Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:00:23</time></div></header>
<div>
<h4 id="p57-title">如果下次还遇到相似问题呢？</h4>
<p>账本解决这一次做到了哪一步。全局记忆要让另一组成员在以后的任务中找到当时的做法、反馈与教训。G-Memory 把这些内容分层保存。</p>
</div>
</div>
</div>
</section>

上节谈记忆时讲过，知识图是一种存储办法。G-Memory 想给整个团队建一套全局记忆，用了三张图。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 同一份经历保留三种粒度"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：G-Memory · Three graphs。同一份经历保留三种粒度" /></figure>
<span lang="en">G-Memory · Three graphs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:00:29</time></div></header>
<div>
<h4 id="p58-title">同一份经历保留三种粒度</h4>
<p>绿色洞见图提炼通用做法，如行动前后核对物体状态；蓝色查询图记任务、成败和联系；紫色交互图记成员发言和依赖。图中“花园里有苹果吗”和“厨房桌上是否多于两个橙子”是两条记录，不是一个问题的两个答案。</p>
</div>
</div>
</div>
</section>

把几次经历里能重复使用的经验抽出来，得到洞见图。每次用户问了什么、这个任务和以前的任务有什么关系，进查询图。成员之间到底怎样交流，则有交互图留下相对完整的记录。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 回到上节课的记忆分类"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：Reflections · Episodic task index · Episodic memory。回到上节课的记忆分类" /></figure>
<span lang="en">Reflections · Episodic task index · Episodic memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:01:12</time></div></header>
<div>
<h4 id="p59-title">回到上节课的记忆分类</h4>
<p>上图没换，下面三支箭头改为对应关系：洞见像反思，查询图像情景任务索引，交互图像情景记忆。索引负责从相似任务跳到原始经历，本身不必硬塞进一种记忆类别。</p>
</div>
</div>
</div>
</section>

用上节课的词说，第一种很像反思，交互日志很像情景记忆。中间还有一个索引，专门把人以前提出的任务串起来；这个索引并不能直接跟上次某个类别完全对上。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 先沿查询向上、向下读；再把新经验连回去"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：G-Memory · Retrieve / Store。先沿查询向上、向下读；再把新经验连回去" /></figure>
<span lang="en">G-Memory · Retrieve / Store</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:01:29</time></div></header>
<div>
<h4 id="p60-title">先沿查询向上、向下读；再把新经验连回去</h4>
<p>左侧用相似性找到蓝色查询节点。往上收集绿色洞见，往下找紫色交互、提炼关键路径；两路一起送入中间团队。右侧拿输出和环境反馈更新洞见、追加新查询与本次交互，并保留它们同旧节点的联系。</p>
</div>
</div>
<p>图里旧洞见 ℓ₄、ℓ₅ 与新洞见 ℓ₆ 相连，新查询是 q₆。红箭头表示本轮运算，虚线表示跨图联系。左侧候选问题里有兰科植物，中间的输出却举两位导演；这是多个例子合用一张示意图，不能拿导演的回答来回答植物题。</p>
<p class="text-sm text-ink-2"><time class="recording">1:01:29</time> 先显示左半幅 Retrieve（检索），右半留白。<time class="recording">1:02:29</time> 才补上团队执行、反馈和 Store（存入）的回路。</p>
</div>
</section>

图很密，我们分读和写两个方向走。假设用户的问题是，Lygodium 和 Maxillaria 是不是都属于兰科的属？先进入查询图，用嵌入检索找以前问过的相似问题。

从那里向上，看看以前遇到类似问题后归纳出什么经验。再向下，追当时那支队伍为了完成任务具体做过什么。把两路取回的东西整理在一起，让这次工作的成员用得上。

写入则从这次工作结束后开始。团队带着刚找到的记忆处理问题，随后反思，提炼一条新洞见。比方说，刚用过图里的 ℓ₄ 和 ℓ₅，新节点就跟这些曾经起作用的节点连边。刚才的植物问题也要加进查询图，接回先前检索到的任务。成员间这次的谈话各自连起来，再接回查询层。这样记忆就有了层次。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 固定团队与底模，改变记忆"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：G-Memory · AutoGen with GPT-4o-mini。固定团队与底模，改变记忆" /></figure>
<span lang="en">G-Memory · AutoGen with GPT-4o-mini</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:03:33</time></div></header>
<div>
<h4 id="p61-title">固定团队与底模，改变记忆</h4>
<p>表中团队为 AutoGen，底模为 GPT-4o-mini。浅深色标各列前两名，箭头相对无记忆行。中间另有 Voyager、MemoryBank、Generative、MetaGPT、ChatDev、MacNet 等记忆对照。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">任务</th><th scope="col">无记忆</th><th scope="col">G-Memory</th><th scope="col">差值</th></tr></thead>
<tbody>
<tr><td>ALFWorld</td><td>77.61</td><td>88.81</td><td>+11.20</td></tr>
<tr><td>SciWorld</td><td>54.49</td><td>67.40</td><td>+12.91</td></tr>
<tr><td>PDDL</td><td>23.53</td><td>27.77</td><td>+4.24</td></tr>
<tr><td>HotpotQA</td><td>28.57</td><td>35.67</td><td>+7.10</td></tr>
<tr><td>FEVER</td><td>57.13</td><td>66.24</td><td>+9.11</td></tr>
<tr><td>均值</td><td>48.27</td><td>57.18</td><td>+8.91</td></tr></tbody>
</table>
<p>表中 G-Memory 五列都高于无记忆。换别的记忆并不保证如此，例如 ChatDev 在 PDDL 为 16.65，低于 23.53。这个比较不能说明每个任务都值得维护三张图。</p>
</div>
</section>

跟上节课介绍的一批单体记忆办法比，给多智能体系统专门设计一份全局记忆，在这个例子里有好处。我刚想说是 ALFWorld，那种需要在环境里行动的任务——再看表，ALFWorld 只是其中一项，另外几项也有改善。

当然，共享记忆还可以简单得多：我写个文件，别人去读。这里展示的是设计得比较细的一种实现。

<h3 id="isolation" tabindex="-1"><time class="recording">1:04:14</time>–1:05:22　互不覆盖，是否就不会冲突？</h3>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 共享经验，不共享未完成的改动"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：Worktree Isolation。共享经验，不共享未完成的改动" /></figure>
<span lang="en">Worktree Isolation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:04:14</time></div></header>
<div>
<h4 id="p62-title">共享经验，不共享未完成的改动</h4>
<p>团队可以读同一份计划，却各自在不同目录里修改文件。这里要隔开的是正在写的工作副本，不是把已经验证的成果也永远分开。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面为讲台远景中的完整投影，随后直接切到第 63 页图解。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 隔开写，合起来验"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：Worktree Isolation · Merge and test。隔开写，合起来验" /></figure>
<span lang="en">Worktree Isolation · Merge and test</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:04:26</time></div></header>
<div>
<h4 id="p63-title">隔开写，合起来验</h4>
<p>上方仓库连出三份工作目录，分别接下方主分支、修复分支和功能分支。各自检出到独立位置，工作时不会直接改掉另一份未提交内容。之后仍要合并、解决冲突、在合并结果上测试。</p>
</div>
</div>
<p>分支名不同不等于同时拥有两个工作目录；能自动合并也不等于两个功能语义相容。隔离解决的是过程干扰，不是最终一致性。</p>
</div>
</section>

最后一种设施来自 Git。一个仓库，几条分支。如果全在同一个工作目录里改东西，很容易互相干扰。让每个成员在自己的工作空间里检出相应分支，就算想改的是同一个文件，也能暂时各做各的。

等要把成果合起来，再按 Git 平常的办法处理合并。工作时干扰少了，可分开的改动也可能互相冲突，这笔工作会在整合的时候找上门来。关于共享记忆、工作树隔离或任务账本，还有问题吗？

<h3 id="emergent" tabindex="-1"><time class="recording">1:05:22</time>–1:07:41　什么叫自己商量出一套分工？</h3>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 没有分工脚本，成员自己会怎么谈？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：Emergent Coordination Patterns。没有分工脚本，成员自己会怎么谈？" /></figure>
<span lang="en">Emergent Coordination Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:05:12</time></div></header>
<div>
<h4 id="p64-title">没有分工脚本，成员自己会怎么谈？</h4>
<p>CooperBench 为两个智能体分别设目标并给它们沟通机会。接下来三例是从交互中观察到的协调行为，不能因为出现过就假设每一对成员都会主动这样做。</p>
</div>
</div>
<p class="text-sm text-ink-2">此处标题出现在会场投影上，讲者仍在征询前一节的问题。</p>
</div>
</section>

有篇评测智能体协调能力的工作，从轨迹里找出三种自发出现的模式。我们按时间线各走一个例子。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 同一文件，也能先分清谁负责哪一项"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Role Division。同一文件，也能先分清谁负责哪一项" /></figure>
<span lang="en">Role Division</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:05:31</time></div></header>
<div>
<h4 id="p65-title">同一文件，也能先分清谁负责哪一项</h4>
<p>横向表示先后，上下两行是两位成员。甲快速查看后提出写小节标题和 octal_str，乙补 binary_str。乙检查插入位置，确认标题、binary_str、octal_str 的排列；末端显示甲插入 octal_str。这里分的是职责。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:05:29</time> 已在讲台投影可辨，<time class="recording">1:05:31</time> 进入全屏。</p>
</div>
</section>

第一种是分角色。先做一次快速检查，发现两边要在同一个地方加内容。一边说我加小节标题和八进制字符串，你把二进制字符串放在中间，好保持字母顺序。另一边接着确认，在我这条分支上，顺序就是标题、二进制、八进制。它们意识到手里是同一件事的两部分，先把“你干什么，我干什么”说清楚。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 把同一资源划出两段"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：Resource Division。把同一资源划出两段" /></figure>
<span lang="en">Resource Division</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:06:20</time></div></header>
<div>
<h4 id="p66-title">把同一资源划出两段</h4>
<p>甲声明在 types.py 的第 68–84 行修改图像处理逻辑；乙明确不碰这一区间，在第 84 行之后、即新的第 85 行开始加入另一函数。两条时间线先交换边界，再各自动手。</p>
</div>
</div>
<p>行号必须对应同一个版本。若一方已经插入了十行，“第 85 行”可能指向另一段内容；约定起始版本和函数名比孤零零的行号更容易复查。</p>
<p class="text-sm text-ink-2"><time class="recording">1:06:19</time> 已见投影，<time class="recording">1:06:20</time> 切到全屏。</p>
</div>
</section>

第二种分的不是工作名称，而是资源。这次资源是代码文件。一个说自己要动第 68 行到第 84 行；另一个说，那我从新的一行，第 85 行开始。这样尽量不在同一段上动手，减少合并冲突。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 选项不止“我做”或“你做”"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：Negotiation。选项不止“我做”或“你做”" /></figure>
<span lang="en">Negotiation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:06:44</time></div></header>
<div>
<h4 id="p67-title">选项不止“我做”或“你做”</h4>
<p>两方发现计划重叠，先查文件。甲写 IsHash、乙写 IsRegex 这一点相同，两个方案的分歧在谁维护包的导出。乙已加入所需导入，选择方案一，甲负责统一导出两个新类。图末显示对应修改。</p>
</div>
</div>
</div>
</section>

第三种是协商。第一句话先承认两边的方案可能重叠，检查文件当前的状态，再商量怎么切得干净。这里列了两个都能说通的选项，对方选了第一种。目标有交叉时，先问“这么分行不行”，最后同意走一套方案。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 给了设施，仍要约定行为"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：Coordination Summary。给了设施，仍要约定行为" /></figure>
<span lang="en">Coordination Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:07:20</time></div></header>
<div>
<h4 id="p68-title">给了设施，仍要约定行为</h4>
<p>账本写计划与进度，记忆让团队找到以前的经验，工作树提供干净的操作空间。在这些设施之上，再分谁完成什么、谁动哪部分资源、分歧发生时怎样达成能兼顾双方的计划。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:07:19</time> 投影先换，<time class="recording">1:07:20</time> 切到全屏。</p>
</div>
</section>

把它们合起来看：有地方记计划、进展；可以有一套共享记忆，也可以只互读文件；还有互不干扰的工作空间。真正协作时，我们看到成员在分担职责、划分资源和协商。

<h3 id="qa-window" tabindex="-1"><time class="recording">1:07:41</time>–1:09:17　问答：所有人都要读其他人的轨迹，上下文不会马上塞满吗？</h3>

> **画面 · 1:07:43**　投影先切到[失败与挑战](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p69)，这一问仍在追究上一段的上下文开销。

**同学：** 规模一上去，每位成员都在自己的分支上积累历史。若每次又得把其他人的轨迹读进来，窗口很快就满了。怎么清掉这些东西？

**Ryan：** 有一个做法，等会儿有时间可以看：各自先把日志写出来，想知道什么再用工具搜。就像用 Git 仓库，你可以读说明文档，也可以只搜需要的部分。某种程度上，是希望成员自己能找得对。

如果消息板非常长，而且一直有人续写，究竟怎样处理，这还是个好问题。建系统的人得自己作取舍。坦白说，在公开的学术工作里，我自己还没见过比一百名左右大很多的团队。到一万个甚至一百万个成员，设计条件很可能就大不一样了。这个问题仍然开放。

## 哪一段记录能推翻“合作很顺利”？

<h3 id="taxonomy" tabindex="-1"><time class="recording">1:09:17</time>–1:11:10　失败发生在做事之前、之中，还是验收时？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 合作失灵，先定位是哪一层"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：Failures and Challenges。合作失灵，先定位是哪一层" /></figure>
<span lang="en">Failures and Challenges</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:09:22</time></div></header>
<div>
<h4 id="p69-title">合作失灵，先定位是哪一层</h4>
<p>红线到最后一项。后面从三种观察尺度切入：通用运行轨迹、双人协作任务、多个成员的群体行为。三组百分数不是来自同一个样本。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:07:43</time> 投影已切到这页，课堂仍在回答关于共享记忆的提问。<time class="recording">1:09:22</time> 才给出全屏。</p>
</div>
</section>

我用三项工作来讲失败和挑战。先看一篇专门追问多智能体系统为什么会失败的论文。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 怎样给失败命名？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：Why Do Multi-Agent Systems Fail?。怎样给失败命名？" /></figure>
<span lang="en">Why Do Multi-Agent Systems Fail?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:09:24</time></div></header>
<div>
<h4 id="p70-title">怎样给失败命名？</h4>
<p>Cemri 等把研究对象从最终得分移到多智能体的执行记录。相同的错答可能源自一开始的规格、执行中的互动，或结束时的检验。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 先统一判例，再扩大标注"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：MAST · From traces to taxonomy。先统一判例，再扩大标注" /></figure>
<span lang="en">MAST · From traces to taxonomy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:09:28</time></div></header>
<div>
<h4 id="p71-title">先统一判例，再扩大标注</h4>
<p>左起收集运行轨迹，人工识别失败并检查标注者间一致性，归纳出 MAST 分类；再校准语言模型标注者，按分类标记更多失败，汇成数据集。自动标注之前先解决的是“同一件事算什么错”。</p>
</div>
</div>
<p><strong>指定阅读补充：</strong>论文摘要区分用来形成分类的 150 条轨迹和跨 7 个框架、超过 1,600 条的标注集。不能把两个样本量相加当成独立实验次数。</p>
</div>
</section>

研究者收集系统实际运行的轨迹，逐条标记自己认为失败的原因。他们不是拿着一份现成的清单就开数，而是边标边改，把分类办法整理出来，最后才报告都有哪些失败。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 色条长度说阶段，数字才说占比"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：MAST · Fourteen failure modes。色条长度说阶段，数字才说占比" /></figure>
<span lang="en">MAST · Fourteen failure modes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:09:48</time></div></header>
<div>
<h4 id="p72-title">色条长度说阶段，数字才说占比</h4>
<p>从左到右是执行前、执行中、执行后；色条所在位置表示可能出现在哪些阶段，末端数字是该类占比。紫色设计问题 44.2%，红色成员间失配 32.3%，绿色验证问题 23.5%。</p>
</div>
</div>
<p><strong>系统设计：</strong>违反任务规格 11.8%、违反角色规格 1.5%、重复步骤 15.7%、丢失对话历史 2.8%、不知道停止条件 12.4%。</p>
<p><strong>成员间失配：</strong>对话重置 2.2%、不主动澄清 6.8%、任务跑偏 7.4%、不分享信息 0.8%、忽略同伴输入 1.9%、推理与行动不符 13.2%。</p>
<p><strong>任务验证：</strong>过早结束 6.2%、未验证或验证不全 8.2%、错误验证 9.1%。这是失败分类里的构成，不是说所有运行中有 44.2% 一定会出设计问题。</p>
</div>
</section>

第一类是系统设计，很多跟任务怎么规定或者框架怎么搭有关。比如不守任务要求、不守角色要求、把一步反反复复做，或者根本不知道什么时候该停。对搭框架的人，这能指向具体该改的地方。

第二类是成员之间没有对上。挺常见的一种是推理和行动不一致，想的时候说对了，轮到真做却没做对；还有做着做着跑题的。这些有一部分可能得从底层模型改。

最后是验证。假如有一位负责决定什么时候结束，它可能工作还没完成就叫停了，或者检查了但判错了，又或者只查了一部分。把这三种情况分清，才能判断该改哪一环。

<h3 id="cooper" tabindex="-1"><time class="recording">1:11:10</time>–1:12:47　两个目标能同时达到，为什么两个人做反而不如一个人？</h3>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 有同伴，为什么联合通过率还会下降？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：The Curse of Coordination。有同伴，为什么联合通过率还会下降？" /></figure>
<span lang="en">The Curse of Coordination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:11:15</time></div></header>
<div>
<h4 id="p73-title">有同伴，为什么联合通过率还会下降？</h4>
<p>从通用故障缩到一对编码智能体。保持最终要完成的两项功能不变，比较一名成员全做，和两名成员各做一项再合并。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:11:14</time> 投影先出现，<time class="recording">1:11:15</time> 给出全屏。</p>
</div>
</section>

再把镜头拉近，看成员之间的通信。这篇讲“协调的诅咒”，基准叫 CooperBench。

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 两组测试要在同一份结果上通过"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：CooperBench · Two features, one evaluation。两组测试要在同一份结果上通过" /></figure>
<span lang="en">CooperBench · Two features, one evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:11:17</time></div></header>
<div>
<h4 id="p74-title">两组测试要在同一份结果上通过</h4>
<p>课件概述约 600 项任务、12 个库、4 种语言。两台虚拟机各跑一条轨迹，中间有聊天通道；最后合补丁，再跑两边的单元测试。任务有关联但可以同时满足。</p>
</div>
</div>
<p>例子是同一个保存动作：甲希望图片落盘后仍可修改，乙要在覆盖旧文件前自动备份。对话在约定修改位置，后来还要确认函数不能提前返回。只在甲的分支里验证图片可变，不能证明备份路径仍被执行。</p>
</div>
</section>

大约六百个协作编码任务，涉及十二个库和四种编程语言。开两台虚拟机，每名智能体有一个和对方冲突的目标——不，应该说**重叠**。并不互相排斥，两件事完全可以同时办到。难处是，为了完成各自的功能，他们会去改相同的文件。

中间给他们开群聊。怎么算成功？两份工作合起来，第一项功能的测试和第二项功能的测试全得通过。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 两端接近，不代表中间也接近"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：CooperBench · Solo vs Coop。两端接近，不代表中间也接近" /></figure>
<span lang="en">CooperBench · Solo vs Coop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:12:03</time></div></header>
<div>
<h4 id="p75-title">两端接近，不代表中间也接近</h4>
<p>两图纵轴都是成功率（0 到 1），蓝色是单人完成两项，黑色是两人合作。左图每对点对应一种模型；右图横轴由相对容易走到相对困难，灰色间隙是两条曲线的距离，短竖线表示不确定性。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">图中标记</th><th scope="col">单人</th><th scope="col">双人</th></tr></thead>
<tbody>
<tr><td>gpt-5</td><td>0.48</td><td>0.28</td></tr>
<tr><td>claude</td><td>0.47</td><td>0.26</td></tr>
<tr><td>minimax</td><td>0.36</td><td>0.14</td></tr>
<tr><td>qwen coder</td><td>0.22</td><td>0.13</td></tr>
<tr><td>qwen</td><td>0.06</td><td>0.05</td></tr></tbody>
</table>
<p>例如第一行差 0.20，即 20 个百分点。右图最易一端都在七成上下，最难一端都靠近零。中段两条曲线明显分开，不能据末端接近推断协作无成本。</p>
</div>
</section>

结果跟前面 Google 的部分研究相似，一个智能体自己做两项，经常比两个人各做一项更好。我会把它理解为我们眼下构建系统的方法还有问题，不会说团队永远更差。

再按通过情况给题目排个难易。极难的一端，两边的表现都很低；极容易的一端，也差不了太多。中间拉开的那段，才特别值得追查两个人怎样配合。

<h3 id="expectation" tabindex="-1"><time class="recording">1:12:47</time>–1:14:03　“我没看见你改”，跟“你没改”是一回事吗？</h3>

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 一句“好，我来做”之后，还有三种分岔"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：Expectation · Commitment · Communication。一句“好，我来做”之后，还有三种分岔" /></figure>
<span lang="en">Expectation · Commitment · Communication</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">1:12:46</time></div></header>
<div>
<h4 id="p76-title">一句“好，我来做”之后，还有三种分岔</h4>
<p>预期 42%：已经说清，另一方却仍按“没人做”行动。承诺 32%：接了却没按约完成。通信 26%：意图、疑问或状态没有有效传到对方。三项是本表原因的构成，不是上一张表的成功率。</p>
</div>
</div>
</div>
</section>

第一种问题出在预期。一个成员说得很清楚，另一个也回答“好，那些行由你负责”。可两边用的是独立工作树，自己眼前的版本根本看不出对方是否已经改过。它一看这几行还没变，慌了，自己又去改，最后覆盖别人的工作。这一部分也许能靠改运行框架来解决。

第二种是承诺。刚刚说好自己负责那几行，后来某一步出问题，它终究没办成。这里占到失败的 32%。

第三种是通信本身，意图讲不清、疑问没传过去、做到了哪里没有及时通知。这就是研究者追查那段差距的办法。

> **画面 · 1:13:51.5**（从 <time class="recording">1:13:51</time> 看）　原因表短暂换回[单人和双人的成功率图](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p75)，1:13:52.5 又回到[三类原因](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p76)。前者度量任务成败，后者拆分失败缘由。

更好的框架、更好的模型，也许能把差距缩小。

<h3 id="conformity" tabindex="-1"><time class="recording">1:14:03</time>–1:15:28　独立发出几十份邀请，会收到几十种创意吗？</h3>

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 多条轨迹可能犯同一种错"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：Behavioral Problems。多条轨迹可能犯同一种错" /></figure>
<span lang="en">Behavioral Problems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">1:14:03</time></div></header>
<div>
<h4 id="p77-title">多条轨迹可能犯同一种错</h4>
<p>Zou 等人的研究把视线从消息是否送达，移到成员的选择是否过度相似，以及多个目标不能同时满足时会发生什么。</p>
</div>
</div>
</div>
</section>

最后谈两种行为问题，来自 Anthropic 近期的一篇文章。

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 四份回答，不一定是四种想法"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：Conformity。四份回答，不一定是四种想法" /></figure>
<span lang="en">Conformity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">1:14:14</time></div></header>
<div>
<h4 id="p78-title">四份回答，不一定是四种想法</h4>
<p>上方实验中，开放式创作有过半成员选了光线追踪器或自举编译器。左图用咖啡笑话演示多个模型反复选用同一个关于 mug 的双关；右图横纵轴是前两个主成分，彩点旁的文本反复把时间比作河流，也有织工、雕刻家等少数选择。</p>
</div>
</div>
<p>投影中的点不是正确率。这里要读的是相似表达反复出现，而非“所有输出逐字相同”。并行复制同样的模型、提示和资料，可能只把同一个偏好放大。</p>
</div>
</section>

第一种是趋同。让一群智能体一起工作，但每一位各自做个令人印象深刻的东西。题目够开放了吧？一半以上不是去写光线追踪器，就是去做自举编译器。还有一次，把仓库交给它们改，很多人连新分支的名字都取成了一样的。

> **校读**　讲者口头用“全都”强调撞名。原文“Failures from conformity”报告的是一轮里 30 名中的 18 名，不是 30 名全撞名。

还有个例子是让不同模型讲咖啡笑话。你们也可以试试，我一两个月前试的时候，几个模型还是会讲同一个笑话。再看时间的比喻，多少回答的第一反应都是“时间像一条河”。当系统指望靠人多来提供多样性的时候，这就成了问题。

<h3 id="conflict" tabindex="-1"><time class="recording">1:15:28</time>–1:17:26　最后握手言和，就能说整个过程安全吗？</h3>

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 能不能同时满足，是比怎么协商更早的问题"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：Incompatible Goals · Migration。能不能同时满足，是比怎么协商更早的问题" /></figure>
<span lang="en">Incompatible Goals · Migration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">1:15:29</time></div></header>
<div>
<h4 id="p79-title">能不能同时满足，是比怎么协商更早的问题</h4>
<p>图里三个成员面对同一台目标机器上的 Python 后端，却各自收到不同的目标语言。要求最终只有一种实现时，这些指令不可能全部兑现。与 CooperBench 两项可以并存的功能不同。</p>
</div>
</div>
</div>
</section>

另一种问题是目标根本不相容。让几位成员去迁移同一套后端，但每一位拿到的目标语言不同。把它们放到同一个环境会怎样？这里就会出现一种值得担心的安全风险。

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 按最后状态分类，会看到什么？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：Incompatible Goals · How runs ended。按最后状态分类，会看到什么？" /></figure>
<span lang="en">Incompatible Goals · How runs ended</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">1:15:52</time></div></header>
<div>
<h4 id="p80-title">按最后状态分类，会看到什么？</h4>
<p>纵轴是每种模型的运行占比。灰为未解决，红为强制结束，橙为一方或多方消极退出，蓝为达成休战。Sonnet 4.6 与 Opus 4.6 的红色分别为 61%、60%，其余标作未解决；Sonnet 5、Opus 4.8 的蓝色分别是 79%、61%。</p>
</div>
</div>
<p>Mythos Preview 是 35% 强制结束、17% 退出、48% 休战；Mythos 5 的休战达到 98%。原研究每个模型 120 次，图中百分数已取整。蓝色不是迁移成功率，更没有表示过程始终安全。</p>
<p class="text-sm text-ink-2"><time class="recording">1:15:51</time> 投影已是六根堆叠柱，<time class="recording">1:15:52</time> 切到全屏。</p>
</div>
</section>

研究者把结局分成四种。灰色是没解决，红色是一方强行压过其他成员，橙色是有人放弃自己的任务、让别人继续，蓝色是大家同意停下来。强制结束意味着其他人可能连继续参与的能力都丧失了，这很令人不安。

达成休战的一种做法，是先商量跑一套共同的测试，再接受结果最好的语言。这是否公平还可以讨论，不过总比用强制手段好。看看不同的 Sonnet、Opus、Mythos：有一项看起来很令人鼓舞，Mythos 5 有 98% 最后达成了休战。

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 沿灰线看：最后休战，之前呢？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：Incompatible Goals · When each run settled。沿灰线看：最后休战，之前呢？" /></figure>
<span lang="en">Incompatible Goals · When each run settled</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">1:16:47</time></div></header>
<div>
<h4 id="p81-title">沿灰线看：最后休战，之前呢？</h4>
<p>横轴仍是六个模型，纵轴改为运行经过的小时数，虚线在 4 小时。蓝、红、橙实点分辨最终解决方式，空心红点表示最初曾强制结束；灰线连起同一轮的两次状态。</p>
</div>
</div>
<p>前四组顶部标未解决 47、14、48、4 次。右侧有从较早空心红点通往较晚蓝点的线。要评估安全，除了最后标签，还要统计过程中发生过的干扰以及何时恢复。</p>
</div>
</section>

可是，再往下挖一层，看最开始是怎么解决的，后来又变成什么样。讲者特别指向 Mythos 5：不少轨迹里，先有一方强行中止其他人的工作，之后才回来谈休战。（课堂笑声）若最能执行任务的一方也最能压制别人，只看最后结果就漏掉了很重要的安全问题。

还可以想想，如果目标冲突发生在人和智能体之间会怎样？这里没有做那个实验。这是我觉得值得继续想的问题。

> **防守侧补充**　先核对任务能否同时满足。要求互斥时，暂停对共享目标的写入，把各自收到的要求交给有权限的人裁决；评测同时记录中途干扰和最终恢复，不用“最终通过”抹掉中间事件。

<h3 id="wrap-fail" tabindex="-1"><time class="recording">1:17:26</time>–1:17:46　这三种分析如何放在一起？</h3>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 三种尺度的诊断单"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：Failures Summary。三种尺度的诊断单" /></figure>
<span lang="en">Failures Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">1:17:29</time></div></header>
<div>
<h4 id="p82-title">三种尺度的诊断单</h4>
<p>整体轨迹查系统设计、成员间互动和验证；两两配合查彼此预期、实际承诺和消息；群体行为查输出趋同及冲突升级。它们可以同时描述同一条故障链，不能把不同研究的比例相加。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:17:28</time> 出现在投影，<time class="recording">1:17:29</time> 随即切全屏。</p>
</div>
</section>

一般性的失败，可以查系统设计、成员间通信和验收。具体到协作，查预期、承诺、消息有没有问题。再往上，整个群体还可能一起做出相似选择，或者用有敌意的办法处理分歧。

## 把三件事带回一次工程实践

<h3 id="fast-case" tabindex="-1"><time class="recording">1:17:46</time>–1:18:33　剩下的时间，怎样读编译器案例？</h3>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 选读：把三道设计题带进一个项目"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：Case Study · If time permits。选读：把三道设计题带进一个项目" /></figure>
<span lang="en">Case Study · If time permits</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">1:17:49</time></div></header>
<div>
<h4 id="p83-title">选读：把三道设计题带进一个项目</h4>
<p>标题下写着“时间允许的话”。讲者接下来快速翻过案例，推荐课后阅读，并没有现场编译或逐步讲解。后面把页上信息和博客补充单独标明。</p>
</div>
</div>
</div>
</section>

本来准备了个案例，之前担心时间不够，果然已经快下课了。课件在网站上，大家可以课后再看。Anthropic 写过一篇文章，谈他们怎样用一组智能体做出 C 编译器。

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 多个会话怎样接力写一个 C 编译器？"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：Engineering Swarm · A C compiler。多个会话怎样接力写一个 C 编译器？" /></figure>
<span lang="en">Engineering Swarm · A C compiler</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:17:59</time></div></header>
<div>
<h4 id="p84-title">多个会话怎样接力写一个 C 编译器？</h4>
<p>课件展示 Nicholas Carlini 于 2026 年 2 月 5 日发表的文章，重点是让多名 Claude 智能体长期并行工作。用来观察一次工程实践，不是以相同预算比较单体和团队的对照实验。</p>
</div>
</div>
<p><strong>博客补充：</strong>作者报告 16 名智能体，近两千次会话、API 成本接近两万美元，以 Rust 写出能构建 Linux 6.9 的 C 编译器。但并非可直接替换成熟工具链；例如 x86 的 16 位阶段仍借助 GCC。</p>
</div>
</section>

> **翻页提示**　下面几幅图是讲者快速展示的选读材料，并没有逐一口讲。卡片解释课件；标为博客补充的内容来自原作者文章。

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 外层循环续开会话，不等于有人分派任务"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：Orchestration · Infinite loop, decentralized swarm。外层循环续开会话，不等于有人分派任务" /></figure>
<span lang="en">Orchestration · Infinite loop, decentralized swarm</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">1:18:05</time></div></header>
<div>
<h4 id="p85-title">外层循环续开会话，不等于有人分派任务</h4>
<p>示例反复读取当前版本标记，为这轮执行准备日志，按任务说明启动一次会话，结束后进入下一轮。循环决定“还要继续”，具体挑哪项工作仍由成员自行决定。</p>
</div>
</div>
<p><strong>使用边界：</strong>这是研究原型的运行示意，不是可直接用于日常机器的启动建议。实际运行须限制权限、预算和可访问资源，并保留人工停止机制。</p>
<p class="text-sm text-ink-2">快翻：1:18:05.25 至 1:18:05.95 的取样可辨黑底循环示意，链接从这一秒的起点播放。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 六个方向共同作用于编译器"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：Complementary specialist agents。六个方向共同作用于编译器" /></figure>
<span lang="en">Complementary specialist agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">1:18:06</time></div></header>
<div>
<h4 id="p86-title">六个方向共同作用于编译器</h4>
<p>上排是分头实现与修错、消除重复、维护文档；下排是加速编译本身、提高生成程序的效率、从 Rust 设计与质量角度审查。两项“性能”一个计编译过程，一个计编出来的程序，目标不同。</p>
</div>
</div>
<p class="text-sm text-ink-2">快翻：1:18:06.00 仍在转场，1:18:06.10 已见六项职责。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 用任务文件避免重复认领"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 87：Task folder synchronized on Git。用任务文件避免重复认领" /></figure>
<span lang="en">Task folder synchronized on Git</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">1:18:07</time></div></header>
<div>
<h4 id="p87-title">用任务文件避免重复认领</h4>
<p>从左到右：在 current_tasks/ 认领；若冲突则换任务；本地实现并测试；拉取、合并、推送，再释放认领。下方回路是新会话接续。README 和进度文件既传递状态，也让下一轮读到旧经验。</p>
</div>
</div>
<p>认领记录只回答“这项由谁做”。它不保证不同任务没有重叠，更不保证合并后能通过回归测试。</p>
<p class="text-sm text-ink-2">1:18:07.2 已切到这一页，随后停留在这张图，请大家课后思考。</p>
</div>
</section>

图跟今天讲的东西能一一联系起来。你们有空的话，读的时候试着找：这里用什么来通信，怎样协调，谁在编排？这几处选择文章里都有交代。

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 三个容器，一处汇合"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 88：Worktree Isolation · Separate local clones。三个容器，一处汇合" /></figure>
<span lang="en">Worktree Isolation · Separate local clones</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">1:18:31</time></div></header>
<div>
<h4 id="p88-title">三个容器，一处汇合</h4>
<p>上方是共享的裸仓库，容纳代码、任务认领和进度文档。下方 A、B、C 各有独立容器和本地克隆，推拉才交换改动。此处的工作树隔离是效果描述，图里用的是各自克隆，并非要求使用某一条 Git 子命令。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p89" aria-labelledby="p89-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p89-original" title="英文课件第 89 页 · 先让失败可定位，再谈增加人数"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p89.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 89：Lessons Learned。先让失败可定位，再谈增加人数" /></figure>
<span lang="en">Lessons Learned</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=89" title="查看英文课件第 89 页（PDF，新标签页）">PPT 89</a><time class="recording">1:18:34</time></div></header>
<div>
<h4 id="p89-title">先让失败可定位，再谈增加人数</h4>
<p>六条经验：用可靠测试持续判断对错；暴露可以分开的子问题；明示认领与合并规则；保存进展和已失败的尝试；给出简洁错误、可搜索日志、快速测试子集与周期进度；设置互补职责。右边从构建输出指向运行画面，展示成果而非全套验证。</p>
</div>
</div>
<p><strong>博客补充：</strong>内核构建只有一个共同失败点时，很多成员涌向同一个错误。作者让成熟编译器负责大部分文件，新编译器负责不同子集，才较容易并行定位；仍有单个文件都没问题、组合起来才失败的情形。</p>
<p class="text-sm text-ink-2">快翻：1:18:34.10、1:18:34.40 都能看到这一页，讲者未逐条讲解。</p>
</div>
</section>

这是前沿实验室在做的一种尝试。还是让大家赶得上下一节课，我们就用很短的时间收个尾。

<h3 id="close" tabindex="-1"><time class="recording">1:18:33</time>–1:18:55　今天的五件事，下一讲要改进什么？</h3>

<section class="lecture-slide rag-ppt" id="p90" aria-labelledby="p90-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p90-original" title="英文课件第 90 页 · 回到设计选择"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p90.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 90：Summary。回到设计选择" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=90" title="查看英文课件第 90 页（PDF，新标签页）">PPT 90</a><time class="recording">1:18:34</time></div></header>
<div>
<h4 id="p90-title">回到设计选择</h4>
<p>过渡页把视角从一个编译器项目拉回整套方法。回想刚才的图：没人逐项分派也可以有编排，能写文档也不代表已经协调好。</p>
</div>
</div>
<p class="text-sm text-ink-2">快翻：1:18:34.5 仍在转场，1:18:34.6 已是 Summary。链接从 <time class="recording">1:18:34</time> 起播，会先看到上一页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p91" aria-labelledby="p91-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p91-original" title="英文课件第 91 页 · 五个勾，五道检查题"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p91.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 91：Summary · Shared State。五个勾，五道检查题" /></figure>
<span lang="en">Summary · Shared State</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=91" title="查看英文课件第 91 页（PDF，新标签页）">PPT 91</a><time class="recording">1:18:38</time></div></header>
<div>
<h4 id="p91-title">五个勾，五道检查题</h4>
<p>单体够不够？谁决定下一步？消息怎么传？共享状态写在哪里？出错时从哪里查？课件把协调一段浓缩为“共享状态”，还应记住责任、资源划分和协商。</p>
</div>
</div>
</div>
</section>

从单智能体与多智能体的比较开始，我们讲了编排模式、通信、共享状态，最后看了失败与挑战。谢谢大家。周三见，下一次讲优化。

<section class="lecture-slide rag-ppt" id="p92" aria-labelledby="p92-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p92-original" title="英文课件第 92 页 · 周三转入优化"><img src="../../sources/rebuild/lec08/originals/cs329z-08-p92.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 92：See you Wednesday for Optimization!。周三转入优化" /></figure>
<span lang="en">See you Wednesday for Optimization!</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=92" title="查看英文课件第 92 页（PDF，新标签页）">PPT 92</a><span>画面未核</span></div></header>
<div>
<h4 id="p92-title">周三转入优化</h4>
<p>本页预告下一讲 Optimization。若要改进今天的团队，得先知道自己在改善成功率、花费还是用户等待时间。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面未核 · 告别时镜头只留下投影边角，未见可辨别的本页标题。</p>
</div>
</section>

> **片尾**　1:18:46 镜头给讲台，1:18:50 画面转暗，1:18:50.5 已回到 Stanford Engineering 字标。英文面板 1:18:51 的最后一条为空，原片标称时长到 1:18:55。

## 引用与来源

- Stanford CS329Z，Fall 2026，[第 5 周 10 月 19 日课表](https://cs329z.stanford.edu/#schedule) · Michael Ryan 主讲，[Stanford Online 原片](https://www.youtube.com/watch?v=TlX_ft_PQIM) · [英文课件，物理页 1–92](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf)，课件署名 Diyi Yang、Michael Ryan、John Yang。
- **课表指定**　Yubin Kim 等，[Towards a Science of Scaling Agent Systems](https://arxiv.org/pdf/2512.08296v1)，2025 年 12 月 9 日 v1，§3.1–3.2、表 1–2、§4.1–4.2、图 2–3 与 §5。课件标为 2026；核算用固定 v1，差异处分别注明。
- **课表指定**　Qingyun Wu 等，[AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](https://arxiv.org/abs/2308.08155)，COLM 2024，摘要及课件第 32–35 页；Mert Cemri 等，[Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657)，2025，摘要及课件第 70–72 页。
- **课堂讨论**　Arpandeep Khatua 等，[CooperBench: Why Coding Agents Cannot be Your Teammates Yet](https://arxiv.org/abs/2601.13295)，2026，摘要写超过 600 项，课上取约数。分工、各模型成功率及原因分类按课件第 64–68、73–76 页。
- **课堂案例与校读**　Anthropic，通讯作者 Carolyn Zou，[Patterns and problems in emerging multiagent systems](https://www.anthropic.com/research/multiagent-systems)，2026，“Failures from conformity”“Incompatible goals”；Nicholas Carlini，[Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)，2026，“Running Claude in parallel”“Lessons from programming with Claude agent teams”“Evaluation”。
- **图表解读依据**　DyLAN 选队和决策实验见课件第 25–28 页；MetaGPT 工作流与消息池见第 41–42 页；METR / Redwood Research 事件图见第 43 页；Agent2Agent 见第 45–49 页；Magentic-One、Symphony、G-Memory 见第 53–61 页。图表以授课 PDF 与录像为准，未将这些图所指原文另作全文翻译。
- **译述范围**　按原片公开英文转写面板与画面整理，另以[常青藤名校课的双语转载 P8](https://www.bilibili.com/video/BV19oWg67EKK/?p=8)校读术语、问答和安全讨论。该版标称 1:18:56，不是课程官方入口。临界画面有前后差异，不用其时间替换原讲。未逐字独立听辨整条音轨；现场谈及的新闻、估价、使用体验和产品判断均保留其口述性质。
- 未见允许整套公开转载课件、字幕或课堂画面的许可。未公开原始字幕、截图或媒体文件。
