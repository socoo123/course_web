---
source: MIT 6.S081 Fall 2020 Lecture 16；据英文自动字幕与原片手写板书整理，辅以官方提纲、指定论文和 xv6 教材快照核对
video: File System Performance and Fast Crash Recovery · 99:12
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 33 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 16 讲 · 文件系统性能与快速崩溃恢复

同样是断电，为什么有时一条成功返回的 `write` 会消失，有时看见盘上有 `COMMIT` 却反而不能重放？沿着 Robert Morris 的板书，分别找出应用返回、日志提交、原位置写回和日志回收这四个时刻。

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

## xv6 靠什么让一批修改共同生效

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　为什么继续研究日志

Robert Morris 邀请大家随时打断提问，并鼓励打开摄像头。本讲继续讨论日志，但从 xv6 的教学实现转向 Linux ext3：给真实文件系统增加崩溃恢复时，怎样同时获得高性能？这里既有机制，也有为了性能不得不处理的复杂边界。

日志值得反复研究，是因为它能作为一种相对独立的机制附加在存储系统上。无论存的是数据库记录、文件还是专用持久化数据，都可以先有组织地记录更新，再利用这些记录恢复。分布式系统也使用日志梳理故障之前发生的事情。日志不只是“多存一份数据”，它使恢复过程有结构可循。

两个名称要先对齐：本课说的 log 与指定阅读里的 journal 指同一种思想；论文讨论的是给 ext2 增加 journal，后来发展出的文件系统叫 ext3。讲者接下来采用 ext3 这个名字。

<section class="lecture-slide rag-ppt" id="s0136" aria-labelledby="s0136-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0136-original" title="课堂板书 02:16 · 两行等式，先分清术语和历史"><img src="assets/screen.local/s081-16-s0136.webp" width="1225" height="569" alt="课堂板书 02:16：第一行把 log 和 journal 画上等号。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=136" title="从 02:16 打开原片（新标签页，原站可能有声音）" aria-label="从 02:16 打开原片（新标签页，原站可能有声音）"><time>02:16</time></a></div></header>
<div>
<h4 id="s0136-title">两行等式，先分清术语和历史</h4>
<p>第一行把 <code>log</code> 和 <code>journal</code> 画上等号。第二行把 <code>ext3</code> 写成 <code>ext2 + journal</code>，概括的是演进方向。不能据此把后面画的 ext3 磁盘格式当成 1998 年论文的原图。</p>
</div>
</div>
</div>
</section>

> **版本提示：**Stephen C. Tweedie 在 LinuxExpo 1998 发表的《Journaling the Linux ext2fs Filesystem》是为 ext2fs 增加**元数据日志**的设计稿。本讲先用后来的 ext3 模型说明日志协议，暂按普通文件内容也进日志来推演；93 分钟后的问答才把两种数据模式分开。

讲解路线是先回顾 xv6，然后说明 ext3 如何修正它的性能瓶颈。这些优化也会改变应用程序在崩溃之后能够期待什么，不能只比较速度而忽略语义。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　磁盘、缓存和 xv6 日志

讲者画出磁盘上的文件系统树：根目录下有子目录，目录中有文件，文件关联若干数据块；另有不属于目录树的块位图，用来表示磁盘块是否空闲。inode、目录内容块和位图统称**元数据**，与保存普通文件内容的数据块区分。

同一磁盘上还留有日志区域。xv6 的布局很简单：一个头块，后面是若干被修改块的新版本。头块记录这些副本应当安装到文件系统中的哪个块，例如块 17、块 29；后面的内容按这个对应关系排列。

<section class="lecture-slide rag-ppt" id="s0295" aria-labelledby="s0295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0295-original" title="课堂板书 04:55 · 目录树和日志各管一件事"><img src="assets/screen.local/s081-16-s0295.webp" width="528" height="583" alt="课堂板书 04:55：上半部的树从目录连到文件，旁边一小排位表示块的分配状态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=295" title="从 04:55 打开原片（新标签页，原站可能有声音）" aria-label="从 04:55 打开原片（新标签页，原站可能有声音）"><time>04:55</time></a></div></header>
<div>
<h4 id="s0295-title">目录树和日志各管一件事</h4>
<p>上半部的树从目录连到文件，旁边一小排位表示块的分配状态。下方横条是同一磁盘上的日志：头格里写了 17、29，后面的格子放要写到这些目标块的新内容。这里的上下位置只是示意。</p>
</div>
</div>
</div>
</section>

内存中有块缓存。用户进程执行 `write`、创建文件等操作时，先修改缓存中的块，包括文件内容、inode 等，并不立即改写磁盘原位置。操作结束后，系统把修改块复制进磁盘日志，最后写头块中的块号，表示这一组更新已经完整。

<section class="lecture-slide rag-ppt" id="s0328" aria-labelledby="s0328-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0328-original" title="课堂板书 05:28 · 先在内存里改，断电能剩下什么？"><img src="assets/screen.local/s081-16-s0328.webp" width="1281" height="599" alt="课堂板书 05:28：左下角的 CACHE 与右边整块磁盘分开画。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=328" title="从 05:28 打开原片（新标签页，原站可能有声音）" aria-label="从 05:28 打开原片（新标签页，原站可能有声音）"><time>05:28</time></a></div></header>
<div>
<h4 id="s0328-title">先在内存里改，断电能剩下什么？</h4>
<p>左下角的 <code>CACHE</code> 与右边整块磁盘分开画。进程改动左边的副本，并不会让右边的目录树立刻改变。只改到这里就断电，恢复程序连这次新写入的内容也找不到。</p>
</div>
</div>
</div>
</section>

文件系统代码用 `begin_op()` 和 `end_op()` 标出这组更新的边界。前者通知日志系统“将开始一组必须共同处理的更新”，两者之间进行读写，后者通知“本次操作的修改已经做完”。这里先按单个操作解释；课堂稍后会澄清 xv6 也能把多个并发操作合为一个事务。

> **编者注：** 教材辅助快照 `e23d53f` 中，`log_write()` 登记块号；同一事务内第一次登记某块时，`bpin()` 让它留在缓存里。真正把副本写入磁盘日志的是稍后的 `write_log()`。反过来，`kernel/file.c` 的 `filewrite()` 会把很大的普通文件写入拆成几段，每段各有一对 `begin_op()`、`end_op()`。不能把一次任意长度的 `write` 和一笔事务画等号。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　提交点把多块更新变成全有或全无

修改块先留在缓存，提交时逐个写入日志；只有日志内容写完，才通过一次磁盘写更新头块中的块号。在课堂假定的写入顺序和头块原子写条件下，有效头块写入完成就是**提交点**。提交点之前崩溃，恢复时不会采用这批更新；之后崩溃，即使原位置还没更新完，恢复程序也能按照头块，把日志里完整的一组块重新写回原位置。

<section class="lecture-slide rag-ppt" id="s0403" aria-labelledby="s0403-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0403-original" title="课堂板书 06:43 · 日志里有内容，还不等于它已经生效"><img src="assets/screen.local/s081-16-s0403.webp" width="1309" height="594" alt="课堂板书 06:43：左边的 begin_op()、end_op() 圈定这次操作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=403" title="从 06:43 打开原片（新标签页，原站可能有声音）" aria-label="从 06:43 打开原片（新标签页，原站可能有声音）"><time>06:43</time></a></div></header>
<div>
<h4 id="s0403-title">日志里有内容，还不等于它已经生效</h4>
<p>左边的 <code>begin_op()</code>、<code>end_op()</code> 圈定这次操作。右边笔尖指着日志头：只有先写完右侧的各块副本，再持久写入有效的头，重启后才有依据把整组副本装回去。</p>
</div>
</div>
</div>
</section>

恢复代码在重启时读取日志头。如果里面有有效块号，就安装对应的所有日志块；如果日志头为空，就不需要重放。在这个 xv6 快照中，判断依据是头里的有效项数 `n`，不是在整块上搜寻非零数字。已经写回的块可以再写一次，因此不必记住崩溃前究竟完成了哪些原位置写入。

这样，`begin_op()` 与 `end_op()` 之间需要共同成立的多次更新，对崩溃呈现原子性：恢复后要么都生效，要么都不生效。这里的“原子”针对恢复结果，不表示实际只发出一次磁盘 I/O。

这一结论依赖 write-ahead rule：必须先把整组更新完整记录并提交到日志，才能把它们写到文件系统原位置。若先覆盖了原位置，随后崩溃却没有完整日志，就既无法保持旧状态，也无法补齐新状态。讲者把这条顺序约束称为日志恢复的基础。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　日志什么时候才能复用

另一个同样关键的约束是 freeing rule：只有某个事务的全部更新都已写到各自原位置，才能删除或覆盖该事务的日志空间。提交成功不意味着日志已经没用了；原位置可能仍只更新了一部分，剩余部分还要靠日志恢复。

在正常、没有崩溃的 xv6 执行中，提交过程依次做四件事：把修改块写进日志；写日志头完成提交；把这些块再写到原位置；最后清空日志头。这里的“清空”在 `e23d53f` 里是置 `log.lh.n = 0` 并再次 `write_head()`，旧块号可以留在有效范围以外。这解释了为什么 `end_op()` 在触发提交时要完成很多工作。

<section class="lecture-slide rag-ppt" id="s0650" aria-labelledby="s0650-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0650-original" title="课堂板书 10:50 · 先写日志，后回收日志"><img src="assets/screen.local/s081-16-s0650.webp" width="1319" height="802" alt="课堂板书 10:50：把左下的两条规则对着右边的头格读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=650" title="从 10:50 打开原片（新标签页，原站可能有声音）" aria-label="从 10:50 打开原片（新标签页，原站可能有声音）"><time>10:50</time></a></div></header>
<div>
<h4 id="s0650-title">先写日志，后回收日志</h4>
<p>把左下的两条规则对着右边的头格读。<code>WRITE-AHEAD</code> 管什么时候可以开始覆盖原位置；<code>FREEING</code> 管什么时候可以让日志头失效。二者之间，即使只剩最后一块没装好，也得保留恢复依据。</p>
</div>
</div>
</div>
</section>

清空头块也有顺序要求，必须发生在下一批内容覆盖日志之前。否则日志头中可能残留上一事务的目标块号，而日志数据已经换成下一事务的内容；此时崩溃，恢复程序就会把新内容写到旧目标，造成错误。

