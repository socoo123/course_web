---
source: MIT 6.S081 Fall 2020 Lecture 13 英文自动字幕、原片关键帧；官方 l-coordination.c 辅助核对
video: 6.S081 Fall 2020 Lecture 13: Sleep & Wakeup · 85:26
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 29 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 13 讲 · sleep 与 wakeup 中文译述

在课堂改写的串口驱动里，`ls` 只打出半行就停住了。随手敲一个 `x`，余下的文件名又全出来了。Robert Morris 从第 11 讲那把跨过 `swtch` 的进程锁讲起，带大家找出丢掉通知的那一刻，再看父子进程如何用同样的思路安排退出与回收。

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

## 交出 CPU 时，手里应该剩哪把锁

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　切换线程时，为什么进程锁要交给调度器释放？

开场确认声音后，Robert Morris 说明今天先复习线程切换的两个约束，再讨论线程间的顺序协调，尤其是丢失唤醒问题。这里的协调是让一个执行者等待另一个执行者或设备完成某件事，xv6 的具体工具就是 `sleep` 和 `wakeup`。

第一个约束与上周的 `swtch` 有关。进程的内核线程准备交出 CPU 时，先取得自己的 `p->lock`，再修改状态，然后经 `sched()` 调用 `swtch()`。例如 `yield` 把状态从 `RUNNING` 改为 `RUNNABLE`，意思是仍然愿意运行，只是这轮先把 CPU 让出去。切换之后，是调度器线程原先的 `swtch` 调用返回，由调度器释放刚刚那个进程的锁。

<section class="lecture-slide rag-ppt" id="s0143" aria-labelledby="s0143-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0143-original" title="课堂板书 02:23 · 进程说自己可以再运行时，其实还没停"><img src="assets/screen.local/s081-13-s0143.webp" width="887" height="334" alt="课堂板书 02:23：从 acq(&amp;p-&gt;lock) 往下看。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=143" title="从 02:23 打开原片（新标签页，原站可能有声音）" aria-label="从 02:23 打开原片（新标签页，原站可能有声音）"><time>02:23</time></a></div></header>
<div>
<h4 id="s0143-title">进程说自己可以再运行时，其实还没停</h4>
<p>从 <code>acq(&amp;p-&gt;lock)</code> 往下看。<code>RUNNABLE</code> 写在 <code>swtch()</code> 前面，这个进程还需要执行几条指令，才能真正离开自己的栈。要是另一核此时来挑进程，它得先过哪一关？</p>
</div>
</div>
</div>
</section>

这不是通常的“某个函数加锁，在返回前自己解锁”。取得锁与释放锁的执行者属于两个不同线程，中间还跨了一次上下文切换。要理解这个看起来不寻常的安排，需要把其他 CPU 的调度器也放进画面。

其他核可能正在遍历进程表，寻找 `RUNNABLE` 进程。如果某个进程刚把状态改成可运行，另一核就看到了这一状态，它可能立刻决定运行该进程。因此，调度器查看一个进程的状态前也必须取得它的锁；原线程持有的 `p->lock` 暂时阻止了这种观察。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　不能提前解锁，也不能带着其他自旋锁切换

如果原线程在 `swtch` 之前释放 `p->lock`，另一核就可能开始运行它，而它自己还在当前核上执行。两个核会使用同一个线程的栈和保存状态，几乎立刻造成破坏。正确的解锁点必须在原线程完全停止、原核不再使用它的栈之后。因此，只有切换到调度器线程后，才由调度器释放这把锁。

<section class="lecture-slide rag-ppt" id="s0210" aria-labelledby="s0210-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0210-original" title="课堂板书 03:30 · 不能在笔尖这里解锁"><img src="assets/screen.local/s081-13-s0210.webp" width="1382" height="740" alt="课堂板书 03:30：笔尖指着改完状态、尚未切栈的空隙。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a></div></header>
<div>
<h4 id="s0210-title">不能在笔尖这里解锁</h4>
<p>笔尖指着改完状态、尚未切栈的空隙。沿底部折线走到右边 <code>SCH</code> 一列：调度器从早先的 <code>swtch()</code> 返回，才执行 <code>release</code>。左右是同一颗 CPU 先后运行的两条控制流，可能来抢这把锁的另一核没有画出来。</p>
</div>
</div>
</div>
</section>

**课堂提问：多核之所以能看到同一把锁，是因为它们共享物理内存吗？** 是的，这里讨论的硬件就是共享内存的多核机器。提问者随后询问不满足这一条件的系统；这句自动字幕不够清楚。讲者举了两台独立计算机的例子：它们不共享内存，因而不是这里同一种共享内存锁问题。现代单颗处理器芯片通常有多个核，由硬件让它们共享内存系统。

接着引出第二个约束：线程切换时必须持有自己的进程锁，却不能持有其他自旋锁。这个约束同样会影响稍后的 `sleep` 设计。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　单核上的死锁推导

考虑进程 P1 的内核线程先取得一把锁 L，例如保护磁盘或 UART 数据的锁，然后在仍持有 L 时交出 CPU。P1 原本打算以后继续执行，再释放 L；但此刻它已经停止运行。

暂时假设机器只有一个 CPU。调度器选中 P2，P2 也需要访问同一个设备，于是调用 `acquire(L)`。由于 L 还在 P1 手里，P2 会停在自旋循环里。`acquire` 不返回，P2 就到不了后面的正常工作，更到不了它可能愿意执行的 `yield`。

于是产生了闭环：P2 要等 P1 解锁才能继续；P1 必须重新得到 CPU 才能解锁；唯一的 CPU 却被 P2 的自旋占住。不是 P1 忘了写 `release`，而是它再也没有机会执行到那个位置。这就是死锁，表现为系统冻结。

<section class="lecture-slide rag-ppt" id="s0537" aria-labelledby="s0537-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0537-original" title="课堂板书 08:57 · 解锁写在纸上，P1 却走不到那里"><img src="assets/screen.local/s081-13-s0537.webp" width="1250" height="805" alt="课堂板书 08:57：左边 P1 拿到 L 就切走，方括号里的 rel(L) 还没有执行。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=537" title="从 08:57 打开原片（新标签页，原站可能有声音）" aria-label="从 08:57 打开原片（新标签页，原站可能有声音）"><time>08:57</time></a></div></header>
<div>
<h4 id="s0537-title">解锁写在纸上，P1 却走不到那里</h4>
<p>左边 P1 拿到 L 就切走，方括号里的 <code>rel(L)</code> 还没有执行。接着往右看，唯一的核被 P2 的 <code>acq(L)</code> 占住。P1 等 CPU，P2 等 L，下面的 <code>DEADLOCK</code> 就是这条等待链闭合后的结果。</p>
</div>
</div>
</div>
</section>

讲者先用单核说明，是为了让因果关系最直观。换成多核也不能把这条规则删除：引入多把锁和多个相互等待的执行者，同样能构造无法前进的局面。因此 xv6 采用统一约束：除进程自身的 `p->lock` 这个特殊交接对象外，不允许带着其他自旋锁主动切换出去。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　为什么时钟中断救不了这个自旋？

**聊天区提问：时钟中断不是可以把 P2 换下来，让 P1 解锁吗？** 这个想法抓住了重要细节：这里虽然运行的是内核代码，xv6 也确实允许在内核执行期间接受时钟中断。在 `trap.c` 的内核陷阱处理路径中，时钟中断可以触发 `yield`。如果中断能发生在刚才的自旋中，调度器确实可能重新运行 P1。

但 `acquire` 在开始等待锁之前已经关闭了本核中断。上一讲讨论过原因：若本核持有某锁时发生设备中断，而中断处理程序也要同一把锁，处理程序就会等待被它中断、因而无法继续执行的代码释放锁。这又是死锁。

不能把关中断挪到“已经抢到锁之后”。那样会留下一个短暂窗口：锁已经属于本核，但中断还开着；中断若恰好到来，同样有危险。所以代码采用先关中断、再自旋取得锁的顺序。代价是，刚才 P2 的自旋不能依靠时钟中断被抢占。

另一个问题请讲者重复避免死锁的办法。回答是禁止那种调用方式：内核代码不能持有其他自旋锁去交出 CPU，并有检查来发现违规。

<section class="lecture-slide rag-ppt" id="s0686" aria-labelledby="s0686-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0686-original" title="课堂板书 11:26 · 为什么叉号落在左边，而不是在右边？"><img src="assets/screen.local/s081-13-s0686.webp" width="1252" height="823" alt="课堂板书 11:26：方框圈住的是 P2 自旋的地方，这时本核中断已经关闭。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=686" title="从 11:26 打开原片（新标签页，原站可能有声音）" aria-label="从 11:26 打开原片（新标签页，原站可能有声音）"><time>11:26</time></a></div></header>
<div>
<h4 id="s0686-title">为什么叉号落在左边，而不是在右边？</h4>
<p>方框圈住的是 P2 自旋的地方，这时本核中断已经关闭。解决办法写在左边：划掉 P1 带着额外的 L 就切走的组合。只让 P2 多等一个时钟周期，不能使 P1 得到 CPU。</p>
</div>
</div>
</div>
</section>

> **编者核对：** 讲者口头把检查归到切换代码；固定 2020 源码中，具体检查在 `sched()`，包括持有 `p->lock`、`mycpu()->noff == 1`、状态不是 `RUNNING`、中断关闭，并非汇编 `swtch.S` 自己检查这些条件。

## 从等待条件到串口中断

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　互斥之外，还需要等待特定事件

讲者要求把前面两条规则留在脑中：必须带着进程锁完成交接，又不能带着任意其他自旋锁离开 CPU。接下来研究的协调机制必须同时满足它们。

锁主要帮助线程安全地使用共享数据：临界区内可以暂时不必考虑其他线程也在修改同一数据。但某些场景恰恰要求线程主动关心另一个执行者的进展。管道读取是一个例子：读者发现缓冲区为空时，必须等某个写者放入数据，才能把字节返回给调用者。

磁盘读取是另一个例子。内核向控制器提交读取某个块的请求后，机械设备可能还要寻道和旋转；对 CPU 来说，毫秒级等待很长。发出读取的进程需要等的是“这次磁盘读取已完成”，不能仅仅再执行几条指令就当作数据已准备好。

还有 `wait` 系统调用：父进程要等自己的某个子进程退出。这不是阻止别人访问数据，而是在两个进程之间安排事件发生的先后。

<section class="lecture-slide rag-ppt" id="s0892" aria-labelledby="s0892-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0892-original" title="课堂板书 14:52 · 三行等待，各由谁推动？"><img src="assets/screen.local/s081-13-s0892.webp" width="730" height="418" alt="课堂板书 14:52：白板把 PIPES、DISK READ、WAIT() 括在一起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=892" title="从 14:52 打开原片（新标签页，原站可能有声音）" aria-label="从 14:52 打开原片（新标签页，原站可能有声音）"><time>14:52</time></a></div></header>
<div>
<h4 id="s0892-title">三行等待，各由谁推动？</h4>
<p>白板把 <code>PIPES</code>、<code>DISK READ</code>、<code>WAIT()</code> 括在一起。第一行靠写者，第二行靠设备完成并通知内核，第三行靠子进程退出。即便读条件的那一刻没有竞争，条件也不会因此自己变真。</p>
</div>
</div>
</div>
</section>

这三种情况的共同点是：一个线程需要等待特定条件；条件可能由另一线程改变，也可能由设备中断通知。顺序协调和互斥一样，是编写多线程系统的基本工具，而不是某个设备驱动的特殊技巧。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　忙等与主动交出 CPU

