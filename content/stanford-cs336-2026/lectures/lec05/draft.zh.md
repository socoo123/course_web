---
source: Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · Lecture 5: GPUs, TPUs · 4 月 13 日
video: Stanford Online · izZba4UA7iY · 78:39
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 按 1,925 条英文字幕整理。55 页讲义均对照过官方抽样预览，讲述与预览分别标时；未核音。
---

# GPU 与 TPU · 课堂译述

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

## 矩阵越大，每秒做的乘法反而越少？

### 00:05–02:20　看一眼曲线，先别解释那些锯齿

前两讲一直在搭神经网络。从今天起换个角度，来看 GPU、并行和推理。系统是整个技术栈里让我觉得特别讲道理的一层：把部件拆开想，一步步往下推，真能推出结果来。这跟研究网络的感觉很不一样，挺过瘾。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 从网络转向运行网络的机器"><img src="assets/slides/cs336-05-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：封面中央写着第 5 讲和 GPUs，下方是 CS336 与 Tatsu H，页底有蓝条。" /></figure>
<span lang="en">Lecture 5 · GPUs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=10" title="从 00:10 打开原片（新标签页，原站可能有声音）" aria-label="从 00:10 打开原片（新标签页，原站可能有声音）"><time>00:10</time></a></span></div></header>
<div>
<h4 id="p01-title">从网络转向运行网络的机器</h4>
<p>标题只写了 GPU。中间会拿两页比较 TPU，主要问题是：给定一件计算任务，怎样让硬件有事可做？</p>
</div>
</div>
</div>
</section>

话虽如此，第一次碰 GPU，恐怕只觉得在跟一台脾气古怪的机器打交道。做个小调查，学过哪怕一门 GPU 编程课的同学有多少？不错，大概四分之一，或者稍少一点。深度网络已经够神奇了，别忘了运行它的机器也会让人摸不着头脑。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 从一张吞吐图走到一个快算法"><img src="assets/slides/cs336-05-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：左侧是方阵边长与吞吐的多条曲线，标出上升、分层和周期性低谷；右侧是注意力的分块图与时间柱。" /></figure>
<span lang="en">Outline and goals</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=80" title="从 01:20 打开原片（新标签页，原站可能有声音）" aria-label="从 01:20 打开原片（新标签页，原站可能有声音）"><time>01:20</time></a></span></div></header>
<div>
<h4 id="p02-title">从一张吞吐图走到一个快算法</h4>
<p>左图往右是矩阵变大，往上是每秒做的运算变多。右图的高柱分成好几截，矮柱只剩一个融合的核。左图要解释哪里慢，右图要解释怎样把几段工作接起来。</p>
</div>
</div>
</div>
</section>

有人会拿这样的图给你看。横轴是矩阵的维度，纵轴是做矩阵乘法的吞吐。直觉上，矩阵越大，活儿越多，机器不是应该越忙、吞吐越高吗？为什么偏偏有些大小，比旁边的慢得多？我答应你们，下课前能看懂这些奇怪的纹路。

还有另一半：自己设计一个快算法，脑子里得装着一幅什么样的 GPU 图景？我猜多数人也不打算专攻系统。可即使只关心模型架构，也得知道它到底怎么跑。回想 Percy 第一讲说的，要扩大规模，首先得善用手里的资源。不理解系统，这件事很难做对。

> **怎么看时间**　小节起点按字幕定位讲述；页码旁是看见相应画面的一次抽样，不是翻页秒数。约 00:40 的预览里，第 2 页还只有上半部的目标句。原页保留展开后的全图，图下小字是编者读图说明。没有原图时，点页码看学校 PDF。

### 02:20–04:15　自己不是做系统的，该从哪里入手？

说出来也许有点意外，我自己也不是做系统的。开讲之前，得把备课时帮了我大忙的几处材料介绍给大家。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 博客、讨论组和一本能动手做题的书"><img src="assets/slides/cs336-05-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：左边是 Horace He 的博客，中间是 CUDA MODE 页面，右边是 How To Scale Your Model。" /></figure>
<span lang="en">Before we start</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=150" title="从 02:30 打开原片（新标签页，原站可能有声音）" aria-label="从 02:30 打开原片（新标签页，原站可能有声音）"><time>02:30</time></a></span></div></header>
<div>
<h4 id="p03-title">博客、讨论组和一本能动手做题的书</h4>
<p>从左到右，分别适合找一篇从头解释的文章、听人拆解具体的核、跟着整章练习。右边这本书从 TPU 讲起，后来也有了专谈 GPU 的部分。</p>
</div>
</div>
</div>
</section>

Horace He 写过一些非常棒的 GPU 讲解。还有一群特别喜欢聊 CUDA 核的人，组织了 CUDA Mode。嗯？现在改叫 GPU Mode 了？好，那就叫 GPU Mode。还有 Google 那边的同事写的 TPU 书，现在也算 GPU 书了。对今天任何一个话题感兴趣，我都很推荐去读。里面的练习值得亲手算一算，后面的作业会有些相似的问题，正好预习一下。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 先看机器，再改程序，最后拆一个成品"><img src="assets/slides/cs336-05-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：三行提纲依次列出 GPU 内部结构、GPU 性能和 FlashAttention。" /></figure>
<span lang="en">Organization today</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a></span></div></header>
<div>
<h4 id="p04-title">先看机器，再改程序，最后拆一个成品</h4>
<p>先弄清计算和存储各在哪里，再看程序可以改变哪些流动。最后一个例子会同时用到几种改法。</p>
</div>
</div>
</div>
</section>

这堂课分成三段。第一段很基础：GPU 对很多人来说是一台陌生设备，我想说清它和 CPU 在设计思路上究竟差在哪儿，再讲怎么给它安排工作。第二段讲六件可以拿来组合的技巧，看怎样改代码才跑得好。最后用 FlashAttention 收尾。当作跑完一圈之后的庆祝吧：到那时再拆开看，我们已经掌握了自己想出这个做法所需的那些部件。

### 04:15–05:59　加算力这件事，以前是怎样办到的？

扩展规律还没正式讲。光从 Percy 的开场或平时看语言模型的经验，也知道有更多可用计算，往往就有机会做出更好的模型。我们手里的通货就是计算。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 同一笔计算预算，有不同花法"><img src="assets/slides/cs336-05-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：多条不同颜色的损失曲线随计算量向右延展，下沿形成一条斜线。" /></figure>
<span lang="en">Compute and predictable performance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=260" title="从 04:20 打开原片（新标签页，原站可能有声音）" aria-label="从 04:20 打开原片（新标签页，原站可能有声音）"><time>04:20</time></a></span></div></header>
<div>
<h4 id="p05-title">同一笔计算预算，有不同花法</h4>
<p>颜色对应不同参数量，横轴是计算投入，纵轴是验证损失。沿着这些曲线的下沿看，才是在问给定投入能做到哪里。别把其中任一条都读成永远按同样速度下降。</p>
</div>
</div>
</div>
</section>

换更快的硬件、提高已有机器的利用率、多用几块芯片、让它们并行得更好，光这些就能推动进展。过去几年大家想的是怎样把更多计算用到训练上，最近一年左右也在想怎样用到推理上。系统就在这里起作用。

要是在九十年代讨论怎么让机器变快，我们大概会盯着时钟。CPU 串着执行一条条指令，想办法让每条指令更快完成就行。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 晶体管还在增加，频率却没跟着走"><img src="assets/slides/cs336-05-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：处理器历年数据中，橙色晶体管数量继续上升，绿色频率在二千年代后趋平，下方又出现更多核心。" /></figure>
<span lang="en">Dennard scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a></span></div></header>
<div>
<h4 id="p06-title">晶体管还在增加，频率却没跟着走</h4>
<p>比较两条趋势何时分开。小晶体管曾让功耗密度大致可控，频率也有提高的余地。缩小器件和把时钟继续加快，后来不再是同一件事。</p>
</div>
</div>
</div>
</section>

晶体管变小、时钟越来越快，这段好日子持续了很久。我们用 Dennard 缩放来概括它。到二千年代，这条路差不多走到头了。有趣的是，晶体管数还在涨；做得更小，却不保证能用更快的时钟。有物理上的限制。既然不能指望每条指令越做越快，大模型还怎么一直扩下去？

### 05:59–07:31　不让一个人再快一点，让更多人同时做

这时就轮到 GPU，也就是更一般的并行扩展了。下一讲 Percy 会讲一些进阶内容，再后面就到并行。多台设备和一块 GPU 背后的思路相通：串行那条路不好再提频，就横着铺开，让更多运算一起发生。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 哪几件事把曲线推陡了？"><img src="assets/slides/cs336-05-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：Bill Dally 报告中的单芯片推理性能曲线，左边把数字表示、复杂指令、工艺和稀疏分开列出。" /></figure>
<span lang="en">Parallel scaling continues</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a></span></div></header>
<div>
<h4 id="p07-title">哪几件事把曲线推陡了？</h4>
<p>从 K20、M40 往右找 P100、V100，再看专用指令和数字格式是在哪些点加入的。页底的十年千倍量级是这张图的报告口径，并非同一段任意程序的提速倍数。</p>
</div>
</div>
</div>
</section>

早年的 K20、M40 在当时很不错，拿今天的眼光看，能做的浮点运算就很少了。到 P100、V100 那一段，曲线一下子陡起来。讲者形容它是比指数还快的增长。这些年可动用计算量的提高，很大一部分就来自 GPU。

先记住几个节点。2017 年前后，V100 带来了 Tensor Core。后来还有结构化稀疏、越来越短的数字表示。它们分别改变了什么，稍后再说。

> **字幕疑词 · 07:16–07:25**　低位表示的列举中出现了 `FPGA`，不能据此把可编程逻辑器件列作一种浮点格式，也不据此补听成另一个词。

## 给一批线程找位置

### 07:31–09:01　CPU 等一条指令，GPU 看一段时间交了多少活

用过 GPU 的同学可能已经熟悉这一段。先请大家想想，CPU 为什么要拿那么大一片地方做控制？如果要把串行代码跑得很快，分支、条件、复杂的控制流都得处理好。再配上一些做算术或其他操作的单元，希望从接到指令到完成，间隔非常短。这是在争取低延迟。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 一项先交，还是一批多交？"><img src="assets/slides/cs336-05-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：左图对比 CPU 的大控制区、缓存与 GPU 密集的绿色运算格；右图用横条画不同任务的计算和等待。" /></figure>
<span lang="en">How is a GPU different from a CPU?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=470" title="从 07:50 打开原片（新标签页，原站可能有声音）" aria-label="从 07:50 打开原片（新标签页，原站可能有声音）"><time>07:50</time></a></span></div></header>
<div>
<h4 id="p08-title">一项先交，还是一批多交？</h4>
<p>左图是面积如何分配的示意。右图横向看单个任务何时结束，纵向看同一时段内有几件事在做。个别任务拖得久，总产量仍可以很高。</p>
</div>
</div>
</div>
</section>

GPU 要的是吞吐。把一件事派下去，可能等了很久才完成。做到一半，先去做别的，过一会儿再回来。单看其中一件未必快，但把这段时间做完的所有事加起来，数量可以很大。芯片上塞了许许多多轻量的计算单元，能并行地做事。写程序时也得换一种想法。

### 09:01–10:21　不看 nvidia-smi，试着画一块 GPU

我不希望你们想到 GPU，脑子里只有 `nvidia-smi` 打印的几行字。我们得能想象它的内部。从这张逻辑结构图看，先认出一个 **SM**，也就是流式多处理器。可以先把它当作一个能独立做事的核，有自己的计算部件，也能接到不同种类的存储。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 从一小块 SM 放回整片 GA100"><img src="assets/slides/cs336-05-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：左边放大一个 SM，右边是完整 GA100 布局，红线标出它所在的位置；右图下方标有 128 个 SM。" /></figure>
<span lang="en">Anatomy of a GPU · execution units</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=560" title="从 09:20 打开原片（新标签页，原站可能有声音）" aria-label="从 09:20 打开原片（新标签页，原站可能有声音）"><time>09:20</time></a></span></div></header>
<div>
<h4 id="p09-title">从一小块 SM 放回整片 GA100</h4>
<p>两层并行：很多 SM 能分头接不同的工作块，一个 SM 内又有许多执行单元。注意右图写的是完整芯片布局，不是某一款出货产品启用的 SM 数。</p>
</div>
</div>
</div>
</section>

