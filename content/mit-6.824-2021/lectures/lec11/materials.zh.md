---
source: Robbert van Renesse、Fred B. Schneider，Chain Replication for Supporting High Throughput and Availability，OSDI 2004；2021 指定 PDF 与讲义；既有 2026 L13 讲义及论文快照
license: 论文全文翻译许可未确认，本文为自主中文精读与推导，不是全文译文，不转载论文页面。2021 课程自有讲义依课程首页 CC BY 3.0 US 署名；该许可不自动覆盖外链论文或其他年份材料。
status: 完整阅读论文 PDF 1–14 页（摘要、§1–7、致谢、6 条尾注、25 项文献表），实际核对 Figures 1–7、Table 1 及 §3.1 公式所在页面；2021 讲义 131 行与 2026 讲义 357 行全文对照。两份论文逐字节相同。未读文献表链接正文、未运行原型；2021 L11 无课表指定 FAQ，未获取或推定 FAQ。
---

# Chain Replication 精读：让可见历史沿链形成前缀

读 Figure 3 时先遮住最后一条消息。前驱说“我手里还留着 b、c”，后继说“我已经做到 b”。你会发两条还是一条？再换一个问题：如果后继已经执行过 b，为什么前驱手里还有它？

先把 §2 的两条不变量分开记，再用 §3.3 回答这两问。第二遍读 §5–6 时，把纸上的列名换成“每请求”“每客户端”“整个系统”：三个分母下的好消息并不等价。字母和色块是这里的演算，不是论文实测数据。

## 1. 论文接口：单对象存储服务，不是完整数据库

**论文 §1–2，PDF 第 1–3 页，Figure 1。**

论文在文件系统与数据库之间选择了一个中间抽象：保存对象，对单个对象执行 query 或 update。query 返回对象的某个派生值而不修改对象；update 则可以根据旧状态和输入计算新状态，甚至允许计算中有非确定性选择。

这比“把一个字节串覆盖成另一个字节串”强，但仍小于跨多个对象的事务。尾注 1 特别区分了普通覆盖、原子 read-modify-write 与多对象事务。

### 1.1 成功回复、请求未完成、业务条件不满足是三件事

接口并不承诺所有到达系统的请求最终都会执行。客户端在合理时间内没收到回复，可以重试；问题是 update 不一定幂等。一个递增操作执行完但回复丢失，重发就可能再次递增。

论文把防重责任留给客户端／应用：例如先查询现状，判断操作是否已经发生。但这不是一套通用且完整的 exactly-once 协议；对并发业务，单看当前值通常不能唯一识别某次操作是否执行。

还要区分**条件更新的业务结果**。如果操作是“版本等于 7 才修改”，一次完成的操作可以合法返回条件不满足。这与“消息超时，无法确定操作是否执行”不同。论文允许这类原子单对象计算，但没有规定今天实验中的版本字段、错误码、RPC 格式或去重表。

在本路线中，版本化 Put 与 `ErrMaybe` 的具体契约仍以固定 2026 Lab 2／4／5 为准；不能从“链复制论文说客户端检查”推导出实验可以省略既定的错误语义。

### 1.2 Figure 1 是抽象规格，不是服务器必须永久保存的日志

对象的抽象状态是：

- `Hist`：已经执行的更新序列。
- `Pending`：已经收到、尚未处理的请求集合。

三种抽象转移分别为：收到请求加入 Pending；忽略请求、从 Pending 移除；执行请求、从 Pending 移除，并对 update 扩展 Hist，再产生相应结果。

“忽略”转移允许超时等客户端可观察失败，并不允许已成功回复的更新后来被抹去。抽象历史只用于证明；实际实现可以存当前对象值，而不是永远保存所有请求。Figure 1 的三种转移和这个边界已对照 PDF 第 2 页原图。

## 2. 两个不变量，分别约束历史次序与重传责任

**论文 §3–3.1，PDF 第 3–6 页，Figures 2、3。**

Figure 2 画消息，Figure 1 规定哪些内部动作要对客户端可见。把两张图对齐时，先找 tail：它尚未处理的请求仍算待定。

令编号从 head 的 H 单调增加到 tail 的 T；`Hist[i]` 是节点 i 已应用的更新历史。用 $A\preceq B$ 表示 A 是 B 的前缀。

### 2.1 Update Propagation Invariant

$$
i\le j\quad\Longrightarrow\quad Hist[j]\preceq Hist[i].
$$

**越靠后的节点，历史越短或相等。** head 的更新顺序经过可靠 FIFO 链路传下去，每个节点先应用再转发，因此不存在 tail 知道某更新、前面的正常副本却从未知道它的情况。

