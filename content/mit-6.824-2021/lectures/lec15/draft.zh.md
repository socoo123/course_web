---
source: MIT 6.824 Spring 2021 L15，Frans Kaashoek；07xsfL5E8Ck 与 XwU4jKhBxws 两条英文原语言自动字幕
video: 第一录像 Lecture 15: Optimistic Concurrency Control (FaRM) · 94:37 · 上传 2021-04-27；第二录像 Lecture 15 continued: Optimistic Concurrency Control (FaRM) pt. 2 · 27:57 · 上传 2021-04-30；频道均为 MIT 6.824: Distributed Systems
license: 两条视频分别查询均为 Creative Commons Attribution license (reuse allowed)，具体版本未给出；自主中文逐段整理译述。
status: 两条全部 2459／711 条字幕按序文本阅读，分别整理为 33／12 段，独立从零计时；据两片独立画面校订 OID、时序与故障示意，未核音。原始末条分别超出整数片长 2120／1640 ms，原件未裁剪。字幕区间并集分别有 156／48 处空隙，共 301.245／93.038 秒，不是静音证明；第二录像开头 4.319 秒无字幕。现场未决追问保留并另列论文校注。
---

# L15 中文译稿：FaRM 与乐观并发控制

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

**两条录像，各从 00:00 开始。** [正片](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t0000)先画机房、网卡和提交协议；[续讲](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0000)从同一张 Figure 4 重画，转到条件写和故障。读图时先分清印刷的时序底图与现场手写批注，图旁中文为编者说明。

## 第一录像：FaRM（独立时间轴 00:00–94:37）

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 目标是单数据中心内的高性能事务

讲师向不同时区的同学问好。今天读的是 2015 年 FaRM 研究论文，目标是探索能大幅提高事务性能的新技术。开场给出一个醒目的数字：90 台机器执行 TATP 基准，每秒约 1.4 亿次事务。

讲师请大家回忆 Spanner 的性能：单次事务可能需要 10–100 毫秒。FaRM 的数字看上去完全不同，但两者面向不同环境。Spanner 要同步复制到地理上相距很远的地点，支持一个数据中心失效后仍能运行的应用；FaRM 把机器放在同一个数据中心，面向需要比传统数据库更高吞吐的内存事务。

它仍然要提供严格可串行化，与上一讲的外部一致性在事务语义层面相对应。降低延迟并不是靠取消事务保证。

<section class="lecture-slide rag-ppt" id="s0165" aria-labelledby="s0165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0165-original" title="课堂板书 02:45 · 先给 140M/s 补上分母"><img src="assets/screen/mit-6824-15-t0165.webp" width="1703" height="956" alt="课堂板书 02:45：FaRM 2015 的高性能事务目标，右上标出 TATP 和 90 台机器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=165" title="从 02:45 打开原片（新标签页，原站可能有声音）" aria-label="从 02:45 打开原片（新标签页，原站可能有声音）"><time>02:45</time></a></div></header>
<div>
<h4 id="s0165-title">先给 140M/s 补上分母</h4>
<p>右上能辨出 140M、TATP 和 90 machines，速率末尾被会议角标挡去一部分。中间另写 One data center：这是单机房的集群吞吐，不能和另一系统的一次提交延迟直接比。</p>
</div>
</div>
</div>
</section>

> **性能校注：** 课堂把 Spanner 的延迟取倒数说成每秒 10–100 次，这仅适用于一条串行请求流，不能作为 Spanner 集群吞吐量。FaRM 的 1.4 亿也不是全部为跨机多对象写事务；基准组成见课程资料 §7。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–07:00 从分片到硬件，再到 OCC

第一项提速手段是分片：不同事务访问不同分片时，可以让很多机器并行工作。接下来 FaRM 去掉正常事务路径上的磁盘持久化，使用 non-volatile DRAM；然后用 kernel bypass 降低操作系统网络栈开销，用 RDMA 直接访问远端内存。

讲师把它与复制实验中的持久化联系起来：若每笔事务都等待稳定存储，存储延迟会成为瓶颈。这里要把写 SSD／磁盘移出正常提交的关键路径。课堂此处的时间单位口头较混乱，不据其建立精确设备延迟表。

这些硬件能力推动了并发控制选择。此前常见的悲观方案先取得锁，再执行操作；FaRM 希望读不加锁，先读、先计算，到提交时检查读取依据是否仍有效，失败则中止重试。这就是 OCC。研究原型的目的，是探索这些机制组合后能达到什么性能。

<section class="lecture-slide rag-ppt" id="s0405" aria-labelledby="s0405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0405-original" title="课堂板书 06:45 · 把硬件项和并发控制分开"><img src="assets/screen/mit-6824-15-t0405.webp" width="1703" height="956" alt="课堂板书 06:45：第一板列出分片、非易失内存、网络技术和乐观并发控制。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=405" title="从 06:45 打开原片（新标签页，原站可能有声音）" aria-label="从 06:45 打开原片（新标签页，原站可能有声音）"><time>06:45</time></a></div></header>
<div>
<h4 id="s0405-title">把硬件项和并发控制分开</h4>
<p>Shard、NV DRAM、kernel bypass 与 RDMA 之下另有 OCC。右侧 strict serializability 是仍要交付的语义，不是又一个提高网卡速度的办法。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–10:00 region、内存容量与主备

讲师强调 FaRM 来自 Microsoft Research，是这篇论文所描述的研究系统；随后画出由高速数据中心网络连接的 90 台机器。

分片单位叫 region，大小为 2 GB。region 位于 DRAM，整个数据库必须装进集群总内存；容量不够就要增加机器，不能默认有一个透明磁盘后备层。

为防止单机崩溃丢掉内存，每个 region 有 primary 和 backup。不同 region 的主备可以交错放在机器上：某机器是 region 1 的主副本，同时可以是 region 2 的备副本。机器是物理节点，primary／backup 是针对某个 region 的角色。

<span class="lecture-point" id="t0600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=600" title="从 10:00 打开原片（新标签页，原站可能有声音）">10:00</a>–13:00 配置管理与全机房掉电

<section class="lecture-slide rag-ppt" id="s0615" aria-labelledby="s0615-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0615-original" title="课堂板书 10:15 · 两台机器各自都当主，也都当备"><img src="assets/screen/mit-6824-15-t0615.webp" width="1703" height="956" alt="课堂板书 10:15：DRAM 中每个 region 为 2 GB，两个 region 的主备交叉放置。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=615" title="从 10:15 打开原片（新标签页，原站可能有声音）" aria-label="从 10:15 打开原片（新标签页，原站可能有声音）"><time>10:15</time></a></div></header>
<div>
<h4 id="s0615-title">两台机器各自都当主，也都当备</h4>
<p>横线把机器连起来，前两个框分别写 P1、B2 和 B1、P2。按下标追踪才是一片的两份数据；同一个机器框内是两项不同职责。</p>
</div>
</div>
</div>
</section>

configuration manager（CM）与 ZooKeeper 管理 region 到主备机器的映射。单机内核崩溃或设备故障时，可以依靠另一份复制数据恢复。

但这没有解决相关故障：如果整个数据中心同时断电，所有普通 DRAM 都会丢失。FaRM 使用电池／UPS，在主电源失效后短时间维持机器运行，把 region、事务状态和日志等内存内容写入 SSD。电源恢复后，再从 SSD 载入。

<section class="lecture-slide rag-ppt" id="s0765" aria-labelledby="s0765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0765-original" title="课堂板书 12:45 · 图上同时加了映射和掉电保护"><img src="assets/screen/mit-6824-15-t0765.webp" width="1703" height="956" alt="课堂板书 12:45：主备部署旁加入配置服务、供电和磁盘符号。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=765" title="从 12:45 打开原片（新标签页，原站可能有声音）" aria-label="从 12:45 打开原片（新标签页，原站可能有声音）"><time>12:45</time></a></div></header>
<div>
<h4 id="s0765-title">图上同时加了映射和掉电保护</h4>
<p>左下 ZK、CM 对应 region 到主备的映射。再看每个机框右侧的电源符号和下方的小盘：复制处理单机损失，这套供电与保存机制处理同时掉电。</p>
</div>
</div>
</div>
</section>

所以“非易失 DRAM”是硬件和软件协作形成的持久性契约，并不是 DRAM 芯片忽然变成无需供电的介质。这里的 SSD 主要用于掉电保存，而不是每次事务都写一次。

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=780" title="从 13:00 打开原片（新标签页，原站可能有声音）">13:00</a>–16:00 对象头和简化事务接口

region 可以想作一段字节数组，其中存放对象。对象有 OID 和一个 64 位头：高位是锁标志，其余位是版本号。