SM 可不是只有一个运算器，里面还有许多能让不同线程并行执行的部件。之所以把 SM 当成一个单位，到讲编程模型时就明白了。芯片上又有许多这样的单位，它们能各自接活，也能访问外面的全局存储。

> **型号辨析 · 10:08–10:11**　字幕这里说 A100 有 128 个 SM。图下的 128 标的是完整 GA100。后面还有两组数字，分别要对照第 14 页的表头和第 48 页的设备例子。

### 10:21–13:27　为什么不把整块芯片都做成最快的存储？

计算的部分先到这儿。接下来会反复碰到另一半，而且今天做硬件和大模型优化，很多问题恰恰是由这一半决定的：数据存在哪儿？

有几级缓存，还有空间更少、速度更快的寄存器。再往外才是我们通常说的显存，也就是全局存储这一级，经常用高带宽内存 HBM。看看这张延迟测试表。我印象里测的是 A100。L1 和共享存储只要二三十个周期就能取到数据；去 L2，等得久多了；再出去读全局存储，和 L1 差了大约一个数量级。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 把延迟表里的每一行放回芯片上"><img src="assets/slides/cs336-05-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：左上延迟表列出全局存储、L2、L1 和共享存储；右边是带彩色标记的芯片照片，左下是板卡。" /></figure>
<span lang="en">Anatomy of a GPU · memory</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=620" title="从 10:20 打开原片（新标签页，原站可能有声音）" aria-label="从 10:20 打开原片（新标签页，原站可能有声音）"><time>10:20</time></a></span></div></header>
<div>
<h4 id="p10-title">把延迟表里的每一行放回芯片上</h4>
<p>表里全局存储为 290 周期、L2 为 200、L1 为 33；这是图中测试的读数。右边绿色区域反复出现，L1 更靠近执行部件，较大的 L2 由多个 SM 使用。别把表里的周期当成每台设备的保证。</p>
</div>
</div>
</div>
</section>

比如买 H200，听人报显存有一百四十来 GB，说的是大容量的那一层，不是共享存储或 L1 的容量。大容量的存储芯片在计算芯片旁边，L2 和 L1 在芯片里面。看这些绿块，是 SM；这里有 L2，每个 SM 里面还有自己的 L1。离计算近，延迟也低。

既然共享存储这么好，何不铺满整块芯片？贵。按课堂的量级说法，要贵上百倍，供电也费。实际造加速器，往往还是分层放，然后想办法把各层用好。有些设计肯花大代价堆片上 SRAM，对推理等任务很有帮助；大多数时候你还是绕不开这套层级。

> **专名未定 · 12:34–12:46**　字幕把举例的名字写成 `Grok`，后面又出现 `rock`。讲者顺带提到与 NVIDIA 有关的收购消息；这里不据字幕判断公司名称或交易性质。

**同学 · 12:54（开头缺词）**　……共享存储和 L1 缓存？

**Hashimoto**　两者用起来不一样。缓存会帮你留住最近访问的数据；共享存储是可以编程的，你能直接决定放进去什么、取出来什么。先记住这一点，后面还会不断回来用它。

### 13:27–15:48　一条线程、一块线程和一组一起发指令的线程

硬件大致有了，换成写程序的眼光。这里有三个角色。做过并行编程就知道，线程是一份很轻的执行状态，许多线程可以同时干活。GPU 用的是单指令多线程，简称 SIMT。大家执行同一套指令，喂给它们的输入却可以不一样，于是每个线程都能算出自己负责的那份。这个限制既影响效率，也决定程序怎么写。要是得为每条线程单独安排完全不同的行为，程序会很难写。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 把“合住”和“一起发指令”分开"><img src="assets/slides/cs336-05-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：左侧展示程序的许多线程块如何落到 SM；中间把块分成 warp，右边是多组调度器与执行单元。" /></figure>
<span lang="en">Execution model of a GPU</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=860" title="从 14:20 打开原片（新标签页，原站可能有声音）" aria-label="从 14:20 打开原片（新标签页，原站可能有声音）"><time>14:20</time></a></span></div></header>
<div>
<h4 id="p11-title">把“合住”和“一起发指令”分开</h4>
<p>块划定能借用同一份共享存储的伙伴。块内按线性编号每 32 个线程组成一个 warp。图中出现的线程块大小、调度器数只是例子，不是这三个名词的定义。</p>
</div>
</div>
</div>
</section>

接着是 **block**，线程块。为什么光有线程还不够？一个块的线程会落到同一个 SM。还记得 SM 里有共享存储吧？同一块的线程可以合作，把大家会反复用到的东西放在一起。这正是稍后分块计算的基础。

最后是 **warp**，线程束。连续编号的 32 个线程编成一组。调度器不用一条线程一条线程地决定接下来选谁，按组调度就能减少开销。后面我说换一个 warp 来跑，指的就是这一组线程。

**同学 · 15:21**　刚才说都执行一样的指令，是同一块里的所有线程，还是同一个 warp 里的？

**Hashimoto**　说的是同一个 warp。

**同学**　那调度器决定下一条指令给哪个 warp？

**Hashimoto**　对。或者说，换个更准确的说法，调度器决定接下来让哪个 warp 执行，给它排什么工作。

> **编者注**　同一条发出的指令作用于当下参与的线程，并不要求所有线程永远走同一个分支。用[两个线程数相同、形状不同的块](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=warp-map)核对分组。

### 15:48–17:18　线程能把一个数放到哪里？

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 谁能看到我手里的数？"><img src="assets/slides/cs336-05-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：两个黄色线程块各有一栏共享存储，块内线程各有寄存器；下方是全局与常量空间，左边连着主机。" /></figure>
<span lang="en">Memory model of a GPU</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=950" title="从 15:50 打开原片（新标签页，原站可能有声音）" aria-label="从 15:50 打开原片（新标签页，原站可能有声音）"><time>15:50</time></a></span></div></header>
<div>
<h4 id="p12-title">谁能看到我手里的数？</h4>
<p>顺一条线程往外找：私有变量、同块交换区、全局地址。两块下面的长条画成相通，表示地址可见，不表示另一块已经写完，也不保证下次访问一定走到显存芯片。</p>
</div>
</div>
</div>
</section>

设备代码可以用寄存器。它非常快、非常近，比如数组的起止地址就可能放在那儿。还有叫 local 的存储。需要把信息交给其他线程，或打算让同块的线程反复使用，就可以放进共享存储。愿意多等一会儿，也可以去远处的全局 DRAM 取。还有常量存储，我在自己接触的代码里见得不多。

> **术语校读 · 16:07–16:16**　讲者介绍 local 时又提到单个 SM，容易让人误会。CUDA 的 local 描述的是线程私有，实际由设备内存支持；寄存器溢出就可能用到它。它不是块里那片共享存储。

还可以在设备和主机之间来回传。主机存储，就是这台机器上 CPU 用的内存。显卡上放不下，可以把一部分卸到主机。一路看下来，最该记住的是：离开片上工作区，代价可能很大。怎么把一起干活的人分进块里、让他们少去全局存储取数，这会贯穿整讲。

## TPU 是另一条走到相似地方的路

### 17:18–19:21　同样为了乘矩阵，为什么看起来这么像？

我准备用三页……其实两页，聊一下 TPU。这堂课大部分时间给了 GPU，毕竟你们以后自己写程序、搭模型，多数可能用它。TPU 也很值得看，一是用得越来越多，二是另一套设计走到了很像的地方。把它们并排放，就知道哪些东西容易变，哪些不容易变。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 沿着数据通路找乘法器"><img src="assets/slides/cs336-05-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：左侧方框内有标量、向量、矩阵三类单元和本地存储，右边的蓝色高柱是 HBM。" /></figure>
<span lang="en">What about TPUs? · components</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）" aria-label="从 19:00 打开原片（新标签页，原站可能有声音）"><time>19:00</time></a></span></div></header>
<div>
<h4 id="p13-title">沿着数据通路找乘法器</h4>
<p>下方大块 MXU 负责矩阵乘加，向量单元处理逐元素等工作，标量单元做控制。图中向量工作区标为 VMEM。HBM 的名字里虽有“高带宽”，仍要和更近的工作区比较。</p>
</div>
</div>
</div>
</section>

想让机器既省能量又擅长机器学习，很容易出现这种趋同。TPU 相对专一些，控制部分很轻，矩阵乘法器做得很大。跟 GPU 一样，有专门做矩阵乘的电路，有做并行向量运算的部件，有控制，也有慢一些的 HBM 和快一些的本地存储。区别在于各部分做多大、能多灵活地用。

再往上看，多块加速器怎么连，差异就大了。今天先不展开，等并行课再看。只盯一块芯片，两边花了这么多心思，终究都是要让矩阵乘得快。

> **编者注 · 18:43–19:21**　这里口头把片上快存储统称成 SMEM 或共享存储；图中承接向量数据的是 VMEM。19:07 的字幕另出现 CPU 与 GPU，前后对照的仍是 GPU、TPU 两种加速器。不要把 CUDA 的共享存储接口套在 TPU 上。

### 19:21–22:41　听到 Tensor Core，先问说的是哪家

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 同一个名字，指向不同层级"><img src="assets/slides/cs336-05-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：上方黑表把 GPU 的 SM 和 Tensor Core 分别连到 TPU 的 TensorCore 和 MXU；下表的数值列是 H100 和 TPU v5p。" /></figure>
<span lang="en">What about TPUs? · GPU and TPU terms</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1230" title="从 20:30 打开原片（新标签页，原站可能有声音）" aria-label="从 20:30 打开原片（新标签页，原站可能有声音）"><time>20:30</time></a></span></div></header>
<div>
<h4 id="p14-title">同一个名字，指向不同层级</h4>
<p>先读第一行再跳到最后一行。H100 一列为 132 个 SM、528 个矩阵单元；TPU v5p 一列为 2 个 TensorCore、8 个 MXU。表是按功能找近似对应，不要求每行都有相同的编程接口。</p>
</div>
</div>
</div>
</section>

JAX 那本书里有一节专门教人把一边的概念映射到另一边。比如 GPU 里的 Tensor Core 是做矩阵乘的，对应 TPU 的 MXU。讲者用脉动阵列来形容让数据流过一系列乘加位置的方式，把两者在这个层面看得很相似。

**同学 · 20:11（部件名缺词）**　GPU 和 TPU 上，通常那个……尺寸各有多大？

**Hashimoto**　这我还真不能马上报出数字，得回去查一下。

先说个很容易把人搞糊涂的命名。TPU 说 TensorCore，指的是大一级的处理器，近似刚才说的 SM。GPU 说 Tensor Core，讲的是里面专做矩阵乘的那个部件。光看名字分不出来，得看语境。

差异最显眼的是数量。按这组比较，一边有一百多个处理器，另一边只有两个；光数矩阵单元，一边有 528 个，另一边才 8 个。为什么总能力还能放在一起比？一边每个小一些、数目多，安排起来灵活；另一边靠少数大单元，把大矩阵乘做得很快。

> **校读 · 19:46–20:08、20:53–21:21**　课堂的电路类比不证明两种器件内部实现完全相同。字幕把约 132 个 SM 放在 A100 名下，这页的表头却明确是 H100。前面第 9 页是完整 GA100 布局，后面第 48 页才用启用 108 个 SM 的 A100 作例子。三个数不能混用。

我最近写的一篇论文里有个挺好玩的细节。我们扫描批大小，往下做到 64 就停了。为什么？在当时用的那条计算路径里，再小的输入根本不收。大单元就希望拿到大块的矩阵。别把这个经历当成所有 TPU 都规定批大小至少是 64。

回到共同点：都要在慢存储和快存储之间取舍，都有矩阵乘法器。怎样花合理的代价配存储、怎样把矩阵乘得飞快，可选的路并没有那么多。因此今天讲的许多原则，到了 TPU 那边照样用得上。

