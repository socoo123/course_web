---
source: Aleksandar Dragojević 等，No compromises: distributed transactions with consistency, availability, and performance，SOSP 2015；MIT 6.824 Spring 2021 指定论文、讲义及 FAQ
license: 论文全文翻译授权未确认；本文为自主中文精读，不是逐段全译，不转载论文图像。课程自有讲义／FAQ 的 CC BY 3.0 US 不自动授予论文再利用权。
status: 依据 SOSP 2015 论文 PDF 1–17 页（印刷页 54–70）、2021 讲义与 FAQ。覆盖 16 图与 2 表；未读文献表外链全文。下文协议图为自绘示例，测量只引用原论文。
---

# FaRM 论文精读：网卡说写完了，服务器还没看见怎么办？

备机 CPU 一直没机会运行，网卡却已经替它确认了写入。这条记录能不能支持事务成功？重配置一来，旧日志又能不能直接删掉？

从 Table 1 拿一条 `COMMIT-BACKUP` 走完全程：§4 解释它为什么能只靠硬件应答，§5 解释为什么换主后不能当它没来过。最后看 §6，把客户端重新得到服务的时刻和备机真正补完数据的时刻分别圈出来。

## 1. 编程契约和系统组织

**§1、§3，PDF 1–4 页／印刷页 54–57，Figure 3。**

论文研究的问题是：当数据常驻内存、网络能直接操作远端内存，能否同时保留强事务语义和高吞吐？标题里的 “No compromises” 是特定硬件和故障模型下的研究主张，不是取消网络分区、容量或争用约束的定理。

### 1.1 成功事务的保证，不等于执行中每次读取都来自统一快照

FaRM 向应用呈现跨机器的全局对象地址空间。应用线程开始事务后成为 coordinator，可以读、写、分配、释放对象，最后请求提交。写先缓冲在本地。

原论文明确区分两级保证：

| 范围 | 论文给出的承诺 |
|---|---|
| 单次对象读取 | 原子读取对象，读取已提交数据 |
| 同一事务重复读同一对象 | 返回同样的数据 |
| 读本事务已经写过的对象 | 返回本事务最新写值 |
| 执行中跨不同对象的读取 | **不保证此时已构成原子快照** |
| 最后成功提交的整个事务 | 严格可串行化；不一致的执行不能成功提交 |

因此，“原子 RDMA／对象读”不能推出“多对象一致快照”。一个最后会中止的事务，可能暂时看见跨对象不一致状态；应用仍必须安全执行到能让系统中止它的位置，不能把未经验证的读结果提前当成对外承诺。

FAQ 把潜在危险解释得更宽，提到大对象撕裂；但它后面又说明旧论文采用缓存行版本检测。这里以 **2015 正文明确的单对象原子性契约**为准：跨对象暂时不一致是确定限制，不能把它误写成 FaRM 任意交付破碎单对象。缓存行方案是 FAQ 对 2014 论文的转述，本次未读 2014 原文，不能升级为独立验证的完整实现。

### 1.2 单对象优化与一般只读事务

API 单列 lock-free reads，是经过优化的**单对象只读事务**。它与读取多个对象后统一验证的一般只读事务不同。不能由“单对象读有优化”推出任意多对象查询都省掉验证。

### 1.3 region、配置与局部性

全局空间分成 2 GB regions，各有一个 primary、f 个 backups；对象始终从 primary 读取，本机用本地访存，远端用 RDMA。对象 64 位版本同时服务并发控制与复制。

配置写作：

$$
\langle i,S,F,CM\rangle.
$$

i 是单调递增的 64 位配置号，S 是成员集合，F 将机器映射到预期独立故障的 failure domains，CM 是集合中的配置管理者。ZooKeeper 保存并协调配置，但正常租约、故障检测和恢复由 CM 自己快速处理；不是每笔事务都访问 ZooKeeper。

创建 region 时，CM 按容量、故障域、负载及 locality hints 选择副本，用 prepare／commit 式流程确认映射在所有副本就绪后才使用。与早期一致哈希映射相比，集中选择更容易处理局部性和接近满容量时的放置。

局部性并非只有好处：经常共同访问的数据放在同一机器集合，减少事务远程访问，却也可能把故障后的复制负担集中到少数机器，见 §7。

## 2. 硬件契约怎样改变瓶颈

**§2，PDF 2–3 页／印刷页 55–56，Figures 1–2。**

