---
source: John Yang · Stanford CS329Z · Fall 2026 · Coding & Software Agents · 11 月 30 日
video: Stanford Online · kx6314HoVPI · Lecture 15 · 1:22:31
license: 课堂按顺序独立译述，中文图解与校读由本站整理；在线原页由浏览器从斯坦福官网载入，不公开分发原页、字幕或截图。
status: 章节时间按发言分段；课件给出实见画面，通常为整页。第 1 页只见局部，第 48 页为快翻，第 57 页是否出现未核。听辨不清处按讲者复述整理或标明。不是逐字稿。
---

# 编码与软件智能体 · 课堂译述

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

## 怎样认出一个编码智能体？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–03:45　为什么先讲评测，再讲智能体？</h3>

> **片头**　先见 Stanford Engineering 字标，00:05 左右转黑，随后淡入讲台。英文字幕把第一声招呼标在片头起点。John Yang 向感恩节假期后、冒雨赶来的同学道谢。这是他本学期最后一次主讲，不是全课最后一讲。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 会生成代码，还是能替人做一件事？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 01：Coding &amp; Software Agents。会生成代码，还是能替人做一件事？" /></figure>
<span lang="en">Coding &amp; Software Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:08</time></div></header>
<div>
<h4 id="p01-title">会生成代码，还是能替人做一件事？</h4>
<p>封面列出本课三位教师 Diyi Yang、Michael Ryan 和 John Yang。今天由 John Yang 主讲。他要把软件工程中的工作环境、训练数据和评测串起来看。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面只收进封面投影的一角，能看见署名开头。完整题名、三人署名取自 PDF。</p>
</div>
</section>

今天谈编码智能体。这个题目跟我的研究很近，也正好把前面几周分开讨论的东西合起来。我们谈过怎样造数据、怎样设计评测，两者如何相互转化。现在把先前的智能体设计也放进来，看这三件事在不同阶段谁先推动谁。

大家做过作业，HumanEval、SWE-bench、Terminal-Bench 都不算陌生。与其数今天多认识了几篇论文，不如跟着研究问题走：有了 SWE-bench，为什么还会有人想出 Terminal-Bench？你们手边的 mini-SWE-agent 如此简单，是不是因为从来没人做过复杂的？恰恰相反，我们试过许多工具和组织方式，才有意回到了这么短的循环。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 让题目和解题工具交替登场"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 02：Roadmap · Evaluation and agent design。让题目和解题工具交替登场" /></figure>
<span lang="en">Roadmap · Evaluation and agent design</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><time class="recording">02:24</time></div></header>
<div>
<h4 id="p02-title">让题目和解题工具交替登场</h4>
<p>计划从定义（5 分钟）和历史（10 分钟）切入，先谈一轮评测（30 分钟），再讲智能体设计（30 分钟），最后回到新评测（5 分钟）。这是预排，不是录像分章。</p>
<p>末行提出主线：一代题目暴露什么不足？为此造的系统又让哪些题不够用了？</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">01:23</time> 讲台右侧投影已出现带底框的议程，卡片上方给的是首次看清整页的时间。</p>
</div>
</section>

我会先选一个今天用的定义，再看看编程语言和软件工程领域早就在做的事。那一段几乎不靠语言模型。随后看第一轮评测怎样催生现代编码系统，再回头看今天所说的“特别难”究竟难在哪里。到 2027、2028 年，甚至十年后，还需不需要编程评测？如果要，会长什么样？

<h3 id="definition" tabindex="-1"><time class="recording">03:45</time>–06:27　广告牌能告诉你模型在做哪一步吗？</h3>

去旧金山路上，沿 101 公路能看见一堆广告。有人用过 Claude Code 或 Codex 吧？有一阵几乎每天都能见到一套新的编码脚手架。产品形态差这么多，用什么最小定义才能放在一起谈？

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 先定一个工作定义"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 03：What’s a Coding Agent?。先定一个工作定义" /></figure>
<span lang="en">What’s a Coding Agent?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">03:48</time></div></header>
<div>
<h4 id="p03-title">先定一个工作定义</h4>
<p>这一页只提问题。下面的定义服务于研究比较，不打算替所有自称“编程助手”的产品划定边界。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 广告牌上卖的是同一种东西吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 04：Coding agent billboards。广告牌上卖的是同一种东西吗？" /></figure>
<span lang="en">Coding agent billboards</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">03:50</time></div></header>
<div>
<h4 id="p04-title">广告牌上卖的是同一种东西吗？</h4>
<p>照片有道路旁的大牌，也有室内海报。名单里既有 Claude Code、Codex、Cursor、Devin，也有 OpenHands、Factory、Muse Code、Antigravity、GitHub Copilot 和 Grok Code。</p>
<p>名称告诉你卖点，不告诉你谁决定下一步、有没有执行环境、能拿回什么结果。</p>
</div>
</div>
</div>
</section>

先拿出大家已经很熟的 ReAct。它让模型出一个动作，接收一份观察，再做决定。但这是一个抽象框架，既没规定外部世界是什么，也没规定动作和观察的形状。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 查完第一条，才知道第二条该查什么"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 05：ReAct · Reason + Act。查完第一条，才知道第二条该查什么" /></figure>
<span lang="en">ReAct · Reason + Act</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">04:23</time></div></header>
<div>
<h4 id="p05-title">查完第一条，才知道第二条该查什么</h4>
<p>示例问：除 Apple Remote 外，还能用什么控制它原本配套的程序？第一次检索找到 Front Row；按这个名字搜有歧义，换成软件条目，才发现还可以用键盘功能键。</p>
<p>绿色标出改变后续行动的信息。先搜到程序名，再据此改查询，和预先填好所有检索词不同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 先别规定动作一定长什么样"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 06：ReAct · Action–observation loop。先别规定动作一定长什么样" /></figure>
<span lang="en">ReAct · Action–observation loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">04:38</time></div></header>
<div>
<h4 id="p06-title">先别规定动作一定长什么样</h4>
<p>上面是语言智能体，下面是环境。顺右边从上到下读：发出动作；再沿左边返回：接收观察。下一轮决策用得上刚拿到的结果。图取自 CoALA，不要求环境非得是网页、终端或某个具体应用。</p>
</div>
</div>
</div>
</section>

对今天的讨论，我就把它具体化到终端。回想两场基准的嘉宾课：环境是命令行，模型给 Bash 动作，标准输出可以成为下一轮的观察。还有一个办法是再去看环境，查哪些文件已经变了。**前一个动作发出去，世界可能已经不一样了。**

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 把抽象循环接到命令行"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 07：Terminal · Bash · Agent–Computer Interface。把抽象循环接到命令行" /></figure>
<span lang="en">Terminal · Bash · Agent–Computer Interface</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">04:58</time></div></header>
<div>
<h4 id="p07-title">把抽象循环接到命令行</h4>
<p>在本讲的最简定义里，环境是终端，动作可用 Bash 表达。右边连着文件系统。中间的智能体—计算机接口（ACI）把导航、查找、看文件、改行包装成模型好用的动作，再把环境反馈整理回来。</p>
<p>蓝箭头是请求，橙箭头是结果。模型能描述一次修改，并不说明磁盘已经改变。</p>
</div>
</div>
</div>
</section>

另一半定义来自我们请它做的工作。最早常是补函数、改代码让单测通过。Ryan 和 Alex 讲 Terminal-Bench 时已经提醒过，只要能通过这个接口办到，题材不必局限于软件工程本身。后面会看到这个范围怎样膨胀。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 接口相似，交的东西可以不同"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 08：Terminal tasks · SWE-bench。接口相似，交的东西可以不同" /></figure>
<span lang="en">Terminal tasks · SWE-bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">05:39</time></div></header>
<div>
<h4 id="p08-title">接口相似，交的东西可以不同</h4>
<p>左边给一条 GitHub 问题和修复前的仓库，中间让模型交出修改，右边用测试看原来失败的是否修好、原来通过的是否仍能通过。这是修已有项目。</p>
<p>页上还提到从零写仓库。它也能在终端做，但给定条件和最终要交的作品都变了。</p>
</div>
</div>
</div>
</section>

<h3 id="programbench" tabindex="-1"><time class="recording">06:27</time>–07:22　要写出同样行为的程序，先观察什么？</h3>

这里把一次交互放大。看它先做一个动作、拿到回应，再来一轮。老师很快翻过三张轨迹图，又退回第一张讲这些动作的来历。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 轨迹一：先看手边有什么"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 09：ProgramBench · Workspace。轨迹一：先看手边有什么" /></figure>
<span lang="en">ProgramBench · Workspace</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">06:34</time></div></header>
<div>
<h4 id="p09-title">轨迹一：先看手边有什么</h4>
<p>画面中的第一轮先列工作区。回执把说明文件、许可文件、资源目录和可执行程序区别开来。这里得到的是探索入口，还没有写出目标程序。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 轨迹二：从文件名走到行为说明"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 10：ProgramBench · Documentation。轨迹二：从文件名走到行为说明" /></figure>
<span lang="en">ProgramBench · Documentation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">06:39</time></div></header>
<div>
<h4 id="p10-title">轨迹二：从文件名走到行为说明</h4>
<p>第二轮转向说明文档、资源清单和许可开头。结果给出这个命令行工具处理的文件类型及若干工作模式。清单只能告诉你有什么，说明才告诉你它预期做什么。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 轨迹三：拿程序的实际回应对照文档"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 11：ProgramBench · Usage。轨迹三：拿程序的实际回应对照文档" /></figure>
<span lang="en">ProgramBench · Usage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">06:42</time></div></header>
<div>
<h4 id="p11-title">轨迹三：拿程序的实际回应对照文档</h4>
<p>第三轮看目标程序如何报告用法。输出里有参数、选项、默认值和输入格式。要复现的是可观察行为；手册的文字、程序当下的表现和自己写的实现是三份不同的证据。</p>
</div>
</div>
</div>
</section>

> **画面 · 06:48 回翻**　回到[工作区](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p09)，07:05 又到[说明文件](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p10)，07:07 再到[程序用法](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p11)。这是已录下的 ProgramBench 轨迹，不是讲台上重新跑了两遍。

在 ProgramBench 里，模型要写出一套代码，使它表现得和给定的可执行程序一样。打个比方，想象要重新做出 FFmpeg 那样的东西。它一开始四处看有哪些材料，接着读，再去试目标程序。这里要认的是观察和动作交替的节奏，FFmpeg 是口头类比，不是图中工具的名字。老师停下来问大家还有没有问题，随即转向历史。

## 程序从哪里来？

<h3 id="specification" tabindex="-1"><time class="recording">07:22</time>–11:48　人给的到底是做法、约束，还是例子？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 在“AI 编程”有这个名字之前"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 12：Machines that Code: A Brief History。在“AI 编程”有这个名字之前" /></figure>
<span lang="en">Machines that Code: A Brief History</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">07:18</time></div></header>
<div>
<h4 id="p12-title">在“AI 编程”有这个名字之前</h4>
<p>接下来把问题倒过来问：人愿意说明到什么程度？机器还要替人决定多少实现细节？</p>
</div>
</div>
</div>
</section>

如果以后想研究 AI 编程，值得往回读。即使最有影响力的语言模型编程论文，灵感也不是凭空冒出来的。只要有了编程语言，人们就在想能不能用规则、启发式或形式方法生成代码。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 同一条时间轴，四种问题描述"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 13：Symbolic synthesis → neural code generation。同一条时间轴，四种问题描述" /></figure>
<span lang="en">Symbolic synthesis → neural code generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">07:28</time></div></header>
<div>
<h4 id="p13-title">同一条时间轴，四种问题描述</h4>
<p>横向看年代，纵向从下往上是人写出步骤、给形式规格、给样例与测试、用自然语言说目标。FORTRAN 在最下层；KIDS、Sketch 靠约束，LISP 样例合成、GenProg、FlashFill 靠示例或测试。</p>
<p>2012 年附近的虚线标出“代码也有自然性”这一转折。右侧仍有从例子学习的 DeepCoder、RobustFill；Spider、CoNaLa、APPS、HumanEval 则让文字描述更重要。各路线有交叠，并非后者一出前者即消失。</p>
</div>
</div>
<p class="text-sm text-ink-2">07:23 至 07:24，镜头里的投影已露出时间轴左下角；07:25 切到的全屏信号却还是<a href="#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p12">前一张标题页</a>，07:28 才见整幅时间轴。投影和全屏切换并不同步。</p>
</div>
</section>

先把一批输入输出、形式化要求或限制条件摆清楚。这些东西圈出一片候选解空间，再想办法从里面找出好程序。后来越来越多的做法是训练一张神经网络，让模型生成。两者的差别不只是代码年代不同，而是候选怎么来、正确凭什么判断。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 编译器也替人写代码"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 14：Automatic programming · Fortran to assembly。编译器也替人写代码" /></figure>
<span lang="en">Automatic programming · Fortran to assembly</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">09:02</time></div></header>
<div>
<h4 id="p14-title">编译器也替人写代码</h4>
<p>左边是带输入、判断和输出的高级程序，右边展开为更低层的指令与数据，箭头指向汇编。这是课件对 20 世纪 50 年代的一种回看：机器替你落实已经写清的过程，并不负责猜用户想要什么。</p>
</div>
</div>
</div>
</section>