讲者由此转向性能问题：如果机制已经正确，Linux 为什么不原样照搬？答案在于这种简单组织方式把调用完成、日志提交、原位置安装以及空间回收紧紧串在一起，等待时间很长。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　同步提交与重复写的代价

在讲者用于比较的串行场景中，创建文件或写文件要等整套提交工作完成才返回：写日志数据、写头块、安装原位置、清头块。提交过程中，新一批文件系统操作也不能开始。问题不只是单个调用慢，还在于整个文件系统失去与这些 I/O 重叠执行的机会。

这种等待落盘再继续的方式称为同步更新。机械磁盘的一次写可能包含毫秒级寻道和旋转等待；讲者用约 10 毫秒说明延迟量级，一个调用若依赖多次写，吞吐就很低。换成 SSD 会改善单次 I/O 延迟，但不会自动消除设计中的串行依赖。

还有一个直接成本：每个修改块写两次，第一次写日志，第二次写文件系统原位置。两次写都有正确性原因，但 ext3 后来能在某些模式下避免对普通文件内容重复写。

<section class="lecture-slide rag-ppt" id="s0850" aria-labelledby="s0850-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0850-original" title="课堂板书 14:10 · 为什么应用会等上好几轮磁盘写？"><img src="assets/screen.local/s081-16-s0850.webp" width="1323" height="970" alt="课堂板书 14:10：标题下补了“同步”。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=850" title="从 14:10 打开原片（新标签页，原站可能有声音）" aria-label="从 14:10 打开原片（新标签页，原站可能有声音）"><time>14:10</time></a></div></header>
<div>
<h4 id="s0850-title">为什么应用会等上好几轮磁盘写？</h4>
<p>标题下补了“同步”。从缓存到日志，再到树中的原位置，同一块会写两次；还要写入并清掉头。这里讨论的是触发提交的那次 <code>end_op()</code>，并不是每个并发调用都独立支付这一整套开销。</p>
</div>
</div>
</div>
</section>

ext3 是从没有日志的 ext2 演进来的。它基本保留原文件系统布局与主体实现，在外层增加日志管理，因此也展示了日志与原存储结构相对独立的优点。接下来先看它的数据结构，再解释性能优化。

> **编者校正：** 这里的“每次调用都等待”“操作一次一个”是串行比较的简化。2020-08-28 的 xv6 辅助快照 `e23d53f` 中，`kernel/log.c` 允许多个操作加入同一事务，只有使 `outstanding` 减到 0 的那个 `end_op()` 触发提交；24:00–27:00 和 69:00–75:00 的课堂问答也修正了这一点。

## ext3 怎样在一条日志里容纳多笔事务

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　ext3 要管理多个生命周期阶段

内存仍然有 write-back block cache。缓存块可以是 clean：内容与磁盘一致；也可以是 dirty：内存中已修改，磁盘还没反映。部分脏块被钉住（pinned），受日志约束暂时不能写回原位置，以免违反先写日志的规则。讲者这里短暂混用了规则名称，最终所指是 write-ahead rule。

与 xv6 相比，ext3 要记住多个事务的信息，因为它们可能同时处于不同阶段。每个事务至少有序号、它修改过的块号集合，以及仍在执行的系统调用集合。块号集合此时主要对应内存缓存中的修改版本；尚未提交不代表没有事务，只是它还没成为完整的磁盘记录。

仍在进行的操作通过 handle 表示，稍后会用它判断一个事务是否已经收齐全部修改。内核需要知道“这个操作属于哪个事务”，不能因为下一事务已建立，就把旧操作结束的通知算给新事务。

<section class="lecture-slide rag-ppt" id="s1003" aria-labelledby="s1003-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1003-original" title="课堂板书 16:43 · 记住块号，还得记住谁没做完"><img src="assets/screen.local/s081-16-s1003.webp" width="752" height="821" alt="课堂板书 16:43：上方一排是内存里的缓存块。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1003" title="从 16:43 打开原片（新标签页，原站可能有声音）" aria-label="从 16:43 打开原片（新标签页，原站可能有声音）"><time>16:43</time></a></div></header>
<div>
<h4 id="s1003-title">记住块号，还得记住谁没做完</h4>
<p>上方一排是内存里的缓存块。下方的事务信息把 <code>SEQ</code>、<code>BLOCK #S</code> 和 <code>HANDLES</code> 分开：分别回答是哪笔事务、它碰过哪些块、还有哪些操作没有交回句柄。</p>
</div>
</div>
</div>
</section>

磁盘上保留普通文件系统的 inode、目录、文件内容和位图，这些位置称为块的 home locations；另有指定区域存日志。总体结构仍像 xv6，但日志可以同时容纳多个事务，这为提交、写回和新操作之间的重叠提供了基础。

<section class="lecture-slide rag-ppt" id="s1062" aria-labelledby="s1062-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1062-original" title="课堂板书 17:42 · 右边两处都在磁盘上"><img src="assets/screen.local/s081-16-s1062.webp" width="1359" height="965" alt="课堂板书 17:42：左侧括号把多笔事务的内存记录括在一起；右上绿色的树和位图是原位置，右下长条 LOG 是日志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1062" title="从 17:42 打开原片（新标签页，原站可能有声音）" aria-label="从 17:42 打开原片（新标签页，原站可能有声音）"><time>17:42</time></a></div></header>
<div>
<h4 id="s1062-title">右边两处都在磁盘上</h4>
<p>左侧括号把多笔事务的内存记录括在一起；右上绿色的树和位图是原位置，右下长条 <code>LOG</code> 是日志。把一笔事务写入长条，和让树上的每个块都反映它的修改，是两件事。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　日志的物理布局

日志起点有自己的 superblock，**不是文件系统 superblock**。它保存最早有效事务在日志中的偏移，以及该事务的序号。偏移告诉恢复程序从哪里开始，序号帮助它辨认这一轮有效记录。

后续区域按事务组织。一个事务先有 descriptor block，记录目标块号；后面跟这些块修改后的内容；事务完整提交时，末尾有单独的 commit block。之后又可以接下一个事务的描述块、内容和提交块。因此日志不是“一个头加一个事务”的固定槽，而是一串事务记录。这里把一笔事务画成一组描述和内容再加一个提交块，以便说明流程。

<section class="lecture-slide rag-ppt" id="s1190" aria-labelledby="s1190-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1190-original" title="课堂板书 19:50 · 从左向右读两笔不同的事务"><img src="assets/screen.local/s081-16-s1190.webp" width="1410" height="533" alt="课堂板书 19:50：最左边的日志超级块保存 OFF 和 SEQ。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1190" title="从 19:50 打开原片（新标签页，原站可能有声音）" aria-label="从 19:50 打开原片（新标签页，原站可能有声音）"><time>19:50</time></a></div></header>
<div>
<h4 id="s1190-title">从左向右读两笔不同的事务</h4>
<p>最左边的日志超级块保存 <code>OFF</code> 和 <code>SEQ</code>。紧挨着的 <code>DESC</code> 列目标块号，随后几格才是内容。第一个 <code>COMMIT</code> 后马上又是 <code>DESC</code>，因此提交记录隔开的是两笔事务，不是两个文件。</p>
</div>
</div>
</div>
</section>

> **与指定论文对读：** 论文第 5–6 页也写描述块和整块副本，但另在固定位置放多份头块，记录 `head`、`tail` 和序号。更新头块表示提交；恢复时选序号最高的头，再从它记录的 `tail` 读到 `head`。课堂这幅图则从日志超级块找最早有效事务，再沿途检查描述块和独立提交块。两种格式里的序号用法不能互换。

描述块和提交块开头有特殊的 32 位 magic number，供恢复扫描识别管理记录。普通文件内容可能恰好包含任意位模式，因此“这个数字不常见”还不够；课堂后面会补充消除歧义的办法。

<section class="lecture-slide rag-ppt" id="s1254" aria-labelledby="s1254-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1254-original" title="课堂板书 20:54 · 短箭头和 MAGIC 回答不同的问题"><img src="assets/screen.local/s081-16-s1254.webp" width="1422" height="525" alt="课堂板书 20:54：从 OFF、SEQ 下方的弯箭头找到第一笔有效记录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1254" title="从 20:54 打开原片（新标签页，原站可能有声音）" aria-label="从 20:54 打开原片（新标签页，原站可能有声音）"><time>20:54</time></a></div></header>
<div>
<h4 id="s1254-title">短箭头和 MAGIC 回答不同的问题</h4>
<p>从 <code>OFF</code>、<code>SEQ</code> 下方的弯箭头找到第一笔有效记录。<code>DESC</code> 与 <code>COMMIT</code> 上方都添了 <code>MAGIC</code>：扫描到某个位置，要先认出管理块的格式，再核对它属于哪一笔事务。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　一个开放事务与多个旧事务

**学生问：** 既然日志中能放多个事务，下一个描述块能不能在前一事务提交块之前出现？是不是必须等前一个彻底完成，后一个才能开始？

讲者把“接受系统调用”和“在磁盘上写日志”分开解释：同时只有一个开放事务，当前调用把修改加到它里面；这个事务最初主要存在于内存。决定关闭它后，系统会建立新的开放事务，并开始把刚关闭的事务写入日志。旧事务的 I/O 可能很慢，而新事务已经可以在内存中积累更新。

因此完整图景是：磁盘上有多个已经关闭的旧事务，内存里有一个当前开放事务。有些旧事务虽然已在日志中，却尚未写回原位置。后台推进这些写回，某事务的全部块都安全安装后，才能释放它占用的日志空间。

日志按环形使用：到末端后绕回开头，但只能覆盖已经释放的区域，不能仅因为“写指针走到了这里”就丢弃旧事务。

<section class="lecture-slide rag-ppt" id="s1426" aria-labelledby="s1426-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1426-original" title="课堂板书 23:46 · 写到最右端后往哪里去？"><img src="assets/screen.local/s081-16-s1426.webp" width="1430" height="529" alt="课堂板书 23:46：短箭头指出当前最老事务，长箭头则从末尾绕回日志的数据区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1426" title="从 23:46 打开原片（新标签页，原站可能有声音）" aria-label="从 23:46 打开原片（新标签页，原站可能有声音）"><time>23:46</time></a></div></header>
<div>
<h4 id="s1426-title">写到最右端后往哪里去？</h4>
<p>短箭头指出当前最老事务，长箭头则从末尾绕回日志的数据区。两根箭头不能合当一个写指针：绕回去只是找到了下一个物理位置，还得确认旧记录已经可以覆盖。</p>
</div>
</div>
</div>
</section>

