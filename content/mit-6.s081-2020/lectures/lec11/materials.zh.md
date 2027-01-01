---
source: Russ Cox、Frans Kaashoek、Robert Morris，xv6 book rev1（2020-08-31），第 7 章导言及 §7.1–7.4，印刷页 67–71
license: 教材 MIT 许可；原始版权声明与许可全文附于页底
status: 指定范围逐节中文翻译；已核对 PDF 原页与图 7.1；第 71 页止于 §7.5 标题前
---

# 第 11 讲 · 调度的机制

[2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)要求读到 **§7.4 为止**，并读 `kernel/proc.c` 与 `kernel/swtch.S`。图 7.1 只画出一颗核，读者容易漏掉三件事：每个调度器的栈从哪里开始、`sched` 为何要在切换后恢复一个局部值、`tp` 到底是用户寄存器还是核号。下面的“编者精读”分别用地址、时序、偏移复算；原书段落按原节序保留。课堂 `spin` 与调试时的预测方法另见[第 11 讲笔记](#/c/mit-6.s081-2020/lec/lec11?v=notes)。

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

## 第 7 章导言：调度

操作系统通常要运行比计算机 CPU 数量更多的进程，因此需要一种安排，让进程分时共享 CPU。理想情况下，这种共享对用户进程应当是透明的。常用办法是把多个进程复用到硬件 CPU 上，为每个进程制造拥有自己的一颗虚拟 CPU 的假象。本章解释 xv6 如何实现这种复用。

## §7.1 多路复用

xv6 在两种情况下把一个 CPU 从一个进程切到另一个进程。第一种通过 sleep 与 wakeup 机制发生：进程在等待设备或管道 I/O 完成、等待子进程退出，或者执行 sleep 系统调用时，系统会切换进程。第二种是周期性地强制切换，以应对长时间计算、一直不睡眠的进程。这种复用使每个进程看起来拥有自己的 CPU，正如内存分配器和硬件页表使每个进程看起来拥有自己的内存一样。

实现复用面临若干难点：

1. **怎样从一个进程切换到另一个进程？** 上下文切换的想法很简单，但其实现是 xv6 中最难看懂的代码之一。
2. **怎样透明地强制切换？** xv6 使用标准方法，以定时器中断驱动上下文切换。
3. **多个 CPU 可能同时进行进程切换。** 必须制定锁的使用规则，避免竞态。
4. **进程退出后需要释放内存等资源。** 它不能独自完成所有释放工作，例如，仍在使用自己的内核栈时，就不能把这条栈释放掉。
5. **多核机器的每个核必须记住当前执行的是哪个进程。** 这样，系统调用才能作用于正确的每进程内核状态。
6. **等待事件与唤醒也需要协调。** sleep 允许进程让出 CPU、睡眠等待事件；wakeup 允许另一个进程唤醒它。必须防止竞态导致唤醒通知丢失。

xv6 尝试用尽可能简单的办法解决这些问题，但最后的代码仍然相当微妙。

## §7.2 代码：上下文切换

![教材原图 7.1：从 shell 经 scheduler 切换到 cat](assets/book-fig-7-1.png)

**图 7.1，教材印刷页 68 原图。** 从一个用户进程切到另一个用户进程。图中假设 xv6 只运行一个 CPU，因此也只有一个调度器线程。`user space` / `kernel space` 分别是用户空间 / 内核空间；`kstack` 是内核栈；`save` / `restore` 表示保存 / 恢复用户状态；两处 `swtch` 分别连接进程内核线程与 scheduler。红线表示用户与内核边界。

图 7.1 概括了这次切换的步骤：先通过系统调用或中断，从用户态进入旧进程的内核线程；再上下文切换到当前 CPU 的调度器线程；接着上下文切换到新进程的内核线程；最后通过 trap 返回，进入新进程的用户态。

xv6 为每个 CPU 的调度器安排专用线程，也就是专用的寄存器保存区和栈。调度器不能安全地一直使用旧进程的内核栈：其他核可能唤醒并运行旧进程，两个核同时使用一条栈将造成灾难。本节分析进程内核线程与调度器线程之间的切换机制。

切换线程包含保存旧线程的 CPU 寄存器，以及恢复新线程以前保存的寄存器。恢复栈指针与执行位置，使 CPU 改用另一条栈、执行另一段代码。

`swtch` 函数负责内核线程切换中的保存和恢复。它并不直接理解线程；它只保存、恢复一组称作 **context（上下文）** 的寄存器。进程需要让出 CPU 时，其内核线程调用 `swtch`，保存自身 context，恢复调度器的 context。

每份 context 是一个 `struct context`，定义在 `kernel/proc.h`，嵌在进程的 `struct proc` 或 CPU 的 `struct cpu` 中。`swtch` 有两个参数：`struct context *old` 和 `struct context *new`。它把当前寄存器存入 old，从 new 加载寄存器，然后返回。

现在跟踪一个进程经 swtch 进入调度器。第 4 章已介绍，中断处理末尾的一条可能路径是 `usertrap` 调用 `yield`；yield 调用 `sched`，sched 再调用 swtch。当前 context 保存到 `p->context`，然后切换到 CPU 之前保存的 scheduler context。

> **编者校对：** rev1 这一段及随后多处把每 CPU 的调度器 context 写作 `cpu->scheduler`；本课程固定源码的实际字段为 `cpu->context`，课堂也用 `c->context` / `cpus[0].context`。这是教材字段名与对应源码的差异，不另造一个 scheduler 字段。

`swtch` 在 `kernel/swtch.S` 中实现，只显式保存这次函数边界所需的寄存器。需要跨调用保留的 caller-saved 寄存器值，由调用它的 C 代码按需保存在栈上。汇编知道各个寄存器字段在 `struct context` 中的偏移。

它不保存当前 PC，而是保存 `ra`，也就是调用 swtch 时设置的返回地址。随后，swtch 从新 context 恢复寄存器；这些值通常由以前某次 swtch 保存。执行返回指令时，它跳转到恢复出来的 `ra`，也就是新线程先前调用 swtch 之后应继续执行的位置；使用的也已经是新线程的栈。

在这个例子中，sched 调用 swtch，切到每 CPU 的调度器 context。那份 context 是 scheduler 以前调用 swtch 时保存的。因此，我们所跟踪的这次 swtch 返回时，进入的不是 sched，而是 scheduler；栈指针也已指向当前 CPU 的调度器栈。

> **编者校对：** 原书把这一组简写为 callee-saved registers。准确的保存清单是 `ra`、`sp`、`s0–s11`，共 14 个；`ra` 在普通 ABI 分类中并非 callee-saved，但这里必须保存它，作为恢复执行的返回位置。

### 编者精读 · 同为 kstack，图 7.1 的中间一列有何不同？

看 p.68 的三条栈。若把左、右两条都理解为进程私有，中间那条就不能也属于“当前进程”：扫描时可能没有当前进程。换成两核后，不能把图上所有元素机械复制两套；增加的是一套调度器执行状态，已有的每个进程仍各有自己的内核栈。

<form class="rag-reel" id="two-stack-maps" tabindex="-1" aria-labelledby="two-stack-maps-title">
<div class="rag-toolbar">
<strong id="two-stack-maps-title">图 7.1 的三个 kstack，分别从哪里来？</strong>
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
<figure class="diagram" id="two-stack-maps-full" title="全图 · 两套编号决定两种栈"><img src="assets/diagrams/two-stack-maps.svg" width="520" height="396" alt="同画两核启动栈和两个进程栈槽位。上下不是连续地址；虚线表示一次切换可能选择的目标，不表示内存复制。" /></figure>
<p><strong>两套编号决定两种栈</strong>同画两核启动栈和两个进程栈槽位。上下不是连续地址；虚线表示一次切换可能选择的目标，不表示内存复制。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-stack-maps-1" title="1 / 4　按实际汇编算核 0"><img src="assets/diagrams/two-stack-maps-1.svg" width="520" height="396" alt="entry.S 先取 hart ID，再加一、乘 4096。核 0 的 sp 从第一段末端开始；第一次压栈向左进入本段。" /></figure>
<p><strong>按实际汇编算核 0</strong>entry.S 先取 hart ID，再加一、乘 4096。核 0 的 sp 从第一段末端开始；第一次压栈向左进入本段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-stack-maps-2" title="2 / 4　再算核 1"><img src="assets/diagrams/two-stack-maps-2.svg" width="520" height="396" alt="第二段的起点恰是第一段终点。核 1 从 B + 8192 向低地址使用第二段，而不是同核 0 共用第一段。" /></figure>
<p><strong>再算核 1</strong>第二段的起点恰是第一段终点。核 1 从 B + 8192 向低地址使用第二段，而不是同核 0 共用第一段。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-stack-maps-3" title="3 / 4　进程另有高地址栈"><img src="assets/diagrams/two-stack-maps-3.svg" width="520" height="396" alt="procinit 按进程表下标分配并映射页，内核栈之间留出不映射的保护页。槽 0 不等于 PID 0。" /></figure>
<p><strong>进程另有高地址栈</strong>procinit 按进程表下标分配并映射页，内核栈之间留出不映射的保护页。槽 0 不等于 PID 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-stack-maps-4" title="4 / 4　同一核可换用两套栈"><img src="assets/diagrams/two-stack-maps-4.svg" width="520" height="396" alt="调度器恢复槽 0 的进程时加载其 context.sp。上下两条内存带都留在原处，旧栈可以等下一次恢复。" /></figure>
<p><strong>同一核可换用两套栈</strong>调度器恢复槽 0 的进程时加载其 context.sp。上下两条内存带都留在原处，旧栈可以等下一次恢复。</p>
</div>
</div>
</form>

**先算中间那条。** [entry.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/entry.S) 的概括注释略掉了一个细节。实际指令 `csrr a1, mhartid` 后还有 `addi a1, a1, 1`。因此对编号 h，初始栈指针是 `B + 4096 × (h + 1)`，其中 B 是 [start.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/start.c#L10-L17) 中 `stack0` 数组的起始地址。相邻两核的栈区首尾相接，向低地址增长。这个式子算**启动栈顶**，不是任何一次 `swtch` 时 `sp` 必然等于的常数；`main` 和 `scheduler` 已经可以在里面留下帧。

**再算左右两条。** [procinit](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L23-L45) 在启动时为每个进程表槽分配一页，按 [memlayout.h](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/memlayout.h#L52-L69) 的 `KSTACK` 映射到高地址。令 `T = TRAMPOLINE`、页长 `G = 4096`，槽 i 的栈页基址为 `T − 2(i+1)G`，初次运行的 `context.sp` 是该基址再加 G。槽 0 的栈为 `[T−2G, T−G)`，槽 1 的栈为 `[T−4G, T−3G)`。两栈之间的 `[T−3G, T−2G)` 没映射，可让槽 0 栈向下越界时尽早触发故障。**i 是数组下标，不是 PID。**

p.67 的“不能释放正在使用的栈”解释的是一般约束，不能从这句话推断这个具体版本每次退出都把栈页交还给分配器。对照 [freeproc](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L131-L154)：回收的是 trapframe、用户页表等并重置槽位；开机建立的内核栈映射留给该槽以后复用。

### 编者精读 · 把结构偏移和指令一一配对

| 保存内容 | `struct context` 字节偏移 | 保存、恢复时的基址 |
|---|---:|---|
| `ra` | 0 | `sd` 用 `a0`；`ld` 用 `a1` |
| `sp` | 8 | 同上 |
| `s0`、`s1` | 16、24 | 同上 |
| `s2` 至 `s11` | 32 至 104，步长 8 | 同上 |

偏移来自 [proc.h](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.h#L1-L30) 与 [swtch.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/swtch.S)，不是从教材示意图里量出来的。一份 `context` 的 14 个字段连续；栈页却在别处。`sd sp, 8(a0)` 保存的只是一个地址。[课堂 60:00 起](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3600)正是在改用 `stack0` 的地址后看到另一条调用链。

<details><summary>如果有两颗核、三个进程，图 7.1 意义下能有几条调度器栈、几条进程内核栈？</summary>

两条调度器栈，三个进程各使用自己的一条内核栈，共五条相关栈，同一时刻只有两颗核能在其上执行。这不等于启动时只预分配三条进程栈；`procinit` 遍历整个进程表。也没有把三条用户栈计入内核栈数。

</details>

## §7.3 代码：调度

上一节分析了 swtch 的底层细节。现在把它当作已经具备的工具，来看一个进程的内核线程怎样经过调度器，切到另一个进程。每个 CPU 的调度器都是一个特殊线程，运行 `scheduler` 函数，由它选择接下来执行哪个进程。

一个进程如果想让出 CPU，必须获取自己的进程锁 `p->lock`，释放其他所有已持有的锁，更新 `p->state`，然后调用 `sched`。`yield` 遵守这套约定，后面要研究的 `sleep` 和 `exit` 也是如此。

`sched` 会检查上述条件，也会检查一个随之而来的要求：既然当前持有自旋锁，中断应当已经关闭。最后，它调用 swtch，把当前 context 保存到 `p->context`，恢复调度器 context。swtch 在 scheduler 的栈上返回，好像 scheduler 先前的 swtch 调用刚刚结束一样。调度器继续其 for 循环，找到可运行进程并切换过去，这个循环不断重复。

### 跨 swtch 持有进程锁

xv6 在整个 swtch 调用期间持有 `p->lock`：调用方必须已经取得锁，切换后的代码接过对锁的控制权。这个约定不常见。通常由取得锁的同一个线程释放锁，更容易推理正确性；上下文切换却必须打破这种常规。

原因是 `p->lock` 保护进程 state 与 context 的一些**不变量**，而 swtch 执行过程中，这些不变量暂时不成立。如果没有跨 swtch 持锁，yield 刚把状态设为 `RUNNABLE`、却还没有停止使用自己的内核栈时，另一颗 CPU 就可能决定运行它，导致两个 CPU 同时使用同一条栈。

普通内核线程总是在 sched 中让出 CPU，总是切到 scheduler 的同一个位置；scheduler 又几乎总是切回一个先前调用过 sched 的内核线程。所以，如果打印切换位置的源码行号，在教材所对应的源码中会交替看到 `kernel/proc.c:475` 与 `kernel/proc.c:509`，不断重复。以这种固定方式互相让出执行权的过程，有时称作 **coroutines（协程）**；在这里 sched 和 scheduler 就互为协程。

有一个例外：新进程第一次被调度时，scheduler 的 swtch 不会进入 sched，而会进入 `forkret`。forkret 的存在是为了释放 `p->lock`；否则新进程本来可以直接从 `usertrapret` 开始。

### 调度循环与状态不变量

scheduler 的循环很简单：寻找一个可运行进程，运行它直到它让出 CPU，再重复。它遍历进程表，寻找 `p->state == RUNNABLE` 的项。找到后设置每 CPU 的当前进程指针 `c->proc`，把进程标为 `RUNNING`，然后调用 swtch 启动它。

一种理解调度代码的方法，是把它看作维护每进程的一组不变量，并在不变量尚未成立时持有进程锁：

- **如果进程处于对外可见的 RUNNING 状态，** 定时器中断调用 yield 时必须能安全地把它切走。这要求 CPU 寄存器里确实是该进程的运行值，而不是尚未完成恢复的混合状态；`c->proc` 也必须指向该进程。
- **如果进程处于对外可见的 RUNNABLE 状态，** 空闲 CPU 的 scheduler 必须能安全地开始运行它。这要求 `p->context` 已保存其寄存器，没有 CPU 正在使用它的内核栈，也没有 CPU 的 `c->proc` 仍指向它。

注意，持有 `p->lock` 的内部过渡阶段，这些性质往往暂时不成立。

维护这些不变量，就是 xv6 经常在一个线程里获取进程锁、在另一个线程里释放它的原因。例如，yield 开始把运行中的进程转为 `RUNNABLE` 后，必须继续持锁，直到所有不变量恢复。最早的正确解锁位置，是 scheduler 已在自己的栈上运行、且清除了 `c->proc` 之后。

反方向也一样：scheduler 开始把一个 `RUNNABLE` 进程转成 `RUNNING` 后，必须等目标内核线程完全恢复运行，才可释放锁；例如恢复后回到 yield，由 yield 完成释放。

### 同一把锁还保护什么？

`p->lock` 也用于 exit 与 wait 的协调、防止唤醒丢失的机制，以及进程退出与其他进程读写其状态之间的竞态。例如，其他进程可能检查目标 PID 并设置 `p->killed`。值得思考：能否把进程锁的不同职责拆开，以改善清晰度，甚至提升性能？

> **编者校对：** rev1 在最后一个例子中写成“exit 系统调用查看 `p->pid` 并设置 `p->killed`”；它所指的 `kernel/proc.c:611` 实际对应 `kill` 的实现。这是原书文字错误。这里按真实操作说明，不将这个动作归给 exit。

### 编者精读 · `sched` 到底验证了哪些前提？

p.69 写“释放其他锁”，读时要结合 [sched、sleep](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L490-L576) 的具体契约：此处谈的是妨碍调度的其他**自旋锁**，并非禁止一个持有外层睡眠锁的进程等待磁盘。后者内部的短自旋锁与外层资源所有权不是一件事，见[第 6 章 §6.7](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

| 固定代码的检查顺序 | 被拒绝的调用 | 单项检查不能证明什么 |
|---|---|---|
| `holding(&p->lock)` | 未持有当前进程锁就想交出栈 | 不能证明没有另拿别的锁 |
| `mycpu()->noff == 1` | 仍有额外的中断屏蔽嵌套 | 计数并非 CPU 持有的所有资源清单 |
| `p->state != RUNNING` | 未说明让出原因，仍标运行中 | 不能单独排除所有非法目标状态 |
| `intr_get() == 0` | 本核 S 级中断已开放 | 不表示别核也停了，或 M 定时器被关掉 |

p.70 把调度抽象成“状态和执行条件相符”。但**状态名里没有写出该线程从前能不能接收中断**。这正是 [sched 调用前后的局部变量](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L492-L511) 要保存的另一件事。

<form class="rag-reel" id="restore-intena" tabindex="-1" aria-labelledby="restore-intena-title">
<div class="rag-toolbar">
<strong id="restore-intena-title">读 sched 最后两行：为什么 swtch 回来还要赋值？</strong>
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
<figure class="diagram" id="restore-intena-full" title="全图 · 把保存值和 CPU 分开"><img src="assets/diagrams/restore-intena.svg" width="516" height="391" alt="示例中 P 从一次用户定时器 trap 内让出，后来在核 1 恢复。两列是先后发生的两段临界区，不是两核同时拥有 P。" /></figure>
<p><strong>把保存值和 CPU 分开</strong>示例中 P 从一次用户定时器 trap 内让出，后来在核 1 恢复。两列是先后发生的两段临界区，不是两核同时拥有 P。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="restore-intena-1" title="1 / 4　第一段临界区"><img src="assets/diagrams/restore-intena-1.svg" width="516" height="391" alt="陷入 S 模式时 SIE 已清零。P 在 yield 中首次 push_off，记录先前为关，故 noff 为 1、intena 为 0。" /></figure>
<p><strong>第一段临界区</strong>陷入 S 模式时 SIE 已清零。P 在 yield 中首次 push_off，记录先前为关，故 noff 为 1、intena 为 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="restore-intena-2" title="2 / 4　把旧值留给 P"><img src="assets/diagrams/restore-intena-2.svg" width="516" height="391" alt="sched 把 0 存进局部变量，并切回本核调度器。这个值按调用约定随 P 的内核执行状态保存，不限定必须存在某个栈槽。" /></figure>
<p><strong>把旧值留给 P</strong>sched 把 0 存进局部变量，并切回本核调度器。这个值按调用约定随 P 的内核执行状态保存，不限定必须存在某个栈槽。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="restore-intena-3" title="3 / 4　另一颗核准备运行 P"><img src="assets/diagrams/restore-intena-3.svg" width="516" height="391" alt="假设核 1 的调度器原先允许中断。它取得 P.lock 后，自己的 noff 为 1，intena 却是 1。这是调度器的旧状态。" /></figure>
<p><strong>另一颗核准备运行 P</strong>假设核 1 的调度器原先允许中断。它取得 P.lock 后，自己的 noff 为 1，intena 却是 1。这是调度器的旧状态。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="restore-intena-4" title="4 / 4　回到 P 的 sched"><img src="assets/diagrams/restore-intena-4.svg" width="516" height="391" alt="恢复后通过新的 mycpu 写回局部值 0。随后 yield 放锁，嵌套计数减为 0，仍不在这里提前开中断。" /></figure>
<p><strong>回到 P 的 sched</strong>恢复后通过新的 mycpu 写回局部值 0。随后 yield 放锁，嵌套计数减为 0，仍不在这里提前开中断。</p>
</div>
</div>
</form>

`noff` 描述此时这颗核位于几层 `push_off` 中，`intena` 记录最外层之前的中断状态。`sched` 跨调用保留的是后者：两边都只持一把进程锁，所以深度都为 1，但进入那一层之前的 SIE 可以不同。即使没有换核，同一颗核上的其他执行流也可能改掉 `c->intena`。恢复的是**线程所需的旧值**，使用的却必须是**当前 CPU 的存放位置**。这也是读下一节 `mycpu` 时很好的反例。[课堂 63:00 起](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3780)重点是交接栈和锁；本图为编者按固定源码继续推导。

<details><summary>若把最后一句改成写入旧 CPU 指针指向的 intena，为什么比漏写还糟？</summary>

迁移后，P 不能再把核 0 当作当前核。这样既没有把 P 原先的值送到核 1，又可能覆盖核 0 正为另一执行流维护的记录。`swtch` 返回后的 `mycpu()` 必须重新求值。

</details>

## §7.4 代码：mycpu 与 myproc

xv6 经常需要取得当前进程的 `struct proc` 指针。单处理器上可以用一个全局变量指向当前进程，但多核机器上不能这样做，因为每个核可能执行不同进程。解决办法是利用每个核有自己一组寄存器这一事实，让某个寄存器帮助查找每核信息。

xv6 为每个 CPU 维护 `struct cpu`。其中记录当前 CPU 上运行的进程（如果有）、该 CPU 调度器线程的保存寄存器，以及管理中断关闭所需的嵌套计数。

`mycpu` 返回当前 CPU 的 cpu 结构指针。RISC-V 给每个 CPU 一个 hart ID；xv6 保证内核态 `tp` 中保存当前核的 hart ID。mycpu 便可用 tp 作为下标，在 cpu 结构数组中找到正确的那一项。

维持这个约定需要几个步骤。CPU 启动初期仍处于机器态时，把 hart ID 写入 tp；返回用户空间前，`usertrapret` 保存内核需要的 tp 值，因为用户代码可以改写自己的 tp；再从用户态进入内核时，`uservec` 恢复保存的内核 tp。编译器不会把 tp 当成普通临时寄存器使用。如果 RISC-V 允许 supervisor 模式直接读取 hart ID，会更方便，但相应寄存器只能在机器态读取。

> **编者校对：** 原文称启动函数为 `mstart`，而固定 2020 源码中是 `kernel/start.c` 的 `start`。原文说 usertrapret 把 tp 保存在“trampoline page”，实际存放在每进程 `trapframe->kernel_hartid`；`trampoline.S` 的 uservec 从该字段加载 tp。trampoline 代码页与 trapframe 数据页不同。

`cpuid` 和 `mycpu` 的返回值有时效性：如果定时器中断使线程让出 CPU，之后它可能在另一颗 CPU 上恢复，那么先前取得的 CPU 编号或 cpu 指针就不再代表“当前 CPU”。因此，xv6 要求调用者关闭中断，并在用完返回的 cpu 结构后才能恢复中断。

`myproc` 返回正在当前 CPU 上运行的进程指针。它先关闭中断，调用 mycpu，从 cpu 结构中取出 `c->proc`，再恢复中断状态。与 mycpu 不同，myproc 返回的进程指针在恢复中断后仍可使用：即使调用进程以后迁移到另一颗 CPU，它还是同一个进程，`struct proc` 的地址不会因为这次迁移而改变。

> **编者校对：** 这里的“恢复中断”并非无条件打开。实现使用 `push_off` / `pop_off`，维护嵌套层次，并按进入前的状态决定是否重新允许中断。

### 编者精读 · 在 trampoline 上执行，不等于把数据存进 trampoline

[proc.h 的 trapframe 布局](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.h#L31-L80) 给出两处不同偏移。顺着 [trampoline.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/trampoline.S) 的 `uservec` 查：`csrrw` 后 `a0` 才指向 `TRAPFRAME`，而不是代码页。随后两次与 `tp` 相关的访存方向相反，**保存用户值在先，装入内核值在后**。

<form class="rag-reel" id="tp-slots" tabindex="-1" aria-labelledby="tp-slots-title">
<div class="rag-toolbar">
<strong id="tp-slots-title">同一份 trapframe 为什么保存两个 tp 值？</strong>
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
<figure class="diagram" id="tp-slots-full" title="全图 · 按偏移读，不按名字猜"><img src="assets/diagrams/tp-slots.svg" width="514" height="390" alt="用户程序的 tp 允许是任意 U，内核用 tp 快速找到本核。迁移以后要刷新的是偏移 32，不是把用户槽也改成新核号。" /></figure>
<p><strong>按偏移读，不按名字猜</strong>用户程序的 tp 允许是任意 U，内核用 tp 快速找到本核。迁移以后要刷新的是偏移 32，不是把用户槽也改成新核号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tp-slots-1" title="1 / 4　用户使用自己的 tp"><img src="assets/diagrams/tp-slots-1.svg" width="514" height="390" alt="上一轮返回用户态时，内核已在偏移 32 预留核号 0。用户现在可以把 tp 改成 U；内核不能把这个值直接当 hart ID。" /></figure>
<p><strong>用户使用自己的 tp</strong>上一轮返回用户态时，内核已在偏移 32 预留核号 0。用户现在可以把 tp 改成 U；内核不能把这个值直接当 hart ID。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tp-slots-2" title="2 / 4　进来先保存用户值"><img src="assets/diagrams/tp-slots-2.svg" width="514" height="390" alt="uservec 先把硬件 tp 写到偏移 64。若先加载核号，用户值就被覆盖了。" /></figure>
<p><strong>进来先保存用户值</strong>uservec 先把硬件 tp 写到偏移 64。若先加载核号，用户值就被覆盖了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tp-slots-3" title="3 / 4　再恢复内核身份"><img src="assets/diagrams/tp-slots-3.svg" width="514" height="390" alt="从偏移 32 取出 0 到 tp。此后内核能够经 mycpu 找到 cpus[0]。用户的 U 仍在另一格。" /></figure>
<p><strong>再恢复内核身份</strong>从偏移 32 取出 0 到 tp。此后内核能够经 mycpu 找到 cpus[0]。用户的 U 仍在另一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tp-slots-4" title="4 / 4　换核后准备下次再入"><img src="assets/diagrams/tp-slots-4.svg" width="514" height="390" alt="假设 P 已在核 1 恢复。usertrapret 把新的内核 tp 写到偏移 32，userret 将从偏移 64 恢复 U。" /></figure>
<p><strong>换核后准备下次再入</strong>假设 P 已在核 1 恢复。usertrapret 把新的内核 tp 写到偏移 32，userret 将从偏移 64 恢复 U。</p>
</div>
</div>
</form>

如果在用户态计数器 `U = 37`，而这一核的 hart ID 为 0，`sd tp, 64(a0)` 留下 37，`ld tp, 32(a0)` 取回 0。假设后来进程在核 1 返回用户态，[usertrapret](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/trap.c#L89-L128) 应更新 `kernel_hartid` 为 1，`userret` 从偏移 64 还给用户的仍是 37。**核身份要刷新，用户寄存器要保留。** 这个例子只要求用户能用自己的 `tp`，并不要求它真被用作计数器。

若被打断的本来就是内核，走的是 [kernelvec.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/kernelvec.S#L10-L86) 的另一条路径。这里把当时 `tp` 写到 `24(sp)`，但不执行相应的旧值恢复；它既不使用 `64(a0)` 的用户槽，也不能在跨核恢复后用旧核号覆盖新核号。三个偏移必须连同**结构类型与基址**一起读。

## 后续阅读

调度解释的是执行流怎样暂停、接续；怎样等待条件、怎样保证通知不会丢失，是下一部分的主题。第 71 页从 §7.5 开始的 sleep/wakeup，以及 §7.6–7.10，统一见[第 13 讲课程资料](#/c/mit-6.s081-2020/lec/lec13?v=materials)。本页止于 §7.4，不重复后续小节。

## 来源、图像与许可

- **B1：** Russ Cox、Frans Kaashoek、Robert Morris，[*xv6: a simple, Unix-like teaching operating system*，rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31，第 7 章导言、§7.1–7.4，印刷页与 PDF 页序均为 67–71。以上逐节翻译指定范围；原文代码定位以函数为主，少量保留的行号属于该版本。
- **图 7.1：** 从同一 PDF 第 68 页裁取，原页和裁图均已查看；本范围没有另一张独立表格。英文标签已在图注解释。
- **源码核对：**[固定提交 e23d53f27f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，仅作 2020 参考快照；不声称就是录课工作树或实验分支。教材字段名、锁交接和启动入口的差异已显式说明。
- 编者页地址、字段偏移和迁核例均据上列快照推演；未启动系统、未复现单步调试，原图之外的分步图均为自绘。
- 官方 `l-threads.txt` 是课堂提纲，未在本页重新翻译。课堂演示与问答见[中文译稿](#/c/mit-6.s081-2020/lec/lec11?v=draft)。

<details><summary>教材 MIT 许可：原始版权声明与许可全文</summary>

许可来自[教材官方仓库 LICENSE](https://github.com/mit-pdos/xv6-riscv-book/blob/xv6-riscv/LICENSE)，课程已保存其文本。版权年份照保存的许可保留；并不意味着教材版本换成 2024 年，也不把该许可延伸到视频。

```text
The xv6 book sources are:

Copyright (c) 2006-2024 Russ Cox, Frans Kaashoek, and Robert Morris,
                        Massachusetts Institute of Technology

Permission is hereby granted, free of charge, to any person obtaining a copy of
this source and associated documentation files (the "Book"), to deal in the Book
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Book,
and to permit persons to whom the Book is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Book.

THE BOOK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE BOOK OR THE USE OR OTHER DEALINGS IN THE BOOK.
```

</details>
