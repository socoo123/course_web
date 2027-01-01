---
source: LEC17 英文自动字幕与已查看课堂帧；Appel与Li 1991论文；官方l-uservm与示例源码
status: 对照 sqrts 与 Baker 课堂例子，区分读屏观察、源码推演和论文主张，未重跑示例。
license: 自主中文学习笔记；各来源授权单独记录于页底与manifest
---

# 第 17 讲 · 一条没读到数据的 load，能让程序少做多少事？

**连续读取平方根表的五个下标 `510、511、512、513、511`，程序要算五个平方根吗？** 假设表首地址按 4096 字节对齐，每个 `double` 占 8 字节，最初一页也没填，每次出错补一整页，只留最近那一页。先在每两个下标之间画一条线：跨过哪条线时，你得叫来操作系统？

本讲从这次访问追到垃圾回收。第一次，页面里缺的是数；第二次，页面里**已有字节，却还不能让程序读**。两者都依靠同一条规则：在内容可用之前拦住访问，准备好之后再让原操作完成。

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

## 1. 三个层次：意图、当前状态、控制流

先分清三个容易混淆的概念：VMA 是内核维护的虚拟内存区域；PTE 是描述页面翻译与权限的页表项；TLB 是处理器缓存的翻译。它们各自能回答的问题不同。

| 层次 | 回答的问题 | 本讲对应物 |
|---|---|---|
| 映射意图 | 这段地址应当是什么、允许做什么？ | VMA：范围、权限、文件或匿名对象、偏移 |
| 当前硬件状态 | 这次访问现在能否完成？ | 页表、PTE与TLB |
| 恢复策略 | 访问失败后如何让它可以继续？ | 内核VM处理，或向用户handler递交事件 |

缺少有效PTE，不等于地址非法。它可能是尚未分配的匿名页、尚未读取的文件页，也可能是应用故意保护的数据。VMA和相关软件状态决定“为什么缺”。

用户级处理也不等于用户直接编辑任意页表。典型路径是：**访存失败 → 内核判断 → 用户handler → 映射/改权限系统调用 → 恢复原访存。** handler仍以用户权限运行。[21:00–24:00：VMA 与页表的分工](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t1260) · [24:00–30:00：控制流与隔离问答](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t1440)。

<form class="rag-reel" id="fault-return" tabindex="-1" aria-labelledby="fault-return-title">
<div class="rag-toolbar">
<strong id="fault-return-title">到底是谁接住 fault，谁让 load 继续？</strong>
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
<figure class="diagram" id="fault-return-full" title="全图 · 这里只画需要用户处理的一条分支"><img src="assets/diagrams/fault-return.svg" width="480" height="360" alt="假设程序为自己管理的地址装好了处理函数，系统支持恢复该次访问。普通合法缺页往往由内核直接处理，不必发信号。" /></figure>
<p><strong>这里只画需要用户处理的一条分支</strong>假设程序为自己管理的地址装好了处理函数，系统支持恢复该次访问。普通合法缺页往往由内核直接处理，不必发信号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-return-1" title="1 / 4　第一站一定在内核"><img src="assets/diagrams/fault-return-1.svg" width="480" height="360" alt="访问未映射地址或违反权限，硬件进入异常路径。内核保存上下文，查地址范围、后备对象和访问类型。" /></figure>
<p><strong>第一站一定在内核</strong>访问未映射地址或违反权限，硬件进入异常路径。内核保存上下文，查地址范围、后备对象和访问类型。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-return-2" title="2 / 4　交还给用户代码"><img src="assets/diagrams/fault-return-2.svg" width="480" height="360" alt="在此例中内核安排已注册的 SIGSEGV handler 执行。用户只拿到自己这次出错的信息，并未获得改任意页表的权力。" /></figure>
<p><strong>交还给用户代码</strong>在此例中内核安排已注册的 SIGSEGV handler 执行。用户只拿到自己这次出错的信息，并未获得改任意页表的权力。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-return-3" title="3 / 4　补内容或改权限"><img src="assets/diagrams/fault-return-3.svg" width="480" height="360" alt="处理函数只有通过系统调用才能要求更改映射。随后要准备好那次读取所需的字节，并满足权限。" /></figure>
<p><strong>补内容或改权限</strong>处理函数只有通过系统调用才能要求更改映射。随后要准备好那次读取所需的字节，并满足权限。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-return-4" title="4 / 4　恢复，不是跳过"><img src="assets/diagrams/fault-return-4.svg" width="480" height="360" alt="经信号返回路径恢复原现场，继续完成被阻止的访存。若没有改变失败条件，仍会再次陷入。" /></figure>
<p><strong>恢复，不是跳过</strong>经信号返回路径恢复原现场，继续完成被阻止的访存。若没有改变失败条件，仍会再次陷入。</p>
</div>
</div>
</form>

