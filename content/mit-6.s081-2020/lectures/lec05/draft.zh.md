---
source: MIT 6.S081 Fall 2020 LEC 5 英文自动字幕、原片关键帧与课堂 slides
video: RISC-V Calling Convention and Stack Frames · 75:08 · Nicolas Kaashoek
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 25 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 5 讲 · 中文译稿

`sum_to(5)` 算出 15，外面再乘二，应该得到 30。如果只删掉保存和恢复返回地址的几条指令，乘法照样能算对，为什么调用者却再也拿不到结果？Nicolas Kaashoek 用同一份演示内核，把 C、汇编、寄存器和栈帧连起来看。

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

## 从 syscall 实验到处理器认识的指令

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　syscall 实验交流：一行被误删的继承逻辑

课堂先确认音频是否正常，然后延续上一周交流 util 实验的方式，请同学分享刚交的 syscall 实验：遇到什么有趣现象、难查的 bug，或者让自己绕了一大圈的小错误。这里暂时还没有开始讲调用约定。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="课表课件 p.1 · 从上一份实验的 bug 到这堂课的调试工具"><img src="assets/slides.local/s081-05-p01.webp" width="1318" height="924" alt="课表课件 p.1：首项 Syscall lab? 后面是问号，先听同学还原出错经过。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表课件 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">从上一份实验的 bug 到这堂课的调试工具</h4>
<p>首项 <code>Syscall lab?</code> 后面是问号，先听同学还原出错经过。后五项从处理器能看懂的指令一路排到结构体；中间的寄存器和栈帧，正是后来在 GDB 里找参数、找返回位置的线索。</p>
</div>
</div>
</div>
</section>

一位同学说，自己的跟踪功能原本已经能运行，后来修改别处，再测试时却发现经过 `fork` 后的行为不对。他一直以为继承逻辑早已写好，因此花了很多时间查其他地方，最后才发现自己不知什么时候删掉了复制 tracing mask 的那一行。问题不是对 `fork` 的理解突然失效，而是一个已经正确的修改在后续编辑中丢失了。

这段交流中，讲者几次觉得学生的声音断断续续，询问其他人能否听清；其他同学表示自己能听到，判断是讲者这一端的音频问题。随后有一段连接调整和等待。恢复后，讲者继续邀请大家发言，并开玩笑问这个实验是否糟糕到应该从课程里删掉。

另一位同学提出，实验让自己意识到“执行顺序很重要”。他在 `syscall` 路径里提前做了 mask 相关计算，结果其他系统调用的跟踪看起来正确，偏偏 `trace` 自己不对。这一问题在下一段继续解释。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　trace 的时序与内核 printf 的区别

第二位同学继续说，后来在助教提醒下调整计算和跟踪的先后顺序，才解决 `trace` 自己没有按预期被记录的问题。讲者借此强调，页表实验同样很容易因先后顺序出错：先改了一个值，再试图利用它原来的含义，可能已经来不及。

> **编者说明：** 这段 ASR 对“计算 mask”与“执行 trace”的短语有重复和断裂。可以确定的是同学在讨论读取跟踪状态的时机，不据此还原他未展示的代码。`trace` 本身会改变 mask，因此在其实现执行前后读取 mask，可能观察到不同状态。

另一位同学说，自己在内核里放了很多调试 `printf`，又把所有 trace 位都打开，看到大量跟踪输出。他猜测这些是不是来自内核打印时对控制台的读写，进而问：**为什么内核里也能用 printf？它是不是也调用了系统调用？**

讲者先建议查看内核的 `printf.c`，并坦言自己最近没有细读这段实现。另一位课程人员补充关键结论：**内核 printf 不通过系统调用完成打印，所以它本身不应该出现在 syscall trace 中。** 学生于是接受了“那些跟踪记录可能来自别处”的解释，而不是继续把相关性当作因果。

> **编者核对：** 2020 参考快照中的 `kernel/printf.c` 通过 `consputc` 输出，`kernel/console.c` 再调用 `uartputc_sync`，没有在这个打印路径上重新发起用户态系统调用。

随后讲者转入正题：今天是偏实践的一课，目标是认识 RISC-V、汇编语言和调用约定。它对正在做的页表实验并非最核心，却是随后 traps 实验中调试栈、理解 trapframe 和实现相关功能的重要准备。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　从 C 源码到处理器执行的指令

讲者先用一个含 `main`、打印和退出的简单 C 程序说明抽象层次。人阅读 C 时能看见函数和语句，但处理器并不直接理解 C。汇编已经更接近处理器，真正被机器解释的则是指令的二进制编码。

画面展示一块 SiFive 开发板，并圈出其中的处理器。“这是一颗 RISC-V 处理器”意味着它理解 RISC-V 的指令集架构，也就是 ISA。每条机器指令有相应编码；处理器遇到这种编码，便执行规定的操作。C 代码必须经过编译、汇编以及链接等环节，才能进入这一层。

<section class="lecture-slide rag-ppt" id="s0467" aria-labelledby="s0467-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0467-original" title="现场板书 07:47 · 有了 C 代码，板上的芯片还缺什么？"><img src="assets/screen.local/s081-05-s0467.webp" width="1175" height="439" alt="现场板书 07:47：左上写的是 main 里的打印和退出，右边蓝圈标出开发板上的处理器。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=467" title="从 07:47 打开原片（新标签页，原站可能有声音）" aria-label="从 07:47 打开原片（新标签页，原站可能有声音）"><time>07:47</time></a></div></header>
<div>
<h4 id="s0467-title">有了 C 代码，板上的芯片还缺什么？</h4>
<p>左上写的是 <code>main</code> 里的打印和退出，右边蓝圈标出开发板上的处理器。中间刚写下 <code>ISA</code>：不能把左边的函数名送给芯片，得先找出芯片约定的指令及编码。</p>
</div>
</div>
</div>
</section>

课堂用简图把主干写成 **C → assembly → binary**，暂不深入编译器和链接器的内部细节。讲者提醒大家，运行 `make qemu` 后目录里出现的许多 `.o`，就是这个过程中的目标文件；而 `.S`/`.s` 是汇编源文件。syscall 实验已经让大家接触过相关东西：`user/usys.pl` 生成的 `user/usys.S` 中有系统调用入口的汇编指令。

> **编者说明：** `.o` 不只是可以直接开跑的一串指令，它通常还含符号、重定位等信息；需要链接成内核或用户程序。课堂是在概览编译链，不是给出目标文件格式的完整定义。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="课表课件 p.2 · 把 .S 和 .o 放回编译流程"><img src="assets/slides.local/s081-05-p02.webp" width="1800" height="1018" alt="课表课件 p.2：先沿 C → Asm → Binary 横着读，再看箭头下的文件后缀。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表课件 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">把 .S 和 .o 放回编译流程</h4>
<p>先沿 <code>C → Asm → Binary</code> 横着读，再看箭头下的文件后缀。板书把目标文件放在 Binary 一侧，强调其中已有编码；它还可能留下等链接时再确定的地址。下面的加法、乘法是汇编操作的例子。</p>
</div>
</div>
</div>
</section>

这一层的重点是建立联系：以后在 GDB 中看到寄存器、机器地址和反汇编时，看到的仍是自己那段 C 程序的执行，只是编译器已经把高层结构转换成了更细的操作。

## 给编译器选定一套指令集

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　汇编的低层结构与 RISC-V、x86 的区别

汇编看起来比 C 松散得多：通常是一行行加法、乘法、跳转和标签。C 里的循环、局部变量和函数定义不会以同样的外观存在；循环由控制转移组织，函数入口可以表现为一个标签。C++ 等编译型语言也会走到机器指令这一层，所以这不是 C 独有的转换。

讲者接着问，为什么课程一直强调“RISC-V 汇编”，而不只说“汇编”？因为汇编语言和目标 ISA 相关。2020 年同学日常使用的个人电脑很可能是 Intel 或 AMD 的 x86-64 机器，并不是课程里 QEMU 模拟的 RISC-V。两种架构都能算术、访问内存和跳转，但指令编码、寄存器以及具体语义不同，不能把一套汇编直接交给另一种处理器执行。

RISC-V 名称中的 RISC 表示精简指令集；讲者把 x86-64 作为复杂指令集 CISC 的例子。接下来要比较的不是“能不能计算”，而是指令集合怎样组织、每条指令的工作范围，以及为了兼容历史软件积累了多少复杂性。

<section class="lecture-slide rag-ppt" id="s0709" aria-labelledby="s0709-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0709-original" title="现场板书 11:49 · 为什么一段汇编要冠上处理器架构的名字？"><img src="assets/screen.local/s081-05-s0709.webp" width="1213" height="260" alt="现场板书 11:49：左边把 RISC-V 连到精简指令集，右边在 x86-64 下写了 Intel、AMD。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=709" title="从 11:49 打开原片（新标签页，原站可能有声音）" aria-label="从 11:49 打开原片（新标签页，原站可能有声音）"><time>11:49</time></a></div></header>
<div>
<h4 id="s0709-title">为什么一段汇编要冠上处理器架构的名字？</h4>
<p>左边把 RISC-V 连到精简指令集，右边在 x86-64 下写了 Intel、AMD。后两个是厂商，前两个才是这里比较的指令集；相同的 C 程序可以分别为它们编译。</p>
</div>
</div>
</div>
</section>

为表现这种差别，讲者提到 Intel 手册非常庞大，有多卷文档。这个对比是帮助大家理解为什么课程选用相对容易查阅的 RISC-V，而不是要求大家先熟悉完整的 x86-64 指令体系。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　查阅 ISA 文档，以及“简单”的含义

讲者继续以手册体量和历史增长速度作对比，板书提到 x86 的大量指令和长期增加新指令的现象。他随后打开课程网站的参考资料页，指向 RISC-V 的非特权与特权 ISA 文档：不要求同学背下每一条指令，但遇到陌生指令，应该知道去哪里核对语义。

<section class="lecture-slide rag-ppt" id="s0783" aria-labelledby="s0783-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0783-original" title="查阅规范 13:03 · 查一条指令和查一个参数，入口不同"><img src="assets/screen.local/s081-05-s0783.webp" width="958" height="174" alt="查阅规范 13:03：看 RISC-V 小标题下最后三条链接。" /></figure>
<div><span>查阅规范</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=783" title="从 13:03 打开原片（新标签页，原站可能有声音）" aria-label="从 13:03 打开原片（新标签页，原站可能有声音）"><time>13:03</time></a></div></header>
<div>
<h4 id="s0783-title">查一条指令和查一个参数，入口不同</h4>
<p>看 <code>RISC-V</code> 小标题下最后三条链接。普通操作查非特权指令，控制寄存器和陷入查特权指令；若疑惑为什么参数在 <code>a0</code>，要翻最下面的 Calling conventions。</p>
</div>
</div>
</div>
</section>

他展示的两份文档分别约两百多页和一百多页，用来说明这套资料仍然足够精简，适合在课程里查阅。RISC-V 的“简单”还体现在许多指令只做相对单一的工作，而复杂 ISA 中有些指令可以表达一组更复杂的操作。两边都有设计权衡，不能仅凭“精简”这个名字断言一种设计在所有情况下都更优。