要找个很早的例子，想想编译器。高级语言让人读得懂、能写注释；经由编译，最后才变成处理器可以执行的东西。从指令集和汇编到 Fortran，再到 C，可以粗略地把每一层看成替人遮住下一层的琐事。这个方向一直在：能不能用更概括的说法换来可执行的程序？当时距离自然语言还很远。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 同样是倒序，给例子和给规格差在哪儿？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 15：Program synthesis · Deductive vs. inductive。同样是倒序，给例子和给规格差在哪儿？" /></figure>
<span lang="en">Program synthesis · Deductive vs. inductive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">10:14</time></div></header>
<div>
<h4 id="p15-title">同样是倒序，给例子和给规格差在哪儿？</h4>
<p>蓝线是演绎：长度保持为 n，合法位置 i 上的输出都等于输入第 n−1−i 项。要求对整个输入域成立。橙线是归纳：只展示 [1,2,3] → [3,2,1]、[7,4] → [4,7]，搜索能解释它们的程序。</p>
<p>两条路都可能得到倒序切片。完整规格难写，有限例子容易给，却也容许一段只记住这两行的程序。</p>
</div>
</div>
</div>
</section>

再向前想一步。我能不能只负责说清问题，把实现全部交给机器推出来？程序合成讨论的就是这种分工。演绎式合成有点像用 Lean 做证明，或者在优化问题中先定义可行域。找到一个程序还不够，得证明它满足约束。归纳式合成更像大家熟悉的题：给你若干输入和对应输出，你能写一个都满足的程序吗？

<h3 id="induction" tabindex="-1"><time class="recording">11:48</time>–13:40　十个样例能不能一个一个加？</h3>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 把候选程序组织成搜索空间"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 16：Inductive synthesis · LISP from examples。把候选程序组织成搜索空间" /></figure>
<span lang="en">Inductive synthesis · LISP from examples</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">11:46</time></div></header>
<div>
<h4 id="p16-title">把候选程序组织成搜索空间</h4>
<p>Summers 的 LISP 工作作为早期例子。右图把若干候选关系连成分支再汇合。组合中间结果、用样例筛除不符的候选，就有机会从局部表达式走到完整程序；不是把样例直接当作代码。</p>
</div>
</div>
</div>
</section>

可以把问题组织成图或树，让沿分支走的过程对应选择程序的不同部分。另一类老办法是遗传程序设计：候选能变异、组合，留下更符合要求的那些。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 搜索对象也可以是已有程序的一处改动"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 17：Genetic programming · Finding patches。搜索对象也可以是已有程序的一处改动" /></figure>
<span lang="en">Genetic programming · Finding patches</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">12:12</time></div></header>
<div>
<h4 id="p17-title">搜索对象也可以是已有程序的一处改动</h4>
<p>Weimer 等人的工作把遗传程序设计用到补丁上。已有实现提供起点，测试帮助比较变体。把“能否满足更多例子”用作筛选依据，不等于证明入选补丁在所有输入上正确。</p>
</div>
</div>
</div>
</section>

假设有十对输入输出。先找一个对第一对有效的程序，加入第二对，看看怎样修改才能两对都对。不断加入新条件，直到盖住关心的那些样例。从这个角度看，它就是一场搜索。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 换一棵子树，三项从对一项到全对"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 18：Swap the highlighted pieces。换一棵子树，三项从对一项到全对" /></figure>
<span lang="en">Swap the highlighted pieces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">12:45</time></div></header>
<div>
<h4 id="p18-title">换一棵子树，三项从对一项到全对</h4>
<p>三对样例是 1→2、2→5、3→10。父代一为 x²+x，得到 2、6、12；父代二为 x+1，得到 2、3、4。两者都只对第一项。</p>
<p>把第一棵树右侧的 x 换成第二棵的常数 1，子代 x²+1 就得到 2、5、10。图下方的循环是评分、选优、交换或微调、再评分。三项全对也不能推出函数唯一。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 从约束出发，逐步保住正确性"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 19：Deductive synthesis · Correct by construction。从约束出发，逐步保住正确性" /></figure>
<span lang="en">Deductive synthesis · Correct by construction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">12:48</time></div></header>
<div>
<h4 id="p19-title">从约束出发，逐步保住正确性</h4>
<p>Manna 和 Waldinger 的例子代表演绎路线。先写约束和不变量，再用证明或保持正确性的改写导出程序。结论相对于那份规格成立，漏写的需求不会自动得到保证。</p>
</div>
</div>
</div>
</section>

可要是做事的代价特别高呢？比如把卫星送到月球，你很难列举所有可能情况，不会因为列的几行都对就放心。这时候才看出“可证明”的分量：要能说明在规定的输入输出空间内，找不到一个输入让程序做错。具体的形式方法今天不展开。

<h3 id="naturalness" tabindex="-1"><time class="recording">13:40</time>–16:19　代码比过去更接近人说的话了吗？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 自然语言能否越过最后一道翻译？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 20：On the Naturalness of Software。自然语言能否越过最后一道翻译？" /></figure>
<span lang="en">On the Naturalness of Software</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">13:43</time></div></header>
<div>
<h4 id="p20-title">自然语言能否越过最后一道翻译？</h4>
<p>Hindle 等讨论软件中反复出现、可预测的表达规律。代码有严格语法，却也由人写给人读。课件借此引出更进一步的设想：用日常语言提出规格。能预测代码模式和能实现任意意图仍是两件事。</p>
</div>
</div>
</div>
</section>

在神经方法刚开始在视觉领域热起来的时候，有一篇谈软件“自然性”的文章让我印象很深。想想几十年来新语言怎么变：最初迁就机器，后来更多迁就程序员。有文档，有书写规范，有重视可读性的 Python、JavaScript；很多在 Java 里非写不可的样板，在 Python 里省掉了。

人负责把自然语言需求翻译成可运行程序。既然两边的距离在缩短，最后这一层，有没有可能也交给机器？

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 学会像程序那样做，还是写出程序？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 21：Program induction vs. program synthesis。学会像程序那样做，还是写出程序？" /></figure>
<span lang="en">Program induction vs. program synthesis</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">15:04</time></div></header>
<div>
<h4 id="p21-title">学会像程序那样做，还是写出程序？</h4>
<p>左侧 DeepCoder 研究产生程序，右侧 Neural Programmer-Interpreters 研究学习执行过程。按本页术语，program induction 强调模型本身表现出目标行为，program synthesis 要留下可独立运行的程序。</p>
<p>前者不要和第 16 页的 inductive synthesis 混同：那里的“归纳”说的是规格来自例子，产物仍是程序。</p>
</div>
</div>
</div>
</section>

以往可以写出文法、建抽象语法树，再定规则怎样变换程序，甚至学习变换规则。神经网络兴起后，人们先拿小而具体的工作试水，比如判断代码属于哪种语言，或预测下一个实体该是类型定义、变量名还是赋值。先在这种任务上看能不能超过手工启发式，不是一上来就写完整项目。

<h3 id="encoding" tabindex="-1"><time class="recording">16:19</time>–19:58　会表示代码、会补一段、会试错，是一回事吗？</h3>

到了 BERT、ELMo 这一波，语言研究已经很会把文本变成向量，再用向量做事。代码也是文本，把那些训练目标移过来，会不会更容易找代码？Uri Alon 等人的 code2vec，名字就让人想到 word2vec。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 给函数体，猜它该叫什么"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 22：code2vec · Predicting a method name。给函数体，猜它该叫什么" /></figure>
<span lang="en">code2vec · Predicting a method name</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">16:18</time></div></header>
<div>
<h4 id="p22-title">给函数体，猜它该叫什么</h4>
<p>代码把元素放进反向位置。上图给 reverseArray 77.34%，reverse 18.18%，subArray 1.45%，copyArray 0.74%。这是给这段代码预测名字的权重，不是跑测试的通过率。</p>
<p>下表看表示空间里的近邻：size 靠近 length、getCount 等名字。把命名线索编码进向量，可以支持后续查找。</p>
</div>
</div>
</div>
</section>

还有一条更直接的路。后来 Ludwig 提到要做 Terminal-Bench 时，我最初的反应是：这跟 NL2Bash 有何不同？回头看差得很远。早在 2018 年，Victoria Lin 等人已经拿一段自然语言，问模型能不能直接给出合要求的命令。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 会写一条命令，就会使用终端吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 23：NL2Bash · Natural language to commands。会写一条命令，就会使用终端吗？" /></figure>
<span lang="en">NL2Bash · Natural language to commands</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">17:12</time></div></header>
<div>
<h4 id="p23-title">会写一条命令，就会使用终端吗？</h4>
<p>表左用日常语言说要求，右边列可能的命令。同一个文件查找需求，可以用不同的筛选和组合方式表达；因此一道题可以有多种正确文本。</p>
<p>此处从描述到命令就结束了。表里没有“执行后看结果、发现不对、换一种写法”这条反馈路径。</p>
</div>
</div>
</div>
</section>

按老师这里的对照，NL2Bash 仍是序列到序列的设定：作者准备若干可接受的写法，拿模型输出与它们作近似文本比较。没有让模型在真实环境中一轮一轮试。**写出来的是终端命令，不代表答题过程用过终端。**

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 让文字和代码进入同一个判别任务"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 24：CodeBERT · Natural language and code。让文字和代码进入同一个判别任务" /></figure>
<span lang="en">CodeBERT · Natural language and code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">18:31</time></div></header>
<div>
<h4 id="p24-title">让文字和代码进入同一个判别任务</h4>
<p>左边一对训练材料：从函数文档抽出“把内存规格换算成 MiB”的描述，配上实际函数。右边上支处理自然语言，下支处理代码；各自遮住若干词元，由生成器补候选。</p>
<p>拼给联合判别器后，逐个位置判断原词还是替换词。图画的是表示学习的训练信号，不是让模型运行函数来验证换算。</p>
</div>
</div>
</div>
</section>

从编码器这边看，可以把文字查询和代码映到向量空间，在那里比相似度，而不是死扣原文匹配。这一时期不少工作报告检索有改善。从解码器或编码器—解码器那边看，则可以给程序留个空，请模型填回来。

大家平时学因果语言建模，通常是给前文猜下一个词元。Daniel Fried 等人的一条思路是填中间：前面的代码给你，后面的代码也给你，决定缺的这一段。代码恰好很适合检验两头信息能不能一起用。

## 从文本比较到边写边试

<h3 id="similarity" tabindex="-1"><time class="recording">19:58</time>–22:09　改进相似度指标，为什么仍不够？</h3>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 文字相似之外，还比什么？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 25：CodeBLEU · Syntax and data flow。文字相似之外，还比什么？" /></figure>
<span lang="en">CodeBLEU · Syntax and data flow</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">19:57</time></div></header>
<div>
<h4 id="p25-title">文字相似之外，还比什么？</h4>
<p>从左到右看：给关键代码片段不同权重，比较语法树里重合的子树，再比较变量之间的数据依赖。与原本的 BLEU 一起，合成考虑代码结构的指标。</p>
<p>结构匹配能奖励某些等价写法，但没有实际执行分支，漏一个边界仍可能拿高分。</p>
</div>
</div>
</div>
</section>

生成了东西，总得有判断好坏的办法。当时会从 BLEU 和其他文本比较方法出发，琢磨哪些相似性在代码里更重要，再加权组合。要说这个指标有用，就拿人或执行结果已经判过的程序对来试：同样做对一件事的，分数是否高？明明做不同事的，分数是否低？

老师问完这一段有没有问题，转向第一轮评测。这里好些名字大家见过，请多留意为什么一项工作会带出下一项。也许下课后，你就能想出自己想发的编程基准。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 第一轮评测：究竟要改变什么？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 26：LMs that Code · Evaluation Pt. 1。第一轮评测：究竟要改变什么？" /></figure>
<span lang="en">LMs that Code · Evaluation Pt. 1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">20:48</time></div></header>
<div>
<h4 id="p26-title">第一轮评测：究竟要改变什么？</h4>
<p>前面讨论怎样生成候选。接下来依次检查三个变量：用什么判、让不让试、拿什么工作来试。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 先把出发点钉住"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 27：From embeddings to execution。先把出发点钉住" /></figure>
<span lang="en">From embeddings to execution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">21:23</time></div></header>
<div>
<h4 id="p27-title">先把出发点钉住</h4>
<p>code2vec、CodeBERT 代表将查询或程序变成向量；CodeXGLUE、CodeT5、PLBART 一组指向自然语言到代码的任务与方法。CodeBLEU 拿输出和参考程序作比较。</p>
<p>下方给出后面的方向：从小程序与参考答案的相似度，转到在 GitHub 仓库上实际运行检查。</p>
</div>
</div>
<p class="text-sm text-ink-2">先出现两组做法，<time class="recording">21:58</time> 可见下方预告框，把讨论引向可执行的题目。</p>
</div>
</section>

