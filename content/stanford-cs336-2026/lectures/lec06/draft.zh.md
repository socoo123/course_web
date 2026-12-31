---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 6 · 2026-04-15
video: Stanford Online · Kernels, Triton, XLA · xnDHaNUvHBg · 86:41
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 按 1,552 条 en-US 字幕逐段整理；讲述据字幕，画面用官方十秒预览定位，另附课堂原片截图。未核音。讲义采用 9 月 12 日修订版，计时和带宽与课上分列。
---

# 写 GPU 程序，究竟该想线程，还是想数据？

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

## 线程各干各的，为什么还要分组？

### 00:05–03:18　先把 GPU 画成一近一远两部分

欢迎回来。周一 Tatsu 已经讲了 GPU 是怎样的机器，估计性能时该想哪些事，又有哪些地方不太合直觉。今天接着往下走，钻到代码里看。一方面要动手写 Triton 内核，另一方面要量时间，还要知道时间花在了哪里。

<section class="lecture-slide rag-ppt" id="hardware" aria-labelledby="hardware-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hardware-trace" title="Trace 6 · 围绕计算单元看存储"><img src="assets/trace/cs336-06-s006.webp" width="1189" height="933" alt="讲义原图：围绕计算单元看存储。左边每个 SM 上都有自己的一小块寄存器和 L1／共享内存。往下看，L2 属于整颗芯片。右边的大方框是 HBM。左图只画了八个 SM 示意，不是下面三款卡的实际数量。" /></figure>
<span lang="en">GPU · SM and HBM</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=6" title="打开斯坦福讲义的第 6 号事件（新标签页）">Trace 6 · L41</a><span>讲述 00:30 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=40" title="从 00:40 打开原片（新标签页，原站可能有声音）" aria-label="从 00:40 打开原片（新标签页，原站可能有声音）"><time>00:40</time></a></span></div></header>
<div>
<h4 id="hardware-title">围绕计算单元看存储</h4>
<p>左边每个 SM 上都有自己的一小块寄存器和 L1／共享内存。往下看，L2 属于整颗芯片。右边的大方框是 HBM。左图只画了八个 SM 示意，不是下面三款卡的实际数量。</p>
</div>
</div>
</div>
</section>

> **怎样对照**　小节起止和图下「讲述」指英文字幕中的话题；「预览」指录像里看见相应内容的一次抽样，不是精确翻页时刻。点 Trace 号打开官网讲义，L 后面是对应源码行。标有 Trace 的图是讲义原图或按代码、输出重排的选段；标有「课堂截图」的图保留了原片当时的屏幕。讲义经课后修订，不能拿现在的高亮行和计时替换当时的话。

先看一个刻意简化的图。这里是内存，另一边才是实际做计算的芯片。上次也谈到 CPU，还有 AMD 等厂商；今天收窄到 NVIDIA 的 GPU。把 A100、H100、B200 三代排成一行，有些数量级一直没大变。比如每片有多少个流式多处理器，简称 SM？一百来个，粗看就在一百到两百之间。

把眼光挪进一个 SM。以 B200 为例，寄存器有六万五千个左右，合起来每个 SM 约 256 KB。再往外一点有一级缓存和共享内存。它们用的是同一处片上资源；共享内存这部分可以由程序显式安排，一级缓存不由你逐个地址支配。容量也和刚才差不多。二级缓存要大些，注意，从这里起说的是整片共有，不能再给每个 SM 都算一份。最后才是容量很大的高带宽内存 HBM。换几代卡，看得出这部分容量涨得很明显。

<section class="lecture-slide rag-ppt" id="bandwidth" aria-labelledby="bandwidth-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bandwidth-trace" title="Trace 20 · 容量表和带宽表要反着读"><img src="assets/trace/cs336-06-s020.webp" width="1601" height="815" alt="事件局部：容量表和带宽表要反着读。图表按 9 月 12 日修订版列出。B200 的 L1／共享内存、L2 两格估计值由约 19、9 改成了约 40、17 TB/s，并加注「粗略估计」。下方 02:50 的截图保留了课堂版表格。讲者此处明确念出的是 HBM 的 8 TB/s。" /></figure>
<span lang="en">Memory bandwidth</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=20" title="打开斯坦福讲义的第 20 号事件（新标签页）">Trace 20 · L56</a><span>讲述 02:28 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a></span></div></header>
<div>
<h4 id="bandwidth-title">容量表和带宽表要反着读</h4>
<p>图表按 9 月 12 日修订版列出。B200 的 L1／共享内存、L2 两格估计值由约 19、9 改成了约 40、17 TB/s，并加注「粗略估计」。下方 02:50 的截图保留了课堂版表格。讲者此处明确念出的是 HBM 的 8 TB/s。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="bandwidth-live" aria-labelledby="bandwidth-live-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bandwidth-live-original" title="课堂截图 · 02:50 · 先看 B200 列，再确认是哪一层带宽"><img src="assets/screen/cs336-06-t0170.webp" width="1920" height="1080" alt="02:50 课堂截图：先看 B200 列，再确认是哪一层带宽。课堂投影中，B200 的 L1／共享内存、L2 两行分别约为 19、9 TB/s。最下方黄色行才是 HBM：A100、H100、B200 依次为 2、3.35、8 TB/s。上图课后修订的是前两行的估计，不是黄色这一行。" /></figure>
<span>先看 B200 列，再确认是哪一层带宽</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a></div></header>
<div>
<h4 id="bandwidth-live-title">先看 B200 列，再确认是哪一层带宽</h4>
<p>课堂投影中，B200 的 L1／共享内存、L2 两行分别约为 19、9 TB/s。最下方黄色行才是 HBM：A100、H100、B200 依次为 2、3.35、8 TB/s。上图课后修订的是前两行的估计，不是黄色这一行。</p>
</div>
</div>
</div>
</section>

换一个量，问一秒能取多少，次序大致倒过来了。寄存器极快，L1 次之，再到 L2，这几层里 HBM 最慢。说它慢，可是一秒八万亿字节，放到别的场合一点也不慢！记住这个矛盾就好：远处够大，但慢；SM 就近能拿到的东西很快，可惜放不下多少。后面的程序都是在这种环境里做取舍。

### 03:18–07:16　只发一大群独立线程，够不够？

<section class="lecture-slide rag-ppt" id="grid" aria-labelledby="grid-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="grid-trace" title="Trace 23 · 箭头、白框、外边框"><img src="assets/trace/cs336-06-s023.webp" width="1048" height="583" alt="讲义原图：箭头、白框、外边框。一个小箭头代表一个线程。白框里的线程同属一个线程块，也叫 CTA；一圈绿色边框把所有块组成网格。启动网格不等于所有箭头在同一时刻都拿到了硬件。" /></figure>
<span lang="en">Grid · CTA · thread</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=23" title="打开斯坦福讲义的第 23 号事件（新标签页）">Trace 23 · L60</a><span>讲述 03:24 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=220" title="从 03:40 打开原片（新标签页，原站可能有声音）" aria-label="从 03:40 打开原片（新标签页，原站可能有声音）"><time>03:40</time></a></span></div></header>
<div>
<h4 id="grid-title">箭头、白框、外边框</h4>
<p>一个小箭头代表一个线程。白框里的线程同属一个线程块，也叫 CTA；一圈绿色边框把所有块组成网格。启动网格不等于所有箭头在同一时刻都拿到了硬件。</p>
</div>
</div>
</div>
</section>

怎样给它编程？想象每根箭头执行一小段代码，管数据中的一小份。箭头组成线程块，线程块又组成 grid。启动一个 kernel，就是把这样一个网格交给机器，让这些工作并行进行。

这幅图省去了不少东西。H100 和 B200 还能把多个线程块组成 cluster，让它们使用分布式共享内存。B200 又有供 Tensor Core 使用的张量内存，可以粗略放在寄存器和共享内存之间理解。有些细节，在今天这一层写法里并不直接露出来。入门先不往这些岔路走。

现在可以问：何必多出中间这一层？直接发一大堆线程，一人拿一项不行吗？如果做 GELU 这样的逐元素激活，当然自然。把编号从 0 排到最后，线程拿了编号就能算自己的函数值，用不上别人那一项。

<section class="lecture-slide rag-ppt" id="share" aria-labelledby="share-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="share-trace" title="Trace 33 · 算一个格与合算一组格"><img src="assets/trace/cs336-06-s033.webp" width="1582" height="647" alt="事件局部：算一个格与合算一组格。若每个输出都各自去远处取数，算得出，却可能为同一份输入付很多次搬运费。块给了这组线程一个能就近交换和共用数据的范围。" /></figure>
<span lang="en">Why thread blocks?</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=33" title="打开斯坦福讲义的第 33 号事件（新标签页）">Trace 33 · L72</a><span>讲述 05:05 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=350" title="从 05:50 打开原片（新标签页，原站可能有声音）" aria-label="从 05:50 打开原片（新标签页，原站可能有声音）"><time>05:50</time></a></span></div></header>
<div>
<h4 id="share-title">算一个格与合算一组格</h4>
<p>若每个输出都各自去远处取数，算得出，却可能为同一份输入付很多次搬运费。块给了这组线程一个能就近交换和共用数据的范围。</p>
</div>
</div>
</div>
</section>

但遇到 softmax 或矩阵乘，线程就有相互传递信息的需要。也不是说原来的想法一定算不出来。等会儿看矩阵乘，可以给每个结果格派一个人，缺什么就去 HBM 拿，算完再写回去。愿意付这个代价就行。麻烦在于刚才说的：那是很慢的一层。

更好的办法是使用 SM 本地的共享内存。需要一起访问它的线程，正好放在一个块里。所以一个块会被调度到一个 SM 上。这里我把 streaming 说岔了，是 streaming multiprocessor。它从 HBM 取一批数据，处理中线程可能要借共享内存交换东西，最后才把结果送出去。后面讲的分块，关键就在这里。

Triton 会让你从一开始就按块想问题。习惯以前容易惦记每一根箭头；习惯以后，这种想法反倒省事。到这里，程序员眼里的世界很简单：线程、块、网格。

## 代码说明了答案，却没说明要等多久

### 07:16–11:13　同一个块里面，还有 32 人一组的执行单位

把程序写出来本身并不神秘。规定有哪些线程块、每个块或每个线程算什么，就像写 Python 那样。如果只要求结果正确，这种抽象已经很有用了。复杂的是，拿完全相同的一份计算交给实际硬件，速度会非常敏感。我们费劲研究 GPU、专门写内核，本来就是为了把性能挤出来。下面举五个方面的例子，有些上节课已经见过。

<section class="lecture-slide rag-ppt" id="warp" aria-labelledby="warp-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="warp-trace" title="Trace 44 · 一条横排在中间断开"><img src="assets/trace/cs336-06-s044.webp" width="1639" height="535" alt="事件局部：一条横排在中间断开。左边 32 个 T 是一个 warp，右边 32 个是另一个。它们同属一个块。是否在源程序里写出 warp，并不改变这层分组。" /></figure>
<span lang="en">64 threads · 2 warps</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=44" title="打开斯坦福讲义的第 44 号事件（新标签页）">Trace 44 · L86</a><span>讲述 08:47 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=570" title="从 09:30 打开原片（新标签页，原站可能有声音）" aria-label="从 09:30 打开原片（新标签页，原站可能有声音）"><time>09:30</time></a></span></div></header>
<div>
<h4 id="warp-title">一条横排在中间断开</h4>
<p>左边 32 个 T 是一个 warp，右边 32 个是另一个。它们同属一个块。是否在源程序里写出 warp，并不改变这层分组。</p>
</div>
</div>
</div>
</section>

刚才那幅干净的模型里没专门画 warp。即使你写程序时不直接提它，硬件也会把一个块里的线程分成一组组。64 个线程，前 32 个一组，后 32 个一组。先沿用上节课的简图，想成一组在 SM 上一起发同样的指令。遇到一个 `if`，有些线程该做 A，另一些该做 B，怎么办？

<section class="lecture-slide rag-ppt" id="diverge" aria-labelledby="diverge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="diverge-trace" title="Trace 48 · 横着看谁在做事，竖着看经过几步"><img src="assets/trace/cs336-06-s048.webp" width="1525" height="367" alt="事件局部：横着看谁在做事，竖着看经过几步。两行是同一个 warp 的两条路径。字母是这一轮参与的线程，点是这一轮没有做该分支工作的线程。这里画的是分歧造成的开销，不是可以省略同步的编程承诺。" /></figure>
<span lang="en">Control divergence</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=48" title="打开斯坦福讲义的第 48 号事件（新标签页）">Trace 48 · L90</a><span>讲述 09:44 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=610" title="从 10:10 打开原片（新标签页，原站可能有声音）" aria-label="从 10:10 打开原片（新标签页，原站可能有声音）"><time>10:10</time></a></span></div></header>
<div>
<h4 id="diverge-title">横着看谁在做事，竖着看经过几步</h4>
<p>两行是同一个 warp 的两条路径。字母是这一轮参与的线程，点是这一轮没有做该分支工作的线程。这里画的是分歧造成的开销，不是可以省略同步的编程承诺。</p>
</div>
</div>
</div>
</section>

先轮到走 A 的那些，接着再做 B。本来想并行，现在两条路要分开走，所以一般要警惕这样的分支。另一个有趣的地方倒是个好消息：一个 SM 手头有多个已经驻留的 warp，有调度器可以挑下一个。各线程的寄存器状态已经在那里了，换一组发指令不必像一般 CPU 切换上下文那样先搬一遍状态。课上把切换本身说成零代价。

想象第一组刚去读 HBM，可能要等上百个周期。总不能让计算单元一起坐等。换第二组上来，正好可以做 Tensor Core 的计算。这样藏起来的是等待时间，那次访存本身并没有变快。

### 11:13–12:49　只占了不到五分之一，就是没用好 GPU 吗？

