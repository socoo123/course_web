---
source: MIT 6.S081 Fall 2020 LEC 9 字幕、官方提纲／板书，xv6 rev1 第 5 章及固定 2020 源码
video: Interrupts · Frans Kaashoek · 97:18
status: 以 2020 控制台和机器定时器为主线；算例与动画为编者推演，未运行 xv6
license: 课程提纲按 CC BY 3.0 US 署名改写；教材与源码版本见页尾
---

# 第 9 讲 · 还没人按键，为什么 UART 中断了？

**shell 刚打出提示符，CPU 就收到了 UART 中断。** 你在 `uartgetc` 处停下，读到的却是 −1。要是把它当成一次无效通知，删掉后面的发送代码，会有哪个字符一直排着队？

先假设 UART 当时能收下 `$`，却暂时收不下紧跟着的空格，之后没有其他输出。`init` 打开控制台、两次 `dup(0)`，shell 继承的 0、1、2 因而都能通往这台设备。`sh.c` 用 `fprintf(2, "$ ")` 打印提示符，用户库的 `putc` 每次只 `write` 一个字节。`sys_write` 经 `filewrite` 找到登记在 `devsw` 中的 `consolewrite`；从这里起，才真正要和慢设备打交道。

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

## 1. 两个字节，三个完成时刻

<form class="rag-reel" id="prompt-flight" tabindex="-1" aria-labelledby="prompt-flight-title">
<div class="rag-toolbar">
<strong id="prompt-flight-title">还没有人按键，UART 为什么会打断 CPU？</strong>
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
<figure class="diagram" id="prompt-flight-full" title="全图 · 读四条时间线"><img src="assets/diagrams/prompt-flight.svg" width="500" height="366" alt="同一列不代表精确同一时刻。沿蓝色的美元符、绿色的空格各走一次。虚线表示设备与终端独立推进，不是又一次系统调用。" /></figure>
<p><strong>读四条时间线</strong>同一列不代表精确同一时刻。沿蓝色的美元符、绿色的空格各走一次。虚线表示设备与终端独立推进，不是又一次系统调用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prompt-flight-1" title="1 / 4　先写美元符"><img src="assets/diagrams/prompt-flight-1.svg" width="500" height="366" alt="用户库把提示符拆成两次单字节写。第一字节经过 consolewrite，由 uartputc 存入软件发送队列。" /></figure>
<p><strong>先写美元符</strong>用户库把提示符拆成两次单字节写。第一字节经过 consolewrite，由 uartputc 存入软件发送队列。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prompt-flight-2" title="2 / 4　第一次启动发送"><img src="assets/diagrams/prompt-flight-2.svg" width="500" height="366" alt="如果 LSR 的位 5 为 1，uartstart 取出队首交给 THR。此时软件队列可以已经空了，终端却还没画出字符。" /></figure>
<p><strong>第一次启动发送</strong>如果 LSR 的位 5 为 1，uartstart 取出队首交给 THR。此时软件队列可以已经空了，终端却还没画出字符。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prompt-flight-3" title="3 / 4　空格先排队"><img src="assets/diagrams/prompt-flight-3.svg" width="500" height="366" alt="假定这次接口还忙，uartstart 返回。没人要求第二次 write 等到屏幕画完；shell 可以转去等输入。" /></figure>
<p><strong>空格先排队</strong>假定这次接口还忙，uartstart 返回。没人要求第二次 write 等到屏幕画完；shell 可以转去等输入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prompt-flight-4" title="4 / 4　没有输入也能推进"><img src="assets/diagrams/prompt-flight-4.svg" width="500" height="366" alt="发送侧就绪触发中断。uartgetc 返回 −1 只结束接收循环，后面的 uartstart 仍可送出空格。" /></figure>
<p><strong>没有输入也能推进</strong>发送侧就绪触发中断。uartgetc 返回 −1 只结束接收循环，后面的 uartstart 仍可送出空格。</p>
</div>
</div>
</form>

- **设备通知 CPU 的路**：外部中断经 PLIC 送达，驱动得知“现在值得检查”。
- **字节实际走的路**：软件访问 UART 的寄存器。发送方向写 `THR`；接收方向从 `RHR` 读。即使寄存器偏移同为 0，方向也不同。

因此 `-1` 只表示**此刻没有可取的输入**。当前这次 `uartintr` 仍得试着把队首空格送出去。若删掉这一步、又没有别的调用者来启动发送，空格可能一直留在软件队列。这是假定设备与进程相对速度后构造的反例，不是说每次打印都恰有两次中断。

一次控制台输出可以先后经过三道边界：

