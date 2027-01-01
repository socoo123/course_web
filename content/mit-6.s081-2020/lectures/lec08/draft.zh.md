---
source: 官方课表所链 Lecture 8 视频；英文原语言自动字幕全读后按时间顺序自主中文译述，数字与代码对照原片、13 页课表板书及 2020 实验起始分支
video: Frans Kaashoek · 6.S081 Fall 2020 Lecture 8: Page Faults · 82:08
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 28 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 8 讲 · 缺页异常

同一条 `echo hi`，第一轮带来异常和 panic，第二轮补了两页仍然 panic，第三轮终于把 `hi` 写回终端。Frans Kaashoek 先从这三次运行拆开地址、权限和回收，再问：如果空页里本应有父进程的数据，或者磁盘上的指令，内核该怎样让这条访问继续？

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

## 从一条失败的访问读出三个数

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　把缺页异常变成一种实现工具

录制开始约十二秒后，Frans 做声音检查，向不同时区的同学问好。今天讨论的不是如何把现成的 xv6 代码逐行读完，而是怎样利用缺页异常设计新的虚拟内存功能：惰性分配、写时复制 fork、按需分页，以及内存映射文件。Linux 等实际系统已经实现这些机制，未修改的 xv6 则没有。

在原始 xv6 中，用户程序发生缺页异常，内核通常只是终止该进程。我们要问的是：内核收到这个异常后，能不能做点更有用的事，让程序继续运行？接下来的设计会说明，“当前不能访问”并不总意味着“这个地址永远不应访问”。

<section class="lecture-slide rag-ppt" id="s0153" aria-labelledby="s0153-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0153-original" title="课堂板书 02:33 · 同一个异常，四种后续动作"><img src="assets/screen.local/s081-08-s0153.webp" width="1601" height="686" alt="课堂板书 02:33：从 features using page faults 的分叉向下读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=153" title="从 02:33 打开原片（新标签页，原站可能有声音）" aria-label="从 02:33 打开原片（新标签页，原站可能有声音）"><time>02:33</time></a></div></header>
<div>
<h4 id="s0153-title">同一个异常，四种后续动作</h4>
<p>从 <code>features using page faults</code> 的分叉向下读。惰性分配要的是一张新页，COW 要保留旧页内容，按需装载可能要读文件。最下方的 mmap 还要先说明哪段地址对应哪个文件。</p>
</div>
</div>
</div>
</section>

这些设计也与后续实验直接相连。Lazy allocation 是即将发布的实验主题；COW fork 和 mmap 会分别成为后面的实验。因此今天会少一些现成代码遍历，多一些机制与策略的讨论：这些功能还没有出现在基础 xv6 里，必须先弄明白应该怎样实现。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表中的完整讲授计划</summary><figure class="diagram" id="p01-original" title="课表板书 p.1 · 哪些机制会在实验里亲手实现？"><img src="assets/slides.local/s081-08-p01.webp" width="1800" height="1013" alt="课表板书 p.1：板书中间把 COW fork 和 mmap 画在惰性分配旁边。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">哪些机制会在实验里亲手实现？</h4>
<p>板书中间把 COW fork 和 mmap 画在惰性分配旁边。对应的是 2020 年三个独立实验；右边的按需分页是另一项设计讨论，不是要求在这一轮 <code>lazy</code> 里再写一个换页系统。</p>
</div>
</div>
</div>
</section>

在进入细节之前，先退一步想：虚拟内存究竟给操作系统带来了什么？Frans 把它的好处分成两类，下一段从已经熟悉的隔离讲起。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　隔离之外，还有内核可以控制的间接映射

第一个好处是隔离。每个应用有自己的地址空间，一个应用不能因为错误或恶意行为，直接修改另一个应用的内存；用户空间与内核空间之间也有相应保护。前面的页表实验已经让大家接触了这种隔离。

第二个好处是增加一层间接映射。指令使用虚拟地址，究竟映射到哪个物理地址，则由内核设置页表决定。应用看到的是稳定的地址，内核却有机会改变这个地址背后的实现。

<section class="lecture-slide rag-ppt" id="s0265" aria-labelledby="s0265-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0265-original" title="课堂板书 04:25 · 先画出应用看不见的那一层"><img src="assets/screen.local/s081-08-s0265.webp" width="1120" height="757" alt="课堂板书 04:25：Isolation 说的是进程不能任意访问别人的页，第二行下面的 va → pa 则说应用手里的地址与落在 RAM 中的位置是两回事。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=265" title="从 04:25 打开原片（新标签页，原站可能有声音）" aria-label="从 04:25 打开原片（新标签页，原站可能有声音）"><time>04:25</time></a></div></header>
<div>
<h4 id="s0265-title">先画出应用看不见的那一层</h4>
<p><code>Isolation</code> 说的是进程不能任意访问别人的页，第二行下面的 <code>va → pa</code> 则说应用手里的地址与落在 RAM 中的位置是两回事。内核改变的是这支箭头。</p>
</div>
</div>
</div>
</section>

到目前为止，xv6 对这层映射的使用相对静态。内核大部分区域采用直接映射；trampoline 展示了把同一个物理页放进多个地址空间的办法；栈旁的 guard page 展示了怎样故意不允许访问某个区域。内核页表在启动时设置，用户页表在创建地址空间时建立，之后很少动态改变这些关系。

<section class="lecture-slide rag-ppt" id="s0312" aria-labelledby="s0312-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0312-original" title="课堂板书 05:12 · 同一层间接映射，既能共享也能隔开"><img src="assets/screen.local/s081-08-s0312.webp" width="1544" height="658" alt="课堂板书 05:12：顺着右边两支箭头，一支到 trampoline，一支到 guard page。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=312" title="从 05:12 打开原片（新标签页，原站可能有声音）" aria-label="从 05:12 打开原片（新标签页，原站可能有声音）"><time>05:12</time></a></div></header>
<div>
<h4 id="s0312-title">同一层间接映射，既能共享也能隔开</h4>
<p>顺着右边两支箭头，一支到 trampoline，一支到 guard page。前者让过渡代码在不同表中都能取指，后者故意拦住对某些地址的访问。底下写着 <code>static</code>，因为这些安排通常预先做好。</p>
</div>
</div>
</div>
</section>

缺页异常带来的新机会，是让内核在运行过程中按需调整映射。某条指令暂时无法访问一个地址，硬件把控制权交给内核；内核改好页表，再让它继续。**页表提供可控的映射，缺页异常提供改变映射的时机**，两者结合，比静态隔离更有表现力。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开加上动态更新说明后的板书</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 何时才值得改动一条映射？"><img src="assets/slides.local/s081-08-p02.webp" width="1800" height="1013" alt="课表板书 p.2：底部后来补上的 using page faults 回答了时间问题。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">何时才值得改动一条映射？</h4>
<p>底部后来补上的 <code>using page faults</code> 回答了时间问题。只要地址背后的内容还没人需要，就可以不准备；有人真的来访问，再由内核判断是否应该把这支箭头接通。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　处理异常，需要知道哪个地址、哪一种访问

假设已经进入缺页处理程序，要作出有用的决定，首先必须知道引发异常的虚拟地址。RISC-V 把它放在 `stval` 中。大家在实验中见到的异常打印信息，就包含这个值。

缺页异常进入内核时，沿用第 6 讲走读的 trap 机制：受控地从用户态进入内核，而不是普通函数调用。与 `ecall` 不同的是，这次还需要把导致异常的地址交给处理程序。

第二项信息是访问类型。读、写和取指可能需要不同的处理政策。例如，一个只读共享页允许读，却希望在写入前通知内核；代码页尚未加载，则可能在取指时发生异常。

<section class="lecture-slide rag-ppt" id="s0495" aria-labelledby="s0495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0495-original" title="课堂板书 08:15 · 出错地址只有一个，处理方法未必相同"><img src="assets/screen.local/s081-08-s0495.webp" width="1157" height="721" alt="课堂板书 08:15：第一项把故障虚拟地址连到 stval。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=495" title="从 08:15 打开原片（新标签页，原站可能有声音）" aria-label="从 08:15 打开原片（新标签页，原站可能有声音）"><time>08:15</time></a></div></header>
<div>
<h4 id="s0495-title">出错地址只有一个，处理方法未必相同</h4>
<p>第一项把故障虚拟地址连到 <code>stval</code>。紧接着写第二项 <code>type</code>：假如地址落在一张只读共享页上，读取可能完全合法，写入却要决定是复制还是拒绝。</p>
</div>
</div>
</div>
</section>

Frans 切到 RISC-V 文档中的异常原因表，指出 `scause` 的三个值：**12 是 instruction page fault，13 是 load page fault，15 是 store/AMO page fault**。课上主要用“读、写、指令”来称呼它们。这里的数字是十进制异常编号；后面 xv6 的打印采用十六进制，所以 store page fault 会显示成 `0xf`。

<section class="lecture-slide rag-ppt" id="s0524" aria-labelledby="s0524-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0524-original" title="规范对照 08:44 · 查原因码要先看最左边一列"><img src="assets/screen.local/s081-08-s0524.webp" width="520" height="716" alt="规范对照 08:44：原片打开的规范把中断和同步异常排在一张表里。" /></figure>
<div><span>规范对照</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=524" title="从 08:44 打开原片（新标签页，原站可能有声音）" aria-label="从 08:44 打开原片（新标签页，原站可能有声音）"><time>08:44</time></a></div></header>
<div>
<h4 id="s0524-title">查原因码要先看最左边一列</h4>
<p>原片打开的规范把中断和同步异常排在一张表里。先找 <code>Interrupt = 0</code>，再向下看 8、12、13、15：用户 <code>ecall</code> 和三类缺页分开列出；7 是 store/AMO access fault，不是 15。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　保存故障指令的位置，修复后重新执行

作为对照，用户态执行 `ecall` 的原因值是 8，这正是第 6 讲重点跟踪的系统调用入口。几类异常的原因不同，但从用户态转入内核的基本路径相同。

还需要第三项信息：**哪一条指令触发了缺页异常？** Frans 请同学回忆上周讲过的 trap 路径。学生答出 `sepc`，即 supervisor exception program counter。再问保存到哪里，学生指出 trapframe；xv6 把它保存为 `p->trapframe->epc`。

<section class="lecture-slide rag-ppt" id="s0678" aria-labelledby="s0678-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0678-original" title="课堂板书 11:18 · 修好页表以后，回到哪条指令？"><img src="assets/screen.local/s081-08-s0678.webp" width="1558" height="440" alt="课堂板书 11:18：上半段的 R / W / I 分别表示读、写、取指；第三项问的是引发故障的指令本身在哪里。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=678" title="从 11:18 打开原片（新标签页，原站可能有声音）" aria-label="从 11:18 打开原片（新标签页，原站可能有声音）"><time>11:18</time></a></div></header>
<div>
<h4 id="s0678-title">修好页表以后，回到哪条指令？</h4>
<p>上半段的 <code>R / W / I</code> 分别表示读、写、取指；第三项问的是引发故障的指令本身在哪里。硬件给 <code>sepc</code>，xv6 把这个值抄进 <code>tf-&gt;epc</code>，以免后续 trap 覆盖寄存器。</p>
</div>
</div>
</div>
</section>

