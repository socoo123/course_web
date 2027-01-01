---
source: MIT 6.S081 Fall 2020 Lecture 10 英文自动字幕、实录与课表板书；固定 2020 源码辅助核对
video: 6.S081 Fall 2020 Lecture 10 Multiprocessors and Locks · 92:56
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 31 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 10 讲 · 多处理器与锁

只把 `kfree` 中两行代码变成注释，xv6 仍然能启动。它还能跑完测试吗？Frans Kaashoek 先让三个核运行这个故意改坏的版本，再画出可能的交错，最后把一把自旋锁拆成互斥、本核中断控制和访存顺序三项保证。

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

## 从多核应用到共享的空闲链表

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从 lazy 实验转到多核内核

录像开始时，课堂已经在讨论 lazy allocation 实验。开头只留下关于“有效地址”的半句话，前面的完整问题没有录入这一段字幕。Frans 接着询问几位同学的进展。一位同学说总体还好，曾在 `copyin`、`copyout` 相关路径遇到问题，现在已经解决。老师指出，这类边界情形往往不是刚开始编程就会想到的，好在 `usertests` 可以帮忙暴露它们。另一位同学尚未做完，老师提醒留意复制数据的路径。还有同学觉得最古怪的部分是判断访问何时越过栈的下边界；老师确认，这就是 guard page 一类的问题。

约 01:20，正式讲授开始。今天讨论锁。有的同学在以前的课里已经见过锁，或者至少接触过相关概念，所以部分内容可能熟悉；本讲会把重点放在操作系统和内核里，而这种环境会带来一些额外要求。

出发点并不是“内核里恰好有很多锁”，而是应用需要性能，希望利用多个处理器核。一个应用的不同执行部分运行在不同核上，也会从这些核发起系统调用。因此，内核必须能够处理并行的系统调用。系统调用在不同核上运行时，又可能访问同一份内核数据结构：从应用的并行需求，一步步就走到了内核共享数据的问题。

<section class="lecture-slide rag-ppt" id="s0169" aria-labelledby="s0169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0169-original" title="课堂板书 02:49 · 应用用上了多核，内核要处理什么？"><img src="assets/screen.local/s081-10-s0169.webp" width="1567" height="354" alt="课堂板书 02:49：上面一行是应用要用多个核，下面一行已经变成了内核要处理并行的系统调用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=169" title="从 02:49 打开原片（新标签页，原站可能有声音）" aria-label="从 02:49 打开原片（新标签页，原站可能有声音）"><time>02:49</time></a></div></header>
<div>
<h4 id="s0169-title">应用用上了多核，内核要处理什么？</h4>
<p>上面一行是应用要用多个核，下面一行已经变成了内核要处理并行的系统调用。即使两个进程互不认识，它们也可能同时向同一个内核要内存。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　正确共享与性能之间的矛盾

xv6 已经出现许多共享数据，例如 `proc` 相关结构、时钟计数 `ticks`；以后还会看到 buffer cache。只要多个核同时访问这些结构，而其中有写入者，就必须协调更新，让读取者看到一致的状态。锁的作用正是帮助实现这种正确、受控的共享。

麻烦在于，我们本来希望系统调用并行运行，以获得更多性能；但如果它们访问同一份共享数据，就需要锁，而锁又会把相关操作串行化。因此，锁对于正确性有帮助，对并行性能却可能不利。这是本讲反复要面对的张力：既不能因为性能而任由共享状态损坏，也不能认为把所有代码锁住之后，性能问题就自动解决了。

<section class="lecture-slide rag-ppt" id="s0280" aria-labelledby="s0280-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0280-original" title="课堂板书 04:40 · 两次系统调用可能改到同一份数据"><img src="assets/screen.local/s081-10-s0280.webp" width="1611" height="759" alt="课堂板书 04:40：从 parallel system calls 往下读，下一行出现了共享数据结构。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=280" title="从 04:40 打开原片（新标签页，原站可能有声音）" aria-label="从 04:40 打开原片（新标签页，原站可能有声音）"><time>04:40</time></a></div></header>
<div>
<h4 id="s0280-title">两次系统调用可能改到同一份数据</h4>
<p>从 <code>parallel system calls</code> 往下读，下一行出现了共享数据结构。再看箭头后的两行：为了让更新正确，需要协调；如果都在等同一把锁，原想获得的并行性就会打折。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开开场推导原页</summary><figure class="diagram" id="p01-original" title="课表板书 p.1 · 把共享问题落到一条空闲链表上"><img src="assets/slides.local/s081-10-p01.webp" width="1800" height="1013" alt="课表板书 p.1：上半页的三个层次可以分别代入两个进程、两次归还内存、一根共享的链表头指针。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">把共享问题落到一条空闲链表上</h4>
<p>上半页的三个层次可以分别代入两个进程、两次归还内存、一根共享的链表头指针。最后两行的矛盾就变成一个具体问题：两次归还能同时进行到哪一步？</p>
</div>
</div>
</div>
</section>

老师切换到一张处理器技术趋势图。横轴是年份，纵轴有多种单位，具体要看正在观察哪条曲线。图的重点是：进入 2000 年代之后，时钟频率的增长基本停滞，单线程性能的增长也显著放缓；与此同时，晶体管数量还在增长。新增晶体管不能再简单地换成单核频率的同等增长，于是硬件转向增加处理器核数。

这里用的是课堂展示的历史趋势，不是说从此每一代处理器的单线程性能都完全不再变化。讲者要说明的是：应用若想继续显著提高性能，不能只等下一颗更快的单核处理器。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　为了看见竞争，删掉 kfree 的锁

随着核数上升，应用必须真正利用多个核。如果应用很依赖内核，比如频繁调用操作系统服务的服务器，那么只有应用自身并行还不够，操作系统也必须能在多核上高效运行。这就是我们关心内核并行性的原因。

<section class="lecture-slide rag-ppt" id="s0390" aria-labelledby="s0390-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0390-original" title="课堂图表与批注 06:30 · 频率趋平之后，增长的是哪一条线？"><img src="assets/screen.local/s081-10-s0390.webp" width="1666" height="897" alt="课堂图表与批注 06:30：沿年份向右看，绿色频率曲线趋平，蓝色单线程性能增速也放慢。" /></figure>
<div><span>课堂图表与批注</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a></div></header>
<div>
<h4 id="s0390-title">频率趋平之后，增长的是哪一条线？</h4>
<p>沿年份向右看，绿色频率曲线趋平，蓝色单线程性能增速也放慢。右下圈住的是核数开始上升的一段。纵轴按数量级分格，各条曲线单位不同，不能用它们的高度直接作比。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带原作者署名的趋势图</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 晶体管继续增加，单线程不再同比加速"><img src="assets/slides.local/s081-10-p02.webp" width="1800" height="1013" alt="课表板书 p.2：上方红色点列是晶体管数，右侧蓝、绿两条曲线才是单线程性能和频率。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">晶体管继续增加，单线程不再同比加速</h4>
<p>上方红色点列是晶体管数，右侧蓝、绿两条曲线才是单线程性能和频率。下方黑点的变化解释了课上为什么从提高单核速度转向用好多核；图里的虚线外推不是实测点。</p>
</div>
</div>
</div>
</section>

接下来从正确性入手：没有锁时，可能出现竞争条件。与其先只下定义，不如故意在 xv6 中制造一个问题，再观察它如何表现。

老师打开 `kernel/kalloc.c`，查看 `kfree`。内核用一条简单的空闲链表记录可用页，`kalloc` 需要页时从这条链表取，`kfree` 则把归还的页接回去。分配器有一把 `kmem.lock`，两次链表赋值放在 `acquire` 和 `release` 之间。

<section class="lecture-slide rag-ppt" id="s0507" aria-labelledby="s0507-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0507-original" title="演示源码 · 修改前 08:27 · 先看还没改过的 kfree"><img src="assets/screen.local/s081-10-s0507.webp" width="856" height="501" alt="演示源码 · 修改前 08:27：把目光放到 r = (struct run*)pa 之后。" /></figure>
<div><span>演示源码 · 修改前</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=507" title="从 08:27 打开原片（新标签页，原站可能有声音）" aria-label="从 08:27 打开原片（新标签页，原站可能有声音）"><time>08:27</time></a></div></header>
<div>
<h4 id="s0507-title">先看还没改过的 kfree</h4>
<p>把目光放到 <code>r = (struct run*)pa</code> 之后。取锁、填写新页的 <code>next</code>、更新头指针、放锁，这四行是一个整体。前面的页对齐检查和填充字节不在这段临界区内。</p>
</div>
</div>
</div>
</section>

课堂修改只把 `kfree` 中这一对取锁、释放锁调用注释掉，留下中间两步更新：

```c
// 课堂故意制造的错误：这两句失去了 kmem.lock 的保护。
r->next = kmem.freelist;
kmem.freelist = r;
```

<section class="lecture-slide rag-ppt" id="s0537" aria-labelledby="s0537-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0537-original" title="演示源码 · 修改后 08:57 · 只在归还页的一侧注释两行"><img src="assets/screen.local/s081-10-s0537.webp" width="603" height="488" alt="演示源码 · 修改后 08:57：上面 //acquire 和 //release 已变成注释，两条赋值却照常执行。" /></figure>
<div><span>演示源码 · 修改后</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=537" title="从 08:57 打开原片（新标签页，原站可能有声音）" aria-label="从 08:57 打开原片（新标签页，原站可能有声音）"><time>08:57</time></a></div></header>
<div>
<h4 id="s0537-title">只在归还页的一侧注释两行</h4>
<p>上面 <code>//acquire</code> 和 <code>//release</code> 已变成注释，两条赋值却照常执行。向下对照 <code>kalloc</code>：它仍然在同一把 <code>kmem.lock</code> 下摘取表头。只让其中一方守规矩，不能保护整条链。</p>
</div>
</div>
</div>
</section>

失去锁以后，不能再把这两步看作相对于其他链表使用者不可分割的一次操作。老师随后编译并准备在 QEMU 中运行，接下来要看“明显不安全的修改”是否立刻就会让系统坏掉。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　系统能启动，测试仍可能 panic

xv6 启动成功了。启动过程中已经做过内存管理工作，但系统暂时看起来正常。老师让大家先预测，再运行 `usertests`。

<section class="lecture-slide rag-ppt" id="s0562" aria-labelledby="s0562-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0562-original" title="QEMU 终端 09:22 · 三核的 xv6 已经到了 shell"><img src="assets/screen.local/s081-10-s0562.webp" width="958" height="180" alt="QEMU 终端 09:22：启动命令中的 -smp 3 指定模拟三个核，接着出现 hart 1、hart 2 和 init: starting sh。" /></figure>
<div><span>QEMU 终端</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=562" title="从 09:22 打开原片（新标签页，原站可能有声音）" aria-label="从 09:22 打开原片（新标签页，原站可能有声音）"><time>09:22</time></a></div></header>
<div>
<h4 id="s0562-title">三核的 xv6 已经到了 shell</h4>
<p>启动命令中的 <code>-smp 3</code> 指定模拟三个核，接着出现 hart 1、hart 2 和 <code>init: starting sh</code>。底部的 <code>$ usertests</code> 已经敲好，光标还在行末；这里尚无测试结果。</p>
</div>
</div>
</div>
</section>

**学生：** 可能会丢掉一些页，但也可能这次不触发竞争。

**Frans：** 正是如此。竞争是否暴露，与执行时序有关，不能只看一次运行。QEMU 此时模拟三个核，这些核可以并行执行。测试开始后，一项项显示通过；与此同时，QEMU 和 Zoom 给老师的机器增加了负载，所以运行也有些慢。老师先打算回到板书，稍后再来看结果。

<section class="lecture-slide rag-ppt" id="s0655" aria-labelledby="s0655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0655-original" title="QEMU 终端 10:55 · 第一个 OK 只说明这一项已经结束"><img src="assets/screen.local/s081-10-s0655.webp" width="515" height="179" alt="QEMU 终端 10:55：usertests starting 下面，manywrites 已给出 OK，下一项 execout 还在等结果。" /></figure>
<div><span>QEMU 终端</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=655" title="从 10:55 打开原片（新标签页，原站可能有声音）" aria-label="从 10:55 打开原片（新标签页，原站可能有声音）"><time>10:55</time></a></div></header>
<div>
<h4 id="s0655-title">第一个 OK 只说明这一项已经结束</h4>
<p><code>usertests starting</code> 下面，<code>manywrites</code> 已给出 <code>OK</code>，下一项 <code>execout</code> 还在等结果。不要把这一刻的屏幕当成整套测试通过，也不要从测试名猜竞争一定发生在哪一行。</p>
</div>
</div>
</div>
</section>

