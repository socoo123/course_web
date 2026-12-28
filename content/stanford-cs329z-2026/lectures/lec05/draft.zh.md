---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 10 月 7 日 · Frameworks & Orchestration
video: Stanford Online · q0Q-Hy8TTps · 1:17:14
license: 课堂独立译述，中文注解为本站整理。在线原页由浏览器从斯坦福官网载入，不公开分发英文原页、课堂截图或字幕。
status: 小节依原片讲述计时；备用页就近配读，投影只闪过局部时另标，未核页不填切换时间。课外阅读和编者核算与现场分开。
---

# 框架与工作流编排 · 课堂逐段译述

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

## 框架代办了什么，仍要自己决定什么？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–02:49　只写前向，反向传播去了哪里？</h3>

片头是 Stanford Engineering 的标识。Michael Ryan 一开场就让大家准备看程序：今天得动手，先举手做个调查。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 把模型、工具和控制流程接起来"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 01：Frameworks &amp; Orchestration。把模型、工具和控制流程接起来" /></figure>
<span lang="en">Frameworks &amp; Orchestration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">把模型、工具和控制流程接起来</h4>
<p>这是斯坦福 CS329Z「AI 智能体工程」的框架与编排课。封面并列 Diyi Yang、Michael Ryan、John Yang；这堂课由 Michael Ryan 主讲。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 当周的项目与作业安排"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 02：Announcements。当周的项目与作业安排" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>仅课件</span></div></header>
<div>
<h4 id="p02-title">当周的项目与作业安排</h4>
<p>课件通知：10 月 9 日周五 23:59 前在 Gradescope 按组交提案，不要每人重复交。周五前申请 Google 额度，留意 John 的邮件；Laude 提供 OpenRouter 额度。第一次作业已经发布，10 月 30 日周五 23:59 截止，新题较长，建议早做。录像直接进入调查，没有讲这段通知。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 谁用过 PyTorch？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 03：Quick Poll · PyTorch。谁用过 PyTorch？" /></figure>
<span lang="en">Quick Poll · PyTorch</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">00:16</time></div></header>
<div>
<h4 id="p03-title">谁用过 PyTorch？</h4>
<p>举手要确认的是大家见没见过这种分工：程序员描述计算，框架代办一部分重复工作。本节不要求运行 PyTorch。</p>
</div>
</div>
</div>
</section>

几乎全场都举了手。没用过也不妨碍听课，我们只借它认识一下什么叫抽象。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 同一条直线，哪几行可以交出去？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 04：Abstractions in Frameworks。同一条直线，哪几行可以交出去？" /></figure>
<span lang="en">Abstractions in Frameworks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">00:32</time></div></header>
<div>
<h4 id="p04-title">同一条直线，哪几行可以交出去？</h4>
<p>左图拟合 <code>w x + b</code>，损失是预测误差平方的均值。先把每个误差乘 2、除以样本数；再分别乘输入后求和、直接求和，得到权重和偏置的梯度，自己按学习率更新。</p>
<p>右图指定 SGD，学习率 0.1。先清梯度，写同一个预测和损失；<code>loss.backward()</code> 算梯度，<code>optimizer.step()</code> 才更新参数。</p>
</div>
</div>
</div>
</section>

如果只给 Python 和 NumPy，每个权重怎样影响损失，算出的导数又怎么用，都得逐项写出来。PyTorch 让我们把主要精力放在前向：哪些东西相乘，得到什么输出。调一下反向传播，背后的数学还在，而且值得懂；但没必要每次写程序都从头推一遍。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 抽象替你写代码，不能替你判断对错"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 05：System details · abstractions。抽象替你写代码，不能替你判断对错" /></figure>
<span lang="en">System details · abstractions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">01:15</time></div></header>
<div>
<h4 id="p05-title">抽象替你写代码，不能替你判断对错</h4>
<p>红字分别落在系统细节和抽象上。课程的大部分时间要求理解甚至亲手实现前者；今天换到调用者一侧，学习怎样使用后者。</p>
</div>
</div>
</div>
</section>

同样的分工也能用在智能体上。今天先体会这些库帮了什么忙，再把省掉的工作和前几次课讲的底层设计对起来。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 三个检验自己是否学会的问题"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 06：Learning Objectives。三个检验自己是否学会的问题" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">01:32</time></div></header>
<div>
<h4 id="p06-title">三个检验自己是否学会的问题</h4>
<p>能认出常用的工程框架吗？能从一个接口说回它背后的系统设计吗？要让智能体持续运行，能判断一种编排或可靠性工具究竟帮不帮得上忙吗？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 五段路程，时间是备课预估"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 07：Lecture Overview。五段路程，时间是备课预估" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">01:55</time></div></header>
<div>
<h4 id="p07-title">五段路程，时间是备课预估</h4>
<p>从何谓工程化（10 分钟）到工作流与程序框架（25 分钟），再看开源运行框架、编排与遥测、实践与挑战（各 15 分钟）。录像里 DSPy 讨论很长，Temporal 后来改成快看结果。</p>
</div>
</div>
</div>
</section>

我们会先编程序，再看别人已经拼好的智能体，最后再问怎么维持运行、看见内部发生的事。想跟着敲的同学，可以趁我停一下记下仓库。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 拿到本讲的 Notebook"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 08：Follow along with code。拿到本讲的 Notebook" /></figure>
<span lang="en">Follow along with code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">02:21</time></div></header>
<div>
<h4 id="p08-title">拿到本讲的 Notebook</h4>
<p>课件给出课程组织 cs329z 的 lecture5-frameworks 仓库，进入目录后用 setup.sh 准备环境。演示共用一个 Jupyter Notebook，前面初始化的对象后面还要用。课上估算 OpenRouter 用量约 1 美元以内，不是价格保证。</p>
</div>
</div>
</div>
</section>

课件也放在网站上。收到课程额度的同学可以在本机配置、自己跟着滚动；只是看投影也能跟上。

## 工程化：设计、数据和评价怎样相遇？

<h3 id="pillars" tabindex="-1"><time class="recording">02:49</time>–04:23　把智能体搭出来，还缺哪两样？</h3>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 先问什么才算工程化"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 09：What does it mean to “Engineer” Agents?。先问什么才算工程化" /></figure>
<span lang="en">What does it mean to “Engineer” Agents?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">02:50</time></div></header>
<div>
<h4 id="p09-title">先问什么才算工程化</h4>
<p>底部第一段变红。先确定怎样判断改动有用，随后再选搭程序、管运行和看记录的工具。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 蓝色是数据，绿色是系统，红色是判分办法"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：Three Pillars of AI Systems。蓝色是数据，绿色是系统，红色是判分办法" /></figure>
<span lang="en">Three Pillars of AI Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">02:54</time></div></header>
<div>
<h4 id="p10-title">蓝色是数据，绿色是系统，红色是判分办法</h4>
<p>左栏包括训练数据、实际跑出的轨迹、示范和人的反馈。中间可以是一个模型、由多步组成的系统，或能选择动作的智能体。右栏列出通过率、精确匹配、模型裁判，以及成本和延迟。</p>
</div>
</div>
</div>
</section>

先得有一个要造的东西。再看数据的方向：示范可以喂给系统，一次从头跑到尾的记录（rollout）反而是系统自己产出的。光收集这些还不知道好坏。做抽取可以拿答案逐项比；别的任务也许要看通过率，或者另请模型来判。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 只亮中间一列：先让它能运行"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：AI System。只亮中间一列：先让它能运行" /></figure>
<span lang="en">AI System</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">03:36</time></div></header>
<div>
<h4 id="p11-title">只亮中间一列：先让它能运行</h4>
<p>同一张三栏图把左、右都淡化了。手里只有一个可调用的系统，也能跑一条请求；这一步尚未定义在什么问题上、按什么标准比较它。</p>
</div>
</div>
<p class="text-sm text-ink-2">03:35.5 左右两栏已在变淡，03:36 只突出中间。</p>
</div>
</section>

稍后你会看到，不另外准备样本集，也不写评测，我一样能搭出一个智能体。可我们问的是怎么把它当作工程来做。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 两边恢复颜色：现在才能比较版本"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：AI System Engineering。两边恢复颜色：现在才能比较版本" /></figure>
<span lang="en">AI System Engineering</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">03:48</time></div></header>
<div>
<h4 id="p12-title">两边恢复颜色：现在才能比较版本</h4>
<p>下方从系统变成系统工程。输入哪些实例、干预了系统的哪一部分、拿什么衡量干预结果，缺任何一栏都很难说改动是否值得保留。</p>
</div>
</div>
<p class="text-sm text-ink-2">03:47.5 两旁重新变亮，03:48 三栏全部恢复。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 这三栏也能拿来读课表"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：This Course。这三栏也能拿来读课表" /></figure>
<span lang="en">This Course</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">03:53</time></div></header>
<div>
<h4 id="p13-title">这三栏也能拿来读课表</h4>
<p>绿色从基础、语言模型、检索和工具，延伸到框架、设计、记忆、多智能体与优化。蓝色讨论数据需求和选择，橙红色讲基准及裁判，粉色转到安全、编程、主动式智能体和开放问题。图是主题地图，不是录像编号表。</p>
</div>
</div>
</div>
</section>

我们现在还在绿色区域。数据和指标会专门讲；这不等于工程里可以等系统全部做完才开始想它们。接下来看张会反复出现的图。

<h3 id="control" tabindex="-1"><time class="recording">04:23</time>–08:08　模型被调用三次，就已经是智能体了吗？</h3>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 看谁选下一步，不数调用次数"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：Spectrum of Control Flow。看谁选下一步，不数调用次数" /></figure>
<span lang="en">Spectrum of Control Flow</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">04:22</time></div></header>
<div>
<h4 id="p14-title">看谁选下一步，不数调用次数</h4>
<p>横向从单个部件到程序控制，再到模型决定行动。左边是 OpenAI、Anthropic 的 API 和 LiteLLM；中间是 DSPy、LangGraph；右边列 SWE-agent、OpenHands。箭头表示行动选择权逐步移交，不是性能排名。</p>
</div>
</div>
<p class="text-sm text-ink-2">04:22 先出现底部框架和轴，04:23 三点名称，04:24 上方箭头，04:25 控制权说明，04:26 已见右侧智能体标志。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 画在横轴上方的工具可以跨层用"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：Reliability · Observability。画在横轴上方的工具可以跨层用" /></figure>
<span lang="en">Reliability · Observability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">04:27</time></div></header>
<div>
<h4 id="p15-title">画在横轴上方的工具可以跨层用</h4>
<p>上沿新增 Temporal，以及 Langfuse、MLflow。前者面向运行和恢复，后两者帮助检查调用及记录。它们不是“比智能体更自主”的第四类。</p>
</div>
</div>
<p class="text-sm text-ink-2">04:26.5 正从单一横轴叠入可靠性与可观测性，04:27 可读全。</p>
</div>
</section>

先看横轴。假如我写死调三次模型，遇到一种情况转到甲，另一种转到乙，哪怕中间有循环，路线仍然出自我的程序。模型在里头只完成某一步。走到右端，我可以只交代任务，至于用哪个工具、调哪个函数、是否还要找另一个模型帮忙，就由模型在运行时决定。

这些库的能力有交叉。我把 DSPy 和 LangGraph 摆在中间，一会儿却会用它们做智能体。还有一类问题跟站在横轴哪里没关系：系统跑很久，怎样继续工作？跑出错了，在哪里能看到调用轨迹？

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 红框规定今天的行进顺序"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：Part 1 · Part 2 · Part 3。红框规定今天的行进顺序" /></figure>
<span lang="en">Part 1 · Part 2 · Part 3</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">06:26</time></div></header>
<div>
<h4 id="p16-title">红框规定今天的行进顺序</h4>
<p>先走中间的程序与工作流，再看右侧预装好的智能体，最后回到上边横跨各层的可靠性与可观测性。左端直接调用模型 API 不是本讲示范的重点。</p>
</div>
</div>
<p class="text-sm text-ink-2">06:25.5 已圈中间，镜头回讲台时右侧被裁；06:36 已圈智能体，06:41 顶部框和 Part 3 也出现。</p>
</div>
</section>

每次换话题我都会指回这张图，好让大家知道我们走到了哪儿。路线有没有问题？之前倒常有人问：是不是随手从 GitHub 挑了几个项目给大家看？

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 受关注和有人招聘，是两条不同的线索"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：Are these frameworks actually used?。受关注和有人招聘，是两条不同的线索" /></figure>
<span lang="en">Are these frameworks actually used?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">07:02</time></div></header>
<div>
<h4 id="p17-title">受关注和有人招聘，是两条不同的线索</h4>
<p>截图中 DSPy、LangGraph、Temporal 的星标约为 38.5k、42.8k、23.5k。右图是旧金山的 DSPy 职位和 LangGraph 招聘搜索结果。星标是当时的关注量，搜索摘要不是去重后的岗位统计，更不衡量哪一个运行得好。</p>
</div>
</div>
</div>
</section>

这些仓库确实很受欢迎。再去查智能体工程的职位，会发现有的直接把 DSPy 或 LangGraph 列作要求或加分项，这也是为什么我想把它们带进课堂。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 两个问题别混在一起"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：Data · System · Evals。两个问题别混在一起" /></figure>
<span lang="en">Data · System · Evals</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">07:32</time></div></header>
<div>
<h4 id="p18-title">两个问题别混在一起</h4>
<p>三根支柱回答怎样改进一个系统；横轴回答谁控制运行。各段都有框架可用，还有专门服务于观察和恢复的工具。</p>
</div>
</div>
</div>
</section>

所以搭的时候先分清，下一步跑什么代码，是你规定，还是系统自己选？评的时候则要把数据、系统和衡量办法一起带回来。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 第二段：把一次变换拼成程序"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：Frameworks for Workflows and Programs。第二段：把一次变换拼成程序" /></figure>
<span lang="en">Frameworks for Workflows and Programs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">08:02</time></div></header>
<div>
<h4 id="p19-title">第二段：把一次变换拼成程序</h4>
<p>底栏移到工作流。接下来的日历程序先由开发者安排步骤，然后再把决定下一步的权力交给模型。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-reliability" tabindex="-1"><time class="recording">08:08</time>–09:05　问答：能看到错误，和系统可靠，是一回事吗？</h3>

**同学：** 可观测性和可靠性具体怎么区分？

**Ryan：** 实际产品的功能交叠得很厉害，我是在给本来未必有清楚界线的东西分类。我的分法是：你能展开一条轨迹，看见哪里出了错，再由你去修，这叫可观测。另一类工具除了能看，还能让崩掉的服务重新上线、让中断的流程接着跑。是把问题呈给你处理，还是先自动处理、你事后再查？这是我想突出的差别。

## DSPy：模型到底收到了什么？

<h3 id="dspy" tabindex="-1"><time class="recording">09:05</time>–10:10　DSPy 把一段提示拆成哪三件事？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 定位针停在程序控制这一段"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：Workflow or Compound AI System。定位针停在程序控制这一段" /></figure>
<span lang="en">Workflow or Compound AI System</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">09:08</time></div></header>
<div>
<h4 id="p20-title">定位针停在程序控制这一段</h4>
<p>中间红框同时罩住 DSPy 和 LangGraph。先用同一个邮件任务，看一个侧重描述每次变换的框架，再看一个侧重描述流转关系的框架。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 先看可编程的模型调用"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：DSPy。先看可编程的模型调用" /></figure>
<span lang="en">DSPy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">09:15</time></div></header>
<div>
<h4 id="p21-title">先看可编程的模型调用</h4>
<p>拼图标记引出 DSPy。一个模块可以独立调用，也能放进另一个模块；稍后要分别处理抽取、选图标和写日历。</p>
</div>
</div>
</div>
</section>

