---
title: 缩放规律：大训练之前，能从小模型知道什么？
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 9 · Scaling Laws · 4 月 27 日
video: Stanford Online · Q15rhEWZPQ4 · 77:57
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 英文字幕 1,812 条，讲义 57 个物理页。讲述时间依字幕，预览为每 10 秒抽样的代表画面；未核音。空隙和疑词见相应段落及页末。
---

# 缩放规律 · 课堂逐段整理译稿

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

## 一个月以后，拿什么模型交差？

### 00:06–01:09　两讲缩放，中间插一讲推理

> **片头**　00:00 的预览是 Stanford Engineering 片头。第一条字幕从 00:06.040 开始，之前的声音不作推断。

我们先离开系统，回到深度学习。缩放规律和它周围的一些现象要用两讲。今天先谈基本思想和几篇老工作，看看它们跟机器学习入门课上的东西怎么接起来。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 先谈基本规律，稍后才是怎么调大模型"><img src="assets/slides/cs336-09-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：白底标题页写着第 9 讲和缩放规律基础，下署 CS336。" /></figure>
<span lang="en">Lecture 9 · Scaling laws – basics</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=10" title="从 00:10 打开原片（新标签页，原站可能有声音）" aria-label="从 00:10 打开原片（新标签页，原站可能有声音）"><time>00:10</time></a></span></div></header>
<div>
<h4 id="p01-title">先谈基本规律，稍后才是怎么调大模型</h4>
<p>这里说的缩放，是把数据、模型或计算放大，看某个结果怎样跟着变。标题里的 basics 说明这只是两讲中的第一讲。</p>
</div>
</div>
</div>
</section>

隔一讲再回来，就会看现代开放模型的技术报告，讲 μP 和别的参数初始化方式。今年我还准备多讲些优化器，尽量谈到最近的进展。因为排课的关系，下次是推理。所以顺序是缩放、推理、再缩放。

> **读图**　正文按讲述顺序整理；小字是编者对图的解读。节标题给讲述时段，图下“预览约”只定位见到这页的一次抽样，不表示翻页。点页码可查学校 PDF。

### 01:09–02:42　一万张 B200 到手，为什么反而不敢按下启动键？

设想你有位很有钱的朋友，拿出一万张 B200，给你用一个月，要你做出一个很好的开源语言模型。人家当然希望这批卡最后能换回来点东西。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 已有卡、框架和语料，还缺第三个决定"><img src="assets/slides/cs336-09-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：上方给出一万张 B200、一月的期限，下方列出 A2、A4 和选模型三项。" /></figure>
<span lang="en">Taking scaling seriously</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=70" title="从 01:10 打开原片（新标签页，原站可能有声音）" aria-label="从 01:10 打开原片（新标签页，原站可能有声音）"><time>01:10</time></a></span></div></header>
<div>
<h4 id="p02-title">已有卡、框架和语料，还缺第三个决定</h4>
<p>第一行是组建基础设施团队、做好分布式训练框架，第二行是准备预训练数据。箭头指向最后一行：要跑一次大训练，究竟跑哪一个模型？</p>
</div>
</div>
</div>
</section>

好，基础设施团队已经找齐，就是跟你一起做第二次作业的伙伴。再假定预训练数据也不错，虽然那还是后面的作业。看起来只剩训练了。可前面作业和课上摆出来的那些选择，一个也没替你做：是什么架构，超参数怎么填？一启动，花费就可能是几百万美元。怎样才能有把握让这一趟成功？

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 从哪一行抄，为什么抄这一行？"><img src="assets/slides/cs336-09-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：模型名逐行排列，各列以色块标出归一化、非线性和其他架构选项。" /></figure>
<span lang="en">Scaling isn’t easy</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=150" title="从 02:30 打开原片（新标签页，原站可能有声音）" aria-label="从 02:30 打开原片（新标签页，原站可能有声音）"><time>02:30</time></a></span></div></header>
<div>
<h4 id="p03-title">从哪一行抄，为什么抄这一行？</h4>
<p>横着看是一套配方；沿一列向下看，才看得出哪些选择相同、哪些不同。做宽还是堆深、几个头、哪种非线性，现成模型并没有给出唯一答案。</p>
</div>
</div>
</div>
</section>

架构课上说过不少大家都认的好做法，挑几项照用，没问题。可要是你在前沿，目标是胜过眼下最好的模型，只重复别人的选择够吗？你得知道他们当初是怎么把这些选择调出来的，才有可能再优化一步。

### 02:42–04:04　为什么把调参的钱花在小模型上？

缩放规律是一项很有用的工具，也可以说是一套做研究的办法。去跟大实验室专门做这个的人聊天，有些人几乎把它当作信念。后面你也会看到，信得太满有时候会很棘手。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 把两笔花费不同的实验接起来"><img src="assets/slides/cs336-09-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：左图用不同颜色的训练轨迹对照计算量与验证损失，右图按层数比较参数量与测试损失。" /></figure>
<span lang="en">Simple, predictive laws for LM behavior</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a></span></div></header>
<div>
<h4 id="p04-title">把两笔花费不同的实验接起来</h4>
<p>左边在同样计算量处向下找，哪条轨迹表现最好？右边沿着各条线向右走，小模型的相对次序还在不在？这两种预测都要求跨规模的关系足够稳定。</p>
</div>
</div>
</div>
</section>

想要的其实很简单：用一条好用的规则，从小模型的表现和行为推到大模型。有预算就把大模型反复练几次，直接在大模型上调参，当然是一种办法，可太浪费了。最好把优化都放在小规模做，再把结果推上去。两边要真有简单又牢靠的规律相连，才有底气这样做。今天就站在工程决策这一边看缩放。

## 画一条学习曲线，能代替多少昂贵实验？

### 04:04–05:51　上界给你的是保证，不是下一次训练的读数

一方面，这是今天设计许多模型时的思路；另一方面，做机器学习理论的人可能非常熟悉它。不妨把其中一类看成靠实验量出来的样本复杂度。我先讲这层关系，再回头看它有多长的历史。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 同一问题的两个问法"><img src="assets/slides/cs336-09-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：提纲先写经验样本复杂度，再写早期神经网络的数据缩放研究。" /></figure>
<span lang="en">Part 1 · History and background</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=270" title="从 04:30 打开原片（新标签页，原站可能有声音）" aria-label="从 04:30 打开原片（新标签页，原站可能有声音）"><time>04:30</time></a></span></div></header>
<div>
<h4 id="p05-title">同一问题的两个问法</h4>
<p>要把误差降到某个水平，得收集多少样本？反过来，收集到这些样本，误差大概有多大？看曲线时可以沿两个方向读。</p>
</div>
</div>
</div>
</section>

我还是忍不住往幻灯片里放了点数学。给定一个模型类，我练出来的模型到底能有多好？理论工作者会给你一个泛化界。例如只有有限多个候选时，可以限制在训练集上选完模型后，放到新数据上误差会差到什么程度。估计平滑概率密度这类更复杂的任务，也能写出相应的界。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 根号里的样本数在变，左边未必贴着它走"><img src="assets/slides/cs336-09-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：上式给出有限假设集的误差界，下式给出平滑密度估计的平方误差界。" /></figure>
<span lang="en">Sample complexity and rates</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）" aria-label="从 05:00 打开原片（新标签页，原站可能有声音）"><time>05:00</time></a></span></div></header>
<div>
<h4 id="p06-title">根号里的样本数在变，左边未必贴着它走</h4>
<p>上式把选出模型的误差与候选中最小的真实误差比较；额外一项随样本数 m 增大而缩小。讲述从训练集表现切入，图里写的比较基准则是类内最优。两式都是不等式。</p>
</div>
</div>
</div>
</section>

注意这里有训练集大小。你得到的是随着样本变多，损失的一个理论上界怎样变。这当然跟“把数据放大后会怎样”很近了。只是我现在要预报的是实验里真正出现的损失，光知道一个上界还不够。

### 05:51–06:56　贝尔实验室早就在用小样本预报大训练

要查最早的数据缩放论文，至少能沿这条线索找到 1993 年贝尔实验室的工作。那些做很严肃的理论研究的人，包括 Vapnik，也遇到了很实际的麻烦：用大数据集训练分类器非常贵。能不能先在小样本上练几次，拟合一条错误率下降的曲线，借它估计最后的成绩？这不就已经是数据缩放了吗？

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 别把训练误差和测试误差的方向弄反"><img src="assets/slides/cs336-09-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：左侧为论文题名与作者，右侧圆点的测试误差下降，三角形的训练误差上升，两条预测曲线逐渐靠近。" /></figure>
<span lang="en">Learning curves · Bell Labs, 1993</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=350" title="从 05:50 打开原片（新标签页，原站可能有声音）" aria-label="从 05:50 打开原片（新标签页，原站可能有声音）"><time>05:50</time></a></span></div></header>
<div>
<h4 id="p07-title">别把训练误差和测试误差的方向弄反</h4>
<p>横轴是训练集大小。拿少量点拟合，再向大样本处延伸，关心的是两条线最后靠近什么水平、靠近得有多快。图中的实测点与预测线不是一回事。</p>
</div>
</div>
</div>
</section>

> **姓名辨析 · 05:58–06:10**　字幕作 “Corina Cortez”；第 7 页论文署名可读为 Corinna Cortes。这里按图辨认作者，不据此判断现场发音。

我提它，就是不想让大家觉得这是神经网络诞生以后才有的事。经验机器学习早在做，理论里也有根。

### 06:56–08:27　钱该用来改算法，还是去多收些文本？

以前就有人问，与其再花钱开发算法，何不去收更多数据？你把几个系统的表现对着训练数据量画出来，会发现大家都在相当可预测地改善。在自然语言处理里，Banko 和 Brill 的工作就是从数据量来考虑如何改进系统的经典例子。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 看的是准确率，所以好成绩在上面"><img src="assets/slides/cs336-09-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：左图比较四种混淆词消歧系统，横轴为百万词数的对数刻度；右边讨论算法和语料开发的取舍。" /></figure>
<span lang="en">Data scaling · Banko and Brill, 2001</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）" aria-label="从 07:00 打开原片（新标签页，原站可能有声音）"><time>07:00</time></a></span></div></header>
<div>
<h4 id="p08-title">看的是准确率，所以好成绩在上面</h4>
<p>沿一条线向右看，训练文本增加时准确率还在涨。再竖着比较同一语料量下的几条线。多收文本的收益完全可能值得和换算法一起比较。</p>
</div>
</div>
</div>
</section>

Kolachina 等人在 2012 年还专门比较过曲线该写成什么样。这里拿机器翻译做例子，增加训练样本后，BLEU 分数怎么变？试过不同函数，最后发现表现不错的还是今天熟悉的幂函数那一族。接下来你们会一遍遍见到图里 Pow3、Pow4 这样的写法。早在 2010 年代，人们就知道用它来预测放大以后的表现相当有效。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 小样本段挤在一起，右端已经分家"><img src="assets/slides/cs336-09-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：左图是 BLEU 随样本量变化的几种拟合，右表列出指数、幂函数和对数等候选族。" /></figure>
<span lang="en">Which curve fits translation quality?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=490" title="从 08:10 打开原片（新标签页，原站可能有声音）" aria-label="从 08:10 打开原片（新标签页，原站可能有声音）"><time>08:10</time></a></span></div></header>
<div>
<h4 id="p09-title">小样本段挤在一起，右端已经分家</h4>
<p>不同线在已有点附近很像，伸到右边却停在不同高度。Pow3 和 Pow4 是表中的函数族标签，不是说分数与样本量的三次方或四次方成正比。</p>
</div>
</div>
</div>
</section>

### 08:27–10:17　2017 年，为什么有人已经把系统速度和准确率连在一起？

