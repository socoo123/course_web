---
source: Jerome H. Saltzer、M. Frans Kaashoek，Principles of Computer System Design，Chapter 9，Version 5.0（2009-06-24）；2021 指定五节、2022-02-28 Part II 勘误与 2021 FAQ
license: 已实际查看 PDF 版权页：教材为 CC BY-NC-SA 3.0 US；本页教材中文改写同许可，保留作者署名，不是官方译文。课程 FAQ 为 CC BY 3.0 US；不将 OCW 当前网页的 CC BY-NC-SA 4.0 页脚覆盖到 PDF 自身许可。
status: 精读指定五节及 FAQ，不覆盖整章。以下图解依据书中案例重绘；X、Y 取值为检验勘误而自拟，书页与 PDF 页分别标出。
---

# Chapter 9 精读：两条赋值，为什么会有六种历史？

把余额 100 加 10、减 25，谁先算都应是 85。现在每人先在纸上抄下余额，再把自己的计算结果交回。先不要看书上的图：两人都交回了纸条，最后为什么可能是 75？到 §9.6.3 再把纸条换成跨站消息，问另一个问题：**一张纸条发出去之前，哪些事实必须已经可以恢复？**

## 1. 先把“原子”拆成两个问题

程序由很多步骤组成，却希望调用者把它当成一个单位。这里有两个不同的观察角度：

- **Before-or-after atomicity**：并发动作互相看起来像是完整地排在彼此之前或之后。
- **All-or-nothing atomicity**：遇到故障时，动作留下的是完整效果或完全没有效果。

一把锁可以限制别人何时观察，却不能独自恢复已经丢失的数据；一份日志可以帮助恢复，却不能独自阻止别人读到不完整状态。教材通过这两个角度解释事务为什么同时需要并发控制与恢复机制。

读 §9.1.5–6 时逐项记录外部看见的值，读 §9.5.2–3 时补上锁的生命周期，再在 §9.6.3 的消息线上找出每个站点失去反悔权的时刻。

## 2. §9.1.5：协调不是只有“谁先谁后”

### 2.1 顺序协调与前后原子性

教材先区分两个任务。

**顺序协调**要求一个明确的先后方向，例如先读取键盘输入，再显示字符。应用通常知道两个动作的身份，因而能够显式安排顺序。

**前后原子性**则不要求预先指定谁先完成，只要求互不干扰。多个打印任务可以任意排队，但不希望输出行相互穿插。编写某个动作时，开发者未必知道将来所有会访问同一数据的其他动作，因此更适合由统一机制约束所有访问者。

并发不等于物理同时执行。一个线程运行到一半被暂停，另一个线程接触它尚未处理完的共享数据，同样会发生干扰。关键是共享的可写状态与动作生命周期的重叠。

### 2.2 Figure 9.2：两条赋值隐藏了四个步骤

教材让两笔转账共享账户 B：一笔给 B 加 10，另一笔从 B 扣 25。B 初始为 100，正确结束值是 85。源程序里的加减赋值实际包含先读后写，因此只观察 B 时有两组操作：

- T1：读 B，写回读到的值加 10。
- T2：读 B，写回读到的值减 25。

Figure 9.2 位于书页 **9–15 / PDF 17**，枚举保留各线程内部次序的六种交错。前两种把某一组读写完整排在另一组之前，得到 85。其余四种都允许双方在其中一方写回前读到旧值，最终只剩 75 或 110，相当于丢失了一次修改。

<style>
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

<form class="rag-reel" id="six-histories" tabindex="-1" aria-labelledby="six-histories-title">
<div class="rag-toolbar">
<strong id="six-histories-title">任选两格放线程 1，另两格放线程 2，会得到什么？</strong>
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
<figure class="diagram" id="six-histories-full" title="全图 · 按最后写回的数验算"><img src="assets/diagrams/six-histories.svg" width="456" height="406" alt="六行依次为 1122、2211、1212、1221、2112、2121，余额为 85、85、75、110、75、110。" /></figure>
<p><strong>按最后写回的数验算</strong>蓝色为加 10，紫色为减 25。每行从左到右，数字是线程号，箭头后才是余额。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="six-histories-1" title="1 / 3　各自连续的两行"><img src="assets/diagrams/six-histories-1.svg" width="456" height="406" alt="前两行的两次读写各自连续，均得 85。" /></figure>
<p><strong>各自连续的两行</strong>先加则第二人读到 110，先减则第二人读到 75。两个次序都把第一次更新带入了第二次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="six-histories-2" title="2 / 3　先让 1 读，再让 2 读"><img src="assets/diagrams/six-histories-2.svg" width="456" height="406" alt="第三行最终写入 75，第四行最终写入 110。" /></figure>
<p><strong>先让 1 读，再让 2 读</strong>两人手上都是 100。谁最后写，谁就抹去另一人的结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="six-histories-3" title="3 / 3　先让 2 读也一样"><img src="assets/diagrams/six-histories-3.svg" width="456" height="406" alt="后两行第一步为读 2，最终仍只有 75 或 110。" /></figure>
<p><strong>先让 2 读也一样</strong>交换两个读的位置，再交换两个写的位置，就补齐余下两行。四个位置中选两个给线程 1，共六种。</p>
</div>
</div>
</form>