应用创建事务，用 OID 读对象，在本地修改字段，登记写入，最后请求提交。提交可能失败，应用通常重试整个事务。课堂先用“给一个对象字段加一”说明接口，随即说明实际事务可以跨多个对象、多个 region。

<section class="lecture-slide rag-ppt" id="s0945" aria-labelledby="s0945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0945-original" title="课堂板书 15:45 · 一笔加一事务的边界"><img src="assets/screen/mit-6824-15-t0945.webp" width="1703" height="956" alt="课堂板书 15:45：API 板书展示根据 OID 读对象、给字段加一并写回。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=945" title="从 15:45 打开原片（新标签页，原站可能有声音）" aria-label="从 15:45 打开原片（新标签页，原站可能有声音）"><time>15:45</time></a></div></header>
<div>
<h4 id="s0945-title">一笔加一事务的边界</h4>
<p>从 txbegin 到 txcommit，中间先读 oid，在本地给字段加一，再登记 Write。最后一行才请求提交；不能在加法算完时就把成功交给调用者。</p>
</div>
</div>
</div>
</section>

跨 region 的更新需要某种类似两阶段提交的协调过程；后面要解释如何把它和 RDMA、复制一起实现。

> **接口边界：** 这些是历史 FaRM 的概念接口，不是本路线固定的 2026 Go 实验 API。

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–19:00 问答：OID 是地址还是偏移

**问：OID 里的地址是某台机器上的绝对地址吗？**

原图先写 `addr`，讲师随后把这一项改成 `offset`。更准确说是 region 编号加 region 内偏移。region 可以移动或重新复制，实际承载机器及映射地址可能变化。

<section class="lecture-slide rag-ppt" id="s1035" aria-labelledby="s1035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1035-original" title="课堂板书 17:15 · 绿色的 offset 取代了原先的 addr"><img src="assets/screen/mit-6824-15-t1035.webp" width="1703" height="956" alt="课堂板书 17:15：Setup 页更正 OID 的区域内偏移，并画出锁位和版本号。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1035" title="从 17:15 打开原片（新标签页，原站可能有声音）" aria-label="从 17:15 打开原片（新标签页，原站可能有声音）"><time>17:15</time></a></div></header>
<div>
<h4 id="s1035-title">绿色的 offset 取代了原先的 addr</h4>
<p>右下从 object 指向 OID，尖括号里是 region 编号与偏移。再往下的 L 和 V# 是对象头里的锁与版本，别把对象标识和并发控制信息并成一个数。</p>
</div>
</div>
</div>
</section>

**问：为什么选择全局地址空间，是否与把数据全放在 DRAM 有关？**

讲师先从内存数据库的背景解释：DRAM 成本下降，使大数据集常驻内存成为可探索的路线。追问之后又区分了两层：每台机器仍有自己的进程地址空间；全局对象名字使应用能指向远端对象，并不表示所有机器的本地虚拟地址天然一致。

接下来把重点从存储瓶颈转到 CPU 和网络开销。

<span class="lecture-point" id="t1140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）">19:00</a>–23:00 kernel bypass：把队列交给用户进程

传统网络路径中，应用通过系统调用进入操作系统，操作系统经过网络栈和设备驱动操作 NIC。收到包时，NIC 中断内核，内核再通知应用；复制、调度、系统调用和中断都消耗 CPU。

<section class="lecture-slide rag-ppt" id="s1245" aria-labelledby="s1245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1245-original" title="课堂板书 20:45 · 先看普通路径隔了哪些层"><img src="assets/screen/mit-6824-15-t1245.webp" width="1703" height="956" alt="课堂板书 20:45：Kernel-bypass 页起笔画出应用、驱动、操作系统与网卡。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1245" title="从 20:45 打开原片（新标签页，原站可能有声音）" aria-label="从 20:45 打开原片（新标签页，原站可能有声音）"><time>20:45</time></a></div></header>
<div>
<h4 id="s1245-title">先看普通路径隔了哪些层</h4>
<p>上层 FaRM 与底部 NIC 之间隔着 OS，驱动也画在操作系统的框里。此时还没有一条能让应用直接检查的队列。</p>
</div>
</div>
</div>
</section>

kernel bypass 让操作系统先配置访问权限，把网卡的发送／接收队列映射给用户进程。之后应用直接向队列投递操作、读取完成结果，不必每次都经过内核。

FaRM 还用轮询减少普通数据路径的中断开销：线程检查队列是否有新内容，在应用执行和轮询之间切换。代价是消耗 CPU 时间，而不是空闲时完全免费等待。讲师提到 DPDK 一类工具作为熟悉这种技术的入口。

<section class="lecture-slide rag-ppt" id="s1365" aria-labelledby="s1365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1365-original" title="课堂板书 22:45 · 两条窄队列从 NIC 伸向用户进程"><img src="assets/screen/mit-6824-15-t1365.webp" width="1703" height="956" alt="课堂板书 22:45：网卡队列向上延伸到用户空间，由应用轮询。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1365" title="从 22:45 打开原片（新标签页，原站可能有声音）" aria-label="从 22:45 打开原片（新标签页，原站可能有声音）"><time>22:45</time></a></div></header>
<div>
<h4 id="s1365-title">两条窄队列从 NIC 伸向用户进程</h4>
<p>沿右边两条长框往上看，poll 的箭头已经在 FaRM 一侧。省下的是每个请求都要穿过内核的工作，轮询本身仍花 CPU。</p>
</div>
</div>
</div>
</section>

> **范围校注：** “不用中断”是这里的普通数据路径概括。论文的高优先级租约管理线程反而使用中断，见课程资料 §4。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–27:00 RDMA：远端 NIC 执行内存访问

讲师画出两台机器及它们的网卡。发送方把 RDMA 请求交给本地 NIC，请求包含远端内存位置和操作。远端 NIC 识别请求，直接读取内存，把数据发回；远端应用线程不必接收消息、执行读取函数再回复。

这就是这里重点利用的 one-sided RDMA：操作不需要远端 CPU 在前台运行协议代码。发送方仍须发起操作并处理完成通知，网卡和内存系统也仍有工作，不能理解为“整个系统没有 CPU 成本”。

<section class="lecture-slide rag-ppt" id="s1600" aria-labelledby="s1600-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1600-original" title="课堂板书 26:40 · 跟着绿色折线读一次远端内存"><img src="assets/screen/mit-6824-15-t1600.webp" width="1703" height="956" alt="课堂板书 26:40：两端网卡之间的单边远程内存读取，绿色路径标出数据返回。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1600" title="从 26:40 打开原片（新标签页，原站可能有声音）" aria-label="从 26:40 打开原片（新标签页，原站可能有声音）"><time>26:40</time></a></div></header>
<div>
<h4 id="s1600-title">跟着绿色折线读一次远端内存</h4>
<p>右下 read addr 对应的区域在右上被涂绿。绿色线从这格沿 NIC 向左返回，图上没有远端应用先运行一次读取函数再回复的步骤。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–29:00 问答：谁轮询，普通网卡能做吗

**问：客户端如何知道 NIC 队列里有新结果？**

答：线程读取队列中的状态或完成标志；NIC 放入结果并更新状态，应用下一次检查时便发现它。

**问：网卡是不是像普通网卡一样直接工作，是否还要系统配合？**

答：需要支持这些功能的 NIC。kernel bypass 通常要求多组队列，操作系统把某些队列交给指定应用使用，并设置相应 DMA 支持。队列数量有限，不是每个进程都自动拥有任意数量的专属队列。

<span class="lecture-point" id="t1740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）">29:00</a>–32:00 RDMA write 用来写日志，也能构造 RPC

RDMA 不仅能读，还能把字节写入指定远端内存位置。但 FaRM 的事务客户端不会直接用它覆写公开对象数据；重要目标是事务日志和消息队列。

每个发送方／接收方配对有自己的日志及消息队列，位于接收方内存。发送方知道自己日志的尾部位置，可以追加 LOCK、COMMIT 等记录。

另一种用法是构造快速 RPC：发送方把请求写进远端消息队列；接收方线程轮询、运行逻辑，再通过反向 RDMA write 返回结果。这仍需要远端软件参与，只是通信路径比传统 RPC 轻。

