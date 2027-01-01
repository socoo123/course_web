---
source: MIT 6.S081 Fall 2020 Lecture 9 英文自动字幕；官方课堂提纲、板书与固定 2020 源码辅助校对
video: Frans Kaashoek · Interrupts · 97:18
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 33 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 9 讲 · 中文译稿

在 `$ ls` 这几个字符中，谁发出了美元符号？谁让刚按下的 `l` 出现在屏幕上？Frans Kaashoek 先补演示真实机器的内存使用，再把这两个方向分别追到 UART、中断控制器和 xv6 的缓冲区。片尾还保留了一个没有当场解开的数组大小问题。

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

## 从 top 回到一个异步事件

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　先问实验体验：traps 与 lazy allocation

正式开始之前，Frans 向已经进入会议的同学做了一个非正式调查：traps 实验做得怎么样？如果已经开始 lazy allocation，感觉又如何？尤其想知道，它们是否比前面的页表实验更容易推进。

Andrew 说，traps 整体还好，主要障碍是正确使用 trampoline 页；把这一点弄明白以后，其余部分就比较顺畅。Frans 回应，这正是实验希望达到的目的：让大家真正接触 trap 处理的入口和出口，而不是只在纸上听一遍。

Amir 觉得 traps 比页表实验更可控，也有一些可以巧妙实现的地方；lazy allocation 目前仍在调试，但总体体验也比页表实验好。Frans 说，这个反馈让他很高兴，学生能觉得后面的实验没有那么痛苦，是课程团队希望看到的。

Timmy 的感受类似：这两个实验比页表实验好一些。lazy allocation 中比较难的是处理 `read`、`write` 等相关情况，但仍然可以接受。随后 Frans 问 Catherine 的体验；中间有一个确认点到的是哪位 Catherine 的小插曲，她也回答，后面的实验确实没有页表实验那么痛苦。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　补上上一讲的演示：真实系统为什么几乎没有空闲内存

Frans 总结，页表实验实际比课程团队原先预想的更难，所以想先听听后续实验的反馈。接着欢迎大家进入这次关于中断的讲座。不过，在进入主题前，他想补充上周没有来得及展示的内容：真实操作系统如何使用内存。

他切换到终端，展示通过 Athena 的登录机器进入系统后运行的 `top`。上周讨论了页面换出、寻找空闲内存等问题，现在可以在真实运行的机器上观察其背景。`top` 的内存统计显示机器装有相当多的内存，但真正空闲的只是其中很小一部分。

这里不能把“内存被使用”全理解成“应用程序正在占用”。很大一块被用作 buffer cache，也就是缓冲缓存。操作系统通常不希望让物理内存闲置：如果应用暂时不需要它，用来缓存数据也能做有用的事。因此，系统几乎没有大块完全空闲的内存，并不罕见。

<section class="lecture-slide rag-ppt" id="s0273" aria-labelledby="s0273-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0273-original" title="终端 · top 04:33 · 内存总量、空闲量和可用量是三回事"><img src="assets/screen.local/s081-09-s0273.webp" width="956" height="141" alt="终端 · top 04:33：看 KiB Mem：总量 33,048,332，完全空闲的只有 1,848,764，右侧缓存一项却有 26,986,772。" /></figure>
<div><span>终端 · top</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=273" title="从 04:33 打开原片（新标签页，原站可能有声音）" aria-label="从 04:33 打开原片（新标签页，原站可能有声音）"><time>04:33</time></a></div></header>
<div>
<h4 id="s0273-title">内存总量、空闲量和可用量是三回事</h4>
<p>看 <code>KiB Mem</code>：总量 33,048,332，完全空闲的只有 1,848,764，右侧缓存一项却有 26,986,772。下一行的 <code>avail</code> 约 2,805 万 KiB，远大于 <code>free</code>。这台机器的 swap 总量显示为 0；这里看见的是缓存利用，不是换页正在发生。</p>
</div>
</div>
</div>
</section>

这会影响后续分配。内核或应用若只需要少数页面，也许能从已有空闲页取得；但若需要很多内存，就可能必须从应用占用的页面或缓存中回收一些东西。Frans 用这个观察提醒大家：在真实系统中，获得新内存不总是简单、廉价地从一堆闲置页面里拿一页。这里展示的是运行状态和管理思路，没有在课堂上实施页面换出实验。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　虚拟大小、驻留内存，以及硬件为什么要打断 CPU

Frans 把 `top` 的进程列表按驻留内存排序，比较各进程的虚拟地址空间大小与真正占用的物理内存。后一项通常小得多；共享内存一列则包括共享库带来的共享页面。这正是上一讲讨论的需求分页、共享等虚拟内存机制在真实系统中的体现：虚拟地址空间不能直接当成物理内存消耗。

<section class="lecture-slide rag-ppt" id="s0395" aria-labelledby="s0395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0395-original" title="终端 · top 06:35 · 沿同一行横读 VIRT、RES 和 SHR"><img src="assets/screen.local/s081-09-s0395.webp" width="609" height="328" alt="终端 · top 06:35：这里只截取进程表的资源列。" /></figure>
<div><span>终端 · top</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=395" title="从 06:35 打开原片（新标签页，原站可能有声音）" aria-label="从 06:35 打开原片（新标签页，原站可能有声音）"><time>06:35</time></a></div></header>
<div>
<h4 id="s0395-title">沿同一行横读 VIRT、RES 和 SHR</h4>
<p>这里只截取进程表的资源列。第一行 <code>VIRT</code> 为 1,240,052，<code>RES</code> 为 237,436；并不是每个虚拟页都占着一页内存。<code>SHR</code> 描述驻留页中可共享的部分，不是应该再加到 <code>RES</code> 上的第三笔开销。</p>
</div>
</div>
</div>
</section>

屏幕上还有一些有趣的背景：登录用户很多，进程接近千个，负载却不高；机器已连续运行了很长时间。Frans 开玩笑说，大家正在修改的 xv6 内核恐怕很少能连续活这么久。他也指出列表中能看到课程同学及 QEMU 进程，鼓励大家自己运行 `top` 观察。字幕中的数字有口头更正，屏幕也在刷新。例如 04:33 一帧显示运行 249 天、103 个登录会话和 952 个任务；06:35 则是 102 个会话、946 个任务。登录会话数并不等于互不相同的人数。

回到中断。目标很直接：硬件有时需要软件现在就来处理事情。例如网络接口收到包，或用户按下一个键。软件不能永远按原先路径继续执行，而要先把正在做的工作保存起来，处理这个事件，再恢复原先的工作。

这个“保存、处理、恢复”的机制并不陌生。系统调用、缺页异常也会让 CPU 进入内核，然后恢复先前的执行。中断使用同一套基本 trap 机制；真正值得单独讨论的，是它带来的上下文与并发问题。

<section class="lecture-slide rag-ppt" id="s0534" aria-labelledby="s0534-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0534-original" title="课堂板书 08:54 · 谁要 CPU 现在就响应？"><img src="assets/screen.local/s081-09-s0534.webp" width="1313" height="727" alt="课堂板书 08:54：上面是硬件的要求，下面是软件的三步：保存手头的工作、处理中断、恢复工作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=534" title="从 08:54 打开原片（新标签页，原站可能有声音）" aria-label="从 08:54 打开原片（新标签页，原站可能有声音）"><time>08:54</time></a></div></header>
<div>
<h4 id="s0534-title">谁要 CPU 现在就响应？</h4>
<p>上面是硬件的要求，下面是软件的三步：保存手头的工作、处理中断、恢复工作。先别假定发起事件的设备与被暂停的程序有什么关系。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　中断新增的三个难点

Frans 列出中断与系统调用、异常相比特别值得注意的三件事。

第一是**异步性**。系统调用与调用它的进程有清楚的关系：进程发起请求，内核在这个调用者的上下文中工作。设备中断则不一定与当前运行进程有关。硬件到某个时刻才发出中断，此时 CPU 上可能已经运行了另一个完全无关的进程。中断处理程序不能把“我打断了谁”当成“这个事件属于谁”。

<section class="lecture-slide rag-ppt" id="s0602" aria-labelledby="s0602-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0602-original" title="课堂板书 10:02 · 共用 trap 入口，却没有固定的请求者"><img src="assets/screen.local/s081-09-s0602.webp" width="1607" height="804" alt="课堂板书 10:02：右侧大括号把系统调用和其他 trap 的保存、处理、恢复放在一起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=602" title="从 10:02 打开原片（新标签页，原站可能有声音）" aria-label="从 10:02 打开原片（新标签页，原站可能有声音）"><time>10:02</time></a></div></header>
<div>
<h4 id="s0602-title">共用 trap 入口，却没有固定的请求者</h4>
<p>右侧大括号把系统调用和其他 trap 的保存、处理、恢复放在一起。左侧从硬件引出的箭头却指向 <code>asynchronous</code>：键入字符的时刻，不由当前执行的指令决定。</p>
</div>
</div>
</div>
</section>

第二是**并发**。设备与 CPU 真正在并行工作。网卡可能独立地从网络接收数据，然后才发出中断；与此同时 CPU 正在执行别的代码。UART 也是如此。驱动要协调两个可以独立前进的参与者，这是后续并发、锁课程的起点。

第三是**设备编程**。要让外部设备做事，就必须了解设备的控制接口。像 RISC-V 有指令集和寄存器手册一样，每种设备也有自己的手册，说明有哪些寄存器、读写某些位有什么效果。有些设备文档不如处理器手册清楚，这会让驱动更难写。

本讲不会铺开所有设备，而是沿着一个非常小的例子，把这些复杂性落到实处：shell 提示符如何出现在屏幕上，用户键入的字符又如何回到 shell。

## 从板上的连线到驱动的两个入口

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　整讲围绕 `$ ls`：先看中断从哪里来

Frans 写下 `$ ls`。`$` 是 shell 输出的提示符，`l` 和 `s` 是用户键入、又回显到控制台的字符。剩余的大部分讲授，就是解释这几个字符背后需要哪些机制。字符数量很少，牵涉的软硬件层次却很多。

<section class="lecture-slide rag-ppt" id="s0762" aria-labelledby="s0762-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0762-original" title="课堂板书 12:42 · 把三个问题都带到提示符旁边"><img src="assets/screen.local/s081-09-s0762.webp" width="1601" height="914" alt="课堂板书 12:42：右上角刚写下并划线的 $ ls 是分析对象，不是已在终端执行的命令。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=762" title="从 12:42 打开原片（新标签页，原站可能有声音）" aria-label="从 12:42 打开原片（新标签页，原站可能有声音）"><time>12:42</time></a></div></header>
<div>
<h4 id="s0762-title">把三个问题都带到提示符旁边</h4>
<p>右上角刚写下并划线的 <code>$ ls</code> 是分析对象，不是已在终端执行的命令。左下三项分别追问：事件何时发生、谁能同时运行、软件怎么命令设备。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带案例的开场整页</summary><figure class="diagram" id="p01-original" title="课表板书 p.1 · 同一条命令里有两个方向"><img src="assets/slides.local/s081-09-p01.webp" width="1800" height="1013" alt="课表板书 p.1：按页右上角的字符分工：$ 是 shell 发的，l 和 s 由人键入。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">同一条命令里有两个方向</h4>
<p>按页右上角的字符分工：<code>$</code> 是 shell 发的，<code>l</code> 和 <code>s</code> 由人键入。页面中间那三步解释控制如何交还；底部三项解释为什么仅仅会恢复寄存器还不够。</p>
</div>
</div>
</div>
</section>

他先展示 SiFive 开发板照片。板上有以太网接口、Micro USB、MicroSD、复位按钮以及扩展连接器等。来自设备的信号通过板上连线连接到处理器，因此 CPU 必须有方法感知这些设备的事件。

照片上标注了 UART 的发送和接收连线。Frans 对其中具体引脚、UART 芯片所在位置使用了“我认为”的措辞；这里保留为课堂定位说明，不把这种口头猜测升级为硬件接线结论。重要的观察是：UART 有发送方向和接收方向，它通过这些连线与外部通信。

<section class="lecture-slide rag-ppt" id="s0884" aria-labelledby="s0884-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0884-original" title="板卡照片与批注 14:44 · 从插座找到串行接口的两个方向"><img src="assets/screen.local/s081-09-s0884.webp" width="1534" height="913" alt="板卡照片与批注 14:44：先找左下被圈住的 MicroUSB，再沿板底的手写连线看 UART0 TX 和 RX。" /></figure>
<div><span>板卡照片与批注</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=884" title="从 14:44 打开原片（新标签页，原站可能有声音）" aria-label="从 14:44 打开原片（新标签页，原站可能有声音）"><time>14:44</time></a></div></header>
<div>
<h4 id="s0884-title">从插座找到串行接口的两个方向</h4>
<p>先找左下被圈住的 MicroUSB，再沿板底的手写连线看 <code>UART0 TX</code> 和 <code>RX</code>。它们分别提示发送和接收；照片上的圈线是讲者当场定位用的，并非逐脚验证的电路图。</p>
</div>
</div>
</div>
</section>

接下来从板卡照片进入处理器框图。QEMU 所模拟的环境与展示的 SiFive 板有相似结构，但并非逐项完全一致；尤其是稍后会看到的 UART 地址和设备型号，不能只根据这张板卡图来认定。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带接口标注的板卡原页</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 板上的接口与芯片内部的设备"><img src="assets/slides.local/s081-09-p02.webp" width="1800" height="1013" alt="课表板书 p.2：左边的以太网口、右边的 MicroSD 和下方的扩展座都在板上。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">板上的接口与芯片内部的设备</h4>
<p>左边的以太网口、右边的 MicroSD 和下方的扩展座都在板上。中央指向 SiFive FU540-C000 的标注把视线引向下一页：连到板上之后，处理器怎样访问它们？</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　PLIC：把设备中断路由给处理器核

