---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 第 3 讲 RAG + Agents · 9 月 30 日
license: 课程与英文课件归原作者。课堂按发言顺序译述，中文注解与重绘图为本站整理。在线原页由浏览器从斯坦福官网载入，未获整套公开转载许可。
status: 小节时间对应讲述，课件块的时间取原讲可辨认的整秒画面，通常为首次全屏；第 7 页仅见投影局部。第 2 页是否出现未核。原站字幕不清处不补作逐字引语。
---

# 检索增强生成与智能体 · 课堂译述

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

## 一个会演示的智能体，还缺什么？

### 00:00–02:33　从什么任务开始，怎样才算完成？

> **片头**　先是 Stanford Engineering 字标，约 00:05 淡入讲台；欢迎语的字幕从 00:00 起算，标题页稍后才出现。

欢迎来到第 3 讲。今天我们把检索增强生成（RAG）和智能体放在一起讲。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 检索增强生成与智能体"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 01：RAG + Agents。检索增强生成与智能体。" /></figure>
<span lang="en">RAG + Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:09</time></div></header>
<div>
<h4 id="p01-title">检索增强生成与智能体</h4>
<p>RAG 让模型在回答前查资料。加上智能体，就多了三个决定：查不查、查什么、什么时候停。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 候补、旁听与近期安排"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 02：Announcements。候补、旁听与近期安排。" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>画面未核</span></div></header>
<div>
<h4 id="p02-title">候补、旁听与近期安排</h4>
<p>候补和旁听安排见课程通知，算力申请看 Canvas 或邮件。答疑一半线上、一半线下。10 月 5 日发布作业一，10 月 9 日截止提交项目提案。</p>
<p class="text-ink-2"><strong>画面未核：</strong>录像片头从标题切到议程。这些日期见 PDF，不能当作老师的口头通知。</p>
</div>
</div>
</div>
</section>

开讲前先说说课程项目，这几天已经有不少同学来问了。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 本讲安排"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 03：Lecture Overview。本讲安排。" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">00:13</time></div></header>
<div>
<h4 id="p03-title">本讲安排</h4>
<p>项目和检索动机各 5 分钟，RAG 流程 10 分钟，分块与索引 15 分钟，检索与打分 20 分钟，智能体检索 10 分钟，故障分析 15 分钟。</p>
<p class="text-ink-2">这里是备课时的时间分配，实际讲授时间看小节标题。</p>
</div>
</div>
</div>
</section>

选题时，先挑一件自己真想弄明白的事。你要让智能体替你做什么？这个任务背后有什么值得研究的问题？要拿到哪些数据、接入哪些 API，准备用什么框架？最要紧的是，做出来以后，**你凭什么说它做得好？**

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 从任务中提出研究问题"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 04：Research question。从任务中提出研究问题。" /></figure>
<span lang="en">Research question</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">00:21</time></div></header>
<div>
<h4 id="p04-title">从任务中提出研究问题</h4>
<p>先说清智能体替谁做什么，再列出要验证的问题、所需数据和 API、所用框架以及评估方法。</p>
<p class="text-ink-2"><strong>编者举例：</strong>“做选课助手”是任务。“选课时间有冲突时，先查课表能减少多少无效推荐？”才是能做实验的问题。</p>
</div>
</div>
</div>
</section>

做完这个项目，你们应该能独立设计、搭建并评估一套智能体系统。研究它怎么查资料、用工具、记住事情，怎么和别的智能体协作，怎样优化整套运行框架，都可以。想从数据、评估或安全入手，也很好。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 项目怎样验收"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 05：Rigorous evaluation。项目怎样验收。" /></figure>
<span lang="en">Rigorous evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">00:55</time></div></header>
<div>
<h4 id="p05-title">项目怎样验收</h4>
<p>自己设计、搭建并评估一套智能体。只演示一次成功的运行，无法证明它对别的任务也有效。</p>
<ul>
<li><strong>定义：</strong>任务集、数据来源、成功判据。</li>
<li><strong>测量：</strong>按任务选程序评分、模型裁判、人工评分，或组合使用。</li>
<li><strong>报告：</strong>用同一批任务比较基线，列出失败案例并解释原因。</li>
</ul>
</div>
</div>
</div>
</section>

期末大家都要做演示。要是系统只在台上那一次碰巧跑通，分数不会高。任务是什么？数据从哪儿来？怎样才算做成了？这些得尽早定。你可以请大语言模型（LLM）来当裁判，列分项评分标准，请人打分，检查方案能不能执行，或者把几种办法结合起来。

最后给我们看结果时，别只给一个人的一个成功样本。换一批任务、换一些用户，结果还站得住吗？选什么基线来比？尤其是，智能体在哪些地方会失败？

### 02:33–05:59　选课、查论文、写代码，哪一种值得做？

比如，一个任务做成了，花了多少钱、等了多久、有没有安全问题？智能体到了新环境，工具、API 甚至操作界面都变了，能不能适应？碰上提示注入这类对抗性干扰能不能应付？有时明明给了它合适的工具，它为什么还是会用错？

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 研究问题与应用场景"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 06：Research topics。研究问题与应用场景。" /></figure>
<span lang="en">Research topics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">02:38</time></div></header>
<div>
<h4 id="p06-title">研究问题与应用场景</h4>
<p>左边挑<strong>研究问题</strong>，右边挑<strong>应用场景</strong>，两列不必按行配对。原页列出的方向包括成本、速度、安全、适应新工具、少样本学习、工具误用、行为解释、长尾与长任务、人机协作、规划和监督。</p>
<p>可以配的场景有管理日程、排课、读论文、推荐校园活动、在指定代码库里编程，也可直接评测现有系统。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者举例：</strong>同一个日历助手，既能测换接口后多久学会操作，也能测它会不会把错误的截止日写进日历。</p>
<p class="text-sm text-ink-2">分步出现：先看左侧的研究问题。到 <time class="recording">03:43</time>，右边又列出应用实例，可以试着把两列配起来。</p>
</div>
</section>

也可以反过来问：只有很少的数据，能不能教会它使用工具、学会别的本领？我们能不能解释它为什么这样做？平时很少碰到的情形、任务拖得很长才暴露的问题，都值得研究。把智能体组成团队，或者让它们和人共事，怎样才能配合好？这又牵涉到记忆、规划、监督，以及钻奖励规则空子的问题。后面几讲还会谈安全。

设计这门课之初，我们希望大家做出的东西能让自己在斯坦福的日子轻松一点。看看课程网站上的例子：能不能让智能体读完教学大纲，自己把截止日期填进你的日历？下学期排课交给它行不行？找论文、归纳论文，或者把散在各处的校园活动收集起来，再挑你可能感兴趣的推荐给你，也都可以。

做编程智能体也不必面面俱到，可以只服务于一个代码库、一套框架，甚至一门语言。还可以把评测本身做成项目，拿一个现成的智能体，仔细查清它在哪些地方会失败、哪些表现值得怀疑。

我想特别提醒大家，<strong>选题时先查四件事：</strong>数据拿得到吗？有能用的智能体框架吗？算力够吗？评估做得起来吗？缺了其中任何一项，项目都有可能做不下去。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 组队与资源"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 07：Project Team。组队与资源。" /></figure>
<span lang="en">Project Team</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">04:30</time></div></header>
<div>
<h4 id="p07-title">组队与资源</h4>
<p>建议每组 1–3 人，明确分工。可以找身边的同学，或在 Ed Discussion 组队。先确认数据、框架、算力与评估方案，有困难就联系课程团队。本周稍后还会提供项目示例。</p>
<p class="text-ink-2"><strong>仅见投影局部：</strong>镜头里只露出页底两条，老师口头强调的是资源和评估能否落实。</p>
</div>
</div>
</div>
</section>

先动手，每周往前推一点。别等到最后一周。先拿到数据！你究竟要做哪一类应用，数据去哪儿找？研究问题要清楚，范围要界定好，有新意就更好。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 先拿到数据"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 08：Get your data first!。先拿到数据。" /></figure>
<span lang="en">Get your data first!</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">04:50</time></div></header>
<div>
<h4 id="p08-title">先拿到数据</h4>
<p>每周推进，尽早确认数据拿得到。研究问题要清楚、有新意，用图表说清结果，遇到问题就去答疑。原页加粗的要求是：<strong>读者能从结果中学到什么？</strong></p>
</div>
</div>
</div>
</section>

我特意把一句话加粗了：**结果得让我们学到东西。** 你做项目时不妨常问自己，助教或者我读完这份报告，能多明白一件什么事？想好怎么呈现结果、怎么画图。也欢迎大家在答疑时间来找我们聊，我们很乐意帮忙。项目方面还有什么想问的吗？

那我们就从项目转到今天的主题。

## 为什么要让模型翻记录？

### 05:59–08:46　答疑排队：周三下午还是周四上午？

今天讲 RAG。先从为什么需要检索说起，再把整条流程拆开。建索引、做检索、让智能体决定要不要查，最后再回头看这套系统会在哪里出问题。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 检索的作用"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 09：Why RAG。检索的作用。" /></figure>
<span lang="en">Why RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">05:59</time></div></header>
<div>
<h4 id="p09-title">检索的作用</h4>
<p>三个选择会影响证据能否到达模型：存下什么，如何组织索引，收到问题时又去哪里找。</p>
</div>
</div>
</div>
</section>

我希望听完这堂课，你们不光能把这套流程搭起来，还能指出它可能在哪一步断掉：什么东西值得放进索引？怎么建？建完了怎么查？这些和第一次作业有关。

想个大家都关心的问题：**这周哪场答疑排队的人最少？** 直接问大语言模型，它很可能建议你周三下午去。理由也挺顺耳，说一周到了中间，来的人一般就少了。可它凭什么知道我们这门课的情况？它只是照着以往的印象猜。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 这周哪场答疑排队的人最少？"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 10：Which office hour this week is least crowded?。这周哪场答疑排队的人最少？。" /></figure>
<span lang="en">Which office hour this week is least crowded?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">06:46</time></div></header>
<div>
<h4 id="p10-title">这周哪场答疑排队的人最少？</h4>
<p>模型凭经验猜周三下午人少。检索到过去三周的排队记录后，才有了能核对的数字：</p>
<table>
<thead><tr><th scope="col">时段</th><th scope="col">平均等候人数</th></tr></thead>
<tbody>
<tr><td>周二下午 4 点</td><td>14 人</td></tr>
<tr><td>周四上午 9 点</td><td>3 人</td></tr></tbody>
</table>
</div>
</div>
<p>在这两场有记录的答疑里，周四上午更值得先试。</p>
<p class="text-ink-2"><strong>读表：</strong>3 是历史均值，不是现在前面恰好有 3 人。表里没有周三，更没有本周所有场次，不能据此保证周四是全周最空的一场。</p>
<p class="text-sm text-ink-2">先猜再看：一开始只提问。<time class="recording">06:54</time> 先给出不查记录的回答，<time class="recording">07:05</time> 才出现右侧的排队数据和另一种建议。</p>
</div>
</section>

同一个模型，这次把排队记录交给它。周二下午四点有 14 个人在等，周四早上九点呢？只有 3 个。它会建议你周四早上去，还把这两个数字摆给你看。两种答法都很流畅，区别是**后一份有证据，你可以去核对。**

这就是设计 RAG 的出发点。与其要求模型把每件事都背下来，能不能等它真要回答了，再把眼下有用的那部分信息找出来交给它？检索就是帮我们办这件事的。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 知识可更新，答案可核查"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 11：Dynamic · Interpretable。知识可更新，答案可核查。" /></figure>
<span lang="en">Dynamic · Interpretable</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">07:53</time></div></header>
<div>
<h4 id="p11-title">知识可更新，答案可核查</h4>
<p><strong>可更新：</strong>事实变了，可以直接替换文档。<strong>可核查：</strong>回答指出依据在哪里，读者就能回去逐句核对。</p>
<p>原图问消化系统如何抵御感染。检索器先找到介绍胃内防御的段落，阅读器再从中挑出胃酸和蛋白酶。</p>
<p class="text-sm text-ink-2">画面：<time class="recording">08:02</time> 才出现检索流程和上面两项好处。</p>
</div>
</div>
</div>
</section>

记住两点。第一，事实在变，跟着改的是索引，不必每次都改模型权重。第二，回答可以有出处。模型能指出信息取自哪份文档，人就有机会顺着引用去检查它说得对不对。

### 08:46–11:14　怎样从几百万篇文章中读出一个数字？

回头看早期的开放域问答，已经有两步很像今天的 RAG。检索器先到维基百科里挑出几篇可能有用的文章，阅读器才从里面读出华沙人口问题要的那个数。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 开放域问答"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 12：Open-Domain QA。开放域问答。" /></figure>
<span lang="en">Open-Domain QA</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">08:48</time></div></header>
<div>
<h4 id="p12-title">开放域问答</h4>
<p>问的是 1933 年华沙有多少居民说波兰语。DrQA 左半边在维基百科里找文章，右半边才在候选文章中读出图示答案 <strong>833,500 人</strong>。</p>
<p class="text-ink-2"><strong>读图：</strong>“华沙”只够定位文章。要从一堆人口数字里选对，还得对上年份和“说波兰语”这个口径。</p>
</div>
</div>
</div>
</section>

关键在分工。成百万篇文章，靠检索器先缩到几篇；只剩这几篇了，阅读器才有条件逐处细看。一个负责找对地方，一个负责读出答案，少了哪一头都不行。

把问题写得正式些。这个文档库可能有几百万篇文章。问题是 $Q$，最后我要一个答案 $A$。中间的 $K$ 却可以很小，比如 100、50，甚至 10。只挑前 $K$ 段交给阅读器，它就只要对着问题读这几段。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 检索器与阅读器"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 13：Retriever · Reader。检索器与阅读器。" /></figure>
<span lang="en">Retriever · Reader</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">09:47</time></div></header>
<div>
<h4 id="p13-title">检索器与阅读器</h4>
<p>设文档库为 D，含 N 篇文档；Q 是问题，A 是答案字符串。两步的输出类型不同：</p>
<ul>
<li><strong>检索：</strong>f(D, Q) → P<sub>1</sub>, …, P<sub>K</sub>。预先定 K，例如 100。这里可以用固定的词频–逆文档频率（TF-IDF）稀疏检索器。</li>
<li><strong>阅读：</strong>g(Q, {P<sub>1</sub>, …, P<sub>K</sub>}) → A。可以用 SQuAD 等阅读理解数据或远程监督数据训练阅读器，也可以直接请大语言模型零样本作答。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>编者注：</strong>K 是交给后级的候选数，不是需要返回的答案数。</p>
<p class="text-sm text-ink-2">画面：先只给输入和输出，<time class="recording">10:09</time> 加入两步映射，到 <time class="recording">10:31</time> 再列各自的实现。</p>
</div>
</section>

早年的检索器常用词频和逆文档频率（TF-IDF），这一块是固定的。当时很多神经网络方面的工作都花在阅读器上：把它当成阅读理解模型，用斯坦福问答数据集 SQuAD 或其他问答数据集来训练。换到今天，也可以不给示例，直接让 ChatGPT 这样的模型来读。