<section class="lecture-slide rag-ppt" id="s0796" aria-labelledby="s0796-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0796-original" title="查阅规范 13:16 · 小的基础集可以和扩展并存"><img src="assets/screen.local/s081-05-s0796.webp" width="1048" height="594" alt="查阅规范 13:16：导言在目标列表里分别提到开放 ISA、可直接用硬件实现，以及把小型整数基础集和可选扩展分开。" /></figure>
<div><span>查阅规范</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=796" title="从 13:16 打开原片（新标签页，原站可能有声音）" aria-label="从 13:16 打开原片（新标签页，原站可能有声音）"><time>13:16</time></a></div></header>
<div>
<h4 id="s0796-title">小的基础集可以和扩展并存</h4>
<p>导言在目标列表里分别提到开放 ISA、可直接用硬件实现，以及把小型整数基础集和可选扩展分开。最后一点解释了为什么仅说“支持 RISC-V”还不够编译一个使用浮点指令的程序。</p>
</div>
</div>
</div>
</section>

另一个区别是开放性。讲者把 RISC-V 称为开放的指令集，解释这使不同厂商可以基于共同规范设计处理器，而不必把整个生态绑定在一个处理器厂商身上。RISC-V 起源于 UC Berkeley 的研究项目，这一背景也与课程选择它有关。

> **编者校正：** 课堂提到“约 15,000 条”“每月三条”等估数，并把 x86 家族的年代与 x86-64 混说；这里保留其比较意图，不将这些数字作为精确统计。指令耗费几个周期还取决于微架构、操作数及执行条件，不能从 RISC/CISC 标签直接推断。开放 ISA 也不意味着每颗实现它的芯片都是开源硬件。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　现实中的 RISC、兼容性与模块化扩展

课堂的话题暂时落到现实硬件。讲者提到当时 SiFive 关于面向个人计算、能运行 Linux 的 RISC-V 平台消息，并说如果同学学完课程后还想继续使用 RISC-V，可以关注这类设备。这些是录课时的市场背景，不是课程要求购买的硬件。

即使没有 RISC-V 电脑，大家也可能每天接触 RISC 架构：Android 手机上的 Qualcomm Snapdragon，以及 iPhone、iPad 使用的 Apple 处理器，都是课堂举出的 ARM 生态例子。聊天区还提醒 Apple 正在把 Mac 转向 ARM，讲者确认了这项当时的变化。RISC-V 则已出现在嵌入式等设备里，只是当时在个人电脑上远没有 x86 普遍。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="课表课件 p.3 · 把指令集、厂商与设备分开读"><img src="assets/slides.local/s081-05-p03.webp" width="1800" height="1273" alt="课表课件 p.3：上半页分列 x86-64 和 RISC-V，下方另列 ARM、Snapdragon 与 Apple 的设备。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表课件 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">把指令集、厂商与设备分开读</h4>
<p>上半页分列 x86-64 和 RISC-V，下方另列 ARM、Snapdragon 与 Apple 的设备。手机上的例子说明 RISC 设计早已常见，不是说这些设备都在跑 RISC-V。左边按月增长的数字是课堂估数，不能拿来比较执行速度。</p>
</div>
</div>
</div>
</section>

为什么 x86 指令集会长期变得庞大？讲者强调向后兼容：新的处理器还要运行几十年前留下的程序，不能轻易把旧指令删掉。这种兼容性对用户和软件生态很有价值，也带来历史负担。

讲者随后回到 RISC-V 文档：它把基础整数指令与一系列扩展区分开来。讨论处理器支持什么时，可以明确列出支持的模块，而不是只说一个笼统的架构名字。下一段继续回答学生对此和 x86 生态的疑问。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　为什么不能立刻把所有 x86 都换掉？

**问题一：** 指令这么多，流水线实现不会很困难吗？为什么需要这么多？讲者的回答主要落在兼容性以及 SIMD 等专用操作带来的数量增长，并没有进一步展开流水线内部如何实现这些指令。他表示，实际程序通常不会把所有指令都用一遍；指令数量大，并不意味着每个程序都同样复杂。

<section class="lecture-slide rag-ppt" id="s1097" aria-labelledby="s1097-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1097-original" title="查阅规范 18:17 · 标题里的 E 为什么重要？"><img src="assets/screen.local/s081-05-s1097.webp" width="1095" height="582" alt="查阅规范 18:17：这里打开的是第 4 章 RV32E，标题明确写着基础整数指令集。" /></figure>
<div><span>查阅规范</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1097" title="从 18:17 打开原片（新标签页，原站可能有声音）" aria-label="从 18:17 打开原片（新标签页，原站可能有声音）"><time>18:17</time></a></div></header>
<div>
<h4 id="s1097-title">标题里的 E 为什么重要？</h4>
<p>这里打开的是第 4 章 <code>RV32E</code>，标题明确写着基础整数指令集。它面向嵌入式用途；讲者借目录说明规范怎样分卷分章，不是在把接下来演示的 RV64 内核换成 RV32E。</p>
</div>
</div>
</div>
</section>

讲者继续说明 RISC-V 的扩展方式。例如想支持单精度浮点运算，可以实现 F 扩展；编译器必须依据目标处理器支持的扩展生成代码。这样做让“这颗处理器能执行什么”变成可明确描述的接口。

<section class="lecture-slide rag-ppt" id="s1185" aria-labelledby="s1185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1185-original" title="查阅规范 19:45 · 单精度浮点是另列的一章"><img src="assets/screen.local/s081-05-s1185.webp" width="1094" height="695" alt="查阅规范 19:45：第 11 章题头是 F，紧接着就是单精度浮点和寄存器状态。" /></figure>
<div><span>查阅规范</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1185" title="从 19:45 打开原片（新标签页，原站可能有声音）" aria-label="从 19:45 打开原片（新标签页，原站可能有声音）"><time>19:45</time></a></div></header>
<div>
<h4 id="s1185-title">单精度浮点是另列的一章</h4>
<p>第 11 章题头是 <code>F</code>，紧接着就是单精度浮点和寄存器状态。把这里的 Standard Extension 与上一页的 Base 区分开，才能判断一条指令是所有目标都能执行，还是编译时还要指定扩展。</p>
</div>
</div>
</div>
</section>

> **编者校正：** 口述把乘法与基础整数指令放在一起举例，但整数乘除属于 M 扩展，不属于基础 I 指令集。这里应区分“课程常见的整数操作”与严格的基础 ISA。

**问题二：** 既然 x86 带来复杂性与潜在安全问题，为何不直接迁移到 RISC-V？讲者没有给出单一、绝对的答案。他先指出，大量既有软件与部署已经围绕 x86 运转，换 ISA 会失去对这些二进制软件的直接支持；RISC-V 当时又很新，适合个人电脑的产品尚少。

他也提醒，Intel 并非只有历史包袱：专门面向某些计算的指令可能非常高效，处理器还提供 enclave 等安全相关能力。因此迁移需要考虑软件兼容、可用硬件、专用能力和性能，而不是只比较手册厚度。关于个人计算产品较新的说明延续到下一段开头。

## 在 GDB 里逐条执行求和循环

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　sum_to：把累加循环拆成寄存器变化

结束架构比较后，讲者展示 `sum_to`。其 C 层意图是从 0 加到 `n`，最后返回累加结果。为了说明机制，课堂采用非常简洁的手写汇编；讲者明确提醒，自己用现代编译器编译相似 C 代码，未必得到同样的指令，因为优化会改变计算方式，甚至使某些变量根本没有独立存储位置。

汇编中先把输入参数从 `a0` 拷贝到 `t0`，再将 `a0` 清零，令它成为累加器。循环每次把 `t0` 加到 `a0`，再把 `t0` 减一；只要 `t0` 不为零就继续。最后 `ret` 返回，结果仍留在 `a0`。

<section class="lecture-slide rag-ppt" id="s1335" aria-labelledby="s1335-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1335-original" title="汇编对读 22:15 · 同一个和，可以从两头往中间算"><img src="assets/screen.local/s081-05-s1335.webp" width="1066" height="842" alt="汇编对读 22:15：上面灰色注释里的 C 从 i=0 加到 n；下面真正执行的汇编从 t0=n 倒数。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1335" title="从 22:15 打开原片（新标签页，原站可能有声音）" aria-label="从 22:15 打开原片（新标签页，原站可能有声音）"><time>22:15</time></a></div></header>
<div>
<h4 id="s1335-title">同一个和，可以从两头往中间算</h4>
<p>上面灰色注释里的 C 从 <code>i=0</code> 加到 <code>n</code>；下面真正执行的汇编从 <code>t0=n</code> 倒数。<code>mv</code> 先把传入的上界留在别处，<code>li</code> 才能放心清零 <code>a0</code>。这两段在演示输入 5 下都得到 15。</p>
</div>
</div>
</div>
</section>

```asm
# 课堂演示的核心；演示参数 n = 5
sum_to:
    mv   t0, a0
    li   a0, 0
loop:
    add  a0, a0, t0
    addi t0, t0, -1
    bnez t0, loop
    ret
```

**学生问：** `.section .text` 和 `.global` 是什么？讲者解释，`.global` 使符号可以由其他目标文件引用，并打开 `kernel/defs.h`，说明 C 代码也需要知道这些函数的声明；`.text` 表示代码段。他切到教材的进程地址空间图，指出图里的 text 正是这个含义。

<section class="lecture-slide rag-ppt" id="s1409" aria-labelledby="s1409-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1409-original" title="课堂源码 23:29 · 让 C 知道这两个汇编函数怎么调用"><img src="assets/screen.local/s081-05-s1409.webp" width="684" height="342" alt="课堂源码 23:29：在 // asmdemo.S 下方，sum_to 和 sum_then_double 都声明为取一个 int、返回一个 int。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1409" title="从 23:29 打开原片（新标签页，原站可能有声音）" aria-label="从 23:29 打开原片（新标签页，原站可能有声音）"><time>23:29</time></a></div></header>
<div>
<h4 id="s1409-title">让 C 知道这两个汇编函数怎么调用</h4>
<p>在 <code>// asmdemo.S</code> 下方，<code>sum_to</code> 和 <code>sum_then_double</code> 都声明为取一个 <code>int</code>、返回一个 <code>int</code>。这些原型给 C 编译器看；汇编里的 <code>.global</code> 则让链接器能从另一个文件找到符号。</p>
</div>
</div>
</div>
</section>

> **编者说明：** 汇编源文件见 22:15，编译后的指令可与 27:46、29:00 的原片对照。此汇编的循环体先执行后检查，只适合作为课堂正数输入的例子；不能把它当成对任意整数 `n` 都与上方 C 循环等价的通用实现。GDB 的 `optimized out` 也不等于程序没计算结果，而可能只是变量不再能按源级名字取回。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　kernel.asm 与第一次 GDB 断点

<section class="lecture-slide rag-ppt" id="s1443" aria-labelledby="s1443-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1443-original" title="教材对照 24:03 · text 指的是左下角那段代码"><img src="assets/screen.local/s081-05-s1443.webp" width="964" height="594" alt="教材对照 24:03：左边从 0 向上依次画着 text、data、保护页和栈。" /></figure>
<div><span>教材对照</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1443" title="从 24:03 打开原片（新标签页，原站可能有声音）" aria-label="从 24:03 打开原片（新标签页，原站可能有声音）"><time>24:03</time></a></div></header>
<div>
<h4 id="s1443-title">text 指的是左下角那段代码</h4>
<p>左边从 0 向上依次画着 <code>text</code>、<code>data</code>、保护页和栈。讲者借此解释 <code>.section .text</code>；右边是教材对初始栈的放大示意，不是这个内核演示函数的栈帧。</p>
</div>
</div>
</div>
</section>