这里的重点不是银行，而是**源代码中的一条语句不一定就是原子操作**。只要“读取旧值—计算—写回”能被另一个动作穿插，两个赋值都执行完，也未必保留两个效果。

本节末尾先提出把单个账户的读改写变为原子操作；下一节继续指出，这还不够保护跨账户审计。不能把教材中途得到的局部条件误当成完整事务条件。

## 3. §9.1.6：为什么串行化能分离机制与业务

### 3.1 一个可复用的正确性论证

Figure 9.3–9.5（书页 **9–16、9–17 / PDF 18、19**）把问题抽象为状态转换：

1. 初始状态满足应用不变量。
2. 每个动作若独立执行，都把合法状态变成合法状态。
3. 如果并发执行可解释成这些动作的某个串行次序，就能逐步应用上述结论。

这样，协调机制不必理解“钱”“库存”或“引用完整性”的具体含义；业务则要证明自己的单个事务在合法输入上保持约束。事务系统不会替错误的业务代码发明正确性。

图中的虚线轨迹尤其重要：实际执行不必真的逐个经过某条串行路径的所有中间状态。实现可以内部交错，甚至暂时处于不满足业务约束的状态，前提是**这些状态不能泄露给实现层之上的观察者**，且可观察结果等价于一个合法串行执行。

因此不能只检查数据库最终数字。若一个中间值曾被返回、打印或用于另一个已提交事务的决策，它已经进入可观察历史，不能因为最后“又改回来了”就忽略。

### 3.2 可串行化允许多种结果，但不是任意结果

不同事务顺序可能得到不同合法结果。目标不是证明某个固定顺序，而是存在一个能够解释观察的串行顺序。

教材也指出，实用并发控制通常只允许所有合法历史中的一个子集。它可能为了容易实现、容易证明而拒绝某些本来安全的并发机会。由“这次执行可串行化”不能反推“某个锁协议必须允许它”。

### 3.3 额外的顺序约束不能省略

书页 9–18 把“外部证据表明 T1 已结束，T2 才开始，因此内部也要 T1 在先”称作 external time consistency。它比裸的可串行化多了一层要求，衔接下一讲 Spanner 的外部一致性。

同页还以处理器为例，讨论保持同一指令流程序顺序的更强要求。不要把所有含“顺序”的概念都压成一个词：它们规定的外部约束并不相同。

### 3.4 AUDIT 为什么必须覆盖整个扫描

教材的 AUDIT 扫描所有账户并累计余额，在复式记账设定下检验总和为零。假如扫描 A 时在转账之前、扫描 B 时在转账之后，就会重复计算转移金额；若扫描完整地插入扣款和入账之间，又会漏算。

因此，不仅每个账户的读改写要保护，**整笔转账**和**整次审计**之间也必须具有前后原子性。

官方 2022 勘误修正书页 9–18 的循环行，应为 `for each W in bank.accounts`；PDF 原行多出的赋值箭头不是算法要求。

## 4. §9.5.2、§9.5.3：锁集合、锁点与恢复边界

### 4.1 Simple locking 为什么容易论证

Simple locking 要求事务在任何读写之前获得全部所需共享对象的锁，直到提交并完成更新，或撤销并恢复旧数据之后，才释放。首次取得所有锁的瞬间称为 **lock point（锁点）**，该时刻持有的集合称为 lock set。

锁管理器可以在 begin 时接收完整集合，并拦截读写，检查它们没有访问集合之外的对象；在 commit、abort 或相应日志结束动作时统一释放。

