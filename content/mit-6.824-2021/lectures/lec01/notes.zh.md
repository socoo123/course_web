---
source: MIT 6.824 Spring 2021 L1 官方讲义与英文自动字幕；另参照 2020 L1 讲义；Dean 与 Ghemawat，MapReduce (OSDI 2004)
status: 已对照 2021 L1 全部字幕和官方讲义衔接笔记，中文译稿已完成；进站日志、时间尺与读图推导为自拟例子；原课词频手写数值的差异见译稿 53:15，未逐段回听音轨。
license: 官方课程讲义采用 CC BY 3.0 US；本页为中文改写与编者推导，自绘图另作标注；论文许可不沿用课程网站许可。
---

# L1：从 MapReduce 理解分布式系统

**算三天的进站人数，三台机器交了卷，总数却多了两人。你会先查加法，还是先查日期？**

周一的日志交给 A。调度器等不到回复，又让 B 做了一遍。周二交给 C，周三交给 D。每台机器的加法都对。下面用这组自拟数据追踪日志，看看什么时候可以放心地把数字加在一起。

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

<form class="rag-reel" id="arrival-book" tabindex="-1" aria-labelledby="arrival-book-title">
<div class="rag-toolbar">
<strong id="arrival-book-title">三份完成报告已经到齐，能开始汇总吗？</strong>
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
<figure class="diagram" id="arrival-book-full" title="全图 · 把报告放回输入格"><img src="assets/diagrams/arrival-book.svg" width="456" height="406" alt="三份报告分别指向 M8、M7 和 M7；M9 仍空着。" /></figure>
<p><strong>把报告放回输入格</strong>周一、周二、周三各有一份进站日志。C、B、A 依次交回三份报告，你会不会让汇总程序开跑？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="arrival-book-1" title="1 / 4　先收到周二"><img src="assets/diagrams/arrival-book-1.svg" width="456" height="406" alt="C 的结果填上 M8。" /></figure>
<p><strong>先收到周二</strong>C 的报告说 M8 已经完成。工作进度要记在 M8 这一格，不能记在机器名 C 上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="arrival-book-2" title="2 / 4　周一换人再做"><img src="assets/diagrams/arrival-book-2.svg" width="456" height="406" alt="B 把 M7 填好，现在是两格。" /></figure>
<p><strong>周一换人再做</strong>A 迟迟不答复，B 接手并率先交回 M7 的完整结果。这一次有效。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="arrival-book-3" title="3 / 4　旧执行并没有停"><img src="assets/diagrams/arrival-book-3.svg" width="456" height="406" alt="A 对应的虚线撞上已经填好的 M7。" /></figure>
<p><strong>旧执行并没有停</strong>第三封来自 A。它做的也是 M7，往同一个格子里再填一次，仍然只填了两格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="arrival-book-4" title="4 / 4　等到缺的那一天"><img src="assets/diagrams/arrival-book-4.svg" width="456" height="406" alt="D 对应 M9，三个逻辑任务都完成。" /></figure>
<p><strong>等到缺的那一天</strong>只有 D 交来 M9，所有输入才都有可用结果。这里暂时假定已发布文件保持可读。</p>
</div>
</div>
</form>

**按输入编号数进度，别按回信数进度。** 允许处理同一份输入的程序多跑几次，不等于允许它多贡献几份结果。还要保证，下游拿到的是一份完整、可读的结果。

## 1. 多台机器为什么反而更难编程

一台机器处理不了全部数据时，最直接的想法是“把任务分给更多机器”。但随之出现三个问题：工作如何拆开，谁负责把结果拼回来，以及某台机器中途消失时怎么办。

**分布式系统是多台相互协作的计算机，而不是一台更快、永远可靠的大计算机。** 各节点有自己的执行进度；通信要花时间，也可能失败；一个节点故障时，其他节点往往还在运行。这种“部分失败”是理解后续课程的起点。

例如，协调器给 worker 分配一个任务，之后一直没收到完成消息。可能是 worker 崩溃，也可能是执行太慢、回复丢失，甚至任务已经完成但消息还没到。协调器掌握的是**观察结果**，不是远端的真实状态。

