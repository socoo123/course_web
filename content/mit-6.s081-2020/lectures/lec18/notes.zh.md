---
source: MIT 6.S081 Fall 2020 LEC18；Härtig 等，SOSP 1997
video: "OS Organization · 94:19"
license: 自主学习笔记；外部来源的许可与版本分别列于页底
status: 课堂机制与编者推演；时段按英文字幕定位，未逐句核听，未复现实验
---

# 第 18 讲 · 把 Linux 搬到用户态，一次 read 要过几道门？

**一个程序反复问自己的 PID，时间从 1.68 微秒涨到 3.95 微秒。照这个比例，原本 476 秒的编译，要等到第 1119 秒吗？** 论文里的计时器在 506 秒就停了。

先别把差距归功于某个“足够快”的 IPC。设想同一个程序又发出 `read(fd, buf, 4096)`，结果要写到谁的页？缓存里没有数据时，谁能让另一个请求先走？沿这条路径数完边界，才知道哪个数能乘、哪个数不能乘。

## 1. 文件名、页框与设备：至少有三种边界画法

在 xv6 这样的单体内核里，文件系统可以直接调用缓冲区缓存和驱动。`exec` 更能说明好处：查到文件，读可执行文件头，准备新地址空间，把段装进页，最后切换入口和栈。前后两个子系统可以共用内核对象和失败清理代码。代价也明显：驱动里的坏指针有机会碰到页表和其他进程的状态。

把文件、磁盘和虚存各自放进独立服务，情况会变。假定数据页未缓存：应用问文件服务，后者核对 `fd`，先确定逻辑偏移对应哪个块，再委托磁盘服务。磁盘完成还要通知回来。每过一道门都应写明 **带走的是控制参数、数据副本，还是访问同一页的权利**。若直接把相邻数据也映给对方，省下一次复制却可能给出不该给的内容。若命中缓存，整段设备交互又可能消失。

论文选择第三种画法：Linux 作为一个大服务器，应用与它之间用 L4 通信，文件系统和驱动在服务器内部仍可像过去那样合作。因此，课堂示范的多服务读盘路径不能用来数论文里一次 `read` 的 IPC 次数。

| 问题 | 单体 Unix 的典型回答 | L4 路线的典型回答 |
|---|---|---|
| 应用需要什么？ | 文件、进程、网络等高层接口 | 仍可需要这些接口，也可以直接使用专门服务 |
| 谁执行高级策略？ | 大量策略在内核中 | 用户态库、pager、OS 服务器等 |
| 谁最终实施隔离与资源转移？ | 内核与硬件 | 仍然是微内核与硬件，不是用户代码自行改硬件页表 |

把“用户态服务”理解成“普通函数库”，会漏掉独立地址空间的保护；把“有保护边界”理解成“自动安全”，又会漏掉授予服务的实际权限。

例如，论文的 Linux 服务器能访问整个 Linux 环境的内存，并复用大量驱动。它在用户态，并不表示 Linux 内部各子系统相互隔离。**L4 小，不等于整个可信系统只有 L4 那么大。**