### 11:14–12:55　把阅读器换成生成器，梯度能走到哪儿？

现在看检索增强生成。沿图从左往右走一遍：把查询 $x$ 交给查询编码器，得到向量 $q(x)$。拿这个向量去查文档索引，比如做最大内积搜索（MIPS），找出排在前 $K$ 位的文档。这就是图里的非参数记忆：知识放在文档库里。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 检索与生成如何连接"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 14：Retrieval Augmented Generation。检索与生成如何连接。" /></figure>
<span lang="en">Retrieval Augmented Generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">11:19</time></div></header>
<div>
<h4 id="p14-title">检索与生成如何连接</h4>
<p>把问题 x 编成向量 q(x)，在文档向量 d(z) 的索引中做<strong>最大内积搜索</strong>（MIPS）。检索器给候选段落 z 分配权重；生成器读 x 和各自的 z，估计同一个输出 y 的概率。</p>
</div>
</div>
<figure class="diagram" id="p14-art" title="原始 RAG 的两条证据分支（据第 14、16 页重绘）"><img src="assets/slides/p14.svg" width="560" height="304" alt="同一个问题分别和甲、乙两段配对，对答案 y 的条件概率各乘检索权重，再把两个乘积相加。" /></figure>
<p>原图中，三种任务共用这条路径：问中耳是什么，输出解释；给一条关于奥巴马出生地的陈述，输出支持与否的标签；给出《神曲》这个答案，反过来生成问答游戏的线索。</p>
<p class="text-ink-2"><strong>读图：</strong>外部索引存放可替换的文段，模型参数保存学到的能力。原课件上的逆向虚线是训练时的反馈，指向查询编码器和生成器，不是生成答案时把文字写回索引。图旁还列了 REALM 和 DPR 等相关工作。</p>
</div>
</section>

接下来是有可学习参数的生成器 $p_\theta$。每份候选文档都能为回答提供一种依据。最后要把文档这一层的不同可能性合起来，得到输出，这一步叫作对文档做边缘化。

注意，原图上方还有一条往回走的虚线。训练时，生成器和查询编码器都能从这次回答中得到更新。文档索引实在太大，不会每走一步就跟着重建，所以文档这一侧是固定的。

这套框架能做的不只是问答。给一句话，让系统核查事实；或者像电视竞猜节目《Jeopardy!》那样，给出一个答案，让它反过来出题，都可以这么做。后来的不少研究也是从这个思路出发的。

## 同一批证据，怎样支持一整句话？

### 12:55–15:02　整句选一段，和每个位置重新权衡，有何不同？

知道了检索能帮上什么忙，现在再把这套流程拆细一点。检索器做什么？生成器做什么？两个部件怎么放在一起训练？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 从检索分数到答案概率"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 15：The RAG pipeline。从检索分数到答案概率。" /></figure>
<span lang="en">The RAG pipeline</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">12:53</time></div></header>
<div>
<h4 id="p15-title">从检索分数到答案概率</h4>
<p>把两个问题分开：一段资料有多切题？如果用这段资料作答，生成某个答案的概率有多大？</p>
</div>
</div>
</div>
</section>

给定一个查询 $x$，检索器先选出前 $K$ 个候选段落。生成器每次写一个词元（token）。为了写出下一项，它能看到用户的问题，也能看到刚才检索来的材料。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 按整句还是按词元加权"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 16：RAG-Sequence · RAG-Token。按整句还是按词元加权。" /></figure>
<span lang="en">RAG-Sequence · RAG-Token</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">13:08</time></div></header>
<div>
<h4 id="p16-title">按整句还是按词元加权</h4>
<p>设 x 是问题，z 是可能用到的段落，y 是待评分的答案。没有指定唯一依据时，让候选里的每段都贡献一项：</p>
</div>
</div>
<div class="overflow-x-auto">

$$
p(y|x)\approx\sum_{z\in\text{Top-}K} p(z|x)\,p(y|x,z)
$$

</div>
<p>第一项权重由检索器给出，后一项是看过该段后生成这份答案的概率。只把检索排名前 K 的段落纳入求和，所以是近似。</p>
<ul>
<li><strong>RAG-Sequence：</strong>每一项都固定同一个 z，先算完整答案的概率，再跨段求和。</li>
<li><strong>RAG-Token：</strong>每生成一个词元（token）就对各段支持这个词元的概率加权求和，再把各位置的条件概率相乘。</li>
</ul>
<p class="text-ink-2"><strong>编者注：</strong>“每个词元重选”描述的是哪一段能影响当前位置。可以在同一批候选内重新加权，不要求每写一个词元都重新查库，也不是先硬选第一名。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">14:10</time> 已能看到两种方法旁的括线。对比的是同一段证据要负责整句，还是只影响一个位置。</p>
</div>
</section>

我们真正想知道的，是给了 $x$，写出答案 $y$ 的可能性有多大。现在把问题拆成两句：**检索器有多看好段落 $z$？如果交给我的是这一段，我又有多可能写出 $y$？** 前者是 $p(z\mid x)$，后者是 $p(y\mid x,z)$。

这里有两种做法。理解 RAG-Sequence 时，先想象选定一段材料，从头到尾都根据它写这一份答案。RAG-Token 则把选择留到每一个词元上：写下一个词元时，各段材料的贡献可以重新权衡，不必让一份材料管完整个答案。

检索器和生成器有了，训练时把两者放在一起，尽量减小标准答案的负对数似然。你们应该见过这个目标。直观地说，手头有标准答案，我们希望系统生成的答案能和它对得上。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 联合训练的损失函数"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 17：Negative marginal log-likelihood。联合训练的损失函数。" /></figure>
<span lang="en">Negative marginal log-likelihood</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">14:34</time></div></header>
<div>
<h4 id="p17-title">联合训练的损失函数</h4>
<p>给训练问题 x<sub>j</sub> 配已知答案 y<sub>j</sub>。先把不同段落的贡献合起来，再算答案的负对数似然：</p>
</div>
</div>
<div class="overflow-x-auto">

$$
\mathcal L=-\sum_j\log p(y_j\mid x_j)
$$

</div>
<p>这里 j 编号的是训练样本。优化的是标准答案的概率，不是直接对“答对了没有”这个判断求导。</p>
<p>让 L 变小，既可让检索器把更多权重给有用段落，也可让生成器学会据段落生成正确答案。监督可以只告诉系统正确答案，不必逐题圈定唯一的正确段落。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">14:55</time>，横线落在联合训练要最小化的目标上。</p>
</div>
</section>

### 15:02–17:24　哪些计算能挪到提问之前？

先看经典 RAG 用的稠密段落检索器（DPR）。当时很常用 BERT，这里用两个：问题送进一个，候选段落送进另一个。这就有了查询编码器和文档编码器。两边各产出一个向量，取内积，就有了给文档排次序的分数。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 用向量内积检索段落"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 18：Retriever: DPR。用向量内积检索段落。" /></figure>
<span lang="en">Retriever: DPR</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">15:14</time></div></header>
<div>
<h4 id="p18-title">用向量内积检索段落</h4>
<p>稠密段落检索（DPR）分别用 BERT 编码段落与查询：d(z) = BERT<sub>d</sub>(z)，q(x) = BERT<sub>q</sub>(x)。</p>
</div>
</div>
<div class="overflow-x-auto">

$$
p(z\mid x)\propto\exp\!\left(d(z)^\top q(x)\right)
$$

</div>
<p>上标 ⊤ 表示转置，两向量做内积得到一个标量。</p>
<p class="text-ink-2"><strong>读式：</strong>对固定的问题，指数函数保序，归一化分母也相同。因此取前 K 名只要找内积最大的 K 段；内积本身还不是概率。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">15:43</time> 先标查询编码器，<time class="recording">15:49</time> 再标文档编码器；<time class="recording">16:10</time> 又标出左端的条件概率。先比较内积，再读权重。</p>
</div>
</section>

想一想，哪一半不必等用户开口？整批段落的向量可以离线一次算好，存进索引。等问题真的来了，只编码这个问题，再用最大内积搜索取前 $K$ 个。至于公式里的指数，是为了把分数转成可以分配给各候选段落的概率。

生成器的选择很灵活。这里拿一种早期的编码器—解码器架构来说明，换成其他序列到序列模型也可以。输入很简单，把用户的问题和检索到的段落接成一段文字，一起送进编码器。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 把问题和一段资料一起编码"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 19：Generator: BART。把问题和一段资料一起编码。" /></figure>
<span lang="en">Generator: BART</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">16:34</time></div></header>
<div>
<h4 id="p19-title">把问题和一段资料一起编码</h4>
<p>对某一条候选，把问题 x 和段落 z 拼成编码器的输入。解码器已经写出哪些词元，会影响下一个词元的概率。这样逐步得到 p(y | x, z)。</p>
<p>课件用 BART 举例；同样的分工也可由其他编码器–解码器模型承担。这里拼的是<strong>问题和一段资料</strong>，不要和把所有候选一次拼进一个提示混为一谈。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者校读：</strong>16:40 的原站英文字幕写成了 BERT。课件、双语画面与 Lewis 等论文 §2.3 对应的是 <strong>BART</strong>；上一页两路检索编码器才是 BERT。</p>
</div>
</section>

解码器照常一个词元一个词元地写答案。你并不需要为了检索再造一种特殊的生成器；对它来说，检索结果就是上下文里多出来的一段文字。这也是为什么换成今天的大模型，往提示里放这段材料就能沿用同样的办法。

### 17:24–20:23　问答分数和人的偏好，能说明同一件事吗？

来看早期的实验结果。今天再做这些题，我想分数已经高了不少。当时常用的有 Google 的 Natural Questions，还有 TriviaQA、WebQuestions 和 CuratedTREC。把两种 RAG 和基于 DPR 的问答系统等早期方法放在一起看，能看到不少提升。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 问答得分与人工偏好"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 20：RAG Performance。问答得分与人工偏好。" /></figure>
<span lang="en">RAG Performance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">17:28</time></div></header>
<div>
<h4 id="p20-title">问答得分与人工偏好</h4>
<p><strong>左表看答案是否精确匹配（EM）。</strong>闭卷的 T5 只靠模型本身；开卷的 REALM、DPR 和两种 RAG 可以查资料。按题集看开卷方法，分数越高越好：</p>
</div>
</div>
<table>
<thead><tr><th scope="col">题集</th><th scope="col">DPR</th><th scope="col">Token</th><th scope="col">Sequence</th></tr></thead>
<tbody>
<tr><td>NQ</td><td>41.5</td><td>44.1</td><td>44.5</td></tr>
<tr><td>TQA①</td><td>57.9</td><td>55.2</td><td>56.8</td></tr>
<tr><td>TQA②</td><td>—</td><td>66.1</td><td>68.0</td></tr>
<tr><td>WQ</td><td>41.1</td><td>45.5</td><td>45.2</td></tr>
<tr><td>CT</td><td>50.6</td><td>50.0</td><td>52.2</td></tr></tbody>
</table>
<p>NQ 是 Natural Questions，WQ 是 WebQuestions，CT 是 CuratedTrec。以 NQ 为例，闭卷 T5-11B 的 34.5、加 SSM 的 36.6 和 REALM 的 40.4 都低于这两种 RAG；但 WQ 上 Token 略胜 Sequence。</p>
<p class="text-ink-2"><strong>读表：</strong>TQA 是 TriviaQA。① 是开放域问答常用测试集，② 是 TQA-Wiki。原表用斜线把两者分开；例如 56.8 和 68.0 不是同一批题上的前后变化。“—”没有报告结果。</p>
<p><strong>右表看 Jeopardy 线索的人工评判，对手是 BART 而不是 BERT。</strong>按事实性，RAG 胜 42.7%，BART 胜 7.1%；按具体程度，分别是 37.4% 和 16.8%。其余还分两者都好、都差、无法形成多数意见，所以不能把“RAG 胜”读成正确率，也不能用 100% 减去它算对手胜率。</p>
<p class="text-sm text-ink-2">画面：先看左表，到 <time class="recording">18:00</time> 才出现右边的人工比较。两张表的任务和计分方式都不同。</p>
</div>
</section>

再看让人评判的那组实验。让大家读一读 RAG 和较早的模型分别生成的题目，问哪一个更好。无论看事实说得对不对，还是内容写得够不够具体，评审都更常把票投给 RAG。这正是我觉得它最有价值的地方：找回来的材料派上了用场，模型说的话有了更扎实的依据。

刚才讲的是最早那篇 RAG 工作。几年下来，做法已经变了不少。先看最朴素的一路：手里有文档，给它们建索引；收到用户问题，查出相关材料；再让模型根据材料作答。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 三种检索增强流程"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 21：Variants of RAG。三种检索增强流程。" /></figure>
<span lang="en">Variants of RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">18:43</time></div></header>
<div>
<h4 id="p21-title">三种检索增强流程</h4>
<ul>
<li><strong>基础型（Naive）：</strong>文档先建索引。提问时取回相关段落，和问题一起放进提示，交给参数固定的语言模型。</li>
<li><strong>增强型（Advanced）：</strong>检索前可决定走哪个入口、改写或扩展查询；取回后可重排、浓缩或融合结果，再交给模型。</li>
<li><strong>模块化（Modular）：</strong>把路由、搜索、读材料、记忆、示范和预测等做成能重新组合的步骤。例如 DSP 用示范引导搜索和预测，ITER-RETGEN 则让本轮阅读影响下一轮检索。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>读图：</strong>右下角的小流程是在列几种走法。环形图不要求每个问题把周围模块全部走一遍。</p>
</div>
</section>

前后两头都有改进的余地。查之前，先决定把问题送到哪一路，或者扩展一下查询，补足它没说清的背景。查之后呢？也许用了好几种检索办法，那就得考虑重新排序、提炼摘要，或者把几路结果融合起来。

再往后，模块化 RAG 干脆把搜索、路由、改写、重排、记忆、融合都拆开。你可以先查一次再读，也可以读过一轮再去查，来回几次。同一套部件可以拼出不同的流程。往下讲索引之前，有问题吗？

<h3 id="qa-api" tabindex="-1"><time class="recording">20:23</time>–23:31　问答：速度怎样？用前沿模型还需要检索吗？</h3>

**同学：** 刚才展示的结果里，RAG 比其他模型答得好。研究者第一次提出这种方法时，会不会也去量一量，拿到这个结果是更快了，还是更慢了？

> **画面 · 20:29–20:57 回翻**　提问前投影只露出议程的最后两项。问到“有多快”时，画面退回[两张效果表](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p20)，20:36 重新全屏。表里没有这次提问要比较的时间和费用。

**杨老师：** 好问题。除了效果，有没有测速度、内存占用，甚至费用？一会儿比较部件时我会讲到延迟。这确实是方法之间很重要的差别。

前面我为什么特意说，文档索引可以放到离线做？等讲到更多编码器，你们就会看到，有些计算可以提前完成，有些做法却得把当前问题的上下文和文档放在同一个矩阵里算注意力。问题还没来，后一种计算就没法先做完。选方案时这点很要紧。