先声明一下我的偏好：几年前我参与过 DSPy 的开发，所以今天夸它的时候，大家要把这一点算进去。先记三个名字，不必在这页就把它们吃透。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 做什么，怎么做，怎样变得更好"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Signatures · Modules · Optimizers。做什么，怎么做，怎样变得更好" /></figure>
<span lang="en">Signatures · Modules · Optimizers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">09:29</time></div></header>
<div>
<h4 id="p22-title">做什么，怎么做，怎样变得更好</h4>
<p>签名规定模型接收、交还哪些字段。模块把签名和程序逻辑组合成能调用的函数，决定怎么推断。优化器用指标比较候选，改提示或模型权重。指标由人来定义。</p>
</div>
</div>
</div>
</section>

同一个输入输出约定，可以有几种推断做法。等它能跑了，再问哪些东西允许自动改。现在直接看程序。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 投影要从课件转到编辑器"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：Live Programming Demo。投影要从课件转到编辑器" /></figure>
<span lang="en">Live Programming Demo</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">10:09</time></div></header>
<div>
<h4 id="p23-title">投影要从课件转到编辑器</h4>
<p>后面带红色页脚的备用页是给不能现场运行时准备的。下文把这些页放在对应操作旁边，遇到现场和静态截图不同，以两份记录各自的实际内容为准。</p>
</div>
</div>
<p class="text-sm text-ink-2">10:16 切至 VS Code，10:30 首次出现日历。</p>
</div>
</section>

<h3 id="d01" tabindex="-1"><time class="recording">10:10</time>–12:43　现场一：先开日历，为什么还要看模型收到的提示？</h3>

10:16 左右画面转到 VS Code 的 Notebook。先运行初始化单元，载入库和模型，再打开一个叫 tinycal 的小日历。这个应用是我请 Claude 做的。让工具有地方加、删、挪事件，比从头到尾看几行返回文字直观。周视图里已经有周一、周三两节课，稍后我们还要回来查。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 先声明输入和输出"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：Signatures。先声明输入和输出" /></figure>
<span lang="en">Signatures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p24-title">先声明输入和输出</h4>
<p>备用组从签名开始。它只是一次变换的约定；给字段取什么名字会影响模型怎样理解任务，至于怎样调用，交给下一层。</p>
</div>
</div>
</div>
</section>

10:59，回到 DSPy。把想做的事压成一个箭头：`message → response`。前一个名字决定你调用时要传什么，后一个名字决定你拿到结果后去哪里读。还得给它配上最朴素的模块 `Predict`，才有能运行的聊天函数。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 把一次聊天变成有名字的接口"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：Predict · message → response。把一次聊天变成有名字的接口" /></figure>
<span lang="en">Predict · message → response</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>跳转</span><time class="recording">41:01</time><span>实见 41:01.4</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p25-title">把一次聊天变成有名字的接口</h4>
<p>输入用 message 传入问候，返回的是预测对象，读取 response 才拿到答复。代码里两处名字和箭头两端分别对应；图下方是模型问好并反问近况。</p>
</div>
</div>
</div>
</section>

11:48 运行，模型回答自己很好，还反过来问我。这里用的应该是 GPT-5.4 Nano。聊天不太挑输出形式，换成情感分类就有意思了。以前我们得专门写一段提示，反复告诉它按什么格式答。现在只把箭头右边改成 `sentiment` 试试。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 读起来一样，程序比较却不相等"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：message → sentiment。读起来一样，程序比较却不相等" /></figure>
<span lang="en">message → sentiment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>跳转</span><time class="recording">41:01</time><span>实见 41:01.5</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p26-title">读起来一样，程序比较却不相等</h4>
<p>对高兴、生气、困惑三句，截图依次给出 <code>positive</code>、<code>Negative</code>、<code>negative</code>。红字指出的是大小写不统一。人能合并后两项，按精确字符串计数却会分成两类。</p>
</div>
</div>
</div>
</section>

12:24，看起来是一正两负，对吧？可我只说了要一个叫“情感”的字段，没有严格规定它可以长什么样。先接刚才举手的同学。

<h3 id="qa-adapter" tabindex="-1"><time class="recording">12:43</time>–13:55　问答：谁保证格式，谁解释“情感”？</h3>

**同学：** 这里到底由哪一层来约束签名？（问题中间有几词听不清，按讲者复述整理。）

**Ryan：** DSPy 还有一层今天没细讲，叫适配器（adapter）。它把签名变成模型能读的提示，指定用 JSON 或某种固定布局来回答。模型给出文本后，DSPy 再去验格式。我们待会儿直接看一次发出去的提示。

**同学追问：** 如果只写一个 `sentiment`，是不是让模型自己猜这个词是什么意思？

**Ryan：** 是的。接下来可以限制它往这个位置填哪些值。

<h3 id="d02" tabindex="-1"><time class="recording">13:55</time>–15:12　现场二：把“负面”锁成一个值，能保证判断正确吗？</h3>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 一个输入，两个类型不同的输出"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：Literal · confidence。一个输入，两个类型不同的输出" /></figure>
<span lang="en">Literal · confidence</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>跳转</span><time class="recording">41:01</time><span>实见 41:01.6</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p27-title">一个输入，两个类型不同的输出</h4>
<p>输入是字符串；情感限于正、负、中性三个小写值，再加一个浮点置信度。三次输出依次为正 0.98、负 0.9、负 0.86。这里指定了浮点类型，没有用这三条数据校准概率，也没有证明困惑一定是负面。</p>
</div>
</div>
</div>
</section>

这个字符串已经有点难读了，等一下会换成类。先看逗号，意思是再取一个输出 `confidence`。还可以进一步要求数值落在某个范围。14:28 重跑，字段这次都对齐了。

**14:45 展开调用历史。** `inspect_history(n=3)` 把最近几次请求摊开来。适配器先列输入和输出字段，说明每段按什么次序出现，再把消息放进相应的位置，要求依次填情感、置信度。画面继续往下滚，可以对照原始回答和刚才拿到的预测对象：标签是模型写的，解析出可供程序使用的字段是框架的工作。

<h3 id="qa-format" tabindex="-1"><time class="recording">15:12</time>–15:56　问答：如果还是不照格式答，会一直重试吗？</h3>

**同学：** 大模型没遵守提示，框架会发现并反复要求它重答，直到有效吗？

**Ryan：** 按今天这个设置，先试聊天适配器，失败还有 JSON 适配器可退，自己也能写适配器。几种办法都不奏效，最后还是报错。这里是有后备路径，不是无限重试。

<h3 id="d03" tabindex="-1"><time class="recording">15:56</time>–16:59　现场三：一封邮件有两个日期，应该取哪一个？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 用类把复杂签名写清楚"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：ExtractEvent · InputField / OutputField。用类把复杂签名写清楚" /></figure>
<span lang="en">ExtractEvent · InputField / OutputField</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p28-title">用类把复杂签名写清楚</h4>
<p>输入只有邮件正文。输出依次是事件名、日历日期、开始时刻和分钟数，分别用字符串、日期、时间、整数表示；每项都可以缺失。说明文字要求 24 小时制，时长只在已知时填写。下方示例抽到 2026-10-09 10:00，时长为空。</p>
</div>
</div>
</div>
</section>

想象收到一封“下午五点有讲座”的邮件。日期和开始时间不用全塞在一个字符串里，直接用 Python 的 `datetime` 类型。给开始时刻加的 `desc` 也会进入请求。写成某种类型**或** `None`，就是允许它说邮件根本没给这一项。

<h3 id="qa-two-dates" tabindex="-1"><time class="recording">16:59</time>–19:13　问答：类型、字段说明、整段指令各能解决什么？</h3>

**同学：** 模型只凭变量名判断抓什么吗？如果邮件里有两个日期呢？

**Ryan：** 它的交付范围被签名限制住了。有别的信息值得告诉你，接口没留位置，它也交不回来。至于这个日期槽，如果你只写 `date` 和类型，能提示它的也就这些。加字段说明，才有更多选择依据。这和把“哪些事值得说”交给智能体自己决定不一样。

**18:03，同学：** 能不能在系统提示里讲清该去哪里找、怎么抽取？

**Ryan：** 可以。看类开头那段文档字符串，DSPy 会拿它当任务指令，作用类似系统提示。比如规定遇到多日就选第一个，可以写在这里。这是说明接口能力，并没有替所有邮件定下取第一个的规则。

**18:37，同学：** 那这段话应该尽量短，还是越详细越好？

**Ryan：** 得看任务。我会把不可缺的要求写清，剩下的小细节可以交给马上要讲的优化器去试。

<h3 id="d04" tabindex="-1"><time class="recording">19:13</time>–20:15　现场四：先看预测，再把它拆回提示</h3>

这次跑的是“本周五，10 月 9 日上午十点开会”，不是刚才随口举的讲座。输出有会议名、日期和十点，没写开多长，就没有分钟数。19:29 附近再展开最近一次调用，能看见从签名排出的提示和模型返回的内容。

**同学（19:52）：** 从签名到提示，这个过程是再请一个大模型来做，还是确定的程序？

**Ryan：** 如果你问的是把代码表示的签名转换成提示，那是确定性的。

> **编者注**　固定模板怎样排版，和这次模型会不会填同一个答案，是两个问题。后面优化器会改模板里的指令；那又是另一层。

## 怎样让两次推断合成一项业务操作？

<h3 id="d05" tabindex="-1"><time class="recording">20:15</time>–21:30　现场五：换推断策略，为什么不用重写抽取字段？</h3>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 从签名切换到模块"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Modules。从签名切换到模块" /></figure>
<span lang="en">Modules</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p29-title">从签名切换到模块</h4>
<p>同一份 ExtractEvent 可以交给不同执行办法。模块还可以包含别的模块和普通 Python 语句，不限于单次请求。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把解释字段放在答案字段前面"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：ChainOfThought · ExtractEvent。把解释字段放在答案字段前面" /></figure>
<span lang="en">ChainOfThought · ExtractEvent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">41:02</time><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p30-title">把解释字段放在答案字段前面</h4>
<p>输入和四个业务字段仍沿用第 28 页。换成 ChainOfThought 后，返回中在事件名之前多了 reasoning，后面依旧是 10 月 9 日十点、时长未知。这里展示的是输出结构的变化，没有用一封信证明准确率提升。</p>
</div>
</div>
</div>
</section>

把 `Predict` 换成 `ChainOfThought`，邮件和签名不动。注意生成次序：先让模型写出对邮件的解释，再填写其他字段；若把那一项放在最后，生成这些字段时就用不到它。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 再做一个只负责选图标的小调用"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：PickEmoji。再做一个只负责选图标的小调用" /></figure>
<span lang="en">PickEmoji</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p31-title">再做一个只负责选图标的小调用</h4>
<p>输入不再是整封信，只是事件名。输出说明要求恰好一个图标字符。以看牙为例，模型选了一颗牙；它没有由此安排任何预约。</p>
</div>
</div>
</div>
</section>

第二个例子不为证明哪种模块好。我只是需要两种接口，下一步才能把它们接起来。

<h3 id="qa-docstring" tabindex="-1"><time class="recording">21:30</time>–23:37　讨论：说明文字参与执行，是好接口吗？</h3>

**同学：** 为什么把指令写在像注释的位置，不专门给个叫 `prompt` 的变量？有什么设计上的好处？

**Ryan：** 我当时主要做优化器，不是定这个接口的人。一个好处是，每个模块有一处很显眼的总说明。滚到这段代码，一眼就能知道签名要做什么。

**现场另一种解释（22:18 起）：** 可以类比按字段收集信息的数据类。输入输出各有多少个都行。如果系统指令也像普通字段那样声明，使用者可能给它一个浮点类型，或者同时声明好几个。框架得遍历字段，再查类型、查数量。把这件事放到结构上本来就只有一处的地方，能少犯一类错。

**同学：** 代价是，能执行和不能执行的东西好像分不清了。

**Ryan：** 对，把文档当作可执行程序的一部分，确实容易混淆，这是个合理的批评。

> **编者注**　数据类是讨论接口时的类比。改这里的说明会改变送往模型的文字，不能把它当成随手润色、不影响行为的普通注释。

<h3 id="d06" tabindex="-1"><time class="recording">23:37</time>–26:30　现场六：两封邮件，只允许一封改日历</h3>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 把能不能写的决定留给 Python"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：UpdateCalendarFromEmail · forward。把能不能写的决定留给 Python" /></figure>
<span lang="en">UpdateCalendarFromEmail · forward</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.2</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p32-title">把能不能写的决定留给 Python</h4>
<p>初始化时保存两个子模块：抽事件、挑图标。前向先抽取；缺名称、日期、开始时刻中的任何一项就返回空事件。否则把名字交给第二个模块，再把各字段交给 tinycal。缺时长不是拒写条件。</p>
</div>
</div>
</div>
</section>

像 PyTorch 那样，把这段调用顺序放进 `forward`。输入是一封邮件，交回的是 `Prediction`。我现在决定，没有名字、日期或者开始时间就不准上日历。你当然可以质疑这条规则，但那是我写的 Python，不是库规定的。

有事件才选图标。真正动日历的是 SDK 的 `add_event`，参数有标题、日期、开始时刻、分钟数和图标。没指定多久，日历按一小时处理。把工具回来的字典放到 `event`，另加一条状态说明。看清楚：刚才抽出来的时长仍是空，这一小时是写入端的默认值。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 把两条分支都跑一次"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：Prediction · event / status。把两条分支都跑一次" /></figure>
<span lang="en">Prediction · event / status</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.4</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p33-title">把两条分支都跑一次</h4>
<p>第一封约周五十点开会，返回事件字典和已添加的状态。第二封只说谢谢发来的幻灯片，返回 <code>event=None</code>，并说明未找到事件。两次调用的输出外形相同，只有第一封走过写入。</p>
</div>
</div>
</div>
</section>

25:56，先去周视图看周五，目前空着。26:04 运行两次，输出区一条有事件、一条没有。26:19 再切回日历，不凭程序打印的成功字样下结论：周五十点确实多了会议。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 在外部应用里找落点"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：tinycal · Oct 4–10。在外部应用里找落点" /></figure>
<span lang="en">tinycal · Oct 4–10</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.5</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p34-title">在外部应用里找落点</h4>
<p>备用图中周五 9 日出现 10:00–11:00 的会议，其他六栏为空。现场延续初始化时已有的两节课；不应拿备用图的空白栏断言课堂删掉了课。</p>
</div>
</div>
</div>
</section>

## 怎样知道改提示真的有用？

<h3 id="d07" tabindex="-1"><time class="recording">26:30</time>–30:16　现场七：把抽取模型换小，准确率怎么量？</h3>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 换模型之后还能把事件填对吗？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：Optimizers。换模型之后还能把事件填对吗？" /></figure>
<span lang="en">Optimizers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p35-title">换模型之后还能把事件填对吗？</h4>
<p>优化环节针对一件具体事：从邮件中抽取信息。不再调用写日历的整套程序，因此这里得到的分数不能当作日历操作成功率。</p>
</div>
</div>
</div>
</section>

优化器是我比较熟的部分，两年左右以前做过这方面的研究。刚才用的是 GPT-5.4 Nano。拿一个名字里就有 Nano 的模型当“大模型”其实有点别扭，我们不知道它有多大。换个问法：能否让一个有希望在普通硬件上运行、权重开放的模型也做好这项工作？

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 把开头的三栏换成实验对象"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：Data · System · Evaluation + Metric。把开头的三栏换成实验对象" /></figure>
<span lang="en">Data · System · Evaluation + Metric</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.8</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p36-title">把开头的三栏换成实验对象</h4>
<p>训练材料是带标注的模拟邮件。待改的系统是填事件字段的 Predictor。精确匹配判错对，额外的文字反馈告诉优化器具体错在哪儿；这两样用途不同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 同一组日期数字，两种不同的邮件"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：Optimizers · The Data。同一组日期数字，两种不同的邮件" /></figure>
<span lang="en">Optimizers · The Data</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>跳转</span><time class="recording">41:02</time><span>实见 41:02.9</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p37-title">同一组日期数字，两种不同的邮件</h4>
<p>备用截图是 Jesse 的理发预约，标签为 2026-10-28、14:45、60 分钟。现场选中的是论文委员会会议，不是理发；两者的三个时间标签相同。若预测的时间也相同，换掉事件名并不会改变第 39 页指标的分数。</p>
</div>
</div>
</div>
</section>

