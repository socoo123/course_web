---
source: MIT 6.824 Spring 2021 L5，Frans Kaashoek；完整英文自动字幕、2021 链接讲义 l-raft.txt、raft-faq.txt；共享 Raft 论文精读
license: 本页为自主组织的学习笔记与编者推导；课程自有书面材料使用 CC BY 3.0 US，外链视频和论文的许可分别核对。
status: 2021 年课堂、讲义与论文对读。图中除标明原图数值外均为自拟推演；译稿配有原片抽帧，未核音。课堂分组无讨论记录；实验指向 2026 Lab 3。
---

# L5：选出 leader，只解决了共识问题的一部分

A 和 D 各自连着两台同伴。A 说自己拿到三票，D 也说拿到三票。全组只有五台。**该先查网络，还是查第三个人投过谁？**

先按同一任期推一遍，再把 D 的任期改大一。第一次必须有人违约；第二次则可能只是 A 还没听说自己已经过时。读完这讲，试着把“出现两个自称 leader 的进程”和“两个冲突结果都能对外生效”分开证明。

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

<form class="rag-reel" id="vote-intersection" tabindex="-1" aria-labelledby="vote-intersection-title">
<div class="rag-toolbar">
<strong id="vote-intersection-title">同一轮里，C 可以帮两边都凑到三票吗？</strong>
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
<figure class="diagram" id="vote-intersection-full" title="全图 · 两组三人一定有交点。"><img src="assets/diagrams/vote-intersection.svg" width="456" height="406" alt="两个三人组 ABC、CDE 重叠于 C" /></figure>
<p><strong>两组三人一定有交点。</strong>五台机器的同一任期里，A 已经当选。D 即使拿到自己和 E 的票，也得再找一个投过 A 的人。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-intersection-1" title="1 / 3　先圈 A 的三票。"><img src="assets/diagrams/vote-intersection-1.svg" width="456" height="406" alt="A、B、C 三票满足五节点多数" /></figure>
<p><strong>先圈 A 的三票。</strong>多数含自己的票。即使 A 随后失联，这三票也不能当作不存在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-intersection-2" title="2 / 3　再圈 D 想要的三票。"><img src="assets/diagrams/vote-intersection-2.svg" width="456" height="406" alt="D 和 E 还缺交点 C 的一票" /></figure>
<p><strong>再圈 D 想要的三票。</strong>只看集合，C 同时属于两组。若 C 肯改投，集合相交并不能防止双主。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-intersection-3" title="3 / 3　检查 C 的承诺。"><img src="assets/diagrams/vote-intersection-3.svg" width="456" height="406" alt="交点 C 不能再投 D" /></figure>
<p><strong>检查 C 的承诺。</strong>C 在这个任期已投 A，故不能再投 D。换一个交点也一样；前提是这张票重启后还在。</p>
</div>
</div>
</form>

## 1. 从“谁还活着”转向“谁拿到了足够的承诺”

[从两份 test-and-set 的困境开始](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t0240)：两个客户端分别请两台机器把同一把空锁占为己有。若两边都把对方失联当成自己可以单独授权的证据，双方都能返回成功。

最容易走错的路是：先准确判定谁坏了，再让剩下的机器继续。网络分区恰好使第一步无法可靠完成——没有响应既可能是停机，也可能是消息到不了。

Raft 换了一个问题：**不用证明失联者已经死去，也能规定什么证据足以继续。** 这份证据来自固定成员集中的多数，并且必须带有可持久保存的协议承诺。

设固定成员数为 $n$，多数门槛为 $q=\lfloor n/2\rfloor+1$。两个多数 $Q_1,Q_2$ 满足：

$$
\begin{aligned}
|Q_1\cap Q_2|&\geq |Q_1|+|Q_2|-n\\
&\geq 2q-n>0.
\end{aligned}
$$

但这个集合公式只证明**一定有交点**。交点到底能阻止什么，还取决于它记住什么、按照什么规则回应。

