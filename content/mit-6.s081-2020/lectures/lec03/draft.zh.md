---
source: MIT 6.S081 Fall 2020 LEC 3，Frans Kaashoek；据原片英文自动字幕自主译述，结合官方板书与 2020 源码校对
video: 6.S081 Fall 2020 Lecture 3: OS Organization and System Calls · 80:47
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 27 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 3 讲 · 操作系统组织与系统调用

写了一个有错误的 `primes`，为什么还能用 shell 把它停掉？Frans Kaashoek 先从这个问题推导出隔离与受控入口，再在 GDB 里抓住 xv6 的第一次系统调用。31:59 左右的回答因连线中断没有完整留下，33:08 恢复。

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
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
.reading .rag-pair .figure-open {display:block; width:100%}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) .study-figure {display:none}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) > div::after {content:""}
.reading .rag-pair header > div a {min-height:2.5rem;display:inline-flex;align-items:center}
.reading .rag-pair code {overflow-wrap:anywhere}
.reading .rag-pair > div p {margin-top:.4em}
.reading .rag-pair summary {cursor:pointer;color:rgb(var(--course))}
</style>

## 从 util 里的小程序看隔离

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从使用 Unix 接口转向实现接口

课堂在确认声音正常后开始。Frans 给出这节课的四条线索：隔离、内核模式与用户模式、系统调用，以及这些机制在 xv6 中的具体形态。其中，**隔离是推动操作系统组织方式的主要目标**；区分用户与内核，是为了让应用与操作系统之间形成可靠的界限；系统调用则负责让应用在需要服务时，以受控方式跨过界限。

<section class="lecture-slide rag-ppt" id="s0076" aria-labelledby="s0076-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0076-original" title="课堂板书 01:16 · 先把隔离写在第一行"><img src="assets/screen.local/s081-03-s0076.webp" width="1018" height="702" alt="课堂板书 01:16：左边的顺序很重要：先问一个程序出错时谁还得继续工作，再讨论用户态、内核态和系统调用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=76" title="从 01:16 打开原片（新标签页，原站可能有声音）" aria-label="从 01:16 打开原片（新标签页，原站可能有声音）"><time>01:16</time></a></div></header>
<div>
<h4 id="s0076-title">先把隔离写在第一行</h4>
<p>左边的顺序很重要：先问一个程序出错时谁还得继续工作，再讨论用户态、内核态和系统调用。最后一行的 xv6 是用来检验这些设计的实例。</p>
</div>
</div>
</div>
</section>

回顾第一讲，可以把计算机画成三层：底下是磁盘、CPU 等硬件，上面是操作系统，再上面是 shell、echo、find 等进程。操作系统把硬件资源抽象成服务，应用通过系统调用接口使用它们。本课程采用的是 Unix 接口。

刚做过的 util 实验主要在接口的使用者这一侧：大家调用系统调用，组合出一些小工具。接下来的课程会把视线移到接口下面，研究这些调用究竟如何实现。整个学期的大量时间都会花在这件事上，这一讲是第一次较系统地向内核内部观察。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="课表板书 p.1 · Unix 接口的上面和下面"><img src="assets/slides.local/s081-03-p01.webp" width="1800" height="1013" alt="课表板书 p.1：沿着右图从 sh 往下读：它和 echo、find 共用同一层服务。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">Unix 接口的上面和下面</h4>
<p>沿着右图从 <code>sh</code> 往下读：它和 <code>echo</code>、<code>find</code> 共用同一层服务。横线旁的 Unix 标记是应用看到的接口，下方的 OS 才负责调度 CPU、操作设备。</p>
</div>
</div>
</div>
</section>

许多同学已经通过阅读问题提交了很好的疑问，但第一次进入内核，不可能立即把所有细节展开。今天会接触很多组件，后续再逐一深入；不清楚时仍然可以随时打断提问。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　util 实验交流：xargs、管道与真正的并发

Frans 先问同学：util 实验里最有趣、最有收获的是什么？他自己的答案是 `xargs`。以前虽然也能用别的命令组合完成相似任务，但自己实现过之后，更直观地理解了它适合什么场景，现在反而比从前更常使用这个工具。

一位同学提到管道，以及如何通过管道写并发程序。Frans 追问是否以前用过；回答是接触过其他并发概念，但没有使用过这种操作系统级的管道。另一位同学也认为管道很有意思，尤其是 primes：做的过程中必须理清各条管道之间的关系，知道哪些端点应该关闭。Frans 认可这个体会：这个题目往往比第一眼看上去更难，自己每次也会重新感到细节容易出错。

还有同学说，primes 最有意思，但最初以为自己写好了，后来才发现实现并没有真正并发。重新分析进程与通信的执行关系，比最初预想的花了更多时间。这段讨论的重点不是只要输出正确就结束，而是要弄清程序是否真的按照要求，让多个进程借助管道同时推进。

另一位同学开始谈自己的习惯：直接用原始接口编程有些吃力，于是给它们加了一些辅助函数。课堂借这些不同体验，回到同一个主题：看过接口说明，与亲手处理进程和文件描述符的生命周期，是两种不同的熟悉程度。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　fork 继承管道端点，以及为什么要隔离

前一位同学继续说明，自己用包装函数组织调用，让程序更容易写。另一位同学觉得最惊讶的是：标准输入、标准输出原来也是文件描述符，就是 0 和 1。Frans 补充，普通 C 库往往再包一层接口，xv6 则把这些编号直接露给程序员；标准错误相应是 2。

随后一位同学描述了花了很长时间才发现的 primes 错误：先创建管道，再 `fork`，父子都会持有那一对文件描述符，因而需要考虑两边的引用。他最初只关闭了其中一部分，没有把子进程继承的副本算进去。教材虽然写着 fork 会复制打开的文件描述符，真正编程时却仍容易漏掉它对管道的含义。

> 编者说明：课堂把它形容为出现“四个端点”，更精确地说，是同一条管道的读端、写端各自多了一份进程中的引用，并没有变成四种不同方向的端点。

Frans 说，接口里的细节很多，动手遇到问题是形成真正理解的重要途径。接下来这节课也会帮助大家开始 syscall 实验。

进入正式主题：如果 shell、echo 或自己写的 primes 有错误，理想情况下错误只影响它自己。尤其不能因为一个小工具出了问题，连用来停止它的 shell 都坏掉。操作系统为所有应用提供服务，更不应该被其中一个应用拖垮。因此，应用之间、应用与操作系统之间，都需要强隔离。

## 如果应用能直接操作硬件

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　反例：把操作系统当作普通库

为了看出隔离为什么需要专门设计，Frans 提出一个反例：假设没有独立的操作系统，或者把操作系统仅当成应用链接的一个库。可以想象类似在 Python 中导入一个模块，导入后“整个操作系统”就在应用内部——这只是思想实验，不是在描述 Python 实际的 `os` 模块。

在这个方案里，shell 带着自己的库，echo 也带着自己的库；它们直接操作 CPU 核、磁盘块和物理内存。应用与硬件之间没有能够强制管理资源的抽象层。看上去直接、灵活，但一旦要同时运行多个应用，问题就出现了。

<section class="lecture-slide rag-ppt" id="s0647" aria-labelledby="s0647-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0647-original" title="课堂板书 10:47 · 把库画进 shell 以后"><img src="assets/screen.local/s081-03-s0647.webp" width="960" height="666" alt="课堂板书 10:47：原来在所有应用下方的 OS 不见了。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=647" title="从 10:47 打开原片（新标签页，原站可能有声音）" aria-label="从 10:47 打开原片（新标签页，原站可能有声音）"><time>10:47</time></a></div></header>
<div>
<h4 id="s0647-title">把库画进 shell 以后</h4>
<p>原来在所有应用下方的 OS 不见了。现在 <code>libOS</code> 写在 <code>sh</code> 的圆圈里，箭头从这个圈直达硬件。若库和调用者的权限相同，它就没法强制调用者守规矩。</p>
</div>
</div>
</div>
</section>

以只有一个 CPU 的机器为例。shell 占着 CPU 时，必须过一会儿主动让出执行权，让别的应用运行。这称为**协作式调度**：每个程序都要做一个守规矩的参与者。

如果 shell 的某个函数陷入无限循环，它就可能永远不再让出 CPU。其他应用全都得不到执行机会，包括本来想终止故障程序的工具。于是，资源复用取决于每个应用都没有错误、愿意合作。

<section class="lecture-slide rag-ppt" id="s0705" aria-labelledby="s0705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0705-original" title="课堂板书 11:45 · 弯箭头靠谁发起？"><img src="assets/screen.local/s081-03-s0705.webp" width="952" height="677" alt="课堂板书 11:45：从 sh 指向 echo 的弧线上写了 give up。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=705" title="从 11:45 打开原片（新标签页，原站可能有声音）" aria-label="从 11:45 打开原片（新标签页，原站可能有声音）"><time>11:45</time></a></div></header>
<div>
<h4 id="s0705-title">弯箭头靠谁发起？</h4>
<p>从 <code>sh</code> 指向 <code>echo</code> 的弧线上写了 <code>give up</code>。在只有一颗核的例子里，能不能走完这条箭头取决于当前程序；一旦它卡在循环里，等着运行的程序没有机会替它让出 CPU。</p>
</div>
</div>
</div>
</section>

真正希望得到的性质更强：**无论应用写了什么，操作系统都能迫使它在适当时候让出 CPU**。单靠应用内的普通库和自愿协作，不能可靠提供这一点。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　物理内存反例与 Unix 抽象的作用

同样的问题出现在内存上。虽然图中把应用画在硬件上方，应用的指令与数据最终仍存放在物理内存中。假设一块内存属于 shell，另一块属于 echo；如果两者可以自由使用物理地址，echo 就能向例如地址 1000 写入一个值，而那个地址可能属于 shell。

结果不是 echo 自己失败，而是它把 shell 的状态改坏了。错误跨越了程序边界，甚至可能很久之后才在另一个地方表现出来，这会给调试带来很大困难。我们希望的是内存隔离：一个应用不能随意覆盖另一个应用的内存。

<section class="lecture-slide rag-ppt" id="s0795" aria-labelledby="s0795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0795-original" title="课堂板书 13:15 · 写指令在下半格，目标却在上半格"><img src="assets/screen.local/s081-03-s0795.webp" width="676" height="775" alt="课堂板书 13:15：右侧 st 1000, x 记在 echo 旁边，左边的 1000 却落在 sh 一栏。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=795" title="从 13:15 打开原片（新标签页，原站可能有声音）" aria-label="从 13:15 打开原片（新标签页，原站可能有声音）"><time>13:15</time></a></div></header>
<div>
<h4 id="s0795-title">写指令在下半格，目标却在上半格</h4>
<p>右侧 <code>st 1000, x</code> 记在 <code>echo</code> 旁边，左边的 1000 却落在 <code>sh</code> 一栏。画两条分隔线不能阻止这次写入，处理器还需要一条可执行的访问规则。</p>
</div>
</div>
</div>
</section>

因此，操作系统存在的一个主要理由，是同时实施强制的 CPU 复用与强内存隔离。把操作系统仅实现为普通库的方案，可能适用于彼此信任的某些实时环境，但不是多数通用操作系统采用的组织方式。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开整页，比较时间复用和内存隔离</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 同一个反例暴露出两处缺口"><img src="assets/slides.local/s081-03-p02.webp" width="1800" height="1013" alt="课表板书 p.2：左图的问题是何时让出 CPU，右图的问题是能够写到哪儿。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">同一个反例暴露出两处缺口</h4>
<p>左图的问题是何时让出 CPU，右图的问题是能够写到哪儿。即使把左图的调度问题解决，右图的越界写仍旧可能发生，这正是需要两种硬件支持的原因。</p>
</div>
</div>
</div>
</section>