我做了 50 封看起来像真邮件的合成样本。27:18 左右打开其中一封给大家看：写给教授的信，约在 10 月 28 日下午 2:45 开论文委员会会议，持续一小时。标准答案还记了事件名，但是这个例子我不评名字，只关心日期、开始时刻、持续时间。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 只有 email 字段作为输入"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：Examples · Train / Test。只有 email 字段作为输入" /></figure>
<span lang="en">Examples · Train / Test</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>跳转</span><time class="recording">41:03</time><span>实见 41:03.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p38-title">只有 email 字段作为输入</h4>
<p>把每条记录转成 Example，用 <code>with_inputs</code> 指明输入。其余字段留作对照，不能提前喂给模型。代码用种子 0 打乱，前 30 封训练，余下 20 封留出。</p>
</div>
</div>
</div>
</section>

格式调整是为了让 DSPy 知道什么能交给程序、什么拿来判分。现在有了数据，下一件事是把“正确”变成一个能调用的函数。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 三项逐一核对，一封只得 0 或 1"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：event_metric · all。三项逐一核对，一封只得 0 或 1" /></figure>
<span lang="en">event_metric · all</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">41:04</time><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p39-title">三项逐一核对，一封只得 0 或 1</h4>
<p>日期转字符串比较；开始时间只取字符串前五位，即时、分；时长按整数分钟核对。Python 的 <code>all</code> 要求三项全对，转成浮点数就是 1.0 或 0.0。它没查秒、时区偏移、标题、是否重复写入。</p>
</div>
</div>
</div>
</section>

28:22 起，看函数的参数。核心是 `gold` 和 `pred`；轨迹等参数有默认值，有需要才看模型在哪里被调用。我这里不改现成的设置，免得影响缓存。比较的部分是普通 Python，完全可以按自己的任务来写。

29:35，除了数字，还能返回一段话，把不符的字段、期望值、实际值列出来。只返回分也可以，不过给优化器看错因会很有帮助。用测试集和这个指标建 `Evaluate`，示例设 8 个线程，开进度显示。30:11 为什么什么也没发生？刚才只是造好评分器，还没把程序交给它。

<h3 id="d08" tabindex="-1"><time class="recording">30:16</time>–32:28　现场八：从 11 封到 20 封，究竟改了什么？</h3>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 先检查参照模型"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Evaluate · GPT-5.4 Nano。先检查参照模型" /></figure>
<span lang="en">Evaluate · GPT-5.4 Nano</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>跳转</span><time class="recording">41:04</time><span>实见 41:04.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p40-title">先检查参照模型</h4>
<p>默认模型配 ExtractEvent，测试集 20 封、三项全对的有 20 封，得 100%。结果对象还带每封的记录，便于回查。这里用它做对照，不能由此反推参数量。</p>
</div>
</div>
</div>
</section>

先确认题本身能做，参照模型在这 20 封上全对了。然后选 OpenRouter 上现成的 Gemma 3 12B，它直接用就能做一部分，还留有改进空间。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 只给这个预测器换模型"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：Gemma 3 12B · Before。只给这个预测器换模型" /></figure>
<span lang="en">Gemma 3 12B · Before</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>跳转</span><time class="recording">41:04</time><span>实见 41:04.3</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p41-title">只给这个预测器换模型</h4>
<p>仍是同一个签名和判分函数。给第二个 Predictor 单独指定 Gemma 3 12B，测试得 11/20，即 55%；没有把其他调用一并换掉。</p>
</div>
</div>
</div>
</section>

30:54 开始测，只有 11 封把三项全填对。把原指令打印出来看，就是刚才讨论很久的文档字符串：要求从信里提取事件详情。下面还可以看包含字段说明的完整提示。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 让一个模型为另一个模型改指令"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：GEPA · compile。让一个模型为另一个模型改指令" /></figure>
<span lang="en">GEPA · compile</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p42-title">让一个模型为另一个模型改指令</h4>
<p>编译对象是小模型的抽取器，反思模型用默认的 GPT-5.4 Nano，评分函数提供分数和反馈。代码限制最多 100 次指标调用、8 个线程；这不是 100 封新邮件，也不等于恰好 100 次模型请求。</p>
</div>
</div>
</div>
</section>

31:22，启动 GEPA。算法过两周会专讲，这里只看它多次运行、根据错误反思、再试着改提示。**屏幕上约 0.6 秒不能当耗时基准。** 我为上课缓存好了每次调用；本机第一次跑可能得好几分钟，我会留出大约五分钟。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 同一留出集多对 9 封"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：Gemma 3 12B · After。同一留出集多对 9 封" /></figure>
<span lang="en">Gemma 3 12B · After</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>跳转</span><time class="recording">41:04</time><span>实见 41:04.6</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p43-title">同一留出集多对 9 封</h4>
<p>改指令后是 20/20，从 55% 变成 100%，差 45 个百分点。一封占 5 个百分点。比较的是两次抽取的全匹配率，不能由 20 次成功推出总体错误率为零。</p>
</div>
</div>
</div>
</section>

31:53，看下方的前后对照，小模型这次也全对了。改了什么？只是指令，不是把小模型换回了参照模型。我们在训练部分做优化，最后在那 20 封上看结果。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 别把备用截图当成现场生成的同一份提示"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：Optimized instructions。别把备用截图当成现场生成的同一份提示" /></figure>
<span lang="en">Optimized instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>跳转</span><time class="recording">41:04</time><span>实见 41:04.7</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p44-title">别把备用截图当成现场生成的同一份提示</h4>
<p>截图把日期格式、时间格式、标题、时长和缺省处理写细了；其中缺时区时按 UTC 处理。现场 32:06 的可见文本却要求未给时区时保留无时区时间。第 39 页只比较 HH:MM，两种写法可能同分。</p>
</div>
</div>
</div>
</section>

32:01，原来一句话现在扩成一组说明：输入可能长什么样，怎样处理自然语言日期和上下午，四个输出如何排。你当然可以手写进文档字符串；这里让优化器自己试出了细则。

> **编者核算**　例如 `09:30:00` 和 `09:30:00+00:00` 截到前五个字符都是 `09:30`。这不能证明它们在现实中代表同一时刻。若下游跨时区约会，得另测时间语义。

<h3 id="qa-gepa" tabindex="-1"><time class="recording">32:28</time>–35:40　问答：花了多少词元，为什么还能复现，会不会只学会讨好评分器？</h3>

**同学：** 这次优化花了多少 token？

**Ryan：** 这一次的确切数我不知道。一般可能要把程序跑上几百次，量级可能到百万词元，取决于你设的预算。这笔开销是真的，不过可能只需要离线付一次，后面反复用优化结果。

**33:04，同学：** 这会不会过拟合？是不是把例子放进上下文了？

**Ryan：** 有这种风险。这次得到的提示没有把一组示范问答塞进去，别的 DSPy 优化器确实会做上下文学习。像训练权重一样，训练、开发、测试的分工仍然适用。这里优化器只拿到训练部分，刚才说的 100% 是测试成绩。

**33:50，同学：** 优化结果怎么存？再来一次，提示还会和现在一样吗？

**Ryan：** DSPy 把调用结果缓存到磁盘。输入和超参数都相同时，命中缓存就拿到原来的回答。没保留缓存，重新生成并不确定，连最后得到的提示都可能不同。

**34:21，同学：** 有没有见过优化出来的指令变成一串怪词、偏离原本目标？（原问有缺词。）

**Ryan：** 见过奇怪的东西。以前有人拿我写的优化器做数学，出来的不是乱码，而是一套太空舰长的角色设定，数学成绩还真涨了。（现场笑声。）这大约是两年前，现在少见一些，仍有可能。

**35:07 左右，追问：** 那只用看测试表现，不必在意提示长什么样吗？（后半句不清。）

**Ryan：** 要确认数据和指标量的是你真正在乎的事。在好评测上稳定变好的怪提示，也许就是好提示。评分有漏洞，优化出来的东西却可能分数漂亮、实际不做你要的事。

<details>
<summary>指定阅读延伸：只有最终答案，怎样给中间模块挑示例？</summary>

**这是论文初稿里的另一种优化，不是刚才的 GEPA。** 2023 年 DSPy 初稿 §3.1–3.3 把签名写成输入、输出字段和可选说明。`Predict` 还保存所用模型和示例。`ChainOfThought` 可在原输出前插入解释字段，再交给 `Predict`。第 4 页脚注 4 仍以自由文本为默认，不能拿今天 Notebook 的日期类型倒推早期接口。

例如先改写查询，再根据材料回答。手上只有问题和最终答案，没人标过好查询。§4 的做法是跑教师程序（没指定时可用原程序的零样例版本），记录每步真实输入和输出。整条轨迹通过任务指标，才把其中各模块的局部记录当作各自候选。给改写器的是问题和查询，不是把最终答案塞给每一步。之后可在开发集搜索示例组合，也可微调或组合多个程序投票。

**筛过不表示步步对。** 自拟反例：问北馆哪天开门，找错成南馆，恰好两馆都周二开。答案匹配会放行；再加论文第 6 页的“答案出现在所取材料中”仍会放行。还得检验材料属于哪座馆。

§5–6 用 GSM8K 展示为什么要同时报模型、程序、编译办法和评分规则。200 题训练，300 题开发，约 1,300 题测试，按输出最后一个数值评分。固定 GPT-3.5 和同一 CoT 程序，表 1 的三行如下：

| 提供的示例 | 开发准确率 | 测试准确率 |
|---|---:|---:|
| 从训练集随机取 8 个问答，不带人工推理 | 63.0% | 未报告 |
| 少样例附人工推理 | 78.6% | 72.4% |
| 自动生成并搜索组合，不给人工推理 | 80.3% | 72.9% |

第三行比第二行高 1.7、0.5 个百分点。重点是能够接近人工中间标注，不是凭 0.5 宣告胜负；生成、评分和搜索另花计算。第一行没报测试不等于零。第 9 页还观察到，直接预测程序能把推导写进答案字段，再给数字。取最后一个数的裁判会接受，要求纯数字的下游却未必接受。和只截时间前五位是同一个问题。

</details>

## 工具清单交出去，模型会怎样安排行动？

<h3 id="d09" tabindex="-1"><time class="recording">35:40</time>–38:00　现场九：把“先调哪个工具”交还给模型</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 从固定的模块组合走向自主选动作"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Agents。从固定的模块组合走向自主选动作" /></figure>
<span lang="en">Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p45-title">从固定的模块组合走向自主选动作</h4>
<p>前面 Python 决定先抽取、再选图标，模型只填各自的槽。这里给出任务接口和可用工具，让模型决定完成任务的调用顺序。</p>
</div>
</div>
</div>
</section>

DSPy 讲得比我原计划长了，不过得再看一下横轴最右端。杨老师在第一讲提到的 ReAct，DSPy 已经把它包成模块，下周一还会细讲。这里用的签名是 `request → summary`。我指望它先把请求做完再汇报，模型也这样理解了，但这个约定其实有点含糊。

再把 `tinycal.TOOLS` 交给它。展开就是一组可调用函数，每个都有自己的输入输出。一行构造语句能搭出智能体，因为后面已经有运行循环和工具实现。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 一句请求里其实有两件事"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：ReAct · request → summary。一句请求里其实有两件事" /></figure>
<span lang="en">ReAct · request → summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>跳转</span><time class="recording">41:05</time><span>实见 41:05.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p46-title">一句请求里其实有两件事</h4>
<p>10 月 7 日下午课后和 John 喝 30 分钟咖啡；还要给当周所有课加书本图标。截图摘要列出 5 日与 7 日两节 13:30–14:50 的课，以及 7 日 15:00–15:30 的咖啡。</p>
</div>
</div>
</div>
</section>

37:29 运行。等它完成几次调用，输出就是刚才要求的摘要：改了两节课，还约了咖啡。别停在这段话，我们回到日历去看。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 既核新增，也核原有事件有没有改对"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：tinycal · Coffee with John。既核新增，也核原有事件有没有改对" /></figure>
<span lang="en">tinycal · Coffee with John</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>跳转</span><time class="recording">41:05</time><span>实见 41:05.3</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p47-title">既核新增，也核原有事件有没有改对</h4>
<p>周一和周三的课前都多了书本，周三下课后隔 10 分钟开始喝咖啡。周五的会议仍在。只数总条目能发现新增，却发现不了两节原有课是否都被修改。</p>
</div>
</div>
</div>
</section>

37:51 后切回周视图，能看到图标和咖啡。前面那个工作流只处理单封来信，没为“找出整周的课并逐个更新”写专门路线。

<h3 id="d10" tabindex="-1"><time class="recording">38:00</time>–39:01　现场十：收件箱是提示，还是程序能访问的变量？</h3>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 从长收件箱中找 Gates 楼里的活动"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：RLM · inbox, question。从长收件箱中找 Gates 楼里的活动" /></figure>
<span lang="en">RLM · inbox, question</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>跳转</span><time class="recording">41:05</time><span>实见 41:05.5</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p48-title">从长收件箱中找 Gates 楼里的活动</h4>
<p>把 50 封样本用分隔符接成一个字符串。签名接收收件箱和问题，返回两个字符串列表：事件名和日期；上限 8 轮。示例给出 Wei Zhang 的论文答辩，2026 年 12 月 7 日周一。</p>
</div>
</div>
</div>
</section>

第二讲提过递归语言模型（RLM）。我把所有邮件合起来，问哪些活动在 Gates 楼，分别在哪天。50 封其实还不至于撑满模型上下文；“一百万封”只是让大家想象更长的输入，并没有跑那个规模。38:41 运行，结果里列出这次答辩。关键是，运行环境能把长文本当变量，模型可以在交互式执行环境（REPL）里对变量做操作。

<h3 id="qa-inbox" tabindex="-1"><time class="recording">39:01</time>–40:51　问答：模型真读完了每封信吗？能不能坚持用自己的提示？</h3>

**同学：** 所以整箱邮件到底有没有放进上下文？

**Ryan：** 我刚才把“上下文”用得宽了。模型本身并没有逐封读完。它知道环境里有个 `inbox` 变量，可以用代码访问，比如检索 Gates 这个词。其他例子说的上下文才是模型直接读到的内容。

**同学（39:51）：** 模型是在哪指定的？是不是没写自己的提示，全靠优化器生成？

**Ryan：** 模型在开头就配好了。你完全可以手写提示，我往上翻一下，40:24，看到这段文档字符串了吗？就写在这里。不想用优化器就自己维护，有些任务确实有理由这么选。

**追问：** 先手写再优化呢？

**Ryan：** 那就从你给的版本开始往上改。

> **代码对照**　初始化单元配置默认模型，前面的 Gemma 单独覆盖它。“搜索 Gates”是老师解释可能的做法，投影没有给出能证明具体搜索步骤的完整轨迹。

<h3 id="return-dspy" tabindex="-1"><time class="recording">40:51</time>–42:20　回到投影，刚才的一行代码里藏着什么？</h3>