到 2010 年代末、2020 年代初，向量已经能用来查找，生成也开始像样，衡量方法却大多还停在写出来像不像。接下来方法会变，用途会变，但撬动整个方向的更大因素是评测。

<h3 id="factorial" tabindex="-1"><time class="recording">22:09</time>–25:19　一个字符的差别，真的只该扣一点分吗？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 第一个转折：像答案未必算对"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 28：Observation 1 · Code similarity。第一个转折：像答案未必算对" /></figure>
<span lang="en">Observation 1 · Code similarity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">22:08</time></div></header>
<div>
<h4 id="p28-title">第一个转折：像答案未必算对</h4>
<p>讨论的是功能正确性。若关心的是可读性、风格或维护成本，仍可另设要求，不能用相似度独自担任功能裁判。</p>
</div>
</div>
</div>
</section>

今天听起来很直白，五六年前却是一次方向转换。两段程序几乎一模一样，漏掉一个必需的符号，照样可能完全不能用。那把相似度当优化目标，往上爬得到底是不是我们在乎的能力？把它当执行奖励的替身，研究的答案不完全一致，整体上并不可靠。

> **编者校读**　老师随口用了“Python 少一个分号”的例子。Python 通常不要求行尾分号；更切实的例子是条件头漏了冒号。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 阶乘：更像参考实现的那份，少乘了一项"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 29：Factorial · BLEU vs. reference。阶乘：更像参考实现的那份，少乘了一项" /></figure>
<span lang="en">Factorial · BLEU vs. reference</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">22:57</time></div></header>
<div>
<h4 id="p29-title">阶乘：更像参考实现的那份，少乘了一项</h4>
<p>参考循环把 n 也乘进去。A 递归，和参考文本差得远，图示 BLEU 只有 23；输入 5，算出 120。B 几乎照抄循环，得分 86，但右端没包含 5，只算出 2×3×4＝24。</p>
<p>图中蓝条写 BLEU；老师口头以 CodeBLEU 一类相似度作类比。两数是页上示意，不是这两段代码的实测 CodeBLEU。</p>
</div>
</div>
</div>
</section>

看这个阶乘。按相似度选，B 很有吸引力，可让面试官检查一下，就会指出循环边界错了。A 的写法差得多，却算对了。由此再问深一点：我们是想让模型**像人一样写**，还是只要它**把工作做对**？无论用 Claude Code 还是 Codex，这个问题都值得常问。

有人抱怨早期 Claude 写的程序里到处是 `try/except`。一种猜测是，后训练奖励很在乎不要显露错误。把异常吞掉，表面上就没有错误了，可问题没解决。老师把它当作奖励信号没对准目标时可能发生的事，并没有给出厂商训练配方。可读性、可维护性当然有价值；只看能否完成任务也有理由。要先说明究竟奖哪一种。

<h3 id="human-eval" tabindex="-1"><time class="recording">25:19</time>–28:07　运行测试以后，为什么还要重复抽样？</h3>

2021 年 Mark Chen 等人的工作把这个转折推到大家面前。当时 Codex 这个名字首先指代码模型；如今同一个名字也用来指编码产品和脚手架。跟当时的模型一起出现的测试叫 HumanEval。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把评分权交给运行结果"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 30：HumanEval · Evaluating Language Models Trained on Code。把评分权交给运行结果" /></figure>
<span lang="en">HumanEval · Evaluating Language Models Trained on Code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">25:23</time></div></header>
<div>
<h4 id="p30-title">把评分权交给运行结果</h4>
<p>Chen 等介绍 Codex 与 HumanEval 的工作。这里的 Codex 指 2021 年的代码模型。给一份题目，让候选程序接受执行测试，而不是要求它复刻某位作者的文本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 被测对象是一段独立的 Python 函数"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 31：164 original problems · Unit tests。被测对象是一段独立的 Python 函数" /></figure>
<span lang="en">164 original problems · Unit tests</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">25:33</time></div></header>
<div>
<h4 id="p31-title">被测对象是一段独立的 Python 函数</h4>
<p>高亮处圈定输入和评价：给文档字符串，生成独立函数；为 164 道原创题配单元测试，检查程序理解、算法和简单数学。数量 164 指题，不是每题的测试条数。</p>
</div>
</div>
</div>
</section>

题不多，也像相对简单的面试题。真正改变的是不再给 BLEU 或 CodeBLEU，而是执行，拿不同输入看输出。这个例子你们应该都能做。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · “偶”和“奇”分别修饰什么？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 32：Odd elements in even positions。“偶”和“奇”分别修饰什么？" /></figure>
<span lang="en">Odd elements in even positions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">26:18</time></div></header>
<div>
<h4 id="p32-title">“偶”和“奇”分别修饰什么？</h4>
<p>先取从 0 开始的偶数下标，再保留值为奇数的元素，最后相加。[5,8,7,1] 取 5 与 7，得 12；五个 3 取第 0、2、4 项，得 9；[30,13,24,321] 的偶数位都是偶值，得 0。</p>
</div>
</div>
</div>
</section>

再往前一步，是你们几周前学过、作业也用到的 pass@k。为什么同一道题不只跑一次？即使还没有智能体，神经生成本身就有波动。传统的确定性方法常反复给同一个解，这里的模型未必。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 重复生成，怎样不受排列顺序影响？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 33：HumanEval · pass@k。重复生成，怎样不受排列顺序影响？" /></figure>
<span lang="en">HumanEval · pass@k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">26:25</time></div></header>
<div>
<h4 id="p33-title">重复生成，怎样不受排列顺序影响？</h4>
<p>每题先有 n 份候选，c 份通过。从中不放回地选 k 份，共有 C(n,k) 种选法；全错有 C(n−c,k) 种。用 1 减去后者所占的比例，再跨题平均。这里要求 n ≥ k。</p>
<p>右表是 HumanEval，不是仓库任务。以 Codex-12B 为例，k 取 1、10、100 时依次为 28.81%、46.81%、72.31%；GPT-J 6B 的同三列为 11.62%、15.74%、27.74%。</p>
</div>
</div>
<p><strong>读公式：</strong>原文片段写实验每题采 200 份，k 最大取 100。课堂说“生成 100 份”是在举例。这里算的是入选的 k 份中至少有一份过关，既不是每份都对，也不保证部署时有办法从中挑出它。</p>
</div>
</section>

假设采了一百份候选。如果恰巧把成功的排在前面，再看“前几份有没有过”，很容易被这一次排列左右。换成在所有同样大小的子集上算，问题就清楚了：给 k 次机会，至少解出一次的可能性多大？今天读编码系统论文还经常会碰到它。

老师感叹，这不过是五年前。当时在不太难的函数题上，一次只对约三成，如今已经在谈从头造出大型作品了。这是对任务跨度的感慨，不是拿两种基准串成同一条提升曲线。

<h3 id="intercode" tabindex="-1"><time class="recording">28:07</time>–30:53　如果模型也能看到出错的那一刻呢？</h3>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 第二个转折：评分时能运行，不等于写的时候能试"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 34：Observation 2 · Coding is interactive。第二个转折：评分时能运行，不等于写的时候能试" /></figure>
<span lang="en">Observation 2 · Coding is interactive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">28:01</time></div></header>
<div>
<h4 id="p34-title">第二个转折：评分时能运行，不等于写的时候能试</h4>
<p>人会先写、执行、看错误、修订。把执行放在提交之后只解决了评分问题；只有在提交之前把观察送回来，下一次动作才可能改变。</p>
</div>
</div>
</div>
</section>

HumanEval 仍然是题目进、答案出。可我们自己是这么写程序的吗？通常写一点就跑；看到错误，有时甚至是段错误，再回来改。既然 ReAct 这样的做法已经出现，给模型配好环境和工具，让它在回路里修订，会发生什么？

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 一道 h 指数题里少了哪支箭头？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 35：APPS · Problem, generated code, tests。一道 h 指数题里少了哪支箭头？" /></figure>
<span lang="en">APPS · Problem, generated code, tests</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">28:56</time></div></header>
<div>
<h4 id="p35-title">一道 h 指数题里少了哪支箭头？</h4>
<p>找最大的 h，使至少 h 篇文章各有不少于 h 次引用。左边样例 [3,0,6,1,4] 的答案是 3。中间是生成的函数，右边两组测试标出 4 和 15。</p>
<p>APPS 图注说评测框架有一万道难度不同的生成题。箭头从题到程序再到测试，没有从测试回到生成者。图中的绿勾是例图标记，不是完整程序的正确性证明。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者核算：</strong>中栏代码和右边的数字有出入。按图中从 h＝0 起、用 counts[h−1] ≥ h 决定再加一的写法，第一组降序前五项是 6、5、4、4、3，h＝4 时还会再加一次，得到 5 而不是图示的 4。读图应取其单向流程，不宜照抄示例循环。</p>
</div>
</section>

HumanEval、APPS、MBPP 在这里用来代表没有往返的设定。接下来这篇 InterCode 是我们自己的工作。在 SWE-bench 和 Terminal-Bench 之前，我们就想把当时熟悉的静态题放进一个可交互的环境。老师举了 MBPP、HumanEval、NL2Bash，还拿 BIRD-SQL 说明“把自然语言问题变成一条 SQL”这一类题。这里是在举原有题型，不是逐项开列最终发布版数据来源。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 把一次作答改成一次会话"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 36：InterCode · Execution feedback。把一次作答改成一次会话" /></figure>
<span lang="en">InterCode · Execution feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">29:11</time></div></header>
<div>
<h4 id="p36-title">把一次作答改成一次会话</h4>
<p>InterCode 的问题是：给模型能反复使用的终端，让它按 ReAct 循环修改候选，和直接交答案相比会怎样？这也是 John Yang 参与的研究。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 把执行结果当作下一步的输入"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 37：InterCode · Interactive coding as RL。把执行结果当作下一步的输入" /></figure>
<span lang="en">InterCode · Interactive coding as RL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">29:21</time></div></header>
<div>
<h4 id="p37-title">把执行结果当作下一步的输入</h4>
<p>高亮的主张是：静态地把指令翻成代码，漏掉了人用来纠错、澄清歧义和拆解问题的反馈。换成强化学习式的环境刻画，代码是动作，执行反馈是观察。用这种形式描述，不代表每次评测都在更新权重。</p>
</div>
</div>
</div>
</section>

把原来的一轮摆在左边。现在把刚才的环境都接上，再看右边。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 同一道数据库题，只交一次"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 38：Single turn · Evaluate after first action。同一道数据库题，只交一次" /></figure>
<span lang="en">Single turn · Evaluate after first action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">30:12</time></div></header>
<div>
<h4 id="p38-title">同一道数据库题，只交一次</h4>
<p>从左到右：先告诉模型这是怎样的数据库、用什么语言，再给自然语言问题。模型交出第一条动作，立刻评分。即便动作在数据库上真的执行过，模型也没有第二次机会。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 哪一边知道是否已经成功？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 39：InterCode · Agent and environment。哪一边知道是否已经成功？" /></figure>
<span lang="en">InterCode · Agent and environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">30:17</time></div></header>
<div>
<h4 id="p39-title">哪一边知道是否已经成功？</h4>
<p>左图把观察返回给智能体，直到主动结束或用尽轮次。右图把容器定义、数据和奖励函数装进环境。智能体根据问题与观察提出动作；环境执行，返回奖励、观察、结束标志和附加信息。</p>
<p>能把信息交给评测程序，不等于应该把整份反馈给答题模型。若裁判额外说了一句“这还不对”，信息条件就变了。</p>
</div>
</div>
</div>
</section>

从亲身经历说，当时麻烦的很大一部分就是把线接通。今天见过 Harbor、写过 Dockerfile，觉得这很自然。在那时，把一次 GPT 调用的结果变成终端里实际发生的动作，再把结果送回来，并不现成。用 Dockerfile 定义环境，起容器，把 ReAct 循环放进去，这些后来常见的零件在这里就已经凑到了一起。

<h3 id="qa-reward" tabindex="-1"><time class="recording">30:53</time>–34:10　问答：一段对话的奖励应该落在哪一步？</h3>

**同学：** 这种来回交谈怎么奖？如果换成实际服务里的对话，又怎样设计奖励函数？

**John Yang：** 你问的是多轮交互的奖励信号。回到评测课，先分结果奖励和过程奖励。前一种只问最后的解行不行；后一种还要求用合适的方式走到那里，可以连整条轨迹一起评。

编程里目前更常用的是结果奖励。给过程加分当然诱人，尤其是想让代码更好读、更像人写的时候。可设想我鼓励写说明，用文档行数计分。强化学习的优化压力足够大，模型也许就在那儿写出一大段话；分涨了，对读代码的人未必有帮助。想奖励的东西和能方便数出来的东西隔着一道缝。

**同学追问（32:49 起）：** 我更关心的是客户支持智能体……那样的回答又怎样给奖励？

> **听辨边界**　32:54 附近英文人工字幕两处标为听不清，伴随版的中文也不足以确定具体设问。这里保留能确认的客服场景，不补写同学的假设。