把本课程的问题压缩成三条线：

| 目标 | 真正要问的问题 | MapReduce 中的落点 |
|---|---|---|
| 性能 | 多加机器，哪个瓶颈才会变小？ | 任务并行、数据移动、负载不均与长尾 |
| 容错 | 部分组件失败时，怎样继续或恢复？ | 重新执行任务，保存可重建数据的依赖 |
| 一致性 | 并发、重试之后，结果还满足什么约定？ | 在条件满足时，与一次无故障顺序执行等价 |

可用性强调发生故障时仍能推进；可恢复性强调故障修复后能恢复运行。拥有备份不自动等于一直可用，能够重试也不自动等于结果正确。

## 2. 把分布式难题藏在受限接口后面

MapReduce 不要求每位应用开发者自己设计调度、网络传输和故障恢复。应用提供 Map 与 Reduce；运行时负责让许多任务协同完成计算。

先用一句话建立直觉：**Map 独立产生键值对，框架把同键的值聚齐，Reduce 对每个键进行归并。**

把三天的记录摊开。M7 是「松、松、桥」，M8 是「松、湾」，M9 只有「桥」。三天里松站 3 人次、桥站 2 人次、湾站 1 人次。假定分区规则把松和湾分给 R0，桥分给 R1。只有两个分区，怎么会调用三次 Reduce？

<form class="rag-reel" id="station-shuffle" tabindex="-1" aria-labelledby="station-shuffle-title">
<div class="rag-toolbar">
<strong id="station-shuffle-title">竖着按天读，横着按站名汇总</strong>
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
<figure class="diagram" id="station-shuffle-full" title="全图 · 记录要换一次队形"><img src="assets/diagrams/station-shuffle.svg" width="456" height="406" alt="六次进站从三份日志流向两个分区。" /></figure>
<p><strong>记录要换一次队形</strong>上排按日期放，下排按站名收。箭头是数据去向，不是要求一个站占一台机器。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="station-shuffle-1" title="1 / 4　三台各读一份"><img src="assets/diagrams/station-shuffle-1.svg" width="456" height="406" alt="M7 三条，M8 两条，M9 一条。" /></figure>
<p><strong>三台各读一份</strong>先不管别的机器，每台只扫描自己的日志。一个文件内部的两次松站进站都要保留。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="station-shuffle-2" title="2 / 4　先不做加法"><img src="assets/diagrams/station-shuffle-2.svg" width="456" height="406" alt="每项输入发出一个站名和 1，六条记录均保留。" /></figure>
<p><strong>先不做加法</strong>每次进站都发出一个站名和一个 1。这里没有启用本地合并。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="station-shuffle-3" title="3 / 4　把同一个站送到同一个分区"><img src="assets/diagrams/station-shuffle-3.svg" width="456" height="406" alt="六条带色连线把三条松、一条湾送到 R0，把两条桥送到 R1。" /></figure>
<p><strong>把同一个站送到同一个分区</strong>先按约定分区，再在区内按键归组。右边两条桥来自不同日期；左边的松和湾虽在同一区，仍是两组。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="station-shuffle-4" title="4 / 4　每个站各加一次"><img src="assets/diagrams/station-shuffle-4.svg" width="456" height="406" alt="R0 输出松三、湾一，R1 输出桥二。" /></figure>
<p><strong>每个站各加一次</strong>R0 分别为松、湾调用函数，R1 为桥调用一次。任务数是二，函数调用总数是三。</p>
</div>
</div>
</form>

