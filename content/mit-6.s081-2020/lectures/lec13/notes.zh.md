---
source: MIT 6.S081 Fall 2020 Lecture 13；课堂 UART 教学改写、xv6 rev1 §7.5–7.10 与 e23d53f
video: Sleep & Wakeup · 85:26
license: 编者中文笔记与机制图；教材 MIT 许可见课程资料，课堂实拍按授权用于个人非商业学习。
status: 对照条件锁、进程锁和等待通道，保留能漏掉通知的反例；不是运行日志。
---

# 第 13 讲 · 为什么打一个句点，卡住的输出又动了？

**假设打印 `abc`，刚出来一个 `a` 就停住了。UART 已经发完，`tx_done` 也是 1。再敲一个句点，为什么 `b` 又出来了？** 如果你的答案是“设备没发中断”，先想想：中断发生过、处理程序也运行了，输出仍能停住吗？

`abc` 是便于推演的短例子。课堂实际改坏的是内核等待协议，启动文字、`ls`、更长的 `cat README` 都会在不同位置停住。先复原一次会失败的交错，再用同一条时间线检查正常实现。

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

## 1. 还有一次通知没送到，还是那次通知送早了？

[18:00 教学驱动](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t1080) · [27:00 单参数 broken_sleep](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t1620) · [33:00 改坏输出](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t1980) · [39:00 输入为什么有用](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t2340)