### 2.1 非易失性是一套供电、保存与复制假设

distributed UPS 在掉电时提供足够能量，把内存写入普通 SSD。论文测量未优化双路服务器：保存一 GB 约耗 110 J，其中约 90 J 来自 CPU 供电；增加 SSD 能缩短保存时间，Figure 1 的纵轴是 **J/GB**，不是每秒写入量。

按当时成本估算，电池能量约 0.55 美元／GB，预留 SSD 容量约 0.90 美元／GB，合计不到当时基础 DRAM 成本的 15%。这些是 2015 年设备及价格条件，不是 2026 采购建议。

这里仍需复制：如果某机器的内存内容因为设备损坏等原因真的不可恢复，靠其他副本保存数据；如果整个集群只是失电但 NVRAM 契约成立，可以从持久内存映像恢复。这两种故障不能混成“所有内存永不丢失”。

### 2.2 Figure 2 画的是吞吐，不是一次读的延迟

90 台机器、每台两块 56 Gbps Infiniband NIC 的实验中，小传输 one-sided RDMA 约 18 次／微秒／机器，可靠 RPC 约四分之一。横轴是传输字节数，纵轴是 **operations/µs/machine**；传输增大后两条吞吐曲线下降。

FAQ 把这个数字写成一次操作约 `1/18 µs`，混淆了并发吞吐与单次延迟。吞吐倒数只代表稳态平均完成间隔，不能据此说一个远端请求 0.056 微秒内完成。课堂所说数微秒延迟也是另一个量。

论文的演进脉络同样重要：早期 20 机 RoCE 实验受 NIC 消息率限制；90 机双 NIC 环境把这个限制推开后，CPU 成为主要瓶颈，one-sided 省 CPU 的收益更突出。不能把提升全部归结成链路带宽变大。

## 3. 正常提交：哪些消息只需要硬件应答

**§4，PDF 4–6 页／印刷页 57–59，Figure 4、Tables 1–2。**

### 3.1 日志的内容是恢复协议的输入

LOCK 不只含一个对象的新值。Table 1 明确包括事务 ID、**事务全部写 region 的 ID 列表**，以及接收 primary 所负责写对象的地址、版本和新值。COMMIT-BACKUP 使用相同内容；COMMIT-PRIMARY 和 ABORT 主要给事务 ID。

保留完整写 region 列表，是为了 coordinator 失效后仍知道应该向哪些参与者收集证据。如果只有局部对象值却不知道其他参与 region，无法可靠重建事务整体边界。

各发送／接收配对使用接收端的 FIFO 环形日志和消息队列。发送者追加自己拥有的尾部；接收者轮询头部，截断后延迟通知发送者可以复用空间。这既减少共享追加竞争，也给预留日志容量创造条件。

### 3.2 不是所有验证都坚持单边读

默认以 one-sided RDMA 取得只读对象版本；若某个 primary 上待验证对象数超过阈值 $t_r$，论文改用一次 RPC 批量验证，当时 $t_r=4$。

这是按 CPU 成本选择批量路径，不是正确性语义变化。课堂为了抓住主要创新，把只读验证统一画为虚线；实现会比较“很多次轻操作”与“一次稍重但可批量操作”。

### 3.3 决定、可见、返回和截断是不同事件

1. LOCK 与 VALIDATE 成功，使 coordinator 可以选择提交。
2. 所有 COMMIT-BACKUP 硬件 ACK 收齐后，才允许写 COMMIT-PRIMARY。
3. primary 处理 COMMIT-PRIMARY：更新对象、增加版本、解锁，暴露新数据。
4. coordinator 收到至少一个 COMMIT-PRIMARY 的硬件 ACK，或在本地写下一份，便可报告成功。
5. **所有 primaries 的 ACK 收齐后**，coordinator 才异步截断各处事务日志；backups 在截断时应用数据。

报告成功不表示所有 primaries 都已处理日志，备副本也不必已把对象区更新到最新状态。读始终面向 primary，锁和恢复规则阻止系统把“尚未完成应用”解释为“此前成功事务不存在”。

### 3.4 为什么容量预留不是小实现细节

传统 2PC 的参与者处理 prepare 时，可以先确保有足够资源再投同意。FaRM 不让 backup CPU 参与前台 prepare，于是必须由 coordinator 提前为整套提交记录及截断记录预留日志空间。