最直接的实现是在管道读取中写一个循环：只要缓冲区为空，就什么也不做；另一核的写者放入字节后，条件变为非空，循环退出。这在直觉上很好懂，却可能浪费大量 CPU 时间。

讲者没有说忙等永远错误。如果硬件任务确定极快，比如大约十分之一微秒就会完成，短循环可能比一次复杂的睡眠和调度更划算。有些硬件交互因此确实使用轮询。

但若等待可能持续毫秒，甚至根本不知道要等多久，就不同了。管道写者可能十分钟后才写数据，让读者一直占着 CPU 没有意义；CPU 本可以执行其他有用工作。所需机制应当让当前线程暂时退出竞争，把 CPU 交给别人，并在相关事件发生后恢复执行。

<section class="lecture-slide rag-ppt" id="s1013" aria-labelledby="s1013-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1013-original" title="课堂板书 16:53 · 循环里没有工作，核却没闲着"><img src="assets/screen.local/s081-13-s1013.webp" width="1419" height="417" alt="课堂板书 16:53：从 while pipe buf is empty 沿左侧反复描出的圈回到条件本身。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1013" title="从 16:53 打开原片（新标签页，原站可能有声音）" aria-label="从 16:53 打开原片（新标签页，原站可能有声音）"><time>16:53</time></a></div></header>
<div>
<h4 id="s1013-title">循环里没有工作，核却没闲着</h4>
<p>从 <code>while pipe buf is empty</code> 沿左侧反复描出的圈回到条件本身。读者只有跳出圈，才到得了下面的 <code>return the data</code>。这里画的是忙等的代价，不是建议在管道锁内这样等。</p>
</div>
</div>
</div>
</section>

这与普通 `yield` 有区别：这里不仅是让出当前时间片，还需要记录“我在等什么”，避免调度器在条件尚未改变时反复运行该线程。历史上有多种协调原语，xv6 和许多 Unix 系统使用 `sleep`、`wakeup`。

随后讲者共享屏幕，准备查看 UART 代码，并强调自己为本讲改写了驱动的一部分。接下来的示例不能直接当作默认 xv6 UART 实现。

> **编者对照：** 2020-08-28 的 `e23d53f` 参考快照里，普通写路径的 `uartputc` 往发送环形缓冲区放字节，满了才在 `&uart_tx_r` 上等待空位。课堂的 `uartwrite`、`tx_done`、`&tx_chan` 和故意写坏的 `broken_sleep` 应对照课表上的教学改写代码，不要在固定快照或实验起始分支里按演示行号找。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　教学版 UART 如何逐字符等待中断

当 shell 打印提示符或程序输出文本时，用户程序发起 `write`，在这份教学改写中最终进入 `uartwrite(buf, n)`。它用循环逐个把字符交给 UART 硬件。

<section class="lecture-slide rag-ppt" id="s1128" aria-labelledby="s1128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1128-original" title="教学版 UART 18:48 · 外层循环数字节，内层循环等设备"><img src="assets/screen.local/s081-13-s1128.webp" width="651" height="528" alt="教学版 UART 18:48：蓝行 while(i &lt; n) 管整批数据。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1128" title="从 18:48 打开原片（新标签页，原站可能有声音）" aria-label="从 18:48 打开原片（新标签页，原站可能有声音）"><time>18:48</time></a></div></header>
<div>
<h4 id="s1128-title">外层循环数字节，内层循环等设备</h4>
<p>蓝行 <code>while(i &lt; n)</code> 管整批数据。每次进入后还要过 <code>while(tx_done == 0)</code> 这一关；只有能交出一个字符时，才执行 <code>WriteReg(THR, buf[i])</code>、递增 <code>i</code> 并清零 <code>tx_done</code>。等设备期间，待发送下标不会前进。</p>
</div>
</div>
</div>
</section>

示例把硬件简化为一次接收一个待发送字符。驱动交出一个字符后，要等 UART 表示“上一个已经发完，可以再收一个”，才能发送下一个。串行设备可能每秒只传约一千个字符；等待一个字符完成的毫秒级时间，在现代 CPU 上足以执行大量工作，因此不希望在这里持续自旋。

UART 可以在发送完成后触发中断。`uartintr` 读取内存映射的状态寄存器，检查 `LSR_TX_IDLE`；如果发送器已空闲，便把内存里的 `tx_done` 设为 1，再调用 `wakeup(&tx_chan)`。正在 `uartwrite` 中等待的线程得以继续，尝试发送下一字符。

<section class="lecture-slide rag-ppt" id="s1218" aria-labelledby="s1218-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1218-original" title="教学版 UART 20:18 · 中断处理程序把硬件状态翻成软件条件"><img src="assets/screen.local/s081-13-s1218.webp" width="729" height="309" alt="教学版 UART 20:18：先检查 ReadReg(LSR) &amp; LSR_TX_IDLE，再读蓝色选中的 tx_done。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1218" title="从 20:18 打开原片（新标签页，原站可能有声音）" aria-label="从 20:18 打开原片（新标签页，原站可能有声音）"><time>20:18</time></a></div></header>
<div>
<h4 id="s1218-title">中断处理程序把硬件状态翻成软件条件</h4>
<p>先检查 <code>ReadReg(LSR) &amp; LSR_TX_IDLE</code>，再读蓝色选中的 <code>tx_done</code>。只有硬件能接纳下一字符，处理程序才置 1 并调用 <code>wakeup</code>；仅仅进入一次 UART 中断不等于发送就绪。</p>
</div>
</div>
</div>
</section>

> **编者补充：** 这里说的“发完”按课堂的单字符模型理解。`LSR_TX_IDLE` 对应的判据是发送保持寄存器 THR 可以再收一个字符，不保证最后一位已经离开串行线路。

写者则在 `tx_done == 0` 时调用 `sleep`。它不是自己去猜设备需要多久，而是等中断处理路径宣布条件改变。发送一个字符后，它又把 `tx_done` 清为 0，下一轮继续等待。

这里已经能看出成对关系：需要等待的一侧调用 `sleep`；知道事情已发生的一侧调用 `wakeup`。`sleep` 内部最终会经线程切换真正交出 CPU，而不是把“睡眠”实现成另一个轮询循环。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　channel 只负责匹配，逐字中断是教学选择

内核里可能同时有很多等待者，所以一次 UART 唤醒不能把等待磁盘、管道和其他事情的进程混为一谈。`sleep` 与 `wakeup` 使用相同的 channel 值来配对；本例两侧都传 `&tx_chan`。

接口把 channel 当成一个用于比较的值。在这里它是地址，但睡眠机制不读取这个地址中的内容，也不理解“UART 已空闲”是什么意思。睡眠者记录某个 channel，唤醒者提供同一个 channel，匹配的睡眠者就会变成可运行。这样调用者不必告诉调度器全部设备语义。

<section class="lecture-slide rag-ppt" id="s1307" aria-labelledby="s1307-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1307-original" title="教学版 UART 21:47 · 发给谁，由两个调用里的同一个地址决定"><img src="assets/screen.local/s081-13-s1307.webp" width="726" height="617" alt="教学版 UART 21:47：从上半部 sleep 的第一个参数向下找，直到 wakeup(&amp;tx_chan)。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1307" title="从 21:47 打开原片（新标签页，原站可能有声音）" aria-label="从 21:47 打开原片（新标签页，原站可能有声音）"><time>21:47</time></a></div></header>
<div>
<h4 id="s1307-title">发给谁，由两个调用里的同一个地址决定</h4>
<p>从上半部 <code>sleep</code> 的第一个参数向下找，直到 <code>wakeup(&amp;tx_chan)</code>。配对的是 <code>&amp;tx_chan</code>，等待循环读的却是另一个变量 <code>tx_done</code>。即使两个变量都声明为整数，它们在这里的用途也完全不同。</p>
</div>
</div>
</div>
</section>

**提问：是不是并非每写一个字符都唤醒一次进程？** 讲者澄清：在这份专门改写的教学驱动中，确实按字符检查就绪、用中断通知写者。不过若检查时 `tx_done` 已为 1，这一轮就不用真的睡下去。每一轮先等 `tx_done`，写一个字符，再把标志清零；发送结束的中断再将标志置一。

真实 UART 往往可以缓冲多个字符，讲者举了 4 或 16 这样的可能容量，并未把它确认为本设备的精确参数。更高效的驱动可以一批交给硬件多个字符，从而减少每字节的中断成本；以太网等高速设备通常每次中断处理的数据更多。

这份代码的目的因此是清楚展示协调接口，而不是展示吞吐量最好的 UART 驱动。

## 去掉 sleep 的第二个参数会怎样

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　看似多余的第二参数：条件锁

`sleep` 与 `wakeup` 很灵活，因为它们只需要双方约定 channel，不需要了解事件类型。然而 `sleep` 还有一个不那么漂亮的参数：锁。为什么“等事件”还要把锁传进去？

<section class="lecture-slide rag-ppt" id="s1462" aria-labelledby="s1462-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1462-original" title="教学版 UART 24:22 · 第二个参数消失以后会怎样？"><img src="assets/screen.local/s081-13-s1462.webp" width="585" height="301" alt="教学版 UART 24:22：蓝色选中的是 &amp;uart_tx_lock，不是 &amp;tx_chan。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1462" title="从 24:22 打开原片（新标签页，原站可能有声音）" aria-label="从 24:22 打开原片（新标签页，原站可能有声音）"><time>24:22</time></a></div></header>
<div>
<h4 id="s1462-title">第二个参数消失以后会怎样？</h4>
<p>蓝色选中的是 <code>&amp;uart_tx_lock</code>，不是 <code>&amp;tx_chan</code>。调用者在外层已经有这把锁，却还要把地址递给 <code>sleep</code>。保留前一个参数、删掉后一个，就是接下来要试的错误接口。</p>
</div>
</div>
</div>
</section>

这背后是丢失唤醒。单纯提供一个完全不了解调用者状态的“在某事件上睡眠”接口，很难把等待做正确。几乎所有协调机制都必须处理这个竞态；在 xv6 中，处理需求通过条件锁这个参数暴露给了使用者。

**有人问：已经有 channel，为什么还需要 done 标志？** 讲者先把这个问题留到后面的具体例子中回答。两者确实不同：一个是调用者维护的条件，一个是睡眠机制配对通知的名字；后面还会说明醒来为什么不代表条件必然成立。

为了找出锁参数的必要性，讲者先假设一个更简单的单参数接口 `broken_sleep(chan)`。它把进程状态改为 `SLEEPING`，表示暂时不应再被调度；还需要记录 channel，以便未来某次唤醒找到自己，然后交出 CPU。之所以直接命名为 broken，是因为接下来要展示它缺失的保证。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　构造 broken_sleep 与相应的唤醒路径

假设的 `broken_sleep` 仍然需要取得进程自身的锁，因为要修改 `p->state` 并调用 `sched`。它记录 `p->chan = chan`、设置 `SLEEPING`，然后切换出去；问题不在于完全没有进程锁，而在于没有与调用者检查条件的动作连接起来。

<section class="lecture-slide rag-ppt" id="s1641" aria-labelledby="s1641-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1641-original" title="课堂板书 27:21 · 先假设 sleep 只收一个参数"><img src="assets/screen.local/s081-13-s1641.webp" width="1262" height="595" alt="课堂板书 27:21：括号里写了一个 chan，左边的大括号串起设置状态、记录等待地址和切换。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1641" title="从 27:21 打开原片（新标签页，原站可能有声音）" aria-label="从 27:21 打开原片（新标签页，原站可能有声音）"><time>27:21</time></a></div></header>
<div>
<h4 id="s1641-title">先假设 sleep 只收一个参数</h4>
<p>括号里写了一个 <code>chan</code>，左边的大括号串起设置状态、记录等待地址和切换。这里的 <code>swtch()</code> 是板书简写；稍后在 C 代码里会看到实际调用的是 <code>sched()</code>。这套步骤没有说明何时放开设备锁。</p>
</div>
</div>
</div>
</section>