于是处理程序手中有三种互补的信息：`stval` 是访问目标地址，`scause` 是访问失败的类型，`sepc`／trapframe 中的 `epc` 是故障指令的地址。不能把访问的内存地址与正在执行的指令地址混成一个数。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开三条现场信息的完整板书</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · 把异常报告拆成目标、原因与现场"><img src="assets/slides.local/s081-08-p03.webp" width="1800" height="1013" alt="课表板书 p.3：第 1 行的 VA 是访问目标，第 3 行的 VA 是指令地址；两行之间夹着 scause。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">把异常报告拆成目标、原因与现场</h4>
<p>第 1 行的 VA 是访问目标，第 3 行的 VA 是指令地址；两行之间夹着 <code>scause</code>。稍后的 <code>sw</code> 会把这三个空填成 <code>0x4008</code>、15 和 <code>0x12a4</code>，两个地址不能调换。</p>
</div>
</div>
</div>
</section>

为什么特别在意故障指令地址？因为我们打算修好页表，然后**重新执行同一条指令**。如果之前是一个对尚未映射地址的 load 或 store，建立正确映射后，重试就有希望成功。异常处理不必替应用模拟整个程序，只需把暂时缺少的运行条件补上。

> **编者校注：** 固定 2020 `trap.c` 只在 `ecall` 分支执行 `epc += 4`，因为系统调用返回后要越过 `ecall`。修复缺页后应保留故障 PC，不能照搬这一步。返回用户态仍经过 `usertrapret` 和 trampoline 的 `userret`。

## 把申请地址和分配物理页分开

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　sbrk 的现状：申请时就把物理页准备好

第一个应用是分配内存。`sbrk` 让应用扩展堆。Frans 在用户地址空间图上画出 text、data、stack 以及其上方增长的 heap；`p->sz` 记录当前用户内存范围的上界。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表 PDF 末尾收录的原始底图</summary><figure class="diagram" id="p12-original" title="课表板书 p.12 · 先读没有手写箭头的地址空间底图"><img src="assets/slides.local/s081-08-p12.webp" width="1800" height="1013" alt="课表板书 p.12：左边从 0 向上读，用户栈下有保护页，上方是堆。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">先读没有手写箭头的地址空间底图</h4>
<p>左边从 0 向上读，用户栈下有保护页，上方是堆。右边放大的是栈，不是堆块。图内 <code>argc</code>、返回 PC 等采用旧式示意；2020 RISC-V <code>exec.c</code> 由 <code>a0</code>、<code>a1</code> 传 <code>argc</code>、<code>argv</code>。</p>
</div>
</div>
</div>
</section>

进程调用 `sbrk(n)`，上界向上移动。基础 xv6 随即分配所需物理内存、清零、建立用户映射，然后才从系统调用返回。多次调用就能继续增长；传负数还可以收缩地址空间，今天的第一步演示先集中在正数增长。

<section class="lecture-slide rag-ppt" id="s0796" aria-labelledby="s0796-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0796-original" title="课堂板书 13:16 · 一次增长有两个边界，要返回哪一个？"><img src="assets/screen.local/s081-08-s0796.webp" width="719" height="813" alt="课堂板书 13:16：下方 p-&gt;sz 标在栈顶附近，另一支 sbrk() 箭头指向更高的横线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=796" title="从 13:16 打开原片（新标签页，原站可能有声音）" aria-label="从 13:16 打开原片（新标签页，原站可能有声音）"><time>13:16</time></a></div></header>
<div>
<h4 id="s0796-title">一次增长有两个边界，要返回哪一个？</h4>
<p>下方 <code>p-&gt;sz</code> 标在栈顶附近，另一支 <code>sbrk()</code> 箭头指向更高的横线。新横线决定下一次从哪儿开始扩展；这一次交给调用者的却是增长前的边界。</p>
</div>
</div>
</div>
</section>

这叫 **eager allocation，立即分配**：应用一提出需求，内核就兑现全部物理资源。但应用往往不知道将来究竟需要多少内存，常常按最大可能输入来预留空间。

例如程序处理输入或对矩阵作计算，作者为了容纳最坏情况，可能申请能放下最大矩阵的内存。实际运行所处理的矩阵却小得多。如此一来，地址范围增长了，内核也真的分配并清零了许多页，其中一部分可能从未被访问。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表板书 p.4 · 立即分配为什么会浪费清零的工作？"><img src="assets/slides.local/s081-08-p04.webp" width="1800" height="1013" alt="课表板书 p.4：看顶端的 eager allocation 和底部“应用往往多要”的批注。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">立即分配为什么会浪费清零的工作？</h4>
<p>看顶端的 <code>eager allocation</code> 和底部“应用往往多要”的批注。若为最大矩阵申请了许多页，哪怕程序只用其中一角，立即分配也会先为新增页准备好物理内存。</p>
</div>
</div>
</div>
</section>

> **编者校注：**`sbrk(n)` 的参数单位是字节。板书用几个页块说明增长，不表示系统调用把 `n` 解释成页数。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　惰性分配：先承诺地址，首次访问时再兑现

这种“申请得多、实际用得少”的情况很常见。虚拟内存允许内核对此作出更合适的响应：不要在 `sbrk` 中完成所有工作，而是采用 **lazy allocation**。

第一步，`sbrk` 只记录新范围，把 `p->sz` 增加 `n`。这时并不分配物理页，也不清零，不为新增区域建立可用映射。应用得到了地址空间的承诺，物理资源则暂时没有兑现。

<section class="lecture-slide rag-ppt" id="s0993" aria-labelledby="s0993-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0993-original" title="课堂板书 16:33 · 现在 sbrk 一侧只剩一条加法"><img src="assets/screen.local/s081-08-s0993.webp" width="1160" height="411" alt="课堂板书 16:33：右边写 p-&gt;sz = p-&gt;sz + n，左边没有取页、清零或装入 PTE 的步骤。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=993" title="从 16:33 打开原片（新标签页，原站可能有声音）" aria-label="从 16:33 打开原片（新标签页，原站可能有声音）"><time>16:33</time></a></div></header>
<div>
<h4 id="s0993-title">现在 sbrk 一侧只剩一条加法</h4>
<p>右边写 <code>p-&gt;sz = p-&gt;sz + n</code>，左边没有取页、清零或装入 PTE 的步骤。这个等式先只讨论正数增长；若 <code>n</code> 为负，单改上界不会把已有物理页还回去。</p>
</div>
</div>
</div>
</section>

第二步，应用真正读写其中某个地址。因为对应页尚未映射，硬件触发缺页异常。内核检查该地址是否属于应用已申请、但还没有实际分配的堆范围。如果是，就分配一页、清零、映射到对应虚拟页，然后重新执行原来的指令。

这里有一个口头表达需要结合图理解：增长前是旧的 `sz`，增长后 `p->sz` 已经成为新的上界。新申请区域位于旧上界与新上界之间；发生缺页时检查的是地址是否在**新的合法范围之内**，不是要求它大于当前 `p->sz`。

所以真正执行工作的时刻，变成第一次访问该页的时候。申请了但一直不用的页，就一直不需要占用物理内存。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　内存耗尽发生在何时？地址上界又意味着什么？

<section class="lecture-slide rag-ppt" id="s1093" aria-labelledby="s1093-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1093-original" title="课堂板书 18:13 · 被移出 sbrk 的工作，到这里才做"><img src="assets/screen.local/s081-08-s1093.webp" width="1449" height="553" alt="课堂板书 18:13：pfault 下方列出分配一页、清零、映射和重试四步。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1093" title="从 18:13 打开原片（新标签页，原站可能有声音）" aria-label="从 18:13 打开原片（新标签页，原站可能有声音）"><time>18:13</time></a></div></header>
<div>
<h4 id="s1093-title">被移出 sbrk 的工作，到这里才做</h4>
<p><code>pfault</code> 下方列出分配一页、清零、映射和重试四步。页表更新成功之前不能重试，否则指令还会撞到原来的空洞；分配失败则连可供映射的页都没有。</p>
</div>
</div>
</div>
</section>

映射修复后，刚才失败的 load 或 store 可以重新执行。这时学生提出一个重要区别：立即分配时，申请太多会在申请阶段遇到物理内存不足；改成惰性分配后，应用何时才知道没有内存？

Frans 回答，惰性分配看起来像是给应用很大的可用内存空间，但物理内存当然有限。若已有页耗尽了内存，应用又第一次访问一个新页，内核可能就在该次缺页处理中发现分配失败。Lazy 实验采取简单办法：没有空闲页就终止进程。更完整的系统还有更复杂的做法，稍后讨论如何腾出内存。

这也引出了多个进程共同使用有限 RAM 的问题：不能只看单个应用的地址范围，还要决定所有应用如何分享实际资源。

聊天区又问，为什么检查地址低于 `p->sz`，不是从零开始算？Frans 回到图上解释：text、data、stack 原本已经存在，新增的是上方的堆区域。`p->sz` 被推高后，中间有一段尚未物理分配的空间。检查上界是为了确认访问至少落在承诺的用户范围内；若地址高于这个范围，更可能是程序拿了一个自己根本没申请过的地址。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="课表板书 p.5 · 交叉涂改的大小关系，用右上角的图来判读"><img src="assets/slides.local/s081-08-p05.webp" width="1800" height="1013" alt="课表板书 p.5：看小图里打叉的空白：它在原栈顶以上、增长后的 p-&gt;sz 以下。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">交叉涂改的大小关系，用右上角的图来判读</h4>
<p>看小图里打叉的空白：它在原栈顶以上、增长后的 <code>p-&gt;sz</code> 以下。这里才可能存在已申请却还未分配的堆页。把新上界本身也算进来，或者只检查比上界小，都会认错地址。</p>
</div>
</div>
</div>
</section>

> **编者校注：**“低于 `p->sz`”不是充分的合法性条件；guard page、原有只读映射等不能因此自动获得可写物理页。课堂随后明确承认演示省略了必要检查。

## 顺着 echo hi 找到出错的 store

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　现场第一步：删掉立即分配，观察真实异常

接下来动手改代码。这是本讲主要的现场编程部分，也对应 lazy 实验的起步工作。另一位同学追问：内存不足时为什么不直接向应用返回“请稍后再试”的错误？Frans 先保留这个问题：演示与实验先终止进程，完整内核可能更复杂，但完全找不到任何内存时，仍可能只能终止某个进程。

<section class="lecture-slide rag-ppt" id="s1334" aria-labelledby="s1334-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1334-original" title="现场改码 22:14 · 先保存旧大小，再进入原有 growproc"><img src="assets/screen.local/s081-08-s1334.webp" width="430" height="303" alt="现场改码 22:14：addr = myproc()-&gt;sz 取出准备返回的地址。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1334" title="从 22:14 打开原片（新标签页，原站可能有声音）" aria-label="从 22:14 打开原片（新标签页，原站可能有声音）"><time>22:14</time></a></div></header>
<div>
<h4 id="s1334-title">先保存旧大小，再进入原有 growproc</h4>
<p><code>addr = myproc()-&gt;sz</code> 取出准备返回的地址。其后 <code>growproc(n)</code> 在正增长时进入 <code>uvmalloc</code>，负数时进入 <code>uvmdealloc</code>。要观察延迟分配的后果，讲者先要绕开这里的共同入口。</p>
</div>
</div>
</div>
</section>