讲者据此列出三个性能手段：异步系统调用、批处理和并发。异步表示调用修改内存后便可返回，不必等它引起的磁盘写；不过缓存未命中仍可能需要等待磁盘读。

## 异步、批处理与并发各省了什么

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　异步让计算与 I/O 重叠

<section class="lecture-slide rag-ppt" id="s1458" aria-labelledby="s1458-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1458-original" title="课堂板书 24:18 · 三种加速办法并不互斥"><img src="assets/screen.local/s081-16-s1458.webp" width="814" height="348" alt="课堂板书 24:18：括号里的三行分别问：调用者需不需要等磁盘，多少次改动可以合在一起，哪些工作可以同时做。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1458" title="从 24:18 打开原片（新标签页，原站可能有声音）" aria-label="从 24:18 打开原片（新标签页，原站可能有声音）"><time>24:18</time></a></div></header>
<div>
<h4 id="s1458-title">三种加速办法并不互斥</h4>
<p>括号里的三行分别问：调用者需不需要等磁盘，多少次改动可以合在一起，哪些工作可以同时做。学生立刻指出，第 2 条在 xv6 里也能看到，只是凑成一批的条件不同。</p>
</div>
</div>
</div>
</section>

**学生提醒：** xv6 不是也允许几个 `begin_op()` / `end_op()` 操作同时进行，然后一起提交吗？讲者确认：是的，xv6 已有有限的批处理，前面的对比不能理解成完全没有。

接着讨论异步调用。应用修改缓存后很快返回，能够继续计算；文件系统则在后台完成由这些调用产生的写盘任务。这样 CPU 工作与设备工作可以重叠，而不必让应用在每个调用结束时都等待设备。异步也为更大的批处理创造时间窗口。

<section class="lecture-slide rag-ppt" id="s1614" aria-labelledby="s1614-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1614-original" title="课堂板书 26:54 · 提前返回换来两项收益"><img src="assets/screen.local/s081-16-s1614.webp" width="1110" height="419" alt="课堂板书 26:54：I/O CONCURRENCY 说的是设备忙着写时，应用可以继续算。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1614" title="从 26:54 打开原片（新标签页，原站可能有声音）" aria-label="从 26:54 打开原片（新标签页，原站可能有声音）"><time>26:54</time></a></div></header>
<div>
<h4 id="s1614-title">提前返回换来两项收益</h4>
<p><code>I/O CONCURRENCY</code> 说的是设备忙着写时，应用可以继续算。下一行的加号还引出 <code>BATCHING</code>：应用不必每次都停下，接下来的许多次写也就有机会聚在一起。</p>
</div>
</div>
</div>
</section>

代价是：**系统调用返回，不等于它的持久化工作已经完成。** 讲者给出一个用户可感知的例子：程序创建文件、写入数据、关闭文件，再在终端打印“完成”；此时拔掉电源，重启后文件或新数据仍可能不在。程序确实执行完了这些调用，但数据可能只在已经消失的缓存中。

因此谈论 crash semantics 时，必须区分“用户已经看到成功”与“崩溃后仍然存在”。异步并没有取消文件系统内部一致性，却改变了应用可以依赖的持久化时点。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　fsync 让应用显式要求持久化

讲者在这里仍以单独运行的小写入作比较：在 xv6 里那次 `write` 返回时已经落盘，换成 ext3 的普通异步更新就未必了。注意前面的并发例外：如果同一批里还有别的操作，xv6 中先结束的那个也可能早于提交返回。

数据库、文本编辑器等应用不能只满足于调用已经返回。例如保存文件时断电，用户希望看到完整旧文件或完整新文件，而不是垃圾或半份文件。文件系统提供 `fsync(fd)`，让应用指定一个文件，并等待相关写入达到崩溃后可恢复的持久状态。

讲者的解释是：前面可以做多次写，到了必须保证结果的时候再调用 `fsync`。它不能像普通异步写那样立即返回，而要等需要的数据真正安全。认真处理持久化的数据库、编辑器等程序会在恰当位置调用它。

<section class="lecture-slide rag-ppt" id="s1723" aria-labelledby="s1723-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1723-original" title="课堂板书 28:43 · 什么时候主动等一次？"><img src="assets/screen.local/s081-16-s1723.webp" width="1117" height="551" alt="课堂板书 28:43：圈出来的 fsync(fd) 指明了文件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1723" title="从 28:43 打开原片（新标签页，原站可能有声音）" aria-label="从 28:43 打开原片（新标签页，原站可能有声音）"><time>28:43</time></a></div></header>
<div>
<h4 id="s1723-title">什么时候主动等一次？</h4>
<p>圈出来的 <code>fsync(fd)</code> 指明了文件。前面多次 <code>write</code> 可以先返回，到了不能再容忍丢失的地方，程序要等 <code>fsync</code> 成功。这里的等待针对持久化，不是让已经发生的几次写突然变成一次原子替换。</p>
</div>
</div>
</div>
</section>

不是所有程序都需要为此付费。例如编译器的可再生成输出如果在断电后丢失，重新编译即可，这类程序通常愿意接受异步带来的速度收益。

**学生问：** 这是不是也叫 flush？讲者答：可以把这里的 `fsync` 理解为把先前对该文件的写刷新到磁盘，并等待完成。这里是对概念的说明，不是在声明各种库函数里名为 flush 的接口都提供同样的持久化保证。

随后进入批处理：ext3 始终维护一个开放事务，许多独立系统调用的写可以进入同一个大事务，而不必一调用一提交。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　批处理：摊薄开销与写吸收

讲者凭记忆举出默认约五秒的提交周期来说明：打开一个事务后，在接下来几秒内把许多系统调用的更新并入其中，到周期结束再整体提交。一个事务因此可能包含大量调用、数百个被修改块。五秒是此处介绍的配置尺度，不是任何时候都绝不能提前提交。

第一项收益是摊薄固定成本。描述块、提交块都要写；机械磁盘还要寻道到日志区域并等扇区转到磁头下。把许多调用合为一个事务，这些成本就不必对每次调用重复支付。

第二项是 write absorption，即写吸收。连续创建多个文件会修改多个 inode，而一个磁盘块能容纳多个 inode，因此这些创建操作常常反复改同一小批 inode 块。连续分配数据块也会反复翻转同一位图块里的不同位。

若每次修改都立即持久化，就可能把同一块写很多遍；若先在缓存中完成这一批修改，提交时只要写最终版本，单次块写便包含许多系统调用的效果。讲者随口以“也许 64 字节”比方 inode 很小、一个块可装多个。这个数字只用来解释聚集效应，并非在这里定义 ext3 inode 的精确大小。

<section class="lecture-slide rag-ppt" id="s1937" aria-labelledby="s1937-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1937-original" title="课堂板书 32:17 · 写吸收合并的是同一个块的多个版本"><img src="assets/screen.local/s081-16-s1937.webp" width="1006" height="407" alt="课堂板书 32:17：第一行的 ONE “OPEN” XACTION 给出了范围。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1937" title="从 32:17 打开原片（新标签页，原站可能有声音）" aria-label="从 32:17 打开原片（新标签页，原站可能有声音）"><time>32:17</time></a></div></header>
<div>
<h4 id="s1937-title">写吸收合并的是同一个块的多个版本</h4>
<p>第一行的 <code>ONE “OPEN” XACTION</code> 给出了范围。假设十次分配都翻动同一位图块，事务要记下这个块十处改动后的最终样子，无须把十份中间状态全写进日志。</p>
</div>
</div>
</div>
</section>

> **编者注：** xv6 的 `log_write()` 也会在当前事务的块号列表里查重。课堂对比的是可以积累多长时间、合并多少修改，而不是只有 ext3 才会做写吸收。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　成批 I/O 为磁盘调度提供余地

即使必须写出的不同块数量没有减少，大批量提交也更高效。比如要写一千个块，连续写入日志通常比一次提交一个零散位置的写更快。日志的连续布局让系统容易组合请求，减少寻道、旋转和每次请求的固定成本。

写回原位置也能受益：原位置虽然分散，但若同时把很多待写请求交给设备，调度器便能选择更有利的执行顺序。机械磁盘可以按磁道位置整理，减少来回移动；SSD 没有同样的机械动作，但成批提交仍可能减少开销、给设备更多调度机会，收益机制与幅度有所不同。

<section class="lecture-slide rag-ppt" id="s2070" aria-labelledby="s2070-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2070-original" title="课堂板书 34:30 · 总块数没变，也可能更快"><img src="assets/screen.local/s081-16-s2070.webp" width="1037" height="497" alt="课堂板书 34:30：板书给两行各画了一个箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2070" title="从 34:30 打开原片（新标签页，原站可能有声音）" aria-label="从 34:30 打开原片（新标签页，原站可能有声音）"><time>34:30</time></a></div></header>
<div>
<h4 id="s2070-title">总块数没变，也可能更快</h4>
<p>板书给两行各画了一个箭头。第一行让重复改动少写几次；第二行 <code>DISK SCHEDULING</code> 即使面对一批互不相同的块也有用，调度器能从一整批请求里挑出较顺路的次序。</p>
</div>
</div>
</div>
</section>

这要求系统手上先有足够多的工作。如果应用发出一次写就等它完成，然后才发出下一次写，调度器无法提前知道后面的请求，也就难以重排。

第三个大方向是并发。首先，许多系统调用可以同时在当前开放事务中操作缓存、贡献更新，尤其适合多核机器。这里不是说共享块无需锁，而是说日志组织不要求整个文件系统在一个调用结束前禁止所有其他调用。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　并发的两个层次

第一个层次是多个系统调用并行加入当前事务。只要当前事务仍开放，调用可以同时修改各自需要的缓存块，而不必因为日志正在处理另一调用就全局停住。

<section class="lecture-slide rag-ppt" id="s2189" aria-labelledby="s2189-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2189-original" title="课堂板书 36:29 · 同一笔事务可以有多位写入者"><img src="assets/screen.local/s081-16-s2189.webp" width="1252" height="298" alt="课堂板书 36:29：笔尖指着第一种并发：多个系统调用可以同时为开放事务贡献更新。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2189" title="从 36:29 打开原片（新标签页，原站可能有声音）" aria-label="从 36:29 打开原片（新标签页，原站可能有声音）"><time>36:29</time></a></div></header>
<div>
<h4 id="s2189-title">同一笔事务可以有多位写入者</h4>
<p>笔尖指着第一种并发：多个系统调用可以同时为开放事务贡献更新。把它们放在一笔事务里，约束的是何时一起提交，并不要求它们轮流使用 CPU。</p>
</div>
</div>
</div>
</section>

