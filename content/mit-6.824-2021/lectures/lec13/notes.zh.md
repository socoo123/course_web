---
source: MIT 6.824 Spring 2021 L13 全部英文字幕、讲义、FAQ；Saltzer 与 Kaashoek Chapter 9 指定五节及官方 Part II 勘误
license: 自主学习提炼；教材相关改写依 CC BY-NC-SA 3.0 US，课程自有讲义与 FAQ 为 CC BY 3.0 US；视频独立元数据标注 CC Attribution，版本未明。
status: 按 2021 课程梳理。分组期间有字幕缺口，未回听音轨。以下顺序图和故障推演为自学改绘，不是实验测量。
---

# L13 分布式事务：账上只有 20，审计为什么报 21？

从 `x` 往 `y` 转 1 元。两个账户原来各有 10 元，转完是 9 和 11。两台服务器都没坏，转账也只做了一次。审计员拿着两张真实的余额回单，报出的总数却是 **21 元**。该重试转账、重做审计，还是再加一个副本？

先把审计当成一个事务 R，把转账当成另一个事务 T。下面沿用录像中的转账方向，另为故障实验编了事务号。请先写下 R 排在 T 之前、之后各能报多少，再看两次读之间发生了什么。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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

<form class="rag-reel" id="audit-window" tabindex="-1" aria-labelledby="audit-window-title">
<div class="rag-toolbar">
<strong id="audit-window-title">每张回单都对，合起来呢？</strong>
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
<figure class="diagram" id="audit-window-full" title="全图 · 一张回单取早了，一张取晚了"><img src="assets/diagrams/audit-window.svg" width="456" height="406" alt="R 先读 x 为 10，T 完整转账，R 再读 y 为 11，合计 21。" /></figure>
<p><strong>一张回单取早了，一张取晚了</strong>R 若在转账前，只能报 10 和 10；若在转账后，只能报 9 和 11。报 10 和 11 的问题出在两次取样之间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="audit-window-1" title="1 / 3　先把 x 抄在纸上"><img src="assets/diagrams/audit-window-1.svg" width="456" height="406" alt="左侧审计仅读取 x 的旧值 10。" /></figure>
<p><strong>先把 x 抄在纸上</strong>R 读到 x 为 10。此刻停止审计，转去运行另一笔事务。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="audit-window-2" title="2 / 3　让转账完整地做完"><img src="assets/diagrams/audit-window-2.svg" width="456" height="406" alt="T 把两项余额从 10、10 改为 9、11。" /></figure>
<p><strong>让转账完整地做完</strong>T 扣 1 再加 1，一起提交。即使实现了完美的全有或全无，这一步仍然合法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="audit-window-3" title="3 / 3　沿用旧回单"><img src="assets/diagrams/audit-window-3.svg" width="456" height="406" alt="两张回单相加为 21，两种串行位置都解释不了。" /></figure>
<p><strong>沿用旧回单</strong>R 接着读 y，得到 11。即使分别读到的都是已提交值，也不能把它们当作同一次审计的结果。</p>
</div>
</div>
</form>

## 1. 先分清三份契约

把刚才的案子分成三种报警。**余额回单拼不起来**，先查审计的隔离；**扣款永久成功、入账永久取消**，查共同决定；**账没错，换主后却找不到决定**，查状态怎样保存和接替。前一例要重新取得一致的审计视图，重做转账反而可能再扣一次钱。

| 问题 | 典型机制 | 需要证明的对象 |
| --- | --- | --- |
| 多个事务互相看到了什么 | 2PL 等并发控制 | 整个读写历史能否由一个串行事务顺序解释 |
| 多个分片是否共同完成本事务 | 2PC 等原子提交 | 是否可能一方最终提交、另一方最终撤销 |
| 一个角色坏了以后能否继续服务 | Raft 等状态机复制 | 同一逻辑状态能否由其余副本一致地接替 |

**原子提交不自动提供隔离，复制也不自动把多个分片合成一个事务。** 机制组合正确，要分别建立这三份证明，再检查它们交接时保存了什么状态。