**同学（字幕缺词）：** 如果通过 API 调用 ChatGPT 或者更新的前沿模型，这些功能已经内置了吗？还是得我们自己在系统里另加指令？

**杨老师：** 你是问，现在还得自己明确地做一遍 RAG 吗？检索这条原则，即便是最前沿的模型也用得上。

假设有一家专门做金融服务的公司，业务数据、内部数据库都不在公开互联网上。再好的模型也很难凭空知道这些事。你可以让模型访问指定的内部数据库。用的是哪家前沿模型，并不妨碍你这样做。

如果说的只是一般的上网查资料，据我了解，从 GPT-4 那时候起，很多模型就已经支持了。比如问某个地方今天天气怎么样，它可以去查现成的数据，再回来回答。

**杨老师：** 再听一个问题吧。

**同学：** RAG 里的检索器，现在还用 BERT 吗？有没有更好的选择？

**杨老师：** 待会儿我会具体讲有哪些编码办法。刚才用 BERT 是为了举例。这个领域变化得很快，现在再看，BERT 已经很有历史感了。再往下几页就会讲到更新的做法。

## 给每个片段留下足够的线索

### 23:31–26:23　同一个 bank，在不同句子里该有同一个向量吗？

很高兴大家提这些问题。下面再往里走一层，讲索引。要做检索，先得想好给什么东西做向量表示。每个块得自带多少上下文，才有可能被找到？

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 建库时保留哪些信息"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 22：Indexing。建库时保留哪些信息。" /></figure>
<span lang="en">Indexing</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">23:34</time></div></header>
<div>
<h4 id="p22-title">建库时保留哪些信息</h4>
<p>在用户提问之前就得切分文档。把一句话单独取出来，读者还知道它说的是谁吗？</p>
</div>
</div>
</div>
</section>

在 CS224N 里我们讲过 word2vec、GloVe。它们给每个词一个相对固定的表示。考虑一下 bank：这个词单独放着，有好几种意思。换成 BERT 这样的模型，词元的表示要看上下文。放进一句跟金融有关的话里，模型就有机会把这个含义编码进去。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 一个向量代表什么"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 23：Embeddings。一个向量代表什么。" /></figure>
<span lang="en">Embeddings</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">23:54</time></div></header>
<div>
<h4 id="p23-title">一个向量代表什么</h4>
<p>嵌入（embedding）把对象表示成数值向量。先问向量代表谁，再谈两个向量怎样比较。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">表示对象</th><th scope="col">例子</th><th scope="col">一个向量对应</th></tr></thead>
<tbody>
<tr><td>静态词</td><td>word2vec、GloVe</td><td>一种词形</td></tr>
<tr><td>语境中的词元</td><td>BERT、RoBERTa</td><td>某处出现的一个词元</td></tr>
<tr><td>段落</td><td>Sentence-BERT、DPR、E5</td><td>整块文本</td></tr>
<tr><td>多模态对象</td><td>CLIP</td><td>同一空间里的文字或图像</td></tr>
<tr><td>图上的对象</td><td>node2vec、图神经网络</td><td>节点或关系</td></tr></tbody>
</table>
<p>本页聚焦每块一个定长向量的检索器，配合内积或余弦相似度来排位。定长的是向量维度，不是原文的字数。后面 ColBERT 会保留一块中的多个向量。</p>
</div>
</section>

再把单位放大。用 Sentence-BERT，或者刚才讲的 DPR，最后拿来检索的一个向量代表的就不再是一个词、一个词元，而是一段文字。

也不必局限在文字上。拿 CLIP 来说，文字、图片都能编码，而且能放进同一个空间。沿着这个方向，还可以考虑把声音、图片和文字放到一起。

如果处理的是图呢？可以用 node2vec，也可以用图神经网络（GNN）来编码。向量要表达的可能是一个节点的信息，也可能是节点之间的关系。我列这些例子，想让大家看到，换了任务、换了材料，RAG 背后的不少想法仍然管用。

还有一件不能漏：即便每块材料都有了很好的向量，你还是得规定怎样算“像”。余弦相似度、内积，这些很简单的办法实际用起来就相当好。

### 26:23–29:24　把星期四和截止时刻切到两块会怎样？

现在回到分块。一篇很长的文档，究竟切成多大的块给检索器？最省事的是按长度切，比如每块 100 到 500 个词元。切得太小，单看这一块不知所云；切得太大，一个向量要兼顾许多话题，一平均，各自的特点又模糊了。到底多大合适，得调。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 怎样划定检索单元"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 24：Chunking。怎样划定检索单元。" /></figure>
<span lang="en">Chunking</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">26:24</time></div></header>
<div>
<h4 id="p24-title">怎样划定检索单元</h4>
<p>原课件右图把长文档先按章节拆开，再得到能单独检索的块。固定大小切分可以从每块 100–500 个词元试起。块过短，指代找不到着落；块过长，多个主题被压进同一个向量。</p>
<ul>
<li><strong>挪动边界：</strong>按句子、章节等语义单位切，或让语言模型判断自然的转折点。</li>
<li><strong>增加重叠：</strong>相邻块共享约 10%–20% 的内容，让靠近断点的句子有机会在另一块保全。</li>
<li><strong>补上来历：</strong>每块另带标题、元数据或摘要，便于脱离原文后理解。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>编者注：</strong>长度和重叠比例是试验起点。若条件与结论相隔比重叠区还远，重叠不能保证把它们放进同一块。</p>
<p class="text-sm text-ink-2">分步出现：先只讨论定长和重叠。<time class="recording">27:36</time> 增加语义边界，下一秒又列出补语境和模型切分。</p>
</div>
</section>

还有，前后两块交界的地方怎么办？可以把前一块末尾的一段也留在后一块开头。比如让相邻两块有 10% 到 20% 的词元重叠。这样切口附近的上下文，特别是跨过切口的句子，就有机会保留下来。

也可以让内容来决定边界。按句子切，或者一整个自然段算一块，这是按语义分。还可以把元数据、摘要附在块上，让每块自带一些背景。再往前走一步，干脆让大模型来找读到哪里自然告一段落，动态决定从哪儿切。

拿评分和作业截止时间试一试。示例里有一段规定，说项目的阶段性成果第 6 周要交。注意，这只是拿来演示的文字，真正的日期请去课程网站查。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 同一则评分说明的三种切法"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 25：Same Text, Three Splits。同一则评分说明的三种切法。" /></figure>
<span lang="en">Same Text, Three Splits</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">28:29</time></div></header>
<div>
<h4 id="p25-title">同一则评分说明的三种切法</h4>
<p>课件例文中，项目里程碑在第 6 周周四晚 11 点 59 分截止，不能动用宽限日；期末报告在第 10 周交。现在只取回一个块，能答完整吗？</p>
</div>
</div>
<table>
<thead><tr><th scope="col">切法</th><th scope="col">在边界附近能读到什么</th></tr></thead>
<tbody>
<tr><td>定长，图示 50 词元</td><td>第一块停在“周四”，时刻和不能延期的规定去了下一块。</td></tr>
<tr><td>定长加重叠</td><td>第二块从“第 6 周周四”附近再读一遍，日期和时刻不再分家。</td></tr>
<tr><td>按标题切</td><td>把里程碑的期限、延期规则及期末报告的周次留在同一评分小节。</td></tr></tbody>
</table>
<p class="text-ink-2"><strong>读例：</strong>这是分块示例，不是本课项目通知。不能延期明确约束里程碑；仅凭这段不能推定期末报告也适用。</p>
<p class="text-sm text-ink-2">课堂演示：<time class="recording">28:44</time> 先切成定长块，<time class="recording">28:53</time> 加入重叠。<time class="recording">29:04</time> 中栏两块重复的日期、时刻都已被划出。<time class="recording">29:05</time> 才补上按标题切的第三种办法。</p>
</div>
</section>

按固定长度切，“第 6 周周四”在这一块，几点钟却跑到下一块去了。保留重叠以后，周四晚上 11 点 59 分既在前一块末尾，又在下一块开头。检索器底下实际拿到的文字就这么变了。

换个办法，照着网站上的小标题切。那“评分”底下的阶段性截止时间、能不能用宽限日、期末报告哪周交，就还在同一整块里。分块看起来是件很底层的小事，可它直接决定了你拿什么去检索。

### 29:24–33:11　增长了 3%，究竟是哪家公司、哪一季？

现在看一种用得很广的做法，叫上下文检索（Contextual Retrieval）。假设我要查 ACME 公司 2023 年第二季度的营收增长情况。原文里恰好有一句，说这家公司的营收比上一季度增长了 3%。这不正是要找的那句话吗？可单看这一小块，“这家公司”到底是哪家？说的是哪一年、哪个季度？问题里最具体的几个条件，切完以后一个都没留下。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · “该公司”的营收比上一季度增长了 3%"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 26：The company’s revenue grew by 3% over the previous quarter.。“该公司”的营收比上一季度增长了 3%。" /></figure>
<span lang="en">The company’s revenue grew by 3% over the previous quarter.</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">29:36</time></div></header>
<div>
<h4 id="p26-title">“该公司”的营收比上一季度增长了 3%</h4>
<p>问题指定了 ACME 和 2023 年第二季度，原句却只写了“该公司”和“上一季度”。单独检索这一句，两个限定条件都对不上。</p>
<p>原页用黄色标出了新增的前缀：它来自 ACME 的 2023 年第二季度监管申报文件，上季度营收是 3.14 亿美元。现在公司名、时期和增长率可以一起被找到。</p>
</div>
</div>
<p class="text-ink-2"><strong>读图：</strong>3.14 亿是第一季度的营收金额，3% 才是第二季度的环比增幅。前缀在帮助定位，核实时仍要回到原文。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">29:55</time>，孤立的增长句被圈起来。<time class="recording">30:12</time>，公司、季度和年份下面都有了线。到 <time class="recording">30:19</time> 才亮出右边的补充文字。</p>
</div>
</section>

能不能把那些词补回来？看加在原句前面的那小段说明：这是 ACME 公司 2023 年第二季度报给美国证券交易委员会（SEC）的材料，还交代了第一季度的营收。后面接的仍然是原来那句话。公司名、时间都在这块文字里了，不管用向量索引还是关键词索引，现在都有东西可以和查询匹配。

Anthropic 的做法是让模型为每一块写一段背景，通常五十到一百个词元，放到原文的前面。接下来注意一下，我们把这份文字索引了两遍。一遍用嵌入模型，另一遍用 BM25。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 一份文本，两条检索通路"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 27：Hybrid retrieval。一份文本，两条检索通路。" /></figure>
<span lang="en">Hybrid retrieval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">30:55</time></div></header>
<div>
<h4 id="p27-title">一份文本，两条检索通路</h4>
<p>按图从左往右走。预处理时把完整文档和其中一个块同时给 Claude，请它写约 50–100 个词元的背景说明。把说明加在块前面，每个块单独做一次。</p>
<ul>
<li><strong>上路：</strong>把增补后的块编码成向量，供按意思查找。</li>
<li><strong>下路：</strong>用同一份增补文本建词项索引，供按名称、编号等字面线索查找。</li>
</ul>
<p>在线查询同时走两路，再合并候选。图中词项支路标成 TF-IDF，旁注也举了 BM25；两者都利用词项统计，打分公式并不相同。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：<time class="recording">31:11</time>，右上角出现两路检索互补的说明。下一页把这里换成写背景用的提示。</p>
</div>
</section>

为什么做两遍？向量通常能认出意思相近的说法。可你要是想把数字对得一模一样，TF-IDF、BM25 这些老办法依然非常厉害。两边各找一遍，再把结果合起来，就能同时利用两种长处。

当然，这么做有代价。每一块都得请模型补一次背景。文档一多，光这一项的费用就很可观。

那段背景究竟怎么写出来？提示本身并不复杂。先把全文给模型，再明确指出我们关心的是其中的哪一块，请它用很短的一段话说明这一块在全文里讲的是什么。模型通读全文，写出背景。原来的局部内容没丢，现在又有了整篇文章提供的线索。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 给片段补一句背景"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 28：Contextual Retrieval。给片段补一句背景。" /></figure>
<span lang="en">Contextual Retrieval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">32:32</time></div></header>
<div>
<h4 id="p28-title">给片段补一句背景</h4>
<p><code>WHOLE_DOCUMENT</code> 放整篇文档，<code>CHUNK_CONTENT</code> 标出眼前这一块。模型只需写一句话，说明这一块在全文里说的是哪件事。</p>
<p class="text-ink-2"><strong>读图：</strong>此时用户还没提问。这句背景用于搜索，不是整篇摘要，也不替原文回答问题。</p>
</div>
</div>
</div>
</section>

### 33:11–36:32　少漏了多少？不写前缀能保住上下文吗？

那补这几句到底有没有用？实验拿检索器排在前 20 位的结果来算失败率。先看多大比例的材料还是没找回来，稍后讲指标时我们再回到这个问题。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 前 20 名漏掉了多少相关证据"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 29：Retrieval Failure Rate。前 20 名漏掉了多少相关证据。" /></figure>
<span lang="en">Retrieval Failure Rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">33:12</time></div></header>
<div>
<h4 id="p29-title">前 20 名漏掉了多少相关证据</h4>
<p>横向先分普通分块与补语境分块，每组再看是否合并 BM25。纵轴是前 20 个结果的平均漏检率，越低越好。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">检索组合</th><th scope="col">普通块</th><th scope="col">补语境块</th></tr></thead>
<tbody>
<tr><td>向量检索</td><td>5.7%</td><td>3.7%</td></tr>
<tr><td>向量检索加 BM25</td><td>5.0%</td><td>2.9%</td></tr></tbody>
</table>
<p>原图两根箭头都从普通向量检索出发。只补语境下降 2.0 个百分点；两路都补语境再融合，下降 2.8 个百分点。若从普通混合检索起算，第二个差值才是 2.1 个百分点。</p>
<p class="text-ink-2"><strong>编者注：</strong>Anthropic 原实验按 <strong>1 − Recall@20</strong> 统计遗漏的相关块比例。<a href="#/c/stanford-cs329z-2026/lec/lec03?v=draft&amp;section=p45">第 45 页的 Failed@k</a> 则是 <strong>1 − Hit@k</strong>。若一题有两块相关证据，前 20 名只找回一块，前者是 50%，后者是 0。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">33:31</time> 先圈纵轴的失败率，<time class="recording">34:03</time> 又圈第二根柱子的组合标签。注意这根柱子还没补语境。</p>
</div>
</section>

先只看向量检索。补完背景，失败率从 5.7% 降到了 3.7%。如果已经把向量和 BM25 合起来了呢？再补背景，还是有用，从 5.0% 降到了 2.9%。

还可以换个方向比较。无论补不补背景，在这组实验里，把向量和 BM25 合在一起都比单靠向量好。