处理器框图右边有 UART 等设备，另一侧是 DRAM。UART 出现在物理地址空间的某个位置，软件可以用 load、store 访问它的寄存器。课堂随后把注意力放到 PLIC，即 Platform-Level Interrupt Controller，平台级中断控制器。

<section class="lecture-slide rag-ppt" id="s0957" aria-labelledby="s0957-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0957-original" title="芯片框图与批注 15:57 · 圈出 UART0，还要再找 PLIC"><img src="assets/screen.local/s081-09-s0957.webp" width="582" height="717" alt="芯片框图与批注 15:57：大圈内是片上外设，小圈标出 UART0。" /></figure>
<div><span>芯片框图与批注</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=957" title="从 15:57 打开原片（新标签页，原站可能有声音）" aria-label="从 15:57 打开原片（新标签页，原站可能有声音）"><time>15:57</time></a></div></header>
<div>
<h4 id="s0957-title">圈出 UART0，还要再找 PLIC</h4>
<p>大圈内是片上外设，小圈标出 UART0。左上另一个圈是平台级中断控制器，下面的 <code>DRAM</code> 连到内存控制器。访问 UART 的寄存器和接收它的中断是两件事。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开芯片整体布局</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · UART0 与 DRAM 不在同一条分支上"><img src="assets/slides.local/s081-09-p03.webp" width="1800" height="1013" alt="课表板书 p.3：从左边的处理器核出发，向下经缓存到 DDR 控制器；向右则经互连到各外设。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">UART0 与 DRAM 不在同一条分支上</h4>
<p>从左边的处理器核出发，向下经缓存到 DDR 控制器；向右则经互连到各外设。能用地址选中这两类目标，并不表示它们都像 RAM 那样存取。底图为 SiFive 的 FU540-C000。</p>
</div>
</div>
</div>
</section>

设备中断线进入 PLIC，由 PLIC 管理并转给处理器核。展示的 SiFive 图中有 53 条片上设备中断输入；这是这张硬件图的配置，不是 xv6 可移植的固定设备数量。课堂运行 QEMU 时使用多个核，内核可以配置哪些核接收哪些中断。

如果此时没有核能够处理，例如各核暂时关闭了中断，PLIC 会保留待处理状态，等到有合适的接收者。其交互可以理解成：PLIC 通知某个核存在待处理中断；核 **claim** 它；PLIC 记录这次中断已被认领；处理完后，核再告知 **complete**。

<section class="lecture-slide rag-ppt" id="s1047" aria-labelledby="s1047-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1047-original" title="中断连线与批注 17:27 · 外部中断和本地定时器走两条线"><img src="assets/screen.local/s081-09-s1047.webp" width="1340" height="842" alt="中断连线与批注 17:27：顺着最左的片上设备读到 PLIC，再沿 External Interrupt 到右边的 hart。" /></figure>
<div><span>中断连线与批注</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1047" title="从 17:27 打开原片（新标签页，原站可能有声音）" aria-label="从 17:27 打开原片（新标签页，原站可能有声音）"><time>17:27</time></a></div></header>
<div>
<h4 id="s1047-title">外部中断和本地定时器走两条线</h4>
<p>顺着最左的片上设备读到 <code>PLIC</code>，再沿 External Interrupt 到右边的 hart。<code>CLINT</code> 的线另标 Software 和 Timer。右边的 <code>Hold interrupt</code> 是说可以保留待处理请求，不是说 PLIC 会替 UART 存下输入字节。</p>
</div>
</div>
</div>
</section>

**学生问：** 多个 hart 都向 PLIC 询问时，PLIC 会保证公平吗？Frans 回答，操作系统可以对 PLIC 进行配置，决定中断投递和优先级；PLIC 是提供路由机制的硬件，不能把它理解成自动替内核制定完整公平策略的调度器。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 SiFive 中断架构原页</summary><figure class="diagram" id="p04-original" title="课表板书 p.4 · 把不同 hart 的连线逐条对照"><img src="assets/slides.local/s081-09-p04.webp" width="1800" height="1013" alt="课表板书 p.4：图上 E51 标的是 Hart0，U54 画出了 Hart1 和 Hart4，中间还有省略号。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">把不同 hart 的连线逐条对照</h4>
<p>图上 E51 标的是 Hart0，U54 画出了 Hart1 和 Hart4，中间还有省略号。外部中断的目标可配置；不能按这张图里画出的方框数，推断课堂 QEMU 恰好运行几个核。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　驱动的上半部与下半部

Frans 补充，内核还能设置不同中断的优先级，决定哪些更重要。硬件提供相当多的灵活性，具体使用方式由内核决定。

转向软件。管理某个设备的代码叫驱动。在 xv6 中这些驱动位于内核内，主要是 C 代码；本讲重点查看的是 `uart.c`。Frans 画了一个上下两部分的框，并特意说明这不是地址空间布局，而是代码组织方式。

框的下半部是中断处理程序。硬件中断进入后，CPU 经 trap 入口到达对应处理代码。它不是由某个特定用户进程主动发起的调用，因此不能依赖某个固定进程的上下文。

<section class="lecture-slide rag-ppt" id="s1232" aria-labelledby="s1232-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1232-original" title="课堂板书 20:32 · 驱动下方的箭头不从 read 进来"><img src="assets/screen.local/s081-09-s1232.webp" width="1456" height="772" alt="课堂板书 20:32：uart.c 右边的框已经分成 top 和 bottom。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1232" title="从 20:32 打开原片（新标签页，原站可能有声音）" aria-label="从 20:32 打开原片（新标签页，原站可能有声音）"><time>20:32</time></a></div></header>
<div>
<h4 id="s1232-title">驱动下方的箭头不从 read 进来</h4>
<p><code>uart.c</code> 右边的框已经分成 top 和 bottom。左侧箭头径直进入下半部的中断处理程序，不需要某个用户进程先来调用它。</p>
</div>
</div>
</div>
</section>

框的上半部是进程或内核其他代码进入驱动的接口。例如控制台支持 `read`、`write`；系统调用沿调用链进入这些函数，要求读取或写出数据。

二者之间通常放队列。输出时，上半部可以把待发送字符放入队列；输入时，下半部可以把新收到的字符放入队列。队列把两边的速度和运行时机分离开，接下来读代码时会反复看到这种结构。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　为什么中断不能随便使用当前进程的页表

这个队列不仅保存数据，还使上半部和下半部不必同步出现。设备可以独立工作；CPU 也可以执行别的任务，到合适的时候再通过队列交接。

<section class="lecture-slide rag-ppt" id="s1301" aria-labelledby="s1301-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1301-original" title="课堂板书 21:41 · 两排槽位把两条入口连起来"><img src="assets/screen.local/s081-09-s1301.webp" width="1133" height="598" alt="课堂板书 21:41：看框中部：一根箭头从上方向队列放数据，另一根从中断处理程序向上伸。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1301" title="从 21:41 打开原片（新标签页，原站可能有声音）" aria-label="从 21:41 打开原片（新标签页，原站可能有声音）"><time>21:41</time></a></div></header>
<div>
<h4 id="s1301-title">两排槽位把两条入口连起来</h4>
<p>看框中部：一根箭头从上方向队列放数据，另一根从中断处理程序向上伸。写出字符时进程是生产者；接收字符时，生产者换成了设备一侧。</p>
</div>
</div>
</div>
</section>

Frans 特别指出，中断处理程序受到上下文约束。它不能理所当然地调用针对“当前用户”的 `copyin` 或 `copyout`：中断发生时的进程或页表，可能根本不是这批数据应当交给的那个进程。通常由上半部负责与用户进程交互，下半部只处理设备和内核中的缓冲数据。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开含两条入口的驱动全图</summary><figure class="diagram" id="p05-original" title="课表板书 p.5 · 用户地址应当由哪一侧解释？"><img src="assets/slides.local/s081-09-p05.webp" width="1800" height="1013" alt="课表板书 p.5：上方的 read/write 有调用者，下面的 interrupt handler 未必在这个调用者的上下文里。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">用户地址应当由哪一侧解释？</h4>
<p>上方的 <code>read/write</code> 有调用者，下面的 <code>interrupt handler</code> 未必在这个调用者的上下文里。两排格子暂存内核数据，等读进程回来再把字节复制到它的地址空间。</p>
</div>
</div>
</div>
</section>

现代系统里驱动数量很多，每种设备都需要对应代码，驱动总代码量甚至可能大于核心内核。困难不只是 trap 如何进入，而是必须适配大量各不相同的硬件接口。

随后解释 memory-mapped I/O。板卡制造者规定设备出现在物理地址空间的什么位置，操作系统需要知道这个布局。CPU 仍使用普通的 load、store 指令，但这些地址的读写实际上落在设备控制寄存器上。

因此，指令形式看起来像内存访问，语义却不同。读取可能取走一个收到的字符；写入可能启动发送。理解这些副作用，必须查设备文档，不能按普通 RAM 的行为来推测。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="课表板书 p.6 · 把读写对象从内存换成设备"><img src="assets/slides.local/s081-09-p06.webp" width="1800" height="1013" alt="课表板书 p.6：从右上角的 ld/st 读到下行的 control registers：同样的指令形式，目标地址不同，行为就不同。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">把读写对象从内存换成设备</h4>
<p>从右上角的 <code>ld/st</code> 读到下行的 <code>control registers</code>：同样的指令形式，目标地址不同，行为就不同。读走一个字符、写入一个发送请求，都可能改变设备状态。</p>
</div>
</div>
</div>
</section>

## 对照地址表、UART 手册和中断寄存器

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　物理地址表与 16550 寄存器表

Frans 并排展示两类文档。右边是 SiFive 的物理地址布局，标出 CLINT、PLIC、UART 等部件的位置；左边是 QEMU 使用的 16550 UART 的寄存器说明。

他再次提醒，QEMU 不是对这块 SiFive 板逐字逐位的复制。尤其 UART 在 QEMU 中的位置与右侧手册所列不同。课程代码最终以 QEMU 平台的定义为准。对本讲固定源码，`CLINT` 为 `0x02000000`，`PLIC` 为 `0x0c000000`，`UART0` 为 `0x10000000`；这些数值用源码校对了字幕里容易丢失的零。

<section class="lecture-slide rag-ppt" id="s1508" aria-labelledby="s1508-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1508-original" title="课堂手册 · SiFive 25:08 · 先查平台表：哪一段地址选中 UART？"><img src="assets/screen.local/s081-09-s1508.webp" width="670" height="426" alt="课堂手册 · SiFive 25:08：这张 SiFive 表下半部把 0x1000_0000 标为 PRCI，把 UART 0 放在 0x1001_0000。" /></figure>
<div><span>课堂手册 · SiFive</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1508" title="从 25:08 打开原片（新标签页，原站可能有声音）" aria-label="从 25:08 打开原片（新标签页，原站可能有声音）"><time>25:08</time></a></div></header>
<div>
<h4 id="s1508-title">先查平台表：哪一段地址选中 UART？</h4>
<p>这张 SiFive 表下半部把 <code>0x1000_0000</code> 标为 PRCI，把 UART 0 放在 <code>0x1001_0000</code>。同时找出 CLINT 和 PLIC。稍后切到 xv6 的 <code>memlayout.h</code>，UART0 的基址会不同。</p>
</div>
</div>
</div>
</section>

UART 看起来已经是很简单的设备，却仍有不能忽略的寄存器语义。寄存器偏移 0 是一个例子：正常工作模式下，读这个位置取得收到的数据；写这个位置则交给发送路径。于是，同一地址不等于一个普通的、读写对称的 RAM 字节。

<section class="lecture-slide rag-ppt" id="s1599" aria-labelledby="s1599-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1599-original" title="课堂手册 · 16550 26:39 · 再查芯片表：低三位同为 000，读写却不同"><img src="assets/screen.local/s081-09-s1599.webp" width="920" height="739" alt="课堂手册 · 16550 26:39：沿 A2、A1、A0 全为零的一行横读，左边是接收保持寄存器，右边是发送保持寄存器。" /></figure>
<div><span>课堂手册 · 16550</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1599" title="从 26:39 打开原片（新标签页，原站可能有声音）" aria-label="从 26:39 打开原片（新标签页，原站可能有声音）"><time>26:39</time></a></div></header>
<div>
<h4 id="s1599-title">再查芯片表：低三位同为 000，读写却不同</h4>
<p>沿 A2、A1、A0 全为零的一行横读，左边是接收保持寄存器，右边是发送保持寄存器。下面还有分频锁存器的行，说明解释地址还得知道当前模式。</p>
</div>
</div>
</div>
</section>

UART 的基本工作是串行通信：把一个字节的各个位依次放到发送线上；接收端把这些位重新组装成字节。发送线和接收线是不同方向，因此输出和输入不能混为一谈。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　波特率、中断使能与连续写寄存器的问题

UART 还可以配置线路速率，以及其他通信格式。Frans 向下滚动文档，展示每个寄存器各个位的解释。对本讲尤其重要的是 IER，即 Interrupt Enable Register，中断使能寄存器。软件设置相应位，才能让 UART 在输入到达或发送侧可继续工作时发出中断。

<section class="lecture-slide rag-ppt" id="s1723" aria-labelledby="s1723-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1723-original" title="课堂手册 · 16550 28:43 · 使能寄存器里，位 0 接收，位 1 发送"><img src="assets/screen.local/s081-09-s1723.webp" width="923" height="488" alt="课堂手册 · 16550 28:43：ByteRunner 网页在 IER BIT-0 下写的是 receiver ready，在 BIT-1 下写的是 transmitter empty。" /></figure>
<div><span>课堂手册 · 16550</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1723" title="从 28:43 打开原片（新标签页，原站可能有声音）" aria-label="从 28:43 打开原片（新标签页，原站可能有声音）"><time>28:43</time></a></div></header>
<div>
<h4 id="s1723-title">使能寄存器里，位 0 接收，位 1 发送</h4>
<p>ByteRunner 网页在 <code>IER BIT-0</code> 下写的是 receiver ready，在 <code>BIT-1</code> 下写的是 transmitter empty。设这两位允许设备报告事件；它们不表示此刻已经有输入或已经能发送。</p>
</div>
</div>
</div>
</section>

