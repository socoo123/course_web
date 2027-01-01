---
source: James C. Corbett 等，Spanner: Google’s Globally-Distributed Database，OSDI 2012；MIT 6.824 Spring 2021 指定论文及 Spanner FAQ
license: 未确认论文全文翻译授权；本文为自主中文精读与分析，不是逐段全文译文，也不转载论文页面。课程自有讲义／FAQ 的课程首页许可为 CC BY 3.0 US。
status: 以 OSDI 2012 论文 1–14 页（含附录 A）、2021 讲义与 FAQ 为准，不推断当前云服务实现。数轴和协议图均为改绘；演算与原论文测量分列。
---

# Spanner 论文精读：一行数据没变，副本怎样证明它没变？

一个冷门分片最后一次写在 100。现在要读 120，它再也没有收到业务写。一直等下去，还是直接交出旧值？先把这个问题留在页边：读到 §5.3 时，试着只加一条**关于下一次写的承诺**，不添加一笔假交易。

阅读时分别圈出三种对象：§2 搬迁的是哪些数据，§4 提交戳约束的是哪些操作，附录 A 中谁有资格替整个组许诺未来。它们的边界并不相同。

## 1. 系统的边界：一个数据库，不只是多个复制 KV

**论文 §1–2.1，PDF 第 1–3 页；Figure 1、2。**

Spanner 把两个传统上分别讨论的问题结合起来：数据库提供的表、查询、事务，与分布式存储提供的分片、复制、故障恢复和地域放置。应用希望表达“这些修改属于同一笔业务”，而不是自行维护一套跨机器的补偿逻辑。

论文中的 F1 广告后端是直接推动力：旧系统手工切分 MySQL 数据，跨分片操作和重新分片都很昂贵。Spanner 宁愿让应用在真正遇到性能瓶颈时优化事务使用，也不愿从接口上取消一般事务，把协调责任永久转嫁给应用。

从 Figure 1 读系统组织时，要分清管理边界和复制边界：

| 层次／角色 | 作用 | 容易误读之处 |
|---|---|---|
| universe | 一套 Spanner 部署 | 不是一个全局 Paxos 组 |
| zone | 管理部署和隔离单位 | 一个数据中心可以有多个 zone |
| zonemaster | 给 spanserver 分配数据 | 不是每笔事务的 TC |
| location proxy | 帮客户端定位数据服务器 | 定位服务不等于数据读写的复制层 |
| spanserver | 承载多个 tablet 和对应状态机 | 一台服务器可以参与很多组 |
| placement driver | 按放置约束和负载迁移数据 | 论文说它和 universe master 当时是 singleton；不能推导所有数据操作都由它们串行处理 |

Figure 2 中，每份 tablet 下方是 Colossus 分布式文件系统，上方有 Paxos。tablet 提供的基本映射是：

$$
(\mathrm{key},\mathrm{timestamp})\longrightarrow \mathrm{value}.
$$

键和值是字符串，时间戳是 64 位整数，由 Spanner 管理，不能由应用随意指定。每个 tablet 上有一个 Paxos 状态机；同组副本分布在不同数据中心。leader 上额外有锁表与事务管理器。论文明确说该实现当时会把 Paxos 写分别记到 tablet 日志和 Paxos 日志，存在重复写日志的工程折衷。

单组事务可以利用锁表和 Paxos 完成，不必跑跨组 2PC。跨组事务才由各组 leader 协调，并选其中一个参与组作为 coordinator。把“分片”当作一个参与实体是课堂简化，实际一台 spanserver、一个 tablet、一个 directory 并非同义词。

## 2. directory、局部性与数据迁移

**论文 §2.2–2.3，PDF 第 3–5 页；Figure 3、4。**

directory 是共享键前缀的一组连续键，名称有历史原因，可以把它理解为数据桶。它帮助应用表达局部性：经常一起访问的数据尽量放在一起，可以减少跨组事务。

Figure 3 表达的是 directory 从一个 Paxos 组迁移到另一个组。一个 tablet 可以容纳多个 directory，因此不一定代表整个键空间里一个连续大区间。directory 太大时还能拆成 fragment；严格说，movedir 最终搬的是 fragment。

**movedir 的关键取舍**是避免把大规模复制过程包在一笔长事务里：

1. 登记开始迁移，在后台搬走大部分数据。
2. 数据复制期间继续允许客户端访问。
3. 剩余少量数据和两组元数据的切换用事务原子完成。

