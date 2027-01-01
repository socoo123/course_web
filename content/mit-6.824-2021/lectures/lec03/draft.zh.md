---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 3: GFS；视频 ID 6ETFk1-53qU，英文原语言自动字幕
video: Lecture 3: GFS · 66:17 · 2021-02-23 · MIT 6.824: Distributed Systems
license: 本视频独立查询的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明确；本页为中文整理译述，技术校注另行标出。
status: 全部 1860 条字幕已顺序阅读，整理为 30 个连续时间段，覆盖讲授和可辨认问答；已对照原片板书、课堂投图与部分故障推导的逐步变化，未核音。分组讨论未保留；末条字幕延至 66:18.880，超出整数视频时长 1.880 秒。
---

# L3 中文译稿：GFS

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

读图时先看讲师什么时候添第二份写、哪张表旁写了 stable storage，再数三列里到底有几个 x。讲述按原课顺序译述；图旁是对现场笔迹的中文导读。

## 复制文件以前，先规定什么叫读对

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 把持久状态交给存储系统

今天讨论 GFS。先说为什么存储在这门课里如此重要，再介绍 GFS 的设计；贯穿整堂课的主线是一致性。如果时间允许，会分组讨论课前的问题，然后回来继续分析。

存储系统是构造容错应用的一个非常好的基础。假如我们已经有了可靠的持久存储，就可以把应用组织成两部分：应用本身主要保存可以重新生成的临时状态，真正需要保留的状态放进存储系统。应用进程崩溃以后，重新启动，从存储系统取回状态，就能继续工作，不必让每个应用各自解决一遍磁盘持久化和故障恢复。

<section class="lecture-slide rag-ppt" id="s0166" aria-labelledby="s0166-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0166-original" title="课堂板书 02:46 · 应用可以重启，状态留在哪里"><img src="assets/screen/mit-6824-03-t0166.webp" width="1644" height="922" alt="课堂板书 02:46：应用无状态，存储负责持久状态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=166" title="从 02:46 打开原片（新标签页，原站可能有声音）" aria-label="从 02:46 打开原片（新标签页，原站可能有声音）"><time>02:46</time></a></div></header>
<div>
<h4 id="s0166-title">应用可以重启，状态留在哪里</h4>
<p>上面写 Building FT Storage，下面两行把 app = state less 和 storage holds persistent state 分开。把应用做成可替换的进程，困难就集中到替它保存历史的这一层。</p>
</div>
</div>
</div>
</section>

许多网站都有这种结构：后端存储保留长期状态，中间层运行应用计算，再向互联网上的客户端提供服务。这样可以很快启动新的应用实例，应用进程的故障也更容易处理。

代价是复杂性被移到了下面。应用因此变简单，存储系统自身却必须高度容错，而设计这样的存储并不容易。这就是为什么课程会反复讨论存储：它很有用，也集中体现了分布式系统最难的一批问题。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–07:00 性能如何把我们带到一致性问题

以 GFS 为例，系统要支持 MapReduce 一类应用，首先需要高性能。一台机器的磁盘吞吐量有限，网卡吞吐量也有限；如果需要更大的总吞吐量，就要把数据分片，分散到多个服务器、多个磁盘上，让它们并行工作。

机器一多，故障就不再是罕见事件。假设每台计算机平均一年故障一次，拥有一千台机器，大约每天会有多少次故障？同学回答：三次左右。也就是说，我们不能把整台机器坏掉当作极少发生的例外；到一万、十万台机器时，这更是日常情况。

<section class="lecture-slide rag-ppt" id="s0288" aria-labelledby="s0288-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0288-original" title="课堂板书 04:48 · 从加盘到天天出故障"><img src="assets/screen/mit-6824-03-t0288.webp" width="1644" height="922" alt="课堂板书 04:48：性能要求带来分片，节点增多使故障成为常态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=288" title="从 04:48 打开原片（新标签页，原站可能有声音）" aria-label="从 04:48 打开原片（新标签页，原站可能有声音）"><time>04:48</time></a></div></header>
<div>
<h4 id="s0288-title">从加盘到天天出故障</h4>
<p>第一条箭头把 high performance 连到跨服务器分片，第二条把 many servers 连到 constant faults。按板上思路算，一千台每年各坏一次，均摊每天约 2.74 次，并不表示每天固定坏三台。</p>
</div>
</div>
</div>
</section>

要容忍故障，存储系统通常采用复制：一份数据存到多个磁盘上，希望一块盘坏了，其他盘还保留数据。但复制使同一份逻辑数据出现在多个地方，它们可能不同步，于是出现不一致。

如果希望复制系统看起来像一个没有复制的系统，就需要某种一致性协议。机器之间要通信，有时还要在协议中读写持久存储，而这些操作有成本。于是我们走了一圈：为了性能增加机器；机器多了需要容错；容错引入复制；复制产生一致性问题；解决一致性问题又可能影响性能。

<section class="lecture-slide rag-ppt" id="s0410" aria-labelledby="s0410-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0410-original" title="课堂板书 06:50 · 把最下三条箭头接回第一行"><img src="assets/screen/mit-6824-03-t0410.webp" width="1644" height="922" alt="课堂板书 06:50：性能、分片、容错、复制和一致性的连锁取舍。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=410" title="从 06:50 打开原片（新标签页，原站可能有声音）" aria-label="从 06:50 打开原片（新标签页，原站可能有声音）"><time>06:50</time></a></div></header>
<div>
<h4 id="s0410-title">把最下三条箭头接回第一行</h4>
<p>容错需要复制，复制带来可能的不一致；最后一行 strong consistency 指向 lower perf。代价来自排序、通信和持久化，图没有给出固定的降速比例。</p>
</div>
</div>
</div>
</section>

这不是说一致性一定不能做到，而是说设计中必须面对这些成本和取舍。后面的课程会不断回到这组相互牵连的问题。

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–09:00 先规定一个单机应有的行为

理解一致性，最简单的起点是：希望系统表现得像一台机器。但即使只有一台机器，也可能同时有多个客户端请求，因此仍然需要说清楚并发操作的结果。

假设客户端 C1 向键 `x` 写入 1，客户端 C2 同时向同一个键写入 2。接下来 C3 读取 `x`，然后 C4 再读一次。我们要规定哪些观察结果是可以接受的，哪些结果不正确。一致性的定义，往往就是从这样的客户端观察出发。

<section class="lecture-slide rag-ppt" id="s0557" aria-labelledby="s0557-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0557-original" title="课堂板书 09:17 · 暂时别填右边的两个问号"><img src="assets/screen/mit-6824-03-t0557.webp" width="1644" height="922" alt="课堂板书 09:17：两个并发写和随后两个尚未填值的读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=557" title="从 09:17 打开原片（新标签页，原站可能有声音）" aria-label="从 09:17 打开原片（新标签页，原站可能有声音）"><time>09:17</time></a></div></header>
<div>
<h4 id="s0557-title">暂时别填右边的两个问号</h4>
<p>C1 的 Wx1 与 C2 的 Wx2 对齐；C3、C4 的 Rx? 都在后面。图只有一个逻辑对象 x，先讨论并发写都完成之后两个读者能否意见不同。</p>
</div>
</div>
</div>
</section>

并发写没有天然的先后顺序。它们可能来自不同客户端，也可能在多处理器机器上同时处理。不能只凭图上谁画在左边，就规定谁一定覆盖谁。我们要允许系统选定一个顺序，同时约束这个选择对后续读者的影响。

> **编者校注：** 这里后续两次读发生在两次写都完成之后，且中间没有其他写。这个条件对下面的结论很重要。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–11:20 问答：后面的两个读能看到什么

**问：C3 读到什么值合理？** 同学先回答 2；讲师继续追问，还有别的合理答案吗？另一位同学回答 1。两者都合理，因为两个写并发发生，系统不必预先承诺它们之间的固定顺序。

**问：哪些值不应该出现？** 同学举了 7。没有人写过这个值，所以它不是我们想要的结果。于是，C3 应当读到 1 或 2。

接着看 C4。**如果 C3 读到 1，C4 应读到什么？** 回答是：与 C3 相同。如果 C3 读到 2，C4 也应读到 2。两次写已经结束，后面没有新修改，系统不应在两次读取之间无缘无故改变答案。

