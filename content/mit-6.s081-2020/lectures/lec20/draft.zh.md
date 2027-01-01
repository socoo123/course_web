---
source: MIT 6.S081 Fall 2020 LEC20 英文自动字幕；官方 slides 与 Biscuit 论文用于术语、数字校对
video: Kernels and High-Level-Languages (HLL) · 94:28 · Frans Kaashoek
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 32 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 20 讲 · 内核与高级语言

两个线程还在用同一个缓冲区，谁敢先释放它？把决定交给垃圾收集器，又该怎样保证内核不会在持锁时耗尽堆？Frans 用 Biscuit 的设计和测量逐步回答这两个问题。

**读图约定。** 实拍按录像时码排列，红笔来自课堂；课表原页按 PDF 物理页链接，并另标右下角的幻灯片页脚。页脚 **21/62** 把堆逐步填满，跨 PDF 第 21–25 页；**26/62** 逐条展开实现经验，跨第 30–31 页。其他页一一对应，因此 62 张幻灯片共有 67 个物理页。过页补读与问答回翻分别标出。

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

## 换掉 C，哪些收益和代价值得测

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　为什么值得重新问内核该用什么语言

Frans 请愿意的同学打开摄像头，希望远程授课也尽量保有课堂交流的气氛。本次使用幻灯片，讨论他与 Robert Morris、Cody Cutler 合作的 Biscuit 论文；Cody 是主要作者，也曾多次担任这门课的助教。讲者提到，介绍自己的研究并不是他最习惯的授课方式，但这项工作的起点确实来自 6.S081／6.828 学生反复提出的问题。

<section class="lecture-slide rag-ppt" id="s0044" aria-labelledby="s0044-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0044-original" title="课堂投屏 · 1/62 00:44 · 题目里的 UNIX 限定了比较对象"><img src="assets/screen.local/s081-20-s0044.webp" width="1665" height="768" alt="课堂投屏 · 1/62 00:44：标题强调的是用高级语言写一个 UNIX 内核。" /></figure>
<div><span>课堂投屏 · 1/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=44" title="从 00:44 打开原片（新标签页，原站可能有声音）" aria-label="从 00:44 打开原片（新标签页，原站可能有声音）"><time>00:44</time></a></div></header>
<div>
<h4 id="s0044-title">题目里的 UNIX 限定了比较对象</h4>
<p>标题强调的是用高级语言写一个 UNIX 内核。下方列出 Cutler、Kaashoek 和 Morris；这不是让 xv6 用户程序改用 Go 的实验。右下角的 1/62 从这里开始计数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 1 页印刷原图</summary><figure class="diagram" id="p01-original" title="课表课件 p.1 · 课件题名与论文题名略有不同"><img src="assets/slides.local/s081-20-p01.webp" width="1800" height="1013" alt="课表课件 p.1：封面写的是 UNIX，论文题名用的是 POSIX。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表课件 · 第 1 页</a><span>页脚 1/62</span></div></header>
<div>
<h4 id="p01-title">课件题名与论文题名略有不同</h4>
<p>封面写的是 UNIX，论文题名用的是 POSIX。下文把两者联系起来的是传统单体内核和它向应用提供的那部分 POSIX 接口。</p>
</div>
</div>
</div>
</section>

那个问题是：**为什么内核一定要用 C？** 做实验时，大家可能花很久寻找一个错误，然后发现若使用另一种语言，似乎根本不会允许自己写出这种代码。操作系统研究者也一直争论该选什么语言，只是观点很多，可供比较的事实不够。论文并不打算用一句话宣布某种语言获胜，而是希望提供数据，让争论能落实到具体收益与代价。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="课表课件 p.2 · 把语言之争变成两个设计约束"><img src="assets/slides.local/s081-20-p02.webp" width="1800" height="1013" alt="课表课件 p.2：下方两行要合在一起读：让收集器负责内存回收，同时保留单体 Unix 的组织形式。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表课件 · 第 2 页</a><span>页脚 2/62</span></div></header>
<div>
<h4 id="p02-title">把语言之争变成两个设计约束</h4>
<p>下方两行要合在一起读：让收集器负责内存回收，同时保留单体 Unix 的组织形式。前一项正是要测的变化，后一项是尽量固定的条件。</p>
</div>
</div>
</div>
</section>

为此，作者决定写一个新内核。语言必须包含自动内存管理，也就是由垃圾收集器负责回收，而非每次都由程序员决定何时 `free`。与此同时，内核组织仍然沿用传统的单体 Unix 结构。这样，后面比较时尽量只改变实现语言，不同时引入完全不同的操作系统架构。可以先把它想成一个功能更丰富、认真做过性能优化的 xv6。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　C 给内核什么，又把什么责任交给程序员

xv6 为教学简洁保留了许多线性查找，甚至某些代价较大的算法。想研究高性能内核，不能直接把这些做法照搬，然后把慢归咎于语言。Biscuit 从一开始就要追求更强的功能和更好的性能。讲者会先补足背景，再进入设计细节，并欢迎大家随时提问。

Windows、Linux 和 BSD 等常见内核大量使用 C。它的吸引力是控制力：分配、释放内存由程序员决定；源程序里几乎没有看不见的大段运行时代码，读 C 时常能想象编译出来的机器指令；可以直接操作页表项位或设备寄存器；依赖很少。就像 xv6 的启动，只需要少量汇编准备好环境，很快就能执行 C。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="课表课件 p.3 · 从三类现有内核选对照"><img src="assets/slides.local/s081-20-p03.webp" width="1800" height="1013" alt="课表课件 p.3：Windows、Linux 和 BSD 都是大量使用 C 的内核实例。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表课件 · 第 3 页</a><span>页脚 3/62</span></div></header>
<div>
<h4 id="p03-title">从三类现有内核选对照</h4>
<p>Windows、Linux 和 BSD 都是大量使用 C 的内核实例。这份名单能说明 C 的普及程度；要知道换语言会怎样，还要另找比较方法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表课件 p.4 · 什么叫程序员有控制权"><img src="assets/slides.local/s081-20-p04.webp" width="1800" height="1013" alt="课表课件 p.4：第一行与第三行分别指向对象的寿命和内存地址。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表课件 · 第 4 页</a><span>页脚 4/62</span></div></header>
<div>
<h4 id="p04-title">什么叫程序员有控制权</h4>
<p>第一行与第三行分别指向对象的寿命和内存地址。程序员能明确决定何时归还对象，也能按硬件规定的位置与格式改一项页表；少量启动依赖是另一项好处。</p>
</div>
</div>
</div>
</section>

这些优点的另一面是安全责任。数组后面多写几个字节、栈上的写入越界、对象释放后仍被其他代码使用，都可能成为漏洞。线程共享动态对象尤其难处理：一条线程不再需要对象，不代表别的线程也不再需要。程序员必须决定谁负责回收，以及什么时候回收才真正安全。C 允许精确控制这些事，却不替程序员证明决定是正确的。

<section class="lecture-slide rag-ppt" id="s0346" aria-labelledby="s0346-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0346-original" title="课堂投屏 · 5/62 05:46 · 线程共享让最后一次使用难以确定"><img src="assets/screen.local/s081-20-s0346.webp" width="1642" height="821" alt="课堂投屏 · 5/62 05:46：最下面一条小圆点把线程和动态内存放在一起。" /></figure>
<div><span>课堂投屏 · 5/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=346" title="从 05:46 打开原片（新标签页，原站可能有声音）" aria-label="从 05:46 打开原片（新标签页，原站可能有声音）"><time>05:46</time></a></div></header>
<div>
<h4 id="s0346-title">线程共享让最后一次使用难以确定</h4>
<p>最下面一条小圆点把线程和动态内存放在一起。若 A 决定释放时 B 仍留着指针，B 的下一次读就可能碰到别人的数据。下面的 40 只统计特定年份、特定影响的漏洞。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　内存安全能消掉什么错误

xv6 的很多结构预先静态分配，动态对象生命周期的复杂性比生产内核少一些，但越界和释放后使用仍然会出现。讲者联系同学们在写时复制实验里的经历：页面引用与释放时机一旦处理不对，就会出现难查的 use-after-free。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 5 页印刷原图</summary><figure class="diagram" id="p05-original" title="课表课件 p.5 · 先辨认失效方式，再看漏洞数量"><img src="assets/slides.local/s081-20-p05.webp" width="1800" height="1013" alt="课表课件 p.5：上方列出缓冲区溢出、释放后使用和共享动态对象的管理难题。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表课件 · 第 5 页</a><span>页脚 5/62</span></div></header>
<div>
<h4 id="p05-title">先辨认失效方式，再看漏洞数量</h4>
<p>上方列出缓冲区溢出、释放后使用和共享动态对象的管理难题。底部特意定义了 execute-code CVE：考察的是攻击者能否借它在内核里执行代码，并非当年全部缺陷。</p>
</div>
</div>
</div>
</section>

作者研究论文时查看了 2017 年公布的 Linux 内核漏洞，其中有 40 个与这类内存安全错误有关，可能产生严重后果。高级语言的价值在于改变错误的后果或让错误根本无从发生：越界操作会被运行时检查拦下，可能引发 panic；由 GC 负责回收的对象不会在仍然可达时被正常回收。因此不能简单把“会崩溃”与“允许攻击者控制内核”视为同一种失败。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="课表课件 p.6 · 这句反事实到底否定了什么"><img src="assets/slides.local/s081-20-p06.webp" width="1800" height="1013" alt="课表课件 p.6：中间的断言限定在前页那 40 例及其恶意代码执行后果。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表课件 · 第 6 页</a><span>页脚 6/62</span></div></header>
<div>
<h4 id="p06-title">这句反事实到底否定了什么</h4>
<p>中间的断言限定在前页那 40 例及其恶意代码执行后果。若同一越界改为触发检查，程序仍可能停掉；课件稍后会把这种结果和错误本身消失分开统计。</p>
</div>
</div>
</div>
</section>

除了内存安全，高级语言还提供自动回收、并发支持和更好的抽象。例如 Go 的接口、其他语言的类，都有助于组织模块。于是自然会追问：既然如此，为什么 xv6 或 Linux 不直接使用 Go、Java、Python？答案之一是这些便利有运行时成本，通常称为 **HLL tax，高级语言额外开销**。下一步必须把这个词拆成可测量的东西。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="课表课件 p.7 · 自动回收只占四行中的一行"><img src="assets/slides.local/s081-20-p07.webp" width="1800" height="1013" alt="课表课件 p.7：类型安全约束可执行的操作，垃圾收集处理可达对象的寿命。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表课件 · 第 7 页</a><span>页脚 7/62</span></div></header>
<div>
<h4 id="p07-title">自动回收只占四行中的一行</h4>
<p>类型安全约束可执行的操作，垃圾收集处理可达对象的寿命。另两行谈并发与抽象，例如能否把工作交给另一条执行流、让不同实现满足同一接口。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 8 页印刷原图</summary><figure class="diagram" id="p08-original" title="课表课件 p.8 · 先问能不能做，再问要花多少时间"><img src="assets/slides.local/s081-20-p08.webp" width="1800" height="1013" alt="课表课件 p.8：下半页列出直接访问内存、手写汇编、并发与并行的限制，这些会影响内核能否实现。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表课件 · 第 8 页</a><span>页脚 8/62</span></div></header>
<div>
<h4 id="p08-title">先问能不能做，再问要花多少时间</h4>
<p>下半页列出直接访问内存、手写汇编、并发与并行的限制，这些会影响内核能否实现。上方的检查和 GC 则要在能跑起来之后再用性能数据衡量。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　“语言额外开销”不只是垃圾收集

访问数组要检查索引，使用指针可能要检查是否为空，某些类型转换需要动态判断；垃圾收集则需要追踪对象、区分仍在使用与可以回收的内存。这些工作都消耗 CPU。问题不仅是平均速度，还包括执行是否被收集工作延迟。

<section class="lecture-slide rag-ppt" id="s0555" aria-labelledby="s0555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0555-original" title="课堂投屏 · 8/62 09:15 · 同为额外工作，触发时机不同"><img src="assets/screen.local/s081-20-s0555.webp" width="1187" height="785" alt="课堂投屏 · 8/62 09:15：第一组把边界、转换、空指针检查写在一起，GC 单列一行。" /></figure>
<div><span>课堂投屏 · 8/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=555" title="从 09:15 打开原片（新标签页，原站可能有声音）" aria-label="从 09:15 打开原片（新标签页，原站可能有声音）"><time>09:15</time></a></div></header>
<div>
<h4 id="s0555-title">同为额外工作，触发时机不同</h4>
<p>第一组把边界、转换、空指针检查写在一起，GC 单列一行。前者可能跟在一次普通访问旁，后者可能在一连串分配之后才明显增加成本。</p>
</div>
</div>
</div>
</section>

另外，高级语言与内核可能有接口上的不匹配。内核要访问设备与特定内存，需要手写启动或上下文切换汇编；语言若完全禁止这些能力，就难以落地。并发模型也可能不合适：前面调度课里一条线程把锁的责任交给另一条线程，这种模式在普通应用里不常见，却会出现在内核中。

所以研究目标同时包含安全、可编程性和性能，而不是只测一项微基准。这里需要接近高性能生产内核的实现。若拿原本就慢的 xv6，与另一个同样慢的 Go 内核比较，结果主要反映算法与实现简化，并不能说明 Go 与 C 的差距。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="课表课件 p.9 · 限定在接近生产用途的实现上测量"><img src="assets/slides.local/s081-20-p09.webp" width="1800" height="1013" alt="课表课件 p.9：三个小点分别要求观察安全、编程难度和性能。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表课件 · 第 9 页</a><span>页脚 9/62</span></div></header>
<div>
<h4 id="p09-title">限定在接近生产用途的实现上测量</h4>
<p>三个小点分别要求观察安全、编程难度和性能。左下角另起一行的 production-grade 很关键：数据结构过于简化时，算法差距可能把语言差距完全盖住。</p>
</div>
</div>
</div>
</section>

已有研究确实测过用户程序采用高级语言的代价，但内核对内存管理与并发的要求有自身特点。讲者因此强调：不能把用户程序上的语言比较原封不动搬来，作为内核选型的答案。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="课表课件 p.10 · 用户程序的结果不能直接搬进内核"><img src="assets/slides.local/s081-20-p10.webp" width="1800" height="1013" alt="课表课件 p.10：上方是用户程序方面的已有研究；中间用内存管理举例。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表课件 · 第 10 页</a><span>页脚 10/62</span></div></header>
<div>
<h4 id="p10-title">用户程序的结果不能直接搬进内核</h4>
<p>上方是用户程序方面的已有研究；中间用内存管理举例。应用还能向操作系统求助，内核耗尽自己的堆时，却得自己维持回收和调度的进展。</p>
</div>
</div>
</div>
</section>

## 怎样让 Biscuit 与 Linux 做相近的工作

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　为什么已有高级语言内核还不能回答问题

用高级语言写内核并不是新发明，从早期 Lisp machine 到多种研究系统，都已有很长历史。然而许多项目的目的在于探索新架构、新隔离方式或新接口，性能评价主要针对这些新设计，而不是在结构相同的条件下比较语言。改变语言同时改变架构，得到的差距很难归因。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="课表课件 p.11 · 能做出内核与测出语言代价是两件事"><img src="assets/slides.local/s081-20-p11.webp" width="1800" height="1013" alt="课表课件 p.11：从 Singularity、J-Kernel 读到 Tock、KaffeOS，页上有许多先例。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表课件 · 第 11 页</a><span>页脚 11/62</span></div></header>
<div>
<h4 id="p11-title">能做出内核与测出语言代价是两件事</h4>
<p>从 Singularity、J-Kernel 读到 Tock、KaffeOS，页上有许多先例。第三行强调缺的证据：在可比的工作路径上，换掉 C 后到底得失多少。</p>
</div>
</div>
</div>
</section>

理想实验似乎是把一个生产级 C 内核完整重写成高级语言版本，再做比较；但小型研究团队不可能复制 Linux 社区长期投入的开发规模、硬件支持和细节优化。因此作者退而求其次：构建高级语言内核，保留与 Linux 相近的重要结构，把测试涉及的路径优化到相近的性能范围，再研究语言开销。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="课表课件 p.12 · 理想对照为何难以取得"><img src="assets/slides.local/s081-20-p12.webp" width="1800" height="1013" alt="课表课件 p.12：第一行要求一个像 Linux 那样成熟的 C 参照物，第二行承认团队无法再建出同样完整的高级语言产品。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表课件 · 第 12 页</a><span>页脚 12/62</span></div></header>
<div>
<h4 id="p12-title">理想对照为何难以取得</h4>
<p>第一行要求一个像 Linux 那样成熟的 C 参照物，第二行承认团队无法再建出同样完整的高级语言产品。这里说的是实验规模的限制，不是语言能力的上限。</p>
</div>
</div>
</div>
</section>

这个办法有明确风险。Biscuit 与 Linux 终究不是同一套功能，缺少的功能、不同的设计取舍，都可能改变数字。因此即使测到吞吐量接近，也不能声称做出了严格的语言胜负判断。研究能提供的是比直觉更多的证据，以及对差距来源更深入的理解。

