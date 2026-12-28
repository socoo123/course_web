---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 6 讲 Agent Design Patterns and Scaffolds · 10 月 12 日
video: Stanford Online · JC_pLC5EX_w · 1:16:51
license: 独立中文译述、注解和自绘示意。在线原页由浏览器从斯坦福官网载入，未获整套公开转载许可。
status: 小节按讲述定位，卡片以原讲实见画面为准，通常取全屏整秒。第 2、53、72 页仅见投影局部；第 84 页只见分段线，标题画面未核。快翻回放从所在整秒起。提问有缺词处据讲师复述整理。
---

# 智能体设计模式与运行框架 · 课堂译述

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

## 一个模式替你做了多少决定？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–02:30　名称相同的设计，为什么不能直接照搬？</h3>

> 00:00 起先见 Stanford Engineering 片头，随后是题页和讲台。开场这段从课程主题讲起；通知页只露在讲台一侧。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 把模型接到环境上，还要做哪些决定？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 01：Agent Design Patterns and Scaffolds。把模型接到环境上，还要做哪些决定？" /></figure>
<span lang="en">Agent Design Patterns and Scaffolds</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">把模型接到环境上，还要做哪些决定？</h4>
<p>这门课讲工程。模式给一种反复出现的难题取个名字；支撑模型运行的那层程序则要落实它：何时调用、如何交回结果、下一轮读什么。题页并列三位课程教师 Diyi Yang、Michael Ryan、John Yang，本讲由 Michael Ryan 主讲。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 投影一闪而过的课程通知"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 02：Announcements。投影一闪而过的课程通知" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><time class="recording">00:09</time></div></header>
<div>
<h4 id="p02-title">投影一闪而过的课程通知</h4>
<p>当时还没提交 Google 额度申请的同学要尽快按 Ed 通知办理。项目提案的 ICLR 格式这次从宽，中期、期末报告会严格要求。第一次作业写的是 10 月 30 日。</p>
</div>
</div>
<p><strong>日期有两个版本。</strong>本页写中期演示 11 月 4 日、报告 11 月 6 日；当季官网 Deadlines 栏把中期演示视频和报告都列为 11 月 6 日。这里只交代课件差异。原片开头能看见部分通知，英文面板未见逐条宣读，不能把旧日期当成现行要求。</p>
<p class="text-sm text-ink-2">只在开场讲台投影看到局部，不是全屏页。</p></div>
</section>

今天讨论的是智能体的设计模式，以及支撑它运行的程序。别以为有了智能体才有模式。你们本科读过投影左边这本书吗？我那时有门课就用它。里面列了二十来种软件设计模式，我记得是二十三种。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 一本软件设计书，右边为什么放一个类图？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 03：Design Patterns · Singleton。一本软件设计书，右边为什么放一个类图？" /></figure>
<span lang="en">Design Patterns · Singleton</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">00:16</time></div></header>
<div>
<h4 id="p03-title">一本软件设计书，右边为什么放一个类图？</h4>
<p>左边是 Gamma 等人的《设计模式》。右边客户端经统一入口取实例：类自己保存一个实例，首次需要才建立，后来的调用取得它。单例把“由谁保证只有一个”这项选择集中起来，别人看到名字就能讨论利弊。这里借它说明模式，不是要求智能体都做成单例。</p>
</div>
</div>
</div>
</section>

我们希望软件写完别人看得懂，能拿来用，能接着扩展。右边的单例就是把一种常见做法说清楚的例子。构造智能体系统也可以积累这样的做法。不过，先看一句提醒。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 模式为什么只做了一半？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 04：Patterns are half-baked。模式为什么只做了一半？" /></figure>
<span lang="en">Patterns are half-baked</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">00:53</time></div></header>
<div>
<h4 id="p04-title">模式为什么只做了一半？</h4>
<p>Martin Fowler 的比喻是“半成品”。能沿用的是应对某类问题的思路。补齐它、让它适应眼前的环境，是采用者的工作；一个通用名字不会替你决定本系统的细节。</p>
</div>
</div>
</div>
</section>

模式能引导你想问题，别把自己绑在上面。你得自己把余下的部分做完；完全可以在它上面再创造。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 先认出要做的选择，再谈复用"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 05：Design decisions · patterns · customize。先认出要做的选择，再谈复用" /></figure>
<span lang="en">Design decisions · patterns · customize</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">01:13</time></div></header>
<div>
<h4 id="p05-title">先认出要做的选择，再谈复用</h4>
<p>三行的顺序值得注意：构建系统遇到许多设计决定；用已有模式帮助判断；最终按实际情况定制。能套上一个模式名，不等于这个问题已经解决。</p>
</div>
</div>
</div>
</section>

工程上有太多决定要做。今天给大家一些考虑这些决定的办法，回去做自己的题目时，还是要改成适合那个题目的版本。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 从能辨认，到能拆解一个成品"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 06：Learning Objectives。从能辨认，到能拆解一个成品" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">01:26</time></div></header>
<div>
<h4 id="p06-title">从能辨认，到能拆解一个成品</h4>
<p>三项要求逐层加深：说清工作流与智能体各自的常用结构，比较管理上下文的方法，再面对实际运行框架 Pi，找出设计者做了哪些取舍。</p>
</div>
</div>
</div>
</section>

上讲分过工作流和智能体，今天先复习，再把两边的模式分别说清楚。还要学会比较几种上下文管理方案。最后读一个真的有人在用的框架 Pi。选它是因为它很容易扩展，不少开源智能体就是从它往上搭的。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 五段课分别要解决什么？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 07：Lecture Overview。五段课分别要解决什么？" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">01:57</time></div></header>
<div>
<h4 id="p07-title">五段课分别要解决什么？</h4>
<p>计划先用 5 分钟复习谁掌控流程，15 分钟讲工作流，20 分钟讲推理与行动，20 分钟讲上下文管理，最后用 10 分钟拆 Pi。这是课前分配，不是实际分段时长。</p>
</div>
</div>
</div>
</section>

复习会很快。接着看看人们怎样安排工作流。到智能体这边要分两次想：一次看模型怎样推理、怎样行动，另一次看怎么管理它的上下文。最后把这些选择放回同一个成品里看。

<h3 id="qa-custom" tabindex="-1"><time class="recording">02:30</time>–03:29　问答：有没有哪些地方反而不应该定制？</h3>

**同学（开头有缺词）：** 每次都得自己改吗？有没有些地方改了反而给别人添麻烦，让系统更难看懂？

**Ryan：** 你问的是，既然要因地制宜，有没有相对稳定、不大需要动的部分。智能体还很新，很多事情还没定下来。我倒觉得有些东西会留一段时间。比如稍后会讲的 ReAct 推理模式，到现在还很常见。组织工具的做法也开始有共性，MCP 越来越普遍。不过这个领域仍在迅速变化。

<h3 id="control" tabindex="-1"><time class="recording">03:29</time>–06:45　程序也能分支和循环，凭什么说另一边是智能体？</h3>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 先找出谁在决定下一步"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 08：Review: Workflows and Agents。先找出谁在决定下一步" /></figure>
<span lang="en">Review: Workflows and Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">03:31</time></div></header>
<div>
<h4 id="p08-title">先找出谁在决定下一步</h4>
<p>底部五段中第一段亮起。下面两种系统都可以有模型和工具，要比较的是控制流程的那一层。</p>
</div>
</div>
</div>
</section>

还记得上讲那条连续谱吗？先问控制流在哪里。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 沿横线从“被调用”走到“决定调用”"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 09：Where does the control flow lie?。沿横线从“被调用”走到“决定调用”" /></figure>
<span lang="en">Where does the control flow lie?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">03:35</time></div></header>
<div>
<h4 id="p09-title">沿横线从“被调用”走到“决定调用”</h4>
<p>左端是大系统调用的模型，页上用 GPT-6 Sol、Claude Fable 5.1 作名称示例。中间的邮件分类、新闻摘要由程序编排。右端的客服、编程智能体把选择下一步的职责交给模型。位置表示控制权，不是模型能力排名。</p>
</div>
</div>
</div>
</section>

最左边，模型是系统拿来调用的部件。往中间走，我们自己写逻辑，把部件接起来。上次解析电子邮件，再往日历里加事件，就是这样。一直到右边，选下一步的责任落在模型身上。你可以拿熟悉的大模型、邮件分类和真正处理客服问题或写代码的智能体，分别放在这三个位置。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 为什么越能临场决定，就越难预料？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：Predictability vs. agency。为什么越能临场决定，就越难预料？" /></figure>
<span lang="en">Predictability vs. agency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">04:24</time></div></header>
<div>
<h4 id="p10-title">为什么越能临场决定，就越难预料？</h4>
<p>横轴向右是行动自主程度，纵轴向上是可预测性。左上角的工作流沿着写好的边走；右下角的智能体有更多临场选择。手绘弯线只画出一种取舍，没有测量刻度，也没有给出必然的下降速率。</p>
</div>
</div>
</div>
</section>

我很喜欢这张小草图。横轴也可以理解为系统有多大的行动余地。程序里明确写了接下来会发生什么，结果比较容易预料。模型拿到控制权以后灵活了，代价是没那么可预测，评测和优化也跟着难起来。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 在图中找两条容易忽略的边"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：Workflows vs Agents · Example。在图中找两条容易忽略的边" /></figure>
<span lang="en">Workflows vs Agents · Example</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">05:02</time></div></header>
<div>
<h4 id="p11-title">在图中找两条容易忽略的边</h4>
<p>左图抽取事件后可以直接结束；否则选表情、写日历，再结束。右图模型可以转向工具，工具结果沿回边交还模型，也可以直接结束。两边都有选择，差别在于左边后续业务步骤已经逐一写定。</p>
</div>
</div>
</div>
</section>

看上次的例子：从邮件里抽事件，挑个表情，加进日历。再看另一张图：模型叫工具，工具把观察交回来，模型可以再叫工具，一直到它决定做完了。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 同是客服，回信和解决故障差在哪？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：Workflows vs Agents。同是客服，回信和解决故障差在哪？" /></figure>
<span lang="en">Workflows vs Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">05:23</time></div></header>
<div>
<h4 id="p12-title">同是客服，回信和解决故障差在哪？</h4>
<p>表格先比控制者，再比适应方式。程序可以写分支、路由和循环，擅长重复且结构清楚的任务。模型可根据新观察选择行动，适合需要探索的部分。检索政策后写回复和动用工具调查故障是两种目标；真实系统常把二者接起来。</p>
</div>
</div>
</div>
</section>

别把“程序写死”理解成只能走直线。平常写软件能写的分支、分流、循环，工作流里一样能写。智能体则可能每次看到的东西不同，选出的行动也不同；把**实际走过的路**画出来，每次都可能不一样。

什么事情每次拿到什么输入、要经过哪些步骤都很清楚？例如给支持工单分类，查政策，起草一封自动回复。换个目标，请你把这张工单真正解决掉，就可能得先调查究竟哪里出了问题，再选工具去处理。都是 IT 支持，自动回信和排除故障要求的自由度不一样。

## 五种工作流，分清谁决定走哪条路

<h3 id="patterns" tabindex="-1"><time class="recording">06:45</time>–09:12　怎样给一串调用安上检查门？</h3>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 把一项工作拆在哪里？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：Workflow Design Patterns。把一项工作拆在哪里？" /></figure>
<span lang="en">Workflow Design Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">06:48</time></div></header>
<div>
<h4 id="p13-title">把一项工作拆在哪里？</h4>
<p>进度到了第二段。先把模型当成能接收输入、产生输出的部件，再看谁把输出交给下一步、哪些步骤能一起做、谁来判定够不够好。</p>
</div>
</div>
</div>
</section>

我们从 Anthropic 那篇谈怎样建好智能体的文章开始。先把名词过一遍，马上一个个看图。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 这里用的是哪套分类？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：Anthropic Workflow Taxonomy。这里用的是哪套分类？" /></figure>
<span lang="en">Anthropic Workflow Taxonomy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">06:51</time></div></header>
<div>
<h4 id="p14-title">这里用的是哪套分类？</h4>
<p>采用 Anthropic 的五类工作流。分类依据是调用之间怎样连接，并非五个模型品牌或五种产品；分类原文见页底。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 同样几次模型调用，可以有五种关系"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：Workflow Design Patterns · Five patterns。同样几次模型调用，可以有五种关系" /></figure>
<span lang="en">Workflow Design Patterns · Five patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">06:58</time></div></header>
<div>
<h4 id="p15-title">同样几次模型调用，可以有五种关系</h4>
<p>串联让后一项加工前一项；路由在几个处理办法间选路；并行让多个调用各做一份；编排者根据输入分派工作；评估者把哪里不好交还生成者去改。分派多少份和执行几轮并不必然在开发时固定。</p>
</div>
</div>
</div>
</section>

把问题分成一连串调用；决定把它交给哪个模型、工作流，或者换哪一条提示；让多条线同时开工；找出子任务派给各自的工作者；最后一种是先生成，再找模型审阅，把意见送回去，形成一个改进输出的环。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 把一条长指令拆到可以中途检查"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：Prompt Chaining。把一条长指令拆到可以中途检查" /></figure>
<span lang="en">Prompt Chaining</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">07:53</time></div></header>
<div>
<h4 id="p16-title">把一条长指令拆到可以中途检查</h4>
<p>图从左读：第一次调用交出中间结果，检查门不通过便退出；通过后把输出交第二次，再接第三次。每段面对的事更单纯，但串行耗时要相加。适用前提是分界清楚，拆开确实比一次全做可靠。</p>
</div>
</div>
</div>
</section>

第一个模型交出结果，可以先过一道像 `if/else` 的检查，条件满足再交下一个模型，再把它的输出送往下一个。

回想上次那封邮件。完全可以一次说完：请把所有事件提出来，每个挑个表情，再调用命令加到日历里。我们为什么偏要先取事件，再挑表情？让一次调用只解决一个小问题，可能会更准。代价通常是两次比一次慢。每次是否花时间做推理也会影响快慢，不是单凭调用数就能下定论。日历不算多难的题；任务越复杂，往往越看得出拆分的好处。