1. **进程已提交字节**：内核已经从用户缓冲区取得字节，放进软件队列或交给设备。
2. **设备可接收下一个字节**：UART 的发送保持寄存器／FIFO 有可用位置。
3. **字节已在外部呈现**：串行传输、终端绘制等外部活动已推进到相应阶段。

这三个时刻不相同。`write` 返回不要求屏幕恰好已经画出字符；`uartstart` 检查的 `LSR` 位 5 表示发送保持接口可接收，不是“整条输出流水线全部空闲”。把三者混为一谈，会误以为每个字符的系统调用都必须等待一次中断。

![中断通知与字节传输的两条路径](assets/io-boundaries.svg)

*编者自绘：仅画控制台 I/O 的数据与通知边界。图中的双向数据箭头概括输入和输出，不表示两个方向共用一份软件队列。*

**中断是通知，不是字符本身。** CPU 从 `scause` 知道发生了外部中断，从 PLIC claim 得到设备编号，再由驱动读取 UART 寄存器。字符不会装在 `scause` 或 IRQ 编号里。

回到课堂：[45:00 起，控制台文件描述符](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t2700)、[48:00 起，写入与软件队列](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t2880)、[57:00 起，先走接收分支](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3420)、[60:00 起，教师改正这条路径](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3600)。[精读 §5.1–5.2：偏移 0 的两种访问与发送完成](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

## 2. 32 格能放下 32 个字节吗？

<form class="rag-reel" id="tx-wrap" tabindex="-1" aria-labelledby="tx-wrap-title">
<div class="rag-toolbar">
<strong id="tx-wrap-title">写位置比读位置小，队列里还有几个字节？</strong>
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
<figure class="diagram" id="tx-wrap-full" title="全图 · 先看占用，再看下标"><img src="assets/diagrams/tx-wrap.svg" width="500" height="380" alt="绿点是仍需发送的槽。蓝点标下一次读，橙点标下一次写；两者相等时表示空。右边只放大绕回处。" /></figure>
<p><strong>先看占用，再看下标</strong>绿点是仍需发送的槽。蓝点标下一次读，橙点标下一次写；两者相等时表示空。右边只放大绕回处。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tx-wrap-1" title="1 / 5　在 30 号槽相遇"><img src="assets/diagrams/tx-wrap-1.svg" width="500" height="380" alt="从一次合法的空队列状态开始。假设设备暂时忙，接下来几次入队都没有带来出队。" /></figure>
<p><strong>在 30 号槽相遇</strong>从一次合法的空队列状态开始。假设设备暂时忙，接下来几次入队都没有带来出队。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tx-wrap-2" title="2 / 5　连续写入 A 和 B"><img src="assets/diagrams/tx-wrap-2.svg" width="500" height="380" alt="A 占 30，B 占 31。写索引加二再模 32，下一格是 0，不是数组外的 32。" /></figure>
<p><strong>连续写入 A 和 B</strong>A 占 30，B 占 31。写索引加二再模 32，下一格是 0，不是数组外的 32。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tx-wrap-3" title="3 / 5　再写一个 C"><img src="assets/diagrams/tx-wrap-3.svg" width="500" height="380" alt="现在 w 只有 1，却不能说队列空了。按消费顺序展开是 30、31、0，共三格。" /></figure>
<p><strong>再写一个 C</strong>现在 w 只有 1，却不能说队列空了。按消费顺序展开是 30、31、0，共三格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tx-wrap-4" title="4 / 5　设备取走队首"><img src="assets/diagrams/tx-wrap-4.svg" width="500" height="380" alt="假设这次只能送一个字节。uartstart 把 A 暂存到局部变量，推进 r，通知可能的等待者，再写 THR。" /></figure>
<p><strong>设备取走队首</strong>假设这次只能送一个字节。uartstart 把 A 暂存到局部变量，推进 r，通知可能的等待者，再写 THR。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="tx-wrap-5" title="5 / 5　再填 29 个字节"><img src="assets/diagrams/tx-wrap-5.svg" width="500" height="380" alt="若之后一直没有出队，B、C 加上 29 个新字节一共占 31 格。下一次写将碰到 r，因此这已是满队列。" /></figure>
<p><strong>再填 29 个字节</strong>若之后一直没有出队，B、C 加上 29 个新字节一共占 31 格。下一次写将碰到 r，因此这已是满队列。</p>
</div>
</div>
</form>

这两件事常被错误地当成一种机制：

| 问题 | 机制 | 不能替代的东西 |
|---|---|---|
| 生产者和消费者速度不同 | 有限缓冲区 | 缓冲不会自动防止索引竞争 |
| 两个核同时操作共享状态 | 锁 | 锁不会凭空增加队列容量 |
| 当前没有数据或没有空位 | `sleep`／`wakeup` 与条件重查 | 唤醒不等于得到一份独占数据 |
| 同一核持锁时又被相同锁的中断处理程序打断 | 合适范围的关中断 | 关本核中断不会停止其他核 |

### 留一格如何区分空与满

固定 2020 `uart.c` 的读、写索引都保持在 $[0,N)$，其中 $N=32$：

$$
\text{empty}: r=w,\qquad
\text{full}: (w+1)\bmod N=r.
$$

当前排队字符数可写成 $(w-r+N)\bmod N$，最大为 $N-1=31$。例如 $r=30,w=1$，有效元素依次位于 30、31、0，共三个，不能直接用 `w > r` 判断是否有数据。

**推导留一格的必要性：** 若允许再存第 32 个字符，写索引将追上读索引；而这个状态已被用来表示空。除非额外记录计数或满标志，否则只能保留一个槽位。这个结论只针对本版本的模索引实现，不能机械套到使用单调计数器的其他版本。

### 等待的是条件，不是变量会自动通知

`sleep(&uart_tx_r, &uart_tx_lock)` 中，`&uart_tx_r` 是等待通道的身份。变量值变化不会自动唤醒进程；消费端必须显式调用对应的 `wakeup`。

唤醒只把等待者变成可运行。多个等待者可能一起醒来，其中一个先占走了空间；因此恢复运行后仍需在锁保护下重查条件，不能把 `while` 换成只判断一次的 `if`。

**还要检查调用者是否带着别的锁。** 只看 `uartputc`，睡眠参数确实允许中断处理程序取得 `uart_tx_lock`。但在本页固定快照里，若从 `consolewrite` 带着 `cons.lock` 来，且实际进入了“满”分支，就会出现另一条静态推论：

| 位置 | 仍持有的自旋锁 | `noff`（进入前为 0） |
|---|---|---:|
| `consolewrite` 开始复制 | `cons.lock` | 1 |
| `uartputc` 发现满 | 再加 `uart_tx_lock` | 2 |
| `sleep` 先取得进程锁 | 再加 `p->lock` | 3 |
| `sleep` 释放传入的锁 | `cons.lock`、`p->lock` | 2 |

于是 `sched` 要求的 `noff == 1` 不成立，会走到 `panic("sched locks")` 的检查。这是带前提的**源码推演**，不声称这次课堂、某个 QEMU 配置或某个实验确实填满过缓冲区。把这一段同[第 11 讲的交接条件](#/c/mit-6.s081-2020/lec/lec11?v=notes)对读，便能区分“传进来的锁已经放了”和“可以安全调度”。

回到课堂：[51:00 起，判满与启动](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3060)、[66:00 起，上下半部并发](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3960)、[69:00 起，等待通道](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t4140)、[87:00 起，sleep 释放哪把锁](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t5220)。[精读 §5.2–5.3：驱动与等待者的交界](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

## 3. 输入已回显，为什么 read 还没返回？

<form class="rag-reel" id="edit-commit" tabindex="-1" aria-labelledby="edit-commit-title">
<div class="rag-toolbar">
<strong id="edit-commit-title">看见了 ls，为什么 shell 还在睡？</strong>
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
<figure class="diagram" id="edit-commit-full" title="全图 · 看同一个字符的三种身份"><img src="assets/diagrams/edit-commit.svg" width="500" height="369" alt="终端出现、内核暂存、对读者可见，可能发生在不同时间。图中 ↵ 表示一个换行字节，索引指向边界而非刚写的格。" /></figure>
<p><strong>看同一个字符的三种身份</strong>终端出现、内核暂存、对读者可见，可能发生在不同时间。图中 ↵ 表示一个换行字节，索引指向边界而非刚写的格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="edit-commit-1" title="1 / 5　打错一个字母"><img src="assets/diagrams/edit-commit-1.svg" width="500" height="369" alt="空缓冲上键入 l、x。中断处理程序已经回显并暂存两字节，但 r 与 w 仍相等。" /></figure>
<p><strong>打错一个字母</strong>空缓冲上键入 l、x。中断处理程序已经回显并暂存两字节，但 r 与 w 仍相等。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="edit-commit-2" title="2 / 5　退格不必通知读者"><img src="assets/diagrams/edit-commit-2.svg" width="500" height="369" alt="e 回退一格，终端也擦掉 x。内存中的旧位模式无需清零，缩小有效区间就够了。" /></figure>
<p><strong>退格不必通知读者</strong>e 回退一格，终端也擦掉 x。内存中的旧位模式无需清零，缩小有效区间就够了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="edit-commit-3" title="3 / 5　改成 s"><img src="assets/diagrams/edit-commit-3.svg" width="500" height="369" alt="s 复用刚才那格。屏幕上已有完整命令名，内核却还允许继续编辑。" /></figure>
<p><strong>改成 s</strong>s 复用刚才那格。屏幕上已有完整命令名，内核却还允许继续编辑。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="edit-commit-4" title="4 / 5　回车才提交"><img src="assets/diagrams/edit-commit-4.svg" width="500" height="369" alt="回车经规范化变成换行。先写入第三格，再推进 w 并调用 wakeup；读者可能还没再次得到 CPU。" /></figure>
<p><strong>回车才提交</strong>回车经规范化变成换行。先写入第三格，再推进 w 并调用 wakeup；读者可能还没再次得到 CPU。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="edit-commit-5" title="5 / 5　只复制一个字节"><img src="assets/diagrams/edit-commit-5.svg" width="500" height="369" alt="假设 shell 是唯一读者。gets 用单字节 read 取 l，r 前进到 1；其余字节等下一次调用。" /></figure>
<p><strong>只复制一个字节</strong>假设 shell 是唯一读者。gets 用单字节 read 取 l，r 前进到 1；其余字节等下一次调用。</p>
</div>
</div>
</form>

控制台输入的三个索引分别是：

- `r`：读者下一次取字符的位置。
- `w`：已经提交、可交付给读者的边界。
- `e`：正在编辑的输入末尾。

普通 `l` 到达后可以立即回显，并使 `e` 前进；但 `w` 不一定跟着动。这样用户还能退格或用 Control-U 撤销当前尚未提交的输入。换行、Control-D 或缓冲区满时，代码把 `w` 推进到 `e` 并唤醒读者。

因此，三个观察可以同时为真：**屏幕上已经显示 `l`；内核已保存 `l`；shell 的 `read` 仍在等待。** 不需要假设中断没收到，也不能以此认定调度器有 bug。

输入和输出的“满”也不能混同：输出上半部可以让写入进程睡眠；输入中断处理程序不会在满缓冲上睡眠等 shell，它必须快速结束当前处理。在 `console.c` 中，输入使用无符号计数器，**访问数组时**才取模 128。忽略计数器回绕或按无符号差计算，`w-r` 是已提交未读量，`e-w` 是编辑量，二者之和 `e-r` 可以等于 128，满时普通新输入不再追加。与留一格的 UART 发送队列恰好不同。回显走 `consputc`，例如退格对应“退一格、打空格、再退一格”。

若输入已提交 `ls` 加换行这三个字节，`gets` 顺利完成时会得到三次各 1 字节的读结果，最后在用户数组里补 `0`。中断处理程序既不知道这个用户数组的地址，也不负责补那个 `0`。读者如果还没到，数据也可以先在内核里等。

回到课堂：[18:00 起，驱动的两种上下文](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t1080)、[21:00 起，为什么不能用当前页表](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t1260)、[72:00 起，shell 成为消费者](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t4320)、[75:00 起，回显和提交](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t4500)。[精读 §5.1：Control-D 为何令读索引回退](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

## 4. 两个核都进了 devintr，谁该读 UART？

<form class="rag-reel" id="plic-claim" tabindex="-1" aria-labelledby="plic-claim-title">
<div class="rag-toolbar">
<strong id="plic-claim-title">两个核都收到通知，会把同一个按键读两遍吗？</strong>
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
<figure class="diagram" id="plic-claim-full" title="全图 · 通知不是分配结果"><img src="assets/diagrams/plic-claim.svg" width="500" height="373" alt="本例两核都允许 UART，核 0 先成功认领。读 claim 与写 complete 采用本核同一个 MMIO 地址。字符另从 UART 读取。" /></figure>
<p><strong>通知不是分配结果</strong>本例两核都允许 UART，核 0 先成功认领。读 claim 与写 complete 采用本核同一个 MMIO 地址。字符另从 UART 读取。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="plic-claim-1" title="1 / 4　一个请求，两处通知"><img src="assets/diagrams/plic-claim-1.svg" width="500" height="373" alt="来源优先级 1 高于两个 S 上下文的门限 0。两核都可能进入外部中断处理，尚不能据此确定服务者。" /></figure>
<p><strong>一个请求，两处通知</strong>来源优先级 1 高于两个 S 上下文的门限 0。两核都可能进入外部中断处理，尚不能据此确定服务者。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="plic-claim-2" title="2 / 4　先读的核取得 10"><img src="assets/diagrams/plic-claim-2.svg" width="500" height="373" alt="核 0 的 claim 返回 UART0_IRQ。此读具有副作用，这个待处理请求不再给另一核认领。" /></figure>
<p><strong>先读的核取得 10</strong>核 0 的 claim 返回 UART0_IRQ。此读具有副作用，这个待处理请求不再给另一核认领。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="plic-claim-3" title="3 / 4　稍晚的核读到 0"><img src="assets/diagrams/plic-claim-3.svg" width="500" height="373" alt="假定没有其他来源。核 1 不调用 UART 驱动也不写 complete。这个分支仍向上返回外部中断分类 1。" /></figure>
<p><strong>稍晚的核读到 0</strong>假定没有其他来源。核 1 不调用 UART 驱动也不写 complete。这个分支仍向上返回外部中断分类 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="plic-claim-4" title="4 / 4　完成后才可再报"><img src="assets/diagrams/plic-claim-4.svg" width="500" height="373" alt="核 0 运行 uartintr 后写回来源 10。以后若仍有新工作，设备可以再请求；这不保证每个事件都单独排队。" /></figure>
<p><strong>完成后才可再报</strong>核 0 运行 uartintr 后写回来源 10。以后若仍有新工作，设备可以再请求；这不保证每个事件都单独排队。</p>
</div>
</div>
</form>

“我已经开中断了”通常信息不足。应当指出具体是哪一层：

| 层次 | 2020 实现中的证据 | 它决定什么 |
|---|---|---|
| UART | `uartinit` 写 IER | 设备是否生成相关通知 |
| PLIC 来源 | `plicinit` 设置非零优先级 | 这个来源是否有可投递优先级 |
| PLIC 每 hart 上下文 | `plicinithart` 设置 enable 与门限 | 哪些来源可以通知该 hart 的 S 上下文 |
| CPU 分类使能 | `start` 设置 `sie` | CPU 允许哪些 supervisor 中断类别 |
| CPU 当前接收条件 | `sstatus.SIE`、特权级、委派状态 | 此时能否进入相应 trap |
| 软件入口 | `stvec` 与入口汇编 | 接收后有没有正确保存并分派 |

`plic_claim` 是认领，`plic_complete` 是通知处理结束；它们不是同一个动作。可能多个核被通知，但同一个待处理来源不会因此交给每个核重复服务一次。若 claim 返回 0，`devintr` 不会把 0 当作 UART 编号去处理。

**两个限制：** PLIC 保留 pending 不等于拥有无限事件队列；设备缓冲仍可能溢出。`intr_off` 也只影响本核对应的中断接收条件，既不会冻结硬件，也不会把别的核都停下。

**把层次落到地址上。** 此机的 UART 源为 10，virtio 磁盘为 1；S 级来源掩码是 `(1 << 10) | (1 << 1) = 0x402`，不是 `10 | 1`。`PLIC_SCLAIM(h)` 在 `0x0c000000 + 0x201004 + h × 0x2000`，因此核 0、核 1 分别读 `0x0c201004`、`0x0c203004`。谁读出 10，谁处理并在自己的地址写回 10；若只有磁盘待认领，读到的 1 则是磁盘号。不能把这些值当成键码。

回到课堂：[15:00 起，PLIC 路由](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t0900)、[33:00 起，CPU 寄存器](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t1980)、[39:00 起，设备与 PLIC](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t2340)、[42:00 起，每 hart 初始化](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t2520)、[87:00 起，认领问答](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t5220)。[精读 §5.1、§5.3：接收循环与并发](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

## 5. UART 唤醒了 shell，sret 就回 shell 吗？

设核 0 正在 `scheduler` 中扫描，`c->proc == 0`；shell 睡在输入通道上。此时按回车。若把“当前进程就是收件人”写进处理程序，连可用的当前进程都找不到。正确的落点先是 `cons.buf`。

**本节是对指定源码及官方提纲的补读。** 视频重点走了 `usertrap` 与驱动路径，并未逐条演示提纲里 `kernelvec` 保存、恢复汇编的全部过程。

如果中断发生在内核，CPU 已使用内核页表和一份可用的内核栈；`kernelvec` 因而不必再照搬从用户态进入时的 trampoline 页表切换。它在**当前内核栈**上留出 256 字节，保存通用寄存器，再调用 `kerneltrap`。

“当前内核栈”不一定是 shell 的栈：如果 CPU 正在调度器循环里，就使用调度器当时的栈；若正在某进程的内核执行中，就使用那份内核栈。设备中断不会因为数据是给 shell 的，就自动找到 shell 栈并跳过去。

`kerneltrap` 先把 `sepc`、`sstatus` 存到局部变量，调用 `devintr`。定时器路径在符合条件时还可能 `yield`，期间 CPU 的 trap 寄存器可能再次变化，所以返回前需要恢复先前保存的 `sepc`、`sstatus`。`kernelvec` 恢复寄存器，释放栈空间，最后 `sret`。

有一个有意的不对称：保存了 `tp`，却不从旧栈槽恢复它。注释说明线程可能迁移了 CPU；内核用 `tp` 标识当前 hart，不能用旧核的值覆盖新核身份。这也说明“恢复全部状态”是围绕正确执行语义，不是无条件把所有旧位模式原样写回。

由此得到一个常见问题的答案：**UART 中断唤醒 shell 后，`sret` 不一定直接返回 shell。** 它先恢复被打断的执行；shell 只是变成可运行，之后才由调度器选中。官方提纲的键盘例子用调度器被打断来说明这点；教材更一般地解释上下文限制，见 §5.3。

另一个原子性边界是 trampoline：`usertrapret` 在改写 `stvec` 前先关中断，以免内核仍在运行时，新的用户入口被错误地当作内核中断入口使用。该短过渡区不能按照“所有内核位置都随时开中断”理解。

回到课堂：[54:00 起，硬件完成什么、入口软件完成什么](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3240)、[63:00 起，中断插在内核指令之间](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t3780)。[精读 §5.3：为什么不能在下半部直接 copyout](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

## 6. 为什么内核能关中断，却挡不住机器定时器？

### 用户 printf 与内核 printf 不走同一条路径

用户打印库逐字符调用 `write`，因此不同进程的整段格式化输出可能交错。内核 `printf` 正常情况下使用自己的 `pr.lock`，通过 `consputc` 走 `uartputc_sync`。后者轮询设备可写状态，不走可能 `sleep` 的普通 `uartputc`，可供内核打印与输入回显使用。

结论不是“中断里完全不能有锁”，而是要区分**短时自旋互斥**与**挂起当前进程等待**。同步打印不会因软件发送队列满而调用 `sleep`，但可能忙等；`push_off` 也不等同于取得跨核的 `uart_tx_lock`。不要把内核打印、用户打印和回显说成由同一把锁保证整串原子输出。

### 定时器不走 UART 的 PLIC 来源路径

2020 版本是：CLINT 定时器 → M 模式 `timervec` → 设置 S 模式软件中断 pending → 普通 S 模式 trap 路径。外部设备 IRQ 与这条本地定时器路径应分开理解。

<form class="rag-reel" id="timer-relay" tabindex="-1" aria-labelledby="timer-relay-title">
<div class="rag-toolbar">
<strong id="timer-relay-title">关过中断，为什么还会执行 timervec？</strong>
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
<figure class="diagram" id="timer-relay-full" title="全图 · 区分打断和抢占"><img src="assets/diagrams/timer-relay.svg" width="506" height="376" alt="这是一条允许的执行序列，横向为时间。M 层可打断 S 层临界区，但不获取内核锁；要等 S 层可以处理中断，才有机会执行 yield。" /></figure>
<p><strong>区分打断和抢占</strong>这是一条允许的执行序列，横向为时间。M 层可打断 S 层临界区，但不获取内核锁；要等 S 层可以处理中断，才有机会执行 yield。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="timer-relay-1" title="1 / 4　先关闭 S 级中断"><img src="assets/diagrams/timer-relay-1.svg" width="506" height="376" alt="假设在核 0 的内核线程中，原先允许中断。最外层自旋锁的 push_off 清掉本核 sstatus.SIE。" /></figure>
<p><strong>先关闭 S 级中断</strong>假设在核 0 的内核线程中，原先允许中断。最外层自旋锁的 push_off 清掉本核 sstatus.SIE。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="timer-relay-2" title="2 / 4　比较值到期"><img src="assets/diagrams/timer-relay-2.svg" width="506" height="376" alt="CLINT 触发机器定时器中断。timervec 给旧比较值加一个间隔，写 sip.SSIP，既不走 PLIC，也不进入调度器。" /></figure>
<p><strong>比较值到期</strong>CLINT 触发机器定时器中断。timervec 给旧比较值加一个间隔，写 sip.SSIP，既不走 PLIC，也不进入调度器。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="timer-relay-3" title="3 / 4　回原线程完成工作"><img src="assets/diagrams/timer-relay-3.svg" width="506" height="376" alt="mret 回到刚才的内核。软件中断暂挂；假设最终一次 pop_off 恢复 SIE，S 层这时才可受理。" /></figure>
<p><strong>回原线程完成工作</strong>mret 回到刚才的内核。软件中断暂挂；假设最终一次 pop_off 恢复 SIE，S 层这时才可受理。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="timer-relay-4" title="4 / 4　普通 trap 接手"><img src="assets/diagrams/timer-relay-4.svg" width="506" height="376" alt="硬件进入 S 级入口。devintr 识别原因码 1，核 0 推进 ticks，再清 SSIP，返回 2。是否 yield 还看当前上下文。" /></figure>
<p><strong>普通 trap 接手</strong>硬件进入 S 级入口。devintr 识别原因码 1，核 0 推进 ticks，再清 SSIP，返回 2。是否 yield 还看当前上下文。</p>
</div>
</div>
</form>

把几组容易混淆的数放回各自接口。以下 `scause` 只列已置中断位之后的原因码：

| 路径 | `scause` 原因码 | 后续判断 | `devintr` 返回值 |
|---|---:|---|---:|
| 2020 外部中断 | 9 | PLIC 认领；UART 是 10 | 1 |
| 2020 机器定时器转发 | 1 | 写 `sip` 的掩码为 2，即位 1；S 层清该位 | 2 |
| 后来采用 Sstc 的对照版本 | 5 | 直接处理 S 级定时器；重写 `stimecmp` | 2 |

最后一行不是本课实现。两版上层都能看到 `which_dev == 2`，下层却完全不同；因此不能从返回值倒推硬件原因码。2020 版每核都可以得到调度机会，但只有核 0 调用 `clockintr` 增加全局 `ticks`；SSIP 是一位待决标志，不是一台累计逾期次数的计数器。

回到课堂：[90:00 起，打印交错与机器态](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t5400)、[93:00 起，mret 与暂存区](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t5580)、[96:00 起，未决问题](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t5760)。[精读 §5.4：按字节偏移复原 timervec](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

### 只确认实际布局，不补造历史动机

原片 95:00 和固定快照都使用 `mscratch0[NCPU * 32]`，每 hart 跨度为 32 个 `uint64`。因此，不应从别的版本复制一个不同的变量名或更紧凑的数组布局，来替换这段课堂问题。实际槽位用途可从汇编核对，但教师当场没有解释清楚为何最初取 32；本讲保留这个未决问题，不把猜想写成答案。

## 7. 轮询与中断：比较固定成本，而非给机制排优劣

设每秒事件数为 $\lambda$，每次中断的固定开销为 $C_i$ 秒，仅入口／退出一类开销就要占用约 $\lambda C_i$ 的 CPU 时间。若这个量接近或超过 1，一个核甚至可能还没做有效数据处理就已饱和。这里是编者的简单成本模型，不是课堂实测数据。

课堂用约 $1.5\times10^6$ 包／秒说明预算不足：平均每包时间约 $0.67\,\mu s$。事件稀疏时，轮询大量返回“没有数据”，中断更划算；持续高负载时，每次轮询几乎都有工作，省下反复 trap 的固定成本就可能有利。

还可以一次通知一批请求，或者按负载动态切换。**DMA 则解决另一件事：谁来搬数据。** 中断／轮询解决何时获知状态，DMA／程序控制 I/O 解决怎样移动数据，两个维度不要混用。DMA 是教材 §5.5 的补充，视频没有系统展开；课堂见 [78:00 起，每包预算](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t4680)、[81:00 起，轮询适用条件](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t4860)；[精读 §5.5：中断合并、轮询和 DMA](#/c/mit-6.s081-2020/lec/lec09?v=materials)。

再算一个**自拟**的边界：若单次固定开销为 0.8 微秒、每包有效处理为 0.2 微秒，一包一中断需要 `1.5 × (0.8 + 0.2) = 1.5` 个核的时间。每 8 包通知一次、假设每批恰好装满且不另收成本，则降到 `1.5 × (0.8/8 + 0.2) = 0.45` 个核。代价是首包可能多等 7 个到达间隔，匀速时约 4.67 微秒；低负载下还必须考虑批次迟迟凑不满的情况。

## 自测

<details><summary>UART 有 32 字节软件数组，为什么本版只能排队 31 字节？</summary>

读、写索引相等已表示空；若全部 32 格都装满，索引又相等，状态将无法区分。满条件是下一次写索引等于读索引，所以留一格。不是所有循环队列都必须这样设计。

</details>

<details><summary>给 uart_tx_r 赋新值之后，等待进程会自动醒来吗？</summary>

不会。地址只是等待通道身份；消费端要显式 `wakeup(&uart_tx_r)`。醒来后还要竞争锁并重新检查空间。

</details>

<details><summary>用户已看到字符 l，为什么 shell 仍在 read 中睡眠？</summary>

回显与输入提交分开。`e` 已前进、字符已回显，但通常还没换行，`w` 尚未推进；消费者只能读取已提交区。Control-D 和缓冲满是其他提交条件。

</details>

<details><summary>UART 中断恰好打断另一个用户进程，能用它的页表把字符交给 shell 吗？</summary>

不能。被打断进程与 I/O 所有者未必相同。下半部先放入内核缓冲，真正读取该设备的进程在上半部进行用户内存复制。

</details>

<details><summary>在核 0 上 intr_off 后，可以不加锁访问 UART 队列吗？</summary>

不能由此推出。核 1 仍可能进入上半部或处理设备中断。关本核中断只排除一种交错来源，多核共享状态还需要互斥。

</details>

<details><summary>唤醒 shell 的 UART 中断必须用 shell 的内核栈吗？</summary>

不必。内核中断使用被打断位置已有的内核栈；如果当时在调度器，就用调度器栈。唤醒与切换不是同一操作。

</details>

<details><summary>把 UART 驱动改成 DMA，是否就无需中断和轮询？</summary>

不是。DMA 可以减少 CPU 搬运数据，但软件仍需要了解缓冲区完成、可复用或出错等状态；通知方式可以是中断或轮询。

</details>

<details><summary>核 1 的 devintr 返回 2，但全局 ticks 没加一，哪一步坏了？</summary>

现象本身符合 2020 代码。核 1 可清自己的 SSIP 并返回 2，不调用全局计时的 `clockintr`。在内核中是否调用 `yield` 还取决于有无正在运行的进程。要区分后来版本，应查 `scause` 与重装时间的位置。

</details>

<details><summary>读到外部中断，claim 却是 0，能断言 UART 驱动丢了一个字符吗？</summary>

不能。另一核可能已经认领；本核没有取得非零来源，不处理 UART，也不写回 0。是否丢字节要另查设备 FIFO、软件输入区容量与读者进度。

</details>

## 阅读定位与来源

| 想继续核对的问题 | 中文译稿 | 课程资料 |
|---|---|---|
| 真实机器如何用掉物理内存 | [03:00–09:00，`top` 演示](#/c/mit-6.s081-2020/lec/lec09?v=draft&section=t0180) | 上一讲缺页机制 |
| 驱动为什么需要上下半部 | 18:00–24:00 | 第 5 章导言、§5.3 |
| PLIC、CPU、设备怎样分别使能 | 33:00–45:00 | §5.1；指定 `plic.c` |
| 一次提示符输出怎样推进 | 45:00–63:00 | §5.2 |
| 环形队列和等待通道 | 66:00–72:00、87:00–90:00 | §5.2、§5.3 |
| 输入编辑与回显 | 72:00–78:00 | §5.1 |
| 高频事件为什么改用轮询 | 78:00–84:00 | §5.5 |
| 定时器 M→S 转发与 scratch 问题 | 90:00–97:18 | §5.4 |

- **V9**：Frans Kaashoek，[Lecture 9: Interrupts](https://www.youtube.com/watch?v=zRnGNndcVEA)，David Morejon 频道，2020-10-05，97:18。全文字幕驱动的自主译述在本讲中文译稿；未逐句听音。
- **O9**：MIT 课程团队，[2020 官方提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.txt)、[板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-interrupt.pdf)。正文为自主提炼，署名遵循官网 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；外链视频和嵌入的第三方手册不自动继承此许可。
- **B5**：Russ Cox、Frans Kaashoek、Robert Morris，xv6 rev1（2020-08-31），第 5 章，pp.49–54，MIT 许可；[完整中译](#/c/mit-6.s081-2020/lec/lec09?v=materials)仅保留在课程资料。
- **C20**：固定提交 [`e23d53f27f6e187732a92a2b4705639d1c260f05`](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，核对文件与哈希见 `sources/manifest.json`。它不是录课工作树或实验分支的替代声明。未运行实验，也未测试旧源码全部边界。
- **后年对照（仅第 6 节末行）**：MIT 上游 `fa2ddcb` 的 [start.c](https://github.com/mit-pdos/xv6-riscv/blob/fa2ddcb7ca87a77af579380a6eafd5aff163b44f/kernel/start.c#L55-L66)、[trap.c](https://github.com/mit-pdos/xv6-riscv/blob/fa2ddcb7ca87a77af579380a6eafd5aff163b44f/kernel/trap.c#L168-L221)，只用于辨认 Sstc，并非指定阅读。图与数值推演为编者自绘，不是实机时序或课堂截图。
- **补充定位**：[用户 shell](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/user/sh.c#L133-L139)、`user/init.c`、`user/printf.c`、`user/ulib.c:gets`；满队列条件推演对照 [consolewrite](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/console.c#L58-L74)、[sched 与 sleep](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/proc.c#L490-L576)、`spinlock.c:push_off/pop_off`。
- **正文源码定位**：§1–2 对照 `kernel/uart.c:87–160`、`kernel/proc.c:548–592`；§3 对照 `kernel/console.c:138–180`；§4 对照 `kernel/plic.c`、`kernel/trap.c:177–218`；§5 对照 `kernel/kernelvec.S:10–86`、`kernel/trap.c:134–160`。
- 官方提纲中有关相邻汇编指令可能被插入中断、内核栈保存／恢复的展开，在视频中讲得较简略；本页 §5 标为指定源码补读。用户态直接接收中断等提纲末尾展望，视频未实质展开，本页没有伪装成课堂结论。