我很喜欢提 Hestness 等人的这篇文章，觉得大家引用它还不够。要追神经网络缩放的源头，我会带你们回到 2017 年。语音识别、机器翻译、语言模型，这么多类不同的系统，他们都按训练数据量做曲线，见到相当规整的幂律趋势。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 从一条模型曲线，换到各规模的最好结果"><img src="assets/slides/cs336-09-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：左图给出不同隐层大小的翻译系统，中图组合各数据量下的较好表现，右图示意小数据、幂律和不可约误差三个区域。" /></figure>
<span lang="en">Hestness et al., 2017</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=520" title="从 08:40 打开原片（新标签页，原站可能有声音）" aria-label="从 08:40 打开原片（新标签页，原站可能有声音）"><time>08:40</time></a></span></div></header>
<div>
<h4 id="p10-title">从一条模型曲线，换到各规模的最好结果</h4>
<p>别把中间的斜直段延长到两头。数据少到近乎猜测时是一种限制，右端接近误差下限时是另一种限制。拼出中间曲线的模型也可以随数据量改变。</p>
</div>
</div>
</div>
</section>

这比 2020 年代 OpenAI 那几篇工作早得多。当时就在谈今天所谓的“涌现”：损失可以一点点地变，准确率这种指标却不那么连续，于是某一项能力看上去像突然冒了出来。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 加速怎样间接变成准确率？"><img src="assets/slides/cs336-09-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：三段节选分别对应准确率陡变、计算限制，以及性能与准确率的取舍。" /></figure>
<span lang="en">Hestness II</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=560" title="从 09:20 打开原片（新标签页，原站可能有声音）" aria-label="从 09:20 打开原片（新标签页，原站可能有声音）"><time>09:20</time></a></span></div></header>
<div>
<h4 id="p11-title">加速怎样间接变成准确率？</h4>
<p>先有数据变多能改善结果的规律，才有把同样时间省出的算力再投入训练的理由。它不是说把同一个已训练模型运行得更快，答案就会变准。</p>
</div>
</div>
</div>
</section>

如果系统真能靠更多训练数据持续进步，接下来卡你的会是计算。既然受计算限制，速度和系统优化就有可能换成准确率。我经常想，要是自己 2017 年把这些论文读得更认真一些，说不定那时候就会意识到现在会发生什么。所以每次讲缩放我都想提它。还没见到今天这些大语言模型，已经能推想到它们会处在怎样的区间，这件事很有意思。

<section id="curve-qa" tabindex="-1">

### 10:17–11:22　问答：曲线的形状是推出来的，还是试出来的？

**问**　〔10:21.260 处开头有缺词〕这些只是经验上归纳出来的，还是有办法论证？

**答**　你是问这些缩放规律从哪儿来？刚才那些就是拟合曲线。我马上会解释为什么多项式速率是很自然的猜法，可没有哪条金科玉律说只能是它。理论常研究误差随各种量怎样衰减，能给我们不少备选形式。物理学家也很擅长想这个问题：把一个量推到极限，另一个量应该怎样？不同极限条件能帮你写出不同的候选式。还有问题吗？

> **两条时间线**　10:10 的抽样已显示下一页提纲，课堂仍在收束历史部分。11:13.480–11:18.640 没有字幕，不能据此判作静音。

</section>

## 数据多四倍，什么东西会少一半？

### 11:22–12:00　先从数据入手，再谈架构和训练选择

现在来看现代神经语言模型。最自然、也最容易一步步猜出函数形式的，是数据量和表现的关系。超参数、架构，还有些更特别的对象，很难用同一套直觉推出来，但实际画出的线也相当规整。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 读图前先选一个要改变的量"><img src="assets/slides/cs336-09-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：提纲依次列出数据与表现、数据与模型大小、超参数与表现三个问题。" /></figure>
<span lang="en">Part 2 · Neural scaling behaviors</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=610" title="从 10:10 打开原片（新标签页，原站可能有声音）" aria-label="从 10:10 打开原片（新标签页，原站可能有声音）"><time>10:10</time></a></span></div></header>
<div>
<h4 id="p12-title">读图前先选一个要改变的量</h4>
<p>单独增加数据、在模型和数据间分配预算、给大模型选设置，是三个实验设计。讲述先从第一项出发，随后先看工程选项，再回到联合分配。</p>
</div>
</div>
</div>
</section>

### 12:00–13:33　横轴换三次，纵轴都能排成直线吗？

很出人意料的一点是，这种幂律关系好像到处都有。今天主要关心预训练。先看上面这排，把计算量放在横轴，准确地说，是计算量的对数；纵轴是测试损失的对数。再把横轴换成数据集大小的对数，或者参数量的对数。横轴都是一种资源，换了三种，上面这些图里的测试损失都能大致排成直线。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 换了任务，连弯曲方向都可能变"><img src="assets/slides/cs336-09-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：上排三图横轴为计算量、数据量、非嵌入参数量；下排是两种任务得分和按日期排列的能力记录。" /></figure>
<span lang="en">Power laws for many factors</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=740" title="从 12:20 打开原片（新标签页，原站可能有声音）" aria-label="从 12:20 打开原片（新标签页，原站可能有声音）"><time>12:20</time></a></span></div></header>
<div>
<h4 id="p13-title">换了任务，连弯曲方向都可能变</h4>
<p>先认纵轴。上排看损失，低才好；下排两张小图看得分，可能由慢到快再趋于饱和。最右图按日历时间找当时的最好表现，横轴已经不是一次训练花的算力。</p>
</div>
</div>
</div>
</section>

下游基准上也有人做相似的事，不过对计算量或类似指标画出来，常会预期是 S 形。做预测的人甚至把日期当横轴。奇怪的是，至少这些图里，沿着最上面那批能力成绩找，前沿经常也近似直线。没什么道理保证下面这些不寻常的关系一定成立。语言模型的表现随资源变化，似乎比第一眼想的规整得多。

### 13:33–14:31　误差先下不去，后来又下不去，原因相同吗？

先只动一个量。训练流程固定下来，除非特别说明，模型相对数据要足够大。我们有规律地增加数据集大小，看误差怎么降。超参数调得好，整体上应当大致单调：有了更多数据，做这件事理应能好一些。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 先离开猜测，再接近噪声下限"><img src="assets/slides/cs336-09-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：左上虚线标出靠猜能达到的误差，右下虚线标出不可约误差，中间是倾斜的一段。" /></figure>
<span lang="en">Data vs performance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=860" title="从 14:20 打开原片（新标签页，原站可能有声音）" aria-label="从 14:20 打开原片（新标签页，原站可能有声音）"><time>14:20</time></a></span></div></header>
<div>
<h4 id="p14-title">先离开猜测，再接近噪声下限</h4>
<p>左端还没学到多少，右端则是继续增加同类样本也很难改善。曲线中段才是接下来要拿直线近似的地方。形状是示意，并非要求用某条固定的 logistic 函数。</p>
</div>
</div>
</div>
</section>

无论是分类还是猜下一个词，想象从近乎乱猜开始，最后逼近某种跟熵有关的水平。到那里，任务本身就有没办法消掉的误差，这就是噪声地板。整个过程大概像一条向下的 S 形曲线。

### 14:31–15:45　双对数图上的直线，说了什么，又没说什么？

这是一个值得亲手画的现象，第三次作业有些部分会画出相似的图。拿大到暂时不受容量限制的模型，逐步增加数据量，把数据量和测试损失都放在对数坐标上，点很清楚地往一条线上靠。这张图来自 Kaplan 等人 2020 年的 OpenAI 工作，里面有很多很好的对照实验和数据，今天会反复用到。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 等距离往右走，是把 token 数乘上同一个倍数"><img src="assets/slides/cs336-09-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：图中数据量从数千万延伸到十亿以上，蓝点紧贴向右下方的拟合线，标出的指数约为负 0.095。" /></figure>
<span lang="en">Data scaling for language models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=880" title="从 14:40 打开原片（新标签页，原站可能有声音）" aria-label="从 14:40 打开原片（新标签页，原站可能有声音）"><time>14:40</time></a></span></div></header>
<div>
<h4 id="p15-title">等距离往右走，是把 token 数乘上同一个倍数</h4>
<p>斜率说的是相对变化。把两轴都取对数后，一条下降的直线对应原坐标上的负幂，而不是每加同样多文本就少掉同样多损失。</p>
</div>
</div>
</div>
</section>

这种关系常叫幂律，也叫没有特征尺度的关系。双对数图上是一条直线，翻回去就是说误差按某个幂次在下降。通常还透露了另一件事：如果有个正的渐近下限，现在离那个下限还远。快碰到底，线就该转平了。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 从“会变好”到“会按什么速度变好”"><img src="assets/slides/cs336-09-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：上面的箭头从单调性指向三段曲线，下方把估计误差的多项式衰减写成带问号的解释。" /></figure>
<span lang="en">Why a power law?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=930" title="从 15:30 打开原片（新标签页，原站可能有声音）" aria-label="从 15:30 打开原片（新标签页，原站可能有声音）"><time>15:30</time></a></span></div></header>
<div>
<h4 id="p16-title">从“会变好”到“会按什么速度变好”</h4>
<p>单调只给出变化的方向。要解释为什么在对数纸上是直线，需要一个能算出误差速度的例子。这里选的是估计一个平均数。</p>
</div>
</div>
</div>
</section>

### 15:45–16:59　暂停语言建模，上一两页统计课

暂时忘掉语言模型。这节课接下来一页是统计课，嗯，两页，也许三页。我们要从一堆数据估一个均值。输入是从高斯分布抽来的，取样本平均就行。这个估计的期望误差是多少？

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 把误差写清楚，斜率就出来了"><img src="assets/slides/cs336-09-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：蓝框写出正态样本和样本均值，下面把均方误差写成方差除以样本数，再取对数。" /></figure>
<span lang="en">Toy example · Mean estimation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）" aria-label="从 17:00 打开原片（新标签页，原站可能有声音）"><time>17:00</time></a></span></div></header>
<div>
<h4 id="p17-title">把误差写清楚，斜率就出来了</h4>
<p>先算估计值和真实均值的差，平方后再取期望。样本方差尺度固定时，横轴 log n 每增加一个单位，纵轴 log MSE 就下降一个单位。</p>
</div>
</div>
</div>
</section>

单个样本是高斯的，平均值也是高斯的。这里用的是**均方误差**，结果是 $\sigma^2/n$。取对数，横轴是 $\log n$，纵轴就是 $-\log n+2\log\sigma$。我们已经写出一条缩放规律了。

再一般一点，误差要是一个常数加上按 $1/n^\alpha$ 衰减的项，先减掉常数再取对数，也会得到这种线。所以只要误差按幂次消退，这类图就会自然出现。

### 16:59–18:15　为什么神经网络的线这么浅？

估计均值、做回归这些参数化问题里，出现幂次速率不稀奇。统计课里许多经典问题会给出 $1/n$ 这一类结果，回归里可能是维数除以 $n$。如果这已经解释了缩放规律，那直线斜率应该差不多就是负一，写成 $y=-x+C$。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 翻译、语音、语言建模，三条线都比负一缓"><img src="assets/slides/cs336-09-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：左、中图为 Hestness 等人的翻译和语音实验，右图来自 Kaplan 等人的语言模型实验。" /></figure>
<span lang="en">Scaling law exponents</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a></span></div></header>
<div>
<h4 id="p18-title">翻译、语音、语言建模，三条线都比负一缓</h4>
<p>读指数而不是拿尺量纸上的角度，各图的坐标跨度不同。右图指数接近负 0.1；按同样倍数增加数据，误差改善远小于均值估计里的那一档。</p>
</div>
</div>
</div>
</section>

可神经网络画出来完全不是这么回事。左边两幅取自 Hestness 等人的工作，右边是 Kaplan。粗略说是负 0.1、负 0.3、负 0.1 这样的量级。还是按幂次收敛，但比估均值或者做线性回归慢得多。我们得找个也能这么慢的估计问题。

> **读数**　17:43 附近字幕人名作 “Hestenes”，按第 10 页识别为 Hestness。这里是讲者口头给的量级，不把三幅图当成同一误差定义下的精确回归结果。

### 18:15–19:46　不是估一个数，而是估一整片起伏的面

换成非参数的情形。保证这是这讲最后一页统计了。现在要估的是一个任意的平滑函数。输入点放在单位正方形里，观察到的是未知函数在那些点的值，外加一点高斯噪声。一个很笨但能用的做法，是把平面切成很多小方格，每条边长 $n^{-1/4}$。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 每个小格分到的是根号 n 个样本"><img src="assets/slides/cs336-09-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：蓝框为二维均匀输入和加性标准正态噪声，框下给出格数、每格样本量、误差与平滑项。" /></figure>
<span lang="en">Nonparametric learning · A detour</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a></span></div></header>
<div>
<h4 id="p19-title">每个小格分到的是根号 n 个样本</h4>
<p>每边分成 n 的四次方根那么多段，平方后才是总格数。约有 √n 格，每格平均约 √n 个点。图上的误差还另加平滑性相关项，不能把根号漏掉，也不能把那一项当成零。</p>
</div>
</div>
</div>
</section>