讲者完成对 text 的解释后，展示构建生成的 `kernel/kernel.asm`。这个文件把内核的机器指令和地址列出来，也有函数符号。以后内核报错只给出一个地址时，可以到这里寻找对应指令，再结合函数和源代码理解问题。

<section class="lecture-slide rag-ppt" id="s1488" aria-labelledby="s1488-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1488-original" title="汇编对读 24:48 · 从地址列找回发生跳转的那条指令"><img src="assets/screen.local/s081-05-s1488.webp" width="1085" height="584" alt="汇编对读 24:48：高亮的是 80001598，同一行往右先是编码，再是 beq 及目标。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1488" title="从 24:48 打开原片（新标签页，原站可能有声音）" aria-label="从 24:48 打开原片（新标签页，原站可能有声音）"><time>24:48</time></a></div></header>
<div>
<h4 id="s1488-title">从地址列找回发生跳转的那条指令</h4>
<p>高亮的是 <code>80001598</code>，同一行往右先是编码，再是 <code>beq</code> 及目标。下面还穿插 <code>panic</code> 和 <code>kfree</code> 的 C 源行；这份混排列表记录的是一次实际构建，不是原始汇编文件。</p>
</div>
</div>
</div>
</section>

**学生问：** `.asm` 和 `.S` 文件有什么区别？讲者说二者都与汇编有关，但当前看到的 `.asm` 有额外地址和注释；想知道它怎样生成，可以查 Makefile。

> **编者核对：** 2020 参考快照通过 `objdump -S kernel/kernel > kernel/kernel.asm` 生成混合源代码的反汇编列表。这里的 `.S` 是供汇编器处理的源文件，`.asm` 则是该项目用于检查构建产物的输出，不能仅凭后缀把两者视作同一用途。

演示环境有两个并排终端。讲者先运行 `make qemu-gdb`，使 QEMU 等待调试器连接，再在另一个终端启动 GDB。输入 `tui enable`，就出现文本用户界面；最初窗口可能为空，停到带调试信息的位置后才会显示内容。

<section class="lecture-slide rag-ppt" id="s1605" aria-labelledby="s1605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1605-original" title="GDB 现场 26:45 · 没显示源码，断点仍能设好"><img src="assets/screen.local/s081-05-s1605.webp" width="956" height="631" alt="GDB 现场 26:45：上窗显示 No Source Available，状态栏里的 PC 还在 0x1000。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1605" title="从 26:45 打开原片（新标签页，原站可能有声音）" aria-label="从 26:45 打开原片（新标签页，原站可能有声音）"><time>26:45</time></a></div></header>
<div>
<h4 id="s1605-title">没显示源码，断点仍能设好</h4>
<p>上窗显示 <code>No Source Available</code>，状态栏里的 <code>PC</code> 还在 <code>0x1000</code>。下窗的 <code>b sum_to</code> 已经解析成 <code>0x800065e2</code>；接着输入 <code>c</code>，等执行流真正走到那里。</p>
</div>
</div>
</div>
</section>

他在 `sum_to` 设置断点，然后继续运行，在 xv6 中触发相应 demo。讲者特别说明，本次展示的函数都放在内核里，用户程序只是触发它们；因此这里没有先前调试用户程序时地址空间变化带来的那类断点困扰。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　用寄存器窗口看见循环真的在运行

停在 `sum_to` 后，讲者把 GDB 显示的 `pc` 地址拿到 `kernel.asm` 搜索。一个地址可能同时出现在函数定义处和某条调用指令的目标处；要辨认真正对应当前指令的位置，不能只看到第一次匹配就下结论。

<section class="lecture-slide rag-ppt" id="s1634" aria-labelledby="s1634-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1634-original" title="双终端演示 27:14 · 右边敲 demo 1，左边在内核停住"><img src="assets/screen.local/s081-05-s1634.webp" width="1398" height="435" alt="双终端演示 27:14：右边是启动后的 xv6 shell；左边的 Thread 2 hit Breakpoint 1 和箭头告诉你已经停在 sum_to+0，下一条是 mv t0,a0。" /></figure>
<div><span>双终端演示</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1634" title="从 27:14 打开原片（新标签页，原站可能有声音）" aria-label="从 27:14 打开原片（新标签页，原站可能有声音）"><time>27:14</time></a></div></header>
<div>
<h4 id="s1634-title">右边敲 demo 1，左边在内核停住</h4>
<p>右边是启动后的 xv6 shell；左边的 <code>Thread 2 hit Breakpoint 1</code> 和箭头告诉你已经停在 <code>sum_to+0</code>，下一条是 <code>mv t0,a0</code>。记下左边的地址，再到反汇编里查它。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1666" aria-labelledby="s1666-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1666-original" title="汇编对读 27:46 · 同一个地址，既是函数入口也是跳转目标"><img src="assets/screen.local/s081-05-s1666.webp" width="985" height="494" alt="汇编对读 27:46：先看上方 800065e2 &lt;sum_to&gt;，下一行就是刚才 GDB 指出的 mv。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1666" title="从 27:46 打开原片（新标签页，原站可能有声音）" aria-label="从 27:46 打开原片（新标签页，原站可能有声音）"><time>27:46</time></a></div></header>
<div>
<h4 id="s1666-title">同一个地址，既是函数入口也是跳转目标</h4>
<p>先看上方 <code>800065e2 &lt;sum_to&gt;</code>，下一行就是刚才 GDB 指出的 <code>mv</code>。再看下方 <code>jal</code> 的右端，也有 <code>800065e2</code>；那条调用指令自己的地址却在左端的 <code>800065f4</code>。</p>
</div>
</div>
</div>
</section>

接着演示 TUI 的几种布局：`layout asm` 查看反汇编，`layout reg` 加上寄存器；多个窗口并存时，`focus reg` 将滚动焦点交给寄存器窗口，`focus asm` 则交给汇编窗口。这样按方向键就不会误以为某个窗口“不能滚动”。

<section class="lecture-slide rag-ppt" id="s1725" aria-labelledby="s1725-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1725-original" title="GDB 现场 28:45 · 箭头停在 mv，先记住旧的 t0"><img src="assets/screen.local/s081-05-s1725.webp" width="958" height="1011" alt="GDB 现场 28:45：上窗里的 a0 是 5，t0 仍是 0x80002840。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1725" title="从 28:45 打开原片（新标签页，原站可能有声音）" aria-label="从 28:45 打开原片（新标签页，原站可能有声音）"><time>28:45</time></a></div></header>
<div>
<h4 id="s1725-title">箭头停在 mv，先记住旧的 t0</h4>
<p>上窗里的 <code>a0</code> 是 5，<code>t0</code> 仍是 <code>0x80002840</code>。下方的 <code>focus reg</code> 和 <code>focus asm</code> 改的是按键作用的窗口；中间箭头没动，说明还没执行这条拷贝指令。</p>
</div>
</div>
</div>
</section>

讲者执行指令级单步，先看见 `t0` 接收到 `a0` 中的 5，变化的寄存器被高亮；再执行清零，随后观察每次循环对累加器和计数值的修改。GDB 中直接回车可以重复上一条命令，适合连续单步。

<section class="lecture-slide rag-ppt" id="s1740" aria-labelledby="s1740-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1740-original" title="GDB 现场 29:00 · 单步以后，两个寄存器里都是 5"><img src="assets/screen.local/s081-05-s1740.webp" width="958" height="1011" alt="GDB 现场 29:00：下面刚敲过 si，上窗的 t0 随之高亮。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）" aria-label="从 29:00 打开原片（新标签页，原站可能有声音）"><time>29:00</time></a></div></header>
<div>
<h4 id="s1740-title">单步以后，两个寄存器里都是 5</h4>
<p>下面刚敲过 <code>si</code>，上窗的 <code>t0</code> 随之高亮。此时中窗指着 <code>li a0,0</code>，表示下一条才会清零；不能把高亮的指令当成刚完成的那条。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1757" aria-labelledby="s1757-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1757-original" title="GDB 现场 29:17 · 累加器已经是 12，下一项加几？"><img src="assets/screen.local/s081-05-s1757.webp" width="954" height="538" alt="GDB 现场 29:17：高亮行是循环开头的 add。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1757" title="从 29:17 打开原片（新标签页，原站可能有声音）" aria-label="从 29:17 打开原片（新标签页，原站可能有声音）"><time>29:17</time></a></div></header>
<div>
<h4 id="s1757-title">累加器已经是 12，下一项加几？</h4>
<p>高亮行是循环开头的 <code>add</code>。此刻 <code>a0=0xc</code>、<code>t0=2</code>，说明已经加过 5、4、3；先加 2，接下来的 <code>addi</code> 才把计数减到 1。</p>
</div>
</div>
</div>
</section>

最后介绍检查调试器状态的命令：`info breakpoints` 能看当前有哪些断点、命中过多少次；`info registers` 能在不使用寄存器窗口时列出寄存器。课堂强调的不是记住某一种界面，而是把每条指令与它改变的状态对应起来。

<section class="lecture-slide rag-ppt" id="s1786" aria-labelledby="s1786-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1786-original" title="GDB 现场 29:46 · 断点还在，不等于程序正停在断点上"><img src="assets/screen.local/s081-05-s1786.webp" width="958" height="370" alt="GDB 现场 29:46：上面先回到 demo1，继续后又因 SIGINT 停在 scheduler。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1786" title="从 29:46 打开原片（新标签页，原站可能有声音）" aria-label="从 29:46 打开原片（新标签页，原站可能有声音）"><time>29:46</time></a></div></header>
<div>
<h4 id="s1786-title">断点还在，不等于程序正停在断点上</h4>
<p>上面先回到 <code>demo1</code>，继续后又因 <code>SIGINT</code> 停在 <code>scheduler</code>。下面的 <code>info breakpoints</code> 仍列着 <code>sum_to</code> 和一次命中记录；它回答的是断点历史。</p>
</div>
</div>
</div>
</section>

## 从终端分屏到源行断点

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　tmux 分屏，以及为什么看不到 C 行号

讲者停下来接受 GDB 操作问题。有人问两个终端窗口怎样打开，于是课堂临时演示 tmux：先运行 `tmux`，底部出现状态栏；按前缀 `Ctrl-b`，再按 `c` 新建窗口。按前缀后用 `p`、`n` 在上一个、下一个窗口之间切换。

需要同时显示时，`Ctrl-b` 后按 `%` 做左右分屏，按 `"` 做上下分屏；用 `Ctrl-b` 后按 `o` 在 pane 之间切换。讲者强调“先按组合键，再按后一个键”的操作次序，课程人员也在聊天区提供速查资料。

