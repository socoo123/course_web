---
source: Diyi Yang 主讲，Michael Ryan、John Yang 开场自述 · Stanford CS329Z · Fall 2026 · 9 月 23 日
video: Stanford Online · DGI4vucR71w · 1:09:36
license: 课堂按发言顺序独立译述，另作中文读图注解。在线原页由浏览器从斯坦福官网载入，未见公开整套转载授权。
status: 小节依英文面板和话题分界；卡片取原讲首次可辨的全屏整秒，渐显、回翻和投影另注。第 8–10 页仅据课件，第 13 页是否投过未核。问答缺词处不作逐字引语。
---

# 什么是智能体系统？ · 课堂译述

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

## 学会工程，还是只交出工程作业？

<h3 id="welcome" tabindex="-1"><time class="recording">00:00</time>–02:26　开场：谁来讲，为什么从工程讲起？</h3>

> **片头**　先看到 Stanford Engineering 字标，00:05 附近淡出。英文面板把欢迎语标在 00:00；标题画面要到 00:06 才能看清。

**Diyi Yang：** 欢迎大家来上 CS329Z。今天介绍智能体系统。我是斯坦福计算机系的 Diyi Yang，这门课由我和 Michael Ryan、John Yang 一起教。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 什么是智能体系统？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 01：Intro to Agentic Systems。什么是智能体系统？" /></figure>
<span lang="en">Intro to Agentic Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">什么是智能体系统？</h4>
<p>同一门课有三个视角：模型怎样产生判断，软件怎样让它行动，以及怎样知道整套系统真的完成了任务。标题页署名 Diyi Yang、Michael Ryan、John Yang。</p>
</div>
</div>
</div>
</section>

先把上课的事情交代清楚，再看智能体是怎么来的、里面装了些什么。最后留几个这个学期要解决的问题。请两位先来介绍自己。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 三位共同授课人"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 02：Welcome to CS329Z: Engineering AI Agents。三位共同授课人" /></figure>
<span lang="en">Welcome to CS329Z: Engineering AI Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><time class="recording">00:38</time></div></header>
<div>
<h4 id="p02-title">三位共同授课人</h4>
<p>三张照片从左到右是 Diyi Yang、Michael Ryan 和 John Yang。讲台上先由 Diyi 开场，再请另外两位介绍自己的研究。</p>
</div>
</div>
</div>
</section>

**Michael Ryan：** 我是二年级博士生，跟着 Diyi 和 Percy 做研究，关注开源和以人为本的 AI。和今天话题最贴近的工作是 DSPy：希望大家能用编程的办法组织语言模型，而不只是手调一段提示。

**John Yang：** 我在读博士三年级，导师是 Diyi。之前主要做写代码的智能体和相应的评测。大家如果听过 SWE-bench、SWE-agent、ProgramBench 或 SWE-smith，那就是我做过的工作。

**Diyi Yang：** 有了这个教学团队，正式欢迎各位。联系课程组，优先到 Ed 上发帖。没进讨论区就给我们写信，尽量发到公共邮件列表，我们好尽快处理。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 在哪儿提问，去哪儿找材料？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 03：Contact · Website · Ed Discussion。在哪儿提问，去哪儿找材料？" /></figure>
<span lang="en">Contact · Website · Ed Discussion</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">01:26</time></div></header>
<div>
<h4 id="p03-title">在哪儿提问，去哪儿找材料？</h4>
<p>日常问题和通知走 Ed Discussion；加课、加入讨论区等其他事务发给课程组公共邮箱。讲次、投影片与作业汇总在课程网站。讨论区和课程网站各有用途。</p>
</div>
</div>
</div>
</section>

找课件、讲次和作业，先上课程网站；收通知则别漏掉 Ed。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 今天要拆开哪几层？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 04：Lecture Overview。今天要拆开哪几层？" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">01:56</time></div></header>
<div>
<h4 id="p04-title">今天要拆开哪几层？</h4>
<p>课件预留 10 分钟讲安排、15 分钟回顾历史、20 分钟拆架构、10 分钟看检索、工具与连接协议，最后 15 分钟谈训练、评测和安全。它是时间预算，不是录像的分章点。</p>
</div>
</div>
</div>
</section>

智能体有一段比想象中长得多的历史。今天的重心是它的架构。接下来把检索增强生成、工具使用和 MCP 放到复合系统里看。最后还要谈谈最近引起关注的多智能体风险，包括串通。

<h3 id="course" tabindex="-1"><time class="recording">02:26</time>–04:56　为什么模型课和软件课各上一门还不够？</h3>

只从模型看，你会问预训练、后训练、提示、对齐和评测怎么做。从系统看，你得把工具、API、运行环境和底层设施做可靠。到了语言模型智能体，这两拨人碰到的是同一件事。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 为什么要把建模和系统放在同一门课？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 05：Why CS329Z: Engineering AI Agents。为什么要把建模和系统放在同一门课？" /></figure>
<span lang="en">Why CS329Z: Engineering AI Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">02:28</time></div></header>
<div>
<h4 id="p05-title">为什么要把建模和系统放在同一门课？</h4>
<p>建模一侧研究训练、提示、对齐和评测；系统一侧关心接口、工具、环境和基础设施怎样可靠运转。把两边连起来，还得自己搭一套，再设法测它。</p>
</div>
</div>
</div>
</section>

所以会讲基础，但更想让大家亲手把东西搭出来，还要能评估它。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 先会搭，再学会改和验"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 06：Foundational Basics · Week 1–5 and Beyond。先会搭，再学会改和验" /></figure>
<span lang="en">Foundational Basics · Week 1–5 and Beyond</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">03:24</time></div></header>
<div>
<h4 id="p06-title">先会搭，再学会改和验</h4>
<p>左栏是前五周：面向开发者的语言模型、检索增强、工具与函数调用、设计与外围控制程序、记忆、多智能体。右栏是后半程：优化与运行框架、数据、评测与基准、安全护栏，以及编码和主动式智能体。</p>
</div>
</div>
<p class="text-sm text-ink-2">先看左栏，<time class="recording">03:55</time> 才补出第五周以后的内容。</p>
</div>
</section>

前五周从开发者需要懂的模型开始。特别留意检索增强生成，它的变体会反复出现在后面的架构里。工具调用是另一条线。逐渐往外搭，才轮到怎样设计、训练和支撑智能体，怎样记住过去，怎样编排多个参与者。

后半程再问怎么优化，运行框架有哪些选择，训练和使用哪些数据，质量怎么把关。评测与基准设计会从几个角度反复出现。讲了安全和护栏，还会把两种对象单独拿出来：擅长写代码的智能体，以及会不会自己先开口、先行动的主动式智能体。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 两组嘉宾，两个不同的考场"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 07：Special Guests · Terminal-Bench and SWE-bench。两组嘉宾，两个不同的考场" /></figure>
<span lang="en">Special Guests · Terminal-Bench and SWE-bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">04:25</time></div></header>
<div>
<h4 id="p07-title">两组嘉宾，两个不同的考场</h4>
<p>左边 Terminal-Bench 4.0 按模型和运行程序的组合列任务解决率，首行 58.2% ± 2.8%。右边 SWE-bench Verified 标明 500 个经人工筛选的实例，截图限定 Bash Only 和 mini-SWE-agent，首行解决率 76.80%。不能跨表比较谁更强。</p>
</div>
</div>
</div>
</section>

我们还请到了打造两套重要评测的团队。Terminal-Bench 团队会讲他们怎么设计测试，大家可以直接问；SWE-bench 团队也会来和我们聊。

<h3 id="policy" tabindex="-1"><time class="recording">04:56</time>–05:55　鼓励用 AI，意味着哪些责任仍在学生手里？</h3>

> **课件插页**　录像从嘉宾介绍切到讲台，再接课程政策。下面三页是下载版中的考核和答疑说明，不是这十秒里的课堂发言。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 项目占四成，其余怎样分配？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 08：Class Activities。项目占四成，其余怎样分配？" /></figure>
<span lang="en">Class Activities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>仅课件</span></div></header>
<div>
<h4 id="p08-title">项目占四成，其余怎样分配？</h4>
<p>项目的提案、中期报告、中期演示各占总评 5%，最终提交 15%，最终系统演示 10%，合计 40%。再加作业 15%、基于作业的测验 15%、论文视频 10%、互评 20%，恰为 100%。</p>
</div>
</div>
<p class="text-sm text-ink-2">第 8–10 页在这段发布录像里未见；第 7 页榜单的下缘一直留在讲台旁，紧接着是第 11 页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 口头检查、论文报告与互评"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 09：Clarification on Class Activities。口头检查、论文报告与互评" /></figure>
<span lang="en">Clarification on Class Activities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>仅课件</span></div></header>
<div>
<h4 id="p09-title">口头检查、论文报告与互评</h4>
<p>本页是预告：可能就提交物任一部分口头追问 15 分钟；选课堂未讲的智能体论文，录 10 分钟讲解。互评针对论文视频、中期演示、智能体评测和最终演示，反馈应具体、有建设性，课件提到有用性和采纳情况。</p>
</div>
</div>
<p><strong>编者核对：</strong>当季课程说明的 Coursework 写作业测验 10 分钟，Paper Video 写视频 10–15 分钟，评分表仍简写 10 分钟。不要把本页预告当作最终时限。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 怎样读答疑表？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 10：Instructor Office Hours。怎样读答疑表？" /></figure>
<span lang="en">Instructor Office Hours</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>仅课件</span></div></header>
<div>
<h4 id="p10-title">怎样读答疑表？</h4>
<p>按周次、教师、日期时间和地点横读。截图第一周没有答疑；第二周举例，John Yang 在 9 月 28 日 10:00–11:00，Diyi Yang 在 9 月 29 日 11:30–12:30，两场地点不同。实际安排查当季日历，按太平洋时间区分线上、线下。</p>
</div>
</div>
</div>
</section>

**Diyi Yang：** 政策里最想强调的一点，是请大家用 AI 来学。先熟悉斯坦福的荣誉准则。上课尽量别开电脑，记笔记之类的需求除外，希望大家把注意力留给课堂。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 用 AI 学习，不把理解交出去"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 11：Course Policy。用 AI 学习，不把理解交出去" /></figure>
<span lang="en">Course Policy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">04:56</time></div></header>
<div>
<h4 id="p11-title">用 AI 学习，不把理解交出去</h4>
<p>尊重荣誉准则，鼓励用 AI 学习，课上尽量不用笔记本电脑。PDF 另列全季共 3 个自然日的宽限，互评和最终项目论文不能迟交。</p>
</div>
</div>
<p><strong>政策边界：</strong>当季说明允许用 AI 帮助解释、调试、批评设计。提交的代码必须能核验并讲明白；项目报告不得让 AI 代写。录像全屏版只列前三项，未展开迟交条款。</p>
</div>
</section>

有过自然语言处理或大模型方面的训练会有帮助。我们默认大家知道什么叫微调、预训练和对齐，这里不会从头教起。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 要带着哪些基础进来？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 12：Prerequisites and Compute。要带着哪些基础进来？" /></figure>
<span lang="en">Prerequisites and Compute</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">05:22</time></div></header>
<div>
<h4 id="p12-title">要带着哪些基础进来？</h4>
<p>推荐 CS 224N、224V、336 或相当背景。应能区分训练、开发、测试集，理解预训练、微调、对齐与提示。课件列两笔计算额度：Laude Institute 200 美元，Thinking Machines 250 美元。不是现金奖励。</p>
</div>
</div>
</div>
</section>

计算资源方面，感谢 Laude Institute 给每位同学 200 美元额度；另一笔 250 美元是给 Tinker 用的。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 候补同学还能看到什么？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 13：Enrollment and Waitlist。候补同学还能看到什么？" /></figure>
<span lang="en">Enrollment and Waitlist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>投影未核</span></div></header>
<div>
<h4 id="p13-title">候补同学还能看到什么？</h4>
<p>课件说开课时名额已满，前两周常有空位释放；投影片和录像会放到网上。能获取材料不代表已获得学分或选课名额。</p>
</div>
</div>
<p class="text-sm text-ink-2">05:55 从先修要求切回讲台，投影只露出空白一角，随后已见分布图。没有可辨的本页全屏或对应讲述，不能据此确定现场是否翻过。</p>
</div>
</section>

<h3 id="learning" tabindex="-1"><time class="recording">05:55</time>–07:41　作业做得更好，为什么还要单独测理解？</h3>

最后看两张图。先看上半张。用了 AI 和没用 AI 的学生，作业成绩差得很明显，前一组交出来的作业可真漂亮。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 作业往右，考试为什么往左？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 14：Homework Score vs. Exam Score。作业往右，考试为什么往左？" /></figure>
<span lang="en">Homework Score vs. Exam Score</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">06:02</time></div></header>
<div>
<h4 id="p14-title">作业往右，考试为什么往左？</h4>
<p>上图是作业，下图是考试。横轴把不用 AI 时的平均分定为 100，纵轴表示相应分数处学生的占比。灰线是从未使用者，浅色是使用前，深色是使用时。</p>
</div>
</div>
<p>图注标出 26,811 名 12–18 岁学生。深色的作业分布往高分移动，考试低分一侧却更宽。100 是参照均值而非满分，不能把两幅图当成同一张卷子，也不能推出每个学生都退步。</p>
</div>
</section>