<section class="lecture-slide rag-ppt" id="resident" aria-labelledby="resident-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="resident-trace" title="Trace 54 · 每个线程带的东西多了，座位就少了"><img src="assets/trace/cs336-06-s054.webp" width="1601" height="591" alt="事件局部：每个线程带的东西多了，座位就少了。驻留要事先给线程留好状态。一个 SM 能同时留几组，限制了等内存时有多少别的工作可以换上来。每组是否正在做有效计算，是另一个问题。" /></figure>
<span lang="en">Warp occupancy</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=54" title="打开斯坦福讲义的第 54 号事件（新标签页）">Trace 54 · L97</a><span>讲述 11:13 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=740" title="从 12:20 打开原片（新标签页，原站可能有声音）" aria-label="从 12:20 打开原片（新标签页，原站可能有声音）"><time>12:20</time></a></span></div></header>
<div>
<h4 id="resident-title">每个线程带的东西多了，座位就少了</h4>
<p>驻留要事先给线程留好状态。一个 SM 能同时留几组，限制了等内存时有多少别的工作可以换上来。每组是否正在做有效计算，是另一个问题。</p>
</div>
</div>
</div>
</section>

这里又要谈到 warp 占用率。每个线程能用的寄存器有上限，讲到的是 255；一个 SM 的总数又固定。每个线程多拿，能同时放进去的线程自然变少。这个比例能量，但并非越大越好。线程少一点，每个多干一些，有时反而划算。

比如刚才的逐元素操作，可以让一个线程做一个元素，也可以固定让它做八个。要调度的线程少了，每个线程有了更多工作。这叫线程粗化。单个线程原本太轻，就可以考虑让它稍微重一点。

### 12:49–14:21　用一块的寄存器数，换算能留下的 warp

<section class="lecture-slide rag-ppt" id="occupancy" aria-labelledby="occupancy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="occupancy-trace" title="Trace 64 · 先按整块取整，才能数 warp"><img src="assets/trace/cs336-06-s064.webp" width="1601" height="871" alt="事件局部：先按整块取整，才能数 warp。事件 55 的引导文字写了 64 个线程，真正代入的变量和口述都是 128。先算每块 20,480 个寄存器，三块能放，四块放不下；最后一栏的 0.1875 是 18.75%。" /></figure>
<span lang="en">128 threads · 160 registers</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=64" title="打开斯坦福讲义的第 64 号事件（新标签页）">Trace 64 · L113</a><span>讲述 12:56 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）" aria-label="从 14:00 打开原片（新标签页，原站可能有声音）"><time>14:00</time></a></span></div></header>
<div>
<h4 id="occupancy-title">先按整块取整，才能数 warp</h4>
<p>事件 55 的引导文字写了 64 个线程，真正代入的变量和口述都是 128。先算每块 20,480 个寄存器，三块能放，四块放不下；最后一栏的 0.1875 是 18.75%。</p>
</div>
</div>
</div>
</section>

来算一次。一个线程块有 128 个线程，每个线程要用 160 个寄存器。对着 B200 看，一个 SM 只有约六万五千个寄存器，另一个限制是同时最多 64 个 warp。先检查单个线程的用量，160 没超。乘一下每块要两万多个，所以至多三个这样的块能同时放下。一块有四个 warp，三块就是十二个。拿十二除以六十四，大约百分之十八。

这台机器允许的 warp 数看起来很大，我们却只能留下其中这么小一部分。卡住我们的是什么？可以说是存状态的地方不够了，反过来限制了能摆进去多少计算。这里还没有说程序一定慢。

### 14:21–16:49　三十二个人同时读第一列，会排成几条队？

<section class="lecture-slide rag-ppt" id="banks" aria-labelledby="banks-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="banks-trace" title="Trace 73 · 看同一列里的不同地址"><img src="assets/trace/cs336-06-s073.webp" width="1620" height="703" alt="事件局部：看同一列里的不同地址。每个 bank 在这个例子里宽 4 字节，按 32 个 bank 轮转。每行恰好转完一圈，第一列的 32 个不同位置全落回同一处。这里说的是不同地址；读同一位置可有广播，不能一概算作冲突。" /></figure>
<span lang="en">Bank conflicts</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=73" title="打开斯坦福讲义的第 73 号事件（新标签页）">Trace 73 · L123</a><span>讲述 14:35 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=940" title="从 15:40 打开原片（新标签页，原站可能有声音）" aria-label="从 15:40 打开原片（新标签页，原站可能有声音）"><time>15:40</time></a></span></div></header>
<div>
<h4 id="banks-title">看同一列里的不同地址</h4>
<p>每个 bank 在这个例子里宽 4 字节，按 32 个 bank 轮转。每行恰好转完一圈，第一列的 32 个不同位置全落回同一处。这里说的是不同地址；读同一位置可有广播，不能一概算作冲突。</p>
</div>
</div>
</div>
</section>

换个例子，刚才说共享内存在 SM 里，和 L1 挨在一起。现在把它摊开成 32 条 bank，每条下面还能排好多元素。简化地说，一拍里同一条 bank 不能把这里、那里两个不同的字都送出去。几个人同时要它里面的不同位置，就得排队。这就叫 bank 冲突。讲到例外那半句字幕有缺词，讲义明确排除了完全相同的位置。

假设这个矩阵恰好一行横跨 32 条 bank。看起来漂亮极了，正好来 32 个线程一起读。结果一旦让大家都去拿第一列，它们只能一个个来，变成最坏的 32 路冲突。

你可能说，那就一直横着读啊。逐元素变换，先后次序好安排；矩阵乘却要读一边的行、另一边的列，有时还要转置。很难让所有参与的矩阵都刚好按最顺手的方向摆。可以重新安排共享内存中元素的位置，使本来会撞到一起的访问错开，这叫 swizzling。细节不展开。做剖析时，刚才的占用率和这里的冲突都是可以去查的量。

### 16:49–18:15　HBM 也怕竖着读，原因却变了

<section class="lecture-slide rag-ppt" id="coalesce" aria-labelledby="coalesce-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="coalesce-trace" title="Trace 80 · 一次搬来的字节，有多少正好用上？"><img src="assets/trace/cs336-06-s080.webp" width="1582" height="423" alt="事件局部：一次搬来的字节，有多少正好用上？。课堂按一条 128 字节缓存行说明。32 个相邻、对齐的四字节请求刚好覆盖它。别据此认定所有 GPU 的一次访存事务都是 128 字节；按 32 字节段计数的例子见笔记。" /></figure>
<span lang="en">Memory coalescing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=80" title="打开斯坦福讲义的第 80 号事件（新标签页）">Trace 80 · L131</a><span>讲述 16:59 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1060" title="从 17:40 打开原片（新标签页，原站可能有声音）" aria-label="从 17:40 打开原片（新标签页，原站可能有声音）"><time>17:40</time></a></span></div></header>
<div>
<h4 id="coalesce-title">一次搬来的字节，有多少正好用上？</h4>
<p>课堂按一条 128 字节缓存行说明。32 个相邻、对齐的四字节请求刚好覆盖它。别据此认定所有 GPU 的一次访存事务都是 128 字节；按 32 字节段计数的例子见笔记。</p>
</div>
</div>
</div>
</section>

我本来想说最后一点，其实还有两点。先回忆合并访存。一个 warp 的 32 个线程要去 HBM 取东西，机器会合并这些请求。把连续的一排标作 M00、M01，一直排到 M31。最理想时，第一个线程要 M00，第二个要 M01，依次下去。整行一取，正是大家想要的。

如果改成竖着取，第一排搬来一大堆却只用一点，第二排又是如此。和刚才看上去都像是「列不好读」，可是一个在问共享内存里有多少不同的字挤在同一条 bank，另一个在问全局访存带来的那些字节有多少被浪费。不要把两个瓶颈混在一起。

### 18:15–21:44　余下十二个块，能不能挤到第一波？

<section class="lecture-slide rag-ppt" id="waves" aria-labelledby="waves-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="waves-trace" title="Trace 82 · 第二波的空白也是时间"><img src="assets/trace/cs336-06-s082.webp" width="305" height="158" alt="讲义原图：第二波的空白也是时间。横向是时间，纵向是可用的 SM。原图只示意先满后疏。讲者另外代入 148 和 160；图上绿条的实际条数不是 B200 的 SM 数量。" /></figure>
<span lang="en">Wave 0 · tail</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=82" title="打开斯坦福讲义的第 82 号事件（新标签页）">Trace 82 · L134</a><span>讲述 18:19 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1120" title="从 18:40 打开原片（新标签页，原站可能有声音）" aria-label="从 18:40 打开原片（新标签页，原站可能有声音）"><time>18:40</time></a></span></div></header>
<div>
<h4 id="waves-title">第二波的空白也是时间</h4>
<p>横向是时间，纵向是可用的 SM。原图只示意先满后疏。讲者另外代入 148 和 160；图上绿条的实际条数不是 B200 的 SM 数量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="tail-wave" aria-labelledby="tail-wave-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tail-wave-original" title="课堂截图 · 18:40 · 第一波排满，第二波只剩十二个块"><img src="assets/screen/cs336-06-t1120.webp" width="1920" height="1080" alt="18:40 课堂截图：第一波排满，第二波只剩十二个块。看图下方黄色行：按这道例题的排法，160 个线程块先放 148 个，剩 12 个还要单独走完。上方变量框里的 0.1875 是前一个占用率例子的值，不能拿来当第二波的填满比例。" /></figure>
<span>第一波排满，第二波只剩十二个块</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1120" title="从 18:40 打开原片（新标签页，原站可能有声音）" aria-label="从 18:40 打开原片（新标签页，原站可能有声音）"><time>18:40</time></a></div></header>
<div>
<h4 id="tail-wave-title">第一波排满，第二波只剩十二个块</h4>
<p>看图下方黄色行：按这道例题的排法，160 个线程块先放 148 个，剩 12 个还要单独走完。上方变量框里的 0.1875 是前一个占用率例子的值，不能拿来当第二波的填满比例。</p>
</div>
</div>
</div>
</section>

从逻辑上，你想定义多少个块都可以。物理芯片上却只有那么些 SM，比如 148 个。要发 160 个线程块，先让 148 个上，再把剩下 12 个排到下一波。第二波时，大批 SM 没有活干。这说的是最后一波工作没铺满。于是有个选块数的建议，让两个数有个整倍数关系。

> **整除方向**　19:05–19:13 的说法和事件 86 都是让块数去整除 SM 数。按这里每个 SM 同时上一块、各块等时的例子，要铺满整波，应让块数是 SM 数的整数倍。并不能据此推出真实 GPU 每个 SM 只准放一块。

<section class="lecture-slide rag-ppt" id="scope" aria-labelledby="scope-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scope-trace" title="Trace 89 · 三层范围和三种存储"><img src="assets/trace/cs336-06-s089.webp" width="1620" height="423" alt="事件局部：三层范围和三种存储。网格里的线程都能寻址全局内存；普通块内可以共享一片存储；寄存器是每个线程自己的。能访问同一地址和能按正确顺序读写不是一回事。" /></figure>
<span lang="en">Grid · block · thread</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=89" title="打开斯坦福讲义的第 89 号事件（新标签页）">Trace 89 · L142</a><span>讲述 19:13 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）" aria-label="从 20:00 打开原片（新标签页，原站可能有声音）"><time>20:00</time></a></span></div></header>
<div>
<h4 id="scope-title">三层范围和三种存储</h4>
<p>网格里的线程都能寻址全局内存；普通块内可以共享一片存储；寄存器是每个线程自己的。能访问同一地址和能按正确顺序读写不是一回事。</p>
</div>
</div>
</div>
</section>

总结一下，编程模型挺漂亮。网格里有块，块里有线程；HBM 大家可见，共享内存在块内用，寄存器是线程自己的。真问速度，得回到 warp、bank 冲突、访存合并和占用率。工具会给你许多信息，但还得知道到底有几个 SM、各种资源有多大。有时调度器怎么安排也不由你说了算。实际情形比这张图乱一些。先停一下，有问题吗？

**学生 · 20:23**　刚才那个例子要分两波，能不能让多个块合用一个 SM？（20:31 附近的数字和一句接话不清楚。）

**讲者**　你问的是一个 SM 能不能让别的块也进来。要看这个块在干什么。假如第一个块已经把这个 SM 的 Tensor Core 用得差不多了，再塞一个进来，并不会凭空快起来。根本的麻烦是这种参差不齐：一个块得留在一起，不能把它从这里拆一点挪到那边去填空。可以动的是块的大小，借此改变总块数，尽量不留下这么一截尾巴。还有别的问题吗？

## 先找出瓶颈，再决定写不写内核

### 21:44–26:25　用哪两个时刻夹住一次矩阵乘？

现在大家应该更习惯这台机器了。基准测试和性能剖析，我要讲的工具细节倒不多，最希望大家记住的是顺序：先测一下，看看工作落在什么地方；改；再照样测一遍。这也是为什么没有一上来就教 Triton。还不知道卡在哪儿就开始写内核，先后次序反了。

<section class="lecture-slide rag-ppt" id="measure" aria-labelledby="measure-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="measure-trace" title="Trace 103 · 把一次运行压成一个数"><img src="assets/trace/cs336-06-s103.webp" width="1544" height="535" alt="事件局部：把一次运行压成一个数。总时间可以用来比实现，也可以用来画「尺寸增大时会怎样」。只剩一个数，就分不出它花在了哪几个操作上。要回答后一个问题，得换工具。" /></figure>
<span lang="en">Benchmarking</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=103" title="打开斯坦福讲义的第 103 号事件（新标签页）">Trace 103 · L163</a><span>讲述 22:36 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1370" title="从 22:50 打开原片（新标签页，原站可能有声音）" aria-label="从 22:50 打开原片（新标签页，原站可能有声音）"><time>22:50</time></a></span></div></header>
<div>
<h4 id="measure-title">把一次运行压成一个数</h4>
<p>总时间可以用来比实现，也可以用来画「尺寸增大时会怎样」。只剩一个数，就分不出它花在了哪几个操作上。要回答后一个问题，得换工具。</p>
</div>
</div>
</div>
</section>