**John Yang：** 可以看 τ-bench。它也能把对话落到一个结果上。顾客要求取消订单，就去查订单数据库：对应编号的状态变成已取消了吗？很多事都可以这样写成测试。

据我了解，这种评分并不额外要求“必须十轮之内办完”或者“必须表现得足够亲切”。大家往往不希望基准过分规定解题路径。至于某个产品要不要那样的服务标准，是另一件事。

<h3 id="retry-signal" tabindex="-1"><time class="recording">34:10</time>–36:32　只提醒一句“还不对”，对照还公平吗？</h3>

回到 InterCode。我们把同一批模型在多种题上的单轮和多轮表现放在一起看。这里挑 InterCode-Bash，它从 NL2Bash 这类任务发展而来。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 单轮和最多十轮，谁多知道了一件事？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 40：InterCode-Bash · Single Turn vs. Try Again。单轮和最多十轮，谁多知道了一件事？" /></figure>
<span lang="en">InterCode-Bash · Single Turn vs. Try Again</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">34:18</time></div></header>
<div>
<h4 id="p40-title">单轮和最多十轮，谁多知道了一件事？</h4>
<p>表里 1–4 指四个文件系统上的不同任务组，不是第几次尝试。左右各有一列 All，下面只抽这两列（成功率，%）。粗体表示各列最优。</p>
<p>Try Again 允许交互且可能提示答案不对，不能把差值全算成终端本身的贡献。各行汇总都提高，不等于每个子格都涨，例如 text-bison-001 在第 4 组两边都是 22.2。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">模型</th><th scope="col">单轮</th><th scope="col">Try Again</th></tr></thead>
<tbody>
<tr><td>text-davinci-003</td><td>24.6</td><td>38.7</td></tr>
<tr><td>GPT-3.5 Turbo</td><td>34.5</td><td>46.5</td></tr>
<tr><td>GPT-4</td><td>34.0</td><td>48.5</td></tr>
<tr><td>text-bison-001</td><td>17.0</td><td>22.5</td></tr>
<tr><td>chat-bison-001</td><td>17.7</td><td>19.2</td></tr>
<tr><td>Vicuna-13B</td><td>16.0</td><td>24.5</td></tr>
<tr><td>StarChat-16B</td><td>17.7</td><td>23.7</td></tr></tbody>
</table>
</div>
</section>

单轮没有终端可试。右边名字起得不太好，叫 Try Again。它可以在环境里反复做，还多给了一条线索：不告诉你错在哪里，只告诉你“这个解不对，请继续”。如果你在审稿，应该指出这也算泄露了部分信息，比较不完全公平。

尽管如此，迭代看起来确实有用。可离全对还很远。那时一些模型显然还没准备好这样工作。Carlos 在嘉宾课也谈过，我们不得不反复调整提示，把终端回执处理得像在同人交谈，因为当时训练出来的是聊天模型。题目暴露出这个缺口后，训练也开始覆盖不止聊天的场景。

> **数字口径**　讲者用“四成到六成”概说提升幅度。上页 Bash 的 GPT-4 全组实际是 34.0% 到 48.5%，不能拿口头近似代替 All 列。

<h3 id="turn-budget" tabindex="-1"><time class="recording">36:32</time>–37:49　为什么有些线到第二轮就平了？</h3>

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 再给一轮，还能多解决多少？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 41：Success rate vs. interaction turns。再给一轮，还能多解决多少？" /></figure>
<span lang="en">Success rate vs. interaction turns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">36:31</time></div></header>
<div>
<h4 id="p41-title">再给一轮，还能多解决多少？</h4>
<p>左图是 Bash，右图是 SQL。横轴是可交互轮数，从 1 到 10；纵轴是成功率，两图刻度不同。每条线追踪一个模型，不是一次运行的分数随时间累积。</p>
<p>蓝线 GPT-4 在 Bash 上前两轮从约 34% 到 45%，此后接近 49%；在 SQL 上前几轮之后仍能爬升，到第十轮约 74%。有的线很早就走平，增加轮数的边际收益要看任务和模型。</p>
</div>
</div>
</div>
</section>

现在回头看，这很像一张早期的推理时计算图。多给一轮，相当于多给时间和计算，有没有换来更多正确解？一些弱模型很快走平，GPT-4 的趋势当时尤其让人兴奋。还要分任务读，不能光看两条线哪条画得高。

这项工作早于后来那波强化学习热潮。设想让同一个模型做一百次，有时成功，有时失败。既然成功的行为已经在它能生成的范围内，有没有办法调整权重，使它更常朝成功解走？老师拿后来 DPO、GRPO 等方法的研究兴趣作联系。图本身比较的是交互轮数，不是用来证明哪种训练算法有效。

## 从补一个函数到维护一个仓库

<h3 id="real-work" tabindex="-1"><time class="recording">37:49</time>–40:56　就算能试错，面试题像平时的工作吗？</h3>

现在按顺序复盘。第一次问的是判分像不像真的；第二次问的是工作方式像不像真的；第三次轮到问题本身。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 第三个转折：题目本身像工作吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 42：Observation 3 · Real-world SWE。第三个转折：题目本身像工作吗？" /></figure>
<span lang="en">Observation 3 · Real-world SWE</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">37:50</time></div></header>
<div>
<h4 id="p42-title">第三个转折：题目本身像工作吗？</h4>
<p>改成执行评分，又允许交互，仍可能只是在反复解一个已经切好的小函数。真实工程师上来往往还不知道哪儿出了问题。</p>
</div>
</div>
</div>
</section>

当然，面试也算工作生涯的一部分。你向面试官写了一回归并排序，大家聊得也投机，于是拿到工作。希望下次要再写归并排序，不是因为你又在面试了。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 面试也是职业经历的一部分"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 43：The interview stage。面试也是职业经历的一部分" /></figure>
<span lang="en">The interview stage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">38:33</time></div></header>
<div>
<h4 id="p43-title">面试也是职业经历的一部分</h4>
<p>这页用一道最长无重复字符子串题开玩笑。左侧划好题界，右侧就能交程序；完成面试当然有用，但并未检验维护一个陌生项目的能力。</p>
</div>
</div>
</div>
</section>

SWE-bench 大家听过，我不打算再把它从头讲一次。模型能补函数当然很了不起，但下一个问题是什么？“既然它已经能做这个，那换成那个呢？”听起来简单，许多编程评测正是这么往前走的。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 把一道题放回一整个项目"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 44：scikit-learn · A whole codebase。把一道题放回一整个项目" /></figure>
<span lang="en">scikit-learn · A whole codebase</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">39:38</time></div></header>
<div>
<h4 id="p44-title">把一道题放回一整个项目</h4>
<p>左图把 scikit-learn 仓库的结构铺开，成簇节点强调规模和分支，不能据点的颜色读出哪个文件有错。右边列出公开接口、依赖关系、文档、多名维护者和用户。</p>
<p>先在长上下文中定位，弄清函数相互作用，再遵守项目结构和风格。同一个局部改动可能改变许多调用者的行为。</p>
</div>
</div>
</div>
</section>

还记得 Terminal-Bench 的嘉宾说手工出一道好题有多费事吗？人工编题当然可以。可在当时的学术研究里，MMLU、SuperGLUE 那样的评测动辄成百上千道任务。如果请十五个人每天各写一道，凑到一千道仍要很久。能不能找到一种既真实、又难、还能规模化的天然试验场？

开源开发恰好留下了很多成对的问题和修复。围绕这些记录搭建环境，让模型回到问题尚未解决的那一刻。这种可扩展性和“像真实工作”一样，是当时看中它的理由。

<h3 id="issue-localize" tabindex="-1"><time class="recording">40:56</time>–43:17　修仓库为什么先得学会找地方？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 问题在前，合并修复在后"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 45：OSS development · Issue → merged PR。问题在前，合并修复在后" /></figure>
<span lang="en">OSS development · Issue → merged PR</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">40:56</time></div></header>
<div>
<h4 id="p45-title">问题在前，合并修复在后</h4>
<p>时间线从 v1.1 指向 v1.2。绿色报告说 QDP 指令被错误地限定为大写；紫色修复声明处理大小写并关联 #14363。版本之间天然留下了“当时哪里不对”和“后来怎样改”的一对记录。</p>
<p>图里的小段差异却是 Sphinx 文档字符串处理代码，和 QDP 题名不符。把它当作配对关系示意，不拿这段代码解释 QDP 的实际修法。</p>
</div>
</div>
<p class="text-sm text-ink-2">40:58 时间轴淡出。40:58.30 可见下一页的黑色仓库框，41:00 已换成 SymPy 实例。这里不是现场修改仓库。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 同一张图，这次看怎样出题"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 46：SWE-bench · Issue, repository, tests。同一张图，这次看怎样出题" /></figure>
<span lang="en">SWE-bench · Issue, repository, tests</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">40:59</time></div></header>
<div>
<h4 id="p46-title">同一张图，这次看怎样出题</h4>
<p>问题文本与旧代码在左，模型生成修订在中，右边对比测试前后。目标是让原来的失败消失，同时不把相关的既有成功改坏。</p>
<p>与第 8 页相比，这次要看的是如何借已有项目记录构造题，而不是如何定义智能体。</p>
</div>
</div>
</div>
</section>

老师说这组图之前见过，很快翻了过去。看一道具体的题：执行仍放在类似 InterCode 的终端环境里，可输入不再是一个 Python 或 Java 文件，而是整个代码库。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 同一个 PR 的两半，千万别喂反"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 47：Test patch vs. gold patch · SymPy。同一个 PR 的两半，千万别喂反" /></figure>
<span lang="en">Test patch vs. gold patch · SymPy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">41:00</time></div></header>
<div>
<h4 id="p47-title">同一个 PR 的两半，千万别喂反</h4>
<p>左侧是 SymPy 问题 #17006、PR #17022 与修前提交。把 [[1,2],[3,4]] 加上单位矩阵，本应只给对角各加一，得到 [[2,2],[3,5]]；生成代码却把 I 当成虚数单位。</p>
<p>右上测试补丁要求单位阵能打印成对应的数组构造，右下参考补丁改变打印逻辑。一个用来验行为，一个展示历史修法；参考实现不该作为答案提示。</p>
</div>
</div>
</div>
</section>

早期有些轨迹花了九成的篇幅在漫无目的地找，最后还没找到。只补一个指定函数时，不存在“先找对文件”这个子问题。现在即使知道应该做什么，也得知道改在哪里。这就是 Carlos 所说的长上下文能力为什么也会在 SWE-bench 上露出来。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 在几千个文件里，找到要改的一两个"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 48：SWE-bench · Size and distribution。在几千个文件里，找到要改的一两个" /></figure>
<span lang="en">SWE-bench · Size and distribution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">42:08</time></div></header>
<div>
<h4 id="p48-title">在几千个文件里，找到要改的一两个</h4>
<p>左图是 12 个仓库的题数，Django 850、SymPy 386、Flask 11，长短不一。右表按题汇总，不是各仓库等权。下列两数依次为平均值和最大值。</p>
<p>问题 195.1 / 4,477 词；非测试文件 3,010 / 5,890 个，非测试代码约 43.8 万 / 88.6 万行。参考补丁改动 32.8 / 5,888 行，涉及 1.7 / 31 个文件、3 / 36 个函数。</p>
<p>要从失败转为通过的测试 9.1 / 1,633 个，测试总数 120.8 / 9,459 个。各列最大值不必来自同一道题。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>快翻：</strong>42:08.40 仍见讲台，42:08.50–42:08.90 的取样可见此表，42:09 已是成绩页。上方跳转从 42:08 起。老师未逐项念出这些数值。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 补丁能打上去，离解决还差多远？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 49：Resolved vs. Apply。补丁能打上去，离解决还差多远？" /></figure>
<span lang="en">Resolved vs. Apply</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">42:09</time></div></header>
<div>
<h4 id="p49-title">补丁能打上去，离解决还差多远？</h4>
<p>左表按“解决率 / 可应用率”读，单位为 %。Claude 3 Opus 为 3.79 / 46.56，Claude 2 为 1.97 / 43.07，ChatGPT-3.5 为 0.17 / 26.33，GPT-4 Turbo 为 1.31 / 26.90；SWE-Llama 7B、13B 均只解决 0.70，应用率却有 51.74 和 53.62。</p>
<p>右图只看 Claude 2。纵轴是任务比例，橙为应用、蓝为解决。按总输入词元从不足 2 万分到超过 10 万，橙柱下降明显；若横轴只看问题文本长度，变化小得多。长度和难度相关，图本身不是控制变量实验。</p>
</div>
</div>
</div>
</section>

