---
source: MIT 6.5840 Spring 2026 L8，Consistency and Linearizability 讲义与 FAQ；Herlihy、Wing (1990) 至 §3.1；2026 Lab 2
license: 本页自主学习讲解；课程讲义按 CC BY 3.0 US 署名，论文不沿用课程网站许可，不作全文翻译。
status: 2026 书面增补。讲义与 FAQ 全文；论文至 §3.1 末。图中区间及数值为自拟例，实验接口仅静态核对。
---

# 线性一致性：两次读都撞上了写，为什么还会读错？

把头像从 0 换成 1，上传请求一直没返回。甲刷新看见新头像，告诉乙；乙这才点刷新，却还是旧头像。**假设全程只有这一次写，两台客户端能不能都说「我读取时你还在上传」？**

先别看服务器日志。只把三个调用的起点、终点和结果抄下来。时间单位任取，数字只表示可区分的事件先后。

| 调用 | 调用时刻 | 返回时刻 | 观察结果 |
|---|---:|---:|---|
| W | 1 | 10 | 把 0 改成 1，成功 |
| R₁ | 2 | 4 | 1 |
| R₂ | 5 | 7 | 0 |

<style>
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

<form class="rag-reel" id="history-window" tabindex="-1" aria-labelledby="history-window-title">
<div class="rag-toolbar">
<strong id="history-window-title">把乙的刷新从 5 提前到 3，会改变判决吗？</strong>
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
<figure class="diagram" id="history-window-full" title="全图 · 只改一个端点"><img src="assets/diagrams/history-window.svg" width="456" height="406" alt="W 跨 1 至 10，两读先后在 2 至 4、5 至 7；第二读不应返回 0。" /></figure>
<p><strong>只改一个端点</strong>原记录中甲先返回、乙后调用。把乙的调用提前到 3，两次读的结果不变，判决却反过来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="history-window-1" title="1 / 3　画出客户端区间"><img src="assets/diagrams/history-window-1.svg" width="456" height="406" alt="两次读之间有实时边，长写覆盖两次读。" /></figure>
<p><strong>画出客户端区间</strong>每条横线从调用延到返回。两次读各自与写重叠，彼此却隔着从 4 到 5 的缝。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="history-window-2" title="2 / 3　先解释读到的 1"><img src="assets/diagrams/history-window-2.svg" width="456" height="406" alt="W 和 R₁ 的两点在 4 前，R₂ 最早只能放在 5。" /></figure>
<p><strong>先解释读到的 1</strong>示意点把写放在甲的读之前。无论怎样平移这两个点，都得排在乙的调用前。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="history-window-3" title="3 / 3　再改乙的调用时刻"><img src="assets/diagrams/history-window-3.svg" width="456" height="406" alt="乙改在 3 至 7；三点从左至右分别为 R₂、W、R₁。" /></figure>
<p><strong>再改乙的调用时刻</strong>乙先取旧值，写生效，甲再取新值。乙虽最后收到结果，取值却可以最早。</p>
</div>
</div>
</form>

## 1. 先约定「最新」是什么意思

这里把头像看作一个普通读写寄存器 x，初值 0。`Write(x,v)` 无条件替换，`Read(x)` 返回当前值；网络缓存和副本都藏在接口后面。若串行调用写 1、写 2、读，读必须得到 2。若重叠，不能照抄调用先后。

一致性模型就是对**客户端能观察到的行为**作约定。线性一致性（linearizability，也称可线性化性）要求：每个操作看起来像在调用与返回之间的某一瞬间生效，所有操作在这些瞬间形成的顺序，符合对象的顺序规格。

它不是“用了 Raft”的别称，也不是“加了锁”的别称。先有规格，再选择实现；不同实现都可以满足它，同一个机制用错也可能违反它。

## 2. 历史记录的是调用与返回

一个操作至少需要这些信息：客户端、对象、操作及参数、调用事件、返回事件和返回结果。

例如 `R=[2,8]→1` 表示读取在时刻 2 调用、时刻 8 返回，结果是 1。时间区间包含网络等待与内部处理，不只是服务器执行 handler 的那一小段。