这告诉我们“后台复制”与“服务位置原子切换”不是同一个阶段。论文没有在此提供完整迁移状态机，不应据此编造 Freeze/Install/Delete 的实现，也不能把它直接当作 2026 Lab 5 的接口规定。

2012 实现当时**不支持直接在 Paxos 内修改组配置**，而通过 movedir 达到增减副本的效果。它是一个历史实现选择，不是“数据迁移在理论上等于共识成员变更”。

地域放置也分工明确：管理员提供副本数量、类型和地理位置等命名选项，应用在数据库或 directory 上选择。应用可以让不同用户的数据有不同地域、副本数约束，而不必自己运行复制协议。

Figure 4 的 Users／Albums 示例进一步说明数据模型：主键决定行名，子表通过 `INTERLEAVE IN PARENT` 与父行共同按键排序。一个用户的行及相册行形成局部性单元，`ON DELETE CASCADE` 表达父项删除时的子项关系。它不是把整张 Users 表放进一个目录，也不是说所有关系表默认自动共置。

## 3. TrueTime 的契约和实现假设

**论文 §3，PDF 第 5–6 页；Table 1。**

Table 1 的三个接口都要回到同一条包含关系：对于一次调用事件 $e$，若返回区间 $[E,L]$，则

$$
E\le t_{abs}(e)\le L.
$$

`TT.after(t)` 表示能确定 t 已过去；`TT.before(t)` 表示能确定 t 尚未来临。两者是围绕 `TT.now()` 的便利接口，而不是读取另一套时钟。

论文把瞬时误差界定义成 $\epsilon=(L-E)/2$，平均误差界记为 $\bar\epsilon$。因此“区间宽度究竟是 ε 还是 2ε”并无文献歧义：宽度是 2ε。这一点已经核对第 5 页实际页面。

### 3.1 为什么需要不同类型的时间源

大多数 time master 使用 GPS，少数 Armageddon master 使用原子钟。两种参考源组合起来，是为了减少共同失效风险：GPS 可能受天线、接收机、无线干扰、系统故障、错误闰秒处理或欺骗影响；原子钟也可能故障或长期漂移，但故障模式不同。

普通机器上的守护进程向多个近处和远处的 master 取样，使用 Marzullo 算法的变体识别异常时间源，并依据保守漂移界增大误差区间。master 之间也互相比较，明显异常者退出；本地时钟频率偏离规格允许范围的机器同样会被移除。

这些是**保证区间确实包含真实时间的工程前提**。若仅仅把一个很窄但错误的区间返回给上层，等待算法并不能自我修复这个错误。

### 3.2 数量级要区分时间源、守护进程与采样时刻

第 5–6 页描述当时生产设置：每 30 秒轮询一次，采用 200 微秒／秒的保守漂移率。两次校时间隔内会累计约 6 ms 的不确定性，再加约 1 ms 的通信部分，使 ε 呈约 1–7 ms 的锯齿变化，平均约 4 ms。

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

<form class="rag-reel" id="epsilon-drift" tabindex="-1" aria-labelledby="epsilon-drift-title">
<div class="rag-toolbar">
<strong id="epsilon-drift-title">Figure 6 为何看不见完整锯齿？</strong>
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
<figure class="diagram" id="epsilon-drift-full" title="全图 · 沿两个轮询周期推算误差界"><img src="assets/diagrams/epsilon-drift.svg" width="456" height="406" alt="单调增长的界在每次校准时回落，从约 1 毫秒升至 7 毫秒再降下。" /></figure>
<p><strong>沿两个轮询周期推算误差界</strong>按论文数量级画理想轮询，不是 Figure 6 的实测曲线。横轴每格 15 秒，纵轴是半宽 ε，不是整个区间宽度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="epsilon-drift-1" title="1 / 3　刚完成一次同步"><img src="assets/diagrams/epsilon-drift-1.svg" width="456" height="406" alt="零秒处的点在 1 毫秒。" /></figure>
<p><strong>刚完成一次同步</strong>通信等因素仍留下约 1 毫秒的不确定性。哪怕立即采样，半宽也不是零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="epsilon-drift-2" title="2 / 3　等待 30 秒"><img src="assets/diagrams/epsilon-drift-2.svg" width="456" height="406" alt="第一段斜线从 1 上升到 7 毫秒。" /></figure>
<p><strong>等待 30 秒</strong>保守漂移率累加到 6000 微秒，即 6 毫秒；与原来 1 毫秒相加得到 7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="epsilon-drift-3" title="3 / 3　每次只看校准之后"><img src="assets/diagrams/epsilon-drift-3.svg" width="456" height="406" alt="图中两次重置分别在 30 秒和 60 秒。" /></figure>
<p><strong>每次只看校准之后</strong>如果每次轮询都把界重置到约 1 毫秒，采样只在新一轮刚开始时做，就看不见轮询间的上升。</p>
</div>
</div>
</form>