再从这个角度看 Unix 接口，就能理解它为什么不直接把硬件交给应用。它提供的是经过设计的抽象，让内核仍有机会介入并作出决定。例如 `fork` 创建的是**进程**，不是把某颗 CPU 永久划给调用者；进程可以执行计算，但其运行在哪颗 CPU、何时被切走，仍由内核决定。

这也是接口设计与隔离的关系：接口不仅让功能好用，还决定实现者是否保留了足够的控制权来保护系统。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　进程怎样抽象 CPU：时间复用问答

进程抽象允许内核在后台切换执行对象。应用面对的是“我的进程继续运行”，而不是直接管理 CPU 的所有寄存器与归属。Frans 接着准备把 `exec` 与内存映像联系起来，学生先追问了 CPU 的部分。

<section class="lecture-slide rag-ppt" id="s0975" aria-labelledby="s0975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0975-original" title="课堂板书 16:15 · fork 没有交出 CPU 的所有权"><img src="assets/screen.local/s081-03-s0975.webp" width="1016" height="625" alt="课堂板书 16:15：process 对着 CPU，下一行刚写到 exec。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=975" title="从 16:15 打开原片（新标签页，原站可能有声音）" aria-label="从 16:15 打开原片（新标签页，原站可能有声音）"><time>16:15</time></a></div></header>
<div>
<h4 id="s0975-title">fork 没有交出 CPU 的所有权</h4>
<p><code>process</code> 对着 <code>CPU</code>，下一行刚写到 <code>exec</code>。即使机器只有一颗核，内核也能先保存一个进程的状态，再让另一个进程接着算。</p>
</div>
</div>
</div>
</section>

**问：** 一个进程是不是占 CPU 的某一部分，另一个占另一部分？还是它们必须在不同 CPU 上？

**答：** 这里主要指的是时间上的复用。以课堂举的四核机器为例，可以同时让四个进程分别运行在四颗核上；如果有七八个应用，内核就让某一颗核在几个进程之间轮换。例如先运行一个进程约 100 毫秒，暂停并保存它，再让另一个进程运行一段时间。后续讲座会解释怎样实现这种暂停、保存和恢复。

**追问：** 也就是说，同一颗 CPU 不会在同一时刻执行两个这样的进程？

**答：** 在这里的模型中，正是分时：一个先运行一会儿，再换下一个。不要把“多个进程都在运行”误理解为它们在同一颗核上同时执行指令。

随后讨论转到 `exec`。它接收文件名，从文件取得程序的内存映像，包括指令以及初始全局数据。应用还可以通过 `sbrk` 增加自己的内存，但这并不等于它能指定要某一段物理内存。接口让应用表达需求，把实际布局与隔离留给内核。

> 编者注：四核和 100 毫秒是此处讲解采用的配置／例子，不是所有实验运行都固定如此。60:57 的普通启动命令显示 `-smp 3`，后面的 GDB 演示另设 `CPUS=1`。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　文件抽象、缓存亲和性与调度源码

应用不能通过 `exec` 说“我要物理地址 1 KB 到 2 KB”。这不是接口缺少便利功能，而是内核需要保留对物理内存分配的控制，否则很难保证进程互不侵犯。

文件也是同样的设计。普通应用使用文件名和读写接口，而不是直接选择磁盘上的块。内核负责把文件内容映射到磁盘块，防止不同文件意外占用同一块，也有机会实施用户之间的访问权限。方便的命名与强隔离并不冲突，恰恰是同一个抽象层带来的两种收益。

至此可以重新理解 util 实验使用的 Unix 接口：进程、内存映像、文件并非随意选择的名称，它们隐藏底层资源，同时让操作系统能够在多个应用之间安排资源并控制访问。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="课表板书 p.3 · 从三组替代关系读 Unix"><img src="assets/slides.local/s081-03-p03.webp" width="1800" height="1013" alt="课表板书 p.3：进程代替直接占用核，exec 让文件提供新映像，文件名代替裸磁盘块号。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">从三组替代关系读 Unix</h4>
<p>进程代替直接占用核，<code>exec</code> 让文件提供新映像，文件名代替裸磁盘块号。右边这些资源仍然存在，应用只是不能自己决定它们归谁、放在哪儿。</p>
</div>
</div>
</div>
</section>

**聊天区问：** 复杂的内核会不会尽量把进程调度回同一颗核，以减少缓存未命中？

**答：** 会，这涉及 **cache affinity，缓存亲和性**。现代调度器比当前介绍的模型复杂得多，会考虑缓存与性能；课程后半部分讨论高性能网络时还会碰到相关问题。

**聊天区问：** 在 xv6 哪个文件能看到进程怎样被复用？

**答：** 涉及不止一个文件，但 `proc.c` 最相关。几周后会详细分析进程切换。今天的目标是先建立全貌，不需要此时就掌握每个组件的实现。

> 编者说明：本段对用户文件权限说的是一般 Unix 的能力；初始 xv6 没有完整的多用户权限模型，不能把这些例子当成 xv6 已实现的功能清单。

## 保护内核需要哪些硬件条件

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　内核必须把应用看成可能出错的输入方

Frans 回到应用与操作系统的整体图，强调写内核时需要一种防御性的思维。应用传入奇怪参数，不应导致操作系统崩溃。否则，一个应用的一次调用，就可能让所有其他应用失去服务。

还不能仅假定应用是无意犯错。它可能由攻击者编写，目标正是突破隔离、取得内核控制权。一旦控制了内核，就可能进一步控制它所管理的硬件资源。因此，内核既要处理一般程序错误，也要面对精心安排的恶意输入。

<section class="lecture-slide rag-ppt" id="s1366" aria-labelledby="s1366-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1366-original" title="课堂板书 22:46 · 不能使系统崩溃，也不能逃出边界"><img src="assets/screen.local/s081-03-s1366.webp" width="1339" height="344" alt="课堂板书 22:46：两行 app cannot 分别约束可用性和权限。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1366" title="从 22:46 打开原片（新标签页，原站可能有声音）" aria-label="从 22:46 打开原片（新标签页，原站可能有声音）"><time>22:46</time></a></div></header>
<div>
<h4 id="s1366-title">不能使系统崩溃，也不能逃出边界</h4>
<p>两行 <code>app cannot</code> 分别约束可用性和权限。程序让内核替它读了不该读的数据，即便机器仍在正常运行，也已经破坏了第二条。</p>
</div>
</div>
</div>
</section>

这不是已经彻底解决的历史问题。即使像 Linux 这样的成熟系统，也仍会发现内核漏洞，有的漏洞可被应用利用来逃离原本的权限范围。设计与实现都必须认真对待这种可能性。

要让内核有能力拒绝不合法的行为，应用与内核之间首先得有一道应用自己不能随意拆掉的墙。主流做法依赖硬件支持；本讲先给出概念，之后再细讲。

两个关键组成是：**用户／内核执行模式**，以及**页表所支持的虚拟内存**。前者限制谁能修改敏感的机器状态，后者限制程序能访问哪些内存。它们需要结合起来，才形成操作系统能够控制的隔离边界。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表板书 p.4 · 哪些指令能执行，哪些内存能访问"><img src="assets/slides.local/s081-03-p04.webp" width="1800" height="1013" alt="课表板书 p.4：顺着下方分叉读，用户／内核模式约束特权操作，虚拟内存约束地址。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">哪些指令能执行，哪些内存能访问</h4>
<p>顺着下方分叉读，用户／内核模式约束特权操作，虚拟内存约束地址。两者互相依赖：如果用户可以任意更换页表，原有的内存限制就没有意义。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　两类指令与硬件执行权限

面向多应用操作系统的处理器，通常都提供用户与内核模式、虚拟内存等能力，具体名称和实现可能不同。本课程的 RISC-V 也有这些支持；这里常说的内核模式，对应 RISC-V 的 supervisor mode。

先看执行模式。用户模式允许应用完成普通计算，例如寄存器加减、分支和过程调用。内核模式在此基础上还能执行特权操作，例如设置页表寄存器、控制中断等。这些操作之所以敏感，是因为它们改变的不是应用自己的普通变量，而是整个隔离与资源控制机制。

<section class="lecture-slide rag-ppt" id="s1577" aria-labelledby="s1577-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1577-original" title="课堂板书 26:17 · 普通指令也能改变控制流"><img src="assets/screen.local/s081-03-s1577.webp" width="1524" height="880" alt="课堂板书 26:17：先看由 User 向下的长箭头，右下已经列出加、减和分支。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1577" title="从 26:17 打开原片（新标签页，原站可能有声音）" aria-label="从 26:17 打开原片（新标签页，原站可能有声音）"><time>26:17</time></a></div></header>
<div>
<h4 id="s1577-title">普通指令也能改变控制流</h4>
<p>先看由 User 向下的长箭头，右下已经列出加、减和分支。应用当然要能跳转和做运算；需要另行保护的是足以改变全局控制规则的操作。</p>
</div>
</div>
</div>
</section>

如果用户程序能任意重设页表，它就可能把别人的内存映射给自己；如果能禁止内核用来夺回执行权的中断，强制分时也会失效。因此，限制特权操作不是形式上的分层，而是在保护隔离本身。

当应用在用户模式下尝试执行不允许的特权指令时，处理器不会照常执行它，而会把控制权交给内核处理。内核随后可以终止这个行为不合要求的应用。这里的重点是：检查发生在硬件层面，不需要等待应用自愿承认自己违规。

> 编者校对：这一段自动字幕把部分“非特权指令”识别成了“特权指令”。已据板书第 5 页校正：`add`、`sub`、分支、普通跳转属于非特权操作；页表与敏感中断控制属于受限制的操作。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="课表板书 p.5 · 右上角多了两件必须受保护的事"><img src="assets/slides.local/s081-03-p05.webp" width="1800" height="1013" alt="课表板书 p.5：建立页表、关闭时钟中断，都可能改变别的程序还能否安全运行。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">右上角多了两件必须受保护的事</h4>
<p>建立页表、关闭时钟中断，都可能改变别的程序还能否安全运行。下方的 <code>add</code>、<code>sub</code>、<code>branch</code> 则不要求调用者先成为内核。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　谁检查特权？模式状态本身又由谁保护？

Frans 切到 RISC-V 特权架构文档，说明课程网站的参考资料页有链接。未来几周，大家会在代码里接触其中不少寄存器与指令；眼下先记住用户程序不能自由执行这类操作即可。

<section class="lecture-slide rag-ppt" id="s1666" aria-labelledby="s1666-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1666-original" title="规范对照 27:46 · 在特权规范里找 supervisor 这一章"><img src="assets/screen.local/s081-03-s1666.webp" width="718" height="543" alt="规范对照 27:46：目录第 4 章先列监管者控制状态寄存器。" /></figure>
<div><span>规范对照</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1666" title="从 27:46 打开原片（新标签页，原站可能有声音）" aria-label="从 27:46 打开原片（新标签页，原站可能有声音）"><time>27:46</time></a></div></header>
<div>
<h4 id="s1666-title">在特权规范里找 supervisor 这一章</h4>
<p>目录第 4 章先列监管者控制状态寄存器。<code>stvec</code> 决定陷阱入口，<code>sepc</code> 记录返回位置，<code>satp</code> 与地址翻译有关。这些名称随后会出现在 xv6 代码中。</p>
</div>
</div>
</div>
</section>

**问：** 听上去像是在判断“如果是内核模式就允许，否则拒绝”。这个判断是谁执行的？处理器又怎么知道当前处于哪种模式？

**答：** 可以先把它理解为处理器内部的一份模式状态。硬件译码指令时，知道它是否需要特权，并检查当前模式；权限不够就不执行。它不是应用能绕开的普通软件 `if`。

