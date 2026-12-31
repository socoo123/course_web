---
title: 并行训练（一）· 课堂译述
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 7 Parallelism · 4 月 20 日
video: Stanford Online · SzpOcwdIL0Y · 81:02
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 逐段整理译稿，非逐字翻译。讲述按 1,312 条英文字幕定位，另有每 10 秒一次的公开视频预览与原片输出截图。未核音。
---

# 并行训练（一）· 课堂译述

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

## 上周还嫌慢的显存，今天怎么变快了？

### 00:05–01:12　从一张卡向外看

好，我们开始。欢迎回来。上星期我们把一张 GPU 打开看，写自己的 kernel，让这一张卡跑快一点。这星期换个问题：能不能再给你几张卡，让同一件事做得更快？

先看这张图。上星期讲的东西都在一格里：高带宽显存 HBM、二级缓存、一级缓存、寄存器，还有一组组流式多处理器，也就是 SM。现在把这格复制四份，或者干脆复制一千份。它们得连起来。怎么连待会儿讲；先问，拿到这么多计算单元，你准备用它们怎样训练一个模型？

<section class="lecture-slide rag-ppt" id="node" aria-labelledby="node-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="node-trace" title="Trace 4 · 别只看一个紫框，顺着粉色线走出去"><img src="assets/trace/cs336-07-s004.webp" width="1600" height="1003" alt="第 4 号事件，main 第 23 行。别只看一个紫框，顺着粉色线走出去。每一列都是一张卡。SM 旁边有寄存器和片上存储，几组 SM 共用下面的 L2 和显存。卡底下接 NVLink，经过 NVSwitch 才通到别的卡。图上画四列是示意，不是每台机器的规格。" /></figure>
<span>别只看一个紫框，顺着粉色线走出去 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=4" title="在新标签打开斯坦福讲义的零基事件 4">Trace 4 · L23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=40" title="从 00:40 打开原片（新标签页，原站可能有声音）" aria-label="从 00:40 打开原片（新标签页，原站可能有声音）"><time>00:40</time></a> · 节点全图</span></div></header>
<div>
<h4 id="node-title">别只看一个紫框，顺着粉色线走出去</h4>
<p>每一列都是一张卡。SM 旁边有寄存器和片上存储，几组 SM 共用下面的 L2 和显存。卡底下接 NVLink，经过 NVSwitch 才通到别的卡。图上画四列是示意，不是每台机器的规格。</p>
</div>
</div>
</div>
</section>

> **读图**　下文沿 Liang 的讲述译述。小节时间对应发言；“预览约”只表示那一帧看得见同一张图、同一段程序或输出窗口，不表示恰好执行了黄色行。点 Trace 编号可到学校的可单步讲义，编号从 0 数。有 Trace 号的图按讲义原图、源码行与事件记录排印；“课堂截图”保留了当时的输出窗口。图下小字和标为编者注的段落是补充说明。

### 01:12–03:17　算术单元等的究竟是什么？

把镜头拉远看，两周在解决相似的事。做加法、乘法的单元，或者 Tensor Core，离它要用的数据很远。一张卡上，那个“远方”可能是 HBM；换到多卡，我现在要用的东西可能干脆在另一张卡上，还得想办法把它搬过来。占用一大堆 GPU 很容易，让它们一直有效地工作很难。要安排好先算什么、在哪算，别把时间都耗在搬东西上。

我们稍微放宽一下“存储层次”的意思。离 SM 很近的是一级缓存和共享内存，最快。再过去是 HBM。上星期我们一直抱怨它慢，今天可要把它算作快的了！在一台机器内跨卡，要过 NVLink 和 NVSwitch；跨机器，可能就要走 InfiniBand 或以太网了，取决于你有什么网络。

<section class="lecture-slide rag-ppt" id="distance" aria-labelledby="distance-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="distance-trace" title="Trace 11 · 同一张卡、同一台机器、不同机器"><img src="assets/trace/cs336-07-s011.webp" width="1600" height="404" alt="第 11 号事件，main 第 32 行。同一张卡、同一台机器、不同机器。从上到下扩大的是取数据的范围。列表把不同系统画成一条层次，是用来问“这个值现在离谁最远”，不能由层次名推出某一台机器的实际吞吐。" /></figure>
<span>同一张卡、同一台机器、不同机器 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=11" title="在新标签打开斯坦福讲义的零基事件 11">Trace 11 · L32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=160" title="从 02:40 打开原片（新标签页，原站可能有声音）" aria-label="从 02:40 打开原片（新标签页，原站可能有声音）"><time>02:40</time></a> · 层次列表</span></div></header>
<div>
<h4 id="distance-title">同一张卡、同一台机器、不同机器</h4>
<p>从上到下扩大的是取数据的范围。列表把不同系统画成一条层次，是用来问“这个值现在离谁最远”，不能由层次名推出某一台机器的实际吞吐。</p>
</div>
</div>
</div>
</section>

上周做融合、分块，是把数据读进共享内存以后，尽量用个够再写回去。这周我们会决定什么值得多留几个副本、什么应该拆成几片，还是为了少让数据跑远路。

### 03:17–04:18　放不下，和等不起

为什么非得用多卡？只说“做大”太含糊。有时把参数、梯度、优化器要记的数以及这一批的激活摆在一起，一张卡的 HBM 就装不下。拿约 192 GB 举例，一万亿个参数的模型怎么塞进去？

另一些时候，一张卡完全放得下，但你不愿意等那么久，想借更多卡的算力。于是就有了一道要算的题：集中放，能用的核少；拆开放，多出来的通信要占带宽。到底怎么切，不能只数有几张卡。

<section class="lecture-slide rag-ppt" id="capacity" aria-labelledby="capacity-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="capacity-trace" title="Trace 16 · 容量不足和计算不足是两种限制"><img src="assets/trace/cs336-07-s016.webp" width="1600" height="404" alt="第 16 号事件，main 第 39 行。容量不足和计算不足是两种限制。只切输入批次，通常能分摊前后向，却仍可能让每卡存一份完整模型。先判断装不下的是哪一项，才能知道这样切有没有用。" /></figure>
<span>容量不足和计算不足是两种限制 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=16" title="在新标签打开斯坦福讲义的零基事件 16">Trace 16 · L39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=230" title="从 03:50 打开原片（新标签页，原站可能有声音）" aria-label="从 03:50 打开原片（新标签页，原站可能有声音）"><time>03:50</time></a> · 两个动机</span></div></header>
<div>
<h4 id="capacity-title">容量不足和计算不足是两种限制</h4>
<p>只切输入批次，通常能分摊前后向，却仍可能让每卡存一份完整模型。先判断装不下的是哪一项，才能知道这样切有没有用。</p>
</div>
</div>
</div>
</section>

> **编者注 · 03:37.890–03:40.670**　型号在字幕中写作 B21，没有据此认定具体产品。即使只给每个参数 2 字节，一万亿个参数也要约 2 TB，例子的容量结论不依赖这处疑词。

### 04:18–05:50　为什么程序和输出要开两个窗口？

到目前为止，这门课的 Python 讲义都是一边执行一边看。今天有点不同。直接运行这份程序时，它会启动多个进程。可我想在这里一行一行带大家走，就给它加了一种特殊的单进程模式。要看真正启动多个进程时各自打出了什么，可以点这个标准输出链接。等会儿我会来回切给大家看。你们别把我这里走过一行，理解成四个进程刚刚一起做完了这件事。

<section class="lecture-slide rag-ppt" id="two-runs" aria-labelledby="two-runs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-runs-trace" title="Trace 17 · 左边看控制流，另开一份输出看各 rank"><img src="assets/trace/cs336-07-s017.webp" width="1600" height="404" alt="第 17 号事件，main 第 43 行。左边看控制流，另开一份输出看各 rank。链接通向另外一次执行保存的 stdout。单步路径只调用 rank 0，并临时把分布式函数换成空操作。下文绿栏的 inspect 才是事件记录；标有 stdout 的绿栏始终来自另一份多进程输出。" /></figure>
<span>左边看控制流，另开一份输出看各 rank · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=17" title="在新标签打开斯坦福讲义的零基事件 17">Trace 17 · L43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=280" title="从 04:40 打开原片（新标签页，原站可能有声音）" aria-label="从 04:40 打开原片（新标签页，原站可能有声音）"><time>04:40</time></a> · 输出入口</span></div></header>
<div>
<h4 id="two-runs-title">左边看控制流，另开一份输出看各 rank</h4>
<p>链接通向另外一次执行保存的 stdout。单步路径只调用 rank 0，并临时把分布式函数换成空操作。下文绿栏的 inspect 才是事件记录；标有 stdout 的绿栏始终来自另一份多进程输出。</p>
</div>
</div>
</div>
</section>

今天分两段。第一段搭积木：先看分布式计算和通信的编程模型，再看硬件，然后在 PyTorch 里找对应的操作，量一量通信到底有多快。第二次作业会碰到这些东西。第二段回到训练，试三种切法：数据并行、张量并行、流水线并行。我们用多层感知机来做，不拿整个 Transformer 把核心计算遮住。好，开始吧。

## 四张卡上摆着一些数，要把什么送到哪里？

### 05:50–08:16　先约定参加的人，再约定动作

这种叫做集合通信的原语，八十年代的并行程序里就有了，不是有了大语言模型才发明的。为什么叫“集合”？你一次说清楚好几台设备之间要完成哪一种搬运，给出一个模式，不去逐条安排这张卡现在应该给那张卡发什么包。这样你写起来轻松，系统也有余地帮你做得更好。这套接口经受了很长时间的检验。

有两个名字，我也觉得有点奇怪，不过并行程序里都这么叫。这里每个 **rank** 对应一个设备，这堂课是一张 GPU，换成 TPU 也可以。图上有 0、1、2、3 四个编号。合起来一共几个？四个。这个数就叫 **world size**。

<section class="lecture-slide rag-ppt" id="rank" aria-labelledby="rank-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rank-trace" title="Trace 26 · 四个编号从 0 开始，世界大小却是 4"><img src="assets/trace/cs336-07-s026.webp" width="1600" height="374" alt="第 26 号事件，collective_operations 第 82 行。四个编号从 0 开始，世界大小却是 4。这里采用一进程一张卡的约定。更一般地，rank 是进程在通信组里的位置，不是机箱插槽号；给硬件重新分配进程，不会改变某个组内编号的含义。" /></figure>
<span>四个编号从 0 开始，世界大小却是 4 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=26" title="在新标签打开斯坦福讲义的零基事件 26">Trace 26 · L82</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=410" title="从 06:50 打开原片（新标签页，原站可能有声音）" aria-label="从 06:50 打开原片（新标签页，原站可能有声音）"><time>06:50</time></a> · 四个蓝框</span></div></header>
<div>
<h4 id="rank-title">四个编号从 0 开始，世界大小却是 4</h4>
<p>这里采用一进程一张卡的约定。更一般地，rank 是进程在通信组里的位置，不是机箱插槽号；给硬件重新分配进程，不会改变某个组内编号的含义。</p>
</div>
</div>
</div>
</section>

每个操作都要说清楚，哪几张卡手里原来有什么，要交到谁手里，中间要不要顺便算点什么。broadcast、scatter、gather、reduce 先用来热身。训练语言模型会反复见到的，是 all-gather、reduce-scatter 和 all-reduce。最后还有个 all-to-all，混合专家模型要用，今天只先认识它。

### 08:16–10:13　每张卡都拿四个数，还是各拿一个？

先挑一个源，随便哪个 rank 都行，姑且挑 0。它手里有一排 0、1、2、3。做完 broadcast，也就是广播，四张卡上都原样放着这排数。这个动作未必在每一步训练最忙的时候出现。想象一开始由某个进程读入检查点，再把同一份初始状态送给大家，这样的事做一次就够了。

<section class="lecture-slide rag-ppt" id="broadcast" aria-labelledby="broadcast-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="broadcast-trace" title="Trace 38 · 发出去的是整行"><img src="assets/trace/cs336-07-s038.webp" width="1600" height="560" alt="第 38 号事件，collective_operations 第 99 行。发出去的是整行。最上面只有 rank 0 提供输入。下面四行的每一行仍然有四个数，连源自己也保留这一行。在这个例子里，复制并没有减少任何一个接收者所需的存储。" /></figure>
<span>发出去的是整行 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=38" title="在新标签打开斯坦福讲义的零基事件 38">Trace 38 · L99</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=530" title="从 08:50 打开原片（新标签页，原站可能有声音）" aria-label="从 08:50 打开原片（新标签页，原站可能有声音）"><time>08:50</time></a> · 四份相同的输出</span></div></header>
<div>
<h4 id="broadcast-title">发出去的是整行</h4>
<p>最上面只有 rank 0 提供输入。下面四行的每一行仍然有四个数，连源自己也保留这一行。在这个例子里，复制并没有减少任何一个接收者所需的存储。</p>
</div>
</div>
</div>
</section>

现在做 scatter。还是 rank 0 上这四个数，按参加的设备数切开。第 0 份给谁？rank 0 自己留下 0。rank 1 拿 1，接着是 2 和 3。这一步只把大张量从一个地方分到几个地方。想想它有什么用：如果接下来各人能只管手里这块，就能各算各的。我们先学它，为的是一会儿看懂 reduce-scatter。

<section class="lecture-slide rag-ppt" id="scatter" aria-labelledby="scatter-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scatter-trace" title="Trace 45 · 同一个起点，片长从四变成一"><img src="assets/trace/cs336-07-s045.webp" width="1600" height="560" alt="第 45 号事件，collective_operations 第 111 行。同一个起点，片长从四变成一。这里切成四个单元素片。编号和数据恰好一样只是为了演示；若原来是 7、5、2、9，rank 1 取得的就是 5，并不由自己的编号生成值。" /></figure>
<span>同一个起点，片长从四变成一 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=45" title="在新标签打开斯坦福讲义的零基事件 45">Trace 45 · L111</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=580" title="从 09:40 打开原片（新标签页，原站可能有声音）" aria-label="从 09:40 打开原片（新标签页，原站可能有声音）"><time>09:40</time></a> · 分发后的四行</span></div></header>
<div>
<h4 id="scatter-title">同一个起点，片长从四变成一</h4>
<p>这里切成四个单元素片。编号和数据恰好一样只是为了演示；若原来是 7、5、2、9，rank 1 取得的就是 5，并不由自己的编号生成值。</p>
</div>
</div>
</div>
</section>

### 10:13–12:32　从四个地方收回来，要一排还是一个数？

把方向掉过来试试。每个 rank 上有一小片，指定 rank 0 为接收者，让它把大家的片段依次接起来。这就是 gather。先学会只在一个地方拼好，稍后就知道怎样让所有地方都有一份。

