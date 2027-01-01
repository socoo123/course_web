---
source: MIT 6.5840 Spring 2026 L4（Robert Morris，课表标记 rtm），Paxos 讲义、伪代码、FAQ；Leslie Lamport，Paxos Made Simple，2001-11-01
license: 课程自有文字按 CC BY 3.0 US 署名改编；论文采用自主精读，不将课程网站许可套用于论文。
status: 四项书面来源已全文阅读，论文公式及算法描述已对照页面；本页为 Updates 学习笔记，无视频材料，未执行 Paxos 实现或实验测试。
---

# Paxos：两台都记着 X，为什么最后能选 Y？

三台机器的磁盘各留了一份最高接受记录：**A 是 `(10,X)`，B 是 `(11,Y)`，C 是 `(12,X)`**。只看字母，X 得两票。现在 C 失联，第 13 轮只问得到 A 和 B，应该续提什么？

先把答案写在纸上。下面从两个不同的问题查起：第一，什么样的两票才足以让人确信已经选定？第二，什么样的**一票**就足以让下一轮不能自由选值？读到[三行分票](#/c/mit-6.824-2021/lec/update-paxos?v=notes&section=paxos-split-votes)再对答案。

这是 2026 L4 的书面专题。讲义把协议放回 GFS 的难题：负责协调的机器没回话，备用机能不能接管？对照 [2021 第 5 讲：两个分区各自接管的后果](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t0240)。两门课在这里问的是同一个问题，下面用的是 Paxos 的规则。

## 1. 问题不是“谁死了”，而是“谁还能作出有效决定”

主机 A 没回复，可能是进程崩溃，也可能只是网络把 A 与备机 B 隔开。如果 B 单凭超时接管，而 A 仍能服务另一批客户，两边都可能认为自己有权修改数据。这就是自动故障切换中的脑裂风险。

Paxos 不要求先准确识别故障。它让固定成员集共同决定一个值，并保证：**一旦某个值被选定，同一实例以后不能选出另一个值。** 决定可以是某个日志位置的命令，也可以是某次协调者更替的结果。

本页使用崩溃恢复、非拜占庭模型：消息可延迟、丢失、重复、乱序，节点可停机重启，但不会故意伪造协议事实。承诺需要稳定存储。若用 Paxos 选出的值指认主机，业务层仍须使旧主不能凭过期身份执行受保护操作；“选出了新主”本身不会物理停止旧主。

设固定成员数为 $N$，多数门槛为 $q=\lfloor N/2\rfloor+1$，则两个多数满足：

$$
|Q_1\cap Q_2|\geq 2q-N>0.
$$

三节点中需两票，五节点中需三票；门槛按**全部固定成员**计算，不按当前可达者计算。$2f+1$ 个节点可以在最多 $f$ 个不可用时保留多数，但多数可达只是推进的重要条件，还需要第 7 节的提议协调与时序条件。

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

<form class="rag-reel" id="paxos-quorum" tabindex="-1" aria-labelledby="paxos-quorum-title">
<div class="rag-toolbar">
<strong id="paxos-quorum-title">轮换得最彻底时，历史还能从哪里过来？</strong>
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
<figure class="diagram" id="paxos-quorum-full" title="全图 · 交点只保证能碰见"><img src="assets/diagrams/paxos-quorum.svg" width="456" height="406" alt="旧多数 ABC 与新多数 CDE 只在 C 重合。" /></figure>
<p><strong>交点只保证能碰见</strong>三台旧接受者和三台新承诺者，最多只能动用五个身份。最坏时只有 C 可以报告旧决定的痕迹。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-quorum-1" title="1 / 3　固定旧多数"><img src="assets/diagrams/paxos-quorum-1.svg" width="456" height="406" alt="五个固定成员中标出三枚旧接受票。" /></figure>
<p><strong>固定旧多数</strong>A、B、C 都接受了同一个提案。D 和 E 暂未参与。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-quorum-2" title="2 / 3　尽量换人"><img src="assets/diagrams/paxos-quorum-2.svg" width="456" height="406" alt="新承诺集合由 C、D、E 构成。" /></figure>
<p><strong>尽量换人</strong>下一轮从 D、E 出发，两台仍少一台。即使另选 C，也会碰到旧多数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-quorum-3" title="3 / 3　沿 C 对齐两轮"><img src="assets/diagrams/paxos-quorum-3.svg" width="456" height="406" alt="竖框对齐 C 的两次参与，强调单一交点。" /></figure>
<p><strong>沿 C 对齐两轮</strong>最小交集是一台。C 必须记得接受过什么，新提议者也必须尊重这份记录。</p>
</div>
</div>
</form>

若成员被隔成 `2 + 3`，前两台互相都能听见，却只有全体的 2/5。误按当前在线者计算，两台那侧也会认为自己拿到了多数。**分区不能改分母**，见 [2021 第 5 讲：多数按谁算](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t0660)。

## 2. 五种动作，不要压成一个“同意”

同一进程可以同时担任 proposer（提议者）、acceptor（接受者）、learner（获知结果者）。角色是协议职责，不要求三组独立机器。

| 名称 | 准确含义 | 尚不能说明什么 |
|---|---|---|
| promise，承诺 | acceptor 承诺以后不接受编号低于 $n$ 的提案，并报告已接受历史 | 没有接受 $n$ 对应的新值，也没有选定一个值 |
| accept，接受 | 一个 acceptor 保存了提案 $(n,v)$ | 单节点接受不等于集群决定 |
| chosen，选定 | 同一提案 $(n,v)$ 已被某个多数接受 | 未必有任何进程已收齐证据 |
| learned，获知 | learner 已获得足以确认选定结果的信息 | 不等于所有 learner 都已获知 |
| applied，应用 | 状态机按顺序执行已确定的命令 | 不等于客户端已经收到响应 |

编号 $n$ 标识一次提案尝试，值 $v$ 是希望决定的内容。**同一编号不能对应两个值；同一值可以被不同编号反复提议、选定。** 日志位置则是实例号，不能拿提案编号当日志下标。

假设 A、B 已持久接受 `(7,X)`，但回复在路上丢失，提议者随后崩溃。X 已经 chosen；“没有人知道”不会撤销这个事实。后来的提议者必须保护这份可能尚未被获知的决定。

<form class="rag-reel" id="paxos-silent" tabindex="-1" aria-labelledby="paxos-silent-title">
<div class="rag-toolbar">
<strong id="paxos-silent-title">7 号没收到确认，8 号能否改提自己的 Y？</strong>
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
<figure class="diagram" id="paxos-silent-full" title="全图 · 没有回信不等于没有决定"><img src="assets/diagrams/paxos-silent.svg" width="456" height="406" alt="A、B 接受 7:X；B 报旧 X，C 报空，随后 B、C 接受 8:X。" /></figure>
<p><strong>没有回信不等于没有决定</strong>7 号由 A、B 接受，8 号只能问到 B、C。B 的单条记录就足以决定 8 号提什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-silent-1" title="1 / 4　把第一封确认丢掉"><img src="assets/diagrams/paxos-silent-1.svg" width="456" height="406" alt="仅 A 有 7:X，回程打叉。" /></figure>
<p><strong>把第一封确认丢掉</strong>7 号已合法完成准备。先让 A 写入 7 和 X，再丢掉它的回信。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-silent-2" title="2 / 4　第二封也丢掉"><img src="assets/diagrams/paxos-silent-2.svg" width="456" height="406" alt="A 和 B 都有 7:X，发起者仍无确认。" /></figure>
<p><strong>第二封也丢掉</strong>B 也接受了同一提案。第二份接受记录出现的那一刻，多数已经成立。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-silent-3" title="3 / 4　8 号换一个多数"><img src="assets/diagrams/paxos-silent-3.svg" width="456" height="406" alt="B 与 C 给 8 号的回复只有一份非空。" /></figure>
<p><strong>8 号换一个多数</strong>B 报告自己接受过 7 和 X，C 没有接受记录。它们均承诺不再接受更小的编号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-silent-4" title="4 / 4　换编号，不能换值"><img src="assets/diagrams/paxos-silent-4.svg" width="456" height="406" alt="B 和 C 都接受 8:X，旧值不变。" /></figure>
<p><strong>换编号，不能换值</strong>8 号继承 X。若 B 和 C 都接受，又形成一份可见的多数证据。</p>
</div>
</div>
</form>

## 3. 两个阶段，各自拿到什么证据

### 3.1 接受者只需记住什么

本讲伪代码用三个持久字段描述一个实例：

| 字段 | 含义 |
|---|---|
| `n_p` | 不再接受更小编号的门槛；由成功 prepare 或 accept 推进 |
| `n_a` | 本节点已接受的最大提案编号；未接受时为空 |
| `v_a` | 与 `n_a` 配对的值；不可与另一编号拼接 |

代码注释将 `n_p` 简写为 “highest prepare seen”，但 accept 分支也更新它；应按**承诺门槛**理解，不能只统计收到过的 prepare。

处理动作必须保住下面的先后关系；这是规则梳理，不是可运行实现：

| 请求 | 成功条件 | 回复前的状态变化 |
|---|---|---|
| `prepare(n)` | `n > n_p` | 持久保存 `n_p=n`；回复本轮编号及已有 `(n_a,v_a)` |
| `accept(n,v)` | `n >= n_p` | 持久保存 `n_p=n, n_a=n, v_a=v`；回复本轮接受成功 |

失败请求不产生成功证据。prepare 的 `>` 与 accept 的 `>=` 不可混用：成功 prepare 已经把门槛推进到 $n$，随后同编号 accept 必须仍可通过。官方草图对相等编号的重复 prepare 返回拒绝；不能把它默改成另一种重试协议后仍声称逐字对应原码。

### 3.2 第一阶段：获取历史，并阻止旧提案继续偷偷完成

提议者选择全局唯一、比自己已知编号更大的 $n$，发送 prepare，收集**同一轮、不同 acceptor** 的多数成功回应。

这批回应同时提供：

1. **过去的事实：** 各节点保存的最大已接受提案。
2. **未来的限制：** 这些节点不会再接受低于 $n$ 的新请求。

若回应中存在已接受记录，提议者必须选择其中 **`n_a` 最大的记录所携带的值**；若全部为空，才可使用自己想提议的值。不能按业务值大小、出现次数、回复先后来选，也不能把“只看到一份”当成可忽略的少数意见。

可以据此制作一张很小的手算表：回信外层的 `n` 负责确认“这是我正在等的那一轮”；内层的 `n_a` 负责比较“谁的旧记录编号最大”。比如 15 号的两份回信为 `(15,4,X)` 和 `(15,9,Y)`，比较的是 4 和 9，发出的是 `(15,Y)`。若第二封其实是 `(14,9,Y)`，它就不能给 15 号凑数。来自同一人的重复回信也只算一个身份。

一个节点的旧记录可能是某个已选定多数留下的唯一可见交点。提议者无需证明旧值确实 chosen；只要可能已经 chosen，就必须保守延续。

### 3.3 第二阶段：让同一提案得到多数接受

提议者发送 `accept(n,v)`，收齐同一提案的多数接受成功，便知道它已经 chosen，可以通知 learner。多数形成的事实早于提议者收齐回复的时刻。

两个阶段的多数可以不同，acceptor 也可能没见过本轮 prepare 就收到 accept。第一阶段得到的是足以保护全局选择的证据，不是“只有被问过 prepare 的节点才可投第二票”。正因此，accept 分支必须独立检查并推进 `n_p`。

## 4. 多数相交怎样接成安全不变量

核心不变量是：**若 $(m,X)$ 已被选定，那么所有更高编号的合法提案仍携带 X。** 这比“最后只有一个值被选定”更强，却更容易用局部规则维护。

后续 prepare 多数一定与先前接受多数相交。交点有两种时间关系：

- 若它已经接受旧提案，必须在回应里保留这段历史，或保留编号更高、同样继承该值的历史。
- 若它先承诺了更高编号，便会拒绝之后到达的旧 accept，阻止与新值冲突的旧多数补齐。

“选择回应中最高已接受编号”的作用，是沿着合法提案链继承历史。交点不一定还保存最初那个编号；更高编号的值受到同一规则约束。完整的按编号归纳及 $P2^c$ 条件见[原文归纳的具体数字](#/c/mit-6.824-2021/lec/update-paxos?v=materials&section=paxos-induct)。

下面四条约束缺一不可：

1. 提案编号唯一，同一实例同一编号的值固定。
2. prepare 从多数获得历史与承诺。
3. 按最大已接受编号继承值；accept 拒绝低于承诺门槛的请求。
4. 承诺与接受记录在成功回复前持久保存。

## 5. 用三节点最小反例检验规则

以下均为对讲义故障序列的重新组织。A、B、C 为接受者；每个多数是两台。删去的规则会被明确指出，其余步骤按原协议执行。

### 5.1 删掉“继承旧值”：已经选定的 X 直接变成 Y

1. 编号 1 的 X 被 A、B 接受，X chosen。
2. 编号 2 从 B、C 获得 prepare 回应。B 报告 `(1,X)`，C 为空。
3. 若提议者因“只有一份 X”而使用自己的 Y，B、C 就会接受 `(2,Y)`。

两个多数确实在 B 相交，却仍选出了两个值。交点只有在**提议者使用其历史**时才有意义。

### 5.2 删掉“取最大 n_a”：旧少数可以覆盖新多数

先让编号 10 完成 prepare，但只有 A 接受 `(10,X)`。编号 11 从 B、C 完成 prepare，随后 B、C 接受 `(11,Y)`，Y chosen。编号 12 从 A、C 得到 `(10,X)` 与 `(11,Y)`。

若它任选或取较小编号，就可能使 A、C 接受 `(12,X)`。正确规则必须继承 11 的 Y；不是重新对 X、Y 做一次普通投票。

### 5.3 删掉 accept 的门槛检查：已发出的旧消息会复活

编号 1 已完成 prepare，`accept(1,X)` 暂时延迟。编号 2 又完成 prepare，此时尚无接受记录，因此选择 Y。

若 acceptor 不检查 `n >= n_p`，迟到的 `(1,X)` 可被 A、B 接受，接着 `(2,Y)` 又被 B、C 接受。先 X 后 Y 都 chosen。prepare 要约束**未来到达**的旧消息，不能只是读取一次历史。

### 5.4 accept 不推进 n_p：没收到 prepare 的节点会遗忘防线

这次保留门槛检查，只删掉 accept 分支的 `n_p=n`：

1. 编号 1 从 A、B 完成 prepare，准备 X，accept 尚未到。
2. 编号 2 从 B、C 完成 prepare，报告均为空，选择 Y。
3. A、C 接受 `(2,Y)`，Y chosen。A 没收到 `prepare(2)`；若 accept 不推进门槛，它的 `n_p` 仍为 1。
4. 迟到的 `(1,X)` 到达 A，错误地通过检查，并把 A 的接受记录退回 `(1,X)`。
5. 编号 3 从 A、B 完成 prepare，只看到 A 的 `(1,X)`，再由 A、B 接受 `(3,X)`。

于是已选定的 Y 丢失。**承诺门槛不仅由 prepare 建立，也必须覆盖已接受的编号。**

把第 3 步的 A 单独放大。下面画的是**恢复正确规则**后，同一个包到 A 时发生的事。

<form class="rag-reel" id="paxos-accept-gate" tabindex="-1" aria-labelledby="paxos-accept-gate-title">
<div class="rag-toolbar">
<strong id="paxos-accept-gate-title">A 没见过 prepare(2)，哪一行挡住迟到的 X？</strong>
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
<figure class="diagram" id="paxos-accept-gate-full" title="全图 · 一次接受留下两份约束"><img src="assets/diagrams/paxos-accept-gate.svg" width="456" height="406" alt="恢复的 A 保存门槛 2 与 2:Y，拒绝迟到的 1:X。" /></figure>
<p><strong>一次接受留下两份约束</strong>A 把门槛和最高接受记录一起推进到 2。重启以后判断 1 仍小于 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-accept-gate-1" title="1 / 4　先只承诺 1"><img src="assets/diagrams/paxos-accept-gate-1.svg" width="456" height="406" alt="左栏为 1，右栏为空。" /></figure>
<p><strong>先只承诺 1</strong>A 只处理过 1 号的准备请求，尚未接受过任何值。承诺不等于投出接受票。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-accept-gate-2" title="2 / 4　直接收到 2 号接受请求"><img src="assets/diagrams/paxos-accept-gate-2.svg" width="456" height="406" alt="两栏同时前进，左栏 2，右栏 2:Y。" /></figure>
<p><strong>直接收到 2 号接受请求</strong>提议者已在 B、C 拿到承诺。A 检查 2 不低于 1，接受 Y 的同时把门槛抬到 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-accept-gate-3" title="3 / 4　现在才送达 1 号"><img src="assets/diagrams/paxos-accept-gate-3.svg" width="456" height="406" alt="编号 1 的请求止于门槛 2 之前。" /></figure>
<p><strong>现在才送达 1 号</strong>门槛检查拦下这封信。若漏掉上一步对门槛的赋值，此处就会把 1 与 1 比。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-accept-gate-4" title="4 / 4　别让重启绕开检查"><img src="assets/diagrams/paxos-accept-gate-4.svg" width="456" height="406" alt="虚线框表示持久记录，旧包仍被拦住。" /></figure>
<p><strong>别让重启绕开检查</strong>把两栏都恢复出来再处理旧包，仍然拒绝；否则重启会改变其他节点所依赖的承诺。</p>
</div>
</div>
</form>

### 5.5 多数保存相同值，为什么仍不能合并计票

这不是删规则，而是一条合法序列：

1. 编号 10 从 A、B 完成 prepare，只让 A 接受 `(10,X)`。
2. 编号 11 从 B、C 完成 prepare，只让 B 接受 `(11,Y)`。
3. 编号 12 从 A、C 完成 prepare，继承 A 的 X，只让 C 接受 `(12,X)`。

此时本地最大接受记录为：

| A | B | C |
|---|---|---|
| `(10,X)` | `(11,Y)` | `(12,X)` |

A、C 保存相同值 X，但**没有同一编号的 X 被多数接受**。下一轮编号 13 可从 A、B 得到回应，按最大编号 11 继承 Y，再由 A、B 接受 Y。因此把不同编号的 X 拼成一次 chosen 证据是错的。

<form class="rag-reel" id="paxos-split-votes" tabindex="-1" aria-labelledby="paxos-split-votes-title">
<div class="rag-toolbar">
<strong id="paxos-split-votes-title">回到开篇：X 的两票为什么不能相加？</strong>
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
<figure class="diagram" id="paxos-split-votes-full" title="全图 · 同一行内才能数多数"><img src="assets/diagrams/paxos-split-votes.svg" width="456" height="406" alt="10:X 仅 A、11:Y 仅 B、12:X 仅 C、13:Y 由 A 与 B 接受。" /></figure>
<p><strong>同一行内才能数多数</strong>纵向看一台机器参与了哪些轮，横向看某一个提案是否选定。点表示历史接受事件，不是现在仍有多少份记录。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-split-votes-1" title="1 / 4　第 10 轮"><img src="assets/diagrams/paxos-split-votes-1.svg" width="456" height="406" alt="10 号行只在 A 列有蓝点。" /></figure>
<p><strong>第 10 轮</strong>A、B 的准备回复均空。只让发往 A 的接受请求送达，X 仅得一票。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-split-votes-2" title="2 / 4　第 11 轮"><img src="assets/diagrams/paxos-split-votes-2.svg" width="456" height="406" alt="11 号行只在 B 列有紫点。" /></figure>
<p><strong>第 11 轮</strong>B、C 都没接受过值，所以能选 Y。只让 B 接受，这次仍只有一票。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-split-votes-3" title="3 / 4　第 12 轮"><img src="assets/diagrams/paxos-split-votes-3.svg" width="456" height="406" alt="12 号行在 C 列增加蓝点，每一行都只有一票。" /></figure>
<p><strong>第 12 轮</strong>问 A、C，最高旧编号是 10，所以用 X。只让 C 接受。两枚蓝点虽同色，却不在同一行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-split-votes-4" title="4 / 4　第 13 轮"><img src="assets/diagrams/paxos-split-votes-4.svg" width="456" height="406" alt="13 号行在 A 与 B 列有两枚紫点。" /></figure>
<p><strong>第 13 轮</strong>只问 A、B。比较 10 和 11，不能用没收到的 12。继承 Y，再让 A、B 接受，首次得到同一行两票。</p>
</div>
</div>
</form>

反过来，若 13 号问的是 **B、C**，最大旧编号就变成 12，得续提 X。两种后续都可能，恰好说明前三行没有锁死一个答案。若改成第 12 轮已有 A 和 C 接受 `(12,X)`，那第 13 轮再问 A、B 也必须续提 X。

反过来，已经 chosen 的事实不会因为节点后来更新最大接受记录而消失；“当前快照里还找不找得到原多数”不是撤销决定的标准。

## 6. 持久化保存的是跨时间的约束

持久化边界应放在别人开始依赖你的回应之前，而不是“下一次方便刷盘时”。

| 忘掉什么 | 三节点后果 |
|---|---|
| 已接受的 `(n_a,v_a)` | A、B 已接受 X；B 重启丢记录，随后 B、C 都报告为空，新提议者可能选 Y |
| 已承诺的 `n_p` | B、C 已承诺更高编号并允许提议 Y；B 重启后又接受低编号 X，使 A、B 形成旧多数，随后 B、C 又形成 Y 多数 |
| proposer 已使用的编号 | 重启后可能用同一编号提出另一值，破坏提案身份唯一的前提 |

常见编号设计为按字典序比较的 `(计数器, proposerID)`：身份隔离不同提议者的编号空间，持久计数器避免本提议者重用旧编号。看到更大编号后需跳到足够大的值。仅有唯一机器 ID 不能解决重启后计数器归零；墙钟加随机数也不等于严格唯一性证明。

<form class="rag-reel" id="paxos-forgotten" tabindex="-1" aria-labelledby="paxos-forgotten-title">
<div class="rag-toolbar">
<strong id="paxos-forgotten-title">只写盘接受记录，不写空手作出的 promise，会怎样？</strong>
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
<figure class="diagram" id="paxos-forgotten-full" title="全图 · 制造一条本不该存在的执行"><img src="assets/diagrams/paxos-forgotten.svg" width="456" height="406" alt="B 重启忘记 11，先后帮助 10:X 与 11:Y 获得多数。" /></figure>
<p><strong>制造一条本不该存在的执行</strong>先让 10 号在 A、B 做完准备，再让 11 号在 B、C 做完准备。此时若 B 忘掉承诺，两个值都可能得到多数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-forgotten-1" title="1 / 4　在两次准备之间扣住旧包"><img src="assets/diagrams/paxos-forgotten-1.svg" width="456" height="406" alt="A 的门槛为 10，B、C 为 11，尚无接受记录。" /></figure>
<p><strong>在两次准备之间扣住旧包</strong>10 号准备 X。旧 accept 全在路上，11 号收齐两份空回复，合法地准备 Y。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-forgotten-2" title="2 / 4　故意省下这次持久化"><img src="assets/diagrams/paxos-forgotten-2.svg" width="456" height="406" alt="B 的承诺栏在重启处断开。" /></figure>
<p><strong>故意省下这次持久化</strong>B 在回复后重启，忘掉给 11 号的承诺。注意它根本没有丢掉任何已接受值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-forgotten-3" title="3 / 4　先放行旧消息"><img src="assets/diagrams/paxos-forgotten-3.svg" width="456" height="406" alt="A 与 B 接受 10:X。" /></figure>
<p><strong>先放行旧消息</strong>A 本就可以接受 10，B 也错误地让它通过。这使 X 获得两票。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-forgotten-4" title="4 / 4　再放行新消息"><img src="assets/diagrams/paxos-forgotten-4.svg" width="456" height="406" alt="B 与 C 又接受 11:Y，与旧多数冲突。" /></figure>
<p><strong>再放行新消息</strong>B、C 接受 11 号先前已选好的 Y，得到第二个相冲突的多数。若 B 记得 11，上一行凑不成。</p>
</div>
</div>
</form>

若接受者的协议状态彻底丢失，它不能把自己当作同一个空白成员直接重新加入这个实例。如何恢复身份与状态需要另行设计；单实例伪代码没有提供这套恢复服务。

这与 [2021 第 7 讲的重启问题](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t2220) 的问题相同：**谁会根据我的成功回复作出不能撤回的判断？**

## 7. 多数在线，为什么还能永远没有结果

考虑没有节点崩溃、所有消息最终都能送达的执行：

1. P 完成编号 1 的 prepare。
2. Q 抢先完成编号 2 的 prepare，P 的 accept(1) 被拒绝。
3. P 完成编号 3 的 prepare，Q 的 accept(2) 被拒绝。
4. 双方继续交替抬高门槛。

没有冲突决定，安全性一直成立；却没有一轮得到多数 accept，活性失败。**多数互通不能单独排除持续抢占。**

<form class="rag-reel" id="paxos-preemption" tabindex="-1" aria-labelledby="paxos-preemption-title">
<div class="rag-toolbar">
<strong id="paxos-preemption-title">若所有消息最终都到，会排除活锁吗？</strong>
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
<figure class="diagram" id="paxos-preemption-full" title="全图 · 把两阶段之间的空当留出来"><img src="assets/diagrams/paxos-preemption.svg" width="456" height="406" alt="P、Q 交替把门槛抬至 3，Q 停顿后 P 完成 3 号提案。" /></figure>
<p><strong>把两阶段之间的空当留出来</strong>只要下一个 prepare 总赶在上一轮 accept 前面，就能持续推高门槛。图中最后特意让 Q 停一下，才完成一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-preemption-1" title="1 / 4　P 先准备"><img src="assets/diagrams/paxos-preemption-1.svg" width="456" height="406" alt="P 的准备请求使多数门槛到 1。" /></figure>
<p><strong>P 先准备</strong>假设三台都承诺编号 1，P 现在才有资格发出第二阶段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-preemption-2" title="2 / 4　Q 抢先一步"><img src="assets/diagrams/paxos-preemption-2.svg" width="456" height="406" alt="Q 抬高门槛到 2，P 的接受请求被划掉。" /></figure>
<p><strong>Q 抢先一步</strong>让三台先处理 2 号 prepare，再处理 1 号 accept。旧包到了，但被拒绝。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-preemption-3" title="3 / 4　P 也抢先一步"><img src="assets/diagrams/paxos-preemption-3.svg" width="456" height="406" alt="P 把门槛提到 3，Q 又失败。" /></figure>
<p><strong>P 也抢先一步</strong>3 号承诺又赶在 2 号 accept 前。这样交替下去，不需要假设任何节点永久失联。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-preemption-4" title="4 / 4　让 Q 暂停竞争"><img src="assets/diagrams/paxos-preemption-4.svg" width="456" height="406" alt="3 号接受阶段得到多数。" /></figure>
<p><strong>让 Q 暂停竞争</strong>若 4 号没有来，P 的 3 号 accept 就能按等号通过。这一步需要时机，不能从安全性推出。</p>
</div>
</div>
</form>

顺便估算一次没有抢占的延迟。假设每阶段并发发给全部成员，且达到多数所需的往返时间为 2 ms，确认前另等 1 ms 持久化，两段串行就是 `2 × (2 + 1) = 6 ms`。稳定领导者已为某个空位做过第一阶段时，这个例子的新增等待约 3 ms。这里不计客户端、排队、批处理和通知开销，是自拟算例，不是 FAQ 中设备的测量。

让某个 proposer 在一段足够长时间内独占推进机会，可以避免这种竞争：它能与多数成功通信，采用高于既有门槛的编号，且不再被其他提议者不断抢占，便可完成两阶段。随机退避、超时和稳定 leader 帮助形成这种运行条件；超时不是“对方确实死了”的证明。

Paxos 的安全不要求所有节点始终同意谁是 leader。选主暂时失败可以表现为无主、双主与停顿，但不能放松 accept 规则。基本单实例协议与复制日志的正常主机路径也要区分：leader 可以减少竞争，却没有取消多数与承诺。

FAQ 的“收到所有人的 accept 回复后可停止”给出的是充分情形，不是必须等全体；本轮收齐**多数**已经足以知道 chosen。提议者停止后，未获知结果的 learner 可能仍需恢复通信或重新推进实例；“本轮已完成”和“所有进程同时终止”不是一回事。

## 8. 从一个值，到一串命令

单实例只决定一次。RSM 则令实例 $i$ 决定日志位置 $i$ 的命令。每个位置内部可以经历许多提案编号；多个位置也可以使用同一个 leader 的编号。协议消息因此还须区分实例身份。

多个实例可以并行推进，但业务执行必须等待连续已确定前缀。例如位置 42 已 chosen、41 未知，不能先执行 42 再回头补 41。换主时要恢复可能已被选定的命令，而不是把所有未知位置清空。

Multi-Paxos 的正常路径把一位稳定 leader 的第一阶段工作摊到多个实例：对明确被第一阶段承诺覆盖、且允许自由选择值的位置，可直接推进第二阶段。**它不是“选过一次主，以后无条件跳过 prepare”。** 新 leader 需收集历史，既有值受约束的位置需继承，所有新 accept 仍受编号门槛检查。论文的批量 prepare、空洞恢复与 no-op 示例见[论文中 135–140 的逐格恢复](#/c/mit-6.824-2021/lec/update-paxos?v=materials&section=paxos-holes)。

讲义将读也放入日志，以命令顺序决定读到哪份状态。单靠“我还是 leader”的本地认知不能得到新鲜读取；安全免日志读需要额外协议。客户超时重试也不自动获得恰好一次执行：同一请求可能占据多个位置，身份与去重仍属于服务层，衔接 [2021 第 5 讲的执行与重试](#/c/mit-6.824-2021/lec/lec05?v=draft&section=t1200)。

## 9. 对照 Raft：看约束放在哪里，不只比较消息名

| 问题 | 本讲 Paxos / 论文多实例方案 | 已学 Raft |
|---|---|---|
| 基本决定对象 | 一个实例的值；组合成日志位置 | 一条受前缀匹配约束的日志 |
| 新提议者如何保护历史 | prepare 收集多数接受记录，逐实例继承最高编号的值 | 选举限制候选日志资格，新 leader 已具备提交历史 |
| 是否要求唯一主机认知 | 安全不依赖选主始终成功；稳定主机利于推进 | 同一 term 最多一位当选 leader；旧 term leader 可暂时不知已失权 |
| 多数计数的证据 | 同一实例、同一提案 `(n,v)` 的多数接受 | 直接提交需当前 term 条目获得多数复制，旧项通常随前缀间接提交 |
| 并行位置 | 可以有尚未补齐的决定空洞 | 日志匹配与提交前缀是核心结构 |
| 正常主机的复制代价 | 摊薄 phase 1 后主要是 phase 2 的一轮往返及持久化 | 稳定 leader 的复制确认通常是一轮往返及持久化 |

不要因 `(n,v)` 的接受多数可使 Paxos chosen，就把 Raft 的任意旧任期条目“目前有多数副本”也判成 committed。证据与恢复规则不同，Raft 的具体反例仍见 [L5 课程资料 §4](#/c/mit-6.824-2021/lec/lec05?v=materials)。同样，Paxos proposal number 也不能与 Raft term 的全部职责逐字段等同。

## 10. 自测：指出缺少哪条约束

### prepare(8) 获多数，是否已经决定了值？

<details><summary>答案</summary>

没有。它建立历史继承条件与低编号屏障；还需要让所选 `(8,v)` 被多数接受。

</details>

### 回应是 `(4,X)`、空，能不能认为 X 没到多数而改提 Y？

<details><summary>答案</summary>

不能。这个 X 可能是旧接受多数的唯一可见交点，必须继承。prepare 回应不负责证明旧值确实被选定。

</details>

### `(9,X)` 已获多数，decided 通知全部丢失，X 会失效吗？

<details><summary>答案</summary>

不会。chosen 是接受事件形成的全局事实，learned 是本地认知。后续合法轮次保护 X，并可帮助 learner 最终获知它。

</details>

### acceptor 未见 prepare(12)，能接受 accept(12,X) 吗？

<details><summary>答案</summary>

能，只要 12 不低于自己的承诺门槛，且请求来自遵守协议的提议者。接受时同时推进门槛并保存记录；不能因本机未见 prepare 就省掉这一步。

</details>

### 三台始终互通，两个 proposer 轮流抢占，协议是否有安全性错误？

<details><summary>答案</summary>

未必。可能只是活性失败。若一直没有提案获多数接受，安全约束仍成立；需用退避或稳定提议者减少持续竞争。

</details>

### 位置 20 已决定、19 未知，可以先执行 20 吗？

<details><summary>答案</summary>

一般不能。状态机必须按共同序列执行，需要先恢复或安全填补 19。20 的单实例安全不能消除执行顺序依赖。

</details>

### 把 n_p 留在内存，只把 n_a/v_a 写盘，够不够？

<details><summary>答案</summary>

不够。prepare 产生的承诺可能早于任何新 accept。重启忘掉门槛，会允许旧提案在新一轮已选择另一值后重新补成多数。

</details>

<details>
<summary>五成员里，9 号只收到 A 的空回应、B 的 (7,X)，另有 A 的重复回应。能否提 X？</summary>

还不行。只有两位不同接受者，没有三份承诺。若下一位报告 (8,Y)，最高编号又会改变。[回看最小交集](#/c/mit-6.824-2021/lec/update-paxos?v=notes&section=paxos-quorum)。

</details>

<details>
<summary>在三行分票例中，C 的 12 号记录明明更大，13 号为什么不等它？</summary>

要比较的是本轮承诺多数中的最高旧记录。A、B 已经足够。若 12 曾真正选定，A、B 中至少有一个会留下相应约束；本例 12 只有 C 接受。[沿行数票](#/c/mit-6.824-2021/lec/update-paxos?v=notes&section=paxos-split-votes)。

</details>

## 引用与来源

- **课程版本与署名：** MIT 6.5840 Spring 2026 [课表 L4](https://pdos.csail.mit.edu/6.824/schedule.html)，讲师 Robert Morris（`rtm`）。本专题是 2021 主线中的 2026 Updates，不重编号 2021 L5/L7，也不是课堂录像译稿。
- **课程自有文字，全文阅读：** [l-paxos.txt](https://pdos.csail.mit.edu/6.824/notes/l-paxos.txt)（351 行，内部标题 `6.5840 2026 Lecture 4`）、[paxos-code.html](https://pdos.csail.mit.edu/6.824/notes/paxos-code.html)（40 行源文件，完整 proposer/acceptor）、[Paxos FAQ](https://pdos.csail.mit.edu/6.824/papers/paxos-faq.txt)（103 行）。前两项复用 2026-11-08 快照，FAQ 于 2026-11-09 获取；署名 MIT 6.5840 课程团队，讲义归入 Robert Morris 的 L4，伪代码与 FAQ 页面未单独署名。表格、反例叙述、自测与对照为改写整理。
- **许可证据：** [2026 课程主页](https://pdos.csail.mit.edu/6.824/index.html)的 `rel=license` 指向 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。该证据用于课程自有文字，不给外部论文或软件实现追加授权。
- **论文：** Leslie Lamport，[*Paxos Made Simple*](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf)，首页日期 2001-11-01，14 个 PDF 页面，正文印刷页 1–11；全文读完。精读、精确页码与授权边界见[课程资料](#/c/mit-6.824-2021/lec/update-paxos?v=materials)。
- **静态核对边界：** 逐分支核对两份课程伪代码与论文 §2；未运行实现测试、模型检查或课程实验。FAQ 链接的 *Paxos Made Live* 等外部资料未在本页精读。哈希、获取头与阅读记录见 `sources/p8-paxos/manifest-fragment.json`、`review.txt`。