这样有 $\sqrt n$ 个格子，每格大致分到 $\sqrt n$ 个样本。在每个格子里单独估，误差就有个 $1/\sqrt n$ 量级的部分。推广到 $d$ 维，课上用 $n^{-1/d}$ 来想象这一类很灵活的估计器：对数图斜率就像是负的 $1/d$，不再总是负一。

按这个直觉，刚才大约负 0.1 的曲线，让人想到十维上做最近邻一类的回归。看一眼缩放曲线，就能打个比方说它从数据里学得有多快，这很有意思。

<details>
<summary>编者辨析：十维只是比喻，为什么二维算对了也不能照搬？</summary>

设有 256 个点，每边切 4 段就是 16 格，平均每格 16 点。单位噪声方差下，给定某格确有 16 个点，该格噪声均值的方差是 $1/16$；这并未计算用整格均值代替格内每个位置的偏差。换维数后，切多细、函数多光滑、用什么误差，都会改变平衡。见[笔记的分箱反例](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=local-bins)。

</details>

### 19:46–20:24　从斜率能读出数据的维数吗？

有些理论工作走得更远，认为指数确实在告诉我们，神经网络的行为很像一个非参数平滑器。你可以觉得这个解释很有启发。我自己还不确定该相信到什么程度：有的证据要靠估算数据的内在维数，那些估计不一定牢靠。不过，从指数去问神经网络究竟学得有多快，仍是值得想的方向。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 把可测的速率和对速率的解释分开"><img src="assets/slides/cs336-09-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：散点用不同颜色区分数据集，把维数与缩放指数的函数放在两轴上，图中有两条不同的理论趋势线。" /></figure>
<span lang="en">Intrinsic dimensionality and scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1190" title="从 19:50 打开原片（新标签页，原站可能有声音）" aria-label="从 19:50 打开原片（新标签页，原站可能有声音）"><time>19:50</time></a></span></div></header>
<div>
<h4 id="p20-title">把可测的速率和对速率的解释分开</h4>
<p>“出现了幂律”和“这个指数直接对应内在维数”是两层论断。横轴的维数本身往往也得估，靠近一条趋势线不是严格等式的证明。</p>
</div>
</div>
</div>
</section>

> **疑词 · 19:49–20:10**　字幕的 “Bari” 与后面的 “by that intuition” 都不够清楚。讲义写 Bahri 2021；保留对证据强度的保留意见，不据这两个词补写引文。

<section id="capacity-qa" tabindex="-1">

### 20:24–21:35　问答：“模型比数据大”是在比两个整数吗？

先停一下。从同一个分布里抽样，再拿样本学习，这个最基本的例子就到这里。有问题吗？

**问**　说模型总比数据集大，是把参数数目和 token 数一对一地比吗？〔20:45.510 起的字幕末尾有缺词〕

**答**　好问题。想象相反的情况：模型相对很小，数据却多得很。这个模型类能做到的，你大概已经做到了。继续给数据也很难更好，于是碰到了对这个模型而言消不掉的那一段误差。

讨论缩放时，我们常希望留在比较简单的幂律段；否则就要明确把渐近项拟合出来，再做修正。我说模型够大，意思是大到还在那一段。口头上可以举个大十倍之类的例子，判断依据还是你处在哪段曲线上。

> **画面**　20:40 的预览已出现下面的提纲，随后的提问仍针对前面的容量条件。“十倍”不是参数与 token 之间的统一换算。

</section>

## 同样多的 token，读哪一批？

### 21:35–22:28　高质量的再读一遍，还是把算力省下来？

知道学习速度，做预测当然有帮助。可是你要真去做工程，更想知道的是怎么选预训练数据。不同来源怎么配？已经见过的还要再读，还是算了，把计算省去做别的？也可以只重复优质的，不重复质量差的。怎样让缩放实验帮我们做这些决定？

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 数量之外，还能动哪几个开关？"><img src="assets/slides/cs336-09-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：三行分别列出小模型选混合比例、是否重复、同时权衡质量和重复次数。" /></figure>
<span lang="en">Other data scaling laws</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1240" title="从 20:40 打开原片（新标签页，原站可能有声音）" aria-label="从 20:40 打开原片（新标签页，原站可能有声音）"><time>20:40</time></a></span></div></header>
<div>
<h4 id="p21-title">数量之外，还能动哪几个开关？</h4>
<p>先把每次实际读到的 token 总数想成固定的。配比决定从哪些来源取，重复决定同一份占多少次，收紧筛选又会改变剩下的独特文本有多少。</p>
</div>
</div>
</div>
</section>

### 22:28–23:22　两个来源都需要时，谁都不该占满

想想经典模型。要是把数据缩放看成经验版的泛化界，就有一个猜想：在许多这样的模型里，斜率主要由模型类决定，换数据分布可能主要是上下移动这条线。这个移动量本身就很有研究价值。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 左图看斜率，右图专看整条线移了多少"><img src="assets/slides/cs336-09-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：左图叠放三种配比下的超额误差曲线，右图横轴从零到一，预期误差的截距呈两边高、中间低的形状。" /></figure>
<span lang="en">Distribution shift · Hashimoto, 2021</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1400" title="从 23:20 打开原片（新标签页，原站可能有声音）" aria-label="从 23:20 打开原片（新标签页，原站可能有声音）"><time>23:20</time></a></span></div></header>
<div>
<h4 id="p22-title">左图看斜率，右图专看整条线移了多少</h4>
<p>在这个线性回归示例里，训练样本越来越多时，几条线大致平行。把它们的高度单独画成配比的函数，两端只采一种数据，反而都高于中间的混合方案。</p>
</div>
</div>
</div>
</section>

这里是个玩具线性回归，有两种数据可以抽。光拿其中一种，哪一种都不太好；两边混着抽才合算。所以把截距写成混合比例的函数，就能看到数据多样性可能有什么用。

### 23:22–25:20　新闻和百科要各占几成？

设想数据只有新闻和维基百科。先用很少的数据、很小的模型，换几个配比训练。拟合一个函数，看配比怎样影响表现。然后逐步放大模型，再看趋势如何变。像刚才外推数据量一样，把这组关系往外推，就可以问：等到正式大训练，最低点会落在哪个配比？

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 复杂拟合要赢过哪条简单规则？"><img src="assets/slides/cs336-09-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：左侧 Data Mixing Laws 示意从小步数、小模型、已见配比逐步预测；右侧 DataDecide 比较小实验对大实验的判断。" /></figure>
<span lang="en">Data mixture selection</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1470" title="从 24:30 打开原片（新标签页，原站可能有声音）" aria-label="从 24:30 打开原片（新标签页，原站可能有声音）"><time>24:30</time></a></span></div></header>
<div>
<h4 id="p23-title">复杂拟合要赢过哪条简单规则？</h4>
<p>左边要估的是一整片表现，再从中找最低点。右边可以先问更弱的问题：拿小实验排第一的配方直接放大，选出来的结果差多少？这不要求每一格的损失都预测得准。</p>
</div>
</div>
</div>
</section>

理想世界里，小规模算一点、找个最小值、往外推，事情就办完了。可你问做了很多数据混合的人，他们多半会说现实吵闹得多。很多时候真正奏效的是跑一批小模型，拿里面表现最好的配比直接放大，根本不用再拟合缩放规律。

感兴趣的话，可以看右边那项规模很大的实证比较。他们发现，小规模直接选最好的就相当管用。想想刚才的猜想：要是只是截距不同，斜率不变，原来排在前面的，换到大规模仍然应该排在前面。

> **题名辨析 · 24:51–24:59**　字幕连写 “data decide”，第 23 页右侧题名为 DataDecide。这里转述的是课堂对该研究的解读。

### 25:20–26:14　新文本用完了，再读一次值多少？

计算越来越多，手上的文本却不见得跟着长。重复的轮数越来越多，会怎么样？前些年的 *Scaling Data-Constrained Language Models* 有个很有意思的结果：按他们试的常规配方，大约到四遍为止，几乎没吃什么亏。再往后，实际那条深色曲线就明显不如假设每次都有新数据时推出来的虚线了。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 横轴继续向右，新增信息却慢下来了"><img src="assets/slides/cs336-09-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：左图将重复训练的损失与全是新数据的预测比较，右图在等计算线上标出两种分配点，底部给出有效数据量的饱和式。" /></figure>
<span lang="en">Scaling laws under data repetition</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a></span></div></header>
<div>
<h4 id="p24-title">横轴继续向右，新增信息却慢下来了</h4>
<p>先看左图约四轮处，实线和理想趋势开始分开。下式把独特 token 数记作 U，额外重复贡献越来越少；右图的两颗星说明改了数据价值，原来的参数和数据搭配也要重算。</p>
</div>
</div>
</div>
</section>

把函数改一改，让额外轮数的贡献逐渐饱和，又能相当好地预测重复条件下的表现。注意这个结论的参照物是同样多的新数据，不是说第四轮以后每多练一步就一定变坏。

### 26:14–27:19　假如算力无限，原来的线还能一直延下去吗？

再把问题推到极端。我和 Percy 以及一位共同指导的学生最近就问：算力不设上限，你爱把这份数据读多少遍就读多少遍，最好的成绩究竟是多少？

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 轮数、模型大小和新文本量是三个不同实验"><img src="assets/slides/cs336-09-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：左图把轮数从 1 扫到 128，中图增大参数量，右图对照原始、正则化和集成三条趋势。" /></figure>
<span lang="en">Scaling laws in compute-unbounded settings</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1580" title="从 26:20 打开原片（新标签页，原站可能有声音）" aria-label="从 26:20 打开原片（新标签页，原站可能有声音）"><time>26:20</time></a> · 教室投影</span></div></header>
<div>
<h4 id="p25-title">轮数、模型大小和新文本量是三个不同实验</h4>
<p>左图先降，约八轮以后又上升；中图很快变平。右图另换横轴，看独特起始文本量从约 209M 逐次翻倍到 1.67B。换配方能把线压低，几条线的倾斜程度却很接近。</p>
</div>
</div>
</div>
</section>

你不能只靠没完没了地多读几遍，也不能只靠把模型越做越大，这两件事都有收益递减。于是还得想别的办法，比如把几个模型的预测合起来，尽量从有限数据里再挤出一点收益。

看最右边。红线是按通常方式增加数据，结果很有规律地改善；加正则化，再做模型集成，表现还能改善，可斜率像得出奇。等你们自己拟合时，经常会看到这样的事：很多改动只是改变了截距。

> **编者辨析**　页上提醒旧规律可能失准，又用了 “lower bounds” 来说还有改进空间。若纵轴是越低越好的损失，一个已经做到的值给理想最小损失的是可行上界，外推值甚至未必可达。不要把那句口语理解成损失的数学下界。26:20 的抽样中可从教室投影辨认三幅图。

### 27:19–28:28　过滤器为什么要随算力变松？

我很喜欢接下来这个例子。很多数据决策其实非常依赖规模。明天让你我去做数据过滤，多半会筛得很狠，只要最好的。反正你我都没那么多算力把整个互联网练一遍，为什么不把额度花在质量最高的那部分？

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 同一桶优质数据，到第三遍还值多少？"><img src="assets/slides/cs336-09-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：左图由深到浅排出数据池，并把重复轮次的收益画淡；右图按总样本数比较不同筛选强度的错误率。" /></figure>
<span lang="en">Data selection and finiteness</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1650" title="从 27:30 打开原片（新标签页，原站可能有声音）" aria-label="从 27:30 打开原片（新标签页，原站可能有声音）"><time>27:30</time></a></span></div></header>
<div>
<h4 id="p26-title">同一桶优质数据，到第三遍还值多少？</h4>
<p>小预算下只取最好的 E 桶；预算增加，图中改用 E 加 D，再加 C。右边的例子看的是 ImageNet-X 估计错误率，不是给语言模型规定固定筛选阈值。</p>
</div>
</div>
</div>
</section>

