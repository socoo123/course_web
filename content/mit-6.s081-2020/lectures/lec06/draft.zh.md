---
source: 官方课表所链 Lecture 6 视频；完整读取英文自动字幕，按原片顺序自主中文译述；术语与操作对照当堂板书、GDB 与 QEMU 实录、官方提纲及 2020 固定参考源码
video: Robert Morris · 6.S081 Fall 2020 Lecture 6: Isolation & System Call Entry/Exit · 87:30
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 29 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 6 讲 · 隔离与系统调用的进入、退出

跟着 shell 打印的第一个提示符，记下三组数：`pc` 和 `sepc`，页表里最高的两页，以及 `a0` 和 `sscratch`。Robert Morris 先画出路线，再用 GDB 和 QEMU 单步走完。尤其留意两次读到的 2：数值相同，并不表示那条传递结果的指令已经执行。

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

## 一条 write 要跨过哪些边界

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从 shell 的一声提示开始

确认大家能听到声音后，Robert 提出今天的问题：CPU 怎样从运行用户程序，转为运行内核代码？用户发起系统调用、程序出现异常、设备请求中断，都需要这样的控制转移。这里的细节不只关乎“代码能不能跑起来”，还决定隔离是否可靠，以及频繁进入内核的程序能否得到足够好的性能。

本讲用一个非常小的动作贯穿整个过程：xv6 启动后，shell 调用 `write` 打印自己的第一个提示符。站在 shell 的角度，只是请求输出几个字符；站在机器的角度，却要把一套适合执行用户程序的状态，变成适合执行内核的状态，随后再恢复回来。

<section class="lecture-slide rag-ppt" id="s0117" aria-labelledby="s0117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0117-original" title="课堂板书 01:57 · 先把 shell 画在虚线的上方"><img src="assets/screen.local/s081-06-s0117.webp" width="722" height="709" alt="课堂板书 01:57：SH 在右上角标了 U 的区域内，箭头指向虚线上圈出的一点。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=117" title="从 01:57 打开原片（新标签页，原站可能有声音）" aria-label="从 01:57 打开原片（新标签页，原站可能有声音）"><time>01:57</time></a></div></header>
<div>
<h4 id="s0117-title">先把 shell 画在虚线的上方</h4>
<p><code>SH</code> 在右上角标了 U 的区域内，箭头指向虚线上圈出的一点。把它看作一次请求经过的入口：shell 不能自己越过虚线，任选下方 K 区的一条指令去执行。</p>
</div>
</div>
</div>
</section>

先列出需要关心的硬件状态。RISC-V 有 32 个整数寄存器，上一讲已经讨论过 `a0`、`a1` 等名字和用途。应用为了性能会使用大量寄存器；`sp` 这个栈指针本身也只是其中之一。除此以外，还有单独的程序计数器 `pc`，以及当前处于 user 还是 supervisor 的执行模式。此时 shell 正在用户模式下运行。

<section class="lecture-slide rag-ppt" id="s0176" aria-labelledby="s0176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0176-original" title="课堂板书 02:56 · sp 就在那一组通用寄存器中"><img src="assets/screen.local/s081-06-s0176.webp" width="1288" height="803" alt="课堂板书 02:56：左边 CPU 方框里写着 32，靠下另标 sp。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=176" title="从 02:56 打开原片（新标签页，原站可能有声音）" aria-label="从 02:56 打开原片（新标签页，原站可能有声音）"><time>02:56</time></a></div></header>
<div>
<h4 id="s0176-title">sp 就在那一组通用寄存器中</h4>
<p>左边 CPU 方框里写着 32，靠下另标 <code>sp</code>。栈指针并不是一个自动替内核准备好栈的机关；跨过右边的虚线时，它仍是用户留下的一个数。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂概括为“32 个用户寄存器”；实际需要保存的是 31 个可变整数寄存器，`x0` 恒为零。后文沿用“保存用户寄存器”来避免把概括误当成 32 次存储指令。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　进入内核之前，要搬动哪些状态？

还有一些专门控制 CPU 的寄存器：`satp` 选择当前页表；`stvec` 指明陷入应从哪里开始处理；`sepc` 保存陷入时的程序计数器；`sscratch` 会在最早的入口代码里派上重要用场。今天的大部分工作，就是改变或妥善保存这些状态，使普通内核 C 函数能安全运行。

<section class="lecture-slide rag-ppt" id="s0259" aria-labelledby="s0259-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0259-original" title="课堂板书 04:19 · 从 pc 往下读，少改一项会怎样？"><img src="assets/screen.local/s081-06-s0259.webp" width="618" height="816" alt="课堂板书 04:19：整数寄存器下面先写 PC 和 MODE，再列 SATP、STVEC、SEPC、SSCRATCH。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=259" title="从 04:19 打开原片（新标签页，原站可能有声音）" aria-label="从 04:19 打开原片（新标签页，原站可能有声音）"><time>04:19</time></a></div></header>
<div>
<h4 id="s0259-title">从 pc 往下读，少改一项会怎样？</h4>
<p>整数寄存器下面先写 <code>PC</code> 和 <code>MODE</code>，再列 <code>SATP</code>、<code>STVEC</code>、<code>SEPC</code>、<code>SSCRATCH</code>。先分清现在执行哪条指令、在哪个模式下执行，再问依据哪张页表取指，异常时往哪儿去。</p>
</div>
</div>
</div>
</section>

第一件事是保存用户寄存器与程序计数器。尤其是设备中断，用户程序事先根本不知道会被打断；处理完后，它应像没有发生过中断一样继续。内核自己也要使用这些寄存器，所以不能一边覆盖，一边指望用户程序回来时仍正常。

第二件事是进入监管者模式，以取得内核需要的权限。第三件事是切换页表：当前用户页表只映射用户需要的内存，加上稍后要解释的两页；内核的大部分数据与指令不在其中。仅有更高权限，还不足以访问不存在的映射。

第四件事是让 `sp` 指向内核中的栈，因为 C 函数调用需要栈。最后，才能跳入某个合理的内核 C 入口。到了那里，代码虽然还会操作特殊寄存器，但整体上已经像正常的 C 程序。本讲重点就在“怎样抵达这个状态，以及怎样离开”，系统调用内部怎样完成文件输出留待以后。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　隔离和透明性，同时约束入口设计

入口首先不能依赖用户程序的善意。陷入时的寄存器可能装着恶意数值，用户也可能故意破坏自己的栈指针。内核不能把这些值当成可靠的工作环境。xv6 的早期入口主要把它们原样保存，而不是相信它们并拿来组织内核执行。

另一个要求是透明性：内核完成工作后，用户程序应能够继续，而不必为每次中断额外做准备。隔离要求“不能信任用户给的环境”，透明性要求“不能丢掉用户原有状态”，这两件事共同决定了后面看起来繁琐的步骤。

Robert 也限定今天的讨论范围：即使进入内核的这条路径完全正确，也不代表整个内核已经安全。`write` 等具体实现同样必须认真检查用户请求。今天只是拆开其中的入口、出口机制。

<section class="lecture-slide rag-ppt" id="s0469" aria-labelledby="s0469-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0469-original" title="课堂板书 07:49 · 把模式框起来，并没有换掉整套环境"><img src="assets/screen.local/s081-06-s0469.webp" width="1316" height="985" alt="课堂板书 07:49：左边单独框出 MODE，下方 SATP 是另一行；右边的箭头已经画到内核一侧。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=469" title="从 07:49 打开原片（新标签页，原站可能有声音）" aria-label="从 07:49 打开原片（新标签页，原站可能有声音）"><time>07:49</time></a></div></header>
<div>
<h4 id="s0469-title">把模式框起来，并没有换掉整套环境</h4>
<p>左边单独框出 <code>MODE</code>，下方 <code>SATP</code> 是另一行；右边的箭头已经画到内核一侧。能执行监管者指令，并不代表下一秒就能取到任一内核地址的内容。</p>
</div>
</div>
</div>
</section>

接着精确问：从 user 变成 supervisor，到底多了什么能力？首先，监管者代码能读写 `satp`、`stvec`、`sepc`、`sscratch` 等控制寄存器，而普通用户代码不能。其次，监管者能够使用不向用户开放的页表项。讲者在说到 `PTE_U` 时先口误说成“置位”，随即在下一段更正为“未置位”。

## 从权限规则画出往返路线

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　supervisor 并不等于绕过页表

`PTE_U` 置位表示用户可以使用该映射；没有置位，则不是用户可访问的页面。这里一定要跟上讲者的更正：内核得到的是使用这些**没有 `PTE_U`** 的映射的权限。

更重要的是，监管者模式不会让 CPU 自动绕过地址翻译。如果当前页表根本没有某个虚拟地址，内核也不能因为权限更高，就直接拿这个数字读写物理内存。在本课 xv6 的配置下，普通 supervisor 访存也不能随意使用标为用户页的映射。这些约束将直接限制陷入入口最初能做什么。

<section class="lecture-slide rag-ppt" id="s0593" aria-labelledby="s0593-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0593-original" title="课堂板书 09:53 · 看准最后一行的 w/o"><img src="assets/screen.local/s081-06-s0593.webp" width="1139" height="572" alt="课堂板书 09:53：上面 R/W CTL REGS 列出监管者能读写的控制寄存器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=593" title="从 09:53 打开原片（新标签页，原站可能有声音）" aria-label="从 09:53 打开原片（新标签页，原站可能有声音）"><time>09:53</time></a></div></header>
<div>
<h4 id="s0593-title">看准最后一行的 w/o</h4>
<p>上面 <code>R/W CTL REGS</code> 列出监管者能读写的控制寄存器。下面 <code>USE PTEs w/o PTE_U</code> 中 <code>w/o</code> 是“没有”，即可以使用不向用户开放的映射，不是绕过页表。</p>
</div>
</div>
</div>
</section>

> **编者说明：** 这里按 xv6 的设置理解。RISC-V 对 S 态访问 U 页还涉及 `SUM` 等规则，不能把课堂简化说法当成所有配置下一概不能访问；本课关键结论是“提权不自动切页表”。

在进入 GDB 前，先画出整条路线：shell 调用用户态库函数 `write`；其中的 `ecall` 进入监管者模式；最先运行 `trampoline.S` 中的汇编入口 `uservec`；它再跳入 `trap.c` 的 C 函数 `usertrap`。`usertrap` 判断是系统调用后调用 `syscall`，由它选择真正的服务实现。

<section class="lecture-slide rag-ppt" id="s0715" aria-labelledby="s0715-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0715-original" title="课堂板书 11:55 · 先过边界，再从汇编交给 C"><img src="assets/screen.local/s081-06-s0715.webp" width="969" height="626" alt="课堂板书 11:55：横线上是 shell、write() 和 ecall。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=715" title="从 11:55 打开原片（新标签页，原站可能有声音）" aria-label="从 11:55 打开原片（新标签页，原站可能有声音）"><time>11:55</time></a></div></header>
<div>
<h4 id="s0715-title">先过边界，再从汇编交给 C</h4>
<p>横线上是 shell、<code>write()</code> 和 <code>ecall</code>。穿过横线的第一支箭头指向 trampoline 的 <code>uservec</code>，再下一支才指到 <code>usertrap()</code>；不能把后者当成硬件直接调用的入口。</p>
</div>
</div>
</div>
</section>

这些名字里虽然多次出现 `user`，函数本身却属于内核。“user”描述的是处理来自用户空间的陷入或安排返回用户空间，不表示这些函数在 U 态执行。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　出口路线，以及直接映射的疑问

`syscall` 根据系统调用号查表，本次会进入 `sys_write`。它安排字符输出，完成后返回。随后，C 函数 `usertrapret` 负责那些适合用 C 完成的返回准备；最后一段不能再依赖普通 C 环境的工作，由 trampoline 中的汇编函数 `userret` 完成。它最终执行返回指令，让用户程序从 `ecall` 后面继续。

<section class="lecture-slide rag-ppt" id="s0825" aria-labelledby="s0825-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0825-original" title="课堂板书 13:45 · 按左边下去，再沿右边回来"><img src="assets/screen.local/s081-06-s0825.webp" width="1287" height="868" alt="课堂板书 13:45：左路经 syscall() 才抵达 sys_write()。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=825" title="从 13:45 打开原片（新标签页，原站可能有声音）" aria-label="从 13:45 打开原片（新标签页，原站可能有声音）"><time>13:45</time></a></div></header>
<div>
<h4 id="s0825-title">按左边下去，再沿右边回来</h4>
<p>左路经 <code>syscall()</code> 才抵达 <code>sys_write()</code>。从下面的小回箭头跟到右边，<code>usertrapret()</code> 准备返回，接着是 trampoline 的 <code>userret</code>，大弧线落在 <code>ecall</code> 之后。图里的横向连线简写了返回 <code>usertrap</code> 这一步。</p>
</div>
</div>
</div>
</section>

