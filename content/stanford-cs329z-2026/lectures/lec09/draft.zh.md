---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 9 讲 Optimization · 10 月 21 日
video: Stanford Online · e_m99aR7_3Q · 1:20:34
license: 课程、课件与论文归原作者。本站按发言顺序独立译述、解释图表；在线原页由浏览器从斯坦福官网载入，未获公开转载许可。
status: 小节时间为讲述区间，卡片取原片能辨认相应内容的整秒，渐显页有时取内容补齐后。快翻另列实见小数秒。第 125 页只见于 PDF；问题残句依据讲者复述交代，不补作逐字引语。未独立逐词听校。
---

# 如何优化智能体系统 · 课堂逐段译述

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

## 教机器做题，让谁写那句话？

<h3 id="start" tabindex="-1"><time class="recording">00:00</time>–01:27　从三句听起来都说得通的话开始</h3>

> **片头**　Stanford Engineering 字标之后，先闪过黑场和标题，再切到讲台。字幕把开场第一句的起点记在 00:00。

今天讲优化。还记得几周前我讲 DSPy 时说过什么吗？在那个项目里，我参与最多的恰恰是优化这一块，所以今天很想把我们当时在做的事讲清楚。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 同一套系统，什么可以改？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 1：Optimization。同一套系统，什么可以改？" /></figure>
<span lang="en">Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">同一套系统，什么可以改？</h4>
<p>本讲由 Michael Ryan 主讲。封面列 Diyi Yang、Michael Ryan 和 John Yang 三位课程教师。问题横跨提示、模型参数，以及把模型组织成智能体的程序。</p>
</div>
</div>
</div>
</section>

先插播一个通知：下周一请来听 Terminal-Bench，两位嘉宾一起来讲，应该很有意思。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 下周一有客座课"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 2：Announcements。下周一有客座课" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">00:29</time></div></header>
<div>
<h4 id="p02-title">下周一有客座课</h4>
<p>录像全屏只列了客座课。PDF 另列了当时的安排：下周一发作业二，下周五交作业一，再下一周交期中报告。</p>
</div>
</div>
<p><strong>别把预告当截止表。</strong>当季官网列作业二 11 月 1 日发布、作业一 10 月 30 日交、期中报告 11 月 6 日交。片中没有逐条宣读作业安排。</p>
</div>
</section>

我备课时还遇上件让我觉得通用人工智能近在眼前的事。有些页来自我以前介绍自己论文的报告，样式完全不一样。我问能不能容忍讲到一半突然换版式，得到的建议是交给 Codex。我的演示用 Keynote 做；它竟弄明白了演示文件怎样组织数据，写程序转成这门课的格式。一会儿你们可以留意，看能不能认出来。

> **画面 · 01:19**　短暂回到[标题页](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p01)，随即回讲台，投影里已经能看到选项 C。

<h3 id="poll" tabindex="-1"><time class="recording">01:27</time>–03:12　如果只准挑一句，你会举哪只手？</h3>

要大家参与一次投票。答案确实有对错，但选错不丢人，恰好是想让大家体会这种不确定性。特地告诉你模型：Google 较早的 PaLM 2-L 指令微调版，因为换个模型，你的判断也许就会变。

同一道数学题后面接一句话。A 是让它一步步想；B 是先深呼吸，再逐步解题；C 则让它把运算本领和清晰的思路结合起来，迅速准确地算出答案。猜 A 的举手。大约三分之一？B 呢？看起来也差不多。那 C 就该是另外三分之一了。很好，大家都参与了，加起来正好是 1。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 深呼吸那句赢了"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 3：Quick Poll · PaLM 2-L-IT。深呼吸那句赢了" /></figure>
<span lang="en">Quick Poll · PaLM 2-L-IT</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">01:30</time></div></header>
<div>
<h4 id="p03-title">深呼吸那句赢了</h4>
<p>按画面行序读：A 逐步思考，71.8%；B 先深呼吸，<strong>80.2%</strong>；C 强调计算与思路，74.5%。B 比 A 高 8.4 个百分点。这些是解题成绩，不是举手比例。</p>
</div>
</div>
<p><strong>先投票再揭晓。</strong>第一次全屏没有百分比；<time class="recording">02:39</time> 再切回时已有三项成绩。第 25 页会把出题、写提示、实际解题的角色分开。</p>
</div>
</section>

答案是第二句。确实有人猜中了，可你能事先讲出一条令人信服的理由，证明叫模型深呼吸一定更好吗？今天的模型在进步，写提示的做法会变，但这个问题没有消失：先把评测设起来，逐一跑过，再决定用谁。

<h3 id="intent" tabindex="-1"><time class="recording">03:12</time>–04:26　除了亲自写指令，还能怎样交代意图？</h3>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 把要求变成可观察的差异"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 4：Intent through data and evals。把要求变成可观察的差异" /></figure>
<span lang="en">Intent through data and evals</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">03:13</time></div></header>
<div>
<h4 id="p04-title">把要求变成可观察的差异</h4>
<p>可以直接把要求写入提示和系统结构；也可以给出任务样本和验收条件，让不同系统在这些样本上运行，再根据结果改动系统。后者就是这堂课要讲的优化。</p>
</div>
</div>
</div>
</section>

平时怎么表达自己想要什么？往往是搭好流程，给各个组件写指令。换个角度，可以把要求藏在例子和评价办法里，借它们把系统一点点改好。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 学会诊断、解释和选择"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 5：Learning Objectives。学会诊断、解释和选择" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">03:35</time></div></header>
<div>
<h4 id="p05-title">学会诊断、解释和选择</h4>
<p>先判断手上的东西够不够启动优化；然后说得出常用上下文与权重方法各怎样产生改动；最后面对实际约束，能说明为什么不用另一种。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 五段的原定时间"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 6：Lecture Overview。五段的原定时间" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">03:51</time></div></header>
<div>
<h4 id="p06-title">五段的原定时间</h4>
<p>准备条件 5 分钟；上下文和权重各 25 分钟；让智能体做优化、怎样选策略各 10 分钟。相加是 75 分钟的计划，并非录像的分段长度。实际后两段明显压缩。</p>
</div>
</div>
</div>
</section>

先看需要什么，再花大部分时间讲提示、强化学习和蒸馏。然后换一下角色，让智能体当驱动优化的工具。最后按实际处境做选择。进正题前有问题吗？好，那就开始。

## 为什么更好的基础模型还需要适配？

<h3 id="prerequisites" tabindex="-1"><time class="recording">04:26</time>–05:18　一个还没法测的系统，怎么知道改好了？</h3>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 先查条件"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 7：Conditions for Optimization。先查条件" /></figure>
<span lang="en">Conditions for Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">04:34</time></div></header>
<div>
<h4 id="p07-title">先查条件</h4>
<p>下方五段导航的第一段标红。现在要找的是能据以比较两次运行的东西，尚未决定改提示还是训练权重。</p>
</div>
</div>
</div>
</section>

还记得框架那讲的三根支柱吗？我们需要样本、已经能跑的系统，还有一个看得出变化的办法。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 少了哪一项都比不起来"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 8：Three Pillars of AI Systems。少了哪一项都比不起来" /></figure>
<span lang="en">Three Pillars of AI Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">04:38</time></div></header>
<div>
<h4 id="p08-title">少了哪一项都比不起来</h4>
<p>蓝栏是数据，包括训练样本、实际运行轨迹、示范与人的反馈。绿栏是被测对象：一次模型调用、多组件工作流或智能体。红栏是评测：通过率、精确匹配、模型裁判，还可以是费用和延迟。</p>
</div>
</div>
<p>一次 <strong>rollout</strong> 指给定任务后让系统实际走一遍，可能跨许多次模型和工具调用。不能把运行一条轨迹的成本直接当成一次 API 请求的价格。</p>
</div>
</section>

先把它搭出来，准备以后拿来改它的数据，再想好改动会怎样反映在指标上。缺一样，优化就无从谈起。

<h3 id="mile" tabindex="-1"><time class="recording">05:18</time>–07:27　模型越来越强，为何还要调上下文？</h3>

常有人问我：现在还非得在措辞上反复折腾吗？规模上去，模型不就自己变好了吗？我的回答其实是，也许真不用那么折腾；是的，模型会更强。但刚才让模型呼吸那件事，远远不能代表上下文优化。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 最后一段路通到哪一家？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 9：Last-mile adaptation。最后一段路通到哪一家？" /></figure>
<span lang="en">Last-mile adaptation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">05:26</time></div></header>
<div>
<h4 id="p09-title">最后一段路通到哪一家？</h4>
<p>配送图把长途干线和送到每一户分开。通用模型已经覆盖大量共同需求，但哪家要哪种交付方式，要到实际场景才知道。图中的“前 99%”是比喻，不是测出的准确率。</p>
</div>
</div>
</div>
</section>

厂商尽可能让一个模型在各种通用任务上都强。可你面对的是一家用户、一个具体系统。最后那一点适配，可以靠你把每一个要求都写进提示和组件，也可以靠你想清楚一件事：**哪一套测试如果全过了，我才相信它懂了我的意图？** 然后让系统往那个目标靠。

这就是我有意说“上下文优化”的原因。“提示优化”容易让人只想到换几个词，而新模型对这种技巧的依赖可能小了。让它学会你这一行到底要什么，仍然值得做。有没有疑问？

<h3 id="email" tabindex="-1"><time class="recording">07:27</time>–08:55　邮件里藏了哪些没说出口的要求？</h3>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 什么时候值得自动找方案？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：When to Optimize。什么时候值得自动找方案？" /></figure>
<span lang="en">When to Optimize</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">07:30</time></div></header>
<div>
<h4 id="p10-title">什么时候值得自动找方案？</h4>
<p>有匹配领域的数据与评测，示范或反馈比文字更能说明需求，或者组件太多、搭配关系难以手工试全。右边折线上升中间也有下降，没有坐标单位，不代表每改一次都增分。</p>
</div>
</div>
</div>
</section>

回忆我们写过的日历应用。从邮件里提取日期时间，提示写这么短就行。可为了交给日历程序，日期得按一种系统真能解析的 ISO 格式输出；一封信里有好几件事也得妥善处理。其实我们在意的远比提示里写的多。

如果这些要求能在评测里体现，优化器就有机会把漏掉的意图找出来。再往前走，当系统里许多部件得一起调，人手很难兼顾，也值得让程序帮忙。

<h3 id="gains" tabindex="-1"><time class="recording">08:55</time>–10:19　要提高的只有答对率吗？</h3>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 省一次调用，也可能是一种进步"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：Benefits of Optimization。省一次调用，也可能是一种进步" /></figure>
<span lang="en">Benefits of Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">08:56</time></div></header>
<div>
<h4 id="p11-title">省一次调用，也可能是一种进步</h4>
<p>可靠性看同类错误和多次运行是否稳定；领域适配看专门流程。成本与时延可以靠小模型、短提示或少调用工具降低。把成功轨迹和失败反馈保留下来，模型、工具或需求变化时还能再调。</p>
</div>
</div>
</div>
</section>

比方说，希望它每次都做对，就把一致性也作为量来测。先前的邮件例子里，大模型能做的事，较小的模型也能做到相近水平，钱就省下了。后面还会讲另一条路，让大的当教师，把本事蒸馏给小的。

再想象今天用 GPT-5.4 做日历，往后换成 6.1，甚至某天有了 7。原系统还管用吗？只要评测保留得好，每次换代都能再优化，尽量把这一代的能力用足。关于何时动手，还有问题吗？

## 例子一个没变，换个顺序会怎样？

<h3 id="fewshot" tabindex="-1"><time class="recording">10:19</time>–11:35　不改权重，怎么让模型先看样学样？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 先固定模型"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：Context Optimization。先固定模型" /></figure>
<span lang="en">Context Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">10:31</time></div></header>
<div>
<h4 id="p12-title">先固定模型</h4>
<p>导航进入第二段。改的是本次调用能看到的信息，例如任务说明、示范内容及排列。回答变化并不意味着权重经过了训练。</p>
</div>
</div>
</div>
</section>

先把上下文优化分成几类。第一类，从放在提示里的少量示例入手。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 要挑哪几道示范题？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：Fewshot Optimization。要挑哪几道示范题？" /></figure>
<span lang="en">Fewshot Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">10:37</time></div></header>
<div>
<h4 id="p13-title">要挑哪几道示范题？</h4>
<p>示范可以只含输入和答案，也可以包含中间解释。先讨论已有示范怎样放，随后再看没有解释时怎样得到它。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 给三组对照，再留一个空"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：Fewshot Prompting。给三组对照，再留一个空" /></figure>
<span lang="en">Fewshot Prompting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">10:41</time></div></header>
<div>
<h4 id="p14-title">给三组对照，再留一个空</h4>
<p>蓝框第一行是英译法任务；中间用海獭、薄荷、毛绒长颈鹿示范输入和输出的对应形式；最后才留下 cheese 让模型续写。整个框都是输入，不做梯度更新。</p>
</div>
</div>
</div>
</section>

早期 GPT 的那篇少样本学习论文就在问这件事。比如“海獭”后面接法语 loutre de mer——我不会法语，读错请包涵。模型看过几对例子，再给它新词，它更知道要照着什么样子答。

<h3 id="order" tabindex="-1"><time class="recording">11:35</time>–14:00　光看预测，不看标准答案，能挑出好顺序吗？</h3>

2022 年这篇研究当时很受关注。现在未必还非得专门研究排列，但它把问题摆得很直白：同样几条例子，顺序一换，结果竟然差很多。那怎样挑？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 给训练示范洗牌，再逐条探测"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：Fantastically Ordered Prompts · Lu et al.。给训练示范洗牌，再逐条探测" /></figure>
<span lang="en">Fantastically Ordered Prompts · Lu et al.</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">11:46</time></div></header>
<div>
<h4 id="p15-title">给训练示范洗牌，再逐条探测</h4>
<p>左边先把影评与标签排成示范；彩色方块表示同一组训练例的不同顺序。中间用预训练模型生成探测材料，右侧是探测集。下方两式分别看整体标签分布和逐题概率分布；选序时不拿探测题的真值算正确率。</p>
</div>
</div>
<p><strong>辨认出处：</strong>本页和第 18 页页脚沿用了前页 GPT-3 论文的编号；影评排列实验看标题所指的 Lu 等研究。</p>
</div>
</section>

想象一句影评，说一部片子有办法悄悄渗进你的意识，这是条好评。把这类训练样本换着顺序放进提示。每个版本都在另一批句子上跑，每次只递给它一条，请它判断情感。比如“结局被骂得一无是处”判 0，“有多种结局”判 1。

我把这批探测题类比成开发集。不过这篇研究有一个不常见的选择：**探测题有无真标签，选顺序时都不拿来对答案**，只看预测结果的统计性质。到这里大家跟得上吗？接下来把那两个式子拆开。

<h3 id="entropy" tabindex="-1"><time class="recording">14:00</time>–16:02　整体不偏科，等于每题都没把握吗？</h3>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 先数整批给出多少个 0、多少个 1"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：High vs. low global entropy。先数整批给出多少个 0、多少个 1" /></figure>
<span lang="en">High vs. low global entropy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">14:03</time></div></header>
<div>
<h4 id="p16-title">先数整批给出多少个 0、多少个 1</h4>
<p>四句依次是结局遭差评、有多个结局、很难看完、电影不错。左边预测 0、1、0、1，右边四个 0。用 2 为对数底，前者的标签频率各半，熵为 1 比特；后者熵为 0。</p>
</div>
</div>
<p>记某顺序下预测类别 v 的频率为 p(v)。全局熵就是各类 −p(v) log p(v) 之和，零概率项按 0 计。即使把左右标签全部颠倒，全局熵也不会变。</p>
</div>
</section>

可以把熵想成描述这个分布得费多少话。“它永远输出 0”一句就说完了。一半一半时就不能用这样的常量规则交代。选全局熵高的顺序，是想避开模型塌缩到只报一类。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 再逐题看它有多犹豫"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：Local entropy · mean over probes。再逐题看它有多犹豫" /></figure>
<span lang="en">Local entropy · mean over probes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">15:07</time></div></header>
<div>
<h4 id="p17-title">再逐题看它有多犹豫</h4>
<p>两边都是那条结局遭差评的影评。左图两类机会相近，局部熵高；右图 0 占绝对优势，局部熵低。按每题的类别概率先算熵，再对探测题取平均。柱旁写的是 logprobs；要代入熵式的是归一化概率。</p>
</div>
</div>
<p>一个模型可以在两道题都很自信，一道判 0，一道判 1。此时整体均衡，平均局部熵却可以接近零。两个量的计算顺序不能交换。</p>
</div>
</section>

第二讲提过每个词元都有概率，这里就看输出 0 和 1 的对数概率。一道题很明显时，我倒希望模型自信。但在整批上，这篇工作的直觉是，两边都还有机会说明模型在考虑不同选项。看结果，我觉得全局熵往往更适合拿来排顺序。