如果每次恰好都是一个 CPU 完成两步链表更新后，另一个才开始，就会像有锁时一样没有出错。真正危险的是，两个执行流在这些步骤之间交错。就在解释这个问题时，测试出现了 `test reparent2: panic: uvmunmap: walk`。

<section class="lecture-slide rag-ppt" id="s0685" aria-labelledby="s0685-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0685-original" title="运行结果与演示源码 11:25 · 在 reparent2 这一行出现了 panic"><img src="assets/screen.local/s081-10-s0685.webp" width="1563" height="540" alt="运行结果与演示源码 11:25：左下连续几行 OK 到 test reparent2: panic: uvmunmap: walk 戛然而止。" /></figure>
<div><span>运行结果与演示源码</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=685" title="从 11:25 打开原片（新标签页，原站可能有声音）" aria-label="从 11:25 打开原片（新标签页，原站可能有声音）"><time>11:25</time></a></div></header>
<div>
<h4 id="s0685-title">在 reparent2 这一行出现了 panic</h4>
<p>左下连续几行 <code>OK</code> 到 <code>test reparent2: panic: uvmunmap: walk</code> 戛然而止。右侧同时保留着被注释的两行和下方仍有锁的 <code>kalloc</code>。这是一轮真实输出；仅凭这一屏，不能还原是哪两个核按什么顺序改了链表。</p>
</div>
</div>
</div>
</section>

老师说明，竞争可以用不同方式表现。这次确实出现了 panic；别的执行时序下，测试可能一直跑到最后，才通过空闲页数量的检查报告丢页。也有运行可能没有明显症状。接下来分析的是一个容易画清楚的“丢页”时序，并不把它冒充这次 panic 的完整根因分析。

## 两次归还怎样丢掉一页

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　两个 CPU 怎样读到同一个链表头

老师画出两个 CPU：CPU 0 与 CPU 1 各自执行指令，都连接到共享内存。真实机器有 DRAM 控制器等硬件，这里只保留理解竞争所需的结构。空闲链表就存放在这份内存中，假设原来已有两个空闲页。

<section class="lecture-slide rag-ppt" id="s0810" aria-labelledby="s0810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0810-original" title="课堂板书 13:30 · 两次 kfree，为什么只画一条链？"><img src="assets/screen.local/s081-10-s0810.webp" width="1590" height="937" alt="课堂板书 13:30：两颗 CPU 在上方，各有一次 kfree 调用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=810" title="从 13:30 打开原片（新标签页，原站可能有声音）" aria-label="从 13:30 打开原片（新标签页，原站可能有声音）"><time>13:30</time></a></div></header>
<div>
<h4 id="s0810-title">两次 kfree，为什么只画一条链？</h4>
<p>两颗 CPU 在上方，各有一次 <code>kfree</code> 调用。下方只画了一份内存，<code>freelist</code> 还指向原先的两项。稍后要归还的两页并不在这条链上。</p>
</div>
</div>
</div>
</section>

两个 CPU 大致同时调用 `kfree`，分别归还不同的物理页。函数接收物理地址 `pa`，把它当作 `struct run *r` 使用，目的是把这一页接到空闲链表头。注意，两次调用各有自己的 `r`，但读写的是同一个 `kmem.freelist`。

先看第一句 `r->next = kmem.freelist`。其中一个 CPU 先执行，让自己那一页的 `next` 指向旧链表头。但它还没来得及执行第二句时，另一个 CPU 也执行第一句。由于共享头指针还没有改变，第二个 CPU 读到的仍是同一个旧链表头。

于是，两个待归还的页都指向原来的第一项。到此为止，链表头还指着旧位置，两边都只完成了“设置新节点后继”这一步。这个中间状态正是关键：不能把两行 C 代码想象成硬件天然保证连在一起的动作。它们之间完全可能穿插另一个核的操作。

<section class="lecture-slide rag-ppt" id="s0898" aria-labelledby="s0898-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0898-original" title="课堂板书 14:58 · 有两份 r，却只有一个旧表头"><img src="assets/screen.local/s081-10-s0898.webp" width="1110" height="401" alt="课堂板书 14:58：黑色和蓝色分别标出两次调用的局部指针与待归还页。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=898" title="从 14:58 打开原片（新标签页，原站可能有声音）" aria-label="从 14:58 打开原片（新标签页，原站可能有声音）"><time>14:58</time></a></div></header>
<div>
<h4 id="s0898-title">有两份 r，却只有一个旧表头</h4>
<p>黑色和蓝色分别标出两次调用的局部指针与待归还页。沿新页画出的两条线，都抵达同一个旧首项。只要另一方还没改写共享表头，双方就可能读到相同的后继。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　覆盖链表头导致丢页，引出锁对象

两边剩下的操作都是 `kmem.freelist = r`，即把共享链表头改成自己归还的页。即使它们几乎同时发起更新，最终对同一内存位置的写入也会表现出先后：一个先写，另一个后写。

第一次写入后，链表头指向第一个新页，看起来这页已成功归还。第二次写入却让链表头改指向另一个新页，而这个新页的 `next` 仍然是此前读到的旧链表头，并没有接上第一次加入的新页。这样，从 `freelist` 再也走不到第一个新页。内存还在那里，却不在分配器管理的空闲链表上，所以丢掉了一页。

<section class="lecture-slide rag-ppt" id="s0975" aria-labelledby="s0975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0975-original" title="课堂板书 16:15 · 第二次发布新表头，第一次更新被盖掉了"><img src="assets/screen.local/s081-10-s0975.webp" width="1129" height="404" alt="课堂板书 16:15：从 freelist 沿最终的线走一次，再试着回到另一张新页。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=975" title="从 16:15 打开原片（新标签页，原站可能有声音）" aria-label="从 16:15 打开原片（新标签页，原站可能有声音）"><time>16:15</time></a></div></header>
<div>
<h4 id="s0975-title">第二次发布新表头，第一次更新被盖掉了</h4>
<p>从 <code>freelist</code> 沿最终的线走一次，再试着回到另一张新页。两张新页都只知道原来的首项，彼此之间没有边。最后写入者留下，先写入者从链上消失。</p>
</div>
</div>
</div>
</section>

这只是一个坏结果。如果还有更多 CPU 操作这条链表，它们可能看见短暂的中间状态，并据此继续分配或释放，结果可以比单纯丢一页更复杂。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="课表板书 p.3 · 丢失一页是可构造的结果，不是 panic 的回溯"><img src="assets/slides.local/s081-10-p03.webp" width="1800" height="1013" alt="课表板书 p.3：右侧的 lost page 是给图中交错顺序下的结论。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">丢失一页是可构造的结果，不是 panic 的回溯</h4>
<p>右侧的 <code>lost page</code> 是给图中交错顺序下的结论。这里演算的是两个 <code>kfree</code> 都读旧表头；上面的终端只报告了 <code>uvmunmap</code> 在遍历页表时出错，没有记录这段交错。</p>
</div>
</div>
</div>
</section>

通常用锁解决这一问题。锁也是一个普通对象，内核用结构体中的字段记录它的状态。接口很小：把锁对象的地址传给 `acquire`，然后操作共享状态；完成后把同一个对象的地址传给 `release`。下一段要明确的，是这两个函数向调用者保证什么。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　临界区与大内核锁

锁抽象的核心约定是：同一时刻，只有一个执行者可以成功取得一把锁。如果另一个进程也调用 `acquire`，它必须等到当前持有者调用 `release` 才有机会继续。`acquire` 与 `release` 之间的指令序列叫作临界区。

临界区里常有多条指令，合起来完成一次数据结构更新。对同样使用这把锁的其他执行者而言，这些修改表现为一个整体：它们不会进入更新到一半的临界区，也不会出现刚才链表例子中的指令交错。老师用“全部一起执行”来描述这一点；它说的是相对于其他持同一锁的访问者的原子效果，不是把多条指令变成一条硬件指令。

<section class="lecture-slide rag-ppt" id="s1177" aria-labelledby="s1177-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1177-original" title="课堂板书 19:37 · 临界区从取得锁开始，到释放锁结束"><img src="assets/screen.local/s081-10-s1177.webp" width="1549" height="767" alt="课堂板书 19:37：左侧两次调用都传同一个 &amp;l，中间标出 critical section。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1177" title="从 19:37 打开原片（新标签页，原站可能有声音）" aria-label="从 19:37 打开原片（新标签页，原站可能有声音）"><time>19:37</time></a></div></header>
<div>
<h4 id="s1177-title">临界区从取得锁开始，到释放锁结束</h4>
<p>左侧两次调用都传同一个 <code>&amp;l</code>，中间标出 <code>critical section</code>。右侧结构体还没填字段，因为此时先约定谁能进入，稍后才解释锁字怎样实现这个约定。</p>
</div>
</div>
</div>
</section>

一个程序通常有很多把锁，xv6 也是如此。原因还是性能：一把锁会串行化争用它的执行流。如果整个内核只有一把锁，那么每个系统调用进入内核时取得它，完成后释放，所有内核中的系统调用工作都会轮流执行。这种方案就叫大内核锁。

即使应用在多个核上并行运行，进入这样的内核之后，也只有一个执行者能工作。所以大内核锁很容易限制并行性。为了让独立的操作同时执行，通常需要多把锁，分别保护不同的状态，而不是让每个操作都排在同一条队列里。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　锁与数据的对应关系由程序员维护

如果两个系统调用访问不同的数据、使用不同的锁，它们就有机会真正并行执行，不必互相等待。这就是为内核设置多把锁的动机。

<section class="lecture-slide rag-ppt" id="s1295" aria-labelledby="s1295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1295-original" title="课堂板书 21:35 · 同一把锁只许一人，多把锁才有并行机会"><img src="assets/screen.local/s081-10-s1295.webp" width="1553" height="943" alt="课堂板书 21:35：下方从 many locks 指向 more parallelism。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1295" title="从 21:35 打开原片（新标签页，原站可能有声音）" aria-label="从 21:35 打开原片（新标签页，原站可能有声音）"><time>21:35</time></a></div></header>
<div>
<h4 id="s1295-title">同一把锁只许一人，多把锁才有并行机会</h4>
<p>下方从 <code>many locks</code> 指向 <code>more parallelism</code>。前提是操作可以使用不同的锁：两次都要改同一根表头时，单纯增加锁对象的数目并不能让更新独立。</p>
</div>
</div>
</div>
</section>

但锁的接口并不会自动保证开发者使用正确。`acquire` 不知道你下一步要操作哪个数据结构；结构体里放了一把锁，也不意味着访问其中任何字段都会自动取锁。到底哪把锁对应哪些数据，何时取得、何时释放，都是程序员需要安排并遵守的规则。少放一个 `acquire`，或者拿错一把锁，都可能破坏预期的原子性。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开锁的接口与临界区</summary><figure class="diagram" id="p04-original" title="课表板书 p.4 · 互斥的主语是一把锁"><img src="assets/slides.local/s081-10-p04.webp" width="1800" height="1013" alt="课表板书 p.4：方框写的是一把锁同一时刻只有一个持有者，左侧给出一对操作。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">互斥的主语是一把锁</h4>
<p>方框写的是一把锁同一时刻只有一个持有者，左侧给出一对操作。没有任何字段替程序员指定受保护的对象；其他路径不取同一把锁，就进不了这个保证的范围。</p>
</div>
</div>
</div>
</section>

那么，什么时候应该加锁？老师先给一个保守的判断准则：**如果两个执行者会访问一个共享数据结构，并且至少一个会修改它，就应该用锁保护这份数据。** 这更像编程时的红旗提示，而不是一条穷尽所有正确程序的数学定理。

<section class="lecture-slide rag-ppt" id="s1435" aria-labelledby="s1435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1435-original" title="课堂板书 23:55 · 先找共享对象，再找写入者"><img src="assets/screen.local/s081-10-s1435.webp" width="1646" height="773" alt="课堂板书 23:55：保守规则中 2 processes 和 one is writer 缺一不可。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1435" title="从 23:55 打开原片（新标签页，原站可能有声音）" aria-label="从 23:55 打开原片（新标签页，原站可能有声音）"><time>23:55</time></a></div></header>
<div>
<h4 id="s1435-title">先找共享对象，再找写入者</h4>
<p>保守规则中 <code>2 processes</code> 和 <code>one is writer</code> 缺一不可。只要存在写操作，另一方即使只读，也可能读到更新了一半的状态。</p>
</div>
</div>
</div>
</section>