因此，课堂或讲义里提到 GPS 的微秒精度，不能换成“每台机器通常只有微秒级 TrueTime 误差”。Figure 6 还有特殊采样条件，见 §8.4。

FAQ 区分了“时间”“时钟”“原子振荡源”：稳定振荡不等于自动知道 UTC，启动时仍须同步。FAQ 猜测具体硬件可能是铷钟，**这只是猜测，论文未给型号**；其价格和“某类钟不漂移”的口头化说明，不作为本文新的硬件结论。

## 4. 读写事务：谁传数据，谁定时间

**论文 §4.1.2、§4.2.1，PDF 第 6–8 页。**

沿一次跨组提交找两条不同的路径：写的数据从哪里走，决定的消息又从哪里走。

### 4.1 执行阶段

- 读发给相应组 leader，取得读锁后读取最新数据。
- 读写事务使用 **wound-wait** 避免死锁。
- 客户端保持事务开放时发送 keepalive，避免参与者过早将它超时。
- 写缓存在客户端。论文特别明确：**事务中的读不观察本事务缓冲的写**。已读数据会携带时间戳，而未提交写尚未分配时间戳；不能把现代接口直觉倒灌进这份 2012 论文。

### 4.2 客户端直接发给参与者，避免广域数据传两遍

提交时，客户端选定协调组，向每个参与者 leader 直接发送 commit 请求，其中带协调者身份和属于该组的缓冲写。课堂图把更新经 TC 转发，是角色简化；论文特意说明客户端驱动这一步可避免数据在 WAN 上传两遍。

非协调参与者取得写锁，选择 prepare 时间戳 $p_g$，其值必须高于该组此前分配的时间戳，再通过 Paxos 记录 prepare，把 $p_g$ 通知协调者。协调者也取得写锁，但**跳过自己的独立 prepare 阶段**。

### 4.3 最终提交时间戳不是只抄一个本地时钟值

协调者必须选一个满足下列条件的 s：

- $s\ge \max_g p_g$，不早于任何参与组承诺的 prepare 下界；
- 不早于收到提交请求后获得的 `TT.now().latest`；§4.2.1 的具体流程用更严格的“大于”写法；
- 高于协调组此前分配的时间戳，保持单调性。

<form class="rag-reel" id="timestamp-constraints" tabindex="-1" aria-labelledby="timestamp-constraints-title">
<div class="rag-toolbar">
<strong id="timestamp-constraints-title">三个下界中，哪一个允许取等号？</strong>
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
<figure class="diagram" id="timestamp-constraints-full" title="全图 · 换成最小整数，再一起取最大值"><img src="assets/diagrams/timestamp-constraints.svg" width="456" height="406" alt="三行给出候选下界 116、116、118，最小共同可用值为 118。" /></figure>
<p><strong>换成最小整数，再一起取最大值</strong>自拟离散例子。参与组下界可以取等号，另外两项按 §4.2.1 取严格大于。只抄本地时间会选得太小。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="timestamp-constraints-1" title="1 / 3　先收齐其他组的准备值"><img src="assets/diagrams/timestamp-constraints-1.svg" width="456" height="406" alt="不小于 116 的整数从 116 开始。" /></figure>
<p><strong>先收齐其他组的准备值</strong>假设最大 prepare 为 116。它是最终提交戳的下界，不是各自独立的提交时刻。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="timestamp-constraints-2" title="2 / 3　再看协调者收件时的时间界"><img src="assets/diagrams/timestamp-constraints-2.svg" width="456" height="406" alt="下方第二条约束也从 116 开始。" /></figure>
<p><strong>再看协调者收件时的时间界</strong>此处假定 latest 为 115。严格大于 115 仍允许 116。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="timestamp-constraints-3" title="3 / 3　还不能回到用过的戳"><img src="assets/diagrams/timestamp-constraints-3.svg" width="456" height="406" alt="三条约束中本例的协调组单调性最紧。" /></figure>
<p><strong>还不能回到用过的戳</strong>协调组此前已分配到 117，故至少用 118。若再加一个 prepare 为 121 的参与组，则 121 就够，不必取 122。</p>
</div>
</div>
</form>