<section class="lecture-slide rag-ppt" id="s1898" aria-labelledby="s1898-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1898-original" title="终端分屏 31:38 · 先分左右，再把右边一分为二"><img src="assets/screen.local/s081-05-s1898.webp" width="1720" height="1057" alt="终端分屏 31:38：左边一整块，右边两块，各自都有 shell 提示符。" /></figure>
<div><span>终端分屏</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1898" title="从 31:38 打开原片（新标签页，原站可能有声音）" aria-label="从 31:38 打开原片（新标签页，原站可能有声音）"><time>31:38</time></a></div></header>
<div>
<h4 id="s1898-title">先分左右，再把右边一分为二</h4>
<p>左边一整块，右边两块，各自都有 shell 提示符。底边的绿色 tmux 状态栏管这些终端；它不会决定 GDB 到底显示寄存器还是源文件。</p>
</div>
</div>
</div>
</section>

**另一个问题：** 为什么现在显示机器地址，没有 C 行号？这不是 GDB 丢失了源程序，而是 `sum_to` 本来就完全用汇编写成，没有相应的 C 源行。讲者输入 `delete` 清掉之前的断点，再在用 C 写的 `demo1` 上断下。

<section class="lecture-slide rag-ppt" id="s1965" aria-labelledby="s1965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1965-original" title="GDB 现场 32:45 · 改在有 C 源码的 demo1 上断下"><img src="assets/screen.local/s081-05-s1965.webp" width="958" height="1011" alt="GDB 现场 32:45：下面的 delete 后跟 b demo1，断点 2 指到 kernel/demos.c:12。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1965" title="从 32:45 打开原片（新标签页，原站可能有声音）" aria-label="从 32:45 打开原片（新标签页，原站可能有声音）"><time>32:45</time></a></div></header>
<div>
<h4 id="s1965-title">改在有 C 源码的 demo1 上断下</h4>
<p>下面的 <code>delete</code> 后跟 <code>b demo1</code>，断点 2 指到 <code>kernel/demos.c:12</code>。上窗看到第 13 行把 <code>sum_to(5)</code> 的结果交给 <code>printf</code>，这才是刚才那个汇编函数的 C 调用者。</p>
</div>
</div>
</div>
</section>

此时 `layout split` 可以同时看源代码和反汇编，`layout src`（课堂口述 source）只显示源代码。两种展示内容取决于当前执行位置和调试信息是否具备，并不是所有函数都天然能从汇编反推出一份 C 源代码。

学生再次确认分屏命令，讲者重复说明：源代码与汇编共存用 `layout split`；只要汇编则用 `layout asm`。这些是 GDB 内部的视图布局，与终端层 tmux 的 pane 是两套不同操作。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　源行断点、命令检索与寄存器表

关于能否同时显示 C、汇编、寄存器，讲者说自己通常用 `layout split` 配合 `info registers`，没有在课堂上给出一个把三种信息都固定显示的通用布局。

**学生问：** 一行 C 可能对应多条汇编，那么按源行设断点时，显示的是哪条指令的地址？讲者回答一般是该行对应的第一条。这里是帮助理解正常情况下源行与指令的映射；优化和调试信息还会影响实际停下的位置。

<section class="lecture-slide rag-ppt" id="s2017" aria-labelledby="s2017-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2017-original" title="GDB 现场 33:37 · 一处停点，两种表示"><img src="assets/screen.local/s081-05-s2017.webp" width="958" height="1011" alt="GDB 现场 33:37：上面第 12 行是函数开头，下面 0x80006354 是分配栈空间的 addi。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2017" title="从 33:37 打开原片（新标签页，原站可能有声音）" aria-label="从 33:37 打开原片（新标签页，原站可能有声音）"><time>33:37</time></a></div></header>
<div>
<h4 id="s2017-title">一处停点，两种表示</h4>
<p>上面第 12 行是函数开头，下面 <code>0x80006354</code> 是分配栈空间的 <code>addi</code>。往下找 <code>li a0,5</code>，就能把 C 里很短的 <code>sum_to(5)</code> 和准备参数、发起调用的多条指令对起来。</p>
</div>
</div>
</div>
</section>

课堂又确认启动 TUI 的命令是 `tui enable`，不是把两个单词反过来。忘记命令时，不一定要退出去搜索：GDB 的 `apropos` 能按关键词查找帮助。讲者用 `apropos tui` 演示，说明返回结果可能很多，但能帮助找到相关命令；对额外选项的记忆不确定，因此没有把它当作大家必须记住的命令。

<section class="lecture-slide rag-ppt" id="s2054" aria-labelledby="s2054-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2054-original" title="GDB 现场 34:14 · 断点表同时列出了文件、行号与地址"><img src="assets/screen.local/s081-05-s2054.webp" width="958" height="370" alt="GDB 现场 34:14：断点 2 的记录把 demo1、kernel/demos.c:12 和 0x80006354 连在一起。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2054" title="从 34:14 打开原片（新标签页，原站可能有声音）" aria-label="从 34:14 打开原片（新标签页，原站可能有声音）"><time>34:14</time></a></div></header>
<div>
<h4 id="s2054-title">断点表同时列出了文件、行号与地址</h4>
<p>断点 2 的记录把 <code>demo1</code>、<code>kernel/demos.c:12</code> 和 <code>0x80006354</code> 连在一起。最下方还能核对启动界面的命令顺序是 <code>tui enable</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2080" aria-labelledby="s2080-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2080-original" title="GDB 现场 34:40 · 查 TUI 时，结果不只包含开启命令"><img src="assets/screen.local/s081-05-s2080.webp" width="958" height="370" alt="GDB 现场 34:40：输出中出现了边框、激活窗口和制表位等设置，底部提示可以翻页或按 q。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2080" title="从 34:40 打开原片（新标签页，原站可能有声音）" aria-label="从 34:40 打开原片（新标签页，原站可能有声音）"><time>34:40</time></a></div></header>
<div>
<h4 id="s2080-title">查 TUI 时，结果不只包含开启命令</h4>
<p>输出中出现了边框、激活窗口和制表位等设置，底部提示可以翻页或按 <code>q</code>。这是按关键词查帮助的匹配项，不是一串必须逐条执行的初始化命令。</p>
</div>
</div>
</div>
</section>

随后课程进入更直接服务 traps 实验的内容。讲者打开指定阅读中的寄存器表，说明寄存器是 CPU 上保存值的位置。理解汇编时，需要从源代码中的变量名转到这些寄存器名字以及它们的调用约定角色。

这一转换很关键：C 源代码里同名变量并不会自动在整个函数执行期间占住同一个寄存器，而调用约定对跨函数边界保留下来的状态有明确要求。下一段从寄存器上的计算模式开始说明。

## 函数返回后，哪些寄存器还能信

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　寄存器计算、ABI 名称与压缩指令

讲者描述常见模式：先把值放进寄存器，再在寄存器上进行加减等操作，必要时把结果写回内存。他这里说的“load”有时泛指取得值，既可能来自内存，也可能来自另一个寄存器，不是每次都在指某一条具体的 load 指令。

RISC-V 的普通整数算术以寄存器为操作数，内存访问由相应 load/store 指令处理。讲者强调寄存器访问的效率，也解释为什么调用参数优先通过 `a0` 至 `a7` 传递：有足够寄存器时，尽量避免不必要的内存传送；参数更多时，仍需要使用栈。

<section class="lecture-slide rag-ppt" id="s2235" aria-labelledby="s2235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2235-original" title="现场板书 37:15 · 算术指令在哪儿取操作数？"><img src="assets/screen.local/s081-05-s2235.webp" width="1060" height="512" alt="现场板书 37:15：手写部分从 load value → reg 写到 operate on reg，再写 store reg。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2235" title="从 37:15 打开原片（新标签页，原站可能有声音）" aria-label="从 37:15 打开原片（新标签页，原站可能有声音）"><time>37:15</time></a></div></header>
<div>
<h4 id="s2235-title">算术指令在哪儿取操作数？</h4>
<p>手写部分从 <code>load value → reg</code> 写到 <code>operate on reg</code>，再写 <code>store reg</code>。想想刚才的加法：只要计数器和部分和都留在寄存器里，循环每转一圈就不必再从内存取它们。</p>
</div>
</div>
</div>
</section>

日常读写汇编，通常使用 `a0`、`sp`、`s0` 这些 ABI 名称，而不是每次都写 `x10`、`x2`、`x8`。这些名字同时提示用途。学生此前对寄存器表中 `s1` 与 `s2–s11` 没有连在一起感到奇怪，讲者把它与压缩指令中常用的寄存器子集联系起来，并明确说这是自己的解释性猜测。

> **编者校正：** 这一段把普通指令长度说成 64 位，混淆了 RV64 的寄存器宽度。通常的基础指令编码是 **32 位**，C 扩展提供 **16 位**压缩编码；有些压缩指令使用 `x8–x15` 子集，但不能概括为所有压缩指令都只能访问这八个寄存器。29:00 的反汇编也实际显示了地址增加 2 或 4 的指令。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　caller-saved 与 callee-saved 到底谁负责？

讲者指向寄存器表的 Saver 一栏，承认 caller、callee 两个词很容易混，建议先记住可观察的承诺：**caller-saved 不保证跨调用保持旧值；callee-saved 保证调用返回时恢复旧值。**

假设 A 调用 B。若 A 把后面还要用的数据放在 caller-saved 寄存器中，就不能假定 B 会替它保护；B 可以用这些寄存器完成自己的计算。A 必须提前安排保存。反过来，如果 B 想改变一个 callee-saved 寄存器，它就要负责恢复，让 A 在 B 返回后仍看到原来的值。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表课件 p.4 · 沿着 Saver 一栏找谁要保留旧值"><img src="assets/slides.local/s081-05-p04.webp" width="1694" height="1077" alt="课表课件 p.4：横着读 x1 → ra → Return address → Caller，再与 x8 → s0/fp → Callee 比较。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表课件 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">沿着 Saver 一栏找谁要保留旧值</h4>
<p>横着读 <code>x1 → ra → Return address → Caller</code>，再与 <code>x8 → s0/fp → Callee</code> 比较。下面两行手写结论说的是调用返回时能否依赖旧值；并不是要求所有函数一进门就保存表中全部寄存器。左边手画的括号也不能当作压缩指令可用寄存器的精确边界。</p>
</div>
</div>
</div>
</section>

返回地址 `ra` 是重要例子：一次新的调用需要记录自己的返回位置，因此会改变 `ra`。如果一个函数随后又要调用其他函数，就需要为自己更早的返回位置安排存放处。帧指针则属于要恢复的状态；讲者用它提示学生，栈的组织也依赖这些约定。

随后讲到 RV64 的整数寄存器有 64 位，放入较小的 C 类型时需要扩展。课堂用高位补零或补符号位说明直觉，具体类型规则在指定阅读里。

> **编者补充：** 这里的“保存”是软件契约，CPU 不会因为某寄存器名字以 `s` 开头，就自动把它压到栈里。并且 RV64 中 32 位无符号值的寄存器表示也有符号扩展要求，不能把课堂的简略说法理解成“一切无符号值都在 64 位寄存器里补零”；详见课程资料 §1.1。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　a1 能不能返回值？为什么还有这么多 s 寄存器？

**学生问：** 能把返回值放在 `a1` 吗？讲者解释，表里列出 `a0–a1`，主要是为了让比单个 pointer-word 更宽的返回结果可以使用一对寄存器。通常不能只把普通标量结果放到 `a1`，因为调用者会按照约定到 `a0` 寻找它。