**反例：同样是无有效 PTE，三种答案。** 对一个允许读的文件映射，内核可按偏移取来文件页；对刻意禁止访问的区域，程序也许安装了接管事件的信号处理函数；真正的野指针则不该被自动修成可读。尤其不能把所有 `SIGSEGV` 都当作“正好访问了我的表”。

举个文件映射的算例。设 VMA 覆盖 `[0x4000,0x7000)`，文件起始偏移 `0x2000`，页长 `0x1000`。读地址 `0x5120` 时，需要从文件的 `0x3000` 页起点取数据，页内偏移为 `0x120`，目标字节是 `0x3120`。`0x7000` 不在这个 VMA 里。连续的是虚拟区间，物理页不必相邻，也不必一开始全都存在。

## 2. 五次读取为什么算了 1536 个平方根？

设数组基址为 $B$，元素大小为 $s$，页大小为 $P$。访问下标 $i$ 的地址为 $a=B+is$。出错页起点是：

$$q=\left\lfloor a/P\right\rfloor P.$$

对于课堂页对齐的表布局，这页的首个数组下标为 $(q-B)/s$，可容纳 $P/s$ 个完整元素。handler知道这些下标，就可以直接计算整页，不必从后备文件读入。

<form class="rag-reel" id="sqrt-switch" tabindex="-1" aria-labelledby="sqrt-switch-title">
<div class="rag-toolbar">
<strong id="sqrt-switch-title">五次下标访问，要计算几个平方根？</strong>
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
<figure class="diagram" id="sqrt-switch-full" title="全图 · 跟踪 510、511、512、513、511"><img src="assets/diagrams/sqrt-switch.svg" width="480" height="360" alt="每个大框是一页，小格只示意位置。两页都在地址范围内；处理结束时只保留最近访问的那一页。" /></figure>
<p><strong>跟踪 510、511、512、513、511</strong>每个大框是一页，小格只示意位置。两页都在地址范围内；处理结束时只保留最近访问的那一页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sqrt-switch-1" title="1 / 5　第一次读 510"><img src="assets/diagrams/sqrt-switch-1.svg" width="480" height="360" alt="按地址向下取整，找到 P0 的页首。填满 512 个 double，510 在倒数第二个位置。" /></figure>
<p><strong>第一次读 510</strong>按地址向下取整，找到 P0 的页首。填满 512 个 double，510 在倒数第二个位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sqrt-switch-2" title="2 / 5　再向右一步"><img src="assets/diagrams/sqrt-switch-2.svg" width="480" height="360" alt="511 仍在 P0，直接读。第一次付出的成本也服务了这次访问。" /></figure>
<p><strong>再向右一步</strong>511 仍在 P0，直接读。第一次付出的成本也服务了这次访问。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sqrt-switch-3" title="3 / 5　512 刚好跨页"><img src="assets/diagrams/sqrt-switch-3.svg" width="480" height="360" alt="P1 从下标 512 开始。先映射并填入新页，图中停在释放 P0 之前，两页短暂共存。" /></figure>
<p><strong>512 刚好跨页</strong>P1 从下标 512 开始。先映射并填入新页，图中停在释放 P0 之前，两页短暂共存。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sqrt-switch-4" title="4 / 5　完成替换，再读 513"><img src="assets/diagrams/sqrt-switch-4.svg" width="480" height="360" alt="处理 512 时先释放旧 P0，再返回原程序。紧跟着的 513 命中 P1。" /></figure>
<p><strong>完成替换，再读 513</strong>处理 512 时先释放旧 P0，再返回原程序。紧跟着的 513 命中 P1。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sqrt-switch-5" title="5 / 5　访问刚刚淘汰的 511"><img src="assets/diagrams/sqrt-switch-5.svg" width="480" height="360" alt="还得算整页 P0，再丢 P1。共三次填页、1536 次平方根计算；这里不计测试程序自己算的校验值。" /></figure>
<p><strong>访问刚刚淘汰的 511</strong>还得算整页 P0，再丢 P1。共三次填页、1536 次平方根计算；这里不计测试程序自己算的校验值。</p>
</div>
</div>
</form>