讲台上使用的是[特意改写的 UART](https://pdos.csail.mit.edu/6.S081/2020/lec/l-coordination.c)，一次只交一个字符。写者在锁下检查 `tx_done`，为真才向 THR 交下一字符并把标志清零。`uartintr` 看到 `LSR_TX_IDLE` 就置 1 并通知写者。它也处理输入，所以按键可能顺便让发送方向再检查一次。不要把这个逐字符协议推广成默认驱动或所有 UART 的硬件限制。

<form class="rag-reel" id="uart-gap" tabindex="-1" aria-labelledby="uart-gap-title">
<div class="rag-toolbar">
<strong id="uart-gap-title">打印卡住，为什么按一个句点，屏幕又动了？</strong>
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
<figure class="diagram" id="uart-gap-full" title="全图 · 从上往下读两条时间线"><img src="assets/diagrams/uart-gap.svg" width="480" height="382" alt="第一次通知早于睡眠登记，第二次来自输入中断。能恢复是教学驱动的偶然行为，不能依赖它。" /></figure>
<p><strong>从上往下读两条时间线</strong>第一次通知早于睡眠登记，第二次来自输入中断。能恢复是教学驱动的偶然行为，不能依赖它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="uart-gap-1" title="1 / 4　先把锁交出去"><img src="assets/diagrams/uart-gap-1.svg" width="480" height="382" alt="写者想发送下一字符。它在 UART 锁下看到上一个还未完成，放锁准备调用 broken_sleep。" /></figure>
<p><strong>先把锁交出去</strong>写者想发送下一字符。它在 UART 锁下看到上一个还未完成，放锁准备调用 broken_sleep。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="uart-gap-2" title="2 / 4　中断先插进来"><img src="assets/diagrams/uart-gap-2.svg" width="480" height="382" alt="硬件传完。中断处理程序取得锁，把 tx_done 设为 1，调用 wakeup，但写者仍在运行。" /></figure>
<p><strong>中断先插进来</strong>硬件传完。中断处理程序取得锁，把 tx_done 设为 1，调用 wakeup，但写者仍在运行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="uart-gap-3" title="3 / 4　随后才登记"><img src="assets/diagrams/uart-gap-3.svg" width="480" height="382" alt="写者按旧判断进入睡眠。此刻发送器空闲、条件为真，已经没有新的发送任务保证下一次中断。" /></figure>
<p><strong>随后才登记</strong>写者按旧判断进入睡眠。此刻发送器空闲、条件为真，已经没有新的发送任务保证下一次中断。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="uart-gap-4" title="4 / 4　一次无关的输入"><img src="assets/diagrams/uart-gap-4.svg" width="480" height="382" alt="输入也进入 uartintr。它再次发现发送器空闲，这一回能找到睡眠者；输出于是有机会继续。" /></figure>
<p><strong>一次无关的输入</strong>输入也进入 uartintr。它再次发现发送器空闲，这一回能找到睡眠者；输出于是有机会继续。</p>
</div>
</div>
</form>

错误组合是**自己先 release、再 broken_sleep、回来后 acquire**。即使三句相邻，其他核仍可插入；放掉本核最后一层自旋锁也可能重新开中断。`broken_sleep` 自己拿了进程锁，并不能弥补之前的空隙。以下五个问题要分开答：

| 问题 | 教学版里的对象 | 它不负责什么 |
|---|---|---|
| 可以发送了吗？ | 条件 `tx_done != 0` | 不决定哪个进程先运行 |
| 谁能查、改、消费条件？ | 条件锁 L：`uart_tx_lock` | 不是等待者名单 |
| 该通知谁？ | channel：`&tx_chan` | 不存数据，不累积次数，也不读该地址里的值 |
| 谁保护睡眠登记？ | P：这个等待者的 `p->lock` | 不代替驱动的条件锁 |
| 调度器能选它吗？ | `SLEEPING → RUNNABLE → RUNNING` | 可运行还不是已经运行 |

内核 `sleep(chan, lock)` 不是用户程序按 tick 暂停的 `sleep(n)`。这里的 `wakeup(chan)` 只检查**当时**睡在这个地址上的进程，不为未来保存一次机会。反过来，通知早于检查并不总出错：若条件已经变真且仍为真，写者第一次检查就不用睡。

## 2. 只把一条 acquire 往前挪，凭什么消掉竞态？

[30:00 持锁睡的死结](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t1800) · [45:00 原子性的含义](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t2700) · [48:00 两把锁的顺序](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t2880) · [教材 §7.5–7.6 的四版信号量](#/c/mit-6.s081-2020/lec/lec13?v=materials)

如果为了防止中断插队，干脆不放 L 就睡呢？通知者也要 L，拿不到它就不能更新条件。等待者在等通知，通知者在等等待者还锁。实际 xv6 还会拒绝带额外自旋锁进 `sched`。正确办法是让 `sleep` 知道 L 是哪一把，并在允许生产者继续前，先取得另一把能阻止它漏查自己的锁。

<form class="rag-reel" id="handover-window" tabindex="-1" aria-labelledby="handover-window-title">
<div class="rag-toolbar">
<strong id="handover-window-title">源码明明先 release(lk)，凭什么叫“原子地睡眠”？</strong>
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
<figure class="diagram" id="handover-window-full" title="全图 · 看谁有权观察"><img src="assets/diagrams/handover-window.svg" width="480" height="384" alt="蓝色、绿色是等待者这边的持锁区间，橙色是通知方持有条件锁。即使能先改变条件，也不能提前查完这个进程。" /></figure>
<p><strong>看谁有权观察</strong>蓝色、绿色是等待者这边的持锁区间，橙色是通知方持有条件锁。即使能先改变条件，也不能提前查完这个进程。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="handover-window-1" title="1 / 4　条件锁守住判断"><img src="assets/diagrams/handover-window-1.svg" width="480" height="384" alt="R 持有 L，检查条件为假。按协议通知者要在同一把 L 下改变条件，暂时无法推进。" /></figure>
<p><strong>条件锁守住判断</strong>R 持有 L，检查条件为假。按协议通知者要在同一把 L 下改变条件，暂时无法推进。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="handover-window-2" title="2 / 4　锁的交集"><img src="assets/diagrams/handover-window-2.svg" width="480" height="384" alt="R 取得自己的进程锁 P。此时仍握有 L，不能出现“两把都没有”的瞬间。" /></figure>
<p><strong>锁的交集</strong>R 取得自己的进程锁 P。此时仍握有 L，不能出现“两把都没有”的瞬间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="handover-window-3" title="3 / 4　放 L，但 P 还没放"><img src="assets/diagrams/handover-window-3.svg" width="480" height="384" alt="W 可以持 L 更新条件。它在 wakeup 中检查 R 的状态前还得拿 P，这一步被挡住了。" /></figure>
<p><strong>放 L，但 P 还没放</strong>W 可以持 L 更新条件。它在 wakeup 中检查 R 的状态前还得拿 P，这一步被挡住了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="handover-window-4" title="4 / 4　切走后才交出 P"><img src="assets/diagrams/handover-window-4.svg" width="480" height="384" alt="R 记录通道和 SLEEPING，切到调度器。等调度器放 P，W 才能检查并把匹配的 R 改为 RUNNABLE。" /></figure>
<p><strong>切走后才交出 P</strong>R 记录通道和 SLEEPING，切到调度器。等调度器放 P，W 才能检查并把匹配的 R 改为 RUNNABLE。</p>
</div>
</div>
</form>

**把证明写成反证。** 假设 R 在持 L 检查为假之后睡下，W 随后使条件成立且未被别人消费，W 的 `wakeup` 却在登记之前查过 R。W 要改变条件，必先在 R 放 L 之后取得 L；R 放 L 前已经持有 P；W 检查 R 又必须取得 P；P 到 R 登记并切出后才释放。于是 W 必在登记之后检查 R，与假设矛盾。若 W 在 R 检查**之前**更新，R 在 L 内就会看到更新。这里假定双方遵循同一条件锁、同一通道的协议，并不承诺每个等待者都公平地得到资源。

<details><summary>把交接区印在一张时间线上</summary>

![条件锁与进程锁的重叠交接](assets/lock-handoff.svg)

色带表示阻止通知者漏查这个进程的保护范围，不表示进程在整个睡眠期间一直持锁。

</details>

醒来时也要走完另一半：调度器持 P 恢复 R；R 从 `sched` 返回，清 `chan`，普通情形先放 P，再取 L，带着 L 回到调用者。**如果持 P 等 L，会和正持 L 查 P 的通知者形成反向锁序。** 若 `L == P`，如这版 `wait`，两段换锁都跳过；重复 acquire 同一自旋锁本身就是错误。

## 3. 把状态写好以后，为什么还不准立即解锁？

[00:00 进程锁跨切换](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t0000) · [06:00 单核死锁](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t0360) · [09:00 时钟救不了谁](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t0540) · [第 11 讲上下文切换](#/c/mit-6.s081-2020/lec/lec11?v=materials)

刚才的证明需要调度器代为放 P。用 `yield` 做对照最直接：如果线程刚写完 `RUNNABLE` 就解锁，在 `swtch` 之前，它自己还在哪里执行？

<form class="rag-reel" id="stack-transfer" tabindex="-1" aria-labelledby="stack-transfer-title">
<div class="rag-toolbar">
<strong id="stack-transfer-title">状态已经是 RUNNABLE，旧核还在执行吗？</strong>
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
<figure class="diagram" id="stack-transfer-full" title="全图 · 把“可运行”和“离栈”拆开"><img src="assets/diagrams/stack-transfer.svg" width="480" height="360" alt="上方是两个 CPU，下方只画线程 T 和 CPU 0 调度器的栈。箭头终点表示当前在用的栈。" /></figure>
<p><strong>把“可运行”和“离栈”拆开</strong>上方是两个 CPU，下方只画线程 T 和 CPU 0 调度器的栈。箭头终点表示当前在用的栈。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stack-transfer-1" title="1 / 4　先改状态"><img src="assets/diagrams/stack-transfer-1.svg" width="480" height="360" alt="T 在 CPU 0 的 yield 中持有 P，把自己记作可运行。CPU 0 仍在 T 的内核栈上执行。" /></figure>
<p><strong>先改状态</strong>T 在 CPU 0 的 yield 中持有 P，把自己记作可运行。CPU 0 仍在 T 的内核栈上执行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stack-transfer-2" title="2 / 4　试一次过早解锁"><img src="assets/diagrams/stack-transfer-2.svg" width="480" height="360" alt="若此刻让 CPU 1 的调度器选中 T，它可能在 CPU 0 尚未保存完上下文时就恢复同一线程。" /></figure>
<p><strong>试一次过早解锁</strong>若此刻让 CPU 1 的调度器选中 T，它可能在 CPU 0 尚未保存完上下文时就恢复同一线程。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stack-transfer-3" title="3 / 4　回到真实切换"><img src="assets/diagrams/stack-transfer-3.svg" width="480" height="360" alt="保留 P，swtch 保存 T 的上下文，恢复 CPU 0 的调度器上下文。调度器换用自己的栈。" /></figure>
<p><strong>回到真实切换</strong>保留 P，swtch 保存 T 的上下文，恢复 CPU 0 的调度器上下文。调度器换用自己的栈。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="stack-transfer-4" title="4 / 4　现在才能接手"><img src="assets/diagrams/stack-transfer-4.svg" width="480" height="360" alt="调度器清除本核的当前进程指针、放 P。CPU 1 可以拿锁、选中 T，恢复它不再与别人共用的栈。" /></figure>
<p><strong>现在才能接手</strong>调度器清除本核的当前进程指针、放 P。CPU 1 可以拿锁、选中 T，恢复它不再与别人共用的栈。</p>
</div>
</div>
</form>

线程、调度器在同一核上交接 P。不是让另一颗核替它解开一把属于本核的自旋锁。通知本身也不把 CPU 递给睡眠者；`wakeup` 只是持 P 改为 `RUNNABLE`，另一次调度才会把它改到 `RUNNING`。

再反过来想：如果除了 P 还握着自旋锁 X 呢？在单核上，T1 带 X 交出 CPU，T2 想取得 X，`acquire` 的 `push_off()` 已关闭本核中断。T2 等 T1 放锁，T1 却得等 T2 交出 CPU；不能指望时钟强迫 T2 让路。`sched` 会检查持有 P、`noff == 1`、状态不是 RUNNING、且中断已关。`noff` 是关中断的嵌套层数，不是一张具体锁的清单。

## 4. 如果保证没有漏通知，为什么还必须用 while？

[42:00 两个写者争一个发送位置](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t2520) · [51:00 移到管道](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t3060) · [54:00 醒后重取锁](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t3240)

漏通知发生在**睡进去之前**，而 `while` 防的是**醒回来之后**条件又变假。设一个写者只交来一个字节，两个读者都已登记，且写端仍开。预测哪几个进程会变成可运行，哪几个能读到数据。

<form class="rag-reel" id="one-byte" tabindex="-1" aria-labelledby="one-byte-title">
<div class="rag-toolbar">
<strong id="one-byte-title">wakeup 唤醒两个读者，要不要准备两份数据？</strong>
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
<figure class="diagram" id="one-byte-full" title="全图 · 给每个读者画一个位置"><img src="assets/diagrams/one-byte.svg" width="480" height="360" alt="上方只画管道的五个槽。下方圆点是读者，不是字节。一次广播之后两个读者都得在 L 下重新判断。" /></figure>
<p><strong>给每个读者画一个位置</strong>上方只画管道的五个槽。下方圆点是读者，不是字节。一次广播之后两个读者都得在 L 下重新判断。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-byte-1" title="1 / 4　都在等数据"><img src="assets/diagrams/one-byte-1.svg" width="480" height="360" alt="没有数据且仍有写端，A、B 都在相同 channel 睡眠，没谁占着管道锁。" /></figure>
<p><strong>都在等数据</strong>没有数据且仍有写端，A、B 都在相同 channel 睡眠，没谁占着管道锁。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-byte-2" title="2 / 4　一次广播"><img src="assets/diagrams/one-byte-2.svg" width="480" height="360" alt="写者加一个字节，通知等待者。调度器现在有两名候选，但还没有把字节分给任何人。" /></figure>
<p><strong>一次广播</strong>写者加一个字节，通知等待者。调度器现在有两名候选，但还没有把字节分给任何人。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-byte-3" title="3 / 4　先到者消费"><img src="assets/diagrams/one-byte-3.svg" width="480" height="360" alt="A 先恢复并拿回 L，读走 x。B 虽然已经被唤醒，仍然没保证能读到数据。" /></figure>
<p><strong>先到者消费</strong>A 先恢复并拿回 L，读走 x。B 虽然已经被唤醒，仍然没保证能读到数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-byte-4" title="4 / 4　迟到者重查"><img src="assets/diagrams/one-byte-4.svg" width="480" height="360" alt="A 放锁后 B 才能检查。管道又空了，写端未关，所以 B 再睡；如果写端已全关，就要考虑 EOF。" /></figure>
<p><strong>迟到者重查</strong>A 放锁后 B 才能检查。管道又空了，写端未关，所以 B 再睡；如果写端已全关，就要考虑 EOF。</p>
</div>
</div>
</form>

| 使用点 | 循环里为什么继续等 | 条件锁 | channel | 谁通知 |
|---|---|---|---|---|
| 管道读 | 空而且还可能写入 | `pi->lock` | `&pi->nread` | 写者或关闭写端者 |
| 管道写 | 满，尚未判定应放弃 | `pi->lock` | `&pi->nwrite` | 读者或关闭读端者 |
| 取睡眠锁 | `lk->locked` 仍为真 | 内部 `lk->lk` | `lk` | `releasesleep` |
| 2020 `wait` | 有孩子但没找到僵尸，且未被终止 | 父进程自己的锁 | 父进程地址 `p` | 子退出时的 `wakeup1` |

**空不一定是 EOF，满也不一定要报错。** 管道有剩余数据时，即使写端全关也可先读；读尽且写端全关才结束。固定 2020 `pipewrite` 是在满缓冲的 `while` 内检查 `readopen == 0` 或 `killed` 并返回 −1，不能把它概括成每次写入前必定检测断开的读端。用 [§7.7 读写计数与取模动画](#/c/mit-6.s081-2020/lec/lec13?v=materials)比较槽号都为 510 的满和空。

睡眠锁是另一层用途。`lk->lk` 只保护 `locked` 与 `pid` 的短期检查或修改；逻辑持有者并不一直握着内部自旋锁。B 可以拿到内部锁、发现资源正归 A、调用 `sleep(lk, &lk->lk)`；A 可以在保持逻辑独占时等待磁盘。释放方清标志、清 PID、通知再解开内部锁。指定源码 `sleeplock.c` 的两层归属见资料页，不是把这份源码当作课堂 UART 驱动。

## 5. 孩子先叫醒父亲，后写 ZOMBIE，真的没有空隙吗？

[60:00 退出者自己能做的清理](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t3600) · [63:00 僵尸状态](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t3780) · [66:00 original_parent](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t3960) · [69:00 唤醒顺序](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t4140)

父可能晚很久才调用 `wait`。负责保存过去事实的是 `ZOMBIE` 和 `xstate`，不是那次 `wakeup1`。先讨论父已经睡、孩子正常退出且父子关系没有变的情形。

<form class="rag-reel" id="zombie-publication" tabindex="-1" aria-labelledby="zombie-publication-title">
<div class="rag-toolbar">
<strong id="zombie-publication-title">先唤醒父进程，为什么不会回收一个还在运行的孩子？</strong>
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
<figure class="diagram" id="zombie-publication-full" title="全图 · 把通知和检查分开"><img src="assets/diagrams/zombie-publication.svg" width="480" height="379" alt="设孩子退出状态为 7，父提供有效地址。父真正检查孩子的条件，比“被唤醒”多过一道子锁。" /></figure>
<p><strong>把通知和检查分开</strong>设孩子退出状态为 7，父提供有效地址。父真正检查孩子的条件，比“被唤醒”多过一道子锁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zombie-publication-1" title="1 / 4　已有一个等待者"><img src="assets/diagrams/zombie-publication-1.svg" width="480" height="379" alt="父已在 wait 中睡下并切出。子完成可以自己做的清理，按父锁、子锁的顺序进入退出尾声。" /></figure>
<p><strong>已有一个等待者</strong>父已在 wait 中睡下并切出。子完成可以自己做的清理，按父锁、子锁的顺序进入退出尾声。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zombie-publication-2" title="2 / 4　专用通知先发生"><img src="assets/diagrams/zombie-publication-2.svg" width="480" height="379" alt="子持两锁调用 wakeup1，父可以被标为 RUNNABLE。此刻子还没有把自己改成僵尸。" /></figure>
<p><strong>专用通知先发生</strong>子持两锁调用 wakeup1，父可以被标为 RUNNABLE。此刻子还没有把自己改成僵尸。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zombie-publication-3" title="3 / 4　发布后再切换"><img src="assets/diagrams/zombie-publication-3.svg" width="480" height="379" alt="子写 xstate 和 ZOMBIE，放父锁，再持子锁进 sched。父就算已经切回来，也不能越过子锁。" /></figure>
<p><strong>发布后再切换</strong>子写 xstate 和 ZOMBIE，放父锁，再持子锁进 sched。父就算已经切回来，也不能越过子锁。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zombie-publication-4" title="4 / 4　由父进程收尾"><img src="assets/diagrams/zombie-publication-4.svg" width="480" height="379" alt="调度器放开子锁，父取得它并检查。此例先写回状态 7，再清理子进程资源与槽位。" /></figure>
<p><strong>由父进程收尾</strong>调度器放开子锁，父取得它并检查。此例先写回状态 7，再清理子进程资源与槽位。</p>
</div>
</div>
</form>

`wait` 先拿父锁，再拿子锁；`exit` 进入最后一段也按父到子的顺序拿。`wakeup1` 已经握有目标父锁，只检查 `p->chan == p` 且正在睡眠；通用 `wakeup` 会扫表并再取进程锁，不能直接替代。`exit` 在放父锁之前就已写下 `ZOMBIE`，而真正回收还要等调度器放掉子锁。**先通知不是先准许别人在退出者脚下拆栈。**

- **自己能做的先做。** 关闭文件、释放 cwd 的引用，安排孩子改由 init 收养。若写端只能由父 `wait` 时关闭，父可能先在读端等 EOF，等不到就永远走不到 `wait`。这就是教材习题 2 的反例。
- **留下能让别人收尾的记录。** 父找到僵尸后先保存 PID，有非零目标地址时先尝试复制退出状态。若复制失败，`wait` 返回 −1，不能把这次失败当成已经成功回收。成功后才 `freeproc`；此版在 `procinit` 为槽预分配内核栈，回收用户页、页表、trapframe 并重置槽，不是逐次释放那页内核栈。
- **父也可能在退出。** 2020 代码在自己的锁下暂存 `original_parent` 再放锁，以便随后加锁、解锁针对同一个对象，而不是两次读到不同的 `p->parent`。若已被转给 init，旧目标可能得到多余的通知；源码还在取得这一组锁之前另行通知 init，避免拿子锁回头拿祖先锁。课堂没有给完整的重挂竞争证明，这部分按源码注释辨读，不能用新版 `wait_lock` 解释。

## 6. kill 到底能保证哪一步？

[72:00 请求终止](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t4320) · [75:00 管道与控制台](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t4500) · [78:00 磁盘等待与 init](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t4680) · [84:00 P/V](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t5040)

`kill` 不是替另一个核执行 `exit`。它拿目标的进程锁，置 `killed`；若目标正在睡，直接把状态改为 `RUNNABLE`。这不是一次调用通用 `wakeup` 的广播。目标在合适位置自己结束，最后还要有人回收。

<form class="rag-reel" id="kill-two-paths" tabindex="-1" aria-labelledby="kill-two-paths-title">
<div class="rag-toolbar">
<strong id="kill-two-paths-title">kill 已令进程可运行，为什么下一步却可能又是 sleep？</strong>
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
<figure class="diagram" id="kill-two-paths-full" title="全图 · 比较两条系统调用栈"><img src="assets/diagrams/kill-two-paths.svg" width="480" height="386" alt="左边等空管道，右边等已提交的磁盘请求。这里假定 kill 到达时，两个目标都已经睡下。" /></figure>
<p><strong>比较两条系统调用栈</strong>左边等空管道，右边等已提交的磁盘请求。这里假定 kill 到达时，两个目标都已经睡下。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kill-two-paths-1" title="1 / 4　阻塞点不同"><img src="assets/diagrams/kill-two-paths-1.svg" width="480" height="386" alt="读者在等一个字节，磁盘请求者在等设备归还缓冲区。两者都暂时不占 CPU。" /></figure>
<p><strong>阻塞点不同</strong>读者在等一个字节，磁盘请求者在等设备归还缓冲区。两者都暂时不占 CPU。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kill-two-paths-2" title="2 / 4　收到 kill"><img src="assets/diagrams/kill-two-paths-2.svg" width="480" height="386" alt="在各自的进程锁下，killed 被置位，睡眠者变得可运行。没有替它们直接完成系统调用。" /></figure>
<p><strong>收到 kill</strong>在各自的进程锁下，killed 被置位，睡眠者变得可运行。没有替它们直接完成系统调用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kill-two-paths-3" title="3 / 4　重检等待条件"><img src="assets/diagrams/kill-two-paths-3.svg" width="480" height="386" alt="管道仍空时，读者可发现 killed 并返回；磁盘的 b-&gt;disk 仍为 1，驱动的循环会再次等待。" /></figure>
<p><strong>重检等待条件</strong>管道仍空时，读者可发现 killed 并返回；磁盘的 b-&gt;disk 仍为 1，驱动的循环会再次等待。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kill-two-paths-4" title="4 / 4　再回到安全点"><img src="assets/diagrams/kill-two-paths-4.svg" width="480" height="386" alt="磁盘中断报告完成并通知后，驱动方可收尾。走完不可中断的工作，回到 usertrap 才处理退出。" /></figure>
<p><strong>再回到安全点</strong>磁盘中断报告完成并通知后，驱动方可收尾。走完不可中断的工作，回到 usertrap 才处理退出。</p>
</div>
</div>
</form>

更微妙的反例来自教材 §7.9：读者在管道锁下检查 `killed` 为假，另一核此时拿 P 设置 `killed`，看到目标还没睡，便没有状态可改；读者接着进入 `sleep`。**这里没有违反第 2 节关于普通生产者的证明，因为 kill 根本不拿管道的条件锁。** 若一直没有数据也没人关写端，它可能长时间注意不到终止请求。习题 4 要处理这一窗口；习题 5 还要面对磁盘操作如何安全中止，二者不是同一个问题。

最后不要把调度、退出、关机混作一个动作。正常进程退出后，init 负责回收被收养的孩子；这个版本禁止 init 自行退出。文件系统还涉及正在进行的多步更新，见[81:00 关机追问](#/c/mit-6.s081-2020/lec/lec13?v=draft&section=t4860)和[第 14 讲文件系统](#/c/mit-6.s081-2020/lec/lec14?v=notes)。

## 易错点速查

| 误解 | 更准确的判断 |
|---|---|
| 有 while 就不会漏通知 | while 处理醒后条件变化；进入睡眠前的空隙要靠锁交接 |
| wakeup 已经发生，之后 sleep 会立刻返回 | wakeup 不为未来保存通知 |
| wakeup 返回说明目标已经运行 | 只是把匹配睡眠者改为可运行 |
| 睡眠时仍拿着条件锁 | sleep 中间交出条件锁，返回前再取回 |
| 内核中的任何时间都能由时钟抢占 | 持有或等待自旋锁时本核中断关闭 |
| kill 成功意味着目标已释放所有资源 | 请求、目标退出、父进程回收是不同阶段 |
| 用当前 GitHub proc.c 就能解释 2020 每一行 | 必须核对父锁、wakeup1、sleep 特殊分支等版本差异 |

## 自测：尝试用交错顺序作答

<details><summary>1. 把 sleep 中“取得 P、释放 L”对调，且 L 与 P 不同，哪里会出错？</summary>

释放 L 后、取得 P 前，通知者可以取得 L、修改条件，再取得 P；因为等待者尚未设置 SLEEPING，通知者什么也不做。等待者随后取得 P 并睡眠。两把锁都存在，但没有重叠，仍然漏通知。

</details>

<details><summary>2. 已唤醒两个读者，但管道只来一个字节，可以把 while 改为 if 吗？</summary>

不可以。第一个读者在条件锁下消耗字节，第二个真正拿到锁时条件可能又为假。必须重新检查，而不是根据已经被唤醒就直接消费数据。

</details>

<details><summary>3. 把 UART 的 channel 从 &amp;tx_chan 换成 &amp;tx_done 能否工作？</summary>

在地址生命周期适当、所有 sleep/wakeup 使用同一个新值的前提下，可以。channel 是标识；tx_done 的值才是条件。不能把 channel 改成 tx_done 的当前数值，然后让它随 0/1 变化。

</details>

<details><summary>4. 父进程还没调用 wait，孩子就退出了，是否丢失了退出事件？</summary>

不会。孩子保留为 ZOMBIE，退出状态也保存着。未来 wait 在锁下扫描能发现并回收它。这里不是让 wakeup 帮忙记住历史。

</details>

<details><summary>5. 已持有父进程锁，能否直接调用通用 wakeup(parent) 替代 wakeup1？</summary>

在本讲固定 2020 实现中不能。通用 wakeup 会遍历并取得每个进程锁，碰到已经持有的锁就出问题；wakeup1 是专门在目标父锁已持有时使用的辅助函数。

</details>

<details><summary>6. 已被 kill 的磁盘等待者再次 sleep，是否一定是实现漏写检查？</summary>

不一定。本版本有意等磁盘请求及当前系统调用完成，以免中途破坏文件系统操作。若要支持更快取消，必须设计完整的中止/清理协议，而不是只往每个循环里加 return。

</details>

<details><summary>7. 唤醒方已经改完条件，释放 L 后才通知，是否必然漏掉 R？</summary>

不必然。教材 §7.6 脚注明确允许这种顺序。关键是检查与改变条件仍受同一 L 保护，通知仍在这次修改之后且通道有效；即使资源已被别人消费，R 返回后也会在 L 下重查。不能据此省掉条件锁或把通知挪到改变条件之前。

</details>

## 接着检验自己的推理

[课程资料](#/c/mit-6.s081-2020/lec/lec13?v=materials)保留调度章后半的完整翻译与 8 道习题。试给 `sleeplock`、管道、`wait` 各写一条正确交错，再分别漏掉一把锁，看哪个观察者先看到不该看到的状态。当日还发布了 [Lab lock](#/c/mit-6.s081-2020/lab/lock?v=zh)，但本讲没有逐行演示该实验。

## 来源、版本与许可

- Robert Morris，[Sleep & Wakeup](https://www.youtube.com/watch?v=gP67sJ4PTnc)，2020-10-21。课堂演示与时段据本讲译稿、既有课堂资料；未重新核音，视频许可未明确。[提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-coordination.txt)及[教学改写](https://pdos.csail.mit.edu/6.S081/2020/lec/l-coordination.c)用于区分演示与默认驱动。
- [rev1 教材](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf) §7.5–7.10，MIT 许可见课程资料。[proc.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c)、[pipe.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/pipe.c)、[sleeplock.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/sleeplock.c)、[spinlock.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/spinlock.c)、[trap.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/trap.c)、[virtio_disk.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/virtio_disk.c) 固定在 `e23d53f`，不是实验分支或录课树。
- 机制图、交错与算例由编者绘制。没有运行 xv6、复现故障或提交实验。
