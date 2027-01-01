---
source: MIT 6.5840 Spring 2026 Lab 1–5；官方起始代码 513cac0aef010750fc74688da8a395974a83cf7a；与 2021 年主讲对读
status: 书面接口导读。固定版本静态核对；算例为编者构造，未运行实验或提供实验实现。
license: 编者自主讲解与绘图；官方实验文字和源码出处见页底。
---

# 五个实验怎么接：从重派一个任务到迁走一把锁

**给同一请求第二次机会，会不会把第一次已经做成的事又做一遍？** 在第一个实验，重复算一个词频桶或许无害。换成抢锁、提交增量、移交分片，就得先说清楚什么东西仍然算“同一次”。

这里读的是 **2026 年五个实验**。2021 第 1 讲说的是当年的四个实验；听到旧编号、旧的 KV 操作名时，不要据此换掉手头的接口。下表从左向右读，最重要的是最后一列。

| 实验与指导 | 入口与产物 | 下一层真正拿走什么 |
|---|---|---|
| [1 · MapReduce](#/c/mit-6.824-2021/lab/mr?v=guide) | `MakeCoordinator`、`Worker`、`Done` | 认识超时、重派和结果发布；后四个实验不导入 MR 调度器 |
| [2 · 单机 KV 与锁](#/c/mit-6.824-2021/lab/kvsrv?v=guide) | `IKVClerk` 的 `Get`、条件 `Put`；`MakeLock` | Lab 4、5 延续业务接口；Lab 5 默认还直接使用单机 KV 存配置 |
| [3 · Raft](#/c/mit-6.824-2021/lab/raft?v=guide) | `Make` 返回 `raftapi.Raft`，消息从 `applyCh` 交付 | Lab 4 用它给任意命令排序；这一层不判断锁归属或键版本 |
| [4 · RSM 与 KV](#/c/mit-6.824-2021/lab/kvraft?v=guide) | `MakeRSM`、`Submit` 与 `StateMachine` | Lab 5 每个数据组复用 RSM，不是把一台 Lab 4 KV 直接搬成控制器 |
| [5 · 分片 KV](#/c/mit-6.824-2021/lab/shardkv?v=guide) | `ShardCtrler` 驱动跨组迁移，`shardgrp` 排序组内操作 | 对外仍是单键读写；一个组的日志序号不能比较两个组的先后 |

这不是五层依次调用的栈。把依赖画成两条路更清楚：**数据路径**用 Lab 3 的共识和 Lab 4 的 RSM 实现 Lab 2 的操作；**配置路径**则由 Lab 5 的控制器访问 Lab 2 的服务。两条路最终在“现在谁能为这个键服务”上相遇。

## 先在纸上接通 Lab 1–3

### Lab 1：任务算了四次，为什么中间文件仍算六份？

`MakeCoordinator(sockname, files, nReduce)` 取 3 个输入文件、`nReduce=2`。`Worker(sockname, mapf, reducef)` 做完一份 Map，要向两列各提供一份中间文件；即使其中一桶空，也占一个逻辑位置。假设第 1 行的 worker 太慢，协调器等了 10 秒又派一次，原 worker 其实没死。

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

<form class="rag-reel" id="lab-map-outputs" tabindex="-1" aria-labelledby="lab-map-outputs-title">
<div class="rag-toolbar">
<strong id="lab-map-outputs-title">第三个 worker 先回来，就可以启动 Reduce 了吗？</strong>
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
<figure class="diagram" id="lab-map-outputs-full" title="全图 · 数格子，不数回执"><img src="assets/diagrams/lab-map-outputs.svg" width="456" height="406" alt="三行两列共六格，中间结果按列汇到两个输出文件。" /></figure>
<p><strong>数格子，不数回执</strong>每行是一个逻辑 Map，每列归一个 Reduce。某一行执行两次，不能给每列多算一次输入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-map-outputs-1" title="1 / 4　先完成两行"><img src="assets/diagrams/lab-map-outputs-1.svg" width="456" height="406" alt="两列各有两个实格和一个待填格。" /></figure>
<p><strong>先完成两行</strong>Map 0 和 2 各给两列一份输入。第 1 行仍空着，哪一列都缺一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-map-outputs-2" title="2 / 4　等十秒，再派一次"><img src="assets/diagrams/lab-map-outputs-2.svg" width="456" height="406" alt="两格待填位置改由新尝试计算，矩阵仍为三行。" /></figure>
<p><strong>等十秒，再派一次</strong>旧 worker 仍可能回来。重派只补第 1 行，没有增加一个新的逻辑 Map。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-map-outputs-3" title="3 / 4　第 1 行完成"><img src="assets/diagrams/lab-map-outputs-3.svg" width="456" height="406" alt="第 1 行补齐，两个桶各有三格。" /></figure>
<p><strong>第 1 行完成</strong>哪怕慢 worker 也交卷，不能把两份相同输入都交给 Reduce。还要防止半成品被看见。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-map-outputs-4" title="4 / 4　读取两列"><img src="assets/diagrams/lab-map-outputs-4.svg" width="456" height="406" alt="每列的三个位置分别汇入 mr-out-0 与 mr-out-1。" /></figure>
<p><strong>读取两列</strong>六份中间输入对应两份最终文件。所有必要输出完成后，协调器才能宣布整个作业结束。</p>
</div>
</div>
</form>

假设原 worker 最后也做完了，物理上最多可由这四次完整执行各生成两份文件，共 8 份；逻辑上仍然只有 `3 × 2 = 6` 个位置。若同一个词只在第 1 份输入出现 5 次，多吃一遍这份输入就会把 5 算成 10。原子改名能避免看到半份文件，不能单靠这个动作证明每个逻辑输入只被消费一次。`Done()` 问的是作业是否结束，不是“是否收到了足够多条完成 RPC”。

对照 [2021 第 1 讲：失联与重派](#/c/mit-6.824-2021/lec/lec01?v=draft&section=t4091)和[重复 Reduce 怎样发布结果](#/c/mit-6.824-2021/lec/lec01?v=draft&section=t4302)。实验用当前目录中的文件、单个协调器和明确的十秒规则；不要把论文的全部故障模型移植进来。接下来改掉一个条件：第二次尝试有共享状态上的副作用。

### Lab 2：两个人都读到空闲，这把锁归谁？

`MakeLock(ck, lockname)` 的底层是 `kvtest.IKVClerk`，锁暴露 `Acquire()` 与 `Release()`。用“空闲／持有人”作纸面例子，不指定存储编码。初始键已存在，版本是 7。甲乙都读到空闲，各自拿 7 尝试写自己的名字。

<form class="rag-reel" id="lab-lock-race" tabindex="-1" aria-labelledby="lab-lock-race-title">
<div class="rag-toolbar">
<strong id="lab-lock-race-title">甲乙读到相同状态，能否各自取得锁？</strong>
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
<figure class="diagram" id="lab-lock-race-full" title="全图 · 只有一张入场券"><img src="assets/diagrams/lab-lock-race.svg" width="456" height="406" alt="甲和乙读到空闲 7，甲成功改为 8；乙和重发的甲都不能再用 7。" /></figure>
<p><strong>只有一张入场券</strong>两次读都没做预留。一个条件写消费了版本 7，甲自己失去回复后再试也不会例外。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-lock-race-1" title="1 / 4　先拆开读和写"><img src="assets/diagrams/lab-lock-race-1.svg" width="456" height="406" alt="两条读路径都从版本 7 出发。" /></figure>
<p><strong>先拆开读和写</strong>两次读都没有改变状态，所以返回相同版本没有问题。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-lock-race-2" title="2 / 4　假设甲先生效"><img src="assets/diagrams/lab-lock-race-2.svg" width="456" height="406" alt="甲的写把锁变为甲占用、版本 8，回程打叉。" /></figure>
<p><strong>假设甲先生效</strong>甲的写把占用者和版本一起改变。丢失的是回复，不是这个更新。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-lock-race-3" title="3 / 4　再轮到乙"><img src="assets/diagrams/lab-lock-race-3.svg" width="456" height="406" alt="乙带 7 的箭头被阻断。" /></figure>
<p><strong>再轮到乙</strong>乙的条件已经落后，不会把甲覆盖成乙。如果两次都是无条件写，就失去了这种限制。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-lock-race-4" title="4 / 4　让甲也重试"><img src="assets/diagrams/lab-lock-race-4.svg" width="456" height="406" alt="甲的重发遇到 8，不能从这份失败回复单独认定持有者。" /></figure>
<p><strong>让甲也重试</strong>甲仍用 7。现在的失败既可与先前成功并存，也可能是别的竞争者先赢。</p>
</div>
</div>
</form>

若乙一开始就收到 `ErrVersion`，它知道自己这次没赢。甲重发才拿到它，Clerk 对外给 `ErrMaybe`。**不确定不等于获准进入临界区，也不等于可以丢下可能已取得的锁。** 现在再假设一次释放也遭遇丢回复，别人又占用了锁。仅仅看到“忙”不能分辨还是不是原来那次持有；释放规则得能说明不会替新持有者开门。详细历史判断见[同值竞争的两种解释](#/c/mit-6.824-2021/lec/update-linearizability?v=notes&section=history-maybe)。

### Lab 3：去掉业务含义，只问哪条记录不会被覆盖

3A 确立任期与选举，3B 复制日志，3C 使相关事实跨重启保留，3D 让已应用前缀可以压缩。`Make(peers, me, persister, applyCh)` 把上层给的交付通道接入 Raft。用本任期的新命令 X 做一次不换主的推演，A、B、C 都已经拥有前缀 40。

<form class="rag-reel" id="lab-current-term" tabindex="-1" aria-labelledby="lab-current-term-title">
<div class="rag-toolbar">
<strong id="lab-current-term-title">Start 返回 41 时，X 已经能影响锁了吗？</strong>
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
<figure class="diagram" id="lab-current-term-full" title="全图 · 把返回值、确认和交付分开"><img src="assets/diagrams/lab-current-term.svg" width="456" height="406" alt="A 和 B 保存第 41 项，A 提交并交付，C 尚缺这一项。" /></figure>
<p><strong>把返回值、确认和交付分开</strong>本例 X 属于当前任期。A 确认 A、B 都保存了 X，推进提交，再向上层交付。C 可以稍后追赶。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-current-term-1" title="1 / 4　提议先落在 A"><img src="assets/diagrams/lab-current-term-1.svg" width="456" height="406" alt="只有 A 的第 41 格出现了 X。" /></figure>
<p><strong>提议先落在 A</strong>三元组说明本地给出索引、任期和领导者判断。现在还没有多数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-current-term-2" title="2 / 4　B 也保存"><img src="assets/diagrams/lab-current-term-2.svg" width="456" height="406" alt="B 的第 41 格填入 X，并回给 A 一份确认。" /></figure>
<p><strong>B 也保存</strong>B 必须能在重启后兑现确认。A 无需等 C，但得有足够的确认依据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-current-term-3" title="3 / 4　A 推进提交"><img src="assets/diagrams/lab-current-term-3.svg" width="456" height="406" alt="圈住 A、B 的两个 41 格，只有 A 标为已提交。" /></figure>
<p><strong>A 推进提交</strong>A、B 占固定三成员中的两个，且 X 的任期就是 A 的当前任期。这里并未推断 B 也已获知提交。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-current-term-4" title="4 / 4　A 按序交付"><img src="assets/diagrams/lab-current-term-4.svg" width="456" height="406" alt="A 已处理 41，交付的命令 X 和位置 41 成对出现。" /></figure>
<p><strong>A 按序交付</strong>图中 ApplyMsg 只简记索引和命令。上层仍须执行；C 的交付不必与 A 同时。</p>
</div>
</div>
</form>

`ApplyMsg` 是两种交付共用的信封。`CommandValid` 为真时看 `CommandIndex/Command`，`SnapshotValid` 为真时看 `SnapshotIndex/SnapshotTerm/Snapshot`，二者应恰有一个为真。**不要把上图改成旧任期项照数票。** 对照 [2021 第 7 讲：Figure 8 的旧条目反例](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t1140)。引入业务后，X 就可能是一次失败的条件写。

## 1. 有了相同的日志，为什么还没有相同的服务？

Raft 决定命令的顺序，服务还必须回答三个问题：**何时执行、结果交给谁、重启后从哪里继续**。如果这三处衔接错误，日志完全正确也会出现读到旧值、把别人的结果返回给请求者、恢复后重复执行等问题。

2026 Lab 4 把这段通用逻辑单独放进 RSM（replicated state machine）层。它不需要理解键和值；它需要把一条已提交命令交给状态机，并把执行结果交还给相应的提交者。

| 层 | 负责的问题 | 固定入口 |
|---|---|---|
| Clerk | 找服务器、重试、表达写入结果的不确定性 | `Get`、`Put` |
| KV | 键、值、版本的确定性状态转换 | `DoOp`、`Snapshot`、`Restore` |
| RSM | 提交与执行结果的配对、顺序应用、应用快照衔接 | `Submit`、`applyCh` reader |
| Raft | 日志顺序、提交、持久化、日志压缩与快照传输 | `Start`、`GetState`、`Snapshot`、`PersistBytes` |

这里的“副本相同”指**执行相同日志前缀后得到相同状态**。网络、调度和应用进度可以不同，不要求各副本每一瞬间的内存都一致。

这个结论还依赖 `DoOp` 的确定性：相同的旧状态与请求必须得到相同的新状态和结果。若各副本自行用当前时间、随机数或外部网络查询决定业务更新，即使日志相同也可能分叉。KV 的版本判断与更新应只依赖被排序的请求和已应用的本地业务状态。

先学过 [L5/L7 的共识与恢复](#/c/mit-6.824-2021/lec/lec07?v=notes)，再把本页的层间契约落实到 [Lab 4 指导](#/c/mit-6.824-2021/lab/kvraft?v=guide)。具体任务与测试命令集中于实验页。

## 2. 一个请求有四个不同的完成点

把命令 X 换成 `Put(x,b,7)`，再同时送来 `Put(x,c,7)`。两个 handler 都曾经看到 `(a,7)`。假定它们分别排进 41 和 42，两条都提交了。**给两位调用者各填一个外层错误和一个内层业务结果。**

<form class="rag-reel" id="lab-submit" tabindex="-1" aria-labelledby="lab-submit-title">
<div class="rag-toolbar">
<strong id="lab-submit-title">日志里有两次 Put，版本从 7 走到几？</strong>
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
<figure class="diagram" id="lab-submit-full" title="全图 · 按日志次序重算"><img src="assets/diagrams/lab-submit.svg" width="456" height="406" alt="两条提交分别对应 OK 与 ErrVersion，最终为 b 版本 8。" /></figure>
<p><strong>按日志次序重算</strong>第 41 项把版本变成 8，第 42 项在这个新状态上判断。两个 Submit 都可成功返回各自的业务结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-submit-1" title="1 / 4　检查入参"><img src="assets/diagrams/lab-submit-1.svg" width="456" height="406" alt="两条条件写都带版本 7。" /></figure>
<p><strong>检查入参</strong>两个请求最初都携带 7。若在 RPC 入口作最终判定，它们就可能都被错误批准。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-submit-2" title="2 / 4　确定先后"><img src="assets/diagrams/lab-submit-2.svg" width="456" height="406" alt="两格有序日志均已提交。" /></figure>
<p><strong>确定先后</strong>日志中左边排在 41，右边排在 42。现在只知道顺序，还没算出业务回复。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-submit-3" title="3 / 4　应用第 41 项"><img src="assets/diagrams/lab-submit-3.svg" width="456" height="406" alt="左支产生 b 版本 8，外层与内层结果都是 OK。" /></figure>
<p><strong>应用第 41 项</strong>a 的版本是 7，所以第一个条件成立。把值改为 b，版本改为 8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-submit-4" title="4 / 4　应用第 42 项"><img src="assets/diagrams/lab-submit-4.svg" width="456" height="406" alt="右支保持 b 版本 8，外层 OK，内层 ErrVersion。" /></figure>
<p><strong>应用第 42 项</strong>以 8 比 7，不相等，不改状态。外层能交还本次结果，业务层则拒绝了它。</p>
</div>
</div>
</form>

现在从一次请求的角度倒查四个边界。

1. **接纳提议**：`Start(command)` 返回索引、任期和 `isLeader`。`true` 只说明该节点当时认为自己是 leader，既不代表提交，也不包含 KV 执行结果。
2. **日志提交**：Raft 建立不会被后续合法 leader 覆盖的日志前缀。Raft 不理解 `Put` 的业务结果；版本不匹配的 `Put` 也可以是一条正常提交的日志。
3. **状态机应用**：reader 接收 `CommandValid` 消息，按顺序调用 `DoOp`。这时才知道该 `Get` 读到了什么，或该 `Put` 返回 `OK` 还是 `ErrVersion`。
4. **结果回复**：确认结果属于本次 `Submit`，才交还给 RPC handler，再返回 Clerk。回复仍可能在网络中丢失。

把版本检查放在 `Start` 之前就直接决定结果是不可靠的：检查时看到版本 7，在命令真正轮到执行前，另一条日志可能已将它改为 8。**业务判定要在全体副本相同的执行位置进行。**

固定接口是：

```go
// StateMachine：由 KV 等具体服务实现
DoOp(any) any
Snapshot() []byte
Restore([]byte)

// RSM：供具体服务调用
Submit(req any) (rpc.Err, any)
```

`Submit` 的外层错误与 `DoOp` 的业务结果属于两层：外层 `rpc.OK` 表示已获得这次操作的执行结果，内层回复仍可能是 `ErrNoKey` 或 `ErrVersion`。不要把“达成共识”解释成“写入一定成功”。

从 Clerk 看是一次逻辑调用；从服务端看，handler 交给 `Submit`，RSM 送入 `Start`；反向由 `applyCh` 的 reader 收到命令，`DoOp` 给出业务结果，再找对应等待者。对照 [2021 第 7 讲：Start 的返回究竟给谁](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t6420)。本版的 `Submit` 是 2026 实验加在这条路径上的接口。

## 3. 日志位置不是请求身份

考虑这个交错：

| 时刻 | 旧 leader A | 新 leader B |
|---|---|---|
| 1 | 将请求 X 放在索引 41，尚未提交 | — |
| 2 | 被隔离，X 的 handler 等待结果 | 获得新任期 |
| 3 | — | 在自己的索引 41 放入 Y，并提交 |
| 4 | 恢复通信，收到索引 41 的 Y | — |

如果 A 只按索引唤醒等待者，就会把 Y 的结果交给 X。Raft 可以合法覆盖**未提交**的位置，因此配对必须同时回答“哪个日志位置”和“到底是哪次提交”。固定骨架让 `Submit` 用带唯一标识的 `Op` 包装请求，reader 将其与等待调用对应。

<form class="rag-reel" id="lab-waiter" tabindex="-1" aria-labelledby="lab-waiter-title">
<div class="rag-toolbar">
<strong id="lab-waiter-title">恢复后出现了索引 41，为什么不能直接唤醒 X？</strong>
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
<figure class="diagram" id="lab-waiter-full" title="全图 · 一个位置，两种身份"><img src="assets/diagrams/lab-waiter.svg" width="456" height="406" alt="B 以 Y 替代 A 的未提交 X；A 应用 Y，不能通知 X 成功。" /></figure>
<p><strong>一个位置，两种身份</strong>覆盖合法，因为最初的 X 未提交。Y 要应用，但不能把 Y 的结果当作 X 的成功。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-waiter-1" title="1 / 4　只有本地安排"><img src="assets/diagrams/lab-waiter-1.svg" width="456" height="406" alt="等待 X 的一方指向 A 的暂定槽 41。" /></figure>
<p><strong>只有本地安排</strong>A 给 X 一个位置，等待本次提交的结果。虚线只是等待关系，不是多数确认。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-waiter-2" title="2 / 4　让多数侧换主"><img src="assets/diagrams/lab-waiter-2.svg" width="456" height="406" alt="A 的未提交 X 与新主 B 的 Y 共用索引 41。" /></figure>
<p><strong>让多数侧换主</strong>B 的合法日志中第 41 个命令是 Y。B 在新任期提交了它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-waiter-3" title="3 / 4　A 恢复通信"><img src="assets/diagrams/lab-waiter-3.svg" width="456" height="406" alt="应用 Y 的结果通往 X 的路径被划掉。" /></figure>
<p><strong>A 恢复通信</strong>A 应用 Y，但按 41 直接交付结果会让上面的 X 错领回复。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-waiter-4" title="4 / 4　分开两件事"><img src="assets/diagrams/lab-waiter-4.svg" width="456" height="406" alt="保留 Y 的状态效果，禁止 X 认领 Y。" /></figure>
<p><strong>分开两件事</strong>应用已提交命令是副本的责任；把结果还给谁，是等待逻辑的责任。</p>
</div>
</div>
</form>

这不是在要求 RSM 把请求去重机制强加给每一种应用。两种身份的用途应分开：

- **RSM 提交身份**：防止结果误投，尤其是覆盖、重放及重启之后的新提交。
- **KV 业务条件**：同一键的版本匹配才更新，保证一个给定版本的写入至多成功一次。

新的一次 RPC 重试可以形成新提交，但携带的 `Key/Value/Version` 不应擅自改变。RSM 通用测试使用计数器，不应偷偷在通用层假设“相同请求值就是重复请求”。两次相同的增量也可能是两个不同的合法操作。

还有一个没有故障也能发生的交错：`Start` 返回后，reader 在等待记录建立前已经执行完命令。设计时必须明确“登记等待”和“结果可见”的先后关系；否则唯一标识正确也会丢掉通知。具体并发组织留给实现，核心要求是**结果不会误投，也不会因正常调度而丢失**。

把这个反例反过来读：若 reader 每次都等某个 handler 来认领才肯继续，重启重放时根本没有旧 handler，后续索引就可能永远排不上。设计等待机制时，拿“结果先到”和“永远无人认领”分别走一遍，比只看正常 RPC 的时间线更能暴露问题。

## 4. `ErrWrongLeader` 表达什么？

可以确定不是 leader 时，不应让调用等待一个永远不会由本节点提交的操作。已调用 `Start` 后发现任期改变，或预期位置出现另一条命令，也需要处理失去领导权的路径。

但 `ErrWrongLeader` 是“客户端应该寻找可继续服务的 leader”的信号，**不是通用的业务回滚证明**。操作可能已经提交，而本次等待没拿到结果；也可能确实永远未提交。返回错误不能撤销日志里的命令。

官方 4A 特别允许：若旧 leader 被独自隔离，它可能暂时不知道新 leader 的存在，可以等到分区恢复。不要额外把“所有旧 leader 必须立即自知失效”当成 Raft 的保证，也不能仅因等待超过某个时长就宣布操作一定未执行。

固定测试还实际观察了分区期间的等待及恢复后的退出，因而不能把“随便设置一个短超时，让所有 Submit 提前返回”当成这里的通用解法。时间阈值和具体观察点见实验指导；它们是这版测试的约束，不是共识安全性的定义。

reader 的另一个独立职责是继续应用已提交日志：即使本节点不是 leader、没有等待者，或原 RPC 已经结束，该命令仍须影响本地状态。**本地无人等结果，不等于这条命令可以不执行。**

## 5. 版本化 KV 把哪种不确定性留给了调用者？

2026 继续采用 Lab 2 的接口：

```go
Get(key string) (string, rpc.Tversion, rpc.Err)
Put(key string, value string, version rpc.Tversion) rpc.Err
```

版本是每个键的状态，不是 Raft 任期，也不是全局日志索引。已有键只在请求版本等于当前版本时更新值并递增版本；新键以版本 0 创建，成功后版本为 1。不存在的键收到正版本写入，返回 `ErrNoKey`。

假设 `x` 当前为 `(a, 7)`，客户端请求 `Put(x, b, 7)`：

1. 请求成功提交、应用，`x` 变为 `(b, 8)`。
2. 回复丢失。客户端换一个 leader，**仍用版本 7** 重发。
3. 重发在状态机里得到 `ErrVersion`，因此不会第二次更新。
4. Clerk 却无法仅凭这个回复分清“自己的第一遍成功”与“别人先把版本改了”，应按固定接口的重发规则向调用者报告 `ErrMaybe`。

第一次 RPC 就得到 `ErrVersion`，可以返回明确的 `ErrVersion`；重发后得到它，则按骨架契约返回 `ErrMaybe`。丢回复本身是继续重试的理由，不能一见网络错误就把一次不确定的 RPC 当成最终业务结果。服务端不直接产生 `ErrMaybe`。

这也说明为什么“至多一次写成功”不等于“客户端始终能知道是否成功”。论文 §8 的客户端请求编号与结果缓存是另一种设计；本实验没有要求用旧版 `PutAppend` 或去重表替换版本化接口。完整的历史判断与锁重试问题见 [线性一致性笔记](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)。

## 6. Get 不修改数据，为什么也进日志？

构造反例：A 曾是 leader，保存 `x=a`；A 被隔离后，B、C 选出新 leader，并让另一个客户端的 `Put(x,b)` 返回成功。随后读请求到 A，A 仅检查自己的 `GetState()`，仍认为自己是 leader，于是从本地 map 返回 `a`。这个读在成功写之后开始，却看不到它，违反线性一致性。

2026 Lab 4 的直接方案是把 Get 和 Put 都送进 `Submit`。读必须在一个可提交的日志位置执行，不能靠旧 leader 的本地认知放行。一次操作在 `DoOp` 得到结果后，提交者与它配对并返回，形成清晰的顺序证据。

这不是说所有系统都必须把每次读写入日志。论文另有读优化；但它们需要额外的领导权与应用进度证明，固定实验不要求实现。ZooKeeper 的本地读与本实验的线性一致 Get 也不是同一契约，比较见 [L9 笔记](#/c/mit-6.824-2021/lec/lec09?v=notes)。

## 7. 快照是三个层次的共同边界

设已应用到索引 80，Raft 可能已提交到 85、追加到 90。应用快照只能声称包含自己实际反映的前缀，不能因为日志走到 90 就给当前 KV 状态标上 90。

<form class="rag-reel" id="lab-snapshot-cut" tabindex="-1" aria-labelledby="lab-snapshot-cut-title">
<div class="rag-toolbar">
<strong id="lab-snapshot-cut-title">给快照填 80、85 还是 90？</strong>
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
<figure class="diagram" id="lab-snapshot-cut-full" title="全图 · 状态和标签必须描述同一前缀"><img src="assets/diagrams/lab-snapshot-cut.svg" width="456" height="406" alt="追加至 90、提交至 85、应用至 80；快照覆盖 80，后缀 81 至 90。" /></figure>
<p><strong>状态和标签必须描述同一前缀</strong>假设尚未收到更新快照，本地恢复 80 后应从 81 开始继续；后缀里未提交的部分不能直接执行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-snapshot-cut-1" title="1 / 4　先算差值"><img src="assets/diagrams/lab-snapshot-cut-1.svg" width="456" height="406" alt="三条进度带分别止于索引 90、85 和 80。" /></figure>
<p><strong>先算差值</strong>85 减 80 等于 5，已提交未应用；90 减 85 也是 5，这一段还没有提交证据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-snapshot-cut-2" title="2 / 4　沿应用进度切开"><img src="assets/diagrams/lab-snapshot-cut-2.svg" width="456" height="406" alt="切线落在已应用带的边界 80。" /></figure>
<p><strong>沿应用进度切开</strong>值与版本只反映到 80。编码期间必须稳定地看到同一个前缀。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-snapshot-cut-3" title="3 / 4　试着错填 85"><img src="assets/diagrams/lab-snapshot-cut-3.svg" width="456" height="406" alt="85 的位置打叉；正确保存的后缀从 81 开始。" /></figure>
<p><strong>试着错填 85</strong>若用 85 压缩，系统可能跳过五条字节里根本没有体现的命令。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-snapshot-cut-4" title="4 / 4　恢复并继续"><img src="assets/diagrams/lab-snapshot-cut-4.svg" width="456" height="406" alt="快照和后缀首尾相连。" /></figure>
<p><strong>恢复并继续</strong>如果先到的是更新的快照，可直接推进到该切点；否则下一条应用命令只能是 81。</p>
</div>
</div>
</form>

| 层 | 需要保存或解释的内容 |
|---|---|
| KV | 所有键的值和版本；恢复后应有完全相同的业务判定 |
| RSM | 应用前缀边界及自身确需恢复的元信息，使字节内容与索引对应 |
| Raft | 被压缩边界的索引、任期、后续日志及其他持久状态；与应用快照原子保存 |

`StateMachine.Snapshot()` 只提供服务字节，`rf.Snapshot(index, bytes)` 才把应用状态绑定到 Raft 日志边界；两者同名但职责不同。RSM 若需要自己的元信息，可以约定外层快照格式，不过启动恢复和收到远程快照必须使用同一套解释。不要只给索引 80 的状态贴上 85，也不要把尚未提交的请求算进去。

生成快照与 `DoOp` 的关系同样要明确：若编码 map 时另一条操作正在更新，生成的字节可能不是任何一个合法日志前缀。单一应用序列或合适的同步必须保证状态与边界是一致的一份切面。等待 RPC 的 channel 等进程内对象不属于可恢复的业务状态。

### 触发、保存与恢复

- `maxraftstate` 与 `rf.PersistBytes()` 比较，限制的是持久 **Raft 状态字节**，不是应用快照字节；`-1` 表示不要求快照。
- 状态机先执行到某一位置，RSM 再向 Raft 提交该位置的一致快照；Raft 才能安全丢弃对应日志前缀。
- `Persister.Save(raftstate, snapshot)` 原子替换两份数据。骨架 RSM 注释残留 `SaveStateAndSnapshot`，固定类型没有这个方法。
- 重启时，沿用 Lab 3D 的契约：在启动 Raft 前取得初始快照副本，在消费新的应用消息前恢复服务及其应用边界；不要让恢复覆盖已经执行的新状态。
- 运行中收到 `SnapshotValid` 消息，应恢复其对应前缀，再接续后续命令。不能把旧快照装回去，也不能在恢复后重新执行已包含的前缀。

Lab 3D 的第一条恢复交付须为更靠后的快照，或紧接已恢复快照的命令；不靠旧 `CondInstallSnapshot` 接口再补一层约定。具体恢复边界、自绘示例与论文 §7 分别见 [L7 笔记](#/c/mit-6.824-2021/lec/lec07?v=notes)、[L5 共享论文](#/c/mit-6.824-2021/lec/lec05?v=materials)。

快照不需要保存“这个进程还有哪个 RPC 在等”。收到快照后怎样处理等待者，是本进程活性问题；快照中有最终 KV 状态，也不能凭此伪造某次历史 Get 的精确返回值。

**验算一遍恢复。** 用单调增加的测试计数器替代键值表，索引 80 时为 12，81–85 各加一。正确回放得 17；错贴 85 并从 86 续接，仍是 12。若 80 本身也是加一，连它再跑一遍就成了 18。三个数字能把“跳过”和“重做”分开。再看 [2021 第 7 讲：本地、重启和落后副本三种快照路径](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t3420)。

## 8. 用故障情境检查自己的理解

### 问题一：Submit 返回外层 OK，Put 却返回 ErrVersion，矛盾吗？

<details><summary>展开答案</summary>

不矛盾。请求经过一致的日志顺序执行了，但在执行位置不满足版本条件。共识保证顺序和结果来源，不保证所有业务条件成立。

</details>

### 问题二：没有本地等待者的日志可否略过？

<details><summary>展开答案</summary>

不可。它可能由别的 leader 提交，或来自重启后的重放。所有副本都要执行同一个已提交前缀；只有通知等待者是可选的本地动作。

</details>

### 问题三：快照保存了值却没有保存版本，会怎样？

<details><summary>展开答案</summary>

读值可能暂时正确，但条件写的判定已经变了。重试旧版本可能再次生效，或本应成功的新版本被拒绝。版本是业务状态的一部分。

</details>

### 问题四：任期改变就清空 KV，能避免旧 leader 回复吗？

<details><summary>展开答案</summary>

不能。任期不是业务状态的生命周期；已提交前缀不能因换 leader 而丢失。需要处理的是本次等待与领导权，业务状态仍由日志和快照恢复。

</details>

## 9. 分片之后，多了哪一个顺序问题？

一个 Raft 组只能排列**本组**操作。把同一分片从 A 复制到 B，并不会自动把 A 的最后一次写与 B 的第一次写排成一个共同历史。Lab 5 要补上的正是这条边界：**每个分片同一时刻最多有一个组能成功服务，请求跨组后仍延续原来的键值与版本。**

“配置”是 `ShardConfig{Num, Shards, Groups}`：12 个逻辑分片映射到组，再由组映射到服务器列表。键用既有 `Key2Shard` 映射，不能重新选择哈希函数。初始配置号为 `NumFirst=1`，`Gid1` 起初拥有全部分片；新组不能也默认拥有全部分片。

| 对象 | 职责 | 不应混淆的边界 |
|---|---|---|
| 外层 `shardkv` Clerk | `Query` 配置，找到分片组；处理换组重试 | 缓存配置是路由提示，不是服务授权 |
| 内层 `shardgrp` Clerk | 找到该组 leader，调用读写与迁移 RPC | 换 leader 与换组是两种重试 |
| 分片组 | 在 RSM 中排序 Get/Put 与迁移命令 | 每组服务器集合固定，不实现 Raft 成员变更 |
| `ShardCtrler` | 保存配置、驱动迁移、恢复未完成迁移 | 是短生命周期客户端，不是另一个默认已复制的服务 |
| 配置 KV | 保存控制器需要恢复的配置状态 | A–C 默认是 Lab 2 `kvsrv`，不是 Lab 4 `kvraft` |

控制器接口是 `InitConfig`、`Query`、`ChangeConfigTo`、`InitController`。`ShardConfig` 上的 `Join/Leave/JoinBalance/LeaveBalance` 是已有的本地配置计算辅助方法，**不是旧 shardmaster 的远程 Join/Leave/Move API**。

### 三种数字，各自约束什么？

- **键版本 `rpc.Tversion`**：限定一次条件写能否成功，包括保存配置的 KV 键。
- **配置号 `shardcfg.Tnum` / `Num`**：标识分片迁移属于哪轮配置，拦住延迟到达的旧迁移命令。
- **Raft index / term**：限定一个组内的复制顺序和领导任期，不提供全局配置选举。

两个控制器可能都构造出 `Num=8`，却分别想把分片移到 B 与 C。只比较 `Num` 无法选出唯一目标；这一点是 §13 的核心。

## 10. 冻结 → 安装 → 删除：移交的是服务权

考虑配置 7 中分片 s 在 A，配置 8 要把它移到 B。以下是官方推荐顺序的不变量解释，不规定完整实现的数据结构。

| 阶段 | A | B | 必须成立的事实 |
|---|---|---|---|
| 迁移前 | 服务 s | 不服务 s | B 有进程不等于 B 有服务权 |
| A 应用 `FreezeShard(s,8)` 后 | 保留冻结数据，拒绝后续 Get/Put | 尚未安装，不服务 | 截面包含冻结前已执行的写 |
| B 应用 `InstallShard(s,state,8)` 后 | 仍冻结 | 可按新状态服务 | 不能漏掉键版本，也不能让 A 复活 |
| A 应用 `DeleteShard(s,8)` 后 | 删除数据，保留必要的迁移屏障 | 服务 | 必须已确认安装成功才删源数据 |
| 发布配置 8 | 继续拒绝陈旧路由请求 | 新查询路由到 B | 正常客户端能够发现新位置 |

冻结和安装之间可以暂时无人服务 s；这是为安全性付出的迁移停顿。要求是“至多一个”，不是“永远恰好一个”。但**未参与迁移的分片必须继续服务**，不能把一个分片冻结变成整个集群停机。

<form class="rag-reel" id="lab-transfer" tabindex="-1" aria-labelledby="lab-transfer-title">
<div class="rag-toolbar">
<strong id="lab-transfer-title">A 和 B 都保存了数据，是否必然双主？</strong>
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
<figure class="diagram" id="lab-transfer-full" title="全图 · 数能成功答复的组"><img src="assets/diagrams/lab-transfer.svg" width="456" height="406" alt="配置从 7 到 8，源冻结后目标接管，源删除数据但保留屏障。" /></figure>
<p><strong>数能成功答复的组</strong>持有副本与获准服务是两种状态。允许一小段时间无人答复，不允许旧组与新组同时接受写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-transfer-1" title="1 / 4　先把写排进 A 的历史"><img src="assets/diagrams/lab-transfer-1.svg" width="456" height="406" alt="A 服务 b 版本 5，B 未安装。" /></figure>
<p><strong>先把写排进 A 的历史</strong>x 属于 s。假设它已从 a 版本 4 写成 b 版本 5，此时只有 A 有权答复。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-transfer-2" title="2 / 4　固定源组切面"><img src="assets/diagrams/lab-transfer-2.svg" width="456" height="406" alt="A 冻结，B 未接手，暂时没有可服务的组。" /></figure>
<p><strong>固定源组切面</strong>冻结在 A 组内应用，从此 A 拒绝这个分片的新读写。另一个分片 t 不受影响。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-transfer-3" title="3 / 4　安装使 B 能继续"><img src="assets/diagrams/lab-transfer-3.svg" width="456" height="406" alt="A 和 B 都有 b 版本 5，只有 B 能答复。" /></figure>
<p><strong>安装使 B 能继续</strong>B 从相同的值和版本接手。A 尚有字节，但已无服务权。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-transfer-4" title="4 / 4　删除并发布路由"><img src="assets/diagrams/lab-transfer-4.svg" width="456" height="406" alt="源数据删除，保留屏障 8；客户端可按配置 8 找到 B。" /></figure>
<p><strong>删除并发布路由</strong>确认安装后清理 A，保留拒绝过期消息的依据。发布只改变普通客户发现 B 的方式。</p>
</div>
</div>
</form>

为什么冻结也要经过 RSM？设 A 的 leader 只在内存里标记冻结并复制数据；随后换 leader，另一个副本不知道冻结，继续接受写。B 已开始服务，就出现双写。`FreezeShard`、`InstallShard`、`DeleteShard` 与 Get/Put 都必须在对应组的已提交应用序列中判定和生效；在 RPC 入口先检查一次 ownership 不足以约束排队中的请求。

若一个 Put 排在 Freeze 前，应先影响状态再被导出；若排在 Freeze 后，应被拒绝。冻结返回的数据必须对应这一确定的切点。不要把仍会修改的内部 map 直接交给 RPC 编码器；固定迁移 RPC 的 `State` 实际是 `[]byte`，应携带独立、可恢复的分片状态。

### 为什么冻结后 Get 也不能随便放行？

网页对第一步的简述只说拒绝 Put，但固定 `server.go` 明确写着拒绝后续 **Get/Puts**。若 B 安装后已成功写入新值，随后一个持旧配置的客户端从 A 读出冻结旧值，就破坏线性一致性。因此这里采用固定接口的边界：冻结后源组拒绝该分片的 Get 和 Put，外层 Clerk 重新查询并重试。

## 11. 重试不能让时间倒流

网络丢回复不能撤销一次状态转换。新控制器还可能重复旧控制器已经做过的步骤，所以“执行成功一次”与“重发能安全完成”必须一起设计。

| 重放情境 | 危险行为 | 必须保住的性质 |
|---|---|---|
| Freeze 回复丢失，再次 Freeze | 重新开放写入，或者重新截取不相容数据 | 同一轮冻结不改变已经确定的移交边界 |
| Install 已生效，B 又接受了新写；旧 Install 重来 | 用迁移时旧数据覆盖 B 当前状态 | 同轮重复安装不能回滚服务后的更新 |
| Delete 成功但回复丢失 | 把“数据不存在”解释成整个迁移失败 | 重复删除可识别已经完成，不需复活数据 |
| s 后来又迁回 A；旧 Delete 到达 | 删除 A 的新一轮数据 | 每分片记录的配置屏障不能随数据删除而忘掉 |
| 旧 Freeze/Install 延迟到新一轮之后 | 把新服务状态冻结或换成旧副本 | 过期命令不产生新副作用 |

因此仅有“最大 `Num`”还不够表达同号命令的先后阶段；也不能一律把相等 `Num` 当成第一次执行，或一律拒绝后让调用方永远重试。需要结合本分片在该轮已经达到的状态，区分首次动作、重复动作和过期动作。具体状态名及返回策略由实现决定，固定 RPC 没有预置完整的迁移状态机。

<form class="rag-reel" id="lab-replay" tabindex="-1" aria-labelledby="lab-replay-title">
<div class="rag-toolbar">
<strong id="lab-replay-title">加了最大配置号，就能放心重放所有消息吗？</strong>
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
<figure class="diagram" id="lab-replay-full" title="全图 · 同号和旧号各有一道题"><img src="assets/diagrams/lab-replay.svg" width="456" height="406" alt="B 从版本 5 写到 6，挡住重复安装；A 在第 9 轮接回版本 6，拒绝第 8 轮删除。" /></figure>
<p><strong>同号和旧号各有一道题</strong>重放同轮 Install 会覆盖已生效的新写，迟到的旧轮 Delete 则可能删掉迁回来的新副本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-replay-1" title="1 / 4　第 8 轮第一次安装"><img src="assets/diagrams/lab-replay-1.svg" width="456" height="406" alt="B 在配置 8 装入 b 版本 5。" /></figure>
<p><strong>第 8 轮第一次安装</strong>原组冻结得到 b 版本 5。假设 B 已安装，往后的读写从此继续。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-replay-2" title="2 / 4　新组已有业务进展"><img src="assets/diagrams/lab-replay-2.svg" width="456" height="406" alt="同一配置里键版本从 5 增到 6。" /></figure>
<p><strong>新组已有业务进展</strong>一次带版本 5 的成功写得到 c 版本 6。此时配置仍然可以是 8。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-replay-3" title="3 / 4　挡住同号旧副本"><img src="assets/diagrams/lab-replay-3.svg" width="456" height="406" alt="指向 b 版本 5 的旧安装箭头被截断。" /></figure>
<p><strong>挡住同号旧副本</strong>重发的 Install 仍带着版本 5。它不能重置 B 已服务后的状态。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-replay-4" title="4 / 4　再把分片迁回 A"><img src="assets/diagrams/lab-replay-4.svg" width="456" height="406" alt="第 9 轮 A 持有 c 版本 6，第 8 轮的删除失效。" /></figure>
<p><strong>再把分片迁回 A</strong>此时 A 保存 c 版本 6。若第 8 轮的删除姗姗来迟，A 必须记得自己已经进入第 9 轮。</p>
</div>
</div>
</form>

特别地，`FreezeShardReply` 带 `State/Num/Err`，而封装的 `Clerk.FreezeShard` 只返回 `([]byte, rpc.Err)`。内层 Clerk 必须正确处理回复身份；上层不能把任意返回字节都当成所请求配置的迁移数据。源组已经删除后，也不能凭“重试冻结”凭空取回旧数据；恢复路径需要利用已完成步骤的证据，避免重新覆盖已经安装的状态。

### 快照多保存哪些状态？

复用 §7 的双层快照和 Lab 3D 恢复顺序，额外检查：**每个分片的数据、每个键的版本、是否可以服务、迁移阶段和防旧 RPC 的配置屏障**，是否都能在重启后恢复。即使某个分片已无数据，它拒绝旧命令的理由也可能仍需保存。

安装分片不是给整个 Raft 组安装快照。`InstallShard` 是正常 RSM 业务命令，只改变目标分片；`Restore` 则恢复一个组的完整状态机切面。把两者混用，会把同组其他分片的数据覆盖掉。

## 12. 控制器崩溃，接手者凭什么继续？

控制器只是发 RPC 的进程，它的本地栈、循环位置和缓存不能成为恢复依据。官方建议在配置 KV 中保存 **current 和 next**：先记录获准实施的目标 next，再做迁移；完成后把 next 发布为 current。`Query` 给普通客户端的是当前配置；`InitController` 则检查有没有尚未完成的更高编号目标并接续它。

| 中断点 | 接手者需要回答的问题 |
|---|---|
| 目标已写入，但尚未冻结 | 持久目标是哪份配置？从哪些源组移动到哪些目标组？ |
| 已冻结，尚未安装 | 如何取得同一轮冻结截面并继续，而不是把源组重新开放？ |
| 已安装，尚未删除 | 如何让重复安装不覆盖新写，再安全收尾源数据？ |
| 已删除，尚未发布 current | 如何识别已完成的迁移，使新客户端最终找到新位置？ |
| 发布回复丢失 | current 是否已经推进？不能把超时等同于发布失败 |

这里要求保存**足够重建工作目标的信息**，不必把每次 RPC 的本地执行栈写入 KV。重复执行安全的迁移步骤可以减少记录进度的负担，但前提是 §11 的幂等与屏障真的成立。

“恢复控制器”也不意味着配置存储本身已经容错。A–C 测的是控制器故障、网络隔离及接手协调，默认配置仍存在 Lab 2 单机 KV。把它改成复制 KV 并自行测试故障，是官方 5D 的一个扩展方向。

## 13. 两个控制器提出同号不同配置，谁说了算？

设 current 为 7。控制器 X 想加入组 B，Y 想移除组 C；两者从同一旧配置计算出不同的配置 8。如果双方先发 Freeze/Install，再竞争公布配置，即便各组严格检查 `Num=8`，系统仍可能已经朝两份不同目标迁移。

需要先在配置 KV 中建立**唯一被接纳的 next 内容**，再执行它。官方建议用 KV 键的 versioned Put：两个控制器读到同一键版本，只有一个对该版本的写能成功。落败的调用不能用自己的未获选目标继续移动分片；恢复者可以帮助完成持久化的已获选目标。这不是要求实现另一个 Raft 选举。

换成更容易看出冲突的一对候选：同一个 s，X 想去 B，Y 想去 C。假设存放 `next` 的键已经存在，版本为 12，而候选配置号都是 8。先别动数据组，单算两笔配置写。

<form class="rag-reel" id="lab-config-cas" tabindex="-1" aria-labelledby="lab-config-cas-title">
<div class="rag-toolbar">
<strong id="lab-config-cas-title">配置号 8 和键版本 12，哪一个选出目标？</strong>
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
<figure class="diagram" id="lab-config-cas-full" title="全图 · 先检查被接纳的内容"><img src="assets/diagrams/lab-config-cas.svg" width="456" height="406" alt="X 的写将 next 键版本改为 13，内容为 8 到 B；Y 的旧版本失败。" /></figure>
<p><strong>先检查被接纳的内容</strong>候选号相等不代表候选内容相等。只允许推动已经持久选出的那份目标。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-config-cas-1" title="1 / 4　读到同一个起点"><img src="assets/diagrams/lab-config-cas-1.svg" width="456" height="406" alt="两个控制器都读到版本 12，拟定不同的配置 8。" /></figure>
<p><strong>读到同一个起点</strong>配置 7 是当前路由，12 是写入 next 时要比较的 KV 键版本。两者不需要相等。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-config-cas-2" title="2 / 4　设 X 的写先到"><img src="assets/diagrams/lab-config-cas-2.svg" width="456" height="406" alt="蓝色候选被写入，版本 13。" /></figure>
<p><strong>设 X 的写先到</strong>版本 12 匹配，next 存为把 s 送往 B 的配置 8，键版本递增到 13。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-config-cas-3" title="3 / 4　Y 再到"><img src="assets/diagrams/lab-config-cas-3.svg" width="456" height="406" alt="紫色箭头被截断，已存的目标仍是 B。" /></figure>
<p><strong>Y 再到</strong>Y 即使也写配置 8，使用的仍是旧版本 12。不能开始把 s 迁往 C。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-config-cas-4" title="4 / 4　假设 X 此时消失"><img src="assets/diagrams/lab-config-cas-4.svg" width="456" height="406" alt="接手者按 next 的内容移动分片。" /></figure>
<p><strong>假设 X 此时消失</strong>新控制器读取到的是 B。它可以接续这个目标，不靠猜测谁还在线，也不能改成自己的 C。</p>
</div>
</div>
</form>

注意两层不同的隔离约束：

1. **目标选择与发布**：KV 条件写保护持久配置，阻止同号不同内容和旧控制器回写覆盖新进度。
2. **迁移执行**：每个分片的 `Num` 与阶段检查，阻止延迟 RPC 影响新一轮数据。

只做好第二层，拦不住同号不同目标；只做好第一层，拦不住已经在网络中的旧 Delete。配置记录若分成多个键，也不能假定两次 Put 是原子的，必须分析中断与并发能看到的中间状态。这里不规定唯一存储布局。

### 条件写返回 ErrMaybe 怎么办？

沿用 §5：它既不是明确落败，也不是已获得资格的凭证。重新读取共享配置，核对**配置编号与实际内容及其进度**，再判断应帮助已有迁移还是停止当前候选。仅看“现在也是 Num=8”不能证明是自己的目标；更不能直接换成最新键版本、把自己的旧候选强写进去。写 current 的收尾同样不能越过较新的配置，也不能擦掉后来控制器已经接受的 next。

这也解释了为什么只用一个内存互斥锁或“旧进程应该已经死了”不成立：不同控制器不共享锁，被分区的旧进程还会重新联网。正确性来自共享条件写与服务端屏障，而非对死亡的猜测。

## 14. 跨组客户端的不确定性不能被重置

设 `x=(a,4)` 在 A。客户端 `Put(x,b,4)` 已执行但丢了回复；随后 x 迁到 B，包含 `(b,5)`。客户端刷新配置后把同一请求发给 B，得到版本不匹配。

<form class="rag-reel" id="lab-cross-retry" tabindex="-1" aria-labelledby="lab-cross-retry-title">
<div class="rag-toolbar">
<strong id="lab-cross-retry-title">发往 B 的第一封 RPC，为什么仍算重试？</strong>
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
<figure class="diagram" id="lab-cross-retry-full" title="全图 · 逻辑调用没有结束"><img src="assets/diagrams/lab-cross-retry.svg" width="456" height="406" alt="A 写入并丢失回复，版本随数据迁到 B，重发后外层返回 ErrMaybe。" /></figure>
<p><strong>逻辑调用没有结束</strong>换组前的尝试已经可能生效。换组后才收到的版本冲突，不能回溯证明前一次失败。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lab-cross-retry-1" title="1 / 4　让第一封成功回复丢失"><img src="assets/diagrams/lab-cross-retry-1.svg" width="456" height="406" alt="成功写到 A 后回程被截断。" /></figure>
<p><strong>让第一封成功回复丢失</strong>A 已从 a 版本 4 改成 b 版本 5。Clerk 没收到 OK，看到的只有等待。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lab-cross-retry-2" title="2 / 4　迁移期间保留版本"><img src="assets/diagrams/lab-cross-retry-2.svg" width="456" height="406" alt="状态 b 版本 5 从源组转移至新组。" /></figure>
<p><strong>迁移期间保留版本</strong>图中的跨组箭头概括冻结、传送和安装，不是两个组直接共享日志。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lab-cross-retry-3" title="3 / 4　把原请求交给 B"><img src="assets/diagrams/lab-cross-retry-3.svg" width="456" height="406" alt="Clerk 重发的箭头仍标版本 4。" /></figure>
<p><strong>把原请求交给 B</strong>再次发送的参数仍是 b 和 4。把它改为 5 就等于偷偷发起了一次新写。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lab-cross-retry-4" title="4 / 4　分清两份判断"><img src="assets/diagrams/lab-cross-retry-4.svg" width="456" height="406" alt="B 返回 ErrVersion，外层保留不确定性并报告 ErrMaybe。" /></figure>
<p><strong>分清两份判断</strong>B 可断言眼下 4 不等于 5。Clerk 却不能断言整次调用从未写成。</p>
</div>
</div>
</form>

- B 没有出错：迁移必须保留版本 5，让重试不能再次生效。
- 外层 Clerk 不能因为“这是第一次向 B 发 RPC”就报告确定的 `ErrVersion`；**这仍是同一次逻辑 Put 的重试，之前已有不确定执行。**
- `ErrWrongGroup` 表示这次服务节点不能处理，不证明之前发出的请求都未执行。内外两层 Clerk 要传递必要的不确定性；错误不应被刷新配置这一动作抹去。
- 重试仍用原始 `Key/Value/Version`，不能为求成功自动读取新版本再写。具体哪层负责重发、如何传递不确定状态，应形成一致契约。

由此得到跨迁移的线性化思路：源组冻结前的成功操作属于前段历史，目标组从完整移交状态继续；冻结后的错误与等待不构成成功读写。配置 KV 提供发现路径，真正的服务权由分片状态机维护，而不是要求所有客户端同时刷新路由。

## 15. 迁移自测与事务连接

<details><summary>只有删除数据，没有保存迁移编号，为什么重启后可能出错？</summary>

重启后节点失去拒绝旧 Install/Delete 的依据；延迟请求可能复活已经迁出的数据，或删除后来迁回的数据。空分片的控制状态也可能是持久状态。

</details>

<details><summary>目的组已开始服务，就可以让源组继续只读吗？</summary>

不可以。目的组成功的新写之后，源组的冻结副本会提供陈旧读。固定 Freeze 接口要求拒绝后续 Get/Put。

</details>

<details><summary>next 的条件写成功了，是否不再需要分片端 Num 检查？</summary>

仍需要。条件写选出配置目标，不会撤回已经发出的网络消息；分片端必须防止旧消息污染后续配置。

</details>

<details><summary>有多个 Raft 组，是否必须用 2PC 才能完成 Lab 5 A–C？</summary>

不需要。A–C 维护单键线性一致性和分片移交，不提供任意跨分片原子事务。迁移中的冻结与恢复不是完整事务接口。L13/L14 帮助理解更强的多对象原子性、隔离与真实时间顺序；在 Lab 5D 选择跨分片事务方向时，官方才要求实现两阶段提交与两阶段锁。

</details>

实验任务、接口表和阶段测试集中于 [Lab 5 说明](#/c/mit-6.824-2021/lab/shardkv?v=zh)与[指导](#/c/mit-6.824-2021/lab/shardkv?v=guide)。理论拓展见 [L13 事务](#/c/mit-6.824-2021/lec/lec13?v=notes)、[L14 Spanner](#/c/mit-6.824-2021/lec/lec14?v=notes)。5D 是官方开放扩展，本自学路线将它列为进阶项，并非宣称 MIT 不要求。

### 最后合一道题：迁移的是锁键

锁键 `L` 由空闲版本 7 变成甲持有版本 8。给甲的成功回复丢了。A 冻结后，B 安装，控制器随即崩溃。乙仍缓存配置 7，甲稍后重试。假设没有别的写，分别从两位调用者和接手控制器的角度复算。

<details>
<summary>乙只向旧组 A 读，是否可以看到冻结的“甲持有”？</summary>

不应把冻结值当成有效旧组答复。B 一旦开始服务就可能有更新；A 不能以当前凑巧相同为理由绕开拒绝规则。[核对服务权](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-transfer)。

</details>

<details>
<summary>甲发现 B 的键版本是 8，是否等于它拿到了确定的 OK？</summary>

不等于。重发 7 会失败，原逻辑调用仍可能得到 ErrMaybe。版本增长只说明某次写成功；能否确认持有，还取决于锁协议能否识别那一份持有身份。[回看锁竞争](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-lock-race)。

</details>

<details>
<summary>接手者看见 current 仍是 7，可否推出 B 还没安装？</summary>

不能。发布落后于数据组的进展。先辨认已获选目标，再用各组可恢复的阶段证据判断是否已经安装；不能让重复操作回退键状态。[再看重放的两个分支](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-replay)。

</details>

## 引用与来源

- 这是 2026 实验接口的跨讲导读，不是课堂译稿。入口与分支按 [Lab 1 · MapReduce](https://pdos.csail.mit.edu/6.824/labs/lab-mr.html)、[Lab 2 · KV 与锁](https://pdos.csail.mit.edu/6.824/labs/lab-kvsrv1.html)、[Lab 3 · Raft](https://pdos.csail.mit.edu/6.824/labs/lab-raft1.html) 与固定源码接口整理。`mr`、`kvsrv1`、`kvtest1`、`raft1` 的对应版本见 `sources/INTERFACE-AUDIT.txt`。2021 第 1、7 讲的链接只用于对照原理。

- MIT 6.5840 Spring 2026：[Lab 4 官方要求](https://pdos.csail.mit.edu/6.824/labs/lab-kvraft1.html)，本地 `sources/lab-kvraft-2026.html`，2026-11-08 快照；正文 589 行完整读取。官网课程自有文本标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，本页为自主改写与推导。
- 固定仓库 `git://g.csail.mit.edu/6.5840-golabs-2026`，提交 `513cac0aef010750fc74688da8a395974a83cf7a`。Lab 4 相关接口：`src/raftapi/raftapi.go`、`src/kvraft1/rsm/rsm.go`、`src/kvraft1/{server,client}.go`、`src/kvsrv1/rpc/rpc.go`、`src/tester1/persister.go`。测试静态阅读范围见 `sources/p4-lab4/review.txt`；未运行实验。
- 恢复契约依照 Lab 3D 的固定接口；Raft 论文精读归在第 5 讲。请求身份、快照切面与故障表格为编者推导，不是完整实验实现。
- [Lab 5 官方页](https://pdos.csail.mit.edu/6.824/labs/lab-shard1.html)的本地 807 行快照，沿用 MIT 课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。Lab 5 相关接口：`src/shardkv1/` 下的 `client.go`、`shardctrler/shardctrler.go`、`shardgrp/{server,client}.go`、`shardgrp/shardrpc/shardrpc.go`、`shardcfg/shardcfg.go`，以及 `src/kvsrv1/{client.go,rpc/rpc.go}`。迁移表格与反例为自主推导；测试静态阅读详见 `sources/p5-lab5/review.txt`；没有运行实验测试。