换成很大一笔计算，就得设法找更多文本，免得总在那点最好的数据上反复打转。这时筛子可能越放越松，把质量稍差的也加进来。过去觉得只要定一次的“什么算好数据”，现在要跟着规模再问一遍：剩下的份额去哪里找？最佳筛选标准不会总停在一个位置。

### 28:28–30:16　问答：图上看起来是等差，为什么还说是幂律？

数据缩放是我觉得最顺的一部分。从统计或机器学习的角度看，增加数据，表现按相当可预测的方式变好，不算离奇。模型这么大，还能有这么规整的幂次变化，倒仍然很有意思。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 数据曲线有两种用途"><img src="assets/slides/cs336-09-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：框内依次列出对数关系、跨领域观察、均值估计的直觉和数据收集与整理。" /></figure>
<span lang="en">Recap · Data scaling laws</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）" aria-label="从 29:00 打开原片（新标签页，原站可能有声音）"><time>29:00</time></a></span></div></header>
<div>
<h4 id="p27-title">数据曲线有两种用途</h4>
<p>纵轴相对下降的速度可以用来预报；不同配方的曲线比较，则能帮你决定收什么、筛掉什么。第二种用法还需要知道预算和重复情况。</p>
</div>
</div>
</div>
</section>

**问**　前面说是双对数图。可算力无限那页最右边的图，损失和数据集大小看着都是线性的，怎么回事？

**答**　这个轴画得不好，我刚跟 Herman 讨论过这样的轴。仔细看，横坐标每一步在翻倍。看上去是线性的，其实是对数刻度。

〔29:32.390–29:32.890 字幕标笑声。接着有人说已经改了，讲者又接了一句“已经改了啊”。〕

纵轴的确不像取了对数，可它覆盖的范围这么窄，线性和对数在这里看上去差不多。看拟合式，仍是刚才那类幂函数，图上画的就是那些拟合。

这也引出一个很重要的提醒。要是手里只有算力范围里的一小截，想分辨幂次变化和指数变化非常难。想想泰勒近似，局部放得够大，什么光滑曲线看起来都像直线。到底是幂律还是别的形式，要留点怀疑。

> **回看第 25 页**　约 29:10、29:20、29:50、30:10 的抽样都能辨认出教室投影回到三幅图那页。看右图四个横坐标的比值，不要只看刻度间距。

## 真要在一万张卡上赌一种新架构吗？

### 30:16–31:37　如果你坚信 LSTM 才是未来

数据那部分比较直观。现在换到模型工程，回到一开始许诺的事：设计大语言模型。假设你很激进，偏说未来属于 LSTM，为什么非得用 Transformer？我那批 B200 就想拿来跑 LSTM。或者你从另一个方向挑战惯例，偏想用随机梯度下降，为什么不行？

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 一类问题是选方法，另一类是怎么花钱"><img src="assets/slides/cs336-09-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：上框比较 LSTM 与 Transformer、Adam 与 SGD；下框比较多练与做大、收数据与买 GPU。" /></figure>
<span lang="en">Scaling laws for model engineering</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1860" title="从 31:00 打开原片（新标签页，原站可能有声音）" aria-label="从 31:00 打开原片（新标签页，原站可能有声音）"><time>31:00</time></a></span></div></header>
<div>
<h4 id="p28-title">一类问题是选方法，另一类是怎么花钱</h4>
<p>比较架构时要指定在哪种资源约束下比；比较资源时又要问哪种训练配方能把资源用好。缩放图的用处在于能给这些取舍估个量。</p>
</div>
</div>
</div>
</section>

资源不够把每件事都做了。你可以多练一阵，做更大的模型，或者去多收些数据。我们希望靠这些曲线给取舍添上数字。以前讲架构和超参数时，我给过一种办法：看别人怎么做。今天换个办法，试着从自己的实验找答案。代价是你得在一定程度上相信这些关系可以延伸；好处是你能亲自试。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 给每个候选一整组小实验"><img src="assets/slides/cs336-09-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：蓝框列出架构、优化器、宽度和层数的比例，以及批次大小。" /></figure>
<span lang="en">Hyperparameter questions</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1890" title="从 31:30 打开原片（新标签页，原站可能有声音）" aria-label="从 31:30 打开原片（新标签页，原站可能有声音）"><time>31:30</time></a></span></div></header>
<div>
<h4 id="p29-title">给每个候选一整组小实验</h4>
<p>下面有时比较几条趋势，有时要看同一参数的最佳取值会不会随规模漂移。后者只靠在一个小模型上选优还不够。</p>
</div>
</div>
</div>
</section>

### 31:37–33:08　先比较两条线，别先造一个 GPT-3 大小的循环网络

Transformer 真的比 LSTM 好吗？后者也能拟合分布；Mamba 这样的模型又提醒大家，状态空间模型是可以做得不错的。要硬试，就训练一个 GPT-3 量级、甚至更大的 LSTM。用缩放规律呢？做一批小模型，把 Transformer 放到多档预算里练，不同层数的 LSTM 也这样做。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 越往右，两种模型的损失差在哪儿？"><img src="assets/slides/cs336-09-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：蓝线为 Transformer，红色一组为一、二、四层 LSTM，横轴是非嵌入参数量，纵轴是测试损失。" /></figure>
<span lang="en">Transformers vs LSTMs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1960" title="从 32:40 打开原片（新标签页，原站可能有声音）" aria-label="从 32:40 打开原片（新标签页，原站可能有声音）"><time>32:40</time></a></span></div></header>
<div>
<h4 id="p30-title">越往右，两种模型的损失差在哪儿？</h4>
<p>固定横坐标向上读，蓝线更低，差距在图的右边更显眼。讲者把实验概括为跨计算规模比较，但这张图实际画的是非嵌入参数量，不是实测时间或 FLOPs。</p>
</div>
</div>
</div>
</section>

看出什么了？两边截距肯定不同，斜率也可能不同。按这张图选，我大概不会把机器押给 LSTM，而会放大 Transformer。今天读 Mamba 或 Gated DeltaNet 这类架构论文，还常能看到类似的图：这是普通 Transformer，这是我们很酷的新模型。新线在上还是在下算赢，得看用什么指标。你最不想见到的是斜率朝不利的方向变，模型越做越大，迟早会落后。这就是不练巨型模型也能讨论架构的办法。

### 33:08–34:48　哪些小尺度改动，后来真的留下来了？

近来我觉得特别好的跨架构研究不算多。我很喜欢 Google 以前做的一组 T5 系列实验。同一种改法，做一串越来越大的模型，换许多种架构，都这样试。今天还拿它来讲，是因为那时就能看到不少后来进入前沿模型的选择。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 先看纵轴前面的负号，再看红绿两条线"><img src="assets/slides/cs336-09-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：左图把各种架构放在同一张算力图上，右边十一张小图分别给出改动和基线，含 GLU、MoS、Performer 与 Switch。" /></figure>
<span lang="en">Cross-architecture scaling · Tay et al.</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=1990" title="从 33:10 打开原片（新标签页，原站可能有声音）" aria-label="从 33:10 打开原片（新标签页，原站可能有声音）"><time>33:10</time></a></span></div></header>
<div>
<h4 id="p31-title">先看纵轴前面的负号，再看红绿两条线</h4>
<p>此处纵轴是负的对数困惑度，位置越高越好。左图挤满了点，可以到右边一次只比一种改动。尤其留意右下方 Performer 和 Switch 两张图在大规模端的走势。</p>
</div>
</div>
</div>
</section>

比如 Performer 是一种高效注意力，可这里放大以后的表现并不好，大家也没普遍采用它。门控线性单元就不同，讲者指着这组图说红线沿着趋势优于绿线。Switch Transformer 最大的那次出了什么情况我不清楚，整体趋势不错。还有一个我差点忘了，混合多个 softmax 的输出。如今不大用它了，可从走势看，这个改动也可能有效。

那些论文花的计算比今天少得多，却能预先看到后来影响前沿模型的方向。这也解释了为什么有人几乎拿它作筛选原则：如果缩放图上看不出好处，就不大相信这是个好改动。

> **姓名与年份**　33:18 左右字幕作 “Ek”；该页署名 Tay 等（2022），稍后第 41 页标 Tay 等（2023）。第 30 页页脚作 Kaplan+ 2021，而第 15 页作 2020。这里分别保留课件标记，不凭相似图形裁定版本。

### 34:48–35:38　把 SGD 换成 Adam，哪儿变了？

架构以外也可以这么问。SGD 比 Adam 好，还是更差？Hestness 的图里趋势很清楚。让我每次看到都觉得奇妙的是，固定数据和模型以后，换优化器，截距变了，斜率又是那么相似。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 实线是训练结果，虚线才是要比的指数"><img src="assets/slides/cs336-09-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：横轴为训练字符数，纵轴为最低验证损失，图例区分十层 RHN 的两种优化器和各自趋势。" /></figure>
<span lang="en">Optimizer choice · Adam vs SGD</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2110" title="从 35:10 打开原片（新标签页，原站可能有声音）" aria-label="从 35:10 打开原片（新标签页，原站可能有声音）"><time>35:10</time></a></span></div></header>
<div>
<h4 id="p32-title">实线是训练结果，虚线才是要比的指数</h4>
<p>图中两条趋势的幂次约为负 0.094 和负 0.095，位置却不同。橙色实线没有画到蓝色实线的最右端；右下方的延长段不能当成额外的实测点。</p>
</div>
</div>
</div>
</section>

真训练过就知道，从 SGD 换到 Adam，操作上是多大的变化。连这么大的改变，都很少见到明显不同的斜率。这例子是在循环高速网络上做语言建模，别把它看成今天的 Transformer 实测。

## 宽度、深度、参数数目，哪个适合作横轴？

### 35:38–36:21　从一层到两层，和从三层到六层一样吗？

之前谈深宽取舍，我大致建议挑个合理的比例，不一定非得精确到某个数，还随口说过几倍一类的经验值。要是肯做缩放研究，就能看得更细。先把每种层数画一条线。层数少到极端会怎样？只用一层，趋势实在差，靠它走不远。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 先把一层那条线单独拎出来"><img src="assets/slides/cs336-09-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：图中一层到六层以上用不同颜色，横轴为非嵌入参数量，纵轴是测试损失。" /></figure>
<span lang="en">Depth and width · Number of layers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2180" title="从 36:20 打开原片（新标签页，原站可能有声音）" aria-label="从 36:20 打开原片（新标签页，原站可能有声音）"><time>36:20</time></a></span></div></header>
<div>
<h4 id="p33-title">先把一层那条线单独拎出来</h4>
<p>在可比的范围里，一层与两层拉开了距离；进入多层后，几条线挤得更近。页下注明的是一千万参数以下继续加层的收益递减，不是把一千万定为所有架构的分界线。</p>
</div>
</div>
</div>
</section>

超过一层以后，效果好得比你想的多。这组实验中，在所比的各档规模，更深通常仍有好处，只是增益已经没那么醒目。

### 36:21–37:34　应该固定的是层数，还是一层配多少宽度？

再细一点，像 Kaplan 他们做的那样，找找有没有放大时大致不变的量。层数不行。模型变大，我们是想多堆几层的。但最佳宽度与层数之比，有没有可能不怎么变？

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 看谷底在哪里，也看谷底有多宽"><img src="assets/slides/cs336-09-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：三张图分别扫描前馈宽度比、模型宽度除以层数、每头维数；纵轴是损失相对增幅。" /></figure>
<span lang="en">Aspect ratio and other Transformer settings</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2240" title="从 37:20 打开原片（新标签页，原站可能有声音）" aria-label="从 37:20 打开原片（新标签页，原站可能有声音）"><time>37:20</time></a></span></div></header>
<div>
<h4 id="p34-title">看谷底在哪里，也看谷底有多宽</h4>
<p>中图不同大小模型的低谷大幅重叠。比例挪一段，损失有时没升多少。因此即使最低点不是同一格，固定一个落在共同低谷里的比例也可能合算。</p>
</div>
</div>
</div>
</section>