<h3 id="oracle" tabindex="-1"><time class="recording">16:02</time>–17:08　用真标签选出来的最优顺序，差多少？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 把无标签选序和事后择优分开"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：GPT-3 · LocalE, GlobalE and Oracle。把无标签选序和事后择优分开" /></figure>
<span lang="en">GPT-3 · LocalE, GlobalE and Oracle</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">15:59</time></div></header>
<div>
<h4 id="p18-title">把无标签选序和事后择优分开</h4>
<p>横向是 11 个分类任务；纵向分 GPT-3 约 2.7B、175B 两档。粗体比较可用方法；Oracle 是看开发集真分数挑出的参照。上方另列多数类、全量微调基线。</p>
</div>
</div>
<p>在 2.7B 的 MR 列，原行 68.0，局部熵 75.6，全局熵 76.1，Oracle 87.4；全局比原行高 8.1 个百分点。但同一档 SST-2 上局部 81.0 反而高于全局 80.2。175B 的 SST-2 原行与全局同为 93.9。不能把单列增益当平均值。</p>
</div>
</section>

那时模型还叫 Ada、Babbage、Davinci 之类，我记不清每个名字对应的规模。表里 Oracle 不加粗，是因为它直接试了顺序再按真实表现挑，信息条件不同。用探测集选往往能胜过随机，能看到好几处八个点上下的提升。真正希望你们记住的是：动一动提示里的候选，实际看看下游发生了什么。还有问题吗？

<h3 id="bootstrap" tabindex="-1"><time class="recording">17:08</time>–19:00　有标准答案，没解题过程怎么办？</h3>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 标签不能代替中间步骤"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：Standard vs. chain-of-thought prompting。标签不能代替中间步骤" /></figure>
<span lang="en">Standard vs. chain-of-thought prompting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">17:11</time></div></header>
<div>
<h4 id="p19-title">标签不能代替中间步骤</h4>
<p>示范题是 5 个网球加两筒，每筒 3 个，答 11。左边只示范答案；右边把 5 + 2 × 3 的关系写明。换成食堂 23 个苹果，用去 20 个又买 6 个，左边误答 27，右边按 23 − 20 + 6 算到 9。图示是一对输出，不是总体效果估计。</p>
</div>
</div>
</div>
</section>

> **回翻 · 17:21–17:44**　为了找刚才那条差评，画面从苹果题扫回[结果表](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p18)、[局部熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p17)、[全局熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p16)，17:22.9 掠过[探测集](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p15)，17:23 到了[英译法](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p14)。接着又翻到两张影评页，17:27–17:41 停在影评排列图。讲者在找的是“有标签却没解释”的例子。

再看刚才那句差评。手上有个 0，却没有人替我们写一句解释，指出 panned 是贬义，所以判负面。希望模型能按步骤想，难道先得请人把每道题的理由全写出来？

> **画面 · 17:41.6 起**　先回[全局熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p16)，再到[局部熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p17)；17:42.1 能辨认[成绩表](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p18)，17:42.3 已是[苹果题](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p19)，17:42.8 出现 STaR 空框，17:43.2 又回苹果题。17:55 才稳定转到下一张。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 答错可以再给线索，训练时不把线索当题目"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：STaR · rejection sampling。答错可以再给线索，训练时不把线索当题目" /></figure>
<span lang="en">STaR · rejection sampling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">17:55</time></div></header>
<div>
<h4 id="p20-title">答错可以再给线索，训练时不把线索当题目</h4>
<p>问题进模型，出来一段理由和一个答案。对了，把问题、理由、答案送进训练池；错了，借正确选项提示它重新解释，再筛选。图右问用什么带小狗，选项里有篮子、泳池、狗展等；篮子用来装东西，选 b。箭头最后回到微调。</p>
</div>
</div>
<p><strong>读图：</strong>知道答案再解释可能只是事后圆说。检查末尾的选项能过滤一类错误，却不能给每一步理由作担保。</p>
</div>
</section>

> **看箭头长出来**　18:03 只有问题和模型，18:06 出现理由与答案；18:21 已有右边的小狗题。18:28 接上正确回路，18:38 增加错答提示分支，18:56 下路也有绿色的勾。

STaR 的办法叫拒绝采样。先让语言模型自己给理由和作答，答对的就成了新示范。答错了怎么办？这篇工作索性在正确选项旁加提示，告诉它该选哪个，要求它解释。这样挖出一批带理由的训练例，再微调模型。

<h3 id="bootstrap-search" tabindex="-1"><time class="recording">19:00</time>–21:03　不微调，把成功记录直接放进提示呢？</h3>

注意前面其实有两件事：先找出有用的示范，再拿这些示范更新权重。第二件未必需要。DSPy 那篇工作就提供了另一种用法。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 先按单次运行筛，后按组合筛"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：DSPy · keep or discard。先按单次运行筛，后按组合筛" /></figure>
<span lang="en">DSPy · keep or discard</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">19:12</time></div></header>
<div>
<h4 id="p21-title">先按单次运行筛，后按组合筛</h4>
<p>输入经过模型或完整程序，得到理由与输出。右边用任务指标打分：上排通过，保留；下排不合格，丢弃。保留下来的多个示范还要组合起来，在开发集重新跑。第一次筛的是记录，第二次挑的是提示。</p>
</div>
</div>
</div>
</section>

> **画面 · 19:31–19:42**　先出现好评和绿色保留框，19:35 多了下排尝试，19:38 标红拒绝，最后右边才写明还得挑组合。

把刚通过的几条塞回上下文，看看整个程序在开发集上能得几分。组合不好怎么办？换一组，随机抽，接着试。这就是 Bootstrap Random Search。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 成功示范不必都由人写"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Bootstrap Random Search · GSM8K。成功示范不必都由人写" /></figure>
<span lang="en">Bootstrap Random Search · GSM8K</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">20:01</time></div></header>
<div>
<h4 id="p22-title">成功示范不必都由人写</h4>
<p>左图随机拼出不同示范组，32%、16%、54% 是组合评分示意。右表才是 GSM8K，分模型、普通输出或带推理、开发和测试。表里横杠表示没有列成绩。</p>
</div>
</div>
<p>GPT-3.5 普通输出的开发分，直接 few-shot 为 33.1，自举为 44.0，两轮自举为 64.7。带推理时，普通示范 63.0，人工理由 78.6，自举 80.3；后两项测试只有 72.4、72.9。Llama-2-13B-chat 对应带推理的开发分，人工为 34.3，自举为 43.3。别把开发优势直接报成测试优势。</p>
</div>
</section>

我一直在说自举“理由”，其实只生成标签也行，这就是表里 vanilla 的情形。换成带推理的程序，才同时筛理由和结果。即使跟人写的推理比较，这个简单的筛法也很有竞争力。

<h3 id="qa-six" tabindex="-1"><time class="recording">21:03</time>–21:46　问答：反复排列时，究竟在换什么？</h3>

**同学：** 你说要试不同组合，具体拿什么互相换？

**Ryan：** 假设留下了 30 条得分不错的示范。我们先用一个超参数规定上下文只能放 6 条。抽 6 条，放进去，在开发集把整个程序跑一遍；再抽另外 6 条，再跑。换的只是哪些例子在里面。至于手上这 30 条，是上一步按成绩拒绝采样得来的。讲清楚了吗？谢谢你让我把这点说明白。

## 谁来想下一条提示？

<h3 id="reflect" tabindex="-1"><time class="recording">21:46</time>–22:12　从随机抽样，到根据失败提议</h3>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 先运行，再回头看"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：Reflective Optimization。先运行，再回头看" /></figure>
<span lang="en">Reflective Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">21:59</time></div></header>
<div>
<h4 id="p23-title">先运行，再回头看</h4>
<p>这里把几种方法归在“反思式优化”名下。共同问题是能否利用已经做过的尝试；不同之处在于能看见的究竟是分数、输入输出，还是沿途各模块的详细记录。</p>
</div>
</div>
</div>
</section>

前半段是在优化少量示范。接下来我把好几篇论文放到同一把伞下：让程序真的跑一遍，问它哪儿做得好、哪儿还能改，再据此动手。

<h3 id="opro" tabindex="-1"><time class="recording">22:12</time>–24:48　给一个模型看成绩单，它会写出更好的指令吗？</h3>

Google DeepMind 的 OPRO，就是开头那句“深呼吸”的来历。假设把某个后缀接在许多道数学题后，做完就得到了一个配对：写的什么，答对多少。我可以随口举一串数，比如深呼吸得 80、逐步想得 76。现在把这些记录交给另一个模型，问它接下来试什么。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 给提议者看历史，不让它自己报分"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：OPRO · meta-prompt。给提议者看历史，不让它自己报分" /></figure>
<span lang="en">OPRO · meta-prompt</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">22:17</time></div></header>
<div>
<h4 id="p24-title">给提议者看历史，不让它自己报分</h4>
<p>左图从候选到目标函数，回收候选与实测分数，组成元提示，再由优化模型产生新候选。右图按升序列记录：相当于“来弄明白吧”的措辞得 61，“来解题”得 63。另给例题，说明文字要插在什么地方，方括号内只交一条新的高分候选。</p>
</div>
</div>
<p><strong>分清三处数字。</strong>上文 80、76 是讲者说明配对时口举的数；本页 61、63 是元提示里的历史记录；投票选项的实际测试值见下一页。</p>
</div>
</section>

> **画面 · 23:34**　前面只有左侧循环和说明；这时右半屏才展开真正递给优化模型的那份任务描述与旧成绩。

你看，这个办法很朴素：把过去试过的和好坏一并告诉语言模型，再补上这行文字将怎样被使用，让它提一个不一样、可能更好的版本。说起来，这和后面让智能体看一大堆实验记录再动手还挺像。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · GPT-4 写了 C，不代表 GPT-4 考了 74.5"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：OPRO · zero-shot GSM8K test accuracy。GPT-4 写了 C，不代表 GPT-4 考了 74.5" /></figure>
<span lang="en">OPRO · zero-shot GSM8K test accuracy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">24:16</time></div></header>
<div>
<h4 id="p25-title">GPT-4 写了 C，不代表 GPT-4 考了 74.5</h4>
<p>表头指定实际答题、计分的是预训练 PaLM 2-L，第一列是提示的出处。无后缀 34.0，两个已有方法 58.8、71.8。让 PaLM 2-L-IT、PaLM 2-L、GPT-3.5-turbo、GPT-4 提议，选出的指令分别得到 80.2、79.9、78.5、74.5。</p>
</div>
</div>
<p><strong>与投票的差别：</strong>第 3 页和口头把问题简写成 PaLM 2-L-IT 用什么好；按这张结果表，IT 版写出了 B，真正用这些提示答题的是 PaLM 2-L。这里的 zero-shot 指做测试题时没有带解题示范，不表示优化器没看过数据。</p>
</div>
</section>

A 那句逐步想来自已有的推理提示工作，71.8。PaLM 家族自己找出了得分最高的深呼吸版本。GPT-4 写出来的，就是那个很郑重地要求调动运算能力的版本。它超过了原来的逐步想，却没超过深呼吸。有什么问题？

<h3 id="qa-api" tabindex="-1"><time class="recording">24:48</time>–25:50　问答：服务每次回答不同，这张表怎么比？</h3>

**同学（开头几个词不清）：** 这里用的是 API 吗？

**Ryan：** 是说那个看元提示、再写新指令的模型吗？可以这样用。

**同学追问：** 我关心的是准确率。真跑评测时，怎样控制非确定性？

**Ryan：** 这要分开。表里真正做题的都是 PaLM 2。Google 做这项工作能直接访问自己的模型，不必像我们那样都经外部 API 评测。实践中确实常得调 API；比较可靠的做法就是跑多次，把试验之间的波动也算进去。

<h3 id="qa-intuition" tabindex="-1"><time class="recording">25:50</time>–27:48　问答：不只看实测，凭什么认为有效？</h3>

**同学：** 这类研究很依赖实验。从直觉上讲，为什么会有提升？

**Ryan：** 我会把过去和现在分开。以前在措辞上打磨，常观察到模型替自己写提示反而更好。一个流行的猜想是，这样写出来的文本更像它训练时见过的。若提示跟训练分布相去甚远，可能就表现不好。我不知道有没有很扎实的验证，先把它当直觉。

今天的重点更像补需求。你忘了规定日期格式，跑过之后它能从错误中发现，“我的日期不能解析，得把格式要求写进去”。也有理论研究把少样本学习看成贝叶斯过程。只留一分钟来答，我先讲到这里。

> **编者注**　日期标准通常写作 ISO 8601。此处字幕中的编号不可靠，关键是输出必须符合下游实际接受的格式。

## 从一张花的测量记录，到能交付的提示

<h3 id="mipro" tabindex="-1"><time class="recording">27:48</time>–28:39　MIPROv2 把哪三件事分开？</h3>

接下来这篇名字有点怪的论文，我也参与主导了。先像刚才一样反复运行，用拒绝采样自举示范。再尽量多了解你的系统，给语言模型提供写指令的素材。最后试组合，不过这回不用盲抽，改成贝叶斯搜索。拿个简单例子从头走一遍。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 先造两个池子，最后一起选"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：MIPROv2 · demos, instructions, search。先造两个池子，最后一起选" /></figure>
<span lang="en">MIPROv2 · demos, instructions, search</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">27:56</time></div></header>
<div>
<h4 id="p26-title">先造两个池子，最后一起选</h4>
<p>左图用训练输入从程序中筛出可示范的轨迹；中图从程序、数据、示范和提示技巧产生多种说明；右图才由搜索器选指令与示范组，按全程序成绩更新判断。N 表示准备多份候选，I 表示反复试验。右边不同百分比是流程示意。</p>
</div>
</div>
</div>
</section>

> **画面 · 28:37**　页底补出走示例的邀请。接下来，讲者把同一流程拆到多张连贯的课件里。

<h3 id="iris" tabindex="-1"><time class="recording">28:39</time>–30:31　鸢尾花分类：先把一次运行变成示范</h3>

从这里开始就是 Codex 帮我换过格式的那批幻灯片。下面按图走一遍。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 第一轮要收集什么？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：Bootstrap Fewshot Generation。第一轮要收集什么？" /></figure>
<span lang="en">Bootstrap Fewshot Generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">28:47</time></div></header>
<div>
<h4 id="p27-title">第一轮要收集什么？</h4>
<p>反复给程序训练样本，记录成功运行中每个模块实际得到的输入、产生的输出。有解释字段的程序也记录解释。最后用这些记录示范给新的输入看。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 一个调用就是完整程序"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：LM Program · classify_iris。一个调用就是完整程序" /></figure>
<span lang="en">LM Program · classify_iris</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">28:54</time></div></header>
<div>
<h4 id="p28-title">一个调用就是完整程序</h4>
<p>代码框里只有一个模型组件。四个参数依次是花瓣长、花瓣宽、萼片长、萼片宽，输出是鸢尾花种类。虽然这里只有一级，相同办法可以接到多次调用的 DSPy 程序上。</p>
</div>
</div>
</div>
</section>

这是很经典的机器学习数据集，用过 scikit-learn 的同学可能见过。说实话，我不擅长养花，连 sepal 是哪儿也不太知道。不过给出这四个数，就可以问模型，这一株是哪一种？

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 左边放入一叠有标签的测量记录"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Training input。左边放入一叠有标签的测量记录" /></figure>
<span lang="en">Training input</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">29:43</time></div></header>
<div>
<h4 id="p29-title">左边放入一叠有标签的测量记录</h4>
<p>每条输入给出一朵花的四次测量。训练数据有种名供核对；送给分类函数的是特征，不把待预测的答案当作第五个参数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把判卷的地方单独画出来"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：Metric · exact match。把判卷的地方单独画出来" /></figure>
<span lang="en">Metric · exact match</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">29:50</time></div></header>
<div>
<h4 id="p30-title">把判卷的地方单独画出来</h4>
<p>右边新增评分器。这里用精确匹配，看输出种名与标签是否一致。色条是评分器图标，不能从刻度读出这一株的成绩。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 走一遍再打分"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：Run the program。走一遍再打分" /></figure>
<span lang="en">Run the program</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">29:57</time></div></header>
<div>
<h4 id="p31-title">走一遍再打分</h4>
<p>蓝箭头由左向右，先把记录送入分类程序，再把程序的预测送去检查。此时还没有一条获准写回提示的示范。</p>
</div>
</div>
</div>
</section>

我们拿出训练输入，给它配一个很简单的精确匹配指标。先跑一次，答错了。那这一次留下来的过程怎么处理？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 错的这一条不要"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：Discard the trace。错的这一条不要" /></figure>
<span lang="en">Discard the trace</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">30:08</time></div></header>
<div>
<h4 id="p32-title">错的这一条不要</h4>
<p>红箭头追踪这次调用，右侧是向下的手势。下方橙色的种类预测、理由与输出被一起划掉。丢弃的是这次运行记录，不是把花的特征从训练集里删除。</p>
</div>
</div>
</div>
</section>

> **画面 · 30:01–30:11**　橙色记录先出现，30:05 显示差评，30:08 才画叉。30:11 回到[蓝箭头](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p31)，同一张流程图重新跑第二遍。

