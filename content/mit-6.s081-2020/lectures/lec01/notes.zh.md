---
source: MIT 6.S081 Fall 2020 官方讲义、xv6 rev1 第 1 章与本讲自动字幕
video: Lecture 1 Introduction and Examples · 79:57
status: 自拟场景推演，对照 2020 年用户程序及内核接口；未运行 xv6 实验。
---

# Lecture 1 · 用小接口组合出一个操作系统

**`echo` 的源码里从来没有字符串 `out`。为什么敲 `echo hello > out`，却能在 `out` 里读到六个字节？**

先写下你的预测：是 shell 把 `out` 作为参数传给 `echo`，还是把写操作引去了另一处？别急着翻源码。以下每个方框只画一个进程的一项状态，沿连线就能做第一轮判断。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
.reading :not(pre) > code {overflow-wrap:anywhere}
.rag-reel {margin:1.45em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:4.5rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-toolbar button[type=reset] {min-height:44px}
.rag-controls,.rag-frames {display:grid; min-width:0}
.rag-reel .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:4px}
.rag-frames .study-figure > button > span {font-size:13px; line-height:1.5}
.rag-frames .study-figure > button > span > span:first-child {overflow-wrap:anywhere}
.rag-reel .rag-frames p {line-height:1.8; text-wrap:pretty}
.rag-reel .rag-frames figure img {border-radius:10px}
.rag-frames > div > p {align-self:center}
.rag-controls > div,.rag-frames > div {grid-area:1/1; display:grid; align-items:center; min-width:0}
.rag-controls > div {grid-template-columns:repeat(3,1fr); gap:.4rem}
.rag-controls :is(label,button) {display:grid; place-items:center; position:relative; min-width:4.5rem; min-height:2.75rem; border:1px solid rgb(var(--line-strong)); border-radius:7px; font-size:14px; color:rgb(var(--ink)); font-weight:500}
.rag-controls label:hover {background:rgb(var(--surface-2))}
.rag-controls label.rag-action {background:rgb(var(--ink)); color:rgb(var(--bg)); border-color:transparent; font-weight:600}
.rag-controls label.rag-action:hover {opacity:.88}
.rag-controls button:disabled {opacity:.45}
.rag-controls input {position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer}
.rag-controls label:has(:focus-visible) {outline:2px solid rgb(var(--course)); outline-offset:2px}
.rag-frames > div {grid-template-columns:54% minmax(0,1fr); gap:1.5rem}
.reading .rag-frames .study-figure {margin:0}
.reading .rag-frames .figure-open img {background:none; border:0}
.rag-frames p strong {display:block; margin-bottom:.55em}
@container (max-width:31rem) {
.rag-controls {width:100%}
.rag-frames > div {grid-template-columns:minmax(0,1fr); gap:.5rem; align-content:start}
.reading .rag-frames p {margin:.5em 0}
}
/* 步进与暂停都定格在指定帧。继续时从这一帧开始，控件、图和解说共用时钟。 */
.rag-reel :is(.rag-step,.rag-keys),.rag-reel:has(:checked) :is(.rag-overview,.rag-initial) {visibility:hidden}
.rag-reel:not(:has(:checked)) button[type=reset] {visibility:hidden}
.rag-reel:has([value^=hold]:checked) .rag-pause,.rag-reel:not(:has([value^=hold]:checked)) .rag-resume,
.rag-reel:has([value=again]:checked) .rag-again,.rag-reel:not(:has([value=again]:checked)) .rag-repeat {display:none}
@keyframes rag-run {from,to {visibility:visible}}
@keyframes rag-again {from,to {visibility:visible}}
@keyframes rag-still {from,to {visibility:visible}}
.rag-reel:has([value=again]:checked) {--take:rag-again}
.rag-reel:has([value^=hold]:checked) {--take:rag-still; --state:paused}
.rag-reel:has([value$="-2"]:checked) {--from:5s}
.rag-reel:has([value$="-3"]:checked) {--from:10s}
.rag-reel:has([value$="-4"]:checked) {--from:15s}
.rag-reel:has([value$="-5"]:checked) {--from:20s}
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:no-preference) {
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
.reading .rag-reel :is(.rag-frames,.rag-controls,.rag-toolbar) {overflow-wrap:anywhere}
.rag-frames img {display:block;width:100%;height:auto}
</style>

<form class="rag-reel" id="out-route" tabindex="-1" aria-labelledby="out-route-title">
<div class="rag-toolbar">
<strong id="out-route-title">只改一张表，哪条线会移动？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="out-route-full" title="全图 · 先猜两行输出的去向"><img src="assets/diagrams/out-route.svg" width="480" height="364" alt="终端发来一条命令。文件里要出现 hello，下一次提示符却仍要显示在终端。沿两条线看，每个 1 属于谁？" /></figure>
<p><strong>先猜两行输出的去向</strong>终端发来一条命令。文件里要出现 hello，下一次提示符却仍要显示在终端。沿两条线看，每个 1 属于谁？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="out-route-1" title="1 / 5　把父进程留在原处"><img src="assets/diagrams/out-route-1.svg" width="480" height="364" alt="假设 0、1、2 都已打开。先只看父 shell 的 1 号槽。为了读图清楚，暂时隐去它的输入和标准错误。" /></figure>
<p><strong>把父进程留在原处</strong>假设 0、1、2 都已打开。先只看父 shell 的 1 号槽。为了读图清楚，暂时隐去它的输入和标准错误。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="out-route-2" title="2 / 5　fork 复制表项"><img src="assets/diagrams/out-route-2.svg" width="480" height="364" alt="父子有各自的 1 号槽，起初两条线都指向原来的控制台。复制表不会复制一台新的控制台。" /></figure>
<p><strong>fork 复制表项</strong>父子有各自的 1 号槽，起初两条线都指向原来的控制台。复制表不会复制一台新的控制台。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="out-route-3" title="3 / 5　在子进程里 close(1)"><img src="assets/diagrams/out-route-3.svg" width="480" height="364" alt="撤掉下面那条线。此时若直接启动 echo，它向 1 写就会失败；必须先接上新对象。" /></figure>
<p><strong>在子进程里 close(1)</strong>撤掉下面那条线。此时若直接启动 echo，它向 1 写就会失败；必须先接上新对象。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="out-route-4" title="4 / 5　用最低空位接文件"><img src="assets/diagrams/out-route-4.svg" width="480" height="364" alt="子进程成功打开 out，且 0 仍占着，于是新 fd 正好是 1。父进程此时即使也写 1，去向仍是终端。" /></figure>
<p><strong>用最低空位接文件</strong>子进程成功打开 out，且 0 仍占着，于是新 fd 正好是 1。父进程此时即使也写 1，去向仍是终端。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="out-route-5" title="5 / 5　exec 只换用户程序"><img src="assets/diagrams/out-route-5.svg" width="480" height="364" alt="子进程现在运行 echo。它只管向 1 写字符，不接收表示重定向的参数。下次提示符由父 shell 写到自己的 2 号槽。" /></figure>
<p><strong>exec 只换用户程序</strong>子进程现在运行 echo。它只管向 1 写字符，不接收表示重定向的参数。下次提示符由父 shell 写到自己的 2 号槽。</p>
</div>
</div>
</form>

这里有个比表面更细的区别。xv6 的 `echo` 真正写的是 **1**，但 `sh.c` 的 `getcmd` 用 `fprintf(2, ...)` 写提示符。看见新提示符只能说明 shell 还在工作，不能单凭这一点证明父进程的 1 仍在原处。要验证父进程的标准输出，再运行一条**没有**重定向的 `echo ok`，或直接检查它的 fd 表。

## 阅读路线与视频范围

前置要求：能读懂简单的 C 函数、数组、指针和 `if`；暂时不要求掌握内核源码。

| 视频时间 | 主题 | 对应正文 |
|---|---|---|
| [00:00–15:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t0000) | 操作系统目标、分层、内核服务与系统调用 | 第 1、2 节 |
| [15:00–25:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t0900) | 设计权衡、接口交互、应用开发者为何需要懂 OS | 第 1、2 节 |
| [25:00–35:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t1440) | 课程安排、实验、xv6 与 RISC-V | 实验页 |
| [35:00–45:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t1980) | QEMU 演示、copy、read/write 和缓冲区问答 | 第 3 节 |
| [45:00–55:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t2700) | open、fd 名字空间、shell、系统调用指令、fork | 第 3、4 节 |
| [55:00–65:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3240) | fork 的复制、exec、argv、fork/exec/wait | 第 4、5 节 |
| [65:00–75:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3780) | exec 失败、COW 动机、执行顺序、wait 问答 | 第 5 节 |
| [75:00–79:57](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t4500) | 重定向、接口组合、收尾 | 第 6 节 |

时间范围按主题归组，点击可回到涵盖该起点的课堂段落。

**范围差异：** 视频到重定向后结束；第 7 节管道与目录来自官方讲义和教材，课上没有讲到。

## 1. 操作系统在解决什么问题？

假设每个程序都直接控制磁盘、内存和 CPU：编辑器和编译器可能覆盖彼此的内存，一个程序可能永远占着 CPU；换一种磁盘，所有程序又要改一遍。操作系统提供一组更稳定的服务，让程序不用直接面对这些问题。

| 目标 | 具体含义 | 例子 |
|---|---|---|
| 抽象 | 用稳定接口隐藏硬件细节 | 用文件名读文件，而不是给磁盘控制器发命令 |
| 多路复用 | 让多个程序共享有限硬件 | 多个进程轮流使用 CPU |
| 隔离 | 限制程序出错造成的影响 | 一个进程不能随意改另一个的内存 |
| 协作与受控共享 | 在允许时交换数据，同时限制不该发生的访问 | 编译器读取编辑器保存的源码 |
| 性能与通用性 | 服务多种应用，同时减少管理开销 | 数据库和交互式程序有不同延迟需求 |

这些目标会冲突。保护检查可能增加开销；暴露更多硬件能力又可能削弱隔离。因此这门课会不断追问：**这个设计换来了什么，又付出了什么？**

这里讲的是通用 OS 的目标，不表示初始 xv6 已实现全部功能。例如教材 §1.5 明确说 xv6 没有真实 Unix 的多用户权限系统；网络也是后续实验的扩展。

## 2. 用户程序、内核和系统调用

可以把机器理解为三层：用户程序（shell、编辑器、编译器）→ 内核服务（进程、内存、文件系统）→ 硬件。Shell 本身也是普通用户程序；解析 `>` 的语法不需要写进内核。

不要把「shell 能启动程序」理解成「shell 就是内核」。对照[10:45 的 USER / KERNEL 分界线](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s0645)，看 `sh` 被画在哪一边。

普通函数调用改变执行位置，通常不改变执行权限。系统调用则通过受控入口进入内核，由内核访问受保护的资源。例如 `open` 查找文件并建立进程的 fd 表项，可能需要访问缓存或磁盘。

从 C 代码看，它像一次函数调用；用户态封装最终执行 RISC-V 的 `ecall`。这里应区分**用户态封装函数**与**内核中的实际实现**。Python 的文件 API 虽然更高级，底层也需要操作系统服务。

> 编者说明：本讲只建立受控进入内核的概念。寄存器保存由哪些硬件动作、哪些入口代码完成，需要到 traps 章节具体学习；不能概括成“CPU 自动保存所有寄存器”。

<form class="rag-reel" id="write-boundary" tabindex="-1" aria-labelledby="write-boundary-title">
<div class="rag-toolbar">
<strong id="write-boundary-title">从 echo 到内核，中间哪一步改变了权限？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="write-boundary-full" title="全图 · 先辨认两种调用"><img src="assets/diagrams/write-boundary.svg" width="480" height="375" alt="假设 1 已接到普通文件，只跟踪写 hello 的第一次调用。虚线是返回路径的简写，实际还要经过陷阱返回代码。" /></figure>
<p><strong>先辨认两种调用</strong>假设 1 已接到普通文件，只跟踪写 hello 的第一次调用。虚线是返回路径的简写，实际还要经过陷阱返回代码。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="write-boundary-1" title="1 / 4　C 表达式看起来像普通调用"><img src="assets/diagrams/write-boundary-1.svg" width="480" height="375" alt="echo 把 fd、缓冲区地址和长度交给用户态的 write 桩。此时仍在用户态，程序不能直接操作磁盘。" /></figure>
<p><strong>C 表达式看起来像普通调用</strong>echo 把 fd、缓冲区地址和长度交给用户态的 write 桩。此时仍在用户态，程序不能直接操作磁盘。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="write-boundary-2" title="2 / 4　桩发出系统调用"><img src="assets/diagrams/write-boundary-2.svg" width="480" height="375" alt="桩准备系统调用号并执行 ecall。处理器转到内核预置的陷阱入口，随后才由内核查表分派，不是用户自己跳到 sys_write。" /></figure>
<p><strong>桩发出系统调用</strong>桩准备系统调用号并执行 ecall。处理器转到内核预置的陷阱入口，随后才由内核查表分派，不是用户自己跳到 sys_write。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="write-boundary-3" title="3 / 4　先找 1 对应的打开对象"><img src="assets/diagrams/write-boundary-3.svg" width="480" height="375" alt="sys_write 通过 argfd 用当前进程的表查 1。若根本没有该表项，调用失败，不会因为数字是 1 就默认送到屏幕。" /></figure>
<p><strong>先找 1 对应的打开对象</strong>sys_write 通过 argfd 用当前进程的表查 1。若根本没有该表项，调用失败，不会因为数字是 1 就默认送到屏幕。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="write-boundary-4" title="4 / 4　返回的是本次写入量"><img src="assets/diagrams/write-boundary-4.svg" width="480" height="375" alt="文件层按对象类型处理写入。这里假设五个字节全部写入，返回 5；echo 最后再用另一次调用写换行。" /></figure>
<p><strong>返回的是本次写入量</strong>文件层按对象类型处理写入。这里假设五个字节全部写入，返回 5；echo 最后再用另一次调用写换行。</p>
</div>
</div>
</form>

再跟一次[51:00–54:00 的编译器提问](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3060)：把用户态的桩、陷阱入口、内核分派分成三处，后面读 `trampoline.S` 时就不会误以为每个系统调用都要独立写一套进出代码。

## 3. read、write 与文件描述符

`fd` 是一个小整数，索引到**当前进程**的文件描述符表。两个进程的 `fd = 3` 可以指向完全不同的对象；不能把 fd 当作全系统通用的文件编号。

Unix 约定 0 是标准输入、1 是标准输出、2 是标准错误。它们不必连接键盘和屏幕，也可以连接文件或管道。读[38:15 的 copy.c](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s2295) 时，先遮住第 16 行，自己填最后一个实参。

<form class="rag-reel" id="short-read" tabindex="-1" aria-labelledby="short-read-title">
<div class="rag-toolbar">
<strong id="short-read-title">文件只剩两个字节，缓冲区另外四格是什么？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="short-read-full" title="全图 · 最后一次写几个字节？"><img src="assets/diagrams/short-read.svg" width="480" height="364" alt="把演示的数组缩为 6 字节，普通文件恰有 ORANGEhi 八个字节。假设连续两次成功读取 6、2 字节，不含换行。" /></figure>
<p><strong>最后一次写几个字节？</strong>把演示的数组缩为 6 字节，普通文件恰有 ORANGEhi 八个字节。假设连续两次成功读取 6、2 字节，不含换行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="short-read-1" title="1 / 4　第一次得到 ORANGE"><img src="assets/diagrams/short-read-1.svg" width="480" height="364" alt="容量是 6，实际长度也是 6。此时把容量误当成长度也能得到正确结果，所以只测整块数据很难发现这个错。" /></figure>
<p><strong>第一次得到 ORANGE</strong>容量是 6，实际长度也是 6。此时把容量误当成长度也能得到正确结果，所以只测整块数据很难发现这个错。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="short-read-2" title="2 / 4　短读不负责清尾"><img src="assets/diagrams/short-read-2.svg" width="480" height="364" alt="第二次只读到 hi。缓冲区的前两格被覆盖，后面四格仍然保留上一轮写入的内容。" /></figure>
<p><strong>短读不负责清尾</strong>第二次只读到 hi。缓冲区的前两格被覆盖，后面四格仍然保留上一轮写入的内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="short-read-3" title="3 / 4　如果一律写六个字节"><img src="assets/diagrams/short-read-3.svg" width="480" height="364" alt="错误的一轮会把 hiANGE 全写出去，累计 12 字节。它们都在数组范围内，错在把旧数据当成本轮输入。" /></figure>
<p><strong>如果一律写六个字节</strong>错误的一轮会把 hiANGE 全写出去，累计 12 字节。它们都在数组范围内，错在把旧数据当成本轮输入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="short-read-4" title="4 / 4　把返回值作为写入长度"><img src="assets/diagrams/short-read-4.svg" width="480" height="364" alt="第二次只发送前两格。总量 6 + 2 = 8，再一次有正长度请求的 read 返回 0 才结束。这不要求把 buf 清零。" /></figure>
<p><strong>把返回值作为写入长度</strong>第二次只发送前两格。总量 6 + 2 = 8，再一次有正长度请求的 read 返回 0 才结束。这不要求把 buf 清零。</p>
</div>
</div>
</form>

这里需要分清三个不同的量：

1. `sizeof(buf)` 是缓冲区容量，也是本次允许读取的上限。
2. `read` 的返回值 `n` 是实际读到的字节数，可能少于上限。
3. `write` 应使用 `n`，因为只有这些字节是本次读取的有效数据。

对正常的正长度读取，读普通文件到末尾会返回 0，-1 表示错误。实验程序还应检查 `write` 返回值。不要把读到的二进制零、C 字符串终止符和系统调用返回值 0 混为一谈。

课堂提问问到了一个重要边界：**缓冲区只有 64 字节，能不能给 read 传 65？** 这不是让内核“自动扩容”。若多出的地址仍在可访问内存中，就可能覆盖相邻数据。C 数组容量不是系统调用自动知道的信息。

操作系统传递的是字节，不负责把它们解释为 UTF-8、整数或数据库记录。文件连续读取的位置由打开文件的偏移量推进；同一个 `read` 接口可以服务多种格式。

## 4. fork：复制的是运行中的进程

程序是磁盘中的指令文件；进程是运行实例，包含用户内存、寄存器状态以及内核维护的状态。`fork()` 成功后，父子都从调用返回的位置继续执行，并不是让子进程从 `main` 重新开始。

| 返回位置 | fork 返回值 | 用途 |
|---|---|---|
| 父进程 | 子进程 PID，正整数 | 知道创建了哪个子进程 |
| 子进程 | 0 | 进入子进程分支 |
| 失败时的父进程 | -1 | 没有创建成功，需要处理错误 |

<form class="rag-reel" id="fork-return" tabindex="-1" aria-labelledby="fork-return-title">
<div class="rag-toolbar">
<strong id="fork-return-title">为什么同一条语句能走进两个分支？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="fork-return-full" title="全图 · 先算 x，再问调度"><img src="assets/diagrams/fork-return.svg" width="480" height="363" alt="把一个普通整型变量 x 设成 4，只有 fork 返回 0 的分支执行 x++。假设创建成功。" /></figure>
<p><strong>先算 x，再问调度</strong>把一个普通整型变量 x 设成 4，只有 fork 返回 0 的分支执行 x++。假设创建成功。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fork-return-1" title="1 / 4　只有父进程在调用"><img src="assets/diagrams/fork-return-1.svg" width="480" height="363" alt="父 PID 为 7。此刻还没有子进程，操作系统还没有第二个要恢复的用户现场。" /></figure>
<p><strong>只有父进程在调用</strong>父 PID 为 7。此刻还没有子进程，操作系统还没有第二个要恢复的用户现场。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fork-return-2" title="2 / 4　新进程从返回点继续"><img src="assets/diagrams/fork-return-2.svg" width="480" height="363" alt="举例给子进程 PID 19。父进程收到 19，子进程收到 0；子进程自己的 PID 不是 0。" /></figure>
<p><strong>新进程从返回点继续</strong>举例给子进程 PID 19。父进程收到 19，子进程收到 0；子进程自己的 PID 不是 0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fork-return-3" title="3 / 4　分支改写一份副本"><img src="assets/diagrams/fork-return-3.svg" width="480" height="363" alt="子进程把自己的 x 加一。虽然地址数值和父进程里的一样，这里用的是两个隔离的用户地址空间。" /></figure>
<p><strong>分支改写一份副本</strong>子进程把自己的 x 加一。虽然地址数值和父进程里的一样，这里用的是两个隔离的用户地址空间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fork-return-4" title="4 / 4　谁先运行都不改变这个结论"><img src="assets/diagrams/fork-return-4.svg" width="480" height="363" alt="父亲读 4，孩子读 5。可能交错的是输出字符，变量没有合并成一个；若改成共享的打开文件偏移，结论就不同。" /></figure>
<p><strong>谁先运行都不改变这个结论</strong>父亲读 4，孩子读 5。可能交错的是输出字符，变量没有合并成一个；若改成共享的打开文件偏移，结论就不同。</p>
</div>
</div>
</form>

父子的普通内存初始内容相同，但各自修改变量不会修改对方的变量。文件描述符表也被复制，**但表项可以引用同一个底层打开文件对象**，因此继承的普通文件描述符会共享文件偏移量。这一点与“每个进程有自己的 fd 表”并不矛盾。

在[54:55 的 fork 终端](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s3295)里，两个进程连 `fork` 的开头两个字母都交错了。原因是两个进程都在执行，不能凭某次输出的先后顺序推断谁必定先运行。不同 PID 等进程身份信息也不同，“复制”不是把所有内核状态都无区别复制一遍。

## 5. exec 与 wait：让 shell 活下来

`exec` 的作用是**在当前进程中换一个程序**：加载新程序的指令和初始数据，替换旧用户内存，同时保留文件描述符。成功后不会回到原来的下一行；只有失败才返回。

`argv` 是字符串指针数组，末尾的 `0` 是空指针，用于表示数组结束；它不同于每个字符串内部的结尾字符 `\0`。

```c
// 编者示例：xv6 风格，展示 fork/exec/wait 的控制流
int pid = fork();
if (pid < 0) {
  fprintf(2, "fork failed\n");
  exit(1);
}
if (pid == 0) {
  char *argv[] = {"echo", "hello", 0};
  exec("echo", argv);
  fprintf(2, "exec failed\n");  // 只有失败才会到达这里
  exit(1);
}
int status;
wait(&status);
```

为什么 shell 不自己直接 `exec("echo", ...)`？因为成功后 shell 自己就被换掉了。先 fork，子进程 exec，父 shell 等待，才能在命令结束后继续读取下一条命令。

比较[65:58 的成功运行](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s3958)和[66:45 的失败运行](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s4005)。两次 `argv[0]` 都是 `echo`，但文件路径只有一次能找到。**路径决定加载什么，参数表决定新程序拿到什么，退出状态由实际走到的那条路径产生。**

<form class="rag-reel" id="two-children" tabindex="-1" aria-labelledby="two-children-title">
<div class="rag-toolbar">
<strong id="two-children-title">父进程先创建 19，再创建 20。先等到谁？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="two-children-full" title="全图 · 别把两个整数对调"><img src="assets/diagrams/two-children.svg" width="480" height="350" alt="先分清返回值和输出参数。下面固定一种顺序：20 先退出，19 要到第一次回收以后才退出。" /></figure>
<p><strong>别把两个整数对调</strong>先分清返回值和输出参数。下面固定一种顺序：20 先退出，19 要到第一次回收以后才退出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-children-1" title="1 / 4　等待不是按创建顺序排队"><img src="assets/diagrams/two-children-1.svg" width="480" height="350" alt="调用者 7 的两个孩子都在运行。它可以向 wait 提供状态变量地址，当前还没有可回收的孩子。" /></figure>
<p><strong>等待不是按创建顺序排队</strong>调用者 7 的两个孩子都在运行。它可以向 wait 提供状态变量地址，当前还没有可回收的孩子。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-children-2" title="2 / 4　20 退出"><img src="assets/diagrams/two-children-2.svg" width="480" height="350" alt="子进程 20 执行 exit(3)，内核留下它的状态；进程 19 仍在运行。这里特意让退出状态与 PID 不相同。" /></figure>
<p><strong>20 退出</strong>子进程 20 执行 exit(3)，内核留下它的状态；进程 19 仍在运行。这里特意让退出状态与 PID 不相同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-children-3" title="3 / 4　第一次拿到一对值"><img src="assets/diagrams/two-children-3.svg" width="480" height="350" alt="wait 的返回值为 20，父进程的 status 被填成 3。还不能据此打印“所有工作结束”。" /></figure>
<p><strong>第一次拿到一对值</strong>wait 的返回值为 20，父进程的 status 被填成 3。还不能据此打印“所有工作结束”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-children-4" title="4 / 4　再成功等一次"><img src="assets/diagrams/two-children-4.svg" width="480" height="350" alt="等 19 执行 exit(0)，再一次成功的 wait 返回 19，status 是 0。若没有别的孩子，下一次 wait 返回 -1。" /></figure>
<p><strong>再成功等一次</strong>等 19 执行 exit(0)，再一次成功的 wait 返回 19，status 是 0。若没有别的孩子，下一次 wait 返回 -1。</p>
</div>
</div>
</form>

`wait(&status)` 返回退出子进程的 PID，并把退出状态写到 `status`。在 xv6 中，无子进程时返回 -1；有子进程但都未退出时等待。要回收两个子进程，需要两次成功的 wait。它不能用来等待自己的父进程。

课堂还提出了性能问题：fork 刚复制内存，exec 又把它扔掉，是否浪费？后续 COW 实验会利用页表实现延迟复制，但那是实现优化，不能改变程序观察到的父子内存隔离语义。

## 6. 推导 echo hello > out

这个命令可以用已学过的机制组合完成，而不需要给 `echo` 添加“重定向模式”。

先看[74:05 的 shell 操作](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s4445)，再看[74:45 的小程序](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s4485)。一个文件名是 `out`，另一个是 `output.txt`。它们共享重定向的思路，但创建标志并不完全相同。

操作顺序如下：

1. Shell fork，保留父 shell 继续服务用户。
2. 子进程 `close(1)`，释放自己的标准输出表项。
3. 2020 `user/sh.c` 为 `>` 选择 `O_WRONLY | O_CREATE | O_TRUNC`，子进程用这些标志打开 `out`。在 fd 0 仍占用且 open 成功的前提下，最低可用 fd 是 1，所以新文件接到标准输出。
4. 子进程 exec echo。它继承配置好的 fd 表，仍然只向 fd 1 写数据。
5. 父 shell 等待前台命令。子进程的 `close/open` 没有改动父表；下一条命令仍继承原来的连接。

这要求三个接口契约配合：**fork 继承 fd；open 分配最低空闲 fd；exec 保留 fd**。接口各自简单，组合起来却能实现复杂行为。

<details><summary>推导：旧文件里原有 ABCDE，新程序只写 xy，最后会剩几个字节？</summary>

假设是普通文件，打开和写入都成功，没有别的写者。课堂 `redirect.c` 只用了 `O_CREATE | O_WRONLY`。`sys_open` 建立新打开项时 `off = 0`，但没有截断；覆盖前两个字节，文件成为 `xyCDE`，仍为 5 字节。2020 `user/sh.c` 解析 `>` 时还加 `O_TRUNC`，先把长度置零，故结果为 `xy`，共 2 字节。

这也解释了为什么两种写法第一次都可能看起来正确：新建的空文件没有旧尾巴。该版 `>>` 的解析也不能直接套用现代 shell 的原子追加语义；它没有 `O_TRUNC`，而这次打开的初始偏移仍是 0。

</details>

<form class="rag-reel" id="first-hole" tabindex="-1" aria-labelledby="first-hole-title">
<div class="rag-toolbar">
<strong id="first-hole-title">反例：close(1) 之后，open 仍然不返回 1</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="first-hole-full" title="全图 · 找出被省掉的条件"><img src="assets/diagrams/first-hole.svg" width="480" height="343" alt="两排分别是一张子进程表。都能成功打开 out，也都在打开之前关掉 1。下排哪里不同？" /></figure>
<p><strong>找出被省掉的条件</strong>两排分别是一张子进程表。都能成功打开 out，也都在打开之前关掉 1。下排哪里不同？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="first-hole-1" title="1 / 4　先看 0 号槽"><img src="assets/diagrams/first-hole-1.svg" width="480" height="343" alt="上排从三个标准描述符出发。下排在程序开始之前已经关闭了 0，所以最低空位不一样。" /></figure>
<p><strong>先看 0 号槽</strong>上排从三个标准描述符出发。下排在程序开始之前已经关闭了 0，所以最低空位不一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="first-hole-2" title="2 / 4　两边一起 close(1)"><img src="assets/diagrams/first-hole-2.svg" width="480" height="343" alt="两边的 1 现在都空着。分配器没有“刚关闭的编号”这个偏好，它只看从左向右遇到的第一个空位。" /></figure>
<p><strong>两边一起 close(1)</strong>两边的 1 现在都空着。分配器没有“刚关闭的编号”这个偏好，它只看从左向右遇到的第一个空位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="first-hole-3" title="3 / 4　让 open 分配"><img src="assets/diagrams/first-hole-3.svg" width="480" height="343" alt="上排取得 1；下排却取得 0。两边的 open 都没有报错，因为这一步只承诺返回一个可用的编号。" /></figure>
<p><strong>让 open 分配</strong>上排取得 1；下排却取得 0。两边的 open 都没有报错，因为这一步只承诺返回一个可用的编号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="first-hole-4" title="4 / 4　追踪下一次写入"><img src="assets/diagrams/first-hole-4.svg" width="480" height="343" alt="echo 仍按约定写 1，于是下排失败。标准 shell 会先补齐三个标准 fd；手写启动器不能忽略同一前提。" /></figure>
<p><strong>追踪下一次写入</strong>echo 仍按约定写 1，于是下排失败。标准 shell 会先补齐三个标准 fd；手写启动器不能忽略同一前提。</p>
</div>
</div>
</form>

## 7. 讲义与教材补充：管道、目录

**本节不是该视频中已经讲完的内容。** 官方讲义继续列出 `pipe1.c`、`pipe2.c`、`list.c`，教材 §1.3–1.4 给出完整背景。

`pipe(p)` 创建一条由内核维护的字节通道，`p[0]` 是读端，`p[1]` 是写端。先 pipe 再 fork，父子便继承了能连接同一条管道的 fd。在 `pipe2.c` 中是**子进程写、父进程读**；换个程序完全可以反过来，方向由操作的端点决定。

对于 `ls | grep x`，shell 把左命令的标准输出连接到写端，把右命令的标准输入连接到读端。两边各自只知道自己的 fd，不需要知道对方是谁。

管道为空不一定是 EOF：只要还有写端保持打开，后面仍可能有数据，读取就可能继续等待。**只有所有写端都关闭且缓冲区已读空，read 才返回 0。** 这解释了 primes 实验为什么一定要关闭无用 fd。

<form class="rag-reel" id="last-writer" tabindex="-1" aria-labelledby="last-writer-title">
<div class="rag-toolbar">
<strong id="last-writer-title">读者自己能挡住 EOF 吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="last-writer-full" title="全图 · 画出所有写端"><img src="assets/diagrams/last-writer.svg" width="480" height="348" alt="图里管道只画四个示意槽。读者持有 R，还从 fork 继承了一份 W。假设读缓冲区有效，每次请求一个字节。" /></figure>
<p><strong>画出所有写端</strong>图里管道只画四个示意槽。读者持有 R，还从 fork 继承了一份 W。假设读缓冲区有效，每次请求一个字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-writer-1" title="1 / 4　写入 A"><img src="assets/diagrams/last-writer-1.svg" width="480" height="348" alt="生产者写入 A。两个写描述符指向同一个写端，内核并不知道其中一位拿着它却永远不打算写。" /></figure>
<p><strong>写入 A</strong>生产者写入 A。两个写描述符指向同一个写端，内核并不知道其中一位拿着它却永远不打算写。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-writer-2" title="2 / 4　生产者退出"><img src="assets/diagrams/last-writer-2.svg" width="480" height="348" alt="关掉左边那一份。缓冲里已经有 A，消费者仍然可以把它读走。" /></figure>
<p><strong>生产者退出</strong>关掉左边那一份。缓冲里已经有 A，消费者仍然可以把它读走。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-writer-3" title="3 / 4　留下来的 W 让下一次读等待"><img src="assets/diagrams/last-writer-3.svg" width="480" height="348" alt="消费者读完 A，再读时没有数据，写端却仍是开的。如果唯一能关它的代码排在这次 read 之后，程序就会一直等下去。" /></figure>
<p><strong>留下来的 W 让下一次读等待</strong>消费者读完 A，再读时没有数据，写端却仍是开的。如果唯一能关它的代码排在这次 read 之后，程序就会一直等下去。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="last-writer-4" title="4 / 4　换一条执行路径"><img src="assets/diagrams/last-writer-4.svg" width="480" height="348" alt="重做一次，在消费者读循环之前就关掉自己不用的 W。生产者退出，A 被取走，下一次 read 才会返回 0。" /></figure>
<p><strong>换一条执行路径</strong>重做一次，在消费者读循环之前就关掉自己不用的 W。生产者退出，A 被取走，下一次 read 才会返回 0。</p>
</div>
</div>
</form>

**读源码时再往里一层。** `pipe` 结构里的 `writeopen` 是开关，不是 fd 个数。`fileclose` 先减少写端打开项的计数，减到零，`pipeclose` 才把 `writeopen` 清零并唤醒读者。先查谁还拿着写端，再去怀疑调度器。对照[教材 §1.3 那棵看不见的进程树](#/c/mit-6.s081-2020/lec/lec01?v=materials&section=pipeline-tree)。

目录则维护“名字到文件”的关系。xv6 可以打开目录并读取目录项，`list.c` 展示了这个思路；`.` 表示当前目录。具体目录项格式与路径拼接应对照本版本的 `user/ls.c`，这是 find 实验的起点。

教材还补足两个容易混淆的区别：

- **文件名不等于文件本身。** `link("a", "b")` 可以让两个名字指向同一个 inode；`unlink("a")` 只移除一个名字。还有名字或打开引用时，文件内容不因此立即消失。
- **进程状态不等于整个系统的状态。** cd 必须改变 shell 自己的当前目录，所以是内建命令。让子进程执行 chdir，只会改变子进程，回到父 shell 后目录仍是原来的目录。

详细过程见[教材 §1.4 的目录项与打开项](#/c/mit-6.s081-2020/lec/lec01?v=materials&section=inode-names)；这些属于指定阅读的补充，不冒充视频已经讲过的内容。

## 下一步：把概念变成可运行的程序

点击页头「对应实验 · Lab 1 util」，先读「实验说明」中的官方要求，再看「实验指导」，按 2020 util 实验完成 sleep、pingpong、primes、find、xargs。优先用上面的接口语义预测程序行为，再运行验证。每当程序挂住，先问：**谁还持有管道写端？谁在等谁？exec 是否真的成功？**

## 易错点与自测

Unix 的强大来自少量接口之间可预测的组合：**进程负责执行，fd 负责连接，shell 负责组合。**

| 机制 | 核心语义 | 容易混淆的点 |
|---|---|---|
| read / write | 传递字节；用实际读取长度控制写入 | 缓冲区容量不等于读到的长度 |
| open / close | 建立和释放当前进程的 fd 表项 | fd 不是全系统的文件编号 |
| fork | 创建子进程，父子分别返回 | 子进程不是从 main 重新开始 |
| exec | 替换当前进程的程序，保留 fd | 不创建新进程，成功不返回 |
| wait / exit | 回收子进程并传递退出状态 | 一次 wait 只回收一个子进程 |

<details><summary>fork 之后，子进程 close(1)，父进程还能写标准输出吗？</summary>

通常可以。关闭的是子进程的表项；父进程的引用仍保留。不要把“独立表”理解成底层对象一定完全独立。

</details>

<details><summary>为什么不能把 echo 的重定向放在父 shell 中，改完就不管了？</summary>

这样会改变 shell 自己后续输出的位置。放在 fork 后的子进程中，就只影响要执行的命令。

</details>

<details><summary>exec 后面的错误消息为什么有时运行、有时不运行？</summary>

成功时已换成新程序，不回到原调用点；文件不存在等失败情况下才返回原程序。

</details>

<details><summary>一次演示中 parent waiting 总先打印，说明父进程必定先执行吗？</summary>

不说明。调度和 exec 的开销会影响观察到的顺序，接口并不保证父进程总先运行。

</details>

<details><summary>管道没有数据了，read 为什么还没返回 0？</summary>

还可能有未关闭的写端，包括读进程自己继承的那一个。只要将来仍可能写入，空管道的读取就可能等待。

</details>

<details><summary>进阶：第一次读 2 字节，第二次读到的是文件头还是第 3 个字节？</summary>

还缺条件：两次操作从哪里得到 fd？若是从同一个已打开的普通文件经 `dup` 或 `fork` 派生，且没有并发操作，第二次从偏移 2 开始。若是对同一路径重新 `open`，新打开项从偏移 0 开始。可以用[ABCD 的双路径图](#/c/mit-6.s081-2020/lec/lec01?v=materials&section=offset-owner)验证。

</details>

<details><summary>只看见提示符回来，足以证明子进程成功执行了 echo 吗？</summary>

不够。`exec` 找不到文件也能回到旧程序的错误路径，随后子进程退出，父进程照样可能收回提示符。对比两条路径，分别要观察文件内容、`wait` 取得的退出状态，以及错误消息的去向。

</details>

## 去哪里看更完整的讲解

课堂译述在[「中文译稿」](#/c/mit-6.s081-2020/lec/lec01?v=draft)，按时间段查；指定教材第 1 章的全文译文在[「课程资料」](#/c/mit-6.s081-2020/lec/lec01?v=materials)，按小节查。

| 笔记中的疑问 | 课堂（中文译稿） | 教材（课程资料） |
|---|---|---|
| 用户、内核、系统调用是什么关系？ | [06:00–18:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t0360) | 导言的图 1.1 |
| read/write 的参数与返回值怎样配合？ | [36:00–45:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t2160) | §1.2 的 cat 片段 |
| fork 后谁从哪里继续？exec 为什么不返回？ | [51:00–69:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3060) | §1.1 的父子进程例子 |
| fd 表与底层文件偏移的区别？ | [45:00–48:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t2700)、[57:00–60:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3420) | §1.2 的 fork、dup 和重定向例子 |
| 重定向为什么只影响子进程？ | [72:00–78:00](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t4320) | §1.2 |
| 管道为什么没有 EOF？ | 课上未讲 | §1.3 的 wc 示例和逐端关闭说明 |
| 文件名、inode、目录是什么关系？ | 课上未讲 | §1.4；补充解释 link/unlink 和 cd |

实验页的「实验说明」包含官方任务、提示、测试、提交步骤和选做题；「实验指导」提供思路：sleep 对应参数与系统调用；pingpong/primes 对应进程和管道；find 对应目录；xargs 对应 argv 与 fork/exec/wait。

## 引用与版本

本文依据官方讲义 [S1]、本讲英文自动字幕 [V1] 和 xv6 教材第 1 章 [B1] 自主整理，是中文学习讲解，不是视频逐字翻译。实验与教材均对齐 2020 年版。

抓取日期：2026-11-06。以下是本讲已读取的主要来源；本地 `sources/manifest.json` 保存各抓取 URL、时间、状态和 SHA-256。

| ID | 来源 | 章节 / 用途 |
|---|---|---|
| S0 | MIT 课程团队，[6.S081 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html) | LEC 1 的讲义、视频、阅读与 util 对应；全课 24 讲 |
| S1 | Robert Morris / MIT，[Lecture 1: O/S overview](https://pdos.csail.mit.edu/6.S081/2020/lec/l-overview.txt)，2020 | 本文概念与示例主题 |
| V1 | Robert Morris 主讲、David Morejon 频道，[Lecture 1 视频](https://www.youtube.com/watch?v=L6YqHxYHa7A) | 2020-09-02 上传，79:57；已读自动字幕，未逐句听音 |
| B1 | Russ Cox、Frans Kaashoek、Robert Morris，[xv6 教材 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31 | 第 1 章；§1.1 p.10–13 进程，§1.2 p.13–15 fd，§1.3 p.15–17 管道，§1.4 p.17–19 文件系统；页码为印刷页码 |
| L1 | MIT 课程团队，[Lab util](https://pdos.csail.mit.edu/6.S081/2020/labs/util.html)，2020 | 实验要求，未运行代码 |

直接核对的代码：[forkexec.c](https://pdos.csail.mit.edu/6.S081/2020/lec/l-overview/forkexec.c)、[redirect.c](https://pdos.csail.mit.edu/6.S081/2020/lec/l-overview/redirect.c)、[pipe2.c](https://pdos.csail.mit.edu/6.S081/2020/lec/l-overview/pipe2.c)。官方目录的 10 个 C 文件均已获取，当前目录显示 2025 修改时间，不保证与录课时逐字一致。

- 源码伴读：MIT PDOS，[2020-08-28 教材辅助快照](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，`user/sh.c`、`kernel/{proc,file,sysfile,pipe}.c`；并对照 `xv6-labs-2020` 的 `util` 分支 `40db4f085bf3b28df45858ff8bbf084743b2c03c`，`user/{sh,echo,ls}.c`。配图为自拟例子与机制推演，不是运行日志或录课源码的复刻。

自动字幕共 2,119 条，开头约 1.9 秒无字幕，原始末尾超出视频时长 2.199 秒；「阅读路线」的时间索引按字幕划分并已按 79:57 封顶。实拍和代码截图见中文译稿，未做全片画面与逐句音频核对。已阅读教材第 1 章全文并查看图 1.1 / 1.2 原页裁图。教材翻译保留 MIT 许可，讲义与实验翻译保留官网 CC 署名。工具页已抓取，工具链尚未安装验证。