benchmark 关心从头到尾到底用了多久。只有一个数也很好用，毕竟这正是我们想改善的东西。把输入维度一改，还能看见用时是怎么长的。PyTorch 有现成工具，但既然这门课叫「从零开始」，干脆自己搭一回，正好把容易栽跟头的地方找出来。

<section class="lecture-slide rag-ppt" id="closure" aria-labelledby="closure-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="closure-trace" title="Trace 110 · 先造两个输入，再把乘法交出去"><img src="assets/trace/cs336-06-s110.webp" width="1410" height="479" alt="事件局部：先造两个输入，再把乘法交出去。调用外层函数时，两张随机方阵已经生成。留下来的小函数再次被调用，才会把这两张矩阵交给指定操作。这里量的不是「生成随机数再矩阵乘」的合计。" /></figure>
<span lang="en">run_operation2</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=110" title="打开斯坦福讲义的第 110 号事件（新标签页）">Trace 110 · L692</a><span>讲述 23:21 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1420" title="从 23:40 打开原片（新标签页，原站可能有声音）" aria-label="从 23:40 打开原片（新标签页，原站可能有声音）"><time>23:40</time></a></span></div></header>
<div>
<h4 id="closure-title">先造两个输入，再把乘法交出去</h4>
<p>调用外层函数时，两张随机方阵已经生成。留下来的小函数再次被调用，才会把这两张矩阵交给指定操作。这里量的不是「生成随机数再矩阵乘」的合计。</p>
</div>
</div>
</div>
</section>

比如矩阵乘。包一层，生成两张边长都是 `dim` 的随机方阵，返回一个函数。以后调用这个函数，就是让那两张现成的矩阵相乘。这样计时不就行了吗：看看表，跑一次，再看看表？这里有几个问题。

第一个是预热。第二讲说过，值得再强调一次。有些东西到第一次需要时才编译。我们关注的是接下来会重复很多遍的工作，往往不希望把起步的那次开销算进去。第二个是波动，只跑一次不稳妥。

<section class="lecture-slide rag-ppt" id="events" aria-labelledby="events-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="events-trace" title="Trace 126 · 发出去不等于做完了"><img src="assets/trace/cs336-06-s126.webp" width="1410" height="815" alt="事件局部：发出去不等于做完了。把开始、结束事件依次记录进设备工作流；两者中间才是要量的操作。先等 GPU 做完，再读事件间隔。elapsed_time 的单位是毫秒。这不是含输入准备和所有 CPU 工作的整机墙钟。" /></figure>
<span lang="en">CUDA events</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=126" title="打开斯坦福讲义的第 126 号事件（新标签页）">Trace 126 · L201</a><span>讲述 24:41 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1480" title="从 24:40 打开原片（新标签页，原站可能有声音）" aria-label="从 24:40 打开原片（新标签页，原站可能有声音）"><time>24:40</time></a></span></div></header>
<div>
<h4 id="events-title">发出去不等于做完了</h4>
<p>把开始、结束事件依次记录进设备工作流；两者中间才是要量的操作。先等 GPU 做完，再读事件间隔。elapsed_time 的单位是毫秒。这不是含输入准备和所有 CPU 工作的整机墙钟。</p>
</div>
</div>
</div>
</section>

这里用一对 CUDA 事件。记开始，执行真正的计算，再记结束。别忘了同步，因为 GPU 那边是异步往前跑的，要等它做完再来取时间。接着再来一次，再来一次。先用平均值；如果特别在意波动，可以看整个分布，比如第 95 百分位，而不止这一个均值。

<section class="lecture-slide rag-ppt" id="sizes" aria-labelledby="sizes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sizes-trace" title="Trace 159 · 先找曲线什么时候离开平台"><img src="assets/trace/cs336-06-s159.webp" width="1639" height="759" alt="事件局部：先找曲线什么时候离开平台。这是课后固定 trace 的另一轮计时，键是方阵边长，值是毫秒。256 到 2,048 大致停在同一量级，4,096 和 8,192 才拉开。不要把刚才单次 1,024 方阵的计时当作本轮扫尺寸的那一个点。" /></figure>
<span lang="en">Matrix size sweep</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=159" title="打开斯坦福讲义的第 159 号事件（新标签页）">Trace 159 · L175</a><span>讲述 25:35 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）" aria-label="从 26:00 打开原片（新标签页，原站可能有声音）"><time>26:00</time></a></span></div></header>
<div>
<h4 id="sizes-title">先找曲线什么时候离开平台</h4>
<p>这是课后固定 trace 的另一轮计时，键是方阵边长，值是毫秒。256 到 2,048 大致停在同一量级，4,096 和 8,192 才拉开。不要把刚才单次 1,024 方阵的计时当作本轮扫尺寸的那一个点。</p>
</div>
</div>
</div>
</section>

再让矩阵越来越大，看看时间怎么走。按计算量想，方阵边长长一倍，工作应当按立方长。可这里有个相当平的底，一直到接近两千维，用时看着都差不多。为什么？这种 GPU 是为了相当大的矩阵乘而设计的，给它两行两列当然利用不好。不能拿小矩阵那几个点一路按立方外推。

### 26:25–30:14　一行加法到了 GPU 上，实际叫什么？

总用时之外，现在问「花在哪里」。即便不关心快慢，profile 也很有意思。高级语言里写一句，有个结果返回来，未必知道底下到底做了什么。PyTorch 自带剖析工具，作业还会用信息更细的 Nsight。时间有限，这里先不展开后者。

<section class="lecture-slide rag-ppt" id="profile" aria-labelledby="profile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="profile-trace" title="Trace 185 · 把要问的那一段放进记录范围"><img src="assets/trace/cs336-06-s185.webp" width="1639" height="759" alt="事件局部：把要问的那一段放进记录范围。预热、等设备完成，再在 profiler 上下文里运行并同步。将采到的记录按名称汇总，按 CUDA 总时间排序；表里不只有实际算加法的内核。" /></figure>
<span lang="en">Profiler · CUDA activity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=185" title="打开斯坦福讲义的第 185 号事件（新标签页）">Trace 185 · L248</a><span>讲述 27:05 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1640" title="从 27:20 打开原片（新标签页，原站可能有声音）" aria-label="从 27:20 打开原片（新标签页，原站可能有声音）"><time>27:20</time></a></span></div></header>
<div>
<h4 id="profile-title">把要问的那一段放进记录范围</h4>
<p>预热、等设备完成，再在 profiler 上下文里运行并同步。将采到的记录按名称汇总，按 CUDA 总时间排序；表里不只有实际算加法的内核。</p>
</div>
</div>
</div>
</section>

从加两个数开始——说准确点，是把两个张量相加。仍然用刚才的外壳造两张随机矩阵。先预热，把一次调用放进 profiler 的作用范围，看看 PyTorch 写 `a + b` 到底在调用谁。通常我们写完加号就不想了。

<section class="lecture-slide rag-ppt" id="add" aria-labelledby="add-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="add-trace" title="Trace 198 · 在长名字里找 add"><img src="assets/trace/cs336-06-s198.webp" width="1487" height="311" alt="事件局部：在长名字里找 add。事件中的长名同时出现 vectorized、elementwise 和 CUDAFunctor_add。这里抽取表内的设备条目和 Self CUDA 合计。只有一次加法，设备时间全在这条上，并不表示主机没有开销。" /></figure>
<span lang="en">add · 2048</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=198" title="打开斯坦福讲义的第 198 号事件（新标签页）">Trace 198 · L216</a><span>讲述 27:54 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1670" title="从 27:50 打开原片（新标签页，原站可能有声音）" aria-label="从 27:50 打开原片（新标签页，原站可能有声音）"><time>27:50</time></a></span></div></header>
<div>
<h4 id="add-title">在长名字里找 add</h4>
<p>事件中的长名同时出现 vectorized、elementwise 和 CUDAFunctor_add。这里抽取表内的设备条目和 Self CUDA 合计。只有一次加法，设备时间全在这条上，并不表示主机没有开销。</p>
</div>
</div>
</div>
</section>

你会在那个很长的名字里读到 CUDA、functor、add。确实有个内核在做两张量相加。这里每项各占几成时间倒不重要，本来就只做这一下，自然都在它身上。重要的是找到了实际执行的东西。

<section class="lecture-slide rag-ppt" id="cutlass" aria-labelledby="cutlass-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cutlass-trace" title="Trace 204 · 同一个乘号，换了一种切法"><img src="assets/trace/cs336-06-s204.webp" width="1487" height="591" alt="事件局部：同一个乘号，换了一种切法。两个矩阵乘条目分别来自 Trace 201、204。2048 方阵的名字里是 64×64×16，128 方阵换成了 32×32×16。这里是内核名中的块形状，不是输入张量形状。" /></figure>
<span lang="en">matmul · 2048 vs 128</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=204" title="打开斯坦福讲义的第 204 号事件（新标签页）">Trace 204 · L224</a><span>讲述 28:24 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1750" title="从 29:10 打开原片（新标签页，原站可能有声音）" aria-label="从 29:10 打开原片（新标签页，原站可能有声音）"><time>29:10</time></a></span></div></header>
<div>
<h4 id="cutlass-title">同一个乘号，换了一种切法</h4>
<p>两个矩阵乘条目分别来自 Trace 201、204。2048 方阵的名字里是 64×64×16，128 方阵换成了 32×32×16。这里是内核名中的块形状，不是输入张量形状。</p>
</div>
</div>
</div>
</section>

如果写 `a @ b` 呢？另一个长名字来了，里面能看见 CUTLASS、好几个 f32，还有 64、64、16。只把维度换掉，去做 128 乘 128 的矩阵乘，仔细看，名字已经不一样了，变成 32、32、16。上面仍然只有同一个 `@`，下面却会按形状换具体内核。

再把名字拆一拆：CUTLASS 是 NVIDIA 做 CUDA 线性代数的库，SM100 对应 Blackwell 架构，f32 是单精度，三个数字是 tile 的形状。讲矩阵乘时还会回来。总之记得做基准和剖析。作业里反正也要你们做，想躲也躲不掉。

## 一样的 GELU，三匹马赛跑

### 30:14–32:33　同一个近似式，三种办法实现

拿常用的非线性激活 GELU 试一次。先翻一下函数说明。实际算的时候常用一个更方便计算的双曲正切近似。最直接的实现，是照着那一行数学式子把每个运算翻成 PyTorch，给它一个张量，就能得到结果。

<section class="lecture-slide rag-ppt" id="gelu" aria-labelledby="gelu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gelu-trace" title="Trace 228 · 先把要算的函数对齐"><img src="assets/trace/cs336-06-s228.webp" width="1601" height="647" alt="事件局部：先把要算的函数对齐。输入 1，两条路都给出约 0.841192。第二条明确选了 tanh 近似。若把这个选项换成精确形式，即使都叫 GELU，差值也不能先归咎于编译器。" /></figure>
<span lang="en">GELU · tanh</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=228" title="打开斯坦福讲义的第 228 号事件（新标签页）">Trace 228 · L272</a><span>讲述 30:42 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a></span></div></header>
<div>
<h4 id="gelu-title">先把要算的函数对齐</h4>
<p>输入 1，两条路都给出约 0.841192。第二条明确选了 tanh 近似。若把这个选项换成精确形式，即使都叫 GELU，差值也不能先归咎于编译器。</p>
</div>
</div>
</div>
</section>

PyTorch 的函数库里也有现成的 GELU。让它和刚才那版吃同一份随机输入，检查结果是否相符。还有一招，如果没见过，值得记住。拿这里写的那个普通 PyTorch 函数，交给 `torch.compile`，拿回来的还是个能调用的函数，目标是做同一件事。这就有三匹马了：直接按式子写的、库里内置的、把第一种编译过的。三者都拿来计时。

<section class="lecture-slide rag-ppt" id="race" aria-labelledby="race-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="race-trace" title="Trace 241 · 快慢顺序和绝对用时分开看"><img src="assets/trace/cs336-06-s241.webp" width="1620" height="759" alt="事件局部：快慢顺序和绝对用时分开看。图是修订版的记录，输入边长 16,384，单位毫秒：约 3.833、0.731、1.083。9 月修订前一版的朴素项约 3.758，更接近课堂读数。两版都不是这次阅读时重新跑的测试。" /></figure>
<span lang="en">Naive · built-in · compiled</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=241" title="打开斯坦福讲义的第 241 号事件（新标签页）">Trace 241 · L283</a><span>讲述 31:47 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1940" title="从 32:20 打开原片（新标签页，原站可能有声音）" aria-label="从 32:20 打开原片（新标签页，原站可能有声音）"><time>32:20</time></a></span></div></header>
<div>
<h4 id="race-title">快慢顺序和绝对用时分开看</h4>
<p>图是修订版的记录，输入边长 16,384，单位毫秒：约 3.833、0.731、1.083。9 月修订前一版的朴素项约 3.758，更接近课堂读数。两版都不是这次阅读时重新跑的测试。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gelu-times" aria-labelledby="gelu-times-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gelu-times-original" title="课堂截图 · 32:16 · 同样算出 0.8412，用时却不同"><img src="assets/screen/cs336-06-t1936.webp" width="1920" height="1080" alt="32:16 课堂截图：同样算出 0.8412，用时却不同。取 x = 1，三个输出在窗口显示的精度下都是 0.8412。再往下读，课堂里朴素版、内置版、编译版分别是 3.7583、0.6670、0.9388 毫秒。它们的快慢次序与课后讲义相同，绝对值不同。" /></figure>
<span>同样算出 0.8412，用时却不同</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=1936" title="从 32:16 打开原片（新标签页，原站可能有声音）" aria-label="从 32:16 打开原片（新标签页，原站可能有声音）"><time>32:16</time></a></div></header>
<div>
<h4 id="gelu-times-title">同样算出 0.8412，用时却不同</h4>
<p>取 x = 1，三个输出在窗口显示的精度下都是 0.8412。再往下读，课堂里朴素版、内置版、编译版分别是 3.7583、0.6670、0.9388 毫秒。它们的快慢次序与课后讲义相同，绝对值不同。</p>
</div>
</div>
</div>
</section>