他修改 `sys_sbrk`，不再调用原来的增长分配逻辑，改为只增加进程的大小字段；暂不处理负数收缩。第一稿直接用 `p` 写回大小，忘了这里没有名叫 `p` 的进程指针。

<section class="lecture-slide rag-ppt" id="s1380" aria-labelledby="s1380-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1380-original" title="现场改码 23:00 · 删掉分配路径，却借用了一个不存在的 p"><img src="assets/screen.local/s081-08-s1380.webp" width="442" height="332" alt="现场改码 23:00：红色注释里的旧调用已停用，新增的是 p-&gt;sz = p-&gt;sz + n。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）" aria-label="从 23:00 打开原片（新标签页，原站可能有声音）"><time>23:00</time></a></div></header>
<div>
<h4 id="s1380-title">删掉分配路径，却借用了一个不存在的 p</h4>
<p>红色注释里的旧调用已停用，新增的是 <code>p-&gt;sz = p-&gt;sz + n</code>。看函数开头，只声明了 <code>addr</code> 和 <code>n</code>，这里没有名为 <code>p</code> 的局部变量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1395" aria-labelledby="s1395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1395-original" title="终端演示 23:15 · 这是宿主机编译错误，还没轮到缺页"><img src="assets/screen.local/s081-08-s1395.webp" width="956" height="482" alt="终端演示 23:15：左侧显示 lazy 分支，已有 sysproc.c、trap.c、vm.c 的本地修改。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1395" title="从 23:15 打开原片（新标签页，原站可能有声音）" aria-label="从 23:15 打开原片（新标签页，原站可能有声音）"><time>23:15</time></a></div></header>
<div>
<h4 id="s1395-title">这是宿主机编译错误，还没轮到缺页</h4>
<p>左侧显示 <code>lazy</code> 分支，已有 <code>sysproc.c</code>、<code>trap.c</code>、<code>vm.c</code> 的本地修改。<code>sysproc.c:50:3</code> 的 <code>p undeclared</code> 是 C 编译器的诊断；真正的 xv6 异常要等启动后才会出现。</p>
</div>
</div>
</div>
</section>

编译器指出这一点后，他把等号两侧都改成 `myproc()->sz`。两个 `myproc()` 取到的是同一个当前进程，改完再编译、启动。

<section class="lecture-slide rag-ppt" id="s1417" aria-labelledby="s1417-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1417-original" title="现场改码 23:37 · 保留返回值，绕开物理分配"><img src="assets/screen.local/s081-08-s1417.webp" width="452" height="332" alt="现场改码 23:37：赋值两侧都直接调用 myproc()，原 growproc 分支仍是注释。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1417" title="从 23:37 打开原片（新标签页，原站可能有声音）" aria-label="从 23:37 打开原片（新标签页，原站可能有声音）"><time>23:37</time></a></div></header>
<div>
<h4 id="s1417-title">保留返回值，绕开物理分配</h4>
<p>赋值两侧都直接调用 <code>myproc()</code>，原 <code>growproc</code> 分支仍是注释。先记录 <code>addr</code> 再更新 <code>sz</code>，最后返回的是旧界；若把两步倒过来，分配器第一次写入就会从新区间之外开始。</p>
</div>
</div>
</div>
</section>

系统可以引导，shell 也出现了。但输入 `echo hi` 就出问题。这并不奇怪：shell 为解析、执行命令会使用动态内存，用户态 `malloc` 会调用 `sbrk`；现在 `sbrk` 虽然返回了地址，却没有分配它背后的物理页。

屏幕显示异常原因、PID、故障 PC 和故障虚拟地址。Frans 先指出原因值为 15，也就是刚才表里的 store page fault。后面会利用其余两个地址，定位究竟是哪一次写入触发了故障。

<section class="lecture-slide rag-ppt" id="s1438" aria-labelledby="s1438-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1438-original" title="终端演示 23:58 · 第一轮：echo hi 后同时出现异常和 panic"><img src="assets/screen.local/s081-08-s1438.webp" width="649" height="211" alt="终端演示 23:58：先看 usertrap()：反白的 0x…0f 是十进制 15，PID 为 3。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1438" title="从 23:58 打开原片（新标签页，原站可能有声音）" aria-label="从 23:58 打开原片（新标签页，原站可能有声音）"><time>23:58</time></a></div></header>
<div>
<h4 id="s1438-title">第一轮：echo hi 后同时出现异常和 panic</h4>
<p>先看 <code>usertrap()</code>：反白的 <code>0x…0f</code> 是十进制 15，PID 为 3。下一行留下 <code>sepc</code>、<code>stval</code>。最后的 <code>uvmunmap: not mapped</code> 来自随后的回收路径，不是这次 store 的异常编号。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 同一屏底部已经有一次 `uvmunmap` panic。先把两件事分开：用户写入失败后，未改的 `usertrap` 标记进程应退出；随后按旧假设清理地址空间，又会在空洞处失败。稍后接住写缺页，只能解决前一个问题。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　用 sepc 与 stval 定位 malloc 的写入

输出中的进程号是 3。这里应当查 shell 的代码，而不是先去查 `echo` 的实现。`sepc` 为 `0x12a4`，`stval` 为 `0x4008`。前者告诉我们该去反汇编里找哪条指令，后者告诉我们那条指令试图访问哪里。

<section class="lecture-slide rag-ppt" id="s1490" aria-labelledby="s1490-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1490-original" title="shell 反汇编 24:50 · 拿 0x12a4 查指令，不是拿 0x4008 查"><img src="assets/screen.local/s081-08-s1490.webp" width="782" height="133" alt="shell 反汇编 24:50：在左列找到 12a4，同一行是 sw s6,8(a0)，上面紧贴 hp-&gt;s.size = nu。" /></figure>
<div><span>shell 反汇编</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1490" title="从 24:50 打开原片（新标签页，原站可能有声音）" aria-label="从 24:50 打开原片（新标签页，原站可能有声音）"><time>24:50</time></a></div></header>
<div>
<h4 id="s1490-title">拿 0x12a4 查指令，不是拿 0x4008 查</h4>
<p>在左列找到 <code>12a4</code>，同一行是 <code>sw s6,8(a0)</code>，上面紧贴 <code>hp-&gt;s.size = nu</code>。这里把一个 32 位值写到基址加 8 的地方；由 <code>stval</code> 反推，基址为 <code>0x4008 − 8 = 0x4000</code>。</p>
</div>
</div>
</div>
</section>

Makefile 已生成 shell 的反汇编 `sh.asm`。定位 `0x12a4`，确实看到 store 指令。向前看，它属于 `malloc` 所用分配器的实现：`morecore` 从 `sbrk` 取得新内存后，需要写入分配块头部，初始化用户态空闲链表的信息。

<section class="lecture-slide rag-ppt" id="s1500" aria-labelledby="s1500-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1500-original" title="shell 反汇编 25:00 · 向前找这一批空间从哪儿来"><img src="assets/screen.local/s081-08-s1500.webp" width="789" height="133" alt="shell 反汇编 25:00：源行是 p = sbrk(nu * sizeof(Header))。" /></figure>
<div><span>shell 反汇编</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）" aria-label="从 25:00 打开原片（新标签页，原站可能有声音）"><time>25:00</time></a></div></header>
<div>
<h4 id="s1500-title">向前找这一批空间从哪儿来</h4>
<p>源行是 <code>p = sbrk(nu * sizeof(Header))</code>。下面 <code>slliw …,0x4</code> 左移四位，正好把以 16 字节块头为单位的数量换成字节数。不要把分配器的 4096 个单位误读成只向内核申请一页。</p>
</div>
</div>
</div>
</section>

> **编者对照：** `lazy` 起始分支的 `user/sh.c` 先 `fork1()`，由子进程执行 `runcmd(parsecmd(buf))`。解析普通命令要用 `execcmd()` 分配结构，尚未 `exec` 成 `echo`。因此即使输入的是 `echo hi`，故障现场仍可落在 shell 使用的分配器中。录课的指令地址只适用于这次编译，应以自己那一版的 `sh.asm` 为准。

这就把整个现象串起来了：申请得到的地址是 `0x4000` 一带，写入块头中的大小字段时使用偏移 8，于是访问 `0x4008`。4096 字节一页，`0x4000` 是零起编号的第 4 页起点，也就是顺序上的第五页；访问地址是该页开头后八字节。

<section class="lecture-slide rag-ppt" id="s1518" aria-labelledby="s1518-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1518-original" title="shell 反汇编 25:18 · 分割空闲块时还有一次相似的写入"><img src="assets/screen.local/s081-08-s1518.webp" width="785" height="221" alt="shell 反汇编 25:18：先减小 p-&gt;s.size，再做 p += p-&gt;s.size，指针就移到剩余空间末端。" /></figure>
<div><span>shell 反汇编</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1518" title="从 25:18 打开原片（新标签页，原站可能有声音）" aria-label="从 25:18 打开原片（新标签页，原站可能有声音）"><time>25:18</time></a></div></header>
<div>
<h4 id="s1518-title">分割空闲块时还有一次相似的写入</h4>
<p>先减小 <code>p-&gt;s.size</code>，再做 <code>p += p-&gt;s.size</code>，指针就移到剩余空间末端。<code>0x127a</code> 又有一条 <code>sw</code> 写偏移 8，这次基址是 <code>a5</code>。这是稍后解释第二个故障地址的一条线索。</p>
</div>
</div>
</div>
</section>

Frans 随后打开 `trap.c` 的 `usertrap`。现有分支先判断系统调用，再判断设备中断，其余情况就打印这些信息并终止进程。我们要增加一个新的分支，接住能够修复的缺页异常。

<section class="lecture-slide rag-ppt" id="s1608" aria-labelledby="s1608-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1608-original" title="现场改码 26:48 · 先存 sepc，只有 ecall 分支把它加四"><img src="assets/screen.local/s081-08-s1608.webp" width="849" height="541" alt="现场改码 26:48：顶部的 r_sepc() 先保存现场。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1608" title="从 26:48 打开原片（新标签页，原站可能有声音）" aria-label="从 26:48 打开原片（新标签页，原站可能有声音）"><time>26:48</time></a></div></header>
<div>
<h4 id="s1608-title">先存 sepc，只有 ecall 分支把它加四</h4>
<p>顶部的 <code>r_sepc()</code> 先保存现场。原因码为 8 才执行 <code>epc += 4</code>；设备分支也不接住这次缺页，所以最终走到屏幕下方两行 <code>printf</code> 和 <code>p-&gt;killed = 1</code>。</p>
</div>
</div>
</div>
</section>

## 补上一页，为什么还会在回收时 panic？

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　在 usertrap 中补页，并向下对齐地址

应该在新增分支里做什么？学生建议先检查 `stval` 是否低于 `p->sz`，满足条件后再分配内存。Frans 认可这个方向，但说明现场要简化处理，完整实验需要补足边界。

<section class="lecture-slide rag-ppt" id="s1680" aria-labelledby="s1680-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1680-original" title="现场改码 28:00 · 学生说先看地址，屏幕却先空出一个分支"><img src="assets/screen.local/s081-08-s1680.webp" width="838" height="264" alt="现场改码 28:00：光标在 r_scause() == 15 下面。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）" aria-label="从 28:00 打开原片（新标签页，原站可能有声音）"><time>28:00</time></a></div></header>
<div>
<h4 id="s1680-title">学生说先看地址，屏幕却先空出一个分支</h4>
<p>光标在 <code>r_scause() == 15</code> 下面。这个条件最多说明发生了写缺页，没说地址在不在堆里，也接不到读缺页 13。图中分支仍在编辑，前后的 <code>else</code> 尚未整理好。</p>
</div>
</div>
</div>
</section>