再看另一种保留背景的办法，叫延迟切块。回想最初的做法，长文档先切成几段，每段单独算一个嵌入，用它来检索。问题出在哪儿？算这一段的向量时，模型只读得到这一段。整篇文档的意思怎么传进来？

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 延迟切块"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 30：Late Chunking。延迟切块。" /></figure>
<span lang="en">Late Chunking</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">34:29</time></div></header>
<div>
<h4 id="p30-title">延迟切块</h4>
<p>常规做法先切开，再让各块独立通过编码器。<strong>延迟切块</strong>（Late Chunking）先让长上下文编码器读完整篇，再在每个块对应的词元范围内取向量平均值，得到每块的表示。</p>
</div>
</div>
<figure class="diagram" id="p30-art" title="同一组边界，改变编码次序（据第 26、30 页重绘）"><img src="assets/slides/p30.svg" width="544" height="354" alt="同样将原文分为甲、乙。左侧乙独立编码，右侧甲乙共享一次长上下文编码，再按各自词元范围池化。" /></figure>
<p>两个流程最后都按块检索。右侧“该公司”对应的词元在编码时有机会利用前文的 ACME。它改变的是向量，不需要逐块请求生成模型撰写前缀，也没有往块里加字。</p>
<p class="text-ink-2"><strong>编者注：</strong>“延迟”的是把词元聚合成块向量的时机。原文仍受编码器窗口限制；取出的原句也不会因此自动显示公司名。</p>
</div>
</section>

“延迟”就是先别把它们分开读。让模型对着全文给词元算表示，到了这一步以后，才按各块的范围提取向量。最后检索的单位还是块，块向量却已经带上了一些全篇的信息。

比较普通分块和延迟切块，我特别想让你们注意块大小的影响。图里两种办法拉开距离最明显的，往往是块很小的时候。为什么？本来一块就很长，它自己已经讲了不少事，全文再补给它的东西相对有限。可要是只有短短几个词元，来自整篇文档的信息就值钱多了。实际用的时候可以想想这点。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 块大小对检索结果的影响"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 31：Chunk Sizes。块大小对检索结果的影响。" /></figure>
<span lang="en">Chunk Sizes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">35:42</time></div></header>
<div>
<h4 id="p31-title">块大小对检索结果的影响</h4>
<p><strong>上表固定边界规则，换编码顺序。</strong>在 SciFact、NFCorpus、FiQA、TRECCOVID 四个数据集上比较三种嵌入模型：J2s（jina-embeddings-v2-small）、J3（jina-embeddings-v3）、Nom（nomic-embed-text-v1）。先看最右边的 AVG，再回到单格检查。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">边界规则</th><th scope="col">常规</th><th scope="col">延迟</th></tr></thead>
<tbody>
<tr><td>每块 256 个词元</td><td>52.2</td><td>54.0</td></tr>
<tr><td>每块 5 句</td><td>52.4</td><td>54.3</td></tr></tbody>
</table>
<p>平均分两行都提高，但并非每格都提高。固定 256 个词元时，SciFact 的 Nom 列从 70.7 变成 70.6；NFCorpus 的 J2s 列则从 23.5 变成 30.0。</p>
<p><strong>下图单独改变长文的块大小。</strong>横轴按 8、16、32、64、128、256、512 递增，纵轴是前 10 位的归一化折损累计增益（nDCG@10，百分制，越高越好）。每对柱子里蓝色是常规，绿色是延迟。WikiMultiHopQA 两者本就接近高分；SummScreenFD 和 QMSum 在小块端的差距明显得多，块变大后差距缩小。</p>
<p class="text-ink-2"><strong>读图：</strong>沿同一张小图对比同一块大小的两根柱子，才能看出编码顺序的影响。上表“5 句”和下图的数值横轴不是同一个设置。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">35:52</time>，表格下方增加三组柱图。到 <time class="recording">36:04</time>，中间一组上已经画出两条由分开到靠拢的趋势线。</p>
</div>
</section>

## 问题跨越一段、一篇，甚至一整个文集时

### 36:32–38:38　灰姑娘的结局能在哪一页找到？

单是索引这一步，还有什么办法可想？大家学过数据结构和算法。到目前为止，文章还是一段接一段，切完得到的是一串块。能不能借用树的层次结构？斯坦福的 RAPTOR 就是这么想的。有些问题的答案散落在文章各处，单拿一块出来，帮不上多大的忙。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 把摘要也编进索引"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 32：RAPTOR。把摘要也编进索引。" /></figure>
<span lang="en">RAPTOR</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">36:40</time></div></header>
<div>
<h4 id="p32-title">把摘要也编进索引</h4>
<p>细节问题常能指向一段原文；问整篇文章的主题，却未必有哪个段落能单独作答。RAPTOR 保留原文作叶节点，再把意思相近的块聚成组，让语言模型概括各组，给摘要也做向量。重复这一过程，就有了由细到粗的多层索引。</p>
</div>
</div>
<figure class="diagram" id="p32-art" title="RAPTOR 的一次向上聚合（据第 32 页节点号重绘）"><img src="assets/slides/p32.svg" width="540" height="316" alt="原文块 3 和 5 生成摘要 6；1、4、5 生成摘要 7；2 和 3 生成摘要 8。一个块可归入多组。" /></figure>
<p>原图放大的 8 号节点有四样东西：自身编号、指向 2 和 3 的子节点编号、这两块的摘要、摘要向量。检索既可以命中叶子，也可以命中上层概括。</p>
<p class="text-ink-2"><strong>读图：</strong>从下往上读连线。3 同时属于 6 和 8，5 同时属于 6 和 7；这里叫“树”，不表示每块只能有一个父节点。摘要会压掉细节，要核实限定条件就沿编号找回原块。</p>
</div>
</section>

从底下往上搭。先给每块算嵌入，按相近程度聚成一组一组，每组写一份摘要。把摘要再变成向量，继续聚类、继续概括，一层一层往上建。查询时不同层都可以找。追问某个细节，可能正好匹配一个叶节点；问整篇在讲什么，合适的可能是上一层概括几段内容的节点。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 《灰姑娘》的主旨与结局"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 33：Cinderella。《灰姑娘》的主旨与结局。" /></figure>
<span lang="en">Cinderella</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">37:54</time></div></header>
<div>
<h4 id="p33-title">《灰姑娘》的主旨与结局</h4>
<p>《灰姑娘》例图底层 0–15 是原文，再往上 16–22 和 23–26 是两层摘要。看颜色分问题，看标记分方法：框是 RAPTOR 的选择，向上箭头是 DPR 取出的原文块。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">问题</th><th scope="col">DPR 箭头</th><th scope="col">RAPTOR 框</th></tr></thead>
<tbody>
<tr><td>故事主旨（橙）</td><td>3、7、8、9、11</td><td>11、15；16、18、19；25</td></tr>
<tr><td>她怎么获得幸福结局（紫）</td><td>2、3、4、5、11</td><td>16、17、19；25</td></tr></tbody>
</table>
<p class="text-ink-2"><strong>读图：</strong>主旨题的 11 号既有框又有箭头，属于直接重合。结局题的框全部在上层，可能只通过摘要涵盖某段。摘要引用过一个叶节点，不代表那段的全部细节都进入了答案上下文。</p>
</div>
</section>

拿《灰姑娘》来问两句：**故事的主题是什么？她又是怎样得到幸福结局的？** 看图上那些向上的箭头，DPR 选到的全是最底层的原文。再找框起来的节点，RAPTOR 还选到了上层，尤其第二问。得先弄清“她”是谁，什么才算这个故事的幸福结局，才能把事情的经过串起来。这要在好几个层次上理解故事。

### 38:38–40:24　怎样从多篇文档汇成一个回答？

从一串块到了树，再往前走就是图。有些问题，范围可不止某一段，甚至不止某一篇文章。你得把许多文档的材料综合起来，没有哪一个块能单独回答。那先建一张知识图谱怎么样？

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 从社群摘要到全局回答"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 34：GraphRAG。从社群摘要到全局回答。" /></figure>
<span lang="en">GraphRAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">38:49</time></div></header>
<div>
<h4 id="p34-title">从社群摘要到全局回答</h4>
<p>索引阶段把文档切成文本块，抽取实体和关系，汇成知识图。再按连接结构发现社群（也叫图社区），为每个社群生成一份摘要。原页右边网络图的不同色团对应识别出来的社群，不是检索得分的高低。</p>
</div>
</div>
<figure class="diagram" id="p34-art" title="GraphRAG 的全局问答路径（据第 34 页重绘，社群为示意）"><img src="assets/slides/p34.svg" width="544" height="382" alt="离线得到社群和摘要。在线针对同一个问题从各摘要分别提取局部结论，再汇成全局回答。" /></figure>
<p>收到问题后，先让各社群按自己的摘要作答，再围绕同一问题综合局部答案。与直接返回几段相似文字相比，这条路径更适合问“整批资料反复出现什么主题”。</p>
<p class="text-ink-2"><strong>读图：</strong>社群摘要可以提前写好，针对这道题的局部回答要等问题到了才能写。若建图漏了一条关系，最后多汇总一次也不保证能恢复。</p>
</div>
</section>

建索引时先给文档分块，让大模型从里面找出实体和实体之间的关系，再把它们连成图。到了这一步，就可以在图上聚类，用各种社区发现算法，找出那些联系紧密的部分。

到查询时，这种做法不直接去搜一个个原文块。我们把问题交给各个社区，让它们各自根据自己的摘要试着回答。每一份可能只回答得了一部分，最后再把这些局部答案合成一个覆盖全局的答案。这就是这里讲的 GraphRAG。

为什么说这个思路能用得很广？能建成图的东西太多了。除了文本、图像，还有生物结构、分子、社交网络、论文引用网络、知识图谱。处理的材料差别很大，检索增强的基本思路还是可以借用的。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 在图上比较结构"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 35：GraphRAG: More Variants。在图上比较结构。" /></figure>
<span lang="en">GraphRAG: More Variants</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">39:52</time></div></header>
<div>
<h4 id="p35-title">在图上比较结构</h4>
<p>中列沿用查询处理、检索、取数据、组织证据、生成的分工。左边的文本或图像可以按共享词元、视觉特征来比；右边的图还要看实体怎样相连，甚至一组点共同构成了什么结构。</p>
</div>
</div>
<ul>
<li><strong>点和边：</strong>论文、产品、顾客等可以是节点。图中的“加州属于美国”把两个实体和一条有方向的关系连起来。</li>
<li><strong>邻近与角色：</strong>小树里 2 与 4 直接相连；2 与 3 没有直接相连，却同为带两个孩子的分支节点。按距离找近邻和按角色找同类，会得到不同结果。</li>
<li><strong>分组与形状：</strong>同类节点可能更常相连，也可能更常跨类连接。找苯环的六元环或路网里的四边环，还要匹配整体结构。</li>
</ul>
<p class="text-ink-2"><strong>读图：</strong>这里横向展示的是可处理哪些数据和关系，不是性能从左到右递增的坐标轴。</p>
</div>
</section>

<h3 id="qa-graph" tabindex="-1"><time class="recording">40:24</time>–43:09　问答：要找精确细节，还值得建图吗？</h3>

**同学：** 结构越做越复杂，检索时也不再跟每一个块逐一比较。那碰上特别具体的问题，会不会反而更难答？也许真正记着那个细节的那一层，根本就没被查到。您明白我的意思吗？

**杨老师：** 明白。先想一想，为什么要把分块做得这么复杂。最早那种切法只能看到很局部的信息，顾不到整篇文章，所以才要补上下文。有时候还得把好几块放到一起才能推出答案，这才想用树，往上走一层，看看合起来讲的是什么。

再拿图来说，可能连同一篇文档都不够。比如问公众怎么看待某个话题，也许得读十篇文章，从不同的社区里找答案。

> **画面 · 41:38 回翻**　讲台投影上的图结构示例换回了[GraphRAG 社区问答流程](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p34)。现在要看的是各个社区先答什么、最后怎样合起来。

可以按主题把材料聚起来，再让各个社区去答。越复杂的结构，往往是为越综合的问题设计的，而不是单纯为了精确匹配一条答案。

也别忘了前面有人问过的成本。不同的分块办法都要付出代价。为什么今天不少商用的、大规模的问答系统还是偏爱前面讲的那些简单办法？它们够快，而且已经能覆盖大多数常见问题。

**同学（字幕有缺失）：** 真正查询的时候，怎么决定要把哪些……考虑进去？还是所有的都要用？

**杨老师：** 你问的是，怎么决定重点看哪些社区？这取决于你怎么设计。假如我问周末有什么比赛值得看，就可以给相关程度打分，先找讨论体育、赛事的社区。也不用只看一个社区的答案，完全可以从几个社区各取一部分，合起来回答。

<h3 id="qa-errors" tabindex="-1"><time class="recording">43:09</time>–45:04　问答：小模型够不够？第一步错了能补救吗？</h3>

**同学（字幕开头缺词）：** ……给块补上下文要用大模型。这个环节有多挑模型？要是选个很便宜的，检索质量会不会掉很多？

> **43:13–44:09 · 投影局部**　画角短暂掠过[漏检率图](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p29)左侧圈画，随后只看得见 Anthropic 的页脚。[双路索引](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p27)与[定位提示](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p28)共用这个页脚，无法据此区分。

**杨老师：** 模型得有一定能力，但不必非用最先进的。比较一下检索质量，再对照模型的费用和速度，你才知道怎么选。这一步常用的是小而够用的模型，未必要调用很大的商业模型。

**同学（字幕有缺失）：** 流程里有没有哪一步会回到最初的材料去核对？中间这么多道处理，每一道都有可能出错，错误还可能一路放大。有什么办法判断……到底对不对？

**杨老师：** 你说的是错误会沿着整条流程累积、传下去。要是一上来就把材料找错了，指望最后还能给出好答案就很难。这确实是 RAG 的一个局限。

等讲到智能体式 RAG，我们会看到有人加上了反思、评判之类的环节，想办法拦住这些错误。但在实践中，错误累积仍然是个问题。

## 向量有了，怎样少算一些？

### 45:04–46:33　全库逐一比较，还是只探查一部分？

分块先讲到这里。再往上看一步，做向量搜索。现在给你一个查询向量，要从全部块里挑出最匹配的前 $K$ 个，当然可以挨个精确算一遍。可要是有 $N$ 条记录，每个向量有 $d$ 维，一次查询就要做 $O(Nd)$ 的计算。$N$ 动不动就是几百万，这样扫一遍很贵。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 精确搜索与近似搜索"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 36：Vector Search。精确搜索与近似搜索。" /></figure>
<span lang="en">Vector Search</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">45:18</time></div></header>
<div>
<h4 id="p36-title">精确搜索与近似搜索</h4>
<p>有 N 个 d 维块向量，要给一个查询找前 k 名。逐个算相似度，光打分就要 O(N·d) 的工作。近似最近邻（ANN）搜索允许漏掉一些真正的近邻来换速度。</p>
<ul>
<li><strong>IVF（倒排文件索引）：</strong>先聚类，只探查离查询近的若干簇，可能漏掉别的簇边缘的近邻。</li>
<li><strong>PQ（乘积量化）：</strong>给向量的各部分编码，用短码近似原向量，节省存储和比较开销，但距离会有误差。</li>
<li><strong>HNSW：</strong>把向量连成分层近邻图，从疏到密地走，不必访问每个点。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>编者注：</strong>“图上的近邻没找全”和“最相近的向量也不含答案”是两种问题。前者可以拿相同向量做精确搜索来对照。</p>
<p class="text-sm text-ink-2">画面与读式：<time class="recording">45:50</time>，精确查找下方出现三类近似方案。<time class="recording">46:39</time>，复杂度里的 d 已划线；用短码节约计算，并不等于原向量维数必然变小。</p>
</div>
</section>