取 `B = 0x400000`。`511 × 8 = 4088 = 0xff8`，所以第 511 项从 `0x400ff8` 占到 `0x400fff`；第 512 项正好位于 `0x401000`。页号序列是 `0, 0, 1, 1, 0`。首次访问缺页，之后换页才缺页，故填页 `1 + 2 = 3` 次，每次算 `4096 / 8 = 512` 项。**如果能保留两页，这个序列只需两次填页；若直接计算五个结果，则只算五次。** 演示在说明接口能做什么，并未证明它比直接求平方根快。

由此得到一条一般设计规则：**如果内容可以可靠重建，淘汰时可以只丢弃，不必写回。** 这与含有不可重建用户修改的匿名内存不同。

但是否划算取决于访问局部性。只保留上一页时，反复访问同页很便宜；在两页之间来回跳就会反复缺页、重算。课堂用一页是为了展示机制，不是推荐缓存策略。

真实运行画面与 lazy allocation 问答见[36:00–42:00](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t2160)。准确的“一页”是handler完成后表中只保留一页；新页建立到旧页释放之间可短暂存在两页，更不包括进程其他内存。

### 代码里的两个时间窗口

1. **探路不等于保留。** 课程托管的 `sqrts.c` 先用 `PROT_NONE` 找一段地址，随即 `munmap` 了整段；不是长期持有一个禁止访问的 VMA。handler 从 `si_addr` 向下对齐，再用 `MAP_FIXED` 把匿名页放过去。若这段地址后来被别的映射占用，定址替换就有风险。该示例也没有在 handler 内先排除表外出错地址，不能直接当作通用处理框架。
2. **已可写不等于已经填好。** handler 先映成可读写再计算平方根。这个顺序适合演示单个执行流恢复；若另有读者，填充期间就可能抢读。用在并发结构时，必须把“服务者可以写”和“其他线程可以读”分开。

[30:00–36:00 先讲表的抽象](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t1800)。脚本里的 `page_base - sqrts` 是 `double *` 之差，已经按元素计数，不能再除一次 8。页面大小由 `sysconf` 查询，4096 是课堂演示与本题的取值。

## 3. 指针已经搬到新地址，为什么还要拦一次读？

应用线程叫 mutator，它还在修改堆。复制式垃圾收集器从根出发，把可达对象从旧空间（from-space）搬进新空间（to-space），旧区剩下的对象不必逐个释放。难处是如何一边搬一边让应用继续运行。