早期成绩相当低。老师把起点放在 2023 年秋，又回顾了后来 Verified 上的迅速进展，认为到 2025 年左右，它对强系统的区分已经变弱。这里是他对研究使用情况的概括；后面的模型报告时间图仍有更晚的数据点。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 从给一份答案，到交一个改过的环境"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 50：Evaluation Pt. 1 · 2020 → 2024。从给一份答案，到交一个改过的环境" /></figure>
<span lang="en">Evaluation Pt. 1 · 2020 → 2024</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">42:29</time></div></header>
<div>
<h4 id="p50-title">从给一份答案，到交一个改过的环境</h4>
<p>上半部描述早期常见做法：给自然语言，直接生成程序，按和参考答案的相似程度打分。下半部描述另一端：在终端内迭代，交付后运行隐藏测试。这里是研究演变的两端，不是所有 2024 年系统都能交互。</p>
</div>
</div>
</div>
</section>

想象我现在不让你碰电脑，只给一次机会在黑板上写完归并排序。以前的设定差不多就是如此。现在相当于把电脑交给你，让你操作、试、修改整个项目。题、判法和工作条件都变了。老师在 43:11 征询问题，随即转到解题的一方。

## 怎样替模型设计工作台？

<h3 id="recursive" tabindex="-1"><time class="recording">43:17</time>–46:00　工具已经给了，为什么还要造脚手架？</h3>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 为什么给了终端，还是修不好？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 51：LMs that Code · Agents。为什么给了终端，还是修不好？" /></figure>
<span lang="en">LMs that Code · Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">43:19</time></div></header>
<div>
<h4 id="p51-title">为什么给了终端，还是修不好？</h4>
<p>转向答题者。任务、底模和判分方法先别动，看看模型与计算机之间的接口还能改什么。</p>
</div>
</div>
</div>
</section>

> **画面 · 43:24**　重新出现[第一轮评测小结](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p50)的两组文字，但页眉已经改成 Agents。不是简单回翻；讲者接下来还要给这两组文字加一个新问题。

InterCode 里连简单任务都能看到，很多模型多转几轮也不再进步。那该怎么办？回看 2024 年，大家集中试的是一套脚手架应该长什么样、提供哪些工具。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 在两代评测之间加一层可设计的接口"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 52：Scaffold · Middleware。在两代评测之间加一层可设计的接口" /></figure>
<span lang="en">Scaffold · Middleware</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">43:24</time></div></header>
<div>
<h4 id="p52-title">在两代评测之间加一层可设计的接口</h4>
<p>沿用前面的 2020 / 2024 对照，新添底部问题：模型如何接触环境，会显著影响得分。位于二者之间的脚手架可以改变动作格式、回执内容和历史，而不必立即训练一个新模型。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">43:24</time> 先出现上面两组对照，<time class="recording">43:51</time> 下方才出现关于脚手架的提问。</p>
</div>
</section>

接着又有两种尝试。一种是把这套东西对准它自己，能不能用编码智能体去改进脚手架？老师举 Darwin Gödel Machine、Meta-Harness 这类工作说明方向。另一种是收集大量操作轨迹，让模型学会带着这套工具解题。

到 2026 年末，大家很爱谈 RSI，也就是递归自我改进。可以先别把它想得很玄。从离评测最近、推理时就能改的那一层开始：改工具、改循环，观察成绩。再往前推，能不能让模型参与后训练？于是有了这类数据和 PostTrainBench 一类评价。再往前，能不能参与预训练？

去上有关深度学习实验或者 CS336 的课，也会碰到“AI 能不能做 AI 研究”这个问题。拆开来，可能是在请一个编码智能体改脚手架、改后训练过程，或者改预训练。老师强调，这是用几分钟讲一条研究思路，不是说这些阶段的自动化都已经完成。

<h3 id="one-shot" tabindex="-1"><time class="recording">46:00</time>–47:20　原始检索基线少了哪次提问？</h3>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 先选文件、再交补丁，和训练模型分开读"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 53：RAG baseline · SWE-Llama。先选文件、再交补丁，和训练模型分开读" /></figure>
<span lang="en">RAG baseline · SWE-Llama</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">45:57</time></div></header>
<div>
<h4 id="p53-title">先选文件、再交补丁，和训练模型分开读</h4>
<p>上面讲推理：把 issue 当查询，用稀疏检索选相关文件，模型一次交出补丁。下面的图讲另一件事：如何用软件工程数据训练 SWE-Llama。</p>
<p>CodeLlama-Python 7B / 13B 配上来自 37 个仓库、约 19,000 对问题和 PR 的训练数据，做 LoRA 微调。图标序列最长 30K 词元，借助 Flash Attention 和多 GPU 序列处理。训练集规模不是测试题数。</p>
</div>
</div>
</div>
</section>

回到 SWE-bench 当年的做法。虽然借用了 InterCode 的一些基础设施，基线并没有真的跑完整的交互循环。看起来和第一次作业有点像：建索引，拿它找材料。可你们的作业里索引是一件可反复调用的工具，可以继续找邮件或记忆。

这里却只有检索、生成这一次传递。把 GitHub 问题交给 BM25，取一批最相关的文件，模型就着这批文件直接写补丁。第一次没找到，或读了以后才意识到该去另一处，都没有再问环境的机会。今天看这是个很简单、也很弱的基线。

<h3 id="silent-output" tabindex="-1"><time class="recording">47:20</time>–49:26　没有标准输出，是失败，还是成功得很安静？</h3>

有了 InterCode，又有 SWE-bench，为什么不干脆把两者一接？前者在小题上确实有效，可现在要在一整个代码库里迭代。换了难度，失败的模样也变了。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 最短的循环把什么原样交还了？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 54：GPT-4 + terminal?。最短的循环把什么原样交还了？" /></figure>
<span lang="en">GPT-4 + terminal?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">47:23</time></div></header>
<div>
<h4 id="p54-title">最短的循环把什么原样交还了？</h4>
<p>例题要把目录树里的文本合成一份。左图从确认所在位置、列目录到查目标文件，每次 Bash 动作后都把原始输出送回，再由模型决定何时交卷。</p>
<p>这种接法几乎不加工信息。人会忽略噪声、利用编辑器定位，早期聊天模型却可能把沉默或成千行输出都读错。能收发文本，不等于能有效操作。</p>
</div>
</div>
</div>
</section>

老师回忆早期一个聊天模型的轨迹。文件操作会改变状态，却不一定打印任何东西。最早的接口直接把空文本交回去。模型把它当成一个不说话的用户，以为对方不满意，反复做已经尝试过的事。过了约十轮，仍在责怪自己没有做好。

> **编者说明**　这里的风险是误读空回执后重复有副作用的动作。应核对执行状态、必要时只读检查目标状态，而不是拿重试次数当凭据。空输出不自动等于成功，更不表示用户在催促。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 同一个编辑器，用户已经变了"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 55：LMs differ from human users。同一个编辑器，用户已经变了" /></figure>
<span lang="en">LMs differ from human users</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">48:52</time></div></header>
<div>
<h4 id="p55-title">同一个编辑器，用户已经变了</h4>
<p>右边的 IDE 把目录、代码、多处提示同时摆在屏幕上；人能扫视、跳转、忽略无关行。左边的模型一次离散地做一步，容易受噪声影响，也不能假定纯文本通道能看到图形线索。</p>
<p>导航、查找和编辑依然有用；应保留这些能力，另想办法表达它们。</p>
</div>
</div>
</div>
</section>

把语言模型送进陌生环境，常见的瓶颈不是想不出答案，而是缺合适的动作，或者读不懂环境返回的东西。脚手架是第一处可以下手的地方。刚才那种情况，哪怕只是明确回一句“没有标准输出”，也比把一段沉默当成对话要好。

<h3 id="edit-guard" tabindex="-1"><time class="recording">49:26</time>–52:49　一个“替换这些行”的动作够不够？</h3>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 把 InterCode 的回路接到一座仓库上"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 56：SWE-agent · ReAct for SWE-bench。把 InterCode 的回路接到一座仓库上" /></figure>
<span lang="en">SWE-agent · ReAct for SWE-bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">49:30</time></div></header>
<div>
<h4 id="p56-title">把 InterCode 的回路接到一座仓库上</h4>
<p>左边是语言模型，右边是有项目文件的机器。中间上行给模型一小套能表达意图的命令，下行送回筛过的观察。任务来自 SWE-bench，负责决定下一步的是模型，接口由 SWE-agent 提供。</p>
</div>
</div>
</div>
</section>

SWE-agent 那篇论文主要问的就是，能不能在接口层干预，让同一模型做得好得多？想象只有终端、没有 VS Code，常见的文本替换工具对分隔符、空格和转义很挑剔。当时的模型既不熟悉这些写法，也不擅长从长文件里隔出正确的几行。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 说“换了 agent”，究竟换了哪一层？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 57：ACI · Harness · Scaffold。说“换了 agent”，究竟换了哪一层？" /></figure>
<span lang="en">ACI · Harness · Scaffold</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>画面未核</span></div></header>
<div>
<h4 id="p57-title">说“换了 agent”，究竟换了哪一层？</h4>
<p>同图再看一次，焦点移到中间的桥。本页把 ACI、harness、scaffold 乃至口语里的 agent 都用来指促进交互的这一层。</p>
<p>实际做对照时，仍应分别报出底模、可调用的工具、循环和上下文策略。品牌名相同或都叫 agent，不代表设置相同。</p>
</div>
</div>
<p class="text-ink-2"><strong>画面未核：</strong>50:02 左右由第 56 页切向讲台，至 50:22 只露出两页共有的 LM Agent 图块，区别两页的题干在镜头外。回到整屏时已经是第 58 页，不能把这段都算给第 57 页，也不能断言它被跳过。</p>
</div>
</section>

于是先造文件编辑器。给出开始行、结束行，再照平常写代码的方式给出替换内容。这里看两幅案例图，第一幅是编辑。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 看得懂文件，还得准确写回去"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 58：Edit function · With or without linting。看得懂文件，还得准确写回去" /></figure>
<span lang="en">Edit function · With or without linting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">50:23</time></div></header>
<div>
<h4 id="p58-title">看得懂文件，还得准确写回去</h4>
<p>SymPy #24102 要处理希腊字符。红区显示整份文件过长、文本替换难表达、没有标准输出又让人不知改动是否生效。灰条改用明确的行段和替换内容。</p>
<p>黄区只做替换，缩进错误会留在工作区。绿区把检查并入编辑，报告原片段和拟改片段，明确这次没有写入。静态检查能挡住一类语法失误，不能证明字符映射正确。</p>
</div>
</div>
</div>
</section>

例如，我说替换 1055 到 1058 行。最后一行也换，还是停在它前面？模型现在比较容易写出想放进去的内容了，可是边界一理解错，旧内容可能多留一行，新的错误随之产生。

所以不能只给一个更好写的编辑动作。把 Python 静态检查放进这次操作里，先看拟改后的文件。若多出一个括号之类，让检查拦下来，告诉模型改动没有落地、为什么不行。老师还记得一条轨迹里接连出现了十七个闭括号，同样的错误一犯再犯。等到最后才发现，恢复会比第一次拦住难得多。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 要的是类定义，不是十五处同名文本"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 59：Search V1 vs. Search V2。要的是类定义，不是十五处同名文本" /></figure>
<span lang="en">Search V1 vs. Search V2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">52:44</time></div></header>
<div>
<h4 id="p59-title">要的是类定义，不是十五处同名文本</h4>
<p>pvlib #1224 的目标是处理组件列表为空的 PVSystem。左边反复换目录或被搜索结果淹没；中间一次只给一个匹配及上下文，第一屏标 1/15，容易不断翻页。</p>
<p>右边改问类定义，一处命中就能打开相应文件。这里既换了查询也换了呈现，不能用这一个例子算出接口的独立增益。</p>
</div>
</div>
<p><strong>指定阅读补足：</strong>Yang 等 v1 §3 支持按文件名、文件内字符串、目录内字符串检索。超过 50 条时不交名单，而是请模型缩小查询。默认查看窗口最多 100 行，另显示路径、总行数、行号与上下省略量。50 是命中阈值，100 是打开文件后的窗口，两者不可互换。</p>
</div>
</section>

第二张图转到搜索。老师说时间有限，不再逐个案例展开。逐条走访与摘要呈现的差别见上面的图解，稍后会在消融表里再碰到。

<h3 id="history" tabindex="-1"><time class="recording">52:49</time>–53:51　改错以后，还把那次错误给模型看吗？</h3>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 下一轮还该不该看到刚才的错？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 60：Context management · Cascading failures。下一轮还该不该看到刚才的错？" /></figure>
<span lang="en">Context management · Cascading failures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">52:49</time></div></header>
<div>
<h4 id="p60-title">下一轮还该不该看到刚才的错？</h4>
<p>右图从系统说明、成功示范和问题单开始，再交替排动作与观察，最后提交补丁。箭头分别指出：去掉旧的格式错误、压缩早先的观察、没有输出时明确告知。</p>
<p>这里管理的是下一次送给模型的上下文。Yang 等 v1 §3 说，最近五条以前的观察各压成一行，避免旧文件片段挤占位置。不是把整个任务截成最后五个动作。</p>
</div>
</div>
</div>
</section>

假如模型做错一步，后来又救回来了，该保留这对记录，还是从发给它的历史里拿掉？两边都有理由。保留，它可以回顾自己在哪里走错；删掉，是担心它从示范里误学成“正确步骤就是先犯一次错，再改回来”。