论文第 4 页先定义前缀符号，再给出上述不变量。两者本身一致，但公式前的英文解释把“某节点的历史是其 successor 的前缀”写反了。实际页面已经核对：应以公式和消息流向为准，后继的历史才是前驱的前缀。这也是课堂 87:00–89:00 问答的混淆来源。

在稳定配置下，客户端的抽象 `Hist` 取 tail 的 `Hist[T]`。其他节点提前应用并不使更新对外完成；只有 tail 的处理才推进对外可见历史。这样正常消息转发中的内部步骤可以对应抽象规格里的 no-op，接收与 tail 执行则对应 Figure 1 的转移。

### 2.2 Inprocess Requests Invariant

每个节点还维护 `Sent[i]`：已经向后转发，但尚未确定由 tail 完成的更新。tail 处理一个更新后向前驱发确认；确认逐跳向 head 返回，各节点据此移除相应 Sent 项。

定义 $A\oplus B$ 为把两个序列中的请求按同一个全序合并，重叠请求只保留一次；它**不是简单拼接**。论文的不变量为：

$$
i\le j\ \Rightarrow\ \mathrm{Hist}[i]=\mathrm{Hist}[j]\oplus\mathrm{Sent}[i].
$$

这说明后方副本尚缺的那部分，前方副本仍有重传责任。Sent 可以包含已在后方出现、只是 ACK 尚未返回的请求，所以不能把它简单理解成“恰好是 Hist 的差集”。合并运算允许这部分重叠。

举一个编者例子：`Hist[1]=[a,b,c]`，`Hist[3]=[a,b]`，但确认只到 a，因此 `Sent[1]=[b,c]`。两者合并仍是 `[a,b,c]`，b 不应执行两遍。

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

<form class="rag-reel" id="sent-union" tabindex="-1" aria-labelledby="sent-union-title">
<div class="rag-toolbar">
<strong id="sent-union-title">尾部已有 b，为什么 Sent 里也有 b？</strong>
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
<figure class="diagram" id="sent-union-full" title="全图 · 竖看请求，横看顺序"><img src="assets/diagrams/sent-union.svg" width="456" height="406" alt="Hist[3] 为 ab，Sent[1] 为 bc，两行在 b 列重叠，合并得到 abc。" /></figure>
<p><strong>竖看请求，横看顺序</strong>合并后每个身份只出现一次。b 同时在两个集合中，说明处理和获知处理结果之间有时间差。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sent-union-1" title="1 / 3　看尾部历史"><img src="assets/diagrams/sent-union-1.svg" width="456" height="406" alt="尾部有 a、b。" /></figure>
<p><strong>看尾部历史</strong>尾部已经应用到 b，头部只收到 a 的确认。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sent-union-2" title="2 / 3　看待确认表"><img src="assets/diagrams/sent-union-2.svg" width="456" height="406" alt="Sent[1] 在 b、c 两列着色，与上行共用 b 列。" /></figure>
<p><strong>看待确认表</strong>头部已发 b、c，二者都还没收到反向确认；不能从这里断言尾部正在等两条。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sent-union-3" title="3 / 3　合并，不是再执行"><img src="assets/diagrams/sent-union-3.svg" width="456" height="406" alt="两行逐列合并，结果为 a、b、c。" /></figure>
<p><strong>合并，不是再执行</strong>按同一更新次序只取一次 b。若这两列是故障后的前驱和新后继，实际缺的只有 c。</p>
</div>
</div>
</form>

ACK 允许回收的是**待重传记录**，不是说对象当前状态及必要持久化可以一起删除。论文用抽象历史证明正确性，不等于提供了全盘故障后恢复的完整存储格式。

### 2.3 FIFO、重传去重、业务去重分属三个层次

| 层次 | 所解决的问题 | 不能自动推出 |
|---|---|---|
| 相邻节点的可靠 FIFO 链路 | 已发送更新按原次序交付 | 断线重连、换配置后旧消息仍自动安全 |
| 序号、Sent 后缀与接收进度 | 删除中间节点后补齐缺项，避免把已存在前缀再应用 | 客户端重试非幂等业务也自动恰好一次 |
| 请求身份、结果记录或业务版本条件 | 重试对应哪次业务操作、如何返回原结果或条件失败 | 已经拥有跨对象原子事务 |

head 还承担另一项职责：若更新包含非确定性，**只在 head 计算一次新值／状态差分**，向后传播计算结果，而不是让每个节点各自抽签或重跑非确定性计算。条件判断也须在正确的顺序位置作出，不能让一个滞后副本独立重判并得到不同效果。

