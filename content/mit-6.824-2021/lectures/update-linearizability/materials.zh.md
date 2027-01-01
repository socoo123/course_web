---
source: Maurice P. Herlihy、Jeannette M. Wing，Linearizability A Correctness Condition for Concurrent Objects，ACM TOPLAS 12(3)，1990，pp.463–492；本页读至 §3.1 末
license: 论文未核实明确允许公开全文中译的授权；本页为自主精读与形式定义解释，不复制全文或原图。
status: 已读取 PDF 第 1–9 页（印刷页 463–471），覆盖 §1、§2 与 §3.1；图 1、图 2 与 §2.2 定义另对照 PDF 页面。不延伸到 §3.2 及以后。
---

# 论文精读：并发对象的形式契约

空队列上，A 发出 `Enq(x)`，B 调用 `Deq` 并拿到 x。记录到此截断，找不到 A 的返回。**删掉没答复的调用，B 就像偷到了一件不存在的东西。** 保留它，又凭什么把一个没答复的操作排到 B 前面？读到第 469 页时，先找出定义中哪一步允许这样做。

## 1. 阅读地图与论文真正要解决的问题

论文不是在提出某个数据库产品，而是在问：**怎样把顺序对象的规格，推广到多个进程并发调用的场景？**

| 原文位置 | 核心问题 | 本页位置 |
|---|---|---|
| §1，pp.463–467 | 哪些并发行为应当被视为同一个对象的合理行为？ | §2 |
| §2.1，pp.467–468 | 如何精确记录调用、返回和未完成操作？ | §3 |
| §2.2–§2.3，pp.468–470 | 用什么条件把历史变成合法顺序？ | §4 |
| §3.1，pp.470–471 | 分别正确的对象能否组合成正确系统？ | §5 |

这里的对象不只包括网络 KV，也包括队列、寄存器等共享对象。类型给出合法值与允许的操作；客户端只能经操作接口观察和改变它。对象模型使我们能把实现内部的线程交错藏起来，只对外部可见行为作判断。

直观的调用区间、实时顺序与 KV 小例子见[课程笔记 §1–§4](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)。本页进一步解释原文的形式构造与证明目的。

## 2. §1：必须连同对象语义一起判断

### 2.1 FIFO 队列的四种行为

原文图 1 使用入队 Enq 和出队 Deq；判断不仅取决于事件先后，还取决于 FIFO 规格。

- **H1 可以接受**：x、y 的入队重叠，之后先出 x、再出 y。可以把入队顺序解释为 x 在 y 前。两次入队谁先返回并不能单独否定这一解释。末尾还有尚未完成的 z 入队，表示观察到的可能只是长期执行的一个前缀。
- **H2 不可接受**：x 的入队已经完成，y 的入队才开始；在 x 尚未出队时，却先取出 y。实时先后和 FIFO 共同排除了这种结果。
- **H3 可以接受**：x 的入队还没返回，另一个进程已经取出了 x。操作可以先产生效果，再稍后返回；返回消息延迟不意味着效果必须延迟。
- **H4 不可接受**：y 只入队一次，却被两次出队取走。无论怎样安排重叠操作，都不能凭空多出一个 y。

这些结论若把对象改成栈，就要重新分析。线性一致性不是某种脱离数据类型的“排序术”，而是把并发行为与**给定顺序规格**联系起来。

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
</style>