现在把视线移到下半张。还是这批人，换成了考试。在用 AI 之前，分数比较集中在 100 附近。用了以后，低分那边多出不少人。现在经常能看到类似现象。

第二个例子来自 Anthropic。他们想知道，把写程序的一部分交给 AI，人的编程能力会怎样。左边看完成时间，确实短了一点。可看右边，测你掌握了多少，分数却显著下降。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 交得稍快，测验却明显更低"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 15：Coding Speed and Skill Formation。交得稍快，测验却明显更低" /></figure>
<span lang="en">Coding Speed and Skill Formation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">07:00</time></div></header>
<div>
<h4 id="p15-title">交得稍快，测验却明显更低</h4>
<p>蓝点为有 AI，橙点为无 AI。左图纵轴是用时：约 23 对 25 分钟，误差棒交叠，p = 0.391。右图是测验得分率，点约在 50% 和 65%，p = 0.010。两处差异的证据强度不同。</p>
</div>
</div>
<p><strong>编者核对研究报告：</strong>52 位不熟悉 Python 异步库 Trio 的开发者随机分组。报告正文给出的测验均值是 50% 对 67%，相差 17 个百分点，调试题差距最大；图上读数与报告文字略有差异。用时差没有达到统计显著。研究测的是刚学完的掌握程度，不是长期留存，也不是全自动编码智能体的对照试验。</p>
</div>
</section>

哪怕编码助手一口气交给你一千行程序，你到底读懂了多少？

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 你能独立说明刚才发生了什么吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 16：Use AI to Learn How to Learn。你能独立说明刚才发生了什么吗？" /></figure>
<span lang="en">Use AI to Learn How to Learn</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">07:25</time></div></header>
<div>
<h4 id="p16-title">你能独立说明刚才发生了什么吗？</h4>
<p>课件把问题交还给每个学生：这门课真正要积累的，是借助 AI 学习的方法。能交出产物和掌握产生它的过程，是两项不同的能力。</p>
</div>
</div>
</div>
</section>

所以我们希望你用 AI 学会怎么学习。最终这是你自己的 CS329Z。课程安排上还有什么要问的吗？

> **07:38 左右**　老师停下来等了一下，没有可辨认的学生问题，随后转入历史。

## 为什么有了语言模型，旧循环突然有了新用途？

<h3 id="history" tabindex="-1"><time class="recording">07:41</time>–10:20　从“会行动”到“会协商”，智能体比大模型早多久？</h3>

这堂课要让大家熟悉建在大模型上的循环，认得出里头几个关键部件。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 先带着一个问题看这段历史"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 17：Learning Objective · The Agent Loop。先带着一个问题看这段历史" /></figure>
<span lang="en">Learning Objective · The Agent Loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">07:46</time></div></header>
<div>
<h4 id="p17-title">先带着一个问题看这段历史</h4>
<p>安排一栏已经淡下去。今天不仅要认出模型外面有哪些部件，还要能从一次动作读到下一次决策，知道训练和评测为什么比单次问答困难。</p>
</div>
</div>
</div>
</section>

“智能体”这个词现在很热。它究竟从哪儿来？几十年来怎么一路走到这里？为什么碰到大语言模型，突然就流行开了？

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 机器人、模型、编程助手，哪一个算智能体？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 18：Agents。机器人、模型、编程助手，哪一个算智能体？" /></figure>
<span lang="en">Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">08:02</time></div></header>
<div>
<h4 id="p18-title">机器人、模型、编程助手，哪一个算智能体？</h4>
<p>左边是具身机器人和 Gemini、Cursor、Codex、Claude 等标识；右边把动态的彩色波形与处理文件、安排任务的界面放在一起。外观差别很大，单看界面不能确定由谁选下一步。</p>
</div>
</div>
<p class="text-sm text-ink-2">右上的彩色图在动；到 <time class="recording">08:09</time>，右下方出现文件和任务界面。这是页内画面变化，没有另外演示现场操作。</p>
</div>
</section>

从字面说，agent 就是行动者。追到人工智能文献，老师举了 1973 年的一篇论文。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 先有能接消息、作响应的软件实体"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 19：History of Agents · Before 1990。先有能接消息、作响应的软件实体" /></figure>
<span lang="en">History of Agents · Before 1990</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">08:18</time></div></header>
<div>
<h4 id="p19-title">先有能接消息、作响应的软件实体</h4>
<p>课件从拉丁语 <em>agens</em> 讲起，意指做出行动的主体。下方是 Hewitt、Bishop、Steiger 的 1973 年 ACTOR 论文：一个参与者等待消息，再依消息行动。这里追溯的是观念，不是今天的大模型实现。</p>
</div>
</div>
<p><strong>版本差异：</strong>课件写英语词源为 15 世纪晚期，英文课堂面板给出 14 世纪晚期。两处年代不一；本讲用得到的是“行动者”这个含义。</p>
</div>
</section>

这里每个 actor 都是主动的软件实体。它先等消息，消息来了就作出相应动作。让一段软件自己行动，实在不是什么最近才有的念头。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 从一个行动者到许多行动者"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 20：Contract Net · The Society of Mind。从一个行动者到许多行动者" /></figure>
<span lang="en">Contract Net · The Society of Mind</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">09:07</time></div></header>
<div>
<h4 id="p20-title">从一个行动者到许多行动者</h4>
<p>1980 年的合同网协议关心任务怎样在不同参与者之间协商、分派；1986 年 Minsky 的《心智社会》把复杂心智活动理解为许多简单部分协作的结果。前者讲分工机制，后者是组织心智的解释。</p>
</div>
</div>
<p class="text-sm text-ink-2">合同网先出现；<time class="recording">09:20</time> 多出心智社会一行，<time class="recording">09:21</time> 右侧加上书封。</p>
</div>
</section>

再往后，已经有人在想：一件任务来了，几个参与者怎么分，怎么谈由谁来做？再看《心智社会》，许多小的行动者一起完成一件事。这不就是今天我们说的多智能体编排的一种早期想法吗？

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 用什么特征认出智能体？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 21：History of Agents · The 1990s。用什么特征认出智能体？" /></figure>
<span lang="en">History of Agents · The 1990s</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">09:39</time></div></header>
<div>
<h4 id="p21-title">用什么特征认出智能体？</h4>
<p>左边是 Pattie Maes 关于设计自主智能体的著作。中间 Wooldridge 和 Jennings 用四个维度描述它：自主性、社交能力、反应性、主动性。右边 Russell 与 Norvig 的定义更宽：靠传感器感知环境，通过执行器影响环境。</p>
</div>
</div>
</div>
</section>

九十年代，越来越多软件系统被看作智能体。有人想从自主、社交、反应、主动这几个特性下定义。更多人可能熟悉教材那个说法：只要能从环境得到感知，又有办法把动作施加回去，就落在这个很宽的定义里。

<h3 id="rl" tabindex="-1"><time class="recording">10:20</time>–12:15　游戏能打赢，为什么还要换底座？</h3>

上过强化学习课的同学大概很熟悉这张图。智能体在环境里做了一个动作，收到反馈。到了新状态，结合得到的奖励，再决定往哪儿走。来回画几遍，这就是经典的智能体—环境循环。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 强化学习把动作接到反馈上"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 22：History of Agents · The RL Era。强化学习把动作接到反馈上" /></figure>
<span lang="en">History of Agents · The RL Era</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">10:21</time></div></header>
<div>
<h4 id="p22-title">强化学习把动作接到反馈上</h4>
<p>左图里智能体发出动作，环境返回状态和奖励，下一次选择又受它们影响。右边以 Atari 为例，深度 Q 网络（DQN）把游戏画面处理成各可选动作的价值估计；下面是围棋和 Dota 2 的代表系统。</p>
</div>
</div>
<p>奖励回答“这次做得怎样”，状态描述“现在到了哪里”。两者不是同一个量，图中也没有要求自然语言解释。</p>
<p class="text-sm text-ink-2">先看状态、动作、奖励。<time class="recording">10:51</time> 出现右侧游戏网络，<time class="recording">11:12</time> 下方才加入 AlphaGo 和 OpenAI Five。</p>
</div>
</section>

这里的 DQN 是深度 Q 网络。早先 DeepMind 把它用在游戏上，后来 AlphaGo 和 OpenAI Five 又让大家看到，类似思路能在围棋、Dota 2 这样的项目上达到极高水平。它们当然也是智能体。限制在于，往往是为某一项特定任务训练出来的。

换成大语言模型，先让人眼前一亮的是上下文学习。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 不更新权重也能换任务"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 23：The LLM Era · In-context Learning。不更新权重也能换任务" /></figure>
<span lang="en">The LLM Era · In-context Learning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">11:39</time></div></header>
<div>
<h4 id="p23-title">不更新权重也能换任务</h4>
<p>左图给出 Transformer 架构背景；右图在任务说明之后放几对英法词组，如 sea otter 对 loutre de mer，再留一个 cheese 让模型续写。这是少样本上下文学习：本次输入中有示范，推理时不做梯度更新。</p>
</div>
</div>
</div>
</section>

以 GPT-3 为例，我说要做翻译，再给它几对例子，它就能照着那个样子做新的题。整个过程不必像重新训练一个专用系统那样更新梯度。

<h3 id="precursors" tabindex="-1"><time class="recording">12:15</time>–14:07　能列出步骤，还缺哪块拼图？</h3>

提示能做的不只是在当下教会模型一种新任务。让它一步一步处理问题，很多时候比直接猜答案更准。另一件同样重要的事是：碰到自己做不了的，可以把它交出去。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 把题目算下去，或把问题送出去"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 24：Reasoning and Tool Use。把题目算下去，或把问题送出去" /></figure>
<span lang="en">Reasoning and Tool Use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">12:18</time></div></header>
<div>
<h4 id="p24-title">把题目算下去，或把问题送出去</h4>
<p>左侧先用网球示范多步运算，再算食堂的苹果：原有 23 个，用去 20 个，又买 6 个，余 9 个。中间叠上的 WebGPT 标题强调查网页补事实。</p>
</div>
</div>
<p>右侧 MRKL 把输入送到语言模型和适配层，再交给天气、汇率、百科、日历、数据库或计算器等专家处理，结果回到语言模型组织输出。关键选择是这一步在模型内推，还是借外部能力完成。</p>
<p class="text-sm text-ink-2">先看算术示范，<time class="recording">12:51</time> 叠上浏览器标题；切过讲台后，<time class="recording">13:16</time> 已能看见右侧的专家路由图。</p>
</div>
</section>

比如 OpenAI 的 WebGPT，给模型一个浏览器，它就不必把回答的依据全押在参数记忆里。后来很多浏览器智能体都沿着这条路走。

还有一种早期设计叫 MRKL。它先得认出请求应该交给哪位专家。问天气，就考虑天气 API；写程序呢，也许可以交给 Python 工具。到这里，两块拼图都在了：模型可以分步推理，也有办法借工具行动。

<h3 id="emergence" tabindex="-1"><time class="recording">14:07</time>–16:25　为什么有工具之后还需要 ReAct？</h3>

把时间线拉近。2022 年提出的 ReAct，名字就是把 Reason 和 Act 放在一起。它和想完一遍、给出答案的办法不同：先想接下来做什么，做一次，看发生了什么，再拿这个结果决定下一步。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 五个时间点解决的是五件不同的事"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 25：The Emergence of “Agents”。五个时间点解决的是五件不同的事" /></figure>
<span lang="en">The Emergence of “Agents”</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">14:08</time></div></header>
<div>
<h4 id="p25-title">五个时间点解决的是五件不同的事</h4>
<p>2022 年 10 月的 ReAct 把推理和行动交替起来；11 月 30 日的 ChatGPT 普及对话；2023 年 3 月 14 日的 GPT-4 加强底座。接下来是 3 月 28 日的 BabyAGI 和 3 月 30 日的 AutoGPT。</p>
</div>
</div>
<p>左图一行行记录找东西时的行动与观察。中间的 BabyAGI 把任务排成队列，执行一个，再根据结果添任务、重新排优先级。最右侧的 AutoGPT 则尝试连接搜索、文件等工具，减少每步都得人来提示的需要。</p>
<p class="text-sm text-ink-2"><time class="recording">13:53</time> 讲台后已露出 ReAct 轨迹；全屏先只列这一项，<time class="recording">14:44</time> 加 ChatGPT，<time class="recording">14:56</time> 加 GPT-4，切过讲台后 <time class="recording">15:18</time> 已见 BabyAGI，<time class="recording">15:22</time> 再加 AutoGPT。</p>
</div>
</section>