<form class="rag-reel" id="forward-cycle" tabindex="-1" aria-labelledby="forward-cycle-title">
<div class="rag-toolbar">
<strong id="forward-cycle-title">两个对象互相指着，复制会不会永远停不下来？</strong>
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
<figure class="diagram" id="forward-cycle-full" title="全图 · 问题不在环，而在对象身份"><img src="assets/diagrams/forward-cycle.svg" width="480" height="360" alt="蓝线是根，虚线是转发信息。只画一个根，省略页边界；没有从根可达的边通向丙。" /></figure>
<p><strong>问题不在环，而在对象身份</strong>蓝线是根，虚线是转发信息。只画一个根，省略页边界；没有从根可达的边通向丙。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="forward-cycle-1" title="1 / 4　旧的对象图"><img src="assets/diagrams/forward-cycle-1.svg" width="480" height="360" alt="甲指向乙，乙指回甲。只要一直跟随 next 而不保存旧对象的新位置，就会重复工作。" /></figure>
<p><strong>旧的对象图</strong>甲指向乙，乙指回甲。只要一直跟随 next 而不保存旧对象的新位置，就会重复工作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="forward-cycle-2" title="2 / 4　先复制根指向的甲"><img src="assets/diagrams/forward-cycle-2.svg" width="480" height="360" alt="留下甲到甲′ 的转发信息，根改指甲′。复制只搬来字节，所以甲′ 的字段还指向旧乙。" /></figure>
<p><strong>先复制根指向的甲</strong>留下甲到甲′ 的转发信息，根改指甲′。复制只搬来字节，所以甲′ 的字段还指向旧乙。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="forward-cycle-3" title="3 / 4　扫描甲′"><img src="assets/diagrams/forward-cycle-3.svg" width="480" height="360" alt="发现乙还没搬，复制为乙′，修正甲′ 的字段。此刻乙′ 自己的字段仍是旧的。" /></figure>
<p><strong>扫描甲′</strong>发现乙还没搬，复制为乙′，修正甲′ 的字段。此刻乙′ 自己的字段仍是旧的。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="forward-cycle-4" title="4 / 4　扫描乙′"><img src="assets/diagrams/forward-cycle-4.svg" width="480" height="360" alt="旧甲已有转发信息，复用甲′ 即可闭环。待扫描集合为空，丙从来不需要访问，旧区可整片回收。" /></figure>
<p><strong>扫描乙′</strong>旧甲已有转发信息，复用甲′ 即可闭环。待扫描集合为空，丙从来不需要访问，旧区可整片回收。</p>
</div>
</div>
</form>

复制对象至少有两个不同步骤：

1. **复制对象字节并留下转发信息**：旧对象已有唯一的新位置。
2. **扫描新对象内部的指针**：把其中仍指向旧空间的引用改到新对象位置。

只完成第一步，新对象仍可能藏着旧指针。VM方案把这样的**未扫描to-space页**暂时隐藏，直到第二步完成。

![同一物理页的应用与收集器视图](assets/gc-map2.svg)

*编者自绘：仅展示一个未扫描页的两个虚拟别名。两线程共用页表；图中上下两条映射不是两份物理数据。*

<form class="rag-reel" id="gc-publish" tabindex="-1" aria-labelledby="gc-publish-title">
<div class="rag-toolbar">
<strong id="gc-publish-title">保护的是哪一页？谁还有权修它？</strong>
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
<figure class="diagram" id="gc-publish-full" title="全图 · 让两条地址指向同一页"><img src="assets/diagrams/gc-publish.svg" width="480" height="360" alt="M 与 C 是同一进程中两段共享映射的基址。δ 是同一个对象内偏移。下面只展开甲′ 的一个指针字段。" /></figure>
<p><strong>让两条地址指向同一页</strong>M 与 C 是同一进程中两段共享映射的基址。δ 是同一个对象内偏移。下面只展开甲′ 的一个指针字段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gc-publish-1" title="1 / 4　先批量保护"><img src="assets/diagrams/gc-publish-1.svg" width="480" height="360" alt="新空间的应用视图暂时不可访问。甲′ 已经有新地址，但字段里还可能藏着旧乙。" /></figure>
<p><strong>先批量保护</strong>新空间的应用视图暂时不可访问。甲′ 已经有新地址，但字段里还可能藏着旧乙。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gc-publish-2" title="2 / 4　应用想取出 next"><img src="assets/diagrams/gc-publish-2.svg" width="480" height="360" alt="保护在取出字段之前拦住这次读取。内核安排用户处理，处理代码要从收集器的别名进入。" /></figure>
<p><strong>应用想取出 next</strong>保护在取出字段之前拦住这次读取。内核安排用户处理，处理代码要从收集器的别名进入。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gc-publish-3" title="3 / 4　先扫描再发布"><img src="assets/diagrams/gc-publish-3.svg" width="480" height="360" alt="通过 C 入口把目标转发到乙′，同时处理本页其余字段。M 此刻仍然不能读。" /></figure>
<p><strong>先扫描再发布</strong>通过 C 入口把目标转发到乙′，同时处理本页其余字段。M 此刻仍然不能读。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gc-publish-4" title="4 / 4　开放 M 上的这一页"><img src="assets/diagrams/gc-publish-4.svg" width="480" height="360" alt="重试读出的指针是乙′。若乙′ 在另一张尚未扫描的页，访问它的字段时还会遇到下一道保护。" /></figure>
<p><strong>开放 M 上的这一页</strong>重试读出的指针是乙′。若乙′ 在另一张尚未扫描的页，访问它的字段时还会遇到下一道保护。</p>
</div>
</div>
</form>