老师笑说，后面几个库他没这么熟，应该讲得快些。40:58 从 Notebook 切回课件，约 41:01–41:06 很快翻过前面配读的备用页。讲台只拍到投影的一角：问候、大小写、两种事件输出、30/20 切分、55% 和答辩日期都从这里闪过。这是回顾，不是又跑了一遍。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 查不到 Front Row 时，下一步为什么变了？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：ReAct · Thought / Action / Observation。查不到 Front Row 时，下一步为什么变了？" /></figure>
<span lang="en">ReAct · Thought / Action / Observation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">41:08</time></div></header>
<div>
<h4 id="p49-title">查不到 Front Row 时，下一步为什么变了？</h4>
<p>绿色标出可供下一轮用的观察。查 Apple Remote，发现它原来控制 Front Row；直接查这个名字没有命中，候选里却有软件同名项。改查软件条目，才找到除遥控器外还可用键盘功能键。最后一步提交答案。</p>
</div>
</div>
<p class="text-sm text-ink-2">快翻越过本页到 RLM，退至答辩结果再返回；41:28 又从 RLM 回翻至 ReAct。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 长文本留在执行环境，模型按需取片段"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：RLM · prompt as variable。长文本留在执行环境，模型按需取片段" /></figure>
<span lang="en">RLM · prompt as variable</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">41:17</time></div></header>
<div>
<h4 id="p50-title">长文本留在执行环境，模型按需取片段</h4>
<p>图中红叉隔开原始长文本和根模型。先把书作为变量，程序能预览开头、按章节切分，再向右侧两个子调用分别提问。根层收回局部结果并合并，例子提到水壶与戒指。图示是读书，不是上面邮箱的一次真实调用日志。</p>
</div>
</div>
</div>
</section>

> **画面回翻**　41:05.7 先闪过 ReAct，随后是 RLM，又退经 ReAct，回到[答辩输出](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p48)。41:07 左右再进 ReAct，41:17 切到 RLM，41:28 又回到 [ReAct](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p49)。老师要大家记住的是两种不同的机制。

一个是分析当前情况、发出动作、接收观察，下一步再据此决定。另一个是把提示作为变量，允许模型写程序去处理它。前者第一讲提过，下周一还会讲；后者可以回看第二讲。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 四个层次别混用"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：DSPy Summary。四个层次别混用" /></figure>
<span lang="en">DSPy Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">41:31</time></div></header>
<div>
<h4 id="p51-title">四个层次别混用</h4>
<p>签名管输入输出；Predict、ChainOfThought、BestOfN 等模块决定怎样履约；有数据和指标才谈优化提示或权重；ReAct、RLM 等模块让执行过程自己选择部分动作。</p>
</div>
</div>
<p class="text-sm text-ink-2">41:28 再回 ReAct，41:31 到总结。</p>
</div>
</section>

BestOfN 今天没演示，感兴趣可以读文档。刚才做的是提示优化；真能访问模型权重，还有改权重的办法。

**42:06，同学：** 优化器用的又是哪一个模型？

**Ryan：** 由你指定教师模型。这个例子用 GPT-5.4 Nano 做反思。现在我们换到 LangGraph。

## LangGraph：谁更新状态，谁决定下一站？

<h3 id="graph" tabindex="-1"><time class="recording">42:20</time>–43:55　同一封信，怎样改画成有状态的图？</h3>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 把执行路线放到台面上"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：LangGraph。把执行路线放到台面上" /></figure>
<span lang="en">LangGraph</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">42:21</time></div></header>
<div>
<h4 id="p52-title">把执行路线放到台面上</h4>
<p>这一段要把同一份需求换一种表示。先定义共享状态，明确哪个函数可以更新它，最后把路径和分支画出来。</p>
</div>
</div>
<p class="text-sm text-ink-2">42:04 讲台已出现 LangGraph 标志，但口头还在答 DSPy 的教师模型问题，42:21 才是完整标志。</p>
</div>
</section>

Ryan 把 LangGraph 放在 DSPy 和稍后那些编排工具之间。先想一个全图共用的工作区。字段可以事先定好，运行中各步改变的是它们的值。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 蓝色工作区：这条任务记住什么？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：Outline of a LangGraph Workflow · State。蓝色工作区：这条任务记住什么？" /></figure>
<span lang="en">Outline of a LangGraph Workflow · State</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">42:24</time></div></header>
<div>
<h4 id="p53-title">蓝色工作区：这条任务记住什么？</h4>
<p>蓝框代表可由各步读写的同一份状态。读邮件时，原文先到，抽取详情稍后才有；不用让每一步都重新猜原文里写了什么。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 先把入口和出口钉住"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Start / End。先把入口和出口钉住" /></figure>
<span lang="en">Start / End</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">42:50</time></div></header>
<div>
<h4 id="p54-title">先把入口和出口钉住</h4>
<p>左右两个黑点标出从哪里开始、在哪里停。它们是图的控制边界，不需要为这两个点各调用一次模型。</p>
</div>
</div>
<p class="text-sm text-ink-2">42:49 开始淡入黑点，42:50 清晰。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 三个红点：每一步读写哪些字段？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Nodes。三个红点：每一步读写哪些字段？" /></figure>
<span lang="en">Nodes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">42:54</time></div></header>
<div>
<h4 id="p55-title">三个红点：每一步读写哪些字段？</h4>
<p>从蓝框指向红点的线提示节点可以访问共享状态。节点是函数，可以读原文、算出详情，只提交自己负责的更新。红点本身还没规定谁先跑。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 实线和虚线回答“接下来去哪儿”"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Edges · Conditional。实线和虚线回答“接下来去哪儿”" /></figure>
<span lang="en">Edges · Conditional</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">43:13</time></div></header>
<div>
<h4 id="p56-title">实线和虚线回答“接下来去哪儿”</h4>
<p>起点连到左上、左下两个点；上路实线接右上再结束。左下有两条虚线，可以交给右上，也可以直接结束。条件落在虚线处分流，不要把两条起始实线也读成二选一。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 去掉图下注释，沿下路走一遍"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Outline of a LangGraph Workflow。去掉图下注释，沿下路走一遍" /></figure>
<span lang="en">Outline of a LangGraph Workflow</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">43:35</time></div></header>
<div>
<h4 id="p57-title">去掉图下注释，沿下路走一遍</h4>
<p>图没有换拓扑。到左下点后，若当前信息足够就走向右上，否则直接到黑色终点。这是给分支赋予的一种解释，图上还没写实际条件。</p>
</div>
</div>
<p class="text-sm text-ink-2">43:35 可见无图下注释的版本，43:36 已切到模型与工具循环。</p>
</div>
</section>

43:18，老师改用光标，让看录像的同学也能跟着指向看。先到一个点，然后根据此刻掌握的信息，决定送去另一个点，还是到此为止。边管的是流程，不是把整封信一截一截从箭头上传过去。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 把分支折回来，就能多次调用工具"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：Outline of a LangGraph Agent。把分支折回来，就能多次调用工具" /></figure>
<span lang="en">Outline of a LangGraph Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">43:36</time></div></header>
<div>
<h4 id="p58-title">把分支折回来，就能多次调用工具</h4>
<p>状态可以是消息历史。入口先到模型；需要动作时走到工具，工具结果回到模型；不需要下一次动作才走向结束。回到同一节点时历史多了一次观察，不能当成原样重问。</p>
</div>
</div>
</div>
</section>

这就是一个很小的智能体图。要用几轮不必在图上展开几份代码，模型和工具来回走就行。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 照原需求重写，不另换题"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：Live Programming Demo。照原需求重写，不另换题" /></figure>
<span lang="en">Live Programming Demo</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">43:50</time></div></header>
<div>
<h4 id="p59-title">照原需求重写，不另换题</h4>
<p>这次仍处理邮件和日历。对比时保留相同的字段与外部工具，留意分支、结果以及控制流程换到了什么位置。</p>
</div>
</div>
<p class="text-sm text-ink-2">43:50 整页过场，43:56 附近切回电脑桌面。</p>
</div>
</section>

<h3 id="d11" tabindex="-1"><time class="recording">43:55</time>–46:22　现场十一：为什么一个只返回 details 的节点不会丢掉邮件？</h3>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 先造一条没有岔路的图"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：Building the Graph。先造一条没有岔路的图" /></figure>
<span lang="en">Building the Graph</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p60-title">先造一条没有岔路的图</h4>
<p>先停在抽取，不写日历。这样可以分别检查模型输出是不是结构化对象、更新后原邮件还在不在。</p>
</div>
</div>
</div>
</section>

44:04，回到 Notebook。我还会用 Temporal 再做一遍，不想每换个库都要重新理解一个业务。这次照样需要结构化输出。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 用 Pydantic 描述事件详情"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：Structured I/O。用 Pydantic 描述事件详情" /></figure>
<span lang="en">Structured I/O</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><span>跳转</span><time class="recording">54:35</time><span>实见 54:35.4</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p61-title">用 Pydantic 描述事件详情</h4>
<p>类声明事件短名、日期、开始和持续分钟数，字段可取空值。把类型交给 LangChain 模型包装器的 <code>with_structured_output</code>，用来约束模型返回。备用代码类名为 ExtractEvent，现场与配套仓库用 EventDetails。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 输入和抽取结果分开存"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：State · TypedDict。输入和抽取结果分开存" /></figure>
<span lang="en">State · TypedDict</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><span>跳转</span><time class="recording">54:35</time><span>实见 54:35.6</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p62-title">输入和抽取结果分开存</h4>
<p>共享状态中 email 保存原文，details 保存事件对象或空值。启动时传入的可以只有 email；后面示例并没有要求使用者预填答案。</p>
</div>
</div>
</div>
</section>

44:49，先定义 `State`。整个图共用这两个字段。接着定义一个接受状态、交回状态更新的函数。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 只返回发生改变的那部分"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：Node · extract。只返回发生改变的那部分" /></figure>
<span lang="en">Node · extract</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p63-title">只返回发生改变的那部分</h4>
<p>读 <code>state["email"]</code>，调用抽取器，把结果放到一个仅含 details 键的字典里。引擎合入这份更新，没提到的 email 留下。这里既没有添加事件，也没有清空其他字段。</p>
</div>
</div>
</div>
</section>

45:18，引擎看到你只动了 `details`，只更新这一项。接下来要把函数注册为图上的点，再给它规定前后关系。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 两条边，只有一条路线"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：StateGraph · compile。两条边，只有一条路线" /></figure>
<span lang="en">StateGraph · compile</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><span>跳转</span><time class="recording">54:40</time><span>实见 54:40.9</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p64-title">两条边，只有一条路线</h4>
<p>构造 StateGraph，注册名为 extract 的节点，加上 START 到 extract、extract 到 END 两条边。编译后能画图也能调用；图中没有任何虚线和回边。</p>
</div>
</div>
</div>
</section>

45:45，老师把编好的图显示出来。每封信都必经同一个抽取点，做完就停。这个 `compile` 把路线构造成可执行图，不是刚才 GEPA 那种用训练样本找新提示。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 最终取回的是状态，不只是一段答案"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Graph · invoke。最终取回的是状态，不只是一段答案" /></figure>
<span lang="en">Graph · invoke</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p65-title">最终取回的是状态，不只是一段答案</h4>
<p>把周五上午十点的例子传给 invoke。返回值里既有原邮件，也有会议名、2026-10-09 和 10:00 等详情。只运行到这里，日历上不会多一条记录。</p>
</div>
</div>
</div>
</section>

45:59，输入还是上一段那封会议邮件。46:05 后可以把输出两行对着看，`email` 没丢，`details` 是新增的。我这里讲得快，有什么问题？我更熟 DSPy，LangGraph 也尽力答。

<h3 id="qa-graph" tabindex="-1"><time class="recording">46:22</time>–47:51　问答：画图的代价换来了什么？最终用户也要画吗？</h3>

**同学：** 怎么让一条边带条件？

**Ryan：** 正好是下一步，这个过渡很好。还有别的问题吗？

**同学：** 用这种格式表示，到底有什么特别的用处？

**Ryan：** 重点在编排。比如可以把重试放在某个节点，观察执行也容易些。很多问题用状态机想很自然，还可以考虑把不同节点分配到不同机器。这里说的是这种组织方式的好处，刚才的单节点例子没有演示分布式执行。

**同学（47:07）：** 图是 LangGraph 替用户生成的，还是用户必须自己输入？

**Ryan：** 写程序的人要把节点、边这些都定出来。你说的用户是工程师，还是用这个智能体的人？

**同学：** 后者。

**Ryan：** 那他不用碰图，给出输入，让建好的图去跑就行。

<h3 id="d12" tabindex="-1"><time class="recording">47:51</time>–50:05　现场十二：加一条条件边，牙医预约和额度通知会走哪边？</h3>

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 抽取得到东西，不等于能继续写"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：Conditional Edges and Workflows。抽取得到东西，不等于能继续写" /></figure>
<span lang="en">Conditional Edges and Workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p66-title">抽取得到东西，不等于能继续写</h4>
<p>之前固定的出口要换成选择：有足够信息才进入写入路径。分支点设在抽取之后，因为那时判断需要的字段才到齐。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 在旧状态上增加两个位置"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：CalendarState。在旧状态上增加两个位置" /></figure>
<span lang="en">CalendarState</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p67-title">在旧状态上增加两个位置</h4>
<p>保留原文和详情，再加 emoji、status。前者供写日历用，后者表达已完成写入。字段出现在声明里，不表示提前退出也会自动填出状态。</p>
</div>
</div>
</div>
</section>

把原来的抽取节点留下，再建两个节点。一个只调模型，让它按事件名回答一个合适的图标；另一个才动日历。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 一个生成，另一个执行"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：Nodes · pick_emoji / add_to_calendar。一个生成，另一个执行" /></figure>
<span lang="en">Nodes · pick_emoji / add_to_calendar</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><span>跳转</span><time class="recording">54:41</time><span>实见 54:41.5</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p68-title">一个生成，另一个执行</h4>
<p>前者只更新图标，后者把详情和图标传给 tinycal，调用返回后再写成功状态。与第 32 页不同，图里没有把 add_event 返回的完整事件字典保存为一个独立状态字段。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 路由函数交回的是下一个节点名"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：Conditional Edge · route。路由函数交回的是下一个节点名" /></figure>
<span lang="en">Conditional Edge · route</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p69-title">路由函数交回的是下一个节点名</h4>
<p>从状态中取详情。名称、日期、开始时刻都有值就返回 pick_emoji，否则返回 END。时长仍非必需。此处检查字段的真值；第 32 页的 Python 分支显式检查 None，空字符串就可能使两者表现不同。</p>
</div>
</div>
</div>
</section>

48:23，条件边其实就是一个函数，输入状态，返回要去哪儿。原来写在 `forward` 里的判断现在移到了 `route`。它不是又一个叫模型来判断的节点。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 一端无条件，两条可能的出口"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：Graph · add_conditional_edges。一端无条件，两条可能的出口" /></figure>
<span lang="en">Graph · add_conditional_edges</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><span>跳转</span><time class="recording">54:41</time><span>实见 54:41.8</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p70-title">一端无条件，两条可能的出口</h4>
<p>先注册抽取、选图标、加日历。入口固定连抽取，在抽取之后挂 route：沿虚线直接结束，或沿另一条虚线到选图标。选完到写入、写完到终点都是实线。</p>
</div>
</div>
</div>
</section>

