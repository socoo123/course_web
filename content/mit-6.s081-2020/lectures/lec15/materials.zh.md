---
source: Russ Cox、Frans Kaashoek、Robert Morris，xv6 book rev1（2020-08-31），§8.4–8.6，印刷页84–87至§8.7前
license: 教材MIT许可；原始版权声明与许可全文见页底
status: rev1 日志三节译文，对照固定快照中的提交、重放与解钉。文件系统其余小节见第 14 讲。
---

# 第 15 讲 · xv6 的日志究竟保存了什么？

教材 rev1 印刷页 84–87，§8.4 到 §8.6，止于块分配器之前。**第一遍只跟磁盘，第二遍再跟 RAM。** 第 84 页谈截断，第 85 页谈头部，第 86 页才把事务拆成缓存登记和四步提交。若从一开始就把 `log_write` 当成了设备写，这三处看上去会互相矛盾。

下列三节保留教材正文、行号和两段省略式代码。标有“编者”的段落、动画、数值算例及读后题是另加的，不属于原文。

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

## §8.4 日志层

文件系统设计中最有趣的问题之一，是崩溃恢复。问题的根源在于，许多文件系统操作涉及多次磁盘写；如果只完成其中一部分就发生崩溃，磁盘上的文件系统可能处于不一致状态。例如，假设系统在截断文件时崩溃——截断是把文件长度设为零，并释放它的内容块。根据磁盘写入的先后顺序，崩溃后可能留下一个仍然引用已被标为空闲的内容块的 inode；也可能留下一个已分配、却没有任何引用指向它的内容块。

后一种情况相对温和，但 inode 引用已经释放的块，很可能在重启后造成严重问题。重启后，内核可能把这个块分配给另一个文件，于是两个不同文件无意间指向同一个块。如果 xv6 支持多个用户，这还可能成为安全问题：旧文件的所有者能够读写另一个用户的新文件中的块。

xv6 用一种简单的日志机制，解决文件系统操作期间的崩溃问题。一个 xv6 系统调用不会直接写磁盘上的文件系统数据结构。相反，它先把所有准备进行的磁盘写的描述，放进磁盘上的日志。当系统调用已经把全部写入记录到日志后，再向磁盘写入一个特殊的**提交记录**，表示日志中包含一个完整操作。随后，系统调用把这些写入复制到磁盘上的文件系统数据结构。完成这些写后，系统调用清除磁盘日志。

如果系统崩溃并重新启动，文件系统代码会在运行任何进程之前，按以下方式恢复：如果日志被标记为包含一个完整操作，恢复代码就把日志中的写入复制到它们在磁盘文件系统中应该出现的位置。如果日志没有被标记为包含完整操作，恢复代码就忽略日志。最后，恢复代码清除日志。

为什么 xv6 的日志能解决文件系统操作中的崩溃问题？如果崩溃发生在操作提交之前，磁盘日志就不会被标为完整，恢复代码会忽略它；磁盘状态将与操作从未开始时一样。如果崩溃发生在操作提交之后，恢复代码会重放该操作的全部写入；若操作此前已经开始向磁盘文件系统结构写入，重放可能会重复其中一些写。无论哪种情况，日志都让操作相对于崩溃具有原子性：恢复后，该操作的写入要么全部出现在磁盘上，要么全部不出现。

### 编者精读 · 截断与追加的危险顺序正好相反