<section class="lecture-slide rag-ppt" id="s0862" aria-labelledby="s0862-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0862-original" title="课堂投屏 · 13/62 14:22 · 先优化，再量语言差异"><img src="assets/screen.local/s081-20-s0862.webp" width="1246" height="844" alt="课堂投屏 · 13/62 14:22：先让关键部件接近 Linux，再把性能调到相近范围，之后才轮到测量。" /></figure>
<div><span>课堂投屏 · 13/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=862" title="从 14:22 打开原片（新标签页，原站可能有声音）" aria-label="从 14:22 打开原片（新标签页，原站可能有声音）"><time>14:22</time></a></div></header>
<div>
<h4 id="s0862-title">先优化，再量语言差异</h4>
<p>先让关键部件接近 Linux，再把性能调到相近范围，之后才轮到测量。最下方的 Risk 提醒，生产系统补齐功能后，测出的差距可能变。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 13 页印刷原图</summary><figure class="diagram" id="p13-original" title="课表课件 p.13 · 最后一行给实验结论加了边界"><img src="assets/slides.local/s081-20-p13.webp" width="1800" height="1013" alt="课表课件 p.13：这里用的是 roughly similar。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表课件 · 第 13 页</a><span>页脚 13/62</span></div></header>
<div>
<h4 id="p13-title">最后一行给实验结论加了边界</h4>
<p>这里用的是 roughly similar。即便某几个应用吞吐接近，也不能断言两个内核在多核规模、设备支持和安全策略上等价。</p>
</div>
</div>
</div>
</section>

讲者停下来询问是否有问题，再转入具体方法。这里没有可辨认的学生提问；课堂是在提醒大家，后面每一项测量都要记住它能回答什么、不能回答什么。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　相同应用、相同系统调用，以及为什么选 Go

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 14 页印刷原图</summary><figure class="diagram" id="p14-original" title="课表课件 p.14 · 以相同的请求进入两套内核"><img src="assets/slides.local/s081-20-p14.webp" width="1800" height="1013" alt="课表课件 p.14：先沿两根黑箭头从橙色 NGINX 向下走，跨过的都是 POSIX 接口。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">课表课件 · 第 14 页</a><span>页脚 14/62</span></div></header>
<div>
<h4 id="p14-title">以相同的请求进入两套内核</h4>
<p>先沿两根黑箭头从橙色 NGINX 向下走，跨过的都是 POSIX 接口。左右两列真正不同的部分放在虚线下：高级语言内核与 Linux。</p>
</div>
</div>
</div>
</section>

比较两边时，上层运行同一应用，例如 NGINX Web 服务器。Biscuit 提供 Linux 所支持接口的一个子集，尽量保持系统调用参数与调用约定相同，让应用产生相同的系统调用工作。两边内核负责完成这些请求，再测量各自代价。即便这样，作者仍要花很多时间消除实现差异带来的不公平。**版本说明：** 这里讲的是对齐负载的目标，不是说所有应用源码都一字未动。论文 §8.3 记载，由于 Biscuit 不支持 `select`，他们把 Redis 改为使用 `poll`。

<section class="lecture-slide rag-ppt" id="s0978" aria-labelledby="s0978-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0978-original" title="投屏批注 · 14/62 16:18 · 红色双箭头只连着下面两块"><img src="assets/screen.local/s081-20-s0978.webp" width="1376" height="398" alt="投屏批注 · 14/62 16:18：左侧手写 Biscuit 指向紫框，上方两边都是 NGINX。" /></figure>
<div><span>投屏批注 · 14/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=978" title="从 16:18 打开原片（新标签页，原站可能有声音）" aria-label="从 16:18 打开原片（新标签页，原站可能有声音）"><time>16:18</time></a></div></header>
<div>
<h4 id="s0978-title">红色双箭头只连着下面两块</h4>
<p>左侧手写 Biscuit 指向紫框，上方两边都是 NGINX。中间的双箭头表示比较两种内核完成同一类工作的代价；两套内核并不通过这条线互发请求。</p>
</div>
</div>
</div>
</section>

为什么选 Go？首先它编译成机器代码，不依赖 Python 式解释执行路径，而且编译器生成的代码质量不错。其次，它面向系统编程，与汇编或外部代码交互方便，并发支持也足够灵活。还有一条对本研究特别重要：它确实有垃圾收集器，能够用来回答“内核采用自动内存管理究竟需要付出什么”这个问题。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 15 页印刷原图</summary><figure class="diagram" id="p15-original" title="课表课件 p.15 · Go 的哪两项会在后半讲再次出现"><img src="assets/slides.local/s081-20-p15.webp" width="1800" height="1013" alt="课表课件 p.15：倒数两条是静态分析容易做和并发标记清扫 GC。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">课表课件 · 第 15 页</a><span>页脚 15/62</span></div></header>
<div>
<h4 id="p15-title">Go 的哪两项会在后半讲再次出现</h4>
<p>倒数两条是静态分析容易做和并发标记清扫 GC。前者后来帮助估计堆上界，后者既简化共享对象回收，也会消耗时间和内存。</p>
</div>
</div>
</div>
</section>

讲者回顾项目开始时的环境：当时 Rust 的流行程度、成熟度与稳定性尚不如后来。这个历史选择不表示 Rust 不适合写内核，而是说明选型与研究发生的时间有关。若现在重新开始，Rust 当然值得考虑；但语言是否适合工程，与它是否能回答同一个研究问题，还需要区分。

<section class="lecture-slide rag-ppt" id="s1029" aria-labelledby="s1029-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1029-original" title="课堂投屏 · 15/62 17:09 · 页尾还留了 Rust 这个选项"><img src="assets/screen.local/s081-20-s1029.webp" width="1244" height="730" alt="课堂投屏 · 15/62 17:09：编译成机器码、与汇编互调、方便并发，都是系统语言可取的特性。" /></figure>
<div><span>课堂投屏 · 15/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1029" title="从 17:09 打开原片（新标签页，原站可能有声音）" aria-label="从 17:09 打开原片（新标签页，原站可能有声音）"><time>17:09</time></a></div></header>
<div>
<h4 id="s1029-title">页尾还留了 Rust 这个选项</h4>
<p>编译成机器码、与汇编互调、方便并发，都是系统语言可取的特性。Rust 单列在候选项下方；不用追踪式 GC 的设计，无法直接回答这里关于 GC 开销的问题。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　Rust 是否会更快，以及先记住自己的实验错误

Rust 同样面向系统编程，运行时较小，能生成高效代码。它通过所有权与类型系统避免依赖垃圾收集，因而绕开了本研究特别想量化的 GC 成本。Biscuit 的研究不是预先认定“GC 一定不能用”，而是实际测量它是否真的不可接受。

**学生问：** 如果用 Rust 重写 Linux，并投入同等程度的优化，会不会比 C 版本更快？

**讲者答：** 这只能推测，因为没有做这个实验。他不预期一定超过 C，更可能处于相近范围。C 非常底层，许多 Rust 能实现的优化也可以用 C 表达。但这不是实测结论，不能把这种判断当成论文证明。

接着，Frans 把问题交还给学生：回想实验里那些花掉大量时间的错误，哪些可能被高级语言避免？不要只凭对某种语言的好恶回答，而是选一个自己真正遇到的故障，想清楚其原因。讲者计划在结尾重新讨论这个问题，也欢迎立刻提出经验。这给后面的实现介绍设定了一个观察角度：语言提供的便利到底对应哪一种真实开发困难？

## 从用户线程走到裸机上的 Go 运行时

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　用户程序仍是普通程序，内核线程变成 goroutine

大家可以把最痛苦的实验错误记在心里，再看 Biscuit 的组织。它仍然有用户空间和内核空间，是传统单体内核。用户程序可以使用任意语言；这篇论文拿来测试的程序主要是现成的 C 程序，而不是要求应用也改写为 Go。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="课表课件 p.16 · 先在没有笔迹的结构图上找到边界"><img src="assets/slides.local/s081-20-p16.webp" width="1800" height="1013" alt="课表课件 p.16：橙框各是一个用户进程，里面的绿块代表线程。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=16" title="打开课表 PDF 第 16 页（新标签页）">课表课件 · 第 16 页</a><span>页脚 16/62</span></div></header>
<div>
<h4 id="p16-title">先在没有笔迹的结构图上找到边界</h4>
<p>橙框各是一个用户进程，里面的绿块代表线程。沿黑箭头越过虚线上的 POSIX 接口，蓝色部分是 Biscuit 的内核功能，底下红色长条是 Go runtime。</p>
</div>
</div>
</div>
</section>

与一个用户进程通常只有一条执行线程的基础 xv6 不同，Biscuit 支持一个地址空间中存在多条用户线程。每条用户线程在内核中都有对应线程，用来执行系统调用等工作。这些内核线程采用 Go 的 goroutine。概念上它们仍是执行上下文，区别在于调度、切换以及条件变量等支持由 Go runtime 提供，而不是由 Biscuit 从头重新实现。

<section class="lecture-slide rag-ppt" id="s1358" aria-labelledby="s1358-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1358-original" title="投屏批注 · 16/62 22:38 · 从左边一个绿色小块出发"><img src="assets/screen.local/s081-20-s1358.webp" width="1154" height="689" alt="投屏批注 · 16/62 22:38：红线从一条用户线程弯到内核里。" /></figure>
<div><span>投屏批注 · 16/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1358" title="从 22:38 打开原片（新标签页，原站可能有声音）" aria-label="从 22:38 打开原片（新标签页，原站可能有声音）"><time>22:38</time></a></div></header>
<div>
<h4 id="s1358-title">从左边一个绿色小块出发</h4>
<p>红线从一条用户线程弯到内核里。上方的 gcc 与划线的 in C 提醒你，应用仍可用 C；对应到内核执行上下文，不等于把用户程序本身变成 Go 代码。</p>
</div>
</div>
</div>
</section>

这立即引出启动依赖：普通 Go 程序运行在已有操作系统之上，runtime 可以向下请求内存等服务；Biscuit 本身就是内核，下面只剩硬件。机器启动后要先让 runtime 有能力工作，再让它支持内核代码。这里不能凭一句“Go 已编译成机器码”就认为所有依赖都消失了，后面需要一层很薄的适配代码来补上。

<section class="lecture-slide rag-ppt" id="s1427" aria-labelledby="s1427-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1427-original" title="投屏批注 · 16/62 23:47 · 调度器从哪儿来，它自己又站在哪里？"><img src="assets/screen.local/s081-20-s1427.webp" width="1559" height="770" alt="投屏批注 · 16/62 23:47：右侧红箭头从 Go runtime 引出 goroutines，下面另添 bare hardware。" /></figure>
<div><span>投屏批注 · 16/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1427" title="从 23:47 打开原片（新标签页，原站可能有声音）" aria-label="从 23:47 打开原片（新标签页，原站可能有声音）"><time>23:47</time></a></div></header>
<div>
<h4 id="s1427-title">调度器从哪儿来，它自己又站在哪里？</h4>
<p>右侧红箭头从 Go runtime 引出 goroutines，下面另添 bare hardware。Biscuit 省去了自写一整套线程调度器的工作，却不能再指望下面还有操作系统替 runtime 准备内存。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　shim、功能规模和系统调用接口提问

这层适配叫 **shim**。它给 runtime 提供启动所需的服务，让原本以为自己运行在 OS 上面的 runtime 能在裸机上建立堆等基础设施。等基础环境就绪，内核的大部分工作仍可以按正常 Go 代码编写。

Biscuit 有虚拟内存、支持 `mmap` 的映射管理、日志文件系统、网络协议栈和设备驱动。规模约 28,000 行 Go、58 个系统调用，明显超出 xv6。讲者对 xv6 的调用数只作了口头估计，这里不把该估计作为精确版本统计。

<section class="lecture-slide rag-ppt" id="s1502" aria-labelledby="s1502-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1502-original" title="投屏批注 · 16/62 25:02 · 补上左下角的 shim，架构才闭合"><img src="assets/screen.local/s081-20-s1502.webp" width="1621" height="807" alt="投屏批注 · 16/62 25:02：左下添了 shim，蓝框里 VM、FS、AHCI、TCP 也分别被点出。" /></figure>
<div><span>投屏批注 · 16/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1502" title="从 25:02 打开原片（新标签页，原站可能有声音）" aria-label="从 25:02 打开原片（新标签页，原站可能有声音）"><time>25:02</time></a></div></header>
<div>
<h4 id="s1502-title">补上左下角的 shim，架构才闭合</h4>
<p>左下添了 shim，蓝框里 VM、FS、AHCI、TCP 也分别被点出。底部的 58 是系统调用数，28k 是内核 Go 源码的约数，不包括整个 Go runtime 和所有依赖包。</p>
</div>
</div>
</div>
</section>

**学生问：** 用户调用接口是否仍像 xv6，一样把参数放进寄存器，再执行 `ecall` 那样的指令？

**讲者答：** 基本原理相同，稍后会具体说明。

功能方面，Biscuit 支持多核并发，用更细粒度的同步减少相互阻塞；文件系统可联系前面 ext3 论文的日志设计来理解；虚拟内存使用 VMA 一类区域描述结构；TCP/IP 能与其他机器通信。10 Gb 网卡与磁盘驱动也比教学用设备复杂。讲者把它与接下来的网络驱动实验作联系：实验接触的是更简单的设备，Biscuit 为性能需要实现得更充分。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 17 页印刷原图</summary><figure class="diagram" id="p17-original" title="课表课件 p.17 · 按功能数代码，不能把几项当成全部"><img src="assets/slides.local/s081-20-p17.webp" width="1800" height="1013" alt="课表课件 p.17：括号里分别给出日志文件系统约 7 千行、虚拟内存约 2 千行、TCP/IP 约 5 千行、驱动约 3 千行。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=17" title="打开课表 PDF 第 17 页（新标签页）">课表课件 · 第 17 页</a><span>页脚 17/62</span></div></header>
<div>
<h4 id="p17-title">按功能数代码，不能把几项当成全部</h4>
<p>括号里分别给出日志文件系统约 7 千行、虚拟内存约 2 千行、TCP/IP 约 5 千行、驱动约 3 千行。还有线程、同步等没有在这里逐项列出行数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1610" aria-labelledby="s1610-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1610-original" title="投屏批注 · 17/62 26:50 · 最末一行的两条红线指向不同设备"><img src="assets/screen.local/s081-20-s1610.webp" width="1235" height="674" alt="投屏批注 · 17/62 26:50：AHCI 对应磁盘控制器，10Gb NIC 对应万兆网卡。" /></figure>
<div><span>投屏批注 · 17/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1610" title="从 26:50 打开原片（新标签页，原站可能有声音）" aria-label="从 26:50 打开原片（新标签页，原站可能有声音）"><time>26:50</time></a></div></header>
<div>
<h4 id="s1610-title">最末一行的两条红线指向不同设备</h4>
<p>AHCI 对应磁盘控制器，10Gb NIC 对应万兆网卡。TCP/IP 在上一行：协议处理和把包交给具体网卡，是两个需要分别实现的环节。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　系统调用的跨特权过程不因 Go 改变

每个进程有自己的页表，用户与内核的隔离仍由硬件权限保证。用户线程发起系统调用时，在对应的内核 goroutine 中继续执行；如果请求阻塞，同一地址空间的其他线程仍可能获得运行机会。Go 的 `go` 语句所创建的执行上下文，被 Biscuit 用作内核线程的基础。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="课表课件 p.18 · 一个地址空间，多条用户线程"><img src="assets/slides.local/s081-20-p18.webp" width="1800" height="1013" alt="课表课件 p.18：前两行讲进程的地址空间及硬件保护，后两行改以线程为单位。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=18" title="打开课表 PDF 第 18 页（新标签页）">课表课件 · 第 18 页</a><span>页脚 18/62</span></div></header>
<div>
<h4 id="p18-title">一个地址空间，多条用户线程</h4>
<p>前两行讲进程的地址空间及硬件保护，后两行改以线程为单位。每个用户线程都有一个内核伙伴；只有最后这一类执行上下文在图中被叫作 goroutine。</p>
</div>
</div>
</div>
</section>

接口的步骤与 xv6 类似：用户侧库把参数装入寄存器，执行进入内核的特殊指令，建立保存状态的 trap frame，由内核处理请求，再恢复用户执行。课堂幻灯片将 x86 入口／出口标为 `SYSENTER`／`SYSEXIT`；Biscuit 的目标是 x86-64，而课程 xv6 用 RISC-V，因此不要把这些指令名直接写进 RISC-V 实验。这里要掌握的是同一个受控跨权限边界的结构。

