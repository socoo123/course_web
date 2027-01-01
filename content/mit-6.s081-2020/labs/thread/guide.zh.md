---
source: MIT 6.S081 Fall 2020 thread 原页与同名分支 023d4a1；grade-lab-thread
license: 编者推导、自绘动画与排错示例；课程网页 CC BY 3.0 US，xv6 代码 MIT 许可
status: 已静态核对起始文件及评分脚本；未运行实验，不含可提交的实现或问答
---

# 多线程实验指导

**A 最先打印 `started`，C 却先打印 0。两行都对吗？** 在 xv6 里，这是用户级调度次序的线索。换到宿主机，若两个线程各报丢了 16,579 个键，把这两个数相加就错了。再换成屏障，一个线程已经跑进下一轮，也未必是同步失败。先找出每段输出是谁、在什么时刻打印的。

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

## 1. 先划清两种线程模型

| 任务 | 在哪里运行 | 谁负责线程调度 | 主要约束 |
|---|---|---|---|
| uthread | xv6 用户程序 | 用户级线程库选择并切换 | 独立栈、寄存器保存、首次启动 |
| ph | 多核宿主机的 pthread 程序 | 宿主操作系统 | 共享哈希表的正确性及并行吞吐 |
| barrier | 宿主机的 pthread 程序 | 宿主操作系统 | 同一轮全部到达后才能放行 |

uthread 的多个执行流共享一个 xv6 进程；切换不会自动产生新进程或新页表。ph 和 barrier 则可能真正同时在多个核心上执行。前者能交替打印，不等于后者已经没有数据竞争。