朴素那版是三……看起来是 3.75。内置的快很多，编译过的也快很多，不过看起来还没有内置的那么快。既然都算同一个结果，为什么性能差这么大？正好把刚学的第二件工具拿出来。

### 32:33–35:41　为什么要切到终端重新看表？

朴素版的 profile 在这个视图里显示得不对，我换一个地方看。现在看得出时间分布了：这里有处理两个输入的，有处理单个输入的，有加法，还有一个内核专门做 `tanh`。在这个 PyTorch 表达式的计算图中，一个个基本操作分别落到了内核上。

<section class="lecture-slide rag-ppt" id="many" aria-labelledby="many-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="many-trace" title="Trace 246 · 表里五种名字，不止五次调用"><img src="assets/trace/cs336-06-s246.webp" width="1487" height="535" alt="事件局部：表里五种名字，不止五次调用。预览中已切到终端。图按固定事件的设备条目重排，前两类各调用三次，其余三类各一次，一共九次。最右的次数和每行合计耗时是两种信息。" /></figure>
<span lang="en">naive_gelu · device rows</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=246" title="打开斯坦福讲义的第 246 号事件（新标签页）">Trace 246 · L290</a><span>讲述 32:51 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2000" title="从 33:20 打开原片（新标签页，原站可能有声音）" aria-label="从 33:20 打开原片（新标签页，原站可能有声音）"><time>33:20</time></a></span></div></header>
<div>
<h4 id="many-title">表里五种名字，不止五次调用</h4>
<p>预览中已切到终端。图按固定事件的设备条目重排，前两类各调用三次，其余三类各一次，一共九次。最右的次数和每行合计耗时是两种信息。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gelu-terminal" aria-labelledby="gelu-terminal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gelu-terminal-original" title="课堂截图 · 33:20 · 切到终端，先认出五行内核名"><img src="assets/screen/cs336-06-t2000.webp" width="1920" height="1080" alt="33:20 课堂截图：切到终端，先认出五行内核名。左边各行的长名字被窗口截去了开头，仍能分出加法和双曲正切等操作。右边的列名是 Self CPU %，不能把它当 GPU 执行时间。终端标题和底部会话信息已遮盖。" /></figure>
<span>切到终端，先认出五行内核名</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2000" title="从 33:20 打开原片（新标签页，原站可能有声音）" aria-label="从 33:20 打开原片（新标签页，原站可能有声音）"><time>33:20</time></a></div></header>
<div>
<h4 id="gelu-terminal-title">切到终端，先认出五行内核名</h4>
<p>左边各行的长名字被窗口截去了开头，仍能分出加法和双曲正切等操作。右边的列名是 Self CPU %，不能把它当 GPU 执行时间。终端标题和底部会话信息已遮盖。</p>
</div>
</div>
</div>
</section>

问题出在两次启动之间。第一个内核得从全局内存取，拉到 SM 上做计算，再写回去。下一个接手，又从那里捡起来，算完再送回去。来来回回，光是中间结果的读写就有许多趟。课上按 HBM 读写说明这个代价；这是全局中间量的物化路径，不是说每笔请求都实际穿过了所有缓存。

<section class="lecture-slide rag-ppt" id="one" aria-labelledby="one-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-trace" title="Trace 249 · 专门写一条内核"><img src="assets/trace/cs336-06-s249.webp" width="1487" height="311" alt="事件局部：专门写一条内核。长名字里直接出现了 GELU，设备条目只调用一次。这是 profiler 的一次记录，不能拿表内的微秒数与上面的多轮事件平均值当成同一项读数。" /></figure>
<span lang="en">GeluCUDAKernelImpl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=249" title="打开斯坦福讲义的第 249 号事件（新标签页）">Trace 249 · L294</a><span>讲述 33:54 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2050" title="从 34:10 打开原片（新标签页，原站可能有声音）" aria-label="从 34:10 打开原片（新标签页，原站可能有声音）"><time>34:10</time></a></span></div></header>
<div>
<h4 id="one-title">专门写一条内核</h4>
<p>长名字里直接出现了 GELU，设备条目只调用一次。这是 profiler 的一次记录，不能拿表内的微秒数与上面的多轮事件平均值当成同一项读数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gelu-builtin" aria-labelledby="gelu-builtin-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gelu-builtin-original" title="课堂截图 · 34:10 · 再看内置版本，表里出现了 GeluCUDAKernelImpl"><img src="assets/screen/cs336-06-t2050.webp" width="1920" height="1080" alt="34:10 课堂截图：再看内置版本，表里出现了 GeluCUDAKernelImpl。黄色区域里能找到专门计算 GELU 的函数名。下面的 cudaLaunchKernel 和 cudaDeviceSynchronize 是启动与同步，不是另外两种激活函数。左上角还停着前面那组计时。" /></figure>
<span>再看内置版本，表里出现了 GeluCUDAKernelImpl</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2050" title="从 34:10 打开原片（新标签页，原站可能有声音）" aria-label="从 34:10 打开原片（新标签页，原站可能有声音）"><time>34:10</time></a></div></header>
<div>
<h4 id="gelu-builtin-title">再看内置版本，表里出现了 GeluCUDAKernelImpl</h4>
<p>黄色区域里能找到专门计算 GELU 的函数名。下面的 cudaLaunchKernel 和 cudaDeviceSynchronize 是启动与同步，不是另外两种激活函数。左上角还停着前面那组计时。</p>
</div>
</div>
</div>
</section>

内置版本反倒没那么神奇。看，只有一个 GELU 的 CUDA 内核。为什么会有它？因为大家常用 GELU，就有人专门写了一个，把它放进库里了。

<section class="lecture-slide rag-ppt" id="compiled" aria-labelledby="compiled-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="compiled-trace" title="Trace 252 · 名字里连起来的运算"><img src="assets/trace/cs336-06-s252.webp" width="1487" height="311" alt="事件局部：名字里连起来的运算。这次编译出的设备条目只有一条，名字把加法、乘法、tanh 串在了一起。只说明这次成功合并，不说明生成的实现一定胜过手写库。" /></figure>
<span lang="en">triton_poi_fused_add_mul_tanh_0</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=252" title="打开斯坦福讲义的第 252 号事件（新标签页）">Trace 252 · L298</a><span>讲述 34:21 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a></span></div></header>
<div>
<h4 id="compiled-title">名字里连起来的运算</h4>
<p>这次编译出的设备条目只有一条，名字把加法、乘法、tanh 串在了一起。只说明这次成功合并，不说明生成的实现一定胜过手写库。</p>
</div>
</div>
</div>
</section>

编译这一路就有趣了。今天还不讲编译器本身。拿回最初那份朴素实现，它在 PyTorch 里有一张计算图。让编译器去看，最后到下面一查，也只剩一个内核了，而且这个内核恰好是用 Triton 生成的。

回头看，朴素写法没有融合，在这些操作之间不断读写。后两种把一串操作放在同一个内核里，理想地讲，每个元素从外面读一次，最后写一次。至于其中编译出来的那条 Triton 内核，正好引到下一部分。

### 35:41–36:51　「为什么 Triton 更快？」先把比较对象找对

**学生 · 35:41**　这一问字幕只标了不可辨；35:44.380–35:51.620 又没有字幕。

**讲者**　我看看。名字写的是 CUDA kernel implementation，所以我猜有人用 CUDA 写了它。还有问题吗？

**学生 · 36:09**　为什么这条 Triton 内核比另一条快？

**讲者**　为什么更快？这里其实没有更快。噢，抱歉，我们说清楚：编译出来的就是那一条 Triton 内核，这回它比内置的慢。我记得去年演示时两者还要更接近些。硬件不同，这一切都会变；这里也没有把所有东西精调到极限，只想用它说明思路。

## 写第一条 Triton 内核：这块数据归谁？

### 36:51–39:44　从写一根箭头，到写一个块

回到刚才的网格图。线程成块，块又组成网格。很长时间里，大家写 NVIDIA 的内核主要用 CUDA。一个很自然的出发点是：每个线程干什么？同一段代码里用一个编号，知道自己是哪根箭头，然后往下执行。这和底下实际发生的事情相当贴近，控制也细。

<section class="lecture-slide rag-ppt" id="cuda" aria-labelledby="cuda-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cuda-trace" title="Trace 265 · 同一张网格图，换个编程单位"><img src="assets/trace/cs336-06-s265.webp" width="1601" height="535" alt="事件局部：同一张网格图，换个编程单位。37:00 左右又看到了开头的绿色网格。这里不重复那张图，改看旁边的两种任务描述。CUDA 用单线程作起点，Triton 例子直接为一个 program 描述一整块数据的变换。" /></figure>
<span lang="en">CUDA and Triton</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=265" title="打开斯坦福讲义的第 265 号事件（新标签页）">Trace 265 · L314</a><span>讲述 37:07 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2310" title="从 38:30 打开原片（新标签页，原站可能有声音）" aria-label="从 38:30 打开原片（新标签页，原站可能有声音）"><time>38:30</time></a></span></div></header>
<div>
<h4 id="cuda-title">同一张网格图，换个编程单位</h4>
<p>37:00 左右又看到了开头的绿色网格。这里不重复那张图，改看旁边的两种任务描述。CUDA 用单线程作起点，Triton 例子直接为一个 program 描述一整块数据的变换。</p>
</div>
</div>
</div>
</section>

缺点是块里的线程有时候得通信。大家从外面一起读，读完要等齐了才能做依赖这批数据的计算。谁等谁、哪个时候等，往往要你负责。全是逐元素操作，CUDA 挺好，一点也不碍事。越复杂，另一层抽象就越有价值。

Triton 由 OpenAI 开发，现在已相当常见。这里描述的是一个块做什么，入门以及这门课的需要，通常足够了。真想把最新硬件刚加的每个特性都挤干净，未必有那么大的自由度。先不纠缠那个。暂时这样想：从全局取一批，放到近处，在这批数上做一连串操作，最后写回。这里先说成放进共享内存，等会儿有同学会追问到底放在哪儿。

这个抽象介于两个极端之间。一头是想一个个元素，另一头是 PyTorch 里给出两张巨大的矩阵，说把它们乘起来，把这当作一个基本操作，满脑子琢磨怎样把别的事也凑成大矩阵乘。Triton 让你在中间看一块。

### 39:44–42:18　先由 Python 把输出位置准备好

我们用刚才的 GELU。先造一个八千左右长度的向量。写 Triton 看起来还是写 Python。在座已经写过的举个手？好，不算多，那大家应该还不会觉得无聊。

<section class="lecture-slide rag-ppt" id="allocate" aria-labelledby="allocate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="allocate-trace" title="Trace 276 · 谁把结果带回来？"><img src="assets/trace/cs336-06-s276.webp" width="1410" height="535" alt="事件局部：谁把结果带回来？。外面检查输入在 GPU 上并且连续，先按输入的样子给输出留位置。设备内核向这个位置写；外层 Python 函数最后仍然能把输出张量返回。两层的返回方式不同。" /></figure>
<span lang="en">Allocate output</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=276" title="打开斯坦福讲义的第 276 号事件（新标签页）">Trace 276 · L344</a><span>讲述 40:16 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2450" title="从 40:50 打开原片（新标签页，原站可能有声音）" aria-label="从 40:50 打开原片（新标签页，原站可能有声音）"><time>40:50</time></a></span></div></header>
<div>
<h4 id="allocate-title">谁把结果带回来？</h4>
<p>外面检查输入在 GPU 上并且连续，先按输入的样子给输出留位置。设备内核向这个位置写；外层 Python 函数最后仍然能把输出张量返回。两层的返回方式不同。</p>
</div>
</div>
</div>
</section>

现在屏幕上还只是普通的 PyTorch，连 Triton 都没到。进入内核之前，先对着这个输入分配一个输出。以前是函数式地想，我给一个东西，函数把结果还我。这里得改成显式地搬：从哪儿读，写到哪儿。并没有一个算出来再由内核交回的 Python 返回值。

<section class="lecture-slide rag-ppt" id="launch" aria-labelledby="launch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="launch-trace" title="Trace 279 · 中括号里装的是网格"><img src="assets/trace/cs336-06-s279.webp" width="1410" height="591" alt="事件局部：中括号里装的是网格。口头说「八千」，实际 x 有 8,192 项，宽 1,024，向上取整是 8 块，这次正好整除。源码把 1,024 注成线程数，先别照字面读；后面的 PTX 恰好能检验它。" /></figure>
<span lang="en">8,192 elements · 8 programs</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=279" title="打开斯坦福讲义的第 279 号事件（新标签页）">Trace 279 · L351</a><span>讲述 40:52 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2490" title="从 41:30 打开原片（新标签页，原站可能有声音）" aria-label="从 41:30 打开原片（新标签页，原站可能有声音）"><time>41:30</time></a></span></div></header>
<div>
<h4 id="launch-title">中括号里装的是网格</h4>
<p>口头说「八千」，实际 x 有 8,192 项，宽 1,024，向上取整是 8 块，这次正好整除。源码把 1,024 注成线程数，先别照字面读；后面的 PTX 恰好能检验它。</p>
</div>
</div>
</div>
</section>

张量任意大时，不能指望一个 SM 全吞进去。把它想成一条长带，切成段。每段先定 1,024 项，得到八块。接下来有个长得很怪的语法：在内核名字后面先放中括号，告诉它网格的形状。这里是一维，长度就是块数。然后才是圆括号里的参数，有输入、输出、元素个数、块宽。可以想成网格里每个块都要跑一遍这个函数。

### 42:18–46:12　进不到内核里面单步走，就看地址是怎样算出来的