再试一次。模型也写了理由，这次种名对上了。留下来。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 保留的不只最后一个词"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：Keep the trace。保留的不只最后一个词" /></figure>
<span lang="en">Keep the trace</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">30:17</time></div></header>
<div>
<h4 id="p33-title">保留的不只最后一个词</h4>
<p>线路相同，右侧改为通过，下方整条橙色记录打勾。以后再抽到它，上下文里会同时出现输入、解释和种类。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 打开一条被录取的示范"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：A retained setosa demonstration。打开一条被录取的示范" /></figure>
<span lang="en">A retained setosa demonstration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">30:22</time></div></header>
<div>
<h4 id="p34-title">打开一条被录取的示范</h4>
<p>按花瓣长宽、萼片长宽，记录为 1.4、0.2、4.6、3.2 厘米。生成的说明先说花瓣短而窄，再描述萼片，最后选 setosa。种名通过了检查；关于长短的每一个比较没有单独验过。</p>
</div>
</div>
</div>
</section>

现在我们就有一条能放进提示的例子了。那指令本身从哪儿来？

<h3 id="grounding" tabindex="-1"><time class="recording">30:31</time>–33:12　写指令之前，先让提议者看什么？</h3>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 把“请写一段好提示”变成有依据的请求"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：Grounded Instruction Proposal。把“请写一段好提示”变成有依据的请求" /></figure>
<span lang="en">Grounded Instruction Proposal</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">30:40</time></div></header>
<div>
<h4 id="p35-title">把“请写一段好提示”变成有依据的请求</h4>
<p>第二阶段要收集关于具体任务的资料，交给负责提议指令的语言模型。这里的 grounding 指让提议有根据，不是把预测答案拿来替评测打分。</p>
</div>
</div>
</div>
</section>

要是我只让一个模型给我写段好提示，它对系统一无所知。我们想尽量把能知道的事都搜集好。第一份资料就是你的程序本身。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 先问程序要解决什么"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：Program-aware grounding。先问程序要解决什么" /></figure>
<span lang="en">Program-aware grounding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">30:46</time></div></header>
<div>
<h4 id="p36-title">先问程序要解决什么</h4>
<p>第一路材料要说明模块在整个程序里扮演什么角色。先从结构和接口入手，还没看数据分布。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 让提议模型读这段 DSPy 程序"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：Reading the program。让提议模型读这段 DSPy 程序" /></figure>
<span lang="en">Reading the program</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">30:47</time></div></header>
<div>
<h4 id="p37-title">让提议模型读这段 DSPy 程序</h4>
<p>现在把实际调用交给它读：四项测量进来，单个语言模型给出种名。提议模型读源代码作概括，和分类模型实际接收一朵花做预测是两次不同的工作。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 把代码压成任务说明"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：Program summary。把代码压成任务说明" /></figure>
<span lang="en">Program summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">30:57</time></div></header>
<div>
<h4 id="p38-title">把代码压成任务说明</h4>
<p>下方新增摘要：用花瓣和萼片的尺寸，从 setosa、versicolor、virginica 中选一种，程序请语言模型据此推断。它概括的是接口和目标，没有给分类阈值。</p>
</div>
</div>
</div>
</section>

> **画面 · 30:49–30:57**　红线从代码上方扫过，文字摘要随后才逐行填入。下一页换成数据表，31:25 左右也会有类似的扫描。

模型读完后就能写出一段说明：给了哪些尺寸，要把花分进哪三类，这个语言模型准备怎样根据尺寸推断。下一份材料来自数据。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 表里先列萼片，函数里先列花瓣"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：Data-aware grounding。表里先列萼片，函数里先列花瓣" /></figure>
<span lang="en">Data-aware grounding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">31:18</time></div></header>
<div>
<h4 id="p39-title">表里先列萼片，函数里先列花瓣</h4>
<p>表格按萼长、萼宽、瓣长、瓣宽列厘米数。5.1、3.5、1.4、0.2 和 5.4、3.7、1.5、0.2 都标 setosa；6.3、2.3、4.4、1.3 标 versicolor；6.9、3.1、5.1、2.3 标 virginica。原表的 Pedal 指 petal。</p>
</div>
</div>
<p><strong>接线前先改列序。</strong>若照第 28 页的函数签名按位置传参，表中首行应当是 (1.4, 0.2, 5.1, 3.5)。直接抄一行数字会把两组器官对调。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 哪些列可能更有辨识度？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Data summary。哪些列可能更有辨识度？" /></figure>
<span lang="en">Data summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">31:32</time></div></header>
<div>
<h4 id="p40-title">哪些列可能更有辨识度？</h4>
<p>模型观察到三类的花瓣长宽分布似乎更容易分开，萼片特征规律较弱，还指出种类字段与答案重复。下面请求纠正的句子也是模型输出。它提出的是待检验的观察，不是统计检验。别把种名作为特征泄露给分类器。</p>
</div>
</div>
</div>
</section>

请它看看这批带标签的花，写出它在数据中发现的规律。要注意，我们抽的是**训练数据**，不会把开发题拿去给写指令的模型看，那就作弊了。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 把两次实际调用并排看"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：Successful bootstrapped program traces。把两次实际调用并排看" /></figure>
<span lang="en">Successful bootstrapped program traces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">32:01</time></div></header>
<div>
<h4 id="p41-title">把两次实际调用并排看</h4>
<p>黑框下第一条输出 versicolor，标错；第二条输出按图意是 virginica，标对。第一条数字与第 39 页首行相同，但与函数参数的列序不吻合。红绿手势表示课件给出的筛选结果，不能据此反推程序实际怎样传参。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 暂时只看绿色这一条"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：Keep the successful call。暂时只看绿色这一条" /></figure>
<span lang="en">Keep the successful call</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">32:02</time></div></header>
<div>
<h4 id="p42-title">暂时只看绿色这一条</h4>
<p>第一条记录退场，保留 (5.1, 1.8, 5.9, 3.0)。按函数次序读，花瓣长 5.1、宽 1.8，萼片长 5.9、宽 3.0。下一步要打开它当时写下的解释。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · “答案对”这个勾没有检查哪些事？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：Trace detail · virginica。“答案对”这个勾没有检查哪些事？" /></figure>
<span lang="en">Trace detail · virginica</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">32:07</time></div></header>
<div>
<h4 id="p43-title">“答案对”这个勾没有检查哪些事？</h4>
<p>展开后，模型先拿花瓣尺寸与 setosa 比，缩小到两个可能类别，再用萼片偏向 virginica。短行拼成 verginica，展开末行又成了 virginia，口头说的是 virginica。</p>
</div>
</div>
<p><strong>编者核对：</strong>展开的解释把 setosa 的典型花瓣尺寸说成约 4.8、1.5，和第 39 页两条 setosa 相距很大，不能当可信规律。照这些拼写做严格字符串比较也不会相等。图在示意筛选，不能证明这条原样文本真通过了精确匹配。</p>
</div>
</section>

第三份材料就是刚才跑通的记录。第一条分成 versicolor，错，丢掉；第二条分成 virginica，对，留下。多跑几次，我们就有了一批可以打开细读的示范。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 每次只给一条写作建议"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：Prompting tips · one at a time。每次只给一条写作建议" /></figure>
<span lang="en">Prompting tips · one at a time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">32:27</time></div></header>
<div>
<h4 id="p44-title">每次只给一条写作建议</h4>
<p>四个方向分别是放开想象、设置后果重大的任务情境、给模型一个相关身份、写得清楚简短。它们是分次扰动候选的办法，不是要求每条指令同时具备四项特点。</p>
</div>
</div>
</div>
</section>

还有第四类，写提示的小窍门。回头看，有的可能没那么经得起时间考验。比如让它设想这件事关系重大，或者先给模型一个角色。这是我们当时的做法。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 把四路资料接在一起"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Four inputs to the proposal LM。把四路资料接在一起" /></figure>
<span lang="en">Four inputs to the proposal LM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">32:37</time></div></header>
<div>
<h4 id="p45-title">把四路资料接在一起</h4>
<p>程序摘要交代任务，数据摘要说明样本特点，成功轨迹提供具体做法，再配一条写作建议。四根箭头汇入同一个提议模型，右边流出一组指令。</p>
</div>
</div>
</div>
</section>

> **画面 · 32:30–32:37**　左侧先后列出程序、数据、成功轨迹和技巧，32:36 出现模型，连接线汇到它身上才得到右边的指令。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 现在看输出这一侧"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：Instructions。现在看输出这一侧" /></figure>
<span lang="en">Instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">32:42</time></div></header>
<div>
<h4 id="p46-title">现在看输出这一侧</h4>
<p>输入材料收起，留下指令这个位置。注意被生成的是以后要用来指挥分类器的文字，而非对当前花朵的分类答案。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 三条看起来各有道理的候选"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：Candidate instructions。三条看起来各有道理的候选" /></figure>
<span lang="en">Candidate instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">33:03</time></div></header>
<div>
<h4 id="p47-title">三条看起来各有道理的候选</h4>
<p>第一条保留厘米单位，强调分类关系到濒危物种存续；第二条列明三种答案，请模型按测量解释判断；第三条把濒临灭绝的情境放在最前。省略号说明还有别的候选。没有成绩，暂时不能选胜者。</p>
</div>
</div>
</div>
</section>

> **画面 · 32:43–33:03**　三块蓝底并非同时显示。32:43 出现第一块，32:53 出现第二块，33:00 再加第三块；各块先出底色后补文字。

看，模型真的写出了“为了避免一种珍稀鸢尾花灭绝，请准确识别它”这样的指令。也有一条只是要求根据尺寸逐步解释。还有一条又回到濒危情境。当年让任务显得利害攸关很有用，今天未必需要。

<h3 id="search" tabindex="-1"><time class="recording">33:12</time>–35:39　第一轮得到好评，为什么还要接着抽？</h3>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 用实测更新下一轮的偏好"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：Optimizing instructions and demonstrations。用实测更新下一轮的偏好" /></figure>
<span lang="en">Optimizing instructions and demonstrations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">33:17</time></div></header>
<div>
<h4 id="p48-title">用实测更新下一轮的偏好</h4>
<p>头两步产生两类离散选项。贝叶斯代理模型根据已经评过的搭配，估计别的搭配可能有多好，安排下一次试验。真正的分数仍要靠运行程序得到。</p>
</div>
</div>
</div>
</section>

所谓用贝叶斯代理模型更新信念，听上去很抽象。我们用图走一遍。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 两列编号并不绑在一起"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：Beliefs · initial distribution。两列编号并不绑在一起" /></figure>
<span lang="en">Beliefs · initial distribution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">33:43</time></div></header>
<div>
<h4 id="p49-title">两列编号并不绑在一起</h4>
<p>蓝色是一号到 N 号指令，橙色是一号到 N 号示范集。每行中间的绿红条表示搜索器对选择的偏好。初始先验均匀，不意味着已经测出大家一样准。</p>
</div>
</div>
</div>
</section>

> **画面 · 33:29–33:43**　先排候选，到 33:39 中间才出现信念条，33:43 补出根据当前信念抽样的说明。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 第一抽跨了两行"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：Sample instruction 1 and demo set 2。第一抽跨了两行" /></figure>
<span lang="en">Sample instruction 1 and demo set 2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">34:01</time></div></header>
<div>
<h4 id="p50-title">第一抽跨了两行</h4>
<p>左侧红框圈住指令 1，右边圈住示范集 2。若每列都有 N 个候选，一个模块就能拼出 N 的平方种组合；并不要求同号配对。</p>
</div>
</div>
</div>
</section>

我们按当前信念抽程序参数。这里用一种叫树结构 Parzen 估计器（TPE）的方法。细节今天不展开，Optuna 里就有实现。先假设第一轮抽出指令 1 和示范集 2。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 把这一对从候选池中拿出来"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：A sampled pair。把这一对从候选池中拿出来" /></figure>
<span lang="en">A sampled pair</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">34:03</time></div></header>
<div>
<h4 id="p51-title">把这一对从候选池中拿出来</h4>
<p>其余行暂时隐去。蓝色仍是 1，橙色仍是 2；抽的是一整组示范，并不是只拿第 2 条训练记录。未抽中的选项没有因此被淘汰。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 两块文字要放到哪儿？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：Slot parameters into the program。两块文字要放到哪儿？" /></figure>
<span lang="en">Slot parameters into the program</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">34:08</time></div></header>
<div>
<h4 id="p52-title">两块文字要放到哪儿？</h4>
<p>下方重新出现四个参数的分类程序。上方两块分别说明怎么做、给出做过的样子；函数签名和判分条件都没有换。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 只替换模块接收的提示"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：The configured LM call。只替换模块接收的提示" /></figure>
<span lang="en">The configured LM call</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">34:09</time></div></header>
<div>
<h4 id="p53-title">只替换模块接收的提示</h4>
<p>程序中模型调用的边缘出现蓝橙两层轮廓，表示这组文本已经装入。这里说的“参数”是搜索选项，不是更新了神经网络的矩阵。</p>
</div>
</div>
</div>
</section>

把这两样放进程序，改掉模型收到的提示。评的时候要把**整个程序**跑起来。我刚才笼统说在开发集上看效果；具体到这个循环，每次先从训练数据抽小批，隔几轮再做全量评估。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 为什么不是每轮都跑完？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Minibatch and full evaluation。为什么不是每轮都跑完？" /></figure>
<span lang="en">Minibatch and full evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">34:26</time></div></header>
<div>
<h4 id="p54-title">为什么不是每轮都跑完？</h4>
<p>一叠纸抽成一张，表示先用小批快速试搭配。脚注说明每隔若干轮还要做完整评估，以免把抽中简单题当成了真实提升。间隔是超参数。</p>
</div>
</div>
<p><strong>论文补充：</strong>EMNLP 版 MIPRO §4.3 用训练数据的小批更新估计，每隔 S 步把试验平均分领先的配置放到完整训练集复评，最后选完整评估分最高者。讲者的泛称、论文这个划分和独立测试集是三回事。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 把刚抽的小批送进去"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Run the updated program。把刚抽的小批送进去" /></figure>
<span lang="en">Run the updated program</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">34:39</time></div></header>
<div>
<h4 id="p55-title">把刚抽的小批送进去</h4>
<p>箭头穿过加了蓝橙边框的模块，输出交给原来的评分器。这次右侧朝上，表示整套配置得到好反馈；光凭这次还分不出两块各贡献几分。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 把结果记回被试的组合"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Update from the minibatch result。把结果记回被试的组合" /></figure>
<span lang="en">Update from the minibatch result</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">34:44</time></div></header>
<div>
<h4 id="p56-title">把结果记回被试的组合</h4>
<p>回到两列，指令 1、示范组 2 仍被标红，右边保留好评。记录的是“这两项一起使用、在这一批题上”的结果，不代表其它配置都已经测过。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 下次更愿意试哪些选择？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Updated beliefs。下次更愿意试哪些选择？" /></figure>
<span lang="en">Updated beliefs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">34:49</time></div></header>
<div>
<h4 id="p57-title">下次更愿意试哪些选择？</h4>
<p>对照上一页，指令 1 和示范集 2 旁的绿色段变长。图用两根小表针说明偏好改变，未给出概率数值或按固定步长相加的更新式。TPE 可以利用组合之间的相互影响。</p>
</div>
</div>
</div>
</section>

> **画面 · 34:46–34:53**　先是左一的绿色变长，约 34:49 右二也变长。34:53 红框消失，偏好并没有被重置。

这一次跑得不错，就增加我们对这个指令和这组少样本示范的信心。然后呢？按预设的批次数继续，每过几轮跑一次完整的。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 去掉选框，再抽"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：Repeat for num_batches。去掉选框，再抽" /></figure>
<span lang="en">Repeat for num_batches</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">34:57</time></div></header>
<div>
<h4 id="p58-title">去掉选框，再抽</h4>
<p>小批得来的信念仍在，选框已经清掉。轮数由 num_batches 控制；重复的是选组合、运行、记录这一整圈，不是把第一次的分数反复记账。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 指令 2 配示范组 N，表现差"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：A poor draw。指令 2 配示范组 N，表现差" /></figure>
<span lang="en">A poor draw</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">35:01</time></div></header>
<div>
<h4 id="p59-title">指令 2 配示范组 N，表现差</h4>
<p>左侧第二行和右侧最下面一行被红框选中，手势向下。两处绿条缩短。注意右边是 N 号，不是图里第三行的 3 号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 指令 1 换配示范组 3，也失利"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：Another poor pairing。指令 1 换配示范组 3，也失利" /></figure>
<span lang="en">Another poor pairing</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">35:02</time></div></header>
<div>
<h4 id="p60-title">指令 1 换配示范组 3，也失利</h4>
<p>第二次低分换了组合：左一、右三。指令 1 先前配第 2 组得过好评，这里换了搭档却不理想。第 2 号指令和第 N 组上轮的低偏好还在。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 把 3 号指令和 2 号示范组放一起"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：Another combination。把 3 号指令和 2 号示范组放一起" /></figure>
<span lang="en">Another combination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">35:05</time></div></header>
<div>
<h4 id="p61-title">把 3 号指令和 2 号示范组放一起</h4>
<p>左三右二出现红框，手势向上。第 2 组示范已经和不止一条指令合作过；在另一条指令上成功，为它补了一条不同条件下的证据。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 这次一号配一号"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：A promising pair。这次一号配一号" /></figure>
<span lang="en">A promising pair</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">35:06</time></div></header>
<div>
<h4 id="p62-title">这次一号配一号</h4>
<p>红框回到第一行左右两侧，手势向上。第 3 号指令和第 2 组示范先前获得的好评也有保留。小条不是最终排名，画面没给各轮具体分数，不能仅凭最后这次手势认定哪一对交付。</p>
</div>
</div>
</div>
</section>