<h3 id="routing" tabindex="-1"><time class="recording">09:12</time>–12:12　模型是在挑一路，还是每路都得跑？</h3>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 不是把一道题交给所有人"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：Routing。不是把一道题交给所有人" /></figure>
<span lang="en">Routing</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">09:18</time></div></header>
<div>
<h4 id="p17-title">不是把一道题交给所有人</h4>
<p>最左侧先分类，路由器只把输入送到选中的处理路径。图中一条实线、两条虚线表示这一轮的选择和其他可能。下游可以是不同模型，也可以是同一模型配不同指令。省钱的前提是分流足够准，且省下的成本抵得过分类本身。</p>
</div>
</div>
</div>
</section>

现在把第一个模型想成一个 `switch`。后面可以放能力强弱、参数量各不相同的模型，可以有专长的模型，也可以只换提示。关键在于输入确实分成几类，分开处理更合适。

是通知活动的邮件，还是有待办事项要我处理？先分对，再进相应工作流。想省时间和钱也可以这样做：先判数学题难不难。简单题交给 3B 的小模型；碰上前沿数学问题，也许才需要 GPT‑5.4 之类的模型。这是举例，不是测出来的派单标准。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 三个箭头都要走，最后才汇总"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：Parallelization。三个箭头都要走，最后才汇总" /></figure>
<span lang="en">Parallelization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">10:38</time></div></header>
<div>
<h4 id="p18-title">三个箭头都要走，最后才汇总</h4>
<p>三路都从同一输入出发。按方面拆时，各路检查不同问题；投票时，各路独立尝试同一问题。汇总器要么合并各方面信息，要么按规则选解。图中的三路是示意，不规定采样次数。</p>
</div>
</div>
</div>
</section>

> **看箭头。** 从 10:46 起，[并行图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p18)和[路由图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p17)来回切换。10:46.4、10:48.6 和 10:50.8 都能看到路由图，中间两次又回到并行；到 10:54.2 又是三个分支一起走。比较的是谁决定分发，不是数图中有几个框。

这回不是让模型挑哪位工作者接单。我们写工作流时就决定，到这里一定分出去。第一种并行是把独立的事情拆开。有人向聊天机器人提了不宜直接回答的问题，可以一边做安全判断，一边开始生成。判定不适合，就不把生成的内容给用户看。

第二种是投票。把一道数学题解五次，有三份给同一个解，汇总器就沿用它。再想一个按方面拆的例子：做模型裁判，有十条评分标准。可以让十个调用各专注一条，同时处理。这样不必让用户依次等完十轮。

<h3 id="workers" tabindex="-1"><time class="recording">12:12</time>–13:23　连工作清单都不确定时怎么办？</h3>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 谁决定该派哪些活？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：Orchestrator-Workers。谁决定该派哪些活？" /></figure>
<span lang="en">Orchestrator-Workers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">12:13</time></div></header>
<div>
<h4 id="p19-title">谁决定该派哪些活？</h4>
<p>编排器读完输入才列出子任务，分别派给工作模型；综合器再把结果合起来。图中虚线表示运行时可能有不同的扇出。任务种类或数量很难预先穷举时，才值得让模型来拆。</p>
</div>
</div>
</div>
</section>

> **快速回翻。** 12:18.0 先闪过[并行](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p18)，12:18.1 退到[路由](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p17)，12:19.3 经并行回到[编排者](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p19)。还没停住，12:19.9 又见并行，12:20.3 路由，12:20.6 并行，12:20.9 才回到编排者。这几幅图长得很像。

分叉，看上去哪幅都有。这里的不同在于：要多少工作者，是编排者临时决定的。假设交给你一件极难的编程任务，从头做一个像 Photoshop 那样的应用。得有人做界面，有人做取色器，还会冒出一批相对独立的部分。可以派子智能体分别做，工作流里也能用同一思路。

模型根据题目拆出子任务，再转交工作模型。要是事先就能写下固定的几项，前面那种并行已经够了。难在你根本不知道这道题需要哪几项、多少项。

<h3 id="evaluate" tabindex="-1"><time class="recording">13:23</time>–14:54　拿什么理由把一份答案退回去？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 把“再来一次”变成“按这条意见改”"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：Evaluator-Optimizer。把“再来一次”变成“按这条意见改”" /></figure>
<span lang="en">Evaluator-Optimizer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">13:24</time></div></header>
<div>
<h4 id="p20-title">把“再来一次”变成“按这条意见改”</h4>
<p>生成器先交方案，评估器接受就输出，不接受则把具体反馈沿下方箭头送回。既要能说清标准，又要评估器确实能给出这种意见。页末还提醒：生成器得能据此改善；重复收到无法落实的批评，没有优化作用。</p>
</div>
</div>
</div>
</section>

先请模型生成，另一次调用评估。接受，就结束；不接受，连同意见交回去，生成者改完再送审。

用它以前先问两件事。第一，我能把哪里好、哪里不好说清楚吗？如果根本没法表达，来回发意见有什么用？第二，这个模型给得出这种意见吗？例如你想优化的是某个人的偏好，而模型不了解这个人。此时更可能需要把用户本人请进来，不能把问模型当成问过用户。

如果这两个条件满足，或者你有外部验证器能给出这样的反馈，这个环就很有用。五类先到这里。接下来看看它们碰到一起是什么样。

## 从百科写作到自动搜索工作流

<h3 id="storm" tabindex="-1"><time class="recording">14:54</time>–17:39　同一个地震主题，怎样问出不同的问题？</h3>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 把图分层读，比给系统贴一个标签更有用"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：Composition of Workflow Patterns。把图分层读，比给系统贴一个标签更有用" /></figure>
<span lang="en">Composition of Workflow Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">14:57</time></div></header>
<div>
<h4 id="p21-title">把图分层读，比给系统贴一个标签更有用</h4>
<p>一张图的外层可以是固定的并行，内部某一支仍按题目临时分工，每位工作者还可以串联调用。下一例要在同一张图上找出不同尺度的安排。</p>
</div>
</div>
</div>
</section>

路由到一个挑表情的步骤，是为了让大家容易看懂。真正上线的系统常常比这复杂得多。举一篇研究里的例子，叫 STORM。用户说想多了解一个题目，系统要写出一篇维基百科那样篇幅的文章，连引文和出处都备好。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 一句选题，怎样变成可以追查资料的长文？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Example: STORM · 2024 Hualien City Earthquake。一句选题，怎样变成可以追查资料的长文？" /></figure>
<span lang="en">Example: STORM · 2024 Hualien City Earthquake</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">15:18</time></div></header>
<div>
<h4 id="p22-title">一句选题，怎样变成可以追查资料的长文？</h4>
<p>输入只给“2024 年花莲地震”。中间的目录从地质背景、历史地震，排到人员与设施损失、救援、重建等；右边是有分节和引证的百科式文章。屏幕上是成品示意，下一页着重讲写正文以前怎么调查。</p>
</div>
</div>
</div>
</section>

例如我想了解 2024 年花莲的地震。系统要列目录、做调查、写出整篇文章。我们其实说得出这类工作要经过哪些步骤，很适合做成工作流，却不是调一次模型就能办好的事。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 两条线在大纲处相遇，还有一份资料留下来"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：STORM · Survey, converse, refine。两条线在大纲处相遇，还有一份资料留下来" /></figure>
<span lang="en">STORM · Survey, converse, refine</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">16:06</time></div></header>
<div>
<h4 id="p23-title">两条线在大纲处相遇，还有一份资料留下来</h4>
<p>上路①从主题调查相关文章，②提取视角，③写作者带着特定视角提问。专家④拆查询、⑤查找筛选、⑥综合回答，必要时再追问。下路⑦只凭主题拟草纲。到⑧用谈话记录修订草纲；检索中留下的可靠资料另存，供写正文用。</p>
</div>
</div>
</div>
</section>

先看生成大纲这部分。起点是主题 T。不急着写，先搜相近的文章，从中想出值得采用的视角。研究地震的人、地质学家、从政的人、住在当地的人，会关心同样的事吗？先把可能关心的问题找出来。

让每个视角各自提问。扮演专家的一方去搜、作答，另一方读了答案再问。几轮下来，每个视角都有了一段谈话。比如地震学家关心震级，问题是什么、查到了什么，都有了上下文，可以拿来写大纲。

还有一条路与它同时进行：只凭主题先起一份草纲。这可能就是我们最初想到的方案，题目到大纲，再到正文。现在让调查所得参与修改，得到更好的大纲。此后才是根据资料和大纲写正文，那一步没画在这里。

<h3 id="storm-patterns" tabindex="-1"><time class="recording">17:39</time>–19:23　临时分工和固定并行，为什么能同时成立？</h3>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 四个红框为什么会互相套住？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：STORM · Composing four patterns。四个红框为什么会互相套住？" /></figure>
<span lang="en">STORM · Composing four patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">17:46</time></div></header>
<div>
<h4 id="p24-title">四个红框为什么会互相套住？</h4>
<p>外框圈出按主题分派视角的编排者与工作者；里面问答的循环只<strong>近似</strong>评估与优化。左侧几步前后有输入依赖，是提示串联；底部汇合的是预先约好的直写与调查两路，属固定并行。星号提醒：视角一旦定下来，各自的采访也可以并行。</p>
</div>
</div>

<p class="text-sm text-ink-2">画面：<time class="recording">17:45</time> 先浮出编排者与工作者的外框；<time class="recording">18:29</time> 问答环加上“近似评估与优化”；<time class="recording">18:54</time> 左下补串联；<time class="recording">19:07</time> 底边补并行，四层齐了。</p></div>
</section>

给刚才的图贴上模式名。第一处和并行很像，但我会归到编排者与工作者。写这个程序时没有规定必须提三个视角，更没写死是哪三个。给定话题以后，让模型决定哪些视角有用、要多少。我记得代码里可以设个上限。选好以后，每一位再独立走自己的流程。

问答的小圈为什么也算一种反馈？严格说，一方出题，另一方给答案，不是在给同一份成品打分。不过你交出一次输出，拿回反馈，再用它形成下一次输出，靠这个环把谈话往前推。相似的是这种关系。

从主题到调查、再根据研究形成大纲，前一步喂给下一步，是串联。退远一点看，直接起草一路、做完各视角对话一路，这两个分支是我们事先就写好的。它们可以同时走，最后合成大纲。所以外层又是并行。

<h3 id="qa-storm" tabindex="-1"><time class="recording">19:23</time>–24:16　问答：直接写一份不行吗？谁说采访够了？</h3>

**同学：** 这套系统真能联网，还是完全离线的？

**Ryan：** 可以联网找资料。

**同学：** 左边直接生成草纲已经做到了。右边这一大套还有什么必要？

**Ryan：** 等一下看结果。研究者真的比较了这些做法。设法纳入各种视角，再去调查，能带来更多样的内容，也能写出更好的文章。多走那一圈，想换的就是更宽的视野。

**同学：** 这里面好多是多智能体系统。有的用五个，有的十个、二十个，怎么放到一起比较？

**Ryan：** 你是说怎么给这种系统做基准，对吧？下周一有一整讲。现在先想清楚你比较的是哪些量。要是关心成本，就把成本和准确率放在一起。一个系统可能贵得多，也确实准一些。可以看这两个量的帕累托前沿，在你关心的条件下比较，不能只数用了多少个智能体。

**同学：** 专家那里画了个环。会答很多次吗？每次是不同的问题吗？要绕几轮？

**Ryan：** 我记得脚本里能设最长对话。提示里还有个约定，没问题可问了就向对方道谢，模型自己就能跳出来。聊得太久，程序也会截断。这是设计者的选择。

**同学（部分话语不清，按讲师复述整理）：** 假如大模型派活，让不同工作者扮演地质学家这类角色，谁来决定小模型查得够不够？能不能由大模型判一下，别让它一直查？

**Ryan：** 我不记得这里用了一个主管模型，去判小模型的回答好不好。也许从头到尾用的就是差不多大小的模型。不过你的提议确实能做。把刚讲的评估与优化放在这里：用一个大模型看对话质量，视角覆盖得够不够；不够，就给意见，让它再去问。这相当于又加一个循环。系统已经挺贵了，他们这里并没有这么做。

**同学（后半句不清）：** 那不同视角挖得可能不一样深？

**Ryan：** 对，很好的提醒。有些对话就是会谈得更深，我想他们未必控制了这个差别。我们来看结果。

> **编者核读。** STORM 原文 §3、§4.4 把视角数参数 N 和最多对话轮数 M 都设为 5；还加入一个问基本事实的通用视角。附录 B 的提问模板允许主动道谢结束。模型决定具体视角，不能从课堂类比推出实验中连数量也完全不设定。提问与其他步骤主要用 GPT‑3.5 的聊天版和指令版，另试了 GPT‑4 起草与修订大纲。这和“大模型逐轮批准小模型”是不同设计。

<h3 id="storm-results" tabindex="-1"><time class="recording">24:16</time>–25:13　比较大纲的作用，应该读哪一行？</h3>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 题材更广，等于每一列都赢吗？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：STORM · Automatic article evaluation。题材更广，等于每一列都赢吗？" /></figure>
<span lang="en">STORM · Automatic article evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">24:17</time></div></header>
<div>
<h4 id="p25-title">题材更广，等于每一列都赢吗？</h4>
<p>左侧将文章与人工文章相比，分别看单词重合、序列重合和实体召回。右侧四列按 1–5 分量表打分。下面把原表转过来读，重点比较大纲驱动检索、完整 STORM 和去掉大纲阶段的版本。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">指标</th><th scope="col">oRAG</th><th scope="col">完整</th><th scope="col">去大纲</th></tr></thead>
<tbody>
<tr><td>ROUGE-1</td><td>44.26</td><td>45.82</td><td>26.77</td></tr>
<tr><td>ROUGE-L</td><td>16.51</td><td>16.70</td><td>12.77</td></tr>
<tr><td>实体召回</td><td>12.57</td><td>14.10†</td><td>7.39</td></tr>
<tr><td>趣味性</td><td>3.90</td><td>3.99†</td><td>3.33</td></tr>
<tr><td>组织</td><td>4.79</td><td>4.82</td><td>4.87</td></tr>
<tr><td>相关性</td><td>4.09</td><td>4.45†</td><td>3.35</td></tr>
<tr><td>覆盖</td><td>4.70</td><td>4.88†</td><td>4.37</td></tr>
</tbody>
</table><p>另两组 Direct Gen、RAG 的 ROUGE-1 分别为 25.62、28.52，覆盖分为 4.16、4.08。† 只表示完整方案与 oRAG 的配对检验达到 p &lt; 0.05；组织分最高的反而是去掉大纲阶段那一行。相似度、量表分都不直接等于事实正确率。</p></div>
</section>