教材的证明把事务按到达锁点的次序排列。仍在执行的两个事务不能同时独占同一个对象，因而互不冲突的部分可以并行；冲突部分则被迫等待。可以把执行解释成沿锁点顺序逐个进行。

其问题不只是“一开始锁得多”。某些访问对象要读了别的对象以后才能知道，例如根据索引、目录或条件分支选择记录。为了预先给出集合，只好锁住所有可能访问的对象，实际访问集合小于候选集合时就浪费并发机会。例如目录指针只会指向十个候选记录中的一个，预先拿齐却可能挡住另外九个记录的访问者。

### 4.2 2PL 放宽取得时机，没有取消释放纪律

教材允许事务边执行边取锁。锁点仍是取得最后一把锁的时刻：之前锁集合只增长，之后只缩减，不能释放了旧锁又去取得新锁。

对一个只读、以后连撤销时也不再需要的对象，教材允许在锁点之后提前释放；但修改过的对象需要保留保护，直到事务已提交或完成撤销。教材同时描述了一种更简单的锁管理器实现：在首次读写时取锁，结束时一并释放。

这与课堂的 strong strict 2PL 有包含关系，不能当成矛盾：课堂选择了更保守、易于理解的版本。术语可按以下方式记忆：

| 规则 | 取得锁 | 释放锁 |
| --- | --- | --- |
| 教材 simple locking | 所有数据操作之前取齐 | 事务完成后 |
| 一般 2PL 的阶段条件 | 可逐步取得 | 一旦释放，不再取得新锁 |
| 教材本节结合恢复的版本 | 可逐步取得 | 只读对象满足条件可早放；修改对象保留到完成 |
| 本课 strong strict 2PL | 首次使用前取得，按需增长 | 全部保留到 commit/abort 完成 |

**锁点不是提交点。** 取得最后一把锁后，还可能有大量计算、业务判断、日志写入和 2PC 通信。

### 4.3 教材反例必须连同勘误阅读

书页 9–73 原版写：T1 读 X、写 Y，T2 盲写 Y，并称 `T1读X；T2写Y；T1写Y` 会被 2PL 禁止。这个原版例子不能直接使用：T1 可以先锁 X，等 T2 写 Y、提交并释放后，再锁 Y，完全符合按需 2PL。

官方 Part II 勘误第 2 页把 T2 的目标和交集从 **Y 改为 X**，因此应读成：

```text
T1: READ X
T2: WRITE X
T1: WRITE Y
```

勘误还补充：T1 至少要取得 Y 的锁以后，才能释放 X 的锁，因而可能延迟 T2 的盲写。

<form class="rag-reel" id="erratum-x" tabindex="-1" aria-labelledby="erratum-x-title">
<div class="rag-toolbar">
<strong id="erratum-x-title">改完一个字母，还要改哪一句判断？</strong>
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
<figure class="diagram" id="erratum-x-full" title="全图 · 代入一组能区分顺序的数"><img src="assets/diagrams/erratum-x.svg" width="456" height="406" alt="并发结果 X 为 8、Y 为 4；若按 T2 在先则 Y 会变成 8。" /></figure>
<p><strong>代入一组能区分顺序的数</strong>让 T1 做 Y←X，T2 盲写 X←8。按勘误后的三行执行，T1 用的是旧值 4，所以匹配 T1 在先。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="erratum-x-1" title="1 / 3　把读值保留下来"><img src="assets/diagrams/erratum-x-1.svg" width="456" height="406" alt="T1 读 X 为 4，T2 写 X 为 8，T1 再写 Y 为 4。" /></figure>
<p><strong>把读值保留下来</strong>中间改了 X，不会改掉 T1 已经抄在局部变量中的 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="erratum-x-2" title="2 / 3　试 T1 在前"><img src="assets/diagrams/erratum-x-2.svg" width="456" height="406" alt="第一种串行顺序也得到 X 为 8、Y 为 4。" /></figure>
<p><strong>试 T1 在前</strong>它先把 4 交给 Y，T2 再覆盖 X。两项结果都对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="erratum-x-3" title="3 / 3　试书中原来的顺序"><img src="assets/diagrams/erratum-x-3.svg" width="456" height="406" alt="先 T2 后 T1 会得到两个 8，与示例不符。" /></figure>
<p><strong>试书中原来的顺序</strong>如果 T2 先写，T1 开始时读到的就是 8。不能只改伪代码，继续沿用后面的原句。</p>
</div>
</div>
</form>

