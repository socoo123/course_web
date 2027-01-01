---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 11: Chain Replication；视频 ID 1uUcW-Mqg5o，英文原语言自动字幕
video: Lecture 11: Chain Replication · 94:19 · MIT 6.824: Distributed Systems · 上传日期 2021-03-30
license: 本视频独立元数据标注 Creative Commons Attribution license (reuse allowed)，未提供具体版本；本文为自主中文逐段整理译述。
status: 对照 2021 录像的 28 个课堂定格，未核音。全部 2360 条字幕依原顺序文本阅读，整理为 36 段，含开场 ZooKeeper 补讲与课后问答；讲述依据英文自动字幕，图注单独说明板上可辨认的内容。40:00–49:07 分组切换只有零星字幕，不能恢复讨论。字幕区间并集有 124 处间隙、共 725.411 秒，最长 283.061 秒，不等于静音检测；原始末条结束 94:19.840，超过整数片长 840 ms，原件保留。
---

# 链复制：从 ZooKeeper 排队锁到尾部提交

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

先看板上的两根箭头：一根指向排队锁代码里被圈出的 `p`，一根从 `commit point` 指向链尾。前者决定等谁，后者决定什么时候能答复。返场后再看同一张链图，绿色的捷径会把这两件事之间的差别暴露出来。

可以直接看[排队锁的行号更正](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s1006)、[提前回复反例](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s2996)或[三处故障并排图](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s5416)。

## 接着上讲：锁的排队与失效

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–02:00 测验、项目与一项旧课更正

讲师向不同时区的同学问好，今天要讨论 2004 年的 Chain Replication 论文。先提醒两项安排：周四有测验，范围在课表上，进一步说明会发到 Piazza；测验准备使用 Gradescope，在上课时间进行，约 80 分钟。

第二项是期末项目。想用项目替代当时 Lab 4 的同学，需要通过提交网站交几段项目提案，让教师判断范围是否合适并给反馈；选择直接做 Lab 4 的同学不用为项目另交材料。

讲师随后回到此前展示 Raft 2A、2B 的 Go 代码时讲过的 `defer`。当时有同学问：把 `defer` 放在一个代码块里，它什么时候执行？此前回答需要更正。

> **版本校注：** 这些是 2021 年安排；本路线实验固定为 2026 年版本，不沿用这里的编号、期限或接口。

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）">02:00</a>–03:00 defer 在函数返回时执行

`defer` 可以写在一个代码块中，但登记的调用是在**所在函数返回**时执行，不是刚走出这个代码块就执行。讲师为此前错误说明致歉，并询问大家是否还有疑问。

今天有两项技术内容：先补完上次没讲完的 ZooKeeper 锁，再讲 Chain Replication。两者仍然放在复制状态机这个共同背景下理解。

<section class="lecture-slide rag-ppt" id="s0180" aria-labelledby="s0180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0180-original" title="课堂板书 03:00 · 今天的顺序：先补锁，再看 CR"><img src="assets/screen/mit-6824-11-t0180.webp" width="1663" height="927" alt="课堂板书 03:00：标题为 Chain replication，下面列出测验、项目、defer、ZooKeeper 锁和 CR。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）" aria-label="从 03:00 打开原片（新标签页，原站可能有声音）"><time>03:00</time></a></div></header>
<div>
<h4 id="s0180-title">今天的顺序：先补锁，再看 CR</h4>
<p>从上往下读 Quiz、Project、Go defer()、ZooKeeper lock、CR。这里的 Go 更正跟在测验和项目之后；CR 才是后半讲的链复制。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00 ZooKeeper 怎样让协调服务得到很高的读吞吐

讲师重新描述复制状态机的常见结构：应用服务建立在 Zab、Raft 一类复制库之上。客户端向服务发起请求，例如 ZooKeeper 的 `create`；服务器把操作送入复制层，复制层与其他副本通信，使多数接受这条操作，之后服务应用它并回答客户端。

各状态机从同一初态出发，以相同次序应用相同操作，就能得到相同状态，因此需要时可以接替彼此。

ZooKeeper 有一个特别之处：读可以由任意服务副本本地回答，读吞吐因而能随副本数增长。代价是普通读可能没有看到最新更新，不能把这样的接口整体当作线性一致的读写寄存器。

<section class="lecture-slide rag-ppt" id="s0312" aria-labelledby="s0312-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0312-original" title="课堂板书 05:12 · 树在上，复制库在下"><img src="assets/screen/mit-6824-11-t0312.webp" width="1663" height="932" alt="课堂板书 05:12：RSM 图中客户端向上层发 create，两个下层方框交换消息，底部标记 ZooKeeper 读的限制。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=312" title="从 05:12 打开原片（新标签页，原站可能有声音）" aria-label="从 05:12 打开原片（新标签页，原站可能有声音）"><time>05:12</time></a></div></header>
<div>
<h4 id="s0312-title">树在上，复制库在下</h4>
<p>左上圆里是树形状态，create 从左边进来；方框 ZAB/Raft 之间才是副本通信。下方 lack of linearizability 指这里讨论的 ZooKeeper 普通本地读，不是说图中的所有复制协议都没有线性一致性。</p>
</div>
</div>
</div>
</section>

不过，ZooKeeper 提供的写顺序、客户端顺序和通知规则仍足以构造有用的协调程序。很多系统都分成数据复制部分和 master／coordinator；ZooKeeper 特别适合承担后一个角色。上次已经谈过原子递增，这次继续讨论锁，因为大家问得很多，而且能很好地展示这些原语如何组合。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00 简单锁：创建一个临时节点，失败后等待删除通知

先考虑最直接的锁。客户端反复尝试创建名为 `lf` 的锁节点，带上 `ephemeral` 标志。谁先成功创建，谁就取得锁并退出循环；其他客户端创建失败后，调用 `exists` 安装 watch，再等待通知。

释放锁就是删除 `lf`。删除发生时，等待这个节点的客户端收到通知，重新尝试创建；其中一个成功，其他客户端再次等待。写操作的原子顺序，加上 watch 的语义，使一次竞争只有一个成功者。

<section class="lecture-slide rag-ppt" id="s0534" aria-labelledby="s0534-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0534-original" title="课堂板书 08:54 · 先看 if，再读等待那一行"><img src="assets/screen/mit-6824-11-t0534.webp" width="1663" height="932" alt="课堂板书 08:54：简单锁的 acquire 循环与 release 操作分列，等待写在 exists 的条件内。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=534" title="从 08:54 打开原片（新标签页，原站可能有声音）" aria-label="从 08:54 打开原片（新标签页，原站可能有声音）"><time>08:54</time></a></div></header>
<div>
<h4 id="s0534-title">先看 if，再读等待那一行</h4>
<p>右侧 while 循环中，create 成功便 break；下面另有 if exists，watch 设为真。左侧 release 只有 delete。只在被监听的节点仍在时等通知，否则回到循环开头。</p>
</div>
</div>
</div>
</section>

这里 `exists` 不只是查询“有没有这个文件”，主要还用来安装通知。板上实际把 `wait for notification` 缩进在 `if exists(…)` 之下。字幕在这里把节点存在与否说得含混，应把查询的返回值和装 watch 两件事一起看。