<section class="lecture-slide rag-ppt" id="s1730" aria-labelledby="s1730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1730-original" title="课堂投屏 · 19/62 28:50 · 寄存器、特权入口、处理、返回"><img src="assets/screen.local/s081-20-s1730.webp" width="1329" height="687" alt="课堂投屏 · 19/62 28:50：第二行的 SYSENTER 和末行的 SYSEXIT 是本页所用的 x86 指令名。" /></figure>
<div><span>课堂投屏 · 19/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a></div></header>
<div>
<h4 id="s1730-title">寄存器、特权入口、处理、返回</h4>
<p>第二行的 SYSENTER 和末行的 SYSEXIT 是本页所用的 x86 指令名。两侧分别是用户线程安放参数和内核线程处理请求；这四步描述的是一次控制转移，不是创建新进程。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 19 页印刷原图</summary><figure class="diagram" id="p19-original" title="课表课件 p.19 · 与 xv6 对照时保留步骤，不照抄指令"><img src="assets/slides.local/s081-20-p19.webp" width="1800" height="1013" alt="课表课件 p.19：印刷稿的第三行说控制权交给内核线程。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=19" title="打开课表 PDF 第 19 页（新标签页）">课表课件 · 第 19 页</a><span>页脚 19/62</span></div></header>
<div>
<h4 id="p19-title">与 xv6 对照时保留步骤，不照抄指令</h4>
<p>印刷稿的第三行说控制权交给内核线程。对照 RISC-V 实验，应当寻找陷入时的寄存器保存与返回路径，不能用这页的 x86 助记符替换实验指令。</p>
</div>
</div>
</div>
</section>

**学生问：** Go 通常鼓励 channel，是否会把 xv6 那些锁操作改成用 channel 通信？

**讲者答：** 实际没有大量使用 channel，主要仍用锁与条件变量，形态更接近 xv6 和 Linux。语言提供某个抽象，不意味着所有内核路径都应被它改写；具体经验会接着解释。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　把 runtime 放上裸机后，页表与中断怎么办

作者曾尝试更多使用 channel 的文件系统设计，但性能不理想，后来改回更传统的同步方式。选择 Go 的目的并不是让每个模块都必须展示 Go 的所有特性。

第一个实现难点是裸机 runtime。团队希望修改尽可能少，以便继续吸收新版本 runtime 的改进，项目过程中也确实多次升级。Go runtime 为跨操作系统运行而保持了相对有限的底层依赖，因此模拟它真正需要的服务，比想象中可行；许多服务主要用于初始化。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 20 页印刷原图</summary><figure class="diagram" id="p20-original" title="课表课件 p.20 · 依赖关系倒过来后，先列四道难题"><img src="assets/slides.local/s081-20-p20.webp" width="1800" height="1013" alt="课表课件 p.20：从上到下是裸机环境、不同应用的 goroutine、运行时临界区里的设备中断，以及堆耗尽。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=20" title="打开课表 PDF 第 20 页（新标签页）">课表课件 · 第 20 页</a><span>页脚 20/62</span></div></header>
<div>
<h4 id="p20-title">依赖关系倒过来后，先列四道难题</h4>
<p>从上到下是裸机环境、不同应用的 goroutine、运行时临界区里的设备中断，以及堆耗尽。最后一个被特意标成 hardest，后面会把它单独拆开。</p>
</div>
</div>
</div>
</section>

第二个难点是不同应用的地址空间。普通 Go runtime 通常只调度同一个应用中的 goroutine，而 Biscuit 用它承载多个进程。既然不想大改调度器，就不能假定每次 goroutine 切换都顺便切换用户页表。因此用户／内核边界必须安排页表处理；内核读写用户数据时，需要像 xv6 的 `copyin`、`copyout` 那样做软件页表翻译，而不是直接解引用任意用户指针。

第三个难点是设备中断。runtime 平常在用户态运行，不会直接收到网卡、磁盘、时钟等硬件中断，也不会像内核自旋锁代码那样在关键操作时自动关中断。这意味着不能直接把普通 Go 处理代码塞进任意中断入口。

<section class="lecture-slide rag-ppt" id="s1978" aria-labelledby="s1978-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1978-original" title="课堂投屏 · 20/62 32:58 · 同一个调度器遇见两种新情况"><img src="assets/screen.local/s081-20-s1978.webp" width="1183" height="710" alt="课堂投屏 · 20/62 32:58：中间两项都发生在执行切换附近：切换 goroutine 不保证切换用户页表，设备也可能在 runtime 正修改内部状态时打断它。" /></figure>
<div><span>课堂投屏 · 20/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1978" title="从 32:58 打开原片（新标签页，原站可能有声音）" aria-label="从 32:58 打开原片（新标签页，原站可能有声音）"><time>32:58</time></a></div></header>
<div>
<h4 id="s1978-title">同一个调度器遇见两种新情况</h4>
<p>中间两项都发生在执行切换附近：切换 goroutine 不保证切换用户页表，设备也可能在 runtime 正修改内部状态时打断它。前者需要另管地址空间，后者要求中断入口足够小。</p>
</div>
</div>
</div>
</section>

## 堆满了，系统调用要在哪里等

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　中断入口保持很小，真正棘手的是堆耗尽

解决中断问题的方法是让直接的中断处理极其有限：不拿普通锁，不分配内存，只记录发生了事件，并让相应的设备处理 goroutine 获得运行机会。真正的设备工作放到正常 goroutine 中执行，它就可以安全使用普通 Go 同步和内存分配设施。这样避免中断打断 runtime 的临界区后，又进入同一把锁或同一个尚未完成的内部操作。

这些问题大体在设计初期就能预料。更出乎意料、也更难的是 **heap exhaustion，内核堆耗尽**。讲者说明只会给出问题与方法的主要脉络，完整细节留在论文。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="课表课件 p.21 · 白框画的是内核堆，不是三个应用各自的堆"><img src="assets/slides.local/s081-20-p21.webp" width="1800" height="1013" alt="课表课件 p.21：虚线把三个调用者与蓝色内核分开；白色 Heap 在内核内部。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=21" title="打开课表 PDF 第 21 页（新标签页）">课表课件 · 第 21 页</a><span>页脚 21/62 · 第 1/5 幅</span></div></header>
<div>
<h4 id="p21-title">白框画的是内核堆，不是三个应用各自的堆</h4>
<p>虚线把三个调用者与蓝色内核分开；白色 Heap 在内核内部。三组双向箭头都落到同一个内核，所以一方增加对象也可能压缩另一方可用的额度。</p>
</div>
</div>
</div>
</section>

设想内核有一个用于动态对象的堆，里面放打开文件的记录、socket 状态、进程记录等。基础 xv6 把其中许多结构预先放进固定大小的表；较完整的内核通常按需分配。用户不断打开文件、创建 socket、fork，内核便不断增加对象。若所有可用空间都被仍然活着的对象占据，下一个请求还需要一个新对象，该怎么办？这是资源仍被使用的问题，不能简单说“运行 GC 就好了”。

<section class="lecture-slide rag-ppt" id="s2135" aria-labelledby="s2135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2135-original" title="投屏批注 · 21/62 · 第 1/5 幅 35:35 · 第一块对象是讲者用红笔画的"><img src="assets/screen.local/s081-20-s2135.webp" width="1665" height="908" alt="投屏批注 · 21/62 · 第 1/5 幅 35:35：白框左上角的小方框与右边的 malloc、free 都是临场笔迹，课表第 21 页上没有。" /></figure>
<div><span>投屏批注 · 21/62 · 第 1/5 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2135" title="从 35:35 打开原片（新标签页，原站可能有声音）" aria-label="从 35:35 打开原片（新标签页，原站可能有声音）"><time>35:35</time></a></div></header>
<div>
<h4 id="s2135-title">第一块对象是讲者用红笔画的</h4>
<p>白框左上角的小方框与右边的 malloc、free 都是临场笔迹，课表第 21 页上没有。这里借 C 的用语说明动态分配，并不是说 Go 的普通对象需要显式 free。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2140" aria-labelledby="s2140-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2140-original" title="课堂投屏 · 21/62 · 第 2/5 幅 35:40 · 手画的框消失，印刷的四个色块出现"><img src="assets/screen.local/s081-20-s2140.webp" width="1665" height="815" alt="课堂投屏 · 21/62 · 第 2/5 幅 35:40：白色堆内有四块：一橙、一紫、两红。" /></figure>
<div><span>课堂投屏 · 21/62 · 第 2/5 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2140" title="从 35:40 打开原片（新标签页，原站可能有声音）" aria-label="从 35:40 打开原片（新标签页，原站可能有声音）"><time>35:40</time></a></div></header>
<div>
<h4 id="s2140-title">手画的框消失，印刷的四个色块出现</h4>
<p>白色堆内有四块：一橙、一紫、两红。按颜色回看虚线上方的调用者，能看到同一应用也可留下多个对象；右下仍是 21/62。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 22 页，核对第一批印刷色块</summary><figure class="diagram" id="p22-original" title="课表课件 p.22 · 第一批分配并不一一对应线程"><img src="assets/slides.local/s081-20-p22.webp" width="1800" height="1013" alt="课表课件 p.22：这一幅只让少数色块落入 Heap。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=22" title="打开课表 PDF 第 22 页（新标签页）">课表课件 · 第 22 页</a><span>页脚 21/62 · 第 2/5 幅</span></div></header>
<div>
<h4 id="p22-title">第一批分配并不一一对应线程</h4>
<p>这一幅只让少数色块落入 Heap。一个进程可以开多个文件或 socket，每种颜色在堆里出现几次并不表示它有几条执行线程。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2143" aria-labelledby="s2143-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2143-original" title="课堂投屏 · 21/62 · 第 3/5 幅 35:43 · 红紫橙又填进一批，页脚没动"><img src="assets/screen.local/s081-20-s2143.webp" width="1665" height="821" alt="课堂投屏 · 21/62 · 第 3/5 幅 35:43：看白框上沿新出现的紫色长条，再看左下几块橙色对象。" /></figure>
<div><span>课堂投屏 · 21/62 · 第 3/5 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2143" title="从 35:43 打开原片（新标签页，原站可能有声音）" aria-label="从 35:43 打开原片（新标签页，原站可能有声音）"><time>35:43</time></a></div></header>
<div>
<h4 id="s2143-title">红紫橙又填进一批，页脚没动</h4>
<p>看白框上沿新出现的紫色长条，再看左下几块橙色对象。堆的边界与上面三个调用者没有改变，改变的是各次请求留下的对象总量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 23 页，比较白框上下两排</summary><figure class="diagram" id="p23-original" title="课表课件 p.23 · 第二批分配把早先的空白占掉"><img src="assets/slides.local/s081-20-p23.webp" width="1800" height="1013" alt="课表课件 p.23：图中新增的色块没有把旧色块全部替换掉。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=23" title="打开课表 PDF 第 23 页（新标签页）">课表课件 · 第 23 页</a><span>页脚 21/62 · 第 3/5 幅</span></div></header>
<div>
<h4 id="p23-title">第二批分配把早先的空白占掉</h4>
<p>图中新增的色块没有把旧色块全部替换掉。连续系统调用即使已经返回，先前创建的进程或打开文件仍可能使相应对象保持可达。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　为什么在分配器里等空闲内存会死锁

<section class="lecture-slide rag-ppt" id="s2163" aria-labelledby="s2163-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2163-original" title="课堂投屏 · 21/62 · 第 4/5 幅 36:03 · 只看白框：蓝色部分还空着也没有用"><img src="assets/screen.local/s081-20-s2163.webp" width="1663" height="813" alt="课堂投屏 · 21/62 · 第 4/5 幅 36:03：第三批色块几乎填满白框。" /></figure>
<div><span>课堂投屏 · 21/62 · 第 4/5 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2163" title="从 36:03 打开原片（新标签页，原站可能有声音）" aria-label="从 36:03 打开原片（新标签页，原站可能有声音）"><time>36:03</time></a></div></header>
<div>
<h4 id="s2163-title">只看白框：蓝色部分还空着也没有用</h4>
<p>第三批色块几乎填满白框。图把可供这些对象分配的内存划在 Heap 内；蓝色背景不是还能随意分给新对象的第二个堆。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 24 页，观察加结论之前的堆</summary><figure class="diagram" id="p24-original" title="课表课件 p.24 · 先停在还没有结论的这一幅"><img src="assets/slides.local/s081-20-p24.webp" width="1800" height="1013" alt="课表课件 p.24：Heap 已挤满，下面仍留白。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=24" title="打开课表 PDF 第 24 页（新标签页）">课表课件 · 第 24 页</a><span>页脚 21/62 · 第 4/5 幅</span></div></header>
<div>
<h4 id="p24-title">先停在还没有结论的这一幅</h4>
<p>Heap 已挤满，下面仍留白。现在让其中一个进程再调用 fork：在它能返回之前，内核要先找地方放新进程的记录。</p>
</div>
</div>
</div>
</section>

堆耗尽不必来自恶意行为。机器负载很高，几个应用同时需要大量资源，而旧资源暂未释放，也可能进入这个状态。C 内核同样面临它，只是通常能让分配器返回失败；Go 的普通 `new` 没有让调用者检查分配失败的常规返回分支，因此 Biscuit 必须安排出一条不同的路径。

<section class="lecture-slide rag-ppt" id="s2225" aria-labelledby="s2225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2225-original" title="课堂投屏 · 21/62 · 第 5/5 幅 37:05 · 最后一步只在图下加了两行话"><img src="assets/screen.local/s081-20-s2225.webp" width="1663" height="1011" alt="课堂投屏 · 21/62 · 第 5/5 幅 37:05：原有的色块还在，底下新增不能再分配的后果和 All kernels face this problem。" /></figure>
<div><span>课堂投屏 · 21/62 · 第 5/5 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2225" title="从 37:05 打开原片（新标签页，原站可能有声音）" aria-label="从 37:05 打开原片（新标签页，原站可能有声音）"><time>37:05</time></a></div></header>
<div>
<h4 id="s2225-title">最后一步只在图下加了两行话</h4>
<p>原有的色块还在，底下新增不能再分配的后果和 All kernels face this problem。到这一步，上沿阅读器已显示第 25 页，投屏页脚却还是 21/62。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 25 页，核对最后两行</summary><figure class="diagram" id="p25-original" title="课表课件 p.25 · 读到 nothing works 时要补的前提"><img src="assets/slides.local/s081-20-p25.webp" width="1800" height="1013" alt="课表课件 p.25：要让 GC 腾出空间，得先有对象变得不可达。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=25" title="打开课表 PDF 第 25 页（新标签页）">课表课件 · 第 25 页</a><span>页脚 21/62 · 第 5/5 幅</span></div></header>
<div>
<h4 id="p25-title">读到 nothing works 时要补的前提</h4>
<p>要让 GC 腾出空间，得先有对象变得不可达。只要这些块仍被使用，重新扫描并不会自动让下一个需要分配的操作得以推进。</p>
</div>
</div>
</div>
</section>

讲者列出几个直觉方案。第一是直接 panic；xv6 的缓冲区缓存在找不到可用项时就可能这样做，但这对要长期提供服务的内核显然不理想。第二是让分配器等待，直到有人释放内存。表面上这最省事：调用者不用处理失败，只是等待更久。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 26 页印刷原图</summary><figure class="diagram" id="p26-original" title="课表课件 p.26 · 把三个候选动作放回同一个失败点"><img src="assets/slides.local/s081-20-p26.webp" width="1800" height="1013" alt="课表课件 p.26：第 0 案直接停机，第 1 案在分配器中等待，第 2 案逐次检查失败。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=26" title="打开课表 PDF 第 26 页（新标签页）">课表课件 · 第 26 页</a><span>页脚 22/62</span></div></header>
<div>
<h4 id="p26-title">把三个候选动作放回同一个失败点</h4>
<p>第 0 案直接停机，第 1 案在分配器中等待，第 2 案逐次检查失败。比较时要问两件事：此时调用者已拿了哪些锁，又改了哪些状态？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2299" aria-labelledby="s2299-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2299-original" title="投屏批注 · 22/62 38:19 · 先划掉使内核停机的办法"><img src="assets/screen.local/s081-20-s2299.webp" width="1248" height="359" alt="投屏批注 · 22/62 38:19：红叉和左向箭头落在 panic (xv6) 一行。" /></figure>
<div><span>投屏批注 · 22/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2299" title="从 38:19 打开原片（新标签页，原站可能有声音）" aria-label="从 38:19 打开原片（新标签页，原站可能有声音）"><time>38:19</time></a></div></header>
<div>
<h4 id="s2299-title">先划掉使内核停机的办法</h4>
<p>红叉和左向箭头落在 panic (xv6) 一行。这里用缓冲区紧张时的教学代码作类比，并非说 xv6 的每一次内存分配失败都会触发 panic。</p>
</div>
</div>
</div>
</section>

问题在于等待时可能已经持锁。先考虑一个大内核锁：线程拿着锁进入分配器并睡眠，另一个本能释放内存的线程却进不了内核，自然无法唤醒前者。细粒度锁也不能自动避免这个环：等待分配的线程持有某个锁，而释放对象所需的路径恰好要同一个锁，就形成循环等待。因而“总会有人释放”不构成正确性论证，必须看这个人能否真的运行到释放步骤。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　失败回滚的复杂性与入口预留