<section class="lecture-slide rag-ppt" id="s1905" aria-labelledby="s1905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1905-original" title="课堂板书 31:45 · 右边加出的红格不是公开对象"><img src="assets/screen/mit-6824-15-t1905.webp" width="1703" height="956" alt="课堂板书 31:45：网络图在对象区旁补画红色消息格与日志格。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1905" title="从 31:45 打开原片（新标签页，原站可能有声音）" aria-label="从 31:45 打开原片（新标签页，原站可能有声音）"><time>31:45</time></a></div></header>
<div>
<h4 id="s1905-title">右边加出的红格不是公开对象</h4>
<p>绿色斜线仍是对象所在的位置，红色两排分别表示消息与日志。写一格请求让接收方软件来取，便能在 RDMA 上做需要远端参与的交互。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）">32:00</a>–34:00 问答：权限、连接规模与内存布局

**问：怎样阻止客户端写到不允许访问的内存？**

讲师说在建立 RDMA 连接时，双方、操作系统与网卡完成设置及访问控制；不是收到一个任意地址就无条件允许写。

**追问：每对机器都建连接，加入新机器不会很贵吗？**

课堂指出，这种全互联设计的连接总量是平方级；若其他实现也用全互联 TCP，同样需要面对连接管理问题。这是架构比较，不是证明所有规模都没有代价。

另一个问题确认：对象 region、消息队列和日志都在内存中，只是用途和位置不同。讲师重新指向内存布局图区分这三类区域。

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）">34:00</a>–37:00 问答：硬件协调与 RDMA 完成确认

**问：网卡直接访问内存，是否需要 CPU／内存系统额外配合？**

答：需要相应的硬件接口和初始化设置。讲师用缓存行级访问说明网卡与内存系统的协作，但这里没有展开完整的原子性硬件规格。

同学再次确认 RDMA write 的含义：远端 NIC 把请求中的数据放到给定位置，不需要服务器应用先处理这个请求。

**问：那发送方如何知道写已经完成？**

答：接收端 NIC 可以发回硬件 ACK。后面的协议会利用这个区别：等网卡确认写入内存，与等应用处理日志，是不同的等待条件。

讲师用数微秒的访问延迟说明 RDMA 的吸引力；随后在链路下方写了 `5 μs`。不能把某个延迟的倒数当作多机器、多并发条件下的总吞吐。

<span class="lecture-point" id="t2220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）">37:00</a>–40:00 真正的研究问题：服务器少运行代码，事务怎么办

<section class="lecture-slide rag-ppt" id="s2235" aria-labelledby="s2235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2235-original" title="课堂板书 37:15 · 数字标在链路上，不能拿去替代吞吐"><img src="assets/screen/mit-6824-15-t2235.webp" width="1703" height="956" alt="课堂板书 37:15：读写路径合图，底部网络连接旁手记 5 微秒。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2235" title="从 37:15 打开原片（新标签页，原站可能有声音）" aria-label="从 37:15 打开原片（新标签页，原站可能有声音）"><time>37:15</time></a></div></header>
<div>
<h4 id="s2235-title">数字标在链路上，不能拿去替代吞吐</h4>
<p>两块 NIC 中间添了红色 5 μs。它是讲解通信延迟的量级；高并发时有许多在途操作，不能用它的倒数推算整个集群每秒能完成多少事务。</p>
</div>
</div>
</div>
</section>

前面主要是已有硬件技术。研究挑战在于：如何借助这些操作实现事务？过去的协议经常需要服务器检查锁、等待锁、验证状态或作出回复；RDMA 本身只提供较底层内存访问，不会自动替应用运行整套事务逻辑。

因此不能把传统事务代码里的每个 RPC 简单替换为一次裸内存读写。设计要决定哪些步骤必须让服务器执行，哪些步骤可以只依赖内存布局、版本和 NIC。

<section class="lecture-slide rag-ppt" id="s2385" aria-labelledby="s2385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2385-original" title="课堂板书 39:45 · 两阶段提交需要谁运行代码"><img src="assets/screen/mit-6824-15-t2385.webp" width="1703" height="956" alt="课堂板书 39:45：Challenge 页把事务协议和服务器参与放到一起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2385" title="从 39:45 打开原片（新标签页，原站可能有声音）" aria-label="从 39:45 打开原片（新标签页，原站可能有声音）"><time>39:45</time></a></div></header>
<div>
<h4 id="s2385-title">两阶段提交需要谁运行代码</h4>
<p>TXN 和 2PC 下方写着 server-side participation，箭头引到 run code on the server。对照刚才的绿线：裸内存操作不会自行判断是否应该同意。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–44:00 OCC 把检查推迟到提交

FaRM 的选择是先不锁读对象。读时同时带回对象版本，应用在本地计算并缓存写；提交时检查这些版本是否还有效。

若其他事务已经修改对象，版本变化就暴露冲突，当前事务中止，必要时等待一段时间再重试。若检查通过，才继续提交。

讲师用“先做、发现不该做再道歉”对照“先请求许可再做”的悲观策略。准确地说，这里的“先做”是事务内部计算，不是提前把未提交结果公布给别的事务。

<section class="lecture-slide rag-ppt" id="s2595" aria-labelledby="s2595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2595-original" title="课堂板书 43:15 · 先读版本，把检查移到后面"><img src="assets/screen/mit-6824-15-t2595.webp" width="1703" height="956" alt="课堂板书 43:15：乐观并发控制页以版本比较解释通过或撤销。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2595" title="从 43:15 打开原片（新标签页，原站可能有声音）" aria-label="从 43:15 打开原片（新标签页，原站可能有声音）"><time>43:15</time></a></div></header>
<div>
<h4 id="s2595-title">先读版本，把检查移到后面</h4>
<p>上半 read objs w.o. locking 下面补了 version#，下半把版本不同引到 aborted。这里的 same 指向 commit 只概括验证思路，下面还会加锁并为恢复写日志。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–48:00 从跨对象一致性问题进入 Figure 4

**问：版本号是每个对象独立的，如何防止先读一个对象、再读另一个对象时，中间有事务修改其中一部分？**

讲师转到 Figure 4，准备详细解释。图中 C 是 coordinator，实际由运行应用的机器承担；为便于讨论，可以把它想成独立客户端。三个 region 各有 primary 和 backup。

<section class="lecture-slide rag-ppt" id="s2750" aria-labelledby="s2750-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2750-original" title="论文图 4 · 课堂批注 45:50 · 先认七条横线，再看五个阶段"><img src="assets/screen/mit-6824-15-t2750.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 45:50：原论文时序图加绿色分组，列出 C 和三个 region 的主备行。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2750" title="从 45:50 打开原片（新标签页，原站可能有声音）" aria-label="从 45:50 打开原片（新标签页，原站可能有声音）"><time>45:50</time></a></div></header>
<div>
<h4 id="s2750-title">先认七条横线，再看五个阶段</h4>
<p>这是课堂贴入的论文 Figure 4。最上面 C 是协调者；三对 P、B 各属一个 region。时间从左往右，图中印好的 Serialization point、Decision、Report committed to app 本来就在三个位置。</p>
</div>
</div>
</div>
</section>

执行阶段读取三个对象，其中两个会修改，第三个只读。修改暂存在本地。提交阶段包括 LOCK、VALIDATE、COMMIT-BACKUP、COMMIT-PRIMARY 和后续 TRUNCATE；课堂重点放在前四步，截断用于清理日志。

<section class="lecture-slide rag-ppt" id="s2865" aria-labelledby="s2865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2865-original" title="论文图 4 · 课堂批注 47:45 · 执行期与提交期的分界"><img src="assets/screen/mit-6824-15-t2865.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 47:45：Figure 4 顶部添加事务、严格可串行化和阶段分界标记。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2865" title="从 47:45 打开原片（新标签页，原站可能有声音）" aria-label="从 47:45 打开原片（新标签页，原站可能有声音）"><time>47:45</time></a></div></header>
<div>
<h4 id="s2865-title">执行期与提交期的分界</h4>
<p>绿色标记落在 Execute phase 的末端。左侧先访问对象，右侧才出现 LOCK、VALIDATE、两类 COMMIT 和 TRUNCATE；右上绿色标题提醒目标仍是严格可串行化。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00 LOCK 记录携带旧版本和新值

事务发起提交后，先联系写集合所在的 primaries。Figure 4 的不同线型代表不同通信：读对象是 one-sided RDMA read；写日志是 RDMA write。

LOCK 记录放入对象标识、执行时读到的版本、新值。协调者把它追加到对应 primary 的日志；primary 的线程轮询日志，才会发现并处理请求。

写日志不等于已经锁住对象。这里之所以还要等 primary 回复，是因为锁的判断和获取需要服务器代码执行。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00 锁冲突时中止，而不是排队等待