之后协调组通过 Paxos 记录 commit；若等待参与者超时，也可以记录 abort。只有 `TT.after(s)` 成立后，才允许协调组应用提交记录、向客户端和其他参与者发布完成结果。其他参与者记录同一最终结果，**在相同 s 应用修改，然后释放锁**。

这解释了三个不同事件：达成提交决定、满足 commit wait、所有副本追上。第一件发生不代表第三件已经发生；外部可见性必须遵守第二件的约束。

论文说预期等待至少约 $2\bar\epsilon$，但等待通常与 Paxos 通信重叠。这不是给所有事务固定加一笔 `2ε` 的账，更不是“先把网络通信全部结束，再无条件额外睡眠 2ε”。

## 5. safe time：可读前缀的精确边界

**论文 §4.1.3、§4.2.4，PDF 第 7、9 页。**

当历史版本尚在时，先问这里的前缀完整到哪里，再做版本选择。论文的关键实现量是

$$
\begin{aligned}
t_{safe}&=\min(t_{safe}^{Paxos},t_{safe}^{TM}),\\
\text{允许快照读 }s&\iff s\le t_{safe}.
\end{aligned}
$$

这里两个上标分别代表复制进度与事务管理进度。

### 5.1 为什么只看 Paxos 已应用位置还不够

基本定义中，$t_{safe}^{Paxos}$ 是最高已应用 Paxos 写的时间戳。组内时间戳单调、日志按顺序应用，所以这个进度可以排除更早的普通 Paxos 写随后到来。

但 Paxos 写不都等于用户数据提交：prepare 本身也产生 Paxos 写。假设某个事务已经 prepare，它还可能在稍后以一个较早的提交时间戳影响数据。于是必须同时考虑

$$
t_{safe}^{TM}=
\begin{cases}
\infty,&\text{无待决事务};\\
\min_i p_{i,g}-1,&\text{否则}.
\end{cases}
$$

这里的待决事务指**已经 prepared、尚无最终决定**的事务。式中的减一是对论文离散时间戳表示而言，意思是“严格早于最小 prepare 下界”，不是固定减一秒。提交时间戳必须不低于每个 prepare 下界，正是这个计算能够成立的原因。

只要有尚可能影响快照的未决事务，就不能把快照当成完整。它最终 abort，也会解除相应限制，并非只能等它 commit。

### 5.2 避免不相干的未决事务拖住所有键

用一个组级最小 prepare 时间戳，容易产生假冲突：事务只修改键 A，却把读取键 B 的快照也挡住。论文提出把 prepared 信息细化到键范围，只对有交集的读取施加限制。

`LastTS()` 也有类似问题：某个不相关键刚更新，读另一个键却被迫选择更晚快照。论文提出键范围级 `LastTS`，并明确说当时**尚未实现这项优化**。不能把所有 refinement 都列成已部署功能。

### 5.3 空闲组不必等下一笔业务写

如果最后一次写在时间戳 100，没有新业务写，怎样回答读 120？单纯等待“一个更晚写”可能永远等不到。

论文用 `MinNextTS(n)`：leader 对已经应用到日志序号 n 的副本承诺，下一条序号 n+1 能使用的最小时间戳。副本应用完 n 后，可以把 Paxos 安全时间推进到 `MinNextTS(n)-1`。

<form class="rag-reel" id="idle-prefix" tabindex="-1" aria-labelledby="idle-prefix-title">
<div class="rag-toolbar">
<strong id="idle-prefix-title">没有第九条日志，能说到 120 都没变吗？</strong>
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
<figure class="diagram" id="idle-prefix-full" title="全图 · 要知道第九条最早能写在哪里"><img src="assets/diagrams/idle-prefix.svg" width="456" height="406" alt="日志已应用到 8，9 的时间戳至少为 121，所以可证明复制前缀到 120。" /></figure>
<p><strong>要知道第九条最早能写在哪里</strong>自拟序号与时间戳，横线只示意前后。应用进度加上下一项的下界，排除了尚未看到的中间写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="idle-prefix-1" title="1 / 3　知道过去"><img src="assets/diagrams/idle-prefix-1.svg" width="456" height="406" alt="序号 8 已应用，序号 9 尚无内容。" /></figure>
<p><strong>知道过去</strong>第八条写用 100。仅仅很久没见过新消息，不能区分没有写和消息延迟。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="idle-prefix-2" title="2 / 3　约束将来"><img src="assets/diagrams/idle-prefix-2.svg" width="456" height="406" alt="上方下一项出现下界 121，中间可排除的范围延伸到 120。" /></figure>
<p><strong>约束将来</strong>leader 在有效租约约束内给出 MinNextTS(8)=121。此后不能在序号 9 安排一个时间戳 110 的写。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="idle-prefix-3" title="3 / 3　再查事务管理进度"><img src="assets/diagrams/idle-prefix-3.svg" width="456" height="406" alt="空闲组无需添加业务写即可把复制安全时间推到 120。" /></figure>
<p><strong>再查事务管理进度</strong>若尚有 prepared 事务，仍要取两项最小值。本例没有，且版本未回收，所以按 120 可读到 100 的值。</p>
</div>
</div>
</form>