这里还需要两个限定，避免把修正后的三行再次讲错：

- 若 T1 的 Y 取决于读到的 X，这个交错等价的是 **T1 在 T2 之前**。原书紧接着的“T2 在 T1 之前”没有被该勘误一并改掉，不能机械保留。
- 对课堂的 strong strict 版本，T2 确实必须等 T1 结束；对允许锁点后提前释放只读锁的版本，若 T1 能先取得 Y 的锁，再释放 X，则三行读写本身不一定被禁止。必须连同取锁时机与访问依赖讨论，不能宣称任何 2PL 都不允许这三行。

教材想传达的保守性结论仍有意义，但判断具体历史时要使用明确规则，而不是把“锁集合有交集”误读成“整个执行区间完全不能重叠”。

### 4.4 Abort 必须在释放修改保护之前完成

如果 T1 改过对象后释放锁，T2 又改了同一对象，此时 T1 想恢复旧值，就可能把 T2 的合法修改一起覆盖。故撤销不是简单的“释放锁并报错”：必须先撤销本事务的效果，再让其他事务接触这些对象。

这条纪律也避免另一类问题：其他事务提交了依赖 T1 临时修改的结果，而 T1 后来却撤销。课堂的“不读未提交中间值”和教材的“能安全回滚”在这里指向同一个锁生命周期要求。

### 4.5 为什么单机恢复可以丢锁，分布式 prepared 却不行

书页 9–74 至 9–75 的单机论证假设：崩溃恢复结束前不接收新事务；未决事务在恢复中得到处理，最终没有仍悬而未决的事务需要锁保护。锁可以放在易失内存中，日志则保存恢复所需的历史。按照日志逆序撤销、正序重做，能够重建原有序列化结果。

这不是“数据库的锁永远不用恢复”的通则。到 §9.6.3，已经 prepared 的分布式事务不能自行撤销，恢复结束后它仍可能必须等待外部决定。因此必须恢复它的保护状态，防止新事务越过尚未解决的承诺。

注意层次差别：需要跨崩溃保存的是**足以重建锁约束的信息**，不一定是把某种内存锁对象原封不动写入磁盘。

## 5. §9.6.3：把一个共同结果放到不可靠网络上

### 5.1 RPC 语义不等于事务语义

教材用 Alice 作协调者，Bob、Charles、Dawn 分别执行 X、Y、Z。连续发三次 RPC 不够：第一件成功，第二件可能发现无法执行，第三件甚至还没收到请求。

至少一次发送解决“努力让请求到达”，重复抑制解决“同一请求不要反复产生效果”，却都不直接保证三个不同动作共同成功或共同失败。

本节的构造以前提“每个站点能实现本地事务”为基础，再把持久重试、去重与两阶段提交组合起来。它不是用三条 RPC 就替代本地恢复。

### 5.2 从嵌套事务看 PREPARED

教材把每个参与者的工作视为总事务中的子事务。初始 RPC 先完成可以暂时执行的工作；协调者随后发 PREPARE。

参与者在答复 PREPARED 前，保存耐久的临时版本，或把计划更新写进日志，并记录自己的 prepared 状态。此后它必须保留**最终提交和最终撤销两种能力**，等待上层决定；“暂时提交”不能理解成对外最终提交。

同一 TID 的重复 PREPARE 应得到一致响应，不能每次随机重新判断。协调者决定以后，参与者收到决定，才完成后续动作。

由重复请求可以反推一条约束：网络重试与事务恢复不是两个互不相关的附加功能，它们必须共享同一份稳定的事务身份与状态。

### 5.3 恢复有三件额外工作

书页 9–87 至 9–88 对使用日志与锁的参与者列出恢复要求：

1. 把 prepared 事务识别为尚需保留的暂定结果，恢复到 PREPARED，而不是按普通未提交事务直接撤销。
2. 在接收冲突工作前，重新建立其持有的锁。
3. 恢复持久查询／重试，向协调者查明结果。

若采用版本历史，隔离保护的表示不同，不一定使用相同锁恢复动作；但仍需要重新启动对上层结果的查询。

“最终会知道结果”还依赖恢复与消息最终能够传递。协调者永久丢失唯一决定记录，或网络永远不恢复，协议没有凭空制造答案的能力。