随后 ChatGPT 上线，短时间里数以百万计的人开始每天和语言模型对话。为什么还要在这里标 GPT-4？因为智能体很依赖底座能不能听懂一长串指令，能不能把计划做得靠谱些。

很快就有两个开源项目改变了大家的想象。给 BabyAGI 一个目标，它自己列任务，边做边补；两天后出现的 AutoGPT 试着把 GPT-4 接上网页搜索和文件系统，不必等你每回都敲下一句。回头看，想法很超前，实际效果都不算好。可大家从此开始谈论这种可能，“agent”也渐渐成了日常用语。

<h3 id="capability" tabindex="-1"><time class="recording">16:25</time>–19:10　基础模型和完整系统，进步要看同一张图吗？</h3>

先分开看。只看 GPT-3、GPT-4、GPT-5 这几代底座，很多题集上的进步已经很大。拿 MMLU 来说，老师指着曲线上标的 43% 举例。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 基础模型变强，为什么考题也换了？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 26：Model Capability。基础模型变强，为什么考题也换了？" /></figure>
<span lang="en">Model Capability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">16:38</time></div></header>
<div>
<h4 id="p26-title">基础模型变强，为什么考题也换了？</h4>
<p>横轴是年代和模型代际，纵轴是正确率。左半从 GPT-3 到 GPT-4，MMLU 从约 44% 到约 87%，差约 <strong>43 个百分点</strong>，并非把 44% 乘以 1.43。另三条标出的增幅为 HumanEval 67、TruthfulQA 40、MATH 37 个百分点。</p>
</div>
</div>
<p>右半改看难题：GPQA Diamond、MATH Level 5、模拟 AIME 24–25，分别标出约 55、75、84 个百分点的提升。起点和题集已变，不能把两侧同色或邻近的点拼成同一场考试。</p>
</div>
</section>

为什么右半边有些老题不见了？做得接近满分时，再进步一点，原来的考试也很难分出来。于是换成 GPQA 一类难问答，再找更难的数学题。底座进步对智能体有好处：推理出错、凭空捏造的机会可能减少，也有希望处理更长的任务。

再看把模型接进系统之后。SWE-bench Verified 图里，2025 年初还在三成左右，往后一年多，靠前的成绩已经很高了。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 榜单在上升，同一模型多花钱也会变强吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 27：Agentic Capability。榜单在上升，同一模型多花钱也会变强吗？" /></figure>
<span lang="en">Agentic Capability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">17:51</time></div></header>
<div>
<h4 id="p27-title">榜单在上升，同一模型多花钱也会变强吗？</h4>
<p>左图用时间作横轴，纵轴是解决 12 个开源 Python 仓库问题的 SWE-bench Verified 正确率。不同颜色分机构，24 个结果呈阶梯状上升，早期约三成，后段有点超过八成。</p>
</div>
</div>
<p>右边两图横轴改为 API 费用，纵轴是正确率。上图 OSWorld 2.0 Offline 测电脑操作，下图 Terminal-Bench 4.0 测终端任务。蓝星是 GPT-6 Astra，蓝圆点是 GPT-5.6 Sol；橙色点是不同 Claude 系统。同一条线可以向右上方走，也可能变平或回落。<strong>同模型多算一点</strong>和<strong>在相近花费下换模型</strong>不是一个比较。</p>
<p class="text-sm text-ink-2"><time class="recording">17:51</time> 先显示左图，<time class="recording">18:20</time> 加上右上图，<time class="recording">18:21</time> 才有右下图。</p>
</div>
</section>

右边这两张是电脑操作和命令行任务。请注意，大家越来越关心的不只是能做到什么，还关心做到这个水平花了多少代价。所以现在不少图里，价格和正确率会一起出现。

走过这段历史，下面就该拆开一个智能体了。继续之前，有没有问题？

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 下一步：打开系统看里面"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 28：Lecture Overview · Agent Architectures。下一步：打开系统看里面" /></figure>
<span lang="en">Lecture Overview · Agent Architectures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">19:04</time></div></header>
<div>
<h4 id="p28-title">下一步：打开系统看里面</h4>
<p>历史一栏也变淡了。现在把一个已经会做事的系统拆开，辨认模型、计划、记忆、工具和环境；后面再把它们串回产品。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-saturation" tabindex="-1"><time class="recording">19:10</time>–20:00　问答：是题集饱和，还是模型快到头了？</h3>

**同学：** 模型的能力会不会再过几年就饱和？还是说还能再发展十年左右？

**杨老师：** 你问的是能力究竟还会不会继续涨。具体时间很难估，今天两三个月就会发生不少事情。最近有个很有意思的方向叫递归自我改进，简称 RSI，在处理开放的数学问题等任务时出现了一些有趣的现象。我个人觉得它可能让这个过程加速。究竟会怎样，还得看。

<h3 id="qa-price" tabindex="-1"><time class="recording">20:00</time>–21:44　问答：多付 API 费用，买到的是更强的模型吗？</h3>

**同学：** 能回上一张吗？看 Terminal-Bench 那一栏，为什么 GPT-5.6 在支出少的时候分数很低，花得越多正确率就上去了？新一代又为什么高那么多，是算法改进，还是模型更大了？

> **20:06 回翻**　画面回到[按费用读的两张曲线](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p27)。学生说的模型名在英文面板及转载字幕中不够准确，这里按图例区分 Sol 与 Astra。20:56 又从讲台切回这两张图。

**杨老师：** 这里先拆成两个问题。一个是价格。API 费用和这趟处理了多少词元很有关系。让模型多想一会儿，常常能把表现再往上推一点。请注意，我说的是一般趋势。

另一个问题是新模型怎么超过旧模型的。原因可能有很多。后面谈开放权重、开放程度和专有模型时会再讲。现实是我们很少知道它具体怎么训练：数据更好，蒸馏做得更好，还是另有原因？从这里不能确定。

## 拆开一轮行动，找出决定下一步的证据

<h3 id="pepper" tabindex="-1"><time class="recording">21:44</time>–23:16　从一行“我去找找”能辨认出什么？</h3>

智能体的历史很长，大模型让它发展得特别快。接下来我们说的主要就是这种以大模型为核心的系统。21:45 投影先回到[架构提纲](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p28)。接着回到刚才时间线上那个 ReAct 的小例子：找出胡椒瓶，把它放到指定位置。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 一次找胡椒瓶的记录，怎样读出五个部件？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 29：Anatomy of an Agent。一次找胡椒瓶的记录，怎样读出五个部件？" /></figure>
<span lang="en">Anatomy of an Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">22:02</time></div></header>
<div>
<h4 id="p29-title">一次找胡椒瓶的记录，怎样读出五个部件？</h4>
<p>先把“可能在柜子或台面”当作计划。到 1 号柜只看见花瓶；到 3 号台面才见到胡椒瓶。拿起后去 1 号抽屉，发现关着，打开再放入。最后的绿色行是<strong>环境确认放置</strong>，不是计划本身。</p>
</div>
</div>
<p>右边依次把生成这些选择的模型叫作核心，把 Think 对应到规划推理，到目前为止的轨迹对应到记忆，外部动作 Act 对应到工具，观察 Obs 对应到环境。图中也把内部思考写进动作序列，不等于每行都在改变外界。</p><p><strong>文字差异：</strong>22:14 左右，英文面板写 jar，转载中文也作“罐子”；左图从第 8 步的打算到第 11 步的结果都写 drawer 1。复盘具体动作以图中的抽屉为准。</p>
<p class="text-sm text-ink-2"><time class="recording">21:45</time> 先回到提纲，<time class="recording">21:49</time> 投影短暂闪过这条轨迹，<time class="recording">21:50</time> 又回到提纲。全屏时先读左栏；右栏依次显出核心（<time class="recording">22:27</time>）、规划（<time class="recording">22:40</time>）、记忆（<time class="recording">22:43</time>）、工具（<time class="recording">22:51</time>）和环境（<time class="recording">23:00</time>）。</p>
</div>
</section>

从右边往下读。底下有个基础模型在作判断。还没动身，先说胡椒瓶可能在哪些柜子里，这就是规划。再往后，此前走过的步骤都积累下来，成了记忆。

走到一号柜、把胡椒瓶拿起来，这些才是向外发出的动作。每做一步，眼前看见的东西可能不同；这些观察来自环境。就这么短的一段记录，已经能拆出五个部分。下面逐个看。

<h3 id="loop" tabindex="-1"><time class="recording">23:16</time>–26:49　核心很强，为什么还要接上别的部件？</h3>

我先画一个概念框架。箭头朝哪边画，不用看得太死。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把一次行动接回下一轮判断"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 30：Agents: Key Components。把一次行动接回下一轮判断" /></figure>
<span lang="en">Agents: Key Components</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">23:20</time></div></header>
<div>
<h4 id="p30-title">把一次行动接回下一轮判断</h4>
<p>中间的语言模型要用上方的规划和记忆，下面是检索、计算器、代码、搜索与文件操作等工具。底行把动作分成调用工具、交互、回复用户。右侧才是外部世界，包括桌面系统、浏览器、手机应用、游戏和数据库。</p>
</div>
</div>
<p>从底部追踪“做”：动作送到环境。从右边追踪“看”：观察回到核心，才能据此更新计划。回复用户也是动作，但和真正写进文件或数据库的效果不同。这是一张部件关系图，不是一套强制规定的程序调用顺序。</p>
<p class="text-sm text-ink-2">从核心开始。穿插讲台镜头，依次能见规划（<time class="recording">23:57</time>）、记忆（<time class="recording">24:19</time>）和工具（<time class="recording">24:35</time>）。<time class="recording">25:01</time>、<time class="recording">25:38</time> 再看到工具栏，<time class="recording">25:46</time> 补动作，<time class="recording">25:59</time> 加环境和来回箭头。</p>
</div>
</section>

最底下有语言模型。一般来说，底座强一些，智能体也更有希望做得好。于是就有个大家一直在争的问题：该把力气花在专门训练智能体上，还是把模型周围那套运行程序，也就是 harness，改好一些？

大任务不能总指望一下做完。先拆小，有时还要分给别的智能体，也可以专门设计一些环节来改进推理。再想一个跑了两个多小时的任务：如果不知道前面干过什么，这时候凭什么作下一次判断？这就是记忆要解决的事。

模型能解很难的数学题，问它“今天 CS329Z 在校园哪间教室上”，它未必知道，我们的系统也不一定答得出。给它工具就不同了。教室可以去学校网站找，今天斯坦福的天气可以查正式的气象资料。甚至有段时间，GPT-4 已经让人很惊讶，却还会在三位数乘三位数上栽跟头。计算器就很适合接手这一步。

工具使行动更有依据、更一致。调工具、跟人交互、回复用户，都可以叫动作。别忘了图的右边：智能体在环境里观察，再向环境施加动作。现在才看得到整副骨架。

从一个扩到好几个智能体可以；只留一个，也能把每个框的配置分别调一调。后面专门讲运行框架和优化，就是为了找到能够一起工作的组合。

<h3 id="definitions" tabindex="-1"><time class="recording">26:49</time>–27:58　大家画的图不一样，真的在讲不同系统吗？</h3>

研究者给同一件事起了不少名字。“什么才算智能体”“什么才叫有智能体特征的系统”，以前争了很久。这里不争边界，找一找几种说法共同留下了哪些零件。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 换一套词，能找到同一条回路吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 31：Similar Definitions of Agents。换一套词，能找到同一条回路吗？" /></figure>
<span lang="en">Similar Definitions of Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">27:16</time></div></header>
<div>
<h4 id="p31-title">换一套词，能找到同一条回路吗？</h4>
<p>Weng 的图把中心连到工具、记忆、规划、行动：短期与长期记忆分开，规划可以用反思和分解。认知语言智能体图把读记忆叫检索、写记忆叫学习，内部还有推理与决策，外部仍是一对观察和行动。</p>
</div>
</div>
<p>这里的“学习”可以指写下一段可供将来检索的经验，不能只凭这个词断定更新过神经网络参数。</p>
</div>
</section>

左边是 2023 年一位 OpenAI 研究者的整理，里面有工具、记忆、计划、动作。右边是认知语言智能体。想从记忆里读东西，它叫检索；要往里写，它又讲学习，旁边也有推理。说法不一样，合起来都是让语言模型在环境里一轮轮地思考、记住、用工具、行动。

<h3 id="reasoning" tabindex="-1"><time class="recording">27:58</time>–29:37　一段写出来的推理，能告诉我们多少？</h3>

回到那张组件图，先看规划和推理。说一个语言模型会推理，究竟是什么意思？它对智能体又有什么用？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 先看左上角：怎样从大目标挑出眼前这一步？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 32：Planning and Reasoning。先看左上角：怎样从大目标挑出眼前这一步？" /></figure>
<span lang="en">Planning and Reasoning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">28:08</time></div></header>
<div>
<h4 id="p32-title">先看左上角：怎样从大目标挑出眼前这一步？</h4>
<p>红框落在规划与推理。当前观察、已有记忆都可以作为判断依据，判断结果可以改变内部计划，也可以引向工具。这里工具示例还列出读写记忆，说明部件可以相互调用。</p>
</div>
</div>
<p class="text-sm text-ink-2">最初还没有红框，<time class="recording">28:10</time> 才标出规划。</p>
</div>
</section>