`wakeup(chan)` 的基本结构则很直接：遍历所有进程，如果某进程处于 `SLEEPING` 且 `p->chan` 与参数匹配，就把状态改为 `RUNNABLE`。暂时省略锁的细节，这已经很接近实际实现。注意是“可以再次被调度”，不是直接在 `wakeup` 里面运行这个进程。

<section class="lecture-slide rag-ppt" id="s1730" aria-labelledby="s1730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1730-original" title="课堂板书 28:50 · 扫描时还没睡，通知不会替你留着"><img src="assets/screen.local/s081-13-s1730.webp" width="1419" height="447" alt="课堂板书 28:50：for each p 循环里，SLEEPING 和 p-&gt;chan == chan 中间连着 &amp;&amp;。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a></div></header>
<div>
<h4 id="s1730-title">扫描时还没睡，通知不会替你留着</h4>
<p><code>for each p</code> 循环里，<code>SLEEPING</code> 和 <code>p-&gt;chan == chan</code> 中间连着 <code>&amp;&amp;</code>。两项都符合才改成 <code>RUNNABLE</code>。没有匹配项时，图上没有任何地方替迟到的线程存下一次通知。</p>
</div>
</div>
</div>
</section>

接着把这个简单接口放回 UART 场景。写者对缓冲区中的每个字符重复：只要 `done` 为假，就在对应 channel 上睡眠；条件变真后发送字符，再把 `done` 置为假。中断处理程序负责把 `done` 置为真并发起唤醒。

仅看这段高层逻辑，好像发送与等待已经衔接起来了。但它还没回答共享数据怎样保护。下一步必须为写者和中断处理程序加锁，不能因为引入了 sleep/wakeup 就忽略数据竞争。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　把条件锁一直拿着，会阻止条件成立

两边都需要锁，理由有两个。第一，`tx_done` 是共享内存变量，读写它要遵守一致的同步规则。第二，写者与中断处理程序还会访问 UART 的内存映射寄存器；并发地操作硬件也可能出问题，不能任意交错。

<section class="lecture-slide rag-ppt" id="s1854" aria-labelledby="s1854-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1854-original" title="课堂板书 30:54 · 先让一轮发送和一次中断首尾相接"><img src="assets/screen.local/s081-13-s1854.webp" width="1304" height="1010" alt="课堂板书 30:54：上半部写者等 done，发送一个字符再置 0；下半部 intr() 置 1，通知 &amp;tx_chan 上的等待者。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1854" title="从 30:54 打开原片（新标签页，原站可能有声音）" aria-label="从 30:54 打开原片（新标签页，原站可能有声音）"><time>30:54</time></a></div></header>
<div>
<h4 id="s1854-title">先让一轮发送和一次中断首尾相接</h4>
<p>上半部写者等 <code>done</code>，发送一个字符再置 0；下半部 <code>intr()</code> 置 1，通知 <code>&amp;tx_chan</code> 上的等待者。沿这两条路径读，<code>done</code> 既有读者也有写者，右侧括号里的动作必须考虑并发。</p>
</div>
</div>
</div>
</section>

中断处理程序的加锁位置容易理解：进入相关处理时取得 UART 锁，检查硬件、更新标志、唤醒，再释放锁。难点在写者。

一种直观写法是把整个“等上一个字符发完，再发送当前字符”的过程包在锁中。讲者在板书上把 lock 放在这一过程开头，unlock 放在末尾，然后问为什么肯定行不通。

答案是写者等待 `done` 变真，但只有中断处理程序能把它变真；中断处理程序又必须先拿到这把锁。若写者持锁睡眠，中断处理程序只能等锁，而写者又等中断处理程序推进条件。锁不只阻止了不安全的并发，还把所需的进展一并挡住了。

<section class="lecture-slide rag-ppt" id="s1949" aria-labelledby="s1949-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1949-original" title="课堂板书 32:29 · 锁若包住整个等待，中断就进不来"><img src="assets/screen.local/s081-13-s1949.webp" width="1313" height="1008" alt="课堂板书 32:29：上面一对 LOCK、UNLOCK 把循环和发送都包住了；下面中断也得先 LOCK 才能把 done 设为 1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1949" title="从 32:29 打开原片（新标签页，原站可能有声音）" aria-label="从 32:29 打开原片（新标签页，原站可能有声音）"><time>32:29</time></a></div></header>
<div>
<h4 id="s1949-title">锁若包住整个等待，中断就进不来</h4>
<p>上面一对 <code>LOCK</code>、<code>UNLOCK</code> 把循环和发送都包住了；下面中断也得先 <code>LOCK</code> 才能把 <code>done</code> 设为 1。若写者拿着锁睡去，能让它继续执行的那一行反而永远轮不到执行。</p>
</div>
</div>
</div>
</section>

这同时呼应开场的约束：切换时不能持有这种额外的自旋锁。写者必须让中断处理程序有机会取得 UART 锁。问题变为：究竟在什么时候释放它，才能既让事件发生，又不把唤醒弄丢？

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　现场改坏驱动：release、broken_sleep、acquire

下一种方案是在检查 `tx_done` 时持锁，但一旦决定等待，就先释放 UART 锁，再调用单参数 `broken_sleep`；睡眠返回后重新取得 UART 锁，继续检查条件。这样看起来既保护了共享数据，又允许中断处理程序运行。

<section class="lecture-slide rag-ppt" id="s2037" aria-labelledby="s2037-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2037-original" title="课堂板书 33:57 · 把解锁挪到睡眠之前，先在纸上试一次"><img src="assets/screen.local/s081-13-s2037.webp" width="1329" height="1020" alt="课堂板书 33:57：while not done 下面新添了 UNLOCK，sleep 下面又补上 LOCK。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2037" title="从 33:57 打开原片（新标签页，原站可能有声音）" aria-label="从 33:57 打开原片（新标签页，原站可能有声音）"><time>33:57</time></a></div></header>
<div>
<h4 id="s2037-title">把解锁挪到睡眠之前，先在纸上试一次</h4>
<p><code>while not done</code> 下面新添了 <code>UNLOCK</code>，<code>sleep</code> 下面又补上 <code>LOCK</code>。这次中断能进来了。但请用手挡住 <code>sleep</code> 以下的部分：如果通知恰在已经解锁的这一刻发出，谁能收到？</p>
</div>
</div>
</div>
</section>

讲者在编辑器中注释掉原本的 `sleep(&tx_chan, &uart_tx_lock)`，替换为三步：

```c
// 课堂故障演示：以下组合存在 lost wakeup
release(&uart_tx_lock);
broken_sleep(&tx_chan);
acquire(&uart_tx_lock);
```

<section class="lecture-slide rag-ppt" id="s2100" aria-labelledby="s2100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2100-original" title="教学版 UART 35:00 · 一个调用拆成三行，接口的保证还在吗？"><img src="assets/screen.local/s081-13-s2100.webp" width="599" height="583" alt="教学版 UART 35:00：双参数的 sleep 前面已经加上 //。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）" aria-label="从 35:00 打开原片（新标签页，原站可能有声音）"><time>35:00</time></a></div></header>
<div>
<h4 id="s2100-title">一个调用拆成三行，接口的保证还在吗？</h4>
<p>双参数的 <code>sleep</code> 前面已经加上 <code>//</code>。下面依次释放 <code>uart_tx_lock</code>、调用只带地址的 <code>broken_sleep</code>、重新加锁。旧的外层循环和写寄存器代码都没有改，接下来要比较的只有等候时序。</p>
</div>
</div>
</div>
</section>

这三步中的 `broken_sleep` 只负责在进程锁保护下登记 channel、置为睡眠状态、进入调度器。

随后重新运行系统，结果 init 的启动输出只出现几个字符就停住了。

<section class="lecture-slide rag-ppt" id="s2131" aria-labelledby="s2131-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2131-original" title="xv6 终端 35:31 · 内核已经启动，提示语只出来半截"><img src="assets/screen.local/s081-13-s2131.webp" width="777" height="211" alt="xv6 终端 35:31：把 QEMU 命令第一行末尾的 -smp 和下一行的 3 连起来看。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2131" title="从 35:31 打开原片（新标签页，原站可能有声音）" aria-label="从 35:31 打开原片（新标签页，原站可能有声音）"><time>35:31</time></a></div></header>
<div>
<h4 id="s2131-title">内核已经启动，提示语只出来半截</h4>
<p>把 QEMU 命令第一行末尾的 <code>-smp</code> 和下一行的 3 连起来看。这一轮不是第 11 讲的单核运行。<code>hart 1</code>、<code>hart 2</code> 已经启动，最下面 <code>init: sta</code> 后就只剩光标，shell 提示符还没出现。</p>
</div>
</div>
</div>
</section>

讲者输入一个句点，输出又向前走了一段。

<section class="lecture-slide rag-ppt" id="s2141" aria-labelledby="s2141-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2141-original" title="xv6 终端 35:41 · 键盘上的句点挤进了 starting"><img src="assets/screen.local/s081-13-s2141.webp" width="493" height="140" alt="xv6 终端 35:41：最下方已经有 $，上一行却成了 init: star.ting sh。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2141" title="从 35:41 打开原片（新标签页，原站可能有声音）" aria-label="从 35:41 打开原片（新标签页，原站可能有声音）"><time>35:41</time></a></div></header>
<div>
<h4 id="s2141-title">键盘上的句点挤进了 starting</h4>
<p>最下方已经有 <code>$</code>，上一行却成了 <code>init: star.ting sh</code>。夹在单词当中的点是输入回显；它触发了另一次中断。能继续打印说明设备还能工作，不能说明等待协议正确。</p>
</div>
</div>
</div>
</section>

运行 `ls` 后，同样先输出几个字符，随后卡住；再输入字符 `x`，又能继续。

<section class="lecture-slide rag-ppt" id="s2155" aria-labelledby="s2155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2155-original" title="代码与故障现场 35:55 · ls 打到第一个目录项就停住"><img src="assets/screen.local/s081-13-s2155.webp" width="1397" height="279" alt="代码与故障现场 35:55：右边仍是三步改写。" /></figure>
<div><span>代码与故障现场</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2155" title="从 35:55 打开原片（新标签页，原站可能有声音）" aria-label="从 35:55 打开原片（新标签页，原站可能有声音）"><time>35:55</time></a></div></header>
<div>
<h4 id="s2155-title">ls 打到第一个目录项就停住</h4>
<p>右边仍是三步改写。左边的 <code>exec .ls failed</code> 是早先键入的点留在命令行里造成的；再敲一次 <code>ls</code> 才真正开始列目录。底行 <code>.</code> 后面只出来两个 1，光标就停在尚未打印完的条目里。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2159" aria-labelledby="s2159-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2159-original" title="xv6 终端 35:59 · 再按一个 x，清单又往下走了"><img src="assets/screen.local/s081-13-s2159.webp" width="455" height="496" alt="xv6 终端 35:59：第一条目录记录本该显示的数字中夹着 x，下面已经一路列到 console 并重新出现 $。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2159" title="从 35:59 打开原片（新标签页，原站可能有声音）" aria-label="从 35:59 打开原片（新标签页，原站可能有声音）"><time>35:59</time></a></div></header>
<div>
<h4 id="s2159-title">再按一个 x，清单又往下走了</h4>
<p>第一条目录记录本该显示的数字中夹着 <code>x</code>，下面已经一路列到 <code>console</code> 并重新出现 <code>$</code>。这个字符是为触发输入而敲的，不是目录大小的组成部分。它还会影响随后那次 <code>cat</code> 命令。</p>
</div>
</div>
</div>
</section>