> **回翻 · 35:07–35:22**　优化后模块的标题先闪出，35:10 回到[最后一次搭配](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p62)，讲者在这里强调小批的噪声和复评。35:22 再到模块页，依次补原指令、箭头、新指令和示范。

这一组差，调低；那一组好，调高。最后真正决定把哪个搭配交出去，得看全量成绩，防止只是运气好、碰到特别有利的一批题。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 最终给用户一套能直接用的配置"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：Example optimized module。最终给用户一套能直接用的配置" /></figure>
<span lang="en">Example optimized module</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">35:36</time></div></header>
<div>
<h4 id="p63-title">最终给用户一套能直接用的配置</h4>
<p>最初只有一句按花瓣、萼片尺寸判断花种。现在加上濒危场景，再配一条完整示范：花瓣 1.5、0.1，萼片 5.2、4.1 厘米，有尺寸比较，结论 setosa。这一株和第 34 页不同。没有给出净增分数。</p>
</div>
</div>
</div>
</section>

> **画面 · 35:39**　[TextGrad](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p64) 短暂出现，35:40 退回[鸢尾花示范](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p63)，下半页重新展开。下面几个问题仍然是在问 MIPROv2。

从按尺寸认花那句朴素的说明开始，最后又到了那句“珍稀物种濒临灭绝”。在当时的试验里，这么做确实好不少。关于 MIPROv2，大家有什么想问的？

> **编者补充**　这组课件标的是 MIPROv2，EMNLP 正文称 MIPRO。这里复述的是课堂展示的搜索机制，不把论文与软件版本说成逐行相同。

<h3 id="qa-trace" tabindex="-1"><time class="recording">35:39</time>–36:46　问答：结果对了，理由错了，也收吗？</h3>

**同学：** 会有人检查这些轨迹本身吗？比如最终答案全对，推理过程却错了。

**Ryan：** 有能把过程展示出来的可观测性工具。不过我们实际没有做推理轨迹的监控。你可以把它加进指标，比如由另一个语言模型判断推理有没有忠实地支持答案。

这个例子以及很多研究都只是看评测分。这样确实可能让系统钻空子，有时行为也真挺奇怪。更强的模型通常更能按指令做，但不能因此说我们检查过推理。通常没做，你可以做。

<h3 id="qa-new" tabindex="-1"><time class="recording">36:46</time>–37:12　问答：新模型上还有用吗？</h3>

**同学：** 换了更新的模型，这套方法还奏效，还是得换思路？

**Ryan：** 还奏效，我仍然看到有人报告 MIPRO 的结果。模型的能力增强以后，我们还能利用它做更多事情，接下来会介绍表现更好的方法。

<h3 id="qa-bandit" tabindex="-1"><time class="recording">37:12</time>–38:02　问答：交付一个分布，还是一个程序？</h3>

**同学：** 你们在优化指令和示范集的分布，还是最后就挑一个？

**Ryan：** 探索时有分布；给用户结果时，只交一个分数最高的。把分布交出去、让用户再从中采样，倒也是个有意思的想法，我还得再想想，但现在没这么做。

**同学追问：** 这本质上是多臂老虎机吗？

**Ryan：** 对，论文讨论的理论表述就与此有关。还有别的问题吗？

## 一句“错了”，够不够决定该改哪里？

<h3 id="textgrad" tabindex="-1"><time class="recording">38:02</time>–39:37　能把一句批评沿调用链传回去吗？</h3>

我用一页介绍 TextGrad，给下一个方法搭个台阶。把程序看成许多模型调用和工具连在一起。最后的回答出来，不管答对答错，先问语言模型：这份回答还能怎么改？

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 沿依赖关系把反馈传回去"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：Feedback Gradients · TextGrad。沿依赖关系把反馈传回去" /></figure>
<span lang="en">Feedback Gradients · TextGrad</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">38:06</time></div></header>
<div>
<h4 id="p64-title">沿依赖关系把反馈传回去</h4>
<p>左图把用户问题分给语言模型、搜索和工具调用，汇合后生成最终答案，另一个模型按评估指令评价。蓝箭头逆着依赖关系走：先批评回答，再追问提示应怎样改。</p>
</div>
</div>
<p>右图初始指令只要求逐步解题并按指定形式收尾；改后要求逐件列数量、求和、核对相关性、处理歧义并复查总数。图示准确率从 77.8% 到 91.9%，提高 14.1 个百分点。本页没列样本量，不能由这两个数推断通用收益。</p>
</div>
</section>

把下一级得到的反馈递给上一级：这是你收到的输入，这是你的输出，后面的人因此遇到这个问题。现在你会怎样调整？这样一段一段往回走。比如起初只说逐步想，经过几轮后，变成了更具体的指令。

作者很想把整套说法跟 PyTorch 对上，于是评出来的好坏叫损失，回传的修改建议叫梯度。其实这里都是在处理文字。这点可能有点快，谁有问题？

<h3 id="qa-derivative" tabindex="-1"><time class="recording">39:37</time>–40:20　问答：对一句回答求导，得到的是个数吗？</h3>

> **画面 · 39:28–39:31**　[GEPA](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p65) 标题和候选树提前闪过。随即退回[TextGrad](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p64)，问题针对这张图里的偏导符号。

**同学：** 你说对 response 取导数，指某个数值吗？

**Ryan：** 这套借用深度学习术语的方式既可以看成优点，也可能误导。没有在算嵌入向量的导数。真正在做的，就是让模型读回答、读结果，反省根据这些情况该改什么。跟 PyTorch 的类比很好记，但这里没有真的求导。

## GEPA：平均分最高的版本，为什么不该独占下一轮？

<h3 id="frontier" tabindex="-1"><time class="recording">40:20</time>–42:22　哪些提示值得留下来继续改？</h3>

GEPA 也集成在 DSPy 里。可以沿用那朵鸢尾花来想，更直接的例子是前几讲的邮件应用，当时我演示的优化方法正是这个。先写一套默认提示，叫 P0。把它放进候选池，在开发集上每道题都跑一次。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 三道题、五个程序，两条可继续的分支"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Genetic Pareto Prompt Evolution。三道题、五个程序，两条可继续的分支" /></figure>
<span lang="en">Genetic Pareto Prompt Evolution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">40:22</time></div></header>
<div>
<h4 id="p65-title">三道题、五个程序，两条可继续的分支</h4>
<p id="gepa把分数留给选择把文字留给诊断" tabindex="-1">图的列序容易读错，依次是 P3、P1、P4、P0、P2。第 1 题仅 P3 成功；第 2 题 P1、P2 成功；第 3 题只有 P2。P1 做对的 P2 都能做对，P2 还能多做一题。保留 P2、P3，分别在两题和一题上领先。</p>
</div>
</div>
<p>左边是候选谱系与逐题成绩，中间绿色节点这次有资格被抽到。右边两路：用运行反馈改一个模块，或从两个程序继承不同模块。沿顶部先看小批有没有提高；没提高就丢弃新提案，提高了才花钱完整评估、加入候选池。回路受剩余运行预算约束。</p>
<p><strong>读算法：</strong>GEPA v1 算法 2 先找至少一题并列最佳的候选，再排掉受支配者；按余下每个候选登顶的题数抽样。这里 P2 有两票、P3 有一票，概率分别为 2/3、1/3。算法 1 最后才按选择集均分交付一套配置。题题都排第二的版本不一定被支配，却可能一开始就没有票。</p>
</div>
</section>

> **图是分次画全的。**　40:22 从标题重来，40:33 露出候选谱系，41:00 加上五列成绩，41:33 才接到逐题筛选。先别看右半边，试着从左边给每个候选分票。

| 程序 | 题 1 | 题 2 | 题 3 | 留下的票 |
| --- | ---: | ---: | ---: | ---: |
| P3 | 1 | 0 | 0 | 1 |
| P1 | 0 | 1 | 0 | 0 |
| P4 | 0 | 0 | 0 | 0 |
| P0 | 0 | 0 | 0 | 0 |
| P2 | 0 | 1 | 1 | 2 |

字有些小。先盯下方那张表：P0 在这三题上全错。等我们陆续改出别的版本，就有的能答对了。第一题只好选 P3；第二题两个都对，我为什么留下 P2？因为 P1 在第二题上的本事它也有，还能答对第三题。这叫帕累托支配。再看第三题，P2 又得一票。筛完以后就从这些值得继续发展的版本里探索。

<h3 id="mutate" tabindex="-1"><time class="recording">42:22</time>–44:25　改一个模块，还是把两个好版本接起来？</h3>

下一步回到**训练集**，抽一小批。第一种造新候选的办法，假定抽到了 P2。装上它的提示，用这批题运行，拿指标 μ 打分，再把这些真实输出摆在模型面前问：这段提示哪里可以改进？这就叫反思式变异。

第二种，叫合并。抽到 P2 和 P3，假设一个模块从邮件中抽事件，另一个给事件选图标。也许 P2 的提取做得好，P3 的图标选得好。可以继承 P2 的提取提示、P3 的图标提示，接成一套完整的程序。这才是理解系统结构的合并，不是把两段说明首尾相连。

> **画面 · 42:23–44:04**　右侧先有变异，43:02 加上合并。43:58 顶部出现小批评估，44:04 再出现接纳与丢弃两条返回路线。

无论哪种改动，先给新版本做一次小批评测。好转了，再在用于挑选版本的全部题目上评，把结果放进池里，看前沿有没有变；没好转，扔掉这次提案，接着试。一直到花光预算。图有点绕，大家问吧。

> **论文补充**　反馈的价值不只在数字。以 HoVer 为例，程序最多查三跳，两处写查询、两处写摘要。评测器知道本应找到哪些文档，能明确说已命中哪些、下一跳还缺哪些。训练、验证、测试分别是 150、300、300 题。部署时并没有用户给你的缺失文档清单。

<h3 id="qa-pool" tabindex="-1"><time class="recording">44:25</time>–45:25　问答：旧候选还没用完，为什么又放回去？</h3>

**同学（首次提问有些含混，随后重问）：** 既然已经从池里抽了一个来生成新版本，还有不少没选来改过，为什么还要把新的加进去，继续把池扩大？

**Ryan：** 我们一直从池里抽。新发现了可能更好的东西，放回来，就有机会在这个成果上再走一步。那些还没被拿来做父本的，也有机会被抽。这里我得说准一点：能进池的版本本身应该都已经跑过评测了，下一次要试的是利用它们继续改，或把它们合在一起。

<h3 id="qa-tree" tabindex="-1"><time class="recording">45:25</time>–46:19　问答：树上的箭头是不是合并？落选就删吗？</h3>

**同学：** 候选池里 P1、P2 都是从 P0 生出来的？

**Ryan：** 正是。箭头表示来源。可以从初始程序反思改写，也可能合并。

**同学追问：** 所以图里是合并吗？

**Ryan：** 合并应该能看到箭头汇合。仔细看，这一小棵树大概没有画合并。

**同学再问：** 一轮结束，把不在前沿的都扔掉吗？

**Ryan：** 就下一次抽样来说，是的。至于数据结构里是不是物理删除，我不确定。怎么光标没出来……你可以想成左边还显示全部历史，但只能从筛完的池子抽。

<h3 id="qa-seed" tabindex="-1"><time class="recording">46:19</time>–47:02　问答：一直从一条指令往下长，会不会困在局部最优？</h3>

**同学：** 起点只有一个，每次都从它分支。为什么不允许模型另起炉灶写一条？

**Ryan：** 担心初始指令把你困住，对吧？可以试着揉进 MIPRO 的做法，一上来就产生一批种子指令。第一作者 Lakshya 做没做过、做了有没有用，我还得问他。这是个好想法。

<h3 id="privacy" tabindex="-1"><time class="recording">47:02</time>–48:37　哪两段能改，哪一段不该知道隐私？</h3>

来个具体例子。PAPILLON 做的是保护隐私的委托推理。用户原始问题可能包含非常敏感的个人资料。外部模型有能力做困难的推理，可它真有必要看到这些身份细节吗？

> **投影局部 · 47:07.5**　镜头还在讲台上，投影左下角已经从[得分矩阵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p65)变成 PAPILLON 的本地改写模块。47:11 切至完整流程。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 原问题留在本地，只把改写后的请求送出去"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：PAPILLON · privacy-conscious delegation。原问题留在本地，只把改写后的请求送出去" /></figure>
<span lang="en">PAPILLON · privacy-conscious delegation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">47:11</time></div></header>
<div>
<h4 id="p66-title">原问题留在本地，只把改写后的请求送出去</h4>
<p>第 1 步本地改写，尽量保留用途，移除不必要的个人信息。第 2 步远端模型只收到改写稿。第 3 步本地汇合原请求和远端回应，生成个性化答案。图底部绕行的线解释了为什么不必把原文上传。</p>
</div>
</div>
<p>这里优化 1、3 两个本地模块。图右是 <strong>GEPA 实验</strong>所用的初始指令，不是 PAPILLON 原文原封不动的基线。PUPA 任务同时在意回答质量和信息泄露；只传空文本虽然不泄露，也帮不了用户。GEPA v1 使用 111 个训练、111 个验证、221 个测试例。</p>
</div>
</section>

先在本机把用户问题改写成可交出去的版本，外面答完，再由本机结合原问题做最后整合。第一段的朴素指令就是请你保护隐私又让强模型能帮忙；中间那一次的提示就是请求本身，我们不调它。第三段则说，请回答用户的问题，可以参考这里一组可能相关的请求和回应。两端都能改。

<h3 id="privacy-tree" tabindex="-1"><time class="recording">48:37</time>–49:56　分数涨了，究竟改了什么？</h3>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 沿红线，不要按节点编号排序"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：GEPA · prompt lineage。沿红线，不要按节点编号排序" /></figure>
<span lang="en">GEPA · prompt lineage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">48:35</time></div></header>
<div>
<h4 id="p67-title">沿红线，不要按节点编号排序</h4>
<p id="gepa哪一个父候选值得再花一次调用" tabindex="-1">主路径依次为 0（82.26）、2（90.99）、4（94.44）、5（94.67）、11（97.6）。首先更细地识别与概括个人信息；再规定结构、抽象规则和禁带标识；接着要求解释变换；最后形成更严格的逐项核查。</p>
</div>
</div>
<p>节点编号代表版本，括号里是图上的任务分。第一跳加 8.73 分，不能写成泄露率下降 8.73%。灰色分支也有价值却未必进步，例如从 4 分出的 9 得 93.83，低于 94.44。树中分数也不要替换下一张表的测试成绩。</p>
</div>
</section>

框里只放摘要，真提示会长得多。第一个大的变化，是要求先分析提问意图、辨认个人信息，再考虑怎么改写，大约就涨了八个点。此后分路发展：有的要求把内容拆开、禁止某些输出，有的让变换的理由更透明，最后还有更全面的检查规程。能看到后面的版本在继承前面学到的东西。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 六项综合分领先，不等于每列都赢"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：GEPA results · GPT-4.1 mini。六项综合分领先，不等于每列都赢" /></figure>
<span lang="en">GEPA results · GPT-4.1 mini</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">49:31</time></div></header>
<div>
<h4 id="p68-title">六项综合分领先，不等于每列都赢</h4>
<p id="从表-1-挑一个反例免得记反结论" tabindex="-1">横向测试 HotpotQA、IFBench、HoVer、PUPA、AIME-2025、LiveBench-Math。基线综合 53.03；Trace 56.30、无示范 MIPROv2 57.14、完整 MIPROv2 58.67、TextGrad 59.14、GEPA 65.22、合并版 66.36。末行换用 Qwen3-8B 做优化，再在 GPT-4.1 mini 上测试，得 62.03。</p>
</div>
</div>
<p>从 GEPA 到合并版，HotpotQA 从 69.00 降至 65.67，IFBench 从 52.72 升至 55.95，HoVer 从 51.67 到 56.67，PUPA 从 94.47 到 96.46，两个数学列分别持平于 59.33、64.13。合并版比基线高 13.33 分，并非每项都提高 13.33%。</p>
<p><strong>核算尾数：</strong>本页综合分按原表列出。直接平均六个已显示的分数，GEPA 是 65.22，合并版约 66.37，基线约 53.04。后两项和原表各差 0.01；没有更高精度的逐项原值，不能据此改写原表。两种算法得到的合并版与基线之差都约为 13.33 分。</p>
<p><strong>论文版本：</strong>固定的 GEPA v1 表 1 只有前四项，不能拿它的综合分替代课件的六项均分。仅看 PUPA，换底座为 Qwen3-8B，合并反倒从 91.85 降到 86.26。作者讨论了分支是否已足够不同、合并时机和超参数，表格本身不能鉴别原因。</p>
</div>
</section>

顶上一排是不同的基准。除了 OptoPrime 没讲，这张表你们大体已经会读了。我们看到 GEPA，尤其允许按模块合并的版本，整体上经常拿到最高成绩。