图上的几个最低点都在每层对应约一百个模型宽度单位、或者略小一些的位置。仔细看还是有移动，较深的模型倾向稍小的比值。总体上相近。头的维数也能这么分析，那篇论文把不少选项都做了。

如果我的计划是保持这个比例不变，往上放大模型，就去画这样的图。看一看最优区域在越来越大的模型上漂移得厉不厉害，才知道这个策略靠不靠谱。

> **口语辨析**　37:23 附近字幕一句像是在说“移动太多”。相邻讲述和中图谈的是最低区域大体重合但略有偏移，不把那一句单独当成比例严格不变或必然失效的结论。

### 37:34–39:01　把词表矩阵拿出横轴，图突然顺眼了

接下来这个问题牵连得很广，后面还会回来。**不是每个参数的作用都相同。** 你怎么定义一个参数，可能决定一张缩放图好看还是难看。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 同一批结果，只改变横坐标"><img src="assets/slides/cs336-09-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：左图横轴计入嵌入参数，含一条零层曲线；右图只计非嵌入参数，若干条线向左移动并靠拢。" /></figure>
<span lang="en">Not all parameters are equal</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2330" title="从 38:50 打开原片（新标签页，原站可能有声音）" aria-label="从 38:50 打开原片（新标签页，原站可能有声音）"><time>38:50</time></a></span></div></header>
<div>
<h4 id="p35-title">同一批结果，只改变横坐标</h4>
<p>嵌入占比在各模型上不一样，扣掉它并不是整张图统一平移。零层模型若没有剩余主体参数，就无法作为正数放到右图的对数横轴上。</p>
</div>
</div>
</div>
</section>

Kaplan 那篇工作在画深度相关的缩放图时，把词嵌入也算进去，曲线看起来很古怪。于是决定排除嵌入，只数剩下的参数。你可以给自己一个理由，说这些才是实际在做计算的参数。等会儿会看到，这个选择对一些结论能不能成立有相当大的影响。

Percy 很喜欢强调，可预测性要靠人设计出来。横轴得选对，超参数也得配对，才有可能跨好几个数量级仍然可预测。找出怎样才能得到这样的曲线，本身就是许多缩放研究者在做的事。

### 39:01–41:03　这次没激活的专家，为什么也能帮忙？

还有些很有意思的新工作研究混合专家，也就是 MoE。既然训练大模型时这已是主流选择之一，就得重新问参数的价值。模型里一共有多少参数，和处理一个 token 真正用到多少参数，现在可以分开了。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 同一个最低点，换个横轴就往另一边走"><img src="assets/slides/cs336-09-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：左图按总参数量排，中图按激活参数量排，星号标出不同稀疏度的低谷；右图把激活量、稀疏度和损失合成一个面。" /></figure>
<span lang="en">Value of parameters · MoE sparsity</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2410" title="从 40:10 打开原片（新标签页，原站可能有声音）" aria-label="从 40:10 打开原片（新标签页，原站可能有声音）"><time>40:10</time></a></span></div></header>
<div>
<h4 id="p36-title">同一个最低点，换个横轴就往另一边走</h4>
<p>颜色越深，稀疏度越高。跟着星号看，稀疏度上升时，左图的最优总量往右走，中图的最优激活量却能往左走。右图是固定算力下的切面，不是显存或通信成本图。</p>
</div>
</div>
</div>
</section>

Apple 和 MIT 的这组分析做得很清楚。你想在总量越来越大的区域把损失压低，就会走向更稀疏的模型。看左边，颜色一路变深。可换到中间，以激活量作横轴，稀疏度增加时，合适的激活量反而可以下降。

现在把它们拼成右边的面。每一档计算都能问：想把多少花在激活参数上？稀疏到什么程度？花的运算量没怎么变，也能调稀疏度。固定每次激活的量，再往模型里加些这一次用不上的参数呢？沿着图里从后往前的方向走，损失还会变低。也就是说，一个专家这次不出场，并不妨碍它给整个模型带来好处。这个关系也能写成函数，今天不细讲。重要的是，这些工程选项也显出可预测的规律。

> **字幕辨析**　39:11–39:24 一处把两边都写成“参数数目”。后文和图中两根轴明确区分总数与激活数；不把未激活理解成整个训练中从来不用。

## 批次能开多大，学习率还跟得上吗？

### 41:03–43:00　一步塞进更多数据，什么时候不划算？

真要练个新大模型，刚才许多决定其实已经有惯例了。大家大概没那么激进，不会突然换成 LSTM；可能会找个受 DeepSeek-V4 启发的 MoE 之类的架构，多用经过考验的选择。可是有两个数可能真得再找一遍：批次大小和学习率。训练过网络就知道，动一个，另一个也得跟着看。

上一讲还给批次大小加了一层困难。做数据并行，很希望批次越大越好，才有工作可以分。所以系统一侧真正要问的是：大到什么程度才开始明显吃亏？模型大小变了，这个界限会怎样变？

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 左边看方向的散布，右边看多加一份样本的好处"><img src="assets/slides/cs336-09-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：左图同一个黑点发出红蓝两束方向，背景为目标函数等高线；右图横轴为批次与噪声尺度的比值，速度曲线逐渐转平。" /></figure>
<span lang="en">Critical batch size</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2500" title="从 41:40 打开原片（新标签页，原站可能有声音）" aria-label="从 41:40 打开原片（新标签页，原站可能有声音）"><time>41:40</time></a></span></div></header>
<div>
<h4 id="p37-title">左边看方向的散布，右边看多加一份样本的好处</h4>
<p>小批次估的方向比较散。多取样本后，蓝束收窄，但它仍只是当前位置附近的方向。右图左段接近理想加速，虚线附近开始转弯，右端再加样本也难换来同样的速度收益。</p>
</div>
</div>
</div>
</section>

这就引出了论文里常说的**临界批次**。先想左半段。在噪声限制你的时候，每放进一个样本，都在帮这一步随机梯度下降减少噪声。此时受限的是方差，把它压下去很有用；多处理多少样本，差不多就能收回相应的好处。

<section id="noise-qa" tabindex="-1">

### 43:00–44:11　即使把梯度测得很准，为什么还不能一步走到最低点？

到了梯度噪声对应的尺度附近，限制就变了。课上把接下来这段叫受偏差限制。什么意思？梯度下降只看目标函数的局部结构，不知道全局最低点在哪里。即使没什么噪声，我看到的也只是图上这根浅蓝色方向。局部往哪里下得快，和最终该去哪儿，并不总是同一方向。

所以再减方差，收益会变小。临界批次是个方便的经验折中：从几乎理想的加速，转向继续放大不太有效。要一个尽量大的批次，又不想为此丢掉太多效率，就可以把这里当起点。

> **编者注**　这里的“偏差”描述局部下降方向的局限，并不是断言随机梯度对当前点的真实梯度一定有统计偏差。

</section>

### 44:11–46:56　不用看等高线，怎么用几次训练估出这个数？

背后的推导要对目标函数在局部作二次近似，算起来挺麻烦。我说说实际怎么估。先挑一个目标损失，我就想尽快达到这个数。换一批不同的批次大小去跑，每次只记两件事：得更新多少步？总共要看多少个样本？两者当然相关，用步数乘每步的批量，就是样本数。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 两个最小值，来自曲线的不同端"><img src="assets/slides/cs336-09-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：中央把归一化步数减一写成归一化样本数减一的倒数；下方给出临界批次等于极限样本数除以极限步数。" /></figure>
<span lang="en">Estimating the critical batch</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2670" title="从 44:30 打开原片（新标签页，原站可能有声音）" aria-label="从 44:30 打开原片（新标签页，原站可能有声音）"><time>44:30</time></a></span></div></header>
<div>
<h4 id="p38-title">两个最小值，来自曲线的不同端</h4>
<p>把不同批量达到同一目标的点放在一起，拟合两端的极限。两边多付的相对代价相等时，各自比极限多一份，也就是都用到约两倍。批次单位是样本每步。</p>
</div>
</div>
</div>
</section>

OpenAI 的研究者经由一番计算，提出了这么一个近似关系。先用最少可能的步数和最少可能的样本数分别归一化，超出各自极限的部分，大致互为倒数。你要尽量省样本，通常得多走很多步；想尽量省步数，就要花很多样本。把批次调大调小，你就在这两边移动。

他们说不如取个平衡，让步数这头和样本这头付的代价差不多。解出来，临界批次就是 $E_{\min}/S_{\min}$。这两个量是拿刚才那些观测点拟合出来的。步数比步数的理想值稍多，样本也比样本的理想值多，双方都没被推到另一个极端。

还有件事不展开了，感兴趣可以去看那篇论文。像刚才这样专门估它挺费事，他们还提出能从梯度的噪声和信号的比例来估：看梯度协方差的迹，相对于梯度范数的平方有多大。

> **署名**　45:05–45:19 字幕把一位作者写作 “McCandless”。第 37 页所示 *An Empirical Model of Large-Batch Training* 署名 Sam McCandlish 等。第 38 页小字写的是协方差矩阵的迹，不是直接用整个矩阵去除一个数。[用例子跟着走一遍](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=batch-knee)。

### 46:56–48:25　目标更低时，同一个批次还算大吗？

说了半天临界批次，跟缩放有什么关系？首先这是个有理由选择的批量，能兼顾收敛和批次的大小。假如我打算把批次设在这个点，接下来就会问：我要把目标损失压得更低，这个量会怎样变？这里可以把更低的目标当作投入更多计算的一种表现。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 横轴往右，损失反而更小"><img src="assets/slides/cs336-09-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：横轴 WebText2 训练损失从约 10 降到约 3，纵轴为临界批次的 token 数；蓝橙两线对应 3M 和 85M，绿点为噪声尺度测量。" /></figure>
<span lang="en">Critical batch size vs performance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）" aria-label="从 47:00 打开原片（新标签页，原站可能有声音）"><time>47:00</time></a></span></div></header>
<div>
<h4 id="p39-title">横轴往右，损失反而更小</h4>
<p>图例的虚线拟合把批次写成约 2.1 亿个 token 乘损失的负 4.8 次方。线向右上，不是说损失越大批次越大。下方还用实际批次与临界批次的比值估算额外计算代价。</p>
</div>
</div>
</div>
</section>

结果是目标越低，临界批次越大，而且变化方式又相当规整，大体是一条负幂关系。对要一路练到图右边的大训练，这是好消息，批次可以开得相当大。直觉也讲得通：越接近最低点，要分辨的差别越细，这时候减少方差更值钱，噪声会挡住那些很小的改善。

### 48:25–50:55　学习率：追着最低点走，还是设法让它别动？

还记得要一起调的两个量吗？另一个是学习率。它的故事也不简单，进阶那讲会详细谈。先只想一个普通多层感知机，不加深，只加宽。按常规做法，宽度越大，合适的学习率往往越小。你在同时改更多参数，也许每次应该少动一点。这只是帮助记忆的直觉。常听到的经验办法，是让学习率跟宽度成反比地往下调。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 横轴是学习率，不是模型大小"><img src="assets/slides/cs336-09-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：左图把各宽度的训练损失对学习率作图，最低点散开；中图改参数化后低谷靠拢；右表按参数类别列初始化、步长、输出倍率。" /></figure>
<span lang="en">Learning rates · μP and scale-aware choices</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=2930" title="从 48:50 打开原片（新标签页，原站可能有声音）" aria-label="从 48:50 打开原片（新标签页，原站可能有声音）"><time>48:50</time></a></span></div></header>
<div>
<h4 id="p40-title">横轴是学习率，不是模型大小</h4>
<p>第一种策略量出最低点怎么漂，再向更宽的模型预测。第二种策略改变内部尺度，让同一个外部旋钮在不同宽度上都好用。右表中矩阵类和其他参数并不是一律同调。</p>
</div>
</div>
</div>
</section>

另一派会动网络本身的尺度。调整初始化的大小，不同部分的优化器步长也分别调，让不同规模的模型尽可能在同一个学习率附近取得最低损失。这是 μP 一类方法的想法。有人很成功，也有人效果没那么好。

所以两条路都能走。观察最低点怎样移动，再预报新的最低点，这个移动常常挺可预测。或者重新参数化，让最低点尽量别动，小模型选好就用。两种办法都有人成功用于大训练。凭我听来的经验，直接预测的做法似乎用得多一点，但两种都可行。到进阶缩放那讲我们再细谈。