<form class="rag-reel" id="fifo-head" tabindex="-1" aria-labelledby="fifo-head-title">
<div class="rag-toolbar">
<strong id="fifo-head-title">H₂ 里出队与第二次入队重叠，能不能救它？</strong>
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
<figure class="diagram" id="fifo-head-full" title="全图 · 把最有利的顺序也试完"><img src="assets/diagrams/fifo-head.svg" width="456" height="406" alt="初始为空，先入 x 再入 y，队首始终为 x。" /></figure>
<p><strong>把最有利的顺序也试完</strong>先让 y 赶在出队前入队，它仍在 x 后面。若反过来先出队，队里更是只有 x。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fifo-head-1" title="1 / 3　固定 x 的位置"><img src="assets/diagrams/fifo-head-1.svg" width="456" height="406" alt="x 独占队首。" /></figure>
<p><strong>固定 x 的位置</strong>在 H₂ 中，x 的入队返回早于 y 的入队调用，也早于出队调用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fifo-head-2" title="2 / 3　提前放入 y"><img src="assets/diagrams/fifo-head-2.svg" width="456" height="406" alt="队首为 x，队尾为 y。" /></figure>
<p><strong>提前放入 y</strong>先试让 y 排在出队前，队尾增加 y，队首没有动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fifo-head-3" title="3 / 3　按顺序规格出队"><img src="assets/diagrams/fifo-head-3.svg" width="456" height="406" alt="出队给出 x，剩下 y，排除论文中的错误返回。" /></figure>
<p><strong>按顺序规格出队</strong>取出 x 后才轮得到 y；另一种先出队再入 y 的排列也只能先取 x。</p>
</div>
</div>
</form>