<section class="lecture-slide rag-ppt" id="gather" aria-labelledby="gather-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gather-trace" title="Trace 52 · 只在指定的终点拼接"><img src="assets/trace/cs336-07-s052.webp" width="1600" height="560" alt="第 52 号事件，collective_operations 第 123 行。只在指定的终点拼接。上面是四个输入，下面是 rank 0 的结果。保留了每个数字，也保留了它们的位置。讲义这里没有给其他三个 rank 指定同样的输出。" /></figure>
<span>只在指定的终点拼接 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=52" title="在新标签打开斯坦福讲义的零基事件 52">Trace 52 · L123</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=640" title="从 10:40 打开原片（新标签页，原站可能有声音）" aria-label="从 10:40 打开原片（新标签页，原站可能有声音）"><time>10:40</time></a> · 拼回整行</span></div></header>
<div>
<h4 id="gather-title">只在指定的终点拼接</h4>
<p>上面是四个输入，下面是 rank 0 的结果。保留了每个数字，也保留了它们的位置。讲义这里没有给其他三个 rank 指定同样的输出。</p>
</div>
</div>
</div>
</section>

> **字幕辨析 · 10:13.690–10:17.170**　字幕把 scatter 的反向也记成了 scatter。接下来的解释和这里的输入输出都指向 gather。这是方向相反，并非说带丢弃或重排的任意操作都可逆。

写过函数式程序的同学大概认识 reduce。从跟刚才一样的起点开始，或者说得更准确些，每个 rank 都有自己的数据。选一个归约运算，把大家的贡献合到一起，结果也写到 rank 0。比如加法，0 加 1 加 2 加 3，得到 6。按这个直觉，刚才 gather 也像把“合起来”的动作换成了拼接。接下来讲 all-reduce 会用到这个区别。

<section class="lecture-slide rag-ppt" id="reduce" aria-labelledby="reduce-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reduce-trace" title="Trace 59 · 没有把 6 接在原列表后面"><img src="assets/trace/cs336-07-s059.webp" width="1600" height="612" alt="第 59 号事件，collective_operations 第 135 行。没有把 6 接在原列表后面。每人给一个数，四个数被合成一个数，只有目标拿到它。拼接得保持顺序，不能照搬交换律来实现；这里的类比只说明都把贡献收向一处。" /></figure>
<span>没有把 6 接在原列表后面 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=59" title="在新标签打开斯坦福讲义的零基事件 59">Trace 59 · L135</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=680" title="从 11:20 打开原片（新标签页，原站可能有声音）" aria-label="从 11:20 打开原片（新标签页，原站可能有声音）"><time>11:20</time></a> · 求和行</span></div></header>
<div>
<h4 id="reduce-title">没有把 6 接在原列表后面</h4>
<p>每人给一个数，四个数被合成一个数，只有目标拿到它。拼接得保持顺序，不能照搬交换律来实现；这里的类比只说明都把贡献收向一处。</p>
</div>
</div>
</div>
</section>

我先停一下。这几个都是热身。对于什么叫集合通信，或者广播、分发、收集和归约，有疑问吗？

**同学 · 11:59**　问题开头缺词。按讲者复述，问的是：这跟 NumPy 里的 broadcasting 有关系吗？

**Liang**　概念上都像把一个东西用到很多地方。比方说在 NumPy 里让一个标量跟整个张量一起运算。这里讲的却是不同设备之间真正要通信，落实起来是两件事。

### 12:32–13:43　把拼接结果发给每一个人

现在做点更有意思的。记得 gather 吧？拿四个地方的小片，在一个接收者那里拼成一整行。把接收者从“只给 0”换成“每一位都给”，就成了 all-gather。**all 说的是谁能拿到结果。**

<section class="lecture-slide rag-ppt" id="all-gather" aria-labelledby="all-gather-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="all-gather-trace" title="Trace 69 · 各交一个不同的位置，人人拿到相同的顺序"><img src="assets/trace/cs336-07-s069.webp" width="1600" height="716" alt="第 69 号事件，collective_operations 第 150 行。各交一个不同的位置，人人拿到相同的顺序。对照上一个 gather，输入没换。输出从一行变成四行，每行都是 0、1、2、3。即使 rank 3 最早发完，它贡献的 3 仍排在末位。" /></figure>
<span>各交一个不同的位置，人人拿到相同的顺序 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=69" title="在新标签打开斯坦福讲义的零基事件 69">Trace 69 · L150</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=790" title="从 13:10 打开原片（新标签页，原站可能有声音）" aria-label="从 13:10 打开原片（新标签页，原站可能有声音）"><time>13:10</time></a> · 每一行都有四个数</span></div></header>
<div>
<h4 id="all-gather-title">各交一个不同的位置，人人拿到相同的顺序</h4>
<p>对照上一个 gather，输入没换。输出从一行变成四行，每行都是 0、1、2、3。即使 rank 3 最早发完，它贡献的 3 仍排在末位。</p>
</div>
</div>
</div>
</section>

这以后会反复出现。现在不必把后面的算法全弄清楚，先设想：每人平时只替模型保管一部分参数，要做前向时却得用完整的一层。那就先把大家的参数片收齐。训练时你会一再看到，把东西聚起来做一件事，拆开，再聚起来，再拆开。

### 13:43–15:18　相加以后，不让每个人都存整排

再试 reduce-scatter。这回不是每人只给一个数，而是四张卡每张都有一个向量。刚才 reduce 把 0、1、2、3 合成了 6。现在把四个向量上下排好，对每一个位置各做一次归约，再把这些结果交给不同的 rank。

<section class="lecture-slide rag-ppt" id="reduce-scatter" aria-labelledby="reduce-scatter-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reduce-scatter-trace" title="Trace 79 · 从上向下加，从左向右分"><img src="assets/trace/cs336-07-s079.webp" width="1600" height="716" alt="第 79 号事件，collective_operations 第 165 行。从上向下加，从左向右分。第一列 0＋1＋2＋3 得 6，归 rank 0；第二列 1＋2＋3＋4 得 10，归 rank 1。余下两列得 14、18，分别归 rank 2、3。每个结果只保留一份，但算它用到了四个输入。" /></figure>
<span>从上向下加，从左向右分 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=79" title="在新标签打开斯坦福讲义的零基事件 79">Trace 79 · L165</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=880" title="从 14:40 打开原片（新标签页，原站可能有声音）" aria-label="从 14:40 打开原片（新标签页，原站可能有声音）"><time>14:40</time></a> · 四列分别相加</span></div></header>
<div>
<h4 id="reduce-scatter-title">从上向下加，从左向右分</h4>
<p>第一列 0＋1＋2＋3 得 6，归 rank 0；第二列 1＋2＋3＋4 得 10，归 rank 1。余下两列得 14、18，分别归 rank 2、3。每个结果只保留一份，但算它用到了四个输入。</p>
</div>
</div>
</div>
</section>

第一列我加完是 6，下一列是 10，第三、第四列也各自做完。预告一下用途：反向传播时，不同 GPU 处理了不同的数据，每个参数上的梯度要把各份贡献加起来。但加完以后不必所有人都保管全部结果。可以在这一步把存储也分掉。

### 15:18–16:48　每人一片已经是和了，还能再做什么？

最后看 all-reduce。要是弄懂了刚才的两个动作，把它们前后接上就行。输入还是那四行。先做 reduce-scatter，6、10、14、18 分住在四个地方。接一个 all-gather，把它们并到同一处——准确地说，在每一处都拼好一份。

<section class="lecture-slide rag-ppt" id="all-reduce" aria-labelledby="all-reduce-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="all-reduce-trace" title="Trace 89 · 变化的是存放位置，不是再加一次"><img src="assets/trace/cs336-07-s089.webp" width="1600" height="716" alt="第 89 号事件，collective_operations 第 180 行。变化的是存放位置，不是再加一次。看每行第二格，都是 10，而不是 40。第二段只收集每个所有者的一片。这里说两种写法结果相同，并未规定库内部只能按这两次调用执行。" /></figure>
<span>变化的是存放位置，不是再加一次 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=89" title="在新标签打开斯坦福讲义的零基事件 89">Trace 89 · L180</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）" aria-label="从 16:00 打开原片（新标签页，原站可能有声音）"><time>16:00</time></a> · 四份列和</span></div></header>
<div>
<h4 id="all-reduce-title">变化的是存放位置，不是再加一次</h4>
<p>看每行第二格，都是 10，而不是 40。第二段只收集每个所有者的一片。这里说两种写法结果相同，并未规定库内部只能按这两次调用执行。</p>
</div>
</div>
</div>
</section>

其实 all-reduce 反而最容易说：一人一个张量，按位置合并，这里是求和，然后把结果复制给大家。我们做最基本的数据并行时就先用这一种，各卡汇合梯度，每卡保留完整参数。等要做 ZeRO 或 FSDP 那样更细的安排，就有理由把它拆开，能在中间插进别的动作，自己管哪些东西放在哪。现在只记住完整的 all-reduce 也够用。

> **编者注 · 15:21.080–15:25.280**　字幕中的 “all reduce gather” 不另立一个操作。讲者随后明确说先分散列和、再汇集；讲义第 169 行也是这个组合。

### 16:48–18:16　如果每张卡都要寄给每张卡

还有 all-to-all。某种意义上它最一般：我可以指定，从这个 rank 到另一个 rank，各自送哪一份消息。看 rank 0 这一行。第一个 0 要给 0，也就是自己留着；1 给 rank 1，2 给 rank 2，3 给 rank 3。再换我做 rank 1，我手里的 4 给 0，5 留下，6 给 2，7 给 3。

<section class="lecture-slide rag-ppt" id="transpose" aria-labelledby="transpose-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="transpose-trace" title="Trace 100 · 寄出时的位置表示目的地，收回时的位置表示发件人"><img src="assets/trace/cs336-07-s100.webp" width="1600" height="924" alt="第 100 号事件，collective_operations 第 196 行。寄出时的位置表示目的地，收回时的位置表示发件人。四个输入行是 0 到 15 连续排开的四段。rank 0 收到第 0 列的 0、4、8、12；rank 1 收到 1、5、9、13。看数字 6：它从第 1 行第 2 列，去到第 2 行第 1 列。没有求和。" /></figure>
<span>寄出时的位置表示目的地，收回时的位置表示发件人 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=100" title="在新标签打开斯坦福讲义的零基事件 100">Trace 100 · L196</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a> · 按目的地取列</span></div></header>
<div>
<h4 id="transpose-title">寄出时的位置表示目的地，收回时的位置表示发件人</h4>
<p>四个输入行是 0 到 15 连续排开的四段。rank 0 收到第 0 列的 0、4、8、12；rank 1 收到 1、5、9、13。看数字 6：它从第 1 行第 2 列，去到第 2 行第 1 列。没有求和。</p>
</div>
</div>
</div>
</section>

所以第几个位置，就说这份东西最后要去哪。现在站到接收一侧：谁给 rank 0 寄了东西？大家都寄了第 0 列。rank 1 呢？所有人各给它第 1 列。依此类推。

### 18:16–19:44　不是大家都拿一样多时，为什么还要它？

训练混合专家模型的时候，每个 rank 可能既有一部分数据，又管着若干专家。关键在于**动态路由**：得真的看见数据，才知道该把这一个激活交给哪几个专家。它们可不一定在本卡上。于是大家都得给别处发，也都可能从别处收。

<section class="lecture-slide rag-ppt" id="experts" aria-labelledby="experts-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="experts-trace" title="Trace 104 · 转置只是最整齐的一种分法"><img src="assets/trace/cs336-07-s104.webp" width="1600" height="456" alt="第 104 号事件，collective_operations 第 201 行。转置只是最整齐的一种分法。一个格子也可以是一包向量。如果每对收发者之间的包等长，把包当元素就像转置。包长不同则需要收发双方约好各段的长度。操作名不替路由器分配负载。" /></figure>
<span>转置只是最整齐的一种分法 · collective_operations</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=104" title="在新标签打开斯坦福讲义的零基事件 104">Trace 104 · L201</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1150" title="从 19:10 打开原片（新标签页，原站可能有声音）" aria-label="从 19:10 打开原片（新标签页，原站可能有声音）"><time>19:10</time></a> · 均分和不均分</span></div></header>
<div>
<h4 id="experts-title">转置只是最整齐的一种分法</h4>
<p>一个格子也可以是一包向量。如果每对收发者之间的包等长，把包当元素就像转置。包长不同则需要收发双方约好各段的长度。操作名不替路由器分配负载。</p>
</div>
</div>
</div>
</section>

刚才每个发件人给每个收件人的字节数都一样，才有那张整齐的转置图。原则上也能指定不等量的切分，我没在这里展开。可我们希望尽可能均衡。回想讲 MoE 时费心做的负载均衡，理想状态是把流量也弄得像图里这么匀。

> **编者注**　19:27 附近回指上次课时有词不可辨。对“可以不等分”，要分清具体接口；[不均匀切分的收件单](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-ledger)给出逐对核对的方法。

### 19:44–21:53　目标非得叫 0 吗？这些名字是不是代码？

一下讲了很多名字，我给几个记法。reduce 通常用可以结合、可以交换的运算，比如求和、最大值、最小值。scatter 把东西散开，gather 收回来。all 指所有设备都是目的地，像 all-reduce 和 all-gather。好，先停一下，还有问题吗？

**同学 · 20:31**　问题中间有两处听辨缺口。比如 gather 到 rank 0，这个 0 每次都是同一张 GPU，还是能变？

**Liang**　你问的是 gather 或 reduce 把输出写到哪儿。一直用 0 只是因为我随手选了它。你可以在调用的时候指定目标 rank，到那时候就要定下来，不必很早以前就写死。

**同学 · 21:27**　这些只是概念上的积木，对吗？后面两处词句不可辨。

**Liang**　是问现在讲的究竟是概念还是代码？我眼下只是在讲概念，很快就会看到它们在程序里长什么样。

> **画面回看**　约 21:00–21:20，抽样里又见到前面 gather 和 reduce 的输入输出。指定根 rank 的操作和每人都能拿结果的操作要分开看。

## 通信库为什么要先认路？

### 21:53–23:14　两台普通电脑拼到一起是什么样？

先别急着进代码。我们已经知道 GPU 里面有什么，还差它们之间怎么连。看这张很有年代感的图。一台服务器里有 CPU、内存，有一条 PCIe 总线，下面挂着几张 GPU。想到以前电脑怎么接外设就行。再用以太网把这台机器和另一台连起来。

<section class="lecture-slide rag-ppt" id="classic" aria-labelledby="classic-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="classic-trace" title="Trace 113 · 同机看下面的总线，跨机看上面的横线"><img src="assets/trace/cs336-07-s113.webp" width="1600" height="926" alt="第 113 号事件，hardware 第 211 行。同机看下面的总线，跨机看上面的横线。左右各是一台服务器，CPU 和内存在中间，绿色的卡挂在各自的 PCIe 下面。要从左边的卡去右边，得走出本机。图内设备个数与前面四个 rank 的玩具例子无关。" /></figure>
<span>同机看下面的总线，跨机看上面的横线 · hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=113" title="在新标签打开斯坦福讲义的零基事件 113">Trace 113 · L211</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1340" title="从 22:20 打开原片（新标签页，原站可能有声音）" aria-label="从 22:20 打开原片（新标签页，原站可能有声音）"><time>22:20</time></a> · 两台服务器</span></div></header>
<div>
<h4 id="classic-title">同机看下面的总线，跨机看上面的横线</h4>
<p>左右各是一台服务器，CPU 和内存在中间，绿色的卡挂在各自的 PCIe 下面。要从左边的卡去右边，得走出本机。图内设备个数与前面四个 rank 的玩具例子无关。</p>
</div>
</div>
</div>
</section>