> **实现校注：** 如果因节点已存在而创建失败，别据此断言稍后它仍在。若安装 watch 前节点已被删除，`exists` 的返回值必须参与判断：节点已不存在时应重试，而不能等待一个已经错过的删除事件。这正是板书条件分支的意义；完整锁配方见 [L9 课程资料](#/c/mit-6.824-2021/lec/lec09?v=materials)。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00 ephemeral 解决持有者消失，简单锁却有惊群问题

如果客户端拿到锁后崩溃，来不及删除节点怎么办？ZooKeeper 判断该客户端会话已经失效后，会替它删除会话创建的临时节点，于是其他等待者能够继续竞争。

这让很少的原语组合成了一个有用的抽象，但简单方案有 **herding effect，惊群效应**。假设一千个客户端抢锁，一个成功，另外 999 个安装 watch。锁一释放，999 个同时醒来争抢，而仍然只有一个会成功；剩下的又安装 watch。

<section class="lecture-slide rag-ppt" id="s0614" aria-labelledby="s0614-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0614-original" title="课堂板书 10:14 · 两个箭头标出不同责任"><img src="assets/screen/mit-6824-11-t0614.webp" width="1663" height="932" alt="课堂板书 10:14：手写箭头分别指向临时节点选项与等待分支。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=614" title="从 10:14 打开原片（新标签页，原站可能有声音）" aria-label="从 10:14 打开原片（新标签页，原站可能有声音）"><time>10:14</time></a></div></header>
<div>
<h4 id="s0614-title">两个箭头标出不同责任</h4>
<p>右上箭头点出 ephemeral，处理的是持有人消失；左下箭头指向 exists 后的等待。所有竞争者仍然盯着同一个名字，所以自动清理没有解决惊群。</p>
</div>
</div>
</div>
</section>

每轮都产生大量注定失败的请求，冲击 ZooKeeper。即使在单机多核程序里惊群也有代价，跨网络的分布式服务里尤其明显。ZooKeeper 还有足够强的原语，可以构造一个只唤醒下一位的锁。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–16:00 顺序临时节点让等待者排成一条队列

讲师打开论文中的锁伪代码。区别首先在 `create`：除 `ephemeral`，再加 `sequential`。服务器会为节点分配递增编号，例如 `lock0`、`lock1`，并把实际创建的节点名返回给客户端。所有竞争者都可以成功创建自己的节点。

<section class="lecture-slide rag-ppt" id="s0796" aria-labelledby="s0796-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0796-original" title="课堂代码与批注 13:16 · 把同名竞争改成各领一张票"><img src="assets/screen/mit-6824-11-t0796.webp" width="1663" height="932" alt="课堂代码与批注 13:16：课堂展示 Lock 与 Unlock 伪代码，添加了三个顺序节点。" /></figure>
<div><span>课堂代码与批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=796" title="从 13:16 打开原片（新标签页，原站可能有声音）" aria-label="从 13:16 打开原片（新标签页，原站可能有声音）"><time>13:16</time></a></div></header>
<div>
<h4 id="s0796-title">把同名竞争改成各领一张票</h4>
<p>看第 1 行被划线的 SEQUENTIAL，旁边已经写出 lock-0、lock-1、lock-2。create 返回的是本人的实际节点名 n，不是所有人共用的固定锁文件。</p>
</div>
</div>
</div>
</section>

随后客户端获取锁目录的 children，检查自己的编号是否最小。若最小，就持有锁；否则找出排在自己前面的现存节点，在那个节点上安装 watch。

画面先列 `lock-0`、`lock-1`、`lock-2`，讲述又以 10 等待 9 作连续编号的例子。关键是**等待当前序列里的直接前驱**，而不是不管节点是否仍存在都机械地用编号减一。

这样，`lock0` 被删除时，主要唤醒等待它的 `lock1`；其他客户端继续等各自前驱。等待者像排队取票一样逐个得到锁，避免所有人重新竞争。讲师把它类比为多核编程中的 ticket lock，同时指出这里是用 ZooKeeper 原语搭出来的分布式版本。

<section class="lecture-slide rag-ppt" id="s0956" aria-labelledby="s0956-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0956-original" title="课堂代码与批注 15:56 · 圈住的 p 不是本人的编号"><img src="assets/screen/mit-6824-11-t0956.webp" width="1663" height="932" alt="课堂代码与批注 15:56：手写 ticket locks 与右侧 watch，p 被圈出，delete(n) 带下划线。" /></figure>
<div><span>课堂代码与批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=956" title="从 15:56 打开原片（新标签页，原站可能有声音）" aria-label="从 15:56 打开原片（新标签页，原站可能有声音）"><time>15:56</time></a></div></header>
<div>
<h4 id="s0956-title">圈住的 p 不是本人的编号</h4>
<p>第 4 行说 ordered just before n，指向现存 children 中紧挨着 n 的前一个。底下释放时删的却是 n。右侧 watch 的手写标注暂时靠在第 4 行，下一段会更正。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–18:00 问答：watch 装在哪里，会话怎样失效

**问：伪代码第 4 行的 watch 是什么意思？**

答：讲师标注的位置错了一行。第 4 行只是找出前驱 `p`；watch 实际对应后面检查前驱存在的那一行。若仍有疑问可以继续问。

<section class="lecture-slide rag-ppt" id="s1006" aria-labelledby="s1006-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1006-original" title="课堂代码与批注 16:46 · 第 4 行挑人，第 5 行才装 watch"><img src="assets/screen/mit-6824-11-t1006.webp" width="1663" height="932" alt="课堂代码与批注 16:46：Better lock 伪代码第 4 行圈出 p，第 5 行检查 exists，第 6 行 goto 2。" /></figure>
<div><span>课堂代码与批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1006" title="从 16:46 打开原片（新标签页，原站可能有声音）" aria-label="从 16:46 打开原片（新标签页，原站可能有声音）"><time>16:46</time></a></div></header>
<div>
<h4 id="s1006-title">第 4 行挑人，第 5 行才装 watch</h4>
<p>对照旁边改过的箭头与印刷体：第 4 行求 p，第 5 行 if exists(p, true) 才会等待 watch event。第 6 行回到 2，不是直接闯入临界区。</p>
</div>
</div>
</div>
</section>

**问：ZooKeeper 如何知道客户端失败？如果只是短暂网络分区呢？**

答：客户端和服务之间有 session，并通过心跳保持联系。一段时间听不到客户端，服务可以判定会话失效，关闭会话并删除其临时节点。网络后来恢复，客户端不能继续使用已经失效的旧会话；服务会拒绝它，客户端要建立新会话。

这也引出一个重要区别：ZooKeeper 锁并不具有与普通 Go 互斥锁完全相同的故障语义。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–20:00 锁被撤销，不等于临界区已经原子完成

普通临界区常按这样的方式思考：进入前不变量成立，中途可以暂时破坏它，退出前再恢复。现在设客户端拿到 ZooKeeper 锁、做了一半工作，此时服务判断其会话失效并释放锁。

下一位可能看到的正是这个**中间状态**。临时节点的自动删除不会替上一个客户端完成操作或回滚所有修改。因此这种锁本身不保证一整个临界区的原子性。

<section class="lecture-slide rag-ppt" id="s1163" aria-labelledby="s1163-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1163-original" title="课堂板书 19:23 · 中间状态没有随临时节点消失"><img src="assets/screen/mit-6824-11-t1163.webp" width="1663" height="932" alt="课堂板书 19:23：持锁者失败用箭头指向 intermediate state。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1163" title="从 19:23 打开原片（新标签页，原站可能有声音）" aria-label="从 19:23 打开原片（新标签页，原站可能有声音）"><time>19:23</time></a></div></header>
<div>
<h4 id="s1163-title">中间状态没有随临时节点消失</h4>
<p>Z locks ≠ Go locks 下方，if lock holder fails 引出的不是 rollback，而是 intermediate state。先问幸存者能读到什么，再谈接手。</p>
</div>
</div>
</div>
</section>

它仍然很有用。一个主要用途是 leader election：多个客户端争创建同一个节点，胜者作为 leader。新 leader 可以检查并清理前任留下的中间状态；也可以采用此前讲过的 ready 标志方式，先准备数据，最后再一次性对外暴露。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–22:00 soft lock：通常只执行一次，失败时允许重做

另一个用途是 soft lock。设有类似 MapReduce 的 worker，要避免同一输入的 map task 平时被许多 worker 重复计算。可以给任务取锁，完成后释放。

正常情况下只有持锁者计算，减少重复劳动。如果它执行一半失败，ZooKeeper 释放锁，另一位 worker 再做一次。这不是“无论发生什么都恰好执行一次”，而是让通常路径只做一次，故障路径允许重复。

MapReduce 的任务和结果发布方式可以设计得能承受这类重做，所以软锁主要起性能优化作用。讲师再次提醒，不要因为名字都叫 lock，就把 ZooKeeper 锁和进程内互斥锁的所有保证等同起来。

<section class="lecture-slide rag-ppt" id="s1310" aria-labelledby="s1310-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1310-original" title="课堂板书 21:50 · cleanup 和 twice 回答的是不同问题"><img src="assets/screen/mit-6824-11-t1310.webp" width="1663" height="932" alt="课堂板书 21:50：锁失效反例下新增选主、清理和允许重复的 soft locks。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1310" title="从 21:50 打开原片（新标签页，原站可能有声音）" aria-label="从 21:50 打开原片（新标签页，原站可能有声音）"><time>21:50</time></a></div></header>
<div>
<h4 id="s1310-title">cleanup 和 twice 回答的是不同问题</h4>
<p>第一行 leader election 旁有回指中间状态的 cleanup；第二行 soft locks 后面写着 OK if happens twice。一个要修复遗留结果，另一个要求重复执行可接受。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1320" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1320" title="从 22:00 打开原片（新标签页，原站可能有声音）">22:00</a>–25:00 问答：不用 ephemeral 能模拟普通锁吗

**问：如果不传 ephemeral，节点不自动消失，是不是就能得到 Go 锁的语义？**

答：那会创建持久节点。持有者死掉后，节点仍在，其他人可能永远等不到释放，于是系统卡住。

**追问：任何客户端都能删除节点，能不能让后台程序清理？**

答：麻烦就在于，原客户端可能仍活着、仍认为自己持有锁。贸然删除会使两方都以为自己能做受保护的工作。讨论又回到了如何一致判断权限的问题；单靠换一个标志不能消除它。要原子暴露多个修改，可以使用 ready 方式。

**问：再解释一次 soft lock？**

答：没有故障时持锁执行一次；故障导致锁释放后，其他人可能执行第二次。应用必须接受这种重复。

**问：leader election 有什么“中间状态”？**

答：单纯选出一个名字没有这个问题，但 leader 往往会生成一份配置等数据。若它只写了一半就失败，下一任需要处理；可以等完整数据准备好后再原子发布。

## 把成员配置与实际数据分开

<span class="lecture-point" id="t1500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）">25:00</a>–28:00 两种复制状态机架构

有同学请讲师再次解释 ready 技巧。讲师说上次已经讲过，希望先把这个问题留到课后，以免没时间讨论 Chain Replication；录像后段没有留下对该技巧的完整再次讲解。

接下来明确两种此前已经见过的架构。

第一种，把应用操作都经过 Raft／Paxos 一类复制协议。以当时 Lab 3 的 KV 为例，Put、Get 进入 Raft，提交后的操作从 apply 通道出来，服务更新 KV 状态。这使数据复制与共识机制直接结合。

第二种，使用一个配置服务，再搭配单独的 primary/backup 数据复制协议。配置服务内部也可以用 Raft、Paxos、Zab，但它主要记录谁属于哪个组、谁是 primary 等信息，不必承载每个大对象的更新。

<span class="lecture-point" id="t1680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）">28:00</a>–31:00 配置状态很小，业务数据可能巨大

GFS 就有类似组织：master 决定一个 chunk 的副本放在哪些 chunkserver 上，随后这个复制组用自己的 primary/backup 协议处理数据。VMware FT 也可从这个角度理解：test-and-set 服务解决谁取得主角色，primary 和 backup 之间另有复制执行信息的协议。

**问：如果把一个拥有 TB 级状态的 KV 全放在实验式 Raft 实现上，会遇到什么问题？**

同学提到日志和 checkpoint。讲师强调，快照大小会随 KV 状态增大，给新副本发送快照可能很昂贵。数据层往往需要比“打包整个状态，再发送”更细致的同步办法。

<section class="lecture-slide rag-ppt" id="s1796" aria-labelledby="s1796-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1796-original" title="课堂板书 29:56 · 第二条路线把配置与数据拆开"><img src="assets/screen/mit-6824-11-t1796.webp" width="1663" height="932" alt="课堂板书 29:56：复制状态机两条路线，一条全经共识，一条配置服务加主备复制。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1796" title="从 29:56 打开原片（新标签页，原站可能有声音）" aria-label="从 29:56 打开原片（新标签页，原站可能有声音）"><time>29:56</time></a></div></header>
<div>
<h4 id="s1796-title">第二条路线把配置与数据拆开</h4>
<p>上行 Run all ops through Raft/Paxos 旁标当年的 Lab 3。下行用加号连接 configuration service 和 P/B replication；箭头旁的 common 是对实践的观察，不是安全性证明。</p>
</div>
</div>
</div>
</section>

把小型配置服务和大型数据复制分开，便于针对数据量设计同步机制。这是常见的架构动机，并不意味着 Raft 原理上不能承载大数据。

<span class="lecture-point" id="t1860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=1860" title="从 31:00 打开原片（新标签页，原站可能有声音）">31:00</a>–34:00 分离关注点，不是假定 leader 永远不失败

**问：第一种方案相对第二种的好处是什么？**

答：只有一套主要组件。让应用操作通过 Raft，复制和领导角色的管理都在这套机制里；第二种要维护配置服务和数据复制两部分。

**问：第二种是不是把共识交给一个不会失败的 leader？**

答：更准确地说，是另有一个组件负责配置决定。它告诉数据复制协议当前组成员是谁，数据层就不必自己解决完整的成员决定问题。配置服务仍需有容错实现。

Chain Replication 正是第二种架构中的数据复制方案。论文把配置服务叫 master。它的吸引力包括：query 只涉及一个服务器；恢复情形比较简单；对读写提供线性一致性；而且后来有不少实际系统采用相关设计。接下来逐项解释。

<section class="lecture-slide rag-ppt" id="s2034" aria-labelledby="s2034-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2034-original" title="课堂板书 33:54 · 先记下三个待解释的承诺"><img src="assets/screen/mit-6824-11-t2034.webp" width="1663" height="932" alt="课堂板书 33:54：Chain replication 下列出一台服务器答读、简单恢复与线性一致性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2034" title="从 33:54 打开原片（新标签页，原站可能有声音）" aria-label="从 33:54 打开原片（新标签页，原站可能有声音）"><time>33:54</time></a></div></header>
<div>
<h4 id="s2034-title">先记下三个待解释的承诺</h4>
<p>P/B replication for approach 2 把这篇论文放在第二种架构下。读只找一台、恢复简单、线性一致性三条需要分别验证；最后的 influential 是影响力评价。</p>
</div>
</div>
</div>
</section>

## 写从头进，为什么要到尾才答复？

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）">34:00</a>–37:00 写从头进入，读和回复都在尾部

讲师画出配置服务和链 `S1 → S2 → S3`。配置服务知道成员次序、head 与 tail。客户端先获得这些信息，再把更新请求发给 head，也就是 S1。

<section class="lecture-slide rag-ppt" id="s2122" aria-labelledby="s2122-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2122-original" title="课堂板书 35:22 · 配置先到客户端，写才到头部"><img src="assets/screen/mit-6824-11-t2122.webp" width="1641" height="932" alt="课堂板书 35:22：配置指向客户端，写 W 指向 head S1，S3 标为 tail。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2122" title="从 35:22 打开原片（新标签页，原站可能有声音）" aria-label="从 35:22 打开原片（新标签页，原站可能有声音）"><time>35:22</time></a></div></header>
<div>
<h4 id="s2122-title">配置先到客户端，写才到头部</h4>
<p>右上框里有顺序排列的 S1、S2、S3；斜箭头把配置交给 C。标 W 的横箭头却从 C 直接去 S1。配置服务不必转发每个对象的内容。</p>
</div>
</div>
</div>
</section>

S1 在本地处理操作，把产生的状态变化可靠、有序地发给 S2。S2 应用该变化，再转发给 S3。链接要求 FIFO，因此后一个更新不能越过前一个更新。

<section class="lecture-slide rag-ppt" id="s2179" aria-labelledby="s2179-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2179-original" title="课堂板书 36:19 · 沿蓝色箭头走完一次更新"><img src="assets/screen/mit-6824-11-t2179.webp" width="1641" height="932" alt="课堂板书 36:19：写从客户端进入 S1，逐跳下传，S3 直接回复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2179" title="从 36:19 打开原片（新标签页，原站可能有声音）" aria-label="从 36:19 打开原片（新标签页，原站可能有声音）"><time>36:19</time></a></div></header>
<div>
<h4 id="s2179-title">沿蓝色箭头走完一次更新</h4>
<p>每个服务器侧边都画出存储符号。S1 到 S2、S2 到 S3 的箭头向下；回答客户端的长斜线从最下面出去，没从第二个框折返。</p>
</div>
</div>
</div>
</section>

S3 是 tail，应用更新后负责向客户端回复。若是读请求，客户端直接发给 S3，S3 在自己的状态上读取并回答。

讲师把写到达并在 tail 应用的位置称作提交点：之后的读都从 tail 来，所以读者从这里开始观察到更新。链可以比三台更长，但消息流向不变。

<span class="lecture-point" id="t2220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）">37:00</a>–40:00 为什么这条正常路径是线性一致的

与实验中将读也写入 Raft 日志的方案相比，这里读只涉及 tail 一台机器。Raft 论文的只读优化虽可避免把每次读都追加日志，仍需处理“我是不是当前 leader、已提交状态是否完整”的问题。

链把客户端工作分到 head 和 tail：head 接收写，tail 回答读及更新完成。head 为写决定顺序；这个顺序沿链传播；tail 把读插在应用更新之间。

<section class="lecture-slide rag-ppt" id="s2270" aria-labelledby="s2270-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2270-original" title="课堂板书 37:50 · commit point 为什么偏偏在 S3"><img src="assets/screen/mit-6824-11-t2270.webp" width="1641" height="932" alt="课堂板书 37:50：C1 的写和 C2 的读都经 S3 对外完成，commit point 指在链尾。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2270" title="从 37:50 打开原片（新标签页，原站可能有声音）" aria-label="从 37:50 打开原片（新标签页，原站可能有声音）"><time>37:50</time></a></div></header>
<div>
<h4 id="s2270-title">commit point 为什么偏偏在 S3</h4>
<p>右边的提交点箭头落在 tail。左上 C1 是写者，左下 C2 的 R 和返回线只连 S3。两个不同客户端的可见顺序由同一台尾部串起。</p>
</div>
</div>
</div>
</section>

一个写收到 tail 回复后，同一客户端再读，会看到它的效果；另一个客户端在这个写完成后才开始读，也不能回到更早状态。因此无故障时，可以把 tail 看作对外操作的顺序执行点。

讲师提出分组题：如果仍沿链转发，却让 head 提前回答更新完成，会不会破坏线性一致性？可以从这个问题开始讨论，也欢迎谈论文的其他方面。

> **题目差异：** 讲义写的是“head 收到下一台的确认后就回复”，课堂口述还出现“head 收到请求就回复”的更激进版本。二者都可能早于 tail 应用，后面的反例对两者都成立。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–49:07 分组切换：录像字幕不能恢复讨论

讲师建议讨论五分钟，并与助教确认 Zoom 的分组权限及操作方式。40:39.839 之后，字幕只有少量感叹词和音乐标记；42:59.979–47:43.040 是最长的字幕区间空隙。

47:43 左右出现“准备回来了吗”“我准备好了”“可以关闭房间”等切换对话，之后仍是稀疏字幕。49:07 左右讲师开始集中总结。

**这段无法重建学生讨论。** 原片抽帧中，切换后又出现同一张 Overview 总图，尚未加上返场时的绿色反例。不能把没有字幕的时间解释成完全静音，也不能据这张静止的图推断小组说了什么。

<span class="lecture-point" id="t2947" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2947" title="从 49:07 打开原片（新标签页，原站可能有声音）">49:07</a>–51:00 提前回复会让客户端读不到自己的已完成写

恢复授课后，讲师总结反例：S1 接受写并向后传播，但先给客户端回复。此时 S2 可能还没把更新传到 S3；客户端收到“完成”后立刻向 S3 读，就得到写之前的值。

<section class="lecture-slide rag-ppt" id="s2996" aria-labelledby="s2996-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2996-original" title="课堂板书 49:56 · 绿色捷径让同一个人读不到自己的写"><img src="assets/screen/mit-6824-11-t2996.webp" width="1641" height="932" alt="课堂板书 49:56：绿色提前回复从头部返回 C1，C1 随后直接读 S3，原蓝色路径保留。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=2996" title="从 49:56 打开原片（新标签页，原站可能有声音）" aria-label="从 49:56 打开原片（新标签页，原站可能有声音）"><time>49:56</time></a></div></header>
<div>
<h4 id="s2996-title">绿色捷径让同一个人读不到自己的写</h4>
<p>先看返回 C1 的绿色横线，再沿绿色斜线向下走到 S3。只要竖直的复制路径还没赶到尾部，C1 的第二个请求就可能先读到旧值。图中的绿线是反例，不是优化。</p>
</div>
</div>
</div>
</section>

连同一个客户端自己的先写后读都不能满足，当然不符合线性一致性。关键不是有没有发出复制消息，而是**回复成功时 tail 是否已经完成该更新**。

随后转入故障。分布式系统的关键往往在这里，而链复制的一大优点是需要分别分析的形状不多：head 失败、中间节点失败、tail 失败。

## 头、中间与尾节点分别怎样替换？

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–53:00 head 失败：可以丢掉只在旧头部出现的未完成写

讲师用三个更新举例：S1 已处理 `u1,u2,u3`，S2 已处理 `u1,u2`，S3 只处理了 `u1`。现在 S1 失败。

<section class="lecture-slide rag-ppt" id="s3118" aria-labelledby="s3118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3118-original" title="课堂板书 51:58 · 先把三台机器旁的更新数清楚"><img src="assets/screen/mit-6824-11-t3118.webp" width="1663" height="932" alt="课堂板书 51:58：S1 被划掉，三个副本旁分别有三、二、一条更新。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3118" title="从 51:58 打开原片（新标签页，原站可能有声音）" aria-label="从 51:58 打开原片（新标签页，原站可能有声音）"><time>51:58</time></a></div></header>
<div>
<h4 id="s3118-title">先把三台机器旁的更新数清楚</h4>
<p>绿色叉盖住 S1。U3 仅出现在最上方，U2 已到第二台，最下面只有 U1。现在划掉 S1，哪一项在其余两处都找不到？</p>
</div>
</div>
</div>
</section>

**问：怎么办？**

同学回答：去掉 S1，让 S2 成为新 head。讲师确认，但这是配置服务检测或判定失败后作出的决定。客户端随后把新请求发给 S2。

**问：丢了什么？**

丢了只在 S1 的 `u3`。这不破坏已完成操作，因为 `u3` 尚未到 tail，也没有被确认。对客户端而言，它可以像一个尚未完成、需要重试的请求。已提交的 `u1` 仍在所有存活副本里；`u2` 继续向后传播。

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）">53:00</a>–55:00 为什么 S2 不能自己宣布成为 head

**问：S2 联系不上 S1，自己接班不就行了吗？**

答：可能造成 split brain。S1 未必死掉，也许只是网络分区；若两边都接受自己作为 head 的请求，就不能维持唯一更新顺序。

**问：S2 怎么知道此前谁是 head？**

答：来自已有配置。配置服务发布新配置时，也会通知需要知道成员和角色的服务器、客户端。

有同学继续确认“哪条连接断了才会裂脑”。讲师强调，问题不是断线本身，而是 S2 根据自己的局部观察**擅自**改变身份。正确流程是配置服务决定当前链，例如 `[S2,S3]`，再通知它们采用该配置。

<section class="lecture-slide rag-ppt" id="s3290" aria-labelledby="s3290-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3290-original" title="课堂板书 54:50 · 换头的决定来自上方的 CS"><img src="assets/screen/mit-6824-11-t3290.webp" width="1663" height="932" alt="课堂板书 54:50：CS 框、指向 S2 的客户端箭头以及新头 H。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3290" title="从 54:50 打开原片（新标签页，原站可能有声音）" aria-label="从 54:50 打开原片（新标签页，原站可能有声音）"><time>54:50</time></a></div></header>
<div>
<h4 id="s3290-title">换头的决定来自上方的 CS</h4>
<p>新添的 H 在 S2 旁，客户端的绿色箭头也改向它。上方单独框出的 CS 是配置服务，切换角色需要它的决定，不能让 S2 凭一次断线自行宣布。</p>
</div>
</div>
</div>
</section>

此例删除旧 head 后，存活副本没有需要回滚的已提交分叉，因此恢复过程很简单；尚在传播的后缀仍按原顺序完成。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–57:00 FIFO 假设与中间节点失败

**问：从 S1 发出的命令一定按顺序到 S2，这个假设合理吗？**

答：论文要求相邻节点之间可靠 FIFO 链路；讲师推测实现可以用 TCP 连接。这里是对链路抽象的说明，不是已经核验某份实现代码。

现在改为 S2 失败。配置服务通知 S1、S3 组成新链。仅改成员还不够：S1 知道 `u1,u2,u3`，而 S3 只知道 `u1`；原来发给 S2、尚未传到 S3 的内容必须补上。

**问：要补什么？**

答：S1 向 S3 重传缺失的 `u2,u3`。因此中间失败比 head 失败多一步状态追赶，但仍是补一个有序后缀，不必解决任意形状的日志分叉。

<section class="lecture-slide rag-ppt" id="s3415" aria-labelledby="s3415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3415-original" title="课堂板书 56:55 · 绕开 S2，不是略过 U2"><img src="assets/screen/mit-6824-11-t3415.webp" width="1663" height="932" alt="课堂板书 56:55：中间链的弧形连线绕过被划去的 S2，S3 旁只写 U1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3415" title="从 56:55 打开原片（新标签页，原站可能有声音）" aria-label="从 56:55 打开原片（新标签页，原站可能有声音）"><time>56:55</time></a></div></header>
<div>
<h4 id="s3415-title">绕开 S2，不是略过 U2</h4>
<p>中间一列 S2 被划掉，弧线把 S1 接到 S3。对照右侧序号：S3 只有 U1，故新连接首先要把 U2、U3 按序补齐。左边是先前的独立案例。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 tail 失败，以及没有收到回复的操作

第三种情况是 S3 失败。配置服务把 S2 指定为新 tail；客户端通过配置更新知道读应该去哪里。

S2 至少知道旧 tail 的全部已提交更新，因此不会丢掉原来已经确认的操作。S1 尚未传到 S2 的更新仍继续传播。

<section class="lecture-slide rag-ppt" id="s3478" aria-labelledby="s3478-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3478-original" title="课堂板书 57:58 · 把读入口提到第二台"><img src="assets/screen/mit-6824-11-t3478.webp" width="1663" height="932" alt="课堂板书 57:58：最右链的 S3 划掉，绿箭头指向持有两条更新的 S2。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3478" title="从 57:58 打开原片（新标签页，原站可能有声音）" aria-label="从 57:58 打开原片（新标签页，原站可能有声音）"><time>57:58</time></a></div></header>
<div>
<h4 id="s3478-title">把读入口提到第二台</h4>
<p>最右一列的叉移到 S3，绿色箭头改向 S2。新尾已经有 U1、U2，旧尾只处理过 U1；接任可能让可见历史变长，但不该变短。</p>
</div>
</div>
</div>
</section>

**问：S2 有一些旧 tail 没有的更新，接任后它们是不是自动成为已提交？是否还应补给客户端确认？**

讲师回答，客户端很可能会超时重试，因此仍需类似 KV 实验中的重复请求处理。可以有不同实现方式，论文没有把所有客户端回复和去重细节规定死。

另一位同学指出，论文允许“没收到回复的操作可能成功，也可能没成功”。讲师确认。**没有回复不能被客户端解释为确定未执行。**

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–62:00 与 Raft 日志恢复对比，为什么还要补回副本

讲师请大家把这三种情况与 Raft 论文 Figures 7、8 的日志图比较。最直观的差异是：链上的历史只有前后缀关系，因而数据恢复的形状少得多；另外，配置选择的复杂性已经交给 master，不能把这部分成本当作不存在。

实际系统不能只不断删除故障节点。三个副本变成两个，再变成一个，最后就没有容错余量。因此还要讨论如何加入新副本。

假设现有链是 S1 到 S2，S2 为 tail，要加入 S3。最方便的是把 S3 接到尾端，先从 S2 复制状态。若数据有 GB、TB 规模，这可能花十几分钟乃至数小时。

<section class="lecture-slide rag-ppt" id="s3708" aria-labelledby="s3708-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3708-original" title="课堂板书 61:48 · 新机器先画在链外"><img src="assets/screen/mit-6824-11-t3708.webp" width="1663" height="932" alt="课堂板书 61:48：S1 与 S2 连成原链，S3 在下方独立。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3708" title="从 61:48 打开原片（新标签页，原站可能有声音）" aria-label="从 61:48 打开原片（新标签页，原站可能有声音）"><time>61:48</time></a></div></header>
<div>
<h4 id="s3708-title">新机器先画在链外</h4>
<p>H 和 T 分别标在 S1 与 S2 右边。下方另画的 S3 还没有接入读路径，把框画出来不等于它已经有资格当尾部。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–65:00 扩链的切换屏障：先补齐旧历史，再开放新 tail

复制大部分状态期间，旧 tail 仍可处理请求，但必须记录复制开始后的更新。S3 完成初始复制后通知 S2，准备接任；S2 把尚未包含在副本中的增量交给 S3。S3 应用这些更新后才能真正对外服务，原来找 S2 的客户端再转向 S3。

<section class="lecture-slide rag-ppt" id="s3776" aria-labelledby="s3776-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3776-original" title="课堂板书 62:56 · 大状态和增量要分两段看"><img src="assets/screen/mit-6824-11-t3776.webp" width="1663" height="932" alt="课堂板书 62:56：旧尾 S2 仍与客户端往返，S3 在下接收状态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3776" title="从 62:56 打开原片（新标签页，原站可能有声音）" aria-label="从 62:56 打开原片（新标签页，原站可能有声音）"><time>62:56</time></a></div></header>
<div>
<h4 id="s3776-title">大状态和增量要分两段看</h4>
<p>左边的请求仍连向 S2，下面 S2 与 S3 之间已经有上下箭头。右边的小条状记号配合讲述表示复制期间还在产生更新，不能只交一张旧快照。</p>
</div>
</div>
</div>
</section>

**问：这不会无限循环吗？S3 正在追更新时，S2 又收到新更新。**

答：不必每次都重新追一个不断移动的“现在”。交接时可以确定一批必须先完成的更新，从此以后的更新则进入普通链复制通道。把补发后缀与新更新放在同一 FIFO 流里，新的更新自然排在后面。

**追问：S3 能不能先取得 tail 身份，再处理增量？**

答：可以先登记角色，但在该批更新应用完成前不能回答客户端请求，尤其不能回答读。角色标签和具备服务条件不是同一个事件。这里会有一个短暂的等待窗口。

<section class="lecture-slide rag-ppt" id="s3888" aria-labelledby="s3888-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3888-original" title="课堂板书 64:48 · 新的客户端路线落到 S3"><img src="assets/screen/mit-6824-11-t3888.webp" width="1663" height="932" alt="课堂板书 64:48：长弯箭头把客户端读路径从 S2 改到 S3。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3888" title="从 64:48 打开原片（新标签页，原站可能有声音）" aria-label="从 64:48 打开原片（新标签页，原站可能有声音）"><time>64:48</time></a></div></header>
<div>
<h4 id="s3888-title">新的客户端路线落到 S3</h4>
<p>左侧又加了一条更长的弯箭头，终点在底部。旧 T 和新 T 的标注同时留在纸上，是交接前后两条路线，不是两个尾部并行答读的许可。</p>
</div>
</div>
</div>
</section>

## 与 Raft 比较成本和并行度

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–68:00 相对 Raft 的收益和代价

先记住比较范围：Chain Replication 这里讲的是数据复制协议，配置服务另算。

收益之一是客户端 RPC 工作由 head 和 tail 分担；另一个是 head 每次只向下一台发送更新，不像典型 leader 要向每个 follower 分别发送。读只访问 tail，不需要为每次读经过多数副本。

故障后的数据同步也较简单，因为只有前缀和后缀。

主要代价则是：更新必须经过当前链的**全部节点**才能确认。任何一台节点失败，都可能需要先重新配置；Raft 在某个非 leader 副本失败、其余仍构成多数时，可以继续提交。链复制可能因此出现一段暂停。

<section class="lecture-slide rag-ppt" id="s4125" aria-labelledby="s4125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4125-original" title="课堂板书 68:45 · 四个加号和一个减号"><img src="assets/screen/mit-6824-11-t4125.webp" width="1663" height="932" alt="课堂板书 68:45：CR 相对 Raft 的客户端分工、单次转发、读路径、恢复和重配置取舍。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4125" title="从 68:45 打开原片（新标签页，原站可能有声音）" aria-label="从 68:45 打开原片（新标签页，原站可能有声音）"><time>68:45</time></a></div></header>
<div>
<h4 id="s4125-title">四个加号和一个减号</h4>
<p>行首箭头强调 Read ops involve only T；再看末行 One failure requires reconfiguration。读省下的协调与整条链等慢成员的成本，要放在一起比较。</p>
</div>
</div>
</div>
</section>

> **措辞校注：** “head 发送更少”说的是发送负载集中程度，不是宣布整个系统的总消息数必然更少；单条链也没有因此消除串行传播的写延迟。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–71:00 多条链交错放置，把多个物理服务器变成各自的 tail

讲师给出提高读吞吐的办法：把对象或 volume 分到多条链，而不是让所有数据共享同一 tail。

- 链 1：`S1 → S2 → S3`。
- 链 2：`S2 → S3 → S1`。
- 链 3：`S3 → S1 → S2`。

配置服务记录对象／分片属于哪条链。这样每台物理服务器都是某些数据的 tail，也都是另一些数据的 head 或中间节点。

若读取较均匀地落到不同分片，三台 tail 可以并行服务，读吞吐就有机会接近三倍。这与 ZooKeeper 利用多个服务器读的目标相似，但机制不同：每个对象仍然只从自己那条链的 tail 读取，因此保留单对象线性一致性。

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–74:00 问答：路由、负载与多个对象的链

**问：客户端自己决定读哪条链，还是要问配置服务？**

答：需要得到对象到链的映射。论文讨论了通过代理转发；当时 Lab 4 的方式是客户端下载包含分片分配的配置。

**问：链的排列要不要考虑某台服务器或某条网络连接过载？**

答：刚才的小例子没有建模这些因素。配置管理器原则上可以根据网络拓扑和负载计算更好的分配，也可以调整每条链负责多少分片并重新均衡。

<section class="lecture-slide rag-ppt" id="s4294" aria-labelledby="s4294-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4294-original" title="课堂板书 71:34 · 每行只圈最后一个服务器"><img src="assets/screen/mit-6824-11-t4294.webp" width="1663" height="932" alt="课堂板书 71:34：三条链把尾部轮换到 S3、S1、S2，旁列扩展与线性一致性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4294" title="从 71:34 打开原片（新标签页，原站可能有声音）" aria-label="从 71:34 打开原片（新标签页，原站可能有声音）"><time>71:34</time></a></div></header>
<div>
<h4 id="s4294-title">每行只圈最后一个服务器</h4>
<p>CH1、CH2、CH3 右侧的三个箭头依次指 S3、S1、S2。板上有涂改，按每一行的末端辨认最清楚；右侧 Scale + linearizability 要靠按对象路由才同时成立。</p>
</div>
</div>
</div>
</section>

**问：为什么这个扩展仍保持线性一致性？**

答：对一个对象而言，仍然是原来的链复制，只是不同对象走不同链。

另一位同学提出，用更多服务器分别承担链上的各个阶段，是否也可以扩展。讲师反问其主要收益，并解释交错方案的重点：单条链里 tail 可能繁忙、中间节点却空闲，让同一台机器在其他链承担 tail，就能利用原本空出来的资源。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–77:00 总结两层架构

讲师再次对照两种组织方式：第一种让应用读写与复制、领导角色管理都围绕 Raft；第二种让一个基于共识的配置服务管理多组 primary/backup 或链复制数据服务。

第二种的收益是可针对数据访问设计扩展路径，例如把不同分片的 tail 分散到多台机器；也方便对庞大状态设计专门同步和传输流程。配置服务本身并不会因为数据层扩展就自动摆脱共识的成本，但它处理的信息量通常较小。

讲师认为这种分层在实践中很常见；第一种也并非不可行，之后的 Spanner 就会使用 Paxos 来处理业务数据的复制。

<section class="lecture-slide rag-ppt" id="s4620" aria-labelledby="s4620-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4620-original" title="课堂板书 77:00 · 回到开头：共识放在哪里"><img src="assets/screen/mit-6824-11-t4620.webp" width="1663" height="932" alt="课堂板书 77:00：小结把实验式全操作复制与配置服务加链式主备并列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a></div></header>
<div>
<h4 id="s4620-title">回到开头：共识放在哪里</h4>
<p>两支强调箭头分别指向 Approach 1 与 Approach 2。第一行写的是当年 Lab 3，第二行在配置服务后明确补出 P/B using chain replication。</p>
</div>
</div>
</div>
</section>

正式授课部分结束。讲师祝大家测验顺利，并邀请有问题的同学留下继续提问。

## 课后追问：怎样确信旧尾巴已经停下？

<span class="lecture-point" id="t4620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）">77:00</a>–79:00 课后问答：leader 已有已提交数据，为什么 Raft 读还要多数确认

**问：leader 不就包含全部已提交日志吗？为什么读还涉及多数？**

现场回答区分了“全部读写经 leader”和“尝试从其他副本服务读”，也提到每个新任期开始时需要一次空操作／空协议来确认已有提交状态。对提问者“全走 leader 就可以了吗”的追问，回答较为简略。

> **技术校注：** 不能把这里的简略肯定理解成“Raft leader 本地读永远安全”。隔离中的旧 leader 可能不知道其他多数已选新 leader；仅在任期开始提交一次空日志不能永久证明领导权。安全只读路径还需当前领导权确认（例如多数心跳）以及应用进度条件，或有正确假设和实现的租约。这与课堂前面 37:00–38:00、66:00–67:00 的多数确认说明一致。

接着有同学回到扩链：新副本复制期间若收到读，是否可以向旧 tail 取数据再回答？讲师开始澄清交接阶段的不同实现选择。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–81:30 课后问答：用 100 与 110 说明追赶何时结束

讲师说，论文描述了一种交接方式，也可以用更明确的“暂不服务”方式理解：S3 没有补齐前，先不要处理客户端操作，旧 tail 在交接边界前仍是服务者。

**问：一直有新写，究竟等到什么程度才叫补齐？**

举例说，初始复制包含到更新 100 的状态。复制完成时，S2 已经又执行到 110。S3 请求剩余更新，并让 S2 停止以旧 tail 身份服务；S2 发送 101–110。S3 把这批更新应用完，再开放客户端请求。

<section class="lecture-slide rag-ppt" id="s4849" aria-labelledby="s4849-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4849-original" title="课堂板书 80:49 · 纸上列到 103，口述把边界推到 110"><img src="assets/screen/mit-6824-11-t4849.webp" width="1663" height="932" alt="课堂板书 80:49：扩链图右边写有基线 100 和后续 101、102、103。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4849" title="从 80:49 打开原片（新标签页，原站可能有声音）" aria-label="从 80:49 打开原片（新标签页，原站可能有声音）"><time>80:49</time></a></div></header>
<div>
<h4 id="s4849-title">纸上列到 103，口述把边界推到 110</h4>
<p>右下的 100 指向基线，旁边竖写 101、102、103。此处没有把十个数字逐一写完；101 至 110 的完整范围来自随后讲述。旧尾停止答读，新尾补完这十条才开放。</p>
</div>
</div>
</div>
</section>

从交接点往后的更新走新的正常转发路径。S3 不需要等待“系统再也没有新更新”，只需跨过已确定的历史边界。提问者表示明白了。

<span class="lecture-point" id="t4890" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=4890" title="从 81:30 打开原片（新标签页，原站可能有声音）">81:30</a>–84:00 课后问答：能不能换成树来缩短传播路径

有同学提出树形复制，希望把线性深度变成对数深度，并让多个叶子提供读。讲师先确认对方想的是并行中间节点汇聚到一个 tail，还是拥有多个叶子的平衡树；提问者补充说，叶子之间还可能串成链。

讲师指出，多叶子直接读会有风险：一个客户端先从较新的叶子读，随后从较旧的叶子读，就可能破坏线性一致性。更复杂方案也许能解决，但课堂没有给出证明。

链通常不会很长。副本数量主要由容错目标、故障间隔与修复速度决定，实践例子常是三到五台，因此串行传播深度有限，不过确实仍会增加延迟。

**问：是不是只有整条链的所有副本都失败，数据才完全不可用？**

现场回答是肯定的。

> **边界校注：** 这是“还有存活副本就有望经恢复继续”的数据冗余直觉。不是说配置服务不可用、网络分区或重配置等待时，客户端一定始终可用。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–85:30 课后问答：强一致性是针对哪个对象

**问：图上 S1、S2、S3 都能回答读，如何仍保持强一致性？**

答：每台服务器回答的是它作为 tail 的分片。写对象 1、读对象 1，都经过同一条链，因此这个对象上的操作有一致的顺序；多个客户端同时访问同一对象也一样。

提问者随后追问：那跨多个对象呢？讲师表示需要想一想，试着用“写对象 1、写对象 2，再由另一个客户端分别读它们”来辨别问题，也提醒大家不要把 linearizability 和 serializability 混用；事务会在后面课程讨论。

<span class="lecture-point" id="t5130" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5130" title="从 85:30 打开原片（新标签页，原站可能有声音）">85:30</a>–87:00 课后问答：单对象操作的组合与多对象事务不是一回事

讨论继续澄清：问题不是“只有一个客户端才保证一致”，同一对象上的多客户端操作也受保证。真正关心的是不同链上的对象能否合并成一个遵守真实时间的历史。讲师没有在现场对跨链结论作出最终承诺，只明确同一条链上的保证。

> **编者补充，非现场结论：** 线性一致性具有可组合性。若接口中的每次操作只作用于一个对象，且各对象都线性一致，则它们的组合也线性一致，不需要额外建立一份全局复制日志。但“把 A 与 B 的两次修改视为一个原子操作”“一次查询同时取得两对象一致快照”是更强的接口要求，不能由两个独立操作自动得到。后来的事务课程解决的是后者一类问题。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–89:00 课后问答：更新传播不变量的前缀方向

**问：论文说某个历史是另一个历史的前缀，是要等一整轮传播完才成立吗？**

答：正常有序传播期间一直成立。S3 的历史是 S2 的前缀，S2 的历史是 S1 的前缀；越靠近 head，可能知道越多尚未到 tail 的更新。

提问者把 successor 与 predecessor 的方向读反了。讲师也指出，符号定义与不变量公式中 `i,j` 的摆放容易造成混淆，应小心阅读。

> **纸面校注：** 实际 PDF 第 4 页的公式为：若 `i ≤ j`，则 `Hist[j]` 是 `Hist[i]` 的前缀。公式前的一句英文把 successor 写反，不能依那句话把不变量倒过来；课程资料 §2 说明了核对结果。

<span class="lecture-point" id="t5340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5340" title="从 89:00 打开原片（新标签页，原站可能有声音）">89:00</a>–91:00 课后问答：配置编号能防止旧 tail 继续回答吗

**问：如果不是崩溃，而是配置管理器与 S2 分区，旧 S2 和新前驱可能都向 S3 发消息，怎么办？**

讲师推测实现会使用类似 view number 的配置编号。S3 采用新配置后，不应接受旧配置中 S2 发来的更新；论文没有在这里展开完整机制。

**追问：旧 tail 被隔离，客户端也不知道配置已变，它们互相通信时会怎样？**

最初回答仍是给请求带配置编号、遇到旧编号就让客户端重新获取配置。提问者指出关键反例：旧 tail 和旧客户端都不知道编号增加了；新链已经在写，它们却还能按旧配置读旧值。

<section class="lecture-slide rag-ppt" id="s5416" aria-labelledby="s5416-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5416-original" title="课堂板书 90:16 · 旧尾如果还能说话，哪一笔就不成立？"><img src="assets/screen/mit-6824-11-t5416.webp" width="1663" height="932" alt="课堂板书 90:16：三处失败并列，最右尾部停机的 S3 被画叉，管理器 CS 在上方。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5416" title="从 90:16 打开原片（新标签页，原站可能有声音）" aria-label="从 90:16 打开原片（新标签页，原站可能有声音）"><time>90:16</time></a></div></header>
<div>
<h4 id="s5416-title">旧尾如果还能说话，哪一笔就不成立？</h4>
<p>这一刻回到完整的 H、m、T 三列图。看右边的 T：画叉相当于假定 S3 已经停止。若它只是看不到 CS，旧客户端却还能访问它，画叉需要另一个协议来兑现。</p>
</div>
</div>
</div>
</section>

讲师承认这可能正是论文使用 proxy 的原因，没有在现场完成这个分区场景的证明。

> **技术校注：** 编号只有在接收者知道更新配置时才足以拒绝旧请求，代理这个名字本身也不是证明。必须有机制保证旧读服务权失效，例如有明确时间假设的租约、每次权威检查或受控唯一入口；原论文的基础模型是 fail-stop。2026 讲义新增 tail 租约说明，见课程资料 §7，不能倒写为 2021 课堂已讲清的协议。

<span class="lecture-point" id="t5460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5460" title="从 91:00 打开原片（新标签页，原站可能有声音）">91:00</a>–92:00 课后问答：事务将解决一起可见的问题

同学回到跨对象讨论：如果想把 `A=1` 与 `B=2` 一起设置，读者只能同时看到两者，或两者都没看到，这是不是另一类机制？之前是否讲过？

答：还没有充分讨论，接下来几周会专门讲事务，这是一个重要主题。

另有同学请讲师回到前面的 ZooKeeper 锁板书，准备厘清“持锁者失败后暴露中间状态”的说法。

<span class="lecture-point" id="t5520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5520" title="从 92:00 打开原片（新标签页，原站可能有声音）">92:00</a>–94:19 课后问答：Go 锁也不会回滚外部持久状态

**问：前面那页板书里的陈述到底适用于 Z-lock 还是 Go lock？失败后中间状态是清理了还是没清理？**

答：主要在说 ZooKeeper 锁。中间状态可能可见；leader election 只是让新 leader 有机会接手清理，并非 ZooKeeper 已自动完成清理。

<section class="lecture-slide rag-ppt" id="s5536" aria-labelledby="s5536-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5536-original" title="课堂板书 92:16 · 回看原词：谁来做 cleanup"><img src="assets/screen/mit-6824-11-t5536.webp" width="1663" height="932" alt="课堂板书 92:16：回到 Z locks 与 Go locks 的对照，cleanup 回指失败留下的中间状态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=1uUcW-Mqg5o&amp;t=5536" title="从 92:16 打开原片（新标签页，原站可能有声音）" aria-label="从 92:16 打开原片（新标签页，原站可能有声音）"><time>92:16</time></a></div></header>
<div>
<h4 id="s5536-title">回看原词：谁来做 cleanup</h4>
<p>讲师翻回锁那一页。cleanup 这根弯箭头从 leader election 旁回指 intermediate state；产生接班人和接班人完成清理，仍是两件不同的事。</p>
</div>
</div>
</div>
</section>

**追问：Go 程序拿着锁时机器崩溃，难道也不会留下中间状态？如果写了磁盘或共享文件系统呢？**

讲师强调自己对比的是同一台机器上的多线程共享内存：机器退出后，这些线程都退出了；而分布式应用中，其他机器仍活着，前一客户端写入的文件仍可见。现场用了“机器、磁盘都没了”这样的简化表述。

最后有同学追问：goroutine 持锁时失败，是不是整个程序一定都失败？现场结尾回答为“goroutine 崩溃，应用也崩溃”，字幕至此结束。

> **技术校注：** 普通 mutex 不保证外部写的事务原子性；机器崩溃也不意味着持久磁盘必然消失。Go 中未恢复的 panic 通常终止程序，但不能泛化为“goroutine 的任意退出都终止全部程序”：正常返回、`runtime.Goexit` 或适当处理后的流程是不同情况。锁若没有正确释放，仍可让其他 goroutine 阻塞。这里保留现场对比的上下文，不将末句升格为完整 Go 语言规则。

## 引用与整理边界

- 课程：MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 11: Chain Replication。课表列于 2021-03-30，视频 ID `1uUcW-Mqg5o`。
- 英文原语言自动字幕原件为 `sources/p6-lec11/video.en-orig.json3`；全部 2360 条文本已顺序阅读，整理中合并口头重复，统一 ASR 的 Raft／Zab／tail／ephemeral 等术语，以原片定格校对锁伪代码、流程和更新编号；未听音轨。时间标题是编辑分段，不是官方章节。
- 分组切换的稀疏字幕不能恢复讨论；末条真实时间 `94:19.840` 保留在原件，页内最后标题以整数片长 `94:19` 收尾。完整间隙表与逐段 cue 对应见 `sources/p6-lec11/manifest-fragment.json`。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-cr.txt) 页首误留 `6.824 2020 Lecture 11`，课程归属按 2021 官方课表、录像标题及上传日期确定。课表未列 L11 FAQ。
- 所有“编者补充／技术校注”均与现场话语分开；纸面协议、图表、2026 差异见[课程资料](#/c/mit-6.824-2021/lec/lec11?v=materials)，不把后补资料写成课堂发言。
- 图片与原片：[MIT 6.824: Distributed Systems · Spring 2021 · Lecture 11](https://www.youtube.com/watch?v=1uUcW-Mqg5o)，Frans Kaashoek。课堂图取自该频道原片，裁去工具栏、侧栏及无关边框，遮去会议角标和姓名；原画面已经遮挡的笔迹不补画。图下时间可回到所取整秒，不是换页时刻。图题与读图说明为编者所加，不代替讲者原话。
- 录像页独立标注 Creative Commons Attribution（可重用），未标出具体版本；不从课程文字许可推定录像或所引材料的许可。排队锁伪代码为当堂展示的 ZooKeeper 论文片段，原文归各自作者。
