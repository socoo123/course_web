---
source: MIT 6.S081 Fall 2020 LEC20；Biscuit OSDI 2018 论文与官方 FAQ
video: Kernels and High-Level-Languages (HLL) · 94:28
license: 自主学习笔记；论文与视频未确认全文改编许可，来源逐项列于页底
status: 课堂机制与编者推演；时段按英文字幕定位，未逐句核听，未复现实验
---

# 第 20 讲 · Go 会收垃圾，为什么内核还会等死？

**还差一小块内存，分配器决定睡一会儿。能腾出空间的线程就在运行队列里。让它跑，事情能解决吗？**

先查一个比“空闲多少字节”更有用的问题：睡下的线程手里有没有一把清理者非拿不可的锁？本讲会把同样的追问用三次：设备能不能在中断里拿锁，内核能不能在分配时等空间，写者能不能在摘链后释放节点。

Biscuit 选了带垃圾收集器的 Go，却保留传统 Unix 单体组织。对象还可不可达、系统现在能不能接新工作、用户愿不愿意承受最慢那次请求，是三个必须分别回答的问题。

## 1. Go 已经编译成机器码，还缺什么？

| 想回答的问题 | 应寻找的证据 | 不足以回答它的材料 |
|---|---|---|
| 能否操作硬件、进入内核、处理中断 | shim、汇编、unsafe 边界，页表与中断设计 | “Go 编译成机器码”这一句话 |
| 能否降低开发负担 | 具体生命周期例子、错误类别、复用的运行时设施 | 静态代码行数较少 |
| 纯语言执行代价多少 | 功能尽量一致的路径与热点指令对齐 | 未对齐功能的 Linux 总吞吐量 |
| 完整系统是否够快 | 接近目标环境的吞吐、尾延迟、内存与多核结果 | 只有平均值，或只有两个微基准 |

C 能直接控制布局、硬件访问和释放时机；代价是越界、重复释放以及共享对象的最后一次使用，都得由程序和工具一起管。Go 把一部分检查和回收交给编译器、运行时，却没有让页表、设备和启动依赖消失。看 [06:00 的内存错误](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t0360)、[15:00 的语言选择](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t0900) 和 [21:00 的用户线程](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t1260)。

一个 C 用户程序发起系统调用，处理器仍须跨过硬件权限边界；**与这个用户线程配对的内核 goroutine** 接手工作。用户线程不是由应用代码里的 `go` 语句创造出来的。反过来，内核中的 Go runtime 平常会向底层 OS 要内存、执行上下文等资源，裸机上没有这个 OS，由汇编 shim 在启动时先提供必要支持。编译器生成的机器码不会自己凭空得到堆和栈。

[27:00 的系统调用](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t1620) 采用课件中的 x86 `SYSENTER`／`SYSEXIT` 示意，不是 xv6 的 RISC-V `ecall`。另一个容易忽视的边界在返回：切换 goroutine 不是切换用户页表的同义词，Biscuit 要在需要时切回相应进程的页表再进用户态。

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