**学生问：**`vm.c` 中的函数运行在哪种模式？回答是监管者模式；它们是内核的一部分。

关于命名也有一小段交流。Robert 起初以为同学在抱怨这几个函数的名字，承认命名不够清晰；课程人员提醒，问题可能是为什么控制寄存器都以 `s` 开头。这里的 `s` 指 supervisor，其余部分来自 RISC-V 的命名。

**学生追问：**`vm.c` 不是会直接访问物理内存吗？为什么又说监管者必须经过页表？关键在于内核事先构造了**直接映射**：代码提供的仍是虚拟地址，但内核页表把它翻译到数值相同的物理地址。看起来像“直接使用物理地址”，实际上仍依赖页表。入口切换到内核页表之前，这些便利的映射尚不可用。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　能否用内存映射减少系统调用？

Robert 先补完刚才的限制：陷入早期仍使用用户页表，它没有内核那一大片直接映射。不能把日常内核 C 代码能做的事，想当然地搬到 `ecall` 后的第一条指令。

**学生提出性能问题：**`read`、`write` 要来回切换模式，比普通内存访问昂贵。能不能在打开文件后，不只拿到一个 fd，而得到一段受页表权限限制的地址，让程序通过读写内存来访问文件？这样似乎就不必每次进入内核。

Robert 肯定这个方向，并介绍**内存映射文件**：把对应文件内容的页面映射进进程的虚拟地址空间，程序通过普通 load/store 读写。许多操作系统支持它，对不少程序确实更高效；后面的 mmap 实验会实现一个版本。这里讨论的是映射文件内容，不是在承诺任意设备都能无条件交给应用直接控制。

随后切换屏幕共享，开始追踪 xv6 的真实执行。屏幕中的 `sh.c` 显示，shell 打印提示符的调用是 `write(2, "$ ", 2)`：向文件描述符 2 输出美元符号和空格。接下来启动 GDB，从这次调用对应的机器指令处停下来观察。

<section class="lecture-slide rag-ppt" id="s1065" aria-labelledby="s1065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1065-original" title="源码走读 17:45 · 先找这两个 2，各自数什么？"><img src="assets/screen.local/s081-06-s1065.webp" width="551" height="267" alt="源码走读 17:45：getcmd 里高亮的是 write(2, &quot;$ &quot;, 2)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1065" title="从 17:45 打开原片（新标签页，原站可能有声音）" aria-label="从 17:45 打开原片（新标签页，原站可能有声音）"><time>17:45</time></a></div></header>
<div>
<h4 id="s1065-title">先找这两个 2，各自数什么？</h4>
<p><code>getcmd</code> 里高亮的是 <code>write(2, &quot;$ &quot;, 2)</code>。左边的 2 选文件描述符，右边的 2 数美元符号与紧随的空格。下方才是清空输入缓冲区并用 <code>gets</code> 等待命令。</p>
</div>
</div>
</div>
</section>

## 在 shell 里认出这一次 ecall

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　write 的用户态封装只有几条指令

Shell 调用的 `write` 首先是链接到用户程序里的一个小库函数，不是直接调用内核中的 `sys_write`。在 `user/usys.S` 中，封装把 `SYS_write` 放入 `a7`；本版本中该编号是 16。然后执行 `ecall`。内核完成后回到下一条 `ret`，再由这个普通返回指令回到 shell 调用者。

可以把屏幕上的关键指令读成：

```asm
li a7, 16    # write 的系统调用号
ecall        # 受控进入内核
ret          # 回到用户态后，再返回 shell 调用点
```

<section class="lecture-slide rag-ppt" id="s1125" aria-labelledby="s1125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1125-original" title="源码走读 18:45 · 和上下两段比，write 改了哪一处？"><img src="assets/screen.local/s081-06-s1125.webp" width="593" height="374" alt="源码走读 18:45：高亮的三条指令夹在 read 和 close 之间。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1125" title="从 18:45 打开原片（新标签页，原站可能有声音）" aria-label="从 18:45 打开原片（新标签页，原站可能有声音）"><time>18:45</time></a></div></header>
<div>
<h4 id="s1125-title">和上下两段比，write 改了哪一处？</h4>
<p>高亮的三条指令夹在 <code>read</code> 和 <code>close</code> 之间。三者都以 <code>ecall</code>、<code>ret</code> 收尾，区别是第一条给 <code>a7</code> 装入哪个编号。<code>usys.S</code> 中还看不到 <code>sys_write</code> 的函数体。</p>
</div>
</div>
</div>
</section>

为了给 `ecall` 设断点，要知道它在这份 shell 二进制里的地址。构建生成的 `user/sh.asm` 同时列出反汇编和地址；课堂找到的是 `0xde6`，于是设 `b *0xde6`，继续运行。GDB 停下来后，打印 `$pc`，确认确实停在预期地址。

<section class="lecture-slide rag-ppt" id="s1188" aria-labelledby="s1188-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1188-original" title="源码走读 19:48 · 给 ecall 下断点，不要停在函数首地址"><img src="assets/screen.local/s081-06-s1188.webp" width="637" height="211" alt="源码走读 19:48：从 write 标签向下找地址列：de4 装入编号 16，de6 才执行 ecall，dea 是 ret。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1188" title="从 19:48 打开原片（新标签页，原站可能有声音）" aria-label="从 19:48 打开原片（新标签页，原站可能有声音）"><time>19:48</time></a></div></header>
<div>
<h4 id="s1188-title">给 ecall 下断点，不要停在函数首地址</h4>
<p>从 <code>write</code> 标签向下找地址列：<code>de4</code> 装入编号 16，<code>de6</code> 才执行 <code>ecall</code>，<code>dea</code> 是 <code>ret</code>。地址先增加 2 再增加 4；这份构建里三条指令并非等长。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1218" aria-labelledby="s1218-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1218-original" title="GDB 单步 20:18 · 没有用户函数名，也能用绝对地址停住"><img src="assets/screen.local/s081-06-s1218.webp" width="675" height="231" alt="GDB 单步 20:18：b *0xde6 中的星号让 GDB 按地址设断点。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1218" title="从 20:18 打开原片（新标签页，原站可能有声音）" aria-label="从 20:18 打开原片（新标签页，原站可能有声音）"><time>20:18</time></a></div></header>
<div>
<h4 id="s1218-title">没有用户函数名，也能用绝对地址停住</h4>
<p><code>b *0xde6</code> 中的星号让 GDB 按地址设断点。继续后先核对箭头右边的 <code>ecall</code>，再看 <code>print $pc</code> 得到 <code>0xde6</code>；这里的 <code>??</code> 不妨碍从实际编码辨认指令。</p>
</div>
</div>
</div>
</section>

再看寄存器：`a0=2` 是 fd；`a1` 是输出缓冲区指针；`a2=2` 是字节数。检查 `a1` 所指的两个字符，就能进一步确认这是 shell 打印提示符的那次调用，而不是另一次 `write`。

<section class="lecture-slide rag-ppt" id="s1245" aria-labelledby="s1245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1245-original" title="GDB 单步 20:45 · 把三个实参和系统调用号分开"><img src="assets/screen.local/s081-06-s1245.webp" width="652" height="367" alt="GDB 单步 20:45：蓝底的 a0、a1、a2 分别是 2、0x12e0 和 2。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1245" title="从 20:45 打开原片（新标签页，原站可能有声音）" aria-label="从 20:45 打开原片（新标签页，原站可能有声音）"><time>20:45</time></a></div></header>
<div>
<h4 id="s1245-title">把三个实参和系统调用号分开</h4>
<p>蓝底的 <code>a0</code>、<code>a1</code>、<code>a2</code> 分别是 2、<code>0x12e0</code> 和 2。稍往下看，<code>a7</code> 的十六进制值是 <code>0x10</code>，也就是十进制 16。上面的 <code>sp=0x3f80</code> 稍后还会用来核对返回现场。</p>
</div>
</div>
</div>
</section>

> **编者说明：** `0xde6` 是本次课堂构建地址，不是固定 ABI，也不是要求学习者在不同实验分支照抄的断点。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　用 QEMU 看见当前用户页表

GDB 查看缓冲区后，显示的确实是 `$` 和空格。还可以注意到，用户 `pc` 和 `sp` 都是接近零的较低地址；这是当前 shell 的用户地址布局，与稍后出现的内核地址明显不同。

<section class="lecture-slide rag-ppt" id="s1275" aria-labelledby="s1275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1275-original" title="GDB 单步 21:15 · 不要猜 0x12e0 里是什么，读两个字符"><img src="assets/screen.local/s081-06-s1275.webp" width="673" height="175" alt="GDB 单步 21:15：最下方 x/2c $a1 从缓冲区起点取出 36 和 32。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1275" title="从 21:15 打开原片（新标签页，原站可能有声音）" aria-label="从 21:15 打开原片（新标签页，原站可能有声音）"><time>21:15</time></a></div></header>
<div>
<h4 id="s1275-title">不要猜 0x12e0 里是什么，读两个字符</h4>
<p>最下方 <code>x/2c $a1</code> 从缓冲区起点取出 36 和 32。GDB 把它们显示为美元符号与空格，正好对应提示符；这比仅凭参数个数识别某次 <code>write</code> 更可靠。</p>
</div>
</div>
</div>
</section>

只打印 `$satp`，只能看到选择页表的编码值，不能直观看出有哪些映射。Robert 用 `Ctrl-a c` 切到 QEMU monitor，输入 `info mem`，显示当前地址空间的映射。Shell 很小，这次只有六项：指令页、数据页、栈保护页、栈页，以及虚拟地址空间顶部的 trapframe 与 trampoline 两页。

他逐项解释权限列：R、W、X 分别是读、写、执行；U 表示是否向用户开放。栈保护页没有 U，因此用户栈越界到这里时不能正常访问；它不是给用户继续使用的栈空间。A 表示访问过，D 表示写过；中间另一个列的含义，讲者当场表示不确定，没有把猜测说成结论。

<section class="lecture-slide rag-ppt" id="s1357" aria-labelledby="s1357-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1357-original" title="QEMU 页表 22:37 · 从四个低地址页读到两个特殊页"><img src="assets/screen.local/s081-06-s1357.webp" width="629" height="232" alt="QEMU 页表 22:37：(qemu) info mem 的四列依次是虚拟地址、物理地址、长度和属性。" /></figure>
<div><span>QEMU 页表</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1357" title="从 22:37 打开原片（新标签页，原站可能有声音）" aria-label="从 22:37 打开原片（新标签页，原站可能有声音）"><time>22:37</time></a></div></header>
<div>
<h4 id="s1357-title">从四个低地址页读到两个特殊页</h4>
<p><code>(qemu) info mem</code> 的四列依次是虚拟地址、物理地址、长度和属性。前两行都列着 <code>rwxu</code>，用途不同不表示这版给它们设了不同权限。把 <code>0x2000</code> 与 <code>0x3000</code> 两行对齐，前者缺的是 <code>u</code>；再往下两个高地址页也都没有 <code>u</code>。</p>
</div>
</div>
</div>
</section>

最上方两个特殊页面也没有 U。它们虽然列在用户页表里，用户代码却不能访问；进入监管者模式后，入口代码才可以使用。这正是后面跨边界的支点。

> **编者校注：** 课堂将保护页口头称为“invalid”，这里的实质是清除 `PTE_U`，不应误读成必然清除了 `PTE_V`。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　A/D 位的用途与执行 ecall 后的第一眼

这张页表除顶部两页之外，几乎完全服务于用户执行。它不包含内核主体的代码、数据、设备寄存器或物理内存直接映射，所以不适合直接开始运行普通内核函数。

**学生问：** 权限列里的 A 是什么？Robert 解释，A 表示代码曾通过这个页表项访问内存；D 表示曾有写入。这些状态可以辅助更成熟的操作系统进行页面置换：内存紧张时，把页面写到磁盘、撤掉映射，腾出物理页；未用过或近期未用的页可能是更好的淘汰候选，D 则帮助判断页面是否被改过。初始 xv6 没有利用这两个位实现这种策略。

<section class="lecture-slide rag-ppt" id="s1500" aria-labelledby="s1500-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1500-original" title="QEMU 与 GDB 25:00 · 把写入的地址、内容和页表放在一起看"><img src="assets/screen.local/s081-06-s1500.webp" width="1591" height="882" alt="QEMU 与 GDB 25:00：左下 a1 指向 0x12e0，x/2c 读回提示符；在左上按 vaddr 找，缓冲区落在 0x1000 那页。" /></figure>
<div><span>QEMU 与 GDB</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）" aria-label="从 25:00 打开原片（新标签页，原站可能有声音）"><time>25:00</time></a></div></header>
<div>
<h4 id="s1500-title">把写入的地址、内容和页表放在一起看</h4>
<p>左下 <code>a1</code> 指向 <code>0x12e0</code>，<code>x/2c</code> 读回提示符；在左上按 <code>vaddr</code> 找，缓冲区落在 <code>0x1000</code> 那页。右侧 <code>de6</code> 与 <code>dea</code> 都落在第一页。末两行映射的用途不同，它们要到陷入时才派上用场。</p>
</div>
</div>
</div>
</section>

