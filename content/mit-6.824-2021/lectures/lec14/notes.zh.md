---
source: MIT 6.824 Spring 2021 L14 Spanner；2021 英文字幕、原版讲义／FAQ、OSDI 2012 Spanner 论文
license: 自主中文学习笔记；课程自有文本 CC BY 3.0 US。论文未验证全文译权，视频独立元数据为 CC Attribution 标签但版本未明。
status: 依据 2021 课堂、讲义及 2012 论文。分组讨论不能从字幕恢复，未核音。数值推演是自拟的离散时间示例，不是线上性能数据。
---

# L14 Spanner：时钟已经走到 125，为什么不能读 120？

屏幕上显示“转账成功”。你立刻通知异地同事查账，最近的副本也在线。假设写的提交时间戳为 **110**，查账选 **120**，副本连时钟下界都到了 **125**。同事能直接读这个副本吗？

把问题拆成两张纸条。第一张交给时钟：为什么后发起的查询不会选到 109？第二张交给副本：这台机器能否证明自己收齐了截至 120 的历史？**一张纸条不能替另一张签字。** 以下上界选时按课堂模型说明；原论文多组提交还会取更大的值。

## 1. 先把五个问题分给五种机制

Spanner 的难点不是缺少一个万能协议，而是几种机制的保证必须正好衔接。

| 问题 | 主要机制 | 它单独不负责什么 |
|---|---|---|
| 同一分片的多副本如何认同日志 | Paxos 复制组 | 不自动原子提交另一个分片 |
| 多个分片怎样共同接受或放弃一笔写 | 2PC，协调者和参与者状态复制 | 不单独防止并发事务读到不一致状态 |
| 冲突读写怎样隔离 | 两阶段锁，持锁到提交相关阶段完成 | 不让任意滞后 follower 自动拥有最新数据 |
| 无锁多次读怎样观察同一状态 | 统一快照时间戳、MVCC、safe time | 仅有版本号不保证真实时间顺序 |
| 已完成写与后来读的实时关系 | TrueTime 上下界、开始规则、commit wait | 不能代替消息传递和日志应用 |