<section class="lecture-slide rag-ppt" id="s3128" aria-labelledby="s3128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3128-original" title="论文图 4 · 课堂批注 52:08 · LOCK 先抵达的是日志"><img src="assets/screen/mit-6824-15-t3128.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 52:08：Figure 4 左边圈出版本，底部手绘主副本的 LOCK 日志。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3128" title="从 52:08 打开原片（新标签页，原站可能有声音）" aria-label="从 52:08 打开原片（新标签页，原站可能有声音）"><time>52:08</time></a></div></header>
<div>
<h4 id="s3128-title">LOCK 先抵达的是日志</h4>
<p>看底部展开的 primary 日志，第一格里有 lock、V#、OID、new value，下面再补 try lock。把请求放到格里和真正取得锁是两件事。</p>
</div>
</div>
</div>
</section>

primary 尝试在正确版本上设置锁位，成功后用消息回复协调者。如果对象已被别的事务锁住，便回复失败；协调者中止本事务，释放已经获得的相关锁。

讲师把原子指令口头称作 test-and-set，强调两个核不能同时声称获得同一把锁。

> **论文校注：** 实际 §4 使用 compare-and-swap，把“版本仍等于读到的版本且未锁”原子地变成“该版本已锁”。不能只检查锁位，而漏掉版本比较；否则旧计算会覆盖已提交的新值。

<section class="lecture-slide rag-ppt" id="s3225" aria-labelledby="s3225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3225-original" title="论文图 4 · 课堂批注 53:45 · 第一阶段等的是软件结果"><img src="assets/screen/mit-6824-15-t3225.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 53:45：Figure 4 追加对象头、锁位和 primary 的 OK 回复。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3225" title="从 53:45 打开原片（新标签页，原站可能有声音）" aria-label="从 53:45 打开原片（新标签页，原站可能有声音）"><time>53:45</time></a></div></header>
<div>
<h4 id="s3225-title">第一阶段等的是软件结果</h4>
<p>右上单独画了对象 O，头部 L 和 V# 并排，下面 D 是数据。再看 LOCK 返回线上的蓝色 OK：它必须在 primary 试过原子加锁以后才成立。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00 问答：ZooKeeper 不管理每个对象的锁

**问：这些锁通过 ZooKeeper 取得吗？**

答：不是。ZooKeeper／CM 管理配置，事务对象的锁是 primary 内存对象头里的位。

**问：primary 崩溃时，backup 有同样的锁吗？**

讲师说会启动重新配置和恢复协议，稍后再讲容错；未完成的事务可能中止，不能只看当前 primary 的一个内存位判断最终结果。

**问：为什么不等待锁释放？**

因为应用早已依据旧读值完成计算。另一事务正在修改这个对象，等待后未必还能使用原计算。FaRM 选择立即中止、重跑。此处讲师把写锁全部取得的位置称作写部分的串行化点。

> **校注：** 遇到锁不意味着对方必然最后提交；立即中止是本协议的保守冲突策略，而不是证明所有等待型 OCC 都不可能正确。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 VALIDATE 只读集合，避免额外写锁

对于只读不写的对象，也可以设想像写对象一样加锁，但这样要经过远端软件处理及回复。FaRM 改为再做一次 one-sided RDMA read，取得版本／锁位。

若对象被锁，或版本与执行阶段不同，就中止；若仍未锁且版本相同，则这次验证通过。图中的 region 3 只参加这类验证，不参加写锁阶段。

<section class="lecture-slide rag-ppt" id="s3580" aria-labelledby="s3580-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3580-original" title="论文图 4 · 课堂批注 59:40 · 为什么第三片那条线是虚的"><img src="assets/screen/mit-6824-15-t3580.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 59:40：图中标出 P3 的只读验证和前一阶段的 RPC。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3580" title="从 59:40 打开原片（新标签页，原站可能有声音）" aria-label="从 59:40 打开原片（新标签页，原站可能有声音）"><time>59:40</time></a></div></header>
<div>
<h4 id="s3580-title">为什么第三片那条线是虚的</h4>
<p>底部 VALIDATE 被画线，往上追到只读的 P3，再和左边写着 RPC 的 LOCK 路径比较。这里取回版本与锁位，不要求给 P3 增加本事务的读锁。</p>
</div>
</div>
</div>
</section>

讲师把这一段描述为确认可以提交的关键时刻，并把版本与严格可串行化联系起来。

> **校注：** 每对象版本号不是跨对象的全局事务时钟。论文把成功读写事务的串行化点选在**全部写锁取得时**，随后验证证明读集合在那个点仍一致；不是把最后一次验证、提交决定和对外返回混成同一个点。见课程笔记 §2。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00 COMMIT-BACKUP：先让写数据遍布副本

通过锁和验证之后，协调者决定尝试完成提交。但目前新值只在 primary 日志里；若要容错，还要写入各 backup。

COMMIT-BACKUP 携带与 LOCK 对应的对象、版本、新值等信息。协调者用 RDMA write 放进每个 backup 的非易失日志，等待 NIC 的硬件 ACK；不必等待 backup CPU 应用这些更新。

<section class="lecture-slide rag-ppt" id="s3740" aria-labelledby="s3740-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3740-original" title="论文图 4 · 课堂批注 62:20 · 备份日志要带上新值"><img src="assets/screen/mit-6824-15-t3740.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 62:20：Figure 4 右侧绘出含版本、对象标识和新值的备份记录。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3740" title="从 62:20 打开原片（新标签页，原站可能有声音）" aria-label="从 62:20 打开原片（新标签页，原站可能有声音）"><time>62:20</time></a></div></header>
<div>
<h4 id="s3740-title">备份日志要带上新值</h4>
<p>右侧绿色 Bi 框在 commit-backup 下面补了版本、对象号和新值。仅凭一个事务号无法替丢失的 primary 重建更新，所以这格的内容比下一阶段的记录更长。</p>
</div>
</div>
</div>
</section>

收齐这些 ACK 后，所有相关 primary 和 backup 都拥有恢复该事务写入所需的数据。课堂图每个 region 两份，容忍一份丢失。

> **口误校注：** 此处字幕曾说成“f+1 failures”。一般规则是 **f+1 份数据副本容忍至多 f 份内容丢失**，且还受配置服务和存活条件约束。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–65:00 COMMIT-PRIMARY 与对应用报告成功

随后协调者把 COMMIT-PRIMARY 记录写入各 primary 日志，记录包含事务 ID。前面的其他记录也具有事务身份，只是板书未逐处写出。

至少一个 primary 的 NIC 确认该记录已落入日志，协调者就可以告诉应用事务成功。课堂称这是“真正提交点”；要与之前的串行化点及提交决定区分。

<section class="lecture-slide rag-ppt" id="s3875" aria-labelledby="s3875-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3875-original" title="论文图 4 · 课堂批注 64:35 · 看顶上的报告点，再看最下面的 tid"><img src="assets/screen/mit-6824-15-t3875.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 64:35：图中并列决定与成功报告的标记，底部新增主提交日志格。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3875" title="从 64:35 打开原片（新标签页，原站可能有声音）" aria-label="从 64:35 打开原片（新标签页，原站可能有声音）"><time>64:35</time></a></div></header>
<div>
<h4 id="s3875-title">看顶上的报告点，再看最下面的 tid</h4>
<p>底部 primary 日志继 LOCK 后添上 commit 与 tid；顶上绿色标记对着 Report committed to app。它和更靠左的 Decision 分开，不能把决定提交当成已可对外承诺。</p>
</div>
</div>
</div>
</section>

primary 日后处理记录，才把新值写入对象、提高版本、解除锁。后续 TRUNCATE 清理日志，避免无限增长，通常可以附带在其他通信中完成。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–69:00 问答：ACK 不代表已经执行，CAS 不能拆成普通读写

**问：硬件 ACK 直接回到协调者 NIC 吗？**

答：是；协调者从完成结果知道远端 RDMA write 已成功。

**问：这里“写已完成”是指进入日志，而不保证应用已经执行它？**

答：正确。backup 要在之后处理日志才能更新对象。

<section class="lecture-slide rag-ppt" id="s3975" aria-labelledby="s3975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3975-original" title="课堂板书 66:15 · 硬件确认先落到发起端的队列"><img src="assets/screen/mit-6824-15-t3975.webp" width="1703" height="956" alt="课堂板书 66:15：红色 ACK 连向左端的完成位，右侧仍可见消息与日志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=3975" title="从 66:15 打开原片（新标签页，原站可能有声音）" aria-label="从 66:15 打开原片（新标签页，原站可能有声音）"><time>66:15</time></a></div></header>
<div>
<h4 id="s3975-title">硬件确认先落到发起端的队列</h4>
<p>画面切回双机图。右下 ACK 向左，左侧网卡队列旁新添 ack bit。确认的是远端写入完成，不要求远端已经轮询到这条日志并执行事务。</p>
</div>
</div>
</div>
</section>