Robert 回到 GDB，确认仍处于用户态 `write` 的 `ecall`，执行一次 `stepi`。现在 `pc` 从原来的低地址跳到很高的位置。但再次在 QEMU 运行 `info mem`，看到的仍是刚才那张小小的用户页表：**`ecall` 改变了执行位置，却没有替换页表。**

<section class="lecture-slide rag-ppt" id="s1618" aria-labelledby="s1618-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1618-original" title="GDB 单步 26:58 · 一条 stepi 把 pc 带到了哪里？"><img src="assets/screen.local/s081-06-s1618.webp" width="635" height="277" alt="GDB 单步 26:58：上半部 x/3i 0xde4 的箭头还在 0xde6。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1618" title="从 26:58 打开原片（新标签页，原站可能有声音）" aria-label="从 26:58 打开原片（新标签页，原站可能有声音）"><time>26:58</time></a></div></header>
<div>
<h4 id="s1618-title">一条 stepi 把 pc 带到了哪里？</h4>
<p>上半部 <code>x/3i 0xde4</code> 的箭头还在 <code>0xde6</code>。下面再看 <code>stepi</code> 的输出，出现高地址 <code>0x3ffffff004</code> 和 <code>sd ra,40(a0)</code>。先记住末尾的 004，它不是整页的起点。</p>
</div>
</div>
</div>
</section>

## 硬件改了 pc，谁来保住寄存器

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　入口已经在执行，但用户寄存器还不能随便动

新的 `pc` 落在 trampoline 页开头。GDB 反汇编那里，可以看到内核最早执行的几条汇编指令。Robert 说明了演示中的一个调试器细节：这次单步后，第一条指令似乎已经执行，当前位置是第二条；因此稍后看到 `a0` 改变时，要把最前面的交换指令算进去，而不能归因于 `ecall` 自动保存寄存器。

<section class="lecture-slide rag-ppt" id="s1628" aria-labelledby="s1628-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1628-original" title="QEMU 页表 27:08 · 执行位置换了，第二次 info mem 却没换表"><img src="assets/screen.local/s081-06-s1628.webp" width="637" height="399" alt="QEMU 页表 27:08：把上下两组 vaddr、paddr 和属性逐行比一遍，仍然是同样六项。" /></figure>
<div><span>QEMU 页表</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1628" title="从 27:08 打开原片（新标签页，原站可能有声音）" aria-label="从 27:08 打开原片（新标签页，原站可能有声音）"><time>27:08</time></a></div></header>
<div>
<h4 id="s1628-title">执行位置换了，第二次 info mem 却没换表</h4>
<p>把上下两组 <code>vaddr</code>、<code>paddr</code> 和属性逐行比一遍，仍然是同样六项。蓝色选中的是第二组的末行；刚才看到的高地址 <code>pc</code> 就落在这里，页内偏移为 4。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1665" aria-labelledby="s1665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1665-original" title="GDB 单步 27:45 · GDB 箭头上方还有一条指令"><img src="assets/screen.local/s081-06-s1665.webp" width="631" height="268" alt="GDB 单步 27:45：下方 x/6i 0x3ffffff000 从页首反汇编。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1665" title="从 27:45 打开原片（新标签页，原站可能有声音）" aria-label="从 27:45 打开原片（新标签页，原站可能有声音）"><time>27:45</time></a></div></header>
<div>
<h4 id="s1665-title">GDB 箭头上方还有一条指令</h4>
<p>下方 <code>x/6i 0x3ffffff000</code> 从页首反汇编。第一行是 <code>csrrw a0,sscratch,a0</code>，箭头却在下一行 <code>sd ra,40(a0)</code>。这一帧能证明停在第二条，不能用来证明硬件自动交换了 <code>a0</code>。</p>
</div>
</div>
</div>
</section>

其余通用寄存器仍装着用户值。对其中某些值来说，寄存器可能是唯一的存放位置。内核如果直接拿它当临时寄存器覆盖，返回用户时就无法恢复原来的计算。这也是为什么入口不能立刻跳进由编译器任意使用寄存器的 C 代码。

**学生问：** 第一条 `csrrw` 在干什么？Robert 先给一个预告：它交换 `a0` 和特殊的 `sscratch`。交换同时完成两件事——把用户的 `a0` 放到安全位置，并让 `a0` 获得原本放在 `sscratch` 里的值。于是入口终于有了第一个可使用的通用寄存器。

<section class="lecture-slide rag-ppt" id="s1768" aria-labelledby="s1768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1768-original" title="GDB 单步 29:28 · 变化的是 a0，指向提示符的 a1 还在"><img src="assets/screen.local/s081-06-s1768.webp" width="777" height="495" alt="GDB 单步 29:28：顶部的 a0 已变成 0x3fffffe000，下面仍能读到 a1=0x12e0、a2=2、a7=16。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1768" title="从 29:28 打开原片（新标签页，原站可能有声音）" aria-label="从 29:28 打开原片（新标签页，原站可能有声音）"><time>29:28</time></a></div></header>
<div>
<h4 id="s1768-title">变化的是 a0，指向提示符的 a1 还在</h4>
<p>顶部的 <code>a0</code> 已变成 <code>0x3fffffe000</code>，下面仍能读到 <code>a1=0x12e0</code>、<code>a2=2</code>、<code>a7=16</code>。对照底部第一条交换指令，就能解释为何只有第一个参数不再待在原寄存器里。</p>
</div>
</div>
</div>
</section>

这个操作不是无关紧要的小技巧，而是在回答最基本的启动难题：如果所有寄存器都属于用户，内核怎样才能开始做任何事情？后面会把 `sscratch` 里预先放的值与 trapframe 联系起来。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　为什么跳到 trampoline，谁决定这个入口？

因为 `ecall` 不切换页表，最先执行的内核指令必须已经能通过用户页表找到。xv6 因此在每张用户页表中映射 trampoline，并在进入用户空间之前设置 `stvec`，让它指向这里。课堂打印出的 `stvec` 是 `0x3ffffff000`，也就是 trampoline 的高地址映射。

入口不是由 shell 临时提交的任意地址决定的。`stvec` 只有监管者可以修改；用户虽然可以请求陷入，却不能选择从内核中某个跳过检查的位置开始执行。与此同时，trampoline 和 trapframe 没有 `PTE_U`，用户也不能事先修改这些页面来偷换入口代码或保存区。

Robert 说自己没有在当前调试方式中直接查询执行模式的办法，但可以作间接判断：CPU 正在执行一张没有 U 权限的页面，而没有因权限错误崩溃，这与已经处于监管者模式相符。

然后总结 `ecall` 在此演示中的三个关键动作：切到 supervisor；把用户 `pc` 保存到 `sepc`；把 `stvec` 指定的入口放进 `pc`。打印 `sepc`，仍能看到熟悉的 `0xde6`。

<section class="lecture-slide rag-ppt" id="s1965" aria-labelledby="s1965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1965-original" title="GDB 单步 32:45 · 三个地址分别回答三个问题"><img src="assets/screen.local/s081-06-s1965.webp" width="599" height="274" alt="GDB 单步 32:45：从下半部依次看 stvec、pc、sepc：入口是 0x3ffffff000，当前是 0x3ffffff004，原来的用户指令却还是 0xde6。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1965" title="从 32:45 打开原片（新标签页，原站可能有声音）" aria-label="从 32:45 打开原片（新标签页，原站可能有声音）"><time>32:45</time></a></div></header>
<div>
<h4 id="s1965-title">三个地址分别回答三个问题</h4>
<p>从下半部依次看 <code>stvec</code>、<code>pc</code>、<code>sepc</code>：入口是 <code>0x3ffffff000</code>，当前是 <code>0x3ffffff004</code>，原来的用户指令却还是 <code>0xde6</code>。保存的是发起陷入的指令，不是它后面的 <code>ret</code>。</p>
</div>
</div>
</div>
</section>

> **编者补充：** 这是课堂突出控制流的三点概括。硬件还设置 `scause`、保存先前模式与中断状态并关闭 S 态中断；完整清单见课程资料 §4.1。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　为什么硬件不把所有工作都做完？

此时距离“可以运行内核 C 代码”还很远：寄存器要保存，页表要切换，内核栈要就绪，最后才进入 C 函数。理论上，CPU 完全可以把更多工作放进 `ecall`；历史上确有机器让系统调用硬件执行其中许多步骤。RISC-V 为什么选择留下这么多软件工作？

Robert 给出的理由是让操作系统设计者保留自由。若硬件强制切页表，就会排除那些不必切页表的快速路径。有些内核把用户和内核映射放在同一张表中，转换时根本不需要换表；另一些简单系统调用也可能只用当前映射就能处理。

同样，是否必须保存每一个寄存器，也取决于具体软件约定、语言和编译器。某些系统调用路径可能只需保存更少状态；如果硬件一律保存整组寄存器，软件便无法省去不必要的成本。

所以，xv6 展示的是一种具体设计，而不是 RISC-V 唯一允许的设计。硬件选择最小机制，把“保存多少、映射怎样组织、栈怎样安排”的策略交给软件。这样做让当前代码更绕，但允许其他系统追求更精简的路径。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　保存寄存器的循环依赖

有些极简单的系统调用甚至可以不使用栈；硬件不强加固定栈策略，也就留下进一步优化空间。系统调用、异常和中断可能非常频繁，因此硬件与软件领域都曾发展出许多精心优化的入口方案。

回到 xv6：现在必须先找到办法保存寄存器。能不能随便选一块物理内存，把它们写过去？不能，当前仍受用户页表约束。能不能先改 `satp`，切到什么都方便访问的内核页表？监管者确实有权这样做，但入口还不知道内核页表的信息；而且执行写 `satp` 的指令本身，就需要一个通用寄存器来装新值。我们正在解决的恰恰是“还没有空闲寄存器”。

解决方案分两半。第一半是内核为每个进程分配并映射一页 trapframe。它在用户页表里有固定虚拟地址，但不是向用户开放的页面。这里预留了存放用户寄存器的槽位，因此入口不需要相信用户栈，也不需要临时分配内存。

<section class="lecture-slide rag-ppt" id="s2325" aria-labelledby="s2325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2325-original" title="QEMU 页表 38:45 · 要往哪里存？先找内核能写的那一页"><img src="assets/screen.local/s081-06-s2325.webp" width="649" height="225" alt="QEMU 页表 38:45：高亮的是倒数第二行，起点 0x3fffffe000。" /></figure>
<div><span>QEMU 页表</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2325" title="从 38:45 打开原片（新标签页，原站可能有声音）" aria-label="从 38:45 打开原片（新标签页，原站可能有声音）"><time>38:45</time></a></div></header>
<div>
<h4 id="s2325-title">要往哪里存？先找内核能写的那一页</h4>
<p>高亮的是倒数第二行，起点 <code>0x3fffffe000</code>。右端有 <code>w</code>、没有 <code>u</code>；下一行反过来可执行而不可写。放数据的 trapframe 与放指令的 trampoline 只差一页，权限却不能互换。</p>
</div>
</div>
</div>
</section>

现在有了合法的目的地，但仍差一个关键东西：必须把目的地地址放进某个能用于寻址的寄存器。第二半方案就是之前看到的 `sscratch` 交换。

## 让 sscratch 和 trapframe 接上

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　trapframe 与 sscratch 接上了

在课堂配置中，`TRAPFRAME` 是 `0x3fffffe000`，紧邻 trampoline 下方。Robert 打开 `kernel/proc.h` 的 `struct trapframe`：除 `ra`、`sp`、`gp` 等用户寄存器保存槽外，前面还有五个字段。其中包括内核页表信息、内核栈指针、内核入口地址、用户 `epc` 和当前 hartid。这些都将在过渡过程中使用。

<section class="lecture-slide rag-ppt" id="s2405" aria-labelledby="s2405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2405-original" title="源码走读 40:05 · 先认结构头的五项，再找用户寄存器"><img src="assets/screen.local/s081-06-s2405.webp" width="670" height="405" alt="源码走读 40:05：struct trapframe 左列注释是字节偏移。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2405" title="从 40:05 打开原片（新标签页，原站可能有声音）" aria-label="从 40:05 打开原片（新标签页，原站可能有声音）"><time>40:05</time></a></div></header>
<div>
<h4 id="s2405-title">先认结构头的五项，再找用户寄存器</h4>
<p><code>struct trapframe</code> 左列注释是字节偏移。0、8、16 分别预留给内核页表、栈顶和 <code>usertrap</code>，24 存用户 <code>epc</code>，32 存 hartid；从 40 的 <code>ra</code> 开始才是那串通用寄存器槽。</p>
</div>
</div>
</div>
</section>

