---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 14: Spanner；视频 ID ZulDvY429B8，英文原语言自动字幕
video: Lecture 14: Spanner · 97:09 · MIT 6.824: Distributed Systems · 上传日期 2021-04-15
license: 本视频独立查询得到 Creative Commons Attribution license (reuse allowed)；具体 CC 版本未明。本文为自主中文逐段整理译述。
status: 全部 2326 条字幕已按真实顺序文本阅读，整理为 36 段，含课后问答；据原片核对算式、返场改号和区间上下界；未核音。46:24–53:43 左右有分组切换与稀疏字幕，不能恢复分组讨论。字幕区间并集有 160 处空隙共 650.364 秒，最长 81 秒，不能据此判断静音。字幕末尾 97:07.840，距整数片长尚有 1.160 秒。
---

# L14 中文译稿：Spanner

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
</style>

这堂课先故意不画时间戳，等锁和提交都讲完，再回头问：如果只读请求要绕开它们，怎样选一个不漏数据的时刻？板书旁是编者的读图提示；原讲把两笔事务的下标写反过，下面保留改号前后的原图。

## 跨地域的事务先落在哪些组上？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 在广域网上提供事务，重点是怎样让读更快

讲师向不同时区的同学问好。今天讨论 2012 年的 Spanner 论文。论文虽然已有几年，系统仍在实际使用和持续开发中。

Spanner 最吸引人的地方是支持**广域分布式事务**：数据可以分散到不同服务器、不同数据中心乃至世界不同地点，程序员仍然可以发起事务。发生故障时，一个事务的修改要么整体生效，要么整体不生效；并发执行还要满足可串行化。这是很强、也很方便的编程抽象。

困难首先来自物理距离。跨美国或跨洲传送消息需要几十毫秒，不能靠更聪明的代码消除光速限制。因此读写事务确实昂贵，Spanner 采用上节课讲过的两阶段锁和两阶段提交，而参与者本身是 Paxos 复制组。

系统同时努力让只读事务很便宜：只读事务可以在某个数据中心的副本上执行，论文末尾的测量显示读的延迟比读写提交低约一个数量级。今天主要解释两项技术：数据库里的快照思想，以及支持广域快照的同步时钟。时钟并非完全一致，所以算法还必须处理误差。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–05:00 课程安排与今天的取舍

讲师说，Spanner 在 Google 内部和云服务中都有人使用，并以 Gmail 后端为可能的使用场景举例。

<section class="lecture-slide rag-ppt" id="s0225" aria-labelledby="s0225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0225-original" title="课堂板书 03:45 · 先沿读写、只读两行分开读"><img src="assets/screen/mit-6824-14-t0225.webp" width="1703" height="956" alt="课堂板书 03:45：Spanner 2012 的广域事务、读写和只读路径提要。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=225" title="从 03:45 打开原片（新标签页，原站可能有声音）" aria-label="从 03:45 打开原片（新标签页，原站可能有声音）"><time>03:45</time></a></div></header>
<div>
<h4 id="s0225-title">先沿读写、只读两行分开读</h4>
<p>第一行把 2PC、2PL 和 Paxos groups 并排写在 R/W 后；第二行 R/O 后面是快照与同步时钟。接下来的问题是怎样让两条路径仍像同一个数据库。</p>
</div>
</div>
</div>
</section>

接着是当时的课程安排：长周末临近，Lab 4A 相对没那么重；下周取消一次课，把时间留给实验；提交安排也有所放宽，希望大家可以休息，不必整个周末都调试。

这篇论文很复杂，因为系统包含许多互相影响的组件。今天不逐节讲完整论文，而是选出与 6.824 最相关的几条主线。讲师提到自己也花了几年调整讲法，试图把这些机制解释得更清楚，欢迎随时提问。

> **版本校注：** 这里是 2021 年的课程安排，不是当前学习路线的截止日期。Spanner 和事务用于拓展理解；2026 Lab 5 A–C 不要求实现这里的跨分片事务协议。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–08:00 一个分片对应一个跨数据中心复制组

先画一个简化部署：三个数据中心 A、B、C，可以位于不同地方。把数据库划成分片，例如一片保存键 `a–m`。同一个分片在各数据中心都有副本，这几个副本构成一个 Paxos 组。

可以借助已经做过的复制 KV 实验理解：原来几台 KV 服务器都运行在自己的机器上，现在把它们分散到不同数据中心。写通过复制日志达成一致，各副本按日志更新状态。

<section class="lecture-slide rag-ppt" id="s0435" aria-labelledby="s0435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0435-original" title="课堂板书 07:15 · 绿色轮廓跨过三个数据中心"><img src="assets/screen/mit-6824-14-t0435.webp" width="1703" height="956" alt="课堂板书 07:15：三个机房中相同的键范围通过绿色 Paxos group 轮廓连接。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=435" title="从 07:15 打开原片（新标签页，原站可能有声音）" aria-label="从 07:15 打开原片（新标签页，原站可能有声音）"><time>07:15</time></a></div></header>
<div>
<h4 id="s0435-title">绿色轮廓跨过三个数据中心</h4>
<p>A、B、C 的大框各有一个 a–m 小框。绿色轮廓圈在同一个键范围的三份拷贝外面，而不是圈住同一机房里的所有数据。</p>
</div>
</div>
</div>
</section>

另一个分片保存 `n–z`，它组成另一个独立的 Paxos 组。不是把所有数据放入一个庞大的全局复制日志，而是让每个分片有自己的复制组。

> **术语校注：** 自动字幕反复将 Paxos 识别成 taxes、packages 等，将 shard 识别成 chart；此处统一按论文术语整理。2021 Lab 3 是复制 KV，与本路线 2026 Lab 4 主题对应。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–11:00 分片、复制和就近访问各自带来的收益

分片主要用于并行：两个事务若访问互不相交的分片，就有机会独立执行。跨数据中心复制则用于容错，例如一个数据中心整体失效，其他副本仍可继续服务。

Paxos 与 Raft 一样，只要能够取得多数即可推进，所以正常路径不必受最慢副本完全拖累。一个特别远、特别慢或者已经故障的数据中心，不一定决定每次操作的延迟。

还有一个目标是把副本放到使用它的客户端附近。这里的“客户端”通常是 Google 某项服务的后端服务器，不是最终用户的浏览器。例如 Gmail 服务端在同一数据中心访问 Spanner，而用户在外部访问 Gmail。

如果只读事务可以直接读取附近的副本，不必为每次读取跨洲通信，延迟就有明显优势。这是后面要实现的目标，并不是现在已经证明成立的性质。

<section class="lecture-slide rag-ppt" id="s0615" aria-labelledby="s0615-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0615-original" title="课堂板书 10:15 · 加上 n–z 后，数清楚几个组"><img src="assets/screen/mit-6824-14-t0615.webp" width="1703" height="956" alt="课堂板书 10:15：同一部署上加第二个分片，底部列出并行、容错与局部访问。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=615" title="从 10:15 打开原片（新标签页，原站可能有声音）" aria-label="从 10:15 打开原片（新标签页，原站可能有声音）"><time>10:15</time></a></div></header>
<div>
<h4 id="s0615-title">加上 n–z 后，数清楚几个组</h4>
<p>第二个键范围在三地各有一份，图下方分行写出 parallelism、每片 Paxos 以及靠近客户端的副本。分片数、每片副本数和本地距离是三件事。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）">11:00</a>–13:00 三个同时存在的正确性挑战