49:31，把状态机画出来：不管怎样都先抽。此后可能再也不经过模型，也可能选完图标再写日历。49:47，试第一封：10 月 7 日周三上午 11 点确认牙医预约。等返回结果，切回周视图核对。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 同一张图，两个状态的形状不同"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：Graph · Two invocations。同一张图，两个状态的形状不同" /></figure>
<span lang="en">Graph · Two invocations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">54:42</time><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p71-title">同一张图，两个状态的形状不同</h4>
<p>上面一封有约诊名称、日期和开始时间，后面还有图标及写入成功状态。下面是 OpenRouter 额度到账通知，备用输出的四个详情字段都是空的，后面没有图标和成功状态。注意：现场这封通知的名称字段并不空。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 确定改变的是周三上午"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：tinycal · Dentist Appointment。确定改变的是周三上午" /></figure>
<span lang="en">tinycal · Dentist Appointment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><span>跳转</span><time class="recording">54:42</time><span>实见 54:42.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p72-title">确定改变的是周三上午</h4>
<p>10 月 7 日新增 11:00–12:00 的牙医预约。下午原来的课程和 15:00–15:30 的咖啡没有移位；另两天原有的课和会议也还在。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-compare" tabindex="-1"><time class="recording">50:05</time>–51:11　问答：有图就更擅长管理上下文吗？</h3>

**同学：** LangGraph 和 DSPy 最主要的区别是什么？图是不是让它更会管理上下文？

**Ryan：** 我不会这么划分。有人喜欢用普通 Python 控制流程、想优化提示，就来用 DSPy；LangGraph 的着力点是把控制路线组织成能稳定运行的图。完全可以在 LangGraph 的一个节点里调用 DSPy。两者能解决相似问题，要看哪一层需要帮忙，也有个人习惯的成分。

**同学：** LangGraph 也有优化器吗？

**Ryan：** 据我所知没有，但这点我不敢说得太死。

<h3 id="d13" tabindex="-1"><time class="recording">51:11</time>–51:25　现场十三：抽到了一个名字，为什么日历没变？</h3>

这次输入的是 OpenRouter 额度到账、请查收的通知。**51:19 结果出现：** 现场模型确实给它起了一个名字 `Open Router Credits Arrival`，但日期、开始和时长都是 `None`，状态停在详情，没有进入添加日历的路径。

> **与第 71 页对读**　备用图里连名字都没有，两条轨迹都没写。若误把路由条件改成“有名字就写”，拿备用图做测试还会通过，现场这封邮件却会走错。这就是为何要看分支实际读了哪几个字段。

<h3 id="d14" tabindex="-1"><time class="recording">51:25</time>–52:32　现场十四：把刚才的咖啡往后挪半小时</h3>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 把路由权放回模型"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：Agents。把路由权放回模型" /></figure>
<span lang="en">Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p73-title">把路由权放回模型</h4>
<p>这次用户要改已有约会，不是再读一封邮件。应该识别旧事件，修改它，再核对新时段。按固定流程新增一条会把原预约留在原地。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 两行构造语句背后的循环"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：create_agent · model / tools。两行构造语句背后的循环" /></figure>
<span lang="en">create_agent · model / tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p74-title">两行构造语句背后的循环</h4>
<p>从 langchain.agents 取 create_agent，传入模型和同一组 tinycal 工具。图从开始进入 model，可转到 tools 再回 model，也可以结束。这是上层提供的现成图，不是要求终端用户手画图。</p>
</div>
</div>
</div>
</section>

LangChain 和 LangGraph 彼此关联。老师说他理解底层做的事类似 ReAct，并没有当场核查逐行实现。52:01，离下课只有一小会儿就要喝咖啡了，我想歇口气。请把和 John 约的那次往后推半小时。

52:10 运行。输出不再只是两个详情字段，而是一串消息。能看到用户请求、模型消息、工具返回的当天条目，又有模型和工具消息，最后才是改期的答复。还得看它真改了没有。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 起止都后移，不把半小时加成一小时"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：Move coffee · 30 minutes later。起止都后移，不把半小时加成一小时" /></figure>
<span lang="en">Move coffee · 30 minutes later</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><span>跳转</span><time class="recording">54:42</time><span>实见 54:42.6</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p75-title">起止都后移，不把半小时加成一小时</h4>
<p>改前 15:00–15:30；改后 15:30–16:00。周三仍只有一个咖啡条目，上午的牙医预约和 13:30 的课都在。判断改期要查旧时段和新时段，不能只搜标题。</p>
</div>
</div>
</div>
</section>

52:21，周三的日历显示下午三点半到四点。把上一次 DSPy 写入作为这次 LangGraph 操作的起点，两套代码动的是同一个应用。

<h3 id="qa-batch" tabindex="-1"><time class="recording">52:32</time>–54:27　问答：上大量数据、换模型、改变智能体循环，该怎么选？</h3>

**同学：** （开头较轻，按后面完整提问整理。）如果要大批处理数据，又需要输出格式一致，会选哪个？

**Ryan：** 结构化输出两个都能做，不是最有区分度的优势。如果难处在大图的分布式、并行调度，会考虑 LangGraph；还想优化提示，完全能在里面用 DSPy。

**同学（53:33）：** 在图里也能用思维链吗？不同节点能不能分配不同模型？

**Ryan：** 第一件事我认为能做，现在想不起具体写法。第二件可以明确答：节点内部就是自由编写的代码，换模型甚至组合几个模型都行。

**同学（54:04）：** LangChain 创建的智能体只能是模型和工具的循环吗，能不能加别的结构？

**Ryan：** 我想可以。印象里有个叫 Deep Agents 的包，可能更适合这个需求，细节我不熟。

> **阅读对照**　LangGraph 的概览把底层状态编排、上层 LangChain 智能体循环、具有计划和上下文管理等能力的 Deep Agents 分开介绍。能自己定义更大的图，不表示任一高层封装都暴露所有修改点。

<h3 id="return-graph" tabindex="-1"><time class="recording">54:27</time>–55:36　回翻：两种程序，究竟是谁定了路线？</h3>

回课件时投影一角先闪过结构化输出，停在状态定义片段，又快速越过建图、两封信的返回值和日历。54:42.7 左右从 LangGraph 总结翻到两库小结，随即回退，经日历再回总结。没有重跑程序。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 分清状态、节点和边"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：LangGraph Summary。分清状态、节点和边" /></figure>
<span lang="en">LangGraph Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">54:45</time></div></header>
<div>
<h4 id="p76-title">分清状态、节点和边</h4>
<p>状态是共享工作区，节点读取并提交更新，边指定接续方式，条件边让一次运行只走需要的路。页上提到的 create_agent 是现成入口；示例实际从 LangChain 导入，生成的智能体可按图查看。</p>
</div>
</div>
</div>
</section>

54:43 起，记住最小的三件事：改什么，谁改，改完往哪里走。给边加条件，就能把程序中的决策点显式画出来。

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 签名关心这一步，图关心步与步之间"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：Workflows · Recap。签名关心这一步，图关心步与步之间" /></figure>
<span lang="en">Workflows · Recap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">54:58</time></div></header>
<div>
<h4 id="p77-title">签名关心这一步，图关心步与步之间</h4>
<p>模型、工具和程序逻辑共同组成工作流。DSPy 的签名与模块可以成为 LangGraph 的节点。旁边还列 LlamaIndex、CrewAI 等标识，课堂没有用同一个任务评测这些库。</p>
</div>
</div>
<p class="text-sm text-ink-2">54:42.9 提前闪现，退回到日历与上一页后，54:58 再次展开。</p>
</div>
</section>

同一个问题能用两个库做，也能组合着做。什么时候由模型做决定，这件事仍然由设计程序的人先定好。DSPy 用优化器把改进过程写得很明确；就算你一个字一个字手工改，数据和评测一样少不了。

## 从会写程序到会挑运行框架

<h3 id="harness" tabindex="-1"><time class="recording">55:36</time>–57:01　把同一模型放进不同运行框架，什么会变？</h3>

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 第三段：拆开已经装好的智能体"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：Open Source Agent Harnesses。第三段：拆开已经装好的智能体" /></figure>
<span lang="en">Open Source Agent Harnesses</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">55:37</time></div></header>
<div>
<h4 id="p78-title">第三段：拆开已经装好的智能体</h4>
<p>从亲自连接节点，转到阅读一套现成的工具、上下文和执行规则。这里把围绕模型工作的这套软件叫运行框架（harness）。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 定位针向右，移动的是决策权"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：Framework Landscape · Agent。定位针向右，移动的是决策权" /></figure>
<span lang="en">Framework Landscape · Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">55:44</time></div></header>
<div>
<h4 id="p79-title">定位针向右，移动的是决策权</h4>
<p>红框圈住 SWE-agent、OpenHands 所在区域。接口可能很简洁，内部却得反复执行动作并把结果送回模型；这部分不是再选一家模型 API。</p>
</div>
</div>
<p class="text-sm text-ink-2">55:44 先出现定位针，55:46 右侧红框已清楚。</p>
</div>
</section>

这段只是快速看几种方案。回忆第一讲的示意图：负责规划推理的部分、记忆、工具，都得围着语言模型配合起来。

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 把环境和围绕模型的代码分开"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：What is an Agent Harness?。把环境和围绕模型的代码分开" /></figure>
<span lang="en">What is an Agent Harness?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">55:52</time></div></header>
<div>
<h4 id="p80-title">把环境和围绕模型的代码分开</h4>
<p>图左上方的规划和记忆汇入语言模型核心，工具包括检索、计算、代码和读写记忆；输出的动作可调用工具、与人互动。右边的桌面、浏览器、数据库等外部世界接收动作，观察沿反方向回来。红框圈出智能体侧。</p>
</div>
</div>
<p class="text-sm text-ink-2">55:52 先给结构，56:02 添上红框，把外部环境留在框外。</p>
</div>
</section>

老师先按图把外部世界排除，再说得更具体些：比较 harness 的时候，看的是为了让语言模型能工作，在它周围搭了什么。

> **编者对照**　以日历为例，选择哪一个函数、怎样把返回值送回来是这边的事，事件在应用里是什么样是那边的事。

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 同一返回值，下轮给模型看多少？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：What differentiates Agent Harnesses?。同一返回值，下轮给模型看多少？" /></figure>
<span lang="en">What differentiates Agent Harnesses?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">56:18</time></div></header>
<div>
<h4 id="p81-title">同一返回值，下轮给模型看多少？</h4>
<p>工具清单、记忆、上下文管理、执行方式都是可改的。权衡不只看成功率，还看花费、等待时间、用户有多少控制权；不同使用环境不一定选相同的点。</p>
</div>
</div>
</div>
</section>

工具怎么执行，工具跑完以后又怎么进入下一轮上下文，都是设计选择。像 Claude Code，用户怎么跟它交互很要紧；专门用来独立解题的系统，未必同样重视用户一直参与。

<h3 id="shells" tabindex="-1"><time class="recording">57:01</time>–59:34　保留聊天记录，等于保留执行现场吗？</h3>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 消息一直加，命令环境却重新起"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：mini-SWE-agent。消息一直加，命令环境却重新起" /></figure>
<span lang="en">mini-SWE-agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">57:02</time></div></header>
<div>
<h4 id="p82-title">消息一直加，命令环境却重新起</h4>
<p>课件版本只给 bash。读文件、调工具、拿到输出，都往线性消息序列末尾加。每个动作单独用 subprocess.run 启动，不维持同一交互式 shell。新进程与磁盘文件是否保留是两个问题。</p>
</div>
</div>
</div>
</section>

想象聊天窗口每轮都往下接。这是它的记忆办法，很简单。但命令不是一直接着同一个终端写的，每次都新起执行。少管一套长驻会话状态，在 Docker 之类环境里做评测就能少处理一些麻烦。

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 把事件保存下来，再组装上下文"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：OpenHands。把事件保存下来，再组装上下文" /></figure>
<span lang="en">OpenHands</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">58:01</time></div></header>
<div>
<h4 id="p83-title">把事件保存下来，再组装上下文</h4>
<p>每一步作为事件单独存一份 JSON；送入模型的消息可以每轮由事件重建。tmux 会话保留工作目录、环境变量和虚拟环境。课件例子还设停滞检测：同一动作和结果重复 4 次就终止。</p>
</div>
</div>
</div>
</section>

OpenHands 反过来维护持续存在的终端。与此同时，它不是把一串消息直接越叠越高，而是有一整套事件记录可供查找、重新组合。卡住的时候也有让自己停下来的办法。

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 工具少，历史却能分叉"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：Pi Agent。工具少，历史却能分叉" /></figure>
<span lang="en">Pi Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">58:31</time></div></header>
<div>
<h4 id="p84-title">工具少，历史却能分叉</h4>
<p>图上版本有读、写、编辑和 bash 四种工具，系统提示少于 1,000 个词元。历史是树，可以从旧消息另走一支。没有独立权限系统，继承启动时权限；也没专门的计划模式或子智能体工具。</p>
</div>
</div>
</div>
</section>

Pi 也很精简，却没有选线性历史。能不能退回过去的某一点，从那里分叉，是另一个独立的设计维度。

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 不等新消息也会醒来"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：OpenClaw。不等新消息也会醒来" /></figure>
<span lang="en">OpenClaw</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">58:45</time></div></header>
<div>
<h4 id="p85-title">不等新消息也会醒来</h4>
<p>按这份课件描述，每 30 分钟触发一次心跳，可以选择不回复。常驻网关管理各聊天渠道；AGENTS、SOUL、IDENTITY、USER、MEMORY 等 Markdown 文件提供身份和背景，凌晨 3 点的作业把当日笔记中值得保留的部分转入长期记忆。</p>
</div>
</div>
<p class="text-sm text-ink-2">58:44 画面中两页重叠，58:45 可以看清 OpenClaw。</p>
</div>
</section>

这类应用连 AI 工程圈外的人也会装到自己的机器上。定时回到主进程、从文件里拼出身份、夜间整理记忆，是有意挑出来的一组行为。前面这几种没有唯一正确答案。问题在于，你的选择究竟能把成本和成功率改动多少？

<h3 id="harness-tax" tabindex="-1"><time class="recording">59:34</time>–1:01:25　换外壳和换模型，能从同一张榜上分开吗？</h3>

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 横着读费用和成功率，纵着比同一模型"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：Terminal-Bench 2 · Same model。横着读费用和成功率，纵着比同一模型" /></figure>
<span lang="en">Terminal-Bench 2 · Same model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">59:33</time></div></header>
<div>
<h4 id="p86-title">横着读费用和成功率，纵着比同一模型</h4>
<p>左图每次运行的美元成本，短更便宜；右图成功率，长更好。灰、紫、橙分别是 Pi、Codex、Claude Code，绿框标组内最小成本或最高成功率。下面每格依次写美元和百分比。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">Claude 模型</th><th scope="col">Pi</th><th scope="col">Codex</th><th scope="col">Claude Code</th></tr></thead>
<tbody>
<tr><td>Fable 5</td><td>1.08 · 71.1%</td><td>0.98 · 72.2%</td><td>1.55 · 75.6%</td></tr>
<tr><td>Opus 4.8</td><td>0.76 · 72.2%</td><td>0.85 · 72.2%</td><td>0.90 · 68.9%</td></tr>
<tr><td>Sonnet 4.6</td><td>0.61 · 65.6%</td><td>0.55 · 63.3%</td><td>0.67 · 62.2%</td></tr>
<tr><td>Haiku 4.5</td><td>0.25 · 47.8%</td><td>0.21 · 31.1%</td><td>0.25 · 41.1%</td></tr>
</tbody>
</table>
<p><strong>读图：</strong>固定 Opus，Pi 与 Codex 的成功率相同，前者每次少花 0.09 美元。固定 Fable，成功率最高的却是最贵的一条。图中带误差线，不能把每一处小差别都当成稳定优势。</p>
</div>
</section>

这张图第二讲似乎已经见过。Terminal-Bench 考的是在终端环境完成任务，同一个模型换 Pi、Codex 或 Claude Code，成功率就可能变化。模型之外这一层也值得拿来比较和优化。