<form class="rag-reel" id="irq-return" tabindex="-1" aria-labelledby="irq-return-title">
<div class="rag-toolbar">
<strong id="irq-return-title">时钟和设备都能打断内核，为什么不当场处理？</strong>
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
<figure class="diagram" id="irq-return-full" title="全图 · 把硬件入口和驱动线程分开"><img src="assets/diagrams/irq-return.svg" width="480" height="379" alt="示意一次设备中断。实线是执行顺序，虚线表示被记下的待办工作；这里没有同时运行的两颗 CPU。" /></figure>
<p><strong>把硬件入口和驱动线程分开</strong>示意一次设备中断。实线是执行顺序，虚线表示被记下的待办工作；这里没有同时运行的两颗 CPU。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="irq-return-1" title="1 / 4　事件恰在持锁时到达"><img src="assets/diagrams/irq-return-1.svg" width="480" height="379" alt="假设运行时正维护一份受 L 保护的状态。设备到达并不保证这份状态可被重入。" /></figure>
<p><strong>事件恰在持锁时到达</strong>假设运行时正维护一份受 L 保护的状态。设备到达并不保证这份状态可被重入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="irq-return-2" title="2 / 4　试试在中断里也取 L"><img src="assets/diagrams/irq-return-2.svg" width="480" height="379" alt="同一核上的旧执行流得等中断返回，才能继续并释放 L。中断若又等这把锁，就会堵住自己需要的那一步。" /></figure>
<p><strong>试试在中断里也取 L</strong>同一核上的旧执行流得等中断返回，才能继续并释放 L。中断若又等这把锁，就会堵住自己需要的那一步。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="irq-return-3" title="3 / 4　只记录有设备工作"><img src="assets/diagrams/irq-return-3.svg" width="480" height="379" alt="Biscuit 让入口标记待运行的驱动 goroutine，迅速返回。它不在这里调用可能再拿锁的通用路径。" /></figure>
<p><strong>只记录有设备工作</strong>Biscuit 让入口标记待运行的驱动 goroutine，迅速返回。它不在这里调用可能再拿锁的通用路径。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="irq-return-4" title="4 / 4　把复杂工作交给正常线程"><img src="assets/diagrams/irq-return-4.svg" width="480" height="379" alt="示意一次可能的调度次序：原执行流先释放 L，驱动线程后来得到机会。关键是它不再阻止被打断者继续。" /></figure>
<p><strong>把复杂工作交给正常线程</strong>示意一次可能的调度次序：原执行流先释放 L，驱动线程后来得到机会。关键是它不再阻止被打断者继续。</p>
</div>
</div>
</form>