若 A **已经返回**，B 才**开始调用**，记为 $A\prec_H B$，这是必须保留的实时先后关系。若区间重叠，两者是并发操作，单凭开始时间或返回时间不能决定最终顺序。

“并发”不要求同一个纳秒都在 CPU 上执行。A 等网络期间 B 完成了一个请求，仍属于操作区间重叠。

图上的点是一种**解释**。例如第一张图最后一步，读 0 在 3.2，写 1 在 3.5，读 1 在 3.8，三个点分别落在 `[3,7]`、`[1,10]`、`[2,4]` 内。由左向右模拟，状态是 `0 → 0 → 1 → 1`，两次返回都对。点不必是日志里确实记下的瞬间。

对照 [2021 第 9 讲：连续读怎样先新后旧](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t1200)。这里按 2026 L8 的线性一致性规格审查；别把这个规格自动套在提供较弱本地读保证的服务上。

实现不必给每个请求附带一个全球同步时钟。这里的时间用于表达外部约束；判断与证明可以利用事件关系，而不是依赖各机器墙钟完全一致。

## 3. 用四个小历史练习判断

### 例一：先调用，不一定先线性化

设 W 写 1，区间 `[1,6]`；R 读 x，区间 `[2,4]`。两者重叠：

- R 返回 0：可以排 `R → W`。
- R 返回 1：可以排 `W → R`。
- R 返回 9：没有任何写入能解释 9，不合法。

W 先开始，不强制它先生效。R 先返回，也不强制它先生效。关键是能否在区间内部选择点，并同时满足顺序规格。

### 例二：写已经完成，就不能再读旧值

W 写 1，区间 `[1,3]`；R 区间 `[4,5]`，却返回 0。实时关系强制 `W → R`，顺序规格又要求它返回 1，因此无法线性化。

读者是否“知道有人写过”不重要。落后副本返回旧值，也不能用“我还没同步到”解释为合法。

### 例三：两个读都和写重叠，为什么仍然可能错误

W 写 1，区间 `[1,10]`；R1 为 `[2,4]→1`，R2 为 `[5,7]→0`。

R1 看到 1，迫使 `W → R1`；R1 返回后 R2 才开始，迫使 `R1 → R2`。于是有 `W → R1 → R2`，R2 不可能再读 0。

<form class="rag-reel" id="history-cycle" tabindex="-1" aria-labelledby="history-cycle-title">
<div class="rag-toolbar">
<strong id="history-cycle-title">怎样证明所有摆点法都会失败？</strong>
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
<figure class="diagram" id="history-cycle-full" title="全图 · 把三条边一起看"><img src="assets/diagrams/history-cycle.svg" width="456" height="406" alt="写 1 指向读 1，再指向读 0，读 0 又指回写 1。" /></figure>
<p><strong>把三条边一起看</strong>两条边由值推出，一条由区间推出。三条边闭合，任何候选顺序都会违反至少一条。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="history-cycle-1" title="1 / 3　谁能提供 1？"><img src="assets/diagrams/history-cycle-1.svg" width="456" height="406" alt="从 W 连到 R₁。" /></figure>
<p><strong>谁能提供 1？</strong>初值为 0，全程只有 W 写入 1，所以甲读到 1 之前必须先有 W。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="history-cycle-2" title="2 / 3　哪条边不能挪？"><img src="assets/diagrams/history-cycle-2.svg" width="456" height="406" alt="沿实时关系从 R₁ 连到 R₂。" /></figure>
<p><strong>哪条边不能挪？</strong>4 早于 5，甲的读严格先于乙的读。两个操作来自不同客户端也一样。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="history-cycle-3" title="3 / 3　谁能让值变回 0？"><img src="assets/diagrams/history-cycle-3.svg" width="456" height="406" alt="R₂ 到 W 的红边封闭了有向环。" /></figure>
<p><strong>谁能让值变回 0？</strong>没有第二个写。乙若想读 0 就必须在 W 前，正好与前两条边矛盾。</p>
</div>
</div>
</form>