沿课堂对照 [06:00 的 exec](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t0360)、[18:00 的文件请求](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t1080) 和 [66:00 的 Linux 服务器](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t3960)。[论文精读 §3](#/c/mit-6.s081-2020/lec/lec18?v=materials) 给出实际保留的中断、信号和驱动边界。强抽象还有一层代价：内核替应用决定文件布局、等待对象和进程关系；数据库想自行排布磁盘块时，就未必愿意付这笔钱。

## 2. 没有 fork 系统调用，父子如何读到不同的 x？

试着把“内核必须实现 fork”拆成真正需要完成的工作：

1. 建立一个新的受保护地址空间和执行线程。
2. 为新空间安排代码、数据、栈的映射。
3. 确定父子看到的内存语义，准备各自的寄存器状态和返回值。
4. 让新线程从合适位置开始执行。

其中，创建执行实体、受控映射和启动线程可以是微内核机制；哪些页共享、何时复制、父子关系如何登记，则由上层服务决定。若要做 COW，还必须能捕捉写故障、区分读写权限、复制并撤销相应映射，不能只共享页面就声称实现了 fork。

官方提纲给的是一条容易想清楚的路径：父进程的库发 IPC，服务器向 L4 要新 task 和线程，备好子页并映入，拷贝父页内容，再把 SP、PC 等启动状态交给子线程，向父线程回复。假如有 100 张 4 KiB 私有数据页，照此全拷要搬 400 KiB。改成下面的写时复制，若孩子只改一页就退出，且没有其他写者、没有提前复制，数据复制量可以只有 4 KiB。**建映射、记共享关系和处理故障的工作仍在。**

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

<form class="rag-reel" id="fork-pages" tabindex="-1" aria-labelledby="fork-pages-title">
<div class="rag-toolbar">
<strong id="fork-pages-title">fork 后，谁把孩子的写入挡下来？</strong>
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
<figure class="diagram" id="fork-pages-full" title="全图 · 在两个地址空间里看同一个 x"><img src="assets/diagrams/fork-pages.svg" width="480" height="374" alt="父子起初都读 7。子进程写入 9 之后，父亲还应该读到 7。图中虚线是需要撤换的旧关系。" /></figure>
<p><strong>在两个地址空间里看同一个 x</strong>父子起初都读 7。子进程写入 9 之后，父亲还应该读到 7。图中虚线是需要撤换的旧关系。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fork-pages-1" title="1 / 4　先收回直接写的权利"><img src="assets/diagrams/fork-pages-1.svg" width="480" height="374" alt="父进程若还持有可写映射，它完全可以绕过 pager 修改共享页。两边都要受约束。" /></figure>
<p><strong>先收回直接写的权利</strong>父进程若还持有可写映射，它完全可以绕过 pager 修改共享页。两边都要受约束。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fork-pages-2" title="2 / 4　把故障交给有策略的线程"><img src="assets/diagrams/fork-pages-2.svg" width="480" height="374" alt="子进程第一次写 x，L4 把故障交给它的 pager。pager 核对这是允许复制的页，而非真正的只读代码。" /></figure>
<p><strong>把故障交给有策略的线程</strong>子进程第一次写 x，L4 把故障交给它的 pager。pager 核对这是允许复制的页，而非真正的只读代码。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fork-pages-3" title="3 / 4　给新页准备内容"><img src="assets/diagrams/fork-pages-3.svg" width="480" height="374" alt="pager 安排另一个页框 Q，复制 P 的内容。此刻 Q 里仍是 7；故障指令还没有完成。" /></figure>
<p><strong>给新页准备内容</strong>pager 安排另一个页框 Q，复制 P 的内容。此刻 Q 里仍是 7；故障指令还没有完成。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fork-pages-4" title="4 / 4　撤旧、装新、重试"><img src="assets/diagrams/fork-pages-4.svg" width="480" height="374" alt="L4 实施子进程的新映射，必要的翻译同步完成后再重试写指令。父亲读 P，孩子写 Q。" /></figure>
<p><strong>撤旧、装新、重试</strong>L4 实施子进程的新映射，必要的翻译同步完成后再重试写指令。父亲读 P，孩子写 Q。</p>
</div>
</div>
</form>

再试一个坏实现：只把孩子的页改成只读，让父亲保留可写映射。下一次如果是父亲先写，根本不会产生故障，孩子就会读到新值。能否控制所有相关映射，比是否有一个叫 `fork` 的内核入口更关键。

这是**机制与策略的分工练习**，不是本课现场演示过一份可运行的 L4 fork 程序。官方提纲列有更具体的 fork 步骤，而视频主要讲到建 task、映射、pager 与 Linux 服务结构；不能把提纲例子补成虚构的课堂操作。

pager 的本质也是这个分工：

> 故障线程触发异常 → L4 暂停它并送出缺页 IPC → pager 决定给什么页 → L4 检查并实施映射 → 故障线程继续。

检查这个链条时，要问的是“谁拥有这张页、谁同意映射、谁决定故障是否合法”，而不只是“消息发给谁”。从 [33:00 的 task 与 thread](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t1980) 看到 [39:00 的故障处理](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t2340)，再对照[精读 §2 的授权条件](#/c/mit-6.s081-2020/lec/lec18?v=materials)。提纲常按 task 来讲，论文实际把 pager 关联到故障线程。

## 3. 两次消息，为什么不必进四次内核？

朴素请求—回复路径有四次独立系统调用、请求/回复的中间缓冲、多次复制，以及通用的睡眠与调度。L4 把常见模式收窄为“客户等待回复、服务器已等待请求”，才能用同步会合与直接交接缩短路径。

<form class="rag-reel" id="ipc-turn" tabindex="-1" aria-labelledby="ipc-turn-title">
<div class="rag-toolbar">
<strong id="ipc-turn-title">服务器在等，哪几步可以省掉？</strong>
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
<figure class="diagram" id="ipc-turn-full" title="全图 · 沿竖线向下读"><img src="assets/diagrams/ipc-turn.svg" width="480" height="388" alt="请求和回复各跨一次服务边界。短消息的参数可以在寄存器里随控制权一起交接。" /></figure>
<p><strong>沿竖线向下读</strong>请求和回复各跨一次服务边界。短消息的参数可以在寄存器里随控制权一起交接。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ipc-turn-1" title="1 / 4　从两条队列开始"><img src="assets/diagrams/ipc-turn-1.svg" width="480" height="388" alt="每个方向都复制进队、再复制出队。四个独立的 send 或 receive，加起来四次消息复制。" /></figure>
<p><strong>从两条队列开始</strong>每个方向都复制进队、再复制出队。四个独立的 send 或 receive，加起来四次消息复制。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ipc-turn-2" title="2 / 4　把接收动作提前"><img src="assets/diagrams/ipc-turn-2.svg" width="480" height="388" alt="闲置的服务器先阻塞在接收点。以后客户到达时，内核已经知道下一步该由谁执行。" /></figure>
<p><strong>把接收动作提前</strong>闲置的服务器先阻塞在接收点。以后客户到达时，内核已经知道下一步该由谁执行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ipc-turn-3" title="3 / 4　把客户留在 call 里"><img src="assets/diagrams/ipc-turn-3.svg" width="480" height="388" alt="请求可直接交到接收线程；客户等回复，不必先返回用户态再来一次接收。" /></figure>
<p><strong>把客户留在 call 里</strong>请求可直接交到接收线程；客户等回复，不必先返回用户态再来一次接收。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ipc-turn-4" title="4 / 4　回复和下一次接收合在一起"><img src="assets/diagrams/ipc-turn-4.svg" width="480" height="388" alt="服务器交出结果，同时声明愿意再等。客户像从 call 返回一样继续，通用调度循环不必介入这条快路径。" /></figure>
<p><strong>回复和下一次接收合在一起</strong>服务器交出结果，同时声明愿意再等。客户像从 call 返回一样继续，通用调度循环不必介入这条快路径。</p>
</div>
</div>
</form>

如果 4096 字节恰好是一次 `read` 的返回数据，别急着把它算成 4096 字节的回复消息。论文里的服务器可以按进程的逻辑页表找到缓冲区对应的页，在自己的地址空间中完成复制，再用短消息回复读了多少字节。反过来，一条只递送访问权的 IPC 也不能证明用户数据从未被复制。

可以用下面的检查表分析类似优化：

| 要减少的工作 | 依赖的条件 | 不能因此声称 |
|---|---|---|
| 内核消息队列与中间复制 | 双方都已提供缓冲区，通信同步 | 永远不需要等待或调度 |
| 消息数据的内存复制 | 短消息能装入约定寄存器 | CPU 完全没有执行开销 |
| 大块数据复制 | 可通过页映射交付访问权 | 接收者读取数据也免费 |
| 多次用户/内核往返 | 合并 call、reply-and-wait | 请求与回复变成同一个方向 |
| 通用调度开销 | 已知且可运行的接收者等待消息 | 没有发生执行主体变化 |

因此，“同步”不是天然比“异步”优越。同步语义把某些状态变得确定，从而允许专门化；如果应用确实需要异步缓冲，就要在某个地方重新实现缓冲和相应资源管理。回到 [45:00 的初稿](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t2700)、[54:00 的直接交接](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t3240) 与 [60:00 的等待条件](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t3600)。若确实要异步管道语义，看[表 4 的缓冲线程和映射实验](#/c/mit-6.s081-2020/lec/lec18?v=materials&section=map-bandwidth)。

## 4. A 卡在磁盘上，只有一条主线程还能接 B 吗？

读 L4Linux 时，建议脑中保留两张不同的表：

- **L4 的表**：有哪些 task、用户线程、主服务器线程、中断线程；它们的优先级和就绪状态是什么。
- **Linux 服务器的表**：哪些进程有尚未完成的系统调用，哪个内核协程等磁盘，哪个可以继续。

<form class="rag-reel" id="server-stacks" tabindex="-1" aria-labelledby="server-stacks-title">
<div class="rag-toolbar">
<strong id="server-stacks-title">A 在等盘，B 的系统调用靠谁跑？</strong>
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
<figure class="diagram" id="server-stacks-full" title="全图 · 不要把紫行当成第四颗 CPU"><img src="assets/diagrams/server-stacks.svg" width="480" height="392" alt="A 和 B 有各自未完成的调用，常规服务却只用一个 L4 主线程。紫行标出它借用的 Linux 执行上下文。" /></figure>
<p><strong>不要把紫行当成第四颗 CPU</strong>A 和 B 有各自未完成的调用，常规服务却只用一个 L4 主线程。紫行标出它借用的 Linux 执行上下文。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="server-stacks-1" title="1 / 4　A 的读请求遇到缺块"><img src="assets/diagrams/server-stacks-1.svg" width="480" height="392" alt="主线程在 A 的内核栈上发起磁盘访问，保存尚未做完的工作。" /></figure>
<p><strong>A 的读请求遇到缺块</strong>主线程在 A 的内核栈上发起磁盘访问，保存尚未做完的工作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="server-stacks-2" title="2 / 4　留下 A 的栈，改办 B 的事"><img src="assets/diagrams/server-stacks-2.svg" width="480" height="392" alt="主线程可以回到接收点。L4 让 B 运行并发出请求后，同一主线程换用 B 的内核栈。" /></figure>
<p><strong>留下 A 的栈，改办 B 的事</strong>主线程可以回到接收点。L4 让 B 运行并发出请求后，同一主线程换用 B 的内核栈。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="server-stacks-3" title="3 / 4　中断先找独立线程"><img src="assets/diagrams/server-stacks-3.svg" width="480" height="392" alt="L4 把设备事件送到中断线程。图中 IRQ 合并了相关上、下半部的工作；此刻服务 A 的栈仍未运行。" /></figure>
<p><strong>中断先找独立线程</strong>L4 把设备事件送到中断线程。图中 IRQ 合并了相关上、下半部的工作；此刻服务 A 的栈仍未运行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="server-stacks-4" title="4 / 4　唤醒不等于已返回"><img src="assets/diagrams/server-stacks-4.svg" width="480" height="392" alt="主线程能接着用 A 的栈完成读操作。对 A 回复后，A 的用户线程还要等 L4 让它运行。" /></figure>
<p><strong>唤醒不等于已返回</strong>主线程能接着用 A 的栈完成读操作。对 A 回复后，A 的用户线程还要等 L4 让它运行。</p>
</div>
</div>
</form>

把上图的磁盘换成空管道更容易检验：A 的 `read` 必须先等 B 写入。若 Linux 主线程把整个服务入口都堵死在 A 上，B 就算被 L4 调度到，也只会卡在向服务器交请求的地方。能保存 A 的内核栈并回去接收新请求，首先解决的是**并发进展**，不是让单核并行执行两段代码。

Linux 内部的 `schedule()` 切到另一个协程，不等于 L4 马上调度那个进程的用户线程。主服务线程阻塞，也不意味着所有 Linux 应用一定都不能运行。

论文尽量保留单处理器 Linux 的同步假设，所以没有简单把每个内核协程都替换成可独立调度的 L4 线程。这里讨论的是特定移植方案，不是“Linux 2.0 没有 SMP”的普遍历史断言；实际中断线程和调度级别见课程资料 §3.2，对应 [69:00 两层线程](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t4140)、[72:00 单处理器假设](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t4320) 与 [75:00 调度代价](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t4500)。

## 5. 476 秒该乘几倍？先找真正变慢的部分

下面是**编者用于理解测量的简化模型**，不是论文测出的时间构成。假设一个原生程序总时间为 $T$，其中比例 $f$ 是会被新边界放大的短调用成本，剩余部分完全不变；这部分成本放大为 $r$ 倍，则：

$$
\frac{T'}{T}=(1-f)+rf=1+f(r-1).
$$

用表 2 的时间比 $r=3.95/1.68\approx2.35$ 举例：若 $f=0.04$，整体约慢 $0.04\times1.35=5.4\%$；若 $f=0.5$，就会慢约 67.5%。同一个 IPC 实现，在两种工作负载中可以得到完全不同的应用代价。

<form class="rag-reel" id="short-call-share" tabindex="-1" aria-labelledby="short-call-share-title">
<div class="rag-toolbar">
<strong id="short-call-share-title">每次调用用时变成 2.35 倍，整个程序呢？</strong>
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
<figure class="diagram" id="short-call-share-full" title="全图 · 把原程序都定为 100 个时间单位"><img src="assets/diagrams/short-call-share.svg" width="480" height="373" alt="横条共用一把尺。只让蓝色一段增长，甲多花 5.4，乙却多花 67.5。这是模型，不是论文应用实测。" /></figure>
<p><strong>把原程序都定为 100 个时间单位</strong>横条共用一把尺。只让蓝色一段增长，甲多花 5.4，乙却多花 67.5。这是模型，不是论文应用实测。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="short-call-share-1" title="1 / 4　甲先付出四个单位"><img src="assets/diagrams/short-call-share-1.svg" width="480" height="373" alt="左侧其他工作要 96，只有最右边四个单位受短调用路径影响。" /></figure>
<p><strong>甲先付出四个单位</strong>左侧其他工作要 96，只有最右边四个单位受短调用路径影响。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="short-call-share-2" title="2 / 4　用时多出 5.4"><img src="assets/diagrams/short-call-share-2.svg" width="480" height="373" alt="四个单位变成 9.4。已经付过的四个单位不用再加一遍。" /></figure>
<p><strong>用时多出 5.4</strong>四个单位变成 9.4。已经付过的四个单位不用再加一遍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="short-call-share-3" title="3 / 4　乙把一半时间花在短调用"><img src="assets/diagrams/short-call-share-3.svg" width="480" height="373" alt="同样的 100 个单位，蓝色部分现在是 50。" /></figure>
<p><strong>乙把一半时间花在短调用</strong>同样的 100 个单位，蓝色部分现在是 50。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="short-call-share-4" title="4 / 4　乙的蓝段本身已超过旧总长"><img src="assets/diagrams/short-call-share-4.svg" width="480" height="373" alt="50 变成 117.5，加上不变的 50，得到 167.5。比值不同的原因是受影响份额不同。" /></figure>
<p><strong>乙的蓝段本身已超过旧总长</strong>50 变成 117.5，加上不变的 50，得到 167.5。比值不同的原因是受影响份额不同。</p>
</div>
</div>
</form>

现在重算开头那道题。把整个编译当成短调用，才会预测 $476\times3.95/1.68\approx1119$ 秒。实测多出的 30 秒相对原来的 476 秒约为 **6.30%**。就算把这 30 秒全部归给每次多出的 2.27 微秒，也要等价于约 1322 万个这样的额外开销；这只是量级换算，**不是对编译过程的调用计数**。

课堂从 [78:00 的 getpid](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t4680) 转到 [81:00 的 AIM](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t4860)。[精读图 5](#/c/mit-6.s081-2020/lec/lec18?v=materials&section=pid-ledger) 再追问一步：如果请求与回复用了 356 周期，为什么净增加只有 303？

实际系统还有缓存、调度、等待时间与不同系统调用的差异，不能反过来用 AIM 的 5% 数字精确推断 $f$。更不能把一次 `getpid` 的比值施加到所有内核代码上：较重的文件操作中，真正的文件系统工作可能并未按同样倍数增加。

这说明需要两类测量：**微基准找机制成本，宏基准看它是否重要。** 也解释为什么“IPC 很快”与“应用足够快”之间仍需要证据。具体测量平台、表 2–3、图 7–9 及各类百分比口径见课程资料 §4。

## 6. 为什么改用软件查表，连不拷数据的 getpid 都快了？

dual-space mistake 的启发不是“不要用 MMU”，而是：**局部便利是否破坏了整条路径的复用？**

硬件翻译通常能凭 TLB 缓存映射取得优势。但如果为了让用户指针直接可用而扩张、复制服务器地址空间，导致每次调用都失去 small-space 优化并刷新 TLB，局部省下的软件查询就可能换来更大的工作集重建成本。

<form class="rag-reel" id="dual-space" tabindex="-1" aria-labelledby="dual-space-title">
<div class="rag-toolbar">
<strong id="dual-space-title">让硬件直接翻译用户指针，为何更慢？</strong>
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
<figure class="diagram" id="dual-space-full" title="全图 · 看调用返回后还能留下什么"><img src="assets/diagrams/dual-space.svg" width="480" height="389" alt="早期设计为每位客户准备一个大服务器空间。下面三个小格只示意 TLB 内容的变化，并非实测容量。" /></figure>
<p><strong>看调用返回后还能留下什么</strong>早期设计为每位客户准备一个大服务器空间。下面三个小格只示意 TLB 内容的变化，并非实测容量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dual-space-1" title="1 / 4　给 A 开一扇窗口"><img src="assets/diagrams/dual-space-1.svg" width="480" height="389" alt="把 A 的用户映射放入服务器空间，copyin 可以像普通访存一样使用硬件翻译。" /></figure>
<p><strong>给 A 开一扇窗口</strong>把 A 的用户映射放入服务器空间，copyin 可以像普通访存一样使用硬件翻译。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dual-space-2" title="2 / 4　B 换来第二套空间"><img src="assets/diagrams/dual-space-2.svg" width="480" height="389" alt="每份空间共享 Linux 代码与数据，另配各自的客户映射。复制的是地址布局，不是整份 Linux 数据。" /></figure>
<p><strong>B 换来第二套空间</strong>每份空间共享 Linux 代码与数据，另配各自的客户映射。复制的是地址布局，不是整份 Linux 数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dual-space-3" title="3 / 4　跨域时丢掉复用机会"><img src="assets/diagrams/dual-space-3.svg" width="480" height="389" alt="大空间不能再用这版 L4 的小空间优化。前一次积攒的翻译清空，重返该空间又要重填。" /></figure>
<p><strong>跨域时丢掉复用机会</strong>大空间不能再用这版 L4 的小空间优化。前一次积攒的翻译清空，重返该空间又要重填。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dual-space-4" title="4 / 4　让服务器变小"><img src="assets/diagrams/dual-space-4.svg" width="480" height="389" alt="服务器按客户的逻辑页表查地址，自己只留一套空间。A 与服务器 S 的热点翻译有机会并存。" /></figure>
<p><strong>让服务器变小</strong>服务器按客户的逻辑页表查地址，自己只留一套空间。A 与服务器 S 的热点翻译有机会并存。</p>
</div>
</div>
</form>

`getpid` 正是有用的反例。它几乎不需要复制大块用户数据，却同样得进出服务器。如果只说“软件 copyin 更快”，就解释不了这条路径从约 18 微秒变为约 4 微秒。**共享的受益者是每次调用都要经过的地址空间交接。** 这两个近似值比较旧、新 L4Linux；表 2 的 1.68 与 3.95 微秒比较原生和最终实现，别把基线换掉。

因此，比较两个方案时要数完整生命周期：建立映射、切换空间、保存缓存内容、首次访问重填、后续复用、撤销映射。不要只拿“单次硬件查询”和“单次软件查询”比较。

连读 [84:00 的早期方案](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t5040)、[87:00 的复制成本](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t5220) 和 [93:00 的 TLB 追问](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t5580)。[论文精读 §3.4](#/c/mit-6.s081-2020/lec/lec18?v=materials) 列出 25 与 11–30 个周期各自的缓存条件。

## 7. 常见误读速查

| 误读 | 修正 |
|---|---|
| 微内核不能支持 Unix 应用 | 高层接口可以由服务器提供；接口与实现位置分开判断 |
| L4Linux 把所有驱动都隔离为独立服务 | 论文保留一个大 Linux 服务器，驱动大多复用其中实现 |
| 服务在用户态就与普通应用同等无权 | 是否能访问内存、设备、控制中断，取决于授予的资源与权限 |
| 一个 Linux 主服务线程意味着没有其他线程 | 中断 top-half、bottom-half 及用户进程中的信号线程另有安排 |
| 缺页一定由一个系统级 pager 统一处理 | pager 可按线程关联，还能形成层次 |
| 图 8 横轴就是并发进程数 | 原文标注 AIM simulated load，不能凭提纲概括替换正式单位 |
| 95% 吞吐等于所有程序运行时间只多 5% | 吞吐比与时间比不同，工作负载与饱和点也不同 |
| 相同主频的处理器能直接比较架构优劣 | 表 6、SPIN 对照使用不同架构，需保留平台限制 |
| 微内核安全且性能可用，所以必然取代 Linux | 采用还取决于功能、兼容、工具与迁移收益；论文只解决部分问题 |

## 8. 自测：先回答，再展开

<details><summary>文件服务器能发映射 IPC，为什么不能据此读任意进程的秘密？</summary>

映射原语基于调用者已经拥有的页面和相应授权，并要求接收条件成立；它不是任意物理地址读写接口。但某个真实服务器若被授予所有用户内存，本来就处在更大的信任范围内。必须分析具体权限，不能只背“微内核安全”。

</details>

<details><summary>服务器未在 receive 等待时，客户端仍能走“直接返回到服务器”的同一快路径吗？</summary>

不能直接假定可以。同步语义要求会合；需要等待或处理其他状态。课堂优化以服务器闲时已阻塞在接收点为常见情况，并没有消除所有慢路径。

</details>

<details><summary>把 Linux 中每个等磁盘的内核协程改成独立 L4 线程，会自动更快吗？</summary>

不会。论文硬件单核，没有多核并行收益；原有同步假设还可能被破坏，需要新同步并增加切换成本。必须先判断解决的是阻塞、并发组织还是并行吞吐问题。

</details>

<details><summary>假设原来只有 1% 的时间受边界开销影响，这部分变成 3 倍，总时间变成多少？</summary>

在其他部分不变的简化假设下，$0.99+0.01\times3=1.02$，只慢 2%。若系统其他部分也变化，不能继续直接使用这个结果。

</details>

<details><summary>映射 RPC 的带宽达数千 MB/s，能否据此承诺应用按同样速度处理数据？</summary>

不能。测试主要支付映射和撤销的通信成本，没有支付生成或消费全部数据的工作。获取页面访问权与真正读取每个字节不同；缓存和应用逻辑仍会限制速度。

</details>

<details><summary>要验证“把 Linux 拆成多个服务器仍只慢 5%”，本文哪组实验足够？</summary>

没有一组足够。兼容实验测的是单 Linux 服务器；扩展实验提供局部可行实例。需要真正的多服务器实现、可比负载与通信路径分析，才可检验该新命题。

</details>

<details><summary>客户给出从页内偏移 4090 开始的 12 字节缓冲区。第一页可写，能根据它完成整个 copyout 吗？</summary>

按 4096 字节页算，前 6 字节在第一页，后 6 字节要重新确定映射与写权限。虚拟页相邻不表示对应的物理页相邻。服务器有大范围内存访问权，反而更须按客户视图逐段核对。

</details>

<details><summary>已知最大吞吐从 130 降为 123 jobs/min。处理同一批工作一定只多用 5.38% 的时间吗？</summary>

吞吐损失是 $7/130$。即使假设整批工作都按各自的最大稳定吞吐运行，时间增幅也是 $130/123-1\approx5.69\%$。图 8 还分不同负载，不能把这个理想换算当成实测时间差。

</details>

## 引用、版本与边界

- 课堂：Robert Morris，MIT 6.S081 Fall 2020 LEC18，*OS Organization*，视频 `dM9PLdaTpnA`，94:19；依据全部英文 ASR，未逐句核听。时段链接指向[课堂译稿](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t0000)的三分钟窗口。
- 论文：Hermann Härtig 等，*The Performance of µ-Kernel-Based Systems*，SOSP 1997，全文 15 页；机制、图表、许可和实验条件完整定位在本讲课程资料及 `sources/coverage.json`。论文为 ACM 版权，自主译述不标作全文译文。
- [官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-organization.txt) 仅用于核对。MIT 2020 课表页标有 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，该声明不自动覆盖外链视频和论文。
- 提纲还有详细 fork 路径、copyin/out 和驱动要点，视频并未逐项展开；相关机制在课程资料 §2–3，未伪造时间轴或现场代码演示。分步图均为编者绘制，父子页、交接时序与份额例子为推演，不是录课实拍或新的性能测量。
- 未执行 L4、Linux 或 xv6 实验；共享 xv6 参考快照 `e23d53f27f6e187732a92a2b4705639d1c260f05` 不等于录课工作树，本讲没有以它冒充论文 Linux 2.0 源码。
