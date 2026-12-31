---
title: "缩放律（二）· 从小实验走到正式训练"
lectureId: lec11
kind: "按讲述顺序逐段整理的中文译稿，非逐字翻译"
source: "Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · Lecture 11: Scaling Laws · 5 月 4 日"
video: "Stanford Online · vTfEyOyzV9E · 77:03"
sourceVersion: "讲义固定版 de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e，学期后快照"
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: "覆盖 1,808 条 en-US 字幕；58 个 PDF 物理页各有对应的 10 秒间隔预览抽样。未核音，非逐帧校勘。"
---

# 缩放律（二）· 从小实验走到正式训练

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
</style>

## 把小模型的结论用到真要发布的模型上

<div id="field" tabindex="-1">

### 00:05–01:20　为什么还要再讲一次缩放？

</div>

我们继续往下讲缩放律。今天要拼几块看似不太相干的东西。两讲以前说的那些办法，到了真要做一个有竞争力的开放模型的时候，还管用吗？

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 把一条曲线变成一系列训练决定"><img src="assets/slides/cs336-11-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：白底标题页，副题点出缩放案例与细节，页底为 CS336。" /></figure>
<span lang="en">Lecture 11 · Scaling — case study and details</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=10" title="从 00:10 打开原片（新标签页，原站可能有声音）" aria-label="从 00:10 打开原片（新标签页，原站可能有声音）"><time>00:10</time></a></span></div></header>
<div>
<h4 id="p01-title">把一条曲线变成一系列训练决定</h4>
<p>先看一次真正的训练怎样选数字，再回来问：放大模型时，哪些数字应该跟着变？</p>
</div>
</div>
</div>
</section>

> **读图方式**　时间标题跟着讲述走。图下“预览约”指能看见这张课件的一次官方抽样，不是翻页时刻。小字是编者的读图译注；点 PPT 页码可看官网英文 PDF。00:00 的抽样是 Stanford Engineering 片头，首条字幕始于 00:05.080。

假如得先花大价钱做一轮实验，才能拟合出一个结果，能不能省一点？现在有不少巧妙的学习率安排，真想弄明白怎样训练语言模型，应该认识它们。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 同一项研究，有三笔账"><img src="assets/slides/cs336-11-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：蓝底列出方法是否有效、可否少算、应怎样选择架构和参数化三个问题。" /></figure>
<span lang="en">Motivation today</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=50" title="从 00:50 打开原片（新标签页，原站可能有声音）" aria-label="从 00:50 打开原片（新标签页，原站可能有声音）"><time>00:50</time></a></span></div></header>
<div>
<h4 id="p02-title">同一项研究，有三笔账</h4>
<p>预测能否兑现是一问。为了预测得做多少次训练是第二问。第三问更主动：能否从一开始就把模型设计得容易放大？</p>
</div>
</div>
</div>
</section>

还有些量，一放大就难调。优化器的行为对规模很敏感，所以初始化、学习率、一次更新用多少数据，都要连着规模一起考虑。我们会花些时间讲该怎么做。

<div id="recent" tabindex="-1">

### 01:20–02:58　从 2022 年的经典工作，到近年的开放模型

</div>

到现在，我们走的还是比较经典的路线，Hestness、Kaplan，再到 Chinchilla，大致讲到 2022 年。后来那些真正训练大模型的人，又发表了一些缩放实验。近年愿意写这么细的少了，其中很多来自中国的开源社区。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 沿着各报告提出的问题读"><img src="assets/slides/cs336-11-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：上方是 DeepMind 论文题页；下方并列 DeepSeek、MiniCPM、Llama 3、混元、MiniMax 和 Kimi K2。" /></figure>
<span lang="en">Scaling in practice</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=130" title="从 02:10 打开原片（新标签页，原站可能有声音）" aria-label="从 02:10 打开原片（新标签页，原站可能有声音）"><time>02:10</time></a></span></div></header>
<div>
<h4 id="p03-title">沿着各报告提出的问题读</h4>
<p>最上面的研究是起点。下面这些报告有的在选批量，有的在选每次启用多少专家。不能因为都写了缩放律，就把它们当作同一组实验。</p>
</div>
</div>
</div>
</section>

我挑了几篇，带大家尽快从那一站走到 Kimi K2。至少就能公开看到的前沿而言，他们关心的是什么？有哪些事让他们不放心？第一部分我们就挑两份报告，仔细拆开来读。

第二部分看优化器和初始化。还记得两讲以前，我在选批量上花了不少时间吗？批量和学习率都是特别值得调准的。人们在这两件事上下过很多功夫。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 看参数怎么变，也看算法怎么比"><img src="assets/slides/cs336-11-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：上排按数据量画学习率与批量；下排比较几种优化器在不同数据配比下的损失和代价。" /></figure>
<span lang="en">Initialization and optimizers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=140" title="从 02:20 打开原片（新标签页，原站可能有声音）" aria-label="从 02:20 打开原片（新标签页，原站可能有声音）"><time>02:20</time></a></span></div></header>
<div>
<h4 id="p04-title">看参数怎么变，也看算法怎么比</h4>
<p>先读颜色代表什么。上面的颜色区分模型尺寸，下面则区分更新方法。一条线随横轴移动和两条线之间的间隔，回答的是不同问题。</p>
</div>
</div>
</div>
</section>

这不只是造特别大的模型才用得上。哪怕日常把实验缩小一点，或把一个小实验放大一点，知道哪些超参数要改，也能帮上忙。

<div id="pair" tabindex="-1">

### 02:58–05:06　为什么选 MiniCPM 和最早的 DeepSeek LLM？

</div>

这两篇不是最新的，也未必是写得最细的——不过 DeepSeek 那一篇可能真是细节特别多的一篇。我喜欢这个组合，因为两边都做过很有竞争力的模型，都认认真真研究过缩放，可在几个关键问题上，选的路很不一样。后半堂课的两条线索，正好从这里引出来。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 两家怎样处理同一件麻烦事？"><img src="assets/slides/cs336-11-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：上方为 MiniCPM 的可扩展训练策略论文，下方为 DeepSeek LLM 的长期策略论文。" /></figure>
<span lang="en">Two public scaling recipes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a></span></div></header>
<div>
<h4 id="p05-title">两家怎样处理同一件麻烦事？</h4>
<p>读第一篇时追踪哪些量被设计成不太变。读第二篇时追踪哪些量允许变化，但要从小实验预测变化幅度。</p>
</div>
</div>
</div>
</section>

MiniCPM 是 2024 年表现很好的小语言模型。至于 DeepSeek，现在应该不用我再解释为什么值得讲了。先从 MiniCPM 开始吧。

这篇文章刚出来时，我读着觉得挺新鲜。到 2026 年，里面不少做法还是很有启发。现在的论文越来越假定读者已经会定学习率、会做那套模型和数据量的分析，反而不再写细节。读稍早一点的报告，好处就在这儿。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 先认清这项工作的目标"><img src="assets/slides/cs336-11-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：论文首页署名清华大学、面壁智能等团队，页脚提示大批缩放实验与 μP。" /></figure>
<span lang="en">MiniCPM · training strategy</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=230" title="从 03:50 打开原片（新标签页，原站可能有声音）" aria-label="从 03:50 打开原片（新标签页，原站可能有声音）"><time>03:50</time></a></span></div></header>
<div>
<h4 id="p06-title">先认清这项工作的目标</h4>
<p>这里强调的是怎样用小试验做足准备。课件页脚对“是否最先进”持保留态度；讲述接下来限定的是当时较小的参数档，不能把两种口径混在一起。</p>
</div>
</div>
</div>
</section>

中国开源社区里，产业界和高校合作，要做一个个头不大、性能却很好的语言模型。就当时十亿到二十亿参数这个档来说，我觉得它相当靠前。今天拿 Gemma 等后来的小模型去比，当然另有一番景象；按 2024 年的标准，它训得相当不错。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 比较时先固定一列任务"><img src="assets/slides/cs336-11-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：下方两行为 MiniCPM 两个版本，上方有若干约 2B 的模型和更大的对照；各列为不同测评。" /></figure>
<span lang="en">MiniCPM · comparing small models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）" aria-label="从 05:00 打开原片（新标签页，原站可能有声音）"><time>05:00</time></a></span></div></header>
<div>
<h4 id="p07-title">比较时先固定一列任务</h4>
<p>例如只沿 HumanEval 一列看，再换到 GSM8K，领先的并非同一行。这张表能说明小模型有竞争力，不能把全部差距归给某一个训练技巧。</p>
</div>
</div>
</div>
</section>

> **字幕疑词 · 04:46–04:52**　模型名出现 Gemma 和“Jemma”两种拼法，规模记作“2D or 3D”。不据此补成确定的参数数目。

那么，它到底怎样训练？要把几个随规模变化的量先安排好。

## MiniCPM：先让学习率尽量不动，再设法复用训练

<div id="mini-init" tabindex="-1">

### 05:06–06:26　既然要固定学习率，为什么表里还要改学习率？

</div>

我今天要反复强调初始化。初始化选得合适，有些超参数就不再那么依赖规模。MiniCPM 用了一类特殊的做法，叫 μP。两讲以前提过一句：我希望把模型放大、缩小以后，最合适的学习率仍是同一个。这是我们第一次看别人具体怎样做。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 先找“整体学习率”，再看乘在各组上的系数"><img src="assets/slides/cs336-11-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：五行表分别处理嵌入、残差增量、二维参数初始化、二维参数学习率和输出分数。" /></figure>
<span lang="en">MiniCPM · μP scaling operations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=310" title="从 05:10 打开原片（新标签页，原站可能有声音）" aria-label="从 05:10 打开原片（新标签页，原站可能有声音）"><time>05:10</time></a></span></div></header>
<div>
<h4 id="p08-title">先找“整体学习率”，再看乘在各组上的系数</h4>
<p>按表把模型宽度除以基准宽度，记作 r。嵌入输出乘 12；残差分支的增量乘 1.4 再除以层数的平方根。二维参数的初始标准差取 0.1 除以 √r；另列的其他参数用 0.1。</p>
<p>二维参数学习率取整体值的 1/r，输出分数也乘 1/r。页首给的整体学习率是 0.01。这是表中这套约定，不是所有 μP 实现都应照抄的常数。</p>
</div>
</div>
</div>
</section>

看这张清单：嵌入出来的东西要缩放，残差连接里新加进去的部分要按层数的平方根调整，矩阵的初始尺度要看进出维度。下面这一行值得多看一眼：**要给不同参数用不同的学习率**。没这样用过的话，你可能觉得有点怪。最后连语言模型输出头也要缩放。

这些系数为什么取成这样，等下会讲推算的思路。现在先记住，换一套初始化和分组的学习率，希望稳定的是那个让你从外面去调的数。[对照笔记里的宽度迁移实验](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=width-check)。

> **编者注**　05:57 前后口头以输入、输出维度概括。第 8 页表里实际写的是相对于基准模型的宽度倍率，也不是说把整个残差主路都除以层数的平方根。

<div id="ladder" tabindex="-1">

### 06:26–08:16　终版不算大，也不想反复训练几百次

</div>

做小模型也得有放大策略。你不想靠蛮力把十几亿参数的模型训上几百遍，你想第一次正式动手时就把这些数选得差不多。所以先训练一批更小的，一级级往上走。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 最后一级离正式模型还有多远？"><img src="assets/slides/cs336-11-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：从 9M 到约 0.5B 的七行模型，依次给出参数量、模型宽度、前馈宽度、头维度、头数与层数。" /></figure>
<span lang="en">Scaling recipe and model ladder</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）" aria-label="从 07:00 打开原片（新标签页，原站可能有声音）"><time>07:00</time></a></span></div></header>
<div>
<h4 id="p09-title">最后一级离正式模型还有多远？</h4>
<p>同一列往下看，每头宽度保持 64。第一行是 5 个头、宽 320，最后一行是 21 个头、宽 1,344；层数也从 8 到 24。最大试验模型到目标仍有约五倍间隔，不是只改变宽度的严格消融。</p>
</div>
</div>
</div>
</section>

这个阶梯上最大的一台，和他们最后发布的那台还差约五倍。要提前解决什么问题？大家都觉得敏感的批量、学习率，还有每个参数配多少训练词元。他们也想重做一遍前面讲过的数据配比分析。即便你现在没那么关心复算那个比例，也该看看他们怎样把这批实验做得便宜些。

回头验收一下：刚才费事换了初始化，最佳学习率真不动了吗？至少对 MiniCPM，结果干净得有点出奇。每条线是一种模型大小，沿着横轴换学习率。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 谷底大致排在同一条竖线上吗？"><img src="assets/slides/cs336-11-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：多条损失曲线在 0.01 左右较低，右边有几条突然上扬。" /></figure>
<span lang="en">Optimal learning rate</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=490" title="从 08:10 打开原片（新标签页，原站可能有声音）" aria-label="从 08:10 打开原片（新标签页，原站可能有声音）"><time>08:10</time></a></span></div></header>
<div>
<h4 id="p10-title">谷底大致排在同一条竖线上吗？</h4>
<p>先在每条曲线上单独找低处，再把它们投到横轴。比较的是低处的位置，不是说不同大小的模型取得了同一个损失。</p>
</div>
</div>
</div>
</section>

最低点差不多都在 $10^{-2}$。最小那台也许挪了一点，可取这附近的数，离它的最低损失也不远。这是 μP 用得成功的例子。还有别人也用，当然还有别的路可走。如果真能做到这样，扩大模型就不用再从头搜索学习率了。

<div id="mini-batch" tabindex="-1">

### 08:16–09:59　为什么还要单独找批量？

</div>