第一个挑战是本地读：本地副本不一定已经收到最近的更新，但我们又不想像 ZooKeeper 那样通过放宽普通读的一致性来解决问题。

第二个挑战是跨分片事务。一次银行转账可能从分片 A 上的账户扣款，向分片 B 上的账户加款；这两件事仍应属于同一个事务。

第三个挑战是读写事务和只读事务共同形成一致的历史。只读事务不能看到另一个事务的一半修改，而且系统还要满足比单纯可串行化更强的实时顺序要求。

讲师先处理较熟悉的读写事务：两阶段锁负责并发隔离，两阶段提交负责多个参与者的一致决定；然后再集中研究快速只读事务。

## 读写事务：把加锁和提交决定交给谁？

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=780" title="从 13:00 打开原片（新标签页，原站可能有声音）">13:00</a>–16:00 客户端先读和计算，把写暂存在本地

<section class="lecture-slide rag-ppt" id="s0795" aria-labelledby="s0795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0795-original" title="课堂板书 13:15 · 就近读留下的三道题"><img src="assets/screen/mit-6824-14-t0795.webp" width="1703" height="956" alt="课堂板书 13:15：Challenges 三行分别问本地副本、跨分片事务与串行化。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=795" title="从 13:15 打开原片（新标签页，原站可能有声音）" aria-label="从 13:15 打开原片（新标签页，原站可能有声音）"><time>13:15</time></a></div></header>
<div>
<h4 id="s0795-title">就近读留下的三道题</h4>
<p>第一行的 local replica 和 latest write 放在一起，正是难点。另两行把问题扩大到跨分片事务和可串行化：不能每片各自给出看似合理的答案就结束。</p>
</div>
</div>
</div>
</section>

简化图里有一个客户端、分片 A 和分片 B。客户端内部的事务库组织整个操作；这里仍是使用 Spanner 的服务端进程。

以两个账户 `x`、`y` 的转账为例。客户端先读取 `x`，再读取 `y`，它们分别位于两个分片。相关分片为这个事务取得记录的锁，并在锁表里记下事务身份。

此时先不讨论时间戳，因为读写事务的隔离主要由锁来建立。时间戳会在稍后把快速只读事务接进来时发挥关键作用。

字幕里“给 x 加一”和“给 x 减一”先后换了方向。稍后板书落成 `x=x−1, y=y+1`，以下按这一方向理解；总额不变。客户端完成读取后在本地计算，并缓存待写值，直到请求提交才把写交给系统。

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–18:00 读写事务的读访问 leader，普通读锁不逐次复制

图上一个分片的竖线实际代表整个 Paxos 组。读写事务里的读发给该组的 leader，由 leader 管理锁表；不能把这类读与稍后讨论的无锁只读事务混为一谈。

<section class="lecture-slide rag-ppt" id="s1075" aria-labelledby="s1075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1075-original" title="课堂板书 17:55 · 把两次读送往各自的 leader"><img src="assets/screen/mit-6824-14-t1075.webp" width="1703" height="956" alt="课堂板书 17:55：客户端读 x、y，两个分片旁各画了一张锁表。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1075" title="从 17:55 打开原片（新标签页，原站可能有声音）" aria-label="从 17:55 打开原片（新标签页，原站可能有声音）"><time>17:55</time></a></div></header>
<div>
<h4 id="s1075-title">把两次读送往各自的 leader</h4>
<p>标题里特意写了暂不考虑时间戳。C 的两条箭头一短一长，分别接到 SA 和 SB；旁边小表里 x、y 对着 C，表示本事务的锁归属。</p>
</div>
</div>
</div>
</section>

普通读锁表不是每取得一把锁就通过 Paxos 复制一次。这样读路径比较快，但如果 leader 在事务尚未进入可恢复的准备状态前故障，相关锁信息可能丢失，事务就要中止或重试。

> **口误校注：** 此段字幕一度出现“执行 read-only transaction 时联系 leader”，上下文正在讲读写事务内部的读。后面 83 分钟后的问答也专门澄清这个区别。不能把这句话扩成“所有只读事务都必须走同一条路径”。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–20:00 为什么协调者也要复制

计算完成后，客户端发起提交。系统选择一个事务协调者 TC，它同样由一个 Paxos 组承担。

<section class="lecture-slide rag-ppt" id="s1155" aria-labelledby="s1155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1155-original" title="课堂板书 19:15 · 缓存的算式终于落在客户端这一列"><img src="assets/screen/mit-6824-14-t1155.webp" width="1703" height="956" alt="课堂板书 19:15：读写图补入两个余额算式与由 Paxos 支撑的 TC。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1155" title="从 19:15 打开原片（新标签页，原站可能有声音）" aria-label="从 19:15 打开原片（新标签页，原站可能有声音）"><time>19:15</time></a></div></header>
<div>
<h4 id="s1155-title">缓存的算式终于落在客户端这一列</h4>
<p>看 C 下方的两行：板上最后写成 x 减一、y 加一。中间刚插入 TC，旁边的 Paxos 说明连记录共同决定的角色也可以复制。</p>
</div>
</div>
</div>
</section>

上节课的两阶段提交有一个痛点：参与者已经答应准备好、并且还持有锁，但协调者突然故障。参与者不能擅自决定提交或中止，只能等待协调者恢复；等待期间，其他事务也可能被锁挡住。

把协调者状态复制到 Paxos 组，可以让单台协调者机器的故障不再意味着整个协调角色消失。新的 leader 可以继续处理已经记录的事务状态。

课堂在消息示意图中把协调者画成向分片发送更新的中心。图的重点是角色和准备／决定关系；论文的实际客户端发送方式见课程资料 §4。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 prepare 与 commit 都是需要复制的状态变化

参与者取得写锁，必要时把原来的读锁提升为写锁，准备应用修改，但还不能把“准备好”误认为事务已经提交。

进入 prepared 状态是一个重要承诺。参与者之后即使故障，也必须能够恢复这份承诺，因此准备记录、需要恢复的锁及事务状态要通过 Paxos 保存到组内副本。准备妥当后，参与者向协调者回答同意。

<section class="lecture-slide rag-ppt" id="s1275" aria-labelledby="s1275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1275-original" title="课堂板书 21:15 · 准备时要留下的状态"><img src="assets/screen/mit-6824-14-t1275.webp" width="1703" height="956" alt="课堂板书 21:15：向两个参与组准备，SB 旁写下 2PC 状态和锁要复制。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1275" title="从 21:15 打开原片（新标签页，原站可能有声音）" aria-label="从 21:15 打开原片（新标签页，原站可能有声音）"><time>21:15</time></a></div></header>
<div>
<h4 id="s1275-title">准备时要留下的状态</h4>
<p>两条斜线从 TC 指向参与者。右下把 prepared、Paxos write、2PC state、locks 叠写在一起：这些才是接班者不能忘掉的未决事务信息。</p>
</div>
</div>
</div>
</section>

协调者收齐同意后作出提交决定，也必须先把决定记录到自己的 Paxos 组。参与者可能稍后回来询问最终结果，所以这个决定不能只留在一台机器的内存里。

