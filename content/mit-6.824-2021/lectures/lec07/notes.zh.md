---
source: MIT 6.824 Spring 2021 L7，Frans Kaashoek；完整英文自动字幕、2021 课表链接的 l-raft2.txt、raft2-faq.txt；Raft 共享论文精读位于 L5
license: 编者自主组织的中文笔记与自绘图；课程自有讲义按 CC BY 3.0 US 署名，外链论文不继承该许可。
status: 按 2021 课堂、讲义及论文重组，译稿配有原片抽帧；未核音，分组内部发言不可恢复。图中另设的故障、时刻、索引均为教学推演；未执行实验。
---

# L7：哪些历史可以删，哪些承诺不能退

**S3 刚把第 12 项删掉，稍后又要删前 80 项。哪一次会丢数据？**

先别按删了多少作答。把第 12 项从未提交的候选记录换成合法主的记录，是在放弃一条备选历史。把前 80 项压进快照，是在改写同一段历史的保存方式。两者都合法，但用错任意一次的条件，都可能让服务忘掉已经出售的最后一张票。

[上一讲的分歧](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t3600)把较新的尾巴画在 S3；[这一讲重新编号](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0660)，任期 5 的尾巴在 S2。以下按本讲，先假定 S2 在更高任期当选，不把“日志最新”直接当成选举结果。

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

<form class="rag-reel" id="repair-twelve" tabindex="-1" aria-labelledby="repair-twelve-title">
<div class="rag-toolbar">
<strong id="repair-twelve-title">S3 的第 12 项什么时候才能删？</strong>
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
<figure class="diagram" id="repair-twelve-full" title="全图 · 第一封被拒绝，第二封才修复。"><img src="assets/diagrams/repair-twelve.svg" width="456" height="406" alt="S2 与 S3 在第 11 格对齐，修复后两行第 12 格都是 5" /></figure>
<p><strong>第一封被拒绝，第二封才修复。</strong>按这讲的机器编号，S2 是新主，S3 留有任期 4 的旧项。图用修好后的日志标出第二封的两项工作：检查第 11 格、改写第 12 格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="repair-twelve-1" title="1 / 4　先猜它已经追上。"><img src="assets/diagrams/repair-twelve-1.svg" width="456" height="406" alt="S3 第 12 格任期 4 与主机任期 5 不符" /></figure>
<p><strong>先猜它已经追上。</strong>新主日志结束于 12，先把 nextIndex 设成 13。空心跳拿第 12 格作前驱，要求它的任期是 5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="repair-twelve-2" title="2 / 4　拒绝只是否定这次猜测。"><img src="assets/diagrams/repair-twelve-2.svg" width="456" height="406" alt="S3 原有任期 4 一项仍在" /></figure>
<p><strong>拒绝只是否定这次猜测。</strong>前驱不对，S3 不删任何数据。S2 仍没有从这次回复获得正面的匹配证据，只把下次发送位置退一格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="repair-twelve-3" title="3 / 4　换前驱，带上新内容。"><img src="assets/diagrams/repair-twelve-3.svg" width="456" height="406" alt="索引 11 任期匹配，索引 12 有冲突" /></figure>
<p><strong>换前驱，带上新内容。</strong>S2 发前驱索引 11、任期 3，以及要写入第 12 格的任期 5 项。S3 先核前驱，再看见真正的冲突。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="repair-twelve-4" title="4 / 4　替换、持久化、确认。"><img src="assets/diagrams/repair-twelve-4.svg" width="456" height="406" alt="S3 第 12 格替换为任期 5，nextIndex 回到 13" /></figure>
<p><strong>替换、持久化、确认。</strong>现在才从第一个冲突点起截断，接入新条目。S2 得到成功回复后，确认到 12，下次从 13 发。</p>
</div>
</div>
</form>

[重新走一遍前驱检查](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0780)。为什么只核第 11 格，不用把十条命令全传一遍？每一任期至多一位主，同一主不在同一索引创造两条记录；每次接入新项前，又检查它的前驱。沿这个归纳过程倒推，索引和任期同时匹配才足以锚定前缀。[课后有人正好追问了这一步](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t5970)。

## 1. 用四种“进度”拆开恢复问题

Raft（2）的核心问题是：**当日志分歧、进程重启、历史被压缩以后，服务为什么还能兑现此前的结果？**

先区分四种进度：

| 进度 | 它说明什么 | 它不能独自说明什么 |
|---|---|---|
| 已存储 | 本机保存了一条日志 | 该条目已经安全提交 |
| 已确认复制 | leader 得到 follower 的持久接收证据 | follower 已执行；任意旧项都可直接提交 |
| 已提交 | 该日志前缀不能被未来合法历史替换 | 本机服务已经执行到那里 |
| 已应用 | 服务已经执行该前缀 | 客户端一定收到了回复 |