也可以考虑近似最近邻搜索（ANN），允许少召回一点，换来速度上的大幅提升。比如倒排文件索引（IVF），先把索引里的向量聚成一簇一簇。来了查询，只探查离它近的那部分区域，就不用把所有地方都搜一遍了。

还有一条路是量化。把向量压成短得多的码，比较起来就不必带着原先那么长的表示。

### 46:33–48:36　HNSW 怎样走近目标，又怎样长出上层？

我想多花一点时间讲一个很常用的办法：分层可导航小世界图，简称 HNSW。我先说大思路，大家有兴趣我们还可以再聊细节。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 从稀疏上层走到底层"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 37：HNSW。从稀疏上层走到底层。" /></figure>
<span lang="en">HNSW</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">46:40</time></div></header>
<div>
<h4 id="p37-title">从稀疏上层走到底层</h4>
<p>分层可导航小世界图（HNSW）在第 0 层保留所有向量，往上逐层抽稀。上层的连边能跨越更大范围，原图向下的长箭头表示典型搜索半径在缩小。</p>
</div>
</div>
<figure class="diagram" id="p37-art" title="分层近邻搜索的一条路线（据第 37 页原理自拟）"><img src="assets/slides/p37.svg" width="550" height="346" alt="从第 2 层 A 去 B，在 B 下到第 1 层，移向 C，在 C 下到底层，再走到 D。每次下层仍是同一向量。" /></figure>
<p>从最高层入口出发，移向更接近查询的邻居。找不到更近的，就从当前点下到下一层。重绘图用字母标出一条示意路线：先从 A 到 B，再从 B 到 C，最后在底层从 C 到 D。</p>
<p class="text-ink-2"><strong>读图：</strong>竖线连接的是同一个向量，不是发现了一个新候选。原页用约 log N 跳概括常见表现，不是最坏情况保证。底层可以保留多个候选继续探查；只沿一条路走，可能停在局部最近点。</p>
</div>
</section>

精确地遍历一遍太难，那把这些向量分层组织起来怎么样？最底下叫第 0 层，所有向量都在这一层。往上抽样，一层比一层稀。

查的时候从最上面出发。有没有哪个邻居更接近查询？有就跳过去。第 2 层走不动了，就降到第 1 层；再走不动，降到第 0 层。每层做的还是近邻搜索。这样跳的次数是 $N$……抱歉，是大约 $\log N$。

这张图是怎么搭起来的？建议有兴趣的同学去读一读算法，里面的随机化很有意思。一次插入一个向量，随机决定这个新节点最高能到哪层。大多数节点就留在第 0 层，很少一部分能到顶上。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 插入向量时怎样选邻居"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 38：HNSW · Insertion。插入向量时怎样选邻居。" /></figure>
<span lang="en">HNSW · Insertion</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">47:58</time></div></header>
<div>
<h4 id="p38-title">插入向量时怎样选邻居</h4>
<p>这张备用页讲建图。每次插入一个向量，随机决定它能上到哪一层。多数点只在底层，能到高层的很少。随后在它出现的各层找候选邻居，按连接预算 M 选边。</p>
<p>原图绿色新点在第一个簇的边缘，附近有好几个蓝点；斜向的长边却连到第二个簇的 e<sub>2</sub>。保留方向不同的邻居，能让后来搜索的人有路离开这个小团。</p>
</div>
</div>
<p class="text-ink-2"><strong>读图：</strong>长边说明启发式选邻居的目的，不代表每个点都必须在 M 条边之外另加一条跨簇边，也不保证永远不会走进局部最优。</p>
</div>
</section>

每到一层，就得给新点挑邻居。比如这个位于簇边界的点，既连到身边的点，又通过启发式选边连到了另一个簇。这样贪心地找近邻时，就不那么容易困在一小片地方。图搭好以后，搜索还是从顶层到中间，再到底层。

## 什么样的段落该排在前面？

### 48:36–50:55　BM25 为什么让罕见的词更值钱？

到这里，我们刚讲完 RAG 里的一个部件：索引。接下来专门说检索，也来回应刚才大家问的几个问题。为什么要用 DPR？今天还非要用 BERT 吗？还有什么选择？

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 从建索引转到相关性打分"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 39：Retrieval。从建索引转到相关性打分。" /></figure>
<span lang="en">Retrieval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">48:46</time></div></header>
<div>
<h4 id="p39-title">从建索引转到相关性打分</h4>
<p>索引解决“去哪里找”，打分决定“谁排前面”。接下来依次比较 BM25、DPR 和 ColBERT。</p>
</div>
</div>
</div>
</section>

可以看查询和段落有多少词重合，代表就是 BM25；可以像 DPR 那样拿向量来查，也可以用句向量。还有其他神经网络的做法，甚至可以用大语言模型。先看 BM25。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 按词、按段或逐词元匹配"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 40：Types of Retrievers。按词、按段或逐词元匹配。" /></figure>
<span lang="en">Types of Retrievers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">49:01</time></div></header>
<div>
<h4 id="p40-title">按词、按段或逐词元匹配</h4>
<ul>
<li><strong>词项重合（Word-overlap）：</strong>BM25 看哪些查询词在段落中出现，以及这些词有多稀有。</li>
<li><strong>向量检索（Vector retrieval）：</strong>DPR 等把查询与段落各压成一个向量，比较两个向量。</li>
<li><strong>细粒度匹配：</strong>ColBERT 分开编码，却让各个查询词元在段落里各找最合适的匹配。</li>
</ul>
<p>后两类都能用神经网络。分开列，是因为表示压缩到什么程度、什么时候比较，两者不同。</p>
</div>
</div>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">49:18</time>，第二行的 DPR 和句向量都被划了线。</p>
</div>
</section>

BM25 是 20 世纪 90 年代的办法，到今天做检索研究，大家还常拿它当基线。后面你们也会看到它的分数。第一眼看这个式子好像很复杂，先把它当成 TF-IDF 的一个近亲来看。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 文长、稀有度与词频"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 41：BM25。文长、稀有度与词频。" /></figure>
<span lang="en">BM25</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">49:27</time></div></header>
<div>
<h4 id="p41-title">文长、稀有度与词频</h4>
<p>把查询 Q 拆为 q<sub>1</sub>, …, q<sub>n</sub>。对文档 D，先算一次长度项，再为每个查询词算贡献。</p>
</div>
</div>
<ul>
<li><strong>长度：</strong>B = 1 − b + b · |D| / avgdl。|D| 是词数，avgdl 是库内平均文长，b 控制长度校正。</li>
<li><strong>稀有度：</strong>IDF(q<sub>i</sub>) = ln[(N − n(q<sub>i</sub>) + 0.5) / (n(q<sub>i</sub>) + 0.5)]。N 是文档总数，n(q<sub>i</sub>) 是包含这个词的文档数。</li>
<li><strong>词频：</strong>令 f<sub>i</sub> = f(q<sub>i</sub>, D)，即该词在 D 里出现的次数。k<sub>1</sub> 控制增加次数还能带来多少变化。</li>
</ul>
<div class="overflow-x-auto">

$$
S(D,Q)=\sum_{i=1}^{n}\mathrm{IDF}(q_i)\,\frac{f_i(k_1+1)}{f_i+k_1B}
$$

</div>
<p class="text-ink-2"><strong>读式：</strong>同一个词在一篇文档里写十遍，f 可以是 10，但给 n(q<sub>i</sub>) 只加 1。课件的自然对数里没有额外的“1 +”，所以常见词的 IDF 可能为负。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">49:40</time>，打分式下面又出现 IDF 公式。<time class="recording">50:04</time> 左端总分已有划线；到 <time class="recording">51:10</time>，词频项里的 k₁ 已被圈出。</p>
</div>
</section>

把其中一个查询词 $q_i$ 拿出来。一个数是它在眼前这篇文档 $D$ 里出现的次数，算这一项时还要考虑文档有多长。另一个数是整个文档库里有多少篇含这个词，用来算逆文档频率 IDF。两个数都和次数有关，问的却不是同一件事。

具体的参数怎么选，今天不深究，公式也有不同的版本。这个方法不需要训练，也用不着先算稠密向量。你要找的就是某个词本身时，想超过它真不容易。

### 50:55–53:17　同一个词出现十次，值十分吗？

与其把公式里的符号挨个念一遍，不如直接看曲线。先把 IDF 当成一个整体。横轴是整个库里有多大比例的文档出现过这个词，纵轴是它的 IDF 分数。请看标着 BM25 的那条线。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 逆文档频率与词频饱和"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 42：IDF · Term Frequency Saturation。逆文档频率与词频饱和。" /></figure>
<span lang="en">IDF · Term Frequency Saturation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">51:19</time></div></header>
<div>
<h4 id="p42-title">逆文档频率与词频饱和</h4>
<p>两幅图的横轴不同。左边看同一词在多大比例的文档里出现；右边看它在<strong>同一篇</strong>文档内重复多少次。</p>
</div>
</div>
<figure class="diagram" id="p42-art" title="文档频率过半和词频饱和（据第 41、42 页公式重算）"><img src="assets/slides/p42.svg" width="648" height="370" alt="左图覆盖约 2% 到 98% 的文档频率，BM25 的 IDF 在一半处穿过零，传统对数权重保持非负。右图在平均文长下比较四个 k₁ 的词频项，增幅逐渐变小。" /></figure>
<p><strong>左：</strong>库里有 10,000 篇。含词文档恰好 5,000 篇时，课件公式的对数真数是 1，权重为 0。再常见一些，它就变成负数。虚线用常规 ln(N / n) 对照，这里的 n 指含词文档数。为看清零点，重绘只取约 2%–98% 的区间。</p>
<p><strong>右：</strong>令文长等于平均值，单看词频项，不乘 IDF。k<sub>1</sub> 分别取 0.5、1.2、2、5。首次命中都得 1，之后增幅越来越小，极限是 k<sub>1</sub> + 1；k<sub>1</sub> 越小，越快接近上限。</p>
</div>
</section>

不到一半的文档里有这个词，按这里的公式，IDF 为正。超过一半，反而变成了负数。为什么要这样？我们想找的是这个查询特别有辨识度的词，到处都有的词起不到这个作用。

> **画面 · 52:08 回到公式**　51:42 的红色笔迹沿着[左图的曲线](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p42)越过零点。现在回到[总分公式](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p41)，被圈住的是词频项里的 $k_1$，不是 IDF。

再说词频。还记得刚才那个算词频的大分式吗？里面有一个参数，叫 $k_1$。

> **画面 · 52:17 回到曲线**　再看[右边的饱和曲线](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p42)。到 53:01，较低的曲线上已有手画的描线。

这个 $k_1$ 管什么呢？看词频增加，得分怎样慢慢趋于平缓，这就叫词频饱和。把最下面 $k_1=0.5$ 和最上面 $k_1=5$ 两条曲线放在一起看。在这张图里，词只出现一次时，两条线上的词频因子都等于 1。

$k_1$ 大，同一个词再出现几次，还能增加不少分数，曲线要晚些才变平。$k_1$ 小，很早就平下来了，几乎是个有或没有的判断。合起来看，IDF 决定哪些词更值得重视，饱和则是为了不让一个词靠反复出现就支配整份结果。这套办法很经典，也很快。

### 53:17–55:46　怎样教双编码器认出长得像答案的错段落？

再来看稠密段落检索。图上方那一路是离线的。每个段落先过一遍编码器，BERT、RoBERTa 或别的架构都可以。得到的段落向量存进向量索引。下方那一路在线跑：收到问题，先过查询编码器，再用查询向量和段落向量做点积，选出前 $K$ 段。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 稠密段落检索的离线与在线阶段"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 43：Dense Passage Retrieval。稠密段落检索的离线与在线阶段。" /></figure>
<span lang="en">Dense Passage Retrieval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">53:20</time></div></header>
<div>
<h4 id="p43-title">稠密段落检索的离线与在线阶段</h4>
<p>原图上半行在建库时走：段落 p 经编码器 E<sub>P</sub> 得到向量，存入索引。下半行在提问时走：查询 q 经 E<sub>Q</sub> 得到另一个向量。</p>
<p>两路在内积处会合：<strong>s(q, p) = E<sub>Q</sub>(q)<sup>T</sup> E<sub>P</sub>(p)</strong>。按相似度取前 k 个段落。省下的工作是对每个新问题反复编码整库段落，并非不用查索引。</p>
</div>
</div>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">53:45</time>，离线存下来的段落向量下方有一条线。换个问题，不必重算这些向量。</p>
</div>
</section>

注意，图里段落编码器和问题编码器用的是两个分开的 BERT。给自己出道小测验：两头哪一头更费计算？再想想，这些计算哪些是在离线时做的，哪些要等用户提问之后才做？

要是想再深挖一点，可以看 DPR 怎么学。先算问题向量与段落向量的内积，让正确的段落 $p^+$ 和负例 $p^-$ 放在一起竞争。用 softmax 归一化，取正例所得概率的负对数，这里用的就是对比损失。想法很简单：让正确的结果更靠近问题，让错误的、相关性差的结果吃点亏。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 正例和负例怎样影响训练"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 44：DPR · Training。正例和负例怎样影响训练。" /></figure>
<span lang="en">DPR · Training</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">54:14</time></div></header>
<div>
<h4 id="p44-title">正例和负例怎样影响训练</h4>
<p>对第 i 个问题，给一个正例 p<sup>+</sup> 和 n 个负例 p<sub>j</sub><sup>−</sup>。仍按上一页的内积打分。记正例分数为 s<sup>+</sup>，负例分数为 s<sub>j</sub><sup>−</sup>。</p>
</div>
</div>
<div class="overflow-x-auto">

$$
\mathcal L_i=-\ln\frac{\exp(s^+)}{\exp(s^+)+\sum_{j=1}^n \exp(s_j^-)}
$$

</div>
<p>分母包括正例自己。一个与问题很像的负例若得了高分，就会挤掉正例的概率，使损失变大。原图从下往上算分，红色虚线把训练信号分别送回问题编码器和段落编码器。</p>
<p class="text-ink-2"><strong>读式：</strong>目标是让正例相对占优。把所有内积分数一起加 1，分子分母同乘一个常数，损失不会改善。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">54:51</time>，负例在损失公式中的位置被圈出。留意它们在分母里。</p>
</div>
</section>