若系统要提供“重试返回同一次条件更新的原结果”，需要保存或可确定重建该结果；这是从接口推出的工程要求，论文没有给出一套完整的条件更新回复协议。不能把按序复制状态、回复成功以及业务条件为真当成同义词。

## 3. 从 Hist／Sent 推导三种故障

**论文 §3.1，PDF 第 4–6 页。基础模型是 fail-stop：故障节点停止，而非继续产生任意行为；环境能够检测停止。master 的一致角色和受控配置改变属于前提。**

论文为叙述简便先把 master 当不失败的单进程；原型用 Paxos 复制 master。这让配置决定有唯一顺序，但并不凭空把实际网络中的超时变成完美故障检测。

### 3.1 删除 head：只允许舍弃尚未进入存活历史的请求

删除 H，由 H+1 接任。旧 tail 的历史不变，因此所有已完成写仍存在。只在旧 H 出现、从未转发出去的请求可以从 Pending 中消失，对应抽象规格的“忽略请求”。它们尚未成功回复，客户端观察不到一次已完成写被撤销。

H+1 已经持有的未完成后缀不能随意乱序：其后仍按原链 FIFO 传播，再接新写。这里不是“丢掉整个未确认日志”，而是删除的节点独有、且从未完成的请求允许没有效果。

### 3.2 删除 tail：可见历史只增长，不回退

旧 tail 为 T，新 tail 是 $T^-$。由前缀不变量：

$$
Hist[T]\preceq Hist[T^-].
$$

因此将对外历史从 `Hist[T]` 改为 `Hist[T⁻]` 不会撤销已完成更新，只可能增加此前仍在 Pending 的后缀。这可以解释成连续执行若干 Figure 1 的 T3 转移。

例如旧 tail 有 `[a,b]`，新 tail 有 `[a,b,c]`，则 c 可以在接任时进入已执行历史。客户端没收到 c 的回复，不代表 c 必须消失；这正是“结果未知”的来源。

此处依赖旧 tail 已停止或其服务权已经可靠撤销。如果它只是被隔离，却仍向旧客户端回答 `[a,b]`，新链执行 d 并回复后，旧链再返回 b，就会破坏线性一致性。**前缀关系能证明数据继承，不单独证明读权限唯一。**

### 3.3 删除中间节点：先补旧后缀，再接新流量

旧链局部是 $S^-\to S\to S^+$。删去 S 后，$S^-$ 不能立即把最新请求直接转发给 $S^+$，因为 S 可能收到了一批更新却还没传过去。

Figure 3 的四个消息阶段为：

1. master 先通知 $S^+$ 新配置。
2. $S^+$ 回复其最后已接收更新的序号 `sn`。
3. master 把新后继和 `sn` 告诉 $S^-$。
4. $S^-$ 从 Sent 中找出 `sn` 之后的缺失后缀，先沿新的 FIFO 链路发送它，再发送此后到达的新更新。

<form class="rag-reel" id="splice-suffix" tabindex="-1" aria-labelledby="splice-suffix-title">
<div class="rag-toolbar">
<strong id="splice-suffix-title">Figure 3：哪条消息决定重发从哪里开始？</strong>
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
<figure class="diagram" id="splice-suffix-full" title="全图 · 数据只在最后一步走新链路"><img src="assets/diagrams/splice-suffix.svg" width="456" height="406" alt="四条箭头依次为主控通知后继、后继报 b、主控告知前驱、前驱补 c 和 d。" /></figure>
<p><strong>数据只在最后一步走新链路</strong>设前驱留有 b、c、d。主控把后继已做到 b 的消息转过去，前驱只发 c、d。图中省略已停机者。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="splice-suffix-1" title="1 / 4　先通知后继"><img src="assets/diagrams/splice-suffix-1.svg" width="456" height="406" alt="消息 1 指向后继。" /></figure>
<p><strong>先通知后继</strong>让接收方按新配置接入，不能由前驱自行决定对方已经换好链。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="splice-suffix-2" title="2 / 4　问清连续进度"><img src="assets/diagrams/splice-suffix-2.svg" width="456" height="406" alt="消息 2 向主控报告 b。" /></figure>
<p><strong>问清连续进度</strong>后继返回最后已收到的序号，例中为 b，不是前驱最近一次看见的 tail ACK。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="splice-suffix-3" title="3 / 4　把边界带到前驱"><img src="assets/diagrams/splice-suffix-3.svg" width="456" height="406" alt="消息 3 向前驱传递 b。" /></figure>
<p><strong>把边界带到前驱</strong>主控将后继身份和 b 一起给前驱。前驱据此跳过已有的 b。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="splice-suffix-4" title="4 / 4　沿新链发送"><img src="assets/diagrams/splice-suffix-4.svg" width="456" height="406" alt="消息 4 由前驱直达后继。" /></figure>
<p><strong>沿新链发送</strong>先发 c、d，再接新写 e。控制消息提供顺序边界，数据不绕经主控。</p>
</div>
</div>
</form>

