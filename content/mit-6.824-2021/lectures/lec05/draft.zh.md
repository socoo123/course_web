---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 5: Fault Tolerance: Raft (1)；视频 ID R2-9bsKmEbo，英文原语言自动字幕
video: Lecture 5: Fault Tolerance: Raft (1) · 99:22 · 上传于 2021-03-02 · MIT 6.824: Distributed Systems
license: 本视频独立查询元数据标注 Creative Commons Attribution license (reuse allowed)，具体 CC 版本未明；本页为中文逐段整理译述，技术校注另行标识。
status: 全部 2426 条字幕已顺序阅读，整理为 38 个连续时间段；64:07–72:10 为分组活动及零散会务字幕，讨论无法恢复。已对照官方原片抽帧，未回听音轨；原字幕 00:00.640–99:24.159，末条超过整数时长 2.159 秒；识别疑点及课堂口头简化见下文校注。
---

# L5 中文译稿：Raft（1）

<style>
.reading :not(pre) > code {overflow-wrap:anywhere}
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

以下按课堂顺序译述。小节时间标讲述区间，37 幅课堂原图标实际取帧时刻；板书可能在相邻一段才写完。图旁的读图提示与技术校注均为编者说明。

## 为什么需要多数，而不是两台互相监视？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–02:00 本讲安排：从复制系统走到 Raft

今天讨论 Raft 复制协议，而且会花不止一讲来讨论。它是分布式复制协议的一个核心案例，值得详细理解。本讲主要关注当时 Lab 2A、2B 所需的内容：怎样选出 leader，以及怎样让日志在服务器之间传播。下周继续处理持久化、快照和日志压缩；之后还有一次针对实验的问答课，讨论 2A、2B 的解法。

<section class="lecture-slide rag-ppt" id="s0080" aria-labelledby="s0080-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0080-original" title="课堂板书 01:20 · 先认清 2021 年的实验编号"><img src="assets/screen/mit-6824-05-t0080.webp" width="1643" height="916" alt="课堂板书 01:20：蓝字列出本周 2A、2B 以及下周 2C、2D" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=80" title="从 01:20 打开原片（新标签页，原站可能有声音）" aria-label="从 01:20 打开原片（新标签页，原站可能有声音）"><time>01:20</time></a></div></header>
<div>
<h4 id="s0080-title">先认清 2021 年的实验编号</h4>
<p>第一行 Today 对应 2A、2B；下一行把 2C、2D 放进下一周。这里说的是当时的 Raft 实验，不是新版 Lab 2。</p>
</div>
</div>
</div>
</section>

先从已经读过的系统找一个共同模式。MapReduce、GFS、VMware FT 都利用复制提高容错能力，却仍然留下一个做关键决定的单点。MapReduce 有 coordinator，GFS 有 master，后者还负责发放 lease。