**一旦某次读已经揭示了写入，严格后续的读不能忘掉它**，除非另有合法写入把值改回去。这解释了为什么不能逐个检查“每次读都与某个写重叠”就宣布整段历史正确。

### 例四：并发写的顺序也必须一致

两个写分别写 1、2，区间都是 `[1,10]`。A 在 `[2,3]` 读到 1、在 `[5,6]` 读到 2；B 在 `[2,3]` 读到 2、在 `[5,6]` 读到 1。若整个历史没有第三次写、初值为 0，A 要求写 1 在写 2 前，B 却要求相反，无法得到共同顺序。

线性一致性允许选择并发写的顺序，但不允许为每个读者单独选择一个互相矛盾的顺序。

## 4. 一张历史的判断步骤

1. **写出顺序规格**：对象是寄存器、队列，还是版本化 KV？同一组返回值对不同对象可能有不同结论。
2. **画硬性先后边**：A 返回在 B 调用之前，则 A 必须在 B 前。
3. **从结果增加约束**：某个读看到谁的写？队列的出队删除了哪个元素？
4. **找一个整体顺序并逐步模拟**：存在一个合法顺序即可，不需要唯一。
5. **若要证明不合法，给出矛盾**：例如强制顺序成环，或所有可用前驱状态都不能产生某个结果；仅试失败一种排列不够。

### 把自己当成一个极小的检查器

A 写 1 `[1,7]`，B 写 2 `[2,8]`，R₁ 在 `[3,4]` 读到 2，R₂ 在 `[5,6]` 读到 1，初值仍为 0。四个操作有 $4!=24$ 种排列。先固定 R₁ 在 R₂ 之前，剩 12 种。再利用第一个返回值，B 必须在 R₁ 前；现在是链 `B → R₁ → R₂`，只剩 **4 个空隙**可插 A。

<form class="rag-reel" id="history-search" tabindex="-1" aria-labelledby="history-search-title">
<div class="rag-toolbar">
<strong id="history-search-title">先调用的 A 应插进哪一个空隙？</strong>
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
<figure class="diagram" id="history-search-full" title="全图 · 失败后退一步"><img src="assets/diagrams/history-search.svg" width="456" height="406" alt="左枝 A、B、R₁ 后无法解释 R₂，右枝 B、R₁、A、R₂ 合法。" /></figure>
<p><strong>失败后退一步</strong>先试 A 在最前，再看把它留到两次读之间会怎样。枝上的每个写只能使用一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="history-search-1" title="1 / 4　试第一个空隙"><img src="assets/diagrams/history-search-1.svg" width="456" height="406" alt="初值 0，先选 A 写 1。" /></figure>
<p><strong>试第一个空隙</strong>A 先写 1。若下一步是读 2，状态不对，只能先写 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="history-search-2" title="2 / 4　一条路径走不通"><img src="assets/diagrams/history-search-2.svg" width="456" height="406" alt="左侧用完 A 与 B，读 2 后没有写能改回 1。" /></figure>
<p><strong>一条路径走不通</strong>写完 2 之后第一次读没问题。但 A 已用掉，不能为了第二读把它再用一遍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="history-search-3" title="3 / 4　回到分叉点"><img src="assets/diagrams/history-search-3.svg" width="456" height="406" alt="右枝先写 2 后读 2，A 仍可用。" /></figure>
<p><strong>回到分叉点</strong>第二个空隙也不行：B 后紧跟 A，第一读会得到 1。让 B 和第一读先连着执行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="history-search-4" title="4 / 4　留下见证"><img src="assets/diagrams/history-search-4.svg" width="456" height="406" alt="右侧唯一合法顺序 B、R₁、A、R₂。" /></figure>
<p><strong>留下见证</strong>让 A 在两读之间生效。若拖到两次读之后，第二读仍会读到 2。</p>
</div>
</div>
</form>

取四个点 `2.5、3.5、4.5、5.5`，分别分给 B、R₁、A、R₂。这是存在性证据。上面恰好能推出唯一写者；如果两个写都写 2，单靠读 2 就不知道它来自谁，此时要保留分支，不能把所有可能的写者都硬连到读之前。FAQ 所说的剪枝，就是在枚举时尽早放弃不可能的前缀。

