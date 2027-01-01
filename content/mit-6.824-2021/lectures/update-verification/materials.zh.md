---
source: Hawblitzel 等，IronFleet: Proving Practical Distributed Systems Correct，SOSP 2015，论文 §1–§10 及参考文献，PDF 1–17
license: 自主中文精读，非逐句译文；论文首页未授予公开全文中译许可，不套用 MIT 课程网站 CC 许可。
status: 全部 17 页文字和页面已读，Figure 1–14（含代码、公式与统计表）已视觉核对；参考文献条目已读但未逐篇追读；未下载运行系统源码、证明器或基准测试。
---

# IronFleet 精读：把协议、程序与进展定理接起来

计数器是 10。一个 `+1` 交给三个副本，每个副本各执行一次。**抽象服务究竟在哪一步变成 11？** 若每个执行者都推动一次抽象计数，答案就会变成 13。若只让 leader 推动，换主或执行先后不同又怎么办？

先记下自己的映射，再去看[IronRSL 的三台副本](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-batch)。论文的另一个系统 IronKV 则要解释反过来的怪事：某个键暂时在任何机器上都找不到，为什么却没有消失？

| 回到英文 PDF | 阅读时要追的量 |
|---|---|
| [第 2–4 页](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=2) · 图 1–5 | 把一份服务历史对应到哪些协议状态？ |
| [第 5–7 页](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=5) · 图 6–9 | 哪些真实 I/O 可以重排？哪些只是证明记录？ |
| [第 8–10 页](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=8) · WF1、图 10–11 | 何时推进一次？什么条件才足以说最终推进？ |
| [第 12–13 页](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=12) · 图 12–14 | 行数、验证耗时和系统延迟各自用什么分母？ |

## 1. 精化关系到底接了什么（§1–§3.5，PDF 1–6）

分布式服务需要的最终保证是：真实实现的可见行为，可以解释成一个简单服务的合法行为。高层规格不必记每个 follower 的数组，却必须表达可见结果的正确性。

论文通过三个谓词定义高层契约：

- `SpecInit`：哪些抽象状态可以作为起点；
- `SpecNext`：哪些抽象状态变化是合法的；
- `SpecRelation`：真实系统的可见事件如何与抽象状态对应。

最后一个关系不能省略。否则，证明某个内部变量遵循漂亮的状态机，却让网络回复任意字节，也无法保证服务正确。

### 1.1 锁规格与协议草图不是完整可执行锁服务

Figure 4 用持锁历史表示高层状态：历史的第 $e$ 个位置记录 epoch $e$ 的持锁节点，新增一次移交便扩展历史。对外发出的 lock 消息要与历史中该 epoch 的节点相容。