## 困惑度最好的模型，就交给下游团队吗？

### 50:55–52:36　左图的冠军到了右图就换人了

讲最后一部分的细节之前，先说一件容易忘的事：上游跟下游可能很不一样。看 Yi Tay 那组架构实验。左边基于似然的指标，和参数量关系很紧；参数越多，模型越好，几乎一条很漂亮的直线。那就把最好的 NL12 交出去吧？

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 别沿着右端去找右图最高的点"><img src="assets/slides/cs336-09-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：左图纵轴是负对数困惑度，NL12 在右上附近；右图改为 SuperGLUE 准确率，最高的是 NL32-XL。" /></figure>
<span lang="en">Upstream and downstream performance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）" aria-label="从 51:00 打开原片（新标签页，原站可能有声音）"><time>51:00</time></a></span></div></header>
<div>
<h4 id="p41-title">别沿着右端去找右图最高的点</h4>
<p>在左边找到 NL32-XL，它的预训练指标并不拔尖。转到右边再找同一个标签，就能看见名次翻转。两张图的横轴都是参数量，换的是评估目标。</p>
</div>
</div>
</div>
</section>

结果下游第一是 NL32-XL，明明它的困惑度差了不少。上游跟下游往往有相关性，这个例子大概是我见过相关性最差的之一。用困惑度做缩放，曲线干净、规整、可预测；从它转到下游成绩，可没看上去那么稳。

我以前的学生有些去了不同地方做后训练，常抱怨预训练团队把模型递过来，说困惑度挺好，剩下都是你们的问题了。可很多毛病早在预训练时就埋下了。别这么交差。得把迁移是否有效也想进去，不能只盯困惑度。

### 52:36–53:43　大训练开始前，你应该敢报一个什么数？

我想反复强调，在真正启动大训练前，你该大致知道会看见什么。还不只是能不能训起来。如果缩放做得好，甚至应该能相当具体地报出成绩。比如换掉优化器会多好一点？这也是能预测的量。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 先预测差距，再决定用谁"><img src="assets/slides/cs336-09-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：上框列出优化器、深度和架构三类可预测的影响；下面从小模型实验走到拟合，再到选取设置。" /></figure>
<span lang="en">Design with scaling laws</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3190" title="从 53:10 打开原片（新标签页，原站可能有声音）" aria-label="从 53:10 打开原片（新标签页，原站可能有声音）"><time>53:10</time></a></span></div></header>
<div>
<h4 id="p42-title">先预测差距，再决定用谁</h4>
<p>不只预测某条线的高度，还要看两条线在目标规模会差多少。连方向都没把握的差距，不宜拿来支持一次不可轻易重来的大训练。</p>
</div>
</div>
</div>
</section>

最朴素的办法就是练一组小模型，在双对数图上拟合。如果拟合足够好，使我有信心差距还能维持，再把这个决定用到大训练上。这说得很简化，但跟实践中的想法相当接近。不然呢，总不至于毫无依据就开一趟大训练吧？讲最后一段前先接几个问题。

<section id="variance-qa" tabindex="-1">

### 53:43–54:43　问答：每个点重复几次，取平均还是取极值？

**问**　缩放图上每一点的方差怎么考虑？做几次？一般是求平均，还是根据〔53:51.940 起的这句末尾有缺词〕选择最小值或最大值？

**答**　我见到的大部分，可能几乎所有这样的点，都只跑一次。为什么敢这么做？困惑度相当稳定。重跑一次，波动可能到小数点后第二位才看得出来。训练数据相对同质、数量非常多，评估集也很大，方差被压得很低。

但你要是做学习率、临界批次这类缩放，真会看到乱得惊人的结果。有人会想办法降低方差，只是我觉得做得还没那么普遍，也许应该多做一点。

> **编者注**　“小数点后第二位”是对波动大小的口头印象，不是方差估计值。大评估集可以减少评估噪声，不能替你量出换一次初始化或数据顺序的差异。

</section>

<section id="task-qa" tabindex="-1">

### 54:43–55:50　问答：干脆直接拟合下游分数呢？

**问**　有人不用困惑度，直接在下游指标上做缩放吗？

**答**　有。但一样会遇到刚才的问题。我希望先把至少一件事做得足够可靠。比如看这条 Transformer 的线，我很有信心它还能延续，可能略微弯一点，总归有规律。换成很嘈杂的锯齿线呢？你也许觉得趋势还会延续，可连直还是弯都拿不准。

我的想法是从方差小的测量开始，先把那里的规律建立起来。到下游还有一步，或者你有理由相信能迁移，或者在别的地方拿出证据说明它确实能迁移。

> **回翻**　约 55:00 投影可辨第 39 页；55:30、55:50、56:00、56:30 已回到第 30 页的 Transformer 与 LSTM 对照。这里不另插相同原页。55:44.470–55:48.530 无字幕。

</section>

<section id="split-qa" tabindex="-1">

### 55:50–56:40　问答：这些图究竟用训练损失还是留出损失？

**问**　有些图是〔缺词〕，另一些只是〔缺词〕损失。什么时候用哪种？〔55:50.090–55:54.270 两条字幕各缺一处；具体对比由回答辨认。〕

**答**　按比较讲究的科研做法，会对测试损失拟合，像刚才提到的 Kaplan 那样。但除了一些特例，例如算力不设限、反复读数据的研究，实际很多模型做的是单遍随机梯度下降。这里的泛化差距很小，训练和验证损失往往非常接近。我还见过有的预训练代码库连验证损失都没有。正因为处于单遍训练的条件，这些图才经常换着用那两个量。这个问题问得好。

> **编者注**　回答先说 test，后来比较 train 和 validation。保留这个切换。分布改变、重复训练或者拿评估集反复选方案时，不能据这段话认定三种数据可以互换。

</section>

## 是把模型做大，还是让它多读一些？

### 56:40–59:21　把两个方向分别推到极限

好，接着往下。抱歉，刚才往回翻得太远了。下面是缩放规律最有名的用途之一。即使你没亲自做过这个实验，也多半用过由它来的经验法则。而且它很能说明，实际做缩放研究，到底要把哪些事做好。

有人给你一笔计算，你要设法花掉。还记得 Percy 第一讲的估算吗？训练运算量大致和数据量乘参数量成正比。那就得选，更多数据，还是更大的模型？

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 右上那条紫线，为什么早早就横过来了？"><img src="assets/slides/cs336-09-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：上图把多种模型的损失对数据量作图，右下为 Wiki103 的联合误差面，左边列出 Rosenfeld 和 Kaplan 两个候选式。" /></figure>
<span lang="en">Joint model–data scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3500" title="从 58:20 打开原片（新标签页，原站可能有声音）" aria-label="从 58:20 打开原片（新标签页，原站可能有声音）"><time>58:20</time></a></span></div></header>
<div>
<h4 id="p43-title">右上那条紫线，为什么早早就横过来了？</h4>
<p>紫线对应很小的模型，加很多文本后仍停在较高处；黄色大模型还在下降。下面的曲面把两类横轴放在一起。左式末尾的 C 是加性常数，别和后面代表训练 FLOPs 的 C 混用。</p>
</div>
</div>
</div>
</section>

把海量数据倒进一个小得可怜的模型，看看最上面的深紫线，已经平了好久。这时还花算力沿着它往右走，太可惜了。与其这样，更愿意练下边那条黄色的大模型。哪怕按同样的计算量算，它得更早停，也可能更划算。要是知道模型和数据怎么一起决定成绩，这笔钱就能花得非常精细。

几乎在同一时期，Rosenfeld 和 Kaplan 都给出了描述这种共同变化的形式。前者最简单，两个负幂项相加，再加个常数；后者稍复杂，把两项加起来再取幂。形式不相同，想法很接近。

想想极限就明白了。数据无限多，数据造成的那项消下去，剩下的是受模型大小限制的一条曲线。模型无限大，就只剩数据在限制你。以后谁给你一个缩放公式，不妨把变量挨个推到极限，看看它说的系统行为合不合理。

### 59:21–60:11　只让拟合看见左下角，别的点还能猜准吗？

很有意思的是，Rosenfeld 等人提出的这类联合拟合，甚至外推时也能做得相当好。只用绿色的点来拟合，计算少，数据也少。大模型没见过，大数据那边也没见过，就凭这个小角落里的实验去预报另一边。把预测值和实测值放到一起看，误差居然能猜得相当准。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 判断外推，先问哪些点没有参与拟合"><img src="assets/slides/cs336-09-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：左图绿色区位于小模型、小数据一角，红点位于更大规模；中图和右图分别对照 ImageNet、WikiText-103 的预测与实测。" /></figure>
<span lang="en">Predict the rest from small models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3590" title="从 59:50 打开原片（新标签页，原站可能有声音）" aria-label="从 59:50 打开原片（新标签页，原站可能有声音）"><time>59:50</time></a></span></div></header>
<div>
<h4 id="p44-title">判断外推，先问哪些点没有参与拟合</h4>
<p>在后两图里，横向读实际误差或损失，纵向读估计值。落在对角线上才表示两者相等。绿色点贴线说明拟合，红色点也贴线才提供跨尺度检验。</p>
</div>
</div>
</div>
</section>

现在问题就变了：有一笔固定 FLOPs，把它当约束，求刚才那个式子的最小值。一个简单的非线性优化问题，可以解出该怎么搭配。

### 60:11–62:21　先厘清符号：谁的指数是 0.73？

两边都有类似的方程。解出来会怎么建议？让我看一下，这些符号老换，我也会弄混。数据量是计算量的 0.73 次方，模型大小是 0.27 次方……是不是反了？是的，抱歉，反了。$N$ 应当是参数量，$D$ 才是数据量。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 照更正后的符号读：参数长得更快"><img src="assets/slides/cs336-09-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：上方写出 Kaplan 的两个指数；下方虚线与三条较平缓的预测线逐渐分开，星号标出四个已训练的模型。" /></figure>
<span lang="en">Optimal compute and data trade-offs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）" aria-label="从 61:00 打开原片（新标签页，原站可能有声音）"><time>61:00</time></a></span></div></header>
<div>
<h4 id="p45-title">照更正后的符号读：参数长得更快</h4>
<p>旧预测是参数量随计算的 0.73 次方增长，训练 token 数随 0.27 次方增长。所以计算越多，平均每个参数分到的 token 反而越少。右侧青绿色星号代表较小的 Chinchilla。</p>
</div>
</div>
</div>
</section>

> **当堂改口 · 60:31.570–60:46.010**　先给数据 0.73，给模型 0.27；讲者随即质疑并纠正。按本页 $N_{\mathrm{opt}}\propto C^{0.73}$、$D_{\mathrm{opt}}\propto C^{0.27}$，比值 $D/N$ 的指数是 $0.27-0.73=-0.46$。这是旧处方，下面正要讨论为什么会变。

因此按 Kaplan 的建议，预算越多，就越要把模型做大。经历过 GPT-3 那阵子的同学应该记得，大家有一段时间都在做几千亿参数、甚至往万亿参数去的稠密模型。现在还得提醒自己，有人并没赶上那个时候。看到 GPT-3，再看到这种外推，自然会想把最贵的那趟训练押在很大的模型上。

几年后，到 2022 年，DeepMind 的 Hoffmann 等人却说这些预测差得很远。看那三颗星，花了这么多计算，模型还是选得太大了。应该沿更平缓的那条线走，做出青绿色星号这样小得多、表现反而更好的模型。

大家可能早知道 Chinchilla 的那个数：平均一个参数配约二十个训练 token。我还要细讲，因为这场分歧说明，做缩放研究并不是转动一个把手就能掉出正确答案。这里面有相当敏感的步骤，值得认真对待。

## 同一笔算力，三种办法找到的是同一个点吗？

### 62:21–63:17　为什么费事做三遍？

