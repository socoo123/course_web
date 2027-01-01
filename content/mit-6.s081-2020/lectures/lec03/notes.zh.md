---
source: MIT 6.S081 Fall 2020 LEC 3 字幕与官方提纲；xv6 rev1 第 2 章；固定 2020 源码快照
video: OS Organization and System Calls · 80:47
status: 从第一颗 hart 的栈追到 /init；启动与系统调用推演对照 2020 快照，非现场二进制复现。
license: 自主学习笔记；教材 MIT、课程提纲 CC BY 3.0 US，完整出处见页底
---

# 第 3 讲 · 不肯让出 CPU 的程序，为什么挡不住 shell？

**一颗核。A 执行 `for (;;) {}`，从此不再调用任何函数；B 已经就绪，等着显示提示符。** 如果分时只靠应用定期调用一个库，B 第一次运行的机会在哪里？现在给 A 一条普通的写内存指令：它能不能把负责分时的代码改掉？

先沿一条时间线追到调度器，再倒回开机的第一条指令。两次追踪都只问一件事：此刻谁能决定下一步执行什么？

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

<form class="rag-reel" id="one-hart" tabindex="-1" aria-labelledby="one-hart-title">
<div class="rag-toolbar">
<strong id="one-hart-title">A 一次也不让出 CPU，B 怎样开始？</strong>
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
<figure class="diagram" id="one-hart-full" title="全图 · 定时器打断的不是一条系统调用"><img src="assets/diagrams/one-hart.svg" width="480" height="360" alt="假设只有一颗核，A 在用户态空转，B 已就绪。图中挑了一次调度器选中 B 的执行；各段长度不代表耗时。" /></figure>
<p><strong>定时器打断的不是一条系统调用</strong>假设只有一颗核，A 在用户态空转，B 已就绪。图中挑了一次调度器选中 B 的执行；各段长度不代表耗时。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-hart-1" title="1 / 4　先让 A 拒绝合作"><img src="assets/diagrams/one-hart-1.svg" width="480" height="360" alt="A 只跳回自己的循环。若调度只是需要 A 主动调用的库函数，下面三条轨道都不会开始。" /></figure>
<p><strong>先让 A 拒绝合作</strong>A 只跳回自己的循环。若调度只是需要 A 主动调用的库函数，下面三条轨道都不会开始。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-hart-2" title="2 / 4　硬件另有入口"><img src="assets/diagrams/one-hart-2.svg" width="480" height="360" alt="时钟到期进入 M 模式的 timervec。它安排下一次中断，并置位供 S 模式接收的软件中断。" /></figure>
<p><strong>硬件另有入口</strong>时钟到期进入 M 模式的 timervec。它安排下一次中断，并置位供 S 模式接收的软件中断。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-hart-3" title="3 / 4　把 A 放回候选集合"><img src="assets/diagrams/one-hart-3.svg" width="480" height="360" alt="S 模式处理这次通知。此例从用户态来，usertrap 发现是定时器事件，调用 yield，保存 A 的内核续点。" /></figure>
<p><strong>把 A 放回候选集合</strong>S 模式处理这次通知。此例从用户态来，usertrap 发现是定时器事件，调用 yield，保存 A 的内核续点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-hart-4" title="4 / 4　选择权回到调度器"><img src="assets/diagrams/one-hart-4.svg" width="480" height="360" alt="调度器找到就绪的 B，切换到 B 的内核上下文，再恢复 B 的用户执行。能抢占不意味着每次一定换人。" /></figure>
<p><strong>选择权回到调度器</strong>调度器找到就绪的 B，切换到 B 的内核上下文，再恢复 B 的用户执行。能抢占不意味着每次一定换人。</p>
</div>
</div>
</form>

上图把[课堂的普通库反例](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t0540)具体化了。[42:00 抢占问答](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t2520)说明为什么需要定时器；图中的 M 模式转发细节来自这版 `start.c:57–82`、`kernelvec.S:93–121` 与 `trap.c:79–83,203–215`。即便只有 A 一个就绪进程，定时器仍会到；调度器可能又选 A。**重新获得控制权和选中另一个进程是两件事。**