承诺要受租约保护，跨 leader 仍有效；若要许诺到租约之外，先延长租约，并推进 $s_{max}$。论文默认每 8 秒推进一次，也可应 follower 请求推进。因此空闲情况下“可提供多新的读”取决于该进度机制，不能只看本地墙钟。

## 6. 不重叠租约如何支持不经日志的 leader 读

**论文 §4.1.1、§4.1.2、附录 A，PDF 第 6–7、14 页。**

要排除孤立的旧主，所需的不是“一个进程以为自己是 leader”，而是**这个组的两个有效领导租约不能重叠**。

租约默认长 10 秒。获得多数租约票后，leader 才能判断自己具备有效租约；成功写可以延长投票，临近到期也可主动续期。leader 只能分配落在自己租约区间里的时间戳。

还有一个容易漏掉的规则：主动交权前，必须等 `TT.after(s_max)`，其中 $s_{max}$ 是该 leader 已经使用或承诺的最高时间戳。这让未来 leader 不能回头使用此前已经许诺过去的时间。

### 6.1 附录 A 的上下界构造

对 leader i 发给副本 r 的一次租约请求，发送前记

$$
v_{i,r}^{leader}=TT.now().earliest.
$$

副本收到请求后，以自己的 `TT.now().latest + 10 秒` 作为票的到期上界 $t_{i,r}^{end}$。副本在确定该上界已经过去前，不投另一张冲突的租约票。**投票在回复前持久化**，防止重启后忘记旧承诺；写盘可以搭在现有 Paxos 日志写上，并不是完全没有持久状态。

leader 收齐一个多数后，采用保守的可用区间：

$$
\begin{aligned}
a&=\mathtt{TT.now().latest},\\
b&=\min_r(v_{i,r}^{leader})+10\text{ 秒},\\
\mathrm{lease}_i&=[a,b].
\end{aligned}
$$

当 `TT.before(lease_i.end)` 不再成立，leader 就不能继续认定自己的租约有效。leader 提早停止、副本稍晚才允许再投票，二者一起把时钟不确定性留在安全侧。

证明依靠多数相交：前后两个 leader 的多数里至少有一个共同副本 r₀。旧 leader 的保守结束点，不晚于 r₀ 的旧票到期；r₀ 新票的发出严格晚于旧票到期；新 leader 收齐多数又晚于这张新票。因此旧租约结束严格早于新租约开始。

<form class="rag-reel" id="lease-witness" tabindex="-1" aria-labelledby="lease-witness-title">
<div class="rag-toolbar">
<strong id="lease-witness-title">两届 leader 靠哪一张票隔开？</strong>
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
<figure class="diagram" id="lease-witness-full" title="全图 · 把证明缩到共同投票人 B"><img src="assets/diagrams/lease-witness.svg" width="456" height="406" alt="旧多数 AB 与新多数 BC 相交于 B，旧主先停，B 的旧票过期后才能投新票，新主再开始。" /></figure>
<p><strong>把证明缩到共同投票人 B</strong>示意三台副本和两次不同多数。蓝、紫为 leader 各自可用的时间条；绿色是 B 不得重复投票的区间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lease-witness-1" title="1 / 3　先划旧主能用的区间"><img src="assets/diagrams/lease-witness-1.svg" width="456" height="406" alt="旧多数包含 A、B，旧主使用较短的蓝色时间条。" /></figure>
<p><strong>先划旧主能用的区间</strong>按旧主发送前的 earliest 加租期，再对投票人取最小值。它在不能肯定租约有效时就停。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lease-witness-2" title="2 / 3　找两个多数的交集"><img src="assets/diagrams/lease-witness-2.svg" width="456" height="406" alt="新多数 B、C 与旧多数 A、B 都含 B；绿色票的右端晚于蓝条。" /></figure>
<p><strong>找两个多数的交集</strong>B 计算到期时用收到请求后的 latest 加租期，故旧票有效期不会先于旧主所用上界结束。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lease-witness-3" title="3 / 3　禁止 B 过早再投"><img src="assets/diagrams/lease-witness-3.svg" width="456" height="406" alt="绿色旧票先结束，B 发新票后，紫色新主区间才开始。" /></figure>
<p><strong>禁止 B 过早再投</strong>B 持久保留旧票，确认过期后才能投新票；新主还要收齐多数。前后两段有效区间因此分离。</p>
</div>
</div>
</form>

