---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 2: RPC and Threads；视频 ID oZR76REwSyA，英文自动字幕
video: Lecture 2: RPC and Threads · 67:07 · 2021-02-18 · MIT 6.824: Distributed Systems
license: 本视频独立查询的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明确；本页中文整理并标出编者校注。
status: 已阅读全部 1898 条字幕，按录像顺序覆盖 00:00–67:07 的讲授、演示及问答；已对照 2021 原片中的板书、运行输出和现场编辑，未核音。分组讨论未保留在录像时间轴中；末条字幕延至 67:08.640，保留原始时间。
---

# L2 中文译稿：RPC 与线程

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
</style>

先跟着一次投票换五种写法，再跟一张 URL 表从锁走到通道。最后把同一个疑问带到网络另一侧：发起者认为结束的时候，执行者在哪里？下文按讲述顺序译述，旁图保留现场代码，临时改动与课后下载版分开看。

## 为什么用 Go 组织并发？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### 00:00–03:00 开始之前：大家怎样看 Go

今天是第二讲，主题是线程和 RPC。我们主要在 Go 的语境下讨论，目的是帮助大家完成实验。希望大家已经做了 Go tutorial，尤其是爬虫练习；今天会花不少时间讨论它。

先请几位同学说说自己在哪里，以及对 Go 的第一印象。有同学说自己在波士顿附近，第一次接触这种不同于熟悉的面向对象风格的语言，需要适应新的组织方式；有同学实习时用过 Go，但还没有真正使用 goroutine，因此正在理解并发，尤其是主执行流结束时其他 goroutine 也随程序一起结束；还有同学在 Cambridge，觉得循环语法有意思，但仍在学习函数返回和后台执行流结束之间的关系。

> **字幕疑点：** 点名中的几位学生姓名识别不稳定，保留其发言内容，不凭自动字幕确定人名。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### 03:00–05:00 课程为什么选择 Go

分布式程序可以用许多语言写，Go 不是唯一选择。选择它有几方面原因：线程与 RPC 支持好，而这两者对分布式编程非常重要；有垃圾回收，方便多个执行流共享内存；类型安全，语言相对简单；有编译器，可以生成本机执行的代码。

共享内存时，垃圾回收特别方便。否则每条线程都要担心：还有没有其他线程引用这个对象？现在是不是最后一个使用者，可以释放它了？垃圾回收器帮我们处理对象的存活问题。还有一个个人原因：我喜欢用 Go 写程序。

<section class="lecture-slide rag-ppt" id="s0317" aria-labelledby="s0317-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0317-original" title="课堂板书 05:17 · 编译器是最后一项"><img src="assets/screen/mit-6824-02-t0317.webp" width="1635" height="744" alt="课堂板书 05:17：Why go 列出线程、RPC、垃圾回收、类型安全、简单和编译。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=317" title="从 05:17 打开原片（新标签页，原站可能有声音）" aria-label="从 05:17 打开原片（新标签页，原站可能有声音）"><time>05:17</time></a></div></header>
<div>
<h4 id="s0317-title">编译器是最后一项</h4>
<p>从 threads/RPC 向下读到 GC、type safe、simple、compiled。最后一词可辨为 compiled；它支持“编译执行”这个意思，并不能据此逐字还原口述。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 垃圾回收解决可达对象的生命周期，不解决同时修改对象的数据竞争。字幕将“编译器产生的代码”识别成 `youtube code`，画面末行可核到 `compiled`，此处按上下文译意，不推定音轨中的准确原词。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### 05:00–09:00 线程是独立的顺序执行流

接下来先快速介绍基本问题，再看爬虫的 mutex 与 channel 两种写法。这不是完整的并发编程课程；如果已经学过，可以当成复习。

thread 是 thread of execution 的简称。Go 中称为 goroutine。运行 Go 程序时，操作系统中有一个进程，里面运行 Go runtime；程序从主执行流开始，再用 `go` 关键字启动其他执行流。

每个执行流有自己的程序计数器、栈、寄存器状态，看起来像一个顺序程序：依次执行语句，调用函数，在栈上保存局部状态，返回或者递归。不同执行流处于同一个进程地址空间，可以通过共享内存通信。

运行时还需要停止和恢复执行流。例如向一个暂时没有接收者的无缓冲 channel 发送，会使当前 goroutine 阻塞。runtime 保存它的执行状态，把处理器交给别的工作；以后可以恢复这些状态，让它继续运行。从机械角度看，调度就是在这些执行状态之间切换。

<section class="lecture-slide rag-ppt" id="s0558" aria-labelledby="s0558-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0558-original" title="课堂板书 09:18 · 暂停时要保存哪几样东西"><img src="assets/screen/mit-6824-02-t0558.webp" width="1643" height="895" alt="课堂板书 09:18：执行流示意和 PC、栈、寄存器以及暂停恢复列表。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=558" title="从 09:18 打开原片（新标签页，原站可能有声音）" aria-label="从 09:18 打开原片（新标签页，原站可能有声音）"><time>09:18</time></a></div></header>
<div>
<h4 id="s0558-title">暂停时要保存哪几样东西</h4>
<p>四条波浪线共用底部的 Go 运行时。右边 PC、Stack、Registers 属于各条执行流，下方 share memory 说的却是同一地址空间。最右一列的 stop 与 resume 是一对。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂用 thread 统称执行流。goroutine 由 Go runtime 调度，不必与操作系统线程一一对应。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### 09:00–13:00 为何值得承担并发的复杂性

顺序程序更容易写，为什么还要线程？主要是为了表达并发。

第一是 I/O 并发。一个执行流向远端机器发请求，随后等待回复；这时我们希望其他执行流继续做事。也可以同时向多台机器发起请求，而不是等第一台返回才询问第二台。MapReduce 这样的系统就需要这种能力。

第二是多核并行。若计算机有多个核，不同 goroutine 可以同时运行。比如键值服务器处理不同键的请求，有机会提高吞吐量。

第三是方便组织后台活动。实验中会有每隔一段时间检查一次的工作，可以启动一个执行流，睡眠一段时间，完成检查，再睡眠。