<section class="lecture-slide rag-ppt" id="s2377" aria-labelledby="s2377-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2377-original" title="投屏批注 · 22/62 39:37 · 等内存的人可能正拿着释放者需要的锁"><img src="assets/screen.local/s081-20-s2377.webp" width="1246" height="349" alt="投屏批注 · 22/62 39:37：新增箭头指向 May deadlock。" /></figure>
<div><span>投屏批注 · 22/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2377" title="从 39:37 打开原片（新标签页，原站可能有声音）" aria-label="从 39:37 打开原片（新标签页，原站可能有声音）"><time>39:37</time></a></div></header>
<div>
<h4 id="s2377-title">等内存的人可能正拿着释放者需要的锁</h4>
<p>新增箭头指向 May deadlock。若 A 持锁等内存，B 需要这把锁才能释放对象，分配器即使反复等也打不破这个环。</p>
</div>
</div>
</div>
</section>

第三个方案是让分配返回空指针，由调用者逐层撤回操作。但系统调用可能已经分配过别的对象，或者完成了一部分多步骤文件系统更新。要退出就必须把这些状态处理妥当，不能只写一个 `return -1`。这种回滚路径数量多、触发少、容易出错。

Linux 实际会结合等待、重试与失败处理，相关争论可以从 “too small to fail” 讨论看到。对 Biscuit 来说，Go 不允许把普通分配直接改写成这类可恢复失败接口，而且一些分配是语言设施隐式引入的，因此团队希望找一个结构上更简单的办法。

<section class="lecture-slide rag-ppt" id="s2453" aria-labelledby="s2453-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2453-original" title="投屏批注 · 22/62 40:53 · 第三案难在连分配点都未必写得出来"><img src="assets/screen.local/s081-20-s2453.webp" width="1645" height="903" alt="投屏批注 · 22/62 40:53：竖线标出失败处理一组，下面划出 too small to fail。" /></figure>
<div><span>投屏批注 · 22/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2453" title="从 40:53 打开原片（新标签页，原站可能有声音）" aria-label="从 40:53 打开原片（新标签页，原站可能有声音）"><time>40:53</time></a></div></header>
<div>
<h4 id="s2453-title">第三案难在连分配点都未必写得出来</h4>
<p>竖线标出失败处理一组，下面划出 too small to fail。Go 的语言操作可能隐式分配，又不把分配失败作为普通返回值；只在手写的 new 后面加判断覆盖不了这些路径。</p>
</div>
</div>
</div>
</section>

讲者停下来确认大家是否理解问题，再介绍方案：**在进入系统调用实际工作之前，先预留足够的堆容量。** 例如执行 `fork`，首先不是马上拿锁、复制数据，而是调用 `reserve`。只有能确保本次调用在最坏情况下所需的空间都能得到，才允许它向下运行。这个门槛把“是否有资源完成请求”的判断前移，而不是等到请求执行到一半再遇到失败。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 27 页印刷原图</summary><figure class="diagram" id="p27-original" title="课表课件 p.27 · 在进入具体系统调用前设置一道门"><img src="assets/slides.local/s081-20-p27.webp" width="1800" height="1013" alt="课表课件 p.27：按方框自上而下读：先 reserve，必要时回收、终止进程或等待；通过后才进 sys_read，返回时 unreserve。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=27" title="打开课表 PDF 第 27 页（新标签页）">课表课件 · 第 27 页</a><span>页脚 23/62</span></div></header>
<div>
<h4 id="p27-title">在进入具体系统调用前设置一道门</h4>
<p>按方框自上而下读：先 reserve，必要时回收、终止进程或等待；通过后才进 sys_read，返回时 unreserve。页底说可省的检查限于预留覆盖的堆分配。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　安全等待的位置，以及预留过大的代价

如果入口处还没有足够内存，就先等待。这个时候系统调用尚未持有内部锁，也没有做了一半的资源更新，因此不会制造前面那种由分配等待引出的锁依赖环。内核可以回收缓存、释放软状态，必要时终止消耗资源过多的进程；条件满足后再继续执行请求。

<section class="lecture-slide rag-ppt" id="s2560" aria-labelledby="s2560-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2560-original" title="投屏批注 · 23/62 42:40 · wait 指向入口，不是指向任意一个 new"><img src="assets/screen.local/s081-20-s2560.webp" width="1454" height="666" alt="投屏批注 · 23/62 42:40：左边手写 read、fork 代表不同调用，右边 wait 的箭头停在 reserve。" /></figure>
<div><span>投屏批注 · 23/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2560" title="从 42:40 打开原片（新标签页，原站可能有声音）" aria-label="从 42:40 打开原片（新标签页，原站可能有声音）"><time>42:40</time></a></div></header>
<div>
<h4 id="s2560-title">wait 指向入口，不是指向任意一个 new</h4>
<p>左边手写 read、fork 代表不同调用，右边 wait 的箭头停在 reserve。紧挨着的 no locks held 决定了能否在此等待：请求尚未拿着内部锁做了一半。</p>
</div>
</div>
</div>
</section>

调用一旦获准开始，其受预留覆盖的堆分配就不必处处检查失败，也减少了对应的回滚代码。调用结束时结清预留，扣除仍需记账的部分后，剩余额度才可供其他请求使用。这里讲的是额度核算，不表示调用创建的每个长期对象都在返回时消失；完整记账方法见课程资料 §2.2。

<section class="lecture-slide rag-ppt" id="s2622" aria-labelledby="s2622-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2622-original" title="投屏批注 · 23/62 43:42 · 沿三处红箭头走完一轮预留"><img src="assets/screen.local/s081-20-s2622.webp" width="910" height="673" alt="投屏批注 · 23/62 43:42：先看上方的 reserve，再看指向 sys_read 和 unreserve 的两支箭头。" /></figure>
<div><span>投屏批注 · 23/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2622" title="从 43:42 打开原片（新标签页，原站可能有声音）" aria-label="从 43:42 打开原片（新标签页，原站可能有声音）"><time>43:42</time></a></div></header>
<div>
<h4 id="s2622-title">沿三处红箭头走完一轮预留</h4>
<p>先看上方的 reserve，再看指向 sys_read 和 unreserve 的两支箭头。归还的是本次额度，仍有引用的对象不能就此消失；论文图 2 把退出时的记账操作写作 release。</p>
</div>
</div>
</div>
</section>

关键问题于是变成：怎样知道一个系统调用最多需要多少？粗暴地给每次调用预留半台机器的内存当然安全些，但会把并发度压得很低。预留量必须既保守，又不能大得失去实用性。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="课表课件 p.28 · 每次多留一点，同时能放行的请求就少一点"><img src="assets/slides.local/s081-20-p28.webp" width="1800" height="1013" alt="课表课件 p.28：第二行的箭头指向并发度。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=28" title="打开课表 PDF 第 28 页（新标签页）">课表课件 · 第 28 页</a><span>页脚 24/62</span></div></header>
<div>
<h4 id="p28-title">每次多留一点，同时能放行的请求就少一点</h4>
<p>第二行的箭头指向并发度。假设能再承诺 12 MB，每个请求各留 6 MB 和各留 2 MB，能容纳的请求数就完全不同；但不能为了放行得多而低估上界。</p>
</div>
</div>
</div>
</section>

Go 在这里提供了意外帮助：语言与工具生态便于静态分析。论文里称作 **MAXLIVE** 的工具可以沿 `read → f → g → h` 这样的调用关系，查找各处可能的分配、对象大小与生命周期，估计任何时刻可能同时活着的最大内存量。接下来最重要的区别是“累计分配多少”和“同时需要保留多少”。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 29 页印刷原图</summary><figure class="diagram" id="p29-original" title="课表课件 p.29 · 这五行印刷文字旁，课堂补画了一条调用链"><img src="assets/slides.local/s081-20-p29.webp" width="1800" height="1013" alt="课表课件 p.29：先找 escape analysis，再看下面的分析包、困难情形的注解和约三天的专家工作。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=29" title="打开课表 PDF 第 29 页（新标签页）">课表课件 · 第 29 页</a><span>页脚 25/62</span></div></header>
<div>
<h4 id="p29-title">这五行印刷文字旁，课堂补画了一条调用链</h4>
<p>先找 escape analysis，再看下面的分析包、困难情形的注解和约三天的专家工作。页上没有现成的调用栈图；接下来的 f、g、h 和 S 都是讲者边讲边画的。</p>
</div>
</div>
</div>
</section>

## 从逃逸分析到内核优化

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　逃逸分析、最坏情况，以及人工提供边界

<section class="lecture-slide rag-ppt" id="s2719" aria-labelledby="s2719-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2719-original" title="投屏批注 · 25/62 45:19 · 先按调用次序沿右侧三个方框向下读"><img src="assets/screen.local/s081-20-s2719.webp" width="1663" height="908" alt="投屏批注 · 25/62 45:19：结合讲述，从 read 进入 f、g、h，右边的 max depth 是这条链能走多深。" /></figure>
<div><span>投屏批注 · 25/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2719" title="从 45:19 打开原片（新标签页，原站可能有声音）" aria-label="从 45:19 打开原片（新标签页，原站可能有声音）"><time>45:19</time></a></div></header>
<div>
<h4 id="s2719-title">先按调用次序沿右侧三个方框向下读</h4>
<p>结合讲述，从 read 进入 f、g、h，右边的 max depth 是这条链能走多深。深度只告诉我们有哪些调用同时在进行，还没说明各层保留多少堆内存。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2744" aria-labelledby="s2744-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 45:44，查看加上 new 与 S 后的中间步骤</summary><figure class="diagram" id="s2744-original" title="投屏批注 · 25/62 45:44 · 把 new 对应的对象大小也写进账里"><img src="assets/screen.local/s081-20-s2744.webp" width="1663" height="908" alt="投屏批注 · 25/62 45:44：左边从 new 引出横线，下面写出 S。" /></figure></details>
<div><span>投屏批注 · 25/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2744" title="从 45:44 打开原片（新标签页，原站可能有声音）" aria-label="从 45:44 打开原片（新标签页，原站可能有声音）"><time>45:44</time></a></div></header>
<div>
<h4 id="s2744-title">把 new 对应的对象大小也写进账里</h4>
<p>左边从 new 引出横线，下面写出 S。这里想给一次调用求一个同时存活量的上界；把所有执行过的分配都累加，会把已经不可达的临时对象也算进去。</p>
</div>
</div>
</div>
</section>

沿调用图分析时，不能只把最深栈上的局部变量简单相加。假设 `h` 分配对象，并把指针返回给 `g`；`h` 返回后，对象仍可能被 `g` 使用。它已经逃逸出 `h` 的生命周期，必须继续算入活跃内存。逃逸分析就是用来识别这种关系：哪些分配在某个函数返回后必然不可达，哪些仍需保留。

<section class="lecture-slide rag-ppt" id="s2782" aria-labelledby="s2782-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2782-original" title="投屏批注 · 25/62 46:22 · 划掉 h 的方框，为什么右边的对象还在？"><img src="assets/screen.local/s081-20-s2782.webp" width="1663" height="908" alt="投屏批注 · 25/62 46:22：底层栈帧上打了叉，旁边的斜线小矩形却留着，回弯的箭头通向 g。" /></figure>
<div><span>投屏批注 · 25/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2782" title="从 46:22 打开原片（新标签页，原站可能有声音）" aria-label="从 46:22 打开原片（新标签页，原站可能有声音）"><time>46:22</time></a></div></header>
<div>
<h4 id="s2782-title">划掉 h 的方框，为什么右边的对象还在？</h4>
<p>底层栈帧上打了叉，旁边的斜线小矩形却留着，回弯的箭头通向 g。只要 g 还握有返回的指针，这个对象就逃出了 h 的寿命；估算后续峰值时仍要计入它。</p>
</div>
</div>
</div>
</section>

**学生问：** 同一函数在不同负载下分配量不同，是取最坏情况吗？

**讲者答：** 是的，工具必须保守，分析最坏的调用路径与可能的分配需求。真实运行可能只用很少，但预留的保证不能建立在平均值上。

保守分析也不是全自动魔法。有些循环次数取决于系统调用参数，静态工具看不出有效上界，程序员就要提供注解。递归同样可能具有与输入相关的深度，因此作者修改了少数内核函数，避免这类递归，使分析更容易得出有用结果。研究的取舍是让内核代码适当配合可分析性，换取入口处更简单可靠的内存管理，而不是声称能自动算出任意程序的精确资源需求。

<section class="lecture-slide rag-ppt" id="s2875" aria-labelledby="s2875-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 47:55，核对圈住的上界与人工注解</summary><figure class="diagram" id="s2875-original" title="投屏批注 · 25/62 47:55 · 左侧的注解决定底部 S 是否可信"><img src="assets/screen.local/s081-20-s2875.webp" width="1663" height="908" alt="投屏批注 · 25/62 47:55：红箭头点向困难情形的 annotations，底部 S 被圈起。" /></figure></details>
<div><span>投屏批注 · 25/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2875" title="从 47:55 打开原片（新标签页，原站可能有声音）" aria-label="从 47:55 打开原片（新标签页，原站可能有声音）"><time>47:55</time></a></div></header>
<div>
<h4 id="s2875-title">左侧的注解决定底部 S 是否可信</h4>
<p>红箭头点向困难情形的 annotations，底部 S 被圈起。若分配发生在一个受参数控制的循环里，光知道每轮对象大小不够，还要知道迭代上界，或另作分段预留。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　分析工具的复用，以及性能优化仍然要做

给循环补边界、检查特殊分配，需要熟悉内核的人投入几天工作。Go 的 slice 扩容也要考虑：添加一个元素可能触发容量增长，不能只算新增元素的大小。作者为相关结构标注容量上界，让工具得到合理的最大需求。因此“工具自动计算”与“人工约束代码”是配合关系。

**学生问：** 这些静态分析工具除了写内核，还用于什么？

**讲者答：** Go 编译器自身就利用类似分析做优化。分析能力封装成包，不只编译器能调用，Biscuit 的工具也能复用；后面的语言特性统计还会再次使用这种设施。

<section class="lecture-slide rag-ppt" id="s2952" aria-labelledby="s2952-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2952-original" title="投屏批注 · 25/62 49:12 · 上界由分析工具与内核作者合力给出"><img src="assets/screen.local/s081-20-s2952.webp" width="1663" height="824" alt="投屏批注 · 25/62 49:12：新划的横线落在 Go 的静态分析包下。" /></figure>
<div><span>投屏批注 · 25/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2952" title="从 49:12 打开原片（新标签页，原站可能有声音）" aria-label="从 49:12 打开原片（新标签页，原站可能有声音）"><time>49:12</time></a></div></header>
<div>
<h4 id="s2952-title">上界由分析工具与内核作者合力给出</h4>
<p>新划的横线落在 Go 的静态分析包下。两支短箭头分别指向逃逸分析和困难情形的注解；底下约三天指熟悉代码的人应用工具所花的工夫，不是机器计算一次要三天。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2982" aria-labelledby="s2982-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2982-original" title="课堂投屏 · 26/62 · 第 1/2 幅 49:42 · 第二组增量从一句话开始"><img src="assets/screen.local/s081-20-s2982.webp" width="1367" height="318" alt="课堂投屏 · 26/62 · 第 1/2 幅 49:42：此时 26/62 只有一句：构建 Biscuit 与构建其他内核很相似。" /></figure>
<div><span>课堂投屏 · 26/62 · 第 1/2 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=2982" title="从 49:42 打开原片（新标签页，原站可能有声音）" aria-label="从 49:42 打开原片（新标签页，原站可能有声音）"><time>49:42</time></a></div></header>
<div>
<h4 id="s2982-title">第二组增量从一句话开始</h4>
<p>此时 26/62 只有一句：构建 Biscuit 与构建其他内核很相似。先想想一套内核通常因什么变慢，再与下一幅逐项对照。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 30 页的初始状态</summary><figure class="diagram" id="p30-original" title="课表课件 p.30 · 同一个标题，先不显示优化清单"><img src="assets/slides.local/s081-20-p30.webp" width="1800" height="1013" alt="课表课件 p.30：这是第二组逐步展开的第一幅。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=30" title="打开课表 PDF 第 30 页（新标签页）">课表课件 · 第 30 页</a><span>页脚 26/62 · 第 1/2 幅</span></div></header>
<div>
<h4 id="p30-title">同一个标题，先不显示优化清单</h4>
<p>这是第二组逐步展开的第一幅。它只给出工程经验；那份涉及页表、网卡和缓存的列表，要在下一物理页才出现。</p>
</div>
</div>
</div>
</section>

接下来转向实现性能。Biscuit 采用许多成熟内核常见的优化：用大页映射内核指令，减少 TLB 压力；每 CPU 独立的网卡发送队列，降低核间同步；类似 RCU 的目录缓存，使读路径避免锁。重要经验是，Go 没有妨碍实现这些优化。真正花时间的是把数据结构、同步与缓存设计好，而不是因为代码用了 Go 就无法表达它们。