真正要琢磨的是，负例从哪儿来？既然训练时一次处理一批问题，别的问题配的段落就可以拿来当这个问题的负例，这叫批内负例。还可以让 BM25 找一批特别像的：问题里的词大多能对上，段落里偏偏没有答案。给模型这样难分的负例，才能逼它学会辨认词面以外的差别。

再看从损失往回走的箭头。这里训练的是 DPR 本身，问题编码器和段落编码器都接收梯度，都会更新。

<details>
<summary>编者辨析 · 前面明明固定了文档侧，为什么这里两边都更新？</summary>

第 14 页是在说 **Lewis 等人的 RAG 联合微调**。把一套已经训练过的检索器接到生成器上，用答案作监督；文档编码器和索引固定。这里是在说 **DPR 自己的对比训练**。哪段是正例、哪些是负例已经给定，查询和段落两侧都可以学。把这两种训练拆开，图里的箭头就不打架了。

</details>

## 命中了，怎么还会漏掉答案？

### 55:46–58:36　只看第一条、看全体，还是看位置？

这就是 DPR 的训练结构。接下来的式子要解决另一个问题：检索器练得怎么样，拿什么衡量？做 RAG 时一下遇到这么多指标，确实容易弄混。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 命中、零命中和位置折损"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 45：Hit@k · Failed@k · nDCG@k。命中、零命中和位置折损。" /></figure>
<span lang="en">Hit@k · Failed@k · nDCG@k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">55:58</time></div></header>
<div>
<h4 id="p45-title">命中、零命中和位置折损</h4>
<p>对问题 q，记全部相关段落为 R<sub>q</sub>，前 k 名为 Top<sub>k</sub>(q)。三项指标都先算每题，再对题集 Q 求平均。</p>
</div>
</div>
<ul>
<li><strong>Hit@k：</strong>如果两集合的交集非空，这题记 1，否则记 0。命中排第一还是第 k，不影响它。</li>
<li><strong>Failed@k：</strong>交集为空才记 1。整批题的零命中率等于 1 − Hit@k。</li>
<li><strong>nDCG@k：</strong>位置 i 从 1 起算，令 rel<sub>q,i</sub> 为第 i 名的相关等级。用下式给靠后的段落打折。再按相关等级从高到低理想排序，算出 IDCG<sub>q</sub>@k。本题得分为实际 DCG 除以理想 DCG。</li>
</ul>
<div class="overflow-x-auto">

$$
\mathrm{DCG}_q@k=\sum_{i=1}^{k}\frac{\mathrm{rel}_{q,i}}{\log_2(i+1)}
$$

</div>
<p class="text-ink-2"><strong>读式：</strong>这里直接用相关等级作增益，不把它换成 2 的幂。第 1 名不折损，第 3 名只保留一半。归一化要在各题内部完成；理想分为零的题需另行约定。</p>
<p class="text-sm text-ink-2">分步出现：先看 Hit，<time class="recording">56:32</time> 加上 Failed，<time class="recording">56:49</time> 再揭开下半页的 nDCG 与 DCG。<time class="recording">57:10</time>，nDCG 名称下方已有横线。</p>
</div>
</section>

先看最简单的 Hit@k。只盯着排在前 $k$ 位的结果问一句：里面有相关段落吗？有就记 1，没有就记 0。对一批问题把这些数平均一下，这个指标就出来了。

再把问题反过来：前 $k$ 条里连一条相关的都没有，这就是 Failed@k。它和 Hit@k 互补。前面给文本块补背景时，我们也在谈检索失败。

更常见的还有 nDCG@k。先别被它的式子吓到，把前面的归一化暂时拿掉，先看 DCG。还是取前 $k$ 个段落，但这次不只问有没有相关的，还要看每段有多相关、排在什么位置。把每段的相关性按名次打个折再加起来，排得越靠后，折得越多。这样连顺序好不好也反映出来了。

既然手里有标注，就还可以问：照这些相关程度，把段落排到最理想的顺序，能拿多少分？这就是 IDCG。拿实际排出来的分数跟这个理想值相比，就做了归一化。

还有两个。平均倒数排名（MRR）关心的是第一条。它到底排在第几名？取这个名次的倒数，再把一批题的结果平均起来。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 首条命中的位置与找全的比例"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 46：MRR@k · Recall@k。首条命中的位置与找全的比例。" /></figure>
<span lang="en">MRR@k · Recall@k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">57:55</time></div></header>
<div>
<h4 id="p46-title">首条命中的位置与找全的比例</h4>
<p><strong>MRR@k（平均倒数排名）：</strong>若首条相关段落位于前 k 名的第 r 位，单题 RR@k = 1/r；若前 k 名都没有，记 0。把所有题的 RR@k 相加再除以题数，才叫 MRR@k。</p>
<p><strong>Recall@k（召回率）：</strong>对有相关段落的题，算 |R<sub>q</sub> ∩ Top<sub>k</sub>(q)| / |R<sub>q</sub>|，再逐题平均。分母是该题所有相关段落数，不是 k。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者举例：</strong>一题有两块相关证据，只有第一名那一块进了前 3。Hit@3 和 RR@3 都是 1，Recall@3 却只有 1/2。把另一块也排到前三，只会改善其中的召回率。</p>
<p class="text-sm text-ink-2">画面：<time class="recording">58:15</time>，首条命中的名次下面又多出召回率。比较分母：一边看首条的位置，一边看全部相关段落的数量。</p>
</div>
</section>

召回率（Recall@k）换了个问题：这道题所有相关的段落里，有多大一部分进了前 $k$ 名？你们自己动手实现时，很可能会碰到这些指标。

### 58:36–1:00:18　DPR 的优势在哪个数据集上消失了？

有了这些概念，再回头看实验。拿训练过的 DPR 和 BM25 比，五个数据集里有四个是 DPR 占优。这里的 DPR 用的是刚才讲的对比训练，两种负例都用了：同一个批次里的其他段落，还有 BM25 找来的难负例。表里既列了各自的结果，也列了把两种检索办法合用的结果。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 五个题集上的检索命中率"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 47：Top-20 · Top-100。五个题集上的检索命中率。" /></figure>
<span lang="en">Top-20 · Top-100</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">58:37</time></div></header>
<div>
<h4 id="p47-title">五个题集上的检索命中率</h4>
<p>DPR 用对比损失训练。负例既来自同一批次中其他题的段落，也来自 BM25 排得很高但并非本题答案的难负例。Single 按单个数据集训练，Multi 合并训练数据（原论文合并时排除 SQuAD）。</p>
<p><strong>测试集前 20 段的检索命中率（%）</strong>，按题集换行：</p>
</div>
</div>
<table>
<thead><tr><th scope="col">题集</th><th scope="col">BM25</th><th scope="col">单集</th><th scope="col">多集</th></tr></thead>
<tbody>
<tr><td>NQ</td><td>59.1</td><td>78.4</td><td>79.4</td></tr>
<tr><td>TriviaQA</td><td>66.9</td><td>79.4</td><td>78.8</td></tr>
<tr><td>WQ</td><td>55.0</td><td>73.2</td><td>75.0</td></tr>
<tr><td>TREC</td><td>70.9</td><td>79.8</td><td>89.1</td></tr>
<tr><td>SQuAD</td><td>68.8</td><td>63.2</td><td>51.6</td></tr></tbody>
</table>
<p>前四组优于 BM25，SQuAD 例外。换成前 100 段，SQuAD 的 BM25 是 80.0%，两种 DPR 分别是 77.2% 和 67.6%，仍未反超。</p>
<p class="text-ink-2"><strong>读表：</strong>原表还给了混合结果。以单集训练、前 20 段为例，SQuAD 融合后是 71.5%，但 NQ 融合后是 76.6%，反而低于单独的 DPR。表中命中的是含答案的候选，不是最终答对的题数。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">59:20</time>，表头上方的对比损失、批内负例和 BM25 难负例都被划出。</p>
</div>
</section>

读表时别把 Single 和 Multi 弄混了。Single 是每次只用一个数据集来训练 DPR；Multi 则是把几个数据集合起来训练。还有两个结果很值得看。

先看训练数据需要多少。把不同训练量的曲线放在一起，看看取前 $K$ 个段落时的准确率。这个实验里，只用一千对人工标注的问答来训练，DPR 就已经能超过 BM25。再多给一些训练样本，曲线还会往上走。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 训练数据量与检索效果"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 48：1,000 QA pairs。训练数据量与检索效果。" /></figure>
<span lang="en">1,000 QA pairs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">59:30</time></div></header>
<div>
<h4 id="p48-title">训练数据量与检索效果</h4>
<p><strong>左图是检索实验。</strong>NQ 开发集上，横轴 k 是取回的段落数，纵轴是前 k 段命中答案的比例。蓝线是 BM25；另外五条线对应 DPR 用 1 千、1 万、2 万、4 万或全部约 5.9 万对问答训练。</p>
</div>
</div>
<p>同一个 k 竖着比：在 k = 20 附近，1 千对的橙线约为 64%，高于 BM25 的约 61%；到 k = 100 时两线几乎重合。更多训练数据的收益在图上也逐渐变小。</p>
<p><strong>右表是端到端问答。</strong>以 NQ 为例，ORQA 得 33.3，REALM 的 Wiki 和 News 版本分别得 39.2 和 40.4，DPR 得 41.5。换成 WQ，单集 DPR 是 34.6，多集 DPR 才达到 42.4。</p>
<p class="text-ink-2"><strong>编者校读：</strong>59:59 一带的字幕把“一千或两千对”和几个系统名连在一起。右表展示的是不加额外预训练的 DPR 方案与其他问答系统的比较，不是左图“只用一千对”的后续成绩；也不能把左图的检索命中率直接与右表的答案精确匹配分比较。</p>
<p class="text-sm text-ink-2">画面：<time class="recording">1:00:00</time>，左图有沿训练量变化的红色描线。到 <time class="recording">1:00:02</time>，右侧才出现完整的说明与比较表。</p>
</div>
</section>

再看端到端的问答。这里还要把结果和 ORQA、Google 早期的 REALM 放在一起比较。DPR 不需要在这之前另做一轮专门的预训练，最后的问答成绩也能超过这些系统。

### 1:00:18–1:01:30　两张榜的分数没有共同单位，怎么合并？

回到这两种检索器各自最容易栽跟头的地方。同一个意思换个说法，BM25 可能就对不上了。可让 DPR 去找特定的代码或产品编号，它又可能错过精确匹配。我们两头都想要，那就把两个检索器都跑一遍，手里有了两份排名，再做融合。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 倒数排名融合"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 49：Reciprocal Rank Fusion。倒数排名融合。" /></figure>
<span lang="en">Reciprocal Rank Fusion</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">1:00:27</time></div></header>
<div>
<h4 id="p49-title">倒数排名融合</h4>
<p>BM25 可能错过换了说法的描述，稠密检索又容易忽略罕见的产品编号或错误码。两路各自召回，再把候选合起来。原始词项分与向量内积的尺度不一致，直接相加会让数值较大的那路占便宜。</p>
<p><strong>倒数排名融合（RRF）：</strong>把段落 d 在每张榜上的名次加上常数 60，再取倒数求和。名次从 1 起，只把 d 出现过的榜单 r 计入。最后按总分从大到小排。</p>
</div>
</div>
<div class="overflow-x-auto">

$$
\mathrm{RRF}(d)=\sum_{r}\frac{1}{60+\mathrm{rank}_{r}(d)}
$$

</div>
<p class="text-ink-2"><strong>读式：</strong>式中 60 是课件取的平滑常数，不是只取前 60 个候选。同样的规则可以接入更多榜单，省去逐路校准原始分；代价是榜内到底领先多少分也被舍掉了。</p>
<p class="text-sm text-ink-2">画面：先列出两种检索器各自会漏掉什么；<time class="recording">1:00:48</time> 再给出混合检索和融合公式。</p>
</div>
</section>

你们会遇到一个叫倒数排名融合（RRF）的方法。难点是两路检索的原始分数很难放在同一把尺子上比。换个思路，只看同一份材料在各张榜上排第几，用名次来合并。这样做不必针对每个语料库重新调一遍，检索器也不止能接两个。

<h3 id="qa-index" tabindex="-1"><time class="recording">1:01:30</time>–1:02:20　问答：做完内积，拿到的是段落编号吗？</h3>

**杨老师：** 先停一下，大家有什么问题吗？

**同学：** 前面那张[问题和段落分别编码的图](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p43)里，用查询向量和段落向量做点积，取出前 $K$ 个段落。最后拿到的是什么？是这些段落的索引吗？

> **1:01:34 · 口头回指**　同学问的是前面的点积图。这时讲台旁已经露出[双编码器和交叉编码器](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p50)的一角，镜头没有跟着问题翻回第 43 页。

**杨老师：** 通常会用到段落的索引。段落的嵌入离线时就已经处理好了，按索引找到那些向量，再来做内积。

**编者辨析：** 问题里两个“索引”容易混淆。一次点积只给一个分数。对一组分数取前 $K$ 名时，可以同时返回那些位置的段落编号；再按编号取回原文。负责加快查找的向量索引是另一层东西。

还有别的问题吗？刚才一下讲了很多指标，主要是给你们一些例子。以后再读论文里的表格和实验结果，就知道那些数在讲什么了。

## 问题和文档，到哪一步才一起计算？

### 1:02:20–1:04:15　四种编码方案，哪些工作能提前做？

接下来再深挖一下编码器。这一讲想把检索用到的东西都串在一起，部件确实很多。看问题和段落怎么表示，可以先分成两大类。一类是双编码器，刚才就见过：查询单独编码，段落也单独编码。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 用交叉编码器重排候选"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 50：Cross-Encoders and Reranking。用交叉编码器重排候选。" /></figure>
<span lang="en">Cross-Encoders and Reranking</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">1:02:38</time></div></header>
<div>
<h4 id="p50-title">用交叉编码器重排候选</h4>
<p>从原图底部输入向上看。左边的<strong>双编码器</strong>分别处理问题和候选，各自聚合成一个向量，最后才用内积等方法打分。换问题时，已有的候选向量可以复用。</p>
<p>右边的<strong>交叉编码器</strong>把问题和一条候选一起送入模型，两边词元能在编码过程中相互关注。聚合后再映射成一个相关分。换了问题，同一段也需要重新计算。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者举例：</strong>若只给交叉编码器 50 条候选，它可以让第 50 条升到第一名，却不可能把池外的第 51 条凭空补进来。</p>
</div>
</section>

另一类是交叉编码器。能不能别让查询和段落各走各的，而是一起送进模型？这样问题和段落里的词元就能直接彼此计算注意力，再拿联合处理出来的结果去做后续工作。