### 22:41–23:57　一个 warp 等数据时，能不能先做另一件事？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 切走等待的工作，别让运算器也等"><img src="assets/slides/cs336-05-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：上面是 warp 调度与多组执行通道，下面用多行任务标出计算、等待数据和准备就绪。" /></figure>
<span lang="en">Strengths of the GPU model</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1390" title="从 23:10 打开原片（新标签页，原站可能有声音）" aria-label="从 23:10 打开原片（新标签页，原站可能有声音）"><time>23:10</time></a></span></div></header>
<div>
<h4 id="p15-title">切走等待的工作，别让运算器也等</h4>
<p>盯住一行，会看到它在等；再纵着看同一列，另一行可能已有事可做。这里需要能上场的别组工作，不是把第一组的访存时间缩短了。</p>
</div>
</div>
</div>
</section>

GPU 为什么这么成功？像矩阵乘这种工作，只要带宽跟得上，多加 SM 就有机会继续提吞吐。编程这件事也容易得有点出人意料。哪怕低到很像机器码的层次，思路还是写好一套计算，告诉机器输入有哪些，再把同一套计算用到不同输入上。有点像函数式编程里把函数应用到许多数据上。

还有一点，线程很轻。调度器发现这一组被卡住了、另一组更值得跑，就可以很快换过去。某件事停下来，不一定要把整体吞吐一起拖下去。

> **字幕疑词 · 23:05–23:09**　举低层代码的名字记作 `TTX`，不凭读音猜指令集。这里的切换指选择其他就绪的执行组，不是随意把一个块搬到别的 SM。

### 23:57–25:31　从借用着色器到给矩阵乘专造一块电路

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 没有矩阵专用单元时，人们怎样借用显卡？"><img src="assets/slides/cs336-05-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：早期论文 Fast Matrix Multiplies using Graphics Hardware 的标题页与实现说明并排。" /></figure>
<span lang="en">GPUs as fast matrix multipliers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）" aria-label="从 24:00 打开原片（新标签页，原站可能有声音）"><time>24:00</time></a></span></div></header>
<div>
<h4 id="p16-title">没有矩阵专用单元时，人们怎样借用显卡？</h4>
<p>注意右边还在讨论图形渲染的实现选择。这时利用的是图形处理已有的并行能力，不是调用后来出现的专用矩阵单元。</p>
</div>
</div>
</div>
</section>

早在 Tensor Core 之前，大家就看中普通图形硬件大规模并行的能力，想拿来做科学计算。这篇早期工作很有黑客精神：显卡有着色器，能不能写一段特殊的着色程序来乘矩阵？居然能。换一套渲染设置，矩阵乘还会更快。我觉得这种事特别有意思。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 两条线从哪一代开始分开？"><img src="assets/slides/cs336-05-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：横轴从 K80 到 H100，矩阵乘的橙线和其他运算的蓝线先贴近，过 P100 后明显分开。" /></figure>
<span lang="en">Specialized matrix multiplication</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1530" title="从 25:30 打开原片（新标签页，原站可能有声音）" aria-label="从 25:30 打开原片（新标签页，原站可能有声音）"><time>25:30</time></a></span></div></header>
<div>
<h4 id="p17-title">两条线从哪一代开始分开？</h4>
<p>纵轴是每秒浮点运算量，采用对数刻度。比较同一代的两条线，能看出专用硬件改变了不同运算之间的相对成本。图中峰值差不是整网运行时间之比。</p>
</div>
</div>
</div>
</section>

今天不必这样绕了。到 V100，NVIDIA 直接给出做矩阵乘的硬件。从这时起，矩阵乘在机器学习里享受一种特殊待遇。别的操作也能并行，可和矩阵乘能拿到的吞吐差很远，课上用十倍以上来形容这条差距。所以我猜，近期那些希望随计算规模继续成长的架构，里头总会有矩阵乘。要把大把计算真做出来，这是最拿手的路。

### 25:31–27:36　计算涨得快，有什么坏处？

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 三条线的斜率不同"><img src="assets/slides/cs336-05-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：按年份画出的硬件峰值、DRAM 带宽和互连带宽，黑灰色算力线比绿色与蓝色线陡。" /></figure>
<span lang="en">Compute and memory scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a></span></div></header>
<div>
<h4 id="p18-title">三条线的斜率不同</h4>
<p>先在左边比较三种资源，再看右边拉开的距离。即使绿色和蓝色都在上升，每单位计算能分到的搬运能力也可能越来越少。</p>
</div>
</div>
</div>
</section>

硬件不是每一部分都以同样的速度变快。灰线是能做多少浮点运算，GPU 和 CPU 的总吞吐都在进步。绿线是内存带宽，也就是搬数据的速度，长得慢得多。蓝线是设备之间连起来传数据的能力，也慢。

站到图的左端，早年写 GPU 程序，可能没这么担心访存，计算并没有甩开数据传输那么远。越往右，两者越不相称，通信的问题也会冒出来。为什么接下来大半堂课讲的优化都跟存储有关？因为要让手里的计算部件忙起来，得付出越来越多的努力。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 把刚才三幅图接起来"><img src="assets/slides/cs336-05-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：右上是集成许多 SM 的芯片，中间是算力与带宽趋势，右下是访问延迟表。" /></figure>
<span lang="en">GPU hardware recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1650" title="从 27:30 打开原片（新标签页，原站可能有声音）" aria-label="从 27:30 打开原片（新标签页，原站可能有声音）"><time>27:30</time></a></span></div></header>
<div>
<h4 id="p19-title">把刚才三幅图接起来</h4>
<p>先问同时有多少组人要数据，再问数据能多快送到，最后看能否让一次远处取回的数据在近处多用几次。</p>
</div>
</div>
</div>
</section>

二十来分钟不可能把 GPU 讲完，不过有这几条就够听下一段了。机器极其并行；计算，特别是矩阵乘，进步比存储快；因此要尊重层级，尽可能让能留在共享存储的工作留在那里。先停一下，有没有硬件问题？

<section id="hardware-qa" tabindex="-1">

### 27:36–30:09　问答：专用电路、缓存、推理分工和每块的 warp 数

**同学**　V100 之前没有矩阵乘单元吗？

**Hashimoto**　没有这里说的专做矩阵乘的 Tensor Core。以前要自己安排算术，SM 和普通运算器那么多，照样能跑出不错的吞吐。专门造电路做这件事，还是改变了局面。

**同学 · 28:02**　共享存储和 L1 到底怎么区分？

**Hashimoto**　缓存自己运转。你不像管理共享存储那样直接安排 L1 里具体放什么。

**同学 · 28:11（开头缺词）**　……跟 L1 的差别只是物理距离吗？还有别的因素吗？

**Hashimoto**　距离占很大一部分。要是我没记错，比较的这两级都用 SRAM，和全局存储用的技术有差别。距离、连过去用什么通路，也都影响速度。这个差距不是天生固定的。比如 TPU 上功能相近的那一级，在硅片上换了种取舍，速度就可以不一样。

**同学 · 28:45**　算力和存储之间的缺口再拉大，会改变未来芯片的布局，或各部分分到的预算吗？

**Hashimoto**　你把我原本想先不讲的东西问出来了。推理硬件的花样更多。最近有人把预填和解码拆开。预填一次处理很多输入，矩阵乘很重，交给一种芯片；逐步解码更容易卡在带宽上，交给另一种。还有开源模型尝试按层里的工作来拆，注意力给擅长它的加速器，MLP 去另一边。差距越大，能把稀缺的快存储用好的办法就越值钱。推理里这一点尤其明显。

> **编者注 · 29:20–29:35**　模型名在字幕里作 `step 1-3`，不据此指定型号。拆开两段本身还有传递状态的成本；课堂在这里举方向，没给端到端比较。

**同学 · 29:55**　一个块有几个 warp？

**Hashimoto**　这个数字我一下答不上来，我想也跟硬件有关。

> **编者补答**　设备限制一次能启用多大的块；给定合法的块大小后，组数可以算。块里 65 条线程要分三组，最后一组只有一条。别把它和一个 SM 上同时能容纳多少组混为一谈。见[驻留与寄存器配额](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=warp-budget)。

</section>

## 哪种慢，才是数据没跟上？

### 30:09–31:11　矩阵乘怎么会跑出好几条带子？

前面有了一张机器的地图。接下来讲一些基本手段，单独拿出来都不神秘，组合起来就能把程序跑快。先把我们欠下的那张图拿回来。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 同一台机器，同一类运算，为什么不止一条曲线？"><img src="assets/slides/cs336-05-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：方阵乘法图的横轴是边长，纵轴是每秒万亿次浮点运算。粉色、黄色、绿色手写标注各指一类形状。" /></figure>
<span lang="en">Making ML workloads fast on a GPU</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a></span></div></header>
<div>
<h4 id="p20-title">同一台机器，同一类运算，为什么不止一条曲线？</h4>
<p>试着遮掉颜色，只看所有点的上边界；再看差不多大的矩阵，点分成了几层；最后沿单独一条线找突然掉下去的缺口。这需要三个层次的解释。</p>
</div>
</div>
</div>
</section>

运算很简单，两个同样大的方阵相乘。向右走，边长增大；往上看，每秒处理的工作量增加。大体上，工作多了，硬件利用得更充分，图是往上走的。可那些奇怪的形状怎么来的？如果我能选，怎样才能让自己处在上面那一条而不是下面那一条？

### 31:11–32:57　先把锯齿抹平，看一条斜线和一段屋顶

Percy 提过的屋顶线模型，跟刚才那张图看起来有点像：一段斜的，然后一段平的。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 横轴换了：每搬一个字节，做多少运算？"><img src="assets/slides/cs336-05-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：图中各级带宽画成斜线，处理器运算吞吐画成水平线，蓝色标记表示稠密和稀疏矩阵乘。" /></figure>
<span lang="en">The roofline model</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1950" title="从 32:30 打开原片（新标签页，原站可能有声音）" aria-label="从 32:30 打开原片（新标签页，原站可能有声音）"><time>32:30</time></a></span></div></header>
<div>
<h4 id="p21-title">横轴换了：每搬一个字节，做多少运算？</h4>
<p>上一张图的横轴是矩阵边长，这里是运算次数除以字节数。斜线和水平线谁低，谁给出更紧的限制。加快搬运能抬高斜线，不会把运算器本身变快。</p>
</div>
</div>
</div>
</section>

左边那段，限制我们的是存储。给我再多计算单元也没用，数据送不过来。等到每次搬运都能换来足够多的工作，计算部件就有可能一直忙着。再往后，塞给我更大的一份活儿，每秒做的运算也不会继续涨了。矩阵乘单元已经全用上了。

所以，在想办法把矩阵乘跑到最高吞吐时，我希望走到这段平的地方。怎样离开斜坡？增加每次读取换回来的计算量，也就是提高运算强度。

> **读图边界**　屋顶是上界，不是一走到右边就已经碰到它。纯搬运或逐元素任务也可能在左边高效完成。看[同一份乘法的两条时间下界](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=time-floor)。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 六个问题，只有第一个不从存储入手"><img src="assets/slides/cs336-05-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：列表从控制分歧开始，随后是低精度、融合、重算、合并访存和分块。" /></figure>
<span lang="en">How do we make GPUs go fast?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=1970" title="从 32:50 打开原片（新标签页，原站可能有声音）" aria-label="从 32:50 打开原片（新标签页，原站可能有声音）"><time>32:50</time></a></span></div></header>
<div>
<h4 id="p22-title">六个问题，只有第一个不从存储入手</h4>
<p>第一个问发出指令后有多少线程能参与。接下来的五个问每个数多大、中间值是否落地、以后是否重算、一次请求能利用多少、取回来能用几次。后续课件从低精度重新编号。</p>
</div>
</div>
</div>
</section>

我们有六件事可以做。第一件有些不同，和刚才的 SIMT 有关；其余几件基本都围绕怎么少搬数据。

### 32:57–34:53　分到两条路的人，能不能各走各的？