内核上一次进入用户空间之前，已把 `TRAPFRAME` 地址留在 CPU 的 `sscratch` 中。所以入口第一条指令：

```asm
csrrw a0, sscratch, a0
```

交换之后，`a0` 成为 trapframe 指针，`sscratch` 保存原来的用户 `a0`。课堂打印 `$a0` 得到 `0x3fffffe000`，打印 `$sscratch` 得到 2；这个 2 正是 shell 传入的文件描述符。

<section class="lecture-slide rag-ppt" id="s2505" aria-labelledby="s2505-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2505-original" title="GDB 单步 41:45 · 原来传入的文件描述符去了哪里？"><img src="assets/screen.local/s081-06-s2505.webp" width="566" height="193" alt="GDB 单步 41:45：最下方先查 a0 得到 0x3fffffe000，再查 sscratch 得到 0x2。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="s2505-title">原来传入的文件描述符去了哪里？</h4>
<p>最下方先查 <code>a0</code> 得到 <code>0x3fffffe000</code>，再查 <code>sscratch</code> 得到 <code>0x2</code>。于是能同时解释两个现象：第一条 <code>sd</code> 有了可信的基址，原来的 fd 也没有丢。</p>
</div>
</div>
</div>
</section>

于是两项需求同时解决：用户第一个参数没有丢失，入口也拿到了可用的保存区基址。接下来用 `a0` 加各字段偏移，就能逐个把其他用户寄存器存到 trapframe 中。

> **编者校注：** 约 40:35 的自动字幕把寄存器转成了 `satp`；结合紧邻上下文、汇编和实际帧，这里应为 `sscratch`。不能把 trapframe 虚拟地址写进页表控制寄存器。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　保存动作，以及 sscratch 从哪里来

接下来的汇编基本是一串 `sd`：把 64 位寄存器值保存到 `a0` 指向的结构中不同偏移处。比如 `ra`、`sp`、各参数寄存器和保存寄存器，都有自己的槽位。Robert 准备设一个稍后的断点，跳过这些重复动作。

**学生问：** 交换前，trapframe 地址为什么已经在 `sscratch` 里？回答是，内核前一次转到用户空间之前就安排好了。在 shell 运行的整个期间，这个寄存器一直留着 trapframe 地址；`ecall` 使控制流进入 trampoline 后，第一条交换指令才取走它。

<section class="lecture-slide rag-ppt" id="s2640" aria-labelledby="s2640-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2640-original" title="GDB 与汇编 44:00 · 断点 2 设在保存动作之后"><img src="assets/screen.local/s081-06-s2640.webp" width="1380" height="996" alt="GDB 与汇编 44:00：左边蓝底是页首的交换，箭头仍停在保存 ra 的位置。" /></figure>
<div><span>GDB 与汇编</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）" aria-label="从 44:00 打开原片（新标签页，原站可能有声音）"><time>44:00</time></a></div></header>
<div>
<h4 id="s2640-title">断点 2 设在保存动作之后</h4>
<p>左边蓝底是页首的交换，箭头仍停在保存 <code>ra</code> 的位置。最下面新增的断点是 <code>0x3ffffff076</code>。右边列出的 <code>sd</code> 从 <code>s1</code> 的 104 跳到 <code>a1</code> 的 120；中间 112 属于用户 <code>a0</code>，得另从 <code>sscratch</code> 取回。此时只是设好了断点，还没继续执行。</p>
</div>
</div>
</div>
</section>

**学生继续追问：** 这是进程分配时做的吗，`sscratch` 又放在哪里？Robert 澄清，`sscratch` 是 CPU 中的特殊寄存器，不是进程结构里的普通内存字段。为了定位实际设置位置，他暂时跳到返回用户空间的汇编末尾：那里也有一次交换。

返回路径恢复完其他寄存器后，`a0` 仍用作 trapframe 指针，`sscratch` 则放着要还给用户的 `a0`。再次交换，用户拿回 `a0`，内核把 trapframe 地址留在 `sscratch`，随后执行 `sret`。

<section class="lecture-slide rag-ppt" id="s2685" aria-labelledby="s2685-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2685-original" title="源码走读 44:45 · 先翻到出口找同一条交换指令"><img src="assets/screen.local/s081-06-s2685.webp" width="574" height="239" alt="源码走读 44:45：高亮的 csrrw 下面只有 sret。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2685" title="从 44:45 打开原片（新标签页，原站可能有声音）" aria-label="从 44:45 打开原片（新标签页，原站可能有声音）"><time>44:45</time></a></div></header>
<div>
<h4 id="s2685-title">先翻到出口找同一条交换指令</h4>
<p>高亮的 <code>csrrw</code> 下面只有 <code>sret</code>。从这里反推：只要交换前 <code>a0</code> 是保存区指针，交换后这个指针就会留在 <code>sscratch</code> 里，供下次进入内核使用。这是讲者临时翻看的源码。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　第一次运行用户程序，也走“返回”路径

那么，返回路径中的 `a0` 为什么先装着 trapframe 地址？Robert 切到 `trap.c` 的 `usertrapret`，指出末尾通过函数指针调用 trampoline 代码时，传入的两个参数依次是 `TRAPFRAME` 和用户页表的 `satp` 编码。按 C 调用约定，第一个参数就在 `a0`，第二个在 `a1`。这就是返回汇编为什么能够以 `a0` 为基址的原因。

**另一位学生仍有疑问：** 如果进程刚开始运行，还从没发起过系统调用，为什么它已经走过这个“返回函数”？是不是必须先 `ecall`，才能有一次返回？

Robert 解释，机器启动时先执行内核；用户程序不是无中生有开始运行的。第一次进入用户态，和后来从系统调用返回用户态，都由内核安排，都会走这条 `sret` 路径。即使没有更早的用户调用，内核仍可以准备好寄存器、入口和返回地址，然后让用户代码开始执行。

<section class="lecture-slide rag-ppt" id="s2812" aria-labelledby="s2812-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2812-original" title="源码走读 46:52 · 第一次运行也能从 sret 开始"><img src="assets/screen.local/s081-06-s2812.webp" width="760" height="438" alt="源码走读 46:52：上窗高亮的是 sret，下窗末尾的函数指针调用按顺序传 TRAPFRAME、satp。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2812" title="从 46:52 打开原片（新标签页，原站可能有声音）" aria-label="从 46:52 打开原片（新标签页，原站可能有声音）"><time>46:52</time></a></div></header>
<div>
<h4 id="s2812-title">第一次运行也能从 sret 开始</h4>
<p>上窗高亮的是 <code>sret</code>，下窗末尾的函数指针调用按顺序传 <code>TRAPFRAME</code>、<code>satp</code>。第一次进入用户态时，内核也可以预先准备这些值；“返回”描述的是处理器执行的动作，不要求用户先调用过内核。</p>
</div>
</div>
</div>
</section>

**接着有人问：** 触发 trampoline 的究竟是模式切换本身，还是其他动作？这个问题提醒大家，不能只说“进入 supervisor”就算解释完了；还必须明确 `pc` 怎样选中入口。Robert 随后再次沿 `ecall` 与 `stvec` 的关系回答。

> **编者说明：** 这里课堂明确采用 `a0=TRAPFRAME`、`a1=用户 satp`，与固定源码一致；教材 rev1 p.44 文字次序相反，详见课程资料 §4.2 的版本校注。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　为什么不用用户栈存这些寄存器？

关于 trampoline 的触发，Robert 再解释一遍：shell 执行 `ecall`，硬件改变模式、保存原 `pc`，并把 `stvec` 的值放到 `pc`。而 `stvec` 是内核进入用户空间前设置的 trampoline 地址。不是 CPU 看到“现在是 supervisor”就自行搜索某段内核代码。

**学生提出另一种保存方案：** 这些寄存器原来就是用户程序在使用，为什么不用用户栈存，而要单独建立 trapframe？

回答分两部分。先说为什么必须保存：内核马上要运行 C 代码，编译器生成的指令会改写寄存器。只要希望正确恢复用户执行，就必须把原值留下。再说为什么不用用户栈：我们甚至不能确定用户程序具有传统意义上的栈。有的语言或手写程序可能不用 `sp`；有的运行时把栈组织成从堆上分配的小块，只有该运行时知道布局。

即使常见 C 程序通常有栈，内核也不能据此假定任意用户寄存器都可靠。`sp` 可能是零、无效地址，或故意构造的值。为了支持任意用户程序，入口必须能够独立完成保存与恢复，不能把用户内存的组织方式当成自己的前提。

<section class="lecture-slide rag-ppt" id="s3000" aria-labelledby="s3000-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3000-original" title="源码走读 50:00 · 这一排存储没有用 sp 做基址"><img src="assets/screen.local/s081-06-s3000.webp" width="528" height="188" alt="源码走读 50:00：观察每行右边的括号，里面都是 a0。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></div></header>
<div>
<h4 id="s3000-title">这一排存储没有用 sp 做基址</h4>
<p>观察每行右边的括号，里面都是 <code>a0</code>。<code>sp</code> 自己也只是要保存的一个值，写到偏移 48。即使用户根本没提供可用的栈，内核仍能把寄存器写进预留区域。</p>
</div>
</div>
</div>
</section>

## 装好内核栈，跨过换页表的瞬间

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　用户状态保存好，才建立内核栈

Robert 总结刚才的回答：trapframe 是内核拥有并安排好的内存，因而早期入口可以依赖它；用户栈不具备这个保证。问答结束后，回到还没执行多少的 `uservec`。

他继续到事先设置的较后断点，跳过逐个保存寄存器的指令。接下来一条关键指令是 `ld sp, 8(a0)`。`a0` 仍指向 trapframe；`proc.h` 给每个字段标了字节偏移，偏移 8 处正是 `kernel_sp`。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="源码走读 52:15 · 先填上偏移 112，再读偏移 8"><img src="assets/screen.local/s081-06-s3135.webp" width="665" height="185" alt="源码走读 52:15：末尾两条保存指令先从 sscratch 取出用户的 a0，经 t0 写入先前跳过的槽。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">先填上偏移 112，再读偏移 8</h4>
<p>末尾两条保存指令先从 <code>sscratch</code> 取出用户的 <code>a0</code>，经 <code>t0</code> 写入先前跳过的槽。下一行高亮的是 <code>ld sp,8(a0)</code>：基址没变，数据方向从写出用户现场转为读入内核状态。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3180" aria-labelledby="s3180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3180-original" title="GDB 单步 53:00 · 断点命中时，还没有装入新栈指针"><img src="assets/screen.local/s081-06-s3180.webp" width="658" height="253" alt="GDB 单步 53:00：c 下方停在 0x3ffffff076，箭头右侧是 ld sp,8(a0)。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）" aria-label="从 53:00 打开原片（新标签页，原站可能有声音）"><time>53:00</time></a></div></header>
<div>
<h4 id="s3180-title">断点命中时，还没有装入新栈指针</h4>
<p><code>c</code> 下方停在 <code>0x3ffffff076</code>，箭头右侧是 <code>ld sp,8(a0)</code>。这是即将执行的指令。对照结构体左边的偏移，8 是 <code>kernel_sp</code>，不能把它读成用户 <code>sp</code> 所在的 48。</p>
</div>
</div>
</div>
</section>

这个值由内核在进入用户空间之前准备，指向当前进程的内核栈顶。执行 load 后，`sp` 不再指向用户原来的栈，而指向本进程的内核栈。用户原来的 `sp` 已经在前面的保存步骤中留下，因此这次改写不会丢掉它。

打印出的内核栈地址很高。xv6 给内核栈作了特殊映射，便于在每个栈下方留出 guard page；这与用户栈的低地址不同。现在已经为稍后的 C 函数调用准备了栈指针，但还要让内核页表真正生效，才能使用内核的映射环境。

<section class="lecture-slide rag-ppt" id="s3228" aria-labelledby="s3228-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3228-original" title="GDB 单步 53:48 · 下一条指令已换成 ld tp，回头查 sp"><img src="assets/screen.local/s081-06-s3228.webp" width="643" height="220" alt="GDB 单步 53:48：stepi 之前箭头指向 ld sp,8(a0)，之后变为 ld tp,32(a0)。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3228" title="从 53:48 打开原片（新标签页，原站可能有声音）" aria-label="从 53:48 打开原片（新标签页，原站可能有声音）"><time>53:48</time></a></div></header>
<div>
<h4 id="s3228-title">下一条指令已换成 ld tp，回头查 sp</h4>
<p><code>stepi</code> 之前箭头指向 <code>ld sp,8(a0)</code>，之后变为 <code>ld tp,32(a0)</code>。此时再打印 <code>sp</code>，得到高地址 <code>0x3fffffc000</code>；这里只验证了指针的数值，还不能在用户页表下直接使用这块内核栈。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 自动字幕先出现“第八个槽”，紧接着讲者按结构注释澄清为“从第 8 字节开始”；`8(a0)` 是字节偏移，不是第八个 64 位字段。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　准备 hartid、C 入口，再切换 satp

