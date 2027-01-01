---
source: 本讲完整英文自动字幕、官方 l-threads.txt、xv6 rev1 §7.1–7.4 与固定 2020 参考源码
video: Lecture 11 Thread Switching · 91:27
status: 以单核 spin 演示为线索，另用双核反例、栈与寄存器推演说明调度；未运行 xv6 或 thread 实验
license: 课程提纲按 CC BY 3.0 US 署名改写；教材、源码与视频边界见页尾
---

# 第 11 讲 · 刚刚从 sched 进去，怎么从另一个进程出来了？

**单核 QEMU，两个进程都叫 `spin`。** 第一次在 `sched` 里停下，PID 是 3，用户程序计数器为 `0x62`。过了一会儿又看见 `usertrap → yield → sched`。这能证明回到了 PID 3 吗？

先预测 `swtch` 里最后一条 `ret` 会跳到哪个函数。若你的答案是 `sched`，再追问一句：这次 `ret` 用的是谁的 `ra`？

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

<form class="rag-reel" id="spin-switch" tabindex="-1" aria-labelledby="spin-switch-title">
<div class="rag-toolbar">
<strong id="spin-switch-title">两次 where 都写着 sched，为什么进程变了？</strong>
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
<figure class="diagram" id="spin-switch-full" title="全图 · 每列是一条执行流"><img src="assets/diagrams/spin-switch.svg" width="510" height="395" alt="竖向看每条调用链的推进，横向看 CPU 改用另一条内核栈。每条横箭头都是一次 swtch，并不直接出入用户态。" /></figure>
<p><strong>每列是一条执行流</strong>竖向看每条调用链的推进，横向看 CPU 改用另一条内核栈。每条横箭头都是一次 swtch，并不直接出入用户态。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spin-switch-1" title="1 / 4　计算被打断"><img src="assets/diagrams/spin-switch-1.svg" width="510" height="395" alt="课堂单核上的 PID 3 被定时器打断，用户 EPC 为 0x62。usertrap 经 yield 调到 sched；仍在 PID 3 的栈上。" /></figure>
<p><strong>计算被打断</strong>课堂单核上的 PID 3 被定时器打断，用户 EPC 为 0x62。usertrap 经 yield 调到 sched；仍在 PID 3 的栈上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spin-switch-2" title="2 / 4　先回调度器"><img src="assets/diagrams/spin-switch-2.svg" width="510" height="395" alt="保存 PID 3 的内核 context，装入 CPU 0 的 context。ret 进入调度器上次调用 swtch 后的位置。" /></figure>
<p><strong>先回调度器</strong>保存 PID 3 的内核 context，装入 CPU 0 的 context。ret 进入调度器上次调用 swtch 后的位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spin-switch-3" title="3 / 4　选择另一个 spin"><img src="assets/diagrams/spin-switch-3.svg" width="510" height="395" alt="调度器这次选到 PID 4。第二次 swtch 保存调度器、恢复 PID 4；ret 回到 PID 4 曾暂停的 sched 里。" /></figure>
<p><strong>选择另一个 spin</strong>调度器这次选到 PID 4。第二次 swtch 保存调度器、恢复 PID 4；ret 回到 PID 4 曾暂停的 sched 里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spin-switch-4" title="4 / 4　才回用户空间"><img src="assets/diagrams/spin-switch-4.svg" width="510" height="395" alt="PID 4 沿自己的 yield、usertrap 返回，最后由 sret 继续它自己的用户循环。PID 3 还在等以后的某次调度。" /></figure>
<p><strong>才回用户空间</strong>PID 4 沿自己的 yield、usertrap 返回，最后由 sret 继续它自己的用户循环。PID 3 还在等以后的某次调度。</p>
</div>
</div>
</form>

