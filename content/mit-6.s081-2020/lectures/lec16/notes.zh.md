---
source: 本讲完整英文 ASR、Stephen C. Tweedie 1998 年论文、官方课堂提纲及只读 2020 xv6 log.c
video: File System Performance and Fast Crash Recovery · 99:12
status: 区分课堂 ext3、xv6 日志和指定的 ext2fs 方案；崩溃点与并发反例为纸面推演。
license: 自主学习笔记；各来源许可与覆盖边界见页底
---

# 第 16 讲 · 能让下一笔先跑吗？

**T1 的最后一个调用在第 2 拍结束，日志内容在第 5 拍写完，提交块在第 6 拍落稳，原位置到第 10 拍才补齐。T2 应等到第几拍？**

这是编者设的事件刻度，不是设备测速。先假设空间充足、两笔不争用别的锁。若答第 10 拍，就把第 15 讲的 xv6 带进了 ext3；若答第 6 拍，仍把一段可以重叠的磁盘等待算进了停顿。按本讲的协议，**第 2 拍旧调用全部结束、切换完成后**就能放行 T2。

本页以课堂的 **ext3 简化协议** 为主。1998 年指定论文讲给 ext2fs 加日志的设计，连提交记录的位置都不同；[读论文时切换到这里](#/c/mit-6.s081-2020/lec/lec16?v=materials)。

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

## 1. 先把三个“完成”分开

| 时点 | 已经完成什么 | 尚不能据此断言什么 |
|---|---|---|
| 系统调用返回 | 应用请求已在内核/缓存中处理 | 断电后更新一定存在 |
| 日志提交持久化 | 日志中有足够证据使事务在恢复后生效 | 所有原位置都已更新；日志空间可复用 |
| 原位置写回完成 | 本次更新已安装，不再需要这笔日志补完 | 任意更新过的内存块都属于这笔旧事务 |

<form class="rag-reel" id="journal-pipeline" tabindex="-1" aria-labelledby="journal-pipeline-title">
<div class="rag-toolbar">
<strong id="journal-pipeline-title">让 T2 尽早开始，最少要等到哪一刻？</strong>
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
<figure class="diagram" id="journal-pipeline-full" title="全图 · 看两条竖线之间"><img src="assets/diagrams/journal-pipeline.svg" width="480" height="360" alt="灰虚线之间不接纳新调用。D 是描述块，C 是提交块；图中只画 T1 的设备写。横轴是事件次序，不是实测延迟。" /></figure>
<p><strong>看两条竖线之间</strong>灰虚线之间不接纳新调用。D 是描述块，C 是提交块；图中只画 T1 的设备写。横轴是事件次序，不是实测延迟。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="journal-pipeline-1" title="1 / 5　调用各有一张 handle"><img src="assets/diagrams/journal-pipeline-1.svg" width="480" height="360" alt="start 把操作归入开放的 T1。操作用 get 声明将修改的块，stop 结束自己的登记，但不负责立即提交。" /></figure>
<p><strong>调用各有一张 handle</strong>start 把操作归入开放的 T1。操作用 get 声明将修改的块，stop 结束自己的登记，但不负责立即提交。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="journal-pipeline-2" title="2 / 5　要换批，先关门"><img src="assets/diagrams/journal-pipeline-2.svg" width="480" height="360" alt="不再给新操作发 T1 的 handle。已进入的 A、B 仍可收尾，T2 的调用暂时等在外面。" /></figure>
<p><strong>要换批，先关门</strong>不再给新操作发 T1 的 handle。已进入的 A、B 仍可收尾，T2 的调用暂时等在外面。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="journal-pipeline-3" title="3 / 5　集合确定，放行下一批"><img src="assets/diagrams/journal-pipeline-3.svg" width="480" height="360" alt="最后一个 stop 之后，T2 可以工作了。T1 仍要把描述块和自己的块版本写完。" /></figure>
<p><strong>集合确定，放行下一批</strong>最后一个 stop 之后，T2 可以工作了。T1 仍要把描述块和自己的块版本写完。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="journal-pipeline-4" title="4 / 5　还要等 C 本身"><img src="assets/diagrams/journal-pipeline-4.svg" width="480" height="360" alt="基础协议先等描述和内容完成，再发 C，随后再等 C 持久化。两个等待不能合为“已经发请求”。" /></figure>
<p><strong>还要等 C 本身</strong>基础协议先等描述和内容完成，再发 C，随后再等 C 持久化。两个等待不能合为“已经发请求”。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="journal-pipeline-5" title="5 / 5　写回可以慢些"><img src="assets/diagrams/journal-pipeline-5.svg" width="480" height="360" alt="T1 的日志仍在，原位置可以陆续更新。回收还须等相应写回完成，并让更老的事务先退出。" /></figure>
<p><strong>写回可以慢些</strong>T1 的日志仍在，原位置可以陆续更新。回收还须等相应写回完成，并让更老的事务先退出。</p>
</div>
</div>
</form>

这三个时点被解耦，才有异步、批处理与流水式并发的空间；正确性则来自它们之间仍保留的顺序。

在本讲的 redo 模型中，可用下面的关系记忆：

$$
\text{日志内容持久化}
\prec \text{提交证据持久化}
\prec \text{允许写回原位置}
\prec \text{允许回收该日志}
$$

最后一步还要求该事务所有相关写回已完成，并能按日志的逻辑顺序推进最老有效位置。这个关系是编者对课堂规则的整理，不是论文给出的数学公式。

把第 5 拍与第 6 拍之间再切一刀：**提交请求已发出，调用方还没收到完成通知**。这不是一个唯一的磁盘结果，仍需判断断电时提交块实际是否落稳。上式描述基础协议中**被记录的块版本**，不包括下文直写的普通内容。

[42:00–45:00：start、get、stop](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t2520) · [45:00–51:00：屏障与两次等待](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t2700)。第 78 分钟附近有一句把等在途操作结束简称为等 T1 提交；不能据此把放行点挪到第 6 拍。

## 2. 三个性能手段，各自省了哪一种成本？

### 异步：省应用的同步等待

应用修改缓存后继续计算，后台执行磁盘写。收益来自 CPU 与 I/O 重叠；代价是调用返回时可能尚未持久化。对有持久化要求的应用，`fsync` 提供显式同步点，但不能把一次 `fsync` 理解成“任意应用级多操作更新自动成为事务”。

例如，处理文件内容的同步和让新名字在目录里持久存在是不同问题。不要仅凭 `close` 成功或一次针对文件的同步，就推断涉及多个文件、目录的整套发布协议已具备崩溃原子性。[27:00–30:00 讲的是调用者为什么需要显式同步](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t1620)。

### 批处理：省重复与固定开销

设一批有 $m$ 次调用，每次独立提交要付固定成本 $F$，每次分别触及 $k_i$ 个块，合并后只涉及 $u$ 个不同块。忽略设备并行和其他成本，编者的简化记账是：

$$
\text{独立记账成本}\approx mF+c\sum_{i=1}^{m}k_i,
\qquad
\text{合并记账成本}\approx F+cu.
$$

这是用来区分两种收益的教学模型，不是实测性能公式：$mF$ 变成 $F$ 是摊薄固定成本；同一块反复修改被吸收，使 $u$ 小于重复计数的块数。除此以外，大批量顺序 I/O 还给设备更多调度余地。

设三次调用分别修改 `{目录, 位图, 甲}`、`{目录, 位图, 乙}`、`{目录, 甲}`。单算它们的日志内容，独立提交是 `3+3+2=8` 块，合并后是 4 块。若每笔恰用一个描述块和一个提交块，日志区写入数就是 **14 对 6**。少的 8 次里，4 次来自吸收，4 次来自固定记录。没算原位写回、超级块更新和寻道，不能把 `14/6` 当吞吐加速比。

把周期延长并非没有代价：未持久化窗口、内存占用、日志压力和突发 I/O 都会增加。NFS 一类必须在持久化后应答的场景，尤其在乎提交延迟，而不是只在乎缓存更新吞吐。见课程资料 §6、§10。

### 并发：省全局停顿

一个事务接受新调用，旧事务写日志，更旧事务写回原位置。它们并不需要全部串行。但仍有一个短屏障：旧事务中所有系统调用结束，下一事务的系统调用才能开始。

**xv6 不是完全没有批处理。** 2020 `log.c` 中，多个操作可以共享一个事务，最后一个 `end_op()` 触发提交，`log_write()` 也会吸收重复块号。它缺少的是下一事务的操作与上一事务提交/安装过程之间的重叠。课堂两次问答专门澄清此点，[见 24:00–27:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t1440)、[69:00–75:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t4140)。

## 3. 两道并发防线不能互相替代

### 防线 A：事务切换屏障，防止旧操作读到未来效果

<form class="rag-reel" id="future-free" tabindex="-1" aria-labelledby="future-free-title">
<div class="rag-toolbar">
<strong id="future-free-title">反例一：T1 拿到了一枚来自未来的 inode</strong>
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
<figure class="diagram" id="future-free-full" title="全图 · 两个名字，一枚 inode"><img src="assets/diagrams/future-free.svg" width="480" height="360" alt="这不是合法的硬链接请求。为了让反例最小，设两个目录项不共享同一块，删 y 会释放它的最后一个有效引用。" /></figure>
<p><strong>两个名字，一枚 inode</strong>这不是合法的硬链接请求。为了让反例最小，设两个目录项不共享同一块，删 y 会释放它的最后一个有效引用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="future-free-1" title="1 / 4　T1 还在创建 x"><img src="assets/diagrams/future-free-1.svg" width="480" height="360" alt="T1 到了分配 inode 之前。目录里本来只有 y，其 inode 是 17。" /></figure>
<p><strong>T1 还在创建 x</strong>T1 到了分配 inode 之前。目录里本来只有 y，其 inode 是 17。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="future-free-2" title="2 / 4　假设允许 T2 抢跑"><img src="assets/diagrams/future-free-2.svg" width="480" height="360" alt="T2 的 unlink 在缓存中删掉 y 并把 17 列为空闲，盘上删除尚未提交。" /></figure>
<p><strong>假设允许 T2 抢跑</strong>T2 的 unlink 在缓存中删掉 y 并把 17 列为空闲，盘上删除尚未提交。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="future-free-3" title="3 / 4　T1 读到空闲"><img src="assets/diagrams/future-free-3.svg" width="480" height="360" alt="创建 x 恰好取走 17，T1 提交。此时哪怕把 T1 的所有块拍得一字不差，决定本身已经依赖 T2。" /></figure>
<p><strong>T1 读到空闲</strong>创建 x 恰好取走 17，T1 提交。此时哪怕把 T1 的所有块拍得一字不差，决定本身已经依赖 T2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="future-free-4" title="4 / 4　只重放 T1"><img src="assets/diagrams/future-free-4.svg" width="480" height="360" alt="T2 不成立，于是 y 仍在；T1 的 x 也指向 17。要禁止的是旧调用根据未来的释放作决定。" /></figure>
<p><strong>只重放 T1</strong>T2 不成立，于是 y 仍在；T1 的 x 也指向 17。要禁止的是旧调用根据未来的释放作决定。</p>
</div>
</div>
</form>

用依赖关系看课堂的反例，比背时间线更容易：

1. T2 的 `unlink(y)` 宣告 inode 17 空闲。
2. 尚未结束的 T1 的 `create(x)` 读到这个状态，把 inode 17 分给 x。
3. T1 提交，T2 未提交，随后崩溃。
4. 恢复保留 x，却恢复出仍存在的 y，两者错误共用 inode 17。

T1 的决定依赖 T2，却要求先独立提交 T1，这个方向与顺序提交假设冲突。让 T2 等 T1 的操作全部结束，便不会出现这条反向依赖。

### 防线 B：保留旧块版本，防止下一事务污染旧日志

<form class="rag-reel" id="dir-snapshot" tabindex="-1" aria-labelledby="dir-snapshot-title">
<div class="rag-toolbar">
<strong id="dir-snapshot-title">反例二：屏障做对了，为什么还要保留旧版本？</strong>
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
<figure class="diagram" id="dir-snapshot-full" title="全图 · 同一目录，两次合法创建"><img src="assets/diagrams/dir-snapshot.svg" width="480" height="360" alt="这次严格遵守切换屏障，T2 仍会改到 T1 将要记入日志的整个块。只跟踪目录项，不画全部 inode。" /></figure>
<p><strong>同一目录，两次合法创建</strong>这次严格遵守切换屏障，T2 仍会改到 T1 将要记入日志的整个块。只跟踪目录项，不画全部 inode。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dir-snapshot-1" title="1 / 4　T1 交出控制权"><img src="assets/diagrams/dir-snapshot-1.svg" width="480" height="360" alt="缓存块里已经有 f。若 T2 只读，仍可共享；T1 的磁盘日志尚未拿到稳定字节。" /></figure>
<p><strong>T1 交出控制权</strong>缓存块里已经有 f。若 T2 只读，仍可共享；T1 的磁盘日志尚未拿到稳定字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dir-snapshot-2" title="2 / 4　T2 要在同一块加 g"><img src="assets/diagrams/dir-snapshot-2.svg" width="480" height="360" alt="覆盖前为 T1 保留只含 f 的内容。复制按冲突发生，不必一关门就复制整个缓存。" /></figure>
<p><strong>T2 要在同一块加 g</strong>覆盖前为 T1 保留只含 f 的内容。复制按冲突发生，不必一关门就复制整个缓存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dir-snapshot-3" title="3 / 4　T1 写快照，T2 写活动版本"><img src="assets/diagrams/dir-snapshot-3.svg" width="480" height="360" alt="若改写最新缓存进 T1 的日志，恢复可能得到 g 的目录项，却没有 g 所需的已初始化 inode。" /></figure>
<p><strong>T1 写快照，T2 写活动版本</strong>若改写最新缓存进 T1 的日志，恢复可能得到 g 的目录项，却没有 g 所需的已初始化 inode。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dir-snapshot-4" title="4 / 4　临时副本寿命结束"><img src="assets/diagrams/dir-snapshot-4.svg" width="480" height="360" alt="T1 提交后，不再需要为这次日志写保留内存副本。磁盘上的日志何时能丢，还取决于写回进度。" /></figure>
<p><strong>临时副本寿命结束</strong>T1 提交后，不再需要为这次日志写保留内存副本。磁盘上的日志何时能丢，还取决于写回进度。</p>
</div>
</div>
</form>

即使 T1 的调用已结束，T1 可能仍在写日志。此时 T2 修改同一目录块，若 T1 直接写最新缓存，就可能把 T2 的目录项带进日志，却没带进 T2 尚未完成的 inode 等更新。

按需复制为 T1 保留它结束时的版本，T2 修改另一个版本。**快照保护的是提交内容，屏障保护的是操作所观察的依赖方向。** 如果在拍快照之前，T1 已根据 T2 的效果做错了决定，拍得再完整也只是保存了这个坏依赖。

[75:00–81:00 的 inode 17 反例](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t4500)检验依赖方向；[39:00–42:00 的缓存版本问题](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t2340)检验提交内容。`d/f` 与 `d/g` 是根据官方文字提纲简化的目录例子。

## 4. 恢复不是“看到 commit 就相信”

环形日志保留许多旧字节，恢复需要辨认**有效的、属于当前一轮的完整事务前缀**。

<form class="rag-reel" id="commit-ring" tabindex="-1" aria-labelledby="commit-ring-title">
<div class="rag-toolbar">
<strong id="commit-ring-title">同样有 magic，C5 能给 T8 盖章吗？</strong>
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
<figure class="diagram" id="commit-ring-full" title="全图 · 按逻辑顺序读环"><img src="assets/diagrams/commit-ring.svg" width="480" height="360" alt="每笔只画一块内容 B。T5 区域已可复用，D8 和 B8 覆盖了前两格，旧的 C5 还在。" /></figure>
<p><strong>按逻辑顺序读环</strong>每笔只画一块内容 B。T5 区域已可复用，D8 和 B8 覆盖了前两格，旧的 C5 还在。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="commit-ring-1" title="1 / 4　从 D6 开始，不从顶端开始"><img src="assets/diagrams/commit-ring-1.svg" width="480" height="360" alt="日志超级块 SB 给出偏移和首个期望序号 6。图中的中心箭头指向下一处要检查的记录。" /></figure>
<p><strong>从 D6 开始，不从顶端开始</strong>日志超级块 SB 给出偏移和首个期望序号 6。图中的中心箭头指向下一处要检查的记录。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="commit-ring-2" title="2 / 4　D6 指出一块内容"><img src="assets/diagrams/commit-ring-2.svg" width="480" height="360" alt="跨过 B6，在预期位置读到 C6。第一个完整事务成立，可以接着检查 D7。" /></figure>
<p><strong>D6 指出一块内容</strong>跨过 B6，在预期位置读到 C6。第一个完整事务成立，可以接着检查 D7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="commit-ring-3" title="3 / 4　再接受 T7"><img src="assets/diagrams/commit-ring-3.svg" width="480" height="360" alt="D7、B7 和 C7 匹配。再向前正好回到 D8，不能把物理地址变小理解为回到旧时间。" /></figure>
<p><strong>再接受 T7</strong>D7、B7 和 C7 匹配。再向前正好回到 D8，不能把物理地址变小理解为回到旧时间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="commit-ring-4" title="4 / 4　C5 的形状对，年代错"><img src="assets/diagrams/commit-ring-4.svg" width="480" height="360" alt="D8 要求 C8。即使旧 C5 的 magic 毫无问题，恢复也只能接受至 C7，按 6、7 的次序重放。" /></figure>
<p><strong>C5 的形状对，年代错</strong>D8 要求 C8。即使旧 C5 的 magic 毫无问题，恢复也只能接受至 C7，按 6、7 的次序重放。</p>
</div>
</div>
</form>

| 证据 | 解决的问题 | 单靠它还不够的原因 |
|---|---|---|
| 日志 superblock 中的偏移/序号 | 从最早有效事务开始 | 还不知道末尾事务是否完成 |
| Descriptor | 确定目标块号和内容范围 | 描述存在不等于提交完成 |
| Magic 与数据转义 | 区分管理记录与任意文件字节 | 旧事务的真实管理记录也有 magic |
| 匹配的事务序号 | 拒绝 T5 的旧 commit 冒充 T8 的 commit | 基础协议还依赖正确的持久化顺序 |
| 完整提交证据 | 确定可重放范围 | 未完成原位置写回前仍需保留日志 |

恢复按日志逻辑顺序重放完整事务，不能按物理位置从小到大盲写；日志绕回后，物理顺序与时间顺序可能不同。

假设 T6、T7 依次把同一块改成 6 和 7，恢复若中途只写完 6 又断电，下一次仍按 `6 → 7` 覆盖，最终必为 7。这里反复执行的是**整段有序前缀**，不能把“每次覆盖都幂等”误读成“两个覆盖可以交换次序”。

两种歧义也要分开。普通内容若碰巧以管理记录的 magic 开头，在日志副本里将其替成零，并在描述中置转义标记，重放时才知道要复原；真实的旧 C5 不是普通内容，转义救不了它，只能靠代次匹配。

课堂后续讨论的 checksum 增强了对事务内容是否完整的识别，使特定异步提交设计能放松“先发完并等待内容，再发提交”的发送顺序。但校验和不是所有持久化保证的替代品，不能据此让元数据在恢复证据可靠之前随意覆盖原位置。

[63:00–69:00：转义](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t3780) · [84:00–90:00：残留 C5 和合并描述的提议](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t5040) · [90:00–93:00：后续 ext4 的异步提交](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t5400)。1998 年论文没有这套后续 ext3/ext4 格式与 checksum 讨论，见课程资料 §7.3、§11。

## 5. ordered data：少写一遍，但保证范围也不同

普通文件内容通常远多于元数据。journaled data 把两者都记日志，原理直接，却产生大量重复写；ordered data 把元数据记日志，文件内容直接写原位置。

新分配块必须满足：

$$
\text{新内容写到原位置并完成}
\prec
\text{使新块可达的元数据事务提交}.
$$

这样，若崩溃发生在中间，恢复后的 inode 和位图仍没有接受此次分配，新内容暂时不可达；如果元数据已提交，内容也已写好，不会把上一使用者留下的字节暴露给新文件。

<form class="rag-reel" id="ordered-overwrite" tabindex="-1" aria-labelledby="ordered-overwrite-title">
<div class="rag-toolbar">
<strong id="ordered-overwrite-title">同一个断电点，为什么新块和旧块的答案相反？</strong>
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
<figure class="diagram" id="ordered-overwrite-full" title="全图 · 先把已有的边画出来"><img src="assets/diagrams/ordered-overwrite.svg" width="480" height="360" alt="ordered data 不在日志里存普通内容。断电前已经能从旧 inode 到达的块，即使元数据没提交也可能读到新字节。" /></figure>
<p><strong>先把已有的边画出来</strong>ordered data 不在日志里存普通内容。断电前已经能从旧 inode 到达的块，即使元数据没提交也可能读到新字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ordered-overwrite-1" title="1 / 4　先假定是新分配块"><img src="assets/diagrams/ordered-overwrite-1.svg" width="480" height="360" alt="旧文件系统里没有文件指向它，块里却可能残留别人的内容。不能抢先提交分配元数据。" /></figure>
<p><strong>先假定是新分配块</strong>旧文件系统里没有文件指向它，块里却可能残留别人的内容。不能抢先提交分配元数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ordered-overwrite-2" title="2 / 4　先让数据完成"><img src="assets/diagrams/ordered-overwrite-2.svg" width="480" height="360" alt="若此刻断电，新的 inode 指针和位图位都不生效。盘上已有新内容，但通过文件还读不到。" /></figure>
<p><strong>先让数据完成</strong>若此刻断电，新的 inode 指针和位图位都不生效。盘上已有新内容，但通过文件还读不到。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ordered-overwrite-3" title="3 / 4　再提交元数据"><img src="assets/diagrams/ordered-overwrite-3.svg" width="480" height="360" alt="提交记录持久化后，恢复可安全地让 inode 指向该块。新字节已在它应该在的地方。" /></figure>
<p><strong>再提交元数据</strong>提交记录持久化后，恢复可安全地让 inode 指向该块。新字节已在它应该在的地方。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ordered-overwrite-4" title="4 / 4　改成覆盖两个旧块"><img src="assets/diagrams/ordered-overwrite-4.svg" width="480" height="360" alt="另一个文件本来就使用 A、B。A 写完而 B 尚未写就断电，旧指针已经能看到 A 新、B 旧。" /></figure>
<p><strong>改成覆盖两个旧块</strong>另一个文件本来就使用 A、B。A 写完而 B 尚未写就断电，旧指针已经能看到 A 新、B 旧。</p>
</div>
</div>
</form>

这个推导的前提是**新分配块**。它不能证明覆盖已有块时，用户内容也自动“全旧或全新”。文件系统能维护位图、inode 等内部不变量，却不理解应用把哪几次写当作一个业务事务。

最后一个课堂问题恰好问到旧块覆盖，但字幕中的回答仍沿用新空闲块场景，没有充分澄清。本笔记明确保留保证边界，不把那段含糊问答升级成更强结论。[见 96:00–99:12 原问答](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t5760)。

## 6. 预留日志空间是完成性条件

<form class="rag-reel" id="checkpoint-prefix" tabindex="-1" aria-labelledby="checkpoint-prefix-title">
<div class="rag-toolbar">
<strong id="checkpoint-prefix-title">T2 的原位置先写完，能把它让给新事务吗？</strong>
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
<figure class="diagram" id="checkpoint-prefix-full" title="全图 · 最老的一笔先走"><img src="assets/diagrams/checkpoint-prefix.svg" width="480" height="360" alt="把环从当前起点展开。每笔均已提交，底下两格表示需要写回的两个不同原位置。这里假定各笔目标互不重叠。" /></figure>
<p><strong>最老的一笔先走</strong>把环从当前起点展开。每笔均已提交，底下两格表示需要写回的两个不同原位置。这里假定各笔目标互不重叠。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="checkpoint-prefix-1" title="1 / 4　T1 和 T2 都还欠一块"><img src="assets/diagrams/checkpoint-prefix-1.svg" width="480" height="360" alt="若现在覆盖日志，任何一个未写回的块都可能成为无法修补的缺口。" /></figure>
<p><strong>T1 和 T2 都还欠一块</strong>若现在覆盖日志，任何一个未写回的块都可能成为无法修补的缺口。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="checkpoint-prefix-2" title="2 / 4　先完成 T2"><img src="assets/diagrams/checkpoint-prefix-2.svg" width="480" height="360" alt="T2 自己不欠写回，仍不能把最老起点跳到 T3，否则会跳过还需要恢复的 T1。" /></figure>
<p><strong>先完成 T2</strong>T2 自己不欠写回，仍不能把最老起点跳到 T3，否则会跳过还需要恢复的 T1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="checkpoint-prefix-3" title="3 / 4　T1 也完成了"><img src="assets/diagrams/checkpoint-prefix-3.svg" width="480" height="360" alt="可以把前两笔一起移出有效区了。但只改内存起点还不够，重启看不到。" /></figure>
<p><strong>T1 也完成了</strong>可以把前两笔一起移出有效区了。但只改内存起点还不够，重启看不到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="checkpoint-prefix-4" title="4 / 4　把起点发布到盘上"><img src="assets/diagrams/checkpoint-prefix-4.svg" width="480" height="360" alt="把日志超级块的偏移和序号更新到 T3，等其持久化后才安全复用 T1、T2。" /></figure>
<p><strong>把起点发布到盘上</strong>把日志超级块的偏移和序号更新到 T3，等其持久化后才安全复用 T1、T2。</p>
</div>
</div>
</form>

日志满时，可以推动最老已提交事务写回原位置，再释放其区域。但若已经让过多操作开始，它们最终需要的日志比可用容量还大，系统可能无法完成当前事务，又必须等当前事务完成才能推进某些回收依赖。

因此 `start` 阶段要预留额度：先判断能容纳操作的最坏块需求，再允许它开始修改。空间不足时，等待发生在操作尚未承担一半更新责任之前。

[课堂 51:00–57:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t3060)说明预申报、等待与回收；[57:00–63:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t3420)说明最老位置为何也要持久化。下面两组边界来自**官方文字提纲的延伸**，并非课堂逐项讲解。

### 为什么有日志副本还会等成环？

T1 的 17 号块已经提交，还没写回。T2 在同一个缓存 buffer 上改出自己的版本：此时 T1 不需要再写日志，原来为写日志准备的旧内存副本已经不在。假设 T2 做到一半才发现少一槽，而回收 T1 必须先写回 17。能直接写当前缓存吗？不能，那是尚未提交的 T2。提纲还假定实现不从日志另读出 T1 的旧版来安装。

这样，**T2 要等 T1 释放空间，T1 又要等缓存版本可安全写回**。这解释了为什么要在进入前保证额度；它依赖具体写回策略，不是说所有日志系统在这个交错下必然死锁。可对照[上一讲 xv6 的入口检查](#/c/mit-6.s081-2020/lec/lec15?v=notes)。

### “新分配”还要问：这个块之前是谁的？

- **释放尚未提交。** 原来是目录内容，`rmdir` 刚在内存里释放它。若立刻交给普通文件直写，断电后目录可能复活，内容却被覆盖。提纲要求先提交释放，再允许这种复用。
- **释放已提交，旧日志仍在。** 同一个块已改作普通数据；重放较早的目录映像却可能覆盖它，而普通数据没有日志副本可重做。提纲引入 revoke，阻止对相关旧块版本的重放，并非撤销整个系统调用。
- **名字没了，文件仍打开。** 最后一个名字已删，但打开的引用还支撑 inode；断电后没有进程再来 close。提纲的办法是把待清理 inode 记入持久链表，与删名一起提交，恢复才能找到并完成清理。

## 7. 自测：用一个崩溃点检验你的理解

<details><summary>1. write、close 都返回，程序打印“完成”，重启后文件却不在。这一定违反日志原子性吗？</summary>

不一定。异步调用可能尚未提交，恢复可以整体忽略未提交更新。应用可见的完成与持久化是不同契约，需要按应用要求安排同步与恢复协议。

</details>

<details><summary>2. 一事务已提交，inode 已写回、位图未写回。能为了腾空间立即覆盖日志吗？</summary>

不能。若此时覆盖日志后崩溃，inode 可能引用一个位图仍标空闲的块，恢复又失去了补齐位图的证据。提交不等于 checkpoint 完成。

</details>

<details><summary>3. 既然有 copy-on-write，为什么 T2 还要等 T1 的调用结束？</summary>

copy-on-write 防止 T2 在 T1 关闭后修改的字节混入 T1 的日志；它不能消除 T1 尚未结束时已经读到 T2 效果而形成的依赖。`create(x)` 复用 `unlink(y)` 刚释放 inode 的例子会把错误决定一起拍进快照。

</details>

<details><summary>4. T8 的预期提交位置有一个 magic 正确的提交块，恢复是否应接受 T8？</summary>

还要核对事务序号。这个块可能是前一轮 T5 的残留，T5 的描述块甚至已经被 T8 数据覆盖。magic 识别类型，序号识别所属事务。

</details>

<details><summary>5. 把 commit 标志塞进 descriptor，就能省掉等待数据落盘的阶段吗？</summary>

不能。无论标志放在哪里，设置可靠提交标志前都要满足相应内容完整性协议。改变记录布局最多改变空间和 I/O 组织；后续 checksum 异步提交是另一项机制。

</details>

<details><summary>6. ordered data 先写新数据、后提交 inode。若在两者之间断电，会泄漏一块空间吗？</summary>

在课堂的新分配块例子中，inode 与分配位图都未提交，恢复后块仍空闲，可以再次分配。已写的内容不可通过新文件引用到。这个回答不适用于把“新块”前提换成“原已分配块”。

</details>

<details><summary>7. Tweedie 的论文测出了 ext3 比 xv6 快多少？</summary>

没有这样的测量。1998 年论文是进行中的设计报告，无性能图表、机器配置或基准结果；它提供定性性能理由，课堂则介绍后续 ext3。不能把两份材料拼成不存在的对比实验。

</details>

<details><summary>8. 若前面 T1 的日志还不能复用，为什么后面 T2 的系统调用仍能跑？</summary>

回收约束针对 T1 占据的那段日志，切换屏障约束的是调用能否看到未来更新。只要 T1 的操作已停、T2 有足够预留空间、冲突版本受到保护，T2 不必等 T1 的所有块写回。

</details>

<details><summary>9. T6 改 X，T7 又改 X。每个重放动作都是幂等的，盘坏前先写回了 T7，恢复能否只重放 T6？</summary>

在两笔均处于有效区、未撤销且已经提交的模型中不能。T6 会把 X 改旧；必须按逻辑顺序把完整前缀恢复到 T7。幂等不是可交换。

</details>

## 对照课堂和指定论文

| 争议点 | 课堂 | 1998 论文精读 |
|---|---|---|
| 为什么不能提前写原位置、提前释放 | [06:00–12:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t0360) | [p.6 的追问](#/c/mit-6.s081-2020/lec/lec16?v=materials) |
| 合并与调度带来什么收益 | [30:00–36:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t1800) | pp.4–5 的复合事务与 p.7 的 NFS |
| 环里哪些事务有效 | [60:00–72:00](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t3600) | pp.5–6 的固定 header，格式不同 |
| 为什么文件数据不一定双写 | [93:00–99:12](#/c/mit-6.s081-2020/lec/lec16?v=draft&section=t5580) | p.4 的 dependent data 和 p.8 的代价 |

## 来源、版本与范围

- **V16：** Robert Morris，MIT 6.S081 Fall 2020 LEC16，David Morejon 频道，2020-11-02，视频 ID `CmDcf6rjFb4`。时间定位据英文自动字幕和中文译稿，未逐句核音。图为编者自绘，节拍与块数算例并非实测。
- **P16：** Stephen C. Tweedie，[Journaling the Linux ext2fs Filesystem](https://pdos.csail.mit.edu/6.S081/2020/readings/journal-design.pdf)，LinuxExpo 1998，全部 8 页；论文未确认开放再利用许可，课程资料采用自主译述。
- **O16：** MIT 2020 [课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-journal.txt)，用来核对协议并补充明确标出的延伸问题。课程网站标 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，不据此推断视频或论文许可。提纲的 revoke、块角色变化和孤儿 inode 链表在本页单列，不当作录课内容。
- **X16：** 只读 xv6 RISC-V 2020 快照 `e23d53f27f6e187732a92a2b4705639d1c260f05` 的 `kernel/log.c`，用于校正多调用共享事务与提交条件，不重译教材第 8 章。
- 三份正文分工：课堂顺序与问答见中文译稿；论文独有的历史方案、NFS 与后续工作见课程资料；本页负责核心不变量、反例和自测。未运行 xv6 或文件系统性能实验。