讲义里的跟踪器没法接着一路走进设备内核，我把刚才的东西收起来，直接给你们看代码。这可能是能想到的最简单的一类内核。注意前面还是张量 `x`、`y`，到了这里，变成了指针。先把它当作表示地址的整数。其余两个量，就是从上面传进来的总数和块宽。

<section class="lecture-slide rag-ppt" id="kernel-ptr" aria-labelledby="kernel-ptr-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="kernel-ptr-trace" title="Trace 280 · 让刚醒来的块先问一句「我是谁？」"><img src="assets/trace/cs336-06-s280.webp" width="1410" height="927" alt="事件局部：让刚醒来的块先问一句「我是谁？」。Trace 280 停在启动处。下面列的是它调用的内核定义局部，不是 12 个设备执行事件。先拿一段下标，再让输入和输出使用同一段下标、同一个合法性判断。" /></figure>
<span lang="en">program_id · offsets</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=280" title="打开斯坦福讲义的第 280 号事件（新标签页）">Trace 280 · L354</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L362-L390">定义 L362–390</a><span>讲述 43:09 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=2610" title="从 43:30 打开原片（新标签页，原站可能有声音）" aria-label="从 43:30 打开原片（新标签页，原站可能有声音）"><time>43:30</time></a></span></div></header>
<div>
<h4 id="kernel-ptr-title">让刚醒来的块先问一句「我是谁？」</h4>
<p>Trace 280 停在启动处。下面列的是它调用的内核定义局部，不是 12 个设备执行事件。先拿一段下标，再让输入和输出使用同一段下标、同一个合法性判断。</p>
</div>
</div>
</div>
</section>

每个块一醒过来，先问自己是谁。program ID 就给了它这个编号。图里依次是 0、1、2、3。知道自己是谁，第二件事是算自己管哪一段。拿编号乘块宽：0 号从 0 开始，1 号跳过一个块宽，2 号跳过两个。这个起点要算到输入的基地址上去。

还只有起点。要拿一整排位置，用 Triton 的 `arange` 枚举从零到块宽减一，再把起点加到每一项上。比方说 1 号块，展开的第一项就是一个块宽，下一项再加一，最后一项是两倍块宽减一。

这次总数凑巧整除。以后见到的代码里常常有一排真假值：数据可能到这儿就没了，到那个界限以前为真，后面为假。不是最后一块的话，这一排通常全为真。这个 mask 的用处就在下一行。

把输入基址加上刚才那排偏移，得到一批地址。只在 mask 放行的位置读取，不放行的就不读。现在可以把拿回来的东西当成向量去做普通计算了。算完的 `y` 和这块 `x` 一样长。写的时候，把同一排偏移加到输出基址上，连同结果和 mask 一起交给 `tl.store`。整个过程就是读进来、算一番、写回去。

### 46:12–50:41　追问：这和逐线程写法有什么不同，读来的数落在哪儿？

**学生 · 46:22**　问句没有辨出。讲者接着复述为：和 CUDA 有什么差别？

**讲者**　单看这个例子，两者很像。要我说，CUDA 可能还简单一点。每个线程认出自己，直接处理那个元素就好。我们刚做的像它的向量化版本，认出自己是哪一块，接着处理整块。等不再是逐元素的时候，会看到用 CUDA 自己照顾这些配合要麻烦得多。好，后面的同学。

**学生 · 47:17**　想用张量计算单元的话，和这种写法有什么关系？

**讲者**　等会儿给大家看它被编成什么，也许再回来谈。简短地说，在这里不是由你直接指定落在哪个单元上。刚才那段写法并没有显式选择硬件单元。

**学生 · 47:44**　能不能把 `tl.load` 这一步拆开，从 HBM 到共享内存，再到寄存器，数据到底怎么走？

**讲者**　你问的是执行到这句话时到底发生了什么。说短一点，这句话在某种意义上是「骗」你的。GPU 并不会在设备上临时去调用一套 Triton 的 Python 库。写成这样是给我们自己看的，我们借它指明想做的计算。编译器接过去，变成一种叫 PTX 的中间表示，再往下才有设备的工作。一会儿就看。

如果问它表达什么意思，`x` 的指针指向外部内存，配上偏移就指定了一组位置。load 拿到这些地址对应的内容。我在程序里给它起了个局部变量名 `x`。实际实现中常见的是寄存器，或是共享内存；怎样安排，Triton 会处理。不能因为它叫局部变量就画死一条必经的路线。

**追问 · 49:20**　起头有一处不可辨，后面问到了线程这一层：哪些数去共享内存、哪些进寄存器，是不是预先排好了？如果等执行到这里才处理，会不会太晚，以至于线程全闲着，光等 HBM 把数据送来？

**讲者**　也就是说，什么时候真的执行，到了这儿会不会卡住？让我等下借 PTX 再回来答，或许会清楚些。还有问题吗？先把共同的样子记住：有输入，有输出，先认清自己要管的下标；读，做事情，再写到全局内存。后面几条都长得像这样。

## 编译以后，一条线程到底做多少事？

### 50:41–54:16　打开编译产物，找出两头的读和写

看看这个链接能否打开。写完 Triton，编译器会生成 PTX，一种给 GPU 用的中间汇编语言。显然不会把整份从头念到尾。先说几件值得找的事。这次换成看一条线程执行的指令了，不再是我们刚才写的整块向量表达式。

<section class="lecture-slide rag-ppt" id="ptx" aria-labelledby="ptx-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ptx-trace" title="Trace 287 · 地址是哪一对，取回了哪几个字？"><img src="assets/trace/cs336-06-s287.webp" width="1410" height="871" alt="事件局部：地址是哪一对，取回了哪几个字？。事件 287 打开 PTX 链接。这里按固定版文件行号排印：上下各有两条四个字一组的全局读、写，前面的条件决定是否执行。它是虚拟指令，不是实卡调度的逐周期记录。" /></figure>
<span lang="en">PTX · load and store</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=287" title="打开斯坦福讲义的第 287 号事件（新标签页）">Trace 287 · L329</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/triton_gelu-ptx.txt#L5">PTX 原件</a><span>讲述 50:53 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3090" title="从 51:30 打开原片（新标签页，原站可能有声音）" aria-label="从 51:30 打开原片（新标签页，原站可能有声音）"><time>51:30</time></a></span></div></header>
<div>
<h4 id="ptx-title">地址是哪一对，取回了哪几个字？</h4>
<p>事件 287 打开 PTX 链接。这里按固定版文件行号排印：上下各有两条四个字一组的全局读、写，前面的条件决定是否执行。它是虚拟指令，不是实卡调度的逐周期记录。</p>
</div>
</div>
</div>
</section>

看到 `ld.global`，这是从全局内存把东西读到寄存器；还有把 0 移进寄存器的指令，比如装到 r5、r6。再往下，把这个寄存器里的内容乘一个常数，放到另一个寄存器。到最下面就能找到对应的全局写。刚才 Triton 那几行，站的位置比这高了一层。

> **记号**　课上用 r、f 解释整数和浮点寄存器的常见命名。固定文件实际声明的是谓词以及 32、64 位寄存器；同一个 `%r` 前缀也出现在 `mul.f32` 的操作数里。读具体文件时要连指令类型一起看。

<section class="lecture-slide rag-ppt" id="coarsen" aria-labelledby="coarsen-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="coarsen-trace" title="Trace 292 · 重复出现的八组运算"><img src="assets/trace/cs336-06-s292.webp" width="1410" height="815" alt="事件局部：重复出现的八组运算。第 18 行指定每块 128 条线程；第二组地址相差 2,048 字节，也就是 512 个四字节元素。每条线程拿两组各四项。128 × 8 恰好是前面的 1,024，不是 1,024 条线程。" /></figure>
<span lang="en">One thread · eight elements</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=292" title="打开斯坦福讲义的第 292 号事件（新标签页）">Trace 292 · L335</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/triton_gelu-ptx.txt#L18">PTX 原件</a><span>讲述 52:42 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3170" title="从 52:50 打开原片（新标签页，原站可能有声音）" aria-label="从 52:50 打开原片（新标签页，原站可能有声音）"><time>52:50</time></a></span></div></header>
<div>
<h4 id="coarsen-title">重复出现的八组运算</h4>
<p>第 18 行指定每块 128 条线程；第二组地址相差 2,048 字节，也就是 512 个四字节元素。每条线程拿两组各四项。128 × 8 恰好是前面的 1,024，不是 1,024 条线程。</p>
</div>
</div>
</div>
</section>

为什么下面看起来是一组一组重复的？还记得线程粗化吗？这里明明是在看一个线程，它却不只做一个元素，而是八个。这个线程原本没多少工作，编译器给它多分了一些。翻 PTX 的价值就在这里，可以看出下面究竟选了哪种做法。

**学生 · 53:18**　是不是对每个……（53:21 之后的词缺失。）

**讲者**　是不是每个线程各生成一份？这里编一次，同一段给每条线程用。它怎么分清自己？看这两个编号。`%ctaid.x` 标记自己在哪个块里，`%tid.x` 再标记自己是这个块里的哪一条线程。代码相同，用它们算出的地址不同。

### 54:16–57:15　追问：等一次读的时候，能换谁上来？

还有没有问题？我看看怎么切回来。第一条 Triton 内核，大致就是从外面读、算、写出去；PTX 让你看见了底下那些细节。可它仍有大量没规定的事。比方说这个块究竟上哪一个 SM，warp 具体怎样被调度，许多决定在硬件那里，光看这份代码看不出来。

**学生 · 55:09**　那 PTX 是编译器生成的，平常不用自己写？看着很像汇编。

**讲者**　有人会写，如果你真觉得能比编译器干得好。NVIDIA 的编译器一般已经很成熟了。也有些别的加速器，配套还不太成熟，有时确实得伸手到更低的一层帮一把。通常不必这么做。

**学生 · 55:52**　开头有一处不清。假设我的工作被安排在某个 SM 上，走到 load，像 CPU 陷入一次等待。我干等的时候，能不能让别的工作占上来继续做，读完了再把我调回来？

**讲者**　对。换句话说，这个读要等若干周期；这里的线程属于一个 warp，warp 又在一个 SM 上。还记得一个 SM 有多组吗？它可以找别的 warp 去做，等这一组能继续了，调度器再选它。

> **类比的边界**　学生用 CPU 作类比，不等于设备真的做了 CPU 的陷入和现场切换。

**学生 · 56:55、57:01**　有两处听辨缺失，中间双方打断、致歉。

**讲者**　问题是为什么有四个 warp 调度器？具体为什么选这一个数，我也不清楚。

## 一个答案要看一整行时

### 57:15–58:39　下一步，先让整行放得下

预告一下，还有三个例子。GELU 的式子看着花哨，在今天关心的问题上却最简单：各算各的。下一步做 softmax，要把许多项归到一起，先假定一行能放进一个块；再看装不下怎么办；最后是矩阵乘。希望到那时，大家就凑齐了作业里实现 FlashAttention 所需的几样基本功。

<section class="lecture-slide rag-ppt" id="soft-rows" aria-labelledby="soft-rows-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="soft-rows-trace" title="Trace 302 · 同一行的概率要一起分"><img src="assets/trace/cs336-06-s302.webp" width="1411" height="423" alt="事件局部：同一行的概率要一起分。三项都是 0 时，每项得三分之一。下面两个 1 和一个负无穷，前两项各得一半。负无穷是进入指数之前的分数；最后概率才是 0。" /></figure>
<span lang="en">Softmax · row by row</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=302" title="打开斯坦福讲义的第 302 号事件（新标签页）">Trace 302 · L402</a><span>讲述 58:16 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3510" title="从 58:30 打开原片（新标签页，原站可能有声音）" aria-label="从 58:30 打开原片（新标签页，原站可能有声音）"><time>58:30</time></a></span></div></header>
<div>
<h4 id="soft-rows-title">同一行的概率要一起分</h4>
<p>三项都是 0 时，每项得三分之一。下面两个 1 和一个负无穷，前两项各得一半。负无穷是进入指数之前的分数；最后概率才是 0。</p>
</div>
</div>
</div>
</section>

再想一想 softmax 是做什么的。把输入看成一个矩阵，每行取指数，再让这一行归一化。注意力里要用，给输出候选项生成概率也要用。先从大家熟悉的朴素实现来数一数；这部分在作业一里应该见过。

### 58:39–61:19　一行最大值和一行总和，为什么值得专门融合？

<section class="lecture-slide rag-ppt" id="soft-cost" aria-labelledby="soft-cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="soft-cost-trace" title="Trace 317 · 看哪一步又把整张表读了一遍"><img src="assets/trace/cs336-06-s317.webp" width="1411" height="591" alt="事件局部：看哪一步又把整张表读了一遍。减法要读每行最大值，除法也要读每行分母。两次都按每行读一次计，完整简账是读 5MN + 2M、写 3MN + 2M 个元素。第 439 行读数只加了一项 M；口述算的是 MN 的主项。" /></figure>
<span lang="en">max · subtract · exp · sum · divide</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=317" title="打开斯坦福讲义的第 317 号事件（新标签页）">Trace 317 · L437</a><span>讲述 59:00 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3590" title="从 59:50 打开原片（新标签页，原站可能有声音）" aria-label="从 59:50 打开原片（新标签页，原站可能有声音）"><time>59:50</time></a></span></div></header>
<div>
<h4 id="soft-cost-title">看哪一步又把整张表读了一遍</h4>
<p>减法要读每行最大值，除法也要读每行分母。两次都按每行读一次计，完整简账是读 5MN + 2M、写 3MN + 2M 个元素。第 439 行读数只加了一项 M；口述算的是 MN 的主项。</p>
</div>
</div>
</div>
</section>

这里是一个 M 行 N 列的输入。为了数值稳定，先在每一行找最大值，把这一行各项都减去它；逐项求指数，把每行加起来，得到各自的归一化常数，最后再除。算法没什么意外。

可是看看读写。这是普通 PyTorch，这一行是一个操作，那一行又是另一个。没有交给编译器融合时，中间就会不断从 HBM 读、往 HBM 写。大的几项已经是五份 MN 的读、三份 MN 的写。按道理根本不必搬那么多。看看换成 Triton 会是什么样。