<h3 id="recap-context" tabindex="-1"><time class="recording">49:56</time>–50:31　今天还会用哪些做法？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 拿好例子示范，拿坏结果诊断"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：Context optimization summary。拿好例子示范，拿坏结果诊断" /></figure>
<span lang="en">Context optimization summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">49:58</time></div></header>
<div>
<h4 id="p69-title">拿好例子示范，拿坏结果诊断</h4>
<p>少样本路线筛出有用的输出或解释，再搜索放哪几条。反思路线根据运行结果改提示。GEPA 还让不擅长同一批题的版本有机会都留下来，继续试验。</p>
</div>
</div>
</div>
</section>

这两条路今天都还有用。我想特别区分哪些只是过去的小技巧，哪些现在还常用：GEPA 至今仍是常用的上下文优化方法。还有问题？

<h3 id="qa-diversity" tabindex="-1"><time class="recording">50:31</time>–51:26　问答：是不是一直留一百个版本？</h3>

**同学：** 遗传算法常维护一大群，比如上百个个体。这里一般留下多少候选？

**Ryan：** 那类方法要维持群体多样性。这里能拿来抽的东西，在很大程度上受评测任务和前沿条件约束。实际有多少得看这次运行。怎样改算法让可选群体更多样，我觉得值得研究。

> **编者注**　受题目约束不等于“候选数最多等于题数”。同题允许并列，且历史池与有抽样资格的集合不是同一个量。

## 把示范写进权重，该跟谁走一遍？

<h3 id="weights" tabindex="-1"><time class="recording">51:26</time>–52:47　先看一个词元怎样产生训练信号</h3>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 这次改模型本身"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：Weight Optimization。这次改模型本身" /></figure>
<span lang="en">Weight Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">51:36</time></div></header>
<div>
<h4 id="p70-title">这次改模型本身</h4>
<p>导航转到第三段。前面把成功示范作为调用时的输入，接下来把示范、环境奖励或教师分布变成训练信号，让模型参数发生改变。</p>
</div>
</div>
</div>
</section>

如果你们上过大语言模型的课，接下来会更熟悉。先讲最基础、也用得非常多的一种：监督微调。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 先给一条希望它学会的路径"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：Supervised Finetuning。先给一条希望它学会的路径" /></figure>
<span lang="en">Supervised Finetuning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">51:37</time></div></header>
<div>
<h4 id="p71-title">先给一条希望它学会的路径</h4>
<p>监督微调简称 SFT。训练时在给定前缀下指出下一个目标词元。若示范的是智能体，目标可以包括它选择的动作和提交给工具的参数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 词表里那么多项，为什么只剩一项？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：Cross Entropy Loss。词表里那么多项，为什么只剩一项？" /></figure>
<span lang="en">Cross Entropy Loss</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">51:45</time></div></header>
<div>
<h4 id="p72-title">词表里那么多项，为什么只剩一项？</h4>
<p>红框对词表 V 求和。蓝框的目标 y 在正确词元处是 1，其余是 0。绿框取模型给相应词元的对数概率。加上最前面的负号，正确词元的概率越高，损失越小。</p>
</div>
</div>
<p>在一个位置上，L = −Σᵢ yᵢ ln pᵢ = −ln p<sub>目标</sub>。这里对词表求和，和之后对整条序列的多个受训位置聚合是两层计算。</p>
</div>
</section>

> **画面 · 51:45–52:09**　最初只有式子，51:51 红框标出求和，51:59 蓝字解释目标，52:09 再标出模型的对数概率。

还记得第二讲的交叉熵吗？知道确切目标时，把对应位置设成 1，别的置 0，就只关心正确词元的对数概率。取负号，是为了让越小越好。到这里才真的可以做反向传播。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 从模仿一个答案到模仿一段做法"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：Instruction finetuning。从模仿一个答案到模仿一段做法" /></figure>
<span lang="en">Instruction finetuning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">52:23</time></div></header>
<div>
<h4 id="p73-title">从模仿一个答案到模仿一段做法</h4>
<p>上面蓝色例子问氮的沸点，目标为约 −320.4 华氏度；粉色例子要求列步骤，把食堂苹果算至 9。两类训练样例汇入同一模型。虚线下绿色是新任务：Hinton 能否和 Washington 对话？按两人所处时代作答，示意向未见任务泛化。</p>
</div>
</div>
</div>
</section>

给模型大批指令和目标输出，比如“请回答氮的沸点是多少”。让模型预测，在应该答出的那一段上算交叉熵，反向传播。这就是指令微调。

<h3 id="sft-agent" tabindex="-1"><time class="recording">52:47</time>–54:16　教师做了什么，学生就该全学吗？</h3>

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 任务说明仍是输入，教师动作成了示范"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：SFT for Agents。任务说明仍是输入，教师动作成了示范" /></figure>
<span lang="en">SFT for Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">52:48</time></div></header>
<div>
<h4 id="p74-title">任务说明仍是输入，教师动作成了示范</h4>
<p>纵向链路是教师运行、成功轨迹、学生微调。尽量覆盖多类任务和环境，使学生学到怎样执行任务。图上写成功轨迹；口头还提到有些工作相信强教师，不逐题独立查验。</p>
</div>
</div>
</div>
</section>

让教师去执行智能体任务，挑成功轨迹，有时甚至信任到不再查它到底成没成功。然后学生在这些完成记录上做后训练。

> **回翻 · 53:07–53:32**　53:07.5 已回到[指令微调](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p73)，53:08 掠过[交叉熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p72)，53:09 回到指令微调。53:21–53:22 又经[师生流程](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p74)切到[终端记录](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p75)，53:24 退回流程图，53:32 才正式展开终端例子。

回到指令微调的图来想：原来那道问题，现在是我们交给智能体的任务。原来那个短答案，现在扩展成教师为完成任务做过的整串事情。教学目标是让学生在多种环境里学会怎样做。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 文件有 48 字节，够宣布完成了吗？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：OpenThoughts-Agent · task 1087。文件有 48 字节，够宣布完成了吗？" /></figure>
<span lang="en">OpenThoughts-Agent · task 1087</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">53:32</time></div></header>
<div>
<h4 id="p75-title">文件有 48 字节，够宣布完成了吗？</h4>
<p>任务要不区分大小写地找出当前目录下以 .example.com 结尾的文件，排除 beta 子目录，并把标准输出和错误都记到指定文件。记录里先检查字节数，再读内容，看到 alpha 下的 one.example.com 与 two.example.com，最后才由智能体宣布完成。</p>
</div>
</div>
<p><strong>读终端记录：</strong>两行各含相对路径前缀和换行，每行 24 字节，合起来 48。光有字节数，不能证明名字正确；智能体自己的完成声明也不是外部验证。本页是轨迹示意，并非课堂现场运行终端。</p>
</div>
</section>

看它怎么做。教师先说两条输出流都要收集。它发出动作，终端返回结果；它又想，我得验证一下，于是把保存的文件读出来，看到两条记录，才说完成。训练数据要让学生见到这种执行和复查的过程。若有独立检验器，还可以像前面那样拒绝采样。

<h3 id="teacher" tabindex="-1"><time class="recording">54:16</time>–56:15　最强的教师一定最适合小模型吗？</h3>

OpenThoughts-Agent 并不总为教师另做正确性验证。他们有时使用能力很强的教师，希望它能解决抽到的题。再把这些输出拿来做监督微调。看整个数据配方。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 六个选择环环相扣"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：OpenThoughts-Agent · SFT data pipeline。六个选择环环相扣" /></figure>
<span lang="en">OpenThoughts-Agent · SFT data pipeline</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">54:35</time></div></header>
<div>
<h4 id="p76-title">六个选择环环相扣</h4>
<p>从论文和数据仓库找任务，试怎样混合，筛出有效任务，再选教师、生成轨迹、过滤轨迹，最后得到训练配方。前一只漏斗筛题，后一只漏斗筛运行结果；按长度筛选与按答案筛选不是一回事。</p>
</div>
</div>
</div>
</section>

我觉得特别有趣的一点是，不一定总该选最好的模型当老师。一个很强的大模型教一个只有约 3B 参数的学生，两者能力差得太远，学生未必学得来。稍后讲在策略蒸馏时再说这个直觉。接下来由选中的教师跑题，再按长度等条件筛；有验证器时，也可以检查答对没有。John 后面讲智能体数据时还会更深入。

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 数据量增长，哪条曲线在变？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：More demonstrations · accuracy vs. dataset size。数据量增长，哪条曲线在变？" /></figure>
<span lang="en">More demonstrations · accuracy vs. dataset size</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">55:47</time></div></header>
<div>
<h4 id="p77-title">数据量增长，哪条曲线在变？</h4>
<p>三图横轴是训练集规模，约从 316 到 10 万；纵轴都是准确率百分比，刻度不同。依次是 SWE-Bench Verified 的 100 题子集、Terminal-Bench 2.0 和七个基准的平均。虚线水平线是未做这轮微调的底座。</p>
</div>
</div>
<p>红色 OT-Agent Qwen3-32B 在大数据端约为 56%、26%、45%；橙色为 8B，蓝和青为另一数据配方，紫色还区分执行框架。中图红线从 316 到 1,000 先降，约 3,160 至 10,000 几乎持平。总体上行不等于每加一批都涨。</p>
</div>
</section>

如果有强教师和好数据，加大训练集会让表现逐渐改善。监督微调有个很实用的优点：你有大量轨迹时，它确实能把这些数据用起来。

<h3 id="fireact" tabindex="-1"><time class="recording">56:15</time>–57:38　想让学生自己选推理方式，该怎样示范？</h3>

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 先让同一批题有多种解法"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：FireAct · many tasks and methods。先让同一批题有多种解法" /></figure>
<span lang="en">FireAct · many tasks and methods</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">56:16</time></div></header>
<div>
<h4 id="p78-title">先让同一批题有多种解法</h4>
<p>上面把 HotpotQA、StrategyQA、MMLU 等问题与逐步推理、ReAct、Reflexion 等模式组合，让 GPT-4 生成轨迹。过滤错误，统一整理成 ReAct 格式，再微调 Llama 2 等学生。下面在新问题上由学生隐式选择策略。</p>
</div>
</div>
<p>统一外部记录格式不等于强制每道题都调用工具。简单题可以直接推断，复杂题才可能需要边观察边行动，或在失败后反省重试。</p>
</div>
</section>

这篇工作比 ReAct 晚一点。前面学的几种设计模式都可以拿来给教师跑一遍。这里他们会查答案，把错的删除。学生在这些不同的策略上都学过以后，来一道新题，不必由人逐题指定它应该怎样推理。

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 34.4 胜过 31.4，比较对象是谁？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：FireAct · exact match。34.4 胜过 31.4，比较对象是谁？" /></figure>
<span lang="en">FireAct · exact match</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">57:10</time></div></header>
<div>
<h4 id="p79-title">34.4 胜过 31.4，比较对象是谁？</h4>
<p>左表是只给提示的 EM：GPT-4 直接答、逐步推理、ReAct 分别 37.2、45.0、42.0；GPT-3.5 分别 22.4、28.0、31.4。右表比较 ReAct 与 FireAct：Llama-2-13B 从 21.2 到 34.4，GPT-3.5 从 31.4 到 39.2。</p>
</div>
</div>
<p>讲者跨模型比的是微调后的 Llama-2-13B 和只提示的 GPT-3.5，差 3.0 个百分点。同一 Llama 两个展示值相减为 13.2；表内另列 +13.1 / 62%，与展示数略有出入，不能把 62% 当成提高了 62 个百分点。</p>
</div>
</section>

这很有意思。让 GPT-3.5 按 ReAct 工作，大约 31%；拿 GPT-4 的轨迹教 Llama-2-13B，就能到约 34%。要是连 GPT-3.5 也做微调，它还能更高。这个例子主要是让你们看到用教师示范做监督微调的收益。

<h3 id="qa-distill" tabindex="-1"><time class="recording">57:38</time>–58:12　问答：这就叫蒸馏吗？</h3>

**同学：** 你刚才说的算知识蒸馏吗？

**Ryan：** 算。蒸馏的方法有很多。这里拿教师实际生成的序列做 SFT，常叫硬蒸馏。只要拿到教师轨迹就能做。要是还能看到教师内部给出的概率，就有别的选择，稍后要讲的在策略蒸馏就是一种。

## 学生亲自走错，最后一分怎样传回来？

<h3 id="student-rollout" tabindex="-1"><time class="recording">58:12</time>–59:23　换成学生运行，谁来判断完成？</h3>

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 换掉产生轨迹的人"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：Reinforcement Learning。换掉产生轨迹的人" /></figure>
<span lang="en">Reinforcement Learning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">58:16</time></div></header>
<div>
<h4 id="p80-title">换掉产生轨迹的人</h4>
<p>刚才学生在教师已经走过的路径上学。现在让学生自己选下一步，由环境给反馈。两种办法可能用同一道题，但采到的错误和前缀不同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 一条轨迹回到策略的环"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：RL for Agents。一条轨迹回到策略的环" /></figure>
<span lang="en">RL for Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">58:19</time></div></header>
<div>
<h4 id="p81-title">一条轨迹回到策略的环</h4>
<p>智能体执行，得到轨迹；评估器据此给奖励；奖励参与权重更新，下一轮的轨迹随策略改变。除了换环境，还要改变难度。最关键的是能否可靠地判断成功。</p>
</div>
</div>
</div>
</section>

怎么叫可验证？写代码能跑单元测试，这很理想。严格验证办不到，有时也能请另一个模型当裁判。无论如何，要有个能给奖励的办法。

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 同一个 48 字节文件，多了一行绿色判卷"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：OpenThoughts-Agent · RL environment。同一个 48 字节文件，多了一行绿色判卷" /></figure>
<span lang="en">OpenThoughts-Agent · RL environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">58:54</time></div></header>
<div>
<h4 id="p82-title">同一个 48 字节文件，多了一行绿色判卷</h4>
<p>这回由学生产生操作，底部验证器将实际输出与预期文件逐字节比对，一致才给终局奖励 1。一次成功是一条轨迹；同题多试组成一组，多组再放进同一批。</p>
</div>
</div>
<p>最终文件吻合只能验证由它表述的要求。例如任务要求同时捕获标准错误，如果这次没产生任何错误输出，那么即使程序漏掉了这一路，文件也可能恰好相同。</p>
</div>
</section>

回到刚才的任务。现在假定我们知道文件本该是什么样子，拿实际文件来比，精确匹配就奖励学生。对同一道题跑好多次，对很多题都这样做。接下来解释算法上怎样利用它。

<h3 id="ppo" tabindex="-1"><time class="recording">59:23</time>–1:01:53　一个总奖励，为什么还要价值模型？</h3>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 上图估价值，下图找同题对照"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：PPO and GRPO · two feedback paths。上图估价值，下图找同题对照" /></figure>
<span lang="en">PPO and GRPO · two feedback paths</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">59:23</time></div></header>
<div>
<h4 id="p83-title">上图估价值，下图找同题对照</h4>
<p>黄色是要训练的模型，蓝色在这一轮固定。PPO 上路用策略生成回答，再借奖励、参考和价值模型算优势。GRPO 下路让同一问题产生一组回答，用组内成绩作参照，省去价值网络。</p>
</div>
</div>
<p>问题 q、回答 o、奖励 r、优势 A 是不同的量。优势比较“比预期好多少”；得分为正，并不保证优势也为正。</p>
</div>
</section>

强化学习远不只这两种，今天挑 PPO 和 GRPO。挺有意思，影响很大的 GRPO 藏在 DeepSeekMath 这样一篇还做了很多别的事的论文中间。先读 PPO。

从想要训练的策略模型生成一条输出，再看三件事。奖励可以来自学到的打分模型，也可以来自环境。参考模型给出原来那套行为的分布，防止只顾追分跑得太远。价值模型通常可以用相似的架构，但要在每个位置给一个标量，估计从那里再走下去能得到多少回报。

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 把句末得分与逐步估值接起来"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：PPO · generalized advantage estimation。把句末得分与逐步估值接起来" /></figure>
<span lang="en">PPO · generalized advantage estimation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:01:10</time></div></header>
<div>
<h4 id="p84-title">把句末得分与逐步估值接起来</h4>
<p>先把外部的整段奖励与相对参考策略的逐词元 KL 偏离代价组合，形成各步奖励；价值分支另给每个前缀的估值。广义优势估计 GAE 用这些量算优势，给策略更新提供方向。</p>
</div>
</div>
<p><strong>编者拆解：</strong>用 rₜ 表示已计入正则的即时奖励，Vₜ 表示动作前的预计回报。一步残差 δₜ = rₜ + γVₜ₊₁ − Vₜ。GAE 从当前起把残差按 1、γλ、(γλ)²……加权；终止后估值置零。它不是枚举所有下一词元再比较真实结局。</p>
</div>
</section>

> **画面 · 59:54–1:01:25**　两路对照先收成单独的 PPO 图。1:01:10 圈出生成，1:01:14 再圈参考、奖励与价值三个角色；1:01:22 标逐步量，1:01:25 才加上 GAE 的解释。

可以把这叫给一路上各个词元分配责任。相对这个位置通常能有的表现，如果这步更有帮助，就倾向于提高它的概率；不如预期，则反过来。这里用到 John Schulman 等人的广义优势估计。