代码没有出现明显的编译失败，也不是完全不能发送字符；它是在某种时序下停止推进。讲者接下来要求大家解释这一现象。

## 通知已经发出，写者为什么还在睡

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　丢失唤醒发生在登记睡眠之前

写者刚检查过 `tx_done == 0`，因此决定等待。它随后释放 UART 锁，却还没有运行到 `broken_sleep` 中把自己标为 `SLEEPING` 的位置。

在这个间隙，中断处理程序可能取得 UART 锁。释放最后一把相关自旋锁也可能让本核重新开中断；而在多核系统里，UART 中断还可以在其他核执行。讲者推测演示中很可能是另一核的处理程序已在等锁，一解锁就立即前进。

<section class="lecture-slide rag-ppt" id="s2212" aria-labelledby="s2212-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2212-original" title="教学版 UART 36:52 · 讲者在两条语句之间标出了中断"><img src="assets/screen.local/s081-13-s2212.webp" width="551" height="267" alt="教学版 UART 36:52：看 // RIGHT HERE -- INTERRUPT 的位置：上一行已经放开条件锁，下一行还没进入 broken_sleep。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2212" title="从 36:52 打开原片（新标签页，原站可能有声音）" aria-label="从 36:52 打开原片（新标签页，原站可能有声音）"><time>36:52</time></a></div></header>
<div>
<h4 id="s2212-title">讲者在两条语句之间标出了中断</h4>
<p>看 <code>// RIGHT HERE -- INTERRUPT</code> 的位置：上一行已经放开条件锁，下一行还没进入 <code>broken_sleep</code>。这一行是讲者补写的时序假设，不是处理器留下的中断跟踪记录。</p>
</div>
</div>
</div>
</section>

中断处理程序看到发送完成，将 `tx_done` 设为 1，并调用 `wakeup(&tx_chan)`。可是写者此时仍在执行 release 与 broken_sleep 之间的代码，还没有睡眠登记。`wakeup` 找不到这个睡眠者，于是什么也没有唤醒，然后结束。

<section class="lecture-slide rag-ppt" id="s2262" aria-labelledby="s2262-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2262-original" title="教学版 UART 37:42 · 通知发出，写者仍在执行"><img src="assets/screen.local/s081-13-s2262.webp" width="731" height="580" alt="教学版 UART 37:42：先停在上面的 RIGHT HERE，把目光移到下半部中断程序的蓝行。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2262" title="从 37:42 打开原片（新标签页，原站可能有声音）" aria-label="从 37:42 打开原片（新标签页，原站可能有声音）"><time>37:42</time></a></div></header>
<div>
<h4 id="s2262-title">通知发出，写者仍在执行</h4>
<p>先停在上面的 <code>RIGHT HERE</code>，把目光移到下半部中断程序的蓝行。它已把 <code>tx_done</code> 设为 1，调用的也是正确的 <code>wakeup(&amp;tx_chan)</code>。即便这两件事都做对了，写者仍可能没有登记。</p>
</div>
</div>
</div>
</section>

写者继续执行 `broken_sleep`，终于记录 channel 并进入睡眠。问题是，它所期待的中断与唤醒已经发生过了；没有下一次事件保证它醒来。因此硬件明明已经准备好，写者却可能一直睡着。这才是丢失唤醒，而不是 UART 没有发出中断。

**学生追问：唤醒丢失后，下一次输入是否总会把缓冲的输出一下子全部放出来？** 讲者说这依赖具体实现；本例能靠输入恢复，是一个偶然的驱动行为，下一段继续解释。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　输入为什么能救回输出？done 又为什么不能删？

UART 的接收与发送事件进入同一个中断处理函数。键入字符产生的是输入中断，但处理函数不只读取输入，它还会检查发送器是不是空闲。发送早已完成，所以这次检查再次看到空闲，再次调用了发送方向的 `wakeup`。

<section class="lecture-slide rag-ppt" id="s2392" aria-labelledby="s2392-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2392-original" title="教学版 UART 39:52 · 同一次中断，既查发送又读输入"><img src="assets/screen.local/s081-13-s2392.webp" width="708" height="493" alt="教学版 UART 39:52：手指从 uartintr 往下移：上半段看发送状态并可能 wakeup，下半段才反复调用 uartgetc()，交给 consoleintr(c)。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2392" title="从 39:52 打开原片（新标签页，原站可能有声音）" aria-label="从 39:52 打开原片（新标签页，原站可能有声音）"><time>39:52</time></a></div></header>
<div>
<h4 id="s2392-title">同一次中断，既查发送又读输入</h4>
<p>手指从 <code>uartintr</code> 往下移：上半段看发送状态并可能 <code>wakeup</code>，下半段才反复调用 <code>uartgetc()</code>，交给 <code>consoleintr(c)</code>。键入一个字符也会经过上半段，给已经睡着的写者多一次被找到的机会。</p>
</div>
</div>
</div>
</section>

这一次写者已经睡着，因此额外唤醒能够找到它，输出恢复。若接收与发送完全走不同路径，输入就未必有这种副作用。不能据此认为 lost wakeup 会自动修复，也不能依赖下一次无关事件来保证程序进展。

**提问：`tx_done` 这个标志到底有什么作用？** 它是中断处理程序向写者报告“上一个字符已完成，可以提交下一个”的共享状态。channel 只负责唤醒匹配，并不保存这个条件值。

学生进一步问：既然 `sleep` 返回，就应该知道 UART 唤醒了自己，为什么还要看标志？讲者把问题改写为“为什么要用 while 包住 sleep”，并说明不能把睡眠返回当成事件的精确担保。学生想到 UART 中断兼有输入与输出两种用途；讲者接着给出更一般、在很多等待场景中都会出现的多等待者理由。

<section class="lecture-slide rag-ppt" id="s2500" aria-labelledby="s2500-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2500-original" title="教学版 UART 41:40 · 醒来后跳回 while，而不是直接写 THR"><img src="assets/screen.local/s081-13-s2500.webp" width="585" height="514" alt="教学版 UART 41:40：蓝色这一行重新读取 tx_done。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2500" title="从 41:40 打开原片（新标签页，原站可能有声音）" aria-label="从 41:40 打开原片（新标签页，原站可能有声音）"><time>41:40</time></a></div></header>
<div>
<h4 id="s2500-title">醒来后跳回 while，而不是直接写 THR</h4>
<p>蓝色这一行重新读取 <code>tx_done</code>。假设两个写者一起醒来，第一个已写入 THR 并把标志清零，第二个就不能再写。画面中间仍是故障版的三行；这里讨论的是包住它们的内层 <code>while</code>。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　多个等待者与反复卡住的 cat README

假设两个进程同时写控制台。第一个写一个字符后睡眠并释放条件锁，第二个也进入写路径，发现 UART 忙，于是也睡在同一 channel 上。发送完成后，一次 `wakeup` 把两者都变为可运行，但硬件此时只允许其中一个提交下一个字符。

先取得条件锁的进程会发送并清除 `tx_done`；另一个恢复后必须重新检查标志，发现条件又不满足，就再睡一次。这就是 while 的作用：唤醒只是重新检查的机会，不是给每个醒来的线程发了一份独占资源。

**另一个学生问：前面的演示似乎只丢了一次唤醒，为什么输入一个字符后就把剩余输出全打印完了？** 讲者于是运行输出更长的 `cat README`。这一次只出少量字符就停住；输入句点，前进几个字符，又停住。

<section class="lecture-slide rag-ppt" id="s2619" aria-labelledby="s2619-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2619-original" title="xv6 终端 43:39 · 第一个 cat 失败，第二个又卡住"><img src="assets/screen.local/s081-13-s2619.webp" width="480" height="126" alt="xv6 终端 43:39：先读 exec xcat failed：刚才救回 ls 时敲的 x 混进了命令。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2619" title="从 43:39 打开原片（新标签页，原站可能有声音）" aria-label="从 43:39 打开原片（新标签页，原站可能有声音）"><time>43:39</time></a></div></header>
<div>
<h4 id="s2619-title">第一个 cat 失败，第二个又卡住</h4>
<p>先读 <code>exec xcat failed</code>：刚才救回 <code>ls</code> 时敲的 x 混进了命令。下面重新执行 <code>cat README</code>，这次已有输出，却只到 <code>x.v6 i</code>。夹在 x 和 v 之间的句点又是一次输入。</p>
</div>
</div>
</div>
</section>

再输入句点，又前进一小段。故障可以反复出现，只是它依赖两个执行者恰好交错，不保证每个字符都失败。

<section class="lecture-slide rag-ppt" id="s2635" aria-labelledby="s2635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2635-original" title="xv6 终端 43:55 · 同一条命令，输出一截一截地增长"><img src="assets/screen.local/s081-13-s2635.webp" width="518" height="126" alt="xv6 终端 43:55：对照前一张，底行已经走到 re.-i.mpl.em.en 一带，仍看不到新的 $。" /></figure>
<div><span>xv6 终端</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2635" title="从 43:55 打开原片（新标签页，原站可能有声音）" aria-label="从 43:55 打开原片（新标签页，原站可能有声音）"><time>43:55</time></a></div></header>
<div>
<h4 id="s2635-title">同一条命令，输出一截一截地增长</h4>
<p>对照前一张，底行已经走到 <code>re.-i.mpl.em.en</code> 一带，仍看不到新的 <code>$</code>。多个句点夹在本来连续的单词中；每次键入只让写者多走一段，没有哪一个句点能保证余下内容全部送出。</p>
</div>
</div>
</div>
</section>

讲者由演示收束到修复目标：UART 锁必须释放，否则中断不能推进；但必须消除“已经允许唤醒者运行、自己却尚未登记睡眠”的窗口。不能只靠把三条语句写得相邻，就认为这个窗口不存在。

<section class="lecture-slide rag-ppt" id="s2645" aria-labelledby="s2645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2645-original" title="代码与故障现场 44:05 · 光标向右走，程序里的空隙还在"><img src="assets/screen.local/s081-13-s2645.webp" width="1432" height="277" alt="代码与故障现场 44:05：左下这一行终于延伸到 Denni.s. Ri，仍然没到文件末尾。" /></figure>
<div><span>代码与故障现场</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2645" title="从 44:05 打开原片（新标签页，原站可能有声音）" aria-label="从 44:05 打开原片（新标签页，原站可能有声音）"><time>44:05</time></a></div></header>
<div>
<h4 id="s2645-title">光标向右走，程序里的空隙还在</h4>
<p>左下这一行终于延伸到 <code>Denni.s. Ri</code>，仍然没到文件末尾。右侧选中的是 <code>release</code> 与 <code>broken_sleep</code> 之间的注释。同样的窗口在每轮等待都可能出现，所以一次补来的唤醒只能解开当下这一次等待。</p>
</div>
</div>
</div>
</section>

## 两把锁怎样封住丢失唤醒的空隙

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　正确接口承诺相对于 wakeup 的原子性

讲者把编辑器里的驱动调用恢复为正常的双参数 `sleep`，开始说明使用规则。左侧终端仍是上一轮 `cat README` 夹杂输入句点的输出，并没有在这里展示重新运行修复版的结果。等待方必须有一个实际条件，例如 `tx_done == 1`；还必须有一把保护该条件的锁。检查条件时持锁，决定等待后仍持锁进入 `sleep`，并把这把锁传给它。