<section class="lecture-slide rag-ppt" id="soft-flow" aria-labelledby="soft-flow-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="soft-flow-trace" title="Trace 321 · 从左边挑出第 1 行，跟到最右边"><img src="assets/trace/cs336-06-s321.webp" width="1536" height="426" alt="讲义原图：从左边挑出第 1 行，跟到最右边。原图让 pid 1 取第 1 行。减最大值、求指数与和、相除都在这一个实例里完成。别把这条流水线误读成四次独立的全局写回。" /></figure>
<span lang="en">One program per row</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=321" title="打开斯坦福讲义的第 321 号事件（新标签页）">Trace 321 · L412</a><span>讲述 60:23 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3640" title="从 60:40 打开原片（新标签页，原站可能有声音）" aria-label="从 60:40 打开原片（新标签页，原站可能有声音）"><time>60:40</time></a></span></div></header>
<div>
<h4 id="soft-flow-title">从左边挑出第 1 行，跟到最右边</h4>
<p>原图让 pid 1 取第 1 行。减最大值、求指数与和、相除都在这一个实例里完成。别把这条流水线误读成四次独立的全局写回。</p>
</div>
</div>
</div>
</section>

架子和 GELU 挺像。把外围搭好，中间动手算的部分看起来几乎和刚才的朴素版本一样。区别是这回把一整行交给一个块。为什么？因为要加总、归一化，不能把单独一个数丢进去就知道它的答案。不是逐元素独立，但逐行独立；普通线程块之间没有可直接共用的那片共享内存，刚好这里也不需要跨行交流。

### 61:19–65:23　行号管起点，列号管这一排地址

<section class="lecture-slide rag-ppt" id="soft-grid" aria-labelledby="soft-grid-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="soft-grid-trace" title="Trace 330 · M 决定发几块，N 决定块有多宽"><img src="assets/trace/cs336-06-s330.webp" width="1410" height="535" alt="事件局部：M 决定发几块，N 决定块有多宽。列数 N 向上取不小于它的二次幂，行数 M 就是 program 数。输入、输出各传自己的行步长；这里在列方向直接加偏移，仍假定相邻列相隔一个元素。" /></figure>
<span lang="en">Row stride · block width</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=330" title="打开斯坦福讲义的第 330 号事件（新标签页）">Trace 330 · L456</a><span>讲述 61:19 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）" aria-label="从 62:00 打开原片（新标签页，原站可能有声音）"><time>62:00</time></a></span></div></header>
<div>
<h4 id="soft-grid-title">M 决定发几块，N 决定块有多宽</h4>
<p>列数 N 向上取不小于它的二次幂，行数 M 就是 program 数。输入、输出各传自己的行步长；这里在列方向直接加偏移，仍假定相邻列相隔一个元素。</p>
</div>
</div>
</div>
</section>

Python 这头还是先分配输出。输入 M 乘 N，块宽照着列数取，往上凑成二的幂。那要发多少块？

**课堂应答 · 61:51**　M。对，每行一个。每个块都拿到输入和输出指针，还会拿到 stride。它告诉你要往下走一行，在内存里得走多远。让我把 softmax 内核翻出来。

<section class="lecture-slide rag-ppt" id="soft-ptr" aria-labelledby="soft-ptr-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="soft-ptr-trace" title="Trace 332 · 超出右端的列不参与分母"><img src="assets/trace/cs336-06-s332.webp" width="1582" height="815" alt="事件局部：超出右端的列不参与分母。讲义停在启动事件，图是被调用的函数体。先用行号乘行步长，再加各列偏移。读时屏蔽的列以负无穷参加后续计算，写时只放行真列。前提是这一行至少有一个有限有效分数。" /></figure>
<span lang="en">Row base · column offsets</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=332" title="打开斯坦福讲义的第 332 号事件（新标签页）">Trace 332 · L454</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L463-L485">定义 L463–485</a><span>讲述 62:23 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3800" title="从 63:20 打开原片（新标签页，原站可能有声音）" aria-label="从 63:20 打开原片（新标签页，原站可能有声音）"><time>63:20</time></a></span></div></header>
<div>
<h4 id="soft-ptr-title">超出右端的列不参与分母</h4>
<p>讲义停在启动事件，图是被调用的函数体。先用行号乘行步长，再加各列偏移。读时屏蔽的列以负无穷参加后续计算，写时只放行真列。前提是这一行至少有一个有限有效分数。</p>
</div>
</div>
</div>
</section>

醒过来，我知道自己在哪一行。列的编号从 0 排到块宽之前，假定这一排足够容纳整行。要读哪个地方呢？数据的起点，加上「我是第几行」乘行步长。在这张紧挨着排的表里，跨一行基本上就等于跨过这么多列。再加上那一排列偏移，需要的地址就全有了。

注意读这一句。如果某个位置被挡掉，我填负无穷。为什么不是 0？在 softmax 里面，负无穷过了指数才相当于贡献零。接着的事你已经会了：找最大值，减掉，取指数，加总，相除，写回。

**学生 · 63:51**　问题不可辨。

**讲者**　对，这是一个块能跨完整行的版本。看出来 Triton 在这里为什么省事了吧？东西能放进一个块时，几乎像在写正常的 PyTorch。

**学生 · 64:30**　那列数、行数比块宽大了怎么办？

**讲者**　一般的输入确实可能大得多，我们马上回来讲。

**学生 · 64:44**　如果改成对每一列做 softmax，是不是要……（64:47 的后半句缺失。）

**讲者**　按列做？我想可以。地址原本就是我们在跟踪，可以指定别的位置。应该把步长换成顺着列取数的……准确说是在这儿，把这些偏移乘上行步长，我想是这样。

> **方向别只换一半**　讲者指的是一列里相邻两项怎么找。真正改成按列，还得让一个实例认领一列，改用列起点、行界限和对应的输出地址。不是给刚才任意一个乘号换个数就完成了。

## 一行放不下，先把问题换成求和

### 65:23–66:48　切成四段，是发四块，还是循环四次？

<section class="lecture-slide rag-ppt" id="long-row" aria-labelledby="long-row-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="long-row-trace" title="Trace 346 · 先把同一位置的数加起来"><img src="assets/trace/cs336-06-s346.webp" width="1601" height="703" alt="事件局部：先把同一位置的数加起来。讲义举 4,096 列、块宽 1,024 的例子，口述约四千列。一次只看一段，一共四段。末尾再把各自手里的和合成一项。这是接下来求行和的办法，不是四个 softmax 的拼接。" /></figure>
<span lang="en">A long row · four tiles</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=346" title="打开斯坦福讲义的第 346 号事件（新标签页）">Trace 346 · L496</a><span>讲述 65:30 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=3970" title="从 66:10 打开原片（新标签页，原站可能有声音）" aria-label="从 66:10 打开原片（新标签页，原站可能有声音）"><time>66:10</time></a></span></div></header>
<div>
<h4 id="long-row-title">先把同一位置的数加起来</h4>
<p>讲义举 4,096 列、块宽 1,024 的例子，口述约四千列。一次只看一段，一共四段。末尾再把各自手里的和合成一项。这是接下来求行和的办法，不是四个 softmax 的拼接。</p>
</div>
</div>
</div>
</section>

再往矩阵乘走一步。假设一行装不进一个块，一行四千来列，一次只能管 1,024 个位置，该怎么办？把行切成 tile。这里会有四片。让各个线程依次走过这些片，把自己那一路的数累加起来，最后再对各路的结果做一次归约。

我现在**从 softmax 换成求每行的和**，这样好想得多。库里的行求和没什么好惊讶的，收一张矩阵，给每行算出一个数。

<section class="lecture-slide rag-ppt" id="row-demo" aria-labelledby="row-demo-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="row-demo-trace" title="Trace 352 · 运行的输入和下一幅图不是同一组数"><img src="assets/trace/cs336-06-s352.webp" width="1620" height="535" alt="事件局部：运行的输入和下一幅图不是同一组数。程序实际举了两行各四个数：1 到 4 的和为 10，5 到 8 的和为 26。下一幅手算图特意换成十列，好让最后一片有空位。" /></figure>
<span lang="en">Two rows · two sums</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=352" title="打开斯坦福讲义的第 352 号事件（新标签页）">Trace 352 · L500</a><span>讲述 66:27 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4000" title="从 66:40 打开原片（新标签页，原站可能有声音）" aria-label="从 66:40 打开原片（新标签页，原站可能有声音）"><time>66:40</time></a></span></div></header>
<div>
<h4 id="row-demo-title">运行的输入和下一幅图不是同一组数</h4>
<p>程序实际举了两行各四个数：1 到 4 的和为 10，5 到 8 的和为 26。下一幅手算图特意换成十列，好让最后一片有空位。</p>
</div>
</div>
</div>
</section>

### 66:48–68:21　最后一片只有两个数，另两路怎么办？

<section class="lecture-slide rag-ppt" id="row-tiles" aria-labelledby="row-tiles-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="row-tiles-trace" title="Trace 353 · 沿竖向追四个累加位置"><img src="assets/trace/cs336-06-s353.webp" width="1077" height="871" alt="讲义原图：沿竖向追四个累加位置。从上到下三段，第一段是 3、1、4、1，第二段加上 5、9、2、6。最后一段只有 5、3 有效，另两路不再增加。四路最终为 13、13、6、7，合计 39。" /></figure>
<span lang="en">Ten columns · three tiles</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=353" title="打开斯坦福讲义的第 353 号事件（新标签页）">Trace 353 · L502</a><span>讲述 66:53 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4060" title="从 67:40 打开原片（新标签页，原站可能有声音）" aria-label="从 67:40 打开原片（新标签页，原站可能有声音）"><time>67:40</time></a></span></div></header>
<div>
<h4 id="row-tiles-title">沿竖向追四个累加位置</h4>
<p>从上到下三段，第一段是 3、1、4、1，第二段加上 5、9、2、6。最后一段只有 5、3 有效，另两路不再增加。四路最终为 13、13、6、7，合计 39。</p>
</div>
</div>
</div>
</section>

想象我是 1 号块，管第 1 行，这件事一直没变。新的是一行里现在有好几段。第 0 片负责第 0 到 3 列，第 1 片是 4 到 7 列，最后一片名义上是 8 到 11 列。要开始循环了。

头一轮，四个位置分别留下 3、1、4、1。第二轮，第一个把 5 加到 3 上得 8；第二个把 9 加到 1 上得 10；后面两路把 2 加到 4 上，把 6 加到 1 上。各自只记自己的那份。最后一轮，前两路分别再加 5 和 3。手里是一排累加器，这时才把这一排合起来求和。

### 68:21–71:53　为什么这里需要在块里面写循环？

<section class="lecture-slide rag-ppt" id="row-loop" aria-labelledby="row-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="row-loop-trace" title="Trace 358 · 起点在走，累加器没有重新清空"><img src="assets/trace/cs336-06-s358.webp" width="1430" height="759" alt="事件局部：起点在走，累加器没有重新清空。这是启动事件对应的定义。块宽是一次处理的逻辑位置数；68:59 口头又称它为线程数，不能外推为一一对应。这里按连续行布局算地址，越界不读并补加法单位元 0。" /></figure>
<span lang="en">Accumulator · final reduction</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=358" title="打开斯坦福讲义的第 358 号事件（新标签页）">Trace 358 · L514</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L518-L536">定义 L518–536</a><span>讲述 68:32 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4170" title="从 69:30 打开原片（新标签页，原站可能有声音）" aria-label="从 69:30 打开原片（新标签页，原站可能有声音）"><time>69:30</time></a></span></div></header>
<div>
<h4 id="row-loop-title">起点在走，累加器没有重新清空</h4>
<p>这是启动事件对应的定义。块宽是一次处理的逻辑位置数；68:59 口头又称它为线程数，不能外推为一一对应。这里按连续行布局算地址，越界不读并补加法单位元 0。</p>
</div>
</div>
</div>
</section>

再看代码。醒过来先认领某一行。N 是这一整行的元素数，块宽是每次看的那一段。数据更多，就得反复走：起点为 0、一个块宽、两个块宽，依次跳过去。每一轮构成当前这一片的列偏移，从 HBM 把数拿回来，加到保留下来的累加器。它可能在寄存器里，也可能用到共享内存。

遍历完毕，每一路手中是它沿途捡到的总和。现在做一次 sum，把向量归成标量，再写出。这比上一个例子多了在里面循环的事。只要一次容纳不了全部输入，就得安排这种重复处理。

**学生 · 70:19**　问句起头不可辨，后面提到如果寄存器不够，该放到哪里。

**讲者**　我想你问的是，能不能控制累加器放在哪儿？至少在这段 Triton 程序里没有显式写，留给编译器决定。一般来说，块如果大到一定程度，就得用共享内存了。大家能跟上吗？

<section class="lecture-slide rag-ppt" id="block-tile" aria-labelledby="block-tile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="block-tile-trace" title="Trace 360 · 行先分给一个块，块自己走完所有片"><img src="assets/trace/cs336-06-s360.webp" width="1639" height="591" alt="事件局部：行先分给一个块，块自己走完所有片。网格长度是行数 M，不是片数。两条路径输出都是 10、26。这组四列输入不会检验十列图里的多轮循环；理解循环要回看上一幅图里的尾片。" /></figure>
<span lang="en">One row · one owner</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=360" title="打开斯坦福讲义的第 360 号事件（新标签页）">Trace 360 · L504</a><span>讲述 71:02 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4280" title="从 71:20 打开原片（新标签页，原站可能有声音）" aria-label="从 71:20 打开原片（新标签页，原站可能有声音）"><time>71:20</time></a></span></div></header>
<div>
<h4 id="block-tile-title">行先分给一个块，块自己走完所有片</h4>
<p>网格长度是行数 M，不是片数。两条路径输出都是 10、26。这组四列输入不会检验十列图里的多轮循环；理解循环要回看上一幅图里的尾片。</p>
</div>
</div>
</div>
</section>