另一个问题指出，多核普通“读锁位、改成 1”会发生竞争。讲师再次强调原子指令：两次竞争操作不能同时成功。64 位版本／锁头便于作为一个整体操作，而不是在多个普通指令之间留下竞争窗口。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–73:00 未决追问：验证后，别人还能修改只读对象吗

同学提出：第一笔事务通过 P3 的只读验证之后、真正完成提交之前，第二笔事务能否只修改 P3，并先完成？讲师最初尝试用写锁解释，但同学指出读 P3 并没有设置锁。讲师把问题暂留，准备通过实例讨论。

<section class="lecture-slide rag-ppt" id="s4200" aria-labelledby="s4200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4200-original" title="论文图 4 · 课堂批注 70:00 · 把追问放进两根蓝线之间"><img src="assets/screen/mit-6824-15-t4200.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 70:00：简化批注的协议图，用两根蓝线标出决定至成功回复的区间。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a></div></header>
<div>
<h4 id="s4200-title">把追问放进两根蓝线之间</h4>
<p>这张较干净的 Figure 4 把 Decision 和向应用报告成功之间的距离标了出来。设想第三片只读项恰在这段被别人修改，左侧两把写锁都管不到它。</p>
</div>
</div>
</div>
</section>

另一问是拿到锁后崩溃怎么办。课堂简答是恢复协议会清理这些状态；不能让锁永远留着阻止所有后续事务。

还确认了角色分工：coordinator 是运行应用事务的线程，正常提交中由它直接联系 primary 和 backup，不是 primary 每次再转发给 backup。重新配置／恢复有额外通信，图中尚未画出；precise membership 也未在本段展开。

> **问题边界：** 只读对象在验证后被别的并发事务修改，本身未必错误。不能从现场第一句“必须排除”推导读集合实际上暗中持锁；末尾问答重新澄清了重叠事务的排序。

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）">73:00</a>–75:00 不进入分组，直接列出加一事务的合法结果

讲师明确决定跳过 breakout room，直接带大家分析。这条录像并没有一段需要补写的分组讨论。

两笔事务 T1、T2 都执行读取 x、加一、写回，初始 `x=0`。什么结果合法？若都成功，最终应是 2；若只有一个成功，可能是 1；若都中止，也可以仍是 0。

关键是把最终值与事务返回结果放在一起看：不能让两者都报告成功，却只得到一个加一的效果。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00 同时读到零，锁与版本如何阻止丢失更新

<section class="lecture-slide rag-ppt" id="s4515" aria-labelledby="s4515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4515-original" title="课堂板书 75:15 · 先列出来的 2、1、0 都能成立吗"><img src="assets/screen/mit-6824-15-t4515.webp" width="1703" height="956" alt="课堂板书 75:15：严格可串行化示例列出 x 的三种终值及 T1、T2 两条空线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4515" title="从 75:15 打开原片（新标签页，原站可能有声音）" aria-label="从 75:15 打开原片（新标签页，原站可能有声音）"><time>75:15</time></a></div></header>
<div>
<h4 id="s4515-title">先列出来的 2、1、0 都能成立吗</h4>
<p>左边是一笔加一事务，右边是两笔同类事务的执行线。要给三种终值各补上成功笔数；只报 x=1 而不说哪笔中止，无法判卷。</p>
</div>
</div>
</div>
</section>

假设 T1、T2 都读到同一版本的 `x=0`，都准备写 1。接着二者竞争 LOCK，只有一个能成功。

同学给出两种失败路径：若 T2 来得早，看到 T1 的锁，直接中止；若来得晚，T1 已经提交并解锁，T2 仍会因为版本改变而失败。讲师确认这正是关键。

<section class="lecture-slide rag-ppt" id="s4635" aria-labelledby="s4635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4635-original" title="课堂板书 77:15 · 两人都读到零，结尾却是一 C 一 A"><img src="assets/screen/mit-6824-15-t4635.webp" width="1703" height="956" alt="课堂板书 77:15：加一竞争示例中上行提交，下行撤销。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4635" title="从 77:15 打开原片（新标签页，原站可能有声音）" aria-label="从 77:15 打开原片（新标签页，原站可能有声音）"><time>77:15</time></a></div></header>
<div>
<h4 id="s4635-title">两人都读到零，结尾却是一 C 一 A</h4>
<p>沿两条线从 Rx0 读到 Lx。上方写 C、下方写 A；下行 Lx 表示尝试，并非两边都已成功取得同一个锁。这个结果只贡献了一次加一。</p>
</div>
</div>
</div>
</section>

失败者重新运行时，读取 `x=1`，才有机会提交 2。讲师因时间已到决定下一次继续第二个例子和容错，邀请需要离开的同学先走，其余留下提问。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00 课后问答：为何不把硬件配给悲观并发控制

**问：这套硬件也能帮助悲观并发控制吗？**

答：当然，更便宜的 RPC 仍有收益。OCC 特别吸引人的地方是只读事务：执行阶段读取，提交阶段验证，都可以只用 one-sided RDMA，不必把对象锁或日志写入远端。

<section class="lecture-slide rag-ppt" id="s4815" aria-labelledby="s4815-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4815-original" title="论文图 4 · 课堂批注 80:15 · 只读路径只留下两次取样的工作"><img src="assets/screen/mit-6824-15-t4815.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 80:15：Figure 4 旁用蓝字标出只读项可使用单边读取。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4815" title="从 80:15 打开原片（新标签页，原站可能有声音）" aria-label="从 80:15 打开原片（新标签页，原站可能有声音）"><time>80:15</time></a></div></header>
<div>
<h4 id="s4815-title">只读路径只留下两次取样的工作</h4>
<p>右边新添 read-only、one-sided RDMAs。回看 P3 那行，两处虚线分别属于执行和验证；这解释的是为什么省掉远端加锁，不是给所有查询规定一个固定的消息总数。</p>
</div>
</div>
</div>
</section>

讲师以图中只读的第三个对象解释，读不修改服务端状态，验证也只是读。对一般多对象只读事务，是每个对象相应的读取／验证操作，不是整笔事务恒定恰好两次网络访问。

随后再谈安全：RDMA 能访问内存看起来很危险，所以建立连接时必须限制 NIC 能访问的范围，由操作系统参与设置。课堂没有展开具体注册键或攻击模型。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–83:00 课后问答：冲突多，读也会失败

**问：若写很多、争用严重，快读的优势还成立吗？**

答：冲突会让事务中止，读事务同样可能因为版本变化而失败。这套设计特别适合冲突较少的工作负载；作者用 TATP 和 TPC-C 展示了其效果。

讲师把它与乐观／悲观并发控制的长期研究联系起来。基准表现好，不等于任何长事务、任何热点对象都适合 OCC。

<span class="lecture-point" id="t4980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=4980" title="从 83:00 打开原片（新标签页，原站可能有声音）">83:00</a>–85:00 课后问答：日志不会互相覆盖，也没有全局消息到达顺序

**问：多个客户端同时 RDMA write，会把同一个日志位置覆盖掉吗？**

答：每个发送者／接收者配对有自己的日志，这正是这样设计的原因。

**问：事务顺序是不是依赖 TrueTime 那样的时间？**

答：这里使用逻辑版本和冲突控制，不使用 TrueTime。

**问：primary 有多条输入队列，该按什么顺序读？**

答：同一发送者队列保持顺序；不同发送者之间本来就是并发，协议不能依赖一个预先存在的全局收信顺序。primary 按某种轮询次序处理，锁和版本负责保证结果正确。

<span class="lecture-point" id="t5100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5100" title="从 85:00 打开原片（新标签页，原站可能有声音）">85:00</a>–87:00 课后问答：locality hints 与长事务

**问：论文的 locality hints 是什么？**

讲师表示未现场查细节，但直觉是把经常一起访问的对象放到相同 primary／机器集合，避免一笔事务联络许多远端参与者。论文更具体的放置与恢复代价见课程资料 §1、§7。

同学问长事务是否不适合。讲师确认，执行时间越长，越可能遇到并发修改；只读占比高、冲突少的负载有利，但这些都是负载属性。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00 课后追问：短事务完全嵌在长事务里

同学重新组织先前问题：T1 先开始，写两个分片并读第三个；T2 后开始，只修改第三个对象 z，而且比 T1 更早结束。

讲师先分析 T2 在 T1 验证之前完成的情况：T1 保存版本 0，验证看见版本 1，就中止。提问者说自己真正关心的是反过来：T1 已验证旧版本，T2 才更新并完成，随后 T1 提交。