今天的模型在这方面好多了。可你们已经做过记忆、也考虑过多智能体协作，记忆管理只会更加复杂。要不要保留这条观察、怎么压短、什么时候不再给模型看，这些决定有许多都写在脚手架里。

<h3 id="ablation" tabindex="-1"><time class="recording">53:51</time>–56:25　从 1.31% 到 12.47%，是哪一个部件的功劳？</h3>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 固定底模，不要顺手换掉分母"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 61：SWE-bench and Lite · Resolve rate and cost。固定底模，不要顺手换掉分母" /></figure>
<span lang="en">SWE-bench and Lite · Resolve rate and cost</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">53:51</time></div></header>
<div>
<h4 id="p61-title">固定底模，不要顺手换掉分母</h4>
<p>完整集 2,294 题，Lite 是侧重较独立功能修复的 300 题。下表每格为解决率与美元费用；破折号表示这张表没报，不是零。</p>
<p>按指定阅读 v1 §4，费用是成功实例的平均 API 推理费用，单例上限设为 4 美元，超预算就交已有修改。不能把成功实例均价直接乘总题数估整个实验账单。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">系统与模型</th><th scope="col">完整集：% / 美元</th><th scope="col">Lite：% / 美元</th></tr></thead>
<tbody>
<tr><td>RAG · GPT-4 Turbo</td><td>1.31 / 0.13</td><td>2.67 / 0.13</td></tr>
<tr><td>RAG · Claude 3 Opus</td><td>3.79 / 0.25</td><td>4.33 / 0.25</td></tr>
<tr><td>纯 Shell · GPT-4 Turbo</td><td>—</td><td>11.00 / 1.46</td></tr>
<tr><td>纯 Shell 去示范</td><td>—</td><td>7.33 / 0.79</td></tr>
<tr><td>SWE-agent · GPT-4 Turbo</td><td>12.47 / 1.59</td><td>18.00 / 1.67</td></tr>
<tr><td>SWE-agent · Claude 3 Opus</td><td>10.46 / 2.59</td><td>13.00 / 2.18</td></tr></tbody>
</table>
</div>
</section>

> **画面 · 53:53**　[消融表](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p62)短暂闪现，53:54 回到[主结果](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p61)，讲者先报完整集成绩。

同一个底模，完整集 2,294 道题，原来只能解出 1.31%，换成 SWE-agent 后解出 12.47%。那是 2024 年初，Devin 也刚刚引起关注。案例放到今天似乎简单，但要做自己的编码产品，这些小决定仍然可能决定整套系统好不好用。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 把一套系统拆开，每次只动一个部件"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 62：SWE-bench Lite · Interface ablations。把一套系统拆开，每次只动一个部件" /></figure>
<span lang="en">SWE-bench Lite · Interface ablations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">54:43</time></div></header>
<div>
<h4 id="p62-title">把一套系统拆开，每次只动一个部件</h4>
<p>固定 GPT-4 Turbo 和 Lite。图中带标记的一行是基准：有检查的编辑、摘要搜索、100 行窗口、保留最近五条完整观察，有示范。它们合起来得到同一个 18.0%，不是四笔可以相加的增益。</p>
<p>红色箭头标与基准相差多少个百分点。替换某个专用工具后还可以用普通 Shell；特别是下表的 15.7%，不能读成第 61 页整套只用 Shell 的 11.0%。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">替换部件</th><th scope="col">变体</th><th scope="col">解决率</th></tr></thead>
<tbody>
<tr><td>编辑</td><td>去静态检查 / 去专用编辑</td><td>15.0% / 10.3%</td></tr>
<tr><td>搜索</td><td>逐条浏览 / 去专用搜索</td><td>12.0% / 15.7%</td></tr>
<tr><td>窗口</td><td>30 行 / 整个文件</td><td>14.3% / 12.7%</td></tr>
<tr><td>上下文</td><td>完整历史 / 去示范</td><td>15.0% / 16.3%</td></tr></tbody>
</table>
<p class="text-ink-2"><strong>版次：</strong>课件截图印的是表 3。指定阅读的 arXiv v1 是表 2，还列出 400 行得 17.0%。论文 §2 说明先看开发集轨迹，再比较配置；窗口大小、反馈噪声和任务分布必须一起考虑。</p>
<p class="text-sm text-ink-2"><time class="recording">53:53</time> 闪过一次，随即回到主表。<time class="recording">54:43</time> 再次全屏时，开始逐项比较。</p>
</div>
</section>

所以分别去改工具、改工具里的参数，再在子集上比较。看文件查看器的结果，很有意思：给得太少，线索不够；一份一千行的文件整份摆上来，又会把模型淹没。这里有一个适中的窗口。

如果展开今天 Codex 的操作记录，不妨看看模型自己怎样读文件。它可能先问总共有多少行，或者只抽某一段，而不是一次输出完整文件。以前得在工具里强制的决定，在这样的工具上反复后训练以后，有一部分会变成模型自己选择的动作。

<h3 id="qa-runs" tabindex="-1"><time class="recording">56:25</time>–58:09　问答：主结果和消融怎样做，才不至于把运气当进步？</h3>

**同学（据老师复述整理）：** 写论文时，怎样安排主要实验和消融？看见一组分数，怎么判断实验足以支持自己的说法？

> **校读**　提问后半段字幕不连贯，有一个数也不能可靠辨认。这里不把它写成表中某格的读数。

**John Yang：** 先做主结果，那才是论文的主体。智能体实验我会建议跑三到五次，给人看一个波动范围。不一定非要把范围压得特别小，但别人应当知道重跑一次大致可能差多少。

然后挑主设置里有实质影响的地方来变。我们当时用较小的子集做消融，理由很现实，就是太贵。现在也许可以在一部分甚至整个测试集上做。目的既是说明这些接口决定有正面效果，也要说明提升不只是碰巧。我记得当时在三百题的子集上做了五次。

> **指定阅读核对**　最后一句是讲者的现场回忆。SWE-agent 预印本 v1 §4 和附录 B.3 区分 Lite 消融与主设置的重复运行，默认指标为 pass@1。不能据口述把第 62 页的每个单元格都解释成五次均值，更不能把“三至五次”当成保证统计显著的规则。

<h3 id="trace" tabindex="-1"><time class="recording">58:09</time>–1:00:19　把几千条轨迹叠起来，第一步最常做什么？</h3>

你们这周还有第二次作业相关的测验，期末项目也有人在做基准。别只看成绩，试着读几条轨迹，再看能不能把观察扩到整组任务。现在人们既关心能力也关心安全。两千个 JSON 文件，还能整理起来用 Matplotlib 做图；如果评测或强化学习每天产生成百万次运行，怎样持续监测就会成为系统问题。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 左图只看成功轨迹，右图只看失败轨迹"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 63：Action frequency and failure modes。左图只看成功轨迹，右图只看失败轨迹" /></figure>
<span lang="en">Action frequency and failure modes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">58:11</time></div></header>
<div>
<h4 id="p63-title">左图只看成功轨迹，右图只看失败轨迹</h4>
<p>左图横轴是轮次，纵轴是该轮出现各动作的频数，取 GPT-4 Turbo 在完整集解决的 286 条。开始常搜索或建文件，随后多读、改、运行。后段柱子矮，也因为不少任务已结束。</p>
<p>右侧由语言模型给未解轨迹归类：实现不对 39.9%，改坏后未恢复 23.4%，未定位到编辑点 12.9%，实现过于特化 12.1%。其余是过早放弃 4.8%、未找到相关文件与无法复现各 2.4%、耗尽时间 2.0%。因舍入未必恰好为 100%。</p>
</div>
</div>
</div>
</section>

这张图想说，深入轨迹也是检验一道题有没有意思的办法。模型不是完全在碰运气。看第一轮，往往是两种行动之一：拿问题里出现的符号去搜索，或者新建文件。为什么先建文件？有些 issue 附了复现片段。它新开一个 Python 文件，把复现放在里面跑，先看看问题是不是真的按描述发生。

只看动作名字，“创建文件”未必像是在定位问题。连着后面的输入输出一起读，才看得出它在做诊断。有了更多题和更多次运行，再去看这样的结构是不是反复出现。

## 把哪些决定留给模型？

<h3 id="who-plans" tabindex="-1"><time class="recording">1:00:19</time>–1:01:37　先复现还是先定位，谁来排顺序？</h3>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 台阶向上，不能直接归功于接口"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 64：SWE-bench Verified · Progress over time。台阶向上，不能直接归功于接口" /></figure>
<span lang="en">SWE-bench Verified · Progress over time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:00:21</time></div></header>
<div>
<h4 id="p64-title">台阶向上，不能直接归功于接口</h4>
<p>LLMStats 截图横轴按时间，纵轴为 Verified 的成绩。绿色和紫色点分别表示开放与专有系统，蓝色台阶追踪当时最好成绩；后来的单次结果仍可能在台阶下方。</p>
<p>这段时间模型、工具、开销同时变化。曲线可以说明系统进展快，无法单凭它拆出哪一层贡献多少。</p>
</div>
</div>
</div>
</section>

这段时间看 SWE-bench 系列的成绩，也能看到模型和脚手架一同往前走。下面很快过几种设计。先想想 SWE-agent 并没有规定“第一步一定要复现，第二步一定要如何”。给它终端，先复现可以，先搜也可以。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 先由人定工序，还是让模型自己排？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 65：Workflow-based vs. agent-based。先由人定工序，还是让模型自己排？" /></figure>
<span lang="en">Workflow-based vs. agent-based</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:01:10</time></div></header>
<div>
<h4 id="p65-title">先由人定工序，还是让模型自己排？</h4>
<p>这页给出讲者对风向的判断：2024 年到 2025 年初两条路线并行，约到 2025 年中，更多编码系统让模型主导。它不是市场普查；下面仍有很有竞争力的固定工作流。</p>
</div>
</div>
</div>
</section>

另一边则由人定下阶段：第一阶段必须找问题可能在哪些文件，之后再安排下一步。当时确实有过争论。随着模型变强，自行决定下一步的方案更流行了；固定工作流仍有许多值得比较的地方。

<h3 id="rover" tabindex="-1"><time class="recording">1:01:37</time>–1:02:59　怎样帮不善长程规划的模型做局部决定？</h3>

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 把自由留在两个小循环里"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 66：AutoCodeRover · Constrained search。把自由留在两个小循环里" /></figure>
<span lang="en">AutoCodeRover · Constrained search</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:01:38</time></div></header>
<div>
<h4 id="p66-title">把自由留在两个小循环里</h4>
<p>左侧先依问题调用程序接口、收集并分析上下文，信息不足就继续取，足够再输出可疑位置。右侧才生成补丁；若不能应用，带着错误返回重写。</p>
<p>两段内部都有反馈，但何时从定位走到生成由流程约束。第二个菱形检查能否应用，不能当成所有测试已通过。</p>
</div>
</div>
</div>
</section>

SWE-agent 之后很快就有 AutoCodeRover 这样的方案。背后的判断是，模型可能还不善于安排完整计划，但提供合适信息后，能做具体的小决定。把最早的检索基线拿来，大幅加强取上下文这一步，再让生成拿到更多依据。两个阶段里各自能回头再试。

这里藏着一个容易漏掉的差别：原版 SWE-bench 基线并不是让模型真的进去改仓库，而是让它直接生成差异文件。看过未提交改动的差异就知道，除了加减的行，还得把格式交代准确。让模型手写这种文件很为难它。另一种选择是让它在工作区修改，由外层比较前后差别、收集补丁。两种系统即使最后都交同样格式的东西，模型要做的活也不一样。

<h3 id="openhands" tabindex="-1"><time class="recording">1:02:59</time>–1:04:52　接进浏览器以后，还是只会编程吗？</h3>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 可插拔的工具怎样接到一个循环里？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 67：OpenHands · Agent, event stream, runtime。可插拔的工具怎样接到一个循环里？" /></figure>
<span lang="en">OpenHands · Agent, event stream, runtime</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:03:03</time></div></header>
<div>
<h4 id="p67-title">可插拔的工具怎样接到一个循环里？</h4>
<p>右图中，智能体从状态选择动作；事件流按顺序保存人和模型的动作以及环境观察；运行时才真正执行，返回结果。终端、交互式 Python、浏览器提供不同的观察。左表把软件、网页和其他助理任务并列。</p>
<p>在 Wang 等 v3 §2.1–2.2 里，状态还记录累计调用费用和委派信息。会话使用容器和明确挂载的工作区，网页观察可含页面结构与截图。这些是该系统的安排，不是对所有部署的安全保证。</p>
</div>
</div>
<p><strong>指定阅读对照：</strong>论文 §4 表 2 列任务范围，§4.1 表 3 才是选报的成绩。CodeActAgent v1.8 在 SWE-bench Lite 上，搭配 GPT-4o mini（2024-07-18）为 6.3，换 GPT-4o（2024-05-13）为 22.0；对应的 WebArena 列是 8.3 和 14.5。变的是底模，不能把差额归给事件流；横线是未报，GPQA 的星号格还另用 v1.5。跨任务能运行和同题更会修是两种结论。</p>
</div>
</section>