每条环形日志只有对应 coordinator 写入，所以预留是本地计算。写出某记录后释放相应预留；截断若附带发送也释放其预留。日志真的满了，就用保留给显式 TRUNCATE 的空间推进回收，避免“没有空间写截断，因此永远无法释放空间”的活锁式困境。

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

<form class="rag-reel" id="reserve-log" tabindex="-1" aria-labelledby="reserve-log-title">
<div class="rag-toolbar">
<strong id="reserve-log-title">最后一个空位，为什么不能全给更新用？</strong>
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
<figure class="diagram" id="reserve-log-full" title="全图 · 截断记录也得有地方写"><img src="assets/diagrams/reserve-log.svg" width="456" height="406" alt="第六格留给显式截断，普通空间满后仍能通知接收者释放头部。" /></figure>
<p><strong>截断记录也得有地方写</strong>把环形日志展开，假定每格是一条等长记录的容量。图只示意预留动机，真实容量按所需记录计算，并非固定留一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reserve-log-1" title="1 / 3　先在发送端算空间"><img src="assets/diagrams/reserve-log-1.svg" width="456" height="406" alt="六格中四格已占，一格普通空间，一格预留。" /></figure>
<p><strong>先在发送端算空间</strong>这条队列只有一个追加者。协调者按整套协议要写的内容计账，包括未来的截断记录。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reserve-log-2" title="2 / 3　普通空间满了"><img src="assets/diagrams/reserve-log-2.svg" width="456" height="406" alt="第五格也已经用掉，仍有橙色预留格。" /></figure>
<p><strong>普通空间满了</strong>若迟迟没有可以捎带截断信息的新记录，不能一边等空间，一边又把释放空间的消息堵住。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reserve-log-3" title="3 / 3　显式发送截断"><img src="assets/diagrams/reserve-log-3.svg" width="456" height="406" alt="第六格用于截断，虚线回到队列头。" /></figure>
<p><strong>显式发送截断</strong>等正常截断条件满足，用预留容量写显式截断记录；接收方处理并通知后，旧空间才能复用。</p>
</div>
</div>
</form>

### 3.5 论文的通信账怎样理解

论文在简化比较模型中，把复制版传统 2PC 的消息数写成 $4P(2f+1)$；FaRM 提交阶段为

$$
\begin{aligned}
\text{单边 RDMA 写次数}&=P_w(f+3),\\
\text{单边 RDMA 读次数}&=P_r.
\end{aligned}
$$

$P_w$ 是写对象 primary 所在机器数，$P_r$ 是远端只读对象数；这些量不是同一种“参与者数”。前者覆盖写侧锁请求／回复、备份及提交，后者是只读验证，且还要考虑本地访存和批量验证优化。不能把公式当作任意实现的逐包精确计数，更不能用它替代完整延迟测量。

## 4. 故障模型、短租约与 precise membership

**§5–5.2，PDF 6–8 页／印刷页 59–61，Figure 5。**

### 4.1 f+1 份数据没有取消共识和多数条件

数据持久性要求每对象至多 f 份副本失去内容。可用性还要求某个互联分区包含集群机器的严格多数、能够联系 ZooKeeper 多数，并且**每个对象至少一份副本存活**。时钟漂移有界用于安全性，消息延迟最终有界用于进展。

FaRM 将共识放在配置层，正常数据更新使用 primary-backup；它不是用两份副本重新证明了普通多数共识只需两节点。仍要问：谁有权服务、如何隔离旧权威、恢复采用哪些状态？

### 4.2 为什么租约线程反而使用中断

CM 与各机器双向持有租约，三次交互同时更新两个方向的承诺。默认每个租期的五分之一尝试续租，为报文丢失留余量。

作者为极短租期做了专门工程：

- 租约使用独立队列，避免排在大量普通请求之后。
- 使用 Infiniband unreliable datagram，避免每个连接额外占用 NIC queue-pair 缓存。
- 高优先级专用用户线程、不固定某个硬件线程，使用中断唤醒；预留两个硬件线程供其运行。
- 初始化时预分配内存、预载并固定代码，避免分页与分配拖延。

因此“FaRM 所有线程都轮询、不使用中断”是错误概括。数据路径降低每请求开销，租约路径首先避免调度长尾导致误判。

### 4.3 NIC 不检查租约，检查必须移到发起端

