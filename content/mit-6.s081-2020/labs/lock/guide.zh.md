---
source: MIT 6.S081 Fall 2020 Lab locks；lock 分支 a4eaf20 及 grade-lab-lock
license: 编者自主实验指导；官方任务依据课程网站 CC BY 3.0 US，教材及 xv6 源码按 MIT 许可使用
status: 已静态核对实验分支、统计路径及评分脚本；未运行实验，不提供完整实现
---

# 锁实验指导 · 先拆共享关系，再拆锁

**末行 `tot= 1209`，分配器还能过吗？换成 `tot= 10`，就一定不过吗？** 先别调桶数。两项测试看的都是一段时间里增加了多少次失败自旋，不是启动以来的总数；两项要保护的对象却不同。空闲页可以在 CPU 之间转移，同一个磁盘块必须仍由全系统共享唯一的缓存身份。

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

具体任务、官方提示、命令与输出见[实验说明](#/c/mit-6.s081-2020/lab/lock?v=zh)。本页是编者的设计与调试指导。

## 1. 先画清楚锁保护的东西

不需要先写代码；先补全这张表：

| 对象 | 必须一直成立的性质 | 哪些路径会修改它 |
|---|---|---|
| 空闲页集合 | 每个空闲页只属于一条空闲链，已分配页不在链上 | 初始化、`kfree`、`kalloc`、偷取 |
| 缓存身份集合 | 同一个 `(dev, blockno)` 至多对应一个已登记缓冲区 | `bget` 命中、未命中、淘汰、桶间移动 |
| 缓冲区引用 | `refcnt > 0` 时不得把缓冲区换成另一个块 | `bget`、`brelse`、`bpin`、`bunpin` |
| 块内容 | 使用者取得缓冲区睡眠锁后才读写数据 | `bread`、`bwrite`、上层文件系统 |

锁保护的是这些关系，而不只是某一行赋值。一般互斥、不变量和锁顺序的完整推导见[第 10 讲笔记 §§1–4](#/c/mit-6.s081-2020/lec/lec10?v=notes)；睡眠锁的两层结构见[第 13 讲笔记 §5](#/c/mit-6.s081-2020/lec/lec13?v=notes)。

### 建议的源码阅读顺序

1. `kernel/kalloc.c`：`kinit → freerange → kfree`，再读 `kalloc`。
2. `kernel/spinlock.c` 与 `proc.c:cpuid`：为什么关中断必须覆盖 CPU 编号的读取和使用。
3. `kernel/buf.h` 与 `bio.c`：把“身份与引用”同“内容与睡眠锁”分开。
4. `bio.c:bpin/bunpin` 与 `log.c` 的相关调用：不要遗漏引用计数的其他写入者。
5. `sleeplock.c:acquiresleep`：确认它可能睡眠，理解为什么不能带着桶自旋锁调用它。

这里用的是 `lock` 分支。先在 `kernel/spinlock.c` 找 `LAB_LOCK` 下的 `n`、`nts`，再读 `user/kalloctest.c` 和 `user/bcachetest.c` 里的 `ntas`。不要从锁的名字猜统计口径。回看[第 10 讲 48:00，先测量再拆锁](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2880)与[第 15 讲 03:00，并发调试](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t0180)。

## 2. 内存分配器：让普通路径只触及本核链表

### 2.1 空闲页不是永久归某个 CPU 所有

原始 `kalloc.c` 在空闲页自身开头放一个 `struct run`，通过 `next` 串起链表；取出页后，它的空间就归调用者使用。每核链表只是空闲页的管理分区，并不要求一页必须回到最初分配它的核。

释放时，可以把页交给当前执行 `kfree` 的 CPU。将所有初始空闲页交给执行 `freerange` 的核也是官方允许的做法。这意味着其他核可能一开始就需要偷取：偷取不是只有“很少见的内存压力”才会用到的装饰路径。

初始化所有链表的锁应先于任何可能调用它们的释放路径。数组容量可以依据 `NCPU`；不要把测试示例恰好显示三条锁统计误当成必须硬编码三个 CPU。

### 2.2 为什么不能先 cpuid，再依靠 acquire 关中断？

考虑以下不正确的时序：

1. 读出 CPU 0 的编号。
2. 时钟中断触发调度；进程后来在 CPU 1 继续运行。
3. 才进入根据旧编号选择的临界区。

如果设计依赖“这个编号就是当前 CPU”，第 3 步已经破坏了前提。`acquire` 内部确实调用 `push_off`，但它只能关闭**调用时**的中断，不能补救更早的迁移窗口。

应使 `push_off` / `pop_off` 覆盖“读取当前 CPU 编号并依赖它操作”的区间，逐一检查正常、偷取成功和失败返回路径的配对。内部锁也有嵌套计数；不能用无条件 `intr_on()` 代替 `pop_off()`。

关本核中断也不意味着不需要链表锁：其他核仍会从这条链表偷页。

### 2.3 偷取是一次所有权转移

<form class="rag-reel" id="allocator-transfer" tabindex="-1" aria-labelledby="allocator-transfer-title">
<div class="rag-toolbar">
<strong id="allocator-transfer-title">两页从远端摘下，谁还能分到它们？</strong>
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
<figure class="diagram" id="allocator-transfer-full" title="全图 · 看最终归属"><img src="assets/diagrams/allocator-transfer.svg" width="500" height="374" alt="只看三个示例页：一次批量偷取后，R 留在捐赠链，Q 可在本核复用，P 归调用者。批量大小不是题目规定。" /></figure>
<p><strong>看最终归属</strong>只看三个示例页：一次批量偷取后，R 留在捐赠链，Q 可在本核复用，P 归调用者。批量大小不是题目规定。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="allocator-transfer-1" title="1 / 4　空的是本地链"><img src="assets/diagrams/allocator-transfer-1.svg" width="500" height="374" alt="CPU 0 请求一页，自己的链表为空。CPU 1 仍有三页；此时直接返回失败会把可用内存藏起来。" /></figure>
<p><strong>空的是本地链</strong>CPU 0 请求一页，自己的链表为空。CPU 1 仍有三页；此时直接返回失败会把可用内存藏起来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="allocator-transfer-2" title="2 / 4　摘下 P、Q"><img src="assets/diagrams/allocator-transfer-2.svg" width="500" height="374" alt="在捐赠链的保护下把一段隔开。释放捐赠链锁后，别人仍可分到 R，但不能再沿旧链摸到 P 或 Q。" /></figure>
<p><strong>摘下 P、Q</strong>在捐赠链的保护下把一段隔开。释放捐赠链锁后，别人仍可分到 R，但不能再沿旧链摸到 P 或 Q。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="allocator-transfer-3" title="3 / 4　取走 P"><img src="assets/diagrams/allocator-transfer-3.svg" width="500" height="374" alt="按用途把一页交给本次分配，剩余的 Q 仍由转移者掌握。填充 P 之前，不能还依赖 P 内的 next 寻找 Q。" /></figure>
<p><strong>取走 P</strong>按用途把一页交给本次分配，剩余的 Q 仍由转移者掌握。填充 P 之前，不能还依赖 P 内的 next 寻找 Q。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="allocator-transfer-4" title="4 / 4　Q 到达本地链"><img src="assets/diagrams/allocator-transfer-4.svg" width="500" height="374" alt="把剩下的 Q 发布到本地链。下一个分配者可取走 Q；这之前不能让它同时出现在两条链中。" /></figure>
<p><strong>Q 到达本地链</strong>把剩下的 Q 发布到本地链。下一个分配者可取走 Q；这之前不能让它同时出现在两条链中。</p>
</div>
</div>
</form>

先决定自己需要转移一页还是一批页：单页转移容易推理，但频繁耗尽时可能反复访问远端；批量转移可摊薄开销，却增加链表截断、接回和局部持有页的处理。官方没有规定固定批量。

不论选择哪一种，都应能解释三个阶段：

- **摘下之前：** 页仍是捐赠链的一部分，受捐赠链锁保护。
- **摘下之后：** 其他 CPU 不能再从捐赠链取到这些页；当前执行者暂时独占转移中的页。
- **交付之后：** 一页交给分配调用者；若还有剩余，按接收链的协议发布。

这是推理骨架，不规定具体指针实现。关键是不能出现“同一页同时挂在两条链上”，也不能在失去最后一个引用后再想办法找回转移中的链段。

尤其要避免：CPU 0 持本地锁等 CPU 1 的链表锁，同时 CPU 1 持本地锁等 CPU 0。可以通过避免同时持有这两把锁，或为确实需要的多锁操作制定一致顺序来排除这个环；选择之后检查每条路径是否遵循同一规则。

### 2.4 保留原有内存接口语义

`kalloc` 仍返回一页或空指针，`kfree` 的地址范围、对齐要求仍成立。还应保留用于暴露悬空引用的垃圾填充行为。

注意填充与链表发布的关系：`next` 就存放在页内。若把页放进空闲链以后再对整页 `memset`，可能覆盖自己的链指针，或者覆盖另一核已经分配出去的内容。先明确这时谁独占该页，再安排填充。

本核链表为空不等于全系统没页。`usertests sbrkmuch` 之所以重要，正是因为一个能在常见路径分配页的程序，也可能把其他核的空闲页“藏”起来，或在偷取时漏页。

### 2.5 把失败缩成三页和一次迁移

把测试缩成前图：假定除 P、Q、R 外没有可分配页。CPU 0 尚未把 Q 发布到本地链时，CPU 1 只能取 R；此时若能再取 P 或 Q，有重复分配。等转移完成、没有并发分配后，若只能找到 R 而 Q 没有交付给任何人，有漏页。**只比较数量也不够**：一页重现两次、另一页消失，数量可能相等。按物理页地址而不是链表长度记账，包含正在转移的集合。

调试时在捐赠链摘下、接收链发布和 `kalloc` 返回这三个边界，记录少量页地址、CPU 号和当时的持锁状态。记录时不要在锁外遍历另一核的活动链，别让诊断自身引入竞态。`kfree` 的垃圾填充值为 1，`kalloc` 成功取走页后的填充值为 5；若 `next` 变成重复的 `01` 或 `05` 字节，优先排查填充时页是否已发布，别把它先归结为内存耗尽。对照[第 10 讲 12:00 的共享链头交错](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t0720)。

## 3. 块缓存：把身份保护与内容保护分开

`struct buf` 可以看作一个可反复使用的槽位，而不是永久对应某个磁盘块的对象。

| 状态 | 含义 | 重构时必须保留的保证 |
|---|---|---|
| `dev`、`blockno` 与桶中位置 | 这个槽当前代表哪个磁盘块 | 查找和改身份遵守一致的桶协议 |
| `refcnt` | 有多少引用阻止它被重用，含等待者及 pin | 计数非零时身份稳定 |
| `valid` | 当前身份的数据是否已经有效装入 | 换成新块时旧内容不能冒充新块内容 |
| `b->lock` 睡眠锁 | 谁可使用该块的内容 | 即使多个调用者取得同一 buf，也不能并发修改内容 |

`valid == 0` 不是“这个槽没有身份”。在原始 `bget` 的未命中路径中，槽已经登记新 `(dev, blockno)`，`refcnt` 已为 1，但 `bread` 还没有从磁盘装入内容。如果另一个查找者因为 `valid == 0` 就忽略它，会再次为同一块创建副本。

哈希函数可以只使用块号来决定桶，但**实际匹配仍应比较设备号和块号**。哈希碰撞表示两个身份被分到同一桶，不表示它们是同一个磁盘块。

### 3.1 命中路径中的交接点

在身份锁保护下确认命中并增加引用，然后释放身份锁，再取得缓冲区的睡眠锁。这段顺序有两个理由：

1. 先增加引用，才能保证等待睡眠锁期间槽位不会被淘汰并改成另一块。
2. `acquiresleep` 可能睡眠；不能在仍持桶自旋锁时进入它。

因此，“先解桶锁，再加引用”留下重用窗口；“始终拿着桶锁直到拿到睡眠锁”又可能使系统无法调度。不是把临界区随意放大或缩小，而是用引用承担两种锁之间的身份稳定保证。

### 3.2 只有每桶锁，为什么还可能生成重复副本？

<form class="rag-reel" id="cache-miss" tabindex="-1" aria-labelledby="cache-miss-title">
<div class="rag-toolbar">
<strong id="cache-miss-title">查了两次都没有 X，为什么只能建一份？</strong>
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
<figure class="diagram" id="cache-miss-full" title="全图 · 一份身份，两份引用"><img src="assets/diagrams/cache-miss.svg" width="500" height="370" alt="两次查找都没命中，之后却只能有一名创建者。播放按时间向下读，图示采用允许串行化淘汰的方案。" /></figure>
<p><strong>一份身份，两份引用</strong>两次查找都没命中，之后却只能有一名创建者。播放按时间向下读，图示采用允许串行化淘汰的方案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cache-miss-1" title="1 / 4　两次观察都是真的"><img src="assets/diagrams/cache-miss-1.svg" width="500" height="370" alt="A 和 B 先后查过同一桶，释放桶锁时 X 都不存在。这样的观察不能当作未来创建 X 的许可证。" /></figure>
<p><strong>两次观察都是真的</strong>A 和 B 先后查过同一桶，释放桶锁时 X 都不存在。这样的观察不能当作未来创建 X 的许可证。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cache-miss-2" title="2 / 4　目录先有，数据后到"><img src="assets/diagrams/cache-miss-2.svg" width="500" height="370" alt="A 先进入慢路径，建立槽 a 对 X 的映射。即便还没读完磁盘，X 的身份已经可见。" /></figure>
<p><strong>目录先有，数据后到</strong>A 先进入慢路径，建立槽 a 对 X 的映射。即便还没读完磁盘，X 的身份已经可见。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cache-miss-3" title="3 / 4　检查过期的结论"><img src="assets/diagrams/cache-miss-3.svg" width="500" height="370" alt="B 进入慢路径后重新查 X，发现槽 a。此刻若只看 valid 就判为未命中，仍会建出重复副本。" /></figure>
<p><strong>检查过期的结论</strong>B 进入慢路径后重新查 X，发现槽 a。此刻若只看 valid 就判为未命中，仍会建出重复副本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cache-miss-4" title="4 / 4　等待也要算引用"><img src="assets/diagrams/cache-miss-4.svg" width="500" height="370" alt="B 在元数据保护下取得引用。谁能读写内容还要看睡眠锁；B 等锁时，槽 a 不能被换成其他块。" /></figure>
<p><strong>等待也要算引用</strong>B 在元数据保护下取得引用。谁能读写内容还要看睡眠锁；B 等锁时，槽 a 不能被换成其他块。</p>
</div>
</div>
</form>

一个错误交错如下：

| 时刻 | 请求者 A | 请求者 B |
|---|---|---|
| 1 | 查目标桶，没有块 X；释放桶锁 | |
| 2 | | 查目标桶，也没有 X；释放桶锁 |
| 3 | 找到可替换槽 a，准备登记 X | 找到可替换槽 b，准备登记 X |
| 4 | 登记 a → X | 登记 b → X |

每次链表操作都有锁，但“检查不存在→建立映射”没有成为一个原子决定，最终有两个 X。

官方允许串行化未命中时的淘汰。若使用一把负责这一慢路径的锁，进入它后要考虑**重新查找目标块**：第一次查找与获得慢路径锁之间，别人可能已完成插入。二次查找不是可有可无的性能细节，而是消除上述交错的一种必要设计环节。

你仍需自行明确：谁能创建新映射、哪个临界区决定创建，以及桶的读者能观察到哪些中间状态。只加一把“淘汰锁”却不约束所有插入路径，并不能证明唯一性。

### 3.3 找到空闲候选，不等于已经占有候选

扫描某桶时看到 `refcnt == 0`，然后释放该桶锁，记下一个裸指针，再回来改身份，这段间隔内可能发生命中并增加引用。最终重用前，必须在保护该状态的锁下重新确认，或通过明确的保留协议保证别人无法再获得旧身份。

移动槽位时要同时维护：旧桶中不可再查到旧身份、新桶中只能查到一个新身份、引用与内容有效标记符合新身份。新旧桶相同是普通情况；不能对同一把非递归自旋锁获取两次。若需要两个不同桶锁，先约定一致的顺序，不能按“我先遇到哪个桶”随意加锁。

静态 `buf` 数组中的所有槽位也要有明确的初始去向。若把默认零值当作有效身份发布，很容易制造重复 `(0, 0)` 条目。设计中要区分“从未赋予身份的空闲槽”与“已有身份但内容尚未读取的槽”，无须为了这个区别照搬某一种完整实现。

### 3.4 去掉全局 LRU 链后，谁还在改计数？

原始 `brelse` 先释放睡眠锁，再减少引用；引用在这两步之间仍然保护身份。重新设计后也要保留这个承诺，并根据自己的时间戳规则记录最后使用时间。

不要只修改 `bget/brelse`：`bpin` 与 `bunpin` 也改变 `refcnt`。参考源码中的 `log_write` 通过 `bpin` 把待提交块留在缓存，安装日志内容的路径通过 `bunpin` 解除这份保留。它们若继续使用与桶访问无关的旧全局锁，引用计数仍会竞争；若丢掉 pin 的效果，尚需保留的块可能过早被重用。

官方建议用 `ticks` 替代全局 LRU 链。写清楚时间戳何时更新、由哪把锁保护、选择候选时怎样读取。此分支 `clockintr` 在 `tickslock` 下更新 `ticks`；读者若取同一把锁，就要把它加入锁顺序分析并考虑新热点。相同 tick 的多个候选可以制定一致的平局规则，不必每次释放都重排全局链。

**最小冲突对照。** 若采用 `blockno % 13`，块 40 和 53 同落桶 1，40 和 41 分属桶 1、2。把原槽从 40 改为 53 会走“换身份、不换桶”的分支，最容易暴露对同一锁的二次获取；改为 41 才检验迁桶。再让另一核在选定 40 后、真正淘汰前命中它，记录 `(dev, blockno, buf 地址, refcnt, valid)`。观察目标是**引用已增加就不能换身份**，不要通过延时忙等强行在持锁区制造交错。对照[第 14 讲 69:00 的换锁窗口](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4140)和[第 15 讲 45:00 的日志固定](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t2700)。

## 4. 按功能、并发、测量三个阶段推进

| 阶段 | 做什么 | 能说明什么 |
|---|---|---|
| 功能骨架 | 桶结构已建立，暂时保留原本串行化元数据路径的全局锁；必要时 `make CPUS=1 qemu` | 找初始化、链表、引用和回收错误；不能证明多核正确或争用达标 |
| 并发协议 | 移除命中/释放公共全局锁，保留设计所需慢路径锁 | 用交错分析检查唯一性、身份交接和锁顺序，再在多核上验证 |
| 测量与回归 | 在空闲多核宿主机运行两组专用测试、内存大分配与全套 usertests | 查看争用与功能表现，最后以实际分支 `make grade` 验收 |

第一阶段的“保留全局锁”是指原本保护缓存元数据的区间，不是把全局自旋锁延长到 `acquiresleep`、磁盘等待或整个 I/O 过程。

在 xv6 shell 中执行的命令是：

```text
$ kalloctest
$ usertests sbrkmuch
$ bcachetest
$ usertests
```

回到宿主机的实验目录再执行 `make grade`。具体输出与官方通过要求见实验说明；共同提交步骤见[公共资料「实验的共同验收与提交步骤」](#/c/mit-6.s081-2020)。

### 怎样读争用数字？

`lock` 的 `Makefile` 默认给 QEMU **3 个** CPU，`kernel/param.h` 的 `NCPU = 8` 是数组容量上界。单核可排功能错误，正式测量要回到空闲多核宿主机、使用多核客户机，并撤掉高频打印。争用计数不是 CPU 时间，也不是吞吐率。

<form class="rag-reel" id="spin-delta" tabindex="-1" aria-labelledby="spin-delta-title">
<div class="rag-toolbar">
<strong id="spin-delta-title">末尾 tot 达到 1209，kalloctest 还能过吗？</strong>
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
<figure class="diagram" id="spin-delta-full" title="全图 · 测的是差值"><img src="assets/diagrams/spin-delta.svg" width="500" height="363" alt="蓝、绿条只画该窗口的增量，不是累计值。两类锁都算，top 5 是另一个展示，不要再加一次。" /></figure>
<p><strong>测的是差值</strong>蓝、绿条只画该窗口的增量，不是累计值。两类锁都算，top 5 是另一个展示，不要再加一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spin-delta-1" title="1 / 4　起点不是零"><img src="assets/diagrams/spin-delta-1.svg" width="500" height="363" alt="假设测试前 kmem 累计 800，bcache 累计 400。测量起点是 1200；默认只打印测试结束时那一份。" /></figure>
<p><strong>起点不是零</strong>假设测试前 kmem 累计 800，bcache 累计 400。测量起点是 1200；默认只打印测试结束时那一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spin-delta-2" title="2 / 4　看第一类"><img src="assets/diagrams/spin-delta-2.svg" width="500" height="363" alt="窗口内 kmem 总共多了 3 次失败自旋。不要把获取调用数当成失败数，也不能到这里就停止计算。" /></figure>
<p><strong>看第一类</strong>窗口内 kmem 总共多了 3 次失败自旋。不要把获取调用数当成失败数，也不能到这里就停止计算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spin-delta-3" title="3 / 4　再看第二类"><img src="assets/diagrams/spin-delta-3.svg" width="500" height="363" alt="同一窗口 bcache 多 6 次，得到 1209。差值 9 满足分配器 test1 的条件。" /></figure>
<p><strong>再看第二类</strong>同一窗口 bcache 多 6 次，得到 1209。差值 9 满足分配器 test1 的条件。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spin-delta-4" title="4 / 4　只差一次"><img src="assets/diagrams/spin-delta-4.svg" width="500" height="363" alt="把 bcache 增量改成 7，差值就等于 10。严格小于与小于等于在这里会给出相反结论。" /></figure>
<p><strong>只差一次</strong>把 bcache 增量改成 7，差值就等于 10。严格小于与小于等于在这里会给出相反结论。</p>
</div>
</div>
</form>

1. `kernel/spinlock.c:acquire` 每进入一次给 `n` 加一；每次 `__sync_lock_test_and_set` 失败给 `nts` 加一。一次获取可以失败很多次。输出的 `#acquire()` 是前者，`#fetch-and-add` 是后者，不是按名字猜硬件指令。
2. `statslock` 统计名字以 `kmem` 或 `bcache` 开头的锁，`tot` 是它们的 `nts` 之和。`top 5` 中的 `proc`、`virtio_disk` 即使很高也不另加。别通过改名逃出统计；`initlock` 保存的是名称指针而非副本，动态拼名要保证存储长期有效。这里的 `kernel/sprintf.c:snprintf` 返回写入长度，**不自动补终止零**；别假定和宿主 libc 完全相同。
3. `kernel/stats.c:statsread` 把文本交给读取 `statistics` 设备的程序；`user/statistics.c` 返回字节数。两份测试各自的 `ntas` 找 `=` 后的整数。`m = ntas(0)` 留下基线但不打印，`n = ntas(1)` 打印末次快照。若要解释边界失败，可临时在测量结束后同时观察局部量 `m`、`n`，而不是把第二次运行的末行当成第一次的起点。

### 哪些错误会漏过测试？

| 程序及阶段 | 2020 分支实际做的工作 | 判断和局限 |
|---|---|---|
| `kalloctest test1` | 父进程创建 2 个子进程，各做 100000 轮增一页、写入、减一页；父进程等待 | 比较 `n − m < 10`，不是末值小于 10。两类锁的增量都计入 |
| `kalloctest test2` | `countfree` 每次扩 4096 字节并写页尾，直到失败后缩回；先取基线，再重复 50 次 | 128 MiB 对应 32768 页；基线比总页数少 **超过** 1000 才因容量失败，后续必须逐次等于基线。示例 32499 不是固定指标 |
| `bcachetest test0` | 先在三个目录各建 10 块的 `F` 再采样；3 个子进程各按 1 字节读完整个文件 | 共 $3\times10\times1024=30720$ 次数据读，不是这么多次磁盘 I/O。要求 `n − m < 500`；即使缓存只增 498，分配器增 2 也会失败 |
| `bcachetest test1` | 两子进程各读 100 遍：`B0` 每遍 100 块，`B1` 每遍 1 块，之后删除 | `NBUF = 30`，大文件迫使替换。`readfile(file, 1, BSIZE)` 的 1 是循环上界，一次仍读整块。这里没有第二条争用阈值 |

特别注意 `bcachetest` 的父进程用 `wait(0)`，没有逐个核验退出状态，读取函数也未逐字节比对文件内容。出现 `read … failed` 不能因为后面还有 `test1 OK` 就认定正确。自查可令两个文件内容明显不同，交错读回并比较内容，而不是只看读了几次。`usertests sbrkmuch` 和全套 `usertests` 仍要单独检查。

`grade-lab-lock` 给 `kalloctest` 的两个阶段、`usertests sbrkmuch`、`bcachetest` 的两个阶段各 10 分，全套 `usertests` 19 分，`time.txt` 1 分。它匹配的是相应的成功行；四批 QEMU 调用的超时参数依次是 200、90、90、300 秒。脚本没有用墙钟耗时代替失败自旋次数。

## 5. 常见故障按不变量排查

| 现象 | 优先检查 |
|---|---|
| 空闲页数下降、`sbrkmuch` 失败 | 是否只查本核就返回失败；偷取是否漏链段、重复分配；填充是否覆盖已发布的 `next` |
| `panic("acquire")` 或无输出地卡住 | 同桶锁是否重复获取；偷取双方是否互等；桶锁、慢路径锁的顺序是否反转 |
| 多核才错、单核正常 | CPU 编号是否跨开中断使用；命中加引用与改身份是否处于同一保护协议 |
| 同一块出现多个槽 | 未命中后二次查找是否缺失；是否把 `valid == 0` 当作身份不存在 |
| `test0` 通过、`test1/usertests` 失败 | 候选淘汰前是否失效；`bpin/bunpin` 是否同步；新旧桶相同是否正确处理 |
| 程序正确但争用仍高 | 命中或释放是否仍取全局锁；哈希分布是否碰撞；是否过频偷取 |
| 调度相关 panic | 是否持桶自旋锁进入睡眠锁或 I/O 等待；`push_off/pop_off` 是否配对 |

先修复能解释症状的不变量，再调整桶数或偷取批量；否则一次较低的计数很可能只是没有触发错误的运行。

## 自测：用一个交错检验理解

<details><summary>测前是 4，测后是 10；分配器 test1 要求小于 10，是否超标？</summary>

没有。差值为 6；若测前是 0、测后仍为 10，才会正好落在失败边界。只知道末行无法判定。

</details>

<details><summary>一个缓冲 refcnt 从 1 经 bpin 变成 2，原调用者 brelse 后，还能换身份吗？</summary>

不能。引用仍有 1，来源是日志 pin。只有正常安装日志等路径解除那份保留、其他使用者也放下引用后，才可能成为可淘汰候选。

</details>

<details><summary>本核链表只由本核释放页，为什么仍要加锁？</summary>

其他核可能偷取该链表；“通常本地访问”不等于“只有本核能访问”。关闭本核中断也不阻止远端执行者。

</details>

<details><summary>缓冲区睡眠锁未被持有，为什么不能直接淘汰？</summary>

可能已经有调用者增加引用、正在等待取得睡眠锁，也可能存在日志 pin。重用判据必须遵守引用与身份协议，不能只看当前睡眠锁是否空闲。

</details>

<details><summary>已串行化淘汰，为什么还要在慢路径中重新查目标块？</summary>

首次查找未命中之后，到拿到慢路径锁之前，另一个请求者可能已经建立目标映射。不重新确认就会再建一个副本。

</details>

<details><summary>把引用计数增减换成原子指令，就能完成无锁挑战吗？</summary>

不能。读到身份、取得有效引用、确认身份未被替换是一组关联步骤，还涉及发布顺序与槽位重用。官方选做要求思考正确性证明，不是只替换单个加减法。

</details>

## 来源、版本与许可

- MIT 6.S081 课程团队，[2020 Lab: locks](https://pdos.csail.mit.edu/6.S081/2020/labs/lock.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。本页三组动画、交错与计数算例为编者自拟，完整原题中译在[实验说明](#/c/mit-6.s081-2020/lab/lock?v=zh)。
- MIT `git://g.csail.mit.edu/xv6-labs-2020`，`lock` 分支 `a4eaf20da42a8777be05502dc342633ec97c3029`（2020-10-23，MIT 许可）。统计与验收：`kernel/{spinlock,stats,sprintf}.c`、`user/{statistics,kalloctest,bcachetest}.c`、`grade-lab-lock`。机制：`kernel/{kalloc,bio}.c`、`proc.c:cpuid`、`log.c:log_write/install_trans`、`trap.c:clockintr`、`param.h`、`memlayout.h` 和 `Makefile`。不是共享教材快照或课堂解答树。
- 机制另见 Cox、Kaashoek、Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf) §3.5、第 6 章与 §8.1–8.3。这里静态对照源码，未运行 xv6、QEMU、GDB、实验测试、性能测量或提交。