为什么 Sent 足够？若某个更新尚未到达 $S^+$，它更不可能已经到达 tail；所以 $S^-$ 不会收过允许删除它的 tail ACK。它仍应在 $S^-$ 的 Sent 中。

为什么不能直接整份 Sent 重做？Sent 中可能还含对方已经应用、只是确认未返回的更新。Figure 3 交换 `sn`，正是为了截取真正缺失的后缀。对于增量写、递增或条件更新，重复执行前缀可能改变业务结果。

### 3.4 扩链：旧快照、后缀、服务权必须对齐

新节点接到尾端最方便，因为初始 `Sent[newTail]` 可以为空。旧 tail 复制状态期间继续收更新，但将增量放进自己的 Sent。论文第 6 页用下式表达已经拥有足够状态来完成交接：

$$
Hist[T]=Hist[T^+]\oplus Sent[T].
$$

这表示新副本已有的历史加上仍待转发的后缀能够重建旧历史，**不是说新副本现在就已应用所有更新、可以立即回答读**。还要让旧 tail 停止旧角色，按序发送后缀，切换 master／客户端的路由，并在接任方具备必要历史后开放服务。

课堂 79:00–81:30 的 100／110 例子适合解释交接屏障；论文的更抽象表述不能被实现成“先发布新 tail，任其用落后快照回答”。后来的更新可以排在同一 FIFO 流后面，不需要全系统永远没有新写才交接。

## 4. 与 primary/backup、Raft 比较时，先统一比较条件

**论文 §4，PDF 第 6–7 页；Raft 对照是本课程延伸，而不是论文对 Raft 的比较，Raft 发表晚于本文。**

论文中的 primary 会排序、并行向 backups 转发、等待所有当前有效 backup 确认，然后回答。链复制则让 head 负责写排序、tail 将读插入写序列并回复，减轻单一 primary 的客户端工作与发送负载。

| 维度 | 链复制数据路径 | 论文的 primary/backup | Raft 多数提交路径 |
|---|---|---|---|
| 一次写必须到达谁 | 当前链所有成员，tail 才回复 | 所有当前有效 backup | 满足共识规则的多数 |
| 客户端读的简单入口 | 有有效服务权的 tail | primary，不能暴露未完成写 | 当前 leader 且满足读安全条件 |
| 一个非关键成员慢／故障 | 更新会受阻，通常先摘除并重配 | 等所有人的路径受阻，需重配 | 其余形成多数时可继续 |
| 数据平面容忍副本消失 | 受控重配后，可继承到最后一个存活副本 | 相似，但须选择并同步正确 primary | 原配置失去多数则不能继续提交 |
| 配置决定 | 独立 master／配置服务 | 独立配置机制 | 领导选举属于协议，成员改变另有规则 |

“t 个数据副本可容忍 t−1 个 fail-stop 故障”并不表示系统任何地方只剩一台机器还可用：配置服务可能本身需要多数，且网络可达、身份切换、数据继承必须满足协议前提。Raft 容忍的故障数也不应粗写为任意 N 的 `N/2`；保持多数要求最多 $\lfloor(N-1)/2\rfloor$ 台不可用。

### 4.1 写延迟与流水线吞吐不同

链的更新逐级传播，延迟会累加各跳传输与处理；primary 向 backup 并行发送，更接近等待最慢一条路径。head 每次只发送一份，可以缓解其网络带宽压力，但不等于整个链传送的数据总量小于一切 primary/backup 实现。

多个请求可以流水化，所以链长增加未必按比例降低稳态吞吐；若客户端并发少，每个客户端都等上次回复，较长延迟又会反过来限制吞吐。这两种陈述没有矛盾。

### 4.2 恢复消息数不含故障检测时间

论文先指出故障检测往往是最大的延迟项，然后才比较检测之后的理想消息阶段：