在 CPU 上想一个 `if`，条件成立就走这边，不成立走那边，走完接着干。在 GPU 上得换个问法：同一组里，有些线程满足条件，另一些不满足，一起发指令怎么办？

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 沿时间箭头找谁在空等"><img src="assets/slides/cs336-05-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：分支条件是块内 x 坐标小于 4；下方把不同线程的 A、B 或 X、Y 路径与公共尾部 Z 画在时间轴上。" /></figure>
<span lang="en">Control divergence</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2000" title="从 33:20 打开原片（新标签页，原站可能有声音）" aria-label="从 33:20 打开原片（新标签页，原站可能有声音）"><time>33:20</time></a></span></div></header>
<div>
<h4 id="p23-title">沿时间箭头找谁在空等</h4>
<p>看中间错开的两排。发到某条路径的指令只让选中那条路的线程做事，另一批被遮住。到公共部分，示意图把两排重新合到一起。图上画的上下先后不是程序应依赖的顺序。</p>
</div>
</div>
</div>
</section>

可以先把它想成这个 warp 需要把两边的指令都走一遍。比如先走下面，上面那批人不参与；轮到上面，下面又等着。不是每个人都把两套结果写一遍，而是每次只有一部分人在干活。这就是**控制分歧**。写起来直观，执行时却可能出现一大片空白。

所以你会看到有人写 ReLU 等操作时用掩码，把不需要的部分乘零，而不是写一个条件，只有一半线程进来更新。乘法可以一起做；要是分成两路，就可能要分两次做。讲者用两个周期打比方，随即改口说是两次操作。这件事先放一边，下面回到存储。

> **编者注 · 34:20–34:45**　同一 warp 都选同一路就没有这种分歧。短条件还可能编成逐线程谓词。不能为了改成乘零而先读一个非法地址，乘零也不会把 NaN 变成普通的零。对照[分支与边界](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=warp-map)。

## 少用几位，为什么还要多存一份？

### 34:53–36:18　一次 ReLU 读写多少字节？

先说一个你不一定得自己写多少代码、硬件厂商却下了大功夫的方向：低精度。再把 Bill Dally 那张曲线拿出来。增长这么快，哪来的？有很大一块贡献来自数字怎么表示。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 同样一个数，能不能少运几位？"><img src="assets/slides/cs336-05-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：单芯片推理性能图再次出现，左侧的增益清单把数字表示放在最前面。" /></figure>
<span lang="en">Low precision computation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a></span></div></header>
<div>
<h4 id="p24-title">同样一个数，能不能少运几位？</h4>
<p>读这一页时先盯住表示位数。对固定数量的同类元素，位数减半，纯数据载荷就减半。图里的总增益还含指令、工艺和稀疏等变化。</p>
</div>
</div>
</div>
</section>

从 FP32 到 BF16，再到更短的表示，比如 INT8。只要位数减到一半，需要移动的位也就少了一半。存储瓶颈至少暂时缓了一口气。拿一个特别简单的例子，再把这件事算清楚。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 八字节换一次比较，还是四字节？"><img src="assets/slides/cs336-05-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：向量逐元素 ReLU 的上下两组算式分别按 32 位、16 位计数；末行写的是每次运算搬多少字节。" /></figure>
<span lang="en">Low precision and arithmetic intensity</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2140" title="从 35:40 打开原片（新标签页，原站可能有声音）" aria-label="从 35:40 打开原片（新标签页，原站可能有声音）"><time>35:40</time></a></span></div></header>
<div>
<h4 id="p25-title">八字节换一次比较，还是四字节？</h4>
<p>按每个数读一次、写完整输出一次算，FP32 读 4 字节又写 4 字节，FP16 各 2 字节。原页把字节除以运算数标为强度，随后讲者当场更正。括注“仅负数写”属于另一种写入假设。</p>
</div>
</div>
</div>
</section>

长为 n 的向量，每个元素跟零比较，取较大的那个。用 32 位浮点数，先读一个数，算完再写一个数。一次读或写是 4 字节，合起来 8 字节；有用的动作只有一次比较。这里把比较当一次运算，所以说每次运算要 8 字节。精度减半，搬的数据也减半，只要 4 字节。

**讲者自纠 · 36:11.130–36:16.430**　抱歉，我写的是算术强度的倒数。真正的算术强度应该反过来。

> **编者换算**　按这套计数是每字节 1/8 次和 1/4 次比较。若在原数组中只覆写负数，写多少还要看负数比例。比较也不等于可以套用矩阵乘加的浮点峰值。

### 36:18–37:51　乘法的输入短，部分和也得这么短吗？

实际的低精度远比刚才这个例子复杂。看你怎么想，它既很巧，也有点疯狂。譬如用低精度 Tensor Core 做矩阵乘，到底哪些东西真用低精度？

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 小数相乘，往更宽的累加器里加"><img src="assets/slides/cs336-05-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：左侧两条 16 位输入送往乘号，结果进入带 FP32 累加器的加号；右边按精度和范围列出不同操作。" /></figure>
<span lang="en">Mixed precision on Tensor Cores</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2180" title="从 36:20 打开原片（新标签页，原站可能有声音）" aria-label="从 36:20 打开原片（新标签页，原站可能有声音）"><time>36:20</time></a></span></div></header>
<div>
<h4 id="p26-title">小数相乘，往更宽的累加器里加</h4>
<p>顺着箭头读，不要把最左边的位数抄到每个框。输入、乘积、累加和最后写出的数可以采用不同表示。大量小项加进已经很大的部分和，低位尤其容易丢失。</p>
</div>
</div>
</div>
</section>

不会把所有东西都降下来。乘之前可以先把输入转短，加总部分乘积时再用较高精度累加，结果还可以用 FP32 送出去。把某个数的精度调低谁都会，难的是决定哪些地方能调。

权重和激活送进矩阵乘，也许两边都能短一些。到了 softmax 呢？算指数呢？是不是得用 FP32？还是 BF16 也行？走到今天的混合精度训练，花掉的很多年就是这样一点点试出来的：在哪里降、怎样降，才能让尽量多的训练和推理工作享受低精度的好处，同时别把训练弄得不稳定。

### 37:51–40:35　给一整张矩阵一把尺子，够吗？

快存储花钱这么多，谁都会想，能不能再把位数砍一半？这就到了 FP8。用 16 位时，你可能有相当多的地方直接用 BF16。只剩 8 位，就很难靠一种格式包办。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 每一块颜色，配哪一个刻度？"><img src="assets/slides/cs336-05-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：左边对比指数和尾数各占的位数；右边把单一缩放因子换成与小块同色的一列因子，下面还有两个方向的量化。" /></figure>
<span lang="en">FP8 and MXFP8</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2320" title="从 38:40 打开原片（新标签页，原站可能有声音）" aria-label="从 38:40 打开原片（新标签页，原站可能有声音）"><time>38:40</time></a></span></div></header>
<div>
<h4 id="p27-title">每一块颜色，配哪一个刻度？</h4>
<p>E4M3 把 4 位留给指数、3 位给尾数，E5M2 多一位指数而少一位尾数。颜色按小矩阵画，实际这里讲的 MXFP8 是 32 个连续数共用一个 E8M0 比例。看下方第二条路径转了哪个方向。</p>
</div>
</div>
</div>
</section>

在符号位之外，E4M3 有 4 位指数、3 位尾数；E5M2 把一位从尾数挪给指数。前者可以分得细些，后者能管更宽的范围。用在哪里不同，取舍也不同。

更有意思的是新硬件上的 MXFP8。先看普通情形：假设整张激活矩阵里的数都用 8 位，另配一个 FP32 的缩放因子。为什么要配？只拿四位做指数，很快就会碰到太大的数放不进来、太小的数消失。整批挪到一个合适的范围，才能尽量保留信息。

可是一串输入里，这个位置激活特别大，另一个位置又很小。共用一个缩放因子，怎么照顾两头？于是把它拆成许多份。看图里的颜色，最前面这几个数由第一把尺子管，下一小块换另一把。尺子多了，尺子本身也得省，换成 8 位的 E8M0，只有指数，能用的是 2 的幂。这样，元素本身就可以把多一点位置留给尾数。实际按每 32 个数配一份缩放。

> **字幕辨析 · 40:28 起**　几处把格式记为 `FPA`。结合这一页和后面的训练图，按上下文区分 FP8 数据、MXFP8 分组方式和 E8M0 缩放值；没有把它们合称为一种八位数。

<section id="transpose-qa" tabindex="-1">

### 40:35–41:57　先别看第三条：转置以后，原来的尺子跟谁走？

在这里停一下，别往下读第三条。设计这么巧，麻烦是什么？想一下，我现在要把这张矩阵转置。

原来排在一组、共用一个缩放因子的那些数，换了方向之后不再这样排了。以前转置就转置，不需要重新量化。现在如果新方向也要求每 32 个数配一把尺子，可能得把整张矩阵重新量化一遍。

实际训练有个我觉得又夸张又聪明的做法：量化时就做两份，一份给原方向，另一份按转置后的方向准备好。以后需要转置的那一份，它已经在等着了。重点倒不是背这条冷知识。精度低到 8 位甚至 4 位，指数和尾数都很紧，连原来觉得不用操心的操作都得重新想。

> **画面对照 · 约 41:10、41:50**　两次都能在第 27 页下半部找到分开的量化路径。分组改变才是麻烦；不是说每个转置操作都必须在内存里复制整个张量。试着[把同一个 224 分到两组](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=scale-axis)。

</section>

### 41:57–43:15　训练时到底把哪些地方涂成绿色？

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 前向、输入梯度、权重梯度各走哪条线？"><img src="assets/slides/cs336-05-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：上方网络中 Q、K、V 投影、输出投影和两个全连接层为绿色；下方有 FPROP、DGRAD、WGRAD 三条路径。" /></figure>
<span lang="en">MXFP8 training in practice</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2540" title="从 42:20 打开原片（新标签页，原站可能有声音）" aria-label="从 42:20 打开原片（新标签页，原站可能有声音）"><time>42:20</time></a></span></div></header>
<div>
<h4 id="p28-title">前向、输入梯度、权重梯度各走哪条线？</h4>
<p>分别顺着橙色权重、蓝色激活、绿色梯度走。前向有直接量化，反向某些输入需要换方向再量化。归一化、softmax 等框并未都涂绿，更新主权重的路径还标出了 FP32。</p>
</div>
</div>
</div>
</section>

真用这东西训练，得很小心。我想不少前沿团队都在追求它带来的计算收益。这幅图就画出了刚才说的做法：同一份输入，一条路直接量化，另一条转过来再量化。还得挑出哪些层比较安全，才给它们降精度。这又得靠试。

这些都安排好了，做矩阵乘时，讲者估计可能省下两三成，有的形状还会更多。可不会仅仅因为换成一半的位数，就白得两倍速度。前后那么多量化操作，本身也要花钱。

**同学 · 42:48**　我读到第一层和最后一层都很难量化，您有什么直觉吗？

**Hashimoto**　第一层我没什么好解释。最后一层，我想是因为它直接牵动损失。要是连最后一层也降得很低，就可能既不稳定，损失又明显变大。

### 43:15–44:20　四位能写出的数，一页就摆完了

接下来这张我实在忍不住要放出来，看着太夸张了。讲者把下一步叫作 MXFP4。正负 6 之间，这种表示能写出的所有值，一页就列完了。可有了刚才的经验，我们知道小小一组数还可以配一个比例。在他接着描述的方案里，每个数只占四位，每 16 个数共用一个比例，这个比例本身是 FP8 的 E4M3。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 四位编码表和缩放方案是两件事"><img src="assets/slides/cs336-05-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：页面写有 MXFP4，两列位串分别列出正负数，从零到绝对值 6；底部写每 16 个值配 E4M3。" /></figure>
<span lang="en">Frontiers in low precision · FP4</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）" aria-label="从 44:00 打开原片（新标签页，原站可能有声音）"><time>44:00</time></a></span></div></header>
<div>
<h4 id="p29-title">四位编码表和缩放方案是两件事</h4>
<p>一位符号、两位指数、一位尾数。先不乘比例，能读到的绝对值是 0、0.5、1、1.5、2、3、4、6。两种零编码不代表两个不同实数。底部的分组说明不能由这张编码表推出。</p>
</div>
</div>
</div>
</section>

> **编者校读 · 43:18–43:52**　字幕中途又说了一次 MXFP8，但当前是四位表。更重要的是原页自身也有冲突：MXFP4 通常是 32 个 E2M1 数共享一个 2 的幂；16 个数配 E4M3 是 NVIDIA 对 NVFP4 一维微块的说明，还要配全张量的 FP32 因子。对照[两种格式的分组和实际载荷](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=four-bit)。