先走一遍 Chinchilla 的做法，再说它为什么跟 Kaplan 不同，这对你们有什么影响。我很喜欢作者用三种办法来做。估计同一个取舍，换掉一些建模假设，看结论还在不在，这样会更有把握。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 先看每行左右两列是不是接近"><img src="assets/slides/cs336-09-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：表中前三行是训练曲线最低处、等计算剖面和参数化损失，最后一行是 Kaplan；两列为参数和数据相对计算的指数。" /></figure>
<span lang="en">Chinchilla · Three methods</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3750" title="从 62:30 打开原片（新标签页，原站可能有声音）" aria-label="从 62:30 打开原片（新标签页，原站可能有声音）"><time>62:30</time></a></span></div></header>
<div>
<h4 id="p46-title">先看每行左右两列是不是接近</h4>
<p>第一行两边各 0.50，第二行 0.49 和 0.51，第三行 0.46 和 0.54。最后一行的差距最大。指数描述预算放大后的变化速度，不是预算金额的百分比分成。</p>
</div>
</div>
</div>
</section>

先放下有点不同的第三种。前两种都说，数据和模型大小的指数几乎一样，一组是 0.5、0.5，另一组是 0.49、0.51。第三种是 0.46、0.54，等会儿再讲为什么值得在意。Kaplan 那行的两个数差得多，所以大预算才会对应特别大的模型。

### 63:17–64:28　办法一：沿着所有训练曲线的下边缘走

第一种我会叫它下包络法。Kaplan 的研究也部分用过这个办法。把所有训练都拿来，每一条彩线就是一次训练的轨迹。想取的是这些线共同包出来的最下沿。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 在左图竖着切，再把胜者的身份带到右边"><img src="assets/slides/cs336-09-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：左图是不同参数量和训练时域的损失轨迹，中图按计算量标出获胜模型大小，右图标出对应 token 数。" /></figure>
<span lang="en">Method 1 · Minimum over runs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3810" title="从 63:30 打开原片（新标签页，原站可能有声音）" aria-label="从 63:30 打开原片（新标签页，原站可能有声音）"><time>63:30</time></a></span></div></header>
<div>
<h4 id="p47-title">在左图竖着切，再把胜者的身份带到右边</h4>
<p>给定横轴的一个 FLOPs 值，顺着竖线找到最低的交点。记下这条线属于哪个模型、它走到这里读了多少 token。后两图的点来自这些记录，绿色辅助线是往大预算的预测。</p>
</div>
</div>
</div>
</section>

下沿上的一点意味着，花到这一笔计算时，所有试过的训练里，我能拿到的最好损失就是它。到右下方计算量更大的地方，也把这些最低点取出来。每个点都有一条训练轨迹，轨迹又对应一个模型大小。把那一档 FLOPs 和获胜规模画成散点，又能看到很整齐的直线。

于是得到第一个答案。按他们的目标预算，大概该练 670 亿参数的模型。想法很简单，但真要定义到底怎样取下包络，还有不少棘手的地方。[在资料页移动预算线，看最低点怎样换手。](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=trace-min)

### 64:28–65:47　办法二：先锁住预算，再沿谷底找答案

第二种叫 IsoFLOP。如今非常流行，执行简单，也比较稳，大概是我个人最喜欢的。先挑一串计算预算，大致按数量级里一、三、六这样的档位取。每档里，把能自由选择的量扫一遍。这里只有一个自由度，就是参数和数据怎么换。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 一条同色的弯线，不是一次训练的全过程"><img src="assets/slides/cs336-09-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：左边九组同色点各代表一档计算预算下多个模型的终点，中图和右图把各组谷底对应的参数量与 token 数对计算作图。" /></figure>
<span lang="en">Method 2 · IsoFLOPs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3870" title="从 64:30 打开原片（新标签页，原站可能有声音）" aria-label="从 64:30 打开原片（新标签页，原站可能有声音）"><time>64:30</time></a> · 教室投影</span></div></header>
<div>
<h4 id="p48-title">一条同色的弯线，不是一次训练的全过程</h4>
<p>同预算下向右移动，是模型变大、能读的 token 变少。太小和太大都吃亏，中间才可能有低谷。约 64:30 可从教室投影辨认这一页；64:50 讲者指向左图。</p>
</div>
</div>
</div>
</section>

保证 FLOPs 不变，比如数据翻一倍，模型就减半。这样做出一串训练，把**终点**损失画出来，看见的是一条弯曲的线。每组同色点花的钱一样，点与点之间参数在变，背后的数据量当然也在变。

每组可以直接挑最低的，也可以拟合一条二次曲线再取最低点。把那些谷底串起来，或者把每个谷底的参数数目对着 FLOPs 画，就能得到另一个预测。约 630 亿参数，跟刚才相当接近。

> **数值与停顿**　65:40.870–65:44.190 字幕在 63 billion 前多出货币符号。这里是参数量，图中标 63B，并非美元。65:44.190–65:47.503 无字幕。两种找谷底的规则有时会给出不同结果，见[资料页的离散点与插值](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=vertex)。

### 65:47–66:53　办法三：把整张损失面一起拟合

最后一个办法也许最自然。前面 Rosenfeld 和 Kaplan 都先提了一个可能的函数，想描述模型大小、数据量和损失的关系。既然有这种形式，那就把做过的一大批训练拿来，拟合一张损失面，估出里面的系数。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 左边是一张面，右边是从它切下来的曲线"><img src="assets/slides/cs336-09-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：左图黑色等损失线叠在计算量和模型大小的平面上，蓝线为有效前沿；右图按固定计算量画出拟合切片及实验点。" /></figure>
<span lang="en">Method 3 · Joint fits</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a></span></div></header>
<div>
<h4 id="p49-title">左边是一张面，右边是从它切下来的曲线</h4>
<p>沿着同一条等损失线找最靠左的位置，就是达到这种损失最省算力的配置。图注在 Gopher 预算处投影到 40B。右边的虚线来自统一的拟合式，不是各档分别拟合的抛物线。</p>
</div>
</div>
</div>
</section>

说起来最直接：猜一个损失、数据量和模型大小的关系，练一批模型，拟合。可一旦用这种方法，**具体怎么拟合**就非常重要。我们面对的是曲面，有许多变量，和第一种方法一样有不少难点，不像等计算扫描那么直截了当。

> **课件与论文的区别**　第 49 页把拟合简写成最小二乘。Chinchilla v1 §3.3 式 (3) 实际对预测与观测的对数损失之差使用 Huber 目标；大残差的处理不同。[看一处偏得很远的点会怎样影响拟合。](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=huber-turn)

## 两边都做得挺合理，为什么处方差这么多？

### 66:53–67:53　不是一边胡来，另一边突然想到了妙招

听完 Chinchilla，你会发现跟 Kaplan 并没有本质上那么不同。不是说 Kaplan 做了一件很荒唐的事，后来的人突然聪明得多，让大家纳闷当初怎么没想到。两边的方法看着都挺合理。可缩放预测差得非常远。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 小预算处挨得近，远处能差出多大？"><img src="assets/slides/cs336-09-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：上面重列参数和数据的 0.73、0.27，下面把历史模型的星号和四条趋势叠在同一张图里。" /></figure>
<span lang="en">Why such a large difference?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a></span></div></header>
<div>
<h4 id="p50-title">小预算处挨得近，远处能差出多大？</h4>
<p>纵轴是最优参数量，不是损失。小尺度上几条线穿过相近区域，向右延伸时，斜率差会不断积累。问题由“选哪条线”转成“哪些实验决定了斜率”。</p>
</div>
</div>
</div>
</section>

事后看，大家大多认为 Chinchilla 的方向更接近实际。你自己做一套类似分析，很可能也会靠近它。那为什么同是拟合模型和数据的联合关系，会出现这么大的分歧？这就进入缩放研究很不整齐的现实了。实现方式、超参数，甚至只是哪一个量摆在横轴上，都可能改变答案。

### 67:53–70:29　第一种解释：沿着图里的箭头，一次只改一件事

有一篇很好的工作，哎，我把作者名字挡住了。稍后可以把链接放到课堂 Slack。题目讲的是如何解释语言模型计算最优缩放的分歧，末位作者 Yair 以前是这里的学生。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 顶排连续改两次，底排是两条分支"><img src="assets/slides/cs336-09-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：上排先复现旧设置，再计入末层 FLOPs，再调整预热；下排分别比较调优化器而不用衰减、用余弦衰减而不另调参。" /></figure>
<span lang="en">Resolving Discrepancies in Compute-Optimal Scaling of Language Models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4120" title="从 68:40 打开原片（新标签页，原站可能有声音）" aria-label="从 68:40 打开原片（新标签页，原站可能有声音）"><time>68:40</time></a></span></div></header>
<div>
<h4 id="p51-title">顶排连续改两次，底排是两条分支</h4>
<p>沿箭头读，参数指数从约 0.835 变成 0.706、0.602。下面两条路分别得到约 0.497 和 0.571。它们不是同一条线继续连续改两步。右上题名下可读到 Yair Carmon。</p>
</div>
</div>
</div>
</section>

他们先用大致相同的设置复现 Kaplan 的趋势。接着改参数怎么计，线挪了一点。再改学习率预热的方式，又挪了一点。再仔细调优化器，结果就到了讲者所说的和 Chinchilla 一致的地方。一串看起来不大的决定，合起来可以解释很大的差异。我拆开讲，不是要你们背每一步，而是想让你们看到细节的分量。

第一根箭头，从 Kaplan 到蓝线，是计数。还记得带上嵌入时出现的那些古怪曲线吗？不计输入嵌入，一般还能说得过去。可当时一起排出去的还有最后一层，也就是送去做 softmax 前那张输出投影。输入那张是词表大小乘隐藏宽度，输出是隐藏宽度乘词表大小，尺寸相互对应。因为长得像，就都不算了。结果是否计入它们，能实实在在改变拟合出来的形状。

第二个问题更像一个疏漏，而不是什么原则分歧。那些实验里有不少模型非常小，预算也小，预热占掉了太多训练。学习率还没进入合适的工作阶段，剩给模型改善的机会就不够了；这些模型没有得到充分训练。

再有，所有训练定了同一个很大的批次。对小模型，那批量不合适。不同规模用不同批次，把相关设置调好，课堂上说这时就能恢复很接近 Chinchilla 的结果。每个决定看似不起眼，累积起来足以把整条线推走。

<section id="recipe-warning" tabindex="-1">

### 70:29–70:54　外推的是你试过的那套做法

所以我常说，缩放规律某种意义上只是个“下界”。它说的是，沿用这套配方，把它放大，能做到什么。如果你放大的恰好是一套根本不想正式采用的配方，比如预热不对，批次也不对，出来的规律当然不理想。小试验应该尽量贴近真正的大训练。

> **编者注**　“下界”沿用前面对已有能力的说法。它不保证理想最小损失不会更低。第 51 页还特别提示，批次和学习率配好后，衰减本身是否关键要看条件；这不能抹掉另一套固定配方里观察到的[调度终点偏差](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=schedule-cut)。

</section>

### 70:54–72:17　第二种解释：不训练新模型，也能制造这样的差距吗？

Pearce 和 Song 做了另一件很巧的事，根本没训练模型。他们从 Chinchilla 的拟合关系出发，生成它所暗含的一批训练曲线。现在往更小规模推，按 Kaplan 的办法排除嵌入参数，会看到什么？改按总参数数，又是什么样？

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 同一批模拟曲线，分两路记账"><img src="assets/slides/cs336-09-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：左边由拟合式模拟从小到大的训练曲线；上路用总参数与相应计算口径，下路用非嵌入参数；右图比较两段局部趋势。" /></figure>
<span lang="en">Reconciling Kaplan and Chinchilla scaling laws</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4300" title="从 71:40 打开原片（新标签页，原站可能有声音）" aria-label="从 71:40 打开原片（新标签页，原站可能有声音）"><time>71:40</time></a></span></div></header>
<div>
<h4 id="p52-title">同一批模拟曲线，分两路记账</h4>
<p>上路拟合指数约 0.51，下路在小尺度附近约 0.78。右图两条直线是在同一条略弯的关系上取不同区间。这里的模拟起点是这项后续研究自己的设定，不是 Chinchilla v1 附录系数表。</p>
</div>
</div>
</div>
</section>

他们强调两个效应。Kaplan 操作的计算范围低得多，那里对小变化很敏感；同时，用非嵌入参数来记账带来一点非线性。两件事放在一起，偏移就够大了。这和 Yair 他们强调的那一串变化不完全一样。