<section class="lecture-slide rag-ppt" id="s5348" aria-labelledby="s5348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5348-original" title="课堂板书 89:08 · 先把读旧 z 的长事务画出来"><img src="assets/screen/mit-6824-15-t5348.webp" width="1703" height="956" alt="课堂板书 89:08：两条交叠执行线，下面短事务把 z 从零改成一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5348" title="从 89:08 打开原片（新标签页，原站可能有声音）" aria-label="从 89:08 打开原片（新标签页，原站可能有声音）"><time>89:08</time></a></div></header>
<div>
<h4 id="s5348-title">先把读旧 z 的长事务画出来</h4>
<p>上面 T1 的线更长，左侧有 Rz0；下面 T2 在中途读写 z 并提交，箭头指向 z1。若 T1 验证时已经看见版本变化就得撤销，问题是把 T2 再往后移会怎样。</p>
</div>
</div>
</div>
</section>

现场回答来回修改时间线，并一度把“回复前已更新对象”作为解释。

> **论文校注：** 成功回复的条件是 COMMIT-PRIMARY 的硬件 ACK，不是所有 primary 已应用。正确论证不能依赖这个口头说法；还没应用的对象仍有锁，后来的事务不能成功读取／验证出一个与已完成事务矛盾的历史。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–92:00 现场没有立即完成图上证明

讲师准备重画图并把更完整例子留到下一讲。同学互相确认，讨论的正是 T2 插在 T1 验证与后续提交之间的情况；有人提出可以通过可串行化重新排序。

<section class="lecture-slide rag-ppt" id="s5490" aria-labelledby="s5490-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5490-original" title="论文图 4 · 课堂批注 91:30 · 再把 T2 放回协议图的验证右侧"><img src="assets/screen/mit-6824-15-t5490.webp" width="1703" height="956" alt="论文图 4 · 课堂批注 91:30：协议图下沿用蓝线标出另一个事务插入的位置。" /></figure>
<div><span>论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5490" title="从 91:30 打开原片（新标签页，原站可能有声音）" aria-label="从 91:30 打开原片（新标签页，原站可能有声音）"><time>91:30</time></a></div></header>
<div>
<h4 id="s5490-title">再把 T2 放回协议图的验证右侧</h4>
<p>图底新添的 T2 就在 VALIDATE 的右侧附近。提问者关心的是已经验完旧值、却还没对外报告成功的间隔；不是让写者去抢 T1 已经拿到的写锁。</p>
</div>
</div>
</div>
</section>

讨论随后聚焦到严格可串行化的“严格”究竟限制哪种先后。这里保留课堂的探索过程，不把暂缓解答改写成已经完成的形式化证明。

<span class="lecture-point" id="t5520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5520" title="从 92:00 打开原片（新标签页，原站可能有声音）">92:00</a>–94:00 最后澄清：重叠事务不受完成顺序单独约束

讲师说明：如果 T2 **在 T1 已完成之后才开始**，T2 必须观察到 T1 的效果。但若 T2 从开始到结束都落在 T1 的执行区间内，两者是并发事务，串行历史可以把其中任意一个排前，只要整个历史一致。

同学意识到自己把“先结束”误当成“必须在串行历史里先执行”。双方确认理解，并把这个结论接回验证后的并发写问题。

<section class="lecture-slide rag-ppt" id="s5610" aria-labelledby="s5610-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5610-original" title="课堂板书 93:30 · 最后补出的式子是 T1 小于 T2"><img src="assets/screen/mit-6824-15-t5610.webp" width="1703" height="956" alt="课堂板书 93:30：重叠事务的时间线下写出 T1 排在 T2 前。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5610" title="从 93:30 打开原片（新标签页，原站可能有声音）" aria-label="从 93:30 打开原片（新标签页，原站可能有声音）"><time>93:30</time></a></div></header>
<div>
<h4 id="s5610-title">最后补出的式子是 T1 小于 T2</h4>
<p>看左下角，不要只盯两条线谁先结束。短事务整个嵌在长事务里，若其余依赖也允许，读旧 z 的 T1 完全可以在串行解释里先发生。</p>
</div>
</div>
</div>
</section>

> **校注：** 若 T1 读旧 z、T2 写新 z，且没有其他依赖迫使相反次序，可把 T1 排在 T2 前。允许的是一个符合全部依赖的完整事务顺序，不是每个对象各自选顺序。

<span class="lecture-point" id="t5640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=07xsfL5E8Ck&amp;t=5640" title="从 94:00 打开原片（新标签页，原站可能有声音）">94:00</a>–94:37 课后安排与道别

同学请求像另一门系统课那样上传课堂幻灯片，方便回顾，不用在录像里拖动查找。讲师说此前没人提出，愿意把保存的幻灯片放上去。随后同学致谢，讲师道别。

原始最后字幕结束于 94:39.120，比元数据整数片长 94:37 多 2.120 秒。保留原件，整理区间按视频片长结束；不能据字幕时码推断片尾另有两秒讲授。

## 第二录像：FaRM 续讲（独立时间轴 00:00–27:57）

> **从零重新计时。** 以下图旁的「续讲」链接均指向第二条原片 `XwU4jKhBxws`，不是第一条录像的同一分钟。

<span class="lecture-point" id="b0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–02:00 重新进入事务协议，随后才转 Spark

开头 4.319 秒没有字幕。讲师问候并确认大家能听见，说今天先完成 FaRM，再讲 Spark。前一次已经讨论无故障执行和一个串行化例子，这次还要看涉及只读验证的例子及容错。

先重新看 Figure 4：执行阶段从三个 region 各读一个对象，其中两个需要修改；每个 region 有一份 backup。然后应用发起提交，进入后续阶段。

<section class="lecture-slide rag-ppt" id="sb0105" aria-labelledby="sb0105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0105-original" title="续讲 · 论文图 4 · 课堂批注 01:45 · 从这条原片自己的零点重新读图"><img src="assets/screen/mit-6824-15b-t0105.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 01:45：续讲页眉下重新贴出协议图，执行期的访问带有蓝色圈记。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=105" title="从 01:45 打开原片（新标签页，原站可能有声音）" aria-label="从 01:45 打开原片（新标签页，原站可能有声音）"><time>01:45</time></a></div></header>
<div>
<h4 id="sb0105-title">从这条原片自己的零点重新读图</h4>
<p>页眉是 More FaRM。上次的 Figure 4 又出现了，这次蓝笔先圈执行阶段的小方块；从左侧 P1、B1 到 P3、B3，仍是三片各一主一备。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="b0120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）">02:00</a>–04:00 复习 LOCK 与只读验证的区别

LOCK 记录送往写对象所在 primary，携带对象标识、版本、新值。对象头的最高位是锁，其余为版本。

<section class="lecture-slide rag-ppt" id="sb0197" aria-labelledby="sb0197-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0197-original" title="续讲 · 论文图 4 · 课堂批注 03:17 · 把对象头和日志格上下对读"><img src="assets/screen/mit-6824-15b-t0197.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 03:17：续讲蓝笔从对象锁位和版本号连向读取，再在下方画 LOCK 日志。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=197" title="从 03:17 打开原片（新标签页，原站可能有声音）" aria-label="从 03:17 打开原片（新标签页，原站可能有声音）"><time>03:17</time></a></div></header>
<div>
<h4 id="sb0197-title">把对象头和日志格上下对读</h4>
<p>左上 64 位示意条分成 L 与 V#，沿曲线指向执行期的对象。底下 Pi 的 LOCK 格把读来的版本和拟写的新值留在一起，稍后才能按正确版本试锁。</p>
</div>
</div>
</div>
</section>

只读对象走单独的 VALIDATE。虚线表示 one-sided RDMA read，不要求远端 CPU 处理；相比之下，LOCK 虽用 RDMA 送入日志，仍需 primary 执行版本检查和原子加锁，再给出软件回复。

<section class="lecture-slide rag-ppt" id="sb0225" aria-labelledby="sb0225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0225-original" title="续讲 · 论文图 4 · 课堂批注 03:45 · 同一张图分出单边验证"><img src="assets/screen/mit-6824-15b-t0225.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 03:45：P3 行的验证虚线旁新注单边 RDMA。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=225" title="从 03:45 打开原片（新标签页，原站可能有声音）" aria-label="从 03:45 打开原片（新标签页，原站可能有声音）"><time>03:45</time></a></div></header>
<div>
<h4 id="sb0225-title">同一张图分出单边验证</h4>
<p>图下的 one-sided RDMAs 紧挨只读行的虚线。左边 LOCK 有主机判断与返回，右边 VALIDATE 并没有对应的一次加读锁请求。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="b0240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=240" title="从 04:00 打开原片（新标签页，原站可能有声音）">04:00</a>–07:00 复习备份、提交证据与两条正确性主线