这个证明针对附录 A 的租约构造。它同时依赖 TrueTime 界限正确、投票持久化和单票规则。

## 7. 只读事务、历史快照与结构变更并非同一接口

**论文 §4.1、§4.1.4、§4.2.2–4.2.3，PDF 第 6–8 页；Table 2。**

只读事务必须事先声明不会写，不是让一笔读写事务执行到最后才发现“没有写，于是免掉所有锁”。论文把几类接口明确分开：

| 操作 | 时间戳和副本选择 | 额外边界 |
|---|---|---|
| 读写事务 | 读由 leader 加锁；提交统一选 s | 冲突管理、2PC 与复制 |
| 只读事务 | 系统选择 $s_{read}$，随后按该时间做快照读 | 仍可能等 safe time |
| 指定时间的历史快照读 | 客户端给时间戳 | 任意足够新的副本，且版本尚未回收 |
| 指定陈旧程度界限的快照读 | 系统在允许范围内选时间 | 不是无条件读本地最新值 |

只读事务需要 scope expression，概括整笔事务会读取的键范围；独立查询可由系统推断。**单组**路径在当时实现中联系 leader 选时间。若没有 prepared 事务，可选该组 `LastTS()`，因为刚读完的最后一次提交已经提供所需观察效果，未必非选当前 `latest`。

**多组**路径可以协商共同时间，但论文采用更简单的方案：不做额外协商轮次，以 `TT.now().latest` 选读时间，之后让足够新的副本回答，必要时等待 safe time。Table 2 中“leader for timestamp”的简写必须连同 §4.2.2 的这些分支读，不能覆盖掉正文的多组简化方案。

时间戳确定后，只读／快照读可以跨服务器故障续读：保留时间戳和读取位置，不必因为换服务器就换快照。例外是所需版本已被垃圾回收，历史查询并非无限追溯。

schema change 有特别的规模约束：普通事务可能面对数百万参与组，不适合全库 schema change。它登记未来生效时间，让更早的事务继续，越过边界的操作等待变更完成。论文没有给“选未来多远”的算法，也没有给现代在线 DDL 的完整实现，不能由这个例子补造。

## 8. 实验图表应该怎样读

**论文 §5，PDF 第 9–12 页。以下数值均为 2012 论文条件，不是当前云服务承诺，也不是本次运行结果。**

### 8.1 Table 3：副本增加，为什么延迟没有按比例增加

第 9 页的微基准使用共享机器，每个 spanserver 分配 4 GB 内存、4 核 AMD Barcelona 2200MHz。数据中心间网络距离小于 1 ms；50 个 Paxos 组、2500 个 directory；单次读写 4 KB，读取已预热且在内存中。

- 单副本关闭 commit wait 的写延迟约 9.4 ms；打开后约 14.4 ms。这里相差约 5 ms，是该实验的观察。
- 三副本写约 13.9 ms，五副本约 14.4 ms；并行收多数不等于把全部副本延迟相加。
- 只读事务约 1.3–1.4 ms，快照读约 1.2–1.3 ms。
- 单／三／五副本的快照读吞吐分别约 13.5、38.5、50.0 Kops/s，利用多个足够新的副本分摊读取。

不要把每条吞吐曲线都归功于同一种扩展性。只读单次查询当时在 leader 上完成；实验中 zone 数、spanserver 数也随副本数增加，leader 随机分布，所以只读事务总吞吐上升部分来自更多有效服务器。写从三到五副本的吞吐回升也受此实验布置影响，不能据此说副本越多写就越快。

### 8.2 Table 4：2PC 的参与者数量不是免费扩张

第 10 页测量三 zone、每 zone 25 个 spanserver 下的 2PC。平均延迟从 1 个参与者约 17.0 ms，增长到 50 个约 42.7 ms；100 个为 71.4 ms，200 个为 150.5 ms。200 个参与者时第 99 百分位约 320.3 ms。

