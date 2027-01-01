---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 9: Zookeeper；视频 ID HYTDDLo2vSE，英文原语言自动字幕
video: Lecture 9: Zookeeper · 82:50 · 上传日期 2021-03-18 · MIT 6.824: Distributed Systems
license: 本视频独立获取的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明；采用自主中文逐段整理译述，不搬运英文字幕。
status: 全部 2239 条字幕按顺序文本阅读，32 个连续时间段覆盖本片，含课后问答；结合官方原片抽帧校订，未核音。首 0.719 秒无字幕；按 cue 区间并集计有 147 处未覆盖间隙，合计 259.331 秒，最长 8.480 秒，不推断为静音或已知漏讲。末条至 82:52.159，超过整数片长 2.159 秒。课堂未展开锁配方，不能用讲义补成已讲内容。
---

# L9 中文译稿：ZooKeeper

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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

## 读得更快，放宽了哪一项保证？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 为什么在 Raft 之后研究 ZooKeeper

讲师向不同时区的同学问好。前几讲深入了 Raft 的协议细节，甚至开始讨论代码；接下来的课会更多通过论文研究分布式系统的设计思路。今天的背景材料是 2010 年的 ZooKeeper 论文，它与接下来构建复制服务的实验关系很密切，也能帮助继续理解线性一致性。

ZooKeeper 已被广泛使用，并不限于 Yahoo! 内部，Apache 的开源项目仍在发展。今天关注两个问题。

第一个是性能。这里主要说的是**吞吐量**——每秒完成多少个操作，而不是一个请求能多快返回。它远高于课堂中直接实现的复制 KV 服务。两个关键原因是：客户端可以异步提交大量操作；读请求不要求整个服务都满足线性一致性，因此可以由不同副本独立处理。

第二个是通用的协调服务。许多应用都要知道集群有哪些机器、当前谁是 master、某个数据块由哪些服务器管理。MapReduce、GFS 都有类似问题。ZooKeeper 希望把这部分公共机制提供出来，使应用开发者可以集中精力解决自己的业务问题。

<section class="lecture-slide rag-ppt" id="s0195" aria-labelledby="s0195-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0195-original" title="课堂板书 03:15 · 2010 年的系统，2021 年的课堂提问"><img src="assets/screen/mit-6824-09-t0195.webp" width="1701" height="953" alt="课堂板书 03:15：议程从性能分出异步与一致性，随后是协调服务" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=195" title="从 03:15 打开原片（新标签页，原站可能有声音）" aria-label="从 03:15 打开原片（新标签页，原站可能有声音）"><time>03:15</time></a></div></header>
<div>
<h4 id="s0195-title">2010 年的系统，2021 年的课堂提问</h4>
<p>标题括号标 2010。High performance 右边分出 asynchronous 和 consistency 两支，底下再写 coordination service：既要解释请求为什么跑得快，也要说明这样的接口还能做什么。</p>
</div>
</div>
</div>
</section>

> **版本校注：** 本片的 Lab 2 是 2021 Raft 实验，Lab 3 是 2021 复制 KV 实验；本路线分别对应 2026 Lab 3 与 Lab 4 的主题。旧课堂的 Get/Put 与后续示例不是新版实验 API 规格。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–07:00 相同的复制状态机骨架，不同的服务接口

讲师打开聊天窗口，欢迎随时提问，然后画出已经熟悉的复制状态机结构：客户端把操作交给服务；服务通过下层的复制库确定操作次序；有序日志中的操作再交回服务执行，最后回复客户端。

ZooKeeper 的下层协议叫 **Zab**。为了理解今天的服务层，可以暂时把它看成承担与 Raft 相近职责的组件：在故障、网络分区等情况下维持一致的操作顺序，避免不同副本各自决定相互冲突的历史。这里不是说 Zab 与 Raft 的具体协议相同。

<section class="lecture-slide rag-ppt" id="s0315" aria-labelledby="s0315-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0315-original" title="课堂板书 05:15 · 先看一次 create 的下行和上行"><img src="assets/screen/mit-6824-09-t0315.webp" width="1701" height="953" alt="课堂板书 05:15：create 经过上层 ZooKeeper 和下层 Zab，副本间横向通信" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=315" title="从 05:15 打开原片（新标签页，原站可能有声音）" aria-label="从 05:15 打开原片（新标签页，原站可能有声音）"><time>05:15</time></a></div></header>
<div>
<h4 id="s0315-title">先看一次 create 的下行和上行</h4>
<p>左边箭头把 create 交给 ZK，圆圈之下的框写着 ZAB。先沿弯线向下到复制层，再往上回到服务；这张图目前只画出要改变状态的请求。</p>
</div>
</div>
</div>
</section>

课堂实验里，上层服务维护一张 key 到 value 的表，支持 Put、Get；ZooKeeper 上层维护的则是一棵 znode 树。共同的基础是：需要复制的状态变化以相同顺序执行，各副本不随意引入非确定性，因此执行到相同位置时得到相同状态。

<section class="lecture-slide rag-ppt" id="s0405" aria-labelledby="s0405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0405-original" title="课堂板书 06:45 · 同样的复制骨架，可接两种状态机"><img src="assets/screen/mit-6824-09-t0405.webp" width="1701" height="953" alt="课堂板书 06:45：树、键值表与下层复制模块的对照" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=405" title="从 06:45 打开原片（新标签页，原站可能有声音）" aria-label="从 06:45 打开原片（新标签页，原站可能有声音）"><time>06:45</time></a></div></header>
<div>
<h4 id="s0405-title">同样的复制骨架，可接两种状态机</h4>
<p>左上圆里补出一棵树，最右画 key/value store 的 K、V 两列。它们是两种服务表示的对照，不是说同一组 ZooKeeper 副本有的存树、有的只存一张 KV 表。</p>
</div>
</div>
</div>
</section>

前面的 Raft 实验重点在复制库，后面的 KV 实验重点在如何使用这个库构造服务。今天主要研究 ZooKeeper 上层的接口与语义，不展开 Zab 算法。

> **编者校注：** 这里先画的是通用骨架；稍后明确区分：ZooKeeper 的写进入复制顺序，普通读走本地路径，不能把本段理解为其所有读也经过 Zab。

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–09:00 先算一个最直接的写请求

先假设一切正常：没有网络故障、没有分区，集群由一个 leader 和两个 follower 组成。客户端把 Put 交给 leader；服务调用类似 `Start` 的接口，把操作加入 leader 的日志。

leader 将日志写入稳定存储，并把复制请求发给 follower。两个 follower 可以并行接收请求，各自把条目持久化，再回复确认。leader 得到多数支持以后，才能把操作交给上层 KV 服务执行，向客户端返回成功。

<section class="lecture-slide rag-ppt" id="s0555" aria-labelledby="s0555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0555-original" title="课堂板书 09:15 · 三条竖线，只等一名 follower 的确认"><img src="assets/screen/mit-6824-09-t0555.webp" width="1701" height="953" alt="课堂板书 09:15：主并行复制给两台从机，第一台从机先回信" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=555" title="从 09:15 打开原片（新标签页，原站可能有声音）" aria-label="从 09:15 打开原片（新标签页，原站可能有声音）"><time>09:15</time></a></div></header>
<div>
<h4 id="s0555-title">三条竖线，只等一名 follower 的确认</h4>
<p>左边 L 收到 put，两个向右箭头从 L 送往两台 F。中间的 F 写稳后已有回程；把自己也算进去，主就有了三台中的两份。</p>
</div>
</div>
</div>
</section>

三台机器只需要其中两台形成多数，因此正常路径不必等待两个 follower 都完成。接下来做一个粗略的数量级计算，看看这样的方案每秒能完成多少 Put。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00 五毫秒与每秒两百次，只是串行粗算