哪怕参数化好到把最佳学习率钉在一个位置，也别指望最佳批量跟着固定。我们得问：模型有多大，要喂多少数据？这里对几种模型分别做了实验。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 竖着是一趟训练，横过来才是在换批量"><img src="assets/slides/cs336-11-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：三个面板对应约 9M、30M、170M；横轴为批量，纵轴为已处理词元数，颜色表示损失，红线贯穿不同等损失线。" /></figure>
<span lang="en">Optimal batch · fixed batch runs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=500" title="从 08:20 打开原片（新标签页，原站可能有声音）" aria-label="从 08:20 打开原片（新标签页，原站可能有声音）"><time>08:20</time></a></span></div></header>
<div>
<h4 id="p11-title">竖着是一趟训练，横过来才是在换批量</h4>
<p>选一列从下往上读，一次更新用的词元数没变，总共读过的词元数在增加。沿一条等损失线横着走，最低处意味着达到同一损失所需的数据较少。它和固定数据量、比较哪种批量损失小，是两个相关的读法。</p>
</div>
</div>
</div>
</section>

你们看到的每一根竖列就是一次训练。批量固定，往上走，处理过的词元越来越多。现在有了许多次这样的训练，沿着一条等损失线拟合一条二次曲线，看看谷底在哪儿。再换一个损失水平，重复一遍。这样就能把比较合适的批量和已经读过的数据量联系起来。对不同大小的模型都这样做。

还记得 Kaplan 那里的临界批量吗？看完那次分析，这次的结果也许就不意外了。拿最终想达到的损失当横轴，和批量之间又有很整齐的幂律关系。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 往左走，反而要用更大的批量"><img src="assets/slides/cs336-11-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：蓝色虚线是批量随损失的变化，黄色拟合线向右下倾斜。" /></figure>
<span lang="en">Batch size versus loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=580" title="从 09:40 打开原片（新标签页，原站可能有声音）" aria-label="从 09:40 打开原片（新标签页，原站可能有声音）"><time>09:40</time></a></span></div></header>
<div>
<h4 id="p12-title">往左走，反而要用更大的批量</h4>
<p>左边是较低的目标损失，沿竖轴往上是更大的批量。图例给出的对数斜率约为 −6.24；这是该组实验的拟合数，不是批量通用指数。</p>
</div>
</div>
</div>
</section>

想要的损失越低，在图上就越靠左，批量反而应该越大。要是先从缩放关系估出能到哪个损失水平，就有办法替这次训练挑一个合适的、靠近临界位置的批量，兼顾几方面的代价。这条趋势挺清楚。接下来我们会反复看到批量和学习率，可能没有哪两项超参数比它们更值得这样仔细研究。

<div id="cosine" tabindex="-1">

### 09:59–11:09　四百万条序列的终点，能不能接着训到八百万？

</div>

MiniCPM 还有一点值得讲。想固定一个计算预算，试出怎样在模型大小和词元数之间分配，也就是做 IsoFLOPs 分析，就需要训练不少模型。现在把目光放到数据这一边。我们把序列条数往上加，有个很烦的地方：**总长度一改，之前每一步的学习率也可能跟着改。**

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 中途截一刀，截不到另一条曲线的终点"><img src="assets/slides/cs336-11-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：左右三列依次画出不同余弦周期下的学习率、训练损失和交叉熵，两排使用不同的序列数范围。" /></figure>
<span lang="en">Training length and cosine decay</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=590" title="从 09:50 打开原片（新标签页，原站可能有声音）" aria-label="从 09:50 打开原片（新标签页，原站可能有声音）"><time>09:50</time></a></span></div></header>
<div>
<h4 id="p13-title">中途截一刀，截不到另一条曲线的终点</h4>
<p>从左列任选一个横坐标画竖线。长周期还在较高的位置，短周期已经接近底部。再去中、右列比较同一数据量，就知道为何不能把“已经读了这么多”当成“特意训到这里结束”。</p>
</div>
</div>
</div>
</section>

大家用余弦学习率训练过吧？开跑以前得先知道总预算。要训八百万条序列，不能直接从四百万那次训练的末尾接过去，当作原本就计划训八百万。两条学习率曲线压根不同。为了得到各自的终点，只好一次次从头跑。某种意义上，代价都快按平方长了，多浪费啊。不止我一个人有这个感觉。

> **编者限定**　若终点按一、二、三……等间隔增加，从头重跑的总长度确实按终点个数的平方增长。若每次翻倍，结论就不同。[用三档预算自己算一遍](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=wsd-branching)。

<div id="wsd" tabindex="-1">

### 11:09–12:48　在梯形的哪一点留一份模型？

</div>

MiniCPM 给出的一个好办法，就是现在常说的预热、稳定、衰减，简称 WSD。画出来像个大梯形。先预热，通常规定一个固定步数，别把它写成总训练步数的某个比例。这样，开头就不必依赖终点。接下来有相当长一段时间，学习率保持不动。最后再很快地把它降下来。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 共同的横线比斜坡更重要"><img src="assets/slides/cs336-11-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：左图对比一条余弦曲线与两个终点不同的 WSD 调度，右侧说明怎样从稳定段检查点另行衰减。" /></figure>
<span lang="en">MiniCPM · warmup, stable, decay</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=760" title="从 12:40 打开原片（新标签页，原站可能有声音）" aria-label="从 12:40 打开原片（新标签页，原站可能有声音）"><time>12:40</time></a></span></div></header>
<div>
<h4 id="p14-title">共同的横线比斜坡更重要</h4>
<p>沿两条梯形的顶边走，前半段完全重合。到第一条下坡处，保留还没下坡的状态。短任务从这里降速；长任务继续沿顶边走，等到自己的分岔口再降速。图中峰值是 0.020，平台尾端降至 0.002，并非零。</p>
</div>
</div>
</div>
</section>

我先说成迅速降到零。衰减这段常常占整个训练的 10% 到 20%，前面的绝大部分都在稳定段。实际也常见最后降到最高学习率的十分之一左右。这就是很典型的安排。

为什么要这样？我想把一次训练拉长，退回上一次还在稳定段的检查点就行。学习率继续保持不动，多走一段，再把它降下去。这样，沿数据量这个方向做缩放实验就方便多了。每个终点确实还要重走一段衰减，也许还要付一成的费用。可反复做这点收尾，总比反复做整次预训练强得多。这一招现在到处都有人用。

> **两个百分数别混读**　11:40、12:20 附近说到降至零，11:53 附近说到峰值的约 10%。这些说法描述末值；占总步数的 10%–20% 描述时长，不是说 WSD 必须降到某个固定数。[对照另一篇论文的冷却函数](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=cool-shape)。

<div id="finish" tabindex="-1">

### 12:48–14:06　稳定段落后，降速还能追上吗？

</div>

给你们看一张效果图。这类图很多。我记得 Martin Jaggi 他们也认真研究过，不少工作看到的现象差不多。先看橙色，一条调得很好的余弦曲线。再看旁边几条 WSD。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 别在陡降前就给曲线排名"><img src="assets/slides/cs336-11-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：横轴是词元数，纵轴是交叉熵损失；多条 WSD 轨迹先挤在一起，后来各自快速向下弯。" /></figure>
<span lang="en">WSD loss curves in MiniCPM</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）" aria-label="从 14:00 打开原片（新标签页，原站可能有声音）"><time>14:00</time></a></span></div></header>
<div>
<h4 id="p15-title">别在陡降前就给曲线排名</h4>
<p>上一页画的是学习率，这一页画的是损失。学习率保持不变时，损失仍能慢慢下降。读代表不同收尾长度的线时，先找终点的横坐标，再与相同词元数的橙线比较。</p>
</div>
</div>
</div>
</section>

WSD 的图总有点怪，长时间看上去落后一大截。一进衰减段，忽然就把差距追回来，能赶上余弦，有时甚至超过它。私下问训练过网络的人，不少人可能会说余弦在很多场合还是略好一点。可在许多别的场合，WSD 也差不多好，又很灵活。想继续训的时候，不必把前面推倒重来。

如果你以前没亲手试过，光是看到最后降学习率会有这么大的影响，就挺有意思。要把训练的最后一段退火做好，这个步骤太重要了。

<div id="mini-fit" tabindex="-1">

### 14:06–15:55　曲线很顺，就能确信要喂更多数据吗？

</div>

有了这种安排，原先那套分析就好做多了。每个尺寸先跑一次长训练，再回到保存的不同状态，分别收尾。这样就扫过了数据量；再换模型尺寸，另一条轴也有了。你可以拿这些点做等计算量分析，也可以换别的估法。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 先在两条轴上取点，再选怎样用这些点"><img src="assets/slides/cs336-11-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：上式把损失写成模型、数据和常量三部分，下式给最优模型量与数据量的比值。" /></figure>
<span lang="en">MiniCPM · data-to-model trade-off</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=850" title="从 14:10 打开原片（新标签页，原站可能有声音）" aria-label="从 14:10 打开原片（新标签页，原站可能有声音）"><time>14:10</time></a></span></div></header>
<div>
<h4 id="p16-title">先在两条轴上取点，再选怎样用这些点</h4>
<p>注意式子里的分子是模型规模，后面讨论“每个参数多少词元”时用的是它的倒数。这里列的是 MiniCPM 借用的两种分析，方法本身见第 9 讲。</p>
</div>
</div>
</div>
</section>

他们偏偏挑了第一种和第三种方法来复做。说实话，这两种是我对可靠性最没把握的。不过画出来的曲线倒挺漂亮。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 每换一次颜色，就换了一个模型"><img src="assets/slides/cs336-11-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：代码、英语和中文三张图把不同模型的损失对着计算量画在一起。" /></figure>
<span lang="en">MiniCPM · lower envelopes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=890" title="从 14:50 打开原片（新标签页，原站可能有声音）" aria-label="从 14:50 打开原片（新标签页，原站可能有声音）"><time>14:50</time></a></span></div></header>
<div>
<h4 id="p17-title">每换一次颜色，就换了一个模型</h4>
<p>同一计算预算下，位置最低的线对应最小损失。沿各色曲线的下边界走，能看见大致的趋势，局部是否真在一条直线上还可以再问。</p>
</div>
</div>
</div>
</section>

用第一种办法看下包络，几段拼起来多半还挺直。换到第三种，计算量和非嵌入参数之间的权衡大体也很平滑。乍看，和前面那些结果的样子挺像。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 先看黑点覆盖哪儿，再看图里给出的比值"><img src="assets/slides/cs336-11-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：横轴是非嵌入参数，纵轴是计算量，黑点按模型大小排成竖列，背景色和等高线来自拟合。" /></figure>
<span lang="en">MiniCPM · joint fit</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=930" title="从 15:30 打开原片（新标签页，原站可能有声音）" aria-label="从 15:30 打开原片（新标签页，原站可能有声音）"><time>15:30</time></a></span></div></header>
<div>
<h4 id="p18-title">先看黑点覆盖哪儿，再看图里给出的比值</h4>
<p>图中把两项指数都显示到 0.30，另标在计算量 10²¹ 时，每个最优参数对应约 95.60 个词元。这是拟合面给出的读数，不是每一列都直接观测到的结论。</p>
</div>
</div>
</div>
</section>

有一点得挑出来：他们联合拟合出的指数，跟先前那篇工作很不一样。作者据此主张该用多得多的文本来训练。我拿不准，这到底是新的规律，还是这次拟合本身有点不寻常。