表格中 5 与 10 个参与者的均值并非严格递增，有方差；不能把曲线理解为一个精确的线性公式。作者的结论是在几十个参与者范围内可接受，达到上百时延迟明显上升，不是“2PC 可以无代价扩到任意数量”。

### 8.3 Figure 5：纵轴是累计完成读，斜率才是吞吐

第 10 页：五个 zone，各 25 个 spanserver，1250 个 Paxos 组，100 个客户端合计持续发出 50K 非快照读／秒；所有 leader 特意集中在 Z1。第 5 秒杀掉某个 zone。

- 杀非 leader zone：读吞吐基本不变。
- 给 leader 预告、允许先交权再杀：只有约 3–4% 降幅，图上不明显。
- 突然杀 leader zone：累计完成曲线先变平，意味着完成速率接近零；随后重新选举并消化队列，斜率会暂时高于平稳水平。

默认 10 秒租约决定恢复拖尾，不能把“多数尚在”理解成完全没有可用性损失。更短租约可减小等旧租约过期的时间，但需要更多续期通信。图里的反弹也来自实验保留余量与积压请求，不是故障让系统永久变快。

### 8.4 Figure 6：看到的是刚校时后的 ε，不是完整锯齿

第 11 页画了第 90、99、99.9 百分位，单位是 **ms**。样本来自相距最远约 2200 km 的多个数据中心、数千台 spanserver，采样恰好在守护进程向 master 轮询之后。

这会消掉两次轮询之间本地时钟漂移造成的锯齿部分，主要呈现时间源自身不确定性和通信延迟。不能拿图上的低值推翻 §3 所说的 1–7 ms 周期变化。

3 月 30 日起尾部下降，与减少瞬时网络拥塞有关；4 月 13 日约一小时尖峰，与维护中关闭两个 time master 有关。图可以说明误差界的分布和运维影响，不能单凭测量图证明“误差界永远不会错”。论文对可信度的论述还依赖硬件故障统计与工程假设。

### 8.5 Table 5、6：F1 的局部性和真实工作负载

F1 原来手动重新分片的一次工程花了两年多，牵涉很多团队。Spanner 提供自动数据移动、同步复制、自动故障转移与跨数据事务，F1 也利用事务维护自己的全局二级索引。不能把这些索引理解成论文当时 Spanner 已自动维护全部二级索引。

第 11 页 Table 5 中，超过 1 亿个 directory 只有一个 fragment；2–4、5–9、10–14、15–99 个 fragment 的 directory 数分别为 341、5336、232、34，100–500 个的只有 7 个。大片碎片化目录主要与二级索引表相关。用户数据良好共置，让多数操作避免大范围跨片，这是解释系统实用性的一部分。

第 12 页 Table 6 是 F1 服务端观察的 24 小时数据：

| 操作 | 平均延迟 | 标准差 | 次数 |
|---|---:|---:|---:|
| all reads | 8.7 ms | 376.4 ms | 21.5B |
| single-site commit | 72.3 ms | 112.8 ms | 31.2M |
| multi-site commit | 103.0 ms | 52.2 ms | 32.1M |

这里读的尾部非常重。论文提到不同数据中心硬盘条件、锁冲突和读取大小分布等因素；读大小均值约 1.6 KB、标准差约 119 KB。平均值不能表达所有请求体验。`all reads` 是读操作统计，不能直接认作“完成了 21.5B 个完整只读事务”。

F1 有美国西岸两个、东岸三个副本，东岸优先成为 leader；统计来自东岸 F1 服务器。因此此处的 103 ms 与 Table 3 的近距离微基准不是互相冲突，也不能混成一项普适常数。

F1 还使用统一时间戳做派生内存状态的初始化和追增量：先取同一时间的全量快照，再读取与业务事务一起写入的逻辑历史。这体现了全局时间语义对数据库之外的消费者也有价值。

## 9. 与其他系统的关系及 2012 年仍未完成的事

**论文 §6–8，PDF 第 12–13 页。**

相关工作讨论的重点不是宣布所有机制都由 Spanner 首创，而是它们的组合及取舍：