看到这样的访问模式时，应当立刻想到：这里可能存在竞争，需要安排协调。起步时使用这条保守规则很有帮助，尤其是在还没有足够理由证明某种特殊无锁方案正确的时候。锁限制并行性，并不构成忽略竞争的理由；先要有一个正确的访问协议。

## 保护一次访问，还是保护整个操作

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　规则的边界，以及“锁自身会竞争吗”

这条规则在一方面太严格：存在无锁编程方式，允许多个执行者访问同一数据结构，其中也可以有写入者。它们往往是为了更好的并行性或性能而设计的。不过，无锁编程比用锁更难，学期后面才会接触一些内核里常见的做法。本讲及大部分课程先用锁控制共享，因为这件事本身已经足够复杂。

另一方面，这条规则又可能太宽松。锁不只用于保护一个明显的内存数据结构。例如，内核 `printf` 希望把一个字符串完整输出，不要让来自多个执行者的字符交错。即使你没有立刻找到一个“被保护的普通共享结构体”，仍然可能需要锁来串行化这种外部可观察行为。

<section class="lecture-slide rag-ppt" id="s1561" aria-labelledby="s1561-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1561-original" title="课堂板书 26:01 · 规则为什么可能太严，也可能太松？"><img src="assets/screen.local/s081-10-s1561.webp" width="1652" height="929" alt="课堂板书 26:01：下方两行把 lock-free programming 和 printf 放在相反两端。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1561" title="从 26:01 打开原片（新标签页，原站可能有声音）" aria-label="从 26:01 打开原片（新标签页，原站可能有声音）"><time>26:01</time></a></div></header>
<div>
<h4 id="s1561-title">规则为什么可能太严，也可能太松？</h4>
<p>下方两行把 <code>lock-free programming</code> 和 <code>printf</code> 放在相反两端。前者可能用另一套协议协调共享状态；后者还要约束屏幕上字符的先后，即使看不见一个明显的共享结构体。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开规则与两类反例</summary><figure class="diagram" id="p05-original" title="课表板书 p.5 · 两类反例不能互相抵消"><img src="assets/slides.local/s081-10-p05.webp" width="1800" height="1013" alt="课表板书 p.5：中间的箭头给出默认做法。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">两类反例不能互相抵消</h4>
<p>中间的箭头给出默认做法。下面的无锁算法必须另证正确；打印例子又提醒我们把输出顺序列入要求。是否加锁，要从要保证的行为往回推。</p>
</div>
</div>
</div>
</section>

**学生：** 会不会两个进程同时取得锁，因此仍然同时修改数据结构？

**Frans：** 锁抽象的契约恰恰就是禁止这种情况。任何时刻，一把锁只能有一个持有者，或者没有持有者。两个进程可以同时尝试获取，但不能同时成功持有。后面会看实现怎样保证这一点；现在先把它作为 `acquire` 必须满足的规格。

刚才故意删掉 `kfree` 的锁，是一种比较容易识别的竞争，竞争检测工具也能帮助发现。但在更复杂的操作中，问题不只是忘记某次取锁，还涉及一个操作究竟要保护多大的范围。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　每个对象自动加锁，为什么仍然不够

既然共享结构需要锁，能否让语言或编译器自动做这件事？例如，每个 `struct` 都附带一把锁，访问或修改结构体时，自动取得它，操作结束后自动释放。这样似乎能减少程序员漏加锁的机会。

问题是，这种逐对象、逐次操作的方案太死板。老师用文件重命名举例：假设有一个 `rename("d1/x", "d2/y")` 操作，把目录 `d1` 下的名字 `x` 移到目录 `d2`，改成 `y`。这里讨论的是一个操作系统接口示例，并不是说 xv6 本身已经提供了这个系统调用。

按刚才的自动方案，可能先取得目录 `d1` 的锁，删除 `x`，然后释放 `d1`；接着取得 `d2` 的锁，加入 `y`，再释放 `d2`。两个目录各自的内部修改都有锁，单独看每次目录操作，似乎没有问题。

<section class="lecture-slide rag-ppt" id="s1792" aria-labelledby="s1792-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1792-original" title="课堂板书 29:52 · 两个目录各有锁，哪里还留着空隙？"><img src="assets/screen.local/s081-10-s1792.webp" width="1603" height="791" alt="课堂板书 29:52：先沿第一行走到 release d1，再看第二行开头的 lock d2。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1792" title="从 29:52 打开原片（新标签页，原站可能有声音）" aria-label="从 29:52 打开原片（新标签页，原站可能有声音）"><time>29:52</time></a></div></header>
<div>
<h4 id="s1792-title">两个目录各有锁，哪里还留着空隙？</h4>
<p>先沿第一行走到 <code>release d1</code>，再看第二行开头的 <code>lock d2</code>。旧名字已经删掉，新名字却还没加入；两行各自上锁，不能把整次 <code>rename</code> 变成一步。</p>
</div>
</div>
</div>
</section>

老师问：为什么整个方案还是错误的？关键不是某个目录里的指针写坏了，而是完整的重命名被拆成两个分别可观察的步骤。在第一步已经完成、第二步还没开始的间隙，其他进程能够看见什么？这个问题要求我们从“每次访问有没有锁”转向“整个操作应该向外表现出什么语义”。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　隐藏重命名的中间状态

**学生：** 文件看起来消失了。

**Frans：** 对。在删除旧名字之后、加入新名字之前，外部可能看到文件没有名字可达。但我们本来只是重命名，并不想暴露一个“文件暂时不存在”的中间状态。为了让这个操作对外表现为整体，应该先取得 `d1` 与 `d2` 两把锁，再完成删除和添加，最后释放两把锁。

<section class="lecture-slide rag-ppt" id="s1847" aria-labelledby="s1847-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1847-original" title="课堂板书 30:47 · 文件暂时没有名字可达"><img src="assets/screen.local/s081-10-s1847.webp" width="1630" height="789" alt="课堂板书 30:47：右边的小框指向两段临界区之间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1847" title="从 30:47 打开原片（新标签页，原站可能有声音）" aria-label="从 30:47 打开原片（新标签页，原站可能有声音）"><time>30:47</time></a></div></header>
<div>
<h4 id="s1847-title">文件暂时没有名字可达</h4>
<p>右边的小框指向两段临界区之间。此处说的“消失”是观察者可能既找不到旧目录项，也找不到新目录项，并不要求磁盘上的文件数据同时被擦掉。</p>
</div>
</div>
</div>
</section>

这说明，操作需要持锁的范围，并不总等于某一次结构体访问的范围。重命名涉及两个对象，它必须把两边的修改包在同一个协调范围里。程序员需要控制从哪里开始持锁、到哪里才释放，而不是让朴素的“每个对象访问完就解锁”方案替自己决定。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="课表板书 p.6 · 把删旧名、加新名包进同一段临界区"><img src="assets/slides.local/s081-10-p06.webp" width="1800" height="1013" alt="课表板书 p.6：从下方 Need 一行往回对照：先同时拿好两个目录的锁，再删、加，最后才释放。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">把删旧名、加新名包进同一段临界区</h4>
<p>从下方 <code>Need</code> 一行往回对照：先同时拿好两个目录的锁，再删、加，最后才释放。这里回答了锁应持有多久，还留下另一个问题：两把锁应先拿哪把？</p>
</div>
</div>
</div>
</section>

**学生：** 那么能否规定，操作一开始就把接下来会用到的所有数据结构的锁都拿到？

**Frans：** 这是一种办法。但若过分保守，获取范围不断扩大，就很容易接近大内核锁的效果，失去并行性。这正是粗粒度加锁与性能之间的张力：大范围持锁让推理简单，却可能因为争用降低性能。当然，是否真的降低性能还取决于有没有别的执行者需要同一把锁。

于是，锁的设计不只是“用或不用”两个选项，还包括哪些状态一起保护、在哪个范围内保持原子性，以及这样做会阻止哪些本来可以并行的工作。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　理解锁的三种视角

老师提出三种理解锁的方式，可以选择最适合当前问题的一种，但最好都熟悉。

第一种是**避免丢失更新**。这是很底层的视角：在 `kfree` 例子里，某次对链表头的更新被后来的写入覆盖，归还的一页没能保留在链表里。正确使用锁后，两次归还都应当体现在最终链表中。

第二种是**让多步骤操作具有原子性**。先取锁，再完成多条指令，最后解锁，使其他遵守同一协议的执行者只能看到操作之前或操作之后的状态，而不能插入这些步骤之间。重命名的例子尤其适合这样理解：需要整体发生的并不只是一个字段赋值。

第三种是**维护数据结构的不变量**。没有持锁者时，数据结构应该满足约定的性质；取得锁并开始更新之后，可以暂时破坏某些性质；释放锁前必须恢复它们。其他执行者通过取锁，避免在这些性质暂时不成立时使用结构。

<section class="lecture-slide rag-ppt" id="s2131" aria-labelledby="s2131-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2131-original" title="课堂板书 35:31 · 用三个问题检查一段加锁代码"><img src="assets/screen.local/s081-10-s2131.webp" width="1655" height="767" alt="课堂板书 35:31：第一行问有没有丢失一次更新；第二行问几步操作应不应该整体生效；第三行问放锁时必须恢复哪些不变量。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2131" title="从 35:31 打开原片（新标签页，原站可能有声音）" aria-label="从 35:31 打开原片（新标签页，原站可能有声音）"><time>35:31</time></a></div></header>
<div>
<h4 id="s2131-title">用三个问题检查一段加锁代码</h4>
<p>第一行问有没有丢失一次更新；第二行问几步操作应不应该整体生效；第三行问放锁时必须恢复哪些不变量。链表对应第一问，跨目录改名对应第二问。</p>
</div>
</div>
</div>
</section>

以空闲链表为例，我们希望空闲页正确连接成一条链，头指针与各个 `next` 一致地描述这条链。加入一页的中途，新页已经指向旧头，但新的头指针尚未发表，操作仍未完成。对于链表，这个不变量相对简单；对于复杂结构，用“不变量是什么、什么时候允许暂时不成立”来思考，通常比只盯住单个变量更有帮助。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开三种看锁的角度</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 把不变量写成别人能够检查的条件"><img src="assets/slides.local/s081-10-p07.webp" width="1800" height="1013" alt="课表板书 p.7：从最后一条倒推：释放分配器锁时，应当归还的页都能从 freelist 到达，每页只出现一次，链条最终结束。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">把不变量写成别人能够检查的条件</h4>
<p>从最后一条倒推：释放分配器锁时，应当归还的页都能从 <code>freelist</code> 到达，每页只出现一次，链条最终结束。只检查“头指针非空”会漏掉刚才的坏结果。</p>
</div>
</div>
</div>
</section>

## 死锁、模块边界与拆锁成本

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　锁也会引入错误：自我等待与多锁死锁

锁能解决竞争，但用得不对也会引入新的问题。首先是死锁。

最简单的例子是：一个执行者已经 `acquire(&l)`，还没有 `release(&l)`，就在临界区内再次对同一把锁调用 `acquire`。按这里的锁规格，第二次获取不能继续，因为锁还没有释放；但能释放它的就是当前被卡住的执行者自己，于是形成自我等待。

这不是 xv6 支持的递归锁用法。xv6 会检查当前 CPU 是否已经持有该锁，发现重复获取时直接 panic，而不是任由它永远自旋。这个例子很简单，更值得注意的是多把锁参与的情形。

<section class="lecture-slide rag-ppt" id="s2281" aria-labelledby="s2281-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2281-original" title="课堂板书 38:01 · 第一种死锁只需要一把锁"><img src="assets/screen.local/s081-10-s2281.webp" width="735" height="827" alt="课堂板书 38:01：两次 acquire(&amp;l) 之间没有 release。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2281" title="从 38:01 打开原片（新标签页，原站可能有声音）" aria-label="从 38:01 打开原片（新标签页，原站可能有声音）"><time>38:01</time></a></div></header>
<div>
<h4 id="s2281-title">第一种死锁只需要一把锁</h4>
<p>两次 <code>acquire(&amp;l)</code> 之间没有 <code>release</code>。箭头标出第二次请求：如果它一直等，唯一能释放锁的执行者也就停在这里。xv6 会先检查自己是否已经持有它。</p>
</div>
</div>
</div>
</section>

回到重命名。CPU 1 执行 `rename("d1/x", "d2/y")`，CPU 2 则反向执行 `rename("d2/a", "d1/b")`。名字特意不同，强调问题不依赖于两次操作使用同一个文件名；关键是两次操作都需要目录 `d1` 和 `d2`。

我们已经知道，一次重命名必须同时持有两个目录的锁。但如果程序仅仅按参数先后顺序取锁，CPU 1 会先取 `d1`，CPU 2 会先取 `d2`。接下来，就有可能把两个正确的“局部取锁动作”组合成一个无法前进的系统。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　两个目录的反向取锁与统一顺序