- head 失败：约 2 个消息延迟用于角色／客户端通知；原 tail 的查询不必停止。
- 中间节点失败：补后缀约 4 个消息延迟；查询仍可由 tail 处理，更新延迟增加。
- tail 失败：读写都有约 2 个消息延迟的角色切换窗口。
- primary 失败：论文对照流程约 5 个消息延迟，包括收集进度、选最先进 backup、补齐和通知。

这些是特定协议模型的消息阶段，不是生产系统“几毫秒恢复”的承诺。2021 讲义概括“重配置期间没有服务”过于粗略：论文区分读与写、失败位置，以及延迟增加与请求被忽略。

## 5. 吞吐模拟：Figures 4–6 实际测了什么

**论文 §5.1–5.3，PDF 第 7–10 页；全部轴、图例及 Table 1 已核验页面。以下均为论文模拟，不是本次跑出的结果。**

### 5.1 Figure 4：弱一致性不保证在每种负载下更快

实验用模拟网络：**无限带宽、每消息 1 ms 延迟**。单次 query 在服务器处理 5 ms，head 执行 update 50 ms，其他副本存储 object-difference 20 ms。25 个客户端各自最多有一个未完成请求。

把三副本链的一次写和一次读分开计时，单位都是毫秒：

$$
\begin{aligned}
L_{\text{写}}&=1+50+20+20+3\times1\\
&=94\ \mathrm{ms},\\
L_{\text{读}}&=1+5+1=7\ \mathrm{ms}.
\end{aligned}
$$

<form class="rag-reel" id="chain-latency" tabindex="-1" aria-labelledby="chain-latency-title">
<div class="rag-toolbar">
<strong id="chain-latency-title">Figure 4：94 ms 中有多少是传消息？</strong>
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
<figure class="diagram" id="chain-latency-full" title="全图 · 只算一条空载路径"><img src="assets/diagrams/chain-latency.svg" width="456" height="406" alt="头处理 50 毫秒，中、尾各 20，四条消息共 4；查询共 7。" /></figure>
<p><strong>只算一条空载路径</strong>写有四次单向消息，读有两次。横条仅在写的处理行按时间成比例；下行列的是读的三个步骤。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chain-latency-1" title="1 / 3　先加处理"><img src="assets/diagrams/chain-latency-1.svg" width="456" height="406" alt="处理条分成 50、20、20 三段。" /></figure>
<p><strong>先加处理</strong>头计算更新，余下两台各存一次差分。沿链相加，不能取最大数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chain-latency-2" title="2 / 3　数清四条单向消息"><img src="assets/diagrams/chain-latency-2.svg" width="456" height="406" alt="90 毫秒处理加 4 毫秒消息，得到 94。" /></figure>
<p><strong>数清四条单向消息</strong>客户端到头、头到中、中到尾、尾到客户端。反向清理 Sent 不在客户端这条等待路径上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chain-latency-3" title="3 / 3　读只有一个处理点"><img src="assets/diagrams/chain-latency-3.svg" width="456" height="406" alt="查询请求、处理、回复用时分别为 1、5、1。" /></figure>
<p><strong>读只有一个处理点</strong>查询在尾部花 5 ms，两次单向各 1 ms。不能拿 1 除以 94 ms 当作整条流水线的吞吐。</p>
</div>
</div>
</form>

图中横轴是更新百分比，展示到 50%；纵轴是总请求吞吐。三个子图分别为 2、3、10 副本。`weak` 合并了 weak-chain 与 weak-p/b，因为二者观察结果接近；它们让任意副本回答读，**不再提供本文强一致性**。

读占绝对多数时，把读摊到更多机器有收益。但更新超过约 15% 后，普通 chain 反而胜过 weak：weak 让 head 也接查询，挤占昂贵更新的处理能力；普通 chain 把读留在 tail，避免查询与 head 的更新相互拖累。不能仅凭“约束更弱”就断言每种负载都更快。

chain 相对 p/b 的优势来自 head／tail 分工。模拟没有有限带宽竞争，因此不能用该图量化大对象下 primary 单点发送带宽的实际损失；它也不是云环境的性能基准。

### 5.2 Figure 5：纵轴是每客户端吞吐，不是全集群吞吐

5000 个 volume，每个 volume 三副本，改变服务器数量；25 个客户端把操作较均匀地分散到各条链。对象通过 hash 映射到 volume，再由 dispatcher 找到对应链。master 把配置给 dispatcher；请求多一跳约 1 ms，回复则由链直接给客户端。

Figure 5 绘制 **每客户端平均吞吐**，按不同更新比例分线。服务器增加后曲线趋于平坦，还受只有 25 个并发请求的限制。不能把图上的约 120 直接称为整个系统只有每秒 120 请求，也不能把所有区间都解读为理想线性扩展。