> **版本说明：** 这里保留 2021 课堂的实验编号。课堂 Lab 2（Raft）对应本路线的 **2026 Lab 3**；课堂 Lab 3 的复制 KV、Lab 4 的分片主题分别衔接本路线 Lab 4、Lab 5。主题对应不表示接口、测试或分阶段要求相同，实际动手见[现行 Raft 实验指导](#/c/mit-6.824-2021/lab/raft?v=guide)。

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）">02:00</a>–04:00 为什么关键仲裁者往往仍是一台机器

VMware FT 中相应的单点是存储服务器，更准确地说，是提供 test-and-set 的仲裁服务。前一讲已经看到，把关键决定放到单个实体上，容易避免 split brain：不必担心两个不同的仲裁者各自选出一个主机。

<section class="lecture-slide rag-ppt" id="s0229" aria-labelledby="s0229-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0229-original" title="课堂板书 03:49 · 三种系统留下了相同的决定点"><img src="assets/screen/mit-6824-05-t0229.webp" width="1643" height="916" alt="课堂板书 03:49：单点列表与避免脑裂的箭头" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=229" title="从 03:49 打开原片（新标签页，原站可能有声音）" aria-label="从 03:49 打开原片（新标签页，原站可能有声音）"><time>03:49</time></a></div></header>
<div>
<h4 id="s0229-title">三种系统留下了相同的决定点</h4>
<p>按左列向下读：Coordinator、Master、Storage server。下方箭头指向 Avoid split-brain；只有一个仲裁者时，不会有人分别从两位仲裁者手里取得互相冲突的资格。</p>
</div>
</div>
</div>
</section>

这有些令人失望：设计了高性能、具有复制能力的系统，最后还是有一个地方坏掉就会停顿。不过，这在很多实际情境中可以接受。master 只有一台，发生故障的频率可能远低于整个 chunkserver 集合的故障频率；有人负责修复并确保只恢复一个 master，也可能只造成较短停机。

但如果连这个单点也能去掉，系统就有机会进一步减少停机、提高可用时间。Raft 所属的这一类协议，正是为了处理这个问题。进入协议之前，先重新看一遍：为什么不能简单地把仲裁服务器也复制两份？

<span class="lecture-point" id="t0240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=240" title="从 04:00 打开原片（新标签页，原站可能有声音）">04:00</a>–08:00 两份 test-and-set：失联是故障，还是分区

设有 S1、S2 两个 test-and-set 副本。操作接收一个新值，并返回旧值；开始为 false，调用将其设为 true。两个客户端争用同一把锁时，只能有一个得到旧值 false，另一个必须看到 true。

C1 能联系 S1，却得不到 S2 的响应。第一种可能是 S2 已经坏了。既然我们是为了容错才复制，就希望 C1 可以依靠 S1 继续，否则增加副本并没有让服务在故障时可用。

<section class="lecture-slide rag-ppt" id="s0347" aria-labelledby="s0347-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0347-original" title="课堂板书 05:47 · 同一个请求，两条箭头"><img src="assets/screen/mit-6824-05-t0347.webp" width="1643" height="916" alt="课堂板书 05:47：C1 向 S1、S2 发送 test-and-set，第二路留下问号" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=347" title="从 05:47 打开原片（新标签页，原站可能有声音）" aria-label="从 05:47 打开原片（新标签页，原站可能有声音）"><time>05:47</time></a></div></header>
<div>
<h4 id="s0347-title">同一个请求，两条箭头</h4>
<p>右上角写的是输入新值、返回旧值。C1 向两个副本发出请求，下面那条箭头停在问号处；C1 此时只有沉默，无法观察 S2 的内部状态。</p>
</div>
</div>
</div>
</section>

第二种可能则是网络分区：S2 还活着，只是 C1 到不了它。另一个客户端 C2 可能正好能访问 S2，却访问不了 S1。如果两边都自行继续，C1 从 S1 得到 false，C2 从 S2 也得到 false，两者都认为自己取得锁，违背了 test-and-set 的规格。

最困难的地方不是“能否画出这种故障”，而是 C1 无法区分这两种情况。它观察到的都只是没有响应。我们希望在第一种情况继续，在第二种情况停下，但手里的局部信息完全一样。这就是先前那些系统保留关键单点的原因：它们还没有解决在分区下分散作决定的问题。

<section class="lecture-slide rag-ppt" id="s0469" aria-labelledby="s0469-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0469-original" title="课堂板书 07:49 · 把另一名竞争者放到分区右边"><img src="assets/screen/mit-6824-05-t0469.webp" width="1643" height="916" alt="课堂板书 07:49：第二客户端能到 S2，底部并列故障与网络分区两种解释" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=469" title="从 07:49 打开原片（新标签页，原站可能有声音）" aria-label="从 07:49 打开原片（新标签页，原站可能有声音）"><time>07:49</time></a></div></header>
<div>
<h4 id="s0469-title">把另一名竞争者放到分区右边</h4>
<p>左下两行分别写着 S2 failed 和 Network partition。右侧 C2 仍能指向 S2；对 C1 来说，两种原因却都只产生一个问号。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–11:00 多数规则：下一次决定必须碰到上一轮的信息

关键想法是 majority rule。先把两台服务器改成 S1、S2、S3 三台，并要求一次操作获得多数参与，才允许认为成功。

仍用 test-and-set 帮助理解：若 C1 已从 S1、S2 得到所需的成功结果，那么 C2 无论选择哪两台，都至少会碰到 S1 或 S2 之一。那个交点已经见过 C1 的操作，不能假装此前什么也没发生。第三台也会接收请求，但它的消息丢了或机器停了，不一定阻止前两台组成多数。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="课堂板书 10:45 · 第三条消息可以不到"><img src="assets/screen/mit-6824-05-t0645.webp" width="1643" height="916" alt="课堂板书 10:45：三个副本中 C1 先联系到 S1、S2，第三条请求丢失" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">第三条消息可以不到</h4>
<p>C1 的前两条箭头分别抵达 S1、S2，第三条停在 S3 前。请从右边 C2 再挑两台，看看能否绕过刚才那两台。</p>
</div>
</div>
</div>
</section>

Raft 中会反复使用相同的交集性质。一个 leader 把新操作写到多数副本后，下一位 leader 要当选，也需要多数票。两个多数一定相交；交点上的服务器保有前一轮的日志信息，后面的协议便能利用它约束新 leader。

讲师将其称为构造既能容忍机器故障、又能处理网络分区的强一致服务的一个基础部件。注意，到这里得到的是关键思路，具体怎样投票、怎样保留历史，还要继续展开。

> **编者校注：** 这个 test-and-set 例子说明交集为何有用，并未给出支持任意并发、释放锁及重试的完整复制锁算法。Raft 的安全性也不是仅凭集合相交就成立，还需要持久投票、日志新旧限制和提交规则。

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）">11:00</a>–14:00 多数按全体成员计算，不按看起来还活着的人计算

另一个观察角度是：网络分成多个互不连通的部分时，至多一个部分拥有全体服务器的多数。只有这一侧有机会继续；若分成许多小块，没有任何一块拥有多数，所有客户端就都需要等待网络恢复到足以形成多数的程度。

三副本只能容忍一台故障。两台都不工作时，剩下的一台不能构成多数。一般地，希望容忍 $f$ 台故障，就可以使用 $2f+1$ 台：剩下 $f+1$ 台仍是多数。容忍两台故障用五台，容忍三台用七台。

这里的多数始终是**所有已配置成员的多数**，包括失联或停机的成员，不能临时改成当前可达节点的多数。

<section class="lecture-slide rag-ppt" id="s0800" aria-labelledby="s0800-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0800-original" title="课堂板书 13:20 · 从重叠推出副本数"><img src="assets/screen/mit-6824-05-t0800.webp" width="1643" height="916" alt="课堂板书 13:20：三副本图下方写出多数相交与 2f+1" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=800" title="从 13:20 打开原片（新标签页，原站可能有声音）" aria-label="从 13:20 打开原片（新标签页，原站可能有声音）"><time>13:20</time></a></div></header>
<div>
<h4 id="s0800-title">从重叠推出副本数</h4>
<p>底部的 overlap in majorities 是集合事实；左下角补上的 2f+1 是按故障预算选机器数。拿掉 f 台还剩 f+1 台，恰好严格过半。</p>
</div>
</div>
</div>
</section>

**问：可以有偶数台吗？例如四台时，多数是不是三台？**

答：可以，多数就是三台。讲师也用七台中一台失联的情形提醒大家：现在只能看见六台，仍然要有四台参与。能找到四台就可以继续，不能因为看起来只剩六台，就重新解释原来的成员集合。

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–17:00 自己也计入多数，以及这些协议的来历

**问：多数包括服务器自己吗？**

答：包括。candidate 会给自己投票；leader 把条目放入自己的日志，这一份也算在副本数内。不是还要在自己之外另外找出整个集群的多数。

这种思路经常称为 quorum，使用它的协议也叫 quorum protocols。讲师回顾：在 20 世纪 80 年代末到 90 年代初，Paxos 与 Viewstamped Replication（VR）这类协议相继出现；起初没有得到很广泛的应用，后来大型网络服务越来越需要更完整的容错，才大量采用这些想法。

今天的 Raft 属于这一脉络。指定论文发表于 2014 年，优点是相对完整地讲清了构造复制状态机要处理的多个方面。这也是课程选择它作为实验和课堂材料的重要理由：不仅给出一个孤立的协议片段，还能帮助实现一个完整系统。

<section class="lecture-slide rag-ppt" id="s1008" aria-labelledby="s1008-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1008-original" title="课堂板书 16:48 · 年份疑点可以用板书校正"><img src="assets/screen/mit-6824-05-t1008.webp" width="1643" height="916" alt="课堂板书 16:48：约 1990 年的两种协议与 Raft 2014" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1008" title="从 16:48 打开原片（新标签页，原站可能有声音）" aria-label="从 16:48 打开原片（新标签页，原站可能有声音）"><time>16:48</time></a></div></header>
<div>
<h4 id="s1008-title">年份疑点可以用板书校正</h4>
<p>右边大括号把 Paxos 和 View-stamped replication 放在约 1990 年一带。左下另写 Raft (2014)；旁边的 last 15 y. 则从授课当年回看。</p>
</div>
</div>
</div>
</section>

> **编者校注：** ASR 将年份记成了含混的 “around 99”。板书的大括号旁明确写的是约 1990，结合前后文及 FAQ 整理为“80 年代末至 90 年代初”，不将 1999 当作准确发明年份。“过去十五年”的说法属于 2021 课堂语境。

## 一条客户命令经过了哪些确认？

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–20:00 把 Raft 当作库：业务服务与日志协议分层

在看 Raft 内部之前，先看它如何用于复制状态机。可以把 Raft 想成服务器进程里的一份库；在课程环境中，它是一个 Go package。业务服务器导入它，把需要复制的操作交给它。

例如课堂后续实验会做一个 key/value server。客户端发送 Put、Get 给 KV 层；KV 层把这个操作交给下面的 Raft。Raft 先把命令追加到日志末尾，再与其他服务器中的 Raft 实例通信，复制日志。

<section class="lecture-slide rag-ppt" id="s1125" aria-labelledby="s1125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1125-original" title="课堂板书 18:45 · 先只画一个进程"><img src="assets/screen/mit-6824-05-t1125.webp" width="1643" height="916" alt="课堂板书 18:45：客户到 KV，再从 KV 到 Raft 日志" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1125" title="从 18:45 打开原片（新标签页，原站可能有声音）" aria-label="从 18:45 打开原片（新标签页，原站可能有声音）"><time>18:45</time></a></div></header>
<div>
<h4 id="s1125-title">先只画一个进程</h4>
<p>方框上层 K/V 收到左边的 put/get，向下的箭头落在 Raft 区域的格子里。客户没有直接把自己放到多个副本的同一格。</p>
</div>
</div>
</div>
</section>

其他服务器的结构相同：下层是 Raft 和日志，上层是同样的 KV 服务及其表。我们仍然使用复制状态机的基本办法——从相同状态出发，让每个 KV 副本按同样顺序执行相同操作，便能得到相同的 KV 内容。

Raft 中有一个副本担任 leader。下面先假定客户端知道该找谁，把请求交给 leader 所在服务器的 KV 层。

<section class="lecture-slide rag-ppt" id="s1216" aria-labelledby="s1216-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1216-original" title="课堂板书 20:16 · 三个副本各有自己的上层"><img src="assets/screen/mit-6824-05-t1216.webp" width="1643" height="916" alt="课堂板书 20:16：三个分层服务器，最左标 L" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1216" title="从 20:16 打开原片（新标签页，原站可能有声音）" aria-label="从 20:16 打开原片（新标签页，原站可能有声音）"><time>20:16</time></a></div></header>
<div>
<h4 id="s1216-title">三个副本各有自己的上层</h4>
<p>三只框内都写着 K/V 和 Raft，只有左边一只框顶标 L。L 是这届的分工；其他两台也有服务状态，并非只存备份文件。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–24:00 提交、执行、回复，以及换主后的重复请求

leader 的 KV 层把请求交给 Raft，Raft 在自己的日志中追加条目，再发给其他副本。follower 把条目放入各自日志并回复。日志及必要协议状态会保存在磁盘上，某台服务器崩溃恢复时还可以找到此前的信息。

<section class="lecture-slide rag-ppt" id="s1280" aria-labelledby="s1280-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1280-original" title="课堂板书 21:20 · 沿下半部找复制与持久化"><img src="assets/screen/mit-6824-05-t1280.webp" width="1643" height="916" alt="课堂板书 21:20：日志间的跨机箭头与三台机器各自的磁盘" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1280" title="从 21:20 打开原片（新标签页，原站可能有声音）" aria-label="从 21:20 打开原片（新标签页，原站可能有声音）"><time>21:20</time></a></div></header>
<div>
<h4 id="s1280-title">沿下半部找复制与持久化</h4>
<p>横箭头在三个 Raft 方框之间往返；各自下方多出一个磁盘符号。箭头可以重传，已经据以确认的记录则要跨过重启。</p>
</div>
</div>
</div>
</section>

当条目达到协议要求的复制条件，Raft 才将它视为 committed，再按日志索引顺序交给本地 KV 服务。KV 服务执行，修改自己的表；正常处理客户端请求的 leader 返回结果。其他副本也会在获知提交后执行相同命令，但不是每台都直接给客户端发一个响应。

<section class="lecture-slide rag-ppt" id="s1339" aria-labelledby="s1339-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1339-original" title="课堂板书 22:19 · 一条向上，一条向左"><img src="assets/screen/mit-6824-05-t1339.webp" width="1643" height="916" alt="课堂板书 22:19：主副本向上交付命令，服务向左回答客户" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1339" title="从 22:19 打开原片（新标签页，原站可能有声音）" aria-label="从 22:19 打开原片（新标签页，原站可能有声音）"><time>22:19</time></a></div></header>
<div>
<h4 id="s1339-title">一条向上，一条向左</h4>
<p>左框内的箭头从日志回到 K/V，左边大弯箭头才把执行结果送回客户。不要把跨副本收到的确认直接当成这支回信。</p>
</div>
</div>
</div>
</section>

leader 故障以后，新 leader 接管。客户端一直等不到响应，就超时、寻找新 leader 并重试。新 leader 再把该请求放进 Raft，可能这次没有故障，顺利处理完毕。

仔细想，这意味着同一个客户端操作可能两次进入日志：第一次实际上已经成功，只是回复没有到客户端；第二次是客户端不知道第一次结果而发起的重试。后面的 KV 实验因此需要识别重复请求。眼下先记住这个分层：Raft 决定日志顺序，客户端请求去重还需要 KV 服务参与。

<section class="lecture-slide rag-ppt" id="s1456" aria-labelledby="s1456-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1456-original" title="课堂板书 24:16 · 红色 L 换了位置"><img src="assets/screen/mit-6824-05-t1456.webp" width="1643" height="916" alt="课堂板书 24:16：旧主被划去，第二台接任，下方提示检测重复" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1456" title="从 24:16 打开原片（新标签页，原站可能有声音）" aria-label="从 24:16 打开原片（新标签页，原站可能有声音）"><time>24:16</time></a></div></header>
<div>
<h4 id="s1456-title">红色 L 换了位置</h4>
<p>第一个主的 L 被红叉划去，中间副本顶上出现新 L。下面的 detect duplicates 提醒我们，换主能延续日志，却不能单凭位置辨认客户的重试。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 约 22 分钟字幕出现 “uncommitted operation is delivered”，与紧邻上下文和协议相反，本页按“已提交操作”整理。这里讲的是当前 leader 正常复制新条目的路径，不能推广成“任何任期的条目只要现在有多数副本就已提交”。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00 问答：多少客户端、如何找 leader、能否跨地域

**问：通常有多少客户端联系一个 leader？**

答：可以有很多，没有协议层面的固定数量。不过单台 leader 的处理能力有限。如果一个组已经承受不了所有客户端，可以把 KV 空间分片，每个 shard 由自己的 Raft 组负责。客户端找到相应分片即可；课堂当时的 Lab 4 就会做这件事。

**问：旧 leader 死后，客户端怎么找到新 leader？**

答：在这里，客户端知道整个固定服务器列表。例如系统有三台，它可以尝试其中一台；不是 leader 的服务器可以给出 leader 的提示，再转向适当的节点。这些提示和超时一起用于寻找能够处理请求的服务器。

**问：服务器必须地理上很近吗？**

答：没有这种原则限制，分得很远也可以；只是复制日志需要通信，跨地域会使延迟变大。

**问：KV 服务什么时候真正执行日志条目？是 leader 先执行，再告诉 follower 吗？**

答：只有当 Raft 认定条目已提交、不会再被撤回时，才能交给 KV 层。leader 一旦知道可以提交，就能交付给自己的 KV 服务；follower 怎样获知这个事实，接下来用消息时间线解释。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–31:00 一次新命令的消息路径：确认存储与通知提交分开

设有 leader、F1、F2 三台服务器。客户端请求到达 leader，leader 把操作追加到日志，并向两个 follower 发出 AppendEntries。假设 F1 先收到，验证后追加到自己的日志，然后返回确认。

<section class="lecture-slide rag-ppt" id="s1696" aria-labelledby="s1696-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1696-original" title="课堂板书 28:16 · 第一支 yes 从哪里来"><img src="assets/screen/mit-6824-05-t1696.webp" width="1643" height="916" alt="课堂板书 28:16：F1 保存日志后先向主返回 yes" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1696" title="从 28:16 打开原片（新标签页，原站可能有声音）" aria-label="从 28:16 打开原片（新标签页，原站可能有声音）"><time>28:16</time></a></div></header>
<div>
<h4 id="s1696-title">第一支 yes 从哪里来</h4>
<p>把时间从上往下读。中间的 F1 日志已经接上新记录，向左的 yes 回到主；最右的 F2 不必先回同一声 yes。</p>
</div>
</div>
</div>
</section>

此时 leader 自己和 F1 共两份，构成三台中的多数。在这个正常的新条目例子里，leader 就可以提交，不必等 F2。课程实现通过 Go channel 把已提交的命令交给上层，这个通道就是 `applyCh`；上层读取并执行命令。

<section class="lecture-slide rag-ppt" id="s1728" aria-labelledby="s1728-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1728-original" title="课堂板书 28:48 · 两份存储证据，主先交付"><img src="assets/screen/mit-6824-05-t1728.webp" width="1643" height="916" alt="课堂板书 28:48：主日志上方新添通往 K/V 的弯箭头" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1728" title="从 28:48 打开原片（新标签页，原站可能有声音）" aria-label="从 28:48 打开原片（新标签页，原站可能有声音）"><time>28:48</time></a></div></header>
<div>
<h4 id="s1728-title">两份存储证据，主先交付</h4>
<p>左侧从日志伸向上方 K/V 的箭头是本机交付。它出现时，图中只有中间那台返回了 yes；主本地已保存的一份也要计入。</p>
</div>
</div>
</div>
</section>

F2 之后也可能成功追加并返回。但这时 follower 只知道自己保存了条目，并不知道 leader 最终收到了哪些回复，因此还不能仅凭自己那一份日志就宣布执行。

leader 后续发送 AppendEntries 时，会同时携带两类信息：可能新增的条目，以及此前已经提交到哪里。课堂以“又有一个客户端请求”作为下一次发送的例子。follower 收到提交通知以后，就能按序把对应操作交给本地 KV 实例。

<section class="lecture-slide rag-ppt" id="s1845" aria-labelledby="s1845-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1845-original" title="课堂板书 30:45 · 下一轮消息把提交边界带过去"><img src="assets/screen/mit-6824-05-t1845.webp" width="1643" height="916" alt="课堂板书 30:45：两条确认与下一轮 AppendEntries，三个副本各自向上应用" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1845" title="从 30:45 打开原片（新标签页，原站可能有声音）" aria-label="从 30:45 打开原片（新标签页，原站可能有声音）"><time>30:45</time></a></div></header>
<div>
<h4 id="s1845-title">下一轮消息把提交边界带过去</h4>
<p>两支朝左的 yes 是存储确认。看更下方朝右的 AppendEntries，再看 F1、F2 各自往上的箭头：获知提交之后，才各自交付。</p>
</div>
</div>
</div>
</section>

**问：follower 回复成功，是表示写进日志了吗？**

答：是的。这个回复是日志复制的确认，不是说 follower 已经执行完 KV 操作。

> **编者校注：** `leaderCommit` 也随空的心跳发送，不必等下一个客户端请求。多数包含 leader 自己，不是“多数 follower，再加 leader”。

<span class="lecture-point" id="t1860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1860" title="从 31:00 打开原片（新标签页，原站可能有声音）">31:00</a>–33:00 问答：已有多数之后，某台机器又崩溃怎么办

**问：刚刚获得一个勉强够用的多数，其中一台就坏了；日志难道不必须写到磁盘吗？**

答：必须。论文把一部分状态列为 stable storage 中的持久状态，日志就是其中之一，另外还有任期号等。服务器恢复后，应当重新找到这些日志，不能把此前的确认当作从来没有发生。

**问：F1 回复成功，leader 已提交，但还没来得及通知其他 follower 就崩溃了。它们不知道要执行，会不会出问题？**

答：日志记录还在 surviving follower 上。选举规则会保护这些必须保留的记录，后面产生的新 leader 会继续传播并使其执行。讲师在这个三节点例子中先用“拥有记录的 follower 会成为 leader”解释，表示稍后还要详细讨论选举限制。

<section class="lecture-slide rag-ppt" id="s1877" aria-labelledby="s1877-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1877-original" title="课堂板书 31:17 · 把故障插在回信刚到的地方"><img src="assets/screen/mit-6824-05-t1877.webp" width="1643" height="916" alt="课堂板书 31:17：加粗的第一支确认箭头标出讨论的故障位置" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1877" title="从 31:17 打开原片（新标签页，原站可能有声音）" aria-label="从 31:17 打开原片（新标签页，原站可能有声音）"><time>31:17</time></a></div></header>
<div>
<h4 id="s1877-title">把故障插在回信刚到的地方</h4>
<p>左侧第一支 yes 的箭头被加粗。若在这里截断时间线，后面给从机的通知还没发出；先问 X 是否已在本届到达多数，再问哪台知道它能执行。</p>
</div>
</div>
</div>
</section>

另一位同学接着追问：即使操作最后不会丢失，leader 在形成共识之后、通知执行之前故障，是否仍会推迟执行？讨论因此进一步区分“最终正确”与“立即完成”。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–35:00 最终会执行，不表示没有换主停顿

同学重新表述：论文中的提交意味着可以交给状态机；如果 leader 没来得及把这个信息告诉别人，执行是否会延迟？

讲师先沿用三节点情形解释：旧 leader 故障后，客户端暂时不能靠它处理新操作，需要选出新 leader；已有日志不会因此凭空消失。持有受保护日志的服务器接任后，会把它传播给另一台，最后大家仍按同一顺序执行。旧 leader 的 KV 层可能已经执行过，也不会改变应当保留的历史。

同学强调自己同意最终会完成，只是在问会不会变慢。讲师确认：当然会延迟。**正确性允许在换主期间停顿。**

**问：新 leader 会把完整日志发给所有 follower 吗？**

答：它先从日志末尾附近尝试；follower 如果不认识那个前缀边界，leader 就退回更早的位置重试。极端情况下，一台 follower 错过了全部条目，确实可能需要从头补日志。具体回退协议后面再讲。

## 日志里多记的任期有什么用？

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 KV 已有数据库，为什么还要一份日志

KV 服务已经保存了键值表，为什么 Raft 还要保存操作日志，看上去把信息存了两遍？刚才的问答已经提示了几个原因。

第一，**重传**。发给 follower 的 AppendEntries 可能丢失，leader 必须还能找到要再次发送的命令。第二，也是特别重要的原因，是**顺序**。每个副本必须按同样顺序接收并执行命令，日志位置提供了明确的序列。

第三，**持久恢复**。一个副本，甚至全部副本，都可能崩溃再启动。恢复后仍需要保有历史，才能重放或补齐落后者。第四，**容纳暂定命令**。follower 收到操作时，未必已经知道它是否提交；在决定执行还是被后续历史替换之前，需要一个存放它的位置。

<section class="lecture-slide rag-ppt" id="s2267" aria-labelledby="s2267-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2267-original" title="课堂板书 37:47 · 暂存也是日志的工作"><img src="assets/screen/mit-6824-05-t2267.webp" width="1643" height="916" alt="课堂板书 37:47：Why logs 列出顺序、重传、持久化、暂存以及副本一致性" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2267" title="从 37:47 打开原片（新标签页，原站可能有声音）" aria-label="从 37:47 打开原片（新标签页，原站可能有声音）"><time>37:47</time></a></div></header>
<div>
<h4 id="s2267-title">暂存也是日志的工作</h4>
<p>除了 order，左侧还写了重传、持久化、给 tentative 条目留空间。右侧括起的“日志一致”是持续同步的目标，不是每个瞬间所有尾部都相同。</p>
</div>
</div>
</div>
</section>

因此，日志与 KV 表承担不同职责。日志在运行过程中可以暂时不一致：有的副本快，有的副本慢。等系统能够正常通信、持续修复，且客户端停止追加之后，日志会趋于一致；各 KV 副本再按相同顺序应用，得到相同状态。

> **编者校注：** 最后这句话有网络恢复及持续推进的前提，不能理解为永久隔离的副本也会自动追上。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–41:00 条目中的 command、term 与 index

一条日志记录里包含 command，也就是将来交给应用的操作，例如带参数的 Put 或 Get。对 Raft 内部推理来说，可以暂时把命令当成不透明内容，不必分析每种业务操作。

条目还携带 term：它最初由 leader 创建时所属的任期。一个任期最多有一位当选 leader，所以 term 间接标识了由哪一届 leader 创建。index 则是这条记录在日志序列中的位置。

把 index 与 term 放在一起，就能约束条目身份：同一索引、同一任期不应对应两种不同命令，因为同任期只有一个 leader，而它不会在自己的同一位置创建两个不同条目。

<section class="lecture-slide rag-ppt" id="s2389" aria-labelledby="s2389-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2389-original" title="课堂板书 39:49 · 下标在格外，任期在格内"><img src="assets/screen/mit-6824-05-t2389.webp" width="1643" height="916" alt="课堂板书 39:49：第 i 格内部有命令和创建任期，格上是索引" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2389" title="从 39:49 打开原片（新标签页，原站可能有声音）" aria-label="从 39:49 打开原片（新标签页，原站可能有声音）"><time>39:49</time></a></div></header>
<div>
<h4 id="s2389-title">下标在格外，任期在格内</h4>
<p>上方的 i 指向 log index；格内分写 command 和 term，下方标的是创建它的 leader 所在的任期。换主后重发，不给旧条目改出生任期。</p>
</div>
</div>
</div>
</section>

这里有人问日志条目会不会被覆盖，讲师回答可能，会在后面解释。接下来把 Raft 拆成两件事：每个任期怎样选出 leader，以及在故障和换主后怎样让日志重新一致。先讲选举。

<section class="lecture-slide rag-ppt" id="s2448" aria-labelledby="s2448-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2448-original" title="课堂板书 40:48 · 日志题分成两个问题"><img src="assets/screen/mit-6824-05-t2448.webp" width="1643" height="916" alt="课堂板书 40:48：日志格子下面列出选主与日志收敛" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2448" title="从 40:48 打开原片（新标签页，原站可能有声音）" aria-label="从 40:48 打开原片（新标签页，原站可能有声音）"><time>40:48</time></a></div></header>
<div>
<h4 id="s2448-title">日志题分成两个问题</h4>
<p>板书下方新增两行：选出 leader、使日志重新一致。图里没有出现标明某个条目已提交的边界，不能从这张图推出提问所指的一定是已提交条目。</p>
</div>
</div>
</div>
</section>

> **识别与技术校注：** 40:03 附近 ASR 的问题是 “will … commit a log interest be overwritten”，无法可靠判断原话是否明确说了 committed。板书这里只标出 command、term 与 index，未给出提交边界；不凭字幕把它确定译成“已提交条目会被覆盖”。协议只允许覆盖冲突的**未提交**条目；已提交条目不可被改成另一个命令。

## 没有心跳以后，谁有资格接任？

<span class="lecture-point" id="t2460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）">41:00</a>–44:00 心跳停止以后，从 follower 变为 candidate

设系统稳定在 term 10，一台 leader、两台 follower。leader 正常时定期发送 AppendEntries；有客户端请求就携带新日志，没有请求也要发送心跳。心跳是没有新条目的 AppendEntries，而不是另一套完全无关的协议。

follower 维持 election timeout。收到有效 leader 消息，就继续等待；长时间没有收到，定时器到期，便开始选举。假设 F1 最先超时，它把自己的任期从 10 增到 11，成为 candidate，给自己投票，并向其他成员请求选票。

<section class="lecture-slide rag-ppt" id="s2597" aria-labelledby="s2597-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2597-original" title="课堂板书 43:17 · 波浪线隔开了谁"><img src="assets/screen/mit-6824-05-t2597.webp" width="1643" height="916" alt="课堂板书 43:17：第 10 任期主与两从机隔离，中间从机先超时" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2597" title="从 43:17 打开原片（新标签页，原站可能有声音）" aria-label="从 43:17 打开原片（新标签页，原站可能有声音）"><time>43:17</time></a></div></header>
<div>
<h4 id="s2597-title">波浪线隔开了谁</h4>
<p>左侧 L 和两名 follower 都先标 10。波浪线右边的中间机器在 election timeout 处画了一道横线，表示它决定不再等心跳。</p>
</div>
</div>
</div>
</section>

旧 leader 如果确实停了，不会回应；F2 可以投票给 F1。F1 的自己一票加 F2 一票，达到三台中的多数，于是成为 term 11 的 leader。客户端找到它以后，正常复制可以恢复。

<section class="lecture-slide rag-ppt" id="s2656" aria-labelledby="s2656-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2656-original" title="课堂板书 44:16 · 自投加上右边的一票"><img src="assets/screen/mit-6824-05-t2656.webp" width="1643" height="916" alt="课堂板书 44:16：两名从机交换投票消息，中间成为任期 11 的主" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2656" title="从 44:16 打开原片（新标签页，原站可能有声音）" aria-label="从 44:16 打开原片（新标签页，原站可能有声音）"><time>44:16</time></a></div></header>
<div>
<h4 id="s2656-title">自投加上右边的一票</h4>
<p>中间时间线旁的小环是先投自己，横跨右侧的两支箭头是一问一答。底部改写 L₁₁，左侧原主不必参与这次交接。</p>
</div>
</div>
</div>
</section>

这里靠的是多数票，并不要求已经失联的旧 leader 认可这次接任。否则每次都必须等旧 leader 恢复，容错就失去意义。

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–46:00 旧 leader 回来，会不会又出现脑裂

也许 term 10 的 leader 根本没坏，只是与其他两台网络分区。它可能仍有客户端，仍自认为是 leader。网络后来恢复，系统看上去就有了两位“自称 leader”的服务器。

但它若拿 term 10 的 AppendEntries 去找已经进入 term 11 的服务器，对方会拒绝，并在响应中返回自己更高的任期。旧 leader 发现 11 大于自己的 10，就更新任期、退回 follower。

即使还没收到这条消息，它也不能在少数侧提交新的命令，因为无法得到所需多数。真正保护服务的不是它立即意识到自己下台，而是旧任期无法再得到与新多数相容的提交证据。

<section class="lecture-slide rag-ppt" id="s2747" aria-labelledby="s2747-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2747-original" title="课堂板书 45:47 · 旧主还能收到客户的请求"><img src="assets/screen/mit-6824-05-t2747.webp" width="1643" height="916" alt="课堂板书 45:47：第 10 任期旧主被第 11 任期拒绝" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2747" title="从 45:47 打开原片（新标签页，原站可能有声音）" aria-label="从 45:47 打开原片（新标签页，原站可能有声音）"><time>45:47</time></a></div></header>
<div>
<h4 id="s2747-title">旧主还能收到客户的请求</h4>
<p>左边 C 的箭头依然抵达第 10 任期的旧主；旧主再向右试探，回程写着 No 和更高的任期。右下 No split brain 指的是不能分别决定冲突的历史。</p>
</div>
</div>
</div>
</section>

所以这里可以暂时存在不同任期的“自认 leader”，却不能让两个分区各自提交相互冲突的新历史。多数规则与任期号共同阻止了这个问题。

> **编者校注：** 旧 leader 退为 follower 后，可以直接跟随现有的新 leader；不要求为了让原来的三台重新联系就再进行一次选举。

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）">46:00</a>–48:00 分票：两个 candidate 都只拿到自己的一票

接着看另一种失败。旧 leader 失联，两台 follower 几乎同时超时，各自进入 term 11、投自己一票，并互相发送 RequestVote。

每台服务器每个任期最多投给一个候选者。既然已经投给自己，就不能再投给对方。结果两位候选者都只有一票，谁也没有多数，这一轮没有 leader。

<section class="lecture-slide rag-ppt" id="s2837" aria-labelledby="s2837-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2837-original" title="课堂板书 47:17 · 两支拉票箭头交叉"><img src="assets/screen/mit-6824-05-t2837.webp" width="1643" height="916" alt="课堂板书 47:17：两名候选者自投后交叉拉票，各有一票" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2837" title="从 47:17 打开原片（新标签页，原站可能有声音）" aria-label="从 47:17 打开原片（新标签页，原站可能有声音）"><time>47:17</time></a></div></header>
<div>
<h4 id="s2837-title">两支拉票箭头交叉</h4>
<p>右边两名候选者都先画了回环，各有一个 1。等交叉的请求抵达，两人的票都用掉了。下面的 One vote per term 禁止这一轮再改投。</p>
</div>
</div>
</div>
</section>

再过一个超时时间，它们可以进入 term 12，开始下一轮。但若二者总是在相同时间触发、以相同方式运行，每一轮都会再次分票，系统永远无法推进。

Raft 用随机化的选举超时打破这种对称性。目的不是让同一任期可以多投票，而是让下一次更可能只有一位候选者先开始，并在其他节点开始竞选之前完成选举。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–52:00 随机超时要兼顾分票、误判与恢复延迟

论文举例从 150–300 ms 区间选择随机超时。重新开始等待或选举时，不要让各节点永远重复同一个同步节奏，而要重新得到随机化的等待时间。如果区间足够宽，最先到期者就有机会完成一轮请求投票，并发出新 leader 的心跳，压住其他节点的竞选。

<section class="lecture-slide rag-ppt" id="s2960" aria-labelledby="s2960-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2960-original" title="课堂板书 49:20 · 同样两人，下一次不要同时醒来"><img src="assets/screen/mit-6824-05-t2960.webp" width="1643" height="916" alt="课堂板书 49:20：分票图下方新增随机选举超时 150 到 300 毫秒" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=2960" title="从 49:20 打开原片（新标签页，原站可能有声音）" aria-label="从 49:20 打开原片（新标签页，原站可能有声音）"><time>49:20</time></a></div></header>
<div>
<h4 id="s2960-title">同样两人，下一次不要同时醒来</h4>
<p>分票图下方加了随机超时和 150 ms、300 ms 两个端点。它们界定一段抽取范围，不是两台机器各自固定一个值。</p>
</div>
</div>
</div>
</section>

偶尔仍可能分票，随机化不是禁止冲突；它让连续很多轮都撞在一起的概率下降。

超时不能太短。若它甚至比一次正常心跳间隔还短，丢一个包就会引起新选举。这样虽然不应该破坏安全，却会让客户端反复等换主，服务几乎不可用。通常应留出几个心跳或网络往返的余地，让短暂丢包有机会恢复。

随机区间也不是越大越好。变宽可以减少近同时启动，但可能选到很大的超时，真实故障后就要长时间等待。论文的性能实验是在它的具体网络环境中评估这些折中，得到了相应的量级建议。

<section class="lecture-slide rag-ppt" id="s3109" aria-labelledby="s3109-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3109-original" title="课堂板书 51:49 · 三行约束要一起满足"><img src="assets/screen/mit-6824-05-t3109.webp" width="1643" height="916" alt="课堂板书 51:49：等待若干心跳、随机化、缩短停顿三点" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3109" title="从 51:49 打开原片（新标签页，原站可能有声音）" aria-label="从 51:49 打开原片（新标签页，原站可能有声音）"><time>51:49</time></a></div></header>
<div>
<h4 id="s3109-title">三行约束要一起满足</h4>
<p>第一行要容得下若干次心跳，第二行要随机，最后一行又要求真实停机时间尽量短。把范围拉得无限长也不合格。</p>
</div>
</div>
</div>
</section>

课堂最后口头说实验较宽松，约一秒内恢复通常就比较合适；随后聊天区继续讨论实验超时数字。这里不是给出可以跨版本照抄的测试阈值。

> **版本校注：** 2021 链接讲义写“测试器要求五秒内完成选举”，课堂此处说“约一秒恢复大体可行”；两者一个是讲义阈值、一个是口头建议。现行要求应查 2026 实验说明。随机化改善活性，也不提供任意网络调度下的固定完成时间保证。

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）">52:00</a>–54:00 为什么自己投给自己，也必须持久记录

再考虑 F1 在 term 11 给自己投票。协议要求把任期和投票对象写入稳定存储。讲师问：为什么需要这样做，不能只在内存里记着吗？

同学回答：因为它可能崩溃。F1 投完票后马上故障，恢复时若忘记已经投过票，又可能给另一个 candidate 投票。若之前投的是 F3，也一样不能因为重启就改投。

<section class="lecture-slide rag-ppt" id="s3200" aria-labelledby="s3200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3200-original" title="课堂板书 53:20 · 自投也要写进稳定存储"><img src="assets/screen/mit-6824-05-t3200.webp" width="1643" height="916" alt="课堂板书 53:20：主失效，第一名从机在第 11 任期自投并将决定存盘" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3200" title="从 53:20 打开原片（新标签页，原站可能有声音）" aria-label="从 53:20 打开原片（新标签页，原站可能有声音）"><time>53:20</time></a></div></header>
<div>
<h4 id="s3200-title">自投也要写进稳定存储</h4>
<p>原主时间线上打叉，中间节点在 11 旁画回到自己的箭头。左邻的小圆柱与投票者编号相连，提醒重启后仍要认得这张票。</p>
</div>
</div>
</div>
</section>

同一任期只有一位 leader，依赖每个成员在这一任期只能支持一个候选者。这个约束必须跨越崩溃恢复成立，而不是仅在一次进程运行期间成立。

因此，稳定存储不只是保护客户端数据，还保护协议已经做出的承诺。否则两个多数虽有交点，交点却会因为遗忘而向两边都投“是”，交集就失去安全意义。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:25 问答：恢复角色、Figure 2 与阶段性实验

**问：Figure 2 保存了 currentTerm、votedFor，为什么没有列出要持久化 candidate、follower、leader 角色？**

答：恢复时先作为 follower。之后根据收到的消息或超时开始选举，再确定自己是否当选。不能因为崩溃前是 leader，恢复后就直接延续旧的领导资格。

<section class="lecture-slide rag-ppt" id="s3408" aria-labelledby="s3408-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3408-original" title="课堂板书 56:48 · 投过票与恢复成什么角色分开"><img src="assets/screen/mit-6824-05-t3408.webp" width="1643" height="916" alt="课堂板书 56:48：自投者旁标稳定存储，另两名从机在右侧" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3408" title="从 56:48 打开原片（新标签页，原站可能有声音）" aria-label="从 56:48 打开原片（新标签页，原站可能有声音）"><time>56:48</time></a></div></header>
<div>
<h4 id="s3408-title">投过票与恢复成什么角色分开</h4>
<p>看横线旁的回环、圆柱和下面的短折线。讨论把崩溃插在自投之后；需要恢复的是投票承诺，而不是让重启者继续以旧角色发号施令。</p>
</div>
</div>
</div>
</section>

讲师提醒：[Figure 2 的协议表](http://nil.csail.mit.edu/6.824/2021/papers/raft-extended.pdf#page=4)上出现的规则，每一条都要认真实现，省略任何细节都很可能出错。但 Figure 2 也不是把整个并发程序的所有细节都写完了，尤其 RequestVote、AppendEntries 的响应怎样与本地其他事件交错，还需要实现者思考。

**问：既然只做选举也需要持久化，为什么当时 Lab 2 的代码把保存状态标在 2C？前面的 2A 是否也必须马上做？**

答：早期测试没有用完整的崩溃恢复来考察这一点，2C 才会明确测试机器崩溃。阶段安排不改变完整协议的持久化要求。

讲师确认大家是否跟上，随后转到日志分歧：日志不仅会有进度差异，也可能在同一位置留下不同任期的条目。

## 看图判断：哪些日志可能被覆盖？

<span class="lecture-point" id="t3445" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3445" title="从 57:25 打开原片（新标签页，原站可能有声音）">57:25</a>–60:00 最简单的分歧：leader 多了一条，别人还没有

这次不再画完整的消息时间线，而直接画各服务器的日志，并给出索引。设三台服务器在 index 10 都有 term 3 的条目，index 11 也一样。这可能来自 S1 在 term 3 作为 leader，先写自己，再把命令复制给 S2、S3。

接下来它在 index 12 追加一条命令，却在传播完成前崩溃。于是只有一台，或者只有部分服务器有这条记录，其他日志更短。

<section class="lecture-slide rag-ppt" id="s3557" aria-labelledby="s3557-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3557-original" title="课堂板书 59:17 · 先造出一个缺口只在末尾的例子"><img src="assets/screen/mit-6824-05-t3557.webp" width="1643" height="916" alt="课堂板书 59:17：S1 比 S2、S3 多出一个任期 3 的第 12 项" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3557" title="从 59:17 打开原片（新标签页，原站可能有声音）" aria-label="从 59:17 打开原片（新标签页，原站可能有声音）"><time>59:17</time></a></div></header>
<div>
<h4 id="s3557-title">先造出一个缺口只在末尾的例子</h4>
<p>三行都已经走过 10、11，格子里的 3 是条目任期。只有首行又写了第 12 格：另外两台暂时只是短，还没有与它冲突的第 12 项。</p>
</div>
</div>
</div>
</section>

这种不一致很自然，不需要任何违反协议的节点。只要故障能发生在“写自己”与“别人收到”之间，日志就不可能在每个瞬间都完全一样。

更有趣的情况不是某一边少了一个尾巴，而是同一个索引在不同节点上出现不同任期。接下来的图就要解释这种状态如何产生。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–62:00 同一索引分别来自 term 4 和 term 5，可能吗

课堂给出的状态是：三台在 index 10 都有 term 3；S1 缺少 index 11，S2、S3 在那里有 term 3；到 index 12，S2 有 term 4 的记录，而 S3 有 term 5 的记录。

**问：这样的日志组合是否可能？请给出一种执行过程。**

同学从故障顺序解释：S2 或 S3 曾在 term 3 当 leader，把一部分日志传播给所有节点，又把后面的记录只传播给其中一部分。随后发生故障或隔离，S2 被选成新的 leader。发言一度说成 term 2，讲师立即确认这里应该是 **term 4**。

S2 可以取得 S1 的支持而当选，并在自己日志中写入 term 4 的新条目，随即在把这条记录复制出去之前故障。之后 S3 在适当的可达条件下进入 term 5，当选后又在相同索引创建自己的记录。这样就能留下同位置、不同 term 的暂定尾部。

<section class="lecture-slide rag-ppt" id="s3680" aria-labelledby="s3680-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3680-original" title="课堂板书 61:20 · 再造出同一格两种历史"><img src="assets/screen/mit-6824-05-t3680.webp" width="1643" height="916" alt="课堂板书 61:20：左右对照日志长度差与索引 12 的任期分歧" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a></div></header>
<div>
<h4 id="s3680-title">再造出同一格两种历史</h4>
<p>竖线两边是两道题，不是前后两帧。右侧第二、三行在 11 仍相同，12 却分别是 4、5；第一行还只到 10，可以在两届分别投票。</p>
</div>
</div>
</div>
</section>

这里的目的不是说两条都能执行，而是说明两条都能暂时出现在日志里。对外执行前的提交限制，正是为了让这种暂存差异不变成状态机冲突。

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–64:07 Figure 7 练习：哪些条目必留、必删、取决于后续

讲师转向论文 Figure 7，先口头说了 Figure 6，随后纠正为 Figure 7。图中展示了与新 leader 日志不同的各种 follower 状态：有的缺条目，有的多出未提交条目，有的两者都有。

<section class="lecture-slide rag-ppt" id="s3765" aria-labelledby="s3765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3765-original" title="课堂投影 62:45 · Figure 7 原题先不看批注"><img src="assets/screen/mit-6824-05-t3765.webp" width="867" height="569" alt="课堂投影 62:45：投影含顶行与 a 至 f 的六种 follower 日志" /></figure>
<div><span>课堂投影</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3765" title="从 62:45 打开原片（新标签页，原站可能有声音）" aria-label="从 62:45 打开原片（新标签页，原站可能有声音）"><time>62:45</time></a></div></header>
<div>
<h4 id="s3765-title">Figure 7 原题先不看批注</h4>
<p>看最上面写着 leader for term 8 的一行，它最后一格却是 6。再从 a 到 f 各读一次末任期和末索引，别把行末数字读成当前选举任期。</p>
</div>
</div>
</div>
</section>

课前问题要求思考：如果图中上方那台没有继续充当 leader，接下来不同日志位置的命运是什么？哪些条目一定被替换，哪些一定保留，哪些存在不止一种可能结果？

讲师强调，理解哪些日志状态可能出现、这些状态之后可能怎样演变，是建立 Raft 直觉的重要练习。这里先不讲具体修复算法，而是先检查自己能否推演选举与日志结果。

<section class="lecture-slide rag-ppt" id="s3829" aria-labelledby="s3829-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3829-original" title="课堂投影与板书 63:49 · 顶行被划去以后，分三类作答"><img src="assets/screen/mit-6824-05-t3829.webp" width="1643" height="916" alt="课堂投影与板书 63:49：顶行横线和右侧三类问题" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3829" title="从 63:49 打开原片（新标签页，原站可能有声音）" aria-label="从 63:49 打开原片（新标签页，原站可能有声音）"><time>63:49</time></a></div></header>
<div>
<h4 id="s3829-title">顶行被划去以后，分三类作答</h4>
<p>讲师划过上方 leader，右侧写 Rejected、Accepted、Depends。划线改变的是课堂要推演的情境，不能据此直接删掉配置中的一个成员。</p>
</div>
</div>
</div>
</section>

随后安排一个约五分钟的 breakout room，请大家找出两个不是必然发生、但确实可能出现的结果，并讨论课前问题。工作人员开始处理分组。

<span class="lecture-point" id="t3847" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=3847" title="从 64:07 打开原片（新标签页，原站可能有声音）">64:07</a>–72:10 分组活动区间：只有零散会务字幕

64 分钟附近字幕仅保留了 host、participants 等分组管理用语，部分短句无法可靠辨认。此后有两段显著字幕空白：**64:55.839–67:12.839**、**67:15.839–71:52.840**。

67 分钟附近只有一句很短的“okay”；71 分钟末有几句不完整的过渡词。这段分镜中主要是停留的练习页、黑底会议名牌和返回时的摄像头画面，没有可恢复的各组技术讨论内容，也不以聊天或姓名画面填补。

72:10 左右，讲师询问大家是否还能听到自己的声音，进入全班讨论。这里保留上传录像的实际时间区间，不以讲义、论文或推测的学生回答填补空白。

## 回到图 7，逐行检验选举结果

<span class="lecture-point" id="t4330" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4330" title="从 72:10 打开原片（新标签页，原站可能有声音）">72:10</a>–74:00 回到全班：先修复屏幕共享，再讨论 f 的旧条目

讲师确认声音恢复，希望大家在分组中讨论得顺利，重新介绍 Figure 7 中相当复杂但都可能出现的日志分歧。有人提醒看不到屏幕，讲师发现忘了点击共享，补做操作后才继续。

讨论暂时把上方那台不再担任 leader 的情形作为前提。讲师用 f 行举例：它在 index 4 有一条 term 2 的记录。问题不是“这条记录如何出现”——图注已经解释了可能的历史——而是今后重新选主、重新同步时，它还能不能活下来。

这里要观察 candidate 能得到哪些票，而不是简单让每一格自己投一次多数表决。新的 leader 会以自己的日志为基础去修复其他 follower；因此谁有可能成为 leader，决定了哪些暂定尾部有可能继续存在。

> **编者校注：** 论文 Figure 7 的 a–f 原本是“可能的 follower 状态”示例；课堂练习把它们放在一个具体投票情境中讨论。后续还反复变动“上方节点不存在、没有当选还是已经故障”的说法。以下保留讨论过程，不把一张示意图当作已知完整执行历史。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 必须替换的 term 2，与可能保留的 term 7

**问：f 在 index 4 的 term 2 条目能保留吗？**

同学回答不能，并从较新的日志、已提交历史或 f 无法当选等方向解释。讲师强调：f 不能靠自己的旧日志当选；能够当选的其他服务器在该位置有 term 4，修复后 f 的这一格会变成 term 4。因此这同时给出一个会被拒绝的条目，和一个会保留下来的条目。

<section class="lecture-slide rag-ppt" id="s4517" aria-labelledby="s4517-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4517-original" title="课堂投影与板书 75:17 · f 的第 4 格被点名"><img src="assets/screen/mit-6824-05-t4517.webp" width="1643" height="916" alt="课堂投影与板书 75:17：f 第 4 格下方标 No 和 4" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4517" title="从 75:17 打开原片（新标签页，原站可能有声音）" aria-label="从 75:17 打开原片（新标签页，原站可能有声音）"><time>75:17</time></a></div></header>
<div>
<h4 id="s4517-title">f 的第 4 格被点名</h4>
<p>自下而上的箭头指向 f 的第一个紫色 2。旁边写 No 和一个 4，指向会覆盖它的那一届记录；这里比较的是同一索引，不是把任期 2 全部作废。</p>
</div>
</div>
</div>
</section>

**问：有没有结果取决于后续的条目？**

同学指出 d 末尾的 term 7。若 d 当选，它会推动自己的日志成为共同历史，这些 7 就可能保留。

相反，如果 d 暂时不可达，c 可以在合适的选举中成为 leader，继续推进自己的日志。等 d 恢复，其冲突尾部就可能被新的历史替换。于是 term 7 的那些条目是“可能保留”，而不是“保证保留”。

<section class="lecture-slide rag-ppt" id="s4576" aria-labelledby="s4576-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4576-original" title="课堂投影与板书 76:16 · 圈住 d 的两个 7"><img src="assets/screen/mit-6824-05-t4576.webp" width="1643" height="916" alt="课堂投影与板书 76:16：d 末尾两个 7 被同一个圈围住" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4576" title="从 76:16 打开原片（新标签页，原站可能有声音）" aria-label="从 76:16 打开原片（新标签页，原站可能有声音）"><time>76:16</time></a></div></header>
<div>
<h4 id="s4576-title">圈住 d 的两个 7</h4>
<p>圈在 d 的第 11、12 格，右侧 Depends 下面划了线。若 d 赢，它能延续这两项；若另一位合格者先赢并写入冲突后缀，命运就不同。</p>
</div>
</div>
</div>
</section>

> **编者校注：** “修复后必然替换”以系统之后能选出合法 leader 并继续通信为前提。正文格子中的数字都是**条目的任期**，不是命令值。不能只看到某个数字出现在许多行，就省掉论文 §5.4.2 的提交条件。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–78:00 学生追问：a 也可以当 leader，不需要 d 真的坏掉

有同学问：a 是否也可以当选？讲师先说，如果 c、d 停了，a 可以。学生随即追问：它们不必真的停机吧，只要 a 先发起选举，先拿到足够票就行？

讲师回到日志比较：末条 term 相同的时候，要比较日志长度。讨论起初倾向先让 d 停机，以免它更新的日志影响选举；但学生指出，这里不需要所有人都给 a 投票。

假设 a 先拿到自己、b、e、f 的支持，这已经可以形成所需多数。c、d 即使在线，也不必成为这个投票多数的一员。它们不给 a 投票，并不等于拥有一票否决权。

讲师接受这个关键点：a 可以不靠 d 的参与得到多数，即使 d 实际也在回应选举消息。这把问题从“谁的日志全局最新”改成了“谁能获得某个合法多数”。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–80:00 第二层争论：收到 d 的回复，a 会不会必须退选

另一个问题马上出现：candidate 看到更高 term 的消息会退回 follower。如果 d 的日志里有 term 7，而 a 的末条只有 term 6，a 收到 d 的拒票，会不会必然退选？

<section class="lecture-slide rag-ppt" id="s4699" aria-labelledby="s4699-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4699-original" title="课堂投影与板书 78:19 · 这一箭头指 d，问题却在回信字段"><img src="assets/screen/mit-6824-05-t4699.webp" width="1643" height="916" alt="课堂投影与板书 78:19：左边箭头指 d，右边写 7 和问号" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4699" title="从 78:19 打开原片（新标签页，原站可能有声音）" aria-label="从 78:19 打开原片（新标签页，原站可能有声音）"><time>78:19</time></a></div></header>
<div>
<h4 id="s4699-title">这一箭头指 d，问题却在回信字段</h4>
<p>d 行末尾是 7，右边仍是问号。它足以影响 d 对 a 的日志评价，却不是 RequestVote 回复里的 currentTerm；后者没有画在每一行里。</p>
</div>
</div>
</div>
</section>

讨论在这里一度把两个不同的 term 混在一起。有人说 a 只需更早拿到多数，有人又指出稍后收到 d 的响应还是会下台。讲师认为问题很重要，原本想把它留到下一讲开头，避免十秒钟里草率讲完。

同学继续对照 Figure 4 的状态转换：candidate 发现更高任期会退为 follower；也有人问，是不是只有当前 leader 的 AppendEntries 才会使它退选，RequestVote 又该怎样处理？

这时一位同学指出解开问题的关键：**服务器当前所处的任期，与日志里最后一条记录的任期，不是同一个数。** 后续讨论才开始围绕这个区别展开。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）">80:00</a>–82:00 currentTerm 可以前进，日志末条却仍停在 term 6

同学解释：a 的最后一条日志来自 term 6，并不意味着 a 的 `currentTerm` 只能是 6。它可能已经参与了后面的选举，当前 term 是 7，甚至更高，却一直没有接收新的日志条目。

例如 a 可以在 term 8 发起选举，而 d 的最新日志条目仍是 term 7。d 可能因 a 的日志不够新而投反对票，但“d 有一条 term 7 的日志”不会自动使 term 8 的 a 退回 follower。

接着有人问：若 a 不知道 d 的存在，能不能独自把自己升到 term 7？另一位同学回应，即使知道 d，也要看具体的消息字段。RequestVote 响应携带接收方的 currentTerm 和是否授票；它不是把“我的末条日志 term”直接当作响应任期发回来。

所以需要逐条检查：竞选任期是多少、对方当前任期是多少、对方的日志新旧是什么、这一任期是否已经投过票。不能用图上最右边格子的一个数字替代全部协议状态。

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–84:00 拒绝投票与更高任期，是两个不同事件

讨论还没有立刻结束。有人转述聊天区意见：d 一拒票，a 就会意识到自己的 term 更小并退选。另一位同学再次区分，日志末条任期小不等于 currentTerm 小。

此处又出现一个过渡说法：“a 在 term 7 竞选会放弃，在 term 8 竞选则可以。”随后学生进一步纠正：如果假设 d 的 currentTerm 也是 7，a 也是 7，那么响应 term 并没有**严格大于** a 的 term，单凭这个响应仍不会触发“看到更高任期退选”的规则。讲师认可了“严格大于”这个关键条件。

有人引用论文 §5.4.1：既然比较最后条目的 index、term，不就应该让 d 当 leader 吗？回答是：这条规则决定的是**某个接收者愿不愿意给这个 candidate 投票**。d 可以投 no，其他服务器却可以投 yes。它不是让所有节点共同找出全局最大日志后才准许选举。

> **编者校注：** 同任期 candidate 收到合法 leader 的 AppendEntries，会转为 follower，这是另一条规则。不能把它与 RequestVote 拒票合并。某段“相同任期”的假设在特定历史中能否实际发生，还取决于此前谁已投票、谁曾当选；只看 Figure 7 的日志格子无法确定。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–86:00 e 的旧任期请求，与 a、c、d 的候选资格

**问：假如 e 在 term 5 发起选举，收到别人更高任期的回复呢？**

<section class="lecture-slide rag-ppt" id="s5088" aria-labelledby="s5088-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5088-original" title="课堂投影与板书 84:48 · 换成 e 试着竞选"><img src="assets/screen/mit-6824-05-t5088.webp" width="1643" height="916" alt="课堂投影与板书 84:48：箭头改指 e，左下标举例用的任期 5" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5088" title="从 84:48 打开原片（新标签页，原站可能有声音）" aria-label="从 84:48 打开原片（新标签页，原站可能有声音）"><time>84:48</time></a></div></header>
<div>
<h4 id="s5088-title">换成 e 试着竞选</h4>
<p>箭头已下移到 e，左下另写了 5。e 的日志末尾仍是 4；新写的 5 用来假设竞选任期，而不是给 e 追加一格。</p>
</div>
</div>
</div>
</section>

答：那就应该提高自己的 currentTerm 并停止这轮竞选。这个例子确实涉及 RPC 的更高任期，和“对方日志更长所以拒票”不同。

<section class="lecture-slide rag-ppt" id="s5120" aria-labelledby="s5120-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5120-original" title="课堂投影与板书 85:20 · 把可能的当选者圈定到三行"><img src="assets/screen/mit-6824-05-t5120.webp" width="1643" height="916" alt="课堂投影与板书 85:20：左侧 possible leaders 连到 a、c、d 三行" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5120" title="从 85:20 打开原片（新标签页，原站可能有声音）" aria-label="从 85:20 打开原片（新标签页，原站可能有声音）"><time>85:20</time></a></div></header>
<div>
<h4 id="s5120-title">把可能的当选者圈定到三行</h4>
<p>possible leaders 的分叉指 a、c、d。这里的 possible 很重要：它们各自存在能当选的情境，并不是说三者能在同一任期一起当选。</p>
</div>
</div>
</div>
</section>

讲师把问题收束到：在大家正讨论的日志配置下，谁有机会成为 leader？f 不行，e 也不行；学生给出 a、c、d，讲师确认这些是可能人选。

争论又回到 a：d 在线而且日志更新，为什么 a 仍可能当选？同学再次解释，d 只会不给 a 投票；a 仍可得到其他节点组成的多数。“我的日志比你新”不是全局任命权。

还要注意，未提交条目不是一个越多越必须保留的荣誉。某台机器可能曾是 leader，接受了操作，却没有把这些操作安全地复制出去。这些局部尾部并不因此变成未来所有 leader 必须继承的事实。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5160" title="从 86:00 打开原片（新标签页，原站可能有声音）">86:00</a>–88:00 d 曾在 term 7 当过 leader，与后来丢失尾部不矛盾

有人问：如果 d 不是 term 7 的 leader，它怎么会有 term 7 的条目？讲师与学生沿着图中历史推测，d 可能曾担任该任期的 leader，后来失联，上方那台在 term 8 当选。讲师也承认，自己没有一直围绕上方节点的完整历史作精确说明。

另一位同学想到安全性证明：a 缺少 d 的条目，却在更高任期当 leader，这不是论文证明中“不可能出现”的矛盾吗？

回答强调：论文保护的是**已经提交的条目**。d 的 term 7 尾部尚未提交，后来的 leader 没有它，不违背 Leader Completeness。它们只是暂定命令，不能把“在某台日志里存在”提升成“未来必须保留”。

> **编者校注：** 一台机器含 term 7 的条目，本身不能证明它曾是 term 7 的 leader；条目也可以从当时的 leader 复制而来。同样，leader 仍应尝试给未投自己票的 follower 复制日志，不能把课堂中一度出现的“a 不会联系 d”当作算法规则。

<span class="lecture-point" id="t5280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5280" title="从 88:00 打开原片（新标签页，原站可能有声音）">88:00</a>–90:00 已提交前缀与暂定尾部，以及多数计数的现场修正

讨论逐渐形成共识：必须保留的是已提交历史；带着这些历史的不同候选者之间，未提交尾部可以不同。未来 leader 可以缺少某个尚未提交的操作，而最终仍让所有状态机执行同一个序列。

同学继续指着图中的 4、5、6、7，询问哪些已经提交。现场出现了“只要刚好一半”的说法，随后纠正为严格超过一半、这里需要四台；又有人提醒，不要忘记上方那台日志也在图里。把顶行是否算入成员和是否算入已有副本混在一起，会立刻把结果数错。

<section class="lecture-slide rag-ppt" id="s5387" aria-labelledby="s5387-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5387-original" title="课堂投影与板书 89:47 · 圈出来的是待判断的任期段"><img src="assets/screen/mit-6824-05-t5387.webp" width="1643" height="916" alt="课堂投影与板书 89:47：a 行相邻任期分段和 e 行末尾的蓝色圈注" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5387" title="从 89:47 打开原片（新标签页，原站可能有声音）" aria-label="从 89:47 打开原片（新标签页，原站可能有声音）"><time>89:47</time></a></div></header>
<div>
<h4 id="s5387-title">圈出来的是待判断的任期段</h4>
<p>a 行的 4、5、6 分别被圈起，e 的尾部也有圈。不要把墨圈读成提交标记：图中没有 commitIndex，更没有交代每一项是在谁的任期内复制到多数的。</p>
</div>
</div>
</div>
</section>

讲师表示会在下一讲开头再回到这幅图，因为已经有人需要去上另一门课；愿意继续问的同学可以留下。

> **编者校注：** 图中顶行加 a–f 是七份日志，若按这七个固定成员推演，多数为四；顶行停机不会把门槛降为三。Figure 7 原图没有给出各节点 `commitIndex` 或完整复制历史。本段的逐格口头“已提交”判断不能当作严格证明；“旧条目当前在多数上”与“它已按协议提交”仍须区分，详见[课程资料 §4](#/c/mit-6.824-2021/lec/lec05?v=materials)。

## 课后追问：回复丢了，提交还在吗？

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–92:00 课后问答：这里说的重复，到底是哪一层的重复

**问：能再解释一下 log duplication 吗？什么时候出现重复？**

讲师起初以为问题在问 leader 如何让 follower 复制自己的日志；学生进一步指出，是前面提过的 detect duplicates。双方澄清以后，回到客户端重试。

客户端发送请求，leader 可能已经通过 Raft 提交并执行了操作，却在回复客户端之前崩溃。客户端只知道自己没有收到结果，于是把同一个请求发给新 leader。新 leader 再走一遍 Raft，这个请求就可能再一次从已提交日志中交付给 KV 层。

因此 KV 服务必须识别这两次其实是同一个逻辑请求。不是所有重复都由 Raft 本身解决；Raft 能让各副本看到相同日志序列，却不能仅凭业务参数猜出两条日志究竟是一次请求的重试，还是两次独立请求。

同学确认，这里是客户端没有收到响应的情形。讲师说是的，并提醒这是当时 Lab 3 将处理的内容。

<span class="lecture-point" id="t5520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5520" title="从 92:00 打开原片（新标签页，原站可能有声音）">92:00</a>–94:00 课后问答：没发出提交通知，是否意味着条目还能丢

一位同学重新提出先前的疑惑：按刚才的流程，leader 提交后，等新客户端消息一起通知 follower；如果恰好在通知前崩溃，其他节点怎么知道要执行？

讲师先强调，不能一写入自己的日志就提交，要等到多数保存的确认，再推进提交位置。学生的复述一度把“follower 确认存储”说成“所有 follower 都先提交”，讲师随后又说明，follower 是在知道 leader 已提交后才执行。

当问题再次落到“通知之前崩溃”，回答转向 Figure 7 的暂定日志，称有的记录会随之后的 leader 继续，有的不会。这段口头讨论混用了几个不同故障位置，需要分开理解。

> **技术校注：** 如果是**当前任期的新条目已可靠到达全体多数**，它已经满足该正常路径的提交条件；没有发送 `leaderCommit` 通知不会让它重新变成可丢条目，改变的只是其他副本何时知道并执行。若只是部分复制的未提交记录，则可能丢失；若新 leader 正在复制旧任期记录，则还必须检查论文 §5.4.2 的限制。不能将课堂此处的“可能不提交”套到所有已经提交的记录上。

<span class="lecture-point" id="t5640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5640" title="从 94:00 打开原片（新标签页，原站可能有声音）">94:00</a>–96:00 课后问答：新 leader 不认识原客户端，怎么回复

同学继续设想：旧 leader 复制了条目后故障，后来由新 leader 把它执行出来，那么新 leader 怎么知道最初是谁发起请求，要向哪条连接回复？

讲师把问题转回 KV 层。新 leader 从日志恢复并执行某个命令时，确实不一定有原客户端的那次 RPC 可以回复。但客户端没有收到结果，会重试；重试会到达新 leader，建立当前需要回答的请求。

此时服务需要识别重复，并找回此前执行得到的结果。课堂方案中，去重表不仅保存“这个请求已经做过”，还保存对应响应。新的请求到来时，可以把此前的结果交还客户端，而不是再次改变业务状态。

即使是 Get，也不能随便当作一次新读取来替代旧结果。第一次 Get 被执行后形成的响应可以记录在服务状态中，等同一请求的重试到来，再返回所记录的响应。

> **版本校注：** 这是 2021 课堂解释的请求去重方案。不能据此改写现行 2026 KV 的 versioned Put、`ErrMaybe` 等接口；相关区别集中在课程资料 §8.2 和现行实验指导。

<span class="lecture-point" id="t5760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5760" title="从 96:00 打开原片（新标签页，原站可能有声音）">96:00</a>–98:00 课后问答：Raft 能做 batching 吗

**问：Raft 与其他共识算法相比，哪些性能优化可以做？例如 leader 稍等一下，把多个命令装进一次 AppendEntries，看起来就很适合 batching。**

讲师起初回答 Raft 没有做这些优化，加入会让协议复杂一些。学生继续说明，自己的实现只要稍晚发送 AppendEntries，就已经自然地把多个条目放在一次 RPC 里，似乎不需要额外改变协议。

讲师随后认可可以一次发送多个条目，进一步把话题放到更一般的优化：有些业务操作可以交换顺序，某些协议会利用这种性质减少约束；基础 Raft 不主动分析业务命令的可交换性。它的性能也可能已经足以满足目标应用，不必为了每一种优化改变设计。

> **编者校注：** Figure 2 的 `entries[]` 明确允许一个 RPC 携带多个条目；论文 §9.3 也明确提到 batching 与 pipelining。因此不能把前半段口头回答记成“Raft 不支持批处理”。批量发送、允许多个在途 RPC、利用命令可交换性，是不同层次的优化。

<span class="lecture-point" id="t5880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=R2-9bsKmEbo&amp;t=5880" title="从 98:00 打开原片（新标签页，原站可能有声音）">98:00</a>–99:22 课后问答：会丢暂定条目，服务是否就不可靠

**问：如果日志条目可能丢失，是不是某些客户端请求永远不执行？Raft 只保证各副本最后执行同一个序列，那是不是只有能容忍丢请求的应用才可以使用？**

答：客户端本来就必须面对网络丢请求、丢响应。即使操作已执行，响应也可能没到，因此不能把“发送一次请求”当作“一定获得结果”。客户端需要能够重试。

这里区分的是：未完成、没有对客户端承诺成功的尝试，可能要由重试继续推动；一旦操作提交并执行，服务才能返回相应结果。不能把暂定日志可能被覆盖理解成系统会随意撤销已经确认的成功。

同学确认：真正提交并执行之后，服务器才会告诉客户端已做完。讲师再次把它接到刚才的去重表：表中保存执行该操作时形成的响应，重试时据此返回结果。

最后讲师询问是否还有问题，并感谢大家积极提问。元数据时长在 99:22 结束；原始最后一条字幕延至 99:24.159，本页没有把这 2.159 秒延长成新的录像内容。

## 引用与校订说明

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 5: Fault Tolerance: Raft (1)*，视频 ID `R2-9bsKmEbo`，频道 MIT 6.824: Distributed Systems；独立元数据记录时长 5962 秒、上传日 2021-03-02，入口见[公共资料](#/c/mit-6.824-2021)。各帧的时间链接可直接打开原片。
- 英文原语言自动字幕 `sources/p3-lec05/video.en-orig.json3`；规范化文件位于 `sources/p3-lec05/captions/`。已按 `reading-by-minute.txt` 从头到尾顺序阅读全部 2426 条 cue 文本，并定点核查带时间全文；分段为按话题划分的阅读区间，不声称逐句精确对齐。最初 640 ms 没有字幕，原始结束时间保留不改。
- 2021 课表链接的 [l-raft.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-raft.txt) 与 [Raft FAQ](http://nil.csail.mit.edu/6.824/2021/papers/raft-faq.txt) 已全文阅读。讲义首行仍为 “6.824 2020 Lecture 6”，实际使用 2021 URL 快照；FAQ 的 Last-Modified 为 2021-03-11，晚于视频上传，只作书面对照，不声称当堂已具备相同措辞。课程自有文字依[课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名。
- Diego Ongaro、John Ousterhout，*In Search of an Understandable Consensus Algorithm (Extended Version)*，2014；共享精读见[课程资料](#/c/mit-6.824-2021/lec/lec05?v=materials)。本讲指定范围至论文 §5 末，校注定点核对 Figure 2、Figure 7、§5.4、§8、§9.3；不把课后问答所触及的客户语义误标为本讲完整讲授了论文后半部。
- Raft/raft、Paxos、Viewstamped Replication、VMware FT、network partition、AppendEntries、commit、log、shard 等按书面资料规范化。未可靠辨认的姓名、会务短句及板书指代不补全。Figure 7 的争论、40:03 的 committed 识别疑点、92–94 分钟的提交混淆、batching 回答的修正均明确保留或校注。
- 未核音，分组内的讨论未录入可用字幕；未运行实验。视频独立 CC Attribution 标签不等于已确认其具体 CC 版本，也不延伸到论文的全文翻译许可。

- **课堂画面：** [MIT 6.824: Distributed Systems · Spring 2021 原片](https://www.youtube.com/watch?v=R2-9bsKmEbo)，Frans Kaashoek。按板书变化选取画面，裁去桌面、工具栏等无关区域，遮去会议头像、姓名及覆盖窗口；原片中已被遮挡的笔迹不补画。时间链接定位采样秒，不是换页时刻。现场投影的论文图表归各论文作者；视频标注 CC Attribution，不推定具体版本。