<section class="lecture-slide rag-ppt" id="s0768" aria-labelledby="s0768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0768-original" title="课堂板书 12:48 · 网络方向与核的数量"><img src="assets/screen/mit-6824-02-t0768.webp" width="1643" height="895" alt="课堂板书 12:48：I/O 并发、多核并行与便利性并列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=768" title="从 12:48 打开原片（新标签页，原站可能有声音）" aria-label="从 12:48 打开原片（新标签页，原站可能有声音）"><time>12:48</time></a></div></header>
<div>
<h4 id="s0768-title">网络方向与核的数量</h4>
<p>图右向外的箭头提示一次 I/O 等待。左侧分两行写 I/O concurrency 与 multicore parallelism：重叠等待不要求有同样多的处理器。第三行是组织后台工作的便利性。</p>
</div>
</div>
</div>
</section>

应该创建多少 goroutine？Go 希望你按需要创建。它们并非免费：栈占内存，启动和调度有开销；但应把它们看成相对轻量的工具。

## 两次加一，怎么只加上一次？

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### 13:00–17:00 两个加一为什么可能只得到一

设两个线程共享变量 `n`，初始为 0，各执行一次 `n=n+1`。这条 Go 语句不必是一条不可分割的机器指令，可能需要先加载、再递增、再存回。

如果两个线程都先读到 0，各自在寄存器里得到 1，再都写回 1，最终结果是什么？同学回答：1。预期应是 2，所以程序错了。

<section class="lecture-slide rag-ppt" id="s0947" aria-labelledby="s0947-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0947-original" title="课堂板书 15:47 · 两次读各取到一个零"><img src="assets/screen/mit-6824-02-t0947.webp" width="1643" height="895" alt="课堂板书 15:47：t1 与 t2 同读零，写回的结果都是一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=947" title="从 15:47 打开原片（新标签页，原站可能有声音）" aria-label="从 15:47 打开原片（新标签页，原站可能有声音）"><time>15:47</time></a></div></header>
<div>
<h4 id="s0947-title">两次读各取到一个零</h4>
<p>从 n=0 顺着分叉往下走，两个执行流各自递增，再沿 st 箭头写回。圈中是 1，右边专门写了不等于 2；这是一种可能的交错。</p>
</div>
</div>
</div>
</section>

这也是竞争难调试的原因：多数执行顺序可能看起来正常，只有某种交错会暴露错误。“我没有把锁用对，但程序似乎正常”并不能说明没有问题。

有两条基本路线。一条是避免共享可变状态，让执行流通过 channel 通信；另一条是使用锁，把需要一起完成的操作放进临界区。

Go 的 race detector 很有用。运行和测试时应尽量启用 `-race`。它不能找到所有可能的错误，但对识别实际发生的无同步冲突访问非常有效。

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### 17:00–21:00 协调、死锁，以及两种编程风格

第二类挑战是协调：一个执行流要等另一个完成某件事。channel 同时提供通信和同步；条件变量也是一种等待／通知工具。

第三类挑战是死锁。如果 T1 等 T2，T2 又等 T1，就都无法推进。最简单的例子是只有一个执行流，却向无缓冲 channel 发送，且不存在接收者。Go 能发现某些全局都无法运行的情况，但更复杂的程序仍可能出现局部死锁。

<section class="lecture-slide rag-ppt" id="s1126" aria-labelledby="s1126-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1126-original" title="课堂板书 18:46 · 竞争之外，还有谁在等谁"><img src="assets/screen/mit-6824-02-t1126.webp" width="1643" height="895" alt="课堂板书 18:46：竞争、协调、死锁以及向通道发送 true。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1126" title="从 18:46 打开原片（新标签页，原站可能有声音）" aria-label="从 18:46 打开原片（新标签页，原站可能有声音）"><time>18:46</time></a></div></header>
<div>
<h4 id="s1126-title">竞争之外，还有谁在等谁</h4>
<p>右上仍是丢失更新，左下新添 coordination 和 deadlock。底部的 ch ← true 把反例缩成一个发送者：若再没有别的执行流，它不可能转身充当接收者。</p>
</div>
</div>
</div>
</section>

Go 大体提供 channel 和“锁加条件变量”两种组织路线。我不主张教条地认为其中一种总是更好。若主要是交换消息、不共享数据，我倾向于 channel；若本来就要共享一个键值表，锁和条件变量常常更方便。

tutorial 对 channel 讲得比较多，对条件变量较少。下面用一个小例子补上这一部分。

## 收集投票：何时能停止等待？

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### 21:00–24:00 投票计数的第一版

设一个执行流要从远端机器收集投票，收到足够数量后继续。它启动其他执行流，请它们分别执行较慢的请求，再汇总结果。这种形状以后会在 Raft 中遇到。

<section class="lecture-slide rag-ppt" id="s1306" aria-labelledby="s1306-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1306-original" title="课堂板书 21:46 · 两条路按状态所有者分岔"><img src="assets/screen/mit-6824-02-t1306.webp" width="1643" height="895" alt="课堂板书 21:46：Two plans 两支分别是通道和锁加条件变量。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1306" title="从 21:46 打开原片（新标签页，原站可能有声音）" aria-label="从 21:46 打开原片（新标签页，原站可能有声音）"><time>21:46</time></a></div></header>
<div>
<h4 id="s1306-title">两条路按状态所有者分岔</h4>
<p>上支 channels 后面写着 no sharing；下支 locks + condition variables 旁补了 shared memory。上支是设计目标：用消息移交访问权，并不是保证通道会深拷贝任意对象。</p>
</div>
</div>
</div>
</section>

屏幕上的示例创建十个 goroutine。每个调用 `requestVote`，这个函数通过随机睡眠模拟远程请求，再随机返回赞成或反对。共享变量 `count` 记录赞成票，`finished` 记录已经返回的请求数。

主执行流等待 `count` 达到 5，或者所有十个请求都结束；随后宣布收到足够票数或失败。运行几次，有时成功，有时失败，看起来挺正常。