### 5.4 Figure 9.37 的 3N 到底数了什么

Figure 9.37 位于书页 **9–89 / PDF 91**。图中有一个协调者、三个 worker，时间向下。参与者在回复 prepared 之前写日志；协调者在发送最终 commit 之前写提交决定；接收方再记录并执行最终结果。

正文按 $N$ 个参与者计算成功路径：协调者发 $N$ 条 `PREPARE`，收 $N$ 条 `PREPARED`，再发 $N$ 条 `COMMIT`。合计 $3N$ 条消息。

<form class="rag-reel" id="three-n" tabindex="-1" aria-labelledby="three-n-title">
<div class="rag-toolbar">
<strong id="three-n-title">教材为什么只算九条？确认又去了哪里？</strong>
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
<figure class="diagram" id="three-n-full" title="全图 · 先数前三批，再决定是否加橙色一批"><img src="assets/diagrams/three-n.svg" width="456" height="406" alt="准备、准备完毕、提交各三条，若再加确认则共十二条。" /></figure>
<p><strong>先数前三批，再决定是否加橙色一批</strong>图只数控制消息，纵线从左到右是协调者和三个站点。同色箭头是同一批，不代表逐台串行发送。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-n-1" title="1 / 4　询问"><img src="assets/diagrams/three-n-1.svg" width="456" height="406" alt="三条蓝色箭头从 Alice 指向三个站点。" /></figure>
<p><strong>询问</strong>业务 RPC 已结束。Alice 分别向三位执行者发 PREPARE。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-n-2" title="2 / 4　回答"><img src="assets/diagrams/three-n-2.svg" width="456" height="406" alt="三条紫色箭头返回 Alice，累计六条。" /></figure>
<p><strong>回答</strong>各站点完成稳定准备后，分别发回 PREPARED。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-n-3" title="3 / 4　通知"><img src="assets/diagrams/three-n-3.svg" width="456" height="406" alt="三条绿色提交箭头使总数达到九条。" /></figure>
<p><strong>通知</strong>Alice 记录共同决定后发出三条 COMMIT。书中的 3N 计数到此为止。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="three-n-4" title="4 / 4　要回收记录时"><img src="assets/diagrams/three-n-4.svg" width="456" height="406" alt="橙色确认箭头是额外的三条，总数达到十二。" /></figure>
<p><strong>要回收记录时</strong>若协议要求这些站点再确认收到决定，则多三条。换来的是协调者知道谁已无需再查询该决定。</p>
</div>
</div>
</form>

这个计数**排除了初始业务 RPC 请求与响应**，也没有计入重传、恢复查询、复制协议通信或最终确认。因而它与课堂含 ACK 的流程并不矛盾。

若额外要求每个参与者确认收到最终决定，正常路径就多 N 条确认。收益是协调者收齐后可以安全回收结果记录；不收确认的基本方案，则要持续保留能回答未来询问的结果。

可以把初始 RPC 与 PREPARE 合并以减少消息，但参与者一旦 prepared 就失去单方面退出权。教材因此提醒：等待其他业务工作接近完成再进入准备阶段，常能缩短这段脆弱的等待期。

### 5.5 记录不存在，也可以是一种编码

教材介绍 **presumed commit**：用“不存在结果记录”代表已提交。这样协调者收到对无记录事务的询问就答 COMMITTED，成功事务的结果记录可以更节省空间。

代价转移到撤销事务：它的 abort 记录不能随便删，否则后来问询会被错误解释成 commit。要安全遗忘撤销记录，就必须确保相关参与者已经收到撤销结果。

这是对完整协议的编码选择，不是一条独立的实现技巧。采用它必须有匹配的记录建立、持久化、消息与回收规则。课堂 62:00–64:00 的“无记录答 abort”采用另一种缺省方向，二者不能混搭。

### 5.6 共同结果，不是物理同时行动

参与者收到最终决定的时间可能不同。一个已经完成提交，另一个仍持有 prepared 锁等待消息，并不意味着它们选择了不同结果；后者还没有得到改变决定的权利。

教材保证的是在恢复与通信条件满足时最终完成同一个决定，不是所有站点在同一墙钟时刻同时产生物理效果。§9.6.3 末尾由此引入两军问题；本次未把下一节全文列入阅读范围。

2021 FAQ 补充说明：有严格共同截止时间的“两军同时进攻”不能直接用 2PC 的最终完成性质解决。在消息丢失时，“没收到就攻”和“没收到就不攻”都可能导致只有一方行动。