下一步把 hartid 装入 `tp`。xv6 在内核中用这个寄存器保存当前核心编号，很多机制依靠它寻找每 CPU 状态，进而知道当前正在运行哪个进程。用户程序可能把 `tp` 用作别的用途，所以入口必须恢复内核自己的值。课堂为便于追踪，只给 QEMU 配置一个核心，因此这里看到编号 0。

随后，从 trapframe 取出 `usertrap` 的地址，装入 `t0`，等页表换好后再跳过去。再从 trapframe 取出内核页表的 `satp` 值，装入 `t1`。Robert 特别纠正“地址”的简写：这不是未经处理的页表字节地址，而是已经移位并加入分页模式等字段、可以直接写给 `satp` 的编码。

<section class="lecture-slide rag-ppt" id="s3325" aria-labelledby="s3325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3325-original" title="GDB 单步 55:25 · 从同一个基址依次取出核心号和入口"><img src="assets/screen.local/s081-06-s3325.webp" width="631" height="372" alt="GDB 单步 55:25：沿着 stepi 读：ld tp,32(a0) 后查到核心号 0；ld t0,16(a0) 后查到 0x800027a0。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3325" title="从 55:25 打开原片（新标签页，原站可能有声音）" aria-label="从 55:25 打开原片（新标签页，原站可能有声音）"><time>55:25</time></a></div></header>
<div>
<h4 id="s3325-title">从同一个基址依次取出核心号和入口</h4>
<p>沿着 <code>stepi</code> 读：<code>ld tp,32(a0)</code> 后查到核心号 0；<code>ld t0,16(a0)</code> 后查到 <code>0x800027a0</code>。最后的箭头在 <code>ld t1,0(a0)</code>，还要取得切换页表用的值。</p>
</div>
</div>
</div>
</section>

在切换前，再次用 QEMU `info mem` 查看，仍是那六项用户映射。单步执行 `csrw satp, t1` 后，再查看就出现了大的内核页表，包含内核内存和设备等映射。此时 GDB 的箭头还在随后的 `sfence.vma` 上；入口会在跳入 C 之前执行这条地址翻译同步指令。现在既有内核栈，又有内核页表，普通内核 C 环境已接近齐备。

<section class="lecture-slide rag-ppt" id="s3365" aria-labelledby="s3365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3365-original" title="QEMU 与 GDB 56:05 · 明明已取到内核页表，为什么还只有六项？"><img src="assets/screen.local/s081-06-s3365.webp" width="649" height="912" alt="QEMU 与 GDB 56:05：下窗 t1 已有 0x8000000000087fff，但箭头还指着 csrw satp,t1。" /></figure>
<div><span>QEMU 与 GDB</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3365" title="从 56:05 打开原片（新标签页，原站可能有声音）" aria-label="从 56:05 打开原片（新标签页，原站可能有声音）"><time>56:05</time></a></div></header>
<div>
<h4 id="s3365-title">明明已取到内核页表，为什么还只有六项？</h4>
<p>下窗 <code>t1</code> 已有 <code>0x8000000000087fff</code>，但箭头还指着 <code>csrw satp,t1</code>。上窗最后一次 <code>info mem</code> 因而仍列着六项用户映射；把编码读入临时寄存器和真正写入 <code>satp</code> 是两条指令。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3391" aria-labelledby="s3391-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3391-original" title="QEMU 与 GDB 56:31 · 写完 satp，先别把下一条也算作执行过了"><img src="assets/screen.local/s081-06-s3391.webp" width="650" height="933" alt="QEMU 与 GDB 56:31：上窗已经出现成片虚实地址相同的内核映射；下窗 stepi 后，箭头停在 sfence.vma。" /></figure>
<div><span>QEMU 与 GDB</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3391" title="从 56:31 打开原片（新标签页，原站可能有声音）" aria-label="从 56:31 打开原片（新标签页，原站可能有声音）"><time>56:31</time></a></div></header>
<div>
<h4 id="s3391-title">写完 satp，先别把下一条也算作执行过了</h4>
<p>上窗已经出现成片虚实地址相同的内核映射；下窗 <code>stepi</code> 后，箭头停在 <code>sfence.vma</code>。这时 monitor 已经能列出新页表，不等于软件可以省掉接下来的地址翻译同步。</p>
</div>
</div>
</div>
</section>

但这里藏着一个问题：我们正在执行指令，`pc` 也是虚拟地址。突然换了一张页表，为什么下一条指令没有变成垃圾，或者根本找不到？Robert 把这个问题留给同学回答。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　trampoline 保住切换瞬间的取指

**学生回答：** 因为还在 trampoline 上，而 trampoline 在用户与内核页表里映射到同一个虚拟地址。Robert 确认，这正是关键。

两张表里的大多数映射不同，但最上面的 trampoline 映射相同，指向同一段入口代码。因此 `satp` 改变以后，当前虚拟 `pc` 仍能翻译到正确的指令，执行就能连续。Trampoline 之所以叫“跳板”，正是因为控制流先在这里落脚，再从用户空间一侧转入内核主体。

<section class="lecture-slide rag-ppt" id="s3465" aria-labelledby="s3465-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3465-original" title="QEMU 页表 57:45 · 整张表都变了，最后一行却认得出来"><img src="assets/screen.local/s081-06-s3465.webp" width="637" height="290" alt="QEMU 页表 57:45：对照前面的用户页表，蓝色末行仍把 0x3ffffff000 映到 0x80007000，权限仍允许取指。" /></figure>
<div><span>QEMU 页表</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3465" title="从 57:45 打开原片（新标签页，原站可能有声音）" aria-label="从 57:45 打开原片（新标签页，原站可能有声音）"><time>57:45</time></a></div></header>
<div>
<h4 id="s3465-title">整张表都变了，最后一行却认得出来</h4>
<p>对照前面的用户页表，蓝色末行仍把 <code>0x3ffffff000</code> 映到 <code>0x80007000</code>，权限仍允许取指。上一行已经不是用户页表中的 trapframe 了，所以能在这里继续执行，不代表旧的 <code>a0</code> 还能照常解引用。</p>
</div>
</div>
</div>
</section>

接下来是 `jr t0`。`t0` 已在前面从 trapframe 取得 `usertrap` 的地址；打印它并查看目标处的几条指令，可以确认即将进入 `trap.c` 的 C 函数。执行跳转后，Robert 打开 GDB 的 C 源码显示，开始逐行看 `usertrap`。

<section class="lecture-slide rag-ppt" id="s3555" aria-labelledby="s3555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3555-original" title="GDB 单步 59:15 · 跳之前先反汇编 t0 指向的四条指令"><img src="assets/screen.local/s081-06-s3555.webp" width="601" height="315" alt="GDB 单步 59:15：x/4i $t0 把 0x800027a0 解析成 usertrap。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3555" title="从 59:15 打开原片（新标签页，原站可能有声音）" aria-label="从 59:15 打开原片（新标签页，原站可能有声音）"><time>59:15</time></a></div></header>
<div>
<h4 id="s3555-title">跳之前先反汇编 t0 指向的四条指令</h4>
<p><code>x/4i $t0</code> 把 <code>0x800027a0</code> 解析成 <code>usertrap</code>。先减小 <code>sp</code>，接着保存 <code>ra</code>、<code>s0</code>、<code>s1</code>，正是上一讲的函数序言。再单步一次，GDB 报告到达 <code>kernel/trap.c:38</code>。</p>
</div>
</div>
</div>
</section>

到这里，才真正进入一个熟悉的 C 执行环境：有内核栈，有内核页表，用户寄存器已经保存。之前看起来绕来绕去的汇编，都是在建立这些前提。

<section class="lecture-slide rag-ppt" id="s3588" aria-labelledby="s3588-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3588-original" title="GDB 单步 59:48 · 到了 C 代码，先检查这次陷入来自哪儿"><img src="assets/screen.local/s081-06-s3588.webp" width="777" height="360" alt="GDB 单步 59:48：窗口标题已经是 kernel/trap.c，当前行在 usertrap 开头。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3588" title="从 59:48 打开原片（新标签页，原站可能有声音）" aria-label="从 59:48 打开原片（新标签页，原站可能有声音）"><time>59:48</time></a></div></header>
<div>
<h4 id="s3588-title">到了 C 代码，先检查这次陷入来自哪儿</h4>
<p>窗口标题已经是 <code>kernel/trap.c</code>，当前行在 <code>usertrap</code> 开头。下面对 <code>SSTATUS_SPP</code> 的检查针对陷入前的特权级，不是在怀疑当前这段 C 是否以 S 态执行。</p>
</div>
</div>
</div>
</section>

**段末学生问：** 为什么 GDB 没显示 `ecall` 在里面怎样工作，好像一下就跳到了 trampoline？接下来的回答再次区分机器指令的硬件动作与可单步的内核汇编。

## 从陷入原因追到写回的字节数

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　ecall 的内部动作不是一个可单步的 C 函数

Robert 回答，`ecall` 本来就会直接改变模式和程序计数器；它把内核预先放到 `stvec` 中的值用作新的执行位置。GDB 看到的下一段指令就是 trampoline，不能期待中间还有一个叫作“ecall 实现”的内核函数可供逐行进入。前面的单步已显示了这条指令的效果。

然后回到 `usertrap`。到这里的可能是系统调用、异常或设备中断，所以 C 入口不仅要继续保存硬件状态，还必须查看陷入原因，决定之后执行什么代码。

首先修改 `stvec`，让它指向 `kernelvec`。理由是，现在已经在内核里了；若这时再次发生陷入，当前已经拥有内核页表和内核栈，不应再按照“刚从用户态来、什么都未准备好”的方式处理。因此内核陷入与用户陷入采用不同入口。

<section class="lecture-slide rag-ppt" id="s3735" aria-labelledby="s3735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3735-original" title="GDB 单步 62:15 · 下一次陷入不能再假定来自用户空间"><img src="assets/screen.local/s081-06-s3735.webp" width="777" height="420" alt="GDB 单步 62:15：下方打印的 stvec 还是刚走过的高地址，上方高亮行却正要把 kernelvec 写进去。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3735" title="从 62:15 打开原片（新标签页，原站可能有声音）" aria-label="从 62:15 打开原片（新标签页，原站可能有声音）"><time>62:15</time></a></div></header>
<div>
<h4 id="s3735-title">下一次陷入不能再假定来自用户空间</h4>
<p>下方打印的 <code>stvec</code> 还是刚走过的高地址，上方高亮行却正要把 <code>kernelvec</code> 写进去。再往下两行就是 <code>myproc()</code>；现在已有内核栈和页表，处理内核内部的陷入不需要重走 <code>uservec</code>。</p>
</div>
</div>
</div>
</section>

接着调用 `myproc()` 找当前进程。它利用当前核心编号索引每 CPU 状态；这个编号正是刚才在 trampoline 中恢复到 `tp` 的值。这样，前面看起来额外的一次 hartid 装载，与现在普通 C 代码能定位进程的能力就连起来了。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　把 sepc 变成进程状态，识别系统调用

用户的 `pc` 仍暂存在硬件 `sepc` 中，但不能长期只放在那里。内核执行期间可能切换到另一个进程，另一个进程再从用户态陷入，就会覆盖同一个 CPU 上的 `sepc`。所以 `usertrap` 把它复制到当前进程的 `p->trapframe->epc`，让它成为随进程保存的状态。

<section class="lecture-slide rag-ppt" id="s3800" aria-labelledby="s3800-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3800-original" title="GDB 单步 63:20 · 把 CPU 上的 sepc 搬到进程名下"><img src="assets/screen.local/s081-06-s3800.webp" width="777" height="495" alt="GDB 单步 63:20：底部 print/x $sepc 仍读到 0xde6。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3800" title="从 63:20 打开原片（新标签页，原站可能有声音）" aria-label="从 63:20 打开原片（新标签页，原站可能有声音）"><time>63:20</time></a></div></header>
<div>
<h4 id="s3800-title">把 CPU 上的 sepc 搬到进程名下</h4>
<p>底部 <code>print/x $sepc</code> 仍读到 <code>0xde6</code>。上面第 51 行的左值是 <code>p-&gt;trapframe-&gt;epc</code>；一旦复制完成，同一颗 CPU 后来接到别的陷入，也不会替这个进程改掉那份记录。</p>
</div>
</div>
</div>
</section>