在当前暂时省略时间戳的讲法里，协调者持久记录决定就是所强调的提交点。随后它通知各参与者；参与者记录结果、完成修改并释放锁，最后清理事务状态。

讲师再次说明，这里可以把 Paxos 当作承担与实验中 Raft 相近职责的复制层。Spanner 的设计早于 Raft，并不是说两个协议的消息细节完全相同。

> **边界校注：** 后面的 commit wait 还会约束何时允许数据可见和对外完成；“已记录 commit 决定”不能直接等同“此刻可无条件回复成功”。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–25:00 问答：到底复制了哪些锁

目前的读写事务方案与上一讲相比，最大的变化是参与者和协调者都由高可用复制组承担。

**问：每个分片都在复制整个锁表吗？**

答：不是每次锁表变化都复制。进入 prepare 时，要复制恢复两阶段提交所需的锁和状态。

<section class="lecture-slide rag-ppt" id="s1465" aria-labelledby="s1465-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1465-original" title="课堂板书 24:25 · 回票、决定、释放不是同一步"><img src="assets/screen/mit-6824-14-t1465.webp" width="1703" height="956" alt="课堂板书 24:25：跨组写流程全图，下方新增提交、释放与返回箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1465" title="从 24:25 打开原片（新标签页，原站可能有声音）" aria-label="从 24:25 打开原片（新标签页，原站可能有声音）"><time>24:25</time></a></div></header>
<div>
<h4 id="s1465-title">回票、决定、释放不是同一步</h4>
<p>中间的两条 OK 朝左回到 TC，下面的 commit 再向右走，参与者列尾写着 release locks。对比上方两张读锁小表，不能把整张表的每次改动都当作一条 Paxos 写。</p>
</div>
</div>
</div>
</section>

**追问：还没进入 prepared 的事务，它们的锁会在故障后丢失吗？**

答：会。这类事务不能假装自己仍然持有原来的锁继续执行；参与者要向协调者说明无法参与，让事务中止。

> **编者校注：** 复制提高了协调角色的可用性，但不是证明 2PC 在任意故障下都不阻塞。相关复制组失去多数时，进展仍可能停住。

## 只读事务：怎样拿到同一个时间的快照？

<span class="lecture-point" id="t1500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）">25:00</a>–27:00 只读事务希望省掉什么

只读事务只执行读，没有写，而且很常见。Spanner 希望它们从附近的分片副本读取，不加锁，不运行两阶段提交，也不为了每次读进行广域协调。

不加锁尤其重要：长时间的只读事务不会因为持有读锁而阻止写事务更新数据。若上述路径能正确实现，大部分通信就局限在本数据中心。

<section class="lecture-slide rag-ppt" id="s1605" aria-labelledby="s1605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1605-original" title="课堂板书 26:45 · 为了快，准备拿掉哪些操作"><img src="assets/screen/mit-6824-14-t1605.webp" width="1703" height="956" alt="课堂板书 26:45：Read-only transactions 页列出本地读、不加锁和不做两阶段提交。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1605" title="从 26:45 打开原片（新标签页，原站可能有声音）" aria-label="从 26:45 打开原片（新标签页，原站可能有声音）"><time>26:45</time></a></div></header>
<div>
<h4 id="s1605-title">为了快，准备拿掉哪些操作</h4>
<p>no lock 和 no 2PC 都列在本地只读路径下面。右侧却用箭头引出 consistency：省掉这些消息后，仍要解释一次读取为什么没有跨过半个事务。</p>
</div>
</div>
</div>
</section>

课堂用论文 Tables 3、6 说明数量级差异：写提交可能在十几到上百毫秒，读可能在一到十毫秒左右。接下来真正的难题是：省下通信和锁之后，怎样仍然保证正确？

> **测量校注：** 两张表不是同一实验环境；Table 6 的“all reads”也不是等价于一个完整多读事务的延迟，见课程资料 §8。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00 可串行化还不够，要遵守已经发生的先后

可串行化要求存在一个逐个执行事务的等价顺序。例如两笔转账之间插入一笔查询余额的只读事务，查询应当看到前一笔转账的全部效果，不看到后一笔的效果，而不是各看到一半。

外部一致性再加上真实时间约束：如果事务 T1 已经完成，事务 T2 才开始，那么 T2 必须排在 T1 后面，观察到 T1 的效果。

讲师把它与线性一致性联系起来：此前多在单个读写操作层面谈线性一致性；现在把整个事务视为操作单位。可以理解为可串行化加上实时先后，亦即严格可串行化。

<section class="lecture-slide rag-ppt" id="s1785" aria-labelledby="s1785-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1785-original" title="课堂板书 29:45 · 两条正确性标准，不是两个叫法"><img src="assets/screen/mit-6824-14-t1785.webp" width="1703" height="956" alt="课堂板书 29:45：Correctness 页将 Serializable 与 External consistency 分行列出。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1785" title="从 29:45 打开原片（新标签页，原站可能有声音）" aria-label="从 29:45 打开原片（新标签页，原站可能有声音）"><time>29:45</time></a></div></header>
<div>
<h4 id="s1785-title">两条正确性标准，不是两个叫法</h4>
<p>上面长线把 R/O 放进 R/W 的次序里；下面写的是若 T1 在 T2 之前结束且 T2 随后才开始，T2 要观察到前者的效果。这里的先后要靠外部真实事件判定。</p>
</div>
</div>
</div>
</section>

这里的“看到写入”应结合串行语义理解；若后续事务又覆盖同一个键，读取可能返回更新的版本，而不是永远返回 T1 写下的字面值。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 错误方案：每个读都取此刻最新的已提交值

看似自然的办法是：每次读都返回最新已提交值。讲师用一个交错证明这还不够。

先有 T1 修改 `x`、`y` 并提交。只读事务 T3 开始，先读取 `x`。随后另一笔转账 T2 修改 `x`、`y` 并提交。T3 稍后才读取 `y`。

若每个读各取当时的最新值，T3 的 `x` 来自 T1，`y` 却来自 T2。它看到了跨越一笔转账的混合状态，不能当作在某一个完整事务之间读取的结果。

<section class="lecture-slide rag-ppt" id="s1935" aria-labelledby="s1935-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1935-original" title="课堂板书 32:15 · 两条回指线落到了不同的提交上"><img src="assets/screen/mit-6824-14-t1935.webp" width="1703" height="956" alt="课堂板书 32:15：Bad plan 图中查询跨过第二笔写，分别读到两个提交。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1935" title="从 32:15 打开原片（新标签页，原站可能有声音）" aria-label="从 32:15 打开原片（新标签页，原站可能有声音）"><time>32:15</time></a></div></header>
<div>
<h4 id="s1935-title">两条回指线落到了不同的提交上</h4>
<p>T3 先读 x，再读 y。把它们各自沿曲线追回去，左边落在 T1，右边落在 T2。两次都是读当时最新，也正因此把两笔写的结果拼在了一起。</p>
</div>
</div>
</div>
</section>

所以需要把同一个只读事务的所有读取固定到同一份快照。课堂把接下来的方法称作 snapshot isolation；其核心是统一读时间戳和多版本存储。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–35:00 给事务时间戳，为每个键保留多个版本

读写事务在提交阶段取得时间戳，只读事务在开始时取得读时间戳。目标是让事务表现得如同按这些时间戳执行，而不要求物理执行真的逐个排队。