所有写锁取得、所有读验证通过后，协调者写 COMMIT-BACKUP，保证各 backup 有相应更新；然后写 COMMIT-PRIMARY，告诉 primary 该事务应提交。

收到至少一个 primary NIC 的确认后，应用得到成功结果。现在要分开检验两件事：并发控制是否产生严格可串行化结果，以及故障后这个结果能否保住。

<section class="lecture-slide rag-ppt" id="sb0408" aria-labelledby="sb0408-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0408-original" title="续讲 · 论文图 4 · 课堂批注 06:48 · 上次的四个步骤合到一张页上"><img src="assets/screen/mit-6824-15b-t0408.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 06:48：续讲全图补齐主备提交记录和向应用报告的位置。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=408" title="从 06:48 打开原片（新标签页，原站可能有声音）" aria-label="从 06:48 打开原片（新标签页，原站可能有声音）"><time>06:48</time></a></div></header>
<div>
<h4 id="sb0408-title">上次的四个步骤合到一张页上</h4>
<p>下方日志在 LOCK 之后增加 commit-primary 和 tid；右边单列备份记录与新值，右上 committed 指向报告点。沿着三处批注检查哪一步已有数据，哪一步才可答复。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="b0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–09:00 交叉条件写：禁止 x 和 y 都变成一

同学先问 Figure 4 中矩形是什么意思，讲师答是对象数据。随后引入经典例子，初始 `x=y=0`：T1 看到 x 为零就设 y 为一；T2 看到 y 为零就设 x 为一。

若 T1 在前，最终只有 y 为一；若 T2 在前，最终只有 x 为一。两者都变成一没有对应的串行顺序。这个例子是检验理解的工具，不是完整正确性证明。

<span class="lecture-point" id="b0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00 写锁都能成功，读验证仍必须打破环

<section class="lecture-slide rag-ppt" id="sb0555" aria-labelledby="sb0555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0555-original" title="续讲 · 课堂板书 09:15 · 两个 if 不能同时按旧值生效"><img src="assets/screen/mit-6824-15b-t0555.webp" width="1703" height="956" alt="续讲 · 课堂板书 09:15：两个交叉条件写旁标出不能共同产生两个一。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=555" title="从 09:15 打开原片（新标签页，原站可能有声音）" aria-label="从 09:15 打开原片（新标签页，原站可能有声音）"><time>09:15</time></a></div></header>
<div>
<h4 id="sb0555-title">两个 if 不能同时按旧值生效</h4>
<p>T1 看 x 决定是否写 y；T2 看 y 决定是否写 x。右边在 x=1、y=1 前打了否定记号：任意一方先完整做完，另一方的条件就不再成立。</p>
</div>
</div>
</div>
</section>

假设两笔事务都先读到版本零。T1 先锁 y，再验证 x；这时 x 还没变化，验证通过。接着 T2 锁 x，准备验证 y。

<section class="lecture-slide rag-ppt" id="sb0659" aria-labelledby="sb0659-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0659-original" title="续讲 · 课堂板书 10:59 · 先让 T1 锁 y，再验证 x"><img src="assets/screen/mit-6824-15b-t0659.webp" width="1703" height="956" alt="续讲 · 课堂板书 10:59：跨过 commit phase 分界，上面一行依次是 Ly、Vx。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=659" title="从 10:59 打开原片（新标签页，原站可能有声音）" aria-label="从 10:59 打开原片（新标签页，原站可能有声音）"><time>10:59</time></a></div></header>
<div>
<h4 id="sb0659-title">先让 T1 锁 y，再验证 x</h4>
<p>竖线两边是执行期与提交期。两行左边都写着读零，上行右边多出 Ly、Vx。此刻 T2 还没尝试锁 x，因此 T1 有机会通过验证。</p>
</div>
</div>
</div>
</section>

讲师请同学判断验证是否成功。同学指出另一事务持锁／已经修改值，因此不应通过。讲师补充：即使 y 的版本数字尚未增加，锁位也已设置，T2 必须中止；若 y 后来已经解锁，版本变化同样会使验证失败。

结果不会让两笔基于“对方仍为零”的条件写都成功。这正说明为何不能仅在写集合上防止丢失更新，还要验证读集合。

<span class="lecture-point" id="b0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–14:00 问答：只有读的事务省掉哪些阶段

<section class="lecture-slide rag-ppt" id="sb0750" aria-labelledby="sb0750-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0750-original" title="续讲 · 课堂板书 12:30 · 失败写在 Vy 下面，而非 Lx 下面"><img src="assets/screen/mit-6824-15b-t0750.webp" width="1703" height="956" alt="续讲 · 课堂板书 12:30：下行 Lx 后的 Vy 被标成失败。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=750" title="从 12:30 打开原片（新标签页，原站可能有声音）" aria-label="从 12:30 打开原片（新标签页，原站可能有声音）"><time>12:30</time></a></div></header>
<div>
<h4 id="sb0750-title">失败写在 Vy 下面，而非 Lx 下面</h4>
<p>新添的下行先尝试锁 x，随后去验 y，fail 的箭头指到第二步。两笔写锁的对象不同；真正挡住双赢的是对先前读取条件的复查。</p>
</div>
</div>
</div>
</section>

同学从“写是否必须先读”问到纯只读访问。讲师回到 Figure 4，把两个写对象移出写集合：若事务只有读，则执行时读对象，提交时验证，均可用 one-sided RDMA。

没有 LOCK、没有 COMMIT 日志、没有备份写。这也解释为什么 LOCK 和 VALIDATE 要分开，而不是对所有读取统一加锁。

<section class="lecture-slide rag-ppt" id="sb0825" aria-labelledby="sb0825-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb0825-original" title="续讲 · 论文图 4 · 课堂批注 13:45 · 单独盯住 P3 行上的两个蓝圈"><img src="assets/screen/mit-6824-15b-t0825.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 13:45：Figure 4 中第三片的取值和验证各圈一次。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=825" title="从 13:45 打开原片（新标签页，原站可能有声音）" aria-label="从 13:45 打开原片（新标签页，原站可能有声音）"><time>13:45</time></a></div></header>
<div>
<h4 id="sb0825-title">单独盯住 P3 行上的两个蓝圈</h4>
<p>一个在执行阶段，另一个在验证阶段。想象把另两个对象也改成只读，便能看出为什么可以去掉写日志，但还要解释多对象结果是否彼此一致。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="b0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–16:00 未决追问：刚读完马上验证，是否多余

**问：纯只读事务读完就再次读版本，好像没必要；若有并发事务，难道不能把只读排在它之前吗？**

讲师先用后来读应该看到先前写来解释，同学指出自己的场景是并发。讲师承认没有仔细想过所有混合读写场景；若整个系统根本没有写，当然不需要冲突验证。

接着有人提出多对象原子读取：先读一个值，中间发生事务，再读另一个值。现场尚未把这个反例完整展开。

> **编者校注：** 单对象优化读确实不同于一般多对象只读事务。论文 §3、§6.2 明确提供前者；后者必须排除跨对象混合状态，不能删除验证。完整最小反例在课程笔记 §3，不把它冒充讲师当场已给出的答案。

<span class="lecture-point" id="b0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–18:00 未决追问：验证之后出现盲写

讨论回到条件写例子。有人把 T2 换成没有条件的 `x=1`，问如果它发生在 T1 验证 x 之后、T1 完成之前，T1 使用旧 x 是否有问题。

<section class="lecture-slide rag-ppt" id="sb1065" aria-labelledby="sb1065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb1065-original" title="续讲 · 课堂板书 17:45 · 红色 x=1 把条件写改成了盲写"><img src="assets/screen/mit-6824-15b-t1065.webp" width="1703" height="956" alt="续讲 · 课堂板书 17:45：条件写例子上方另加红色无条件赋值 x=1。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1065" title="从 17:45 打开原片（新标签页，原站可能有声音）" aria-label="从 17:45 打开原片（新标签页，原站可能有声音）"><time>17:45</time></a></div></header>
<div>
<h4 id="sb1065-title">红色 x=1 把条件写改成了盲写</h4>
<p>右边红字是学生另提的变体。下面沿用的蓝色 Vy 失败线仍属于原先的双条件例子，不能直接当作这个新问题的证明。</p>
</div>
</div>
</div>
</section>

讲师说需要重新画出准确时间线，先留待课后。屏幕曾在原图旁临时加上红色 `x=1`，但没有把两条执行线按这个新设定重画；此后也没有一段完整的续答。