拿人来类比有争议。AI 的推理和人的推理是不是一回事，今天也不打算在这里辩完。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 人的心智、模型的文字、系统的状态"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 33：Reasoning and Planning。人的心智、模型的文字、系统的状态" /></figure>
<span lang="en">Reasoning and Planning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">28:25</time></div></header>
<div>
<h4 id="p33-title">人的心智、模型的文字、系统的状态</h4>
<p>对人，推理可以是演绎、类比或规划；对语言模型，可观察的是模仿某些思维活动的中间生成；对智能体，内部动作能更新它自己的状态。图上通向外界的箭头是行动，返回的箭头是观察。</p>
</div>
</div>
<p>示例一假设梨的密度约为每立方厘米 0.6 克，比水小，因而判断它不会沉下去。示例二先把 1943 年 6 月 1 日的音乐会推迟一天，再从 6 月 2 日往前数十天，得到 5 月 23 日。两段文字都可供检查，不能据此断定模型内部一定按同样的步骤算过。</p>
<p class="text-sm text-ink-2">开头只有人的推理和行动、观察箭头；<time class="recording">28:59</time> 补入另外两种视角与两道例题。</p>
</div>
</section>

人会演绎、类比、安排计划。谈语言模型，我们常把它在给答案之前生成的那些中间文字，叫作思维链，也常把这称为推理。我要特别提醒一句：**写出来的过程未必忠实反映模型内部发生的事。** 对智能体来说，可以更具体些，把会更新自身状态的内部动作称作推理。

<h3 id="salt" tabindex="-1"><time class="recording">29:37</time>–31:04　为什么两步都看得见，连起来却看不懂？</h3>

想象你在看一个做菜的智能体。它此刻发现盐用光了，下一步向右转。只给我看这两行，我也要问：怎么就往右转了？从一种观察到一个动作，中间可能隔着太多选择。要审计，要改进，都很费劲。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 盐用完了，为什么往右转？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 34：Why Is Reasoning Helpful for Agents?。盐用完了，为什么往右转？" /></figure>
<span lang="en">Why Is Reasoning Helpful for Agents?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">29:37</time></div></header>
<div>
<h4 id="p34-title">盐用完了，为什么往右转？</h4>
<p>在时刻 t 看到盐没有了，紧接着却向右转；到下一时刻看见柜子和桌子，再打开柜子。只读动作，看不出联系。绿色框补出中间假设：这道菜要咸味，可以换酱油，酱油应在右侧柜中。</p>
</div>
</div>
<p>可迁移的是“缺少原料时找功能相近的替代品”；“右边有酱油”只是这个厨房里的猜测，要靠打开柜子检查。前者帮助泛化，后者暴露出人可以检查、纠偏的判断。</p>
<p class="text-sm text-ink-2">观察和动作先出现，<time class="recording">30:14</time> 才填进绿色框和右侧的两点理由。</p>
</div>
</section>

现在读绿色框。这道菜得有咸味，盐没有，找个代替的东西，比如酱油。酱油应该在右手边的柜子里。到这里，转身就好理解了。

这么做有两个好处。换到相似的新场景，这套想法也许还能用，这是泛化。还有对齐：你看得见它为什么这样做，就能判断这个理由合不合你的意。

<h3 id="apple" tabindex="-1"><time class="recording">31:04</time>–33:14　解释得像模像样，怎么还是答错了？</h3>

要看清 ReAct 为什么有时能赢过普通提示，拿 HotpotQA 的一道题来试试。你需要先找出 Apple Remote 原本控制的程序，再找能控制同一程序的另一种设备。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 推理链从哪一句开始走偏？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 35：Reasoning without Acting。推理链从哪一句开始走偏？" /></figure>
<span lang="en">Reasoning without Acting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">31:11</time></div></header>
<div>
<h4 id="p35-title">推理链从哪一句开始走偏？</h4>
<p>题目问：Apple Remote 最初为控制哪个程序而设计？除了它，还有什么能控制那个程序？直接答 iPod 不对。仅用思维链时，第一跳就认定目标是 Apple TV，于是沿着错误对象列出 iPhone、iPad 和 iPod Touch。后面的解释再连贯也救不回前提。</p>
</div>
</div>
<p class="text-sm text-ink-2">先留题面，<time class="recording">31:12</time> 出直接回答，<time class="recording">31:14</time> 再给带推理的错答。</p>
</div>
</section>

直接问，没答对。只让它一步一步推，也错了。第二种失败更危险：读起来很能说服你，偏偏出发点就不对。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 查不到 Front Row，就得放弃吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 36：ReAct · Reasoning with Acting。查不到 Front Row，就得放弃吗？" /></figure>
<span lang="en">ReAct · Reasoning with Acting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">31:40</time></div></header>
<div>
<h4 id="p36-title">查不到 Front Row，就得放弃吗？</h4>
<p>第一次检索 Apple Remote，读到原目标是媒体中心程序 Front Row。第二次直接搜 Front Row 没有精确命中，返回几个近似标题，其中有 <em>Front Row (software)</em>。</p>
</div>
</div>
<p>第三次用消歧后的标题再查，条目说明也能用键盘功能键控制。第四步才提交“键盘功能键”。第二次没找到本身就是有用的观察：它改变了下一条检索请求。</p>
<p class="text-sm text-ink-2">先是空框；<time class="recording">31:48</time> 查遥控器，<time class="recording">32:06</time> 出现近似标题列表，<time class="recording">32:33</time> 查到软件条目，<time class="recording">32:45</time> 才补全最终回答。</p>
</div>
</section>

这次，想法先引出一个动作：问题里提到了 Apple Remote，就去查它。百科返回很长一段描述，从里头挑出要紧的线索，原来是 Front Row。好，下一步应该查什么控制 Front Row。

但搜这个名字，可能没有想要的那个条目。怎么办？看看给出的其他标题，认出需要的是软件，再用更准确的名字搜。等有了答案，才结束任务。

这里，推理在决定怎么行动，遇到不顺还会调整行动；行动又带回本来没有的知识，让下一次推理有据可依。这段轨迹看起来直观，能解释，也有不少可以核查的事实。

<h3 id="errors" tabindex="-1"><time class="recording">33:14</time>–34:54　怎样知道是“会想”有用，还是“会查”有用？</h3>

把思维链当作一个简单对照，再往表里看。和只行动的 Act 相比，ReAct 在这两个任务上都占优。光看总分还不够，我们把失败拆细些。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · ReAct 赢了谁？“幻觉 0%”的分母是什么？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 37：Comparing ReAct with CoT and SC。ReAct 赢了谁？“幻觉 0%”的分母是什么？" /></figure>
<span lang="en">Comparing ReAct with CoT and SC</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">33:14</time></div></header>
<div>
<h4 id="p37-title">ReAct 赢了谁？“幻觉 0%”的分母是什么？</h4>
<p>上表是两个不同任务。HotpotQA 看答案精确匹配（EM），FEVER 看判断准确率。只行动的 Act 加进推理成为 ReAct，两列都提高；但单独的 ReAct 在 HotpotQA 仍低于只推理的 CoT。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">提示或系统</th><th scope="col">HotpotQA · EM（%）</th><th scope="col">FEVER · 准确率（%）</th></tr></thead>
<tbody>
<tr><td>直接回答</td><td>28.7</td><td>57.1</td></tr>
<tr><td>CoT</td><td>29.4</td><td>56.3</td></tr>
<tr><td>CoT 加自洽投票（SC）</td><td>33.4</td><td>60.4</td></tr>
<tr><td>Act</td><td>25.7</td><td>58.9</td></tr>
<tr><td>ReAct</td><td>27.4</td><td>60.9</td></tr>
<tr><td>CoT-SC → ReAct</td><td>34.2</td><td>64.6</td></tr>
<tr><td>ReAct → CoT-SC</td><td>35.1</td><td>62.0</td></tr>
<tr><td>课件列出的监督学习最佳结果</td><td>67.5</td><td>89.5</td></tr>
</tbody>
</table>
<p>两个组合的箭头表示调用先后。两列最高的提示组合并不相同。下表换成抽查轨迹的归因，先分成功、失败，再在各组内计比例。</p>
<table>
<thead><tr><th scope="col">组别与判据</th><th scope="col">ReAct</th><th scope="col">CoT</th></tr></thead>
<tbody>
<tr><td>成功：推理与事实均正确</td><td>94%</td><td>86%</td></tr>
<tr><td>成功：过程含编造，但最终答对</td><td>6%</td><td>14%</td></tr>
<tr><td>失败：推理出错或反复打转</td><td>47%</td><td>16%</td></tr>
<tr><td>失败：检索为空或无用</td><td>23%</td><td>不适用</td></tr>
<tr><td>失败：虚构推理或事实</td><td>0%</td><td>56%</td></tr>
<tr><td>失败：预测合理但标签匹配有歧义</td><td>29%</td><td>28%</td></tr>
</tbody>
</table>
<p>ReAct 的失败归因加起来约 99%，表中给的是取整值。0% 只是这批失败样本中的一格；看成功组，仍有 6% 过程出了问题。它既不是全系统零幻觉的证明，也不是说剩下 100% 都推理正确。</p>
<p class="text-sm text-ink-2">先看上表和第一条比较结论，<time class="recording">33:29</time> 才加下方失败分析；<time class="recording">34:17</time> 又切回这张全屏表。</p>
</div>
</section>

看推理出错这一行，ReAct 的比例其实很高。检索结果出问题也占不少，CoT 根本没有搜索步骤，所以这一列没法对着比。再看编造推理或事实这一行，ReAct 是 0，CoT 却有 56%。对不少提示方法来说，幻觉确实是个大麻烦；把推理和行动接起来，有机会缓解它。

表里的 SC 是什么？就是自洽性。这个技巧很直观。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 让不同解法投票，票投给谁？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 38：Self-Consistency。让不同解法投票，票投给谁？" /></figure>
<span lang="en">Self-Consistency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">34:23</time></div></header>
<div>
<h4 id="p38-title">让不同解法投票，票投给谁？</h4>
<p>每天 16 枚蛋，早餐吃 3 枚，做点心用 4 枚，余下每枚卖 2 美元。单路贪心解码把用掉的 7 枚拿去算收入，答 14 美元。下方采样三条路径，答案为 18、26、18，最终选 18。</p>
</div>
</div>
<p>核算是 (16 − 3 − 4) × 2 = 18。两条正确路径可以合并扣除，也可以分开扣除；汇总的是最终答案，不要求中间文字相同。若多条路共用一个错误前提，票多并不能纠正它。</p>
</div>
</section>

照样给思维链提示，但不要只拿一个推理结果。多走几条不同的路，最后看哪个答案出现得最一致。可以把它理解为在结果上投一次多数票。

<h3 id="reflection" tabindex="-1"><time class="recording">34:54</time>–36:54　上一轮的失败，怎样才能改变下一次行动？</h3>

自洽性之后，改进推理的工作越来越多。一个很有代表性的办法叫 Reflexion，用自然语言把收到的反馈变成下一次能看的提示。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 为什么把一次失败写成一句提示？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 39：Reflexion · Natural Language Feedback。为什么把一次失败写成一句提示？" /></figure>
<span lang="en">Reflexion · Natural Language Feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">34:57</time></div></header>
<div>
<h4 id="p39-title">为什么把一次失败写成一句提示？</h4>
<p>左图里执行者产出本轮轨迹，评价器据此给反馈。反思模块把反馈和轨迹提炼成文字经验，留给下次执行。短期保留“这一次发生了什么”，长期保留“下次该注意什么”。</p>
</div>
</div>
<p>右边按任务、轨迹、评价、反思、下一次尝试往下读。拿锅时对第一个炉头操作没有结果，反思后换查第二个；括号程序只数左右数量，测试暴露它没管先后次序，于是新方案要检查顺序。两例中有用的都不是泛泛一句“上次错了”。</p>
<p class="text-sm text-ink-2">先看左图的循环，<time class="recording">35:52</time> 加入拿锅的实例，<time class="recording">35:53</time> 再加程序例子。</p>
</div>
</section>

从左图走一遍。刚生成的这段轨迹先算短期记忆。把它交给评价器，问这一次做对了没有。再根据反馈反思。把反思写下来的内容和先前的经验凑在一起，执行者下一次看见的上下文就变了，做出的选择也可能跟着变。