一次写至少涉及 leader 与一个 follower 的往返。假设数据中心内的往返约为 1 ms，稳定存储采用 SSD，一次确保落盘的写大约需要 2 ms。课堂按先写 leader、再得到 follower 持久确认的简单路径，把两次稳定写相加：

$$
1\text{ ms}+2\times2\text{ ms}=5\text{ ms}.
$$

<section class="lecture-slide rag-ppt" id="s0705" aria-labelledby="s0705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0705-original" title="课堂板书 11:45 · 从 1 roundtrip 和 2 writes 算到 200"><img src="assets/screen/mit-6824-09-t0705.webp" width="1701" height="953" alt="课堂板书 11:45：右侧 1 毫秒加 4 毫秒，合计 5 毫秒，每秒约 200 次" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=705" title="从 11:45 打开原片（新标签页，原站可能有声音）" aria-label="从 11:45 打开原片（新标签页，原站可能有声音）"><time>11:45</time></a></div></header>
<div>
<h4 id="s0705-title">从 1 roundtrip 和 2 writes 算到 200</h4>
<p>右列板书把一轮网络往返记为约 1 ms，两次稳定写合计约 4 ms。相加是 5 ms；一秒除以这个串行耗时，得到下面的 200 put/s。</p>
</div>
</div>
</div>
</section>

讲师问每秒是多少次，同学回答 200。这个估算关心量级，不追求硬件精确数值。

**问：式子中的往返在哪里？两次写又分别指什么？**

答：往返是 leader 与 follower 的消息交换；两次写，一次发生在 leader 的稳定存储，一次发生在 follower 的稳定存储。它们不是“两次网络往返”。

> **编者校注：** 这不是 Raft 的吞吐上限，也不是对 2026 测试程序的测速。它假设简单、串行的请求处理和课堂给定的延迟；批量、流水线、并行落盘及硬件差异都可能改变结果。原片没有实际运行基准测试。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00 论文图里的两条趋势

ZooKeeper 论文测的是大量客户端持续提供请求、系统接近饱和时的吞吐。横轴是读操作所占比例，纵轴是每秒操作数。读不改变系统状态，写改变系统状态；对应 KV 的直觉就是 Get 与 Put。

<section class="lecture-slide rag-ppt" id="s0825" aria-labelledby="s0825-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0825-original" title="课堂投影 13:45 · Figure 5：先把横轴读对"><img src="assets/screen/mit-6824-09-t0825.webp" width="994" height="706" alt="课堂投影 13:45：现场投影为论文 Figure 5，横轴读占比、纵轴每秒操作数" /></figure>
<div><span>课堂投影</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=825" title="从 13:45 打开原片（新标签页，原站可能有声音）" aria-label="从 13:45 打开原片（新标签页，原站可能有声音）"><time>13:45</time></a></div></header>
<div>
<h4 id="s0825-title">Figure 5：先把横轴读对</h4>
<p>图题写的是饱和系统的吞吐，横轴从百分之零读到百分之百读。不同颜色代表 3、5、7、9、13 台服务器；向右走改变的是读占比，不是机器数。</p>
</div>
</div>
</div>
</section>

三台服务器、全部是写时，论文达到约每秒 21,000 次操作，明显高于刚才每秒 200 次的简单估计。读占比增加时，吞吐上升；服务器增加时，读负载还可以分散到更多机器上。

写的趋势却不同：更多副本意味着 leader 要协调更多服务器，并不会因机器数翻倍就得到翻倍的写吞吐，图中纯写吞吐反而下降。讲师想追问的不是“论文机器比较快”，而是设计上到底做了什么。

<section class="lecture-slide rag-ppt" id="s0915" aria-labelledby="s0915-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0915-original" title="课堂投影与板书 15:15 · 21k/s 的圈在左边，不在右边"><img src="assets/screen/mit-6824-09-t0915.webp" width="1701" height="953" alt="课堂投影与板书 15:15：图左端的蓝圈、向下箭头及手写 21k/s" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=915" title="从 15:15 打开原片（新标签页，原站可能有声音）" aria-label="从 15:15 打开原片（新标签页，原站可能有声音）"><time>15:15</time></a></div></header>
<div>
<h4 id="s0915-title">21k/s 的圈在左边，不在右边</h4>
<p>蓝圈贴着纵轴，那里读占比为零。沿左侧不同曲线的起点看，副本增多时纯写吞吐反而降低；右边读多的部分才出现明显的扩容收益。</p>
</div>
</div>
</div>
</section>

> **图表校注：** 字幕中对三副本纯读数值的口头描述不清晰，不据此定出数字。论文 Figure 5 的纵轴上限是 90,000，部分曲线超出图框；Table 1 给出的三副本纯读值是 **87,000/s**。现场投影为 Figure 5，圈出的是左端纯写数据；87,000 来自论文表格，不是从屏幕曲线估读。完整实验条件见课程资料 §6。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–17:00 异步、批量与本地读取分别解决什么

第一个办法是让客户端不必等待每个 Put 的结果才提交下一个。客户端可以连续发出第一、第二、第三个请求，让许多操作同时在途。

这样 leader 有机会把一批请求一起处理、一起传输，并用一次稳定存储写入覆盖多个操作。每次昂贵的落盘不再只服务一个请求，所以单位时间内能完成更多操作。

第二个办法针对读取：允许各个服务器直接处理读，不要求每次读都经过 leader。总读负载于是能够分摊。

这两种办法的作用不同。异步与批量提升写路径的利用率；本地读减少跨副本协调。接下来主要研究第二种办法，因为它会改变客户端能观察到什么。

<section class="lecture-slide rag-ppt" id="s1018" aria-labelledby="s1018-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1018-original" title="课堂投影与板书 16:58 · 把两项优化写在曲线旁"><img src="assets/screen/mit-6824-09-t1018.webp" width="1701" height="953" alt="课堂投影与板书 16:58：投影右侧加上异步和任意副本处理读两点" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1018" title="从 16:58 打开原片（新标签页，原站可能有声音）" aria-label="从 16:58 打开原片（新标签页，原站可能有声音）"><time>16:58</time></a></div></header>
<div>
<h4 id="s1018-title">把两项优化写在曲线旁</h4>
<p>右侧第一项是异步，第二项是任一服务器读。前者让许多操作同时在途，为合批创造机会；后者直接把普通读从复制路径上移开。</p>
</div>
</div>
</div>
</section>

> **编者校注：** “一起处理”不是把一批请求变成一个业务原子事务；批内操作仍有确定顺序，不能任意重排同一客户端的请求。

## 读者为什么可能先新后旧？

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–20:00 让 follower 直接读，会看到什么

讲师提出思想实验：在一个基于 Raft 的 KV 服务里，也让任意 follower 直接从本地状态回答 Get。假设 `x` 初始为 0，客户端的 `Put(x,1)` 已经完成，随后又读取 `x`。

<section class="lecture-slide rag-ppt" id="s1125" aria-labelledby="s1125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1125-original" title="课堂板书 18:45 · 先给后续读留一个问号"><img src="assets/screen/mit-6824-09-t1125.webp" width="1701" height="953" alt="课堂板书 18:45：先完成左侧 Put，右侧 Get 留问号" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1125" title="从 18:45 打开原片（新标签页，原站可能有声音）" aria-label="从 18:45 打开原片（新标签页，原站可能有声音）"><time>18:45</time></a></div></header>
<div>
<h4 id="s1125-title">先给后续读留一个问号</h4>
<p>标题仍是当年的 Lab 3 加 read from any peer。左边写从 x=0 开始，Put 有去有回；右边 C 的 Get 只在附近的 F 处折返，没有再去找 L。</p>
</div>
</div>
</div>
</section>

**问：如果 Get 也是 Raft 命令，follower 不应该把它转给 leader 吗？**

答：那当然是一种办法，但这里刻意不这样做。我们正想研究能不能取得读扩展性，所以假设 follower 不联系 leader，也不与其他副本通信，只读取自己的状态。