然后查看 `scause`。不同异常、中断和系统调用有不同原因值；课堂本次读到 8，表示来自 U 态的 `ecall`，于是进入系统调用分支。若进程已经被标记为 killed，就不应继续；当前 shell 没有这个问题。

<section class="lecture-slide rag-ppt" id="s3864" aria-labelledby="s3864-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3864-original" title="GDB 单步 64:24 · scause 的 8 和 write 的 16 回答不同问题"><img src="assets/screen.local/s081-06-s3864.webp" width="777" height="495" alt="GDB 单步 64:24：上面展开到 kernel/riscv.h，r_scause() 通过 csrr 读控制寄存器。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3864" title="从 64:24 打开原片（新标签页，原站可能有声音）" aria-label="从 64:24 打开原片（新标签页，原站可能有声音）"><time>64:24</time></a></div></header>
<div>
<h4 id="s3864-title">scause 的 8 和 write 的 16 回答不同问题</h4>
<p>上面展开到 <code>kernel/riscv.h</code>，<code>r_scause()</code> 通过 <code>csrr</code> 读控制寄存器。下面真正查到的是 <code>0x8</code>，只说明 U 态执行了 <code>ecall</code>；要知道是哪一项服务，还得另查用户 <code>a7</code>。</p>
</div>
</div>
</div>
</section>

还要把保存的用户 `epc` 加 4。硬件保留的是 `ecall` 本身的地址，而正常完成系统调用后，应执行它后面的指令。如果不前进，返回用户态后会再次执行同一个 `ecall`。这里加 4 对应这条指令的长度，并不是要求所有陷入都这样跳过原指令。

<section class="lecture-slide rag-ppt" id="s3888" aria-labelledby="s3888-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3888-original" title="GDB 单步 64:48 · 只在系统调用分支把 epc 加 4"><img src="assets/screen.local/s081-06-s3888.webp" width="779" height="329" alt="GDB 单步 64:48：高亮的第 61 行改的是 trapframe 里的副本。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3888" title="从 64:48 打开原片（新标签页，原站可能有声音）" aria-label="从 64:48 打开原片（新标签页，原站可能有声音）"><time>64:48</time></a></div></header>
<div>
<h4 id="s3888-title">只在系统调用分支把 epc 加 4</h4>
<p>高亮的第 61 行改的是 trapframe 里的副本。把 <code>0xde6</code> 加 4 得 <code>0xdea</code>，也就是 <code>write</code> 封装中的 <code>ret</code>。若是要修好映射后重试的缺页指令，就不能照搬这个动作。</p>
</div>
</div>
</div>
</section>

入口硬件此前关闭了中断；现在状态已保存、内核入口已就绪，可以重新允许中断，以免一个耗时系统调用长时间拖延设备服务。随后进入 `syscall()`，从 trapframe 保存的 `a7` 取得系统调用号，准备查表分派。

<section class="lecture-slide rag-ppt" id="s3925" aria-labelledby="s3925-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3925-original" title="GDB 单步 65:25 · 先保存现场，再允许中断，最后才分派"><img src="assets/screen.local/s081-06-s3925.webp" width="779" height="329" alt="GDB 单步 65:25：第 65 行高亮 intr_on()，下面第 67 行才是 syscall()。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3925" title="从 65:25 打开原片（新标签页，原站可能有声音）" aria-label="从 65:25 打开原片（新标签页，原站可能有声音）"><time>65:25</time></a></div></header>
<div>
<h4 id="s3925-title">先保存现场，再允许中断，最后才分派</h4>
<p>第 65 行高亮 <code>intr_on()</code>，下面第 67 行才是 <code>syscall()</code>。相邻的注释提醒，中断会改变 <code>sstatus</code> 等寄存器，所以此前还依赖那些值时不能贸然开中断。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　系统调用号、参数和返回值都经过 trapframe

打印 `num`，看到 16，正是 shell 的用户封装最初放入 `a7` 的 `SYS_write`。`syscall` 用这个编号索引函数指针表，单步进入后便到达 `sys_write`。这里已经是内核中的普通 C 实现。

<section class="lecture-slide rag-ppt" id="s3975" aria-labelledby="s3975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3975-original" title="源码走读 66:15 · 沿着 SYS_write 找到函数指针"><img src="assets/screen.local/s081-06-s3975.webp" width="656" height="546" alt="源码走读 66:15：先在表中找到 [SYS_write] sys_write，再从下方 num = p-&gt;trapframe-&gt;a7 读到 syscalls[num]()。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3975" title="从 66:15 打开原片（新标签页，原站可能有声音）" aria-label="从 66:15 打开原片（新标签页，原站可能有声音）"><time>66:15</time></a></div></header>
<div>
<h4 id="s3975-title">沿着 SYS_write 找到函数指针</h4>
<p>先在表中找到 <code>[SYS_write] sys_write</code>，再从下方 <code>num = p-&gt;trapframe-&gt;a7</code> 读到 <code>syscalls[num]()</code>。在真正调用之前，代码还检查编号范围和表项是否存在。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3997" aria-labelledby="s3997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3997-original" title="GDB 单步 66:37 · 表的下标是 16，结果却写回 a0"><img src="assets/screen.local/s081-06-s3997.webp" width="777" height="495" alt="GDB 单步 66:37：下窗 print num 的结果是 16，正好与早先的用户寄存器 a7 对上。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=3997" title="从 66:37 打开原片（新标签页，原站可能有声音）" aria-label="从 66:37 打开原片（新标签页，原站可能有声音）"><time>66:37</time></a></div></header>
<div>
<h4 id="s3997-title">表的下标是 16，结果却写回 a0</h4>
<p>下窗 <code>print num</code> 的结果是 16，正好与早先的用户寄存器 <code>a7</code> 对上。高亮的一行要先执行右侧的函数，等它回来才把结果写进左侧的 <code>a0</code> 槽。</p>
</div>
</div>
</div>
</section>

Robert 不继续拆解文件、控制台和驱动的内部工作，而跳过真正的输出实现，因为今天关心的是跨越边界的机制。仍需要注意一点：系统调用实现要找参数，也从 trapframe 读取。保存的 `a0` 是文件描述符 2；保存的 `a1` 是缓冲区地址；保存的 `a2` 是长度 2。进入内核后，真实硬件寄存器已被其他函数使用，所以不能再假定它们还装着这些用户参数。

<section class="lecture-slide rag-ppt" id="s4019" aria-labelledby="s4019-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4019-original" title="GDB 单步 66:59 · 进了 sys_write，参数怎么不在函数签名里？"><img src="assets/screen.local/s081-06-s4019.webp" width="777" height="495" alt="GDB 单步 66:59：下方的 step 让 GDB 停在 kernel/sysfile.c:88。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4019" title="从 66:59 打开原片（新标签页，原站可能有声音）" aria-label="从 66:59 打开原片（新标签页，原站可能有声音）"><time>66:59</time></a></div></header>
<div>
<h4 id="s4019-title">进了 sys_write，参数怎么不在函数签名里？</h4>
<p>下方的 <code>step</code> 让 GDB 停在 <code>kernel/sysfile.c:88</code>。高亮行按编号取参数：<code>argfd(0,…)</code> 找文件，<code>argint(2,…)</code> 取长度，<code>argaddr(1,…)</code> 取地址；读取顺序不必等于传参顺序。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4090" aria-labelledby="s4090-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4090-original" title="GDB 单步 68:10 · 在调用者那一帧读出 2、4832、2"><img src="assets/screen.local/s081-06-s4090.webp" width="777" height="495" alt="GDB 单步 68:10：下面的 #1 是 syscall 这一层，p 在这里是进程指针。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4090" title="从 68:10 打开原片（新标签页，原站可能有声音）" aria-label="从 68:10 打开原片（新标签页，原站可能有声音）"><time>68:10</time></a></div></header>
<div>
<h4 id="s4090-title">在调用者那一帧读出 2、4832、2</h4>
<p>下面的 <code>#1</code> 是 <code>syscall</code> 这一层，<code>p</code> 在这里是进程指针。连续三次 <code>print</code> 读的是 trapframe；中间的十进制 4832 换成十六进制就是用户缓冲区 <code>0x12e0</code>。</p>
</div>
</div>
</div>
</section>

`sys_write` 完成后返回写出的字节数。`syscall` 把结果赋给 `p->trapframe->a0`，而不是仅仅让某个临时 C 表达式保留它。原因是返回用户态时，汇编将从这个槽位恢复真实 `a0`；按照 RISC-V C 调用约定，用户会把它理解为 `write` 的返回值。

<section class="lecture-slide rag-ppt" id="s4128" aria-labelledby="s4128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4128-original" title="GDB 单步 68:48 · finish 返回了 2，下一步还要看赋值"><img src="assets/screen.local/s081-06-s4128.webp" width="777" height="495" alt="GDB 单步 68:48：下面先用 down 回到 sys_write，再用 finish 执行到它返回。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4128" title="从 68:48 打开原片（新标签页，原站可能有声音）" aria-label="从 68:48 打开原片（新标签页，原站可能有声音）"><time>68:48</time></a></div></header>
<div>
<h4 id="s4128-title">finish 返回了 2，下一步还要看赋值</h4>
<p>下面先用 <code>down</code> 回到 <code>sys_write</code>，再用 <code>finish</code> 执行到它返回。<code>Value returned is $25 = 2</code> 中 <code>$25</code> 是 GDB 的结果编号；上面的高亮行说明还要把返回值放进用户能取回的槽。</p>
</div>
</div>
</div>
</section>

因此 trapframe 并非永远冻结的“原寄存器照片”：对于系统调用，内核会有意改写返回值槽。随后打印这个字段得到 2，表明这次输出完成了两个字节。

## 沿返回路径布置下一次入口

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　返回之前，先为下一次陷入布置现场

回到 `usertrap` 后，再检查进程是否已经被终止；shell 仍可继续，于是调用 `usertrapret`。之前多次说过“内核进入用户态前已经准备好某个值”，现在终于看到集中准备这些值的地方。

<section class="lecture-slide rag-ppt" id="s4155" aria-labelledby="s4155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4155-original" title="GDB 单步 69:15 · 再打印一次，确认已经写回 trapframe"><img src="assets/screen.local/s081-06-s4155.webp" width="777" height="495" alt="GDB 单步 69:15：next 后位置变成 usertrap 第 76 行。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4155" title="从 69:15 打开原片（新标签页，原站可能有声音）" aria-label="从 69:15 打开原片（新标签页，原站可能有声音）"><time>69:15</time></a></div></header>
<div>
<h4 id="s4155-title">再打印一次，确认已经写回 trapframe</h4>
<p><code>next</code> 后位置变成 <code>usertrap</code> 第 76 行。此时重新打印 <code>p-&gt;trapframe-&gt;a0</code> 得到 <code>$26 = 2</code>；这是写回后读出的字节数。接下来检查进程是否被杀死，再决定能不能返回。</p>
</div>
</div>
</div>
</section>

第一步关闭中断。接下来会把 `stvec` 改回用户陷入入口 `uservec`，但 CPU 暂时还在内核里。若在这个窗口发生中断，它就会错误地进入预期用户态现场的入口，破坏内核状态。所以从切换 `stvec` 开始，一直到最终 `sret`，都要维持这个过渡窗口的约束。

<section class="lecture-slide rag-ppt" id="s4215" aria-labelledby="s4215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4215-original" title="源码走读 70:15 · 改 stvec 以前，先关中断"><img src="assets/screen.local/s081-06-s4215.webp" width="670" height="251" alt="源码走读 70:15：高亮行是 intr_off()，下一段才写 TRAMPOLINE + (uservec - trampoline)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4215" title="从 70:15 打开原片（新标签页，原站可能有声音）" aria-label="从 70:15 打开原片（新标签页，原站可能有声音）"><time>70:15</time></a></div></header>
<div>
<h4 id="s4215-title">改 stvec 以前，先关中断</h4>
<p>高亮行是 <code>intr_off()</code>，下一段才写 <code>TRAMPOLINE + (uservec - trampoline)</code>。中间这段时间 CPU 还在内核里，入口却即将按来自用户态的情况布置，所以要避免中断闯入。</p>
</div>
</div>
</div>
</section>

之后填写 trapframe 中给下一次入口使用的字段：当前内核页表的 `satp` 值、本进程的内核栈顶、`usertrap` 地址，以及从 `tp` 读取的 hartid。尤其是 `tp`，用户程序可以改动它，因此下一次陷入时不能相信硬件里留下的用户值，而要从受保护的字段恢复内核所需的值。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　哪些必须用汇编，哪些可以留给 C？