这就是用执行轨迹讨论一致性的一个最小例子：给出操作发生的关系，再判断结果是否符合规格。以后会把这个方法讲得更精确。在单台服务器里，可以用锁等同步手段，让并发请求按照某种顺序修改状态；上一讲的 Go 并发程序已经接触了这种方法。

<section class="lecture-slide rag-ppt" id="s0678" aria-labelledby="s0678-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0678-original" title="课堂板书 11:18 · 把两次读配成一对"><img src="assets/screen/mit-6824-03-t0678.webp" width="1644" height="922" alt="课堂板书 11:18：单机模型中两次后读同为一或同为二。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=678" title="从 11:18 打开原片（新标签页，原站可能有声音）" aria-label="从 11:18 打开原片（新标签页，原站可能有声音）"><time>11:18</time></a></div></header>
<div>
<h4 id="s0678-title">把两次读配成一对</h4>
<p>右边圈出的 1 与 2 是两种可能，不能给每一行各掷一次硬币。左下添了 locks：单机可用锁选定共同的操作次序。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=680" title="从 11:20 打开原片（新标签页，原站可能有声音）">11:20</a>–14:35 一个故意设计得很差的复制方案

现在把服务器变成 S1 和 S2，两者各有一块盘。为了说明问题，先采用一个非常简单、也非常糟糕的方案：客户端写的时候给两台服务器都发消息，不做额外协调；读的时候任选一台服务器。

<section class="lecture-slide rag-ppt" id="s0768" aria-labelledby="s0768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0768-original" title="课堂板书 12:48 · 写入分成四条线"><img src="assets/screen/mit-6824-03-t0768.webp" width="1644" height="922" alt="课堂板书 12:48：写者各向 S1、S2 投递一份写入。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=768" title="从 12:48 打开原片（新标签页，原站可能有声音）" aria-label="从 12:48 打开原片（新标签页，原站可能有声音）"><time>12:48</time></a></div></header>
<div>
<h4 id="s0768-title">写入分成四条线</h4>
<p>蓝线从 C1 去两台存储服务器，红线从 C2 也去这两台。交叉只表示目的地不同，图里没有对两台的处理顺序作统一约束。</p>
</div>
</div>
</div>
</section>

C1 仍写入 1，C2 仍写入 2。C3 的一次读取可能返回 1，也可能返回 2，这一点单独看还不奇怪。但 C4 后来读取时，可能得到与 C3 不同的值。即使 C3 和 C4 是同一个客户端的两次读，也可能第一次读到 1，第二次读到 2，而期间没有任何新写入。

原因在于两台服务器收到写消息的顺序未必相同。S1 可以最后处理写 1，S2 最后处理写 2。各自都认真执行收到的请求，却没有形成共同的最终状态。对于应用程序员，这非常难推理：没有人再改数据，为什么读出来的答案自己变了？

<section class="lecture-slide rag-ppt" id="s0858" aria-labelledby="s0858-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0858-original" title="课堂板书 14:18 · 单个合理的值，合起来却不合理"><img src="assets/screen/mit-6824-03-t0858.webp" width="1644" height="922" alt="课堂板书 14:18：两副本接收相同消息后可以回答不同的数。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=858" title="从 14:18 打开原片（新标签页，原站可能有声音）" aria-label="从 14:18 打开原片（新标签页，原站可能有声音）"><time>14:18</time></a></div></header>
<div>
<h4 id="s0858-title">单个合理的值，合起来却不合理</h4>
<p>右侧给两个读者分别写了 1/2。看最底一行：若 C3 已读到 1，C4 仍可能返回另一个值。对比上一页，这揭示了没有共同排序的代价。</p>
</div>
</div>
</div>
</section>

要避免这种情况，就需要协调读写的协议。接下来会看到许多不同协议，它们在容错、性能和一致性之间作出不同选择。今天用 GFS 作为第一个具体案例。

## 搜索索引需要怎样的文件系统？

<span class="lecture-point" id="t0875" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=875" title="从 14:35 打开原片（新标签页，原站可能有声音）">14:35</a>–18:30 为什么选择 GFS 这个案例

GFS 把高性能、容错、复制和一致性放在同一个实际系统里。它不是只停留在论文中的方案，而是成功部署过的存储系统。讲师提到其后继系统 Colossus，以及受它启发的 HDFS；这些说明 GFS 的设计影响延续了下来。

论文发表时，分布式文件系统、复制、容错等概念早已存在。值得注意的是，它把这些技术组合成一个运行在大量机器上的实际系统，并面对了这种规模才会明显暴露的问题。

其中有两个很不寻常的选择。第一个是使用单个 master 负责主要协调。既然目标是容错，为什么还保留一个如此中心化的角色？第二个是它容许某些不一致，而不是追求把所有异常都隐藏起来。这与当时很多强调强一致性的研究路线不同。

<section class="lecture-slide rag-ppt" id="s1101" aria-labelledby="s1101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1101-original" title="课堂板书 18:21 · 两件不寻常的选择"><img src="assets/screen/mit-6824-03-t1101.webp" width="1644" height="922" alt="课堂板书 18:21：千台规模、单活动 master 与容许不一致。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1101" title="从 18:21 打开原片（新标签页，原站可能有声音）" aria-label="从 18:21 打开原片（新标签页，原站可能有声音）"><time>18:21</time></a></div></header>
<div>
<h4 id="s1101-title">两件不寻常的选择</h4>
<p>从 successful system 指向 1000s；从 non-standard 分叉到 master 与 inconsistencies。前者说明为何值得研究，后两项才是需要解释的选择。</p>
</div>
</div>
</div>
</section>

所以，论文的意义不在于发明了每一项基本技术，而在于特定组合为何可行，以及它在真实负载上的效果。今天的其他存储服务仍会遇到类似问题；讲师顺带提到 S3 的一致性语义也曾随时间演变。

> **编者校注：** 课堂这里口头说 master “没有复制”，准确理解应是“只有一个承担修改和协调的活动 master”。论文 §2.6.3、§5.1.3 明确保存 master 日志和 checkpoint 的远端副本，并有 shadow master；不能理解为元数据只有一份。Colossus、HDFS、S3 的提及保留为 2021 课堂背景，不作为本页独立核验的现状说明。

<span class="lecture-point" id="t1110" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1110" title="从 18:30 打开原片（新标签页，原站可能有声音）">18:30</a>–22:06 从 MapReduce 的吞吐量看目标

为了理解性能驱动力，讲师回到 MapReduce 论文里的执行图。可以把 GFS 想成支撑 MapReduce 的文件系统：map 阶段从 GFS 读输入，中间有 shuffle，reduce 最后把结果写回 GFS。

<section class="lecture-slide rag-ppt" id="s1127" aria-labelledby="s1127-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1127-original" title="课堂投图 18:47 · 先认坐标，再看峰值"><img src="assets/screen/mit-6824-03-t1127.webp" width="877" height="529" alt="课堂投图 18:47：课堂投出的 MapReduce 三种运行条件下九幅速率曲线。" /></figure>
<div><span>课堂投图</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1127" title="从 18:47 打开原片（新标签页，原站可能有声音）" aria-label="从 18:47 打开原片（新标签页，原站可能有声音）"><time>18:47</time></a></div></header>
<div>
<h4 id="s1127-title">先认坐标，再看峰值</h4>
<p>讲师在白板贴入三列执行曲线。下方依次是正常执行、不用备份任务和 200 个任务被杀；每列从上到下分别是输入、shuffle 和输出速率。</p>
</div>
</div>
</div>
</section>

许多 mapper 同时读取，甚至不同作业会读取相同的数据集。图中的输入速率是所有 mapper 合计的吞吐量，不是某一台机器的速度。讲师指出图中读速率超过每秒一万 MB，并问：这个数字值得惊讶吗？还是说一块磁盘就能做到？有同学提到论文年代比较早，并谈到 SSD。