> **编者校正：** 讲者在举例时把 `long long` 说成 128 位，实际指定阅读的表 18.1 规定它在 RV32/RV64 都是 **64 位**。在 RV64，两个 64 位寄存器能承载 128 位宽的数据，但普通 `long long` 不是这种例子。口述还偶尔把 return value 说成 return address；此处讨论的是结果 `a0/a1`，不是控制流用的 `ra`。

<section class="lecture-slide rag-ppt" id="s2600" aria-labelledby="s2600-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2600-original" title="现场板书 43:20 · 别把返回地址和返回值读成一栏"><img src="assets/screen.local/s081-05-s2600.webp" width="594" height="315" alt="现场板书 43:20：这次只看表格的整数部分。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2600" title="从 43:20 打开原片（新标签页，原站可能有声音）" aria-label="从 43:20 打开原片（新标签页，原站可能有声音）"><time>43:20</time></a></div></header>
<div>
<h4 id="s2600-title">别把返回地址和返回值读成一栏</h4>
<p>这次只看表格的整数部分。<code>ra</code> 旁边写的是 Return address，决定回哪儿；<code>a0–1</code> 旁边列着 arguments/return values，才是要交回的数据。<code>s1</code> 和 <code>s2–11</code> 之间正好夹着参数寄存器。</p>
</div>
</div>
</div>
</section>

**又有学生问：** 为什么 `s1` 与后面的 `s2` 不连续，中间夹着 `a` 寄存器？讲者再次提到压缩指令使用某些常用寄存器的设计，并重申自己没有确定其全部历史原因。这里保留其不确定性；不要把课堂猜测改写成已经证实的架构设计结论。指令长度的校正同上一段。

**第三个问题：** 除了栈指针、帧指针，为何还需要这么多 callee-saved 寄存器？讲者解释，这给编译器或程序员保留跨调用仍需使用的值提供选择。如果一个值调用后还要继续用，放到合适的 `s` 寄存器就能利用被调函数恢复它的承诺。讲者此时没有立即举出具体代码，回答延续到下一段开头。

## 沿着栈帧找回被覆盖的返回地址

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　从寄存器保存过渡到栈帧

讲者补充说，`s1–s11` 如何分配给变量，通常由程序员或编译器决定。表里还有浮点寄存器，用于浮点计算；本课程接下来主要使用整数寄存器，不需要先掌握浮点寄存器的全部细节。

现在开始讲栈。函数不能只知道“跳到哪里”，还要能够在完成工作后回到原来的执行位置，并找回上层调用留下的状态。栈提供了按调用嵌套组织这些状态的存储空间。图中一块块区域叫 stack frame，即栈帧。

当一个函数需要自己的栈帧时，它会调整栈指针取得空间。在本课程采用的 RISC-V 约定下，栈从高地址向低地址增长，所以分配空间通常表现为**减小 `sp`**。这里的“下”是图中的方向，更准确的判断依据是数值地址变小。

<section class="lecture-slide rag-ppt" id="s2865" aria-labelledby="s2865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2865-original" title="现场板书 47:45 · 多一次调用，栈往哪边长？"><img src="assets/screen.local/s081-05-s2865.webp" width="1081" height="706" alt="现场板书 47:45：右边的括号圈出一帧，而不是整个栈。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2865" title="从 47:45 打开原片（新标签页，原站可能有声音）" aria-label="从 47:45 打开原片（新标签页，原站可能有声音）"><time>47:45</time></a></div></header>
<div>
<h4 id="s2865-title">多一次调用，栈往哪边长？</h4>
<p>右边的括号圈出一帧，而不是整个栈。左侧从 HIGH 往 LOW 的箭头指向新的低地址边界，圈出的 <code>sp</code> 就在最下面；图中的三帧等高只是画法。</p>
</div>
</div>
</div>
</section>

栈帧里可能放保存的寄存器、局部变量；寄存器放不下的调用参数也会进入栈。讲者特别提醒，示意图把帧画成一样大只是为了方便：函数需要保存多少寄存器、多少局部数据，各不相同，所以不能凭固定大小从一帧跳到上一帧。

栈与调用约定的联系在这里变得具体：所谓“保存旧值”，往往就是把值写到自己分配的栈空间。下一段进一步解释怎样定位上一帧，以及这些动作究竟由谁生成。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　sp、fp 与函数序言、尾声

讲者继续沿图解释两个指针：`sp` 指向当前已经分配的栈区域的低地址一侧，`fp` 为当前帧提供高地址一侧的定位基准。当前帧保存的返回地址和上一帧的帧指针，可以通过相对于 `fp` 的固定位置找到。

<section class="lecture-slide rag-ppt" id="s2940" aria-labelledby="s2940-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2940-original" title="现场板书 49:00 · 回到调用者要取回哪两个值？"><img src="assets/screen.local/s081-05-s2940.webp" width="1063" height="645" alt="现场板书 49:00：顺着最下层 fp 旁的两支短箭头看：一格写 Return Address，一格写 To Prev. Frame。" /></figure>
<div><span>现场板书</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）" aria-label="从 49:00 打开原片（新标签页，原站可能有声音）"><time>49:00</time></a></div></header>
<div>
<h4 id="s2940-title">回到调用者要取回哪两个值？</h4>
<p>顺着最下层 <code>fp</code> 旁的两支短箭头看：一格写 Return Address，一格写 To Prev. Frame。前者告诉 CPU 去哪里继续，后者让我们能定位上一帧；圈住的 <code>sp</code> 另在低地址端。</p>
</div>
</div>
</div>
</section>

为什么保存上一帧的 `fp`？当前函数结束时，需要恢复调用者的定位基准。把保存的旧值重新放回 `fp`，它就重新指向调用者的帧；调试器也可以利用这样的链接追溯调用链。

这些布局不是 C 函数调用时由硬件自动创建的。编译器遵守调用约定，生成调整 `sp`、保存和恢复寄存器的汇编。常见结构是：prologue（序言）准备栈帧，body 执行实际计算，epilogue（尾声）恢复状态并返回。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="课表课件 p.5 · 把函数的三个阶段和栈帧对起来"><img src="assets/slides.local/s081-05-p05.webp" width="1800" height="1273" alt="课表课件 p.5：右下的序言、主体、尾声描述执行顺序，左边的方格描述存放位置。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表课件 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">把函数的三个阶段和栈帧对起来</h4>
<p>右下的序言、主体、尾声描述执行顺序，左边的方格描述存放位置。序言为本层划出空间并保存需要恢复的状态，尾声反向取回；主体里若再发起调用，就可能在更低的地址形成另一帧。</p>
</div>
</div>
</div>
</section>

> **编者限定：** 课堂为了画图把返回地址与旧 fp 说成总在固定位置；应理解为当前展示的、保留帧指针的布局。不是所有函数都有帧，叶函数、手写汇编和编译优化都可能改变布局。原片接下来就用无栈帧的 `sum_to` 说明这一点；共享 2020 Makefile 含 `-fno-omit-frame-pointer`，但它并不自动替手写汇编补序言。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　sum_then_double：保存返回地址后再嵌套调用

`sum_to` 为什么没有刚才那套序言、尾声也能运行？它是 leaf function：自己不再调用其他函数，计算只用参数寄存器和临时寄存器，所以无需为嵌套调用保护 `ra`。这不是说叶函数完全没有保存义务；如果改动了 callee-saved 寄存器，仍然要恢复。

<section class="lecture-slide rag-ppt" id="s3075" aria-labelledby="s3075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3075-original" title="汇编对读 51:15 · 叶函数的 ret 为什么能直接用？"><img src="assets/screen.local/s081-05-s3075.webp" width="1050" height="948" alt="汇编对读 51:15：上半段 sum_to 从 mv 一直读到 ret，中间只有循环分支，没有再写返回地址的调用。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3075" title="从 51:15 打开原片（新标签页，原站可能有声音）" aria-label="从 51:15 打开原片（新标签页，原站可能有声音）"><time>51:15</time></a></div></header>
<div>
<h4 id="s3075-title">叶函数的 ret 为什么能直接用？</h4>
<p>上半段 <code>sum_to</code> 从 <code>mv</code> 一直读到 <code>ret</code>，中间只有循环分支，没有再写返回地址的调用。下半段却有 <code>call sum_to</code>；在它前面已经能找到 <code>sd ra,0(sp)</code>。</p>
</div>
</div>
</div>
</section>

`sum_then_double` 不同，它先调用 `sum_to`，再把结果乘二。课堂版本在进入时把 `sp` 减少 16，将旧 `ra` 存进栈；计算结束时恢复 `ra`，把 `sp` 加回去，然后返回。

```asm
# 课堂代码按可见反汇编与讲解整理；不是另一个实验实现
sum_then_double:
    addi sp, sp, -16
    sd   ra, 0(sp)
    call sum_to
    li   t0, 2
    mul  a0, a0, t0
    ld   ra, 0(sp)
    addi sp, sp, 16
    ret
```

讲者运行演示：`demo 1` 求和得到 15，`demo 2` 得到 30，符合输入 5 时“先求和再翻倍”的预期。随后他提出一个预测题：如果把序言与尾声删掉，只剩调用、乘二和 `ret`，会发生什么？

<section class="lecture-slide rag-ppt" id="s3156" aria-labelledby="s3156-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3156-original" title="xv6 终端 52:36 · 先留下未删代码时的正确结果"><img src="assets/screen.local/s081-05-s3156.webp" width="430" height="315" alt="xv6 终端 52:36：两次 demo 1 都输出 15。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3156" title="从 52:36 打开原片（新标签页，原站可能有声音）" aria-label="从 52:36 打开原片（新标签页，原站可能有声音）"><time>52:36</time></a></div></header>
<div>
<h4 id="s3156-title">先留下未删代码时的正确结果</h4>
<p>两次 <code>demo 1</code> 都输出 15。再看 <code>demo 2</code>，结果变成 30，而且下面重新出现 <code>$</code>；算对和能正常返回，两件事都做到了。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3197" aria-labelledby="s3197-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3197-original" title="汇编对读 53:17 · 删去四条栈操作，乘法和 ret 都还在"><img src="assets/screen.local/s081-05-s3197.webp" width="618" height="351" alt="汇编对读 53:17：函数现在直接从 call sum_to 开始。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3197" title="从 53:17 打开原片（新标签页，原站可能有声音）" aria-label="从 53:17 打开原片（新标签页，原站可能有声音）"><time>53:17</time></a></div></header>
<div>
<h4 id="s3197-title">删去四条栈操作，乘法和 ret 都还在</h4>
<p>函数现在直接从 <code>call sum_to</code> 开始。即使 <code>mul</code> 仍能把第一次求出的 15 变成 30，最后的 <code>ret</code> 也必须有正确的地址才能把 30 交回去。</p>
</div>
</div>
</div>
</section>

学生指出，内部调用 `sum_to` 会覆盖返回地址；`sum_then_double` 完成后不再知道怎样回到最初的调用者。讲者确认这一判断，然后退出 QEMU、重新编译删掉保存逻辑的版本，在 `sum_then_double` 上设断点，准备直接观察 `ra` 如何变化。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　让错误发生：ra 指回自身，函数陷入循环

GDB 停在损坏版 `sum_then_double` 时，`ra` 原本指向 `demo2` 内的返回位置。执行调用 `sum_to` 的指令后，`ra` 被改成 `sum_then_double+4`。这个新值对 `sum_to` 完全正确：它计算完毕就应该回到调用之后，继续乘二。