<section class="lecture-slide rag-ppt" id="s3046" aria-labelledby="s3046-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3046-original" title="投屏批注 · 26/62 · 第 2/2 幅 50:46 · 仍是 26/62，现在多出五项优化"><img src="assets/screen.local/s081-20-s3046.webp" width="1661" height="806" alt="投屏批注 · 26/62 · 第 2/2 幅 50:46：箭头指向 kernel text：用大页覆盖内核指令，可减少取指时需要的地址转换条目。" /></figure>
<div><span>投屏批注 · 26/62 · 第 2/2 幅</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3046" title="从 50:46 打开原片（新标签页，原站可能有声音）" aria-label="从 50:46 打开原片（新标签页，原站可能有声音）"><time>50:46</time></a></div></header>
<div>
<h4 id="s3046-title">仍是 26/62，现在多出五项优化</h4>
<p>箭头指向 kernel text：用大页覆盖内核指令，可减少取指时需要的地址转换条目。再向下看，每 CPU 发送队列和读侧无锁的目录缓存，针对的则是多核共享开销。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 31 页印刷原图</summary><figure class="diagram" id="p31-original" title="课表课件 p.31 · 列表末两行还在解决什么"><img src="assets/slides.local/s081-20-p31.webp" width="1800" height="1013" alt="课表课件 p.31：一行说让文件系统操作与提交重叠执行，另一行说给结构填充以减少伪共享。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=31" title="打开课表 PDF 第 31 页（新标签页）">课表课件 · 第 31 页</a><span>页脚 26/62 · 第 2/2 幅</span></div></header>
<div>
<h4 id="p31-title">列表末两行还在解决什么</h4>
<p>一行说让文件系统操作与提交重叠执行，另一行说给结构填充以减少伪共享。前者减少等待，后者避免不同 CPU 修改彼此独立的字段时反复争用同一缓存行。</p>
</div>
</div>
</div>
</section>

## 用共享对象和漏洞检验语言收益

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　有没有为了好看而避开高级语言功能

性能优化仍然费了大量工作，不过那是内核工程本身的工作。评价随后分为收益与成本两部分。讨论收益先问三件事：Biscuit 真正用了高级语言特性吗？代码是否因此简化？能否避免实际安全漏洞？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="课表课件 p.32 · 先看收益，再把性能成本拆开"><img src="assets/slides.local/s081-20-p32.webp" width="1800" height="1013" alt="课表课件 p.32：第一部分需要代码与历史缺陷作证；第二部分需要吞吐量、CPU 周期与延迟数据。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=32" title="打开课表 PDF 第 32 页（新标签页）">课表课件 · 第 32 页</a><span>页脚 27/62</span></div></header>
<div>
<h4 id="p32-title">先看收益，再把性能成本拆开</h4>
<p>第一部分需要代码与历史缺陷作证；第二部分需要吞吐量、CPU 周期与延迟数据。相同的 GC 机制会出现在两部分里，不能只依据其中一面给结论。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="课表课件 p.33 · 三个问题需要三种证据"><img src="assets/slides.local/s081-20-p33.webp" width="1800" height="1013" alt="课表课件 p.33：特性用得多不多可以计数，代码是否好写要看具体例子，能否挡住真实漏洞则要看缺陷的成因。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=33" title="打开课表 PDF 第 33 页（新标签页）">课表课件 · 第 33 页</a><span>页脚 28/62</span></div></header>
<div>
<h4 id="p33-title">三个问题需要三种证据</h4>
<p>特性用得多不多可以计数，代码是否好写要看具体例子，能否挡住真实漏洞则要看缺陷的成因。第一问答得再漂亮也不能替代后两问。</p>
</div>
</div>
</div>
</section>

第一问是在防止一种误导：如果为了快，把所有 Go 特性都绕开，只写成“换了语法的 C”，就不能用结果代表正常使用高级语言的内核。作者因此比较 Biscuit 与另外两个大型 Go 项目（Golang 仓库、Moby），统计每千行代码使用各种特性的次数。横轴是分配、map、slice、channel、字符串、多返回值、闭包、finalizer、defer、goroutine、接口等；纵轴是静态出现密度，不是运行时间。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="课表课件 p.34 · 为什么拿两个大项目作参照"><img src="assets/slides.local/s081-20-p34.webp" width="1800" height="1013" alt="课表课件 p.34：Moby 与 Golang 的代码规模都很大。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=34" title="打开课表 PDF 第 34 页（新标签页）">课表课件 · 第 34 页</a><span>页脚 29/62</span></div></header>
<div>
<h4 id="p34-title">为什么拿两个大项目作参照</h4>
<p>Moby 与 Golang 的代码规模都很大。若直接比次数，规模本身就会左右结果，所以接下来的柱形图把每组数据都换算成每千行出现次数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 35 页，放大查看未被圈线覆盖的图例</summary><figure class="diagram" id="p35-original" title="课表课件 p.35 · 读柱形图，先锁定颜色，再锁定单位"><img src="assets/slides.local/s081-20-p35.webp" width="1800" height="1013" alt="课表课件 p.35：浅绿是 Biscuit，蓝是 Golang，红是 Moby。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=35" title="打开课表 PDF 第 35 页（新标签页）">课表课件 · 第 35 页</a><span>页脚 30/62</span></div></header>
<div>
<h4 id="p35-title">读柱形图，先锁定颜色，再锁定单位</h4>
<p>浅绿是 Biscuit，蓝是 Golang，红是 Moby。纵轴 Count/1K lines 表示静态出现密度；例如浅绿的 Allocations 约为 10，不是说一次请求只分配 10 个对象。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3180" aria-labelledby="s3180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3180-original" title="投屏批注 · 30/62 53:00 · 同一张图上有高柱也有矮柱"><img src="assets/screen.local/s081-20-s3180.webp" width="1310" height="753" alt="投屏批注 · 30/62 53:00：左下写的 new 对应第一组分配；两个红圈分别落在低矮的 Channel 和更高的 Multi-return 一带。" /></figure>
<div><span>投屏批注 · 30/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）" aria-label="从 53:00 打开原片（新标签页，原站可能有声音）"><time>53:00</time></a></div></header>
<div>
<h4 id="s3180-title">同一张图上有高柱也有矮柱</h4>
<p>左下写的 new 对应第一组分配；两个红圈分别落在低矮的 Channel 和更高的 Multi-return 一带。少用通道，并不意味着在别的接口里也刻意避开 Go 的特性。</p>
</div>
</div>
</div>
</section>

结果没有显示 Biscuit 在系统性逃避语言能力。它使用动态分配、map、slice、多返回值、闭包与包组织，某些项比另外两个项目多，某些少。Channel 确实少，但另外两者也并非大量使用。没有使用 finalizer，也不意味着完全绕开 GC。这个比较支持的结论是“具有正常的高级语言使用形态”，不是单凭一张图证明代码质量或开发效率已经提高。

<section class="lecture-slide rag-ppt" id="s3218" aria-labelledby="s3218-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3218-original" title="投屏批注 · 30/62 53:38 · 把右半边也读完，别把零当成没有 GC"><img src="assets/screen.local/s081-20-s3218.webp" width="1340" height="749" alt="投屏批注 · 30/62 53:38：右侧又标出 go 语句、接口和导入等项目。" /></figure>
<div><span>投屏批注 · 30/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3218" title="从 53:38 打开原片（新标签页，原站可能有声音）" aria-label="从 53:38 打开原片（新标签页，原站可能有声音）"><time>53:38</time></a></div></header>
<div>
<h4 id="s3218-title">把右半边也读完，别把零当成没有 GC</h4>
<p>右侧又标出 go 语句、接口和导入等项目。中间 Finalizer 几乎贴着基线；显式设置终结器与依靠 GC 自动回收普通对象，是两件不同的事。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　开发便利与共享缓冲区的回收难题

**学生问：** 这么多语言特性是如何计数的，是否也用静态分析？

**讲者答：** 是。写一个小程序遍历语句，识别语句类型、参数和相关使用，就能统计，不需要手工读完两个百万行级项目。

代码是否更简单，作者承认这里带有主观经验。进程退出后，地址空间描述等复杂对象可能带有很多子结构，GC 能免去逐一追踪并释放其内存的代码。多返回值使接口表达清楚，闭包方便组织任务，map 则让程序员不必为了省去手写哈希表而退回线性查找。这些都让实现更直接。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 36 页印刷原图</summary><figure class="diagram" id="p36-original" title="课表课件 p.36 · 作者说的「简化」落在具体操作上"><img src="assets/slides.local/s081-20-p36.webp" width="1800" height="1013" alt="课表课件 p.36：从 GC 分配、切片到 defer、闭包与 map，列表讲的是哪些重复工作不必自己写。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=36" title="打开课表 PDF 第 36 页（新标签页）">课表课件 · 第 36 页</a><span>页脚 31/62</span></div></header>
<div>
<h4 id="p36-title">作者说的「简化」落在具体操作上</h4>
<p>从 GC 分配、切片到 defer、闭包与 map，列表讲的是哪些重复工作不必自己写。标题下的 qualitatively 也在提醒，这是一组工程经验，并非开发用时的受控测量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3350" aria-labelledby="s3350-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3350-original" title="投屏批注 · 31/62 55:50 · 箭头为什么单独指着多返回值"><img src="assets/screen.local/s081-20-s3350.webp" width="1052" height="906" alt="投屏批注 · 31/62 55:50：multi-valued return 允许一个调用同时返回结果和错误。" /></figure>
<div><span>投屏批注 · 31/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3350" title="从 55:50 打开原片（新标签页，原站可能有声音）" aria-label="从 55:50 打开原片（新标签页，原站可能有声音）"><time>55:50</time></a></div></header>
<div>
<h4 id="s3350-title">箭头为什么单独指着多返回值</h4>
<p>multi-valued return 允许一个调用同时返回结果和错误。调用者能就地分开检查两者，不必为了多带回一项信息就另外约定一个输出指针。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="课表课件 p.37 · 共享的难点在最后由谁释放"><img src="assets/slides.local/s081-20-p37.webp" width="1800" height="1013" alt="课表课件 p.37：两行对比只改变了一件事：内存回收由收集器判断，还是程序员安排。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=37" title="打开课表 PDF 第 37 页（新标签页）">课表课件 · 第 37 页</a><span>页脚 32/62</span></div></header>
<div>
<h4 id="p37-title">共享的难点在最后由谁释放</h4>
<p>两行对比只改变了一件事：内存回收由收集器判断，还是程序员安排。两条线程如何安全读写同一内容，依然需要自己的同步协议。</p>
</div>
</div>
</div>
</section>

讲者用共享缓冲区给出一个具体例子：先分配对象，再启动一条 goroutine 调用 `process1(buf)`，当前线程继续执行 `process2(buf)`。两条执行流都要访问同一对象，但结束顺序不确定。C 代码必须决定由谁回收，怎样证明另一条执行流已经结束。Go 则让两边各自持有正常引用，等两边都不用了，再由 GC 找到并回收。难点不是分配那一行，而是跨线程生命周期协调。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 38 页印刷原图</summary><figure class="diagram" id="p38-original" title="课表课件 p.38 · 沿大括号找两条独立的执行流"><img src="assets/slides.local/s081-20-p38.webp" width="1800" height="1013" alt="课表课件 p.38：go 启动的闭包包住 process1，括号外的 process2 仍由原执行流调用。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=38" title="打开课表 PDF 第 38 页（新标签页）">课表课件 · 第 38 页</a><span>页脚 33/62</span></div></header>
<div>
<h4 id="p38-title">沿大括号找两条独立的执行流</h4>
<p>go 启动的闭包包住 process1，括号外的 process2 仍由原执行流调用。末行把问题写成红色：若换成 C，究竟在哪一处能放心 free(buf)？这行红字是印刷内容。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3418" aria-labelledby="s3418-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3418-original" title="投屏批注 · 33/62 56:58 · 三支手画箭头连起来看同一块 buf"><img src="assets/screen.local/s081-20-s3418.webp" width="1192" height="666" alt="投屏批注 · 33/62 56:58：最上面只有一次 new。" /></figure>
<div><span>投屏批注 · 33/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3418" title="从 56:58 打开原片（新标签页，原站可能有声音）" aria-label="从 56:58 打开原片（新标签页，原站可能有声音）"><time>56:58</time></a></div></header>
<div>
<h4 id="s3418-title">三支手画箭头连起来看同一块 buf</h4>
<p>最上面只有一次 new。中间和左下的箭头分别落在两个使用点；哪边先返回都不能证明另一边已经用完。只有所有可达引用都消失，这块内存才具备回收条件。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　读无锁链表：移出数据结构不等于可以释放

收集器从线程栈等根出发追踪引用，当没有任何执行流还指向缓冲区时，才会在之后回收。C 当然可以用引用计数解决共享生命周期，但计数更新本身需要锁或原子操作，多核争用时也可能成为性能瓶颈。于是内核常希望读路径既不拿锁，也不反复写引用计数所在的缓存行。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="课表课件 p.39 · 一次读为何也可能让其他核付代价"><img src="assets/slides.local/s081-20-p39.webp" width="1800" height="1013" alt="课表课件 p.39：锁和引用计数都可能让读者写共享状态。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=39" title="打开课表 PDF 第 39 页（新标签页）">课表课件 · 第 39 页</a><span>页脚 34/62</span></div></header>
<div>
<h4 id="p39-title">一次读为何也可能让其他核付代价</h4>
<p>锁和引用计数都可能让读者写共享状态。如果查找是热点，让每个读者先加计数、结束再减计数，缓存行就可能频繁在核间来回移动。省去这些写入又留下寿命问题。</p>
</div>
</div>
</div>
</section>

课堂用链表头示例说明这个问题。`get` 原子读取 `Head` 并返回指针，不拿锁；`pop` 则先拿写侧锁，读取当前头，再把 `Head` 原子更新为下一个节点，最后解锁。这个设计只有读路径无锁，不能把它叫作所有操作都无锁。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 40 页，分行读未批注的伪代码</summary><figure class="diagram" id="p40-original" title="课表课件 p.40 · 先找出谁会写 Head"><img src="assets/slides.local/s081-20-p40.webp" width="1800" height="1013" alt="课表课件 p.40：上面的 get 只取一次头指针。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=40" title="打开课表 PDF 第 40 页（新标签页）">课表课件 · 第 40 页</a><span>页脚 35/62</span></div></header>
<div>
<h4 id="p40-title">先找出谁会写 Head</h4>
<p>上面的 get 只取一次头指针。下面的 pop 用锁串行化写者，头非空时把 v.next 发布为新头。示例并没有写出 free(v)，那正是接下来需要论证的步骤。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3525" aria-labelledby="s3525-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3525-original" title="投屏批注 · 35/62 58:45 · lock free 的箭头只指向 get"><img src="assets/screen.local/s081-20-s3525.webp" width="1659" height="802" alt="投屏批注 · 35/62 58:45：红线把上下两个函数分开。" /></figure>
<div><span>投屏批注 · 35/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3525" title="从 58:45 打开原片（新标签页，原站可能有声音）" aria-label="从 58:45 打开原片（新标签页，原站可能有声音）"><time>58:45</time></a></div></header>
<div>
<h4 id="s3525-title">lock free 的箭头只指向 get</h4>
<p>红线把上下两个函数分开。上面用 atomic_load 读 Head，下面明明还有 Lock 和 Unlock；这里的「无锁」只描述读者不拿那把锁。</p>
</div>
</div>
</div>
</section>

难点是 `pop` 之后能否立刻 `free` 被移出的节点。答案是否定的：另一个读者可能恰好在原子更新前获得了旧指针，随后继续访问它。写者之间有锁，并不能保护这些不拿锁的读者。

<section class="lecture-slide rag-ppt" id="s3565" aria-labelledby="s3565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3565-original" title="投屏批注 · 35/62 59:25 · 沿弯箭头重演一次危险的交错"><img src="assets/screen.local/s081-20-s3565.webp" width="1661" height="777" alt="投屏批注 · 35/62 59:25：读者先拿到旧头 v，写者随后把 Head 改成 v.next。" /></figure>
<div><span>投屏批注 · 35/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3565" title="从 59:25 打开原片（新标签页，原站可能有声音）" aria-label="从 59:25 打开原片（新标签页，原站可能有声音）"><time>59:25</time></a></div></header>
<div>
<h4 id="s3565-title">沿弯箭头重演一次危险的交错</h4>
<p>读者先拿到旧头 v，写者随后把 Head 改成 v.next。新读者看不到 v 了，旧读者却仍可能使用它。底部的解锁只结束写者临界区，不能作为释放旧节点的证明。</p>
</div>
</div>
</div>
</section>

Linux 的 RCU 用延迟回收处理这类问题，等到符合安全条件后再释放。但读者与写者必须遵守一组规则，不能只学会一个原子 load/store 就认为生命周期问题结束了。后面的 RCU 课会专门讨论这些规则。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="课表课件 p.41 · RCU 和 GC 各用什么证据决定能否回收"><img src="assets/slides.local/s081-20-p41.webp" width="1800" height="1013" alt="课表课件 p.41：上半页用经典 RCU 作说明：在读侧遵守约束的前提下，推迟释放直到旧读者都已退出。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=41" title="打开课表 PDF 第 41 页（新标签页）">课表课件 · 第 41 页</a><span>页脚 36/62</span></div></header>
<div>
<h4 id="p41-title">RCU 和 GC 各用什么证据决定能否回收</h4>
<p>上半页用经典 RCU 作说明：在读侧遵守约束的前提下，推迟释放直到旧读者都已退出。下半页的 GC 则跟踪可达引用。这里用上下文切换说明静止点，不是所有 RCU 变体的完整规则。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　GC 简化的是回收协议，安全收益仍有边界