<section class="lecture-slide rag-ppt" id="s1280" aria-labelledby="s1280-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1280-original" title="投图与板书 21:20 · 框出的正常执行：读峰早于写峰"><img src="assets/screen/mit-6824-03-t1280.webp" width="1090" height="614" alt="投图与板书 21:20：蓝框标记正常执行一列，箭头指向输入与输出。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1280" title="从 21:20 打开原片（新标签页，原站可能有声音）" aria-label="从 21:20 打开原片（新标签页，原站可能有声音）"><time>21:20</time></a></div></header>
<div>
<h4 id="s1280-title">框出的正常执行：读峰早于写峰</h4>
<p>只看手绘框里的第一列。上图 Input 的前段越过 10000 MB/s 刻度；下图 Output 要晚些才出现主体。横轴是秒，Done 竖线不是吞吐上限。</p>
</div>
</div>
</div>
</section>

讲师给出当时的量级：一块磁盘大约每秒几十 MB，例如 30 MB/s。与之相比，上万 MB/s 的聚合速率很可观。更重要的是设计目标：如果有一千台机器，每台都有一块能读 30 MB/s 的磁盘，就希望尽量得到一千倍的吞吐量，而不是让共享文件系统把它们卡在单机速度上。

GFS 的设计就是为了让许多 mapper 同时从这个共同的存储系统里读取，并真正利用多个磁盘与网络接口。