<section class="lecture-slide rag-ppt" id="s1428" aria-labelledby="s1428-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1428-original" title="代码演示 23:48 · 第一版：谁都能碰两个整数"><img src="assets/screen/mit-6824-02-t1428.webp" width="949" height="766" alt="代码演示 23:48：vote-count-1 的匿名函数与无锁等待条件。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1428" title="从 23:48 打开原片（新标签页，原站可能有声音）" aria-label="从 23:48 打开原片（新标签页，原站可能有声音）"><time>23:48</time></a></div></header>
<div>
<h4 id="s1428-title">第一版：谁都能碰两个整数</h4>
<p>十次循环各起一个匿名函数；count++ 在 if vote 里，finished++ 却在它外面。底部 for 的两个条件用 &amp;&amp; 相连；空循环不会替它们提供同步。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 对照 `vote-count-1.go`，条件确为 `count >= 5`。这里是用于演示同步的阈值；不能据此说十节点系统的严格多数是五票。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### 24:00–27:00 用 race detector 找到共享访问

**问：这个程序真的正确吗？** 同学指出，多个 goroutine 都在增加 `count` 和 `finished`，可能竞争，甚至 `finished` 可能到不了 10。

这是关键：两个变量被多个执行流访问和修改，必须警惕。用 `-race` 运行，检测器给出了相应的冲突位置。

<section class="lecture-slide rag-ppt" id="s1516" aria-labelledby="s1516-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1516-original" title="代码演示 25:16 · 打印成功，同时报告两处竞争"><img src="assets/screen/mit-6824-02-t1516.webp" width="951" height="987" alt="代码演示 25:16：终端两次 WARNING: DATA RACE 以及打印的投票结果。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1516" title="从 25:16 打开原片（新标签页，原站可能有声音）" aria-label="从 25:16 打开原片（新标签页，原站可能有声音）"><time>25:16</time></a></div></header>
<div>
<h4 id="s1516-title">打印成功，同时报告两处竞争</h4>
<p>上半部把第 16 行的写与第 22 行的读配对，下半部把第 18 行的写与同一行的读配对。底部 received 5+ votes! 后紧接 Found 2 data race(s)。能报出输赢，不代表这场投票可信。</p>
</div>
</div>
</div>
</section>

接着看第二版。声明一把 mutex，并约定它保护 `count` 和 `finished`。请求投票本身在锁外进行；拿到结果后，先加锁，再更新两个计数。用 `defer mu.Unlock()` 使执行流返回时自动解锁。

读取计数的一方也要遵守同一约定。不能只给写操作加锁，却在另一个执行流里无锁读取。加锁后的版本再次运行，race detector 不再报告刚才的冲突。

<section class="lecture-slide rag-ppt" id="s1638" aria-labelledby="s1638-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1638-original" title="代码演示 27:18 · 第二版：慢请求在锁外"><img src="assets/screen/mit-6824-02-t1638.webp" width="949" height="804" alt="代码演示 27:18：第二版代码的加锁、延迟解锁与带锁循环。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1638" title="从 27:18 打开原片（新标签页，原站可能有声音）" aria-label="从 27:18 打开原片（新标签页，原站可能有声音）"><time>27:18</time></a></div></header>
<div>
<h4 id="s1638-title">第二版：慢请求在锁外</h4>
<p>requestVote() 在 mu.Lock() 之前；紧随其后的 defer 负责匿名函数返回时的解锁。主循环里若 break，就跳过本轮下方的 Unlock，因而判断输赢时仍持锁；对应的最终解锁在本帧下方，见归档。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 字幕中把 `defer` 的执行时机说成离开 basic block；Go 实际在所在函数返回时执行 defer，不是在任意代码块结束时执行。这里匿名函数本身恰好就是所需边界。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### 27:00–29:00 问答：闭包和 mutex 的作用域

**问：匿名函数为什么能访问外面定义的 `mu`、`count`、`finished`？**

答：这是词法作用域。匿名函数引用了自身内部没有重新声明的变量，就会访问外层对应的变量。

**问：mutex 的作用域是什么？它自动保护后面声明的变量吗？**

答：mutex 和其他变量一样有自己的作用域，但它不自动与某些变量绑定。锁只是一个独立对象，究竟保护什么由程序员约定，并由所有访问者一致遵守。

<section class="lecture-slide rag-ppt" id="s1680" aria-labelledby="s1680-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1680-original" title="代码演示 28:00 · 第二版连续运行，仍有输有赢"><img src="assets/screen/mit-6824-02-t1680.webp" width="945" height="247" alt="代码演示 28:00：终端四次运行启用 race 的第二版。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）" aria-label="从 28:00 打开原片（新标签页，原站可能有声音）"><time>28:00</time></a></div></header>
<div>
<h4 id="s1680-title">第二版连续运行，仍有输有赢</h4>
<p>只看命令名 vote-count-2.go 后的四次输出：一次 lost、三次 received 5+ votes!。此处不再打印竞争报告。票本身是随机的，不能把取锁与获胜联系起来。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1740" tabindex="-1"></span>

### 29:00–32:00 问答：循环变量与对象存活

**问：如果匿名函数里用到循环变量 `i`，会怎样？**

答：goroutine 不一定立即执行。按当时的循环语义，它运行时可能看到外层循环后来修改的 `i`，而不是启动这次工作时的值。可以将 `i` 作为参数传给匿名函数；`go` 调用处先求值，再交给新执行流。

<section class="lecture-slide rag-ppt" id="s1787" aria-labelledby="s1787-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1787-original" title="代码演示 29:47 · 现场临时写入 count = i"><img src="assets/screen/mit-6824-02-t1787.webp" width="949" height="495" alt="代码演示 29:47：循环变量在无参闭包中被用于临时赋值。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1787" title="从 29:47 打开原片（新标签页，原站可能有声音）" aria-label="从 29:47 打开原片（新标签页，原站可能有声音）"><time>29:47</time></a></div></header>
<div>
<h4 id="s1787-title">现场临时写入 count = i</h4>
<p>匿名函数的括号还是空的，末尾却用了外面的 i。这里是提问用的反例：那一行甚至会覆盖票数，不能当作归档第二版的计数逻辑。</p>
</div>
</div>
</div>
</section>

另一位同学问，在循环体内写 `i := i`，建立新变量再捕获，是否也可以？可以。讲师更偏好显式传参，但两种都是当时常用的写法。