> **编者校注：** 若事务重叠、其他依赖允许，可把读旧 x 的 T1 排在盲写 T2 前；T2 先返回不单独迫使反向排序。实际 FaRM 写协议仍要取得正确对象版本和写锁，“盲写”是业务层不使用旧值，不是绕开并发控制。

<span class="lecture-point" id="b1080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–20:00 只读事务的用途与容错目标

**问：只读事务有什么实际用途？**

答：例如计算多个账户的余额合计，需要读取许多账户但不更新；TATP、TPC-C 等负载也有大量读取。

讲师总结，条件写例子说明 VALIDATE 的必要性，但仍不是完整证明。接着转容错，不逐项讲全部恢复协议，只检查最关键的承诺：协调者已经告诉应用成功，之后崩溃，也不能丢掉事务写入。

<span class="lecture-point" id="b1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 最坏残留组合：有的 region 只剩 LOCK

先看每一阶段留下什么。LOCK 后，P1、P2 保存新值，但 LOCK 本身不证明读验证通过。COMMIT-BACKUP 后，B1、B2 保存提交记录。至少 P1 再有 COMMIT-PRIMARY，协调者才向应用报告成功。

<section class="lecture-slide rag-ppt" id="sb1305" aria-labelledby="sb1305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb1305-original" title="续讲 · 论文图 4 · 课堂批注 21:45 · 先盘点成功报告前已经留下什么"><img src="assets/screen/mit-6824-15b-t1305.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 21:45：故障页列主机锁记录、两份备份提交以及一份主提交。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1305" title="从 21:45 打开原片（新标签页，原站可能有声音）" aria-label="从 21:45 打开原片（新标签页，原站可能有声音）"><time>21:45</time></a></div></header>
<div>
<h4 id="sb1305-title">先盘点成功报告前已经留下什么</h4>
<p>图下方写 P1、P2 都有 lock record，右边写 B1、B2 都有 commit record，并再举一台主机取得提交记录。上方 C 指着报告点，这正是接下来插入故障的位置。</p>
</div>
</div>
</div>
</section>

假设这时发生故障，B2 丢失，P2 还来不及收到 COMMIT-PRIMARY。region 2 可能只剩 LOCK；但 region 1 的 primary 和 backup 都有能证明提交路径的记录，至少一份会在容错范围内存活。

<section class="lecture-slide rag-ppt" id="sb1365" aria-labelledby="sb1365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb1365-original" title="续讲 · 论文图 4 · 课堂批注 22:45 · 沿 B2 行找到打叉的那一格"><img src="assets/screen/mit-6824-15b-t1365.webp" width="1703" height="956" alt="续讲 · 论文图 4 · 课堂批注 22:45：故障图在第二片备份处打叉，旁注提交记录和事务号。" /></figure>
<div><span>续讲 · 论文图 4 · 课堂批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1365" title="从 22:45 打开原片（新标签页，原站可能有声音）" aria-label="从 22:45 打开原片（新标签页，原站可能有声音）"><time>22:45</time></a></div></header>
<div>
<h4 id="sb1365-title">沿 B2 行找到打叉的那一格</h4>
<p>叉落在备份提交处。B2 丢失并不意味着 P2 的 LOCK 也丢失；另一片还可提供验证后进入提交流程的证据。右下写的 tid 是提交标识，不是恢复写值的全部内容。</p>
</div>
</div>
</div>
</section>

恢复可以结合“某处有有效提交证据”和“每个写 region 仍有新值”，完成整个事务。不能因为 P2 只剩 LOCK，就把全局已成功事务独立中止。

> **校注：** 讲师此处口头把更新数据主要说成来自 backups。更完整地说，数据也可能来自 surviving primary 的 LOCK；论文的投票规则及连续故障处理见课程资料 §5。

<span class="lecture-point" id="b1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–26:00 高性能的适用条件

讲师强调，实际恢复仍需复杂协议搜索、汇合和传播这些残留信息；课堂这里只建立“为什么有足够证据”的直觉。

最后总结限制：OCC 需要较少冲突才不会大量重做；整个数据集要放进 DRAM；复制局限在单个数据中心，无法替代 Spanner 的跨地域目标。数据太大又不愿增加内存机器，就需要别的存储路线。

<section class="lecture-slide rag-ppt" id="sb1545" aria-labelledby="sb1545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb1545-original" title="续讲 · 课堂板书 25:45 · 把每秒事务数放回三个限制里"><img src="assets/screen/mit-6824-15b-t1545.webp" width="1703" height="956" alt="续讲 · 课堂板书 25:45：Summary 页列低冲突、内存容量与单机房复制的条件。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1545" title="从 25:45 打开原片（新标签页，原站可能有声音）" aria-label="从 25:45 打开原片（新标签页，原站可能有声音）"><time>25:45</time></a></div></header>
<div>
<h4 id="sb1545-title">把每秒事务数放回三个限制里</h4>
<p>上面先写 fast，下面依次补上 few conflicts、数据装得进内存、只在一个数据中心内复制。这三条正好分别限制重做量、容量和故障范围。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="b1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–27:57 结束事务专题，下一主题是 Spark

FaRM 还需要 UPS／非易失内存契约与支持 RDMA 的 NIC。

<section class="lecture-slide rag-ppt" id="sb1605" aria-labelledby="sb1605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sb1605-original" title="续讲 · 课堂板书 26:45 · 最后一行分叉到两项硬件"><img src="assets/screen/mit-6824-15b-t1605.webp" width="1703" height="956" alt="续讲 · 课堂板书 26:45：续讲最后一页在适用前提下补入 UPS 与 RDMA 网卡。" /></figure>
<div><span>续讲 · 课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=XwU4jKhBxws&amp;t=1605" title="从 26:45 打开原片（新标签页，原站可能有声音）" aria-label="从 26:45 打开原片（新标签页，原站可能有声音）"><time>26:45</time></a></div></header>
<div>
<h4 id="sb1605-title">最后一行分叉到两项硬件</h4>
<p>右下的两个分支分别是 UPS 和 RDMA NICs：一个给掉电保存争取时间，另一个降低正常通信路径的开销，不能互相替代。</p>
</div>
</div>
</div>
</section>

> **读图校订：** 末页把所需硬件明确写成 `UPS` 与 `RDMA NICs`。自动字幕里夹杂的 `GPS` 和 `mix` 不应据此解释成这套事务协议使用卫星授时。

讲师询问是否还有问题，随后结束三讲事务专题：已经从多个角度看到容错存储如何提供强大的事务抽象，接下来转向其他分布式系统主题，首先是 Spark。

本录像到这一衔接结束，不把后续 Spark 正文算入 FaRM。最后原始字幕结束于 27:58.640，比 27:57 的整数片长多 1.640 秒；没有合并或平移到第一录像之后。

## 引用与校订边界

- 2021 官方课表 L15 明列 `07xsfL5E8Ck` 与 `XwU4jKhBxws` 两条录像。本页两区段分别使用原片时间，不构造一个连续总时长。
- 两条视频元数据各自核对标题、频道、时长、上传日期和 CC Attribution 标签；第二条上传 2021-04-30，不将上传日期直接当作其实际授课日期。课堂提到周二／周四，未据此编造新的精确录制日期。
- 两条英文 ASR 分别按顺序整理；取样可见讲师在 Xournal++ 中贴入并批注 Figure 4。图中印刷的协议底图出自 Aleksandar Dragojević 等，SOSP 2015，*No compromises: distributed transactions with consistency, availability, and performance*，Figure 4；手写注记来自课堂。未核音。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-farm.txt)全文 331 行、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/farm-faq.txt)全文 266 行已读；Last-Modified 分别为 2021-05-04、2021-04-30，均晚于第一录像上传日期。课程自有文字按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名整理，许可不扩展到论文。
- 独立技术校注依据 [课程资料](#/c/mit-6.824-2021/lec/lec15?v=materials)中的 SOSP 2015 论文精读；不把校注追加成课堂原话。OCC 不变量和自测见[课程笔记](#/c/mit-6.824-2021/lec/lec15?v=notes)。
- 课堂画面：MIT 6.824: Distributed Systems 频道，Spring 2021，Frans Kaashoek，[正片 07xsfL5E8Ck](https://www.youtube.com/watch?v=07xsfL5E8Ck)、[续讲 XwU4jKhBxws](https://www.youtube.com/watch?v=XwU4jKhBxws)。按原片取样，裁去工具栏等无关边框并遮去会议角标；原录像已遮挡的笔迹不补画。图旁为取样秒数，可直接打开对应原片，不代表首次换页。录像元数据标示 CC Attribution，不推定具体版本或其中引用材料的许可。