假设两个 CPU 真正并发执行，CPU 1 已取得 `d1`，CPU 2 已取得 `d2`。CPU 1 接着调用 `acquire(d2)`，但锁在 CPU 2 手里，所以它等待。CPU 2 接着调用 `acquire(d1)`，锁又在 CPU 1 手里，所以它也等待。两边都不会先释放已经取得的锁，因为它们都还没进入能够完成操作和解锁的位置。这就是多锁死锁。

<section class="lecture-slide rag-ppt" id="s2445" aria-labelledby="s2445-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2445-original" title="课堂板书 40:45 · 这次每个 CPU 都拿到了第一把锁"><img src="assets/screen.local/s081-10-s2445.webp" width="1670" height="836" alt="课堂板书 40:45：竖线左边是自己等自己。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2445" title="从 40:45 打开原片（新标签页，原站可能有声音）" aria-label="从 40:45 打开原片（新标签页，原站可能有声音）"><time>40:45</time></a></div></header>
<div>
<h4 id="s2445-title">这次每个 CPU 都拿到了第一把锁</h4>
<p>竖线左边是自己等自己。右边按列读，CPU 1 的第一把是 <code>d1</code>，CPU 2 的第一把是 <code>d2</code>；再横读第二排，各自想取的正好在对方手中。</p>
</div>
</div>
</div>
</section>

解决办法是给锁规定顺序，并要求所有相关操作都按这个顺序获取。比如，在这个例子里规定 `d1` 总在 `d2` 前面；更一般地，可以规定先获取编号较小的目录锁，再获取编号较大的目录锁。

这样，两个重命名调用虽然参数方向相反，真正取锁时却都按 `d1→d2` 进行。它们会首先在同一把锁上排队，而不会一边拿住第一把、另一边拿住第二把再互相等待。重要的是按共同的锁顺序，而不是按每次调用的参数顺序。

<section class="lecture-slide rag-ppt" id="s2511" aria-labelledby="s2511-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2511-original" title="课堂板书 41:51 · 解决办法写在两列下面"><img src="assets/screen.local/s081-10-s2511.webp" width="969" height="857" alt="课堂板书 41:51：底部先写 order locks，再写 acquire locks in order。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2511" title="从 41:51 打开原片（新标签页，原站可能有声音）" aria-label="从 41:51 打开原片（新标签页，原站可能有声音）"><time>41:51</time></a></div></header>
<div>
<h4 id="s2511-title">解决办法写在两列下面</h4>
<p>底部先写 <code>order locks</code>，再写 <code>acquire locks in order</code>。这不是把两次改名的参数调成一样，而是要求两条路径按同一目录顺序请求锁。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="课表板书 p.8 · 红色交叉线指出了循环等待"><img src="assets/slides.local/s081-10-p08.webp" width="1800" height="1013" alt="课表板书 p.8：左右两个操作方向相反，上方的红字却都标 d1,d2。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">红色交叉线指出了循环等待</h4>
<p>左右两个操作方向相反，上方的红字却都标 <code>d1,d2</code>。改用同一个顺序后，竞争会提前发生在第一把锁上，失败的一方还没有占住第二把。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　全局锁顺序会穿透模块边界

统一取锁顺序解决了刚才的循环等待，但它也暴露一个系统设计问题：这个顺序是跨调用、跨模块的，不能只在每个函数内部独立决定。

老师画出模块 M1 的函数 `g` 调用模块 M2 的函数 `f`。如果 `g` 已经持有某些锁，而 `f` 内部还会获取其他锁，那么 `g` 的作者可能必须知道 `f` 要用哪些锁，才能保证整条调用路径符合共同的顺序。不能只说“`f` 内部已经加好了锁，所以调用它总是安全的”。

理想的模块抽象希望调用者只知道接口，不必知道内部实现。然而，加锁要求经常使 M2 的部分内部信息暴露给 M1：至少哪些锁会被取得、在什么情况下取得、调用前允许持有哪些锁，都可能成为接口契约的一部分。

<section class="lecture-slide rag-ppt" id="s2694" aria-labelledby="s2694-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2694-original" title="课堂板书 44:54 · 调用者必须知道被调用者还会拿什么锁"><img src="assets/screen.local/s081-10-s2694.webp" width="1616" height="942" alt="课堂板书 44:54：从 M1:g() 沿弧线走到 M2:f()，再读右下的 locks M2 uses。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2694" title="从 44:54 打开原片（新标签页，原站可能有声音）" aria-label="从 44:54 打开原片（新标签页，原站可能有声音）"><time>44:54</time></a></div></header>
<div>
<h4 id="s2694-title">调用者必须知道被调用者还会拿什么锁</h4>
<p>从 <code>M1:g()</code> 沿弧线走到 <code>M2:f()</code>，再读右下的 <code>locks M2 uses</code>。如果进入 <code>f</code> 时已经持有一把锁，函数内部的下一次取锁就为全局顺序增加一条约束。</p>
</div>
</div>
</div>
</section>

因此，锁会让模块化设计复杂起来。一个函数内部看似很小的加锁改动，也可能影响调用它的其他模块。如果调用者仍按旧的理解持锁调用，新组合就可能违反全局顺序。这里的重点并不是反对模块化，而是提醒：在并发代码中，锁协议本身常常就是模块接口的一部分，不能当作完全隐藏的实现细节。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　是否必须给所有锁排一个总序

**学生：** 需要给所有锁一个完整顺序吗？有没有一些锁可以任意排序？

**Frans：** 这取决于它们是否会一起使用。xv6 中存在不同的锁顺序链。有些锁集合互不相关，从来不会一起获取，那么这些集合的顺序可以独立安排。真正需要一致的是：所有操作同一组、可能一起取得的锁的函数，要同意共同的顺序。并不是说每一把彼此毫无关系的锁都必须放进同一条有意义的全序链。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开两个模块的调用关系</summary><figure class="diagram" id="p09-original" title="课表板书 p.9 · 全局顺序不要求所有锁彼此可比"><img src="assets/slides.local/s081-10-p09.webp" width="1800" height="1013" alt="课表板书 p.9：上方 global 的意思是跨模块遵守同一套约束。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">全局顺序不要求所有锁彼此可比</h4>
<p>上方 <code>global</code> 的意思是跨模块遵守同一套约束。可以把持有 A 时请求 B 记成一条有向边；互不相交的两组锁不必比较，但沿调用链合并后的图不能出现环。</p>
</div>
</div>
</div>
</section>

除了死锁和模块化，第三项挑战是性能。如果只有一把大内核锁，内核并行能力就被限制在一个 CPU 上。想让吞吐量随核数增长，就需要拆分共享数据结构及其锁，让不同 CPU 尽量使用不同的部分。

如何拆分并不显然。文件系统应给每个目录一把锁，还是每个 inode 一把？进程管理按每个进程加锁是否合适？有时还需要换一种数据结构组织方式。每次修改加锁协议，都必须重新确认原有不变量还成立；分裂一把锁也常常意味着重写相关代码，而不是机械地增加几个锁对象。

<section class="lecture-slide rag-ppt" id="s2853" aria-labelledby="s2853-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2853-original" title="课堂板书 47:33 · 拆锁前先问数据结构能否拆开"><img src="assets/screen.local/s081-10-s2853.webp" width="1417" height="597" alt="课堂板书 47:33：第一行写的是拆分数据结构，第二行才问哪种拆分合适。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2853" title="从 47:33 打开原片（新标签页，原站可能有声音）" aria-label="从 47:33 打开原片（新标签页，原站可能有声音）"><time>47:33</time></a></div></header>
<div>
<h4 id="s2853-title">拆锁前先问数据结构能否拆开</h4>
<p>第一行写的是拆分数据结构，第二行才问哪种拆分合适。一根共享表头上放两把互不协调的锁，不会自动得到两条能够独立更新的链。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　先粗粒度，再测量，再有针对性地拆分

为了获得更好的并行性能而重构内核，往往工作量很大。必须拆数据结构、引入新锁、重新推理不变量，还可能改写算法。因此，“锁越细越好”不是一条实用的起步建议。

老师建议先从粗粒度锁开始，然后测量。运行实际应用，观察利用更多核时是否有加速。如果并行表现已经足够好，现有锁设计就可能够用了。只有测量表明某把锁存在争用，多个进程总在等同一把锁，才值得重新设计那部分系统。

有些模块虽然只有一把大锁，却很少被并发调用，或者本身占用时间很短。为了它付出大规模细粒度重构的代价，未必有收益，还会让正确性推理更难。合理的流程是：先实现一个容易理解的正确方案，测量争用，再针对真正限制并行性的地方改进。

<section class="lecture-slide rag-ppt" id="s3022" aria-labelledby="s3022-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3022-original" title="课堂板书 50:22 · 先测等待，再决定是否值得重写"><img src="assets/screen.local/s081-10-s3022.webp" width="1654" height="929" alt="课堂板书 50:22：左侧最下方是 lot of work，右上角把决策顺序写成先粗粒度、再测量。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3022" title="从 50:22 打开原片（新标签页，原站可能有声音）" aria-label="从 50:22 打开原片（新标签页，原站可能有声音）"><time>50:22</time></a></div></header>
<div>
<h4 id="s3022-title">先测等待，再决定是否值得重写</h4>
<p>左侧最下方是 <code>lot of work</code>，右上角把决策顺序写成先粗粒度、再测量。即使一个模块只有一把锁，只要很少同时有人等它，拆分也未必能缩短运行时间。</p>
</div>
</div>
</div>
</section>

> **编者注：** 课堂把“没有加速”与锁争用联系起来，是围绕本讲主题的诊断方向；实际性能没有提升，也可能由其他瓶颈造成，因此仍需测量锁的等待情况。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开拆分成本与测量顺序</summary><figure class="diagram" id="p10-original" title="课表板书 p.10 · 测出争用之后还要找原因"><img src="assets/slides.local/s081-10-p10.webp" width="1800" height="1013" alt="课表板书 p.10：右侧的 contended 才是考虑重新设计的信号。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">测出争用之后还要找原因</h4>
<p>右侧的 <code>contended</code> 才是考虑重新设计的信号。对空闲链表来说，还得问每个核是否非要同时修改一个表头，能否让大多数操作只碰本地状态。</p>
</div>
</div>
</div>
</section>

随后，老师开始查看 xv6 里的实际用锁场景，选择上节课已讨论过的 UART 驱动。现在不再只是看字符怎样发送，而是要逐项解释：那把锁究竟保证了什么。

## 一把 UART 锁要协调哪些参与者

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　UART 发送队列：一把锁保护一组状态

在 `uart.c` 中，发送路径有一把 `uart_tx_lock`。相对于整个 UART 发送模块，这是相当粗粒度的设计。它保护发送缓冲区 `uart_tx_buf`，以及读位置和写位置。

<section class="lecture-slide rag-ppt" id="s3103" aria-labelledby="s3103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3103-original" title="源码走读 51:43 · 一把锁下面排着三个需要一起解释的名字"><img src="assets/screen.local/s081-10-s3103.webp" width="814" height="184" alt="源码走读 51:43：在 uart_tx_lock 下方依次找到 32 字节的数组和两个 int 索引。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3103" title="从 51:43 打开原片（新标签页，原站可能有声音）" aria-label="从 51:43 打开原片（新标签页，原站可能有声音）"><time>51:43</time></a></div></header>
<div>
<h4 id="s3103-title">一把锁下面排着三个需要一起解释的名字</h4>
<p>在 <code>uart_tx_lock</code> 下方依次找到 32 字节的数组和两个 <code>int</code> 索引。读写索引决定哪些格子有效；没有这两个数，单看数组内容分不出待发字符和已经消费过的旧字符。</p>
</div>
</div>
</div>
</section>

写位置指向下一个可以放入待发送字符的槽；读位置指向下一个应交给 UART 发送的字符。老师用生产者—消费者图来表示：产生输出的程序向缓冲区追加字符，UART 发送侧从另一端消耗。沿环形队列的逻辑方向，读位置到写位置之间是尚待发送的字符，另一段则是可用空间；锁帮助维持这些位置与内容之间的关系。