许多错误都是把相邻两行合并：`Start` 返回就回复客户端；收到一份确认就把本地所有尾部当作匹配；`commitIndex` 已前进，就拿尚未执行到那里的 KV 表做快照。

课堂的讨论路线可这样查找，完整过程见[中文译稿](#/c/mit-6.824-2021/lec/lec07?v=draft)：

| 时间 | 想解决的问题 |
|---|---|
| [00:00–11:00](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0000) | 选举资格与图里没有画出的 currentTerm |
| [11:00–25:00](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0660) | 日志追赶、确认进度、旧任期条目为何不能只数多数 |
| [25:00–37:00](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t1500) | 快速回退与通信量 |
| [37:00–60:00](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t2220) | 持久化承诺、服务恢复与快照协作 |
| [60:00–72:20](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t3600) | 旧快照问题；中间分组区间只有会务字幕 |
| [72:20–89:00](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t4340) | Clerk、请求完成与线性一致性 |
| [89:00–108:46](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t5340) | 课后问答：旧 leader、索引、写时复制、Start 返回 |

## 2. “可以修日志”为什么不等于“可以撤回结果”

把历史分成两个部分：已经确定的前缀，以及尚未确定的候选尾部。Raft 可以通过换 leader、冲突检查重写候选尾部，但不能让某个位置已经执行的命令变成另一条。

这里有两种性质完全不同的删除：

1. **冲突修复：** 删除未提交、与合法 leader 冲突的后缀。删除意味着放弃这份候选历史。
2. **快照压缩：** 删除已应用前缀的逐条表示。删除不放弃历史；其效果已经保存在快照里。

所以，排查“日志变短”不能只看长度变化，要问：**被删的是未决定的备选项，还是已经被另一种可靠表示取代的确定历史？**

还有第三种操作不合法：服务已经用某个状态回复成功，却因旧快照到达把这个状态撤回。它既不是安全修复，也不是等价压缩。

### 多数相交，还需要交点记住什么

多数相交只给出一个共同节点；真正有用的是这个节点仍保留它之前确认过的事实，并在下一次投票或复制时执行限制。

若交点在重启时丢失投票记录，它可能重复投票；若丢失已确认的日志，下一轮选举可能绕过原来已经受到保护的历史。**持久化让跨时间的多数相交仍然有意义。**

### 为什么修好第 12 项仍不能据此答复客户

假定 S2 当选的是任期 6。它在索引 12 带来的仍然是任期 5 的记录。即使 S2 和 S3 都有，**[当前轮能直接数多数的那一格必须来自任期 6](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s1455)**。把这条限制拿掉，试着预测[课堂 Figure 8 里 X 的下场](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t1140)。

<form class="rag-reel" id="count-current-term" tabindex="-1" aria-labelledby="count-current-term-title">
<div class="rag-toolbar">
<strong id="count-current-term-title">旧项已有三份，再传一份旧项有用吗？</strong>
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
<figure class="diagram" id="count-current-term-full" title="全图 · 看最右边能直接决定的那一列。"><img src="assets/diagrams/count-current-term.svg" width="456" height="406" alt="X、Z 各三份，只有 Z 能按本届规则直接提交" /></figure>
<p><strong>看最右边能直接决定的那一列。</strong>按 Figure 8 的五节点情形，X 在第 2 格，Z 在第 3 格。Z 来自当前任期，过半时把 X 一同保护起来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="count-current-term-1" title="1 / 3　先到阶段 (c)。"><img src="assets/diagrams/count-current-term-1.svg" width="456" height="406" alt="X 三份，Z 一份，S5 持有 Y" /></figure>
<p><strong>先到阶段 (c)。</strong>共同的第 1 格不画。X 在 S1、S2、S3，Z 只在 S1；S5 有与 X 冲突的 Y。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="count-current-term-2" title="2 / 3　把票数和资格分开。"><img src="assets/diagrams/count-current-term-2.svg" width="456" height="406" alt="X 有三份但任期 2 不等于 4" /></figure>
<p><strong>把票数和资格分开。</strong>X 不能靠本轮计数直接提交。若此刻 S1 停机，带 Y 的 S5 末任期 3 比 S2、S3 的 2 更新，仍有机会胜选。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="count-current-term-3" title="3 / 3　把本届条目推到多数。"><img src="assets/diagrams/count-current-term-3.svg" width="456" height="406" alt="S1、S2、S3 共同持有 Z，X 也随之安全" /></figure>
<p><strong>把本届条目推到多数。</strong>S2、S3 接收并存好 Z 后，过半的日志末任期至少是 4。只有 Y 的候选人无法再过关。</p>
</div>
</div>
</form>

若 `matchIndex` 排成 `[3,2,2,1,0]`（含主，末位 0 表示还没有确认），第 3 大是 2；只数副本会选 2，但 `log[2].term=2`，不等于 4。改成 `[3,3,3,1,0]`，第 3 大才是来自任期 4 的 3。这个**位置**过关，才连同旧前缀推进。[对照“先下线”与“先传 Z”这两条路](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t1320)。

另一方面，旧项仅仅出现在多数日志中，未必已获得防覆盖保障。Figure 8 表明，需要将当前任期的提交条件和选举的新旧比较合起来看。具体反例、公式与证明统一见 [L5 课程资料 §4.1–§4.4](#/c/mit-6.824-2021/lec/lec05?v=materials)，这里不重新展开论文证明。

## 3. 用“猜测与证据”检查复制状态

`nextIndex` 回答的是：**下一次打算从哪里试着发送？** `matchIndex` 回答的是：**哪一段前缀已经有可靠确认？**

猜测可以乐观，可以回退；证据不能靠猜测生成。若同任期某 follower 刚确认到索引 40，后来一份更早请求的失败回复才到达，不能把已取得的确认当作从未发生。至少要把响应与发出时的任期、请求范围、当前进度关联起来。

一个有用的局部检查是：

> 成功回复所证明的终点，由**那次 RPC 的前驱与所带条目**决定，不由回复到达时 leader 新增长的日志尾部决定。

例如发出请求时只带到 40，等待期间 leader 本地又追加到 44。收到那次成功响应，只能据它确认到 40，不能说 follower 也拥有 41–44。

<form class="rag-reel" id="rpc-scope" tabindex="-1" aria-labelledby="rpc-scope-title">
<div class="rag-toolbar">
<strong id="rpc-scope-title">发出时到 40，回来时到 44，给谁记几格？</strong>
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
<figure class="diagram" id="rpc-scope-full" title="全图 · 在发送的一刻冻结问题。"><img src="assets/diagrams/rpc-scope.svg" width="456" height="406" alt="领导者本地到 44，响应仅覆盖到 40" /></figure>
<p><strong>在发送的一刻冻结问题。</strong>自拟并发例子。横坐标是索引，三条横线依次为发出的 RPC、本地当前日志、这次应答能证明的范围。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rpc-scope-1" title="1 / 3　记下请求边界。"><img src="assets/diagrams/rpc-scope-1.svg" width="456" height="406" alt="请求携带 38 至 40" /></figure>
<p><strong>记下请求边界。</strong>前驱为 37，带三项。若成功，这封消息能证明的最大匹配位置已确定。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rpc-scope-2" title="2 / 3　等待不是停机。"><img src="assets/diagrams/rpc-scope-2.svg" width="456" height="406" alt="本地日志延长到 44" /></figure>
<p><strong>等待不是停机。</strong>本地又追加 41–44，但这些变化没有改变已经飞出去的消息。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rpc-scope-3" title="3 / 3　给回复划界。"><img src="assets/diagrams/rpc-scope-3.svg" width="456" height="406" alt="确认线止于 40，与 44 相差四项" /></figure>
<p><strong>给回复划界。</strong>只用这封成功回信，进度最多推到 40。若更新的一封已证实更远，则不能往回调。</p>
</div>
</div>
</form>

### 快速回退改变代价，不改变安全证据

设冲突后缀共有 $d$ 条，跨越 $t$ 个任期段。逐格探测可能产生与 $d$ 成正比的失败往返；利用冲突任期与首索引，可以让探测更接近按 $t$ 个段推进。**这不会把必须传送的实际日志内容凭空消除。**

<form class="rag-reel" id="backtrack-one-run" tabindex="-1" aria-labelledby="backtrack-one-run-title">
<div class="rag-toolbar">
<strong id="backtrack-one-run-title">四个错格，为什么可以只失败一次？</strong>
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
<figure class="diagram" id="backtrack-one-run-full" title="全图 · 跳过一整段，而非跳过前驱检查。"><img src="assets/diagrams/backtrack-one-run.svg" width="456" height="406" alt="从前驱 5 一次跳至发送位置 2，补四个 6" /></figure>
<p><strong>跳过一整段，而非跳过前驱检查。</strong>两台从第 2 格起分歧，主没有任期 5。拒绝时报告该段首格，下一次从第 2 格补四项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="backtrack-one-run-1" title="1 / 3　先算朴素做法。"><img src="assets/diagrams/backtrack-one-run-1.svg" width="456" height="406" alt="四个冲突项使逐格方案失败四次" /></figure>
<p><strong>先算朴素做法。</strong>格内数字是任期。从 nextIndex 等于 6 开始，前驱 5、4、3、2 都会被拒，直到前驱 1 才匹配。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="backtrack-one-run-2" title="2 / 3　让拒绝更有信息。"><img src="assets/diagrams/backtrack-one-run-2.svg" width="456" height="406" alt="紫色箭头从索引 5 指回第 2 格" /></figure>
<p><strong>让拒绝更有信息。</strong>S1 回报冲突任期 5 首次出现在第 2 格。S2 没有任何任期 5 项，于是把 nextIndex 直接改成 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="backtrack-one-run-3" title="3 / 3　仍要把内容传过去。"><img src="assets/diagrams/backtrack-one-run-3.svg" width="456" height="406" alt="两行第 2–5 格都成为任期 6" /></figure>
<p><strong>仍要把内容传过去。</strong>再次验证第 1 格，接入第 2–5 格各一条任期 6 记录。少掉的是三轮失败探测，修好的四格没有变少。</p>
</div>
</div>
</form>

[课堂只展开了主没有冲突任期的分支](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t1680)。把下一个要发送的**真实索引**叫作 `nextIndex`，且暂不压缩日志，便能补全另外两种情况：

- 从机太短，根本没有请求指定的前驱：从它末项的下一格再试。若它只到 10，下一格是 11，不是强行把 10 再发一次。
- 从机报告冲突任期，主也有这一任期：尝试从主日志中该任期最后一格的**下一格**发，用该任期末项验证前驱。若仍不合，再据新反馈回退。若主没有这一任期，才是图中直接从从机该段首格发的分支。

无论哪个分支，猜中位置后还要再发 RPC 验证。已经被主压缩掉的前驱不能靠减下标找回来，要判断是否转发快照。[课堂把回填项从 5 改成 6](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t2100)，这是从机采用主日志的方向问题。

因此要分别看两种成本：

- 探测多少次，决定要等多少轮网络往返；
- 重传多少字节，决定带宽与序列化成本。

“直接从 commitIndex 重发”或“每次发全日志”可能减少定位步骤，却发送大量已拥有的内容。课程中的字节预算就是让这种差异变得可见。

冲突任期用来定位日志段；RPC 的当前任期用来判断协议世代。这是两个问题。字段与边界约定见 [L5 课程资料 §3.4–§3.5](#/c/mit-6.824-2021/lec/lec05?v=materials)及 [Lab 3 指导 §5–§6](#/c/mit-6.824-2021/lab/raft?v=guide)。

### 课堂数值的阅读陷阱

[把课后的红字放大](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s5985)：S2 的第 13 格后来多了一个叉形记号。但回信对应的箭头上仍只写一项，前驱是 11。即使主自己新添了第 13 项，也不能让先前那封请求凭空多带一项。

[16:00–19:00 初讲](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0960)和[97:00–99:30 追问](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t5820)中，讲师把 `matchIndex` 与下一空格混用。学习与实现应以论文定义为准：[确认到 12](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s1095)，是 `matchIndex=12`；下一条从 13 发，是 `nextIndex=13`。字段语义不能因为“两个都表示进度”就互换。

## 4. 找持久化边界：谁已经开始依赖我的回复

不要先问“多久保存一次”，先问：**这条回复发出去后，其他节点会据此做什么不可撤回的决定？**

| 对外事件 | 对方会据此相信什么 | 必须先保住的状态 |
|---|---|---|
| 授予选票 | 本任期这张票不会再给另一人 | 当前任期与投票对象 |
| 确认日志接收 | 这份日志可以作为复制证据 | 对应日志及关联任期状态 |
| 保存新快照并丢弃旧前缀 | 重启时无需再找被删日志 | 快照、边界与剩余日志的一致组合 |

对于前两行，可以用一个三步故障实验思考：**修改内存 → 对外确认 → 尚未保存就崩溃**。只要重启后能够背弃刚才的确认，保存位置就错了。

<form class="rag-reel" id="forgotten-ack" tabindex="-1" aria-labelledby="forgotten-ack-title">
<div class="rag-toolbar">
<strong id="forgotten-ack-title">提前回复一次，真的能丢掉已经出售的票吗？</strong>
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
<figure class="diagram" id="forgotten-ack-full" title="全图 · 错误实现的完整反例。"><img src="assets/diagrams/forgotten-ack.svg" width="456" height="406" alt="B 崩溃遗忘 X，新多数 B 和 C 都无 X" /></figure>
<p><strong>错误实现的完整反例。</strong>X 是本届新项，A 先存稳，B 只写内存就确认，C 没收到。让 A 停机、B 重启，余下两台还能凑成多数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="forgotten-ack-1" title="1 / 3　A 为什么敢答应？"><img src="assets/diagrams/forgotten-ack-1.svg" width="456" height="406" alt="A 在磁盘、B 在内存存有 X，B 先确认" /></figure>
<p><strong>A 为什么敢答应？</strong>若 B 履约，A 收到它的成功回复就应拥有两份可靠记录。错误实现伪造了这个前提。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="forgotten-ack-2" title="2 / 3　只抹掉易失状态。"><img src="assets/diagrams/forgotten-ack-2.svg" width="456" height="406" alt="A 不可达，B 与 C 均无 X" /></figure>
<p><strong>只抹掉易失状态。</strong>B 重启后磁盘没有 X。A 仍保有 X，但暂时无法参与；无需假设它的磁盘也坏掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="forgotten-ack-3" title="3 / 3　让系统继续选。"><img src="assets/diagrams/forgotten-ack-3.svg" width="456" height="406" alt="B、C 可构成缺失 X 的新多数" /></figure>
<p><strong>让系统继续选。</strong>若 B、C 旧前缀相同，又各有新一轮的一票，就能选出没有 X 的主。正确实现必须消除回信与可靠保存之间的空档。</p>
</div>
</div>
</form>

[回到“何时写盘”的问答](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t2760)。持久化的是协议状态，不能误认为服务此刻的 KV 表也在里面。[要恢复那张表，还得重放已提交部分或从快照接起](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t2940)。

### 为什么不是所有整数都必须永久保存

有些状态是在记录承诺，有些是在缓存“现在知道多少”。Figure 2 的基本模型允许重新获得提交边界，并重新建立 leader 的复制进度；它也默认服务能从日志重放重建。

但加入持久业务状态以后，恢复边界必须随之改变。不能一边保留已经扣款后的状态，一边把 `lastApplied` 当作零，从日志开头再扣一次。哪些字段在基本模型中易失，及其适用前提，见 [L5 课程资料 §3.2](#/c/mit-6.824-2021/lec/lec05?v=materials)。

## 5. 快照是一份带坐标的恢复点

快照不能只回答“表里现在有什么”，还必须回答“这些数据对应执行到了哪里”。用下面的例子区分边界：

<form class="rag-reel" id="snapshot-cut" tabindex="-1" aria-labelledby="snapshot-cut-title">
<div class="rag-toolbar">
<strong id="snapshot-cut-title">快照该贴 80、85、88 还是 90？</strong>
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
<figure class="diagram" id="snapshot-cut-full" title="全图 · 对齐的是应用线。"><img src="assets/diagrams/snapshot-cut.svg" width="456" height="406" alt="四条带子的终点从上至下为 80、85、88、90" /></figure>
<p><strong>对齐的是应用线。</strong>已有快照到 80，此刻完整内存状态到 85，本机知道提交到 88，日志写到 90。四个数同属一条逻辑坐标轴。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="snapshot-cut-1" title="1 / 3　先读磁盘。"><img src="assets/diagrams/snapshot-cut-1.svg" width="456" height="406" alt="快照 80，日志 90" /></figure>
<p><strong>先读磁盘。</strong>已压缩到 80，保留 81–90。看不出这十条已经执行了几条。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="snapshot-cut-2" title="2 / 3　再查提交。"><img src="assets/diagrams/snapshot-cut-2.svg" width="456" height="406" alt="已知提交边界 88 仍早于日志末 90" /></figure>
<p><strong>再查提交。</strong>本机知道 88 及以前已提交，说明按序执行到那里是安全的。不说明 KV 表已经含有这些效果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="snapshot-cut-3" title="3 / 3　最后问持有数据的服务。"><img src="assets/diagrams/snapshot-cut-3.svg" width="456" height="406" alt="应用边界在 85 后，距提交还差三项" /></figure>
<p><strong>最后问持有数据的服务。</strong>当前状态已含 81–85，故这份新快照只能标 85。若要标 88，先补执行三条再固定切面。</p>
</div>
</div>
</form>

此刻若从**当前服务状态**制作新快照，它对应的是 85，而不是 88 或 90。86–88 虽然已经提交，但尚未执行进这份状态；89–90 还可能是不确定的尾部。

恢复到快照 80 以后，应先有执行到 80 的状态，再按顺序执行后面确认安全的条目。不能再次执行 1–80，也不能直接跳到 86，除非已经安装了另一份覆盖到 85 的有效快照。

### 一个等价关系，解释为什么可以删前缀

设确定性转移函数为 $F$，日志前缀 $L_{1..s}$ 执行后的状态为 $S_s$。对于相同的后续已提交序列，有：

$$
\operatorname{Replay}(S_0,L_{1..n})
=\operatorname{Replay}(S_s,L_{s+1..n}).
$$

这个等式成立，需要 $S_s$ 真的是同一个前缀的结果。若快照里一半数据来自索引 80、一半来自 85，就不能给它随意贴一个边界。[课后画出的写时复制](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t6060)解决的正是“保存一个一致切面，同时继续处理请求”这一问题。

### 对快照要做的三个不同判断

1. **本地制作：** 服务给出的状态是否确实覆盖到声明的索引？
2. **远程安装：** 快照能否推进本机恢复点，还是已经过时？若与现有日志边界匹配，哪些后缀应保留？
3. **重启恢复：** 快照字节和 Raft 中记录的压缩边界是否来自相容的一次保存？

[课堂先把三条路径分开](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t3420)，再看[迟到快照和相容后缀的问答](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t4172)。

<form class="rag-reel" id="snapshot-splice" tabindex="-1" aria-labelledby="snapshot-splice-title">
<div class="rag-toolbar">
<strong id="snapshot-splice-title">同样长的两条后缀，都能继续用吗？</strong>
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
<figure class="diagram" id="snapshot-splice-full" title="全图 · 长度不是连接证明。"><img src="assets/diagrams/snapshot-splice.svg" width="456" height="406" alt="边界 100 任期 7 与本地匹配时保留，不同则丢弃" /></figure>
<p><strong>长度不是连接证明。</strong>对能推进服务的快照，检查本地索引 100 的任期。相同才能按日志匹配性质接回旧后缀。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="snapshot-splice-1" title="1 / 3　先排除过时安装。"><img src="assets/diagrams/snapshot-splice-1.svg" width="456" height="406" alt="已到 105 的状态不能退回 100" /></figure>
<p><strong>先排除过时安装。</strong>已经执行到 105 时，不能为了装到 100 再让状态机倒退。不要把“看见快照”直接接到“覆盖内存”。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="snapshot-splice-2" title="2 / 3　换成真正落后的服务。"><img src="assets/diagrams/snapshot-splice-2.svg" width="456" height="406" alt="本地 100、7 保留相容的后十项" /></figure>
<p><strong>换成真正落后的服务。</strong>若本地第 100 格也是任期 7，前缀相同。保留 101–110 只表示可以继续用这些日志，不自动把它们提交。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="snapshot-splice-3" title="3 / 3　只改一个任期。"><img src="assets/diagrams/snapshot-splice-3.svg" width="456" height="406" alt="本地 100、6 不可与快照 100、7 拼接" /></figure>
<p><strong>只改一个任期。</strong>若同一位置来自任期 6，就不能把旧尾部接进这份快照。以后从合法 leader 再取得需要的条目。</p>
</div>
</div>
</form>

这三个判断不能用一个“收到就清空日志”代替。论文边界任期、后缀保留分支和快照成本见 [L5 课程资料 §6.1–§6.3](#/c/mit-6.824-2021/lec/lec05?v=materials)。

### 逻辑坐标不会随数组截断而重置

快照覆盖到 80，后面第一条日志仍叫 81。数组里的第一个元素可能对应边界占位项，也可能对应首个保留条目，具体约定由实现统一；但不能让同一任期中的“索引 1”因为截断而再次代表另一条命令。

若数组第 0 项保存边界 80 的元数据，则逻辑 85 在下标 `85−80=5`，下一条 91 将放在下标 11。若数组第 0 项直接存 81，[两个下标都减一](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s6435)。[课后同学的误解](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t6240)就在这里：**逻辑日志索引是协议身份，数组下标只是存储位置。**

## 6. 把 Raft 正确性接到服务正确性上

正确复制日志仍不足以让业务自动正确。服务至少要补齐下面三条连接：

### 6.1 从接受提议到返回结果

[谁收到了 Start 的返回？](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t6420) `Start` 返回表示底层调用结束，不表示命令已提交或业务结果已产生。服务必须把客户端等待的请求与真正交付、执行的命令联系起来。

旧 leader 留在少数分区时，可以继续误以为自己有权接受提议；只要不能取得有效提交证据，就不能向客户端返回新的成功结果。角色认知过期与成功结果错误，是两件不同的事。

### 6.2 从日志条目身份到业务请求身份

同一请求可能因为重试进入两个不同日志位置。Raft 会保证各副本对这两个位置达成一致，却不会自动理解“客户其实只想扣一次款”。课堂及论文通过请求 ID 和状态机去重处理这一层。

如果去重信息只在旧 leader 的临时内存里，换主或快照恢复后就可能重新执行。因此它若属于该服务协议，就必须进入服务的复制与恢复状态。完整客户协议见 [L5 课程资料 §8.1–§8.2](#/c/mit-6.824-2021/lec/lec05?v=materials)。

这只是对论文协议的推论。**2026 versioned Put 使用不同的接口与重试语义**，不能照此替换现有实验 API。

### 6.3 从共同顺序到外部时间约束

线性一致性不是“各副本最后会一样”。它要求整个可见调用历史能解释成尊重非重叠操作实时先后的合法串行执行。

判断读值时，可以按以下顺序推理，而不猜网络内部细节：

1. 标出已经完成后才开始的操作关系，得到必须遵守的实时边。
2. 按返回值加入语义约束，例如“读到 2”必须放在对应写入之后。
3. 检查是否存在满足这些约束的串行顺序；并发调用可以选择顺序，但不能让不同读者各选一套互相矛盾的历史。

<form class="rag-reel" id="overlap-edge" tabindex="-1" aria-labelledby="overlap-edge-title">
<div class="rag-toolbar">
<strong id="overlap-edge-title">把“读得 1”的左端往右移，何时变得不可能？</strong>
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
<figure class="diagram" id="overlap-edge-full" title="全图 · 两次读之间多出一条实时边。"><img src="assets/diagrams/overlap-edge.svg" width="456" height="406" alt="不重叠的读形成写 2 到读 2 到读 1 再回写 2 的环" /></figure>
<p><strong>两次读之间多出一条实时边。</strong>用本讲的两个返回值重画，横轴为示意时间。写 2 必须先于读 2，读 2 又先于读 1，可读 1 偏偏要求在写 2 之前。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="overlap-edge-1" title="1 / 3　先让两读重叠。"><img src="assets/diagrams/overlap-edge-1.svg" width="456" height="406" alt="两个读取区间有交集" /></figure>
<p><strong>先让两读重叠。</strong>只有两次写，且写 1 先于写 2。尽管读得 2 的操作先调用，先试着让另一位读者先取值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="overlap-edge-2" title="2 / 3　给出一组见证。"><img src="assets/diagrams/overlap-edge-2.svg" width="456" height="406" alt="四个空心点组成合法顺序" /></figure>
<p><strong>给出一组见证。</strong>在各自区间里挑空心点。从左到右依次是写 1、读 1、写 2、读 2；每个读都能解释。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="overlap-edge-3" title="3 / 3　只改读 1 的调用时刻。"><img src="assets/diagrams/overlap-edge-3.svg" width="456" height="406" alt="红色箭头表示读 2 结束早于读 1 开始" /></figure>
<p><strong>只改读 1 的调用时刻。</strong>现在读 2 已经结束，读 1 才开始。没有把值再写回 1 的操作，所以再也找不到一组合法点。</p>
</div>
</div>
</form>

课堂两个例子的区别在于**两次读是否重叠**，不是“返回 1 永远旧、返回 2 永远新”。先看[重叠的读](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t4800)，再对照[错开的读](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t5160)；更多独立练习见[线性一致性专题](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)。

## 7. 讲义比课堂多讲的内容，到哪里继续读

2021 链接讲义并不等于这 108 分钟的逐字脚本。课堂花了较多时间讨论快照和现场问题，没有完整展开讲义的以下内容：

| 讲义中的额外内容 | 继续阅读的位置 |
|---|---|
| 快速回退的 XTerm/XIndex/XLen 三种情况 | [Lab 3 指导 §6](#/c/mit-6.824-2021/lab/raft?v=guide)与实验说明；注意索引定义，讲义草图不是完整实现 |
| 线性一致性 history 3–6 | [线性一致性专题](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)；课堂只完整走了前两个 |
| 每客户只保留一个请求结果、删除去重表旧项的条件 | [L5 课程资料 §8.2](#/c/mit-6.824-2021/lec/lec05?v=materials) |
| 不经日志直接读、no-op、心跳确认与租约 | [L5 课程资料 §8.3–§8.4](#/c/mit-6.824-2021/lec/lec05?v=materials) |
| 大状态快照的写入代价、持久数据结构选择 | [L5 课程资料 §6.3](#/c/mit-6.824-2021/lec/lec05?v=materials) |
| 指定阅读中的评估、相关工作与结论 | [L5 课程资料 §9–§10](#/c/mit-6.824-2021/lec/lec05?v=materials)，对应论文 §9–§12，不冒充视频讲解 |

只读优化尤其容易被一句话带偏：能够成为 leader，不等于多年以后仍能直接安全地读本地内存。历史提交边界、此次读取的有效权威、状态机应用进度，需要分别建立证据。课堂没有把这条优化路径完整讲完，先遵循实验提供的服务路径。

## 8. 连接 2026 Lab 3：沿用问题，重读接口

2021 的 Lab 2 对应本路线 **2026 Lab 3** 的 Raft 主题；2021 的 Lab 3 KV 对应后续 2026 Lab 4 的主题。这是学习顺序映射，不是接口兼容承诺。

当前最重要的三点差异：

- 持久化调用是 **`Persister.Save(raftstate, snapshot)`**。保存新 Raft 状态时还要维护已有快照，不能用 `nil` 顺手把它清除。
- 2026 骨架没有要求 `CondInstallSnapshot`。启动恢复时，**服务有自己的初始快照恢复流程**，不能再把同一旧快照作为新的状态重复交付。
- 基础 Raft 实验直接观察命令索引与 `ApplyMsg`，不是论文完整 KV 服务；不要只凭阅读到 no-op、请求 ID 或租约，就向基础实验增加不符合其契约的行为。

接口、恢复顺序、测试入口统一见 [Lab 3 实验指导](#/c/mit-6.824-2021/lab/raft?v=guide)，本文不提供完整实验实现。

## 9. 自测：为每个判断写出缺少的证据

### 已确认复制到 40，收到旧失败后把 matchIndex 改成 30，可以吗？

<details><summary>答案</summary>

若仍是同一领导任期，旧失败没有推翻后来成功取得的匹配证据。应先关联回复上下文，不能让迟到响应撤销新进度。若角色／任期已经变化，则要按新一轮状态处理，也不能把旧响应直接套进去。

</details>

### commitIndex 是 88，lastApplied 是 85，当前 KV 表能打上“快照到 88”吗？

<details><summary>答案</summary>

不能。表中没有 86–88 的效果。要么用一致的执行到 85 的状态生成边界 85 的快照，要么先把状态机推进到 88，再从那个一致边界生成。

</details>

### 快照 100 已经安装，迟到的快照 90 能先安装，再重放 91–100 补回来吗？

<details><summary>答案</summary>

不应把它当成正常安装路径。它会让已推进的状态机回退，还可能缺少被压缩掉的 91–100；重复执行也可能影响回复与去重信息。应识别这份快照已经过时，维护服务整体交付边界不倒退。

</details>

### 收到快照边界 100，本地日志到 110，是否一定保留 101–110？

<details><summary>答案</summary>

不能只按长度判断。需要证明本地索引 100 与[快照边界的任期相同](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s3675)，才能依靠前缀匹配性质保留相应后缀；快照新旧与应用边界还要另外判断。

</details>

### 请求已执行但回复丢失。重试时读取到“上一次缓存的旧结果”，一定违反线性一致性吗？

<details><summary>答案</summary>

不一定。在论文的请求 ID 协议下，它仍是同一次逻辑调用，调用区间延续到最终拿到回复，可以把它放在最初执行的位置。不能把同一请求的重试误记为一次后来开始的新操作。若确实是新的调用，则不能随便复用旧结果。此题讨论论文协议，不替代 2026 versioned Put 的规格。

</details>

### 所有副本应用顺序一致，就能在 Start 返回时回复客户端吗？

<details><summary>答案</summary>

不能。`Start` 接受的提议可能最终被覆盖，也可能一直不能提交。副本对已提交日志的顺序保证，不会把尚未决定的提议变成成功结果。需要等待对应命令真正提交并执行。

</details>

### 切掉前 80 条后，数组只有 10 条，为什么下一个协议索引不是 11？

<details><summary>答案</summary>

因为逻辑日志仍已到 90，下一条是 91。快照改变存储表示，不改变历史坐标；否则会让相同 index/term 重新代表不同命令，破坏日志匹配所依赖的身份规则。

</details>

### 迁移题：落后副本拿到了新快照，之前那封成功回信还能算吗？

本机已经执行到 80，快照将它推进到 `(85,6)`。本地第 85 格也来自任期 6，86–90 仍在。安装前它曾向同一任期的主成功确认到 88。现在能否把这五条一起删掉？能否顺便把五条全执行了？

<details><summary>先检查接点，再检查两种进度</summary>

都不行。接点相同，86–90 应保留；此前主还可能依据到 88 的成功回复作出决定，不能仅因安装快照抹掉这段证明。反过来，保存到 90 并不说明已知提交到 90。先恢复 85 的状态，再按本机获知的提交边界依次交付；不得重做 85，也不得凭长度越过未决定的部分。

</details>

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 7: Fault Tolerance: Raft (2)*，视频 ID `h3JiQ_lnkE8`，上传日期 2021-03-11，108:46。全部 2732 条英文自动字幕按顺序读取，含 89 分钟后的问答；首六秒无字幕、分组区间不可恢复、末条超时 1.440 秒，译稿结合画面校订，未核音。
- [2021 链接讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-raft2.txt)，496 行；[Raft（2）FAQ](http://nil.csail.mit.edu/6.824/2021/papers/raft2-faq.txt)，563 行，均完整读取。讲义首行残留“2020 Lecture 7”；FAQ 中有成员变更及旧实验编号，按来源保留，不据此扩展指定阅读中跳过的 §6。
- Diego Ongaro、John Ousterhout，*In Search of an Understandable Consensus Algorithm (Extended Version)*，2014。L7 指定 §7 至末，与 L5 共用[论文精读](#/c/mit-6.824-2021/lec/lec05?v=materials)；本讲定点复核 Figure 2、7、8、12、13 及相关文字。
- [课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)适用于课程自有内容。视频独立元数据标记 CC Attribution，但具体版本未知。本文的边界模型、原创例子、自测与 SVG 为编者组织。
- 2026 版本事实采用已完成的 [Lab 3 指导](#/c/mit-6.824-2021/lab/raft?v=guide)与共享论文的接口核对；固定提交 `513cac0aef010750fc74688da8a395974a83cf7a`。本讲未重新审计完整实验代码、未运行实验测试。
