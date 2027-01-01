---
source: Leslie Lamport，Paxos Made Simple，2001-11-01；MIT 6.5840 Spring 2026 指定 PDF 快照
license: 未确认该 PDF 的公开全文中译许可；本页为自主中文精读与推导，不是全文翻译，课程网站的 CC 许可不自动适用于论文。
status: 已读 PDF 1–14 全文（正文印刷页 1–11），实际查看 PDF 1、5–14 的标题、公式、算法和多实例推演页面；未阅读文献表外链全文，未运行实现或证明工具。
---

# Paxos Made Simple 精读：证明如何长成协议

先把印刷页 4 的条件和印刷页 9 的日志空洞并排。前者要求：哪怕多数回复里只有**一份**旧值，也不能随便换。后者却让新 leader 主动给 136、137 填空操作。两者能相容，靠的是哪一份证据？

阅读时把两种编号写在纸的两端。横向是命令槽位，纵向是同一槽位的不同提案。§2 只盯住一列证明安全；§3 才把所有列拼成一条可执行的命令流。文中印刷页码加 3 是 PDF 顺序页码。

## 1. 为什么先加强命题，反而更容易构造算法

“不能选出两个不同值”是最终目标，却不直接告诉接收消息的节点该做什么。论文 §2.1–§2.2 的方法，是逐步寻找足以实现目标的更强约束，再把这些约束变成可执行动作。

最初的直觉是“每位 acceptor 只接受第一次看到的值”。只要一个多数接受同一值，多数相交就阻止另一个值再获多数。但若不同接受者先看到不同值，或者少数节点停机，剩余节点可能再也凑不齐任何决定。为了重新尝试，必须允许一个 acceptor 接受多个提案。

于是提案被拆成 `(编号,值)`，编号全序且唯一。可有多个被选定的提案，要求它们携带相同值。接下来是三层递进条件，定位于印刷页 3／PDF 6：

| 论文记号 | 若编号 $m$、值 X 已被选定，对更高编号要求什么 |
|---|---|
| $P2$ | 任何后来被选定的高编号提案都携带 X |
| $P2^a$ | 任何被任一 acceptor 接受的高编号提案都携带 X |
| $P2^b$ | 任何 proposer 发出的高编号提案都携带 X |

逻辑关系是 $P2^b\Rightarrow P2^a\Rightarrow P2$。更强条件的意义是**把责任推到最早能做判断的地方**：未听过旧决定的新 acceptor 无法凭空知道该拒绝什么；提议者却可以先收集一批证据，再决定自己允许发出哪个值。

这里“发出提案”指选定值后发出 accept 请求，不是仅选择编号、开始 prepare。否则会错误地以为开始 phase 1 前就必须知道旧决定。