<h3 id="ppo-cost" tabindex="-1"><time class="recording">1:01:53</time>–1:02:54　成本都花在哪里？</h3>

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 先数需要保留的角色"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：PPO · four model roles。先数需要保留的角色" /></figure>
<span lang="en">PPO · four model roles</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">1:01:57</time></div></header>
<div>
<h4 id="p85-title">先数需要保留的角色</h4>
<p>四个红框是策略、参考、奖励、价值。若奖励直接由环境给出，未必真要装入第四份模型。这里按图数角色，不是对所有工程实现规定显存倍数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 再数谁要做梯度更新"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：Two trainable models。再数谁要做梯度更新" /></figure>
<span lang="en">Two trainable models</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">1:02:20</time></div></header>
<div>
<h4 id="p86-title">再数谁要做梯度更新</h4>
<p>红框缩到两个黄色模块：策略和价值。策略在变，价值模型对未来回报的预测也要跟着更新。除权重外，两者的梯度和优化器状态都会消耗资源。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 还有随序列增长的开销"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 87：Per-token work。还有随序列增长的开销" /></figure>
<span lang="en">Per-token work</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">1:02:38</time></div></header>
<div>
<h4 id="p87-title">还有随序列增长的开销</h4>
<p>红框串起参考偏离、价值序列、GAE 和优势。生成的轨迹越长，要保留和处理的逐位置量越多。用可验证奖励替代奖励模型，并没有把价值分支消掉。</p>
</div>
</div>
</div>
</section>

> **快翻 · 1:02:49.5–1:02:54**　先探到[GRPO](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p88)，1:02:50.8 又回[两份训练状态](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p86)，1:02:51.2 回到[逐位置开销](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p87)，1:02:53.5 已再次切到 GRPO。

这就不便宜了。按图有四套模型要考虑；奖励即便直接拿环境的，另外三种角色还在。每步还要更新两个模型，保存相应的优化器状态，既花内存又花时间。要算 GAE，沿途各处都要前向计算价值。GRPO 想省掉的正是其中一部分。

<h3 id="grpo" tabindex="-1"><time class="recording">1:02:54</time>–1:03:47　同题跑多次，可以替掉哪个模型？</h3>

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 比较对象从估值换成同题其它回答"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 88：GRPO · generate a group。比较对象从估值换成同题其它回答" /></figure>
<span lang="en">GRPO · generate a group</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">1:02:54</time></div></header>
<div>
<h4 id="p88-title">比较对象从估值换成同题其它回答</h4>
<p>对同一道题 q 从采样策略生成 G 条输出，各自获得一个结果奖励。把同组成绩放在一起，得到 G 个相对优势。参考模型仍逐位置约束偏离；它没有被组均分替代。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:02:59–1:03:19**　红框先圈一组回答，随后标出逐词元 KL、每条回答的奖励和组优势。

现在策略不是解一遍，反复解同一道题，形成一个组。每份回答都能打分，有了好几个分数，就能在组内比较。先看计算上有什么变化。

<section class="lecture-slide rag-ppt" id="p89" aria-labelledby="p89-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p89-original" title="英文课件第 89 页 · 不再单独预测每个前缀的价值"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p89.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 89：Three model roles。不再单独预测每个前缀的价值" /></figure>
<span lang="en">Three model roles</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=89" title="查看英文课件第 89 页（PDF，新标签页）">PPT 89</a><time class="recording">1:03:24</time></div></header>
<div>
<h4 id="p89-title">不再单独预测每个前缀的价值</h4>
<p>只剩策略、参考、奖励三种模型角色。若由单元测试或环境算分，最后一种也未必需要神经网络。但每题生成多条回答本身要付费。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p90" aria-labelledby="p90-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p90-original" title="英文课件第 90 页 · 这一轮只训练策略"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p90.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 90：One trainable model。这一轮只训练策略" /></figure>
<span lang="en">One trainable model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=90" title="查看英文课件第 90 页（PDF，新标签页）">PPT 90</a><time class="recording">1:03:37</time></div></header>
<div>
<h4 id="p90-title">这一轮只训练策略</h4>
<p>红框只围着策略模型。省下了单独训练价值网络的梯度和优化器状态，并不表示所有模型都不用前向计算。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p91" aria-labelledby="p91-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p91-original" title="英文课件第 91 页 · “只有 KL 按词元算”该怎样听？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p91.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 91：Token-level KL, sequence-level advantage。“只有 KL 按词元算”该怎样听？" /></figure>
<span lang="en">Token-level KL, sequence-level advantage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=91" title="查看英文课件第 91 页（PDF，新标签页）">PPT 91</a><time class="recording">1:03:42</time></div></header>
<div>
<h4 id="p91-title">“只有 KL 按词元算”该怎样听？</h4>
<p>讲者在比较<strong>生成反馈</strong>的两条路：结果监督下每条回答只领一个分和一个组内优势；KL 偏离仍按词元处理。第 93 页目标中的策略概率比、裁剪和平均也逐位置计算。不能据这句简写推断整个更新只算一次。</p>
</div>
</div>
</div>
</section>

三个角色，奖励还可以不是模型。只需训练一个，省去了逐位置的价值估计。那没有价值模型，优势到底怎么算出来？

<h3 id="zscore" tabindex="-1"><time class="recording">1:03:47</time>–1:04:57　通过七项测试，比平均水平好多少？</h3>

<section class="lecture-slide rag-ppt" id="p92" aria-labelledby="p92-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p92-original" title="英文课件第 92 页 · 先减同题均值，再除同题标准差"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p92.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 92：Advantage calculation · z-score。先减同题均值，再除同题标准差" /></figure>
<span lang="en">Advantage calculation · z-score</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=92" title="查看英文课件第 92 页（PDF，新标签页）">PPT 92</a><time class="recording">1:03:48</time></div></header>
<div>
<h4 id="p92-title">先减同题均值，再除同题标准差</h4>
<p id="deepseekmath先确认比较对象真的是同题" tabindex="-1">第 i 条轨迹得 Rᵢ，组内均值为 μ，标准差为 σ。结果监督时对它的每个受训位置 t，优势都是 Aᵢ,ₜ = (Rᵢ − μ) / σ。不同题各有各的基线。若全组同分，σ 为零，原式无定义，也没有相对胜负。</p>
</div>
</div>
<p><strong>别补不存在的数。</strong>口头给了 70%、60% 和约 40% 的组均值，没有逐条报全组结果。能算出 70% 比 40% 高 30 个百分点，不能仅凭这些就算出标准差或完整 z 分数。</p>
</div>
</section>

比如一道编程题试了十来次，有十个单元测试。有三次过七个，另三次过六个，假设平均只过四个。那过七个显然高于同题其它尝试的平均水平。再除以标准差，就知道高出了几个标准差。有了这个相对优势，就可以把信号用到策略更新里。

> **指定阅读补充**　这是 DeepSeekMath 的结果监督版。v3 §4.1.3 另有过程监督：在推理步骤末打分，某个词元的优势汇总从它开始后面各步的标准化信号。§4.2 的训练约有 14.4 万道数学题，每题采 64 个输出；表 5 中 7B 的 CoT 条件，MATH 从 Instruct 的 46.8% 到 RL 的 51.7%。这是训练阶段前后对照，不是只把 PPO 换成 GRPO 的消融。

<h3 id="ratio" tabindex="-1"><time class="recording">1:04:57</time>–1:06:53　大公式里，旧策略和参考模型是同一个吗？</h3>

下面这个式子看起来挺吓人，一块一块读就简单了。先抽一个问题，再对这个问题抽一组回答。对组取平均，每条回答里面也对词元取平均。

<section class="lecture-slide rag-ppt" id="p93" aria-labelledby="p93-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p93-original" title="英文课件第 93 页 · 一个比值、一个较小值、一项偏离代价"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p93.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 93：GRPO objective · ratio, clipping and KL。一个比值、一个较小值、一项偏离代价" /></figure>
<span lang="en">GRPO objective · ratio, clipping and KL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=93" title="查看英文课件第 93 页（PDF，新标签页）">PPT 93</a><time class="recording">1:05:01</time></div></header>
<div>
<h4 id="p93-title">一个比值、一个较小值、一项偏离代价</h4>
<p>红框是抽题和用旧策略采样；蓝框对 G 条回答平均；绿框分别除以每条回答自己的长度。紫框用同一前缀、同一已采出词元，比较当前策略与采样旧策略的条件概率。橙框乘组内优势；灰框做裁剪；最右另减对参考策略的偏离惩罚。</p>
</div>
</div>
<p>把单个位置的比值记成 ρ = p<sub>当前</sub> / p<sub>旧</sub>。把它限制到 [1−ε, 1+ε] 得到 c。先取 min(ρA, cA)，再减 β × KL。最大化这个目标时，正优势限制继续抬高概率的收益，负优势限制继续压低概率的收益。</p>
<p><strong>编者校注：</strong>口头把它简称“裁剪奖励”，式子里裁剪的是概率比，不是单元测试得分。旧策略负责说明数据怎么采来的，参考策略负责限制长期漂移，作用不同。图中最右一项应读作减去惩罚，见 DeepSeekMath v3 式 (3)。</p>
</div>
</section>

> **按颜色跟读**　1:05:01 先给出整式；1:05:10 标采样，1:05:24、1:05:26 依次标两层平均。1:05:34 框住概率比，1:06:04 标优势，1:06:12 标裁剪，1:06:38 才补参考模型约束。

如果比值恰好是 1，表示优化前后模型觉得同一个词元一样可能。大于 1 就是更可能，小于 1 则相反。乘上刚才算的优势，这个回答和同题其它回答相比越好，更新的推动就不同。

还得保稳定。假设模型已经知道某条路很好，这次又恰好做得特别好，不能任它沿这条路越推越远。于是做裁剪，另外还有 KL，别跑出参考模型太远。第一次看可能还没吃透，我希望你们先把这个直觉带走。有人要问吗？

<h3 id="r1" tabindex="-1"><time class="recording">1:06:53</time>–1:07:51　既然可以直接强化学习，为何还要微调？</h3>

<section class="lecture-slide rag-ppt" id="p94" aria-labelledby="p94-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p94-original" title="英文课件第 94 页 · 从左到右是数据流，不是一套参数一路接着训"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p94.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 94：DeepSeek-R1 · repeated SFT and RL。从左到右是数据流，不是一套参数一路接着训" /></figure>
<span lang="en">DeepSeek-R1 · repeated SFT and RL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=94" title="查看英文课件第 94 页（PDF，新标签页）">PPT 94</a><time class="recording">1:07:03</time></div></header>
<div>
<h4 id="p94-title">从左到右是数据流，不是一套参数一路接着训</h4>
<p>左列从 V3 Base 做强化学习得到 R1-Zero；采样推理结果，经筛选、整理成为冷启动材料。中列另从底座起步，先用长推理监督微调，再以正确性、语言一致性等信号强化。</p>
</div>
</div>
<p>右列把推理和非推理数据放到一起，再从底座做监督微调与通用强化，后者兼顾规则和偏好奖励，得到 R1。反复出现的 Base 方框提醒你：上一阶段可以贡献样本，不一定贡献下一阶段全部权重。</p>
</div>
</section>

这个例子说明不先示范推理，也可能从一个预训练底座靠强化学习得到推理能力。这里说“从零”并不是随机初始化。实际做系统时，人们经常先监督微调，再强化，取得新示范，接着再来一轮。

<section class="lecture-slide rag-ppt" id="p95" aria-labelledby="p95-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p95-original" title="英文课件第 95 页 · 先问 PPO 的 λ 设成了多少"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p95.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 95：GRPO vs. PPO · MATH。先问 PPO 的 λ 设成了多少" /></figure>
<span lang="en">GRPO vs. PPO · MATH</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=95" title="查看英文课件第 95 页（PDF，新标签页）">PPT 95</a><time class="recording">1:07:36</time></div></header>
<div>
<h4 id="p95-title">先问 PPO 的 λ 设成了多少</h4>
<p>横轴训练步数，纵轴 MATH 准确率。尾端绿色 GRPO 约 0.555；浅蓝 PPO（λ=1.0）约 0.535；深色 PPO（λ=0.95）约 0.50。绿色末点更高，但浅蓝有些步数很接近它。</p>
</div>
</div>
<p><strong>回到原论文：</strong>页标题提 R1，图来自 R1 论文 v2 附录 A.3 图 4，具体比较用的是 DeepSeek-Coder-V2-Lite，16B 混合专家、激活 2.4B，并非把两个最终 R1 成品摆在一起。论文特别强调 PPO 对 GAE 的 λ 敏感。</p>
</div>
</section>

在这里的数学任务上，GRPO 的表现更好，又能省一些训练负担。这很好。好，后面有个问题。

<h3 id="qa-sft-rl" tabindex="-1"><time class="recording">1:07:51</time>–1:09:08　问答：哪一段用 SFT，哪一段用 RL？</h3>

**同学：** 两个阶段分别该把力气花在哪儿？

**Ryan：** 常见做法是先用 SFT 起步，让一个原先不太会推理的底座至少有机会解出一些题。做得到这一点以后，强化学习更关心怎样提供多样而复杂的环境，让它在里面试。要是已经在训练最前沿的模型，找不到更好的老师让它照抄，这也是得靠强化学习往前走的理由。

还有一点，强化学习是让它照自己的策略行动。它在自己会抵达的地方作选择，而不是每次只看教师最理想的动作。从这个角度，小模型有时反而比较好学。两种方法其实都能承担不少工作，远不止这一种分法；这个问题值得更深入地谈。

<h3 id="qa-worse" tabindex="-1"><time class="recording">1:09:08</time>–1:09:38　问答：做完 RL，反而不如 SFT，还要做吗？</h3>

**同学（重述）：** 如果训练完才发现强化学习版本比监督微调更差，还会用强化学习吗？

**Ryan：** 得看具体场景，不过大概不会。要是 SFT 好，就用 SFT。只是有时候确实没有教师，监督微调这条路选不了。

## 不跟大师走，能不能让大师点评我走的棋？

<h3 id="chess" tabindex="-1"><time class="recording">1:09:38</time>–1:10:51　哪些局面才是学生明天会遇到的？</h3>

<section class="lecture-slide rag-ppt" id="p96" aria-labelledby="p96-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p96-original" title="英文课件第 96 页 · 让学生走，教师评"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p96.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 96：On-Policy Distillation。让学生走，教师评" /></figure>
<span lang="en">On-Policy Distillation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=96" title="查看英文课件第 96 页（PDF，新标签页）">PPT 96</a><time class="recording">1:09:43</time></div></header>
<div>
<h4 id="p96-title">让学生走，教师评</h4>
<p>“在策略”说的是轨迹由正在学习的学生产生；“蒸馏”说的是教师仍然提供学习信号。它不是拿教师预先走好的整条路线要求学生背下来。</p>
</div>
</div>
</div>
</section>

时间有点赶，权重这部分的最后一个方法我会说快些。但我特别喜欢它的动机。借 Thinking Machines 那篇文章里的棋局说一下。

<section class="lecture-slide rag-ppt" id="p97" aria-labelledby="p97-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p97-original" title="英文课件第 97 页 · 看高手录像，还是复盘自己的失误？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p97.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 97：Coaching your own game。看高手录像，还是复盘自己的失误？" /></figure>
<span lang="en">Coaching your own game</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=97" title="查看英文课件第 97 页（PDF，新标签页）">PPT 97</a><time class="recording">1:09:48</time></div></header>
<div>
<h4 id="p97-title">看高手录像，还是复盘自己的失误？</h4>
<p>棋盘用箭头指出本局的一着，旁边给出评语与变化。示意的是在这个人确实下到的局面上给建议，而不是仅展示另一盘高水平对局。</p>
</div>
</div>
</div>
</section>

你可以在网上看 Magnus Carlsen 和 Hikaru 这样的大师下棋、讲棋。但光这样看，你未必就会下得好。那些顶尖棋手会把局面带到你一辈子也碰不上的地方。当然在座可能有人和他们一样厉害，我自己可不行。另一种学法是自己下，教练告诉你刚走的这着好不好。这样至少是在自己的尝试里学习。

<h3 id="prefixes" tabindex="-1"><time class="recording">1:10:51</time>–1:12:55　教师说“最后错了”和指出“这一步不对”，差在哪儿？</h3>

<section class="lecture-slide rag-ppt" id="p98" aria-labelledby="p98-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p98-original" title="英文课件第 98 页 · 同一道 5 + (2 × 3)，三种反馈"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p98.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 98：SFT vs. RL vs. on-policy distillation。同一道 5 + (2 × 3)，三种反馈" /></figure>
<span lang="en">SFT vs. RL vs. on-policy distillation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=98" title="查看英文课件第 98 页（PDF，新标签页）">PPT 98</a><time class="recording">1:10:51</time></div></header>
<div>
<h4 id="p98-title">同一道 5 + (2 × 3)，三种反馈</h4>
<p>上排教师先乘后加，结果为 11；下面标学生在教师前缀下给各词元的概率。中排学生先算 5 + 2，再乘 3 得 21，整段只得 0。下排仍是学生的错误路径，改看教师对这些位置的概率。</p>
</div>
</div>
<p>学生已经写出“5 +”时，直接续“2”会丢掉分组，教师给这一步约 5%。教师仍可能对后面局部合理的词给高概率。颜色标的是条件概率差异，不是给整行盖“全错”。</p>
</div>
</section>

> **画面 · 1:10:51–1:11:34**　先只留算式。1:11:00 出现教师路线，1:11:12 补上整体红底的错答。镜头切回讲台后，再到 1:11:34 才能看到三行完整比较。