在这个刻意简化的方案中，读可能返回 1，也可能返回 0：被读的 follower 可能落后，还没有把已经完成的写反映到可读状态里。于是“写已完成，后来读却返回旧值”成为可能。

<section class="lecture-slide rag-ppt" id="s1215" aria-labelledby="s1215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1215-original" title="课堂板书 20:15 · 写已经生效，读者未必追上"><img src="assets/screen/mit-6824-09-t1215.webp" width="1701" height="953" alt="课堂板书 20:15：主旁标 x=1，本地读旁保留 0 与 1 两种候选值" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1215" title="从 20:15 打开原片（新标签页，原站可能有声音）" aria-label="从 20:15 打开原片（新标签页，原站可能有声音）"><time>20:15</time></a></div></header>
<div>
<h4 id="s1215-title">写已经生效，读者未必追上</h4>
<p>L 旁边补出 x=1，右边第一次 Get 的候选答案却是 0 or 1。由此能看出“写已经成功”与“这台从机已把写应用进表”之间的距离。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 学生猜测中出现“可能还没写到 leader 磁盘”；这不能解释一个**已成功完成**的写。正确的反例是读取的 follower 不在所用多数中，或尚未获知提交／完成应用。课堂接下来接受的是“可能读旧值”的结论。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 不仅可能陈旧，还可能先新后旧

现在设第一次 Get 已经读到 1，再发出一次 Get，而且期间没有别的写。第二次是否必然也读到 1？

讲师先考虑五台服务器：第一次读到较新的副本，第二次换到落后的副本，就可能返回 0。客户端不一定始终联系同一台机器，短暂断连、网络问题都可能促成切换。

**问：三台机器不也一样吗？leader 和一个 follower 已有新值，另一个 follower 还落后；先读前者，再读后者即可。**

讲师最后明确认可：三台也可以，五台只是他觉得更容易说明的例子。不能把“五台”当成该反例成立的必要条件。

<section class="lecture-slide rag-ppt" id="s1365" aria-labelledby="s1365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1365-original" title="课堂板书 22:45 · 先得到 1，再退到 0"><img src="assets/screen/mit-6824-09-t1365.webp" width="1701" height="953" alt="课堂板书 22:45：连续两次读从 1 回到 0，旁注 back in time" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1365" title="从 22:45 打开原片（新标签页，原站可能有声音）" aria-label="从 22:45 打开原片（新标签页，原站可能有声音）"><time>22:45</time></a></div></header>
<div>
<h4 id="s1365-title">先得到 1，再退到 0</h4>
<p>第一次回答圈的是 1，下一次在右下方写 0 和 back in time。这里是在演示完全没有会话约束的任意副本读；不是 ZooKeeper 允许同一会话随意倒退。</p>
</div>
</div>
</div>
</section>

所以，完全没有额外约束的本地读取有两个问题：可以读到陈旧数据，也可以让同一个客户端已经观察到的新状态又退回旧状态。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–25:00 正不正确，要先说清楚承诺

这样的读究竟算不算错误，取决于服务承诺的正确性定义。课程到现在一直使用的直觉是“复制系统表现得像一台机器”，线性一致性就是把这个直觉说精确。

对于 KV 操作，要能为观察到的操作安排一个全序，并满足：

1. 即使请求实际并发，仍能把它们解释为按某个顺序执行。
2. 如果操作 A 已经完成，操作 B 才开始，A 必须在顺序中早于 B。
3. 每次读返回该顺序里此前最近一次写的值。

第二条的“真实时间”不是要求所有机器时钟同步，而是尊重调用和返回之间已经确定的先后关系。下面把刚才两个情境画成操作历史，逐个检查。

<span class="lecture-point" id="t1500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）">25:00</a>–28:00 已完成的写不能被后来开始的读忽略

画一个客户端执行 `Put(x,1)` 的时间区间：左端表示发起，右端表示收到完成响应。另一个客户端在这次 Put 已经完成后才开始 Get，却读到 0。

讲师问这是否线性一致。同学指出：由真实时间条件，Put 必须排在 Get 前面；既然没有其他写，Get 就应该读到 1。返回 0 违反了最近写入规则。

因此，这个历史不存在合法的线性化顺序。它与单机直觉也相符：已经确认写好了，之后再读，不该凭空回到此前的值。

<section class="lecture-slide rag-ppt" id="s1665" aria-labelledby="s1665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1665-original" title="课堂板书 27:45 · 先把写完成、再开始读画成两段"><img src="assets/screen/mit-6824-09-t1665.webp" width="1701" height="953" alt="课堂板书 27:45：线性一致性的三条判据与写后读旧值的历史" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1665" title="从 27:45 打开原片（新标签页，原站可能有声音）" aria-label="从 27:45 打开原片（新标签页，原站可能有声音）"><time>27:45</time></a></div></header>
<div>
<h4 id="s1665-title">先把写完成、再开始读画成两段</h4>
<p>右上 C1 的写已经到达右端，C2 的读才开始。红色弯线强调这条不能反转的先后关系；只写过 1，后面的 Get 就不能读到 0。</p>
</div>
</div>
</div>
</section>

这里特意把读者画成另一个客户端。线性一致性里的真实时间约束并不限于同一客户端，跨客户端也必须遵守。

<span class="lecture-point" id="t1680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）">28:00</a>–30:00 两次不重叠的读也不能倒退

第二个历史包含一次写 1、一次读到 1，以及之后一次读到 0。相关操作已经有明确先后，最后一次读不能被安排到第一次读之前。

读到 1，要求写 1 在这次读之前；后来读到 0 又被真实时间限制排在它之后。在没有新的写 0 的情况下，无法让最后一次读仍返回 0。因此这也是不合法的线性一致历史。

<section class="lecture-slide rag-ppt" id="s1755" aria-labelledby="s1755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1755-original" title="课堂板书 29:15 · 第二个叉：把一次读换成两次读"><img src="assets/screen/mit-6824-09-t1755.webp" width="1701" height="953" alt="课堂板书 29:15：两组调用历史都被打红叉，第二组的两次读被划线" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1755" title="从 29:15 打开原片（新标签页，原站可能有声音）" aria-label="从 29:15 打开原片（新标签页，原站可能有声音）"><time>29:15</time></a></div></header>
<div>
<h4 id="s1755-title">第二个叉：把一次读换成两次读</h4>
<p>右上是跨客户的写后读，右下则在第二行多了一次已完成的读。划线的两次读从 1 退到 0，没有后来写 0 可以解释这个结果。</p>
</div>
</div>
</div>
</section>

讲师提醒：如果在当年的 KV 实验里直接允许 follower 本地回答 Get，就可能出现这些结果，而测试目标是 Put/Get 的线性一致性。接下来要寻找一个简单的正确实现方法。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 最直接的办法：让 Get 也进入日志

同学说，若真的只有一台机器执行，顺序就容易理解。复制系统中，一个简单方案是让所有 Get 也经过当前 leader、进入 Raft 日志，再按提交顺序执行。

leader 会变，但日志提供的确定顺序不会因更换 leader 就消失。前一个操作已经成功返回，后一个才发起，那么后一个进入安全执行顺序时，不能跑到前一个之前。读执行时看到的就是该位置之前最近的写。

<section class="lecture-slide rag-ppt" id="s1905" aria-labelledby="s1905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1905-original" title="课堂板书 31:45 · 一种直接的修复：把 Get 也排进日志"><img src="assets/screen/mit-6824-09-t1905.webp" width="1701" height="953" alt="课堂板书 31:45：两个失败例下方写 Get 也走日志" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1905" title="从 31:45 打开原片（新标签页，原站可能有声音）" aria-label="从 31:45 打开原片（新标签页，原站可能有声音）"><time>31:45</time></a></div></header>
<div>
<h4 id="s1905-title">一种直接的修复：把 Get 也排进日志</h4>
<p>底部新增绿色 Get ops go through log。注意红字 Lab 3：这是在给当年的线性一致 KV 找办法，不是在记录 ZooKeeper 普通读实际走的路径。</p>
</div>
</div>
</div>
</section>