设应用基址 `M = 0x400000`，收集器基址 `C = 0x700000`，同一字段在对象映射中的偏移 `δ = 0x1020`。`0x401020` 和 `0x701020` 都指向**同一后备对象第二页第 32 个字节偏移**。`mprotect` 只收紧 M 的页面，收集器从 C 视图写，应用拿到的对象指针仍应落在 M 视图。两次映射都用 `MAP_SHARED`，且文件偏移相同，这才是这个例子里 Map2 成立的原因。

正确性可以按一条访问链来检查：

- 应用已持有一个to-space指针，想读取目标对象。
- 若目标页未扫描，访问被阻止，应用尚未取得对象内部的旧指针。
- collector通过可读写别名扫描该页，把字段目标转发到to-space。
- **扫描完成后**开放应用别名；原指令重试，读到的是修正后的字段。
- 字段指向的另一个新对象仍可处于受保护页上，下一次访问再重复处理。

所以扫描一页不要求整个对象图都在一页内。它处理的是这一页中的指针字段，被这些字段引用的目标可以在其他页。[57:00–63:00 讨论扫描范围](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t3420)，[63:00–69:00 解释为何不换页表](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t3780)。

### 三条必须分清的边界

**应用与collector的边界：** 同一进程内的两套地址视图是合作式约定，不是对恶意同进程线程的安全隔离；同页表意味着代码若故意使用collector别名，也能访问它。

**collector与collector的边界：** 页保护拦住普通应用访问，不自动解决多个handler或后台collector同时扫描、分配、转发的竞争。仍需协调扫描归属和元数据。

**一次收集的结束边界：** 未扫描工作集合为空才结束；“这一刻没有发现新对象”不能代替“已有待处理对象也全部处理完”。

<form class="rag-reel" id="scan-debt" tabindex="-1" aria-labelledby="scan-debt-title">
<div class="rag-toolbar">
<strong id="scan-debt-title">没发现新对象，就可以停止吗？</strong>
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
<figure class="diagram" id="scan-debt-full" title="全图 · 跟踪待处理集合"><img src="assets/diagrams/scan-debt.svg" width="480" height="360" alt="这次有两个不同根 A、B，A 没有指针，B 指向 C，C 指回 A。为数清工作量，按对象而不是按页展示。" /></figure>
<p><strong>跟踪待处理集合</strong>这次有两个不同根 A、B，A 没有指针，B 指向 C，C 指回 A。为数清工作量，按对象而不是按页展示。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scan-debt-1" title="1 / 4　先处理根"><img src="assets/diagrams/scan-debt-1.svg" width="480" height="360" alt="A、B 都已被复制，但它们各自的指针字段尚未扫描。当前有两份工作。" /></figure>
<p><strong>先处理根</strong>A、B 都已被复制，但它们各自的指针字段尚未扫描。当前有两份工作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scan-debt-2" title="2 / 4　扫描 A，新增零个"><img src="assets/diagrams/scan-debt-2.svg" width="480" height="360" alt="这一轮没有增长。若把这当作终止条件，就会漏过 B，还会错过 B 指向的 C。" /></figure>
<p><strong>扫描 A，新增零个</strong>这一轮没有增长。若把这当作终止条件，就会漏过 B，还会错过 B 指向的 C。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scan-debt-3" title="3 / 4　扫描 B，新增一个"><img src="assets/diagrams/scan-debt-3.svg" width="480" height="360" alt="B 移出待处理集合，首次发现的 C 加进来。待扫描数没变，但成员已经不同。" /></figure>
<p><strong>扫描 B，新增一个</strong>B 移出待处理集合，首次发现的 C 加进来。待扫描数没变，但成员已经不同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scan-debt-4" title="4 / 4　扫描 C，再次遇见 A"><img src="assets/diagrams/scan-debt-4.svg" width="480" height="360" alt="旧 A 已有转发目标，不新增对象。此时集合确实为空。在并发实现中还须确认没有扫描者手里握着未登记的新工作。" /></figure>
<p><strong>扫描 C，再次遇见 A</strong>旧 A 已有转发目标，不新增对象。此时集合确实为空。在并发实现中还须确认没有扫描者手里握着未登记的新工作。</p>
</div>
</div>
</form>