第二个层次是不同事务处于不同生命周期阶段：最新事务接受调用；较旧事务正在向日志提交；再旧的事务已经提交、正在把缓存块写回原位置；最老的事务完成这些工作后释放日志空间。后面的阶段通常由后台推进。

<section class="lecture-slide rag-ppt" id="s2313" aria-labelledby="s2313-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2313-original" title="课堂板书 38:33 · 开放、提交、写回、释放可以交叠"><img src="assets/screen.local/s081-16-s2313.webp" width="1217" height="809" alt="课堂板书 38:33：先读 ONE OPEN，再沿括号看下去。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2313" title="从 38:33 打开原片（新标签页，原站可能有声音）" aria-label="从 38:33 打开原片（新标签页，原站可能有声音）"><time>38:33</time></a></div></header>
<div>
<h4 id="s2313-title">开放、提交、写回、释放可以交叠</h4>
<p>先读 <code>ONE OPEN</code>，再沿括号看下去。笔尖所指的事务还在写日志，更老的事务可能已经在写原位置。表中四行可以分属不同事务，不是同一笔事务可以颠倒这四步。</p>
</div>
</div>
</div>
</section>

新调用因此往往不必等旧事务完成提交，更不必等旧事务全部写回原位置。xv6 则不能让下一事务的操作与上一事务的整套提交过程重叠，这才是这里最重要的并发差别。

**学生提出冲突：** 如果某个缓存块一边被新操作修改，一边又正在写到磁盘，会怎样？讲者确认这确实是问题：旧事务的日志只能含属于它自己的更新，不能偷偷夹带下一事务的部分更新。后者可能只执行了一半，把它的一部分先提交会破坏全有或全无。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　为旧事务保留可提交的块版本

解决办法可以先在概念上理解为快照：关闭一个事务时，保留该事务结束那一刻所有修改块的版本。旧事务提交的是这些版本；后续事务继续修改缓存中的另一个版本。这样，即使后续操作改了同一块，也不会污染正在写入旧日志的内容。

<section class="lecture-slide rag-ppt" id="s2372" aria-labelledby="s2372-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2372-original" title="问答板书 39:32 · 同一个缓存块，磁盘应该拿哪一版？"><img src="assets/screen.local/s081-16-s2372.webp" width="1114" height="568" alt="问答板书 39:32：左边的小括号把写日志和写原位置这两类 I/O 标了出来。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2372" title="从 39:32 打开原片（新标签页，原站可能有声音）" aria-label="从 39:32 打开原片（新标签页，原站可能有声音）"><time>39:32</time></a></div></header>
<div>
<h4 id="s2372-title">同一个缓存块，磁盘应该拿哪一版？</h4>
<p>左边的小括号把写日志和写原位置这两类 I/O 标了出来。再往上一行，开放事务也在改缓存。若旧事务写日志时直接取最新的副本，就可能带走新操作的一半结果。</p>
</div>
</div>
</div>
</section>

真正实现不必在每次关闭事务时立即复制所有块。ext3 使用类似 copy-on-write 的做法：只有发现新事务要修改旧事务仍需要的块时，才分出副本。没有冲突的块不用付出额外复制成本。学生表示这样就解释了并行写入的问题。

并发的收益现在更明确：CPU 之间可以并行执行不同调用，CPU 工作又能和磁盘 I/O 重叠，从而更充分利用硬件。但要获得这些重叠，就必须对块的事务归属与版本做额外管理。

接着，讲者用抽象的 `unlink` 流程展示文件系统代码如何接入日志接口。这里只画接口结构，不是运行 Linux 内核、展示终端输出，也不是逐行阅读某个具体版本的 ext3 源文件。

## 从一次 unlink 走到磁盘提交点

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　start、get、stop 与 handle

系统调用开始时执行 `start()`，取得一个 handle；这个 handle 表示本次操作及其所属事务。之后通过带 handle 的 `get(h, block_number)` 获取需要操作的缓存块，并通知日志系统该块属于哪个事务；修改结束后调用 `stop(h)`。

可把板书的抽象结构读作：`h = start()` → 获取并修改若干缓存块 → `stop(h)`。关键不在函数名字，而在让日志系统知道完整操作的边界，以及每一块更新的归属。

<section class="lecture-slide rag-ppt" id="s2660" aria-labelledby="s2660-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2660-original" title="板书伪代码 44:20 · 跟着 h 读完一次 unlink"><img src="assets/screen.local/s081-16-s2660.webp" width="1102" height="757" alt="板书伪代码 44:20：start() 返回的 h 先传给 get，最后交给 stop。" /></figure>
<div><span>板书伪代码</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2660" title="从 44:20 打开原片（新标签页，原站可能有声音）" aria-label="从 44:20 打开原片（新标签页，原站可能有声音）"><time>44:20</time></a></div></header>
<div>
<h4 id="s2660-title">跟着 h 读完一次 unlink</h4>
<p><code>start()</code> 返回的 <code>h</code> 先传给 <code>get</code>，最后交给 <code>stop</code>。中间一行明写着修改的是缓存。省略号表示一次删除可以碰很多块，不能把这段手写伪代码当成 Linux 的实际函数签名。</p>
</div>
</div>
</div>
</section>

为什么要记录 handle？因为事务可能已经开始关闭，而某些属于它的系统调用仍在进行。系统收到某个 `stop` 时，必须知道应当减少哪个事务的未完成操作数。只有所有属于该事务、已经 `start` 的调用都 `stop` 了，才知道它的更新集合完整。

`get` 同时承担两件事：让调用者拿到缓存块，并把这个块登记到事务的修改集合。`stop` 则只是通知“本次调用做完了”，**并不直接要求提交事务**。事务可以继续等待批处理时机，只是已经完成了一个必要条件。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　关闭事务时的短暂屏障

假设周期到了，系统决定提交当前开放事务。讲者逐步列出过程。首先阻止新的系统调用加入，避免事务在试图收尾时不断增加工作；然后等待已经属于这个事务的操作全部结束。必须收齐它们的全部修改，不能把一个操作拦腰切进两个事务。

这段时间确实有性能代价：新调用被阻塞，不能立即在另一个事务里开始。除了为了拿到完整块集合，还有一个关于跨事务依赖的原因，讲者留到后面用 `create` / `unlink` 反例解释。

当旧事务的所有操作都已结束，便可以打开下一事务、放行新调用。**不需要一直等旧事务完成磁盘提交。** 旧事务继续后台 I/O，新事务继续在缓存中工作；之前的版本保留机制使这两者能够重叠。

<section class="lecture-slide rag-ppt" id="s2862" aria-labelledby="s2862-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2862-original" title="课堂板书 47:42 · 先关入口，等完旧调用，就能再开入口"><img src="assets/screen.local/s081-16-s2862.webp" width="1380" height="349" alt="课堂板书 47:42：第 1 行不让新调用加入，第 2 行等的是已经在跑的调用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2862" title="从 47:42 打开原片（新标签页，原站可能有声音）" aria-label="从 47:42 打开原片（新标签页，原站可能有声音）"><time>47:42</time></a></div></header>
<div>
<h4 id="s2862-title">先关入口，等完旧调用，就能再开入口</h4>
<p>第 1 行不让新调用加入，第 2 行等的是已经在跑的调用。注意第 3 行已经写出 <code>OPEN NEW XACTION</code>，到这里连旧事务的描述块都还没写，谈不上等它提交。</p>
</div>
</div>
</div>
</section>

此时旧事务的完整修改集合已经确定，因为各操作取得块时都携带了 handle。系统因此知道描述块需要列出哪些目标块号，接下来就能把描述块和对应内容写进日志。

> **与指定论文对读：** 1998 年设计稿第 6 页的步骤 1–3 先切换到新的复合事务，让已在进行的操作仍归旧事务，还允许把旧事务的部分日志写入与等待操作结束重叠。这里的课堂模型明确先等旧调用结束，再放行下一批。后面 `create(x)` 与 `unlink(y)` 的反例解释的是课堂所画的屏障。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　日志写入、提交与原位置写回

系统先写描述块，再写事务的实际修改内容。若新事务已经动了相同缓存块，这里使用的是为旧事务保留的版本，而不是随时变化的最新缓存内容。

<section class="lecture-slide rag-ppt" id="s2948" aria-labelledby="s2948-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2948-original" title="课堂板书 49:08 · 第六步等的是哪两项？"><img src="assets/screen.local/s081-16-s2948.webp" width="1415" height="589" alt="课堂板书 49:08：从 WAIT FOR 沿折线回看，圈住的是第 4 步写目标块号清单和第 5 步写这一版块内容。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=2948" title="从 49:08 打开原片（新标签页，原站可能有声音）" aria-label="从 49:08 打开原片（新标签页，原站可能有声音）"><time>49:08</time></a></div></header>
<div>
<h4 id="s2948-title">第六步等的是哪两项？</h4>
<p>从 <code>WAIT FOR</code> 沿折线回看，圈住的是第 4 步写目标块号清单和第 5 步写这一版块内容。即使清单已经落盘，只要有一份内容还在路上，就不能写有效的提交记录。</p>
</div>
</div>
</div>
</section>

接着必须等待描述块和内容块的磁盘写全部完成；只有确定它们已在磁盘，才写 commit record。还要再等提交块本身写完，才能宣告越过提交点。这里有两次不同的等待，不能把“发出了提交请求”误当作“提交已经持久化”。

<section class="lecture-slide rag-ppt" id="s3015" aria-labelledby="s3015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3015-original" title="课堂板书 50:15 · 第七步发出请求，第八步才越过提交点"><img src="assets/screen.local/s081-16-s3015.webp" width="1324" height="382" alt="课堂板书 50:15：WRITE COMMIT BLOCK 下面还有 WAIT FOR COMMIT WRITE，再下面才标 COMMIT POINT。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3015" title="从 50:15 打开原片（新标签页，原站可能有声音）" aria-label="从 50:15 打开原片（新标签页，原站可能有声音）"><time>50:15</time></a></div></header>
<div>
<h4 id="s3015-title">第七步发出请求，第八步才越过提交点</h4>
<p><code>WRITE COMMIT BLOCK</code> 下面还有 <code>WAIT FOR COMMIT WRITE</code>，再下面才标 <code>COMMIT POINT</code>。假如在两行之间断电，要问的是重启时盘上有没有这笔事务的有效提交块，不能拿“请求发出过”作证。</p>
</div>
</div>
</div>
</section>