<section class="lecture-slide rag-ppt" id="s2705" aria-labelledby="s2705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2705-original" title="教学版 UART 45:05 · 把解锁的时机交还给 sleep"><img src="assets/screen.local/s081-13-s2705.webp" width="591" height="359" alt="教学版 UART 45:05：双参数调用重新生效，下方那三步都已注释。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2705" title="从 45:05 打开原片（新标签页，原站可能有声音）" aria-label="从 45:05 打开原片（新标签页，原站可能有声音）"><time>45:05</time></a></div></header>
<div>
<h4 id="s2705-title">把解锁的时机交还给 sleep</h4>
<p>双参数调用重新生效，下方那三步都已注释。写者从检查 <code>tx_done</code> 到进入 <code>sleep</code> 都没自行放锁。修复的关键在第二个参数：只有 <code>sleep</code> 内部知道何时已经能安全地放开它。</p>
</div>
</div>
</div>
</section>

`sleep` 承诺把“交出条件锁”和“使进程进入睡眠”做成相对于唤醒者不可分割的操作。并不是两者由一条机器指令完成，而是不能让配合协议的 `wakeup` 观察到那个危险的中间状态。更新条件并调用 `wakeup` 的一侧也应持有同一条件锁。

<section class="lecture-slide rag-ppt" id="s2808" aria-labelledby="s2808-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2808-original" title="教学版 UART 46:48 · 唤醒方不传锁，却要先持有它"><img src="assets/screen.local/s081-13-s2808.webp" width="731" height="288" alt="教学版 UART 46:48：wakeup 的参数表只写了 &amp;tx_chan。" /></figure>
<div><span>教学版 UART</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2808" title="从 46:48 打开原片（新标签页，原站可能有声音）" aria-label="从 46:48 打开原片（新标签页，原站可能有声音）"><time>46:48</time></a></div></header>
<div>
<h4 id="s2808-title">唤醒方不传锁，却要先持有它</h4>
<p><code>wakeup</code> 的参数表只写了 <code>&amp;tx_chan</code>。向上找 <code>acquire(&amp;uart_tx_lock)</code>，向下找 <code>release</code>：检查硬件、改条件、通知都放在同一临界区。只改写者而让中断在锁外改标志，推理就不成立。</p>
</div>
</div>
</div>
</section>

随后查看 `proc.c`。`wakeup` 逐项扫描进程表，对每个进程先取得 `p->lock`，检查 `SLEEPING` 和 channel 是否匹配，匹配就改为 `RUNNABLE`，再释放锁。这里的进程锁既保护状态字段，也是稍后避免 lost wakeup 的另一半。

<section class="lecture-slide rag-ppt" id="s2846" aria-labelledby="s2846-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2846-original" title="源码走读 47:26 · broken_sleep 也拿进程锁，究竟少了什么？"><img src="assets/screen.local/s081-13-s2846.webp" width="651" height="753" alt="源码走读 47:26：上面那段已经会拿进程锁、登记 chan 并调用 sched。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2846" title="从 47:26 打开原片（新标签页，原站可能有声音）" aria-label="从 47:26 打开原片（新标签页，原站可能有声音）"><time>47:26</time></a></div></header>
<div>
<h4 id="s2846-title">broken_sleep 也拿进程锁，究竟少了什么？</h4>
<p>上面那段已经会拿进程锁、登记 <code>chan</code> 并调用 <code>sched</code>。下面的 <code>wakeup</code> 也会逐项取得进程锁再比较。漏洞在进入上面这个函数之前：设备锁已经放开，进程锁还没拿到。</p>
</div>
</div>
</div>
</section>

再查看 `sleep`。它接收新的锁参数；既然中断处理程序需要这把锁，`sleep` 内部迟早必须释放它。真正的问题不是有没有 `release(lk)`，而是释放之前还有哪一个动作，可以继续挡住对当前进程的唤醒检查。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　两把锁交接：先取得 p->lock，再释放条件锁

关键顺序是：`sleep` 在释放条件锁之前，先取得当前进程的 `p->lock`。这样从检查条件到完成登记并交出 CPU，睡眠方和接手的调度器始终握着两把锁中的至少一把。

<section class="lecture-slide rag-ppt" id="s2926" aria-labelledby="s2926-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2926-original" title="源码走读 48:46 · 把两把锁同时握住一小会儿"><img src="assets/screen.local/s081-13-s2926.webp" width="651" height="414" alt="源码走读 48:46：蓝行取得 p-&gt;lock，下一行才 release(lk)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=2926" title="从 48:46 打开原片（新标签页，原站可能有声音）" aria-label="从 48:46 打开原片（新标签页，原站可能有声音）"><time>48:46</time></a></div></header>
<div>
<h4 id="s2926-title">把两把锁同时握住一小会儿</h4>
<p>蓝行取得 <code>p-&gt;lock</code>，下一行才 <code>release(lk)</code>。这两行不能对调。上方的 <code>if(lk != &amp;p-&gt;lock)</code> 另有用处：如果传来的就是进程锁，无须也不能把同一把自旋锁再拿一遍。</p>
</div>
</div>
</div>
</section>

从 `uartwrite` 开始看：它取得 UART 条件锁，检查 `tx_done`，仍持锁进入 `sleep`。这时中断处理程序不能越过自己的条件锁获取，因此也不能执行后面的唤醒。进入 `sleep` 后，线程取得进程锁，短暂同时持有两把锁，再释放 UART 锁。

此后中断可以取得 UART 锁，甚至可以进入 `wakeup`，但轮到检查这个进程时，它还必须取得该进程的 `p->lock`。睡眠方仍握着它，因此唤醒者不能看见尚未完成的睡眠登记。

<section class="lecture-slide rag-ppt" id="s3020" aria-labelledby="s3020-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3020-original" title="源码走读 50:20 · 上窗放锁的瞬间，下窗能走到哪一行？"><img src="assets/screen.local/s081-13-s3020.webp" width="651" height="860" alt="源码走读 50:20：用上窗高亮的 release(lk) 作分界。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a></div></header>
<div>
<h4 id="s3020-title">上窗放锁的瞬间，下窗能走到哪一行？</h4>
<p>用上窗高亮的 <code>release(lk)</code> 作分界。中断此后可以拿到 UART 锁，甚至可以开始下窗的遍历；但轮到这个写者时，必须先过 <code>acquire(&amp;p-&gt;lock)</code>。上窗还没写 <code>SLEEPING</code>，下窗却已经不能越过这把锁读它。</p>
</div>
</div>
</div>
</section>

睡眠方继续设置状态并调用 `sched`，全程保持进程锁。按照开场讲过的规则，要等它真正切换到调度器、离开原线程的栈以后，调度器才释放这把锁。至此唤醒者才能完成对它的检查。

## 把同一套规则用到管道两端

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　不会漏掉登记，再把同一推理用于管道

当 `wakeup` 最终取得进程锁时，等待方已经是目标 channel 上的 `SLEEPING` 进程，于是可以把它设为 `RUNNABLE`。如果条件在等待方检查前就成立，等待方本来就不该睡；如果条件在检查后改变，唤醒者的检查又一定排在登记之后。两种情况都避开了危险空隙。

<section class="lecture-slide rag-ppt" id="s3066" aria-labelledby="s3066-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3066-original" title="源码走读 51:06 · 从 sched 返回才会清掉等待地址"><img src="assets/screen.local/s081-13-s3066.webp" width="651" height="214" alt="源码走读 51:06：蓝行上面依次写入 p-&gt;chan 和 SLEEPING。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3066" title="从 51:06 打开原片（新标签页，原站可能有声音）" aria-label="从 51:06 打开原片（新标签页，原站可能有声音）"><time>51:06</time></a></div></header>
<div>
<h4 id="s3066-title">从 sched 返回才会清掉等待地址</h4>
<p>蓝行上面依次写入 <code>p-&gt;chan</code> 和 <code>SLEEPING</code>。<code>sched()</code> 跨过了一段可能很长的等待；下方 <code>p-&gt;chan = 0</code> 要等进程又被调度，沿自己的内核栈回来才执行。它不会在睡着的那一刻抹掉登记。</p>
</div>
</div>
</div>
</section>

这套保证来自几件事共同配合：调用者持条件锁检查条件并进入 sleep，sleep 先取得进程锁再交出条件锁，而唤醒方的执行又需要经过这些锁。只读其中一个函数，看不出完整协议。讲者停下来询问是否有问题，随后换到另一个实例。

UART 是等待硬件中断；管道则是等待另一个线程。`read` 管道会进入 `piperead`，它取得保护整个管道的锁。要读到数据，需要已写入的字节数不同于已读出的字节数；课上用“写得比读得多”来解释这个条件。

<section class="lecture-slide rag-ppt" id="s3196" aria-labelledby="s3196-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3196-original" title="源码走读 53:16 · 管道为空，也不一定应该睡"><img src="assets/screen.local/s081-13-s3196.webp" width="651" height="583" alt="源码走读 53:16：piperead 拿到 pi-&gt;lock 后，while 同时问计数是否相等、写端是否仍开着。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3196" title="从 53:16 打开原片（新标签页，原站可能有声音）" aria-label="从 53:16 打开原片（新标签页，原站可能有声音）"><time>53:16</time></a></div></header>
<div>
<h4 id="s3196-title">管道为空，也不一定应该睡</h4>
<p><code>piperead</code> 拿到 <code>pi-&gt;lock</code> 后，<code>while</code> 同时问计数是否相等、写端是否仍开着。当所有写端都已关闭且数据读尽，循环不会再等；后面的复制循环也立即停下，返回 0 表示文件结束。</p>
</div>
</div>
</div>
</section>

如果当前没有数据，读者把管道锁传给 `sleep`。另一核的 `pipewrite` 则会往缓冲区加字节，再唤醒读者。两者仍有完全一样的风险：不能让写者在读者检查为空之后、登记睡眠之前完成通知。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　管道多读者，以及 sleep 返回前重新加锁

管道锁阻止写者在读者检查条件的临界区中插进来；`sleep` 的锁交接继续保护后半段，因此读者不会因为“检查后才写入”的数据而永久睡眠。

<section class="lecture-slide rag-ppt" id="s3295" aria-labelledby="s3295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3295-original" title="源码走读 54:55 · 管道写满，写者也会变成等待者"><img src="assets/screen.local/s081-13-s3295.webp" width="852" height="413" alt="源码走读 54:55：这是 pipewrite 的循环。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3295" title="从 54:55 打开原片（新标签页，原站可能有声音）" aria-label="从 54:55 打开原片（新标签页，原站可能有声音）"><time>54:55</time></a></div></header>
<div>
<h4 id="s3295-title">管道写满，写者也会变成等待者</h4>
<p>这是 <code>pipewrite</code> 的循环。写满时先 <code>wakeup(&amp;pi-&gt;nread)</code> 提醒读者，再把自己睡在 <code>&amp;pi-&gt;nwrite</code>；写完一批也会唤醒读者。读写双方共用一把管道锁，等待的地址却分为两个。</p>
</div>
</div>
</div>
</section>

`piperead` 与 `pipewrite` 都把睡眠放在检查条件的循环里。讲者用多个读者等待同一管道的例子再次说明：如果写者只写了一个字节，却唤醒所有读者，只有一个读者能够拿走这个字节。

<section class="lecture-slide rag-ppt" id="s3319" aria-labelledby="s3319-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3319-original" title="源码走读 55:19 · 一次写入能叫醒多少个读者？"><img src="assets/screen.local/s081-13-s3319.webp" width="651" height="325" alt="源码走读 55:19：选中的整块代码是读者的等待循环，sleep 在右花括号里面。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3319" title="从 55:19 打开原片（新标签页，原站可能有声音）" aria-label="从 55:19 打开原片（新标签页，原站可能有声音）"><time>55:19</time></a></div></header>
<div>
<h4 id="s3319-title">一次写入能叫醒多少个读者？</h4>
<p>选中的整块代码是读者的等待循环，<code>sleep</code> 在右花括号里面。哪怕两个读者都从这一行回来，能不能离开循环还要看 <code>nread == nwrite</code> 是否仍成立。</p>
</div>
</div>
</div>
</section>