监督微调让学生预测教师解法里的每个词。可学生也许连运算顺序都没弄懂，自己走时根本不在那条路上。只奖最终结果，它知道自己错了，却很难从一个 0 里看出哪里开始出错。

要是能读教师的对数概率，就把学生写出的东西原样拿去，逐个位置问：到了这里，老师有多愿意继续写我选的这个词？刚才丢掉括号的地方，就能得到很强的负面信号。课堂把这种访问称为白盒；要点是能给学生实际走过的前缀和词元打分，只有教师最终字符串还不够。

<section class="lecture-slide rag-ppt" id="p99" aria-labelledby="p99-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p99-original" title="英文课件第 99 页 · 两列各自回答一个问题"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p99.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 99：Sampling and reward signal。两列各自回答一个问题" /></figure>
<span lang="en">Sampling and reward signal</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=99" title="查看英文课件第 99 页（PDF，新标签页）">PPT 99</a><time class="recording">1:12:12</time></div></header>
<div>
<h4 id="p99-title">两列各自回答一个问题</h4>
<p>采样列：这里的 SFT 轨迹来自教师，离策略；RL 与在策略蒸馏来自学生。信号列：SFT 和在策略蒸馏逐词元有信号；本例的结果监督 RL 只有终局奖励。这不排除另设步骤奖励。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p100" aria-labelledby="p100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p100-original" title="英文课件第 100 页 · 相减的方向别颠倒"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p100.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 100：Reverse KL · student minus teacher。相减的方向别颠倒" /></figure>
<span lang="en">Reverse KL · student minus teacher</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=100" title="查看英文课件第 100 页（PDF，新标签页）">PPT 100</a><time class="recording">1:12:43</time></div></header>
<div>
<h4 id="p100-title">相减的方向别颠倒</h4>
<p>先从学生策略采样。保持同一个前缀和所选词元，拿学生对数概率减教师对数概率，再按学生分布取期望。这是从学生到教师的反向 KL 方向。</p>
</div>
</div>
<p>一项写成 ln p<sub>学生</sub> − ln p<sub>教师</sub>。单次样本可以为负；同一前缀下按学生分布取期望才是非负 KL。整段的对数概率比可以沿序列相加。把损失改写成奖励时还要反号。</p>
</div>
</section>

> **画面 · 1:12:47–1:12:51**　红框强调抽样来自学生，蓝框强调同一位置相减的顺序。

所以这里能同时得到两样东西：学生按自己的策略采样，反馈又很密。看公式，就是对从当前策略抽出的回答，逐步比较学生和教师的对数概率。

<h3 id="ice" tabindex="-1"><time class="recording">1:12:55</time>–1:13:46　算出来是二十，为什么还要罚它？</h3>

<section class="lecture-slide rag-ppt" id="p101" aria-labelledby="p101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p101-original" title="英文课件第 101 页 · 算“放进去多少”还是“还剩几块整冰”？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p101.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 101：Ice cubes in a frying pan。算“放进去多少”还是“还剩几块整冰”？" /></figure>
<span lang="en">Ice cubes in a frying pan</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=101" title="查看英文课件第 101 页（PDF，新标签页）">PPT 101</a><time class="recording">1:12:56</time></div></header>
<div>
<h4 id="p101-title">算“放进去多少”还是“还剩几块整冰”？</h4>
<p>图上第 1、2 分钟开始分别放 4、5 块，第 3 分钟再加，第 4 分钟不加。四分钟平均 5 块，所以第三次加 11，前三次共放 20 块。题目却问煎蛋热锅里第三分钟末还剩几块<strong>整冰</strong>。</p>
</div>
</div>
<p>学生写 C、20，并自行假定冰没融化；红色突出这类续写。末尾自称“正确答案”仍在学生输出里。教师意图是 B、0。题目要最现实的选择，没给热量和冰块大小，0 是此情境下的预期判断，不是单由算术推出的定理。</p>
</div>
</section>

> **原例补充**　Thinking Machines 的解说特别指出：在已经接受错误假设的前缀下，写出 20 反而顺理成章，最后这个错答案本身未必受重罚。更有用的信号出现在选择假设的那些词上。

这个题要测现实常识，塞进来的那串算术反而是干扰。学生忙着加，得到 20。可是锅在加热，冰会化。你看教师给的逐词元反馈，尤其不赞成“煎的时候冰既没融化也没拿走”这样的假设。

> **编者注**　讲者随口举了加倍和一小时的说法，题面实际按分钟计。上面按可见题面复算，保留两者的差别。

<h3 id="qwen" tabindex="-1"><time class="recording">1:13:46</time>–1:15:17　这套办法在什么训练流程里用过？</h3>

<section class="lecture-slide rag-ppt" id="p102" aria-labelledby="p102-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p102-original" title="英文课件第 102 页 · 先得到大教师，再教小模型"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p102.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 102：Qwen3 · strong-to-weak distillation。先得到大教师，再教小模型" /></figure>
<span lang="en">Qwen3 · strong-to-weak distillation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=102" title="查看英文课件第 102 页（PDF，新标签页）">PPT 102</a><time class="recording">1:13:50</time></div></header>
<div>
<h4 id="p102-title">先得到大教师，再教小模型</h4>
<p>上路旗舰从底座依次做长推理冷启动、推理强化、思考模式融合、通用强化，得到 Qwen3-235B-A22B 和 32B。A22B 表示激活约 220 亿参数。下路轻量底座接受强到弱蒸馏，列出 30B-A3B、14B、8B、4B、1.7B、0.6B。</p>
</div>
</div>
<p>课堂用它解释在策略蒸馏的用途。图中下路总称“强到弱蒸馏”，没有把轻量训练的每个子阶段单列出来，不应推成只做了一个损失。</p>
</div>
</section>

大模型走了好几轮监督和强化，能力起来了。接着就可以用它们教规模更小的一批底座。那些小模型其实也可以自己再跑一遍强化路线，两种做法代价如何？

<section class="lecture-slide rag-ppt" id="p103" aria-labelledby="p103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p103-original" title="英文课件第 103 页 · 比较的是从同一起点往后加的阶段"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p103.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 103：Qwen3 · AIME ’24, GPQA-Diamond and GPU hours。比较的是从同一起点往后加的阶段" /></figure>
<span lang="en">Qwen3 · AIME ’24, GPQA-Diamond and GPU hours</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=103" title="查看英文课件第 103 页（PDF，新标签页）">PPT 103</a><time class="recording">1:14:28</time></div></header>
<div>
<h4 id="p103-title">比较的是从同一起点往后加的阶段</h4>
<p>离策略蒸馏一行，AIME ’24 为 55.0%，GPQA-Diamond 为 55.6%，GPU 小时未报。加 RL 后为 67.6%、61.3%，列 17,920 GPU 小时。改加在策略蒸馏为 74.4%、63.3%，列 1,800 GPU 小时。</p>
</div>
</div>
<p>后两行 AIME 差 6.8 个百分点，GPQA 差 2.0 个点，所列 GPU 小时比约 9.96。未报告不是零，不能把阶段比值说成包含教师预训练的端到端省钱倍数。</p>
</div>
</section>

口头取整说，AIME 从约 55 到 67，再看蒸馏那条路到约 74，而且用的 GPU 小时还少。这就是一个很强的动机。

<section class="lecture-slide rag-ppt" id="p104" aria-labelledby="p104-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p104-original" title="英文课件第 104 页 · 拿一张表同时查轨迹、信号、目标"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p104.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 104：Weight optimization summary。拿一张表同时查轨迹、信号、目标" /></figure>
<span lang="en">Weight optimization summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=104" title="查看英文课件第 104 页（PDF，新标签页）">PPT 104</a><time class="recording">1:15:00</time></div></header>
<div>
<h4 id="p104-title">拿一张表同时查轨迹、信号、目标</h4>
<p>SFT 用收集的示范、目标词元和动作，最大化示范似然。RL 用学生轨迹和任务回报，最大化期望奖励。在策略蒸馏也用学生轨迹，但信号来自教师在这些前缀下的分布，目标是缩小分布差异。</p>
</div>
</div>
</div>
</section>

这张留给大家当速查表，前三项我们都分别讲过了。抱歉刚才有些快。在策略蒸馏还有问题吗？

<h3 id="qa-limit" tabindex="-1"><time class="recording">1:15:17</time>–1:15:43　问答：算力给足，SFT 和在策略蒸馏会得到同一个模型吗？</h3>

> **投影局部**　1:15:14 切到章节导航样式，1:15:23 又看得见[速查表](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p104)最后一行，1:15:43 再切导航。讲台镜头没拍到那两次导航的完整标题。

**同学：** GPU 小时足够多，两种方法最后会收敛到一样吗？

**Ryan：** 我不知道这里的理论结果。凭直觉，要是给非常多算力，在极限下我会猜是。还有问题吗？

> **编者注**　这是直觉，不是结论。两种训练访问的前缀、可见的教师信息和目标函数都可能不同；只把运行时间拉长并不能保证这些条件相同。

## 如果连程序本身也交给智能体改呢？

<h3 id="self" tabindex="-1"><time class="recording">1:15:43</time>–1:17:16　谁来决定下一个值得试的改动？</h3>

<section class="lecture-slide rag-ppt" id="p105" aria-labelledby="p105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p105-original" title="英文课件第 105 页 · 从被优化者到做优化的人"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p105.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 105：Optimization with Agents。从被优化者到做优化的人" /></figure>
<span lang="en">Optimization with Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=105" title="查看英文课件第 105 页（PDF，新标签页）">PPT 105</a><time class="recording">1:15:44</time></div></header>
<div>
<h4 id="p105-title">从被优化者到做优化的人</h4>
<p>第四段把角色对调。以前给定程序，由优化器挑提示或改权重；现在让智能体提出程序改动，执行试验，观察成绩，决定保留哪些改动。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p106" aria-labelledby="p106-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p106-original" title="英文课件第 106 页 · “自己改自己”改的是哪一层？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p106.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 106：Self Improvement。“自己改自己”改的是哪一层？" /></figure>
<span lang="en">Self Improvement</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=106" title="查看英文课件第 106 页（PDF，新标签页）">PPT 106</a><time class="recording">1:15:48</time></div></header>
<div>
<h4 id="p106-title">“自己改自己”改的是哪一层？</h4>
<p>这里指智能体运行所依赖的代码框架，也叫 harness。文件怎样查看、历史怎样压缩、补丁怎样选择，都能写成可编辑的程序，并不要求直接修改底座权重。</p>
</div>
</div>
</div>
</section>

这部分可以讲得很快。先说 Darwin Gödel Machine。把以前试过的东西都存成档案，里面是代码仓库一个个完整版本。挑中一个父本，就让这个版本跑自己的代码，设法改造自己。

<section class="lecture-slide rag-ppt" id="p107" aria-labelledby="p107-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p107-original" title="英文课件第 107 页 · 分高、有潜力、还没被试遍"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p107.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 107：Darwin Gödel Machine · archive。分高、有潜力、还没被试遍" /></figure>
<span lang="en">Darwin Gödel Machine · archive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=107" title="查看英文课件第 107 页（PDF，新标签页）">PPT 107</a><time class="recording">1:15:51</time></div></header>
<div>
<h4 id="p107-title">分高、有潜力、还没被试遍</h4>
<p>左边档案抽一个父版本，先自我修改，再到基准上评，最后把新子版本记回档案。右边分开两件事：修改智能体代码和用它解决真实编程题。口头概括为分数高更易入选，已有子代多则降低优先级。</p>
</div>
</div>
<p>保留探索的原因是，当前第二名可能拥有第一名没有的工具设计。简图给的是选择偏好，不宜把“与子代数反向”硬套成除以零子代数的公式。</p>
</div>
</section>

挑父本时照顾高分，也别老挑已经分出了很多孩子的版本，希望多探索。改完之后测，把子代也放进来，于是得到一棵分支丰富的历史树。

<section class="lecture-slide rag-ppt" id="p108" aria-labelledby="p108-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p108-original" title="英文课件第 108 页 · 一条好分支也可能先变差"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p108.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 108：DGM archive tree and progress。一条好分支也可能先变差" /></figure>
<span lang="en">DGM archive tree and progress</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=108" title="查看英文课件第 108 页（PDF，新标签页）">PPT 108</a><time class="recording">1:16:22</time></div></header>
<div>
<h4 id="p108-title">一条好分支也可能先变差</h4>
<p>左图颜色表示 SWE-bench 分数，外圈区分 10、60、200 题的不同评估规模，星号指最终最佳。右图横轴迭代，纵轴分数：浅色是档案平均，蓝色是截至当时最好，黑线是通向最终优胜者的谱系。</p>
</div>
</div>
<p>沿黑线可以先掉到约 0.17 再升到 0.50；蓝线只保留历史最好，所以不会随一条失败分支跌回去。标注包含空补丁检查、按行查看文件、上下文自动摘要、生成多份补丁再排序，以及利用已有修改历史。</p>
</div>
</section>

比如上下文用完怎么办？它自己找到了压缩历史、写摘要的办法。还有更细地查看文件，生成补丁时考虑前史。这些都是它给自己的代码做的修改。

<section class="lecture-slide rag-ppt" id="p109" aria-labelledby="p109-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p109-original" title="英文课件第 109 页 · 分别拿掉两件事，结果怎样？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p109.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 109：Self-improvement and open-ended exploration。分别拿掉两件事，结果怎样？" /></figure>
<span lang="en">Self-improvement and open-ended exploration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=109" title="查看英文课件第 109 页（PDF，新标签页）">PPT 109</a><time class="recording">1:16:46</time></div></header>
<div>
<h4 id="p109-title">分别拿掉两件事，结果怎样？</h4>
<p>两图都画迭代次数与历史最佳分。左边 SWE-bench，完整方法末端约 0.50，不让父本自改约 0.39，不做开放探索约 0.23；右边 Polyglot 分别约 0.38、0.28、0.18。虚线是各图外部参照。</p>
</div>
</div>
<p>用固定的外部修改者替代父本自己改，与总沿最新版本前进、不回旧分支，是两种不同的消融。图上完整方法更好，不是证明任意自改机制都安全有效。</p>
</div>
</section>

所谓自我改进，是被挑中的父本自己动手，而不是永远让同一个上层智能体替所有孩子改。所谓开放探索，是允许回到历史中的某个版本，而不是只能在最新、眼下最强的那个上面加东西。这项实验里，两者都很要紧。

<h3 id="meta" tabindex="-1"><time class="recording">1:17:16</time>–1:17:36　另一种办法：把历史摆给专门的优化者</h3>

<section class="lecture-slide rag-ppt" id="p110" aria-labelledby="p110-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p110-original" title="英文课件第 110 页 · 谁能读到失败实验？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p110.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 110：Meta-Harness · a filesystem of experience。谁能读到失败实验？" /></figure>
<span lang="en">Meta-Harness · a filesystem of experience</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=110" title="查看英文课件第 110 页（PDF，新标签页）">PPT 110</a><time class="recording">1:17:21</time></div></header>
<div>
<h4 id="p110-title">谁能读到失败实验？</h4>
<p>文件系统保存先前经验。第一步由上层智能体提议框架代码；第二步把框架配上语言模型，跑任务、评估；第三步把提案代码、推理轨迹和每题得分等日志写回文件系统。下轮能查到的不只冠军。</p>
</div>
</div>
</div>
</section>

Meta-Harness 也很相似。让一个智能体看过去都试过什么，继续写执行框架的代码。它可以根据这些经验，专门把框架往目标领域调。

<section class="lecture-slide rag-ppt" id="p111" aria-labelledby="p111-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p111-original" title="英文课件第 111 页 · 不要把左边的最高分当成右边通过率"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p111.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 111：Meta-Harness · two evaluations。不要把左边的最高分当成右边通过率" /></figure>
<span lang="en">Meta-Harness · two evaluations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=111" title="查看英文课件第 111 页（PDF，新标签页）">PPT 111</a><time class="recording">1:17:30</time></div></header>
<div>
<h4 id="p111-title">不要把左边的最高分当成右边通过率</h4>
<p>左图横轴是试过多少套框架，纵轴是迄今最佳表现。红线约 8 次到 55%，后到约 57%；TTT-Discover 与 OpenEvolve 末端约 46%、43%。右图另测 TerminalBench-2，通过率的纵轴从 20% 起。</p>
</div>
</div>
<p>右图优化版 37.6%，人工框架 Goose 35.5%、Terminus-KIRA 33.7%、Mini-SWE-Agent 29.8%、Terminus-2 28.3%、Claude Code 27.5%。领先第二名 2.1 个百分点；柱子从 20 起画，不能按柱高比算提升倍数。</p>
</div>
</section>

在这里给出的那些演化策略中它表现好，这个 Terminal-Bench 对照里也排第一。我要传达的就是，智能体本身也可以参与这类优化。

<h3 id="research" tabindex="-1"><time class="recording">1:17:36</time>–1:18:49　一个自动研究循环，怎样区分试过和保留？</h3>