先跟[客户端缓冲写](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t0780)走到[组内复制准备和决定](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t1200)。实际发送方式、prepare 下界和等待位置见[课程资料 §4](#/c/mit-6.824-2021/lec/lec14?v=materials)。接着把读账户的动作拿出来：如果它属于转账，就要走带锁的读写路径；若声明只查账，则有机会固定一张快照。

### 先验一张快照：能否沿用上讲的余额？

令 T1 在时间戳 10 留下 `(9,11)`，T2 在 20 又转一元，留下 `(8,12)`。T3 在 15 查账，第一次读和第二次读之间，T2 完成。假定副本已经能够服务各次指定的快照。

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

<form class="rag-reel" id="version-cut" tabindex="-1" aria-labelledby="version-cut-title">
<div class="rag-toolbar">
<strong id="version-cut-title">第二次读能不能取更新的 y？</strong>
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
<figure class="diagram" id="version-cut-full" title="全图 · 查询只选一次截点"><img src="assets/diagrams/version-cut.svg" width="456" height="406" alt="时间戳 10 的两行是 9、11，20 的两行是 8、12；读 15 两次都向左。" /></figure>
<p><strong>查询只选一次截点</strong>虚线固定在 15。两行分别从截点向左找最近的已提交版本，而不是各读一次当前最大版本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="version-cut-1" title="1 / 3　先读 x"><img src="assets/diagrams/version-cut-1.svg" width="456" height="406" alt="时间戳 15 左侧的 x 为 9。" /></figure>
<p><strong>先读 x</strong>x 在 15 之前最近的版本是 10，返回 9。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="version-cut-2" title="2 / 3　故意追最新"><img src="assets/diagrams/version-cut-2.svg" width="456" height="406" alt="错误红箭头从 15 向右指向 y 的版本 20。" /></figure>
<p><strong>故意追最新</strong>读 y 时转账已做完。如果跟着最新版本走，得到 12，合计会多 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="version-cut-3" title="3 / 3　仍按 15 读"><img src="assets/diagrams/version-cut-3.svg" width="456" height="406" alt="蓝线截点不动，两个左向箭头都落到时间戳 10。" /></figure>
<p><strong>仍按 15 读</strong>即使后来已经写过 y，本次查账仍读 11。要求保留历史版本的原因就在这里。</p>
</div>
</div>
</form>

对照[每次读最新的反例](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t1800)与[T3 应放在哪儿](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t2100)。三笔事务里查询排第二，不要照事务编号排序。

## 2. 三个最容易混淆的时刻

对写事务 W，至少要区分：

1. **逻辑时间戳 $s_W$**：版本在串行历史中的位置。
2. **对外完成的真实时刻 $c_W$**：客户端何时可以知道操作已完成。
3. **某副本应用完成的时刻 $a_r$**：它何时拥有足够完整的数据状态。

前两者由 commit wait 约束；第三个由复制和事务处理进度约束。把本地时钟拨到未来，既不会令磁盘上突然出现日志，也不会让一笔 prepared 事务自动决定提交。

### 2.1 不变量 A：已完成事务的时间戳在真实过去

在允许 W 对外完成前，系统确认：

$$
s_W<TT.now().earliest\le \text{此刻真实时间}.
$$

因此 $s_W<c_W$。这里的“完成”不能提早到协调者刚刚持久化 commit 决定的瞬间。

<form class="rag-reel" id="earliest-gate" tabindex="-1" aria-labelledby="earliest-gate-title">
<div class="rag-toolbar">
<strong id="earliest-gate-title">哪一个端点必须越过 110？</strong>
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
<figure class="diagram" id="earliest-gate-full" title="全图 · 用上界选，用下界验"><img src="assets/diagrams/earliest-gate.svg" width="456" height="406" alt="依次出现区间 100 到 110、110 到 113、111 到 115；最后一次才严格超过 110。" /></figure>
<p><strong>用上界选，用下界验</strong>一开始的右端是 110。紫线固定不动，随时钟推进，必须等到整个新区间都在它右边，才能确认过去。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="earliest-gate-1" title="1 / 3　在允许区间里取最大值"><img src="assets/diagrams/earliest-gate-1.svg" width="456" height="406" alt="第一次调用的右端点在时间 110。" /></figure>
<p><strong>在允许区间里取最大值</strong>按课堂简化条件，提交戳取 110。真实时间可能只有 101，也可能已到 110。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="earliest-gate-2" title="2 / 3　右端再大也不够"><img src="assets/diagrams/earliest-gate-2.svg" width="456" height="406" alt="第二行的左端仍与 110 重合。" /></figure>
<p><strong>右端再大也不够</strong>新区间的右端到了 113，但真实时间依然可能正好是 110。不能用大于等于代替严格大于。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="earliest-gate-3" title="3 / 3　检查左端"><img src="assets/diagrams/earliest-gate-3.svg" width="456" height="406" alt="第三条时间带整体在竖线之后。" /></figure>
<p><strong>检查左端</strong>第三次最早也已到 111。若提交记录等其余条件已满足，才可对外完成。</p>
</div>
</div>
</form>

从[区间契约](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t3900)到[现场改正的不等号](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t4080)，分别检查“现在不晚于哪个数”和“现在肯定晚于哪个数”。

### 2.2 不变量 B：后启动的读不能被排进更早的过去

设只读事务 R 在真实时间 $b_R$ 开始，并用简单规则在开始后选择 $s_R=TT.now().latest$。由于 TrueTime 区间包含真实时间，$b_R\le s_R$。

若 W 先完成，R 后开始，便有

$$
s_W<c_W<b_R\le s_R.
$$

这条短链就是实时先后进入快照顺序的桥梁。R 与 W 并发时，中间的严格先后条件不成立，允许两种串行次序；允许的是整个事务选一种次序，不是每个键各选一种。

在[课堂区间 [1,10]](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t4200)中取 10，之后等下界越过 10。若稍后查询的区间是 `[10,12]`，即便左端仍贴着 10，读时间戳也会取 12。若把写也改为 12 呢？[试着反驳两个 12 的题设](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t5100)。

### 2.3 不变量 C：快照不能漏掉尚未到达的历史

选好 $s_R$ 后，每个被访问副本还必须满足

$$
s_R\le t_{safe}.
$$

只有这时才从已提交版本中选出不晚于 $s_R$ 的最新版本。同一事务在每个键上使用同一个 $s_R$。

**A、B 解决“该看哪段历史”，C 解决“这里的那段历史是否完整”。** 外部一致性需要这些约束与写侧隔离、统一提交一起成立。

## 3. 两个最小反例，比背术语更有用

### 3.1 去掉 commit wait：写已完成，却被后来的读排到未来

编者构造一个数值例子：真实时间只有 101，写 W 的时钟返回 `[100,110]`，于是选 $s_W=110$。若它马上在真实时间 102 回复完成，之后真实时间 103 启动的读 R 获得 `[102,104]`，就会选 $s_R=104$。

<form class="rag-reel" id="no-commit-wait" tabindex="-1" aria-labelledby="no-commit-wait-title">
<div class="rag-toolbar">
<strong id="no-commit-wait-title">区间都没报错，顺序怎么还能反过来？</strong>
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
<figure class="diagram" id="no-commit-wait-full" title="全图 · 真实时间与版本次序倒置"><img src="assets/diagrams/no-commit-wait.svg" width="456" height="406" alt="真实事件为 101 选时、102 回复、103 启动读，选出的版本顺序却是 104 的读在 110 的写前。" /></figure>
<p><strong>真实时间与版本次序倒置</strong>上下两条轴各按自己的数值从小到大排列。上面是 W 已完成才启动 R，下面却是先读后写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="no-commit-wait-1" title="1 / 3　先在快钟上写"><img src="assets/diagrams/no-commit-wait-1.svg" width="456" height="406" alt="上轴 101 发起选时，下轴写落在 110。" /></figure>
<p><strong>先在快钟上写</strong>区间包含真实时间 101；取 110 作为写的时间戳本身没有违反简化规则。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="no-commit-wait-2" title="2 / 3　假设不等就回复"><img src="assets/diagrams/no-commit-wait-2.svg" width="456" height="406" alt="上轴红点表示提早对外完成。" /></figure>
<p><strong>假设不等就回复</strong>在 102 告诉客户端成功。这个对外承诺正是反例故意删掉等待后制造的错误。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="no-commit-wait-3" title="3 / 3　再由另一台机器读"><img src="assets/diagrams/no-commit-wait-3.svg" width="456" height="406" alt="上轴 R 在 W 后，下轴 R 排在 W 前。" /></figure>
<p><strong>再由另一台机器读</strong>103 开始，区间为 102 到 104。读正确地取了上界，却读不到已收到成功回复的写。</p>
</div>
</div>
</form>

两个区间都可以合法包含当时真实时间，MVCC 也可以完全正确地按时间戳取版本；错误在于 W 已经完成，R 却被安排在 W 前面。**仅选 latest 不够，必须等所选提交时间戳成为确定的过去。**

### 3.2 去掉 safe time：时钟完全正确也会漏数据

W 的提交时间戳是 110，已经正确等待并对外完成。R 后启动，选 120。本地副本只应用到 100，最新可见数据仍是旧值。

若它直接从“本地已有版本”中选择不晚于 120 的最新版本，就会返回旧值。即使 `TT.after(120)` 为真，也不能修复这个错误。副本必须证明 120 之前不会再有影响快照的提交到来。

<form class="rag-reel" id="replica-lag" tabindex="-1" aria-labelledby="replica-lag-title">
<div class="rag-toolbar">
<strong id="replica-lag-title">把开头两张纸条交给同一个副本</strong>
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
<figure class="diagram" id="replica-lag-full" title="全图 · 125、120、110 各指什么"><img src="assets/diagrams/replica-lag.svg" width="456" height="406" alt="墙钟下界 125，远端与追平后的本地都具备版本 110，安全前缀达到 120。" /></figure>
<p><strong>125、120、110 各指什么</strong>蓝色竖标表示该副本已知完整到 120，不是一条业务写。这里假设旧版本未回收、没有其他未决事务。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="replica-lag-1" title="1 / 3　只给时钟证明"><img src="assets/diagrams/replica-lag-1.svg" width="456" height="406" alt="远端有 110 的写，本地尚无该版本。" /></figure>
<p><strong>只给时钟证明</strong>就算本地早已确信 120 过去了，日志里仍可能只见到 100 的旧值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="replica-lag-2" title="2 / 3　补上已知的写"><img src="assets/diagrams/replica-lag-2.svg" width="456" height="406" alt="本地出现 110 的版本，尚无到 120 的完整性标记。" /></figure>
<p><strong>补上已知的写</strong>110 出现了，但若只追到这里，还不能排除别的提交，例如时间戳 115 的覆盖。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="replica-lag-3" title="3 / 3　等到安全前缀"><img src="assets/diagrams/replica-lag-3.svg" width="456" height="406" alt="本地蓝色进度竖标已经到达快照时间。" /></figure>
<p><strong>等到安全前缀</strong>当 safe time 推至 120，且没有其他更近的版本，才返回 110 的值，不需要真的存在版本 120。</p>
</div>
</div>
</form>

回听时可以把[时间是否过去](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t5280)与[数据是否完整](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t5400)分成两个问题。两项证据分别由时钟和副本给出。

## 4. 用一个算例理解 prepared 对读取的影响

精确公式与实现改进见课程资料 §5。这里练习使用它，而不是把“跟上日志”误当全部答案。

假设某副本的 Paxos 已应用安全时间为 90，同时有一笔尚未决定的 prepared 事务，下界是 70。

| 状态 | 组级安全时间 | 可以读 80 吗 |
|---|---:|---|
| 已应用到 90，但 prepare 70 未决 | `min(90,69)=69` | 不行 |
| 该事务决定 abort，且结果已应用；无其他 prepared | 可由复制进度约束继续推进 | 达到 80 后可以 |
| 该事务决定在 95 提交，但副本尚未获得并处理结果 | 不能仅凭远端已决定就放行 | 不行 |
| 结果、版本和进度都已正确应用，安全时间达到 95 | 95 | 可以；80 的快照不含 95 的写 |

<form class="rag-reel" id="prepared-frontier" tabindex="-1" aria-labelledby="prepared-frontier-title">
<div class="rag-toolbar">
<strong id="prepared-frontier-title">复制已到 90，为什么 80 仍不可读？</strong>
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
<figure class="diagram" id="prepared-frontier-full" title="全图 · 短的那条进度决定能读到哪儿"><img src="assets/diagrams/prepared-frontier.svg" width="456" height="406" alt="复制与事务管理进度取最小值，准备记录解决并应用到 95 后可读 80。" /></figure>
<p><strong>短的那条进度决定能读到哪儿</strong>紫线为快照 80。对照第二步和第三步：不是让时钟继续走，而是处理那笔仍可能落在 70 至 80 的事务。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prepared-frontier-1" title="1 / 3　只看日志"><img src="assets/diagrams/prepared-frontier-1.svg" width="456" height="406" alt="蓝条跨过 80 到达 90。" /></figure>
<p><strong>只看日志</strong>复制安全时间 90 已经越过快照线。但还有另一道限制。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prepared-frontier-2" title="2 / 3　加一条未决记录"><img src="assets/diagrams/prepared-frontier-2.svg" width="456" height="406" alt="橙线止于 69，决定下方绿色安全前缀也只有 69。" /></figure>
<p><strong>加一条未决记录</strong>prepare 下界 70 表示仍可能恰在 70 提交。在离散刻度上只能保证到 69。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prepared-frontier-3" title="3 / 3　把最终决定应用进来"><img src="assets/diagrams/prepared-frontier-3.svg" width="456" height="406" alt="橙色限制解除，绿色前缀到达 95，越过 80。" /></figure>
<p><strong>把最终决定应用进来</strong>这笔事务最后在 95 提交。更新与进度都已经应用，未决限制解除，80 可以读，但不含这笔写。</p>
</div>
</div>
</form>

为什么已知某事务最终提交在 95 后，快照 80 可以排除它？因为提交时间已经确定在快照之后，不再存在“它可能在 70–80 间提交”的不确定性。但解除限制必须通过系统的正确状态传播，不能靠客户端猜测。

组级最小值还可能挡住不相干的键。键范围级安全时间是性能改进：缩小必须等待的范围，不是放松快照的完整性要求。

从[副本的安全时间](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t2280)继续到[跨分片问答](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t2460)：假如另一分片还只能读到 75，不能就地把那一半查询改用 75。要等，或在另一台已满足条件的副本继续读 80。

## 5. 故障后，哪些承诺不能丢

### 5.1 普通锁丢失与 prepared 状态丢失不是一回事

尚未 prepare 的事务，可以因 leader 丢失普通读锁而中止重试。进入 prepared 后，参与者已经向协调者作了承诺，恢复时不能忘掉它，然后对同一份数据随意作相反决定。

所以“锁表不逐次复制”和“prepare 需要复制恢复所需的锁与状态”可以同时为真。错误是把前一句扩成“任何事务锁都不需要持久恢复”。

### 5.2 复制协调者缓解阻塞，不改变 2PC 的等待责任

一台 TC 机器故障，复制组可能选新 leader，继续告诉参与者结果。但如果 TC 所在组失去多数、无法证明或推进决定，prepared 参与者不能凭超时自行释放全部约束。

准确表述是：Paxos 把“单机故障”的风险变成“复制组不可用”的风险，显著提升可用性；没有把任何网络分区下的事务进展都变成无条件保证。

### 5.3 旧 leader 的本地读必须有权威证明

Spanner 使用不重叠租约。租约的投票、到期上下界、重启后的承诺都属于证明的一部分。只把代码里的 `isLeader` 设为 true，无法让隔离中的旧 leader 安全回答读。

[课后的旧主追问](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t4920)对应论文附录 A，见课程资料 §6。这是理解“为什么读可以不每次写日志”的前提，不是建议给实验 Raft 随意加一个墙钟超时就绕过共识。

## 6. 性能推理与易错点

**只读不加锁 ≠ 只读永不等待。** 等 safe time、等未决事务、等数据副本追上，仍然都可能发生。区别是只读事务不会靠长期持有读锁来阻止写入。

**复制组多 ≠ 每个请求都快。** 分片让互不干扰的工作并行，跨地域事务仍受网络往返限制。一次 100 ms 的请求流若串行等待，每秒约十次；许多客户端同时提交的集群吞吐是另一个量。

**更准的时钟主要减少等待。** 在误差界始终正确的条件下，界限变宽会让等待增加；错误地报出很窄界限则会破坏证明前提。平均“看起来很准”不能替代界限。

**MVCC ≠ 一般 SI 自动可串行化。** Spanner 写侧还有锁、提交协议和时间戳约束。课堂的快照解释不能用来否定一般 SI 中可能出现的写偏斜。

**最新值 ≠ 一致快照。** 同一查询先后取得两个键各自的最新值，仍可能跨过一笔转账；原因正是上面的 `9+12`。

**最接近客户端的副本 ≠ 总能立刻服务。** 它要足够新，具备所选快照，且历史版本没有被回收。论文中的单组只读事务还有 leader 选时间的实现分支。

**schema change 选未来时间 ≠ 预测工作必然完成。** 选得不够远，正确处理是挡住越过生效边界的操作；可用性下降，不能容许错误结构混用。

讲义还覆盖了课堂未充分展开的 F1 动机、原子时钟硬件说明等；对应课程资料 §2、§3、§8。原讲义中的串行顺序笔误、ε 单位问题和课后问答中的 safe time 混淆，均在那里及译稿中单列校注。

## 7. 自测

### 题 1：只保留 TrueTime，删除 MVCC 可以吗？

<details><summary>答案</summary>

不能直接得到本讲无锁快照读。一个长只读事务期间数据可能被多次改写；若只保存最新值，后半段读不能回到统一的历史快照。可以另选加锁等机制，但那不是这里的性能路径。

</details>

### 题 2：副本的时钟显示 200，能回答快照 150 吗？

<details><summary>答案</summary>

仅凭时钟不能。还要看 safe time 是否至少为 150、相关 prepared 事务是否已经排除影响、所需历史版本是否仍保留。

</details>

### 题 3：事务 A 完成后事务 B 才开始，但机器时钟的返回区间重叠，这是否立即违反外部一致性？

<details><summary>答案</summary>

不会。区间可以重叠。A 完成前已确认其时间戳在真实过去；B 的 latest 又不早于自己的真实开始时间，所以 B 的简单读时间戳仍大于 A 的提交时间戳。需要约束的是选出的时间戳与事件的关系，不是所有时钟区间互不相交。

</details>

### 题 4：不活跃分片长期没有写，是不是永远不能回答新快照？

<details><summary>答案</summary>

不必如此。论文用 MinNextTS 承诺下一个日志位置的时间戳下界；应用到相应日志前缀后，可推进安全时间。承诺受 leader 租约约束，并能周期或按需推进。

</details>

### 题 5：参与者已经 prepared，联系不上 TC，能否超时 abort？

<details><summary>答案</summary>

不能仅凭这个超时自行作相反决定：TC 可能已经记录 commit，只是通知延迟。应通过协议和复制状态恢复结果；若相关组不可用，可能必须等待。复制减少单点故障，不消灭信息缺失。

</details>

### 题 6：两个重叠事务可以按任意先后排列，是否表示读事务每次读都可以自行选择新旧？

<details><summary>答案</summary>

不是。必须存在一个统一的串行位置；同一只读事务使用同一快照时间戳。每个键分别选择先或后，会重新产生跨转账的混合快照。

</details>

### 题 7：论文 Figure 5 曲线一直上升，是否说明 leader 故障没有导致停顿？

<details><summary>答案</summary>

不是。纵轴是累计完成读，斜率才是速率。突然杀 leader 后曲线变平，表示完成率接近零；后续陡升还包含清理积压请求的效果。

</details>

### 题 8：为什么 2026 Lab 5 的分片迁移不必先实现 Spanner 事务？

<details><summary>答案</summary>

它们解决的对象不同。Lab 5 A–C 的基础任务围绕配置和分片服务权的转移、重试与恢复；本讲讨论任意跨分片业务事务的共同提交及快照。理解复制状态、边界和恢复承诺有帮助，但不能把 2PC、TrueTime 或 SQL 当成基础实验要求。5D 则按官方单列的开放扩展理解。

</details>

## 8. 回到学习路线

这讲最值得迁移到个人实验中的思维方式是：**先写清某个阶段作出了什么承诺，再决定它必须在哪里持久化、何时允许下一步、故障后怎样恢复。**

Spanner 的事务承诺、复制组内部日志承诺、分片迁移中的服务权承诺可以相互启发，但不是相同状态机。实验接口以本路线固定的 2026 版本为准，不套用课堂 2021 Lab 3／4 的名称或旧接口。

### 迁移题：密码修改后，为什么异地读不能自己换一张快照？

你收到改密成功通知才打电话请同事验证。两组的安全时间分别是 130 和 115，系统已给本次多组查询选了 120。第二组有个很快的 115 快照，能用吗？

<details><summary>分清查询何时开始与每组何时能回答</summary>

不能把一次查询拆成 120、115 两个截面。电话让先写后读的顺序在数据库外已经成立；commit wait 和选择上界使查询戳晚于这次写，但不证明第二组收齐。第一组可按 120 回答；第二组等安全时间推进，或找别的副本沿用 120。即使已知密码在 110 改过，也不能排除第二组还有一笔 118 的相关更新。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–13:00 | [跨地域的事务先落在哪些组上？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t0000) |
| 13:00–25:00 | [读写事务：把加锁和提交决定交给谁？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t0780) |
| 25:00–43:00 | [只读事务：怎样拿到同一个时间的快照？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t1500) |
| 43:00–60:00 | [时钟偏差会让哪个读排错位置？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t2580) |
| 60:00–82:00 | [TrueTime 怎样用时间区间给提交排序？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t3600) |
| 82:00–97:09 | [课后追问：时间已过，数据到了吗？](#/c/mit-6.824-2021/lec/lec14?v=draft&section=t4920) |

## 引用与来源

- 2021 课堂字幕完整逐段整理见[中文译稿](#/c/mit-6.824-2021/lec/lec14?v=draft)：00:00–25:00 部署与读写事务；25:00–46:00 快照和时钟问题；46:00–54:00 分组切换与缺口；54:00–82:00 TrueTime 和提交等待；82:00–97:09 课后问答。
- 原论文具体章节与已核验图表页码见[课程资料](#/c/mit-6.824-2021/lec/lec14?v=materials)。本页两个数值反例、safe time 算例与自测为编者自行推导，不声称是原课堂例子。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-spanner.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/spanner-faq.txt)，MIT 6.824；课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。