<section class="lecture-slide rag-ppt" id="s3176" aria-labelledby="s3176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3176-original" title="课堂板书 52:56 · 写端交给队列，读端面向显示设备"><img src="assets/screen.local/s081-10-s3176.webp" width="1149" height="647" alt="课堂板书 52:56：从上面的 printf 沿箭头找到 W，再从下面的 R 找到显示方向。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3176" title="从 52:56 打开原片（新标签页，原站可能有声音）" aria-label="从 52:56 打开原片（新标签页，原站可能有声音）"><time>52:56</time></a></div></header>
<div>
<h4 id="s3176-title">写端交给队列，读端面向显示设备</h4>
<p>从上面的 <code>printf</code> 沿箭头找到 <code>W</code>，再从下面的 <code>R</code> 找到显示方向。两者之间尚有待发送字符；走到数组末尾后还要回绕，左右位置只表示这一刻。</p>
</div>
</div>
</div>
</section>

再看 `uartputc`。它先取得锁，如果缓冲区有空间，就写入字符、推进写位置、调用启动发送的函数，然后释放锁。若两个进程同时输出字符，锁保证一个进程放入当前槽，另一个使用接下来的槽，而不是两者都看到同一个空位置，后写的字符把先写的覆盖掉。

<section class="lecture-slide rag-ppt" id="s3238" aria-labelledby="s3238-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3238-original" title="源码走读 53:58 · 选下标和写入字符必须在同一把锁内"><img src="assets/screen.local/s081-10-s3238.webp" width="851" height="622" alt="源码走读 53:58：先取 uart_tx_lock，有空间时才填 uart_tx_buf[uart_tx_w]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3238" title="从 53:58 打开原片（新标签页，原站可能有声音）" aria-label="从 53:58 打开原片（新标签页，原站可能有声音）"><time>53:58</time></a></div></header>
<div>
<h4 id="s3238-title">选下标和写入字符必须在同一把锁内</h4>
<p>先取 <code>uart_tx_lock</code>，有空间时才填 <code>uart_tx_buf[uart_tx_w]</code>。若另一核能在填槽与推进 <code>w</code> 之间也用这个下标，它就可能盖掉刚才的字符。</p>
</div>
</div>
</div>
</section>