## 1. 定时器已经能打断 A，为什么还不够？

让 A 依次违背三个约定，看看每次还需要谁出手。

| 反例 | 单靠约定为什么无效 | 必须有的机制 |
|---|---|---|
| 应用进入无限循环，不再调用库 | 没有执行机会，库就无从“请它让出”CPU | 定时器中断让内核重新获得执行权，再由调度器切换 |
| 应用把某个地址当作指针乱写 | 如果这个地址直接指向别人的物理内存，错误就跨进程传播 | 页表与权限限制可访问的物理页 |
| 应用自己改页表或禁止抢占 | 前两条规则的配置权落到被约束者手里，规则可被撤销 | 特权模式限制敏感配置操作 |

由此得到一条因果链：**要管理资源 → 必须保留控制权 → 不能让应用随意改变管理机制 → 需要硬件保护内核的控制权。**

进程、文件等抽象把“请求什么”与“如何安排物理资源”分开。应用请求创建进程，不是指定永久占有某颗核；请求加载程序，不是指定霸占某段物理地址；按文件名读写，不是自由修改任意磁盘块。抽象在提供便利的同时，也给隔离留下实现空间。

对照 [12:00 物理内存反例](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t0720)、[15:00 CPU 复用](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t0900)、[27:00 谁能改模式](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t1620)。抽象还必须允许约定好的交互：读写者不能互改地址空间，却能通过内核交接字节。见[教材 §2.1 的管道反例](#/c/mit-6.s081-2020/lec/lec03?v=materials&section=pipe-end)。

## 2. 能执行 ecall，是否就能写任意文件？

硬件不能仅靠执行一次 `ecall`，就理解“这个 fd 是否允许写”“这条文件路径是否允许打开”。需要区分三层问题：

1. **指令权限：** 当前模式能否执行某种敏感操作？由处理器的特权机制约束。
2. **内存访问：** 这个虚拟地址是否被映射，当前访问是否满足页权限？由页表及地址转换机制约束。
3. **服务语义：** 调用号是否合法、文件描述符是否存在、缓冲区如何安全取得、操作是否允许？由内核实现检查。

如果只保留第 1 层，普通 store 仍可能写坏别人；如果页表不能保护自己的配置权，应用又能重写第 2 层；即使前两层正确，内核也可能因相信错误的用户参数，在自身权限下替应用做了不该做的事。

这解释了课堂为什么反复强调 **TCB（可信计算基）**：内核是必须依赖其正确性的部分，不是“因为被信任所以不需要检查”的部分。

### 系统调用是一扇门，不是授予用户内核身份

<form class="rag-reel" id="write-gate" tabindex="-1" aria-labelledby="write-gate-title">
<div class="rag-toolbar">
<strong id="write-gate-title">一个合法的 write，为什么连第一个字节也没写？</strong>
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
<figure class="diagram" id="write-gate-full" title="全图 · 把进入、分派、授权拆开"><img src="assets/diagrams/write-gate.svg" width="480" height="360" alt="假定进程有可读但不可写的普通文件 fd 3。即使 buf 有效，最后也会返回 −1。箭头省略了保存寄存器与返回汇编。" /></figure>
<p><strong>把进入、分派、授权拆开</strong>假定进程有可读但不可写的普通文件 fd 3。即使 buf 有效，最后也会返回 −1。箭头省略了保存寄存器与返回汇编。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="write-gate-1" title="1 / 4　用户先准备请求"><img src="assets/diagrams/write-gate-1.svg" width="480" height="360" alt="a7 是 SYS_write 的编号 16。其余三个寄存器带上进程内的文件描述符、用户缓冲区地址与字节数。" /></figure>
<p><strong>用户先准备请求</strong>a7 是 SYS_write 的编号 16。其余三个寄存器带上进程内的文件描述符、用户缓冲区地址与字节数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="write-gate-2" title="2 / 4　跨界时只确定入口"><img src="assets/diagrams/write-gate-2.svg" width="480" height="360" alt="ecall 让硬件转到受控的陷阱入口。它不检查 fd，也不把 a7 当目标 PC。入口汇编保存用户寄存器，随后进入 C。" /></figure>
<p><strong>跨界时只确定入口</strong>ecall 让硬件转到受控的陷阱入口。它不检查 fd，也不把 a7 当目标 PC。入口汇编保存用户寄存器，随后进入 C。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="write-gate-3" title="3 / 4　检查分两次发生"><img src="assets/diagrams/write-gate-3.svg" width="480" height="360" alt="syscall 按 16 分派到 sys_write，argfd 查到当前进程的文件对象。filewrite 再查 writable，发现它是 0。" /></figure>
<p><strong>检查分两次发生</strong>syscall 按 16 分派到 sys_write，argfd 查到当前进程的文件对象。filewrite 再查 writable，发现它是 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="write-gate-4" title="4 / 4　错误也走正常返回路"><img src="assets/diagrams/write-gate-4.svg" width="480" height="360" alt="filewrite 返回 −1，分派代码把结果填回 trapframe 的 a0。恢复用户寄存器后，用户看到的是错误，而非原来的 fd。" /></figure>
<p><strong>错误也走正常返回路</strong>filewrite 返回 −1，分派代码把结果填回 trapframe 的 a0。恢复用户寄存器后，用户看到的是错误，而非原来的 fd。</p>
</div>
</div>
</form>

把这个例子只改一项：若 fd 3 根本没打开，`argfd` 在 `sysfile.c:19–34` 就会失败；若它存在却只读，则能走到 `file.c:134–140` 的 `writable` 判断。**同一个 −1，已经排除了两种不同的成功条件。** 仅在分派点停下，不能证明写入发生。`argaddr` 取得的也只是地址数值，后续还要在实际复制数据时检查用户映射。

用户侧 `write()` 的名字像普通 C 函数，但跨界发生在桩中的 `ecall`。进入之后执行的是内核指定的代码，用户不能挑一条“检查之后”的指令作为入口。

2020 xv6 中应记清楚：

- `a7`：系统调用号。
- `a0` 等参数寄存器：传递参数；内核通过保存下来的 trapframe 读取。
- `syscall()`：检查编号并索引内核自己的函数指针表。
- `a0`：也用来传回返回值。

课堂早先板书的 `ecall <n>` 与 `a0` 调用号只是简写／口述错误，不能照抄为汇编。对照 [36:00 入口示意](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t2160)、[39:00 调用桩](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t2340) 与 [75:00 实读 a7](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t4500)。生成桩的 `user/usys.pl:9–16` 给出 `li a7,… → ecall → ret`；这里前后的普通函数调用仍在用户态，硬件陷入和回来的 `sret` 是另一套控制转移。

## 3. “地址相同”不等于“内存相同”

讨论进程 A 中地址 0 和进程 B 中地址 0 时，缺少了一个关键条件：**当前页表是哪一张？**

<form class="rag-reel" id="two-roots" tabindex="-1" aria-labelledby="two-roots-title">
<div class="rag-toolbar">
<strong id="two-roots-title">写的是同一个数，改的是同一个字节吗？</strong>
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
<figure class="diagram" id="two-roots-full" title="全图 · 同一数值，两条独立路径"><img src="assets/diagrams/two-roots.svg" width="480" height="360" alt="A 和 B 的低地址各有一页。两张表还把同一个高地址映射到共享跳板代码；那条路径不允许用户态执行。" /></figure>
<p><strong>同一数值，两条独立路径</strong>A 和 B 的低地址各有一页。两张表还把同一个高地址映射到共享跳板代码；那条路径不允许用户态执行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-roots-1" title="1 / 4　在 A 中写一个字节"><img src="assets/diagrams/two-roots-1.svg" width="480" height="360" alt="当前是 A 的用户页表。假定 A 的第 0 页指向可写的物理页 P，低 12 位 0x34 选中页内一个字节。" /></figure>
<p><strong>在 A 中写一个字节</strong>当前是 A 的用户页表。假定 A 的第 0 页指向可写的物理页 P，低 12 位 0x34 选中页内一个字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-roots-2" title="2 / 4　换 B 读同一数值"><img src="assets/diagrams/two-roots-2.svg" width="480" height="360" alt="换到 B 的用户执行环境。B 的页表将第 0 页映射到 Q，访问的是 Q 中偏移量为 52 字节的位置。" /></figure>
<p><strong>换 B 读同一数值</strong>换到 B 的用户执行环境。B 的页表将第 0 页映射到 Q，访问的是 Q 中偏移量为 52 字节的位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-roots-3" title="3 / 4　尝试直接改指针"><img src="assets/diagrams/two-roots-3.svg" width="480" height="360" alt="即使猜到 Q 的物理地址，把这个数字交给用户 store，硬件仍按 A 的虚拟地址解释。假定 A 没有指向 Q 的可写映射。" /></figure>
<p><strong>尝试直接改指针</strong>即使猜到 Q 的物理地址，把这个数字交给用户 store，硬件仍按 A 的虚拟地址解释。假定 A 没有指向 Q 的可写映射。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-roots-4" title="4 / 4　再看一个故意共享的例子"><img src="assets/diagrams/two-roots-4.svg" width="480" height="360" alt="进程的用户页表都映射了 trampoline，却未设 U 位。这样陷入 S 模式后能取指，普通用户代码不能随意执行它。" /></figure>
<p><strong>再看一个故意共享的例子</strong>进程的用户页表都映射了 trampoline，却未设 U 位。这样陷入 S 模式后能取指，普通用户代码不能随意执行它。</p>
</div>
</div>
</form>

把地址转换记作 $P_A(v)$、$P_B(v)$，则完全可以有：

$$
P_A(0) \ne P_B(0)
$$

数字一样，只说明两个程序使用相同的虚拟地址。若页表分别映射到不同物理页，二者的读写就不会落在同一处。反过来，若内核有意映射到同一物理页，就能安排受控共享。因此，页表提供的是**内核控制映射与权限的能力**，并不要求所有进程永远不共享任何内存。

进程状态也远不止用户内存。读 `struct proc` 时，可按以下问题给字段归位：

| 问题 | 相关字段 | 它记录什么 |
|---|---|---|
| 它能看到哪些内存？ | `pagetable`、`sz` | 用户地址空间与大小 |
| 它能否被调度？ | `state` | 可运行、运行中、睡眠、僵尸等状态 |
| 进入内核后在哪里运行？ | `kstack` | 独立且受保护的内核栈 |
| 返回用户态需要恢复什么？ | `trapframe` | 用户寄存器及用户 PC 等 |
| 内核线程切换到哪里继续？ | `context` | 内核上下文切换所保存的状态 |
| 它打开了什么、身处哪里？ | `ofile`、`cwd` | 文件描述符与当前目录 |

不要把 `context` 和 `trapframe` 当同一份保存区：前者服务于内核线程切换，后者服务于用户／内核转换。想检验这一区别，可以把读空管道的进程暂停，再问[调度器和用户各等着哪个 sp](#/c/mit-6.s081-2020/lec/lec03?v=materials&section=sleep-resume)。回看 [33:00 课堂上的两张页表](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t1980)。

**教材补足的内容：** 课堂没有系统展开两个栈、线程阻塞、`struct proc` 各状态以及完整地址布局；这些见课程资料 §2.5。图顶的 `MAXVA` 是上界，源码中等于 $2^{38}$，不是最大范围内地址 $2^{38}-1$。

## 4. 宏内核与微内核：移动的是保护边界

比较两种组织，不要只比较代码量。

<form class="rag-reel" id="server-route" tabindex="-1" aria-labelledby="server-route-title">
<div class="rag-toolbar">
<strong id="server-route-title">把文件系统搬出内核，请求多走了哪一段？</strong>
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
<figure class="diagram" id="server-route-full" title="全图 · 同一项服务，两种组织方式"><img src="assets/diagrams/server-route.svg" width="480" height="360" alt="实线画微内核的一次请求和回复。两个用户进程之间也有地址空间边界；在 xv6 中，文件系统本来就是内核代码。" /></figure>
<p><strong>同一项服务，两种组织方式</strong>实线画微内核的一次请求和回复。两个用户进程之间也有地址空间边界；在 xv6 中，文件系统本来就是内核代码。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="server-route-1" title="1 / 4　先看 xv6 的组织"><img src="assets/diagrams/server-route-1.svg" width="480" height="360" alt="应用请求读文件，内核内部可以直接调用文件系统模块。这里的函数调用不再跨一个独立的进程地址空间。" /></figure>
<p><strong>先看 xv6 的组织</strong>应用请求读文件，内核内部可以直接调用文件系统模块。这里的函数调用不再跨一个独立的进程地址空间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="server-route-2" title="2 / 4　改变服务的位置"><img src="assets/diagrams/server-route-2.svg" width="480" height="360" alt="把文件服务放入独立用户进程。它不能依靠内核内部的普通指针直接读写其他模块的私有状态。" /></figure>
<p><strong>改变服务的位置</strong>把文件服务放入独立用户进程。它不能依靠内核内部的普通指针直接读写其他模块的私有状态。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="server-route-3" title="3 / 4　转交请求"><img src="assets/diagrams/server-route-3.svg" width="480" height="360" alt="应用向微内核提交消息，内核把请求送到服务器。具体传递副本、句柄还是授权的共享页，取决于 IPC 设计。" /></figure>
<p><strong>转交请求</strong>应用向微内核提交消息，内核把请求送到服务器。具体传递副本、句柄还是授权的共享页，取决于 IPC 设计。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="server-route-4" title="4 / 4　走回来的路"><img src="assets/diagrams/server-route-4.svg" width="480" height="360" alt="服务器经内核送回结果。多了一条通信路径，但仅凭图无法计算耗时倍数，也不能保证服务器失败时客户端仍能工作。" /></figure>
<p><strong>走回来的路</strong>服务器经内核送回结果。多了一条通信路径，但仅凭图无法计算耗时倍数，也不能保证服务器失败时客户端仍能工作。</p>
</div>
</div>
</form>

| 观察角度 | 宏内核 | 微内核 |
|---|---|---|
| 文件服务等放在哪里 | 内核地址空间中的模块 | 可作为独立用户态服务器 |
| 服务怎样合作 | 内部调用、共享结构较直接 | 通过 IPC 等机制跨保护域 |
| 错误传播范围 | 内核模块间没有用户／内核式隔离 | 服务与内核之间有保护边界 |
| 典型设计难点 | 复杂内部交互与较大的可信代码面 | 通信成本、数据共享与整合方式 |

课堂的“进入内核—到服务器—再经内核回复”用来说明额外通信路径，并不是所有微内核每次操作都固定多一倍开销的定律。性能取决于具体 IPC、缓存、批处理和应用负载等实现选择；本讲只建立权衡框架。

xv6 代码很少，但仍属于宏内核，因为关键服务共享内核权限和内部执行环境。**小内核不必然是微内核；有用户态程序也不意味着系统就是微内核。**

一个判别问题：如果文件服务器有错，能破坏谁的数据？回答要随目标变化。独立地址空间能挡住对内核内存的直接越界写；但若我们关心的是用户文件内容是否正确，持有写盘能力的服务仍可能是必须信赖的部分。对照 [45:00 可信计算基](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t2700)、[51:00 用户态文件服务器](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t3060) 与[教材图 2.1 及 §2.7](#/c/mit-6.s081-2020/lec/lec03?v=materials)。

## 5. 启动路线：第一个进程不可能再由现成 shell 创建

平时说“shell 通过 fork/exec 启动程序”，还留下一个问题：第一份 shell 谁来启动？把启动过程分成“建立机制”和“开始利用机制”，就不会绕圈。

<form class="rag-reel" id="first-image" tabindex="-1" aria-labelledby="first-image-title">
<div class="rag-toolbar">
<strong id="first-image-title">没有父进程，第一条用户指令从哪里来？</strong>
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
<figure class="diagram" id="first-image-full" title="全图 · 把特权级和进程数分开看"><img src="assets/diagrams/first-image.svg" width="480" height="360" alt="前三条轨道表示机器、监管者、用户模式。底部的 exec 和 fork 箭头只画进程关系，省去它们各自进出内核的往返。" /></figure>
<p><strong>把特权级和进程数分开看</strong>前三条轨道表示机器、监管者、用户模式。底部的 exec 和 fork 箭头只画进程关系，省去它们各自进出内核的往返。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="first-image-1" title="1 / 5　先有可信的初始栈"><img src="assets/diagrams/first-image-1.svg" width="480" height="360" alt="QEMU 把内核装到 0x80000000。_entry 按 hart 编号设置 sp，再调用 C 函数 start。此时还没有进程可供调度。" /></figure>
<p><strong>先有可信的初始栈</strong>QEMU 把内核装到 0x80000000。_entry 按 hart 编号设置 sp，再调用 C 函数 start。此时还没有进程可供调度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="first-image-2" title="2 / 5　人为构造一次返回"><img src="assets/diagrams/first-image-2.svg" width="480" height="360" alt="start 安排 mret 落到 S 模式的 main。主核初始化各子系统，userinit 把第一份用户映像准备成 RUNNABLE。" /></figure>
<p><strong>人为构造一次返回</strong>start 安排 mret 落到 S 模式的 main。主核初始化各子系统，userinit 把第一份用户映像准备成 RUNNABLE。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="first-image-3" title="3 / 5　先恢复内核现场，再进入 U"><img src="assets/diagrams/first-image-3.svg" width="480" height="360" alt="调度器切到新进程，从 forkret 经用户返回路径执行 sret。最初用户程序是一页内的 initcode，第一条指令在用户 VA 0。" /></figure>
<p><strong>先恢复内核现场，再进入 U</strong>调度器切到新进程，从 forkret 经用户返回路径执行 sret。最初用户程序是一页内的 initcode，第一条指令在用户 VA 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="first-image-4" title="4 / 5　第一次 exec 没有新建进程"><img src="assets/diagrams/first-image-4.svg" width="480" height="360" alt="initcode 通过 ecall 请求加载 /init。成功时它不再执行原映像中的后继指令，PID 仍为 1。" /></figure>
<p><strong>第一次 exec 没有新建进程</strong>initcode 通过 ecall 请求加载 /init。成功时它不再执行原映像中的后继指令，PID 仍为 1。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="first-image-5" title="5 / 5　此后才有父子两条线"><img src="assets/diagrams/first-image-5.svg" width="480" height="360" alt="init 打开控制台并复制描述符，fork 出子进程。子进程 exec 成 sh，父进程留在等待与回收循环。" /></figure>
<p><strong>此后才有父子两条线</strong>init 打开控制台并复制描述符，fork 出子进程。子进程 exec 成 sh，父进程留在等待与回收循环。</p>
</div>
</div>
</form>

### 在调试器里怎样认出这条路径

[57:00 反汇编](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t3420)与 [60:00 QEMU 启动命令](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t3600)配套看。`Makefile` 用 `objdump -S` 生成当前构建的 `kernel.asm`；`-machine virt -bios none -kernel … -m 128M` 选择模拟平台、启动方式、内核文件和 RAM。`kernel.ld` 把起点放到 `0x80000000`。课堂中 GDB 停在读取 hart 编号的指令附近；那是断点落点，不是链接起点改了。多核时先算[每个 hart 的初始栈顶](#/c/mit-6.s081-2020/lec/lec03?v=materials&section=hart-stacks)。

| 阶段 | 关键位置 | 建立或使用的条件 |
|---|---|---|
| 进入内核映像 | `entry.S: _entry` | 为每个 hart 选好初始栈，才能调用 C |
| 早期机器配置 | `start.c: start` | 设置模式转换目标、定时器等，再进入 S 模式 |
| 建立各子系统 | `main.c: main` | 控制台、分配器、页表、进程表、陷阱与设备等 |
| 准备第一个进程 | `proc.c: userinit` | 分配进程，把内置 initcode 放入用户内存，准备用户 PC/栈 |
| 首次进入用户执行 | 调度与返回用户路径 | 先前准备好的进程开始执行 |
| 第一个用户请求 | `user/initcode.S` | 请求 `exec("/init", argv)`，调用号 7 |
| 建立正常使用环境 | `user/init.c` | 准备 0/1/2，fork/exec shell |

`userinit()` **准备**了可运行的进程，不是一个普通 C 函数调用就直接进入用户程序。它把最初用户 PC 设为 0，用户栈顶设为一页的上端，并把状态改为 `RUNNABLE`；真正开始用户执行还经过后续的调度与返回路径。

同理，`initcode → exec /init` 是同一个进程换程序，不是 exec 再创建一个进程。随后 init 用 fork 创建子进程，那个子进程才 exec shell。这与第 1 讲 fork 和 exec 的语义完全一致。

### 为什么在 syscall 看到 7 还不能宣布启动成功？

| 观察点 | 能支持的判断 | 还欠哪一步 |
|---|---|---|
| `p->trapframe->a7 == 7` | 请求 `exec` | `a0` 是用户指针，尚未读出路径 |
| `sys_exec` 成功取出 `path`，值为 `/init` | 请求的对象确实是 `/init` | 还要读取参数、装入 ELF 并构造新栈 |
| `exec.c` 提交新页表、写新 `epc/sp` | 目标映像替换成功 | 还得返回用户执行，init 再启动子进程 |
| 看到 `init: starting sh` | init 已经能向控制台打印 | `user/init.c:27–34` 先打印，再 fork 和 exec；这行字不是 shell 提示符 |

回看 [66:00 连接 GDB](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t3960)、[69:00 _entry 与 main](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t4140)、[72:00 userinit 和 initcode](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t4320)、[75:00 从调用号追到路径](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t4500)、[78:00 shell 出现](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t4680)。教材 §2.8 的固定断点只对应某个构建，不能拿它替代当前反汇编。

## 6. 怎样读本讲指定源码

先读短文件，再借定义找到大文件中对应的局部，不必第一次就逐行理解调度和 ELF 装载。

1. `kernel/entry.S`、`kernel/main.c`：分别识别最初栈设置与初始化清单；遇到模式转换再看 `start.c`。
2. `kernel/proc.h`：给进程状态分类；注意用户地址、内核地址与保存的寄存器分别是什么。
3. `kernel/defs.h`：把它当模块间函数声明的目录。声明存在，不等于函数都能从用户程序直接调用。
4. `kernel/proc.c`：重点定位 `allocproc`、`userinit`。前者准备进程所需的内核状态，后者为第一个用户进程补上特定映像与初始寄存器值。
5. `user/initcode.S`、`user/init.c`：对照极小的启动程序和正常用户程序，解释控制权为什么先返回内核，再进入 init。
6. `kernel/exec.c`：先找“准备新映像”和“提交替换”两个阶段，再问出错时为什么还能保留旧进程。ELF、页表分配和参数栈细节留给后续阅读。

**指定阅读与课堂的边界：** 本讲课表要求阅读上述文件，并略读 `proc.c`、`exec.c`；课堂主要演示启动和系统调用分派，没有逐项讲完整个进程实现，也没有完整推导 exec 装载。教材 §2.4 的 27 项文件清单、§2.5 的双栈和地址空间、§2.8 的习题都在课程资料中完整保留。

官方提纲还列出用强类型语言实现另一类隔离的旁注，但本次字幕没有相应展开，因而不把它补写进课堂时间轴。

## 7. 自测：能否从机制推断结果？

<details><summary>应用完全不发起系统调用，内核还有机会运行吗？</summary>

有。定时器中断不需要应用合作。内核先设置中断机制，时间到后重新取得控制权，再决定是否切换进程。系统调用只是进入内核的一种原因。

</details>

<details><summary>只要用户不能执行特权指令，是否就不需要页表？</summary>

不能由此前提推出内存隔离。普通加载、存储也是用户合法执行的指令；还必须限制它们能访问的地址及权限。特权机制还需保护页表的配置权。

</details>

<details><summary>用户把 a7 设置成某个内核地址，能跳到那个函数吗？</summary>

不能。xv6 把它解释为系统调用号并检查范围，通过自己的表选择处理函数；`ecall` 的硬件入口仍由内核设定。编号不是内核代码指针。

</details>

<details><summary>为什么不能沿用可能已被应用破坏的用户栈执行内核？</summary>

内核需要可靠的执行环境，不能依赖用户栈的内容正确、容量充足或地址有效。独立且受保护的内核栈使内核仍能处理出错应用，见课程资料 §2.5。

</details>

<details><summary>syscall() 打印 num = 7，是否已证明它调用了 /init？</summary>

没有。7 只说明请求的是 exec。要确定加载对象，还需检查用户传入的路径参数；课堂继续进入 `sys_exec` 并查看 `path`，才确认 `/init`。后续同样的调用号还可用来 exec shell。

</details>

<details><summary>宏内核中的文件系统有 bug，与微内核中的文件服务器有 bug，为什么影响可能不同？</summary>

前者在内核权限和地址空间内运行，错误可能直接破坏其他内核状态。后者若正确受限为独立进程，硬件保护可以限制直接内存破坏的范围。但服务器失败仍可能使依赖它的服务不可用，微内核并非保证所有故障都没有影响。

</details>

<details><summary>看到 userinit 把 epc 设为 0，是否说明内核接下来跳到物理地址 0？</summary>

不是。这里准备的是第一个用户程序的虚拟 PC，结合该进程的用户页表解释。用户虚拟地址 0 与内核加载物理地址 `0x80000000` 属于不同语境。

</details>

<details><summary>关掉第二颗核，A 被时间中断打断后又继续跑，能断定中断机制坏了吗？</summary>

不能。观察 `devintr` 是否返回 2、`yield` 是否把 A 置回 `RUNNABLE`，再看 B 是否真的就绪。只有第一段决定能否抢占，后一段才决定谁运行。

</details>

<details><summary>看到 init: starting sh 后立即报错，应先怀疑 userinit 还是后面的 fork/exec？</summary>

前面的 initcode 和 `/init` 已经运行到打印点，先分辨 `fork` 的返回值、父子分支及子进程 `exec("sh", argv)` 是否失败。不要把早于 fork 的打印当成 sh 已运行的证据。

</details>

## 引用与校对边界

- 课堂：Frans Kaashoek，MIT 6.S081 Fall 2020 LEC 3，课表日期 2020-09-14；视频 ID `o44d---Dk4o`，80:47。课堂定位依据英文自动字幕与译稿窗口；未逐句听音。课堂截图与问答只在中文译稿展开。
- 官方资料：[提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-os.txt)、[板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-os-boards.pdf)，课程网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。板书用于核对，不在本页重复转载。
- 指定教材：Russ Cox、Frans Kaashoek、Robert Morris，[*xv6* rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31，第 2 章，MIT 许可；全文中译及许可在课程资料。
- 源码：`mit-pdos/xv6-riscv`，固定快照 `e23d53f27f6e187732a92a2b4705639d1c260f05`。它用于核实符号、调用号、寄存器和启动次序，不宣称为录课工作树。这里的源码路径均相对于[该提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，并非实验起点。
- 本页的反例表、符号化推导、自测和 SVG 为编者提炼；启动代码、trap 机制及 exec 的完整实现不在本页复制。未运行 GDB 习题或 syscall 实验。