这是一种特定的连接方式，也就是一种拓扑。同一个节点里的卡靠 PCIe 通信，跨节点就得一路走到以太网。比方说你买了游戏卡，去找朋友，说咱们合伙训个大模型吧，大概就是这么接。

### 23:14–24:51　一个交换域里能跑多快？

如果是专为训练搭的机器，更像一开始那张图，里面有 NVLink、NVSwitch，外面接 InfiniBand。下面这些数先说明一下：一台八卡很常见；一组 256 台是我为了说明问题随手取的。

<section class="lecture-slide rag-ppt" id="fabric" aria-labelledby="fabric-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fabric-trace" title="Trace 119 · 先分清“到交换机”和“到显存”"><img src="assets/trace/cs336-07-s119.webp" width="1600" height="456" alt="第 119 号事件，hardware 第 219 行。先分清“到交换机”和“到显存”。图回到开头那组连接。讲义举 NVLink 5 的总带宽 1.8 TB/s 和 B200 HBM 的 8 TB/s 作量级比较；节点间示例又降到约 0.05 TB/s。三行不是对同一对端、同一方向所做的测速。" /></figure>
<span>先分清“到交换机”和“到显存” · hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=119" title="在新标签打开斯坦福讲义的零基事件 119">Trace 119 · L219</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1480" title="从 24:40 打开原片（新标签页，原站可能有声音）" aria-label="从 24:40 打开原片（新标签页，原站可能有声音）"><time>24:40</time></a> · 节点图与带宽行</span></div></header>
<div>
<h4 id="fabric-title">先分清“到交换机”和“到显存”</h4>
<p>图回到开头那组连接。讲义举 NVLink 5 的总带宽 1.8 TB/s 和 B200 HBM 的 8 TB/s 作量级比较；节点间示例又降到约 0.05 TB/s。三行不是对同一对端、同一方向所做的测速。</p>
</div>
</div>
</div>
</section>

这里每个 GPU 都用 NVLink 连到交换机。给大家校准一下感觉：总带宽每秒 1.8 TB，跟前面说的 HBM 每秒 8 TB 相比，大约慢四倍。跨设备能这样已经很快了，可仍赶不上本地 HBM，再往里又比不上共享内存。好在写程序时可以想象自己从一张卡到任意另一张卡；要先到交换机、再从交换机转到目的地，这条路由硬件来走。

### 24:51–26:18　为什么把第九张卡放哪儿值得专门问？

机器越来越多，总有不能再用同一个 NVSwitch 连起来的时候。把节点组成一个 pod，节点之间可用 InfiniBand。数据从 GPU 经 PCIe，经过相应的网络适配器和专用链路，这一层的速率就低了。再向外，大到要把许多这样的组连起来，在这个例子里就靠以太网。按传统路径还会经过 CPU，代价又上去了。

跟存储层次很像。你想覆盖的范围越大，通常就越难维持最里面的速度。不能假设一台交换机把十万张 GPU 全接上，任意两张之间都跟机内一样快。

### 26:18–27:42　让 CPU 让开的究竟是哪一段？

刚才说走不走 CPU，是硬件上很重要的一点。传统的以太网路径要先把东西拷出来，到操作系统的内核套接字缓冲。这里说 kernel 可不是 GPU 上跑的那个 kernel。还要组装网络包、送到网卡、再发走。这一串动作会添不少延迟。

<section class="lecture-slide rag-ppt" id="rdma" aria-labelledby="rdma-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rdma-trace" title="Trace 125 · 把大块载荷直接送到设备内存"><img src="assets/trace/cs336-07-s125.webp" width="1600" height="456" alt="第 125 号事件，hardware 第 226 行。把大块载荷直接送到设备内存。要缩短的是数据逐次绕经主机内存与网络栈的路径。建立连接、登记内存、安排传输还有控制工作。能直达并不等于整个程序不需要 CPU，也不是插上任意一张网卡就行。" /></figure>
<span>把大块载荷直接送到设备内存 · hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=125" title="在新标签打开斯坦福讲义的零基事件 125">Trace 125 · L226</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1650" title="从 27:30 打开原片（新标签页，原站可能有声音）" aria-label="从 27:30 打开原片（新标签页，原站可能有声音）"><time>27:30</time></a> · 绕开 CPU 的数据路径</span></div></header>
<div>
<h4 id="rdma-title">把大块载荷直接送到设备内存</h4>
<p>要缩短的是数据逐次绕经主机内存与网络栈的路径。建立连接、登记内存、安排传输还有控制工作。能直达并不等于整个程序不需要 CPU，也不是插上任意一张网卡就行。</p>
</div>
</div>
</div>
</section>

有一种能力叫远程直接内存访问，RDMA。可以把目标理解为，设备要读写另一头的显存，不必让 CPU 逐次中转大块内容。讲者把 NVLink、NVSwitch 域内的直接访问也放在这个直觉下理解。InfiniBand 可以支持这类操作，而刚才那种普通以太网路径做不到。

> **编者注**　这里用“直达”串起几种硬件。产品名要分开：机内 GPU 之间的对等访问，和网卡等外设通过 PCIe 直接交换 GPU 数据的 GPUDirect RDMA，不是同一套接口。后者还有设备、驱动和拓扑前提。

### 27:42–29:43　把高速圈子做大，或者把外面的网做快

有两个进展值得一提。一个是把高速互连向外扩。平常我们可能只有八张卡连得特别快，一出去速度就掉下来了。有条件买更大的机器，像 NVL72，可以把 72 张 GPU 放在一个 NVLink 域里。讲到怎么装进机柜时，我这里是按九组、每组八张来描述的。

<section class="lecture-slide rag-ppt" id="rack" aria-labelledby="rack-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rack-trace" title="Trace 127 · 看总数，更要看哪一类托盘在装 GPU"><img src="assets/trace/cs336-07-s127.webp" width="1600" height="404" alt="第 127 号事件，hardware 第 229 行。看总数，更要看哪一类托盘在装 GPU。讲义这行的分组与 NVIDIA 的 DGX GB200 / GB300 NVL72 硬件手册不同。手册列出 18 个计算托盘，每个装 2 个 Grace CPU、4 个 GPU，另有 9 个 NVLink 交换托盘。18 × 4 仍是 72，不能把交换托盘当计算托盘数。" /></figure>
<span>看总数，更要看哪一类托盘在装 GPU · hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=127" title="在新标签打开斯坦福讲义的零基事件 127">Trace 127 · L229</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1690" title="从 28:10 打开原片（新标签页，原站可能有声音）" aria-label="从 28:10 打开原片（新标签页，原站可能有声音）"><time>28:10</time></a> · NVL72 和 RoCE</span></div></header>
<div>
<h4 id="rack-title">看总数，更要看哪一类托盘在装 GPU</h4>
<p>讲义这行的分组与 NVIDIA 的 DGX GB200 / GB300 NVL72 硬件手册不同。手册列出 18 个计算托盘，每个装 2 个 Grace CPU、4 个 GPU，另有 9 个 NVLink 交换托盘。18 × 4 仍是 72，不能把交换托盘当计算托盘数。</p>
</div>
</div>
</div>
</section>

另一个进展来自以太网。普通路径刚才说过了，可还有 RoCE，也就是在融合以太网上提供 RDMA，同样可以让数据不再由 CPU 逐包中转。InfiniBand 很贵，走这条路也有机会拿到不错的性能。Meta 有论文讨论过这样的尝试。至于具体哪次训练真的用了它，这里不下结论。

> **字幕边界 · 29:35.020–29:38.480**　指称某项训练的词缺失，后面本来也是不确定的说法；不能把它写成已证实的集群配置。

### 29:43–31:04　写一个求和，谁去挑路线、发数据？

把硬件再串一下：一个范围里有 NVLink 接 NVSwitch，可能是 8 张也可能是 72 张；出去再走 InfiniBand。现在轮到程序。下面一层有 NVIDIA 的集合通信库 NCCL，读起来像 nickel。上面说“我要一次 all-reduce”，下面要把它变成设备之间真正传送的数据。

<section class="lecture-slide rag-ppt" id="nccl" aria-labelledby="nccl-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="nccl-trace" title="Trace 133 · 认识拓扑、选路、发起工作"><img src="assets/trace/cs336-07-s133.webp" width="1600" height="508" alt="第 133 号事件，hardware 第 236 行。认识拓扑、选路、发起工作。先辨认节点和交换机、卡之间能走 NVLink 还是 PCIe，再决定传输路径。最后一行提醒你，通信也会用到 GPU kernel，不能假定它和计算毫无资源竞争。" /></figure>
<span>认识拓扑、选路、发起工作 · hardware</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=133" title="在新标签打开斯坦福讲义的零基事件 133">Trace 133 · L236</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=1840" title="从 30:40 打开原片（新标签页，原站可能有声音）" aria-label="从 30:40 打开原片（新标签页，原站可能有声音）"><time>30:40</time></a> · NCCL 三项工作</span></div></header>
<div>
<h4 id="nccl-title">认识拓扑、选路、发起工作</h4>
<p>先辨认节点和交换机、卡之间能走 NVLink 还是 PCIe，再决定传输路径。最后一行提醒你，通信也会用到 GPU kernel，不能假定它和计算毫无资源竞争。</p>
</div>
</div>
</div>
</section>

所以它得先摸清硬件长什么样，找出各张卡之间的路径，再发起 GPU kernel 去收发。我们总说 GPU 上的计算要靠 kernel，别忘了，还有专门负责通信的 kernel。今天不会再钻到 NCCL 里面去。去看 PyTorch 以前，硬件这段有问题吗？

### 31:04–36:13　问答：托盘、RDMA、跨机优化、第九张卡和 TPU

**同学 · 31:14**　rack 和 tray，实际长什么样？

**Liang**　你问物理上是什么？我不是做硬件的。机柜就是你在数据中心里见过的那种架子。一个个托盘叠在里面，有 CPU，连着 GPU，再一起接到 NVSwitch 上。

> **编者注**　31:45 的 G 解释被字幕标了疑词。讲者接着按“两颗 CPU，每颗连四张卡，每盘八张”说明。这个分组和上面讲义一致，但不符合上方读图说明中 DGX 的计算托盘规格；保留两边的区别。

**现场 · 32:07**　同学提问和讲者复述中间都有不可辨部分。能从后面的回答确定，他们在分辨 RDMA 和几种互连的关系。

**Liang**　可以把 RDMA 理解成希望实现的一种操作：一头要能读写另一头的内存。实现办法不止一种。前面说的 NVLink、NVSwitch，还有 InfiniBand，说的是有什么硬件、线和交换机；另一边问的是通信时能做什么。

**现场 · 33:04**　追问不可辨。讲者又举 RoCE 作为另一种实现途径；33:15 的修饰词不确定，33:21 的短句不可辨。

**同学 · 33:33**　NCCL 对多节点集群有优化吗？中间一句有缺词。走 RDMA 的情况下，它会是最优的吗？

**Liang**　具体做过哪些优化、哪些没做，我不知道。我只能说，大语言模型的主要供应商就是 NVIDIA 的重要客户，整个技术栈都在为这些模型的训练和推理优化。要说他们没考虑这类负载，我会很意外。

**同学 · 34:32**　原问不可辨。按讲者复述：如果有九张 GPU，工作怎么分？

**Liang**　要看第九张落在什么地方。比如一台机器八张，第九张单独落到另一台，中间又没有 NVLink，它没加多少算力，你跟它说一次话却很贵。这种分法可能很糟。如果九张都在同一个 NVSwitch 域里，就合理得多。再答最后一个问题。

**同学 · 35:39**　这和 TPU 有什么区别？

**Liang**　之前有人介绍过一些 TPU 的情况。让我想想，现在能简短说什么……一般来说 TPU 的构造要简单些。要把刚才每个部件逐一对应过去，我不够熟悉，咱们也许可以课下再聊。

> **现场**　35:43 提到的名字不可辨。约 31:20–36:10 的预览多为讲台，没有据此给回答增配新的讲义图。

## 程序里已经走到下一行，卡上也做完了吗？

### 36:13–37:19　同一套接口，底下可以换人

好，我们开始写能用上这些硬件的程序。PyTorch 有 `torch.distributed`，把刚才那些操作整理成了很规整的接口。你不必直接摆弄 NCCL。事实上，同一层接口还能换后端。用 GPU 时通常选 NCCL；在 CPU 上也有 Gloo。并行计算比 GPU 老得多，当然可以让几颗 CPU 完成集合通信。

<section class="lecture-slide rag-ppt" id="backend" aria-labelledby="backend-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="backend-trace" title="Trace 139 · 先看操作名，再看谁执行它"><img src="assets/trace/cs336-07-s139.webp" width="1600" height="456" alt="第 139 号事件，torch_distributed 第 242 行。先看操作名，再看谁执行它。上层可以要求收齐各人的片段。使用哪种设备、哪种后端，决定具体调用和运算是否受支持；不能因为名称相同，就认定 CPU 上也能跑通每个 GPU 示例。" /></figure>
<span>先看操作名，再看谁执行它 · torch_distributed</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=139" title="在新标签打开斯坦福讲义的零基事件 139">Trace 139 · L242</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a> · 两种后端</span></div></header>
<div>
<h4 id="backend-title">先看操作名，再看谁执行它</h4>
<p>上层可以要求收齐各人的片段。使用哪种设备、哪种后端，决定具体调用和运算是否受支持；不能因为名称相同，就认定 CPU 上也能跑通每个 GPU 示例。</p>
</div>
</div>
</div>
</section>

库里还实现了更高层的分布式算法，不过这门课要从头搭，我们不会直接把高层方案搬过来。先试几个最基本的操作。

> **编者注 · 37:04.140–37:08.050**　字幕作 SFTP，固定讲义第 243 行是 `FullyShardedDataParallel`，这里按 FSDP 理解。

### 37:19–38:33　同一个函数要交给四个进程

`spawn` 接收另一个函数。我想让它同时跑四份，四就是 world size。点进去看看。这个包装是我特地写的，因为没法在讲义里同时单步看好几个进程。通常会走 PyTorch 的多进程启动那一支；今天我走下面这一支，把分布式功能关掉。