已经有论文做过 FP4 训练。至于真正大规模、严肃地把模型这样训成，在上课这个时候，我还没听说过很有把握的例子。我猜下一代可能会往这个方向走。想一想，单个数只能选这么少几档，配在一起竟然还能做有意思的矩阵运算。

<section id="low-qa" tabindex="-1">

### 44:20–46:14　问答：只能给矩阵量化？缩放因子也靠梯度学吗？

**同学**　这只有矩阵才能用，单个标量操作就不行吗？

**Hashimoto**　什么都能量化。比如 ReLU 做完的激活也可以。问题是值不值得。矩阵乘换低精度，吞吐可能提高很多，所以刚才那张训练图里专挑那些矩阵乘。换成别的操作，这一来一回的开销，恐怕常常不划算。

**同学追问**　是因为硬件只有矩阵乘那部分能做这个？还是说不是硬件的限制？

**Hashimoto**　不是只有它才能降精度。别的地方降了，也能少搬数据。只是刚才这些做法里有不少加速支持是实实在在做进硬件里的，收益并不处处一样。

> **画面与缺词**　约 44:10 已经露出第 30 页的工厂图，问答中约 45:00 又回到四位编码表。44:54.290–44:55.510 回答尾部有缺词，不补成某一种特定操作。

**同学 · 45:22**　刚才的理由是对带宽的需求少了。计算这一头也有好处吗？

**Hashimoto**　当然。只看把已经量化好的数乘起来，收益可以近似跟着精度的变化走。但把量化和反量化算回去，好处就被冲淡了。

**同学 · 45:43**　缩放因子得训练吗？

**Hashimoto**　怎么定它取决于实现。不同库的量化、反量化办法可能不一样。叫“训练”有点重。有的扫一遍看最大、最小值，有的看过去一段的统计量，用它们来定刻度。为推理准备时也许会做更细致的拟合。

**同学追问**　所以没有梯度？

**Hashimoto**　准备推理时有可能用到；刚才说的训练做法里不用。

> **编者注 · 46:06–46:13**　这个简短回答针对选缩放因子。不要读成正常推理每次都反传，或量化训练完全不需要模型梯度。

</section>

### 46:14–47:43　问答：结构化稀疏和训练后量化，实际怎么选？

**同学**　结构化稀疏有人做吗？我记得 NVIDIA 支持过。

**Hashimoto**　做过很多。某些有规则的稀疏计算已经有人用得不错。

**同学 · 46:27**　（这一句字幕未辨认。）

**Hashimoto**　对，学校里 Chris Ré 也做过很多不同的结构化矩阵。我的感受是，少做计算带来的好处，和表达能力上的损失，有时一抵就没剩多少。不是说想法不好，而是经验上未必总能兑现。

> **专名未定 · 46:20–46:29**　字幕写成 `MOV’s`，紧随的追问又整句缺失。这里不认定讲者举的是哪种稀疏结构。

**同学 · 46:49（首尾有疑词）**　模型量化谈了这么多年，现在通常怎么做？先用全精度或半精度训练，再蒸馏成一个量化模型，比如让它能在自己的苹果电脑上跑？

**Hashimoto**　往往是几种办法组合。可能先把模型训得大些，再往下量化。有论文专门研究量化的扩展规律，想把这些取舍刻画清楚。现在做得好的方案，我想会把一定程度的量化感知训练、扩大模型和各种训练后量化放在一起。许多地方还没弄明白。我接触的一些工业团队，到现在还在把量化当研究问题做。

## 中间结果，不送回显存行不行？

### 47:43–48:41　仓库没变，工厂翻番，传送带先吃不消

第二个办法与怎么组织程序关系更大，叫**算子融合**。道理简单，可真去看代码，你会惊讶地发现，很多能合在一起做的操作其实还是分开做的。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 多开一间厂房，传送带并没有变宽"><img src="assets/slides/cs336-05-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：两幅手绘图左边都是存储仓库，右边是计算工厂；第二幅多了厂房，来回运输的通道宽度没变。" /></figure>
<span lang="en">Operator fusion · factory and warehouse</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a></span></div></header>
<div>
<h4 id="p30-title">多开一间厂房，传送带并没有变宽</h4>
<p>把仓库想成较远的全局存储。增加计算部件，不会自动增加每秒能送达的原料。接下来看看每道工序之间究竟有没有必要回仓库。</p>
</div>
</div>
</div>
</section>

想象 GPU 是一座工厂，外面有一座存储仓库，中间一条小传送带来来回回。工厂扩大了，传送带却还是原来那条，当然要卡在运输上。再想一下，有很多道工序呢？

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 沿着形状变化，数一数几次出入库"><img src="assets/slides/cs336-05-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：左图每变一次形状就沿箭头回仓库，右图只在开头送入方块、末尾送回成品。" /></figure>
<span lang="en">Naïve and fused kernels</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2900" title="从 48:20 打开原片（新标签页，原站可能有声音）" aria-label="从 48:20 打开原片（新标签页，原站可能有声音）"><time>48:20</time></a></span></div></header>
<div>
<h4 id="p31-title">沿着形状变化，数一数几次出入库</h4>
<p>中间的三角、圆等加工结果仍然要算。右图把连续几步留在厂里，只让第一份输入和最后的输出穿过仓库边界。</p>
</div>
</div>
</div>
</section>

每次把原料运过来，稍微加工一下，再运回去。下道工序又去取，做完再送回。两边的带宽就都花出去了。干吗不让一家大工厂接过原料，一直做到成品再送回？这样只有进来一次、出去一次。融合就是这个意思。

### 48:41–50:13　一行正弦平方加余弦平方，为什么起了五个核？

用 PyTorch 写一个很小的计算，逐个元素算正弦的平方加上余弦的平方。计算图会是什么形状？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 从 x 分两路，最后再相加"><img src="assets/slides/cs336-05-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：左侧是框架的图表示，右侧从 x 分到正弦、余弦，两路各自平方，再汇到加法和输出。" /></figure>
<span lang="en">Example · sines and cosines</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2980" title="从 49:40 打开原片（新标签页，原站可能有声音）" aria-label="从 49:40 打开原片（新标签页，原站可能有声音）"><time>49:40</time></a></span></div></header>
<div>
<h4 id="p32-title">从 x 分两路，最后再相加</h4>
<p>沿着图数算子：两次三角函数，两次平方，一次求和。若每个节点各起一个核，就有五次启动。这个例子讨论怎样执行这张图，不要求编译器认出三角恒等式。</p>
</div>
</div>
</div>
</section>

朴素做法把每个节点当成一家小工厂。正弦算完写出去，平方的时候再读回来；余弦那边也一样；相加还得把两边的结果再读回来。每一次调用都可能带来全局读写。为了这么点事，来回运得很辛苦。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 图被压扁了，算术并没消失"><img src="assets/slides/cs336-05-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：左边红框包住分叉和汇合的多个节点，右边缩成 TorchInductor 生成的一个计算节点。" /></figure>
<span lang="en">Fusion example</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=2990" title="从 49:50 打开原片（新标签页，原站可能有声音）" aria-label="从 49:50 打开原片（新标签页，原站可能有声音）"><time>49:50</time></a></span></div></header>
<div>
<h4 id="p33-title">图被压扁了，算术并没消失</h4>
<p>一个线程得到自己的输入后，可以就地沿两条分支算下去，最后只交一份结果。右边少的是这些中间数组跨核交接的机会。</p>
</div>
</div>
</div>
</section>

另一种做法，写一段 GPU 程序，去全局只读一次，后面都在 SM 里面做，算完一次性写回去。这样贴在一起的五个逐元素操作，一个核就能做。图很简单，能直接压在一起，PyTorch 的编译器，或和 JAX 结合得更紧的编译器，都有机会自动做到。复杂的融合有时还得手工干预，简单的可以先交给编译器。

> **预览回翻**　约 50:00 见到下一页的反传树，50:10 又是融合前后的计算图，50:20 再次看到反传树。这里仍按讲者从融合转到重算的次序读。

### 50:13–51:36　反向要用的数，前向一定得替它存着吗？

第三个办法叫重算。还记得反向传播吗？这张树来自 Percy 的 CS221。前向沿着树往上，把中间的激活记下来；反向沿树往下，要用到前面留的那些数，才能把梯度信号传回去。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 这次不求导，先找哪些量得等到反向"><img src="assets/slides/cs336-05-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：左边计算树从输入到损失，节点边标出前向数值和反向信号，右边区分两遍计算。" /></figure>
<span lang="en">Recomputation and backpropagation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a></span></div></header>
<div>
<h4 id="p34-title">这次不求导，先找哪些量得等到反向</h4>
<p>先假设某个中间结果产生后很久才会再用。如果它不能一直留在快存储里，就要选择：现在送远，还是以后再做一次？</p>
</div>
</div>
</div>
</section>

从数学的角度，关心的是怎样求梯度。这一次换成系统的眼光：要用多少存储，得为了这些数往返几趟？

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 三层 sigmoid 的八笔账"><img src="assets/slides/cs336-05-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：旧前向从 x 经过三次 sigmoid 到 out，另留 s2、s1；旧反向的三个入口是 s2、s1 和 dout，出口是 dx。" /></figure>
<span lang="en">Saving and retrieving activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3050" title="从 50:50 打开原片（新标签页，原站可能有声音）" aria-label="从 50:50 打开原片（新标签页，原站可能有声音）"><time>50:50</time></a></span></div></header>
<div>
<h4 id="p35-title">三层 sigmoid 的八笔账</h4>
<p>按图中划定的边界，前向读 x，写 s2、s1、out；反向读 s2、s1、dout，写 dx。两边各四笔。这张图在数给定计算图的跨界张量，不是在说明任意一串 sigmoid 的完整求导接口。</p>
</div>
</div>
</div>
</section>

看一个最简单的串联：输入 x，做三遍 sigmoid，得到输出。第一步结束留下图里叫 s2 的量，第二步留下 s1。反向要用那两个数，还有输出……说准确点，是输出处传进来的梯度，再往回推到输入的导数。

照图数，前向读一次写三次，反向反过来，读三次写一次。总共八次读写。算的不过是几层 sigmoid，每次搬动摊到的运算很少。

### 51:36–52:52　算力闲着的时候，扔掉结果会怎样？

平常谁会想把刚算好的激活扔掉，再花钱做一遍？现在假设计算非常便宜，运算器还闲着一大半，反倒每次读写都得等。那我也许宁愿用下面这张图。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 反向多画了一串运算，却少了三笔交接"><img src="assets/slides/cs336-05-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：新前向只从 x 到 out；新反向重新引入 x，旁边的蓝色 sigmoid 链就地把所需的值送进反向图，另一个入口为 dout。" /></figure>
<span lang="en">Recompute the activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3130" title="从 52:10 打开原片（新标签页，原站可能有声音）" aria-label="从 52:10 打开原片（新标签页，原站可能有声音）"><time>52:10</time></a></span></div></header>
<div>
<h4 id="p36-title">反向多画了一串运算，却少了三笔交接</h4>
<p>前向读 x、写 out，两笔。反向读 x 和 dout，写 dx，三笔。加起来是原图的 5/8。旧、新图都省略了边界之外的工作，不能由箭头数直接推出耗时比。</p>
</div>
</div>
</div>
</section>

前向照样一层层算，最后的输出不能扔，外面还等着它。中途的那两份就不送出去了。反向拿到上游梯度，再把 x 沿前向走一遍。哪个中间值要用了，就在要用的地方算出来。这样总的访问从八次变成五次。要算的梯度没换，实际却多做了一些计算、省了一些存储访问。

> **编者校读 · 52:12–52:25**　字幕末句把 dx 同时列为读和写。上句明确说从 x 重做前向，图中也从 x、dout 进入、从 dx 出来。按图分清输入输出；如果换一张图还要从外面取 out 或别的量，需要另计。原讲的 5/8 不是对所有自动微分实现的承诺。

以前只想着把梯度求对，可能不会想到这个选择。开始算系统成本，就会主动问哪些地方值得再做一次。

## 一起取，和取来一起用

### 52:52–54:06　我只要第一个数，为什么旁边三个也来了？