课堂提到的经典 RCU 使用方式，对读侧临界区中的睡眠或调度有限制，程序员要谨慎遵守。GC 则直接依据是否仍有引用判断可回收性，不需要为了内存回收单独要求读者在某个调度点前放弃指针。这里免去的是释放协议，数据结构更新的原子性与逻辑正确性仍然需要设计。

然后回到 CVE 检查。作者人工读修复补丁，判断若对应逻辑写在 Go 中，结果是否改变。65 个可检查的漏洞里，11 个无法判断，14 个属于仍可能在 Go 中发生的逻辑错误；剩余 40 个分成 8 个 use-after-free／double-free 与 32 个越界。前一类由正常的 GC 生命周期管理避免，后一类可能变成边界检查 panic 或被语言机制消除。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="课表课件 p.42 · 手工看补丁，而不是在 Biscuit 里重放攻击"><img src="assets/slides.local/s081-20-p42.webp" width="1800" height="1013" alt="课表课件 p.42：第一行限定为 2017 年有公开修复可读的 Linux 执行代码类漏洞。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=42" title="打开课表 PDF 第 42 页（新标签页）">课表课件 · 第 42 页</a><span>页脚 37/62</span></div></header>
<div>
<h4 id="p42-title">手工看补丁，而不是在 Biscuit 里重放攻击</h4>
<p>第一行限定为 2017 年有公开修复可读的 Linux 执行代码类漏洞。第二行说明分类办法：逐项判断相同错误若在 Biscuit 的语言约束下发生，后果会怎样。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3717" aria-labelledby="s3717-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3717-original" title="投屏批注 · 38/62 61:57 · 红圈里的 8 加 32 才是开头的 40"><img src="assets/screen.local/s081-20-s3717.webp" width="1661" height="905" alt="投屏批注 · 38/62 61:57：先排除上面两行：11 例无法判定，14 例逻辑问题仍在。" /></figure>
<div><span>投屏批注 · 38/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3717" title="从 61:57 打开原片（新标签页，原站可能有声音）" aria-label="从 61:57 打开原片（新标签页，原站可能有声音）"><time>61:57</time></a></div></header>
<div>
<h4 id="s3717-title">红圈里的 8 加 32 才是开头的 40</h4>
<p>先排除上面两行：11 例无法判定，14 例逻辑问题仍在。手写 HLL 旁圈出的 8 是释放后使用或重复释放，32 是越界。两组受益的机制不同。</p>
</div>
</div>
</div>
</section>

Panic 会影响服务可用性，并不是理想结果，但通常优于让内存损坏变成执行攻击者代码的机会。因此这项评价说的是特定漏洞类别的缓解，并非“Go 内核没有漏洞”。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 43 页，核对四类结果</summary><figure class="diagram" id="p43-original" title="课表课件 p.43 · 别把右边两种结果都译成「错误消失」"><img src="assets/slides.local/s081-20-p43.webp" width="1800" height="1013" alt="课表课件 p.43：第三行写 disappear due to GC，第四行却写 panic or disappear。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=43" title="打开课表 PDF 第 43 页（新标签页）">课表课件 · 第 43 页</a><span>页脚 38/62</span></div></header>
<div>
<h4 id="p43-title">别把右边两种结果都译成「错误消失」</h4>
<p>第三行写 disappear due to GC，第四行却写 panic or disappear。前者不用程序员决定普通堆对象何时释放，后者也可能只是及时停止执行，避免越界破坏别处的内存。</p>
</div>
</div>
</div>
</section>

讲者进入性能部分，并说明时间有限，可能跳过部分幻灯片，以便留下讨论时间。实验在真实机器上运行：四核 2.8 GHz Intel 处理器、16 GB RAM、关闭超线程；使用 Web 服务器、键值存储与邮件型基准，让内核承担大量工作。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="课表课件 p.44 · 六个问题中，最后一项留在课件里"><img src="assets/slides.local/s081-20-p44.webp" width="1800" height="1013" alt="课表课件 p.44：清单先问完整系统离 Linux 多远，再问成本分布、GC 总量与停顿，接着缩到功能对齐的路径。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=44" title="打开课表 PDF 第 44 页（新标签页）">课表课件 · 第 44 页</a><span>页脚 39/62</span></div></header>
<div>
<h4 id="p44-title">六个问题中，最后一项留在课件里</h4>
<p>清单先问完整系统离 Linux 多远，再问成本分布、GC 总量与停顿，接着缩到功能对齐的路径。最后一项是随核心数扩展，讲者后来快速翻过，没有在课堂逐点分析。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="课表课件 p.45 · 实机测试台与三种工作负载"><img src="assets/slides.local/s081-20-p45.webp" width="1800" height="1013" alt="课表课件 p.45：硬件栏写明四核 2.8 GHz Xeon X3460、16 GB、超线程关闭。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=45" title="打开课表 PDF 第 45 页（新标签页）">课表课件 · 第 45 页</a><span>页脚 40/62</span></div></header>
<div>
<h4 id="p45-title">实机测试台与三种工作负载</h4>
<p>硬件栏写明四核 2.8 GHz Xeon X3460、16 GB、超线程关闭。下方列出 NGINX 1.11.5、Redis 3.0.5 和模拟邮件服务器工作的 CMailbench，这组结果不是在 QEMU 中测的。</p>
</div>
</div>
</div>
</section>

## 吞吐量、堆余量与请求的尾延迟

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　应用级吞吐量与额外开销分解

这些应用的执行时间主要花在内核，因此能检验系统调用路径，而不是测一个几乎不进内核的用户计算程序。第一个问题是 Biscuit 是否与生产内核处于相近性能范围。比较时采用 Linux 4.9 系列，并关闭 Biscuit 没有的一些功能，例如页表隔离、retpoline 等，以尽量减小功能不对称。

<section class="lecture-slide rag-ppt" id="s3792" aria-labelledby="s3792-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3792-original" title="课堂投屏 · 41/62 63:12 · 这组实验想把 CPU 时间花在内核里"><img src="assets/screen.local/s081-20-s3792.webp" width="1279" height="716" alt="课堂投屏 · 41/62 63:12：第一行给出 79%–92% 的内核时间，下面是内存文件系统、运行一分钟、Biscuit 堆为 512 MB。" /></figure>
<div><span>课堂投屏 · 41/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3792" title="从 63:12 打开原片（新标签页，原站可能有声音）" aria-label="从 63:12 打开原片（新标签页，原站可能有声音）"><time>63:12</time></a></div></header>
<div>
<h4 id="s3792-title">这组实验想把 CPU 时间花在内核里</h4>
<p>第一行给出 79%–92% 的内核时间，下面是内存文件系统、运行一分钟、Biscuit 堆为 512 MB。512 MB 只指内核堆的预算，不能与物理机的 16 GB 互换。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 46 页印刷原图</summary><figure class="diagram" id="p46-original" title="课表课件 p.46 · 为什么选内存文件系统"><img src="assets/slides.local/s081-20-p46.webp" width="1800" height="1013" alt="课表课件 p.46：若主要耗时是等磁盘，内核里多执行几条指令很容易被设备延迟掩盖。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=46" title="打开课表 PDF 第 46 页（新标签页）">课表课件 · 第 46 页</a><span>页脚 41/62</span></div></header>
<div>
<h4 id="p46-title">为什么选内存文件系统</h4>
<p>若主要耗时是等磁盘，内核里多执行几条指令很容易被设备延迟掩盖。此处让 CPU 保持忙碌，后面才有条件比较各类指令的成本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="课表课件 p.47 · 第一轮只比较应用完成了多少工作"><img src="assets/slides.local/s081-20-p47.webp" width="1800" height="1013" alt="课表课件 p.47：第二行要求测应用吞吐量。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=47" title="打开课表 PDF 第 47 页（新标签页）">课表课件 · 第 47 页</a><span>页脚 42/62</span></div></header>
<div>
<h4 id="p47-title">第一轮只比较应用完成了多少工作</h4>
<p>第二行要求测应用吞吐量。先在每个应用内部横向比较两种内核；邮件、网页与键值查询的一次操作含义不同，不应把三行直接相加或按绝对值排名。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3838" aria-labelledby="s3838-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3838-original" title="投屏批注 · 43/62 63:58 · 两条短线点出 Linux 对照组关掉的功能"><img src="assets/screen.local/s081-20-s3838.webp" width="1540" height="881" alt="投屏批注 · 43/62 63:58：上方给出 Debian 9.4、Linux 4.9.82。" /></figure>
<div><span>投屏批注 · 43/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3838" title="从 63:58 打开原片（新标签页，原站可能有声音）" aria-label="从 63:58 打开原片（新标签页，原站可能有声音）"><time>63:58</time></a></div></header>
<div>
<h4 id="s3838-title">两条短线点出 Linux 对照组关掉的功能</h4>
<p>上方给出 Debian 9.4、Linux 4.9.82。页表隔离与 retpoline 都被红笔点出，下方还有地址随机化、透明大页等。这里记录的是论文的比较配置，并非常规部署建议。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 48 页印刷原图</summary><figure class="diagram" id="p48-original" title="课表课件 p.48 · 这张清单为什么以省略号收尾"><img src="assets/slides.local/s081-20-p48.webp" width="1800" height="1013" alt="课表课件 p.48：上方说的是在这些应用上影响 Linux 表现的选项，并没有穷举两者全部差异。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=48" title="打开课表 PDF 第 48 页（新标签页）">课表课件 · 第 48 页</a><span>页脚 43/62</span></div></header>
<div>
<h4 id="p48-title">这张清单为什么以省略号收尾</h4>
<p>上方说的是在这些应用上影响 Linux 表现的选项，并没有穷举两者全部差异。即使关闭所列项目，也不能把后面的吞吐差直接记到编译器或 GC 名下。</p>
</div>
</div>
</div>
</section>

课堂口头把差距概括为约一成，强调不要对这个数字作过度解释。两边并不完全等价，但至少没有出现几倍、十倍的落差，这使继续讨论语言开销具有意义。精确吞吐量及比值见课程资料 §4.5；口头估计不替代论文表格。

<section class="lecture-slide rag-ppt" id="s3873" aria-labelledby="s3873-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3873-original" title="投屏批注 · 44/62 64:33 · 实拍里的比值栏确实留着问号"><img src="assets/screen.local/s081-20-s3873.webp" width="1663" height="905" alt="投屏批注 · 44/62 64:33：两条红竖线把 Biscuit 与 Linux 的每秒操作数分开，Ratio 一栏仍写着 1.??。" /></figure>
<div><span>投屏批注 · 44/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3873" title="从 64:33 打开原片（新标签页，原站可能有声音）" aria-label="从 64:33 打开原片（新标签页，原站可能有声音）"><time>64:33</time></a></div></header>
<div>
<h4 id="s3873-title">实拍里的比值栏确实留着问号</h4>
<p>两条红竖线把 Biscuit 与 Linux 的每秒操作数分开，Ratio 一栏仍写着 1.??。第一行用右数除以左数，17,034 ÷ 15,862 约为 1.074。问号没有遮住原始计数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 49 页，自己算三组吞吐量之比</summary><figure class="diagram" id="p49-original" title="课表课件 p.49 · 用论文图 9 补读留空的三行"><img src="assets/slides.local/s081-20-p49.webp" width="1800" height="1013" alt="课表课件 p.49：课表版同样留下问号。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=49" title="打开课表 PDF 第 49 页（新标签页）">课表课件 · 第 49 页</a><span>页脚 44/62</span></div></header>
<div>
<h4 id="p49-title">用论文图 9 补读留空的三行</h4>
<p>课表版同样留下问号。按 Linux/Biscuit 算，内存版 CMailbench、NGINX、Redis 分别约为 1.07、1.07、1.09；这些是据表计算并与论文核对的数，不是讲者现场填入的答案。</p>
</div>
</div>
</div>
</section>

随后通过性能剖析等方法，把 CPU 时间归类：GC；函数入口的 prologue 检查；写屏障；以及数组边界、空指针等安全检查。Prologue 要检查当前 goroutine 的栈是否够用，必要时触发扩栈，也承担运行时协调。写屏障则在并发 GC 期间帮助收集器正确追踪新建立或被修改的引用。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 50 页印刷原图</summary><figure class="diagram" id="p50-original" title="课表课件 p.50 · CPU 采样按执行的工作归类"><img src="assets/slides.local/s081-20-p50.webp" width="1800" height="1013" alt="课表课件 p.50：分别记录收集器、函数序言、写屏障和安全检查的周期。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=50" title="打开课表 PDF 第 50 页（新标签页）">课表课件 · 第 50 页</a><span>页脚 45/62</span></div></header>
<div>
<h4 id="p50-title">CPU 采样按执行的工作归类</h4>
<p>分别记录收集器、函数序言、写屏障和安全检查的周期。普通分配器也要查找空闲空间，C 程序同样要付出这部分代价，不能将所有内存管理工作都记为高级语言特有的成本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3940" aria-labelledby="s3940-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3940-original" title="投屏批注 · 45/62 65:40 · 为什么 GC 与写屏障分两行？"><img src="assets/screen.local/s081-20-s3940.webp" width="1450" height="816" alt="投屏批注 · 45/62 65:40：四条红记号中，第一条指收集器的工作，第三条指更新指针时配合收集器的额外操作。" /></figure>
<div><span>投屏批注 · 45/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a></div></header>
<div>
<h4 id="s3940-title">为什么 GC 与写屏障分两行？</h4>
<p>四条红记号中，第一条指收集器的工作，第三条指更新指针时配合收集器的额外操作。即使程序此时正在执行自己的写入语句，也可能承担一部分垃圾收集的成本。</p>
</div>
</div>
</div>
</section>

测量中的 GC 确实运行了，不是给一个无穷大的堆、让测试结束前根本不收集。**编者补充：** 论文 §8.3 另做了不触发 GC 的对照运行，利用两次耗时的差估算 GC 份额。不要把这次对照与表中有收集次数的主实验混为一谈。接下来观察到的低 GC 百分比，必须放在这些应用的存活对象规模下解释。

<section class="lecture-slide rag-ppt" id="s3959" aria-labelledby="s3959-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3959-original" title="投屏批注 · 46/62 65:59 · 先把百分数和次数分开"><img src="assets/screen.local/s081-20-s3959.webp" width="1348" height="395" alt="投屏批注 · 46/62 65:59：两个红圈分别围住 GC cycles 与 GCs。" /></figure>
<div><span>投屏批注 · 46/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3959" title="从 65:59 打开原片（新标签页，原站可能有声音）" aria-label="从 65:59 打开原片（新标签页，原站可能有声音）"><time>65:59</time></a></div></header>
<div>
<h4 id="s3959-title">先把百分数和次数分开</h4>
<p>两个红圈分别围住 GC cycles 与 GCs。以 NGINX 为例，左边的 2% 说的是处理器时间份额，旁边的 32 是收集次数。不能只因第一列很小，就说没有真正运行 GC。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　GC 开销由存活数据和余量共同决定

这些负载里，最明显的高级语言额外开销反而是函数入口检查。GC 大约占 1%–3%，写屏障不到 1%，安全检查约 2%–3%。讲者认为 prologue 在未来有优化空间，但这是当时实现测得的结果，不能先把尚未完成的改进算进去。

<section class="lecture-slide rag-ppt" id="s4010" aria-labelledby="s4010-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4010-original" title="投屏批注 · 46/62 66:50 · 第三个圈标出了比 GC 更贵的项目"><img src="assets/screen.local/s081-20-s4010.webp" width="1663" height="908" alt="投屏批注 · 46/62 66:50：序言一列从上到下是 6%、6%、4%，逐行都比第一圈的 3%、2%、1% 高。" /></figure>
<div><span>投屏批注 · 46/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4010" title="从 66:50 打开原片（新标签页，原站可能有声音）" aria-label="从 66:50 打开原片（新标签页，原站可能有声音）"><time>66:50</time></a></div></header>
<div>
<h4 id="s4010-title">第三个圈标出了比 GC 更贵的项目</h4>
<p>序言一列从上到下是 6%、6%、4%，逐行都比第一圈的 3%、2%、1% 高。右边另外两列是写屏障与安全检查；底下的长箭头提醒，GC 这列很受存活集大小影响。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 51 页，逐列核对原表</summary><figure class="diagram" id="p51-original" title="课表课件 p.51 · 分配得快，不等于活得久"><img src="assets/slides.local/s081-20-p51.webp" width="1800" height="1013" alt="课表课件 p.51：表下两行给出低 GC 占比的背景：基准很快就能分配出许多内核对象，但长时间留存的少。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=51" title="打开课表 PDF 第 51 页（新标签页）">课表课件 · 第 51 页</a><span>页脚 46/62</span></div></header>
<div>
<h4 id="p51-title">分配得快，不等于活得久</h4>
<p>表下两行给出低 GC 占比的背景：基准很快就能分配出许多内核对象，但长时间留存的少。下一组实验特意改变这个条件，而不是继续重复同一测试。</p>
</div>
</div>
</div>
</section>