<section class="lecture-slide rag-ppt" id="spawn" aria-labelledby="spawn-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="spawn-trace" title="Trace 145 · 上支真的派生进程，下支只传入 0"><img src="assets/trace/cs336-07-s145.webp" width="1600" height="664" alt="第 145 号事件，spawn 第 589 行。上支真的派生进程，下支只传入 0。上面把同一个入口交给多个进程；下面自己添入 rank 0，直接调一次。黄色行进入临时禁用通信的环境。看到循环执行或打印了一行，不能据此认定有四个进程到齐。" /></figure>
<span>上支真的派生进程，下支只传入 0 · spawn</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=145" title="在新标签打开斯坦福讲义的零基事件 145">Trace 145 · L589</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2260" title="从 37:40 打开原片（新标签页，原站可能有声音）" aria-label="从 37:40 打开原片（新标签页，原站可能有声音）"><time>37:40</time></a> · 两条启动分支</span></div></header>
<div>
<h4 id="spawn-title">上支真的派生进程，下支只传入 0</h4>
<p>上面把同一个入口交给多个进程；下面自己添入 rank 0，直接调一次。黄色行进入临时禁用通信的环境。看到循环执行或打印了一行，不能据此认定有四个进程到齐。</p>
</div>
</div>
</div>
</section>

在正常运行时，进了这个函数的每个进程都按自己的进度走。假设共四个，编号就从 0 一直到 3。眼前的我在哪个？是 rank 0。

<section class="lecture-slide rag-ppt" id="worker" aria-labelledby="worker-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="worker-trace" title="Trace 148 · 这里是 0，组的大小是 4"><img src="assets/trace/cs336-07-s148.webp" width="1600" height="508" alt="第 148 号事件，collective_operations_main 第 249 行。这里是 0，组的大小是 4。绿栏这两个值来自同一个事件。它们说的是调用这个函数时传入什么，不是实际活跃进程的计数。别把 world size 是 4 当成单步器里另有三个执行窗口。" /></figure>
<span>这里是 0，组的大小是 4 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=148" title="在新标签打开斯坦福讲义的零基事件 148">Trace 148 · L249</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2300" title="从 38:20 打开原片（新标签页，原站可能有声音）" aria-label="从 38:20 打开原片（新标签页，原站可能有声音）"><time>38:20</time></a> · 变量小窗</span></div></header>
<div>
<h4 id="worker-title">这里是 0，组的大小是 4</h4>
<p>绿栏这两个值来自同一个事件。它们说的是调用这个函数时传入什么，不是实际活跃进程的计数。别把 world size 是 4 当成单步器里另有三个执行窗口。</p>
</div>
</div>
</div>
</section>

### 38:33–40:01　地址、端口和屏障各管什么？

先做设置。指定主进程的地址和端口，好让大家能彼此找到、交换协调所需的信息。可别误以为 GPU 上的大张量都要经这个端口由主进程转发，那就慢坏了。在 CUDA 机器上，数据通信可以交给 NCCL。我在笔记本上演示，代码会选到 Gloo 那条分支。

<section class="lecture-slide rag-ppt" id="setup" aria-labelledby="setup-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="setup-trace" title="Trace 154 · 找同伴的地址不等于张量的传输路线"><img src="assets/trace/cs336-07-s154.webp" width="1600" height="456" alt="第 154 号事件，setup 第 549 行。找同伴的地址不等于张量的传输路线。这里的 localhost 假设都在本机。第 549 行是单步路径落到的 Gloo 调用点；分布式函数此时已被替换。另一个窗口保存的是带 CUDA 设备编号的运行输出，两者不能拼成一次执行。" /></figure>
<span>找同伴的地址不等于张量的传输路线 · setup</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=154" title="在新标签打开斯坦福讲义的零基事件 154">Trace 154 · L549</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）" aria-label="从 39:00 打开原片（新标签页，原站可能有声音）"><time>39:00</time></a> · 组初始化</span></div></header>
<div>
<h4 id="setup-title">找同伴的地址不等于张量的传输路线</h4>
<p>这里的 localhost 假设都在本机。第 549 行是单步路径落到的 Gloo 调用点；分布式函数此时已被替换。另一个窗口保存的是带 CUDA 设备编号的运行输出，两者不能拼成一次执行。</p>
</div>
</div>
</div>
</section>

现在想象有四个真实进程。`barrier` 是一道屏障：走得快的先在这里等，所有人都到了才能继续。各进程本来可以任意交错，甚至一位已经把自己的活全做完，另一位还没走多远。我要让某段代码都发生在另一段之前，就能在中间加一道屏障。坏处也明显：加得太勤，本来不用等的地方也停了。

<section class="lecture-slide rag-ppt" id="barrier" aria-labelledby="barrier-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="barrier-trace" title="Trace 156 · 把四个进程拢到同一个程序点"><img src="assets/trace/cs336-07-s156.webp" width="1600" height="508" alt="第 156 号事件，collective_operations_main 第 254 行。把四个进程拢到同一个程序点。这一处是为了让打印分段。放行后，四个人仍可以按任意先后打印。屏障没有排出 0、1、2、3 的次序，也没有逐个检查每张卡的所有流。" /></figure>
<span>把四个进程拢到同一个程序点 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=156" title="在新标签打开斯坦福讲义的零基事件 156">Trace 156 · L254</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2370" title="从 39:30 打开原片（新标签页，原站可能有声音）" aria-label="从 39:30 打开原片（新标签页，原站可能有声音）"><time>39:30</time></a> · 第一处屏障</span></div></header>
<div>
<h4 id="barrier-title">把四个进程拢到同一个程序点</h4>
<p>这一处是为了让打印分段。放行后，四个人仍可以按任意先后打印。屏障没有排出 0、1、2、3 的次序，也没有逐个检查每张卡的所有流。</p>
</div>
</div>
</div>
</section>

### 40:01–40:51　先拿打印结果和刚才的四行对一对

先试 all-reduce。我建一个 0、1、2、3 的张量，再把自己的 rank 加到每个分量上，免得各处都一样、看不出变化。现在把归约前的值打印出来。切到另一个窗口去看看：rank 0 是 0、1、2、3，rank 1 是 1、2、3、4，后面依此类推。跟刚才讲概念时是同一组数。

<section class="lecture-slide rag-ppt" id="before-sum" aria-labelledby="before-sum-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="before-sum-trace" title="Trace 158 · 先找行首的编号，再读里面的向量"><img src="assets/trace/cs336-07-s158.webp" width="1600" height="560" alt="第 158 号事件，collective_operations_main 第 258 行。先找行首的编号，再读里面的向量。这份单独输出里先出现 3，接着是 1、2、0。把行按 rank 放回去，四行一个没少。打印的前后不能代替张量内的位置，更不能说明哪个进程会最先完成整个训练。" /></figure>
<span>先找行首的编号，再读里面的向量 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=158" title="在新标签打开斯坦福讲义的零基事件 158">Trace 158 · L258</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2440" title="从 40:40 打开原片（新标签页，原站可能有声音）" aria-label="从 40:40 打开原片（新标签页，原站可能有声音）"><time>40:40</time></a> · 多进程输出</span></div></header>
<div>
<h4 id="before-sum-title">先找行首的编号，再读里面的向量</h4>
<p>这份单独输出里先出现 3，接着是 1、2、0。把行按 rank 放回去，四行一个没少。打印的前后不能代替张量内的位置，更不能说明哪个进程会最先完成整个训练。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="rank-output" aria-labelledby="rank-output-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rank-output-original" title="课堂截图 · 40:45 · 同一个进程在打印队列里会换位置"><img src="assets/screen/cs336-07-t2445.webp" width="1920" height="1080" alt="40:45 课堂截图：同一个进程在打印队列里会换位置。选中的四行是求和前的输入，按 3、1、2、0 打印。下面四行却按 0、3、1、2 出现。盯住 rank 0：输入从 0、1、2、3 开始，输出变成 6、10、14、18，和其余三个进程一样。" /></figure>
<span>同一个进程在打印队列里会换位置</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2445" title="从 40:45 打开原片（新标签页，原站可能有声音）" aria-label="从 40:45 打开原片（新标签页，原站可能有声音）"><time>40:45</time></a></div></header>
<div>
<h4 id="rank-output-title">同一个进程在打印队列里会换位置</h4>
<p>选中的四行是求和前的输入，按 3、1、2、0 打印。下面四行却按 0、3、1、2 出现。盯住 rank 0：输入从 0、1、2、3 开始，输出变成 6、10、14、18，和其余三个进程一样。</p>
</div>
</div>
</div>
</section>

看，哪一行先打出来，全看当时是怎么调度的。虽然次序不固定，该有的数据却都在。

### 40:51–42:19　不给第二个张量，和写到哪里？

调用 PyTorch 的 all-reduce，把这份张量传进去，再说清楚用什么运算。这里选 SUM，不请求异步句柄。实际通信时下面会去调用相应的后端；如果是 NCCL，就会启动 CUDA kernel。底下需要的事它替我做掉了。最后要注意，结果是**原地写回**的。

<section class="lecture-slide rag-ppt" id="in-place" aria-labelledby="in-place-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="in-place-trace" title="Trace 159 · 输入和输出都叫 data"><img src="assets/trace/cs336-07-s159.webp" width="1600" height="716" alt="第 159 号事件，collective_operations_main 第 259 行。输入和输出都叫 data。黄色行只给一个数据张量。看下方另一次执行的四行输出：每一行都是 6、10、14、18。比较前后的 data，要看调用两侧的值，不能事后把同一个缓冲区当成两份独立记录。" /></figure>
<span>输入和输出都叫 data · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=159" title="在新标签打开斯坦福讲义的零基事件 159">Trace 159 · L259</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2470" title="从 41:10 打开原片（新标签页，原站可能有声音）" aria-label="从 41:10 打开原片（新标签页，原站可能有声音）"><time>41:10</time></a> · 原地求和调用</span></div></header>
<div>
<h4 id="in-place-title">输入和输出都叫 data</h4>
<p>黄色行只给一个数据张量。看下方另一次执行的四行输出：每一行都是 6、10、14、18。比较前后的 data，要看调用两侧的值，不能事后把同一个缓冲区当成两份独立记录。</p>
</div>
</div>
</div>
</section>

回到输出。各列都加好了，并且每人都有所有列的和。如果想做得更复杂，可以把异步开起来。不过那样还得照料这些打印。我为了把例子分清楚，用的屏障已经比平时多了。

**同学 · 42:01**　原问不可辨。按讲者复述：rank 就是 GPU 吗？

**Liang**　在这堂课的约定下，对，一个 rank 对一张 GPU。

### 42:19–43:36　调用之前碰巧全是零，能信吗？

再来一次，换成 reduce-scatter。输入从 0 排到 world size 之前，再加上各自的编号。还要给输出单独留地方。分配完、还没做通信的时候，它们长什么样？输入跟刚才一样；输出这里碰巧是零，可完全可能是别的数。

<section class="lecture-slide rag-ppt" id="empty" aria-labelledby="empty-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="empty-trace" title="Trace 163 · 四个输入位置，只留一个输出位置"><img src="assets/trace/cs336-07-s163.webp" width="1600" height="716" alt="第 163 号事件，collective_operations_main 第 266 行。四个输入位置，只留一个输出位置。分配的是没有指定初值的空间。下面取保存输出里的首尾两行作对照。两个零并不是刚做了求和，也不保证下次还能看到零。讲到分配时的几个预览样本仍在讲台，稍后才见这段代码。" /></figure>
<span>四个输入位置，只留一个输出位置 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=163" title="在新标签打开斯坦福讲义的零基事件 163">Trace 163 · L266</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2620" title="从 43:40 打开原片（新标签页，原站可能有声音）" aria-label="从 43:40 打开原片（新标签页，原站可能有声音）"><time>43:40</time></a> · 输入和输出两个缓冲区</span></div></header>
<div>
<h4 id="empty-title">四个输入位置，只留一个输出位置</h4>
<p>分配的是没有指定初值的空间。下面取保存输出里的首尾两行作对照。两个零并不是刚做了求和，也不保证下次还能看到零。讲到分配时的几个预览样本仍在讲台，稍后才见这段代码。</p>
</div>
</div>
</div>
</section>

这次传两个张量，不是像刚才那样把结果写回去。运算还选求和。做完以后回头看，输入并没被改掉，输出变成自己负责的那一个分量的和。

<section class="lecture-slide rag-ppt" id="piece" aria-labelledby="piece-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="piece-trace" title="Trace 165 · 按行首找各自负责的列"><img src="assets/trace/cs336-07-s165.webp" width="1600" height="716" alt="第 165 号事件，collective_operations_main 第 269 行。按行首找各自负责的列。挑 rank 1 和 rank 3 看。rank 1 那一整行仍是 1、2、3、4，另外一个格子才是 10。rank 3 同理得到 18。不是每张卡只把自己那一行横着加一遍。" /></figure>
<span>按行首找各自负责的列 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=165" title="在新标签打开斯坦福讲义的零基事件 165">Trace 165 · L269</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2630" title="从 43:50 打开原片（新标签页，原站可能有声音）" aria-label="从 43:50 打开原片（新标签页，原站可能有声音）"><time>43:50</time></a> · 归约并分发的代码区</span></div></header>
<div>
<h4 id="piece-title">按行首找各自负责的列</h4>
<p>挑 rank 1 和 rank 3 看。rank 1 那一整行仍是 1、2、3、4，另外一个格子才是 10。rank 3 同理得到 18。不是每张卡只把自己那一行横着加一遍。</p>
</div>
</div>
</div>
</section>

### 43:36–45:03　问答：异步到底让谁先走？

**同学 · 43:41**　原问缺失。按讲者复述：把 all-reduce 做成异步，究竟会怎样？

**Liang**　可以先把整个 all-reduce 当一件事看。你告诉它去做，下面去启动 CUDA kernel，去通信。别忘了，CUDA 工作相对发出命令的进程本来就可以是异步的，现在好几个进程之间又各有各的进度。

异步调用可以先把控制权还给你，于是你能去干别的。典型用途是让通信跟计算重叠。比如先发出这次操作，再去给下一步加载一份数据，前提是那件事跟正在做的归约没有依赖。等你真的需要确认前面的工作已经好了，再安排等待。课堂这里提到 wait 和 barrier。

> **编者注 · 44:56.130–44:58.610**　字幕记成 weight，语境指 wait。等某一次通信、让一批进程碰头、让另一条 CUDA 流能安全读取，不是同一种保证。[跟着一次异步调用找等待边](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=wait-edge)。

### 45:03–46:38　把上一轮的输出，直接当成下一轮的输入

最后试 all-gather。这回已经知道怎么想了：刚才每人拿到的那个数，就用它作输入。再给新输出分配一排位置。看调用前：这边是 reduce-scatter 已经算出来的数；那边刚分出来的地方似乎也有数，先别去管它。