第四个技巧有点像硬件冷知识，却意外地重要。芯片外面那一大块全局存储用的是 DRAM。它的组织方式使得数据常常是一串串地交出来的，叫突发传输。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 先看有颜色的地址段，再看存储单元"><img src="assets/slides/cs336-05-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：上面把 0 到 15 分成黄、红、蓝、绿四段；左下是存储阵列和读出放大器的示意。" /></figure>
<span lang="en">Memory coalescing and DRAM</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3220" title="从 53:40 打开原片（新标签页，原站可能有声音）" aria-label="从 53:40 打开原片（新标签页，原站可能有声音）"><time>53:40</time></a></span></div></header>
<div>
<h4 id="p37-title">先看有颜色的地址段，再看存储单元</h4>
<p>上方是个缩小的例子，0、1、2、3 同属黄色一段。为访问其中一个位置已经付出一部分代价，若还能用到同段的其余数据，这笔代价就摊开了。小图不表示真实显卡每段只有四个数。</p>
</div>
</div>
</div>
</section>

我访问第一个位置，得到的不一定只有第一个数。图里前四个数可能一并就能读出来。存储单元是成片排列的，把相应的读出电路激活后，接着取附近几个值，相比开始那一步就很便宜。课堂说“免费”，是指已经为这一段付了代价。譬如一次能带回连续的 128 字节，只要我要的值都落在覆盖的那段里，就能把这次传输用足。

### 54:06–54:59　同一条读指令发出去，所有线程要的东西挨着吗？

把同一时刻发出的读请求排得紧凑，就有机会快得多。这里给它一个名字，叫**合并访存**。课堂先用最理想的图像来解释：一个 warp 要的东西正好装进同一段。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 画四条线，看它们落在几段颜色里"><img src="assets/slides/cs336-05-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：黄色 0–3 和蓝色 8–11 上方各有四个线程的读请求，下方小图提醒访问是在 warp 内发生的。" /></figure>
<span lang="en">Memory coalescing</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a></span></div></header>
<div>
<h4 id="p38-title">画四条线，看它们落在几段颜色里</h4>
<p>图里一组四根箭头是缩小的示意。要数的是同一轮访问碰到的不同对齐段，不是这个线程在整个循环内先后走过多远。真实访问即使需要几段，也仍可能已经充分合并。</p>
</div>
</div>
</div>
</section>

假设有三个线程……不，图里是四个。四个线程都从这一段取，而且刚好把它装的数用完。另一组可以去取另一段。把要一起做的读取安排得靠近，就能利用 DRAM 成组送出数据的特点。

> **不要混两种粒度**　课上用 128 字节帮助想象一批相邻数。按 NVIDIA 对计算能力 6.0 及以上设备的全局访问模型，32 条线程各读一个相邻、对齐的 FP32 数，是四个 32 字节段。DRAM 内部激活、缓存行和 warp 请求段不是同一层。参看[两组错开一个数的读取](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=sector-overlap)。

<section id="dram-qa" tabindex="-1">

### 54:59–55:58　问答：那个 T 形是一次能读走的全部数据吗？

**同学**　为什么访问是这样的形状，像一个 T？

**Hashimoto**　你说哪一个？这个？

**同学**　对，这里。

**Hashimoto**　按我的理解，单元是排成网格的。这里一组放大器选择读哪些位置，激活它、让电压到位要花不少时间。选定这一列以后，再读同一列的几个值，相对就便宜。

**同学追问**　但这个是为了选上面那个红色格子吧？

**Hashimoto**　对。比如我要读这里，先选中……等一下，这幅图也可能是另一个方向。要是已经寻址到这一整行，读这一行的其他值可能就很便宜。不是说整个 T 都白送给你。

> **画面对照**　约 55:00 已看到第 39 页，55:20 和 55:40 又回到第 37 页的存储阵列。讲者在行、列的方向上有迟疑；能确定的是选中某段后可利用相邻传输，不从这次指图推导真实 DRAM 的寻址电路。

</section>

### 55:58–57:51　每条线程都顺着读，合起来为什么还是散的？

你可能会问，Tatsu，干吗讲这些 DRAM 的琐事？想想矩阵。要做矩阵乘法，就得成片取数。看起来都是取一个矩形，有的取法却比别的规整得多。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 横向走的是时间，还是同一拍的线程？"><img src="assets/slides/cs336-05-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：左侧两幅绿图画各线程前进的方向；右边把四乘四矩阵按黄、红、蓝、绿四行摊成一条地址带，并标出两轮加载。" /></figure>
<span lang="en">Coalescing for matrix multiplication</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）" aria-label="从 55:00 打开原片（新标签页，原站可能有声音）"><time>55:00</time></a></span></div></header>
<div>
<h4 id="p39-title">横向走的是时间，还是同一拍的线程？</h4>
<p>在左图，每条线程沿自己的一行走；同一拍却是几条线程各从不同行拿一个数。右下角第一轮的箭头就散在四段里。若让同时行动的线程在同一行各取一列，它们的地址反倒连续。</p>
</div>
</div>
</div>
</section>

记住矩阵是按行放的。看右边的 4 × 4，把第一行黄色放完，才是红色，再后面是另两行。这才是它在内存里真实的一维顺序。

现在派四条线程同时读第一列，下一轮向右挪，读第二列，再往右。第一轮，我要的是这一个、那一个、再那一个……每个各占一段。明明只想取一列，却像是把整条向量，不，是把这个小矩阵对应的段都读过一遍。反过来安排，让同一拍的四个人正好用掉同一段，取一次就够。为什么要操心行主序、列主序和其他布局？差别就在这儿。

> **编者换个问法**　别只背“沿行走不合并”。在某一条加载指令上停表，比较线程 0 和线程 1 的地址，才知道它们隔着一个元素还是一整行。

### 57:51–59:29　一个输入数，要从远处取多少回？

最后一个我留到现在讲，可能也是对性能影响最大的一个：**分块**，也叫 tiling。它比刚才几种办法更彻底地用上了存储层级。把彼此用得着的东西放在一起，切成一块块，搬进共享存储。既然已经搬进来了，就在里面多读几次，尽量多做事。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 从两份输出回头找同一份输入"><img src="assets/slides/cs336-05-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：左边、上边是两个输入，右下是输出；右表按访问次序列出四条线程做的乘法，彩框圈出重复的输入。" /></figure>
<span lang="en">Tiling · repeated reads</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3520" title="从 58:40 打开原片（新标签页，原站可能有声音）" aria-label="从 58:40 打开原片（新标签页，原站可能有声音）"><time>58:40</time></a></span></div></header>
<div>
<h4 id="p40-title">从两份输出回头找同一份输入</h4>
<p>挑第一行的两个输出。它们乘的是右矩阵的不同列，却都要左矩阵同一行。再挑同一列的两个输出，又能找出它们共用的右矩阵元素。各自去远处取，重复就发生了。</p>
</div>
</div>
</div>
</section>

要把左边和上面的矩阵相乘，结果写到右下。看线程沿着这张表往前走：同一项会被读好几次。具体地说，两个 N 阶方阵按最朴素的办法相乘，一个输入元素要用 N 次。比如左上角这个数，为什么要反复回全局存储找它？能不能把需要它的操作凑到一起？矩阵天然就有一种分组法，切成小矩阵，先搬，再在小矩阵上做运算。

### 59:29–61:00　算完左上角的小乘法，为什么还不能交卷？

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 输出块不动，两块输入一起换"><img src="assets/slides/cs336-05-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：示意图把两个四阶输入切成二乘二小块，先用左上两块产生右下输出矩阵的一块部分和，右边列分阶段步骤。" /></figure>
<span lang="en">Tiling · shared memory and phases</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3580" title="从 59:40 打开原片（新标签页，原站可能有声音）" aria-label="从 59:40 打开原片（新标签页，原站可能有声音）"><time>59:40</time></a></span></div></header>
<div>
<h4 id="p41-title">输出块不动，两块输入一起换</h4>
<p>固定输出左上块。第一阶段拿左矩阵左上块和右矩阵左上块；第二阶段左矩阵向右移，右矩阵向下移。右侧第 3 步仍印着 M₀,₀，按左图以元素起点标块，此处应配 M₀,₂ 和 N₂,₀。</p>
</div>
</div>
</div>
</section>

举个极小的算法。每块 2 × 2，先取左矩阵 M 左上角那一块，再取上面矩阵 N 左上角那一块，都放到共享存储里。慢的全局搬运，先付这一次。放进去以后，在近处读写就很快了。

输出这块也先设想留在快存储里。把刚才的两小块乘起来，得到的先叫部分和。这样就能在快存储里来回用很多次，等工作全做完，才把最后的结果写出去。

> **编者补图意**　第一块只覆盖内积的一半，第二块要接着加，不能把前面的和盖掉。实际内核也常让累加值住寄存器。跟着[左上角的 4 如何变成 9](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=tile-sum)走一遍。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 同一个数被用 N 次，不等于远处也读 N 次"><img src="assets/slides/cs336-05-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：左图给 A 画横向块带，右图给 B 画竖向块带，绿色小格指出当前元素，橙色输出块保留部分和。" /></figure>
<span lang="en">Tiling math</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3640" title="从 60:40 打开原片（新标签页，原站可能有声音）" aria-label="从 60:40 打开原片（新标签页，原站可能有声音）"><time>60:40</time></a></span></div></header>
<div>
<h4 id="p42-title">同一个数被用 N 次，不等于远处也读 N 次</h4>
<p>同一输入进入一个目标块后，可为这个方向的 T 个输出服务。假设整除、块之间不共享这份读入，一共有 N/T 组这样的输出；把近处的使用和远处的装入分开数。</p>
</div>
</div>
</div>
</section>

不分块时，每个输入从全局取 N 次。块边长是 T 时，从全局取 N/T 次，每次在块内用 T 次。把 T 取到极端，等于 N，整张矩阵能放进来，那就只用从全局取一次，余下 N 次在共享存储里用。相对原来的输入读取，少到了原先的 T 分之一。能用的快存储越大，能争取的重复利用就越多。

<section id="tile-qa" tabindex="-1">

### 61:00–62:32　问答：显卡装不下时，也可以这么切吗？

**同学**　所以才要这样做，是因为整块都放不进去？

**Hashimoto**　没错。假如有一台特别豪华的加速器，大量存储全用 SRAM，能把矩阵整个放进去，当然可以一直算得很快。可那真贵，非常贵。

**同学 · 61:19（多处缺词）**　如果一块 GPU 也放不下……是不是就在这个层次上也继续拆？

**Hashimoto**　你问的是在加速器之间也像这样分？

**同学**　……跨 GPU 分块……这一个算一块？

**Hashimoto**　对。可以这么想数据并行。比如沿这条轴排的是数据，另一边是权重，沿数据那条轴切，就是一种数据并行；沿别的方向切，可以对应张量并行。很多并行方法从某个角度看都有点像分块。

> **缺词 · 61:26、61:38、61:41**　关于放不下的具体对象和指的是哪一块，字幕不全。这里保留讲者确认的跨设备类比；多设备还得处理通信，不能把显卡之间当成同一块的共享存储。

**同学 · 62:01**　回到前面的例子，能假定 PyTorch 这样的库已经自动做了吗？

**Hashimoto**　通常调用的矩阵乘内核，下面都在做分块。自己设计特别的操作，就得多想一想有没有类似的机会，让取来的数就地复用。就算用 PyTorch，也不是每次都能做得完美。接下来看会在哪儿出问题。

> **画面回看**　约 61:00 出现下一页的边界块，61:50 又看到第 42 页的读数公式。这一段的提问仍接着前面的分块讨论。

</section>

## 解开吞吐图上的三道谜题

### 62:32–63:59　多一列，为什么要多派两个块？

分块很强，也很微妙。假如定下 128 × 128 的块。输出 256 × 256，正好四块。现在只把一个尺寸加一。看，边上多出两个瘦得几乎什么也没装的块。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 这里只改变宽度：四块变六块"><img src="assets/slides/cs336-05-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：左右两图高度均为 256，宽度从 256 变成 257，右边最后一列的两个 128 宽的框各只用一列。" /></figure>
<span lang="en">Tile sizes and utilization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3800" title="从 63:20 打开原片（新标签页，原站可能有声音）" aria-label="从 63:20 打开原片（新标签页，原站可能有声音）"><time>63:20</time></a></span></div></header>
<div>
<h4 id="p43-title">这里只改变宽度：四块变六块</h4>
<p>虚线是分配给整个块的范围，灰色才是有用输出。宽度超过 256 后，每排需要第三块。全高仍是两排，因而共有六块。若高也变成 257，才会有三排、九块。</p>
</div>
</div>
</div>
</section>