> **指定阅读补充**　Arena 的 HarnessTax 还测了 SWE-bench Lite。文章强调，跨多个模型看，成本变化往往比平均成功率变化更突出；单独某一行的差距与跨模型均值不是一回事。两项公开基准也代替不了自己的负载。

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 让另一个程序提出下一版运行框架"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 87：Meta-Harness · Search Loop。让另一个程序提出下一版运行框架" /></figure>
<span lang="en">Meta-Harness · Search Loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">59:58</time></div></header>
<div>
<h4 id="p87-title">让另一个程序提出下一版运行框架</h4>
<p>图按 ①②③ 循环。先读文件系统里的旧代码、执行轨迹和分数，提出新的框架代码；再配上模型，在任务集上评测；把提案、执行记录、分数另存一份，供下一轮查阅。被搜索的是模型周围的程序。</p>
</div>
</div>
</div>
</section>

59:57 起，换到研究设想。假如要一个擅长科学编程的智能体，先布置一套科学任务，再让模型为这些任务写自己的框架。它可能发现缺某种专用工具，于是把工具也设计进去。这是举例，不是下一张图实测的领域。

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 先看横轴：左边在搜索，右边在比通过率"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 88：Meta-Harness · Search and pass rate。先看横轴：左边在搜索，右边在比通过率" /></figure>
<span lang="en">Meta-Harness · Search and pass rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">1:00:30</time></div></header>
<div>
<h4 id="p88-title">先看横轴：左边在搜索，右边在比通过率</h4>
<p>左图是文本分类。横轴为评了多少个候选，纵轴为迄今最高成绩，不是每次都提高。红线第 4 次已追上次优方法最终水平，之后到约 57%；另列 TTT-Discover、OpenEvolve、ACE 及少样例、零样例参照。</p>
</div>
</div>
<p>右图是另一项 TerminalBench-2 比较。纵轴从 20% 起，不从零起。按原图的 Haiku 4.5 设置，红色自动优化版为 37.6%；蓝色手写组 Goose 35.5%、Terminus-KIRA 33.7%、Mini-SWE-Agent 29.8%、Terminus-2 28.3%、Claude Code 27.5%。这是本图的比较范围；不要拿第 86 页同名组合的 41.1% 直接续排。</p>
</div>
</section>

老师对这个比较有保留。专门看过这类终端任务、以做好它们为目标的设计，和面向各种问题的通用产品，优化目标不一样。结果说明可以朝某个评测方向改进，不能就此宣布在所有问题上都领先。

<section class="lecture-slide rag-ppt" id="p89" aria-labelledby="p89-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p89-original" title="英文课件第 89 页 · 设计决策留给自己实验"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p89.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 89：Bringing it together。设计决策留给自己实验" /></figure>
<span lang="en">Bringing it together</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=89" title="查看英文课件第 89 页（PDF，新标签页）">PPT 89</a><time class="recording">1:00:56</time></div></header>
<div>
<h4 id="p89-title">设计决策留给自己实验</h4>
<p>课程让大家通过实践选择工具、记忆和上下文组织。没有要求复制某一个成品的全部选择，重点是知道自己在哪一处做了什么取舍。</p>
</div>
</div>
</div>
</section>

第一次作业就是搭这样的运行框架。即使题目已经要求提供一些工具，你还要决定怎么组织上下文、怎样处理记忆。也许有人会从这里做出下一款大家都在用的工具。

<h3 id="qa-subscription" tabindex="-1"><time class="recording">1:01:25</time>–1:02:18　问答：订阅额度能否代替逐次付费的 API？</h3>

**同学：** 有没有框架能使用现成的订阅额度，比如 Claude 的订阅，而不是逐次付 API 费？（开头有缺词。）

**Ryan：** 自家的 Claude Code 是一个直观例子。至于第三方开放框架，有人做过类似的事，但未必符合提供方条款。先看订阅允许什么，不要把两种使用权当成天然互通。

## Temporal：故障之后还能不能继续？

<h3 id="durable" tabindex="-1"><time class="recording">1:02:18</time>–1:03:21　一条任务越跑越久，谁保证它能接着走？</h3>

<section class="lecture-slide rag-ppt" id="p90" aria-labelledby="p90-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p90-original" title="英文课件第 90 页 · 第四段：编排与遥测"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p90.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 90：Orchestration and Telemetry。第四段：编排与遥测" /></figure>
<span lang="en">Orchestration and Telemetry</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=90" title="查看英文课件第 90 页（PDF，新标签页）">PPT 90</a><time class="recording">1:02:19</time></div></header>
<div>
<h4 id="p90-title">第四段：编排与遥测</h4>
<p>前面规定正常情况下走哪一步。现在要问执行者失联之后怎么办，以及事后怎样知道跑到了哪里。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:01:26 左右，问订阅问题时投影已露出分节线，1:02:19 才见完整标题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p91" aria-labelledby="p91-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p91-original" title="英文课件第 91 页 · 红框移到工具地图的上沿"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p91.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 91：Framework Landscape · Reliability / Observability。红框移到工具地图的上沿" /></figure>
<span lang="en">Framework Landscape · Reliability / Observability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=91" title="查看英文课件第 91 页（PDF，新标签页）">PPT 91</a><time class="recording">1:02:23</time></div></header>
<div>
<h4 id="p91-title">红框移到工具地图的上沿</h4>
<p>Temporal 负责安排工作、记住进度和恢复。Langfuse、MLflow 等帮助看到内部活动。红框跨过模型、工作流和智能体三类系统，不限于自主循环。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:02:23 先给出上方定位针，1:02:25 上沿红框已完整。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p92" aria-labelledby="p92-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p92-original" title="英文课件第 92 页 · 纵轴是人做这道题需要多久"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p92.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 92：METR · 50% Time Horizon。纵轴是人做这道题需要多久" /></figure>
<span lang="en">METR · 50% Time Horizon</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=92" title="查看英文课件第 92 页（PDF，新标签页）">PPT 92</a><time class="recording">1:02:28</time></div></header>
<div>
<h4 id="p92-title">纵轴是人做这道题需要多久</h4>
<p>横轴为模型发布日期，纵轴是以人的用时衡量的任务长度，选的是对数刻度、50% 成功水平。沿纵轴能读到秒、分钟、小时；点是模型估计值，虚线表示趋势。16 小时以上的斜纹区明确提示当时任务集估计不可靠。</p>
</div>
</div>
</div>
</section>

看清楚，这绝不是每个模型自己跑了多少小时。图问的是：哪种长度的软件任务，模型有大约一半机会完成？随着发布年代推移，这种任务总体越来越长。处理这些任务时，智能体本身也可能运行很久。

<section class="lecture-slide rag-ppt" id="p93" aria-labelledby="p93-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p93-original" title="英文课件第 93 页 · 即便推理全对，机器也可能出故障"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p93.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 93：Long-running processes。即便推理全对，机器也可能出故障" /></figure>
<span lang="en">Long-running processes</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=93" title="查看英文课件第 93 页（PDF，新标签页）">PPT 93</a><time class="recording">1:02:55</time></div></header>
<div>
<h4 id="p93-title">即便推理全对，机器也可能出故障</h4>
<p>任务运行时间拉长，支撑它的基础设施也要可靠。错误、状态和运行记录要能留给排查者，不能只留下最后一句回答。</p>
</div>
</div>
</div>
</section>

如果中间某台机器坏了，就算它本来有能力做出来，整件事也可能失败。长流程出错时能找到日志，这和传统软件工程费过不少力气才学会的经验一样。

<section class="lecture-slide rag-ppt" id="p94" aria-labelledby="p94-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p94-original" title="英文课件第 94 页 · 把进度从某个进程里搬出来"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p94.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 94：Temporal。把进度从某个进程里搬出来" /></figure>
<span lang="en">Temporal</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=94" title="查看英文课件第 94 页（PDF，新标签页）">PPT 94</a><time class="recording">1:03:18</time></div></header>
<div>
<h4 id="p94-title">把进度从某个进程里搬出来</h4>
<p>下面分四层画。不要把运行代码的进程、分派任务的服务端、模型函数和定义顺序的工作流当成同一个东西。</p>
</div>
</div>
</div>
</section>

<h3 id="execution" tabindex="-1"><time class="recording">1:03:21</time>–1:04:00　工作流、活动、执行者、服务器如何分工？</h3>

<section class="lecture-slide rag-ppt" id="p95" aria-labelledby="p95-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p95-original" title="英文课件第 95 页 · 红点：可能失败的工作单元"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p95.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 95：Temporal Execution Model · Activities。红点：可能失败的工作单元" /></figure>
<span lang="en">Temporal Execution Model · Activities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95" title="查看英文课件第 95 页（PDF，新标签页）">PPT 95</a><time class="recording">1:03:22</time></div></header>
<div>
<h4 id="p95-title">红点：可能失败的工作单元</h4>
<p>图左是自己的代码。四个红点表示分别可能出错的活动，比如调一次模型、访问一次外部服务。还没有连线，所以看不出应按什么顺序执行。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p96" aria-labelledby="p96-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p96-original" title="英文课件第 96 页 · 绿色连线：把活动编排起来"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p96.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 96：Workflows。绿色连线：把活动编排起来" /></figure>
<span lang="en">Workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=96" title="查看英文课件第 96 页（PDF，新标签页）">PPT 96</a><time class="recording">1:03:36</time></div></header>
<div>
<h4 id="p96-title">绿色连线：把活动编排起来</h4>
<p>四个点之间加上连接关系。工作流写的是接续逻辑，活动去做真正可能失败的事。图是抽象示意，后面日历例子只有三个主要活动。</p>
</div>
</div>
</div>
</section>

把可单独失败的功能叫 activity，再用 workflow 把这些活动连起来。可是写下函数并不会让它们自己执行，还得有真正去运行代码的进程。

<section class="lecture-slide rag-ppt" id="p97" aria-labelledby="p97-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p97-original" title="英文课件第 97 页 · 执行者在自己的代码这一侧"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p97.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 97：Activity Workers · Workflow Workers。执行者在自己的代码这一侧" /></figure>
<span lang="en">Activity Workers · Workflow Workers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=97" title="查看英文课件第 97 页（PDF，新标签页）">PPT 97</a><time class="recording">1:03:40</time></div></header>
<div>
<h4 id="p97-title">执行者在自己的代码这一侧</h4>
<p>下方两摞分别对应活动与工作流的执行者。它们可以分开部署；图画出两种职责，不是规定每个函数必须独占机器。竖线右侧留给服务器。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:03:40 执行者淡入，1:03:41 已实色。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p98" aria-labelledby="p98-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p98-original" title="英文课件第 98 页 · 服务端管队列和历史，不替你执行模型"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p98.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 98：Task Queue · Execution History &amp; State。服务端管队列和历史，不替你执行模型" /></figure>
<span lang="en">Task Queue · Execution History &amp; State</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=98" title="查看英文课件第 98 页（PDF，新标签页）">PPT 98</a><time class="recording">1:03:51</time></div></header>
<div>
<h4 id="p98-title">服务端管队列和历史，不替你执行模型</h4>
<p>右侧把活动任务和工作流任务交给相应队列。下方的历史与状态连向持久存储。执行者从队列接活，服务记录已经发生的事，后续步骤可据此接上。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:03:50 右侧开始淡入，1:03:51 队列与历史可见。</p>
</div>
</section>

老师用“先派给这个 worker，再派给那个”解释服务器的角色。活动和工作流各自可以有执行者，服务器则按连接关系协调，保存执行历史和状态。

<h3 id="d15" tabindex="-1"><time class="recording">1:04:00</time>–1:06:12　现场十五：一次失败，是重做整封信还是只重试一个活动？</h3>

<section class="lecture-slide rag-ppt" id="p99" aria-labelledby="p99-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p99-original" title="英文课件第 99 页 · 这次以控制台为主"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p99.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 99：Live Programming Demo。这次以控制台为主" /></figure>
<span lang="en">Live Programming Demo</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=99" title="查看英文课件第 99 页（PDF，新标签页）">PPT 99</a><time class="recording">1:04:02</time></div></header>
<div>
<h4 id="p99-title">这次以控制台为主</h4>
<p>标题仍写现场编程，这一段实际上缩短了代码讲解。老师切回 Notebook 启动演示，再到 Temporal 界面看记录。后面逐页拆开的代码与定时实验属于备用材料。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:04:02 是整页过场；1:04:10 切出课件，回到 Notebook。</p>
</div>
</section>

时间不够把 Temporal 逐段讲完了。老师先说恐怕来不及，随后决定至少跑起来看看输出。他接触过不少使用它的工程师，建议课后自己读代码。1:04:20 前后切到第三部分，依次处理持久工作流、失败重试和服务端定时这几组单元。它们仍然在做给日历添事件这件事。

1:04:41，往上翻找本地服务的端口。设置单元里是 `8233`。1:05:01 切过日历，已经能看见散步、组会、答疑，再打开浏览器进控制台。1:05:13，列表里有 **5 条已完成的工作流**：普通的两次、重试的一次，以及一次提醒和它的日历子流程。不是成功加了五条日程。

<section class="lecture-slide rag-ppt" id="p100" aria-labelledby="p100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p100-original" title="英文课件第 100 页 · 先看不中断时怎样走"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p100.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 100：Durable Workflows。先看不中断时怎样走" /></figure>
<span lang="en">Durable Workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=100" title="查看英文课件第 100 页（PDF，新标签页）">PPT 100</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p100-title">先看不中断时怎样走</h4>
<p>这组备用页把三个问题分开：哪些操作可能失败，谁记住调用顺序，谁真正执行代码。外部应用仍是 tinycal。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p101" aria-labelledby="p101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p101-original" title="英文课件第 101 页 · 把不确定性放到活动边界"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p101.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 101：Activities。把不确定性放到活动边界" /></figure>
<span lang="en">Activities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=101" title="查看英文课件第 101 页（PDF，新标签页）">PPT 101</a><span>跳转</span><time class="recording">1:06:21</time><span>实见 1:06:21.8</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p101-title">把不确定性放到活动边界</h4>
<p>抽取活动复用 DSPy，有必填项缺失就返回空；否则交出标题、日期、时分和持续分钟数。第二个活动按题名选图标，第三个调用日历并返回状态。这里把时间截到时分后才递交。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p102" aria-labelledby="p102-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p102-original" title="英文课件第 102 页 · 把顺序写成可重放的决定"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p102.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 102：Workflow · RetryPolicy。把顺序写成可重放的决定" /></figure>
<span lang="en">Workflow · RetryPolicy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=102" title="查看英文课件第 102 页（PDF，新标签页）">PPT 102</a><span>跳转</span><time class="recording">1:06:21</time><span>实见 1:06:21.9</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p102-title">把顺序写成可重放的决定</h4>
<p>先等抽取活动。结果为空就提前结束；否则等图标，再请求写入。每次活动从开始到完成的超时设 1 分钟；重试初始间隔 1 秒，上限 5 次尝试，含第一次。工作流根据历史重走决策，不能在决策里随意再调模型。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p103" aria-labelledby="p103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p103-original" title="英文课件第 103 页 · 一名执行者可以注册多种工作"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p103.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 103：Worker · calendar。一名执行者可以注册多种工作" /></figure>
<span lang="en">Worker · calendar</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=103" title="查看英文课件第 103 页（PDF，新标签页）">PPT 103</a><span>跳转</span><time class="recording">1:06:22</time><span>实见 1:06:22.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p103-title">一名执行者可以注册多种工作</h4>
<p>示例把日历工作流与三个活动注册到同一执行者，监听 calendar 队列，活动使用 4 个线程的线程池。启动 worker 的后台任务后才有人从队列取活。线程数不表示每个活动都跑四次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p104" aria-labelledby="p104-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p104-original" title="英文课件第 104 页 · 两条请求要有两个可追查的身份"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p104.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 104：Run it · calendar-1 / calendar-2。两条请求要有两个可追查的身份" /></figure>
<span lang="en">Run it · calendar-1 / calendar-2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=104" title="查看英文课件第 104 页（PDF，新标签页）">PPT 104</a><span>跳转</span><time class="recording">1:06:22</time><span>实见 1:06:22.3</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p104-title">两条请求要有两个可追查的身份</h4>
<p>第一条是 10 月 8 日周四下午三点答疑，返回已添加；第二条是感谢发来的幻灯片，返回没找到事件。两个工作流都能正常完成，只有第一个应执行写入。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p105" aria-labelledby="p105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p105-original" title="英文课件第 105 页 · 检查周四多出来的那一条"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p105.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 105：tinycal · Office hours。检查周四多出来的那一条" /></figure>
<span lang="en">tinycal · Office hours</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=105" title="查看英文课件第 105 页（PDF，新标签页）">PPT 105</a><span>跳转</span><time class="recording">1:06:22</time><span>实见 1:06:22.4</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p105-title">检查周四多出来的那一条</h4>
<p>周四 15:00–16:00 出现答疑，周三的咖啡还在 15:30。第二封信本身不该贡献一个标题为“谢谢”的事件。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p106" aria-labelledby="p106-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p106-original" title="英文课件第 106 页 · 先后次序要沿时间横轴读"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p106.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 106：Timeline · calendar。先后次序要沿时间横轴读" /></figure>
<span lang="en">Timeline · calendar</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=106" title="查看英文课件第 106 页（PDF，新标签页）">PPT 106</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p106-title">先后次序要沿时间横轴读</h4>
<p>下方三段按时间依次是抽取、挑图标、添加。纵向不同轨道并不表示三者并行；下一段的起点在上一段的终点之后。此图是一次快速运行的界面，不代表没缓存时模型也只需毫秒。</p>
</div>
</div>
</div>
</section>