**问：所谓匹配真实时间，就是 A 完成以后 B 才开始，则 A 在前，对吗？**

讲师确认，并结合响应来自已经完成的操作来解释。另一个同学确认，当年 Lab 3 的客户端调用是同步的；讲师也作肯定回答。

Raft 论文还讨论了只读优化，但即便不把每次读都写入日志，也需要某种通信和正确性依据，并不是“自认为是 leader 就直接读”。

> **阅读衔接：** 免日志读的权威确认与应用进度见 [L5 共享课程资料 §8.3](#/c/mit-6.824-2021/lec/lec05?v=materials)，本讲不重写 Raft 阅读。

## ZooKeeper 如何保持会话顺序？

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00 ZooKeeper 改变了读的承诺

所有 Get 都经过 leader 的代价是：读容量不能简单地随副本数增长。ZooKeeper 如何得到论文里的高读吞吐？最重要的答案是，它没有对所有操作提供线性一致性。

写仍然是线性一致的：改变状态的操作经过 leader、进入共同顺序，并在各副本按这个顺序执行。普通读则有不同的承诺。

另一个核心保证叫 **FIFO client order**：同一个客户端发出的请求，按照它指定的顺序执行。即使客户端异步发出多个请求，不等待前一个完成，也不能因流水线而把后面的写放到前面。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="课堂板书 35:45 · 现在换问题：ZooKeeper 要求哪些次序"><img src="assets/screen/mit-6824-09-t2145.webp" width="1701" height="953" alt="课堂板书 35:45：ZooKeeper 列出写线性一致与按客户端 FIFO 两项条件" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">现在换问题：ZooKeeper 要求哪些次序</h4>
<p>板书另起一页，第一行限定 linearizable writes，第二行写 FIFO client order。若把第一行的 writes 漏读，就会错误要求所有本地读也尊重所有别人的实时先后。</p>
</div>
</div>
</div>
</section>

这不仅约束写与写，还约束该客户端的读与写之间的关系。下一步要把读的规则说清楚。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00 可以落后，但读到的历史前缀不能缩短

第一，同一客户端后续读取不能忽略自己此前的写，可以概括为“读到自己的写”。如果其他客户端后来又改了这个值，当然可能看到更后的结果；不是永远锁定自己写出的数值。

第二，读观察的是写日志的某个前缀。follower 可以落后，但不能把日志里任意几条挑出来组成一个状态；已应用变化必须遵守共同的写顺序。

第三，对同一个客户端，先后两次读取所观察的前缀不能缩短。读过一个较新的位置，再切换服务器，也不能退回更旧的位置。

因此，另一个客户端已经完成写入，当前读者仍可能读到旧值；但**同一会话**已经看见新值后再退回旧值不被允许。不同客户端各自看到不同的新旧程度，并不自动违反 ZooKeeper 的保证。

<section class="lecture-slide rag-ppt" id="s2325" aria-labelledby="s2325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2325-original" title="课堂板书 38:45 · 陈旧与倒退分别看哪一行"><img src="assets/screen/mit-6824-09-t2325.webp" width="1701" height="953" alt="课堂板书 38:45：下方标同一客户端的写、日志前缀、陈旧和不能往回读" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2325" title="从 38:45 打开原片（新标签页，原站可能有声音）" aria-label="从 38:45 打开原片（新标签页，原站可能有声音）"><time>38:45</time></a></div></header>
<div>
<h4 id="s2325-title">陈旧与倒退分别看哪一行</h4>
<p>读到同一客户此前的写、观察一个日志前缀、no reads from the past 三句要合起来读。旁边的 stale data 提醒：前缀可以比别人短，但这名客户自己的进度不能倒退。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂有一句“绝不允许回到过去”的概括；其范围是这里的同一客户端顺序，不能扩成跨所有客户端的实时读保证，否则又变成前面刻意放弃的性质。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00 “只有写线性一致”是什么意思，以及 zxid 的直觉

**问：如果暂时不看 FIFO，只说写是线性一致的，这句话本身有意义吗？刚才的定义不是同时用了读和写吗？**

讲师请同学先保留这个问题，准备在讨论接口时回来说明。当前先看实现这些次序保证的直觉。

客户端机器上有一个 ZooKeeper 客户库，作用类似实验里的 Clerk。客户端建立 session，并在会话中保存信息。写最终到达 leader，由复制协议确定顺序；论文用 **zxid** 标识事务顺序，可以先把它类比成日志中的有序位置。

<section class="lecture-slide rag-ppt" id="s2505" aria-labelledby="s2505-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2505-original" title="课堂板书 41:45 · 先给写找到共同坐标"><img src="assets/screen/mit-6824-09-t2505.webp" width="1701" height="953" alt="课堂板书 41:45：客户发送 W，leader 日志的 W 由 zxid 标识" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="s2505-title">先给写找到共同坐标</h4>
<p>ZK client 的 W 向右指向 L；日志中 W 下面标 zxid。这里只是把事务次序画成可比较的位置，空白处省略了达成提交的协议。</p>
</div>
</div>
</div>
</section>

讲师画出：写完成后，客户端取得相应 zxid，并记住已经走到哪里。后续读取即使联系另一个副本，也需要维持这个进度下界。

> **编者校注：** 讲师明确把这里称作一种实现草图／推测，不是逐行解读源代码。zxid 是有序事务标识，不应直接当成某个内存数组下标。条件写会返回成功或失败，本身就有可观察结果；73:00–76:00 的版本检查正好说明写序的实际含义，但课堂没有再单独正式回答这个概念问题。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–44:00 zxid 是最低进度，不是要求读取某个历史版本

假设客户端已经完成一条写，随后向落后的 follower 读取。草图中，读请求带上这个已知 zxid。若 follower 的状态还没追到该位置，就不能马上回复；要等自己追上后才能满足这个客户端。

<section class="lecture-slide rag-ppt" id="s2595" aria-labelledby="s2595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2595-original" title="课堂板书 43:15 · 改向 F 读，带去的是最低要求"><img src="assets/screen/mit-6824-09-t2595.webp" width="1701" height="953" alt="课堂板书 43:15：图中从机需先等待相应 zxid，之后才回给客户端" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2595" title="从 43:15 打开原片（新标签页，原站可能有声音）" aria-label="从 43:15 打开原片（新标签页，原站可能有声音）"><time>43:15</time></a></div></header>
<div>
<h4 id="s2595-title">改向 F 读，带去的是最低要求</h4>
<p>短的回程箭头把 zxid 送回客户。更长的横线通到 F，下方写 wait zxid；它要等可读状态达到这个位置，而不是给客户找回那一时刻的精确快照。</p>
</div>
</div>
</div>
</section>

再设另一个客户端完成了更新，而当前客户端还没观察到它。当前客户端随后联系的副本，只要已经达到自己已知的进度，就可能立即作答，不必等待那个未见过的新更新。因此它仍可能返回相对其他客户端而言的旧数据。

这正是两个保证的结合：不能倒退到客户端已经见过的位置之前，却没有要求每次读都追上全局最新提交。

> **编者校注：** 为保证单调读，客户端需要保留的不是“最后一次自己写的 zxid”这么窄的信息，而是已观察到的最高进度；读响应也会推进它。论文 §4.4 的明确描述是响应携带 zxid、重新连接时比较进度，详见课程资料 §5.4。

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–46:00 会话通常粘在一个服务器上，写则最终到 leader

**问：不是说一个 session 通常一直连接同一个服务器吗？**

答：通常如此，但网络断连或故障会让客户端切换服务器，所以仍要处理换机后不能倒退的问题。讲师另外提到负载均衡。

<section class="lecture-slide rag-ppt" id="s2685" aria-labelledby="s2685-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2685-original" title="课堂板书 44:45 · 绿色 W 是后来才有的写"><img src="assets/screen/mit-6824-09-t2685.webp" width="1701" height="953" alt="课堂板书 44:45：三个日志进度不同，蓝色共同前缀之后另有绿色写" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2685" title="从 44:45 打开原片（新标签页，原站可能有声音）" aria-label="从 44:45 打开原片（新标签页，原站可能有声音）"><time>44:45</time></a></div></header>
<div>
<h4 id="s2685-title">绿色 W 是后来才有的写</h4>
<p>左、中日志末尾都增加了绿色 W，右边那台还只有较早的蓝色 W。若当前客户的下界还停在蓝色这一项，普通读可以错过绿色更新，所以底部标 stale。</p>
</div>
</div>
</div>
</section>

**问：leader 返回 zxid 之前，不需要先达成共识吗？**

讲师确认必须等提交，不能把一个未提交写当成已完成的结果交给客户端。刚才的图省略了复制协议内部过程。

**问：论文好像说写也可以发给 follower。**

答：可以先到 follower，但最终仍会转交 leader，进入有序写路径。

> **编者校注：** 论文 §4、§5.1 表示客户端一次连接一个服务器，且实验中连接通常要在断开后才迁移；它还用这种粘性解释故障后的负载不均。不能从课堂一句“负载均衡”推断每个请求都随机换副本。

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）">46:00</a>–48:00 等待提交与“至少到这里”的区别

**问：等待 zxid，是等到这条记录已经提交，而不是只收到一条未提交日志，对吗？**

讲师确认。又有同学指出，客户端既然已经拿到成功写对应的 zxid，这次写应当已经提交。讲师认可这个前提。

**问：客户端特意带了那个 zxid，是不是它本来就要求读取那个旧位置，所以不能算读到陈旧值？**

答：不是。这个数字是下界，意思是“返回的状态至少包含到这里的前缀”；若副本有更多已生效的变化，也可以返回更新的状态。它不是历史快照版本的精确选择器。

> **编者校注：** “客户端知道某项已提交”不能使 follower 未应用的内存状态自动变新。服务仍必须等到可读状态至少应用到所需边界。课堂把接收、提交、应用压缩成“看到 zxid”，这里将三者分开，避免写实现时只检查日志存在。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–50:00 较弱语义还是否适合编程

线性一致性受欢迎，是因为它接近单机编程直觉。ZooKeeper 的读语义显然更复杂，那么这样的系统会不会很难使用，甚至根本不实用？

讲师准备通过论文中的配置发布例子说明：这些规则经过了选择，虽然没有完整线性一致性，仍足以实现很多需要的协调功能。

先暂时忽略 `sync`。论文提供这个操作，让客户端在读之前推动相应服务器追上此前的更新；如果每次读都这么做，会重新付出协调成本，丢掉快读的一部分优势。这里要研究的是不靠每次 `sync` 的程序怎么写。

> **编者校注：** 本片把 `sync` 后读概括为“得到线性一致读”；这里按 2010 论文的语义理解。它仍需处理 leader 权威及先后关系，不是本地清空缓存就能做到，论文实现讨论见课程资料 §5.4。

## 一组配置能不能逐项读取？

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–53:00 ready 文件：先发布内容，再发布可用标志

假设应用选出一个新的 master，要更新配置：先删除 `ready`，再写配置文件 `f1`、`f2`，最后重新创建 `ready`。这些是同一个写者顺次发出的操作。

<section class="lecture-slide rag-ppt" id="s3075" aria-labelledby="s3075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3075-original" title="课堂板书 51:15 · 单个发布者先把标志拿掉"><img src="assets/screen/mit-6824-09-t3075.webp" width="1701" height="953" alt="课堂板书 51:15：发布者依次删标志、写两份配置、重建标志" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3075" title="从 51:15 打开原片（新标签页，原站可能有声音）" aria-label="从 51:15 打开原片（新标签页，原站可能有声音）"><time>51:15</time></a></div></header>
<div>
<h4 id="s3075-title">单个发布者先把标志拿掉</h4>
<p>只看 Write order 一列：删除 ready，写 f1、f2，再创建 ready。若在中间失败，这一轮就没有最后那次发布；这些步骤本身不是一个多节点事务。</p>
</div>
</div>
</div>
</section>

另一个客户端先检查 `ready` 是否存在，存在时再读取 `f1`、`f2`。讲师先限定一种情况：读者观察到的是这一次更新完成后新创建的 `ready`。

那么，它后面读取 `f1`，是否可能仍然看到早于这轮配置更新的值？有人先提到 watch，讲师说暂时先不讨论通知，先只分析已经观察到新 `ready` 的情况。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="课堂板书 52:15 · 读者先查标志，再取文件"><img src="assets/screen/mit-6824-09-t3135.webp" width="1701" height="953" alt="课堂板书 52:15：右列先检查 ready，再读 f1、f2" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">读者先查标志，再取文件</h4>
<p>Read order 下面先写 exists(ready)，后面才是 read f1、read f2。若能确定看到的是左边刚建的标志，这三次观察就不能倒回创建以前。</p>
</div>
</div>
</div>
</section>

同学回答，FIFO 与顺序保证会阻止这种倒退。观察到发布标志，意味着已经观察到至少包含这次创建操作的写前缀。

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）">53:00</a>–56:00 学生指出了 ready 例子隐含的前提

写序中，`f1`、`f2` 的更新在创建 `ready` 之前。读者如果确实看到了这次创建，那么之后不能退回更短的前缀；在没有后续更新干扰的这个例子中，后面的读就会看到这轮配置。

<section class="lecture-slide rag-ppt" id="s3225" aria-labelledby="s3225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3225-original" title="课堂板书 53:45 · 这条弯线暗含了哪项前提"><img src="assets/screen/mit-6824-09-t3225.webp" width="1701" height="953" alt="课堂板书 53:45：新建标志与检查标志之间画出弯箭头" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3225" title="从 53:45 打开原片（新标签页，原站可能有声音）" aria-label="从 53:45 打开原片（新标签页，原站可能有声音）"><time>53:45</time></a></div></header>
<div>
<h4 id="s3225-title">这条弯线暗含了哪项前提</h4>
<p>从 create 到 exists 的弯箭头把两次操作配成了一对。问题是 exists 只回答存在与否；只看 true，还无法证明它观察的是这次 create。</p>
</div>
</div>
</div>
</section>

讲师据此说明：这些读规则对配置服务很有用，即使读可以陈旧，也不是随意返回互不关联的历史。

**问：但 `ready` 在删除之前也存在。检查存在只得到 true，怎么知道看到的就是最后那次 create，而不是之前那个 ready？**

讲师先重述写序和“不倒退”，同学继续指出这个前提问题。讲师随后认可这是另一种必须处理的情境，转向通知机制。

> **编者校注：** 这里保留课堂真实的追问。`exists=true` 本身确实不能区分两个发布世代，不能静默把它改写成“必然读到本轮发布”。没有这项前提，前面的局部推理不完整。

<span class="lecture-point" id="t3360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）">56:00</a>–58:00 真正危险的是读到一半时配置换代

现在换一个交错：读者先观察到旧 `ready`，读完旧 `f1`；随后新 master 删除 `ready`、改写 `f1`、改写 `f2`、重建 `ready`；最后读者继续读取 `f2`。

如果最后读到新 `f2`，它手里就混合了两代配置。这不一定是日志前缀倒退，因为读者一直在向前走，却仍不是应用需要的完整配置。

<section class="lecture-slide rag-ppt" id="s3465" aria-labelledby="s3465-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3465-original" title="课堂板书 57:45 · 把发布插到两次读取之间"><img src="assets/screen/mit-6824-09-t3465.webp" width="1701" height="953" alt="课堂板书 57:45：读者两次读之间留出空隙，写者在此期间换代" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3465" title="从 57:45 打开原片（新标签页，原站可能有声音）" aria-label="从 57:45 打开原片（新标签页，原站可能有声音）"><time>57:45</time></a></div></header>
<div>
<h4 id="s3465-title">把发布插到两次读取之间</h4>
<p>新图把读者 R 移到前面：先看到 ready、读 f1。右侧虚线所跨过的间隔，恰好能让左边 W 完整跑完一轮；最后的 read f2 就可能属于下一代。</p>
</div>
</div>
</div>
</section>

为解决这个问题，读者检查 `ready` 时要同时设置 watch。新 master 删除 `ready`，会触发这个 watch，使读者知道正在使用的配置已失效。

watch 的作用不是自动修正已经读到的数据，而是给客户端一个及时停止使用这组数据、重新开始的信号。

<span class="lecture-point" id="t3480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）">58:00</a>–61:00 通知必须先于后续新状态的可见性

讲师解释通知与读取之间的次序，同时在图上调整读请求的位置。同学追问：准确的规则到底是什么？通知是必须在服务器写入 `f1` 以前发出，还是只需要在客户端看见新值以前送达？

<section class="lecture-slide rag-ppt" id="s3525" aria-labelledby="s3525-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3525-original" title="课堂板书 58:45 · 关注的是删除 ready 这件事"><img src="assets/screen/mit-6824-09-t3525.webp" width="1701" height="953" alt="课堂板书 58:45：检查 ready 同时注册 watch，删除引出通知" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3525" title="从 58:45 打开原片（新标签页，原站可能有声音）" aria-label="从 58:45 打开原片（新标签页，原站可能有声音）"><time>58:45</time></a></div></header>
<div>
<h4 id="s3525-title">关注的是删除 ready 这件事</h4>
<p>exists 后面已补 watch=true，左边 delete(ready) 拉出 notification。先确认注册点与触发点：监听的是标志的失效，而不是给每个配置字段各加一个事务。</p>
</div>
</div>
</div>
</section>

最后明确的规则是：删除 `ready` 产生的通知，必须在**这个客户端看到删除之后的新状态**之前交给它。因此不能先向它展示新配置，再补发“旧配置已失效”的通知。

如果两个读取都只看到了旧配置，之后才收到通知，这次读取没有混代问题。如果读到一半收到通知，就知道已经不能把先前读到的部分继续当作一套有效配置。

<section class="lecture-slide rag-ppt" id="s3615" aria-labelledby="s3615-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3615-original" title="课堂板书 60:15 · 通知线落在 f1 和 f2 之间"><img src="assets/screen/mit-6824-09-t3615.webp" width="1701" height="953" alt="课堂板书 60:15：从删除引出的通知到达读者两次读取之间" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3615" title="从 60:15 打开原片（新标签页，原站可能有声音）" aria-label="从 60:15 打开原片（新标签页，原站可能有声音）"><time>60:15</time></a></div></header>
<div>
<h4 id="s3615-title">通知线落在 f1 和 f2 之间</h4>
<p>横箭头指向读者的虚线，旁边另一条线下弯到 read f2。要比较的是读者先看见通知还是先看见后续新状态，不是整组服务器先后何时收到这些包。</p>
</div>
</div>
</div>
</section>

有人问通知是不是也像写。讲师使用写序位置来帮助理解，但接下来澄清：watch 本身不是一条普通的写操作。

> **编者校注：** 字幕中出现“通知在 write f1 之前”等不完整表述；60 分钟附近的追问明确补出了 **visible**。这里约束的是客户端可见顺序，不是要求所有服务器暂停后续写、等待每个客户端确认通知。板书将通知线引到两次读之间，随后画出返回 exists 的大弧线。线条的高度是示意，不代表写方需要停下来等读者。

<span class="lecture-point" id="t3660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）">61:00</a>–63:00 收到通知以后，整组重读

**问：watch 是一个写吗？它不是本地的吗？**

讲师澄清它不是写；服务在处理相关写变化时，按照相应顺序处理本地 watch 和通知。具体实现刚才只是在做直觉解释，重要的是通知次序保证。

<section class="lecture-slide rag-ppt" id="s3765" aria-labelledby="s3765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3765-original" title="课堂板书 62:45 · 大弧线回到 exists，而不是只回到 f2"><img src="assets/screen/mit-6824-09-t3765.webp" width="1701" height="953" alt="课堂板书 62:45：通知触发整组重读，弧线返回检查标志与注册处" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3765" title="从 62:45 打开原片（新标签页，原站可能有声音）" aria-label="从 62:45 打开原片（新标签页，原站可能有声音）"><time>62:45</time></a></div></header>
<div>
<h4 id="s3765-title">大弧线回到 exists，而不是只回到 f2</h4>
<p>右边加了 restart，回环越过旧的 read f1，指向最上方检查 ready 的那一步。旧的半组作废，重试时还得重新登记一次性 watch。</p>
</div>
</div>
</div>
</section>

若客户端已经读完 `f1`，这时收到 `ready` 被删除的通知，该怎么办？同学回答，重新开始。另一位同学追问：连先前的 `f1` 也要重读吗？讲师回答，是的，整个过程重新开始。

所以，这套规则确实使客户端程序比单机直觉复杂一点，但仍然能够工作。客户端理解何时结果失效、何时必须重试，才能把较弱的存储语义组合成所需的应用行为。类似“发现条件改变，回到开头”的模式，在其他协调配方里也会出现。

## 怎样通过版本号竞争一次更新？

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–65:00 协调服务还需要帮助应用竞争角色

到目前为止，我们看到了一个权衡：削弱读的一致性承诺，换取吞吐和扩展性，再用谨慎设计的 API 支持正确应用。

接下来转向协调本身。此前 VMware FT 论文里的 test-and-set 是一个例子：两个参与者可能都想成为 primary，但竞争操作只能让一个获胜，避免脑裂。

<section class="lecture-slide rag-ppt" id="s3885" aria-labelledby="s3885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3885-original" title="课堂板书 64:45 · 回到最早的仲裁需求"><img src="assets/screen/mit-6824-09-t3885.webp" width="1701" height="953" alt="课堂板书 64:45：用 VM-FT 的 test-and-set 作为协调服务例子" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3885" title="从 64:45 打开原片（新标签页，原站可能有声音）" aria-label="从 64:45 打开原片（新标签页，原站可能有声音）"><time>64:45</time></a></div></header>
<div>
<h4 id="s3885-title">回到最早的仲裁需求</h4>
<p>Coordination service 下面列 VM-FT 和 test-and-set。若两台机器分别以为自己能接管，仲裁接口必须给出单一胜者，不能只让两边各读一次状态。</p>
</div>
</div>
</div>
</section>

如果把课堂的复制 KV 服务当成通用协调服务，只有 Put/Get 是否就能方便地做这件事？讲师准备写一个最直接的尝试，检查哪里出问题。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–68:00 两个线性一致调用，不等于一个原子竞争操作

一个客户端先把自己的 IP 写进 `master`，再读取 `master`；如果读到自己的 IP，就开始当 master。

<section class="lecture-slide rag-ppt" id="s3975" aria-labelledby="s3975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3975-original" title="课堂板书 66:15 · 这段两行程序能选出唯一的主吗"><img src="assets/screen/mit-6824-09-t3975.webp" width="1701" height="953" alt="课堂板书 66:15：Put 自己地址，然后 Get 检查并开始当主" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=3975" title="从 66:15 打开原片（新标签页，原站可能有声音）" aria-label="从 66:15 打开原片（新标签页，原站可能有声音）"><time>66:15</time></a></div></header>
<div>
<h4 id="s3975-title">这段两行程序能选出唯一的主吗</h4>
<p>先 Put，把自己的地址写进 master；后 Get，读到自己便 act as leader。即使每个操作都像单机那样执行，空白处仍能插入别人的下一次写。</p>
</div>
</div>
</div>
</section>

**问：这能保证只有一个 master 吗？**

同学指出 Put 与 Get 之间没有整体原子性。两个客户端可以交错执行，先让 A 写入并读到 A，再让 B 写入并读到 B。它们各自都认为成功，最后有两个 master。

<section class="lecture-slide rag-ppt" id="s4095" aria-labelledby="s4095-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4095-original" title="课堂板书 68:15 · 左边的括号是应用想要的原子范围"><img src="assets/screen/mit-6824-09-t4095.webp" width="1701" height="953" alt="课堂板书 68:15：Put 与 Get 被括起来，底部标两个主" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4095" title="从 68:15 打开原片（新标签页，原站可能有声音）" aria-label="从 68:15 打开原片（新标签页，原站可能有声音）"><time>68:15</time></a></div></header>
<div>
<h4 id="s4095-title">左边的括号是应用想要的原子范围</h4>
<p>下方写了 2 leaders。让 A 完成括号内两步，开始工作，再让 B 完成同样两步即可；B 的成功不会自动把已经离开的 A 叫停。</p>
</div>
</div>
</div>
</section>

问题不在单个 Put/Get 是否线性一致，而在 API 没有直接提供这次角色竞争所需的条件更新。讲师提到只靠读写也能研究复杂的互斥算法，例如 bakery algorithm，但这不是在分布式服务里最直接的办法。

协调服务还有另一个需求：应用想知道参与者是否失联，例如当前 master 不再活动时，需要触发重新选择。ZooKeeper 的接口同时针对原子竞争和成员状态变化提供帮助。

> **编者校注：** 不能把这里概括为“只要是线性一致的 Put/Get，就不可能构造任何互斥算法”。课堂实际否定的是这个简单方案，并强调附加原语的便利性；也不能把超时当作物理宕机的证明。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–71:00 znode、会话和顺序编号

ZooKeeper 的命名空间像树：一个应用占据一个子树，下面放参与者、地址、角色等小块配置数据。

<section class="lecture-slide rag-ppt" id="s4155" aria-labelledby="s4155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4155-original" title="课堂板书 69:15 · 从一棵小树读出三个参与者"><img src="assets/screen/mit-6824-09-t4155.webp" width="1701" height="953" alt="课堂板书 69:15：应用父节点、三个子节点与 v# 标记" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4155" title="从 69:15 打开原片（新标签页，原站可能有声音）" aria-label="从 69:15 打开原片（新标签页，原站可能有声音）"><time>69:15</time></a></div></header>
<div>
<h4 id="s4155-title">从一棵小树读出三个参与者</h4>
<p>上面的路径属于一个应用，下面挂着三个子节点。m1、m2 下面的 v# 是各自的数据版本；它并不是整个服务共同的事务坐标。</p>
</div>
</div>
</div>
</section>

普通节点会持续存在，直到应用主动删除。ephemeral 节点与创建它的 session 关联；若会话结束，或系统因长时间收不到活动而判定会话过期，节点会自动删除。即使原因只是网络分区，而不是进程真正退出，也可能发生这种情况。

创建时还可以使用 sequential 标志，让服务器在名字后面附上递增序号。在同一父节点下，后来的顺序节点得到更大的编号。这对为竞争者排队很有用。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="课堂板书 70:45 · 节点寿命和名称后缀是两件事"><img src="assets/screen/mit-6824-09-t4245.webp" width="1701" height="953" alt="课堂板书 70:45：第三个节点被划去，右侧列 regular、ephemeral、sequential" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">节点寿命和名称后缀是两件事</h4>
<p>m3 被绿色叉划掉，演示临时节点可以随会话结束而消失。右上又把 sequential 与另外两词并列；它在接口中是可组合的命名标志。</p>
</div>
</div>
</div>
</section>

讲师开始列 API：`create` 接收路径、数据和标志；`delete` 除路径外还接收版本；`exists` 可以同时设置 watch。版本号与通知都会在协调程序中发挥作用。

> **编者校注：** 课堂口头列作“三种节点”；论文的精确定义是 regular／ephemeral 两种生命周期，外加可组合的 sequential 标志。**名字中的序号**与**内容更新的版本号**也不是同一个字段。

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–73:00 用版本化更新实现计数器

接着有 `getData`、`setData`、`getChildren`，以及前面提到的 `sync`。关键能力是读取数据时能取得版本，更新时要求版本仍匹配。

<section class="lecture-slide rag-ppt" id="s4305" aria-labelledby="s4305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4305-original" title="课堂板书 71:45 · 板书这里真的把 v# 写在了 getData 后面"><img src="assets/screen/mit-6824-09-t4305.webp" width="1701" height="953" alt="课堂板书 71:45：znode API 清单，getData 与 setData 的版本位置可辨" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4305" title="从 71:45 打开原片（新标签页，原站可能有声音）" aria-label="从 71:45 打开原片（新标签页，原站可能有声音）"><time>71:45</time></a></div></header>
<div>
<h4 id="s4305-title">板书这里真的把 v# 写在了 getData 后面</h4>
<p>右侧 API 列表可直接核对：getData 一行手写 p、v#。这是需要校正的板书简写；论文中读操作的第二个参数是 watch，预期版本用于 setData、delete。</p>
</div>
</div>
</div>
</section>

讲师给出计数器的循环思路：读出当前值 `x` 与版本 `v`，尝试把值设为 `x+1`，但要求当前版本仍为 `v`；成功就结束，失败则重新读取后再试。

<section class="lecture-slide rag-ppt" id="s4395" aria-labelledby="s4395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4395-original" title="课堂板书 73:15 · 读出 x 和 v，提交 x+1 和 v"><img src="assets/screen/mit-6824-09-t4395.webp" width="1701" height="953" alt="课堂板书 73:15：计数器循环取出值与版本，条件写成功才 break" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4395" title="从 73:15 打开原片（新标签页，原站可能有声音）" aria-label="从 73:15 打开原片（新标签页，原站可能有声音）"><time>73:15</time></a></div></header>
<div>
<h4 id="s4395-title">读出 x 和 v，提交 x+1 和 v</h4>
<p>在循环里，右边的 v 没有加一：交给 SetData 的是刚才读到的预期版本。只有数值 x 由客户先加一；服务决定比较是否通过。</p>
</div>
</div>
</div>
</section>

`setData` 不是“先无条件写入，再告诉我版本是否相同”，而是在有序更新处检查版本；不匹配就不执行该次数据修改。

> **接口校注：** 71 分钟附近字幕把 `getData` 的参数记成路径和版本，板书也确实列作 `getData(p, v#)`；论文 §2.2 是 **`getData(path, watch)`**，版本随数据及元数据返回。`setData(path,data,version)` 才把期望版本作为条件。课堂算法的意思由随后对返回 `(x,v)` 的说明确定。

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）">73:00</a>–76:00 两个客户端同时加一，为什么不会丢一次

假设两个客户端同时读到值 0、版本 0。它们都请求把值写成 1，并要求版本仍为 0。

<section class="lecture-slide rag-ppt" id="s4485" aria-labelledby="s4485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4485-original" title="课堂板书 74:45 · 两个客户提出同样的条件"><img src="assets/screen/mit-6824-09-t4485.webp" width="1701" height="953" alt="课堂板书 74:45：两个 Get 同读零版本，两个 Set 都要求版本零" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4485" title="从 74:45 打开原片（新标签页，原站可能有声音）" aria-label="从 74:45 打开原片（新标签页，原站可能有声音）"><time>74:45</time></a></div></header>
<div>
<h4 id="s4485-title">两个客户提出同样的条件</h4>
<p>右上两列都从 x=0、v=0 起步，准备把值设成 1。底下从 v 画到 SetData 最后一个参数的连线，正是两个竞争者互相排斥的依据。</p>
</div>
</div>
</div>
</section>

**问：两个请求能都成功吗？**

同学回答不能，因为其中一个会遇到版本不匹配。讲师继续追问：为什么一定有先后？答案是写操作线性一致，要进入一个共同顺序。

设第一个请求先执行，版本匹配，所以把值改成 1，同时提升版本。第二个再执行时，当前版本已不是 0，因此失败。第二个客户端回到循环开头，读到新的值和版本，再尝试把 1 改成 2。

最终两个成功的增量得到 2，而不是两个客户端都认为自己加过一、结果却仍为 1。读可能陈旧，竞争可能发生，但条件更新会拒绝不再成立的前提。

<section class="lecture-slide rag-ppt" id="s4575" aria-labelledby="s4575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4575-original" title="课堂板书 76:15 · 最后写下 2，不能靠两个旧请求同时成功"><img src="assets/screen/mit-6824-09-t4575.webp" width="1701" height="953" alt="课堂板书 76:15：两个客户竞争，下方写最终结果 2" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4575" title="从 76:15 打开原片（新标签页，原站可能有声音）" aria-label="从 76:15 打开原片（新标签页，原站可能有声音）"><time>76:15</time></a></div></header>
<div>
<h4 id="s4575-title">最后写下 2，不能靠两个旧请求同时成功</h4>
<p>右上箭头挑出先排进写序的那一个。下方的 2 还隐含另一次读和条件写：失败者重读 1，用新版本再申请写入 2。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 这说明安全性，不保证某个竞争者有限次重试后必然成功；高竞争下可能反复失败。课堂的循环也只展示明确成功／版本冲突，不是一次完整的网络超时重试协议。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–79:00 本讲止于计数器，锁留到以后

讲师把这个模式与 lock-free 编程联系起来：先乐观读取，条件更新，遇到竞争就重试。由于时间不够，他表示锁的配方留到后面讨论，本次没有展开论文中的简单锁与无惊群锁算法。

总结来看，ZooKeeper 是一种成功的协调服务设计。它没有给所有读提供线性一致性，却仍可用来管理成员、当前 primary 等重要配置；正确使用精心设计的 API，仍可以得到应用所需的协调效果。

较弱一致性与接口设计结合，带来较高吞吐。后续课程还会看到其他系统如何放松某些保证，换取性能或在分区中的可用性。

<section class="lecture-slide rag-ppt" id="s4755" aria-labelledby="s4755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4755-original" title="课堂板书 79:15 · 最后一页把一致性、接口和性能连起来"><img src="assets/screen/mit-6824-09-t4755.webp" width="1701" height="953" alt="课堂板书 79:15：总结页以箭头串起较弱一致性、API、配置和性能" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4755" title="从 79:15 打开原片（新标签页，原站可能有声音）" aria-label="从 79:15 打开原片（新标签页，原站可能有声音）"><time>79:15</time></a></div></header>
<div>
<h4 id="s4755-title">最后一页把一致性、接口和性能连起来</h4>
<p>中间 Weaker consistency 的箭头指向 API，再引到 Configuration 和 high performance。它总结的是读语义与接口的配合；板书没有在这里展开排队锁。</p>
</div>
</div>
</div>
</section>

> **范围校注：** “以后讲”是本片中的安排，不把它补成 L9 已有内容，也不据此改写 2021 L10 的嘉宾课身份。讲义中锁的部分在本讲课程资料 §3 独立精读。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–81:00 课后问答：版本号能修复刚才的 test-and-set 吗

正式讲授结束，有其他安排的同学可以离开，讲师继续答疑。

**问：能回到刚才那个错误的 test-and-set 例子吗？加入版本条件以后，可以解决它吗？**

讲师回答可以，原本计划接下来就是讲如何利用这些条件写来构造所需原语。刚才的计数器已经展示了关键性质：并发请求不会都基于同一个旧版本成功。

<section class="lecture-slide rag-ppt" id="s4845" aria-labelledby="s4845-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4845-original" title="课堂板书 80:45 · 课后给循环多画了一道括号"><img src="assets/screen/mit-6824-09-t4845.webp" width="1701" height="953" alt="课堂板书 80:45：课后在读与条件写旁补括号表示一个读改写尝试" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4845" title="从 80:45 打开原片（新标签页，原站可能有声音）" aria-label="从 80:45 打开原片（新标签页，原站可能有声音）"><time>80:45</time></a></div></header>
<div>
<h4 id="s4845-title">课后给循环多画了一道括号</h4>
<p>回到计数器页后，讲师在 GetData 和条件 SetData 左侧补了一道竖括号。它表示应用希望整体生效的读改写；版本不匹配时这次尝试不能算成功。</p>
</div>
</div>
</div>
</section>

**问：这种要反复重试的编程方式，比使用锁更高效吗？竞争大时，不还是一直重复操作吗？**

讲师说，test-and-set 失败的竞争者同样可能需要重试；在乐观／无锁风格中，竞争少时没有多少重试，竞争多时会产生较多重试。实际算法通常会仔细设计 backoff，不会永远立即重试。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=HYTDDLo2vSE&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–82:50 课后问答：重点是表达能力，不是宣称无锁永远更快

同学继续追问，标准锁在竞争大时也要等待，那这里的收益究竟是什么。

讲师解释，计数器例子隐含地完成了一次受条件保护的更新。如果用 ZooKeeper API 写一个最简单的锁，也会有大量竞争；论文还介绍了避免 herd effect，也就是避免所有等待者同时被唤醒争抢的更聪明的锁。那是他希望之后继续讲的内容。

本次最重要的结论，是这些原语能表达条件竞争和这类乐观更新，而当年实验的简化 Put/Get 接口没有直接提供这样的便利性。不能从这段问答得出“无锁总比有锁高效”的结论。

同学致谢，讲师询问还有没有问题，录像字幕结束。

> **末尾边界：** 最后一条字幕结束于 82:52.159，比元数据片长 82:50 多 2.159 秒；本页最后标题止于片长，保留末尾可辨认问答，不裁改原始字幕。

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 9: Zookeeper*，视频 ID `HYTDDLo2vSE`；频道 MIT 6.824: Distributed Systems；上传日期 2021-03-18。全部 2239 条英文原语言 ASR 通过不改写 cue 文本的分钟阅读稿顺序读取；本页为中文自主译述，合并口头重复，保留实质推导、追问及当场修正。
- [2021 讲义 l-zookeeper.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-zookeeper.txt)、[ZooKeeper FAQ](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper-faq.txt) 全文已读。讲义首行原样写“6.824 2020 Lecture 8”，不能用这个遗留标题替代录像年份和编号。课程自有文字依[网站许可](https://creativecommons.org/licenses/by/3.0/us/)署名；不把网站许可外推到外链材料。
- Patrick Hunt、Mahadev Konar、Flavio P. Junqueira、Benjamin Reed，*ZooKeeper: Wait-free coordination for Internet-scale systems*，USENIX ATC 2010，PDF 1–14 全文及图表已读；[课程资料](#/c/mit-6.824-2021/lec/lec09?v=materials)提供自主精读。
- 视频 CC Attribution 标签来自本视频独立元数据，具体版本未明。已对照录像中的现场投影与书写；未逐段核音。起始无字幕和句内识别错误不能凭文本验证消除。

- **课堂画面：** [MIT 6.824: Distributed Systems · Spring 2021 原片](https://www.youtube.com/watch?v=HYTDDLo2vSE)，Frans Kaashoek。按板书变化选取画面，裁去桌面、工具栏等无关区域，遮去会议头像、姓名及覆盖窗口；原片中已被遮挡的笔迹不补画。时间链接定位采样秒，不是换页时刻。现场投影的论文图表归各论文作者；视频标注 CC Attribution，不推定具体版本。