演示先只接住 `r_scause() == 15`。取 `r_stval()` 作为故障地址，打印它以便调试；调用 `kalloc` 分配物理页，失败就标记进程应被终止。成功则用 `memset` 把整页清零，计算对应的页起点，再调用 `mappages` 建立用户可读可写映射。

<section class="lecture-slide rag-ppt" id="s1706" aria-labelledby="s1706-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1706-original" title="现场改码 28:26 · 先看讲者备在注释里的补页片段"><img src="assets/screen.local/s081-08-s1706.webp" width="836" height="388" alt="现场改码 28:26：这段红字还在 /* 注释里。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1706" title="从 28:26 打开原片（新标签页，原站可能有声音）" aria-label="从 28:26 打开原片（新标签页，原站可能有声音）"><time>28:26</time></a></div></header>
<div>
<h4 id="s1706-title">先看讲者备在注释里的补页片段</h4>
<p>这段红字还在 <code>/*</code> 注释里。<code>va</code> 从 <code>r_stval()</code> 取出，<code>ka</code> 则来自 <code>kalloc()</code>；两者分别回答“要补哪儿”和“拿什么补”。取不到物理页时，程序走的是终止路径。</p>
</div>
</div>
</div>
</section>

特别要注意对齐：故障地址是 `0x4008`，但不能把“一个整页”映射到这个带八字节偏移的位置。应使用 `PGROUNDDOWN` 得到 `0x4000`，让虚拟页起点对应新物理页起点。以后访问 `0x4008`，硬件自然把页内偏移 8 加到新物理页上。

<section class="lecture-slide rag-ppt" id="s1740" aria-labelledby="s1740-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1740-original" title="现场改码 29:00 · 把 0x4008 向下对齐后，只接上一页"><img src="assets/screen.local/s081-08-s1740.webp" width="851" height="401" alt="现场改码 29:00：从 memset 读到 PGROUNDDOWN：物理页先清零，虚拟页从 0x4000 开始。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）" aria-label="从 29:00 打开原片（新标签页，原站可能有声音）"><time>29:00</time></a></div></header>
<div>
<h4 id="s1740-title">把 0x4008 向下对齐后，只接上一页</h4>
<p>从 <code>memset</code> 读到 <code>PGROUNDDOWN</code>：物理页先清零，虚拟页从 <code>0x4000</code> 开始。<code>mappages</code> 的大小是一页，权限为 W、U、R，失败要还掉刚拿的页。上面仍有多余的 <code>else</code>，不是可直接编译的版本。</p>
</div>
</div>
</div>
</section>

现场重新编译时又出现括号问题，学生指出 `else` 附近缺少开括号。

<section class="lecture-slide rag-ppt" id="s1797" aria-labelledby="s1797-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1797-original" title="现场改码 29:57 · 留意原来打印异常的 else"><img src="assets/screen.local/s081-08-s1797.webp" width="862" height="206" alt="现场改码 29:57：新分支末尾收了两层右花括号，后面的 else 却没有配套的左花括号。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1797" title="从 29:57 打开原片（新标签页，原站可能有声音）" aria-label="从 29:57 打开原片（新标签页，原站可能有声音）"><time>29:57</time></a></div></header>
<div>
<h4 id="s1797-title">留意原来打印异常的 else</h4>
<p>新分支末尾收了两层右花括号，后面的 <code>else</code> 却没有配套的左花括号。若把它只和第一句 <code>printf</code> 连起来，第二句打印和设置 <code>killed</code> 就不再同属那条错误路径。</p>
</div>
</div>
</div>
</section>

**跨到下一分钟的追问：** Frans 先看了补页分支内部，觉得那里已有括号。学生再把位置说清楚：是最下面接 `printf`、报告意外异常的那个 `else`。讲者道谢，修好后再运行。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　补页成功，却在解除映射时遇到旧假设

<section class="lecture-slide rag-ppt" id="s1812" aria-labelledby="s1812-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1812-original" title="终端演示 30:12 · 为什么编译器突然对 usertrapret 也有意见？"><img src="assets/screen.local/s081-08-s1812.webp" width="957" height="464" alt="终端演示 30:12：先看上面的 At top level：编译器认为后面的 if 已在函数外。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1812" title="从 30:12 打开原片（新标签页，原站可能有声音）" aria-label="从 30:12 打开原片（新标签页，原站可能有声音）"><time>30:12</time></a></div></header>
<div>
<h4 id="s1812-title">为什么编译器突然对 usertrapret 也有意见？</h4>
<p>先看上面的 <code>At top level</code>：编译器认为后面的 <code>if</code> 已在函数外。接着它连 <code>usertrapret()</code> 的类型也报错。这里要先回头检查前一段括号，不必去改函数声明。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1832" aria-labelledby="s1832-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1832-original" title="现场改码 30:32 · 补好左花括号，让三条报错语句重新归组"><img src="assets/screen.local/s081-08-s1832.webp" width="854" height="239" alt="现场改码 30:32：光标停在最后的 else { 后面。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1832" title="从 30:32 打开原片（新标签页，原站可能有声音）" aria-label="从 30:32 打开原片（新标签页，原站可能有声音）"><time>30:32</time></a></div></header>
<div>
<h4 id="s1832-title">补好左花括号，让三条报错语句重新归组</h4>
<p>光标停在最后的 <code>else {</code> 后面。正常补页以后应绕开两句 <code>printf</code> 和 <code>p-&gt;killed = 1</code>；只有无法处理的异常才进这个分支。上面的 <code>kfree</code> 则专门处理装映射失败的情况。</p>
</div>
</div>
</div>
</section>

再次运行 `echo hi`，这次能看到两次缺页打印，说明新分支已经处理了第一次访问，程序确实向前走了。但系统仍然 panic：`uvmunmap` 抱怨要解除映射的页根本没有映射。

<section class="lecture-slide rag-ppt" id="s1848" aria-labelledby="s1848-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1848-original" title="终端演示 30:48 · 第二轮：第一条写指令已经不再原地打转"><img src="assets/screen.local/s081-08-s1848.webp" width="431" height="169" alt="终端演示 30:48：page fault 先报 0x4008，再报 0x13f48。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1848" title="从 30:48 打开原片（新标签页，原站可能有声音）" aria-label="从 30:48 打开原片（新标签页，原站可能有声音）"><time>30:48</time></a></div></header>
<div>
<h4 id="s1848-title">第二轮：第一条写指令已经不再原地打转</h4>
<p><code>page fault</code> 先报 <code>0x4008</code>，再报 <code>0x13f48</code>。如果第一条写始终失败，应该反复看到相同地址；现在已触及另一页。真正拦住程序的是最后的 <code>uvmunmap: not mapped</code>。</p>
</div>
</div>
</div>
</section>

Frans 请大家解释。学生答出：那可能是已经惰性申请、却还没有实际使用的内存。是的，`sbrk` 增加了地址空间上界，并不保证范围内每一页都有物理内存。回收整个地址空间时，遇见这样的洞现在是合法的。

<section class="lecture-slide rag-ppt" id="s1889" aria-labelledby="s1889-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1889-original" title="现场改码 31:29 · 用报错原文找出循环中哪条假设失效"><img src="assets/screen.local/s081-08-s1889.webp" width="797" height="423" alt="现场改码 31:29：函数头的注释要求所有映射都存在。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1889" title="从 31:29 打开原片（新标签页，原站可能有声音）" aria-label="从 31:29 打开原片（新标签页，原站可能有声音）"><time>31:29</time></a></div></header>
<div>
<h4 id="s1889-title">用报错原文找出循环中哪条假设失效</h4>
<p>函数头的注释要求所有映射都存在。循环里先查 <code>walk</code> 能否找到槽，再看槽中 <code>PTE_V</code>，最后才问是不是叶子。原片打印的是第二条检查的 <code>not mapped</code>，不是第一条 <code>walk</code>。</p>
</div>
</div>
</div>
</section>

因此，在这次演示遇到的 `PTE_V` 未设置情形，不应再 panic，而应 `continue`，跳到下一页。没有物理页，就没有可释放的对象。修改后再输入 `echo hi`，输出两次缺页信息、`hi`，然后回到 shell 提示符。

<section class="lecture-slide rag-ppt" id="s1924" aria-labelledby="s1924-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1924-original" title="现场改码 32:04 · continue 要跳过的正是下方 kfree"><img src="assets/screen.local/s081-08-s1924.webp" width="647" height="323" alt="现场改码 32:04：这次把 V=0 分支改成了 continue，循环仍会去查下一页。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1924" title="从 32:04 打开原片（新标签页，原站可能有声音）" aria-label="从 32:04 打开原片（新标签页，原站可能有声音）"><time>32:04</time></a></div></header>
<div>
<h4 id="s1924-title">continue 要跳过的正是下方 kfree</h4>
<p>这次把 <code>V=0</code> 分支改成了 <code>continue</code>，循环仍会去查下一页。若直接顺着执行下去，<code>PTE2PA</code> 和 <code>kfree</code> 就会用上并不存在的映射。上面针对 <code>walk</code> 失败的 panic 仍在。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1950" aria-labelledby="s1950-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1950-original" title="终端演示 32:30 · 第三轮：两次缺页没少，hi 和提示符回来了"><img src="assets/screen.local/s081-08-s1950.webp" width="435" height="169" alt="终端演示 32:30：和上一轮逐行比：0x4008、0x13f48 都还在，结尾却换成 hi 和 $。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1950" title="从 32:30 打开原片（新标签页，原站可能有声音）" aria-label="从 32:30 打开原片（新标签页，原站可能有声音）"><time>32:30</time></a></div></header>
<div>
<h4 id="s1950-title">第三轮：两次缺页没少，hi 和提示符回来了</h4>
<p>和上一轮逐行比：<code>0x4008</code>、<code>0x13f48</code> 都还在，结尾却换成 <code>hi</code> 和 <code>$</code>。修好的是允许空洞的回收路径；正常的按需分配仍然需要那两次异常。</p>
</div>
</div>
</div>
</section>

一位学生仍不明白为什么可以跳过。Frans 再解释一次：这段虚拟地址确实属于申请范围，但从来没有访问过，因此没有分配物理页；若继续进入普通释放逻辑，反而会把不存在的物理页当成真实对象处理。

> **编者推算：为什么第二次已经到了 `0x13f48`？** 对照 2020 `lazy` 的 `user/umalloc.c` 和 `user/sh.c`：在 RV64 上，`Header` 占 16 字节。`morecore` 一次至少要 4096 个 Header，正好 64 KiB。从本轮的 `0x4000` 起算，末端是 `0x14000`。普通命令的 `execcmd` 含一个 `int`、对齐填充和两组各十个指针，合计 168 字节。向上取整要 11 个单位，加上自己的块头共 12 个。分配器从高端切下这块，头部在 `0x14000 − 12 × 16 = 0x13f40`，再加大小字段的偏移 8，恰是 `0x13f48`。这是与实拍吻合的源码推算；第二轮只打印了地址，没有打印第二次的 PC。

> 同一笔申请跨 16 页，两个地址却只碰了头尾两页。即使这两页都补好了，回收时仍会走过中间 14 个没用过的页。这正是 `uvmunmap` 要能识别空洞的理由。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　修改的是内核不变量，不是随意删除 panic

另一个问题更进一步：原来的 panic 肯定有理由，是否应该保留一个严格版本，再写一个不 panic 的版本？

Frans 从设计不变量回答。未修改的 xv6 采用立即分配，因此在它管理的这段用户地址范围里，不应该出现“有地址但没有映射”的情况；panic 用来发现违反该假设的 bug。引入惰性分配后，合法状态集合改变了，这个不变量不再成立，所以相关代码也必须改变。

到这里，只能说有一个最小的 lazy allocation 演示运行起来了，绝不能说实验已经完成。Frans 明确指出，自己还没有加入前面说过的地址上界检查。再问还有什么问题，学生指出 `sbrk` 参数是有符号整数，可以为负，意味着地址空间收缩；这个路径也要正确处理。

<section class="lecture-slide rag-ppt" id="s2079" aria-labelledby="s2079-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2079-original" title="终端演示 34:39 · 演示到这里停下，没有接着跑完整测试"><img src="assets/screen.local/s081-08-s2079.webp" width="702" height="166" alt="终端演示 34:39：hi 下面从 xv6 提示符转到 QEMU monitor，再以 quit 回到宿主机的 lazy 分支。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2079" title="从 34:39 打开原片（新标签页，原站可能有声音）" aria-label="从 34:39 打开原片（新标签页，原站可能有声音）"><time>34:39</time></a></div></header>
<div>
<h4 id="s2079-title">演示到这里停下，没有接着跑完整测试</h4>
<p><code>hi</code> 下面从 xv6 提示符转到 QEMU monitor，再以 <code>quit</code> 回到宿主机的 <code>lazy</code> 分支。只凭这条命令成功，不能推出父子进程、堆收缩和内存耗尽都已处理。</p>
</div>
</div>
</div>
</section>

更普遍地说，整个内核有许多地方会检查或遍历同一份页表。改变它允许存在的状态，就需要重新审视所有这些使用点。实验会通过 `usertests` 暴露其他情形；演示只是三部分任务之一，旨在帮大家开始。

> **编者说明：** 本页记录的是原片的运行结果，本站没有运行 xv6 或实验测试。2020 `lazy` 起始分支的 `lazytests.c` 还会稀疏触碰大区间、在 `fork` 后收缩再访问、耗尽内存；`vm.c` 中 `uvmcopy` 原本也要求每页都已映射。完整要求与思路分别见 [lazy 实验说明](#/c/mit-6.s081-2020/lab/lazy?v=zh)和[实验指导](#/c/mit-6.s081-2020/lab/lazy?v=guide)。

## 许多零页先共用一页

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　为什么很多页一开始只需要全零？

接下来换一种很常见、也比较直接的技巧：**zero fill on demand，按需零填充**。

Frans 从可执行程序的布局说起。Text 保存指令，data 保存有初始内容的数据；此外还有 BSS，用来描述启动时应当为零的全局或静态存储。例如在 C 文件顶层声明一个很大的全局矩阵，它的初始值都是零。

没有必要把这个大矩阵的每一个零字节都写进可执行文件。文件只需记录：这个区域需要多大，并且初始内容应当为零。这样可以节省文件本身的空间。

<section class="lecture-slide rag-ppt" id="s2304" aria-labelledby="s2304-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2304-original" title="课堂板书 38:24 · 有初值的数据和一大片零，文件需要保存什么？"><img src="assets/screen.local/s081-08-s2304.webp" width="592" height="626" alt="课堂板书 38:24：右边从下向上写 T、D、BSS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2304" title="从 38:24 打开原片（新标签页，原站可能有声音）" aria-label="从 38:24 打开原片（新标签页，原站可能有声音）"><time>38:24</time></a></div></header>
<div>
<h4 id="s2304-title">有初值的数据和一大片零，文件需要保存什么？</h4>
<p>右边从下向上写 T、D、BSS。D 的箭头指明已有初值，BSS 旁边标了零。装载器必须让程序读到这些零，却不必从文件中逐个读出同样多的零字节。</p>
</div>
</div>
</div>
</section>

普通的立即装载方案在 `exec` 时为这块区域分配物理内存并清零。问题是，这可能涉及许多页，而应用实际只使用其中很小一部分。与前面的堆预留类似，程序往往按最大情况声明大数组。

如果所有这些页此刻表达的内容都是一样的——整页零——能否让它们暂时共享同一份物理内容？Frans 画出虚拟地址空间和物理内存，准备利用页表里的间接映射实现这个想法。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　共享一个只读零页，写入时才分开

做法是只分配一个物理页，把它清零，再把所有需要初始零内容的虚拟页映射到这个物理页。这可以大幅减少启动时的内存使用。

但是权限必须仔细设置：这些映射只能读，不能直接写。所有映射都依赖那个物理页仍是全零；只要允许某一个地址修改它，其余本不相干的变量就会一起改变。

<section class="lecture-slide rag-ppt" id="s2389" aria-labelledby="s2389-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2389-original" title="课堂板书 39:49 · 许多 R 箭头，落在唯一的零页上"><img src="assets/screen.local/s081-08-s2389.webp" width="1060" height="675" alt="课堂板书 39:49：看左边 VA 的 BSS，有多个不同页号；中间 PA 只有一格标零。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2389" title="从 39:49 打开原片（新标签页，原站可能有声音）" aria-label="从 39:49 打开原片（新标签页，原站可能有声音）"><time>39:49</time></a></div></header>
<div>
<h4 id="s2389-title">许多 R 箭头，落在唯一的零页上</h4>
<p>看左边 VA 的 BSS，有多个不同页号；中间 PA 只有一格标零。所有连线汇到这里，读什么位置都能得到零。若连线可写，一次 store 就会改变多个虚拟页看到的内容。</p>
</div>
</div>
</div>
</section>

当应用第一次向其中某个虚拟页写值时，store 会因为没有写权限而触发缺页异常。Frans 问应该怎么办，学生提出：新分配一个页，填零，再执行原指令。

具体而言，内核为这一次写入所在的虚拟页分配独立物理页，保持其初始内容为零，改掉这一项 PTE，让它指向新页并允许读写，然后返回重试 store。其他虚拟页继续指向共享零页，不受影响。

<section class="lecture-slide rag-ppt" id="s2505" aria-labelledby="s2505-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2505-original" title="课堂板书 41:45 · 只有那条改写的映射获得 RW"><img src="assets/screen.local/s081-08-s2505.webp" width="1086" height="826" alt="课堂板书 41:45：上方那条线转向新页，并标了 RW；其余线仍通往原来的共享零页。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="s2505-title">只有那条改写的映射获得 RW</h4>
<p>上方那条线转向新页，并标了 <code>RW</code>；其余线仍通往原来的共享零页。下方的 <code>update pte</code> 和 <code>restart instruction</code> 有先后，不能只拷贝内容就直接返回。</p>
</div>
</div>
</div>
</section>

这不是把整个 BSS 一次性展开，也不是把共享零页改成可写；真正分开的只有正在被修改的那一页。Frans 接着请大家判断，这个优化为什么有价值。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　少分配与快启动，交换的是首次写入的成本

学生首先指出节省内存：大数组可能只是预留了容量，并没有全部使用。Frans 补充第二点，`exec` 做的工作更少，程序可以更快开始运行，交互体验也可能更好。建立多个 PTE 仍要做，但不用立即为每个区域分配、清零单独的物理页。

学生追问，写入不是会变慢吗？每次都要缺页怎么办？Frans 承认，这是把一部分成本推迟到后面，并且额外引入了异常开销；收益部分来自那些始终没有写入的页。

不过异常的粒度是页，不是每个字节。一页是 **4096 字节**，某页第一次写入时分开，此后这页上的普通写入就可以直接执行，不需要每个零字节都触发一次异常。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开写入前后合在一起的零页图</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 按页付费，不是按字节付费"><img src="assets/slides.local/s081-08-p06.webp" width="1800" height="1013" alt="课表板书 p.6：对照右边 BSS 的零初值与左边分叉后的两张物理页。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">按页付费，不是按字节付费</h4>
<p>对照右边 BSS 的零初值与左边分叉后的两张物理页。若一个数组包含 100 个整零页而只写了其中两页，简单模型里只需两张私有数据页和一张共享零页，另计页表成本。</p>
</div>
</div>
</div>
</section>

那么一次缺页比一次 store 贵多少？学生说，store 主要是一次内存访问，而缺页要进入内核。Frans 让大家回忆 trap 入口：光保存与恢复寄存器就涉及很多 load/store，还有权限切换和处理逻辑。他与学生用“上百条量级”的口头估计强调差距，并没有给出精确指令计数或性能测试。

结论不是“按需一定更快”，而是它用首次访问的额外成本，换取未访问部分的工作节省和更短的前期等待。接下来会看到一个通常更有吸引力的例子：fork 后立刻 exec。

## 让 fork 只复制真正写过的页

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　fork 后 exec：刚复制的内存马上被丢弃

写时复制 fork，简称 **COW fork**，也将成为实验题。动机此前已经出现过多次：shell 为执行命令先 fork，得到父进程与子进程；子进程执行少量指令后便调用 `exec`，装入例如 echo 这样的新程序。

<section class="lecture-slide rag-ppt" id="s2805" aria-labelledby="s2805-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2805-original" title="课堂板书 46:45 · 看子进程何时就要换掉刚得到的内存"><img src="assets/screen.local/s081-08-s2805.webp" width="619" height="491" alt="课堂板书 46:45：右支标 C，沿着它从 fork 到 exec()、echo。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2805" title="从 46:45 打开原片（新标签页，原站可能有声音）" aria-label="从 46:45 打开原片（新标签页，原站可能有声音）"><time>46:45</time></a></div></header>
<div>
<h4 id="s2805-title">看子进程何时就要换掉刚得到的内存</h4>
<p>右支标 C，沿着它从 <code>fork</code> 到 <code>exec()</code>、<code>echo</code>。如果几乎马上就换映像，现在整份复制 shell，稍后又全部丢弃，代价已经付了，数据却未必用过。</p>
</div>
</div>
</div>
</section>

基础 xv6 的 fork 会完整复制父进程内存。假设 shell 有四页，子进程就再分配四页，并把每页内容都拷贝一遍。然后 `exec` 很快又把这套地址空间释放，改为装载 echo。

这种情况下，许多复制工作从应用的角度看完全没有价值。子进程根本没来得及读写那些复制来的内容，就已经换成另一个程序。

Frans 在图上分别画父、子的虚拟地址空间和中间的物理页。优化思路是不立即为子进程创建第二套物理副本，而只建立子进程自己的页表，让它暂时指向父进程已有的那些物理页。

这里省掉的是物理页的复制，不是父子各自的地址空间。接下来还必须保证 fork 的隔离语义：其中一方修改自己的变量，另一方不能看到这种修改。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　只读共享到第一次写入，然后复制一个页

<section class="lecture-slide rag-ppt" id="s2895" aria-labelledby="s2895-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2895-original" title="课堂板书 48:15 · 两个虚拟地址空间，先共用中间那一组物理页"><img src="assets/screen.local/s081-08-s2895.webp" width="912" height="771" alt="课堂板书 48:15：左侧上框 P、下框 C 各有自己的槽。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2895" title="从 48:15 打开原片（新标签页，原站可能有声音）" aria-label="从 48:15 打开原片（新标签页，原站可能有声音）"><time>48:15</time></a></div></header>
<div>
<h4 id="s2895-title">两个虚拟地址空间，先共用中间那一组物理页</h4>
<p>左侧上框 P、下框 C 各有自己的槽。逐一沿水平线与斜线追到 PA，能看到对应项目前落在同一批页上。下一步还必须防止一方把另一方的内容写坏。</p>
</div>
</div>
</div>
</section>

为了保持隔离，父子双方的相关映射都改为只读。不能只改子进程：父进程如果还可以直接写，同样会影响子进程看到的内容。

<section class="lecture-slide rag-ppt" id="s2927" aria-labelledby="s2927-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2927-original" title="课堂板书 48:47 · 父进程也得放弃原来的直接写权限"><img src="assets/screen.local/s081-08-s2927.webp" width="931" height="754" alt="课堂板书 48:47：新写的 R 同时出现在上面的水平线和下面的斜线上。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2927" title="从 48:47 打开原片（新标签页，原站可能有声音）" aria-label="从 48:47 打开原片（新标签页，原站可能有声音）"><time>48:47</time></a></div></header>
<div>
<h4 id="s2927-title">父进程也得放弃原来的直接写权限</h4>
<p>新写的 <code>R</code> 同时出现在上面的水平线和下面的斜线上。只把子进程改为只读还不够；父进程若先写，子进程应当继续看到 fork 当时的旧值。</p>
</div>
</div>
</div>
</section>

之后父或子写一个共享页，都会触发 store page fault。假设本次是子进程写：内核分配新页，把旧页的完整内容复制过去，将子进程这个虚拟页改成指向新页、允许读写，再返回用户态重试原 store。现在写入只影响子进程的副本。

在课堂只画父子两个使用者的简化图里，旧物理页只剩父进程使用，因此也可以恢复父进程对应页的写权限。这样，从两个只读映射共享一页，变成两个进程各有自己的可写页。

<section class="lecture-slide rag-ppt" id="s2990" aria-labelledby="s2990-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2990-original" title="课堂板书 49:50 · 找出唯一改道的斜线，再数剩下的共享页"><img src="assets/screen.local/s081-08-s2990.webp" width="955" height="770" alt="课堂板书 49:50：中间弯箭头表示复制旧内容，子进程的一条映射改指向新页。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=2990" title="从 49:50 打开原片（新标签页，原站可能有声音）" aria-label="从 49:50 打开原片（新标签页，原站可能有声音）"><time>49:50</time></a></div></header>
<div>
<h4 id="s2990-title">找出唯一改道的斜线，再数剩下的共享页</h4>
<p>中间弯箭头表示复制旧内容，子进程的一条映射改指向新页。两处 <code>RW</code> 只对应已经分开的那一对；其余线仍标 R。这里假设没有第三个进程再引用旧页。</p>
</div>
</div>
</div>
</section>

学生问，怎样找到父进程中对应的虚拟地址，是不是与孩子相同？Frans 回答，fork 复制的是地址空间布局，因此在这个例子里，父子对应页使用相同虚拟地址。再有学生问，没有普通父进程的初始进程，一开始应只读还是读写，还是等 fork 才改变权限？这涉及实现选择，下一段继续讨论。

> **编者校注：**“恢复父页写权限”依赖旧页不再被其他进程共享。多个孩子或多次 fork 时不能无条件这样做；一般实现依据物理页引用计数处理，课堂稍后会引入它。也不要求在每次子进程 fault 时都立即找到并修改父页表。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　复制有多贵？怎样区分 COW 与真正的只读页？

关于初始进程，Frans 强调实现有一定自由度：也可以让它走现有的只读与异常处理机制，不一定非得为第一个进程增加专门路径。这是设计讨论，而不是要求所有新页从诞生起都必须 COW。

学生又问，既然经常整页复制，硬件有没有“从页 A 复制到页 B”的特殊指令？Frans 举 x86 的内存区域复制指令作为例子；RISC-V 的普通实现仍使用读取和写入，性能好的实现会充分流水化，尽量接近内存带宽。

但本例最重要的优化恰恰是少复制：原本四页都复制，现在如果只写了一页，就只复制一页。于是既可能节省物理内存，也可能让 fork 更快完成。

接着有一个关键问题：异常处理程序怎样知道这次写只读页，是 COW 的“请帮我复制”，还是程序错误地修改了真正只读的内存？不能把所有只读页都变成可写，否则原来的保护语义就消失了。

Frans 回答，内核必须维护额外信息，标明哪些页属于 COW。RISC-V 的 PTE 里有此前没有详细讲过的两位，叫 **RSW，reserved for supervisor software**。它们留给内核软件使用，硬件不替内核规定含义。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　用软件位作标记，再用引用计数管理共享页

可以选择 RSW 中的一位，约定它表示 COW。fork 设置共享只读映射时，同时设置这个标记；缺页处理读到标记，就知道应当复制，而不是把它误判为普通非法写入。RSW 位于 PTE 的 bit 8–9，这里的“第 8 位”不是 accessed 位 `A`。

<section class="lecture-slide rag-ppt" id="s3254" aria-labelledby="s3254-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3254-original" title="课堂板书 54:14 · RSW 紧挨着 D，但含义由软件约定"><img src="assets/screen.local/s081-08-s3254.webp" width="998" height="351" alt="课堂板书 54:14：沿左下角手写 RSW 找到圈出的第 9、8 位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3254" title="从 54:14 打开原片（新标签页，原站可能有声音）" aria-label="从 54:14 打开原片（新标签页，原站可能有声音）"><time>54:14</time></a></div></header>
<div>
<h4 id="s3254-title">RSW 紧挨着 D，但含义由软件约定</h4>
<p>沿左下角手写 <code>RSW</code> 找到圈出的第 9、8 位。硬件按 W 判断能否执行 store，并不会把 RSW 自动解释成复制命令；是否进入 COW 分支是内核自己的决定。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3270" aria-labelledby="s3270-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3270-original" title="课堂板书 54:30 · 从保护异常回到用户态，最后一步还是重试"><img src="assets/screen.local/s081-08-s3270.webp" width="865" height="422" alt="课堂板书 54:30：右下角依次写着复制、重新映射、重试，箭头落到 userret()。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a></div></header>
<div>
<h4 id="s3270-title">从保护异常回到用户态，最后一步还是重试</h4>
<p>右下角依次写着复制、重新映射、重试，箭头落到 <code>userret()</code>。这里不是让内核代写某个字段：内核只需准备好私有页，把用户 PC 留在那条 store 上。</p>
</div>
</div>
</div>
</section>

还有一个需要修改的旧假设：基础 xv6 的普通用户物理页基本只属于一个进程；trampoline 是例外，但它不会按普通用户页的方式释放。引入 COW 后，同一物理页可能同时由多个地址空间引用。

如果父进程立即退出，能不能直接释放这些页？不能，因为子进程可能仍在使用。Frans 提到 `kfree` 会把页填上用于发现错误的字节；若仍被引用的页被这样处理，孩子看到的内容会被破坏，之后还可能被分配给其他用途。

<section class="lecture-slide rag-ppt" id="s3360" aria-labelledby="s3360-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3360-original" title="课堂板书 56:00 · 如果把 P 那一侧擦掉，C 还连着哪些页？"><img src="assets/screen.local/s081-08-s3360.webp" width="1013" height="775" alt="课堂板书 56:00：左侧新箭头指向父进程，黑点标出仍有引用的映射。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）" aria-label="从 56:00 打开原片（新标签页，原站可能有声音）"><time>56:00</time></a></div></header>
<div>
<h4 id="s3360-title">如果把 P 那一侧擦掉，C 还连着哪些页？</h4>
<p>左侧新箭头指向父进程，黑点标出仍有引用的映射。撤掉 P 的页表项并不等于中间的物理页就空闲了；要沿子进程留下的斜线再检查一遍。</p>
</div>
</div>
</div>
</section>

学生提出“没有孩子才释放”。Frans 把它推广成更准确的规则：**为每个物理页记录引用计数；撤销一个引用时减一，只有计数到零才真正释放**。这也适用于多个子进程，而不只是一对父子。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="课表板书 p.7 · 两类记录不可互换：COW 位和引用计数"><img src="assets/slides.local/s081-08-p07.webp" width="1800" height="1013" alt="课表板书 p.7：看右下 COW bit 和右上 ref count。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">两类记录不可互换：COW 位和引用计数</h4>
<p>看右下 <code>COW bit</code> 和右上 <code>ref count</code>。前者属于一条映射，回答写入时该不该复制；后者跟着物理页，回答少了这条映射后能不能回收。一次 fork 可以让很多 PTE 同时指到同一物理页。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　引用计数放哪里？从 COW 转向按需装载

学生问，为每一页存引用计数会不会太多？Frans 说，实验可以为每个 4096 字节的物理页维护一份计数，这样最简单。可以优化存储方式，但不必一开始就追求复杂方案。

再问能否用 PTE 剩余的两个软件位保存计数。Frans 认为这是一种设想，但位数太少，fork 几次就无法表示更多共享者，优化会受到很大限制。

另一位学生问，COW 标记是否一定要放在 PTE，不能在进程相关数据结构里记录地址区间吗？可以。内核可以维护地址空间区域的额外描述，说明某段地址是什么用途、采用什么处理方式；后面的实验会增加这样的元数据。RSW 是便利选择，不是唯一选择。

随后进入 **demand paging，按需分页**。先看 `exec`：基础 xv6 从可执行文件读取 text 和 data，并立即把它们放到物理内存、建立映射。与 lazy 和零页相同，可以再问一遍：为什么不等程序真的访问这些内容时再装入？

<section class="lecture-slide rag-ppt" id="s3589" aria-labelledby="s3589-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3589-original" title="课堂板书 59:49 · 再问一次：exec 为什么一定要马上读完？"><img src="assets/screen.local/s081-08-s3589.webp" width="646" height="572" alt="课堂板书 59:49：右边列出 text、data 和 eagerly。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3589" title="从 59:49 打开原片（新标签页，原站可能有声音）" aria-label="从 59:49 打开原片（新标签页，原站可能有声音）"><time>59:49</time></a></div></header>
<div>
<h4 id="s3589-title">再问一次：exec 为什么一定要马上读完？</h4>
<p>右边列出 text、data 和 <code>eagerly</code>。与堆的空白页不同，代码页已经有内容；如果决定晚点分配，内核必须记住从文件哪里取得这些字节。</p>
</div>
</div>
</div>
</section>

大型可执行文件可能包含当前运行根本不会执行的指令路径，数据段也可能远大于这次运行真正需要的部分。磁盘读取又是昂贵操作，所以推迟装载值得考虑。

## 从文件按需取指，内存满了再选页回收

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　第一条指令也可以通过缺页装入

按需 `exec` 先建立地址空间的逻辑描述，却不立即读入所有 text/data 页；相应 PTE 暂不置有效位。Frans 问：如此修改以后，第一次缺页发生在哪里？

学生想到初始化代码的装载。Frans 澄清，这次恰恰是在省去立即装载；当真正返回用户空间、准备取第一条指令时，就会发现它还不在内存中。在课堂 xv6 示例里，普通程序起始地址画在 0，因此首先是在这里取指失败。

<section class="lecture-slide rag-ppt" id="s3736" aria-labelledby="s3736-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3736-original" title="课堂板书 62:16 · 连第一条指令都还没装进来"><img src="assets/screen.local/s081-08-s3736.webp" width="980" height="595" alt="课堂板书 62:16：左下角从 0 指向 instr.，中间画的 PTE 末端标 V 并划掉。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3736" title="从 62:16 打开原片（新标签页，原站可能有声音）" aria-label="从 62:16 打开原片（新标签页，原站可能有声音）"><time>62:16</time></a></div></header>
<div>
<h4 id="s3736-title">连第一条指令都还没装进来</h4>
<p>左下角从 0 指向 <code>instr.</code>，中间画的 PTE 末端标 V 并划掉。返回后第一次取指就可能发现映射无效；这是取指缺页 12，而不是刚才写分配器块头的 15。</p>
</div>
</div>
</div>
</section>

处理程序必须知道，这不是一个非法的指令地址，而是一个应从可执行文件装入的页。所以在 `exec` 阶段就要保留元数据：这个虚拟区域对应哪个文件、其中哪部分内容。

发生异常后，内核分配物理页，从文件读入对应内容，建立映射，然后重新执行被中断的取指或访问。程序可以继续向前跑，遇到下一个尚未装入的页再重复这个过程。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="课表板书 p.8 · 修复映射之前先把正确的文件内容读进来"><img src="assets/slides.local/s081-08-p08.webp" width="1800" height="1013" alt="课表板书 p.8：下方 file 曲线把虚拟页连回文件，右下列出的步骤是读入对应内容、建立映射、重试。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">修复映射之前先把正确的文件内容读进来</h4>
<p>下方 <code>file</code> 曲线把虚拟页连回文件，右下列出的步骤是读入对应内容、建立映射、重试。只调用 <code>kalloc</code> 再清零，拿到的虽是一张可读页，却不可能是原来的程序指令。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 一般起始 PC 应来自可执行文件的入口字段，不能把“所有程序都从 0 开始”当成通用规则。这里保留的是课堂对 xv6 程序布局的说明。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　如果物理内存满了，就必须腾出空间

最坏情况下，程序用到全部 text 和 data，就会为每一页付出一次装入异常的成本；有利情况下，未用到的页始终不必读取，也不占物理内存。`exec` 的前期工作变少，程序更快进入实际执行。

接着把问题扩大：可执行文件本身就可能比 RAM 大；或者多个应用合起来的需求超过物理内存。某次缺页需要新页，`kalloc` 却返回零，怎么办？这也回答了开头关于 lazy allocation 内存耗尽的问题。

一个办法是 **evict，换出已有页**。把需要保存的旧内容写到后备存储，再撤销旧映射，腾出来的物理页就可以用于满足这次缺页。新内容装入后，恢复应用执行。

这个过程仍然以“重试原指令”收尾，但背后可能已经做了磁盘 I/O 和用户态恢复工作，远不止执行一条简单跳转。

> **编者校注：** 课上泛称把修改过的数据写回文件系统。实际应区分后备对象：共享文件映射可以写回相应文件，私有修改或匿名页通常需要交换空间等后备存储，不能因此把任意进程私有数据写回原可执行文件。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　选择牺牲页：最近没用过，最好还是干净的

<section class="lecture-slide rag-ppt" id="s3975" aria-labelledby="s3975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3975-original" title="课堂板书 66:15 · 当分配器没有空页，先多做一次回收"><img src="assets/screen.local/s081-08-s3975.webp" width="1370" height="793" alt="课堂板书 66:15：从 If out-of-memory 往下读，第一步把某个驻留页让出来，之后才有 use the just-free page。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=3975" title="从 66:15 打开原片（新标签页，原站可能有声音）" aria-label="从 66:15 打开原片（新标签页，原站可能有声音）"><time>66:15</time></a></div></header>
<div>
<h4 id="s3975-title">当分配器没有空页，先多做一次回收</h4>
<p>从 <code>If out-of-memory</code> 往下读，第一步把某个驻留页让出来，之后才有 <code>use the just-free page</code>。右边的 F 表示内容可能要回到后备文件；它不是说任何页都必须写盘。</p>
</div>
</div>
</div>
</section>

有了换出机制，下一个问题是选谁。学生提出 **LRU，least recently used**，即最近最久未使用的页；Frans 将其作为常见的替换策略思路。

如果两个候选页，一个 dirty，一个 clean，更倾向于哪一个？Dirty 指内容已经被写过，需要在复用物理页前妥善保存。学生先选择 dirty，理由是反正最终也要写回。

Frans 指出，通常恰好优先选 clean。若有效内容已经保存在后备文件中，就不必先做一次写回，只要撤销映射即可复用物理页。过早写出 dirty 页，之后又被修改，还可能让同一内容需要反复写回。

<section class="lecture-slide rag-ppt" id="s4123" aria-labelledby="s4123-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4123-original" title="课堂板书 68:43 · 两个挑选条件各省下一种成本"><img src="assets/screen.local/s081-08-s4123.webp" width="1694" height="808" alt="课堂板书 68:43：上方问号连着 least-recently-used，它希望避免刚换走就又用到。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4123" title="从 68:43 打开原片（新标签页，原站可能有声音）" aria-label="从 68:43 打开原片（新标签页，原站可能有声音）"><time>68:43</time></a></div></header>
<div>
<h4 id="s4123-title">两个挑选条件各省下一种成本</h4>
<p>上方问号连着 <code>least-recently-used</code>，它希望避免刚换走就又用到。下面的 <code>non-dirty</code> 则希望省掉写回。一个关心未来重取，一个关心现在能否便宜地腾出这张页。</p>
</div>
</div>
</div>
</section>

另一位学生想起 CPU cache 的 dirty cache line，问 RAM 中的页到底相对于什么“脏”：页本来就在内存里，还要写到哪儿？Frans 用马上要讲的文件映射说明：文件内容装入内存后被 store 修改，内存副本与文件副本不同步，这时就需要记录它已变脏。

> **编者校注：** 只有存在可恢复内容的后备对象，才可直接丢弃干净驻留页；不能把“没有发生最近一次写入”误当成“任何匿名页都可以丢掉”。课堂用文件页作为具体例子。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　A/D 位提供线索，清 A 才能观察“最近”

PTE 里还有两个有用的位。`D` 是 dirty，位于 bit 7；`A` 是 accessed，位于 bit 6。课上采用硬件在相应访问时设置它们的模型：写入令页变脏，访问则留下 accessed 线索。

<section class="lecture-slide rag-ppt" id="s4195" aria-labelledby="s4195-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4195-original" title="课堂板书 69:55 · 顺着引线分清 D 和 A"><img src="assets/screen.local/s081-08-s4195.webp" width="1155" height="619" alt="课堂板书 69:55：从 PTE 低位的编号往下看图例，7 是 D，6 是 A。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4195" title="从 69:55 打开原片（新标签页，原站可能有声音）" aria-label="从 69:55 打开原片（新标签页，原站可能有声音）"><time>69:55</time></a></div></header>
<div>
<h4 id="s4195-title">顺着引线分清 D 和 A</h4>
<p>从 PTE 低位的编号往下看图例，7 是 D，6 是 A。写入会留下已修改的线索；读取也能留下访问线索，却不需要把页弄脏。左侧的 RSW 仍是留给软件的另外两位。</p>
</div>
</div>
</div>
</section>

Frans 问，知道某页有没有访问过有什么用？学生答，没有访问过的页可以优先换出。准确地说，若一段时间内没有访问，它更可能是 LRU 近似策略的合适候选；近期访问过的页则更值得留下。

学生随即发现问题：如果 A 位一旦设为 1 就不清了，怎样区分昨天访问和刚刚访问？所以内核必须周期性清除访问标记，再观察它是否重新被设置。

Frans 举时间窗口的例子：假设每 100 毫秒清一次，下一次观察时 A 为 1，就说明该窗口中至少访问过；仍为 0，则该窗口没有观察到访问。课堂也提到可以按秒取样，这些数字是解释策略的例子，不是 xv6 的既定参数。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表末页的 PTE 与三级地址转换图</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 为什么画一个 A 还不足以找出最久没用的页？"><img src="assets/slides.local/s081-08-p13.webp" width="1800" height="1013" alt="课表板书 p.13：这张附图把 A 展开成 access。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">为什么画一个 A 还不足以找出最久没用的页？</h4>
<p>这张附图把 A 展开成 <code>access</code>。它只有一位，无法表示上一次访问的时间。清掉之后再看下一轮是否被设上，才能区分本轮访问过和本轮没有观察到访问的映射。</p>
</div>
</div>
</div>
</section>

实际内核不必每次把所有内存整齐扫描一遍，可以采用逐步扫描的办法。Clock 算法是典型思路之一。A 位也可以结合额外计数，支撑更复杂的使用强度估计；它不是精确的最后访问时间戳。

## 让文件的一段成为可访问的地址

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　mmap：用 load/store 访问文件的一段内容

最后一种功能是 memory-mapped files。目标是把一个文件的全部或一部分放进进程地址空间，让应用用普通 load/store 操作这些字节，而不是反复调用 read、调整文件偏移、再 write。

<section class="lecture-slide rag-ppt" id="s4365" aria-labelledby="s4365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4365-original" title="课堂板书 72:45 · 把一次文件访问画成一条 ld 或 sd"><img src="assets/screen.local/s081-08-s4365.webp" width="924" height="794" alt="课堂板书 72:45：图左标的是加载和存储指令，框里只有中间一段写了 F。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4365" title="从 72:45 打开原片（新标签页，原站可能有声音）" aria-label="从 72:45 打开原片（新标签页，原站可能有声音）"><time>72:45</time></a></div></header>
<div>
<h4 id="s4365-title">把一次文件访问画成一条 ld 或 sd</h4>
<p>图左标的是加载和存储指令，框里只有中间一段写了 F。文件内容映射到这里以后，应用拿到的是指向这个区间的地址，并不是说整个地址空间都变成了文件。</p>
</div>
</div>
</div>
</section>

典型系统通过 `mmap` 提供接口。参数包括地址、长度、保护权限、flags、已打开文件的描述符，以及文件偏移。概念上，它要求把文件中从 `offset` 开始的 `length` 字节，对应到进程中的一段虚拟地址。

<section class="lecture-slide rag-ppt" id="s4439" aria-labelledby="s4439-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4439-original" title="课堂板书 73:59 · 沿着 fd 和 off 找到映射区的第一个字节"><img src="assets/screen.local/s081-08-s4439.webp" width="1609" height="658" alt="课堂板书 73:59：从右边的 fd 找到文件，再用 off 选起点，沿弧线落到左侧虚拟区域。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4439" title="从 73:59 打开原片（新标签页，原站可能有声音）" aria-label="从 73:59 打开原片（新标签页，原站可能有声音）"><time>73:59</time></a></div></header>
<div>
<h4 id="s4439-title">沿着 fd 和 off 找到映射区的第一个字节</h4>
<p>从右边的 <code>fd</code> 找到文件，再用 <code>off</code> 选起点，沿弧线落到左侧虚拟区域。若首字节放在 <code>va</code>，区间内的 <code>va + k</code> 就对应文件的 <code>off + k</code>，而 <code>len</code> 控制区间长度。</p>
</div>
</div>
</div>
</section>

如果立即实现，可以先把那些字节读到物理内存，再建立带指定权限的映射。应用随后就能通过指针访问。但现代实现通常不会立刻把整段文件读入，而是把这件事也交给按需分页。

对应的 `munmap` 让应用声明不再需要这段映射。在课堂讨论的可写、需要写回的文件映射情形中，解除映射时还要把修改过的内容保存回去；PTE 的 D 位可以帮助识别哪些页被写过。

<section class="lecture-slide rag-ppt" id="s4482" aria-labelledby="s4482-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4482-original" title="课堂板书 74:42 · 解除映射时，要先问哪些修改需要保留"><img src="assets/screen.local/s081-08-s4482.webp" width="852" height="336" alt="课堂板书 74:42：右下写 unmap(va, len)，箭头指向写回 dirty 内容。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4482" title="从 74:42 打开原片（新标签页，原站可能有声音）" aria-label="从 74:42 打开原片（新标签页，原站可能有声音）"><time>74:42</time></a></div></header>
<div>
<h4 id="s4482-title">解除映射时，要先问哪些修改需要保留</h4>
<p>右下写 <code>unmap(va, len)</code>，箭头指向写回 dirty 内容。这是课堂对 <code>munmap</code> 的速记，讨论的是需写回的共享映射；私有映射的修改不能据此一并写回文件。</p>
</div>
</div>
</div>
</section>

要做到惰性装载，内核需要另外保留一份记录：这段虚拟地址究竟对应哪个文件、什么偏移与权限。通常把这类记录称为 **VMA，virtual memory area**。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　VMA 与多进程映射文件的问答

对于一个映射区域，VMA 保存其范围、文件关联、偏移等元数据。某个地址缺页时，内核找到覆盖该地址的 VMA，再去文件中读取对应页。它解决的是“PTE 还没有可用物理页，但这段地址仍有合法含义”的问题。

<section class="lecture-slide rag-ppt" id="s4553" aria-labelledby="s4553-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4553-original" title="课堂板书 75:53 · 缺页时 VMA 能答复，而无效 PTE 不能"><img src="assets/screen.local/s081-08-s4553.webp" width="1674" height="933" alt="课堂板书 75:53：右上角把 VMA 展开成 virtual memory area。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4553" title="从 75:53 打开原片（新标签页，原站可能有声音）" aria-label="从 75:53 打开原片（新标签页，原站可能有声音）"><time>75:53</time></a></div></header>
<div>
<h4 id="s4553-title">缺页时 VMA 能答复，而无效 PTE 不能</h4>
<p>右上角把 VMA 展开成 <code>virtual memory area</code>。还没建立物理映射时，要靠这条区域记录找出范围、文件位置和权限，才知道能否按左边的 <code>ld</code>、<code>sd</code> 要求装页。</p>
</div>
</div>
</div>
</section>

学生问，如果多个进程映射同一个文件，会不会有同步问题？Frans 反问，多个进程普通地 read/write 同一文件，Unix 会自动给应用建立怎样的同步关系？写入会以某种次序发生，但默认没有应用期望的事务或协作协议。需要协调时，可以使用系统提供的锁等机制；映射本身不会自动代替同步。

另一位学生询问 `length` 和 `flags`。`length` 是希望映射的字节数；`prot` 表达读、写、执行等权限；flags 涉及 private/shared 等选择，详细要求留到 mmap 实验。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开补齐参数和读写对照的存档页</summary><figure class="diagram" id="p10-original" title="课表板书 p.10 · 比较普通 I/O 与映射，别把共享当同步"><img src="assets/slides.local/s081-08-p10.webp" width="1800" height="1013" alt="课表板书 p.10：左边补上了 read()、write()，旁边是 ld、sd。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">比较普通 I/O 与映射，别把共享当同步</h4>
<p>左边补上了 <code>read()</code>、<code>write()</code>，旁边是 <code>ld</code>、<code>sd</code>。两种接口都可能面对多个访问者。参数表把 <code>prot</code> 与 <code>flags</code> 分开：前者涉及能做哪些访问，后者还涉及私有还是共享；都不是应用的互斥协议。</p>
</div>
</div>
</div>
</section>

接着又问，如果另一个进程修改磁盘文件，这里的映射是否会反映变化？Frans 尝试按共享映射来解释，但对精确语义并不确定，讨论继续到下一段。

> **编者校注：** 本段没有建立完整的 mmap 一致性规范。尤其不能把“无需额外同步保证”读成“所有并发行为都未定义”，也不能把所有映射都写回：`MAP_PRIVATE` 的修改不应作为共享修改回写到文件。这里保留课堂问题，把精确定义留给具体接口与实验约定。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　保留尚未讲清的 mmap 边界，总结动态页表的力量

学生继续追问，共享映射是否必须通过相同文件描述符建立，还是分别打开同一文件也一样。Frans 明确表示自己对共享 mmap 的这些精确语义记得不够清楚；学生提出一种关于分别打开文件可能不同步的推测，现场没有进一步验证。

> **编者校注：** 不能把这段不确定讨论当成结论：“分别 open 同一文件就一定不共享”。同一底层文件的共享映射，并不以文件描述符整数相同为前提。原片没有在这里给出严谨的可见性与持久化规则，本站也不把这几句问答包装成已经证明的 API 保证。

Frans 说明 mmap 实验排在文件系统实验之后，通常是课程最后一个虚拟内存实验。今天讨论的只是一组代表性例子，真实内核还会使用更多技巧。

本讲把前面两部分知识接在了一起：大家已经学习页表怎样工作，也已深入 trap 的进入与返回；现在利用缺页异常，在运行中动态改变页表，就能实现惰性分配、COW、按需装载和文件映射等功能。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="课表板书 p.11 · 一次故障要靠两种机制收尾"><img src="assets/slides.local/s081-08-p11.webp" width="1800" height="1013" alt="课表板书 p.11：左边两条线汇合：页表规定这次访问能走到哪里，trap 把失败的访问交还内核。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">一次故障要靠两种机制收尾</h4>
<p>左边两条线汇合：页表规定这次访问能走到哪里，trap 把失败的访问交还内核。若改好映射后还能回到原指令，应用就可以在同一个虚拟地址上继续执行。</p>
</div>
</div>
</div>
</section>

Frans 祝大家顺利做完当时正在进行的 `traps` 实验，希望它不像上次的页表实验那样难调。准备结束时还有学生问，如果要映射的文件比 `length` 大会怎样？Frans 澄清，`length` 本来就是用户指定要映射多少内容，例如从某个 offset 开始映射 10 字节，并不是要求把整个文件都放进内存。文件更长不意味着必须把剩余部分也映射进来。

<section class="lecture-slide rag-ppt" id="s4850" aria-labelledby="s4850-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4850-original" title="课堂板书 80:50 · 回到长度问题：框里的 F 可以只是文件的一小段"><img src="assets/screen.local/s081-08-s4850.webp" width="1669" height="783" alt="课堂板书 80:50：把 len 和 off 放在一起读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4850" title="从 80:50 打开原片（新标签页，原站可能有声音）" aria-label="从 80:50 打开原片（新标签页，原站可能有声音）"><time>80:50</time></a></div></header>
<div>
<h4 id="s4850-title">回到长度问题：框里的 F 可以只是文件的一小段</h4>
<p>把 <code>len</code> 和 <code>off</code> 放在一起读。课上举的 10 字节是希望覆盖的文件范围，不是页的大小，也不要求文件在第 10 个字节处结束。建立页映射时仍然要按页处理。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KSYO-gTZo0A?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–82:08　最后一个问题：换页是多种机制的共同后援

学生确认了 length 的含义后，另一位学生回到换出问题：刚才是在 demand paging 的第二部分谈 eviction；那么 lazy allocation 等机制发现物理内存不足时，也可以采用同样的办法吗？

Frans 回答，可以。这是一种共同的资源管理机制。无论当前需要新页的原因是按需装载还是惰性分配，都可以在物理内存耗尽时，挑选已有页换出，腾出空间满足新需求。LRU 一类策略帮助决定牺牲谁。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="课表板书 p.9 · 最后一问回到换出：谁需要空页都可能走到这里"><img src="assets/slides.local/s081-08-p09.webp" width="1800" height="1013" alt="课表板书 p.9：虽然标题写着按需分页的第二部分，第一行条件却只是内存耗尽。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">最后一问回到换出：谁需要空页都可能走到这里</h4>
<p>虽然标题写着按需分页的第二部分，第一行条件却只是内存耗尽。无论起点是首次使用堆页还是第一次取某段代码，都可能要先回收可复用的物理页。这是完整系统的思路，不是 2020 <code>lazy</code> 实验的额外要求。</p>
</div>
</div>
</div>
</section>

理解长期运行的系统时，可以想象内存经常处于充分利用状态。新的活动要取得内存，就需要把某些已有内容移走或回收，而不是始终依赖还有一大块从未使用过的空闲 RAM。问答以学生确认理解结束。

## 引用与整理说明

- 主讲 Frans Kaashoek，视频由 David Morejon 频道发布，标题 *6.S081 Fall 2020 Lecture 8: Page Faults*，视频 ID `KSYO-gTZo0A`，上传日期 2020-10-01，标称时长 4928 秒。中文按讲解顺序译述，读图与推算另作标识。
- 全读原语言英文自动字幕 2129 条；首条开始于 12.320 秒，原始末条到 4930 秒，超过标称时长 2 秒，正文时间轴封顶 82:08。未对开头无字幕区间添加内容，未逐句听音。
- [2020 官方提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.txt)已读，用来核对术语。该历史 URL 当前文本仍以“6.828 2016”开头，服务器记录为 2025 年修改；其中共享虚拟内存、TLB 管理、Linux 演变等末尾主题没有在本片展开，未补造为课堂内容。[课表板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.pdf) 共 13 个物理页，均按讲解内容插入；末两页是地址空间和 PTE 对照图。署名 MIT 6.S081 Fall 2020 课程团队。
- 源码核对使用共享 `xv6-riscv-2020`，固定提交 `e23d53f27f6e187732a92a2b4705639d1c260f05`；核对了 `trap.c`、`vm.c`、`umalloc.c` 等相关位置。它是 2020 参考快照，不是讲者正在修改的工作树，也不冒充 lazy/cow 实验分支。
- 课堂中的简化检查、COW 两使用者模型、内存不足策略与 mmap 语义疑问，均与编者校注分开。教材 §4.6 的独立译文见[课程资料](#/c/mit-6.s081-2020/lec/lec08?v=materials)。
- **实验版对照**：MIT `xv6-labs-2020` 的 `lazy` 分支 `b34ddc999a5554d62d981971dd35b63c0c311c5c`（2020-10-06，晚于 9 月 30 日授课）。另查 `kernel/` 下的 `sysproc.c`、`proc.c`、`exec.c`、`trap.c`、`vm.c`、`kalloc.c` 和 `user/` 下的 `sh.c`、`umalloc.c`、`lazytests.c`，用于解释调用顺序、块大小与实验范围。实拍终端已显示本地修改，不把讲者演示认作未改的分支或 COW、mmap 实验实现。

- **画面与定位**：MIT 6.S081 Fall 2020，[第 8 讲实录](https://youtu.be/KSYO-gTZo0A)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
