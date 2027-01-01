---
source: Patrick Hunt、Mahadev Konar、Flavio P. Junqueira、Benjamin Reed，ZooKeeper: Wait-free coordination for Internet-scale systems，USENIX ATC 2010；2021 课程指定 PDF 与 ZooKeeper FAQ
license: 未确认该 PDF 的全文翻译许可；本页为自主组织的论文精读与图表分析，不是全文译文。课程自有 FAQ 依 CC BY 3.0 US 署名，外链许可分别判断。
status: 完整阅读 PDF 1–14，含摘要、§1–7、致谢及参考文献表；实际查看 Figure 1–8、Table 1–3、锁伪代码及快照公式页面。完整读取 2021 讲义 269 行与 FAQ 245 行；引用的其他论文、外部文档及实现源码未读，未运行基准测试。
---

# ZooKeeper 论文精读：用小内核组合协调协议

**拿到第 12 号的等待者，刚刚收到“第 11 号消失”的通知。它能进临界区了吗？** 先在纸上写下队列 `10、11、12`，把 11 划掉。如果你的答案是“不一定”，下一步要解释：普通读既然会旧，重新读队列又为什么管用？

带着这两个问题，先读原文 §2.3 的顺序条件和 [第 6 页的锁配方](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper.pdf#page=6)。再反过来读 Figure 4：服务器如何让客户端有条件地修改节点，却又不必等每一条先前的写都实际改完内存？下文 §3、§5 分别给出推演，最后用 Table 1 检验这种分工付出了多少写吞吐。队列与版本序列为自拟例子，数表与模糊快照例子按原论文。

## 1. 论文要提供的是协调内核

### 1.1 为什么没有把所有协调需求做成服务器 API

应用需要配置管理、成员列表、角色竞争、锁、队列和屏障。一个选择是为每件事开发独立服务，另一个选择是服务器直接提供很多高层原语。论文选择第三条路：服务端只维护少量带顺序保证的对象，客户端组合出各种协议。

这让一种新协调方式不必以修改服务器为前提。它也避免在服务端把某个请求的完成直接绑定到另一个客户端释放锁上：慢客户端可以阻碍“等它释放锁的应用”，但不应卡住协调服务的基本请求处理路径。

这里的 **wait-free** 应按论文的对象接口语境理解。`create` 可以立即得到成功或节点已存在的结果；服务端没有一个必须等其他客户端释放后才返回成功的 `acquire` 调用。需要等待的逻辑交给客户端，并借助 watch 避免持续轮询。

这不意味着网络分区时每个请求都能完成，也不意味着用这些 API 写出的重试循环保证每个竞争者都在固定次数内成功。ZooKeeper 的写可用性仍依赖多数服务器正常通信。FAQ 给出了并发对象理论中 wait-free 的严格定义，但本页不把它扩写成一个已证明的、无故障假设的端到端进展定理。

论文也提到 universal object 与 Herlihy 层次，用于说明接口表达力。相关外部理论论文没有在本次通读范围内；这里保留其设计动机，不补造证明。

### 1.2 强的写，较弱的读，配上失效通知

论文 §2.3 的两个基本顺序条件是：状态更新线性一致；同一客户端全部请求遵守 FIFO。它将允许同一客户端同时有多个未完成请求的定义称为 A-linearizability，重点是**异步在途不取消客户端的提交顺序**。

普通读由本地副本处理，可以陈旧；会话读取的写前缀不能倒退。watch 再补上“先通知失效，再向该客户端展示失效事件之后的新状态”的约束。

这些条件如何支持 `ready` 发布协议，课堂已完整推演，见[中文译稿 50:00–63:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t3000)。本页不再按论文原段落重译这个例子，而把重点放在课堂没展开的配方、实现与评估。

## 2. 数据模型与 API：容易混淆的细节

### 2.1 Figure 1：树组织的是应用元数据

PDF 第 3 页 Figure 1 的根下面有 `/app1`、`/app2`，`/app1` 下有三个进程节点。这幅图表达的是名字空间和应用组织方式，不是服务器复制拓扑。每台 ZooKeeper 副本持有整棵数据树，而不是图中每个子树各在一台机器上。

每个 znode 可以保存数据；除 ephemeral 节点外还可以有子节点。数据采用整块读取／写入，不是通用文件系统的任意字节 I/O。论文实现默认每个 znode 的数据上限为 1 MB，可配置；系统把树放在内存中，目标是协调与配置的小数据，而不是代替大对象存储。

| 概念 | 生命周期或用途 | 不应混同 |
| --- | --- | --- |
| regular | 主动创建，主动删除 | 不是没有复制保护的临时缓存 |
| ephemeral | 创建它的会话结束时自动删除，也能显式删除 | 不等于 TCP 短暂断开就立即删除 |
| sequential 标志 | 名称追加同父节点下的递增序号 | 不是与前两种互斥的第三种生命周期 |
| 数据版本 | 用于发现对同一节点的更新，支持条件写 | 不是名称末尾的排队序号，也不是全局 zxid |
| zxid | 标识有序事务及客户端观察进度 | 不是指定读取历史快照的 API |

### 2.2 比“支持 watch”更重要的接口区别

`exists(path,watch)` 可以对尚不存在的路径注册关注；`getData(path,watch)` 则要求节点存在，否则不会建立同样的 watch。这一区别直接影响锁配方中“先检查，再等待”的竞态处理。

`getData` 返回数据及版本等元信息；`setData`、`delete` 的版本参数表达预期条件。版本为 `-1` 时，论文接口不做版本匹配。需要原子读改写时，不能随手把这个条件关掉。

所有方法有同步、异步形式；异步形式允许调用者做别的工作，也允许同时有多个请求在途，回调遵守客户端操作顺序。没有文件式的 `open/close` 句柄，每次操作带完整路径，减少服务端额外状态。

论文 `sync(path)` 的路径参数当时被忽略。它是把读推进到相关先前更新之后的屏障，不是把树同步到客户端磁盘。

### 2.3 watch 是一次性失效信号

论文中的 watch 触发一次就被移除，会话结束也会清除它。回调告诉应用“你缓存的认识可能过时”，并不包含每次变化的全部内容。

因此一次通知后，即使节点又改变三次，应用也不能要求收到三个额外通知。正确动作通常是重新读取最新内容，同时再注册 watch。它适合维护缓存有效性，不适合当成完整的变更日志。

连接状态事件也会通过回调通知应用，提醒它普通变化通知可能延迟。断连期间不能把“暂时没收到事件”当成状态没变的证明。

## 3. 客户端配方：本片没有讲完的部分

### 3.1 配置、会合点与成员表

**配置管理。** 启动参数给出配置 znode 路径；读配置时注册 watch；通知到达后重新读取并重新注册。应用必须自行决定旧配置何时停用，服务没有替应用透明维护任意内存缓存。

**Rendezvous，会合点。** 调度器决定进程启动位置时，客户端可能事先不知道 master 的地址和端口。先创建一个约定路径，把路径交给 master 与 workers；master 启动后写入联络信息，workers 读或等待更新。这是在位置确定之前先确定一个共同名字。

**成员表。** 每个成员在父目录下建立自己的 ephemeral 子节点，必要时附带地址与状态。列出子节点就得到当下可观察的成员列表，watch 子节点变化后重新读取。没有唯一成员名时，可以用 sequential 分配名字。

成员表反映的是**会话状态**，不是完美故障探测器。进程可能仍活着，只是与服务隔离；恢复连接后的进程必须处理原会话已经失效的事实。

### 3.2 最简单的锁：排他创建与失联清理

指定一个锁路径，竞争者尝试创建 ephemeral 节点。成功者持锁；节点已存在时，失败者观察其存在性并注册 watch，删除后再次竞争。持有者主动删除，或会话过期使节点自动删除，都能让后继继续。

这里有一个重要竞态：首次创建失败后，锁可能恰在设置 watch 之前被删除。不能不看 `exists` 的返回值就睡眠。如果 `exists` 已返回不存在，应直接重试竞争；若返回存在并设置好了 watch，才等待变化。用一次操作同时取得状态和关注资格，才不会落入“变化已发生，通知没注册”的空档。

这个算法的缺点是 **herd effect（惊群）**：锁一释放，所有等待者同时醒来、发送竞争请求，但最终只有一个胜出。

### 3.3 无惊群锁：排队，每个人只观察前驱

PDF 第 6 页的配方把一次竞争表示成一个 `EPHEMERAL|SEQUENTIAL` 子节点。其逻辑可以独立理解为：

1. 为自己创建一个带顺序编号的请求节点。
2. 读取该锁目录里的请求集合。
3. 若自己的编号最小，取得锁。
4. 否则找当前紧邻自己的较小编号节点，原子地检查它是否存在并设置 watch。
5. 它仍存在时等待；它已不存在或收到事件后，回到第 2 步重新判断。

释放时只删除自己的请求节点。排队者长期失联、会话过期后，其节点也会自动移除。

为什么一次陈旧列表不会让两个客户端都错误地认为自己最小？读列表在创建自己节点之后，FIFO 要求它至少包含自己的创建。所有编号比自己小的创建都在更早的写前缀里，不能有一个更小编号的创建后来才插到前面。陈旧视图可能保留一个实际已删除的前驱，导致多等或多读，而不是凭空越过一个仍然有效的早到竞争者。

**watch 触发不等于取得锁。** 例如 10 持锁，11 排队，12 观察 11；若 11 的会话先过期，12 会醒来，但 10 仍在。它必须重新列目录，转而观察仍挡在自己前面的节点。

<style>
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

<form class="rag-reel" id="predecessor-lock" tabindex="-1" aria-labelledby="predecessor-lock-title">
<div class="rag-toolbar">
<strong id="predecessor-lock-title">11 退出队伍，为什么 12 还要再等？</strong>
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
<figure class="diagram" id="predecessor-lock-full" title="全图 · 删的是中间人，不是队首。"><img src="assets/diagrams/predecessor-lock.svg" width="456" height="406" alt="11 消失后，12 通过重读改为观察 10" /></figure>
<p><strong>删的是中间人，不是队首。</strong>创建自己的请求后读目录。箭头从等待者指向它观察的前驱。12 醒来后改看 10，不能直接进入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="predecessor-lock-1" title="1 / 3　让每人只盯紧前一位。"><img src="assets/diagrams/predecessor-lock-1.svg" width="456" height="406" alt="初始目录 10、11、12 组成观察链" /></figure>
<p><strong>让每人只盯紧前一位。</strong>10 持有，11 看 10，12 看 11。若 10 正常释放，直接等它的只有 11。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="predecessor-lock-2" title="2 / 3　现在让 11 的会话先过期。"><img src="assets/diagrams/predecessor-lock-2.svg" width="456" height="406" alt="11 已过期，12 被唤醒，10 仍持有" /></figure>
<p><strong>现在让 11 的会话先过期。</strong>12 收到通知；服务并没说 10 已经释放。旧的目录清单已不足以作决定。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="predecessor-lock-3" title="3 / 3　回到列目录那一步。"><img src="assets/diagrams/predecessor-lock-3.svg" width="456" height="406" alt="目录只剩 10、12，12 转向 10" /></figure>
<p><strong>回到列目录那一步。</strong>若 10 仍在，12 检查并观察 10；若登记前又消失，检查返回不存在，就再读一次，不能睡死。</p>
</div>
</div>
</form>

这里省掉的是无谓唤醒。若十个等待者都盯 10，删除一次就会引来十次重新竞争；若每人只盯前驱，正常释放只唤醒紧邻者。代价是多维护请求节点，并在被唤醒后重新列目录。

### 3.4 读写锁与论文伪代码疑点

写锁请求等待所有编号更小的请求完成；读锁请求只需要等待编号更小的**写**请求。多个读者可以一起进入，因此一个写节点删除后唤醒一组读者是正确行为，并非必须消除的惊群。

**原文疑点：** 第 6 页 Read Lock 第 6 行写 `goto 3`，这样会继续使用旧的子节点集合 `C`。2021 FAQ 明确认为这是 bug，并给出外部配方入口。按本页读取的原代码与条件，等待结束后应回到获取 `C` 的第 2 步，再检查此前是否还有写节点；否则可能对已经删除的旧前驱反复检查，却永远不刷新列表。

这里不静默修正论文截图，也不声称已核验 FAQ 外链的实现；正文明确区分原文与校注。

### 3.5 双屏障与锁的边界

双屏障协调一段计算的开始与结束。参与者在屏障路径下注册；达到预定人数后建立 `ready`，让大家开始；结束时各自删除注册节点，等所有参与者退出后才完成屏障。

进入可观察 `ready`，退出可观察某个尚未退出的成员，收到事件后重新检查完整退出条件。仅等一个成员消失还不等于所有成员都结束。这是论文 §2.4 与 FAQ 对退出阶段的共同要点；应用还需要自己决定失败成员是否意味着计算成功或整体重试。

**编者推论：锁不是业务事务。** 若持锁者写完 A、尚未写 B 就崩溃，ephemeral 节点消失可以让新持有者进入，却不会撤销已经写出的 A。若旧持有者只是暂停或网络隔离，它甚至可能在会话过期后继续操作外部资源。涉及外部写入时，还需要资源端识别旧角色／旧世代，或让接任者检查与修复中间状态；仅有 ZooKeeper 锁节点的唯一性不足以证明外部业务原子性。该边界在官方讲义中提示，但本片未展开。

## 4. 三种生产应用与 Figure 2、3

论文 §3 把配方放进实际系统，而不是声称所有业务数据都存在 ZooKeeper 中。

| 应用 | 放进 ZooKeeper 的协调状态 | 业务系统仍负责的工作 |
| --- | --- | --- |
| Yahoo! Fetching Service | 配置、fetcher 状态、master 选举、健康服务定位 | 抓取网页与处理抓取结果 |
| Katta | master/slave 成员、分片分配、故障接任 | 分布式索引和分片处理 |
| Yahoo! Message Broker | topic 到 primary/backup 的映射、成员负载、管理开关 | 消息发布订阅及主备消息复制 |

**Figure 2，PDF 第 7 页。** 横轴是约三天的观测时间，刻度按小时标记；每个点统计一秒的操作数。读流量明显超过写流量。作者报告较繁忙时段读写比约 10:1–100:1。这解释了为什么优化本地读有价值，但不是所有协调应用的通用比例。

**Figure 3，同页。** broker domain 下分为 `nodes`、`topics`、`shutdown`、`migration_prohibited` 等。`nodes` 下的 ephemeral 节点记录活跃服务器及负载，`topics` 下的节点记录每个 topic 的 primary/backup。图中有控制开关、成员身份、路由信息三类数据，不应把它们都理解成同一种锁。

这些案例支持“一个小协调内核可以被多种应用复用”。它们并没有消除应用自己的复制、迁移、错误恢复等协议。

## 5. 实现精读：从请求到可恢复状态

### 5.1 Figure 4：客户请求与复制事务是两层对象

PDF 第 8 页 Figure 4 显示两条路径：写请求经过 Request Processor，变成事务 `txn`，再经过 Atomic Broadcast，最终修改 Replicated Database；读直接访问本地数据库。

关键不是简单地把原始 API 调用原封不动广播。leader 要按已经排定的写顺序计算**未来状态**，其中包括尚未应用到本地数据库的在途事务，然后把一次成功的条件写转成明确的状态赋值：新数据、新版本、新时间戳等。

为什么要看未来状态？如果两个请求都要求版本 4，而前一个已经被受理但还没应用，只检查当前数据库可能错误地让后一个也通过。请求预处理必须考虑前面已安排的更新。

<form class="rag-reel" id="prepared-versions" tabindex="-1" aria-labelledby="prepared-versions-title">
<div class="rag-toolbar">
<strong id="prepared-versions-title">数据库还停在 v4，为什么处理器已经按 v5 检查？</strong>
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
<figure class="diagram" id="prepared-versions-full" title="全图 · 把已经排定的赋值也算进去。"><img src="assets/diagrams/prepared-versions.svg" width="456" height="406" alt="已应用版本 4，处理器使用未来版本 5，B 进入错误事务" /></figure>
<p><strong>把已经排定的赋值也算进去。</strong>假设 A 的更新先进入处理器，B 紧随其后。处理器按前一项将产生的版本 5 来检查 B，不能再答应一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prepared-versions-1" title="1 / 3　相同前提。"><img src="assets/diagrams/prepared-versions-1.svg" width="456" height="406" alt="两封待处理请求要求相同版本" /></figure>
<p><strong>相同前提。</strong>内存数据库中该节点的版本是 4，A 和 B 各要求 4。当前没有比它们更早的在途更新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prepared-versions-2" title="2 / 3　先排入 A。"><img src="assets/diagrams/prepared-versions-2.svg" width="456" height="406" alt="A 受理后，未来版本前进到 5" /></figure>
<p><strong>先排入 A。</strong>A 条件满足，编译成设置明确新值和版本 5 的事务。数据库的应用线程可能还没走到它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prepared-versions-3" title="3 / 3　再排 B 的结果。"><img src="assets/diagrams/prepared-versions-3.svg" width="456" height="406" alt="处理器判定 B 失败，内存仍停在 4" /></figure>
<p><strong>再排 B 的结果。</strong>若按当前内存 v4 判断，B 会被错误接受。用预计状态得到版本冲突，把失败也放回有序处理路径。</p>
</div>
</div>
</form>

条件不满足或节点不存在时，可以产生 `errorTXN`。因此“写线性一致”不仅是给成功结果排序，还要使条件判断和失败结果也与所选顺序一致。

### 5.2 Zab 的交付顺序与稳定存储

论文把 Zab 的选主细节放在本文范围之外。本次没有读取单独的 Zab 论文，也不以 Raft 的选举细节补足它。

这里需要的性质是：同一 leader 发出的状态变化按发送顺序交付；新 leader 广播自己的变化以前，必须先接上前任已经确定的变化。事务所描述的新状态依赖之前的历史，不能随意跨 leader 重排。

客户端可连接任一服务器，写被转发到 leader。接收客户端请求的服务器，在交付相应状态变化后返回结果。服务器通过多数决定提议，`2f+1` 台容忍 `f` 台不可用是默认配置模型。

实现使用 TCP 帮助保持连接内消息顺序；不能因此取消崩溃恢复和跨连接的协议责任。提议日志与数据库恢复用的 write-ahead log 共用，避免同一消息为两个用途各落盘一次。事务确认涉及持久化，不能用“仅在内存收到了”替代。

Raft 的持久化、快照及客户请求协议继续见 [L5 共享课程资料](#/c/mit-6.824-2021/lec/lec05?v=materials)，这里只讨论 ZooKeeper 的不同表示。

### 5.3 Fuzzy snapshot：先允许快照混合，再用有序事务修复

精确快照对应同一个执行边界。ZooKeeper 则不锁住整棵树长时间等待复制完成，而是深度优先扫描，原子读取**每个节点**的数据和元数据。因此不同节点可能来自不同时间，快照整体未必对应历史上曾存在过的全局状态。

PDF 第 9 页的例子是：扫描开始时 `/foo=f1,version=1`，`/goo=g1,version=1`。随后依次提交：

1. `/foo ← f2, version=2`
2. `/goo ← g2, version=2`
3. `/foo ← f3, version=3`

扫描结果可能是 `/foo=f3`、`/goo=g1`。这个组合从未出现在真实有序执行中。它之所以仍可用，是恢复时保留并重放**从扫描开始起**的事务，而不是把混合快照直接作为完整服务状态开放。

事务记录的是“设置为确定的新值和新版本”，不是“再把当前数值加一”。按顺序重放上述事务，最终修复为 `/foo=f3`、`/goo=g2`。同一事务可能已体现在快照的一部分里，再执行仍能得到规定结果。

<form class="rag-reel" id="mixed-tree-replay" tabindex="-1" aria-labelledby="mixed-tree-replay-title">
<div class="rag-toolbar">
<strong id="mixed-tree-replay-title">为什么恢复时反而先把 f3 改回 f2？</strong>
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
<figure class="diagram" id="mixed-tree-replay-full" title="全图 · 先按列取快照，再按行重放。"><img src="assets/diagrams/mixed-tree-replay.svg" width="456" height="406" alt="真实状态中没有 f3、g1，顺序重放恢复 f3、g2" /></figure>
<p><strong>先按列取快照，再按行重放。</strong>上方是实际出现过的状态，紫色两格被扫描采入。下方从混合结果恢复。后缀数字一并表示这个例子里的新版本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mixed-tree-replay-1" title="1 / 4　早扫 goo，晚扫 foo。"><img src="assets/diagrams/mixed-tree-replay-1.svg" width="456" height="406" alt="混合快照采入末行 f3 和首行 g1" /></figure>
<p><strong>早扫 goo，晚扫 foo。</strong>起点先读到 g1，三个写都过后才读到 f3。把两格拼起来，对照上方，没有任何一行相同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mixed-tree-replay-2" title="2 / 4　重放第一笔。"><img src="assets/diagrams/mixed-tree-replay-2.svg" width="456" height="406" alt="恢复暂为 f2、g1" /></figure>
<p><strong>重放第一笔。</strong>从扫描开始保留的事务要求赋 f2、版本 2，不是把现值再加一。暂时覆盖已扫到的 f3 是允许的。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mixed-tree-replay-3" title="3 / 4　重放第二笔。"><img src="assets/diagrams/mixed-tree-replay-3.svg" width="456" height="406" alt="中间状态 f2、g2" /></figure>
<p><strong>重放第二笔。</strong>把另一列也赋到 g2、版本 2。现在虽然是历史上出现过的一行，却还不能停。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mixed-tree-replay-4" title="4 / 4　最后一笔补回 f3。"><img src="assets/diagrams/mixed-tree-replay-4.svg" width="456" height="406" alt="重放完成，两列为 f3、g2" /></figure>
<p><strong>最后一笔补回 f3。</strong>按原顺序再赋 f3、版本 3。两列都到达确定的恢复终点，才有正确的可见状态。</p>
</div>
</div>
</form>

需要同时满足三个条件：事务是这种可重复应用的状态变化；重放保持原顺序；日志保留范围覆盖快照期间的变化。单说“我的操作幂等”，不足以证明任意混合快照都能恢复。恢复中间值也不应暴露给客户端。

这与“客户端重发请求要不要去重”不是同一问题：原始请求可能有非幂等语义，服务器编译出的事务才是这里讨论的幂等对象。FAQ 对客户请求编号、去重和流水线跨选主的具体实现使用了推测语气；本页不把这些推测升级成已读源码事实。

### 5.4 本地 watch、会话进度和 sync

服务处理一个写变化时，触发并清除相关 watch；论文描述这条执行路径不会与其他读写并发交错，从而维护通知次序。watch 由客户端所连接的服务器本地管理，不是每个 watch 都要广播给所有副本。

每次读响应附上服务器最后看到的事务 zxid，心跳也包含进度。客户端改连另一服务器时，新服务器检查自己的状态是否至少达到客户端已经观察到的位置；落后就不能立即恢复这个会话。这是“换副本也不能后退”的论文依据，比课堂逐读携带最后一次写编号的草图更具体。

如果 A 写完后，通过应用自己的消息通道告诉 B“配置好了”，这条外部消息不会自动提高 B 的 ZooKeeper 会话进度。B 要确保看见这次变化，需要额外同步；论文给出 `sync` 后读的办法。

论文 §4.4 说 `sync` 在 leader 的先前待处理写之后排序，再沿 leader 到服务副本的队列推进。在没有正常事务可证明 leader 仍有效时，概念上需要提交空事务来确认；论文又说明其当时实现使用超时配置，让 leader 在 follower 放弃它以前先意识到自己失效，从而省略该空事务。

**边界：** 这是这篇 2010 论文描述的实现和时间假设，不是对所有 ZooKeeper 版本的接口承诺，也不是纯异步模型下“随便问旧 leader 就安全”的证明。学习无时间假设的 Raft 读方案请见 L5 §8.3，不复制到这里。

会话超时由 leader 统一判断：在超时时间内若集群没有服务器收到该 session 的活动，便认为它失效。论文客户库在空闲达到 `s/3` 时发心跳，`2s/3` 没听到服务器时尝试切换。它们是论文实现参数，不是本路线实验需要照搬的常数。

## 6. 评估：吞吐、延迟与协调开销是不同指标

### 6.1 先固定实验条件

论文 §5 的机器是双核 Xeon 2.1 GHz、4 GB 内存、千兆网络、两块 SATA 硬盘；不是课堂粗算所假设的 SSD。日志与快照分别写到两块盘。

饱和测试用 35 台机器模拟 250 个客户端，每个客户端至少保持 100 个异步请求在途，每次读写 1 KB。服务端还限制总在处理请求数量，实验配置为 2,000，避免无限排队耗尽内存。客户端每 300 ms 提交完成计数，论文按 6 s 采样。

因此，这组结果是有大量并发工作的系统吞吐，不是单客户端同步调用的往返能力；也不是今天某个 ZooKeeper 发行版的复测。

### 6.2 Figure 5 与 Table 1：加副本不等于给所有工作加速

PDF 第 10 页 Table 1 的两个极端如下，单位为操作／秒：

| 服务器数 | 全读 | 全写 |
| --- | ---: | ---: |
| 3 | 87,000 | 21,000 |
| 5 | 165,000 | 18,000 |
| 7 | 257,000 | 14,000 |
| 9 | 296,000 | 12,000 |
| 13 | 460,000 | 8,000 |

<form class="rag-reel" id="read-write-table" tabindex="-1" aria-labelledby="read-write-table-title">
<div class="rag-toolbar">
<strong id="read-write-table-title">三台加到十三台，为什么容量没有同一个倍率？</strong>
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
<figure class="diagram" id="read-write-table-full" title="全图 · 同一张表，两种极端负载。"><img src="assets/diagrams/read-write-table.svg" width="456" height="406" alt="纯读 87 到 460，纯写 21 到 8，单位千次每秒" /></figure>
<p><strong>同一张表，两种极端负载。</strong>按 Table 1 重画，数值单位为千次每秒。两组都从零起，但比例不同；只在同组内比长度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-write-table-1" title="1 / 3　全是本地读。"><img src="assets/diagrams/read-write-table-1.svg" width="456" height="406" alt="五种规模的纯读分别为 87、165、257、296、460" /></figure>
<p><strong>全是本地读。</strong>三台到十三台，460 除以 87 约为 5.29。并行读增加，不能据此把任意混合负载也乘 5.29。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-write-table-2" title="2 / 3　全是有序写。"><img src="assets/diagrams/read-write-table-2.svg" width="456" height="406" alt="纯写分别为 21、18、14、12、8" /></figure>
<p><strong>全是有序写。</strong>十三台纯写只有三台的约 38%。队伍更大，广播和协调开销也更大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-write-table-3" title="3 / 3　回来选指标。"><img src="assets/diagrams/read-write-table-3.svg" width="456" height="406" alt="纯读上升而纯写下降" /></figure>
<p><strong>回来选指标。</strong>读多的配置分发服务与写密集的计数器不能照抄同一个扩容决策。混合吞吐要看 Figure 5 的实测曲线。</p>
</div>
</div>
</form>

Figure 5 画出中间读写比例，纵轴为便于阅读被限制到 90,000；不能拿超出图框的曲线端点估算纯读性能。大约 60% 读占比附近，三副本曲线开始被更大配置超过，说明要根据负载结构选择副本数。

全读收益来自本地并行执行；全写仍由同一个有序广播域约束，副本更多反而增加工作。写扩展可以考虑多个独立 ensemble 分担数据，但这不等于同一 ensemble 自动拥有跨分片事务。

### 6.3 Figure 6、7：为什么单独的广播测速不等于服务吞吐

**Figure 6，PDF 第 11 页。** 强制所有客户端连接 leader 后，读多时的吞吐明显降低。连写多时也变差，因为接待客户端占用了 leader 的 CPU 和网络资源，与广播协调争抢资源。

**Figure 7，同页。** 隔离原子广播组件、直接在 leader 生成事务，吞吐高于完整 ZooKeeper，且随 ensemble 变大而下降。图中的误差条是最小值到最大值，不是标准差。论文指出此时 CPU 成为瓶颈；完整服务还要做客户端通信、ACL 检查、请求到事务的转换、序列化与复制。

因此，“性能差距都是磁盘”并不符合这组实验。批量减少落盘成本后，别的资源会成为瓶颈。

### 6.4 Figure 8：故障恢复图不能证明从不停顿

同页 Figure 8 用五台服务器、30% 写负载，依次注入 follower 故障及恢复、leader 故障、两台 follower 故障及恢复、再次 leader 故障和恢复。

失去一个 follower 仍有多数，所以服务可以继续推进，但丢掉它承担的读容量；leader 故障会带来更明显的低谷。论文报告观察到的选举少于 200 ms，并提醒采样较粗，短暂停顿未必表现成一个“吞吐恰为零”的采样点。

实际图像在两次 leader 故障附近都有接近横轴的尖锐低谷。因此不能从作者“没有观察到零吞吐”的文字进一步推断“完全没有服务中断”。这是时间聚合图，不是每个请求的延迟追踪。

恢复后的吞吐不一定立刻回到原值：客户端只有连接断开才迁移，导致负载重新分布不均。新客户端加入、旧客户端离开会逐渐改变这种分布，不能假定恢复机器马上平均接到流量。

### 6.5 Table 2、3：等待与应用结构会限制可用吞吐

**Table 2，PDF 第 12 页。** 一个 worker 循环创建节点、等待完成、异步删除，再创建下一个节点；每个 worker 总计创建 50,000 个节点。三副本时，1／10／20 个 worker 分别约为 776／2,074／2,740 次 create 每秒。单 worker 的倒数可用来理解平均请求延迟，论文报告约 1.2 ms；九副本约 1.4 ms。

这些数值与饱和测试的 21,000 写／秒并不矛盾：客户端的等待模式不同，统计的还是 create，而不是所有基础操作之和。论文和 Chubby 已发表数据的比较也不是同硬件、同负载的严格对照，不能当作永久倍数结论。

**Table 3，同页。** 测试 50／100／200 个客户端，依次进入并退出 200／400／800／1,600 个双屏障。例子包括：50 客户端、200 屏障平均 9.4 s；100 客户端、800 屏障 55.9 s；200 客户端、1,600 屏障 234.4 s。每项是五轮的平均完成时间，单位为秒。

作者观察到时间随屏障数、客户端数大致增长。折算为基础 ZooKeeper 操作，约 10,700–17,000/s；读写比约 4:1，却没有达到相同比例下饱和图中的 40,000/s 以上。原因是屏障本来就要求客户端互相等待，服务有能力处理更多请求，不意味着应用此刻能提供更多并行工作。

## 7. 相关工作与结论的适用范围

论文 §6 不是给系统排名，而是在定位不同选择：

- **Chubby** 以锁和强同步为中心，缓存管理、客户端接入方式与 ZooKeeper 不同；这里比较的是论文所述年代的设计。
- **ISIS、Horus、Ensemble、Totem** 提供群组通信及容错背景；ZooKeeper 不向客户端暴露内部 ensemble 通信，并采用 TCP，避免依赖特定网络广播拓扑。
- **Paxos／状态机复制** 提供共识与复制基础；ZooKeeper 将共识日志和应用恢复日志的用途结合。
- **Boxwood、Sinfonia、Dynamo** 展示高层存储原语、mini-transactions、弱一致 KV 等其他选择。ZooKeeper 聚焦全复制的小型应用元数据，不承诺取代这些系统。
- **AFS** 的缓存回调提供 watch 的思想背景；**DepSpace** 和相关 BFT 工作提醒我们，崩溃容错与拜占庭容错的威胁模型不同。校验和与合理性检查不等于完整 BFT 协议。

§7 的核心结论是：较弱的普通读取语义，并不必然使协调 API 无用。只要写序、每客户端顺序、条件更新和通知顺序设计得当，客户端可以组合出有用的强原语，同时把大量读取留在本地。

成功的关键也构成适用边界：应用必须理解这些保证，不能把“协调服务可靠”直接推成“所有业务操作已经有原子性”；高吞吐建立在目标负载与并发方式上，不能脱离读写比例和客户端等待结构。

## 8. 合上论文，再让队列变一次

### 12 读到旧列表，会把活着的 10 漏掉吗？

<details><summary>列出必须出现过的三个创建事件</summary>

同一锁目录里，先创建 10，再创建 11，最后创建 12。12 在本会话创建成功后才列目录，FIFO 至少覆盖自己的创建，不能跳过较早的 10。若 10 仍有效，旧列表至多多留一个已经删除的 11；检查它时若发现不存在，就再列一次。前提是 12 的会话也仍有效，且不把已删除再创建的另一个请求混作旧身份。

</details>

### 等待者换成读者 11、12，10 是写者，为什么同时唤醒两人反而合理？

<details><summary>分清写锁前驱和读锁前驱</summary>

两个读者都只受更早写请求阻挡。10 释放后，若前面没有其他写者，二者都能读。只唤醒 11 再让 12 等它释放，会把本来可以并发的读者强行串行化。醒来后仍要刷新集合，这也是上文 `goto 3` 校注的缘由。

</details>

### 把模糊快照中的赋值事务换成“加一”能否原样重放？

<details><summary>用一格就能构造反例</summary>

不能。若扫描已读到加一后的 9，再重放一次原始自增会得到 10。记录目标值 9 与目标版本的赋值，按保留范围顺序重放，才能覆盖扫描中已经看见的变化。这个结论不替客户重试解决去重问题。

</details>

## 引用与来源

- Patrick Hunt、Mahadev Konar、Flavio P. Junqueira、Benjamin Reed，*ZooKeeper: Wait-free coordination for Internet-scale systems*，USENIX ATC 2010，[2021 课程指定 PDF](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper.pdf)。实际阅读 PDF 1–14 的全部文字，含致谢与参考文献表；阅读文献表不意味着已读其中 31 项外部作品。
- 图表实际查看范围：第 3 页 Figure 1；第 7 页 Figure 2、3；第 8 页 Figure 4；第 10 页 Figure 5、Table 1；第 11 页 Figure 6–8；第 12 页 Table 2、3；另查看第 6 页锁／读写锁伪代码、第 9 页快照事务与 sync 说明。没有在站点转载论文页面。
- [2021 ZooKeeper FAQ](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper-faq.txt)，245 行完整读取；[2021 路径讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-zookeeper.txt)，269 行完整读取。讲义仍保留 2020 L8 标题；FAQ 的 Last-Modified 为 2021-03-18，不能仅据同日日期判定其在上课前还是课后形成。
- 课堂已展开的计数器、ready 与本地读反例见[中文译稿](#/c/mit-6.824-2021/lec/lec09?v=draft)；Raft 共享阅读仍在 [L5](#/c/mit-6.824-2021/lec/lec05?v=materials)，可对读其中第 6 节「快照」与第 8 节「客户请求」；Raft 论文 §6 成员变更不在指定阅读内。
- 论文的公开下载、开源项目身份与课程网站许可都不自动构成 PDF 全译授权。本页采用自主精读。没有读取外链 Zab／Chubby／Herlihy 论文、配方页面及 ZooKeeper 源码，没有运行性能或故障实验。