### 把算法与教学程序分开读

- [45:00–54:00](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t2700)：先看复制与软件读屏障。非 VM 路径的 `readptr` 每次显式调用 `forward`；若旧对象尚未复制，留下唯一转发目标，否则复用它。显式判断不免费，也不能单靠判断避免两线程同时复制同一对象。
- [69:00–75:00](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t4140)：`baker.c` 用一个共享对象容纳两个半区，`SPACESZ = 3 × 4096`，`TOFROM = 2 × SPACESZ = 24576`。两个映射各跨六页，**不是要为堆存两套共十二页的内容**。`flip` 先把新 to-space 的 M 视图设为 `PROT_NONE`，再转发 `root_head` 和 `root_last`。VM 路径 `readptr` 不主动转发，解引用才受页保护检查。
- [75:00–78:00](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t4500)：原则是先扫描、后开放。托管快照的 `handle_sigsegv` 在互斥区执行 `scan(page_base)`，之后才 `mprotect`；`scan` 本身和后台调用它的路径没有同样的逐页开放操作。**不能从抽象算法的“后台扫完即可开放”推定这份玩具实现每次后台扫描都会解保护。**
- **地址校读。** 快照中 `copy` 将收集器视图的 `n` 存入 `o->newaddr`，第一次返回的是 `appaddr(n)`；`forward` 命中已有转发信息时却直接取 `o->newaddr`。这两条返回路径的地址视图不同。按上面的数字，值相差 `0x300000`，即使访问同一批字节也不能在应用侧当作相等的指针。这里说明源码与算法不变量之间的疑点，不是对运行结果的断言。

[81:00–83:15 的终止条件追问](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t4860)针对可达图，而不是要求给旧区每个对象都做一遍访问。演示中的信号函数还包含打印、锁和映射等操作，不能由课堂成功演示推出这些操作在任意异步信号上下文都安全。

## 4. 把高速路径与慢速路径放进同一个账本

以下是编者用于比较实现的简化模型，而非论文实测公式。设普通访问次数为 $M$，每次软件屏障额外成本为 $c$；VM方案触发 $F$ 次异常，每次机制开销为 $t$，一轮批量保护与一致性成本为 $B$。两者共有的有效扫描成本暂不计：

$$C_{software}\approx Mc,\qquad C_{VM}\approx Ft+B.$$

只有当 $Ft+B$ 小于省掉的 $Mc$，并且单次停顿满足要求时，VM路径才有性能优势。这里最重要的量可能是**每页开放后能服务多少次普通访问**，而不是“硬件检查一定比软件快”。

<form class="rag-reel" id="fault-threshold" tabindex="-1" aria-labelledby="fault-threshold-title">
<div class="rag-toolbar">
<strong id="fault-threshold-title">把“缺页很贵”换成一个临界点</strong>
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
<figure class="diagram" id="fault-threshold-full" title="全图 · 只比较额外机制成本"><img src="assets/diagrams/fault-threshold.svg" width="480" height="360" alt="编者设定：5 万次需检查的访问，每次软件检查多 2 周期；VM 批量改权限花 5000 周期，每次异常另花 5000。不是论文数据。" /></figure>
<p><strong>只比较额外机制成本</strong>编者设定：5 万次需检查的访问，每次软件检查多 2 周期；VM 批量改权限花 5000 周期，每次异常另花 5000。不是论文数据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-threshold-1" title="1 / 4　软件路径固定开销"><img src="assets/diagrams/fault-threshold-1.svg" width="480" height="360" alt="逐次检查总计十万周期。两条路径都要做的有效扫描暂时扣除。" /></figure>
<p><strong>软件路径固定开销</strong>逐次检查总计十万周期。两条路径都要做的有效扫描暂时扣除。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-threshold-2" title="2 / 4　访问集中在少数页"><img src="assets/diagrams/fault-threshold-2.svg" width="480" height="360" alt="十次缺页，额外成本 55000 周期。大量正常读取省去了每次的软件检查。" /></figure>
<p><strong>访问集中在少数页</strong>十次缺页，额外成本 55000 周期。大量正常读取省去了每次的软件检查。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-threshold-3" title="3 / 4　19 次打平"><img src="assets/diagrams/fault-threshold-3.svg" width="480" height="360" alt="固定 5000 加上 19 次各 5000，正好十万。" /></figure>
<p><strong>19 次打平</strong>固定 5000 加上 19 次各 5000，正好十万。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-threshold-4" title="4 / 4　再多一次"><img src="assets/diagrams/fault-threshold-4.svg" width="480" height="360" alt="20 次异常使总额升到 105000 周期。即使平均成本低，也要另查一次异常的最长停顿。" /></figure>
<p><strong>再多一次</strong>20 次异常使总额升到 105000 周期。即使平均成本低，也要另查一次异常的最长停顿。</p>
</div>
</div>
</form>

