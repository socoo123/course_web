---
source: Diego Ongaro、John Ousterhout，In Search of an Understandable Consensus Algorithm (Extended Version)，2014-05-20；MIT 6.824 Spring 2021 指定论文快照
license: 未确认该扩展版论文的明确全文中译授权；本页为自主中文精读、原创例子与推导，不是全文翻译
status: L5/L7 共用正文；已读摘要、§1–§5.6、§7–§12及文献表，明确跳过§6；核对主要规则、安全性图、快照图与评估图表，未阅读文献表外链全文
---

# Raft 论文精读：从日志前缀到可恢复的服务

## 1. 先确定要保护的东西

**库存表、日志和客户回执，丢掉哪一份还能重新算？** 读论文时在纸上留三栏：落盘了什么、谁据此做了决定、重启以后还缺什么。每看到一个 “success”，先把主语和对象填进去。

L5 读到 §5.6；L7 从 §7 接着读到文末。若正卡在实现上，先看下文 §3 的 [Figure 2 原页](http://nil.csail.mit.edu/6.824/2021/papers/raft-extended.pdf#page=4) 与 §4 的反例；若要恢复一台机器，从 §6 的快照接点往下走。两讲都跳过原论文 §6 的成员变更，以下多数一律按固定成员集算。图中标明 Figure 的按论文条件推演，其他故障序列和业务数值为自拟例子。

一组服务器共同维护库存，初始库存为 10。客户依次提交“增加 5 件”“售出 3 件”。如果每个副本都执行这两个操作，库存都是 12；如果某个副本漏掉第二个操作，它会错误地接受后续订单。

复制状态机的关键不是“所有机器都收到过消息”，而是：**确定性状态机按相同顺序执行同一组已决定的命令。** Raft 负责决定命令序列，业务状态机负责解释命令。网络重试、日志持久化、请求去重分别解决不同层的问题，不能互相替代。

可以把服务拆成三层：

| 层次 | 负责的问题 | 单独具备它仍不能保证什么 |
| --- | --- | --- |
| RPC | 请求与响应如何传输 | 超时后不知道远端是否已经执行 |
| Raft 日志 | 哪条命令占据哪个日志位置，什么时候不可再改变 | 同一客户请求可能因重试占据两个不同位置 |
| 状态机与客户协议 | 命令语义、执行结果、重复请求处理 | 仍依赖底层提供安全的命令顺序 |

论文 §2 的故障模型是非拜占庭故障：机器会停机和恢复，消息会延迟、丢失、重复、乱序，网络会分区；不处理任意伪造日志或恶意投票。恢复依靠稳定存储中的状态。

固定的 $n$ 个副本需要的多数为

$$
q=\left\lfloor\frac n2\right\rfloor+1.
$$

任意两个多数相交，这是安全性证明的重要材料。但“集合相交”本身还不能证明正确：交点上的服务器必须保有正确的信息，而且投票规则必须使用这些信息。

五台机器能容忍两台停机，是说剩下的多数能够互通并具备适宜的运行时序时，系统还能推进。任意消息调度下都安全，不等于任意消息调度下都及时完成。

## 2. 可理解性如何成为设计约束

论文 §1、§3、§4 讨论的不是另一种业务接口，而是如何组织共识算法，使实现者能解释每条规则为什么存在。

作者认为，从 single-decree Paxos 出发再补出完整复制日志，会使读者同时处理单次决议、多个决议的组合和工程缺口。这里是作者对教学与系统设计的判断，不能读成“Paxos 不正确”，也不能推广为所有后来的 Paxos 实现都难以使用。

Raft 采用两个主要方法：

1. **分解问题。** 分开讨论选举、日志复制和安全性，再解释它们的约束如何组合。
2. **减少需要考虑的状态。** 日志无洞；任期内只有一个当选 leader；新条目只由 leader 产生并向 follower 传播；leader 不从 follower 收集缺失条目来修补自己的历史。

“强 leader”并不表示 leader 可以任意决定历史。它的资格受投票限制，提交受多数限制，任期受更高任期消息限制。简化来自职责集中和约束加强，而不是相信某一台机器永远正确。

随机选举超时看似增加了不确定性，却减少了设计复杂度：不必制定服务器排名及一整套高排名服务器失败后的让位规则。它改善的是避免反复分票的概率和恢复速度；同任期不会选出两个 leader 的安全保证，仍来自持久化的一人一票与多数相交。

## 3. 把 Figure 2 当成一组不变量，而不是流程脚本

Figure 2 位于 PDF 第 4 页，概括固定成员集、尚未加入快照的基本算法。它的各组规则可以反复触发，不是从左上到右下执行一次的程序。以下按规则的作用重组，字段名保留原名，便于对照论文。

先找触发条件，再读表。把一次 RPC 当成记录卡：

| 触发 | 先处理什么 | 只有满足哪些条件才继续 |
|---|---|---|
| 收到请求或回复 | 先比较 RPC 任期；见到更高任期更新、清旧票并退回 follower | 过期请求拒绝；过期选举或复制的回复不能给本轮加票或加进度 |
| follower 等不到主且没有授票 | 超时后转 candidate，增任期、投自己、重置时钟、并行拉票 | 按不同成员计票，过半才当选；再超时开新任期，不复用旧票 |
| candidate 遇到合法同任期主 | 退回 follower | 仍按普通 AppendEntries 验前驱；接受身份不等于日志检查成功 |
| 当选或空闲 | 初始化各从机进度；当选即发空 AppendEntries，空闲也周期发送 | 有欠项则从各自的 `nextIndex` 发，成功更新进度，前缀失败才作日志回退 |
| 本机 `commitIndex > lastApplied` | 取下一个尚未执行的索引 | 逐条应用，不跳号；服务只能用对应命令的执行结果作答 |

所有改变持久字段的路径都受下文 §3.2 的约束，**包括拒绝路径**。例如我在任期 8 接到任期 9 的候选者，日志比较没通过，仍得记住见过 9。若只在投赞成票时落盘，重启后就可能误接任期 8 的旧请求。

### 3.1 三种进度必须分开

| 概念 | 含义 | 可以推导的事实 |
| --- | --- | --- |
| 日志已存储 | 本机已有某条记录 | 这条记录仍可能被后续 leader 覆盖 |
| `commitIndex` | 本机已知不可再改变的日志前缀终点 | 到这里的命令可以按顺序交给状态机 |
| `lastApplied` | 状态机已经执行的前缀终点 | 业务状态反映了这些命令的效果 |

基本模型中始终应有 `lastApplied ≤ commitIndex ≤ lastLogIndex`。例如日志已有 30 条、已知提交到 28、执行到 25，表示接下来可以执行 26–28，不能跳过 26，也不能因为 29 在本机就执行它。

“提交”是一种协议保证，`commitIndex` 是本机对该保证的认知。条目已经安全，并不意味着所有 follower 已立即收到提交通知。反过来，只有一台机器自称提交也不会让条目自动安全。

### 3.2 哪些信息不能在重启时忘掉

Figure 2 将三个字段列为持久状态：

- `currentTerm`：已经见过的最大任期，不能恢复成更小值。
- `votedFor`：本任期投给谁；进入更高任期时，旧任期投票不再占用新任期的一票。
- `log[]`：命令及其创建任期；复制旧条目不能给它重新贴当前任期。

这些状态发生变化后，要在依赖这些变化的 RPC 响应发出前可靠保存。否则，内存里的正确算法也会在崩溃后失效。

**原创反例：** 五台机器 A–E，A 获得 A、B、C 三票而当选。若 C 回复投票成功后没有保存 `votedFor` 就崩溃，它恢复后又可能投给 D。D 获得 C、D、E 三票，于是同一任期出现两个当选 leader。错误不是多数算法失效，而是交点 C 忘记了自己已经承诺过什么。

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

<form class="rag-reel" id="vote-before-reply" tabindex="-1" aria-labelledby="vote-before-reply-title">
<div class="rag-toolbar">
<strong id="vote-before-reply-title">把落盘挪到回复之后，会出现什么历史？</strong>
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
<figure class="diagram" id="vote-before-reply-full" title="全图 · 同一台 C，两种程序顺序。"><img src="assets/diagrams/vote-before-reply.svg" width="456" height="406" alt="C 的两种应答顺序导致不同重启结果" /></figure>
<p><strong>同一台 C，两种程序顺序。</strong>左路先答应，右路先把本任期和投票对象写稳。两路都在回信后立即崩溃。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-before-reply-1" title="1 / 3　A 先来拉票。"><img src="assets/diagrams/vote-before-reply-1.svg" width="456" height="406" alt="先答应与先保存两条分支" /></figure>
<p><strong>A 先来拉票。</strong>两段程序在内存里做的决定都对，A 也都能收到成功。只看网络包抓不到错误。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-before-reply-2" title="2 / 3　在落盘空档断电。"><img src="assets/diagrams/vote-before-reply-2.svg" width="456" height="406" alt="一侧空票，另一侧保留 A" /></figure>
<p><strong>在落盘空档断电。</strong>令左路在尚未落盘时停机。重启看磁盘，它读出空票；右路记得已投给 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-before-reply-3" title="3 / 3　D 带同一任期来拉票。"><img src="assets/diagrams/vote-before-reply-3.svg" width="456" height="406" alt="错误分支重复投票，正确分支拒绝" /></figure>
<p><strong>D 带同一任期来拉票。</strong>若日志一样新，左路能让 A、D 各自拿到多数；右路会拒绝 D。持久化正是同一票跨重启仍有效的条件。</p>
</div>
</div>
</form>

同理，follower 在日志没有可靠保存前回复复制成功，可能让 leader 把随后会丢失的内存副本计入多数。

`commitIndex`、`lastApplied` 在 Figure 2 的基本模型中是易失状态；`nextIndex[]`、`matchIndex[]` 在每次当选后重新建立。**这不等于有持久业务状态的系统可以随意忘掉执行进度。** 若业务状态保留下来，却从日志开头重新执行非幂等命令，就会重复扣款。日志、状态机、执行边界与快照需要一套一致的恢复约定，见第 6、7 节。

### 3.3 任期与选举资格

任期是逻辑上的世代号，不是墙钟时间。一个任期可以没有 leader；不同机器也不必同时进入同一任期。网络分区时可能有不同任期的机器都自认为 leader，但同一任期最多只有一个通过多数票选出的 leader。

基本算法收到 RPC 请求或响应时，若发现更高任期，就更新任期并转成 follower；旧任期请求被拒绝。candidate 收到同任期的合法 leader 的 AppendEntries 也应退回 follower，不必等到任期更大。

投票必须同时满足两个条件：

1. 本任期尚未投票，或已经投给同一个 candidate；后者使重复投票 RPC 可以得到一致响应。
2. candidate 的日志至少与自己的日志一样新。

“新”按最后一条日志的二元组比较，**先比任期，再比索引**。把最后一项的 `lastLogTerm` 和 `lastLogIndex` 简记为 $t$、$i$，候选者用下标 $c$，投票者用 $v$：

$$
(t_c,i_c)\geq_{\mathrm{lex}}(t_v,i_v).
$$

例如 `(8,12)` 比 `(7,100)` 新；同为任期 8 时，`(8,13)` 才比 `(8,12)` 新。比较的是最后一个**日志条目**的任期，不是 candidate 正在竞选的 `currentTerm`。这也不是“长日志永远优先”。

Figure 2 对 follower 的超时条件明确区分：收到当前 leader 的 AppendEntries，或向 candidate **授予**投票，会影响继续等待的时机。不能把任意收到的消息，尤其被拒绝的旧请求，都当作重置超时的依据。

### 3.4 AppendEntries 验证的是前缀

`prevLogIndex`、`prevLogTerm` 指向此次待发送条目之前的边界。接收方先验证该位置存在且任期相同，才能接受后续条目。这使一次局部检查可以承接已经建立的前缀一致性。

处理时要区分三件事：

- **前缀检查失败：** 拒绝，不能先删掉日志再说。
- **前缀匹配，但新条目与本地同索引不同任期：** 从第一个冲突点起删除本地后缀，再接入 leader 的条目。
- **已有相同条目：** 保留；仅补上没有的部分。

例如本地索引 1–5 的任期是 `[1,1,3,3,3]`。一个重复 RPC 只带来索引 3 的同一条任期 3 记录，不能因此删除 4–5。没有冲突，不等于有删后缀的理由。

空的 AppendEntries 仍使用这套前缀检查。心跳不是一种“无条件成功”的独立消息。成功证明的是本次已匹配的前缀，不能替 leader 确认从未验证过的 follower 尾巴。

接收方的提交上界也必须限制在此次 RPC 已确认匹配的终点：对应 `prevLogIndex + len(entries)`；空消息时就是 `prevLogIndex`。不能仅取本地日志末尾，因为那一截可能还是旧 leader 留下的不同历史。提交位置只向前推进。

<form class="rag-reel" id="empty-prefix" tabindex="-1" aria-labelledby="empty-prefix-title">
<div class="rag-toolbar">
<strong id="empty-prefix-title">主通告已提交到 5，从机也有五项，何时仍只能到 3？</strong>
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
<figure class="diagram" id="empty-prefix-full" title="全图 · 限制的是这次消息能证明的范围。"><img src="assets/diagrams/empty-prefix.svg" width="456" height="406" alt="两行前 3 格相同，末两格分别为 5、5 和 4、4" /></figure>
<p><strong>限制的是这次消息能证明的范围。</strong>假设从机此前已知提交到 2。两边的 4、5 不同，消息只验证到 3，不能把从机旧尾部当成已提交前缀。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="empty-prefix-1" title="1 / 3　先标前驱。"><img src="assets/diagrams/empty-prefix-1.svg" width="456" height="406" alt="空心跳止于索引 3" /></figure>
<p><strong>先标前驱。</strong>主发送的空消息给出索引 3、任期 3，并通告其提交到 5。格内数字是条目创建任期。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="empty-prefix-2" title="2 / 3　验证第三格。"><img src="assets/diagrams/empty-prefix-2.svg" width="456" height="406" alt="索引 3 上下对齐" /></figure>
<p><strong>验证第三格。</strong>从机第 3 格匹配，故前缀相同。没收到第 4 格的替换条目，就没有在此处执行删除的依据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="empty-prefix-3" title="3 / 3　分别算删除与提交。"><img src="assets/diagrams/empty-prefix-3.svg" width="456" height="406" alt="提交上界是 5 与 3 中较小的 3" /></figure>
<p><strong>分别算删除与提交。</strong>本地旧尾部暂留；已知提交位置从 2 推到 3。后来若收到更短的迟到消息，也不得把已知提交位置调低。</p>
</div>
</div>
</form>

### 3.5 `nextIndex` 是尝试位置，`matchIndex` 是证据

leader 初始把每个 follower 的 `nextIndex` 设为自己末尾的下一格，先试探它是否已经追上；失败后向前回退。`matchIndex` 则表示已确认复制到该 follower 的位置，在本次领导任期内单调增加。

两者不能互换：乐观猜测“下一次可以从 50 发”不等于证明对方已经保存到 49。异步响应还需要与发出请求时的任期和范围关联，不能让旧失败响应抹去新成功响应带来的进度。这是从字段含义得到的实现约束，而不是另一套协议。

§5.3 还提到可返回冲突任期及其首索引，使回退按任期段跳跃；这是减少失败 RPC 的优化，不改变一致性判断。

## 4. 为什么旧任期条目有多数副本仍不够

### 4.1 提交规则的三个条件

Figure 2 中 leader 推进提交位置到 $N$，需要同时满足：

$$
\begin{gathered}
N>\mathtt{commitIndex},\\
\#\{i:\mathtt{matchIndex}[i]\geq N\}\geq q,\\
\mathtt{log}[N].\mathtt{term}=\mathtt{currentTerm}.
\end{gathered}
$$

多数计数包含 leader 自己可靠保存的那份。三个条件少一个都不是原算法：特别是最后一项不是性能优化，而是 §5.4.2 的安全限制。

提交当前任期的条目后，其前面的整个日志前缀也随之提交，包括旧任期条目。旧条目被重新发送时仍保留创建时的任期，不是把它改成新任期来绕过限制。

### 4.2 Figure 8 的关键不是“有一台坏机器”

Figure 8 位于 PDF 第 8 页。图中格子里的数字是**条目任期**，不是客户命令。先看其中 (c) 的状态，省略共同的索引 1：

| 服务器 | 索引 2 | 索引 3 |
| --- | --- | --- |
| S1，当前任期 4 的 leader | 任期 2 的 X | 任期 4 的 Z，仅本地 |
| S2 | 任期 2 的 X | — |
| S3 | 任期 2 的 X | — |
| S4 | — | — |
| S5，曾是任期 3 的 leader | 任期 3 的 Y | — |

X 已在 S1、S2、S3 三台上。然而一旦 S1 崩溃，S5 可以在更高任期竞选：S2、S3 的日志最后任期是 2，S5 的最后任期是 3，因此它们可以投票给 S5。S5 当选后用 Y 替换 X，对应分支 (d)。

<form class="rag-reel" id="figure-eight-fork" tabindex="-1" aria-labelledby="figure-eight-fork-title">
<div class="rag-toolbar">
<strong id="figure-eight-fork-title">遮住 Figure 8 的右半边，X 会怎样？</strong>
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
<figure class="diagram" id="figure-eight-fork-full" title="全图 · 把同一时刻分成两种未来。"><img src="assets/diagrams/figure-eight-fork.svg" width="456" height="406" alt="X 有三份，左路被 Y 覆盖，右路随 Z 提交" /></figure>
<p><strong>把同一时刻分成两种未来。</strong>顶栏只列索引 2、3，空表示仅有共同的第 1 项。两条路在同一个阶段分开，不是先覆盖再恢复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="figure-eight-fork-1" title="1 / 3　阶段 (c)。"><img src="assets/diagrams/figure-eight-fork-1.svg" width="456" height="406" alt="S1 有 X、Z，S2 和 S3 有 X，S5 有 Y" /></figure>
<p><strong>阶段 (c)。</strong>S1 是任期 4 的主，X 仍标记为任期 2。S5 虽然暂时不可达，却有末任期更大的 Y。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="figure-eight-fork-2" title="2 / 3　让 S1 现在崩溃。"><img src="assets/diagrams/figure-eight-fork-2.svg" width="456" height="406" alt="分支 d 中 S5 能胜出，覆盖 X" /></figure>
<p><strong>让 S1 现在崩溃。</strong>S5 恢复后可在新一轮拿到自己与 S2、S3 的票。两位持有 X 的投票者也会认可任期 3 的尾巴。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="figure-eight-fork-3" title="3 / 3　回到 (c)，换一个先后顺序。"><img src="assets/diagrams/figure-eight-fork-3.svg" width="456" height="406" alt="分支 e 中三台保存本届 Z，S5 不再有资格赢" /></figure>
<p><strong>回到 (c)，换一个先后顺序。</strong>S1 把任期 4 的 Z 也复制给 S2、S3。带 Y 的 S5 至多拉到自己和 S4；Z 过半，连带 X 一起安全。</p>
</div>
</div>
</form>

这里所有机器都遵守规则；多数确实相交；X 仍可能被覆盖。原因是：**某条旧记录的副本数，不能约束其他候选人的最后日志任期。** 所以 X 此时不能仅凭计数认定提交。

分支 (e) 改变的不是“又复制了一份 X”，而是让任期 4 的 Z 也到达 S1、S2、S3。现在任何选举多数都要碰到这个多数；只带任期 3 日志的 S5 无法从这些交点获得足够的票。Z 可以直接提交，X 作为它的前缀间接提交。

需要区分两个命题：

- **错误命题：** 只要某个旧条目现在出现在多数机器上，就能据此宣布提交。
- **正确命题：** 已经按规则提交的条目，会保留在未来 leader 的日志中，不必每个任期重新提交一次。

论文还承认某些更强事实可能足以判断旧条目安全，例如所有服务器都保存了它；但 Raft 为了规则简单，统一使用上述保守判断。

### 4.3 五个性质如何接起来

Figure 3 的性质可以串成一条证明路线：

1. **Election Safety：** 同任期只有一个当选 leader，来自一人一票和多数相交。
2. **Leader Append-Only：** 当 leader 期间只追加，不覆盖自己的日志；不是说服务器永远不能作为 follower 删除冲突后缀。
3. **Log Matching：** 两份日志若在同一索引有同一任期的条目，到该位置的整个前缀都相同。这来自同任期唯一 leader、条目不改位置及 AppendEntries 的归纳检查。
4. **Leader Completeness：** 某条目提交后，后续任期的 leader 都拥有它。这里需要把选举新旧比较与当前任期提交规则合起来证明。
5. **State Machine Safety：** 任何服务器在某个索引执行了命令，就不会有另一台在同一索引执行不同命令。

“日志最终一样”不能替代第五条。两台机器先各执行不同命令，再把日志修成一样，业务副作用早已发生。

### 4.4 Figure 9：交点服务器为什么会阻止坏 leader

PDF 第 9 页 Figure 9 把证明中的交点画成 S3：它先接受任期 $T$ 的日志，后参与任期 $U$ 的选举。以下是 §5.4.3 的证明骨架，重点是每一步用到了哪个约束。

假设当前任期 $T$ 的条目 $e$ 已经按多数规则提交，却存在一个更高任期 leader 没有 $e$。选取**最早**出现这种情况的任期 $U$。

1. 任期 $T$ 的复制多数与任期 $U$ 的选票多数相交，取交点服务器 V。
2. V 必须先接受 $e$，再投票给 $U$。反过来，V 已经进入 $U$，就会拒绝任期 $T$ 的旧复制请求。
3. V 投票时仍有 $e$。因为 $T$ 到 $U$ 之间的所有 leader 都有它——这是“选择最早坏 leader”的作用；这些 leader 不会让 follower 删除该共同条目。
4. V 愿意投票，说明新 leader 的日志至少与 V 一样新。

<form class="rag-reel" id="intersection-proof" tabindex="-1" aria-labelledby="intersection-proof-title">
<div class="rag-toolbar">
<strong id="intersection-proof-title">“最早一个缺 e 的主”这个限定用在哪里？</strong>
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
<figure class="diagram" id="intersection-proof-full" title="全图 · 先保交点，再看候选人的日志。"><img src="assets/diagrams/intersection-proof.svg" width="456" height="406" alt="V 在 T 保存 e，在 U 投票，候选者两类可能都不能漏掉 e" /></figure>
<p><strong>先保交点，再看候选人的日志。</strong>设 e 在自己的任期 T 过半；U 是后来第一次缺 e 的领导任期。V 是两个多数的交点，不是指定的一台特殊机器。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="intersection-proof-1" title="1 / 3　先后次序不能倒。"><img src="assets/diagrams/intersection-proof-1.svg" width="456" height="406" alt="时间从复制 T 经 V 到竞选 U" /></figure>
<p><strong>先后次序不能倒。</strong>如果 V 已投 U，再来的 T 会被拒绝。所以 V 先存 e。中间各届都含 e，投票前它仍在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="intersection-proof-2" title="2 / 3　若两边末任期相同。"><img src="assets/diagrams/intersection-proof-2.svg" width="456" height="406" alt="相同任期、长度不短，继承前缀" /></figure>
<p><strong>若两边末任期相同。</strong>候选者至少同样长。同一任期只由一位主追加，V 的末条所在位置也在获选者的日志里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="intersection-proof-3" title="3 / 3　若候选者末任期更大。"><img src="assets/diagrams/intersection-proof-3.svg" width="456" height="406" alt="较新尾部来自仍有 e 的中间主" /></figure>
<p><strong>若候选者末任期更大。</strong>它来自 T 与 U 之间的一届。最早性再次起作用：那一届也有 e，继承其条目便继承 e。</p>
</div>
</div>
</form>

接下来分两种情况：

- **末尾任期相同。** 新 leader 的日志至少同样长。该任期的条目都由同一 leader 产生，结合 Log Matching，新 leader 必然包含 V 到 $e$ 的前缀。
- **新 leader 的末尾任期更大。** 这个末尾条目来自 $T$ 之后、$U$ 之前的某位 leader。根据最早坏 leader 的假设，那位 leader 已经包含 $e$；继承它的后续条目，也就通过 Log Matching 继承了包含 $e$ 的前缀。

两种情况都与“没有 $e$”矛盾。当前任期条目因此不会从未来 leader 丢失，它带着提交的旧前缀也不会丢失。最后加上“只执行已提交条目，按索引顺序执行”，才能得到状态机安全性。

这也解释了为什么单说“两个多数一定相交，所以安全”是不完整的证明：第 2、3 步需要任期与历史不被遗忘，第 4 步及分类讨论需要具体的投票限制。

## 5. 崩溃恢复与时间：安全不依赖准时，可用性依赖

§5.5 的 follower/candidate 恢复相对简单：未得到回复就重试，重复请求不能产生重复日志效果。持久化让恢复后的节点继续遵守投票和日志承诺，RPC 幂等处理让“已做完但回复丢失”可重试。

需要再强调一层区别：AppendEntries 重试不会重复插入同一日志记录，不代表客户重试不会以**不同日志索引**插入同一业务命令。后者属于第 8 节的客户语义。

§5.6 给出的可用性条件是：

$$
\text{广播耗时}\ll\text{选举超时}\ll\text{平均故障间隔}.
$$

- `broadcastTime` 包括并行发送 RPC 并收到响应的时间，实践中也受稳定存储写入影响。
- `electionTimeout` 太接近广播耗时，会把正常延迟误当成 leader 失败，导致频繁选举。
- `electionTimeout` 太大，则真实故障后等待太久。
- `MTBF` 是单服务器平均故障间隔，不能把系统设计成刚选出 leader 就大概率再次失效。

原文举出的广播耗时 0.5–20 ms、可能的选举超时 10–500 ms，以及选举例子中的 150–300 ms，都是论文语境下的量级说明，不是所有环境的配置常数，也不是 2026 测试器的要求。

安全性的含义是：即使这些量级关系被破坏，也不能把不同命令都作为同一索引的已提交命令执行。可能停顿、频繁换 leader，但不能因此放松多数规则。

## 6. 快照保存的是执行结果，还要保留日志边界

### 6.1 为什么“删旧日志”必须知道状态来自哪里

§7 从 PDF 第 11 页右栏底部开始。完整日志不断增长，会增加存储、重启重放和落后副本追赶的成本。快照把一个已执行前缀压缩为状态机当前状态，使恢复不必从第一条命令重放。

Figure 12 在 PDF 第 12 页：原日志索引 1–5 被快照替代，快照保存 `lastIncludedIndex=5`、`lastIncludedTerm=3`，业务状态为 `x=0,y=9`；索引 6、7 仍留在日志中。这里的边界元数据不可省略：下一条日志 6 的前驱 5 虽然已经删掉，它的索引和任期仍是 AppendEntries 检查所需的接点。

**原创例子：** 库存状态机已经执行到索引 40，库存为 12。快照应该表达“执行到 40 后库存是 12”，而不是只保存数字 12。否则恢复时无法判断日志 39 是否已经反映在 12 里面，也无法知道 41 应接到哪段历史后面。

快照边界必须对应状态机**已经执行**的已提交前缀。`commitIndex=45`、`lastApplied=40` 时，不能拿当前内存状态宣称它覆盖到 45。

### 6.2 本地压缩与远程安装是不同场景

每台服务器可以独立生成自己的快照，不必经 leader 批准。原因是压缩的内容已经达成共识，改变的是保存方式，不是命令的决定顺序。让每个 follower 都接收 leader 的完整快照，通常反而浪费网络带宽。

但若 leader 已删掉落后 follower 下一步需要的日志，单靠 AppendEntries 回退已经找不到可发送的数据。这时需要发送快照，帮助 follower 跨过被压缩的历史。

Figure 13 的 InstallSnapshot 包含当前任期、leader 身份、快照边界索引/任期，以及分块传输的 `offset`、`data`、`done`。论文按顺序发送数据块；接收每块也提供了 leader 仍在工作的信号。它描述的是论文协议，不能据此要求课程实验实现相同的分块网络接口。

安装时最重要的分叉是日志是否能与快照边界衔接：

| follower 现有信息 | 判断 | 对后缀的处理 |
| --- | --- | --- |
| 边界索引存在，任期也相同 | 已有日志包含同一前缀 | 保留边界之后的条目 |
| 边界不存在或任期不同 | 无法证明已有后缀属于这份历史 | 不保留未经证明可衔接的旧后缀 |

例如收到边界 `(40,7)`，本地索引 40 也是任期 7，则 41 之后的日志可以保留；本地索引 40 若是任期 6，即使索引相同，也不能把后面的条目接上去。

“收到快照”也不等于“无条件回退业务状态”。过时快照、恢复时已经加载的快照和并发执行进度，要由具体实现的安装与交付约定协调。论文图表不能代替应用层的恢复协议。

### 6.3 快照的成本与一致性

论文比较了全量快照和增量压缩。日志清理、LSM 树可以平滑压缩成本，但引入更多机制；状态机采用 LSM 树时，也可以通过快照式接口与 Raft 衔接。这里没有把这些外部存储方案的论文作为已读材料。

生成太频繁，会浪费写带宽；生成太少，会占用空间并增加恢复时间。§7 提出一个简单策略：日志达到某个字节阈值时生成快照，并让该阈值显著大于预期快照大小，以摊薄额外写入。

快照生成期间，状态不能一半来自执行到 40，一半来自执行到 45。论文讨论 copy-on-write、函数式数据结构及操作系统 `fork` 等方式，使写快照时还能处理新命令。这是在保护某个一致的状态切面，不是暂停共识的唯一实现方法。

恢复还需要让快照字节、压缩边界和剩余日志彼此一致。若保存了“前 40 条已删除”的 Raft 状态，却仍留下只覆盖到 30 的旧快照，中间十条就没有恢复依据。这是快照保存与日志裁剪需要协调的根本原因。

## 7. 从论文持久化模型到 2026 实验接口

课程采用 2021 视频，但实验固定为 2026 版本。以下只指出阅读时的对应关系；具体实验步骤以实验说明、指导及固定源码为准。

| 论文概念 | 2026 实验阅读时应注意 |
| --- | --- |
| 稳定存储 | Lab 3 使用 `Persister.Save(raftstate, snapshot)`，不是旧教程中的 `SaveStateAndSnapshot` |
| 原子保存状态与快照 | 保存当前 Raft 状态时，还要维护当前有效快照；不能在随后一次保存中把它意外清空 |
| 状态机应用与恢复 | `ApplyMsg` 区分命令与快照；启动时服务已有自己的快照恢复流程，不能重复交付旧状态 |
| 日志索引 | 快照删除物理前缀后，逻辑索引不从 1 重新编号；数组下标与日志索引不再直接相等 |
| Figure 13 分块协议 | 不能仅因论文列出 `offset/done`，就扩展实验要求或改动公共接口 |

这些接口事实沿用项目固定提交 `513cac0aef010750fc74688da8a395974a83cf7a` 的静态核对记录；本页没有运行实验测试。

## 8. 客户请求、重复执行和线性一致读

### 8.1 找到 leader 还不足以得到成功结果

§8 的客户首先尝试联系某个节点；follower 可告知最近知道的 leader；超时后再寻找新的节点。这些地址提示可能过期，客户端仍需要处理失败。

业务请求只有在对应日志提交并由状态机执行、产生结果后，才适合返回成功。单纯进入 leader 的本地日志，或底层 `Start` 接受了提议，都不代表请求已经生效。

### 8.2 去重保护的是请求身份，不是日志位置

**原创例子：** 客户 K 请求“把库存减少 3”，命令在索引 70 提交并执行，但回复在网络中丢失。K 重试，新 leader 把同一请求写入索引 74。Raft 能保证各副本都执行相同的 70 和 74，却不会自动知道这两条本来只想执行一次。

论文的解决思路是：客户端为命令分配唯一序号，状态机记录每个客户端最近处理的序号及对应结果；再次遇到同一请求时复用结果，不再次改变业务状态。

由此有三个实现层推论：

1. 请求重试必须保留同一身份，不能每次超时都换新序号。
2. 去重状态也属于服务状态，需要跟随复制和快照恢复；仅保存在旧 leader 的临时内存里不够。
3. “每个客户端只保存最近一次”的简化描述适合配合顺序请求的客户端模型。若同一客户端允许多个请求并发、乱序完成，需要更完整的请求窗口和结果保留约定；§8 没有展开这些机制。

**这不是 2026 版本化 Put 的接口要求。** 2026 KV 使用 `Put(key,value,version)`，版本匹配才更新；重试后的不确定性由 Clerk 的 `ErrMaybe` 等语义表达。论文中的 `(clientID, requestID)` 去重设计不能替换该 API，也不能把旧版 Get/Put/Append 教程当作本版作业说明。

### 8.3 只读请求不写日志，需要补上两类证据

“读不改变状态，所以直接读 leader 内存就安全”是错误的。被网络隔离的旧 leader 仍可能自认为在位，而另一侧多数已经完成新写入。

论文 §8 的免日志读方案需要两类证据：

1. **历史已经明确。** 新 leader 具备已提交条目，但刚当选时未必知道提交边界。先提交一条当前任期的条目，可以把前面的历史一并确认为已提交。论文使用当选后的空操作 `no-op` 来实现。
2. **此次读取时权威仍有效。** 在响应读请求前，与多数交换心跳，确认自己未被更高任期取代。仅凭旧的一次选举胜利或之前缓存的心跳结果不够。

此外，实际读取的状态机必须已经应用到相应的安全读取边界；“已知日志提交到这里”和“内存已经执行到这里”不是一回事。这是把前面的执行进度模型接到只读路径上的必要条件。

<form class="rag-reel" id="read-barriers" tabindex="-1" aria-labelledby="read-barriers-title">
<div class="rag-toolbar">
<strong id="read-barriers-title">主在任，读出来的库存就一定够新吗？</strong>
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
<figure class="diagram" id="read-barriers-full" title="全图 · 三件事分别取证。"><img src="assets/diagrams/read-barriers.svg" width="456" height="406" alt="确认历史、读时权威及应用进度三道条件" /></figure>
<p><strong>三件事分别取证。</strong>自拟一条读路径：本任期条目提交到 41，读开始时记下这个安全下界，再向多数确认、等待应用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-barriers-1" title="1 / 3　确认此前的历史。"><img src="assets/diagrams/read-barriers-1.svg" width="456" height="406" alt="本届已提交到 41" /></figure>
<p><strong>确认此前的历史。</strong>选举保证带着已提交条目，不等于已知道哪些可以执行。先用本任期提交把前缀带上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-barriers-2" title="2 / 3　确认这次请求开始后的领导权。"><img src="assets/diagrams/read-barriers-2.svg" width="456" height="406" alt="读开始后发起心跳并获多数确认" /></figure>
<p><strong>确认这次请求开始后的领导权。</strong>旧心跳不能排除两次读取之间已经换主。需要能对应此次读取的多数确认，遇更高任期退下。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-barriers-3" title="3 / 3　等待状态机追上。"><img src="assets/diagrams/read-barriers-3.svg" width="456" height="406" alt="状态机追到 41 后读取" /></figure>
<p><strong>等待状态机追上。</strong>假如库存表只执行到 39，还要执行 40、41。否则协议已经决定的补货可能仍看不见。</p>
</div>
</div>
</form>

一个方向的证明直觉是：如果更高任期 leader 已经在读开始前完成了写入，其选举多数会与此次确认的多数相交；相交节点的任期信息应阻止旧 leader 把这一轮当成仍有权威的确认。若新的领导权在确认之后才出现，读操作可以在线性化顺序中放在那次后续变化之前。

论文还提到可以用租约减少交互，但租约要依赖有界时钟偏差等时间假设。不能同时采用依赖时钟的读优化，又不加区别地宣称整条读路径仍完全不依赖时间来保证安全。

### 8.4 `no-op` 与实验命令索引不要混为一谈

§8 的 `no-op` 是完整服务为确认当前任期提交边界而采用的方案；论文由 Raft 在新任期开始时提交它，不把它定义成客户端业务请求。Figure 2 本身没有列出“当选后插入 no-op”这一步。

Lab 3 面向 Raft 接口和测试器，不是这篇论文中的完整 KV 服务。测试器对 `Start` 返回的索引和 `ApplyMsg.CommandIndex` 有可见约定。额外插入内部条目会占用真实日志索引；简单把它隐藏或从外部索引里减掉，也会改变接口含义。

因此应先遵循固定实验的命令交付、索引和恢复约定，再考虑是否需要内部条目及其支持。不要只抄“当选就插 no-op”或“读不进日志”两句话，便把论文的服务优化直接搬进基础实验。

## 9. 评估到底支持了多强的结论

论文 §9 同时评估理解难度、正确性和性能，三者的证据类型不同。开头报告实现约 2000 行 C++，不含测试、注释和空行；约 25 个第三方开源实现是 2014 年论文写作时的观察，不是今天的统计。

### 9.1 可理解性：测到了学习差异，没有证明人人都更容易

§9.1 的参与者来自 Stanford 和 UC Berkeley 的相关课程，共 43 人。每人学习两种算法并分别答题，学习顺序大致对半安排。测验不仅考记忆，也要求推断边界情况。

PDF 第 14 页 Figure 14、15 和 Table 1 对应的数据与限制如下：

| 观察 | 数据 | 合理解释 |
| --- | --- | --- |
| 两份满分 60 的测验均分 | Raft 25.7；Paxos 20.8 | 本次实验平均相差 4.9 分，不是正确率高出 4.9% |
| 个体比较 | 43 人中 33 人 Raft 得分更高 | Figure 14 对角线上方的点代表这些参与者 |
| 主观实现/讲解难度 | 两个问题各有 41 个回答，其中各 33 人倾向 Raft 更容易 | Figure 15 的主观判断，分母不是 43 |
| 既有知识 | 15 人报告接触过 Paxos | 会影响原始分差，不能忽略 |
| 教学材料 | Paxos 视频长 14% | 作者试图给足教学内容，不是严格等时对照 |

Table 1 列出同一讲师、成对设计题目难度、使用评分标准并随机交替批改等减偏措施。它们让比较更可信，但不能消除学生群体、题目选择及参与者知道研究假设等全部影响。

论文的配对 t 检验报告：按其统计方法，95% 置信水平下总体平均分差至少为 2.5 分。回归模型在纳入先验经验与学习顺序后，预测 Raft 的差异为 12.5 分；这不是实际样本均分差。模型还预测先做 Paxos 测验会使后续 Raft 分数低 6.3 分，作者没有给出确定解释。

最稳妥的结论是：这项受控教学实验为 Raft 更易学提供证据，而不是证明任意工程师、任意教学材料或所有复杂实现中都必然更容易。

### 9.2 正确性：规格、证明与代码是三件事

§9.2 描述约 400 行 TLA+ 规格，覆盖 §5 的共识机制，并报告对日志完整性性质的机械化证明。但作者同时说明：该证明依赖尚未机械核查的部分不变量，例如规格的类型安全；状态机安全性另有约 3500 词的非形式化证明。

所以不能把论文压缩成“整个实现已形式化验证，无任何假设”。规格证明、实现是否忠实于规格、快照与客户协议的集成，都需要分别判断。本次阅读核对了论文中的这一说明，没有阅读它所链接的完整 TLA+ 规格、博士论文或证明材料。

### 9.3 性能：重点测的是换主停顿

稳定 leader 复制新条目的正常路径，只需向足够多的其他副本完成一轮往返；结合 leader 自己形成多数，不用等待所有副本。论文指出批处理和流水线可进一步提高性能，但没有在这里给出覆盖各种负载的全面吞吐量对照。

Figure 16 位于 PDF 第 15 页，测量从 leader 崩溃到检测故障并选出新 leader 的无主时间。主要设置：

- 5 台服务器，广播时间约 15 ms；论文文字称 9 台服务器结果类似。
- 每轮让服务器日志长度不同，使一些 candidate 无法当选。
- 崩溃前同步发送一轮心跳，增加一起超时、分票的机会。
- 心跳间隔设为最小选举超时的一半，崩溃时刻在该间隔内均匀选取。
- 每条曲线 1000 次试验，固定 `150–150 ms` 的曲线例外，为 100 次。

| 改变量 | 原文报告的结果 | 不应混淆的地方 |
| --- | --- | --- |
| 固定 150 ms，不随机 | 测试中换主持续超过 10 秒 | 图上方横轴是对数刻度；不是普通网络往返就要十秒 |
| `150–155 ms`，仅 5 ms 随机范围 | 无主时间中位数 287 ms | 中位数不是均值，也不是最坏值 |
| `150–200 ms`，50 ms 随机范围 | 1000 次中最大完成时间 513 ms | 是该批试验最大值，不是协议的确定上界 |
| `12–24 ms` 的小超时 | 平均 35 ms，最长试验 152 ms | 降低超时有恢复收益，但继续降低会导致误选举 |

Figure 16 上图固定下界、改变随机区间宽度，下图同时缩放超时量级。两张图回答不同问题：随机化帮助打破分票，较小超时减少检测等待；不能把两种作用归成“随机越大越快”。

作者最终建议较保守的 150–300 ms 示例设置，以避免不必要的换主。它是上述实验与时间假设下的建议，不是跨硬件、跨网络、跨课程版本的普适数值。

## 10. 相关工作与适用边界

§10 将 Raft 放在 Paxos、Viewstamped Replication、ZooKeeper 及性能优化工作的背景下。这里的比较沿用论文当时的描述，不声称核查了这些系统今天的实现。

- **与 Paxos 的组织方式相比：** Raft 把 leader 选举放在共识核心中，用它约束后续日志流向；Paxos 的基本决议机制不以固定 leader 为必要条件，leader 常用于高效的正常路径。
- **与 VR 的比较：** 论文强调 Raft 新 leader 在选举时就应具备已提交历史；VR 的相关描述允许在换主中收集日志信息。这里比较的是恢复机制承担的位置。
- **与 ZooKeeper 的比较：** 原文指出发表的算法描述与实际实现细节未必相同，不能仅根据消息名称断言系统完全等价。
- **消息种类：** 作者在排除日志压缩和客户交互后，统计 Raft 的两种 RPC 请求及响应共 4 种消息，对比 VR、ZooKeeper 各 10 种。这是特定统计口径，不是 Raft 实际系统“永远只有四种消息”。
- **强 leader 的代价：** 数据流集中可能限制负载分散和广域网延迟。论文举 EPaxos 为例：利用可交换命令，在某些情况下可由任意节点用一轮通信提交；并发命令冲突时需额外处理。该比较说明取舍，不是本页已阅读或证明了 EPaxos。

§10 还有成员变更方案的比较，本次只辨认其在相关工作中的位置，不据此补写被课程明确跳过的 §6 算法。

§11 的核心结论是：可理解性影响实现能否保住原算法的性质。简单的图和少量 RPC 不是最终目标；让实现者能说明“删掉这个条件会产生什么反例”，才是这种设计方法的价值。

综合来看，Raft 的边界包括：非拜占庭模型、稳定存储假设、多数可达与时序条件、确定性状态机，以及需要额外设计的客户语义和持久业务状态。共识日志提供了服务的骨架，不会自动补齐服务全部语义。

## 11. 自测：用反例检验自己的理解

### 题 1：长度优先会怎样

投票者末条目为 `(term=6,index=80)`，候选者为 `(term=7,index=20)`。候选者的日志较短，是否应该因此拒绝？

<details><summary>答案</summary>

不应因此拒绝。Raft 先比较末条目的任期，候选者在这项条件上更新。仍需检查请求任期、本任期投票状态等其他条件。仅比较长度不是论文的规则。

</details>

### 题 2：为什么三个副本还不能回复成功

五节点集群中，任期 9 的 leader 确认索引 50 已在三台机器上，但该条目的任期是 7。能否只据此提交到 50？

<details><summary>答案</summary>

不能。缺少 `log[50].term == currentTerm`。可以通过按多数规则提交其后某条任期 9 的记录，间接提交到 50；若已经有其他协议事实证明 50 早就提交，也不需要重复提交。但仅有题述副本数不够。

</details>

### 题 3：心跳为什么也要查日志

一个空 AppendEntries 的 `prevLogIndex=30,prevLogTerm=8`，follower 的索引 30 是任期 6。leader 任期合法，是否可以直接回复成功并接受 `leaderCommit`？

<details><summary>答案</summary>

不能。合法 leader 身份不等于本地前缀已经匹配。应按前缀不一致处理，不能把未核实的本地后缀当成 leader 的已提交历史。

</details>

### 题 4：快照是否只要保存业务 Map

状态机快照包含完整库存表，为什么还需要 `lastIncludedIndex` 和 `lastIncludedTerm`？

<details><summary>答案</summary>

库存表只告诉恢复后的业务状态，不告诉它对应日志哪个前缀。索引决定后续从哪里接续和避免重复执行，任期帮助验证压缩边界是否与后续日志属于同一历史。

</details>

### 题 5：选举成功能否保证一次读是新的

leader 当选后已经提交过本任期条目。过了很久，它未经多数确认就直接读本地内存并返回，是否足够？

<details><summary>答案</summary>

不足。它可能已经被隔离，另一侧多数有新 leader 并完成更新。确认历史边界、确认读期间的领导权、把状态机应用到安全边界，是不同要求。

</details>

### 题 6：论文评估中的“513 ms”是什么

能否据此断言任何部署中 Raft 换主最多花 513 ms？

<details><summary>答案</summary>

不能。它是特定 5 节点设置、50 ms 随机区间下，1000 次试验里的最大值。网络调度、稳定存储耗时、负载、故障模式改变后，结果可能改变；Raft 没有在任意异步调度下的固定完成时间上界。

</details>

### 迁移题：恢复出库存 12，为什么还可能重卖三件？

执行到索引 70，库存已从 15 减为 12，客户 K 的第 7 号请求完成，但回信丢失。快照保存了库存和 `(70,9)`，没保存每客户结果表。换主后第 74 项又交付了 K 的第 7 号请求。日志匹配性质有没有被破坏？

<details><summary>区分恢复坐标和客户身份</summary>

没有证据说明两份日志在同一位置执行了不同命令。问题在服务把去重表漏在快照外：恢复后所有副本都可能一致地再扣三件，库存误降到 9。索引和任期回答从哪里继续，客户与序号回答这笔业务做过没有；两者都得恢复。该题采用论文 §8 的请求协议，不是 2026 的版本化 Put。

</details>

## 引用与来源

- **L5、L7 共读：** Diego Ongaro、John Ousterhout，*In Search of an Understandable Consensus Algorithm (Extended Version)*，PDF 首页标注 Published May 20, 2014。使用 [MIT 6.824 Spring 2021 指定快照](http://nil.csail.mit.edu/6.824/2021/papers/raft-extended.pdf)，共 18 页；不是把 2021 年课程镜像时间当成论文发表年份。
- **阅读定位：** 摘要、§1–§5.6 对应 PDF 1–9 及第 10 页 §6 之前的内容；§7 从第 11 页右栏底部开始，读到 §12 致谢及第 18 页文献表末。§6 成员变更明确跳过。论文页码与 PDF 页序相同。
- **图表核对：** Figure 2（PDF 4）、Figure 3–7（PDF 5–7）、Figure 8（PDF 8）、Figure 9（PDF 9）、Figure 12/13（PDF 12）、Figure 14/15 与 Table 1（PDF 14）、Figure 16（PDF 15）均对照实际页面图像；正文采用自主分析，未嵌入论文页面截图。
- **版本校注：** PDF 9 的安全性论证末尾将间接提交例子指向 Figure 8(d)，但图中提交当前任期条目、保护旧前缀的是分支 (e)；本页按图意说明。该页及 §9.2 也出现 `Log Completeness` 表述，本页将性质与 Figure 3 的 `Leader Completeness` 对照理解。
- **许可核对：** 查阅 [Raft 项目主页](https://raft.github.io/)及 [USENIX ATC 2014 论文页](https://www.usenix.org/conference/atc14/technical-sessions/presentation/ongaro)。前者页脚有 CC BY 3.0 Unported 标记，后者声明开放获取；没有据此确认该 MIT 扩展版 PDF 的完整翻译授权。网站页脚、开放下载、代码开源均不自动等于本论文快照获得同一许可，本页采用自主精读。
- **实验版本边界：** 项目 `sources/INTERFACE-AUDIT.txt` 的 2026 固定源码静态核对记录；本页只使用接口与恢复约定，不声称独立运行实验测试。
- **阅读范围边界：** 已核对 PDF 17–18 的文献表条目；未由此宣称阅读其链接的 Paxos、VR、EPaxos、博士论文、TLA+ 规格或用户研究附件。§10 的比较属于 Raft 论文作者的相关工作讨论。
