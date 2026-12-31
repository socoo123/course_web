---
title: 课程导论与分词 · 课堂译述
source: Percy Liang 与教学团队 · Stanford CS336 · Spring 2026 · Lecture 1: Overview, Tokenization · 3 月 30 日
video: Stanford Online · JuoVZkPBiKk · 79:22
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。标为“重绘”的图由编者据讲义执行记录绘制。
status: 依据 1,509 条英文字幕逐段整理，讲述、抽样预览和原片截图分别定位。程序按固定版 lecture_01.py 及其 trace 对照；未核音，不是逐字稿。
---

# 课程导论与分词 · 课堂译述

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

## 如果写模型这件事可以交给 AI，为什么还要自己做？

### 00:05–02:18　当初说到 token，我只想到游戏里的代币

**Percy Liang**　欢迎来上 CS336，和我们一起从头构建语言模型。先认识一下这一届的教学团队。这是第三次开课了。说起来，我做语言模型已经有二十年了，不过绝大部分时间做的都是小模型。想想今天最前沿的规模，我做的恐怕还算小。

两年前，我跟 Tatsu 第一次开这门课，真不知道会有多少人感兴趣。结果这么多人想亲手做一个语言模型，让我们很惊喜。尤其是现在，你给编程代理一道题，它没准一次就把模型写出来了。很高兴你们还是愿意来弄懂里面的道理。

<section class="lecture-slide rag-ppt" id="staff" aria-labelledby="staff-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="staff-view" title="讲义原图 · 这次站在前面的是谁？"><img src="assets/trace/cs336-01-s004.webp" width="1164" height="283" alt="五张头像从左至右是两位教师 Percy Liang、Tatsunori Hashimoto 和三位助教 Marcel Rød、Herman Brunborg、Steven Cao。" /></figure>
<span lang="en">welcome() · lecture_01.py:55</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=4" title="打开斯坦福执行记录的第 4 步（新标签页）">trace 4</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=20" title="从 00:20 打开原片（新标签页，原站可能有声音）" aria-label="从 00:20 打开原片（新标签页，原站可能有声音）"><time>00:20</time></a></span></div></header>
<div>
<h4 id="staff-title">这次站在前面的是谁？</h4>
<p>讲义开头把本届标作第三次开课。画面约 00:20 已能看到团队合照式名录；随后转到几位发言者。字幕里最后一位的名先后写作 Steven 和 Stephen，这里按名录和当季课表写作 Steven。</p>
</div>
</div>
</div>
</section>

**Tatsunori Hashimoto（Tatsu） · 00:56**　我也是授课老师，后面会跟大家谈架构和缩放等很有意思的题目。这是我在这里教得最开心的一门课。Percy 每年都笑我，你偏要选架构，这下每回都得把课重备一遍了，什么都在变。可这恰恰挺好玩。我以前没这么教过课，很期待和大家再走一遍。

**Marcel Rød · 01:23**　我上次就参与过这门课，实在太有意思，就又回来了。〔笑声〕工作量也确实很大。我做模型架构、高阶梯度和训练方面的研究，期待和你们一起做事。

**Herman Brunborg · 01:41**　一年前我还不大知道大模型怎么回事。那会儿听见 token，想到的是游戏里捡的代币；说 attention，想到的是注意力经济。去年在这门课上下了很大功夫，现在我已经在做大模型研究了。今年能来当助教，我很兴奋。

**Steven Cao · 02:03**　这是我头一回给这门课当助教。我平时主要研究语言模型、理论和数据效率，很高兴认识大家。

> **怎样对照讲义**　大字按课堂顺序译述，以下未标人名处为 Liang 的讲述。图下竖线内是编者译注。这里用的是一份能执行的 Python 讲义，点 **trace 步号**可到斯坦福官网看那次操作。小节标题是讲述时间，“预览约”是另一条线索，表示在原片抽样中看到了相关画面，不表示那一秒刚执行这一行。标为“课堂截图”的图直接取自录像，点时间可看原片。

### 02:18–03:24　上一届的课已经能看了，今年改什么？

去年我们把整门课的录像都放上了 YouTube，想必有同学已经看过了。今年没改的是“从零开始”这件事。自己从底层往上搭，才知道各部分是怎么工作的。可要是什么都自己从头造，一个学季肯定不够。

过去两年我们反复斟酌：哪些部件非自己造一次不可，最值得花这个时间？哪些细节会让人只见树木，不见森林？另一方面，像 Tatsu 刚才说的，一年已经有很多新变化。这次准备多花一点时间在混合专家模型上。如今大家都在谈能自己行动的智能体，要弄清它们需要什么，就得认真看长上下文。

### 03:24–04:52　把接口往上提，研究者失去了哪一把扳手？

当初为什么开这门课？两年前我们有个忧虑，研究者跟自己用的技术渐渐脱了节。十年前做 AI 研究，很多人会自己实现模型，自己训练。再往后，到八年前，下载 BERT 这样的预训练模型，拿到手先微调。现在呢？很多事情光写提示就能做了。

写提示当然没错，能办成很了不起的事。把抽象层次提高，大体上是生产力的进步。可这层抽象总有罩不住的地方。你大概遇到过，怎么说模型都做不到你要的事，又没有别的地方可以动手。只许改提示，就把能试的设计限制在了很小的一块。做基础研究，有时候恰恰得把这一整套东西拆开再改。

<section class="lecture-slide rag-ppt" id="layers" aria-labelledby="layers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="layers-view" title="据记录重绘 · 同一个问题，可以从哪一层下手？"><img src="assets/trace/layers.svg" width="920" height="294" alt="从自己实现并训练，到下载模型微调，再到只给接口写提示；每次变化都把一部分决定交给了上游。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:75</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=21" title="打开斯坦福执行记录的第 21 步（新标签页）">trace 21</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=270" title="从 04:30 打开原片（新标签页，原站可能有声音）" aria-label="从 04:30 打开原片（新标签页，原站可能有声音）"><time>04:30</time></a></span></div></header>
<div>
<h4 id="layers-title">同一个问题，可以从哪一层下手？</h4>
<p>对应步骤 16–23。按三行读的是课堂举出的典型工作方式，并非断言到了某一年旧做法就消失了。只拿到接口时，若问题出在表示或训练方法，手边就没有直接改那一层的开关。</p>
</div>
</div>
</div>
</section>

所以，要做这类研究，我认为你得真正理解这些技术。我们选的办法，就是自己造一遍。只剩下一个“小”问题。

### 04:52–05:43　买不起，也不清楚该怎么买

语言模型已经成了工业规模的工程。三年前据说光训 GPT-4 就要花一亿美元。现在的前沿训练可能到了十亿美元这个量级，当然，这是猜测。看看各家实验室在建的 GPU 集群，数量大得惊人。

<section class="lecture-slide rag-ppt" id="industry" aria-labelledby="industry-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="industry-view" title="讲义原图 · 从一台机器移到工业规模"><img src="assets/trace/cs336-01-s026.webp" width="739" height="415" alt="讲义用密集的工业管线和厂房作比喻，下面接训练开销和集群规模。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:83</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=26" title="打开斯坦福执行记录的第 26 步（新标签页）">trace 26</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）" aria-label="从 05:00 打开原片（新标签页，原站可能有声音）"><time>05:00</time></a></span></div></header>
<div>
<h4 id="industry-title">从一台机器移到工业规模</h4>
<p>图里是工业设施，不是训练集群的照片。讲义下方另举了 2023 年 GPT-4 成本传闻和 2025 年集群规模的报道；不能用机器数量核实刚才口头估计的训练账单。</p>
</div>
</div>
</div>
</section>

就算有钱，很多细节也找不到。2023 年的 GPT-4 技术报告已经明说，考虑到竞争环境和安全影响，不准备交代它究竟是怎么建出来的。

<section class="lecture-slide rag-ppt" id="report" aria-labelledby="report-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="report-view" title="讲义原图 · 读蓝色划线处：复现需要的哪些信息没有公开？"><img src="assets/trace/cs336-01-s032.webp" width="1115" height="444" alt="GPT-4 技术报告第 2 节节选，蓝色标记涉及架构、模型规模、硬件、算力、数据集构建和训练方法。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:91</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=32" title="打开斯坦福执行记录的第 32 步（新标签页）">trace 32</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a></span></div></header>
<div>
<h4 id="report-title">读蓝色划线处：复现需要的哪些信息没有公开？</h4>
<p>上面仍说明了模型的大类和训练目标。没有公开的是进一步的设计与训练细节。知道在做下一词元预测，离得到一份可以照着训练的配置还有很长的距离。</p>
</div>
</div>
</div>
</section>

这样的前沿模型，目前不在我们的能力范围内。那就做小的吧？我们确实要做。不过先得问，小模型真能代表大的那个吗？

### 05:43–07:09　把小模型放大，原来值得优化的地方还一样吗？

举两个例子。第一个是很早以前的一张表。我印象里大概是 2021 年前后的事。后面要花很多时间算浮点运算量，现在先看这些运算都花到了哪里。

<section class="lecture-slide rag-ppt" id="shares" aria-labelledby="shares-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="shares-view" title="讲义原图 · 找到 FFN 这一列，从第一行往下读"><img src="assets/trace/cs336-01-s036.webp" width="600" height="474" alt="Stephen Roller 的 OPT 配置表：760M 行 FFN 占 44%，175B 行占 80%；MHA 一列从 35% 到 17%。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:97</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=36" title="打开斯坦福执行记录的第 36 步（新标签页）">trace 36</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=370" title="从 06:10 打开原片（新标签页，原站可能有声音）" aria-label="从 06:10 打开原片（新标签页，原站可能有声音）"><time>06:10</time></a></span></div></header>
<div>
<h4 id="shares-title">找到 FFN 这一列，从第一行往下读</h4>
<p>表中 FFN 是讲者这时说的 MLP。看的是每次更新里各项所占的百分比，不是秒数。表里还单列了 attn 和 logit，不能把所有带“注意力”的列当成同一个口径。图底署期是 2022 年 10 月 11 日，与讲者凭印象说的年份不同。</p>
</div>
</div>
</div>
</section>

小规模时，前馈层所占的份额大约是 44%。到了 1,750 亿参数，变成 80%。你在小模型上花大量工夫把注意力做快了，放到大规模，整次训练可能得不到同样大的好处。重要的部分变了。

第二个例子不是花了多少计算，而是模型会不会做某件事。给小模型一些任务，让它不看示范或者只看几个示范就答，看上去几乎什么也做不成。到了一定规模，有些任务的成绩却突然好起来。

<section class="lecture-slide rag-ppt" id="emerge" aria-labelledby="emerge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="emerge-view" title="讲义原图 · 不要在八幅小图间共用一把尺"><img src="assets/trace/cs336-01-s038.webp" width="777" height="549" alt="八个任务横轴均为训练 FLOPs，纵轴分别有准确率、BLEU 和完全匹配率；红虚线为随机基线。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:99</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=38" title="打开斯坦福执行记录的第 38 步（新标签页）">trace 38</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=410" title="从 06:50 打开原片（新标签页，原站可能有声音）" aria-label="从 06:50 打开原片（新标签页，原站可能有声音）"><time>06:50</time></a></span></div></header>
<div>
<h4 id="emerge-title">不要在八幅小图间共用一把尺</h4>
<p>看右上角的波斯语问答，小规模的点挤在随机水平附近，靠右才明显升高。它说明只试左端可能看不到右端的现象；图上的跳升本身不能证明内部能力必然发生了不连续的突变。</p>
</div>
</div>
</div>
</section>

所以，光在小规模上做，有一类现象你甚至见不到。听起来有点扫兴。

### 07:09–09:15　哪些东西能带到更大的机器上？

别着急，这门课还是有东西可学的。先把问题倒过来：**什么知识能迁移？** 我想分成三类。

一类是机制。Transformer 怎么工作？模型并行是怎么回事？另一类是做事的习惯。拿到一批硬件，怎样把它的本事尽量用出来？真的把尺度变化当回事，又该怎么做实验？还有一类是直觉。比如换成这种数据，或者做这样一个建模选择，结果会不会好？

前两类我们能教得不错。你会发现课程里反复要求做基准测试，量出每一步花的时间，剖析瓶颈，再想办法改进效率。这些习惯换到大规模仍然有用。第三类就不同了。数据和模型的某个选择在小规模上奏效，到大规模却未必。如果你要练出针对那个尺度的直觉，恐怕还是得到能做那种规模实验的地方去。

有些设计，我们今天就是讲不出为什么会赢。并行怎么把工作摊开、定制 GPU 函数怎么省掉某些操作，你能摊开机制讲清楚。可把一个激活函数换成另一个，训练效果会不会变好？往往只能做实验。

<section class="lecture-slide rag-ppt" id="swiglu" aria-labelledby="swiglu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="swiglu-view" title="讲义原图 · 作者也没有给出因果解释"><img src="assets/trace/cs336-01-s049.webp" width="1267" height="245" alt="Noam Shazeer 论文结论的末句以蓝色标出，前文谈实验表现，末句谈缺少解释。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:113</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=49" title="打开斯坦福执行记录的第 49 步（新标签页）">trace 49</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）" aria-label="从 09:00 打开原片（新标签页，原站可能有声音）"><time>09:00</time></a></span></div></header>
<div>
<h4 id="swiglu-title">作者也没有给出因果解释</h4>
<p>这里指引入 SwiGLU 等门控变体的工作。报告里列出的实验收益与作者对其原因的把握是两回事；不能把后一句的玩笑当作理论。</p>
</div>
</div>
</div>
</section>

Noam Shazeer 在那篇很有名的论文末尾就特别坦白：我们解释不了这些架构怎么就管用了，姑且把功劳归给上天的善意吧。这种判断，常常只能靠经验慢慢积累。