<section class="lecture-slide rag-ppt" id="s1848" aria-labelledby="s1848-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1848-original" title="代码演示 30:48 · 对比函数头和右花括号之后"><img src="assets/screen/mit-6824-02-t1848.webp" width="949" height="516" alt="代码演示 30:48：匿名函数明确接受 i int，并以 i 调用。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=1848" title="从 30:48 打开原片（新标签页，原站可能有声音）" aria-label="从 30:48 打开原片（新标签页，原站可能有声音）"><time>30:48</time></a></div></header>
<div>
<h4 id="s1848-title">对比函数头和右花括号之后</h4>
<p>上面变成 func(i int)，下面变成 }(i)。前者接收自己的局部参数，后者在发起 go 调用时取值。临时的 count = i 还在，课堂只借它说明捕获。</p>
</div>
</div>
</div>
</section>

**问：这些局部变量会不会在外层函数返回后失效？**

课堂先从栈上的局部变量解释，并建议考虑堆分配；随后讲师收回了“会立刻产生访问错误”的说法：只要其他执行流仍持有有效引用，垃圾回收不会回收该对象。这正是垃圾回收语言对共享内存编程的帮助。

> **编者校注：** Go 编译器会根据逃逸情况安排存储，不要求程序员为闭包捕获的局部变量手工调用 `new`。另外，Go 1.22 改变了循环头用 `:=` 声明变量时的逐迭代语义；本段保留 2021 课堂语境，新版边界见 [L10 笔记 §7](#/c/mit-6.824-2021/lec/lec10?v=notes)。

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### 32:00–34:00 没有数据竞争，仍然可能忙等

第二版还有什么不理想？主执行流一直加锁、看计数、解锁，然后重复。它在处理器上忙转，却没有做有效工作。

第三版在检查后睡一小段时间，避免一直占用 CPU。这样可以工作，但睡多久合适？睡得长，目标已经达成也不能及时响应；睡得短，又经常醒来检查。

<section class="lecture-slide rag-ppt" id="s2028" aria-labelledby="s2028-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2028-original" title="代码演示 33:48 · 第三版的 50 毫秒放在哪里"><img src="assets/screen/mit-6824-02-t2028.webp" width="949" height="255" alt="代码演示 33:48：第三版在释放锁后睡眠五十毫秒。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2028" title="从 33:48 打开原片（新标签页，原站可能有声音）" aria-label="从 33:48 打开原片（新标签页，原站可能有声音）"><time>33:48</time></a></div></header>
<div>
<h4 id="s2028-title">第三版的 50 毫秒放在哪里</h4>
<p>读循环尾部：先 Unlock，再 Sleep(50 * time.Millisecond)。若顺序反过来，等待者会在睡着时挡住本想等来的更新。</p>
</div>
</div>
</div>
</section>

真正希望的是：当状态改变时，让等待者醒来。这就是条件变量的用途。

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### 34:00–36:00 条件变量把检查和休眠接起来

第四版用 `sync.NewCond(&mu)` 建立与 mutex 关联的条件变量。主执行流先加锁，检查停止条件。若条件还不满足，就调用 `cond.Wait()`。

`Wait` 会协调地释放关联锁并等待；返回之前会重新取得锁。因此，调用者回到循环里时可以安全地再次读取 `count` 和 `finished`。循环不是装饰：一次唤醒后条件可能仍然不满足，需要继续等。

投票 goroutine 同样在锁保护下更新计数，然后 `Broadcast`。条件变量也有 `Signal`：前者唤醒全部等待者，后者唤醒一个。本例只有一个等待者，两种都可以。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="代码演示 35:45 · 第四版：通知和条件相隔两处"><img src="assets/screen/mit-6824-02-t2145.webp" width="949" height="736" alt="代码演示 35:45：条件变量的创建、广播和持锁等待循环。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">第四版：通知和条件相隔两处</h4>
<p>沿着 &amp;mu 找到 NewCond。上半 finished++ 后才 Broadcast；下半先 Lock，再在 for 内 Wait。唤醒的意思是重新执行那行判断，并不是跳出循环。</p>
</div>
</div>
</div>
</section>

条件变量很适合已经用锁保护共享状态的程序：锁保证访问安全，条件变量让一个执行流等待另一个改变状态。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### 36:00–38:00 改用 channel 收集结果

第五版让投票 goroutine 把布尔结果送进一个 channel，由主执行流独自更新计数。由于其他执行流不再访问 `count`、`finished`，不需要用锁保护它们。多个 goroutine 可以同时尝试向同一 channel 发送，channel 的同步由 Go 提供。

<section class="lecture-slide rag-ppt" id="s2330" aria-labelledby="s2330-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2330-original" title="代码演示 38:50 · 第五版：计数器迁到了接收端"><img src="assets/screen/mit-6824-02-t2330.webp" width="949" height="724" alt="代码演示 38:50：无缓冲布尔通道、发送和条件接收循环。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2330" title="从 38:50 打开原片（新标签页，原站可能有声音）" aria-label="从 38:50 打开原片（新标签页，原站可能有声音）"><time>38:50</time></a></div></header>
<div>
<h4 id="s2330-title">第五版：计数器迁到了接收端</h4>
<p>上面的 goroutine 只做 ch ← requestVote()。下面 v := ←ch 之后才改 count 与 finished；留意这里没有第二个负责排空通道的接收者。</p>
</div>
</div>
</div>
</section>

**问：给 channel 加缓冲会怎样？**

答：无缓冲 channel 在没有接收者时会阻塞发送者；有缓冲时，只要还有容量就可以先放入一些值。讲师说自己在课程实验中通常不用缓冲 channel，曾经尝试过几次，后来觉得不合适。

> **编者校注：** 这是讲师个人经验，不是禁止缓冲的规则。L10 会专门展示有明确容量依据的缓冲用法。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### 38:00–41:00 够票以后，剩余发送者怎么办

这个 channel 版本还有问题。如果前五个返回的结果都赞成，主执行流便停止接收，剩余 goroutine 会怎样？同学回答：它们可能卡在发送上。

确实如此。本例最终从 `main` 返回，整个程序结束，暂时掩盖了问题；但如果它是长期运行服务中的一个函数，这些执行流会滞留，形成 goroutine 泄漏。另一个方向也要注意：主程序若过早结束，后台工作可能尚未完成。

**问：能否不结束主程序，单独杀掉线程？**

答：需要自己协调，例如通过额外通信通知它退出；不能依赖随意强制终止。

回看条件变量版：主执行流够票后可以继续，剩余投票 goroutine 仍会取得锁、更新状态、调用 `Broadcast` 并结束。`Broadcast` 不需要等待接收者，所以不会像无人接收的 channel 发送那样卡住。

## 爬虫：谁来认领一个网址？

<span class="lecture-point" id="t2460" tabindex="-1"></span>

### 41:00–45:00 爬虫的目标和顺序基线

爬虫从一个 URL 出发，抓取页面，找到里面的链接，再继续抓取。链接可能回到已经访问的页面，因此要避免重复访问。

希望达到几个目标：让较慢的网络抓取重叠执行；每个 URL 只尝试抓取一次；利用可用的并发资源，并正确判断什么时候结束。

<section class="lecture-slide rag-ppt" id="s2565" aria-labelledby="s2565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2565-original" title="课堂板书 42:45 · 网页是图，回边会把爬虫带回起点"><img src="assets/screen/mit-6824-02-t2565.webp" width="1643" height="895" alt="课堂板书 42:45：两页互相链接，旁列并发、只抓一次、并行三项目标。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2565" title="从 42:45 打开原片（新标签页，原站可能有声音）" aria-label="从 42:45 打开原片（新标签页，原站可能有声音）"><time>42:45</time></a></div></header>
<div>
<h4 id="s2565-title">网页是图，回边会把爬虫带回起点</h4>
<p>左边从一页连出，又由大弧线折返旧页。右边 Fetch a URL once 限定的是每个地址的抓取；链接可以被看到不止一次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2627" aria-labelledby="s2627-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2627-original" title="代码演示 43:47 · 比较三次输出，不比较打印行号"><img src="assets/screen/mit-6824-02-t2627.webp" width="951" height="492" alt="代码演示 43:47：Serial、ConcurrentMutex、ConcurrentChannel 各打印四次 found 和一次 missing。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2627" title="从 43:47 打开原片（新标签页，原站可能有声音）" aria-label="从 43:47 打开原片（新标签页，原站可能有声音）"><time>43:47</time></a></div></header>
<div>
<h4 id="s2627-title">比较三次输出，不比较打印行号</h4>
<p>三组里都有 missing: http://golang.org/cmd/。Serial 的第二个 found 是 pkg；两个并发版本中 cmd 的 missing 都提前了。这个演示用固定的页面表，不是三次实时访问网站。</p>
</div>
</div>
</div>
</section>

先看顺序版本。`Serial` 接收起始 URL、fetcher 和一个共享的已访问 map；如果 URL 已出现就返回，否则先标记，再 `Fetch`，然后递归处理得到的每条链接。这是普通的深度优先遍历。

<section class="lecture-slide rag-ppt" id="s2688" aria-labelledby="s2688-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2688-original" title="代码演示 44:48 · 顺序遍历先打标记"><img src="assets/screen/mit-6824-02-t2688.webp" width="949" height="551" alt="代码演示 44:48：Serial 的 map、Fetch 与递归循环。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2688" title="从 44:48 打开原片（新标签页，原站可能有声音）" aria-label="从 44:48 打开原片（新标签页，原站可能有声音）"><time>44:48</time></a></div></header>
<div>
<h4 id="s2688-title">顺序遍历先打标记</h4>
<p>读 Serial 的前五行：查表、返回或登记，然后才 Fetch。最后 for 里的递归传入同一张表；这就能截断刚才画出的环。</p>
</div>
</div>
</div>
</section>

文件中还放了 mutex 和 channel 两种并发版本。课堂运行它们时，结果大体相同，而输出顺序可能不同，这是并发调度造成的。

接下来讲师安排四到五人一组，计划讨论约十分钟：分享各自的爬虫实现、遇到的问题，以及不同解决方法。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### 45:00–48:00 讨论返回后：mutex 版爬虫

录像很快回到全班，讲师重新共享屏幕并介绍已放在课表上的代码。

> **录像边界：** 分组讨论的实际内容没有出现在所获字幕中，也没有保留计划中的十分钟间隔。本页使用上传录像的时间，不把教学安排的十分钟插入时间轴。

mutex 版将 map 和 mutex 放在 `fetchState` 中。普通 map 不能被随意并发访问，安全性由程序员负责。每次进入时先取得锁，读取这个 URL 是否已经领取，并标记已领取，然后释放锁。若先前已经领取，就返回；否则在锁外抓取网页。

<section class="lecture-slide rag-ppt" id="s2806" aria-labelledby="s2806-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2806-original" title="代码演示 46:46 · 先保存旧值，再把表项写成 true"><img src="assets/screen/mit-6824-02-t2806.webp" width="949" height="563" alt="代码演示 46:46：fetchState、检查和标记 URL 的单一临界区。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2806" title="从 46:46 打开原片（新标签页，原站可能有声音）" aria-label="从 46:46 打开原片（新标签页，原站可能有声音）"><time>46:46</time></a></div></header>
<div>
<h4 id="s2806-title">先保存旧值，再把表项写成 true</h4>
<p>already 保存的是更新前的结果。Unlock 后才看 already，只有领到工作的调用会往下执行 Fetch；旧值不会因为另一人随后进锁而被改写。</p>
</div>
</div>
</div>
</section>

拿到新链接后，为每条链接启动一个 goroutine。另一个关键工具是 `sync.WaitGroup`：启动子工作前 `Add(1)`，子工作退出时 `Done()`，当前调用用 `Wait()` 等这些工作全部完成。这样不会在还有页面等待抓取时就返回。

<section class="lecture-slide rag-ppt" id="s2867" aria-labelledby="s2867-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2867-original" title="代码演示 47:47 · 父调用在哪一行等孩子"><img src="assets/screen/mit-6824-02-t2867.webp" width="949" height="463" alt="代码演示 47:47：WaitGroup 的 Add、defer Done 和 Wait 分列循环前后。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2867" title="从 47:47 打开原片（新标签页，原站可能有声音）" aria-label="从 47:47 打开原片（新标签页，原站可能有声音）"><time>47:47</time></a></div></header>
<div>
<h4 id="s2867-title">父调用在哪一行等孩子</h4>
<p>看红色注释下方实际生效的 go func(u string)。Add(1) 在启动之前，Done 延迟到递归调用返回，Wait 在整个循环之后。注释里还留着先复制到 u2 的另一种写法。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 文件中每次递归调用都有自己的 WaitGroup；父调用等待子调用，子调用又等待其后代，最终形成完成依赖树。课堂用“可以想成内部用了条件变量”帮助理解等待，不是对 Go 标准库内部实现作承诺。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### 48:00–51:00 channel 版：一个 coordinator，多名 worker

另一种组织方式类似 MapReduce：coordinator 管理状态，worker 负责抓取。

开始时创建 channel，并启动一个小 goroutine 把种子 URL 列表送进去，然后当前执行流运行 coordinator。为何种子发送也需要 goroutine？因为这里是无缓冲 channel；若先在同一个执行流发送，再进入接收循环，就会卡住。

<section class="lecture-slide rag-ppt" id="s2929" aria-labelledby="s2929-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2929-original" title="代码演示 48:49 · 第一份任务不是 worker 发的"><img src="assets/screen/mit-6824-02-t2929.webp" width="949" height="259" alt="代码演示 48:49：由匿名函数发送种子，主调用进入协调者。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=2929" title="从 48:49 打开原片（新标签页，原站可能有声音）" aria-label="从 48:49 打开原片（新标签页，原站可能有声音）"><time>48:49</time></a></div></header>
<div>
<h4 id="s2929-title">第一份任务不是 worker 发的</h4>
<p>ConcurrentChannel 创建无缓冲的 []string 通道。小匿名函数只送一个含起始地址的列表，启动它的执行流则走进 coordinator。</p>
</div>
</div>
</div>
</section>

coordinator 独占 `fetched` map，所以不需要锁。它不断接收 URL 列表；列表中每个尚未领取的 URL 都会被标记，并启动一个 worker。计数 `n` 随新工作增加，随收到一份结果减少；直到不再有未回报工作，coordinator 才结束。

worker 调用 `Fetch`，把发现的链接列表发回 channel，然后返回。失败时也会发一个空列表，使 coordinator 知道这个工作已经结束。

> **编者校注：** `n` 起始为 1，首先计入的是种子列表，不是已经存在的抓取 worker。归零判定发生在处理完该消息带来的新 URL 之后。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### 51:00–52:00 问答：一个 channel 会不会使整个程序串行

**问：无缓冲 channel 每次只交接一份结果，其他执行流不是都要等着吗？那是否实际上没有并行？**

<section class="lecture-slide rag-ppt" id="s3077" aria-labelledby="s3077-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3077-original" title="代码演示 51:17 · 把一增一减和错误路径连起来"><img src="assets/screen/mit-6824-02-t3077.webp" width="949" height="794" alt="代码演示 51:17：worker 成功失败分支和 coordinator 的完整余额循环。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3077" title="从 51:17 打开原片（新标签页，原站可能有声音）" aria-label="从 51:17 打开原片（新标签页，原站可能有声音）"><time>51:17</time></a></div></header>
<div>
<h4 id="s3077-title">把一增一减和错误路径连起来</h4>
<p>worker 出错仍发送 []string{}。coordinator 先把 n 设为 1，只有新地址才走 n += 1，处理完整份列表后才 n -= 1。归零就 break，并不等谁来 close。</p>
</div>
</div>
</div>
</section>

答：交付结果时确实需要同步，但昂贵的 `Fetch` 可以同时进行。多个 worker 正在跨网络抓取不同页面，coordinator 只是逐份处理它们的结果。不能把结果交接点的串行化，误认为所有网络工作都串行。

## RPC 隐藏了通信，能隐藏失败吗？

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### 52:00–55:00 RPC 想隐藏什么

接下来讲实验需要的另一个工具：Remote Procedure Call，远程过程调用。

希望客户端调用远端函数，看起来接近本地调用。例如客户端调用 `fn(x,y)`，真正的函数在另一台机器上计算 `x+y`，返回值再传回来；客户端等待后拿到结果，继续运行。

<section class="lecture-slide rag-ppt" id="s3256" aria-labelledby="s3256-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3256-original" title="课堂板书 54:16 · 客户端写一行，服务器做加法"><img src="assets/screen/mit-6824-02-t3256.webp" width="1641" height="640" alt="课堂板书 54:16：调用方赋值与服务端加法函数。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3256" title="从 54:16 打开原片（新标签页，原站可能有声音）" aria-label="从 54:16 打开原片（新标签页，原站可能有声音）"><time>54:16</time></a></div></header>
<div>
<h4 id="s3256-title">客户端写一行，服务器做加法</h4>
<p>目标写成 RPC ≈ PC。左边 z := fn(x,y) 的返回值，来自右侧独立那台机器上的 return x+y。这里还没画任意一条传输箭头。</p>
</div>
</div>
</div>
</section>

客户端称为 caller 或 client，真正执行函数的一方称为 server。理想上，网络边界被藏在调用接口背后。但稍后会看到：失败使两种调用不能完全相同。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### 55:00–58:00 stub、编码与返回路径

客户端实际先进入一个本地封装，即 stub。stub 构造消息，表示要调用哪个函数、参数是什么；把它送过网络，等待响应。

<section class="lecture-slide rag-ppt" id="s3348" aria-labelledby="s3348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3348-original" title="课堂板书 55:48 · 请求如何穿过网络"><img src="assets/screen/mit-6824-02-t3348.webp" width="1643" height="895" alt="课堂板书 55:48：客户端存根将 fn、x、y 打包并递交服务端。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3348" title="从 55:48 打开原片（新标签页，原站可能有声音）" aria-label="从 55:48 打开原片（新标签页，原站可能有声音）"><time>55:48</time></a></div></header>
<div>
<h4 id="s3348-title">请求如何穿过网络</h4>
<p>左侧 stub 下方的小格依次放函数标识、x、y。底部长线从左到右，对端收到的是可还原的参数表示，不是调用者栈上的地址。</p>
</div>
</div>
</div>
</section>

服务器收到消息后，将字节表示解成参数，调用相应函数。函数返回到服务端的调用封装，封装再编码返回值，送回客户端。客户端解码后才从原来的调用返回。这些值与字节表示之间的转换称为 marshalling／unmarshalling。

**问：返回时是否又调用了另外一个 stub？**

答：服务器函数回到先前调用它的那一层，由该层完成返回编码，再回复给仍在等待的客户端 stub。

<section class="lecture-slide rag-ppt" id="s3436" aria-labelledby="s3436-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3436-original" title="课堂板书 57:16 · 反向追踪 x+y"><img src="assets/screen/mit-6824-02-t3436.webp" width="1643" height="895" alt="课堂板书 57:16：完整请求、函数调用和回程解码路线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3436" title="从 57:16 打开原片（新标签页，原站可能有声音）" aria-label="从 57:16 打开原片（新标签页，原站可能有声音）"><time>57:16</time></a></div></header>
<div>
<h4 id="s3436-title">反向追踪 x+y</h4>
<p>右上函数与右下 stub 之间有一进一出的竖线，结果 x+y 进小框，再沿较短的回程箭头抵达左边。左侧 unmarshal 后才把值交回等待的调用者。</p>
</div>
</div>
</div>
</section>

课堂说这些封装通常由工具产生；下面的 Go 示例则展示了通用 `Call` 加手写 `get`／`put` 小封装。

> **编者校注：** Go `net/rpc` 依靠注册与反射、编码库实现通用分派，不要求 Go 编译器为每个业务方法生成专用 stub。保留课堂的分层意图，避免把概述误作具体实现细节。

<span class="lecture-point" id="t3480" tabindex="-1"></span>

### 58:00–60:00 键值示例的客户端

`kv.go` 声明两组请求与回复结构：`PutArgs`／`PutReply`、`GetArgs`／`GetReply`。客户端小函数先连接服务器，填请求，分配回复对象，再调用 `client.Call`。

<section class="lecture-slide rag-ppt" id="s3497" aria-labelledby="s3497-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3497-original" title="代码演示 58:17 · 两副参数与两副回复"><img src="assets/screen/mit-6824-02-t3497.webp" width="949" height="940" alt="代码演示 58:17：四种导出结构和连接函数。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3497" title="从 58:17 打开原片（新标签页，原站可能有声音）" aria-label="从 58:17 打开原片（新标签页，原站可能有声音）"><time>58:17</time></a></div></header>
<div>
<h4 id="s3497-title">两副参数与两副回复</h4>
<p>GetArgs 只有 Key，GetReply 多出 Value；PutArgs 还带 Value，而 PutReply 只有 Err。下方 connect 用 rpc.Dial 连接 tcp 的 :1234。</p>
</div>
</div>
</div>
</section>

`Call` 的三个主要参数是方法名、请求参数以及回复存放位置。例如方法名 `KV.Get` 表示服务器对象上的 Get。RPC 库编码请求、发送、等待、解码，填好回复结构后返回。

Put 的结构基本相同。这样业务代码不必自己处理每一条网络消息的格式与分派。

<section class="lecture-slide rag-ppt" id="s3558" aria-labelledby="s3558-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3558-original" title="代码演示 59:18 · 封装看似接收任意 key，实际写死了"><img src="assets/screen/mit-6824-02-t3558.webp" width="949" height="694" alt="代码演示 59:18：客户端 Get 和 Put 的常量实参与 Call。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3558" title="从 59:18 打开原片（新标签页，原站可能有声音）" aria-label="从 59:18 打开原片（新标签页，原站可能有声音）"><time>59:18</time></a></div></header>
<div>
<h4 id="s3558-title">封装看似接收任意 key，实际写死了</h4>
<p>看两行 args :=：Get 填 subject，Put 填 subject 与 6.824。Call 收到方法名及两个本地指针；get 最后只取 reply.Value，没有把 reply.Err 交给上层。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 实际下载的 `kv.go` 中，`get(key)` 和 `put(key,val)` 仍把 `subject`、`6.824` 写死在请求里，正好符合 `main` 的演示调用，但不是可泛化的客户端实现。这里说明它的演示结构，不把它当作新版实验骨架。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### 60:00–63:00 服务器注册、并发 handler 与锁

服务端结构 `KV` 里有 map 和 mutex。启动时分配对象、建立 map，再在新建的 `rpcs` 上调用 `rpcs.Register(kv)`，让 RPC 系统知道哪些方法可以调用。Go 用首字母大写表达导出；RPC 方法还要满足库要求的签名。

服务器监听 TCP 端口并接受连接，将连接交给 `ServeConn`。收到请求后，RPC 系统找到目标方法，解码参数并调用它，再编码回复。

<section class="lecture-slide rag-ppt" id="s3676" aria-labelledby="s3676-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3676-original" title="代码演示 61:16 · 注册对象与处理连接不是同一层"><img src="assets/screen/mit-6824-02-t3676.webp" width="949" height="647" alt="代码演示 61:16：新建 RPC 服务器、注册对象、监听并接受 TCP 连接。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3676" title="从 61:16 打开原片（新标签页，原站可能有声音）" aria-label="从 61:16 打开原片（新标签页，原站可能有声音）"><time>61:16</time></a></div></header>
<div>
<h4 id="s3676-title">注册对象与处理连接不是同一层</h4>
<p>先 rpc.NewServer()，再 rpcs.Register(kv)。监听器的循环用 Accept 取连接，成功才 go rpcs.ServeConn(conn)；这个 go 对应连接，连接内的请求分派由库完成。</p>
</div>
</div>
</div>
</section>

Get handler 一开始取得锁，因为多个客户端可能同时调用 Get 或 Put，RPC 系统会并发执行请求。它查询 map：存在时返回值和成功，不存在则返回 `ErrNoKey`。回复随后沿相反路径送到客户端。

<section class="lecture-slide rag-ppt" id="s3768" aria-labelledby="s3768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3768-original" title="代码演示 62:48 · 没有这个键，handler 也返回 nil"><img src="assets/screen/mit-6824-02-t3768.webp" width="949" height="720" alt="代码演示 62:48：并发 Get 和 Put 两个方法、同一把锁及回复字段。" /></figure>
<div><span>代码演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3768" title="从 62:48 打开原片（新标签页，原站可能有声音）" aria-label="从 62:48 打开原片（新标签页，原站可能有声音）"><time>62:48</time></a></div></header>
<div>
<h4 id="s3768-title">没有这个键，handler 也返回 nil</h4>
<p>Get 的 else 写入 ErrNoKey 和空字符串，函数本身最后 return nil。再看下半的 Put：两个方法用的是同一个接收者的 kv.mu，不是各自一把锁。</p>
</div>
</div>
</div>
</section>

这个例子就是一个极小的键值服务器。它展示了 RPC 管道，但尚未解决复杂失败问题。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### 63:00–65:00 失败后的至少一次与至多一次

最后一个重要问题是 RPC 在失败时的语义。客户端发出请求，服务器发生故障，客户端迟迟收不到回复：它不知道操作究竟执行过没有。

一种策略是自动重试，直到执行至少一次；这样同一个操作也可能执行多次，对许多应用并不合适。

另一种是至多一次：操作执行零次或一次，不能超过一次。常见办法是识别重复请求，避免对同一个逻辑请求重复执行。例如网络短暂中断后，原请求与重发请求都到达，服务器要能辨别它们。

<section class="lecture-slide rag-ppt" id="s3886" aria-labelledby="s3886-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3886-original" title="课堂板书 64:46 · 至多一次要处理 duplicate"><img src="assets/screen/mit-6824-02-t3886.webp" width="1642" height="541" alt="课堂板书 64:46：至少一次和至多一次，后者标有重复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=3886" title="从 64:46 打开原片（新标签页，原站可能有声音）" aria-label="从 64:46 打开原片（新标签页，原站可能有声音）"><time>64:46</time></a></div></header>
<div>
<h4 id="s3886-title">至多一次要处理 duplicate</h4>
<p>上面已有 at-least-once，第二行写 at-most-once，旁注 duplicate。对客户端而言重复的是同一个意图；对服务器而言却可能是两次送达。</p>
</div>
</div>
</div>
</section>

> **编者校注：** “一直重试便至少执行一次”需要服务和通信最终恢复等推进条件。永久故障时，重试本身不能保证完成。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### 65:00–67:07 恰好一次、Go RPC 的边界与结束

理想上，程序员希望像普通过程调用一样，只产生一次效果。但在分布式环境下，这通常需要保留状态，并处理服务器故障和恢复，成本与复杂性都更高。课堂提到后续当年的 Lab 3 会探索这种能力。

Go 的 `net/rpc` 不会因为调用失败就自动重发业务请求。一次请求经 TCP 发送，服务器可能执行，也可能没有执行；出错时调用者收到错误。如果应用决定再发一次，处理潜在重复就成为应用的责任。

所以，**RPC 可以使通信写起来像过程调用，却不能把部分失败也隐藏成普通过程调用。** 这正是分布式系统暴露出来的差异。

<section class="lecture-slide rag-ppt" id="s4009" aria-labelledby="s4009-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4009-original" title="课堂板书 66:49 · 开场的约等号换成了不等号"><img src="assets/screen/mit-6824-02-t4009.webp" width="1643" height="895" alt="课堂板书 66:49：三个执行次数约定及 RPC 不等于 PC 的结语。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=oZR76REwSyA&amp;t=4009" title="从 66:49 打开原片（新标签页，原站可能有声音）" aria-label="从 66:49 打开原片（新标签页，原站可能有声音）"><time>66:49</time></a></div></header>
<div>
<h4 id="s4009-title">开场的约等号换成了不等号</h4>
<p>第三行 exactly-once 旁添 hard!，下面明确标了 Lab 3。沿右边大弧线落到底部，是 RPC ≠ PC。写法接近，不代表故障下也像本地调用。</p>
</div>
</div>
</div>
</section>

讲师结束正式授课，让需要去下一堂课的同学离开，并表示会留下回答问题。上传录像在祝大家 Lab 1 顺利之后结束，没有进一步问答内容。

> **版本提示：** 2021 Lab 3 对应当年的复制 KV；本路线的 2026 Lab 2 是新加的单机 KV 桥接，采用版本化 Put 与 `ErrMaybe`，不沿用这里口头概述的接口。见 [Lab 2 实验说明](#/c/mit-6.824-2021/lab/kvsrv?v=zh)。

## 引用与校订说明

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 2: RPC and Threads*。视频 ID `oZR76REwSyA`；元数据与视频入口集中在[公共资料](#/c/mit-6.824-2021)。本页为按顺序的中文整理，删去重复口头填充语。
- 原始英文 ASR：`sources/lec02-2021.en-orig.json3`；规范化文本、JSON、VTT 位于 `sources/lec02-captions-2021/`。1898 条，00:01.199–67:08.640；末条超过元数据整数时长 1.640 秒，不截改原始时间。开头约一秒无字幕，不补造内容。
- 字幕与课堂画面对读，尤其区分了屏幕上临时插入的 `count = i` 与发布版程序。字幕频繁把 threads 识别为 threats／frets，把 mutex、goroutine、WaitGroup、stub 等识别成普通词，按官方讲义和代码规范化。无法可靠确定的学生姓名未扩写。
- 课堂顺序以字幕为准；技术校订对照 [l-rpc.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-rpc.txt)、[crawler.go](http://nil.csail.mit.edu/6.824/2021/notes/crawler.go)、[kv.go](http://nil.csail.mit.edu/6.824/2021/notes/kv.go)、[condvar.tar.gz](http://nil.csail.mit.edu/6.824/2021/notes/condvar.tar.gz)。书面讲义的事件驱动替代方案、XID 回收等扩展未伪装为课堂讲授。
- 本视频元数据独立标注 CC Attribution。正文内的额外解释以编者校注或版本提示区分。


- 画面取自 MIT 6.824: Distributed Systems 频道发布的 [Spring 2021 本讲原片](https://www.youtube.com/watch?v=oZR76REwSyA)。选取 31 幅，按内容裁去工具栏、遮去无关角标和人物小窗。每幅标出的秒数可直达原片采样点，不表示开始书写或换页时间。图旁说明是编者读图，非课堂引语；画面与课程原作归相应权利人，不推定视频 CC 的具体版本。未核音。