普通 RPC 可让服务器在回答前检查租约。one-sided read 经过 NIC，旧服务器 CPU 没机会拒绝它；只给服务器软件加一个 `if leaseExpired` 没用。

precise membership 的办法是：允许新配置修改对象前，新配置**全部成员**先同意成员集合。发起者不再向被移除机器发请求，并忽略来自这些机器的旧读响应及写 ACK。

<form class="rag-reel" id="reject-late-read" tabindex="-1" aria-labelledby="reject-late-read-title">
<div class="rag-toolbar">
<strong id="reject-late-read-title">服务器看不到这次读，谁来挡住旧结果？</strong>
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
<figure class="diagram" id="reject-late-read-full" title="全图 · 发起者也必须切换配置"><img src="assets/diagrams/reject-late-read.svg" width="456" height="406" alt="发起者按旧映射发读，新映射移除旧主，迟到的旧响应在发起端被拒绝。" /></figure>
<p><strong>发起者也必须切换配置</strong>图把配置协议的关键屏障单独挑出。旧主 NIC 照样可能完成请求，安全性不能依赖它逐次执行检查。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reject-late-read-1" title="1 / 3　先发出一个读"><img src="assets/diagrams/reject-late-read-1.svg" width="456" height="406" alt="蓝色单边读从 A 发往旧主。" /></figure>
<p><strong>先发出一个读</strong>旧配置下发起者可向旧主 NIC 直接取数据，应用线程不参与回复。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reject-late-read-2" title="2 / 3　让返回包晚一点"><img src="assets/diagrams/reject-late-read-2.svg" width="456" height="406" alt="新配置到来后，红色迟到响应在 A 处被划掉。" /></figure>
<p><strong>让返回包晚一点</strong>当 A 已切到排除旧主的新映射，不能再接纳这个旧结果。对被移除机器的写 ACK 同理。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reject-late-read-3" title="3 / 3　A 的确认只代表自己"><img src="assets/diagrams/reject-late-read-3.svg" width="456" height="406" alt="新增配置屏障要求全员确认及旧租约到期。" /></figure>
<p><strong>A 的确认只代表自己</strong>必须收齐新配置成员的确认，并让被移除者的租约失效。接下来还要排空旧日志、保护未决事务，才谈得上服务。</p>
</div>
</div>
</form>

Figure 5 的七步可以按所建立的屏障阅读：

1. **怀疑故障**：租约到期，开始阻塞相关外部客户请求；CM 疑似失效时优先让少量 backup CMs 发起变更，避免所有机器同时争抢。
2. **探测**：对旧配置成员 RDMA probe，合并发现相关故障；必须获得多数响应才能继续。
3. **更新配置**：通过 ZooKeeper 的带版本条件更新，把 c 改为 c+1，确定唯一成功的 CM／配置。
4. **重新映射**：提升存活 backup 为 primary，按容量、故障域与局部性补齐副本位置；完全丢副本或容量不足时报错。
5. **发送配置**：NEW-CONFIG 携带成员、CM、region 映射等。
6. **各成员应用**：更新缓存映射，停止接纳已移除机器的结果，分配新副本空间，回复 ACK。
7. **提交配置**：收齐新配置所有 ACK，并等被移除成员旧租约失效，再发布 NEW-CONFIG-COMMIT，进入恢复。

这里多数探测、ZooKeeper 条件更新、所有新成员确认、旧租约过期，分别解决不同问题，不能只留下“换一个 primary”四个字。

## 5. 事务恢复：把所有残留证据重建成一个结果

**§5.3，PDF 8–10 页／印刷页 61–63，Figure 6、Table 2。**

### 5.1 锁恢复之前，不能先开放被提升的 primary

新 primary 可能还不知道其他副本日志里存着哪些未完成写。先阻止取得该 region 的本地指针和 RDMA 引用，等所有恢复事务的写锁重建，才宣布 region active。

active 不等于所有事务结果已决定，也不等于大块数据复制完成。它表示未决修改已由锁保护，访问无关对象的正常事务可以与后续恢复并行。

### 5.2 drain 旧日志，不能盲目丢弃旧配置记录

NIC 可能已经给旧配置的 COMMIT 记录返回硬件 ACK，coordinator 因此对外报成功；服务器 CPU 尚未处理它。若重配置时直接丢弃所有旧配置日志，就会忘掉已经承诺的事务。