还记得刚才讲的延迟切块吗？这里也有件可以晚一点再做的事，叫后期交互。这张图很重要，咱们把四种做法拆开看。第一种 A，查询和文档各自处理，走到最后才取一次内积。想想看，这么做可能会漏掉什么？

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 到打分时才做词元匹配"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 51：Late Interaction。到打分时才做词元匹配。" /></figure>
<span lang="en">Late Interaction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">1:03:16</time></div></header>
<div>
<h4 id="p51-title">到打分时才做词元匹配</h4>
<p>四幅小图按两边信息第一次相遇的位置来读。A 各自压成一个向量后比较；B 先做查询词与文档词的匹配矩阵，再用网络处理；C 在编码阶段让两边全面交互。最后被红框圈出的 D是 ColBERT 的<strong>后期交互</strong>（Late Interaction）。</p>
<p>它分开编码，却不提前把整段压成一个向量。设 q<sub>i</sub>、d<sub>j</sub> 是查询和段落各个词元的向量：</p>
</div>
</div>
<div class="overflow-x-auto">

$$
S(q,d)=\sum_i\max_j\left(\mathbf q_i\cdot\mathbf d_j\right)
$$

</div>
<p>每个查询词元找自己的最佳匹配，再把这些最大值相加，这就是图中的 MaxSim 打分。</p>
<p class="text-ink-2"><strong>编者注：</strong>延迟切块改变的是同一文档内部的编码和分块次序；后期交互推迟的是查询与文档相遇的时机。</p>
</div>
</section>

B 的做法是铺开一张大矩阵，一边是查询，一边是文档，在这张矩阵上一起处理两者的匹配。C 呢？干脆从输入开始就把查询和文档拼在一起，送进 Transformer 或其他网络，让它们在里面一起算。

最后是 D。查询走一遍网络，文档也走一遍网络，两边先分开算，到了最后才用一种特别的方式算内积，得到分数。

<h3 id="qa-cost" tabindex="-1"><time class="recording">1:04:15</time>–1:05:52　课堂讨论：速度与细节怎样取舍？</h3>

**杨老师：** 把这四种方案摆在一起，各有什么利弊？谁愿意试着说说？

**同学（字幕多处缺失，只保留可辨部分）：** ……会丢失……顺序……更复杂。每次查询都要多花时间，尤其是……

> **字幕校读**　双语画面还提到速度较快、用的资源较少，以及序列中位置的问题。原站英文字幕这一段多处缺词，不把这些残句硬分配给某个方案。下面是老师自己的归纳。

**杨老师：** 说得很好。我把刚才的意思再捋一下。最左边的 A 很快。计算最复杂的恐怕是 B 和 C，尤其是 C，文档和查询得放到同一个矩阵里一起处理。D 则介于两头之间。

> **画面 · 1:05:00 回到全屏**　讨论时镜头转向讲台，随后回到[四幅编码方案](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p51)。到 1:05:46，A 方案蓝色的文档一侧被圈了起来。

文档实在太多了。只要能把文档表示的计算挪到离线，我们就想提前做好。C 里，问题和文档一起算，很多工作就没法预先做。A 和 D 不同，文档那半边能先走完，等用户提问，再算查询和两边的乘积。

### 1:05:52–1:06:56　ColBERT 怎样让每个查询词挑出自己的搭档？

这就到了 ColBERT 的**后期交互**。两边仍然各自编码，但每个词元都留下自己的向量。到了打分的时候，拿查询里的一个词元，在文档中找谁和它最匹配，记下那个最高分。对每个查询词元都这样做，再把各自的最高分加起来。这个操作就是 MaxSim。

> **画面 · 看打分的位置**　1:05:57，弧线从 D 旁引向打分区；1:06:25，MaxSim 公式各项下方能看到笔迹。约 1:06:30，整块 D 方案短暂套上红框，紧跟着就切到了放大的结构图。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 每行取最大值，再求和"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 52：ColBERT · MaxSim。每行取最大值，再求和。" /></figure>
<span lang="en">ColBERT · MaxSim</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">1:06:32</time></div></header>
<div>
<h4 id="p52-title">每行取最大值，再求和</h4>
<p>原图灰框是离线阶段：文档编码器 f<sub>D</sub> 为每个词元保存向量。提问时，查询编码器 f<sub>Q</sub> 也输出一组向量。每个查询词元都要和这个候选中的各个词元比较。</p>
</div>
</div>
<figure class="diagram" id="p52-art" title="ColBERT 的 MaxSim 矩阵（据第 52 页机制自拟分数）"><img src="assets/slides/p52.svg" width="522" height="306" alt="两行分别对应两个查询词元，均与段落的第 2 个词元最匹配。最大值 0.8 和 0.7 相加得 1.5。" /></figure>
<p><strong>编者算例：</strong>矩阵中一行是一个查询词元，一列是一个文档词元。两个查询词元都可把同一个 d<sub>2</sub> 当成最佳匹配，不需要一对一配对。若只取整张表最大的 0.8，就抹掉了第二个查询词元的贡献。</p>
</div>
</section>

把刚才的 D 放大再走一遍。文档编码器那一路可以离线算好。查询来了，拿第一个查询词元去和文档那边的词元逐个比，找出最匹配的一个；换下一个查询词元，再做同一件事。查询里的每个词元都这样走一遍。

### 1:06:56–1:08:18　表里的两种延迟，测的是同一件事吗？

要记的细节不少，先抓住实验里一个直观的结果：ColBERT 表现得相当好，和 BM25 以及前面不少基线相比，分数高出一截。别只看一个分数，刚才有人关心的延迟，还有取不同数量结果时的召回率，表里也都列了。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 单做重排与全库检索"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 53：ColBERT。单做重排与全库检索。" /></figure>
<span lang="en">ColBERT</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">1:07:07</time></div></header>
<div>
<h4 id="p53-title">单做重排与全库检索</h4>
<p><strong>上表：</strong>在 MS MARCO 上，拿 Anserini 的 BM25 和两种 ColBERT 比：一种接手已有候选做重排，一种自己搜全库。下面只取开发集 MRR@10 和两条召回截断线，按原表的百分制读。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">方法</th><th scope="col">MRR@10</th><th scope="col">R@50</th><th scope="col">R@1000</th></tr></thead>
<tbody>
<tr><td>BM25</td><td>18.7</td><td>59.2</td><td>85.7</td></tr>
<tr><td>重排</td><td>34.8</td><td>75.3</td><td>81.4</td></tr>
<tr><td>全库</td><td>36.0</td><td>82.9</td><td>96.8</td></tr></tbody>
</table>
<p>R 表示 Recall。重排版在前 50 位比 Anserini 的 BM25 找到了更多相关项，但到第 1,000 位仍是 81.4，与原表官方 BM25 候选的 81.4 相同。全程版自己检索，延迟栏是 <strong>458 毫秒</strong>。</p>
<p><strong>下表：</strong>只计重排。ColBERT 用 <strong>61 毫秒</strong>、每次查询约 70 亿次浮点运算，开发集 MRR@10 为 34.9；表中一行 BERT-base 对应 10,700 毫秒、约 97 万亿次运算和 34.7。</p>
<p class="text-ink-2"><strong>读表：</strong>先看计时范围，再看列名。上表还列了本地评测集，下表另列评测集，不能把不同列拼成一组实验。计算量之比也不是实测延迟之比。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">1:07:23</time> 圈出的是上表全库检索那一行的两列 MRR（36.0 和 36.7），不是右边的延迟。</p>
</div>
</section>

自己搭 RAG 时选哪一种？先想想应用里遇到的是什么材料。可能是关系图，也可能是图片。就算同样叫文档，社交媒体上发的一条消息，和写满具体实体名称的金融文档，差别也很大。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 四种方法的查询延迟"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 54：Query latency。四种方法的查询延迟。" /></figure>
<span lang="en">Query latency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:07:29</time></div></header>
<div>
<h4 id="p54-title">四种方法的查询延迟</h4>
<p>先看能提前算什么，再看收到问题后还要花多久。最后一行只计重排，不能把它当成全库搜索的时间。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">检索方法</th><th scope="col">离线准备</th><th scope="col">延迟（ms）</th></tr></thead>
<tbody>
<tr><td>BM25</td><td>词项倒排索引</td><td>62</td></tr>
<tr><td>DPR</td><td>每段一个向量</td><td>数十</td></tr>
<tr><td>ColBERT</td><td>每个词元一个向量</td><td>全程 458</td></tr>
<tr><td>交叉编码器</td><td>不能预存完整配对结果</td><td>重排千段 10,700</td></tr></tbody>
</table>
<p>查名字、编号、错误码时，BM25 很直接，但怕同义改写。DPR 能在大库按意思找，却依赖合适的训练对，也会漏掉少见的字面标识。ColBERT 能保留词元级线索，代价是索引随词元数增长。交叉编码器适合把一小批候选仔细排一遍，逐条扫全库开销过大。</p>
<p class="text-ink-2"><strong>读表：</strong>原表脚注特意说明：多数数据取自 MS MARCO 上的 ColBERT 研究，DPR 的“数十毫秒”是课件概括，取材于另一研究，硬件不同。整库检索与千段重排的任务也不同，不能据此承诺固定加速倍数。</p>
</div>
</section>

所以比较时我会问：什么能预先算好？一次查询要等多久？这个检索器最擅长哪种情况，又最容易在哪里失手？表里把刚才两篇论文的实验结果放在一起，按这几个问题做了归纳。

这部分还有问题吗？

## 让检索成为智能体可选的动作

### 1:08:18–1:09:21　什么时候查、查什么、何时够了？

如果没有，最后我们来讲智能体怎样用 RAG。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 由谁决定下一次检索"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 55：Agentic RAG。由谁决定下一次检索。" /></figure>
<span lang="en">Agentic RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:08:27</time></div></header>
<div>
<h4 id="p55-title">由谁决定下一次检索</h4>
<p>Self-RAG 和 Search-R1 要处理同一个新问题：如果连是否发起查询都没有决定，该靠什么信号作判断？</p>
</div>
</div>
</div>
</section>

回顾一下，前面有概率、模型、编码、索引。给定一个问题，系统按部就班地处理，可它自己能拿主意吗？它既不能决定要不要查，也不能决定该问什么、什么时候该停。既然我们在讲智能体，不妨把检索变成它可以主动采取的一个动作。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 把检索变成可选的行动"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 56：Retrieval inside the Loop。把检索变成可选的行动。" /></figure>
<span lang="en">Retrieval inside the Loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:08:31</time></div></header>
<div>
<h4 id="p56-title">把检索变成可选的行动</h4>
<p>固定流程默认问题已经写好、要先查一次再回答。把检索放进循环，智能体就要在三个位置作决定：</p>
<ul>
<li><strong>查不查：</strong>已有信息够不够直接回答？</li>
<li><strong>查什么：</strong>究竟缺哪条事实，发出怎样的查询才可能补上？</li>
<li><strong>何时停：</strong>新结果是否已经足以作答，还是应该带着剩下的疑问再查？</li>
</ul>
<p>检索器能把相关段落排在前面，不等于它知道整个问题是否已经解决。</p>
</div>
</div>
<p class="text-sm text-ink-2">分步出现：最先只有三个疑问。<time class="recording">1:08:43</time> 出现机器人示意，<time class="recording">1:08:57</time> 才列出检索动作和对应的三项决定。</p>
</div>
</section>

于是，第一，**我现在能不能直接答？** 第二，**如果还缺信息，该发出什么查询？** 第三，**这批结果够好了吗，可以停了吗？** 带着这三个问题来看下面几个系统。

### 1:09:21–1:10:49　Self-RAG：每段都要核对什么？

先看 Self-RAG。能不能让同一个模型既会检索、又会评判，还能写出答案？办法是在普通文字之间加入一些专门表示反思和判断的词元。比如问“美国各州的名字是怎么来的？”模型先动笔，写到觉得需要证据的地方，就发出一个表示要检索的特殊词元。用得上才查，这是第一步。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 模型自己检查证据和回答"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 57：Self-RAG。模型自己检查证据和回答。" /></figure>
<span lang="en">Self-RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:09:26</time></div></header>
<div>
<h4 id="p57-title">模型自己检查证据和回答</h4>
<p>示例要解释美国各州名称的来历。模型写出概括，判断还需要实例，于是触发检索。每份返回材料都和问题单独配对，产生一条备选回答片段。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">分支</th><th scope="col">图中判断</th><th scope="col">如何处理</th></tr></thead>
<tbody>
<tr><td>① 人名来源</td><td>文段相关，陈述有支持</td><td>优先采用</td></tr>
<tr><td>③ 加州与小说</td><td>文段相关，陈述只有部分支持</td><td>排在①之后</td></tr>
<tr><td>② 得州名称</td><td>文段被判不相关</td><td>排在最后</td></tr></tbody>
</table>
<p>图中顺序是 ① 优于 ③，③ 优于 ②。选好一段后还可以继续检索，末行又用到第 ④ 份材料。Self-RAG 学的是按需检索、生成和自我评判，决定下一段要不要再查。</p>
<p class="text-ink-2"><strong>读图：</strong>相关性问“这份材料对题吗”，支持度问“这句话能从材料中推出吗”。颜色和编号表示模型在这个例子中的判断，不是对各州历史的独立核实。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">1:09:58</time> 先圈第一步的检索标记，<time class="recording">1:10:18</time> 又圈出第三步的评判和选择。</p>
</div>
</section>

第二步，针对搜回来的每一份材料，各写一个候选段落，这几路可以并行。第三步，再逐一评判：这份材料跟问题相关吗？写出来的这段话真有材料支持吗？根据这些判断给候选段落排个序，留下最好的一段。

回到前面三个决定。“要不要查”和“结果够不够好”，Self-RAG 都让生成器自己学。代价在哪儿？训练时得有带评判标注的数据，还要有一整套用这些数据来训练的流程。

### 1:10:49–1:11:56　CRAG：能不改生成器，只加一位评判者吗？

CRAG 换了个做法。如果我不想改生成器，能不能在检索器和生成器之间加一个评估器？它来审查找回的文档，给一个置信分数。分数落在哪种情况，就触发哪一种后续动作。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 根据检索质量选择下一步"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 58：CRAG。根据检索质量选择下一步。" /></figure>
<span lang="en">CRAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:10:51</time></div></header>
<div>
<h4 id="p58-title">根据检索质量选择下一步</h4>
<p>纠错式检索增强生成（CRAG）先让评估器检查返回文档与问题的匹配程度。图里问题是找《Death of a Batman》的编剧。先有初次文档，再由评估器决定送给生成器哪些材料。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">评估结果</th><th scope="col">动作</th><th scope="col">随问题交给生成器</th></tr></thead>
<tbody>
<tr><td>可靠</td><td>把原文拆成小段，筛选、重组</td><td>内部精炼结果</td></tr>
<tr><td>模棱两可</td><td>既精炼原文，又改写查询并上网找</td><td>内外两份结果</td></tr>
<tr><td>不可靠</td><td>另用片名、编剧等关键词搜索，筛选返回内容</td><td>外部搜索结果</td></tr></tbody>
</table>
<p class="text-ink-2"><strong>读图：</strong>原图绿、黄、红三路评判的是取回的证据，不是给最后答案判正误。黄色分支同时保留两路；它不是丢掉原文再搜一遍。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">1:11:37</time> 圈出的是中间的 Ambiguous。拿不准时，两条路都会用到。</p>
</div>
</section>