为免搞混，再对照一下。做 GELU 时也把一条长带切成几段，可那时每一段都是独立处理的块。这里这些小段不是各自独立的 block，而是 tile。对应整行的才是那个 block，要由它把所有片处理完。这时开始不像一句 PyTorch 就能处理全部输入，因为共享内存里放不下所有数据。

**学生 · 71:40**　……也存在共享内存里吗？（所指词缺失。）

**讲者**　对，这里先当作累加器放在共享内存里。

> **这是假设，不是溢出规则。** 编译器可拆分并分配这排局部状态。寄存器不够还可能发生溢出到 local memory，不能指望状态一定自动转进共享内存。

## 矩阵乘：让相邻输出共用一次读取

### 71:53–73:57　先写一条答得对、却反复跑远路的办法

最后一道大菜是矩阵乘。深度学习的基本功，已经被人优化得不能再熟了。拿两张矩阵相乘，我还想给它加那么一点花样，做完再接一个 ReLU。也不完全是为了玩。线性层做完跟个激活，本来就常见。等一会儿你就知道我为什么特意加它。

<section class="lecture-slide rag-ppt" id="mat-example" aria-labelledby="mat-example-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mat-example-trace" title="Trace 369 · 先用普通算子说清目标"><img src="assets/trace/cs336-06-s369.webp" width="1410" height="479" alt="事件局部：先用普通算子说清目标。两张边长 1,024 的方阵先相乘，再把负数截到 0。这是结果应有的含义，不是要求把乘积先完整写回一次。讲义后面也用 GELU 举例，具体实现选的是 ReLU。" /></figure>
<span lang="en">Matrix product · ReLU</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=369" title="打开斯坦福讲义的第 369 号事件（新标签页）">Trace 369 · L605</a><span>讲述 72:14 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4340" title="从 72:20 打开原片（新标签页，原站可能有声音）" aria-label="从 72:20 打开原片（新标签页，原站可能有声音）"><time>72:20</time></a></span></div></header>
<div>
<h4 id="mat-example-title">先用普通算子说清目标</h4>
<p>两张边长 1,024 的方阵先相乘，再把负数截到 0。这是结果应有的含义，不是要求把乘积先完整写回一次。讲义后面也用 GELU 举例，具体实现选的是 ReLU。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="one-cell" aria-labelledby="one-cell-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-cell-trace" title="Trace 375 · 讲者把落点从右边改到了正中"><img src="assets/trace/cs336-06-s375.webp" width="1410" height="367" alt="事件局部：讲者把落点从右边改到了正中。格子名从 1 起，坐标从 0 起。C5 在第 1 行第 1 列，用 A4、A5、A6 分别乘 B2、B5、B8，再求和。K 枚举的是 A 的列、B 的行。" /></figure>
<span lang="en">A × B · C5</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=375" title="打开斯坦福讲义的第 375 号事件（新标签页）">Trace 375 · L550</a><span>讲述 72:41 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4390" title="从 73:10 打开原片（新标签页，原站可能有声音）" aria-label="从 73:10 打开原片（新标签页，原站可能有声音）"><time>73:10</time></a></span></div></header>
<div>
<h4 id="one-cell-title">讲者把落点从右边改到了正中</h4>
<p>格子名从 1 起，坐标从 0 起。C5 在第 1 行第 1 列，用 A4、A5、A6 分别乘 B2、B5、B8，再求和。K 枚举的是 A 的列、B 的行。</p>
</div>
</div>
</div>
</section>

那怎样造一个矩阵乘内核？A 是 M 行 K 列，B 是 K 行 N 列，结果 C 是 M 行 N 列。先钉死一个格。比如行 1、列 2……还是用行 1、列 1 吧，就是 C5。让 k 一项一项走过去，每步从 HBM 拿出一对数，相乘，加到当前结果上。全走完，把这一个格写出去。这样也是个合法的矩阵乘内核。那它坏在哪儿？

> **行、列的口误**　73:28–73:37 把随 k 变化的轴说成了 A 的行和 B 的列。固定 C 的格子时，恰好是这两者不动。看对应的乘积 $A_{mk}B_{kn}$，变化的是 A 的列号和 B 的行号。后面源码第 654 行也有同样的注释问题。

### 73:57–76:14　两个相邻结果，都去拿 A4、A5、A6

<section class="lecture-slide rag-ppt" id="naive-io" aria-labelledby="naive-io-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="naive-io-trace" title="Trace 385 · 为什么工作越大，每字节的计算却没变多？"><img src="assets/trace/cs336-06-s385.webp" width="1410" height="703" alt="事件局部：为什么工作越大，每字节的计算却没变多？。每个三元组都要拿 A、B 两个数。讲义里的 MKN 表示读数量级；若真的逐对重读且不计缓存，是 2MKN 次元素读，另有 MN 次最终写。C4、C5 共用同一行 A。" /></figure>
<span lang="en">C4 and C5</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=385" title="打开斯坦福讲义的第 385 号事件（新标签页）">Trace 385 · L563</a><span>讲述 73:58 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4510" title="从 75:10 打开原片（新标签页，原站可能有声音）" aria-label="从 75:10 打开原片（新标签页，原站可能有声音）"><time>75:10</time></a></span></div></header>
<div>
<h4 id="naive-io-title">为什么工作越大，每字节的计算却没变多？</h4>
<p>每个三元组都要拿 A、B 两个数。讲义里的 MKN 表示读数量级；若真的逐对重读且不计缓存，是 2MKN 次元素读，另有 MN 次最终写。C4、C5 共用同一行 A。</p>
</div>
</div>
</div>
</section>

它是对的。可是数一下读写，就发现不妙。对每一个 m、n、k 组合都得读，量级是 M 乘 K 乘 N。写的次数倒不是主要矛盾。想起第二讲的算术强度：做的运算除以搬的字节，希望这个比值大一点。现在运算和读数是同一量级，除完是个常数。

仔细看，很多读取明明可以省。算 C4 需要把 A4、A5、A6 拿来。算 C5 呢？还是这三个！能不能只去远处取一次？拿共享内存来试试。

<section class="lecture-slide rag-ppt" id="ideal" aria-labelledby="ideal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ideal-trace" title="Trace 391 · 把整题放近处，代价降到哪里？"><img src="assets/trace/cs336-06-s391.webp" width="1449" height="423" alt="事件局部：把整题放近处，代价降到哪里？。两张输入各读一遍是 MK + KN 个元素，输出写 MN 个。若三条边都同阶，只剩平方级搬运，计算仍是立方级。前提是近处真装得下。" /></figure>
<span lang="en">All inputs on chip?</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=391" title="打开斯坦福讲义的第 391 号事件（新标签页）">Trace 391 · L570</a><span>讲述 75:14 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4570" title="从 76:10 打开原片（新标签页，原站可能有声音）" aria-label="从 76:10 打开原片（新标签页，原站可能有声音）"><time>76:10</time></a></span></div></header>
<div>
<h4 id="ideal-title">把整题放近处，代价降到哪里？</h4>
<p>两张输入各读一遍是 MK + KN 个元素，输出写 MN 个。若三条边都同阶，只剩平方级搬运，计算仍是立方级。前提是近处真装得下。</p>
</div>
</div>
</div>
</section>

走到理想的极端，把整个 A 和 B 都搬进共享内存，然后算 C。这样从外面取的次数就不再按立方长，只按平方长。每个字节摊到的计算就能随边长增加，这正是第二讲说过的理想情形。没有来回重读，取进来，算完，送出去。这个方案又坏在哪里？

通常 A 和 B 根本放不下。

### 76:14–78:36　外面像朴素办法，里面像理想办法

这时要用很经典的一招，tiling。够放多少，就尽量让那一小部分在近处用足。换个说法，从全局看像刚才的朴素办法，从局部看却像那个理想办法。来看这张图，Tatsu 应当也给你们看过。

<section class="lecture-slide rag-ppt" id="gemm" aria-labelledby="gemm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gemm-trace" title="Trace 393 · 先盯住右边的橙色方块"><img src="assets/trace/cs336-06-s393.webp" width="850" height="368" alt="讲义原图：先盯住右边的橙色方块。浅紫色是会用到的 A 行带和 B 列带。深紫色是本轮取进来的两块，绿色标着其中一对行、列和对应结果格。右边橙色块暂存整个结果片的部分和，不能每轮都换一块输出。" /></figure>
<span lang="en">Tiled GEMM</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=393" title="打开斯坦福讲义的第 393 号事件（新标签页）">Trace 393 · L574</a><span>讲述 76:38 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4610" title="从 76:50 打开原片（新标签页，原站可能有声音）" aria-label="从 76:50 打开原片（新标签页，原站可能有声音）"><time>76:50</time></a></span></div></header>
<div>
<h4 id="gemm-title">先盯住右边的橙色方块</h4>
<p>浅紫色是会用到的 A 行带和 B 列带。深紫色是本轮取进来的两块，绿色标着其中一对行、列和对应结果格。右边橙色块暂存整个结果片的部分和，不能每轮都换一块输出。</p>
</div>
</div>
</div>
</section>

原来是 C 每个格子各自算。现在让 C 每一片各自算，一片交给一个线程块，里面一群线程配合。另一个输出片完全可以交给另一个块单独处理。想象自己是一个刚醒来的 Triton 实例，眼前的工作就是右边这一小块。

<section class="lecture-slide rag-ppt" id="sweep" aria-labelledby="sweep-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sweep-trace" title="Trace 401 · 一块固定，两块一起向前走"><img src="assets/trace/cs336-06-s401.webp" width="1544" height="591" alt="事件局部：一块固定，两块一起向前走。A 在固定行带里向右取，B 在固定列带里向下取。一次小矩阵乘只补上 K 轴的一段，扫完才把 C 的这片送出。讲义用共享内存表示片上工作区，并未指定编译后的每个累加值住在哪里。" /></figure>
<span lang="en">Tile pair · partial sum</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=401" title="打开斯坦福讲义的第 401 号事件（新标签页）">Trace 401 · L583</a><span>讲述 77:14 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4700" title="从 78:20 打开原片（新标签页，原站可能有声音）" aria-label="从 78:20 打开原片（新标签页，原站可能有声音）"><time>78:20</time></a></span></div></header>
<div>
<h4 id="sweep-title">一块固定，两块一起向前走</h4>
<p>A 在固定行带里向右取，B 在固定列带里向下取。一次小矩阵乘只补上 K 轴的一段，扫完才把 C 的这片送出。讲义用共享内存表示片上工作区，并未指定编译后的每个累加值住在哪里。</p>
</div>
</div>
</div>
</section>

做法还是沿着 A 的一带行、B 的一带列扫。走到这里，取 A 的这一片和 B 对应的这一片到共享内存。把这两个小矩阵乘起来，这一步正像那个理想情形。结果累加到之前的部分和里。就让这些东西留在近处，一整条扫完，再把输出的这一片写回 HBM。

这样算术强度就能随 tile 边长增长。通常达不到随整张矩阵边长增长的程度，那得什么都放得下才行。不过片能做得够大，也已经很不错了。

### 78:36–79:54　还没写回，顺手做掉激活；先看看地址怎么找

这时有个附带的好处。反正已经在写自己的内核，如果乘法后面还要接一个逐元素激活，在最后加上它非常容易。这就是内核融合。迅速看一下实现。哦，先回来补一件会用到的东西：步长。

<section class="lecture-slide rag-ppt" id="stride" aria-labelledby="stride-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stride-trace" title="Trace 412 · 二维位置为什么落在偏移 6？"><img src="assets/trace/cs336-06-s412.webp" width="1410" height="703" alt="事件局部：二维位置为什么落在偏移 6？。这是从 0 到 7 的两行四列表。换行跨 4，换列跨 1，所以坐标 (1, 2) 的偏移是 1 × 4 + 2 × 1 = 6。转置视图交换两条步长，不能只把行列数调个头。" /></figure>
<span lang="en">Strides · row 1, column 2</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=412" title="打开斯坦福讲义的第 412 号事件（新标签页）">Trace 412 · L597</a><span>讲述 79:03 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4780" title="从 79:40 打开原片（新标签页，原站可能有声音）" aria-label="从 79:40 打开原片（新标签页，原站可能有声音）"><time>79:40</time></a></span></div></header>
<div>
<h4 id="stride-title">二维位置为什么落在偏移 6？</h4>
<p>这是从 0 到 7 的两行四列表。换行跨 4，换列跨 1，所以坐标 (1, 2) 的偏移是 1 × 4 + 2 × 1 = 6。转置视图交换两条步长，不能只把行列数调个头。</p>
</div>
</div>
</div>
</section>

张量是多维数组，内存却是一条线。给我一个行列坐标，怎么知道在线上的位置？行号乘行步长，列号乘列步长，两项加起来。现在往下走一行要跳四格，往右走一列只跳一格。转置的话，这两项就掉个个儿。

### 79:54–82:12　两个编号选输出，第三个方向用来累加

<section class="lecture-slide rag-ppt" id="grid-2d" aria-labelledby="grid-2d-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="grid-2d-trace" title="Trace 422 · 定位 C、选 A 的行和 B 的列"><img src="assets/trace/cs336-06-s422.webp" width="1601" height="647" alt="事件局部：定位 C、选 A 的行和 B 的列。讲者很快略过网格启动。固定设置是 64×64 的输出片，K 每次走 32；两个 program ID 选输出片的行、列。此处预览看得到内核索引区域，不据小字判断光标落在哪一行。" /></figure>
<span lang="en">Two program IDs</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=422" title="打开斯坦福讲义的第 422 号事件（新标签页）">Trace 422 · L622</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L636-L654">定义 L636–654</a><span>讲述 79:57 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4810" title="从 80:10 打开原片（新标签页，原站可能有声音）" aria-label="从 80:10 打开原片（新标签页，原站可能有声音）"><time>80:10</time></a></span></div></header>
<div>
<h4 id="grid-2d-title">定位 C、选 A 的行和 B 的列</h4>
<p>讲者很快略过网格启动。固定设置是 64×64 的输出片，K 每次走 32；两个 program ID 选输出片的行、列。此处预览看得到内核索引区域，不据小字判断光标落在哪一行。</p>
</div>
</div>
</div>
</section>