<section class="lecture-slide rag-ppt" id="reuse" aria-labelledby="reuse-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reuse-trace" title="Trace 169 · 这一次 input 是上一轮的 output"><img src="assets/trace/cs336-07-s169.webp" width="1600" height="716" alt="第 169 号事件，collective_operations_main 第 276 行。这一次 input 是上一轮的 output。rank 0 手里的 6 是有效输入。新分配的四格里碰巧已有 0、10、14、18，看起来像是对了三格，却一格都不能提前依赖。rank 2 的旧数看起来又像原来的输入行。" /></figure>
<span>这一次 input 是上一轮的 output · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=169" title="在新标签打开斯坦福讲义的零基事件 169">Trace 169 · L276</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a> · 输出窗口</span></div></header>
<div>
<h4 id="reuse-title">这一次 input 是上一轮的 output</h4>
<p>rank 0 手里的 6 是有效输入。新分配的四格里碰巧已有 0、10、14、18，看起来像是对了三格，却一格都不能提前依赖。rank 2 的旧数看起来又像原来的输入行。</p>
</div>
</div>
</div>
</section>

现在做 `all_gather_into_tensor`。每一个人都交出自己的小片，等结果出来，所有人的输出里都收齐了这四个数。刚才说 all-reduce 等于 reduce-scatter 再接 all-gather，这就算拿一个例子给大家“证明”了一次。

<section class="lecture-slide rag-ppt" id="rejoin" aria-labelledby="rejoin-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rejoin-trace" title="Trace 171 · 6 和 14 留在各自输入，两个输出却一样"><img src="assets/trace/cs336-07-s171.webp" width="1600" height="820" alt="第 171 号事件，collective_operations_main 第 279 行。6 和 14 留在各自输入，两个输出却一样。对照前面原地求和的向量。先求列和再分开、最后拼回，得到的是同一个值和布局。这里没有比较两种实现用了多少次传输、花了多少时间。" /></figure>
<span>6 和 14 留在各自输入，两个输出却一样 · collective_operations_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=171" title="在新标签打开斯坦福讲义的零基事件 171">Trace 171 · L279</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2750" title="从 45:50 打开原片（新标签页，原站可能有声音）" aria-label="从 45:50 打开原片（新标签页，原站可能有声音）"><time>45:50</time></a> · 四行收集结果</span></div></header>
<div>
<h4 id="rejoin-title">6 和 14 留在各自输入，两个输出却一样</h4>
<p>对照前面原地求和的向量。先求列和再分开、最后拼回，得到的是同一个值和布局。这里没有比较两种实现用了多少次传输、花了多少时间。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gather-output" aria-labelledby="gather-output-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gather-output-original" title="课堂截图 · 45:50 · 按 rank 把单个数接回原来的向量"><img src="assets/screen/cs336-07-t2750.webp" width="1920" height="1080" alt="45:50 课堂截图：按 rank 把单个数接回原来的向量。先找 before all-gather，每个进程的 input 只有一个数。按 rank 0 到 3 排列就是 6、10、14、18。再看 after all-gather，各行的 output 都按这个次序拼接，而不是按日志行出现的顺序。" /></figure>
<span>按 rank 把单个数接回原来的向量</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2750" title="从 45:50 打开原片（新标签页，原站可能有声音）" aria-label="从 45:50 打开原片（新标签页，原站可能有声音）"><time>45:50</time></a></div></header>
<div>
<h4 id="gather-output-title">按 rank 把单个数接回原来的向量</h4>
<p>先找 before all-gather，每个进程的 input 只有一个数。按 rank 0 到 3 排列就是 6、10、14、18。再看 after all-gather，各行的 output 都按这个次序拼接，而不是按日志行出现的顺序。</p>
</div>
</div>
</div>
</section>

开头有设置，结尾也把通信组清掉，这是好习惯。到这里，我们就走完第一个 PyTorch 分布式例子了。

## 1.6 毫秒快不快？先看计时器停在哪里

### 46:38–47:49　先热身，卡和人都得等

很快做个基准，后面还得留时间讲训练。到底能传多快？先做一次大约一亿个元素的 all-reduce。哎，刚才这里弄错了，抱歉……回到 all-reduce。建一个这么大的张量，跟上次量 GPU 性能一样，先预热。

<section class="lecture-slide rag-ppt" id="warm" aria-labelledby="warm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="warm-trace" title="Trace 329 · 预热用的是同一份 data"><img src="assets/trace/cs336-07-s329.webp" width="1600" height="404" alt="第 329 号事件，all_reduce 第 310 行。预热用的是同一份 data。预热先做一次原地归约，随后两行分别等 CUDA 工作、等进程碰头。正式计时再对这块已被改写的内存做归约；这是量时间，不是用第二次结果核对第一次的和。" /></figure>
<span>预热用的是同一份 data · all_reduce</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=329" title="在新标签打开斯坦福讲义的零基事件 329">Trace 329 · L310</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2850" title="从 47:30 打开原片（新标签页，原站可能有声音）" aria-label="从 47:30 打开原片（新标签页，原站可能有声音）"><time>47:30</time></a> · 预热段</span></div></header>
<div>
<h4 id="warm-title">预热用的是同一份 data</h4>
<p>预热先做一次原地归约，随后两行分别等 CUDA 工作、等进程碰头。正式计时再对这块已被改写的内存做归约；这是量时间，不是用第二次结果核对第一次的和。</p>
</div>
</div>
</div>
</section>

> **现场 · 47:04–47:14**　讲者停下、自纠后重新进入计时说明。没有说清是哪个动作错了，不据此指定一个程序故障。

为什么这里既调 CUDA 的 synchronize，又要 barrier？两层异步：一层是卡上的 kernel，另一层是这些不同的进程。开始记时间以前，我希望先把之前的活收干净，让大家都走到这里。

### 47:49–48:30　四个人各有一只表

记下起点，做 all-reduce，随后再等设备、再等进程，然后才读结束时间。注意，不是只有 rank 0 在做这些，每个进程里都有这一段。看输出的 0、2、1、3，各自报出来的时间可能不一样。如果确实需要一个代表数字，可以比如说取个平均。

<section class="lecture-slide rag-ppt" id="stopwatch" aria-labelledby="stopwatch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stopwatch-trace" title="Trace 334 · 结束屏障也在表内"><img src="assets/trace/cs336-07-s334.webp" width="1600" height="924" alt="第 334 号事件，all_reduce 第 317 行。结束屏障也在表内。从各进程自己的开始到结束量墙钟时间。按保存输出的行序分别是 1.60、1.38、1.50、1.38 毫秒。开始读表不一定同一瞬间，结束前的设备等待、进程等待和调度也在区间内，不是只计网络传数据的时间。" /></figure>
<span>结束屏障也在表内 · all_reduce</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=334" title="在新标签打开斯坦福讲义的零基事件 334">Trace 334 · L317</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=2890" title="从 48:10 打开原片（新标签页，原站可能有声音）" aria-label="从 48:10 打开原片（新标签页，原站可能有声音）"><time>48:10</time></a> · 四个计时值</span></div></header>
<div>
<h4 id="stopwatch-title">结束屏障也在表内</h4>
<p>从各进程自己的开始到结束量墙钟时间。按保存输出的行序分别是 1.60、1.38、1.50、1.38 毫秒。开始读表不一定同一瞬间，结束前的设备等待、进程等待和调度也在区间内，不是只计网络传数据的时间。</p>
</div>
</div>
</div>
</section>

> **编者注**　四个显示值的平均为 1.465 ms，最长为 1.60 ms。平均是各进程所报区间的平均，最长可提示拖尾。哪一个最晚到、谁卡住了谁，光凭四个不同起点的时长并不知道。还要分清当前设备：不指定设备的 CUDA 同步等的是当前设备，不能从张量上有一个 rank 编号推断设备绑定已正确。

### 48:30–50:40　除以时间以前，分子怎么定？

跟当时算 MFU 很像。光告诉你这花了 1.6 毫秒，怎么知道好不好？我们想算有效带宽。先数完成这件事应该传多少字节，再除以相应的时间。一个张量本身占多少很容易：一个元素的字节数乘元素个数。困难的是，整个操作到底应当记多少传输。

先把四份输入想成 rank 0 加 rank 1，再加 2、加 3。四份凑成一个结果，要做三次加法，所以写成参加者个数减一。式子还有一个 2。讲者一边指着发送、归约，一边把它乘到载荷上。接着，分母拿每人量到的墙钟时长，乘上人数，按所有参加者的时间来摊。这样除下来，看到的数字大约在四百上下。

<section class="lecture-slide rag-ppt" id="bytes" aria-labelledby="bytes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bytes-trace" title="Trace 342 · 别把总载荷、每人的份额和单位混为一行"><img src="assets/trace/cs336-07-s342.webp" width="1600" height="664" alt="第 342 号事件，all_reduce 第 328 行。别把总载荷、每人的份额和单位混为一行。四卡时，整个式子等于每卡完整输入字节数乘 1.5，再除本卡计时。输出写 GB/s，代码却除以 1024³，量纲应读 GiB/s。下面两行是 rank 2 和 rank 0 的显示数，不是所有物理链路的计数器。" /></figure>
<span>别把总载荷、每人的份额和单位混为一行 · all_reduce</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=342" title="在新标签打开斯坦福讲义的零基事件 342">Trace 342 · L328</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a> · 字节与时间的比值</span></div></header>
<div>
<h4 id="bytes-title">别把总载荷、每人的份额和单位混为一行</h4>
<p>四卡时，整个式子等于每卡完整输入字节数乘 1.5，再除本卡计时。输出写 GB/s，代码却除以 1024³，量纲应读 GiB/s。下面两行是 rank 2 和 rank 0 的显示数，不是所有物理链路的计数器。</p>
</div>
</div>
</div>
</section>

> **编者校读**　口述把 2 连着“发送和归约”讲，源码注释写“发送加接收”。按 nccl-tests 的点对点归一化模型，一份代价用于合并贡献，另一份用于让其余参与者也有结果；一次发送和另一端对应的接收不能再重复记账。分母用本进程时长乘组大小，是折算，不是收集了所有人的时长求和。

### 50:40–51:40　“与卡数和拓扑无关”说的是哪一部分？

回头看式子，卡数越多，卡数减一再除以卡数就越接近 1，最后越来越像两倍张量字节数除以时间。讲者说，这使得我们能用相近的带宽口径去看不同数量的卡；具体用环还是树把消息传过去，是 NCCL 处理的事。他把这点简说成带宽不随卡数和拓扑改变。

> **编者注**　能不问环还是树就写下同一条换算式，不等于分母里的时间相同。四卡的系数是 1.5，不是 2。换到一条拥堵的跨机链路，式子照用，测得的数字仍可能变。[比较同一载荷与这两段程序](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=byte-scale)。

### 51:40–53:20　reduce-scatter 少了一个 2，为什么显示的数还是四百多？

再看 reduce-scatter。也是建好输入和输出，预热，执行，计时。看这些时间。要算有效带宽，还是先取输入一共多少字节，估算传多少，除以摊到大家的时间。这一回没有前面那个 2。带宽应该很相近。有时候会有波动，这次也在四百多。

<section class="lecture-slide rag-ppt" id="rs-size" aria-labelledby="rs-size-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rs-size-trace" title="Trace 355 · 传给随机张量的第一个维度没有消失"><img src="assets/trace/cs336-07-s355.webp" width="1600" height="560" alt="第 355 号事件，reduce_scatter 第 342 行。传给随机张量的第一个维度没有消失。all-reduce 那里每人一个长向量；这里每人的输入是四行，每行都有同样多的元素，输出才是一行。两个例子打印的元素参数相同，并不表示输入一样大。" /></figure>
<span>传给随机张量的第一个维度没有消失 · reduce_scatter</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=355" title="在新标签打开斯坦福讲义的零基事件 355">Trace 355 · L342</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3110" title="从 51:50 打开原片（新标签页，原站可能有声音）" aria-label="从 51:50 打开原片（新标签页，原站可能有声音）"><time>51:50</time></a> · 第二个计时程序</span></div></header>
<div>
<h4 id="rs-size-title">传给随机张量的第一个维度没有消失</h4>
<p>all-reduce 那里每人一个长向量；这里每人的输入是四行，每行都有同样多的元素，输出才是一行。两个例子打印的元素参数相同，并不表示输入一样大。</p>
</div>
</div>
</div>
</section>

为什么能相近？前面说过，all-reduce 在结果上相当于 reduce-scatter 加上 all-gather。一个做合并，一个把结果传开。讲者按两部分代价相当来估：要搬两倍的东西，若也正好用两倍时间，一除就抵消了。

<section class="lecture-slide rag-ppt" id="rs-rate" aria-labelledby="rs-rate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rs-rate-trace" title="Trace 372 · 同样一个数字参数，别忘记输入多出四行"><img src="assets/trace/cs336-07-s372.webp" width="1600" height="768" alt="第 372 号事件，reduce_scatter 第 366 行。同样一个数字参数，别忘记输入多出四行。这里只乘三再除四。另一次输出中 rank 0 的 reduce-scatter 用 2.61 ms，显示 450。对照前面 1.60 ms 和 366，绝不是前一个耗时恰好是后一个两倍。" /></figure>
<span>同样一个数字参数，别忘记输入多出四行 · reduce_scatter</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=372" title="在新标签打开斯坦福讲义的零基事件 372">Trace 372 · L366</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3140" title="从 52:20 打开原片（新标签页，原站可能有声音）" aria-label="从 52:20 打开原片（新标签页，原站可能有声音）"><time>52:20</time></a> · 第二段带宽式</span></div></header>
<div>
<h4 id="rs-rate-title">同样一个数字参数，别忘记输入多出四行</h4>
<p>这里只乘三再除四。另一次输出中 rank 0 的 reduce-scatter 用 2.61 ms，显示 450。对照前面 1.60 ms 和 366，绝不是前一个耗时恰好是后一个两倍。</p>
</div>
</div>
</div>
</section>

> **编者核算**　“两倍”比较要求完整输入同样大，而且两阶段有效速率相近、启动等固定开销可以忽略。若每个元素 4 字节，讲义中每行 104,857,600 个，正好 400 MiB。四卡下这两次每卡的归一化传输量分别是 600 和 1,200 MiB。后者尽管少了一个阶段，输入却有前者四倍大。由显示到小数点后两位的时间只能反算近似值。

### 53:20–55:08　问答：能不能先让进程碰头，再等各自的 GPU？

第一部分到这里。进第二部分之前有什么问题吗？

**同学 · 53:30**　为什么要做这次同步？后半句缺词。

**Liang**　是问为什么要等 CUDA kernel？归根到底我们仍在做 CUDA 操作，只是有了好几个进程，每个进程管一张卡。默认情况下，Python 执行到下一行的时候，前面发出的 GPU 操作可能还没干完。要量到它结束，就得有等待。

**现场 · 54:13**　追问不可辨。讲者复述：必须先 barrier，再 synchronize 吗？

**Liang · 54:25**　我不确定。

**现场 · 54:27**　又有一句不可辨。

**Liang**　我想到一种可能的问题。假如你先到屏障，CUDA 那边还在算，可几个人发完命令都已经到屏障了。大家都过去以后，各人再单独等自己的 kernel，结束的时刻就未必对齐。要是前面的调用都只是发起就返回，那这一道屏障没有帮你等到想等的那个时间点。好，接着往下讲。