| 想证明的事 | 交点上还必须具备的约束 |
|---|---|
| 同一任期不会当选两个 leader | 每台每任期只支持一个候选者，而且崩溃后不能忘记 |
| 旧 leader 不能继续形成冲突的新决定 | 节点记住更高任期，拒绝较低任期请求 |
| 新 leader 不会遗失已提交历史 | 选票还检查日志新旧；提交还遵守当前任期限制 |

**多数相交是证明的材料，不是证明的终点。** 第三项完整论证集中在[课程资料 §4.3–§4.4](#/c/mit-6.824-2021/lec/lec05?v=materials)，这里不再重述论文安全性证明。

### 为什么不能按可达者重算多数

[把投票的分母写在纸上](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t0660)。五台分成三台和两台。若各自把可达者当作全部成员，三台一侧只需两票，两台一侧也只需两票，两个“多数”可以完全不相交。

正确门槛始终是三票。三台一侧有机会推进；两台一侧暂停。暂停是协议允许的结果，不能为了让客户端立即得到答复而改变投票分母。四副本也合法，但仍需三票、只能容忍一台故障；奇数只是给相同容错数提供更经济的常见配置。

## 2. 用三个字段拆开课堂最长的一场争论

Figure 7 讨论之所以持续很久，是因为大家把三个不同的问题放进了一个“term 大小”比较：

| 字段或事实 | 它回答什么 | 它不能推出什么 |
|---|---|---|
| `currentTerm` | 本节点见过的最新选举世代 | 日志一定包含该任期的命令 |
| `lastLogTerm` | 最后一条记录由哪一届 leader 创建 | 节点此刻还处于该任期 |
| `lastLogIndex` | 日志末尾在哪个位置 | 单看长度就能判断日志更新 |

设 candidate A 的当前任期是 12，末条记录来自 term 8；投票者 B 当前任期也是 12，末条记录来自 term 9。

- B 可以因为自己的日志更新而拒绝 A。
- B 回应 `term=12, voteGranted=false`，**不包含更高 currentTerm**，不会仅凭这个响应迫使 A 退选。
- A 仍可能从其他成员获得合法多数。
- 如果 B 回应的是 `term=13`，A 才需要按更高任期规则更新自身并退为 follower。

这个例子刻意不指定 A 能否最终当选：那还要看其余成员的日志和投票状态。它只隔离出“拒票”与“任期过期”两个不同原因。

### 现场练习：c 和 d 都不投，a 还有戏吗？

[先放大 Figure 7 的原图](#/c/mit-6.824-2021/lec/lec05?v=draft&section=s3765)，再看[同学为什么反对“必须让 d 停机”](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t4560)。论文把 a–f 列作六种可能的 follower 日志；课堂另作假设，把它们与顶行看成七个固定成员。下面沿用这个假设，并明确补上图里没有的任期和投票状态。元组的顺序是**条目任期在前、索引在后**。

<form class="rag-reel" id="figure-seven-ballots" tabindex="-1" aria-labelledby="figure-seven-ballots-title">
<div class="rag-toolbar">
<strong id="figure-seven-ballots-title">把 Figure 7 变成一次投票：a 够四票吗？</strong>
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
<figure class="diagram" id="figure-seven-ballots-full" title="全图 · a 能赢，且不必等 d 宕机。"><img src="assets/diagrams/figure-seven-ballots.svg" width="456" height="406" alt="a 在自身与 b、e、f 支持下取得四票，c、d 拒绝" /></figure>
<p><strong>a 能赢，且不必等 d 宕机。</strong>按课堂的七成员假设，顶行失联。假定第 9 任期是新一轮，a 先向所有人拉票，b、e、f 还没投过票。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="figure-seven-ballots-1" title="1 / 3　把末条的两个数抄下来。"><img src="assets/diagrams/figure-seven-ballots-1.svg" width="456" height="406" alt="候选 a 的末条二元组为任期 6、索引 9" /></figure>
<p><strong>把末条的两个数抄下来。</strong>图内的 6 来自日志，不是 a 这次的竞选任期。先圈出 a 的末条：第 9 格，创建于任期 6。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="figure-seven-ballots-2" title="2 / 3　先比较创建任期。"><img src="assets/diagrams/figure-seven-ballots-2.svg" width="456" height="406" alt="b、e、f 可支持，d 拒绝，c 待比较" /></figure>
<p><strong>先比较创建任期。</strong>b、e、f 的最后一条都早于任期 6，f 的长度 11 在这里无关。d 的 7 更新，它拒绝 a。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="figure-seven-ballots-3" title="3 / 3　相同才比索引。"><img src="assets/diagrams/figure-seven-ballots-3.svg" width="456" height="406" alt="c 比 a 多两项，未投 a，但不改变四票结果" /></figure>
<p><strong>相同才比索引。</strong>c 的最后任期也是 6，但已写到 11，因此也拒绝。把愿意投的四人圈出来；拒票不等于更高任期的回应。</p>
</div>
</div>
</form>

[板书里 d 被圈住的两格](#/c/mit-6.824-2021/lec/lec05?v=draft&section=s4576)都来自 7。若 a 先赢并追加冲突项，d 的未提交尾巴就会被换掉。若 d 自己先赢并推进提交，这两格就能保住。把这两条合法后路与[讲师标出的三个可能人选](#/c/mit-6.824-2021/lec/lec05?v=draft&section=s5120)对起来看。

现在不动任何一格，只改一个数：d 的 `currentTerm` 已是 10。如果 a 在任期 9 收到它的回复，就得转为 follower；如果 d 的回复仍是 9，单纯拒票不会让 a 退选。即使已经数够四票，随后收到更高任期也必须退下。[回听对“严格大于”的追问](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t4920)。另一处陷阱是重复使用已经选出 leader 的任期，见[下一讲同学的反问](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0540)。

完整投票条件及按 `(lastLogTerm,lastLogIndex)` 比较的规则见[课程资料 §3.3](#/c/mit-6.824-2021/lec/lec05?v=materials)。课堂怎样逐步分清这些字段，见[中文译稿 76:00–88:00](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t4560)。

### 不要把 leader 选举想成全局排行榜

候选者不需要每一票，也不需要比所有在线机器的日志都新。它需要的是一个**愿意投给它的多数**。否则，某个不可达节点可能持有最长尾部，整个系统就要永远等它回来。

Raft 允许丢弃这样的未提交尾部；它要求保住的是已提交前缀。选举规则的目标因此不是“选出数据最多的机器”，而是“排除会丢失已提交历史的机器，同时允许可达多数恢复服务”。

## 3. 把一次请求分成四个事件，就不会把确认听反

[课堂 27:00–35:00 的消息路径](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t1620)和[92:00–96:00 的课后追问](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t5520)，反复涉及以下区别：

1. **提议被接收**：leader 本地有了日志条目。
2. **副本已保存**：某 follower 保存条目，返回成功。
3. **协议已提交**：历史得到安全保证，以后不能换成另一条命令。
4. **状态机已应用**：业务程序执行该命令，产生状态变化及结果。

follower 的复制成功响应对应第 2 件事，不是第 4 件事。leader 正是利用这些存储证据判断第 3 件事，再告诉 follower 它们可以做第 4 件事。

<form class="rag-reel" id="x-on-the-wire" tabindex="-1" aria-labelledby="x-on-the-wire-title">
<div class="rag-toolbar">
<strong id="x-on-the-wire-title">B 回了成功，为什么还不能执行 X？</strong>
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
<figure class="diagram" id="x-on-the-wire-full" title="全图 · 同一条 X 有两趟不同的消息。"><img src="assets/diagrams/x-on-the-wire.svg" width="456" height="406" alt="A 复制 X 给 B，B 确认保存，A 再向 B 通告提交" /></figure>
<p><strong>同一条 X 有两趟不同的消息。</strong>第一趟 A 收集可靠保存的证明；第二趟 A 传播已知的提交位置。图中时间向下，省略第三台。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="x-on-the-wire-1" title="1 / 4　只到 A。"><img src="assets/diagrams/x-on-the-wire-1.svg" width="456" height="406" alt="A 单独持有 X" /></figure>
<p><strong>只到 A。</strong>本任期新条目 X 在 A 落盘。这时 A 若失联，另两台可能选出一位没有 X 的主。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="x-on-the-wire-2" title="2 / 4　B 存好了。"><img src="assets/diagrams/x-on-the-wire-2.svg" width="456" height="406" alt="A 和 B 都已存 X，尚未显示确认回程" /></figure>
<p><strong>B 存好了。</strong>两份持久记录已经过半，X 受保护，但 B 不负责汇总全局进度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="x-on-the-wire-3" title="3 / 4　确认到达 A。"><img src="assets/diagrams/x-on-the-wire-3.svg" width="456" height="406" alt="B 的确认使 A 得知提交条件满足" /></figure>
<p><strong>确认到达 A。</strong>A 得到了本任期 X 的多数证据，可以推进提交位置，按序应用并据执行结果回应。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="x-on-the-wire-4" title="4 / 4　再向 B 通告。"><img src="assets/diagrams/x-on-the-wire-4.svg" width="456" height="406" alt="A 带来提交边界，B 才知道可应用 X" /></figure>
<p><strong>再向 B 通告。</strong>携带提交边界的 AppendEntries 到达，且前缀匹配，B 才据此把 X 排进可执行队列。</p>
</div>
</div>
</form>

### 某台机器对提交的认知，可以晚于提交事实成立

以下是编者构造的三节点正常路径，假定 X 是当前 leader 在当前任期创建的新条目，日志均按要求持久保存：

| 时刻 | 实际已发生的事 | 不应误判成什么 |
|---|---|---|
| A 本地写入 X | 一份暂定日志 | 客户端已成功 |
| B 保存 X，确认尚在途中 | A、B 已构成当前任期条目的复制多数 | B 已知道其他节点的进度 |
| A 收到确认，推进提交位置 | A 知道 X 已可安全应用 | 所有 follower 都已执行 |
| A 在发提交通知前崩溃 | B 仍保有受保护的历史 | X 又变回任意可丢条目 |

最后一种情况可能推迟选举、确认提交边界和执行，但**通知丢失不撤销已经成立的提交事实**。正常心跳也能携带 `leaderCommit`，不需要等待下一次业务写入。

这张表只讨论当前任期新条目的正常复制。换主后，不能直接把“现在有多数副本”作为旧任期条目的通用提交判据；反例和精确规则见[课程资料 §4.1–§4.2](#/c/mit-6.824-2021/lec/lec05?v=materials)。

## 4. 日志可以不同，但执行历史不能互相矛盾

日志分歧本身不是错误：消息会延迟，leader 会在只写到部分副本后故障，新一届 leader 又可能创建新的暂定尾部。

[看三台机器怎样留下两个不同的第 12 格](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t3600)。先预测：如果 S1 投票时只比较日志长度，能从这张图看出第 12 格应该执行哪一条吗？

<form class="rag-reel" id="tentative-tails" tabindex="-1" aria-labelledby="tentative-tails-title">
<div class="rag-toolbar">
<strong id="tentative-tails-title">第 12 格出现两个数字，哪一步违规了？</strong>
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
<figure class="diagram" id="tentative-tails-full" title="全图 · 没有违规。"><img src="assets/diagrams/tentative-tails.svg" width="456" height="406" alt="三行日志在第 12 格分别为空、4、5" /></figure>
<p><strong>没有违规。</strong>按本讲三台机器的例子，S1 在两届分别投给 S2、S3；两届各写出一条没有复制走的尾巴。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tentative-tails-1" title="1 / 3　先造出长度差。"><img src="assets/diagrams/tentative-tails-1.svg" width="456" height="406" alt="三台共同到 10，后两台共同到 11" /></figure>
<p><strong>先造出长度差。</strong>第 10 格三台都有，第 11 格只到 S2、S3。下一轮它们都比 S1 的日志新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tentative-tails-2" title="2 / 3　第 4 任期选 S2。"><img src="assets/diagrams/tentative-tails-2.svg" width="456" height="406" alt="S2 单独在 12 写下任期 4" /></figure>
<p><strong>第 4 任期选 S2。</strong>S2 和 S1 两票过半。S2 写下第 12 格后立即与别人失联，没把它发出去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tentative-tails-3" title="3 / 3　第 5 任期选 S3。"><img src="assets/diagrams/tentative-tails-3.svg" width="456" height="406" alt="S3 独自在同一格写下任期 5" /></figure>
<p><strong>第 5 任期选 S3。</strong>让 S3 先获知第 4 任期但未收到该项，再与 S1 组成多数。新条目同样占据第 12 格，与孤立的旧项不冲突于执行层。</p>
</div>
</div>
</form>

不能。图里没有后来哪一个候选者拿到哪几张票、又把哪一项复制到多数的事实。真正应检查的是：

$$
\begin{gathered}
\operatorname{applied}(S_a,i)=x
\ \land\ \operatorname{applied}(S_b,i)=y\\
\Longrightarrow\quad x=y.
\end{gathered}
$$

只要两个节点都执行到了索引 $i$，执行的就必须是同一条命令。不能用“最终日志修成一样”替代安全性。如果 A 扣款 10，B 在相同索引扣款 20，就算后来修好了日志，外部效果也已经不一致。

可以把日志想成两种责任不同的区域：

- **已提交前缀**：不可撤销；不同副本可以暂时不知道边界，却不能执行与它冲突的命令。
- **未提交尾部**：暂定候选历史；可能补齐、继续提交，也可能在冲突修复时被替换。

本地日志长度、`commitIndex`、`lastApplied` 因此不能合为一个变量。它们各自含义及基本不等式见课程资料 §3.1；AppendEntries 如何验证前缀、何时才删除冲突后缀见 §3.4–§3.5。

### 手推日志题时，先把隐含前提写出来

读 Figure 7 或自己画的多行日志，先记四件事：

1. **成员是谁，门槛多少？** 停机节点仍属于固定成员集。
2. **格子里是条目任期还是业务值？** Figure 7 是任期。
3. **currentTerm 和投票状态知道吗？** 图中通常没画，不能由最后一个格子自动推出。
4. **问的是“可能保留”“必然保留”，还是“已经提交”？** 三个问题的证明条件不同。

找“可能”的结果，给一条合法执行即可；说“必然”，就不能只举自己最先想到的选举顺序。[课堂 Figure 7 现场演变见译稿 72:10–90:00](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t4330)；本讲不补造分组中未保留的答案。

## 5. 安全性、活性与恢复时间是三张不同的成绩单

同任期最多一位当选 leader，来自投票约束；不靠超时选得“特别准确”。超时的作用是触发尝试，随机化则降低反复分票的概率。

| 情况 | 正确协议应该表现成什么 |
|---|---|
| leader 没坏，只是心跳被延迟 | 可能多选一次，不能提交相互冲突的历史 |
| 多位 candidate 同时竞选 | 可以本轮无人当选，不能通过多投票强行结束 |
| 只有少数节点可达 | 暂停推进，不能降低多数门槛 |
| 超时远小于消息往返时间 | 可能持续换主、吞吐很差，但不能以此放松安全规则 |
| 超时过大 | 真故障后的空窗变长 |

<form class="rag-reel" id="split-timers" tabindex="-1" aria-labelledby="split-timers-title">
<div class="rag-toolbar">
<strong id="split-timers-title">两票对两票，等久一点能改投吗？</strong>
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
<figure class="diagram" id="split-timers-full" title="全图 · 把尝试分进不同任期。"><img src="assets/diagrams/split-timers.svg" width="456" height="406" alt="四台服务器上一轮平票，下一轮 A 胜" /></figure>
<p><strong>把尝试分进不同任期。</strong>左边两人先后发请求却各得两票。右边重新选，A 的请求赶在 B、C 的超时点之前到达，拿到三票。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-timers-1" title="1 / 3　假定日志同样新。"><img src="assets/diagrams/split-timers-1.svg" width="456" height="406" alt="A 与 D 的超时刻度重合" /></figure>
<p><strong>假定日志同样新。</strong>圆点是预定超时点。第 8 任期里 A 和 D 几乎同时成为候选人，分别给自己投一票。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-timers-2" title="2 / 3　即使所有人都在线也可能分票。"><img src="assets/diagrams/split-timers-2.svg" width="456" height="406" alt="A、B 与 C、D 两组各两票" /></figure>
<p><strong>即使所有人都在线也可能分票。</strong>B 先答应 A，C 先答应 D。剩余消息再快也不能把任何一票挪给别人。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-timers-3" title="3 / 3　下一轮才有新的票。"><img src="assets/diagrams/split-timers-3.svg" width="456" height="406" alt="新一轮 A 抢先请求并获得两张额外选票" /></figure>
<p><strong>下一轮才有新的票。</strong>A 先进入第 9 任期。其他人的超时点分散开，A 来得及先联系 B、C。随机化改善机会，不保证每一轮成功。</p>
</div>
</div>
</form>

[回到分票现场](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t2760)，注意 A 等得再久也换不来同一任期的第三票。[调整随机区间](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t2880)能改变谁先把请求送到，却没有改变谁有权投票。随机范围需要给最先触发者留下完成一轮选举的机会；最小超时需要容忍正常心跳间隔及短暂丢包。具体性能关系和论文环境的时间量级见[课程资料 §5](#/c/mit-6.824-2021/lec/lec05?v=materials)。

“150–300 ms”是论文示例，不是由共识定理推导出的普适常数。2021 课堂口头恢复建议、2021 讲义测试器时限、2026 实验规定也不是同一个数字来源。现行限制只从[实验说明](#/c/mit-6.824-2021/lab/raft?v=zh)取得。

## 6. 共识不等于客户端请求恰好执行一次

Raft 可以保证各副本在索引 20 都执行 X，在索引 24 也都执行 X；它不自动知道这两个 X 是同一次请求的重试。

对客户端而言，超时兼容至少两种状态：

- 请求尚未提交，原来的暂定日志以后被覆盖；
- 请求已提交并执行，只是响应丢了。

于是重试是必需的，识别请求身份也可能是必需的。2021 课堂用 KV 层的重复检测与缓存响应解释如何处理；完整业务语义及与 2026 versioned Put 的区别，统一见[课程资料 §8.1–§8.2](#/c/mit-6.824-2021/lec/lec05?v=materials)。

[先辨清课后问的 duplicate 指哪种重复](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t5400)。下图是 2021 课堂请求号协议的自拟算例。

<form class="rag-reel" id="duplicate-debit" tabindex="-1" aria-labelledby="duplicate-debit-title">
<div class="rag-toolbar">
<strong id="duplicate-debit-title">同一笔扣款占了两个位置，余额应是 4 还是 7？</strong>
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
<figure class="diagram" id="duplicate-debit-full" title="全图 · 两个日志位置，一个业务身份。"><img src="assets/diagrams/duplicate-debit.svg" width="456" height="406" alt="索引 20 和 24 均记录 K 的请求 7，第二次复用原结果" /></figure>
<p><strong>两个日志位置，一个业务身份。</strong>余额原为 10，假设中间没有其他扣款。K 的第 7 号请求只想扣 3，正确结果是 7。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="duplicate-debit-1" title="1 / 3　服务做完了，客户没听见。"><img src="assets/diagrams/duplicate-debit-1.svg" width="456" height="406" alt="索引 20 令余额从 10 降至 7" /></figure>
<p><strong>服务做完了，客户没听见。</strong>索引 20 提交并应用，回复却丢失。K 看到的是超时，无法据此断言钱没有扣。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="duplicate-debit-2" title="2 / 3　先看错误方案。"><img src="assets/diagrams/duplicate-debit-2.svg" width="456" height="406" alt="错误地重复扣款，余额从 7 变为 4" /></figure>
<p><strong>先看错误方案。</strong>换主后重试，索引 24 也被提交。若每见一个新位置就扣一次，各副本能一致地算错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="duplicate-debit-3" title="3 / 3　恢复 K 的结果表。"><img src="assets/diagrams/duplicate-debit-3.svg" width="456" height="406" alt="重复位置返回缓存的 7" /></figure>
<p><strong>恢复 K 的结果表。</strong>状态机保存请求身份和结果。交付索引 24 时仍推进应用位置，但这笔业务不再扣一次。</p>
</div>
</div>
</form>

这也解释了为什么“Raft 允许某些暂定条目丢失”不等于“使用 Raft 的应用必须接受已成功的操作丢失”。服务应在提交并应用后才回复成功；没有得到确定结果的客户端通过其请求协议继续处理。

## 7. 本讲怎样接到实际阅读与实验

| 阅读目标 | 对应入口 |
|---|---|
| 看清两副本难题与多数直觉 | [04:00–17:00](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t0240) |
| 区分复制、提交与执行 | [20:00–38:00](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t1200)；课程资料 §3.1 |
| 掌握选举、任期与随机超时 | [41:00–57:25](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t2460)；课程资料 §3.2–§3.3、§5 |
| 理解日志分歧和候选资格 | [57:25–64:07](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t3445)、[72:10–90:00](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t4330)；课程资料 §3–§4 |
| 对照课后语义与优化追问 | [90:00–99:22](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t5400)；课程资料 §8、§9.3 |

本讲指定论文读到 §5 末，包括 §5.6；共享资料为 L5/L7 服务，还包含 §7–§12，并明确跳过 §6。**课堂实际没有按讲义计划完整推导日志修复和安全性**，后半堂主要在 Figure 7 上讨论。不要因为指定阅读里已有 Figure 8，就把它补写成 L5 讲师已经讲过的内容。

2021 链接讲义还逐项介绍 `Start(command)` 的返回值和 `applyCh` 接口；课堂主要画了库的分层与交付通道，没有照着这份接口清单逐项讲完。看现行接口、字段、阶段及测试入口，请直接进入[2026 Lab 3 实验指导](#/c/mit-6.824-2021/lab/raft?v=guide)。

对动手最有用的三个问题是：

1. 这条 RPC 响应证明了什么，能不能用于我现在这一任期？
2. 我准备改变的状态是否属于崩溃后仍必须记住的承诺？
3. 我准备交给业务层的命令，已经有安全证据，还是只在本地存在？

这比先背一组定时器常量更能避免故障路径上的错误。Figure 2 的具体协议条件在课程资料展开，并发代码与固定骨架约定在实验指导展开。

## 8. 自测：先说缺少哪份证据

### 五节点中只有两台互通，能否因为剩下三台都“超时”而选 leader？

<details><summary>答案</summary>

不能。超时不能证明对方真的停止，更不能修改成员集合。门槛仍为三。两台可以发起竞选尝试，却不能宣布获得多数而当选。

</details>

### a 被日志更新的 d 拒票，是否应立即退为 follower？

<details><summary>答案</summary>

先看响应中的 currentTerm。若比 a 高，应更新任期并退为 follower；若相同，单纯拒票不会触发该转换。a 能否当选，还看其余合法选票。不能拿 d 的 lastLogTerm 代替响应的 currentTerm。

</details>

### leader 收到足够的新条目复制确认，尚未发出提交通知就坏了，是否可以撤回这条记录？

<details><summary>答案</summary>

若这是当前任期创建、已可靠复制到全体多数的条目，不能撤回。通知未到只意味着其他节点可能暂时不知道提交边界，执行会延迟。若题目说的是新 leader 重新复制旧任期条目，则还缺当前任期提交规则的判断，不能仅数副本。

</details>

### 看到两台机器都自称 leader，是不是已经找到安全性 bug？

<details><summary>答案</summary>

未必。隔离的旧 leader 可能仍不知道新任期。要检查它们是否在同一任期均合法当选，或是否能让冲突命令都被提交并应用。旧任期不能取得新的多数成功确认，才是关键约束。

</details>

### 所有节点的日志最后都变得相同，能否证明整个执行正确？

<details><summary>答案</summary>

不能。它们可能在修复前已经把不同命令交给状态机。正确性约束整个执行过程；未提交尾部可以修，已应用历史不能靠事后统一日志来洗掉。

</details>

### 每轮固定超时会反复分票，能否允许节点在等太久后改投？

<details><summary>答案</summary>

不能在同一任期改投另一个候选者，那会破坏唯一 leader 的依据。应在新的任期重新竞选，并使用随机超时减少同步碰撞。旧投票承诺仍需持久保存。

</details>

### `Start` 接受命令、返回 index，为什么不等于客户端已经成功？

<details><summary>答案</summary>

这只表示本地接受了提议。节点可能随后失去领导权，暂定条目也可能被覆盖。业务成功需要等待相应命令实际提交并由状态机处理，具体关联方式遵循现行实验接口。

</details>

### 迁移题：丢的是哪一趟消息？

三台机器中，A 产生本届新条目，B 已持久保存。比较两次断电：① B 的成功回复还在路上，A 就停机；② A 已经执行并回信，给 B 的下一次心跳丢了。客户在两种情况下都没收到结果。B 能否因这两种情况不同而删除该项？客户能否换个请求号重试扣款？

<details><summary>展开两层判断</summary>

两种情况下当前任期新条目都已在 A、B 可靠保存，选举限制都保护它。差别在 A 是否已知道、执行，B 仍可能不知道边界。客户无法区分两条历史；若使用上面的请求号协议，必须沿用原身份。换号会把一次未决调用误记成第二笔扣款。

</details>

## 引用与来源

- MIT 6.824 Spring 2021，[课表](http://nil.csail.mit.edu/6.824/2021/schedule.html)、[l-raft.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-raft.txt)、[Raft FAQ](http://nil.csail.mit.edu/6.824/2021/papers/raft-faq.txt)。讲义内部标题保留旧的 2020 Lecture 6，不以它重编号 2021 视频；FAQ 快照修改时间晚于本讲上传日。讲义和 FAQ 已全文阅读。
- Frans Kaashoek，*Lecture 5: Fault Tolerance: Raft (1)*，2021-03-02 上传，99:22；视频 ID `R2-9bsKmEbo`，全部英文字幕文本已读。逐段定位、不可恢复分组区间、ASR 和口头校注见[中文译稿](#/c/mit-6.824-2021/lec/lec05?v=draft)，抽帧时点可直接打开原片，未核音。
- Diego Ongaro、John Ousterhout，*In Search of an Understandable Consensus Algorithm (Extended Version)*，2014-05-20；[指定 PDF](http://nil.csail.mit.edu/6.824/2021/papers/raft-extended.pdf)。L5 与 L7 共用一份[论文精读](#/c/mit-6.824-2021/lec/lec05?v=materials)。相关页为 PDF 4 的 Figure 2、PDF 7 的 Figure 7、PDF 8–9 的安全规则、PDF 13 的客户交互及 PDF 15 的批处理表述。
- [课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)适用于课程自有材料；视频单独标注 CC Attribution、具体版本待明确，外链论文不据此获得全文中译许可。本页表格、集合推导和假设故障序列为编者整理，不是课堂截图。
- 实验以 [2026 Lab 3 指导](#/c/mit-6.824-2021/lab/raft?v=guide)及其固定提交约定为准。此页未执行实验，也没有把 2021 课堂 API 与超时建议转写成 2026 要求。