所以 NEW-CONFIG-COMMIT 后，各机器先处理现有日志，把已排空的配置号记为 LastDrained。之后才拒绝来自不晚于这个边界的迟到事务记录。

事务 ID 是 $\langle c,m,t,l\rangle$：提交开始配置、coordinator 机器、线程、线程内唯一编号。它既避免重名，也让恢复工作能按原线程分配并行。

### 5.3 只恢复真正受到变更影响的事务

恢复事务是提交跨越配置变化，且 coordinator、写对象任一副本，或读对象 primary 发生变化的事务。CM 随探测读取 LastDrained，并传播相关 region 的 LastPrimaryChange、LastReplicaChange，使各方一致判断哪些事务需要恢复。

未受影响者继续正常协议，不把一次单机故障扩成全库全部事务重做。这个分类也控制 coordinator 应忽略哪些旧 ACK。

### 5.4 补齐记录、加锁、再复制

各 backup 发送 NEED-RECOVERY，让 primary 知道自己保存的恢复事务。primary 收齐信息并排空本机日志后，向 backups 抓取缺失记录，为所有相关写对象加锁。

随后把完整事务记录复制到新 backups。**投票前先复制这些恢复证据**，是为了第二次故障到来时不把刚恢复出的判断再次丢掉。恢复路径本身也需要容错，不能只证明第一次崩溃后碰巧有人记得。

### 5.5 投票不只是“我准备好了”

每个写 region 的 primary 汇总其副本记录，给恢复 coordinator 投票：

| 票 | 证据含义 |
|---|---|
| commit-primary | 有 COMMIT-PRIMARY 或 COMMIT-RECOVERY |
| commit-backup | 有 COMMIT-BACKUP，且未见相反恢复中止记录 |
| lock | 有 LOCK，但无能证明验证成功的 commit 记录 |
| abort | 既有规则要求中止，或没有满足以上条件 |
| truncated | 已完成且已截断，有保留的截断身份可证明 |
| unknown | 本地没有记录，也不能证明已截断 |

存活的原 coordinator 继续负责；否则用一致哈希把协调责任分散到存活机器。主动投票没到时，coordinator 超时后发 REQUEST-VOTE；不能把“没有主动发消息”当成中止证据。

截断身份用集合加未截断 ID 的低水位压缩保存。**没有日志条目**可能是“从未收到”，也可能是“完成后已清理”，恢复必须区分。

### 5.6 决定规则与两条持久屏障

若任一 region 投 commit-primary，就必须提交。否则收齐所有 region 的票：至少一个 commit-backup，且其他全部为 lock、commit-backup 或 truncated，才提交；其余情况中止。

<form class="rag-reel" id="vote-proof" tabindex="-1" aria-labelledby="vote-proof-title">
<div class="rag-toolbar">
<strong id="vote-proof-title">没有主提交票时，谁能补齐证据？</strong>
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
<figure class="diagram" id="vote-proof-full" title="全图 · 备提交、锁、已截断可以共同支持提交"><img src="assets/diagrams/vote-proof.svg" width="456" height="406" alt="R1 投备提交、R2 投锁、R3 投已截断，按论文规则提交。" /></figure>
<p><strong>备提交、锁、已截断可以共同支持提交</strong>三片恢复投票的自拟例子。这里没有主提交票，必须收齐全部票；缺席不能直接视作已截断。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-proof-1" title="1 / 3　先到一张备提交票"><img src="assets/diagrams/vote-proof-1.svg" width="456" height="406" alt="只有 R1 投出备提交，其余两张未到。" /></figure>
<p><strong>先到一张备提交票</strong>说明提交路径已经越过读验证。但不能凭它推测剩余 region 各自有没有完整数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-proof-2" title="2 / 3　R2 只投锁"><img src="assets/diagrams/vote-proof-2.svg" width="456" height="406" alt="R2 的 LOCK 与 R1 的备提交还不能代替 R3 的票。" /></figure>
<p><strong>R2 只投锁</strong>这片存有新值，不能单独证明验证。R3 没主动发票，需要补发投票请求。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-proof-3" title="3 / 3　R3 有截断证明"><img src="assets/diagrams/vote-proof-3.svg" width="456" height="406" alt="第三张已截断票补齐，三片共同通过。" /></figure>
<p><strong>R3 有截断证明</strong>三票满足条件。如果它实际投的是 unknown 而非 truncated，就不满足这一分支，结论会相反。</p>
</div>
</div>
</form>