[印刷页 3（PDF 6）](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf#page=6)给了一个能看出加强必要性的局部视角：A、B 已经选定 X，C 还没见过任何提案。若新提议者直接给 C 发更高编号的 Y，按最初的 P1，C 就会接受。此刻 Y **还没有**被多数接受，P2 尚未被这一步直接推翻，较强的 P2a 却已失败。若希望 C 不用猜过去，就得更早约束发信者。

论文先前提出的 $P1$“接受收到的第一个提案”是推导起点，最终要读到受承诺约束的 $P1^a$。不能把中间条件单独摘出来，要求接受者无条件响应任何第一条网络消息。

## 2. P2c：从过去的证据，到未来不能再变的证据

印刷页 4／PDF 7 的关键条件 $P2^c$ 可以自主改述为：对要发出的提案 $(n,v)$，存在一个多数集合 S，使得低于 n 的接受历史满足以下之一：

1. S 中没有节点接受过低编号提案；
2. v 等于 S 中所有低编号接受记录里，编号最大的那条记录的值。

难点是：查询到“目前没有”并不能保证查询之后仍没有。延迟的旧 accept 还可能在路上。因此第一阶段既读取历史，也要求 S 承诺不再接受低于 n 的提案，**用协议约束替代对未来的预测**。

### 2.1 按编号归纳究竟用到了什么

设 `(m,X)` 已被某个多数 C 接受，考虑任意 $n>m$，并归纳假设所有编号位于 $[m,n)$ 的已发提案都携带 X。

1. 提议 n 的多数 S 与 C 必然相交。
2. 交点对 m 的接受必须发生在它给 n 的承诺之前；否则承诺会禁止这次低编号接受，m 便无法通过该交点凑成所设的多数。
3. 因而 S 的历史中至少存在一个编号不小于 m、低于 n 的接受记录。$P2^c$ 的“全为空”分支不成立。
4. S 中最大低编号记录的编号也位于 $[m,n)$，按归纳假设，它携带 X。
5. $P2^c$ 要求 n 继承这个值，所以 n 也携带 X。

归纳的不是墙钟先后，而是提案编号。即使高编号 prepare 早于部分低编号消息到达，承诺也能把两者的合法先后约束住。

在[原文印刷页 4（PDF 7）](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf#page=7)的量词上代入一组自拟数字。假定更早的 4 号 Y 只到 D，随后 7 号从 A、B、C 拿到空回复，并在这三台选定 X。9 号按规则续提 X，但只让 C 接受。现在考察 13 号。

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

<form class="rag-reel" id="paxos-induct" tabindex="-1" aria-labelledby="paxos-induct-title">
<div class="rag-toolbar">
<strong id="paxos-induct-title">交点把 7 覆盖成 9，证明还接得上吗？</strong>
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
<figure class="diagram" id="paxos-induct-full" title="全图 · 归纳需要的是区间，而非原编号"><img src="assets/diagrams/paxos-induct.svg" width="456" height="406" alt="旧多数 ABC 选 7:X；C 后来接受 9:X，13 号从 CDE 的 9、4、空中继承 X。" /></figure>
<p><strong>归纳需要的是区间，而非原编号</strong>13 号问 C、D、E，最大记录是 9。9 不小于已选定的 7，又小于 13，正好落进归纳假设。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-induct-1" title="1 / 4　固定归纳起点"><img src="assets/diagrams/paxos-induct-1.svg" width="456" height="406" alt="A、B、C 接受了 7:X。" /></figure>
<p><strong>固定归纳起点</strong>7 号已经被三台接受。无论其他两台知道什么，都不能给未来开出另一种值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-induct-2" title="2 / 4　覆盖某一份原始记录"><img src="assets/diagrams/paxos-induct-2.svg" width="456" height="406" alt="C 从 7:X 前进到 9:X。" /></figure>
<p><strong>覆盖某一份原始记录</strong>只让 C 再接受编号 9 的 X。它以后只报告最高记录，没必要仍把 7 发出来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-induct-3" title="3 / 4　换一个最难的多数"><img src="assets/diagrams/paxos-induct-3.svg" width="456" height="406" alt="13 号收到 C 的 9:X、D 的 4:Y 和 E 的空记录。" /></figure>
<p><strong>换一个最难的多数</strong>C、D、E 中只有 C 与旧多数相交。D 的 4:Y 虽然真实，但不在需要保护的编号区间内。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-induct-4" title="4 / 4　用最大值完成一步"><img src="assets/diagrams/paxos-induct-4.svg" width="456" height="406" alt="从 9:X 推到 13:X，示意编号归纳。" /></figure>
<p><strong>用最大值完成一步</strong>最大旧编号至少是交点提供的 9。按归纳假设，对应的值一定是 X，因此 13 号只能发 X。</p>
</div>
</div>
</form>

还有一个反事实能检验第 2 步：若 C 在接受 7 **之前**就承诺 13，它不会再给 7 投票，原来指定的 `C₇ = {A,B,C}` 就根本不是一个接受多数。这不排除别的多数；只要换掉见证集合，仍须对新的交点作同一个论证。

这还回答“只保留最大接受记录是否丢了旧决定”的疑问：较新记录的值已受归纳约束，保留它仍能传递旧决定；不需要每次把整个接受历史发送出去。若任意覆盖成低编号记录，或最大记录的值不遵守继承规则，这个压缩历史的论证就失效。

### 2.2 抽象论文与课程草图的边界

论文印刷页 5 先说明 accept 请求不必发给最初 prepare 的同一集合；紧接着两阶段汇总在印刷页 6 采用“发给那些回应的接受者”的写法。课程草图则明确向所有节点发送 accept，并在 accept 分支推进 `n_p`。

阅读时应把**发送目标、门槛更新、保留哪条接受记录**作为一组规则理解，不能从汇总中摘掉某行，再与另一变体任意拼接。课程草图中 accept 更新门槛的必要性，已在[课程伪代码的单机推演](#/c/mit-6.824-2021/lec/update-paxos?v=notes&section=paxos-accept-gate)给出三节点反例。本页不据静态阅读宣称验证了所有 Paxos 变体。

论文 §2.5 还明确要求响应带对应编号，并在发送响应前记录稳定存储；proposer 自己也持久记录已经使用的编号。基本草图省略序列化、并发处理、重试排程等实现细节，不是把几行代码逐句复制就得到了完整库。

## 3. 选定值之后，为什么还要专门设计 learner

论文 §2.3（印刷页 6–7／PDF 9–10）把获知结果作为独立问题，提供三个通知组织方式。设有 A 个 acceptor、L 个 learner：

| 通知组织 | 接受结果的通知量级 | 主要取舍 |
|---|---|---|
| 每个 acceptor 通知所有 learner | $O(AL)$ | learner 可直接汇总，但 fan-out 高 |
| acceptor 通知一位 distinguished learner，再由它广播 | $O(A+L)$ | 减少消息，多一层转发，指定 learner 故障会延迟传播 |
| 通知一组指定 learner | 介于两者之间 | 用更多消息换取传播路径冗余 |

这是**学习通知**的成本，不包含整轮 prepare、客户端访问等所有通信。论文依赖非拜占庭模型，所以 learner 可以信任另一遵守协议的 learner 对结果的通知；若节点可能恶意撒谎，不能直接沿用这条推理。

下面把指定 learner 算在总数里。三名 acceptor 都已接受，四名 learner 中只有 L1 负责汇总，忽略重发、确认与合并，按点对点发送次数计。

<form class="rag-reel" id="paxos-notice" tabindex="-1" aria-labelledby="paxos-notice-title">
<div class="rag-toolbar">
<strong id="paxos-notice-title">指定 L1 后，通知从 12 封降到几封？</strong>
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
<figure class="diagram" id="paxos-notice-full" title="全图 · 省 6 封，但增加转发依赖"><img src="assets/diagrams/paxos-notice.svg" width="456" height="406" alt="三条蓝线汇到 L1，三条绿线从 L1 发往其余学习者。" /></figure>
<p><strong>省 6 封，但增加转发依赖</strong>三份记录先给 L1，L1 确认多数后各通知另外三人。L1 不必给自己再发一封。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-notice-1" title="1 / 3　每人通知所有人"><img src="assets/diagrams/paxos-notice-1.svg" width="456" height="406" alt="三位接受者与四位学习者之间有十二条直连边。" /></figure>
<p><strong>每人通知所有人</strong>三位接受者各发四封，四人能独立收集证据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-notice-2" title="2 / 3　先选一个汇总点"><img src="assets/diagrams/paxos-notice-2.svg" width="456" height="406" alt="三条接受通知汇到 L1，其他学习者仍未知。" /></figure>
<p><strong>先选一个汇总点</strong>接受者各给 L1 发一封。L1 只需收到同一提案的多数即可确认，不一定要等第三封。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-notice-3" title="3 / 3　再转给其他人"><img src="assets/diagrams/paxos-notice-3.svg" width="456" height="406" alt="L1 再发三封，六封完成同一轮通知。" /></figure>
<p><strong>再转给其他人</strong>发信量按全员发送计算为 3 加 3。若 L1 收齐却来不及转发，其他人就要等另一条获知路径。</p>
</div>
</div>
</form>

更微妙的问题是：假设一个值已经 chosen，但多数证据的部分节点故障，剩余节点不能证明它到底是否曾获多数。单纯反复询问“你保存什么”未必恢复得出那次历史事实。论文让 learner 促使 proposer 再发起一轮合法协议：

- 若旧决定存在，值继承规则迫使新轮次保留它。
- 若旧决定尚未形成，新轮次可以安全完成决定。
- 新轮次完成后，learner 获得一份当前可见的选定证据，无须先破解旧轮次全部消息经历。

这种恢复方式是在**不确定历史下重新建立可用证据**，不是投票撤销旧决定，也不是对“是否提交过”再做一次可以改变业务值的普通多数表决。

## 4. 论文的多实例实现：恢复空洞，摊薄第一阶段

§3（印刷页 8–11／PDF 11–14）讨论确定性状态机。它要求所有副本执行同一命令序列，但实例的选定顺序不必等同于命令执行顺序。单实例机制与持久化规则见课程笔记；这里只展开论文新增的组合方法。

### 4.1 新 leader 不是从“最后一个非空位置”继续写

论文的具体例子中，新 leader 已知位置 1–134、138、139 的选定命令，135–137 仍有缺口。它对缺口及 139 之后的实例执行第一阶段。

| 位置 | 新 leader 初始所知 | 第一阶段给出的约束 | 后续动作 |
|---|---|---|---|
| 1–134 | 已获知选定命令 | 无需借本例重新决定 | 可执行这段连续前缀 |
| 135 | 未获知结果 | 回应中的接受记录限定值 | 用该值执行第二阶段 |
| 136–137 | 未获知结果 | 无既有接受值限制 | 本例提议 no-op，并完成第二阶段 |
| 138–139 | 已获知选定命令 | 保持既有决定 | 等待前面的缺口填齐 |
| 140 | 未获知结果 | 回应中的接受记录限定值 | 用该值执行第二阶段 |
| 141 以后 | 尚无命令 | 本轮第一阶段覆盖且无值约束 | 接入后续客户命令 |

135 和 140 的恢复完成后，leader 仍只能执行到 135，不能越过 136–137 直接执行 138。两条 no-op 被选定后，连续可执行前缀才到 140。

<form class="rag-reel" id="paxos-holes" tabindex="-1" aria-labelledby="paxos-holes-title">
<div class="rag-toolbar">
<strong id="paxos-holes-title">已经知道 140 的命令，为什么还只能执行到 135？</strong>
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
<figure class="diagram" id="paxos-holes-full" title="全图 · 把问号、自由和已决定分开"><img src="assets/diagrams/paxos-holes.svg" width="456" height="406" alt="六个位置依次为继承、空操作、空操作、已知、已知、继承，前缀推进到 140。" /></figure>
<p><strong>把问号、自由和已决定分开</strong>原文恢复的是实际命令 135、140；136、137 是在无旧值约束后才提议并选定的空操作。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-holes-1" title="1 / 4　先记已有知识"><img src="assets/diagrams/paxos-holes-1.svg" width="456" height="406" alt="四格未知，两格已知，连续前缀停在 134。" /></figure>
<p><strong>先记已有知识</strong>已知 138 和 139，不知道 135、136、137、140。问号不表示从来没人接受过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-holes-2" title="2 / 4　第一阶段查历史"><img src="assets/diagrams/paxos-holes-2.svg" width="456" height="406" alt="两格受限，两格自由，可执行前缀仍是 134。" /></figure>
<p><strong>第一阶段查历史</strong>135 和 140 有必须继承的值，136 和 137 可以自由选值。两种结论都还不是第二阶段的多数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-holes-3" title="3 / 4　恢复受限的两格"><img src="assets/diagrams/paxos-holes-3.svg" width="456" height="406" alt="新增 135 与 140 的决定点，进度条只增长一格。" /></figure>
<p><strong>恢复受限的两格</strong>135 与 140 的第二阶段完成。能执行 135；下一格 136 仍没有决定。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paxos-holes-4" title="4 / 4　把自由格也做完"><img src="assets/diagrams/paxos-holes-4.svg" width="456" height="406" alt="六格都有决定点，进度条铺满。" /></figure>
<p><strong>把自由格也做完</strong>136 和 137 的空操作也经第二阶段得到多数。此时才可一口气执行到 140。</p>
</div>
</div>
</form>

用一个自拟计数器复算[印刷页 9（PDF 12）](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf#page=12)的执行屏障。令位置 134 结束后值为 10，135 加 2，138 乘 3，139 减 1，140 读。先恢复 135 和 140 后，当前能算到的只有 12。两个空操作补齐后，140 读 `12 × 3 − 1 = 35`。若抢先把 138、139 作用在 10 上，再回头补 135，读数会变成 `10 × 3 − 1 + 2 = 31`。每个槽位的命令都没错，顺序错了，服务就错了。

no-op 不是“发现未知就删除”。只有第一阶段证明这个实例允许自由选值时，才能提议空操作，而且它也必须完成第二阶段。在已受接受记录约束的位置，擅自填 no-op 可能覆盖真正的旧命令。

### 4.2 “为无穷多个实例做第一阶段”不等于发送无穷条消息

论文印刷页 10 描述用一个编号、一条覆盖多个位置的请求建立第一阶段承诺。接受者只对已有接受状态的位置返回非空记录，因此有限运行历史可用稀疏表示响应；尚未使用的位置由共同的默认承诺覆盖。

这要求承诺具有**明确的覆盖范围**。新位置的 accept 不能被当作完全没有门槛的独立空白状态。否则旧 leader 仍可绕过这次统一 prepare。论文展示的是合并这些实例状态和消息的思想，没有给出完整的存储格式与 RPC 接口。

因此，稳定 leader 随后处理无约束的新位置时主要执行第二阶段。所谓“省掉第一阶段”是把它预先完成并摊薄，不是删除安全义务。换 leader、遇到更高编号抢占或恢复既有值时，都需要重新处理相应证据。

### 4.3 流水线为什么会产生空洞

leader 可以在位置 141 尚未获知 chosen 时就提议 142。如果所有针对 141 的 accept 消息丢失，而 142 顺利被选定，随后 leader 又故障，就留下 141 的洞。

论文设连续决定前缀到 i，leader 最多超前提议 $i+1$ 到 $i+\alpha$。若最远位置已决定而前面的超前位置未决定，空洞最多可有 $\alpha-1$ 个。这个式子描述给定流水线窗口中的缺口范围，不是整个系统在所有时刻的未完成请求总量。

性能收益与恢复代价由此联结：更大的窗口让许多命令并行等网络，但换主时需要辨认更多未确定位置。已决定的后续命令仍须等前缀补齐才能执行。

## 5. 成员变更短段落，实际承诺了多大范围

论文最后一段（印刷页 11／PDF 14）把成员集合也放入状态机状态：若允许流水线超前 $\alpha$ 条命令，可由执行第 i 条命令后的状态决定实例 $i+\alpha$ 由哪些成员执行。

其要点是**实例身份必须关联确定的配置**。成员变化不能变成各分区依据可达者独自修改投票分母；指定未来配置的命令也要先经已有状态机顺序决定。

<form class="rag-reel" id="paxos-window" tabindex="-1" aria-labelledby="paxos-window-title">
<div class="rag-toolbar">
<strong id="paxos-window-title">窗口是 4，最多空几格？144 由谁决定成员？</strong>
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
<figure class="diagram" id="paxos-window-full" title="全图 · 同一个窗口限制两件事"><img src="assets/diagrams/paxos-window.svg" width="456" height="406" alt="状态 140 指向 144，前面 141、142、143 三格未决定。" /></figure>
<p><strong>同一个窗口限制两件事</strong>若连续前缀到 140，最远在途位置是 144。它前面至多留三格；它所用的成员集合由执行完 140 的状态指定。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paxos-window-1" title="1 / 3　固定窗口起点"><img src="assets/diagrams/paxos-window-1.svg" width="456" height="406" alt="140 后有四个候选位置。" /></figure>
<p><strong>固定窗口起点</strong>把 α 代成 4。可同时为 141 到 144 推进协议，即使其中某些尚未决定。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paxos-window-2" title="2 / 3　让最远一格先完成"><img src="assets/diagrams/paxos-window-2.svg" width="456" height="406" alt="144 标为已决定，其前方恰有三格缺口。" /></figure>
<p><strong>让最远一格先完成</strong>141 至 143 仍未知，144 先决定。已决定的 144 不能同时又算一个洞。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paxos-window-3" title="3 / 3　看谁能指定 144 的成员"><img src="assets/diagrams/paxos-window-3.svg" width="456" height="406" alt="连线从已执行的 140 指到 144 的成员选择。" /></figure>
<p><strong>看谁能指定 144 的成员</strong>140 加 4 是 144。已有的状态 140 可确定 144 由哪些成员运行，不依赖尚未补齐的 141。</p>
</div>
</div>
</form>

所以[原文末段（PDF 14）](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf#page=14)用 $i+\alpha$，不能反过来用某台机器猜测的最新成员选择早已在途的位置。

这个短段落不是完整的成员变更实现说明：新成员如何取得状态、旧日志与配置证据何时可回收、恢复时怎样找到配置边界，本文快照没有逐项展开。因此不能据此直接拼出可部署的 reconfiguration，也不把它替换成 Raft 联合共识；2021 Raft 指定阅读跳过的 §6 边界继续保留。

## 6. 怎样读“最优”与“简单”

论文在稳定 leader 的正常路径下，将每条命令的有效共识成本归到第二阶段，并引用文献 [2] 讨论容错共识的成本下界。合理的结论是：预先摊薄 phase 1 后，正常路径可以很短。

不能因此推导：

- 所有实现、任何负载的吞吐量都最优；
- 磁盘写入、消息大小、批处理、客户往返均无代价；
- 换主恢复与持续抢占也只需正常路径的一轮往返。

这份论文没有提供一组系统吞吐量基准，也没有完整实现代码。FAQ 给出的微秒到毫秒级耗时是其设备与网络语境下的数量级说明；本页没有运行性能实验，不能转写为当前硬件的实测结果。

“简单”的真正价值在于能追问每条规则的责任：值选择保护旧历史，promise 阻止旧消息补成冲突，稳定存储把约束延续到重启以后，选主与退避帮助推进，learner 通知让已经成立的决定变得可用。实现还需要把这些责任与并发、存储和服务语义接起来。

## 7. 精读自测

### P2b 比最终一致值目标更强，为什么值得维护？

<details><summary>答案</summary>

它把安全责任放到 proposer 发出 accept 之前，使节点可以通过 prepare 获得证据后局部决策。只在最终 chosen 时检查，无法告诉未知旧历史的 acceptor 该接受什么。

</details>

### 恢复时 135 和 140 的接受记录都只有一份，能一起换成 no-op 吗？

<details><summary>答案</summary>

不能。第一阶段按每个实例继承最大接受编号的值，不要求它在回应中重复出现。单份记录可能代表该实例旧决定的唯一可见交点。

</details>

### distinguished learner 故障，是否证明共识安全性失败？

<details><summary>答案</summary>

没有。它可能使结果传播停顿；已经 chosen 的值仍受协议保护。需要恢复获知路径，或通过合法新轮次建立可见证据。

</details>

### 批量 prepare 回应没有列出位置 200，是否总能随便给 200 写值？

<details><summary>答案</summary>

必须先确认该位置确实在本轮承诺的覆盖范围内，而且多数回应对它没有既有值约束。没有列出，可能表示稀疏的空状态，也可能只是根本没问到；消息语义决定两者区别。

</details>

<details>
<summary>若 136 的第一阶段出现一条旧的加 1 记录，仍可保留刚才的读数 35 吗？</summary>

若这是 136 的最高旧记录，必须续提加 1。命令全部选定后，读数为 (10 + 2 + 1) × 3 − 1 = 38。[回到六个槽位](#/c/mit-6.824-2021/lec/update-paxos?v=materials&section=paxos-holes)。

</details>

<details>
<summary>三台接受者只剩两台能回答，记录分别是 (5,X) 和空。能否证明 5 曾经选定？</summary>

不能。失联者可能接受过，也可能未接受过。但这两台若构成新一轮的承诺多数，就足以约束新一轮续提 X。区分“证明旧事实”与“建立新证据”。

</details>

## 引用与来源

- **指定阅读：** Leslie Lamport，[*Paxos Made Simple*](https://pdos.csail.mit.edu/6.824/papers/paxos-simple.pdf)。首页日期 **01 Nov 2001**；2026 课程镜像的 Last-Modified 为 2026-01-27，不将它当成论文发表日期。复用 2026-11-08 的原始快照，SHA-256 为 `c83b5141257730d6fd20097ef17ebd02a02dfcb1809bad5873b7739659bb3f2b`。
- **全文阅读范围：** PDF 1 封面、2 摘要、3 目录；PDF 4–14 对应印刷页 1–11，含 §1、§2.1–§2.5、§3 和全部五项文献表条目。PDF 页序 = 正文印刷页码 + 3，引用“第 9 页”时应先确认使用哪套页码。
- **实际页面核对：** PDF 1 核对题名、作者、日期；PDF 5–9 核对 $P1/P2/P2^a/P2^b/P2^c/P1^a$、下标与两阶段列表；PDF 10–11 核对推进与持久化；PDF 12–14 核对 135–140 恢复例子、$\alpha-1$ 空洞上界及 $i+\alpha$ 配置指定关系。该 PDF 无编号插图或程序代码块，算法以正文列表呈现；本页无论文截图。
- **边界对照：** MIT 6.5840 Spring 2026，Robert Morris 的 L4 讲义与课程团队伪代码、FAQ，均已全文阅读；规则表、最小反例、持久化与 Raft 对照统一在[课程笔记](#/c/mit-6.824-2021/lec/update-paxos?v=notes)。它们是课程自有文字，许可证据见该页页底。
- **许可与未读边界：** 公开下载不等于公开全文中译许可；本页采用自主精读。文献表 [1]–[5]、FAQ 外链 *Paxos Made Live* 未独立通读；本文不声称复现 FLP 证明、成本下界证明、原始 *The Part-Time Parliament* 或生产实现。未运行 Paxos、Raft 实验、模型检查或形式化证明器。