**追问：** 如果程序能改掉表示模式的那个位，不就能获得权限了吗？

**答：** 所以修改模式的能力本身也必须被保护。允许用户随意把自己设置为内核模式，整个机制就失去意义了。课堂用“模式位”的说法突出这个递归约束：保护机制的配置权，不能交给被保护机制所约束的程序。

> 编者说明：讲者用一个 0／1 位作概念模型，不是在给 RISC-V 特权编码下精确定义。RISC-V 实际有 U、S、M 等模式；后续应按相应控制状态寄存器和规范理解，不能把课堂随口举的 0／1 对应关系写进代码。

Frans 随后点出第三种模式——machine mode。它比当前讨论的模式权限更高，但本讲主要围绕用户与内核边界展开，暂不深入 M 模式细节。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　能否绕过操作系统？以及录课中断

**问：** 如果用户代码都受到内核控制，使用计算机的人有没有办法完全绕过操作系统？

**答：** 在机制正确建立的前提下，普通应用不能任意绕过。某些程序可能获得额外权限，例如通常 Unix 系统给 root 的特殊权限，但那也是操作系统有意授予的能力，并非每个用户程序都能取得。

**追问：** BIOS 是在操作系统之前还是之后运行？

**答：** 它是随计算机提供、先运行并引导操作系统的软件。因此它也属于必须信任的部分：应当正确，也不能是恶意的。把隔离交给内核，并不意味着在内核之前启动的所有组件就可以不受信任。

**另一位同学问：** 如果把处理器改成内核模式本身需要特权，那用户程序到底怎么请求内核执行操作？看起来所有通路都被封死了。

Frans 认可这个问题：禁止用户任意修改模式，正是想要的约束。他开始用用户程序尝试特权指令的情形解释控制转移，并提醒这还不是 RISC-V 的精确过程；但这段回答没有完整留下来。

**录课边界：** 最后一条“特权指令”的字幕从 31:59.200 开始，显示结束标记是 32:15.840。32 分钟这一段的画面仍停留在 Unix 抽象和防御性设计的旧板书上；下一条新字幕从 33:08.159 的“我回来了”开始。这里不补写丢失的回答，也不把没有字幕的时间认定为已经核实的纯静音。

## 给隔离的程序留一条受控通路

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　恢复课堂：页表决定进程能看到什么内存

约 33:08，Frans 回到课堂，说明自己的 Zoom 客户端似乎崩溃了，向同学道歉并重新确认声音。随后转到第二项硬件支持：虚拟内存。

基本模型是一张**页表**，把程序使用的虚拟地址映射到物理地址。操作系统给不同进程设置不同页表，每个进程只能访问当前页表允许它访问的物理内存。如果内核把两个进程的私有区域映射到互不重叠的物理页，其中一个进程就不能靠随便写一个地址，访问另一个进程的私有内存。

<section class="lecture-slide rag-ppt" id="s2091" aria-labelledby="s2091-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2091-original" title="课堂板书 34:51 · 把进程加到地址翻译规则里"><img src="assets/screen.local/s081-03-s2091.webp" width="1450" height="387" alt="课堂板书 34:51：第一行写出从虚拟地址到物理地址的方向，第二行又把页表归到各自的进程。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2091" title="从 34:51 打开原片（新标签页，原站可能有声音）" aria-label="从 34:51 打开原片（新标签页，原站可能有声音）"><time>34:51</time></a></div></header>
<div>
<h4 id="s2091-title">把进程加到地址翻译规则里</h4>
<p>第一行写出从虚拟地址到物理地址的方向，第二行又把页表归到各自的进程。只给出一个数，还不足以说明 CPU 最终会访问哪片内存。</p>
</div>
</div>
</div>
</section>

换句话说，页表给每个进程提供了一种独立的“内存视图”。程序写出的数字先在自己的视图中解释，而不是直接交给物理内存。没有映射到某个物理位置，就不存在一个用户地址能直接指定那个位置。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开虚拟内存板书全页</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 隔离取决于页表里实际填了什么"><img src="assets/slides.local/s081-03-p06.webp" width="1800" height="1013" alt="课表板书 p.6：末行的 memory isolation 是结果。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">隔离取决于页表里实际填了什么</h4>
<p>末行的 <code>memory isolation</code> 是结果。只有把私有页排除在其他进程可访问的映射之外，才能得到这个结果；两张表本身不同，不代表它们不能有意共享某一页。</p>
</div>
</div>
</div>
</section>

Frans 重新画图：一个框装 `ls`，另一个框装 `echo`，两个框都从虚拟地址 0 开始向上延伸。此时不急于确定上界的确切数值；后面的页表讲座会解释 RISC-V 的地址范围。

这里最重要的变化是：两个程序都能提到“地址 0”，但这两个 0 并不因此表示同一片物理内存。地址数字必须连同当前采用的页表一起理解。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　隔离后的盒子仍需受控入口

<section class="lecture-slide rag-ppt" id="s2160" aria-labelledby="s2160-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2160-original" title="课堂板书 36:00 · 两个框底部各有一个 0"><img src="assets/screen.local/s081-03-s2160.webp" width="1163" height="449" alt="课堂板书 36:00：ls 和 echo 从同一个数字起步，各自沿自己的地址轴向上延伸。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）" aria-label="从 36:00 打开原片（新标签页，原站可能有声音）"><time>36:00</time></a></div></header>
<div>
<h4 id="s2160-title">两个框底部各有一个 0</h4>
<p><code>ls</code> 和 <code>echo</code> 从同一个数字起步，各自沿自己的地址轴向上延伸。顶部指数只是示意上界，不是在这里给出具体地址位数。</p>
</div>
</div>
</div>
</section>

如果两个虚拟地址 0 映射到不同物理页，`ls` 与 `echo` 就不能借此访问彼此的私有内容。xv6 的内核也有自己的地址空间。图中的用户／内核边界还表示执行模式不同：用户侧运行在用户模式，内核侧运行在内核模式。

不过，这幅图如果只剩封闭的盒子，又过于严格。`ls` 要读写，shell 要 `fork` 或 `exit`，应用必须能向内核请求服务。所以我们需要的不是把所有交互都禁止，而是允许**在受控位置交出控制权**。

<section class="lecture-slide rag-ppt" id="s2239" aria-labelledby="s2239-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2239-original" title="课堂板书 37:19 · 横线分开权限，箭头提出问题"><img src="assets/screen.local/s081-03-s2239.webp" width="1521" height="796" alt="课堂板书 37:19：新增的红线把 User mode 与 Kernel mode 分开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2239" title="从 37:19 打开原片（新标签页，原站可能有声音）" aria-label="从 37:19 打开原片（新标签页，原站可能有声音）"><time>37:19</time></a></div></header>
<div>
<h4 id="s2239-title">横线分开权限，箭头提出问题</h4>
<p>新增的红线把 User mode 与 Kernel mode 分开。左上框向下伸出的箭头却要穿过它：如果 <code>ls</code> 需要读写，怎样在不开放整个内核的前提下放行这次请求？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开标全 read、write 的存档页</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 盒子和跨界箭头各表示什么"><img src="assets/slides.local/s081-03-p07.webp" width="1800" height="1013" alt="课表板书 p.7：框表示各自的地址空间，红线标示执行权限的边界。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">盒子和跨界箭头各表示什么</h4>
<p>框表示各自的地址空间，红线标示执行权限的边界。<code>read</code>、<code>write</code> 一类请求可以穿过红线，但上面的程序不能借此随意读写下面的 OS。</p>
</div>
</div>
</div>
</section>

RISC-V 为此提供 `ecall`。应用准备好它想调用的服务编号，执行 `ecall`，控制就转到内核预先指定的入口，而不是由应用任意选择内核中的某条指令。xv6 的不同系统调用会经过共同的入口机制，再根据调用号分派。

<section class="lecture-slide rag-ppt" id="s2327" aria-labelledby="s2327-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2327-original" title="课堂板书 38:47 · 尖括号里写的是服务编号"><img src="assets/screen.local/s081-03-s2327.webp" width="1498" height="433" alt="课堂板书 38:47：弧线把 n 连到 system call number。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2327" title="从 38:47 打开原片（新标签页，原站可能有声音）" aria-label="从 38:47 打开原片（新标签页，原站可能有声音）"><time>38:47</time></a></div></header>
<div>
<h4 id="s2327-title">尖括号里写的是服务编号</h4>
<p>弧线把 <code>n</code> 连到 <code>system call number</code>。这行是调用约定的简写：用户指定想办的事，不能把想跳去的内核地址放在这里。</p>
</div>
</div>
</div>
</section>

> 编者校正：课堂口述及板书写成 `ecall <n>`，是把“准备调用号并发出请求”合并表示。实际 RISC-V 汇编的 `ecall` **没有这个立即数操作数**；xv6 把调用号放在 `a7` 中，随后单独执行 `ecall`。后面的 `initcode.S` 演示会直接看到这一点。

接下来，Frans 用 `fork` 说明用户侧函数与真正内核实现之间的关系：应用调用的那个名字，不等于直接跳到了内核的任意 C 函数中。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　系统调用桩、分派函数与检查位置

用户程序中的 `fork()` 先进入用户侧的一小段封装。这段代码准备调用号，执行 `ecall`，经受控入口把执行权交给内核。内核中的 `syscall()` 查看调用号，再转到对应处理函数。

<section class="lecture-slide rag-ppt" id="s2415" aria-labelledby="s2415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2415-original" title="课堂板书 40:15 · 先只追踪 fork 这一支"><img src="assets/screen.local/s081-03-s2415.webp" width="1613" height="869" alt="课堂板书 40:15：红线左边是用户侧封装，右边先到 syscall，再由它选出 fork。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2415" title="从 40:15 打开原片（新标签页，原站可能有声音）" aria-label="从 40:15 打开原片（新标签页，原站可能有声音）"><time>40:15</time></a></div></header>
<div>
<h4 id="s2415-title">先只追踪 fork 这一支</h4>
<p>红线左边是用户侧封装，右边先到 <code>syscall</code>，再由它选出 <code>fork</code>。左下写的 <code>a0</code> 是课堂笔误；等会儿在 <code>initcode.S</code> 和 GDB 里可以从两端核对调用号。</p>
</div>
</div>
</div>
</section>

`write()` 也是同样的路径：它并不直接调用内核的写文件函数，而是通过一个很小的**系统调用桩（system call stub）** 进入内核；内核分派器再选择写操作。不同调用可以共用入口，只用调用号区分服务。

<section class="lecture-slide rag-ppt" id="s2477" aria-labelledby="s2477-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2477-original" title="课堂板书 41:17 · 再把 write 接到同一个入口"><img src="assets/screen.local/s081-03-s2477.webp" width="1612" height="905" alt="课堂板书 41:17：沿下方斜线读：用户侧 write 和 fork 交给同一个内核分派器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2477" title="从 41:17 打开原片（新标签页，原站可能有声音）" aria-label="从 41:17 打开原片（新标签页，原站可能有声音）"><time>41:17</time></a></div></header>
<div>
<h4 id="s2477-title">再把 write 接到同一个入口</h4>
<p>沿下方斜线读：用户侧 <code>write</code> 和 <code>fork</code> 交给同一个内核分派器。右下角的写操作要检查自己的参数；入口相同不等于参数检查也都一样。</p>
</div>
</div>
</div>
</section>