如果在提交点之前崩溃，恢复时不会采用这一不完整事务；提交点之后崩溃，恢复程序能够重放它，因此这组更新会保留下来。随后才允许将这些已记入日志的块写到文件系统原位置。这里说的是写前日志覆盖的块；末段 ordered data 模式下，普通文件内容有另外的顺序要求。

原位置写回不必立刻强制完成，可以继续交给后台；但只有这一事务的所有块都完成写回，才能复用它在日志中的区域。这些阶段说明为什么日志能同时容纳多个旧事务：有的已提交，却仍承担恢复所需的备份责任。

## 日志写满时要等谁

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　后台线程与日志空间不足

<section class="lecture-slide rag-ppt" id="s3082" aria-labelledby="s3082-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3082-original" title="课堂板书 51:22 · 提交以后还有第九、第十步"><img src="assets/screen.local/s081-16-s3082.webp" width="1454" height="1048" alt="课堂板书 51:22：笔尖落在 WRITE TO HOME LOCATIONS，底下才是 RE-USE LOG。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3082" title="从 51:22 打开原片（新标签页，原站可能有声音）" aria-label="从 51:22 打开原片（新标签页，原站可能有声音）"><time>51:22</time></a></div></header>
<div>
<h4 id="s3082-title">提交以后还有第九、第十步</h4>
<p>笔尖落在 <code>WRITE TO HOME LOCATIONS</code>，底下才是 <code>RE-USE LOG</code>。若第 9 步只做了一半就断电，第 8 步留下的有效记录仍能用；若提前做第 10 步，未写完的部分就可能再也补不齐。</p>
</div>
</div>
</div>
</section>

若系统很忙，日志的写入端追上尚未释放的最旧区域，新事务就可能被迫等旧事务写回原位置。通常希望日志足够大，使这类等待较少，允许持久化与回收平稳地在后台进行；但环形结构本身并不保证永远有空间。

**学生问：** 既然普通进程不用等待这些后台阶段，究竟是谁执行它们、由谁调度？讲者答：内核中有专门的后台线程负责。

**另一位学生追问：** 新事务一开始还能写入空闲部分，后来越来越大，把刚释放的空间都占满，接下来是否只能等更多日志被释放？讲者回答是，并画出 T7、T8、T9 与计划写入的 T10。

<section class="lecture-slide rag-ppt" id="s3239" aria-labelledby="s3239-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3239-original" title="问答板书 53:59 · 笔尖指的是 T9 之后的空位"><img src="assets/screen.local/s081-16-s3239.webp" width="1361" height="371" alt="问答板书 53:59：右边较老的记录是 T7 和 T8，T9 已经绕到左端。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3239" title="从 53:59 打开原片（新标签页，原站可能有声音）" aria-label="从 53:59 打开原片（新标签页，原站可能有声音）"><time>53:59</time></a></div></header>
<div>
<h4 id="s3239-title">笔尖指的是 T9 之后的空位</h4>
<p>右边较老的记录是 T7 和 T8，T9 已经绕到左端。下一笔能从笔尖处往右放，但空档到 T7 为止。要越过那条边界，得先确认 T7 不再承担恢复任务。</p>
</div>
</div>
</div>
</section>

图中 T7 是最老的有效事务。T10 想继续使用绕回来的区域，就可能要等待 T7 的块全部到达原位置，使 T7 占用的日志可被回收。等待不仅可能发生在日志写入阶段；为了避免接下无法完成的操作，系统也可能提前阻塞新的系统调用。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　为什么操作要预先申报日志额度

学生确认自己的意思：T10 起初只用空闲区域，继续增长后碰到 T7，便要等待 T7 腾出空间。讲者认可，并指出真正实现里还要防止潜在死锁，不能允许一个事务已经做了大量修改，却根本没有足够日志空间把它提交出去。

因此操作开始时要预先声明自己最多需要多少块。日志系统依据这些额度决定能否接纳它；空间不够时应在操作开始前等待，而不是修改了一半后才发现无路可走。课堂在这里说明预留的目的，没有展开官方提纲中块 17 的完整死锁例子。

**学生再问：** 若 T10 很大，不仅要占 T7 的区域，还延伸到 T8 呢？回答是：那就要让多个最旧事务完成原位置写回并释放空间，直到腾出的总容量足以容纳 T10。

<section class="lecture-slide rag-ppt" id="s3379" aria-labelledby="s3379-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3379-original" title="问答板书 56:19 · T10 的额度不能只看眼前的空格"><img src="assets/screen.local/s081-16-s3379.webp" width="1353" height="467" alt="问答板书 56:19：上方的小箭头标出 T10 要从哪里开始。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3379" title="从 56:19 打开原片（新标签页，原站可能有声音）" aria-label="从 56:19 打开原片（新标签页，原站可能有声音）"><time>56:19</time></a></div></header>
<div>
<h4 id="s3379-title">T10 的额度不能只看眼前的空格</h4>
<p>上方的小箭头标出 T10 要从哪里开始。如果空档加上粗框中 T7 的空间仍装不下 T10，T8 也得释放。这里计算的是需要预留的上限，最后去重后真正写出的块数可能更少。</p>
</div>
</div>
</div>
</section>

这里若说要等 T7、T8“写到磁盘”，等待的对象是旧事务的原位置写回和回收。T7、T8、T9 在这幅图中已完成自身日志提交，并不是它们的系统调用还没执行完。讲者反复区分这些状态，避免把“提交到日志”与“最终写回文件系统”统称成一次写盘。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　回收需要逐块记账与有序推进

**学生问实现怎么知道该等谁：** 是不是要遍历事务，判断要腾出哪些区域？讲者解释，系统已经保存了每个事务的大小，还保存每个旧事务中每个块的原位置写回状态。由此才能识别“这笔事务的最后一个块也写完了”，进而安全回收。

<section class="lecture-slide rag-ppt" id="s3497" aria-labelledby="s3497-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3497-original" title="问答板书 58:17 · 何时能说 T7 真写完了？"><img src="assets/screen.local/s081-16-s3497.webp" width="1382" height="649" alt="问答板书 58:17：T7 和 T8 上方分开画了向外的箭头，表示把各自的块送往原位置。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3497" title="从 58:17 打开原片（新标签页，原站可能有声音）" aria-label="从 58:17 打开原片（新标签页，原站可能有声音）"><time>58:17</time></a></div></header>
<div>
<h4 id="s3497-title">何时能说 T7 真写完了？</h4>
<p>T7 和 T8 上方分开画了向外的箭头，表示把各自的块送往原位置。只知道每笔事务占多长还不够，还得能认出最后一个未完成的块何时写完。</p>
</div>
</div>
</div>
</section>

所以日志管理不仅维护一个写指针，内存里还有相当多的状态。多个事务同时存在，正是这些记账信息帮助系统推进它们，并判断何时可以释放。

讲者随后重画环形布局：物理顺序可以是日志 superblock、绕回的新 T4，再接较旧的 T1、T2、T3。物理上靠前不等于逻辑上更早。若要回收 T2，需要 T2 已提交、其全部块已安装到原位置，且所有更早事务也已从日志释放。

<section class="lecture-slide rag-ppt" id="s3585" aria-labelledby="s3585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3585-original" title="课堂板书 59:45 · T2 完成得早，前面却还有 T1"><img src="assets/screen.local/s081-16-s3585.webp" width="1398" height="528" alt="课堂板书 59:45：图从左到右是 SB、T4、T1、T2、T3。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3585" title="从 59:45 打开原片（新标签页，原站可能有声音）" aria-label="从 59:45 打开原片（新标签页，原站可能有声音）"><time>59:45</time></a></div></header>
<div>
<h4 id="s3585-title">T2 完成得早，前面却还有 T1</h4>
<p>图从左到右是 <code>SB、T4、T1、T2、T3</code>。虽然 T2 上方画出了写回箭头，但环上更早的是 T1。只完成 T2 还不能把日志起点直接推进到 T3，否则重启时会跳过 T1。</p>
</div>
</div>
</div>
</section>

最后一个条件使有效区域可以按逻辑顺序向前推进。不能仅因为中间某事务先完成，就随意在有效日志中挖洞。回收还需要更新磁盘上的日志 superblock，使恢复程序知道新的最早有效事务在哪里。

## 断电后找出能重放的连续前缀

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　崩溃后仅剩磁盘证据

释放日志时，系统把 superblock 指向现在最老的有效事务，记录相应偏移与序号。这样即使随即断电，恢复程序也能从持久化起点重新找到日志，而不依赖已经丢失的内存记账。

<section class="lecture-slide rag-ppt" id="s3649" aria-labelledby="s3649-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3649-original" title="课堂板书 60:49 · 要让断电后的系统也知道从 T3 开始"><img src="assets/screen.local/s081-16-s3649.webp" width="1403" height="579" alt="课堂板书 60:49：现在 T1、T2 上方都有写回箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3649" title="从 60:49 打开原片（新标签页，原站可能有声音）" aria-label="从 60:49 打开原片（新标签页，原站可能有声音）"><time>60:49</time></a></div></header>
<div>
<h4 id="s3649-title">要让断电后的系统也知道从 T3 开始</h4>
<p>现在 T1、T2 上方都有写回箭头。沿最左 <code>SB</code> 引出的线走到右端，箭头落在 T3 的起点。只有把这个变化记到盘上，重启时才不用猜前两笔是否还有效。</p>
</div>
</div>
</div>
</section>

讲者明确故障模型：断电或崩溃使 RAM 中的缓存、事务状态、逐块写回进度全部消失，但假设磁盘本身完好，保留断电前已经完成的写入。这里不讨论磁盘被物理破坏或任意损坏后的数据抢救。

崩溃可能打断日志提交，也可能打断已提交事务的原位置写回。因此重启后，日志里可能有多个完整旧事务，后面跟一个没写完的新事务；文件系统原位置也可能已反映其中一些更新。恢复要能在不知道先前内存状态的条件下处理这种混合情况。

新例子是：T6 为最老有效事务，后面有 T7，随后日志绕回写 T8；更早的 T5 已经释放，T8 只覆盖了 T5 区域的一部分。superblock 指向 T6，恢复不能把余留的 T5 内容误当成新事务。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　怎样找到真正的日志末尾