我停一下，看看大家对 MiniCPM 有没有问题。最该带走的也许就两件：可以试着用 μP 稳住学习率；还有 WSD，这种学习率安排非常常见，大家都应该认识它。[模型与词元配比的原论文精读在第 9 讲](#/c/stanford-cs336-2026/lec/lec09?v=materials)。

## DeepSeek：如果超参数会动，能不能预报它要去哪儿？

<div id="deepseek" tabindex="-1">

### 15:55–17:09　不去消除漂移，直接预测它

</div>

好，接下来讲 DeepSeek。说的是最初那份 DeepSeek LLM 报告，那时候他们还没开始讲混合专家之类的新东西。单看第一份报告，就能看出这群人做实验很讲究。即使到现在，我也觉得它是开放模型里缩放分析做得相当漂亮的一份。还没到 R1 那会儿，就能看出他们以后会做出点东西。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 把模型版本放在比较之前"><img src="assets/slides/cs336-11-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：题页为 DeepSeek LLM: Scaling Open-Source Language Models with Longtermism，页脚提到 7B 和 67B。" /></figure>
<span lang="en">DeepSeek LLM · the original report</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=950" title="从 15:50 打开原片（新标签页，原站可能有声音）" aria-label="从 15:50 打开原片（新标签页，原站可能有声音）"><time>15:50</time></a></span></div></header>
<div>
<h4 id="p19-title">把模型版本放在比较之前</h4>
<p>这里讨论两款早期模型如何选训练配方。后面提到的稀疏模型与推理模型不是这次对照的对象。</p>
</div>
</div>
</div>
</section>

和 MiniCPM 一些团队不一样，他们不准备做刚才那些 μP 缩放调整。他们接受一件事：最佳批量、最佳学习率会随规模改变。可要是改变的方向和大小能事先预计，像拟合一条缩放律那样拟合出来，那也没什么好担心的。

<div id="deep-grid" tabindex="-1">

### 17:09–19:33　两张热图，怎样变成两条外推线？

</div>

具体做法是挑几个规模，把一张张网格都跑出来。你们看这个例子。给定计算量，取定一个模型，于是它能读多少词元也定下来了。现在横向换学习率，竖向换批量。每次都训到这个数，再看最后的损失。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 先找浅色区域，再找那颗星"><img src="assets/slides/cs336-11-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：两个热图按不同计算预算分别取样；横轴是学习率，纵轴是以词元计的批量，色条代表验证误差。" /></figure>
<span lang="en">Grid search · batch and LR</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1010" title="从 16:50 打开原片（新标签页，原站可能有声音）" aria-label="从 16:50 打开原片（新标签页，原站可能有声音）"><time>16:50</time></a></span></div></header>
<div>
<h4 id="p20-title">先找浅色区域，再找那颗星</h4>
<p>一格是一种组合，不是一个训练步骤。下方深色带损失较高，上面大块浅色区域相差很小。两图的色标范围并不相同，别隔着两张图比颜色深浅。</p>
</div>
</div>
</div>
</section>

最低的地方在这里颜色最浅，给它标一颗星。换个计算预算，再做一次。做得足够多，就能画出接下来这对图。

把不算嵌入的训练 FLOPs 放到横轴上。左边每个灰点都是从刚才那种大网格里挑出来的批量。计算量越来越大，比较好的批量往上走，看起来颇像一条直线。右边把同样一批计算预算排开，这次收集学习率，也可以拟一条线去预测。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 这里的灰点并非每张网格只取一个"><img src="assets/slides/cs336-11-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：左图灰点逐级升高，右图灰点挤在几条水平线上；右端两组星号标 7B MHA 和 67B GQA。" /></figure>
<span lang="en">Near-optimal settings across compute</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a></span></div></header>
<div>
<h4 id="p21-title">这里的灰点并非每张网格只取一个</h4>
<p>页首规定离最小值 0.25% 以内也收下，所以同一个计算预算可以留下很多点。左图星号旁标每批约 9.2M、19.7M 词元，右图对应约 0.00042、0.00032；图例中 2T 是总训练词元量。</p>
<p>第 20 页的星标指网格里挑出的位置；这页右端星标指真正大训练用的配置。两者不要当成同一类观测。</p>
</div>
</div>
</div>
</section>

> **画面回翻**　17:50 的抽样是这对外推图；18:10 又回到[第 20 页的网格](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p20)，18:20 再见外推图。图没有在正文重复放置。

最右边两颗星是他们后来真拿去跑的数。计算量高得多，批量也大得多，学习率则低得多。左边这条拟合我看着挺信服。右边嘛……要说这是我见过拟得最漂亮的直线，恐怕算不上。模型毕竟训出来了，结果也不错，兴许做到这一步就够了。

这可能正是这条路线的一个弱点。你只在几个预先规定的学习率上搜索，网格要是没布好，就会有相当大的量化误差。真正的最优点在两格之间移来移去，你记下来的数却只能整格跳。最后那条线就有点像随手画的了。[试着从几组低损失点判断能否确认漂移](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=grid-valley)。

<div id="grid-qa" tabindex="-1">

### 19:33–20:02　问答：为什么同一个计算量下有一大排点？

</div>

**同学**　同样的训练……为什么能看到这么多点，最合适的值还散在这么大一段范围里？

**Hashimoto**　你问的是训练 FLOPs 和最佳学习率的关系，为什么纵轴上这些值差那么多，对吧？我想一个原因是，模型大小之类的条件也在变。

> **字幕与图例**　19:33–19:57，提问中有“training swaps”“optimal vertices”两处疑词。讲者复述里明确说到训练 FLOPs 和学习率，原问其余部分不补。约 19:20 见网格，19:30 已见下一页，19:40 教室远景又能认出第 21 页。除了讲者猜测的模型大小，页首的近优筛法本身也允许多点；两种解释不必互斥。19:57.000–20:02.620 没有字幕。

<div id="deep-cool" tabindex="-1">

### 20:02–21:21　不用一条连续的下坡，分两次降

</div>

2024 年那阵子，几乎每家做开放模型的都要把整套缩放实验从头做一遍。DeepSeek 也不例外。学习率有了着落，接下来复做模型大小和数据量之间的分析。为了做这件事，他们跟 MiniCPM 一样，也用了类似 WSD 的学习率。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 两个“10%”各在说什么？"><img src="assets/slides/cs336-11-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：左图对照多段调度和余弦，右图比较不同阶段长度；上方摘录给出两个下降节点。" /></figure>
<span lang="en">DeepSeek · multi-step learning rate</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1220" title="从 20:20 打开原片（新标签页，原站可能有声音）" aria-label="从 20:20 打开原片（新标签页，原站可能有声音）"><time>20:20</time></a></span></div></header>
<div>
<h4 id="p22-title">两个“10%”各在说什么？</h4>
<p>先用 2,000 步升到峰值。处理完约 80% 的词元后降到峰值的 31.6%，过 90% 后再降到峰值的 10%。最后两段各占全程约一成，不是每次只减一成。</p>
</div>
</div>
</div>
</section>

有点奇怪的是，他们不只降一次，分成了两段。为什么这么选，我不太清楚，后来跟着做的好像也不多。不过这里要看的是，这类安排确实能用来做那批实验。

而且他们直接选了 IsoFLOPs，我觉得比 MiniCPM 那次得到的曲线漂亮得多。把同一预算的点放成一组，分别横扫过去，谷底很清楚。把谷底对应的模型规模和数据量各自整理出来，又得到了相当规整的关系。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 同色点先找谷底，才有右边两幅图"><img src="assets/slides/cs336-11-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：左图是多条等计算量曲线，中图外推每词元的模型运算量，右图外推词元数。" /></figure>
<span lang="en">IsoFLOPs · data and model size</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1250" title="从 20:50 打开原片（新标签页，原站可能有声音）" aria-label="从 20:50 打开原片（新标签页，原站可能有声音）"><time>20:50</time></a></span></div></header>
<div>
<h4 id="p23-title">同色点先找谷底，才有右边两幅图</h4>
<p>左图横轴 M 用非嵌入 FLOPs/词元衡量规模，不是参数个数。两幅外推图以 C = M × D 配对。图中约 4.3×10¹¹ 次/词元乘 1.04×10¹² 个词元，约为 4.47×10²³ 次；它是这条预算线的最优估计，不是第 21 页两颗星的实际总词数。</p>
</div>
</div>
</div>
</section>

我给大家看这些，主要想说，上次那种研究并没有停在原来那篇文章里。别的团队在相当大的计算范围内也做出了相似的数据、模型配比关系，大方向是有根据的。

<div id="final-stars" tabindex="-1">

### 21:21–22:34　拟合完以后，真正的大模型落在哪里？

</div>

有点遗憾，最近的开放模型报告里，这样的图越来越少了。对我来说，这才是很多缩放研究最后要给你看的东西。精心挑一批小模型，用比较少的计算量训练，画出幂律，再把它一直延长。到你真的砸下那笔钱，结果离线有多远？

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 用没有拿来画线的两颗星验收"><img src="assets/slides/cs336-11-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：左上是小模型灰点，拟合线向右下延伸；右下星标是 7B 和 67B 的实际表现。" /></figure>
<span lang="en">Scaling predicts final model loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1290" title="从 21:30 打开原片（新标签页，原站可能有声音）" aria-label="从 21:30 打开原片（新标签页，原站可能有声音）"><time>21:30</time></a></span></div></header>
<div>
<h4 id="p24-title">用没有拿来画线的两颗星验收</h4>
<p>纵轴是验证集上每字节的比特数，越低越好。先遮住右端两颗星，看线会把它们放在哪个高度，再揭开。别把用来拟合的灰点又当成外推成功的证明。</p>
</div>
</div>
</div>
</section>

这儿两颗星就是他们实际训的模型。预测还能更好，但已经相当接近了。也就是说，在真正要发布的开放模型上，他们确实做出了一些挺准的预测。

我停一下，大家对 DeepSeek 有问题可以问。用一句话说，它给了个和刚才不同的答案。碰到对规模特别敏感的超参数，一条路是想办法让它稳下来，另一条路是拟合它怎么移动，然后照着这条关系去选。DeepSeek 代表的是后一条路。

## 新的发布报告把这套实验拿来做什么？

<div id="qwen" tabindex="-1">

### 22:34–23:34　两段话带过的批量与学习率

</div>

还有些更新的模型，写出了挺有意思的缩放结果。可像刚才说的，好多工作现在大家都知道怎么做，不再专门留一大节讲。拿 Qwen 2.5 来说：要定最佳批量、学习率，就做一批缩放实验，拟合关系，再预测该取什么值。连混合专家模型也能这样办。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 先读长段里变了哪些条件，再读短段省了什么"><img src="assets/slides/cs336-11-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：上方为 Qwen 2.5 的超参数缩放段落，下方为 Qwen 3 的简短说明。" /></figure>
<span lang="en">Qwen 2.5 and Qwen 3</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1360" title="从 22:40 打开原片（新标签页，原站可能有声音）" aria-label="从 22:40 打开原片（新标签页，原站可能有声音）"><time>22:40</time></a></span></div></header>
<div>
<h4 id="p25-title">先读长段里变了哪些条件，再读短段省了什么</h4>
<p>上一段分别提到稠密模型和混合专家模型，既变模型大小也变数据量；下一段沿用研究思路，提到还要区分训练阶段。没有列出完整网格，不能由“类似”推出每个系数都照旧。</p>
</div>
</div>
</div>
</section>

其实还是刚才 DeepSeek 那种想法。到 Qwen 3，差不多就说，Qwen 2.5 时我们已经知道怎么办了，这次接着做。可见这套选学习率和批量的办法，已经变成挺常规的训练工序。

<div id="sparse" tabindex="-1">

### 23:34–25:37　选专家数量：再稀疏一点，值不值？

</div>

接下来我快一点过几份报告，让大家看看发布模型的人还在研究什么。Kimi K2 大概是其中最新的一份。到 2026 年，很多人已经会做模型和数据的权衡，也会做学习率缩放。新问题在哪儿？不少团队整个转向混合专家模型了。这时你想知道：每次到底该启用多少参数？

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · “稀疏度 48”不是用了 48 个专家"><img src="assets/slides/cs336-11-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：左图按稀疏度分组比较计算量与损失；右图另看注意力头数变化。摘录给出总专家数与激活专家数。" /></figure>
<span lang="en">Kimi K2 · sparsity scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1480" title="从 24:40 打开原片（新标签页，原站可能有声音）" aria-label="从 24:40 打开原片（新标签页，原站可能有声音）"><time>24:40</time></a></span></div></header>
<div>
<h4 id="p26-title">“稀疏度 48”不是用了 48 个专家</h4>
<p>这里用总专家数除以每次激活数。384 个中激活 8 个，才有 384 ÷ 8 = 48。看左图时要固定计算预算再比损失，或固定损失再比预算。右图不是把稀疏度再扫一遍。</p>
</div>
</div>
</div>
</section>

还是把不同的 FLOPs 和损失摆出来，只是这回每个稀疏程度都来一组，问稀疏性到底帮了多少忙。给相同计算预算，在这些实验里，更稀疏的网络验证损失更好。这也许不奇怪。可一旦能定量地讲出多稀疏能换回多少损失，就能比较理性地作决定。Kimi K2 选到 48，因为再往那边走，额外的好处越来越小了。这就是用缩放结果替架构选择找依据。

混元是早几年的另一个开放混合专家模型。每家公司换到这种模型时，好像都得再问一次：启用的参数数目或者稀疏程度，怎么影响训练损失？这一家做的选择有点不同。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 固定稀疏程度以后，改用活跃参数作分母"><img src="assets/slides/cs336-11-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：左图按多个计算预算拟合激活参数数目与训练损失，右图画出最优激活参数数目和 FLOPs 的关系。" /></figure>
<span lang="en">Hunyuan-Large · active parameters</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1530" title="从 25:30 打开原片（新标签页，原站可能有声音）" aria-label="从 25:30 打开原片（新标签页，原站可能有声音）"><time>25:30</time></a></span></div></header>
<div>
<h4 id="p27-title">固定稀疏程度以后，改用活跃参数作分母</h4>
<p>这页的 96∶1 是训练词元量与活跃参数量之比。上一页的 48 是总专家数与活跃专家数之比。两个比值甚至没有在数同一类东西。</p>
</div>
</div>
</div>
</section>

他们把稀疏程度固定了，不在这个方向上搜索。重做那套分析，最后得到的数是，每个激活参数大约配 96 份数据。

<div id="downstream" tabindex="-1">

### 25:37–26:53　从多算一些到多答对几题，中间隔着什么？

</div>

Llama 3 也给了些漂亮的缩放结果。单看等计算量分析倒没那么多新东西，词元和模型的比值稍有不同，总的样子差不多。我更感兴趣的是靠右的两张图。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 先从中图拿一个数，再走到右图"><img src="assets/slides/cs336-11-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：左侧是按训练词元排列的验证损失，右侧两图把计算量、每字符归一化负对数似然与正确率串起来。" /></figure>
<span lang="en">Llama 3 · compute and downstream accuracy</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1580" title="从 26:20 打开原片（新标签页，原站可能有声音）" aria-label="从 26:20 打开原片（新标签页，原站可能有声音）"><time>26:20</time></a></span></div></header>
<div>
<h4 id="p28-title">先从中图拿一个数，再走到右图</h4>
<p>中图往右，答对所需的负对数似然变小。右图横轴从左至右也是从大到小，约 1.40 走向 1.20。紫色菱形、橙点和蓝色标记分别表示缩放小模型、Llama 2 和预测或目标结果。</p>
<p>左图旁的 39∶1 和第 27 页的 96∶1 不能直接作优劣比较；后者特指活跃参数。</p>
</div>
</div>
</div>
</section>

先按平常的路数问，有更多计算，基准题答案上的对数损失怎样往下走？再问，如果这个损失更好了，实际答对的比例怎样往上走？看右边的紫点，拟一条 S 形曲线，就可能预估模型最终能做到什么程度。

也能看到一些成片偏在线一边的点，所以要我相信这一条就是唯一的真相，我可不敢。至少把损失映射到准确率的这条 S 形关系，和这些观测是相容的。我们一直都在说对数损失，能看见在一些、甚至不少场合它和下游准确率联系很紧，这挺有用。

> **编者校读**　26:03 左右字幕写成答案的“logprob”下降。图上是负对数似然下降，对同一答案而言意味着赋给它的概率提高。单题概率上升也不等于这道题已经从答错变为答对。

<div id="hybrid" tabindex="-1">

### 26:53–28:09　想选混合架构，该先排除哪种风险？

</div>

最后一篇，去年的 MiniMax-01。两讲以前我说过，缩放实验的一个好用途是比较架构，他们做的正是这种事。Lightning Attention 是一种线性注意力，另有一套普通完整的 softmax 注意力，再来一套两者混用的版本。万一放大了，其中一种变得远不如另外两种呢？

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 三幅图要问两次“差得远吗”"><img src="assets/slides/cs336-11-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：黄、紫、红分别表示 softmax、Lightning 和混合版本。左图是损失，中间为参数量，右图为训练词元数。" /></figure>
<span lang="en">MiniMax-01 · architecture scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1650" title="从 27:30 打开原片（新标签页，原站可能有声音）" aria-label="从 27:30 打开原片（新标签页，原站可能有声音）"><time>27:30</time></a></span></div></header>
<div>
<h4 id="p29-title">三幅图要问两次“差得远吗”</h4>
<p>先在同一计算量下比左图各色的低处，再看中图为了到那里需要多大的模型。右图补上词元开销。走势接近只排除了一部分扩展风险，不保证长上下文速度或部署成本相同。</p>
</div>
</div>
</div>
</section>

像 Kaplan 的图那样，计算量增加时，学习曲线怎么变？各个预算下，需要的参数数目有没有很大差别？答案大体是否定的。三种架构表现总的来说可以比，模型大小也差不太远。他们用这组图为最后部署的混合架构提供了根据。我们就是想用缩放律帮忙做这种决定。

<div id="recipes" tabindex="-1">

### 28:09–29:26　为什么现在少见几十页的调参过程了？

</div>

把这几家放在一起看。DeepSeek 的关键是拟合批量和学习率随规模怎么变。MiniCPM 用 μP 这条路，设法让一部分量保持不变。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 从报告中辨认它还在搜索什么"><img src="assets/slides/cs336-11-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：上半页并排梳理两条主路线，下半页按模型列出批量、混合专家、等计算量和架构实验。" /></figure>
<span lang="en">Recent scaling recipes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1700" title="从 28:20 打开原片（新标签页，原站可能有声音）" aria-label="从 28:20 打开原片（新标签页，原站可能有声音）"><time>28:20</time></a></span></div></header>
<div>
<h4 id="p30-title">从报告中辨认它还在搜索什么</h4>
<p>沿着一次训练往回问：哪些量假定不动？哪些靠搜索或参数化处理？训练不同长度时，哪段计算可以共用？看不到网格时就保留这个空白。</p>
</div>
</div>
</div>
</section>

Kimi、Qwen、混元在转向混合专家时做了相应的缩放研究，MiniMax 在比较架构，另外几家也重复做了等计算量分析。至于为什么报告越来越简略，我的猜想还是刚才那个：这些基础操作大家已经相当熟悉，发布模型时把它们再展示一遍，未必能多告诉读者什么。好，停一会儿，大家消化一下，有问题可以问。

<div id="post-qa" tabindex="-1">

### 29:26–30:26　问答：把后训练也算进来，原先的关系会怎么变？

</div>

**同学**　这些工作覆盖了前面的阶段。如果模型开发还要做后训练，什么会变，什么不变？

**Hashimoto**　问题是把后训练也考虑在内，这些东西会发生什么变化，对吧？我觉得这还是个很大的开放问题。我们没有什么特别好的办法，把后训练也整合进来一起做缩放。有时后训练甚至会改变预训练本来该做成什么样。

我能想到比较接近的，是有人试着衡量预训练时覆盖了哪些东西、内容是否足够多样，再据此预测后训练会发生什么。但这些研究还在很早的阶段。两个阶段怎样配合，现在没有什么令人满意的答案。

> **字幕边界**　29:19.610–29:26.950 无字幕。接下来的原问含“proofing stage”和“no post training”等不稳定片段，只按讲者的复述保留可判定的提问方向，不补写否定关系。29:30、30:10 的远景仍可见第 30 页。

## 找一条学习率规律，最先要决定横轴

<div id="stepfun" tabindex="-1">

### 30:26–31:51　先看预测，再看能不能免去预测

</div>

接下来两部分，恰好对应前面两家。先沿着 DeepSeek 那条路线，研究学习率、批量以及优化器和规模的关系。再沿着 MiniCPM 那条路线问，能不能干脆改一改参数化，让我们不必那么担心规模？

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 选哪个数，和选哪种更新方法"><img src="assets/slides/cs336-11-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：上方是学习率与批量的散点，下方给出不同优化器在两种模型尺寸下的曲线。" /></figure>
<span lang="en">Optimizer scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1830" title="从 30:30 打开原片（新标签页，原站可能有声音）" aria-label="从 30:30 打开原片（新标签页，原站可能有声音）"><time>30:30</time></a></span></div></header>
<div>
<h4 id="p31-title">选哪个数，和选哪种更新方法</h4>
<p>先在给定方法里问怎样调到好用。再跨方法比较。要是把第一步略掉，第二步的差距可能只是某一方没有调好。</p>
</div>
</div>
</div>
</section>

第一条路线再分成两问，超参数怎么算，优化器怎么选。前一问我会大量借用阶跃星辰最近的一篇预印本。我不觉得现在已经有了一个关于超参数、尤其是学习率的绝对可靠、特别稳健的研究，这篇算是靠得比较近的。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 把平常靠经验设定的两个数一起扫过"><img src="assets/slides/cs336-11-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：题页为 Step Law 关于大语言模型预训练超参数缩放的研究，下方问放大时怎样选学习率和批量。" /></figure>
<span lang="en">StepFun · Predictable Scale, Part I</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1890" title="从 31:30 打开原片（新标签页，原站可能有声音）" aria-label="从 31:30 打开原片（新标签页，原站可能有声音）"><time>31:30</time></a></span></div></header>
<div>
<h4 id="p32-title">把平常靠经验设定的两个数一起扫过</h4>
<p>读这样的工作要追问实验覆盖了什么规模，实际改变了哪些维度。标题里的“可预测”不是对所有数据、架构和调度的保证。</p>
</div>
</div>
</div>
</section>

这群人自己训练、发布过像样的大模型，也确实花了很多计算去扫超参数空间。我们看看其中一些有意思的经验现象，学习率和批量最后怎样影响损失。

<div id="axes" tabindex="-1">

### 31:51–33:28　说“随规模改变”，这个规模究竟是谁？

</div>

前人提过各式各样的关系，大致都在说计算量变了，批量、学习率该怎么办。阶跃的这篇综述——不对，是这篇调参论文——把不少说法收在一张表里。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 先遮住系数，只读每行用了哪几个字母"><img src="assets/slides/cs336-11-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：各行分别给学习率、批量的经验关系。第一行批量取决于损失，DeepSeek 行用计算量，最后一行用模型量和数据量。" /></figure>
<span lang="en">Scaling variables for learning rate and batch</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=1930" title="从 32:10 打开原片（新标签页，原站可能有声音）" aria-label="从 32:10 打开原片（新标签页，原站可能有声音）"><time>32:10</time></a></span></div></header>
<div>
<h4 id="p33-title">先遮住系数，只读每行用了哪几个字母</h4>
<p>L 表示损失，C 是计算量，N 和 D 分别为模型参数量与训练数据量。末行批量随 D 的 0.571 次方增长；学习率里 N 的指数是 −0.713，D 的指数是 +0.307。离开原计量单位不要直接带入常数。</p>
<p>同一讲义里，DeepSeek 学习率前因子第 21 页为 0.3118，这张二手汇总表为 0.3188；次数都为 −0.1250。这里只用来比较趋势，不替原报告选定系数。</p>
</div>
</div>
</div>
</section>

最上面 OpenAI 那行，就是 Kaplan。看批量那格，大写的 L 上有个指数。认出来了吗？就是临界批量，先看训练完想达到什么损失，再选批量。刚才讲 DeepSeek，学习率和批量都拿计算量作输入。往下还能看到 MiniCPM 和其他人的方案。

> **字幕疑词 · 32:20–32:27**　字幕作“2eE18”，不从这个口述片段恢复数值。原页第一行的批量公式用损失的负幂，注意它与最后一行的自变量并不相同。

这张表最有意思的地方，是大家连公式的输入都没统一。哪些变量本来应该影响学习率？批量是看最终损失，还是像阶跃说的那样，看数据量就好？连最后一行也不要当成准则照背。许多具体关系都很脆弱，更值得学的是这些实验怎么做、现象怎么看。

<div id="contour" tabindex="-1">

### 33:28–35:20　一片片切开，最低的位置好找吗？

</div>

思路和 DeepSeek 很像，训练很多模型，铺开学习率、批量两条轴。模型大小变，数据集大小也变。趁着模型还小，尽量把有希望的组合试遍，找出哪个位置损失最低。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 最里面那圈是怎样画出来的？"><img src="assets/slides/cs336-11-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：左侧等高线叠有真实网格最小值和多种规律的预测记号，右侧为多组模型与数据配置。" /></figure>
<span lang="en">Empirical grid search</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2030" title="从 33:50 打开原片（新标签页，原站可能有声音）" aria-label="从 33:50 打开原片（新标签页，原站可能有声音）"><time>33:50</time></a></span></div></header>
<div>
<h4 id="p34-title">最里面那圈是怎样画出来的？</h4>
<p>固定右表的一行，才有左边的一张地形图。横向改学习率，纵向改批量。红叉与其他预测符号的距离要结合等高线疏密看，离得远不一定多损失很多。</p>
</div>
</div>
</div>
</section>

这次画成了等高线图。别忘了底下的东西很朴素：一个点一个点训出来，然后找损失低的地方。这个图我挺喜欢，因为他们的网格足够密，能把整个形状画得相当清楚。

我记得这张切片大约是十亿参数、一千亿词元。右边这个曲面，一条轴是批量，另一条是学习率。模型和数据量都给定，损失到底怎样随这两个量变？

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 把碗横切、竖切各看一次"><img src="assets/slides/cs336-11-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：右侧两张曲面用不同方向的切面作示意，左边两排各展开四条一维切线。" /></figure>
<span lang="en">Loss slices across batch and LR</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2110" title="从 35:10 打开原片（新标签页，原站可能有声音）" aria-label="从 35:10 打开原片（新标签页，原站可能有声音）"><time>35:10</time></a></span></div></header>
<div>
<h4 id="p35-title">把碗横切、竖切各看一次</h4>
<p>上排固定学习率，横着试批量；下排固定批量，横着试学习率。点连起来像碗底，能大致圈出低谷。图中是超参数变化后的终点损失，不是网络权重空间里的损失函数。</p>
</div>
</div>
</div>
</section>

你固定一个批量也好，固定一个学习率也好，切下来这条线都挺像凸的，甚至蛮光滑。这样找最低点就省心，至少有把握不会找得太偏。反过来，假如到处锯齿一样，你连该不该靠铺网格来做这件事都会怀疑。希望这给你们一点有关超参数空间平滑程度的直觉。

> **编者限定**　34:25 附近讲者对所报尺寸带有保留。这里观察的是这组切片，不是一般的联合凸性证明，更不能从几条切面证明训练网络是凸优化。

<div id="step-trend" tabindex="-1">

### 35:20–36:40　为什么右图挤成一束，左图却分开了？

</div>

有一个总体趋势我觉得特别有意思。就我读过的相关论文，我一时还想不起明确反驳它的证据。先看右图，最合适的批量似乎主要只取决于总共拿多少数据来训。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 沿相同横坐标，对比不同颜色"><img src="assets/slides/cs336-11-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：右图批量对数据量，各种模型的点接近同一带；左图学习率对数据量，各种颜色分层。" /></figure>
<span lang="en">Step Law · data and parameter trends</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2140" title="从 35:40 打开原片（新标签页，原站可能有声音）" aria-label="从 35:40 打开原片（新标签页，原站可能有声音）"><time>35:40</time></a></span></div></header>
<div>
<h4 id="p36-title">沿相同横坐标，对比不同颜色</h4>
<p>在左图只跟一种颜色走，是固定模型、多喂数据。竖着跨颜色，是固定数据、放大模型。页脚特别提醒：换成 WSD，学习率对数据量的趋势可能不稳。这个限定不要丢。</p>
</div>
</div>
</div>
</section>

横轴是数据量。点的颜色不同，是不同的模型。它们差不多都沿着同一条线走。这是双对数坐标，所以你会期待一个关于 D 的幂律。

再看左边，学习率完全是另一幅样子。从蓝色到粉色，模型越大，合适的学习率越低。可多给数据，学习率反而更高，这点有些违反直觉。我觉得它可能很脆弱，另有文章主张 D 的作用方向应该倒过来。至少这一次实验里，趋势看得相当清楚。

<div id="transfer-data" tabindex="-1">

### 36:40–38:04　从稠密到混合专家容易，换一批文本呢？

</div>

另一方面，大家对学习率也不是全无把握。我来问问，要你们明天练一个语言模型，起手大概会选多少？千分之一，万分之一？说起从哪个范围试起，许多人其实有些共同的直觉。这种粗略的稳定性倒常常成立。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 黄星离红叉隔了几条等高线？"><img src="assets/slides/cs336-11-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：上排更换混合专家模型的稀疏条件，下排更换语料，包括双语、混入代码和以代码为主的设置。" /></figure>
<span lang="en">Robustness across MoEs and datasets</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a></span></div></header>
<div>
<h4 id="p37-title">黄星离红叉隔了几条等高线？</h4>
<p>黄色星号是公式预测，红叉是直接搜索得到的低点。上排先大致对齐活跃参数；下排看星和叉有没有一起挪动。图标题里留了问号，传得过去的是哪一部分仍要逐项看。</p>
</div>
</div>
</div>
</section>

他们拟合出来的关系，放到混合专家模型上还能用到一定程度。黄星小了点，大家仔细看，那是预测；红叉才是直接在混合专家模型上找的最优点。大体控制住活跃参数量以后，换成混合专家，并没有一下子变成完全不同的规律。

我会更提防另一件事：换掉训练数据。学习率和批量的好位置都挪了一些。也就是说，这些公式里的具体数字，可能比你想象中更依赖用来训练的那批数据。

<div id="joint" tabindex="-1">

### 38:04–39:22　同时增加模型和数据，两个方向会打架吗？

</div>

再把[刚才的汇总表](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p33)打出来看一下。最后的样子很简单，批量或许接近数据量开平方再乘一个数。学习率随批量、或者说随数据量增大而往上走，随模型放大往下走。

在很多实验里，模型和数据本来就是一起加的。这么想就没那么怪了。我的意思是，沿着前两讲说的那种联合缩放路线，N 和 D 都受计算预算驱动。两个方向的作用会相抵一部分。总体上计算量上升，学习率仍然下降，批量仍然上升。大方向回到了 DeepSeek 那个样子，指数当然未必相同。

> **画面与编者验算**　约 38:10–39:00 的抽样又是第 33 页。若举例让 N 和 D 同时翻倍，学习率倍率按末行是 $2^{-0.713+0.307}=2^{-0.406}$，约 0.755，并没有完全抵消。[把这条路径拆成两个单独的实验](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=drift-path)。

所以某种意义上，这是 DeepSeek 那种分析的更新、更大规模的版本。如果你走经验拟合这条路，可以这样研究学习率。超参数这部分先讲到这儿，有问题随时打断我。

## 换优化器，到底能省多少？

<div id="borrow" tabindex="-1">

### 39:22–41:39　问答：现成的公式够不够，还得自己跑网格吗？

</div>

下面我要讲优化器。架构那一讲已经塞得太满了，没来得及讲。可是完全不讲优化器，我觉得也太对不起大家。正好它本身就依赖规模，放在这一讲里，可以顺便谈谈最近有哪些新进展，和规模有什么关系。哦，你说。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 左边跑得快，右边还会一直领先吗？"><img src="assets/slides/cs336-11-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：左图为 NanoGPT 竞速中的验证损失对墙钟时间，右图为固定数据配比下不同模型尺寸相对 AdamW 的加速。" /></figure>
<span lang="en">Optimizers and scale</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2360" title="从 39:20 打开原片（新标签页，原站可能有声音）" aria-label="从 39:20 打开原片（新标签页，原站可能有声音）"><time>39:20</time></a></span></div></header>
<div>
<h4 id="p38-title">左边跑得快，右边还会一直领先吗？</h4>
<p>左图要在同一损失高度横着找时间，越靠左越快。右图以 AdamW 为 1，要在同一模型尺寸上竖着看。右图纵轴不是左图秒数的直接换算。</p>
</div>
</div>
</div>
</section>

**同学 · 39:57**　我正想怎么理解这件事。既然有了这些缩放关系，是不是直接拿来用就好，不必再自己扫网格？

**Hashimoto**　得看你在哪个范围里。先给线上的同学重复一下问题：直接套用缩放律，还是自己做网格搜索？这取决于你有多少计算预算，以及有多需要一次就选准。

比如阶跃这条关系，如果你的计算规模跟他们铺网格的位置差不多，我会觉得这是一组相当好的默认值。让我在它和拍脑袋想一个数之间下注，我会押它。

可是轮到你自己做一轮很大的预训练，配方总有点不同。比方说，有人特别相信应该用很强的权重衰减，这套配方就真要用上去。你能肯定这样还按同一条关系缩放吗？那就值得自己再做不少实验。刚才那些报告一家家重做以前的分析，我想也有这个原因。小差别累积起来，大家总要检查一下，大方向还对不对。

这件事等下讲优化器还会遇到。早些时候我跟 **`[MUTED]`** 也谈过。缩放律看起来特别科学：把线拟合出来，向外延长。可最后有相当大的成分仍然靠判断。我到底信不信阶跃这批实验的设置和我足够相似，结果能搬过来？两边总有些细小差别，不可能完全知道。

> **画面与缺词**　40:10 的教室远景可见第 38 页，41:30 又指向[第 33 页的规律汇总](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p33)。41:14.487–41:16.570 的字幕含消音标记，不补身份。41:35.930–41:39.870 无字幕。

<div id="speedrun" tabindex="-1">

### 41:39–43:39　一次很短的竞速，能替大训练作决定吗？

</div>

现在总算能聊优化器了。过去一两年，不只是语言模型，我觉得整个深度学习的优化器都出了挺让人兴奋的进展。先看[第 38 页左边](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p38)的故事。NanoGPT speedrun 是我们作业一的灵感之一。模型非常小，训练时间也短。目标是尽快到某个损失，我忘了具体是三点几。大家就在这个基准上不断挤出一点提升。

其中相当醒目的一次，是图里紫色这条 Muon。蓝色的 Adam 正好被绿色压着，不好看清。拿绿色和紫色之间的距离来感受一下，只是换了个优化器，看上去就赚了不少。每走一步也没比 Adam 慢多少，真不错。

可是放大以后呢？换到右边，看一批缩放实验，好像就没那么好了。搞研究时这种麻烦非常常见。手里有个小实验，有个明知道会受规模影响的东西，比如优化器，小的时候收益又很大。你接下来对大模型该怎么办？

与其给一条特别肯定的处方，我更想把这个故事讲完。听完你就能感觉到，现在有哪些办法可以试，又有哪些事我们还没法知道。小的时候想出个好点子，一放大却不灵了，到底差在哪儿？

<div id="baseline" tabindex="-1">

### 43:39–45:00　只动一下 AdamW，原先的优势还剩多少？

</div>

接下来几张图，取自 Kaiyue、Tengyu、Percy 和 David 那篇大规模比较优化器的工作。他们想把比较做得更好。这里面既有关于缩放的教训，也有很基本的深度学习实验常识。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 先问基线有没有调好，再比新方法"><img src="assets/slides/cs336-11-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：左图比较 130M 模型在 C4 英文上的损失，AdamW 出现两次；右图比较 Lion 与 AdamW 对权重衰减的敏感性。" /></figure>
<span lang="en">Hyperparameter tuning can reverse a comparison</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）" aria-label="从 44:00 打开原片（新标签页，原站可能有声音）"><time>44:00</time></a></span></div></header>
<div>
<h4 id="p39-title">先问基线有没有调好，再比新方法</h4>
<p>左图棕线的学习率为 0.0006，红线为 0.008。看同一损失高度需要多少步，图中标出了约两倍的差异。右图绿线最低处在约 0.6，红线谷底却在约 0.1。</p>
<p>右上角列出这组工作的作者：Kaiyue Wen、David Hall、Tengyu Ma 和 Percy Liang。左右两图是不同问题，不要把横轴上的数值混用。</p>
</div>
</div>
</div>
</section>

这么基本的一件事：不同模型用的超参数可能不同，放大时甚至连变化指数都不一样。拿 Adam 作基线，你得认真调它。要是调成深棕色这条，别的算法全都显得比它强。一改学习率，哎，刚才的收益怎么都没了？

再看右边。学习率也许已经选得很好，别的东西还没动，比如权重衰减。你说为了公平，两边都用同一个系数。可要是挑了这里一个很小的数，绿线代表的方法就会比用它自己的最佳衰减时差很多。

严格说来，这一条还不是缩放问题，却是凭实验做机器学习时非常重要的事。接下来才是跟今天更直接相关的部分。

<div id="both-axes" tabindex="-1">

### 45:00–45:58　只有一条从小到大的横轴，还漏了什么？

</div>

要研究一个算法在放大时会怎样，我总觉得有两个变量得记着看。这篇论文正好把它们大致都展示出来了。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 左图换尺寸，右图换数据配比"><img src="assets/slides/cs336-11-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：左图固定为基准词元配比的 8 倍，横轴模型尺寸从 130M 到 1.2B；右图固定 520M，横轴是相对数据量。" /></figure>
<span lang="en">Optimizer scaling · two axes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2830" title="从 47:10 打开原片（新标签页，原站可能有声音）" aria-label="从 47:10 打开原片（新标签页，原站可能有声音）"><time>47:10</time></a></span></div></header>
<div>
<h4 id="p40-title">左图换尺寸，右图换数据配比</h4>
<p>左图看相对 AdamW 的加速，从 1.4 左右回到 1.1 左右，表示优势缩小，并不是时间变成了原来的 1.1 倍。右图看 C4 英文损失，越低越好。横轴 1、2、4、8 是相对参考配比的倍数，不是原始词元个数。</p>
</div>
</div>
</div>
</section>

第一条轴是计算。保持模型和数据的比例不变，两者绑在一起长，图上虽然写的是模型大小，实际上你也在改变总计算。每次做这样的研究，都该看看随着计算量上升，趋势怎么走。

把 Adam 的相对值按定义放在 1，其他算法跟它比。小规模上 Muon 非常漂亮。模型变大，优势却在往下掉。要是你正指望它在大模型上大显身手，这图就没那么讨人喜欢了。

<div id="ratio" tabindex="-1">

### 45:58–47:23　小模型读很多遍，大模型只读一点，谁受益？

</div>

另一条要时刻当心的轴，就是数据量除以模型大小，这里叫 Chinchilla ratio。为什么如此重要？有些算法在参数相对多、数据相对少的时候特别有用。也许它暗中起了些正则化作用；也许它用数据不算省，但在计算上有优势。这样就可能在比值小的一边表现很好。

反过来，每个参数能分到大量数据的时候，可能有另一类算法占上风，比如它能把知识更有效地装进有限的参数里。这是个很大的混杂因素。不少论文在模型大小这一轴上做得相当仔细，却忘了查这条轴，或者根本没计算预算再查。

这件事很多时候重要得出乎意料。倒是眼前这个例子，影响不算大。你看右边，换了几档数据配比，各条线之间的相对差别还比较一致。可不能指望次次这样。研究新算法，要把两条轴都记在心里。[用相同算量换一对模型与数据试试](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=two-axes)。

<div id="broken" tabindex="-1">

### 47:23–49:21　一路贴着直线，为什么最后还是炸了？

</div>

换一种新算法，或者哪怕只换一套设置，要确认它真能一路放大，其实很不容易。这张图来自 Will Held 参与的 Marin。Marin 是 Percy 那个开放语言模型训练项目。他们想验证的也就是一套具体的超参数。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 虚线以左漂亮，虚线以右才见真章"><img src="assets/slides/cs336-11-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：左侧按计算预算分组找低点，右侧分开拟合与留出验证，最后一个叉标记训练发散。" /></figure>
<span lang="en">When extrapolation fails</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=2910" title="从 48:30 打开原片（新标签页，原站可能有声音）" aria-label="从 48:30 打开原片（新标签页，原站可能有声音）"><time>48:30</time></a></span></div></header>
<div>
<h4 id="p41-title">虚线以左漂亮，虚线以右才见真章</h4>
<p>图中配置包括 Cautious AdamC 和按批量平方根调整学习率。竖虚线右侧先标差约 0.8%，再有一处差约 2.5%，最远的叉没有可比的最终损失。别把画叉的位置读成一次正常收敛。</p>
<p>课件把改进归在参数化、缩放和优化器调整这一组变化上，没有单独隔离出哪一项是充分原因。</p>
</div>
</div>
</div>
</section>

一个叫 Cautious AdamC 的 Adam 变体，按平方根调批量和学习率，再加一些看着相当常规的东西。分析也和大家见过的差不多。这里的好处是，一群人在公开做实验，不是只给你看论文里成功的那一次，连失败的训练也摆出来了。

就看到竖虚线为止，多漂亮的一条缩放线。再放大一点，差了一点。再往前，差得更多。然后，哇，这一次已经不行了，直接发散。好几个数量级都整整齐齐，到下一个规模可以突然不再沿直线走，接着一下就崩了。

他们后来把类似 μP 的参数化处理得更仔细，又换了优化器，才在更宽的范围里得到好看的趋势。所以别看我站在这儿说“大家都该做缩放实验，把学习率也一起放大研究”，真做起来并不容易。相当一部分时候，你拿到的就是这种图。哪儿都不太对，还说不清到底出了什么事。

> **编者注**　47:48 左右的口述很短，按页脚应读作学习率随批量的平方根缩放。48:16 的数量级只说到“10 的二十几次方”附近，不补成精确的临界值。49:15.980–49:18.460 没有字幕。

## Muon：把整张更新表当作矩阵

<div id="muon" tabindex="-1">

### 49:21–51:15　为什么要在动量和更新参数之间加一行？

</div>

我想用几分钟把 Muon 的故事讲完。之所以非得比刚才讲得再细一点，是因为它已经进了很大规模的训练。这门课要不要收一个新研究题目，常用的一条标准就是：真有人在大训练中用过吗？Muon 现在过了这道门槛。再说，算法本身也很有意思。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 先用手遮住算法第 5 行"><img src="assets/slides/cs336-11-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：左侧伪代码先求梯度，累积动量矩阵 B，再得到 O 并更新参数。右侧是 8 张 H100 上的竞速曲线。" /></figure>
<span lang="en">Muon · a matrix update</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></span></div></header>
<div>
<h4 id="p42-title">先用手遮住算法第 5 行</h4>
<p>遮住第 5 行，拿动量直接走一步，就是常见的动量思路。揭开后才看出，送给第 6 行的是经 Newton–Schulz 近似处理过的 O，不是原来的 B。</p>
<p>右图图例列的是每步耗时，Adam 约 139 毫秒、Muon 约 142 毫秒。横轴则是累计墙钟时间，每步略慢和较早达到同一损失并不矛盾。</p>
</div>
</div>
</div>
</section>

先别看那一行——抱歉，是先忽略第 5 行。这样几乎就是常见的动量优化器：算梯度，把上一次积累的动量乘一个系数，再加上这次的梯度，得到新的 B。拿这个带动量的方向去更新参数。

有个我觉得很跳出常规的想法。普通梯度更新基本上把参数当成一堆同样的数。可是神经网络里的参数真都一样吗？RMSNorm 有一排参数，是向量；注意力和前馈层里有不少是矩阵。矩阵跟向量也许就值得区别对待。

矩阵能看什么？能看谱。谈矩阵会提到特征值、奇异值。现在盯住奇异值，能不能对它们动点手脚？

<div id="spectrum" tabindex="-1">

### 51:15–52:51　压小大的、抬高小的：是哪一个东西的奇异值？

</div>

算好梯度，累积好动量，拿到这一步的 B。原本下一步要把它送到第 6 行。现在先送进第 5 行，做这里叫 NewtonSchulz5 的操作。它想做什么？近似把这个 B 正交化。

看课件下方，想象先把 B 分解成 $U S V^\top$。把中间那些奇异值都调到 1。特别大的压回来，特别小的抬起来。然后剩下 $UV^\top$，这才是接下来要用的方向。

如果你已经对 AdaGrad 或者 Adam 有点直觉，可以这么想。那边按过往梯度的大小给一个个坐标调尺度，让坐标上的步子大致可比。这里换到矩阵的奇异方向上，让各个方向的作用大致一样大。要谈这组方向，自然得先有一张矩阵。所以 Muon 是用在矩阵型参数上的优化器。至于向量型的，你也许照旧用 AdamW。

还有一个工程细节，真正跑的是 Newton–Schulz，这是一套主要靠矩阵乘法来逼近刚才那个操作的办法。硬件能高效地做，并没有精确地完成一次正交化。

> **编者校读**　这里改的是动量形成的更新，不是让模型权重本身变成正交矩阵。矩形矩阵和秩亏情形不能一律说“所有方向都变成 1”；下方的理想式只保留非零奇异方向时，原来的零方向仍为零。[看一张可直接验算的更新矩阵](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=muon-map)。

<div id="kimi" tabindex="-1">

### 52:51–54:44　竞速、放大实验、正式训练，各能证明什么？

</div>

为什么花这么长时间说它？首先，它在 NanoGPT 一类竞速上很强，本来也是做这类实验时发现的。然后，像前面看到的，有缩放研究说，随着规模上升，Muon 的好处变小了。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 三幅图没有做同一种比较"><img src="assets/slides/cs336-11-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：左为小模型竞速，中为相对 AdamW 的加速随规模变化，右为 Kimi K2 一条很长的训练轨迹。" /></figure>
<span lang="en">Muon and scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a></span></div></header>
<div>
<h4 id="p43-title">三幅图没有做同一种比较</h4>
<p>左图看同一目标谁先到，中图看领先幅度还剩多少。右图横轴换成万亿词元，只画了一套训练过程。顺利走到右侧并没有给出同预算、同模型的 AdamW 反事实。</p>
</div>
</div>
</div>
</section>

刚看到这个算法时，我想，挺有意思，会有人把它放大吗？后来有人做了这件事，结论是，可能没有那么好用。我以为故事就到这儿了。谁还愿意拿真正的大笔预训练预算再试一次？

> **字幕缺词 · 53:24.530–53:26.830**　做放大实验的人名处标为 `[INAUDIBLE]`，不由前面讲过的论文反推是谁。

结果 Kimi K2 出来了。整次训练真的以 Muon 为主，还加了些防止训练炸掉的东西。他们碰到了不少不稳定问题。可 Kimi K2 是一个相当好的模型，整条训练曲线看起来也合理。所以，Muon 在大规模能不能用？能。它比 Adam 好不好？在这个规模上，Kimi K2 并没有给出能回答这件事的消融实验，我们不知道。

这故事的意思，就是事先判断一个东西能不能在大规模奏效，太难了。可我们一直以来做研究的办法，确实就是先做大量小实验，再把东西放大。NanoGPT 这种竞速还是值得重视。我们从中得到不少想法，有些最后真的进了大模型。以后会不会有人继续在大规模做消融，把 Muon 和 AdamW 到底谁好这件事弄清楚？这些问题很有意思，现在还没答案。

<div id="svd-qa" tabindex="-1">

### 54:44–55:34　问答：在 GPU 上分解矩阵，不是很慢吗？

</div>

我停一下。优化器这一节到这儿。刚才一下引进了 Muon 这个以前很少讲的新题目，想确认大家都跟上了。请讲。

**同学 · 54:58**　……在 GPU 上会更快吗？

**Hashimoto**　给大家重复一下，问的是在 GPU 上做奇异值分解，SVD 快不快。并不快。但他们没在做 SVD。他们用的是 Newton–Schulz，只用有限轮、以矩阵乘法为核心的计算，去逼近正交化的过程。

想一想，这里面有几个各自很巧的点。一个是先把它当作一整个矩阵看。再一个，想到要正交化。还有系统那一块，居然能用这样的迭代去做。这几件事都很有意思。

> **字幕边界**　54:58.020–55:02.460 的原问有两处 `[INAUDIBLE]`，55:02.460–55:03.260 的短回应也有一处。SVD 来自讲者随后完整的复述。55:00 的抽样是讲台，不用后文重建问题原句。

<div id="groups-qa" tabindex="-1">

### 55:34–56:17　问答：每层甚至每个参数，都能选自己的优化器吗？

</div>

**同学 · 55:34**　这些超参数和……是一样的吗？

**Hashimoto**　这里的超参数？不，是不同的。有一批人在做类似 Muon 的工作。比如 Jeremy Bernstein，我记得他在说，每层都应该有自己的学习率。再往前推——不，准确说，是每层都该有自己的优化器。

把这想法推到头，Transformer 里的每个参数都不一样，那为什么不给每一个配自己的优化器呢？这样也就得为每一个调超参数了。我可不想干这个。但谁知道呢，也许这就是优化的未来。

> **字幕边界**　55:34.820–55:40.120 的问题中间有 `[INAUDIBLE]`，究竟拿哪两组参数作比较不可确定。小节标题概括的是讲者顺着问题展开的设想。

<div id="interaction-qa" tabindex="-1">

### 56:17–57:22　问答：先调两个数再调其他的，会漏掉相互作用吗？

</div>

**同学**　只把学习率和批量挑出来，选出这里面最好的结果，然后再拿这个组合去调别的。这样做有多可靠？它们不会互相影响吗？

**Hashimoto**　我把问题理解成：这么多人只在学习率和批量上铺网格，可它们想必会和一大堆别的超参数互相影响。你不担心吗？担心。当然担心。可是把所有维度都铺开，组合数是指数增长的。没有办法把整个空间试完。

所以现实中常常先对最让人不放心、结果最敏感的东西铺网格。真调过模型就知道，学习率实在太重要了，大家会在它上面下很大功夫。至于权重衰减这样的量，也许等前面定下来，再单独扫一遍，让结果相对这个参数在附近尽量好。好，接下来讲最后一部分。

> **画面 · 约 57:20**　远景又能看到[第 42 页的 Muon 算法与竞速曲线](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p42)。这个问答没有给出高维联合最优的保证。

## μP：让变宽前后的特征走差不多大的一步

<div id="mup" tabindex="-1">

### 57:22–58:29　究竟想让哪一个数不再移动？

</div>

最后来讲 μP。这东西有点神秘。已经有不少论文，甚至有不少实现，可我不觉得大家连底层的数学、实现到底该怎么写都达成了一致。不过有一组想法是共同的，看起来也确实有用。我讲讲我自己怎样理解这一整套研究。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 看横轴上的谷底，而不是把几条曲线叠成一条"><img src="assets/slides/cs336-11-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：左侧两幅图用不同线条表示宽度；右侧表按宽度倍率 r 调整矩阵类参数等的初始化方差、AdamW 学习率和输出乘数。" /></figure>
<span lang="en">Maximal update parametrization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3450" title="从 57:30 打开原片（新标签页，原站可能有声音）" aria-label="从 57:30 打开原片（新标签页，原站可能有声音）"><time>57:30</time></a></span></div></header>
<div>
<h4 id="p44-title">看横轴上的谷底，而不是把几条曲线叠成一条</h4>
<p>左图中低点随宽度移动；中图中几条曲线的低处更集中。右表是一种实现口径：两条轴都扩张的权重，学习率和初始方差各除以 r，输出另有乘数。方差除以 r 不等于标准差除以 r。</p>
</div>
</div>
</div>
</section>

想达到什么，图已经说得很清楚。放大模型，这里暂时**只改宽度**，平常你会看到最佳学习率挪动。理想中我不希望它挪，无论多宽，合适的还是那一个数。

为了做到这件事，我愿意动哪些东西？每一层的初始化可以单独改；不同参数的学习率也可以改。有时我还愿意随着规模把残差分支放大或缩小。这些就是手里的调节手段。那实际好不好用？

<div id="cerebras" tabindex="-1">

### 58:29–59:46　预测稳定，和目标模型真的训过，是哪两件事？

</div>

有几组人做过挺深入的实验。Cerebras 本来是做芯片的，也有训练语言模型的团队，跟做过早期缩放研究的 Hestness 有关。我很喜欢他们做的一些事，最近还写了不少关于语言模型怎样用 μP 的文章。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 别把蓝线覆盖的范围全算到橙线上"><img src="assets/slides/cs336-11-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：左图是几套模型的测试损失对总 FLOPs，右图单看相对拟合线的偏离；下方摘录写明代理和目标范围。" /></figure>
<span lang="en">Cerebras-GPT</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3520" title="从 58:40 打开原片（新标签页，原站可能有声音）" aria-label="从 58:40 打开原片（新标签页，原站可能有声音）"><time>58:40</time></a></span></div></header>
<div>
<h4 id="p45-title">别把蓝线覆盖的范围全算到橙线上</h4>
<p>蓝色 Cerebras-GPT 系列覆盖约 0.1B 至 13B。框内说的 μP 变体先在 40M 调参，再迁移到最高 2.7B。橙色虚线继续往右是预测，不是整条线上都训练过 μP 版本。</p>
</div>
</div>
</div>
</section>

几年前那批 Cerebras-GPT，从大约一亿参数到一百三十亿参数，按通常的配比做训练；里面还另有一个 μP 变体，想把调参做得更有效。挺好的一点是，用上这种参数化以后，拟合的关系看起来稳定多了。实际模型离按 μP 得到的预测很近。不用它的那批，预测误差起伏大得多。

所以他们说，μP 也许是个挺好的主意。算上前面 MiniCPM 这些例子，确实已经有人在相当的规模上用过它的不同版本。我还可以继续列模型，不过更有意思的可能是，回过头来把想法和数学讲清楚。

<div id="spectral-paper" tabindex="-1">

### 59:46–60:39　一种从矩阵放大倍数出发的解释

</div>

如果有兴趣，想找一篇相对好读的文章，我会推荐屏幕上这篇。对我来说，它讲得最清楚。Greg Yang 开创的这条研究路线，有一整个 Tensor Programs 系列，我读起来觉得很难啃。也做过 Muon 相关工作的 Jeremy Bernstein 参与了这篇文章。与其说是回顾，不如说换了一套框架来讲，我觉得挺容易读。还有些物理学家的讲法也很有意思，Cerebras 的人也解释过一点。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 把初始化和更新拆成两道检查"><img src="assets/slides/cs336-11-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：题页列 Greg Yang、James B. Simon、Jeremy Bernstein；蓝框分别写第零步的激活和走一步后的激活变化。" /></figure>
<span lang="en">A Spectral Condition for Feature Learning</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3690" title="从 61:30 打开原片（新标签页，原站可能有声音）" aria-label="从 61:30 打开原片（新标签页，原站可能有声音）"><time>61:30</time></a></span></div></header>
<div>
<h4 id="p46-title">把初始化和更新拆成两道检查</h4>
<p>A1 看刚初始化时，一个典型坐标多大；A2 看走一步后，它改变多少。在层宽增加时，两者都希望不爆炸，也不一起退到零。页脚把单坐标和整条向量的长度联系起来。</p>
</div>
</div>
</div>
</section>

> **阅读分工**　上面是讲者推荐的谱条件文章。另一个问题是，真正把小模型调好的数搬到 Transformer，如何分参数组？[课程资料读的是 Yang 等人的 Tensor Programs V](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-roles)，不要把两篇当成同一份推导。

<div id="invariants" tabindex="-1">

### 60:39–62:31　激活不爆炸就行了？还得看改动有多大

</div>

回到这篇文章。用一种很像物理学的思路想：把网络变大，先只加宽。我希望走向很宽的极限时，有两件事保持不变。

第一，初始化好以后，随便给点输入，激活大体还是那么大。要是网络一加宽，激活就爆掉，或者反过来缩到零，那是我选的参数化不对。无论网络多宽，激活总该在差不多的尺度上。这一点很自然。

第二，走一步梯度，激活本身得有实质的变化，典型变化的大小也别随宽度跑掉。这就是这里所说的**特征学习**。熟悉理论的同学也许想到神经切线核。在那种极限里，隐藏激活的变化反而可能随着宽度增长而消失。我们想要的不是这个。网络已经很大了，也还是希望它能改变，能学出特征来。

我一会儿说一个激活，一会儿说一整层的范数。注意这两件事。每个坐标都在常数量级，一整排的长度就该是这一层隐藏单元数的平方根量级。记住这个就行。

> **编者校读**　61:23 附近口头说 O(1)，66:52 附近又提及 O 和 Ω。第 46 页写的是 $\Theta(1)$，强调既不过大也不退化。只写上界，变化全为零也能满足。这里看的是一层的典型尺度，并非要求每一个具体坐标都不为零。[用两种宽度比较坐标与向量长度](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=width-check)。

<div id="init-scale" tabindex="-1">

### 62:31–65:18　第一步：一个矩阵该把上一层的长度放大多少？

</div>

我觉得 μP 有意思的地方在这儿。起点特别简单，听上去也很顺，你们可能都愿意接受。然后我们再加好几个相当强的假设，最后却会掉出来一组很简洁的规则。

先实现 A1。假设是一串线性层，没有非线性。每一层的权重用高斯随机数初始化，方差是 $\sigma^2$。现在问，这张矩阵的谱范数有多大？我不要求大家在这里推它。用高斯随机矩阵算子范数常见的集中结果，可以把典型值写下来。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 给定输入宽和输出宽，倒过来选初始尺度"><img src="assets/slides/cs336-11-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：上方用高斯矩阵估计算子范数，中央提出标准差的候选式，下方归纳框把前一层长度换到这一层。" /></figure>
<span lang="en">Deriving μP · condition A1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）" aria-label="从 65:00 打开原片（新标签页，原站可能有声音）"><time>65:00</time></a></span></div></header>
<div>
<h4 id="p47-title">给定输入宽和输出宽，倒过来选初始尺度</h4>
<p>输入有 m 个数，输出有 n 个数。上一层长度约在 √m 这个量级，这一层想要 √n，所以期望的放大尺度是 √n 除以 √m。页底特意提醒，乘上算子范数算到的是上界。</p>
<p>本页用带星号的矩阵范数表示谱范数，即最大奇异值，不是将奇异值相加的核范数。约 65:00 的预览能辨出这页推导，蓝框和细部排版以 PDF 为准。</p>
</div>
</div>
</div>
</section>

有些高维情形下，我会拿输入的长度乘上算子范数，近似看作输出的长度。这个乘积总是一个上界。它什么时候真能近似到我们需要的程度？这里先当成一个假设。要是能这样估，就可以反过来选 $\sigma$，让各层、各种宽度都满足前面的要求。

拿上一层作归纳起点。假定它已经对了，长度是上一层单元数开平方那个量级。现在看这一层，算子范数是输入和输出维数的函数。我先猜一个 $\sigma$，你可以说像是凭空变出来的，没关系，代回去试试。

得到的比值是输出数除以……抱歉，是**输出数的平方根除以输入数的平方根**。再乘上上一层的长度，分母正好消掉。于是这一层留下的是它自己单元数的平方根，还有些低阶项，我就不追了。这就是这个猜法的来历。里面用了近似等号之类的假设，不过作为估大小的办法，A1 还算简单。

> **回看与疑词**　63:48–64:03 的口述记录有“square root of L minus 1”。约 64:00 画面回到[第 46 页](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p46)，64:10 再见本页。按两页的记号，开根的是上一层的宽度 $n_{\ell-1}$，不是层号 $\ell-1$。64:29 附近讲者随即修正了比值的读法。

<details><summary>编者补算：为什么“最大放大倍数”不能证明每个输入都放大这么多？</summary>

取 $m=n_{\ell-1}$，$n=n_\ell$。对任意向量 $h$，有 $\|Wh\|_2\leq\|W\|_{\rm op}\|h\|_2$。若有个方向被 W 压到零，沿它输入就看不到最大放大倍数。独立零均值高斯矩阵在高维的谱尺度约为 $\sigma(\sqrt m+\sqrt n)$，于是课件试的是

$$
\sigma=\frac{\sqrt{n/m}}{\sqrt m+\sqrt n}.
$$

这只把谱尺度调到 $\sqrt{n/m}$。口述还试着用出入维度的相对大小解释近似，但那本身不能保证对齐，更不能保证误差只剩低阶项。[看同一矩阵对两种方向的反例](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=spectral-bound)。

</details>

<div id="rank-one" tabindex="-1">

### 65:18–66:34　第二步：一次更新哪里真能取到等号？

</div>

A2 就有点棘手了。我要管的是更新，而且这里只考虑一个很窄的情形：深线性网络，一批里只有一个样本，用普通随机梯度下降，也就是 SGD。

这一层的权重改变量会长成什么样？从后面传回来的损失梯度，和上一层的激活，做一次外积。这就是反向传播给你的秩一更新。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 改了权重，上游送来的东西也变了"><img src="assets/slides/cs336-11-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：上面写出一个样本的梯度外积，中间将激活变化写成两组，蓝框再逐一估算展开后的三项。" /></figure>
<span lang="en">Deriving μP · condition A2</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a></span></div></header>
<div>
<h4 id="p48-title">改了权重，上游送来的东西也变了</h4>
<p>第一组是旧矩阵乘输入的变化量；第二组是新添的权重乘更新后的输入。把后一个括号拆开，就出现“只改输入”“只改权重”和“二者都改”的交叉项。</p>
<p>看第二项的等号：产生这次更新的输入，恰好也是拿来测它的输入。第三项乘的却是输入的变化，页底写的是上界。不应顺手给第三项也换成等号。</p>
</div>
</div>
</div>
</section>

有了权重的改变量，激活怎么变？先写这一层原来就是矩阵乘上一层的输出。把前后两个版本都写出来，展开，相减，正好得到屏幕中间这一行。一组来自上一层激活改变，还有一组是因为本层的权重也变了。第二组里还带着前一层那份变化。

<details><summary>编者辨析：口头先数两组、后来数三项；秩一指谁？</summary>

仍用 $h$ 表示旧输入，$g$ 表示对这层输出的损失梯度，$\eta>0$。单样本给出的 $\Delta W=-\eta gh^\top$ 秩至多一；两向量都非零才是秩一。65:53 附近的“rank 1”不能理解成前向权重 W 必然秩一。

$$
\begin{aligned}
\Delta y&=(W+\Delta W)(h+\Delta h)-Wh\\
&=W\Delta h+\Delta W(h+\Delta h)\\
&=W\Delta h+\Delta Wh+\Delta W\Delta h.
\end{aligned}
$$

第二行两组，第三行三项，都是精确展开。课件中间行左端下标看似 1，按上下文取当前层 $\ell$。这里用 y 和 h 区分输出与输入。

</details>

<div id="no-cancel" tabindex="-1">

### 66:34–68:49　三项各有多大，加起来就一定有多大吗？

</div>

我想挨个看这三项，希望都能按这一层宽度的平方根来估。为什么要这个量级？回头看 A2，一次更新之后，单个激活的变化得有常数量级；换成整层的长度，就是宽度开平方。几项都在合适的尺度上，又没有抵消，那加起来也该是我们要的大小。

你们大概已经看出，不那么令人放心的地方在一个个往上加。我们刚又假定没有抵消之类的事情。现在千万别以为 Tatsu 在这里给你做严格的数学证明。我只是在记每一项的量级，然后问，在这些假设下，它大概得有多大？这是偏物理的估法。对物理学家可没有不敬的意思。

> **画面回翻**　约 67:00 回到 A1、A2，67:10 再见第 48 页。约 67:50 短暂出现下一页，68:00 又回到上面的三项。因而先把这三项讲完，再摆下一页。

不好意思，往回一页，把这儿说清楚。第一项几乎就是归纳假设。前一层的变化量先假定已经对了，再用刚才 A1 里估矩阵的办法，这一层也就有了合适的尺度。

剩下两项就麻烦些。它们都牵涉权重改变量的算子范数，再乘上一层宽度的平方根。我们知道希望它们别超过什么量级，又希望权重这次确实能造成足够的变化，于是可以反过来解，这个算子范数该多大？这就是下一页的目标：选什么学习率，能让更新大致按输出宽度的平方根除以输入宽度的平方根走？

> **编者限定**　68:12 左右同样要读成上一层的宽度，不是层号。三项分开控尺度，再假定主导项不抵消，是额外思路，不是 A2 直接推出的必要条件。交叉项小一些并不违反 A2。[对同一输入和垂直输入分别做一次更新](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=outer-step)。

<div id="loss-step" tabindex="-1">

### 68:49–70:24　第三步：要倒推学习率，还缺一次损失变化的假设

</div>

这要再添一个假设。我自己觉得，可能是到现在为止最难让人接受的一个。我们假定走一步给损失带来的改变也在单位量级。就是说，模型确实取得了看得见的进展，而且换一个规模，进展的大小仍差不太多。我不确定自己有多信它。不过先把这条写下。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 上一步知道要改多少，这一步还得知道梯度有多大"><img src="assets/slides/cs336-11-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：先写期望的更新算子范数，再用损失的一阶近似及秩一关系，最后得到 SGD 的学习率比例。" /></figure>
<span lang="en">Condition A2 · solving for the learning rate</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4180" title="从 69:40 打开原片（新标签页，原站可能有声音）" aria-label="从 69:40 打开原片（新标签页，原站可能有声音）"><time>69:40</time></a></span></div></header>
<div>
<h4 id="p49-title">上一步知道要改多少，这一步还得知道梯度有多大</h4>
<p>把中间式读成变化幅度。普通 SGD 的更新和梯度反向共线，这才可以把内积的绝对值写成两个长度的乘积。两张矩阵又都至多秩一，才可以将 Frobenius 范数换成谱范数。</p>
<p>课件把“有非平凡进展”简写成 O(1)。若只要求不超过常数量级，不排除进展趋零，就不能倒推出后面写的双侧量级。</p>
</div>
</div>
</div>
</section>

有了这个假设，后面的账倒很干净。损失的变化用泰勒展开的一阶项去估，是梯度和权重改变量做内积。再借用刚才的秩一性质，就能先写成 Frobenius 范数，再写成算子范数。

左边希望是常数量级，右边有一个因子是我们要的输出宽度开根除以输入宽度开根。那梯度这一项就得反过来，输入宽度开根除以输出宽度开根。要的学习率是多少？拿改变量的大小除以梯度大小，两个比值一除，最后就是输出宽度除以输入宽度。

所以，补上了刚才那条假设以后，各项就都解出来了。这是某一层用的学习率。顺便说，换成 Adam，中间有些东西会变，最后得到的是上一层宽度的倒数，下一页再提。

<details><summary>编者补式：为什么不直接把实际损失差写成范数乘积？</summary>

只取这一层的一阶贡献，记 $G=\nabla_W\ell$，则

$$
\langle G,\Delta W\rangle_F=-\eta\|G\|_F^2.
$$

这是带负号的内积，绝对值才是两范数乘积。实际损失差还有其他层和高阶项；用单层的一阶项代表非退化的进展是新假设。若这一项的绝对值为 $\Theta(1)$，又有 $\|\Delta W\|_{\rm op}=\Theta(\sqrt{n/m})$，才在上述条件下得到 $\|G\|_{\rm op}=\Theta(\sqrt{m/n})$，进而 $\eta=\Theta(n/m)$。换成多样本，外积的和未必秩一；Adam 逐坐标缩放，更不能照搬这个等号。

</details>

<div id="fan-in" tabindex="-1">

### 70:24–71:49　把蓝框读成具体规则：输入变宽，哪些步子会缩小？

</div>

走了这么一长串估大小的过程，大家也许只想知道：这对我有什么用？落到设置上，其实是稍微改一改初始化和学习率。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 分开读标准差、SGD 和 Adam 三行"><img src="assets/slides/cs336-11-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：蓝框为简化参数化，下面对照标准初始化与固定学习率，末行强调输出宽小于输入宽时的变化。" /></figure>
<span lang="en">μP recap · initialization and learning rates</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4250" title="从 70:50 打开原片（新标签页，原站可能有声音）" aria-label="从 70:50 打开原片（新标签页，原站可能有声音）"><time>70:50</time></a></span></div></header>
<div>
<h4 id="p50-title">分开读标准差、SGD 和 Adam 三行</h4>
<p>输入宽 m，输出宽 n。标准差的量级先取 1/√m，再乘 1 与 √(n/m) 中较小的那个。因此只有 n 小于 m 时，这个额外系数才小于 1。</p>
<p>这套简化记号把 SGD 的学习率尺度写为 n/m，Adam 则为 1/m。这里只给随维度变化的比例，未指定最佳常数，也不是一份完整 Transformer 的分组表。</p>
</div>
</div>
</div>
</section>

看蓝框，原先常用输入数开平方的倒数，前面说的做法还要看一个来自输入、输出宽度比的系数。这个系数等于 1，就回到了普通的初始化尺度。要是输出比输入窄，就不一样了。

学习率方面，平常也许让它不随模型大小改变。刚才推出来的 SGD 做法是按输出数和输入数的比来调。Adam 更有意思，它跟着输入宽度的倒数走。推导我今天完全不展开。结果是输入很多的那些层用比较小的学习率，不同层有了自己的步长。

> **字幕辨析 · 70:51–71:44**　口述的根号、倒数与“not smaller than 1”互相不易对齐。这里按第 50 页的最小值和页末明确的“小于”条件解释。Adam 是讲者另列的结果，不是把 SGD 那个证明改一个字母就能得到的。[原论文不同的输出层写法](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=out-factor)。

<div id="limits" tabindex="-1">

### 71:49–72:35　比系数更值得记住的是出发点

</div>

刚才细节讲了不少。我想再退后一步说说，为什么我喜欢这个论证。它不只是最后给出了一些有用的东西，走到这套算法的办法本身也特别有意思。

先让网络向某种极限走。接着指定几件在这个过程中应该不变的事情。再添一些假设，看看这些要求会给超参数加上什么约束。约束反过来又告诉你，超参数自己得怎样随规模变化。我觉得这是想出新算法、新超参数缩放规则的一种通用思路，跟大家平时在计算机或机器学习训练里习惯的数学不大一样。

> **画面**　约 72:00 正在切换，72:10、72:20 又能看到第 46 页的两个条件；72:30 是第 50 页的简表。

## 把 μP 放回真实的网络里

<div id="stress" tabindex="-1">

### 72:35–73:55　先复现一次谷底不动的现象

</div>

推导到这里。临结束，我想再给大家看几个经验结果。有位独立研究者写了一篇挺有意思的工作，用各式各样的改动给 μP 做压力测试。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 先给每个参数找到自己那一行"><img src="assets/slides/cs336-11-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：Lucas Dax Lingle 的论文题页下是 Transformer 参数表，分嵌入、注意力、前馈和输出映射；下方另谈注意力缩放。" /></figure>
<span lang="en">A Large-Scale Exploration of μ-Transfer</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4360" title="从 72:40 打开原片（新标签页，原站可能有声音）" aria-label="从 72:40 打开原片（新标签页，原站可能有声音）"><time>72:40</time></a></span></div></header>
<div>
<h4 id="p51-title">先给每个参数找到自己那一行</h4>
<p>看初始化方差和 Adam 学习率两列，别把“量级”与右侧“具体选值”混用。嵌入的学习率保持基础值，注意力和前馈投影另乘与宽度有关的系数，输出映射的初始化方差又是另一个量级。</p>
<p>表下还单列按头宽 D 调整注意力分数的选择。只把优化器的总学习率改掉，无法保证整套约定都落实了。</p>
</div>
</div>
</div>
</section>

你可以把 μP 理解成一套调超参数的程序。用 Adam 时，嵌入、注意力、MLP 里一进一出的投影，还有进 softmax 前的线性层，分别对应不同的缩放规则。不用 μP 又是另一套。

作者把不少语言模型实验在不同规模上重做了一遍。结果也许不意外，正好重现前面 MiniCPM 那种主要现象。如果 μP 处理正确，这里又很受控地只改宽度，那最佳学习率确实可以基本不动。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 横向找最小数，纵向看是不是同一列"><img src="assets/slides/cs336-11-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：基准 μP 与含投影偏置的变体各有宽度 128、512、2,048 三行，横向是五档基础学习率。" /></figure>
<span lang="en">Replicating μP · baseline and projection biases</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4420" title="从 73:40 打开原片（新标签页，原站可能有声音）" aria-label="从 73:40 打开原片（新标签页，原站可能有声音）"><time>73:40</time></a></span></div></header>
<div>
<h4 id="p52-title">横向找最小数，纵向看是不是同一列</h4>
<p>基准三行的粗体 3.695、2.953、2.511 都落在 2⁻⁶。加上投影偏置以后，粗体数换了，所在列没换。这个勾指“在所试网格里选中同一档”，不是连续最优值被证明完全相等。</p>
</div>
</div>
</div>
</section>

普通的 μP 版本是这样，把注意力投影的偏置也包括进来的版本也是这样。两组迁移都挺好。

<div id="gains" tabindex="-1">

### 73:55–75:11　换激活、加增益、换优化器，哪一个会破坏迁移？

</div>

可现实里的模型，还有很多东西不在刚才那套简化分析里。比如 SwiGLU、一些不同的初始化方式、RMSNorm，或者干脆把优化器大改一通。没被那套理论照顾到的改动里，究竟哪一些真的会把刚才的好性质弄坏？

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 把待检验项和失败项分开"><img src="assets/slides/cs336-11-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：列表包含 SwiGLU、平方 ReLU、不同批量、零初始化变体、归一化增益、Lion 和正则化。" /></figure>
<span lang="en">What is μP robust to?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）" aria-label="从 74:00 打开原片（新标签页，原站可能有声音）"><time>74:00</time></a></span></div></header>
<div>
<h4 id="p53-title">把待检验项和失败项分开</h4>
<p>这是一张试验清单，不是禁用清单。每换一项，都要看几档宽度上的低损失区还对不对得上，不能把“没在简化推导里出现”写成“已证实不兼容”。</p>
</div>
</div>
</div>
</section>

结果大部分东西和 μP 放在一起其实还能用。有几样例外。一个是让 RMSNorm 的增益参与学习。这会打破刚才看到的学习率迁移。好在有些时候干脆去掉这个可学增益，效果也损失不了多少，那或许还不算太糟。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 同一个增益放开学习后，粗体列换了"><img src="assets/slides/cs336-11-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：上排是原基准，中、下两组为向量增益和标量增益。表内改用叉表示最优列不再一致。" /></figure>
<span lang="en">Stress test · learnable RMSNorm gain</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></span></div></header>
<div>
<h4 id="p54-title">同一个增益放开学习后，粗体列换了</h4>
<p>看向量增益组。宽 128 时，3.670 在 2⁻⁴；宽 2,048 时，2.553 在 2⁻⁸。中间那行两个候选仅差 0.001。列移动了，实际损失代价仍须逐行计算。</p>
<p>这组结果针对表中训练增益的学习率规则。不能推出拿掉所有归一化就更好，也不能推出任何可学增益都必然破坏迁移。</p>
</div>
</div>
</div>
</section>

还有一些更特别的优化器，比如主要利用更新符号的 Lion，也会遇到问题。只取符号的思路，在精神上和 Muon 等办法有点相似。也许还有别的有趣的改动会破坏 μP 的这项性质。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 看符号更新时，低损失位置怎么换"><img src="assets/slides/cs336-11-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：上方并列 AdamW 与 Lion 的算法框，下方列出 Lion 在三个宽度上的损失。" /></figure>
<span lang="en">Stress test · Lion</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4490" title="从 74:50 打开原片（新标签页，原站可能有声音）" aria-label="从 74:50 打开原片（新标签页，原站可能有声音）"><time>74:50</time></a></span></div></header>
<div>
<h4 id="p55-title">看符号更新时，低损失位置怎么换</h4>
<p>第一行粗体 3.708 在第一档，下面两行粗体落在第二档。上面的 Lion 取的是带动量组合的符号；它不是 Muon 的奇异方向操作。这张表也没有测 Muon 的迁移。</p>
</div>
</div>
</div>
</section>

最后，我觉得最值得担心的是，解耦权重衰减用得强的时候，μP 迁移可能明显出问题。这一项压力测试的失败尤其值得放在心上。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 把衰减项放到更新之外，最佳列还相同吗？"><img src="assets/slides/cs336-11-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：页首把 0.1 作为本例的强衰减，表中最小值从第二列换到第三列，下面对比 L2 正则与解耦衰减。" /></figure>
<span lang="en">Stress test · decoupled weight decay</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）" aria-label="从 75:00 打开原片（新标签页，原站可能有声音）"><time>75:00</time></a></span></div></header>
<div>
<h4 id="p56-title">把衰减项放到更新之外，最佳列还相同吗？</h4>
<p>看 128 那一行的 3.679 和 3.694，再看 2,048 那一行的 2.535 和 2.502。前者偏好第二档，后者偏好第三档。是否值得重调，还要看愿意承受多大的损失差。</p>
<p>这里的“强”是这组设置的称呼。实际累计缩小多少还和学习率、更新次数有关，不能拿 0.1 当作普遍失效阈值。</p>
</div>
</div>
</div>
</section>

<div id="value" tabindex="-1">

### 75:11–75:52　那么 μP 究竟值不值得用？

</div>

如果你真正想解决的是学习率的稳定性，我觉得它相当有用。这样的实验有很多：普通做法随着宽度上升，合适的学习率移动得很有规律，幅度却大；用 μP 时，位置就稳得多。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 在同一张表内沿粗体走，不要跨表找同一台模型"><img src="assets/slides/cs336-11-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：左表是标准参数化下三种宽度的验证损失，右表把模型扩大到约 10B，并列三档基础学习率。" /></figure>
<span lang="en">Is μP useful?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4530" title="从 75:30 打开原片（新标签页，原站可能有声音）" aria-label="从 75:30 打开原片（新标签页，原站可能有声音）"><time>75:30</time></a></span></div></header>
<div>
<h4 id="p57-title">在同一张表内沿粗体走，不要跨表找同一台模型</h4>
<p>左表从宽 128 到 512、2,048，低点依次在 2⁻⁶、2⁻⁸、2⁻¹⁰。右表从 128 到 8,192，四行都选中间的 2⁻⁶，最后一行 2.167 与右边的 2.169 很接近。迁移和谷底宽窄值得一起看。</p>
</div>
</div>
</div>
</section>

它是我们控制超参数漂移的工具之一。这个问题还在研究中，并没有尘埃落定，说这就是唯一该走的路。μP 式的初始化很有前景，直接拟合缩放律也一样。

<div id="close" tabindex="-1">

### 75:52–76:53　在实际训练中，画完线也不能打包票

</div>

最后再说一次，真要把模型放大，相当棘手。刚开始学缩放律，容易觉得它特别像一套精确的科学程序：照着做，把线画好，就一定知道放大时会发生什么。真做起来，事情乱得多，未知的地方也多得多。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 把要决定的事和可用的办法配起来"><img src="assets/slides/cs336-11-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：上面列架构、优化超参数和实验成本三个困难；下面列稳定化、搜索与预测、可复用的调度。" /></figure>
<span lang="en">Recap · scaling in the wild</span><div><a href="https://cs336.stanford.edu/lectures/lecture_11.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=vTfEyOyzV9E&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></span></div></header>
<div>
<h4 id="p58-title">把要决定的事和可用的办法配起来</h4>
<p>模型宽度等架构选择要查放大后的趋势，学习率和批量可以在小规模搜索后再稳定或外推，收集多个训练终点则可以考虑 WSD。改变调度省下计算，不能替另外两项提供有效性证明。</p>
</div>
</div>
</div>
</section>

大家的确靠这些规律选架构、选优化器、定超参数。可这也有靠手艺的成分，你不知道一条线到底还能往外延多远。能做的是把每件事安排得更合理，尽量增加成功的可能。可以用 μP，也可以搜索最佳学习率和别的设置，设法把那些随规模乱跑的量管住。

现在还没有一招解决所有事情的办法。说不定明年就能开一节课说“我们解决了”。至少现在还没有。

<div id="goodbye" tabindex="-1">

### 76:53–76:58　下课

</div>

好，谢谢大家。有问题可以下课再问我。

> **片尾**　末条字幕止于 76:58.220，77:00 的抽样是 Stanford Engineering 片尾。录像元数据到 77:03；不再按画面补写发言。

## 哪些地方没有字幕，哪些只是局部缺词？

小节按英文字幕首个相关片段的开始时刻向下取整到秒，末节到最后一条的结束秒。相接的区间供回看，不表示整秒都有话。下面保留首尾和每处大于 2 秒的内部空隙。没有字幕不等于静音。

| 没有字幕覆盖的区间 | 两侧的话题 |
| --- | --- |
| 00:00.000–00:05.080 | 片头，首条字幕之前 |
| 19:57.000–20:02.620 | 同预算多点的答复之后，转到分段降速之前 |
| 23:31.580–23:34.120 | Qwen 与 Kimi K2 之间 |
| 26:50.550–26:53.650 | Llama 3 与 MiniMax 之间 |
| 29:19.610–29:26.950 | 停下来请大家提问，后训练问题之前 |
| 36:40.920–36:45.120 | 学习率随数据量变化的讨论之后 |
| 41:35.930–41:39.870 | 借用他人规律的回答与优化器案例之间 |
| 49:15.980–49:18.460 | 失败训练案例的收尾 |
| 76:58.220–77:03.000 | 致谢、课后提问安排之后 |

下表给出含标记的整条字幕，不把一处缺词当成整段无声。

| 编号 | 整条字幕范围 | 字幕标记与上下文 |
| --- | --- | --- |
| 944 | 41:14.487–41:16.570 | `[MUTED]`　谈及此前的讨论，消音处不补姓名 |
| 1236 | 53:24.530–53:26.830 | `[INAUDIBLE]`　谁做了放大 Muon 的实验，名称缺失 |
| 1278 | 54:58.020–55:02.460 | `[INAUDIBLE]`　有关 GPU 速度的问题有两处缺词 |
| 1279 | 55:02.460–55:03.260 | `[INAUDIBLE]`　紧接问题的短回应有缺词 |
| 1295 | 55:34.820–55:40.120 | `[INAUDIBLE]`　涉及超参数的比较对象不全 |

## 引用与使用范围

- **课堂**　[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，第 11 讲，2026 年 5 月 4 日，Tatsunori Hashimoto。Stanford Online 于 5 月 19 日发布 *Lecture 11: Scaling Laws*，视频标识 `vTfEyOyzV9E`。时长按单片元数据 77:03，不取播放列表的 77:04。逐段整理 en-US 英文字幕的讲授、问答与自改，合并口头重复。平台归为非自动字幕；未核音，不据此保证问题原话或人名无误。
- **原页**　[学校 PDF](https://cs336.stanford.edu/lectures/lecture_11.pdf)与[课程仓库固定版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_11.pdf)文件指纹一致。使用学期后快照的 58 个物理页，不把课后版本视作录制当日的逐像素副本。原图表及摘录归页上署名的作者，课堂介绍的报告不等于已逐篇精读的论文。
- **时间与画面**　YouTube 对应单片的公开 320 × 180 预览每 10 秒一个抽样，片长内从 00:00 到 77:00 共 463 个位置。每页标一个经画面对照的样本；镜头会切到讲台，也有回翻。预览不是精确换页证据。页面大图来自 PDF 原页，不是录像截帧。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。正文为独立中文译述，图下说明、折叠核算与标明的辨析为编者补充，不是逐字译本。