> 编者校正：本段讲者不确定地把保存调用号的寄存器说成了 `a0`，板书也写了 `a0`。2020 xv6 的实际实现是 `num = p->trapframe->a7`；`a0` 用于第一个参数以及返回值。76:00 的真实调试画面与后面的启动演示都能核实这一点。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开整张系统调用路径，与后面的寄存器实测对读</summary><figure class="diagram" id="p08-original" title="课表板书 p.8 · 从右向左检查图中的两处简写"><img src="assets/slides.local/s081-03-p08.webp" width="1800" height="1013" alt="课表板书 p.8：右边先有分派，才有分支；回到左边，ecall 本身不携带图中的编号。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">从右向左检查图中的两处简写</h4>
<p>右边先有分派，才有分支；回到左边，<code>ecall</code> 本身不携带图中的编号。按本课 xv6 的实际约定，编号来自 <code>a7</code>，<code>a0</code> 不是编号寄存器。</p>
</div>
</div>
</div>
</section>

**问：** 只看到用户传了编号、执行 `ecall`，内核在哪里决定这个进程有没有权调用 fork 或 write？

**答：** 检查在内核侧进行。进入内核并不意味着请求自动获准，处理函数可以检查参数以及它需要实施的条件。通常 Unix 进程都可以请求 fork，但像 write 这样的调用，必须核实用户提供的缓冲区地址，避免内核被诱骗去读取或输出不属于调用者的数据。

因此，“允许进入统一入口”和“允许执行指定操作”是两个不同问题：前者由硬件与入口机制保证控制转移安全，后者由内核代码结合参数和资源状态决定。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　无限循环怎样被抢占？为什么常用 C 写内核？

Frans 完成对 write 检查的解释：用户传入的地址不能被内核不加区分地当作任意可读地址使用，否则应用可能借内核的权限得到不属于自己的数据。

**问：** 如果应用恶意运行或陷入无限循环，内核怎样重新取得控制权？

**答：** 内核提前设置硬件定时器。定时器到期产生中断，执行就从用户程序转回内核；这时内核可以重新调度，让 CPU 运行另一个进程。这个过程不依赖用户程序主动发起系统调用，具体实现将在中断与调度章节展开。

**问：** 为什么操作系统实现往往选择 C？

**答：** C 让程序很直接地控制底层资源。比如给定时器硬件编程，需要精确操作某些地址或状态，C 的指针和类型转换使这种工作较容易表达。它很适合贴近硬件的程序，这也是历史上成功的重要原因，但并不是说其他语言做不到。

**追问：** 那为什么 C 比 C++ 更常见？只是历史原因吗？

**答：** 确实可以用 C++ 写操作系统，也有这样的系统。常见内核选择什么语言，还包含历史、维护者偏好与项目习惯等因素；Frans 以 Linux 和 Linus 对 C++ 的态度举例，并没有提出“C++ 在技术上不能写内核”的结论。

## 可信计算基与两种内核组织

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　可信计算基与“哪些代码必须在内核里”

系统调用跨过边界后，内核承担真正执行服务、核实参数、避免被应用诱导的责任。安全领域把这种必须依赖其正确性的部分称为 **Trusted Computing Base，可信计算基（TCB）**。本讲用内核来说明这个概念。

把内核列入 TCB，不是宣称它天然没有错误，恰恰是说：隔离保证以它足够正确为前提。内核中一个看似很小的错误，可能被攻击者精心触发，演变成突破隔离或获得额外控制权的漏洞。

因此，内核不能按照“调用者总是正常程序”的假设编写。检查时要允许输入方有意选择最麻烦的参数、时机和组合。应用只是错误也好，确实恶意也好，操作系统都应该尽量把影响限制在该应用的权限范围内。

<section class="lecture-slide rag-ppt" id="s2836" aria-labelledby="s2836-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2836-original" title="课堂板书 47:16 · 内核必须正确，但不能假定调用者正确"><img src="assets/screen.local/s081-03-s2836.webp" width="1461" height="463" alt="课堂板书 47:16：第一条对内核提出要求，第二条把进程看成可能恶意的一方。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2836" title="从 47:16 打开原片（新标签页，原站可能有声音）" aria-label="从 47:16 打开原片（新标签页，原站可能有声音）"><time>47:16</time></a></div></header>
<div>
<h4 id="s2836-title">内核必须正确，但不能假定调用者正确</h4>
<p>第一条对内核提出要求，第二条把进程看成可能恶意的一方。若系统把关键检查只写进用户库，进程完全可以绕开那段库代码。</p>
</div>
</div>
</div>
</section>

困难在于内核常常很庞大，而且要做很多细致的工作：操作硬件、维护状态、处理边界情况。广泛使用的操作系统也不断发现并修复安全漏洞，说明“实现完全正确”并不是一句话就能达到的目标。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 TCB 的完整板书</summary><figure class="diagram" id="p09-original" title="课表板书 p.9 · 可信计算基里的“可信”是前提"><img src="assets/slides.local/s081-03-p09.webp" width="1800" height="1013" alt="课表板书 p.9：把上方的 TCB 与下方的 security 连起来：即使硬件严格执行权限检查，内核若错误地代应用访问资源，隔离承诺仍会落空。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">可信计算基里的“可信”是前提</h4>
<p>把上方的 <code>TCB</code> 与下方的 <code>security</code> 连起来：即使硬件严格执行权限检查，内核若错误地代应用访问资源，隔离承诺仍会落空。</p>
</div>
</div>
</div>
</section>

这就引出组织结构的问题：既然运行在内核模式的代码尤其敏感，**哪些代码真的需要留在内核模式？** 接下来比较的宏内核和微内核，就是对这件事的两种回答。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　宏内核：共享一个内部世界的收益与代价

第一种回答是，把操作系统的主要实现都放进内核模式。在 xv6 中，文件系统、虚拟内存、进程管理等服务都属于同一个内核程序，许多传统 Unix 系统也是如此。这叫宏内核设计。

从错误影响的角度看，内核中的代码越多，需要信任和维护的部分就越大。一个子模块的 bug 不会天然被用户／内核边界挡住，因为它自己就在边界内。Frans 用代码规模与出错机会的经验性关系说明这个风险；它不是对某个系统作精确漏洞数量预测。

<section class="lecture-slide rag-ppt" id="s2955" aria-labelledby="s2955-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2955-original" title="课堂板书 49:15 · 一条红线下面只有一个大框"><img src="assets/screen.local/s081-03-s2955.webp" width="1574" height="880" alt="课堂板书 49:15：U 一侧有两个应用，K 一侧只画了一个 OS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=2955" title="从 49:15 打开原片（新标签页，原站可能有声音）" aria-label="从 49:15 打开原片（新标签页，原站可能有声音）"><time>49:15</time></a></div></header>
<div>
<h4 id="s2955-title">一条红线下面只有一个大框</h4>
<p><code>U</code> 一侧有两个应用，<code>K</code> 一侧只画了一个 OS。下面的减号指向内核错误的影响：内核内部并没有另一条这样的红线替各个模块隔离故障。</p>
</div>
</div>
</div>
</section>

但把这些组件放在同一个程序中，也让它们很容易紧密合作。文件系统、虚拟内存、进程管理能直接调用彼此的函数，共用数据结构。设计得好时，这种整合可以带来很好的性能，Linux 是课堂举的例子。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="课表板书 p.10 · 把文件系统和虚拟内存放进同一个程序"><img src="assets/slides.local/s081-03-p10.webp" width="1800" height="1013" alt="课表板书 p.10：FS、VM 和进程管理都在下方的大框内。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">把文件系统和虚拟内存放进同一个程序</h4>
<p><code>FS</code>、<code>VM</code> 和进程管理都在下方的大框内。右下角把紧密协作与性能联系起来；对照左下角的风险，同一组共享数据既方便协作，也扩大了错误可能波及的范围。</p>
</div>
</div>
</div>
</section>

第二种回答是尽量减少内核模式下的代码。微内核只保留支撑其他部分运行的基本机制，例如进程间通信、少量虚拟内存支持，以及 CPU 复用。这里的虚拟内存支持可以很底层，只包含安排页表等必须受保护的操作。

两种设计的区别不在于某个文件有多少行，而在于：服务之间的边界在哪里，哪些部分共享内核权限，哪些部分必须像用户程序那样通过受控机制合作。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　微内核：把文件系统放到独立服务器

<section class="lecture-slide rag-ppt" id="s3077" aria-labelledby="s3077-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3077-original" title="课堂板书 51:17 · 先画微内核里留下的机制"><img src="assets/screen.local/s081-03-s3077.webp" width="914" height="341" alt="课堂板书 51:17：底部并列 IPC、vm 和 multiplex。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3077" title="从 51:17 打开原片（新标签页，原站可能有声音）" aria-label="从 51:17 打开原片（新标签页，原站可能有声音）"><time>51:17</time></a></div></header>
<div>
<h4 id="s3077-title">先画微内核里留下的机制</h4>
<p>底部并列 <code>IPC</code>、<code>vm</code> 和 <code>multiplex</code>。先把传消息、操作页表、分配 CPU 时间这些基本机制留在特权侧，再问文件服务该放到哪里。</p>
</div>
</div>
</div>
</section>

Frans 在用户／内核分界线上方画出文件服务器。它像 echo 和 shell 一样，是用户空间中的进程。绘图时误用了红色，他特意澄清：颜色不表示这个服务器在内核里，位置与运行模式才是关键。某些虚拟内存服务也可以放在这样的用户级组件中。

<section class="lecture-slide rag-ppt" id="s3137" aria-labelledby="s3137-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3137-original" title="课堂板书 52:17 · 文件服务器搬到用户一侧"><img src="assets/screen.local/s081-03-s3137.webp" width="1617" height="756" alt="课堂板书 52:17：看位置，不看笔色：红色的 FS 外面又套了黑圈，它在分界线上方，与 echo、sh 并列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3137" title="从 52:17 打开原片（新标签页，原站可能有声音）" aria-label="从 52:17 打开原片（新标签页，原站可能有声音）"><time>52:17</time></a></div></header>
<div>
<h4 id="s3137-title">文件服务器搬到用户一侧</h4>
<p>看位置，不看笔色：红色的 <code>FS</code> 外面又套了黑圈，它在分界线上方，与 <code>echo</code>、<code>sh</code> 并列。上方还有 VM 服务，下面的 <code>vm</code> 则只保留必要的底层机制。</p>
</div>
</div>
</div>
</section>

好处是内核本身变小，希望由此减少会直接危及内核的错误。但 shell 想请求文件服务时，已经不能像宏内核内部那样直接调用一个共享地址空间中的函数。

典型过程是：shell 把请求交给内核的 IPC 机制，内核把消息送给文件服务器；服务器完成工作后，再经内核把结果送回 shell。为了突出代价，Frans 对比边界穿越：客户端进入内核、再到服务器；回复时服务器进入内核、再回客户端。这个简单模型里，比宏内核一次进入、一次返回的路径多了一组往返。

<section class="lecture-slide rag-ppt" id="s3180" aria-labelledby="s3180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3180-original" title="课堂板书 53:00 · 顺着消息往返数四次穿线"><img src="assets/screen.local/s081-03-s3180.webp" width="1618" height="913" alt="课堂板书 53:00：从 sh 到下面的 IPC，再向上到 FS；回复从 FS 下来，经 IPC 回到 sh。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）" aria-label="从 53:00 打开原片（新标签页，原站可能有声音）"><time>53:00</time></a></div></header>
<div>
<h4 id="s3180-title">顺着消息往返数四次穿线</h4>
<p>从 <code>sh</code> 到下面的 IPC，再向上到 FS；回复从 FS 下来，经 IPC 回到 <code>sh</code>。这幅图画的是一次请求和一次回复，不是 shell 发出了两次文件请求。</p>
</div>
</div>
</div>
</section>