按[实验说明](#/c/mit-6.s081-2020/lab/thread?v=zh)切到 `thread`，在仓库根目录打开 `Makefile` 的 `ifeq ($(LAB),thread)`：`user/_uthread` 由 RISC-V 工具链链接进镜像；`ph`、`barrier` 是宿主机 `gcc -g -O2 … -pthread` 的产物。**不要在 xv6 提示符里打 `make ph`，也不要在宿主机直接执行 `user/_uthread`。** 在宿主机改 QEMU 的 `CPUS` 不会改变 pthread 的可用核心数。

先对照[第 11 讲 57:00，为什么只保存 14 个寄存器](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3420)和[87:00，第一次切换](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t5220)。这是内核的类比，不是要求额外写一个内核调度器。

## 2. Uthread：把一次函数调用暂停起来

### 2.1 切换的是「继续执行所需的状态」

把线程 A 暂停，至少要回答两个问题：

1. 将来从哪里继续？
2. 继续时使用哪条调用栈、哪些需要跨调用保留的值？

普通函数调用已经提供了保存协议。调用 `thread_switch` 时，编译器知道正在跨越函数调用边界；caller-saved 寄存器中若有以后还要使用的值，调用者必须负责保存。切换例程则保全应由被调用者维护的寄存器，并保存栈指针与返回位置。

`thread` 分支的 `kernel/swtch.S` 保存 `s0–s11`、`sp`、`ra`，一共 14 个 RV64 寄存器；若依次保存完整字长，是 $14\times8=112$ 字节，**不是**要求 `struct thread` 恰好有这么大。要补的 `user/uthread_switch.S` 只有切换入口、注释和 `ret`。**`ra` 按 ABI 分类通常是 caller-saved，但这里仍要保留恢复所需的返回位置。** 题面的 callee-save 提示不表示可以丢掉这条返回路径。

恢复目标线程的 `sp`，并不会复制它的栈；它原有的调用帧仍留在内存里。恢复 `ra` 后执行返回，才接续目标线程以前暂停的调用。不要把这与任意指令处发生中断、保存用户 trapframe 混为一谈。

### 2.2 C 数据布局和汇编偏移必须是一份契约

先在纸上列出你设计的上下文保存区，不急着写成串的加载、存储指令：

| 要检查的对象 | 必须回答的问题 |
|---|---|
| 保存区地址 | 传给汇编的是整个 thread，还是其中的 context？ |
| 字段宽度和位置 | C 字段的偏移、大小，与汇编使用的偏移是否相同？ |
| 保存与恢复方向 | old 是当前执行流，new 是即将恢复的执行流吗？ |
| 栈 | 每条活跃线程是否独占自己的栈区域？ |
| 返回位置 | 目标是首次运行，还是从之前的切换点继续？ |

RV64 的寄存器宽度、栈向低地址增长、函数入口的栈对齐要求都要落实。不要把数组起点自然地当作空栈的栈顶；也不要在已经更换 `sp` 后，无意间再用旧 C 栈上的局部变量寻址。用本机生成的 `user/uthread.asm` 检查真实指令。

### 2.3 首次启动和再次恢复是两条不同入口

`user/uthread.c` 的 `MAX_THREAD` 为 4，每个槽带 `stack[8192]`。槽 0 代表正在执行 `main` 的线程：它已经有进程的用户栈，`thread_init` 把它标为 `RUNNING`，并没有主动把当前 `sp` 改到槽 0 的数组。另三槽按 A、B、C 顺序创建。`thread_schedule` 从当前位置的下一槽环扫，只挑 `RUNNABLE`，所以第一次切出后不会再把 `main` 当作候选。

<form class="rag-reel" id="user-stacks" tabindex="-1" aria-labelledby="user-stacks-title">
<div class="rag-toolbar">
<strong id="user-stacks-title">同一条 ret 指令，怎样从 C 回到 A？</strong>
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
<figure class="diagram" id="user-stacks-full" title="全图 · 先分清第一次和下一次"><img src="assets/diagrams/user-stacks.svg" width="500" height="380" alt="三个函数各有自己的栈。图示只画逻辑调用层，不按字节比例，也不假设编译器保留了每个物理栈帧。" /></figure>
<p><strong>先分清第一次和下一次</strong>三个函数各有自己的栈。图示只画逻辑调用层，不按字节比例，也不假设编译器保留了每个物理栈帧。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="user-stacks-1" title="1 / 4　第一条栈"><img src="assets/diagrams/user-stacks-1.svg" width="500" height="380" alt="主线程让出执行权，A 在自己的空栈上进入 thread_a。手里没有以前暂停过的调用可供恢复。" /></figure>
<p><strong>第一条栈</strong>主线程让出执行权，A 在自己的空栈上进入 thread_a。手里没有以前暂停过的调用可供恢复。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="user-stacks-2" title="2 / 4　A 还不能打印 0"><img src="assets/diagrams/user-stacks-2.svg" width="500" height="380" alt="A 已设置启动标记，但 B、C 还没准备好。A 让出时，保存的是继续这次调用所需的状态。B 首次进入。" /></figure>
<p><strong>A 还不能打印 0</strong>A 已设置启动标记，但 B、C 还没准备好。A 让出时，保存的是继续这次调用所需的状态。B 首次进入。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="user-stacks-3" title="3 / 4　C 不必再等"><img src="assets/diagrams/user-stacks-3.svg" width="500" height="380" alt="B 也先让出。轮到 C 时，另外两个标记都已出现，C 可以打印 0；它随后让出。" /></figure>
<p><strong>C 不必再等</strong>B 也先让出。轮到 C 时，另外两个标记都已出现，C 可以打印 0；它随后让出。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="user-stacks-4" title="4 / 4　再见 A"><img src="assets/diagrams/user-stacks-4.svg" width="500" height="380" alt="恢复 A 的返回位置与栈。A 从原来的等待循环继续，看见条件满足才打印 0。若再次出现 started，检查恢复入口。" /></figure>
<p><strong>再见 A</strong>恢复 A 的返回位置与栈。A 从原来的等待循环继续，看见条件满足才打印 0。若再次出现 started，检查恢复入口。</p>
</div>
</div>
</form>

预判前三条数字：A、B 分别设置启动标记，在 `while` 中让出。C 设置最后一个标记，不必等待，打印 `thread_c 0`。C 让出时 A 已经就绪，A 再检查时条件变了，打印 `thread_a 0`。若 A 每次都从头执行，就算三个人都有输出，也没有做对“恢复”。

再次恢复的线程有以前保存的状态；刚创建的线程没有。初始化时，应构造一份状态，使通用切换路径能够把执行接到指定入口，并使用该线程自己的栈。先解释清楚这个效果，再决定字段如何设置。

逐项追踪：

- 创建后，该线程何时变成可被调度的对象？
- `thread_schedule()` 找到 `next_thread` 后，保存旧执行流所需的指针是否仍有效？
- 更新“当前线程”记录，与汇编真正切走之间，是否用错了保存目标？
- 线程让出后，恢复的是暂停的调用链，还是错误地又从入口开始？
- 线程结束后，起始框架要求如何退出调度循环？不要假定线程入口可以随意 `return` 到一个并未安排的调用者。

这里的任务是补齐官方框架的缺口，不必照搬内核的进程锁、每 CPU scheduler 或页表管理。内核切换的相关完整解释见[第 11 讲课程资料 §7.2–7.3](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

### 2.4 按失败阶段定位

| 现象 | 优先检查 |
|---|---|
| 第一次运行就陷阱或无输出 | 初始入口、栈顶、栈对齐、保存区基址 |
| 能输出一次，切回来就错 | 保存/恢复对应关系、`ra`、`sp`、字段偏移 |
| 循环变量或局部状态异常 | callee-saved 寄存器是否遗漏或存错位置 |
| 总是重新打印 started | 是否每次调度都重新构造了首次运行状态 |
| 执行到了已结束线程 | 状态转换和 runnable 选择是否一致 |

GDB 中先看 `next_thread`，再在 `thread_switch` 入口逐条执行。切换前后同时观察**返回位置和栈指针**，单看 PC 不足以判断恢复了谁。原页的 `uthread.c:60` 属于它给出的示例；修改代码后应按当前行号或符号定位。

关于“尚未运行 uthread 就触发断点”的提示，思考调试器设置的是符号名称还是最终指令地址，以及不同用户程序会不会使用相同的用户虚拟地址。不要因此立刻认定是线程库先运行了。

**最小观察：只跟一次 A 被切走和一次 A 被恢复。** 宿主机用 `make qemu-gdb`，另一个终端在仓库目录连上相应的 RISC-V GDB；按原页加载 `user/_uthread` 的符号。在 `thread_schedule` 的切换调用前看 `t`、`next_thread`；此时全局 `current_thread` 已可能改成目标线程。进入汇编后查看：

```text
(gdb) info registers pc ra sp s0 a0 a1
(gdb) p/x &all_thread[1].stack[0]
(gdb) p/x &all_thread[1].stack[8192]
(gdb) p/x ((unsigned long)$sp) & 15
(gdb) x/i $ra
(gdb) si
```

高端地址是边界，不在那里解引用。进入函数时检查 16 字节对齐，已有栈帧时检查 `sp` 落在哪个数组内。把 A 切出时的 `ra, sp` 抄下，下一次切入 A、执行 `ret` **之前**再比。若只核对 `ra`，不同线程恰好从同一调用点返回时会漏掉串栈；若汇编里看不到优化后的局部变量，用反汇编和约定的参数基址核对。题面行号不是稳定接口。

## 3. Ph：先定义锁保护的对象

### 3.1 从共享结构追踪丢失的键

`notxv6/ph.c` 的 `table` 只有 5 个桶。把断点放在 `put` 里决定走更新还是插入的位置，再看 `insert` 的参数：哪个是**可改写的位置**，哪个只是**传入时的值**？分别标记读链头、准备私有节点、使它从表中可见的时刻。按下图先找会相撞的键，再自行构造题面要求的交错。

<form class="rag-reel" id="ph-buckets" tabindex="-1" aria-labelledby="ph-buckets-title">
<div class="rag-toolbar">
<strong id="ph-buckets-title">两个 put 可以并行吗？先算余数</strong>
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
<figure class="diagram" id="ph-buckets-full" title="全图 · 一次只问一对访问"><img src="assets/diagrams/ph-buckets.svg" width="500" height="358" alt="用自拟键隔离冲突，不代填丢键交错。图中每条链只画两个节点；看箭头终点，而不是线程名字。" /></figure>
<p><strong>一次只问一对访问</strong>用自拟键隔离冲突，不代填丢键交错。图中每条链只画两个节点；看箭头终点，而不是线程名字。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ph-buckets-1" title="1 / 4　A 先到"><img src="assets/diagrams/ph-buckets-1.svg" width="500" height="358" alt="键 7 的查找和可能的修改都沿桶 2 这条链进行。即使只读桶头，也已开始观察共享状态。" /></figure>
<p><strong>A 先到</strong>键 7 的查找和可能的修改都沿桶 2 这条链进行。即使只读桶头，也已开始观察共享状态。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ph-buckets-2" title="2 / 4　B 也要访问桶 2"><img src="assets/diagrams/ph-buckets-2.svg" width="500" height="358" alt="换成键 12，键值与 7 不同，余数却相同。两把按线程分配的锁挡不住这种交叠。" /></figure>
<p><strong>B 也要访问桶 2</strong>换成键 12，键值与 7 不同，余数却相同。两把按线程分配的锁挡不住这种交叠。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ph-buckets-3" title="3 / 4　换一个余数"><img src="assets/diagrams/ph-buckets-3.svg" width="500" height="358" alt="让 B 改查键 13。它走桶 3，没理由仅因 A 在操作桶 2 就排队等 A 结束。" /></figure>
<p><strong>换一个余数</strong>让 B 改查键 13。它走桶 3，没理由仅因 A 在操作桶 2 就排队等 A 结束。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ph-buckets-4" title="4 / 4　互斥对象跟着数据走"><img src="assets/diagrams/ph-buckets-4.svg" width="500" height="358" alt="下一对键是 16 和 9。访问者没变，仍要重新确定桶。分桶能提供并行机会，不保证双倍吞吐。" /></figure>
<p><strong>互斥对象跟着数据走</strong>下一对键是 16 和 9。访问者没变，仍要重新确定桶。分桶能提供并行机会，不保证双倍吞吐。</p>
</div>
</div>
</form>

单线程正确，只能说明顺序执行时逻辑成立。两个线程的每次读、改、写可以交错，某次操作作出的判断在真正写回时可能已过期。

本题要求你自己给出丢失键的具体事件次序。阅读实验分支的 `put()`、`insert()` 后，画两列表格：一列线程 A，一列线程 B，每行只放一个关键读取或写入；在旁边记录桶入口和链结关系。最后检查是否有已创建节点从桶入口不可达。提交时说明读到了什么旧状态、哪次写入破坏了另一线程的结果，不能只写“发生了 race”。

这里只给分析方法，不预先填写可直接提交的 `answers-thread.txt`。

### 3.2 临界区不一定是一条赋值

如果一个操作包含“查找键 → 判断存在与否 → 更新或插入”，保护范围通常需要围住维持该操作不变量的整段过程。只给最后一次写入加锁，可能仍基于已经过期的查找结果行动。

先用简单的互斥方案达成 `ph_safe`。锁必须在线程使用之前初始化；每条返回路径都应考虑是否还持锁；读路径也按题目要求参与同步。不能仅凭基准测试把 put/get 分阶段执行，就忽略官方要求对 `get` 的保护。

**正确性先于速度：** 若两个线程每秒做了更多 put，却丢失大量键，这不是完成了要求的加速。

### 3.3 按桶划分互斥范围

官方已经提示“每桶一把锁”。核心判断是：两个操作到底会不会修改同一份共享结构？

- 不同键不一定落入不同桶。锁的归属应对应桶和它保护的链结构，而不是“这个键由哪个线程处理”。
- 同一桶的查找、更新和插入必须遵守同一套同步规则。
- 不同桶应能独立推进；如果所有操作外面还套着一把全局锁，分桶锁并没有释放并行性。

比较单线程和双线程时，使用**总 puts/second** 的比值：

$$
S = \frac{\text{双线程总 puts/second}}{\text{单线程 puts/second}}
$$

官方阈值为 $S \ge 1.25$，同时要求零丢失。锁操作自身有开销，桶冲突也会串行化操作，所以线程数翻倍不保证吞吐翻倍。宿主机负载会影响测量；应在相近条件下比较，而不是把官方示例中的绝对数字当验收线。

### 3.4 用工作量反查分母

在宿主机运行 `make ph`，再分别执行 `./ph 1`、`./ph 2`。`main` 先等所有 `put_thread` 结束才创建 `get_thread`；每段计时都包括创建和等待线程。两个阶段不是同时读写的压力测试。

| 宿主机命令 | 每线程 put | 全部 put | 每线程 get | 全部 get |
|---|---:|---:|---:|---:|
| `./ph 1` | 100000 | 100000 | 100000 | 100000 |
| `./ph 2` | 50000 | 100000 | 100000 | 200000 |

两个读取者遍历同一个 `keys` 数组。题面两行 16579 是两次对同一批查询的观察，不能加成 33158 个不同的键；`missing` 甚至是按查询位置而非不同键值计数。`53044 / 25056 ≈ 2.12` 也不是一份有效的正确加速结果。另举一例：单线程 32000 puts/s 时，双线程 39999 不够，40000 刚好达线。用打印的整数速率比较，不用舍入到三位小数的耗时反推。

有意做一次**同桶/异桶对照**：两名线程访问同桶不同键，检查两条路径是否遵守同一锁；换成异桶后再找是否还有外层全局临界区。它是排查方法，不应改动正式基准输入。`NKEYS % nthread == 0` 是这里已有的断言；别拿 `./ph 3` 的断言失败诊断锁，三人同步实验应运行 `./barrier 3`。

## 4. Barrier：等待的是本轮完成，不是一声通知

### 4.1 明确计数的含义

区分两个量：参与者总数是本题的固定规模；`bstate.nthread` 是框架用于跨轮复用的到达计数，不能因为它也叫 nthread 就当作同一个东西。

设计前先写出不变量：

1. 每个参与线程在每轮只贡献一次到达。
2. 本轮未全员到齐，任何参与者都不能离开本轮屏障。
3. 本轮完成后，下一轮能够重新计数，上一轮的等待者仍能判断自己已经获准离开。

第三条是可重复屏障与一次性会合的区别。单独看到“当前计数是多少”，可能分不清它属于旧轮还是新轮；`bstate.round` 就是区分轮次的线索。

### 4.2 用条件谓词理解 wait

互斥锁保护计数和轮次。条件变量让未满足条件的线程暂时让出执行权。`pthread_cond_wait` 的重要契约是：**等待时释放 mutex，返回前重新获得 mutex。** 因此等待不会一直霸占锁，其他线程才有机会更新到达状态。

条件变量不是存放通行许可的计数器。一次 broadcast 也不表示每个被唤醒的线程马上运行，更不表示它们已经退出屏障。返回后的线程仍需在锁保护下检查自己等待的条件；条件变量允许虚假唤醒，也可能在重新取得锁前发生其他状态变化。设计时用“条件是否成立”的循环思维，而不是“收到通知就直接返回”。

考虑等待者在进入本轮时需要记住什么，才能在很晚才重新获得锁时，依然判断**自己的这一轮**是否已经完成。具体字段更新顺序由你在官方框架中实现。

### 4.3 专门推演跨轮抢跑

<form class="rag-reel" id="barrier-rounds" tabindex="-1" aria-labelledby="barrier-rounds-title">
<div class="rag-toolbar">
<strong id="barrier-rounds-title">A 已经在下一轮，B 醒来时该看什么？</strong>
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
<figure class="diagram" id="barrier-rounds-full" title="全图 · 两道门，一份可复用的计数"><img src="assets/diagrams/barrier-rounds.svg" width="500" height="354" alt="门边的圆点是已经到达的线程。图中 B 比 A 慢，旧门虽然已开，B 仍没从等待调用返回。" /></figure>
<p><strong>两道门，一份可复用的计数</strong>门边的圆点是已经到达的线程。图中 B 比 A 慢，旧门虽然已开，B 仍没从等待调用返回。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="barrier-rounds-1" title="1 / 4　少一名"><img src="assets/diagrams/barrier-rounds-1.svg" width="500" height="354" alt="第 7 轮 A、B 已经到达，C 还在路上。此刻就算有一次意外唤醒，第 7 轮的条件也不成立。" /></figure>
<p><strong>少一名</strong>第 7 轮 A、B 已经到达，C 还在路上。此刻就算有一次意外唤醒，第 7 轮的条件也不成立。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="barrier-rounds-2" title="2 / 4　最后一名到达"><img src="assets/diagrams/barrier-rounds-2.svg" width="500" height="354" alt="C 使第 7 轮完成。即便通知了所有人，各个等待者重新取得互斥锁的时刻也不同。" /></figure>
<p><strong>最后一名到达</strong>C 使第 7 轮完成。即便通知了所有人，各个等待者重新取得互斥锁的时刻也不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="barrier-rounds-3" title="3 / 4　计数又变为 1"><img src="assets/diagrams/barrier-rounds-3.svg" width="500" height="354" alt="A 先跑到第 8 轮，这个 1 描述的是 A 的新到达，不能抹去，也不能拿它判断第 7 轮未满。" /></figure>
<p><strong>计数又变为 1</strong>A 先跑到第 8 轮，这个 1 描述的是 A 的新到达，不能抹去，也不能拿它判断第 7 轮未满。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="barrier-rounds-4" title="4 / 4　B 如何通过"><img src="assets/diagrams/barrier-rounds-4.svg" width="500" height="354" alt="B 取回锁后发现自己等待的那轮已经结束。B 离开旧门时不应再动 A 在下一轮贡献的计数。" /></figure>
<p><strong>B 如何通过</strong>B 取回锁后发现自己等待的那轮已经结束。B 离开旧门时不应再动 A 在下一轮贡献的计数。</p>
</div>
</div>
</form>

用三名参与者推演，比只看两线程一次运行更容易发现问题：

1. A、B 已到达第 r 轮，在等待；C 最后到达。
2. C 完成本轮放行所需的状态转换，并唤醒等待者。
3. A 很快运行，已经进入第 r+1 轮；B 仍未重新获得 mutex。
4. B 此时醒来，应知道第 r 轮已完成，而不把第 r+1 轮的计数当作自己还需等待的依据。

检查你的状态设计能否解释这四步：轮次推进是否只发生一次？复用计数前，旧轮等待者是否已不再依赖该计数？快线程的新一次到达会不会被旧轮的清零操作抹掉？

不要把规则误读为“必须等所有线程都从函数返回，任何人才能进入下一轮”。关键是旧轮完成与新轮计数之间没有混用，慢线程能识别自己那轮已经完成。

### 4.4 常见失败模式

| 错误思路 | 会发生什么 |
|---|---|
| 持锁忙等，等待别人增加计数 | 别人拿不到锁，永远无法到达 |
| wait 前手动解锁，再分开进入等待 | 条件检查和入睡之间可能丢失通知 |
| 醒来只看当前计数，不区分轮次 | 下一轮到达污染上一轮的退出判断 |
| 把 broadcast 当成所有人已经离开 | 快线程与仍在醒来的慢线程发生跨轮干扰 |
| 只测试两个线程的一轮 | 漏掉单线程自放行、多参与者以及计数复用问题 |

线程数为 1 时，也要能正常完成每轮；线程数大于 2 时，要保证一次放行覆盖全部等待者。官方现成测试循环中的随机睡眠用于扰动到达顺序，不是正确性证明。

`notxv6/barrier.c:thread` 每人执行 **20000 轮**。每轮开始先读 `bstate.round` 到 `t` 并断言 `i == t`，然后才调 `barrier()`，返回后 `usleep(random() % 100)`。别把文件开头另一个静态 `round` 误当成断言读取的字段。即便只有一个线程，空的 `barrier()` 也会在 `i = 1` 时因 `t` 仍为 0 失败；所以断言本身不证明一定发生了抢跑。

在宿主机执行 `make barrier`，依次运行 `./barrier 1`、`./barrier 2`、`./barrier 3`。单人就错，先查轮次推进；多人卡住，在互斥锁保护下记录最初两轮的“线程号、进入时的轮次、当前轮次、到达数”，区分无人能成为最后一名和仍有旧等待者未放行。用[第 13 讲 45:00 的丢失唤醒分析](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t2700)对照条件变量的原子等待，不必照搬 xv6 的进程锁。

## 5. 分阶段验收

下面是学习时的检查顺序；命令及官方输出以[实验说明](#/c/mit-6.s081-2020/lab/thread?v=zh)为准。

| 阶段 | 自己确认的现象 | 官方验收 |
|---|---|---|
| uthread | 三线程各完成 100 次循环，再正常结束 | `make grade` 的 `uthread` |
| ph 正确性 | 先 1 线程、再 2 线程，无丢失键 | `ph_safe` |
| ph 并行性 | 正确性保留，双线程总插入吞吐达到阈值 | `ph_safe`、`ph_fast` |
| barrier | 1、2、更多线程反复同步，无断言失败或挂起 | `barrier` |
| 收尾 | 问答写明具体交错，所有修改和新增文件齐全 | 全部 `make grade`；公共提交步骤 |

`grade-lab-thread`：`uthread` 20 分，要求连续出现 a/b/c 启动、每轮 c/a/b、按 c/a/b 退出和最后的调度器消息。`answers-thread.txt` 5 分，脚本仅做基本文件检查，注释说明人工批阅；不要用笼统的“发生了竞态”替代交错。`ph_safe` 10 分，要求两行零丢失；`ph_fast` 10 分，另跑 `./ph 2` 再跑 `./ph 1`。`barrier` 14 分，只跑两人、匹配 `OK; passed`；`time.txt` 1 分。移除诊断输出，在宿主机运行 `make grade`。提交办法见[公共资料](#/c/mit-6.s081-2020)。

## 6. 自测

<details><summary>单线程 32000 puts/s，双线程 41000 puts/s，却有一行 missing 为 1。能验收吗？</summary>

不能。两项分开测量，速率大于 40000 不会抵消正确性失败；先查同桶交错，再比较无丢失时的吞吐。

</details>

<details><summary>一个线程也卡在第一轮，先查等待通知，还是最后到达者？</summary>

先查最后到达者。只有一名参与者时，它自己就是最后到达的人；若它还在等待别人，根本没有其他执行者可推进轮次。

</details>

<details><summary>为什么恢复了返回地址，还不能保证恢复了线程？</summary>

还需要对应的栈和跨调用保留的寄存器值。相同函数位置可以由不同线程在各自的栈上执行，代码位置不等于执行流身份。

</details>

<details><summary>每个线程一把锁，是否能让哈希表安全？</summary>

不一定。两个线程用不同锁操作同一桶，彼此没有互斥。锁应绑定共享数据及其不变量，而不是只绑定访问者。

</details>

<details><summary>屏障唤醒后为什么还要检查条件？</summary>

唤醒与取得 mutex 不是同一时刻；还可能出现虚假唤醒。真正允许离开的依据是自己所处轮次已经完成，而不是发生过一次通知。

</details>

<details><summary>给 uthread 的调度函数加锁，就能实现多核并行吗？</summary>

不能。锁只能限制同时访问，不能让 xv6 内核自动发现、调度更多用户级执行流。选做题要求另行设计内核支持，以及共享地址空间等配套机制。

</details>

## 来源、版本与许可

- MIT 6.S081 课程团队，[2020 Lab: Multithreading](https://pdos.csail.mit.edu/6.S081/2020/labs/thread.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。题面中译见[实验说明](#/c/mit-6.s081-2020/lab/thread?v=zh)；本页算例、动画及排错方法为编者自拟，不是可提交答案。
- MIT `git://g.csail.mit.edu/xv6-labs-2020`，`thread` 分支 `023d4a1d444ad34f375c1a5e7aa90e97bae183c6`（2020-10-13，MIT 许可）。定位：`Makefile` 的 thread 目标、`user/uthread.c` 的初始化、调度及测试函数，`user/uthread_switch.S`、`kernel/swtch.S`、`kernel/exec.c` 的栈对齐，`notxv6/{ph,barrier}.c`、`grade-lab-thread` 和 `gradelib.py` 的文件检查。
- 调度机制参见 Cox、Kaashoek、Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf) 第 7 章及[第 11 讲课程资料](#/c/mit-6.s081-2020/lec/lec11?v=materials)。实验分支不是课堂工作树。以上为静态核对，未运行 QEMU、GDB、pthread 程序、评分或提交。