判定找对了，就留下。还可以把材料拆开，进一步提炼。判定找错了，就丢掉这些结果，改写查询，再上网找。要是判断起来模棱两可，就两条路都走：手头的材料继续加工，同时到网上补查。

这么做很容易接到已有的 RAG 系统上。拿一个单独的、相当轻量的模型来回答第三个问题，也就是这批结果够不够好，生成器完全不用动。

### 1:11:56–1:13:05　Search-R1：比年龄为什么要搜三次？

模型越来越会推理了，人们也在想，能不能把类似 R1 的思路拿来改进搜索？最近有项工作叫 Search-R1。与其由人把“先做什么、再做什么”的循环设计好，能不能直接用强化学习把它学出来？

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 靠多轮搜索补齐事实"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 59：Search-R1。靠多轮搜索补齐事实。" /></figure>
<span lang="en">Search-R1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:12:01</time></div></header>
<div>
<h4 id="p59-title">靠多轮搜索补齐事实</h4>
<p>Search-R1 以强化学习（RL）训练多轮搜索策略。例题比较 Jed Hoyer 和 John William Henry II 谁更年长。图中一次轨迹有三轮查询：</p>
<ul>
<li>把两个人名一起查，首条可见材料主要是 Hoyer 的履历，还不能完成比较。</li>
<li>单查 Henry II，摘录中出现 1949 年 9 月 13 日。于是剩下要查的是 Hoyer 的出生年份。</li>
<li>改用 Hoyer 的姓名和出生年份作查询。模型随后给出 1973 年，比较后答 Henry II 更年长，与图中标准答案相同。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>编者注：</strong>最后一轮展示的返回文本被省略号截断，其中看不到 Hoyer 的出生日期。1973 年出现在模型的陈述里。仅凭这张图，可以核对最终答案，却不能证明两条出生日期都由可见摘录支持。</p>
</div>
</section>

看这一条搜索记录。Jed Hoyer 和 John William Henry II，谁更年长？模型先想、再查，读了返回的材料，接着想，再去查，最后才作答。数一数，一共查了三次，每回都调整了问法。没人事先给它写好这份计划。还记得工作流和智能体的区别吗？

还要留意，检索回来的不少段落可能会被切成小块。眼前这条示例记录并没有把中间的所有细节都展开。

### 1:13:05–1:14:28　只给最终答案打分，策略怎么练？

那怎么训练？今天不展开 PPO 和 GRPO，后面的课还会讲。先看两套训练架构，尤其注意搜索模块。跟常见的 PPO 或 GRPO 流程相比，整体没有大改。看两幅图里策略模型所在的地方，变化就在于生成一轮交互的过程中可以调搜索引擎了。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 从搜索轨迹中学习"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 60：PPO · GRPO。从搜索轨迹中学习。" /></figure>
<span lang="en">PPO · GRPO</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:13:05</time></div></header>
<div>
<h4 id="p60-title">从搜索轨迹中学习</h4>
<p>两条流程左边相同。给问题 q，策略模型可发起查询，搜索引擎随之回送资料。生成到提交答案为止的一次交互就是一条轨迹 o。蓝色是引擎，黄色是训练中会更新的模型，绿色是冻结的评分或参照组件。</p>
</div>
</div>
<ul>
<li><strong>上路 PPO（近端策略优化）：</strong>价值模型估计 v，奖励和参考策略提供评分与偏离约束，用广义优势估计（GAE）算出优势 A，反馈给策略。</li>
<li><strong>下路 GRPO（组相对策略优化）：</strong>同一问题采样一组轨迹，按组内奖励的相对高低得到各自的优势，不另设上路的价值模型。图中的 KL 项约束策略偏离参考模型的程度。</li>
</ul>
<p>下方提示用 <code>&lt;think&gt;</code> 标出模型判断信息缺口的环节，<code>&lt;search&gt;</code> 标出要查的内容，<code>&lt;information&gt;</code> 是环境送回的资料；已有信息足够时，以 <code>&lt;answer&gt;</code> 提交答案。</p>
<p class="text-ink-2"><strong>读图：</strong>奖励用来训练发出动作的策略。图中没有把搜索引擎画成被更新的模型，也没有把多搜一次本身当成正确答案。</p>
<p class="text-sm text-ink-2">课堂圈画：<time class="recording">1:13:30</time>，两条训练流程中标着 Search Engine 的模块都被圈了出来。</p>
</div>
</section>

跑一轮交互，也就是做一次 rollout，策略模型一边生成文字，一边可以发出搜索请求。请求送进搜索引擎，查回的材料再作为信息放回上下文。奖励看什么？这里就看最后的结果：答案答对了没有？

<details>
<summary>编者补充 · 读过检索结果，等于要学着把它抄出来吗？</summary>

不等于。Search-R1 把外部返回的词元放进上下文，供下一步判断使用；训练策略时遮掉这些外来词元对应的损失。搜索结果由环境给出，不是模型自己选择的动作。这是 Jin 等论文对训练的说明，课堂这里只强调搜索模块与最终答案奖励。

</details>

这样训练搜索策略，实验里效果相当不错。把 Search-R1 和 R1、监督微调（SFT）、常规 RAG 等做法放在一起比较，能看到很明显的提升。智能体式 RAG 的例子先讲到这里。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 问答成绩与搜索次数"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 61：Search-R1。问答成绩与搜索次数。" /></figure>
<span lang="en">Search-R1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:14:11</time></div></header>
<div>
<h4 id="p61-title">问答成绩与搜索次数</h4>
<p><strong>课件与录像共有的六列。</strong>左表把 Qwen2.5-7B 系列在三组普通问答和三组多跳问答上的成绩分开，还列了直接回答、提示推理、监督微调、拒绝采样等对照。下面抽出固定 RAG 与两个 Search-R1 版本，按论文的答案精确匹配（EM）比例读，沿用小数刻度。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">题集</th><th scope="col">RAG</th><th scope="col">基座</th><th scope="col">指令</th></tr></thead>
<tbody>
<tr><td>NQ</td><td>0.349</td><td>0.480</td><td>0.393</td></tr>
<tr><td>TriviaQA</td><td>0.585</td><td>0.638</td><td>0.610</td></tr>
<tr><td>PopQA</td><td>0.392</td><td>0.457</td><td>0.397</td></tr>
<tr><td>HotpotQA</td><td>0.299</td><td>0.433</td><td>0.370</td></tr>
<tr><td>2wiki</td><td>0.235</td><td>0.382</td><td>0.414</td></tr>
<tr><td>MuSiQue</td><td>0.058</td><td>0.196</td><td>0.146</td></tr></tbody>
</table>
<p>“基座”和“指令”分别指 <strong>Search-R1-base</strong> 和 <strong>Search-R1-instruct</strong>，与原页另列的 R1 基线分开。前三行是普通问答，后三行需要多跳。在这六组里，五组由基座版领先，2wiki 由指令版领先。</p>
<p><strong>录像多出的两列。</strong>课堂的表一直排到了 Bamboogle 和七个题集的平均值。按 RAG、Search-R1-base、Search-R1-instruct 的顺序，Bamboogle 分别为 0.208、0.432、0.368；七项均值为 0.304、0.431、0.385。它们也对应 Jin 等论文的原表。不能拿这六行直接重算七项均值。</p>
<p><strong>PDF 右侧补充，录像全屏时未见。</strong>两张曲线图的横轴都是训练步数，红线读右轴的训练奖励。蓝线读左轴：上图是回复长度，先降后升；下图是有效搜索次数的平均水平，大致从 1.3–1.4 次升到接近 2 次。</p>
<p class="text-ink-2"><strong>读图：</strong>两个纵轴刻度不同，曲线交叉不表示数值相等。训练期间奖励和搜索次数一道上升，也不说明对任何问题多搜一次都会更准。</p>
</div>
</section>

## 最后两分钟：回到那道追问

<h3 id="failures" tabindex="-1"><time class="recording">1:14:28</time>–1:16:26　哪一步出错，会把后面也带偏？</h3>

可见检索增强这个思路到了智能体系统里依然用得上。最后两分钟，回到前面同学问过的事：整套流程究竟会在哪儿出错？

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 分环节定位错误"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 62：Failure modes。分环节定位错误。" /></figure>
<span lang="en">Failure modes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:14:40</time></div></header>
<div>
<h4 id="p62-title">分环节定位错误</h4>
<p>证据取回来了吗？模型用对了吗？如果还有下一轮，前面的偏差会不会放大？</p>
</div>
</div>
</div>
</section>

有人觉得现在再谈 RAG 已经过时了，也有人觉得，真用起来，很难预先想到它会出什么问题。我们把出错的地方分成三类来看。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 检索、阅读与循环各会出什么错"><img src="../../sources/rebuild/lec03/originals/cs329z-03-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 63：Issues with RAG。检索、阅读与循环各会出什么错。" /></figure>
<span lang="en">Issues with RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:14:46</time></div></header>
<div>
<h4 id="p63-title">检索、阅读与循环各会出什么错</h4>
<ul>
<li><strong>检索端（Retrieval）：</strong>候选中缺少证据，限制了后续能做到的事；原文已改而索引或向量没更新，会取回旧说法；权限过滤不严，还可能带出当前用户无权读取的内容。</li>
<li><strong>阅读端（Reader）：</strong>证据在长输入中段可能被忽略；相似但无关的段落会分散注意；不同资料之间、资料与模型已有知识之间也可能冲突。</li>
<li><strong>循环端（Loop）：</strong>前一步的误判会改变后续查询；缺乏明确停止条件会反复搜索（课件列出这一点，结尾没有单独展开）；若把检索文本里的指令当成系统要求，提示注入就可能改变智能体的行动。</li>
</ul>
</div>
</div>
<p class="text-ink-2"><strong>编者排查法：</strong>先核对原文版本和权限，再看它是否进了索引、候选、重排后的名单与模型实际收到的上下文。若原句确实在输入里，再检查模型如何使用它、下一轮又根据什么继续或停止。</p>
</div>
</section>

先看检索这一头。该找的证据，可能压根没找到。也可能文档和它的向量表示都是以前离线做的，到今天早就过时了。还有一种情况恰好反过来：搜索竟然看到了本来不该让它看的材料。

材料送到阅读器，也未必就用得好。关键信息夹在长上下文的中间，模型可能就忽略了；别的内容也可能把它的注意力带跑。证据本身还会打架：费了力气从外面查回两份材料，两份说法却对不上。那该怎么办？

再看检索和生成来回进行的这个循环。早先某一步出了错，后面做决定时就可能一直受它影响。搜索里甚至可能碰到提示注入。要是有人故意往你会搜到的文档里塞进一些内容，借此干扰整套系统呢？

这些都是以后还会谈到的 RAG 问题。今天这堂课就到这里。谢谢大家。还有问题的话，我很乐意接着聊。

> **片尾 · 1:16:26–1:16:31**　讲者画面渐暗，转为 Stanford Engineering 校标。最后一句是邀请大家继续提问；这里不另补一轮问答。

**编者追问：** 如果校车助手明明引用了时刻表，却把工作日的末班时间报给了周六的乘客，单看这条引用能判断哪一步错了吗？[回笔记逐步对照两次错答](#/c/stanford-cs329z-2026/lec/lec03?v=notes&section=evidence-path)。

## 引用与校读依据

- Diyi Yang，Stanford CS329Z，Fall 2026，9 月 30 日。[课程表](https://cs329z.stanford.edu/)所列第 3 讲 [RAG + Agents 原课件](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf)。编号按 PDF 的 **63 个物理页**；第 20 页之后印刷页脚跳到了 22，末页印作 64，不是又少看了一页。章节内的问答按实际讲述顺序编排，课件标出的几分钟是备课安排。
- **录像与时间**：以页头 Stanford Online 原讲为准。原站英文人工字幕标出发言起点，区间右端用于衔接下一段，不是逐字音频边界。00:00 是片头定位，最后一个非空标记从 1:16:19 开始，1:16:26 是空标记。播放器实长约 1:16:30.54，页头按平台整秒时长显示 1:16:31。
- **对照版本**：常青藤名校课的[英文原声、中英硬字幕版第 3 P](https://www.bilibili.com/video/BV19oWg67EKK/?p=3)仅供校读，不是官方入口。两站按整秒画面和部分转场对照，音轨只做了若干窗口的比对，不是逐字听校。点击课件块里的时间可回看相应画面；记录圈画时取画面中已经能看到它的时刻，不当作精确下笔时刻。
- **图与原页**：左栏的 PPT 页码链接到官网原件。点图可放大。没有本机原图时，浏览器直接显示官网 PDF 的对应页；不支持内嵌 PDF 时保留英文关键词或例句。右栏是中文译注。块外是课堂译述，问答、现场说明和编者注另有标识。第 14、30、32、34、37、42、52 页的示意图依概念重绘，字母、示例矩阵和图中数字的取舍见各图说明。第 12 页的 DrQA 例子署 Chen 等（2017）；第 21 页的三种流程署 Gao 等；第 35 页的图数据示例署 Han 等；第 50 页的编码器原图署 Humeau 等。
- **第 14–20 页**：Lewis 等，[Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)，NeurIPS 2020，§2.1–2.5、§3.1、§4.1、§4.3。区分按序列或按词元求和、训练时固定的文档侧、问答精确匹配与出题的人评。第 14 页括注年份与课表不同，这里按会议年份。
- **第 26–31 页**：Anthropic，[Introducing Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)，2024，Implementing、Methodology、Performance improvements；Günther 等，[Late Chunking](https://arxiv.org/abs/2409.04701)，§3、§4.1–4.3，图区分普通切块与长文方案。
- **第 32–38 页**：Sarthi 等，[RAPTOR](https://proceedings.iclr.cc/paper_files/paper/2024/file/8a2acd174940dbca361a6398a4f9df91-Paper-Conference.pdf)，ICLR 2024，树的构建与两种查询策略（第 32 页括注为 2025，链接是 2024 年会议版）；Edge 等，[From Local to Global](https://arxiv.org/abs/2404.16130)，§3.1.5–3.1.6，社区报告与全局问答；Malkov 与 Yashunin，[HNSW](https://arxiv.org/abs/1603.09320)，算法 1、2、4 的插入、分层搜索和选边。
- **第 43–49 页**：Karpukhin 等，[Dense Passage Retrieval for Open-Domain Question Answering](https://arxiv.org/abs/2004.04906v3)，§2–3、§5–6，图 1 与表 2、4。
- **第 51–54 页**：Khattab 与 Zaharia，[ColBERT](https://arxiv.org/abs/2004.12832)，§3.3–3.6、§4.2–4.3，区分重排和全库检索。图中的硬件、数据集、候选数不同，不能把所列延迟当作服务承诺。
- **第 57–61 页**：Asai 等，[Self-RAG](https://arxiv.org/abs/2310.11511) §3 与表 1；Yan 等，[Corrective Retrieval Augmented Generation](https://arxiv.org/abs/2401.15884) 图 2 与 §4；Jin 等，[Search-R1](https://arxiv.org/abs/2503.09516)，搜索交互、结果奖励与问答实验。第 61 页按课件与实播的不同列数分别读表，不跨版本混算。