> **疑词 · 71:38–71:55**　字幕一处作 “ignoring the non-embedding parameter”，与稍早明确的“去掉 embedding”容易读反。按第 52 页分支区分总参数和非嵌入参数，不推作只保留嵌入。

细节已经钻得很深了。希望大家感受到，要让缩放规律跨算力范围站得住，往往很大一部分工作就是找对在哪个区间、用什么口径去测。

### 72:17–74:21　第三种方法那一点偏离，真的微不足道吗？

最后还有件我觉得挺有意思的事。Chinchilla 指出 Kaplan 差得很远，自己却留了个谜：方法三始终没和前两种对齐。数值上只差一点，作者似乎不太担心，我却觉得含义很不一样。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 左边看残差，右边看每个参数配多少 token"><img src="assets/slides/cs336-09-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：左图比较两次拟合的残差分布，右图绿色趋势显著向上，蓝色重拟合趋势带有向外变宽的区间，虚线标出 D/N 约为 20。" /></figure>
<span lang="en">Revisiting Chinchilla method 3</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4350" title="从 72:30 打开原片（新标签页，原站可能有声音）" aria-label="从 72:30 打开原片（新标签页，原站可能有声音）"><time>72:30</time></a></span></div></header>
<div>
<h4 id="p53-title">左边看残差，右边看每个参数配多少 token</h4>
<p>残差更贴近零说的是对已有点的解释。右图黑点是实际的 Chinchilla 模型。蓝线在附近接近二十，不是所有预算上都水平；向图外推，区间也在扩大。页脚署 Besiroglu 等，2024。</p>
</div>
</div>
</div>
</section>

再看前面那张表。前两种差不多说参数和 token 要一起长，因此两边可以近似维持一个比例。大家讲的二十就是这个背景。可方法三的指数不同，预算一直增上去，token 相对参数会多得越来越明显。看着很小的差异，走到远处给的是截然不同的指导。

> **回翻与量纲**　约 73:00 又出现第 46 页，73:20、73:40 再见第 53 页。指数相同只说明比值不随预算改变；具体是二十，还要看系数或已知训练点。第二种方法的两个报告指数也只是接近，并非严格相等。

不止我一个人觉得奇怪。Epoch AI 的一些研究者真去追了。他们拿不到原始数据和代码，便从论文图上把数据点读出来，重新拟合方法三的那张面。讲者的解读是，原拟合没有把这些点拟合好；重做之后，拟合目标能降得更低，给的配比也回到非常接近那条经验规则的地方。

> **原句存疑 · 73:55.650–74:03.840**　字幕连成 “D over 20 is 20”，不能当作可靠等式。图中横虚线另有清楚的 $D/N\simeq20$ 标记。前一句不据此补成已经听清的公式。图上恢复的是近似点，不是作者交出的训练日志；拟合目标下降也不表示重新训练了更好的语言模型。

这个结尾有点好笑，原作者的主张可能比自己知道的还要对。按讲者的看法，原来那次拟合的问题才使方法三偏离前两种，重做后反倒支持了方法的稳健性。这里谈的是后续工作；[原论文的三组数字](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=budget-power)并没有因此变成另一版。

## 要上线的模型，为什么可能值得多练？

### 74:21–76:02　花钱一次，还是以后每次请求都花？

Chinchilla 的故事可以讲到这里。不过你实际要的，可能并不是那个比例。做生产模型，很多时候最重要的不是把那一次训练的计算省到最低。按我看到的外部调查，前沿实验室的大量计算花在研发和提供服务上，并不全在正式训练，甚至大头也不在那里。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 服务次数越多，越要看每次能省多少"><img src="assets/slides/cs336-09-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：页上列出 GPT-3、Chinchilla、LLaMA 65B、Llama 2 70B、Mistral 7B、Llama 3 70B 的训练 token 与参数比。" /></figure>
<span lang="en">Train-optimal may not be what you want</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4480" title="从 74:40 打开原片（新标签页，原站可能有声音）" aria-label="从 74:40 打开原片（新标签页，原站可能有声音）"><time>74:40</time></a></span></div></header>
<div>
<h4 id="p54-title">服务次数越多，越要看每次能省多少</h4>
<p>按课件依次为 2、20、22、29、110、215。它们是讲者用来说明选择变化的例子，不是一组控制架构和数据后测得的最优点。底部强调的是预期使用量与前期投入的关系。</p>
</div>
</div>
</div>
</section>

尤其服务的时候，你想要的是小而能干的模型。一个庞大、每次服务都很贵的模型，哪怕把训练成本压到最低，也未必想要。所以可能想让小模型“过度训练”。我加引号，因为对真正要做的事来说，这可能恰恰是合适的训练量。

早期的 GPT-3，在这个意义上肯定没练够。课上说一个参数约三个 token，到 Chinchilla 就到了二十。后来有一段时间大家还在二十附近，那时候模型很吸引人，可服务还没有上那么大的规模。等到真要大量服务，开始让模型练得更久，又转向 MoE，做种种取舍来优化推理。

> **数字分歧 · 75:16.970–75:25.030**　字幕是 3，第 54 页是 2。两种说法分别保留，不从其中一个反推另一个。此处所谓多练是相对训练预算下的配比，不等于在验证集上已经过拟合。

Chinchilla 很重要，并不是因为二十比一是什么黄金比例。研究时它也许是个有用的起点。更值得学的是，怎样拟合规律、怎样理解规律。

### 76:02–76:47　扩散模型和混合专家也能这样选吗？

还有个长久留下来的研究工具是 IsoFLOP。做法特别好执行：固定一档 FLOPs，扫剩下的自由度，看那张面长什么样。这样通常能比较可靠地看出，你关心的量会怎样随可选的设置变化。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 守住一根预算轴，自由度却可以换"><img src="assets/slides/cs336-09-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：上排是自回归与扩散模型的等计算切片及前沿，下排是 MoE 稀疏度分别与总量、激活量构成的两张面。" /></figure>
<span lang="en">IsoFLOPs everywhere</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4580" title="从 76:20 打开原片（新标签页，原站可能有声音）" aria-label="从 76:20 打开原片（新标签页，原站可能有声音）"><time>76:20</time></a></span></div></header>
<div>
<h4 id="p55-title">守住一根预算轴，自由度却可以换</h4>
<p>上排看同样计算量下哪种模型大小更合适；下排多了稀疏度，可以沿两个方向找低点。图注分别指向 Gulrajani 等（2023）和 Abnar 等（2025）。</p>
</div>
</div>
</div>
</section>

我的一位学生拿它研究过扩散模型。前面讲的 MoE 研究也是这种设计。要是哪天你面对许多取舍，不知道从哪开始，先做等计算量的比较是个不错的默认方案。

### 76:47–77:50　把开场那批卡留给真正要跑的配置

最后收一下。投入多少资源、得到多少表现，在对数坐标里经常有规整的关系。不只数据，参数、计算量、MoE 稀疏程度也能这样研究。刚才有些选择听上去很随意，其实可以先用证据把范围缩小。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 先选怎么练，再问练多大"><img src="assets/slides/cs336-09-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：上下两个框分别写着从小实验选优化器、架构和规模，以及在大模型与更多数据间取舍。" /></figure>
<span lang="en">Scaling laws for models and compute</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4610" title="从 76:50 打开原片（新标签页，原站可能有声音）" aria-label="从 76:50 打开原片（新标签页，原站可能有声音）"><time>76:50</time></a></span></div></header>
<div>
<h4 id="p56-title">先选怎么练，再问练多大</h4>
<p>一边是比较候选训练方案，另一边是约束下的资源分配。共同的好处，是不必为每个决定都完整训练一次大模型。</p>
</div>
</div>
</div>
</section>

这样就有机会在大规模上做工程，而不必每试一个念头都先去启动一次大训练。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 带走三个不同的问题"><img src="assets/slides/cs336-09-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：最后的框里分列数据缩放、模型缩放、把缩放作为预测。" /></figure>
<span lang="en">Recap · Scaling as prediction</span><div><a href="https://cs336.stanford.edu/lectures/lecture_09.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=Q15rhEWZPQ4&amp;t=4640" title="从 77:20 打开原片（新标签页，原站可能有声音）" aria-label="从 77:20 打开原片（新标签页，原站可能有声音）"><time>77:20</time></a></span></div></header>
<div>
<h4 id="p57-title">带走三个不同的问题</h4>
<p>数据量改变时能学多快？缩小试验后能否低成本地选模型？面对一个新问题，继续砸资源有希望解决吗？最后一个问题也要说明预测对应哪种配方和哪段范围。</p>
</div>
</div>
</div>
</section>

希望大家能记住这几件事。数据缩放很自然，只是指数有点奇怪；模型缩放让我们能做很多有用的工程判断；把缩放当作预测工具，就能用它来指导大规模工程。谢谢。下一讲应该是 Percy 讲推理，之后我们再回来聊进阶、更专门的缩放问题。

> **片尾**　77:50 的预览已经切回讲台。77:50.460–77:53.510 字幕标记掌声；77:53.510–77:57.000 没有字幕，声音未确认。

## 哪些时间没有可辨的文字？

讲述标题按每段第一条字幕起点定位，到下一段起点为止，显示到整秒时向下取整。相邻标题连着，不表示中间每一秒都有字幕。下面列出片首、片尾和所有超过两秒的内部空白；它们只说明缺少字幕覆盖，不代表听见了静音。

| 无字幕区间 | 邻近内容 |
| --- | --- |
| 00:00.000–00:06.040 | 片头到开讲 |
| 11:13.480–11:18.640 | 函数形式的问答之后 |
| 28:25.960–28:28.660 | 筛选标准与数据小结之间 |
| 35:35.190–35:38.170 | 从优化器转向层数 |
| 37:31.690–37:34.910 | 比例是否漂移之后 |
| 41:00.620–41:03.700 | 从专家模型转向批量 |
| 55:44.470–55:48.530 | 谈下游迁移之后 |
| 65:44.190–65:47.503 | 等计算扫描与联合拟合之间 |
| 77:53.510–77:57.000 | 掌声标记结束到片尾 |

<details>
<summary>五处不可辨标记，分别落在哪句问答？</summary>

| 字幕序号 | 起止时间 | 不可辨处 |
| --- | --- | --- |
| 226 | 10:21.260–10:25.360 | 拟合依据：提问开头 |
| 463 | 20:45.510–20:47.652 | “模型更大”：比较对象之后 |
| 1256 | 53:51.940–53:54.660 | 多次实验如何汇总：条件缺词 |
| 1301 | 55:50.090–55:52.490 | 损失口径：第一项缺词 |
| 1302 | 55:52.490–55:54.270 | 损失口径：第二项缺词 |

时间对应整条字幕，并非该词本身的发音起止。另有 29:32.390–29:32.890 的笑声标记与片尾掌声。疑似姓名、符号和改口在对应段落旁说明。

</details>

## 来源与使用说明

- **课堂**　[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，4 月 27 日第 9 讲，Tatsunori Hashimoto。Stanford Online 于 4 月 30 日发布 *Stanford CS336 Language Modeling from Scratch · Spring 2026 · Lecture 9: Scaling Laws*，单片编号 Q15rhEWZPQ4，77:57。依据本片 1,812 条 en-US 字幕按讲述顺序自主译述，合并口头重复。平台归类为非自动识别字幕，不代表逐句听校。
- **课件**　[学校 PDF](https://cs336.stanford.edu/lectures/lecture_09.pdf) 与[课程仓库固定版](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_09.pdf)字节一致。固定版是 2026 年 9 月 12 日的学期后快照，不保证细节与上课当日一致。页码按 PDF 的 57 个物理页；英文短标题用于辨认，图下小字和明确标注的辨析为编者说明。第 51–53 页是课堂对后续研究的介绍，非 [Chinchilla v1 独立精读](#/c/stanford-cs336-2026/lec/lec09?v=materials)的原版结论。
- **画面**　对照 YouTube 官方公开预览，320 × 180、间隔 10 秒，片长内 468 个采样位置。57 页均有可辨认的对应画面，其中第 25、48 页依据教室投影辨认，其余有直接课件视图。抽样不能确定每次换页时间、停留时长或全部手势；回翻不重放原图。未核音。页内图是 PDF 渲染，不是视频截图。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。正文为课堂译述，图下为中文读图说明，不是逐字译本。