GC 的低成本不具有普遍保证。活着的对象越多，每轮要追踪的工作通常越多；可供继续分配的空闲堆空间越少，就越频繁地收集。为把这个因素放大，作者人为保留约两百万个 vnode，可理解为大量类似 inode 的文件描述对象，总计 640 MB 存活数据，然后改变额外空闲内存。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 52 页，查看投屏中一闪而过的两条关系</summary><figure class="diagram" id="p52-original" title="课表课件 p.52 · 每轮有多贵，与多久收一轮"><img src="assets/slides.local/s081-20-p52.webp" width="1800" height="1013" alt="课表课件 p.52：前两行分别看存活数据与空闲堆：前者多了，每轮要追踪更多对象；后者少了，下一轮来得更早。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=52" title="打开课表 PDF 第 52 页（新标签页）">课表课件 · 第 52 页</a><span>页脚 47/62</span></div></header>
<div>
<h4 id="p52-title">每轮有多贵，与多久收一轮</h4>
<p>前两行分别看存活数据与空闲堆：前者多了，每轮要追踪更多对象；后者少了，下一轮来得更早。末行的正比关系用来解释趋势，并非任意程序都服从的精确公式。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="课表课件 p.53 · 把存活集固定下来，再改变空闲量"><img src="assets/slides.local/s081-20-p53.webp" width="1800" height="1013" alt="课表课件 p.53：先保留两百万个 vnode，令它们一直可达，然后改变空闲堆容量，运行 CMailbench。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=53" title="打开课表 PDF 第 53 页（新标签页）">课表课件 · 第 53 页</a><span>页脚 48/62</span></div></header>
<div>
<h4 id="p53-title">把存活集固定下来，再改变空闲量</h4>
<p>先保留两百万个 vnode，令它们一直可达，然后改变空闲堆容量，运行 CMailbench。这样同样一批长寿命内核对象，就有了不同大小的分配余量。</p>
</div>
</div>
</div>
</section>

当空闲只有 320 MB 时，存活／空闲比为 2，GC 占到 34%；若空闲是 1,280 MB，即存活数据的两倍，GC 约降到 9%。这意味着该实验要把 GC 控制在约 10% 以下，需要的**总堆空间**约为存活数据的三倍，而不是说整台机器所有内存都必须乘三。

<section class="lecture-slide rag-ppt" id="s4069" aria-labelledby="s4069-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4069-original" title="投屏批注 · 49/62 67:49 · 只读第一行，320 不是堆的总大小"><img src="assets/screen.local/s081-20-s4069.webp" width="1273" height="467" alt="投屏批注 · 49/62 67:49：三行 Live 都是红圈内的 640 MB。" /></figure>
<div><span>投屏批注 · 49/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4069" title="从 67:49 打开原片（新标签页，原站可能有声音）" aria-label="从 67:49 打开原片（新标签页，原站可能有声音）"><time>67:49</time></a></div></header>
<div>
<h4 id="s4069-title">只读第一行，320 不是堆的总大小</h4>
<p>三行 Live 都是红圈内的 640 MB。第一行 Free 单独划了 320 MB，因此这一行总堆为 960 MB；在这样的余量下，最右一列 GC 占到 34%。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4100" aria-labelledby="s4100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4100-original" title="投屏批注 · 49/62 68:20 · 再读末行，三倍来自哪两个数？"><img src="assets/screen.local/s081-20-s4100.webp" width="1663" height="904" alt="投屏批注 · 49/62 68:20：末行的空闲量划到 1,280 MB，GC 降到 9%。" /></figure>
<div><span>投屏批注 · 49/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4100" title="从 68:20 打开原片（新标签页，原站可能有声音）" aria-label="从 68:20 打开原片（新标签页，原站可能有声音）"><time>68:20</time></a></div></header>
<div>
<h4 id="s4100-title">再读末行，三倍来自哪两个数？</h4>
<p>末行的空闲量划到 1,280 MB，GC 降到 9%。底部的 3× 指总堆与存活集之比，即 (640 + 1,280) ÷ 640；上方 Ratio 用的是另一组分子分母。</p>
</div>
</div>
</div>
</section>

**学生问：** 写屏障是否通过修改页面权限实现？讲者用此前 Appel–Li 课中的复制收集帮助类比：收集时必须追踪某些指针访问和变化。但这只是概念联系，不能把那次复制式 GC 的实现照搬到 Go；准确区别接下一段。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　读表澄清与请求累计延迟

关于写屏障，课堂强调它帮助发现需要被收集器追踪的指针。**编者校订：** Go 1.10 在本文使用的是并发、非移动的标记清扫 GC；这里的写屏障是编译器插入的引用更新检查，不是把堆分成 from-space／to-space 的复制算法，也不等于给页面设置只读权限。

**学生问：** 为什么存活数据能比 free 还大？是否总共只有 320 MB，却存了 640 MB？

**讲者答：** 表里的 free 是额外可用余量，不是总量。第一行总量是 `640 + 320 = 960 MB`，最后一行是 `640 + 1280 = 1920 MB`。余量更大，收集器在与应用交错运行时更从容，因此开销下降。学生确认误把 free 看成 total，疑惑得到澄清。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 54 页，把 Free 换成 Total 再算一次</summary><figure class="diagram" id="p54-original" title="课表课件 p.54 · 同一轮实验，讲义与论文的比值不同"><img src="assets/slides.local/s081-20-p54.webp" width="1800" height="1013" alt="课表课件 p.54：课件 Ratio 是 Live/Free，依次为 2、1、0.5；论文图 8 在相同三组数据上用 Live/Total，约为 0.67、0.50、0.33。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=54" title="打开课表 PDF 第 54 页（新标签页）">课表课件 · 第 54 页</a><span>页脚 49/62</span></div></header>
<div>
<h4 id="p54-title">同一轮实验，讲义与论文的比值不同</h4>
<p>课件 Ratio 是 Live/Free，依次为 2、1、0.5；论文图 8 在相同三组数据上用 Live/Total，约为 0.67、0.50、0.33。中间一行可验算：640 MB 存活、640 MB 空闲，合计 1,280 MB。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4230" aria-labelledby="s4230-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 70:30 的过页画面</summary><figure class="diagram" id="s4230-original" title="课堂投屏 · 50/62 70:30 · 讲者翻过了分时机的例子"><img src="assets/screen.local/s081-20-s4230.webp" width="1657" height="904" alt="课堂投屏 · 50/62 70:30：页脚 50/62 在问答之后短暂出现。" /></figure></details>
<div><span>课堂投屏 · 50/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4230" title="从 70:30 打开原片（新标签页，原站可能有声音）" aria-label="从 70:30 打开原片（新标签页，原站可能有声音）"><time>70:30</time></a></div></header>
<div>
<h4 id="s4230-title">讲者翻过了分时机的例子</h4>
<p>页脚 50/62 在问答之后短暂出现。页面把 MIT 分时机的进程驻留内存与内核堆并列，讲者随即转到暂停问题。这里没有进行一次新的课堂实测。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 55 页，查看课上略过的例子</summary><figure class="diagram" id="p55-original" title="课表补读 p.55 · 书面对照：分时机的 RSS 不是内核堆"><img src="assets/slides.local/s081-20-p55.webp" width="1800" height="1013" alt="课表补读 p.55：原页举例：80 个用户、800 个任务、RSS 约 9–16 GB，内核堆不足 2 GB。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=55" title="打开课表 PDF 第 55 页（新标签页）">课表补读 · 第 55 页</a><span>页脚 50/62</span></div></header>
<div>
<h4 id="p55-title">书面对照：分时机的 RSS 不是内核堆</h4>
<p>原页举例：80 个用户、800 个任务、RSS 约 9–16 GB，内核堆不足 2 GB。括号还单列了可能驱逐的文件缓存；不能拿用户进程的 RSS 当作上一表的 Live。</p>
</div>
</div>
</div>
</section>

接着讨论暂停。Go 的并发 GC 用很短的 stop-the-world 阶段协调工作，然后让应用继续执行；分配时还会夹带少量收集工作。因此即使没有一次很长的全局停顿，请求仍可能遭遇多次小延迟。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="课表课件 p.56 · 并发收集并不保证请求完全不受影响"><img src="assets/slides.local/s081-20-p56.webp" width="1800" height="1013" alt="课表课件 p.56：下面两点说，Go 将收集工作与程序执行交错安排。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=56" title="打开课表 PDF 第 56 页（新标签页）">课表课件 · 第 56 页</a><span>页脚 51/62</span></div></header>
<div>
<h4 id="p56-title">并发收集并不保证请求完全不受影响</h4>
<p>下面两点说，Go 将收集工作与程序执行交错安排。这样可能避免一次很长的停顿，却把若干小段延迟分散到一条处理路径的不同位置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="课表课件 p.57 · 先逐次记录，再按请求求和"><img src="assets/slides.local/s081-20-p57.webp" width="1800" height="1013" alt="课表课件 p.57：第一行指定 NGINX，最后一行改用请求作为统计单位。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=57" title="打开课表 PDF 第 57 页（新标签页）">课表课件 · 第 57 页</a><span>页脚 52/62</span></div></header>
<div>
<h4 id="p57-title">先逐次记录，再按请求求和</h4>
<p>第一行指定 NGINX，最后一行改用请求作为统计单位。同一请求里可能有多次分配受影响，因此最长的一次延迟和最慢请求累计遭遇的延迟不是同一个量。</p>
</div>
</div>
</div>
</section>

NGINX 测量中，单次分配遭遇的最大 GC 延迟为 **115 微秒**，原因是标记 TCP 连接表的一大部分；一次请求把多次暂停相加，最坏为 **582 微秒**。**校订说明：** 本段 ASR 两次写成 150，71:40 的投屏、课表 PDF 第 58 页与论文均为 115；这里保留校订依据，不声称已逐句听音确认。

<section class="lecture-slide rag-ppt" id="s4300" aria-labelledby="s4300-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4300-original" title="课堂投屏 · 53/62 71:40 · 把 115、582 和 0.3% 分别放回原行"><img src="assets/screen.local/s081-20-s4300.webp" width="1457" height="693" alt="课堂投屏 · 53/62 71:40：首行是单次最大 115 微秒，括号解释为标记 TCP 连接表的很大一部分。" /></figure>
<div><span>课堂投屏 · 53/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4300" title="从 71:40 打开原片（新标签页，原站可能有声音）" aria-label="从 71:40 打开原片（新标签页，原站可能有声音）"><time>71:40</time></a></div></header>
<div>
<h4 id="s4300-title">把 115、582 和 0.3% 分别放回原行</h4>
<p>首行是单次最大 115 微秒，括号解释为标记 TCP 连接表的很大一部分。下一项是单个请求累计最大 582 微秒；末行说累计超过 100 微秒的请求不足 0.3%。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 58 页印刷原图</summary><figure class="diagram" id="p58-original" title="课表课件 p.58 · 一次分配的延迟不能直接当成全局停顿"><img src="assets/slides.local/s081-20-p58.webp" width="1800" height="1013" alt="课表课件 p.58：印刷页和实拍的首个数字都是 115。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=58" title="打开课表 PDF 第 58 页（新标签页）">课表课件 · 第 58 页</a><span>页脚 53/62</span></div></header>
<div>
<h4 id="p58-title">一次分配的延迟不能直接当成全局停顿</h4>
<p>印刷页和实拍的首个数字都是 115。论文按分配、系统调用和请求分别统计；这里的单次最大值指一次分配遇到的 GC 工作，并非说所有 CPU 都停了 115 微秒。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　尾延迟预算与更接近控制变量的微基准

只有不到 0.3% 的请求因 GC 延迟超过 100 微秒，但“很少”不自动等于“可以接受”。如果服务要求极低的最坏延迟，偶发的半毫秒级额外等待仍可能不合格。讲者以《The Tail at Scale》中毫秒到十毫秒量级的服务延迟作参照，说明某些应用可能有预算容纳它，而不是保证所有应用都能接受。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="课表课件 p.59 · 可否接受，需要一个具体的响应时间目标"><img src="assets/slides.local/s081-20-p59.webp" width="1800" height="1013" alt="课表课件 p.59：上一页结果中的 582 微秒在这里被拿来与服务延迟预算比较。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=59" title="打开课表 PDF 第 59 页（新标签页）">课表课件 · 第 59 页</a><span>页脚 54/62</span></div></header>
<div>
<h4 id="p59-title">可否接受，需要一个具体的响应时间目标</h4>
<p>上一页结果中的 582 微秒在这里被拿来与服务延迟预算比较。末行举出的 10 毫秒是另一项工作的第 99 百分位；不能把它当成 Biscuit 的实测百分位或实时保证。</p>
</div>
</div>
</div>
</section>

团队也观察到，升级 Go runtime 往往带来更好的 GC 延迟表现，这正是尽量少改 runtime、便于跟随上游的好处。

最后一个技术比较试图更直接隔离语言因素：挑选两条足够小、能够人工核对的内核路径，修改 C 与 Go 两边，使功能尽可能相同，再比较执行时间与机器指令。完整系统无法做到严格相同，但一个受限的路径更有机会。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="课表课件 p.60 · 把实验缩到能逐步比对的路径"><img src="assets/slides.local/s081-20-p60.webp" width="1800" height="1013" alt="课表课件 p.60：中间两条要求同时满足：是核心操作系统路径，又足够小，可以让两个实现做相同的事。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=60" title="打开课表 PDF 第 60 页（新标签页）">课表课件 · 第 60 页</a><span>页脚 55/62</span></div></header>
<div>
<h4 id="p60-title">把实验缩到能逐步比对的路径</h4>
<p>中间两条要求同时满足：是核心操作系统路径，又足够小，可以让两个实现做相同的事。末尾列出管道往返与缺页处理；课堂接着展开的是前者。</p>
</div>
</div>
</div>
</section>

课堂重点展示 pipe ping-pong：数据经管道来回传递，触发系统调用、唤醒和调度。Go 路径约 1.2 千行，C 约 1.8 千行；稳定阶段不分配堆对象，因此不触发 GC。剖析中两边最耗时的十条指令相对应，为“正在做相似工作”提供额外证据，而非仅凭源程序看起来相似。

<section class="lecture-slide rag-ppt" id="s4494" aria-labelledby="s4494-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4494-original" title="课堂投屏 · 56/62 74:54 · 这里的千行代码算到了内核里面"><img src="assets/screen.local/s081-20-s4494.webp" width="1298" height="727" alt="课堂投屏 · 56/62 74:54：屏幕写的是 Pipe ping-pong code path，而不是用户测试程序的长度。" /></figure>
<div><span>课堂投屏 · 56/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4494" title="从 74:54 打开原片（新标签页，原站可能有声音）" aria-label="从 74:54 打开原片（新标签页，原站可能有声音）"><time>74:54</time></a></div></header>
<div>
<h4 id="s4494-title">这里的千行代码算到了内核里面</h4>
<p>屏幕写的是 Pipe ping-pong code path，而不是用户测试程序的长度。稳定阶段没有新堆分配，也就不靠 GC 解释结果；两边最昂贵的十条指令还可以相互对照。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 61 页印刷原图</summary><figure class="diagram" id="p61-original" title="课表课件 p.61 · 短测试程序为什么能经过上千行实现"><img src="assets/slides.local/s081-20-p61.webp" width="1800" height="1013" alt="课表课件 p.61：Go 1.2k、C 1.8k 说的是核对过的内核源代码，涵盖进入系统调用、管道读写和切换等路径。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=61" title="打开课表 PDF 第 61 页（新标签页）">课表课件 · 第 61 页</a><span>页脚 56/62</span></div></header>
<div>
<h4 id="p61-title">短测试程序为什么能经过上千行实现</h4>
<p>Go 1.2k、C 1.8k 说的是核对过的内核源代码，涵盖进入系统调用、管道读写和切换等路径。论文 §8.7.1 用一对管道，让同一 CPU 上的两个进程交替读写，每次 5 字节。</p>
</div>
</div>
</div>
</section>

## 从管道往返的代价回到 xv6 的选择

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　C 的优势与学生的生命周期错误

在这条受控路径上，C 版本吞吐量约为 Go 的 1.15 倍。额外的函数入口、安全检查等使 Go 每轮执行更多指令，差距约 16%，与运行时间趋势一致。讲者的结论是 Go 确实更慢，但仍具有竞争力。比值是 1.15，不是 ASR 误写的 1.5；它也不代表所有内核工作都有固定 15% 的成本。