恢复先读 superblock 找到 T6，再沿逻辑顺序扫描。在这张简图里，描述块里的块号清单让程序知道接着有多少内容块，于是它可以走到预期的提交块位置，核对类型和预期事务序号。讲者用“描述块声明 17 个内容块”说明这种定位方式。

<section class="lecture-slide rag-ppt" id="s3826" aria-labelledby="s3826-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3826-original" title="课堂板书 63:46 · 这一次不要从最左边的 T8 开始"><img src="assets/screen.local/s081-16-s3826.webp" width="1164" height="315" alt="课堂板书 63:46：从 SB 下方出发，箭头跨过 T8 和括号里的旧 T5，指向 T6。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3826" title="从 63:46 打开原片（新标签页，原站可能有声音）" aria-label="从 63:46 打开原片（新标签页，原站可能有声音）"><time>63:46</time></a></div></header>
<div>
<h4 id="s3826-title">这一次不要从最左边的 T8 开始</h4>
<p>从 <code>SB</code> 下方出发，箭头跨过 T8 和括号里的旧 T5，指向 T6。扫描顺序是 T6、T7，然后绕回 T8。T5 占过的格子还在，不能据此把它列入恢复清单。</p>
</div>
</div>
</div>
</section>

如果 T6、T7 都有完整提交，而 T8 只有描述块和部分内容，就应在前一个有效提交处停止。如果 T8 已完整提交，还需要检查其后是否有 T9，不能预先假定“我们知道最后一个是 T8”。

问题是，T8 后面的物理块可能其实只是旧 T5 中间的一块普通内容。恢复程序怎样判断这是新事务描述块，还是旧数据？

<section class="lecture-slide rag-ppt" id="s3958" aria-labelledby="s3958-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3958-original" title="问答板书 65:58 · 问号所在的位置是 T9 的开头吗？"><img src="assets/screen.local/s081-16-s3958.webp" width="1172" height="431" alt="问答板书 65:58：先在右边找到夹着 T6、T7 的小格 D 和 C，分别表示描述与提交。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3958" title="从 65:58 打开原片（新标签页，原站可能有声音）" aria-label="从 65:58 打开原片（新标签页，原站可能有声音）"><time>65:58</time></a></div></header>
<div>
<h4 id="s3958-title">问号所在的位置是 T9 的开头吗？</h4>
<p>先在右边找到夹着 T6、T7 的小格 <code>D</code> 和 <code>C</code>，分别表示描述与提交。绕回来，若 T8 也完整，下一格就轮到检查 T9 的描述；问题是这格恰好可能落在旧 T5 的内容里。</p>
</div>
</div>
</div>
</section>

**学生建议 magic number。** 讲者确认描述块、提交块都以特定 32 位值开头，恢复可以借此识别管理块；他没有在课堂中给出这个数值。但仅凭“不像随机数据”的直觉不够：普通文件允许包含任意字节，自然也可能以相同位模式开头。这个剩余问题接下来还要解决。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　转义数据中的 magic number

**学生问：** 能否先假设它是描述块，按其给出的长度寻找提交块，若那里没有正确提交就否定？讲者回答，这确实是检查的一部分；描述块看起来合法后，还要检查预期位置的提交块。但普通数据可能伪装成管理记录，仍需明确消除歧义。

ext3 的办法是在写日志时转义：在本讲的简化模型里，检查描述块、提交块以外的日志载荷（包括元数据副本），如果某块开头恰好等于日志 magic number，就在日志副本中把这部分改成零，并在描述块中为该内容块设置标志。标志说明“这不是原始零，而是被替换的 magic”。

恢复重放这块内容时，检查对应标志，将零还原为原 magic，再写回原位置。因此这是日志编码上的可逆变换，不是修改用户文件。普通日志内容块便不会以未转义的管理 magic 开头。它解决的是“文件字节恰好像管理记录”，不是“上一轮留下的管理记录恰好也在这里”。

<section class="lecture-slide rag-ppt" id="s4098" aria-labelledby="s4098-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4098-original" title="问答板书 68:18 · 让内容块开头的特殊字样可逆地消失"><img src="assets/screen.local/s081-16-s4098.webp" width="1212" height="470" alt="问答板书 68:18：T8 中间那格顶端圈出了零。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4098" title="从 68:18 打开原片（新标签页，原站可能有声音）" aria-label="从 68:18 打开原片（新标签页，原站可能有声音）"><time>68:18</time></a></div></header>
<div>
<h4 id="s4098-title">让内容块开头的特殊字样可逆地消失</h4>
<p>T8 中间那格顶端圈出了零。它原先可能以 <code>magic</code> 开头，写日志时才被换成零。恢复时要看左端描述块给这一格留的标志，不能把每个开头的零都换回 <code>magic</code>。</p>
</div>
</div>
</div>
</section>

恢复继续扫描，直到发现后面的块不是有效描述，或某事务找不到合法提交。它最终选择最后一个有效提交块作为可重放范围的末端。这里讲者先解释 magic；关于环形复用留下的旧提交块，还需要序号，84:00–87:00 的提问会补齐这一点。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　只重放完整前缀；再次比较 xv6

若日志末尾只有一个开始写但没有完成提交的事务，就必须忽略它。它可能没有全部更新，恢复程序不能挑出“看起来写好的部分”安装，否则原子性就被破坏。

确定范围后，恢复从日志起点重新遍历，把直到最后有效提交为止的更新按日志顺序写回原位置。恢复完成前，不应让普通程序使用这个尚未恢复一致的文件系统；完成后才继续正常运行。

<section class="lecture-slide rag-ppt" id="s4231" aria-labelledby="s4231-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4231-original" title="课堂板书 70:31 · 先定终点，再从起点重走一次"><img src="assets/screen.local/s081-16-s4231.webp" width="1160" height="518" alt="课堂板书 70:31：下方长线表示沿日志绕回来，竖线标出本例取到的有效末端。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4231" title="从 70:31 打开原片（新标签页，原站可能有声音）" aria-label="从 70:31 打开原片（新标签页，原站可能有声音）"><time>70:31</time></a></div></header>
<div>
<h4 id="s4231-title">先定终点，再从起点重走一次</h4>
<p>下方长线表示沿日志绕回来，竖线标出本例取到的有效末端。重放按逻辑次序重新走过有效范围；若断电时 T8 并没有有效提交，终点就要退到 T7 的提交块，不能按画出的长度硬算。</p>
</div>
</div>
</div>
</section>

**学生问：** 这一套里 xv6 主要少了什么？讲者答：主要是日志中同时容纳多个事务的能力。ext3 可以让 T7 的系统调用在内存执行，同时将 T6 提交到磁盘；xv6 的日志最多容纳一个事务，必须先处理完它，才开始下一批。

**学生进一步确认：** xv6 能不能也有多个事务块，只是不异步执行？讲者澄清，不能把“多个系统调用”与“多个日志事务”混为一谈。xv6 的一个事务确实可以包括多个系统调用，因而已有部分批处理与并发；限制在于不同事务阶段不能像 ext3 一样重叠。

## 让后一笔事务提前开始会怎样

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　为什么 T2 不能提前接收系统调用

讲者继续解释 xv6：它在一批调用执行完后，写日志、写头块、安装原位置、清空日志，然后才接纳下一批操作。它在“运行操作”和“提交事务”之间交替；ext3 则能重叠这两类工作。

接下来进入较难的细节。ext3 虽然允许旧事务提交与新事务操作并行，但在关闭旧事务时，仍必须等旧事务的全部系统调用结束，才让下一事务的系统调用开始。板书上 T1 的系统调用区间结束后，T2 的区间才开始，中间有一个拒绝新调用的阶段。

<section class="lecture-slide rag-ppt" id="s4469" aria-labelledby="s4469-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4469-original" title="课堂板书 74:29 · 两段 syscalls 为什么故意错开？"><img src="assets/screen.local/s081-16-s4469.webp" width="1334" height="431" alt="课堂板书 74:29：T1 右端上方画了一个括号，标出收尾时新调用要等待的那段时间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4469" title="从 74:29 打开原片（新标签页，原站可能有声音）" aria-label="从 74:29 打开原片（新标签页，原站可能有声音）"><time>74:29</time></a></div></header>
<div>
<h4 id="s4469-title">两段 syscalls 为什么故意错开？</h4>
<p>T1 右端上方画了一个括号，标出收尾时新调用要等待的那段时间。T2 的调用从更右边才开始。两行画的是调用活动区间，空白并不意味着磁盘也要跟着停工。</p>
</div>
</div>
</div>
</section>

既然这会限制性能，为什么不能让 T2 提前开始？讲者准备一个反例：T1 中有 `create(x)` 尚未结束，此时系统若直接建立 T2 并允许新的操作进入，就可能使旧事务观察到未来事务的修改。

问题不只是写同一个缓存块时需要复制，还包括调用之间的读依赖。后一事务改变了某个“是否可分配”的状态，前一事务根据这个状态做了决定；仅保存结束时的块快照，未必能把这个依赖撤掉。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　create 与 unlink 的反向依赖

假设 T1 的 `create(x)` 还在执行，T2 已提前接纳 `unlink(y)`。删除 y 时，它把 y 的 inode 标记为空闲；随后 T1 的 create 去分配 inode，恰好复用了刚释放的 inode 17。

<section class="lecture-slide rag-ppt" id="s4594" aria-labelledby="s4594-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4594-original" title="课堂板书 76:34 · 沿着标了 17 的斜线反向追依赖"><img src="assets/screen.local/s081-16-s4594.webp" width="728" height="368" alt="课堂板书 76:34：下半幅故意把两组调用叠起来。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4594" title="从 76:34 打开原片（新标签页，原站可能有声音）" aria-label="从 76:34 打开原片（新标签页，原站可能有声音）"><time>76:34</time></a></div></header>
<div>
<h4 id="s4594-title">沿着标了 17 的斜线反向追依赖</h4>
<p>下半幅故意把两组调用叠起来。先在 <code>unlink(y)</code> 找到释放点，再沿斜线看 <code>create(x)</code> 的分配点。先释放后分配的内存顺序没有错，危险在于释放属于编号更晚的事务。</p>
</div>
</div>
</div>
</section>

在内存里这一切似乎没问题：y 已被删除，x 获得了空闲 inode。接着 create 完成，T1 被提交；T2 却还没有提交，系统此时崩溃。

重启后，恢复接受已提交的 T1，忽略未提交的 T2。于是 x 的创建保留下来，使用 inode 17；但 y 的删除没有持久化，y 仍然存在，也指向 inode 17。结果是两个本应不同的文件意外共用同一 inode，写其中一个会影响另一个，并非用户请求的硬链接关系。