对照 [53:45 的手写横框](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s3225) 和 [论文的分区反例](#/c/mit-6.824-2021/lec/lec01?v=materials&section=range-sort)。这个接口为什么值得限制？

- Map 任务之间不要求即时交换状态，所以可以独立调度。
- 同键归组规定了 Map 与 Reduce 之间的数据依赖，框架知道哪些数据必须送到一起。
- 如果函数对同一输入产生相同结果，任务失踪时就能重新计算，而不用恢复它执行到一半的栈和局部变量。

这不是“把任何顺序程序自动改成分布式程序”。需要跨任务实时交互、低延迟在线响应或频繁迭代的程序，不自然地适合单次 MapReduce。可以把多个作业串成流水线，但额外的数据物化与作业调度有成本；“单次调用只有两阶段”不等于“无法串联多个作业”。

## 3. 从结果正确倒推三个不变量

先不看调度器的代码，拿正确答案反查它必须守住的条件。可以边读边对照 [69:45 的课堂提问](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4185)。

### 不变量一：一个键的输入不能漏，也不能多算一次

设 Map 任务 $m$ 对键 $k$ 产生的值的多重集为 $V_{m,k}$。Reduce 应处理的是：

$$
V_k = \biguplus_{m=0}^{M-1} V_{m,k}.
$$

这里使用多重集：同一个词出现两次，就应贡献两次；但同一 Map 任务的两次**重试结果**不能被当成两份不同输入。

因此要区分：

- **逻辑任务**：作业中必须完成的一份工作，例如 Map 7。
- **执行尝试**：某个 worker 对 Map 7 的一次执行；超时重派后可能同时存在多个尝试。

正确性围绕逻辑任务定义；物理执行次数可以大于一次。按“有多少个 worker 说完成”累加进度，会把重复尝试误当成新任务。

<form class="rag-reel" id="wrong-row" tabindex="-1" aria-labelledby="wrong-row-title">
<div class="rag-toolbar">
<strong id="wrong-row-title">桥站的数恰好正确，能证明没漏数据吗？</strong>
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
<figure class="diagram" id="wrong-row-full" title="全图 · 先只查一列"><img src="assets/diagrams/wrong-row.svg" width="456" height="406" alt="周一的两份报告内容相同，下方合计不计红色的 A。橙色框圈住桥站列。" /></figure>
<p><strong>先只查一列</strong>合计只取绿色的 B、C、D，桥站应为 2。若把周三的 D 换成周一的 A，这列会变吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wrong-row-1" title="1 / 4　只收到两天"><img src="assets/diagrams/wrong-row-1.svg" width="456" height="406" alt="周一周二合计为三、一、一。" /></figure>
<p><strong>只收到两天</strong>B 的周一和 C 的周二合起来已经有三条松，但桥只有一条。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wrong-row-2" title="2 / 4　多一份，少一天"><img src="assets/diagrams/wrong-row-2.svg" width="456" height="406" alt="重复汇总 M7 之后，三列分别为五、二、一。" /></figure>
<p><strong>多一份，少一天</strong>把 A 的那份周一又加进来。桥碰巧等于 2，松却从 3 变成 5。查一个站的总数不能发现所有问题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wrong-row-3" title="3 / 4　先撤销重复项"><img src="assets/diagrams/wrong-row-3.svg" width="456" height="406" alt="重复行被划掉，只剩一条桥。" /></figure>
<p><strong>先撤销重复项</strong>按 M7 的身份去重。此时少的是来自 M9 的桥，不能因为合计看起来差不多就宣告完成。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wrong-row-4" title="4 / 4　补齐逻辑输入"><img src="assets/diagrams/wrong-row-4.svg" width="456" height="406" alt="正确三行相加，得到三、二、一。" /></figure>
<p><strong>补齐逻辑输入</strong>加入 D 送来的周三。桥仍为 2，可这回两次分别来自 M7 和 M9，来路也对了。</p>
</div>
</div>
</form>

### 不变量二：消费者只能依赖完整的已发布结果

“文件名已经出现”不代表文件写完了。如果 Reduce 读到半个中间文件，即使没有报错，也可能得到一个少算的结果。

所以要区分**私有写入**和**对外发布**。先写临时文件，完成后再通过原子重命名或元数据选择使完整结果可见。单文件原子重命名不等于多个文件的一次原子事务；Map 的多个分区何时可供使用，还取决于调度与提交规则。

<form class="rag-reel" id="one-name" tabindex="-1" aria-labelledby="one-name-title">
<div class="rag-toolbar">
<strong id="one-name-title">两个人都写 R0，读者会看到半份吗？</strong>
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
<figure class="diagram" id="one-name-full" title="全图 · 把写入和公开分开"><img src="assets/diagrams/one-name.svg" width="456" height="406" alt="两份私有文件分别指向同一个发布位置。" /></figure>
<p><strong>把写入和公开分开</strong>R0 负责松和湾两行。A、B 是它的两次尝试，竞争的是同一个最终文件名。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-name-1" title="1 / 4　反例：先占最终名字"><img src="assets/diagrams/one-name-1.svg" width="456" height="406" alt="公开文件内只有第一行，读者提前读到部分结果。" /></figure>
<p><strong>反例：先占最终名字</strong>A 直接打开最终文件，只写了松这一行就暂停。此时别人已经可以打开它，却会以为湾没有人进站。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-name-2" title="2 / 4　改成各写各的"><img src="assets/diagrams/one-name-2.svg" width="456" height="406" alt="A 的私有文件未完成，B 已经写完，公开名字尚不可读。" /></figure>
<p><strong>改成各写各的</strong>每次尝试都使用自己的临时文件，没写完就不能发布。读取方只认正式名称。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-name-3" title="3 / 4　B 先发布"><img src="assets/diagrams/one-name-3.svg" width="456" height="406" alt="从 B 的私有文件切到正式文件，内含两行。" /></figure>
<p><strong>B 先发布</strong>在支持原子重命名的同一文件系统中，B 一次把完整文件放到最终名称下。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-name-4" title="4 / 4　A 后到也可能成功"><img src="assets/diagrams/one-name-4.svg" width="456" height="406" alt="A 的两行整体替换 B 的文件，记录不变。" /></figure>
<p><strong>A 后到也可能成功</strong>若 A 也完整写完并替换了同名文件，读者得到的仍是相同的两行。这里依赖确定性，不能推成谁先写谁永久获胜。</p>
</div>
</div>
</form>

[73:05 原片左侧的两行字](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4385)讲的就是这个发布动作。

对 2026 实验，最直接的阶段规则是：所有 Map 逻辑任务的分区文件都已准备好，才派发 Reduce。真实论文的 shuffle 可以提前拉取已完成 Map 的数据；它仍要等该 Reduce 的完整输入齐备后才能完成归约。不要把实验的简单屏障误读成论文完全没有流水重叠。

<form class="rag-reel" id="pull-early" tabindex="-1" aria-labelledby="pull-early-title">
<div class="rag-toolbar">
<strong id="pull-early-title">最后一个 Map 没做完，前两份能先搬吗？</strong>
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
<figure class="diagram" id="pull-early-full" title="全图 · 两种时间表"><img src="assets/diagrams/pull-early.svg" width="456" height="406" alt="M7、M8、M9 在时刻三、六、九结束；下方两条时间线对比拉取与派发。" /></figure>
<p><strong>两种时间表</strong>三条蓝带是 Map 的工作时间，下两行分别看论文的拉取和实验的派发。刻度是自拟时间单位，绿色小块表示拿取数据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pull-early-1" title="1 / 4　先看谁最晚交卷"><img src="assets/diagrams/pull-early-1.svg" width="456" height="406" alt="红线标出 M9 完成的时刻九。" /></figure>
<p><strong>先看谁最晚交卷</strong>这里只画一个分区要用到的三份数据。M9 在时刻 9 才交最后一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pull-early-2" title="2 / 4　不必让网络一直闲着"><img src="assets/diagrams/pull-early-2.svg" width="456" height="406" alt="两个绿色读取块位于时刻三与六，最后一格未到。" /></figure>
<p><strong>不必让网络一直闲着</strong>论文里的 Reduce worker 可以先把已完成 Map 的对应分区取回来。此时只能准备数据，还缺 M9。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pull-early-3" title="3 / 4　齐了再算完整结果"><img src="assets/diagrams/pull-early-3.svg" width="456" height="406" alt="最后一块数据到达之后才进行归约。" /></figure>
<p><strong>齐了再算完整结果</strong>第九个时间单位以后，还要取最后一份，才可能把完整的同键值交给函数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pull-early-4" title="4 / 4　实验把门槛放在派发处"><img src="assets/diagrams/pull-early-4.svg" width="456" height="406" alt="最下方虚线一直等到时刻九才变为派发。" /></figure>
<p><strong>实验把门槛放在派发处</strong>实验先等所有 Map 都完成，再发 Reduce 工作。它减少了要追踪的中间状态，也放弃了一部分重叠机会。</p>
</div>
</div>
</form>

### 不变量三：宣布结束必须晚于结果发布

调度器派出了最后一个任务，并不意味着任务已完成。收到“计算完成”的消息，也只有在消息代表输出已经发布时，才能作为完成依据。

作业完成点应满足：所有 Reduce 逻辑任务的最终文件已就绪，后续无需正常 worker 再补写缺失结果。worker 暂时拿不到任务时，可能只是需要等待，并不是作业结束。

## 4. 一个超时场景如何检验设计

回到周一的 M7。把两份报告按发生顺序放好：

1. worker A 领取 Map 7，执行到一半停顿。
2. 协调器等待超时，把 Map 7 交给 B。
3. B 完成，协调器记录 Map 7 已完成。
4. A 恢复，也报告完成。

追问四件事：

**能否证明 A 死了？** 不能。超时只是恢复推进的一种决定，不是准确故障证明。增加等待时间会减少误判，但也会拖慢真实故障恢复。

**能否再增加完成计数？** 不能。逻辑任务只有一个。否则可能提前越过阶段边界。

**能否让 Reduce 同时读 A、B 的结果？** 不能把两份结果同时当作 Map 7 的贡献；即使两者各自正确，也会重复计数。

**只忽略 A 的完成 RPC 就足够了吗？** 还不够证明文件安全：A 可能已经写过某个公共文件。调度元数据与输出发布必须一起推理。确定性输出加原子替换可以使完整结果的替换无害；若输出不确定或含外部副作用，则需要更强的选择、隔离机制，不能直接照搬这个结论。

这也是后续 RPC 课程的伏笔：**执行次数、效果次数、调用者是否知道结果，是三个不同问题。** 本实验不提供任意外部副作用的 exactly-once 保证。

<form class="rag-reel" id="side-effects" tabindex="-1" aria-labelledby="side-effects-title">
<div class="rag-toolbar">
<strong id="side-effects-title">文件只留了一份，通知为什么到了两次？</strong>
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
<figure class="diagram" id="side-effects-full" title="全图 · 给程序加一行通知"><img src="assets/diagrams/side-effects.svg" width="456" height="406" alt="A、B 两条发送路径通往收件箱。" /></figure>
<p><strong>给程序加一行通知</strong>假设尝试完成后还会给站长发消息。文件系统只保留一份文件时，能推出收件箱也只有一封吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="side-effects-1" title="1 / 3　A 发出通知"><img src="assets/diagrams/side-effects-1.svg" width="456" height="406" alt="A 发出的消息已经在收件箱中。" /></figure>
<p><strong>A 发出通知</strong>站长已经收到周一的通知，协调器却没有收到完成报告。两个接收方掌握的信息不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="side-effects-2" title="2 / 3　B 重新执行"><img src="assets/diagrams/side-effects-2.svg" width="456" height="406" alt="两次独立发送留下两条相同消息。" /></figure>
<p><strong>B 重新执行</strong>B 也通知站长。即使两份文件字节完全相同，第二次发送仍会让人再收到一封。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="side-effects-3" title="3 / 3　给效果单独定规则"><img src="assets/diagrams/side-effects-3.svg" width="456" height="406" alt="两个请求在收件端按同一个逻辑标识合并。" /></figure>
<p><strong>给效果单独定规则</strong>若收件服务支持以作业、任务、通知类型组成的稳定键原子去重，它才有依据只接收一次。这项能力不来自 MapReduce。</p>
</div>
</div>
</form>

## 5. 性能：先找限制，再谈加机器

以下量级分析是编者补充，不是论文中的测量公式。

若总计算工作量为 $W$，使用 $N$ 个有效 worker；跨瓶颈链路传输的数据量为 $D$，该链路可用聚合带宽为 $B$；依赖链上的最长处理时间为 $L$，则完成时间至少受这些因素约束：

$$
T \ge \max\left(\frac{W}{N},\frac{D}{B},L\right).
$$

这是粗略下界，实际还要支付启动、同步、磁盘读写和调度成本；不能把它当成准确预测式。

试算：三天放大为一批日志，总工作量 72 个 worker·秒，必须跨同一条链路的中间数据有 24 MiB，带宽 2 MiB/s，最长的必经处理链需 9 秒。**从 3 台加到 12 台，时间下界会降到四分之一吗？**

<form class="rag-reel" id="three-bounds" tabindex="-1" aria-labelledby="three-bounds-title">
<div class="rag-toolbar">
<strong id="three-bounds-title">每次只改一项资源，看最长的那根条</strong>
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
<figure class="diagram" id="three-bounds-full" title="全图 · 三道下限"><img src="assets/diagrams/three-bounds.svg" width="456" height="406" alt="三条水平尺分别量出二十四、十二和九秒。" /></figure>
<p><strong>三道下限</strong>计算、传输、依赖都得完成。因为可能重叠，先取最大值，不把三项机械相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-bounds-1" title="1 / 4　三台机器"><img src="assets/diagrams/three-bounds-1.svg" width="456" height="406" alt="橙线在二十四秒，碰到蓝色计算条最右端。" /></figure>
<p><strong>三台机器</strong>72 除以 3，光计算就至少要 24 秒。网络下限是 24 除以 2，得到 12 秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-bounds-2" title="2 / 4　加到六台"><img src="assets/diagrams/three-bounds-2.svg" width="456" height="406" alt="计算和网络两条同长，均为十二秒。" /></figure>
<p><strong>加到六台</strong>计算项降到 12 秒，与传输项一样长。这里的两个 12 不是两段必须先后发生的时间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-bounds-3" title="3 / 4　再加到十二台"><img src="assets/diagrams/three-bounds-3.svg" width="456" height="406" alt="计算短于依赖和传输，最长为紫色传输条。" /></figure>
<p><strong>再加到十二台</strong>计算下限是 6 秒，传输仍需 12 秒。下界不再随机器数下降，不能据此断言实测时间也一定不变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="three-bounds-4" title="4 / 4　再把带宽翻倍"><img src="assets/diagrams/three-bounds-4.svg" width="456" height="406" alt="依赖链的九秒成为最长条。" /></figure>
<p><strong>再把带宽翻倍</strong>传输项降到 6 秒，最长依赖仍要 9 秒。光改其中一项资源，总会撞到另一道限制。</p>
</div>
</div>
</form>

这里能说的是：**下界从 24 秒降到 12 秒，相差两倍；实际加速比还不知道。** 如果要预测运行时间，还缺启动、重试、并行效率等信息。

- 增加 worker 能降低计算项，却不一定增加共享网络带宽。
- 若大部分记录都是同一个键，那个键仍聚集到同一 Reduce 分区；平均数据量小不代表最慢分区小。
- 如果最后只剩一个慢任务，空闲机器再多也不会自动缩短它的执行时间；备份执行正是针对这类长尾。
- 任务划分得更细，有利于动态平衡与故障恢复，但会增加调度次数和中间数据管理开销。

<form class="rag-reel" id="tail-copy" tabindex="-1" aria-labelledby="tail-copy-title">
<div class="rag-toolbar">
<strong id="tail-copy-title">最后一个任务还在跑，给它找帮手一定更快吗？</strong>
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
<figure class="diagram" id="tail-copy-full" title="全图 · 等最后一个，还是等两份中的第一个？"><img src="assets/diagrams/tail-copy.svg" width="456" height="406" alt="蓝线到第二十七秒，橙线从第八秒到第十四秒。" /></figure>
<p><strong>等最后一个，还是等两份中的第一个？</strong>其他任务最迟第 8 秒完成，慢机器要到第 27 秒才交卷。备份不是把同一个任务切成两半。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-copy-1" title="1 / 4　空闲不等于完成"><img src="assets/diagrams/tail-copy-1.svg" width="456" height="406" alt="其他任务于第八秒完成，原尝试还有十九秒。" /></figure>
<p><strong>空闲不等于完成</strong>只剩一个未完成的逻辑任务。若什么都不做，系统要一直等到第 27 秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-copy-2" title="2 / 4　换一台再跑"><img src="assets/diagrams/tail-copy-2.svg" width="456" height="406" alt="从其他任务结束处引出一份六秒的备份。" /></figure>
<p><strong>换一台再跑</strong>假设慢的是机器。第 8 秒开始的备份只用 6 秒，它在第 14 秒就能交卷。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-copy-3" title="3 / 4　只争取一次逻辑完成"><img src="assets/diagrams/tail-copy-3.svg" width="456" height="406" alt="绿色完成线位于第十四秒。" /></figure>
<p><strong>只争取一次逻辑完成</strong>两个尝试的结束时刻取较小值。作业时间从 27 秒变成 14 秒，代价是又占了一台机器。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-copy-4" title="4 / 4　如果慢的是输入本身"><img src="assets/diagrams/tail-copy-4.svg" width="456" height="406" alt="备份也需二十七秒，原尝试在第二十七秒抢先完成。" /></figure>
<p><strong>如果慢的是输入本身</strong>换台机器也要 27 秒，备份就得第 35 秒才好。这次原尝试先结束；热点键需要另想办法。</p>
</div>
</div>
</form>

回看 [77:45 慢 worker 的板书](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4665)，再对照 [论文关闭备份后的实测](#/c/mit-6.824-2021/lec/lec01?v=materials&section=sort-stopwatch)。

讲义强调网络、局部性和任务粒度；具体机制与论文实测见课程资料 §5–§7。这里应形成习惯：**说明性能结论时，同时写出数据量、资源瓶颈和运行条件。** 2004 年集群的测量不能直接当作今天任意机器上的性能。

## 6. 容错的边界也是设计的一部分

“能够容忍 worker 失败”不等于“任何失败都能容忍”。阅读系统时，把下面四个问题分开问：

| 问题 | 本讲需要记住的区别 |
|---|---|
| 进程死了还是机器不可达？ | 共享磁盘上的文件可能仍在；仅在故障机器本地的数据则可能不可读 |
| 结果能重算还是只能复制？ | 中间结果可以由原始输入重算；恢复成本因此不同 |
| 出错是停止响应还是返回错误数据？ | 超时重派处理前者，不能自行识别任意错误计算 |
| 管理者是否容错？ | 论文当时的 master 失败会中止作业；Lab 1 也不要求协调器复制 |

论文与实验的存储假设不同，详见课程资料 §9。不要仅凭“Map 完成了”就判断其结果永远可用，也不要在本地实验里机械地把 worker 进程退出当成共享文件全部丢失。

## 7. 做实验前的自测

### 换一个故障：三个日期都登记完成，M8 所在机器此时消失呢？

<details><summary>先判断受影响的是哪个站，再展开</summary>

M8 提供松和湾，非空贡献只在 R0。若 R0 还没取到那份本地输出，就得等重算后的新位置；R1 只要桥，但也需要确认 M8 对自己的贡献为空。论文中的协调器仍会把失联机器的已完成 Map 重新调度，不要求已读到数据的 Reduce 把已读数据丢掉。要是换成 Lab 1，先看共享目录里的中间文件还在不在，不能只看 worker 进程在不在。见 [局部恢复原理](#/c/mit-6.824-2021/lec/lec01?v=materials&section=move-location)。

</details>

### 题 1：所有任务都已派发，为什么还不能返回完成？

<details><summary>展开答案</summary>

派发只表示有人尝试执行，尚不能证明逻辑任务完成，更不能证明最终文件已发布。还可能存在执行中、超时后等待重派或完成消息尚未处理的任务。

</details>

### 题 2：把两次 Map 重试输出都拼进 Reduce，结果是否更可靠？

<details><summary>展开答案</summary>

不会。两份属于同一个逻辑输入的重复贡献，例如词频会被算两遍。冗余执行应增加获得一份可用结果的机会，不应增加该逻辑任务在计算中的权重。

</details>

### 题 3：有原子重命名，是否就有 exactly-once？

<details><summary>展开答案</summary>

没有。原子重命名解决单个文件的可见性；函数可能已被执行多次，外部消息或数据库更新也不会自动回滚。多个文件之间的一致性同样需要额外推理。

</details>

### 题 4：100 台机器只有一台繁忙，再加 100 台能否快一倍？

<details><summary>展开答案</summary>

不一定。要先判断是热点键、不可拆的大任务、机器异常，还是依赖造成串行尾部。增加空闲资源不自动改变分区或关键路径。

</details>

### 题 5：怎样从本讲进入 2026 实验？

先完成[MapReduce 实验说明](#/c/mit-6.824-2021/lab/mr?v=zh)中的顺序程序观察，再按[实验指导](#/c/mit-6.824-2021/lab/mr?v=guide)拆分实现。遇到 goroutine、互斥锁和 RPC 的基础问题，再衔接 L2/L10；不要先为 Lab 1 引入 Raft。

## 8. 回看课堂与补读

先用下面几个问题定位困惑，再返回[中文译稿](#/c/mit-6.824-2021/lec/lec01?v=draft)；不必把整讲从头重复读一遍。

| 想弄清的问题 | 课堂位置 | 进一步推理 |
|---|---|---|
| 机器还活着，为什么另一边却认为它死了？ | [15:15–18:34](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s1095)；[69:50–71:42](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4300) | 本页 §4 的超时重派场景 |
| 复制为什么不自动增加处理能力？ | [21:12–24:41](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s1455)；[40:37–43:44](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s2595) | 本页 §5 的资源瓶颈下界 |
| 谁把同键数据收齐，谁调用 Reduce？ | [50:41–55:40](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s3195)；[65:29–67:17](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4035) | 课程资料 §2：分区、任务与函数调用 |
| 重复执行怎样得到一份完整结果？ | [68:11–73:08](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4185) | 本页 §3 的三个不变量 |
| 文件写过磁盘，为什么还可能要重算？ | [73:08–74:47](#/c/mit-6.824-2021/lec/lec01?v=draft&section=t4388) | 课程资料 §4.1：持久性与可访问性 |
| 慢任务如何拖住整个作业？ | [76:11–78:08](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4665) | 课程资料 §5、§7：备份执行与对照实验 |

2021 官方讲义比实际课堂展开得更广。以下内容在这次字幕中未被完整讲授，应作为补读，而不是理解成课堂漏译：

- **网络带宽估算与任务粒度**：讲义讨论根交换机带宽、比 worker 更多的任务数；见课程资料 §5、§7。
- **GFS 的分块与复制细节**：课堂只用它解释输入、输出和局部性；本讲阅读见课程资料 §3、§5，系统机制留到 L3。
- **返回错误结果的 worker**：课堂主要谈不响应和慢机器，讲义另指出重派不解决任意错误计算；见本页 §6。
- **Combiner、非确定性及性能数据**：论文中的完整讨论见课程资料 §4.3、§6–§7；课堂没有逐项讲评。

## 引用与来源

- MIT 6.824 Spring 2021，Frans Kaashoek，L1 [官方讲义](http://nil.csail.mit.edu/6.824/2021/notes/l01.txt)与 *Lecture 1: Introduction* 的原语言自动字幕，视频 ID `WtZ7pcRSkOA`。已阅读全部字幕并制作逐段整理译稿；未逐段回听音轨。视频入口与元数据见公共资料，校订记录见 `sources/L1-2021-REVIEW.txt`。
- MIT 6.824 Spring 2020，Robert Morris，L1 [官方讲义](http://nil.csail.mit.edu/6.824/2020/notes/l01.txt)。采用其中的课程主题、MapReduce 设计问题；正文重新组织，并明确标注推导。课程[首页](http://nil.csail.mit.edu/6.824/2020/)标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。
- Jeffrey Dean、Sanjay Ghemawat，*MapReduce: Simplified Data Processing on Large Clusters*，OSDI 2004，尤其 §3.3–§3.6。逐节精读及论文定位见本讲课程资料。
- 2026 Lab 1 与固定代码提交 `513cac0aef010750fc74688da8a395974a83cf7a` 仅用于实验衔接；不回填为 2021 课堂要求。2020 讲义是补充阅读，不是当前课堂时间轴。