### 09:15–11:37　如果规模这么重要，算法还重要吗？

最后说说常被人提起的“苦涩的教训”。有人把它读成：只要规模够大就行，算法不重要。这就读反了。要紧的恰恰是**能随规模扩展的算法**。

用个很粗的说法，把效果看成效率乘资源。资源是投入，效率是单位投入换回多少东西。到了更大规模，效率只会更重要。小实验慢一倍，可能就是你多等一会儿再回来看；大实验慢一倍，损失可能是上亿美元。哪怕只改进 5%，都值得认真对待。

OpenAI 在 2020 年有一项工作，回看从 2012 年到 2019 年的 ImageNet，报告了约 44 倍的算法效率改善。硬件当然也进步了。两种进步叠在一起，才有我们看到的巨大变化。

<section class="lecture-slide rag-ppt" id="budget" aria-labelledby="budget-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="budget-view" title="据记录重绘 · 给定什么，才谈得上“更好”？"><img src="assets/trace/budget.svg" width="920" height="242" alt="把可用数据和计算量分别看成上限，固定评测以后比较在这两个上限内可做到的效果。" /></figure>
<span lang="en">why_this_course_exists() · lecture_01.py:122</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=56" title="打开斯坦福执行记录的第 56 步（新标签页）">trace 56</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=670" title="从 11:10 打开原片（新标签页，原站可能有声音）" aria-label="从 11:10 打开原片（新标签页，原站可能有声音）"><time>11:10</time></a></span></div></header>
<div>
<h4 id="budget-title">给定什么，才谈得上“更好”？</h4>
<p>步骤 53 的乘法是帮助提问的说法，不是准确率随资源线性增长的定律。44 倍是这段讲义引述的图像分类研究，也不是本课语言模型的实测倍数。</p>
</div>
</div>
</div>
</section>

现在可以把整门课的问题说成一句话了：给定这么多数据、这么多计算，你能造出的最好模型是什么？讲预训练时，我们大多假定算力先用完，数据还有得用。不过要是你手里只有一小批可用数据，或者恰好囤了大批 B200，卡住你的也可能是数据。这就是我们接下来反复要问的效率问题。

## 从衡量英文的可预测性，到让模型自己行动

### 11:37–13:19　语言模型以前只是一套系统中的一块

钻进技术细节以前，先把时间往回拨。上世纪五十年代，Shannon 已经用语言模型研究英文的熵，也就是英文还有多少不确定性。后来很长一段时间，机器翻译和语音识别系统会用 N-gram 模型。它们并不包办整个翻译或识别任务，却承担了一件重要的事：让生成的文字读起来像流畅的语言。

今天这条技术路线主要是从神经网络发展来的。上世纪九十年代有了 LSTM。Bengio 等人 2003 年那篇早期神经语言模型论文，用的反而不是 LSTM，而是看一小段上下文的前馈网络。接着是序列到序列建模。那时有个挺大胆的想法：把一整句话都压到一个向量里。

再往后，有优化器 Adam，有为机器翻译发展出来的注意力机制，继而有同样从机器翻译问题出发的 Transformer。还有混合专家，以及模型太大时让不同设备分担计算的办法。2010 年代发展起来的东西，架构、系统、优化都有。

> **字幕辨析 · 12:53**　字幕作 `atom optimizer`，讲义步骤 68 写的是 Adam。讲义把多项技术归在同一组，不能把分组的年代当成每一项的发表年份。

### 13:19–14:52　先学一遍文本，再去做别的事

到那个十年的后半段，事情开始有意思了。ELMo、BERT 先在大量文本上学，再针对问答之类的任务使用或微调，进步一下子很明显。那时候典型的想法是，拿到一个现成模型，把它调成自己要的样子。Google 后来还有一篇工作，已经有了今天这种味道：送进去一段文字，拿回来一段文字。

<section class="lecture-slide rag-ppt" id="scale-history" aria-labelledby="scale-history-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-history-view" title="据记录重绘 · 顺着讲义找 T5、GPT-3、PaLM 和 Chinchilla"><img src="assets/trace/scale-history.svg" width="920" height="301" alt="T5 把不同任务写成文本到文本；GPT-2 到 GPT-3 的参数量从 1.5B 到 175B；PaLM 的 540B 与 Chinchilla 的 70B 对照。" /></figure>
<span lang="en">current_lm_landscape() · lecture_01.py:151</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=82" title="打开斯坦福执行记录的第 82 步（新标签页）">trace 82</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=890" title="从 14:50 打开原片（新标签页，原站可能有声音）" aria-label="从 14:50 打开原片（新标签页，原站可能有声音）"><time>14:50</time></a></span></div></header>
<div>
<h4 id="scale-history-title">顺着讲义找 T5、GPT-3、PaLM 和 Chinchilla</h4>
<p>这些名字和规模据步骤 74–82 补出。最后两项的用意是引出问题：如果训练计算总量有限，参数多是否必然优于让较小的模型多读一些数据？图中的顺序不是受控实验。</p>
</div>
</div>
</div>
</section>

真正放手去扩展规模的，是 OpenAI。大约从 2018 年的 GPT，到 GPT-2，再到认真研究缩放规律。有了某种可预测性，才敢把 GPT-3 做到远超当时常见规模。你把几个示范摆进上下文，它就能按示范接着做。这种上下文学习，当时很引人注意。

接着 Google 也训了一个巨大的模型。回头看，按它的规模，训练还不够充分。当时还没跟 Google 那边合在一起的 DeepMind，已经在研究固定计算量下该怎么分配参数和训练数据。几条线是同时向前走的。

### 14:52–17:33　开放了权重，还缺什么？

GPT-3 给很多人提了个醒，大家开始想办法复现它。EleutherAI 是个自发组织起来的团体，做了开放数据集和模型，手里算力有限，模型也没法很大。再看 Meta 早期的那个，为什么一眼就觉得它是在复现 GPT-3？连参数量都是 1,750 亿。他们碰到不少硬件问题。Hugging Face 和 BigScience 也组织过一次大尝试。按今天的眼光看，这一批都算不上特别强。

随后这三年，局面变化很大。Meta 有一代代 Llama，Mistral 也加入了，还有一长串中国团队。要把名单列全实在太难，字节跳动、腾讯可能还有我没写进去的项目。大家大概都听过 DeepSeek 和 Qwen。重要的是，这些能拿到权重的模型，已经逼近闭源模型。要说是稍落后，还是差不多，得看问谁、怎么测。工业界已经在相当广泛地用了。

<section class="lecture-slide rag-ppt" id="open" aria-labelledby="open-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="open-view" title="据记录重绘 · 能用、能读、能重做，分别缺哪一项？"><img src="assets/trace/open.svg" width="920" height="285" alt="讲义把开放权重与进一步提供论文、代码、数据的项目分开列出；后者举 OLMo、Nemotron、Marin。" /></figure>
<span lang="en">current_lm_landscape() · lecture_01.py:173</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=101" title="打开斯坦福执行记录的第 101 步（新标签页）">trace 101</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1000" title="从 16:40 打开原片（新标签页，原站可能有声音）" aria-label="从 16:40 打开原片（新标签页，原站可能有声音）"><time>16:40</time></a></span></div></header>
<div>
<h4 id="open-title">能用、能读、能重做，分别缺哪一项？</h4>
<p>步骤 85–87 的早期例子是 The Pile 和 GPT-J、OPT、BLOOM。步骤 89–96 还列了 Kimi、GLM、MiniMax、MiMo。图按课堂讨论的信息种类画，不对每个模型版本的许可证或复现程度作保证。</p>
</div>
</div>
</div>
</section>

还可以再往前走一步。AI2、NVIDIA，还有我参与的 Marin，都希望除了权重和报告，还把代码、数据也拿出来，让别人能看懂模型究竟怎么来的。

我为什么这么强调开放生态？没有这些工作，恐怕这门课都开不起来。至少今天还能读到一些大型 MoE 和强化学习系统的论文，把不同地方透露的线索拼在一起，窥见前沿模型的做法。即使像 Qwen 这样的报告，也常缺一大块，比如各类数据究竟按什么比例混。靠一篇论文还复现不出来，但比完全不知道好多了。

### 17:33–19:26　演示没连上网，原本想给大家看什么？

想想这十年里，“语言模型”这个词的意思变了几次。起先是你拿来微调的东西，后来是你给它提示的东西。到了 ChatGPT，你会跟它聊上好几个来回。现在呢……

**现场 · 17:53**　看来我这里没网。〔轻笑〕没关系。我们现在进入了智能体的时代。你们自己点这个链接，会看到很长很长的一条行动记录。我到现在还会觉得不可思议：就给它一页纸的说明，它能去完成一个很复杂的编程任务。

<section class="lecture-slide rag-ppt" id="agent" aria-labelledby="agent-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agent-view" title="据记录重绘 · 一个对话链接，一个行动轨迹链接"><img src="assets/trace/agent.svg" width="920" height="316" alt="依次标出微调、提示、对话、行动四种用法，末两行分别对应 example conversation 与 example trace。" /></figure>
<span lang="en">current_lm_landscape() · lecture_01.py:182</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=108" title="打开斯坦福执行记录的第 108 步（新标签页）">trace 108</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a></span></div></header>
<div>
<h4 id="agent-title">一个对话链接，一个行动轨迹链接</h4>
<p>约 17:50 能看到对话示例链接的悬停提示，约 18:00 高亮已移到智能体示例。画面仍是讲义。讲者说没网；不能据此说哪个请求返回了什么，也没有可供译述的外部轨迹内容。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="conversation-link" aria-labelledby="conversation-link-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="conversation-link-original" title="课堂截图 · 17:50 · 停在对话示例上，还没打开网页"><img src="assets/screen/cs336-01-t1070.webp" width="1920" height="1080" alt="17:50 课堂截图：停在对话示例上，还没打开网页。看浅黄色的 2022 年那一行。鼠标下方浮出的是链接名 example conversation，不是模型回答。下一行才是讲者打算展示的智能体。" /></figure>
<span>停在对话示例上，还没打开网页</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1070" title="从 17:50 打开原片（新标签页，原站可能有声音）" aria-label="从 17:50 打开原片（新标签页，原站可能有声音）"><time>17:50</time></a></div></header>
<div>
<h4 id="conversation-link-title">停在对话示例上，还没打开网页</h4>
<p>看浅黄色的 2022 年那一行。鼠标下方浮出的是链接名 example conversation，不是模型回答。下一行才是讲者打算展示的智能体。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="agent-link" aria-labelledby="agent-link-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agent-link-original" title="课堂截图 · 18:00 · 从一段对话换到一条行动记录"><img src="assets/screen/cs336-01-t1080.webp" width="1920" height="1080" alt="18:00 课堂截图：从一段对话换到一条行动记录。高亮移到 2026 年这一行，链接改成 example trace。投影仍然是 Python 讲义，没有显示执行轨迹。这里可以比较两种任务的入口，不能判断智能体实际做成了什么。" /></figure>
<span>从一段对话换到一条行动记录</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a></div></header>
<div>
<h4 id="agent-link-title">从一段对话换到一条行动记录</h4>
<p>高亮移到 2026 年这一行，链接改成 example trace。投影仍然是 Python 讲义，没有显示执行轨迹。这里可以比较两种任务的入口，不能判断智能体实际做成了什么。</p>
</div>
</div>
</div>
</section>

十年前恐怕没人会想到，我们今天会对语言模型提这么高的要求。不过底下那套东西没换多少。还是在 GPU 上跑一个个计算函数，还是用梯度或类似随机梯度的方法优化，Transformer 和注意力也还在。变的是要求：上下文要更长，推理效率就格外要紧。

好消息是我们不用把整门课推倒重来。也就 Tatsu 那部分最新的中国模型架构得重讲。〔笑声〕至少眼下，基础还用得上。先停一下，大家有什么问题或者想法吗？

> **现场 · 19:15.660–19:25.870**　字幕在邀请提问后中断。约 19:10 已回到主函数，19:20 抽样可见教室投影。没有可辨的同学发言可接在这里。

## 怎么读一份会执行的讲义？

### 19:26–20:04　讲台上这段程序，刚才到底执行了什么？

好，继续。先插一句：这个程序是什么？我管它叫“可执行讲义”。看着像 Python，对吧？因为它真是个 Python 程序，只不过把内容排成了大家读起来方便的样子。我往前走一步，相当于把讲义再执行一步。这样就能把代码也走一遍，等会儿这个功能就有用了。

<section class="lecture-slide rag-ppt" id="trace" aria-labelledby="trace-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="trace-view" title="据记录重绘 · 盯住左上角的 total，别把三次循环当成三页"><img src="assets/trace/trace.svg" width="920" height="273" alt="固定 trace 的第 117、119、121、123 步依次记录 total 为 0、1、3、6；三次加数是 1、2、3。" /></figure>
<span lang="en">what_is_this_program() · lecture_01.py:194</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=123" title="打开斯坦福执行记录的第 123 步（新标签页）">trace 123</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）" aria-label="从 20:00 打开原片（新标签页，原站可能有声音）"><time>20:00</time></a></span></div></header>
<div>
<h4 id="trace-title">盯住左上角的 total，别把三次循环当成三页</h4>
<p>预览里能看到高亮行和浅色局部变量窗。图中的数来自执行记录：第 118、120、122 步更新 x，下一步才累加。第 125 步讲层级，第 126 步回到 main。一个函数可以经过许多步；网址里的 step 从 0 开始，并不是视频秒数。</p>
</div>
</div>
</div>
</section>

你还能看出这堂课的层次。比如现在，这个函数讲完了，我们就退回 `main`。

### 20:04–21:53　五个学分的课，为什么要投入这么多时间？