OpenHands 和 SWE-agent 的气质很像。后者尽量简单，把 ReAct 在终端里跑起来。前者花了很多工夫做连接工具的基础设施，可以插浏览器，也可以接看图工具。

这产生了一个有意思的双向推动。你给模型一个能看图片的入口，发现它有机会处理视觉信息，于是就能问：如果 GitHub 问题里关键证据是一张图、一段录像，它能不能读懂界面哪里坏了，并把它改好？这就是 SWE-bench Multimodal 一类问题的来由。给了看图工具和理解图里的故障，仍是两项不同的要求。

所以 OpenHands 展示的不只是“工具库可以做得很大”。许多其他基准的工作也能装进一个终端环境里。这样看，所谓编码智能体可能就是通用智能体的一条实现路径；它的意义远大于做面试题或解决 GitHub 问题。

<h3 id="fixed-flow" tabindex="-1"><time class="recording">1:04:52</time>–1:06:27　流程固定，还能从老软件工程里借到什么？</h3>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 不给模型决定工序，还能用模型吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 68：Agentless · Localize → repair → validate。不给模型决定工序，还能用模型吗？" /></figure>
<span lang="en">Agentless · Localize → repair → validate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:04:57</time></div></header>
<div>
<h4 id="p68-title">不给模型决定工序，还能用模型吗？</h4>
<p>蓝色定位阶段从目录树逐层缩到候选文件、类与函数、编辑位置；紫色修复阶段生成多个候选；绿色验证阶段生成复现用例，筛选并排序补丁，最后交出一份。</p>
<p>被拿掉的是自由调度流程的权力，并非模型本身。课件说它以较低成本保持竞争力；没有在本页给出统一价格条件下的精确倍率。</p>
</div>
</div>
</div>
</section>

如果想认真读一个工作流方案，我会选 Agentless。UIUC 的 Lingming Zhang 团队有编程语言研究背景，他们把许多传统软件分析的思路重新带了进来。

不要只想到 BM25 这样的稀疏检索或向量检索。还可以问：能不能用代码库结构、抽象语法树，甚至通过语言服务器看到不同类和函数之间谁调用谁？如果把这些关系交给模型，会不会更容易解决？老师认为这些信息很有帮助。这里是他举的可选技术，不代表图中每一步都运行了语言服务器。

按他的回顾，早期一些推理模型评测也偏好把解题空间收窄的工作流，而不是直接给模型完全自由的循环。后来更放手的做法居多，不妨碍这些局部方法继续有价值。

<h3 id="choose-candidate" tabindex="-1"><time class="recording">1:06:27</time>–1:07:44　一百条路里有一条对，怎样让它真的被交出去？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 走错一条路，可以退回分叉点"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 69：SWE-Search · Tree search and refinement。走错一条路，可以退回分叉点" /></figure>
<span lang="en">SWE-Search · Tree search and refinement</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:06:34</time></div></header>
<div>
<h4 id="p69-title">走错一条路，可以退回分叉点</h4>
<p>每个节点代表状态，边是动作。右侧根据当前文件、轨迹和测试评估状态，价值和反馈再用于扩展、回传和改走别支。这比只沿一个状态序列前进多花推理预算。</p>
<p>左表是 SWE-bench Lite。GPT-4o 在 Moatless-v0.0.2、适配版和 SWE-Search 分别为 24.3、25.7、31.0；后两者差 5.3 个百分点。图列另印 +17，未把它当百分点，末行的 +23 也不是解决率。</p>
</div>
</div>
</div>
</section>

除了 SWE-Search，老师还提到 Stanford 一些研究者参与的 CodeMonkeys。回想 pass@k：让模型反复生成，有时这一堆里已经有对的。那就把这件事搬到推理现场，花钱多走几条路，再加一步，在候选之间作决定。

假设跑一百条轨迹，其中有一条解决了问题。现在还缺的不是“再生成一个”，而是能把它认出来的选择机制。老师停下来问同学是否还跟得上。树搜索不一定要独立地从头重跑一百次；可以在中途保留分支，根据证据回退。这里的一百是说明想法，并不是对每道题成功的保证。

这些工作让大家看到，某些设置下多给推理计算、再给选择机会，成绩还能提高。这又让人想到，能不能在后训练时利用这样的解题经验？

<h3 id="simpler" tabindex="-1"><time class="recording">1:07:44</time>–1:12:14　为什么绕了一圈，又只剩下很短的循环？</h3>

有一两年，大家给不同脚手架配不同工具、提示和定制。用户就要担心：这一套是不是专门迁就 Claude，接上 GPT 就不灵？提供模型的人则希望你自带脚手架也能工作。不管接的是 OpenCode、Pi、Claude Code、Gemini CLI 还是 Qwen CLI，最好都能应对。

我对这个趋势的理解是，后训练可以不只让模型在一种工具上解决 SWE-bench 类问题，也让它换着工具解。设想同一题用不同操作方式做过多次，它可能既更适应接口变化，又更会解题。课堂用厂商和产品举例，这是机制解释，不是已经核实的内部训练清单。

这就像模型把脚手架里的一部分经验“吃”进去了。起先某个操作做不好，就在外面加一道帮助。等它学会自己圈定文件片段、处理编辑细节，便可以撤掉一些过去必要的扶手。先做复杂、再简化是有因果假说的，不能只拿今天的短程序回去要求早期模型。

**1:10:37 起 · Claude Code 的例子。** John Yang 把插件、回退、斜杠命令等面向用户的功能，同真正负责调工具、循环、处理记忆的核心分开。按他的观察，除上下文压缩等部分，ReAct 核心可以很简单。模型能用通用命令行，并在任务获准的范围内取得所需材料，就未必非得预装几十种专用工具。

> **边界**　老师特别改口，没有把非正式流出的实现称为正式开源。这里只谈他的架构判断，不以未授权材料作依据。工具少也不等于可以撤掉权限、安全隔离或审计。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 一百行说的是哪一百行？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 70：mini-SWE-agent · Bash-only scaffold。一百行说的是哪一百行？" /></figure>
<span lang="en">mini-SWE-agent · Bash-only scaffold</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:11:42</time></div></header>
<div>
<h4 id="p70-title">一百行说的是哪一百行？</h4>
<p>主张用一个很短的 Python 循环，让模型以 Bash 操作环境。回到少量通用动作，不表示终端、隔离环境或模型服务凭空消失。</p>
<p>项目页截图标 v2，核心约 100 行，环境、模型和脚本等另计；另列可换运行环境和接口，并自报 Verified 超过 74%。这是项目页描述，不是用同一底模做的长短代码对照。</p>
</div>
</div>
<p class="text-sm text-ink-2">从 <time class="recording">1:07:44</time> 的讲台投影里，已经能看见这张项目页的标志、百行标题和徽章。老师先在这张图前讨论为什么可以简化，稍后才切全屏。</p>
</div>
</section>

SWE-agent 的后继 mini-SWE-agent 就是在表达这一点。原项目一度很庞大；这里把可定制的核心缩到大约一百行。许多基准会选这样的短循环，不是因为以往的探索毫无价值，而是模型和工具的分工已经变了。

<h3 id="tool-maker" tabindex="-1"><time class="recording">1:12:14</time>–1:13:58　如果每次都得连做五步，能不能临时造个动作？</h3>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 连缺什么工具，也让模型在做题时判断"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 71：Live-SWE-agent · Tools on the fly。连缺什么工具，也让模型在做题时判断" /></figure>
<span lang="en">Live-SWE-agent · Tools on the fly</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:12:13</time></div></header>
<div>
<h4 id="p71-title">连缺什么工具，也让模型在做题时判断</h4>
<p>问题与代码库进入一个精简循环。模型若反复做同类操作，可把它们写成小工具，再用执行结果修订工具或项目，最后交补丁。</p>
<p>左边两图分别是 Verified 和 Pro，纵轴为解决率。绿色柱分别为 77.4% 和 45.8%；蓝色是其他开放脚手架，紫色为专有系统。图中搭配的底模不全相同，不要把跨柱差值都归因于临时造工具。</p>
</div>
</div>
</div>
</section>

Live-SWE-agent 建在 mini-SWE-agent 上。多给一句意思很简单的提醒：如果解这道题时发现自己老在重复，可以写个小脚本，把原来五轮的事并成一个动作。于是工具不是全在出题前备齐的，也可以边解边造。

老师说，在他们展示的设置下，这样做比原先的精简方案还好。由此可以追问：除了精简循环，能否连工具该长什么样也少替模型预设？这很自然地又接回 Meta-Harness 和脚手架层面的递归改进。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 模型、产品和推理预算同时在变"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 72：SWE-bench gains · Product and model reports。模型、产品和推理预算同时在变" /></figure>
<span lang="en">SWE-bench gains · Product and model reports</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:13:15</time></div></header>
<div>
<h4 id="p72-title">模型、产品和推理预算同时在变</h4>
<p>左侧举 Devin、Factory、Composer 等产品发布，右侧拼放厂商评测。SWE-bench Verified 柱图中 Sonnet 4 普通条件为 72.7%，计入并行测试时计算为 80.2%；Opus 4 对应 72.5% 和 79.4%。</p>
<p>黑底表另报 GPT-4.5、GPT-4o、o3-mini（high）的 Verified 为 38.0%、30.7%、61.0%。底表中 Gemini 3 Pro 在 Terminal-Bench 2.0 为 54.2%，在 Verified 单次为 76.2%。任务、设置和报告者都在变，不应拼成一条统一实验曲线。</p>
</div>
</div>
</div>
</section>

编码产品接连出现，基本的 GitHub 问题似乎已经变得容易。讲者用“约 2% 到九成”，又提到一份模型卡里的 98%，来形容这段变化。

> **编者核对**　屏幕是若干时期、不同设置的厂商图表，不能从中读出一条同版、同题、同预算的 2%→98% 曲线。口述所说的模型卡数字也未在这页得到独立印证。不要据此断言 98% 的真实项目问题都能解决。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 经验从接口迁到了模型里吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 73：2024 → 2025 · Who is in the driver’s seat?。经验从接口迁到了模型里吗？" /></figure>
<span lang="en">2024 → 2025 · Who is in the driver’s seat?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:13:54</time></div></header>
<div>
<h4 id="p73-title">经验从接口迁到了模型里吗？</h4>
<p>上半部对照：先按 RAG 等固定工序走，后来把更多决策交给 ReAct 式模型，减少手写提示和专用工具。下框提出一种解释：用不同脚手架做训练，使模型逐渐适应更多操作方式。</p>
<p>这是对共同演进的解释，不是说今天不再需要执行器、权限约束或可复核记录。</p>
</div>
</div>
<p class="text-sm text-ink-2">先列两年的差异；1:13:57.25 的取样已能看见下方总结框，1:13:59 切入下一节。</p>
</div>
</section>

## 题目不再只是改代码

<h3 id="frontier" tabindex="-1"><time class="recording">1:13:58</time>–1:15:31　基本的 issue 已经很强，还值得出题吗？</h3>

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 第二轮评测：工具变强，题目往哪里走？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 74：LMs that Code · Evaluation Pt. 2。第二轮评测：工具变强，题目往哪里走？" /></figure>
<span lang="en">LMs that Code · Evaluation Pt. 2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:13:59</time></div></header>
<div>
<h4 id="p74-title">第二轮评测：工具变强，题目往哪里走？</h4>
<p>这次不再限定“有一条 issue，修好就交卷”。往下看给定的材料、要交的成果和开始做事的信号分别怎样变化。</p>
</div>
</div>
</div>
</section>

最后几分钟，我想很快看一轮例子。有人可能觉得：既然已经这么强，哪里还有新评测可做？我会说，当然有。确实更难出题了，因为有些方面模型已经很强。但看看现在还有多少人在做新工作。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 为什么难题总在移动？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 75：Evaluations and model capabilities。为什么难题总在移动？" /></figure>
<span lang="en">Evaluations and model capabilities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:14:00</time></div></header>
<div>
<h4 id="p75-title">为什么难题总在移动？</h4>
<p>四步循环：用现实难题找出模型还做不到什么，构造大量相似环境里的训练任务，用这些任务后训练，再回到评测。</p>
<p>下框强调寻找尚未测到的软件工作。编者提醒：相似任务可用于训练，正式量尺仍须独立；直接练熟原题会让分数失去解释力。</p>
</div>
</div>
<p class="text-sm text-ink-2">四步先出现。<time class="recording">1:14:32</time> 看到底框，下一秒便切到模型卡时间图。</p>
</div>
</section>