性能挑战有两方面：一是这些跨用户／内核边界的传递本身有开销；二是服务彼此独立后，原来简单的共享和紧密整合变得更难安排。例如文件系统与虚拟内存共用页缓存，在一个程序内部比较直接，拆成多个保护域后就需要明确的协作方案。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带优缺点批注的完整微内核图</summary><figure class="diagram" id="p11-original" title="课表板书 p.11 · 微内核省下什么，又多做什么"><img src="assets/slides.local/s081-03-p11.webp" width="1800" height="1013" alt="课表板书 p.11：下方的加号指较小的内核，右侧减号指性能挑战。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">微内核省下什么，又多做什么</h4>
<p>下方的加号指较小的内核，右侧减号指性能挑战。把服务移出内核后，原本一次函数调用能做完的协作，可能需要传消息、切换执行环境。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　现实选择与 xv6 的目录结构

宏内核与微内核并不存在一个适合所有场景的简单胜负结论。许多桌面系统沿用宏内核，有历史原因；数据中心中操作系统负载重的应用也经常使用 Linux，因为它能提供很好的性能。嵌入式环境则有不少微内核实例，课堂提到 Minix、seL4 一类设计。

如果从零开始写操作系统，可以认真考虑微内核；但把已经很成熟的宏内核整体重写成另一种组织方式，工作量非常大。维护者还会权衡这些投入，与新增功能、改善现有实现相比是否值得。课程后面会专门回到微内核的研究，而 xv6 先沿用传统 Unix 的宏内核结构。

随后切换到源码窗口。xv6 代码可以先从三个部分认识：

<section class="lecture-slide rag-ppt" id="s3390" aria-labelledby="s3390-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3390-original" title="终端演示 56:30 · 源码、目标文件和内核程序在同一份清单里"><img src="assets/screen.local/s081-03-s3390.webp" width="902" height="606" alt="终端演示 56:30：从 ls kernel 找到 proc.c 和 proc.o，再看第二列的 kernel、kernel.asm 与 kernel.ld。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3390" title="从 56:30 打开原片（新标签页，原站可能有声音）" aria-label="从 56:30 打开原片（新标签页，原站可能有声音）"><time>56:30</time></a></div></header>
<div>
<h4 id="s3390-title">源码、目标文件和内核程序在同一份清单里</h4>
<p>从 <code>ls kernel</code> 找到 <code>proc.c</code> 和 <code>proc.o</code>，再看第二列的 <code>kernel</code>、<code>kernel.asm</code> 与 <code>kernel.ld</code>。目录里的文件并不是各跑一个进程：其中有输入、有中间结果，也有最终程序。</p>
</div>
</div>
</div>
</section>

- `kernel/` 中是内核代码，各源文件最终链接成一个内核可执行文件，在内核模式下运行。
- `user/` 中是用户程序，其运行模式与权限和内核不同。
- `mkfs/` 中的工具负责制作文件系统镜像，让模拟出来的磁盘有可用的初始内容。

<section class="lecture-slide rag-ppt" id="s3415" aria-labelledby="s3415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3415-original" title="终端演示 56:55 · 三处目录对应三种执行环境"><img src="assets/screen.local/s081-03-s3415.webp" width="902" height="603" alt="终端演示 56:55：上面还能看到 _sh、_init 等用户程序和 initcode.S。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3415" title="从 56:55 打开原片（新标签页，原站可能有声音）" aria-label="从 56:55 打开原片（新标签页，原站可能有声音）"><time>56:55</time></a></div></header>
<div>
<h4 id="s3415-title">三处目录对应三种执行环境</h4>
<p>上面还能看到 <code>_sh</code>、<code>_init</code> 等用户程序和 <code>initcode.S</code>。下面回到顶层，<code>kernel</code>、<code>user</code>、<code>mkfs</code> 与 <code>fs.img</code> 并列；最后的 <code>ls mkfs</code> 又把制盘工具和它的源文件列出来。</p>
</div>
</div>
</div>
</section>

> 编者校正：课堂把 mkfs 的产物口头称为“空文件系统”。准确地说，它先建立文件系统结构，并把构建所选的初始文件装入镜像；不能因此推断启动镜像里没有 init、sh 等程序。

这些目录不只是文件分类，也反映了代码将在什么环境中运行。接下来先看内核如何从 C 文件变成处理器能执行的机器指令。

## 从 C 文件到一台模拟的 RISC-V 机器

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　编译、汇编、链接与 kernel.asm

以 `proc.c` 为例，C 编译器把它翻译成 RISC-V 汇编，汇编器再产生目标文件 `proc.o`。`pipe.c` 等其他源文件经历相同过程。链接器把所有目标文件组合起来，得到最终的 `kernel/kernel`。

<section class="lecture-slide rag-ppt" id="s3497" aria-labelledby="s3497-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3497-original" title="课堂板书 58:17 · 先让两个 C 文件各走自己的编译路径"><img src="assets/screen.local/s081-03-s3497.webp" width="1290" height="720" alt="课堂板书 58:17：上面一行已经走到 proc.o，下面一行在处理 pipe.c。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3497" title="从 58:17 打开原片（新标签页，原站可能有声音）" aria-label="从 58:17 打开原片（新标签页，原站可能有声音）"><time>58:17</time></a></div></header>
<div>
<h4 id="s3497-title">先让两个 C 文件各走自己的编译路径</h4>
<p>上面一行已经走到 <code>proc.o</code>，下面一行在处理 <code>pipe.c</code>。此处的 <code>.s</code> 是编译器产生的汇编表示，不能把它和链接后供人查看的 <code>.asm</code> 混成一个文件。</p>
</div>
</div>
</div>
</section>

课堂画出 `.c → .s → .o → 链接` 的流水线，是为了把几个工具的责任分开：编译器处理 C 语义，汇编器把汇编表示编码成机器指令，链接器安排各文件组成一个完整程序。Makefile 自动组织这些步骤，平时输入一条构建命令容易忽略中间过程。

构建还会生成 `kernel/kernel.asm`，其中保存整个内核的反汇编。这在调试内核时非常有用：知道出错时的程序计数器，就能查看那个地址的指令，并把机器级状态对应回实现。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="课表板书 p.12 · 两条流水线在 ld 处合并"><img src="assets/slides.local/s081-03-p12.webp" width="1800" height="1013" alt="课表板书 p.12：沿右侧斜箭头看，链接器接收多个目标文件，输出内核。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">两条流水线在 ld 处合并</h4>
<p>沿右侧斜箭头看，链接器接收多个目标文件，输出内核。下方另写的 <code>kernel.asm</code> 是核对地址和机器码用的反汇编清单，不是要传给 QEMU 的内核映像。</p>
</div>
</div>
</div>
</section>

Frans 打开反汇编，指出内核开头位于 `0x80000000` 附近，右边是 `auipc` 等汇编指令，旁边还有十六进制数。

**问同学：** 汇编指令左边那些十六进制数字是什么？

**学生答：** 是右侧汇编指令的编码。

Frans 确认：助记符是给人看的表示，处理器真正读取的是同一条指令的二进制编码。反汇编把地址、编码和文字表示放在一起，所以既能看源程序，也能在 GDB 中核对实际执行的字节。

<section class="lecture-slide rag-ppt" id="s3573" aria-labelledby="s3573-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3573-original" title="内核反汇编 59:33 · 一行里有地址、指令编码和助记符"><img src="assets/screen.local/s081-03-s3573.webp" width="960" height="302" alt="内核反汇编 59:33：在 _entry 下面横着读第一行：80000000 是地址，0000a117 是编码，右边是 auipc sp,0xa。" /></figure>
<div><span>内核反汇编</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3573" title="从 59:33 打开原片（新标签页，原站可能有声音）" aria-label="从 59:33 打开原片（新标签页，原站可能有声音）"><time>59:33</time></a></div></header>
<div>
<h4 id="s3573-title">一行里有地址、指令编码和助记符</h4>
<p>在 <code>_entry</code> 下面横着读第一行：<code>80000000</code> 是地址，<code>0000a117</code> 是编码，右边是 <code>auipc sp,0xa</code>。下面的 <code>6505</code> 明显更短，等会儿还能在调试器里看到不同长度的指令。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　QEMU 启动参数对应一台怎样的计算机

先不使用 GDB，直接启动 xv6。构建完成后，Makefile 调用 QEMU，并通过 `-kernel` 指定要加载的内核文件。QEMU 是一个模拟 RISC-V 计算机的软件，加载布局与内核的链接安排需要一致；本例内核从 `0x80000000` 开始。

启动命令还指定内存容量、CPU 核数、磁盘设备以及文件系统镜像 `fs.img`。这些参数共同定义了 xv6 所看到的机器，而不是只让一个 C 程序在宿主系统里普通地调用 `main`。

<section class="lecture-slide rag-ppt" id="s3657" aria-labelledby="s3657-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3657-original" title="终端演示 60:57 · 先看不带调试器的一轮启动"><img src="assets/screen.local/s081-03-s3657.webp" width="960" height="309" alt="终端演示 60:57：make qemu 展开为 -machine virt、-kernel kernel/kernel、-m 128M、-smp 3 和 file=fs.img。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3657" title="从 60:57 打开原片（新标签页，原站可能有声音）" aria-label="从 60:57 打开原片（新标签页，原站可能有声音）"><time>60:57</time></a></div></header>
<div>
<h4 id="s3657-title">先看不带调试器的一轮启动</h4>
<p><code>make qemu</code> 展开为 <code>-machine virt</code>、<code>-kernel kernel/kernel</code>、<code>-m 128M</code>、<code>-smp 3</code> 和 <code>file=fs.img</code>。下方出现 hart 1、hart 2，再到 <code>init: starting sh</code> 与 <code>$</code>。这一轮是三颗虚拟核。</p>
</div>
</div>
</div>
</section>

为了建立正确的直觉，Frans 展示了一块 RISC-V 开发板的照片。他办公室里有这样的硬件，适当适配后可以运行 xv6。板上有处理器、内存及各种外设接口，也有开关。使用 QEMU 时，应该想象 xv6 正在管理一台这样的计算机，只是硬件行为现在由软件提供。

<section class="lecture-slide rag-ppt" id="s3735" aria-labelledby="s3735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3735-original" title="开发板批注 62:15 · 从红色开关认出整机"><img src="assets/screen.local/s081-03-s3735.webp" width="755" height="790" alt="开发板批注 62:15：左边圈住了电源开关，沿板面向右能找到中央芯片与连接器。" /></figure>
<div><span>开发板批注</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3735" title="从 62:15 打开原片（新标签页，原站可能有声音）" aria-label="从 62:15 打开原片（新标签页，原站可能有声音）"><time>62:15</time></a></div></header>
<div>
<h4 id="s3735-title">从红色开关认出整机</h4>
<p>左边圈住了电源开关，沿板面向右能找到中央芯片与连接器。把这张图和上一条命令对起来：系统启动要有一整套硬件环境，不只是一个能执行加法的内核入口。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开开发板正反面原图</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 正反两面是同一块开发板"><img src="assets/slides.local/s081-03-p13.webp" width="1800" height="1013" alt="课表板书 p.13：左图是元件面，右图可对照背面走线。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">正反两面是同一块开发板</h4>
<p>左图是元件面，右图可对照背面走线。这里展示的是 SiFive HiFive Unleashed；它帮助辨认处理器和外围器件，不是本次 QEMU 机器的逐件清单。</p>
</div>
</div>
</div>
</section>

继续查看处理器框图，可以看到多颗核、二级缓存、连接 DRAM 的接口，以及与外界通信的组件。板上的以太网接口等，也是在后续设备相关实验中要面对的对象。