Figure 5 再加入各节点的 `held`、`epoch`，把授予和接受表达为两个状态转换谓词。这个图明确标为 **simplified**：它用来展示状态机描述方式，不是可以直接照抄的完整抗重放实现。完整正确性仍要靠转移约束、网络模型及归纳不变量共同建立。对重复旧包的反例见[课程笔记 §4](#/c/mit-6.824-2021/lec/update-verification?v=notes)。

这两个图的教学价值是显示抽象差距：高层只有一份历史；协议层则必须解释“节点目前没有持锁，但有效移交还在途中”的中间状态。

### 1.2 两个映射与一次组合

协议到规格使用 `PRef`。证明分两步：初始协议状态映射到合法初态；每个协议步映射到一段合法高层步序列。Figure 1 展示了零步、一步和多步对应，Figure 3 把它放进三层结构。

实现到协议先建立单节点映射 `HRef`：`ImplInit` 满足抽象 `HostInit`，`ImplNext` 的前后状态满足 `HostNext`。再建立整个分布式系统的 `IRef`，其中不仅包括节点状态，还包括网络消息。

因而，从实现状态 $i$ 到最终规格状态的组合应是：

$$
PRef(IRef(i)).
$$

论文 PDF 6 §3.5 先正确写出这个组合，末尾 `SpecRelation` 的一处表达却把顺序写成 `IRef(PRef(is))`。根据前文定义，两者的输入输出类型不同；这里按映射的定义理解为排版中的顺序笔误，不沿用反向组合。

### 1.3 为什么“序列化正确”属于端到端证明

协议层发送一个结构化的消息，实现层发送有限长度字节数组。要把两者接起来，必须证明：A 编码的数据由 B 解码后，仍是协议里那份消息。不能假设“双方都调用 parser”就自动成立。

实现因此记录一个仅供证明使用的 I/O journal，涵盖 Send、Receive 的参数与结果。它用于证明每次真实 UDP 操作确实对应抽象网络动作，不是要求运行时永久保存全部通信日志。

## 2. Reduction：怎样容纳真实交错（§2.3、§3.6–§3.7，PDF 3、6–7）

抽象协议步可以原子地接收消息、更新状态、发送消息。真实代码执行这些动作时，其他节点会同时运行。IronFleet 没有直接让普通的单线程程序验证器穷举所有低层交错，而是寻找**外部效果相同的重排执行**。

Figure 7 的底部是 A、B 的 receive／processing／send 交错，上部把每次事件处理整理成连续区段。重排必须保留：每台主机收到的消息及次序、发送顺序、先发送再接收的因果关系，以及本机程序次序。不能为了证明方便随意交换有依赖的动作。

试着只换一次相邻事件。先假定 A 和 B 要收的包在片段开始前都已经发出，两人各收一次，随后各发一次；没有读钟与超时。这是据[图 7（PDF 6）](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=6)缩小的自拟交错。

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

<form class="rag-reel" id="iron-reduction" tabindex="-1" aria-labelledby="iron-reduction-title">
<div class="rag-toolbar">
<strong id="iron-reduction-title">把 A 的发送向左挪一格，谁能分辨？</strong>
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
<figure class="diagram" id="iron-reduction-full" title="全图 · 找出不改变可见事件的交换"><img src="assets/diagrams/iron-reduction.svg" width="456" height="406" alt="A 收、B 收、A 发、B 发重排为 A 收、A 发、B 收、B 发。" /></figure>
<p><strong>找出不改变可见事件的交换</strong>A 的发送不依赖 B 本轮收包，B 收到的也是早先的包。重排后两次发送仍按 A、B 排列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iron-reduction-1" title="1 / 3　写出实际交错"><img src="assets/diagrams/iron-reduction-1.svg" width="456" height="406" alt="蓝紫交替的四次 I/O。" /></figure>
<p><strong>写出实际交错</strong>位置二和三分属两台机器。两次接收的内容各自已经确定，实心格表示发送。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iron-reduction-2" title="2 / 3　只交换中间两格"><img src="assets/diagrams/iron-reduction-2.svg" width="456" height="406" alt="中间两格互换，两个主机各自局部次序保持。" /></figure>
<p><strong>只交换中间两格</strong>A 的收仍先于 A 发，B 也一样；B 没有读 A 刚发的这封包，没人提前收到未来数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iron-reduction-3" title="3 / 3　圈出原子段"><img src="assets/diagrams/iron-reduction-3.svg" width="456" height="406" alt="左段 A 收发，右段 B 收发。" /></figure>
<p><strong>圈出原子段</strong>每台主机本轮动作已经相邻，两个外发消息的内容和先后与原来一样。由此可对照协议步。</p>
</div>
</div>
</form>

**反方向试错。** 如果刚好是 `A 发 m → B 收 m`，就不能为了拼整齐而把 B 收交换到左边。再假设本轮发生两次读钟，一次看到超时前、一次看到超时后，也不能假装它们天然共享一个原子瞬间。论文主动约束实现形状，才不必为任意交错寻找重排。

实现受到以下结构约束：

1. 一步中的所有接收发生在所有发送之前。
2. 一步至多有一次时间相关操作，例如读时钟、阻塞接收，或返回“无包”的非阻塞接收。
3. 所有接收置于这次时间相关操作之前，所有发送置于它之后。

时钟需要单独约束，因为读时钟即使没有发消息，也在观察一个共同的时间现实；随意重排会改变时间相关分支。

Figure 8 的顶层循环在每轮检查实现不变量、I/O journal 的增量，以及 `ReductionObligation`。**检查实现满足这些约束是机器完成的；证明这些约束足以支持上述重排，在本论文中仍是非机器化论证。** §8 明确把机械验证 reduction 论证列为未来工作。

这套方法也不是任意本地多线程程序的证明方案。节点内使用单线程命令式实现，分布式并发通过协议层及 reduction 处理。直接加入共享内存线程、把收发混在任意回调里，都需要重新满足方法的条件。

## 3. 活性证明的可复用结构（§4，PDF 7–9）

安全精化约束“每步能做什么”，活性约束“整个无限执行最终会做什么”。论文把无限执行编码成从步数到状态的映射，并在 Dafny 中嵌入 TLA。

### 3.1 把无限未来藏在可复用引理后面

用 $\Box P$ 表示从现在起始终满足 $P$，用 $\Diamond Q$ 表示某个未来步满足 $Q$。Figure 9 的锁活性要求可以理解为：每个节点都会反复成为持有者，而非只在整个运行中得到一次锁。

简单的逻辑推导为：

$$
(\Diamond Q)\land(\Box P)\Rightarrow\Diamond(P\land Q).
$$

因为 $Q$ 成立的那个未来步也必须满足 $P$。但交给 SMT 时，时序符号会展开成对未来步数的量词；多层量词交替容易把搜索空间放大。作者把时序公式默认隐藏，只在需要时展开定义，通过 triggers 引导求解器在相同候选步上实例化相关公式。

论文据此建立并验证了 40 条 TLA 规则。这里“40 条”是作者库的成果，不是当前页面执行工具所得的结果。

### 3.2 Always-enabled 并不等于每轮一定完成工作

“把锁交出去”在不持锁时无法执行。作者改成“若持锁则交出，否则不变”，使这个动作在任何状态下都可调用，再让调度器反复调用每类动作。

若轮转调度器有 $n$ 类动作，且主循环以频率 $F$ 执行，则论文的调度引理给出每类动作频率 $F/n$。公平调度的责任主要放在协议层，而不是给每个低层函数另写一套无限执行证明。

论文指出，这种公平性表达不同于 Lamport 通常使用的 enabled 条件，会涉及 machine closure：安全条件和公平条件不应互相矛盾到无法实现。作者以确实存在满足这些条件的实现来排除此类不可实现性，不能把“总可调用”误解成允许违反动作的安全条件。

### 3.3 WF1 把“最终完成”拆成推进链

若要证明 $C_i$ 最终导致 $C_{i+1}$，论文使用的 WF1 变体要求：

1. $C_i$ 已成立而 $C_{i+1}$ 尚未成立时，其他合法转换不能让 $C_i$ 消失。
2. 指定动作 Action 在 $C_i$ 成立时执行，会使 $C_{i+1}$ 成立。
3. Action 无限次出现。

前两条可以用相邻状态的不变量证明，第三条由调度公平性提供。然后把多个这样的结论串成“收到请求 → 产生怀疑 → 发送怀疑 → 新视图开始”等推进链。

给 [§4.4（PDF 8）](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=8) 的符号指定一个很小的对象。只有一个待发位，已装入请求 r。起点是“r 仍待发”，终点是“历史中已经发送过 r”。规定发送动作只要看见 r 就发出它，否则什么也不做。暂时不讨论交付。

<form class="rag-reel" id="iron-wf1" tabindex="-1" aria-labelledby="iron-wf1-title">
<div class="rag-toolbar">
<strong id="iron-wf1-title">为什么反复调度“发一个包”还不够？</strong>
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
<figure class="diagram" id="iron-wf1-full" title="全图 · 三条前提合起来，才推出最终发送"><img src="assets/diagrams/iron-wf1.svg" width="456" height="406" alt="t0 等待至 t3，动作从 t3 到 t4 发送请求，调度继续。" /></figure>
<p><strong>三条前提合起来，才推出最终发送</strong>等待不会无故失效；轮到该动作必能发送 r；该动作不断获得机会。结论只到已发，不到对端已收。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iron-wf1-1" title="1 / 4　指明对象"><img src="assets/diagrams/iron-wf1-1.svg" width="456" height="406" alt="开始时只有待发送请求 r。" /></figure>
<p><strong>指明对象</strong>固定一个请求 r，不是某个包。若换成另一个请求，也必须重新满足前提。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iron-wf1-2" title="2 / 4　守住起点"><img src="assets/diagrams/iron-wf1-2.svg" width="456" height="406" alt="一条连续蓝线表示 r 从 t0 至 t3 保持待发。" /></figure>
<p><strong>守住起点</strong>在 r 发出前，收包、超时等其他动作都不能私自清空这个待发位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iron-wf1-3" title="3 / 4　找到必能推进的动作"><img src="assets/diagrams/iron-wf1-3.svg" width="456" height="406" alt="从待发到已发出现一条绿色转移。" /></figure>
<p><strong>找到必能推进的动作</strong>当发送动作在 t3 得到机会，r 仍在，于是 t4 中历史已经记下发送。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="iron-wf1-4" title="4 / 4　说明机会不会永远缺席"><img src="assets/diagrams/iron-wf1-4.svg" width="456" height="406" alt="调度标记继续向右延伸，终点只声明已发送。" /></figure>
<p><strong>说明机会不会永远缺席</strong>图只画有限前缀。无限次调度来自公平性证明，不是看见四个点推出来的。</p>
</div>
</div>
</form>

把单个待发位换成多项队列，若动作总能挑另一个包，前提 2 就不再成立。要证明 r 也最终发出，可以要求队列先入先出、r 前方最初只有有限个元素、后来者不能插队，再按前方剩余个数分段证明。若 r 前有 2 个包，依次需要 `2 → 1 → 0 → 发出 r` 三次有效发送，而非笼统地说“调度公平”。

有界时间版本再要求动作具有最小执行频率；延迟有界版本允许直到时间 $t$ 后动作才真正推进。例如批处理定时器要等一段时间才发送不满批次。

还有一种不能仅靠串链解决的情况：需要同一时刻收齐一组条件。论文用的规则是，有限集合里每个条件若最终永久成立，就存在一个时间点，之后它们同时永久成立。仅有“每个条件各自某一刻成立过”不够。

## 4. IronRSL 验证了什么（§5.1，PDF 9–10）

IronRSL 是基于 **MultiPaxos** 的复制状态机库，不是经过验证的 Raft。高层目标是线性一致的确定性应用服务：可见输出相当于在单节点上顺序执行应用。

### 4.1 共识决定只应推进一次抽象应用

协议层每个节点有 proposer、acceptor、learner、executor 四部分。关键 agreement 不变量为：不同 learner 不会为同一槽位决定不同请求批次。

Figure 10 展示提议批次的简化谓词：没有足够 1b 消息时不推进；达到 quorum 后，如果该槽已有旧投票信息，应使用最高 ballot 对应的批次。多数相交负责将新提议与过去可能已经决定的批次联系起来。

但 agreement 仍不是整个应用的精化证明。同一批请求会被多个副本分别执行，抽象单机却只能执行一次。作者选择在**多数已投票决定下一批次**时推进抽象状态，而不是在每个 executor 执行时都推进。各副本随后执行，只是在实现同一个抽象结果。

这与 RSM 学习中的关键区分一致：副本应用次数、全局逻辑操作次数、客户端收到回复次数不是同一个计数。

<form class="rag-reel" id="iron-batch" tabindex="-1" aria-labelledby="iron-batch-title">
<div class="rag-toolbar">
<strong id="iron-batch-title">三个 executor 各加一次，抽象计数为什么不变成 13？</strong>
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
<figure class="diagram" id="iron-batch-full" title="全图 · 只在下一批被决定时推进一次"><img src="assets/diagrams/iron-batch.svg" width="456" height="406" alt="三副本从 10 追到 11，抽象计数在 A、B 成多数时只推进一次。" /></figure>
<p><strong>只在下一批被决定时推进一次</strong>简化成一个没有前缀缺口的槽。多数投票首次确定这批操作时，抽象计数已推进；本地执行只是追上它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iron-batch-1" title="1 / 4　只有 A 投票"><img src="assets/diagrams/iron-batch-1.svg" width="456" height="406" alt="A 投一票，三个本地值与抽象值均为 10。" /></figure>
<p><strong>只有 A 投票</strong>三台机器都还没有执行。单独一票不能使下一批成为决定，抽象计数仍为 10。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iron-batch-2" title="2 / 4　B 给同一批第二票"><img src="assets/diagrams/iron-batch-2.svg" width="456" height="406" alt="圈住 A、B 投票，抽象计数变 11。" /></figure>
<p><strong>B 给同一批第二票</strong>A、B 形成多数且前缀已经齐备。抽象服务前进到 11，三个本地计数仍可为 10。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iron-batch-3" title="3 / 4　A 先执行"><img src="assets/diagrams/iron-batch-3.svg" width="456" height="406" alt="只有 A 的本地值追到 11，抽象计数没有变化。" /></figure>
<p><strong>A 先执行</strong>A 执行后本地也是 11。若此处再推进抽象值，就会重复计算同一批。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="iron-batch-4" title="4 / 4　B、C 随后追上"><img src="assets/diagrams/iron-batch-4.svg" width="456" height="406" alt="三台本地全部变为 11，抽象计数仍为 11。" /></figure>
<p><strong>B、C 随后追上</strong>让 C 也投给同一批，三台都执行完。本地各加一次，抽象服务只加一次。</p>
</div>
</div>
</form>

在[图 10 附近（PDF 9）](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=9)，分清两处用到的多数。第一处是提议者看到了足够多的 **1b 历史回应**，这只决定它可以提议哪一批；第二处是同一批得到足够的**接受票**，才有这里的抽象推进。若槽位前还有洞，不能只见某个更晚批次的票就越过前缀。对照[Lamport 的空洞示例](#/c/mit-6.824-2021/lec/update-paxos?v=materials&section=paxos-holes)。

### 4.2 不只是极简共识核心

作者覆盖了批处理、日志截断、动态 view-change 超时、断网落后节点的状态传输和 reply cache。它们带来各自的实现证明义务：

- 协议只描述“第 n 大的数”，代码必须提供实际求解算法并证明等价；这类计算用于确定日志截断点。
- 要把日志编码进 UDP，须维护长度等具体状态不变量，不能用抽象的无限序列规避包大小。
- 优化可以增加辅助字段，但要证明字段与完整信息保持一致。论文以 `maxOpn` 帮助避免每次扫描所有 1b 投票；快速路径之所以合法，来自额外不变量，而非“通常没有旧投票”的经验。

### 4.3 活性结论附带五组条件

目标是：客户端反复向所有副本发送请求，最终获得回复。存在一个可用 quorum $Q$，以及可能不为实现所知的 $F,\Delta,B,E$，满足：

| 条件 | 精确作用 |
|---|---|
| Q 中调度器最终至少以频率 F 运行，且不耗尽内存 | 本地工作有执行机会 |
| Q 内以及 Q 与该客户端之间的消息最终在 Δ 内送达 | 不是只有副本彼此同步，客户端路径也必须可用 |
| 输入包速率最终受限 | 每 $10B/F+1$ 时间单位内至多 B 个包，避免接收队列永远积压 |
| Q 中每次读钟与真实时间之差至多 E | 支持超时及有界推进分析 |
| Q 中副本不因防溢出上限而停止推进 | 定长整数的安全处理不能永久阻断进展 |

证明先建立各动作公平调度和队列最终可及时处理，再证明：若请求一直没执行，则最终能找到足够长的无争议 leader 时段；最后证明足够长的时段内会完成请求与回复，排除永远不完成。

这不是在任意异步网络下绕过共识不可能性，也不是证明“任何现实输入负载都可用”。资源与速率假设是定理的一部分。

**把速率条件代一次数。** 自取同一时间单位下 $F=100$、$B=20$。窗口是 $10\times20/100+1=3$ 个时间单位。最终进入稳定阶段后，每个相关副本在这样的窗口内不得收到超过 20 个包。若某个窗口挤来 21 个包，不能只拿一分钟平均速率低来替它辩护；若这种超额永远反复发生，就找不到所需的最终稳定区间。偶尔早期的一次突发则不能据此否定最终条件。这个数值例只检查一项前提，不能由此推算端到端时延。

## 5. IronKV：把所有权算上在途数据（§5.2，PDF 10）

IronKV 用分布式分片提高吞吐，而非像 IronRSL 那样通过复制提高容错。它不是把上一节的复制库简单套一层得到的同一系统。

Figure 11 的高层状态是一张键值表。Get 不改变表，Set 写入值；`ValueAbsent` 还允许表达删除。它没有实验 versioned Put 的版本条件，不能作为该实验 API 的替代规格。

先按[图 11（PDF 10）](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=10)手算四个转换。初始表为空，`Set(4,甲)` 后只有键 4；`Get(4)` 给出“存在且值为甲”，表不变。`Set(4,ValueAbsent)` 移除该项；再 `Get(4)` 才返回缺失。迁移若不伴随这些业务更新，就不应在抽象层表现为一次删除再创建。

### 5.1 迁移中“没有节点持有”为什么还可能合法

协议中每个节点有部分数据与 delegation map，说明各键应由谁负责。初始由指定节点负责全部键；管理员可以把连续键区间委派给另一节点。

移交时源节点发出键值数据并改变委派信息。若只在当前节点表中寻找数据，移交在途时就像数据消失了。正确抽象必须把在途消息中的数据及授权一起考虑。

核心不变量是：每个键的有效所有权由**唯一节点或有效在途消息**承载。物理网络可能有重复包，因此还要有可靠传输组件的去重语义，不能让重复委派重复生效。

<form class="rag-reel" id="iron-delegation" tabindex="-1" aria-labelledby="iron-delegation-title">
<div class="rag-toolbar">
<strong id="iron-delegation-title">若 A 已交出、B 还没收到，键 4 到哪儿去了？</strong>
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
<figure class="diagram" id="iron-delegation-full" title="全图 · 把在途阶段也算入映射"><img src="assets/diagrams/iron-delegation.svg" width="456" height="406" alt="三个键从 A 经过有效在途消息交给 B，重复传输不重复交付。" /></figure>
<p><strong>把在途阶段也算入映射</strong>用八个键代替无限键空间。移交键 3、4、5 后，A 仍管 0、1、2、6、7。序号 21 的重复包不是一份新授权。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iron-delegation-1" title="1 / 4　让 A 持有全部键"><img src="assets/diagrams/iron-delegation-1.svg" width="456" height="406" alt="键 0 至 7 都标为 A 的蓝色。" /></figure>
<p><strong>让 A 持有全部键</strong>这里自行采用左闭右开区间，半开端点的约定只用于这个算例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iron-delegation-2" title="2 / 4　发送一个范围"><img src="assets/diagrams/iron-delegation-2.svg" width="456" height="406" alt="键 3、4、5 变成橙色，序号 21 从 A 发往 B。" /></figure>
<p><strong>发送一个范围</strong>区间长度是 6 减 3，共三个键。此刻五键属于 A，三个键由尚未消费的委派承载。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iron-delegation-3" title="3 / 4　交付后丢确认"><img src="assets/diagrams/iron-delegation-3.svg" width="456" height="406" alt="中间三个键变成 B 的紫色，返回确认丢失。" /></figure>
<p><strong>交付后丢确认</strong>B 已取得三个键。A 未获确认仍要保留重发依据，但不能因此又认领它们。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="iron-delegation-4" title="4 / 4　重传同一序号"><img src="assets/diagrams/iron-delegation-4.svg" width="456" height="406" alt="重复的序号 21 被识别，所有权仍是五加三。" /></figure>
<p><strong>重传同一序号</strong>重传不能导致第二次逻辑交付。特别是 B 此后已更新过键 4 时，旧数据不可再覆盖它。</p>
</div>
</div>
</form>

换个角度看：若只投影节点表，在途瞬间只剩 5 个键；若把发送端为重试留的副本和接收端的数据无条件相加，确认丢失时又可能数出 `5 + 3 + 3 = 11`。正确映射数的是**逻辑所有权**，两个时刻都应解释出 8 个键。

### 5.2 可靠传输既影响活性，也支撑状态不丢失

协议采用序号、确认、未确认消息集合与周期性重传。丢回复不会使发送者立刻忘记尚未确认的移交。

在公平网络——无限次重发的包最终会被送达——以及主循环持续执行条件下，论文证明提交给可靠传输组件的消息最终到达；并证明其 exactly-once delivery 语义用于建立协议精化。

这里的 exactly-once 是**该传输组件的逻辑交付**，不是“所有任意客户端调用在崩溃恢复后恰好执行一次”。本文没有验证客户端库或 crash recovery，也没有把 IronKV 的局部进展定理写成整个服务对所有请求的无条件活性。

### 5.3 无限 map 如何变成可执行路由表

抽象协议可以为每一个可能的键保存 delegation map 项。具体实现改用紧凑的键区间列表及各区间负责人。必须维护区间排序等不变量，并证明对任意键的查找结果与抽象 map 一致。

这显示实现精化并非只检查语法：一种性能数据结构改变了表示，但不能改变边界键的所有权。区间端点上的错误也在证明范围内。

论文摘要与 §5 导语称 IronKV 为 lease-based，但本篇 §5.2 实质展开的是委派、可靠传输与区间表示，没有给出可独立复原的租约时钟协议。本精读据实际正文解释，不从这个标签补造租约期限或过期恢复算法。

## 6. 证明工程为何仍要精心设计（§3.3、§5.3、§6，PDF 5、10–12）

### 6.1 不变量量词隐藏

“每个回复都有对应请求”写成公式会同时出现全称与存在量词。Figure 6 改为一个引理：输入一个具体回复，输出匹配请求的见证。证明考察回复是刚生成，还是早已存在；前者用最后一步规则，后者向前递归归纳。

这样调用者拿到的不只是“某个请求存在”，还有具体请求可继续使用。它降低的是工具同时探索无关量词实例的成本，不是削弱要证明的性质。Figure 6 为方法展示用简化代码；本文未将其作为独立程序编译。

### 6.2 历史变量比可变当前状态更稳定

网络模型保存所有曾发送的消息，集合只增不减，以容纳任意迟到与重复。关于这个集合的性质一旦成立，往往比关于不断变化的节点字段更容易归纳。

这份集合是 ghost state：为证明而记录的历史，不要求实际系统保留无限消息。可以用它表达“某个确认必然由先前合法动作产生”，同时允许运行实现截断旧日志。

### 6.3 可复用库与两阶段实现

作者建立的三组库分别解决：

- **表示精化：** 序列、map 的查找、添加、删除与抽象操作一致；例如键映射的单射性防止两个具体键挤成一个抽象键。
- **编码解析：** 由高层消息 grammar 连接通用结构与字节数组，复用堆操作证明。
- **集合性质：** 大小、单射、quorum 交集等通用事实。

实现时先用不可变值类型完成协议精化，再把热点替换为可变堆结构。这样性能优化只需解决一段较窄的表示问题，不必同时重做协议并发推理。代价是需要能容纳这两种风格的语言与库。

### 6.4 自动化的边界

线性算术与许多分支枚举能够自动完成。作者甚至只用前后条件就让 Dafny 检查 IronRSL 的十类动作都满足 reduction 结构约束；这不意味着完整 reduction 定理也已自动验证。

难点在于搜索空间：`HostNext` 展开后可能牵出整个协议，递归定义与交替量词会使求解器超时。`opaque/reveal` 让定义只在需要时展开，`fuel` 控制递归展开深度，triggers 控制量词实例化。程序员既要设计证明，也要设计求解器能有效找到证明的表达方式。

## 7. 证据与代价：怎样读 Figure 12–14（§7，PDF 12–13）

### 7.1 证明工作量不是可执行代码行数

Figure 12 按规格、实现、证明三列计数。高层 IronRSL 规格为 85 行，IronKV 为 34 行；全表合计 1,400 行规格、5,114 行实现、39,253 行证明，串行验证总时长为 395 分钟。

论文所说实现层证明／可执行代码约 **3.6:1**，是实现层的统计口径，不能用全部 39,253 行证明除以 5,114 行实现后说论文算错，也不能把协议证明从总投入中抹去。整体方法与两个系统开发约花费 **3.7 人年**。

用[原表（PDF 12）](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf#page=12)下面三行复算。先别取总计行：公共库、IronRSL、IronKV 的实现分别是 833、2,941、1,340 行，合计 5,114。相邻一列才是本题要加的证明行数。

<form class="rag-reel" id="iron-proof-lines" tabindex="-1" aria-labelledby="iron-proof-lines-title">
<div class="rag-toolbar">
<strong id="iron-proof-lines-title">同一份表，为什么会算出 3.6 和 7.7 两个比值？</strong>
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
<figure class="diagram" id="iron-proof-lines-full" title="全图 · 分母相同，分子不同"><img src="assets/diagrams/iron-proof-lines.svg" width="456" height="406" alt="实现部分证明 18162 行，全表证明 39253 行，除以相同的 5114 行实现。" /></figure>
<p><strong>分母相同，分子不同</strong>前三条是实现部分的证明，第四条把其他部分合并展示。横条以行数为同一比例，图中比值保留两位小数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iron-proof-lines-1" title="1 / 4　从公共库开始"><img src="assets/diagrams/iron-proof-lines-1.svg" width="456" height="406" alt="蓝条第一行 7690。" /></figure>
<p><strong>从公共库开始</strong>公共库有 833 行实现和 7690 行证明。横条只画证明列，不把规格列混进来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iron-proof-lines-2" title="2 / 4　加上 IronRSL"><img src="assets/diagrams/iron-proof-lines-2.svg" width="456" height="406" alt="蓝条两行累计 15225。" /></figure>
<p><strong>加上 IronRSL</strong>加上实现部分 IronRSL 的 7535 行证明。别把上半张表里协议和活性行一并加进来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iron-proof-lines-3" title="3 / 4　再加 IronKV"><img src="assets/diagrams/iron-proof-lines-3.svg" width="456" height="406" alt="三条蓝条累计 18162。" /></figure>
<p><strong>再加 IronKV</strong>三行证明共 18162。除以实现总数 5114，得到约 3.55，直接保留一位小数约为 3.6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="iron-proof-lines-4" title="4 / 4　最后才看总开销"><img src="assets/diagrams/iron-proof-lines-4.svg" width="456" height="406" alt="加入紫条 21091，累计为 39253。" /></figure>
<p><strong>最后才看总开销</strong>其他证明还有 21091 行。全部 39253 行除以 5114 约为 7.68，这是另一个问题。</p>
</div>
</div>
</form>

时间也能按同样办法核对。实现三行是 `13 + 152 + 42 = 207` 分钟；整表 395 分钟，差额 188 分钟来自上半部分。时间单位是串行验证分钟，不能拿这个差值当吞吐开销，更不是开发者坐在 IDE 前每次要等的时间。

作者报告局部 IDE 反馈通常 1–10 秒；利用依赖分析把文件分发到云虚拟机并行验证，集成等待约 6–8 分钟。这些数字描述当年的工具链与环境，不是当前机器或当前 Dafny 版本的预测。

### 7.2 性能图证明可用性，不证明与基线等速

Figure 13 的横轴是吞吐量，纵轴是对数刻度的延迟，比较 IronRSL／基线的批处理与非批处理路径。基线是 EPaxos 代码库里的 Go MultiPaxos，不是 EPaxos 协议本身。三副本各运行在独立机器上，网络 1 Gbps，应用为递增计数器，客户端 1–256 个线程。论文报告 IronRSL 峰值吞吐与基线相差不超过 2.4 倍。

Figure 14 比较 IronKV 与 Redis 的 Get／Set，在 128B、1KB、8KB value 大小时的峰值吞吐。IronKV 实验用两台机器、10 Gbps 网络、预装 1,000 个键；Redis 客户端写缓冲关闭。图中是两组不同操作与不同 payload，不能把一根柱子解释成“所有工作负载都同样快”。两图均取三次试验平均。

两组实验的机器为 Xeon L5630 2.13 GHz、12 GB RAM；作者指出瓶颈是 CPU。证明代码不在运行时执行，但可验证的数据结构选择、C# 运行时以及“每个优化都须证明”的开发预算，仍可能影响性能。

作者报告系统首次运行便成功工作时，明确排除了未验证的 C# 客户端等组件。这是作者经验陈述，不是本专题重新运行的结果，也不表示整个软件栈没有 bug。

## 8. 结论的适用边界（§2.5、§8–§10，PDF 3、13–14）

### 8.1 已证明与仍需信任的内容

高层规格、顶层定理陈述、事件循环和 UDP／原生接口需要审阅；验证链及编译运行环境也属于信任边界。论文依赖 Dafny、其自动推理基础、.NET 编译器与运行时、Windows 和硬件。先前 Ironclad 的可验证汇编路线被列作可能减少依赖的办法，不是说本篇已替换掉这些依赖。

网络可以丢包、乱序、重复、任意延迟，但不篡改包，包头地址可信。不能将其推广成抗恶意节点、认证协议或 Byzantine fault tolerance 的证明。

### 8.2 没有覆盖的系统功能

- 本地多线程并发不在该实现模型内。
- IronRSL 没有已验证的成员重配置。
- 没有崩溃后保留磁盘、清空内存的恢复证明。
- 客户端库不在已验证范围内；使用已验证服务的更大应用也不会自动获得证明。
- reduction 的充分性仍是纸面论证。
- 主循环有界运行时间、不耗尽内存及合理条件下不触发防溢出停机，仍包含假设／未来工作。

因此，状态传输、日志截断等实用功能确实扩大了验证范围，但不能把“practical”理解为生产系统常见功能全部覆盖。

### 8.3 与其他验证路线的关系

§9 从三个方向比较：手写或机器检查的协议证明；有限状态模型检查；实际系统实现验证。本文强调把协议和真实字节级实现连起来，并证明特定活性性质。

模型检查能够完整验证一个明确的有限模型；但有限参数实例检查通过，不自动证明任意节点数、任意队列长度的系统。这里应保留这个适用范围，不能把论文对扩展性的批评读成“模型检查从来不能构成证明”。

对 Verdi、EventML、seL4 等的对照均是 **2015 年论文所述版本**。Verdi 的 verified transformers 提供更明确的组合路线；作者当时比较的是所支持功能与活性证明的边界，不代表这些项目在 2026 年的最新能力。本页未追读其后续版本。

论文的核心结论是可行性：通过精心选择中间抽象，将分布式并发证明与单机实现证明连接起来，能处理不止玩具协议。工程收益与代价必须一起读：规格更小便于审阅，证明工作却仍很大；安全性覆盖很强，活性和现实执行仍依赖明确前提。

## 9. 合上论文，重新划定证明范围

<details>
<summary>把一次主机处理改成“发出请求，再等回复，最后读钟”。原来的归约证明还能直接用吗？</summary>

不能。接收出现在发送之后；若等回复是阻塞接收，再读钟还涉及两次时间相关操作。需要重新划分处理步或重新证明适用条件。[回到两格交换](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-reduction)。

</details>

<details>
<summary>三个副本各执行两个加一，是否应该把初值 10 变成 16？</summary>

若同一个批次含两个不同的加一请求，抽象计数应为 12。两个请求是业务上的两次，各自被三个副本执行并不再乘三。[比较抽象计数与本地计数](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-batch)。

</details>

<details>
<summary>若窗口为 [3,6)，实现把键 6 也转给 B，会破坏哪条证明？</summary>

区间查找不再与抽象委派表相同。即使键总数仍为 8、也没有重复所有者，仅靠数目仍察觉不到这个边界错误。

</details>

<details>
<summary>一次确认丢失就能反驳 IronKV 的进展定理吗？</summary>

不能。要区分物理包、逻辑交付和对外服务调用。公平重发的性质不要求每份包都成功，也不等于客户端重启后每个请求都恰好执行一次。

</details>

## 引用与来源

- Chris Hawblitzel、Jon Howell、Manos Kapritsos、Jacob R. Lorch、Bryan Parno、Michael L. Roberts、Srinath Setty、Brian Zill，Microsoft Research，*IronFleet: Proving Practical Distributed Systems Correct*，SOSP ’15，2015-10-04 至 10-07，[DOI 10.1145/2815400.2815428](https://doi.org/10.1145/2815400.2815428)。指定[课程 PDF](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf)共 17 页；本文页码均为 PDF 顺序页码，无附录。
- 阅读范围：Abstract、§1–§10、Acknowledgments、References [1]–[72] 全部；图 1–14、全部代码和公式按渲染页面核对。参考文献仅阅读本文条目，未独立追读 72 篇文献；没有读取运行论文完整代码库。本页是自主组织的技术精读，基本概念与 Raft／RSM 反例见[课程笔记](#/c/mit-6.824-2021/lec/update-verification?v=notes)。
- 复用快照 `sources/update-2026-ironfleet.pdf`，原抓取时间 `2026-11-08T12:48:19.488718+00:00`，Last-Modified `Mon, 09 Feb 2026 18:50:56 GMT`；内部会议年份仍是 2015，服务器时间不等于论文出版或修订年份。SHA-256 已独立核验，记录位于 `sources/p8-verification/manifest-fragment.json`。
- PDF 1 首页许可允许附署名的个人／课堂复制，并明确另行公开再发布等需取得许可；未确认公开全文翻译授权，故不刊登整篇译文或原论文图像。MIT [2026 首页](https://pdos.csail.mit.edu/6.824/index.html)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)是课程自有材料证据，不是这篇论文的许可。