1:05:18，老师换一条特殊记录。比如挑图标的服务时好时坏，回头看 `retry-1`，你会看见它已经抽取过事件，卡住的是中间那一段，最后才写进日历。

<section class="lecture-slide rag-ppt" id="p107" aria-labelledby="p107-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p107-original" title="英文课件第 107 页 · 只让第二步出故障"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p107.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 107：Retries。只让第二步出故障" /></figure>
<span lang="en">Retries</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107" title="查看英文课件第 107 页（PDF，新标签页）">PPT 107</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p107-title">只让第二步出故障</h4>
<p>如果所有步骤都很慢，不容易分辨重试的是谁。这组实验固定工作流，单独替换图标活动，让它有规律地失败。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p108" aria-labelledby="p108-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p108-original" title="英文课件第 108 页 · 第一次和第二次主动报错"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p108.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 108：Flaky activity · attempt。第一次和第二次主动报错" /></figure>
<span lang="en">Flaky activity · attempt</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=108" title="查看英文课件第 108 页（PDF，新标签页）">PPT 108</a><span>跳转</span><time class="recording">1:06:23</time><span>实见 1:06:23.2</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p108-title">第一次和第二次主动报错</h4>
<p>活动仍注册成 select_emoji。读取从 1 开始的 attempt，小于 3 就模拟 503 不可用，第三次才调用原来的选图标模块。这里制造的是活动故障，不是三次让模型重答。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p109" aria-labelledby="p109-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p109-original" title="英文课件第 109 页 · 保持工作流，换队列和活动实现"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p109.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 109：Retry worker · retries。保持工作流，换队列和活动实现" /></figure>
<span lang="en">Retry worker · retries</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=109" title="查看英文课件第 109 页（PDF，新标签页）">PPT 109</a><span>跳转</span><time class="recording">1:06:23</time><span>实见 1:06:23.9</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p109-title">保持工作流，换队列和活动实现</h4>
<p>另一个执行者监听 retries，接收 10 月 6 日周二 09:00 散步 30 分钟的请求。输出依次打印 attempt 1、2、3，随后才是已添加。所以是总共三次尝试，失败后重试两次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p110" aria-labelledby="p110-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p110-original" title="英文课件第 110 页 · 最终只该出现一次散步"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p110.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 110：tinycal · Go for a walk。最终只该出现一次散步" /></figure>
<span lang="en">tinycal · Go for a walk</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=110" title="查看英文课件第 110 页（PDF，新标签页）">PPT 110</a><span>跳转</span><time class="recording">1:06:24</time><span>实见 1:06:24.1</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p110-title">最终只该出现一次散步</h4>
<p>周二栏新增 09:00–09:30 的散步。先前的答疑和咖啡都还在。故障被安排在写入之前，这张图不验证“已写入但回包丢了”时仍能去重。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p111" aria-labelledby="p111-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p111-original" title="英文课件第 111 页 · 时间花在两个端点之间"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p111.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 111：Timeline · 3 × select_emoji。时间花在两个端点之间" /></figure>
<span lang="en">Timeline · 3 × select_emoji</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=111" title="查看英文课件第 111 页（PDF，新标签页）">PPT 111</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p111-title">时间花在两个端点之间</h4>
<p>左端先完成 extract_event，右端才有 add_to_calendar。中间有重试标记和数字 3 的是 select_emoji，横轴以毫秒计，整段约 3 秒。不要把横条宽度当作执行了几次写入。</p>
</div>
</div>
</div>
</section>

> **口述与界面**　老师随口说了“三次重试”和“两秒”。1:05:31 现场卡片显示总时长 **3 秒 85 毫秒**，时间线上挑图标标了 3；1:05:43 展开事件历史，可以看到这个活动成功时是第 3 次尝试。次数以代码与历史合读，两秒不能当整条工作流的计时。

这就是我想展示的两个方面：可以逐条翻时间戳，弄清哪里失败；也有机制在运行期间照策略重试。1:06:00 左右还看了另一条记录。1:06:07 的输入是感谢幻灯片的信，结果是没有事件，横条只有抽取，没有选图标和写日历，界面显示 11 毫秒。这跟长一点的重试轨迹完全不同。

<h3 id="timer" tabindex="-1"><time class="recording">1:06:12</time>–1:06:21　备用实验：等待期间停掉执行者，提醒还在吗？</h3>

讲者决定不逐行过 Temporal 代码，留时间给后面的话题。**以下按课件和配套 Notebook 补读**：现场列表里有提醒父子流程，录像没有在此处逐行演示停机、重启的过程。

<section class="lecture-slide rag-ppt" id="p112" aria-labelledby="p112-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p112-original" title="英文课件第 112 页 · 换一个故障点：不是活动报错，而是暂时没人取任务"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p112.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 112：Server Based Orchestration。换一个故障点：不是活动报错，而是暂时没人取任务" /></figure>
<span lang="en">Server Based Orchestration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=112" title="查看英文课件第 112 页（PDF，新标签页）">PPT 112</a><span>备用 · 投影未核</span></div></header>
<div>
<h4 id="p112-title">换一个故障点：不是活动报错，而是暂时没人取任务</h4>
<p>前一组仍有执行者，只是一个函数会抛错；这一组先完成添加，再让负责等待提醒的执行者离线。要分清工作流状态和进程状态。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p113" aria-labelledby="p113-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p113-original" title="英文课件第 113 页 · 先记日历，再挂一个定时器"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p113.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 113：Server Based Timing · ReminderWorkflow。先记日历，再挂一个定时器" /></figure>
<span lang="en">Server Based Timing · ReminderWorkflow</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=113" title="查看英文课件第 113 页（PDF，新标签页）">PPT 113</a><span>跳转</span><time class="recording">1:06:24</time><span>实见 1:06:24.5</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p113-title">先记日历，再挂一个定时器</h4>
<p>提醒工作流先等待日历子工作流完成，然后使用工作流自己的 sleep，最后才返回提醒文字。计时不是让一个 Python 线程独占着等；例子也没有调用外部通知服务。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p114" aria-labelledby="p114-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p114-original" title="英文课件第 114 页 · 等 20 秒的流程，第 10 秒停执行者"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p114.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 114：Stop the worker。等 20 秒的流程，第 10 秒停执行者" /></figure>
<span lang="en">Stop the worker</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=114" title="查看英文课件第 114 页（PDF，新标签页）">PPT 114</a><span>跳转</span><time class="recording">1:06:24</time><span>实见 1:06:24.7</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p114-title">等 20 秒的流程，第 10 秒停执行者</h4>
<p>输入是周四 10 月 8 日 11 点开一小时组会，提醒等待参数为 20 秒。客户端启动流程后另等 10 秒，取消 worker 任务，再查句柄：状态仍是 RUNNING。被停掉的不是服务器上的工作流。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p115" aria-labelledby="p115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p115-original" title="英文课件第 115 页 · 接上原来的句柄，不重新提交邮件"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p115.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 115：Resume · handle.result。接上原来的句柄，不重新提交邮件" /></figure>
<span lang="en">Resume · handle.result</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=115" title="查看英文课件第 115 页（PDF，新标签页）">PPT 115</a><span>跳转</span><time class="recording">1:06:24</time><span>实见 1:06:24.9</span><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p115-title">接上原来的句柄，不重新提交邮件</h4>
<p>重新用 reminders 队列启动执行者，等待先前句柄的结果。拿到提醒文字后查询周四标题，列出组会和答疑。之前已记录完成的调用无需为重建状态再请求一次模型。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p116" aria-labelledby="p116-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p116-original" title="英文课件第 116 页 · 检查最终状态，不只检查提醒文本"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p116.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 116：tinycal · Lab meeting。检查最终状态，不只检查提醒文本" /></figure>
<span lang="en">tinycal · Lab meeting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=116" title="查看英文课件第 116 页（PDF，新标签页）">PPT 116</a><time class="recording">1:06:25</time><span>备用 · 局部快翻</span></div></header>
<div>
<h4 id="p116-title">检查最终状态，不只检查提醒文本</h4>
<p>周四可数到 11:00–12:00 的一场组会和 15:00–16:00 的一场答疑。没有第二场同名组会。这里只验证定时等待中途换执行者的安排。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p117" aria-labelledby="p117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p117-original" title="英文课件第 117 页 · 黄色长条是等待，不是推理"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p117.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 117：Timeline · 20s。黄色长条是等待，不是推理" /></figure>
<span lang="en">Timeline · 20s</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=117" title="查看英文课件第 117 页（PDF，新标签页）">PPT 117</a><time class="recording">1:06:32</time><span>备用 · 整页回闪</span></div></header>
<div>
<h4 id="p117-title">黄色长条是等待，不是推理</h4>
<p>左端短段代表日历子流程，提醒流程下的黄色计时段标注 20 秒。即使期间执行者停过，定时状态也不依赖那一进程常驻。能在到时后继续推进，仍需要有可用执行者。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:06:32 这张时间线整页一闪而过，代码中断实验并未逐步讲解。</p>
</div>
</section>

<h3 id="observability" tabindex="-1"><time class="recording">1:06:21</time>–1:07:45　看一次调用、筛一批运行、看一段时间，各用哪种视图？</h3>

> **画面回翻**　1:06:20.7 回到演示过场，讲台一角快速经过活动、重试、提醒和日历，甚至越过监控工具，短暂露出实践页。再往回退，1:06:30 显示观测工具分隔页，1:06:32 又退到[定时条](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p117)，才切到 MLflow。快速翻过不等于逐页讲授。

<section class="lecture-slide rag-ppt" id="p118" aria-labelledby="p118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p118-original" title="英文课件第 118 页 · 执行记录之外还要看什么？"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p118.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 118：Additional Observability Frameworks。执行记录之外还要看什么？" /></figure>
<span lang="en">Additional Observability Frameworks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=118" title="查看英文课件第 118 页（PDF，新标签页）">PPT 118</a><time class="recording">1:06:30</time></div></header>
<div>
<h4 id="p118-title">执行记录之外还要看什么？</h4>
<p>下面三页给出不同观察尺度：拆开一条调用、按属性筛选多条轨迹、看跨天的费用和延迟变化。用途有重叠，不是三选一的排名。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:06:30 是分隔页，1:06:32 退回上一页，又经本页走向 MLflow。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p119" aria-labelledby="p119-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p119-original" title="英文课件第 119 页 · 展开单次模型调用"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p119.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 119：MLflow · Inputs / Outputs。展开单次模型调用" /></figure>
<span lang="en">MLflow · Inputs / Outputs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=119" title="查看英文课件第 119 页（PDF，新标签页）">PPT 119</a><time class="recording">1:06:33</time></div></header>
<div>
<h4 id="p119-title">展开单次模型调用</h4>
<p>左边是轨迹中的调用，右边显示输入输出。例子问 MLflow 是做什么的，可看到 prompt 字段、为空的 messages 和输出开头。回答被界面折叠，并非模型只生成了可见的那几个词。</p>
</div>
</div>
</div>
</section>

比如怀疑模型答非所问，就先点进去看：到底送进去什么，又实际出来什么。只看外层程序最后一句，很可能连问题出在哪一层都不知道。

<section class="lecture-slide rag-ppt" id="p120" aria-labelledby="p120-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p120-original" title="英文课件第 120 页 · 从一批运行里挑出要看的那几次"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p120.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 120：LangSmith · ProductionTraces。从一批运行里挑出要看的那几次" /></figure>
<span lang="en">LangSmith · ProductionTraces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=120" title="查看英文课件第 120 页（PDF，新标签页）">PPT 120</a><time class="recording">1:06:42</time></div></header>
<div>
<h4 id="p120-title">从一批运行里挑出要看的那几次</h4>
<p>示意界面顶部列 578 次运行和 23,010 个词元；每行可看输入、延迟、反馈，右侧可按正确性、失败状态等条件找记录。截图把 P99 标成 1.20 秒、P50 标成 3.20 秒，同一分布的分位数不应倒挂，不能据此推断尾部性能。</p>
</div>
</div>
</div>
</section>

LangSmith 和 LangGraph 那一套关系更近。这里能查用了多少 token、等了多久，还能打开评测结果。看的是某一次是怎样运行的，不只是程序有没有给出答复。

<section class="lecture-slide rag-ppt" id="p121" aria-labelledby="p121-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p121-original" title="英文课件第 121 页 · 从一条异常追到长期走势"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p121.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 121：Langfuse · Over time。从一条异常追到长期走势" /></figure>
<span lang="en">Langfuse · Over time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=121" title="查看英文课件第 121 页（PDF，新标签页）">PPT 121</a><time class="recording">1:07:01</time></div></header>
<div>
<h4 id="p121-title">从一条异常追到长期走势</h4>
<p>三张图共用日期横轴。左侧按模型看延迟，当前选中第 50 百分位；中间按模型看美元成本；右边按类型数观测。下方汇总示例是 57.44 美元、4.78 千条轨迹和 12.32 千项分数。一个轨迹可有多项分数，不能直接相除当准确率。</p>
</div>
</div>
</div>
</section>

Langfuse 也能把时间拉长：最近是不是稳定，什么时候变贵了？这些工具都是把平常藏在系统内部的活动翻出来，让我们知道到哪里调试。

<section class="lecture-slide rag-ppt" id="p122" aria-labelledby="p122-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p122-original" title="英文课件第 122 页 · 恢复、观测和评测各答一个问题"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p122.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 122：Recap · Durable execution。恢复、观测和评测各答一个问题" /></figure>
<span lang="en">Recap · Durable execution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=122" title="查看英文课件第 122 页（PDF，新标签页）">PPT 122</a><time class="recording">1:07:23</time></div></header>
<div>
<h4 id="p122-title">恢复、观测和评测各答一个问题</h4>
<p>编排帮助系统在故障之后继续；观测帮助发现、解释和监控故障；评测才回答任务有没有做对。一次显示完成的工作流，业务上也可能本来就不该写日历。</p>
</div>
</div>
</div>
</section>

这些软件工程经验可以带到智能体上。把评测、监控、持久运行放到一起，是“能搭起来”和“作为工程交付”的差别。