<section class="lecture-slide rag-ppt" id="s4655" aria-labelledby="s4655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4655-original" title="课堂板书 77:35 · 断在 T1 已提交、T2 尚未提交之间"><img src="assets/screen.local/s081-16-s4655.webp" width="1398" height="1020" alt="课堂板书 77:35：上半幅是正常做法，下半幅是拿掉屏障的反例。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4655" title="从 77:35 打开原片（新标签页，原站可能有声音）" aria-label="从 77:35 打开原片（新标签页，原站可能有声音）"><time>77:35</time></a></div></header>
<div>
<h4 id="s4655-title">断在 T1 已提交、T2 尚未提交之间</h4>
<p>上半幅是正常做法，下半幅是拿掉屏障的反例。叉号 <code>CRASH</code> 左边，框出的创建会恢复，划掉的删除却不算数。于是 x 采用了 17，旧的 y 也仍指向 17。</p>
</div>
</div>
</div>
</section>

失败根源是旧事务把未来事务的一部分效果吸收进自己的决定。即使 T2 整体没有提交，它释放 inode 的效果已经通过 T1 进入持久状态，破坏了 T2 的原子性。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　屏障与快照解决不同的问题

讲者从原子性再解释一次：我们要求 unlink 的全部修改共同出现或共同消失，而不是只有“这个 inode 可再次分配”被采用、删除目录项等效果却消失。让旧事务读到新事务的修改，就会形成这样的部分提交。

理论上可以设计更复杂的方法，例如识别 inode 17 是被未来事务释放的，拒绝旧事务使用它。ext3 采用较简单的办法：直到 T1 的全部系统调用结束，都不让 T2 的系统调用开始。这样 T1 不可能读到 T2 尚未发生的修改。

<section class="lecture-slide rag-ppt" id="s4793" aria-labelledby="s4793-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4793-original" title="课堂板书 79:53 · 这里丢不掉的是 T1 已经读到的信息"><img src="assets/screen.local/s081-16-s4793.webp" width="968" height="463" alt="课堂板书 79:53：讲者又圈出 unlink(y)，把箭头加重到上面的 create(x)。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4793" title="从 79:53 打开原片（新标签页，原站可能有声音）" aria-label="从 79:53 打开原片（新标签页，原站可能有声音）"><time>79:53</time></a></div></header>
<div>
<h4 id="s4793-title">这里丢不掉的是 T1 已经读到的信息</h4>
<p>讲者又圈出 <code>unlink(y)</code>，把箭头加重到上面的 <code>create(x)</code>。即便现在给 T1 的块拍快照，选中 17 的决定也早已在快照里。屏障要防的是先读到未来的改动，快照防的是后来再把旧版本改掉。</p>
</div>
</div>
</div>
</section>

> **编者校正：** 本段末尾有一句口述把等待条件说成“T1 commits”。按前面 45:00–51:00 的步骤和本段反例，准确条件是 **T1 的系统调用全部结束**，不是等 T1 的日志提交完；后者仍可与 T2 的系统调用重叠。

**学生问：** 关闭开放事务时，是不是会给当前缓存状态拍快照？讲者答，是，可以这样理解：旧事务保有其修改块的私有版本，从这些版本提交；未来事务继续使用正常缓存。旧事务完成日志提交后，这些专供提交用的副本可以丢掉。概念快照由按需复制实现，不等于每次都复制整个缓存。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　总结之后的后台线程问题

讲者说明，为了支持并发，ext3 还要处理许多类似的顺序边界，课堂来不及逐一展开。希望大家带走三点：日志使多步骤磁盘更新对崩溃呈现全有或全无；正确性依赖先完整提交日志、再修改原位置；批处理与并发能显著提高性能，但会增加实现复杂度。

文件系统使用日志的一大目的就是快速恢复。恢复工作量集中在相对小的日志，而不必每次遍历整个巨大文件系统。讲者估计，只有几百块的日志，重放用时可以远低于一秒。这个例子说明恢复工作量的量级，并不是课堂实测，更不是任意设备上的延迟保证。

约 82:40，讲者说今天先讲到这里，接着继续接受提问。

**学生问：** 执行日志后台工作的线程是否只能有一个，否则会不会重现前面的顺序问题？讲者坦言自己不确定具体线程数量。一个线程很有吸引力，因为很多正确性推理依赖旧事务先提交；但这不是逻辑上的绝对要求，也可以想象多个线程重叠执行事务工作，只要仍然维护必须的顺序。

这里没有给出“ext3 恰好只有一个线程”的确定实现结论，不能从这段问答推导出具体线程配置。

## 课后追问：陈旧提交、校验和与文件内容

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　旧提交块为什么不能冒充新提交

**学生指出恢复反例：** T8 正覆盖已释放 T5 的区域，但 T8 尚未写提交块便崩溃；如果预期提交块位置恰好残留 T5 的提交块，magic 也正确，会不会误认为 T8 已提交？

<section class="lecture-slide rag-ppt" id="s5129" aria-labelledby="s5129-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5129-original" title="问答板书 85:29 · 如果 T8 的末尾刚好追上旧 T5 呢？"><img src="assets/screen.local/s081-16-s5129.webp" width="1190" height="374" alt="问答板书 85:29：阴影标出 T8 已经侵入 T5 的地方。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5129" title="从 85:29 打开原片（新标签页，原站可能有声音）" aria-label="从 85:29 打开原片（新标签页，原站可能有声音）"><time>85:29</time></a></div></header>
<div>
<h4 id="s5129-title">如果 T8 的末尾刚好追上旧 T5 呢？</h4>
<p>阴影标出 T8 已经侵入 T5 的地方。T5 已被释放，并不表示原来每一格都清成零。学生接下来把覆盖范围再向右推，直到两笔事务预定的提交位置恰好重合。</p>
</div>
</div>
</div>
</section>

讲者重画这个布局。T8 已经覆盖 T5 前半部分，新的内容都在那里，末尾却还是旧 commit。确实，仅靠 magic 无法区分。答案是描述块和提交块还携带**事务序号**：T8 的描述表明应当找序号 8，而那个旧提交块记录的是 5，二者不匹配，因此不能作为 T8 的提交证据。

<section class="lecture-slide rag-ppt" id="s5180" aria-labelledby="s5180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5180-original" title="问答板书 86:20 · 左端期待 8，右端读到的却是 5"><img src="assets/screen.local/s081-16-s5180.webp" width="1173" height="408" alt="问答板书 86:20：T8 的描述块带着 8，笔尖所指的尾格却是 C5。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5180" title="从 86:20 打开原片（新标签页，原站可能有声音）" aria-label="从 86:20 打开原片（新标签页，原站可能有声音）"><time>86:20</time></a></div></header>
<div>
<h4 id="s5180-title">左端期待 8，右端读到的却是 5</h4>
<p>T8 的描述块带着 8，笔尖所指的尾格却是 <code>C5</code>。即使块类型、位置和 <code>magic</code> 全都像一个正确的提交块，5 也不能证明 8 已提交。重放必须停在上一笔有效提交处。</p>
</div>
</div>
</div>
</section>

**另一位学生问：** 不是还可以找到 T5 的描述块，从而知道那是旧事务吗？讲者解释，T8 可能已用自己的数据块覆盖 T5 的描述块，旧描述已经不存在，只剩旧提交块。因此不能依赖旧事务结构仍完整，必须由新事务预期的序号进行验证。

<section class="lecture-slide rag-ppt" id="s5203" aria-labelledby="s5203-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5203-original" title="问答板书 86:43 · 为什么不去找旧的 D5？"><img src="assets/screen.local/s081-16-s5203.webp" width="1182" height="344" alt="问答板书 86:43：中间添上的 D5 是在还原旧描述块原先的位置。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5203" title="从 86:43 打开原片（新标签页，原站可能有声音）" aria-label="从 86:43 打开原片（新标签页，原站可能有声音）"><time>86:43</time></a></div></header>
<div>
<h4 id="s5203-title">为什么不去找旧的 D5？</h4>
<p>中间添上的 <code>D5</code> 是在还原旧描述块原先的位置。对照上面横跨 T8 的括号，这一格已经落在新内容区，可能被彻底改写。能检查的是右边还剩的 <code>C5</code>，不能要求旧描述还在。</p>
</div>
</div>
</div>
</section>

> **把两次提问合起来：** 若超级块给出起点和预期序号 6，接受 T6、T7 后下一笔就应是 8。看到 `D8` 配 `C5`，最后有效的是 T7；看到完整的 `D8`、内容和 `C8`，才接着找 `D9`。不能随便从旧区域里挑一对彼此相符的 `D5`、`C5`。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　事务大小何时确定；能否合并描述和提交

**学生问：** 开始 T8 之前就知道它有多大吗？讲者区分两个时间点：刚打开 T8、还在接收系统调用时，不知道最后会加入多少更新；到了关闭事务且全部调用结束时，系统已见过全部修改，能够确定完整块集合。写出描述块时，这个集合已经确定。

**学生提出替代设计：** 把提交信息放进描述块，省掉独立提交块，是否就避开旧提交残留的问题？讲者认为这种结构可以实现，甚至可能不损失效率。xv6 的头块就有类似作用。但需要沿用同样的持久化先后关系：所有内容块先写完，之后才能在描述块中设置“这事务已提交”的标志。

因此不能先把带有效提交标志的描述块写下去，再慢慢写数据。可行过程是先把全部内容写入日志，再回头写带目标块号和有效提交信息的描述块。讲者在现场讨论这种可能性，并没有把它说成 ext3 当前使用的布局。

<section class="lecture-slide rag-ppt" id="s5365" aria-labelledby="s5365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5365-original" title="方案推演 89:25 · 把两块合成一块，最后得回头写"><img src="assets/screen.local/s081-16-s5365.webp" width="1173" height="409" alt="方案推演 89:25：右端原来的独立提交格被擦掉，左端的描述格要兼任提交标志。" /></figure>
<div><span>方案推演</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5365" title="从 89:25 打开原片（新标签页，原站可能有声音）" aria-label="从 89:25 打开原片（新标签页，原站可能有声音）"><time>89:25</time></a></div></header>
<div>
<h4 id="s5365-title">把两块合成一块，最后得回头写</h4>
<p>右端原来的独立提交格被擦掉，左端的描述格要兼任提交标志。按讲者设想，先填右边的内容区并等它写完，再回头让最左格生效；这是对学生提案的推演。</p>
</div>
</div>
</div>
</section>