<section class="lecture-slide rag-ppt" id="s3776" aria-labelledby="s3776-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3776-original" title="硬件框图 62:56 · 从处理器核往下找到内存控制器"><img src="assets/screen.local/s081-03-s3776.webp" width="733" height="598" alt="硬件框图 62:56：框图左半边从 U54 核、缓存和互连通向 DDR 控制器，右半边另列设备接口。" /></figure>
<div><span>硬件框图</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3776" title="从 62:56 打开原片（新标签页，原站可能有声音）" aria-label="从 62:56 打开原片（新标签页，原站可能有声音）"><time>62:56</time></a></div></header>
<div>
<h4 id="s3776-title">从处理器核往下找到内存控制器</h4>
<p>框图左半边从 U54 核、缓存和互连通向 DDR 控制器，右半边另列设备接口。顺着这两条方向找，能把处理器执行计算与访问外设区分开来。</p>
</div>
</div>
</div>
</section>

> 编者说明：官方板书展示 SiFive HiFive Unleashed 及 FU540-C000 框图。课堂以它建立硬件概念，不意味着 QEMU `virt` 与这块板的所有设备、地址和启动方式逐项相同。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　“模拟处理器”意味着维护什么状态

处理器框图中的 UART 可以连接控制台输入输出，时钟等组件则会产生内核需要处理的事件。后续讲中，大家会修改与这些部件交互的代码。Frans 提到实物还放在办公室，自己从三月以来没有回去，因此只能用图片展示。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="课表板书 p.14 · 右列的 UART 和时钟也属于内核的工作范围"><img src="assets/slides.local/s081-03-p14.webp" width="792" height="627" alt="课表板书 p.14：左边圈出 U54 核、二级缓存和 DDR 控制器；右边圈出串口和时钟相关模块。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">课表板书 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">右列的 UART 和时钟也属于内核的工作范围</h4>
<p>左边圈出 U54 核、二级缓存和 DDR 控制器；右边圈出串口和时钟相关模块。终端上出现一行字符，需要处理器以外的设备配合。页内的 10 是 SiFive 手册页码。</p>
</div>
</div>
</div>
</section>

他进一步解释“模拟”的含义。可以先把 QEMU 理解成这样的循环：读取下一条 RISC-V 指令，观察编码中的操作码，判断是加法、减法或其他操作，然后用软件实现这条指令的效果，再继续取下一条。

<section class="lecture-slide rag-ppt" id="s3947" aria-labelledby="s3947-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3947-original" title="课堂板书 65:47 · 用一个循环解释模拟器要做的事"><img src="assets/screen.local/s081-03-s3947.webp" width="1515" height="908" alt="课堂板书 65:47：从上到下是读指令、译码、执行。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3947" title="从 65:47 打开原片（新标签页，原站可能有声音）" aria-label="从 65:47 打开原片（新标签页，原站可能有声音）"><time>65:47</time></a></div></header>
<div>
<h4 id="s3947-title">用一个循环解释模拟器要做的事</h4>
<p>从上到下是读指令、译码、执行。<code>add</code> 与 <code>sub</code> 是译码后的不同选择；选中哪一个决定了这一步怎样更新被模拟机器的状态。</p>
</div>
</div>
</div>
</section>

要做到这一点，仅有一个循环不够，还要维护被模拟机器的状态。例如每个寄存器都要有对应的保存位置；模拟一条把常数放到寄存器里的指令，就要更新那份寄存器状态。模拟算术指令，则要取出输入值，计算结果，再写回目标寄存器。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="课表板书 p.15 · 模拟一颗核还得保存寄存器状态"><img src="assets/slides.local/s081-03-p15.webp" width="1800" height="1013" alt="课表板书 p.15：右上的分格表示寄存器，左边循环每走一步都要用到此前留下的值。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">课表板书 · 第 15 页</a></div></header>
<div>
<h4 id="p15-title">模拟一颗核还得保存寄存器状态</h4>
<p>右上的分格表示寄存器，左边循环每走一步都要用到此前留下的值。格中的 7 和下面的加法是示意，不能照抄成机器状态：RISC-V 的 <code>x0</code> 恒读为零，写入不会改变它。</p>
</div>
</div>
</div>
</section>

同样，QEMU 不能只实现用户程序常用的普通指令，还要实现特权指令的语义。否则 xv6 无法建立页表、处理模式变化或控制机器。它给内核提供的应该是一台行为足够完整的 RISC-V 计算机。

> 编者校正：这是一种帮助理解指令语义的解释器模型，不是对 QEMU 实际执行引擎的逐行描述。板书中的算术例子也只是示意。不要把本段字幕中的“四字节或八字节”当作固定指令长度：后面 GDB 演示明确区分了 4 字节指令与 2 字节压缩指令。

## 在 GDB 里从入口走到内核 main

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　模拟器的并行性与 GDB 连接

**问：** QEMU 会不会也做硬件里的那些技巧，比如让指令重叠执行？

**答：** 本讲希望大家先把它看作一个 C 程序；它运行在真实宿主 CPU 上，宿主 CPU 自己可能使用流水线等技术。不要把理解被模拟的指令行为，与复刻真实处理器内部所有微架构细节混为一谈。

**问：** 模拟四颗核时，它内部是真的有多个线程吗？还是只有一颗核在做事？

**答：** 课程所用的 QEMU 可以在内部使用多个线程模拟多颗核，所以不同虚拟核之间确实可能并行运行。后面的实验会看到这种并行带来的影响。

随后进入调试演示。QEMU 内置 GDB 服务端，可以先停下来等待调试器连接。Frans 启动支持 RISC-V 的 GDB；不同机器上的命令名可能是专用的 RISC-V GDB，也可能是支持多个体系结构的版本，关键是能理解目标指令集。

<section class="lecture-slide rag-ppt" id="s4105" aria-labelledby="s4105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4105-original" title="终端演示 68:25 · 重启时改成一颗核，并让机器停下来等 GDB"><img src="assets/screen.local/s081-03-s4105.webp" width="960" height="202" alt="终端演示 68:25：先看 make CPUS=1 qemu-gdb，再在展开的命令里找 -smp 1 和 -S。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4105" title="从 68:25 打开原片（新标签页，原站可能有声音）" aria-label="从 68:25 打开原片（新标签页，原站可能有声音）"><time>68:25</time></a></div></header>
<div>
<h4 id="s4105-title">重启时改成一颗核，并让机器停下来等 GDB</h4>
<p>先看 <code>make CPUS=1 qemu-gdb</code>，再在展开的命令里找 <code>-smp 1</code> 和 <code>-S</code>。前者减少并行干扰，后者让虚拟 CPU 先不运行；最后的 <code>-gdb</code> 指定调试连接。</p>
</div>
</div>
</div>
</section>

他在内核入口 `_entry` 设置断点并继续执行。GDB 停下的位置不是显示中的最开头地址，而是在 `0x8000000a` 附近，对应读取 `mhartid` 的指令。这里先观察源代码、指令地址以及处理器将要执行什么，接下来再解释启动地址的来历。

<section class="lecture-slide rag-ppt" id="s4137" aria-labelledby="s4137-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4137-original" title="GDB 单步 68:57 · 断在入口符号内部，不在第一字节"><img src="assets/screen.local/s081-03-s4137.webp" width="960" height="281" alt="GDB 单步 68:57：b _entry 得到断点地址 0x8000000a。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4137" title="从 68:57 打开原片（新标签页，原站可能有声音）" aria-label="从 68:57 打开原片（新标签页，原站可能有声音）"><time>68:57</time></a></div></header>
<div>
<h4 id="s4137-title">断在入口符号内部，不在第一字节</h4>
<p><code>b _entry</code> 得到断点地址 <code>0x8000000a</code>。继续后看箭头旁的 <code>_entry+10</code>，它表示离符号起点十个字节，而不是第十条指令。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　从 _entry 到 main：先启动，再建立隔离

演示中读取 `mhartid` 的指令把 hart 标识写入寄存器 `a1`。QEMU 模拟这条指令后，单步调试就会推进到下一条指令。Frans 强调，`0x80000000` 是加载环境与内核布局配合的结果；打开 `kernel/kernel.ld`，能看到链接器把内核起始位置安排到相应地址。

<section class="lecture-slide rag-ppt" id="s4183" aria-labelledby="s4183-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4183-original" title="链接脚本 69:43 · 链接脚本给出 0x80000000 的来历"><img src="assets/screen.local/s081-03-s4183.webp" width="747" height="252" alt="链接脚本 69:43：注释把 entry.S、_entry 和 QEMU 的 -kernel 联系起来。" /></figure>
<div><span>链接脚本</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4183" title="从 69:43 打开原片（新标签页，原站可能有声音）" aria-label="从 69:43 打开原片（新标签页，原站可能有声音）"><time>69:43</time></a></div></header>
<div>
<h4 id="s4183-title">链接脚本给出 0x80000000 的来历</h4>
<p>注释把 <code>entry.S</code>、<code>_entry</code> 和 QEMU 的 <code>-kernel</code> 联系起来。下一行 <code>. = 0x80000000;</code> 把位置计数器设到装载位置，随后才开始排布 <code>.text</code>。</p>
</div>
</div>
</div>
</section>

GDB 同时显示了机器码。课堂据此比较指令长度：`csrr` 的编码占 4 字节，而旁边使用压缩形式的 `addi` 占 2 字节。反汇编中的地址增量，正好帮助理解为什么不能把每条指令都简单当成固定相同长度。

<section class="lecture-slide rag-ppt" id="s4217" aria-labelledby="s4217-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4217-original" title="GDB 单步 70:17 · 用两种长度的字节串检查单步结果"><img src="assets/screen.local/s081-03-s4217.webp" width="960" height="212" alt="GDB 单步 70:17：选中的 f3 25 40 f1 对应 csrr a1,mhartid。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4217" title="从 70:17 打开原片（新标签页，原站可能有声音）" aria-label="从 70:17 打开原片（新标签页，原站可能有声音）"><time>70:17</time></a></div></header>
<div>
<h4 id="s4217-title">用两种长度的字节串检查单步结果</h4>
<p>选中的 <code>f3 25 40 f1</code> 对应 <code>csrr a1,mhartid</code>。<code>si</code> 之后地址尾数由 <code>0a</code> 变成 <code>0e</code>；下一条 <code>addi</code> 旁只有 <code>85 05</code> 两个字节。</p>
</div>
</div>
</div>
</section>

刚进 `_entry` 时，系统还没有完成页表与隔离配置，而且处于 machine mode。xv6 很快完成早期配置，再转到 supervisor mode。Frans 在 `main` 设置断点，继续执行；到达这里时，就已经在通常内核使用的监管者模式下。

<section class="lecture-slide rag-ppt" id="s4253" aria-labelledby="s4253-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4253-original" title="GDB 单步 70:53 · 第二个断点落在 main.c 第 13 行"><img src="assets/screen.local/s081-03-s4253.webp" width="918" height="229" alt="GDB 单步 70:53：输入 b main 再继续，GDB 报出 Breakpoint 2。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4253" title="从 70:53 打开原片（新标签页，原站可能有声音）" aria-label="从 70:53 打开原片（新标签页，原站可能有声音）"><time>70:53</time></a></div></header>
<div>
<h4 id="s4253-title">第二个断点落在 main.c 第 13 行</h4>
<p>输入 <code>b main</code> 再继续，GDB 报出 <code>Breakpoint 2</code>。此时要检查的是 <code>cpuid() == 0</code>，只有满足条件的核才走下面这串全局初始化。</p>
</div>
</div>
</div>
</section>

调试器采用分屏布局，一边看 C 源码，一边看下一条机器指令。为了减少干扰，本次演示只启动一颗核，即 `make CPUS=1 qemu-gdb`。