<section class="lecture-slide rag-ppt" id="s4320" aria-labelledby="s4320-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4320-original" title="源码走读 72:00 · 入口读过的四个 kernel 字段在这里重填"><img src="assets/screen.local/s081-06-s4320.webp" width="777" height="200" alt="源码走读 72:00：沿着四行赋值读：r_satp() 留下内核页表，kstack + PGSIZE 给出栈顶，usertrap 是要跳入的 C 入口，高亮的 r_tp() 记下核心号。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）" aria-label="从 72:00 打开原片（新标签页，原站可能有声音）"><time>72:00</time></a></div></header>
<div>
<h4 id="s4320-title">入口读过的四个 kernel 字段在这里重填</h4>
<p>沿着四行赋值读：<code>r_satp()</code> 留下内核页表，<code>kstack + PGSIZE</code> 给出栈顶，<code>usertrap</code> 是要跳入的 C 入口，高亮的 <code>r_tp()</code> 记下核心号。夹在结构体里的用户 <code>epc</code> 另有用途，不在这四行里。</p>
</div>
</div>
</div>
</section>

**学生问：** 为什么不在 trampoline 中顺便保存 `sepc`，而要等到 `usertrap`？Robert 说，可以这样改；当前 xv6 恰好在 C 中做这一步，他并不认为这里存在非如此不可的强理由。

但通用寄存器不同：一进入 C，编译器就可能生成修改它们的指令。所以这些寄存器必须在进入 C 前，由可精确控制的汇编保存。`sepc` 不会因为普通编译器分配寄存器而被随意改动，只要在可能覆盖它的事件之前保存即可。这里区分的是“必须在边界前完成的工作”和“可以选择放在哪里的工作”。

<section class="lecture-slide rag-ppt" id="s4368" aria-labelledby="s4368-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4368-original" title="源码走读 72:48 · 问答时回翻：哪一步从汇编留到了 C？"><img src="assets/screen.local/s081-06-s4368.webp" width="722" height="456" alt="源码走读 72:48：最下方蓝色选中 p-&gt;trapframe-&gt;epc = r_sepc()。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4368" title="从 72:48 打开原片（新标签页，原站可能有声音）" aria-label="从 72:48 打开原片（新标签页，原站可能有声音）"><time>72:48</time></a></div></header>
<div>
<h4 id="s4368-title">问答时回翻：哪一步从汇编留到了 C？</h4>
<p>最下方蓝色选中 <code>p-&gt;trapframe-&gt;epc = r_sepc()</code>。这里是编辑器回到入口解释分工，并不是程序又陷入了一次。通用寄存器更早就已保存，控制寄存器 <code>sepc</code> 则到这里才复制。</p>
</div>
</div>
</div>
</section>

返回准备继续修改 `sstatus`。清除 `SPP`，表示下次 `sret` 应回到用户模式；设置 `SPIE`，准备好陷入返回时恢复的中断使能状态。再把 trapframe 中保存的用户 `epc` 写回硬件 `sepc`，供最终 `sret` 取用。

<section class="lecture-slide rag-ppt" id="s4455" aria-labelledby="s4455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4455-original" title="源码走读 74:15 · 返回到哪一级，返回到哪条指令？"><img src="assets/screen.local/s081-06-s4455.webp" width="691" height="262" alt="源码走读 74:15：先清 SSTATUS_SPP，再置 SSTATUS_SPIE，最后由高亮的 w_sstatus(x) 写回。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4455" title="从 74:15 打开原片（新标签页，原站可能有声音）" aria-label="从 74:15 打开原片（新标签页，原站可能有声音）"><time>74:15</time></a></div></header>
<div>
<h4 id="s4455-title">返回到哪一级，返回到哪条指令？</h4>
<p>先清 <code>SSTATUS_SPP</code>，再置 <code>SSTATUS_SPIE</code>，最后由高亮的 <code>w_sstatus(x)</code> 写回。下面另一条 <code>w_sepc</code> 写的是地址；返回时的权限与执行位置要分别安排。</p>
</div>
</div>
</div>
</section>

最后还要构造即将写入 `satp` 的页表编码。Robert 起初口头说成内核页表，随即纠正：现在正在返回用户空间，因此这里准备的是**用户页表**。准备编码可以在 C 中完成，真正切换则必须等到了 trampoline 再做。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　为什么不能在 usertrapret 中直接换页表？

如果仍在普通 `usertrapret` C 函数里就切到用户页表，下一条指令及其栈环境可能立刻失去映射。两边页表都把 trampoline 的同一虚拟地址映射到同一物理页，所以必须先进入这座“桥”，再更换 `satp`。

<section class="lecture-slide rag-ppt" id="s4515" aria-labelledby="s4515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4515-original" title="源码走读 75:15 · 别把上面保存的内核页表传回去"><img src="assets/screen.local/s081-06-s4515.webp" width="723" height="244" alt="源码走读 75:15：高亮行 MAKE_SATP(p-&gt;pagetable) 用的是进程的用户页表。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4515" title="从 75:15 打开原片（新标签页，原站可能有声音）" aria-label="从 75:15 打开原片（新标签页，原站可能有声音）"><time>75:15</time></a></div></header>
<div>
<h4 id="s4515-title">别把上面保存的内核页表传回去</h4>
<p>高亮行 <code>MAKE_SATP(p-&gt;pagetable)</code> 用的是进程的用户页表。到最末两行才把 <code>userret</code> 的页内偏移加到 <code>TRAMPOLINE</code> 上，并把刚构造好的编码作为第二个参数传入。</p>
</div>
</div>
</div>
</section>

`usertrapret` 计算目标地址：把 `userret` 相对 `trampoline` 的偏移，加到高地址 `TRAMPOLINE` 上。这样得到的是返回汇编在高地址映射中的入口，而不只是它在内核直接映射中的符号地址。然后把这个数转为函数指针，用两个参数调用：`TRAPFRAME` 在 `a0`，用户 `satp` 在 `a1`。

<section class="lecture-slide rag-ppt" id="s4575" aria-labelledby="s4575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4575-original" title="源码走读 76:15 · 把 C 的两个实参与汇编的两个寄存器对齐"><img src="assets/screen.local/s081-06-s4575.webp" width="649" height="668" alt="源码走读 76:15：下窗蓝底的调用按 TRAPFRAME, satp 排列。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4575" title="从 76:15 打开原片（新标签页，原站可能有声音）" aria-label="从 76:15 打开原片（新标签页，原站可能有声音）"><time>76:15</time></a></div></header>
<div>
<h4 id="s4575-title">把 C 的两个实参与汇编的两个寄存器对齐</h4>
<p>下窗蓝底的调用按 <code>TRAPFRAME, satp</code> 排列。再看上窗入口注释，<code>a0</code> 是保存区地址，<code>a1</code> 是用户页表编码；所以真正换表的是 <code>csrw satp,a1</code>，不是写入 <code>a0</code>。</p>
</div>
</div>
</div>
</section>

Robert 继续执行至 trampoline，再检查 QEMU 页表，最初仍是大的内核页表。返回汇编执行 `csrw satp, a1`，切换后再看 `info mem`，映射重新缩成用户的那几页。当前指令仍在 trampoline 上，所以不会因为页表切换而失去下一条指令。

<section class="lecture-slide rag-ppt" id="s4635" aria-labelledby="s4635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4635-original" title="GDB 单步 77:15 · 按 pc 反汇编返回跳板"><img src="assets/screen.local/s081-06-s4635.webp" width="781" height="192" alt="GDB 单步 77:15：x/6i $pc 从 0x3ffffff090 开始，依次是写 satp、sfence.vma、读偏移 112、写 sscratch。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4635" title="从 77:15 打开原片（新标签页，原站可能有声音）" aria-label="从 77:15 打开原片（新标签页，原站可能有声音）"><time>77:15</time></a></div></header>
<div>
<h4 id="s4635-title">按 pc 反汇编返回跳板</h4>
<p><code>x/6i $pc</code> 从 <code>0x3ffffff090</code> 开始，依次是写 <code>satp</code>、<code>sfence.vma</code>、读偏移 112、写 <code>sscratch</code>。先记下后两条的地址，稍后可以判断某次寄存器检查是在它们之前还是之后。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4665" aria-labelledby="s4665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4665-original" title="QEMU 页表 77:45 · 这次是从大表换回六项小表"><img src="assets/screen.local/s081-06-s4665.webp" width="641" height="376" alt="QEMU 页表 77:45：新一条 (qemu) info mem 上面还留着内核表的结尾，下面已经是最初那六行。" /></figure>
<div><span>QEMU 页表</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4665" title="从 77:45 打开原片（新标签页，原站可能有声音）" aria-label="从 77:45 打开原片（新标签页，原站可能有声音）"><time>77:45</time></a></div></header>
<div>
<h4 id="s4665-title">这次是从大表换回六项小表</h4>
<p>新一条 <code>(qemu) info mem</code> 上面还留着内核表的结尾，下面已经是最初那六行。两次输出都能找到 <code>0x3ffffff000 → 0x80007000</code>；刚才那条换表指令与后继指令都在这页内。</p>
</div>
</div>
</div>
</section>

接下来要为最后的 `a0` 交换做准备：从 trapframe 中取出应交给用户的 `a0`，暂存到 `sscratch`。此时真实 `a0` 还不能恢复，因为它仍是读取整个 trapframe 的基址。真正最后一刻再交换，才能两头兼顾。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　“保存的 a0”此时已经是返回值

具体来说，`a0` 指向 `TRAPFRAME`，偏移 112 的字段保存待恢复的用户 `a0`。汇编把它读到临时寄存器，再写进 `sscratch`。接着从 trapframe 逐个恢复其他用户寄存器。越往后，能再拿来当内核临时变量的寄存器就越少，因此这段必须严格按安排执行。

<section class="lecture-slide rag-ppt" id="s4695" aria-labelledby="s4695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4695-original" title="源码走读 78:15 · 为什么先把返回值绕道 t0 和 sscratch？"><img src="assets/screen.local/s081-06-s4695.webp" width="572" height="350" alt="源码走读 78:15：ld t0,112(a0) 取出将来要交回的 a0，再用 csrw sscratch,t0 暂存。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4695" title="从 78:15 打开原片（新标签页，原站可能有声音）" aria-label="从 78:15 打开原片（新标签页，原站可能有声音）"><time>78:15</time></a></div></header>
<div>
<h4 id="s4695-title">为什么先把返回值绕道 t0 和 sscratch？</h4>
<p><code>ld t0,112(a0)</code> 取出将来要交回的 <code>a0</code>，再用 <code>csrw sscratch,t0</code> 暂存。紧随其后的 <code>ld ra,40(a0)</code>、<code>ld sp,48(a0)</code> 仍得用真实的 <code>a0</code> 寻址，不能提前覆盖它。</p>
</div>
</div>
</div>
</section>

**学生确认：** trapframe 的 `a0` 槽现在是不是系统调用返回值，而不是原来传入的参数？Robert 认可这个区分。他前面一直口头叫它“保存的用户 a0”，但 `syscall` 已将它覆盖为希望 shell 看见的返回值。他认为这个返回值此刻已经在 `sscratch` 里，并当场打印，确实得到 2。

<section class="lecture-slide rag-ppt" id="s4794" aria-labelledby="s4794-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4794-original" title="GDB 单步 79:54 · 读到了 2，但此刻哪条指令还没执行？"><img src="assets/screen.local/s081-06-s4794.webp" width="783" height="190" alt="GDB 单步 79:54：状态栏 PC: 0x3ffffff094 对应 sfence.vma。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4794" title="从 79:54 打开原片（新标签页，原站可能有声音）" aria-label="从 79:54 打开原片（新标签页，原站可能有声音）"><time>79:54</time></a></div></header>
<div>
<h4 id="s4794-title">读到了 2，但此刻哪条指令还没执行？</h4>
<p>状态栏 <code>PC: 0x3ffffff094</code> 对应 <code>sfence.vma</code>。在这里查得 <code>a0=0x3fffffe000</code>、<code>sscratch=2</code>，可下一条取偏移 112 的指令在 <code>…098</code>，再下一条写 <code>sscratch</code> 的指令在 <code>…09c</code>。这个 2 还不是那次写入的证据。</p>
</div>
</div>
</div>
</section>

这个例子恰好让入参 fd 和返回字节数同为 2，容易掩盖语义变化。进入时的 2 表示向哪个文件描述符写；返回时的 2 表示写了多少字节。二者经过同一个寄存器槽，但不是同一项含义。

> **编者核图：** 79:54 画面中，`pc` 还指向 `0x3ffffff094` 的 `sfence.vma`，返回路径上的 `ld t0,112(a0)` 和 `csrw sscratch,t0` 尚未执行。这次读到的 2 与入口交换留下的 fd 相符，单凭它不能证明返回值已经装入。继续到末尾的交换指令前再读，才能核对这次恢复。