下面是安排和大纲，估计得占去今天好一段时间。所有信息都在课站上。这是五学分的课，工作量大概已经有点名声，我就不多说了。有五份作业，都挺重。以前有同学评课说，光第一次作业，就差不多抵得上 CS224N 五次作业了。也有人跟我说，这个评价夸张了。不过估计工时，宁可保守些。

为什么要来上？第一条，你就是非得弄清楚它怎么工作不可。我希望最主要的动机是好奇。一路做下来，你还会练出做研究工程的本事，换个陌生环境也敢动手，出了意料之外的情况，有办法查下去。

我刚到斯坦福时开过统计学习理论课，教机器学习的理论一面。有了那层底子，拿到一篇论文，里面的数学你读得懂。今天这个领域更多地转向系统和实证研究了。我希望这门课起到相似的作用，让你钻得足够深，以后再碰到别的问题，觉得没那么难了。

### 21:53–23:30　什么情况下反倒不建议来上？

这也很重要。如果你还指望这学季做出不少研究，最好先跟导师打个招呼，免得对方到时候吃惊。如果你想追最热门的新方法，有很多很棒的研讨课和专题课。我们不可能什么都教，比如不开一个多模态单元，也不打算深入讲智能体。

如果手里已经有一个应用，想尽快把效果做好，我也不建议先从这门课开始。先试提示，再试微调。实在不行，最后才考虑自己预训练。它费事又贵，当然，也确实好玩。

没选课也可以自己跟着学。讲义和作业会放到网上，感谢 CGOE 帮忙录像，之后也会发布。只在家看课不错，可真正让你学会的是作业。这部分要自己想办法坚持下去。

### 23:30–25:01　不发脚手架，怎么知道自己做对了？

五份作业都要从头做，但总不能只写一句“去造一个语言模型”就算出完题了。我们不把整个代码架子搭给你，而是给一系列单元测试。这样每做好一部分就能知道对不对，不用熬到最后交上去，才得到一个对或错的稀疏反馈。

<section class="lecture-slide rag-ppt" id="workflow" aria-labelledby="workflow-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="workflow-view" title="据记录重绘 · 在笔记本上先回答一个较小的问题"><img src="assets/trace/workflow.svg" width="920" height="242" alt="本地按接口用单元测试查正确性，再到课程算力环境测训练或运行表现，部分作业另有固定预算的排行榜。" /></figure>
<span lang="en">course_logistics() · lecture_01.py:221</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=146" title="打开斯坦福执行记录的第 146 步（新标签页）">trace 146</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1450" title="从 24:10 打开原片（新标签页，原站可能有声音）" aria-label="从 24:10 打开原片（新标签页，原站可能有声音）"><time>24:10</time></a></span></div></header>
<div>
<h4 id="workflow-title">在笔记本上先回答一个较小的问题</h4>
<p>步骤 145 还写了适配接口。先让实现与测试对得上，再去量训练结果或 GPU 性能。单次跑通并不等于验证了速度，排行榜也不是所有作业共同的唯一目标。</p>
</div>
</div>
</div>
</section>

很多部分可以在自己的笔记本上完成。先写，先检查结果。然后才用课程提供的算力做一次真正的训练，看效果，或者拿几块 GPU 测某个计算函数究竟跑多快。

为了有趣，多数作业还打算设排行榜。比如学完一个主题，给你固定预算，看看能把困惑度压到多低。Marcel 和 Herman 都是从前的排行榜高手。说是从前，也就是去年或者前年。想听诀窍可以问问他们。我本想说他们肯定乐意告诉你们……这个我可说不准，试试看吧。

### 25:01–27:16　可以拿 AI 当助教，不能把该学的那一步交出去

去年我们还在想，AI 到底能帮到什么程度？大家都能用，就请尽量自己做。现在编程代理好到什么程度呢？我看它们已经能把这些作业都解出来了。把 A1 的 PDF 整份扔进去，自己当然学不到什么。可要是你有个问题，希望有人辅导，这时 AI 又确实有用。怎么把这一部分留下来？

我们提供了一份 `AGENTS.md`，也可以把它看成给 AI 的一段提示，让它按教学的方式帮你。如果用 AI，要求配合这段提示。它能回答你对代码的疑问，澄清理解；而当作业正在让你实现 Transformer 时，别一不小心把整个 Transformer 写给你了。今年头一次这样试，管不管用都请告诉我们。

<section class="lecture-slide rag-ppt" id="tutor" aria-labelledby="tutor-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tutor-view" title="据记录重绘 · 问概念和接口可以，把实现交出去不行"><img src="assets/trace/tutor.svg" width="920" height="242" alt="一条问题通向概念解释和 API 说明，另一条涉及作业或榜单实现，需要本人手写。" /></figure>
<span lang="en">course_logistics() · lecture_01.py:227</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=151" title="打开斯坦福执行记录的第 151 步（新标签页）">trace 151</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a></span></div></header>
<div>
<h4 id="tutor-title">问概念和接口可以，把实现交出去不行</h4>
<p>步骤 148–152 是课堂说明。正式政策还要求保留仓库里的教学提示，在线对话开头贴入提示，关闭 AI 代码补全；作业和榜单都适用。25:26 附近字幕的产品名写成 Cloud Code，未核音，不据此认定产品。</p>
</div>
</div>
</div>
</section>

再说算力。感谢 Modal 给这门课提供了平台额度。跟去年不太一样……对了，你们去年又没上这门课。过去是用 SSH 登进一套集群，现在更像在用 API。我原先有点怀疑，真正看了一下，用起来还挺顺手。怎么接入、怎么用，我们写了指南。也请试完告诉我们体验如何。对课程安排还有问题吗？

> **现场 · 27:07.960–27:16.140**　这一段无字幕。约 27:10 画面已回到主函数；没有记录到具体问答。课堂说的 Modal 额度面向取得课程工作区权限的学生，不能据此推断个人账号也有同样额度。

## 第一单元：两周就能训出模型，后面的课还做什么？

### 27:16–28:04　先把最短的一条路走通

我们把内容分成五块，大致对应你们的五份作业：基础、系统、缩放规律、数据、对齐。先各尝一点，看看这一学季到底会学到什么。

<section class="lecture-slide rag-ppt" id="units" aria-labelledby="units-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="units-view" title="据记录重绘 · 进入大纲的第一个函数"><img src="assets/trace/units.svg" width="920" height="253" alt="course_syllabus 依次调用 basics、systems、scaling_laws、data、alignment；此时进入第一个分支。" /></figure>
<span lang="en">course_syllabus() · lecture_01.py:236</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=159" title="打开斯坦福执行记录的第 159 步（新标签页）">trace 159</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1660" title="从 27:40 打开原片（新标签页，原站可能有声音）" aria-label="从 27:40 打开原片（新标签页，原站可能有声音）"><time>27:40</time></a></span></div></header>
<div>
<h4 id="units-title">进入大纲的第一个函数</h4>
<p>步骤 159 是进入 basics 的调用点。五项不是五轮训练，而是围绕同一个模型换五种问题。程序要等每个函数走完才会回到这一级，下一次分别在步骤 206、257、289、325 转入新主题。</p>
</div>
</div>
</div>
</section>

基础大致占头两周。目标很直接，亲手搭起一个能训练的语言模型。先给数据分词，再规定模型的结构，然后把优化器实现出来，训练它。你可能要问了，这些都做完了，那剩下的课还要干什么？别急，马上就知道。

### 28:04–29:50　模型眼里的一个“原子”有多大？

先是分词。模型每次操作的最小单位，到底是什么？形式上，一端是原始输入，也就是一个个字节；另一端是一串整数，各自代表一个 token，也叫词元。从人的角度看，就是把原文分成大小不一的块。

<section class="lecture-slide rag-ppt" id="atoms" aria-labelledby="atoms-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="atoms-view" title="讲义原图 · 在 Stanford 和 1885 的中间找切口"><img src="assets/trace/cs336-01-s166.webp" width="2100" height="862" alt="原句 Stanford was founded in 1885. 经上方编码箭头变成九段，Stan 和 ford 分开，数字部分为 188 和 5，下面的解码箭头指回原句。" /></figure>
<span lang="en">basics() · lecture_01.py:272</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=166" title="打开斯坦福执行记录的第 166 步（新标签页）">trace 166</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1700" title="从 28:20 打开原片（新标签页，原站可能有声音）" aria-label="从 28:20 打开原片（新标签页，原站可能有声音）"><time>28:20</time></a></span></div></header>
<div>
<h4 id="atoms-title">在 Stanford 和 1885 的中间找切口</h4>
<p>右侧色块连空格也占位置。有的空格和后面的词在一起，年份前还有一块独立的空格。上方的整数给每个色块命名；下方的逆向箭头要求把原句连标点一起拼回去。这张示意图不等于稍后 o200k_base 那次运行。</p>
</div>
</div>
</div>
</section>

要讲的办法叫字节对编码，BPE。粗略地说，就是把经常出现的片段凑成一块。还记得我们要追求效率吗？把输入当原始字节流，有长长的一串。分完词以后，交给模型的格数少多了。讲义举例，1,000 个字节也许变成约 250 个词元。

还有个更微妙、可能也更重要的作用：**不同地方不必花同样多的计算。** 有一段有很多字节，却常见得一格就够。另一段少见，或者值得仔细处理，就给它留好几格。这就是一种自适应计算。

每年我都希望明年不用再教分词了。理想当然是从字节开始，让模型端到端学会怎么处理。近来的确有一些看起来很有希望的网络。不过截至这次上课，它们还没扩展到前沿模型的规模。既然实际的前沿模型还在用分词器，这门课最好也还得讲。

### 29:50–32:17　决定怎样加工一格，还得决定有多少层、多少头

分完词，有了一串 token。下一步是在上面定义模型。Transformer 大家多少都熟悉，学过 CS224N 的同学应该见过。可这些年来，许多细节已经变了。Tatsu 会仔细讲，先在脑子里过一遍要做哪些决定。

<section class="lecture-slide rag-ppt" id="block" aria-labelledby="block-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="block-view" title="讲义原图 · 左边看整模，右边拆一层"><img src="assets/trace/cs336-01-s176.webp" width="965" height="837" alt="左侧从词元和绝对位置嵌入一路经过重复块、归一化、输出层；右侧因果注意力和逐位置前馈前各有一次归一化。" /></figure>
<span lang="en">basics() · lecture_01.py:284</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=176" title="打开斯坦福执行记录的第 176 步（新标签页）">trace 176</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1810" title="从 30:10 打开原片（新标签页，原站可能有声音）" aria-label="从 30:10 打开原片（新标签页，原站可能有声音）"><time>30:10</time></a></span></div></header>
<div>
<h4 id="block-title">左边看整模，右边拆一层</h4>
<p>讲义先提原始 Transformer，紧接着摆出的却是便于讨论的因果模型示意。顺着右侧两条绕路看，支路先归一化，再把计算结果加回去。不要拿这张图代替 2017 论文的完整编码器和解码器，或当作 A1 的逐项规格。30:03 字幕把 CS224N 后面的课程类别记成 MLP，不据此命名课程。</p>
</div>
</div>
</div>
</section>

用什么激活函数？位置怎么告诉模型？不同层之间怎么把数值的尺度管住，不让它爆掉？再看注意力，设序列有 $n$ 格，所有位置两两打交道，开销里就有随 $n^2$ 增长的一项。序列一长，价格就很高。能不能少算一点？

想改得更彻底些，还可以看状态空间模型、线性注意力这一类思路，比如 Mamba 和 Gated DeltaNet。最近几年它们越来越常见。把其中一些层跟通常的注意力层混着用，往往效果不错，我们也会探讨。

还有前馈层。原始 Transformer 里是稠密的 MLP。现在要做计算效率很高的 Transformer，混合专家（MoE）成了非常重要的选择。选了它，可不只是在架构里多写一个组件，还得用不同的办法去训练。

<section class="lecture-slide rag-ppt" id="shape" aria-labelledby="shape-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="shape-view" title="据记录重绘 · 尺寸选错，成本也跟着变"><img src="assets/trace/shape.svg" width="920" height="295" alt="深度是重复块的层数，宽度是每个位置带的特征数，注意力可以分头，混合专家前馈层要选择专家。" /></figure>
<span lang="en">basics() · lecture_01.py:293</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=184" title="打开斯坦福执行记录的第 184 步（新标签页）">trace 184</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）" aria-label="从 32:00 打开原片（新标签页，原站可能有声音）"><time>32:00</time></a></span></div></header>
<div>
<h4 id="shape-title">尺寸选错，成本也跟着变</h4>
<p>讲义步骤 178–184 依次列出激活、位置、归一化、注意力、递推、前馈和形状。这里把头数和专家数放在两条不同的分支上：注意力的头不是前馈的专家。图只标位置，不指定配置数值。</p>
</div>
</div>
</div>
</section>

最后是一个听起来有点无聊、却非常实际的问题：这个 Transformer 长成什么形状？几层，几个头，隐藏维度多大，几个专家？你可能觉得这不过是几个超参数。等开始放大模型，就知道这些数字的影响有多大了。

### 32:17–33:46　只把超参数当成一串可试的选项，很容易把一次训练做废

架构有了，怎么训练它？先选损失函数。通常是预测下一个词元，最近也有人发现，一次多预测几个，模型可能学得更好。

然后选优化器。过去常用 AdamW，近来 Muon 用得越来越多，尤其是在一些新出的开放模型里，例如 Kimi K2 系列。再有初始化，听起来也很平淡，却足以改变一个大模型能不能稳定训下去。还有学习率随时间怎么变、用什么正则化、批次多大，以及 MoE 特有的问题。