<section class="lecture-slide rag-ppt" id="s4546" aria-labelledby="s4546-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4546-original" title="投屏批注 · 57/62 75:46 · 一张画面里的两种页码和两种百分比"><img src="assets/screen.local/s081-20-s4546.webp" width="1665" height="1011" alt="投屏批注 · 57/62 75:46：特意保留上沿计数器：工具栏是 62 of 67，幻灯片右下却是 57/62。" /></figure>
<div><span>投屏批注 · 57/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4546" title="从 75:46 打开原片（新标签页，原站可能有声音）" aria-label="从 75:46 打开原片（新标签页，原站可能有声音）"><time>75:46</time></a></div></header>
<div>
<h4 id="s4546-title">一张画面里的两种页码和两种百分比</h4>
<p>特意保留上沿计数器：工具栏是 62 of 67，幻灯片右下却是 57/62。红圈中的 1.15 来自 536,193 ÷ 465,811，指 C 与 Go 的吞吐量之比；下方 16% 说的是 Go 每轮多执行的指令。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 62 页，核对 ops/s 的列序</summary><figure class="diagram" id="p62-original" title="课表课件 p.62 · 换分母就要换说法"><img src="assets/slides.local/s081-20-p62.webp" width="1800" height="1013" alt="课表课件 p.62：用 Go 吞吐作基准，C 高约 15%；用 C 作基准，Go 低约 13%。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=62" title="打开课表 PDF 第 62 页（新标签页）">课表课件 · 第 62 页</a><span>页脚 57/62</span></div></header>
<div>
<h4 id="p62-title">换分母就要换说法</h4>
<p>用 Go 吞吐作基准，C 高约 15%；用 C 作基准，Go 低约 13%。下方的指令差可用论文数据验算：(5,259 − 4,540) ÷ 4,540 约为 15.8%。</p>
</div>
</div>
</div>
</section>

讲者快速翻过后续扩展性幻灯片，没有展开讨论，随后回到开头的问题：如果 xv6 实验可以换用 Go 等高级语言，大家希望换吗？哪些具体错误会消失？

<section class="lecture-slide rag-ppt" id="s4550" aria-labelledby="s4550-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 75:50 的过页画面</summary><figure class="diagram" id="s4550-original" title="课堂投屏 · 58/62 75:50 · 第六问出现了，讲者没有在这里展开"><img src="assets/screen.local/s081-20-s4550.webp" width="1661" height="903" alt="课堂投屏 · 58/62 75:50：58/62 把「能否有效利用许多核」与「瓶颈是否来自 Go」分成两问。" /></figure></details>
<div><span>课堂投屏 · 58/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4550" title="从 75:50 打开原片（新标签页，原站可能有声音）" aria-label="从 75:50 打开原片（新标签页，原站可能有声音）"><time>75:50</time></a></div></header>
<div>
<h4 id="s4550-title">第六问出现了，讲者没有在这里展开</h4>
<p>58/62 把「能否有效利用许多核」与「瓶颈是否来自 Go」分成两问。下面三张课表图只作过页补读，不把图中的扩展性结果当成课堂讲解。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 63 页的扩展性提问</summary><figure class="diagram" id="p63-original" title="课表补读 p.63 · 补读一：多用几个核，不等于线性加速"><img src="assets/slides.local/s081-20-p63.webp" width="1800" height="1013" alt="课表补读 p.63：第一问问系统能否有效并行，第二问才问 Go 会不会限制并行度。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=63" title="打开课表 PDF 第 63 页（新标签页）">课表补读 · 第 63 页</a><span>页脚 58/62</span></div></header>
<div>
<h4 id="p63-title">补读一：多用几个核，不等于线性加速</h4>
<p>第一问问系统能否有效并行，第二问才问 Go 会不会限制并行度。若曲线弯下去，必须进一步区分运行时、内核锁和应用本身的竞争。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 64 页的实验设置</summary><figure class="diagram" id="p64-original" title="课表补读 p.64 · 补读二：这里改变的是核心数"><img src="assets/slides.local/s081-20-p64.webp" width="1800" height="1013" alt="课表补读 p.64：这页把实验限定为 CMailbench，从 1 个核心增加到 20 个，再看吞吐量。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=64" title="打开课表 PDF 第 64 页（新标签页）">课表补读 · 第 64 页</a><span>页脚 59/62</span></div></header>
<div>
<h4 id="p64-title">补读二：这里改变的是核心数</h4>
<p>这页把实验限定为 CMailbench，从 1 个核心增加到 20 个，再看吞吐量。不要把它套回先前固定的四核配置，也不要把横轴理解成并发连接数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 65 页，比较实测点与理想线</summary><figure class="diagram" id="p65-original" title="课表补读 p.65 · 补读三：绿色曲线在十核之后落后更多"><img src="assets/slides.local/s081-20-p65.webp" width="1800" height="1013" alt="课表补读 p.65：横轴是核心数，纵轴以每秒千次为单位。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=65" title="打开课表 PDF 第 65 页（新标签页）">课表补读 · 第 65 页</a><span>页脚 60/62</span></div></header>
<div>
<h4 id="p65-title">补读三：绿色曲线在十核之后落后更多</h4>
<p>横轴是核心数，纵轴以每秒千次为单位。理想线到 20 核约为 80，实测绿点约为 50。页下注明锁竞争及未针对 NUMA 优化；曲线本身无法把差距都归给语言。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4567" aria-labelledby="s4567-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4567-original" title="课堂投屏 · 61/62 76:07 · 翻到 61/62，却先请大家回忆 xv6"><img src="assets/screen.local/s081-20-s4567.webp" width="1663" height="907" alt="课堂投屏 · 61/62 76:07：画面已换成「新内核是否该用高级语言」。" /></figure>
<div><span>课堂投屏 · 61/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4567" title="从 76:07 打开原片（新标签页，原站可能有声音）" aria-label="从 76:07 打开原片（新标签页，原站可能有声音）"><time>76:07</time></a></div></header>
<div>
<h4 id="s4567-title">翻到 61/62，却先请大家回忆 xv6</h4>
<p>画面已换成「新内核是否该用高级语言」。下面几行把性能、内存和安全分别作为首要目标；在解释选择前，讲者先让同学们拿自己的实验错误来检验这些取舍。</p>
</div>
</div>
</div>
</section>

**一位学生的例子：** 在函数内建立对象，把指针返回给外部，之后继续使用时才发现对象已不存在。Frans 将它归入典型的生命周期错误；第二次遇到可能更快认出，但第一次很费时间。**编者说明：** 若该对象位于函数栈帧，这更精确地称为 use-after-return，与手动 `free` 后使用属于同一类悬空引用问题。

**另一位学生认为：** 虽然某些错误非常折磨人，直接使用低层语言仍有学习价值。没有高级抽象挡在中间，才能真正理解内核如何操作内存。这把“工程上最好用什么”与“课程里最好学什么”区分开了。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　字符串、map，以及 xv6 为什么仍会保留 C

学生继续分享经验。一位同学曾写过字符串末尾，程序没有立即给出有用错误，而是在别处表现得很奇怪；并不只发生在最初的工具实验。讲者认同，真正的字符串对象与边界保护能改善这种体验。

另一位同学提到，经常想要 map，却只能反复写循环查找；但对原来主要使用高级语言的人来说，C 也让自己第一次强烈意识到：程序最终是从 CPU 的角度执行这些具体操作。前一位同学又补充，问题曾与字符串复制函数是否补上 NUL 结束符有关；字幕没有可靠给出具体函数对，因此这里不擅自补成某两个确切 API。

Frans 感谢这些反馈，并明确说课程不会因为 Biscuit 研究就把 xv6 改成 Go。课程目标是理解 CPU 与系统调用接口之间发生的一切。Go runtime 隐藏了线程实现和调度等内容，而这些恰好是课程要自己动手实现与理解的对象。

不过，若项目目标不再是教学，而是写一个安全且足够快的新内核，就应该依据需求重新选择。课程采用 C 的理由，不能直接变成所有新内核都应采用 C 的理由。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 66 页，对照新内核的选择条件</summary><figure class="diagram" id="p66-original" title="课表课件 p.66 · 性能至上与性能重要，指向不同的选择"><img src="assets/slides.local/s081-20-p66.webp" width="1800" height="1013" alt="课表课件 p.66：第二行写 paramount，最后一行只写 important。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=66" title="打开课表 PDF 第 66 页（新标签页）">课表课件 · 第 66 页</a><span>页脚 61/62</span></div></header>
<div>
<h4 id="p66-title">性能至上与性能重要，指向不同的选择</h4>
<p>第二行写 paramount，最后一行只写 important。前者不愿为语言多付处理器时间，后者允许拿部分时间和内存换安全与便利；括号中的数字来自本研究的特定路径。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开第 67 页，查看书面末页与仓库地址</summary><figure class="diagram" id="p67-original" title="课表补读 p.67 · 末页的问题在课堂上已经口头提出"><img src="assets/slides.local/s081-20-p67.webp" width="1800" height="1013" alt="课表补读 p.67：课表最后一页的页脚才是 62/62。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf#page=67" title="打开课表 PDF 第 67 页（新标签页）">课表补读 · 第 67 页</a><span>页脚 62/62</span></div></header>
<div>
<h4 id="p67-title">末页的问题在课堂上已经口头提出</h4>
<p>课表最后一页的页脚才是 62/62。上方改问 6.S081 是否该用高级语言，中间留下 Biscuit 仓库地址。实录中讨论这道题时仍停在 61/62；此处补入书面末页，不把仓库地址当成现场执行的命令。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　结论之后的问答：真实硬件与 QEMU

讲者给出的是条件化建议：若 CPU 性能压倒一切，无法接受这类额外开销，或者必须极度节省内存，C 是合理选择；若安全与开发便利更重要，而性能是“重要但不是唯一目标”，高级语言也完全值得考虑。研究让作者更确信，语言并没有神秘地禁止人们写内核，关键是理解它的支持与代价。

正式讲授结束，Frans 祝同学们顺利完成 mmap 实验，也提醒离校过感恩节的同学旅途平安；愿意继续提问的人可以留下。

**学生问：** 实验既然跑在真实硬件上，最初怎样开发并启动？

**讲者答：** 启动时用 shim 准备硬件环境，满足 runtime 对堆内存等服务的请求。但绝大多数开发其实在 QEMU 上进行；论文测量才在真实硬件上完成。换到实机还会遇到不同 boot loader 与启动代码的问题。Biscuit 在 QEMU 中看起来很像 xv6：主要是 shell 提示符，没有窗口系统。讲者表示可以展示。**画面说明：** 谈到 QEMU 时投屏仍停在 61/62 的选择题，随后问答又翻回架构图；这里没有把口头描述写成已经启动过的终端演示。

学生追问启动代码写错会怎样；回答是可能连最早的启动打印都看不到，机器表现为没有进展，需要定位最早失败的位置。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　如何调试启动，以及为什么 goroutine 可以很多

早期启动还没有完整调试设施时，可以同步写 UART，在代码的几个位置输出简单字符，看看执行到底到达哪里。它不是舒适的调试体验，但能逐步缩小故障范围。

**学生问：** 给 Go runtime 补齐的那些底层服务是否全部由汇编实现？能不能早点开始用 Go，只把不可避免的部分留给汇编？

**讲者答：** 论文里约 1,500 行汇编的一个重要用途就是启动准备。有些代码理论上可用 C，但项目不想引入 C。不过团队也尽量早用 Go，早期 Go 代码必须特别谨慎，例如不能执行内存分配。确切哪些代码还能改写，讲者需要看仓库才能回答，不能现场给出一个精确的最小汇编量。

**另一问：** Go 为什么能支持十万条 goroutine，难道能直接创建十万个 pthread 吗？

回答首先涉及栈：Go 栈按需增长，函数入口检查空间是否足够，不够再扩展；这就是前面测到的 prologue 的用途。许多 pthread 实现更重，而且还对应内核中的线程状态。大量 goroutine 并不意味着每条都有同样重量的底层线程。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　goroutine 的承载层，与“编译语言为何还要 runtime”

**学生追问：** 普通 Go 程序对 goroutine 的调度，是完全在用户空间完成，还是需要内核支持？

**讲者答：** 主要在用户空间。Runtime 向操作系统建立一组底层线程，课堂称其为 M，再把许多 goroutine 复用到这些线程上。并不是每个 goroutine 都单独对应一个内核线程。学生确认这种多对少关系后，又问 C／C++ 能否采用类似方法节省内存；回答是可以，已经有支持大量轻量线程的库。这不是只有 Go 才能实现的思想。

部分同学告别后，又有人提出更基础的疑惑：C 编译成机器码直接在 CPU 上运行；Go 也编译成机器码，为何还需要 shim？是不是两种语言的执行本质不同？

<section class="lecture-slide rag-ppt" id="s5357" aria-labelledby="s5357-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5357-original" title="问答回看 · 16/62 89:17 · 问答中回翻到 16/62，这次从底部读起"><img src="assets/screen.local/s081-20-s5357.webp" width="1632" height="484" alt="问答回看 · 16/62 89:17：画面从结论回到早先写过的架构图。" /></figure>
<div><span>问答回看 · 16/62</span><a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=5357" title="从 89:17 打开原片（新标签页，原站可能有声音）" aria-label="从 89:17 打开原片（新标签页，原站可能有声音）"><time>89:17</time></a></div></header>
<div>
<h4 id="s5357-title">问答中回翻到 16/62，这次从底部读起</h4>
<p>画面从结论回到早先写过的架构图。下方仍是 shim、bare hardware 和 Go runtime。学生此时问的不是应用如何越过 POSIX 线，而是还没有操作系统时，谁先给 runtime 一块可用的堆。</p>
</div>
</div>
</div>
</section>

Frans 从功能而非“编译／解释”回答：Go 程序依赖线程、调度器、map 和垃圾收集等动态服务。这些服务在程序运行时必须实际执行。GC 需要堆，runtime 原本会向操作系统请求内存；Biscuit 没有下层 OS，因此要由 shim 满足这部分需求。机器代码的存在不能替代这些资源准备步骤。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00　runtime 也会编译，但不会因此消失

**学生继续问：** 那把 runtime 也编译成机器码，不就不需要它了吗？

**讲者答：** runtime 本来就被编译了。它是程序运行时一起存在的一部分代码；编译只是改变表示方式，并不会让 GC、调度与内存分配的任务凭空消失。C 也有少量运行支持，讲者用打印和字符串操作作为类比；Go 依赖的功能更多，运行支持便更大。

**学生尝试概括：** shim 是否可以看成一个提供底层功能的小 OS 层？

讲者认可这个帮助理解的类比，又回到 xv6：启动汇编先准备一块栈，才能调用 C 的入口。也可以把这几条必要指令想作极小的适配层。Go runtime 需要的准备项目更多，所以对应的 shim 更大，但核心问题相同——让上层代码所假设的执行环境先成立。

学生表示这个类比解决了疑惑。随后另一位学生回到 pipe ping-pong：自己在第一个实验中只写了很短的程序，为何论文比较中会出现约一千行的代码？Frans 开始澄清，实验里写的是用户侧驱动，论文对齐的是它触发的内核实现路径。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/AAtXWGwxI9k?t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–94:28　最后区分基准程序与内核路径

一个很短的用户程序会调用大量并不写在该程序里的内核功能：进入系统调用、保存寄存器或 trap frame、分派系统调用、查询文件描述符、找到管道、复制数据、阻塞与唤醒接收者、调度，最后再恢复用户执行。论文所比较的就是这一整条被触发的内核路径，而不是说用户侧 ping-pong 本身必须写一千行。

学生再问，如果换成 xv6，相关内核代码是否会明显更短。讲者没有当场给出确定行数，而是再次列举要算进去的 trap、fd、pipe、copyin／copyout 与调度等部分，表示必须实际查看代码才能知道。

**编者校订：** 末段字幕出现“这些行数指汇编指令”的表述，和论文 §8.7.1 的统计口径不一致。论文明确区分源代码行数（Go 1,200、C 1,786）与每次往返执行指令数（Go 5,259、C 4,540）。本段的教学要点是区分用户侧驱动与内核工作量；不要把这两种数字混在一起。录像在问答尾句结束，最后约 0.8 秒没有字幕。

## 来源、校订与覆盖说明

- V20：MIT 官方 2020 课表所链视频，David Morejon 频道，2020-11-19 上传，Frans Kaashoek 主讲，94:28。英文自动字幕，无人工英文字幕；本页为按原顺序的自主中文译述。
- S20：MIT 课程团队，[课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit.txt) 与 [slides](https://pdos.csail.mit.edu/6.S081/2020/lec/l-biscuit-slides.pdf)。本页将课件图与投屏批注分开，课上跳过的内容只作书面对照。课表网站标注 CC BY 3.0 US；本页所用录像画面的个人学习授权不等同于公开再许可。
- P20：Cutler、Kaashoek、Morris，*The benefits and costs of writing a POSIX kernel in a high-level language*，OSDI 2018。论文里的完整计数、实验条件和课外机制见[课程资料](#/c/mit-6.s081-2020/lec/lec20?v=materials)。
- 2433 条有文本字幕全部阅读。开头 0–2.159 秒无字幕；末条结束于 94:27.199。窗口是连续阅读索引，允许完整句子按语义跨越边界，不能作为精确逐句同步稿。
- 已明确校订 Biscuit、goroutine、NGINX、MAXLIVE、RCU、write barrier 等 ASR 误词，以及 115 微秒、1.15 倍、源代码行数与执行指令数的区别。未全片听音或逐帧核对；没有把口头“可以演示”记成已执行演示；没有运行 Biscuit、xv6 或网络实验。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 20 讲实录](https://youtu.be/AAtXWGwxI9k)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