<section class="lecture-slide rag-ppt" id="s4807" aria-labelledby="s4807-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4807-original" title="GDB 单步 80:07 · 让程序一直跑到最后一次交换前"><img src="assets/screen.local/s081-06-s4807.webp" width="779" height="187" alt="GDB 单步 80:07：上方查寄存器后，直到这一步才出现 c 和 Continuing。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4807" title="从 80:07 打开原片（新标签页，原站可能有声音）" aria-label="从 80:07 打开原片（新标签页，原站可能有声音）"><time>80:07</time></a></div></header>
<div>
<h4 id="s4807-title">让程序一直跑到最后一次交换前</h4>
<p>上方查寄存器后，直到这一步才出现 <code>c</code> 和 <code>Continuing</code>。断点 3 命中 <code>0x3ffffff10a</code> 的 <code>csrrw</code>，说明刚才那串恢复指令已经走过，真正的交换还没做。</p>
</div>
</div>
</div>
</section>

Robert 跳过成排的恢复指令，再查看寄存器。`sp` 已回到用户的低地址，`a1` 又是输出缓冲区指针，`a2` 仍是字节数。此时只剩 `a0` 还装着 trapframe 指针，最后的交换将完成它的恢复。

<section class="lecture-slide rag-ppt" id="s4845" aria-labelledby="s4845-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4845-original" title="GDB 单步 80:45 · sp、a1 和 a2 都回来了，a0 仍是例外"><img src="assets/screen.local/s081-06-s4845.webp" width="639" height="293" alt="GDB 单步 80:45：从上往下找到 sp=0x3f80、a1=0x12e0、a2=2，和陷入前逐一相符。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4845" title="从 80:45 打开原片（新标签页，原站可能有声音）" aria-label="从 80:45 打开原片（新标签页，原站可能有声音）"><time>80:45</time></a></div></header>
<div>
<h4 id="s4845-title">sp、a1 和 a2 都回来了，a0 仍是例外</h4>
<p>从上往下找到 <code>sp=0x3f80</code>、<code>a1=0x12e0</code>、<code>a2=2</code>，和陷入前逐一相符。高亮的 <code>a0</code> 却还是 <code>0x3fffffe000</code>；它一直要作为恢复其他寄存器的基址。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　最后一次交换，再执行 sret

执行 `csrrw a0, sscratch, a0` 之前，`a0` 是 trapframe 指针，`sscratch` 是返回值 2。执行以后，`a0` 成为 2，`sscratch` 又成为 trapframe 地址。这个地址将一直留在特殊寄存器里，等用户下次陷入时，给入口提供第一个可用的保存区指针。

<section class="lecture-slide rag-ppt" id="s4915" aria-labelledby="s4915-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4915-original" title="GDB 单步 81:55 · 同一对寄存器，单步前后交换了角色"><img src="assets/screen.local/s081-06-s4915.webp" width="614" height="440" alt="GDB 单步 81:55：先看 stepi 前的 $sscratch 与 $a0：一个是 2，一个是保存区地址。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4915" title="从 81:55 打开原片（新标签页，原站可能有声音）" aria-label="从 81:55 打开原片（新标签页，原站可能有声音）"><time>81:55</time></a></div></header>
<div>
<h4 id="s4915-title">同一对寄存器，单步前后交换了角色</h4>
<p>先看 <code>stepi</code> 前的 <code>$sscratch</code> 与 <code>$a0</code>：一个是 2，一个是保存区地址。执行后箭头到了 <code>sret</code>，再读得 <code>a0=2</code>、<code>sscratch=0x3fffffe000</code>。上面第一次把寄存器名输错得到的 0 不参与比较。</p>
</div>
</div>
</div>
</section>

现在 CPU 还在监管者模式，`pc` 也还指向 trampoline。最后一条 `sret` 才完成模式和控制流的返回：按此前准备的 `SPP` 回到 U 态，把 `sepc` 复制到 `pc`，并恢复相应的中断使能状态。

<section class="lecture-slide rag-ppt" id="s4956" aria-labelledby="s4956-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4956-original" title="GDB 单步 82:36 · 返回地址已就绪，pc 却还在高处"><img src="assets/screen.local/s081-06-s4956.webp" width="562" height="297" alt="GDB 单步 82:36：print/x $sepc 得到 0xdea，末尾真正的 print/x $pc 得到 0x3ffffff10e。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=4956" title="从 82:36 打开原片（新标签页，原站可能有声音）" aria-label="从 82:36 打开原片（新标签页，原站可能有声音）"><time>82:36</time></a></div></header>
<div>
<h4 id="s4956-title">返回地址已就绪，pc 却还在高处</h4>
<p><code>print/x $sepc</code> 得到 <code>0xdea</code>，末尾真正的 <code>print/x $pc</code> 得到 <code>0x3ffffff10e</code>。中间把名字打成 <code>$px</code> 的输出不能用来判断执行位置；两个有效地址此刻还不相等。</p>
</div>
</div>
</div>
</section>

单步执行后，GDB 显示 `pc=0xdea`。回看 `sh.asm`，这个地址恰好是 `write` 封装中的 `ret`，即 `0xde6` 那条四字节 `ecall` 的后继。真实 `a0` 也保留了预期返回值 2。接下来这条普通 `ret`，才把控制流从用户态 `write` 封装交还 shell。

<section class="lecture-slide rag-ppt" id="s5000" aria-labelledby="s5000-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5000-original" title="GDB 单步 83:20 · 执行 sret 后，箭头指着另一条 ret"><img src="assets/screen.local/s081-06-s5000.webp" width="518" height="263" alt="GDB 单步 83:20：下方 stepi 之后，pc=0xdea、a0=2。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=5000" title="从 83:20 打开原片（新标签页，原站可能有声音）" aria-label="从 83:20 打开原片（新标签页，原站可能有声音）"><time>83:20</time></a></div></header>
<div>
<h4 id="s5000-title">执行 sret 后，箭头指着另一条 ret</h4>
<p>下方 <code>stepi</code> 之后，<code>pc=0xdea</code>、<code>a0=2</code>。箭头右端写的是普通 <code>ret</code>：特权级转换已经完成，这条仍待执行的指令只负责回到 shell 的调用点。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5018" aria-labelledby="s5018-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5018-original" title="源码走读 83:38 · 回到 sh.asm 核对返回落点"><img src="assets/screen.local/s081-06-s5018.webp" width="700" height="220" alt="源码走读 83:38：在 write 条目里从 de6 的 ecall 往下找，蓝灰色选中的 dea 正是 ret。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=5018" title="从 83:38 打开原片（新标签页，原站可能有声音）" aria-label="从 83:38 打开原片（新标签页，原站可能有声音）"><time>83:38</time></a></div></header>
<div>
<h4 id="s5018-title">回到 sh.asm 核对返回落点</h4>
<p>在 <code>write</code> 条目里从 <code>de6</code> 的 <code>ecall</code> 往下找，蓝灰色选中的 <code>dea</code> 正是 <code>ret</code>。这与先前在进程的 <code>epc</code> 上加 4、最后把 <code>sepc</code> 交给 <code>pc</code> 的结果吻合。</p>
</div>
</div>
</div>
</section>

**学生追问：** 之前关掉的中断是谁重新打开的？Robert 回答，是最后执行的 `sret`，配合先前设置好的状态；他刚才讲最后一步时漏提了这点。不能让用户程序可能长时间运行时，设备中断也一直被屏蔽。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:30　总结、设计问题与 UIE 的未定回答

补完中断问题后，Robert 总结：系统调用在接口上刻意像一次函数调用，实际用户—内核转换却复杂得多。一大部分复杂性来自隔离：内核不能信任用户空间提供的环境；另一部分来自硬件希望保持简单而快速，把许多选择交给软件。

xv6 采用了我们刚刚看到的方案，但它不是唯一方案。值得继续想三个问题：能否重组硬件或软件，让整个过程更简单？能否减少保存、映射或切换成本，让它更快？恶意用户程序能否利用其中某一步突破隔离？这些问题比单纯背诵函数调用链更接近入口设计的本质。

**最后一位学生问：**`sstatus` 里似乎还有 UIE，为什么这里用的是 SIE 一类的位，而不用 UIE？Robert 明确表示自己不知道 UIE 的细节。他回到 `usertrapret`，指出代码设置的是 `SPIE`，全称 supervisor previous interrupt enable，并**猜测** `sret` 会把这个位复制到控制用户态中断的某个位，可能是 UIE。学生表示理解，录像随后结束。

<section class="lecture-slide rag-ppt" id="s5235" aria-labelledby="s5235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5235-original" title="源码走读 87:15 · 最后的问题：SPIE 究竟交给谁？"><img src="assets/screen.local/s081-06-s5235.webp" width="691" height="238" alt="源码走读 87:15：对照 x |= SSTATUS_SPIE 和随后的 w_sstatus(x)，这段 C 并没有写 UIE。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/T26UuauaxWA?t=5235" title="从 87:15 打开原片（新标签页，原站可能有声音）" aria-label="从 87:15 打开原片（新标签页，原站可能有声音）"><time>87:15</time></a></div></header>
<div>
<h4 id="s5235-title">最后的问题：SPIE 究竟交给谁？</h4>
<p>对照 <code>x |= SSTATUS_SPIE</code> 和随后的 <code>w_sstatus(x)</code>，这段 C 并没有写 UIE。旁边的注释描述想达到的效果，不是在定义位的复制方向；<code>sret</code> 的具体规则要查特权规范。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 这段必须保留为课堂未确认的猜测，不能把它写成规范结论。S 态陷入返回的实际规则是 **`SIE ← SPIE`**，随后 `SPIE` 置 1；并不是复制到 UIE。送往较高特权级的中断在 CPU 处于较低级别时，还有相应全局使能规则，不能仅看“user”这个名字推断。当前 xv6 返回路径没有通过 UIE 完成这里的恢复。进一步机制见课程资料 §4.1 与后续中断讲座。

## 来源、校订与覆盖说明

- **V6：** Robert Morris 主讲，David Morejon 频道发布，*6.S081 Fall 2020 Lecture 6: Isolation & System Call Entry/Exit*，上传日期 2020-09-23，时长 87:30。视频定位见本讲视频元数据及课程页；没有取得人工字幕，使用英文原语言自动字幕 `en-orig`，未使用自动翻译字幕。
- **文字范围：** 完整读取 2,298 条正规化字幕，按顺序自主译述为 29 个阅读窗口，保留全部可辨认的技术推导、演示和问答；不是逐字翻译。开头 0–2.320 秒无字幕，不补写发言；最后字幕显示终点为 87:31.840，比视频长 1.840 秒，时间轴按 87:30 封顶。口头重复、停顿及字幕误识别的 `[Music]` 不作新的课堂事件。
- **S6：** MIT 课程团队，[官方本讲提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-internal.txt)，用于核对 GDB 命令、地址、函数名。共享存档的 Last-Modified 为 2025-09-05，历史 URL 不保证与录课工作树逐字相同。提纲不在课程资料中重复翻译。
- **C2020：** 上游 [2020 固定参考提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，辅助核对寄存器布局、`userret` 参数、返回值与 `sstatus` 位。**该快照不是已确认的录课工作树，也不代表 traps 等实验分支。** 课堂地址仅属于所演示二进制。
- **技术校订：** `sat p`、`st vac`、`scpc`、`s scratch`、`userback`、`user trap red` 等 ASR 词按源码校为 `satp`、`stvec`、`sepc`、`sscratch`、`uservec`、`usertrapret`。课堂对 `PTE_U`、页表方向的自我更正已保留；“32 个都保存”“第八槽”“SPIE 复制到 UIE”分别单独说明。课堂和教材使用“除零”作异常泛例，RISC-V 整数除零实际不陷入，见课程资料导言。
- **R-S / R-M（编者校核）：** [RISC-V Supervisor 文档](https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html)核对 `SIE ← SPIE`、U 态下 S 级中断条件和 `SUM`；[M 扩展](https://docs.riscv.org/reference/isa/v20260120/unpriv/m-st-ext.html)核对整数除零。文档版本为 20260120，仅用于显式校注，不作为课堂在 2020 年讲过这些文字的依据。
- **许可边界：** 视频与画面据授权用于个人非商业学习，本页按讲授顺序自主译述；MIT 课程网页的 CC BY 3.0 US 不自动延伸到该外链视频。教材翻译及其 MIT 许可见[课程资料](#/c/mit-6.s081-2020/lec/lec06?v=materials)。来源文件、校订证据与段落覆盖记录见本讲 `sources/`。
- **动手状态：** GDB/QEMU 操作是录像中讲者的演示，此处未重新运行 xv6，显示值与地址按本次录课记录。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 6 讲实录](https://youtu.be/T26UuauaxWA)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