随后向所有参与副本传播 COMMIT-RECOVERY／ABORT-RECOVERY，收齐 ACK 后再截断。恢复也必须保留之前已提交或已中止的结果；尚未决定者可以按协议选结果，但不能在后续恢复中反悔。

该规则背后有两条正常路径屏障：

- **首次暴露写之前**，所有写 region 的所有备副本都收到更新，primary 又有 LOCK，故每个 region 至少留下一份数据。
- **报告成功之前**，至少一个 region 的 primary 加全部 backups 都有提交证据，故容忍 f 份损失后，至少某处还能证明验证曾成功。

单独保留一个 LOCK 不够，因为只读集合只在 coordinator，coordinator 消失后不能据 LOCK 重跑原来的验证。反过来，只有 commit ID 而某个 region 的新值全丢了，也无法兑现原子提交。

## 6. 大块数据和分配器恢复：可用与冗余恢复分开

**§5.4–5.5，PDF 10 页／印刷页 63。**

当全部 region 的锁状态恢复后，CM 发布 ALL-REGIONS-ACTIVE，开始给新 backups 补数据。新副本先分配清零的 region，以分块 RDMA 从 primary 取数据；默认说明使用 8 KB 块和节流，以减少对前台事务的影响。

并发事务可能先把某对象更新到新 backup，因此复制来的旧对象不能直接覆盖。只有抓回对象版本大于本地版本，才原子锁定、更新、解锁；本地版本相等或更高时跳过。这里又一次用版本协调“后台批量复制”和“前台实时写”，不是给全部迁移套一把长锁。

内存分配器将 region 分成 1 MB slabs。块头记录对象大小并复制，空闲链表主要由 primary 维护。故障后新 primary 扫描对象头的分配位重建链表；在锁恢复之后、按小批次节流执行，某 slab 未恢复时先排队释放请求。

恢复完事务权限、恢复全部冗余数据、恢复分配器辅助索引，三个完成点不同。论文“几十毫秒恢复”主要是前台可用性／吞吐，不是把几百 GB 内存都复制完。

## 7. 完整读实验图表：数字成立在什么条件下

**§6，PDF 10–15 页／印刷页 63–68。以下均为论文测量，未在本次环境复现。**

### 7.1 设置与工作负载

90 台 FaRM 机器加 5 台 ZooKeeper 机器；每机 256 GB DRAM、两颗 8 核 E5-2650，Windows Server 2012 R2。启用超线程，30 个硬件线程用于前台，另 2 个留给租约管理；每机两块 ConnectX-3 56 Gbps NIC，单台全双向带宽交换机。实验默认 **三副本、10 ms 租约**，不同于课堂 Figure 4 的两副本简图。

应用与 FaRM 同进程、在同一组机器上运行，不是独立远程客户端群。论文说将来希望把 SQL 等安全语言编译成应用，减少应用错误损坏状态的风险；这不是当时已有完整 SQL 产品。

TATP 的关键组成：70% 是单行查询，通常一次 RDMA、没有一般 commit 阶段；10% 读 2–4 行，需要验证；20% 更新，需要完整提交。更新中又有 70% 只改一个字段，作者把这类操作 function-ship 到 primary。不能把“1.4 亿事务”理解为 1.4 亿次完整跨片写提交。

<form class="rag-reel" id="tatp-mix" tabindex="-1" aria-labelledby="tatp-mix-title">
<div class="rag-toolbar">
<strong id="tatp-mix-title">把一百笔 TATP 摊开，多少会走写提交？</strong>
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
<figure class="diagram" id="tatp-mix-full" title="全图 · 一格一笔，按论文比例折算"><img src="assets/diagrams/tatp-mix.svg" width="456" height="406" alt="七行蓝色单行查询，一行紫色多行读取，两行绿色更新。" /></figure>
<p><strong>一格一笔，按论文比例折算</strong>10×10 方阵表示工作负载配比，不是另一次实验。不能用峰值吞吐直接推断完整分布式写事务的速率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tatp-mix-1" title="1 / 3　先拿走 70 笔"><img src="assets/diagrams/tatp-mix-1.svg" width="456" height="406" alt="前七行共七十个蓝格。" /></figure>
<p><strong>先拿走 70 笔</strong>单行查询通常只需要一次单边读，并不运行完整的提交协议。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tatp-mix-2" title="2 / 3　再拿走 10 笔"><img src="assets/diagrams/tatp-mix-2.svg" width="456" height="406" alt="第八行十个紫格。" /></figure>
<p><strong>再拿走 10 笔</strong>这些查询读 2 至 4 行，要验证，但不走更新日志路径。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tatp-mix-3" title="3 / 3　余下 20 笔才更新"><img src="assets/diagrams/tatp-mix-3.svg" width="456" height="406" alt="最后两行二十个绿格代表更新。" /></figure>
<p><strong>余下 20 笔才更新</strong>其中约七成单字段更新，换算到这一百笔里约 14 笔，又能利用把操作送到主机执行的优化。</p>
</div>
</div>
</form>