在这个多链、均匀负载的设置里，几种复制策略的吞吐差别很小。真正利用的是把各链繁忙的 head／tail 角色散到物理服务器上；不是给一个热点对象凭空增加多个可独立读的 tail。

### 5.3 Table 1 与 Figure 6：修复可能造成角色偏斜

模拟系统有 24 台服务器、5000 个 volume、链长 3、每台保存 150 GB；恢复数据的每节点带宽上限 6.25 MB/s，重启时间 10 分钟。按该带宽整机拷贝约需 6 小时 40 分钟。检测失败假设为 10 秒。

负载由 10 个纯读客户端和 1 个纯写客户端构成；请求超 3 秒未回复，客户端开始下一轮。每次实验模拟两小时，第 30 分钟让一台或两台服务器失败。

Figure 6 的上下图分别是查询和更新吞吐，横轴是时间。图的尺度看不清故障后约 10 秒的零吞吐区间；不能据平滑曲线说“没有暂停”。去掉失败节点后，存活机器承担更多负载，还要搬数据，因此读吞吐下降。

失败机器重启后，逐渐成为恢复目标。由于新节点一律接到 tail，它可能参与的链较少、却几乎全是 tail，造成角色负载不均，恢复后查询吞吐不一定回到原始水平。

写吞吐一度反而提高：一些链临时从三副本缩成两副本，单次写工作量减少。这是**冗余降低的副作用**，不是故障带来的免费性能收益。

## 6. 放置与可用性：随机分散为什么有两面性

**论文 §5.4、§6–7，PDF 第 10–14 页，Figure 7。**

只说“多放几份副本”不够。故障之后能多快补回冗余，决定系统在低副本数状态停留多久。

| 策略 | 放置方式 | 修复并行度 | 用途 |
|---|---|---|---|
| ring | volume 的副本位于一致哈希环上的连续节点 | 受链长 t 限制 | 对照 DHT 放置 |
| rndseq | 随机放置 | 人为限制到与 ring 相近 | 分离“随机放置”与“并行修复”的效果 |
| rndpar | 随机放置 | 有足够机器和带宽时，让不同 volume 用不同源／目标并行恢复 | 缩短脆弱窗口 |

随机放置本身可能更糟：同样 t 台机器同时失败，因更多不同副本组合存在，较容易恰好覆盖某个 volume 的全部副本。Figure 7 中 rndseq 比 ring 差，正体现了这个风险。

但随机放置还允许修复工作分散到许多源和目标。如果一台失败服务器承载 M 个较小分片，就不必把所有内容从同一源搬到同一个新服务器；多个分片可并行重建。这会缩短“只剩少数副本”的时间窗口。达到足够规模后，图中 rndpar 的 MTBU 可以优于 ring。

<form class="rag-reel" id="repair-lanes" tabindex="-1" aria-labelledby="repair-lanes-title">
<div class="rag-toolbar">
<strong id="repair-lanes-title">随机摆放何时真的能缩短修复？</strong>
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
<figure class="diagram" id="repair-lanes-full" title="全图 · 把放置和可用带宽拆开"><img src="assets/diagrams/repair-lanes.svg" width="456" height="406" alt="三份串行用三格，独立并行只用一格。" /></figure>
<p><strong>把放置和可用带宽拆开</strong>假设 A、B、C 等大，各占一条路径一个时间单位。随机放置只是让独立传输有机会发生。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="repair-lanes-1" title="1 / 3　先量一个分片"><img src="assets/diagrams/repair-lanes-1.svg" width="456" height="406" alt="上方路径仅排出 A。" /></figure>
<p><strong>先量一个分片</strong>同一路径上一次只能搬一份；A 独占一个时间单位。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="repair-lanes-2" title="2 / 3　比较可排的任务"><img src="assets/diagrams/repair-lanes-2.svg" width="456" height="406" alt="上行 ABC 横排，下行三块上下并排。" /></figure>
<p><strong>比较可排的任务</strong>上行三份排队，下行则有三个独立读源与目标。只改变放置、不开放并行，仍相当于上行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="repair-lanes-3" title="3 / 3　从第一条开始量到最后一条结束"><img src="assets/diagrams/repair-lanes-3.svg" width="456" height="406" alt="上行跨度三格，下行跨度一格。" /></figure>
<p><strong>从第一条开始量到最后一条结束</strong>理想用时由 3 降到 1。若共享同一出口，就要重算瓶颈；这不是从 Figure 7 读出的三倍测量。</p>
</div>
</div>
</form>