> **编者注**　这是讲者现场推想的依赖关系。PyTorch 的 NCCL 后端把屏障本身也做成一次通信；不能从这个回答推出它总是立即返回，或能等完所有不相干的流。[把迟到和设备没做完分开画](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=three-waits)。

## 把同一个多层感知机切三次

### 55:08–56:24　第一刀不碰模型

现在真正来看看怎样训练。我们只搭最小的一套多层 MLP——这么说好像重复了，MLP 本来就是多层感知机。Transformer 里的这些矩阵乘承担了很大一部分计算，所以这个小例子还是挺有代表性的。我们分别试数据并行、张量并行和流水线并行。

先让脑子里有张图。这只是示意，别太纠缠图形本身。看那条线切的是数据还是参数。数据并行把数据拆开，每张卡管一部分，参数却一份不少。先照常训练，再想办法同步。

<section class="lecture-slide rag-ppt" id="dp" aria-labelledby="dp-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dp-trace" title="Trace 386 · 上面四层都保持完整"><img src="assets/trace/cs336-07-s386.webp" width="1600" height="1014" alt="第 386 号事件，data_parallelism 第 376 行。上面四层都保持完整。橙线穿过底部的 Data，没有穿过上面的权重。每个人处理的行可以不同，但每个人都要把这几层走完。图上的一刀只表示切分方向，不是在数分成几片。" /></figure>
<span>上面四层都保持完整 · data_parallelism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=386" title="在新标签打开斯坦福讲义的零基事件 386">Trace 386 · L376</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3350" title="从 55:50 打开原片（新标签页，原站可能有声音）" aria-label="从 55:50 打开原片（新标签页，原站可能有声音）"><time>55:50</time></a> · 横线在数据上</span></div></header>
<div>
<h4 id="dp-title">上面四层都保持完整</h4>
<p>橙线穿过底部的 Data，没有穿过上面的权重。每个人处理的行可以不同，但每个人都要把这几层走完。图上的一刀只表示切分方向，不是在数分成几片。</p>
</div>
</div>
</div>
</section>

### 56:24–58:04　总共 128 行，rank 2 拿到哪几行？

我造一点数据，批量 128，每个样本 1,024 维。现在有一张批量乘维度的矩阵。进去看看数据并行那一支：按行分成 world size 份，这次是四份，每个 rank 拿一份。先取批量和维度。本地批量就是批量除以四，所以每张卡能看到 32 个样本。

<section class="lecture-slide rag-ppt" id="rows" aria-labelledby="rows-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rows-trace" title="Trace 408 · 0 到 32 之间，末端不包含 32"><img src="assets/trace/cs336-07-s408.webp" width="1600" height="768" alt="第 408 号事件，data_parallelism_main 第 410 行。0 到 32 之间，末端不包含 32。事件小窗对应 rank 0：128 行、宽 1,024，本地 32 行，切片从 0 开始、到 32 之前为止。按同一个式子推，rank 2 取 64 到 95；后者是按规则算的，不是当前小窗里的值。" /></figure>
<span>0 到 32 之间，末端不包含 32 · data_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=408" title="在新标签打开斯坦福讲义的零基事件 408">Trace 408 · L410</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3460" title="从 57:40 打开原片（新标签页，原站可能有声音）" aria-label="从 57:40 打开原片（新标签页，原站可能有声音）"><time>57:40</time></a> · 起止下标小窗</span></div></header>
<div>
<h4 id="rows-title">0 到 32 之间，末端不包含 32</h4>
<p>事件小窗对应 rank 0：128 行、宽 1,024，本地 32 行，切片从 0 开始、到 32 之前为止。按同一个式子推，rank 2 取 64 到 95；后者是按规则算的，不是当前小窗里的值。</p>
</div>
</div>
</div>
</section>

剩下就是算下标。起点到终点这段切出来，放到负责它的设备上。到这一步，各卡手里的数据真的不一样了。实际训练大概应该让每人自己去加载自己那一份，别把所有东西过一道手，制造瓶颈。我在这里集中造一张矩阵，是为了示范切法。

### 58:04–59:15　前向和反向几乎都没改

把网络建起来。每一层是一张宽乘宽的矩阵，先随机初始化，交给优化器。然后看训练循环。前向从数据开始，可别忘了，这里的数据早就不是全批了。假设我是 rank 2，我就只从刚才的第三块开始。一路走过各层，再做一次反向。

<section class="lecture-slide rag-ppt" id="local-loss" aria-labelledby="local-loss-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="local-loss-trace" title="Trace 440 · 一片数据走完四层，才产生这片的梯度"><img src="assets/trace/cs336-07-s440.webp" width="1600" height="820" alt="第 440 号事件，data_parallelism_main 第 425 行。一片数据走完四层，才产生这片的梯度。每层是矩阵乘再接逐元素 GELU。这里为教学把最后输出逐项平方再取平均，没有标签或词表交叉熵。四个优化器各有自己的状态；这时梯度仍然只来自本地 32 行。" /></figure>
<span>一片数据走完四层，才产生这片的梯度 · data_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=440" title="在新标签打开斯坦福讲义的零基事件 440">Trace 440 · L425</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3550" title="从 59:10 打开原片（新标签页，原站可能有声音）" aria-label="从 59:10 打开原片（新标签页，原站可能有声音）"><time>59:10</time></a> · 局部损失与反传</span></div></header>
<div>
<h4 id="local-loss-title">一片数据走完四层，才产生这片的梯度</h4>
<p>每层是矩阵乘再接逐元素 GELU。这里为教学把最后输出逐项平方再取平均，没有标签或词表交叉熵。四个优化器各有自己的状态；这时梯度仍然只来自本地 32 行。</p>
</div>
</div>
</div>
</section>

单机讲到这里差不多就可以接更新了。现在不行。每个人看的输入不同，算回来的梯度当然也可能不同。

### 59:15–60:43　插进哪一步，才像每人都见过全部样本？

关键就在这里。反向做完，在工作进程之间同步梯度。看每个参数，把它的 `grad` 拿出来做一次 all-reduce。这一次我要平均。等这一步做好，大家手里是一样的梯度，然后才更新参数。

<section class="lecture-slide rag-ppt" id="grad" aria-labelledby="grad-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="grad-trace" title="Trace 442 · 通信的对象有一个 grad 后缀"><img src="assets/trace/cs336-07-s442.webp" width="1600" height="456" alt="第 442 号事件，data_parallelism_main 第 429 行。通信的对象有一个 grad 后缀。课堂用 AVG，不是前面演示列和的 SUM。一个参数一份梯度，依次归约。固定记录中这一行对应事件 442、444、446、448，之后事件 450 才是更新。单步经过并不表示 AVG 在这里真的执行了。" /></figure>
<span>通信的对象有一个 grad 后缀 · data_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=442" title="在新标签打开斯坦福讲义的零基事件 442">Trace 442 · L429</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3580" title="从 59:40 打开原片（新标签页，原站可能有声音）" aria-label="从 59:40 打开原片（新标签页，原站可能有声音）"><time>59:40</time></a> · 遍历各参数的梯度</span></div></header>
<div>
<h4 id="grad-title">通信的对象有一个 grad 后缀</h4>
<p>课堂用 AVG，不是前面演示列和的 SUM。一个参数一份梯度，依次归约。固定记录中这一行对应事件 442、444、446、448，之后事件 450 才是更新。单步经过并不表示 AVG 在这里真的执行了。</p>
</div>
</div>
</div>
</section>

我觉得这点很漂亮。本地批次照常做前向、做反向，中间只要加上把大家的梯度平均的那一步，再像平常那样更新。实际每人只处理了一部分数据，更新却像在自己这里处理了全批。这就是先要看的那一种数据并行，也就是 DDP 的基本想法。

> **编者注**　“加一行”说的是这个等大、同初始化、只演示一步的例子，不是完整 DDP 封装。实际封装还涉及初始同步、参数顺序和梯度分桶。这里的一个 rank 直接对参数逐个调用 AVG，不能照搬到不支持该操作的后端。

### 60:43–62:04　问答：一条样本、除不尽的批量和 Transformer

**同学 · 60:48**　原问不可辨。讲者复述：是不是得让批量大于一才做得了？

**Liang**　对，照这个分法，要分给这么多个进程，批量起码得有 world size 那么大。通常还应该大得多。

**同学 · 61:09**　原问不可辨。讲者复述：最好还是 world size 的整数倍？

**Liang**　那就方便多了。除不尽也能想办法，比如补点零，不过能整除对大家都省事。

> **编者注**　示例用的是要求整除的辅助函数。即使补到形状相同，若把补位也算进损失的分母，得到的就不再是原来有效样本的均值。[看两张卡都得到错误答案的反例](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)。

**同学 · 61:31、61:39**　前一句不可辨，后一句末尾也有缺词。按讲者复述：换作 Transformer 会是什么样？

**Liang**　基本还是一样。数据并行的好处就在这里，前向怎么算可以封在模型里面，它不必知道你做的是哪一种前向。

> **用词校读 · 61:55.910–61:59.250**　字幕此处说“平均参数”。前面的解释和第 429 行都表明，此例平均的是参数的梯度，然后各自更新参数。

### 62:04–62:59　损失不同，参数怎么还能一样？

再理一遍。各处的损失不一样，开始拿到的梯度也不一样。做过 all-reduce，梯度相同了；用它更新，原来一样的参数就能保持一样。

<section class="lecture-slide rag-ppt" id="dp-check" aria-labelledby="dp-check-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dp-check-trace" title="Trace 460 · 输出只打印了每层一个数的摘要"><img src="assets/trace/cs336-07-s460.webp" width="1600" height="716" alt="第 460 号事件，data_parallelism 第 385 行。输出只打印了每层一个数的摘要。以另一次输出里的两个进程为例，局部损失一大一小，四个矩阵各自显示的首元素却对应相同。62:30 的屏幕列出三条结论；具体数值见讲义配套输出。检查首元素不等于逐位比较所有参数和优化器状态。" /></figure>
<span>输出只打印了每层一个数的摘要 · data_parallelism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=460" title="在新标签打开斯坦福讲义的零基事件 460">Trace 460 · L385</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3750" title="从 62:30 打开原片（新标签页，原站可能有声音）" aria-label="从 62:30 打开原片（新标签页，原站可能有声音）"><time>62:30</time></a> · 三条小结</span></div></header>
<div>
<h4 id="dp-check-title">输出只打印了每层一个数的摘要</h4>
<p>以另一次输出里的两个进程为例，局部损失一大一小，四个矩阵各自显示的首元素却对应相同。62:30 的屏幕列出三条结论；具体数值见讲义配套输出。检查首元素不等于逐位比较所有参数和优化器状态。</p>
</div>
</div>
</div>
</section>

可是这件事有代价。all-reduce 一步做完很简单，每个人仍得把整个模型的参数都存下来。如果问题恰好是放不下呢？那就得有更聪明的办法。下一讲再谈 FSDP 和 ZeRO。

### 62:59–64:43　第二刀穿过每一层

换成张量并行。这次不是把底下的数据切开，切口在每一层里面。每个 rank 分到每一层的一部分。通常这样需要在设备间传更多东西，等一下就知道为什么。

<section class="lecture-slide rag-ppt" id="tp" aria-labelledby="tp-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tp-trace" title="Trace 465 · 这里竖切的是输出宽度"><img src="assets/trace/cs336-07-s465.webp" width="1600" height="1014" alt="第 465 号事件，tensor_parallelism 第 440 行。这里竖切的是输出宽度。四层都被切到，底部数据没有切。与上图对照：不是“第 1 层归我”，而是“从第 0 层到第 3 层，每层这些列归我”。" /></figure>
<span>这里竖切的是输出宽度 · tensor_parallelism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=465" title="在新标签打开斯坦福讲义的零基事件 465">Trace 465 · L440</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3790" title="从 63:10 打开原片（新标签页，原站可能有声音）" aria-label="从 63:10 打开原片（新标签页，原站可能有声音）"><time>63:10</time></a> · 竖线穿过四层</span></div></header>
<div>
<h4 id="tp-title">这里竖切的是输出宽度</h4>
<p>四层都被切到，底部数据没有切。与上图对照：不是“第 1 层归我”，而是“从第 0 层到第 3 层，每层这些列归我”。</p>
</div>
</div>
</div>
</section>

为了简单，先让每个 rank 都有全部数据。这张矩阵仍然是批量乘维度。定义一个本地宽度，因为现在只负责若干个特征。每一层都有自己的参数，形状从宽乘宽变成完整输入宽度乘本地输出宽度。

<section class="lecture-slide rag-ppt" id="columns" aria-labelledby="columns-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="columns-trace" title="Trace 485 · 1,024 列分四份，各 256 列"><img src="assets/trace/cs336-07-s485.webp" width="1600" height="664" alt="第 485 号事件，tensor_parallelism_main 第 453 行。1,024 列分四份，各 256 列。inspect 记下整个批量仍是 128，输入宽度仍是 1,024。改变的是参数矩阵负责输出的列数。每块权重是 1,024 × 256，不是 256 × 256。" /></figure>
<span>1,024 列分四份，各 256 列 · tensor_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=485" title="在新标签打开斯坦福讲义的零基事件 485">Trace 485 · L453</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）" aria-label="从 64:00 打开原片（新标签页，原站可能有声音）"><time>64:00</time></a> · 局部宽度的计算</span></div></header>
<div>
<h4 id="columns-title">1,024 列分四份，各 256 列</h4>
<p>inspect 记下整个批量仍是 128，输入宽度仍是 1,024。改变的是参数矩阵负责输出的列数。每块权重是 1,024 × 256，不是 256 × 256。</p>
</div>
</div>
</div>
</section>

如果把其中一层的权重画出来，分界线沿着列往下切。所以也叫列张量并行。也能按行切，今天先不展开。

### 64:43–66:15　少拿了其他人的权重，为什么这一步还算得下去？

看前向。我把数据交给第一层，取出这一层的参数。注意，假如我是 rank 1，我只有它的一片。可是去做矩阵乘的时候，算我这几列并不需要别人的列。接下来的非线性变换也是逐个元素做的，我也能自己做完。

<section class="lecture-slide rag-ppt" id="multiply" aria-labelledby="multiply-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="multiply-trace" title="Trace 503 · 有了这一片权重，就能得到这一片输出"><img src="assets/trace/cs336-07-s503.webp" width="1600" height="560" alt="第 503 号事件，tensor_parallelism_main 第 466 行。有了这一片权重，就能得到这一片输出。输入的每一行仍有 1,024 个数，乘上本地 256 列，得到 128 × 256。GELU 对每个数单独作用。若后面的运算要同时看所有列，这个“先各算各的”就要另行判断。" /></figure>
<span>有了这一片权重，就能得到这一片输出 · tensor_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=503" title="在新标签打开斯坦福讲义的零基事件 503">Trace 503 · L466</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a> · 按列做乘法与激活</span></div></header>
<div>
<h4 id="multiply-title">有了这一片权重，就能得到这一片输出</h4>
<p>输入的每一行仍有 1,024 个数，乘上本地 256 列，得到 128 × 256。GELU 对每个数单独作用。若后面的运算要同时看所有列，这个“先各算各的”就要另行判断。</p>
</div>
</div>
</div>
</section>