<section class="lecture-slide rag-ppt" id="train" aria-labelledby="train-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="train-view" title="据记录重绘 · 训练出问题，先问到底是哪一步动了参数"><img src="assets/trace/train.svg" width="920" height="242" alt="先初始化，前向产生分数，损失给出学习信号，反向求梯度，优化器按步长更新；MoE 另有负载均衡问题。" /></figure>
<span lang="en">basics() · lecture_01.py:303</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=193" title="打开斯坦福执行记录的第 193 步（新标签页）">trace 193</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2000" title="从 33:20 打开原片（新标签页，原站可能有声音）" aria-label="从 33:20 打开原片（新标签页，原站可能有声音）"><time>33:20</time></a></span></div></header>
<div>
<h4 id="train-title">训练出问题，先问到底是哪一步动了参数</h4>
<p>讲义步骤 187–193 把损失、优化器、初始化尺度、学习率计划、正则化和批量分开列。图按一次更新的依赖关系重排。训练时怎样让各专家合理分担工作，与一共有几个专家，是两件不同的事。</p>
</div>
</div>
</div>
</section>

你看完也许想：列个表，挑几种组合试试不就行了？可实际上，能不能有原则地设定它们，可能就是一次训练中途发散、一点用也没有，和做到当时最好水平之间的区别。讲缩放规律时我会再回来谈。

> **字幕辨析 · 33:42**　这里字幕记为 `scaling loss`。结合接下来的第三单元，按缩放规律理解，不另造一种损失函数。

### 33:46–35:53　做出第一版以后，要同时满足三件事

作业一要自己实现 BPE 分词器、Transformer、损失函数、优化器和整个训练步骤。你还得算一笔资源账，知道浮点运算都花在哪儿。然后在 TinyStories、OpenWebText 这样的数据集上训模型。榜单要看你能多快把困惑度压下来。知道 nanoGPT 竞速的同学，可以想成类似的事。