### 6.1 Figure 7 的统计口径和建模限制

MTBU 是**任一对象出现不可用事件之间的平均时间**，不是单台服务器 MTBF，也不是每个对象平均吞吐。纵轴单位为天，采用对数刻度；横轴服务器数也按对数刻度展示。图中有 99% 置信区间，按副本数 1–4 分曲线。

论文假设单服务器故障服从指数分布，MTBF 仅 24 小时。第 14 页尾注 6 明确说，这是为了方便长时间模拟而故意选的、不现实的短 MTBF。不能拿图中的绝对天数直接预测自己的机器群。

另有整机拷贝约 4 小时、全网并行恢复任务受 40% 服务器数量限制、单次最短传输时间 10 秒等约束。因此“拆成 M 片，修复恰好缩短到 1/M”只在独立源／目标与足够带宽的理想情况下成立；现实共享磁盘和网络可能再次成为瓶颈。

第 11 页文字将 10 秒最短传输与“64 KBytes 的 GFS object”相连，单位与上下文可疑；本页不据这个数字重新推算性能，也不悄悄改成另一个原文数值。该快照提供的是模拟设定，不是已核验的 GFS 参数表。

### 6.2 论文结尾的适用范围

相关工作把方案归入 ROWAA（read one, write all available）家族，比较了弱一致文件系统、GFS、事务复制和副本放置研究。文中的比较依赖各自模型，不能变成“所有 quorum 系统一定劣于链复制”的普遍结论。

论文明确没有优雅支持网络分区两边都持续工作；原型主要面向较同质的 LAN 集群。若扩展到异构广域网，均匀随机放置不再自然合理，还需考虑网络距离、访问模式、机器可靠性以及链角色重排。

原型约 1500 行 Java 链复制库，加约 2300 行 Paxos 库；论文实验使用模拟网络上的 null service，虽也能接 Java socket，不代表实验已经测量真实存储应用的全链路表现。文献表 25 项已作为论文组成部分阅读，未另取这些外链全文。

## 7. 2021 与 2026：只补已验证的差异

**2021 `l-cr.txt` 131 行；既有 `update-2026-l-cr.txt` 357 行。对照文件保存在本讲 sources 中。**

2021 实际 URL 的讲义第一行写着 `6.824 2020 Lecture 11`；但它确由 2021 课表指向，Last-Modified 为 2021-03-29，且 2021 录像为 L11、上传于 2021-03-30。这里按来源链确认其使用位置，不把错误页首当作另一条 2020 录像的证据。

2026 快照标题为 `6.5840 2026 Lecture 13`，Last-Modified 为 2026-04-02。两年论文 PDF 的 SHA-256 都为 `1a16a4c0f4ea53979d77ccfa54d18f98874d7a4ea602e061fd2d6e32e56b60ac`：**它们是同一份 2004 年论文内容，没有新版协议可另译。**

### 7.1 新增了 primary/backup 的检查清单

2026 讲义在进入链复制之前，更详细展开 primary/backup：不能暴露可能丢失的未完成写；接班后要同步副本；分区时不能双主；要考虑整体故障后的恢复；要处理客户端重试。

例如 primary 收到 `put(x,99)` 后，尚未得到所有 backup 确认，就来了 `get(x)`，不能只因本地已经是 99 就直接暴露它；可回答旧值，或等写完成。主节点恢复时要收集进度、选择适当接班者并让其他副本追齐。前者对应本页 §4 的可见边界，后者与 §3 的历史继承形成对照。

其中“整体故障后恢复”只是检查项目，讲义没有因此给出完整全盘恢复协议。新增的 nonce／回复表和版本化 Put 说明，也不能代替具体实验 API 的错误及重试契约。

### 7.2 新增了旧角色隔离与 tail 读租约

2021 讲义笼统要求所有人服从配置或停止；录像末尾还留下旧 tail 与旧客户端同时落后于配置的问题。2026 讲义明确补充：

- 配置服务统一决定新组，不能各节点凭自己的超时接班。
- 新 head 忽略已排除旧 head 的更新。
- 旧 primary 的写只有在当前配置全部成员确认后才能回复；新配置与旧配置的继承、旧请求拒绝共同阻断旧写路径。
- tail 的只读权限由配置服务授予租约，在旧租约过期前不能指定另一个能并发回答的 tail。

**租约这一项是实际新增的说明。** 它需要正确的到期判断、时钟假设和交接规则；讲义只给设计要点，没有完整实现或证明。不能把“有配置编号”或“配置服务用 Raft”单独当作任意分区下读安全的证明，也不能把这些后续补充说成原论文已详细规定。