可再往下就要传激活了。把整张激活矩阵想成并排的条带，我拿着其中一条，其他人拿着其他条。现在想让每个人都拿到全部条带。用什么？我们刚好讲过 all-gather。

### 66:15–67:08　留四块空位，不等于已经把四块拿回来了

这里是所有激活……等一下，刚才指的地方是给激活**分配内存**。真正算出来的那块叫 `x`，形状是批量乘本地宽度。每个 rank 先拿出一个列表，有几个人就留几个位置，每个位置都要能放下这么一块。

<section class="lecture-slide rag-ppt" id="slots" aria-labelledby="slots-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="slots-trace" title="Trace 504 · 看清 x 和 activations 两个名字"><img src="assets/trace/cs336-07-s504.webp" width="1600" height="508" alt="第 504 号事件，tensor_parallelism_main 第 469 行。看清 x 和 activations 两个名字。x 是一块有值的 128 × 256；列表有四块同样形状的接收空间。光分配完，列表里并没有四个 rank 的有效结果。这里的纠正对应约 66:20 的讲述。" /></figure>
<span>看清 x 和 activations 两个名字 · tensor_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=504" title="在新标签打开斯坦福讲义的零基事件 504">Trace 504 · L469</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=3970" title="从 66:10 打开原片（新标签页，原站可能有声音）" aria-label="从 66:10 打开原片（新标签页，原站可能有声音）"><time>66:10</time></a> · 分配列表与收集</span></div></header>
<div>
<h4 id="slots-title">看清 x 和 activations 两个名字</h4>
<p>x 是一块有值的 128 × 256；列表有四块同样形状的接收空间。光分配完，列表里并没有四个 rank 的有效结果。这里的纠正对应约 66:20 的讲述。</p>
</div>
</div>
</div>
</section>

然后做 all-gather，每个 rank 的 `x` 被拷到各人列表中属于它的那个位置。收齐以后还要把这几块接起来，重新得到批量乘完整宽度的 `x`。

<section class="lecture-slide rag-ppt" id="cat" aria-labelledby="cat-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cat-trace" title="Trace 506 · 最后一步沿维度 1 拼，不是沿批次拼"><img src="assets/trace/cs336-07-s506.webp" width="1600" height="612" alt="第 506 号事件，tensor_parallelism_main 第 475 行。最后一步沿维度 1 拼，不是沿批次拼。四块各有 128 行，横着接起来才是 128 × 1,024。若竖着摞，就会变成 512 × 256。另一次输出只展示完整形状和第一个元素，不能从这个摘要推出完整的数值对比。" /></figure>
<span>最后一步沿维度 1 拼，不是沿批次拼 · tensor_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=506" title="在新标签打开斯坦福讲义的零基事件 506">Trace 506 · L475</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=4020" title="从 67:00 打开原片（新标签页，原站可能有声音）" aria-label="从 67:00 打开原片（新标签页，原站可能有声音）"><time>67:00</time></a> · 按列拼接</span></div></header>
<div>
<h4 id="cat-title">最后一步沿维度 1 拼，不是沿批次拼</h4>
<p>四块各有 128 行，横着接起来才是 128 × 1,024。若竖着摞，就会变成 512 × 256。另一次输出只展示完整形状和第一个元素，不能从这个摘要推出完整的数值对比。</p>
</div>
</div>
</div>
</section>

### 67:08–69:38　问答：那反向传播是谁负责？

关于列张量并行有问题吗？注意这件事要在每一层做。跟数据并行相比，有一个很大的区别。刚才按数据切，模型整个当作一个模块就行；这回得进到模型内部去动它。我们能这样动，强烈依赖矩阵乘法可以拆成几次小矩阵乘，可以交给不同的人算再把结果收回来。

**同学 · 67:58**　提到反向传播和梯度，句子里有两处不可辨。

**Liang**　你问反向时怎么办。前向把激活收集进来，反向要把各处贡献归约，再送回相应的片。all-gather 和 reduce-scatter 有一种对偶关系，前向做前一个，反向做后一个。

**同学 · 68:34**　原问不可辨。讲者复述：自动求导会自己做这件事吗？

**Liang**　这里没有……嗯，要分开讲。你只是在刚才的程序上调用一次 `backward`，不会凭空多出刚才需要的并行行为。但 PyTorch 确实也有不少东西能替你把这些事做好。

**追问 · 68:58**　有多少代码得自己改？问句前后有缺词。

**Liang**　你的意思是哪部分有人替你做、哪部分得自己管？我们选了相当显式的写法。这一份我没写反向，真要往下补，你得自己管理，自己安排相应的 reduce-scatter。我们是有意这样做的，这门课叫从头构建语言模型嘛。实际工作里倒未必要自己管到这个层次。

> **编者注**　对偶针对这里“把分片收给多个消费者”这条边，并不要求每个参数梯度都做同一操作。先查各处传回的是独立贡献还是同一份逻辑损失的重复副本。[从两列反推一个输入](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=back-edge)。

### 69:38–70:48　第三刀放到两层之间

很快看一下流水线并行。现在把网络横着切，每人管其中一些层。在自己管的层里，所有维度都在。数据也都……更准确地说，一个 rank 拿到全部原始数据，其他每个 rank 都会以某种形式见到这批数据。

<section class="lecture-slide rag-ppt" id="pp" aria-labelledby="pp-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pp-trace" title="Trace 534 · 切口在第 1 层和第 2 层之间"><img src="assets/trace/cs336-07-s534.webp" width="1600" height="1014" alt="第 534 号事件，pipeline_parallelism 第 485 行。切口在第 1 层和第 2 层之间。橙线不再切开任何一层。第一个阶段有 0、1 层，第二个阶段有 2、3 层。两边要交接的是第 1 层输出的整行激活。此图来自学校讲义，不是从讲台预览提取的画面。" /></figure>
<span>切口在第 1 层和第 2 层之间 · pipeline_parallelism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=534" title="在新标签打开斯坦福讲义的零基事件 534">Trace 534 · L485</a><span>预览未见此处 · 这一段抽样只见讲台</span></div></header>
<div>
<h4 id="pp-title">切口在第 1 层和第 2 层之间</h4>
<p>橙线不再切开任何一层。第一个阶段有 0、1 层，第二个阶段有 2、3 层。两边要交接的是第 1 层输出的整行激活。此图来自学校讲义，不是从讲台预览提取的画面。</p>
</div>
</div>
</div>
</section>

还是一张批量乘维度的数据表。给每个 rank 算一个本地层数，参数表也只建这么多份；但是每一份仍然是完整的宽乘宽矩阵。

<section class="lecture-slide rag-ppt" id="stages" aria-labelledby="stages-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stages-trace" title="Trace 554 · 这次四层给两位，不再是四位"><img src="assets/trace/cs336-07-s554.webp" width="1600" height="612" alt="第 554 号事件，pipeline_parallelism_main 第 501 行。这次四层给两位，不再是四位。讲义这里启动两个 rank，本地层数是 2。两层各有完整的 1,024 × 1,024 权重。示例函数把数据移到设备的做法很简化；在这条链路上真正从原始输入切批的是首段。" /></figure>
<span>这次四层给两位，不再是四位 · pipeline_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=554" title="在新标签打开斯坦福讲义的零基事件 554">Trace 554 · L501</a><span>预览未见此处 · 未见变量窗</span></div></header>
<div>
<h4 id="stages-title">这次四层给两位，不再是四位</h4>
<p>讲义这里启动两个 rank，本地层数是 2。两层各有完整的 1,024 × 1,024 权重。示例函数把数据移到设备的做法很简化；在这条链路上真正从原始输入切批的是首段。</p>
</div>
</div>
</div>
</section>

### 70:48–72:28　在切层以外，为什么还要切一次数据？

还有个主意，周三可能会再多讲，就是微批次。我先把程序摆出来，过一会儿解释为什么这样做。除了给各人分层，还要把同一批再切成几个小批。要是我是 rank 0，原始数据就在手里，把它分成几块就行。

<section class="lecture-slide rag-ppt" id="micro" aria-labelledby="micro-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="micro-trace" title="Trace 558 · 每一块都要走完整条流水线"><img src="assets/trace/cs336-07-s558.webp" width="1600" height="664" alt="第 558 号事件，pipeline_parallelism_main 第 512 行。每一块都要走完整条流水线。128 行分成 4 个微批，每块 32 行；第二阶段每次接收的东西也是 32 × 1,024。下方 else 是源码中给非首段留接收空间的分支，不是本次 rank 0 单步走过的行。" /></figure>
<span>每一块都要走完整条流水线 · pipeline_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=558" title="在新标签打开斯坦福讲义的零基事件 558">Trace 558 · L512</a><span>预览未见此处 · 未见分批代码</span></div></header>
<div>
<h4 id="micro-title">每一块都要走完整条流水线</h4>
<p>128 行分成 4 个微批，每块 32 行；第二阶段每次接收的东西也是 32 × 1,024。下方 else 是源码中给非首段留接收空间的分支，不是本次 rank 0 单步走过的行。</p>
</div>
</div>
</div>
</section>

对一块数据怎么做？从上一个 rank 收过来，只通过分给自己的那几层，再送到下一个 rank。这里真的用到了前面没专门讲的点对点收发。你看，我是当前 rank，我要把这个张量发给……对不起，这行是**从前一位接收**，也就是 rank 减一。另一行才是把 `x` 发给 rank 加一。

<section class="lecture-slide rag-ppt" id="handoff" aria-labelledby="handoff-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="handoff-trace" title="Trace 570 · 首段没有上家，末段没有下家"><img src="assets/trace/cs336-07-s570.webp" width="1600" height="1028" alt="第 570 号事件，pipeline_parallelism_main 第 530 行。首段没有上家，末段没有下家。固定单步只走 rank 0，不满足接收条件。四次到达 send 所在行，事件号是 570、585、597、612。下方是另存的四条发送摘要，不能把它当成接收方也完成了反向的证据。" /></figure>
<span>首段没有上家，末段没有下家 · pipeline_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=570" title="在新标签打开斯坦福讲义的零基事件 570">Trace 570 · L530</a><span>预览未见此处 · 未见收发代码</span></div></header>
<div>
<h4 id="handoff-title">首段没有上家，末段没有下家</h4>
<p>固定单步只走 rank 0，不满足接收条件。四次到达 send 所在行，事件号是 570、585、597、612。下方是另存的四条发送摘要，不能把它当成接收方也完成了反向的证据。</p>
</div>
</div>
</div>
</section>

> **当堂更正与空隙**　72:06–72:14 把“发”改为“收”。72:17.770–72:28.750 没有字幕，是片内最长的一处；不替这段时间补上新的演示或问答。

### 72:28–73:32　切开能放下，却未必能让两张卡同时忙

为什么特地讲微批次？照刚才最自然的方式，第一位拿到一大批，算过几层，整批送给第二位。第二位处理完自己的几层再往下送。这确实是分割一个很深的网络最自然的办法。可在你没轮到的时候，你在做什么？可能一直在等别人把张量处理完。流水线上这种闲着的空当就叫**气泡**。这样做效率可能很差。

把一大批分小，每份很快算完，就能早一点交给下一位。下一位在处理第一份的时候，上游就有机会处理第二份，这样空当会少一些。

### 73:32–74:23　把 send 改成异步还差什么？

这份很朴素的程序还有一个特别重要的东西没处理：让通信和计算重叠。现在只给出了需要的结构。在收发操作前面加个 `i`，就有了异步的形式，可你还要多管一些事情。想要的是：我在算这一块的同时，另一块已经在收，或者正在发。这样才少花时间干等。

<section class="lecture-slide rag-ppt" id="bubble" aria-labelledby="bubble-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bubble-trace" title="Trace 614 · 没有展示完整流水训练"><img src="assets/trace/cs336-07-s614.webp" width="1600" height="508" alt="第 614 号事件，pipeline_parallelism_main 第 532 行。没有展示完整流水训练。讲义末尾明确留下重叠问题，后向也未实现。异步发送尚在读一块内存时，下一批不能直接把那块内存改写掉。只换一个函数名不负责替你保住这份激活。" /></figure>
<span>没有展示完整流水训练 · pipeline_parallelism_main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=614" title="在新标签打开斯坦福讲义的零基事件 614">Trace 614 · L532</a><span>预览未见此处 · 未见程序尾部</span></div></header>
<div>
<h4 id="bubble-title">没有展示完整流水训练</h4>
<p>讲义末尾明确留下重叠问题，后向也未实现。异步发送尚在读一块内存时，下一批不能直接把那块内存改写掉。只换一个函数名不负责替你保住这份激活。</p>
</div>
</div>
</div>
</section>

> **画面范围**　约 68:30–76:40 的抽样连续看到讲台。流水线各图按相应讲述放置，都来自固定讲义；这些预览没有提供切入相应程序行的时间。

## 选并行方式之前，先替那一份数据找个住处

### 74:23–75:36　数据并行也不必等全部反传结束才通信

还有几处没展开，希望下次能接着讲。通信和计算重叠对流水线特别关键；数据并行也可以这么做，刚才我没提。你看我演示的数据并行，先做完前向和反向，到最后才接连做所有的 all-reduce。要更巧一点，反向走到某个地方，那里的梯度一好就可以开始传了。后面还有别的计算可以同时做。第二次作业会让你们探索这里的机会。

有人问换更一般的模型怎样。我觉得用这个 MLP 已经足以辨认基本算法。换成带注意力、更大的模型，很多篇幅会花在追踪谁拿着什么、形状变到哪儿，反而不好看清核心。

### 75:36–76:10　还可以按序列和专家切

还有些切法今天没做。把一条序列切成几段，就有机会把注意力的工作也分出去；把混合专家里的专家分到不同卡上，最早提到的 all-to-all 就派上用场。几种切法还可以一起用，作业也会碰到组合的情况。

<section class="lecture-slide rag-ppt" id="other" aria-labelledby="other-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="other-trace" title="Trace 623 · 长度、专家和混合切分是预告"><img src="assets/trace/cs336-07-s623.webp" width="1600" height="404" alt="第 623 号事件，main 第 62 行。长度、专家和混合切分是预告。这里用 sequence parallelism 泛指沿序列方向分担工作，未指定跨片注意力的算法。下一讲会把与张量并行配合的序列切分和长上下文切分进一步区分。约 76:50 才在预览中看到这一组列表。" /></figure>
<span>长度、专家和混合切分是预告 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=623" title="在新标签打开斯坦福讲义的零基事件 623">Trace 623 · L62</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=4610" title="从 76:50 打开原片（新标签页，原站可能有声音）" aria-label="从 76:50 打开原片（新标签页，原站可能有声音）"><time>76:50</time></a> · 未展开的切法</span></div></header>
<div>
<h4 id="other-title">长度、专家和混合切分是预告</h4>
<p>这里用 sequence parallelism 泛指沿序列方向分担工作，未指定跨片注意力的算法。下一讲会把与张量并行配合的序列切分和长上下文切分进一步区分。约 76:50 才在预览中看到这一组列表。</p>
</div>
</div>
</div>
</section>