文档还区分轮询方式和中断方式，说明如何检查状态、如何配置控制位。这只是实际芯片资料的一个简版；即使 UART 相对简单，正确使用它也不能只记住一个“写字符”的地址。

<section class="lecture-slide rag-ppt" id="s1730" aria-labelledby="s1730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1730-original" title="课堂手册 · 16550 28:50 · 发送 FIFO 空了，线路也一定空了吗？"><img src="assets/screen.local/s081-09-s1730.webp" width="929" height="503" alt="课堂手册 · 16550 28:50：下面的轮询说明区分 LSR BIT-5 和 BIT-6：前者看发送 FIFO，后者还要求移位寄存器也空。" /></figure>
<div><span>课堂手册 · 16550</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a></div></header>
<div>
<h4 id="s1730-title">发送 FIFO 空了，线路也一定空了吗？</h4>
<p>下面的轮询说明区分 <code>LSR BIT-5</code> 和 <code>BIT-6</code>：前者看发送 FIFO，后者还要求移位寄存器也空。驱动想交下一个字节，未必需要等上个字节的最后一位离开线路。</p>
</div>
</div>
</div>
</section>

**学生问：** 如果连续两次写发送保持寄存器，第二次会不会把第一次还没发完的数据覆盖掉？硬件是否会保证不丢？

Frans 解释，这正是驱动必须遵守协议的地方。软件先把一个字节写给设备，UART 再慢慢把它发到线上；设备准备好继续接收后，通过状态或中断通知内核。不能因为 store 指令执行完，就认为设备已处理完那一字节，也不能不检查容量便无限写入。

对于带 FIFO 的型号，硬件可能暂存多个字符，而不是每次只能放一个；但 FIFO 仍然有限。下一段会继续这个容量问题，并把它连到 `$ ls` 的案例。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　硬件 FIFO 也有限：把发送和接收方向分开

Frans 说，这里使用的 16550A 内部有 FIFO，他记得大约能缓冲 16 个字符。不过，即便能放 16 个，也不意味着可以继续无限写入；软件仍需等设备告诉自己已经腾出位置。学生确认理解。这段中的 FIFO 容量是课堂口头说明，不是本次独立做过的硬件测量。

现在把整个交互先画成高层流程。打印 `$` 时，驱动把字符写入 UART 的发送接口；UART 独立发送，待可以继续发送时产生中断，内核便能交给它更多字符。

另一个方向是键盘输入。用户按下 `l`，这个输入经模拟终端连接交给 UART 接收侧。UART 收到一个完整字节后，通知 CPU；中断处理程序再从设备取走这个字符。

课堂用“两端 UART、串行线”的图景帮助理解输入输出连接。对正在 QEMU 下运行的 xv6 来说，这些外部连接由模拟器提供。关键不是要求笔记本的实体键盘必须接在这种 UART 上，而是 xv6 看到的设备接口确实如此。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="课表板书 p.7 · 把提示符和按键分别追到设备端"><img src="assets/slides.local/s081-09-p07.webp" width="1800" height="1013" alt="课表板书 p.7：上半页沿 $ 追到 UART，下面沿键盘追到接收线。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">把提示符和按键分别追到设备端</h4>
<p>上半页沿 <code>$</code> 追到 UART，下面沿键盘追到接收线。板书把输出端简写为字符发出后中断，读代码时要看发送端何时能接下一个字节；输入则看接收端是否已有数据。</p>
</div>
</div>
</div>
</section>

到这里，需要深入追踪的两条路径已经分清：一条是写出提示符，另一条是接收并回显用户输入。它们共享 UART 驱动，但触发事件和缓冲区方向不同。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　RISC-V 中断相关寄存器各管什么

Frans 列出会用到的几个寄存器。`sie` 是 supervisor interrupt-enable register，其中分别有外部中断、软件中断和定时器中断的使能位。本讲主要追踪外部设备中断；软件中断与定时器先只登记名称，后面问答才会继续展开。

`sstatus` 中还有一个 `SIE` 位，用来控制当前核在 supervisor 模式下是否接收相应中断。可以把 `sie` 的各位理解成分类开关，`sstatus.SIE` 理解成这一模式下的总开关。每个核都有自己的这些寄存器，所以一个核打开中断，不是直接把所有核都打开。

`sip` 表示待处理的 supervisor 中断状态；`scause` 则在进入 trap 时报告原因。二者不是同一个用途：一个描述哪些事件处于 pending，另一个帮助处理程序解释这次为什么进入。

最后是已经见过多次的 `stvec`：它保存 trap 入口地址，CPU 在接收系统调用、异常或相关中断后，把执行位置转向这里。课堂不再从头重讲全部入口汇编，而是准备查看 xv6 如何初始化这些机制。

<section class="lecture-slide rag-ppt" id="s2158" aria-labelledby="s2158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2158-original" title="课堂板书 35:58 · 把开关、待处理状态、原因和入口分列"><img src="assets/screen.local/s081-09-s2158.webp" width="1363" height="906" alt="课堂板书 35:58：sie 行的 E、S、T 是不同来源，sstatus 另有使能位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2158" title="从 35:58 打开原片（新标签页，原站可能有声音）" aria-label="从 35:58 打开原片（新标签页，原站可能有声音）"><time>35:58</time></a></div></header>
<div>
<h4 id="s2158-title">把开关、待处理状态、原因和入口分列</h4>
<p><code>sie</code> 行的 E、S、T 是不同来源，<code>sstatus</code> 另有使能位。下方的 <code>sip</code> 描述待处理中断；本次陷入的原因要查 <code>scause</code>，执行要去的入口由 <code>stvec</code> 指定。</p>
</div>
</div>
</div>
</section>

> **编者校注：SIE 的适用范围。** 这里的“总开关”主要描述在 S 模式中屏蔽 S 模式中断的情形。不要把它推广为“只要该位为零，正在 U 模式运行就绝不会陷入 S 模式中断”。跨特权级的使能规则还取决于当前特权级与委派设置。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开中断寄存器速查页</summary><figure class="diagram" id="p08-original" title="课表板书 p.8 · 不要把两个 SIE 读成同一个寄存器"><img src="assets/slides.local/s081-09-p08.webp" width="1800" height="1013" alt="课表板书 p.8：第一行是可分别选择来源的 sie，第二行说的是 sstatus 中的一位。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">不要把两个 SIE 读成同一个寄存器</h4>
<p>第一行是可分别选择来源的 <code>sie</code>，第二行说的是 <code>sstatus</code> 中的一位。末两行只写了名字，需补上不同的问题：为什么进入？从哪里执行？</p>
</div>
</div>
</div>
</section>

## 启动时让设备、PLIC 和每个核各就各位

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　从 start 到 main：先把中断通路搭起来

Frans 明确说，这一部分不使用 GDB 逐指令走，而是直接在编辑器中查看相关函数。首先打开 `start.c`。CPU 启动时运行于 machine 模式，`start` 配置后续执行环境，包括暂时关闭分页，让内核稍后建立页表。

`start` 设置异常和中断的委派，并写 `sie`，允许 supervisor 软件、定时器和外部中断这几类来源。代码还调用定时器初始化，因为这台平台的定时器中断先由 machine 模式处理；此处没有展开其细节。

<section class="lecture-slide rag-ppt" id="s2292" aria-labelledby="s2292-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2292-original" title="源码走读 38:12 · 在 M 模式安排下一步去哪里"><img src="assets/screen.local/s081-09-s2292.webp" width="820" height="850" alt="源码走读 38:12：w_mepc 指定 main，w_satp(0) 暂关分页。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2292" title="从 38:12 打开原片（新标签页，原站可能有声音）" aria-label="从 38:12 打开原片（新标签页，原站可能有声音）"><time>38:12</time></a></div></header>
<div>
<h4 id="s2292-title">在 M 模式安排下一步去哪里</h4>
<p><code>w_mepc</code> 指定 <code>main</code>，<code>w_satp(0)</code> 暂关分页。再往下看 <code>w_medeleg</code>、<code>w_mideleg</code> 与 <code>w_sie</code>：请求委派和打开三类来源是不同的写操作。这里是在编辑器里读 <code>start</code>，没有 GDB 停点。</p>
</div>
</div>
</div>
</section>

接着进入 `main.c`，看外部设备如何准备。最早初始化的设备之一是控制台，因为内核很早就要打印内容。`main` 调用 `consoleinit`，而 `consoleinit` 会继续调用 UART 初始化函数。

<section class="lecture-slide rag-ppt" id="s2331" aria-labelledby="s2331-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2331-original" title="源码走读 38:51 · 为什么 consoleinit 排在启动消息前？"><img src="assets/screen.local/s081-09-s2331.webp" width="858" height="548" alt="源码走读 38:51：核 0 的分支中，先配控制台和打印，再打印启动信息。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2331" title="从 38:51 打开原片（新标签页，原站可能有声音）" aria-label="从 38:51 打开原片（新标签页，原站可能有声音）"><time>38:51</time></a></div></header>
<div>
<h4 id="s2331-title">为什么 consoleinit 排在启动消息前？</h4>
<p>核 0 的分支中，先配控制台和打印，再打印启动信息。更下面才依次出现 <code>trapinithart</code>、<code>plicinit</code> 和 <code>plicinithart</code>；能打印启动信息并不表示中断通路已经齐全。</p>
</div>
</div>
</div>
</section>

这一阶段的目标不是处理一个已经到来的字符，而是让每一层都处在可工作的状态。UART 能发出中断、PLIC 愿意转交、CPU 愿意接收，是不同条件。只配置其中一层，不意味着整个链路就已经打通。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　uartinit 与 plicinit：设备使能不等于 CPU 已可接收

`consoleinit` 初始化锁，并调用 `uartinit`。Frans 暂时略过锁的实现，把重点放在设备配置顺序：先关闭 UART 中断，切换到设置波特率的方式，设置速率，再配置字长和校验方式，清理并启用内部 FIFO，最后启用接收与发送中断。

<section class="lecture-slide rag-ppt" id="s2348" aria-labelledby="s2348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2348-original" title="源码走读 39:08 · 控制台一次初始化，登记两个入口"><img src="assets/screen.local/s081-09-s2348.webp" width="657" height="378" alt="源码走读 39:08：先初始化 cons.lock，再调用 uartinit。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2348" title="从 39:08 打开原片（新标签页，原站可能有声音）" aria-label="从 39:08 打开原片（新标签页，原站可能有声音）"><time>39:08</time></a></div></header>
<div>
<h4 id="s2348-title">控制台一次初始化，登记两个入口</h4>
<p>先初始化 <code>cons.lock</code>，再调用 <code>uartinit</code>。下面把 <code>consoleread</code> 与 <code>consolewrite</code> 填进 <code>devsw[CONSOLE]</code>，以后文件层就是沿这两个函数指针找到控制台的。</p>
</div>
</div>
</div>
</section>

**Amir 问：** 波特率具体是什么？Frans 简答，它就是线路工作的速率。课堂这里只解释配置的含义，没有计算 UART 分频器。

<section class="lecture-slide rag-ppt" id="s2404" aria-labelledby="s2404-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2404-original" title="源码走读 40:04 · 两次写 IER 之间发生了什么？"><img src="assets/screen.local/s081-09-s2404.webp" width="724" height="632" alt="源码走读 40:04：先写零关中断。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2404" title="从 40:04 打开原片（新标签页，原站可能有声音）" aria-label="从 40:04 打开原片（新标签页，原站可能有声音）"><time>40:04</time></a></div></header>
<div>
<h4 id="s2404-title">两次写 IER 之间发生了什么？</h4>
<p>先写零关中断。置 <code>LCR_BAUD_LATCH</code> 时，偏移 0、1 暂作分频值的低、高字节；改回八位数据格式后，再清 FIFO 并同时开收发中断。此时偏移 1 才重新作 IER 用。</p>
</div>
</div>
</div>
</section>

此时 UART 已可以产生事件，但 PLIC 和 CPU 的接收条件还不一定具备。因此回到 `main`，继续看 `plicinit`。PLIC 自身也是内存映射硬件，其寄存器通过物理地址访问。

<section class="lecture-slide rag-ppt" id="s2474" aria-labelledby="s2474-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2474-original" title="源码走读 41:14 · QEMU 的地址和中断号不能互换"><img src="assets/screen.local/s081-09-s2474.webp" width="778" height="776" alt="源码走读 41:14：上方注释列出 virt 的物理布局。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2474" title="从 41:14 打开原片（新标签页，原站可能有声音）" aria-label="从 41:14 打开原片（新标签页，原站可能有声音）"><time>41:14</time></a></div></header>
<div>
<h4 id="s2474-title">QEMU 的地址和中断号不能互换</h4>
<p>上方注释列出 <code>virt</code> 的物理布局。下面 <code>UART0</code> 是 <code>0x10000000</code>，<code>UART0_IRQ</code> 却是 10；前者选寄存器，后者标识 PLIC 的中断源。磁盘又有自己的地址与编号。</p>
</div>
</div>
</div>
</section>

代码把 PLIC 的相关地址转换为 `uint32 *`，因为这里寄存器宽 32 位，然后写值。UART 对应中断源的优先级被设为非零，virtio 磁盘的中断源也同样处理；磁盘不是本讲重点，不再沿它追踪。