回到课堂：[列出两个串行位置](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t0720)，再看[两种错误交错](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t0960)。如果把审计整个插在扣款和入账之间，还会得到 `9+10=19`。教材的独立论证与勘误见[课程资料](#/c/mit-6.824-2021/lec/lec13?v=materials)。

## 2. 可串行化证明，必须把读到的值也算进去

只检查最后 `x+y` 没变并不够。一个审计事务可能在中间读到混合状态，发出错误告警，随后数据库最终又恢复正确总和。

一个实用的检查流程是：

1. 写出事务边界，明确每个事务包含哪些读与写。
2. 写出每次读的返回值与最终写入效果。
3. 寻找一个能同时解释这些观察的串行顺序。
4. 若系统另承诺真实时间顺序，再加入“先完成者不能排到后来才开始者后面”的约束。

不要把“每个 Get/Put 都线性一致”替换成第 3 步。单操作原子边界与多操作事务边界不同。

### 2.1 2PL 的一个短证明

下面是编者推导，用于理解一般 2PL 为什么足以阻止冲突环。令 $L(T)$ 为事务 T 取得最后一把锁的时刻。

如果 T 的某个冲突访问在 U 的同对象访问之前，那么 U 必须等 T 释放保护该对象的锁后才能取得它。在 2PL 中，T 释放任何锁时已经过了自己的锁点，而 U 的这次取锁不晚于自己的锁点，因此：

$$
T\rightarrow U\quad\Longrightarrow\quad L(T)<L(U).
$$

若冲突关系构成环，就得到 $L(T_1)<L(T_2)<\cdots<L(T_1)$，矛盾。于是冲突顺序没有环，可以沿其拓扑顺序解释执行。

这个推导假设相关访问都受正确的冲突锁保护；不能拿它证明未覆盖的访问同样安全。它也只解决顺序问题：若要防止读到后来撤销的写，还需相应的持锁到事务结束纪律。本讲直接采用所有锁都持有到结束的 strong strict 版本。

<form class="rag-reel" id="lock-order" tabindex="-1" aria-labelledby="lock-order-title">
<div class="rag-toolbar">
<strong id="lock-order-title">用哪一个时刻给冲突排序？</strong>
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
<figure class="diagram" id="lock-order-full" title="全图 · 锁点给出单向次序"><img src="assets/diagrams/lock-order.svg" width="456" height="406" alt="蓝色两行代表 T 持有的两把锁，紫色 U 在 T 解锁后取得 x。" /></figure>
<p><strong>锁点给出单向次序</strong>T 一直护住 x，期间还拿到了 y。U 只有取得 x 才能使用它，因此 U 的锁点一定更晚。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lock-order-1" title="1 / 3　先锁 x"><img src="assets/diagrams/lock-order-1.svg" width="456" height="406" alt="T 已经持有 x，还不知道何时取齐。" /></figure>
<p><strong>先锁 x</strong>只要 T 的锁集合还在增长，就不能把第一次加锁当作最后一次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lock-order-2" title="2 / 3　锁点落在取 y 处"><img src="assets/diagrams/lock-order-2.svg" width="456" height="406" alt="取 y 的时刻标 L(T)，右边仍有持锁区间。" /></figure>
<p><strong>锁点落在取 y 处</strong>T 只访问 x、y。按课堂的规则，两把锁都留到 T 结束。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lock-order-3" title="3 / 3　让 U 也来取 x"><img src="assets/diagrams/lock-order-3.svg" width="456" height="406" alt="等待虚线终于 T 释放 x，U 的紫色持锁条从其后开始。" /></figure>
<p><strong>让 U 也来取 x</strong>把等待时间和持锁时间分开画。即使 U 仅访问 x，它的锁点也已经排在 T 后面。</p>
</div>
</div>
</form>

### 2.2 锁点与提交点不是同一个时间

最后一把锁取得后，事务仍可能运算、检查业务条件、记录日志，甚至等待跨机器提交。把两点混为一谈，会误解两个成本：长时间执行造成的锁占用，以及 prepared 之后等故障恢复造成的锁占用。

教材允许的读锁提前释放，与课堂分组回答的限制见课程资料 §4.2、§4.3。不能把“读过一次”当成释放依据。

### 2.3 把审计的读取顺序倒过来

[按使用顺序拿锁](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t1440)让条件分支不必提前锁住所有候选项。代价是 R 若先取 y，T 若先取 x，它们连第二把锁都未必拿得到。这里画的是**等谁**，不是上面证明中的**谁先实际访问**。

<form class="rag-reel" id="wait-cycle" tabindex="-1" aria-labelledby="wait-cycle-title">
<div class="rag-toolbar">
<strong id="wait-cycle-title">等待图上有环，反驳了锁点证明吗？</strong>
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
<figure class="diagram" id="wait-cycle-full" title="全图 · 环中是尚未完成的请求"><img src="assets/diagrams/wait-cycle.svg" width="456" height="406" alt="T 持 x 等 R 的 y，R 持 y 等 T 的 x，形成等待环。" /></figure>
<p><strong>环中是尚未完成的请求</strong>两笔事务都想继续取锁，尚未得到一个完整执行历史。此时可选一个未承诺的事务撤销。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wait-cycle-1" title="1 / 3　先各做一步"><img src="assets/diagrams/wait-cycle-1.svg" width="456" height="406" alt="T 和 R 分别持有 x 和 y。" /></figure>
<p><strong>先各做一步</strong>T 先扣款，R 先看入账账户。两者拿的是不同记录的排他锁。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wait-cycle-2" title="2 / 3　第一条边"><img src="assets/diagrams/wait-cycle-2.svg" width="456" height="406" alt="从 T 指向 R 的橙色等待边标为等 y。" /></figure>
<p><strong>第一条边</strong>T 请求 y；箭头从等待者指向持有者 R。只这条边时，R 还可能继续。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wait-cycle-3" title="3 / 3　第二条边"><img src="assets/diagrams/wait-cycle-3.svg" width="456" height="406" alt="红色反向边闭环，可在准备前选 R 撤销。" /></figure>
<p><strong>第二条边</strong>R 反过来要 x。撤销 R，清除影响后放掉 y，T 就能继续。已经投出 YES 的参与者不适用这种单方撤销。</p>
</div>
</div>
</form>

对照[反向取锁](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t1800)和[死锁检测问答](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t1980)。业务只走极少分支时，为什么不一开始就拿齐？可以接着看[分组后的条件分支例子](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t2647)。

## 3. 把 YES 当成一份不可撤回的承诺

2PC 最容易记错的地方，是把 YES 当成一般 RPC 成功响应。它真正表达的是：

> 我已经准备好；无论随后崩溃多少次，都有能力按最终决定提交或撤销，并且在知道决定之前不会私自改变主意。

这要求参与者在回复之前稳定保存至少足以恢复以下内容的信息：事务身份、拟议更新、prepared 状态、协调者定位，以及待恢复的冲突保护。

不变量可以写成：

$$
\text{发出 YES}(T)\Rightarrow\text{可恢复 }T\text{ 的准备状态}.
$$

协调者也有对称义务：

$$
\text{发出 COMMIT}(T)\Rightarrow\text{已持久化提交决定}.
$$

这不是说写入一行字符串就足够；完整记录还必须能定位相关参与者并支持恢复、重试和去重。重点是**先跨过持久化边界，再把承诺交给网络另一端**。

<form class="rag-reel" id="log-before-send" tabindex="-1" aria-labelledby="log-before-send-title">
<div class="rag-toolbar">
<strong id="log-before-send-title">拔两次电：谁要在发消息前留下什么？</strong>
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
<figure class="diagram" id="log-before-send-full" title="全图 · 两条箭头各有一道落盘条件"><img src="assets/diagrams/log-before-send.svg" width="456" height="406" alt="B 先保存 y 的更新与准备状态才答应，TC 稳定记录共同决定后才通知。" /></figure>
<p><strong>两条箭头各有一道落盘条件</strong>只画 B 与 TC；另一参与者 A 的 YES 也是提交前提。可试着把任一条消息挪到对应记录上面，再在中间断电。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-before-send-1" title="1 / 3　B 先留下足够信息"><img src="assets/diagrams/log-before-send-1.svg" width="456" height="406" alt="B 留下待决记录，此时还未发票。" /></figure>
<p><strong>B 先留下足够信息</strong>TID 41 的入账要安装 y=11。写好拟议值、准备状态、锁和查询线索，才能在重启后继续。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-before-send-2" title="2 / 3　网络把承诺带走了"><img src="assets/diagrams/log-before-send-2.svg" width="456" height="406" alt="YES 已经离开 B，B 要能恢复同一承诺。" /></figure>
<p><strong>网络把承诺带走了</strong>从这条箭头起，B 即便重启也不能把 y 当作空闲。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-before-send-3" title="3 / 3　TC 也有一道门槛"><img src="assets/diagrams/log-before-send-3.svg" width="456" height="406" alt="TC 在发送 COMMIT 41 之前已经记下决定。" /></figure>
<p><strong>TC 也有一道门槛</strong>收齐 A、B 的 YES 后，先稳定写下提交决定，哪怕刚通知一方就崩溃，也能重发相同结果。</p>
</div>
</div>
</form>

分别回看[B 重启](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t3420)和[协调者重启](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t3600)。前者要恢复执行能力，后者要恢复唯一决定。

## 4. 为什么 prepared 超时不能自行 abort

考虑 B 的局部状态：它已答 YES，之后没有收到任何消息。

- 历史 H1：所有人都答 YES，协调者已决定 commit，A 已收到；发给 B 的消息丢了。
- 历史 H2：A 答 NO，协调者决定 abort，但发给 B 的消息丢了。

<form class="rag-reel" id="silent-vote" tabindex="-1" aria-labelledby="silent-vote-title">
<div class="rag-toolbar">
<strong id="silent-vote-title">只凭 B 的超时能排除哪条历史？</strong>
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
<figure class="diagram" id="silent-vote-full" title="全图 · 两种决定对 B 看起来一样"><img src="assets/diagrams/silent-vote.svg" width="456" height="406" alt="同样的 YES 后无回音，可以对应 A 已提交或 A 已拒绝。" /></figure>
<p><strong>两种决定对 B 看起来一样</strong>从同一段本地记录出发，两种结局都可能。恢复后要先保护 y，再等能够证明决定的消息。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="silent-vote-1" title="1 / 3　只读本地记录"><img src="assets/diagrams/silent-vote-1.svg" width="456" height="406" alt="B 已投票并发生超时。" /></figure>
<p><strong>只读本地记录</strong>先不要猜协调者的情况。B 的事实只有：准备完成，发了 YES，此后没有收到结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="silent-vote-2" title="2 / 3　假设 B 自行撤销"><img src="assets/diagrams/silent-vote-2.svg" width="456" height="406" alt="左支 A 已提交，排除单方撤销。" /></figure>
<p><strong>假设 B 自行撤销</strong>如果 A 已经提交，B 的撤销就会留下永久的半笔转账。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="silent-vote-3" title="3 / 3　再假设 B 自行提交"><img src="assets/diagrams/silent-vote-3.svg" width="456" height="406" alt="右支 A 拒绝，排除单方提交，两支在 B 处无法区分。" /></figure>
<p><strong>再假设 B 自行提交</strong>A 也可能根本没有同意。这条历史又排除了单方提交。</p>
</div>
</div>
</form>

B 在这两条历史中的局部观察可以完全相同。若超时就 abort，在 H1 中会与 A 冲突；若超时就 commit，在 H2 中会违背共同决定。

所以基本协议只能保留 prepared 状态并查询／等待。**超时提供的是“不知道结果”的证据，不是“结果为撤销”的证据。**

这个反例比“协调者是单点”更精确：阻塞来自参与者已经作出不可撤回的承诺，却缺少能确定最终决定的信息。复制协调者有助于找回信息，但不能让失去多数的复制组凭空继续。

比较[TC 未收全票时的超时](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t3720)和[B 发过 YES 后的阻塞](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t3960)。同一句“没回音”，权限完全相反。

## 5. 用状态边界审查每一个超时

| 所处状态 | 可以做的决定 | 不能省略的条件 |
| --- | --- | --- |
| 参与者尚未答 YES | 可拒绝／撤销本事务 | 迟到 PREPARE 不能复活已撤销工作 |
| 协调者尚未作出提交决定 | 可因 NO 或超时选择 abort | 之后不能再发送相矛盾的 COMMIT |
| 参与者已 prepared、决定未知 | 恢复保护，重试询问 | 不能仅靠超时自行选 commit 或 abort |
| 协调者已持久决定 commit | 重复同一个决定 | 不能因 ACK 超时反悔 |
| 参与者已完成最终决定 | 对重复消息给一致结果 | 再次处理不能重复业务效果 |

表中的“可撤销”不是“可以什么都不记录”。究竟用显式 abort 记录、缺省状态还是其他表示，需要与迟到消息、TID 唯一性和记录回收一起设计。教材的不同 presumed 变种见课程资料 §5.5。

### 5.1 安全遗忘是另一份协议

“已经写进数据库”不代表协调者可以删掉唯一结果记录。仍有 prepared 参与者可能尚未收到结果。收到全部最终确认后，协调者才知道它们不再依赖该记录查询决定。

同样，“这条请求我不记得了”无法自行区分从未见过、已撤销、已提交并回收。协议必须规定缺省含义，不能让恢复路径临时猜。

### 5.2 恢复锁，不是恢复一把内存 Mutex

重启后，不能先开放数据库，再慢慢发现某些记录原来被 prepared 事务占用。正确顺序是先根据稳定事务状态重建保护，再接收可能冲突的新工作。

锁的数据结构可以重新创建，但它保护的未决承诺不能消失。与单机“恢复时处理所有未决事务、恢复完再开放服务”的区别见课程资料 §4.5。

## 6. 多数只能替代副本，不能替代业务参与者

假设事务涉及三个分片组，每组有三个副本。每个组内部两个副本形成多数，能代表该**逻辑分片**持久保存准备结果。事务仍需要三个逻辑分片都准备好，不能只取得其中两个组的承诺。

<form class="rag-reel" id="quorum-levels" tabindex="-1" aria-labelledby="quorum-levels-title">
<div class="rag-toolbar">
<strong id="quorum-levels-title">三个分片，每组两台同意就够了吗？</strong>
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
<figure class="diagram" id="quorum-levels-full" title="全图 · 每列数字都要带单位"><img src="assets/diagrams/quorum-levels.svg" width="456" height="406" alt="扣款、入账、记账各有三个副本，每组两台已形成该组的准备证据。" /></figure>
<p><strong>每列数字都要带单位</strong>实心点表示已按组内复制规则保存准备结果的副本，箭头右侧才是事务需要的逻辑票。图中假定三个分片都必需。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="quorum-levels-1" title="1 / 4　先看一组"><img src="assets/diagrams/quorum-levels-1.svg" width="456" height="406" alt="扣款组三个点中两个为实心，只有本组已准备。" /></figure>
<p><strong>先看一组</strong>扣款组多数确认准备，这里把任期、日志提交规则等组内细节折叠为一次有效确认。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="quorum-levels-2" title="2 / 4　再拿一组"><img src="assets/diagrams/quorum-levels-2.svg" width="456" height="406" alt="前两组成功，记账组未形成多数。" /></figure>
<p><strong>再拿一组</strong>入账组也准备好。记账组只有一台留有记录，尚不能代表该组。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="quorum-levels-3" title="3 / 4　换单位就错了"><img src="assets/diagrams/quorum-levels-3.svg" width="456" height="406" alt="第三组缺多数，不能用前两组代替。" /></figure>
<p><strong>换单位就错了</strong>两票占三组的多数，但缺的是一项业务工作，不是同项工作的冗余副本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="quorum-levels-4" title="4 / 4　所有逻辑参与者到齐"><img src="assets/diagrams/quorum-levels-4.svg" width="456" height="406" alt="三组各自得到有效的组内多数，汇成三份准备承诺。" /></figure>
<p><strong>所有逻辑参与者到齐</strong>最后一组也按复制协议确认准备，TC 现在才具备按全票决定提交的条件。</p>
</div>
</div>
</form>

把提交条件分成三层，逐层问：

- **可用性**：每个必要的参与者现在都能作答吗？
- **组内复制**：每一组是否按复制协议保住了自己的准备状态？
- **组间提交**：协调者有没有收齐所有必要参与者的同意，并让各组遵循同一决定？

Raft 的多数改变了一个角色如何容忍物理故障，没有把 2PC 的全体逻辑参与者条件改成多数。

在[复制每个角色](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t4080)的结构里，真正要数的是[不同的工作，还是同一份工作的副本](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t4200)。多一个 Raft 组能帮忙保存 TC 的决定，但不能替代任何一份必需的业务工作。

## 7. 成本要看锁持有时间，不只看消息轮数

简单 2PC 路径包含准备与决定传播，并需要持久化。教材的 $3N$ 消息只是排除业务 RPC 和最终 ACK 的正常路径计数，不能拿它估算包含复制、重试的完整系统开销。

更关键的是事务从取得第一把锁起，可能一直占用热点记录，直到业务操作、准备和最终决定都结束。某个协调者故障会把已有等待链继续拉长。

因此设计讨论常围绕缩短事务、减少跨分片范围、缩短 prepared 等待、提高协调者和参与者可用性展开；这些目标与放弃安全条件不是一回事。课堂“1 ms 约一千次”的串行估计，也不是可并发系统的吞吐上限。

## 8. 与新版分片实验的衔接

本讲适合训练三件事：识别谁有服务权、判断哪一步已经形成不可撤回承诺、明确崩溃后必须恢复什么。它不是实验实现模板。

**2PC 不是 2026 Lab 5 A–C 的要求。** 不要把 2021 录像中的 Lab 4、复制 shardmaster 或通用事务接口移植为新版要求。新版具体迁移、控制器恢复与配置并发边界见[实验接口桥接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes)。迁移服务权、事务原子提交与 Raft 成员变更是三个不同问题。

官方讲义另有“锁协议可能拒绝合法历史”和最终记录回收的短例子，没有全部出现在录像中；对应补充见课程资料 §4.3、§5.4–5.5，不插入课堂时间线。

## 9. 自测

### 题 1：所有单独读写都线性一致，为什么仍要事务？

<details><summary>答案</summary>

因为两个读之间可以插入另一个事务的写。每个调用都得到合法的单时刻值，两个值组合后却不属于任何完整事务状态。必须检查多操作边界，而不是只证明单调用。

</details>

### 题 2：参与者刚回复 YES 就崩溃，恢复后只等 COMMIT 可以吗？

<details><summary>答案</summary>

不够。它必须先恢复 prepared 身份、拟议修改和冲突保护，再等待或询问结果。否则 COMMIT 到达前的新事务可能已经使用这些记录，或者原修改已无从恢复。

</details>

### 题 3：协调者决定提交，给一半参与者发送成功，另一半超时，能否改成 abort？

<details><summary>答案</summary>

不能。已经持久形成并可能传播的提交决定不能反悔。应重发同一决定，直到参与者恢复并获知；ACK 超时不是改变事务结果的许可。

</details>

### 题 4：2PL 有死锁，是否说明它不能保证可串行化？

<details><summary>答案</summary>

不是。可串行化是安全性；能否及时完成是进展性。死锁检测和撤销可以处理等待环，但撤销必须先恢复影响再释放保护，也不能随意撤销已经 prepared 的分布式事务。

</details>

### 题 5：一个分片副本组已经多数同意，能否跳过不响应的另一个分片？

<details><summary>答案</summary>

不能。多数代表同一个分片的冗余副本，不代表另一个分片负责的不同业务工作。必要逻辑参与者仍须全部准备。

</details>

### 题 6：看到教材反例与锁规则矛盾，应该怎么办？

<details><summary>答案</summary>

先实际核对页面和勘误，再把数据访问与取锁／释放时机一起列出。Chapter 9 的 9–73 确有把盲写目标 Y 改成 X 的官方勘误；即便修正，也要区分一般 2PL 与本讲 strong strict 版本，不能仅凭三行读写断言所有 2PL 都禁止。

</details>

### 迁移题：机票已经出票，旅馆只查到 YES，用户能换一家再订吗？

<details><summary>先说缺的是哪种证据</summary>

若两站确实参加同一笔正确的 2PC，出票是该事务已提交的可靠证据，就不应另订一间。旅馆须按原 TID 恢复预留、向可信的决定来源查证并完成同一事务。只有客户端看到的“超时”，不能证明出票或取消；改用一个新 TID 可能造成两间预订。若两站只是各自独立的普通下单接口，连“机票能证明共同决定”的前提也不存在。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–12:00 | [一笔转账里的两类失败](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t0000) |
| 12:00–24:00 | [怎样证明并发执行像某个串行顺序？](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t0720) |
| 24:00–47:00 | [两阶段锁：防止交错，处理死锁](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t1440) |
| 47:00–57:00 | [两阶段提交：说了 YES 以后还能撤回吗？](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t2820) |
| 57:00–68:00 | [参与者重启，协调者失联，谁还记得决定？](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t3420) |
| 68:00–81:29 | [复制和原子提交能不能互相替代？](#/c/mit-6.824-2021/lec/lec13?v=draft&section=t4080) |

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021 L13；全部英文原语言 ASR 已读，包含 74:00 之后问答；分组字幕缺口与原片取样说明见[中文译稿](#/c/mit-6.824-2021/lec/lec13?v=draft)。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-2pc.txt)与 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/chapter9-faq.txt)，分别完整读取 309、310 行。
- Saltzer、Kaashoek，Chapter 9，§9.1.5、§9.1.6、§9.5.2、§9.5.3、§9.6.3；页码、图像核验、2022 官方勘误和许可详见课程资料。本页证明、故障历史与自测为编者重新组织的学习内容。
- 教材相关改写采用 [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/)，与作者教材许可一致；课程自有文字依据 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名。