已有完成事件的操作不能随意删掉。只有未返回操作才涉及补全／忽略的形式规则，见[论文里的未决入队](#/c/mit-6.824-2021/lec/update-linearizability?v=materials&section=pending-queue)。

线性化点是解释历史的工具，不一定对应内部某条固定机器指令。对简单加锁 KV，成功 Put 在锁内更新状态、Get 在锁内读取状态，可以给出自然的点；更复杂的算法不能仅凭“我猜这一行是提交点”完成证明。

## 5. 将规格换成 Lab 2 的条件写

Lab 2 的 Put 不是普通无条件 Write。键状态是 `(value,version)`；输入版本相同才允许改变值并递增，不同就不改变。完整分支表集中在 [Lab 2 指导 §3](#/c/mit-6.824-2021/lab/kvsrv?v=guide)。

例如已存在 `(A,4)`，两个客户端并发调用 `Put(B,4)`、`Put(C,4)`。在可靠网络下，两者可以任选谁成功，但不能都返回 OK：

- 若 B 先线性化，状态变 `(B,5)`；C 的输入版本 4 已过期，应返回 ErrVersion。
- 若 C 先线性化，则反过来。

这同时展示两个层次：**线性一致性要求结果能解释为一个合法顺序；版本条件规定这个顺序中每一步究竟允许做什么。** 没有版本条件，线性一致的普通 Put 也可以让两个覆盖写都成功。

锁利用条件写在竞争者之间决定唯一所有者，但锁本身还需要定义状态、拥有者标识与释放协议。不能由“底层 KV 线性一致”直接推出任意 Get/Put 组合都构成正确锁。

## 6. 重试是多个消息，历史却是一次 Clerk 调用

设普通无条件写的一个逻辑请求 W1 写 1，回复丢失后被重发；另一个 W2 写 2。如果服务先执行 W1，再执行 W2，随后又执行重发的 W1，读者可能依次观察到 `1 → 2 → 1`。但在只有 W1、W2 两个逻辑写的规格里，无法解释最后一次倒退。

因此，要明确观测边界：本实验讨论客户端对 Clerk 的调用，而不是把每个 RPC 包都当作新的应用操作。版本化 Put 使同一输入版本的重发至多改变一次状态；它与一致性定义相配合，却不是定义本身。

`ErrMaybe` 表示调用已经返回了一个**不确定结果**，不是“历史上没有返回的 pending 调用”。不能因为不确定就直接从历史删除它。要使用允许不确定结果的规格，结合其他操作判断：它可能在某处成功，也可能因版本不匹配没有改变状态，但不能随便改成任意值。

固定提交的 `models1/kv.go` 对 Put 的建模正体现这点：匹配版本时接受 OK 或 ErrMaybe 并更新；不匹配时接受 ErrVersion 或 ErrMaybe 并保持状态。模型还按键分区检查。

**试一次反向推断。** 初始值和版本是 `(A,4)`，X、Y 都请求 `Put(B,4)`，两次调用重叠，最后都返回 `ErrMaybe`。等两次都返回后，第三个客户端读到 `(B,5)`。假设没有其他写，能不能认定 X 成功？

<form class="rag-reel" id="history-maybe" tabindex="-1" aria-labelledby="history-maybe-title">
<div class="rag-toolbar">
<strong id="history-maybe-title">值和版本都知道了，还缺什么？</strong>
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
<figure class="diagram" id="history-maybe-full" title="全图 · 同一份历史有两个解释"><img src="assets/diagrams/history-maybe.svg" width="456" height="406" alt="两条对称路径：X 或 Y 先写，最后均为 B 版本 5。" /></figure>
<p><strong>同一份历史有两个解释</strong>版本只增加一次，可以确定成功写的次数；两个竞争者提交相同的 B，无法由结果认领写者。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="history-maybe-1" title="1 / 4　先假定 X 赢"><img src="assets/diagrams/history-maybe-1.svg" width="456" height="406" alt="X 把 A 版本 4 改成 B 版本 5。" /></figure>
<p><strong>先假定 X 赢</strong>X 成功但回复丢失，重发时 4 已失效；调用者只能得到不确定结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="history-maybe-2" title="2 / 4　交换名字"><img src="assets/diagrams/history-maybe-2.svg" width="456" height="406" alt="增加 Y 先写的第二条路径。" /></figure>
<p><strong>交换名字</strong>若丢的是 Y 的成功回复，同样会看到版本 5。旧值 A、输入 B 和版本号都没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="history-maybe-3" title="3 / 4　另一个调用能否也返回 Maybe？"><img src="assets/diagrams/history-maybe-3.svg" width="456" height="406" alt="两条路径的后写都遇到 4 不等于 5。" /></figure>
<p><strong>另一个调用能否也返回 Maybe？</strong>能。另一个调用的首包也可能丢失，重发才得到版本不匹配。第二个逻辑操作不改状态。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="history-maybe-4" title="4 / 4　对照外部记录"><img src="assets/diagrams/history-maybe-4.svg" width="456" height="406" alt="两支汇合为相同的读 B 版本 5。" /></figure>
<p><strong>对照外部记录</strong>只看两个 Maybe 和一次读，两条路径分不出来。若 Y 改写 C 而读仍是 B，才会排除右枝。</p>
</div>
</div>
</form>

这是解释一次**已返回**调用的两种可能执行，不是在原历史末尾给它补一个新的回复。把副本换到另一组也不能重置这次调用的不确定性，见[跨组重试算例](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-cross-retry)。

**检查器也不是完整规格本身。** 该文件 Get 的状态转移只比较 Value，未在这一函数中检查 Version 和 Err；其他测试还有专门断言。实现者仍须遵守官方接口，不能只迎合某个模型的简化。

## 7. 线性一致性给应用什么，又不给什么

一个生产者先成功写 `result=27`，再写 `done=true`；消费者读到 done 为 true 后再读 result。在没有其他相关写入的前提下，线性一致性可以连起这条顺序，消费者应看到 27。

这不等于任意两次操作组成事务。比如两个客户端都 Get 到计数 0，然后都普通 Put 1，每次操作可以完全线性一致，最终却只得到 1。原子增量、条件写或事务需要在 API 里另行提供。

同样，线性一致性本身不承诺请求一定及时返回、机器绝不崩溃、客户端绝不丢失结果。单机可以靠锁实现安全性；要承受服务器故障，还要设计复制、持久化和恢复。

跨地域系统若保证一个已完成写之后的读不陈旧，写路径或读路径必须承担相应通信等待。若副本彼此隔离，却都无条件继续提供本地读写，就可能违反上述历史约束。较弱的一致性模型允许某些陈旧或不同视图，换取不同的延迟与可用性选择；不是所有使用场景都需要相同保证。

### 两地间的消息能省到哪一步？

考虑一个极简设计，只能从西部写，东部读。把跨区单程延迟自定为 30 ms，本地计算忽略。若写入要东部回执，写端这段串行等待至少 `30 + 30 = 60 ms`；单客户端不流水，每秒约至多 `1000 / 60 ≈ 16.7` 次这样的写。这不是全系统吞吐上界，也不是课程测量。

<form class="rag-reel" id="history-distance" tabindex="-1" aria-labelledby="history-distance-title">
<div class="rag-toolbar">
<strong id="history-distance-title">改成读端等待，就能省掉这趟通信吗？</strong>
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
<figure class="diagram" id="history-distance-full" title="全图 · 把等待移到读路径"><img src="assets/diagrams/history-distance.svg" width="456" height="406" alt="西部写先返回；东部发送查询并收到值 1 后才回复。" /></figure>
<p><strong>把等待移到读路径</strong>写端先返回，后开始的读可以询问写端。两地一旦断开，东部不能把未经确认的旧值当作结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="history-distance-1" title="1 / 3　让两端各自返回"><img src="assets/diagrams/history-distance-1.svg" width="456" height="406" alt="西部成功后，东部本地仍是 0。" /></figure>
<p><strong>让两端各自返回</strong>虚线只表示已有的实时先后，没有送达任何更新。东部仍从本地读 0，历史不合法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="history-distance-2" title="2 / 3　同步到东部再答写"><img src="assets/diagrams/history-distance-2.svg" width="456" height="406" alt="先传 1，确认后写才返回，后读可本地读到 1。" /></figure>
<p><strong>同步到东部再答写</strong>写端等数据和确认跨区各一次。若写已返回，且没有其他写，这个东部副本已是 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="history-distance-3" title="3 / 3　或让东部现查"><img src="assets/diagrams/history-distance-3.svg" width="456" height="406" alt="读端跨区查询，等到权威端返回 1。" /></figure>
<p><strong>或让东部现查</strong>只把西部当作权威副本，读时再问。这个简化方案把一趟往返移给了读。</p>
</div>
</div>
</form>

讲义用另一种选择作对照：各地先就近写，后台再传播。在无新写且通信恢复后副本可以收敛，但途中可能先见 `done`、后见 `result`；若两边同时改头像，还要有解决冲突的规则。**最终一致**允许这些中间状态，不能只靠最终收敛支撑一个分区两侧都必须立即答复的唯一抢锁操作。

## 8. 自测

### W=[1,9] 写 1，R1=[2,7]→1，R2=[3,5]→0，是否可线性化？

<details><summary>展开答案</summary>

可以。两次读重叠，可以选择 `R2 → W → R1`，例如分别在 3.5、4、6 生效。不要按返回顺序机械排序，也不要把它与例三“不重叠的两次读”混淆。

</details>

### 两个并发 Put 都使用同一已存在键的当前版本，均返回 OK，能否靠调整顺序解释？

<details><summary>展开答案</summary>

不能。无论谁先成功，都使版本递增，第二个请求的条件随即失效。问题出在顺序规格本身不允许这两个成功结果。

</details>

### 是否必须把线性化点选在服务器收到请求的时刻？

<details><summary>展开答案</summary>

不是。定义只要求点位于调用与返回之间，且整体结果符合顺序规格。服务器可能排队、复制或延迟处理。若在证明具体算法，需要说明所选点为什么对全部执行成立。

</details>

### ErrMaybe 是否表示“写了一半”？

<details><summary>展开答案</summary>

不是。服务器的条件更新仍应是原子的。Maybe 表达的是调用者不知道该次更新到底发生没有，而不是允许半个 value 搭配半个 version。

</details>

<details>
<summary>把开篇的乙改为 [3,7]，但强制每次调用一开始就生效，还能解释吗？</summary>

不能按起点排序：时刻 1 的写会压在两次读前。线性一致性并没有这个附加要求。[重看三枚点](#/c/mit-6.824-2021/lec/update-linearizability?v=notes&section=history-window)。

</details>

<details>
<summary>把计数器初值设为 0。两人都读到 0，再各写 1，最终为 1。是否必有某个调用不线性化？</summary>

未必。按读、读、写、写即可解释。若对外只暴露两次原子加一，最终才应该为 2。先界定一次操作的边界。

</details>

## 引用与来源

- MIT 6.5840 Spring 2026，[L8 讲义](https://pdos.csail.mit.edu/6.824/notes/l-linearizability.txt)与[FAQ](https://pdos.csail.mit.edu/6.824/papers/linearizability-faq.txt)，均完整读取。正文小历史为编者重新构造，非虚构课堂记录。讲义 Example 3 段落中的 “no assignment works for example 2” 是编号笔误，按当前 Example 3 理解。
- Maurice P. Herlihy、Jeannette M. Wing，*Linearizability: A Correctness Condition for Concurrent Objects*，TOPLAS 12(3)，1990，§1–§3.1；形式模型和局部性定理集中在[课程资料](#/c/mit-6.824-2021/lec/update-linearizability?v=materials)。
- 2026 Lab 2 与固定代码 `513cac0aef010750fc74688da8a395974a83cf7a`，特别是 `kvsrv1/rpc/rpc.go`、`models1/kv.go`。这里只静态读代码，不声称已运行线性一致性测试。
- 课程网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 不自动适用于论文；论文使用自主精读。图解、摆点与检查器练习均为编者推演，不是课程录像或实验观测。