课堂 [30:00 的中断问题](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t1800) 与[最后的 runtime 问答](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t5220)值得连读。**来自用户态的时钟中断**可以把用户线程强制切走；打断内核运行时却可能撞上上下文切换本身，内核 goroutine 依靠编译器插入的抢占检查。来自用户态的普通系统调用和缺页则有对应 goroutine，可以做远比异步设备入口复杂的事。原论文与 FAQ 第 1、5、9、12 问放在[精读页](#/c/mit-6.s081-2020/lec/lec20?v=materials)。

## 2. 推导入口预留：先看依赖，再看可用字节

### 2.1 为什么有 GC 仍会 OOM

GC 能回收不可达对象；如果用户程序仍持有大量打开文件和映射，内核记录仍然可达。它们不是垃圾。因而下面两句话可以同时成立：

- 每一个对象的释放时机都正确，没有 use-after-free。
- 当前负载仍要求超过机器容量的活跃内存。

这也解释了为什么 GC 不能直接替代内核的准入与资源回收策略。

### 2.2 从“在哪里等”推出设计

假设 A 持锁 L 后分配失败，决定等待；能释放相关资源的 B 又必须取得 L。依赖是：

`A 等空闲内存 → B 要运行到释放 → B 等 L → L 被 A 持有`。

<form class="rag-reel" id="heap-wait" tabindex="-1" aria-labelledby="heap-wait-title">
<div class="rag-toolbar">
<strong id="heap-wait-title">分配器耐心地等，为什么反而永远等不到？</strong>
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
<figure class="diagram" id="heap-wait-full" title="全图 · 顺着箭头绕一圈"><img src="assets/diagrams/heap-wait.svg" width="480" height="390" alt="A 已持有 L，需要内存；只有 B 能清理，而 B 也要 L。等待环与是否有垃圾收集器无关。" /></figure>
<p><strong>顺着箭头绕一圈</strong>A 已持有 L，需要内存；只有 B 能清理，而 B 也要 L。等待环与是否有垃圾收集器无关。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="heap-wait-1" title="1 / 4　A 在临界区内"><img src="assets/diagrams/heap-wait-1.svg" width="480" height="390" alt="A 已经拿锁，或已经开始更新一份不能随意丢下的状态。" /></figure>
<p><strong>A 在临界区内</strong>A 已经拿锁，或已经开始更新一份不能随意丢下的状态。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="heap-wait-2" title="2 / 4　等分配器给空间"><img src="assets/diagrams/heap-wait-2.svg" width="480" height="390" alt="假定 GC 已不能释放更多，必须由 B 完成一次清理。A 若在这里睡下，锁不会自行归还。" /></figure>
<p><strong>等分配器给空间</strong>假定 GC 已不能释放更多，必须由 B 完成一次清理。A 若在这里睡下，锁不会自行归还。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="heap-wait-3" title="3 / 4　补上最后一条依赖"><img src="assets/diagrams/heap-wait-3.svg" width="480" height="390" alt="B 到了这一步也需要 L。让 A 多睡几次、让 GC 多跑几轮，都没有改变这条依赖。" /></figure>
<p><strong>补上最后一条依赖</strong>B 到了这一步也需要 L。让 A 多睡几次、让 GC 多跑几轮，都没有改变这条依赖。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="heap-wait-4" title="4 / 4　把等待点往前移"><img src="assets/diagrams/heap-wait-4.svg" width="480" height="390" alt="进入临界区前先争取额度。若暂时不够，A 还没拿 L，B 就可能完成清理。这里只排除了所画的环。" /></figure>
<p><strong>把等待点往前移</strong>进入临界区前先争取额度。若暂时不够，A 还没拿 L，B 就可能完成清理。这里只排除了所画的环。</p>
</div>
</div>
</form>

还有一种看起来更安全的提议：每次分配失败就返回错误。若调用已经改了两个目录、拿着几把锁，必须保证每个中间失败点都能把对象、锁和外部可见状态恢复到一致位置。C 内核可以设计这种返回协议；Go 的隐式分配却不一定有一个让调用者处理“分配失败”的返回值。课堂分别在 [36:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2160) 和 [39:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2340) 推到了这两条路的困难。

问题不是缺了更多锁，而是等待位置不对。若把等待移到尚未持锁、尚未修改状态的系统调用入口，就消除了这个特定环。入口检查不是性能装饰，而是改变了内部代码可以依赖的契约。

预留的目标为最大**同时存活**量 $s$，而非累计分配量。例如一个请求顺序执行十个阶段，每阶段最多产生一块 4 kB 临时对象，且进入下一阶段前旧对象已不可达，那么这部分峰值可能只有 4 kB，而累计分配是 40 kB。若阶段把对象存入全局表，旧对象仍然活着，这个推理便失效。这个小例子是编者推导，实际 MAXLIVE 还要分析逃逸、循环与并发。

<form class="rag-reel" id="max-live" tabindex="-1" aria-labelledby="max-live-title">
<div class="rag-toolbar">
<strong id="max-live-title">分配了 40 kB，为什么可能只要预留 4 kB？</strong>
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
<figure class="diagram" id="max-live-full" title="全图 · 看同一时刻还活着的格子"><img src="assets/diagrams/max-live.svg" width="480" height="399" alt="横向是十轮执行，纵向是当轮同时存活量。每轮都申请同样大小的对象；两种写法的累计量相同。" /></figure>
<p><strong>看同一时刻还活着的格子</strong>横向是十轮执行，纵向是当轮同时存活量。每轮都申请同样大小的对象；两种写法的累计量相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="max-live-1" title="1 / 4　第一轮看不出差别"><img src="assets/diagrams/max-live-1.svg" width="480" height="399" alt="一次 4 kB 临时申请。还没有下一个对象，峰值和累计量暂时相同。" /></figure>
<p><strong>第一轮看不出差别</strong>一次 4 kB 临时申请。还没有下一个对象，峰值和累计量暂时相同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="max-live-2" title="2 / 4　前四轮不再留指针"><img src="assets/diagrams/max-live-2.svg" width="480" height="399" alt="第五轮开始时旧对象都已不可达。浅格表示过去的阶段，不代表此刻又占用了四份活跃空间。" /></figure>
<p><strong>前四轮不再留指针</strong>第五轮开始时旧对象都已不可达。浅格表示过去的阶段，不代表此刻又占用了四份活跃空间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="max-live-3" title="3 / 4　十轮都用临时对象"><img src="assets/diagrams/max-live-3.svg" width="480" height="399" alt="允许收集器回收死对象，且没有并发操作和其他分配时，这部分最多同时保有一个对象。" /></figure>
<p><strong>十轮都用临时对象</strong>允许收集器回收死对象，且没有并发操作和其他分配时，这部分最多同时保有一个对象。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="max-live-4" title="4 / 4　只改一个条件：把每轮对象存入表"><img src="assets/diagrams/max-live-4.svg" width="480" height="399" alt="现在第十轮还能找到此前九个对象。下方阶梯到达十格，上界不能继续写成 4 kB。" /></figure>
<p><strong>只改一个条件：把每轮对象存入表</strong>现在第十轮还能找到此前九个对象。下方阶梯到达十格，上界不能继续写成 4 kB。</p>
</div>
</div>
</form>

**上界也不宜过大。** 假定其他记账之后还剩 101 kB，且只考虑这种请求。按 40 kB 预留，最多同时容纳两笔；若能证明只需 4 kB，可以容纳 25 笔。两种情况下都留了至少 1 kB，符合论文伪代码的严格小于号。这是容量上限，不能据此预测吞吐就增长 12.5 倍。

分析时先问作用域：若 `h` 分配对象并把指针交给 `g`，它可以在 `h` 返回后继续存活；若 `g` 不再向外保留它，`g` 返回时才可能把这一段从活跃量里拿掉。切片扩容、隐式 `defer` 状态、循环上界和并发工作都可能改变这个结论。[45:00 的逃逸分析](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2700) 解释为什么要请程序员标出工具不能推出的边界；[图 2 计数推演](#/c/mit-6.s081-2020/lec/lec20?v=materials&section=carry-reserve) 则追到调用结束之后。

程序并非从此再也不处理失败。个别难以一次约束的循环改成每轮预留，不够则退到安全入口再等；`exec` 和 `rename` 仍有需要撤销更新的例外。详细条件见精读 §2。尤其要记住：物理页分配不在这个 Go 堆契约里；GC 工作栈与碎片在原型中仍有未完成的边界处理。

## 3. GC 为什么特别适合共享对象，却不能替你加同步

把共享数据结构拆成两种正确性：

1. **内容正确性：** 读者能否看到完整、合法、一致的数据？需要锁、原子操作、发布顺序等。
2. **生命期正确性：** 读者尚持有指针时，内存会不会被回收或重用？GC 可以承担这部分工作。

先用 [54:00 的共享缓冲区](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3240) 试想：创建者把 `buf` 交给一个新 goroutine，自己也处理同一对象。哪一边的函数先返回都不可靠。若两个函数都要用到 `buf` 末尾，两个函数都称自己“做完就释放”恰好是错误协议。再把这个问题搬到没有读锁的目录缓存：

<form class="rag-reel" id="old-reader" tabindex="-1" aria-labelledby="old-reader-title">
<div class="rag-toolbar">
<strong id="old-reader-title">把 A 从链上摘掉了，谁还能看见它？</strong>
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
<figure class="diagram" id="old-reader-full" title="全图 · 两条路径分别问"><img src="assets/diagrams/old-reader.svg" width="480" height="371" alt="紫色是共享入口，蓝色是读者已经拿到的指针。删掉前一条路径，不会使后一条自动消失。" /></figure>
<p><strong>两条路径分别问</strong>紫色是共享入口，蓝色是读者已经拿到的指针。删掉前一条路径，不会使后一条自动消失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="old-reader-1" title="1 / 4　从 A 开始"><img src="assets/diagrams/old-reader-1.svg" width="480" height="371" alt="写者已按同步协议发布初始化完成的 A。后继是 B，假设没有其他入口。" /></figure>
<p><strong>从 A 开始</strong>写者已按同步协议发布初始化完成的 A。后继是 B，假设没有其他入口。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="old-reader-2" title="2 / 4　读者先取得指针"><img src="assets/diagrams/old-reader-2.svg" width="480" height="371" alt="读者原子地读 Head，把 A 的指针留在 r 中，之后还要继续使用。" /></figure>
<p><strong>读者先取得指针</strong>读者原子地读 Head，把 A 的指针留在 r 中，之后还要继续使用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="old-reader-3" title="3 / 4　写者发布新的表头"><img src="assets/diagrams/old-reader-3.svg" width="480" height="371" alt="哪怕所有写者都拿同一把锁，读者 r 仍能使用 A。此时手动释放 A 会使读者面临悬空指针。" /></figure>
<p><strong>写者发布新的表头</strong>哪怕所有写者都拿同一把锁，读者 r 仍能使用 A。此时手动释放 A 会使读者面临悬空指针。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="old-reader-4" title="4 / 4　等到旧路径也消失"><img src="assets/diagrams/old-reader-4.svg" width="480" height="371" alt="当 r 不再需要 A，且没有其他可达路径时，GC 才可以回收其内存。是否已经回收、协议资源是否已关闭是另外的问题。" /></figure>
<p><strong>等到旧路径也消失</strong>当 r 不再需要 A，且没有其他可达路径时，GC 才可以回收其内存。是否已经回收、协议资源是否已关闭是另外的问题。</p>
</div>
</div>
</form>

从链表摘下节点只证明“新读者不会再从这个入口找到它”，没有证明“旧读者已经停止使用”。重看 [57:00 的 get/pop](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3420) 与 [60:00 的回收边界](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3600)。GC 能延后回收旧读者持有的对象，但不会自动让节点内部的并发修改免于数据竞争。

还要区分**释放内存**和**释放资源**：关闭 TCP 连接、提交日志、解除文件引用等有协议语义，不等于 GC 回收几块字节。论文仍对某些清理动作使用引用计数，详见课程资料 §3.3。

**换一个故障，结论就不同。** 写者若先发布 `Head`，再填 `A.next`，即使 GC 让 A 一直活着，读者仍可能看到没写完的结构。类似地，把内存错误变为受检查的 panic 也不等于系统还能正常服务。论文回看 65 个有公开修补记录的 Linux 执行代码类漏洞，判断其中 40 个后果会改善，并非宣称 Go 能保证整个内核安全。分类见[精读 §3.4](#/c/mit-6.s081-2020/lec/lec20?v=materials)。

## 4. 从成本模型读懂“多给内存可以更快”

设每轮扫描存活对象的工作量为 $W$，一轮结束后还有 $F$ 字节可分配，程序每秒分配 $A$ 字节。填满余量约需 $F/A$ 秒。取倒数，再乘上每轮的工作量，就得到：

$$
\begin{aligned}
\text{每秒收集次数} &\approx A/F,\\
\text{每秒扫描工作量} &\approx W\cdot A/F.
\end{aligned}
$$

这不是 Go 的精确调度公式。它解释了两个趋势：在 $W$ 和 $A$ 不变时，余量翻倍，收集频率约减半；若总堆不变，存活数据增加则会同时推高 $W$、压低 $F$，每一轮都更贵，下一轮还来得更快。

论文图 8 的比值是 Live/Total，课堂表格用 Live/Free。设存活 640 MB、余量 1280 MB，总堆是 1920 MB：两者分别为 1/3 与 1/2。写“需要三倍内存”时，应说清楚是**总内核堆为存活堆的三倍**，不是把整台机器或所有用户数据乘三。

<form class="rag-reel" id="heap-ratio" tabindex="-1" aria-labelledby="heap-ratio-title">
<div class="rag-toolbar">
<strong id="heap-ratio-title">同一行数据，课件写 0.5，论文为何写 0.33？</strong>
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
<figure class="diagram" id="heap-ratio-full" title="全图 · 找出 640 后面还有多长"><img src="assets/diagrams/heap-ratio.svg" width="480" height="384" alt="左侧是总堆，蓝色存活区不变，绿色余量变大。右侧百分比是论文实测的 GC 成本，不是蓝条占比。" /></figure>
<p><strong>找出 640 后面还有多长</strong>左侧是总堆，蓝色存活区不变，绿色余量变大。右侧百分比是论文实测的 GC 成本，不是蓝条占比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="heap-ratio-1" title="1 / 4　先拿余量做分母"><img src="assets/diagrams/heap-ratio-1.svg" width="480" height="384" alt="总堆 960，减去 640 后余 320。课件用 640 除以 320，得到 2。" /></figure>
<p><strong>先拿余量做分母</strong>总堆 960，减去 640 后余 320。课件用 640 除以 320，得到 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="heap-ratio-2" title="2 / 4　存活和余量各占一半"><img src="assets/diagrams/heap-ratio-2.svg" width="480" height="384" alt="总堆 1280 时，Live/Free 为 1。论文按 Live/Total 计则是 0.5。" /></figure>
<p><strong>存活和余量各占一半</strong>总堆 1280 时，Live/Free 为 1。论文按 Live/Total 计则是 0.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="heap-ratio-3" title="3 / 4　余量变为存活量的两倍"><img src="assets/diagrams/heap-ratio-3.svg" width="480" height="384" alt="总堆 1920 时，课件算 640/1280，得到 0.5。此行的 GC CPU 占比为 9%。" /></figure>
<p><strong>余量变为存活量的两倍</strong>总堆 1920 时，课件算 640/1280，得到 0.5。此行的 GC CPU 占比为 9%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="heap-ratio-4" title="4 / 4　把分母换成总堆"><img src="assets/diagrams/heap-ratio-4.svg" width="480" height="384" alt="仍是最后一行，论文算 640/1920，约 0.33。总堆是存活量的三倍，不是还要追加三倍。" /></figure>
<p><strong>把分母换成总堆</strong>仍是最后一行，论文算 640/1920，约 0.33。总堆是存活量的三倍，不是还要追加三倍。</p>
</div>
</div>
</form>

若记论文比例 $p=L/(L+F)$，课件比例 $q=L/F$，则 $q=p/(1-p)$。**别把行号错开**：论文第二行的 0.50 与课件第三行的 0.5 数字相同，前者分母 1280 是总堆，后者分母 1280 是余量。看 [66:00 的成本模型](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3960) 与 [69:00 的读表问答](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t4140)。这里的 Go 1.10 是非移动标记清扫；课上借其他 GC 讲屏障，不代表 Biscuit 靠复制半空间或改 PTE 实现 Go 写屏障。

平均 GC CPU 占比低，也不能推出尾延迟小。一次请求可能触发多次分配，每次分配承担一点 GC 工作，最后累积到请求级延迟。分配级、系统调用级、请求级最大值分别统计，详见课程资料 §4.4。

例如给 GC 额外延迟的预算是 500 µs。只看到单次分配最大 115 µs，容易预测“绰绰有余”。但一次请求可以经过多次分配，论文中最慢一次 `poll` 就累计了 574 µs，包含它的请求达到 582 µs。**一次分配过关不能替整次请求过关。** 见[逐层拆解](#/c/mit-6.s081-2020/lec/lec20?v=materials&section=poll-delay)和 [72:00 的尾延迟讨论](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t4320)。

### 4.1 为什么没有 GC 的实验，也能测出语言差异？

在同核管道往返实验里，两个进程用一对管道轮流读写 5 字节。稳态没有堆分配。吞吐量 C 为每秒 536193 次，Go 为 465811 次。用 Go 为分母，C 高 **15.11%**；用 C 为分母，Go 低 **13.13%**。这不是“差 1.5 倍”。源码约 1200 行 Go 对 1786 行 C，动态执行却是每轮 5259 条对 4540 条。编译器加的栈检查、写屏障条件、安全检查都可能在没有实际收集时执行。

[75:00 的微基准](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t4500) 与 [93:00 的追问](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t5580)刻意缩小了测试范围。控制变量越严格，能说清的机制越具体；但不能把 15% 当成所有内核路径的价格。完整应用对比另见 [63:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3780) 和精读图 9。

## 5. 五个容易读错的结论

- **“内核性能只差约一成，所以 Go 的语言税就是一成。”** 完整系统还有功能与优化差异；更直接的语言比较是两条受控路径，而它们又不包含 GC。
- **“去掉 GC 就等于没有高级语言成本。”** 稳态不分配的 ping-pong 仍有序言、安全检查、写屏障开关检查等指令。
- **“40 个漏洞会避免，所以 Go 内核没有漏洞。”** 研究另有逻辑错误、无法分类项；unsafe、运行时以及访问控制设计仍需正确。
- **“入口预留让所有请求最终成功。”** 只改变特定内核堆资源不足时的处理；请求可以长时间等待，也有其他错误与物理页分配失败。
- **“用 C 教课，说明 C 总是工程上的最佳选择。”** xv6 要暴露线程、内存等底层实现；工程项目可能恰好希望复用 runtime 隐藏这些细节。

## 6. 自测：用反例检验理解

<details><summary>1. 系统调用累计分配 100 MB，最多只有 1 MB 同时可达，可以只预留 1 MB 吗？</summary>

在相关分配都被正确分析、GC 能及时回收死对象且底层分配条件成立时，峰值原则支持这么做。还要排查对象逃逸、容量扩张、并发工作、尺寸碎片，以及未受预留覆盖的物理页。累计量本身不是预留依据。见课程资料 §2。

</details>

<details><summary>2. 系统调用返回时，把全部预留当作空闲即可吗？</summary>

不行。它可能创建了仍然打开的文件对象等长期状态。论文用 c 保守承接已结束调用的占用；GC 更新精确可知的存活基线。解除“承诺额度”不等于对象已消失。

</details>

<details><summary>3. 写者持锁移除节点后立即释放，为什么读者仍可能 use-after-free？</summary>

读者不拿这把锁，可能在摘除前刚拿到旧指针。锁保护写者之间的更新，不证明旧读者结束。GC／RCU 负责的延迟回收必须另行成立。

</details>

<details><summary>4. 实验测得最大请求 GC 延迟 582 微秒，可以承诺任意请求都不超过它吗？</summary>

不可以。这是给定硬件、版本、对象规模、负载与运行时长内的观测最大值，不是硬实时上界。不同的对象图、堆余量和分配量都可能改变尾部。

</details>

<details><summary>5. 编译器已把 Go runtime 编成机器码，为什么启动时仍要 shim？</summary>

编译不会消除 GC 堆、执行上下文等运行资源需求。普通 runtime 向下层 OS 请求这些资源；裸机环境要由 shim 建立它们。与 xv6 进入 C 前先准备栈是同类依赖问题。见译稿 87:00–93:00。

</details>

<details><summary>6. 某实验 SSD 版 Biscuit 比 Linux 略快，能证明 Go 比 C 更快吗？</summary>

不能。该行主要受 SSD 限制，两者功能和路径也未严格一致。瓶颈不在语言执行速度时，微小吞吐差不能承担语言归因。

</details>

<details><summary>7. 指针已经逃出 h，就能推出十次调用必须预留十份空间吗？</summary>

不能。看接收指针的 `g` 是否在下一轮之前就丢掉它，是否写入全局结构，是否有其他 goroutine 继续使用。逃出一层栈帧与逃出整轮工作是两个不同判断。

</details>

<details><summary>8. 给 GC 多一倍堆，能否保证所有请求的尾延迟都减半？</summary>

不能。更多余量能改变收集频率，但单轮还要看根与对象图，单个请求可能集中承担标记工作。图 8 报 CPU 比例和吞吐量，没有按这四组容量逐组报告请求尾部分布。

</details>

## 7. 衔接后续学习

本讲把“共享对象何时能安全释放”留给[第 23 讲 RCU](#/c/mit-6.s081-2020/lec/lec23?v=notes)，把网络中断与处理工作的负载关系衔接到[第 21 讲网络](#/c/mit-6.s081-2020/lec/lec21?v=notes)。只需动手入口时看[Lab net](#/c/mit-6.s081-2020/lab/net?v=zh)；本讲不另设实验要求。

官方 slides 有多核扩展性页面，但录像约 75:50 跳过，不能当作课堂已经讲解；论文中的 OOM 与目录缓存两项实验则在课程资料 §4.7 补足。先判断材料属于课堂、指定阅读还是未展开的幻灯片，再给结论标证据。

## 来源、版本与许可

- V20：Frans Kaashoek，*6.S081 Fall 2020 Lecture 20: Kernels and High-Level-Languages (HLL)*，[原视频](https://www.youtube.com/watch?v=AAtXWGwxI9k)，94:28；时段按英文自动字幕定位，未逐句核听。视频未确认开放许可；本文的锁等待、对象图和记账例子为编者自绘推演。
- P20：Cutler、Kaashoek、Morris，[Biscuit 论文](https://pdos.csail.mit.edu/6.S081/2020/readings/biscuit.pdf)，OSDI 2018，正文 §1–10，图 1–11 原页已查看；本页推导为编者提炼，不冒充论文原文或新实验。
- F20：MIT 课程团队，[Biscuit FAQ](https://pdos.csail.mit.edu/6.S081/2020/lec/faq-biscuit.txt)，按网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名，全文处理定位见课程资料 §5。
- 未运行论文基准、Biscuit 或 xv6 实验；字幕校订、逐窗口证据和来源 SHA-256 保存于本讲 `sources/`。