<section class="lecture-slide rag-ppt" id="s3256" aria-labelledby="s3256-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3256-original" title="GDB 现场 54:16 · 先记住 demo2 正在等的地址"><img src="assets/screen.local/s081-05-s3256.webp" width="958" height="679" alt="GDB 现场 54:16：断点箭头停在 sum_then_double 的第一条 jal，上面 ra 还是 0x80006392 &lt;demo2+18&gt;。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3256" title="从 54:16 打开原片（新标签页，原站可能有声音）" aria-label="从 54:16 打开原片（新标签页，原站可能有声音）"><time>54:16</time></a></div></header>
<div>
<h4 id="s3256-title">先记住 demo2 正在等的地址</h4>
<p>断点箭头停在 <code>sum_then_double</code> 的第一条 <code>jal</code>，上面 <code>ra</code> 还是 <code>0x80006392 &lt;demo2+18&gt;</code>。高亮行下面直接是 <code>li</code>、<code>mul</code>、<code>ret</code>，这份程序没有留出保存旧 <code>ra</code> 的步骤。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3280" aria-labelledby="s3280-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3280-original" title="GDB 现场 54:40 · jal 改写了 ra，新的地址对谁有效？"><img src="assets/screen.local/s081-05-s3280.webp" width="958" height="679" alt="GDB 现场 54:40：现在箭头到了 sum_to，上方 ra 已变成 0x800065f4 &lt;sum_then_double+4&gt;。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a></div></header>
<div>
<h4 id="s3280-title">jal 改写了 ra，新的地址对谁有效？</h4>
<p>现在箭头到了 <code>sum_to</code>，上方 <code>ra</code> 已变成 <code>0x800065f4 &lt;sum_then_double+4&gt;</code>。在下面按这个地址找到 <code>li t0,2</code>：内层求和结束后应该去那里，但外层的返回地址已经不见了。</p>
</div>
</div>
</div>
</section>

问题出在下一层返回。`sum_to` 回来后，`sum_then_double` 做完乘法，执行自己的 `ret`，但它没有恢复更早的那个 `ra`。于是又跳回自己的乘二代码，再执行 `ret`，不断重复，始终回不到 `demo2`。这里不是函数“找不到任何地址”，而是使用了一个仍有效、却属于错误调用层次的地址。

<section class="lecture-slide rag-ppt" id="s3318" aria-labelledby="s3318-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3318-original" title="GDB 现场 55:18 · 停在外层 ret，目的地还在本函数里"><img src="assets/screen.local/s081-05-s3318.webp" width="958" height="679" alt="GDB 现场 55:18：最下方箭头指向 0x800065fa 的 ret。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3318" title="从 55:18 打开原片（新标签页，原站可能有声音）" aria-label="从 55:18 打开原片（新标签页，原站可能有声音）"><time>55:18</time></a></div></header>
<div>
<h4 id="s3318-title">停在外层 ret，目的地还在本函数里</h4>
<p>最下方箭头指向 <code>0x800065fa</code> 的 <code>ret</code>。抬头看 <code>ra</code>，再回到反汇编找 <code>0x800065f4</code>，两者只差 6 个字节；跳回去就会再次装入 2 并相乘。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3345" aria-labelledby="s3345-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3345-original" title="GDB 现场 55:45 · 沿着地址把这段死循环读一遍"><img src="assets/screen.local/s081-05-s3345.webp" width="958" height="370" alt="GDB 现场 55:45：命令历史从 +10 的 ret 回到 +4 的 li，再到 +6 的 mul，又遇到 +10。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3345" title="从 55:45 打开原片（新标签页，原站可能有声音）" aria-label="从 55:45 打开原片（新标签页，原站可能有声音）"><time>55:45</time></a></div></header>
<div>
<h4 id="s3345-title">沿着地址把这段死循环读一遍</h4>
<p>命令历史从 <code>+10</code> 的 <code>ret</code> 回到 <code>+4</code> 的 <code>li</code>，再到 <code>+6</code> 的 <code>mul</code>，又遇到 <code>+10</code>。反复执行的是这三条指令，不是再次调用求和函数，也没有一层层递归建栈。</p>
</div>
</div>
</div>
</section>

讲者用这一演示说明，caller/callee-saved 的表不是形式规则：破坏返回状态会直接改变控制流，而 GDB 能把抽象错误落实到某个寄存器与某条指令。他随后恢复原来的保存代码。

**学生问：** 为什么分配时减 16，不是 4？讲者先解释减法是在取得当前帧的空间，并指出 4 字节容不下 RV64 的保存值；口述一度混用“指令大小”和“寄存器大小”，课程人员提醒应该看寄存器宽度。关于为何通常是 16 的讨论继续到下一段。

<section class="lecture-slide rag-ppt" id="s3405" aria-labelledby="s3405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3405-original" title="汇编对读 56:45 · 恢复代码后，哪条指令取回外层地址？"><img src="assets/screen.local/s081-05-s3405.webp" width="657" height="459" alt="汇编对读 56:45：先看 sd ra,0(sp) 写入哪里，再看 ld ra,0(sp) 从哪里读回。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3405" title="从 56:45 打开原片（新标签页，原站可能有声音）" aria-label="从 56:45 打开原片（新标签页，原站可能有声音）"><time>56:45</time></a></div></header>
<div>
<h4 id="s3405-title">恢复代码后，哪条指令取回外层地址？</h4>
<p>先看 <code>sd ra,0(sp)</code> 写入哪里，再看 <code>ld ra,0(sp)</code> 从哪里读回。两次使用同一个地址；直到取回旧值，才执行 <code>addi sp,sp,16</code> 释放空间。</p>
</div>
</div>
</div>
</section>

## 用调用链和两层指针读懂参数

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　16 字节的解释与 dummymain 的帧信息

讲者接着说，常见帧中要存返回地址和旧帧指针，二者各占 8 字节，所以常看到 16；当前这个手写小例子没有完整保存 fp。他又打开 `kernel.asm`，展示编译器输出里类似的栈调整。

> **编者校正：** 完整理由还包括指定阅读明确规定的 **sp 按 16 字节对齐**。即使只保存一个 8 字节的 `ra`，也不能据此认定减 8 就符合标准调用约定。课堂的“两个 8 字节值”解释了常见布局，但不是对齐规则的替代；它与指令是 16 位还是 32 位无关。

<section class="lecture-slide rag-ppt" id="s3455" aria-labelledby="s3455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3455-original" title="汇编对读 57:35 · 分配了 16 字节，只用一格保存 ra"><img src="assets/screen.local/s081-05-s3455.webp" width="1025" height="294" alt="汇编对读 57:35：对照 sum_then_double 的开头与结尾：sp 先减 16 后加 16，访问的是 0(sp)。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3455" title="从 57:35 打开原片（新标签页，原站可能有声音）" aria-label="从 57:35 打开原片（新标签页，原站可能有声音）"><time>57:35</time></a></div></header>
<div>
<h4 id="s3455-title">分配了 16 字节，只用一格保存 ra</h4>
<p>对照 <code>sum_then_double</code> 的开头与结尾：<code>sp</code> 先减 16 后加 16，访问的是 <code>0(sp)</code>。列表里并没有第二条保存旧 <code>fp</code> 的存储；不能因为帧是 16 字节，就断定里面一定有两个保存值。</p>
</div>
</div>
</div>
</section>

接下来改看 C 代码。`demo4` 在栈上建立字符串指针数组，把参数数量和数组地址交给 `dummymain`，后者像一个简化的 main 那样逐个打印参数。演示中的字符串是 `foo`、`bar`、`baz`。

<section class="lecture-slide rag-ppt" id="s3495" aria-labelledby="s3495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3495-original" title="课堂源码 58:15 · 传进去的是三个指针，不是三个字符"><img src="assets/screen.local/s081-05-s3495.webp" width="1667" height="851" alt="课堂源码 58:15：先看下面 demo4 里的 char *args[]。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3495" title="从 58:15 打开原片（新标签页，原站可能有声音）" aria-label="从 58:15 打开原片（新标签页，原站可能有声音）"><time>58:15</time></a></div></header>
<div>
<h4 id="s3495-title">传进去的是三个指针，不是三个字符</h4>
<p>先看下面 <code>demo4</code> 里的 <code>char *args[]</code>。数组总大小除以一个元素的大小得到 3；上面 <code>dummymain</code> 据此逐个取出 <code>argv[i]</code>，交给 <code>%s</code> 打印。</p>
</div>
</div>
</div>
</section>

讲者在 `dummymain` 设置断点并运行 `demo 4`，然后用 `info frame`（可缩写为 `i frame`）观察当前帧。输出包括帧编号、帧地址、当前 pc、保存的 pc、调用者帧，以及参数等。0 号帧是当前最内层的调用，不是整个程序最早创建的帧。

<section class="lecture-slide rag-ppt" id="s3555" aria-labelledby="s3555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3555-original" title="GDB 现场 59:15 · 从 0 号帧抄下 saved pc"><img src="assets/screen.local/s081-05-s3555.webp" width="958" height="370" alt="GDB 现场 59:15：pc 是当前 dummymain 所在的 0x8000642c，saved pc 却是 0x800064b6。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3555" title="从 59:15 打开原片（新标签页，原站可能有声音）" aria-label="从 59:15 打开原片（新标签页，原站可能有声音）"><time>59:15</time></a></div></header>
<div>
<h4 id="s3555-title">从 0 号帧抄下 saved pc</h4>
<p><code>pc</code> 是当前 <code>dummymain</code> 所在的 <code>0x8000642c</code>，<code>saved pc</code> 却是 <code>0x800064b6</code>。末行还报告读取 <code>ustatus</code> 时远端返回 <code>E14</code>；这次输出有缺口，但两个地址仍可拿去交叉核对。</p>
</div>
</div>
</div>
</section>

他把保存的 pc 再拿到 `kernel.asm` 中搜索，发现它落在 `demo4` 内部，正好是预期返回的位置。这一步再次把“调用链”与机器地址对应起来：不是只相信符号名字，而是核对保存状态实际会把控制权送回哪里。

<section class="lecture-slide rag-ppt" id="s3585" aria-labelledby="s3585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3585-original" title="汇编对读 59:45 · 找到返回后要做的第一项检查"><img src="assets/screen.local/s081-05-s3585.webp" width="1200" height="257" alt="汇编对读 59:45：jalr 的目标标为 dummymain，紧接着的 800064b6 恰是刚才的 saved pc。" /></figure>
<div><span>汇编对读</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3585" title="从 59:45 打开原片（新标签页，原站可能有声音）" aria-label="从 59:45 打开原片（新标签页，原站可能有声音）"><time>59:45</time></a></div></header>
<div>
<h4 id="s3585-title">找到返回后要做的第一项检查</h4>
<p><code>jalr</code> 的目标标为 <code>dummymain</code>，紧接着的 <code>800064b6</code> 恰是刚才的 <code>saved pc</code>。右边的 <code>bltz</code> 对应上面的 <code>if (result &lt; 0)</code>，说明调用者会从检查结果这一步继续。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　backtrace、选择帧与字符串指针数组