> **编者对照：读这张图要认准年份。** 录课里的 `int` 索引在每次推进时就取模，`(w + 1) % 32 == r` 表示满，因此最多排 31 个字符。[2022 年上游 `uart.c`](https://github.com/mit-pdos/xv6-riscv/blob/989e8f2f1f5bd68731472874bed19fab48a202af/kernel/uart.c) 用 `uint64` 累加计数、访问数组时才取模，`w == r + 32` 才满。[2025 年上游 `uart.c`](https://github.com/mit-pdos/xv6-riscv/blob/b3f9fa678c746d8f8f0f4759691e8fc9e894fd0a/kernel/uart.c) 改成 `uartwrite` 与中断端用 `tx_busy`、`tx_chan` 协调。不要用后两版替换这堂课的共享状态。

这里必须把“写字符”和“更新位置”一起看。只保护缓冲区数组却不保护索引，或者只保护索引却允许字符内容与索引不同步，都会破坏队列协议。这也是为什么锁保护的是一组状态及其不变量，而不是一个孤立变量。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　锁还协调发送状态与硬件寄存器

老师继续查看 `uartstart`。队列中有字符时，发送路径会把字符交给 UART。锁的作用不只是在两个写进程之间选择下一个空槽，还要协调队列的推进与正在进行的发送，避免一个执行流在另一个执行流处理发送状态时，错误地改动相关状态。

板书把这概括为“队列发送端的字符正在传输”。理解这句话应注意区分软件缓冲区与硬件：程序从缓冲区取出字符后，会推进读位置，再把字符写入 UART 的发送寄存器。不能把板书的队首位置当成一份始终精确标识“硬件现在正在移出哪个字节”的记录。

另一个职责是确保对硬件寄存器的协调访问。UART 的发送保持寄存器 `THR` 只有一个。`uartstart` 的调用者必须已经持有锁，因而在这条受锁保护的发送路径中，不会有两个执行者同时检查状态、各自以为可以发送，再彼此覆盖写入。

<section class="lecture-slide rag-ppt" id="s3304" aria-labelledby="s3304-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3304-original" title="源码走读 55:04 · 谁取得了把字符交给硬件的权利？"><img src="assets/screen.local/s081-10-s3304.webp" width="820" height="779" alt="源码走读 55:04：函数前的注释要求调用者已经持有发送锁。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3304" title="从 55:04 打开原片（新标签页，原站可能有声音）" aria-label="从 55:04 打开原片（新标签页，原站可能有声音）"><time>55:04</time></a></div></header>
<div>
<h4 id="s3304-title">谁取得了把字符交给硬件的权利？</h4>
<p>函数前的注释要求调用者已经持有发送锁。先看队列是否为空，再看 <code>LSR_TX_IDLE</code>，最后才推进 <code>r</code> 并写 <code>THR</code>。如果只锁写寄存器那一句，两个调用者仍可能通过同一次就绪检查。</p>
</div>
</div>
</div>
</section>

发送完成或硬件可接收更多数据时，会发生中断。中断处理程序也可能调用 `uartstart`，所以它同样必须遵守锁协议。接下来要考虑的并发来源，不再只有两个普通进程，还包括驱动的上半部与中断下半部。

<section class="lecture-slide rag-ppt" id="s3382" aria-labelledby="s3382-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3382-original" title="课堂板书 56:22 · 第三项保护的是写硬件的次序"><img src="assets/screen.local/s081-10-s3382.webp" width="1651" height="935" alt="课堂板书 56:22：右下清单从保护数据结构写到 in flight，最后落在设备寄存器只能有一个写入者。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3382" title="从 56:22 打开原片（新标签页，原站可能有声音）" aria-label="从 56:22 打开原片（新标签页，原站可能有声音）"><time>56:22</time></a></div></header>
<div>
<h4 id="s3382-title">第三项保护的是写硬件的次序</h4>
<p>右下清单从保护数据结构写到 <code>in flight</code>，最后落在设备寄存器只能有一个写入者。这里说的是这条缓冲发送路径；<code>R</code> 表示下一次从软件队列取哪里，不能用它查询移位寄存器正在发哪个位。</p>
</div>
</div>
</div>
</section>

> **编者注：** 课堂用 `printf` 泛指产生字符的调用者。固定参考快照中，内核 `printf` 走 `uartputc_sync`；此处围绕 `uart_tx_lock` 的讨论针对缓冲发送路径 `uartputc` / `uartintr`，不应扩大成“所有 UART 寄存器访问都由这一把锁覆盖”。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开含课后补笔的发送队列</summary><figure class="diagram" id="p11-original" title="课表板书 p.11 · 读指针旁多出的星号和虚线"><img src="assets/slides.local/s081-10-p11.webp" width="1800" height="1013" alt="课表板书 p.11：存档图还保留了末尾答疑补画的标记。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">读指针旁多出的星号和虚线</h4>
<p>存档图还保留了末尾答疑补画的标记。星号附近的字符先交给 UART，后续字符在队列里等；读索引可以追上写索引，却不能越过尚未生产的数据。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　中断下半部也取锁；先写一个错误的 acquire

假设 CPU 0 上的进程正在输出，而 CPU 1 接收了 UART 中断。CPU 1 的中断处理程序会执行发送推进代码，与 CPU 0 上的驱动上半部真正并行。因此，要维护缓冲区的不变量并协调硬件寄存器访问，中断处理程序也必须取得 `uart_tx_lock`，调用 `uartstart`，最后释放锁。

<section class="lecture-slide rag-ppt" id="s3465" aria-labelledby="s3465-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3465-original" title="源码走读 57:45 · 中断里只把推进发送的部分锁起来"><img src="assets/screen.local/s081-10-s3465.webp" width="730" height="517" alt="源码走读 57:45：上半段循环读取输入并调用 consoleintr。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3465" title="从 57:45 打开原片（新标签页，原站可能有声音）" aria-label="从 57:45 打开原片（新标签页，原站可能有声音）"><time>57:45</time></a></div></header>
<div>
<h4 id="s3465-title">中断里只把推进发送的部分锁起来</h4>
<p>上半段循环读取输入并调用 <code>consoleintr</code>。看光标所在的 <code>uartstart()</code>，前后正好是 <code>acquire</code> 和 <code>release</code>，用的仍是写进程那把 <code>uart_tx_lock</code>。中断身份不能排除另一个核正在入队。</p>
</div>
</div>
</div>
</section>

这说明“中断处理程序”并不意味着可以不加锁。它可能运行在另一个核上，和普通内核代码同时使用相同状态。老师暂时留下另一个更微妙的问题：如果中断与持锁代码在同一 CPU 上发生，锁实现还需要什么保证？后面再回来解释。

接着转入锁的实现。规格仍然是：任何时刻至多一个持有者。老师先写一个故意错误的 `acquire`：不断循环；如果发现 `l->locked == 0`，就把它设为 1，然后返回；若已经是 1，就继续循环等待。

```c
// 课堂反例：检查与置位之间可以发生竞争。
while (1) {
  if (l->locked == 0) {  // A
    l->locked = 1;      // B
    return;
  }
}
```

<section class="lecture-slide rag-ppt" id="s3597" aria-labelledby="s3597-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3597-original" title="课堂板书 59:57 · 故意把检查和置位分开写"><img src="assets/screen.local/s081-10-s3597.webp" width="1386" height="860" alt="课堂板书 59:57：先把手指停在 if 条件上，不要急着往下走。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3597" title="从 59:57 打开原片（新标签页，原站可能有声音）" aria-label="从 59:57 打开原片（新标签页，原站可能有声音）"><time>59:57</time></a></div></header>
<div>
<h4 id="s3597-title">故意把检查和置位分开写</h4>
<p>先把手指停在 <code>if</code> 条件上，不要急着往下走。即使刚才看见锁字为零，执行下一句赋值以前，别的核也可能读到零。这正是下面要演算的错误版本。</p>
</div>
</div>
</div>
</section>

它看似实现了“等到空闲再占有”，但两步之间仍然存在和普通共享数据相同的问题。

## 从错误的取锁循环到原子交换

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　检查与置位必须成为一个原子步骤

**学生：** 两个进程可能同时读到锁还没有被持有。

**Frans：** 对。把执行顺序画出来，CPU 0 与 CPU 1 都来到 A，都读到 0，然后两者都执行 B，把字段写成 1，最后都返回。锁字段虽然只剩一个 1，但两个执行者都以为自己取得了锁，互斥规格已经被破坏。

<section class="lecture-slide rag-ppt" id="s3695" aria-labelledby="s3695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3695-original" title="课堂板书 61:35 · 两个核都通过 A，然后才轮到 B"><img src="assets/screen.local/s081-10-s3695.webp" width="1635" height="928" alt="课堂板书 61:35：沿红色两列先横读两次 A，再横读两次 B。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3695" title="从 61:35 打开原片（新标签页，原站可能有声音）" aria-label="从 61:35 打开原片（新标签页，原站可能有声音）"><time>61:35</time></a></div></header>
<div>
<h4 id="s3695-title">两个核都通过 A，然后才轮到 B</h4>
<p>沿红色两列先横读两次 A，再横读两次 B。最终内存里只有一个 1，但两个核都执行到了 <code>return</code>。只看锁字的最终值，发现不了已经有两个持有者。</p>
</div>
</div>
</div>
</section>

因此，不能只靠一次普通读取，再加一次普通写入来实现获取。需要把“取得旧值”和“写入占用标志”合成一个不可分割的操作。解决方式有多种，最常见的是借助处理器提供的原子硬件指令，也就是 test-and-set 一类的支持。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开错误取锁与双核时序</summary><figure class="diagram" id="p12-original" title="课表板书 p.12 · 竞争窗口不在 while 循环的次数里"><img src="assets/slides.local/s081-10-p12.webp" width="1800" height="1013" alt="课表板书 p.12：红色 race 指向判断和赋值之间。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">竞争窗口不在 while 循环的次数里</h4>
<p>红色 <code>race</code> 指向判断和赋值之间。换成更快的循环或要求每次都真的去内存读，仍可能排出 A、A、B、B；需要的是不允许插入的读改写。</p>
</div>
</div>
</div>
</section>

RISC-V 中可以使用原子内存交换指令 `amoswap`。老师用概念步骤说明它：给出一个内存地址、要写入的新值，以及接收旧值的寄存器；硬件在这次操作期间保证对该地址的读取和写入不能被别的 CPU 插入。先读出旧值保存，再把新值写进去，最后把旧值交给调用者。

这里所谓“锁住地址”是理解原子效果的概念模型，不是用另一把 xv6 软件锁来实现它。否则只会把“锁怎么实现”的问题无限往下推。真正承担底层协调的是硬件。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　原子交换由硬件怎样保障

原子交换的外部语义很清楚：读取旧值、写入新值、返回旧值，这几个动作作为一个整体发生。大多数处理器都有适合实现锁的原子指令。这样，我们把软件锁的最底层原子性要求交给了硬件。

<section class="lecture-slide rag-ppt" id="s3840" aria-labelledby="s3840-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3840-original" title="课堂板书 64:00 · 交换把旧值交还给请求者"><img src="assets/screen.local/s081-10-s3840.webp" width="1438" height="922" alt="课堂板书 64:00：从 tmp ← *addr 开始，接着把新值写入地址，最后把 tmp 交给结果寄存器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）" aria-label="从 64:00 打开原片（新标签页，原站可能有声音）"><time>64:00</time></a></div></header>
<div>
<h4 id="s3840-title">交换把旧值交还给请求者</h4>
<p>从 <code>tmp ← *addr</code> 开始，接着把新值写入地址，最后把 <code>tmp</code> 交给结果寄存器。左侧双箭头将这几步框为一次原子操作；不是让程序员另找一把锁来锁住锁字。</p>
</div>
</div>
</div>
</section>

不过，指令集规定的是行为，不规定内部唯一的实现方式。具体怎样完成，取决于机器的内存系统。

如果多个处理器的读写都经过同一个内存控制器，控制器就可以协调顺序，使一个处理器的这次读改写在其他访问插入之前完成。如果处理器连在共享总线上，总线仲裁机制可以支持这种不可分割的内存操作。如果各 CPU 有自己的缓存，则通常需要缓存一致性协议配合，把相应缓存行的修改权协调给一个 CPU，并在原子操作期间保持所需的独占性。

所以，不要把 `amoswap` 理解成所有机器上都通过同一种“锁总线”电路实现。实现机制可以不同，但软件依赖的保证必须相同：针对同一锁字的并发原子交换不能互相穿插成两次都成功读到空闲的操作。

<section class="lecture-slide rag-ppt" id="s3953" aria-labelledby="s3953-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3953-original" title="课堂板书 65:53 · 指令规定结果，内存系统决定怎样做到"><img src="assets/screen.local/s081-10-s3953.webp" width="1655" height="929" alt="课堂板书 65:53：右边新添的 dependent on mem system 限定了左侧的 lock addr。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3953" title="从 65:53 打开原片（新标签页，原站可能有声音）" aria-label="从 65:53 打开原片（新标签页，原站可能有声音）"><time>65:53</time></a></div></header>
<div>
<h4 id="s3953-title">指令规定结果，内存系统决定怎样做到</h4>
<p>右边新添的 <code>dependent on mem system</code> 限定了左侧的 <code>lock addr</code>。总线、控制器或一致性协议可以不同，但另一核不能在这次交换内部抢先也拿走同一个旧值 0。</p>
</div>
</div>
</div>
</section>

有了这个基础，接下来就可以看 xv6 怎样把一个原子交换包装成完整的 `acquire` 和 `release`，并补上内核环境中的其他要求。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开硬件交换的概念步骤</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 板书的参数顺序不是汇编语法"><img src="assets/slides.local/s081-10-p13.webp" width="1800" height="1013" alt="课表板书 p.13：这里按地址、新值、旧值的角色写 addr, r1, r2。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">板书的参数顺序不是汇编语法</h4>
<p>这里按地址、新值、旧值的角色写 <code>addr, r1, r2</code>。实际指令把目的寄存器列在最前面，地址寄存器放在括号里；同一寄存器可以在交换前提供新值、交换后接收旧值。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　从 spinlock.h 到实际的 amoswap

老师先打开 `spinlock.h`。结构很简单：`locked` 是占用标志；另外还有锁的名字，以及当前持锁 CPU，用于调试。比如同一 CPU 对同一把锁重复获取，就可以据此报告错误。

<section class="lecture-slide rag-ppt" id="s4017" aria-labelledby="s4017-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4017-original" title="源码走读 66:57 · 真正参与竞争的是 locked 字段"><img src="assets/screen.local/s081-10-s4017.webp" width="701" height="225" alt="源码走读 66:57：uint locked 排在结构体最前面，下面 name 和 cpu 列在调试注释下。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4017" title="从 66:57 打开原片（新标签页，原站可能有声音）" aria-label="从 66:57 打开原片（新标签页，原站可能有声音）"><time>66:57</time></a></div></header>
<div>
<h4 id="s4017-title">真正参与竞争的是 locked 字段</h4>
<p><code>uint locked</code> 排在结构体最前面，下面 <code>name</code> 和 <code>cpu</code> 列在调试注释下。锁字用来仲裁；知道上一个持有者的 CPU 编号，不等于自己已经取得锁。</p>
</div>
</div>
</div>
</section>

再看 `acquire` 中的循环：

```c
while (__sync_lock_test_and_set(&lk->locked, 1) != 0)
  ;
```

这个接口要求原子地把 1 写到锁字，并返回原来的值。它提供了可以跨处理器体系结构使用的 C 级接口，由工具链生成相应硬件指令。课堂口述把它称为 C 标准定义的操作；更准确地说，xv6 这里使用的是编译器的 `__sync_*` 原子内建接口，而不是 ISO C 标准函数。

<section class="lecture-slide rag-ppt" id="s4040" aria-labelledby="s4040-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4040-original" title="源码走读 67:20 · 循环体只有一个分号，工作都在条件里"><img src="assets/screen.local/s081-10-s4040.webp" width="945" height="665" alt="源码走读 67:20：注释先把 1、锁字地址与 RISC-V 寄存器对上。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a></div></header>
<div>
<h4 id="s4040-title">循环体只有一个分号，工作都在条件里</h4>
<p>注释先把 1、锁字地址与 RISC-V 寄存器对上。下面的内建函数在每次判断时都会做交换；只有返回旧值 0 才能越过空循环，执行屏障并登记持锁 CPU。</p>
</div>
</div>
</div>
</section>

老师切到 `kernel.asm`，寻找 `acquire` 对应的指令。可以看到 `amoswap.w.aq a5, a5, (s1)`：`s1` 保存锁字地址，`a5` 在执行前提供要写入的 1，执行后接收旧值。后续分支决定继续自旋还是离开循环。

<section class="lecture-slide rag-ppt" id="s4110" aria-labelledby="s4110-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4110-original" title="反汇编走读 68:30 · 在 kernel.asm 里认出原子交换"><img src="assets/screen.local/s081-10-s4110.webp" width="1062" height="647" alt="反汇编走读 68:30：从 &lt;acquire&gt; 往下找 li a4,1 和 mv a5,a4。" /></figure>
<div><span>反汇编走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4110" title="从 68:30 打开原片（新标签页，原站可能有声音）" aria-label="从 68:30 打开原片（新标签页，原站可能有声音）"><time>68:30</time></a></div></header>
<div>
<h4 id="s4110-title">在 kernel.asm 里认出原子交换</h4>
<p>从 <code>&lt;acquire&gt;</code> 往下找 <code>li a4,1</code> 和 <code>mv a5,a4</code>。<code>amoswap.w.aq a5,a5,(s1)</code> 从 <code>a5</code> 取 1，又把旧锁字送回 <code>a5</code>。底部状态栏显示这是编辑器里的 <code>kernel.asm</code>，不是 GDB 的寄存器现场。</p>
</div>
</div>
</div>
</section>

老师现场辨认跳转地址时略有犹豫，随后回到 C 代码解释条件。按屏幕上的地址核对，`0x80000bea + 0x22 = 0x80000c0c`，正是重新装入待交换值的 `mv a5,a4`。当 `a5` 非零时跳回，旧值为零才向下执行。这是对本次 `kernel.asm` 的静态走读，并不是在 GDB 里逐步执行所得的轨迹。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　旧值决定成功与否，release 原子清零

若锁原来空闲，`lk->locked` 为 0，原子交换把它改成 1，并返回 0。循环条件“返回值不等于 0”不成立，于是结束自旋，调用者取得锁。多个 CPU 同时尝试时，只有一个能遇到那个从 0 变为 1 的时刻。

<section class="lecture-slide rag-ppt" id="s4150" aria-labelledby="s4150-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4150-original" title="反汇编走读 69:10 · 两个 bnez，只有一个是自旋回边"><img src="assets/screen.local/s081-10-s4150.webp" width="1048" height="384" alt="反汇编走读 69:10：上面的分支检查 a0，通往重复获取的错误路径。" /></figure>
<div><span>反汇编走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4150" title="从 69:10 打开原片（新标签页，原站可能有声音）" aria-label="从 69:10 打开原片（新标签页，原站可能有声音）"><time>69:10</time></a></div></header>
<div>
<h4 id="s4150-title">两个 bnez，只有一个是自旋回边</h4>
<p>上面的分支检查 <code>a0</code>，通往重复获取的错误路径。下面 <code>0x80000c14</code> 的 <code>bnez</code> 检查交换后的 <code>a5</code>；非零就回 <code>0x80000c0c</code>，重新装入 1。旧值为零才顺次走到 <code>0x80000c16</code> 的 <code>fence</code>。</p>
</div>
</div>
</div>
</section>

若锁原来已经是 1，原子交换读出 1，又把 1 写回。它不会让锁变成别的状态，返回的旧值仍为 1，循环条件成立，调用者继续等待。等持有者把锁释放为 0，后续某次交换才有机会成功。这就是“自旋锁”名称的由来：等待者在循环里反复尝试。

老师接着查看 `release` 及其汇编。释放锁也使用原子操作，把 0 写入 `lk->locked`。这里不需要等待循环，因为释放者本来就应该是持有者；它要做的是明确地把锁重新变为空闲。

<section class="lecture-slide rag-ppt" id="s4287" aria-labelledby="s4287-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4287-original" title="反汇编走读 71:27 · 释放写的是锁字，不是 s1 本身"><img src="assets/screen.local/s081-10-s4287.webp" width="1060" height="601" alt="反汇编走读 71:27：先看 sd zero,16(s1)：那一步清的是持有者记录。" /></figure>
<div><span>反汇编走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4287" title="从 71:27 打开原片（新标签页，原站可能有声音）" aria-label="从 71:27 打开原片（新标签页，原站可能有声音）"><time>71:27</time></a></div></header>
<div>
<h4 id="s4287-title">释放写的是锁字，不是 s1 本身</h4>
<p>先看 <code>sd zero,16(s1)</code>：那一步清的是持有者记录。再往下有 <code>fence</code> 和 <code>fence iorw,ow</code>，然后才是 <code>amoswap.w zero,zero,(s1)</code>。地址仍由 <code>s1</code> 提供，旧锁字被丢弃，写入的是 0。</p>
</div>
</div>
</div>
</section>

随后老师问，为什么不直接写一条普通赋值来清零？不能仅从一行 C 源代码推断它在所有工具链、所有体系结构上都是符合需要的原子内存操作。这个问题引出下一段关于底层实现保证的讨论。

## 原子交换之外：同核中断和内存顺序

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　清零的保证与关闭中断的问题

**学生：** 是否因为另一个进程可能同时向锁写 1，或者写 0？

**Frans：** 并发访问锁字当然可能发生，但这里想强调的是，很多人自然地把“一次存储”想成不可分割的动作，而具体保证仍与体系结构有关。老师用缓存行的加载和更新作为直观说明，解释为什么不能只凭表面的存储语句猜测底层行为。xv6 选择显式的原子接口，就是为了依赖明确的原子性约定。

> **编者校正：** 缓存内部有多个微操作，本身并不等于一条架构可见的普通存储会被其他核观察成非原子操作；也不能由“缓存行大于整数”推出整数存储必然不原子。此处保留课堂讨论的动机，正确结论是要区分 C 赋值、具体指令的对齐与原子性保证、以及内存顺序，不能混为一谈。

<section class="lecture-slide rag-ppt" id="s4354" aria-labelledby="s4354-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4354-original" title="源码走读 72:34 · 一句“清零”包含几项不同的要求？"><img src="assets/screen.local/s081-10-s4354.webp" width="883" height="228" alt="源码走读 72:34：注释把释放的效果写成 lk-&gt;locked = 0，实际调用的却是 __sync_lock_release。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4354" title="从 72:34 打开原片（新标签页，原站可能有声音）" aria-label="从 72:34 打开原片（新标签页，原站可能有声音）"><time>72:34</time></a></div></header>
<div>
<h4 id="s4354-title">一句“清零”包含几项不同的要求？</h4>
<p>注释把释放的效果写成 <code>lk-&gt;locked = 0</code>，实际调用的却是 <code>__sync_lock_release</code>。要分别问清零是否不可分割、临界区的写入是否排在它之前；前一条保证推不出后一条。</p>
</div>
</div>
</div>
</section>

老师还打开 RISC-V 手册，展示原子交换不是唯一的原子指令。还有原子 AND、OR、最大值、最小值等，可以把对同一内存位置的读与修改结合成原子操作。

<section class="lecture-slide rag-ppt" id="s4428" aria-labelledby="s4428-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4428-original" title="课堂手册 · RISC-V 73:48 · 在原子指令编码表上找到 aq 与 rl"><img src="assets/screen.local/s081-10-s4428.webp" width="774" height="443" alt="课堂手册 · RISC-V 73:48：手册第 8.4 节上方把 aq、rl 列为两个独立的位。" /></figure>
<div><span>课堂手册 · RISC-V</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4428" title="从 73:48 打开原片（新标签页，原站可能有声音）" aria-label="从 73:48 打开原片（新标签页，原站可能有声音）"><time>73:48</time></a></div></header>
<div>
<h4 id="s4428-title">在原子指令编码表上找到 aq 与 rl</h4>
<p>手册第 8.4 节上方把 <code>aq</code>、<code>rl</code> 列为两个独立的位。往下看，交换、加法、按位与或、最大最小值都采用这套格式。选择对锁字做哪种运算，与要求怎样的访存顺序，是两个决定。</p>
</div>
</div>
</div>
</section>

接下来回到 `acquire`。函数开头还有一个很重要的动作：关闭中断。为什么取锁要管中断？老师让大家想象错误版本的 `acquire` 没有这么做，然后回到 `uartputc`：它已经持有 `uart_tx_lock`，此时若还允许中断，会发生什么？

<section class="lecture-slide rag-ppt" id="s4464" aria-labelledby="s4464-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4464-original" title="源码走读 74:24 · push_off 必须排在交换之前"><img src="assets/screen.local/s081-10-s4464.webp" width="891" height="403" alt="源码走读 74:24：先调用 push_off，接着检查 holding(lk)，最后才尝试原子交换。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4464" title="从 74:24 打开原片（新标签页，原站可能有声音）" aria-label="从 74:24 打开原片（新标签页，原站可能有声音）"><time>74:24</time></a></div></header>
<div>
<h4 id="s4464-title">push_off 必须排在交换之前</h4>
<p>先调用 <code>push_off</code>，接着检查 <code>holding(lk)</code>，最后才尝试原子交换。如果成功占有锁以后才关中断，这两步之间就仍有被同核中断打断的机会。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　同核中断会把持锁者困住

**学生：** 可能发生时钟中断，随后又需要打印，重新进入输出路径，但锁已经被占用了。

**Frans：** 这可以成为一种情形，不过 UART 本身就提供了更直接的例子。`uartputc` 已经取得锁，此时 UART 完成之前的字符传输，触发中断；`uartintr` 开始运行，而它也要取得同一把锁。

<section class="lecture-slide rag-ppt" id="s4509" aria-labelledby="s4509-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4509-original" title="源码走读 75:09 · 假设中断恰好插在取锁之后"><img src="assets/screen.local/s081-10-s4509.webp" width="743" height="296" alt="源码走读 75:09：光标停在 uartputc 已取得发送锁的位置。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4509" title="从 75:09 打开原片（新标签页，原站可能有声音）" aria-label="从 75:09 打开原片（新标签页，原站可能有声音）"><time>75:09</time></a></div></header>
<div>
<h4 id="s4509-title">假设中断恰好插在取锁之后</h4>
<p>光标停在 <code>uartputc</code> 已取得发送锁的位置。设想没有刚才那次关中断：本核只要在释放之前转入另一个也想要这把锁的入口，就会暴露问题。</p>
</div>
</div>
</div>
</section>

先只考虑一个 CPU。中断处理程序在等待锁，原先的 `uartputc` 则被中断暂停了。它只有在中断处理程序返回后才能继续，释放锁；中断处理程序又只有取得锁、完成处理后才能返回。因此出现死锁。xv6 的调试检查实际上会识别同一 CPU 重复获取同一把锁并 panic，但问题本身是这条无法前进的依赖关系。

<section class="lecture-slide rag-ppt" id="s4593" aria-labelledby="s4593-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4593-original" title="源码走读 76:33 · 这一次中断等待的是被自己暂停的执行者"><img src="assets/screen.local/s081-10-s4593.webp" width="520" height="162" alt="源码走读 76:33：光标移到 uartintr 里的取锁点。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4593" title="从 76:33 打开原片（新标签页，原站可能有声音）" aria-label="从 76:33 打开原片（新标签页，原站可能有声音）"><time>76:33</time></a></div></header>
<div>
<h4 id="s4593-title">这一次中断等待的是被自己暂停的执行者</h4>
<p>光标移到 <code>uartintr</code> 里的取锁点。换成另一个核时，原持有者还能继续执行；换成同一个核，原持有者必须等中断返回才能释放锁，等待形成了环。</p>
</div>
</div>
</div>
</section>

所以，自旋锁要处理两种并发：不同 CPU 同时运行，靠锁字的原子获取协调；同一 CPU 的代码被中断打断，则必须防止中断处理程序重入同一个受锁保护的区域。xv6 在 `acquire` 里先关闭本核中断，释放锁之后才通过 `pop_off` 恢复原有中断状态。其他 CPU 仍可执行，仍需要真正的锁。

<section class="lecture-slide rag-ppt" id="s4629" aria-labelledby="s4629-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4629-original" title="源码走读 77:09 · 恢复中断也有先后顺序"><img src="assets/screen.local/s081-10-s4629.webp" width="893" height="309" alt="源码走读 77:09：末尾先 __sync_lock_release，后 pop_off()。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4629" title="从 77:09 打开原片（新标签页，原站可能有声音）" aria-label="从 77:09 打开原片（新标签页，原站可能有声音）"><time>77:09</time></a></div></header>
<div>
<h4 id="s4629-title">恢复中断也有先后顺序</h4>
<p>末尾先 <code>__sync_lock_release</code>，后 <code>pop_off()</code>。如果把它们颠倒，恢复中断后就会有一小段时间仍持有锁。嵌套取锁时还要等最外层退出，才可能重新开中断。</p>
</div>
</div>
</div>
</section>

最后还有一个微妙问题：即使取锁本身原子，中断也正确处理，编译器与 CPU 会不会改变共享数据访问的顺序？老师开始用 `x = x + 1` 的小例子引入内存顺序。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　为什么锁字正确还不够：重排与屏障

想象一个执行流：先把锁变为已持有，接着在临界区里执行 `x = x + 1`，最后把锁改回空闲。

<section class="lecture-slide rag-ppt" id="s4715" aria-labelledby="s4715-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4715-original" title="课堂板书 78:35 · 只看一条执行流，三行似乎已经排好了"><img src="assets/screen.local/s081-10-s4715.webp" width="835" height="807" alt="课堂板书 78:35：沿左边向下的箭头读：先让 locked 为 1，再更新 x，最后让 locked 为 0。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4715" title="从 78:35 打开原片（新标签页，原站可能有声音）" aria-label="从 78:35 打开原片（新标签页，原站可能有声音）"><time>78:35</time></a></div></header>
<div>
<h4 id="s4715-title">只看一条执行流，三行似乎已经排好了</h4>
<p>沿左边向下的箭头读：先让 <code>locked</code> 为 1，再更新 <code>x</code>，最后让 <code>locked</code> 为 0。对另一核来说，最后一步是它可以尝试进入的信号，不能早于数据更新对外生效。</p>
</div>
</div>
</div>
</section>

对于完全串行的执行，`locked` 与 `x` 是不同的内存位置。如果只考虑这个执行流最终的结果，把对 `x` 的更新移到清零锁字之后，可能没有差别。编译器会为了优化调整指令顺序，CPU 也会通过乱序执行等方式提高性能；它们通常只需要保持规定的可观察行为，不会自动知道程序员心中的“这几行是一段临界区”。

但在并发执行时，这种移动会造成灾难：清零锁字相当于对其他 CPU 宣布临界区结束，而真正的数据更新还没完成。另一个 CPU 可以取得锁，与原持有者的 `x` 更新发生重叠。源码中看起来位于 `acquire`、`release` 之间的访问，实际上已经跑到受保护范围外。

<section class="lecture-slide rag-ppt" id="s4814" aria-labelledby="s4814-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4814-original" title="课堂板书 80:14 · 弯箭头让 x 的更新越过了释放点"><img src="assets/screen.local/s081-10-s4814.webp" width="1588" height="905" alt="课堂板书 80:14：黑色弯箭头把中间一行移到清零之后。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4814" title="从 80:14 打开原片（新标签页，原站可能有声音）" aria-label="从 80:14 打开原片（新标签页，原站可能有声音）"><time>80:14</time></a></div></header>
<div>
<h4 id="s4814-title">弯箭头让 x 的更新越过了释放点</h4>
<p>黑色弯箭头把中间一行移到清零之后。右上写的是单独运行结果仍对，右下却是并发时错误：另一个持锁者可能已经开始读旧的 <code>x</code>。这是一个反例，并非实测到该编译器已经这样生成代码。</p>
</div>
</div>
</div>
</section>

为约束这种重排，锁实现需要内存屏障或 fence。xv6 的 `acquire` 和 `release` 都有 `__sync_synchronize()`，向编译器与处理器表达顺序要求。特别是释放前的屏障，不能让临界区里的加载、存储越过这个边界，跑到对外宣布释放之后。取得锁之后的相应约束，则不能让临界区访问抢到成功获取之前。

<section class="lecture-slide rag-ppt" id="s4844" aria-labelledby="s4844-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4844-original" title="源码走读 80:44 · 释放边界落实在这两行的顺序上"><img src="assets/screen.local/s081-10-s4844.webp" width="899" height="439" alt="源码走读 80:44：先调用 __sync_synchronize()，后调用 __sync_lock_release。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4844" title="从 80:44 打开原片（新标签页，原站可能有声音）" aria-label="从 80:44 打开原片（新标签页，原站可能有声音）"><time>80:44</time></a></div></header>
<div>
<h4 id="s4844-title">释放边界落实在这两行的顺序上</h4>
<p>先调用 <code>__sync_synchronize()</code>，后调用 <code>__sync_lock_release</code>。注释同时提到 C 编译器和 CPU：仅仅盯住锁字的原子交换，还没有解释临界区中的读写被约束在什么位置。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　屏障问答与设计建议

**学生：** 如果编译器发现一条取锁之前的指令也可以放到释放之后，它能跨过整个临界区移动吗？还是会被屏障挡住？

**Frans：** 这里 `acquire` 和 `release` 都有屏障。可以把它们看成两个边界：相关内存访问不能任意穿过边界；临界区中的访问保持在两者之间。老师在板书上标出 barrier 1、barrier 2，用它们说明前面、中间、后面这些内存访问区域的关系。

<section class="lecture-slide rag-ppt" id="s4930" aria-labelledby="s4930-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4930-original" title="课堂板书 82:10 · 红色标记把临界区和前后的访问隔开"><img src="assets/screen.local/s081-10-s4930.webp" width="1586" height="923" alt="课堂板书 82:10：沿左边从上往下读，红色箭头分别对准取锁与放锁，x 的读改写应当留在两者之间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=4930" title="从 82:10 打开原片（新标签页，原站可能有声音）" aria-label="从 82:10 打开原片（新标签页，原站可能有声音）"><time>82:10</time></a></div></header>
<div>
<h4 id="s4930-title">红色标记把临界区和前后的访问隔开</h4>
<p>沿左边从上往下读，红色箭头分别对准取锁与放锁，<code>x</code> 的读改写应当留在两者之间。旁边的短横线代表边界附近的内存操作，并非要求 CPU 把所有寄存器运算也串行执行。</p>
</div>
</div>
</div>
</section>

> **编者注：** 屏障主要约束内存访问及其可见顺序，不意味着所有与内存无关的寄存器计算都必须逐条保持原来的物理执行顺序。这里也不是对所有体系结构 acquire/release 语义的完整定义，而是在解释 xv6 的保守实现。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带红色标记的内存顺序原页</summary><figure class="diagram" id="p14-original" title="课表板书 p.14 · 用两颗 CPU 检验这次移动"><img src="assets/slides.local/s081-10-p14.webp" width="1800" height="1013" alt="课表板书 p.14：假定 x 初值为 0。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">课表板书 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">用两颗 CPU 检验这次移动</h4>
<p>假定 <code>x</code> 初值为 0。若第一核先释放，第二核可能在第一核写回前也读到 0，两次加一最后只留下 1。图中的黑箭头正是要被顺序约束排除的移动。</p>
</div>
</div>
</div>
</section>

正式讲授进入收尾。锁有助于正确性，却可能损害并行性能；锁还让编程复杂。后续实验和源码阅读会不断遇到锁，不能只知道它们“防竞争”，而要说明每把锁在哪里、保护什么、为什么覆盖这个范围。

最直接的简化办法是：不需要共享，就不要共享。没有共享数据，就不需要为这类竞争建立复杂的锁协议。确实需要共享时，先采用粗粒度、便于理解的方案，后面再根据测量判断是否值得细化。

## 课后追问：屏障能否省掉，读指针为何落后

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　课后追问：amoswap 已有 aq/rl，fence 还需要吗

老师补充，使用竞争检测工具也很重要。即使代码里已经有锁，放错 `acquire`、`release` 的位置仍会留下竞争。课程后面会继续学习锁，也会在学期末讨论内核中的无锁编程。约 84:45，老师宣布正式讲授结束，有其他安排的同学可以离开，想继续问的同学可以留下。

<section class="lecture-slide rag-ppt" id="s5085" aria-labelledby="s5085-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5085-original" title="课堂板书 84:45 · 能不共享就不共享，剩下的再量争用"><img src="assets/screen.local/s081-10-s5085.webp" width="1670" height="946" alt="课堂板书 84:45：最下面两条建议先问共享是否必要，再从粗粒度锁起步。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5085" title="从 84:45 打开原片（新标签页，原站可能有声音）" aria-label="从 84:45 打开原片（新标签页，原站可能有声音）"><time>84:45</time></a></div></header>
<div>
<h4 id="s5085-title">能不共享就不共享，剩下的再量争用</h4>
<p>最下面两条建议先问共享是否必要，再从粗粒度锁起步。右下补了 <code>use race detector</code>：源码里出现了锁，并不等于每一次共享访问都被它正确覆盖。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开正式讲授的收尾板书</summary><figure class="diagram" id="p15-original" title="课表板书 p.15 · 回头用开场的改动检查收尾建议"><img src="assets/slides.local/s081-10-p15.webp" width="1800" height="1013" alt="课表板书 p.15：上方说锁能帮助正确性，也可能拖慢性能。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">课表板书 · 第 15 页</a></div></header>
<div>
<h4 id="p15-title">回头用开场的改动检查收尾建议</h4>
<p>上方说锁能帮助正确性，也可能拖慢性能。若只看到 <code>kalloc</code> 有锁就停止检查，会漏掉本讲删去 <code>kfree</code> 保护后留下的竞争；反过来，拆锁也应拿出争用证据。</p>
</div>
</div>
</div>
</section>

**聊天区提问：**`amoswap` 可以带 acquire/release 顺序标志，那么 fence 是否多余？

**Frans：** 同步接口承担两层工作，一层是约束编译器，一层是约束硬件。编译器知道目标体系结构，也知道要针对相应内存模型生成哪些指令。不同硬件的内存模型不同，具体要插入哪些 fence，就要结合目标架构判断。

**学生继续追问：** 问题正是如何只约束编译器。假设汇编里已经用了带 `.rl` 的原子交换，它已经提供所需硬件顺序，那么怎样阻止编译器移动内存访问，又不额外发出 fence？如果简单调用当前同步接口，似乎两层都会做。

> **编者校注：这里的 `.rl` 是假设。** 回看 68:30 与 71:27 两处反汇编，取锁确实用了 `amoswap.w.aq`；释放显示的是 `fence`、`fence iorw,ow` 和没有 `.rl` 后缀的 `amoswap.w`。因此学生问的是能否换一种实现，不是在说屏幕上已经有一条 `.rl`。

老师承认这是很好的问题。专门针对 RISC-V 优化的取锁、释放实现，可以比 xv6 现在这种较粗的、显式使用屏障的方式更精细。这类优化需要更仔细理解内存模型，不能仅看到一个 `.aq` 或 `.rl` 后缀，就把其他顺序要求一概删掉。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　编译器屏障和硬件顺序不能含糊合并

老师建议，有兴趣可以读 RISC-V 非特权指令手册中关于内存顺序的章节；这里的规范相当细致。

**学生：** 所以编译器会因为我们放进了那条汇编指令，就自动知道不该移动其他内存访问吗？

**Frans：** 当前讨论的 `__sync_synchronize` 是由编译器提供的接口，可以有不同实现；编译器知道它的语义。

**学生再次澄清：** 编译器自己也会做加载、存储重排。我想问的是，不产生 fence 的前提下，怎样禁止编译器做这些优化？

老师说明，当前同步接口同时告诉编译器和硬件顺序要求；如果目标平台、已提供的硬件保证满足条件，实现不一定非要额外发出同样的指令。学生接着指出，RISC-V 本来就允许相当宽松的硬件顺序，因此需要把“编译器不能移动”与“硬件使用 acquire/release 保证顺序”分别安排。

<section class="lecture-slide rag-ppt" id="s5358" aria-labelledby="s5358-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5358-original" title="答疑 · 源码对照 89:18 · 学生追问的两处屏障可以在一屏里对上"><img src="assets/screen.local/s081-10-s5358.webp" width="948" height="865" alt="答疑 · 源码对照 89:18：上半屏的同步调用在取锁循环之后，下半屏的同步调用在 release 清掉持有者记录之后、真正释放锁字之前。" /></figure>
<div><span>答疑 · 源码对照</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5358" title="从 89:18 打开原片（新标签页，原站可能有声音）" aria-label="从 89:18 打开原片（新标签页，原站可能有声音）"><time>89:18</time></a></div></header>
<div>
<h4 id="s5358-title">学生追问的两处屏障可以在一屏里对上</h4>
<p>上半屏的同步调用在取锁循环之后，下半屏的同步调用在 <code>release</code> 清掉持有者记录之后、真正释放锁字之前。它们表达的是编译器能理解的要求；要知道生成了几条指令，还得回看反汇编。</p>
</div>
</div>
</div>
</section>

最后老师把结论收束为：确实存在比这个粗粒度同步接口更细的接口，可以让程序员更精确地表达顺序要求，也给编译器更多空间；但他不能当场凭记忆给出这些接口的准确细节。课堂没有完成一个具体的、已验证的替代实现，因此不能把这段问答整理成“直接删除 fence 即可”的答案。

> **编者对照：并不是所有文件都随 UART 一起改写。** [2022 年的 `spinlock.c`](https://github.com/mit-pdos/xv6-riscv/blob/989e8f2f1f5bd68731472874bed19fab48a202af/kernel/spinlock.c) 和 [2025 年的 `spinlock.c`](https://github.com/mit-pdos/xv6-riscv/blob/b3f9fa678c746d8f8f0f4759691e8fc9e894fd0a/kernel/spinlock.c) 都仍用 `__sync_lock_test_and_set`、`__sync_lock_release` 和两处 `__sync_synchronize`。这是对源码写法的核对，不保证另一套工具链会复现屏幕上的寄存器分配、地址或每一条屏障指令。

约 89:36，另一位学生问：前面主要讨论多个 CPU，如果是在一个处理器上运行多个线程，是否仍可用相似的方式推理？

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–92:56　单核线程仍有临界区，队列读位置为何落后

老师请学生重复问题，确认讨论的是“多个线程、但只有一个 CPU”。概念上仍然类似：某些内核指令序列必须作为整体执行，仍需要临界区。单核内核不一定需要与多核完全相同的原子自旋获取机制，但仍必须防止不合适的中断或切换打断更新。许多较老、假定单处理器的内核，没有现在这种完整的 `acquire`/`release` 形式，而是用关闭、恢复中断之类的机制保护相应区域。

同一位学生再问 UART 队列的图：读位置为什么总是在写位置后面？

老师回到缓冲区图。写入者不断把新字符追加到缓冲区，而发送者要把已经放入的字符交给显示设备。不可能发送一个尚未放进缓冲区的字符，因此消费进度只能跟着生产进度走。发送者处理前面的字符时，其他输出调用可能继续追加字符，使写位置进一步前进；发送者再向前消费下一个。

等发送者赶上写入者，读、写位置相同，就表示缓冲区已经没有待发送字符。这里的“落后”指队列上的逻辑进度，不是说环形数组两个索引在普通整数大小上永远满足 `r < w`；回绕以后不能这样比较。

<section class="lecture-slide rag-ppt" id="s5562" aria-labelledby="s5562-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5562-original" title="答疑 · 板书补图 92:42 · 读索引追的是生产进度，不是数组下标的大小"><img src="assets/screen.local/s081-10-s5562.webp" width="1644" height="936" alt="答疑 · 板书补图 92:42：左端补了星号和指向显示端的弯箭头，队列中又加了朝 W 的虚线。" /></figure>
<div><span>答疑 · 板书补图</span><a class="recording-time" href="https://youtu.be/NGXu3vN7yAk?t=5562" title="从 92:42 打开原片（新标签页，原站可能有声音）" aria-label="从 92:42 打开原片（新标签页，原站可能有声音）"><time>92:42</time></a></div></header>
<div>
<h4 id="s5562-title">读索引追的是生产进度，不是数组下标的大小</h4>
<p>左端补了星号和指向显示端的弯箭头，队列中又加了朝 <code>W</code> 的虚线。发送者只能取已经放入的字符。若 <code>r</code> 在末尾、<code>w</code> 已绕回开头，消费进度仍然可能落后。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表附图，不作片尾实拍</summary><figure class="diagram" id="p16-original" title="课表板书 p.16 · 附页：从多个核追到同一个 UART0"><img src="assets/slides.local/s081-10-p16.webp" width="1800" height="1013" alt="课表板书 p.16：这是课表 PDF 末尾另附的 SiFive FU540-C000 框图。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf#page=16" title="打开课表 PDF 第 16 页（新标签页）">课表板书 · 第 16 页</a></div></header>
<div>
<h4 id="p16-title">附页：从多个核追到同一个 UART0</h4>
<p>这是课表 PDF 末尾另附的 SiFive FU540-C000 框图。左侧是处理器核与缓存，右侧圈出的是 UART0 接口；它帮助解释为什么多核会争用一个设备。片尾实际讲解停在队列图，没有借这张附页另讲一遍芯片。</p>
</div>
</div>
</div>
</section>

学生表示理解，向老师道谢。老师询问还有没有问题，随后与留下的同学告别，录像结束。字幕最后一句从 92:54.719 开始，其显示结束时间略超出视频容器时长；本页按元数据中的 92:56 封顶，没有把超出的字幕显示时长当成额外课堂内容。

## 来源、校订与覆盖说明

- 视频：Frans Kaashoek 主讲，David Morejon 频道发布，2020-10-07，*6.S081 Fall 2020 Lecture 10: Multiprocessors and Locks*；视频 ID `NGXu3vN7yAk`，元数据时长 5,576 秒。由课程 2020 官方课表链接定位。
- 文字依据：无人工英文字幕，已获取并全读 2,332 条英文 ASR；原始首条从 0.080 秒开始，末条显示至 5,577.760 秒。00:00 开始已是课前交流的半句话；正文保留可辨认内容，不补造此前问题。字幕中的 `k3`、`calc`、`logs`、`view art`、`coffee` 等按上下文、板书和源码分别校订为 `kfree`、`kalloc`、locks、UART、`copyin`/`copyout` 等；未逐句听音确认。
- 官方提纲 [`l-lockv2.txt`](https://pdos.csail.mit.edu/6.S081/2020/lec/l-lockv2.txt) 与 [16 页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf) 按物理页逐页对照。提纲说演示可能通过测试却丢页；实际录像 11:25 显示 panic，正文按录像说明。提纲另列的长等待与 blocking locks 没有被扩写成虚构课堂讲授，完整教材讨论见「课程资料」§6.7。
- 校对源码为固定 `e23d53f27f6e187732a92a2b4705639d1c260f05` 的 `spinlock.h/c`、`kalloc.c`、`uart.c`；这是 2020-08-28 的辅助快照，并非据此认定录课工作树或实验分支。2022-09-18 和 2025-10-20 上游提交仅用于旁注对比。课堂修改与运行结果来自视频，本次没有运行 xv6 或任何实验。
- 课程网站的 CC 许可不自动覆盖外链视频或 SiFive 等第三方底图；正文使用自主组织的中文译述，整理了口头重复、停顿和不完整句。技术纠正另行标明，尤其是 `__sync_*` 的身份、存储原子性、UART 同步路径、最后的内存顺序问答。
- [课程笔记](#/c/mit-6.s081-2020/lec/lec10?v=notes) 提炼不变量、三层保证与自测；[课程资料](#/c/mit-6.s081-2020/lec/lec10?v=materials) 为教材第 6 章完整中译。逐段证据对应在 `sources/coverage.json`；未做全片音频、全片画面复核。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 10 讲实录](https://youtu.be/NGXu3vN7yAk)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