> **核验边界：** 原片中圈出的确是 MapReduce 三列曲线里的正常执行，左上纵轴标为 Input (MB/s)。这个“超过一万 MB/s”不是 GFS 论文 Figure 3 的 16 客户端微基准；后者见[课程资料 §8](#/c/mit-6.824-2021/lec/lec03?v=materials)。

<span class="lecture-point" id="t1326" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1326" title="从 22:06 打开原片（新标签页，原站可能有声音）">22:06</a>–24:04 大数据集、共享命名空间与容错

GFS 要存非常大的数据集，例如对整个 Web 抓取形成的集合。为提高吞吐量，它自动把文件分片到不同磁盘，允许多个客户端并行读取。

另一个目标是共享：所有应用看到同一个文件系统。不同 MapReduce 作业可以读取相同的文件，一个作业生成的新文件又可以成为另一个作业的输入。无需每个应用自己管理一套互不相通的数据位置，这让应用间的数据共享非常方便。

同时，故障恢复应尽可能自动进行。GFS 并没有让所有故障切换都完全自动化，但它处理了大量日常失败。讲师询问这一轮背景介绍是否有问题，随后进入设计。

<section class="lecture-slide rag-ppt" id="s1427" aria-labelledby="s1427-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1427-original" title="课堂板书 23:47 · Global 旁边写的是谁能看见"><img src="assets/screen/mit-6824-03-t1427.webp" width="1644" height="922" alt="课堂板书 23:47：大数据、自动分片、同一文件系统与容错目标。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1427" title="从 23:47 打开原片（新标签页，原站可能有声音）" aria-label="从 23:47 打开原片（新标签页，原站可能有声音）"><time>23:47</time></a></div></header>
<div>
<h4 id="s1427-title">Global 旁边写的是谁能看见</h4>
<p>Big、Fast 下面的 Global 被解释为 all apps see same fs；末行把自动恢复列作目标。范围是共同部署里的应用，不是说每个文件都跨洲复制。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 这里的 global 指一个部署范围内的共享文件系统，不表示副本天然跨城市、跨全球；本讲讨论的是数据中心内的 GFS。

## 问路和搬数据，为什么不走同一台机器？

<span class="lecture-point" id="t1444" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1444" title="从 24:04 打开原片（新标签页，原站可能有声音）">24:04</a>–28:12 客户端找 master 问路，找 chunkserver 取数据

应用链接 GFS 客户端库，通过它使用文件系统。它不是普通 Linux 程序直接拿来编辑源码、编译文件的标准本地文件系统接口，而是针对这些大规模计算应用设计的专用接口。

<section class="lecture-slide rag-ppt" id="s1491" aria-labelledby="s1491-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1491-original" title="投图与板书 24:51 · 应用代码先进入客户端库"><img src="assets/screen/mit-6824-03-t1491.webp" width="1470" height="822" alt="投图与板书 24:51：GFS 架构图由 MR 指向应用与客户端。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1491" title="从 24:51 打开原片（新标签页，原站可能有声音）" aria-label="从 24:51 打开原片（新标签页，原站可能有声音）"><time>24:51</time></a></div></header>
<div>
<h4 id="s1491-title">应用代码先进入客户端库</h4>
<p>手写 MR 的箭头指向 Application 和 GFS client 两层。细线去 master，粗线在下面直达 chunkserver；图例用线宽区分消息类型。</p>
</div>
</div>
</div>
</section>

master 的工作是知道数据在哪里。客户端向它查询某个文件所需的 chunk，得到 chunk handle 和保存这些 chunk 的服务器位置。一个大文件包含许多 chunk：chunk 0、chunk 1、chunk 2，依此类推，每个 chunk 的大小是 64 MB。

例如，应用想读文件中的第二个 64 MB 区间，就询问对应的 chunk，master 返回它的 handle 和副本服务器。不同应用可以同时读取同一文件的不同 chunk，因此得到的服务器列表也可能不同。

<section class="lecture-slide rag-ppt" id="s1606" aria-labelledby="s1606-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1606-original" title="投图与板书 26:46 · 第二个 64 MB 区间是 ck1"><img src="assets/screen/mit-6824-03-t1606.webp" width="1644" height="922" alt="投图与板书 26:46：右侧的分块表与客户端查询线，标出 ck1。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1606" title="从 26:46 打开原片（新标签页，原站可能有声音）" aria-label="从 26:46 打开原片（新标签页，原站可能有声音）"><time>26:46</time></a></div></header>
<div>
<h4 id="s1606-title">第二个 64 MB 区间是 ck1</h4>
<p>图右从 ck0 编号，侧箭头指 ck1。左边查询线上印的是 file name, chunk index，返回 handle 与 locations；这是查块的位置，不是把整个文件取回。</p>
</div>
</div>
</div>
</section>

拿到位置后，客户端直接向 chunkserver 读数据，不再通过 master 转发。这是获得聚合吞吐量的关键：许多 map task 可以从许多 chunkserver 的磁盘并行读取。master 处理短小的位置查询，庞大的数据流量由存储服务器直接承担。

chunkserver 本身也没有神秘之处：它是一台运行 Linux 的机器，chunk 在本地就存成一个 Linux 文件。

<section class="lecture-slide rag-ppt" id="s1670" aria-labelledby="s1670-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1670-original" title="投图与板书 27:50 · 从 map task 连到磁盘"><img src="assets/screen/mit-6824-03-t1670.webp" width="1644" height="922" alt="投图与板书 27:50：客户端绕开 master，直接与存储服务器传数据。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1670" title="从 27:50 打开原片（新标签页，原站可能有声音）" aria-label="从 27:50 打开原片（新标签页，原站可能有声音）"><time>27:50</time></a></div></header>
<div>
<h4 id="s1670-title">从 map task 连到磁盘</h4>
<p>沿左侧新增的弯箭头向下看，它绕开上方 master，落到下方 Linux file system 和小圆柱。粗黑线反方向把 chunk data 送回客户端。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂用“打开文件”概括查元数据。论文 §2.4 的具体例子是客户端先由字节偏移计算 chunk index，再向 master 发送文件名和 index；不是每次都把整个文件的所有 chunk 清单取回来。

<span class="lecture-point" id="t1692" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1692" title="从 28:12 打开原片（新标签页，原站可能有声音）">28:12</a>–30:24 master 手里有哪些状态

先看 master 这个控制中心。它保存从文件名到 chunk handle 数组的映射：文件由哪些 chunk 组成、顺序是什么，都由这个映射表达。

对于每个 chunk handle，它还保存版本号、持有该 chunk 的服务器列表，以及哪个服务器是 primary、哪些是 secondary。典型情况下，一个 chunk 有三份副本。primary 还有一项授权期限，也就是 lease，因此 master 要跟踪租约时间。

<section class="lecture-slide rag-ppt" id="s1818" aria-labelledby="s1818-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1818-original" title="课堂板书 30:18 · 查表需要两把钥匙"><img src="assets/screen/mit-6824-03-t1818.webp" width="1644" height="831" alt="课堂板书 30:18：两级元数据映射及租约时间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1818" title="从 30:18 打开原片（新标签页，原站可能有声音）" aria-label="从 30:18 打开原片（新标签页，原站可能有声音）"><time>30:18</time></a></div></header>
<div>
<h4 id="s1818-title">查表需要两把钥匙</h4>
<p>第一行文件名指向有顺序的 handles 数组。第二行再以单个 handle 查版本、机器列表、主从角色和有效期。把这两行并成一张机器清单就丢掉了文件次序。</p>
</div>
</div>
</div>
</section>

这些信息主要放在内存里，目的是快速回答客户端。因为有很多客户端，却只有一个活动 master，每次请求都应尽量高效，以便它支撑足够大的系统。

另外还有两种实现层面的持久状态：日志和 checkpoint。接下来要问的不是“表是不是在内存里”，而是“哪些表中的事实在重启后必须还能恢复”。

<span class="lecture-point" id="t1824" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1824" title="从 30:24 打开原片（新标签页，原站可能有声音）">30:24</a>–32:08 先写日志，再向客户端承诺

当命名空间发生变化，例如创建新文件，或者文件到 chunk 的映射变化，master 把操作写入持久日志。关键的先后次序是：先让日志进入稳定存储，再回复客户端说操作完成。

这样 master 崩溃并重新启动后，可以重放日志，重建状态。如果反过来，先告诉客户端“文件已经创建”，还没写盘就崩溃，重启后却找不到这个文件，就违背了此前的承诺。

但每次恢复都从系统诞生以来的第一条日志开始重放，也不可行。master 只有一个，恢复太慢会让服务长时间不可用。因此它定期保存 checkpoint，即当时的状态快照。恢复时先装载最近的 checkpoint，再重放其后的日志即可。

<section class="lecture-slide rag-ppt" id="s1907" aria-labelledby="s1907-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1907-original" title="课堂板书 31:47 · 日志先落在稳定存储"><img src="assets/screen/mit-6824-03-t1907.webp" width="1644" height="922" alt="课堂板书 31:47：元数据下方的日志、检查点与稳定存储标记。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1907" title="从 31:47 打开原片（新标签页，原站可能有声音）" aria-label="从 31:47 打开原片（新标签页，原站可能有声音）"><time>31:47</time></a></div></header>
<div>
<h4 id="s1907-title">日志先落在稳定存储</h4>
<p>先看左边指向 log 的箭头，再看 checkpoints 右侧正在添的补笔。左侧明确写的是 stable storage；日志保存变化，检查点把恢复时要重走的那段历史缩短。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 字幕把 stable storage 识别成过 `unstable storage`，按上下文与论文校正。论文还要求关键日志在本地和远端副本落盘后才回复，不只是写到活动 master 的内存缓冲。

<span class="lecture-point" id="t1928" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1928" title="从 32:08 打开原片（新标签页，原站可能有声音）">32:08</a>–34:00 问答：哪些映射必须持久化

**问：文件名到 chunk handle 的数组必须稳定保存吗？** 有同学认为，也许 master 重启时能向 chunkserver 重新查询，因此只保存在内存就够了。另一位同学指出，可以从日志恢复，但日志必须在持久存储里。

讲师确认后一个判断：这份文件映射必须通过日志等方式持久化，否则创建过的文件会丢失。chunkserver 知道自己有哪些 chunk，并不等于它们能告诉 master 哪些 chunk 按什么顺序构成哪个路径下的文件。

<section class="lecture-slide rag-ppt" id="s1997" aria-labelledby="s1997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1997-original" title="课堂板书 33:17 · 第一个要恢复的事实是顺序"><img src="assets/screen/mit-6824-03-t1997.webp" width="1644" height="922" alt="课堂板书 33:17：文件到句柄数组的映射被标记为需稳定保存。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=1997" title="从 33:17 打开原片（新标签页，原站可能有声音）" aria-label="从 33:17 打开原片（新标签页，原站可能有声音）"><time>33:17</time></a></div></header>
<div>
<h4 id="s1997-title">第一个要恢复的事实是顺序</h4>
<p>上方新弯箭头从 array of chunk handles 指向 stable storage。机器能列出自己持有的编号，却不能替 master 还原哪些编号属于同一个名字、应排第几。</p>
</div>
</div>
</div>
</section>

**问：chunk handle 到 chunkserver 列表也必须写入日志吗？** 同学引用论文：master 重启时向服务器询问它们有哪些 chunk。讲师确认，这是可以重新收集的易失状态，不需要像文件映射一样持久保存。primary、secondary 角色和租约时间也可以作为运行时状态管理。

> **编者校注：** “租约状态不持久保存”不意味着重启后可立即无条件发出重叠的新租约。恢复必须保守处理可能仍有效的旧授权；论文未给出完整的重启租约协议，本页不补造实现。

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）">34:00</a>–35:52 问答：为什么版本号不能只取活服务器中的最大值

**问：master 需要把版本号保存到磁盘吗？** 同学回答需要，因为它必须判断其他服务器上的 chunk 是否过期。讲师用一个恢复场景解释：整个系统停掉后，可能只有旧版本的服务器先回来，而保存最新数据的机器尚未恢复。master 必须记得此前已经走到了哪个版本，才能拒绝把旧副本当成最新副本。

<section class="lecture-slide rag-ppt" id="s2061" aria-labelledby="s2061-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2061-original" title="课堂板书 34:21 · 问号只留给版本"><img src="assets/screen/mit-6824-03-t2061.webp" width="1644" height="922" alt="课堂板书 34:21：框住的 version 后有问号，位置等另标为易失。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2061" title="从 34:21 打开原片（新标签页，原站可能有声音）" aria-label="从 34:21 打开原片（新标签页，原站可能有声音）"><time>34:21</time></a></div></header>
<div>
<h4 id="s2061-title">问号只留给版本</h4>
<p>列表、主从角色与 lease time 左边添了一组弯箭头和 V；version # 被单独框起。假设刚重启时只收到一台机器的回报，你会用它来决定最新版本吗？</p>
</div>
</div>
</div>
</section>

**追问：master 重启本来就要连接所有 chunkserver，直接从它们那里取最大版本号不行吗？**

答：它会尝试联系所有服务器，但不保证所有服务器都能响应。恰好保存最新版本的那台可能仍然停机。取“目前活着的服务器中的最大版本”，可能把历史倒退到旧版本，因此不能替代 master 自己的持久记录。

这里需要保存的是“曾经确认到达过哪个版本”的知识；只看眼前收到的消息，无法证明未回复的机器没有更晚的数据。

<section class="lecture-slide rag-ppt" id="s2150" aria-labelledby="s2150-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2150-original" title="课堂板书 35:50 · 把历史上已经出现的版本留下"><img src="assets/screen/mit-6824-03-t2150.webp" width="1644" height="922" alt="课堂板书 35:50：框内版本号指向稳定存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2150" title="从 35:50 打开原片（新标签页，原站可能有声音）" aria-label="从 35:50 打开原片（新标签页，原站可能有声音）"><time>35:50</time></a></div></header>
<div>
<h4 id="s2150-title">把历史上已经出现的版本留下</h4>
<p>框右的问号现在换成了指向 stable storage 的箭头。先恢复这条信息，才能判断第一台回来的机器带来的是权威版本，还是刚好能联系上的旧版本。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2152" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2152" title="从 35:52 打开原片（新标签页，原站可能有声音）">35:52</a>–38:41 读路径与位置缓存

现在具体看读取。客户端给出文件名和偏移，向 master 查询对应的 chunk handle 及服务器列表。master 通过文件到 chunk 的映射找到目标，回复 handle、位置以及课堂模型中的版本信息。例如，这是 chunk 221，几台机器保存着它，当前版本号是 10。

客户端把这份信息缓存起来，然后从最近的 chunkserver 读取。

<section class="lecture-slide rag-ppt" id="s2240" aria-labelledby="s2240-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2240-original" title="课堂板书 37:20 · 前两行还没有读数据"><img src="assets/screen/mit-6824-03-t2240.webp" width="1644" height="621" alt="课堂板书 37:20：读流程开头两步是位置请求和元数据答复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2240" title="从 37:20 打开原片（新标签页，原站可能有声音）" aria-label="从 37:20 打开原片（新标签页，原站可能有声音）"><time>37:20</time></a></div></header>
<div>
<h4 id="s2240-title">前两行还没有读数据</h4>
<p>第一行 C 向 M 问文件与位置，第二行 M 返给 C 的是 handle、列表以及板书中的 V#。这里没有把示例句柄和版本数字逐项写在纸上。</p>
</div>
</div>
</div>
</section>

**问：为什么要缓存？** 同学回答，这样接下来读写相同 chunk 时，可以有一段时间不再联系 master。讲师进一步问，为什么这件事重要？因为 master 只有一台机器，它的内存、网络接口和处理能力都有上限。若所有数据操作前都找它，客户端数量一多，它就会成为瓶颈。

所以，缓存不仅省下一次往返，更是保护这个单中心设计的重要手段。但缓存会保留旧信息，后面也正是它带来一个一致性问题。

<span class="lecture-point" id="t2321" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2321" title="从 38:41 打开原片（新标签页，原站可能有声音）">38:41</a>–40:15 就近读取与版本检查的局限

**问：为什么读最近的副本？** 同学回答，为了减少网络流量。讲师补充，数据中心网络有拓扑结构，跨越更多交换层级可能经过共享的高层链路，造成拥塞和额外延迟。选择近处副本，有助于许多客户端同时获得较高吞吐量。

课堂接着说明 chunkserver 检查版本号，匹配才发送数据。

**问：为什么检查版本？** 为了尽量避免读取陈旧副本。不过，这并不能把所有陈旧读取都排除掉；如果客户端缓存的版本号本身也旧，它仍可能与一份旧副本“匹配”。后面会专门分析。

<section class="lecture-slide rag-ppt" id="s2387" aria-labelledby="s2387-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2387-original" title="课堂板书 39:47 · 带下划线的 closest 与最后一步"><img src="assets/screen/mit-6824-03-t2387.webp" width="1644" height="922" alt="课堂板书 39:47：板书五步读取，含缓存、最近服务器、版本检查。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2387" title="从 39:47 打开原片（新标签页，原站可能有声音）" aria-label="从 39:47 打开原片（新标签页，原站可能有声音）"><time>39:47</time></a></div></header>
<div>
<h4 id="s2387-title">带下划线的 closest 与最后一步</h4>
<p>第 3 步缓存列表，第 4 步就近读，第 5 步写着 S checks V#, ok → send data。这里确实画了读版本检查；稍后会专门攻破“两边相等就一定新鲜”的推论。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 论文 §2.4 的基本读流程写的是 handle 和 byte range；§4.5 明确在查询租约持有者、复制 chunk 等场景传递并校验版本。这里保留课堂使用的“读也比较版本”教学模型，不能据此声称论文公布了所有 RPC 字段；即便增加这一检查，后面的双旧状态反例仍然成立。

## 追加一条记录，谁来定位置？

<span class="lecture-point" id="t2415" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2415" title="从 40:15 打开原片（新标签页，原站可能有声音）">40:15</a>–42:14 为什么聚焦 record append

接下来讨论写，重点是向文件追加一条记录。论文说这是非常常见的操作。**为什么这对 Google 的计算负载重要？** 同学想到 MapReduce：计算不断输出信息，通常是把结果加到文件后面，而不是改写先前已经输出的数据。

讲师修正了例子的一点：原始 MapReduce 中 map 的中间结果写到本地文件系统，不是 GFS；但对 reducer 的最终输出，同样的“不断追加结果”解释是合适的。

工作负载通常是消费大量输入，再把计算结果一条条写出去。因此，针对追加优化是有意义的。

客户端第一步仍然询问 master：要写的文件，其最后一个 chunk 在哪里？master 先由文件名找到 handle，再由 handle 找到副本集合。后续要分两种情况：这个 chunk 已经有 primary，或者尚未分配 primary。

<section class="lecture-slide rag-ppt" id="s2477" aria-labelledby="s2477-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2477-original" title="课堂投图 41:17 · 写流程先读图例"><img src="assets/screen/mit-6824-03-t2477.webp" width="1265" height="915" alt="课堂投图 41:17：课堂投图中客户端、master、两名 secondary 与中间的 primary。" /></figure>
<div><span>课堂投图</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2477" title="从 41:17 打开原片（新标签页，原站可能有声音）" aria-label="从 41:17 打开原片（新标签页，原站可能有声音）"><time>41:17</time></a></div></header>
<div>
<h4 id="s2477-title">写流程先读图例</h4>
<p>画面把论文的修改流程图放在 append 标题下。细箭头表示控制，粗箭头表示数据；最上面的 Client 与 Master 之间只是 1 和 2 两步。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2534" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2534" title="从 42:14 打开原片（新标签页，原站可能有声音）">42:14</a>–43:57 选 primary，也建立新的版本时期

假设这是第一次有人要求修改该 chunk，目前没有 primary。**master 怎么选择？** 同学回答，从可用的副本中选择一台，让它成为 primary，其余成为 secondary。

**还要做什么？** 给 primary 一个带到期时间的 lease。讲师继续追问另一个关键步骤，同学回答：增加版本号。

可以把这理解为进入了新的时期：这一轮授权由某个 primary 负责组织修改，master 把新的版本号告诉 primary 和 secondary，例如“现在组成版本 12 的副本组”。版本号用来区别没有参与本轮授权、可能已经落后的旧副本。

> **编者校注：** 候选副本必须是 master 认可的当前版本，不能从任意在线旧副本中挑选。更精确的论文规则是“授予新 lease 时提高 chunk version”，并非每条 append 都提高版本，也不是普通续租必然提高版本。

<span class="lecture-point" id="t2637" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2637" title="从 43:57 打开原片（新标签页，原站可能有声音）">43:57</a>–45:29 问答：副本的版本号放在哪里

primary 和 secondary 收到新版本号以后，应该存到内存还是磁盘？讲师先让大家考虑只存内存会怎样。

<section class="lecture-slide rag-ppt" id="s2688" aria-labelledby="s2688-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2688-original" title="投图与板书 44:48 · 先由文件名找到块，再找到机器"><img src="assets/screen/mit-6824-03-t2688.webp" width="1644" height="922" alt="投图与板书 44:48：投图右上新增两级映射、P 和 S 与版本 12。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2688" title="从 44:48 打开原片（新标签页，原站可能有声音）" aria-label="从 44:48 打开原片（新标签页，原站可能有声音）"><time>44:48</time></a></div></header>
<div>
<h4 id="s2688-title">先由文件名找到块，再找到机器</h4>
<p>右上的 fn → chunk handles 和 handles → servers 是两级查找。下面 P + S 旁给出版本示例 12；这个数字标一个授权时期，不是第十二条写入。</p>
</div>
</div>
</div>
</section>

同学指出，chunkserver 停机重启以后，仍需要知道自己保存的是哪个版本。讲师确认：否则它无法说明自己的 chunk 是否属于当前版本，master 也无法正确选用它。因此版本号要在 chunkserver 的磁盘上，也要在 master 的持久状态中。

课堂随后描述，master 等待 primary、secondary 确认保存版本号，并确认 primary 接受了 lease，然后在自身也保存相关状态，再把 primary、secondary 列表和版本号回复客户端。客户端此后才能开始修改。

> **编者校注：** 讲义和口头描述对“master 与副本谁先落盘”的展开顺序不同。论文 §4.5 明确要求的是：在通知客户端开始写之前，master 与参与副本均已持久保存新版本；并考虑了 master 在授予 lease 途中失败、重启时发现副本版本更高的情形。这里不把课堂步骤顺序扩充成一套已证明完备的提交协议。

<span class="lecture-point" id="t2729" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2729" title="从 45:29 打开原片（新标签页，原站可能有声音）">45:29</a>–46:48 先用流水线把数据送到各副本

拿到副本位置后，客户端先把待写的数据传给副本。为了高效利用网络，它不是从自己的网卡分别完整发送三遍，而是把数据推向一个近处的副本，再由它向下一个副本转发，形成流水线。

<section class="lecture-slide rag-ppt" id="s2746" aria-labelledby="s2746-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2746-original" title="投图与板书 45:46 · 返回给写者的是角色与版本"><img src="assets/screen/mit-6824-03-t2746.webp" width="1644" height="922" alt="投图与板书 45:46：第 2 步返回副本角色及版本，旁有租约。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2746" title="从 45:46 打开原片（新标签页，原站可能有声音）" aria-label="从 45:46 打开原片（新标签页，原站可能有声音）"><time>45:46</time></a></div></header>
<div>
<h4 id="s2746-title">返回给写者的是角色与版本</h4>
<p>看第 2 步旁边手写的 P + S + V#，以及右边新写的 lease。知道哪台最靠近自己，与知道哪一台有权排序，是两个不同的答案。</p>
</div>
</div>
</div>
</section>

图里的路径先到一个 secondary，再经过其他副本。一个副本收到一部分数据，就可以开始向后转发，不必等整条记录全部到齐。这样，客户端的整个出口带宽都能用于向前推进这一份数据，而不是在多个发送目标之间分摊。

这里的数据流顺序由网络位置决定，不要求 primary 必须是第一站。所有副本收到数据，并不等于文件已经被修改。此时数据先放在临时缓冲里，等待后续的修改命令。

<section class="lecture-slide rag-ppt" id="s2810" aria-labelledby="s2810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2810-original" title="投图与板书 46:50 · 粗线先穿过 Secondary A"><img src="assets/screen/mit-6824-03-t2810.webp" width="1644" height="922" alt="投图与板书 46:50：推送路径从客户端经 A、主副本到 B。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a></div></header>
<div>
<h4 id="s2810-title">粗线先穿过 Secondary A</h4>
<p>第一段粗线被圈起。沿手绘弯箭头向下，从 A 到 Primary 再到 B。这里把数据通过链条送齐，不代表各台可以自行把内容接到当前末尾。</p>
</div>
</div>
</div>
</section>

这一区分很重要：先把昂贵的大块数据传过去，再用小消息决定操作的顺序和位置。

<span class="lecture-point" id="t2808" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2808" title="从 46:48 打开原片（新标签页，原站可能有声音）">46:48</a>–48:27 primary 决定偏移，secondary 按同一位置写入

数据送达后，客户端向 primary 发送 append 请求。primary 检查版本号和 lease：如果版本不匹配，或租约已经失效，就不能接受这次修改。租约失效意味着现在可能已经有别的 primary 获得了授权。

检查通过后，primary 选择写入的偏移，把记录写到自己的 chunk 文件，再通知 secondary 把先前缓存的数据写到相同位置。课堂举的例子是偏移 125：primary 选择 125，secondary 也必须在 125 写，而不是自行选择各自的文件末尾。

<section class="lecture-slide rag-ppt" id="s2902" aria-labelledby="s2902-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2902-original" title="投图与板书 48:22 · offset 下方写的是 125"><img src="assets/screen/mit-6824-03-t2902.webp" width="1644" height="922" alt="投图与板书 48:22：主副本决定偏移 125，两个从副本收到统一决定。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2902" title="从 48:22 打开原片（新标签页，原站可能有声音）" aria-label="从 48:22 打开原片（新标签页，原站可能有声音）"><time>48:22</time></a></div></header>
<div>
<h4 id="s2902-title">offset 下方写的是 125</h4>
<p>左侧 append、V#、lease 接到 offset；最后补上 125。中间 Primary 才是决定位置的人，靠右的 5、6 是向两台 secondary 发修改请求和等回报。</p>
</div>
</div>
</div>
</section>

如果 primary 和所有参与的 secondary 都成功完成写入，primary 就可以回复客户端：追加成功。

这个步骤让多个并发客户端不必自行争抢“文件末尾”。决定顺序和追加位置的责任集中在 primary；secondary 跟随它的决定执行。

> **编者校注：** 论文还用 primary 分配的 serial number 对同一租约内的修改排序；它与 chunk version 是两个不同层次。记录放不下时的 padding 与下一 chunk 重试规则没有在本段展开，见[课程资料 §2](#/c/mit-6.824-2021/lec/lec03?v=materials)。

<span class="lecture-point" id="t2907" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2907" title="从 48:27 打开原片（新标签页，原站可能有声音）">48:27</a>–50:20 一个 secondary 失败，为什么会留下重复记录

写入不一定全都成功。例如 primary 已经写盘，但联系不上某个 secondary：可能对方崩溃，也可能网络暂时不通。只要所需的 secondary 没有完成，primary 就给客户端报错，不能把这次操作说成成功。

<section class="lecture-slide rag-ppt" id="s2957" aria-labelledby="s2957-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2957-original" title="投图与板书 49:17 · 左边写 OK，右边写 error"><img src="assets/screen/mit-6824-03-t2957.webp" width="1644" height="922" alt="投图与板书 49:17：回执路径旁标记任一从副本不回答就报错。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=2957" title="从 49:17 打开原片（新标签页，原站可能有声音）" aria-label="从 49:17 打开原片（新标签页，原站可能有声音）"><time>49:17</time></a></div></header>
<div>
<h4 id="s2957-title">左边写 OK，右边写 error</h4>
<p>右侧批注是 error, if one S didn’t respond。超时表示这次缺少确认，不说明那台一定没有执行；左侧 OK 不能仅凭 primary 已落盘就发。</p>
</div>
</div>
</div>
</section>

客户端库通常会重试同一次 append，希望下一次通信能够成功。这就带来了至少一次的语义。

**问：重试时 primary 会选择同一个偏移吗？** 回答是否定的：它可以选择新的追加位置。设第一次在偏移 125 写入记录 `x`，primary 和 S1 成功，S2 没写到；第二次重试时，`x` 被追加到后面，这次三份副本都成功。

<section class="lecture-slide rag-ppt" id="s3007" aria-labelledby="s3007-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3007-original" title="投图与板书 50:07 · 第一行 x 只有两份"><img src="assets/screen/mit-6824-03-t3007.webp" width="1644" height="922" alt="投图与板书 50:07：三列 P、S1、S2 中前两列有 x，后一列为空。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3007" title="从 50:07 打开原片（新标签页，原站可能有声音）" aria-label="从 50:07 打开原片（新标签页，原站可能有声音）"><time>50:07</time></a></div></header>
<div>
<h4 id="s3007-title">第一行 x 只有两份</h4>
<p>先横着看左上 125 所在的窄格，P 和 S1 里面都有 x，S2 同一格还空着。先停在这里，猜下一次追加会让谁决定偏移。</p>
</div>
</div>
</div>
</section>

结果是，primary 和 S1 可能各有两份 `x`，S2 只有后面那份。成功的重试让记录完整地存在于各副本上，却不会自动回滚或抹去第一次留下的副本局部效果。因此记录可以重复，副本也不必逐字节相同。

<section class="lecture-slide rag-ppt" id="s3021" aria-labelledby="s3021-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3021-original" title="投图与板书 50:21 · 重试只让下一排对齐"><img src="assets/screen/mit-6824-03-t3021.webp" width="1644" height="922" alt="投图与板书 50:21：P 和 S1 各有两条，S2 只有重试的一条。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3021" title="从 50:21 打开原片（新标签页，原站可能有声音）" aria-label="从 50:21 打开原片（新标签页，原站可能有声音）"><time>50:21</time></a></div></header>
<div>
<h4 id="s3021-title">重试只让下一排对齐</h4>
<p>与上一帧相比，左上三列底部现在各有一个 x，旧横格却仍只有两个。右下标着 at-least-once。这五个 x 是三个副本上同一条逻辑记录留下的五份内容。</p>
</div>
</div>
</div>
</section>

## 允许重复以后，应用要做什么？

<span class="lecture-point" id="t3020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）">50:20</a>–51:29 这种行为为什么不像普通文件系统

讲师问，大家在笔记本上的普通文件系统里，会期待这种行为吗？如果编译器输出可执行文件，其中一些字节块被重复追加，程序可能根本无法运行；如果写一封邮件，正文却重复出现两遍，也会非常奇怪。

所以，这不是一个可以无条件替代普通文件接口的语义。它把一部分处理异常的责任暴露给使用者。要判断这个选择是否合理，就必须继续问：应用到底怎样写入、怎样读取，能否识别和过滤这些额外内容？

讲师于是把问题抛回课堂：为什么 GFS 的应用可能接受这种做法？它到底靠什么避免错误计算？

<span class="lecture-point" id="t3089" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3089" title="从 51:29 打开原片（新标签页，原站可能有声音）">51:29</a>–53:24 问答：词频统计不会把一条记录数两遍吗

一位同学提出非常具体的疑问：假如做 word count，某个单词只出现一次，应该产生一条 `a,1`；故障重试后却留下两条 `a,1`，最后统计不就多了一次吗？

讲师同意：如果什么也不做，结果确实会错。另一位同学提到论文中的 checksum 和唯一 ID，并指出 append 返回实际写入偏移。

讲师把重点放在应用的记录层：写入时给逻辑记录附上 ID，读取时识别同一个 ID，不把第二份重复记录再交给计算逻辑。记录里还可以放校验信息，用来识别字节损坏或不完整的记录。这样，重复的底层写入不必变成重复的应用效果。

这也解释了为什么仅仅“把 MapReduce 跑在 GFS 上”并不会神奇地消除重复：使用方式必须与存储语义配合。记录 ID 是识别逻辑身份，checksum 是检查内容完整性，两者用途不同。

> **编者校注：** 课堂将这些功能统称为库层处理；论文 §2.7.2 更精确地说，共享 record I/O 库提供记录验证等功能，**不包含通用的重复删除**。需要去重的应用应按自身语义使用唯一 ID。不能把 checksum 当作去重键，也不能宣称 GFS 自己提供了恰好一次 append。

<span class="lecture-point" id="t3204" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3204" title="从 53:24 打开原片（新标签页，原站可能有声音）">53:24</a>–54:02 问答：为什么不只补写失败的那个副本

**问：与其把操作重新写到每个副本，为什么不记住哪个副本失败，只等它恢复并把那一份补齐？**

讲师回答，确实存在多种不同设计，可以继续讨论。GFS 采用当前方式的一个理由是：若只是暂时性的网络故障，重试后就可能成功，写入继续推进，不必立即对副本组进行一次重新配置。

这段回答并没有证明其他方法不可行，也没有给出持续故障时的完整配置变更算法。它指出的是简单重试对短暂失败的处理能力，以及为更强保证付出额外协议成本的可能性。

<span class="lecture-point" id="t3242" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3242" title="从 54:02 打开原片（新标签页，原站可能有声音）">54:02</a>–55:19 问答：这些机器是可信的吗

**问：这里所有服务器都是可信的，对吗？** 讲师明确回答是。master、chunkserver、客户端以及 Google 自己的软件，都处于这个内部系统的信任范围内。这里讨论的是服务器故障、网络中断等问题，不是有恶意的参与者故意伪造协议消息。

讲师也感叹，Google 愿意发表论文详细介绍只在内部使用的系统，让外界能够了解并研究这些设计，是很有价值的事情。

最后把讨论拉回一致性：现在已经知道读与写的基本路径，也看到了异常行为，接下来要问的是，append 之后读者到底会观察到什么。

> **编者校注：** 课堂顺带以“不是普通 Linux 权限系统”作对比，但不能推断 GFS 完全没有权限机制。论文 §2.3、§6.2.2 提到访问控制元数据，§7 说明已有初步权限和配额支持。可信故障模型与是否存在访问控制是两件事。

## 两个相等的版本也可能都过时吗？

<span class="lecture-point" id="t3319" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3319" title="从 55:19 打开原片（新标签页，原站可能有声音）">55:19</a>–56:36 分组讨论返回后：版本检查为何还会读旧数据

讲师安排约五分钟的小组讨论，让大家讨论课前一致性问题，然后回到全班继续。

> **录像边界：** 所获字幕在约 55:34 的安排之后，于 55:44 左右已回到全班，没有五分钟分组讨论的记录。本页不插入虚构时间，也不编造各组内容。

回来后，一位同学要求回到写路径的图，并提问：既然 master 把版本号返回给客户端，而 chunkserver 也保存版本号，为什么还可能读取陈旧数据？两边直接比较，不匹配时拒绝不就行了吗？

讲师准备重新画一个场景，说明问题不是比较操作本身错了，而是参与比较的双方都可能持有旧信息。

<span class="lecture-point" id="t3396" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3396" title="从 56:36 打开原片（新标签页，原站可能有声音）">56:36</a>–58:50 两个旧版本可以彼此相等

设一个 chunk 有 primary、S1、S2 三个副本。客户端 C 之前从 master 得到版本 10 的位置清单，并缓存了下来。

后来 S2 崩溃，或者看起来与 master 及其他副本断开。系统进入新的授权时期，仍然可用的副本升级到版本 11。另一个客户端向新的副本组写入了新内容，并得到了成功回复。

<section class="lecture-slide rag-ppt" id="s3469" aria-labelledby="s3469-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3469-original" title="课堂板书 57:49 · 波浪线在 S1 与 S2 之间"><img src="assets/screen/mit-6824-03-t3469.webp" width="1438" height="921" alt="课堂板书 57:49：版本十被缓存，S2 与主副本和 S1 隔开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3469" title="从 57:49 打开原片（新标签页，原站可能有声音）" aria-label="从 57:49 打开原片（新标签页，原站可能有声音）"><time>57:49</time></a></div></header>
<div>
<h4 id="s3469-title">波浪线在 S1 与 S2 之间</h4>
<p>左边 C 缓存 V10，右侧列出主副本与 S1、S2。竖着的波浪线把 S2 隔在外面，不表示左边那位读者也无法接近 S2。</p>
</div>
</div>
</div>
</section>

但是，S2 对 master 不可达，不表示它对所有客户端都不可达。C 仍可能连上 S2；C 缓存的是版本 10，S2 保留的也正是版本 10。两者比较完全一致，却都落后于已经发生的新写入。于是，在写已经完成之后，C 仍能读到陈旧值。

<section class="lecture-slide rag-ppt" id="s3501" aria-labelledby="s3501-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3501-original" title="课堂板书 58:21 · 底部的请求越过分区线"><img src="assets/screen/mit-6824-03-t3501.webp" width="1438" height="921" alt="课堂板书 58:21：P 与 S1 为十一，旧客户和 S2 为十。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3501" title="从 58:21 打开原片（新标签页，原站可能有声音）" aria-label="从 58:21 打开原片（新标签页，原站可能有声音）"><time>58:21</time></a></div></header>
<div>
<h4 id="s3501-title">底部的请求越过分区线</h4>
<p>看顶端，新组两列各写 11，S2 仍标 10。底部长箭头从 C 到 S2，回程旁也写 10。图中旧数字既出现在版本标识又用作回读示意，重点是两边都旧。</p>
</div>
</div>
</div>
</section>

**问：为什么版本 11 不主动传回 C？** 因为这个协议没有让所有缓存客户端都收到立即失效通知；C 可以继续使用缓存一段时间。

> **编者校注：** 课堂示意一度同时用 10、11 表示版本和数据值，并在口头指代中混淆 S1、S2。这里把“副本版本”与“文件内容”分开，保留核心反例：新组是 P/S1，S2 留在旧组；客户端与旧副本的相等，不是对当前性的证明。

<span class="lecture-point" id="t3530" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3530" title="从 58:50 打开原片（新标签页，原站可能有声音）">58:50</a>–61:04 问答：版本、操作序号与副本组不是同一回事

**问：版本是在向 S2 推送失败时递增的吗？** 讲师澄清，master 管理的版本号在建立新的 primary 授权时期时变化，不是每次写入都变化。论文里另有 serial number，用来给写操作排序，那不是这里的 version number。

**问：primary 怎么知道必须等哪些 secondary 完成才能宣布成功？** 是 master 告诉它这轮需要更新哪些 secondary。

**追问：如果发 lease 时某个 secondary 已经停机，是把它算作失败，还是只更新在线的服务器，让掉队者保留旧版本？**

讲师明确说，论文对故障恢复和重新配置的具体过程讲得不够详细。他给出的理解是：通过心跳发现故障，旧 primary 的 lease 到期以后，建立新的 primary 与 secondary 组合；如果暂时没有额外副本，可能先以较少成员组成新组。接着有同学追问旧 lease 还没到期的情况，讨论转向下一段的网络分区。

讲师强调，大家现在做的正是阅读这类论文应做的事：逐一构造问题场景，问各种失败会不会导致不一致。

> **编者校注：** “等待到期、重新组队”的口述含讲师推测，不是论文提供的完整成员变更协议。论文明确 master 与 chunkserver 交换心跳；字幕此处把主语识别为 primary，不据此新增一个 primary 负责全局故障检测的机制。

<span class="lecture-point" id="t3664" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3664" title="从 61:04 打开原片（新标签页，原站可能有声音）">61:04</a>–63:43 网络分区：不能仅凭心跳超时换主

设 S2 是某个 chunk 的 primary，master 与 S2 之间断开了。master 发心跳，却收不到回复。

<section class="lecture-slide rag-ppt" id="s3706" aria-labelledby="s3706-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3706-original" title="课堂板书 61:46 · 先单独看 S2 还能和谁通信"><img src="assets/screen/mit-6824-03-t3706.webp" width="1438" height="921" alt="课堂板书 61:46：M 与两台服务器分列，右边的旧主仍有通信箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3706" title="从 61:46 打开原片（新标签页，原站可能有声音）" aria-label="从 61:46 打开原片（新标签页，原站可能有声音）"><time>61:46</time></a></div></header>
<div>
<h4 id="s3706-title">先单独看 S2 还能和谁通信</h4>
<p>中间一列是 M，右边 S2 已标成 P1。从它向右还有一支箭头，左边的 S1 此时并没有 P2 的标记。“M 收不到心跳回答”与“S2 不再为别人服务”不是同一个事实。</p>
</div>
</div>
</div>
</section>

**问：什么时候可以指定一个新 primary？** 同学回答，等 S2 的 lease 结束。讲师确认：不能只是收不到心跳，就立即让 S1 接管。

如果旧 lease 还有效，S2 可能仍然运行，也仍能服务一部分客户端；与此同时，另一部分客户端从 master 得到 S1 这个新 primary。这样，同一个 chunk 有两名独立决定写入顺序的领导者。问题不只是客户端不知道找谁，更严重的是它们可以产生不同的追加顺序，甚至相互覆盖或丢失数据。

<section class="lecture-slide rag-ppt" id="s3770" aria-labelledby="s3770-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3770-original" title="课堂板书 62:50 · 如果 S1 也以为自己是 primary"><img src="assets/screen/mit-6824-03-t3770.webp" width="1438" height="921" alt="课堂板书 62:50：左右两台各自作为 primary 接收消息的反例。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3770" title="从 62:50 打开原片（新标签页，原站可能有声音）" aria-label="从 62:50 打开原片（新标签页，原站可能有声音）"><time>62:50</time></a></div></header>
<div>
<h4 id="s3770-title">如果 S1 也以为自己是 primary</h4>
<p>M 的两个箭头在波浪处中断，回程打叉。右列 S2 = P1 旁的往返还在，左列却出现 S1 = P2 和新的入站箭头。这张图特意画出不能放行的重叠。</p>
</div>
</div>
</div>
</section>

这种情况叫 split brain。GFS 用租约避免它：master 在确定旧 lease 已经结束前，不把同一 chunk 的授权交给另一个 primary；旧 primary 即使还活着、还能连上客户端，也必须在自己的 lease 结束后拒绝新的修改。

所以，超时是“怀疑对方失联”，租约到期才是“旧授权已结束”的依据。两者不能混为一谈。

> **编者校注：** 这里的“双主”是同一 chunk 的两个 primary，不是说整个 GFS 必须只有一台 chunkserver 能写。租约安全还依赖正确处理时间与到期边界；课堂没有给出时钟误差和处理中请求的完整实现证明。

<span class="lecture-point" id="t3823" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3823" title="从 63:43 打开原片（新标签页，原站可能有声音）">63:43</a>–66:17 怎样获得更强保证

结束之前，讲师回到小组讨论中出现的问题：怎样比 GFS 做得更强？由于开头遇到技术问题，剩余时间有限，只指出一个核心方向。

现在的设计允许 primary 先写入，接着有的 secondary 成功、有的失败，而客户端已经能读到这些局部效果。若想获得更强语义，就不应让这类不完整的修改逐步暴露给应用。直觉上，我们希望从应用的角度，所有必要副本共同确认一次修改，或者不要把它当作已经完成的修改呈现出来。

有多种协议可以改善这些问题，后面的实验会让大家实现具备更强性质的系统。Google 也有针对其他应用领域的存储，例如稍后会读到的 Spanner，提供更强的一致性和事务支持。GFS 则明显围绕 MapReduce 一类批量数据处理需求进行了取舍。

<section class="lecture-slide rag-ppt" id="s3949" aria-labelledby="s3949-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3949-original" title="课堂板书 65:49 · 最后一句的重点是 or none"><img src="assets/screen/mit-6824-03-t3949.webp" width="1438" height="921" alt="课堂板书 65:49：更新所有主从副本或不暴露修改，下方提到 Spanner。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=6ETFk1-53qU&amp;t=3949" title="从 65:49 打开原片（新标签页，原站可能有声音）" aria-label="从 65:49 打开原片（新标签页，原站可能有声音）"><time>65:49</time></a></div></header>
<div>
<h4 id="s3949-title">最后一句的重点是 or none</h4>
<p>中间那行在 or 下划了线，强调对外不能让读者随意看到部分修改。底部另列 Google 的 Spanner；这不是在说 GFS 自己采用了 Spanner 的事务方案。</p>
</div>
</div>
</div>
</section>

本讲的目的，是让大家开始用这些故障场景思考一致性；同样的问题会在整个学期反复出现。讲师为稍微超时道歉，感谢大家留下，并表示有问题可以继续问、需要去下一堂课的同学可以离开。上传录像到此结束，没有额外课后问答。

> **版本与技术边界：** 课堂所说当年的 Lab 2/3 分别是 Raft 与复制 KV，不能直接套成本路线 2026 实验编号。“全部或没有”是对外可见效果的目标，不表示分布式机器能在同一物理瞬间同时写盘，也不是说 Raft 必须等待所有节点才提交。GFS 的异常也不能用一句“已有 primary，所以已经强一致”消除。

## 引用与校订说明

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 3: GFS*，视频 ID `6ETFk1-53qU`。视频入口见本讲页头及[公共资料](#/c/mit-6.824-2021)。逐视频元数据核实标题、频道、3977 秒时长、2021-02-23 上传日期和 CC Attribution 标签；具体 CC 版本未明确。
- 原始自动字幕：`sources/p3-lec03/video.en-orig.json3`、`video.en.json3`。1860 条，00:00:00.080–01:06:18.880；已按课堂顺序对读字幕与原片，未回听音轨。标题时间按话题分段，并非逐句同步翻译；末段按视频整数时长结束，原字幕尾部 1.880 秒不截改。
- 校订对照 2021 课表所链接的 [l-gfs.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-gfs.txt)、[GFS 论文](http://nil.csail.mit.edu/6.824/2021/papers/gfs.pdf) 与 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/gfs-faq.txt)。讲义首行仍为 `6.824 2020 Lecture 3: GFS`，保留快照事实；未把讲义中未讲到的长故障清单补成 2021 课堂。
- 自动识别常把 GFS、chunk、shard、lease、append、primary、stable storage 写成其他普通词，按上下文与书面来源规范化。不可靠的人名不补写；关键概念与论文不一致处明确列校注。投图中 MapReduce 运行曲线据 Jeffrey Dean、Sanjay Ghemawat 的 MapReduce 论文；GFS 架构与修改流程图据 Sanjay Ghemawat、Howard Gobioff、Shun-Tak Leung 的 GFS 论文 Figure 1、2。


- 画面取自 MIT 6.824: Distributed Systems 频道发布的 [Spring 2021 本讲原片](https://www.youtube.com/watch?v=6ETFk1-53qU)。选取 34 幅，按内容裁去工具栏、遮去无关角标和人物小窗。每幅标出的秒数可直达原片采样点，不表示开始书写或换页时间。图旁说明是编者读图，非课堂引语；画面与课程原作归相应权利人，不推定视频 CC 的具体版本。未核音。