对照[原书 p.84–85 的 file truncation](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf#page=84)。只看一个已分配块，记 `(P,A)` 为“inode 还有指针、位图说已分配”。截断要从 `(1,1)` 到 `(0,0)`；追加方向正相反。

| 先写什么 | 截断的中间态 | 追加的中间态 |
|---|---|---|
| 指针 | `(0,1)` 暂时泄漏 | `(1,0)` 可能重复分配 |
| 位图 | `(1,0)` 可能重复分配 | `(0,1)` 暂时泄漏 |

不存在对这两个方向都能避免错误共享的固定“先写某种块”。即使按操作选顺序，把中间态都变成泄漏，也没有实现全有或全无。这里讨论的是恢复后的可观察结果，不要求安装过程的每个时刻都能直接挂载。

## §8.5 日志设计

日志位于一个已知的固定位置，具体位置由超级块指定。日志由一个头部块，以及紧随其后的一串已更新块的副本组成；后者称为“已记入日志的块”。头部块包含一个扇区号数组，每个已记录块对应一个编号，同时还包含日志块的数量。

磁盘头部块中的数量有两种含义：为零，表示日志中没有事务；非零，表示日志中有一个完整、已经提交的事务，包含指定数量的日志块。xv6 在事务提交时才写头部块，不会提前写；把日志块复制到文件系统之后，再将数量设为零。因此，在事务执行中途、尚未提交时崩溃，日志头里的数量会是零；提交之后、清理之前崩溃，数量会非零。

每个系统调用的代码会标出一串写入的开始和结束，这串写入必须相对于崩溃保持原子性。为了让不同进程的文件系统操作并发执行，日志系统可以把多个系统调用的写入累积到同一个事务中。因此，一次提交可能包含多个完整系统调用的写入。为了避免把一个系统调用拆进不同事务，日志系统只在没有文件系统调用仍在执行时提交。

把多个事务一起提交的思想称为**组提交**（group commit）。组提交把一次提交的固定开销分摊给多个操作，从而减少磁盘操作次数。它还一次性把更多并发写交给磁盘系统，可能让磁盘在旋转一周的过程中完成这些写。xv6 的 virtio 驱动不支持这样的批处理，但 xv6 的文件系统设计允许采用它。

xv6 在磁盘上划出固定大小的空间保存日志。一个事务中，各系统调用写入的块总量必须能放进这片空间。这会带来两个后果。

首先，不能允许任何单个系统调用写入的不同块数超过日志容量。对大多数系统调用，这不是问题；但 `write` 和 `unlink` 都有可能修改很多块。一次大文件写入可能涉及许多数据块、许多位图块以及一个 inode 块；删除大文件可能修改许多位图块和一个 inode。xv6 的 `write` 把大写入拆成多个可以放进日志的小写入；`unlink` 在实践中不会因此出问题，因为 xv6 文件系统只使用一个位图块。

其次，由于日志空间有限，日志系统只有在确定某个系统调用的写入能放进日志剩余空间时，才允许该系统调用开始。

> 编者注：上文“避免拆分系统调用”描述常规的 `begin_op` / `end_op` 操作边界；同一节随后明确指出，大 `write` 是例外，它在实现中被主动分段。不要由前一句推出“任意大小的用户 `write` 都具有整体崩溃原子性”。单个位图块的结论也针对这版小文件系统，不能直接推广到扩容后的实现。

### 编者精读 · 第 85 页的 sector number 该怎样读？

把头中的 `block[i]` 看成 **home 的文件系统块号**。在 2020 核对树中 `kernel/fs.h` 令 `BSIZE = 1024`，`kernel/virtio_disk.c` 才将块号乘 `BSIZE/512` 得到设备起始扇区号。日志块 3 从扇区 6 开始，目标块 33 则从扇区 66 开始。不要用“扇区”这个词推出整块 1024 字节硬件原子写。

按 `mkfs/mkfs.c` 和 `kernel/param.h` 算一次格式：`logstart = 2`，`nlog = 30`，所以 2 是头，3–31 共 **29 个内容槽**。`dinode` 为 64 字节，每块装 16 个；`200/16 + 1` 按整数除法得到 13 个 inode 块，占 32–44。`FSSIZE = 1000`，一张位图覆盖 `8 × 1024 = 8192` 块，所以 45 是唯一位图，46 起是内容区。这解释了课堂块号的类别，不保证任何人下次创建文件仍会拿到同一号码。

入口 `begin_op` 用 `LOGSIZE` 作比较值，`log_write` 却还检查 `n >= log.size - 1`，且旧快照把这个检查放在查重之前。**入口等式刚好等于 30 被放行，不等于真能新增第 30 个不同块**；在已登记 29 块的假定状态下，连重复登记也会先碰到该检查。这里说的是条件分支的静态含义，不声称普通工作负载能达到这个状态。

## §8.6 代码：日志

系统调用通常按下面的方式使用日志：

```c
begin_op();
...
bp = bread(...);
bp->data[...] = ...;
log_write(bp);
...
end_op();
```

`begin_op`（`kernel/log.c:126`）会等待，直到日志系统当前没有在提交，并且还有足够的未预留日志空间，能够容纳本次调用将产生的写入。`log.outstanding` 统计已经预留日志空间的系统调用数量；总预留量是 `log.outstanding` 乘以 `MAXOPBLOCKS`。增加 `log.outstanding`，既为本次调用预留空间，也防止它执行期间发生提交。代码保守地假定，每个系统调用最多会写 `MAXOPBLOCKS` 个不同的块。

`log_write`（`kernel/log.c:214`）充当 `bwrite` 的代理。它在内存中记录块的扇区号，为该块在磁盘日志里保留一个槽位，同时把 buffer 固定在块缓存中，防止缓存淘汰它。

这个块必须留在缓存中，直到提交：在此之前，缓存副本是修改的唯一记录；提交前，它不能被写入磁盘上的原位置；并且同一个事务内的其他读取必须能看到这些修改。`log_write` 会注意到同一个块是否在一个事务中被多次写入，并让这个块重复使用同一个日志槽位。这种优化通常叫**吸收**（absorption）。例如，某个磁盘块同时包含几个文件的 inode，它很可能在同一个事务里被多次修改。把多次磁盘写吸收成一次，既能节省日志空间，也能改善性能，因为只需把这个块的一个副本写到磁盘。

`end_op`（`kernel/log.c:146`）先减少尚未结束的系统调用数量。如果数量降为零，就调用 `commit()` 提交当前事务。这个过程有四个阶段：

1. `write_log()`（`kernel/log.c:178`）把本事务修改的每个块，从 buffer cache 复制到它在磁盘日志中的槽位。
2. `write_head()`（`kernel/log.c:102`）把头部块写到磁盘。这就是提交点；如果在这次写之后崩溃，恢复会从日志重放该事务的写入。
3. `install_trans`（`kernel/log.c:69`）从日志读取每个块，再将其写入文件系统中的正确位置。
4. 最后，`end_op` 写入一个数量为零的日志头。必须先完成这一步，下一事务才能开始写日志数据块，否则一旦崩溃，恢复代码可能把前一事务的头部，与后一事务的日志数据错误地组合起来。

`recover_from_log`（`kernel/log.c:116`）由 `initlog`（`kernel/log.c:55`）调用，后者又在启动期间由 `fsinit`（`kernel/fs.c:42`）调用；这发生在第一个用户进程开始运行之前（`kernel/proc.c:539`）。它读入日志头；如果头部表明日志包含已提交事务，就模仿 `end_op` 的相应动作进行恢复。

`filewrite`（`kernel/file.c:135`）是使用日志的一个例子，其事务形式如下：

```c
begin_op();
ilock(f->ip);
r = writei(f->ip, ...);
iunlock(f->ip);
end_op();
```

这段代码被包在一个循环里，循环把大写入拆成若干独立事务，每次只处理少量扇区，以免日志溢出。对 `writei` 的调用会在这个事务中写入多个块：文件的 inode、一个或多个位图块，以及一些数据块。

> 编者注：本节保留 rev1 的源码定位。原文把最后清零概括为 `end_op` 的动作，实际由它调用的 `commit()` 完成；“第一个用户进程开始运行之前”是指进入其用户代码之前，初始化路径已处在启动该进程的内核执行过程中。正文代码是教材的省略式伪调用，不是可直接编译的完整程序。

### 编者精读 · 把四个动词落到同一行地址上

[p.86 的四阶段](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf#page=86)可以从 `i = 0` 逐项代回。假设 `log.start = 2`，`lh.block[0] = 33`：登记时只记 **33**，`write_log` 把目的块缓存复制到 **2 + 1 + 0 = 3**，写头使映射生效，`install_trans` 沿相反方向从 **3** 复制到 **33**。`bread` 的意思是取一个锁住且内容有效的 buffer，命中缓存时不必真从设备读；重启时才确实不能指望上次的缓存还在。

<form class="rag-reel" id="header-reuse" tabindex="-1" aria-labelledby="header-reuse-title">
<div class="rag-toolbar">
<strong id="header-reuse-title">§8.6 末尾那次写头可以省吗？</strong>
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
<figure class="diagram" id="header-reuse-full" title="全图 · 构造只有一个槽的反例"><img src="assets/diagrams/header-reuse.svg" width="480" height="360" alt="甲更新 inode 块 33，乙更新内容块 595。两次都用日志槽 3。红线是错误重放，虚线是乙想要的去向。" /></figure>
<p><strong>构造只有一个槽的反例</strong>甲更新 inode 块 33，乙更新内容块 595。两次都用日志槽 3。红线是错误重放，虚线是乙想要的去向。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="header-reuse-1" title="1 / 4　甲已完成安装"><img src="assets/diagrams/header-reuse-1.svg" width="480" height="360" alt="磁盘槽 3 与头中的目的块 33 对应。此刻崩溃，重写同一个 inode 块没有损害。" /></figure>
<p><strong>甲已完成安装</strong>磁盘槽 3 与头中的目的块 33 对应。此刻崩溃，重写同一个 inode 块没有损害。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="header-reuse-2" title="2 / 4　故意省掉一步"><img src="assets/diagrams/header-reuse-2.svg" width="480" height="360" alt="只在 RAM 清零，漏掉写回块 2，却错误地准许乙开始。这不是 xv6 的正常流程。" /></figure>
<p><strong>故意省掉一步</strong>只在 RAM 清零，漏掉写回块 2，却错误地准许乙开始。这不是 xv6 的正常流程。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="header-reuse-3" title="3 / 4　槽已经换代，头没有"><img src="assets/diagrams/header-reuse-3.svg" width="480" height="360" alt="乙先写槽 3，打算送到 595；它还没写新头就断电，旧头仍说这是给 33 的。" /></figure>
<p><strong>槽已经换代，头没有</strong>乙先写槽 3，打算送到 595；它还没写新头就断电，旧头仍说这是给 33 的。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="header-reuse-4" title="4 / 4　恢复忠实执行错误指令"><img src="assets/diagrams/header-reuse-4.svg" width="480" height="360" alt="把 hi 所在的完整块拷进 inode 区。即使甲的原位置早已写完，旧头仍能破坏下一轮。" /></figure>
<p><strong>恢复忠实执行错误指令</strong>把 hi 所在的完整块拷进 inode 区。即使甲的原位置早已写完，旧头仍能破坏下一轮。</p>
</div>
</div>
</form>

读完最后一帧，反过来推导两条不同的先后条件：**全部安装后才能清头**，这是为了不丢本轮；**清头完成后才能复用槽**，这是为了不让旧头解释下一轮。头写 `n = 0` 即可使旧数组项和旧槽失效，原文的 erase 不是对整片日志做安全擦除。

### 编者校读 · `bunpin` 的两个调用环境

按 `e23d53f` 的 `kernel/log.c`、`kernel/bio.c` 和 `kernel/buf.h` 做静态记账。假定没有其他使用者，目的 buffer 由 `bread` 取得，且此时没有别的线程插入：

| 目的块路径 | 本次 bread 前已有 pin | bread 后 | bunpin 后 | brelse 后 |
|---|---:|---:|---:|---:|
| 正常提交安装 | 1 | 2 | 1 | 0 |
| 重启后重放非空日志，新取目的块 | 0 | 1 | 0 | 无符号下溢 |

这个旧快照的 `install_trans(void)` 两条路径都调用 `bunpin`，而 `refcnt` 是 `uint`。第二行最后一次减法由 0 绕到无符号最大值，已经不满足 `bget` 的零计数回收条件。**盘上重做的幂等性，不能证明 RAM 计数也正确。** 这是根据限定路径推出来的风险，不是一次实际重启报告；[课堂 51:00 显示 install_trans(1)](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3060)，不能假定录课树沿用此签名或同一缺陷。

### 编者精读 · 在 p.87 的循环边界切一次写入

`filewrite` 对普通 inode 文件的分段上限为 `((MAXOPBLOCKS - 1 - 1 - 2) / 2) * BSIZE`。两个 1 对应 inode 和间接块，2 是为非对齐留的余量，除以 2 给数据和可能的分配记录留空间。这是保守预算，不是宣称每个数据块真要写一个独立位图块。代入 `10` 与 `1024`，每段最多 3072 字节。

<form class="rag-reel" id="chunk-grid" tabindex="-1" aria-labelledby="chunk-grid-title">
<div class="rag-toolbar">
<strong id="chunk-grid-title">读 filewrite：3072 字节一定只动三个数据块吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="chunk-grid-full" title="全图 · 先画出偏移"><img src="assets/diagrams/chunk-grid.svg" width="480" height="360" alt="假定已有 768 字节，顺序追加，期间没有别人改变偏移。横轴是文件内逻辑块号，不是磁盘地址。" /></figure>
<p><strong>先画出偏移</strong>假定已有 768 字节，顺序追加，期间没有别人改变偏移。横轴是文件内逻辑块号，不是磁盘地址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chunk-grid-1" title="1 / 3　先用掉第一块的尾部"><img src="assets/diagrams/chunk-grid-1.svg" width="480" height="360" alt="第一段占块 0 尾部 256 字节，完整覆盖 1、2，再用块 3 的前 768 字节。" /></figure>
<p><strong>先用掉第一块的尾部</strong>第一段占块 0 尾部 256 字节，完整覆盖 1、2，再用块 3 的前 768 字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chunk-grid-2" title="2 / 3　段界落在同一个块中"><img src="assets/diagrams/chunk-grid-2.svg" width="480" height="360" alt="第二段从块 3 的偏移 768 处开始，结束在块 6。若两段分别提交，块 3 会在两个事务各登记一次。" /></figure>
<p><strong>段界落在同一个块中</strong>第二段从块 3 的偏移 768 处开始，结束在块 6。若两段分别提交，块 3 会在两个事务各登记一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chunk-grid-3" title="3 / 3　第三段补齐最后一块"><img src="assets/diagrams/chunk-grid-3.svg" width="480" height="360" alt="最后 256 字节只改块 6。三个区间共写 6400 字节，覆盖 7 个数据块，未把元数据算进去。" /></figure>
<p><strong>第三段补齐最后一块</strong>最后 256 字节只改块 6。三个区间共写 6400 字节，覆盖 7 个数据块，未把元数据算进去。</p>
</div>
</div>
</form>

这里每次 `end_op` 都是**可切开的边界**，不是必然独立提交的承诺。若没有其他操作在途，三段分别提交；若别的操作跨越两段，两段也可能并入一组。把用户调用、`begin_op` 区间和磁盘事务画成三层，才不会把 §8.5 与 §8.6 读成矛盾。

<details><summary>读后题：上图只有一个写者，第二次提交刚持久化就崩溃，恢复后文件有多长？换成只写完第二段的日志数据呢？</summary>

前提是最初文件恰长 768 字节、三段独立提交。第二次提交已持久化时，恢复补全至 `768 + 3072 + 3072 = 6912` 字节；若第二段还没有非零提交头，就只到 `768 + 3072 = 3840` 字节。第 3 块同时被两段碰到并不妨碍这一判断：每个事务保存的都是当时整块的最终版本。

</details>

<details><summary>读后题：日志头里的 n 是“改了几次”“几个操作”还是“有多少份不同块映像”？</summary>

在内存里是本轮已登记的不同目的块数。在磁盘头有效时是这次提交对应的有效槽数。跨操作重复修改同一个目的块会吸收；缓存中的最终版本才被写入对应槽。

</details>

## 阅读衔接

本讲三节结束于第87页 §8.7 标题之前。块分配器、inode、目录、路径及其他第8章内容统一见[第14讲课程资料](#/c/mit-6.s081-2020/lec/lec14?v=materials)。

课堂定位：[30:00–39:00 放置崩溃点](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t1800) · [48:00–54:00 两次写头](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t2880) · [60:00–66:00 设备轨迹](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3600)。容量推导与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec15?v=notes)。

需要实现大文件与符号链接时，使用已有[fs 实验说明](#/c/mit-6.s081-2020/lab/fs?v=zh)和[实验指导](#/c/mit-6.s081-2020/lab/fs?v=guide)。本页不是实验分支源码的替代文档。

## 来源、版本与教材许可

- Russ Cox、Frans Kaashoek、Robert Morris，*xv6: a simple, Unix-like teaching operating system*，rev1，2020-08-31。[2020课程指定PDF](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，§8.4–8.6，印刷页84–87，止于 §8.7 前。三节全部段落与两段代码均已译入；84页前部的 §8.3 及87页之后的 §8.7–8.8 不在本页范围。
- 已逐页查看PDF第84–87页，核对章节边界、代码、标点和页内衔接；本范围没有独立编号的图或表。原页图保存在本讲 `sources/`，不作为正文截图使用。
- 翻译是对原文的中文改编；编者的边界说明独立标注。引用的代码行号属于本版教材，可结合固定2020快照定位，不用于推断新版行号。课堂画面显示的 `install_trans(1)` 与参考快照 `install_trans(void)` 不同，不能把教材代码、参考快照和录课工作树当成完全相同的版本。
- 额外推导核对 [xv6-riscv e23d53f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05) 的 `kernel/` 与 `mkfs/mkfs.c`；不是实验分支，未启动系统、运行实验或注入故障。

- 教材许可来自[官方教材仓库LICENSE](https://github.com/mit-pdos/xv6-riscv-book/blob/xv6-riscv/LICENSE)，复用项目已抓取的 `sources/xv6-book-license.txt`。许可文件的版权年份保留其原样，并不把教材正文改称2024版。
- 官方 `l-crash.txt` / `l-crash.pdf` 是课堂提纲与板书，用于核对课堂，不在本页重复翻译。原始获取时间、SHA-256及实际阅读范围见 `sources/manifest.json`。

<details><summary>教材原始版权声明与MIT许可全文</summary>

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