TPC-C 有 21600 warehouses、16 个索引，点查用 hash table，范围查询用 B-tree；内部 B-tree 节点每机缓存预留 8 GB，用 fence keys 确保遍历正确。大多数表和客户端按 warehouse 共置，约 10% 事务访问远端；完整运行事务混合，但报告的是占 45% 的成功 new-order 数量。

### 7.2 Figures 7–8：吞吐—延迟曲线

横轴 operations/µs，纵轴 latency/µs，分别画中位数和第 99 百分位。增大线程数及每线程并发数直至饱和；曲线左端已经有明显并发，不是单请求最低延迟。

- TATP 峰值约 140M/s，中位 58 µs、p99 645 µs；低端 2M/s 时中位 9 µs、p99 112 µs。
- 仅统计 TATP 多对象分布式事务的**平均提交延迟**，低负载 19 µs、最高吞吐时 138 µs；不是前一项中位总体延迟。
- TPC-C 峰值约 4.5M new-order/s，中位 808 µs、p99 1.9 ms；吞吐牺牲约 10%，可以明显降低延迟。
- 另一个纯 KV lookup 测量约 790M/s，中位 23 µs、p99 73 µs。它不是事务基准数字。

接近饱和时延迟陡增，表达排队和争用成本。与 Hekaton／Silo 的比较有硬件、单机／集群、日志与高可用条件差异；不能用倍数断言每一个数据库操作都快同样倍数。

### 7.3 Figures 9–11：恢复吞吐与复制完整数据不是一回事

实验在第 35 秒杀一台 FaRM 进程，按 1 ms 汇总 89 台存活机器吞吐。图中实线是吞吐，虚线是已恢复 region 的累计数量，右纵轴是 region 数。

| 场景 | 前台恢复观察 | 全量数据恢复 |
|---|---|---|
| Figure 9，TATP 普通节点 | 典型一次运行不到 40 ms 恢复峰值；all-active 39 ms | 84 个 2 GB regions，全部补齐不到 35 s |
| Figure 10，TPC-C | 不到 50 ms 恢复大部分吞吐；图标 all-active 69.4 ms | 63 regions，超过 4 分钟，局部性使复制集中 |
| Figure 11，CM 失效 | 约 110 ms 才恢复原吞吐；config-commit 97.4 ms | 主要额外代价为新 CM 重建仅 CM 保存的数据结构 |

Figure 10 标注 data-rec-start 65.3 ms、all-active 69.4 ms，与正文“全部 active 后启动数据恢复”的全局顺序表述有小幅标注／观测时刻疑点；本页不把这组图注反过来当成允许违反协议屏障的新规则。

TATP 的 17 秒和 35 秒阶梯对应机器并行补一到两个 region；TPC-C 的共置让两台机器各背 17 个 regions，拉长数据恢复。局部性减少正常通信，可能降低恢复并行度。

### 7.4 Figure 12：不要把典型一次运行当最坏保证

40 次重复实验以“CM 怀疑故障”到“吞吐恢复至故障前平均值的 80%”为恢复时间。中位约 50 ms，超过 70% 的运行小于 100 ms，其余仍低于 200 ms。

这与 Figure 9 的某次运行不到 40 ms并不矛盾：统计定义、数据集和试验分布不同。“故障都在 50 ms 内完全恢复”不是论文实验支持的结论。

### 7.5 Figures 13–15：相关故障与恢复节流

把 90 机分为五个 18 机故障域，副本跨域放置；同时杀一个域，剩 72 机。Figure 13 峰值吞吐约 400 ms 恢复，恢复事务约 13 万笔，而单机故障约 7500 笔；1025 regions 的全量复制约 4 分钟。此时每 region 仍有两份副本，作者选择保护前台吞吐。