这里补充前面尚未强调的接口细节：`sleep` 返回前，会重新取得传入的条件锁。调用者进 sleep 时持锁，出来时也持锁，中间睡着的那段时间才交出它。因此醒来的多个读者不是无保护地一起读取计数和缓冲区。

<section class="lecture-slide rag-ppt" id="s3367" aria-labelledby="s3367-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3367-original" title="源码走读 56:07 · sleep 的最后一步，决定谁先试读"><img src="assets/screen.local/s081-13-s3367.webp" width="651" height="358" alt="源码走读 56:07：从 sched() 往下看，清掉 chan，放开进程锁，再到蓝色的 acquire(lk)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3367" title="从 56:07 打开原片（新标签页，原站可能有声音）" aria-label="从 56:07 打开原片（新标签页，原站可能有声音）"><time>56:07</time></a></div></header>
<div>
<h4 id="s3367-title">sleep 的最后一步，决定谁先试读</h4>
<p>从 <code>sched()</code> 往下看，清掉 <code>chan</code>，放开进程锁，再到蓝色的 <code>acquire(lk)</code>。在管道例子里 <code>lk</code> 就是 <code>&amp;pi-&gt;lock</code>。两个读者可以都变成可运行，却不能同时持有管道锁从这里返回。</p>
</div>
</div>
</div>
</section>

第一个读者的 sleep 先重新取得管道锁并返回，看到 `nwrite` 比 `nread` 多一个字节，跳出等待循环，读走它并释放锁。其他读者才能依次取得同一把锁、从自己的 sleep 返回。它们重新检查时，管道已经空了，于是再次睡眠。

所以循环不是在补救一个偶发的 API 失效，而是正确使用广播式唤醒的常规方式。条件锁保证检查与消费一致，while 则处理醒来后条件又被其他执行者改变的情况。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　接口的通用性，以及线程退出的两个难题

讲者承认 sleep/wakeup 的规则有些麻烦：虽然不必告诉它等待条件的表达式，却要把保护条件的锁交给它，还要遵守双方的加锁约定。好处是它足够通用，条件并不局限于一个计数。

<section class="lecture-slide rag-ppt" id="s3440" aria-labelledby="s3440-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3440-original" title="源码走读 57:20 · 同一把锁下，读者也负责通知写者"><img src="assets/screen.local/s081-13-s3440.webp" width="651" height="432" alt="源码走读 57:20：从蓝色的 sleep 返回，读者先重查条件，再从 data 取字节，最后用 wakeup(&amp;pi-&gt;nwrite) 通知可能等空间的写者。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3440" title="从 57:20 打开原片（新标签页，原站可能有声音）" aria-label="从 57:20 打开原片（新标签页，原站可能有声音）"><time>57:20</time></a></div></header>
<div>
<h4 id="s3440-title">同一把锁下，读者也负责通知写者</h4>
<p>从蓝色的 <code>sleep</code> 返回，读者先重查条件，再从 <code>data</code> 取字节，最后用 <code>wakeup(&amp;pi-&gt;nwrite)</code> 通知可能等空间的写者。等待时传的是 <code>&amp;pi-&gt;nread</code>，通知时换成另一端的地址。接口不用知道管道的计数规则。</p>
</div>
</div>
</div>
</section>

指定阅读里的信号量提供更高层接口。调用方执行计数的 P/V 操作，不需要每次传入条件锁，也不必在接口层面处理 lost wakeup。但问题没有凭空消失，而是封装进信号量的内部实现。由于它专门围绕计数增减设计，可以隐藏更多细节；若问题本身不是等待某个计数，就未必同样直接。

接着转向最后一个主题：如何关闭线程。进程退出时，要清理用户内存、页表、trapframe，以及进程表中的占位，使未来 `fork` 能重新使用相关资源。

有两个难题。其一，不能简单从外部销毁另一线程：它可能正在另一核执行，还在用自己的栈、context，或者持有内核锁。其二，即使线程自愿退出，也不能在自己仍需要某项资源来继续执行时，就把它提前销毁。接下来的 `exit`、`wait` 和 `kill` 要分别处理这两种危险。

## 退出者和父进程分担清理

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　exit 先做能够由自己完成的清理

如果强行停止一个正在内核中执行的线程，它可能刚完成复杂共享数据更新的一半。线程被消灭后，数据不变式还没恢复，锁也可能永远不再释放。因此结束线程不能只是停止指令流。

自愿 `exit` 也有类似的资源生命周期问题。执行退出函数本身还需要栈、进程状态等资源；一个线程不能一面继续依赖它们，一面把它们交给无关的新线程复用。需要另一个执行者在安全时间完成最后清理。

讲者打开 `proc.c` 中的 `exit`。首先看到关闭所有打开文件，这可能涉及引用计数和文件系统，实际工作并不只是清空几个整数。随后释放当前工作目录的引用；当前目录是 `chdir` 一类操作维护的进程状态，也需要清理。

<section class="lecture-slide rag-ppt" id="s3738" aria-labelledby="s3738-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3738-original" title="源码走读 62:18 · 退出者能自己做的事：逐项关闭文件"><img src="assets/screen.local/s081-13-s3738.webp" width="651" height="361" alt="源码走读 62:18：蓝色循环从 0 走到 NOFILE 之前。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3738" title="从 62:18 打开原片（新标签页，原站可能有声音）" aria-label="从 62:18 打开原片（新标签页，原站可能有声音）"><time>62:18</time></a></div></header>
<div>
<h4 id="s3738-title">退出者能自己做的事：逐项关闭文件</h4>
<p>蓝色循环从 0 走到 <code>NOFILE</code> 之前。非空槽先调用 <code>fileclose(f)</code>，再把 <code>p-&gt;ofile[fd]</code> 清零。这里处理的是本进程持有的引用，不能由这一处置零推出别的进程也再用不了该文件。</p>
</div>
</div>
</div>
</section>

再往下有处理子进程归属的代码。如果退出者自己还有孩子，这些孩子不能失去最终执行 `wait` 的人。xv6 把它们交给 PID 1 的 init。讲者先指出这段代码存在的目的，随后再通过 `wait` 说明为什么这种接管不仅是用户接口上的便利，而是资源回收所必需。

<section class="lecture-slide rag-ppt" id="s3764" aria-labelledby="s3764-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3764-original" title="源码走读 62:44 · 放下工作目录，接着通知 init"><img src="assets/screen.local/s081-13-s3764.webp" width="756" height="308" alt="源码走读 62:44：高亮的 iput(p-&gt;cwd) 夹在 begin_op() 与 end_op() 中间，之后才清空 cwd。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3764" title="从 62:44 打开原片（新标签页，原站可能有声音）" aria-label="从 62:44 打开原片（新标签页，原站可能有声音）"><time>62:44</time></a></div></header>
<div>
<h4 id="s3764-title">放下工作目录，接着通知 init</h4>
<p>高亮的 <code>iput(p-&gt;cwd)</code> 夹在 <code>begin_op()</code> 与 <code>end_op()</code> 中间，之后才清空 <code>cwd</code>。再往下看，代码先单独取得 <code>initproc-&gt;lock</code>、调用 <code>wakeup1(initproc)</code> 再放锁；这里还不是唤醒自己原父进程的那一次。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　ZOMBIE：不再执行，但尚未成为空闲槽

每个退出进程都需要某个父进程用 `wait` 完成最后几步。原父进程自己退出时，无法再承担这个责任，所以要把其子进程重新挂到 init 名下。

退出者接着唤醒自己的父进程，因为父进程可能已经睡在 `wait` 中；然后记录退出状态，并把自身状态设为 `ZOMBIE`。此时还不能设为 `UNUSED`：一些资源仍未回收，而且退出代码还没有真正切换离开。

<section class="lecture-slide rag-ppt" id="s3829" aria-labelledby="s3829-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3829-original" title="源码走读 63:49 · 退出状态与调度状态，写进两个不同的字段"><img src="assets/screen.local/s081-13-s3829.webp" width="628" height="224" alt="源码走读 63:49：上面 reparent(p) 处理自己的孩子，wakeup1(original_parent) 联系自己的父进程。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3829" title="从 63:49 打开原片（新标签页，原站可能有声音）" aria-label="从 63:49 打开原片（新标签页，原站可能有声音）"><time>63:49</time></a></div></header>
<div>
<h4 id="s3829-title">退出状态与调度状态，写进两个不同的字段</h4>
<p>上面 <code>reparent(p)</code> 处理自己的孩子，<code>wakeup1(original_parent)</code> 联系自己的父进程。接下来的 <code>xstate</code> 存给父进程取走的结果，蓝行的 <code>state = ZOMBIE</code> 则让调度器不再运行它。</p>
</div>
</div>
</div>
</section>

`ZOMBIE` 表示这个进程不会再执行，但它的记录还留着，等待另一个执行者收尾。调度器只选择 `RUNNABLE`，因此 `exit` 调用 `sched` 后，不会再把这个僵尸进程选回来。它也不能立刻被新一次 `fork` 当成空闲槽使用。

<section class="lecture-slide rag-ppt" id="s3894" aria-labelledby="s3894-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3894-original" title="源码走读 64:54 · 只能放掉父锁，最后一次 sched 不该返回"><img src="assets/screen.local/s081-13-s3894.webp" width="656" height="203" alt="源码走读 64:54：release 的参数是 &amp;original_parent-&gt;lock，退出者自己的锁仍在。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3894" title="从 64:54 打开原片（新标签页，原站可能有声音）" aria-label="从 64:54 打开原片（新标签页，原站可能有声音）"><time>64:54</time></a></div></header>
<div>
<h4 id="s3894-title">只能放掉父锁，最后一次 sched 不该返回</h4>
<p><code>release</code> 的参数是 <code>&amp;original_parent-&gt;lock</code>，退出者自己的锁仍在。蓝行 <code>sched()</code> 把 CPU 交给调度器；下面的 <code>panic(&quot;zombie exit&quot;)</code> 专门捕捉不应出现的返回，不是正常退出要执行的最后一步。</p>
</div>
</div>
</div>
</section>

为了看清后半段，讲者切到 `wait`。父进程扫描进程表，找到 `parent` 指向自己的条目，特别寻找其中状态为 `ZOMBIE` 的子进程。若找到了，就可以收集该子进程传给 `exit` 的退出状态；这是用户程序通过 `wait` 获得结果的来源。

<section class="lecture-slide rag-ppt" id="s3947" aria-labelledby="s3947-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3947-original" title="源码走读 65:47 · wait 先辨认孩子，再检查它是不是僵尸"><img src="assets/screen.local/s081-13-s3947.webp" width="814" height="393" alt="源码走读 65:47：从上方父进程自己的 p-&gt;lock 开始读。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3947" title="从 65:47 打开原片（新标签页，原站可能有声音）" aria-label="从 65:47 打开原片（新标签页，原站可能有声音）"><time>65:47</time></a></div></header>
<div>
<h4 id="s3947-title">wait 先辨认孩子，再检查它是不是僵尸</h4>
<p>从上方父进程自己的 <code>p-&gt;lock</code> 开始读。遍历时先用 <code>np-&gt;parent == p</code> 筛出孩子，再拿子锁 <code>np-&gt;lock</code>，才到高亮的 <code>np-&gt;state == ZOMBIE</code>。代码不会一路把整张表里的锁都拿在手上。</p>
</div>
</div>
</div>
</section>