这种替代形式是否更快，还要看真正节省了什么。一个块的空间开销与一次必须等待的持久化阶段，不是同一项成本。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00　合并记录省不了顺序等待；校验和提供另一条路

讲者继续指出：合并描述与提交并不会自动解决旧记录歧义。如果目标位置还残留 T5 的旧描述，而 T8 写完内容但来不及更新描述就崩溃，恢复仍需要 magic 与序号，辨认“外形合法但属于旧事务”的记录。

<section class="lecture-slide rag-ppt" id="s5454" aria-labelledby="s5454-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5454-original" title="方案推演 90:54 · 旧记录的歧义只是换到了左边"><img src="assets/screen.local/s081-16-s5454.webp" width="1207" height="466" alt="方案推演 90:54：现在反过来看左端圈出的旧 T5。" /></figure>
<div><span>方案推演</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5454" title="从 90:54 打开原片（新标签页，原站可能有声音）" aria-label="从 90:54 打开原片（新标签页，原站可能有声音）"><time>90:54</time></a></div></header>
<div>
<h4 id="s5454-title">旧记录的歧义只是换到了左边</h4>
<p>现在反过来看左端圈出的旧 T5。如果先换了中间的内容，来不及换掉左端的旧描述就断电，这个貌似有效的头也不能替 T8 作证。把提交标志移到头部并不会省去序号检查。</p>
</div>
</div>
</div>
</section>

学生解释自己的设想是先写“未提交”的描述，写数据，再改成“已提交”。讲者回应：依然得等数据确实落盘，才能设置已提交状态。因此可以改变布局，却没有省掉关键的同步等待，也未必节省很多时间。

随后讲者介绍后续 Linux 文件系统的一种优化：带日志校验和的异步提交思路。可以把日志内容和提交块一起交给磁盘，而不先等内容写完再发提交块。风险是设备可能重排，使提交块先落盘，内容还没写完就崩溃。

为识别这种不完整事务，在提交信息中保存覆盖事务数据的 checksum。恢复时根据磁盘上实际读到的内容重算；若不匹配，就知道提交块虽然存在，事务内容却没有完整持久化。讲者以 ext4 说明这个优化，不能把它倒推成前面 ext3 基础协议或 1998 年论文已有的机制。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–96:00　文件内容到底要不要进入日志

讲者完成校验和解释：恢复计算结果不匹配，就不能安装该事务。相较必须先写数据、等待、再写提交的顺序，允许一起发出可以节省机械盘上的一次旋转等待。这是机制收益分析，不是课堂测量。

<section class="lecture-slide rag-ppt" id="s5595" aria-labelledby="s5595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5595-original" title="问答板书 93:15 · 把提交记录和它担保的内容对起来"><img src="assets/screen.local/s081-16-s5595.webp" width="1335" height="585" alt="问答板书 93:15：右下角新写了 EXT4 CHECKSUM，笔尖指向尾格。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5595" title="从 93:15 打开原片（新标签页，原站可能有声音）" aria-label="从 93:15 打开原片（新标签页，原站可能有声音）"><time>93:15</time></a></div></header>
<div>
<h4 id="s5595-title">把提交记录和它担保的内容对起来</h4>
<p>右下角新写了 <code>EXT4 CHECKSUM</code>，笔尖指向尾格。若设备先写了这个提交块，恢复时还要拿实际读出的日志内容重算校验和。这里讲的是允许异步提交时的优化，不是说所有 ext4 配置都这么写。</p>
</div>
</div>
</div>
</section>

**学生问：** 前面说的提交步骤里，普通文件内容块在哪一步写？讲者说明 ext3 可配置不同模式。讲者说记得似乎有三种，现场明确介绍的是其中两种：journaled data 和 ordered data。

在 journaled data 模式中，普通文件内容和 inode 等元数据都进日志。一次写若既改文件数据又改 inode，两者都会被记录；之后再写回原位置。理解上直接，但大量内容要先写日志、再写原位置，总共写两遍，可能很慢。

在 ordered data 模式中，只有 inode、目录块等元数据进入日志，普通文件内容直接写原位置，不在日志中再存一份。讲者称这是更常用的模式，因为避免了大部分文件内容的重复写。

<section class="lecture-slide rag-ppt" id="s5758" aria-labelledby="s5758-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5758-original" title="问答板书 95:58 · 两支箭头问的是普通文件内容往哪里写"><img src="assets/screen.local/s081-16-s5758.webp" width="1329" height="809" alt="问答板书 95:58：看顶端新增的两行。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5758" title="从 95:58 打开原片（新标签页，原站可能有声音）" aria-label="从 95:58 打开原片（新标签页，原站可能有声音）"><time>95:58</time></a></div></header>
<div>
<h4 id="s5758-title">两支箭头问的是普通文件内容往哪里写</h4>
<p>看顶端新增的两行。<code>JOURNALED DATA</code> 下文件内容也要进日志；<code>ORDERED DATA</code> 下内容直接写回原位置，目录块虽然也装着字节，却属于元数据，仍进日志。右下方的 ext4 字样是上一问留下的。</p>
</div>
</div>
</div>
</section>

不过“文件内容不记日志”不等于“内容随便什么时候写”。若元数据已经提交，却还没写入新分配块的内容，崩溃后可能暴露那块以前所属文件的数据。下一段用这个风险说明 ordered 的含义。

<span class="lecture-point" id="t5760" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5760" title="从 96:00 打开原片（新标签页，原站可能有声音）">96:00</a>–99:12　ordered data 的顺序与最后一个未充分澄清的问题

假设一次写让文件获得一个新数据块。若先把含新块号的 inode 提交到日志，实际内容还没写入便断电，恢复会让 inode 指向该块，但块里仍是上一个使用者留下的字节。在讲者举例的 Athena 这类多用户系统上，新文件就可能暴露另一用户已删除文件的内容。

ordered data 的约束是：**先把新内容写到新分配块的原位置，等这次写完成，再提交把该块纳入文件的元数据事务。** 于是恢复只会看到两种安全情形：元数据没提交，文件还没取得这个块；或元数据已提交，新内容也已经在磁盘上。

**学生问：** 这样仍可能出现数据写了、inode 没写的情况吧？讲者答，是。但在讨论的新分配块情形中，inode 和块位图的修改都还没提交，恢复后该块仍是空闲块，可以再分配。没有文件能通过新的 inode 引用它，也不会因为这种中间状态平白丢掉一块空间。

<section class="lecture-slide rag-ppt" id="s5900" aria-labelledby="s5900-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5900-original" title="问答板书 98:20 · 双下划线强调的是先后，不是整份文件的原子性"><img src="assets/screen.local/s081-16-s5900.webp" width="1327" height="790" alt="问答板书 98:20：ORDERED 被划了两道线。" /></figure>
<div><span>问答板书</span><a class="recording-time" href="https://youtu.be/CmDcf6rjFb4?t=5900" title="从 98:20 打开原片（新标签页，原站可能有声音）" aria-label="从 98:20 打开原片（新标签页，原站可能有声音）"><time>98:20</time></a></div></header>
<div>
<h4 id="s5900-title">双下划线强调的是先后，不是整份文件的原子性</h4>
<p><code>ORDERED</code> 被划了两道线。对新分配的块，先写内容、后提交指向它的元数据，中途停电时旧 inode 还没有指向它。最后一问把条件改成原来就有映射的块，这道屏障便不能替应用隐藏覆盖到一半的内容。</p>
</div>
</div>
</div>
</section>

**学生最后追问：** 如果不是新分配块，而是同一位置、同一大小的旧块，只覆盖其中一些内容呢？字幕中的回答却继续说“写到没有文件使用的块，所以不可见”，没有清楚回应“已经被现有文件使用的块”这个前提。随后学生致谢，讲者告别，字幕到 99:10.440 的 goodbye。

> **编者辨析：** 最后这组问答存在前提错位，不能把回答解释为“覆盖已有文件内容也保证全有或全无”。对于仍被旧 inode 引用的块，不需要先提交一个新块号，重启后原映射就能读到已写回的新字节。若原地改写两块，第一块落盘、第二块尚未落盘时掉电，就可能读到一新一旧。ordered data 主要确保元数据一致性及相关新数据的先后顺序，不为普通内容的任意多块覆盖自动提供事务原子性。字幕不能确定是现场双方指代不同还是识别遗漏，本稿保留这个未澄清点。

## 来源、版本与覆盖说明

- 视频：Robert Morris 主讲，David Morejon 频道发布，*6.S081 Fall 2020 Lecture 16: File System Performance and Fast Crash Recovery*，2020-11-02，99:12；视频 ID `CmDcf6rjFb4`，由 2020 官方课表链接。
- 文字依据：原语言 `en-orig` 自动字幕，共 2,615 条，已完整阅读；分为 33 个约三分钟阅读窗口，保留 82 分钟之后的问答。没有逐句听音核验，也没有将讲义未讲内容补作课堂。
- 首条字幕始于 00:02.080，开头 2.08 秒没有文字证据；末条始于 99:10.440，原始结束时间 99:13.440 超出元数据时长 1.44 秒，窗口按 99:12 截止。末尾没有额外无字幕时段，但不据此声称逐帧核实了结束画面。
- [官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-journal.txt)用于核对术语和范围。课程历史链接取得的文件标有 2025 年修改时间，不据此认定它与录课当天的讲稿逐字相同。提纲中的 revoke、孤儿 inode、块类型转换等没有在这段视频展开；不能算作视频已覆盖。
- xv6 对照取自 2020-08-28 辅助快照 `e23d53f` 的 [kernel/log.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/log.c) 和 [kernel/file.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/file.c)，不等同于录课工作树或实验起始分支。
- [1998 年 ext2fs 设计论文](https://pdos.csail.mit.edu/6.S081/2020/readings/journal-design.pdf#page=5)是指定阅读，不是本讲投影片。课表没有另附本讲幻灯片或板书 PDF。论文设计与后续 ext3 的区别见[课程资料](#/c/mit-6.s081-2020/lec/lec16?v=materials)。
- 字幕证据和时间区间见本讲 `sources/manifest.json`、`sources/coverage.json`。课堂以手写板书和伪代码讲授，没有内核命令或实测输出。本稿保留末段问答中未能由字幕澄清的分歧。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 16 讲实录](https://youtu.be/CmDcf6rjFb4)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