每个副本不再只保存某个键的最后一个值，而是保存多个“值、时间戳”版本。这样就可以询问：`x` 在时间戳 10 时是什么，在时间戳 20 时又是什么？

所有属于同一读写事务的修改使用同一个提交时间戳。只读事务则用固定的时间戳决定各键应读取哪个历史版本。

<section class="lecture-slide rag-ppt" id="s2085" aria-labelledby="s2085-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2085-original" title="课堂板书 34:45 · 先给整个事务一个戳"><img src="assets/screen/mit-6824-14-t2085.webp" width="1703" height="956" alt="课堂板书 34:45：Snapshot isolation 页标明读写和只读事务的选时阶段。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2085" title="从 34:45 打开原片（新标签页，原站可能有声音）" aria-label="从 34:45 打开原片（新标签页，原站可能有声音）"><time>34:45</time></a></div></header>
<div>
<h4 id="s2085-title">先给整个事务一个戳</h4>
<p>右上把 R/W 接到 commit、R/O 接到 start。底下每个副本都要连同时间戳保存数据，才有机会让稍后到来的第二次读取沿用旧截点。</p>
</div>
</div>
</div>
</section>

> **概念校注：** 这里不能归纳成“一般的 snapshot isolation 都保证可串行化”。本讲依赖读写事务的锁、统一提交时间戳和后续安全时间规则；只读快照是在这个整体协议中成立的。

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 时间戳 15 的查询不能一半读 10、一半读 20

重新看三笔事务：T1 的提交时间戳是 10，T2 的提交时间戳是 20，只读事务 T3 的读时间戳是 15。

T3 读取 `x` 时，应取时间戳 15 所对应的最新已提交版本，即 T1 的版本。即使 T3 读取 `y` 时，T2 已经在真实时间上完成，T3 仍然要读 `y` 在时间戳 15 的值，所以仍取 T1 的版本。

<section class="lecture-slide rag-ppt" id="s2245" aria-labelledby="s2245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2245-original" title="课堂板书 37:25 · 两条读箭头这次汇到同一个 C₁₀"><img src="assets/screen/mit-6824-14-t2245.webp" width="1703" height="956" alt="课堂板书 37:25：旧编号下的两次读都沿曲线回指时间戳 10 的提交。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2245" title="从 37:25 打开原片（新标签页，原站可能有声音）" aria-label="从 37:25 打开原片（新标签页，原站可能有声音）"><time>37:25</time></a></div></header>
<div>
<h4 id="s2245-title">两条读箭头这次汇到同一个 C₁₀</h4>
<p>这里原板把写 20 那行写成 T3、读 15 那行写成 T2；返场后会改。先暂时遮住名字：15 既不能选未来的 20，也不能让第二次读自己换时间。</p>
</div>
</div>
</div>
</section>

副本可以保存 `x@10=9`、`x@20=8`，读 15 时选择前者。关键不是“读发生得早还是晚”，而是整个 T3 的读取都使用同一快照。

<section class="lecture-slide rag-ppt" id="s2275" aria-labelledby="s2275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2275-original" title="课堂板书 37:55 · 同一个 x 保留两格历史"><img src="assets/screen/mit-6824-14-t2275.webp" width="1703" height="956" alt="课堂板书 37:55：快照图上追加 x 的两个不同时间版本。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2275" title="从 37:55 打开原片（新标签页，原站可能有声音）" aria-label="从 37:55 打开原片（新标签页，原站可能有声音）"><time>37:55</time></a></div></header>
<div>
<h4 id="s2275-title">同一个 x 保留两格历史</h4>
<p>在 C₁₀ 旁新添的小表里，上格是 9@10，下格是 8@20。找不晚于 15 的最新版本，就会读出 9，而非照表里最后一行给 8。</p>
</div>
</div>
</div>
</section>

这样 T3 可以放在 T1 与 T2 之间。T2 与 T3 的实际执行有重叠，因此外部一致性允许这个顺序。

**问：x 在多个服务器上复制，本地那个未必是 leader；如果它还没有新数据，怎样防止读到过时的值？**

讲师说这正是下一步要解决的问题。