这里列了几条基线。前面有人问，能不能直接生成？还有一种看法是干脆把 STORM 写大纲的那一步拿掉，看还能写成什么样。另有检索增强生成和 oRAG。后一个名字我印象里像是 Oracle RAG，也就是能拿到真人写文章用过的那些资料。

> **编者校读。** 这里保留讲师带保留的回忆，定义以论文 §4.3 为准。oRAG 是 **outline-driven RAG**：先像普通 RAG 一样起大纲，再拿各节标题补搜，分节写。Direct Gen 也会先直接拟纲再成文。要看从 STORM 拿掉大纲的对照，请读表里单列的去大纲版本。

再看与人工文章的相似度，完整系统相当突出。请模型照量表评趣味、组织、相关和覆盖，跟那几条基线比，STORM 的分数也更高。这个例子讲到这里。

<h3 id="archon" tabindex="-1"><time class="recording">25:13</time>–28:04　如果可以试很多种接法，怎么选？</h3>

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 能否让机器自己寻找工作流？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：Archon · Architecture search at inference time。能否让机器自己寻找工作流？" /></figure>
<span lang="en">Archon · Architecture search at inference time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">25:13</time></div></header>
<div>
<h4 id="p26-title">能否让机器自己寻找工作流？</h4>
<p>左栏给目标基准、推理调用预算、可选模型和可用操作；中间由优化器提架构，抽取基准样例试跑，把成绩送回去。右边才是选出来的流程：多个生成器 G，后接批评 C、排序 R、融合 F。中间是在<strong>找程序</strong>，右边是在<strong>用程序答题</strong>。</p>
</div>
</div>
</div>
</section>

Archon 的有趣之处在于，它把前面的想法接到一个新问题上：能不能自动造出工作流？先告诉它想在哪些基准上做好，推理愿意花多少，还能拿到哪些大大小小的模型。每一步选哪个模型也可以变。再给它一批推理时的操作，像刚才谈过的分配、验证之类。

现在提一个候选架构，在基准上抽样看看效果，把结果交还优化器。他们用贝叶斯搜索，这里不讲搜索算法细节。如此反复，换操作、换接法，产出的是一个工作流架构。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 七个部件，一“步”不一定只调一次"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：Archon · Inference-time techniques。七个部件，一“步”不一定只调一次" /></figure>
<span lang="en">Archon · Inference-time techniques</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">26:25</time></div></header>
<div>
<h4 id="p27-title">七个部件，一“步”不一定只调一次</h4>
<p>先看输出：新答案、合成答案、优缺点、排好序的候选和验证后的推理不是同一种东西。最后两项一个定标准、一个照标准评分。表的成本单位是推理调用，不能直接当作等量 token。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">部件</th><th scope="col">输入及产物</th><th scope="col">调用计量</th></tr></thead>
<tbody>
<tr><td>生成</td><td>问题变候选</td><td>每候选 1</td></tr>
<tr><td>融合</td><td>多份答卷合成一份</td><td>每输出 1</td></tr>
<tr><td>批评</td><td>给候选附优缺点</td><td>1</td></tr>
<tr><td>排序</td><td>按判断取前 K 份</td><td>1</td></tr>
<tr><td>验证</td><td>检查后再生成</td><td>每候选 2</td></tr>
<tr><td>出测试</td><td>由题目列条件</td><td>1</td></tr>
<tr><td>评测试</td><td>用条件给候选打分</td><td>每候选 1</td></tr>
</tbody>
</table><p>前四项标为通用，验证与两个测试部件标为推理任务。表里的“一次”指图示部件的一次处理，不表示任意多候选都能塞进同一次调用。</p>
<p class="text-sm text-ink-2">画面：<time class="recording">26:25</time> 先给生成器；<time class="recording">26:42</time> 加入融合器；<time class="recording">26:59</time> 批评者；<time class="recording">27:11</time> 排序者已清晰；<time class="recording">27:20</time> 验证器；<time class="recording">27:36</time> 出测试；<time class="recording">27:58</time> 投影已能看到评测试一行；<time class="recording">28:01</time> 七项同屏。</p></div>
</section>

最朴素的部件当然是生成器，给问题，取一个回答。融合器面前则有好几份答案，它要读过、想过，把它们合成一份。批评者不负责直接选出赢家，而是给每份指出强项、弱项，像刚才反馈环里的评估者。

排序者把若干份答案按自己认为答对的可能性排队。验证器要花两次调用：先说出为什么对或不对，再据此重新生成或修正。还有个出单元测试的部件。数学题上很容易想象这种用处；但这里的“测试”，按我的记忆也包括判分条件，比如够不够简洁、解释清不清楚。后面再让另一个部件逐条判是否通过。注意这些东西和前面的分类有联系，不要求一一对应。

<h3 id="qa-ranking" tabindex="-1"><time class="recording">28:04</time>–29:02　问答：每个部件得单独训练吗？模型真的会排序？</h3>

**同学：** 这些模型各怎么训练？

**Ryan：** 用现成的大语言模型，用提示告诉它这一次要实现哪个部件。

**同学：** 可以指望模型把答案排好吗？还是说这能力本身就有待改进？

**Ryan：** 很难一口答，取决于上下文。只有几项，模型已经挺能把它们放在一起考虑，给个顺序。一下拿一千项给它排，我可不看好。得留心一次究竟让它比较多少东西。

<h3 id="math-flow" tabindex="-1"><time class="recording">29:02</time>–30:37　二十份答卷为什么不能按原来的四组直接合？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 从二十份候选走到一份答卷"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：Archon · All-source architecture for math。从二十份候选走到一份答卷" /></figure>
<span lang="en">Archon · All-source architecture for math</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">29:21</time></div></header>
<div>
<h4 id="p28-title">从二十份候选走到一份答卷</h4>
<p>左边四个生成器是 GPT-4o、Llama 3.1 405B、Qwen 2.5 72B、Wizard 8×22B，各采 5 份。Claude 3.5 Sonnet 先批评再排序；中间四个融合器处理重排后的组，GPT-4o 验证，最后 Claude 3.5 Sonnet 合成唯一输出。</p>
</div>
</div>
<p><strong>沿线看数据，不要沿行配对。</strong>四个初始模型与四个融合器同名，但中间已经经过全体排序。图没写每个融合器收几份，也不能把 20 个初始候选当成整套系统只需 20 次调用。</p></div>
</section>

这是搜索为数学题找出的一种架构。我反倒觉得它很适合步骤定义得更清楚的工作流，不过论文做了不少数学和代码评测。

先用四个不同模型，各生成五份。二十个解交给 Claude，看看各有什么好坏。接着 Claude 3.5 Sonnet 重新排，再分组融合。每个融合器只看分给它的那批，从里面得出一个它认为正确的答法。然后 GPT‑4o 来验证，提意见、纠正，最后再合一次，才是一份答卷。

可以把它和直接答一次、或者人手设计个自我批评流程来比。现在的意思是，这是在那些可选项里搜出来的一种做法。

<h3 id="qa-fuser" tabindex="-1"><time class="recording">30:37</time>–32:48　问答：候选雷同、迟迟不交卷、分组看不明白怎么办？</h3>

**同学：** 不同生成器真的会交出差很多的答案吗？

**Ryan：** 希望如此。这正是把生成器扩到这么多的理由。选模型也在优化范围内，希望搜出来的搭配能产生不同的解。没有多样性，后面这一长串就失去意义了。

**同学：** 它们要是不收敛呢？总说等等，我又想到一点，还有一点……

**Ryan：** 整个流程有个前提，模型总得交出一份答案，不然这份就得丢掉。拿到答案以后往哪儿送倒是固定的，可以开始批评。得看怎么写提示，也可以调整留给推理的长度、上下文长度，给它机会收尾。但还是得依靠模型能答完。

**同学：** 融合器是一个模型对应一个吗？

**Ryan：** 图上这里确实不特别清楚。想象每组给几份，比如四份。这格写 GPT‑4o，是说**由它做融合**，不一定是合并 GPT‑4o 自己生成的答案。已经重排过了，拿其中一组给它。再强调一下，我不是在劝大家解数学题都这么搭。我想展示的是，能针对自己的场景生成并优化工作流。

<h3 id="budget" tabindex="-1"><time class="recording">32:48</time>–33:40　多给一点推理预算，换来的是什么？</h3>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 这条蓝线究竟在哪个预算超过了谁？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Archon · Averaged performance。这条蓝线究竟在哪个预算超过了谁？" /></figure>
<span lang="en">Archon · Averaged performance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">32:50</time></div></header>
<div>
<h4 id="p29-title">这条蓝线究竟在哪个预算超过了谁？</h4>
<p>横轴是最大输入输出 token 预算，从 10K 到 100K，纵轴是百分制平均分。蓝色 Archon 从约 53 爬到 76，25K 附近接近红虚线 MoA，50K 附近略过约 69 分的 o1 虚线。橙线 AFlow、绿线 ADAS 到高预算处约 63、65 分。</p>
</div>
</div>
<p>标题写的是 ArenaHardAuto、MATH、CodeContests 三项平均。读数取自图上位置，不是某一道数学题的准确率。右侧的优势需要更大的预算，不能据此声称等成本也一定占优。</p></div>
</section>

允许用更多 token，就能试更复杂的架构。到一定预算，他们在实验里找到了超过 o1 的方案。想想这篇文章出来的时候，o1 可能还是做数学最靠前的模型。所以当你愿意付出超过某一档的推理开销，就有别的架构可供选择。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 回到邮件图，哪里值得加复杂度？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：Recap · Workflows。回到邮件图，哪里值得加复杂度？" /></figure>
<span lang="en">Recap · Workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">33:17</time></div></header>
<div>
<h4 id="p30-title">回到邮件图，哪里值得加复杂度？</h4>
<p>右图保留了抽取失败便结束的短路，成功才接选表情、写日历。左边归纳的是五种可以组合的办法。固定流程便于重现、逐步调试；复杂系统往往是把几个局部接在一起。</p>
</div>
</div>
</div>
</section>

工作流这边，重现和排错通常比智能体容易。提示串联、路由、并行、编排者与工作者、评估与优化，实际拿到的经常是一张更大的组合图。工作流也很有意思，不过接下来才是你们很多人选这门课想听的：智能体。

## 一次行动之前，一次尝试之后

<h3 id="react" tabindex="-1"><time class="recording">33:40</time>–36:02　有搜索工具，为什么还会答成 Mac？</h3>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 现在改看模型怎样决定"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：Agent Design Patterns · Reasoning / Acting。现在改看模型怎样决定" /></figure>
<span lang="en">Agent Design Patterns · Reasoning / Acting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">33:46</time></div></header>
<div>
<h4 id="p31-title">现在改看模型怎样决定</h4>
<p>进度进入第三段。上一段设计各节点怎样接起来；这次把模型放进反复与环境交互的那一个节点里，问它拿到观察之后怎么选下一步。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 模型到环境的箭头，和返回来的不是同一件事"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：Agents · Action and feedback。模型到环境的箭头，和返回来的不是同一件事" /></figure>
<span lang="en">Agents · Action and feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">33:47</time></div></header>
<div>
<h4 id="p32-title">模型到环境的箭头，和返回来的不是同一件事</h4>
<p>人可与模型交互。模型向环境发出行动，环境送回反馈，模型也可选择停止。红框圈的是这段往返。除了设计工具本身，还要设计模型怎样利用反馈，下一次才知道该做什么。</p>
</div>
</div>

<p class="text-sm text-ink-2">画面：<time class="recording">33:47</time> 先看未圈出的模型与环境；<time class="recording">34:00</time> 红框和右下问题完整出现。</p></div>
</section>

把图再看一遍。调模型，跟环境交互，从环境拿反馈，让模型判断什么时候停。工具选好了只是第一步。这一段真正要设计的是**怎么推理、怎么跟环境打交道**。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 行动前先辨认还缺什么"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：ReAct · 2023。行动前先辨认还缺什么" /></figure>
<span lang="en">ReAct · 2023</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">34:09</time></div></header>
<div>
<h4 id="p33-title">行动前先辨认还缺什么</h4>
<p>把推理与环境动作交错起来。一次判断可以指出下一步查什么；行动返回的观察又可以推翻原判断。这里讲的是组织行动的办法，不把模型自己写的判断当作新证据。</p>
</div>
</div>
</div>
</section>

第一讲提过 ReAct。为什么再讲？因为直到现在，很多智能体还是搭在这个模式上。可以先把它想成给智能体用的思维链。看一道题。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · Apple Remote 题，错在没查还是没用好？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：ReAct · Reason + Act。Apple Remote 题，错在没查还是没用好？" /></figure>
<span lang="en">ReAct · Reason + Act</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">34:27</time></div></header>
<div>
<h4 id="p34-title">Apple Remote 题，错在没查还是没用好？</h4>
<p>题目绕了一层：遥控器原本用来控制哪个程序？还有什么设备能控制<strong>那个程序</strong>？左边直接猜 iPod；只推理的一路把中间对象想成 Apple TV，列出几种移动设备。中间只行动的一路已查到软件，最后却交了 Mac。</p>
</div>
</div>
<p>右边先锁定 Front Row；条目名没精确命中，就看返回的候选，加上“软件”消歧。找到“遥控器或键盘功能键”时，题目排除了前者，才知道该交哪个。红色突出错误，绿色标出可以跨两次查询接起来的词。图展示单题轨迹，不是四种方法的总成绩。</p></div>
</section>