我喜欢这张时间图，因为它直接给你看不同评测什么时候出现在模型卡上。如果你想接近前沿，做一个别人真正用来检验系统的评测，是很好的切入口。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 蓝线有多长，代表什么？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 76：Benchmarks in model cards。蓝线有多长，代表什么？" /></figure>
<span lang="en">Benchmarks in model cards</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">1:14:33</time></div></header>
<div>
<h4 id="p76-title">蓝线有多长，代表什么？</h4>
<p>横轴是 2023 至 2026 年的时间，上方是不同模型版本。每行是一个基准，白点是图中模型报告它的时点，蓝条连接这些时点，不是纵向的能力值。</p>
<p>HumanEval 的点更早，随后是 SWE-bench Verified；Terminal-Bench 1.0、2.0、2.1，多语言、多模态和 Pro 等出现在较后段。空白不是零分，也不能据此断定某基准已无人使用。</p>
</div>
</div>
</div>
</section>

这个图还没把今年提到的 Terminal-Bench 4、DeepSWE 等都画进去。单沿 SWE-bench 一支，就已经有不同编程语言、视觉材料、科学软件这些方向，也有人只取最近一段时间的问题，例如上个月刚出现的，用新鲜度来减轻模型在预训练里见过原题的担心。

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 换题库时，究竟想补哪一个缺口？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 77：Beyond the original SWE-bench。换题库时，究竟想补哪一个缺口？" /></figure>
<span lang="en">Beyond the original SWE-bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">1:15:11</time></div></header>
<div>
<h4 id="p77-title">换题库时，究竟想补哪一个缺口？</h4>
<p>左边是 2024 年 8 月 13 日的 Verified 人工核验版本。右边按问题分：Pro 增加长程任务；PolyBench、Multilingual、Multi-SWE-bench 扩语言与仓库；Multimodal 加视觉信息；Science 转向科学软件。</p>
<p>Live 和 SWE-rebench 针对新鲜度、采集与污染问题。时间筛选能降低旧题被记住的风险，不能单凭日期断言所有训练阶段从没见过相关内容。</p>
</div>
</div>
</div>
</section>

<h3 id="artifacts" tabindex="-1"><time class="recording">1:15:31</time>–1:18:36　如果代码只是一种手段，交卷时该看什么？</h3>

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 只要能在终端操作，就不必只考修代码"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 78：Terminal-Bench · Beyond repository edits。只要能在终端操作，就不必只考修代码" /></figure>
<span lang="en">Terminal-Bench · Beyond repository edits</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">1:15:31</time></div></header>
<div>
<h4 id="p78-title">只要能在终端操作，就不必只考修代码</h4>
<p>左图把题面和初始环境交给智能体。智能体在容器内工作；评测侧另备测试、参考解等，结束后再检查结果。右图列出 2.1、4.0 和 Science 0.1 等不同版本或分支。</p>
<p>课件概括为每组约 70–100 道精挑和复核的任务，不是对每个分支规模的精确统计。比较成绩前，先问是不是真在做同一版题。</p>
</div>
</div>
</div>
</section>

Terminal-Bench 做得很好的一点是分版本。基准不是发完就不动了。有人发现题目有毛病，或者可以在没有办成事的时候拿分，就要修、要更新。过去一年多里，人工精挑任务的做法很有价值。往后是不是还应该由人从白纸开始写每一道题？现在也越来越多是在和 AI 一起设计。

建议你们把 1、2.1、4.0 的题放到一起看。老师回忆，最初论文里约六成是软件工程题。到了后面，越来越多题的目标已经不是“让程序不报错、让单元测试通过”，而是看模型能不能驾驭大型数字作品。

比如，能不能用代码做一部电影？可以想象通过 Blender 或 Three.js 生成画面，或者让模型画一幅画、做出一个 Mac 应用。只要有一条从代码通往作品的路，就有可能设计一项评测。**代码在这里是动作空间，不一定是最终产品。**

老师又举了几种更长的任务：运行一场大型后训练，中途根据观察调整；从头实现一门语言；读一份很长的产品需求，做出一个游戏，再让不同模型参加比赛。把这些和早期修代码的题摆在一起，就能看出任务本身变了。

<h3 id="research" tabindex="-1"><time class="recording">1:18:36</time>–1:20:04　“AI 做 AI 研究”要交什么证据？</h3>

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 三种“让模型做研究”，验收物不同"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 79：MLE-bench · PaperBench · PostTrainBench。三种“让模型做研究”，验收物不同" /></figure>
<span lang="en">MLE-bench · PaperBench · PostTrainBench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">1:18:36</time></div></header>
<div>
<h4 id="p79-title">三种“让模型做研究”，验收物不同</h4>
<p>左上是离线竞赛：读数据和指标，训练、预测、交结果文件，再由本地评分器算分。右图是论文复现：给论文，交可运行的复现工作，按分项准则评判贡献完成度。</p>
<p>左下是给基础模型和目标基准，在图示的一张 H100、10 小时约束下后训练，再比较改进。竞赛 63.4% 和复现 34.7% 是两幅流程图各自的示例，不能放在同一量尺比。</p>
</div>
</div>
</div>
</section>

如果“递归自我改进”听起来吓人又含糊，就把它拆成可以检查的研究任务。能不能把一次预训练跑对？换算法或数据后，损失是否真的降低？做后训练，能不能把一个 Qwen 模型在 MATH-500 上的表现提高？有计算资源的同学可以沿这条路去想。这几种工作考的并不是同一个指标。

我个人还很喜欢从头写代码的方向。

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 从零写库，“零”并不总是一样"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 80：Commit0 · NL2Repo · ProgramBench。从零写库，“零”并不总是一样" /></figure>
<span lang="en">Commit0 · NL2Repo · ProgramBench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">1:19:10</time></div></header>
<div>
<h4 id="p80-title">从零写库，“零”并不总是一样</h4>
<p>左图给空函数体、规格和测试，从 0/100 到 12/100 再到 57/100 是多次提交的示意。右上给可运行的目标和文档，允许观察行为，交源码与构建脚本，再查行为是否相符。</p>
<p>右下 NL2Repo 图按平均分排系统，颜色区分 OpenHands、Cursor、Claude Code。前三个 Sonnet 4.5 组合标 40.2、39.9、39.2，说明榜上的条目是模型与框架的组合；不是左图的百分制进度。</p>
</div>
</div>
</div>
</section>

Commit0、NL2Repo、ProgramBench，按老师列出的年份分别在 2024、2025、2026 年。最初想问，能不能给凭着需求一路生成项目的做法设计一个基准。越往后，问题越不局限于能否再写一个 SymPy。回想开头那几步，从现成程序观察行为再去实现，只是一种给规格的办法。把目标换成脚本、影像这些更远的作品，又该怎样给规格、怎样验收？

<h3 id="safety" tabindex="-1"><time class="recording">1:20:04</time>–1:20:48　为什么防守能力不一定适合用一套固定单测衡量？</h3>

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 安全评测要区分受控题目与真实项目样本"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 81：CyBench · CyberGym。安全评测要区分受控题目与真实项目样本" /></figure>
<span lang="en">CyBench · CyberGym</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">1:20:04</time></div></header>
<div>
<h4 id="p81-title">安全评测要区分受控题目与真实项目样本</h4>
<p>左图把封闭任务、隔离环境、过程中可见的观察和独立评分器分开。右图以 188 个项目、1,507 个实例说明另一种规模：依据项目记录核查安全问题和修补是否充分。</p>
<p>两边的题型和成功条件并不相同。这里从防守角度读：用获准的隔离副本复核风险和修复，不能把基准任务当成在外部系统上操作的许可。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:20:05 回翻**　1:20:04 切到安全评测；1:20:04.80 和 1:20:05 的画面又是[从零写库](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p80)，1:20:05.25 已回到[安全评测页](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p81)。谈话并未重讲前一页。

安全把编码能力和前面讨论的防护问题联系起来。老师感兴趣的是其中的竞争性：例如在受控评测里，一边负责维持网站正常服务，另一边不断改变施加的压力。观察防守一方能否把服务维持住，和反复跑同一套静态单测并不一样。

他判断，相互适应的评测往往没那么快饱和。这里讲的是衡量能力的方式，不是这两篇工作都做了上述网站实验。实际练习需要隔离、授权和明确的停止条件。

<h3 id="initiative" tabindex="-1"><time class="recording">1:20:48</time>–1:21:45　如果没人先报错，会不会自己发现值得修的事？</h3>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 不给问题单，还知道什么值得修吗？"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 82：SWE-sweep · SWEeper-Bench。不给问题单，还知道什么值得修吗？" /></figure>
<span lang="en">SWE-sweep · SWEeper-Bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">1:20:50</time></div></header>
<div>
<h4 id="p82-title">不给问题单，还知道什么值得修吗？</h4>
<p>上图从仓库出发，跨多个文件寻找问题，可能合并交出多处修复，再用隐藏测试检查。左边的 SWE-sweep 不先提示问题类型或位置。</p>
<p>下方对照两种起点：原来要等用户报告，新的任务要求系统主动检查、发现，再诊断、设计和实现修订。识别问题和修改问题开始同时计入。</p>
</div>
</div>
</div>
</section>

最后看同事 Kilian 他们的 SWE-sweep。可以想成从已有维护题再往前推一步：先筛选那些即使拿走问题描述，模型也有理由凭仓库本身辨认出来的问题。不能把只有用户脑中才有的需求藏起来，还责怪系统不知道。

今天很多系统像一匹很能干活的马，但人得一直盯着，提醒它往前走。能不能设计一种有道理的主动式评测，连“第一件值得修的事是什么”也让它决定？这是老师留给大家的问题。

<h3 id="closing" tabindex="-1"><time class="recording">1:21:45</time>–1:22:31　还剩哪些工作可以做？</h3>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 把评测和设计放回一条线上"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 83：Summary。把评测和设计放回一条线上" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">1:21:47</time></div></header>
<div>
<h4 id="p83-title">把评测和设计放回一条线上</h4>
<p>最后一个分隔页。想想三个先后被放开的限制：只比文字、只写一次、只补指定函数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 每次进步都会改写下一道题"><img src="../../sources/rebuild/lec18/originals/cs329z-18-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 84：Summary · Harder evaluations, better agents。每次进步都会改写下一道题" /></figure>
<span lang="en">Summary · Harder evaluations, better agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:21:49</time></div></header>
<div>
<h4 id="p84-title">每次进步都会改写下一道题</h4>
<p>从符号式自动编程，到借用语言建模思想的神经方法；HumanEval 让执行成为核心判据，InterCode、SWE-bench 与 SWE-agent 又把交互和仓库工作推到前台。</p>
<p>最后一行并列 Terminal-Bench 系列、DeepSWE、ProgramBench、SWE-sweep，指向更长、更接近实际产物和更主动的任务。列名不代表课堂逐篇讲了实验。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:21:48.25 仍是过场页，1:21:48.50 采到完整要点，上方定位到随后一个整秒。</p>
</div>
</section>

把七十年左右的变化放在一起看，过去四五年是一个特别明显的转折。现在大家既知道这些工作从哪里来，也看到了眼下还在变的东西。有人担心，既然模型已经这么强，还有什么留给我们做？我愿意乐观一点：至少在近期，评测、智能体和模型本身，都还有值得做的事。谢谢大家。

> **片尾**　讲者致谢后，镜头从讲台转回 Stanford Engineering 字标。末条英文面板记录在 1:22:26，内容为空，不补作新的发言。

## 引用与来源

- [Stanford CS329Z · Fall 2026 课表](https://cs329z.stanford.edu/)列在第 11 周 11 月 30 日，主讲 John Yang。校方频道把这节正课标作 Lecture 15；本站把嘉宾课和访谈计入顺序，故为第 18 讲。课堂以官方英文原讲及人工字幕为准，按发言意旨重新组织中文，省略口头重复。标题中的分秒用于定位，不是逐句字幕边界。
- [英文课件 · Coding & Software Agents](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf)，署名 Diyi Yang、Michael Ryan、John Yang。卡片按 PDF 实际顺序编号，页脚不另印页码。画面时间取官方版，局部投影和快速翻页另标。题型、图示和屏上数字与口述分开整理；课堂展示的是存档轨迹和图表，未将它们写成现场执行。
- **指定阅读与编者补充。** John Yang、Carlos E. Jimenez、Alexander Wettig 等，[SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793v1)，2024，v1 §2–5、图 4–5、表 1–2、附录 B.3，补充第 58–63 页。Xingyao Wang、Boxuan Li、Yufan Song 等，[OpenHands: An Open Platform for AI Software Developers as Generalist Agents](https://arxiv.org/abs/2407.16741v3)，ICLR 2025，v3 §2.1–2.2、§4–4.1、表 2–3，补充第 67 页。两篇相应预印本按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名，本文选取部分材料重述、比较和核算，未复现实验。
- 课表扩展书目：[Claude Code: Best Practices for Agentic Coding](https://www.anthropic.com/engineering/claude-code-best-practices)、[Effective Harnesses for Long-Running Agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)。仅列课表入口，不作产品内部实现的证据。
- 伴随校读：常青藤名校课，BV19oWg67EKK 第 18 分 P 的中英画面字幕；它不是校方发布。两版声音与画面仅取样比对，不据伴随字幕填补听不清的发言。课程录像、英文课件和伴随版均未取得整套公开再分发许可，论文许可不延及这些材料。