### 76:10–78:03　把每层都要走的路留在高速域里

究竟选哪一种，非常依赖硬件。想想刚才的张量并行，每一层都要传许多激活，而且激活可能很大。通常会把这类工作留在一台机器、NVLink 域，或者别的高带宽互连里面。你大概不愿把每一层都拆到高速域外面。

相反，有人用流水线跨越慢得多的连接。有些去中心化训练工作里，GPU 可能隔着半个地球。你还可以考虑把流水段放在那里，可不会乐意用那种连接逐层做张量并行。于是你看到的组合可能是机内用张量并行，外面再配数据并行或 FSDP，有需要时再分流水段。

也不是一直加数据并行就好。扩得越多，可能把批量推到一个临界点；再往上加，批量变大却帮不了多少忙，算力也就花得不值。那时把卡拿来做张量并行可能更合算。还有不少这样的取舍，以后会继续谈。

### 78:03–79:09　只说哪里需要数据，让编译器安排通信行不行？

刚才有人提到 TPU。我们不仅特意选了 PyTorch，还特意从很低层的集合操作开始，为的是让你看清里面究竟发生什么。另一种做法，特别是在用 TPU 的环境里，是写出模型，交代好分片策略。这里需要一份，那里需要一份，然后让编译器推断为了得到这种布局，究竟要插入哪些通信。

<section class="lecture-slide rag-ppt" id="compiler" aria-labelledby="compiler-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="compiler-trace" title="Trace 624 · 一个描述“放在哪”，一个亲自写“怎么搬”"><img src="assets/trace/cs336-07-s624.webp" width="1600" height="352" alt="第 624 号事件，main 第 63 行。一个描述“放在哪”，一个亲自写“怎么搬”。讲义这里举 JAX 和 TPU 的例子。编译器能代为安排行动，不等于数据不用移动。课堂故意把集合通信摊开来看，前面三个例子并不是完整编译方案的性能对照。" /></figure>
<span>一个描述“放在哪”，一个亲自写“怎么搬” · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=624" title="在新标签打开斯坦福讲义的零基事件 624">Trace 624 · L63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=4710" title="从 78:30 打开原片（新标签页，原站可能有声音）" aria-label="从 78:30 打开原片（新标签页，原站可能有声音）"><time>78:30</time></a> · 编译器分片提示</span></div></header>
<div>
<h4 id="compiler-title">一个描述“放在哪”，一个亲自写“怎么搬”</h4>
<p>讲义这里举 JAX 和 TPU 的例子。编译器能代为安排行动，不等于数据不用移动。课堂故意把集合通信摊开来看，前面三个例子并不是完整编译方案的性能对照。</p>
</div>
</div>
</div>
</section>

这很吸引人，不过要是全替你做了，从头搭的乐趣也就少了很多。

> **编者注**　78:25 提及 TPU 时有限定语不可辨，78:29–78:36 的字幕作 starting strategy；据讲义的 sharding 和后面“数据在哪”的解释，这里读作分片策略。

### 79:09–80:57　重算、留在这里，或者留给别人保管

最后收一下。能按数据切，按张量、专家切，按层切，按序列切。今天在数据并行里只做了 DDP 那种基本形式，下一次再往 FSDP 和 ZeRO 走。张量并行要很快的互连，流水线对互连没那么挑，可得花心思把气泡压下去。

<section class="lecture-slide rag-ppt" id="choices" aria-labelledby="choices-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="choices-trace" title="Trace 630 · 不是卡越多越要用某一种方法"><img src="assets/trace/cs336-07-s630.webp" width="1600" height="560" alt="第 630 号事件，main 第 70 行。不是卡越多越要用某一种方法。逐层交换和只在阶段边界交接，次数与依赖不一样。要看哪些传输在下一步计算之前非完成不可，以及那一段链路有多快。图中的主张是取舍，不是固定的卡数上限。" /></figure>
<span>不是卡越多越要用某一种方法 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=630" title="在新标签打开斯坦福讲义的零基事件 630">Trace 630 · L70</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=4780" title="从 79:40 打开原片（新标签页，原站可能有声音）" aria-label="从 79:40 打开原片（新标签页，原站可能有声音）"><time>79:40</time></a> · 切分方式小结</span></div></header>
<div>
<h4 id="choices-title">不是卡越多越要用某一种方法</h4>
<p>逐层交换和只在阶段边界交接，次数与依赖不一样。要看哪些传输在下一步计算之前非完成不可，以及那一段链路有多快。图中的主张是取舍，不是固定的卡数上限。</p>
</div>
</div>
</div>
</section>

再退一步看，我们其实一直在碰同一种选择。做激活检查点的时候，一个结果可以重算，也可以花内存留着。现在又多了一种可能：放在**另一张卡的内存**里，用到再通信取回来。

<section class="lecture-slide rag-ppt" id="residence" aria-labelledby="residence-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="residence-trace" title="Trace 632 · 为什么数据并行甘愿重复做更新？"><img src="assets/trace/cs336-07-s632.webp" width="1600" height="352" alt="第 632 号事件，main 第 72 行。为什么数据并行甘愿重复做更新？。每人都存着参数和优化器状态，看起来做了重复工作。换来的好处是，只要共同梯度到位，每个人就能就地完成更新，不必每一步把整份优化器状态搬来搬去。" /></figure>
<span>为什么数据并行甘愿重复做更新？ · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_07&amp;step=632" title="在新标签打开斯坦福讲义的零基事件 632">Trace 632 · L72</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=SzpOcwdIL0Y&amp;t=4840" title="从 80:40 打开原片（新标签页，原站可能有声音）" aria-label="从 80:40 打开原片（新标签页，原站可能有声音）"><time>80:40</time></a> · 三种选择与最后一行</span></div></header>
<div>
<h4 id="residence-title">为什么数据并行甘愿重复做更新？</h4>
<p>每人都存着参数和优化器状态，看起来做了重复工作。换来的好处是，只要共同梯度到位，每个人就能就地完成更新，不必每一步把整份优化器状态搬来搬去。</p>
</div>
</div>
</div>
</section>

回过头看数据并行，大家各自更新参数，还都把参数记全，这部分工作确实重复。可这样就不用老把优化器状态传过来传过去了。硬件在变快，我们却总会想要更大的模型；这套分层的关系还会在。今天就到这里，周三再多看一些并行技术。

> **片尾**　末句到 80:57.680。81:00 抽样为 Stanford Engineering 片尾。下次课人名在字幕中带疑问标记，不把它当作已经听校过的姓名。

## 时间索引里的空白是什么意思？

全片 81:02。开头 **00:00.000–00:05.160**、末尾 **80:57.680–81:02.000** 没有字幕。小节以第一条相关字幕的起点取整到秒，相邻标题是阅读分界，不代表区间内一直有人讲话。无字幕和字幕写着“不可辨”是两种情况；两者都不能当成已经确认的静音。

<details><summary>展开 65 处超过 2 秒的内部无字幕区间（按开头时间查）</summary>

| 起点所在段 | 没有字幕的区间，分:秒.毫秒 |
| --- | --- |
| 10 分起 | 10:10.790–10:13.690；10:35.430–10:38.170；11:34.390–11:37.170；11:54.510–11:59.850；12:29.030–12:32.650；13:08.540–13:12.560；14:24.620–14:27.840；14:41.220–14:47.740 |
| 15 分起 | 15:14.820–15:18.360；15:53.700–15:56.500；16:05.940–16:09.400；16:45.530–16:48.390；18:12.370–18:16.870；19:40.280–19:44.320 |
| 20 分起 | 20:28.320–20:31.780；21:18.240–21:23.340；21:50.320–21:53.460 |
| 25 分起 | 27:45.960–27:48.960；29:40.780–29:43.380 |
| 30 分起 | 31:01.890–31:04.710；31:18.710–31:21.830；32:03.090–32:07.070；32:10.062–32:15.337；32:42.050–32:44.910；33:06.342–33:15.210；33:23.470–33:32.610；33:56.770–33:59.710；34:29.080–34:31.940；34:35.060–34:44.260；34:51.760–34:55.980 |
| 35 分起 | 35:36.340–35:39.060；36:11.320–36:13.900；39:27.450–39:30.410 |
| 40 分起 | 40:48.630–40:51.170；41:36.500–41:40.920；42:03.952–42:08.560；42:15.180–42:19.340；43:28.900–43:36.880；43:43.830–43:51.040；44:58.610–45:03.990 |
| 45 分起 | 46:07.970–46:13.270；46:27.210–46:29.990；47:05.090–47:09.910；47:11.130–47:14.750；48:27.240–48:30.300 |
| 50 分起 | 50:37.520–50:40.620；51:31.360–51:34.060；53:11.790–53:20.150；53:26.550–53:30.310；53:34.821–53:40.455；54:14.850–54:18.210；54:30.210–54:38.570 |
| 55 分起 | 57:09.380–57:12.120；58:01.420–58:04.600；59:34.630–59:37.190 |
| 60 分起 | 61:32.710–61:39.870；62:01.810–62:04.470；63:30.840–63:33.820 |
| 65 分起 | 67:02.590–67:08.530；67:14.310–67:18.130；67:55.310–67:58.290；68:54.990–68:58.490；69:25.939–69:30.439 |
| 70 分起 | 72:17.770–72:28.750；74:19.210–74:23.190 |

</details>

<details><summary>展开 30 条含不可辨标记的字幕和 5 条带疑问标记的字幕</summary>

标记只说明这条字幕里有疑处，不等于整段话都听不清。按原条目的起止列出，不给缺词伪造更窄的时刻。

| 字幕序号 | 区间 | 所在话题 |
| ---: | --- | --- |
| 221 | 12:01.450–12:06.250 | NumPy 问题开头 |
| 337 | 19:27.290–19:29.550 | 此前的 MoE 课 |
| 356 | 20:32.420–20:37.980 | gather 的去向 |
| 357 | 20:37.980–20:42.300 | rank 0 能否改变 |
| 371 | 21:30.580–21:34.940 | 原语和程序 |
| 372 | 21:34.940–21:40.060 | 接口追问 |
| 498 | 29:35.020–29:38.480 | 哪一项训练使用 RoCE |
| 535 | 31:45.230–31:48.250 | G 的解释（疑词） |
| 542 | 32:07.910–32:10.062 | 互连问题 |
| 544 | 32:17.670–32:19.000 | 讲者复述的比较项 |
| 545 | 32:19.000–32:21.910 | 比较项续句 |
| 558 | 33:04.030–33:06.342 | RDMA 追问 |
| 560 | 33:15.710–33:18.830 | RoCE 前的修饰词（疑词） |
| 562 | 33:21.850–33:23.470 | 追问末段 |
| 565 | 33:39.470–33:43.350 | NCCL 优化问题的中段 |
| 578 | 34:32.820–34:35.060 | 第九张卡的问题 |
| 595 | 35:43.020–35:47.420 | 提到此前介绍 TPU 的人 |
| 708 | 42:01.040–42:03.952 | rank 与设备 |
| 729 | 43:41.040–43:43.830 | 异步 all-reduce 问题 |
| 871 | 53:30.810–53:34.821 | CUDA 同步问题的末尾 |
| 883 | 54:13.650–54:14.850 | 先后顺序追问 |
| 887 | 54:27.970–54:30.210 | 回应后的插话 |
| 989 | 60:48.483–60:52.003 | 最小批量 |
| 997 | 61:09.610–61:12.850 | 整除追问 |
| 1006 | 61:31.590–61:32.710 | 问题开头 |
| 1007 | 61:39.870–61:44.710 | Transformer 问题的末尾 |
| 1022 | 62:32.500–62:34.660 | 下次课人名（疑词） |
| 1106 | 68:00.050–68:08.010 | TP 梯度问题的两处词句 |
| 1115 | 68:34.430–68:36.850 | 自动求导追问 |
| 1123 | 68:58.490–69:05.850 | 需要改多少代码 |
| 1124 | 69:05.850–69:09.290 | 追问末尾 |
| 1151 | 70:48.040–70:53.760 | 微批次预告的人名 |
| 1173 | 72:35.710–72:38.510 | 周三主讲人（疑词） |
| 1269 | 78:25.660–78:29.700 | TPU 前的限定词 |
| 1311 | 80:49.910–80:54.370 | 结束时的人名（疑词） |

</details>

## 来源与使用说明

- **讲述**　Percy Liang，Stanford CS336 Spring 2026，第 7 讲 *Parallelism*，课表日期 4 月 20 日。Stanford Online 4 月 28 日发布，单视频 SzpOcwdIL0Y 的时长为 81:02，播放列表平铺条目多一秒。按本片 en-US 字幕整理，合并重复说法；平台标为非自动字幕，不代表已逐句听校。疑问处依据可辨回应和讲义区分，不以推测补听。
- **讲义**　斯坦福[官方单步讲义](https://cs336.stanford.edu/lectures/?trace=lecture_07)共 633 个事件，链接的 `step` 是 0–632 的下标，L 表示源码行。官网数据与课程仓库 2026 年 9 月 12 日的[固定记录](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_07.json)一致；[对应源码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_07.py)和[另一次运行输出](https://cs336.stanford.edu/lectures/var/traces/lecture_07_stdout.txt)分别用于读控制流和看多进程数据。快照晚于学期，不据此认定每行都与录像当天完全一致。事件 113 的服务器图来自讲义所引的[原文图 1](https://doi.org/10.1186/s42774-021-00098-3)。
- **画面**　官方公开视频预览每 10 秒一张，片内 00:00–81:00 共 487 个抽样。代码区域、讲台和多进程输出常有切换；看见同题内容不能确定某一行高亮的秒数。未连续观看或核音。讲义图中的数值来自固定讲义或配套输出，课堂截图来自 Stanford Online 本讲原片，都不是本站运行结果。
- **技术校读**　NVIDIA，[DGX GB Rack Scale Systems User Guide · Rack Configuration 与 Compute Trays](https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html#rack-configuration)、[GPUDirect RDMA 13.5 · Overview](https://docs.nvidia.com/cuda/gpudirect-rdma/index.html)、[nccl-tests · Performance](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md#allreduce)；PyTorch 2.9 [CUDA 设备同步](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.synchronize.html)。SDK 语义和独立反例见[集合通信读图](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=sum-shared)。
- **许可**　课堂、英文讲义及其图像归各自权利人。本页按课堂次序译述，保留讲义事件链接与原片时间。