这里把原文[图 1（PDF 3）](https://pdos.csail.mit.edu/6.824/papers/p463-herlihy.pdf#page=3)的事件改画成队列状态，箭头只表示操作效果。H₄ 还可用守恒直接排除：从空开始，`剩余 y 数 = 入队 y 数 − 返回 y 的出队数 = 1 − 2 = −1`，这是队列不可能达到的状态。

### 2.2 寄存器里的读也会限制顺序

原文图 2 先写 0，然后 B 发起一个很长的写 1。A 在其间读到 1；A 的读结束后，C 写 0；最后 B 读取。

虽然 B 的写 1 与 C 的写 0 重叠，A 已读到 1 这个事实迫使写 1 排在 A 的读之前；A 的读又严格先于 C 的写 0。因此最后 B 应读到 0。若它读回 1，就不能用“两个写并发，所以顺序随便选”来开脱。

论文借此说明：必须把**整个历史**的读写结果一起考虑。读不是被动附属品，它能揭示某个写已经发生，从而限制未来可接受的行为。

## 3. §2.1：历史、投影与 pending

### 3.1 历史是事件序列

形式上，历史 H 是一个有限的调用事件与返回事件序列。调用带对象、操作、参数和进程标识；返回带终止条件、结果和进程标识。

在论文的模型中，每个进程是顺序的：一次调用后先等它返回，再发下一次。一个真实客户端若有多个并发调用，可以将这些独立执行流视作不同的模型进程，而不是强行把它们塞进一条顺序进程历史。

“well-formed” 表示按进程查看时，每条进程历史都符合这样的调用／返回规律。不代表所有进程之间已经顺序化。

### 3.2 两种投影，各回答一个问题

- $H|P$：只保留进程 P 的事件，用来描述这个调用者看到的事情。
- $H|x$：只保留对象 x 的事件，用来局部分析某个对象。

两个历史等价，是指对每个进程投影后相同。不是只要求最终内存相同；每个进程的调用、结果与自身顺序都必须保留。

例如队列多出一次重复出队，即使后续操作碰巧使最终队列看起来一样，也不能据此宣布等价。调用者已经观察到不合法结果。

### 3.3 没返回的调用不能一概当成没执行

pending invocation 是在当前历史前缀中找不到匹配返回的调用。`complete(H)` 则去掉这些不完整操作，只保留调用与返回配对的部分。

但定义不会直接要求 `complete(H)` 能解释全部现象，因为 pending 调用可能已经产生效果。例如 x 的 Enq 尚未返回，另一个进程的 Deq 却已经返回 x；若直接丢弃 Enq，就会误判为凭空出队。

因此，后面的定义允许**先给某些 pending 调用补上返回，再取 complete**。剩余未补全的调用可当作在当前解释中尚未生效。

<form class="rag-reel" id="pending-queue" tabindex="-1" aria-labelledby="pending-queue-title">
<div class="rag-toolbar">
<strong id="pending-queue-title">H₃：先 complete，还是先扩展历史？</strong>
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
<figure class="diagram" id="pending-queue-full" title="全图 · 先扩展，后取完整部分"><img src="assets/diagrams/pending-queue.svg" width="456" height="406" alt="原三件事之后追加 A 的入队成功，得顺序 A 入 x 再 B 取 x。" /></figure>
<p><strong>先扩展，后取完整部分</strong>原历史只记录到 B 得到 x。把 A 的成功返回补在末尾，完整部分就能按 A 入、B 出解释。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pending-queue-1" title="1 / 4　按进程配对"><img src="assets/diagrams/pending-queue-1.svg" width="456" height="406" alt="A 调入队，B 调出队并返回 x。" /></figure>
<p><strong>按进程配对</strong>B 的调用已有返回，A 只有一次调用。A 和 B 不是同一个进程。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pending-queue-2" title="2 / 4　先删会怎样？"><img src="assets/diagrams/pending-queue-2.svg" width="456" height="406" alt="划掉 A 后缺少 x 的来源。" /></figure>
<p><strong>先删会怎样？</strong>只保留 B，空队列不能产生这个返回。这只否掉一种解释，尚未否掉 H₃。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pending-queue-3" title="3 / 4　在末尾补一个返回"><img src="assets/diagrams/pending-queue-3.svg" width="456" height="406" alt="A 的配对横跨 B 的调用与返回。" /></figure>
<p><strong>在末尾补一个返回</strong>添加的是 A 原有调用的成功结果。没有把它挪进 B 之前，更没有发明第三个进程。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pending-queue-4" title="4 / 4　再造顺序历史 S"><img src="assets/diagrams/pending-queue-4.svg" width="456" height="406" alt="补全后的区间重叠，可以给出合法的 FIFO 顺序。" /></figure>
<p><strong>再造顺序历史 S</strong>在 S 中 A 的操作整体排在 B 前，两个进程自己的调用和返回均不变。</p>
</div>
</div>
</form>

### 3.4 顺序规格描述每一步

顺序历史中，一个操作的调用和返回挨在一起，不与别的操作交错。对象的顺序规格是一组合法的顺序历史，并对前缀封闭：若完整行为合法，它已经发生的前缀也应是可解释的。

对 FIFO，入队把元素加到队尾，非空队列出队取走队首。原文把空队列上的 Deq 留为未定义的部分操作；这与某些实际 API 返回“空”错误是不同规格，不能混用。

## 4. §2.2–§2.3：两个条件缺一不可

原文先定义实时偏序：

$$
e_0 <_H e_1
\iff
\operatorname{res}(e_0)\prec_H\operatorname{inv}(e_1).
$$

$\prec_H$ 表示事件在历史 $H$ 中先出现。只有当 $e_0$ 的返回早于 $e_1$ 的调用，才有 $e_0<_H e_1$。两个操作若在这个关系中不可比较，就称为并发。它只强制不重叠操作的先后，不是按所有调用的时间戳排序。

历史 H 可线性化，当且仅当可以在末尾追加零个或多个返回事件，得到 H′，使得存在一个合法的顺序历史 S，满足：

1. **L1：** `complete(H′)` 与 S 等价。
2. **L2：** $<_H\ \subseteq\ <_S$。

L1 保留进程可见的操作与结果，并要求符合顺序规格；L2 保留原来已经存在的实时先后。

对照[定义（PDF 7）](https://pdos.csail.mit.edu/6.824/papers/p463-herlihy.pdf#page=7)：这里按 1990 年正文记号写 $<_H$。原文先把操作定义成配对的调用与返回。处理未决调用时要特别区分原前缀和补全后的事件；实际摆点仍让保留下来的操作在各自调用之后生效。H₃ 的见证没有这项歧义，因为 A 一开始就已调用。

若只保留 L1，可能为了让返回值“说得通”而把已经完成的写排到很晚，忽略实时顺序。若只保留 L2，却不检查合法性，则可能把重复出队等错误照样排成一个顺序。

H′ 允许补全，不允许任意创造新调用或修改已观察到的返回值。对 pending Enq(x) 与已完成 Deq→x，可以补一个成功入队返回，并将它线性化在出队之前；对已完成却错误的出队，不能通过删掉它来修复。

可能存在多种 H′，同一个 H′ 也可能有多种 S。证明可线性化只需展示一种；证明对象实现可线性化，则必须覆盖它可能产生的全部历史，而非只为一次测试找到顺序。

**Lab 2 的区别：** ErrMaybe 已经是实际返回值，并不是 pending。怎样在顺序规格中容纳它，见课程笔记 §6；不要把论文允许补全 pending 的规则当成“所有错误都能删掉”。

## 5. §3.1：局部性为什么重要

定理 1 说：

$$
H\text{ 可线性化}
\quad\Longleftrightarrow\quad
\forall x,\ H|x\text{ 可线性化}.
$$

从整体到局部容易理解：整体已有一个合法顺序，投影到某个对象，仍然合法。

反方向才是重要部分：每个对象各自找到合法顺序，这些顺序是否可能与跨对象实时关系冲突？论文证明可以把它们组合起来。

先拼一张没有未决操作的自拟历史。A 写 x `[1,2]`；B 写 y `[3,7]`；C 读 y `[4,5]→1`；D 读 x `[6,8]→1`。四个字母表示操作。B、C 虽重叠，C 的值仍要求 B 先。A 还严格早于 C；图中省略可传递推出的边。

<form class="rag-reel" id="local-merge" tabindex="-1" aria-labelledby="local-merge-title">
<div class="rag-toolbar">
<strong id="local-merge-title">两个对象各自合法，合起来怎么排？</strong>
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
<figure class="diagram" id="local-merge-full" title="全图 · 找一个共同扩展"><img src="assets/diagrams/local-merge.svg" width="456" height="406" alt="x 上 A 在 D 前，y 上 B 在 C 前，跨对象 A 到 B、C 到 D。" /></figure>
<p><strong>找一个共同扩展</strong>读值固定每一行，跨行边由已经结束的操作给出。拿到一个全序后，再按对象投影回去核对。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="local-merge-1" title="1 / 4　先看 x"><img src="assets/diagrams/local-merge-1.svg" width="456" height="406" alt="蓝色横边 A 到 D。" /></figure>
<p><strong>先看 x</strong>初值 0，D 读 1。A 写 x，排在 D 前。暂不比较 B、C。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="local-merge-2" title="2 / 4　再看 y"><img src="assets/diagrams/local-merge-2.svg" width="456" height="406" alt="紫色横边 B 到 C。" /></figure>
<p><strong>再看 y</strong>B 写 y，C 得 1，不能按两者的返回时间把 C 放到 B 前面。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="local-merge-3" title="3 / 4　加入实时边"><img src="assets/diagrams/local-merge-3.svg" width="456" height="406" alt="左列由上到下，右列由下到上，构成跨行约束。" /></figure>
<p><strong>加入实时边</strong>2 早于 3，5 早于 6，所以 A 在 B 前、C 在 D 前。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="local-merge-4" title="4 / 4　检查合并结果"><img src="assets/diagrams/local-merge-4.svg" width="456" height="406" alt="底部展开 A、B、C、D 的合法全序。" /></figure>
<p><strong>检查合并结果</strong>取点 1.5、3.5、4.5、6.5。投影到 x 只见 A、D，到 y 只见 B、C。</p>
</div>
</div>
</form>

### 5.1 证明的骨架

1. 对每个对象选择一份局部线性化，以及为 pending 调用补出的返回。
2. 将这些补出的返回加入总历史。
3. 汇合所有对象内部选定的顺序，再加上原历史的实时先后关系，取传递闭包。
4. 证明这个关系没有环；如此即可扩展为全序 S。
5. S 在每个对象上的投影符合其规格，也保留实时关系，所以满足 L1、L2。

“没有环”不是想当然。论文用最短环反证：若环只含一个对象，就与该对象已经可线性化矛盾；若跨多个对象，跨对象边只能来自实时先后。利用返回先于调用及时间传递性，可以压缩出更短的环，仍然矛盾。

把[第 471 页（PDF 9）](https://pdos.csail.mit.edu/6.824/papers/p463-herlihy.pdf#page=9)里最难的一步拆开。设最短环从 x 上的 $e_1$ 走到另一对象的 $e_2$。如果第一次回到 x 的是 $e_i$，那么进出 x 的两条边都来自实时关系。若 $e_{i-1}$ 在 $e_2$ 调用前就结束了，从 $e_2$ 到 $e_{i-1}$ 又可直接回到 $e_2$，已是更短的环。否则有

$$
\operatorname{res}(e_1)<\operatorname{inv}(e_2)<\operatorname{res}(e_{i-1})<\operatorname{inv}(e_i).
$$

这就能从 $e_1$ 直接跨到 $e_i$，又缩短了环。如果一路都没再碰到 x，回到 $e_1$ 的最后一条边也是实时边；把它和开头的实时边合并，照样能跳过 $e_1$。两条相反的实时边本身不可能构成二元环。这就是“最短”一词实际做的工作。

因此不需要为互不相关的对象引入一个全局调度器，才能获得线性一致性。这让对象实现、验证和执行具备模块化空间。

### 5.2 能组合对象，不等于组合出事务

假设每个键都是独立对象，只提供单键操作，可以分别检查它们的历史。这正是许多 KV 检查器按键切分问题的理论背景。

但如果应用想让“从 A 扣钱”和“给 B 加钱”成为不可分割的一次转账，这两个单键操作之间仍可能被其他操作插入。定理没有将它们变成一个新的原子操作。

若 API 包含跨键原子操作，就必须把这个操作的规格和对象边界建模进去，不能继续机械地拆成各键互不相关的历史。

## 6. 阅读后的检查题

### H′ 为什么只能补返回，不能补任意写入调用？

<details><summary>展开答案</summary>

它解释的是已经发生的调用可能已经生效，只是返回还没出现在观察前缀中。补一个根本没有被调用的写，会凭空改变程序行为，不再是对 H 的解释。

</details>

### 每个键都可线性化，是否意味着系统只允许一个全局锁？

<details><summary>展开答案</summary>

恰好相反，局部性允许不同对象独立实现。一个全局锁可以是简单实现，但不是定义或定理要求；每个对象仍须满足自身的合法顺序与实时约束。

</details>

### 论文提到 nonblocking，是否意味着你的服务无需等待网络？

<details><summary>展开答案</summary>

不能这样推论。本页精读到 §3.1 为止；摘要中的性质不是对任意实现进度的承诺。实现仍可能阻塞、死锁或受网络故障影响，不应把正确性条件等同于 lock-free、wait-free 或高可用实现。

</details>

<details>
<summary>H₁ 尾部的 Enq(z) 能不能不补？若随后完整出队返回 z 呢？</summary>

第一种能。前两个值已经按 x、y 取尽，没有人观察到 z。第二种若没有别的 z 来源就必须补，否则没法解释出队；这时与[H₃ 的 x](#/c/mit-6.824-2021/lec/update-linearizability?v=materials&section=pending-queue)相同。

</details>

<details>
<summary>两个余额分别读出 80 和 100，为什么单键局部性不能替你验证一次原子总额查询？</summary>

若原来各有 100，转账 20 可在扣款后、加款前暴露这对结果。但若规格中转账和总额查询都是原子操作，总额始终是 200，返回 180 就无解。把一次调用拆作两个键，已换了要验证的对象。

</details>

## 引用与来源

- Maurice P. Herlihy、Jeannette M. Wing，*Linearizability: A Correctness Condition for Concurrent Objects*，ACM Transactions on Programming Languages and Systems，12(3)，July 1990，463–492。[课程登记 PDF](https://pdos.csail.mit.edu/6.824/papers/p463-herlihy.pdf)。本页范围 §1–§3.1，PDF 第 1–9 页／印刷页 463–471。
- 本地快照 `sources/update-2026-p463-herlihy.pdf`；第 3、4 页图 1／图 2 与第 7 页正式定义另对照图像，尤其确认 $<_H\subseteq<_S$，避免文本抽取的符号错位。局部性证明按正文读取。
- 原论文带 ACM 版权与复制说明，未核实允许在公开课程站发布全文中文翻译；本页只做独立组织的解释、公式说明和小量术语引用，不复制图版。§3.2–§6 的实现证明和后续比较不在本页精读范围内。
- 2026 L8 讲义与 FAQ 的应用导向内容集中在课程笔记；本条无官方登记视频，所以不生成中文课堂译稿。