这时选块大小就不是越大越好了。得在省带宽和留下一大片没事干的区域之间权衡。合并访存做得怎样、硬件有多少共享存储、手里的矩阵到底多大，都在影响最后应该用哪一种块。

用过 PyTorch 的同学见过 `max-autotune` 这个编译选项吗？打开以后可能感觉接下来一刻钟它没完没了地跑测试。其实它在为你的形状试许多不同的候选，其中就有不同的分块，看看谁更快。花这笔代价去挑，有时真能带来不小的收益。一刻钟是讲者的体验，不是这个选项固定的运行时间。

### 63:59–65:11　行首往旁边错一格，为什么整块都难读了？

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 黑框相同，四条色带却不再对齐"><img src="assets/slides/cs336-05-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：左图四条色带在同一竖线起头，一个黑框整齐盖住；右图行首逐行错开，两个框有画斜线的空角。" /></figure>
<span lang="en">Memory alignment</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3850" title="从 64:10 打开原片（新标签页，原站可能有声音）" aria-label="从 64:10 打开原片（新标签页，原站可能有声音）"><time>64:10</time></a></span></div></header>
<div>
<h4 id="p44-title">黑框相同，四条色带却不再对齐</h4>
<p>同一个矩形放到一维存储上，下一行从哪儿开始取决于实际行距。右图有的行横跨两个传输段，斜线处跟着取到却用不上。补的是存储布局，不一定要给问题本身加新答案。</p>
</div>
</div>
</div>
</section>

还有一个和合并有关的麻烦。假设一段正好和我要读的小块一样宽，蓝色这一行也正好对齐。读四行，各读一段，整个小块就拿到了。

现在矩阵的尺寸偏了一格，下一行的起点跟着往旁边挪。原来整齐的蓝框跑到这儿，几行的边变得参差不齐。想一次正好装进一段，办不到了。按这张图的说法，拿一块的数据得碰到两块的范围。于是有人用填充把行距调齐，让段的边界和小块重新对上。具体多取几段，得逐行看地址，不能一律算成两倍。

### 65:11–66:16　把词表从 50,257 补成 50,304，为什么可能更快？

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 多算 47 个位置，换了一条内核路径"><img src="assets/slides/cs336-05-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：一条关于 nanoGPT 的帖子说把词表从 50,257 补到 50,304，报告约四分之一的提速，并提到另一个内核路径。" /></figure>
<span lang="en">Understanding a matrix mystery</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a></span></div></header>
<div>
<h4 id="p45-title">多算 47 个位置，换了一条内核路径</h4>
<p>50,304 是 64 的倍数。帖子特别提到无用维度也会被计算，但走到占用情况不同的实现。它给了一个性能现象，不是单凭一个数字就能确定快在访存哪一级。</p>
</div>
</div>
</div>
</section>

我很喜欢这件看起来很奇怪的事。Andrej Karpathy 做 nanoGPT 提速实验，说把词表这样一补，竟然快了约 25%。为了跑快还要多算一点，听起来别扭。可想起刚才那张图，补齐之后可能刚好让行列落在好读的位置上，就不那么奇怪了。

**同学 · 65:45**　通常应该记住哪种块大小？

**Hashimoto**　除非自己写核，一般不必直接替底层挑块。不过你能选矩阵尺寸。希望它和分块相配，能整除最好。稍后还会说，常见的起点是 2 的幂，或者至少容易被 32 整除的大小。

> **回翻与限定**　约 65:20 是帖子，65:40 又见行首错位图，65:50 回到帖子。这里谈的是经验和可能机制，不是复现。给词表补位置还得保证这些位置不参加原任务的概率归一化；能否用某个计算单元还与库版本、数据类型有关。

### 66:16–67:42　先解释总趋势，再按整除关系给点上色

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 先从左下角往右上角读"><img src="assets/slides/cs336-05-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：开头的方阵吞吐图再次出现，左下上升处、上下分层处和局部锯齿都被不同颜色标记。" /></figure>
<span lang="en">Matrix mystery</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a></span></div></header>
<div>
<h4 id="p46-title">先从左下角往右上角读</h4>
<p>左端先看总的坡度。边长增大时，一次搬进来的输入能参与更多乘加，有机会把计算单元喂饱。这个解释还不够分开同一边长附近的几条带。</p>
</div>
</div>
</div>
</section>

现在差不多能把这张图拆开看了。每次取数据得有足够的工作，才能把运算器用满。这就是刚才的运算强度和屋顶线，解释了往右上的整体趋势。第一个问题解决了。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 相近的尺寸，按整除关系分层"><img src="assets/slides/cs336-05-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：左边给不同整除条件的方阵吞吐点上色，右边重新画出对齐和错位的两种布局。" /></figure>
<span lang="en">Part 1 · tiling and alignment</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4000" title="从 66:40 打开原片（新标签页，原站可能有声音）" aria-label="从 66:40 打开原片（新标签页，原站可能有声音）"><time>66:40</time></a></span></div></header>
<div>
<h4 id="p47-title">相近的尺寸，按整除关系分层</h4>
<p>先比较最下面蓝色和橙色的带，再看上面几组点。图例用 K 标被考察的除数，这里不要把它误当成一条单独变化的矩阵内积轴。横轴是两个方阵共同的边长。</p>
</div>
</div>
</div>
</section>

接着看分块。把矩阵维度按整除情况着色，蓝色那些连偶数都不是，橙色到 2，接着看 8、16、32。只能对上很小倍数的那几组，吞吐很差。倍数足够大以后，惩罚就很小了。比如这一组实验里，16 和 32 已经差不太多。

不是 2 的幂有魔法。讲者给的解释是，到了这样的对齐程度，内存成段送出的数据就比较容易用足，整块读进来也能更好地合并。至于具体哪一个倍数够，不能离开这张图的条件来定。

### 67:42–69:20　还剩下一排排突然下降的齿，发生了什么？

现在沿橙线往右看。即使在同一层里，也不时会掉下去一截。我只是做两个矩阵相乘，增加一个维度，怎么就能把吞吐砍掉这么多？能把前面学的东西都拿来解这道题，我觉得特别有趣。Percy 把它叫作 GPU 冷知识，他大概很讨厌这道题，我特别喜欢。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 98 个块能一次排下，120 个呢？"><img src="assets/slides/cs336-05-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：左边是 1536 到 2048 附近的局部低谷，右边以 256 乘 128 的输出块把 1792、1793 两种边长分别分成 98 和 120 块。" /></figure>
<span lang="en">Part 2 · wave quantization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4130" title="从 68:50 打开原片（新标签页，原站可能有声音）" aria-label="从 68:50 打开原片（新标签页，原站可能有声音）"><time>68:50</time></a></span></div></header>
<div>
<h4 id="p48-title">98 个块能一次排下，120 个呢？</h4>
<p>先固定块形状。边长 1792 时是 7 排、每排 14 块；增加到 1793，两个方向都多出一组，变成 8 排、每排 15 块。按本例一次放 108 块，剩下的 12 块要等位置。</p>
</div>
</div>
</div>
</section>

掉得最厉害的一处就在 1792 到 1793 之间。我们用的是 256 × 128 的输出块。原来 98 块；边长一加，两边需要的块数各多一，总共成了 120 块。多二十来块当然吃亏，但只凭这点，还解释不了这么深的一道沟。

A100 在这个例子里有 108 个 SM。98 块可以一起上，120 块却塞不进去。先做完 108 块，还有 12 块呢？也得做完才算交卷。这一小批在跑的时候，其他大部分位置都闲着。尺寸只动了一格，最后却可能要再等一整轮。这就是**波次量化**。

> **编者注 · 68:12–69:20**　字幕末段也说成把 tile 加一；按公式，变的是矩阵边长，块形状没有变。还假设这种块每个 SM 只能同时放一个、耗时相近。调度器有空位即可补进新块，并非真实设备每一轮都要等大家过一道全局屏障。见[换一个驻留上限再试](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=tail-wave)。约 67:50 又看到上一页的分色图，68:00 已回到本页。

### 69:20–70:05　哪几件事只是在用别的资源换存储？

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 把五个访存办法重新分成三组"><img src="assets/slides/cs336-05-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：左侧按少访问、放近处和用别的资源交换分组；右侧分别配地址段、矩阵块与重算图。" /></figure>
<span lang="en">Making ML workloads fast · recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4210" title="从 70:10 打开原片（新标签页，原站可能有声音）" aria-label="从 70:10 打开原片（新标签页，原站可能有声音）"><time>70:10</time></a></span></div></header>
<div>
<h4 id="p49-title">把五个访存办法重新分成三组</h4>
<p>合并让一批请求少带无用数据，融合少交接中间值；分块让取来的值在近处多用。数字变短会牺牲表示能力，重算会多花算术。控制分歧没有列在这一页的存储分类里。</p>
</div>
</div>
</div>
</section>

第二段讲完了。怎样让机器学习任务在 GPU 上跑快？说来说去，很多都是存储。能少读就少读：把读合并，把能一起做的操作融合。非读不可呢？搬到共享存储里，分块，尽可能多用几回。再不然，手里的别的资源能不能拿来换？量化和重算就是这类办法。最后一段之前，还有什么问题？

<section id="end-qa" tabindex="-1">

### 70:05–71:52　问答：全换 SRAM、凑到 64、108 个 SM 和晶圆级芯片

**同学 · 70:09**　干脆把 SRAM 做大，去掉 DRAM 呢？

**Hashimoto**　很贵。两个原因：造 SRAM 本身就贵；还得放在很近的地方，信号传播也很难处理。再加第三个，SRAM 和 DRAM 保存一个值的机制不同。SRAM 为了保持状态得一直供电，铺得很大，能耗也值得担心。要看总持有成本，不能只看峰值。最好把它用到真的需要的地方。

**同学 · 70:44**　前面说到 32。如果按 64 一组，还会继续变快吗？

**Hashimoto**　你是说把倍数再往上提还有没有好处？就刚才那个原因说，通常不用。只要段边界已经对得上，整除性质就满足了。还有其他原因可能让更大的倍数受益，但不是刚才这一条。

**同学 · 71:08**　怎么偏偏是 108？

**Hashimoto**　那就是这块卡的 SM 数。至于为什么设计成这个数，你得去问 Jensen，我可没有答案。

**同学 · 71:15**　回到硬件，您研究过 GPU 和 Cerebras 的晶圆级引擎有什么区别吗？

**Hashimoto**　在座有人比我懂得多。上节课后我们聊过，把程序编译到那么大一整片上有多难，还会碰到各种干扰之类的麻烦。这方面我不熟悉，我想它比我们今天这套问题复杂多了。

> **字幕界限 · 71:37–71:49**　这里出现 `wave interference` 一语，讲者没有继续说明物理机制，也没有给出两类设备的跑分。它不是刚才按块数算出的尾波。

</section>

## 把几种办法放进同一段注意力

### 71:52–73:05　能不能从朴素实现走到一个融合的核？

最后来做件有意思的事。关于 GPU 已经讲了不少，能不能把它们合起来，读懂一个看起来很高级、又很重要的结果？我想到的就是 FlashAttention。这些年注意力计算的一大进步，在这里靠的是系统工作。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 先看中间的表：运算多了一点，时间却短了"><img src="assets/slides/cs336-05-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：左侧把分开的 PyTorch 操作与融合核作比较；中表并列运算量、HBM 读写和时间；右侧是块大小的影响。" /></figure>
<span lang="en">Putting it together · FlashAttention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4350" title="从 72:30 打开原片（新标签页，原站可能有声音）" aria-label="从 72:30 打开原片（新标签页，原站可能有声音）"><time>72:30</time></a></span></div></header>
<div>
<h4 id="p50-title">先看中间的表：运算多了一点，时间却短了</h4>
<p>原页转引的一组对照里，运算量从 66.6 到 75.2 GFLOP，HBM 读写从 40.3 到 4.4 GB，时间从 41.7 到 7.3 毫秒。左边的柱和中表各有自己的实验口径，不要拿一边的高度给另一边算倍数。</p>
</div>
</div>
</div>
</section>