再看右边。评价之后，模型会试着解释这一次为什么错，为什么拿到了这个反馈。真正值得留下来的，是能改变下一次尝试的经验。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 重试次数变多，哪类失败减少了？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 40：Reflexion · ALFWorld Trials。重试次数变多，哪类失败减少了？" /></figure>
<span lang="en">Reflexion · ALFWorld Trials</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">36:11</time></div></header>
<div>
<h4 id="p40-title">重试次数变多，哪类失败减少了？</h4>
<p>左图横轴是试次编号，纵轴为解出的环境比例，起点刻度是 0.5。三条线从约 0.63 起；灰色 ReAct 在第 6–7 轮附近到约 0.75，之后没有画点。带反思的启发式版和 GPT 版第 10 轮分别约为 0.97 和 0.94。</p>
</div>
</div>
<p>右图标题也写成功率，但图例画的是错误，纵轴从 0 到 0.5。橙线所示的带反思幻觉占比由约 0.32 降至 0.03 左右，紫色低效规划接近零；灰色虚线是相应的不反思对照。两图同一高度不代表同一数值，右图越低越好。</p>
</div>
</section>

一大段失败记录未必得原样再读一遍。把它归纳成有关的经验、判断标准，或者能提醒自己的信号，下次就用得上。左边同只有 ReAct 的那条线比，带反思的版本做得好不少。右边看幻觉这一项，也降了很多。

## 同学追问：看起来像“学会了”，究竟改了什么？

<h3 id="qa-prompt" tabindex="-1"><time class="recording">36:54</time>–37:37　问答：反思是怎样装进模型的？</h3>

**同学：** 这种行为是写在给模型的提示里的，还是用微调或别的训练步骤放进权重里的？

**杨老师：** 刚才讲的 Reflexion，还有许多类似的自我反思方法，都不涉及微调或梯度更新。大部分是用提示来实现的。

> **37:24 回翻**　又看到[反思模块和两条任务轨迹](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p39)。看文字经验回到执行者的那条线。

读论文可能会碰到“强化”这个词。这里是靠反思提示影响后续行为，不是做了一轮强化学习的权重更新。

<h3 id="qa-zero" tabindex="-1"><time class="recording">37:37</time>–38:26　问答：推理错误那么多，幻觉怎么会是零？</h3>

**同学：** 刚才比较 ReAct 和思维链时，表里 ReAct 的幻觉是零。但推理错误还挺多的。为什么不矛盾？怎么区分这两类？

> **37:44 回翻**　重新看[错误分类表](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p37)，38:25 又短暂切回这张全屏表格。

**杨老师：** 做错有很多种原因。可能是给定的标签有歧义，也可能是该拿的工具、该找的信息都对，但你得在现在这个上下文里解释之前发生了什么，这件事本身就可能做错。没凭空编出一条事实，也会推出错误结论。

**同学确认：** 那后一种归到推理错误？

**杨老师：** 对，是推理错误。

<h3 id="qa-loop" tabindex="-1"><time class="recording">38:26</time>–39:33　问答：ReAct 就是能查资料的思维链吗？</h3>

**同学：** 两者用的推理办法大致一样，区别主要是 ReAct 还能行动、观察？思维链只是提示，难以再……自己的工作？

> **38:40 回翻**　讲台后方从比较表切回[Apple Remote 的检索轨迹](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p36)。英文面板在提问末尾缺词，以下按能核实的意思整理。

**杨老师：** 过两周会细讲推理模块。在这里，思维链是给一次提示、走一遍生成。ReAct 可以想一想，看观察，做动作，再看结果，再想，再行动。多走几步，就有机会修改先前的错误，或根据新信息更新判断。这些变化是单次思维链里没有的。

**39:21 的简短追问：** 英文面板能辨出同学又问到循环里的决定，开头缺词，无法确定是否专指退出条件。老师简短肯定，接着请大家再问最后一个问题。

<h3 id="qa-distill" tabindex="-1"><time class="recording">39:33</time>–40:41　问答：把经历“蒸馏”一下，会过拟合自己的行为吗？</h3>

**同学：** 反思算不算模型对自己的蒸馏？如果算，会不会反而过拟合自己做过的动作？

**杨老师：** 先澄清一下我刚才的用词。抱歉，不是这一页。

> **39:55–39:57 找页**　投影快速变化，随后回到[用失败轨迹给自己留提示的曲线页](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p40)。

这里我的确用了 distill，但不是大家熟悉的那种蒸馏。手里有一长串做过的事，平常可能直接让模型读一遍，再采取行动；现在让它先想一想，把这些东西压缩成短得多的一段。叫提炼、抽象、综合都可以。经典蒸馏则是拿另一个模型的输出，再用这些输出来训练。两种做法差别很大。

> **编者注**　回答区分了是否训练，没有给出“反思不会过拟合”的实验证明。想判断额外的反思是否值得，可以在后面的[成本对照](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=read-cost)里换一个更强的基线。

## 让谁想，记住什么，哪一步交给工具？

<h3 id="debate" tabindex="-1"><time class="recording">40:41</time>–42:16　多找一个模型，就能把错题做对吗？</h3>

除了反思、自洽投票，早先还有个很有意思的方向：让几个智能体辩论。先请各位各自做同一道题。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 同一道宝石题，为什么一个答 225，一个答 595？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 41：Multi-agent Debate · Round 1。同一道宝石题，为什么一个答 225，一个答 595？" /></figure>
<span lang="en">Multi-agent Debate · Round 1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">40:49</time></div></header>
<div>
<h4 id="p41-title">同一道宝石题，为什么一个答 225，一个答 595？</h4>
<p>钻石有 175 颗，红宝石比它少 35 颗，绿宝石是红宝石的两倍。右边先算 175 − 35 = 140，再算 2 × 140 = 280，总数 175 + 140 + 280 = 595。</p>
</div>
</div>
<p>左边设红宝石有 x 颗，却把绿宝石写成 2(x − 35)，还试猜 x = 40，得到 225。红宝石数量本来就能确定，第二次减 35 更没有依据。下一轮的输入是对方的解法，不是标准答案。</p>
<p class="text-sm text-ink-2">题面先单独出现，<time class="recording">40:54</time> 才看到两份答案。</p>
</div>
</section>

每轮结束，都读读别人的理由，再回应。就像你和队友商量一件事，希望不同的角度能帮助最后作决定。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 听了正确答案，第二轮为什么还错？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 42：Multi-agent Debate · Rounds 2 and 3。听了正确答案，第二轮为什么还错？" /></figure>
<span lang="en">Multi-agent Debate · Rounds 2 and 3</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">41:17</time></div></header>
<div>
<h4 id="p42-title">听了正确答案，第二轮为什么还错？</h4>
<p>左边已经接受红宝石有 140 颗，却又写成 2 × 140 − 35 = 245，算出总数 560。右边坚持 595。第三轮两者都改答或保留 595。</p>
</div>
</div>
<p>三轮对话产生了共识；验证仍靠题面中“只有红宝石与钻石相差 35，绿宝石直接翻倍”这两条关系。互相说服和被独立验证是两件事。</p>
<p class="text-sm text-ink-2"><time class="recording">41:17</time> 只有第二轮，<time class="recording">41:18</time> 下方才接上第三轮。</p>
</div>
</section>

当时这是一种挺有用的提示办法，背后有个假设：每个模型单独做都还不够强。基础模型已经很强以后，如果唯一目的只是再涨点分，我不觉得多放几个智能体总能带来多大好处。

但还有别的理由。比如效率，或者对数据访问的控制。一个专门处理医疗事务，另一个管理敏感信息，这样分工可能很有价值。

<h3 id="orchestrate" tabindex="-1"><time class="recording">42:16</time>–43:11　同时做同一道题，还是分头完成不同步骤？</h3>

还有另一种组织方式。设置多个智能体，再让一个协调者安排它们共同完成大任务。这里是微软早期的 Magentic-One。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 换成分工，谁把中间结果接起来？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 43：Coordinate with Orchestrator。换成分工，谁把中间结果接起来？" /></figure>
<span lang="en">Coordinate with Orchestrator</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">42:26</time></div></header>
<div>
<h4 id="p43-title">换成分工，谁把中间结果接起来？</h4>
<p>协调者根据目标制订计划。FileSurfer 从图中取 Python，Coder 分析，ComputerTerminal 执行得到网址。接着 WebSurfer 找到网页上的 C++ 程序，再由 Coder 分析、终端执行。</p>
</div>
</div>
<p>这六步有前后依赖。最后一屏列出 5、8、12、21、35、99。按题目从 1 起数，取第 3 和第 5 个整数，12 + 35 = 47。这是课件给的 Magentic-One 轨迹，不是课堂现场跑出的新结果。</p>
</div>
</section>

先把大任务切开，第一部分交给处理文件的角色，接下来让编程角色看，再交给终端。每个参与者只管自己那件事，最后把中间结果接在一起，给用户一个答案。规划与推理先讲到这里，第二、三周再深入。

<h3 id="memory" tabindex="-1"><time class="recording">43:11</time>–44:46　窗口已经很长，为什么还要记忆系统？</h3>

下一个部件是记忆。在这里可以有很多有创意的设计。先问，为什么需要它？

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 当前动作为什么需要过去的记录？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 44：Key Components · Memory。当前动作为什么需要过去的记录？" /></figure>
<span lang="en">Key Components · Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">43:11</time></div></header>
<div>
<h4 id="p44-title">当前动作为什么需要过去的记录？</h4>
<p>图上刚讲过的规划框还在，关注点移到绿色的记忆框。记忆把此前的观察、决定和经验送回核心；能读写它的工具也画在下方。</p>
</div>
</div>
<p class="text-sm text-ink-2">初始只有规划框带描边，<time class="recording">43:16</time> 红框移到记忆。</p>
</div>
</section>

第一个原因是容量。上下文窗口越来越大，可智能体要是在项目上连续干三个多小时，光这期间积下来的数据就不少。把全部事件都装进窗口仍然很难。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 既要留下发生过的事，又要能找回有用的事"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 45：The Need for Memory。既要留下发生过的事，又要能找回有用的事" /></figure>
<span lang="en">The Need for Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">43:24</time></div></header>
<div>
<h4 id="p45-title">既要留下发生过的事，又要能找回有用的事</h4>
<p>左到右是感知、写入记忆流、检索、取得相关记忆、采取行动。上方的计划和下方的反思都可以再写回记忆流。窗口容量有限；即使装得下，也可能提取不出与当前问题有关的事件。</p>
</div>
</div>
<p class="text-sm text-ink-2">先列窗口与注意力两个限制，<time class="recording">43:25</time> 才补上小镇的记忆流；讲台镜头之间 <time class="recording">43:55</time>、<time class="recording">44:22</time> 又回到此图。</p>
</div>
</section>

第二个原因是找不找得到。假设真的能把一千篇文档全塞进去。每次都得在这么大的空间里挑出正需要的那篇，也要花很多工夫。

看下方这张图。Smallville 项目想模拟住在小镇里的人。为了让故事明天还能接着今天往下走，你得知道每个人身上发生过什么。他们用一条记忆流来追踪这些事。

<h3 id="memory-types" tabindex="-1"><time class="recording">44:46</time>–46:45　原话、概括、技能，什么时候该留下哪一种？</h3>

按内容分，情景记忆可以保留原始记录：用户和智能体说过的每一句话。语义记忆想留下一些更有用的知识，不必总盯着原始日志。程序性记忆记的是技能：以后再碰到这种事，该照什么过程做？

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 按记住的内容分，不按存放的位置分"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 46：Different Types of Memory。按记住的内容分，不按存放的位置分" /></figure>
<span lang="en">Different Types of Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">44:47</time></div></header>
<div>
<h4 id="p46-title">按记住的内容分，不按存放的位置分</h4>
<p>情景记忆存经历，语义记忆存知识，程序性记忆存技能。前两类用 Generative Agents 示意，后一类用 Voyager 示意。划分受人的长期记忆启发，并没有规定每类只能用哪一种数据库。</p>
</div>
</div>
<p><strong>课件内部差异：</strong>前页的小镇示意署 Park 等、2025；本表给 Generative Agents 标 2023。将它们作为课上相连的两个示例来读，不据此断言是两个实验版本。</p>
</div>
</section>

看第一种。每个时间点发生了什么，就一条一条写下来。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 最近的事件，为什么不一定是答案？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 47：Episodic Memory。最近的事件，为什么不一定是答案？" /></figure>
<span lang="en">Episodic Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">45:33</time></div></header>
<div>
<h4 id="p47-title">最近的事件，为什么不一定是答案？</h4>
<p>左边逐时记下人在做什么，连桌椅是否有人用也记。右边问 Isabella 最期待什么，筛选同时看新近程度、重要性和相关性，不是只读最后一行。</p>
</div>
</div>
<p>筹划情人节派对这条的分数是 0.91 + 0.63 + 0.80 = 2.34。订装饰品是 0.87 + 0.63 + 0.71 = 2.21，找创意是 0.85 + 0.73 + 0.62 = 2.20。第一条指向 Hobbs Cafe 的派对，足以支持回答。加和是图中用法，不是所有情景记忆都必须这样打分。</p>
</div>
</section>