> **校注：** 此处不仅字幕称时间戳 15 的读者为 T2，[当时板书](#/c/mit-6.824-2021/lec/lec14?v=draft&section=s2245)也写成了 T2@15、T3@20。讲师在[返场后改号](#/c/mit-6.824-2021/lec/lec14?v=draft&section=s3320)。为与前面的错误方案对照，正文始终用 T3 表示读 15、T2 表示写 20。2021 讲义也把示例的等价串行顺序误写为 T1、T2、T3；正确应为 T1、T3、T2。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–41:00 safe time：先证明过去已经完整

多版本只能回答“已有版本里哪一个合适”，不能证明副本没有漏掉某个本应存在的版本。

课堂的简化方法是让组内写按时间戳顺序传播和应用。如果要读时间戳 15，副本先等到一个比 15 更晚的写，就知道更早的写不应再从后面冒出来。繁忙服务不断有写，这个等待可能很短。

<section class="lecture-slide rag-ppt" id="s2415" aria-labelledby="s2415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2415-original" title="课堂板书 40:15 · 反过来问：如果 10 还没到呢"><img src="assets/screen/mit-6824-14-t2415.webp" width="1703" height="956" alt="课堂板书 40:15：Replica 页用一个超过 15 的后续写解释 safe time。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2415" title="从 40:15 打开原片（新标签页，原站可能有声音）" aria-label="从 40:15 打开原片（新标签页，原站可能有声音）"><time>40:15</time></a></div></header>
<div>
<h4 id="s2415-title">反过来问：如果 10 还没到呢</h4>
<p>标题直接设定缺少 Wx@10。底行写在 Rx@15 之前等 W 大于 15，这是在写入按戳有序传播的简化图上，用更晚的进度见证较早数据已经抵达。</p>
</div>
</div>
</div>
</section>

但还要处理 prepared、尚未决定最终结果的事务。如果某个事务的 prepare 时间戳早于读时间戳，它以后可能以一个影响该快照的时间戳提交。仅看到日志走得更远并不足够，必须等这类未决事务得到处理。

> **实现校注：** 论文的精确条件是 `读时间戳 ≤ safe time`，safe time 同时受已应用 Paxos 进度和未决准备事务限制。“等一个更晚的业务写”只是课堂直觉；空闲组也能通过时间戳下界承诺推进，见课程资料 §5。

<span class="lecture-point" id="t2460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）">41:00</a>–43:00 问答：这些保证是否跨分片

讲师继续解释：例如事务在 14 时准备、但尚未提交，读 15 不能忽略它。课堂口头说要等它提交；更准确地说，是等待足以判断它是否影响快照的最终结果，中止也可以解除限制。

<section class="lecture-slide rag-ppt" id="s2505" aria-labelledby="s2505-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2505-original" title="课堂板书 41:45 · 括号内的未决事务不能漏掉"><img src="assets/screen/mit-6824-14-t2505.webp" width="1703" height="956" alt="课堂板书 41:45：安全时间页新增有关未决准备事务的括注。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="s2505-title">括号内的未决事务不能漏掉</h4>
<p>最下面添的是已经 prepared、还未 committed 的事务。它可能拿到影响读 15 的提交戳，单看上面那行日志进度还不能放心。</p>
</div>
</div>
</div>
</section>

**问：各个分片是独立考虑的吗？这些正确性保证会跨分片成立吗？**

讲师先确认问题。每个读确实可以打到某分片的本地副本，但保证作用于整个事务，不只是单个键。统一的读时间戳加上各副本的安全读取规则，要让整个只读事务满足同一份事务级一致性约束。

随后转入最核心的问题：这些时间戳需要怎样的时钟才能工作？

## 时钟偏差会让哪个读排错位置？

<span class="lecture-point" id="t2580" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）">43:00</a>–46:00 时钟偏快和偏慢，会导致不同的问题

前面的示例默认不同机器认可时间戳 10、15、20 的先后含义。现在假设某台机器时钟不准确。

先问：只读事务本来应取 15，却取到了偏大的 18，甚至更大的时间戳，会怎样？同学说，如果仍在两笔写之间可能读到前一笔；更晚也可能读到后一笔。对于并发事务，这两种排序本身都可能合法。

主要代价是等待。副本必须把 safe time 推进到读时间戳，时间戳越偏向未来，可能等待越久。这里讨论的是在其他正确性规则仍成立时，读时间戳偏大对性能的影响。

另一个方向更危险：如果只读事务的时间戳太小，可能把已经在它开始之前完成的写排到自己后面。接下来让大家讨论这个反例。

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）">46:00</a>–47:00 分组题：本来在写之后开始，却取到时间戳 9

讲师提出具体问题：T1 已在时间戳 10 提交，T3 本应在它之后读取，但 T3 的机器取到了 9。可能出现什么结果，会破坏哪一种保证？

<section class="lecture-slide rag-ppt" id="s2805" aria-labelledby="s2805-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2805-original" title="课堂板书 46:45 · 快钟和慢钟不是同一种错"><img src="assets/screen/mit-6824-14-t2805.webp" width="1703" height="956" alt="课堂板书 46:45：时钟页对比过大与过小的时间戳，以 T3 取 9 出题。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2805" title="从 46:45 打开原片（新标签页，原站可能有声音）" aria-label="从 46:45 打开原片（新标签页，原站可能有声音）"><time>46:45</time></a></div></header>
<div>
<h4 id="s2805-title">快钟和慢钟不是同一种错</h4>
<p>过大的时间戳后面已写 wait longer，过小的一行却留空，只在下面写 T3@9。带着这个 9 回去和已完成的写 10 比一比。</p>
</div>
</div>
</div>
</section>

约 46:24 起，讲师提出进入 breakout room 讨论。约 46:48 后转入会议／音频切换相关话语，后续字幕无法提供连贯的技术讨论内容。

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）">47:00</a>–54:00 分组切换与字幕缺口

本段只有零散会议话语及识别词。约 47:18 有询问是否听到某个声音；49–52 分钟附近只剩 `uh`、`um`、`foreign`、`first` 等孤立识别结果，没有可恢复的技术论证。

约 53:42.720 开始，讲师询问大家是否回来了、是否能够听见；同学确认恢复正常。

**这段没有足够字幕重建分组讨论，不能补写学生在分组中的答案，也不能断言整段是静音。** 后面的回答只来自返场后的可辨认字幕。原片此段的取样大多仍停在慢钟题，约 49:45 的画面已有 `T3@9?`；52:45、53:15 的画面有会议浮层遮挡。录制保留了题面，不等于保留了小组的答案。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00 返回课堂：破坏的是实时先后要求

回到反例。讲师提醒：读写事务用锁和两阶段提交建立顺序；现在的问题是只读事务的时间戳。

T3 在真实时间上是在 T1 提交之后开始，例如在示意时间 15，但被分配了 9。讲师修改了一次图上的事务标号，然后请同学回答。因音频接收问题，请对方再说一遍。

<section class="lecture-slide rag-ppt" id="s3320" aria-labelledby="s3320-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3320-original" title="课堂板书 55:20 · 返场后，改的是左下两行的下标"><img src="assets/screen/mit-6824-14-t3320.webp" width="1703" height="956" alt="课堂板书 55:20：同一快照图改写事务编号，T2 写 20，T3 读 15。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3320" title="从 55:20 打开原片（新标签页，原站可能有声音）" aria-label="从 55:20 打开原片（新标签页，原站可能有声音）"><time>55:20</time></a></div></header>
<div>
<h4 id="s3320-title">返场后，改的是左下两行的下标</h4>
<p>与 37 分钟那页对看，20 旁原来的 3、15 旁原来的 2 已有涂改。现在读事务叫 T3，写 20 的叫 T2；C₁₀ 以及两条读箭头的关系没有变。</p>
</div>
</div>
</div>
</section>

同学回答这样会破坏串行化，因为本应在写之后的读被放到了写之前。讲师把结论落到**外部一致性**：T3 已经晚于 T1 完成，必须看到 T1 的效果，却因为时间戳过小读取了 T1 之前的值。

<section class="lecture-slide rag-ppt" id="s3417" aria-labelledby="s3417-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3417-original" title="课堂板书 56:57 · 补在 9 后面的是外部一致性"><img src="assets/screen/mit-6824-14-t3417.webp" width="1703" height="956" alt="课堂板书 56:57：慢钟题下方添上违反外部一致性的答案。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3417" title="从 56:57 打开原片（新标签页，原站可能有声音）" aria-label="从 56:57 打开原片（新标签页，原站可能有声音）"><time>56:57</time></a></div></header>
<div>
<h4 id="s3417-title">补在 9 后面的是外部一致性</h4>
<p>看右下角的 violates external consistency。若只问有没有串行顺序，可以把读 9 排在写 10 之前；问题在于那笔写明明先对外完成了。</p>
</div>
</div>
</div>
</section>

> **概念校注：** 单看可串行化，仍可能把 T3 排在 T1 前面；反例的关键是这个顺序违背真实时间。不能只写成“没有任何可串行顺序”。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 问答：副本明明已经有版本 10，也会读错吗

**问：读写事务的时间戳由协调者决定，所以本地机器即使时钟慢，也可能保存一个看起来在自己未来的版本，是这样吗？**

讲师把问题重新放回 T3：T3 开始时查询自己的时钟；它在真实时间上已经晚于 10，本应取得更晚的读时间戳，但错误时钟返回 9。于是整个读按 9 执行。

**追问：执行 T3 的副本此时可以已经保存 `x@10` 吗？**

答：可以。但查询要求的是时间戳 9，它依然会选择 10 之前的版本。多版本存储不会因为“本地已经有较新版本”就擅自忽略用户所请求的快照。

这澄清了两个不同问题：副本是否追上更新，以及事务是否选择了正确的快照时间戳。接下来需要一种能够明确说明时间误差的机制。

## TrueTime 怎样用时间区间给提交排序？

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00 时钟会漂移，校时也有通信误差

普通计算机时钟依靠振荡器按某个频率计数。频率并不完全准确，不同机器运行一段时间后就会出现漂移。原子钟具有更稳定的振荡源，但仍需要与共同的全球时间建立联系。

讲师用 GPS、数据中心的 time master、普通服务器这一层次解释 TrueTime 的时间分发。数据中心有高精度时间参考，普通服务器周期性与它同步；不同数据中心也需要共同的时间基准。

课堂强调论文没有展开全部实现细节，因此这不是在逐行描述时间服务源码。它希望提供一个误差较小、能够显式报告误差范围的时钟接口。

<section class="lecture-slide rag-ppt" id="s3765" aria-labelledby="s3765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3765-original" title="课堂板书 62:45 · 漂移、参考源与机器误差要分开"><img src="assets/screen/mit-6824-14-t3765.webp" width="1703" height="956" alt="课堂板书 62:45：时钟同步页写出漂移、原子钟、GPS 和误差量级。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3765" title="从 62:45 打开原片（新标签页，原站可能有声音）" aria-label="从 62:45 打开原片（新标签页，原站可能有声音）"><time>62:45</time></a></div></header>
<div>
<h4 id="s3765-title">漂移、参考源与机器误差要分开</h4>
<p>上半的 drift 连到 atomic clocks，下半提到 GPS，底行把误差从微秒写到若干毫秒。这是层次示意，不是每次校时都能给全体机器同一个微秒级上界。</p>
</div>
</div>
</div>
</section>

> **数量级校注：** 此处口头提到“微秒到毫秒”。论文 §3 第 5–6 页给出的生产环境守护进程误差界 ε 通常在约 1–7 ms 之间变化；GPS 时间源本身的精度不能直接当成每台服务器 TrueTime 的误差界。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–65:00 问答：同步消息的传播时间怎么办

**问：比较时钟或同步时钟时，难道不必考虑消息传送本身花掉的时间吗？**

答：必须考虑。讲师以网络时钟协议的直觉说明，需要估计与 time master 通信的延迟，也要处理异常值：网络拥塞导致某个时间样本延迟很大，不能直接把它当作正常样本；时钟振荡器本身也可能故障。

讲师建议对这类问题感兴趣的同学了解 NTP，它也有同步、异常检测等机制。但不能把普通 NTP 的误差表现与 TrueTime 的界限简单视为相同。

> **实现边界：** 课堂的“估计正常／平均延迟”是直觉说明。后面的正确性证明需要包含真实时间的保守界限，不能拿平均网络延迟代替最坏情况界限。论文明确使用漂移界、多个时间源和异常排除。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–68:00 TrueTime 返回区间，不返回假装精确的一个数

TrueTime 的 `now()` 返回 `[earliest, latest]`：它保证真实时间位于这个区间之内。不同机器返回的区间可以不同，也可以有不同宽度。

这让协议能够区分两种说法：“我猜现在是 t”，以及“我确定现在不早于 e、不晚于 l”。Spanner 使用的是后者。

<section class="lecture-slide rag-ppt" id="s4035" aria-labelledby="s4035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4035-original" title="课堂板书 67:15 · 从一个「现在」换成两个端点"><img src="assets/screen/mit-6824-14-t4035.webp" width="1703" height="956" alt="课堂板书 67:15：时间区间被记成方括号中的 earliest 和 latest。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4035" title="从 67:15 打开原片（新标签页，原站可能有声音）" aria-label="从 67:15 打开原片（新标签页，原站可能有声音）"><time>67:15</time></a></div></header>
<div>
<h4 id="s4035-title">从一个「现在」换成两个端点</h4>
<p>这一页先只写区间。左端 earliest 和右端 latest 可以夹住同一真实时刻；不需要知道它离中点多远，也不能擅自取中点当精确时间。</p>
</div>
</div>
</div>
</section>

**问：这个区间的宽度是 ε 还是 2ε？**

讲师现场回答得不很确定，认为展开细节时通常会出现 2ε。随后准备调整此前的时间戳规则，使其能够接受区间而不是完美时钟。

> **论文校注：** 论文 §3 第 5 页实际明确规定 ε 为区间宽度的一半，所以区间宽度是 **2ε**。此处保留提问和课堂不确定性，不把“论文没说”作为事实延续。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–70:00 两条规则：选上界，等到下界越过去

第一条是开始规则：选择时间戳时取 `TT.now().latest`。只读事务在开始后选读时间戳；读写事务在提交阶段选提交时间戳。上界保证所选值不早于这次查询时的真实时间。

第二条是 commit wait：读写事务选定时间戳 s 后，不能马上以这个时间戳对外完成。需要等到后续 `TT.now().earliest > s`，也就是可以确定真实时间已经越过 s。

讲师说笔记有误，写到 `TS <` 时停下来；到下一分钟补齐右端，完整关系是 `s < now.earliest`。

> **校注：** “选 latest”不表示该时间已经过去；它可能在当前真实时间的未来。正因如此才需要后面的等待。实际多分片提交还要满足所有 prepare 时间戳和组内单调性约束，见课程资料 §4。

<span class="lecture-point" id="t4200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）">70:00</a>–73:00 时间区间 [1,10] 为什么选 10

<section class="lecture-slide rag-ppt" id="s4227" aria-labelledby="s4227-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4227-original" title="课堂板书 70:27 · 等号不能加：看最后的不等式"><img src="assets/screen/mit-6824-14-t4227.webp" width="1703" height="956" alt="课堂板书 70:27：完整时间规则，选右端，等到左端严格超过提交时间戳。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4227" title="从 70:27 打开原片（新标签页，原站可能有声音）" aria-label="从 70:27 打开原片（新标签页，原站可能有声音）"><time>70:27</time></a></div></header>
<div>
<h4 id="s4227-title">等号不能加：看最后的不等式</h4>
<p>上一节停笔时末项还没有写完。现在上面 Start rule 写 now.latest，下面 Commit wait 补全为 TS 小于 now.earliest。两行用的是两次查询、两个不同的端点。</p>
</div>
</div>
</div>
</section>

用更简单的例子：旧事务 T1 写 `x=1`，时间戳为 1。接着 T2 要把 x 改为 2，在准备提交时读取时钟，得到区间 `[1,10]`。

这个区间可能很宽，甚至覆盖前一笔事务的时间。系统不知道真实时间究竟位于其中哪里，因此不能随便选左端或中点。选上界 10，才保证所选时间戳不落在当前真实时间之前。

<section class="lecture-slide rag-ppt" id="s4365" aria-labelledby="s4365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4365-original" title="课堂板书 72:45 · 先在准备位置选 10"><img src="assets/screen/mit-6824-14-t4365.webp" width="1703" height="956" alt="课堂板书 72:45：T2 写 x 为 2，准备时从区间 1 至 10 中选右端。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4365" title="从 72:45 打开原片（新标签页，原站可能有声音）" aria-label="从 72:45 打开原片（新标签页，原站可能有声音）"><time>72:45</time></a></div></header>
<div>
<h4 id="s4365-title">先在准备位置选 10</h4>
<p>旧写在 T1@1。T2 的 P 上方区间从 1 延到 10，左侧写 T2@10。这里选的是将来会用于提交的戳，还没有证据说明 10 已经过去。</p>
</div>
</div>
</div>
</section>

T2 完成两阶段提交所需的工作之后，仍要检查时间。假如当时 `earliest` 只有 7 或 9，就还不能断言 10 已经过去，需要继续等待。

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）">73:00</a>–76:00 为什么后来启动的读一定排在写之后

协调者不断检查时钟，直到读到的区间左端已经大于 10，才允许 T2 完成。于是完成事件在真实时间上确实发生在 10 之后。

<section class="lecture-slide rag-ppt" id="s4435" aria-labelledby="s4435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4435-original" title="课堂板书 73:55 · 再在 C 上方找到 11"><img src="assets/screen/mit-6824-14-t4435.webp" width="1703" height="956" alt="课堂板书 73:55：两个区间间的弧线从旧上界 10 指向新下界 11。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4435" title="从 73:55 打开原片（新标签页，原站可能有声音）" aria-label="从 73:55 打开原片（新标签页，原站可能有声音）"><time>73:55</time></a></div></header>
<div>
<h4 id="s4435-title">再在 C 上方找到 11</h4>
<p>右边新添的区间是 11 到 20。用它的左端去比上一轮的右端，11 大于 10，才可以在 C 处对外完成。不是拿 20 和 10 比。</p>
</div>
</div>
</div>
</section>

现在 T3 在 T2 完成之后开始，读取 `x`。它的时钟可以返回 `[10,12]` 这样的区间：区间左端可以与旧区间有重叠，但真实时间已经超过 10，而区间必须覆盖真实时间，所以右端也必然超过 10。

T3 选右端 12 作为读时间戳，便把 T2 排到自己之前。结合之前的快照和 safe time 规则，T3 会看到 `x=2`。

<section class="lecture-slide rag-ppt" id="s4545" aria-labelledby="s4545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4545-original" title="课堂板书 75:45 · 读者的区间可以往回伸"><img src="assets/screen/mit-6824-14-t4545.webp" width="1703" height="956" alt="课堂板书 75:45：T3 选 12，读取前一笔事务写入的 2。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4545" title="从 75:45 打开原片（新标签页，原站可能有声音）" aria-label="从 75:45 打开原片（新标签页，原站可能有声音）"><time>75:45</time></a></div></header>
<div>
<h4 id="s4545-title">读者的区间可以往回伸</h4>
<p>下面 T3 的区间是 10 到 12，左端仍碰到 10；圈起来的却是 12。右下 Rx 指向 x=2，还要结合此前副本足够新的条件来读。</p>
</div>
</div>
</div>
</section>

时钟不确定性带来的等待还在，但只要界限比较紧，额外延迟就能保持较小。需要的不是完全相同的机器时钟，而是可信的区间。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–79:00 问答：读写事务内部的读也要按这个时间戳等待吗

**问：T2 被分配时间戳 10；如果 T2 自己也读一些数据，是否也得等 10 完全落到当前区间之前？**

讲师先尝试确认，问题是在说读取自己的写，还是在说转账中还要读一个 `y`。双方补充图上的读取位置后，回到最初的事务执行流程。

读写事务先向分片 leader 发出读，由 leader 取得锁并返回值。客户端做完计算、缓存写之后，才提出提交请求，并进入两阶段提交。事务开始阶段的读不是“以最终提交时间戳从任意副本做快照读”。

<section class="lecture-slide rag-ppt" id="s4725" aria-labelledby="s4725-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4725-original" title="课堂板书 78:45 · 回到开头那张暂不标时间戳的图"><img src="assets/screen/mit-6824-14-t4725.webp" width="1703" height="956" alt="课堂板书 78:45：读写事务图在客户端发起提交处加绿色标记。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4725" title="从 78:45 打开原片（新标签页，原站可能有声音）" aria-label="从 78:45 打开原片（新标签页，原站可能有声音）"><time>78:45</time></a></div></header>
<div>
<h4 id="s4725-title">回到开头那张暂不标时间戳的图</h4>
<p>左列绿色 commit 补在两条读箭头和本地计算之后。提问中的事务内部读发生在它上方，不能倒过来拿最后才决定的提交戳指导这两次读。</p>
</div>
</div>
</div>
</section>

锁承担了这个阶段的隔离；今天引入时间区间主要是为了说明读写事务与无锁只读事务怎样接到同一份历史中。

> **接口校注：** 课堂确认问题时提及“读自己的写”，但没有建立接口承诺。2012 论文 §4.2.1 第 8 页明确说：事务写在客户端缓冲，事务中的读**不观察这些缓冲写**。不要由现场一句探问推导 read-your-own-buffered-writes 语义。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–82:00 总结：读的性能来自把几项机制组合起来

读写事务仍采用熟悉的锁和提交协议。只读事务的特殊之处是：从附近副本读取；数据保留多版本；整个事务使用同一时间戳；副本不能在数据尚不完整时回答。

快照让多次读形成一致状态，而实时顺序还需要时间戳与真实时间建立可靠关系。TrueTime 通过区间暴露误差，开始规则和 commit wait 把这种关系建立起来。

<section class="lecture-slide rag-ppt" id="s4905" aria-labelledby="s4905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4905-original" title="课堂板书 81:45 · 把两条快慢路径重新接上"><img src="assets/screen/mit-6824-14-t4905.webp" width="1703" height="956" alt="课堂板书 81:45：Discussion 页用绿色归纳读写、只读与时间规则。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4905" title="从 81:45 打开原片（新标签页，原站可能有声音）" aria-label="从 81:45 打开原片（新标签页，原站可能有声音）"><time>81:45</time></a></div></header>
<div>
<h4 id="s4905-title">把两条快慢路径重新接上</h4>
<p>绿色第一行把读写交给 2PC 与 2PL；第二行的快照引到串行化。最下面追问怎样保证外部一致性，接着才出现时间戳顺序和时间区间。</p>
</div>
</div>
</div>
</section>

讲师再用大约 100 ms 的读写提交延迟说明代价，同时强调跨地点事务对程序员非常有用：多个分片、不同数据中心的数据，仍能用事务来表达。

> **性能校注：** 课堂说“100 ms 就是每秒只能十次”，这是单条串行请求流的倒数，不是整个 Spanner 的吞吐上限。不同客户端和分片可以并行；不能把单事务延迟直接当成集群吞吐量。

## 课后追问：时间已过，数据到了吗？

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–85:00 课后问答：读写事务的读不经 Paxos，如何避免旧 leader

讲师结束主讲，祝大家完成当时的 Lab 3B，并邀请继续提问。

**问：转账一开始读 x、y 时，还没有联系 TC。这些读是就近读取，还是要像复制实验一样和多数通信？**

答：联系各参与分片的 Paxos leader。

**追问：所以读也会放进 Paxos 日志、复制到整个组吗？**

讲师认为不会：读到 leader，由 leader 使用它掌握的数据和锁状态处理，不是每个读都复制一遍。

**再问：如果 leader 被网络分区隔开，误以为自己仍是 leader，手里却只有旧数据怎么办？**

讲师先表示不确定具体实现，随后指出这里依靠租约：一个 leader 在限定时间段内拥有领导权，在该有效区间内不能同时存在另一个有效 leader。

> **补读定位：** 这不是普通 Raft“相信自己仍是 leader”就能安全本地读的论证。论文 §4.1.1 与附录 A 给出不重叠租约及其时间界限，见课程资料 §6。

<span class="lecture-point" id="t5100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5100" title="从 85:00 打开原片（新标签页，原站可能有声音）">85:00</a>–88:00 课后问答：写和后来开始的读能恰好都选 12 吗

**问：把 T2 的区间从 `[1,10]` 改成 `[1,12]`，它选 12；T3 也选 12，会发生什么？**

讲师重新走一遍规则。T2 若选了 12，完成前就必须确定真实时间已经越过 12，例如后续区间的 earliest 达到了 13。

<section class="lecture-slide rag-ppt" id="s5210" aria-labelledby="s5210-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5210-original" title="课堂板书 86:50 · 把原来的 10 涂成 12，后面两项都得动"><img src="assets/screen/mit-6824-14-t5210.webp" width="1703" height="956" alt="课堂板书 86:50：课后重算：提交取 12，要等下界 13，读的右端改成 14。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5210" title="从 86:50 打开原片（新标签页，原站可能有声音）" aria-label="从 86:50 打开原片（新标签页，原站可能有声音）"><time>86:50</time></a></div></header>
<div>
<h4 id="s5210-title">把原来的 10 涂成 12，后面两项都得动</h4>
<p>红笔先改写 T2 所取的上界，再把能放行的下界改到 13，最后才在读者的区间圈出 14。红字是另一次假设，不能拿旧的蓝色 12 当这次晚启动的读戳。</p>
</div>
</div>
</div>
</section>

如果 T3 确实在 T2 完成之后开始，它的区间必须覆盖此时真实时间，就不可能仍然以 12 作为 latest。它可以有偏早的左端，但右端必须足够大，例如最后选到 14。因此题设中的“先完成、后启动，却都选 12”与规则不相容。

**追问：如果 T3 与 T2 提交同时进行，而不是严格在它之后开始呢？**

答：并发时，外部一致性允许把 T3 放在 T2 前面或后面；可串行化仍要求整个 T3 保持一个统一顺序。

<span class="lecture-point" id="t5280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5280" title="从 88:00 打开原片（新标签页，原站可能有声音）">88:00</a>–90:00 课后问答：过去的时间，不等于已经收到过去的数据

同学把并发读的结果理解为“看本地副本有没有那个提交”，随后致谢。另一个问题确认 commit wait：若当前区间还没完全越过选定时间戳，就继续查询时钟，直到 earliest 已经超过它。

接着有人追问：如果选了时间戳 x，而且现在的区间已经在 x 之后，是否就能说这台机器看到了 x 之前的所有变化？讲师先作大致肯定，又说明自己不完全确定对方的问题，并继续用区间解释真实时间已经过去。

> **重要校注：** 必须把两项条件分开。`TT.after(x)` 只证明真实时间已过 x，不证明网络消息已经到达、日志已应用，也不证明 prepared 事务已经解决。读到完整历史仍需 safe time。类似地，并发读不能仅凭“本地碰巧有无版本”返回任意结果，而要遵守所选快照和安全时间。此处保留现场问答的含糊性，不把口头认可提升为额外协议保证。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00 课后问答：数据已有版本号，为什么还非等不可

前一位同学进一步问：若时间戳选 12，之后时钟返回 `[13,20]`，就能看到所有不晚于 12 的修改吗？现场得到肯定回答，但没有重新展开 safe time 的前提；上述校注仍然适用。

<section class="lecture-slide rag-ppt" id="s5415" aria-labelledby="s5415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5415-original" title="课堂板书 90:15 · 红箭头指的是真实时间，不是副本进度"><img src="assets/screen/mit-6824-14-t5415.webp" width="1703" height="956" alt="课堂板书 90:15：上方加了 true time 注记的区间示例。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5415" title="从 90:15 打开原片（新标签页，原站可能有声音）" aria-label="从 90:15 打开原片（新标签页，原站可能有声音）"><time>90:15</time></a></div></header>
<div>
<h4 id="s5415-title">红箭头指的是真实时间，不是副本进度</h4>
<p>最上方 true time 的箭头指向选时区间。画面上没有 Paxos 已应用位置，也没有未决事务列表；所以这张图能说明戳在过去，却不能单凭它证明副本追齐。</p>
</div>
</div>
</div>
</section>

**新问题：commit wait 不是在选好时间戳后才发生吗？它似乎只是把实际完成时刻往后拖；既然数据已经带版本号，为何不能提前更新？**

讲师反复回到外部可观察的完成事件：设定的场景是 T3 在 T2 完成之后才开始。如果改变这个前提，让它们并发，那么前后两种排序都允许；但一旦 T2 已对外完成，就必须保证后启动的 T3 不会选择一个排在 T2 之前的时间戳。

同学又确认，论文表述的“先完成的事务时间戳更小”，是否隐含系统真的按时间戳顺序执行和观察数据？讲师承认自己的速记可能不够清楚，并明确：真正的要求是后启动的事务观察到前一事务的效果；时间戳大小只是落实这件事的一环。

> **校注：** 仅有 MVCC 不能弥补错误的实时排序；仅等待时钟也不能弥补未追上的副本。这一问答正好同时暴露两种常见混淆。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–95:00 课后问答：把 schema change 安排在未来

**问：论文 §4.2.3 的 schema-change transaction 为什么能预先选择一个未来的提交时间？**

讲师说主讲没有讨论它，现在补充理解：schema change 例如增加或删除列，会改变数据库结构，可能涉及大量工作。

系统把它的时间戳安排得较远。在这个时间戳之前，其他事务仍读取和更新已有版本，因此 schema change 的准备工作可以在后台推进，不必从一开始就把所有业务操作停住。

如果工作太久，真实时间逐渐接近那个未来时间戳，就会有新的事务开始“追上”这次结构变化。此时不能假装它已完成；需要把相关后续操作挡在 schema change 后面。

<span class="lecture-point" id="t5700" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=ZulDvY429B8&amp;t=5700" title="从 95:00 打开原片（新标签页，原站可能有声音）">95:00</a>–97:09 课后问答：未来时间选得不够远，代价是等待

**追问：也就是说，先选未来时间，希望到时工作已经完成；在它之前的读仍可以正常进行？**

答：是。多版本让系统可以预先安排未来的变更，同时让较早快照继续看到旧结构。

**再问：到底怎样决定把时间选到多远？**

讲师判断可能使用某种启发式，但没有给出确定算法，论文也没有在这段展开。如果选得不够远，不能为了赶时间返回错误结果，而是阻塞越过该时间边界的事务，直到结构变更完成。

同学确认理解后致谢，讲师道别。最后一条字幕结束于 97:07.840；视频元数据为 97:09，末尾 1.160 秒没有字幕，不补写声音或画面。

## 引用与校订边界

- 2021 课表 L14 指定视频 `ZulDvY429B8`；独立核对标题、97:09 时长、频道、2021-04-15 上传日期和 CC Attribution 标签。不是沿用其他讲次的许可信息。
- 2326 条英文原语言 ASR 全部顺序阅读；原始字幕不改写，中文整理合并口头重复，保留讲授、提问、澄清和课后讨论。已对照原片板书，未回听音轨。
- 2021 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-spanner.txt)与 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/spanner-faq.txt)已完整核对。当前讲义 Last-Modified 为 2021-04-30，晚于录像日期，不能假定是授课当天未修改的文件。
- 论文页码与技术校注见[课程资料](#/c/mit-6.824-2021/lec/lec14?v=materials)；它们是编者补读，不补造课堂中没有展开的讲授。
- 课堂画面：MIT 6.824: Distributed Systems 频道，Spring 2021，Frans Kaashoek，[正片 ZulDvY429B8](https://www.youtube.com/watch?v=ZulDvY429B8)。按原片取样，裁去工具栏等无关边框并遮去会议角标；原录像已遮挡的笔迹不补画。图旁为取样秒数，可直接打开对应原片，不代表首次换页。录像元数据标示 CC Attribution，不推定具体版本或其中引用材料的许可。