`info args` 可以查看当前函数参数：这里 `argc=3`，`argv` 是一个地址。`backtrace` 或 `bt` 则列出多层调用。课堂看到的路径包含 `usertrap`、`syscall`、演示系统调用的处理函数、`demo4`，最后到 `dummymain`；trap 入口附近有普通函数回溯不够直接解释的部分，讲者没有把它当成完整的用户态调用链继续推演。

<section class="lecture-slide rag-ppt" id="s3655" aria-labelledby="s3655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3655-original" title="GDB 现场 60:55 · 从最内层读回到 usertrap"><img src="assets/screen.local/s081-05-s3655.webp" width="958" height="370" alt="GDB 现场 60:55：下方 bt 从 0 号 dummymain 列到 demo4、sys_demo、syscall、usertrap。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3655" title="从 60:55 打开原片（新标签页，原站可能有声音）" aria-label="从 60:55 打开原片（新标签页，原站可能有声音）"><time>60:55</time></a></div></header>
<div>
<h4 id="s3655-title">从最内层读回到 usertrap</h4>
<p>下方 <code>bt</code> 从 0 号 <code>dummymain</code> 列到 <code>demo4</code>、<code>sys_demo</code>、<code>syscall</code>、<code>usertrap</code>。再往外是问号；这里不能仅凭栈上的一个地址断言已还原用户态的调用链。</p>
</div>
</div>
</div>
</section>

想看某一层，可输入 `frame` 加编号。讲者选到 `syscall` 对应的一层，再用 `info frame` 查看其保存寄存器、局部状态和返回位置，然后用 `frame 0` 回到当前层。这改变的是调试器正在展示的上下文，并不是让被调试程序真正倒退执行。

<section class="lecture-slide rag-ppt" id="s3706" aria-labelledby="s3706-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3706-original" title="GDB 现场 61:46 · frame 3 只改变调试器的观察位置"><img src="assets/screen.local/s081-05-s3706.webp" width="958" height="370" alt="GDB 现场 61:46：第一行命令选中 syscall，接着 i frame 列出它的 saved pc 和已保存寄存器的位置。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3706" title="从 61:46 打开原片（新标签页，原站可能有声音）" aria-label="从 61:46 打开原片（新标签页，原站可能有声音）"><time>61:46</time></a></div></header>
<div>
<h4 id="s3706-title">frame 3 只改变调试器的观察位置</h4>
<p>第一行命令选中 <code>syscall</code>，接着 <code>i frame</code> 列出它的 <code>saved pc</code> 和已保存寄存器的位置。与刚才的 0 号帧相比，帧号和地址都换了，却没有执行一次函数返回。</p>
</div>
</div>
</div>
</section>

讲者说明，下一次实验会要求实现一个简化的 backtrace 帮助函数。它不用像 GDB 那样显示这么多信息，但动机相同：发生问题时，知道“我们是沿着哪些调用到这里的”。

仅看到 `argv` 的地址还不够，接下来要读它指向的数据。`p *argv` 取得第一个 `char *`，GDB 再按字符串显示为 `foo`；使用 `@` 指定连续元素数，就能查看多个数组成员。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　optimized out、指针的层次与十六进制误读

<section class="lecture-slide rag-ppt" id="s3780" aria-labelledby="s3780-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3780-original" title="GDB 现场 63:00 · 把指针数组解开一层"><img src="assets/screen.local/s081-05-s3780.webp" width="958" height="370" alt="GDB 现场 63:00：argv=0x3fffff9f68 是数组的起点。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）" aria-label="从 63:00 打开原片（新标签页，原站可能有声音）"><time>63:00</time></a></div></header>
<div>
<h4 id="s3780-title">把指针数组解开一层</h4>
<p><code>argv=0x3fffff9f68</code> 是数组的起点。<code>p *argv</code> 取出第一个指针 <code>0x80008a38</code>，GDB 又显示它指向的 <code>foo</code>；加上 <code>@2</code>，第二个指针和 <code>bar</code> 也出现了。</p>
</div>
</div>
</div>
</section>

讲者继续说明，可以用 `p *argv@argc` 让 GDB 根据 `argc` 显示整个指针数组，而不是手工写死元素数量。GDB 理解 C 类型，因此很多检查可以直接表达为 C 风格的解引用和索引操作。

**学生问：** 为什么有时 `argc`、`argv` 显示为 `optimized out`？讲者解释，编译器可能发现不必保留一个独立变量，直接在寄存器中完成计算，或者以另一种方式表达后续操作。此时按源变量名检索会困难。他提到在自己的普通项目里可尝试降低优化级别，但没有在课堂上修改本课程的构建设置。

**另一个学生问：** `p *argv` 显示在 `foo` 前的地址，是字符串地址吗？为什么它和 `argv` 不一样？讲者打开定义解释，`argv` 指向的是一组 `char *`；数组元素各自指向字符串。数组本身在栈上，而字符串字面量在另外的内核映像区域。因此“数组地址”与“第一个字符串地址”没有必须相同的理由。

<section class="lecture-slide rag-ppt" id="s3880" aria-labelledby="s3880-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3880-original" title="GDB 现场 64:40 · 三个后缀 38、40、48，间隔其实相同"><img src="assets/screen.local/s081-05-s3880.webp" width="958" height="298" alt="GDB 现场 64:40：看 p *argv@argc 的整行输出：三个字符串地址都以 0x 开头。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3880" title="从 64:40 打开原片（新标签页，原站可能有声音）" aria-label="从 64:40 打开原片（新标签页，原站可能有声音）"><time>64:40</time></a></div></header>
<div>
<h4 id="s3880-title">三个后缀 38、40、48，间隔其实相同</h4>
<p>看 <code>p *argv@argc</code> 的整行输出：三个字符串地址都以 <code>0x</code> 开头。低位从 <code>0x38</code> 到 <code>0x40</code> 是加 8，和下一段一样；这组间距说的是字符串的地址，不是根据数组元素的宽度推出来的。</p>
</div>
</div>
</div>
</section>

随后有人看到几个字符串地址末尾是 `38`、`40`、`48`，疑惑字符串都长三字节，为什么间距不一致。讲者先猜测是对齐造成的存储间隔；其他人立即指出，这些数字是**十六进制**，`0x40-0x38` 与 `0x48-0x40` 都是 8。学生承认误把十六进制外观当成十进制。关于对齐和地址间隔的简短解释在下一段开头收束。

## 在循环和结构体里验证调试结果

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　watchpoint 与条件断点：只停在关心的变化上

讲者承接刚才的问题，提醒不同对象大小、对齐和编译器布局可能让地址看起来有空隙，不应凭字符串可见字符个数猜下一个对象的位置。随后他说跳过第五个 demo，直接演示第六个。

这一例子的目标是介绍 watchpoint 和条件断点。进入函数时先出现了 `sum` 被优化的情形，讲者切到 `layout split` 对照汇编，发现编译器使用了保存寄存器保存计算状态。这也给前面“为什么需要 s 寄存器”提供了一个实际观察点。

<section class="lecture-slide rag-ppt" id="s4065" aria-labelledby="s4065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4065-original" title="GDB 现场 67:45 · 从 C 变量看不到的地方找寄存器线索"><img src="assets/screen.local/s081-05-s4065.webp" width="958" height="1011" alt="GDB 现场 67:45：底部 i locals 给出 sum = &lt;optimized out&gt;，中窗却能看到先存 s1、s2、s3，再把 1 装进 s1、10 装进 s2。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4065" title="从 67:45 打开原片（新标签页，原站可能有声音）" aria-label="从 67:45 打开原片（新标签页，原站可能有声音）"><time>67:45</time></a></div></header>
<div>
<h4 id="s4065-title">从 C 变量看不到的地方找寄存器线索</h4>
<p>底部 <code>i locals</code> 给出 <code>sum = &lt;optimized out&gt;</code>，中窗却能看到先存 <code>s1</code>、<code>s2</code>、<code>s3</code>，再把 1 装进 <code>s1</code>、10 装进 <code>s2</code>。这些是编译器布置循环的线索，不能据此指定某一个寄存器始终代表 <code>sum</code>。</p>
</div>
</div>
</div>
</section>

讲者尝试监视循环变量 `i`，但当时尚未进入声明它的 `for` 循环作用域，因此不能直接按该名字取得值。单步进入后，再用 `info locals` 才看到它。他也尝试对 `sum` 设置 watchpoint，让其变化时通知调试器；继续执行后，课堂遇到了这个局部表达式不能再被监视、监视点被删除的情况，而不是得到一个始终成功的演示。

<section class="lecture-slide rag-ppt" id="s4079" aria-labelledby="s4079-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4079-original" title="GDB 现场 67:59 · 两个名字查不到，原因不尽相同"><img src="assets/screen.local/s081-05-s4079.webp" width="958" height="370" alt="GDB 现场 67:59：先前 i locals 还认得 sum 这个名字，只是值已不可得。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4079" title="从 67:59 打开原片（新标签页，原站可能有声音）" aria-label="从 67:59 打开原片（新标签页，原站可能有声音）"><time>67:59</time></a></div></header>
<div>
<h4 id="s4079-title">两个名字查不到，原因不尽相同</h4>
<p>先前 <code>i locals</code> 还认得 <code>sum</code> 这个名字，只是值已不可得。再往下，<code>watch i</code> 提示当前上下文没有符号 <code>i</code>；这时断点还在函数开头，循环内的声明尚未生效。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4116" aria-labelledby="s4116-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4116-original" title="GDB 现场 68:36 · 能建监视点，不等于以后还能读出表达式"><img src="assets/screen.local/s081-05-s4116.webp" width="958" height="370" alt="GDB 现场 68:36：进入循环后，i locals 显示 i=1、sum=0。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4116" title="从 68:36 打开原片（新标签页，原站可能有声音）" aria-label="从 68:36 打开原片（新标签页，原站可能有声音）"><time>68:36</time></a></div></header>
<div>
<h4 id="s4116-title">能建监视点，不等于以后还能读出表达式</h4>
<p>进入循环后，<code>i locals</code> 显示 <code>i=1</code>、<code>sum=0</code>。<code>watch sum</code> 创建了 3 号监视点，但继续执行后 GDB 无法再求值，直接删除了它；没有得到一次可靠的新旧值比较。</p>
</div>
</div>
</div>
</section>

接下来提出更具体的调试问题：如果怀疑循环在 `i=5` 时出错，就不必从第一次迭代开始一路人工单步。可以给相关执行位置加条件，只在条件成立时停住。讲者设置后继续运行，下一段可以看到程序已先完成早期迭代，再在选定情况停下。

> **编者说明：** 监视点依赖表达式是否可求值、变量是否仍在作用域和目标调试能力。这里保留课堂遇到的限制，不把优化后的局部变量描述成一定能稳定监视的内存地址。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　条件断点结果与 Person 结构体演示

条件断点的效果是跳过前面的常规情况：继续执行后，终端已经输出前几项求和结果，调试器在满足条件时停止。画面中的实际输入是 `b sum_to if i==5`。这是课堂当前调试上下文中的操作记录；在自己的代码中使用条件时，还要确保条件表达式在断点位置可求值，不能假定被调函数总能直接访问调用者的局部变量名。

