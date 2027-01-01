---
source: MIT 6.S081 Fall 2020 LEC 24 英文自动字幕与课堂画面；2020 年 net、mmap 分支对读
video: Final Q&A lecture · 84:49
license: 视频授权未明确；本文为自主学习笔记
status: 本讲无官方指定阅读；配图是编者推演，不是运行记录
---

# 第 24 讲 · 十个请求都回来了，为什么还有九个进程在等？

**先假设十份回复已在网卡的接收环里，驱动只进了一次中断处理函数。它交出第一份便返回，随后线路上再无新包。谁会来拿另外九份？** 若回答是“下一次中断”，就还欠一个证明：下一次一定会来吗？这是[课堂 66:00 的突发反例](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3960)，并非对真实十个进程到达顺序的预测。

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

这次答疑反复追问的是：**一段代码可以运行到这里时，它究竟拥有哪个对象、处在哪个执行上下文、能依赖什么完成条件？** 网络驱动把这三个问题集中暴露出来；末尾的 mmap 讨论则提醒我们，接口便利性取决于应用的访问方式。

## 先按问题找课堂

点时间回到课堂。若想分清“老师画过”“起点已有”“测试要求”这三件事，另看[精读 §1–7：两个分支的原始测试](#/c/mit-6.s081-2020/lec/lec24?v=materials)。这是编者选读，本讲没有课表指定阅读。

| 要解决的问题 | 课堂位置 |
|---|---|
| 学完本科 OS 后如何继续？ | [00:00–09:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0000) |
| 设备寄存器、RAM 中的 ring 和 DMA 是什么关系？ | [12:00–24:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0720) |
| 为什么发送加锁，接收反而可能不能用同一把锁？ | [24:00–39:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1440) |
| head/tail、DD、EOP、RS 分别在协议中做什么？ | [39:00–57:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t2340) |
| 填好描述符后为什么要屏障？ | [57:00–60:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3420) |
| 描述符、mbuf、socket 队列为什么不能合成一个概念？ | [60:00–72:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3600) |
| 一次中断为什么要处理多个包？扫描整环可行吗？ | [63:00–69:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3780) |
| 读后写为什么不自动写回原处？mmap 改善了什么？ | [72:00–81:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4320) |
| 设备确认中断与 CPU 允许中断有什么区别？ | [81:00–84:49，提问始于约 83:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4860) |

## 1. 网卡和 RAM 里是不是各存一份 ring？

<form class="rag-reel" id="dma-addresses" tabindex="-1" aria-labelledby="dma-addresses-title">
<div class="rag-toolbar">
<strong id="dma-addresses-title">CPU 写一个地址，为什么网卡就能找到整个包？</strong>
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
<figure class="diagram" id="dma-addresses-full" title="全图 · 控制流和数据流分开追"><img src="assets/diagrams/dma-addresses.svg" width="480" height="360" alt="蓝色是 CPU 对设备寄存器的写；紫色是设备寻找描述符；棕色是描述符里的地址关系；绿色是数据流向。" /></figure>
<p><strong>控制流和数据流分开追</strong>蓝色是 CPU 对设备寄存器的写；紫色是设备寻找描述符；棕色是描述符里的地址关系；绿色是数据流向。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dma-addresses-1" title="1 / 4　公布环的位置"><img src="assets/diagrams/dma-addresses-1.svg" width="480" height="360" alt="初始化时，驱动把 RAM 中的环基址和长度等写进设备控制寄存器。寄存器映射在地址空间中，并不因此变成普通 RAM。" /></figure>
<p><strong>公布环的位置</strong>初始化时，驱动把 RAM 中的环基址和长度等写进设备控制寄存器。寄存器映射在地址空间中，并不因此变成普通 RAM。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dma-addresses-2" title="2 / 4　准备某一个槽"><img src="assets/diagrams/dma-addresses-2.svg" width="480" height="360" alt="CPU 准备包和描述符。槽内有数据地址、长度和命令；软件自己另外记住需要回收哪个 mbuf。" /></figure>
<p><strong>准备某一个槽</strong>CPU 准备包和描述符。槽内有数据地址、长度和命令；软件自己另外记住需要回收哪个 mbuf。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dma-addresses-3" title="3 / 4　发布可用范围"><img src="assets/diagrams/dma-addresses-3.svg" width="480" height="360" alt="让描述符及其所指的数据按平台要求可见后，更新 TDT。写 tail 不等于把整包拷贝到寄存器里。" /></figure>
<p><strong>发布可用范围</strong>让描述符及其所指的数据按平台要求可见后，更新 TDT。写 tail 不等于把整包拷贝到寄存器里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dma-addresses-4" title="4 / 4　设备读走数据"><img src="assets/diagrams/dma-addresses-4.svg" width="480" height="360" alt="设备获取描述符并按地址 DMA 读包。图中画的是接口关系，不表示每次必然发起两笔独立总线事务。" /></figure>
<p><strong>设备读走数据</strong>设备获取描述符并按地址 DMA 读包。图中画的是接口关系，不表示每次必然发起两笔独立总线事务。</p>
</div>
</div>
</form>

[15:00 的内存映射寄存器](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0900)和[21:00 的两份 ring 疑问](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1260)其实在说三种存储。设备有寄存器；RAM 有双方按硬件格式访问的收发描述符；驱动还有留给自己的 `tx_mbufs`、`rx_mbufs`。控制器可能内部缓存信息，但驱动并不维护两套相互复制的描述符环。软件数组记的是谁该被回收，描述符记的是设备该到哪里访问数据。

### 同一行 C 代码可能面对两类并发

“这里有并发，所以加锁”缺了一半推理。应先把参与者与共享状态列出来：

| 参与者 | 可能共享的状态 | 当前课堂采用的协调方式 |
|---|---|---|
| 多个发送执行流 | TX 槽位、软件 mbuf 记录、尾部更新 | 发送锁 |
| CPU 与网卡 | 描述符、包缓冲、完成状态 | 设备规定的所有权与完成协议，以及发布次序 |
| 单个接收处理与发送处理 | 本实验收发 ring 状态分离 | 不因为“同属驱动”就共享一把入口锁 |
| 中断输入路径与读取线程 | 若共享输入队列 | 对这份共享队列同步，或采用相应队列协议 |

**判断锁是否必要，靠的是会被并发修改的不变量，而不是函数名。** 软件锁不让网卡停止 DMA；关掉本核中断也不让别的核停止执行。

课堂“不需要接收锁”的前提是本实验同一接收入口不并行重入，且 RX/TX 的相关状态分开。把它推广成“中断处理函数从不需要锁”是错误的。换成多个队列、多个设备或其他可并发调用路径，必须重新画参与者与共享状态。见[27:00 的上下文判断](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1620)和[36:00 的接收锁追问](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t2160)。

### 自锁等待不一定需要两个线程

用一个最小依赖链检查：

1. 外层调用持有锁 L。
2. 外层调用的某个回调再次要求 L。
3. 内层等待 L，而 L 要等内层返回后才由外层释放。

即使只有一个执行流，也已经构成等待环。ARP 回复把这个抽象变成了真实调用链，见[30:00 的回调](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1800)和[33:00 的重复 acquire](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1980)。

<form class="rag-reel" id="arp-reentry" tabindex="-1" aria-labelledby="arp-reentry-title">
<div class="rag-toolbar">
<strong id="arp-reentry-title">为什么没有第二个线程，也能把自己锁住？</strong>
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
<figure class="diagram" id="arp-reentry-full" title="全图 · 把回调画进同一条栈"><img src="assets/diagrams/arp-reentry.svg" width="480" height="360" alt="先假设收发入口都拿同一把非递归锁 L。外层压着锁还没返回，内层发送就来要它。中间的发送辅助函数合并为一行。" /></figure>
<p><strong>把回调画进同一条栈</strong>先假设收发入口都拿同一把非递归锁 L。外层压着锁还没返回，内层发送就来要它。中间的发送辅助函数合并为一行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="arp-reentry-1" title="1 / 4　假设给接收入场加锁"><img src="assets/diagrams/arp-reentry-1.svg" width="480" height="360" alt="外层进入接收函数，持有 L，打算在返回前释放它。此时没有第二个接收实例。" /></figure>
<p><strong>假设给接收入场加锁</strong>外层进入接收函数，持有 L，打算在返回前释放它。此时没有第二个接收实例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="arp-reentry-2" title="2 / 4　ARP 把路径折回来"><img src="assets/diagrams/arp-reentry-2.svg" width="480" height="360" alt="网络栈识别出询问本机地址的请求，需要立刻回复。调用协议栈并没有自动切换到另一个线程。" /></figure>
<p><strong>ARP 把路径折回来</strong>网络栈识别出询问本机地址的请求，需要立刻回复。调用协议栈并没有自动切换到另一个线程。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="arp-reentry-3" title="3 / 4　发送再次申请 L"><img src="assets/diagrams/arp-reentry-3.svg" width="480" height="360" alt="发送也取这把锁。若单纯等待就会自锁；xv6 的 acquire 先检查当前 CPU 是否已持有，于是报错。" /></figure>
<p><strong>发送再次申请 L</strong>发送也取这把锁。若单纯等待就会自锁；xv6 的 acquire 先检查当前 CPU 是否已持有，于是报错。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="arp-reentry-4" title="4 / 4　再检查共享状态"><img src="assets/diagrams/arp-reentry-4.svg" width="480" height="360" alt="本讲假设 RX 不并行重入且它不改 TX 环。接收无需为保护 TX 而全程持有 L；回复进入发送后，才和其他发送者协调。" /></figure>
<p><strong>再检查共享状态</strong>本讲假设 RX 不并行重入且它不改 TX 环。接收无需为保护 TX 而全程持有 L；回复进入发送后，才和其他发送者协调。</p>
</div>
</div>
</form>

**追到真实分支。** `kernel/net.c` 中，`net_rx_arp` 只对格式合格、目标是本机的请求走回复路径；随后经 `net_tx_arp`、`net_tx_eth` 再进入驱动。若只拿一个进来的 UDP 数据报重画调用栈，就会漏掉这条边。`kernel/spinlock.c` 的 `acquire` 在自旋前就检查 `holding(lk)`，所以课堂故障是 `panic("acquire")`，而非实测它真的一直转。

递归锁可改变重复获取的行为，但它不替代对共享状态和调用关系的分析。课堂列出的递归锁、分开锁、不取不必要的锁，是针对已讨论路径的不同安排，不是通用修复菜单。

## 2. tail 已经前进，为什么还要等 DD？

描述符是硬件规定的数据格式；ring 是这些描述符的固定大小数组；寄存器和完成位决定谁能使用哪些槽。普通的取模索引只解决“如何绕回开头”，没有解决“现在能不能改”。

从本讲可抽出两个必须分别满足的条件：

- **空间条件：** 目标槽已经可以复用，没有覆盖设备尚在使用的任务。
- **时间条件：** 设备获知新任务之前，新任务的数据和描述符已经按所需次序准备好。

前者需要检查完成状态，后者涉及发布操作和内存次序。保护多发送者的锁，不能替代其中任何一条。见[42:00 的所有权](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t2520)与[57:00 的发布顺序](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3420)。

<form class="rag-reel" id="tx-wrap" tabindex="-1" aria-labelledby="tx-wrap-title">
<div class="rag-toolbar">
<strong id="tx-wrap-title">TDT 从 15 绕回 0，刚才的包就能释放了吗？</strong>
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
<figure class="diagram" id="tx-wrap-full" title="全图 · 跟踪同一槽的两代任务"><img src="assets/diagrams/tx-wrap.svg" width="480" height="360" alt="环上省略其余编号。tail 标识提交位置；右侧是同一槽的状态变化，前一个 DD 与后一个 DD 对应不同缓冲。" /></figure>
<p><strong>跟踪同一槽的两代任务</strong>环上省略其余编号。tail 标识提交位置；右侧是同一槽的状态变化，前一个 DD 与后一个 DD 对应不同缓冲。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tx-wrap-1" title="1 / 4　槽里曾经放过 A"><img src="assets/diagrams/tx-wrap-1.svg" width="480" height="360" alt="设 TDT 是 15，A 已完成且旧软件记录还在。这才有回收旧 A 的依据。若尚未完成，就不能用新请求覆盖。" /></figure>
<p><strong>槽里曾经放过 A</strong>设 TDT 是 15，A 已完成且旧软件记录还在。这才有回收旧 A 的依据。若尚未完成，就不能用新请求覆盖。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tx-wrap-2" title="2 / 4　准备新任务 B"><img src="assets/diagrams/tx-wrap-2.svg" width="480" height="360" alt="准备 B 的地址、长度、命令等，旧的完成标记不能冒充新任务的完成。此时还未发布给设备。" /></figure>
<p><strong>准备新任务 B</strong>准备 B 的地址、长度、命令等，旧的完成标记不能冒充新任务的完成。此时还未发布给设备。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tx-wrap-3" title="3 / 4　发布后 tail 前进"><img src="assets/diagrams/tx-wrap-3.svg" width="480" height="360" alt="按次序发布，TDT 绕回 0。设备仍可能正从内存取 B。发送调用成功返回，也不能缩短 B 的寿命。" /></figure>
<p><strong>发布后 tail 前进</strong>按次序发布，TDT 绕回 0。设备仍可能正从内存取 B。发送调用成功返回，也不能缩短 B 的寿命。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tx-wrap-4" title="4 / 4　等 B 自己的完成"><img src="assets/diagrams/tx-wrap-4.svg" width="480" height="360" alt="设备按请求回报完成，槽 15 的状态现在才属于 B。课堂代码在以后复用时回收旧对象，回收动作不一定紧随 DD 出现。" /></figure>
<p><strong>等 B 自己的完成</strong>设备按请求回报完成，槽 15 的状态现在才属于 B。课堂代码在以后复用时回收旧对象，回收动作不一定紧随 DD 出现。</p>
</div>
</div>
</form>

[51:00 的描述符图](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3060)里，**EOP、RS、DD 不在问同一件事**。TX 的 EOP 说“这是这个包的末描述符”，不是线上另发的结束信号。RS 要求设备回报处理状态；DD 是描述符完成证据。一个包占一项时容易把边界与完成混为一谈；如果一个包跨多个描述符，两者就更明显地不同。收到本地发送完成也不能证明远端进程已经读取 UDP 数据。

**错序反例。** 假设前一代长度是 59，下一代是 61。先让设备看见 tail，再让它看见新长度，设备就可能按错误长度访问新地址。另一个 CPU 完全没有竞争也能出错。课堂在发布前放屏障，目的在于次序与可见性；不能把普通屏障当作所有平台通用的 DMA 缓存同步。

容易记错的两处边界：

- TX 的当前可提交位置从 `TDT` 取得；不能因为 RX 有“加一”，就在 TX 上机械照搬。
- RX 从 `(RDT + 1) % RX_RING_SIZE` 找下一待检查槽；检查 DD 后才消费，补好新缓冲再把槽交还设备。

这里保留的是阅读代码的定位线索，具体实现要求见[网络实验](#/c/mit-6.s081-2020/lab/net?v=zh)。课堂发送画面还专门用 DD 判断可回收状态，而不单凭 head 的推进推断数据缓冲已经安全可释放。

## 3. 只取一包的接收程序，为什么有时看起来完全正常？

**编者抽象：** 中断是一种“值得检查设备状态”的通知，不能当作数据包计数器。

设接收处理真正开始前，已经有 $k$ 个包到达。若每次中断只取一个，处理后仍有 $k-1$ 个完成项。除非另外证明这些项都会得到后续处理机会，否则算法可能把工作永久留在队列中。

因此，退出接收循环应由“按协议查看下一个槽，没有可消费的完成项”决定，不能由“已响应过一次中断”决定。课堂十个并发请求的反例见[63:00 的接收循环](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3780)与[66:00 的并发追问](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3960)。串行的一问一答测试可能恰好隐藏这个错误。

<form class="rag-reel" id="rx-backlog" tabindex="-1" aria-labelledby="rx-backlog-title">
<div class="rag-toolbar">
<strong id="rx-backlog-title">只处理一个中断，为什么要取三包？</strong>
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
<figure class="diagram" id="rx-backlog-full" title="全图 · 先把环展开"><img src="assets/diagrams/rx-backlog.svg" width="480" height="360" alt="设中断真正开始处理前，槽 15、0、1 依次完成。蓝圆是有完成标志的数据；空表示这里没有新完成项，不表示没有缓冲。" /></figure>
<p><strong>先把环展开</strong>设中断真正开始处理前，槽 15、0、1 依次完成。蓝圆是有完成标志的数据；空表示这里没有新完成项，不表示没有缓冲。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rx-backlog-1" title="1 / 4　先看槽 15"><img src="assets/diagrams/rx-backlog-1.svg" width="480" height="360" alt="设 RDT 原为 14。待检查的是它的后一项。此处为每包一个描述符的情形，A 已可交接。" /></figure>
<p><strong>先看槽 15</strong>设 RDT 原为 14。待检查的是它的后一项。此处为每包一个描述符的情形，A 已可交接。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rx-backlog-2" title="2 / 4　取完 A 再看"><img src="assets/diagrams/rx-backlog-2.svg" width="480" height="360" alt="把 A 的对象交给上层并让已补好缓冲的槽回到可用序列，RDT 到 15。此时下一项绕到 0，B 已经在等。" /></figure>
<p><strong>取完 A 再看</strong>把 A 的对象交给上层并让已补好缓冲的槽回到可用序列，RDT 到 15。此时下一项绕到 0，B 已经在等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rx-backlog-3" title="3 / 4　继续交付 B"><img src="assets/diagrams/rx-backlog-3.svg" width="480" height="360" alt="沿协议向前，B 对应槽 0。处理后再看槽 1，C 的 DD 同样已置位。通知次数无法给出这一信息。" /></figure>
<p><strong>继续交付 B</strong>沿协议向前，B 对应槽 0。处理后再看槽 1，C 的 DD 同样已置位。通知次数无法给出这一信息。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rx-backlog-4" title="4 / 4　消费到边界"><img src="assets/diagrams/rx-backlog-4.svg" width="480" height="360" alt="C 也交出后，检查槽 2 尚无完成项。若另设预算提前退出，就还需保证有后续调度来接手已有工作。" /></figure>
<p><strong>消费到边界</strong>C 也交出后，检查槽 2 尚无完成项。若另设预算提前退出，就还需保证有后续调度来接手已有工作。</p>
</div>
</div>
</form>

即便实验初始化把接收延迟定时器设为 0，也不能推出“每次开始执行接收函数时都只有一个包”。设备提出请求与 CPU 真正进入处理程序之间有间隔，更多完成项可以在间隔中产生。把十包缩成三包甚至两包，反例就能成立。反过来，看到三条完成项也不代表最终会有三个进程醒来：ARP、协议拒绝、找不到 socket 都是可能的去处。详见[精读 §2–3 的 UDP 分派](#/c/mit-6.s081-2020/lec/lec24?v=materials)。

这也解释了为什么课堂对“扫描整环一次”的建议没有直接认可：改变遍历方式，还要重新证明所有权、推进顺序与设备同时到达新数据时的行为。讲者明确没有试过该方案，不能把那段探索性回答摘成标准解法。

> 延伸辨析：循环清理已到达工作解决本例的遗漏问题；高负载下如何限制接收处理占用 CPU，是另一个问题。可回看[第 21 讲笔记](#/c/mit-6.s081-2020/lec/lec21?v=notes)的接收活锁讨论。本讲没有实现有预算的轮询方案。

## 4. 一个 mbuf 里，head 和 buf 为什么缺一不可？

| 对象 | 回答的问题 | 不能替代什么 |
|---|---|---|
| mbuf 的 `buf` | 包的字节实际存在哪里？ | 不是只有一个指针 |
| mbuf 的 `head`、`len` | 这块存储中，目前哪一段是有效数据？ | 不会自动分配 backing store |
| mbuf 的链接 | 包如何在 socket 等软件队列中等待？ | 不是硬件 ring 的格式 |
| 硬件描述符 | 设备到哪里读/写、长度和状态如何交换？ | 不负责上层对象的全部生命周期 |
| `tx_mbufs` 等软件记录 | 某个硬件槽对应哪个需要回收的软件对象？ | 网卡不会自动读取这份 C 指针数组 |

这一分层来自两个生命周期不一致：设备完成接收，不意味着用户马上读取；发送函数返回，也不意味着设备已经用完数据。对象需要活到最后一个使用者结束，而不是活到当前函数返回。对照[54:00 的两个数组](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3240)与[60:00 的 socket 链表](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3600)。

<form class="rag-reel" id="mbuf-zoom" tabindex="-1" aria-labelledby="mbuf-zoom-title">
<div class="rag-toolbar">
<strong id="mbuf-zoom-title">从 head 到 buf：加了三层头，19 字节消息搬了几次？</strong>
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
<figure class="diagram" id="mbuf-zoom-full" title="全图 · 只看前插协议头这段"><img src="assets/diagrams/mbuf-zoom.svg" width="480" height="360" alt="以 net 起点的默认预留空间和测试消息为例，图放大 2048 字节数组中的一小段。head 是地址，len 是从它开始的有效长度。" /></figure>
<p><strong>只看前插协议头这段</strong>以 net 起点的默认预留空间和测试消息为例，图放大 2048 字节数组中的一小段。head 是地址，len 是从它开始的有效长度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mbuf-zoom-1" title="1 / 4　消息进数组"><img src="assets/diagrams/mbuf-zoom-1.svg" width="480" height="360" alt="初始 head 在 buf + 128。把应用的 19 字节复制进来，数据区结束于 147 之前。这里只计算随后加头时的搬动。" /></figure>
<p><strong>消息进数组</strong>初始 head 在 buf + 128。把应用的 19 字节复制进来，数据区结束于 147 之前。这里只计算随后加头时的搬动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mbuf-zoom-2" title="2 / 4　给 UDP 留位置"><img src="assets/diagrams/mbuf-zoom-2.svg" width="480" height="360" alt="把有效起点前移 8，原来那 19 字节还在原处。UDP 长度字段此时应描述 27 字节，而不是最终帧长。" /></figure>
<p><strong>给 UDP 留位置</strong>把有效起点前移 8，原来那 19 字节还在原处。UDP 长度字段此时应描述 27 字节，而不是最终帧长。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mbuf-zoom-3" title="3 / 4　再包 IPv4"><img src="assets/diagrams/mbuf-zoom-3.svg" width="480" height="360" alt="起点再前移 20，IP 总长为 47。此例无 IP 选项，不能把这一步当成通用的固定头长规则。" /></figure>
<p><strong>再包 IPv4</strong>起点再前移 20，IP 总长为 47。此例无 IP 选项，不能把这一步当成通用的固定头长规则。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mbuf-zoom-4" title="4 / 4　最后交给链路"><img src="assets/diagrams/mbuf-zoom-4.svg" width="480" height="360" alt="再放 14 字节，起点到 86，长度到 61。整个前插过程没有再搬那 19 字节，但发送前从用户空间复制的那一次仍然存在。" /></figure>
<p><strong>最后交给链路</strong>再放 14 字节，起点到 86，长度到 61。整个前插过程没有再搬那 19 字节，但发送前从用户空间复制的那一次仍然存在。</p>
</div>
</div>
</form>

[69:00 的指针问题](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4140)可以用一个不变量检查：在预留空间充足的前提下，向前增加 $h$ 字节头，起点减少 $h$、有效长度增加 $h$，因此 `head + len` 不变。与之不同，向末端追加数据才会移动右边界。图中只是 `net` 起点的发送样例；接收初始化用 `mbufalloc(0)`，不可机械套用发送方向的 128。

接收后既然把旧 mbuf 交给网络栈，就不能同时让网卡把下一个包覆盖到它里面。重用的是描述符槽，交给上层的数据对象可以继续存活。这是“槽位复用”和“对象释放”最容易混淆的地方。

## 5. 修改的是第一条记录，为什么写坏的是第二条？

流式 API 隐含维护当前位置，适合连续读写；结构化随机访问需要频繁指定目标位置，指针形式的映射可能更自然。见[72:00 的问题](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4320)、[75:00 的偏移](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4500)与[78:00 的映射示例](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4680)。

课堂反例可浓缩为下面的状态变化，假设读写都成功完成 16 字节：

$$
\text{offset}=0 \xrightarrow{\text{read 16}} 16
\xrightarrow{\text{write 16}} 32.
$$

<form class="rag-reel" id="record-cursor" tabindex="-1" aria-labelledby="record-cursor-title">
<div class="rag-toolbar">
<strong id="record-cursor-title">两条记录，为什么 read、改、write 会毁掉第二条？</strong>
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
<figure class="diagram" id="record-cursor-full" title="全图 · 先画文件游标，再画内存"><img src="assets/diagrams/record-cursor.svg" width="480" height="360" alt="普通文件打开偏移从零开始，不是追加模式，无其他并发 I/O。图中两个箭头分别表示读取与随后写回的位置。" /></figure>
<p><strong>先画文件游标，再画内存</strong>普通文件打开偏移从零开始，不是追加模式，无其他并发 I/O。图中两个箭头分别表示读取与随后写回的位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="record-cursor-1" title="1 / 4　先读第一条"><img src="assets/diagrams/record-cursor-1.svg" width="480" height="360" alt="read 返回 16。第一条记录复制到了用户缓冲，打开文件对象的偏移也推进到了 16。" /></figure>
<p><strong>先读第一条</strong>read 返回 16。第一条记录复制到了用户缓冲，打开文件对象的偏移也推进到了 16。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="record-cursor-2" title="2 / 4　修改内存副本"><img src="assets/diagrams/record-cursor-2.svg" width="480" height="360" alt="程序修改缓冲中的一个字段。文件还没有被写，偏移仍然是 16。缓冲里没有一条能让 write 自动回到原处的指令。" /></figure>
<p><strong>修改内存副本</strong>程序修改缓冲中的一个字段。文件还没有被写，偏移仍然是 16。缓冲里没有一条能让 write 自动回到原处的指令。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="record-cursor-3" title="3 / 4　直接写回"><img src="assets/diagrams/record-cursor-3.svg" width="480" height="360" alt="write 从 16 开始，把改过的 A 覆盖到 B 的位置。若要用普通 Unix 的定位接口，应在写前重新指向第一条。" /></figure>
<p><strong>直接写回</strong>write 从 16 开始，把改过的 A 覆盖到 B 的位置。若要用普通 Unix 的定位接口，应在写前重新指向第一条。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="record-cursor-4" title="4 / 4　另走映射路径"><img src="assets/diagrams/record-cursor-4.svg" width="480" height="360" alt="从原文件重新考虑。若文件偏移 0 的共享映射从 p 开始，第一条记录的字段就按相对 p 的位移定位；何时写回另有规则。" /></figure>
<p><strong>另走映射路径</strong>从原文件重新考虑。若文件偏移 0 的共享映射从 p 开始，第一条记录的字段就按相对 p 的位移定位；何时写回另有规则。</p>
</div>
</div>
</form>

在中间修改内存缓冲，不会自动改变文件偏移。想写回原记录，就必须重新定位，或使用明确定位到该区域的访问方式。mmap 把文件区域放入虚拟地址空间，便于按结构成员访问；它没有让“共享可见”“写回存储”“崩溃后仍保留”变成同一个保证。

**给地址算一次位置。** 编者设每条 16 字节，要改从零数的第 5 条中偏移 4 的字段。映射覆盖到该位置、文件起点偏移为 0，若 `p` 是字节指针，该地址就是 `p + 5 × 16 + 4 = p + 84`。若把 `p` 换成结构指针，指针加法已经按结构大小缩放，不能再把 84 当作结构下标。课堂并未确定首条记录的具体字节编号，这里不拿编者的 4 替代它。

传统 Unix 的 `lseek` 可重定位，但 2020 `mmap` 起点的 `user/user.h` 没有这个系统调用。课堂板书 `munmap(h)` 也不是测试的完整调用，原题有长度参数。顺序复制标准输入时，偏移自动推进反而是优点；对文件内的随机结构访问，映射才更自然。课堂没有覆盖完整缺页实现，参看[精读 §4–7 的 _v1 与 fork_test](#/c/mit-6.s081-2020/lec/lec24?v=materials)和[内存映射实验](#/c/mit-6.s081-2020/lab/mmap?v=zh)。

## 6. 下课后最后一问：确认了中断，CPU 就会再进来吗？

<form class="rag-reel" id="interrupt-receipt" tabindex="-1" aria-labelledby="interrupt-receipt-title">
<div class="rag-toolbar">
<strong id="interrupt-receipt-title">最后一问：谁告诉谁“上一次中断处理过了”？</strong>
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
<figure class="diagram" id="interrupt-receipt-full" title="全图 · 按从上到下读顺序"><img src="assets/diagrams/interrupt-receipt.svg" width="480" height="360" alt="这是对实际分支控制流的补充。图将 CPU 与驱动画在同一列，省略 trap 返回、优先级和使能细节，不是课堂完整板书。" /></figure>
<p><strong>按从上到下读顺序</strong>这是对实际分支控制流的补充。图将 CPU 与驱动画在同一列，省略 trap 返回、优先级和使能细节，不是课堂完整板书。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="interrupt-receipt-1" title="1 / 4　设备提出请求"><img src="assets/diagrams/interrupt-receipt-1.svg" width="480" height="360" alt="在满足相关使能和优先级条件时，设备请求可经平台中断控制器到达相应 CPU。图不表示每个包必然单独进入一次。" /></figure>
<p><strong>设备提出请求</strong>在满足相关使能和优先级条件时，设备请求可经平台中断控制器到达相应 CPU。图不表示每个包必然单独进入一次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="interrupt-receipt-2" title="2 / 4　认领外部中断"><img src="assets/diagrams/interrupt-receipt-2.svg" width="480" height="360" alt="devintr 从 PLIC 认领 IRQ，按设备号分派。认领只告诉软件当前服务谁，不会替驱动消费 RX 槽。" /></figure>
<p><strong>认领外部中断</strong>devintr 从 PLIC 认领 IRQ，按设备号分派。认领只告诉软件当前服务谁，不会替驱动消费 RX 槽。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="interrupt-receipt-3" title="3 / 4　设备侧确认"><img src="assets/diagrams/interrupt-receipt-3.svg" width="480" height="360" alt="e1000_intr 写 ICR，再调用接收函数。设备原因已被确认，并不表示接收工作已经做完，更不是把 CPU 中断使能位置一。" /></figure>
<p><strong>设备侧确认</strong>e1000_intr 写 ICR，再调用接收函数。设备原因已被确认，并不表示接收工作已经做完，更不是把 CPU 中断使能位置一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="interrupt-receipt-4" title="4 / 4　控制器侧完成"><img src="assets/diagrams/interrupt-receipt-4.svg" width="480" height="360" alt="驱动返回后，devintr 对已认领的非零 IRQ 执行完成通知。下一次是否进入仍取决于设备、控制器和 CPU 各自的状态。" /></figure>
<p><strong>控制器侧完成</strong>驱动返回后，devintr 对已认领的非零 IRQ 执行完成通知。下一次是否进入仍取决于设备、控制器和 CPU 各自的状态。</p>
</div>
</div>
</form>

[81:00–84:49 窗口，问题约从 83:00 开始](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4860)。课堂画面中的 `regs[E1000_ICR] = 0xffffffff` 对应设备侧中断原因确认；`kernel/trap.c` 的 `devintr` 还会在设备处理返回后调用 `plic_complete(irq)`。CPU 是否能接受下一次外部中断又有独立条件。把任何一个动作说成“已经把所有中断打开”都会误判。

**反过来查错：** 只看 ICR 操作，就能断言第一轮有几个包吗？不能。确认事件发生在调用接收函数之前。数工作要看描述符，数应用结果要看 socket 和读取者。答疑最后回到了开头的十个请求。

## 自测：先预测错误，再解释修正条件

<details><summary>1. 收发环彼此分开，为什么在接收入口加发送锁仍可能出问题？</summary>

因为接收路径可能通过 ARP 回复再次调用发送函数，进而重复获取同一把非递归锁。问题是调用链和锁的组合，而不是 RX 与 TX 数组重叠。定位：译稿 30:00–39:00。

</details>

<details><summary>2. 发送函数返回成功后，调用者能立即释放包吗？</summary>

不能仅凭函数返回推断设备已完成 DMA。需遵循接口的所有权转移约定，并在设备完成后回收。课堂实现把成功提交的 mbuf 记在对应槽中，之后检查 DD 再释放旧对象。定位：54:00–60:00。

</details>

<details><summary>3. 一个进程发送一个请求能通过，十个并发请求会卡住，首先检查什么？</summary>

检查接收是否只处理一个包、是否在已有完成项时过早退出。多个包可以对应一轮通知；剩余包可能已在 ring 中，但没有新的通知促使错误实现继续取包。定位：63:00–69:00。

</details>

<details><summary>4. 既然 head 指向包数据，删掉 mbuf 的 buf 数组是否等价？</summary>

不等价。head 是地址，buf 是实际存储；若删掉数组，必须有其他实际分配的存储与正确的生命周期，不能仅保留悬空地址。定位：69:00–72:00。

</details>

<details><summary>5. 用锁把发送过程包起来，就能删掉“发布前的内存次序”要求吗？</summary>

不能这样推断。锁主要协调软件发送者；设备不取得这把锁。必须保证设备获知新 tail 时，已能按协议看到描述符和数据。具体锁/屏障能提供哪些次序，要由平台语义决定。定位：57:00–60:00。

</details>

<details><summary>6. 读出第一条记录，修改缓冲，再 write，为什么可能改到第二条？</summary>

read 已推进打开文件对象的当前偏移。修改缓冲不回退偏移，所以 write 从新位置开始。课堂用 16 字节记录说明，随后对比 lseek 与 mmap。定位：72:00–81:00。

</details>

<details><summary>7. 确认网卡的中断原因后，CPU 是否立即响应下一次中断？</summary>

不一定。设备事件状态、平台控制器状态和 CPU 中断使能是不同层次。84:00 画面显示对 E1000_ICR 的确认/清除，不能把它当作 CPU 的中断使能指令。定位：81:00–84:49。

</details>

## 学习路线如何选

学完 xv6 后，可以根据自己最想解释的现象选择一个方向：

- 想理解硬件为何影响软件：体系结构、硬件项目。
- 想把单机机制扩展到多机协作：分布式系统、网络。
- 想研究数据组织和可靠存储：数据库。
- 想讨论隔离、攻击面或形式化保证：安全、系统验证。
- 想探索内核设计本身：研究生 OS 课程与系统论文。

[开场](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0000)谈到 6.033；[03:00 的路线图](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0180)区分本科 6.S081 与当时研究生层次的 6.828，还提到 6.823、6.111、6.172、6.035、6.829、6.830、6.824、6.858 和 6.826。这是 2020 年的安排，不是今天的选课日历。[06:00 的自学建议](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0360)是从 SOSP、OSDI 的论文与报告或 LWN 的 Linux 文章找一个问题，再做一个能观察结果的小项目。

比如从本讲的疑问出发，在自己的记录中分列“接收处理被调用了几次、消费了几项、交给目标 socket 几包、用户读了几次”。对比串行和突发输入，看哪两列最先分离。这个观察练习不增加作业要求。

## 引用与边界

- V24 / C24：Frans Kaashoek，*6.S081 Fall 2020 Lecture 24: Final Q&A lecture*，[课程所链视频](https://www.youtube.com/watch?v=W9m6m0OGNB8)，David Morejon 频道，2020-12-09，84:49。依自动字幕和课堂画面整理，未全片逐句核听；图为编者独立绘制。
- S24：[MIT 2020 官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)，LEC 24 为 Q&A，无指定阅读。本讲没有另造教材章节或论文译文。
- N24：[2020 Lab networking](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html)，核对 ring 索引、DD 和 mbuf 交接；另参 [2020 Lab mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)。对照 `xv6-labs-2020` 的 `net` 起点 `8c336ca9`、`mmap` 起点 `82bc3d5e`，完整提交号见分支选读。课程网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，源码按各自树内 MIT 许可；不将此许可扩展到视频。未运行实验。
- 术语边界：课堂 top/bottom half 用于区分进程/中断上下文，不直接套用所有其他内核的命名；普通屏障不等价于通用 DMA 缓存刷写；Linux 的类似包缓冲常称 `sk_buff`。
- 未定论与缺口：扫描整环替代方案未被讲者验证；部分课程口述编号及首条记录中的具体字节位置无法仅凭字幕确定；设备与平台中断控制器的完整时序未在本讲推演。代码画面属于录课工作树，不能用共享 `e23d53f` 快照冒充它。