## 6. FAQ 补充：课堂之外值得保留的边界

### 6.1 读写锁升级也会死锁

本讲默认排他锁。读写锁允许多个读者并行，但两个事务若先同时读同一对象，再都要求升级为写锁，就可能互相等待。允许更多读并发不等于消灭死锁。

### 6.2 冲突率影响悲观与乐观的成本

冲突频繁时，悲观方法让后来者等待，常比 OCC 反复撤销和重做更划算。冲突少时，乐观方法能减少长时间持锁的成本；它的验证阶段仍可能短暂使用锁。

这是设计取舍，不是“乐观一定更快”或“锁一定更安全”的普遍排名。需要同时看事务长度、热点与失败后重试代价。

### 6.3 三阶段提交不是无条件修复

FAQ 提到 3PC，但同时强调其对网络可靠性或故障判别能力的假设。若允许网络分区，不能直接承诺“协调者一死，大家都能安全自行决定”。本页不在未读完整协议的情况下补造 3PC 状态机。

### 6.4 日志的三种作用不要混在一起

FAQ 列出：记录选定顺序；以顺序追加改善存储访问；为恢复提供完整性与进度线索。它也提到其他表示方式，如把序号放进树结构、为对象保留小日志，或先构造一棵新树，再用一次提交写切换根。

这些替代方案分别改变性能、恢复扫描与并发支持，并不消除“必须知道何时已经承诺”的问题。FAQ 引用的 WAFL 论文及外部资料未纳入本次全文阅读，不把这些例子扩成已验证的实现教程。

### 6.5 把逻辑站点和物理副本分开数

给 Bob 的状态机加两个冗余副本，解决的是 Bob 故障时谁能接替的问题。只要 Alice、Bob、Charles、Dawn 的角色不变，图 9.37 的 N 还是 3；组内新增的复制消息另算。

### 迁移题：把第一批和业务请求合并，一定更便宜吗？

<details><summary>按消息数和占用时间分别回答</summary>

若原来每站恰有一次业务请求和回复，三站共六条，再加九条控制消息是十五条。把准备询问、回复分别捎在业务请求和回复里，不计最终确认就是九条。但最快的站点可能在最慢的站点刚开始业务操作时就已承诺，必须把冲突保护一直留到共同决定。网络消息少了，热点上的等待反而可能更长。

</details>

## 引用与来源

- Jerome H. Saltzer、M. Frans Kaashoek，*Principles of Computer System Design: An Introduction*，Chapter 9，Version 5.0，2009-06-24。[OCW 当前教材入口](https://ocw.mit.edu/courses/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/pages/open-textbook/)；[教材 PDF](https://ocw.mit.edu/courses/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/de2b7c59e413f58e51eac60acd52efef_atomicity_open_5_0.pdf)。2021 课表旧入口本次发生重定向循环，使用当前官方入口定位同一标题、版本的文件；不声称文件字节与 2021 抓取完全相同。
- 实际完整阅读边界：§9.1.5 从书页 9–13 标题至 9–16 的 §9.1.6 前（PDF 15–18）；§9.1.6 至 9–19 的 §9.1.7 前（PDF 18–21）；§9.5.2 从 9–72 至 9–73 的 §9.5.3 前（PDF 74–75）；§9.5.3 至 9–75 的 §9.5.4 前（PDF 75–77）；§9.6.3 从 9–85 至 9–89 节末（PDF 87–91）。五节之外只查看封面、版权、目录和相邻边界，不声称全章已读。
- [官方 Part II 勘误，2022-02-28](https://ocw.mit.edu/courses/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/mitres-6-033s09_part_iierrata2022-02-28.pdf)，3 页全部文字已读；书页 9–18、9–73、9–74 的修正用于本页。勘误属于后续核对材料，不冒充 2021 课堂已经展示。
- PDF 第 2 页直接给出 [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/)。本页对教材的中文改写、图意分析和明确标记的校订依同许可提供；不是逐句翻译或官方勘误。教材图只用于本地核验，本页未嵌入原图。
- [2021 Distributed Transactions FAQ](http://nil.csail.mit.edu/6.824/2021/papers/chapter9-faq.txt)，完整读取 310 行；[2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-2pc.txt)，完整读取 309 行。课程自有内容依据课程主页的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名。