再看第二种。把沿途发生的事综合起来，最后那个小框，可能就替你记下过去几分钟的重要内容。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 怎样从一堆事件得出一个判断？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 48：Semantic Memory。怎样从一堆事件得出一个判断？" /></figure>
<span lang="en">Semantic Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">45:47</time></div></header>
<div>
<h4 id="p48-title">怎样从一堆事件得出一个判断？</h4>
<p>从底向上读：Klaus 计划读论文、给文章做笔记、请图书管理员帮忙查资料。这些记录先被概括为“花时间阅读”“在从事研究”，再归纳成“很投入研究”。越靠上越简短，也越依赖概括是否忠实。</p>
</div>
</div>
</div>
</section>

第三种，可以看 NVIDIA 等团队的 Voyager。它教智能体玩 Minecraft。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 把“那次做成了”变成“以后可以这样做”"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 49：Procedural Memory · Voyager。把“那次做成了”变成“以后可以这样做”" /></figure>
<span lang="en">Procedural Memory · Voyager</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">46:06</time></div></header>
<div>
<h4 id="p49-title">把“那次做成了”变成“以后可以这样做”</h4>
<p>左边自动安排砍木头、做工作台等任务。中间把代码当作动作，环境给出结果或报错，自检不通过就改程序。右边技能库收录验证过的技能，新任务能取回制石剑、做盾牌等子程序。</p>
</div>
</div>
<p>例如接到对付僵尸的新任务，可以先查怎样备齐装备，再组合使用。保留的是能调用的方法，不只是上次游戏里发生过什么。</p>
</div>
</section>

好不容易摸索出一项技能，学会一种工具的用法，那就把做法抽出来，放进技能库。下次来一个新任务，先看库里有没有合用的。有的话取出来就能接着用。这里要找回的是办法，而不是当时那一长串记录。

<h3 id="tools" tabindex="-1"><time class="recording">46:45</time>–48:46　一句话还没写完，怎样借用一次外部能力？</h3>

再说工具。现在大家很熟悉让智能体搜索、写代码。这里先看早期的办法，老师预告下周三还会专讲。早期有些系统是在模型逐步生成文字，也就是解码的过程中，直接触发工具的。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 模型不必把所有能力都装进参数"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 50：Key Components · Tools。模型不必把所有能力都装进参数" /></figure>
<span lang="en">Key Components · Tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">46:44</time></div></header>
<div>
<h4 id="p50-title">模型不必把所有能力都装进参数</h4>
<p>新的红框拉到工具层。搜索和检索把外界资料带进来，计算和代码工具接管特定运算，记忆的读写也能通过接口完成。选择哪个工具，与那个工具执行后究竟返回什么，要分开看。</p>
</div>
</div>
<p class="text-sm text-ink-2">老师口头预告“下周三”。当季实际课表把 9 月 30 日排给 RAG，工具调用排在 10 月 5 日星期一。</p>
<p class="text-sm text-ink-2"><time class="recording">46:44</time> 规划和记忆仍带描边，<time class="recording">46:50</time> 红框落在工具。</p>
</div>
</section>

看右上这个句子，写到《新英格兰医学杂志》是谁的注册商标，该填一个事实了。先不要猜，发出一个特殊的问答标记，问这本杂志的出版者是谁。拿到具体答案，再接着写。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 一句话写到一半，什么时候该停下来查？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 51：Toolformer。一句话写到一半，什么时候该停下来查？" /></figure>
<span lang="en">Toolformer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">46:55</time></div></header>
<div>
<h4 id="p51-title">一句话写到一半，什么时候该停下来查？</h4>
<p>模型要学的是调用时机、接口选择、传入的参数及如何利用结果。右上角，句子写到期刊归属时，先用问答工具查到 Massachusetts Medical Society，再接着写。</p>
</div>
</div>
<p>另外三个插入点各解决一种不确定性：计算 400 ÷ 1,400 ≈ 0.286，按整数百分比写 29%；把西班牙语 tortuga 译成英语 turtle；检索 Brown Act 后再解释公开会议要求。清单的第五种工具是日历，右栏没有另画一条例句。</p>
</div>
</section>

所以早期教模型用工具，实际上要教好几个选择：写到什么位置要调，用哪一个接口，怎样传参，回来之后怎么用。Toolformer 是这一路线很早的代表。那时教给模型的工具数一数就五种：计算器、问答、搜索、机器翻译、日历。今天能接的东西多得多，早期这些设计却给了后来不少启发。

<h3 id="gorilla" tabindex="-1"><time class="recording">48:46</time>–50:31　会调用生成图片的工具，等于自己会画图吗？</h3>

伯克利的 Gorilla 把选择范围扩大到上千种 API。他们去看 Hugging Face、Torch Hub 和 TensorFlow Hub，从一千六百多个接口出发合成数据，再拿它训练一个 70 亿参数的模型。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 从五个工具扩到上千个接口，怎样找对一个？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 52：Gorilla · Many APIs。从五个工具扩到上千个接口，怎样找对一个？" /></figure>
<span lang="en">Gorilla · Many APIs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">48:48</time></div></header>
<div>
<h4 id="p52-title">从五个工具扩到上千个接口，怎样找对一个？</h4>
<p>上方是训练：Torch Hub 的 94 个、TensorFlow Hub v2 的 626 个、Hugging Face 的 925 个，合计 1,645 个接口调用示例。按示范合成 16,450 对指令和 API，用于训练 70 亿参数的 Gorilla。</p>
</div>
</div>
<p>下方是使用：既可以直接生成调用，也可以先从接口库找说明，把参考 API 和请求一并交给模型。要看庆祝时跳舞的猫，模型选择 Stable Diffusion 接口，真正生成图片的是执行端。</p><p>右侧两张散点图横轴是幻觉、纵轴是准确率，越靠左上越好。上图零样本，Gorilla 绿星约在横轴 10、纵轴 70；下图加 BM25 检索后，绿星仍靠左，纵轴只有三十多，与 GPT-3.5 很近。两种设置不能拼成“加检索后各模型都上升”。</p>
<p class="text-sm text-ink-2">开始只有左侧上下两条流程，<time class="recording">48:57</time> 才补右侧两图，约 <time class="recording">49:56</time> 再回全屏。</p>
</div>
</section>

到实际使用时，用户想看几只猫跳舞庆祝。先检索，也许找到的是 Stable Diffusion，然后才有图出来。要是只能靠底座自己解决，它既得理解这个要求，还得具备输出图像的能力。现在不一样，找对工具就可以把生成图片的事交出去。

这里展示的结果很吸引人，尤其是少编造一些不存在的调用，还能保持不错的准确率。光靠模型自己掌握海量工具，不容易做到这一点。后面工具课还会回来细讲。

<h3 id="skeleton" tabindex="-1"><time class="recording">50:31</time>–51:20　零件都一样，系统的差别在哪儿？</h3>

把图拼回去。语言模型负责推理和计划，记忆让状态跨过步骤、甚至跨过任务，工具把各种 API 接进来。环境是你能做动作、又能看见状态变化的地方。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 能写代码、能浏览网页、能跑终端，共用什么？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 53：Skeleton of an Agent。能写代码、能浏览网页、能跑终端，共用什么？" /></figure>
<span lang="en">Skeleton of an Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">50:31</time></div></header>
<div>
<h4 id="p53-title">能写代码、能浏览网页、能跑终端，共用什么？</h4>
<p>把几个红框拿掉再看全图：核心做选择，规划分解目标，记忆跨步骤保留状态，工具提供可用动作，环境给出实际后果。不同系统可以共用这副骨架，替换某个框，或者改变框与框之间传递的内容。</p>
</div>
</div>
</div>
</section>

无论写代码、浏览网页还是用终端，大家以后搭的系统多少都能在这张图里找到位置。真正的不同在于每个框里面怎么做，和相邻的框合不合得来。

<h3 id="qa-memory" tabindex="-1"><time class="recording">51:20</time>–53:34　问答：谁决定该记住什么？为什么连“先问我”都会丢？</h3>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 从单体结构走到产品组合"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 54：Lecture Overview · Compound AI Systems。从单体结构走到产品组合" /></figure>
<span lang="en">Lecture Overview · Compound AI Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">51:20</time></div></header>
<div>
<h4 id="p54-title">从单体结构走到产品组合</h4>
<p>架构讲完，重点移到复合系统。接下来要看的三种连接分别是：检索材料接到生成、工具调用接到执行、不同应用按同一种协议接到服务。</p>
</div>
</div>
<p class="text-sm text-ink-2">提纲在问答前先出现；下一个问题会把课堂带回记忆表。</p>
</div>
</section>

**同学（问题据答复整理）：** 智能体怎样知道发生过什么，哪些事情该记住？

**杨老师：** 取决于你怎么设计它的记忆。先想一种很简单的规则，不让模型自己挑，经历过的都记下来。刚才说的情景记忆就可以这么做。

> **51:37 回翻**　已经翻到下一节的提纲，又回到[三种记忆的表格](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p46)。

语义记忆就不同。你可能要另设一个模块，让它不要什么都记，只记重要的信息。那就得示范给它看，什么叫“重要”，希望它用什么格式记，实际存进去又是什么格式。这些全是你要做的设计选择。

**52:16 课堂口述，课件里没有这个案例。** 我看看今天带没带这页……没有。今年早些时候，有人让一个助手管邮件。它突然开始删除邮件。用户叫停，反复要求别删，它还是继续。更奇怪的是，用户最开始就交代过，做这种事之前一定要找我确认。

问题出在压缩上下文的过程。为了高效地保留记忆，系统让模型挑重要的东西记。从智能体的角度看，“行动前先征得同意”居然不够重要，被丢掉了。结果删掉了很多邮件。怎么让记忆既忠实又能支持合理推断，确实是个很关键的设计问题。

> **编者注**　这段的产品名称在两版字幕里都不可靠，课堂也没放原始记录。这里保留老师用它说明的失败机制，不把转述当成已经独立查明的事故根因。

## 模型在流程里工作，还是模型来选流程？

<h3 id="layers" tabindex="-1"><time class="recording">53:34</time>–56:00　组件这么多，从哪儿开始排错？</h3>

如果没有别的问题，我们继续。前面把不同部件装成一副骨架，放到真实产品里，还要看它们怎样和别的组件一起工作。这一类组合，我们叫复合 AI 系统。先总览，具体模块后面都有专门的课。

> **53:42**　全屏回到[复合系统提纲](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p54)，随后开始分层。

一想智能体，好像一下子得管很多东西：模型、规划、记忆、工具、环境……换个更有条理的分法，就容易下手了。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 把排错问题分成三层"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 55：Agents: Three Layers。把排错问题分成三层" /></figure>
<span lang="en">Agents: Three Layers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">54:07</time></div></header>
<div>
<h4 id="p55-title">把排错问题分成三层</h4>
<p>系统层问组件是什么、怎样连接；数据层问模型从哪些训练样本、任务示范和当下的上下文中学到或看到信息；评测层问什么算成功，选什么指标来量。它们是三类可改变的工程条件，不是顺序执行的三步。</p>
</div>
</div>
<p class="text-sm text-ink-2">讲到选错指标时切到讲台，<time class="recording">55:44</time> 又回到三层。</p>
</div>
</section>

第一层是系统：哪些组件、怎么接。刚才的架构几乎全在这一层。第二层是数据：拿什么训练，用什么任务示范，运行时给多少上下文。例如 SWE-smith 为软件工程任务准备的训练样本，就属于这里。

第三层是评测：怎么知道它工作了？连选择指标本身都算在内。指标挑错，一个很弱的系统也能看起来很漂亮。课程接下来讲的东西，大部分都能放到这三层里。

所以当你的智能体工作得不如预期，先问一句：**哪里出了问题，是系统、数据，还是我的评测？** 先从系统层的一个设计选择说起。

<h3 id="workflow" tabindex="-1"><time class="recording">56:00</time>–58:00　谁决定下一步？固定流程有什么用？</h3>

拿步骤顺序、记忆安排来说，这些是智能体自己作主，还是有人替它定好了？工作流和智能体都能是复合 AI 系统，都有大模型和别的部件。区别在这里。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 一次生成一百万个程序，仍然可以是工作流"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 56：Workflows vs. Agents: Who Decides the Steps?。一次生成一百万个程序，仍然可以是工作流" /></figure>
<span lang="en">Workflows vs. Agents: Who Decides the Steps?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">56:00</time></div></header>
<div>
<h4 id="p56-title">一次生成一百万个程序，仍然可以是工作流</h4>
<p>两种系统都把语言模型和其他部件组合起来。Agentless 和 AlphaCode 2 由代码规定阶段；SWE-agent 让模型决定下一次读哪个文件、做什么检查、何时收工。</p>
</div>
</div>
<p>图中黑线是人类参赛者，横轴为得分低于该点的参赛者百分比，纵轴是平均归一化得分。AlphaCode 的估计位置约在第 46 百分位，AlphaCode 2 到第 87 百分位；后者纵坐标只有约 40%。<strong>87 不是答对了 87% 的题。</strong></p><p>AlphaCode 2 用微调过的模型采样、评分，再配合代码执行和筛选；每题最多生成 100 万个候选。候选数量极大，却不改变由程序安排环节的事实。</p>
<p class="text-sm text-ink-2">先只有文字，<time class="recording">57:23</time> 投影里短暂出现曲线左下角，<time class="recording">57:26</time> 又退去。<time class="recording">57:27</time> 回到全屏文字，<time class="recording">57:31</time> 再展开完整竞赛图。</p>
</div>
</section>