启动那块没太多新鲜的。醒来，我在第 m、n 块，要给 C 的这一块负责。中间有一串下标操作，概念简单，得小心跟住。我先选 A 的哪些行，再选 B 的哪些行——不，是哪些列。还有一排沿 K 走的编号。由它们和步长算出 A、B 在这一片要取的指针，再准备好一张累加矩阵。

<section class="lecture-slide rag-ppt" id="mat-loop" aria-labelledby="mat-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mat-loop-trace" title="Trace 423 · 两条指针沿不同的轴同步推进"><img src="assets/trace/cs336-06-s423.webp" width="1639" height="871" alt="事件局部：两条指针沿不同的轴同步推进。事件在启动点；局部定义中的累加器是 BLOCK_M × BLOCK_N，不是整张 M × N 的 C。K 的局部下标从 0 开始。两次载入都管 K 尾段，分别还要管 A 的行界和 B 的列界。" /></figure>
<span lang="en">A pointers · B pointers · dot</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=423" title="打开斯坦福讲义的第 423 号事件（新标签页）">Trace 423 · L624</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L657-L668">定义 L657–668</a><span>讲述 80:38 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4870" title="从 81:10 打开原片（新标签页，原站可能有声音）" aria-label="从 81:10 打开原片（新标签页，原站可能有声音）"><time>81:10</time></a></span></div></header>
<div>
<h4 id="mat-loop-title">两条指针沿不同的轴同步推进</h4>
<p>事件在启动点；局部定义中的累加器是 BLOCK_M × BLOCK_N，不是整张 M × N 的 C。K 的局部下标从 0 开始。两次载入都管 K 尾段，分别还要管 A 的行界和 B 的列界。</p>
</div>
</div>
</div>
</section>

接下来很像前面的行归约。只不过现在一边沿 A 的行带走，一边沿 B 的列带往下。取一个小 A 和一个小 B，做一次 dot。只考虑眼前这一小块的时候又像 PyTorch 了，直接说把它们乘起来就行。积加到那张部分和上，再把两边的指针挪到下一对位置。

<section class="lecture-slide rag-ppt" id="epilogue" aria-labelledby="epilogue-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="epilogue-trace" title="Trace 430 · 负数归零的位置在循环之后"><img src="assets/trace/cs336-06-s430.webp" width="1620" height="647" alt="事件局部：负数归零的位置在循环之后。第 671 行已退出缩并循环。此时才对各项和 0 取较大者。把激活搬进循环会改变负项与正项相互抵消的结果；写回还得守住实际的输出边界。" /></figure>
<span lang="en">ReLU · store</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=430" title="打开斯坦福讲义的第 430 号事件（新标签页）">Trace 430 · L624</a><a href="https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py#L670-L675">定义 L670–675</a><span>讲述 81:34 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=4910" title="从 81:50 打开原片（新标签页，原站可能有声音）" aria-label="从 81:50 打开原片（新标签页，原站可能有声音）"><time>81:50</time></a></span></div></header>
<div>
<h4 id="epilogue-title">负数归零的位置在循环之后</h4>
<p>第 671 行已退出缩并循环。此时才对各项和 0 取较大者。把激活搬进循环会改变负项与正项相互抵消的结果；写回还得守住实际的输出边界。</p>
</div>
</div>
</div>
</section>

最开始为什么加了那个小花样？因为现在乘积还在手上，没送回 HBM。想做逐元素非线性，就在这里做。最后再写。虽然有些下标得盯好了，整个算法的形状应该已经能看出来。对这部分有什么问题吗？

## 代码里能指定什么，得让硬件决定什么？

### 82:12–84:21　从一个元素，到一个输出片

<section class="lecture-slide rag-ppt" id="recap" aria-labelledby="recap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="recap-trace" title="Trace 440 · 把四个例子按依赖范围排开"><img src="assets/trace/cs336-06-s440.webp" width="1620" height="703" alt="事件局部：把四个例子按依赖范围排开。逐元素、整行归约、跨片归约、矩阵分块，变化的是算完一个输出前要看多少数据。测总时间看规模变化，查剖析表看底下发生了什么。" /></figure>
<span lang="en">Programming model and hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_06&amp;step=440" title="打开斯坦福讲义的第 440 号事件（新标签页）">Trace 440 · L34</a><span>讲述 82:15 · 预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=xnDHaNUvHBg&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）" aria-label="从 84:00 打开原片（新标签页，原站可能有声音）"><time>84:00</time></a></span></div></header>
<div>
<h4 id="recap-title">把四个例子按依赖范围排开</h4>
<p>逐元素、整行归约、跨片归约、矩阵分块，变化的是算完一个输出前要看多少数据。测总时间看规模变化，查剖析表看底下发生了什么。</p>
</div>
</div>
</div>
</section>

我先收个尾，还有问题等下再问。PyTorch、Triton，甚至 PTX，这些层次上的表达是程序员能控制的。你愿意，当然还可以亲自写 PTX 去做特殊处理。但这不等于看到了全部。实际跑的时候，SM 就那么多个，bank 也是有限的，存储、寄存器都有尺寸。你拿来一个很大的 Transformer、一大堆矩阵，得让它们在这些条件下工作。这正是我们要做 benchmark 和 profile 的理由，得弄清楚纷繁的硬件细节怎样影响时间。

Triton 让我觉得很方便的一点，是可以直接按块思考，不必在这些例子里逐条安排线程怎样同步、共享内存怎样配合。先找出计算该如何分给各块，取来眼前要用的，做完，再写出去。最简单的是逐元素。接着是一行之内做归约，再到一行放不下、第一次动用简单的分片，最后是最典型的分块矩阵乘。单张 GPU 就讲到这里。下次走到多张 GPU 上。

### 84:21–86:36　还可以用什么语言？高维张量要一起读吗？

**学生 · 84:22**　要自己写内核，除了 Triton 还有什么选择？不同选择大概能接近最优到什么程度？

**讲者**　每种语言都有自己的偏好，让某些事好写，让另一些事费事。Triton 是做 Transformer 训练的人开发的，和 Transformer 有关的事，用它通常比较顺手。走到极端，你总可以选 PTX，但不建议把它当第一步。还有别的库，比如 ThunderKittens，还有别的专用语言。也不一定能把它们简单地在一条栈上排出谁高谁低，各自给你的东西不一样。

> **名称存疑**　85:14–85:24 在 ThunderKittens 后还有近似「cute, delirious DSLs」的字幕片段。没有据此补全工具名，讲者也没有给各语言一个固定的性能百分比。

**学生 · 85:31**　换成高维张量的运算呢？是把两个张量整个分给许多线程、线程块，同时取进来算，还是像刚才一样，每次只拿某个部分处理，最后再写出去？（开头的运算名不稳，后面 tensor 也有错词。）

**讲者**　要收尾了，简短说，你问的是一次全读好，还是一次处理单个部分好。抽象地问很难答，要看究竟在做什么计算。也许我们可以课后具体谈。好，下次见。

## 哪些时段没有字幕？

时间按这段录像从零起算，分钟超过 59 仍继续累加。小节取该段首条字幕的起点，到下一段开始为止，显示到整秒；尾段到最后一条字幕结束。开头 **00:00.000–00:05.240**、结尾 **86:36.600–86:41.000** 没有字幕。预览 00:00 和 86:40 可见片头、片尾，不能据此断定空隙里一定没有声音。

<details>
<summary>展开 44 处超过两秒的内部空隙（左列是空隙后的字幕编号）</summary>

空隙只表示这一轨没有覆盖，不推断静音、换屏或漏掉了哪句话。各列从上到下读。

| 后一条 | 无字幕区间 | 后一条 | 无字幕区间 |
| ---: | --- | ---: | --- |
| 128 | 07:12.590–07:16.010 | 1013 | 57:03.020–57:06.620 |
| 325 | 17:23.920–17:27.819 | 1015 | 57:12.760–57:15.660 |
| 392 | 21:21.690–21:25.150 | 1038 | 58:18.180–58:21.480 |
| 395 | 21:33.180–21:36.040 | 1108 | 62:09.210–62:14.210 |
| 396 | 21:37.140–21:44.584 | 1109 | 62:20.940–62:23.860 |
| 461 | 25:21.590–25:24.250 | 1134 | 63:45.330–63:48.950 |
| 516 | 28:25.270–28:28.010 | 1137 | 63:56.123–63:58.590 |
| 580 | 32:02.870–32:05.530 | 1142 | 64:17.710–64:20.570 |
| 635 | 35:01.350–35:03.860 | 1154 | 64:48.990–64:52.530 |
| 645 | 35:31.880–35:34.780 | 1245 | 70:03.290–70:05.865 |
| 649 | 35:44.380–35:51.620 | 1248 | 70:15.260–70:18.320 |
| 652 | 35:57.120–36:03.236 | 1250 | 70:22.013–70:25.520 |
| 794 | 44:36.760–44:39.700 | 1257 | 70:45.340–70:47.978 |
| 822 | 46:09.740–46:12.720 | 1259 | 70:52.660–70:55.480 |
| 826 | 46:26.493–46:33.220 | 1261 | 70:59.540–71:02.320 |
| 865 | 48:29.130–48:32.990 | 1281 | 71:48.620–71:51.460 |
| 885 | 49:45.870–49:48.930 | 1318 | 73:51.300–73:57.720 |
| 895 | 50:11.270–50:15.490 | 1357 | 75:58.380–76:03.280 |
| 948 | 53:23.690–53:27.090 | 1399 | 78:11.080–78:15.340 |
| 959 | 54:12.520–54:16.840 | 1428 | 79:50.540–79:54.810 |
| 960 | 54:17.340–54:21.100 | 1464 | 81:59.540–82:06.260 |
| 964 | 54:27.240–54:32.800 | 1466 | 82:09.020–82:12.200 |

</details>

<details>
<summary>展开字幕明确标作不可辨的 12 处</summary>

列的是含标记的整条字幕区间，可能只有一句中的一小段没辨出。提问残缺时，讲者复述只用来辨认主题。

| 字幕 | 起止 | 所在话题 |
| ---: | --- | --- |
| 378 | 20:31.590–20:35.450 | 共用 SM 的追问，数字残缺 |
| 648 | 35:41.820–35:44.380 | GELU 实现语言的问句 |
| 825 | 46:22.800–46:26.493 | 比较 CUDA 的问句 |
| 877 | 49:20.840–49:22.800 | 数据何时准备好的追问开头 |
| 947 | 53:21.210–53:23.690 | 是否每线程各编一份，后半缺词 |
| 986 | 55:52.490–55:55.635 | load 等待与调度，开头缺词 |
| 1009 | 56:55.780–56:57.520 | 调度器提问的第一处缺词 |
| 1012 | 57:01.140–57:03.020 | 调度器提问的第二处缺词 |
| 1136 | 63:51.110–63:56.123 | 整行能否装下的问答，问题不明 |
| 1153 | 64:47.610–64:48.990 | 按列归一化的问句末尾 |
| 1249 | 70:19.220–70:22.013 | 累加器所在位置的问句开头 |
| 1276 | 71:40.820–71:42.420 | 是否也在共享内存里，主语不清 |

</details>

字幕里有把 Triton 写成近似「try and」「train」「triangle」、把 `tl.load` 听写成 `tf.load`、把 attention 写成 intention 的地方。能与代码、图或紧接着的复述对上的才按相应术语整理。09:01 左右关于 warp 的动词、15:04 关于同址访问的半句、25:04 的异步措辞和 85:31 开始的运算名称，不当作可逐词确认的引语。

## 来源、版本与读图边界

- **课堂**　Percy Liang，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 6 讲，课表 4 月 15 日，Stanford Online 4 月 28 日发布，时长 86:41。按该片英文字幕实质内容依次译述，合并口头重复，非逐字翻译。平台归类为非自动字幕，不代表核过原声。标题含 XLA，课堂没有独立讲解它，编译层次对照见[课程笔记](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=timing)。
- **编程讲义**　[官网 Trace](https://cs336.stanford.edu/lectures/?trace=lecture_06) 和[固定版 Python 源码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py)。Trace 0–441 是顺序事件，不是幻灯片页码。设备函数本身没有逐行执行记录，图中给的是启动位置和对应源代码局部。PTX 局部取[同版编译输出](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/triton_gelu-ptx.txt)。局部重排保留行号，表格可省空列，数字按显示位数取舍；不是另外执行程序所得。
- **版本**　[9 月 12 日课后修订](https://github.com/stanford-cs336/lectures/commit/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e)同时改了带宽估计与执行记录；[修订前记录](https://github.com/stanford-cs336/lectures/blob/8b59b50730766695c2ffedd1a79c50cd09b9eb91/var/traces/lecture_06.json)有 441 个事件，不能混用下标，也不推定它就是授课当日版。本文所有数字链接指向修订后的 442 事件版。课上说到的约数照录其含义，旁注另列修订值。
- **预览与图权**　官方 320 × 180 预览每 10 秒一张，片长内共 521 个抽样位置。能认出相应图、表或代码区域，不表示逐字辨清屏上数字、精确定位鼠标或逐帧校勘。预览不随文转载。原图沿用讲义所引硬件、网格、尾波与计算示意，其中[网格](https://docs.nvidia.com/cuda/parallel-thread-execution/_images/grid-with-CTAs.png)和[尾波](https://developer-blogs.nvidia.com/wp-content/uploads/2019/06/pasted-image-0.png)来自 NVIDIA。录像、代码、字幕、图表权利归各自作者。课堂截图来自 Stanford Online 本讲原片。计时、剖析表与课后修订版分别标出，不是本站运行结果。