> **画面 · 约 34:10**　高亮到了 A1 排行榜一行。步骤 200 写的是单张 B200、45 分钟、OpenWebText；旁边另有上一届的榜单链接。34:22.300–34:24.840 无字幕。正式题目见 [2026 A1](#/c/stanford-cs336-2026/lab/a1-basics?v=zh)。

等你交完这次作业，已经能从头造语言模型了。这件事本身就很令人兴奋。要只带走一个总的印象，我希望是这样：分词、建模和训练分开讲，实际一直在权衡同样三件事。

你希望模型有足够的表达能力，装得下数据里复杂的关联。也希望训练稳定。我们会花不少时间讲，怎么让参数和梯度的大小留在合适的区间，既不爆掉，也不一路缩到几乎为零。训练语言模型的工作，有相当一部分就在管这个。

第三件是效率。让它在硬件上跑快些，听起来很直接吧？可有时为了快，我们改的是架构，比如改成先投影到更低维的空间。接着就得问，省是省了，效果还一样好吗？我们反复做的正是这种取舍。

## 第二单元：算术做得快，为什么 GPU 还要等？

### 35:53–36:54　先问运算有多少，再问要搬多少东西

作业二要往系统里再钻一层。目标是把手头的硬件用足。会讲在单个 GPU 上运行的函数，怎么把工作摊到多个 GPU 上，以及怎样高效地使用训练好的模型。

先讲基础，其实下一讲就开始。你们大概都搭过模型，但有没有追过，每一次浮点运算在哪里发生？哪些东西占着内存，各占了多少？我们要把这些账算明白。例如拿一个模型，喂给它一万亿个 token，训练要做多少运算？会反复遇到一个估算：大概是 6 乘参数量，再乘训练 token 数。这个 6 又是从哪里来的？

<section class="lecture-slide rag-ppt" id="flops" aria-labelledby="flops-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="flops-view" title="据记录重绘 · 这里的 4.2 是运算总量的有效数字，不是秒数"><img src="assets/trace/flops.svg" width="920" height="242" alt="systems 在第 325 行把 700 亿参数、1 万亿训练词元代入稠密训练估算，局部量 total_flops 为 4.2 乘 10 的 23 次方。" /></figure>
<span lang="en">systems() · lecture_01.py:325</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=212" title="打开斯坦福执行记录的第 212 步（新标签页）">trace 212</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2200" title="从 36:40 打开原片（新标签页，原站可能有声音）" aria-label="从 36:40 打开原片（新标签页，原站可能有声音）"><time>36:40</time></a></span></div></header>
<div>
<h4 id="flops-title">这里的 4.2 是运算总量的有效数字，不是秒数</h4>
<p>36:43 附近字幕中的模型规模作 SMDB，未核音。这里的 70B 只据代码和执行状态。把 N 写成 7 × 10¹⁰，D 写成 10¹²，得到 6ND ≈ 4.2 × 10²³ FLOPs。长上下文、稀疏激活等要另算，不能把它当成所有架构的精确计数。</p>
</div>
</div>
</div>
</section>

### 36:54–38:33　上面有很多计算单元，下面的数据怎么过去？

看这张简图。硬件上有一件事特别要紧：**存东西的地方和做算术的地方不在一起。** 得把参数或者激活从存储的位置搬到计算的位置，算完，再把结果送回去。很多时候堵的就是这条路。

<section class="lecture-slide rag-ppt" id="memory" aria-labelledby="memory-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="memory-view" title="讲义原图 · 把图中央的绿线也算进时间"><img src="assets/trace/cs336-01-s213.webp" width="709" height="621" alt="上方粉色计算区有许多执行单元，下方蓝色是存储，中间一条绿线表示数据传送。" /></figure>
<span lang="en">systems() · lecture_01.py:326</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=213" title="打开斯坦福执行记录的第 213 步（新标签页）">trace 213</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2230" title="从 37:10 打开原片（新标签页，原站可能有声音）" aria-label="从 37:10 打开原片（新标签页，原站可能有声音）"><time>37:10</time></a></span></div></header>
<div>
<h4 id="memory-title">把图中央的绿线也算进时间</h4>
<p>讲义用 HBM 表示高带宽显存，用 SM 表示流式多处理器。参数、激活不在计算单元手边时要先读进来。上面的算术能力和中间的传送能力要分别核算，示意图的线宽不表示实际带宽。</p>
</div>
</div>
</div>
</section>

举个我们有机会接触的例子，B200。按课上用的数字，做 BF16 运算每秒约 2.25 千万亿次，显存带宽每秒 8 TB。这两条规格在一起到底意味着什么？我还是留到下一讲，把它们拆开，用来估算不同算法各要多久。

会讲一种叫 roofline 的分析办法，判断先碰到的是计算能力的上限，还是数据搬运的上限。很多场合是后者。然后要做基准测试和性能剖析，看机器实际在忙什么。

<section class="lecture-slide rag-ppt" id="dgx" aria-labelledby="dgx-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dgx-view" title="讲义原图 · 一台有八块卡，跨出这台机器又是另一种连接"><img src="assets/trace/cs336-01-s219.webp" width="805" height="461" alt="DGX B200 拓扑图有两组 CPU，各自下方四块 GPU；八块 GPU 下方连接 NVSwitch。" /></figure>
<span lang="en">systems() · lecture_01.py:333</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=219" title="打开斯坦福执行记录的第 219 步（新标签页）">trace 219</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2290" title="从 38:10 打开原片（新标签页，原站可能有声音）" aria-label="从 38:10 打开原片（新标签页，原站可能有声音）"><time>38:10</time></a></span></div></header>
<div>
<h4 id="dgx-title">一台有八块卡，跨出这台机器又是另一种连接</h4>
<p>图例把 PCIe、CPU 间连接和 NVSwitch 分开画。讲者在说机内 GPU 互连，38:15 附近字幕作 MV link，通常称 NVLink；图中标的是交换设备 NVSwitch，不能用它当作对发音的核实。</p>
</div>
</div>
</div>
</section>

这是一套 DGX B200，有八块 GPU。想象现在有一千块 GPU，那就得让许多这样的机器再通过 InfiniBand 或者以太网连在一起。

### 38:33–40:25　把 A 和 B 接起来，省的不是 A，也不是 B

说到 kernel，可以先把它当成在 GPU 上跑的一个函数。你平常用 PyTorch，调用基本操作时，底下就在启动现成的 kernel 了。所以不管你有没有意识到，早就在用了。值得学的是，有些计算如果自己写一个专门的 kernel，机器能跑得更快。

原则是什么？把计算组织好，尽量少移动数据。还记得刚才那张图吗？把东西从显存搬过来很贵。假设先做 A，再做 B。通常是从高带宽显存里读进来，做 A，写回去；又读进来，做 B，再写回去。数据跑了两个来回。

<section class="lecture-slide rag-ppt" id="fusion" aria-labelledby="fusion-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fusion-view" title="据记录重绘 · 把中间结果留在计算端"><img src="assets/trace/fusion.svg" width="920" height="298" alt="分开执行时依次是读、A、写、读、B、写；融合后是读、A、B、写，中间少一次写回和再读。" /></figure>
<span lang="en">systems() · lecture_01.py:341</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=226" title="打开斯坦福执行记录的第 226 步（新标签页）">trace 226</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2390" title="从 39:50 打开原片（新标签页，原站可能有声音）" aria-label="从 39:50 打开原片（新标签页，原站可能有声音）"><time>39:50</time></a></span></div></header>
<div>
<h4 id="fusion-title">把中间结果留在计算端</h4>
<p>对照步骤 225 和 226。橙色的一写一读针对同一个中间结果。若它能留在计算端供 B 直接使用，又不需要另存一份，才省得掉这两趟；并没有省掉两项运算本身。</p>
</div>
</div>
</div>
</section>

如果只读一次，在手边把 A 和 B 都做完，然后写一次呢？这就叫算子融合。分块（tiling）是围绕同一个想法更精细的做法。

当然，GPU 自己也越来越复杂。我不敢保证每个细节都有时间讲到，但至少会让大家见识一下它的脾气，知道真想把机器用到极致，有多少东西得考虑。我们会用 Triton 写一些 kernel。

### 40:25–41:39　换成上千块 GPU，先把东西分开，为什么又得凑到一起？

有几千块 GPU 时怎么办？原则没变，还是尽量少搬，只是从一块卡搬到另一块卡比刚才更贵。要理解分布式训练，我们会用上一批很经典的集体通信操作，比如收集、归约、全归约。

<section class="lecture-slide rag-ppt" id="shard" aria-labelledby="shard-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="shard-view" title="据记录重绘 · 先看数据在哪一块卡，再看下一步谁需要它"><img src="assets/trace/shard.svg" width="920" height="242" alt="参数、激活、梯度、优化器状态是四类不同对象；下方用两张卡和两份局部贡献示意全归约后两端都得到合计。" /></figure>
<span lang="en">systems() · lecture_01.py:350</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=234" title="打开斯坦福执行记录的第 234 步（新标签页）">trace 234</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2470" title="从 41:10 打开原片（新标签页，原站可能有声音）" aria-label="从 41:10 打开原片（新标签页，原站可能有声音）"><time>41:10</time></a></span></div></header>
<div>
<h4 id="shard-title">先看数据在哪一块卡，再看下一步谁需要它</h4>
<p>步骤 233–235 先列通信，再列要切分的状态。下方 a、b 是编者为说明 all-reduce 加的局部量，不是实机记录。只把各份收集起来，与先求和再让每一端都拿到结果，交付的对象不同。</p>
</div>
</div>
</div>
</section>

模型参数、前向的激活、反向的梯度、优化器留着的状态，都得安排到多块 GPU 上。等到某一步要算，把需要的数据送到正确的节点，算完再写回。怎么把这一整串事情排得高效，就是这个单元的题目。

按什么切也不止一种办法。可以分数据，分模型里一个张量，分模型的不同层，沿序列切，还可以把专家分给不同的卡。每一种都换来一笔不同的通信和等待成本。

### 41:39–42:36　推理不只发生在你聊天的时候

最后一块是推理。我们训好一个模型，总还得真的用它吧？这可算个“小细节”。聊天当然要推理。做强化学习，要让模型先跑出一批尝试，也就是 rollout。测试时多给模型一点计算去想，造合成数据，跑评测，都需要推理。

它在语言模型工作里太重要了。可这门课已经排得很满，能分给它的时间大概没有我想要的那么多。我们还讨论过要不要让你们把推理系统也从头写一遍，且看最后怎么安排。

### 42:36–44:02　已知的提示能一起算，没写出来的答案怎么办？

可以把推理拆成两段。第一段是预填（prefill）。整段提示都给了你，可以把所有 token 一起送进前向计算，建好相应的键和值。这跟训练时整段输入都在手上很像。

<section class="lecture-slide rag-ppt" id="decode" aria-labelledby="decode-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="decode-view" title="讲义原图 · 第一个新词从哪次计算出来？"><img src="assets/trace/cs336-01-s240.webp" width="647" height="248" alt="左侧提示 Computer science is 经第一次计算给出 a。接下来逐轮给出 discipline、句号和结束标记，顶端是 KV 缓存。" /></figure>
<span lang="en">systems() · lecture_01.py:357</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=240" title="打开斯坦福执行记录的第 240 步（新标签页）">trace 240</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2560" title="从 42:40 打开原片（新标签页，原站可能有声音）" aria-label="从 42:40 打开原片（新标签页，原站可能有声音）"><time>42:40</time></a></span></div></header>
<div>
<h4 id="decode-title">第一个新词从哪次计算出来？</h4>
<p>看黄区和绿区的交界。预填处理提示并给出第一个新词的分布；进入下一轮时，刚选出的 a 才是要追加处理的输入。缓存的上下箭头表示沿用历史并补入新记录，不是一次拿到了整句未来答案。</p>
</div>
</div>
</div>
</section>

第二段叫解码（decode），接下来一个接一个地产生词元。这一段很快就可能变成等数据搬运，推理也就难在这里。

能怎么加速？可以直接用一个更便宜的模型。把大模型剪掉一些部分，做量化，或者把能力蒸馏给小模型。也可以用推测解码：让便宜的模型先跑到前面，一口气猜出好几个词元。完整模型现在面对的是已经写下来的候选，就可以并行打分、检查。运气好，几个都能接受，比每次只往前走一步快得多。

还有系统一侧的工作。推理有专门设计的 kernel。做成服务以后，又有一件挺有趣的事：用户请求不约而同地来了，或者各隔一会儿才来，你要临时想办法把它们凑成批。训练时批次是事先定好的，事情可预测得多。

### 44:02–45:10　作业二可能还要改，先抓住哪条线？

我们打算让大家用 Triton 实现 kernel，也做一点并行训练。细目也许会变，助教们对重做系统作业很有想法。所以它跟上一届的样子可能不一样，但大体会覆盖刚才这些问题。

顺便推荐一本 Google 的研究者写的书，*How to Scale Your Model*。想从概念上理清 roofline、Transformer 里的数量关系，以及做大模型系统该怎么想，我觉得这本书讲得很好。它来自 Google，所以重点讲 TPU。不过很多上层道理是一样的，现在还多了讲 GPU 的一章。

> **读图提示 · 约 44:10–45:00**　步骤 248 的 PDF 标明是 Spring 2025。讲者也明确说细节在改。想按本届题目练习，请看 [2026 A2](#/c/stanford-cs336-2026/lab/a2-systems?v=zh)，不要把这份导览当成交付清单。

## 第三单元：最大的实验只够做一次，怎么敢按下启动键？

### 45:10–47:35　先挑一套放大的办法，而不是挑一个模型

现在你已经会训一个模型，知道用 kernel 和并行让它跑快了。接下来要把规模做上去。给你 $10^{25}$ 次浮点运算的预算，你会训一个什么样的模型？按课堂的粗略估价，这可是几千万美元的计算。选错了，一大笔钱就打水漂了。

平常调超参数，不合适再换一组试试。到这个尺度，你大概只够训一个模型，没机会这么试。这就是训大模型和在小规模上做实验、微调现成模型之间的一个关键区别。

要换个思路。别盯着某一个模型，想的是一套**缩放配方**。给我一个算力预算，比如 $10^{24}$ 或 $10^{25}$ 次运算，我就按这套办法给出一组超参数。说白了，返回一份配置文件。

<section class="lecture-slide rag-ppt" id="recipe" aria-labelledby="recipe-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="recipe-view" title="据记录重绘 · 小实验要替大实验回答什么？"><img src="assets/trace/recipe.svg" width="920" height="282" alt="把几个小预算分别交给同一套配方，得到各自配置和训练损失；用小点拟合后，目标预算处只有预测，还不是实测。" /></figure>
<span lang="en">scaling_laws() · lecture_01.py:384</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=264" title="打开斯坦福执行记录的第 264 步（新标签页）">trace 264</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a></span></div></header>
<div>
<h4 id="recipe-title">小实验要替大实验回答什么？</h4>
<p>步骤 261–267。上路是从预算到配置，回答怎么训；下路是用小规模的结果预估大规模损失，回答可能训成什么样。虚线一端没有实验结果，两条路都依赖这套配方在各尺度间有规则可循。</p>
</div>
</div>
</div>
</section>

固定这套办法，在小得多的尺度各跑几次，量一下损失，拟合一条缩放曲线，沿着它预测目标规模的损失。这是基本操作。有了它，第一，可以用小实验改进配方，优化目标却是将来那个大规模。第二，理论上在真的开跑之前，就能说出这笔预算可能换来什么样的结果。

比方说，你可以拿着小实验去找人筹钱：你看，我估计把规模放上去，就能训到某个前沿模型的水平了，请给我一大笔钱试一试。

> **字幕辨析 · 47:26**　这里的型号记成 `GPD-5`，是在举向人说明预测的例子，并没有拿一条曲线证明实际达到了某个产品的水平。47:32.850–47:35.390 无字幕。

### 47:35–49:17　缩放“规律”不是等在那里让你发现的自然定律

还有一种误会：只要多训几个模型，这种规律自己就会冒出来。不是的。得靠你把缩放的办法仔细设计好，才会出现可用的规律。

想想外推要求什么。规模越来越大，学习率是保持不变，还是降下来？批量要不要增加？增加多少？一整串超参数怎样随规模走，都是配方得回答的。

我们会关心模型怎么参数化，才能让超参数迁移。所谓迁移，可以是小规模好用的值到大规模还好用，也可以是大规模的值能根据前面的规律推算出来。假如这次最好的学习率是 $10^{-5}$，下次又莫名其妙变成 $10^{-4}$，你怎么猜得出再放大一个量级该填多少？

我们前面说追求效率，自然希望把超参数调到尽量好。不过这里要转一下念头：**可预测性至少和最优性一样重要。** 你不希望最大的那次训练，才第一次知道有一个参数会让你吃惊。

### 49:17–51:10　同一笔计算，买更多参数，还是让模型多读一些？

接下来这些就是比较经典的缩放规律了。固定浮点运算总量，你该训个更大的模型，还是让一个小些的模型多看些 token？Kaplan 等人的工作，还有通常说的 Chinchilla 缩放规律，考虑的就是这类问题。

先取几档预算。看图，从 $6\times10^{18}$ 一直到 $3\times10^{21}$。每一档里都扫过不同的模型大小。别把所有点混在一起比；每条曲线分别找最好的那个。

<section class="lecture-slide rag-ppt" id="isoflop" aria-labelledby="isoflop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="isoflop-view" title="讲义原图 · 把每条曲线的谷底单独拎出来"><img src="assets/trace/cs336-01-s275.webp" width="2100" height="631" alt="左图按计算预算分色，在参数量与训练损失图上各找最低点；中图和右图分别用 FLOPs 预测参数量与训练词元数。" /></figure>
<span lang="en">scaling_laws() · lecture_01.py:397</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=275" title="打开斯坦福执行记录的第 275 步（新标签页）">trace 275</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></span></div></header>
<div>
<h4 id="isoflop-title">把每条曲线的谷底单独拎出来</h4>
<p>先在左图沿同一颜色横移，再到中、右图沿同一预算读两次纵轴。红虚线是拟合，图上青线标的是约 63B 和 1.4T。接下来口述的 70B 是方便估算的规模，不能把两幅图读成“同一个实验既是 63B 又是 70B”。</p>
</div>
</div>
</div>
</section>

用每一档选出来的点再拟合，就可以从预算预测该用多少参数。运气好，它们大致落在一条线上。要是散得到处都是，就没什么理由相信你能往外推得准。

很粗略地记一条经验：训练 token 数大约是参数个数的二十倍。拿 700 亿参数举例，约是 1.4 万亿个 token。换数据集、换架构，这个比例都会动。它还没把推理算进去。如今很多模型宁愿做小些，训练时多读远超这个比例的数据，图的是以后用起来便宜。

### 51:10–52:00　先把预测写下来，等结果揭晓

Marin 最近在做一件好玩的事。我们先把预测登记下来。用几档计算预算画曲线，拟合缩放规律，往外推到更大的规模。这里讲到 $10^{22}$ 次浮点运算。还有一轮正在训练，去 Marin 网站可以跟着看。兴许今晚就训完了。也许周三我就能来跟你们说，实际损失和事先登记的数究竟差多少。

<section class="lecture-slide rag-ppt" id="marin" aria-labelledby="marin-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="marin-view" title="讲义原图 · 图上哪一点还没有答案？"><img src="assets/trace/cs336-01-s279.webp" width="2100" height="1260" alt="Delphi Scaling Suite 横轴为训练词元数，纵轴为 Paloma 宏平均损失；已比较的点旁有两处差值，右下灰叉标作仍在训练。" /></figure>
<span lang="en">scaling_laws() · lecture_01.py:402</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=279" title="打开斯坦福执行记录的第 279 步（新标签页）">trace 279</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3080" title="从 51:20 打开原片（新标签页，原站可能有声音）" aria-label="从 51:20 打开原片（新标签页，原站可能有声音）"><time>51:20</time></a></span></div></header>
<div>
<h4 id="marin-title">图上哪一点还没有答案？</h4>
<p>读图例：彩色曲线或菱形对应不同运算预算，灰叉是预测。图上已写出两处偏差 +0.011 和 +0.005；10²² 对应蓝菱形，最右的灰叉另标还在训练。不要把横轴当作 FLOPs，也不要把嘴里提到的预算直接贴到最右灰叉上。</p>
</div>
</div>
</div>
</section>

这个模型我们以前从来没有按这样的规模训过。要是事先就能预测出它会做到什么程度，那可是件很好的事。

### 52:00–53:29　用低代价体验一次必须谨慎花钱的决定

作业三呢，我觉得它要么很好玩，要么……好吧，就说它很好玩。〔笑声〕设想有一个训练 API。你把超参数交给我们，我们回给你一个损失。我们想模拟的是，假如你有机会做很多次训练，你会怎么安排？

当然，不够让每个人都随意训一大堆模型。所以今天介绍的想法是，我们先离线训好一批，把结果缓存起来。你递交“训练任务”，给一份配置，收到一个损失，看起来像真的跑了一次。拿到点以后你可以自己决定怎么办。我们建议拟合缩放规律，往外推。最后再给定一笔预算，看看你押的那个模型落在了什么位置。

我本来想说，这是在复现手上真有一亿美元要花时的紧张感，每一笔都得小心。好在做作业没有这么高的赌注。

> **版本差异 · 约 52:10–53:20**　预览与步骤 283–287 对应的是开课时的缓存方案；步骤 282 仍链接上届 PDF。后来发布的 [A3 v26.0.5](#/c/stanford-cs336-2026/lab/a3-scaling?v=zh) 把公开合成数据练习和真实训练 API 探索分开了。不能据这段话把整份当季作业理解成查缓存。53:23.310–53:28.825 无字幕。

## 第四单元：要会做什么，应该先拿什么来考？

### 53:29–56:41　内部调模型和对外报成绩，问的是两件事

到这里，会训了，知道怎么跑快，也知道怎么放大。还缺什么？拿什么来训练？这可能是整件事里最重要的部分之一。数据质量在很大程度上决定模型能做到什么地步。

也可以把问题换成：你想让模型会什么？说好几种语言？能跟人对话？能长时间独立做一个编程任务？这些愿望会体现在你给它的数据里。要把愿望说清楚，我们反而先从评测谈起。

评测比找几张榜单跑一遍深得多。有一类指标是给开发者自己用的。这时候，希望它在各个尺度都变化得比较平滑。还记得我们想要可预测吗？在这里，相对高低很重要。至于绝对值，假如我告诉你在某份留出数据上困惑度是 1.2，你能立即知道这模型能替你做好什么吗？

<section class="lecture-slide rag-ppt" id="evaluate" aria-labelledby="evaluate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="evaluate-view" title="据记录重绘 · 一个数字能帮你换配方，未必能帮客户作决定"><img src="assets/trace/evaluate.svg" width="920" height="284" alt="上路把候选配方放在相同条件下比较，下路从用户任务出发，检查是否完成实际目标。" /></figure>
<span lang="en">data() · lecture_01.py:421</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=296" title="打开斯坦福执行记录的第 296 步（新标签页）">trace 296</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3320" title="从 55:20 打开原片（新标签页，原站可能有声音）" aria-label="从 55:20 打开原片（新标签页，原站可能有声音）"><time>55:20</time></a></span></div></header>
<div>
<h4 id="evaluate-title">一个数字能帮你换配方，未必能帮客户作决定</h4>
<p>步骤 295–300。内部评测希望不同规模间的信号连贯，外部评测重视对真实环境的代表性。讲义把 GPQA、HLE、SWE-Bench、Terminal-Bench 放在复杂用例一侧；列表不是在说其中任何一项都能覆盖所有使用方式。</p>
</div>
</div>
</div>
</section>

另一类是给客户、评审，或者你向他介绍模型的人看的。这时候要问，测出来的东西跟他们会遇到的实际情形有多接近。这就是这里说的生态效度。这两个用途很容易混在一起。

困惑度对内部开发很有用。到今天，它仍是观察语言模型本身学得怎么样的一个好办法。还有个单独的问题：在哪些材料上测？如果你有一些没上过互联网的文档就很好，可以降低测试材料混进训练数据的风险。

对外还要看更接近使用场景的复杂任务。既然说语言模型是通用的，那用来考它的题就得足够多样。我会建议保留许多不同的评测。把它们平均成一个数当然可以，可这个平均数常常把不同的问题全揉在一起了。

### 56:41–58:18　数据不是掉到你面前的一张干净表格

知道要造什么了。数据从哪儿来？上课、甚至做研究，经常是别人已经发给你一个数据集，你只管在上面做事。要给语言模型凑齐那么大一批材料，得自己去找、去挑。

有从网上抓的网页，有书，当然现在这件事颇有争议，还有 arXiv 论文、GitHub 上的代码等等。看这张比较早的图，来自 2021 年前后的 The Pile。语言建模的材料相当杂。

<section class="lecture-slide rag-ppt" id="pile" aria-labelledby="pile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pile-view" title="讲义原图 · 面积大的几块分别是什么？"><img src="assets/trace/cs336-01-s304.webp" width="1231" height="761" alt="The Pile 分类矩形图中，蓝色有 PubMed Central、ArXiv，绿色有 Pile-CC、OpenWebText2，橙色有书籍，另有 GitHub 和对话材料。" /></figure>
<span lang="en">data() · lecture_01.py:430</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=304" title="打开斯坦福执行记录的第 304 步（新标签页）">trace 304</a><span>讲义原图</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3450" title="从 57:30 打开原片（新标签页，原站可能有声音）" aria-label="从 57:30 打开原片（新标签页，原站可能有声音）"><time>57:30</time></a></span></div></header>
<div>
<h4 id="pile-title">面积大的几块分别是什么？</h4>
<p>颜色区分类别，块内的标签才是具体子集。图上同一类里也有不同来源。它是历史语料构成示例，不是这届作业的混合比例，更不说明图中每项都能任意再利用。</p>
</div>
</div>
</div>
</section>

用有版权的数据训练，算不算合理使用？哪些时候必须取得许可？这里有很重要的法律问题。比如相当多的 GitHub 代码没有许可证，该怎么理解？是按可以用来处理，还是保守一点，不把它当成有许可？这是采集时就得面对的问题。

还有件更朴素的事：拿回来的东西甚至还不是你想要的文字。可能是 HTML，是 PDF，代码拿到手则是一棵目录树。得先加工，才能喂给模型。

### 58:18–60:21　取正文、挑内容、去重复，然后呢？

先转换，把这些格式变成文字。接着过滤，把值得保留的留下来。随手从 Common Crawl 抽一篇网页，很可能糟到你不想拿它训练。还要去掉重复内容。现在你有了许多不同来源，该按什么比例把它们混起来？

<section class="lecture-slide rag-ppt" id="curate" aria-labelledby="curate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="curate-view" title="据记录重绘 · 删除一份重复和改变混合比例，不是同一件事"><img src="assets/trace/curate.svg" width="920" height="281" alt="从网页和文档得到正文，过滤后消除重复，再决定不同来源在训练流里的份额；并列示意改写一路。" /></figure>
<span lang="en">data() · lecture_01.py:439</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=312" title="打开斯坦福执行记录的第 312 步（新标签页）">trace 312</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3530" title="从 58:50 打开原片（新标签页，原站可能有声音）" aria-label="从 58:50 打开原片（新标签页，原站可能有声音）"><time>58:50</time></a></span></div></header>
<div>
<h4 id="curate-title">删除一份重复和改变混合比例，不是同一件事</h4>
<p>讲义步骤 309–313 还举了分类过滤、Bloom 过滤器、MinHash、对各数据源提高或降低采样权重等方向。小图只示意为何要把这些决定拆开，不声称课堂实际跑过爬虫或分类器。</p>
</div>
</div>
</div>
</section>

近来很多人在做合成数据。可以从真实材料出发，让模型把它改写得更像下游任务，也可以改得更像百科文章。要合成成什么样，还在积极研究。

同一条训练路线，不同阶段也会用不同数据。预训练时要量大、面广。有个词叫中期训练，通常在预训练后段放一批高质量数据，里面会有特别长的上下文，比如整个代码仓库或者一本书。再到后训练，可能是对话，也可能是智能体一边调用工具、一边完成任务的轨迹。

作业四打算让大家从很粗糙的抓取材料开始，自己过滤、去重、弄干净。这件事，我也不好说它不好玩……确实是不少人口中的脏活。可要体验从头造语言模型的全过程，这一块绕不过去。

> **版本与疑词 · 约 59:50–60:20**　59:45 附近字幕作 `rock web crawl`，按上下文译作粗糙的网页抓取材料，不据此另认一个数据集。讲义步骤 319 的 PDF 仍指上届，实际输入与规模见 [2026 A4](#/c/stanford-cs336-2026/lab/a4-data?v=zh)。

## 第五单元：写不出标准答案，能不能判断哪个更好？

### 60:21–61:19　从下一词元的现成答案，到比较几次尝试

最后是对齐。到目前为止，用的是很完整的监督信号。给你这段文字，问下一个，或者接下去几个 token，答案已经在那里了。到这时模型应该有点本事了。能不能用弱一些的监督，让它再进步？

为什么用弱监督？因为有时评论比创作容易。并不总有人能给每道提示都写一份“这就是正确答案”的材料。不过也许能说清楚，什么样的输出算好。

<section class="lecture-slide rag-ppt" id="align" aria-labelledby="align-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="align-view" title="据记录重绘 · 先让模型试答，再给可用的反馈"><img src="assets/trace/align.svg" width="920" height="242" alt="模型先生成候选，由人、验证器或模型评委提供评价，再把偏好较好回答的学习信号送回模型。" /></figure>
<span lang="en">alignment() · lecture_01.py:463</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=333" title="打开斯坦福执行记录的第 333 步（新标签页）">trace 333</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3670" title="从 61:10 打开原片（新标签页，原站可能有声音）" aria-label="从 61:10 打开原片（新标签页，原站可能有声音）"><time>61:10</time></a></span></div></header>
<div>
<h4 id="align-title">先让模型试答，再给可用的反馈</h4>
<p>步骤 331–333 是一种通用思路，不是所有方法都要求当场生成并打分。若已拿到偏好对，后面提到的 DPO 可以从这类数据学，不应强行补一轮在线采样。</p>
</div>
</div>
</div>
</section>

于是有了这么一个基本套路：模型先生成回答，请人打分，或者交给验证器，再或者让另一个语言模型来评判。然后更新模型，让它更愿意给出好的回答。可以用 PPO、GRPO 这样的强化学习算法；如果手里是偏好数据，也有比较简单的 DPO。

### 61:19–62:54　机器全都忙起来，拿回来的轨迹却变旧了

做过强化学习的同学可能很熟悉，算法不稳定，很难调。我个人总希望，能留在有监督的范围里做就多留一阵，最后实在不行了，好吧，做强化学习。也有人出于某种原因就是喜欢做这个。

还有个希望今年能讲到的问题：把强化学习放到大规模，真要把吞吐做上去，系统上会有很多麻烦。要有推理服务，也要有训练服务。推理端要让模型跑出来一批尝试。尤其是那种还得去执行代码、跟外部环境打交道的任务，一整套东西都得调度好。

<section class="lecture-slide rag-ppt" id="lag" aria-labelledby="lag-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="lag-view" title="据记录重绘 · 旧模型开始的一次尝试，回来时谁在训练？"><img src="assets/trace/lag.svg" width="920" height="308" alt="示意生成端用旧策略开始一次尝试，环境返回前训练端已经更新；等待可维持版本接近，却可能让训练端空闲。" /></figure>
<span lang="en">alignment() · lecture_01.py:473</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=341" title="打开斯坦福执行记录的第 341 步（新标签页）">trace 341</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3740" title="从 62:20 打开原片（新标签页，原站可能有声音）" aria-label="从 62:20 打开原片（新标签页，原站可能有声音）"><time>62:20</time></a></span></div></header>
<div>
<h4 id="lag-title">旧模型开始的一次尝试，回来时谁在训练？</h4>
<p>这是按步骤 340–341 重绘的时间关系。看右端两行的版本号：轨迹是哪版策略生成的，与当前要更新哪版策略，可能已经不同。版本号为示意，讲义没有一次实测服务的时间记录。</p>
</div>
</div>
</div>
</section>

有些工作进程一旦落后，回来的数据就不完全是当前策略下产生的了，会碰到离策略的问题。你想让样本尽量跟上当前策略，又不想让硬件空等，吞吐掉下去。这一大摊事很乱，也很有意思，到时候我们再谈。

作业五具体做什么，还在决定。去年是实现 DPO 和 GRPO，让它们在一个数学评测上跑起来。今年能往更真实的情形再走多远，我们再看。

> **编者注 · 约 62:40–62:50**　程序步骤 336、337 的英文全称有不规范处，本段保留课堂简称。步骤 343 引的是 Spring 2025，不能从上年的回顾得出当季必做清单。2026 的[推理作业](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh)与[安全选做](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=zh)另列。

### 62:54–65:06　坏数据即使没把模型教坏，也已经占掉一次机会

再回到效率。可以说数据效率，也可以说计算效率。摆在手上的资源有数据，有硬件上的计算核心、存储和通信带宽。把这些固定下来，按你选定的评测，怎样造出最好的模型？从这个角度看，很多选择就串起来了。

系统当然是在提高计算效率。分词呢？直接对字节做，在今天常用的架构上会花掉很多计算。架构里的许多改动也是为了少占内存、少做几次浮点运算，其中相当一部分是推理要更快推动的。

再想数据过滤。花时间在又差又重复的数据上更新梯度，就算这些数据本身不把模型教坏，也有代价。预算固定时，在它们身上多花一分钟，就少了一分钟去学好材料。缩放规律则是希望用小模型便宜地做好超参数选择。

<section class="lecture-slide rag-ppt" id="limits" aria-labelledby="limits-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="limits-view" title="据记录重绘 · 如果先用完的是数据呢？"><img src="assets/trace/limits.svg" width="920" height="290" alt="同一笔计算被好材料与冗余材料分占；过滤使更多位置可留给有用材料。下一种情形是有计算可用，合适的数据却不够。" /></figure>
<span lang="en">course_syllabus() · lecture_01.py:253</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=356" title="打开斯坦福执行记录的第 356 步（新标签页）">trace 356</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3880" title="从 64:40 打开原片（新标签页，原站可能有声音）" aria-label="从 64:40 打开原片（新标签页，原站可能有声音）"><time>64:40</time></a></span></div></header>
<div>
<h4 id="limits-title">如果先用完的是数据呢？</h4>
<p>步骤 347–356 在五个函数返回后才出现。图中格子只说明固定总额下的机会成本，不是数据集测量。换了先到上限的资源，刚才省下来的那一项，未必还是下一次最该优化的。</p>
</div>
</div>
</div>
</section>

将来我们也许会变成受数据约束。那时具体哪种改法划算，得重新算。但希望你们养成的习惯是不变的：先问自己的办法怎样利用了这些资源。好，我先停在这里。对这些作业和讲到的题目，大家有没有问题？

> **现场 · 64:56.300–65:05.656**　约 64:50 的抽样已回到 `main`，约 65:00 切到讲台。这段没有字幕，不推断是静默还是有未收录的问答。

## 真的动手：把同一句话交给三种不同的分词器

### 65:06–65:55　输入和输出之间要有两条路

好，做分词。现在正式进入第一个单元。Andrej Karpathy 有一段很好的分词教学视频，推荐你们去看。

先看两端。什么叫原始文本？在这里是 Unicode 字符串。另一头，语言模型给一串串 token 分配概率，通常我们把 token 写成一串整数索引。因此需要一个办法把字符串编码成 token，也需要从 token 解码回字符串。把这趟往返做起来的东西，就是分词器。

<section class="lecture-slide rag-ppt" id="contract" aria-labelledby="contract-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="contract-view" title="据记录重绘 · encode 和 decode 的箭头朝哪儿？"><img src="assets/trace/contract.svg" width="920" height="242" alt="原文经 encode 变为整数序列，decode 按同一词表和边界约定还原原文；模型处理编号。" /></figure>
<span lang="en">intro_to_tokenization() · lecture_01.py:588</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=369" title="打开斯坦福执行记录的第 369 步（新标签页）">trace 369</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a></span></div></header>
<div>
<h4 id="contract-title">encode 和 decode 的箭头朝哪儿？</h4>
<p>固定讲义第 256–262 行给出两端类型。步骤 364 的问候语和步骤 366 的四个整数只是分别示意两种数据，并不是一对运行结果。要看对同一句话实际编码出的编号，往下找步骤 382。</p>
</div>
</div>
</div>
</section>

### 65:55–67:00　第二次想打开网页，还是留在了讲义里

先举几个例子感受一下……这个网站我应该早一点就试着打开的，现在看来是用不成了。你们可以自己去玩玩，换不同的分词器，看看同一句话会怎么样。

> **画面 · 约 66:00**　能看到 `interactive site` 链接的悬停提示，随后转入讲义中的观察。步骤 373 链接默认参数是 `gpt2`。这里没有网页返回结果，下面几条观察不能写成这次访问实测出来的切分。

<section class="lecture-slide rag-ppt" id="tokenizer-site" aria-labelledby="tokenizer-site-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tokenizer-site-original" title="课堂截图 · 66:00 · 分词器演示停在了链接上"><img src="assets/screen/cs336-01-t3960.webp" width="1920" height="1080" alt="66:00 课堂截图：分词器演示停在了链接上。画面右边的浮框只重复了 interactive site。下面淡色的几行是讲义预先列好的观察，不是这一次网页返回的切分。" /></figure>
<span>分词器演示停在了链接上</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）" aria-label="从 66:00 打开原片（新标签页，原站可能有声音）"><time>66:00</time></a></div></header>
<div>
<h4 id="tokenizer-site-title">分词器演示停在了链接上</h4>
<p>画面右边的浮框只重复了 interactive site。下面淡色的几行是讲义预先列好的观察，不是这一次网页返回的切分。</p>
</div>
</div>
</div>
</section>

这下你可能就明白，为什么有人觉得分词器很烦，巴不得把它去掉。一个词，和前面带着空格的同一个词，可能是两种 token。很多 token 实际上装着一个空格和跟在后面的单词。没说这样不行，但有些奇怪。

看 `hello hello`。眼里都是同一个 hello，第一处在开头，第二处前边有个空格。在这样的分词器里，它们可以是两个完全不同的索引，索引本身根本看不出两个词的联系。

数字也一样。有的分词器隔几位数字切一下。有时候挺好猜，有时又不怎么好猜。也有人想，干脆每个数字各占一格不就规整了吗？代价是整串的 token 数又涨起来了。

### 67:00–68:29　解码还原了哪一句？为什么是 20 除以 8？

来看看这里用的分词器。把这句问候送进去，变成这些整数。再反方向把它解码回来，还是原来那句话。分词器得经得起这样的往返。你实现出来的东西如果这一趟都走不通，那就是有问题。

<section class="lecture-slide rag-ppt" id="greeting" aria-labelledby="greeting-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="greeting-view" title="据记录重绘 · 从第 3、4 格读出一个地球符号"><img src="assets/trace/greeting.svg" width="920" height="277" alt="原文为 Hello、逗号、空格、地球符号 U+1F30D、叹号、空格、你好、叹号。trace 给出八个编号，第三格末三字节与第四格拼成一个码点。" /></figure>
<span lang="en">tokenization_examples() · lecture_01.py:604</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=382" title="打开斯坦福执行记录的第 382 步（新标签页）">trace 382</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4030" title="从 67:10 打开原片（新标签页，原站可能有声音）" aria-label="从 67:10 打开原片（新标签页，原站可能有声音）"><time>67:10</time></a></span></div></header>
<div>
<h4 id="greeting-title">从第 3、4 格读出一个地球符号</h4>
<p>步骤 380、382、383 依次给出原文、编号和重建串；约 67:20 预览已见重建行。讲者称它为“GPT-5 分词器”，固定源码实际取 o200k_base。图下排字节是编者按该名字对应的公开词表拆出的十六进制值，不是讲者逐字节读出的内容。□ 表示空格。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="tokenizer-return" aria-labelledby="tokenizer-return-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tokenizer-return-original" title="课堂截图 · 67:20 · 把窗口的第一行和最后一行对起来"><img src="assets/screen/cs336-01-t4040.webp" width="1920" height="1080" alt="67:20 课堂截图：把窗口的第一行和最后一行对起来。中间的 indices 一共有八格。第一行是原文，最下面是从这八个编号重建的字符串。高亮的断言比较的是两端的字符串，不要求每个可见字符恰好占一格。" /></figure>
<span>把窗口的第一行和最后一行对起来</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a></div></header>
<div>
<h4 id="tokenizer-return-title">把窗口的第一行和最后一行对起来</h4>
<p>中间的 indices 一共有八格。第一行是原文，最下面是从这八个编号重建的字符串。高亮的断言比较的是两端的字符串，不要求每个可见字符恰好占一格。</p>
</div>
</div>
</div>
</section>

再看压缩率。这里的定义是每个 token 平均带多少字节。先算这句话的字节数，20。再数 token，有 8 个。因此拿 20 除以 8，得到 2.5。注意这个数的单位是字节每 token。

<section class="lecture-slide rag-ppt" id="ratio" aria-labelledby="ratio-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ratio-view" title="据记录重绘 · 进入辅助函数以后，先数什么？"><img src="assets/trace/ratio.svg" width="920" height="242" alt="内层 get_compression_ratio 先得到 num_bytes 为 20，随后 num_tokens 为 8，最后外层 compression_ratio 为 2.5。" /></figure>
<span lang="en">get_compression_ratio() · lecture_01.py:570</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=389" title="打开斯坦福执行记录的第 389 步（新标签页）">trace 389</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4060" title="从 67:40 打开原片（新标签页，原站可能有声音）" aria-label="从 67:40 打开原片（新标签页，原站可能有声音）"><time>67:40</time></a></span></div></header>
<div>
<h4 id="ratio-title">进入辅助函数以后，先数什么？</h4>
<p>第 388、389 步在辅助函数里；第 391 步回到调用处，才给压缩率赋值。约 67:50 浅色窗口里出现比值。第 394 步另有 vocabulary_size = 200019；这是接口返回的最大编号加一，不能反推普通合并表有 200019 项。</p>
</div>
</div>
</div>
</section>

同一段原文，平均一格装得越多，序列就越短。对注意力来说这是好事，它有一项随序列长度的平方增长。要是想把压缩率做高，当然可以把词表开得更大。可每个词表项都作为独立的项对待，项越来越多，许多项见不到几回，稀疏的问题又来了。

今天的分词器，尤其是多语的，十万、二十万项都不稀奇。我们还可以打开实际词表看看……时间不够，这一步先跳过。

> **口述与程序**　约 68:10 仍能看见局部变量，约 68:30 回到调用列表。68:22 附近字幕记为 `GPD`。程序步骤 395–396 有词表链接和输出操作，但课堂明确说跳过，不把词表文件写成当堂逐行展示。

### 68:29–69:45　第一种办法：每个 Unicode 码点占一格

自己做一个分词器，有什么办法？接下来走得稍快些。既然 Unicode 字符串就是一串字符，在 Python 里，对每个字符调 `ord`，不就得到整数了吗？拿整数再调 `chr`，又能变回来。那就让每个字符对应一个 token。试一下，能还原，看起来挺好。

<section class="lecture-slide rag-ppt" id="points" aria-labelledby="points-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="points-view" title="据记录重绘 · 一个很大的编号，只在这里占一格"><img src="assets/trace/points.svg" width="920" height="255" alt="同一句问候逐码点编码，共 13 个整数；地球符号对应 127757，两个汉字是 20320 和 22909。按 20 字节除以 13 得约 1.5385。" /></figure>
<span lang="en">character_tokenizer() · lecture_01.py:647</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=417" title="打开斯坦福执行记录的第 417 步（新标签页）">trace 417</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4170" title="从 69:30 打开原片（新标签页，原站可能有声音）" aria-label="从 69:30 打开原片（新标签页，原站可能有声音）"><time>69:30</time></a></span></div></header>
<div>
<h4 id="points-title">一个很大的编号，只在这里占一格</h4>
<p>约 69:00 预览已有重建串，约 69:20 出现词表下界。步骤 414 取本例最大码点加一，得到 127758，这是直接按码点寻址时容下这句话的下界，不是这句里出现了这么多种字符。步骤 417 才是压缩率。</p>
</div>
</div>
</div>
</section>

问题在哪儿？Unicode 字符按课上的说法有十五万左右。用这么大的表也不是完全不可想象，麻烦是里面好多字符都十分罕见，你给它们留了那么多位置，却很少用。压缩率偏偏还不高。大多数时候，你既得用很多个 token 表示这段话，又有许多编号几乎闲置。这个方案就不太理想。

> **编者注**　十五万是讲课时的量级说法，不是 Unicode 码点空间的大小。这里的“字符”按 Python 逐个码点数，也不是屏幕上看到的字形数。

### 69:45–70:45　第二种办法：只留 256 种值

再试一种。把字符串转成字节。Unicode 有一种编码叫 UTF-8。有的字符，像 `a`，只占一个字节。有的字符，要用好几个字节。那就以字节为单位做一个分词器。

<section class="lecture-slide rag-ppt" id="bytes" aria-labelledby="bytes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bytes-view" title="据记录重绘 · 同一个地球符号，这回要用四格"><img src="assets/trace/bytes.svg" width="920" height="284" alt="步骤 431 有 20 个十进制字节，地球符号对应 240、159、140、141；你、好各占三字节。第 435 步词表大小为 256。" /></figure>
<span lang="en">byte_tokenizer() · lecture_01.py:670</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=437" title="打开斯坦福执行记录的第 437 步（新标签页）">trace 437</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4230" title="从 70:30 打开原片（新标签页，原站可能有声音）" aria-label="从 70:30 打开原片（新标签页，原站可能有声音）"><time>70:30</time></a></span></div></header>
<div>
<h4 id="bytes-title">同一个地球符号，这回要用四格</h4>
<p>约 70:10 能看到整数序列，此后核对还原和压缩率。把上图的一个 127757 改成这四个数，并不是把十进制数拆开写，而是换成了 UTF-8。全部值都在 0 到 255 之间。步骤 437 给出压缩率 1。</p>
</div>
</div>
</div>
</section>

拿同一句话试，序列比刚才更长了。但注意看，每个数字都在 0 到 255 之间，因为一个字节就这么多种值。词表很小，这是好处。压缩率呢？只有 1。这就不太妙了，字节序列可以变得特别长。

> **现场 · 70:40.830–70:44.630**　这里没有字幕。讲义末行把长序列和 Transformer 的上下文限制联系起来。不能据画面补出空隙里的话。

### 70:45–71:58　第三种办法：按词切，能把难题交给 UNK 吗？

前两种都不够好，换点思路。以前做自然语言处理的人大概记得，我们过去就是这么干的：一段字符串，按空格，或者用一个正则表达式切成块。每块就是一个 token。

<section class="lecture-slide rag-ppt" id="words" aria-labelledby="words-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="words-view" title="据记录重绘 · 别漏掉第 4 格和第 6 格的两个空格"><img src="assets/trace/words.svg" width="920" height="293" alt="另一句英文被分成 I、撇号、ll、空格、say、空格、一个含 34 个字母的长词和叹号，44 字节分成 8 块。" /></figure>
<span lang="en">word_tokenizer() · lecture_01.py:689</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=452" title="打开斯坦福执行记录的第 452 步（新标签页）">trace 452</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4290" title="从 71:30 打开原片（新标签页，原站可能有声音）" aria-label="从 71:30 打开原片（新标签页，原站可能有声音）"><time>71:30</time></a></span></div></header>
<div>
<h4 id="words-title">别漏掉第 4 格和第 6 格的两个空格</h4>
<p>步骤 446 显示的是 chunks，随后讨论还得给块配上整数。34 个字母的 supercalifragilisticexpialidocious 在本例里只占一个位置。步骤 452 得到 5.5，但这里已经换了句子，也没有展示一个完整的词级编码器；别拿 5.5 与上面的 2.5 直接排高下。</p>
</div>
</div>
</div>
</section>

好在哪里？词是人造出来的，通常有比较稳定的意思。一格能装挺多内容，压缩率也不错。可是，不同的块有多少种，词表就得有多少项，可能特别大。

更麻烦的是，这个集合根本不好封顶。到了测试时，再切一段文字，蹦出一个训练时从没见过的词，你给它什么编号？过去常见的做法，是把这些都塞给一个特殊的 `UNK`。处理起来很别扭，连困惑度该怎么解释也会受影响。这也不是我们想要的结果。

## BPE 实演：两个出现位置为什么只添一个编号？

### 71:58–73:17　让数据决定哪些片段值得占一个位置

真正准备做的是字节对编码。这个点子很早就有，起先用来压缩数据。后来有人把它引入自然语言处理，拿来做神经机器翻译。再往后，我们在 GPT-2 上也看到了 BPE。

> **编者辨析 · 约 72:10–72:20**　步骤 462–465 依次指向 Gage 的压缩方法、Sennrich 等人的翻译工作、GPT-2。字幕有“最先”的说法，这里不作优先权断言。机器翻译论文的起点是字符和词尾标记，下面这个程序的起点是字节。可对照[课程资料中的两套起点](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=word-end)。

基本想法是，别把词表先拍板定好，拿原始文本来**训练分词器**，学一张适应这批材料的词表。常见序列有机会用一个 token 表示。少见的呢？把它拆成几个小单位，别给它们一律贴上“未知”就完了。这样，遇到新输入仍有东西可用。

概念上算法很简单。暂时把整个语料想成一条长串。转成字节，一个字节先占一个位置。接下来反复找最常同时挨在一起的那一对，把它们合起来。

### 73:17–74:01　计数窗里有四个并列第一，程序取谁？

来走一下代码。就用这么一句，`the cat in the hat`。进到训练函数，先转成字节序列。接着挨个数，相邻两个 token 一起出现过多少次？比方说 116 后面紧跟 104，就见到了两次。这样就得到这张计数表。

<section class="lecture-slide rag-ppt" id="ties" aria-labelledby="ties-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ties-view" title="据记录重绘 · 第一个出现两次的相邻对，不是唯一出现两次的对"><img src="assets/trace/ties.svg" width="920" height="302" alt="18 个字节，17 个相邻窗口。计数表中 th、he、e 后接空格和 at 都各出现两次。" /></figure>
<span lang="en">train_bpe() · lecture_01.py:737</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=480" title="打开斯坦福执行记录的第 480 步（新标签页）">trace 480</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4420" title="从 73:40 打开原片（新标签页，原站可能有声音）" aria-label="从 73:40 打开原片（新标签页，原站可能有声音）"><time>73:40</time></a></span></div></header>
<div>
<h4 id="ties-title">第一个出现两次的相邻对，不是唯一出现两次的对</h4>
<p>步骤 470 定下原文，472 给定三次合并，474 记录 18 个字节。步骤 480 共 13 种相邻对；图只列最高频的四种，按首次见到的次序排列。黄色标出第一个，另外九种各一次。约 73:50 窗口仍在计数表上。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="bpe-counts" aria-labelledby="bpe-counts-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bpe-counts-original" title="课堂截图 · 73:40 · 沿着字节序列找两处 116、104"><img src="assets/screen/cs336-01-t4420.webp" width="1920" height="1080" alt="73:40 课堂截图：沿着字节序列找两处 116、104。先看 indices 的开头，再从中间的第二个 116 往后读。两处后面都是 104，所以 counts 第一项是 2。接着看第二项，104 后跟 101 也出现了两次。" /></figure>
<span>沿着字节序列找两处 116、104</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4420" title="从 73:40 打开原片（新标签页，原站可能有声音）" aria-label="从 73:40 打开原片（新标签页，原站可能有声音）"><time>73:40</time></a></div></header>
<div>
<h4 id="bpe-counts-title">沿着字节序列找两处 116、104</h4>
<p>先看 indices 的开头，再从中间的第二个 116 往后读。两处后面都是 104，所以 counts 第一项是 2。接着看第二项，104 后跟 101 也出现了两次。</p>
</div>
</div>
</div>
</section>

要找的是出现次数最多的那一对。这里是 116 和 104。哦，有几对打平了，那我们就拿先遇到的这一个。

<section class="lecture-slide rag-ppt" id="bpe-choice" aria-labelledby="bpe-choice-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bpe-choice-original" title="课堂截图 · 74:00 · 计数没有变，窗口底部多了一个选择"><img src="assets/screen/cs336-01-t4440.webp" width="1920" height="1080" alt="74:00 课堂截图：计数没有变，窗口底部多了一个选择。pair 一栏给出 116 和 104。上面的计数表里还有别的二元组也出现了两次；光看最大次数，不能唯一决定第一轮合并哪一对。" /></figure>
<span>计数没有变，窗口底部多了一个选择</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）" aria-label="从 74:00 打开原片（新标签页，原站可能有声音）"><time>74:00</time></a></div></header>
<div>
<h4 id="bpe-choice-title">计数没有变，窗口底部多了一个选择</h4>
<p>pair 一栏给出 116 和 104。上面的计数表里还有别的二元组也出现了两次；光看最大次数，不能唯一决定第一轮合并哪一对。</p>
</div>
</div>
</div>
</section>

> **课堂与作业的分界 · 73:58**　步骤 481 得到 `(116, 104)`，约 74:00 预览可见 `pair` 一栏。课堂计数按扫描次序插入，取最大次数时保留首个胜者。A1 v26.0.3 §2.4 要求同频时选**按字节串二元组字典序较大**的一对，而且先划预分词边界。不能只靠复现这句话的第一轮就判断规则相同。

### 74:01–74:40　先登记 th 的意思，再替换两处

怎么合？创造一个新 token。这次叫 256，用它表示刚才那一对。要把它加到词表里。看，256 现在代表 `th` 这串字节。也就是说，`t` 和 `h` 合到了一起。以后再遇到这个组合，我们就能用一个 256 表示它。

<section class="lecture-slide rag-ppt" id="first" aria-labelledby="first-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="first-view" title="据记录重绘 · 看词表长一行，再看序列少两格"><img src="assets/trace/first.svg" width="920" height="319" alt="新编号 256 登记为字节串 th，句首和第二个 the 的开头都由 116、104 两格合成一个 256，原序列由 18 格变成 16 格。" /></figure>
<span lang="en">train_bpe() · lecture_01.py:746</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=485" title="打开斯坦福执行记录的第 485 步（新标签页）">trace 485</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4480" title="从 74:40 打开原片（新标签页，原站可能有声音）" aria-label="从 74:40 打开原片（新标签页，原站可能有声音）"><time>74:40</time></a></span></div></header>
<div>
<h4 id="first-title">看词表长一行，再看序列少两格</h4>
<p>74:00 窗口下方可见选中的一对，74:10 仍能看到计数表，74:20 变量窗滚到词表的一段，74:30 能看见写词表的代码。步骤 482 给出新编号，483 记规则，484 填词表，485 才换输入序列。新增一个条目和替换两次不矛盾。图中位置按原字节对齐，不是移动后的数组下标。</p>
</div>
</div>
</div>
</section>

现在从头走过索引序列，碰到连在一起的 116、104，就换成 256。注意，这两个地方都换掉了。

### 74:40–75:22　下一轮不再去数原来的 t 和 h

再来一次。现在你看到的是 256 和 101。把这一对合起来，就有了 257。再合一次，得到 258。看出来了吗？一边是输入序列在变短，一边是词表在长大。

<section class="lecture-slide rag-ppt" id="merges" aria-labelledby="merges-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="merges-view" title="据记录重绘 · 最后一个空格在 258 里面，还是在外面？"><img src="assets/trace/merges.svg" width="920" height="394" alt="第一轮 256 表示 th，第二轮 257 表示 the，第三轮 258 表示 the 后接一个空格，原串每轮少两个位置，末轮剩 12 个。" /></figure>
<span lang="en">train_bpe() · lecture_01.py:746</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=499" title="打开斯坦福执行记录的第 499 步（新标签页）">trace 499</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）" aria-label="从 75:00 打开原片（新标签页，原站可能有声音）"><time>75:00</time></a></span></div></header>
<div>
<h4 id="merges-title">最后一个空格在 258 里面，还是在外面？</h4>
<p>约 74:50 和 75:00 可见更新后的计数、选中项和新编号，不能据预览精确断定每一行的执行秒数。步骤 488 选中 256 和 101，492 记录新序列；495 选中 257 和空格字节 32，498、499 分别记录词表与替换结果。最后的两个 at 还没有合并。</p>
</div>
</div>
</div>
</section>

等一下，再看看这次压缩率是多少。就这个小例子，1.5。

> **读数 · 约 75:20**　局部窗口滚到了词表尾和 `compression_ratio`。进入辅助函数时步骤 503 数出 18 字节，504 数出 12 个 token，506 返回 18 ÷ 12 = 1.5。训练串里每个 `the` 之后刚好都有空格，第三轮才有两处这样的合并。

### 75:22–76:07　换成狐狸，哪些事情不必重做？

现在分词器有了。来一段新的文字，你怎么给它分词？拿到一个新字符串，去编码它。概念上就是把刚才做过的那一套合并，依着次序应用到新字符串上。

好，这段代码我就不再一步一步走完了。看，`the quick brown fox` 编成了这样一串编号。再解码，还原出来的还是 `the quick brown fox`。为了赶时间，这里讲得有点快。

<section class="lecture-slide rag-ppt" id="fox" aria-labelledby="fox-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fox-view" title="据记录重绘 · 三条旧规则都只用在句首"><img src="assets/trace/fox.svg" width="920" height="330" alt="新串 19 字节，前四字节 the 加空格合成一个 258，其余 15 字节各留一格；共 16 个编号，解码还原原文。" /></figure>
<span lang="en">bpe_tokenizer() · lecture_01.py:719</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=599" title="打开斯坦福执行记录的第 599 步（新标签页）">trace 599</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></span></div></header>
<div>
<h4 id="fox-title">三条旧规则都只用在句首</h4>
<p>约 75:30 看到新串，75:40 进入 encode，75:50 已回到调用处的编号，76:00 出现重建串。步骤 515 给出初始 19 个字节，598、599 是返回结果。程序记录里另有 520–592 的循环细步，不表示讲者把它们逐行讲过；图中间两行按已登记规则展开供对照。</p>
</div>
</div>
</div>
</section>

### 76:07–77:29　能运行的程序，为何离实用还很远？

这份程序确实能工作，已经把一个 BPE 分词器跑通了。也确实慢得要命。作业一会要求你们把它加速。

现在 `encode` 在做什么？把全部合并规则一条条扫过去。想一下，规则有多少条？在这里差不多就是词表大小减去 256。一个短句可能跟绝大多数规则都没有关系。你想看的只有那些真能起作用的合并。为此需要建一些索引。

<section class="lecture-slide rag-ppt" id="practical" aria-labelledby="practical-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="practical-view" title="据记录重绘 · 哪两道边界不能拿速度换掉？"><img src="assets/trace/practical.svg" width="920" height="242" alt="先分出特殊标记，再给普通正文划预分词块，各块独立应用规则；图中跨边界的候选被挡住。" /></figure>
<span lang="en">bpe_tokenizer() · lecture_01.py:725</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=604" title="打开斯坦福执行记录的第 604 步（新标签页）">trace 604</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a></span></div></header>
<div>
<h4 id="practical-title">哪两道边界不能拿速度换掉？</h4>
<p>步骤 602–605 依次谈相关规则、特殊 token、预分词与提速。刚才的演示把整句视作一条长串；改成先分块，除了减少搜索，还改变哪些对有资格相邻。前面的 258 含尾随空格，不能假设换用新边界后仍能学到它。</p>
</div>
</div>
</div>
</section>

特殊 token 还有些细节。概念并不难，可真要做一个现代分词器就少不了。再有，为了简单，我前面拿整条字符串直接分词。实际做时会先切成一些大块，每一块再单独去分。这样会快很多。

尽量把它做快。到了某个时候，也许会发现 Python 自己就不怎么快。你要是喜欢 Rust、C 或者别的语言，也可以试。

> **现场与接口**　77:10.760–77:13.740 无字幕。讲者的语言建议不改变作业测试接口。词表减 256 这个说法针对眼前只有基础字节和新增项的程序；预留特殊编号后要另计。

### 77:29–79:17　如果明年真不用教分词了，什么仍然要解决？

很快收个尾。分词器在字符串和词元索引之间来回转换。刚才逐个字符、逐个字节、逐个词的三种办法，各有各的不合算。BPE 是个随数据而定的启发式办法，实际很管用。

也许明年我不用再教分词了，今年还是得教。可即使去掉这个单独的步骤，我觉得接替它的办法也得有两样本事。

第一，像 Transformer 这样的模型，得能在比原始序列单位高一层的抽象上工作。不要只想文字，想想视频或者 DNA 序列。单独看最底层的一个单位，能分辨出多少有用的信号？得先把它们组织成有用的片段，模型才有合适的东西可处理。

第二，这些块得能有大有小。我们想要自适应的计算。不是每一个字节都值得同样对待。就算从字节端到端学，我想也得做到这两件事。

<section class="lecture-slide rag-ppt" id="end" aria-labelledby="end-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="end-view" title="据记录重绘 · 删除一个独立组件，不等于删除了它要解决的问题"><img src="assets/trace/end.svg" width="920" height="242" alt="先把一串底层单位组成上层表示；同样长度的两段可以形成不同数量的模型位置，体现计算分配差异。" /></figure>
<span lang="en">tokenization() · lecture_01.py:502</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=614" title="打开斯坦福执行记录的第 614 步（新标签页）">trace 614</a><span>据记录重绘</span><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JuoVZkPBiKk&amp;t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></span></div></header>
<div>
<h4 id="end-title">删除一个独立组件，不等于删除了它要解决的问题</h4>
<p>步骤 613、614 在讲义结尾分别提出抽象和可变分块。图是对这两个要求的示意，不是端到端方案的实验结果。约 79:00 预览已回到主函数；代码最后的下一讲提示在步骤 616。</p>
</div>
</div>
</div>
</section>

好，今天到这里。下次是星期三，先讲资源核算，算是一点入门系统课。接下来再回到模型架构，沿着这条路往下走。

> **片尾**　约 79:10 预览里是讲台，约 79:20 已到 Stanford Engineering 片尾。最后一条字幕止于 79:17.220，不据片尾画面增补发言。

## 哪些区间没有字幕？

标题时间按这次课堂的英文字幕取整到秒，用来找话题；小节相接不等于每秒都有字幕。以下列出片头、片尾和所有超过两秒的内部空隙。**无字幕不等于静音。**

| 无字幕区间 | 前后内容 |
| --- | --- |
| 00:00.000–00:04.880 | Stanford Engineering 片头至首条字幕前 |
| 19:15.660–19:25.870 | 邀请提问，到解释可执行讲义 |
| 27:07.960–27:16.140 | 询问课程安排，到五单元导览 |
| 34:22.300–34:24.840 | 竞速榜单，到 A1 能学会什么 |
| 38:05.430–38:08.896 | 性能剖析，到 DGX B200 拓扑 |
| 40:28.760–40:31.820 | 提出上千块 GPU 的问题后 |
| 42:32.280–42:35.620 | 讨论是否做推理作业，到预填和解码 |
| 45:06.330–45:09.510 | 系统读物，到缩放规律 |
| 47:32.850–47:35.390 | 募资玩笑，到配方可预测性 |
| 53:23.310–53:28.825 | A3 预算练习，到数据单元 |
| 64:56.300–65:05.656 | 邀请就五个单元提问，到正式分词演示 |
| 70:40.830–70:44.630 | 字节级方案，到词级方案 |
| 77:10.760–77:13.740 | 分块，到实现速度 |
| 79:17.220–79:22.000 | 末条字幕之后 |

## 来源与使用说明

- **课堂**　[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，3 月 30 日第 1 讲，主讲 Percy Liang。Stanford Online 于 4 月 14 日发布 *Overview, Tokenization*（`JuoVZkPBiKk`，79:22）。本页按本片 en-US 字幕的讲述顺序整理，合并口头重复；首条 00:04.880，末条止于 79:17.220。字幕轨归为非自动字幕，不代表已经听校。能辨认的反问、澄清、改口和三次邀请提问保留在相应段落，没有据停顿编造同学的问题。
- **程序**　[官网可执行讲义](https://cs336.stanford.edu/lectures/?trace=lecture_01)、[固定代码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_01.py)、[固定执行记录](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_01.json)。官网 trace 与该快照逐字节一致。步号取 `steps` 的下标 0–616；代码、调用栈和局部变量据此定位。固定提交为 2026 年 9 月 12 日的学期后版本，不等于宣布与上课那天逐行相同。步骤 6 所链的是上一届录像。
- **画面**　“预览约”依据 YouTube 这条录像的官方 320 × 180 预览，每 10 秒一张，在片长内对照投影、讲台和变量窗。它只为相应讲述找一张代表性画面，不是翻页时间，也未逐帧核对。讲义图中的小字与数值以固定讲义为准，课堂截图保留当时的窗口。图下注明“讲义原图”的来自该步实际插图；“据记录重绘”由编者选取局部状态或重排同组事件，并非录像截图。
- **版本对照**　榜单、预算和接口以各实验固定版为准。参见 [A1 v26.0.3 §2.4、§2.6](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf) 与 [A3 当季变更](https://github.com/stanford-cs336/assignment3-scaling/tree/03e9372992e913061b9e78b5cfcb62ad8a87de35)。教学提示和算力见[课程公共资料](#/c/stanford-cs336-2026)。分词例的字节拆分另据 [OpenAI tiktoken 0.12.0 的编码定义](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/tiktoken_ext/openai_public.py#L95)及其固定散列对应的词表，见[课程资料](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)。这不是对录课环境软件版本的推断。
- **使用范围**　课堂截图取自本讲的 Stanford Online 录像。14 张讲义图归 Stanford CS336 及相应作者，包括讲义所引 GPT-4 报告、Stephen Roller、Wei 等、Noam Shazeer、NVIDIA、Chinchilla、Marin 和 The Pile 等材料。其余 32 张讲义对照图由编者据执行记录重绘。本页为自学译述，不是逐字翻译。