课堂观察顺序：[42:00 起，单核启动两个忙循环](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2520)、[45:00 起，devintr 返回 2](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2700)、[48:00 起，PID 3 与 0x62](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2880)、[63:00 起，回到 scheduler](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3780)、[69:00 起，确认 PID 4](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4140)。两次看起来一样的调用链分属两条不同的栈。[精读 §7.2 原图 7.1](#/c/mit-6.s081-2020/lec/lec11?v=materials)用的是 shell 和 cat，不能把图中程序名和这次 GDB 的实际进程混起来。

## 1. 先把三个层次分开

| 层次 | 本讲所指 | 不要混淆为 |
|---|---|---|
| 进程 | 用户地址空间、资源，以及与它对应的内核执行状态 | 一份磁盘上的程序文件 |
| 线程 / 执行流 | 一个顺序执行位置，加上寄存器和栈 | 必须有一份独立代码 |
| CPU | 当前真正执行指令的硬件 | 某个线程永久独占的私有对象 |

一个函数可以由不同内核线程同时调用，因为函数代码可共享；但每条执行流必须有独立的调用栈与运行状态。xv6 的用户进程只有一个用户执行流。课堂所谓“用户线程与内核线程”，描述的是同一进程在两个权限层次的执行阶段，不是两个能同时运行的用户线程。见 [06:00 起，线程是否共享内存](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t0360)、[39:00 起，“每个进程两个线程”的限定](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2340)。

调度与切换也不是同一件事：**调度决定接下来运行谁；切换负责把那个人真正接上 CPU。**`swtch` 不扫描进程表、不选择优先级、不自行设置 `RUNNABLE`。

### 如果两个用户程序都不合作呢？

假定只有一颗核。一个程序一直计算，既不 `sleep`，也不主动让出，调度器本身又不与它同时运行。这时靠谁取得控制权？在 2020 的机器上，本核 CLINT 到期先进入 M 级 `timervec`，再由它发起 S 软件中断。S 级 `devintr` 识别中断位加原因码 1，返回分类值 2，`usertrap` 才可能调用 `yield`。**2 不是硬件原因码，也不表示该选 PID 2。** 后来带 Sstc 的对照版本改为 S 定时器中断、原因码 5，不要混用两套断点。详见[第 9 讲的版本对照](#/c/mit-6.s081-2020/lec/lec09?v=notes)。

三种离开 CPU 的请求要分开：

| 离开原因 | 调用 `sched` 前的状态 | 下一次如何回来 |
|---|---|---|
| 忙循环被抢占，仍想算 | `yield` 写 `RUNNABLE` | 可以被选中，不保证下一轮一定换人 |
| 等控制台输入 | `sleep` 写 `SLEEPING` | 例如输入提交后 `wakeup` 使之可运行，获选后重查条件 |
| 进程退出 | `exit` 写 `ZOMBIE` | 不从这次 `sched` 正常返回；等待父进程回收 |

因此 `exit` 不用空等下个时钟。反过来，如果内核错误地一直屏蔽 S 级中断、不返回用户态也不主动让出，即使 M 级仍能发通知，也不等于 S 级调度能够前进。本课假定硬件本身正确。[12:00 起，定时器抢占](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t0720)、[15:00 起，三个主要状态](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t0900)、[75:00 起，定时器失效的边界](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4500)、[78:00 起，退出是否等时钟](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4680)；[精读 §7.1：何时需要复用 CPU](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

## 2. 同一进程为什么要保留两份寄存器？

用户代码可以在任意指令处被中断；内核线程则是在明确的 `swtch` 函数调用边界暂停。两个暂停位置不同，所以保存协议也不同。

| 保存处 | 回答的问题 | 谁保存 / 恢复？ |
|---|---|---|
| `p->trapframe` | 将来返回用户态，接着执行哪条用户指令、使用哪些用户值？ | `uservec`、`usertrap` 与用户返回路径 |
| `p->context` | 将来继续这条内核调用链，从哪次 swtch 返回？ | `swtch`；首次值由 allocproc 构造 |
| `c->context` | 本核的 scheduler 在哪里暂停了？ | scheduler 与进程线程之间的 swtch |
| 进程内核栈 | 这条内核调用链更早的函数帧是什么？ | 普通函数调用维护；切换时保留原地 |

不要把 `trapframe->epc` 和 `context.ra` 当成同一个地址。课堂的 `epc = 0x62` 位于用户 `spin` 的计算循环；`context.ra` 指向内核的 sched 返回位置。见 [48:00 起，查用户指令](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2880)和 [54:00 起，预读目的 context](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3240)。

**为什么不把 trapframe 直接交给 swtch？** 不是因为存储上绝对不可能合并，而是它们表示两种不同恢复协议。当前内核线程暂停时，用户 trapframe 必须继续保留，不能拿内核寄存器覆盖它。教材的系统说明见[课程资料 §7.2](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

再做一次反向检查：如果刚才中断到来前已经在内核中执行，用户态的 `trapframe` 很可能早已装着尚未返回的系统调用现场。`kernelvec` 要把本次被打断的内核寄存器压在**当前内核栈**上。若之后又调用 `sched`，`p->context` 记的是更深一层的切换点；三份信息可以同时存在。一次恢复时先接回 `sched`，以后再回中断前的内核指令，最后才可能回用户态。它们不是同一个 PC 的冗余副本。

## 3. 只走完 28 条指令，栈已经换了吗？

<form class="rag-reel" id="switch-registers" tabindex="-1" aria-labelledby="switch-registers-title">
<div class="rag-toolbar">
<strong id="switch-registers-title">第 15、16、28、29 条指令之后，栈分别属于谁？</strong>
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
<figure class="diagram" id="switch-registers-full" title="全图 · 栈都留在原地"><img src="assets/diagrams/switch-registers.svg" width="518" height="383" alt="左边是进程 P，右边是本核调度器。图中每个框表示一层调用关系，不表示真实帧大小。箭头标活动 sp 和返回后的 PC。" /></figure>
<p><strong>栈都留在原地</strong>左边是进程 P，右边是本核调度器。图中每个框表示一层调用关系，不表示真实帧大小。箭头标活动 sp 和返回后的 PC。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="switch-registers-1" title="1 / 5　入口处"><img src="assets/diagrams/switch-registers-1.svg" width="518" height="383" alt="call 把 sched 的继续位置写入 ra。sp 仍指向 P 的内核栈，两个参数分别选中待写与待读的 context。" /></figure>
<p><strong>入口处</strong>call 把 sched 的继续位置写入 ra。sp 仍指向 P 的内核栈，两个参数分别选中待写与待读的 context。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="switch-registers-2" title="2 / 5　先走完 14 次保存"><img src="assets/diagrams/switch-registers-2.svg" width="518" height="383" alt="sd 没有把 sp 改成另一个值。此刻 P 的内核返回地址和栈指针等已经保存在内存里。" /></figure>
<p><strong>先走完 14 次保存</strong>sd 没有把 sp 改成另一个值。此刻 P 的内核返回地址和栈指针等已经保存在内存里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="switch-registers-3" title="3 / 5　第一次加载只换 ra"><img src="assets/diagrams/switch-registers-3.svg" width="518" height="383" alt="ld ra, 0(a1) 后，目标已经是 scheduler 内的一条指令，但硬件 sp 仍属于 P。这里是过渡态，不能当成完整线程恢复。" /></figure>
<p><strong>第一次加载只换 ra</strong>ld ra, 0(a1) 后，目标已经是 scheduler 内的一条指令，但硬件 sp 仍属于 P。这里是过渡态，不能当成完整线程恢复。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="switch-registers-4" title="4 / 5　换栈发生在 ret 之前"><img src="assets/diagrams/switch-registers-4.svg" width="518" height="383" alt="下一条 ld sp, 8(a1) 就切换了栈；其后还有 12 次加载。到第 28 条结束，PC 仍指向 swtch 内的 ret。" /></figure>
<p><strong>换栈发生在 ret 之前</strong>下一条 ld sp, 8(a1) 就切换了栈；其后还有 12 次加载。到第 28 条结束，PC 仍指向 swtch 内的 ret。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="switch-registers-5" title="5 / 5　最后才改变 PC"><img src="assets/diagrams/switch-registers-5.svg" width="518" height="383" alt="ret 取恢复出的 ra 作为目标，接回本核 scheduler。它所用的栈早就在第 16 条指令换好了。" /></figure>
<p><strong>最后才改变 PC</strong>ret 取恢复出的 ra 作为目标，接回本核 scheduler。它所用的栈早就在第 16 条指令换好了。</p>
</div>
</div>
</form>

把 `a0`、`a1` 当两支基址指针，暂时不管“进程”这个词。第 1 至 14 条 `sd` 写旧记录，第 15 至 28 条 `ld` 读新记录，第 29 条才是 `ret`。每个字段 8 字节，最后的 `s11` 在偏移 `13 × 8 = 104`，整份 `context` 是 112 字节。一次切换显式写 112 字节、读 112 字节；如图中经调度器做两次，共 448 字节的寄存器保存和加载。**这是指令涉及的数据量，不是 DRAM 流量或切换总开销**，也不包括 trap、栈上已有的帧或页表操作。

在 `swtch(old, new)` 入口，调用者承诺遵守 RISC-V ABI：若某个 caller-saved 值还要跨调用使用，编译器负责保全它。swtch 再保存 `s0–s11`、`sp`、`ra`，就能把这条内核调用链接续起来。

三个关键点：

1. **保存 sp 不等于复制栈。** 旧栈一直在内存里；加载另一个 sp，只是让后续代码改用另一条已有的栈。
2. **保存 ra 不等于保存当前 PC。** swtch 内部的 PC 可预测；真正需要的是返回后的继续位置。`ret` 使用恢复出来的 ra，所以能接续目标线程以前的调用。
3. **不能把这份保存清单套到任意中断。** 用户代码没有预告会在该指令被中断，不能依赖它先保存 caller-saved 值。trap 入口必须采用自己的完整保存协议。

`ra` 在 ABI 中通常归于 caller-saved，但在此处具有特殊用途，因而包含在 context 的 14 项里；不能简单说“这 14 个全是 callee-saved”。`tp` 也不是某个内核线程必须带着迁移的 CPU 身份：线程换核后，要使用新核的 hart ID。

**结果：一次 swtch 看起来从 A 发起、却在 B 中返回。** 若按“当前这次 C 调用必须马上回到原调用者”的直觉调试，会迷失；应把每条栈上的 swtch 当成一个独立的、可能暂停很久的调用。课堂 [57:00 起，14 个寄存器](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3420)、[60:00 起，stepi 28 后查看 sp 和 where](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3600)、[69:00 起，第二次换栈](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4140)。[精读 §7.2：从源码字段核对汇编偏移](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

### 读调试器时，先在纸上写下三条预测

1. 断在第一次 `swtch` **入口**：在这个单核例子中，`a0` 指向 PID 3 的 `context`，`a1` 指向 `cpus[0].context`。用 `x/i` 看**目的记录中的** `ra`，应该落在 `scheduler`。此刻查看硬件 `$ra`，却应回到 `sched`。
2. 断在同一次 `ret` **之前**：看 `$sp` 的范围，应该落在核 0 的 `stack0` 里；此时不靠 `c->proc` 判断当前栈，因为调度器还没执行清空指针的那行代码。
3. 断在第二次 `swtch` **返回前**：核的记录改作保存目标，另一条进程栈成为恢复目标。若被选中的是因 I/O 阻塞的进程，直接返回地址仍可能在 `sched`，再向上才看到 `sleep` 与系统调用，而非 `yield`。若是从未运行过的新进程，直接返回位置才改为 `forkret`。

这是跟读课堂演示的观察方法，不是要求在实验分支里寻找 `spin.c` 或机械套用录课行号。实际调试应从汇编标签开始计数；若断点已经越过首条 `sd`，固定再跨 28 条就会越过 `ret`。中间混合寄存器状态下的栈展开还可能受调试信息影响。见 [72:00 起，阻塞调用链和不复制栈的原因](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4320)。

## 4. 最难的证明：为什么改完 state 仍不能解锁？

关键不变量不是“state 赋值不会撕裂”，而是：**一个可被别核选中的进程，必须已经不再被任何核使用其内核栈，且保存状态完整。**

<form class="rag-reel" id="stack-handoff" tabindex="-1" aria-labelledby="stack-handoff-title">
<div class="rag-toolbar">
<strong id="stack-handoff-title">若把 release 移到 sched 前，哪两根 sp 会相撞？</strong>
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
<figure class="diagram" id="stack-handoff-full" title="全图 · 借栈必须有终点"><img src="assets/diagrams/stack-handoff.svg" width="514" height="383" alt="实线表示当前栈，虚线是锁交出后允许的去向。两颗核各有调度器栈；进程 P 只有一条内核栈。" /></figure>
<p><strong>借栈必须有终点</strong>实线表示当前栈，虚线是锁交出后允许的去向。两颗核各有调度器栈；进程 P 只有一条内核栈。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stack-handoff-1" title="1 / 4　错误时序的起点"><img src="assets/diagrams/stack-handoff-1.svg" width="514" height="383" alt="假设错误实现允许 P 写成 RUNNABLE 就提前放锁。核 0 还没有保存完 context，更没有离开 P 栈。" /></figure>
<p><strong>错误时序的起点</strong>假设错误实现允许 P 写成 RUNNABLE 就提前放锁。核 0 还没有保存完 context，更没有离开 P 栈。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stack-handoff-2" title="2 / 4　另一个核接走 P"><img src="assets/diagrams/stack-handoff-2.svg" width="514" height="383" alt="核 1 若据此恢复 P，它可能读到过期的 context。即使碰巧取得可用的栈指针，现在也有两核能覆盖同一栈。" /></figure>
<p><strong>另一个核接走 P</strong>核 1 若据此恢复 P，它可能读到过期的 context。即使碰巧取得可用的栈指针，现在也有两核能覆盖同一栈。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stack-handoff-3" title="3 / 4　重放，锁覆盖过渡态"><img src="assets/diagrams/stack-handoff-3.svg" width="514" height="383" alt="这次核 0 在 P 栈上保持进程锁。核 1 必须先拿到这把锁才可选择 P，不能根据裸露的状态值接走它。" /></figure>
<p><strong>重放，锁覆盖过渡态</strong>这次核 0 在 P 栈上保持进程锁。核 1 必须先拿到这把锁才可选择 P，不能根据裸露的状态值接走它。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="stack-handoff-4" title="4 / 4　在调度器栈上发布"><img src="assets/diagrams/stack-handoff-4.svg" width="514" height="383" alt="核 0 已在自己的栈上清除 c0.proc，然后释放 P.lock。核 1 现在才能重新取得它，切入 P，等 P 恢复后在核 1 放锁。" /></figure>
<p><strong>在调度器栈上发布</strong>核 0 已在自己的栈上清除 c0.proc，然后释放 P.lock。核 1 现在才能重新取得它，切入 P，等 P 恢复后在核 1 放锁。</p>
</div>
</div>
</form>

先把 `sched` 的防错检查也假想移开，才看得清它在挡什么。考虑下面这个错误的交接协议：

```text
CPU 0：获取 P.lock → P.state = RUNNABLE → 提前释放 P.lock
CPU 1：获取 P.lock → 发现 RUNNABLE → 恢复 P、开始用 P 的栈
CPU 0：仍在 P 的栈上执行 sched / swtch
```

现在两个核同时向同一条栈压入函数帧，而且 CPU 1 甚至可能恢复尚未更新完成的 context。即使 `state` 的每次读写本身都是原子的，也救不了这个错误。

只把实际 `yield` 的 `release` 挪上去，**没必要等到两核真的撞栈**，`sched` 入口的 `holding(&p->lock)` 就会发现前提不成立。相反，不能因为入口会报错而不问：这道检查为什么存在？

正确做法是让进程锁覆盖整个交接区间：

| 转换方向 | 持锁期间完成的事 | 哪个执行流释放？ |
|---|---|---|
| 进程让出 CPU | 设为 RUNNABLE → 保存 context → 换到 scheduler 栈 → 清 `c->proc` | scheduler |
| scheduler 启动进程 | 设为 RUNNING → 设置 `c->proc` → 恢复 context / 栈 | 恢复后的进程路径；首次是 forkret |

因此，可以在持锁的内部过渡期暂时出现“标记 RUNNABLE，但当前核尚未停止执行”的状态；其他合规的观察者必须先取得锁，届时过渡已完成。课程资料 §7.3 给出完整不变量说明。

另一个关键保护是本核关中断。切入 P 时，若 state 已是 RUNNING、寄存器却尚未恢复完整，定时器中断再把“当前寄存器”保存进 P.context，就会损坏它。锁的跨核互斥与获取自旋锁时的本核关中断，处理的是两种不同干扰。

**跨线程交接锁，不等于允许任意跨 CPU 解锁。** 这里进程与本核 scheduler 的切换不换 CPU，锁的获取与对应释放发生在同一个核。固定实现的 `holding()` 记录锁所属 CPU；当进程以后在另一个核恢复，是新核 scheduler 重新获取其锁后再交给它。

时钟路径也要分层：获取自旋锁时暂缓的是可能进入 `yield` 的 S 级处理，不是在切换期间禁用了 M 层 `timervec`。[51:00 起，状态先变而锁不放](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3060)、[63:00 起，清 c->proc](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3780)、[66:00 起，反方向的风险](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t3960)；[精读 §7.3：对外能成立的 RUNNING 与 RUNNABLE 不变量](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

## 5. 如果所有进程都睡了，scheduler 用谁的栈？

<form class="rag-reel" id="scheduler-idle" tabindex="-1" aria-labelledby="scheduler-idle-title">
<div class="rag-toolbar">
<strong id="scheduler-idle-title">所有进程都睡了，谁负责让下一个进程醒来？</strong>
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
<figure class="diagram" id="scheduler-idle-full" title="全图 · 空闲时也需要一条栈"><img src="assets/diagrams/scheduler-idle.svg" width="514" height="373" alt="以 Q 等待终端输入为例。只画进程表里三个相关槽，假定单核、没有其他可运行进程。紫箭头标扫描位置。" /></figure>
<p><strong>空闲时也需要一条栈</strong>以 Q 等待终端输入为例。只画进程表里三个相关槽，假定单核、没有其他可运行进程。紫箭头标扫描位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scheduler-idle-1" title="1 / 4　没有候选人"><img src="assets/diagrams/scheduler-idle-1.svg" width="514" height="373" alt="调度器在自己的栈上循环。c.proc 已经清空，当前没有普通进程，但调度器本身仍在执行。" /></figure>
<p><strong>没有候选人</strong>调度器在自己的栈上循环。c.proc 已经清空，当前没有普通进程，但调度器本身仍在执行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scheduler-idle-2" title="2 / 4　不必借用睡眠者的栈"><img src="assets/diagrams/scheduler-idle-2.svg" width="514" height="373" alt="扫描时逐项取锁、检查、释放。找不到候选人就进入下一轮，在外层打开中断，设备可以让局面改变。" /></figure>
<p><strong>不必借用睡眠者的栈</strong>扫描时逐项取锁、检查、释放。找不到候选人就进入下一轮，在外层打开中断，设备可以让局面改变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scheduler-idle-3" title="3 / 4　换行到来"><img src="assets/diagrams/scheduler-idle-3.svg" width="514" height="373" alt="假设这一轮刚看过 Q，且不在持锁区。输入中断在调度器当前栈上处理，wakeup 把 Q 改成 RUNNABLE。" /></figure>
<p><strong>换行到来</strong>假设这一轮刚看过 Q，且不在持锁区。输入中断在调度器当前栈上处理，wakeup 把 Q 改成 RUNNABLE。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scheduler-idle-4" title="4 / 4　下一轮找到 Q"><img src="assets/diagrams/scheduler-idle-4.svg" width="514" height="373" alt="调度器持 Q 的进程锁标记 RUNNING，登记 c.proc 并切栈。Q 接回原来的 sleep 调用，之后还要按协议重新检查输入。" /></figure>
<p><strong>下一轮找到 Q</strong>调度器持 Q 的进程锁标记 RUNNING，登记 c.proc 并切栈。Q 接回原来的 sleep 调用，之后还要按协议重新检查输入。</p>
</div>
</div>
</form>

直觉上，A 直接切到 B 可以少一次 swtch。问题在于 scheduler 可能暂时找不到 B，还要继续扫描，而 A 的状态可能已经允许其他 CPU 运行它。如果仍借用 A 的内核栈，就又出现栈的归属冲突。

每 CPU 的独立 scheduler 栈提供了明确的接收方：进程交出寄存器和栈的使用权后，本核仍有地方继续运行调度代码。它还让“当前进程退出，后续需要回收资源”的情形更容易组织。见课程资料 §7.1–7.2，图 7.1。

原始 xv6 的 scheduler 逐项扫描进程表，寻找 RUNNABLE 进程。它可能重新选择刚让出的进程；yield 不保证其他进程一定取得过 CPU。策略简单不代表严格的实时公平承诺。若进程 P 在槽 2 让出，调度器会从原来那次调用处接着往下走，检查后面的槽位；它不把 PID 的大小当成排队优先级。扫描一圈若仍只有 P 可运行，它就可以重新得到 CPU。

回到课堂：[24:00 起，每核单独的 scheduler](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t1440)、[27:00 起，两次切换](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t1620)、[33:00 起，阻塞的系统调用](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t1980)。图里的 I/O 时序是编者反例；[精读 §7.2：从 stack0 与 KSTACK 算出两组栈的位置](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

## 6. myproc 能保留，mycpu 为什么不行？

<form class="rag-reel" id="cpu-migrate" tabindex="-1" aria-labelledby="cpu-migrate-title">
<div class="rag-toolbar">
<strong id="cpu-migrate-title">迁核之后，旧的 myproc 和 mycpu 哪个还能用？</strong>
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
<figure class="diagram" id="cpu-migrate-full" title="全图 · 分别问“我是谁”和“我在哪”"><img src="assets/diagrams/cpu-migrate.svg" width="510" height="383" alt="下方始终是同一个进程对象。图中旧 c 被划掉只表示不能再用它回答当前核是谁，不表示原 CPU 结构已被释放。" /></figure>
<p><strong>分别问“我是谁”和“我在哪”</strong>下方始终是同一个进程对象。图中旧 c 被划掉只表示不能再用它回答当前核是谁，不表示原 CPU 结构已被释放。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cpu-migrate-1" title="1 / 4　在核 0 取得两个指针"><img src="assets/diagrams/cpu-migrate-1.svg" width="510" height="383" alt="假设 P 在允许迁移之前取得自身 p 与当前核 c。此刻两条查询都正确，内核 tp 为 0。" /></figure>
<p><strong>在核 0 取得两个指针</strong>假设 P 在允许迁移之前取得自身 p 与当前核 c。此刻两条查询都正确，内核 tp 为 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cpu-migrate-2" title="2 / 4　让出与脱离"><img src="assets/diagrams/cpu-migrate-2.svg" width="510" height="383" alt="P 在时钟中断中让出。核 0 的调度器已清掉当前进程指针，P 的继续位置由自己的 context 和栈保存。" /></figure>
<p><strong>让出与脱离</strong>P 在时钟中断中让出。核 0 的调度器已清掉当前进程指针，P 的继续位置由自己的 context 和栈保存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cpu-migrate-3" title="3 / 4　核 1 选中 P"><img src="assets/diagrams/cpu-migrate-3.svg" width="510" height="383" alt="恢复后的 P 还是同一进程，内核 tp 却应为 1。若继续拿之前的 c 当本核，就会误读或误写核 0 的字段。" /></figure>
<p><strong>核 1 选中 P</strong>恢复后的 P 还是同一进程，内核 tp 却应为 1。若继续拿之前的 c 当本核，就会误读或误写核 0 的字段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cpu-migrate-4" title="4 / 4　重新定位"><img src="assets/diagrams/cpu-migrate-4.svg" width="510" height="383" alt="需要依赖当前 CPU 时，在禁止迁移的区间内重新读 mycpu 并用完，不能把结果跨过一次允许调度的边界。" /></figure>
<p><strong>重新定位</strong>需要依赖当前 CPU 时，在禁止迁移的区间内重新读 mycpu 并用完，不能把结果跨过一次允许调度的边界。</p>
</div>
</div>
</form>

把指针用在错误的时间，就会出现下面的情况：

```text
P 在 CPU 0：c = mycpu()
发生定时器中断，P 让出 CPU
CPU 1 的 scheduler 恢复 P
P 继续使用旧 c，却把 CPU 0 的结构当作“当前 CPU”
```

所以，取当前 CPU 编号或 cpu 指针时，要关闭中断，并覆盖整个依赖“仍在这个核”的使用区间。只保护查数组的瞬间不够。

`myproc()` 在内部短暂关闭中断，取出 `c->proc` 后恢复先前的中断状态。返回的是 P 自己的进程结构；迁移只改变 P 在哪个核执行，不改变 P 的身份，因此这个指针不因迁移而失效。这里不是说任何进程指针都可以无锁访问全部字段，而只是说指针不受此次迁移影响。注意，只清 `SIE` 也不赋予跨主动 `sched` 保留当前 CPU 身份的权利。`sched` 恢复之后会再次调用 `mycpu()`，而不是一直用挂起前保存的 CPU 指针。

课堂对入口的说明见 [45:00 起，相同函数怎么知道代表谁](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t2700)；迁移图是编者的双核补例。[精读 §7.3–7.4：局部 intena 与 trapframe 的两处 tp](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

## 7. 第一次运行，没有旧调用可返回怎么办？

<form class="rag-reel" id="first-context" tabindex="-1" aria-labelledby="first-context-title">
<div class="rag-toolbar">
<strong id="first-context-title">从未调用过 swtch 的进程，第一次 ret 要去哪里？</strong>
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
<figure class="diagram" id="first-context-full" title="全图 · 先造出一次可恢复的内核返回"><img src="assets/diagrams/first-context.svg" width="520" height="387" alt="左边由 allocproc 设置，右边按 fork 的语义准备。两组值同时存在，不能把内核的 ra 当成用户程序的入口。" /></figure>
<p><strong>先造出一次可恢复的内核返回</strong>左边由 allocproc 设置，右边按 fork 的语义准备。两组值同时存在，不能把内核的 ra 当成用户程序的入口。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="first-context-1" title="1 / 4　先造内核状态"><img src="assets/diagrams/first-context-1.svg" width="520" height="387" alt="新进程没有旧调用栈可接续。allocproc 清空 context，让 ra 指向 forkret，sp 指向这个槽位的内核栈顶。" /></figure>
<p><strong>先造内核状态</strong>新进程没有旧调用栈可接续。allocproc 清空 context，让 ra 指向 forkret，sp 指向这个槽位的内核栈顶。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="first-context-2" title="2 / 4　另设用户现场"><img src="assets/diagrams/first-context-2.svg" width="520" height="387" alt="fork 复制父进程已经保存的 trapframe，令子进程的 a0 为 0。原系统调用入口已把用户 EPC 推过 ecall。" /></figure>
<p><strong>另设用户现场</strong>fork 复制父进程已经保存的 trapframe，令子进程的 a0 为 0。原系统调用入口已把用户 EPC 推过 ecall。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="first-context-3" title="3 / 4　第一次被调度"><img src="assets/diagrams/first-context-3.svg" width="520" height="387" alt="调度器恢复这份人工构造的 context。ret 进入 forkret；新进程仍持有进程锁，必须先接手并释放。" /></figure>
<p><strong>第一次被调度</strong>调度器恢复这份人工构造的 context。ret 进入 forkret；新进程仍持有进程锁，必须先接手并释放。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="first-context-4" title="4 / 4　进入用户侧"><img src="assets/diagrams/first-context-4.svg" width="520" height="387" alt="usertrapret 安排地址空间、权限和用户 PC。trampoline 恢复寄存器并 sret，子进程从 fork 的用户返回路径看到 0。" /></figure>
<p><strong>进入用户侧</strong>usertrapret 安排地址空间、权限和用户 PC。trampoline 恢复寄存器并 sret，子进程从 fork 的用户返回路径看到 0。</p>
</div>
</div>
</form>

新进程没有过去的 swtch 调用，所以 `allocproc` 构造一份可供恢复的 context：`ra` 指向 `forkret`，`sp` 指向其内核栈顶。恢复后，ret 跳入 forkret，先完成锁交接，再进入用户返回路径。

还需要区分两种用户初始状态：

- **fork 子进程：** 复制父进程的 trapframe，并调整子进程应见的返回值，接着父进程原来的用户执行位置走。
- **启动时第一个用户进程：** 没有父进程可复制，必须人工设置用户 EPC 与用户栈。

这揭示了一个通用实现思路：**把首次启动表示成一个特别构造的恢复状态，就能复用普通切换路径。**`forkret` 还带有一次性的初始化分支：首个进程先放进程锁，再做可能睡眠的 `fsinit`；启动时的 `main` 没有可按这套协议睡眠和恢复的普通进程上下文。不能误读为每个 fork 子进程都要重新初始化文件系统。

课堂见 [84:00 起，第一次切换](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t5040)、[87:00 起，人工构造 context](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t5220)、[90:00 起，推迟文件系统初始化](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t5400)；[精读 §7.3：协程式往返的例外](#/c/mit-6.s081-2020/lec/lec11?v=materials)。

## 8. 提纲补充与常见误区

官方提纲尾部还有课堂没有展开的几个问题。下面只作必要推理补充，不声称它们是视频中的完整讲授：

- **为什么 sched 只允许持有 p->lock？** 若 P1 持普通自旋锁 L 让出，P2 随后在同一核上获取 L，acquire 会关中断并自旋；P1 无法恢复来释放 L，P2 也无法被定时器抢占，形成死锁。`noff == 1` 是这套调用契约的一项检查；它是关中断嵌套计数，不是通用的“所有锁对象个数”检测器。对应教材 §7.3 与源码 `sched` / `spinlock.c`。
- **为什么 scheduler 要允许设备中断？** 若所有进程都等待 I/O，没有设备完成中断来唤醒它们，扫描进程表不会自动变出 RUNNABLE 进程。固定代码在外层循环调用 `intr_on()`。
- **内核执行中也能抢占吗？** 可以；`kerneltrap` 只在满足条件时调用 yield。被打断的内核寄存器由 `kernelvec.S` 保存在当前内核栈，而不是覆盖已经保存用户状态的 trapframe。更完整的中断保存流程衔接[第 9 讲](#/c/mit-6.s081-2020/lec/lec09?v=notes)。

- **切换为什么不处理浮点？** 本处 xv6 内核代码不使用浮点，给出的切换例程没有处理浮点状态，不能外推成所有 RISC-V 实现都没有这类状态。[75:00 起的问答](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4500)明确限定了场景。
- **多个线程共享地址空间怎么办？** 栈和执行位置仍要各自保存，地址空间却未必要跟着每个执行流独立一份。[81:00 起的 Linux 类比](#/c/mit-6.s081-2020/lec/lec11?v=draft&section=t4860)是在区分这两个维度，不是说 Linux 也用 xv6 的扫描循环。

几条需要随时提醒自己的区别：

| 误解 | 应改成 |
|---|---|
| sleep 和 exit 都调用 yield 函数 | 都会让出 CPU，但固定源码分别设 SLEEPING / ZOMBIE 后调用 sched |
| RUNNABLE 表示“已经在运行” | 表示具备运行条件，正在等调度 |
| 一次系统调用一定切线程 | 可以不阻塞、直接回到原进程 |
| 中断关闭了，就不需要进程锁 | 关中断只限制本核，另一核仍可并行访问 |
| 视频说十毫秒，所以 xv6 时间片是十毫秒 | 课堂是举例；固定 start.c 配置 interval=1000000，注释约为 QEMU 的 0.1 秒 |
| 参考快照就是实验答案所用版本 | 固定提交只供源码核对，录课工作树与 thread 实验分支另有身份 |

## 9. 自测：能否预测失败点？

<details><summary>1. 把 swtch 中保存 sp 的指令删掉，其他寄存器都保存，为什么仍不行？</summary>

目标代码恢复了返回位置，却仍使用另一执行流的栈；它的局部变量、保存值和后续返回地址都无法对应。寄存器组与栈指针必须来自同一条暂停执行流。

</details>

<details><summary>2. 把 yield 的解锁移到 sched 前面，仅单核演示没出错，能证明正确吗？</summary>

不能。多核调度器可能在旧核尚未离开进程栈时接走同一进程。单核运行结果没有覆盖该不变量破坏。

</details>

<details><summary>3. swtch 返回到 sched，是否证明恢复了刚才那个 PID？</summary>

不证明。许多进程会在同一个函数位置暂停；要结合 context、栈和进程身份判断。课堂从 PID 3 切到 PID 4，两者都经过 sched。

</details>

<details><summary>4. P 从 CPU 0 迁到 CPU 1 后，哪些旧值还可靠：myproc 的返回值、mycpu 的返回值、内核 tp？</summary>

myproc 返回的 P 指针仍标识同一个进程；先前的 mycpu 返回值不能继续当“当前 CPU”；内核 tp 应表示新核身份，不能把旧 CPU 的 tp 当成必须恢复的线程私有状态。

</details>

<details><summary>5. 为什么新进程的 context.ra 不直接指向用户 main？</summary>

context 恢复的是内核执行。还必须交接进程锁、安排用户页表与返回权限、从 trapframe 恢复用户状态。直接以普通 ret 跳用户 main 无法完成这些要求。

</details>

<details><summary>6. 所有进程都睡眠时，scheduler 是否也必须找到一个进程才能前进？</summary>

它可以继续在自己的栈上运行扫描循环，并允许设备中断；外部事件处理可以使某个进程变成 RUNNABLE。scheduler 不属于必须有普通进程可运行才存在的执行流。

</details>

<details><summary>7. 在 swtch 入口起算走完 15 条汇编，ra 指向 scheduler，是否已经在调度器栈上？</summary>

没有。14 条保存后第一条加载只换掉 `ra`；第 16 条才从目的 `context` 加载 `sp`。第 28 条之后栈已换，但 PC 还没离开 `swtch`。

</details>

<details><summary>8. 调度器正在扫描时收到 2020 的定时器转发，devintr 返回 2，会再次 yield 吗？</summary>

若在未持锁、`c->proc == 0` 的扫描间隙进入 `kerneltrap`，不满足存在当前 `RUNNING` 进程的条件，不调用 `yield`。核 0 仍可在 `clockintr` 中推进 `ticks` 并唤醒等时钟的进程。处理结束后继续调度器自己的执行。

</details>

## 学习衔接

读[thread 实验说明](#/c/mit-6.s081-2020/lab/thread?v=zh)时，先识别“用户级线程保存恢复”与“内核调度”分别由谁负责，不直接照搬整套内核进程结构。实验思路见[实验指导](#/c/mit-6.s081-2020/lab/thread?v=guide)，本讲未运行实验。

等待条件、丢失唤醒及 sleep/wakeup 锁协议，统一进入[第 13 讲](#/c/mit-6.s081-2020/lec/lec13?v=notes)。本讲教材只覆盖导言与 §7.1–7.4，后续小节不在此重新翻译。

## 来源与阅读范围

- **V11：** Robert Morris，[Lecture 11: Thread Switching](https://youtu.be/vsgrTHY5tkg)，91:27。课堂细节据原语言自动字幕及[本讲译稿](#/c/mit-6.s081-2020/lec/lec11?v=draft)校订；未全片听音，片尾未完问题不补答。双核反例、字节统计、动画为编者推演，不冒充课堂单步结果。
- MIT 课程材料按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名改写，不将该许可延伸到视频。
- **S11：** MIT 2020 [l-threads.txt](https://pdos.csail.mit.edu/6.S081/2020/lec/l-threads.txt)，已读全文；提纲里的拓展与视频本身明确区分。
- **B1：** Cox、Kaashoek、Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，第 7 章导言及 §7.1–7.4，67–71 页。原页与图 7.1 已核对；译文、教材许可在课程资料。
- **C20：**[2020 固定参考提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，已核对 proc.c/h、swtch.S、trap.c、trampoline.S、entry.S、start.c、spinlock.c、kernelvec.S；不是录课工作树或实验分支。
- **定位**：[scheduler、sched、yield、forkret](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L449-L545)、[swtch.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/swtch.S)、[上下文与 trapframe](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.h#L1-L80)、[kerneltrap 与 devintr](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/trap.c#L134-L218)。后年 [Sstc 版](https://github.com/mit-pdos/xv6-riscv/blob/fa2ddcb7ca87a77af579380a6eafd5aff163b44f/kernel/trap.c#L168-L220) 仅用于辨别原因码，并非本讲依据。
- 版本差异以源码中的实际函数为准：进程锁跨 swtch 交接；每 CPU 保存字段为 `context`；内核 tp 保存于 trapframe 的 `kernel_hartid`。原书旧字段与笔误见课程资料编者注。