<section class="lecture-slide rag-ppt" id="s2510" aria-labelledby="s2510-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2510-original" title="源码走读 41:50 · 为什么是 IRQ 乘四？"><img src="assets/screen.local/s081-09-s2510.webp" width="939" height="319" alt="源码走读 41:50：plicinit 把 UART 和 virtio 两个来源都设为 1。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2510" title="从 41:50 打开原片（新标签页，原站可能有声音）" aria-label="从 41:50 打开原片（新标签页，原站可能有声音）"><time>41:50</time></a></div></header>
<div>
<h4 id="s2510-title">为什么是 IRQ 乘四？</h4>
<p><code>plicinit</code> 把 UART 和 virtio 两个来源都设为 1。每项 4 字节，UART 的优先级寄存器相对基址偏移 <code>10 × 4 = 40</code> 字节；这里没有向 UART 的数据寄存器写字符。</p>
</div>
</div>
</div>
</section>

> **编者校注。** `plicinit` 中写 1 的精确作用是设置中断源优先级，优先级 0 表示禁用。每个 hart 是否接收该来源，还要看接下来 `plicinithart` 的 enable 位和门限。固定快照把 `IER_TX_ENABLE` 定义为位 0、`IER_RX_ENABLE` 定义为位 1；这里同时 OR 两位，实际写入为 3。**这两个宏名在该快照里恰好对调了。** 课堂网页 28:43 标的是位 0 接收就绪、位 1 发送端空；53:02 的录课源码也已经写成 `IER_RX_ENABLE (1<<0)`、`IER_TX_ENABLE (1<<1)`。两位一起开看不出差别，只开一位就不能照搬快照的名字。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　每个 hart 表态，再由 scheduler 打开中断

`plicinit` 配置共享的 PLIC 中断源；紧接着 `plicinithart` 为具体 hart 配置接收条件。每个核都要表示自己愿意接收 UART 和 virtio 磁盘中断。QEMU 平台上 UART 的 IRQ 编号是 10；这个编号来自硬件平台，不是 UART 驱动自己随便分配的。

`plicinithart` 写该 hart 的 S 模式 enable 寄存器，同时把优先级门限设置为 0。课堂为简化讨论不做复杂优先级策略。这里“设置为 0”的是 hart 门限，不是把刚设为 1 的设备优先级清零。

<section class="lecture-slide rag-ppt" id="s2574" aria-labelledby="s2574-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2574-original" title="源码走读 42:54 · 同一组设备，每个核各配一份"><img src="assets/screen.local/s081-09-s2574.webp" width="1060" height="326" alt="源码走读 42:54：先读 cpuid() 再确定 PLIC_SENABLE(hart) 的位置。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2574" title="从 42:54 打开原片（新标签页，原站可能有声音）" aria-label="从 42:54 打开原片（新标签页，原站可能有声音）"><time>42:54</time></a></div></header>
<div>
<h4 id="s2574-title">同一组设备，每个核各配一份</h4>
<p>先读 <code>cpuid()</code> 再确定 <code>PLIC_SENABLE(hart)</code> 的位置。把两位相或写进去后，另向 <code>PLIC_SPRIORITY(hart)</code> 写零；这个零是本核的优先级门限。</p>
</div>
</div>
</div>
</section>

完成这些之后，设备能产生中断，PLIC 也能把它通知给相应 CPU，但 CPU 还需要允许接收。`main` 完成其他初始化后调用 `scheduler`，调度器在寻找进程之前调用 `intr_on`。

<section class="lecture-slide rag-ppt" id="s2652" aria-labelledby="s2652-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2652-original" title="源码走读 44:12 · 调度器先开中断，再扫描进程"><img src="assets/screen.local/s081-09-s2652.webp" width="925" height="612" alt="源码走读 44:12：外层无限循环中的 intr_on() 在内层进程表循环之前。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2652" title="从 44:12 打开原片（新标签页，原站可能有声音）" aria-label="从 44:12 打开原片（新标签页，原站可能有声音）"><time>44:12</time></a></div></header>
<div>
<h4 id="s2652-title">调度器先开中断，再扫描进程</h4>
<p>外层无限循环中的 <code>intr_on()</code> 在内层进程表循环之前。即使眼下没有可运行进程，这个核也要给可能唤醒进程的设备一次打断自己的机会。</p>
</div>
</div>
</div>
</section>

查看 `riscv.h` 可以看到，`intr_on` 的核心是把 `sstatus.SIE` 置位。如果 PLIC 中已有满足条件的中断等待，这个核一打开中断，就可能马上被打断。初始化不是以“等 shell 运行后再说”为界，而是从开关真正生效的那个时刻开始可能接受事件。

<section class="lecture-slide rag-ppt" id="s2686" aria-labelledby="s2686-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2686-original" title="源码走读 44:46 · 两个函数只改变本核的一个位"><img src="assets/screen.local/s081-09-s2686.webp" width="641" height="419" alt="源码走读 44:46：对照 intr_on 的按位或与 intr_off 的按位与。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2686" title="从 44:46 打开原片（新标签页，原站可能有声音）" aria-label="从 44:46 打开原片（新标签页，原站可能有声音）"><time>44:46</time></a></div></header>
<div>
<h4 id="s2686-title">两个函数只改变本核的一个位</h4>
<p>对照 <code>intr_on</code> 的按位或与 <code>intr_off</code> 的按位与。两次都从当前 <code>sstatus</code> 读起，只改变 <code>SSTATUS_SIE</code>，不是把 PLIC 的设备选择表清空或重建。</p>
</div>
</div>
</div>
</section>

## 沿着提示符走到发送寄存器

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　打开的是哪个核？控制台又怎么变成 fd 0、1、2？

**学生追问：** 刚才说“在这一点被中断”，具体是哪个核？Frans 解释，每个核都有自己的调度器循环，也都会执行开中断。例如核 1 先到达 `intr_on`，那么从它设置自己使能位开始，它就可能接收中断。这不是只有某一个特殊核才会运行调度器。

接下来开始追踪 `$` 的输出。Frans 先打开用户程序 `init`，解释最初的标准输入、标准输出和标准错误从哪里来。`init` 打开名为 `console` 的设备文件；若它不存在，就先创建，再打开。第一次获得的可用文件描述符是 0，然后两次 `dup(0)` 建立 1 和 2。

<section class="lecture-slide rag-ppt" id="s2789" aria-labelledby="s2789-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2789-original" title="源码走读 46:29 · 先把 0 打开，再用两次 dup 得到 1 和 2"><img src="assets/screen.local/s081-09-s2789.webp" width="653" height="750" alt="源码走读 46:29：open 失败才由 mknod 建立设备节点并重新打开。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2789" title="从 46:29 打开原片（新标签页，原站可能有声音）" aria-label="从 46:29 打开原片（新标签页，原站可能有声音）"><time>46:29</time></a></div></header>
<div>
<h4 id="s2789-title">先把 0 打开，再用两次 dup 得到 1 和 2</h4>
<p><code>open</code> 失败才由 <code>mknod</code> 建立设备节点并重新打开。两个 <code>dup(0)</code> 之后才是 <code>fork</code> 与子进程的 <code>exec</code>；shell 继承的是已经打开的描述符。</p>
</div>
</div>
</div>
</section>

`init` 再 fork、exec shell。Shell 继承这三个打开的描述符，因此无需亲自了解 UART，就能用文件接口与控制台交互。提示符写到描述符 2；内容是 `$` 后跟一个空格。

<section class="lecture-slide rag-ppt" id="s2835" aria-labelledby="s2835-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2835-original" title="源码走读 47:15 · 从 getcmd 的第一行辨认提示符"><img src="assets/screen.local/s081-09-s2835.webp" width="497" height="324" alt="源码走读 47:15：fprintf(2, &quot;$ &quot;) 把美元符号和空格写到标准错误。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2835" title="从 47:15 打开原片（新标签页，原站可能有声音）" aria-label="从 47:15 打开原片（新标签页，原站可能有声音）"><time>47:15</time></a></div></header>
<div>
<h4 id="s2835-title">从 getcmd 的第一行辨认提示符</h4>
<p><code>fprintf(2, &quot;$ &quot;)</code> 把美元符号和空格写到标准错误。其下 <code>gets</code> 读命令；提示符已经输出，并不等于用户已经敲下 <code>ls</code>。</p>
</div>
</div>
</div>
</section>

这体现了 Unix 的设备文件抽象：对 shell 作者而言，输出端就是一个文件描述符。其背后可以是设备，也可以通过重定向连接到别处。Shell 不需要自己处理 UART 地址、寄存器或中断。

> **编者校注：创建与打开。** 课堂口头把创建设备与取得描述符合并叙述。固定 `user/init.c` 中，`mknod` 创建设备节点；返回 fd 的是 `open`，不是 `mknod`。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　一个字符经过 write、filewrite、consolewrite

用户态的小型打印库最终调用 `write(fd, &c, 1)`。因此，本例中 `$` 作为一个字节，通过 `write(2, &c, 1)` 交给内核；后面的空格会有另一次字符写入。用户库的字符式实现意味着一次格式化输出不一定对应一次系统调用。

<section class="lecture-slide rag-ppt" id="s2900" aria-labelledby="s2900-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2900-original" title="源码走读 48:20 · 长度 1 把提示符拆成两次 write"><img src="assets/screen.local/s081-09-s2900.webp" width="588" height="400" alt="源码走读 48:20：用户库 putc 的第三个实参写死为 1。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2900" title="从 48:20 打开原片（新标签页，原站可能有声音）" aria-label="从 48:20 打开原片（新标签页，原站可能有声音）"><time>48:20</time></a></div></header>
<div>
<h4 id="s2900-title">长度 1 把提示符拆成两次 write</h4>
<p>用户库 <code>putc</code> 的第三个实参写死为 1。第一次送出 <code>$</code> 的地址，空格要等下一次调用；这也是后面问答中不同进程的打印能逐字符交错的原因。</p>
</div>
</div>
</div>
</section>

`sys_write` 取出文件、用户缓冲区地址和长度，调用 `filewrite`。后者按文件类型分派：管道走管道实现，设备走该设备的写函数。控制台的设备操作已在初始化时登记，所以最终进入 `consolewrite`。

<section class="lecture-slide rag-ppt" id="s2922" aria-labelledby="s2922-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2922-original" title="源码走读 48:42 · 到达内核后，先把三个实参取全"><img src="assets/screen.local/s081-09-s2922.webp" width="1044" height="391" alt="源码走读 48:42：在 sys_write 里，argfd 取得文件对象，argint 取长度，argaddr 取用户地址。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2922" title="从 48:42 打开原片（新标签页，原站可能有声音）" aria-label="从 48:42 打开原片（新标签页，原站可能有声音）"><time>48:42</time></a></div></header>
<div>
<h4 id="s2922-title">到达内核后，先把三个实参取全</h4>
<p>在 <code>sys_write</code> 里，<code>argfd</code> 取得文件对象，<code>argint</code> 取长度，<code>argaddr</code> 取用户地址。参数检查通过后交给 <code>filewrite</code>，这里尚未读取字符本身。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2952" aria-labelledby="s2952-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2952-original" title="源码走读 49:12 · 设备文件走的是哪一条分支？"><img src="assets/screen.local/s081-09-s2952.webp" width="1002" height="483" alt="源码走读 49:12：在 FD_PIPE 下面找到 FD_DEVICE。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2952" title="从 49:12 打开原片（新标签页，原站可能有声音）" aria-label="从 49:12 打开原片（新标签页，原站可能有声音）"><time>49:12</time></a></div></header>
<div>
<h4 id="s2952-title">设备文件走的是哪一条分支？</h4>
<p>在 <code>FD_PIPE</code> 下面找到 <code>FD_DEVICE</code>。检查主设备号和写函数之后，<code>devsw[f-&gt;major].write</code> 接手；控制台的落点就是先前登记的 <code>consolewrite</code>。</p>
</div>
</div>
</div>
</section>

`consolewrite` 把用户地址中的字符复制到内核，然后调用 `uartputc`。到这里，已经从通用文件接口走到了设备驱动的上半部。Frans 再次暂时略过锁，把注意力放在 UART 的输出队列。

<section class="lecture-slide rag-ppt" id="s2976" aria-labelledby="s2976-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2976-original" title="源码走读 49:36 · 在 consolewrite 里，地址才变成字符"><img src="assets/screen.local/s081-09-s2976.webp" width="774" height="571" alt="源码走读 49:36：循环每次从 src+i 复制一个字节到局部变量 c，成功才交给 uartputc。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=2976" title="从 49:36 打开原片（新标签页，原站可能有声音）" aria-label="从 49:36 打开原片（新标签页，原站可能有声音）"><time>49:36</time></a></div></header>
<div>
<h4 id="s2976-title">在 consolewrite 里，地址才变成字符</h4>
<p>循环每次从 <code>src+i</code> 复制一个字节到局部变量 <code>c</code>，成功才交给 <code>uartputc</code>。还要记住循环外有一对 <code>cons.lock</code>；它不同于接下来保护发送队列的锁。</p>
</div>
</div>
</div>
</section>

`uart.c` 中有一个 32 字节的 `uart_tx_buf`，以及写位置 `uart_tx_w`、读位置 `uart_tx_r`。这里“读”和“写”是针对这个软件缓冲区：生产者把待发送字符写进去，消费端从中读走并交给设备。两个位置相等表示缓冲区为空。

<section class="lecture-slide rag-ppt" id="s3037" aria-labelledby="s3037-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3037-original" title="源码走读 50:37 · 数组和两个索引都在函数以外"><img src="assets/screen.local/s081-09-s3037.webp" width="758" height="177" alt="源码走读 50:37：UART_TX_BUF_SIZE 为 32。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3037" title="从 50:37 打开原片（新标签页，原站可能有声音）" aria-label="从 50:37 打开原片（新标签页，原站可能有声音）"><time>50:37</time></a></div></header>
<div>
<h4 id="s3037-title">数组和两个索引都在函数以外</h4>
<p><code>UART_TX_BUF_SIZE</code> 为 32。数组上方是 <code>uart_tx_lock</code>，下方的 <code>uart_tx_w</code> 和 <code>uart_tx_r</code> 都是 <code>int</code>。这是一份驱动共享状态，不是每次调用 <code>uartputc</code> 临时新建的队列。</p>
</div>
</div>
</div>
</section>