### 7.3 更明确讲解 Sent、修复并行度与放置风险

2026 讲义增加反向 ACK 与重传记录何时回收，补充慢副本拖住链、故障检测器过激导致反复复制数据的取舍；又详细讲解多小分片、随机组成员、并行修复、三机同时失败可能抹去某个分片，以及 §5.1–5.4 图表解读。

这些主题已在本页 §2、§4–6 按论文机制展开，不再建立另一份 Update 重复正文。2026 对扩链给出了“先复制快照、短暂冻结增量、再切换”的教学方案，并提到 fuzzy snapshot；它是实现思路补充，不能把任何不一致快照不加恢复规则就当成可交接状态。

2026 讲义还把采用者列表扩充到 EBS；本次只确认这项文字差异，没有验证这些系统现行内部实现。其三节点示意中残留“head 为 S1，却再发给 S1”等编号不连贯处，本文使用明确的 `head → successor → tail` 角色关系，不照抄混乱编号。

### 7.4 读入口的边界

2021 课表没有给这一讲列 FAQ；下面这处容易误读的说法来自讲义本身。

2021 讲义还有一段“任意副本知道何时问 tail”的说明，但没有给出版本／提交状态跟踪等完整协议；普通链复制不允许任意副本无条件回答强一致读。本文不借此补造 CRAQ 课堂，也不把 weak-chain 当成强一致实现。

## 8. 连接已有复制、协调和迁移课程

- **P3 复制：** Raft 的多数提交和链的全链传播是不同证据。比较时应同时计算配置服务的共识成本，而不是只比较一条数据消息路径。
- **P4 协调：** 配置唯一不等于旧执行者已经停止。ZooKeeper 会话、配置编号、服务权验证各有边界；课堂前半段的锁讨论见译稿，完整锁配方保留在 L9。
- **P5 迁移：** 复制一个快照和转移服务权是两件事。旧服务冻结边界、接收方恢复历史、开放服务时机，与本讲扩链可相互启发，但链复制中的 head／tail 接口不是 `Freeze/Install/Delete` 的替代实现规范。
- **事务：** 每对象线性一致的操作可以组合为线性一致对象集合；这不自动把多个操作捆成一个原子事务，也不自动提供跨对象一致快照。需要时再衔接 L13、L14，而不是在链的尾部凭空增加一个“全局提交”。

### 合上论文试算：三台改四台，会拖慢所有读吗？

<details><summary>沿 Figure 4 的消息路径复算</summary>

同一空载模型、仍由尾部回答查询，单次读还是 7 ms。写多一次 20 ms 存储与一次 1 ms 转发，变为 115 ms。图里若看到混合吞吐变化，还要看各节点排队和最多 25 条在途请求的限制；这两个空载数字本身推不出吞吐曲线。

</details>

## 引用与实际阅读范围

- Robbert van Renesse、Fred B. Schneider，[*Chain Replication for Supporting High Throughput and Availability*](http://nil.csail.mit.edu/6.824/2021/papers/cr-osdi04.pdf)，OSDI 2004。完整 PDF 14 页、提取文本 891 行已读。论文译权未确认，本文为自主精读。
- 实际页面核验：PDF 第 2 页 Figure 1；第 3 页 Figure 2；第 4 页前缀定义、不变量与尾故障公式；第 5 页 Figure 3、Sent 合并公式；第 6 页扩链公式；第 8 页 Figure 4 的三个子图；第 9 页 Figure 5、Table 1；第 10 页 Figure 6 的四个子图；第 11 页 Figure 7 的三组对数坐标与置信区间。其余页面全文经文本提取阅读，未声称逐页图片都另行查看。
- MIT 6.824 Spring 2021 [L11 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-cr.txt)；2021 课程自有文本许可见课程首页 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。2021 课表未列 L11 FAQ。
- MIT 6.5840 Spring 2026 [Chain Replication 讲义](https://pdos.csail.mit.edu/6.824/notes/l-cr.txt)及[论文入口](https://pdos.csail.mit.edu/6.824/papers/cr-osdi04.pdf)，使用既有 2026-11-08 快照，未冒充本次重新抓取。2026 讲义全文已对照；论文与本次 2021 下载逐字节相同。历史 manifest 的 Last-Modified 不同，并不意味着论文内容不同。
- 原始文件、哈希、抓取时间、实际范围及全文差异文件见 `sources/p6-lec11/manifest-fragment.json`、`review.txt`。本页图解为自主推演，未运行论文原型或课程实验。