<section class="lecture-slide rag-ppt" id="s4145" aria-labelledby="s4145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4145-original" title="GDB 现场 69:05 · 让第 5 轮成为停下来的条件"><img src="assets/screen.local/s081-05-s4145.webp" width="958" height="370" alt="GDB 现场 69:05：上方保留着监视点被删的报错。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4145" title="从 69:05 打开原片（新标签页，原站可能有声音）" aria-label="从 69:05 打开原片（新标签页，原站可能有声音）"><time>69:05</time></a></div></header>
<div>
<h4 id="s4145-title">让第 5 轮成为停下来的条件</h4>
<p>上方保留着监视点被删的报错。下面 <code>i locals</code> 仍能读出 <code>i=1</code>，然后输入 <code>b sum_to if i==5</code>，GDB 回报断点 4 和它的指令地址。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4158" aria-labelledby="s4158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4158-original" title="双终端演示 69:18 · 停下时右边已经打印了四项"><img src="assets/screen.local/s081-05-s4158.webp" width="1277" height="358" alt="双终端演示 69:18：右边从 $ demo 6 往下读到 1、3、6、10，这是前四轮调用 sum_to(i) 的结果。" /></figure>
<div><span>双终端演示</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4158" title="从 69:18 打开原片（新标签页，原站可能有声音）" aria-label="从 69:18 打开原片（新标签页，原站可能有声音）"><time>69:18</time></a></div></header>
<div>
<h4 id="s4158-title">停下时右边已经打印了四项</h4>
<p>右边从 <code>$ demo 6</code> 往下读到 1、3、6、10，这是前四轮调用 <code>sum_to(i)</code> 的结果。左边停在 4 号断点的第一条 <code>mv</code>，所以第五轮的 15 还来不及打印。</p>
</div>
</div>
</div>
</section>

讲者总结两种工具各自的用途：怀疑某个特定边界输入，就设条件断点；怀疑“不该变化的值发生了变化”，或某次写入后出错，就用 watchpoint 追踪变化。

最后一个主题是结构体的内存布局。结构体是一段连续的存储区域，成员按照布局规则放置；它像数组一样占据一块内存，但各字段可以有不同类型。课堂没有深入展开所有 padding 和对齐规则，而是用一个小结构体展示怎样在 GDB 中观察。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="课表课件 p.6 · 三个字段画成一列，不表示它们等宽"><img src="assets/slides.local/s081-05-p06.webp" width="859" height="1157" alt="课表课件 p.6：下半部的 f1、f2、f3 表示一个结构体内按声明顺序排放的字段；具体偏移还要算上对齐填充。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表课件 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">三个字段画成一列，不表示它们等宽</h4>
<p>下半部的 <code>f1</code>、<code>f2</code>、<code>f3</code> 表示一个结构体内按声明顺序排放的字段；具体偏移还要算上对齐填充。上半部是前面解释 <code>text</code> 时用过的教材图 3.4，不是 <code>Person</code> 的布局。在 2020 参考版 <code>exec.c</code> 中，<code>argc</code>、<code>argv</code> 经 <code>a0</code>、<code>a1</code> 交给程序，不能照图把它们和一个假返回地址都当作初始栈槽。</p>
</div>
</div>
</div>
</section>

演示定义 `struct Person`，当前启用的字段只有两个 `int`：`id` 和 `age`。`demo7` 设置 `id=1215`、`age=22`，把 `&p` 传给 `printPerson(struct Person *p)`。讲者清除旧断点和监视点，在打印函数处断下，运行 `demo 7`。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="课堂源码 70:45 · 先数清真正参与布局的字段"><img src="assets/screen.local/s081-05-s4245.webp" width="1382" height="913" alt="课堂源码 70:45：char *name 和赋名字的语句都被注释。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">先数清真正参与布局的字段</h4>
<p><code>char *name</code> 和赋名字的语句都被注释。下面 <code>demo7</code> 给两个 <code>int</code> 赋值，再传 <code>&amp;p</code>；上面的 <code>printPerson</code> 因此要用 <code>p-&gt;id</code> 和 <code>p-&gt;age</code> 访问它们。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4300" aria-labelledby="s4300-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4300-original" title="GDB 现场 71:40 · 第一个 p 是命令，第二个 p 才是参数"><img src="assets/screen.local/s081-05-s4300.webp" width="958" height="370" alt="GDB 现场 71:40：p p 得到类型 struct Person * 及地址 0x3fffff9f78。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4300" title="从 71:40 打开原片（新标签页，原站可能有声音）" aria-label="从 71:40 打开原片（新标签页，原站可能有声音）"><time>71:40</time></a></div></header>
<div>
<h4 id="s4300-title">第一个 p 是命令，第二个 p 才是参数</h4>
<p><code>p p</code> 得到类型 <code>struct Person *</code> 及地址 <code>0x3fffff9f78</code>。下一条 <code>p *p</code> 让 GDB 按类型解引用，这才显示 <code>id = 1215</code>、<code>age = 22</code>。</p>
</div>
</div>
</div>
</section>

讲者进一步尝试用 GDB 的 `x` 命令观察该地址的原始内存。画面里执行 `x/d 0x3fffff9f78` 得到 `-65`，又试了该地址加 8、减 8，得到 `-80`；并没有直接显示成前面的两个字段值。

<section class="lecture-slide rag-ppt" id="s4319" aria-labelledby="s4319-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4319-original" title="GDB 现场 71:59 · 换成 x/d，怎么读成了负数？"><img src="assets/screen.local/s081-05-s4319.webp" width="958" height="370" alt="GDB 现场 71:59：把上面的两个字段与下方的 -65、-80 分开。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4319" title="从 71:59 打开原片（新标签页，原站可能有声音）" aria-label="从 71:59 打开原片（新标签页，原站可能有声音）"><time>71:59</time></a></div></header>
<div>
<h4 id="s4319-title">换成 x/d，怎么读成了负数？</h4>
<p>把上面的两个字段与下方的 <code>-65</code>、<code>-80</code> 分开。<code>x</code> 看的是指定地址处按当前单元大小解释的内存；地址加 8 也不是这里第二个 <code>int</code> 的位置。</p>
</div>
</div>
</div>
</section>

> **编者说明：** `x/d` 只指定十进制格式，没有在这条命令中指定读取单元宽度；GDB 会沿用当前的单元大小。`-65` 与 1215 的低字节按有符号字节解释相符，但这里的命令记录不足以完整还原此前的格式设置。若要明确检查这个两字段例子，可用 `x/2wd p` 指定两个 4 字节单元（本例的 `age` 在首地址加 4 处）；这是编者建议，未在本次制作中运行。

> **编者限定：** “通常按引用传递”描述的是这里显式传指针的代码习惯。C 也允许按值传结构体；具体寄存器或内存传递规则要看 ABI，不能把本例推广为所有结构体调用都只能传指针。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:08　调试方法收束与编译器由谁开发

讲者总结，GDB 不只是“下一步、再下一步”的工具：它还能检查参数、结构体、寄存器和调用帧。接下来 traps 实验需要处理汇编与栈帧，希望大家能用这些工具观察状态，而不是只靠添加打印语句猜测问题。

<section class="lecture-slide rag-ppt" id="s4335" aria-labelledby="s4335-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4335-original" title="GDB 现场 72:15 · 回到有类型的信息，再读一次现场"><img src="assets/screen.local/s081-05-s4335.webp" width="958" height="370" alt="GDB 现场 72:15：上面再次出现 -65，但 p *p 仍读出 1215 和 22。" /></figure>
<div><span>GDB 现场</span><a class="recording-time" href="https://youtu.be/s-Z5t_yTyTM?t=4335" title="从 72:15 打开原片（新标签页，原站可能有声音）" aria-label="从 72:15 打开原片（新标签页，原站可能有声音）"><time>72:15</time></a></div></header>
<div>
<h4 id="s4335-title">回到有类型的信息，再读一次现场</h4>
<p>上面再次出现 <code>-65</code>，但 <code>p *p</code> 仍读出 1215 和 22。再往下的 <code>i frame</code> 把 <code>p</code>、当前帧和返回地址一起列出；末行的 <code>ustatus</code> 读取错误也还在。</p>
</div>
</div>
</div>
</section>

最后开放提问。**学生问：** 把 C 编译到不同 ISA 的编译器，是指令集设计者负责写，还是第三方负责？讲者举出 GCC 和 Clang/LLVM，说明常见编译器项目可以独立于 ISA 的制定者存在。新的 ISA 需要指令语义、调用约定等文档，编译器实现者会依据这些接口工作，双方通常需要合作。

讲者对具体组织关系使用了“我认为”“可能”等措辞，并推测 RISC-V 出自研究项目，早期工具链也可能由相关研究者直接参与。他随后提到 Intel 与 GCC/LLVM 的关系，但这部分不是经过课堂验证的项目贡献史。

> **编者校正：** 不应将最后的即兴回答理解成“处理器厂商不参与 GCC/LLVM”。这些开源项目可以有芯片厂商、独立开发者和研究人员共同贡献；“编译器不是 ISA 本身”也不意味着开发者群体互不重叠。

等候其他问题后，讲者感谢同学，表示比预定时间提前几分钟结束。录制在最后告别处结束；末条 ASR 的显示结束时间略越过视频元数据时长，没有据此续写额外课堂内容。

## 来源与校订说明

- 视频：Nicolas Kaashoek 主讲，*6.S081 Fall 2020 Lecture 5: RISC-V Calling Convention and Stack Frames*，David Morejon 频道，2020-09-21；官方课表链接的视频 ID 为 `s-Z5t_yTyTM`，时长 4508 秒。视频来源见页底视频信息；正文时间是阅读窗口，不是声称每句话刚好在段界说完。
- 字幕：YouTube 英文 ASR，无人工字幕；共 1917 条非空 cue，起点 1.280 秒，最后一条原始结束于 4509.520 秒，比视频时长多 1.520 秒。正文末尾封顶 75:08；开头无字幕区没有虚构发言。字幕全文已读，未逐句听音；画面按讲解节点选取，非逐帧复核。
- 术语校订：ASR 的 risk five、cisco、sum2、gdv/gdp、rv/rxc 等，结合上下文及画面分别校订为 RISC-V、syscall、`sum_to`、GDB、`argv/argc`。关于不确定的说话人，使用“学生”“课程人员”，不强行指定姓名。
- 官方 [slides](https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf) 六页用于核对概念与板书。官方 [文字提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv.txt) 标题仍为 **2019 Lecture 11**，示例编号、执行顺序和录课不同，且栈调整符号有误；没有用它覆盖 2020 视频的时间线，也没有把其中的 inline assembly 等未讲内容补成课堂发言。
- 编者技术核对使用指定 `riscv-calling.pdf` 和固定的 2020 xv6 参考快照 `e23d53f27f6e187732a92a2b4705639d1c260f05`；录课画面中的 `kernel/demos.c`、`kernel/asmdemo.S` 属于讲者定制工作树，不声称与该快照相同。图中运行结果来自当堂演示，未在此重跑。
- 视频与课件仅用于经授权的个人非商业学习；本页为按原序整理的中文译述，指定阅读仍归原权利人所有。各段证据、问答与校正记录在 `sources/coverage.json`；指定阅读的技术规则见[课程资料](#/c/mit-6.s081-2020/lec/lec05?v=materials)，机制提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec05?v=notes)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 5 讲实录](https://youtu.be/s-Z5t_yTyTM)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