<section class="lecture-slide rag-ppt" id="p112" aria-labelledby="p112-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p112-original" title="英文课件第 112 页 · 把可改范围放宽"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p112.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 112：Auto Research · optimize anything。把可改范围放宽" /></figure>
<span lang="en">Auto Research · optimize anything</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=112" title="查看英文课件第 112 页（PDF，新标签页）">PPT 112</a><time class="recording">1:17:42</time></div></header>
<div>
<h4 id="p112-title">把可改范围放宽</h4>
<p>不只可以改执行框架。只要能以软件提出变化、运行实验、比较指标并记录结果，这个循环还能用来试训练配置等别的对象。标题的“任何东西”受这些前提限制。</p>
</div>
</div>
</div>
</section>

这个想法可能很多人都有，Andrej Karpathy 把它带得很流行。给智能体一个仓库，让它读上下文、想主意、做修改、保存版本，执行实验。指标好了就保留，否则回到原来的版本，记日志，再来。

<section class="lecture-slide rag-ppt" id="p113" aria-labelledby="p113-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p113-original" title="英文课件第 113 页 · 两条分支都写实验记录"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p113.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 113：Auto-research loop。两条分支都写实验记录" /></figure>
<span lang="en">Auto-research loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=113" title="查看英文课件第 113 页（PDF，新标签页）">PPT 113</a><time class="recording">1:17:49</time></div></header>
<div>
<h4 id="p113-title">两条分支都写实验记录</h4>
<p>读上下文，提案，运行训练，问指标是否改善。绿色保留修改，红色撤回试验改动；两边都汇到结果日志，供下一轮阅读。撤回代码不等于抹掉失败这个信息。</p>
</div>
</div>
</div>
</section>

> **回翻 · 1:17:52–1:18:11**　先闪过[实验指令](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p114)，1:17:54 回[循环图](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p113)。讲者沿保留、撤回两路说明之后，才再次切回指令。

<section class="lecture-slide rag-ppt" id="p114" aria-labelledby="p114-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p114-original" title="英文课件第 114 页 · 哪些状态需要分开管？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p114.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 114：The experiment loop。哪些状态需要分开管？" /></figure>
<span lang="en">The experiment loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=114" title="查看英文课件第 114 页（PDF，新标签页）">PPT 114</a><time class="recording">1:18:11</time></div></header>
<div>
<h4 id="p114-title">哪些状态需要分开管？</h4>
<p>示例提示把实验放在单独分支，记录起点，改训练程序、运行并从日志提取验证指标和峰值显存。没拿到结果时查失败记录，有限度修复，另记结果。验证 BPB 严格降低才留下修改，持平也不留。</p>
</div>
</div>
<p>这是课件中展示的实验约定，不是课堂在运行训练。<strong>编者提醒：</strong>实验日志应独立于可撤销的代码，评测和留出样本不应由被测者自行改写。</p>
</div>
</section>

他给了一份很具体的指令。最初应用的场景，是让语言模型训练的那场竞速实验做得更好。看下面都改了些什么。

<section class="lecture-slide rag-ppt" id="p115" aria-labelledby="p115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p115-original" title="英文课件第 115 页 · 绿线只记录截至当时的最低值"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p115.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 115：Autoresearch · 83 experiments, 15 kept improvements。绿线只记录截至当时的最低值" /></figure>
<span lang="en">Autoresearch · 83 experiments, 15 kept improvements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=115" title="查看英文课件第 115 页（PDF，新标签页）">PPT 115</a><time class="recording">1:18:13</time></div></header>
<div>
<h4 id="p115-title">绿线只记录截至当时的最低值</h4>
<p>横轴为实验编号，纵轴是验证集每字节比特数 BPB，越低越好。灰点为舍弃的尝试，绿点为保留项，阶梯线记录当前最好。83 次实验、保留 15 次改善；基线约 0.998，末端约 0.977。</p>
</div>
</div>
<p>除了缩小批量、调整降温和学习率，末端还把随机种子从 42 换到 137。多试种子也可能刷低观测值。想确认方法进步，得用未参与挑选的种子和数据重新比较。</p>
</div>
</section>

从调整批量、改训练末段的调度，一直试到换随机种子。这就是一个智能体在仓库里不断提实验、把它跑起来的例子。

<section class="lecture-slide rag-ppt" id="p116" aria-labelledby="p116-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p116-original" title="英文课件第 116 页 · 最该看牢的反而是评测"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p116.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 116：Optimization with agents summary。最该看牢的反而是评测" /></figure>
<span lang="en">Optimization with agents summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=116" title="查看英文课件第 116 页（PDF，新标签页）">PPT 116</a><time class="recording">1:18:38</time></div></header>
<div>
<h4 id="p116-title">最该看牢的反而是评测</h4>
<p>能提出主意、执行、记录和使用历史，智能体就能承担不少软件优化工作。此时评测规定了哪些改动会被不断继承，指标没测到的要求未必会被保住。</p>
</div>
</div>
</div>
</section>

所以，智能体本身已经很能做优化了。在允许它想、做、记的环境里，最关键的是把指标和评测管好。我们已经到点，先不再停下来收问题，赶快把最后一点讲完。

## 只剩一分钟，怎样决定先改什么？

<h3 id="choice" tabindex="-1"><time class="recording">1:18:49</time>–1:19:35　哪种方法值得先花预算？</h3>

<section class="lecture-slide rag-ppt" id="p117" aria-labelledby="p117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p117-original" title="英文课件第 117 页 · 改提示和改权重不互斥"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p117.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 117：Which Strategy to Use。改提示和改权重不互斥" /></figure>
<span lang="en">Which Strategy to Use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=117" title="查看英文课件第 117 页（PDF，新标签页）">PPT 117</a><time class="recording">1:18:56</time></div></header>
<div>
<h4 id="p117-title">改提示和改权重不互斥</h4>
<p>导航来到最后一段。要比较的不只是分数，还要看能否访问权重、需要多久重调一次、每次环境交互代价，以及已有多少示范。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p118" aria-labelledby="p118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p118-original" title="英文课件第 118 页 · 换过权重，再搜一次提示"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p118.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 118：BetterTogether · alternating updates。换过权重，再搜一次提示" /></figure>
<span lang="en">BetterTogether · alternating updates</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=118" title="查看英文课件第 118 页（PDF，新标签页）">PPT 118</a><time class="recording">1:18:57</time></div></header>
<div>
<h4 id="p118-title">换过权重，再搜一次提示</h4>
<p>左图把程序分成提示 Π 和权重 Θ，依次更新 Π、Θ、Π。右表横向跨三种模型、HotPotQA、GSM8K、Iris 三类任务，纵向比较只改一项、重复改同一项及交替更新。</p>
</div>
</div>
<p>Mistral-7B-Instruct-v0.2 的 HotPotQA，单改提示 33.8，单改权重 22.9，提示→权重→提示 37.6。但同一模型的 Iris，权重→提示 66.7，三段式只有 52.7。不存在每一列都赢的固定顺序。</p>
</div>
</section>

BetterTogether 这篇工作提醒我们，有时最好的方法是先改提示，再改权重，再回来调提示。两件事可以一起做。

<section class="lecture-slide rag-ppt" id="p119" aria-labelledby="p119-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p119-original" title="英文课件第 119 页 · 同样是“试一次”，预算口径是什么？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p119.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 119：GEPA · rollout efficiency。同样是“试一次”，预算口径是什么？" /></figure>
<span lang="en">GEPA · rollout efficiency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=119" title="查看英文课件第 119 页（PDF，新标签页）">PPT 119</a><time class="recording">1:19:14</time></div></header>
<div>
<h4 id="p119-title">同样是“试一次”，预算口径是什么？</h4>
<p>两图都用 Qwen3-8B，横轴为 rollout 数；蓝色 GEPA、绿色 MIPROv2、橙色 GRPO。折线圆点表示验证表现，星号才是测试表现。右图 IFBench 有左右双轴，测试星号读右边，不能与验证折线按高度直接相减。</p>
</div>
</div>
<p>蓝线在很少的运行次数内迅速上升。固定版 GEPA v1 报告 IFBench 的 678 次对比 GRPO 配置的 24,000 次，约 35.4 倍的<strong>采样次数比</strong>。还没计每条长度、反思调用或训练开销，这不是加速倍数。</p>
</div>
</section>

> **指定阅读补充**　固定版实验给 Qwen3-8B 的 GRPO 用了 LoRA，每步 4 题、每题 12 次、500 步，共 24,000 次。另一场比较先量 MIPROv2 的消耗，给 GEPA 相近预算，两者的实耗偏差仍可到 10.15%。先问清在跟谁比，再解释“预算相同”。

看横轴用了多少次运行，GEPA 这条蓝线爬得比 GRPO 快得多。在这些任务上，提示优化可以更省样本。

<section class="lecture-slide rag-ppt" id="p120" aria-labelledby="p120-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p120-original" title="英文课件第 120 页 · 交互省和数据吃得下，是两个问题"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p120.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 120：OpenThoughts-Agent · scaling demonstrations。交互省和数据吃得下，是两个问题" /></figure>
<span lang="en">OpenThoughts-Agent · scaling demonstrations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=120" title="查看英文课件第 120 页（PDF，新标签页）">PPT 120</a><time class="recording">1:19:28</time></div></header>
<div>
<h4 id="p120-title">交互省和数据吃得下，是两个问题</h4>
<p>再用第 77 页三图。这里横轴是监督训练数据集规模，不是 GEPA 的搜索次数；纵轴分别看软件修复子集、终端任务和综合准确率。权重方法更吃数据，但多到数万条时仍可能继续改善。</p>
</div>
</div>
</div>
</section>

反过来看，OpenThoughts-Agent 表明权重优化胃口大，却真的能用好大量样本。手里已有很多数据时，这也值得考虑。

<h3 id="constraints" tabindex="-1"><time class="recording">1:19:35</time>–1:20:16　接口、更新频率和上下文长度会改变选择吗？</h3>

<section class="lecture-slide rag-ppt" id="p121" aria-labelledby="p121-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p121-original" title="英文课件第 121 页 · 优先改上下文的三个信号"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p121.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 121：Reasons to use context optimization。优先改上下文的三个信号" /></figure>
<span lang="en">Reasons to use context optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=121" title="查看英文课件第 121 页（PDF，新标签页）">PPT 121</a><time class="recording">1:19:36</time></div></header>
<div>
<h4 id="p121-title">优先改上下文的三个信号</h4>
<p>只能调 API，厂商不给微调；系统变化频繁，需要快速重跑；每一次真实环境试验都昂贵，希望少采样。通常也不必搭一整套权重训练设施。</p>
</div>
</div>
</div>
</section>

想用最强的服务，有时根本没有动它权重的选项。或者你的系统每天都在变，得很快再优化一遍。再或者每条轨迹都特别贵，就该重视样本效率。

<section class="lecture-slide rag-ppt" id="p122" aria-labelledby="p122-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p122-original" title="英文课件第 122 页 · 哪些情况值得换到权重这条路？"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p122.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 122：Reasons to use weight optimization。哪些情况值得换到权重这条路？" /></figure>
<span lang="en">Reasons to use weight optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=122" title="查看英文课件第 122 页（PDF，新标签页）">PPT 122</a><time class="recording">1:19:59</time></div></header>
<div>
<h4 id="p122-title">哪些情况值得换到权重这条路？</h4>
<p>小模型指令跟随弱，反复改提示没有起色；有好教师，希望把能力转移到更便宜的学生；或者补丁、规则和示范不断堆积，上下文代价已经太大。</p>
</div>
</div>
<p>把行为压进权重可以减少每次重复发送的内容，但有前期训练成本。是否便宜，要看之后有多少次请求来分摊。</p>
</div>
</section>

尤其是小模型，有时你怎么改提示，它都没多大反应。也可能你已经有强教师，目标就是让更便宜的模型做这件事。再看上下文，优化一次加一点，又加一点，最后太长了，这时也可以考虑权重优化。

<h3 id="end" tabindex="-1"><time class="recording">1:20:16</time>–1:20:29　最后核对讲过的五件事</h3>

<section class="lecture-slide rag-ppt" id="p123" aria-labelledby="p123-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p123-original" title="英文课件第 123 页 · 这一页的底栏串到了上一讲"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p123.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 123：Summary · navigation strip。这一页的底栏串到了上一讲" /></figure>
<span lang="en">Summary · navigation strip</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=123" title="查看英文课件第 123 页（PDF，新标签页）">PPT 123</a><time class="recording">1:20:22</time></div></header>
<div>
<h4 id="p123-title">这一页的底栏串到了上一讲</h4>
<p>原 PDF 底栏列单体与多体、编排、通信、协调和失败模式，是多智能体主题。不要把这排导航当成今天另讲了五节；本讲的总结在下一页。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p124" aria-labelledby="p124-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p124-original" title="英文课件第 124 页 · 从先决条件回到选择"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p124.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 124：Summary · five checks。从先决条件回到选择" /></figure>
<span lang="en">Summary · five checks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=124" title="查看英文课件第 124 页（PDF，新标签页）">PPT 124</a><time class="recording">1:20:23</time></div></header>
<div>
<h4 id="p124-title">从先决条件回到选择</h4>
<p>五个红勾对应：什么条件下适合优化、改上下文、改权重、让智能体做优化、按约束选择策略。最后的选择要回到最初那套数据和评测上检验。</p>
</div>
</div>
</div>
</section>

> **片尾画面**　1:20:22.7 仍能读到上一页的多智能体底栏，1:20:22.8 已换成五项勾选；1:20:28.9 总结页正淡出，随后直接是片尾字标。

今天就讲到这里。这几项就是我们刚才谈的内容。抱歉稍微超时了，谢谢大家，也希望这些办法真的对你们有用。

<section class="lecture-slide rag-ppt" id="p125" aria-labelledby="p125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p125-original" title="英文课件第 125 页 · 预告呼应开场"><img src="../../sources/rebuild/lec09/originals/cs329z-09-p125.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 125：Guest lecture next Monday · Terminal-Bench。预告呼应开场" /></figure>
<span lang="en">Guest lecture next Monday · Terminal-Bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=125" title="查看英文课件第 125 页（PDF，新标签页）">PPT 125</a><span>仅课件</span></div></header>
<div>
<h4 id="p125-title">预告呼应开场</h4>
<p>PDF 尾页是下周一的 Terminal-Bench 客座课预告。第 2 页和开头口述已经发出邀请。它不是新的优化方法，也没有另一段基准讲授。</p>
</div>
</div>
<p><strong>仅课件。</strong>原片核到五项总结直接淡出，未见这张预告页，不给它另配录像时刻。</p>
</div>
</section>

<h3 id="outro" tabindex="-1"><time class="recording">1:20:29</time>–1:20:34　片尾</h3>

> 最后一条有文字的字幕是讲者致谢。随后是片尾字标，没有新的讲授内容。

## 引用与来源

- Michael Ryan 主讲，Diyi Yang、Michael Ryan、John Yang 同列课件封面。[Stanford CS329Z · Fall 2026 当季课表](https://cs329z.stanford.edu/#schedule)，第 5 周 10 月 21 日；[Optimization 英文课件](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf)，按 PDF 物理顺序编号，无另印页码。课堂以 Stanford Online 本讲人工英文字幕、原讲画面为准。常青藤名校课 BV19oWg67EKK 第 9 P 的画内双语字幕只作抽样校读，不是官方入口，也未用分 P 序号推算时间。
- **课表阅读 · 指令与示范。** Krista Opsahl-Ong、Michael J. Ryan 等，[Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs](https://aclanthology.org/2024.emnlp-main.525/)，EMNLP 2024，§§3.1、4.3、图 4。论文方法名 MIPRO；课堂按讲者称 MIPROv2，鸢尾花演示细节以课件为准。
- **课表阅读 · 反馈与选择。** Lakshya A. Agrawal 等，[GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](https://arxiv.org/abs/2507.19457v1)。课表列 ICLR 2026，本文对照 2025 年 v1 的 §3、算法 1–2、§4.1、§4.3、§5 表 1 和第 11 页合并讨论。早期版与课件的任务列有差异。
- **课表阅读 · 组内优势。** Zhihong Shao 等，[DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models](https://arxiv.org/abs/2402.03300v3)，2024，v3 §§4.1–4.2，图 4、式 (3)、算法 1、表 5。课表的无版本链接没有指定 v3。
- **补核讲者提到的研究。** Yao Lu 等，[Fantastically Ordered Prompts and Where to Find Them](https://arxiv.org/abs/2104.08786)，摘要核对人工探测集与顺序敏感性；表格数字按课件第 18 页。John Schulman 等，[High-Dimensional Continuous Control Using Generalized Advantage Estimation](https://arxiv.org/abs/1506.02438)，ICLR 2016，式 (16)。DeepSeek-AI，[DeepSeek-R1](https://arxiv.org/abs/2501.12948v2)，v2 附录 A.3 图 4 及图后说明，核对模型和 λ。
- **蒸馏图例。** Kevin Lu 与 Thinking Machines Lab，[On-Policy Distillation](https://thinkingmachines.ai/blog/on-policy-distillation/)，2025，Implementation 的 Loss function、Illustration、Pseudocode，以及 Distillation for reasoning 中转引的 Qwen3 技术报告表 21。第 103 页数字是该表，不是文章另做的复现实验。
- 其余实验按相应课件图表和讲者说明解读，不作独立复现的结论。英文课件与录像、第三方字幕和论文插图没有作为公开资源转载。