<section class="lecture-slide rag-ppt" id="s4278" aria-labelledby="s4278-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4278-original" title="GDB 单步 71:18 · 同一个停点，分别看 C 和机器指令"><img src="assets/screen.local/s081-03-s4278.webp" width="960" height="397" alt="GDB 单步 71:18：上框白条位于 if，下面的箭头落在 main+8。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4278" title="从 71:18 打开原片（新标签页，原站可能有声音）" aria-label="从 71:18 打开原片（新标签页，原站可能有声音）"><time>71:18</time></a></div></header>
<div>
<h4 id="s4278-title">同一个停点，分别看 C 和机器指令</h4>
<p>上框白条位于 <code>if</code>，下面的箭头落在 <code>main+8</code>。<code>consoleinit</code>、<code>printfinit</code> 和几条打印还排在后面，能看见源代码不等于它已经产生了输出。</p>
</div>
</div>
</div>
</section>

接着从 `main` 向前单步：先初始化控制台与输出设施，之后才看到换行和 `xv6 kernel is booting`。再往下是物理页分配、内核页表、启用分页等初始化。这说明一个内核不能假定运行环境已经替它准备好，许多普通应用视为理所当然的能力，都要由它自己逐步建立。

<section class="lecture-slide rag-ppt" id="s4305" aria-labelledby="s4305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4305-original" title="GDB 单步 71:45 · 第 17 行的文字已经出现在控制台"><img src="assets/screen.local/s081-03-s4305.webp" width="960" height="282" alt="GDB 单步 71:45：上方真正出现 xv6 kernel is booting，下方白条已经移到第 18 行。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4305" title="从 71:45 打开原片（新标签页，原站可能有声音）" aria-label="从 71:45 打开原片（新标签页，原站可能有声音）"><time>71:45</time></a></div></header>
<div>
<h4 id="s4305-title">第 17 行的文字已经出现在控制台</h4>
<p>上方真正出现 <code>xv6 kernel is booting</code>，下方白条已经移到第 18 行。紧跟着的 <code>kinit</code> 负责准备可用物理页，页表初始化还没有开始。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4316" aria-labelledby="s4316-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4316-original" title="GDB 单步 71:56 · 建立页表和让本核启用页表是两步"><img src="assets/screen.local/s081-03-s4316.webp" width="960" height="165" alt="GDB 单步 71:56：第 20 行 kvminit() 已经走过，当前是第 21 行 kvminithart()。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4316" title="从 71:56 打开原片（新标签页，原站可能有声音）" aria-label="从 71:56 打开原片（新标签页，原站可能有声音）"><time>71:56</time></a></div></header>
<div>
<h4 id="s4316-title">建立页表和让本核启用页表是两步</h4>
<p>第 20 行 <code>kvminit()</code> 已经走过，当前是第 21 行 <code>kvminithart()</code>。右侧注释分别写着创建内核页表和打开分页；下一讲会在同一处停得更久。</p>
</div>
</div>
</div>
</section>

## 追踪第一次系统调用，直到 shell 出现

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　初始化顺序与第一个用户程序

`main` 还要初始化进程表、陷阱处理、中断控制器、缓冲区缓存、inode 缓存、文件表和磁盘驱动等。课堂快速走过这些调用，不在这一讲解释每个子系统的内部实现。基础设施齐备后，关键调用是 `userinit()`，负责让第一个用户进程能够运行。

<section class="lecture-slide rag-ppt" id="s4349" aria-labelledby="s4349-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4349-original" title="GDB 单步 72:29 · 磁盘驱动初始化之后才轮到 userinit"><img src="assets/screen.local/s081-03-s4349.webp" width="960" height="397" alt="GDB 单步 72:29：第 30 行旁的注释指向模拟硬盘，下一行则标着第一个用户进程。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4349" title="从 72:29 打开原片（新标签页，原站可能有声音）" aria-label="从 72:29 打开原片（新标签页，原站可能有声音）"><time>72:29</time></a></div></header>
<div>
<h4 id="s4349-title">磁盘驱动初始化之后才轮到 userinit</h4>
<p>第 30 行旁的注释指向模拟硬盘，下一行则标着第一个用户进程。这里看到的还是内核的 <code>main</code>，没有哪个用户程序已经执行到自己的 <code>main</code>。</p>
</div>
</div>
</div>
</section>

**问：** 这些初始化函数的顺序有要求吗？

**答：** 有些步骤必须放在另一些之后，因为它们存在依赖；有些步骤之间则没有严格先后关系。不能因为它们看起来都是独立的 `init` 调用，就随意交换顺序。

<section class="lecture-slide rag-ppt" id="s4395" aria-labelledby="s4395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4395-original" title="GDB 单步 73:15 · 从 main 步入 proc.c"><img src="assets/screen.local/s081-03-s4395.webp" width="960" height="595" alt="GDB 单步 73:15：底部的 s 让 GDB 进入 userinit()，上方停在第 216 行。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4395" title="从 73:15 打开原片（新标签页，原站可能有声音）" aria-label="从 73:15 打开原片（新标签页，原站可能有声音）"><time>73:15</time></a></div></header>
<div>
<h4 id="s4395-title">从 main 步入 proc.c</h4>
<p>底部的 <code>s</code> 让 GDB 进入 <code>userinit()</code>，上方停在第 216 行。先用 <code>allocproc()</code> 取得进程结构，再把它记在 <code>initproc</code>，这和从磁盘加载 <code>/init</code> 是两件事。</p>
</div>
</div>
</div>
</section>

第一个进程存在一个“先有谁”的问题：一般进程可以借已有设施从文件加载程序，但系统刚起步时，还需要一个最小的用户程序来把这条路径引出来。xv6 把 `initcode` 的机器码字节静态放在内核里，`userinit` 用它建立第一个用户映像。这是利用现成进程机制的少量启动代码。

<section class="lecture-slide rag-ppt" id="s4429" aria-labelledby="s4429-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4429-original" title="课堂源码 73:49 · 在 proc.c 里找到内嵌的第一段用户机器码"><img src="assets/screen.local/s081-03-s4429.webp" width="731" height="504" alt="课堂源码 73:49：uchar initcode[] 上面的注释指出它会执行 /init，下面是一串十六进制字节。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4429" title="从 73:49 打开原片（新标签页，原站可能有声音）" aria-label="从 73:49 打开原片（新标签页，原站可能有声音）"><time>73:49</time></a></div></header>
<div>
<h4 id="s4429-title">在 proc.c 里找到内嵌的第一段用户机器码</h4>
<p><code>uchar initcode[]</code> 上面的注释指出它会执行 <code>/init</code>，下面是一串十六进制字节。内核可以先把这些字节放入进程的用户页，无需先让另一个用户进程去执行 <code>exec</code>。</p>
</div>
</div>
</div>
</section>

Frans 打开 `user/initcode.S`。其最前面的动作很短：把 `/init` 字符串的地址放到 `a0`，把参数数组地址放到 `a1`，把 `SYS_exec` 放到 `a7`，然后执行 `ecall`。这就把执行权重新交回内核，请求加载真正的 init 程序。

<section class="lecture-slide rag-ppt" id="s4452" aria-labelledby="s4452-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4452-original" title="课堂源码 74:12 · 两条 la、一条 li，最后才是 ecall"><img src="assets/screen.local/s081-03-s4452.webp" width="472" height="843" alt="课堂源码 74:12：顺着 start: 往下，a0、a1 指向下方的数据，a7 装入 SYS_exec。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4452" title="从 74:12 打开原片（新标签页，原站可能有声音）" aria-label="从 74:12 打开原片（新标签页，原站可能有声音）"><time>74:12</time></a></div></header>
<div>
<h4 id="s4452-title">两条 la、一条 li，最后才是 ecall</h4>
<p>顺着 <code>start:</code> 往下，<code>a0</code>、<code>a1</code> 指向下方的数据，<code>a7</code> 装入 <code>SYS_exec</code>。第四行单独写 <code>ecall</code>；假如装载失败返回，接下来还有反复请求 <code>exit</code> 的路径。</p>
</div>
</div>
</div>
</section>

> 编者注：这里说的四行是汇编源文件里的写法。`la`、`li` 属于伪指令，可能展开成多条机器指令，不能由这四行推断处理器只执行了四条。

为了验证推断，讲者在 `syscall` 下断点，然后继续运行。预期路径是：内核建立初始进程，转入用户空间，执行这一小段指令，再因 `ecall` 进入内核。

<section class="lecture-slide rag-ppt" id="s4485" aria-labelledby="s4485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4485-original" title="GDB 单步 74:45 · 进程还在创建，先布好下一个断点"><img src="assets/screen.local/s081-03-s4485.webp" width="960" height="229" alt="GDB 单步 74:45：上方还在 userinit，下方 b syscall 已把断点 3 设到 kernel/syscall.c:134。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4485" title="从 74:45 打开原片（新标签页，原站可能有声音）" aria-label="从 74:45 打开原片（新标签页，原站可能有声音）"><time>74:45</time></a></div></header>
<div>
<h4 id="s4485-title">进程还在创建，先布好下一个断点</h4>
<p>上方还在 <code>userinit</code>，下方 <code>b syscall</code> 已把断点 3 设到 <code>kernel/syscall.c:134</code>。接下来要验证的是用户态那条 <code>ecall</code> 最终会不会把控制带回这里。</p>
</div>
</div>
</div>
</section>

调试器果然停到了 `syscall()`，因此看到了系统启动后第一个用户进程的第一次系统调用。

<section class="lecture-slide rag-ppt" id="s4499" aria-labelledby="s4499-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4499-original" title="GDB 单步 74:59 · 第三个断点命中"><img src="assets/screen.local/s081-03-s4499.webp" width="960" height="592" alt="GDB 单步 74:59：GDB 再次停住时，函数名已从 userinit 变成 syscall。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4499" title="从 74:59 打开原片（新标签页，原站可能有声音）" aria-label="从 74:59 打开原片（新标签页，原站可能有声音）"><time>74:59</time></a></div></header>
<div>
<h4 id="s4499-title">第三个断点命中</h4>
<p>GDB 再次停住时，函数名已从 <code>userinit</code> 变成 <code>syscall</code>。这一步只确认进入了公共分派器，究竟请求了哪种服务还要往下查。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　调用号 7 如何走到 sys_exec 和 /init

<section class="lecture-slide rag-ppt" id="s4515" aria-labelledby="s4515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4515-original" title="课堂源码 75:15 · 先看分派器要检查什么"><img src="assets/screen.local/s081-03-s4515.webp" width="858" height="528" alt="课堂源码 75:15：myproc() 找到当前进程，num 从保存的 a7 读取。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4515" title="从 75:15 打开原片（新标签页，原站可能有声音）" aria-label="从 75:15 打开原片（新标签页，原站可能有声音）"><time>75:15</time></a></div></header>
<div>
<h4 id="s4515-title">先看分派器要检查什么</h4>
<p><code>myproc()</code> 找到当前进程，<code>num</code> 从保存的 <code>a7</code> 读取。<code>if</code> 同时约束下标范围和对应槽是否有函数；下面还有把错误结果写回 <code>a0</code> 的路径。</p>
</div>
</div>
</div>
</section>

在 `syscall()` 内单步，先取当前进程，再从保存的用户寄存器中读出调用号。打印 `num` 得到 **7**。接着打开 `kernel/syscall.h`，其中 `SYS_exec` 恰好定义为 7，和 `initcode.S` 中准备的请求一致。

<section class="lecture-slide rag-ppt" id="s4560" aria-labelledby="s4560-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4560-original" title="GDB 单步 76:00 · 把寄存器、实测值和调用号表对齐"><img src="assets/screen.local/s081-03-s4560.webp" width="1356" height="1011" alt="GDB 单步 76:00：左边第 138 行取 p-&gt;trapframe-&gt;a7，左下 p num 得到 $1 = 7，右上 SYS_exec 正好是 7。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></div></header>
<div>
<h4 id="s4560-title">把寄存器、实测值和调用号表对齐</h4>
<p>左边第 138 行取 <code>p-&gt;trapframe-&gt;a7</code>，左下 <code>p num</code> 得到 <code>$1 = 7</code>，右上 <code>SYS_exec</code> 正好是 7。第 140 行将处理结果写入 <code>a0</code>，这就能纠正前半堂板书的寄存器笔误。</p>
</div>
</div>
</div>
</section>