除了 Apple Remote，还有什么设备能控制当初设计这只遥控器时想让它控制的那个程序？直接问，模型也许答 iPod，不对。让它先推理，倒是列了几种设备出来，可还是没对。只允许行动呢？现在手里有搜索这个工具，可以查到一些资料，接着再查。走到最后也没答出要找的东西。

把两件事放在一起。先认清得查遥控器原本是配什么用的。查出来是 Front Row 媒体中心。现在问题变成：还有什么能控制 Front Row？这个名字有歧义，直接查没命中。那就换一个更精确的名字，查 Front Row 软件。这里终于说了，可以用 Apple Remote，或者用**键盘上的功能键**。这就回答了问题。

动手前想清楚为什么做这一步。事后听起来似乎很显然，有些好主意就是这样。

<h3 id="react-scale" tabindex="-1"><time class="recording">36:02</time>–37:38　说 ReAct 好，到底是跟谁比？</h3>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 图右的 540B 为什么没有柱？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：ReAct · Finetuning for agents。图右的 540B 为什么没有柱？" /></figure>
<span lang="en">ReAct · Finetuning for agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">36:03</time></div></header>
<div>
<h4 id="p35-title">图右的 540B 为什么没有柱？</h4>
<p>纵轴是 HotpotQA 精确匹配率，横轴是 PaLM 参数规模。蓝、橙、绿、红分别代表直接答、只推理、只行动、两者结合。左图是给示范，8B、62B 的红柱最低，540B 的红柱仍低于蓝、橙。右图是微调，只有 8B 和 62B 两组，两组红柱都最高。</p>
</div>
</div>
<p><strong>论文图 3 的比较：</strong>用筛出最终答案正确的 3,000 条轨迹做自举微调后，62B 的 ReAct 超过左图 540B 那四种提示方案。不能读成“540B 微调前后做过对照”，也不能把按终答筛选理解成每一步都有人核真。</p></div>
</section>

这篇早期研究有个挺有意思的结果。如果只是用示范告诉模型要怎样先推理再行动，模型大到 5400 亿参数，在这批问题上，靠参数里已有的知识作答，反而可能比边想边搜好。我觉得这可能也和数据集有关。

换成针对这类轨迹做微调，情形就不一样了。同样要学会推理和行动，单凭上下文里的例子很难学好，真让它在这类任务上训练，就能做得相当好。现在做后训练，把模型训练到会当智能体，已经很常见了。今天期待它会这么做，和当初只给几条提示是两种条件。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 给已经能查资料的模型加入推理，涨多少？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：ReAct · Importance of reasoning。给已经能查资料的模型加入推理，涨多少？" /></figure>
<span lang="en">ReAct · Importance of reasoning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">37:10</time></div></header>
<div>
<h4 id="p36-title">给已经能查资料的模型加入推理，涨多少？</h4>
<p>固定 PaLM‑540B、少样本提示。HotpotQA 比的是答案精确匹配，FEVER 比支持、反驳、证据不足三类的判对率。表里只截取 Act 和 ReAct 两行，在两项上后者分别多 1.7 和 2.0 个百分点。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">任务及量尺</th><th scope="col">Act</th><th scope="col">ReAct</th></tr></thead>
<tbody>
<tr><td>HotpotQA，EM</td><td>25.7%</td><td>27.4%</td></tr>
<tr><td>FEVER，准确率</td><td>58.9%</td><td>60.9%</td></tr>
</tbody>
</table></div>
</section>

这里我单独抽一组想强调的比较。上面只有行动，下面先推理再行动，两列都有改善。所以在行动以前考虑一下有帮助。你们以后自己搭的很多智能体，大概也会用到这个环。

<details>
<summary>指定阅读 · 换个对手会反过来吗？再看 ReAct 原表与 200 条人工分析</summary>

**动作能改变什么？** 论文 §2 把可选动作从 $A$ 扩为 $A \cup L$。环境动作可以换回新观察；语言空间 $L$ 里的一条判断只会改变接下来的上下文。给含糊的词补上“软件”是判断；把这个词交给检索接口，才可能拿到新的事实。长任务中，判断可以只在需要时出现。

**能查到什么？** §3 给模型的只有问题或主张，没有配好的证据段落。搜实体命中取开头五句，没命中给五个近似候选；查字符串只在当前条目里找下一句，还可以提交答案结束。HotpotQA、FEVER 分别用 6 和 3 条人工示范。删掉示范里的推理得到 Act；删掉行动与观察得到 CoT；都删掉是直接答。

**对手一换，结论也变。** 表 1 的 CoT 是 29.4%、56.3%。ReAct 减去 CoT，在 HotpotQA 是负 2.0 个百分点，在 FEVER 是正 4.6 个百分点。它回答的是“已有推理，再让它查资料怎样”，与课件表格的问题不同。

**判对不代表依据对。** 表 2 对两种方法各抽 50 条判对、50 条判错的 HotpotQA 轨迹，共 200 条。判对层里仍有幻觉推理或事实的，ReAct 占 6%，CoT 占 14%。只看 ReAct 判错层，表中归于检索无有效信息的是 23%，不是全部查询的空返率。重复同一步走不出来属于推理错误；标签容不下合理答案又是另一回事。

**组合也需定义触发器。** CoT‑SC 在这里采样 21 条再投票。先试 ReAct，若 HotpotQA 到 7 步、FEVER 到 5 步还没交答案，就退回 CoT‑SC，得 35.1%、62.0%。先试 CoT‑SC，若最高票不足一半再去查，得 34.2%、64.6%。一个看是否完成，另一个看意见是否一致。两者都不是预先知道标准答案，且都比单条 CoT 多花计算。

</details>

<h3 id="reflexion" tabindex="-1"><time class="recording">37:38</time>–40:53　下一次尝试，该记下整段失败还是失败原因？</h3>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 下一次尝试能从失败中带走什么？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：Reflexion · 2023。下一次尝试能从失败中带走什么？" /></figure>
<span lang="en">Reflexion · 2023</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">37:40</time></div></header>
<div>
<h4 id="p37-title">下一次尝试能从失败中带走什么？</h4>
<p>ReAct 关心一次尝试中怎样接着走。Reflexion 把时间拉长：这一次哪里错了，有没有办法写下来，让下一次少犯同样的错？经验回到输入里，不是现场改模型权重。</p>
</div>
</div>
</div>
</section>

另一种常见模式也是前面提过的 Reflexion。它要从较长时间积累的经验里学习。读这张复杂的图，从行动者开始最容易。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 行动者重试前读到两种记录"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：Reflexion · Algorithm。行动者重试前读到两种记录" /></figure>
<span lang="en">Reflexion · Algorithm</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">37:46</time></div></header>
<div>
<h4 id="p38-title">行动者重试前读到两种记录</h4>
<p>从左图右下的行动者开始。动作换回环境观察或奖励，形成轨迹，评估者据此判表现。反思模块结合内外反馈写一段经验，送回记忆，供行动者下次使用。短期轨迹回答“做过什么”，较长期的反思回答“下次应改什么”。</p>
</div>
</div>
<p><strong>读右侧伪代码时留意停止条件。</strong>先跑一次、评估、写反思，再把新反思追加进记忆。图中循环判断印的是“未通过 <em>or</em> 未达上限”。照字面抄，失败时达到上限仍可能继续。若要求通过或到上限任一即停，应在<strong>未通过且仍有预算</strong>时才重试。这是实现提醒，不是改写原图。</p></div>
</section>

就拿刚刚的问答当任务。模型采取行动，同环境打交道，这一连串搜索留下轨迹。让评估模型回看：哪些做得好，哪里不好，到底答对了没有？再把这些信息交给反思模型，结合对错和过程，写出得失。这些经验进入较长期的记忆。