批量保护能减少固定成本，却不能消除所有工作。权限降低必须让旧的宽松TLB项失效；权限提高时旧的严格项通常只会多拦一次，但恢复路径仍要正确处理。

论文用约 500 微秒扫描与约 1200 微秒机制开销讨论停顿上限；若一次停顿必须短于 1 毫秒，减少整轮 fault 次数也救不了这一次。表 1 的组合测量、图 2 的 ADD 归一化与勘误见[论文精读，原文 §4](#/c/mit-6.s081-2020/lec/lec17?v=materials)。它们属于1991年的平台与条件，不是今天机器的性能承诺。

## 5. 接口速记与阅读分工

先分清三种改变。`mmap` 建立一段映射关系，匿名对象与文件对象提供不同的初始内容；`mprotect` 改变已有映射的访问条件，`PROT_NONE` 不等于撤销映射；`munmap` 才移除该区间的映射。文件对象相同也不等于修改总是互见，`MAP_PRIVATE` 的私有更改不能当成两个视图之间的发布机制。
 
[06:00–12:00 六种原语的粒度](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t0360) · [12:00–21:00 Unix 接口组合](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t0720) · [78:00–81:00 从 1991 年的动机回看 2020 年](#/c/mit-6.s081-2020/lec/lec17?v=draft&section=t4680)。论文名字指功能，不承诺系统上有六个同名的系统调用。

| 需求 | 课堂Unix实现线索 | 进一步阅读 |
|---|---|---|
| 访问受保护页时通知应用 | `sigaction` + `SIGSEGV` | 译稿15:00–18:00、24:00–30:00 |
| 单页或多页改权限 | `mprotect` | 译稿06:00–09:00、18:00–21:00 |
| 提供或移除内容 | `mmap` / `munmap` | 译稿12:00–15:00、33:00–42:00 |
| 同页不同权限视图 | 共享对象 + 两次共享映射 | 译稿63:00–66:00、72:00–75:00 |
| 追踪被写过的页 | 原生Dirty，或只读保护后首次写入登记 | 论文 pp.96–97、99 |
| 页面初始内容来自哪里 | 文件、清零、计算、解压、远端等 | 论文 §3 各应用 |

论文的SVM、checkpoint、分代GC、持久化对象、扩展寻址、压缩分页与堆溢出检测，课堂多数仅点名，没有逐项展开；详见[资料页的八类应用](#/c/mit-6.s081-2020/lec/lec17?v=materials)。官方提纲中的500/1200微秒讨论也没有在本次字幕中形成独立课堂评测段，不把它插入视频时间轴。

用 [mmap 实验说明](#/c/mit-6.s081-2020/lab/mmap?v=zh)和[实验指导](#/c/mit-6.s081-2020/lab/mmap?v=guide)检验文件、VMA、缺页和解除映射之间的关系。课堂用 Unix 信号说明用户级策略，不意味着 xv6 这道题要求实现完整信号系统或并发 GC。

## 6. 自测：从错误推断回到不变量

<details><summary>为什么不能在缺页handler里直接return，期待原指令自动成功？</summary>

原访问仍会检查同一映射和权限。如果没有补内容、改权限或采取其他正确恢复措施，它会再次失败。handler被调用不是自动修复。

</details>

<details><summary>把unscanned页先设成可读写，再由collector慢慢扫描，有什么问题？</summary>

其他应用线程可能立即读出未修正的from-space指针，继而访问旧对象。必须先完成扫描，再发布可访问状态；否则不能保证应用只看到安全引用。

</details>

<details><summary>两个mmap调用都成功，是否已经实现Map2？</summary>

不一定。需要指向同一后备对象的相同偏移，并具有共享同一内容的语义。两次独立匿名私有分配通常是两份内存；名字相似不代表物理内容共享。

</details>

<details><summary>VMA覆盖连续地址，是否意味着这些物理页连续、都已经存在？</summary>

都不是。连续的是虚拟地址区间及其映射意图。页可以按需建立，实际物理位置也可分散。

</details>

<details><summary>每页最多一次GC保护异常，是否意味着一个进程一生每页最多一次缺页？</summary>

不是。这个说法针对一轮收集中页面完成扫描后不再因同一读屏障受阻的模型；下轮会重新保护，其他缺页原因也不在这个计数里。并发的实际处理还需正确协调重复请求。

</details>

<details><summary>论文表1里一项结果更快，但mprotect没有刷新TLB，能据此选择它吗？</summary>

不能。旧权限可能仍放行本应拦截的访问，正确性条件已经不同。先确认语义成立，再比较时间。

</details>

<details><summary>普通数组表、压缩页与持久化事务，为什么不能都采用“淘汰时直接丢弃”？</summary>

平方根表可重新计算；压缩页需保留能够恢复原信息的压缩数据；事务中的未提交或已提交修改还涉及持久化与恢复语义。是否能丢，取决于数据来源和生命周期，而非都使用了mmap。

</details>

<details><summary>把访问顺序改成 510、512、511、513、510，一个单页缓存会算多少项？</summary>

页号变为 `0、1、0、1、0`，每次都要填新页，共 `5 × 512 = 2560` 项。访问次数相同，工作集也同样只有两页，次序却足以改变成本。

</details>

<details><summary>首次写脏页登记和并发 checkpoint 都可以先把页改成只读。故障后都只登记页号再放行可以吗？</summary>

不可以。找脏页只需知道哪页可能被改；checkpoint 若尚未复制该页，还必须保存快照边界时的旧内容。写成功后再登记，可能已经找不回旧值。

</details>

## 来源、版本与范围

- **V17**：Frans Kaashoek主讲，[LEC17视频](https://www.youtube.com/watch?v=YNQghIvk0jc)，2020-11-04上传，83:15。时间定位依据英文自动字幕与译稿，未逐句核音，起始讨论缺少此前语境，最后一句ASR不清。视频无已核实的开放许可，采用自主译述与学习讲解。
- **P17**：Appel、Li，[Virtual Memory Primitives for User Programs](https://pdos.csail.mit.edu/6.S081/2020/readings/appel-li.pdf)，1991，印刷页96–107。已逐页阅读，论文©1991 ACM，不套用MIT官网CC；资料页为自主译述。
- **O17 / B17**：[官方提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.txt)与[14页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf)，用于核对。MIT课程网站标示[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。本页图为编者自绘，课堂截图只在中文译稿。
- **C17S / C17B**：[sqrts.c](https://pdos.csail.mit.edu/6.S081/2020/lec/sqrts.c)、[baker.c](https://pdos.csail.mit.edu/6.S081/2020/lec/baker.c)，只读复用共享抓取物。文件无独立许可头，保守仅用于核对与自主解释；Last-Modified为2025年，不声称与录课版本相同。`sqrts.c`快照使用`MAX_SQRTS`但未在文件内定义，本次没有猜补编译参数或声称可以原样独立构建。
- 课堂GC是明确标为toy的示例；没有运行、修复或验收该代码，也没有运行mmap实验。URL、抓取时间、哈希、阅读范围与核对证据见本讲 `sources/manifest.json`、`sources/coverage.json`。
- [2020 官方 mmap 要求](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)。数值访问序列、地址与周期模型为编者算例，不是复测。