`uartputc` 首先要检查能否继续放入字符。不能只看数组是否还有一个物理下标没用过，因为它是循环缓冲区；下一段会解释它如何区分空与满。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　循环队列留一格，并由 uartstart 启动发送

写位置从 0 向后推进，到数组末尾再绕回 0。如果“写位置再前进一步”就碰到读位置，代码判定队列已满。在这个实现中，长度 32 的数组要留一个槽位，用来让“满”不与两个索引相等的“空”混淆。

> **编者对照：同样写着 32，可用容量不同。** 这堂课的 `int` 索引每步取模，可排 31 个字节。到 [2022 年上游 `uart.c`](https://github.com/mit-pdos/xv6-riscv/blob/989e8f2f1f5bd68731472874bed19fab48a202af/kernel/uart.c)，`uint64` 计数器累加，只在下标处取模，以 `w == r + 32` 判满，可排 32 个字节。[2025 年上游 `uart.c`](https://github.com/mit-pdos/xv6-riscv/blob/b3f9fa678c746d8f8f0f4759691e8fc9e894fd0a/kernel/uart.c) 的 `uartwrite` 又改为等 `tx_busy` 清零，已不是本讲的环形发送队列。

队列满时，`uartputc` 调用 `sleep`，使当前写入进程等待；内核可以运行其他进程，直到消费端腾出位置。此时不能覆盖旧字符，因为那些字符还没有交给 UART。

在刚打印提示符的情形里，通常有空间。代码把 `$` 存入缓冲区，推进写索引，再调用 `uartstart`。Frans 把这描述为“踢设备一下”：已经准备好数据，让设备开始做事。

<section class="lecture-slide rag-ppt" id="s3103" aria-labelledby="s3103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3103-original" title="源码走读 51:43 · 判满先试走一步，真正入队时才改变 w"><img src="assets/screen.local/s081-09-s3103.webp" width="808" height="585" alt="源码走读 51:43：看 while(1) 内的两条路：下一格撞到 r 就在 &amp;uart_tx_r 上等待；否则先填当前格，再按 32 取模推进 w。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3103" title="从 51:43 打开原片（新标签页，原站可能有声音）" aria-label="从 51:43 打开原片（新标签页，原站可能有声音）"><time>51:43</time></a></div></header>
<div>
<h4 id="s3103-title">判满先试走一步，真正入队时才改变 w</h4>
<p>看 <code>while(1)</code> 内的两条路：下一格撞到 <code>r</code> 就在 <code>&amp;uart_tx_r</code> 上等待；否则先填当前格，再按 32 取模推进 <code>w</code>。<code>uartstart()</code> 调用结束后才释放发送锁。</p>
</div>
</div>
</div>
</section>

`uartstart` 检查软件队列是否有数据，也检查 UART 发送接口是否能够接收。设备仍忙时就返回，等以后的中断继续推进；能够接收时，它取出一个排队字符，把字符写入发送保持寄存器 `THR`。正常寄存器配置下，这个发送接口位于偏移 0。

<section class="lecture-slide rag-ppt" id="s3168" aria-labelledby="s3168-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3168-original" title="源码走读 52:48 · 软件有货，硬件也肯收，才写 THR"><img src="assets/screen.local/s081-09-s3168.webp" width="760" height="728" alt="源码走读 52:48：第一个 return 处理队列空，第二个处理 LSR_TX_IDLE 尚未置位。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3168" title="从 52:48 打开原片（新标签页，原站可能有声音）" aria-label="从 52:48 打开原片（新标签页，原站可能有声音）"><time>52:48</time></a></div></header>
<div>
<h4 id="s3168-title">软件有货，硬件也肯收，才写 THR</h4>
<p>第一个 <code>return</code> 处理队列空，第二个处理 <code>LSR_TX_IDLE</code> 尚未置位。两关都通过才取字符、前移 <code>r</code>、唤醒等空间的进程并写 <code>THR</code>。唤醒通知的是软件槽位已腾出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3182" aria-labelledby="s3182-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3182-original" title="源码走读 53:02 · 从宏定义核对设备手册和录课版本"><img src="assets/screen.local/s081-09-s3182.webp" width="989" height="555" alt="源码走读 53:02：RHR、THR 的偏移同为 0。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3182" title="从 53:02 打开原片（新标签页，原站可能有声音）" aria-label="从 53:02 打开原片（新标签页，原站可能有声音）"><time>53:02</time></a></div></header>
<div>
<h4 id="s3182-title">从宏定义核对设备手册和录课版本</h4>
<p><code>RHR</code>、<code>THR</code> 的偏移同为 0。上方的 <code>IER_RX_ENABLE</code> 是位 0，<code>IER_TX_ENABLE</code> 是位 1，与课堂展示的手册一致；下方 <code>LSR_TX_IDLE</code> 是状态寄存器的位 5，不是 IER 的开关。</p>
</div>
</div>
</div>
</section>

于是，CPU 这边的系统调用可以返回了。它不必站在原地等字符在串行线路上完成发送。Shell 返回用户态后，可以继续执行，最自然的下一步就是调用 `read` 等待输入；与此同时 UART 正在独立地工作。

## 中断到来，怎样找到这台 UART

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　中断到来时，硬件先做哪些事

现在假设 UART 已准备继续发送，于是产生中断，经 PLIC 通知一个核。Frans 回顾硬件 trap 步骤：当前允许接收时，先清除 S 模式中断使能，避免处理入口尚未准备好就继续被同级中断打断；保存被中断的 PC 到 `sepc`；记录原先特权级；切换到 supervisor 模式；再把 PC 指向 `stvec`。

这与前几讲系统调用、异常所使用的入口机制相通。但设备中断不是某条 `ecall` 指令的主动结果：它可能在程序的普通执行位置到来，所以需要恢复的也是那里的执行状态。

`stvec` 指向何处，取决于中断发生时的执行环境。假设 shell 已返回用户空间，则入口是 trampoline 中的 `uservec`；如果中断发生在内核，入口则应是 `kernelvec`。Frans 在口头列举中来回提到 `usertrap`、`uservec`，随后明确了用户入口这一层。

<section class="lecture-slide rag-ppt" id="s3417" aria-labelledby="s3417-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3417-original" title="课堂板书 56:57 · 两次改动 PC 的方向正好相反"><img src="assets/screen.local/s081-09-s3417.webp" width="1131" height="889" alt="课堂板书 56:57：先把被打断的位置记到 sepc，再把 stvec 指定的入口装入 PC。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3417" title="从 56:57 打开原片（新标签页，原站可能有声音）" aria-label="从 56:57 打开原片（新标签页，原站可能有声音）"><time>56:57</time></a></div></header>
<div>
<h4 id="s3417-title">两次改动 PC 的方向正好相反</h4>
<p>先把被打断的位置记到 <code>sepc</code>，再把 <code>stvec</code> 指定的入口装入 PC。中间还要记录原特权级并进入 S 模式；实拍这一刻，板书停在入口地址，还没接上 C 函数。</p>
</div>
</div>
</div>
</section>

> **编者校注：硬件不会直接调用 C 函数。** `uservec` 保存必要状态并转入 `usertrap`；内核路径是 `kernelvec` 再调用 `kerneltrap`。`scause` 也由硬件设置。通用寄存器的保存，以及可能的栈、页表切换，是入口软件的工作，不能从这段高层复述推断成硬件自动完成。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="课表板书 p.9 · 存档末尾多出的一根箭头"><img src="assets/slides.local/s081-09-p09.webp" width="1800" height="1013" alt="课表板书 p.9：PC ← stvec 下方接到了 usertrap()，这是把路径缩写到 C 层。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">存档末尾多出的一根箭头</h4>
<p><code>PC ← stvec</code> 下方接到了 <code>usertrap()</code>，这是把路径缩写到 C 层。用户态来的中断还要先执行 trampoline 中的 <code>uservec</code>；内核态来的则有另一条入口。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　devintr 识别外部中断，plic_claim 得到设备编号

Frans 回到 `usertrap`。系统调用分支已经在 traps 实验中见过，这次关注的是 `devintr` 分支。`devintr` 查看 `scause`，判断是不是 supervisor 外部中断；如果是，就询问 PLIC。

<section class="lecture-slide rag-ppt" id="s3483" aria-labelledby="s3483-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3483-original" title="源码走读 58:03 · 设备中断不执行 ecall 分支里的加四"><img src="assets/screen.local/s081-09-s3483.webp" width="774" height="589" alt="源码走读 58:03：上面的 epc += 4 是跳过已执行的系统调用指令。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3483" title="从 58:03 打开原片（新标签页，原站可能有声音）" aria-label="从 58:03 打开原片（新标签页，原站可能有声音）"><time>58:03</time></a></div></header>
<div>
<h4 id="s3483-title">设备中断不执行 ecall 分支里的加四</h4>
<p>上面的 <code>epc += 4</code> 是跳过已执行的系统调用指令。下方的 <code>else if</code> 才试 <code>devintr()</code>；恢复设备中断时不能照搬那次加四，否则可能跳过原本要执行的指令。</p>
</div>
</div>
</div>
</section>

`plic_claim` 根据当前 hart 读对应的 claim 寄存器，返回这次认领的中断源编号。对 UART 来说，本平台编号是 10。它同时是认领动作，不只是读一个没有副作用的变量：PLIC 会记录该来源正在被处理。

<section class="lecture-slide rag-ppt" id="s3517" aria-labelledby="s3517-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3517-original" title="源码走读 58:37 · 9 和 10 分属两套编号"><img src="assets/screen.local/s081-09-s3517.webp" width="841" height="721" alt="源码走读 58:37：第一项检查 scause 的中断标志，第二项比较原因码 9。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3517" title="从 58:37 打开原片（新标签页，原站可能有声音）" aria-label="从 58:37 打开原片（新标签页，原站可能有声音）"><time>58:37</time></a></div></header>
<div>
<h4 id="s3517-title">9 和 10 分属两套编号</h4>
<p>第一项检查 <code>scause</code> 的中断标志，第二项比较原因码 9。进入外部中断分支后，<code>plic_claim()</code> 才能给出 UART 的 IRQ 10 或别的来源号；非零 IRQ 处理完还要 <code>plic_complete</code>。</p>
</div>
</div>
</div>
</section>

`devintr` 比较返回的 IRQ。如果是 `UART0_IRQ`，便调用 `uartintr`；其他已支持来源则交给相应驱动。这里分成两级判断是必要的：`scause` 告诉我们“大类是外部中断”，PLIC 才告诉我们“具体哪个外部设备”。

<section class="lecture-slide rag-ppt" id="s3550" aria-labelledby="s3550-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3550-original" title="源码走读 59:10 · 同一个地址，读是认领，写是完成"><img src="assets/screen.local/s081-09-s3550.webp" width="705" height="494" alt="源码走读 59:10：plic_claim 读取本 hart 的 PLIC_SCLAIM，plic_complete 则把刚才服务的编号写回该地址。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3550" title="从 59:10 打开原片（新标签页，原站可能有声音）" aria-label="从 59:10 打开原片（新标签页，原站可能有声音）"><time>59:10</time></a></div></header>
<div>
<h4 id="s3550-title">同一个地址，读是认领，写是完成</h4>
<p><code>plic_claim</code> 读取本 hart 的 <code>PLIC_SCLAIM</code>，<code>plic_complete</code> 则把刚才服务的编号写回该地址。它们不是两次普通内存访问；读本身就改变了可认领状态。</p>
</div>
</div>
</div>
</section>

进入 `uartintr` 后，Frans 起初沿接收分支讲解：调用 `uartgetc`，从接收接口拿到一个字符，再交给 `consoleintr`。不过，这与正在追踪的“输出 `$`”不一致；他在下一段随即发现并纠正。这里保留讲授中的转折，避免读者误以为每次发送中断都必定收到键盘字符。

<section class="lecture-slide rag-ppt" id="s3585" aria-labelledby="s3585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3585-original" title="源码走读 59:45 · 顺着光标走，很容易提前走进接收端"><img src="assets/screen.local/s081-09-s3585.webp" width="660" height="322" alt="源码走读 59:45：光标停在 ReadReg(RHR)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3585" title="从 59:45 打开原片（新标签页，原站可能有声音）" aria-label="从 59:45 打开原片（新标签页，原站可能有声音）"><time>59:45</time></a></div></header>
<div>
<h4 id="s3585-title">顺着光标走，很容易提前走进接收端</h4>
<p>光标停在 <code>ReadReg(RHR)</code>。但只有 <code>LSR</code> 的最低位为 1 才能执行这一句；如果我们只是在发 <code>$</code>，就得先问输入端到底有没有新字节。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　教师纠正发送／接收分支；为什么输出也经过 UART

Frans 停下来说明，刚才走错分支了：现在讨论的是**发送**，还没有人按键。`uartgetc` 因没有输入可读而返回 -1，循环结束；随后 `uartintr` 调用 `uartstart`，继续处理软件发送缓冲区里可能还有的字符。

比如 `$` 后面还有一个空格。在 UART 发送 `$` 的同时，shell 可能已经再次进入内核，把空格排进软件缓冲区。发送侧中断到来后，`uartstart` 就可以发现这个空格，并把它交给设备。两边是独立推进的，所以不能假定“每发一个字符，shell 必须等中断回来才能提交下一个”。

<section class="lecture-slide rag-ppt" id="s3634" aria-labelledby="s3634-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3634-original" title="源码走读 60:34 · break 只跳出收字符的循环"><img src="assets/screen.local/s081-09-s3634.webp" width="728" height="471" alt="源码走读 60:34：uartintr 收不到字节时跳过 consoleintr(c)，却没有从整个函数返回。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3634" title="从 60:34 打开原片（新标签页，原站可能有声音）" aria-label="从 60:34 打开原片（新标签页，原站可能有声音）"><time>60:34</time></a></div></header>
<div>
<h4 id="s3634-title">break 只跳出收字符的循环</h4>
<p><code>uartintr</code> 收不到字节时跳过 <code>consoleintr(c)</code>，却没有从整个函数返回。下面仍会取得发送锁并调用 <code>uartstart()</code>，于是刚排队的空格有机会继续发送。</p>
</div>
</div>
</div>
</section>

**学生问：** 键盘字符通过 UART 很容易理解，但 shell 打印时并没有按键，为什么也需要 UART？

Frans 回答，这里涉及两个方向：一个是键盘输入，一个是控制台显示。QEMU 把输出侧连接到模拟控制台，UART 发送字符，控制台再把字符绘制出来。UART 不只服务输入，它也是 xv6 与外部终端之间的输出接口；设备需要时间完成工作，所以这条路径也可以由中断驱动。

至此已经看过主要代码，Frans 暂时退出逐函数追踪，转而讨论它暴露出的并发：相同的几行 C 代码，放到设备与多个核同时运行的环境下，会产生什么问题？

## 两种缓冲区，生产者和消费者换位

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　三种并发中的前两种：设备并行与内核被打断

第一种并发是设备和 CPU 同时运行。UART 发字符时，CPU 可能正在返回 shell，shell 又可能调用另一次 `write`。两者不需要等待对方执行完全部工作，但必须有协议协调谁生产、谁消费。这就是即将详细讨论的生产者—消费者模式。

第二种是中断打断正在运行的程序。对用户代码而言，如果内核正确保存并恢复状态，这种插入通常是透明的：程序从被打断的地方继续，寄存器恢复，仿佛只是过了一段时间。

内核代码则需要更小心。不能看到源码中相邻的两条指令，就断言它们之间不会运行别的内核代码。中断可能正好插在两者之间，中断处理程序也可能访问或修改它们正在操作的数据。

因此，有些必须保持连续性的内核片段，需要暂时关闭中断，以免在本核被中断处理程序穿插执行。之后再恢复接收中断。Frans 把它与“让一段操作具有原子性”的需求联系起来，但这里还没有给出完整锁实现。

<section class="lecture-slide rag-ppt" id="s3950" aria-labelledby="s3950-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3950-original" title="课堂板书 65:50 · 并行工作和中途插入是两件事"><img src="assets/screen.local/s081-09-s3950.webp" width="1584" height="726" alt="课堂板书 65:50：第一条把设备和 CPU 放在一起，它们各自推进。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3950" title="从 65:50 打开原片（新标签页，原站可能有声音）" aria-label="从 65:50 打开原片（新标签页，原站可能有声音）"><time>65:50</time></a></div></header>
<div>
<h4 id="s3950-title">并行工作和中途插入是两件事</h4>
<p>第一条把设备和 CPU 放在一起，它们各自推进。第二条写的是中断停下当前程序，下面才有 <code>enable/disable</code>。关本核中断能限制第二种穿插，不会让第一种并行消失。</p>
</div>
</div>
</div>
</section>

第三种情况比同一核上的穿插更进一步：驱动的上半部和下半部甚至可能在不同核上真正同时执行。下一段以同一个发送队列说明这一点。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　上、下半部并行，为什么共享队列需要锁

假设一个核正在执行 shell 的第二次 `write`，要把空格加入 UART 队列；与此同时，另一个核接收 UART 中断，正从队列取字符。上半部和下半部都在访问相同的缓冲区和索引，却不是同一个顺序执行流。

这类共享数据需要锁。锁让某一时刻只有一个核修改相应队列，避免读写位置和缓冲内容相互错配。Frans 明确把锁的详细机制留到周三；本讲先把“为什么需要它”讲清楚。

<section class="lecture-slide rag-ppt" id="s4050" aria-labelledby="s4050-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4050-original" title="课堂板书 67:30 · 另一个核不受本核关中断的约束"><img src="assets/screen.local/s081-09-s4050.webp" width="1596" height="923" alt="课堂板书 67:30：第二条下面写的是开关中断，第三条末尾另写 using locks。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4050" title="从 67:30 打开原片（新标签页，原站可能有声音）" aria-label="从 67:30 打开原片（新标签页，原站可能有声音）"><time>67:30</time></a></div></header>
<div>
<h4 id="s4050-title">另一个核不受本核关中断的约束</h4>
<p>第二条下面写的是开关中断，第三条末尾另写 <code>using locks</code>。前者处理本核执行被打断，后者处理上半部与下半部在不同核上同时修改同一份队列。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开三种并发的整页对照</summary><figure class="diagram" id="p10-original" title="课表板书 p.10 · 给每种并发找一个具体例子"><img src="assets/slides.local/s081-09-p10.webp" width="1800" height="1013" alt="课表板书 p.10：按三行依次代入：UART 移出 $ 时 shell 在写空格；本核刚读索引就被中断；另一核同时进入驱动。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">给每种并发找一个具体例子</h4>
<p>按三行依次代入：UART 移出 <code>$</code> 时 shell 在写空格；本核刚读索引就被中断；另一核同时进入驱动。对应的协调手段是缓冲交接、限制本核插入、让两核按同一把锁排队。</p>
</div>
</div>
</div>
</section>

他接着画生产者—消费者缓冲区。数组下标为 0 到 31，读、写两个索引最初相同。生产者放入 `$`，推进写索引；之后还可以继续放字符。只要继续推进不会追上读索引，就仍有可用空间。

<section class="lecture-slide rag-ppt" id="s4124" aria-labelledby="s4124-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4124-original" title="课堂板书 68:44 · 先把美元符号写进第 0 格"><img src="assets/screen.local/s081-09-s4124.webp" width="1243" height="753" alt="课堂板书 68:44：上面的 w 向下一格迈了一步，下面的 r 还指向已有的待发字符。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4124" title="从 68:44 打开原片（新标签页，原站可能有声音）" aria-label="从 68:44 打开原片（新标签页，原站可能有声音）"><time>68:44</time></a></div></header>
<div>
<h4 id="s4124-title">先把美元符号写进第 0 格</h4>
<p>上面的 <code>w</code> 向下一格迈了一步，下面的 <code>r</code> 还指向已有的待发字符。首尾标了 0 和 31，中间只画几格作示意，不是说数组只有图上这么短。</p>
</div>
</div>
</div>
</section>

当下一次推进将撞到读索引时，生产者必须停下来。这不是设备坏了，而是它暂时跟不上生产速度。`sleep` 把当前 shell 放到等待状态，让其他进程得到 CPU。等待的条件是队列重新出现空间，而不是简单地“睡固定几毫秒”。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　读索引追赶写索引；sleep 的地址参数是什么

消费端由 `uartstart` 推进；它既会被上半部用来启动发送，也会在 `uartintr` 中被调用来继续发送。队列里如果还有空格，读索引便再向前走；等到读、写索引重新相等，就说明软件队列暂时没有待发送字符。

<section class="lecture-slide rag-ppt" id="s4200" aria-labelledby="s4200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4200-original" title="课堂板书 70:00 · 空格也已入队，读指针开始追赶"><img src="assets/screen.local/s081-09-s4200.webp" width="1235" height="888" alt="课堂板书 70:00：紧挨 $ 的短线表示空格。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a></div></header>
<div>
<h4 id="s4200-title">空格也已入队，读指针开始追赶</h4>
<p>紧挨 <code>$</code> 的短线表示空格。上方两次弯箭头代表两次生产，下方的箭头代表消费进度。判断还有没有待发字符要比较 <code>r</code> 与 <code>w</code>，不用等旧槽位里的笔迹被擦掉。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开环形队列完整板书</summary><figure class="diagram" id="p11-original" title="课表板书 p.11 · 谁在推动读指针？"><img src="assets/slides.local/s081-09-p11.webp" width="1800" height="1013" alt="课表板书 p.11：图的上边写 putc，下边写 uartintr()。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">谁在推动读指针？</h4>
<p>图的上边写 <code>putc</code>，下边写 <code>uartintr()</code>。后者是在中断里推动发送的一条路，实际更新 <code>r</code> 的是 <code>uartstart</code>；上半部也可以直接调用它。</p>
</div>
</div>
</div>
</section>

**学生问：** 所有核使用同一个数据结构吗？Frans 回到 `uart.c`，指出缓冲数组和两个索引都在共享内存中。它们不是每个核的私有副本，所以不同核可能并行接触它们，这也正是锁存在的原因。

**学生又问：** 只看 `sleep` 的第一个地址参数，怎么知道应该让 shell 睡眠？Frans 回答，`sleep` 挂起的是当前运行进程，这里恰好是调用 `write` 的 shell。传入的地址不是用来指定“哪个进程”，而是作为等待通道，标识“我在等什么”。

本例等待通道是 `&uart_tx_r`。消费端释放空间后，对同一地址调用 `wakeup`，所有等待该通道的进程就有机会继续。具体如何保证检查条件、释放锁、进入睡眠之间不会丢失通知，会在后续课程展开。

<section class="lecture-slide rag-ppt" id="s4319" aria-labelledby="s4319-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4319-original" title="源码走读 71:59 · 唤醒用的是读索引的地址，不是它的值"><img src="assets/screen.local/s081-09-s4319.webp" width="745" height="185" alt="源码走读 71:59：取走字符后先给 uart_tx_r 赋新值，再 wakeup(&amp;uart_tx_r)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4319" title="从 71:59 打开原片（新标签页，原站可能有声音）" aria-label="从 71:59 打开原片（新标签页，原站可能有声音）"><time>71:59</time></a></div></header>
<div>
<h4 id="s4319-title">唤醒用的是读索引的地址，不是它的值</h4>
<p>取走字符后先给 <code>uart_tx_r</code> 赋新值，再 <code>wakeup(&amp;uart_tx_r)</code>。即使索引从 31 绕回 0，变量的地址不变，正好能和睡眠时登记的通道相匹配。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　反转角色：shell 读输入时成为消费者

Frans 将 `sleep` 与 `wakeup` 称为配套的条件同步操作，并结束 `$` 的发送路径。虽然只是一个提示字符，已经需要用户库、系统调用、文件分派、驱动缓冲、设备寄存器和中断共同参与。

现在看输入。提示符与空格打印后，shell 调用 `read`。`fileread` 发现描述符对应设备，于是调用控制台读函数 `consoleread`。

<section class="lecture-slide rag-ppt" id="s4416" aria-labelledby="s4416-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4416-original" title="源码走读 73:36 · 从文件层换到读方向"><img src="assets/screen.local/s081-09-s4416.webp" width="989" height="487" alt="源码走读 73:36：在 fileread 中先检查 readable，再按文件种类选路径。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4416" title="从 73:36 打开原片（新标签页，原站可能有声音）" aria-label="从 73:36 打开原片（新标签页，原站可能有声音）"><time>73:36</time></a></div></header>
<div>
<h4 id="s4416-title">从文件层换到读方向</h4>
<p>在 <code>fileread</code> 中先检查 <code>readable</code>，再按文件种类选路径。设备分支调用 <code>devsw[f-&gt;major].read</code>；换成读方向后，控制台要把数据送回用户，而不是继续写 <code>THR</code>。</p>
</div>
</div>
</div>
</section>

控制台驱动也有一个输入缓冲区，容量为 128 个字符；字幕把数字识别得不完整，这里用源码 `INPUT_BUF` 校正。在这条路径上角色反转：键盘经 UART 和中断处理代码成为生产者，shell 是消费者。

<section class="lecture-slide rag-ppt" id="s4451" aria-labelledby="s4451-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4451-original" title="源码走读 74:11 · 输入缓冲区多了一个编辑位置"><img src="assets/screen.local/s081-09-s4451.webp" width="586" height="339" alt="源码走读 74:11：INPUT_BUF 是 128。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4451" title="从 74:11 打开原片（新标签页，原站可能有声音）" aria-label="从 74:11 打开原片（新标签页，原站可能有声音）"><time>74:11</time></a></div></header>
<div>
<h4 id="s4451-title">输入缓冲区多了一个编辑位置</h4>
<p><code>INPUT_BUF</code> 是 128。<code>r</code> 标出读到哪里，<code>w</code> 标出已经提交到哪里，<code>e</code> 还可以继续向前写、向后删。因此新字符可以已经回显了，却还没到允许读进程取走的范围。</p>
</div>
</div>
</div>
</section>

`consoleread` 检查读位置和已提交写位置。若相同，说明没有可交付给这次读取的数据，于是进入 `sleep`。Shell 不需要在用户态或内核中持续空转等待下一次按键。

<section class="lecture-slide rag-ppt" id="s4480" aria-labelledby="s4480-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4480-original" title="源码走读 74:40 · 等的不是按键，而是可交付的输入"><img src="assets/screen.local/s081-09-s4480.webp" width="760" height="425" alt="源码走读 74:40：循环条件是 cons.r == cons.w，不是与 e 比较。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4480" title="从 74:40 打开原片（新标签页，原站可能有声音）" aria-label="从 74:40 打开原片（新标签页，原站可能有声音）"><time>74:40</time></a></div></header>
<div>
<h4 id="s4480-title">等的不是按键，而是可交付的输入</h4>
<p>循环条件是 <code>cons.r == cons.w</code>，不是与 <code>e</code> 比较。<code>sleep(&amp;cons.r, &amp;cons.lock)</code> 返回后仍要重查；真正取字符时才用 <code>cons.r++ % INPUT_BUF</code> 定位。</p>
</div>
</div>
</div>
</section>

稍后，用户输入 `l`。这个字节到达 UART，设备请求中断，PLIC 把它通知给可接收的核。接下来仍走熟悉的 `devintr` 分派，只不过这次 `uartgetc` 确实会读到一个字符。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　输入回显、整行提交，以及中断开销的变化

`uartintr` 取得 `l`，把它交给 `consoleintr`。这正是前面误入过、现在真正需要的接收分支。`consoleintr` 先判断是否为特殊控制字符：例如 Control-P 打印进程列表，Control-H 与 Control-U 用于编辑输入。

<section class="lecture-slide rag-ppt" id="s4548" aria-labelledby="s4548-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4548-original" title="源码走读 75:48 · 编辑键先于普通字符分流"><img src="assets/screen.local/s081-09-s4548.webp" width="783" height="782" alt="源码走读 75:48：C(&#x27;P&#x27;) 触发进程列表，C(&#x27;U&#x27;) 循环回删，退格分支则至多退一格。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4548" title="从 75:48 打开原片（新标签页，原站可能有声音）" aria-label="从 75:48 打开原片（新标签页，原站可能有声音）"><time>75:48</time></a></div></header>
<div>
<h4 id="s4548-title">编辑键先于普通字符分流</h4>
<p><code>C(&#x27;P&#x27;)</code> 触发进程列表，<code>C(&#x27;U&#x27;)</code> 循环回删，退格分支则至多退一格。比较 <code>cons.e</code> 和 <code>cons.w</code>，可以看出为什么不允许退格到已提交的那一段。</p>
</div>
</div>
</div>
</section>

对普通字符，它一方面回显到控制台，让用户看到按键已经收到；另一方面把字符放入控制台输入缓冲区，留给 `consoleread` 消费。等到换行，代码提交整行并唤醒等待读取的进程。因而“看到 `l` 已经回显”与“shell 的读调用已经返回”不是同一个时刻。

<section class="lecture-slide rag-ppt" id="s4569" aria-labelledby="s4569-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4569-original" title="源码走读 76:09 · 先回显、再编辑，最后才提交"><img src="assets/screen.local/s081-09-s4569.webp" width="1035" height="489" alt="源码走读 76:09：consputc(c) 让用户看到字符；下一句只推进 e。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4569" title="从 76:09 打开原片（新标签页，原站可能有声音）" aria-label="从 76:09 打开原片（新标签页，原站可能有声音）"><time>76:09</time></a></div></header>
<div>
<h4 id="s4569-title">先回显、再编辑，最后才提交</h4>
<p><code>consputc(c)</code> 让用户看到字符；下一句只推进 <code>e</code>。换行、Control-D 或缓冲区装满才使 <code>w = e</code>，并在 <code>&amp;cons.r</code> 上唤醒读者。这个地址和输出侧等待空间的地址不同。</p>
</div>
</div>
</div>
</section>

这里再次出现用缓冲区解耦的模式。生产者与消费者可以按自己的速度运行；消费者没有数据时等待，生产速度超过缓冲能力时则需要处理容量限制。

> **编者校注。** 不能把上句理解成 UART 输入中断处理程序也会调用 `sleep` 等空间。固定实现中，普通输入在缓冲已满时不会继续存入；输出队列满时睡眠的是写入进程。这两种边界行为不同。

随后 Frans 转向中断机制的历史变化。早期 Unix 所处的环境中，中断相对处理器执行速度没有那么昂贵，硬件可以较简单，遇到事件就请软件处理。随着设备速率上升，逐事件打断 CPU 的成本变得越来越重要。

## 中断的成本与课后追问：锁、认领、定时器

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　每秒 150 万个包：逐包中断的时间预算

中断处理有固定成本：进入、保存状态、运行处理程序、恢复并返回。即使设备只报告很小的一件事，处理器也要付出这些代价。现代设备因而越来越倾向于先在硬件中完成更多工作，再通知软件。

Frans 用千兆以太网举例。若链路上都是很短的包，包率可以达到大约每秒 150 万个。假设每个包都触发一次中断，那么 CPU 留给每个包的时间就不到一微秒。

课堂在“一微秒左右”与“比一微秒更少”之间口头修正，最终强调的是数量级：不仅要完成中断入口，还要在这点预算里真正处理数据。设备可以按这种速度持续产生事件，CPU 却可能把大量时间耗在反复进入和退出中断上。

<section class="lecture-slide rag-ppt" id="s4797" aria-labelledby="s4797-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4797-original" title="课堂板书 79:57 · 把每秒的包数换算成每包的时间"><img src="assets/screen.local/s081-09-s4797.webp" width="1327" height="902" alt="课堂板书 79:57：底部从 1.5 Mpkts/s 指到“每微秒一次中断”。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4797" title="从 79:57 打开原片（新标签页，原站可能有声音）" aria-label="从 79:57 打开原片（新标签页，原站可能有声音）"><time>79:57</time></a></div></header>
<div>
<h4 id="s4797-title">把每秒的包数换算成每包的时间</h4>
<p>底部从 <code>1.5 Mpkts/s</code> 指到“每微秒一次中断”。严格取倒数约为 0.67 微秒一次；这还是把一个核的全部时间都留给收包的预算，不是测得的中断耗时。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开中断成本的数量级估算</summary><figure class="diagram" id="p12-original" title="课表板书 p.12 · 为什么设备自己要做更多工作？"><img src="assets/slides.local/s081-09-p12.webp" width="1800" height="1013" alt="课表板书 p.12：上半页把早期简单设备和后来的高速设备对照，底部用千兆网作估算。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">为什么设备自己要做更多工作？</h4>
<p>上半页把早期简单设备和后来的高速设备对照，底部用千兆网作估算。若每件小事都单独交给 CPU，设备速度越高，留给每次进入和退出的时间就越少。</p>
</div>
</div>
</div>
</section>

如果事件到得比处理速度还快，就不能只要求“把每次中断写得更快一点”。需要换一种与设备交互的策略，其中之一是 **polling，轮询**。

轮询不等设备来打断，而是 CPU 主动反复查看状态寄存器，询问是否有可处理的数据。以 UART 为类比，就是不断检查输入就绪状态，有数据再取出；真正高速网卡的接口更复杂，但基本取舍相同。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　慢设备用中断，持续高负载时轮询可能更好

轮询的明显代价是 CPU 时间。CPU 一遍遍读寄存器、却没有数据可处理时，这些周期本可以运行其他应用。之前控制台读路径把 shell 放到睡眠状态，就是为了把 CPU 留给别的工作。

因此，像人的键盘输入这样慢而稀疏的事件，不适合一直忙等。中断允许内核在没有输入时做别的事，等硬件真正有数据再回来处理。

高速设备则不同：刚检查完不久就可能有新数据，甚至始终有数据等待。此时轮询虽然持续占用 CPU，却省掉了每个事件一次 trap 进入／退出的开销。所谓“浪费”要结合工作负载判断，而不是仅根据代码里有没有循环。

较复杂的驱动可以动态切换：事件稀疏时用中断，高负载时改用轮询。Frans 结束主要讲授，预告周三继续并发主题，用锁等机制保证共享数据结构正确更新。

<section class="lecture-slide rag-ppt" id="s5004" aria-labelledby="s5004-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5004-original" title="课堂板书 83:24 · 同一段忙等，在两种负载下代价相反"><img src="assets/screen.local/s081-09-s5004.webp" width="1603" height="908" alt="课堂板书 83:24：上半页说慢设备让 CPU 空转，下半页说高速设备可能省去反复进出的开销。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5004" title="从 83:24 打开原片（新标签页，原站可能有声音）" aria-label="从 83:24 打开原片（新标签页，原站可能有声音）"><time>83:24</time></a></div></header>
<div>
<h4 id="s5004-title">同一段忙等，在两种负载下代价相反</h4>
<p>上半页说慢设备让 CPU 空转，下半页说高速设备可能省去反复进出的开销。最后一行提出动态切换；这是设计取舍，并非刚才的 xv6 UART 驱动已经实现了自适应切换。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开轮询与中断对照页</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 轮询值得吗？先问有多少次会扑空"><img src="assets/slides.local/s081-09-p13.webp" width="1800" height="1013" alt="课表板书 p.13：把第一行 spins 与中间的 saves entry/exit cost 相比。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">轮询值得吗？先问有多少次会扑空</h4>
<p>把第一行 <code>spins</code> 与中间的 <code>saves entry/exit cost</code> 相比。键盘长时间没动静时，轮询多半没有收获；持续有包时，连续取一批数据才可能抵得过忙等的成本。</p>
</div>
</div>
</div>
</section>

课程并没有在这里真的结束。一位学生说刚才在寻找自己的问题，来不及开口，于是接下来进入较长的课后问答。以下仍按原片保留，而不是把 83 分钟附近的告别当作全片终点。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　为什么只有一份 UART 缓冲？中断里为什么也要锁？

**学生问：**`uartinit` 只调用一次，是不是因此所有核只共享一份 UART 缓冲区？Frans 解释，更根本的原因是这里有一个 UART 设备；多个核上的多个进程，都可能试图向同一个控制台输出。驱动围绕同一个设备维护共享状态。

**学生追问：** 那么同一时刻只有一个核能操作 UART？Frans 回到 `uartputc` 的代码，具体看加锁。多个核同时想入队时，只有一个先取得 `uart_tx_lock`；它检查索引、放入字符或决定等待，完成后释放锁，下一个核才继续。锁把对这份数据的并发访问串行化。

<section class="lecture-slide rag-ppt" id="s5170" aria-labelledby="s5170-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5170-original" title="源码走读 86:10 · 问答回看：究竟哪两处圈住了入队操作？"><img src="assets/screen.local/s081-09-s5170.webp" width="797" height="712" alt="源码走读 86:10：上面 acquire(&amp;uart_tx_lock) 在检查缓冲区之前，下面的 release 在 uartstart() 之后。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5170" title="从 86:10 打开原片（新标签页，原站可能有声音）" aria-label="从 86:10 打开原片（新标签页，原站可能有声音）"><time>86:10</time></a></div></header>
<div>
<h4 id="s5170-title">问答回看：究竟哪两处圈住了入队操作？</h4>
<p>上面 <code>acquire(&amp;uart_tx_lock)</code> 在检查缓冲区之前，下面的 <code>release</code> 在 <code>uartstart()</code> 之后。另一个核不能在本核选好槽位、还没写完时，也拿这个槽位去放自己的字符。</p>
</div>
</div>
</div>
</section>

另一位学生问，为什么中断处理函数里也需要锁？不是通常说中断里应避免复杂阻塞吗？Frans 认出这与学生先前邮件中的问题有关，重新强调上下半部之间的并行关系。

一个核可能正在 `uartputc`，另一个核正在 `uartintr`。它们会接触同一发送缓冲区，不能只因为后者是“中断代码”，就认为它天然与前者互斥。相应的锁是为了让这些访问正确串行化；锁的具体类型与可否睡眠，是另外需要区分的事情。

<section class="lecture-slide rag-ppt" id="s5212" aria-labelledby="s5212-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5212-original" title="源码走读 86:52 · 中断侧取得的是同一把发送锁"><img src="assets/screen.local/s081-09-s5212.webp" width="599" height="395" alt="源码走读 86:52：看 send buffered characters 下的三行，只有调用 uartstart() 的部分夹在取锁、释放锁之间。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5212" title="从 86:52 打开原片（新标签页，原站可能有声音）" aria-label="从 86:52 打开原片（新标签页，原站可能有声音）"><time>86:52</time></a></div></header>
<div>
<h4 id="s5212-title">中断侧取得的是同一把发送锁</h4>
<p>看 <code>send buffered characters</code> 下的三行，只有调用 <code>uartstart()</code> 的部分夹在取锁、释放锁之间。上方的收字符循环不在这一对括号内，不要把锁的范围扩展到整个中断函数。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　sleep 会释放锁；PLIC 是硬件，claim 不会重复交付同一请求

**学生担心：** 多个核会不会都在等待其中一个核，连中断也被卡住，最终谁都不能继续？Frans 说，确实有需要小心的死锁情形，周三会讲；但这里队列满后进入 `sleep` 的路径不是“一直拿着驱动锁睡死”。

`sleep` 接收锁作为参数，在真正挂起进程前会释放它。这样中断处理程序才有机会取得锁，推进发送并腾出空间。进程被唤醒后，`sleep` 返回前又会重新获取这把锁。学生确认：传锁不是让它永久占着，而是为睡眠期间释放、恢复后重新持有服务。更细的同步正确性留到后面讲。

<section class="lecture-slide rag-ppt" id="s5310" aria-labelledby="s5310-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5310-original" title="源码走读 88:30 · sleep 的第二个参数解释了谁能腾出空间"><img src="assets/screen.local/s081-09-s5310.webp" width="799" height="158" alt="源码走读 88:30：看队满分支传入的 &amp;uart_tx_lock。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5310" title="从 88:30 打开原片（新标签页，原站可能有声音）" aria-label="从 88:30 打开原片（新标签页，原站可能有声音）"><time>88:30</time></a></div></header>
<div>
<h4 id="s5310-title">sleep 的第二个参数解释了谁能腾出空间</h4>
<p>看队满分支传入的 <code>&amp;uart_tx_lock</code>。第一个地址标识等待条件，第二个地址指出要交给 <code>sleep</code> 释放并在返回前重取的锁。若睡着还一直占着发送锁，中断端就无法推进队列。</p>
</div>
</div>
</div>
</section>

> **编者校注：释放的是传进去的那把锁。** 49:36 的 `consolewrite` 在外层还拿着 `cons.lock`。单看 `uartputc`，以上解释说明了设计意图；若严格按 2020 年 8 月快照把整条路径接起来，队列真的满到要睡时，释放 `uart_tx_lock` 后仍有 `cons.lock` 和进程锁，过不了 [`sched` 的 `noff == 1` 检查](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c)。这是快照的条件推演，不是课堂运行出的 panic。[2022 年上游 `consolewrite`](https://github.com/mit-pdos/xv6-riscv/blob/989e8f2f1f5bd68731472874bed19fab48a202af/kernel/console.c) 已不再持这把外层锁写字符。

**又有问题：** UART 发出一个中断时，是不是所有 CPU 都收到并处理？Frans 说明，要区分“可能通知多个核”与“实际成功认领这次来源”。按 PLIC 的配置，多个核可能观察到通知，但其中一个执行 claim 并拿到 IRQ 后，PLIC 就记住这个来源正在被服务，不再把同一次待处理请求交给其他核。

学生追问是不是随机选择。Frans 回答，具体路由和优先级可配置，不能把它简化成一定随机。对话中学生把 PLIC 想成某段调度代码，随即又纠正自己；Frans 明确说，PLIC 本身是硬件。内核程序配置它，但不是另有一个 CPU 在执行“PLIC 程序”。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00　printf 为什么交错？定时器为什么先进入 machine 模式？

**学生联系 primes 实验：** 多个进程打印时经常出现字符交错，是不是因为锁只保护某次字符输出，而一次 `printf` 的多个 `putc` 仍可能与别的核交错，所以整个 `printf` 不保证原子性？Frans 确认，这就是该现象的关键。

> **编者校注：用户库和内核打印要区分。** 这里问的是实验用户程序的打印。固定 `user/printf.c` 逐字符调用 `write`；固定 `kernel/printf.c` 则另有 `pr.lock`，正常情况下保护一次内核格式化打印，并经 `consputc` 使用同步 UART 路径。不能把课堂回答推广成两者完全相同。

下一位学生问，教材说定时器中断由 machine 模式处理，但 traps 实验里在哪里切到 machine 模式？Frans 打开 `start.c`，指出启动代码本来就在 M 模式，`timerinit` 负责设置本地定时器 CLINT。

关键设置之一是把 `mtvec` 指向 `timervec`。当 CLINT 发出定时器中断，无论此前运行在用户态还是 supervisor 模式，处理器都会按相应机制转入 machine 模式的入口。

<section class="lecture-slide rag-ppt" id="s5502" aria-labelledby="s5502-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5502-original" title="源码走读 91:42 · 从定时器入口向上找是谁装的地址"><img src="assets/screen.local/s081-09-s5502.webp" width="728" height="306" alt="源码走读 91:42：这里 w_mtvec((uint64)timervec) 选的是 M 模式入口，接下来设置 MSTATUS_MIE 与 MIE_MTIE。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5502" title="从 91:42 打开原片（新标签页，原站可能有声音）" aria-label="从 91:42 打开原片（新标签页，原站可能有声音）"><time>91:42</time></a></div></header>
<div>
<h4 id="s5502-title">从定时器入口向上找是谁装的地址</h4>
<p>这里 <code>w_mtvec((uint64)timervec)</code> 选的是 M 模式入口，接下来设置 <code>MSTATUS_MIE</code> 与 <code>MIE_MTIE</code>。这是本地定时器的设置，不是给 PLIC 增加一个 UART 之外的新设备号。</p>
</div>
</div>
</div>
</section>

再看 `kernelvec.S`，其中除了 `kernelvec`，还有专门的 `timervec`。它只保存少量自己要用的寄存器，安排下一次定时器事件，然后请求一个 supervisor 软件中断。真正要与普通内核逻辑交互的工作，因此能留在 S 模式处理。

<section class="lecture-slide rag-ppt" id="s5567" aria-labelledby="s5567-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5567-original" title="汇编走读 92:47 · 写完下一次比较值，再向 S 模式发通知"><img src="assets/screen.local/s081-09-s5567.webp" width="966" height="850" alt="汇编走读 92:47：先从 32(a0)、40(a0) 取比较寄存器地址和间隔，更新比较值。" /></figure>
<div><span>汇编走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5567" title="从 92:47 打开原片（新标签页，原站可能有声音）" aria-label="从 92:47 打开原片（新标签页，原站可能有声音）"><time>92:47</time></a></div></header>
<div>
<h4 id="s5567-title">写完下一次比较值，再向 S 模式发通知</h4>
<p>先从 <code>32(a0)</code>、<code>40(a0)</code> 取比较寄存器地址和间隔，更新比较值。随后 <code>li a1, 2</code> 和 <code>csrw sip, a1</code> 置位 SSIP；底下恢复寄存器并执行 <code>mret</code>，不是直接调用 C 处理程序。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–96:00　mret 后接软件中断；scratch 的容量问题没有当场定论

假设定时器打断了 S 模式内核。`timervec` 先在 M 模式完成小段工作，再执行 `mret` 回到被中断位置。如果 S 模式中断允许接收，刚才挂起的软件中断便会被接收，进入 `kernelvec`，保存内核状态，再进入 `kerneltrap`。这条路径最终会识别定时器通知。

**学生问：** 那先进入 M 模式的意义是什么？Frans 没有给出一个想当然的体系结构设计理由。他回答，这是当前硬件的工作方式；从 xv6 实现者角度，如果能直接委派给 S 模式会更方便，但这台平台不能简单这么做。他提到背后可能有设计考虑，并未把未核实的理由说成确定答案。

<section class="lecture-slide rag-ppt" id="s5687" aria-labelledby="s5687-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5687-original" title="汇编走读 94:47 · 同一个汇编文件里还有 kernelvec"><img src="assets/screen.local/s081-09-s5687.webp" width="956" height="762" alt="汇编走读 94:47：入口标签下面是 addi sp, sp, -256，接着按栈偏移保存寄存器。" /></figure>
<div><span>汇编走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5687" title="从 94:47 打开原片（新标签页，原站可能有声音）" aria-label="从 94:47 打开原片（新标签页，原站可能有声音）"><time>94:47</time></a></div></header>
<div>
<h4 id="s5687-title">同一个汇编文件里还有 kernelvec</h4>
<p>入口标签下面是 <code>addi sp, sp, -256</code>，接着按栈偏移保存寄存器。这里走 S 模式的内核栈；刚才 <code>timervec</code> 用的是 <code>mscratch</code> 指向的暂存区。两者不能共用一套偏移解释。</p>
</div>
</div>
</div>
</section>

随后另一位学生继续问 `start.c` 的 scratch 区：为什么分配 32 个 `uint64`，看起来却只用到其中几个？Frans 先尝试从每 CPU 的暂存需求和核数解释，又逐项数了保存寄存器与额外数据所用的槽位。

<section class="lecture-slide rag-ppt" id="s5700" aria-labelledby="s5700-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5700-original" title="源码走读 95:00 · 看清方括号里的乘号"><img src="assets/screen.local/s081-09-s5700.webp" width="973" height="325" alt="源码走读 95:00：上面 stack0 按核分配启动栈，下面另有 uint64 mscratch0[NCPU * 32]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5700" title="从 95:00 打开原片（新标签页，原站可能有声音）" aria-label="从 95:00 打开原片（新标签页，原站可能有声音）"><time>95:00</time></a></div></header>
<div>
<h4 id="s5700-title">看清方括号里的乘号</h4>
<p>上面 <code>stack0</code> 按核分配启动栈，下面另有 <code>uint64 mscratch0[NCPU * 32]</code>。两处都乘了 <code>NCPU</code>，所以 32 是每个 hart 的元素数，不能再把 32 拆分给几个核。</p>
</div>
</div>
</div>
</section>

他认为分配多一些本身没有危害，但想不起“32”这个具体数值的历史原因。课堂尝试的核数乘法并未完成一个经确认的解释；对话会在片尾继续。

<span class="lecture-point" id="t5760" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5760" title="从 96:00 打开原片（新标签页，原站可能有声音）">96:00</a>–97:18　承认尚需核查，保留片尾问题的边界

Frans 说，他过去想过这处代码，但现在不能立即回忆起为什么这样安排，准备再检查一下。对话中还确认这些槽位按 8 字节计算，而不是把字节数与 `uint64` 元素数混为一谈。

<section class="lecture-slide rag-ppt" id="s5780" aria-labelledby="s5780-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5780-original" title="源码走读 96:20 · C 下标 4、5 对应汇编的 32、40"><img src="assets/screen.local/s081-09-s5780.webp" width="1029" height="267" alt="源码走读 96:20：基址是 &amp;mscratch0[32 * id]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5780" title="从 96:20 打开原片（新标签页，原站可能有声音）" aria-label="从 96:20 打开原片（新标签页，原站可能有声音）"><time>96:20</time></a></div></header>
<div>
<h4 id="s5780-title">C 下标 4、5 对应汇编的 32、40</h4>
<p>基址是 <code>&amp;mscratch0[32 * id]</code>。这里的 32 按 <code>uint64</code> 元素计，核与核之间隔 256 字节；而 <code>scratch[4]</code> 和 <code>[5]</code> 离本核基址分别只有 32、40 字节。</p>
</div>
</div>
</div>
</section>

最后他仍没有给出确定答案，表示需要之后再回复。学生表示理解并致谢；Frans 也感谢这些问题，录制到此结束。这里不补写一次并不存在于录像中的“最终证明”。

<section class="lecture-slide rag-ppt" id="s5821" aria-labelledby="s5821-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5821-original" title="汇编走读 97:01 · 最后一次对照：实际写下了几个寄存器？"><img src="assets/screen.local/s081-09-s5821.webp" width="1000" height="608" alt="汇编走读 97:01：csrrw 交换 a0 与 mscratch，紧接着的三次 sd 使用 0、8、16 字节偏移。" /></figure>
<div><span>汇编走读</span><a class="recording-time" href="https://youtu.be/zRnGNndcVEA?t=5821" title="从 97:01 打开原片（新标签页，原站可能有声音）" aria-label="从 97:01 打开原片（新标签页，原站可能有声音）"><time>97:01</time></a></div></header>
<div>
<h4 id="s5821-title">最后一次对照：实际写下了几个寄存器？</h4>
<p><code>csrrw</code> 交换 <code>a0</code> 与 <code>mscratch</code>，紧接着的三次 <code>sd</code> 使用 0、8、16 字节偏移。再往下两次 <code>ld</code> 从 32、40 取参数，中间跳过 24。这能回答哪些槽被用了，却解释不了当初为什么预留 32 个元素。</p>
</div>
</div>
</div>
</section>

> **编者校注：能从固定代码确定什么。** 固定快照同样声明 `mscratch0[NCPU * 32]`，每个 hart 的起点是 `&mscratch0[32 * id]`，所以 **32 是每 hart 的元素跨度，不是所有 CPU 合计只分到 32 个元素**。`timervec` 实际保存 `a1`、`a2`、`a3` 到槽 0、1、2；`a0` 通过 `mscratch` 交换保存；槽 4、5 保存 `mtimecmp` 地址和间隔，槽 3 在这条路径未使用。这能解释访问布局，不能据此证明最初为何选择 32；该历史动机仍未核验。

> **编者对照：不要用后来的数组回答片尾问题。** [2022 年上游 `start.c`](https://github.com/mit-pdos/xv6-riscv/blob/989e8f2f1f5bd68731472874bed19fab48a202af/kernel/start.c) 用 `timer_scratch[NCPU][5]`，两个参数移到槽 3、4，仍经 M 模式转发。[2025 年上游 `start.c`](https://github.com/mit-pdos/xv6-riscv/blob/b3f9fa678c746d8f8f0f4759691e8fc9e894fd0a/kernel/start.c) 启用 Sstc，改写 `stimecmp`，不再这样设置 `timervec`。两者都不是录像里的版本。

## 引用、校订与覆盖边界

- **V9**：Frans Kaashoek 主讲，David Morejon 频道，*6.S081 Fall 2020 Lecture 9: Interrupts*，2020-10-05 上传，视频 ID `zRnGNndcVEA`，时长 5838 秒。完整阅读英文自动字幕 2174 条；无人工字幕，未做全片听音复核。本文是保持课堂顺序、推导和问答的自主中文译述，不是逐字字幕。
- **O9**：[官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.txt)与[13 页课堂板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf)已读。网站课程材料按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名复用；其中 SiFive 底图有独立版权标记，不据官网许可推定外部手册或视频也适用 CC。板书 13 页按主题置于相应段落；课堂展示的设备网页以当时屏幕为准。
- **C20**：核对共享固定提交 [`e23d53f27f6e187732a92a2b4705639d1c260f05`](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05) 的 `kernelvec.S`、`plic.c`、`console.c`、`uart.c`、`printf.c`、`trap.c`、`start.c`、`main.c`、`memlayout.h` 和相关用户程序。它是 2020 参考快照，不宣称就是录课工作树或任何实验分支。专名、函数名、IRQ、地址、缓冲区大小以这些证据校订；技术补充明确标成编者注。
- 阅读窗口连续覆盖 00:00–97:18，不表示每个三分钟边界都是精确换题点。首条字幕从 0.040 秒开始；末条原始结束时间 5839.480 秒，比视频时长多 1.480 秒，正文按元数据时长封顶。字幕中的短暂停顿不被当作已听音确认的静音。
- 字幕覆盖还在约 12:47.560–12:57.839、83:05.840–83:17.400、96:27.060–96:41.440 有超过十秒的空隙。没有听音确认其中是停顿、操作画面还是遗漏讲话，因此没有为这些空隙补写发言。
- 版本边界：2022-09-18 与 2025-10-20 的 MIT 上游提交只作书面对照，不作为 2020 录课或实验分支的证据。本文没有自行运行 GDB、xv6 或实验。当前官方提纲、板书 HTTP 时间戳为 2025，历史课程 URL 不保证文件自 2020 年以来从未变化。
- 教材完整阅读译文见[课程资料第 5 章](#/c/mit-6.s081-2020/lec/lec09?v=materials)；提炼、边界条件与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec09?v=notes)。来源摘要、哈希、时间覆盖与保留缺口见本讲 `sources/manifest.json`、`sources/coverage.json`。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 9 讲实录](https://youtu.be/zRnGNndcVEA)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