- **Megastore** 提供类似的半关系模型和同步复制，但没有同样的长期 leader 策略，不同副本并发发起的写会在协议层冲突；Spanner 尝试减少这类与业务冲突无关的竞争。
- **DynamoDB** 在文中被用作区域内一致复制 KV 的对照。这里是 2012 论文描述，不能据此评价今天同名服务的所有能力。
- **Scatter、Gifford、Gray–Lamport** 代表事务叠加复制、或通过共识处理提交的既有路线。Spanner 采用的“2PC 的角色用 Paxos 复制”不应直接改名成另一篇论文中的 Paxos Commit；作者比较的是消息成本和适合的延迟环境。
- **Walter** 的快照隔离、Calvin 的预排顺序、H-Store／Granola 的事务分类，是不同并发控制选择；它们在文中的保证与 Spanner 外部一致性不相同。
- **VoltDB、MarkLogic、Oracle、Lomet–Li** 分别联系到 NewSQL 和历史版本数据库；**Farsite** 则提供带时钟误差界的租约背景。
- 数据库与 MapReduce／KV 系统正在融合；作者强调跨层设计可以让 commit wait 与复制通信重叠，而不是机械地一层层追加成本。

未来工作包括改进备份恢复、监控支持、schema 语言、自动二级索引、负载驱动重分片、直接 Paxos 配置变更、更精细时钟与更快本地查询结构。论文开头描述的是设计方向和接口全貌，不意味着所有功能在发表时都已完善。

另一个尚未解决的目标是让应用进程和数据随负载一起跨数据中心移动：单独把数据搬走，不一定降低应用端到端延迟；还涉及跨地域资源分配。

全文的中心主张可以概括为：把时间不确定性变成显式接口，允许系统在无法确定时等待，就能在广域复制数据库上同时获得强语义和较便宜的读取。它并没有消除网络、锁冲突、故障恢复或错误时间源的现实代价。

## 10. 与课程讲义、FAQ 的对照

2021 讲义适合作为课堂主线索引，未单独重复翻译：其原始 305 行、FAQ 99 行均已阅读。以下差异影响理解：

1. 讲义的时间戳 10、15、20 示例误写串行顺序，应为 **T1、T3、T2**。
2. 讲义把快照方案简称 SI，并说它提供可串行化；必须保留读写事务受锁保护这一前提，不能外推为一般 SI 的保证。
3. “看到更晚写再读”是 safe time 的简化；空闲组、prepared 事务与键范围优化见 §5。
4. 讲义 Figure 6 附近“通常微秒”与原论文单位／守护进程参数不符，按第 5–6、11 页校正。
5. FAQ 用跨机房修改密码、随后向同事口头告知的例子说明外部一致性：客户端之间的先后关系可能发生在数据库之外，不能只依赖同一连接的会话顺序。
6. FAQ 说这里可以用 Raft 承担 Paxos 的复制职责；这是架构层面的替换理解，不表示把实验 Raft 接口原封不动套进去就具备租约、时间戳与事务功能。
7. FAQ 提及 Zanzibar、Cloud Spanner、CockroachDB 等使用或受影响的系统；这里只记录 FAQ 的陈述，未展开其现行实现。讲义末尾链接的 2017 年 SQL 后续论文也未读取。

### 迁移题：有人只把应用序号从 8 改成了 7

<details><summary>还能用 MinNextTS(8) = 121 证明 120 可读吗？</summary>

不能。承诺只约束第 9 项及其后的时间戳，并未替你应用第 8 项。假如第 8 项正是一次写，你就可能返回第 7 项的旧值。补齐到 8 以后，还要检查未决事务的限制，并确认请求版本仍在。这就是公式里不可删去的序号 n。

</details>

## 引用与阅读范围

- James C. Corbett 等，[*Spanner: Google’s Globally-Distributed Database*](http://nil.csail.mit.edu/6.824/2021/papers/spanner.pdf)，OSDI 2012，14 页。本文页码为 PDF 页码，也与页面印刷页码一致。全文已读，包括附录 A 和 42 项文献表；未阅读这些条目对应的其他论文。
- 实际页面核验：第 2 页 Figure 1 与存储映射；第 3 页 Figures 2–3；第 5 页 Figure 4、Table 1、ε 和区间公式；第 6 页 Table 2；第 7 页单调性、外部一致性证明与 safe time 公式；第 8 页提交规则和等待量；第 9 页 Table 3、MinNextTS；第 10 页 Table 4、Figure 5；第 11 页 Figure 6、Table 5；第 12 页 Table 6；第 14 页附录租约公式及证明。全部图表均已核对轴、单位或层次关系。
- MIT 6.824 Spring 2021 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-spanner.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/spanner-faq.txt)。课程自有文本依课程首页 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名、整理与校订；该许可不自动扩展到论文。