Figure 14 改用积极恢复，线程并行抓四个 32 KB 块：166 GB／83 副本约 1.1 秒补齐，但前台到约 800 ms 才恢复峰值。作者主要在只剩一份副本时使用它，主动缩短数据脆弱窗口。

Figure 15 中 TPC-C 对网络恢复干扰较不敏感，改成每 2 ms 取 32 KB，可以约 65 秒补齐，而没有明显吞吐损失。恢复速度不是单一越快越好，要与当前剩余冗余和前台负载一起选择。

### 7.6 Figure 16：短租约不是只改一个超时数字

10 分钟压力实验关闭恢复、计数误过期。比较普通 RPC、UD、UD 加专用线程、再加高优先级／中断／不绑核。

共享队列下，甚至 100 ms 也常误判；专用线程改善后仍受 CPU 调度影响。完整方案可让 5 ms 在该实验中没有误判，正式其他实验保守采用 10 ms。1 ms 下仍受负载 RTT 和 0.5 ms 系统计时器分辨率限制。

“10 分钟未出现误判”是观测，不是对任意负载和未来硬件的零误判证明。

## 8. 相关工作、结论与文献边界

**§7–8，PDF 15–17 页／印刷页 68–70。**

2014 早期 FaRM 仍依赖 SSD 日志，未完整描述恢复；2015 版本使用 NVRAM、减少发往 backups 的消息、验证改用单边读，并展开恢复。两版不能混成一个不变实现。

论文分别与 RAMCloud 的并行数据恢复、Spanner 的复制事务、Sinfonia 的共享地址空间、HERD／Pilaf 的 RDMA KV、Silo／Hekaton 的单机内存事务比较。各系统的客户端布置、可靠传输、事务粒度、持久化与可用性目标不同；“某系统也用 RDMA”不足以预测相同性能。

结论强调的是协同设计：硬件移除了旧瓶颈，软件仍要减少消息、前台 CPU 和串行恢复。省去前台参与并不等于省掉义务；资源预留、精确成员、日志排空和恢复投票承担了这些义务。

FAQ 的“尚未投入生产”、公司为何发表论文、粗略小集群成本等属于历史课堂答疑和推测，不作为 2026 产品现状。其 Vertical Paxos 提法主要指外部配置协调配合 primary-backup，未阅读 FAQ 链接的原始 Vertical Paxos 全文。

### 迁移题：故障刚过 50 ms，能否停掉另一份副本做维护？

<details><summary>用 Figures 9–12 的两种时间回答</summary>

不能仅凭这个数字。图 12 的中位数说的是吞吐恢复到给定比例，而且起点是 CM 怀疑故障；它没有承诺某次运行在 50 ms 内恢复全部机器的冗余。要逐个检查受影响 region 当前副本、故障域、补复制进度及配置状态。图 9 中前台只花几十毫秒，完整补数据却是秒级，图 10 还可能是分钟级。

</details>

## 引用与阅读范围

- Aleksandar Dragojević、Dushyanth Narayanan、Edmund B. Nightingale、Matthew Renzelmann、Alex Shamis、Anirudh Badam、Miguel Castro，[*No compromises: distributed transactions with consistency, availability, and performance*](http://nil.csail.mit.edu/6.824/2021/papers/farm-2015.pdf)，SOSP 2015，DOI `10.1145/2815400.2815425`。PDF 17 页，对应印刷页 54–70，全文含文献表 40 项已读，未读条目所指外部全文。第一页个人／课堂复制许可不等于公开全文翻译授权，因此本文自主精读。
- 实际页面核验：PDF 2 页 Figure 1；3 页 Figures 2–3、配置元组；4 页 Figure 4；5 页 Tables 1–2、串行化点和持久屏障；6 页副本／通信公式、故障假设；7 页 Figure 5；8 页 Figure 6、事务 ID 与配置比较；11 页 Figures 7–8；12 页 Figure 11；13 页 Figures 9–10；14 页 Figures 12–15；15 页 Figure 16。本文没有转载这些原图。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-farm.txt)及 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/farm-faq.txt)全文已读。讲义 Last-Modified `2021-05-04`，FAQ `2021-04-30`，论文 `2021-01-22`；历史目录不证明讲义保持授课当天状态。课程自有文字 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 仅用于其自身。