注意两边的职责已经分开：子进程完成部分清理、留下可辨识的终止状态，父进程从这一状态继续完成回收。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　freeproc、init 与 original_parent 的问题

父进程在 `wait` 中调用 `freeproc`，释放子进程的 trapframe、用户页表及其关联用户内存，并清理其他进程记录。讲者特别纠正一个容易从一般线程模型带来的假设：如果 xv6 每次都释放内核栈，那么栈也应在这里由别人释放；但这份实现的内核栈带保护页，实际上并不在每次进程退出时释放。

<section class="lecture-slide rag-ppt" id="s3969" aria-labelledby="s3969-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3969-original" title="源码走读 66:09 · wait 的返回值不是孩子的退出码"><img src="assets/screen.local/s081-13-s3969.webp" width="837" height="335" alt="源码走读 66:09：先暂存 np-&gt;pid；若调用者给了非零地址，copyout 才把 np-&gt;xstate 送过去。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=3969" title="从 66:09 打开原片（新标签页，原站可能有声音）" aria-label="从 66:09 打开原片（新标签页，原站可能有声音）"><time>66:09</time></a></div></header>
<div>
<h4 id="s3969-title">wait 的返回值不是孩子的退出码</h4>
<p>先暂存 <code>np-&gt;pid</code>；若调用者给了非零地址，<code>copyout</code> 才把 <code>np-&gt;xstate</code> 送过去。高亮的 <code>freeproc(np)</code> 在复制成功之后，最后返回的是先前留住的 PID。复制失败的分支提前返回，根本没走到蓝行。</p>
</div>
</div>
</div>
</section>

> 编者核对：固定快照在 `procinit` 为进程槽预分配内核栈；`freeproc` 没有释放该栈，而是将槽重新置为 `UNUSED` 供复用。不要把“不能自己释放正在使用的栈”误写成本版本 `wait` 真的调用了栈的释放函数。

因此，`wait` 不只是父进程想知道“孩子结束了吗”的便利接口，它还是退出协议的一部分。init 持续调用 `wait`，为收养的子进程执行同样的清理。只有完成回收后，进程槽才回到 `UNUSED`，可被后续 `fork` 使用。

<section class="lecture-slide rag-ppt" id="s4084" aria-labelledby="s4084-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4084-original" title="源码走读 68:04 · 状态回到 UNUSED，才可以复用进程槽"><img src="assets/screen.local/s081-13-s4084.webp" width="651" height="465" alt="源码走读 68:04：freeproc 先处理 trapframe 与页表，再清除 PID、父指针、channel 和退出状态，末尾才出现蓝色的 UNUSED。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4084" title="从 68:04 打开原片（新标签页，原站可能有声音）" aria-label="从 68:04 打开原片（新标签页，原站可能有声音）"><time>68:04</time></a></div></header>
<div>
<h4 id="s4084-title">状态回到 UNUSED，才可以复用进程槽</h4>
<p><code>freeproc</code> 先处理 trapframe 与页表，再清除 PID、父指针、channel 和退出状态，末尾才出现蓝色的 <code>UNUSED</code>。逐行找不到释放 <code>kstack</code> 的动作；这里复用的是带着既有内核栈的进程槽。</p>
</div>
</div>
</div>
</section>

**学生提问：为什么 exit 在 reparent 之前先保存 `original_parent`？** 讲者开始解释父子可能同时退出。平常是孩子退出、父亲等待，很容易理解；但父亲也可能正在退出，把孩子交给 init，而孩子同时试图通知原父亲。下一段保留讲者对这一复杂情况的回答边界。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　父子同时退出，以及先唤醒再置 ZOMBIE 为什么安全

对于 `original_parent`，讲者指出这一片代码是在处理父子并发退出：孩子准备通知父亲时，父亲自身可能正退出并改变孩子的归属。讲者坦言没有在现场重新建立对全部细节的把握，因此没有给出逐行完整证明。若没有这种并发情况，代码会简单得多，孩子直接唤醒父亲即可。

<section class="lecture-slide rag-ppt" id="s4145" aria-labelledby="s4145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4145-original" title="源码走读 69:05 · original_parent 记下的是哪一个父指针？"><img src="assets/screen.local/s081-13-s4145.webp" width="831" height="310" alt="源码走读 69:05：注释写明一个具体目的：解锁时要找回当初加锁的同一个对象。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4145" title="从 69:05 打开原片（新标签页，原站可能有声音）" aria-label="从 69:05 打开原片（新标签页，原站可能有声音）"><time>69:05</time></a></div></header>
<div>
<h4 id="s4145-title">original_parent 记下的是哪一个父指针？</h4>
<p>注释写明一个具体目的：解锁时要找回当初加锁的同一个对象。退出者短暂取得自己的锁，复制 <code>p-&gt;parent</code> 后放开，再去等原父进程的锁。原父进程在这段间隙也可能退出；这段注释不等于完整的并发正确性证明。</p>
</div>
</div>
</div>
</section>

**另一个问题：为什么先唤醒父进程，再把自己设为 ZOMBIE？不应反过来吗？** 关键是退出的子进程持有自己的进程锁；父进程的 `wait` 要检查它，也必须取得同一把锁。即使父进程已变为可运行，也不能越过这把锁看到退出中的半完成状态。

子进程继续设置 `ZOMBIE` 并进入 `sched`，最终由调度器释放它的锁。父进程之后取得锁，才能检查到已经完成的终止状态。所以在这段受锁保护的范围内，不能只凭文本上“wakeup 在前”判断存在丢失通知。

<section class="lecture-slide rag-ppt" id="s4230" aria-labelledby="s4230-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4230-original" title="源码走读 70:30 · 父进程可以被唤醒，却还不能回收孩子"><img src="assets/screen.local/s081-13-s4230.webp" width="745" height="485" alt="源码走读 70:30：上方先锁原父进程，蓝行再锁退出者自己。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4230" title="从 70:30 打开原片（新标签页，原站可能有声音）" aria-label="从 70:30 打开原片（新标签页，原站可能有声音）"><time>70:30</time></a></div></header>
<div>
<h4 id="s4230-title">父进程可以被唤醒，却还不能回收孩子</h4>
<p>上方先锁原父进程，蓝行再锁退出者自己。<code>wakeup1</code> 虽在 <code>ZOMBIE</code> 之前，下面显式释放的却只有父锁。父进程要完成 <code>wait</code> 中的检查，仍得等调度器在另一条栈上放开子锁。这里是课上这版的父锁、子锁协议，不是后来引入 <code>wait_lock</code> 的写法。</p>
</div>
</div>
</div>
</section>

> **编者对照：** 固定快照的父进程在 `wait` 中持自己的进程锁扫描，若有孩子却没找到僵尸，调用的是 `sleep(p, &p->lock)`。这正是前面 `lk == &p->lock` 的特例：既不重复加锁，也不先解锁留下空隙。相应的 `wakeup1` 由已持有父锁的退出者调用，只检查父进程是否睡在自己这个地址上，不是再调一遍会逐项拿锁的通用 `wakeup`。

讲者最后强调这一部分要记住的设计：退出者不独自完成所有回收，而把仍涉及执行状态的最后清理交给父进程。

## 终止请求要等到安全时机

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　kill 是请求，真正退出发生在安全点

`kill(pid)` 让一个进程要求另一个进程结束。若目标正在创建文件等多步骤内核操作中，不能把它立即从执行现场删除，否则会留下只更新到一半的数据结构。

实际 `kill` 做得很少：扫描进程表找到目标 PID，设置目标的 `p->killed`；若目标睡着，还把它改为 `RUNNABLE`。设置标志本身既不释放目标内存，也不保证它立即停止执行。

<section class="lecture-slide rag-ppt" id="s4386" aria-labelledby="s4386-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4386-original" title="源码走读 73:06 · 找到 PID，只是写入一个终止请求"><img src="assets/screen.local/s081-13-s4386.webp" width="651" height="512" alt="源码走读 73:06：从 kill(int pid) 往下，匹配到目标时改的是 p-&gt;killed，以及必要时的 p-&gt;state。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4386" title="从 73:06 打开原片（新标签页，原站可能有声音）" aria-label="从 73:06 打开原片（新标签页，原站可能有声音）"><time>73:06</time></a></div></header>
<div>
<h4 id="s4386-title">找到 PID，只是写入一个终止请求</h4>
<p>从 <code>kill(int pid)</code> 往下，匹配到目标时改的是 <code>p-&gt;killed</code>，以及必要时的 <code>p-&gt;state</code>。随后放锁并返回 0。整段代码没有替目标调 <code>freeproc</code>，甚至没有在这里替它调 <code>exit</code>。</p>
</div>
</div>
</div>
</section>

目标进程在内核中的安全位置检查这个标志，然后由目标自己调用 `exit`。讲者转到 `trap.c`：进入系统调用后、真正执行系统调用前，有一次检查；处理完成准备回到用户空间前，还有一次检查。后一处也覆盖用户态被时钟等设备中断打断后走过的路径。

<section class="lecture-slide rag-ppt" id="s4453" aria-labelledby="s4453-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4453-original" title="源码走读 74:13 · 第一次检查在系统调用真正开始之前"><img src="assets/screen.local/s081-13-s4453.webp" width="724" height="440" alt="源码走读 74:13：高亮处已经确认 r_scause() == 8，但还没递增用户 epc，更没调用下方的 syscall()。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4453" title="从 74:13 打开原片（新标签页，原站可能有声音）" aria-label="从 74:13 打开原片（新标签页，原站可能有声音）"><time>74:13</time></a></div></header>
<div>
<h4 id="s4453-title">第一次检查在系统调用真正开始之前</h4>
<p>高亮处已经确认 <code>r_scause() == 8</code>，但还没递增用户 <code>epc</code>，更没调用下方的 <code>syscall()</code>。若终止标志已置位，当前进程自己执行 <code>exit(-1)</code>，不用启动新一轮系统调用。</p>
</div>
</div>
</div>
</section>

这些位置适合退出，是因为进程还没有开始、或已经完成这一轮系统调用的复杂内部工作，不持有那些中途不能放弃的资源更新。对于在用户态持续计算的程序，也不需要它主动配合调用 exit；下一次中断会使内核得到检查机会。

因此 `kill` 应理解为发出终止请求，内核在合适的边界落实请求。不能把系统调用成功返回等同于目标的所有资源已经回收。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　睡在管道或控制台里的进程怎样响应 kill

目标若正在用户态，下次系统调用或中断进入内核时会检查终止标志。因此发出 `kill` 与目标实际退出之间可能有延迟。

<section class="lecture-slide rag-ppt" id="s4523" aria-labelledby="s4523-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4523-original" title="源码走读 75:23 · 第二次检查也覆盖了来自用户态的设备中断"><img src="assets/screen.local/s081-13-s4523.webp" width="862" height="339" alt="源码走读 75:23：顺着 syscall() 与 devintr() 两条分支往下看，汇合后才是又一个 if(p-&gt;killed)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4523" title="从 75:23 打开原片（新标签页，原站可能有声音）" aria-label="从 75:23 打开原片（新标签页，原站可能有声音）"><time>75:23</time></a></div></header>
<div>
<h4 id="s4523-title">第二次检查也覆盖了来自用户态的设备中断</h4>
<p>顺着 <code>syscall()</code> 与 <code>devintr()</code> 两条分支往下看，汇合后才是又一个 <code>if(p-&gt;killed)</code>。再下面才判断定时器是否需要 <code>yield()</code>。所以只顾在用户态计算的进程也会遇到检查点。</p>
</div>
</div>
</div>
</section>

但若目标卡在内核里的长时间等待呢？例如正从控制台读取输入，用户也许明天才键入下一个字符。若只等正常系统调用结束，终止请求就可能同样拖到明天。于是 xv6 的 `kill` 对睡眠进程还执行 `SLEEPING → RUNNABLE`，让它从 sleep 继续。