回到行动者手里的有两样东西，过去交互留下的轨迹，和针对这段经历的反思。以后再走一条轨迹，就可以借上一次的经验调整做法。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 不是“再仔细点”，而是指出漏检的条件"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：Reflexion · Example trajectories。不是“再仔细点”，而是指出漏检的条件" /></figure>
<span lang="en">Reflexion · Example trajectories</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">39:05</time></div></header>
<div>
<h4 id="p39-title">不是“再仔细点”，而是指出漏检的条件</h4>
<p>三列都从任务走到首次轨迹、评价、反思、后一次轨迹。左列取锅失败后，不再假定锅在第一个炉头，改找另一处。中列括号总数相同不保证顺序合法；右列把两个人的职业分别列清，再求共同项“小说家”，不能把只属于一人的编剧也算上。</p>
</div>
</div>
<p>三种评价信号分别是规则或模型发现不合理的动作、自生成单测失败、环境只给出 0。<strong>编者小例：</strong><code>)(</code> 左右各一个，开头却先关了一个不存在的括号。检查总数永远发现不了这个前缀错误。</p></div>
</section>

看中间这道编程题。给两串只含开闭括号的字符串，判断能不能组成合法序列。大家多半做过类似的题。模型写了个返回是或否的程序。评估阶段生成一些单元测试，一跑，没过。反思指出，头一个程序只数了开括号和闭括号一共各有几个，没有查它们是不是真的配得起来。下一轮再写，就知道要把那个检查加上。这是把过去经验变成改进的一种办法。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 再试一次，还是多读了一条有用反馈？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Reflexion · Trials and episodic memory。再试一次，还是多读了一条有用反馈？" /></figure>
<span lang="en">Reflexion · Trials and episodic memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">40:02</time></div></header>
<div>
<h4 id="p40-title">再试一次，还是多读了一条有用反馈？</h4>
<p>横轴是尝试编号，纵轴是已解决任务的比例。左图从第 0 次到第 6 次，蓝色 ReAct 加反思从约 0.32 升至约 0.54，红色 CoT 加反思约到 0.40，灰色虚线是未加反思的对照。不是每轮都进步。</p>
</div>
</div>
<p>右图只到第 4 次，纵轴从 0.5 起。GT 指给了真实支撑上下文；灰线是只做 CoT，浅紫 EPM 加入最近一次轨迹，深紫再加反思，末端约 0.74 对 0.66。原论文图 4 用 100 道 HotpotQA 题，右图考的是已有材料时的推理。不能拿两图末点直接算一次反思的增益。</p></div>
</section>

给它多几次机会，加入反思的系统解出来的题越来越多。右边这幅尤其值得想一想：有用的是反思，还是只因为模型能看到自己做过什么？EPM 是情节记忆。看灰线、浅紫线、深紫线。不能看旧轨迹，看得到旧轨迹，除了轨迹还读到另一个模型对刚才发生的事情给的反馈。深紫高于浅紫，在这个实验里，记下反思确实提供了额外帮助。

<h3 id="self-check" tabindex="-1"><time class="recording">40:53</time>–42:13　如果没有新证据，反复检查会怎样？</h3>

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 让同一个模型再看一遍，可能把对的改错"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：Limitations of Self-Reflection。让同一个模型再看一遍，可能把对的改错" /></figure>
<span lang="en">Limitations of Self-Reflection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">40:53</time></div></header>
<div>
<h4 id="p41-title">让同一个模型再看一遍，可能把对的改错</h4>
<p>左下表固定 GPT‑4‑Turbo，比较一次标准回答和三种要求自查的提示。初答调 1 次，自查一轮累计 3 次，两轮累计 5 次。两列都是百分数。下面按“初答 → 一轮 → 两轮”读。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">自查要求</th><th scope="col">GSM8K</th><th scope="col">常识问答</th></tr></thead>
<tbody>
<tr><td>找严重问题</td><td>91.5 → 88 → 90</td><td>84 → 81.5 → 83</td></tr>
<tr><td>先判正误再找错</td><td>91.5 → 90 → 90</td><td>84 → 74.5 → 81</td></tr>
<tr><td>核实并解释</td><td>91.5 → 91 → 91</td><td>84 → 81.5 → 83.5</td></tr>
</tbody>
</table><p>三种措辞到第二轮都没追上初答。这里考的是只靠自己重审；能执行测试、拿到新证据是另一个条件。右栏也指出研究早于后来一批推理模型，不宜把这个结果当成跨模型定律。</p></div>
</section>

有篇重要的论文专谈当时的大语言模型还不能可靠地自我纠正推理。比如不暗示原答案有错，只说它可能对也可能不对，让模型仔细检查，有严重问题就报告。可以让它一轮轮审，到它觉得答案对了为止。

研究者把基线设得足够好，又用了能力不错的模型，结果数学题 GSM8K、常识问答 CommonsenseQA 两边反倒都退步。前面 Reflexion 有时能绕开这个问题，因为它有环境给的新反馈，例如真正跑了单元测试。

还要考虑年代。后来的推理模型会在自身推理过程中纠错。单独再强加一轮反思，听着挺合理，不等于它真的有用。用自己的基准测一测，也许模型原本已经在做，外面就不必再套一遍。

<h3 id="qa-memory" tabindex="-1"><time class="recording">42:13</time>–44:37　问答：记忆有多大？怎么触发反思？模型已经会了，还做项目吗？</h3>

**同学：** 有没有比较过记忆放多大，模型表现怎样？

> **42:26 回翻。** 全屏又是[尝试次数与情节记忆](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p40)。先看横轴：它并没有标记忆容量。

**Ryan：** 他们的图不太能回答这个问题。看看这几次尝试，六次放进上下文都不成问题。这样做也可能是为了省去一套复杂的记忆检索。周三讲记忆，会看怎样存下大量经历、又怎样从里面取回来。

**同学：** 运行框架到底怎么让模型反思？是自己提示自己吗？

**Ryan：** 靠提示。那些早期研究并没有在这一层做非常复杂的沙箱之类的东西。就是请模型看看这段轨迹，写一份反思。注意这里说的是怎样产生反思文字，前面单测给的反馈仍可以来自外部。

**同学：** 做项目时我们想在智能体层加反思，可模型里面可能已经在做了。看不见又管不到，怎么处理？

**Ryan：** 哪些决定已经包在模型里，哪些还归我们，这是个好问题。模型本身就可以换，仍有不专做推理的模型可以试。对反思这件事，我现在倾向用已经练得很好的推理模型。

但理想的项目顺序是先建立基准、评测和数据，再让系统跟着证据变化。试一个不自带推理的模型，外面加反思，再把这些部件逐一拿掉对比。现在有编程智能体帮忙，可以试很多种组合，找出究竟哪种对你的题有帮助。

<h3 id="critic" tabindex="-1"><time class="recording">44:37</time>–45:29　想让验证者有用，除了提示还能给它什么？</h3>

> **44:35 快翻。** 答完项目问题，投影从[两幅折线](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p40)经[自查实验表](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p41)翻到下一页。44:35.2 至 44:35.6 这几处取样还能看到表格，44:35.8 已见 CRITIC 环。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 给验证者工具，而不只给一句“请反思”"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：CRITIC · 2024。给验证者工具，而不只给一句“请反思”" /></figure>
<span lang="en">CRITIC · 2024</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">44:38</time></div></header>
<div>
<h4 id="p42-title">给验证者工具，而不只给一句“请反思”</h4>
<p>先得到一份输出，验证者可向知识库、搜索、计算器、解释器或文本服务求证，形成批评再改答案。右图横轴 0–3 次迭代，纵轴 AmbigNQ 的 F1。紫线 ReAct 基本水平；橙红实线有工具，明显高于不带工具的点线。</p>
</div>
</div>
<p><strong>编者核读：</strong>页脚沿用了上页论文号；此处匹配 Gou 等的 CRITIC 图 3。其表 1 中 ChatGPT 的 ReAct 为 64.8，无工具 67.3，有工具 74.9，蓝星 Oracle 为 79.9。Oracle 利用已知正误，只改原先答错的样本；它不是普通部署时能拿到的信号。</p></div>
</section>

再补一篇 Reflexion 之后的工作，CRITIC。刚才有人问，反思到底靠怎样一层框架。现在给验证者装上工具，让它也能行动，能查、能跟外界交互。右图里不带工具那条有点像只提示反思，比加了工具的红线差不少。上面还有个理想条件，可以借助已知的正确答案作判断，不用完全靠自己查。要验证模型的推理，能从外面拿到依据，有时比叫它独自再想想有用得多。

## 行动能是一段程序，计划能变成一张图

<h3 id="codeact" tabindex="-1"><time class="recording">45:29</time>–48:40　四个国家比价，哪些步骤根本不用再问模型？</h3>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 一次行动一定只调一个工具吗？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：CodeAct · 2024。一次行动一定只调一个工具吗？" /></figure>
<span lang="en">CodeAct · 2024</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">45:29</time></div></header>
<div>
<h4 id="p43-title">一次行动一定只调一个工具吗？</h4>
<p>把行动的表达单位从单次函数及其参数，换成一段可执行的程序。一次模型决定就能包含多次函数调用、保存中间量和控制循环。下一轮仍可读执行反馈。</p>
</div>
</div>
</div>
</section>

CodeAct 的主张是，代码很适合表达行动。先看不写代码时，一个用文本或 JSON 发动作的智能体得怎么做。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 仅德国这一项，哪些数要传给下一步？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：JSON Actions。仅德国这一项，哪些数要传给下一步？" /></figure>
<span lang="en">JSON Actions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">45:39</time></div></header>
<div>
<h4 id="p44-title">仅德国这一项，哪些数要传给下一步？</h4>
<p>比较美国、日本、德国、印度购买同一部手机的最终美元价格。德国一例：查到汇率 1.1、税率 0.19，另查到本地价 700。把三项交给换算加税工具，得到 916.3。文本写函数名和参数，JSON 把它们放进具名字段，图中并列的是两种表示，并非执行两遍。</p>
</div>
</div>
<p>可以手验：700 × 1.1 = 770，770 × 1.19 = 916.30 美元。下方五个接口还包括估运费、合计终价。省略号藏着这些步骤和其他国家的计算；916.30 还没有计运费，不能直接当德国的最终报价。</p></div>
</section>

指令是替 CodeAct 1 这款手机找最划算的购买地，考虑美国、日本、德国、印度。我的光标在哪儿？看下面这些可以调用的函数：能查汇率，换汇加税，算终价，查手机价格，还能估运费。

普通 ReAct 智能体先决定，得把各国的价格都换成美元，再来比。那就查德国的汇率。可以用文字写出工具名和参数，也可以写成图里这种 JSON。拿到一次返回，再查这款手机在德国卖多少，又回来一个数，再去换算。接下来还要把每一个国家都走一遍。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 把重复劳动交给运行环境"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Code Actions。把重复劳动交给运行环境" /></figure>
<span lang="en">Code Actions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">46:48</time></div></header>
<div>
<h4 id="p45-title">把重复劳动交给运行环境</h4>
<p>左边仍是同一个任务。右边程序依次遍历四国，读取汇率和税率、查本地价、换算含税价、估运费、合出终价；把国家对应的价格存进字典。再按价格取最小项。图中环境返回 Japan 和 904.0，最后才用自然语言说出结论。</p>
</div>
</div>
<p>绿色标的是程序本身的控制流、数据传递和可直接利用的 <code>min</code>。模型与环境的一轮往返内，仍有多次实际工具执行。图没列各国的全部输入，904 美元来自这个示例的返回，不是现实市场报价。</p></div>
</section>

换个做法。工具仍然给它，不过把工具放进执行环境，作为函数。想法没变，第一次行动却不是只查德国，而是写一个能调用这些函数的程序。每换一个国家，原来都要模型再判断一次该写哪个名字，取出哪些数据，接着查。程序里有循环，还有 Python 现成的求最小值函数。

它仍然可以是个 ReAct 智能体。这次的结果要是不够，读了以后可以再生成一段代码。这个例子第一段就把问题解完了，运行环境给出结果，它就答：在日本买最省，904 美元。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 左图要长，右图反而要短"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：CodeAct · Accuracy and efficiency。左图要长，右图反而要短" /></figure>
<span lang="en">CodeAct · Accuracy and efficiency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">47:55</time></div></header>
<div>
<h4 id="p46-title">左图要长，右图反而要短</h4>
<p>同一行同一模型，绿色是代码，粉色 JSON，紫灰色文本。左边是成功率，右边是平均交互轮数，右轴从 5 起。图挑出 8 个模型。下面用论文 M3ToolEval 表 3 读两个例子，格内为“成功率 / 轮数”。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">动作</th><th scope="col">GPT‑4 1106 预览版</th><th scope="col">text-davinci-003</th></tr></thead>
<tbody>
<tr><td>代码</td><td>74.4% / 5.5</td><td>20.7% / 9.2</td></tr>
<tr><td>JSON</td><td>52.4% / 7.6</td><td>18.3% / 9.0</td></tr>
<tr><td>文本</td><td>53.7% / 7.7</td><td>7.3% / 9.6</td></tr>
</tbody>
</table><p>以 text-davinci-003 为例，代码比 JSON 多 0.2 轮但多答对 2.4 个百分点。再看论文完整表，图外的 claude-instant-1 一行，JSON 成功率 31.7%，代码 20.7%。所以课件所选模型的趋势不能说成所有模型都成立。</p></div>
</section>

所以设计工具调用时，得想想行动用什么形式表示。看左边的成功率，再看右边要多少轮。图里列的模型，代码成功率都占优，轮数是不是也都更少？等等，这里 text-davinci-003 用 JSON 好像少一点。准确说，大多数情况下能少往返几轮。

<h3 id="qa-tools" tabindex="-1"><time class="recording">48:40</time>–49:12　问答：怎么避免一次让模型看见太多工具？</h3>

**同学：** 这样做怎么确保不小心多暴露了本来用不到的工具？

**Ryan：** 好问题。工具多了确实会让模型糊涂。后面讲上下文管理时还会回来。一个办法叫渐进披露，等需要用的时候才告诉它有哪些工具可用。

> **编者区分：** 这是在回答“模型眼前要有多少说明”。实际能否调用仍须另有权限控制，不能把少显示几行说明当成权限隔离。

<h3 id="rewoo" tabindex="-1"><time class="recording">49:12</time>–52:14　还没有一次工具返回，能先排完整个计划吗？</h3>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 把临场选择提前做，执行时就能像工作流"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：Planning then executing。把临场选择提前做，执行时就能像工作流" /></figure>
<span lang="en">Planning then executing</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">49:13</time></div></header>
<div>
<h4 id="p47-title">把临场选择提前做，执行时就能像工作流</h4>
<p>先让模型说出打算执行哪些操作、谁依赖谁。工具返回的具体值可以暂时不知道，后续步骤先留下变量位置。代价是如果实际观察推翻计划，执行器必须能停下来或换计划。</p>
</div>
</div>
</div>
</section>

最后一种推理与行动模式是先规划再执行。规划能把智能体准备采取的行动，重新变成一个工作流。先看 ReWOO，把推理同观察分开。早期评价智能体常用问答，所以又是一道像 HotpotQA 那样的题。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 还没查到资料，为什么已经能写第四步？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：ReWOO · Reasoning WithOut Observation。还没查到资料，为什么已经能写第四步？" /></figure>
<span lang="en">ReWOO · Reasoning WithOut Observation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">49:28</time></div></header>
<div>
<h4 id="p48-title">还没查到资料，为什么已经能写第四步？</h4>
<p>左侧规划者先写四个有依赖的槽。E1 查饮品 The Hennchata；E2 读 E1 找主要成分；E3 用 E2 查条目；E4 同时读 E2 和 E3 找生产商。规划时只有槽名，还没有取回的事实。</p>
</div>
</div>
<p>右侧执行者填入各槽：成分是 Hennessy cognac，再查到 Jas Hennessy &amp; Co.。下面求解者拿着计划和对应证据作答。第 2、第 4 步本身也调用模型。“没有观察”说的是<strong>写计划时不等待每次工具返回</strong>，不是最终回答不看证据。</p>
<figure class="diagram" id="rewoo-edges" title="编者据第 48 页重绘 · E2 的两条出边"><img src="assets/diagrams/rewoo-inputs.svg" width="508" height="416" alt="原料名 E2 用于生成 E3 的查询，还要与 E3 一起交给 E4。" /></figure>

<p class="text-sm text-ink-2">画面：<time class="recording">49:28</time> 只有规划者；<time class="recording">50:37</time> 右侧出现执行者；<time class="recording">51:20</time> 下方求解者已完整出现。</p></div>
</section>

哪家干邑酒厂生产 The Hennchata 的主要原料？要是直接问我，我完全摸不着头脑。看智能体怎么打算：先去维基百科了解这种饮品，再让模型读那篇文章，找出主要原料。接着拿这个原料名再查维基百科。最后请模型结合原料名和刚找到的那篇文章，找出酒厂叫什么。

**看左边时要忍住，不要提前读右边。** 这时根本还没得到任何响应，已经能说出“这个工具的输出要送给那个工具”。现在才轮到执行者：去取条目，填进下一步，得出下一项需要的输入，一路接下去。到这里执行次序已经不需要再请模型临场安排了。最后把整段轨迹交给它生成答案。

ReAct 则是提一次调用，执行，推理，才知道接下来提哪一次。ReWOO 预先把要调的工具、次序和输出交给谁都说清楚。跟刚才的 CodeAct 有相通之处：写程序也会把一个结果放进变量，稍后再用。现在得到了一整张工作流图。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 按点的形状配对，别从圆点读到三角"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：ReWOO · Accuracy vs. token consumption。按点的形状配对，别从圆点读到三角" /></figure>
<span lang="en">ReWOO · Accuracy vs. token consumption</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">51:59</time></div></header>
<div>
<h4 id="p49-title">按点的形状配对，别从圆点读到三角</h4>
<p>横轴消耗的 token 越少越好，纵轴准确率越高越好。红色直接答、蓝色只推理、绿色 ReAct、紫色 ReWOO。圆点代表公开基准，绿到紫约从 3,600、0.58 移到 1,300、0.61。三角是另建的题集，移动方向也朝左上。</p>
</div>
</div>
<p>按原论文表 2，三角对应 SOTUQA，ReAct 为 1,840.3 token、64.8%，ReWOO 为 1,048.8 token、70.2%。这是与逐步行动相比；最靠左的直接答仍比这两种都省，不能把红箭头读成所有方法里既最省又最准。</p></div>
</section>

看绿色和紫色的点。用先计划后执行这套做法，在他们这组比较里，花的 token 少了，准确率反而提高。

<h3 id="compiler" tabindex="-1"><time class="recording">52:14</time>–53:52　哪些查找可以提前并发，哪些只能等？</h3>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 能一起查的是两家公司的市值，不是整张图"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：LLMCompiler · 2024。能一起查的是两家公司的市值，不是整张图" /></figure>
<span lang="en">LLMCompiler · 2024</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">52:14</time></div></header>
<div>
<h4 id="p50-title">能一起查的是两家公司的市值，不是整张图</h4>
<p>先独立检索微软和苹果的市值，再用两份返回计算，最后交模型表达。计划器画出有向无环图，调度单元检查依赖，执行器把工具结果放回可用的位置。相互独立的节点可以并发，有前置条件的要等。</p>
</div>
</div>
<p><strong>编者读图：</strong>图中数学框只画了第一项除以第二项，得到的是两者之比。若微软市值较小，要求超过苹果，增加的金额必须严格大于“苹果市值减微软市值”；若求增幅，还要把这道差除以微软原市值。别把示意图中的比值当成最终答案。</p></div>
</section>

再看 LLMCompiler。用户问，微软的市值得涨多少才超过苹果？计划是两边都查，拿结果做数学运算，上面再接一次模型调用。一张有向无环图就出来了。能并发的放在一起跑，失败时可以动态重做计划。跟 ReWOO 的思路很接近。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 第二位导演的姓名根本不必等第一次搜索"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：LLMCompiler · Scott Derrickson and Ed Wood。第二位导演的姓名根本不必等第一次搜索" /></figure>
<span lang="en">LLMCompiler · Scott Derrickson and Ed Wood</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">52:44</time></div></header>
<div>
<h4 id="p51-title">第二位导演的姓名根本不必等第一次搜索</h4>
<p>左边先查一人的国籍，观察附回提示，再发起第二次搜索。右边题目早已给了两个人名，计划器可以同时发起两次检索，等两边都认出是美国电影人，再回答两人国籍相同。1.8 倍指延迟加速，不是准确率增幅。</p>
</div>
</div>
</div>
</section>

比较左边 ReAct：叫工具，把东西追加进提示，再叫工具，再往提示里加。右边先生成程序，再执行它。这跟 CodeAct 又接上了。你要能在自己写出的程序里把模型也当作可以调用的一个部件，就能把它当工作流执行。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 看加速倍数，要先找表内的 1.00×"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：LLMCompiler · Accuracy, latency and speedup。看加速倍数，要先找表内的 1.00×" /></figure>
<span lang="en">LLMCompiler · Accuracy, latency and speedup</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">53:08</time></div></header>
<div>
<h4 id="p52-title">看加速倍数，要先找表内的 1.00×</h4>
<p>两组模型各列准确率、秒数、相对加速。前两题的计时基线是为减少循环和早停而专门提示过的 ReAct†，不是没报延迟的原始 ReAct；ParallelQA 用 ReAct，24 点用思维树。下面取 GPT 组逐项复算。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">任务</th><th scope="col">准确率 %</th><th scope="col">耗时（秒）</th><th scope="col">倍数</th></tr></thead>
<tbody>
<tr><td>HotpotQA</td><td>62.47 → 62.00</td><td>7.12 → 3.95</td><td>1.80</td></tr>
<tr><td>电影推荐</td><td>72.47 → 77.13</td><td>20.47 → 5.47</td><td>3.74</td></tr>
<tr><td>ParallelQA</td><td>89.09 → 89.38</td><td>35.90 → 16.69</td><td>2.15</td></tr>
<tr><td>24 点</td><td>74 → 75.33</td><td>241.2 → 83.6</td><td>2.89</td></tr>
</tbody>
</table><p>在 HotpotQA 上，OpenAI 并行调用另有一行：62.05%、4.42 秒。LLMCompiler 的 1.80 是 7.12 ÷ 3.95，不是拿 4.42 作分子。速度上升不等于每一行准确率都升。</p><p><strong>原表疑点：</strong>LLaMA‑2 70B 组中，HotpotQA、电影推荐和 24 点各列 1.40、2.82、2.09 倍。但 ParallelQA 一行把 15.47 秒、26.20 秒与 2.27 倍并列，按所列基线除以新耗时只有约 0.59 倍。论文表 1 同样如此，不根据这行断言提速。</p></div>
</section>

他们想展示的是，准确率大致保住的同时能降低延迟。不是每次都得让模型想一遍、叫一次工具，再想一遍、再叫一次。能在开头决定的事可以先定下来。

我自己的看法是，有些场景里，这种专门生成动态工作流图的做法已经被代码生成取代了。直接生成你需要执行的代码，表达能力还要灵活。不过计划这个思想仍然重要，做编排时照样用得上。

<h3 id="qa-plan" tabindex="-1"><time class="recording">53:52</time>–55:43　问答：“动态”是谁让它动起来的？</h3>

**同学：** 您说的动态工作流是它自己计划，还是需要别人把它搭起来？

> **54:07 回翻。** 全屏回到[市值问题的依赖图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p50)。此前投影在 54:03.3 先掠过[导演国籍的对照](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p51)，54:03.6 已能认出市值图。注意图里画了调度和执行，却没有展开失败检验的细节。

**Ryan：** 你问的是动态部分怎么实现。按我的理解，这篇论文在任务外面有一个验证环节。验证没过，就请它重新生成计划，再来一次。说起来就是这么一个环，图里没怎么画出来。

> **54:33 再往前翻。** 54:33.3 见[两条检索轨迹](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p51)，54:34.1 见[结果表](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p52)，随后极短地闪过小结页，再到要点。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 结束这一段前，回到同一个环"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：Recap · Reasoning and acting。结束这一段前，回到同一个环" /></figure>
<span lang="en">Recap · Reasoning and acting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">54:34</time></div></header>
<div>
<h4 id="p53-title">结束这一段前，回到同一个环</h4>
<p>过渡页只写了回顾。把刚才听到的办法放回同一条任务轨迹看：一步前做判断、一次尝试后写经验、一次行动内写程序、多步行动前先画依赖。</p>
</div>
</div>

<p class="text-sm text-ink-2">原片 54:34.5、54:34.6 的讲台投影可见 Recap，前一刻是表，后一刻已是项目符号。回放从该秒开头起。</p></div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 为什么列了四类，右边却只画一张图？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Recap · ReAct, Reflexion, CodeAct, ReWOO。为什么列了四类，右边却只画一张图？" /></figure>
<span lang="en">Recap · ReAct, Reflexion, CodeAct, ReWOO</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">54:36</time></div></header>
<div>
<h4 id="p54-title">为什么列了四类，右边却只画一张图？</h4>
<p>右边仍是模型选择调用工具或结束、工具结果返回模型。四类办法改变的是环里如何做判断、怎样利用上次尝试、动作能表达多大一段工作、哪些依赖能提前确定。并行调用与子智能体工作流都可以藏在一次外层行动里。</p>
</div>
</div>
</div>
</section>

回想这一段。ReAct 告诉我们行动前推理有用。Reflexion 提醒我们可以反思；放在今天，纠正推理这件事有不少已经内化在推理模型里。CodeAct 说代码是表达行动的好办法。ReWOO 和 LLMCompiler 说明可以先把行动编成一张依赖图再去执行。今天可以靠生成代码、并行工具调用做其中不少事。也还有人为子智能体生成工作流，例如 Claude Code 里动态安排子智能体照流程走。

关于怎么让模型推理还有问题吗？下面换一个角度，看上下文。

## 模型下一轮应当看见什么？

<h3 id="context" tabindex="-1"><time class="recording">55:43</time>–59:09　输入框明明还有空位，为什么不带上全部历史？</h3>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 下一次模型调用的输入是谁组装的？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Agent Design Patterns · Context management。下一次模型调用的输入是谁组装的？" /></figure>
<span lang="en">Agent Design Patterns · Context management</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">55:35</time></div></header>
<div>
<h4 id="p55-title">下一次模型调用的输入是谁组装的？</h4>
<p>第四段从选动作转向组织输入。两次调用之间环境发生了新事；是保留全部记录、变短、取回一部分，还是另开窗口，都是框架能做的设计。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 在模型外面多画一个框"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Agents · Context。在模型外面多画一个框" /></figure>
<span lang="en">Agents · Context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">55:51</time></div></header>
<div>
<h4 id="p56-title">在模型外面多画一个框</h4>
<p>人、模型、环境和停止出口都还在。新增的绿色上下文管理器包住模型调用：每轮先把要用的材料组织成输入，再交模型决定下一步。图中没有规定每一次都得发出所有历史。</p>
</div>
</div>

<p class="text-sm text-ink-2">画面：<time class="recording">55:51</time> 先放原来的环；<time class="recording">56:01</time> 模型调用外出现绿色管理框。</p></div>
</section>

回到智能体的环。图上有个地方没画出来。我们说“调用一次大模型”，可这一次的输入是怎么拼出来的？得有一层东西负责整理。接下来讲的是为模型构造上下文的设计模式。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 剪刀为什么从提示词移到了材料堆？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Prompt engineering vs. context engineering。剪刀为什么从提示词移到了材料堆？" /></figure>
<span lang="en">Prompt engineering vs. context engineering</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">56:11</time></div></header>
<div>
<h4 id="p57-title">剪刀为什么从提示词移到了材料堆？</h4>
<p>左边单轮请求主要靠系统提示和用户消息。右边候选材料还包括文档、工具定义、记忆文件、详细指令、领域知识和历史。先挑选一部分装入窗口；模型可以答人，也可以调工具；工具结果又进入后续轮次可选的材料。</p>
</div>
</div>
</div>
</section>

第二讲展示过这张图。大家熟悉提示工程：把话写得很到位，好让模型按希望的方式作答。大约 2022、2023 年时，这件事大热。现在面对的候选上下文一下子多了，文档、工具、说明、领域知识，哪样都能给。得从里面裁出能装进窗口的一份，智能体才好拿它来工作。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 能装进去，为什么还找不到？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：Needle in a Haystack · Claude 2.1 200K。能装进去，为什么还找不到？" /></figure>
<span lang="en">Needle in a Haystack · Claude 2.1 200K</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">56:56</time></div></header>
<div>
<h4 id="p58-title">能装进去，为什么还找不到？</h4>
<p>热图横轴从短到长，约 1K 到 200K token；纵轴从文档开头到末尾，表示被埋入的事实在哪里。35 种长度配 35 处深度，深度按 S 形分布取点。绿色接近检索成功，红色接近失败，黄为中间值。</p>
</div>
</div>
<p>考查对象是 Claude 2.1，答案由 GPT‑4 评判。右侧长上下文中间位置红块变得密集，靠两端仍有绿色。图测的是从文档里取回一条事实，不是所有长文推理，也没给所有模型一条通用的失效线。</p></div>
</section>

为什么要裁？再看杨老师用过的这张图。把一条事实放在文档某个地方。到了够长的上下文，恰好又在中间地带，连这条事实都很难利用，更别说接着推理。模型一直在进步，可我们今天就得用今天的模型建系统。即便是最好的模型，也值得替它把上下文组织好。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 两条原则会打架吗？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：Focus the context · Preserve continuity。两条原则会打架吗？" /></figure>
<span lang="en">Focus the context · Preserve continuity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">57:34</time></div></header>
<div>
<h4 id="p59-title">两条原则会打架吗？</h4>
<p>左栏要聚焦：只带当前任务用得上的东西，别把整个历史当必需品。右栏要连续：目标、要求、限制、进展得接得上。系统层还有另一种连续性，即尽量保留可以复用的键值缓存。缩短输入与改动已有前缀有时方向相反。</p>
</div>
</div>
</div>
</section>

先是聚焦。短一点、紧凑一点，只留手上这件事需要的内容。整个对话历史、每一次工具观察，不一定全要留。无关信息越积越多，反而拖累表现。

还要保持连续性。什么都不动，所有试过的办法当然都还在。可一旦要动剪刀，千万别把设计要求、目标、约束和进展剪掉。要不然智能体接下来干的事，可能完全出乎你的预料。

这还有工程上的含义。记得第二讲的 KV 缓存吗？改动上下文前面的内容，原来算好的那段缓存可能不能再用，推理就慢下来。今天不再展开底层实现。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 把“删一点”拆成具体操作"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：Context Management Patterns。把“删一点”拆成具体操作" /></figure>
<span lang="en">Context Management Patterns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">58:50</time></div></header>
<div>
<h4 id="p60-title">把“删一点”拆成具体操作</h4>
<p>这张过渡页之后，依次看如何保存事件、把知识放到窗口外、把过去写短、只隐藏旧观察，以及把不同工作放进不同上下文。它们动的不是同一层数据。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 五个操作，先分清改的是哪一份"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：Context Patterns Overview。五个操作，先分清改的是哪一份" /></figure>
<span lang="en">Context Patterns Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">58:54</time></div></header>
<div>
<h4 id="p61-title">五个操作，先分清改的是哪一份</h4>
<p>持久事件日志是重建输入的底本；记忆外存给知识另找位置；压缩把一段经历写成短描述；观察遮蔽只截短或藏起旧工具输出；隔离让不同任务不必共用全部材料。用日志的系统仍然需要决定要给模型看什么。</p>
</div>
</div>
</div>
</section>

我们分别看持久事件日志、把记忆卸到外面、压缩、遮蔽观察、隔离上下文。先从日志开始。

<h3 id="event-log" tabindex="-1"><time class="recording">59:09</time>–1:01:47　从日志里删掉一条，和这轮不展示它有何不同？</h3>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 让网页显示 1 到 10，日志里多了什么？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：Persistent event log · OpenHands。让网页显示 1 到 10，日志里多了什么？" /></figure>
<span lang="en">Persistent event log · OpenHands</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">59:08</time></div></header>
<div>
<h4 id="p62-title">让网页显示 1 到 10，日志里多了什么？</h4>
<p>左上是用户入口；中栏是事件流，黄色为消息、蓝色为动作、橙色为观察。用户要求在 5000 端口显示 1 至 10。沿编号看，智能体建文件、写程序、启动服务、用浏览器查看；每次都有相应返回，末项给出页面看到的数字。</p>
</div>
</div>
<p>右侧运行环境真正执行动作，图中有 Docker 沙箱和交互式 Python、Bash、浏览器。执行结果沿下方箭头回流；左侧智能体从事件历史作出下一次行动。这里是课件上的示例轨迹，不能把图中的网页当作本节现场部署。</p></div>
</section>

好几种智能体都这么做。我用 OpenHands 举例。这是 Graham Neubig 他们在卡内基梅隆那边的项目，现在也有创业公司在做。看他们怎样用事件流管理上下文。

先有用户消息：请列出 1 到 10，在 5000 端口做个网页把它们显示出来。智能体去运行代码。这个过程每一步都记进同一条流。用户的输入，智能体的回应，采取的动作，再到工具响应、环境观察，都写进去。最后你拿到的是一串带标记的对象，有谁发的、内容是什么，以及该怎样呈现给智能体的信息。

又需要模型行动了，怎么办？每次都从事件流重新构造。这就给了我们一个能动手的地方：把事件变成上下文的那一步。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 为什么日志完整，发给模型的消息却可以很短？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：OpenHands · Event list to LLM input。为什么日志完整，发给模型的消息却可以很短？" /></figure>
<span lang="en">OpenHands · Event list to LLM input</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:00:35</time></div></header>
<div>
<h4 id="p63-title">为什么日志完整，发给模型的消息却可以很短？</h4>
<p>从事件列表筛出可转成模型消息的事件，按 <code>llm_response_id</code> 把同一次响应的动作归组，转成消息，再拼成本轮输入。日志可以只追加；每次调用都从它重建视图。旁路观察者还能订阅事件，做监控或触发后续处理。</p>
</div>
</div>
</div>
</section>

总清单进来，筛出可以转给语言模型的，动作分组，转成消息，再当输入。好处是即使必须改变输入，原来发生的事也照样全部保存。等会儿要讲压缩。哪怕决定砍掉轨迹中的一部分，从输入里去掉几项，砍的也是**这次怎么展示**，不是底下的事件日志。下次仍可以从那里重建。

还有一个方便之处。既然一直在往这里追加，就能挂上外部观察程序来监测状态。例如收到模型的一条响应，另一个处理程序就可以据此派发工具调用。这些都能建在日志之上。

<h3 id="offload" tabindex="-1"><time class="recording">1:01:47</time>–1:03:20　以后可能有用的事，现在该怎么放下？</h3>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 蛋糕没必要留在每一轮，什么值得写下来？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：Memory offloading · MemGPT。蛋糕没必要留在每一轮，什么值得写下来？" /></figure>
<span lang="en">Memory offloading · MemGPT</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:02:00</time></div></header>
<div>
<h4 id="p64-title">蛋糕没必要留在每一轮，什么值得写下来？</h4>
<p>左边 2 月 7 日，用户说男友 James 烤了生日蛋糕。图中把生日和男友名字写进工作记忆。右边又聊到生日，用户说去了 Six Flags，系统用这个词查旧谈话，找回两人也在那里相识的线索，才接着问是不是和 James 去的。</p>
</div>
</div>
<p>图中左边是追加，右边是按词召回，操作不同；两个画面都只写 2 月 7 日，不能仅凭图确定相隔几年。保存了可找回的内容，才有条件把原对话移出眼前的窗口。</p></div>
</section>

周三有一整讲讲记忆，这里只看一页。能把事情写进记忆或存到文件，就不必怕从当前上下文删掉以后无处可找。

MemGPT 的例子里，聊着聊着用户提到男友 James 给自己烤了生日蛋糕。智能体可以记下生日是谈话那天，2 月 7 日，男友叫 James。后来再到 2 月 7 日，聊起生日怎样过，又可以追问：去 Six Flags 是和 James 一起吗？

让智能体用工具去搜、去取需要的记忆，不用让它每一刻都在窗口里背着关于用户的一切。可以用 RAG，也可以用别的工具调用来实现。今天只记住这条设计思路。

<h3 id="compact" tabindex="-1"><time class="recording">1:03:20</time>–1:04:39　压缩一次要等多久，能不能不叫模型？</h3>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 一份摘要顶掉哪几轮？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Compaction · LLM summary。一份摘要顶掉哪几轮？" /></figure>
<span lang="en">Compaction · LLM summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:03:24</time></div></header>
<div>
<h4 id="p65-title">一份摘要顶掉哪几轮？</h4>
<p>两个竖栈上方都保留系统提示和用户要求。左边 T1、T2、T3 各有推理、动作、观察。右边把前两轮的三类记录一起换成一份粉色摘要，最近的 T3 原样保留。摘要可以是一次模型调用，也可以让整理者自己调工具核找材料。</p>
</div>
</div>
</div>
</section>

先有系统提示，用户说完需求，后面是我们刚学的 ReAct 那种推理、动作、观察，循环几次，终于太长了。最简单的实现是把触发线设在真正的窗口容量以下。还没塞满，就交给模型写一份短摘要。拿它替掉前面的长记录。

还能更讲究。把负责压缩的部分本身也做成智能体，给它工具，让它去搜，尽量找回该留的东西。不过大家用过就知道，压缩的时候往往得坐着等。提前截住，请模型写一遍，比较省事；让它做更多调查，也许更好，却要付出时间。这里得做设计选择。

<h3 id="mask" tabindex="-1"><time class="recording">1:04:39</time>–1:07:30　把最占地方的工具输出藏起来会怎样？</h3>

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 大头不在模型写的那几句话"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：Observation masking · Token type distribution。大头不在模型写的那几句话" /></figure>
<span lang="en">Observation masking · Token type distribution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:04:44</time></div></header>
<div>
<h4 id="p66-title">大头不在模型写的那几句话</h4>
<p>这张饼图把原始轨迹里的 token 分成推理 9.6%、动作 6.5%、观察 83.9%。前两项合计仅 16.1%。这里数的是文本量，不是调用次数、延迟或费用份额。原研究用 SWE-agent 在 SWE-bench Lite-50 上做这项先导分析，不能当成所有任务的固定配比。</p>
</div>
</div>
</div>
</section>

有篇文章我记得叫《复杂性陷阱》。作者想问，压缩是不是把事情做得过于复杂了？平常让智能体写代码、做数学题，看看预算到底花在哪儿，尤其是写代码的时候。模型自己写的推理和动作只占一点点。它写个程序搜网页，一下把整篇文档塞进来；或者把运行结果写到文件，再把整个结果读回来。膨胀的是观察。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 只遮旧结果，和重写早期经历有什么不同？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：Observation masking · Three histories。只遮旧结果，和重写早期经历有什么不同？" /></figure>
<span lang="en">Observation masking · Three histories</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:05:38</time></div></header>
<div>
<h4 id="p67-title">只遮旧结果，和重写早期经历有什么不同？</h4>
<p>左栈是完整三轮。中栈只把 T1、T2 的观察换成短小的遮蔽标记，原动作和推理还在；右栈将这两轮整体换成摘要。三种输入都留最近的 T3。旧观察尤其长的编程任务中，中间方案不用额外请模型概括。</p>
</div>
</div>
</div>
</section>

既然已经根据某次观察做过事了，能不能只替它留几行，甚至完全不再展示那一大段输出？这就很适合配合事件日志。原观察仍在日志里。写一个转换器，比如再过十轮，就不把更早的观察发给模型。

麻烦又回到 KV 缓存。每轮都动前面的输入，会让已算好的部分失效。也许选每十轮或每五轮才统一切一次，更新上下文，再做一次预填充。这里有系统开销的权衡。遮蔽比写摘要简单，可一直跑下去，遮了观察也可能撞上窗口上限。那就叠加两种办法。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 省下的钱有没有换来更多失败？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：Observation masking · Solve rate and cost。省下的钱有没有换来更多失败？" /></figure>
<span lang="en">Observation masking · Solve rate and cost</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:06:45</time></div></header>
<div>
<h4 id="p68-title">省下的钱有没有换来更多失败？</h4>
<p>横轴是每条轨迹平均成本（美元），越左越省；纵轴是解决率，越高越好。黑圆是原始智能体，紫三角遮蔽观察，粉方块用模型摘要。三幅小图是三种独立的模型配置，不要把点连成随时间上升的线。</p>
</div>
</div>
<p>按原论文图 2、表 1 补出数值，均为 SWE-agent 跑 SWE-bench Verified。格内读作“美元 / 解决率”。</p><table>
<thead><tr><th scope="col">配置</th><th scope="col">原始</th><th scope="col">遮蔽</th><th scope="col">摘要</th></tr></thead>
<tbody>
<tr><td>Gemini 2.5 Flash</td><td>0.41 / 32.8%</td><td>0.18 / 35.6%</td><td>0.24 / 36.0%</td></tr>
<tr><td>同款开启思考</td><td>0.56 / 40.4%</td><td>0.24 / 36.4%</td><td>0.25 / 31.4%</td></tr>
<tr><td>Qwen3-Coder 480B</td><td>1.29 / 53.4%</td><td>0.61 / 54.8%</td><td>0.64 / 53.8%</td></tr>
</tbody>
</table><p>第一幅里摘要略高，第二幅两种缩减都低于原始，第三幅遮蔽略高。第三幅遮蔽比摘要每题省 0.03 美元，500 题约省 15 美元。图中点是估计值，不能把小差距说成稳定胜出。</p></div>
</section>

看这些实验。横着是运行的成本，竖着是解决率。比较模型摘要和遮蔽观察，多数时候效果相近，有时遮蔽稍好，我不会说差得特别大。重点是它做起来简单。压缩时还得等模型写摘要，遮蔽完全可以让程序完成。选择时要把这点也算进去。

<h3 id="isolate" tabindex="-1"><time class="recording">1:07:30</time>–1:09:41　搜索时读了一百页，主线也要再读一遍吗？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 两边同时做，并不要求共用一扇窗口"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：Context isolation · Subagents。两边同时做，并不要求共用一扇窗口" /></figure>
<span lang="en">Context isolation · Subagents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:07:35</time></div></header>
<div>
<h4 id="p69-title">两边同时做，并不要求共用一扇窗口</h4>
<p>计划分给两个智能体，虚线框内各有模型和独立的上下文。一个可以在自己的窗口里读很长的资料，而主线只接收一份短报告。并行解决等待，隔离解决哪些内容在哪一边可见；两者可以分别选择。</p>
</div>
</div>
</div>
</section>

还有一种做法是隔离。某项工作特别需要搜索、读文档、在许多材料间推理，很容易把上下文撑爆。就让主智能体派一个子智能体过去。需要多少材料，先填进那边自己的窗口。最后只向负责组织工作的主智能体报告一个简短的结果。其他子智能体也分别有自己的窗口。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 需要处理 PDF 时，才看完整操作手册"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：Progressive disclosure · Skills。需要处理 PDF 时，才看完整操作手册" /></figure>
<span lang="en">Progressive disclosure · Skills</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:08:22</time></div></header>
<div>
<h4 id="p70-title">需要处理 PDF 时，才看完整操作手册</h4>
<p>课件把一份 PDF 技能分成上面的名称与说明、下面的 Markdown 步骤和示例。先让模型知道有这个技能，遇到提取文字、处理表格、合并或填表等需求时再展开。加载说明与实际读取文件是分开的。</p>
</div>
</div>
</div>
</section>

隔离的另一种实现是渐进披露。用过技能文件的同学可能知道，可以写一份“怎样转换 PDF、怎样处理 PDF”的说明，把必要知识和一些代码都放进去。等模型真遇到一个 PDF，去调用这份技能文件，这时那些处理细节才进上下文。

我们可以备着很多技能，没必要一开始就全塞进去。让模型发现自己需要的时候，再去请求相应信息。这也回应了前面担心工具太多的问题。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 外存和压缩，谁先谁后？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：Context management · Combining strategies。外存和压缩，谁先谁后？" /></figure>
<span lang="en">Context management · Combining strategies</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:09:23</time></div></header>
<div>
<h4 id="p71-title">外存和压缩，谁先谁后？</h4>
<p>知识先写到记忆里，再把对话压短，往后仍有找回细节的机会。事件完整记录后，呈现时还可以截断大段观察。这两个例子分别组合了保存与整理、记录与展示，并不要求只选一种策略。</p>
</div>
</div>
</div>
</section>

最后提醒一下，这些办法不冲突。可以先把知识卸到记忆再压缩，也可以从事件日志组装输入时就截掉一些观察。真实系统往往把好几种手法接在一起。

<h3 id="qa-skills" tabindex="-1"><time class="recording">1:09:41</time>–1:11:12　问答：技能和工具差在哪？每次都要把技能读一遍吗？</h3>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 从五种做法转到四类用途"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：Recap · Context。从五种做法转到四类用途" /></figure>
<span lang="en">Recap · Context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:09:42</time></div></header>
<div>
<h4 id="p72-title">从五种做法转到四类用途</h4>
<p>这是一页小结过场，没有再列新算法。抱着“要不要把全部说明发给模型”这个问题，接下来的技能问答能把隔离和选择连在一起。</p>
</div>
</div>

<p class="text-sm text-ink-2">这一页只在讲台投影看到左侧 Recap。</p></div>
</section>

**同学：** 技能跟工具有什么区别？

**Ryan：** 工具是在环境里采取行动的。调用一项技能，这里指的是把一套说明加入智能体的工作记忆，也就是当前上下文，告诉它这类事该怎么办。要真把事办了，它还得去调工具。

**同学（部分话语不清）：** 那是不是每次都要处理这些内容？智能体怎么知道能找到哪些技能？

**Ryan：** 上下文里会有个地方，列着去哪里找这些文件，或者列可用的技能。需要的时候再把那一份加进来。所以如果你说的是名字，是的，差不多就是把名字列进去。文件的全部内容不在里面。对，这个清单可以放在系统提示里，压缩以后依然在。

<h3 id="taxonomy" tabindex="-1"><time class="recording">1:11:12</time>–1:12:07　五种做法怎么装进四个动词？</h3>

只剩五分钟，我想留一点时间给 Pi。先看这张 LangChain 文章里的分类表，其实就是刚才讲的事。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 跟着小方块看信息进出窗口"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：Write · Select · Compress · Isolate。跟着小方块看信息进出窗口" /></figure>
<span lang="en">Write · Select · Compress · Isolate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:11:17</time></div></header>
<div>
<h4 id="p73-title">跟着小方块看信息进出窗口</h4>
<p>灰块代表模型上下文。写出：存入跨会话记忆、当轮草稿或状态。选入：取回工具、草稿、长期记忆、相关知识。压短：用摘要留下要点，或剪掉无关片段。隔离：将信息分到状态字段、执行环境或其他智能体，各管一部分。</p>
</div>
</div>
</div>
</section>

写出去，选进来，压短，隔开。遮蔽观察和写摘要都算压缩。逐步披露、把任务派给子智能体，是我们刚才说的隔离。写和选则跟记忆和检索密切相关。

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 同一张四栏图，红框新标了哪几处？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：Context taxonomy · Memory and multi-agent。同一张四栏图，红框新标了哪几处？" /></figure>
<span lang="en">Context taxonomy · Memory and multi-agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:11:44</time></div></header>
<div>
<h4 id="p74-title">同一张四栏图，红框新标了哪几处？</h4>
<p>前两个框是写长期记忆和检索长期记忆，标给周三的记忆课。最右边是拆分给多个智能体，标给下周一。箭头指向后面的课程，不是说必须先执行两个记忆操作才能派任务。</p>
</div>
</div>

<p class="text-sm text-ink-2">画面：<time class="recording">1:11:17</time> 前页先给四栏；<time class="recording">1:11:44</time> 再圈出下两讲的内容。</p></div>
</section>

周三讲记忆，下周一讲多智能体。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 绿色框要对两件事负责"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：Recap · Context manager。绿色框要对两件事负责" /></figure>
<span lang="en">Recap · Context manager</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:11:50</time></div></header>
<div>
<h4 id="p75-title">绿色框要对两件事负责</h4>
<p>把事件、记忆、压缩、遮蔽和隔离组合起来以后，仍得回到每次具体调用问：看见的是眼下最相关的内容吗？任务从哪里接着做、有哪些不能违反的要求，还清楚吗？</p>
</div>
</div>
</div>
</section>

真实系统靠组合这些做法来管理信息。无论最后挑了哪几种，设计时始终记着两个要求：让上下文聚焦，别让任务中断。

## 把模式放回一个真实的运行框架

<h3 id="pi" tabindex="-1"><time class="recording">1:12:07</time>–1:15:17　一个只有四个默认工具的框架为什么能做这么多事？</h3>

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 把同一套问题拿去问 Pi"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：Case study · Pi。把同一套问题拿去问 Pi" /></figure>
<span lang="en">Case study · Pi</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">1:12:08</time></div></header>
<div>
<h4 id="p76-title">把同一套问题拿去问 Pi</h4>
<p>底部进度进入最后一段。前面的分类要在一个具体框架里经受检验：模型能用什么、调用怎样返回、历史怎么保留、哪些责任还在使用者手里。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 极简指的是哪一层？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：Pi · Minimalist agent harness。极简指的是哪一层？" /></figure>
<span lang="en">Pi · Minimalist agent harness</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">1:12:11</time></div></header>
<div>
<h4 id="p77-title">极简指的是哪一层？</h4>
<p>页中央是 Pi 标志。这里分析的是驱动模型调用、工具和会话的运行程序，即 harness。极简形容这层程序的默认选择，不指底层模型小，也不衡量任务难度。</p>
</div>
</div>
</div>
</section>

最后几分钟看看 Pi。它的设计想法可以这么说：应该把 Pi 改成适合你工作流的样子，不要反过来改自己的工作流去适应 Pi。

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 框架适应工作，而不是工作迁就框架"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：Pi · Design philosophy。框架适应工作，而不是工作迁就框架" /></figure>
<span lang="en">Pi · Design philosophy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">1:12:13</time></div></header>
<div>
<h4 id="p78-title">框架适应工作，而不是工作迁就框架</h4>
<p>按本讲所示的基础版，不内置子智能体、逐次授权检查、计划模式、智能体待办清单、后台 Bash。需要这些功能的人可以按工作方式扩展。五项是课堂所讨论版本的设计取舍，不是对所有扩展或后续版本的断言。</p>
</div>
</div>
</div>
</section>

底子做得很简单，大家在上面建了大量扩展。基本版没有子智能体，没有权限检查，没有计划模式，也没给智能体配待办清单。Bash 任务不在后台替你跑，得在当前工作会话里执行。

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 内置八项，默认启用四项"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：Pi · Tools。内置八项，默认启用四项" /></figure>
<span lang="en">Pi · Tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">1:12:41</time></div></header>
<div>
<h4 id="p79-title">内置八项，默认启用四项</h4>
<p>默认有 read（文本及支持的图像）、bash（命令）、edit（精确替换）、write（创建或覆盖）。课件表里还列 PowerShell、grep、find、ls，用于 Windows 命令、查内容、找路径、列目录。工具说明少，不代表能做的事情少。</p>
</div>
</div>
</div>
</section>

看内置工具那张表。有读写、Bash、PowerShell、编辑、搜索、找文件、列目录。实际默认开的只有四个：读、Bash、编辑、写。这就不会让工具说明占掉太多地方。为什么这么少还够用？终端里可以运行程序，很多专用工具能做的事，透过 Bash 也能办到。

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 会话树的叉路表示什么？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：Pi · Agent loop。会话树的叉路表示什么？" /></figure>
<span lang="en">Pi · Agent loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">1:13:13</time></div></header>
<div>
<h4 id="p80-title">会话树的叉路表示什么？</h4>
<p>主干上先后出现分叉，表示可回到先前的会话节点，从那里继续另一段对话。每条路径仍可按 ReAct 思路推理并发出 JSON 工具调用。这不是一张并发任务图，切回旧对话也不意味着外部环境同步回滚。</p>
</div>
</div>
</div>
</section>

它的外层是 ReAct，先判断，再用 JSON 形式发出工具调用。

> **1:13:21 回翻。** [工具表](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p79)再次出现。1:13:21.5 已看到工具表，1:13:24.5 回到[会话树](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p80)。这次回看 Bash，是为了比较“外层怎么调用”和“里面能表达什么”。

假设模型选择的是 Bash，参数里却是一整段脚本。那这一步不就又有点像 CodeAct 了吗？几种做法可以这样拼起来。

上下文又是一棵树。跟事件日志很像，发生的事不断加到树上。还可以回到以前谈过的一个节点，从那里分出去，继续另一条对话。

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 切点之前写短，切点本身留在哪边？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：Pi · Context management。切点之前写短，切点本身留在哪边？" /></figure>
<span lang="en">Pi · Context management</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">1:13:55</time></div></header>
<div>
<h4 id="p81-title">切点之前写短，切点本身留在哪边？</h4>
<p>事件日志转换成模型输入，技能按需展开，过长的历史进行压缩。图中最左是系统提示，随后是压缩生成的摘要，右边是用户、助手、工具消息。<code>firstKeptEntryId</code> 指向第一条原样保留的记录；这条和后面的都不是摘要的一部分。</p>
</div>
</div>
</div>
</section>

所以 Pi 有日志，也要把日志变成模型的输入。技能文件实现了渐进披露。压缩则用相当标准的办法：设一个切点，指明第一条保留记录的 ID。它以前的内容交模型概括，切点起的都照原样留下。往后再调模型，依次给系统提示、摘要、没压掉的那些对话轮次。

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 不弹确认框，是谁在承担风险？"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：Pi · Safety。不弹确认框，是谁在承担风险？" /></figure>
<span lang="en">Pi · Safety</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">1:14:36</time></div></header>
<div>
<h4 id="p82-title">不弹确认框，是谁在承担风险？</h4>
<p>按课堂这一版，Pi 继承启动进程已有的权限，不会对每个有风险的动作主动弹窗询问。警示图提醒按自动执行来评估风险。<strong>编者提示：</strong>只授予任务需要的权限，隔离工作环境，对不可逆操作另设明确的确认关口。</p>
</div>
</div>
</div>
</section>

再说安全。有的运行框架遇到危险动作会来问你，也有的区分自动和手动模式。这里没有这样的提示。你在什么权限下启动进程，它就带着那些权限在跑。把它当成一直开着自动模式来理解。

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 从默认项读出设计，也读出缺口"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：Recap · Pi。从默认项读出设计，也读出缺口" /></figure>
<span lang="en">Recap · Pi</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">1:14:57</time></div></header>
<div>
<h4 id="p83-title">从默认项读出设计，也读出缺口</h4>
<p>四个默认工具、ReAct 式循环、可分支记录、按需载入技能、压缩旧历史，共同构成小内核。社区在其上扩展。默认没有逐次安全确认，与能不能完成任务是不同问题。</p>
</div>
</div>
</div>
</section>

总结一下：Pi 有意做得很小，扩展交给社区。四个默认工具，ReAct 式行动，靠事件日志、逐步披露和压缩来组织上下文，基础版缺少内置的保护。还有时间问一个问题。

<h3 id="qa-pi" tabindex="-1"><time class="recording">1:15:17</time>–1:16:26　问答：这么简单为什么还好用？省下的模型钱能不能靠框架补回来？</h3>

**同学：** 它为什么这么好用？做到这么简单，连保护都没有，听起来很危险。

**Ryan：** 我觉得能出乎意料地好用，有个原因是底下的模型已经很强。围着它做很多花哨的东西，慢慢变得没那么必要了。先把简单的东西搭好，只给自己确实需要的部分做扩展，本身就是一种不错的模式。

不过安全问题确实有风险，还要看用在哪里。缺少保护也许恰好是 Pi 做得不好的一个方面。

**同学追问：** 那如果我想省钱，不愿意付 ChatGPT 或 Anthropic 的费用，能不能挑一个能力弱一些的模型，比如找个开源模型，配一个更完善的框架，而不是用 Pi？

**Ryan：** 对，是可以试。最好的模型可能只需要非常简单的框架，弱些的可能更需要框架帮忙。这个取舍正好可以做实验验证。

<h3 id="closing" tabindex="-1"><time class="recording">1:16:26</time>–1:16:46　最后把哪几个选择放在一起看？</h3>

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 回到全讲的五段进度"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：Summary。回到全讲的五段进度" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:16:27</time> <span>投影局部 · 标题未核</span></div></header>
<div>
<h4 id="p84-title">回到全讲的五段进度</h4>
<p>这张过场页由五段进度线衬着 Summary 标题，转向全讲总结；具体的完成清单在下一张。</p>
</div>
</div>

<p class="text-sm text-ink-2">1:16:27 只见投影进度线。按相邻页序暂放在这里，标题画面未核。</p></div>
</section>

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 五个勾对应五项工作"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：Summary · Five topics。五个勾对应五项工作" /></figure>
<span lang="en">Summary · Five topics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">1:16:32</time></div></header>
<div>
<h4 id="p85-title">五个勾对应五项工作</h4>
<p>辨清工作流与智能体，给工作流选组织方式，给智能体选推理和行动方式，再设计每轮的上下文，最后用 Pi 分析组合起来的结果。五项对应开头的安排。</p>
</div>
</div>
</div>
</section>

最后收一下，课后也可以接着来问。我们分了工作流和智能体，讲了工作流的设计模式、智能体两方面的设计模式，最后用 Pi 作案例。

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 周三把“记住”这件事单独拆开"><img src="../../sources/rebuild/lec06/originals/cs329z-06-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：Wednesday · Memory。周三把“记住”这件事单独拆开" /></figure>
<span lang="en">Wednesday · Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">1:16:43</time></div></header>
<div>
<h4 id="p86-title">周三把“记住”这件事单独拆开</h4>
<p>末页用 Remember 和 Memory 呼应，提醒大家下次来上记忆课。今天只讲了能从当前输入里移走什么，如何长期组织和找回是接下来的主题。</p>
</div>
</div>
</div>
</section>

今天就到这里。记得周三来上课，我们要讲记忆。

<h3 id="outro" tabindex="-1"><time class="recording">1:16:46</time>–1:16:51　片尾</h3>

结束语后画面转暗，随后是 Stanford Engineering 片尾标识。英文面板最后一项为空，没有新的可辨讲授。

## 引用、校读与许可

- Stanford CS329Z，[Fall 2026 课程表与 Deadlines](https://cs329z.stanford.edu/)，10 月 12 日，Michael Ryan 主讲；Diyi Yang、Michael Ryan、John Yang 署名的[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf)共 86 个物理页。课堂以 Stanford Online 官方 Lecture 6 的画面和英语面板为准，另用“常青藤名校课”的 BV19oWg67EKK 第 6 部分中英硬字幕抽核；该上传不是官方版本。
- **当季指定阅读。** Erik Schluntz、Barry Zhang，[Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)（2024），第 1–5 节，工作流与智能体、五类组合。The LangChain Team，[Context Engineering](https://www.langchain.com/blog/context-engineering-for-agents)（2025），Write、Select、Compress、Isolate 及 LangGraph 状态管理各节。
- **当季指定阅读。** Shunyu Yao 等，[ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/pdf/2210.03629v3)（ICLR 2023），图 1、§§2–3、表 1–2、图 3；实验精读在第 36 页后。另两篇当季补充阅读：Noah Shinn 等，[Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/pdf/2303.11366v4)（2023），图 4a、4c 与消融分析；Xingyao Wang 等，[Executable Code Actions Elicit Better LLM Agents](https://arxiv.org/pdf/2402.01030v4)（2024），图 1、表 3。
- **课件案例，编者交叉校读。** Yijia Shao 等，[Assisting in Writing Wikipedia-like Articles From Scratch with Large Language Models](https://arxiv.org/pdf/2402.14207v2)（2024），§3、§§4.3–4.4、表 2、附录 B；Jon Saad-Falcon 等，[An Architecture Search Framework for Inference-Time Techniques](https://arxiv.org/pdf/2409.15254v6)（2025 版），图 1、2、15。
- **自查与验证。** Jie Huang 等，[Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/pdf/2310.01798v2)（2024 版），表 5；Zhibin Gou 等，[CRITIC: Large Language Models Can Self-Correct with Tool-Interactive Critiquing](https://arxiv.org/pdf/2305.11738v4)（ICLR 2024），表 1、图 3。课件第 42 页页脚仍指向前篇，图与结果按后篇核对。
- **计划与上下文。** Binfeng Xu 等，[ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models](https://arxiv.org/pdf/2305.18323v1)（2023），图 1、3 和表 2；Sehoon Kim 等，[An LLM Compiler for Parallel Function Calling](https://arxiv.org/pdf/2312.04511v3)（2024 版），表 1 及表注；Tobias Lindenbauer 等，[The Complexity Trap: Simple Observation Masking Is as Efficient as LLM Summarization for Agent Context Management](https://arxiv.org/pdf/2508.21433v3)（2025），图 1–3、表 1。Pi 的默认行为按课堂第 77–83 页当时所示，不视为其他发行版的保证。
- 视频、字幕、课件和论文分别归各权利人。这里是按讲授顺序独立整理的中文译述，删除口头重复，不作逐字引文。在线原页由浏览器从斯坦福官网载入，公开版不转载原页、视频画面、字幕或论文整表。