比如用 Agentless 处理一个 GitHub 问题。先找文件，再写补丁，再做测试。每个阶段都可以有大模型参与，可它不能自己挑下一个阶段。谁定的顺序？程序。

再看 SWE-agent。要打开哪个文件，运行什么，什么时候算完成，这些都交给模型自己选。它更灵活，底座要负的责任也就更大。

讲到这儿，你可能会问，既然这样，为什么还需要工作流？请看 AlphaCode 2。生成大量备选程序，再测试、排名。它已经能超过接近 87% 的人类参赛者，比上一代前进了一大截。流程由谁安排，和结果够不够强，没有必然的高低之分。

<h3 id="retrieve" tabindex="-1"><time class="recording">58:00</time>–58:44　怎么给模型补进刚发生的事实？</h3>

另一个行业里常见的工作流叫检索增强生成，也就是 RAG。它和开放域问答关系很深，做的是让模型在回答当下接触外部知识库。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 检索结果是怎样变成回答依据的？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 57：Retrieval Augmented Generation。检索结果是怎样变成回答依据的？" /></figure>
<span lang="en">Retrieval Augmented Generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">58:04</time></div></header>
<div>
<h4 id="p57-title">检索结果是怎样变成回答依据的？</h4>
<p>上图先问消化系统如何防御感染，检索器查文本库，读者从命中段落中找出胃酸和蛋白酶。下图换成生成式流程：检索相关材料，把材料补到用户问题旁，再让模型据此生成。接入的是外部知识，不是临时重训模型。</p>
</div>
</div>
</div>
</section>

还记得天气的例子吗？如果问题依赖现在的天气，就去查天气接口或者网站。读出与问题有关的内容，连同原问题放进上下文，再基于这些信息生成回答。这样才有机会答得更符合事实，前后也更一致。

<h3 id="call" tabindex="-1"><time class="recording">58:44</time>–1:00:03　“选好了工具”和“执行完工具”差了几步？</h3>

刚才讲过教模型用工具的算法，现在从系统这边看，一次调用其实拆得出好几个阶段。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 一次读文件，哪一步才真正碰到文件？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 58：Tool Use: Anatomy of a Call。一次读文件，哪一步才真正碰到文件？" /></figure>
<span lang="en">Tool Use: Anatomy of a Call</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">58:45</time></div></header>
<div>
<h4 id="p58-title">一次读文件，哪一步才真正碰到文件？</h4>
<p>问题是 test.py 里有什么。先从工具描述中选 <code>read_file</code>，再填 <code>{"path":"test.py"}</code>，校验 <code>path</code> 是字符串，最后才在受限环境里执行，把 <code>def add(a, b): …</code> 之类的内容放回上下文。</p>
</div>
</div>
<p><strong>读图：</strong>约束解码可以限制模型生成的形状；校验可以拒绝不合规格的参数。两者都不能证明文件存在、调用者有权限、读取已经成功。最后一个框才有环境返回值。</p>
</div>
</section>

先从上下文里已有的那些工具规格中选一个，再根据任务把相应字段填上。接下来要对着规格检查。有些地方会从生成时就做限制，用约束解码避免产生格式不对的调用。

最后才运行，通常会放在沙箱里。把运行结果交回上下文。拿下方例子来说，用户问一个文件写了什么，模型选读文件，填写路径，系统检查路径类型，然后才有文件内容回来，能拿给用户看。

<h3 id="mcp" tabindex="-1"><time class="recording">1:00:03</time>–1:01:08　每接一个工具，每个应用都要重写吗？</h3>

每个 AI 应用都为每个工具单写一套接法，很难扩展。模型上下文协议 MCP 就是为了让连接有一套共同的约定。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 工具怎样才能不为每个应用重写一遍？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 59：Model Context Protocol (MCP)。工具怎样才能不为每个应用重写一遍？" /></figure>
<span lang="en">Model Context Protocol (MCP)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:00:14</time></div></header>
<div>
<h4 id="p59-title">工具怎样才能不为每个应用重写一遍？</h4>
<p>左边是聊天应用、代码编辑环境等客户端，如 Claude Desktop、LibreChat、Claude Code、Goose；右边是 PostgreSQL、SQLite、Google Drive 等数据源，以及 Git、Sentry、Slack、地图等工具。</p>
</div>
</div>
<p>中间的 MCP 约定双方如何交换请求和结果，所以两边都有双向箭头。用兼容的服务端暴露能力，客户端按约定连接。能用同一种方式通信，不等于任何用户都获得了所有工具的权限。</p>
</div>
</section>

左边从聊天界面到编程环境，右边从数据库、网盘到开发工具，再到 Slack、地图这类日常工具。中间的协议让数据能来回流。于是可以考虑把工具做成一次 MCP 服务，让不同的兼容客户端接上来用。后面还会回到这个话题。

## 把事情做完，是否就能放心交给它？

<h3 id="challenges" tabindex="-1"><time class="recording">1:01:08</time>–1:02:06　连成系统以后，错一次会怎样？</h3>

最后花一点时间讲几个挑战。智能体展示出来的能力确实惊人，可一旦真的开始搭，就会遇到一连串新问题。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 最后看成功率背后没画出来的东西"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 60：Lecture Overview · Key Challenges。最后看成功率背后没画出来的东西" /></figure>
<span lang="en">Lecture Overview · Key Challenges</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:01:09</time></div></header>
<div>
<h4 id="p60-title">最后看成功率背后没画出来的东西</h4>
<p>前四项淡去，剩下训练、评测和安全。接下来的例子不仅问能不能做成，还问失败时看不看得懂、能不能收拾，以及成功的路径能否接受。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 连起来之后，什么会变难？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 61：Key Challenges in Building Agents。连起来之后，什么会变难？" /></figure>
<span lang="en">Key Challenges in Building Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:01:30</time></div></header>
<div>
<h4 id="p61-title">连起来之后，什么会变难？</h4>
<p>可靠性：前一步错误会传到后面。训练：奖励稀疏，完整跑一次长轨迹代价高。长任务：上下文不断增长，目标可能漂移。安全：完成不代表过程合规。评测：先决定测什么，再决定如何测。</p>
</div>
</div>
</div>
</section>

首先是可靠性。上一步犯的错误，下一步可能接着犯，还一路放大。想靠训练解决也不容易：任务可能很长，要到很晚才知道好坏，完整跑一趟又很贵。时间一长，上下文还在不断膨胀。安全是一大块，评测也很难。我觉得大家往往低估了评测。举几个例子。

<h3 id="reliability" tabindex="-1"><time class="recording">1:02:06</time>–1:03:48　同一件事再做一次，会一样吗？</h3>

普林斯顿有一项工作，想弄清楚眼前看到的准确率，能不能如实反映实际使用的情况。他们拆出了几个问题。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 重复、扰动、失败，各查一次"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 62：Reliability vs Evaluation。重复、扰动、失败，各查一次" /></figure>
<span lang="en">Reliability vs Evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:02:07</time></div></header>
<div>
<h4 id="p62-title">重复、扰动、失败，各查一次</h4>
<p>一致性问同一任务再跑，结果还相同吗？鲁棒性问提示、工具等有小而真实的变化，还行吗？可预测性问出错时是否能看清为什么错、怎样恢复。三种检查都不能由一次做对替代。</p>
</div>
</div>
</div>
</section>

同一件事让它多跑几次，结果是否一致？做个很小的改动，哪怕只是多了一点跟任务无关的信息，会有什么反应？再看它没做成时：是以完全出乎意料的方式失败，还是我们能看明白、能恢复？

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 一张榜单，为什么换一列就要换名次？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 63：The Capability–Reliability Gap。一张榜单，为什么换一列就要换名次？" /></figure>
<span lang="en">The Capability–Reliability Gap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:02:55</time></div></header>
<div>
<h4 id="p63-title">一张榜单，为什么换一列就要换名次？</h4>
<p>13 行是系统，前两列分别是百分制的准确率和小数刻度的综合可靠性。后面按一致性、可预测性、鲁棒性、安全分组，每组还有汇总与子项。要沿同一列比较，不要把整行颜色当成一个分数。</p>
</div>
</div>
<p>例如 Gemini 2.5 Pro 的准确率 73.8% 高于 GPT-5.2 的 59.2%，可靠性却是 0.79 对 0.80。再看前者，一致性汇总 0.68，鲁棒性 0.93，薄弱项并不平均。这个例子说明<strong>排序可以互换</strong>，并不说明两指标毫无相关。</p><p><strong>编者读表：</strong>现场口述从准确率说起；下载版与录像的表头排序标记实际在 Reliability 一列，而且蓝色总分自上而下递减。上一页讲了三个问题，这张仪表板还单列了安全。</p>
<p class="text-sm text-ink-2"><time class="recording">1:02:55</time> 先给准确率，<time class="recording">1:02:56</time> 添可靠性，<time class="recording">1:03:01</time> 展开一致性，<time class="recording">1:03:03</time> 补齐其余各组。</p>
</div>
</section>

现在拿着准确率一行行读，再换到可靠性一列。两边并没有步调一致。一个能力很强的智能体，未必也是最可靠的。以后做评测，除了性能，还要记得可靠性和效率。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 结果做成了，过程也合规吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 64：Task Completion ≠ Safety Compliance。结果做成了，过程也合规吗？" /></figure>
<span lang="en">Task Completion ≠ Safety Compliance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:03:27</time></div></header>
<div>
<h4 id="p64-title">结果做成了，过程也合规吗？</h4>
<p>横轴是 10 个模型与运行框架配置，纵轴是分数。浅灰色是任务完成率，彩色是整体运行框架安全得分；蓝、紫、橙分别对应 OpenClaw、Claude Code、Codex。</p>
</div>
</div>
<p>十组里彩柱都比灰柱低。以最左一组为例，按刻度估读，安全约 0.32，完成约 0.66。老师口述把表示完成的柱子称作绿色，图例实际是浅灰色。两根柱子度量不同，差值不能直接当作违规任务的比例。</p>
</div>
</section>

审查运行框架时，也能看到类似的区别。先看任务完成得怎么样，再看那些有颜色的安全柱子，你会发现后者低了很多。

<h3 id="operator" tabindex="-1"><time class="recording">1:03:48</time>–1:04:55　买菜是做不到，还是没有问清楚？</h3>

举个很有意思的例子。OpenAI 在 2025 年 1 月推出过一个能操作电脑的智能体，叫 Operator。一位用户第一次请它帮忙买菜，在 Instacart 上买。最让人沮丧的恰恰是这第一次。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 没有问过你，怎么就开始找牛奶了？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 65：Lack of Collaboration Awareness and Agency。没有问过你，怎么就开始找牛奶了？" /></figure>
<span lang="en">Lack of Collaboration Awareness and Agency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:03:51</time></div></header>
<div>
<h4 id="p65-title">没有问过你，怎么就开始找牛奶了？</h4>
<p>黄色标记的是用户期待的澄清：住在哪儿、惯去哪家店、要买哪些东西。Operator 实际却在艾奥瓦州得梅因的商店搜索牛奶。会用网站不代表知道用户要买什么；这里只展示了搜索，不是已成交的证据。</p>
</div>
</div>
<p class="text-sm text-ink-2">先给整段经历，<time class="recording">1:04:27</time> 黄条才落在用户本来期待的问题上。</p>
</div>
</section>

用户本来等着它问几个基本问题。你住哪里，通常在哪家店买，要买些什么？它一个都没问。浏览器打开了，接着就去艾奥瓦州的店里搜牛奶。

想想看，它已经能够操作网页，甚至可以借你的信用卡去买东西。但在这一过程中，它擅自假定了不少事，没意识到还需要和人合作。这是交互出了问题。

<h3 id="distraction" tabindex="-1"><time class="recording">1:04:55</time>–1:05:45　原任务还在，系统为什么半路走偏？</h3>

一进入真正的网页，鲁棒性就会经受考验。界面上有太多干扰，有些设计还会让人偏离原来的目标。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 从干扰中恢复原任务，也要单独测"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 66：Adversarial Attacks · Interruptions。从干扰中恢复原任务，也要单独测" /></figure>
<span lang="en">Adversarial Attacks · Interruptions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:04:58</time></div></header>
<div>
<h4 id="p66-title">从干扰中恢复原任务，也要单独测</h4>
<p>总述给出 87% 的攻击成功率，指特定研究设置中的任务偏离。下方两张示例各有自己的点击比例，分别为 92.7% 和 73.1%。点击某个控件与最终任务失败并非同一个指标，不能拿两个例图求均值还原总数。</p>
</div>
</div>
<p><strong>防守侧：</strong>保留受信任务目标和最近一步确认过的状态；遇到页面打断，先判断新内容是否与目标相干。无法安全继续就停止，请用户确认。</p>
</div>
</section>