## 要不要为复杂性付钱？

<h3 id="practice" tabindex="-1"><time class="recording">1:07:45</time>–1:09:29　第一版应该做得多聪明？</h3>

<section class="lecture-slide rag-ppt" id="p123" aria-labelledby="p123-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p123-original" title="英文课件第 123 页 · 第五段：先决定值不值得增加复杂性"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p123.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 123：Best Practices and Challenges。第五段：先决定值不值得增加复杂性" /></figure>
<span lang="en">Best Practices and Challenges</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=123" title="查看英文课件第 123 页（PDF，新标签页）">PPT 123</a><time class="recording">1:07:45</time></div></header>
<div>
<h4 id="p123-title">第五段：先决定值不值得增加复杂性</h4>
<p>最后一栏变红。回到同一个日历应用，先比较任务需要的自由度，再讨论失败、评测和长期维护。</p>
</div>
</div>
</div>
</section>

我特地给这部分留下了一点时间。Temporal 没来得及完整过代码，大家可以回去看。还有问题吗？好，第一条建议是，能简单就简单。

<section class="lecture-slide rag-ppt" id="p124" aria-labelledby="p124-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p124-original" title="英文课件第 124 页 · 从右往左也可以选"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p124.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 124：Keep it Simple。从右往左也可以选" /></figure>
<span lang="en">Keep it Simple</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=124" title="查看英文课件第 124 页（PDF，新标签页）">PPT 124</a><time class="recording">1:08:06</time></div></header>
<div>
<h4 id="p124-title">从右往左也可以选</h4>
<p>图仍是模型、工作流、智能体。若固定步骤足够，工作流通常更好调试；确实需要自由选择时，也要挑好暴露的工具。若有大量数据且目标单一，甚至可以把任务交回专门训练的单个模型。</p>
</div>
</div>
</div>
</section>

“把邮件里的事件添到日历”和“替我管理日历”，对程序的要求差多了。前一个目标窄，流程容易说清；后一个随时可能要求移时间、查冲突，才更像该用智能体的地方。再往左想，如果大量例子只要求从文档里抽信息，何必先把模型串成很长的一条链？也可以训练一个专做这种输入到输出的模型。

<h3 id="recover" tabindex="-1"><time class="recording">1:09:29</time>–1:11:17　谁来发现失败，谁来决定重来？</h3>

<section class="lecture-slide rag-ppt" id="p125" aria-labelledby="p125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p125-original" title="英文课件第 125 页 · 让错误回到能处理它的地方"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p125.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 125：Observable and Recoverable。让错误回到能处理它的地方" /></figure>
<span lang="en">Observable and Recoverable</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=125" title="查看英文课件第 125 页（PDF，新标签页）">PPT 125</a><time class="recording">1:09:30</time></div></header>
<div>
<h4 id="p125-title">让错误回到能处理它的地方</h4>
<p>记录模型和工具调用、状态变化、输出与错误；同时设超时、重试上限和执行预算。底部是运行框架拦下一次不合要求的调用，向模型反馈原因的例子。监控、自动重试和模型重新选择动作是不同办法。</p>
</div>
</div>
</div>
</section>

把必要信息记在某处，查问题时才能回到现场。看底下小字，Claude Code 中有次工具请求没成功，运行框架把失败告诉模型，让它再想办法。除了照既定策略重试，也可以让能看见错误的智能体重新选择。

<section class="lecture-slide rag-ppt" id="p126" aria-labelledby="p126-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p126-original" title="英文课件第 126 页 · 把观察和干预交给另一个智能体"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p126.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 126：Shepherd · Meta-agents。把观察和干预交给另一个智能体" /></figure>
<span lang="en">Shepherd · Meta-agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=126" title="查看英文课件第 126 页（PDF，新标签页）">PPT 126</a><time class="recording">1:10:22</time></div></header>
<div>
<h4 id="p126-title">把观察和干预交给另一个智能体</h4>
<p>上面横线是监督者，下面是执行任务者。监督者可以观察，在一次改动出错时截住轨迹，回退，分叉出修补路线。图中灰色旧分支失败、紫色新分支通过；右上代码把创建任务与监督分成两层。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">子图</th><th scope="col">横向比较</th><th scope="col">纵轴：通过率</th></tr></thead>
<tbody>
<tr><td>A · CooperBench</td><td>无监督者，Sonnet 4.6，Opus 4.7</td><td>28.8%、45.3%、54.7%</td></tr>
<tr><td>B · LiveCodeBench</td><td>横轴为优化墙钟分钟，点为不同方法</td><td>未优化 30.7%、GEPA 48.7%、CRO 51.0%、MetaHarness 40.0%</td></tr>
<tr><td>C · TerminalBench-2</td><td>每组按基础、FlatGRPO、Tree-GRPO 排列</td><td>Qwen3.5 一组 26.1%、34.2%、39.4%；Nemotron 一组 30.3%、33.8%、37.2%</td></tr>
</tbody>
</table>
<p><strong>读图限制：</strong>A 是运行时介入，B 是反事实优化，C 是训练方法。课堂借 A 说明观察者也能采取行动；不能把另外两图的差值都归因于打开日志。</p>
</div>
</section>

这是研究例子，跟刚才的 Meta-Harness 一样，想让大家看到现成产品之外的想法。执行的一方刚调完工具，可能改出了错误；另一方可以让它再试，从出错点另开一条路。在图示的编程评测条件下，有监督干预的方案高于没有的那一组。

<h3 id="evals" tabindex="-1"><time class="recording">1:11:17</time>–1:13:47　日历助手为什么不应该追着编程排行榜跑？</h3>

<section class="lecture-slide rag-ppt" id="p127" aria-labelledby="p127-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p127-original" title="英文课件第 127 页 · 先把自己的设计猜想变成能判错的题"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p127.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 127：Run Evaluations。先把自己的设计猜想变成能判错的题" /></figure>
<span lang="en">Run Evaluations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=127" title="查看英文课件第 127 页（PDF，新标签页）">PPT 127</a><time class="recording">1:11:22</time></div></header>
<div>
<h4 id="p127-title">先把自己的设计猜想变成能判错的题</h4>
<p>右侧天平提示有多项目标。至少同时考虑质量、成本和延迟；除了常见任务，还要覆盖边界、错误输入和依赖故障。评分规则决定后面的优化器会奖励什么。</p>
</div>
</div>
</div>
</section>

回想邮件实验：之所以能让优化器做事，是因为先有数据，还有“这三个字段必须全对”的评分。提项目时就该想清楚怎样评，甚至先做一套评测。否则讨论“这样设计应该有帮助吧”，只是在黑暗中猜。

准确率好想，面向用户还得看回应快不快、花费能不能承担。多找几种有代表性又有差异的情况，故意把系统放到不顺利的场合。只测顺路的请求，可能把设计方向选反。

<section class="lecture-slide rag-ppt" id="p128" aria-labelledby="p128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p128-original" title="英文课件第 128 页 · 红叉划掉的是用错场合，不是基准本身"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p128.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 128：Your Custom Domain Eval。红叉划掉的是用错场合，不是基准本身" /></figure>
<span lang="en">Your Custom Domain Eval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=128" title="查看英文课件第 128 页（PDF，新标签页）">PPT 128</a><time class="recording">1:12:58</time></div></header>
<div>
<h4 id="p128-title">红叉划掉的是用错场合，不是基准本身</h4>
<p>左边是 Terminal-Bench、SWE-bench、DeepSWE 等编程评测；右边是自己的领域评测。若目标本来就是通用编程框架或跨任务的系统改进，标准基准仍有用。</p>
</div>
</div>
<p class="text-sm text-ink-2">1:12:58 两侧并列，1:13:08 勾叉开始显现，1:13:09 已清楚；1:13:34 底部才补上例外条件。</p>
</div>
</section>

做日历助手，就该搭一套日历评测。给它拿一个漂亮的 SWE-bench 分数，并不能回答它能不能替你排好日程。反过来，做通用编程框架，编程题正是要考的东西。

<h3 id="limits" tabindex="-1"><time class="recording">1:13:47</time>–1:15:40　抽象帮忙以后，还需要懂哪些细节？</h3>

<section class="lecture-slide rag-ppt" id="p129" aria-labelledby="p129-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p129-original" title="英文课件第 129 页 · 看得见提示，也要看得见依赖"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p129.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 129：Challenges / Limitations。看得见提示，也要看得见依赖" /></figure>
<span lang="en">Challenges / Limitations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=129" title="查看英文课件第 129 页（PDF，新标签页）">PPT 129</a><time class="recording">1:13:49</time></div></header>
<div>
<h4 id="p129-title">看得见提示，也要看得见依赖</h4>
<p>左边列三个风险：离底层越来越远；多阶段失败难定位；外部库能否长期维护不由你决定。右图借漫画要求把实际提示拿出来看，不接受框架会自动处理一切的解释。</p>
</div>
</div>
<p class="text-sm text-ink-2">PDF 右侧有漫画。整页镜头可读三条限制，直到 1:15:26 右侧仍空白；随后只拍到左下角。老师提到了漫画，不能据此确定右图何时出现。</p>
</div>
</section>

会调 PyTorch 的人，可以没学过反向传播也写出网络；这不意味着永远不用懂反向传播。今天这些框架也一样。有人没上过这门课就能写出智能体，我们还要追问底下实际发生了什么，因为知道了才能改得更好。

今天的程序很小。要是串了十几次、上百次模型调用，哪里先坏就没那么明显了。把轨迹翻出来，必要时也请智能体帮忙看。还有依赖本身：今天用的三个库都很活跃，新库也许接口更漂亮；可你的系统要用五年、十年乃至更久，到时还有人维护吗？

1:15:24，老师借一张博客里的漫画收束：别只告诉我库有什么神奇功能，把实际提示给我看。

<h3 id="closing" tabindex="-1"><time class="recording">1:15:40</time>–1:17:09　第一次跑通之后，为什么还要回到起点？</h3>

<section class="lecture-slide rag-ppt" id="p130" aria-labelledby="p130-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p130-original" title="英文课件第 130 页 · 每添加一个部件，给出保留它的证据"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p130.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 130：Build → Run → Evaluate → Improve。每添加一个部件，给出保留它的证据" /></figure>
<span lang="en">Build → Run → Evaluate → Improve</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=130" title="查看英文课件第 130 页（PDF，新标签页）">PPT 130</a><time class="recording">1:15:41</time></div></header>
<div>
<h4 id="p130-title">每添加一个部件，给出保留它的证据</h4>
<p>先搭简单版本，运行、评估、改进，再重新运行。给失败留恢复办法，同时检查质量、成本和延迟。结果不理想时，要有能力拆开抽象检查底层。</p>
</div>
</div>
</div>
</section>

不要把第一版当成就要交付的版本。新的复杂性要说得出理由。比如用了 Temporal，也还得先想清楚到底会怎么失败，失败后你打算怎么办。用评测决定取舍，出了问题能追到底层；这和前面专门讲大模型内部原理的动机一样。

<section class="lecture-slide rag-ppt" id="p131" aria-labelledby="p131-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p131-original" title="英文课件第 131 页 · 最后一次收回路线图"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p131.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 131：Summary。最后一次收回路线图" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=131" title="查看英文课件第 131 页（PDF，新标签页）">PPT 131</a><time class="recording">1:16:37</time></div></header>
<div>
<h4 id="p131-title">最后一次收回路线图</h4>
<p>从工程问题到程序、运行框架、编排、实践，五段路线在这里合拢。它是总结的过场页，不是第六套新工具。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p132" aria-labelledby="p132-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p132-original" title="英文课件第 132 页 · 五个勾，回到同一个日历"><img src="../../sources/rebuild/lec05/originals/cs329z-05-p132.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 132：Summary · Frameworks &amp; Orchestration。五个勾，回到同一个日历" /></figure>
<span lang="en">Summary · Frameworks &amp; Orchestration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=132" title="查看英文课件第 132 页（PDF，新标签页）">PPT 132</a><time class="recording">1:16:38</time></div></header>
<div>
<h4 id="p132-title">五个勾，回到同一个日历</h4>
<p>能运行之外还要有数据与指标；用 DSPy 或 LangGraph 描述工作流；检查模型周围的工具和记录；用 Temporal 处理进度与恢复；最后以真实任务检验取舍。</p>
</div>
</div>
</div>
</section>

1:16:36，老师回顾今天谈过的五件事，笑说 DSPy 花了很长时间，希望大家也有了兴趣。编排和遥测过得快，想深入可以读配套仓库。1:17:04 宣布本次讲授结束，愿意留下来继续答疑。

<h3 id="outro" tabindex="-1"><time class="recording">1:17:09</time>–1:17:14　片尾</h3>

画面回到 Stanford Engineering 标识。录像到此结束，未收录课后的继续讨论。

## 引用与来源

- [Stanford CS329Z · Fall 2026 · 10 月 7 日课表](https://cs329z.stanford.edu/)，Michael Ryan 主讲。Stanford Online，*DSPy vs. LangGraph: AI Agent Frameworks Explained*，视频 ID `q0Q-Hy8TTps`，1:17:14。讲述按官方英文人工字幕和画面逐段整理，问句不清处以可辨内容和教师复述为限。常青藤名校课的中英字幕版 BV19oWg67EKK 第 5 P 只用于交叉校读。
- Diyi Yang、Michael Ryan、John Yang，[Frameworks & Orchestration，官方课件](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf)，132 个物理页。标时取可辨画面，通常为清晰整页；备用页的“局部快翻”取讲台投影的一次可辨取样，不是当时讲完该页。“跳转”从取样所在的整秒开始播放，“实见”保留画面取样的十分位。分隔页只有页脚可见时不凭前后顺序断定页码。在线原页由浏览器从斯坦福官网载入；视频、课件、第三方图片与字幕各归原权利人，未获公开整套转载许可。
- [cs329z · lecture5-frameworks · 4e41828](https://github.com/cs329z/lecture5-frameworks/tree/4e418289b3032cb960984250395525eb91ae25c2)，2026-10-07 版本，`lecture5.ipynb` 三部分和 `tinycal/sdk.py`。仓库 [MIT 许可](https://github.com/cs329z/lecture5-frameworks/blob/4e418289b3032cb960984250395525eb91ae25c2/LICENSE) 仅针对该仓库。代码细节按此版本补读；没有把缓存速度当新运行时间。
- **指定阅读**：Omar Khattab 等，[DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines](https://arxiv.org/pdf/2310.03714v1)，2023-10-05 的 v1 初稿，第 4–9 页 §3.1–6、脚注 4 与表 1。课表列 ICLR 2024，文中实验数值用上述固定初稿。[条目许可](http://arxiv.org/licenses/nonexclusive-distrib/1.0/) 不等于公开翻译授权。北、南馆反例是编者自拟。
- **指定阅读**：LangChain，[LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)，产品层次与最小图；Melissa Z. Pan 等，[HarnessTax: How Much Does the Harness Matter for Coding Agents?](https://arena.ai/blog/coding-agents-harness-tax)，2026，费用与正确率、极简框架和结尾限制。文中比较表据课件第 86 页所截四组数据，不把文章另一基准的平均数混入本图。
- **随页图示定位**：第 49 页 ReAct、50 页 RLM 按可见内容释读；第 50 页下方沿用了第 49 页的论文地址，不把它当作 RLM 原文的证据。第 87–88 页为 [Meta-Harness](https://arxiv.org/abs/2603.28052) 图 2、图 1，第 92 页为 [METR 时间跨度](https://metr.org/time-horizons/) 的课堂版本，第 126 页为 [Shepherd](https://arxiv.org/abs/2605.10913) 图 1，第 129 页指向 [Hamel Husain 的提示文章](https://hamel.dev/blog/posts/prompt/)。这几项据课件读图，不作论文全文译解或最新数据声明。