<section class="lecture-slide rag-ppt" id="s4606" aria-labelledby="s4606-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4606-original" title="源码走读 76:46 · 没有数据到达，kill 也能让进程离开睡眠"><img src="assets/screen.local/s081-13-s4606.webp" width="585" height="280" alt="源码走读 76:46：蓝行把 SLEEPING 改成 RUNNABLE，上方已经写了 p-&gt;killed = 1。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4606" title="从 76:46 打开原片（新标签页，原站可能有声音）" aria-label="从 76:46 打开原片（新标签页，原站可能有声音）"><time>76:46</time></a></div></header>
<div>
<h4 id="s4606-title">没有数据到达，kill 也能让进程离开睡眠</h4>
<p>蓝行把 <code>SLEEPING</code> 改成 <code>RUNNABLE</code>，上方已经写了 <code>p-&gt;killed = 1</code>。这一段没有比较等待地址，更没有向控制台或管道写入一个字节。能获得 CPU 和等到所需事件仍是两件事。</p>
</div>
</div>
</div>
</section>

讲者用管道读说明后续动作：进程被唤醒后回到等待循环顶部，管道可能仍没有数据；循环检查 `p->killed`，发现已被请求终止，就释放相关锁并返回错误，而不是再次睡下去。系统调用逐层返回到 `usertrap`，由那里看到终止标志并调用 `exit`。

<section class="lecture-slide rag-ppt" id="s4633" aria-labelledby="s4633-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4633-original" title="源码走读 77:13 · 管道仍空，为什么这回不再睡？"><img src="assets/screen.local/s081-13-s4633.webp" width="632" height="329" alt="源码走读 77:13：高亮循环在数据未到、写端仍开着时进入。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4633" title="从 77:13 打开原片（新标签页，原站可能有声音）" aria-label="从 77:13 打开原片（新标签页，原站可能有声音）"><time>77:13</time></a></div></header>
<div>
<h4 id="s4633-title">管道仍空，为什么这回不再睡？</h4>
<p>高亮循环在数据未到、写端仍开着时进入。紧接着的 <code>pr-&gt;killed</code> 为真就先放管道锁，再返回 −1；下面那条 <code>sleep</code> 因而不会再执行。真正的退出在系统调用逐层返回以后。</p>
</div>
</div>
</div>
</section>

这里不是在 `kill` 里面直接完成清理，也不是睡眠函数自动退出调用者。是否能放弃当前工作，是具体等待循环的责任。只有在这里中止不会破坏内核状态时，才可以根据 killed 标志提前返回。

这也是醒来必须重新检查条件的另一个原因：这次唤醒来自终止请求，根本没有保证管道变得可读。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　磁盘等待不能任意中止；权限与 init 的提问

并非每个等待循环都检查 killed。讲者打开磁盘驱动，指出等待磁盘块完成的 while 循环只看请求是否结束，没有因为被 kill 就直接退出。

<section class="lecture-slide rag-ppt" id="s4730" aria-labelledby="s4730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4730-original" title="源码走读 78:50 · 换成磁盘，醒来还得看 b-&gt;disk"><img src="assets/screen.local/s081-13-s4730.webp" width="774" height="318" alt="源码走读 78:50：通知设备后，蓝色的 sleep(b, &amp;disk.vdisk_lock) 在 while(b-&gt;disk == 1) 里。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></div></header>
<div>
<h4 id="s4730-title">换成磁盘，醒来还得看 b-&gt;disk</h4>
<p>通知设备后，蓝色的 <code>sleep(b, &amp;disk.vdisk_lock)</code> 在 <code>while(b-&gt;disk == 1)</code> 里。若只是 <code>kill</code> 让它恢复，设备尚未完成，循环就会再等；请求完成后才轮到下面的 <code>free_chain</code>。</p>
</div>
</div>
</div>
</section>

原因是这一 I/O 可能位于创建文件等操作的中间。一个文件系统操作会涉及多次读取、写入；即使此刻线程没有运行、正在睡眠，也不意味着整个操作处于可随意放弃的状态。xv6 选择继续等磁盘完成，并完成系统调用，再由 `usertrap` 检查终止标志。

**学生问：既然进程可以 kill 别人，为什么不杀掉所有其他进程，独占机器？** 讲者先开了分时机器使用纪律的玩笑，再说明 xv6 是教学系统，省略了权限体系。真实系统会把进程与用户身份联系起来，并在 kill 等接口检查权限；例如普通用户不能任意终止别人的进程。这里是概念性说明，不是对 Linux 完整权限规则的逐条列举。

**又有人问：init 会不会退出？** 讲者查看 `user/init.c`，看到 fork 失败时确有调用 exit 的错误路径，但指出系统设计意图是 init 始终运行、反复等待子进程。接下来又回到内核检查 init 真退出时会发生什么。

<section class="lecture-slide rag-ppt" id="s4858" aria-labelledby="s4858-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4858-original" title="源码走读 80:58 · fork 后的两处 exit，执行者却不同"><img src="assets/screen.local/s081-13-s4858.webp" width="672" height="283" alt="源码走读 80:58：外层循环里 fork() 返回负数时，报错并 exit(1) 的是 init 本身。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4858" title="从 80:58 打开原片（新标签页，原站可能有声音）" aria-label="从 80:58 打开原片（新标签页，原站可能有声音）"><time>80:58</time></a></div></header>
<div>
<h4 id="s4858-title">fork 后的两处 exit，执行者却不同</h4>
<p>外层循环里 <code>fork()</code> 返回负数时，报错并 <code>exit(1)</code> 的是 init 本身。下方 <code>pid == 0</code> 分支中，只有 <code>exec(&quot;sh&quot;, argv)</code> 失败才会到那里的 <code>exit(1)</code>，而此时运行的是孩子。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　init 不能消失；关机为什么绕不开文件系统

<section class="lecture-slide rag-ppt" id="s4877" aria-labelledby="s4877-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4877-original" title="源码走读 81:17 · init 要等的不只是那个 shell"><img src="assets/screen.local/s081-13-s4877.webp" width="668" height="372" alt="源码走读 81:17：蓝行 wait((int *) 0) 不取退出码，却记下返回的 wpid。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4877" title="从 81:17 打开原片（新标签页，原站可能有声音）" aria-label="从 81:17 打开原片（新标签页，原站可能有声音）"><time>81:17</time></a></div></header>
<div>
<h4 id="s4877-title">init 要等的不只是那个 shell</h4>
<p>蓝行 <code>wait((int *) 0)</code> 不取退出码，却记下返回的 <code>wpid</code>。只有它等于 shell 的 PID，才跳出内层循环重新启动 shell；收养来的其他进程退出时，回收完继续等。</p>
</div>
</div>
</div>
</section>

在 `exit` 开头可以看到，如果当前进程是 init，内核会 panic。若 init 消失，交给它的退出子进程就没人 `wait`，资源不能完成回收，进程槽会逐渐耗尽。因此不能把用户态 init 中存在错误退出分支理解为系统支持正常结束 init。

<section class="lecture-slide rag-ppt" id="s4905" aria-labelledby="s4905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4905-original" title="源码走读 81:45 · 内核拒绝让 init 当普通进程退出"><img src="assets/screen.local/s081-13-s4905.webp" width="680" height="417" alt="源码走读 81:45：exit 刚用 myproc() 找到当前进程，便先和 initproc 比较。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=4905" title="从 81:45 打开原片（新标签页，原站可能有声音）" aria-label="从 81:45 打开原片（新标签页，原站可能有声音）"><time>81:45</time></a></div></header>
<div>
<h4 id="s4905-title">内核拒绝让 init 当普通进程退出</h4>
<p><code>exit</code> 刚用 <code>myproc()</code> 找到当前进程，便先和 <code>initproc</code> 比较。相等时直接 <code>panic(&quot;init exiting&quot;)</code>，连下方遍历文件描述符的正常清理都不会开始。用户程序写有出错路径，不代表内核能在失去 init 后继续运行。</p>
</div>
</div>
</div>
</section>

**学生问：那么关闭整个操作系统需要做什么？** 讲者先用“拔掉电源”开玩笑，再区分停止执行与正确保留持久状态。文件系统在重启之间保留，实质是磁盘上的数据结构。如果关机或断电发生在一次复杂更新中间，必须有办法避免磁盘留下破坏不变式、无法恢复的状态。

例如创建文件不是一个不可分割的磁盘动作。即便机器突然停止，也希望下次能把文件系统恢复到正确状态。后续讲座会研究为此需要的机制；它比“让 CPU 不再取指令”复杂得多。

此外还取决于机器上运行什么服务。如果是很多其他计算机通过网络依赖的数据库服务器，能否关机还涉及服务连续性。反过来，若没有这样的工作负担，主要问题就是保证文件系统处于可接受的状态，然后停止执行。讲者并未在这里演示 xv6 的关机命令，也没有把拔电当成通用的操作建议。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/gP67sJ4PTnc?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–85:26　关机回答的收尾与 P/V 接口

讲者继续把关机问题归结为两个层次：一方面确保持久化的文件系统能够正确保留或恢复；另一方面看正在运行的程序是否承担不能随意中断的工作。如果这些都处理妥当，机器停止执行本身没有神秘之处。提问者表示理解。

最后还有一个关于信号量接口的问题：前面说的接口是不是 P 和 V 两个函数？讲者确认教材讨论的信号量对象提供的就是这两项基本操作，并提醒 xv6 本身并没有直接提供这套信号量实现；它是教材用于解释协调机制的例子。

讲者再次询问还有没有问题，最后以简短确认结束。本段结束时间按视频元数据 85:26 封顶；最后一条自动字幕从 85:25.120 开始，其原始显示结束时间稍超出视频长度。

## 来源、校订与覆盖说明

- 视频：Robert Morris 主讲，David Morejon 频道，2020-10-21 发布，*6.S081 Fall 2020 Lecture 13: Sleep & Wakeup*，视频 ID `gP67sJ4PTnc`。官方 2020 课表所链视频，真实时长 5126 秒。
- 文字证据：无人工字幕，使用英文原语种自动字幕 `en-orig`，共 2273 条，已全部阅读。首条从 00:05.520 开始；末条原始结束 85:27.840，比元数据长 1.840 秒。开头无字幕区间未猜写发言；未逐句听音。
- 自主译述保留实际讲解顺序、推导、故障演示和问答；整理口头重复，不作为逐字翻译。自动字幕中的 switch/sked、weight、UART 等按上下文与源码分别校正为 `swtch`/`sched`、`wait`、UART。04:33 左右学生追问用词不清，正文明确标出；68:00–70:00 的并发退出问题未替讲者补造现场证明。
- 演示记录来自课堂画面与自动字幕，未在本地运行教学改写版；中断插入的确切时机是讲者据故障现象提出的解释，而非调试器实测。
- 辅助核对：[官方提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-coordination.txt)、[教学改写代码](https://pdos.csail.mit.edu/6.S081/2020/lec/l-coordination.c)。其服务器 Last-Modified 为 2025-09-05，不能断言与录课工作树逐字相同。固定源码快照 `e23d53f27f6e187732a92a2b4705639d1c260f05` 只用于 2020 机制核对，不称为录课工作树或实验分支。
- [课程笔记](#/c/mit-6.s081-2020/lec/lec13?v=notes)提炼协议与自测；[课程资料](#/c/mit-6.s081-2020/lec/lec13?v=materials)提供教材 §7.5–7.10 译文。字幕与逐段覆盖记录见本讲 `sources/`。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 13 讲实录](https://youtu.be/gP67sJ4PTnc)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