从一个朴素的 PyTorch 计算，走到一个安排得很巧的融合核，延迟能变得很不一样。前面也见过，省下内存就有机会做更大的注意力。往这张图中间看，很大一部分差别来自和 HBM 之间搬了多少数据。

论文说做了什么？分块，重算。再安排好二者，减少为精确注意力发生的高带宽内存访问。前面刚把这两件事讲完，现在就来看它们落在什么地方。

> **编者限定**　课件引文说的是特定存储模型里的访问复杂度，不是在说稠密注意力需要的配对次数变成了线性。原始算法、论文版本及实验口径见[第 6 讲课程资料](#/c/stanford-cs336-2026/lec/lec06?v=materials)。

### 73:05–74:15　两次矩阵乘之间，夹着什么不能各块单干的操作？

先回想一下注意力里有什么。K、Q、V。拿查询和键做一次矩阵乘，到最后再跟值做矩阵乘，中间夹着一个 softmax。我们要处理的就是这些。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 从左到右区分投影、打分和汇总"><img src="assets/slides/cs336-05-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：上半部把查询、键投影相乘形成各头的分数矩阵，下半部先做 softmax，再用结果加权值，最后还有混合投影。" /></figure>
<span lang="en">Attention computation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4390" title="从 73:10 打开原片（新标签页，原站可能有声音）" aria-label="从 73:10 打开原片（新标签页，原站可能有声音）"><time>73:10</time></a></span></div></header>
<div>
<h4 id="p51-title">从左到右区分投影、打分和汇总</h4>
<p>图中能看到三组输入投影，还能看到多个头。若 Q、K、V 已经给好，注意力核心只有查询乘键的转置、概率乘值这两次矩阵乘。投影和末端混合要另外记账。</p>
</div>
</div>
</div>
</section>

> **计数校读 · 73:05–73:24**　讲者先逐项说出前后两次，又概括成“三次矩阵乘加一次 softmax”，页顶也是三次。这里保留两种说法的差别，不用 Q、K、V 有三个字母来数核心乘法。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 把两边的矩阵切小，中间怎么办？"><img src="assets/slides/cs336-05-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：左边三角图列出存储层级，右边以不同循环搬入键值块和查询块，在片上算局部结果。" /></figure>
<span lang="en">Tiling the matrix products</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4420" title="从 73:40 打开原片（新标签页，原站可能有声音）" aria-label="从 73:40 打开原片（新标签页，原站可能有声音）"><time>73:40</time></a></span></div></header>
<div>
<h4 id="p52-title">把两边的矩阵切小，中间怎么办？</h4>
<p>只看矩阵乘，可以按块读取、计算、累加。问题是同一行的分数散落在不同块里，左边那块还不知道右边有多大的数。</p>
</div>
</div>
</div>
</section>

遇到矩阵乘现在会办了。看论文第一幅图，Q 和 K 切开，一块块拿来相乘，算完再写出去。这一半一点也不陌生。真正让人犯难的，做作业时也会碰到，是中间有个全局的 softmax。它把不同块拴在一起。说得精确些，是同一查询行里各个键块要共享一套归一化。不能各块随手分完一份概率，就说算好了。

### 74:15–75:37　后面来了更大的数，前面的和还算数吗？

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 旧的和要换到新的刻度上"><img src="assets/slides/cs336-05-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：左侧稳定 softmax 分开求最大值与指数和，右侧在循环中同时更新最大值和归一化分母，最后才得到各项比例。" /></figure>
<span lang="en">Incremental softmax</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></span></div></header>
<div>
<h4 id="p53-title">旧的和要换到新的刻度上</h4>
<p>比较右侧更新分母的那一行：旧和前面多了一个因子。最高分没变，因子就是一；最高分变大，就把旧和缩到新的基准上，再添入当前贡献。最后一段循环仍使用最终的分母。</p>
</div>
</div>
</div>
</section>

普通做法大家都见过。为了数值稳定，需要用到整行的最大值，算出各项指数，再用总和归一化。换成边走边记呢？走到某个位置，先记住到目前为止最大的数，还记一个累计的指数和。看到更大的数，就把最大值换掉。唯一要多操心的是，先前的累计值是照旧的最大值算的，换了基准也得把那份贡献校正过来。

除了这一处，就是一路往总和里加。最后再除以累计出来的分母。既然能逐项做，就能逐块做。眼下这块不必等其余块都看完，先把能算的部分算好，留下中间状态，必要时写回，再去拿下一块。原先好像所有东西都得凑在一起，现在可以拆开了。

> **编者校读 · 74:15–74:28**　讲述中先说到指数，再提减最大值。实际稳定求值的次序按左图：先从分数减去最大值，再取指数。所谓“当前块算完”，指可供合并的部分结果，不是整行最终的概率。

### 75:37–77:16　看虚线框：哪几件事在近处接着做？

这张图我记得来自 FlashAttention 第二版，还是第三版？我想是第二版。我喜欢它把分块的位置画了出来。虚线框表示在片上 SRAM 里分块做的工作，蓝色的框表示放在大容量 HBM 里的东西。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 旧块已经乘过 V，分母变了怎么办？"><img src="assets/slides/cs336-05-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：查询在左，两组键在上方；虚线框里算分数和指数，右边两块值连到同一个输出，箭头指向旧结果的重缩放。" /></figure>
<span lang="en">A tiled forward pass</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4580" title="从 76:20 打开原片（新标签页，原站可能有声音）" aria-label="从 76:20 打开原片（新标签页，原站可能有声音）"><time>76:20</time></a></span></div></header>
<div>
<h4 id="p54-title">旧块已经乘过 V，分母变了怎么办？</h4>
<p>看最右边第二行，新的分母不仅作用于刚来的值块，也要调整前一块的贡献。图下注为 Dao 2023。这里在画分母的合并，第 53 页的最大值校正是稳定计算时还要满足的条件。</p>
</div>
</div>
</div>
</section>

拿 Q 和 K 做局部内积，结果就在 SRAM，先别送走。接着算指数，在同一块里更新刚才那个运行中的归一化状态。再换下一块，做同样的事。跨块需要保留的累计量很小，可以放共享存储、寄存器或别的合适位置。

有了各块指数的贡献和归一化量，就能和 V 分块相乘，累加起来，最后处理除法。把这些步骤尽量接着做，避免中途来回搬，这一部分叫融合。从外头看是一整个注意力操作，里面可以分成一小块一小块地走。

反向今天不讲推导，只说它也用到重算。要是把前向的大块激活都存下来，仍有一份随长度平方增长的东西要保存。与其把这张大表留下，不如反向需要时按块重做。这样，最后一件工具也用上了。

### 77:16–78:34　别把 32 当成咒语

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 把专用算力、存储差距和算法放到一起"><img src="assets/slides/cs336-05-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：右侧由上到下依次是矩阵与非矩阵峰值、算力与带宽趋势，以及分块注意力的路径。" /></figure>
<span lang="en">Lecture recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_05.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=izZba4UA7iY&amp;t=4650" title="从 77:30 打开原片（新标签页，原站可能有声音）" aria-label="从 77:30 打开原片（新标签页，原站可能有声音）"><time>77:30</time></a></span></div></header>
<div>
<h4 id="p55-title">把专用算力、存储差距和算法放到一起</h4>
<p>上面问哪种运算做得最快，中间问数据供不供得上，下面问怎样安排计算，让不得不搬的数据值得这一趟。三幅图分别对应硬件、瓶颈和算法。</p>
</div>
</div>
</div>
</section>

刚才那些办法现在都看过实际用途了。许多高效实现归根到底就在做这些事。硬件，特别是 GPU，支撑了我们能拿到的计算规模。要明白为什么做某个选择，有时候真得一直往下追到底层。

我不希望你们只学会一件事：听说要用 32 的倍数，回去就什么矩阵都凑成 32 的倍数。我希望你知道为什么这么做。今天的计算能力怎样增长，决定了我们得认真考虑矩阵乘；它能让每次搬运支撑很多算术。计算和存储之间的差距，又迫使我们仔细想数据怎么走。

像 FlashAttention 这样的实现很漂亮。架构研究里也有人从硬件特点出发做设计。以后要把系统做快，连选模型架构这一步，都得认真对待机器会怎样执行它。谢谢。

**78:31–78:34**　掌声。

## 这些时间能确认到哪一步？

小节按本片英文字幕的语义转折划分，起点截到整秒，下一节起点作为上一节终点，最后一节到末条字幕结束。中间可能有短停顿。下面单列片头、片尾和所有超过两秒的内部无字幕区间。没有字幕不等于静音，也不表示课件刚好翻到了下一页。

| 无字幕区间 | 附近内容 |
| --- | --- |
| 00:00.000–00:05.120 | 第一句之前 |
| 10:19.080–10:21.820 | 从计算部件转向存储 |
| 13:15.060–13:18.800 | L1 与共享存储问答后 |
| 20:20.780–20:23.600 | 部件尺寸问题之后 |
| 28:08.980–28:11.510 | L1 差别的追问之间 |
| 36:16.430–36:18.990 | 算术强度自纠后 |
| 37:49.040–37:51.547 | 从混合精度转到 FP8 |
| 55:55.350–55:58.255 | T 形图问答后 |
| 63:16.060–63:18.980 | 边界块与选块大小之间 |
| 78:34.210–78:39.000 | 掌声字幕结束之后 |

<details>
<summary>回查九条含不可辨标记的字幕</summary>

每行给的是整条字幕的起止，不声称这几秒全都听不清。能从文字确认的追问和回答已按顺序保留，缺掉的问题不从回答反推。

| 编号 | 字幕起止 | 话题 |
| --- | --- | --- |
| 304 | 12:54.720–12:58.380 | 共享存储与 L1 的提问开头 |
| 477 | 20:11.860–20:14.000 | 比较 GPU 与 TPU 时的部件名 |
| 679 | 28:11.510–28:13.910 | 距离与延迟追问的起句 |
| 1090 | 44:54.290–44:55.510 | 量化开销针对什么的句尾 |
| 1136 | 46:27.110–46:29.370 | 结构化稀疏问答中整句未辨 |
| 1153 | 47:06.860–47:08.460 | 训练或推理量化问题的句尾 |
| 1505 | 61:26.302–61:28.070 | 一块设备里放不下的具体对象 |
| 1510 | 61:38.630–61:41.390 | 跨设备切块的半句 |
| 1511 | 61:41.390–61:42.948 | 所指的那一块 |

</details>

## 来源与使用说明

- **课程与录像**　Tatsunori Hashimoto，Stanford CS336，Spring 2026，[官方课表](https://cs336.stanford.edu/)第 5 讲，2026 年 4 月 13 日。Stanford Online 于 4 月 20 日上传 *Lecture 5: GPUs, TPUs*（izZba4UA7iY，78:39）。按 1,925 条 en-US 字幕逐段译述，合并重复语气，保留当场纠正和未定词；平台归类为非自动字幕，不是逐句核音。
- **课件**　[学校 PDF](https://cs336.stanford.edu/lectures/lecture_05.pdf) 共 55 个物理页，与[课程仓库固定版](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_05.pdf)逐字节相同。固定版是 2026 年 9 月 12 日的学期后快照，不能据此认定录制当日完全一样。页内引用的博客、论文、图表归各自作者，具体署名和链接见课件。图下中文说明及标明的校读是编者补充。
- **预览**　按原站公开的 320 × 180 预览序列每 10 秒抽样。每页所标的都是可辨认的一次代表性画面，有些是教室投影，有些是课件全屏。第 2 页有渐次出现的内容，问答时多处回翻。原页只列一次；原件图不是录像截图，预览时间也不是第一次出现或切换的精确时刻。
- **补充核对**　[本讲课程资料](#/c/stanford-cs336-2026/lec/lec05?v=materials)列有 CUDA 13.5 文档的适用条件、NVIDIA 对低精度格式的定义及 TPU 的代际差别。这些用来校读课堂，不属于原讲逐字内容。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。中文讲述与图下说明由本站整理，未转载英文字幕。