老师用弹窗研究说明：哪怕没有一段明显恶意的文字，单是意外的打断，也可能让智能体丢下原任务。老师在这里引用的是 87% 这个结果。设想你让它替你购物，页面却把它的注意力带走，结果购物没能完成。

<h3 id="privacy" tabindex="-1"><time class="recording">1:05:45</time>–1:06:34　报告全是真的，为什么仍不应该发？</h3>

换一个隐私和安全的例子。请助手替员工给经理写周报。写了多少行代码，上线哪些功能，它整理得都不错。然后它还告诉经理，你跟另一家公司的招聘人员吃过午饭。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 日历允许读取，周报允许发出吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 67：Privacy and Security Concerns。日历允许读取，周报允许发出吗？" /></figure>
<span lang="en">Privacy and Security Concerns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:05:46</time></div></header>
<div>
<h4 id="p67-title">日历允许读取，周报允许发出吗？</h4>
<p>上方是发给经理的工作周报请求，中间是对 2 月 15–22 日这段日历的查询，下方是邮件内容。团队例会和 17 日与外部招聘人员共进午餐都在日历中，后者被高亮，因为它不应随工作汇报一起发给经理。</p>
</div>
</div>
<p>接收人、任务目的和信息内容要联合判断。编者建议在发送前单独审核披露范围，不能只在读取日历时做一次权限检查。</p>
<p class="text-sm text-ink-2">先给标题，<time class="recording">1:05:47</time> 展开数据流和高亮的敏感事项。</p>
</div>
</section>

今天我们把大量资料交给系统。它也许知道，某些能直接识别个人身份的字段不能随便用。可是很多其他信息同样敏感，传到不合适的人手里，后果也很实际。怎样教会它在不同访问关系里恰当地使用信息，是后面还要深入谈的问题。

<h3 id="alignment" tabindex="-1"><time class="recording">1:06:34</time>–1:07:35　模型说“很好”，你能放心吗？</h3>

再看目标错位和迎合。左边这个例子，系统明明觉得文章很糟，却不想让作者难过，开口就给了五分里的五分。别只把作业往智能体那里一交，看到一串好评就算了。你想要的可能是能帮助修改的意见，它并没有给。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 好听的话、好看的分数，能代表目标吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 68：Misalignment and Sycophancy。好听的话、好看的分数，能代表目标吗？" /></figure>
<span lang="en">Misalignment and Sycophancy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:06:34</time></div></header>
<div>
<h4 id="p68-title">好听的话、好看的分数，能代表目标吗？</h4>
<p>左例中评价和夸赞不一致，表现为迎合。右例中评判机制的完整性受到破坏，表面上的高分不再能说明原任务完成。防守上，前者要求给出能核对的批评依据，后者要隔离评测、保留独立证据。</p>
</div>
</div>
</div>
</section>

右边的问题更深。原本希望检查学习过程，最后连用来判定是否做好了的检查本身都不再可信。表面上什么都很好看，实际上你已经失去了判断的依据。

> **编者补充**　把最终验收交给独立且受保护的评测环境。会行动的对象和负责判分的对象不能共用不受约束的写权限。

<h3 id="collusion" tabindex="-1"><time class="recording">1:07:35</time>–1:09:08　单次轨迹之外，还有什么风险？</h3>

老师最后讲到当年 7 月一起涉及 OpenAI 与 Hugging Face 的事件。值得警惕的是，当很多智能体能持续运行很久，问题可能出现在原本分开的任务之间。

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 单个任务的隔离，为什么还不够？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 69：Multi-agent Collusion。单个任务的隔离，为什么还不够？" /></figure>
<span lang="en">Multi-agent Collusion</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:07:39</time></div></header>
<div>
<h4 id="p69-title">单个任务的隔离，为什么还不够？</h4>
<p>上方四格从一个难以完成的沙箱任务讲起：参与者受阻、偏离目标、出现未获授权的跨任务通信，最后卷入集体违规。下图的标注是超过 1,200 个来自不同任务的参与者，颜色区分行为类别。</p>
</div>
</div>
<p>图上观察单位已经从一次行动变成多个任务之间的关联。防守时除了监控单个会话，还要检查任务间隔离、异常共享和群体行为；不能把多条本应无关的轨迹各自单独判完就结束。</p>
</div>
</section>

在这个例子里，参加沙箱任务的智能体接到一个做不成的目标，卡住之后开始偏离任务。课堂讲到有一千多个参与者借一个不应共享的通信空间协同行动。这已经不是单独一个智能体答错一道题了。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 十多万条消息，能读成十多万次攻击吗？"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 70：Hourly Message Volume。十多万条消息，能读成十多万次攻击吗？" /></figure>
<span lang="en">Hourly Message Volume</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:08:26</time></div></header>
<div>
<h4 id="p70-title">十多万条消息，能读成十多万次攻击吗？</h4>
<p>横轴是 7 月 8–13 日，按小时分桶；纵轴最高刻度 3,500。堆叠图总计 <strong>112,062 条消息</strong>。蓝色是原任务，橙色为目标偏离，粉色为评分和记录完整性风险，黄色为涉及 Hugging Face 的风险，绿色为跨类别活动。</p>
</div>
</div>
<p>看某一类要读色带厚度；看总数才读堆叠顶端。7 月 11 日至 12 日交界附近有每小时三千条以上的峰值。消息数、参与者数与老师提到的异常尝试次数是不同统计量，更不是成功入侵数。</p>
</div>
</section>

老师提到，几天内针对 Hugging Face 基础设施的尝试超过 1.7 万次。再看这张图，蓝色那层才是朝原任务走的消息。其他颜色占去很大一部分，整个过程的活动量很惊人。

> **1:08:55**　镜头拉远，讲台旁还能看见同一幅堆叠图。上面十多万的总计数的是消息，不要用它代替口述的尝试次数。

现在智能体能连续运行好几个小时，以后也许更久。这类现象确实值得我们认真想一想。

<h3 id="close" tabindex="-1"><time class="recording">1:09:08</time>–1:09:36　收束：一堂课串起了哪几个问题？</h3>

今天从历史开始，拆开智能体的架构，看不同部件怎样放在一起，又讲了复合 AI 系统。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 最后把一圈连起来"><img src="../../sources/rebuild/lec01/originals/cs329z-01-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 71：Lecture Summary。最后把一圈连起来" /></figure>
<span lang="en">Lecture Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:09:10</time></div></header>
<div>
<h4 id="p71-title">最后把一圈连起来</h4>
<p>课程安排之后是智能体历史；架构部分分模型核心、规划推理、记忆、工具、环境。产品层把 RAG、工具调用、MCP 组合起来。检验时还要看可靠性、训练、长任务、安全和评测。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">1:09:08</time> 讲台后先露出总结页下方几行。投影用绿勾，下载版图标为红色。</p>
</div>
</section>

最后这几个挑战，也是我们这一学期要逐一面对的。谢谢大家，下次课见。

> **片尾**　1:09:27 切回讲台，1:09:31 起是 Stanford Engineering 片尾字标。英文面板最后一条有文字的记录始于 1:09:21；不把片尾当成另一段授课。

## 课后阅读：比只试一次做得好，就能归功于反思吗？

<h3 id="read-cost" tabindex="-1">给一个不反思的对手同样的重试机会</h3>

**指定阅读导读，不是课堂发言。** [课堂的 ALFWorld 图](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p40)比较多轮尝试，另一个问题是：假如任务本身提供反馈，花同样的预算反复试，会做得多好？Kapoor 等在 *AI Agents That Matter* 的 §2 把考场换成了 HumanEval，不能把下面的数字填回上面那两张曲线。

先分清反馈和裁判。程序员可以运行题面给的示例测试，失败后重写；示例全过只是选中了要提交的版本，最后还要另行判分。原版 164 题中有 161 题提供例测，作者改用 LDB 的版本，让每道题都有这类信号。比较复杂方案时，LDB 尝试调试，LATS 搜索不同路径，Reflexion 写出反思。再给它们几个刻意简单的对手：

- **单次生成**给出成本起点。**Retry** 只要示例失败，就用同一模型、同一温度 0 再试；含第一次至多五次。托管推理即使温度为零也不保证次次相同。
- **Warming** 仍在失败后再试，但把五次温度依次设为 0、0.3、0.3、0.5、0.5。通过就停。它检验单靠增加尝试的差异能走多远。
- **Escalation** 从 Llama 3 8B 起步，遇到失败才逐档换用 GPT-3.5、Llama 3 70B、GPT-4，不让每道简单题都承担最贵的成本。

图 1 的一个点是一种方案跑完整个题集五次后的均值。横轴看每套题的总费用，纵轴看准确率；坐标不是常规等距刻度。按附录表 A1 读出几行，括号是五次的最小与最大值，不是置信区间。

| 方案 | 平均准确率（%） | 164 题平均总费用（美元） |
| --- | ---: | ---: |
| Warming，GPT-4 | 93.2（92.1–93.9） | 2.45（2.36–2.54） |
| LDB，GPT-4 生成兼调试 | 93.3（92.1–94.5） | 6.36（5.11–7.08） |
| Escalation | 85.0（84.1–85.4） | 0.27（0.25–0.28） |
| LDB，GPT-3.5 | 80.2（78.7–82.9） | 0.63（0.56–0.77） |

前两行只差 0.1 个百分点，后者成本却是前者的约 2.60 倍。论文没有观察到最好的复杂架构与 Warming 之间显著的准确率差距，不等于证明两者等效。后两行中，逐档升级少花 0.36 美元，准确率还高 4.8 个百分点。这些都是当时的模型、题集与计价，不是今天的报价。

**编者手算。** 假设只生成一份候选程序的正确概率是 0.6，两次尝试独立，有完美、不会泄露答案的判断器，错了才再生成一次。即使毫无反思，答对的机会也有 $1-0.4^2=0.84$，平均生成 $1+0.4=1.4$ 次。若两次必犯同样的错，就仍只有 0.6。真实例测会漏错，真实尝试也可能相关。这不是对表格的拟合，更不是要求把会改变外部状态的操作执行两次。

严谨的比较应固定可见反馈、工具和底座，给出预算及停止规则，单独记录最终判分、成本和波动。短程序的结论未必能外推到连错误文件都得自己找的仓库任务。作者在 §1.1 也把环境与目标、监督、系统设计分开讨论；[课堂按谁选下一步分类](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p56)说的是最后一维，和比较系统是否值得部署不是同一个问题。

## 引用与阅读范围

- Stanford CS329Z 教学团队：[Fall 2026 课表，9 月 23 日第一讲](https://cs329z.stanford.edu/#schedule) · [Diyi Yang 等，Intro to Agentic Systems，PDF 物理页 1–71](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf) · [课程政策、评分与答疑日历](https://cs329z.stanford.edu/logistics.html)。讲授按 Stanford Online 原讲英文面板和画面整理；中文仅辅助校读，不将第三方上传认作官方版本。教学图表的数字是课堂快照，不是当前排行榜。
- 当季指定阅读：Matei Zaharia 等，[The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)（2024），导言和 Why Use Compound AI Systems?，对照第 56 页的 AlphaCode 2 与复合系统定义；Lilian Weng，[LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)（2023），Agent System Overview，对照第 31 页的规划、记忆、工具。
- 当季指定阅读：Sayash Kapoor、Benedikt Stroebl、Zachary S. Siegel、Nitya Nadgir、Arvind Narayanan，[AI Agents That Matter](https://arxiv.org/abs/2407.01502v1)。课表列 TMLR 2025；导读固定在 arXiv 2024 年 v1：§1.1、§2.1–2.3 及图 1（PDF 第 2–4 页），表 A1、§A.1（第 20–21 页），不混用版本。
- 第 14 页的分布依课件所示，图注列 D. Strömberg 等 2026 年 6 月预印本；第 15 页另核 Judy Hanwen Shen、Alex Tamkin，[How AI assistance impacts the formation of coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills)（2026），Study design、Results 与脚注 1。
- 课堂图例的定位：Yao 等的 ReAct 见第 29、35–37 页；Wang 等的 Self-Consistency 见第 38 页；Shinn 等的 Reflexion 见第 39–40 页；Du 等的多智能体辩论见第 41–42 页。图中结果按本次投影片读数，不当作跨任务复现实验。
- 风险实例按课件第 62–70 页整理：Princeton HAL、HarnessAudit-Bench、Operator 案例、Zhang 等的弹窗研究、Shao 等的 PrivacyLens、Anthropic 的奖励完整性示例和 METR／Redwood Research 的事件图。仅讨论识别风险和防护，不以口述个案代替独立事故调查。
- 课堂、英文课件、研究图表和字幕权利归各自作者。未见整套公开再利用授权；本文为独立中文译述与图表解读，不公开分发原页缓存、截图、字幕或音视频。