下一步把这个整数当作 `syscalls[]` 的下标。数组里放的是函数指针；相应位置指向 `sys_exec`，单步进入后到达 `sysfile.c`。所以系统调用号不是跳转地址，而是内核在自己的分派表中选择实现的编号。

<section class="lecture-slide rag-ppt" id="s4580" aria-labelledby="s4580-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4580-original" title="GDB 单步 76:20 · 函数指针调用在机器码里长什么样？"><img src="assets/screen.local/s081-03-s4580.webp" width="960" height="399" alt="GDB 单步 76:20：上方高亮 syscalls[num]()，下方是 jalr a5。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4580" title="从 76:20 打开原片（新标签页，原站可能有声音）" aria-label="从 76:20 打开原片（新标签页，原站可能有声音）"><time>76:20</time></a></div></header>
<div>
<h4 id="s4580-title">函数指针调用在机器码里长什么样？</h4>
<p>上方高亮 <code>syscalls[num]()</code>，下方是 <code>jalr a5</code>。这里通过寄存器里的地址跳往被选中的函数，而不是把 7 当作跳转目标。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4598" aria-labelledby="s4598-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4598-original" title="GDB 单步 76:38 · 单步跨过分派表，落到 sysfile.c"><img src="assets/screen.local/s081-03-s4598.webp" width="960" height="597" alt="GDB 单步 76:38：底部 s 之后报告 sys_exec()，当前第 422 行开始取参数。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4598" title="从 76:38 打开原片（新标签页，原站可能有声音）" aria-label="从 76:38 打开原片（新标签页，原站可能有声音）"><time>76:38</time></a></div></header>
<div>
<h4 id="s4598-title">单步跨过分派表，落到 sysfile.c</h4>
<p>底部 <code>s</code> 之后报告 <code>sys_exec()</code>，当前第 422 行开始取参数。先检查路径和参数数组能否取得，再考虑真正装载程序。</p>
</div>
</div>
</div>
</section>

`sys_exec` 首先取得用户提供的参数，包括路径名和参数数组。课堂在这里展示把参数从用户地址空间复制到内核地址空间的代码，但详细的地址检查与复制机制留到后续讲座。此处先抓住调用边界：用户给出地址，内核必须按用户地址的含义取得数据，不能混成普通内核指针。

<section class="lecture-slide rag-ppt" id="s4620" aria-labelledby="s4620-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4620-original" title="课堂源码 77:00 · 用户传来的不是一整块现成的参数字符串"><img src="assets/screen.local/s081-03-s4620.webp" width="898" height="731" alt="课堂源码 77:00：循环先用 fetchaddr 取出一个指针，碰到零就结束；否则分配缓冲区，再用 fetchstr 取得字符串。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a></div></header>
<div>
<h4 id="s4620-title">用户传来的不是一整块现成的参数字符串</h4>
<p>循环先用 <code>fetchaddr</code> 取出一个指针，碰到零就结束；否则分配缓冲区，再用 <code>fetchstr</code> 取得字符串。下面才把内核整理出的 <code>path</code> 和 <code>argv</code> 交给 <code>exec</code>。</p>
</div>
</div>
</div>
</section>

继续查看 `path`，可以确认请求加载的是 `/init`。

<section class="lecture-slide rag-ppt" id="s4644" aria-labelledby="s4644-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4644-original" title="GDB 单步 77:24 · 在转义字节里认出第一个路径名"><img src="assets/screen.local/s081-03-s4644.webp" width="960" height="594" alt="GDB 单步 77:24：当前行即将调用 exec(path, argv)。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4644" title="从 77:24 打开原片（新标签页，原站可能有声音）" aria-label="从 77:24 打开原片（新标签页，原站可能有声音）"><time>77:24</time></a></div></header>
<div>
<h4 id="s4644-title">在转义字节里认出第一个路径名</h4>
<p>当前行即将调用 <code>exec(path, argv)</code>。下方 <code>$2</code> 开头能读到 <code>/init</code> 和紧接的 <code>\000</code>；第一个零字节就结束了路径，后面的数组内容不是文件名的一部分。</p>
</div>
</div>
</div>
</section>

随后打开 `user/init.c`：它打开控制台，把文件描述符复制成标准输出与标准错误，再 fork 一个子进程，让子进程 exec shell。

<section class="lecture-slide rag-ppt" id="s4665" aria-labelledby="s4665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4665-original" title="课堂源码 77:45 · 把控制台接到三个标准描述符"><img src="assets/screen.local/s081-03-s4665.webp" width="580" height="620" alt="课堂源码 77:45：先看 open(&quot;console&quot;, O_RDWR)，失败时会尝试创建设备节点再打开。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4665" title="从 77:45 打开原片（新标签页，原站可能有声音）" aria-label="从 77:45 打开原片（新标签页，原站可能有声音）"><time>77:45</time></a></div></header>
<div>
<h4 id="s4665-title">把控制台接到三个标准描述符</h4>
<p>先看 <code>open(&quot;console&quot;, O_RDWR)</code>，失败时会尝试创建设备节点再打开。接下来的两次 <code>dup(0)</code> 建立标准输出和标准错误，下方才开始准备启动 shell。</p>
</div>
</div>
</div>
</section>

因此 `initcode` 不是交互式 shell，也不是整个 init 程序；它是一个极小的启动跳板，用第一次 exec 把更完整的用户程序接上来。init 再把正常的命令行环境启动起来。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–80:47　shell 出现、网络实验问答与收尾

Frans 指着 init 的子进程分支解释：如果继续跟到下一次执行 `exec` 的地方，再去查参数，这一回要启动的就是 shell。

<section class="lecture-slide rag-ppt" id="s4689" aria-labelledby="s4689-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4689-original" title="课堂源码 78:09 · 在子分支里找 exec 的目标"><img src="assets/screen.local/s081-03-s4689.webp" width="822" height="594" alt="课堂源码 78:09：fork 后只在 pid == 0 的分支执行 exec(&quot;sh&quot;, argv)；再下面的失败消息只有装载失败才会运行。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4689" title="从 78:09 打开原片（新标签页，原站可能有声音）" aria-label="从 78:09 打开原片（新标签页，原站可能有声音）"><time>78:09</time></a></div></header>
<div>
<h4 id="s4689-title">在子分支里找 exec 的目标</h4>
<p><code>fork</code> 后只在 <code>pid == 0</code> 的分支执行 <code>exec(&quot;sh&quot;, argv)</code>；再下面的失败消息只有装载失败才会运行。父进程留在外层循环里，靠 <code>wait</code> 等待子进程。</p>
</div>
</div>
</div>
</section>

演示中继续运行，又几次碰到系统调用的公共断点。

<section class="lecture-slide rag-ppt" id="s4698" aria-labelledby="s4698-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4698-original" title="GDB 单步 78:18 · 为什么反复回到同一个断点？"><img src="assets/screen.local/s081-03-s4698.webp" width="960" height="591" alt="GDB 单步 78:18：下面的两次 Breakpoint 3 都停在 syscall 入口。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4698" title="从 78:18 打开原片（新标签页，原站可能有声音）" aria-label="从 78:18 打开原片（新标签页，原站可能有声音）"><time>78:18</time></a></div></header>
<div>
<h4 id="s4698-title">为什么反复回到同一个断点？</h4>
<p>下面的两次 <code>Breakpoint 3</code> 都停在 <code>syscall</code> 入口。这里还没有打印新的调用号或路径，不能把每一次停顿都当成已经核实的 <code>exec</code>。</p>
</div>
</div>
</div>
</section>

去掉这个断点，再让它运行，shell 终于给出命令提示符。

<section class="lecture-slide rag-ppt" id="s4706" aria-labelledby="s4706-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4706-original" title="GDB 单步 78:26 · 撤掉断点，终于看见 shell 的提示符"><img src="assets/screen.local/s081-03-s4706.webp" width="960" height="781" alt="GDB 单步 78:26：下方执行 del 3 再 c，上方在 init: starting sh 之后出现 $。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/o44d---Dk4o?t=4706" title="从 78:26 打开原片（新标签页，原站可能有声音）" aria-label="从 78:26 打开原片（新标签页，原站可能有声音）"><time>78:26</time></a></div></header>
<div>
<h4 id="s4706-title">撤掉断点，终于看见 shell 的提示符</h4>
<p>下方执行 <code>del 3</code> 再 <code>c</code>，上方在 <code>init: starting sh</code> 之后出现 <code>$</code>。前一句来自 init，后一个提示符才是 shell 已经接管命令行的迹象。</p>
</div>
</div>
</div>
</section>

这段演示串起了完整的启动轮廓：内核先运行并建立设施，制造第一个用户进程；该进程通过 `ecall` 请求 exec `/init`；init 准备控制台并启动 shell。今天并未展开每一步进入、退出内核的寄存器保存细节，但已经能把用户调用、调用号、分派表和处理函数连起来。接下来的 syscall 实验主要会接触这些位置。

**问：** 课程会涉及网络或网络相关实验吗？

**答：** 会，最后一个实验要实现网络驱动，编写与网卡硬件交互的代码，操纵相应寄存器，并发送数据包。前面展示开发板时看到的网络接口，说明操作系统最终需要和这样的外设打交道。

Frans 最后提醒：syscall 实验暂时不要求掌握所有陷阱机制细节，预计不一定比 util 更难，但后面的实验会逐渐增加挑战。不要等到截止前一晚才开始；如果碰到晦涩的错误，尽早开始才能留出讨论和求助的时间。课程随后结束，下一次课继续。

## 来源、许可与校对边界

- 主讲：Frans Kaashoek，MIT 6.S081 Fall 2020，LEC 3；课程日期 2020-09-14。课表所链视频由 David Morejon 频道于 2020-09-15 发布，ID `o44d---Dk4o`，时长 4847 秒。各段标题可跳至相应阅读时段的起点。
- 文字依据：YouTube 英文 ASR，无人工字幕可用。本地保存原始 `video.en.json3`、规范化 `captions.json` 和完整按分钟展开的 `captions-minute.txt`，共 2242 条有文本的 cue，已全部阅读。首条从 00:07.759 开始；末条结束时间比标称片长多 0.840 秒，正文以 80:47 封顶。
- 本页按原序自主译述，并非逐字译本。录像与截图依授权限个人非商业学习，课程网站的开放许可不自动延伸到外链录像。
- 已读取 [官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-os.txt)，并查看 [15 页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf)。官网课程材料标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；板书内第三方硬件图仍保留其自身版权。
- 代码核对使用 2020-08-28 教材辅助快照 `e23d53f27f6e187732a92a2b4705639d1c260f05`：`entry.S`、`start.c`、`main.c`、`proc.h`、`proc.c` 的启动部分、`syscall.c`、`syscall.h`、`exec.c`、`initcode.S`、`init.c` 等。快照用于核实符号和机制，不保证与讲者工作树逐字相同。
- ASR 专名校正包括 xv6、RISC-V、QEMU、GDB、xargs、TCB、UART、SiFive、syscall、exec；关键技术纠错以编者注标明。学生姓名不可靠处统一写“同学”，没有凭字幕错词确定身份。约 31:59–33:08 的中断不补造内容；未逐句听音、未逐帧看全片，也未运行或重现课堂调试命令。
- 提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec03?v=notes)；指定教材第 2 章完整译文见[课程资料](#/c/mit-6.s081-2020/lec/lec03?v=materials)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 3 讲实录](https://youtu.be/o44d---Dk4o)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
