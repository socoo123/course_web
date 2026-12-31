---
title: 并行训练（二）· 一台机器之外，怎样用好整座数据中心
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 8: Parallelism · 4 月 22 日
video: Stanford Online · 6-cXp-aOmdg · 80:10
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 讲述据英文字幕，画面据官方预览抽样。小节时间不代表翻页；未核音。时间缺口及疑词见末节。
---

# 并行训练（二）· 课堂逐段整理译稿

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
</style>

## 给你一群 GPU，先看看它们怎样连在一起

<div id="intro" tabindex="-1">

### 00:05–01:18　训练一个大模型，为什么会同时用四种并行？

</div>

上次 Percy 带大家看了并行计算底下的那些机制。今天轮到我讲我喜欢的部分：真要用一大群机器去训练一个大语言模型，到底会碰上哪些麻烦？当中有重要的原理，也有不少有意思的细节。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 从单个算子转向一次完整的训练"><img src="assets/slides/cs336-08-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：第 8 讲封面，Parallelism basics，Tatsu H" /></figure>
<span lang="en">Lecture 8 · Parallelism basics</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=20" title="从 00:20 打开原片（新标签页，原站可能有声音）" aria-label="从 00:20 打开原片（新标签页，原站可能有声音）"><time>00:20</time></a></span></div></header>
<div>
<h4 id="p01-title">从单个算子转向一次完整的训练</h4>
<p>这讲的观察单位从一张卡扩大到一组互连的设备。00:20 的预览是教室远景，投影上能辨认本页；这里展示的是讲义原页。</p>
</div>
</div>
</div>
</section>

> **怎样对照**　正文沿讲述顺序整理。小标题是字幕时间；每张图下的「预览约」是视频里见到相应画面的一个采样点。点页码可看学校 PDF。竖线内是读图译注或标明的编者说明。

我们一路讲到最后，会碰到一张写着「四维并行」的图。意思是四种办法能一块儿用。其实今天提到的还不止四种。规模到了最大的那一档，你往往真得把其中大半都用上。为什么一种不够？

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 从系统限制倒推方案"><img src="assets/slides/cs336-08-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：三个问题：训练的复杂性、并行方法的组合、大规模训练的实际布局" /></figure>
<span lang="en">Outline and goals</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=70" title="从 01:10 打开原片（新标签页，原站可能有声音）" aria-label="从 01:10 打开原片（新标签页，原站可能有声音）"><time>01:10</time></a></span></div></header>
<div>
<h4 id="p02-title">从系统限制倒推方案</h4>
<p>先找限制，再看一种办法解决什么、给下一种办法留下什么问题。最后拿公开训练配置回来对照，不只认缩写。</p>
</div>
</div>
</div>
</section>

作业里你们也会碰见这种判断：给定一个网络拓扑，再给定一个模型，怎么拆最合算？课的最后我会挑一些近年公开过细节的训练实例，看看这些办法究竟怎样用到了一起。

<div id="limits" tabindex="-1">

### 01:18–02:39　单卡有两道不同的上限

</div>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 先把网络和算法分开看"><img src="assets/slides/cs336-08-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：三部分依次是网络基础、并行训练方法和大规模扩展" /></figure>
<span lang="en">Networks, parallel training, scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=80" title="从 01:20 打开原片（新标签页，原站可能有声音）" aria-label="从 01:20 打开原片（新标签页，原站可能有声音）"><time>01:20</time></a></span></div></header>
<div>
<h4 id="p03-title">先把网络和算法分开看</h4>
<p>第一部分只回顾后面会用到的通信动作。第二部分换着轴切分，第三部分再把设备和方法配在一起。</p>
</div>
</div>
</div>
</section>

开头我会走得快一点，集合通信和网络的基本概念有一部分已经见过。先想想，我们费这么大劲去拼多机多卡，究竟想突破什么限制？

第一道是计算。你想同时动用的算力，一颗芯片拿不出来。那就多找些机器，把它们连起来。最快的一批超级计算机已经能到每秒百亿亿次浮点运算的量级，单张 GPU 离这个数还远得很。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 一颗芯片和一套系统不是同一个量级"><img src="assets/slides/cs336-08-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：左图是芯片计算能力的演进，右图比较超级计算机的性能增长" /></figure>
<span lang="en">Scaling limits · Compute</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=110" title="从 01:50 打开原片（新标签页，原站可能有声音）" aria-label="从 01:50 打开原片（新标签页，原站可能有声音）"><time>01:50</time></a></span></div></header>
<div>
<h4 id="p04-title">一颗芯片和一套系统不是同一个量级</h4>
<p>两边的范围不同。右图纵轴跨过多个数量级，比较系统所能动用的算力；不能从曲线高度直接推出单卡训练速度。</p>
</div>
</div>
</div>
</section>

第二道是容量。模型长大以后，即使肯等，一张卡上也放不下它。你得想办法把它拆成能装下的小块。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 多等一会儿解决不了装不下的问题"><img src="assets/slides/cs336-08-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：纵轴以十亿计参数量，横轴按年份标出一系列语言模型" /></figure>
<span lang="en">Scaling limits · Memory</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）" aria-label="从 02:00 打开原片（新标签页，原站可能有声音）"><time>02:00</time></a></span></div></header>
<div>
<h4 id="p05-title">多等一会儿解决不了装不下的问题</h4>
<p>这里画的是参数个数增长。每个参数在训练中对应多少存储，要等后面把梯度和优化器也列出来才知道。</p>
</div>
</div>
</div>
</section>

一旦让许多机器上的许多张卡合作，就得区别两种链路。**节点内**的连接通常很快，有些特别费通信的算法还能用；出了机器，**节点间**带宽就紧张得多。跨过去的那些工作必须让传输量适应链路。两边都得用，不是选了其中一种就行。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 先看一台机器里面，再看它怎样出去"><img src="assets/slides/cs336-08-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：八张 GPU 下连 NVSwitch，上经 PCIe 等通路连接 CPU 与网络适配器" /></figure>
<span lang="en">Multiple GPUs and multiple machines</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=140" title="从 02:20 打开原片（新标签页，原站可能有声音）" aria-label="从 02:20 打开原片（新标签页，原站可能有声音）"><time>02:20</time></a></span></div></header>
<div>
<h4 id="p06-title">先看一台机器里面，再看它怎样出去</h4>
<p>沿下排读，卡之间有专用高速互连；沿上方读，网卡、主机连接又是另一条路径。把一组常常要互相等的卡放在哪边，会影响后面每一次同步。</p>
</div>
</div>
</div>
</section>

<div id="collective" tabindex="-1">

### 02:39–03:58　今天怎样给通信记账？

</div>

我们不会追一个一个网络包。以后我说「这个算法要多少通信」，通常是说得做一次全归约，或者得把分散的数据收集起来。想把这些动作实现得足够快，最终当然要钻到硬件里去；今天在算法这层，把集合通信当作基本操作就好。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 先看最后谁手里有什么"><img src="assets/slides/cs336-08-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：四个参与者在全归约、广播、归约、全收集、归约分散前后的数据分布" /></figure>
<span lang="en">Collective communication</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=190" title="从 03:10 打开原片（新标签页，原站可能有声音）" aria-label="从 03:10 打开原片（新标签页，原站可能有声音）"><time>03:10</time></a></span></div></header>
<div>
<h4 id="p07-title">先看最后谁手里有什么</h4>
<p>归约把同位置的数合起来，结果可以只给一方，也可以给所有人。广播把一方的内容发给大家；全收集把各人不同的片拼齐；归约分散则让每人只留下合并结果的一段。</p>
</div>
</div>
</div>
</section>

上次 Percy 讲过一个等价关系，请一定记着。左边是一整个 all-reduce。右边先做 reduce-scatter，把结果各自归到不同设备；再做 all-gather，把这些结果片收齐。后面有个算法，原先用左边那一下，我们会把它换成右边这两下。在我们要比较的那种成本上，它俩一样。于是有件看起来额外做了的事，居然不用多付这笔钱。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 中间那个对角线状态很有用"><img src="assets/slides/cs336-08-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：左侧每卡得到完整和；中间四卡各得一段和；右侧把四段拼齐" /></figure>
<span lang="en">All-reduce = reduce-scatter + all-gather</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=200" title="从 03:20 打开原片（新标签页，原站可能有声音）" aria-label="从 03:20 打开原片（新标签页，原站可能有声音）"><time>03:20</time></a></span></div></header>
<div>
<h4 id="p08-title">中间那个对角线状态很有用</h4>
<p>例如第 0 段先把 A₀、B₀、C₀、D₀ 相加。此时只有一个位置持有这段和。若每张卡都要全向量，再把各段收齐。后面会在两步之间插一次更新。</p>
<p>图首行文字简写为 Reduce；按四列输出和讲述，此处等式左边是 all-reduce。说代价一样，指大消息、带宽受限时比较主要载荷。</p>
</div>
</div>
</div>
</section>

<div id="split-qa" tabindex="-1">

### 03:58–04:22　为什么偏挑这一种分解？

</div>

**同学：** 为什么特意说……reduce-scatter 和……？

**Hashimoto：** 你问我为什么单把这一种拿出来讲？

**同学：** 〔追问未辨明。〕

**Hashimoto：** 对，还有别的拆法。特意把这一种挑出来，是因为等会儿有个算法恰好用得上它。并不是说不能按别的方式拆。

> 两个缺词位置在 04:00.590 和 04:07.910 附近。前一个问句只保留能辨认的部分，问题的意思以讲者复述为准。

<div id="topology" tabindex="-1">

### 04:22–06:56　如果只跟邻居说话，还需要一棵大树吗？

</div>

后面大部分概念都不绑某种硬件。道理一旦弄懂，用在不同平台上都行。但我还是想先往下看一层。除了这件事本身有意思，它还解释了为什么不同公司训练模型时会选不同的并行策略。

还记得 Google 的 TPU 吗？讲 GPU 时我把它比作轻量一些的 GPU。这里关心的是它们**联网的方式**。先画一张方格纸，把每行最左端和最右端接起来，每列上端和下端也接起来。真实的连接更复杂，是三维的。Marcel，你手里有那个可视化吧？麻烦发到课程频道。网页上能转着看这个环面网格，用起来挺有意思；现在脑子里有这张平面图就够了。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 扩一圈网格，和再接一组交换机，有什么不同？"><img src="assets/slides/cs336-08-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：上方红线绕回网格的另一侧；下方比较两代 GPU 集群的交换结构" /></figure>
<span lang="en">TPU and GPU network designs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=230" title="从 03:50 打开原片（新标签页，原站可能有声音）" aria-label="从 03:50 打开原片（新标签页，原站可能有声音）"><time>03:50</time></a></span></div></header>
<div>
<h4 id="p09-title">扩一圈网格，和再接一组交换机，有什么不同？</h4>
<p>网格边缘也能接回另一端。增加芯片，单点的邻居数仍可不变。下面的树形和交换结构则用多级链路把多组设备连起来。全体可互达不等于每对芯片都有一根直连线。</p>
</div>
</div>
</div>
</section>

网格里，每颗芯片跟自己的邻居讲话，走到边上又接回去。好处是扩起来简单：不管整个网络有多大，我要接的邻居还是这么几个。

GPU 集群常走另一条路，更强调任意两点都方便通信。可以想成一棵树，常叫胖树：最底下的 GPU 连得特别快，一组一组接起来，再往上有骨干交换机把这些组打通。节点越加越多，树就越长越大。你要继续提供这种灵活的互连，得花更多钱，或者把网络做得更复杂。

如果大多数时候只和邻居交换，网格就很合算。同一份功耗预算可以多给每条常用链路一些带宽。反过来，如果发给谁这件事相当随机、事前难以预料，交换网络的灵活性就有用了。后面碰到相应的并行方法时，我会再把这个差别拿出来。

<div id="workload" tabindex="-1">

### 06:56–08:44　从稠密矩阵到临时决定目的地的词元

</div>

上次有人问两边的区别，我在课上讨论区贴过一段 Bill Dally 和 Jeff Dean 的对谈。他们举的例子很能说明问题：混合专家模型里，词元临时被路由到不同专家，通信目标并不清楚；稠密模型好办些，你能事先排好每一块由谁算，张量并行就是一个例子。哪张网更有用，得看你给它什么活。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 先问流量是否有规律"><img src="assets/slides/cs336-08-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：对谈摘录以专家路由和局部通信对照不同网络设计" /></figure>
<span lang="en">Mesh versus tree</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）" aria-label="从 07:00 打开原片（新标签页，原站可能有声音）"><time>07:00</time></a></span></div></header>
<div>
<h4 id="p10-title">先问流量是否有规律</h4>
<p>同样叫「发一份激活」，下一跳固定和下一跳由路由器现选，对网络的要求并不一样。摘录里的比较针对通信模式，不是给两类芯片排总名次。</p>
</div>
</div>
</div>
</section>

讲到这里，本来硬件部分我就要收住了。结果今天早上 Google 宣布了 TPU8i 和 TPU8t。我备课一看，咦，8i 这不就很像树形结构了吗？有更多方便任意两端通信的连接了。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 同一系列也会换连接办法"><img src="assets/slides/cs336-08-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：左边显示推理芯片所用的分组连接，右边显示跨机架的 Virgo 交换网络" /></figure>
<span lang="en">TPU8i and TPU8t</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=500" title="从 08:20 打开原片（新标签页，原站可能有声音）" aria-label="从 08:20 打开原片（新标签页，原站可能有声音）"><time>08:20</time></a></span></div></header>
<div>
<h4 id="p11-title">同一系列也会换连接办法</h4>
<p>左图强调组内及组间连通；右图往上追一层，才是训练系统跨机架的交换路径。推理侧和训练侧说的是不同层级，不是两张相同的布线图。</p>
</div>
</div>
</div>
</section>

想想也有道理。现在要服务的语言模型中有许多 MoE，词元分给不同专家，流量往许多方向走。在推理时这些传输真会卡住你。训练用的 8t 也有个变化：机架之间这一层，用了更接近 GPU 系统那种交换网络的做法，叫 Virgo。在我看来，两边像是在趋同。是工作负载在决定我们需要什么样的网。

> 这里是讲者对当日发布材料的解读。把设计动机联系到 MoE 是他的推测，并非厂商测试证明的因果关系。

<div id="power" tabindex="-1">

### 08:44–10:35　既然连得快好，何不把所有设备都连起来？

</div>

再讲一个我很喜欢的中国 AI 硬件例子。上次讲 GPU 时有人问：SRAM 这么好，干吗不全用 SRAM？确实有人往那头做，也能做得很好。这里也可以问一个同样极端的问题：既然任意设备之间都能高速互通这么好，为什么不干脆用很快的光纤把大家全连起来？

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 单芯片性能和整套系统开销要分栏看"><img src="assets/slides/cs336-08-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：上半表比较芯片，下半表比较 GB200 NVL72 与 Ascend 910C Cloud Matrix 384 两套系统" /></figure>
<span lang="en">Domain size and power</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=580" title="从 09:40 打开原片（新标签页，原站可能有声音）" aria-label="从 09:40 打开原片（新标签页，原站可能有声音）"><time>09:40</time></a></span></div></header>
<div>
<h4 id="p12-title">单芯片性能和整套系统开销要分栏看</h4>
<p>先看单芯片，再看高速互连域里有多少颗：72 对 384。下半表的系统功率约为 145 千瓦和 600 千瓦，含网络、存储等。这个约四倍的比值不是单芯片功耗比，也不是每次训练耗电比。</p>
</div>
</div>
</div>
</section>

看看昇腾的例子。单颗芯片有些地方比 H200 慢，像矩阵乘法就慢不少。可是如果你愿意摆上很大一组光交换设备，把大得多的一群芯片连在一起呢？这里一次连了 384 颗。也许靠多连一些，就能把单颗的劣势补回来。

再看功耗，你就知道代价了。按这里比较的系统，差不多要到另一边的四倍。愿意付那笔电力账，确实可以硬把许多通信问题压下去，把高速域扩到三百多颗芯片。跟 SRAM 那个问题很像：要兼顾制造和用电效率，设计会落在一个地方；肯堆足资源硬做，又会落在另一个地方。这个取舍很值得看。

> **编者注**　09:00 附近字幕把 SRAM 芯片名记成 Grok，语境可能指 Groq，未核音。口头提 H200 和昇腾 910；表内列名是 GB200 与 Ascend 910C，系统功率比较按表内两套系统读。

<div id="axes" tabindex="-1">

### 10:35–12:00　计算单位变成数据中心之后

</div>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 两种线性增长是目标，不是现成的保证"><img src="assets/slides/cs336-08-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：把数据中心作为单位，分别要求可容纳的模型与总算力随卡数增长" /></figure>
<span lang="en">Part 1 recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=640" title="从 10:40 打开原片（新标签页，原站可能有声音）" aria-label="从 10:40 打开原片（新标签页，原站可能有声音）"><time>10:40</time></a></span></div></header>
<div>
<h4 id="p13-title">两种线性增长是目标，不是现成的保证</h4>
<p>加一倍卡，理想中可承载的参数也加一倍，或者单位时间能做的有效计算加一倍。只提高其中一个，未必就解决了另一个限制。</p>
</div>
</div>
</div>
</section>

把前面合起来看，新的计算单位不是 GPU，是整座数据中心。我想调动多大容量、多少计算能力，都能控制，最好还能把已有资源都用上，别在拼接过程中损失掉。接下来就靠刚才那些通信动作搭算法。这是今天最主要的部分。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 分训练样本、分模型，还是分中间结果？"><img src="assets/slides/cs336-08-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：课件将普通数据并行与 ZeRO、流水线与张量并行、序列并行分成三组" /></figure>
<span lang="en">Parallelization primitives</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=670" title="从 11:10 打开原片（新标签页，原站可能有声音）" aria-label="从 11:10 打开原片（新标签页，原站可能有声音）"><time>11:10</time></a></span></div></header>
<div>
<h4 id="p14-title">分训练样本、分模型，还是分中间结果？</h4>
<p>把训练数据分给不同副本，是一条思路；把一份模型的计算分给多张卡，是另一条。激活也可以有自己的分布方式。列表不是说这三件事互斥。</p>
</div>
</div>
</div>
</section>

可以先粗分两大类。数据并行把训练数据分给各张 GPU；模型并行把模型的不同部分摆到不同地方。分界其实没那么严，有一种放在第一类里的算法，也会切参数。等走到它的执行过程，你就知道我为什么仍把它归在数据并行这边了。我们想同时扩计算、扩容量，所以才需要这么多种办法。

## 每张卡都走完整模型，能不能别各存一整套？

<div id="naive" tabindex="-1">

### 12:00–13:28　把一个 batch 分掉以后，哪些东西还留在原地？

</div>

先忘掉 Adam，只做最简单的随机梯度下降。一次更新取 $B$ 个样本，求梯度，合起来，再沿这个方向更新一次。最自然的拆法是把这 $B$ 个样本分给 $M$ 台机器。能整除的话，每台算 $B/M$ 个。把各自算的梯度同步起来，就有了刚才要的和。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 改的是求和的分工"><img src="assets/slides/cs336-08-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：更新式对 B 个样本的梯度求和，下方比较每卡计算、通信与存储" /></figure>
<span lang="en">Naïve data parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=740" title="从 12:20 打开原片（新标签页，原站可能有声音）" aria-label="从 12:20 打开原片（新标签页，原站可能有声音）"><time>12:20</time></a></span></div></header>
<div>
<h4 id="p15-title">改的是求和的分工</h4>
<p>把求和号下的样本分组，不是每组先各走一步。课件写求和；若目标用均值，归约后的缩放也要跟原目标一致。每步梯度同步的主要通信量按约两份参数长度估算。</p>
</div>
</div>
</div>
</section>

算力利用这件事很漂亮，只要每张卡都有足够多的样本可算。那大家得聊多少呢？一个 batch 同步一次梯度，来回的数据量大约是参数个数的两倍。容量有改善吗？这套做法里，每张卡照旧有一份模型，激活也还是按那一份本地工作来存。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 四份输入上方仍是四个模型副本"><img src="assets/slides/cs336-08-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：同一数据集分出四路，各设备上方各有完整模型" /></figure>
<span lang="en">Why naïve DP runs out of memory</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=810" title="从 13:30 打开原片（新标签页，原站可能有声音）" aria-label="从 13:30 打开原片（新标签页，原站可能有声音）"><time>13:30</time></a></span></div></header>
<div>
<h4 id="p16-title">四份输入上方仍是四个模型副本</h4>
<p>在底部做了分流，不等于把顶部的大块存储拆开。即使一张卡只剩一个样本，它也得有能算这个样本的完整模型。</p>
</div>
</div>
</div>
</section>

> **编者注**　「没省」首先指复制的模型状态。每卡处理的样本数不变，激活也不自动缩小；若全局 batch 固定，分给每卡的样本变少，激活可以跟着降。

<div id="five" tabindex="-1">

### 13:28–15:05　单个参数背后还跟着四个位置

</div>

现在算一算存储。你可能以为问题已经够严重了，细看会发现比想象中还糟。粗略讲，取决于精度，你可能需要五份跟权重一样长的量，每参数 16 字节。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 五份同形的量，不是五份相同的权重"><img src="assets/slides/cs336-08-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：参数、梯度、主权重、一阶矩、二阶矩依次列出，右侧括号括住最后三项" /></figure>
<span lang="en">DP memory accounting</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）" aria-label="从 14:00 打开原片（新标签页，原站可能有声音）"><time>14:00</time></a></span></div></header>
<div>
<h4 id="p17-title">五份同形的量，不是五份相同的权重</h4>
<p>前两项各 2 字节。保留 FP32 主权重、两份矩也各用 FP32，后三项是 4 加 4 加 4。用低精度矩时要重算，不能只看框里的 16。</p>
</div>
</div>
</div>
</section>

当然得有参数。梯度算出来，更新还没做，也得有地方放。做更新时可能需要一个更高精度的位置，让小的增量能累得进去；有些中间量可能只暂时存在。麻烦的是 Adam，它还得跨时间跟踪梯度的一阶矩和二阶矩。为了稳定，这两个数列可能都得用比较高的精度存。

通常把更新用的那份高精度权重和两个矩统称为优化器状态。回头一加，训练时占大头的反倒是这些东西。

<div id="shard" tabindex="-1">

### 15:05–16:49　从 120 GB 到约 1.9 GB，要拿什么去换？

</div>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 从最长的绿色条开始分"><img src="assets/slides/cs336-08-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：四行从普通 DP 到分优化器、再分梯度、最后连参数也分，示例为 7.5B 参数和 64 路 DP" /></figure>
<span lang="en">ZeRO · Removing DP redundancy</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=910" title="从 15:10 打开原片（新标签页，原站可能有声音）" aria-label="从 15:10 打开原片（新标签页，原站可能有声音）"><time>15:10</time></a></span></div></header>
<div>
<h4 id="p18-title">从最长的绿色条开始分</h4>
<p>横向看每张卡负责哪一片，纵向看哪种颜色少了副本。蓝色是参数，橙色是梯度，绿色是优化器状态。右栏是每卡的模型状态，四行约为 120、31.4、16.6、1.9 GB，不含激活和临时量。</p>
</div>
</div>
</div>
</section>

这里有个非常漂亮的办法。看绿色这一大片，就是刚才最贵的部分。橙色梯度和蓝色参数一样长。朴素数据并行会在每张 GPU 上照样放一套，卡数翻倍，整群机器为这些副本用的存储也翻倍。明明是在做同一次更新，为什么要复制这么多遍？

不如先把绿色分给各张卡。还不够呢？橙色的梯度也可以分。干脆三种全分了怎么样？看最右边，从 120 一路到约 1.9。你大概会猜，第一行速度最快，越往下，省下来的空间就得用越来越重的通信去换。出人意料的是，有一大部分其实可以不多花那笔通信量。我们一步一步看。

<div id="stage-one" tabindex="-1">

### 16:49–19:15　第一步：只指定谁改哪一段

</div>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 要用所有参数，不等于要更新所有参数"><img src="assets/slides/cs336-08-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：三张示例卡保留同样宽的参数和梯度条，绿色更新状态分别落在不同位置" /></figure>
<span lang="en">ZeRO stage 1 · Optimizer state</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1030" title="从 17:10 打开原片（新标签页，原站可能有声音）" aria-label="从 17:10 打开原片（新标签页，原站可能有声音）"><time>17:10</time></a></span></div></header>
<div>
<h4 id="p19-title">要用所有参数，不等于要更新所有参数</h4>
<p>上、下两行比较普通 DP 和第一阶段。每个更新者只保留自己那段的历史。图沿用上一页的 K＝12，包括主权重，不能只数两个矩。</p>
</div>
</div>
</div>
</section>

三步对应三个阶段。第一步最简单。每个人还是有参数和梯度，只把优化器状态分开。可以这样想：每个工作进程只对一段参数的更新负责。我是 0 号 GPU，就负责最前面这段。别的参数也要用来算我的样本，可是不用我去改。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 在两次集合通信中间更新"><img src="assets/slides/cs336-08-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：上半把各卡完整局部梯度归约分散，下半收集每人更新好的参数" /></figure>
<span lang="en">ZeRO stage 1 · One step</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1110" title="从 18:30 打开原片（新标签页，原站可能有声音）" aria-label="从 18:30 打开原片（新标签页，原站可能有声音）"><time>18:30</time></a></span></div></header>
<div>
<h4 id="p20-title">在两次集合通信中间更新</h4>
<p>上图从各卡收来的是梯度贡献，下图发出去的却是新参数。中间必须先用相应的归约结果和历史完成更新，否则只是在收集旧值。</p>
</div>
</div>
</div>
</section>

具体怎么做？大家拿的是不同的数据，各自在自己的数据上算一个完整梯度。我把自己的梯度切开，做 reduce-scatter。别的机器都需要我算的东西，但谁也不需要我算的全部。你负责哪段更新，我就给你那段的贡献。合起来，量级相当于发一份跟模型参数一样长的数据。

这时每个人都齐了：有自己的参数，有从大家那里汇过来的梯度，还有一直跟着自己这段参数的历史。各人做各人的更新。假设我负责四分之一，我现在就把这四分之一的新值分给所有人，大家一起做一次 all-gather。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 消息内容换了，为什么账面上还能一样？"><img src="assets/slides/cs336-08-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：普通 DP 用一次梯度全归约，第一阶段用梯度归约分散加参数全收集" /></figure>
<span lang="en">Stage 1 versus naïve DDP</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1150" title="从 19:10 打开原片（新标签页，原站可能有声音）" aria-label="从 19:10 打开原片（新标签页，原站可能有声音）"><time>19:10</time></a></span></div></header>
<div>
<h4 id="p21-title">消息内容换了，为什么账面上还能一样？</h4>
<p>带宽主导、梯度和参数线上等宽时，两列都约传两份参数长度。每参数的状态开销却从 4 加 K 降为 4 加 K 除以卡数。这里只把 K 除了卡数。</p>
</div>
</div>
</div>
</section>

现在开头那条等价关系派上用场了。原先我做一次 all-reduce，把梯度交换完，所有人都做更新。现在我用了两步，先把梯度送到该去的地方，再把改好的参数收回来。把一次全归约按那两步来算，恰好还是同样的主要通信量。可优化器状态只用留原来的几分之一。这就是我说的「白得」的空间。

<div id="stage-two" tabindex="-1">

### 19:15–20:26　第二步：梯度没必要同时全到齐

</div>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 每个参数都要算，整条梯度却不能同时摆出来"><img src="assets/slides/cs336-08-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：第二阶段加上梯度分片，图中参数仍然横贯整行" /></figure>
<span lang="en">ZeRO stage 2 · Gradient sharding</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1160" title="从 19:20 打开原片（新标签页，原站可能有声音）" aria-label="从 19:20 打开原片（新标签页，原站可能有声音）"><time>19:20</time></a></span></div></header>
<div>
<h4 id="p22-title">每个参数都要算，整条梯度却不能同时摆出来</h4>
<p>难点在「每个」与「同时」的区别。对本地样本求导时没有少算任何一段，但不必等全模型每个位置都有梯度以后才发送。</p>
</div>
</div>
</div>
</section>

还能不能往前推？第二步我连梯度也拆。问题是刚才还依靠每个人先算出一条完整梯度，现在连摆下它的空间都没有了。怎么办？这里用到的是执行次序上的办法。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 沿反向图，算出一段就送一段"><img src="assets/slides/cs336-08-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：一层的梯度先归到对应更新者，用完即释放；底部仍然是更新后全收集" /></figure>
<span lang="en">ZeRO stage 2 · Reduce as you go</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1190" title="从 19:50 打开原片（新标签页，原站可能有声音）" aria-label="从 19:50 打开原片（新标签页，原站可能有声音）"><time>19:50</time></a></span></div></header>
<div>
<h4 id="p23-title">沿反向图，算出一段就送一段</h4>
<p>上半是按层重复的步骤。一次只把相应部分规约给负责它的人；下半才是更新和分发。释放指无需再读的临时梯度，不是把更新者还要用的结果丢掉。</p>
</div>
</div>
</div>
</section>

反向本来就得沿计算图往回走。我走到一层，这层的梯度有了，立即把它归约到对应的工作进程。反向图不再需要它时，就把这块临时存储还掉。边算边传和最后一块儿传，所需的数据还是那些。最后照旧各改一段、把新参数收齐。这样梯度也分出去了。

> **编者注**　20:19 附近字幕的 started 依上下文指分片。分成许多次发送会改变启动次数，不能把「量没变」当成耗时严格相等。

## 能把参数也拆掉，等用的时候再要吗？

<div id="stage-three" tabindex="-1">

### 20:26–21:14　进到这一层才把它拼起来

</div>

最后这步最难。我第一次碰到时觉得简直像变戏法。刚才两步几乎没多付通信量，不妨再大胆一点，把最后的参数也分出去。还是沿用第二步的办法：跟着计算图往前走，缺哪一块就去要哪一块。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 三种状态都有各自的长期归属"><img src="assets/slides/cs336-08-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：蓝、橙、绿三种条在每张 GPU 上都只剩一个窄片" /></figure>
<span lang="en">ZeRO stage 3 · Fully sharded DP</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）" aria-label="从 21:00 打开原片（新标签页，原站可能有声音）"><time>21:00</time></a></span></div></header>
<div>
<h4 id="p24-title">三种状态都有各自的长期归属</h4>
<p>相同的 7.5B 示例，64 路分摊后三类状态合计约 1.9 GB。细条表示平时保留的部分，临时取回一层做计算时并不是只有这一小条。</p>
</div>
</div>
</div>
</section>

这样每张 GPU 平常看见的，参数是一片，梯度是一片，优化器状态也是一片。这个思路叫 ZeRO 第三阶段，也就是这里说的全分片数据并行，FSDP。用过 PyTorch 里一些并行库的人可能已经跟它打过交道。

<div id="fsdp" tabindex="-1">

### 21:14–22:44　跟着两张卡做一次前向和反向

</div>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 沿着同一行读，不要从上面一行跳到下面一行"><img src="assets/slides/cs336-08-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：两条水平流程分别对应两张卡，前向和反向各收集参数一次，反向后归约分散梯度" /></figure>
<span lang="en">FSDP · One unit at a time</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1290" title="从 21:30 打开原片（新标签页，原站可能有声音）" aria-label="从 21:30 打开原片（新标签页，原站可能有声音）"><time>21:30</time></a></span></div></header>
<div>
<h4 id="p25-title">沿着同一行读，不要从上面一行跳到下面一行</h4>
<p>两行都从装入本地片开始。前向前拼权重，算完释放完整缓冲；反向前再拼一次，用完后归约分散梯度、释放完整缓冲，最后本地更新。上下排之间的通信不是把下一层交给另一张卡。</p>
<p>图中虚线的 CPU 路径取决于是否启用卸载。图里的一个 FSDP 单元可以包含多层；课堂先缩成一层来讲。</p>
</div>
</div>
</div>
</section>

从图左边读到右边，一次更新的全过程都在这儿。上、下各一张 GPU。加载模型以后，我首先要这一层的权重。大家把各自那一片拿出来，拼好这一层的完整权重，各自在本地做前向。前向做完，这一层的完整权重就能放掉了，眼下不用它。

为方便起见，假定就这一层，现在立刻进入反向。反向需要什么？我把激活留下来了，还需要刚才那一层的参数。再按需做一次 all-gather，把它取回，算反向。梯度一出来，我就把梯度做 reduce-scatter，分给该更新的人。然后把临时凑齐的权重放掉。

模型有许多层，就反复做这件事：要参数、做反向、送出梯度。走完以后，各自更新权重。算一下成本：两次 all-gather，一次 reduce-scatter。比刚才多了一次收集，似乎不妙。再看调用次数，每一层都在通信，简直一刻也不消停。这会不会贵得根本用不了？

<div id="overlap" tabindex="-1">

### 22:44–24:57　趁 GPU 还在算，能不能先把下一层拿过来？

</div>

有两件事让第三阶段的额外开销有机会变得很小。一个我们已经见过：走到哪儿才做哪儿所需的通信，用完马上把不用的东西放掉。另一个还没谈过，是让通信和计算同时进行。头一回看挺难理解，跟我一起看下面这张讲 PyTorch FSDP 的图。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 在同一竖线上，通信流与计算流各在做什么？"><img src="assets/slides/cs336-08-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：上排 CPU 发起操作，中排 GPU 做前后向，底排 GPU 做 AG 与 RS，斜虚线连出依赖" /></figure>
<span lang="en">FSDP · CPU and GPU streams</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1460" title="从 24:20 打开原片（新标签页，原站可能有声音）" aria-label="从 24:20 打开原片（新标签页，原站可能有声音）"><time>24:20</time></a></span></div></header>
<div>
<h4 id="p26-title">在同一竖线上，通信流与计算流各在做什么？</h4>
<p>AG 是全收集，RS 是归约分散；浅蓝色前向、浅绿色反向、窄黄色条释放参数。看左端：AG0 先完成，FWD0 才能用它；FWD0 的下方已经在做 AG1。</p>
<p>这里算的是两条分支共用 W₀ 的例子，即 W₁W₀x 加 W₂W₀x。算式里同一个名字会再次出现。如果保留、复用或提前取回，通信块就不必机械地与每次调用一一成对。</p>
</div>
</div>
</div>
</section>

最上面是 CPU 在做的事，中间这条是 GPU 的计算流，最下面是 GPU 的通信流。首先我无论如何得有第 0 层的参数才能算，所以底下先出一个 AG0。等收齐，可以开始 FWD0。注意我在前向时已经开始要第 1 层的参数了。等它收齐，轮到 FWD1，同一时间又开始收第 2 层。

这样，沿时间轴横着走，同一段时间里两条流都有活。中间还会腾出一点时间释放参数，也可能再做一次前向。比如这个例子重复用到了 $W_0$，你会在图里看到两次 FWD0。

如果计算足够多，网络又够快，这些通信就像没花时间一样。但你也能在图里看见空档，那就是没盖住的开销。要是计算跑得比通信快……抱歉，说反了，应该是**计算用的时间比通信长**。这样才有足够长的一段计算，让我们在里头把通信做完，得到可观的显存改善而不必多等太久。

> 24:41–24:48 讲者当场改了比较方向。紧接着的尾句字幕重复了「内存使用」，按前后文是在谈额外开销。图里第一段 AG0 也说明，「接近免费」不等于不传数据、不用缓冲。

<div id="count" tabindex="-1">

### 24:57–26:13　多一遍参数收集意味着什么？

</div>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 先数总元素，再看有没有时间把它们送完"><img src="assets/slides/cs336-08-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：对比 DDP、前两级 ZeRO 的两份载荷与第三阶段的三份载荷" /></figure>
<span lang="en">What does sharding cost?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）" aria-label="从 25:00 打开原片（新标签页，原站可能有声音）"><time>25:00</time></a></span></div></header>
<div>
<h4 id="p27-title">先数总元素，再看有没有时间把它们送完</h4>
<p>以一次前后向、前向后放掉完整参数为例。前两级用一遍梯度归约分散和一遍新参数收集；第三级改成两遍按需参数收集和一遍梯度归约分散。等宽、大消息时是原来的约 1.5 倍，不是三倍。</p>
</div>
</div>
</div>
</section>

回头比一下。普通 DDP 一次梯度 all-reduce，约两份参数长度。第一级、第二级利用之前那个等价关系，按通信量来说真没多花。第三级多出一次 all-gather，库里那些把通信塞进计算时间的办法就派上了用场。实际用得好时，你甚至会看见很接近单卡计算表现的利用率。这一点让我印象很深。

概念上倒不需要把整个模型另写一遍。你们作业里会动手做 FSDP。可以想成给模块包一层：把该用的收齐，计算，放掉；反向再照相应的次序来一遍。

> 这段是课堂的简化执行模型。把 FSDP 和 ZeRO 第三阶段并称，说的是状态分片的思想，并不指定某个库一定怎样缓存、怎样处理共享权重。后面说的「近似一样快」也是经验判断。

<div id="fsdp-qa" tabindex="-1">

### 26:13–27:25　反向要等下一张卡把梯度传回来吗？

</div>

**同学：** 〔开头不清〕……要拿到下一张 GPU 的梯度，才能给前一张 GPU 算梯度，对吗？

**Hashimoto：** 等一等，你描述的这种从一张 GPU 往另一张传，更像流水线。要是我把一层放在这张卡、下一层放在另一张卡，那就对了。这里不是这样。刚才的几种算法里，每张 GPU 从头到尾都要把整个模型走一遍。区别是，你不必在同一个时刻手握整个模型的参数。

假如我手里的这一片不够做第 0 层，我就先把第 0 层缺的参数要过来，做完整的计算，再往下一层走。算的东西跟朴素数据并行里单张卡做的完全一样。你可以想成在计算操作之间插了「要参数」和「放参数」。

**同学追问：** 那是每张卡各有每一层的一部分，all-gather 就是为把它们拼起来？

**Hashimoto：** 对，就是这个意思。看这里，参数、梯度、优化器状态都拆在不同 GPU 上。

> 画面在 26:10 又出现第 26 页。问答中镜头回到讲台，能看到第 25 页流程图的局部，27:20 左右还可见第 24 页的要点。回看时可对照[两行并排的执行图](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p25)。

<div id="layers-qa" tabindex="-1">

### 27:25–27:55　每层都通信，怎么没有再乘层数？

</div>

**同学：** 为什么通信成本不还得乘上层数呢？

**Hashimoto：** 如果你数操作次数，没错，层多了，次数也跟着多。可每次传的块小了。一次可能只是一个小 MLP；刚才拿来比较的，却是给**整张网络**做一次全归约。把这些小块加起来才是同样的比较范围。

<div id="capacity" tabindex="-1">

### 27:55–28:54　八张 80 GB 的卡，表里写能放多少？

</div>

实际能大到什么程度？按这张表，拿 A100 来看，一开始连 7B 都放不下。走到第三阶段，已经能看到五百亿参数这个量级。要把大模型摆进去，容易了许多。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 这里悄悄换成了每参数 12 字节"><img src="assets/slides/cs336-08-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：八张各 80 GB 的卡，普通 DP 到第三阶段列出的参数个数上限约 6.67B、16B、24.62B、53.33B" /></figure>
<span lang="en">Will it fit? · Eight A100s</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1700" title="从 28:20 打开原片（新标签页，原站可能有声音）" aria-label="从 28:20 打开原片（新标签页，原站可能有声音）"><time>28:20</time></a></span></div></header>
<div>
<h4 id="p28-title">这里悄悄换成了每参数 12 字节</h4>
<p>页首提到 BF16 与补偿求和。表格另作具体假设：主权重 4 字节，计算权重、梯度、两个矩各 2 字节，合计 12。四行每卡每参数分别是 12、4＋8/8＝5、2＋10/8＝3.25、12/8＝1.5 字节。</p>
<p>每卡用 80 GB 除以上述数值，才得到四个上限。这里的 B 接在参数量后表示十亿。没有预留激活、完整层、通信缓冲和工作区，不能把 53.33B 当成保证跑得起来的训练规模。</p>
</div>
</div>
</div>
</section>

**同学：** 能回上一页吗？这是八张 A100。换成 H100，或者……上限会怎样？

**Hashimoto：** 如果问的是 H200，我现在心算不出乘 141 再除以 80 的结果。就按这个比例算。只看这笔存储，容量是线性变化的，换一种加速器并不太改变这道算术。

> 问句第二个型号字幕作 P200，回答明确按 H200 举例。容量的比例不是带宽或吞吐的比例。这一页的 12 也不能拿去替换[第 17 页](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p17)的 16。

## 数据已经分完了，机器还有剩，怎么办？

<div id="critical" tabindex="-1">

### 28:54–30:11　不能永远靠加大 batch

</div>

FSDP 这么干净、这么漂亮，我真希望在这儿就讲完了。可我们还得继续去碰一些更麻烦的东西。有两个原因。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 多放一个样本进这一步，还是另走一步？"><img src="assets/slides/cs336-08-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：横轴为 batch 大小相对噪声尺度的比值，训练速度曲线从近似线性逐渐变平" /></figure>
<span lang="en">DP scaling and critical batch size</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）" aria-label="从 30:00 打开原片（新标签页，原站可能有声音）"><time>30:00</time></a></span></div></header>
<div>
<h4 id="p29-title">多放一个样本进这一步，还是另走一步？</h4>
<p>左边多给些样本，收益接近按比例增加；右边再加，边际收益很小。横轴经过归一化，不是在宣告某个通用的 batch 整数上限。</p>
</div>
</div>
</div>
</section>

首先，数据并行会花掉一种很宝贵的资源，就是 batch 大小。假设一个 batch 只有 8 个样本，按样本切，每人至少拿一个，你怎么给第九个数据副本派活？那就每添机器都把 batch 做大，行不行？

小 batch 时，多往这一步里放些样本很有用，可以抵上多走一些随机梯度步。但到了一个区域，再多放一个样本，收益可能还不如用它另做一步更新。所谓临界 batch 大小，讲的是这种收益递减。把一次更新里的样本加到无穷多，不会带来无穷多次更新的收益。于是要选：坚持小 batch，让一些 GPU 闲着，还是把 batch 做得很大，承受优化上的损失？很难一概而论。

<div id="stage-fix" tabindex="-1">

### 30:11–30:41　还有什么没跟着卡数一起缩小？

</div>

第二个问题仍然是显存。前两级的分片并不能让模型规模一直跟着卡数长。即使把参数也切开，激活之类的存储还是没跟着切。要继续省，就得换更细的办法去拆模型本身。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 参数可以分，激活未必分"><img src="assets/slides/cs336-08-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：上方区分 ZeRO 1、2 与 3，下面比较 175B 和 530B 两组实验里的单卡算力" /></figure>
<span lang="en">Limits of DP · What still does not fit?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1810" title="从 30:10 打开原片（新标签页，原站可能有声音）" aria-label="从 30:10 打开原片（新标签页，原站可能有声音）"><time>30:10</time></a></span></div></header>
<div>
<h4 id="p30-title">参数可以分，激活未必分</h4>
<p>第一、二阶段省掉了部分状态冗余，但计算权重仍整份复制。第三阶段连参数也分，仍不直接切本地样本的激活。下图的纵轴是每卡每秒的计算量，不是显存容量。</p>
</div>
</div>
</div>
</section>

> **编者校正 · 30:21.170–30:25.270**　字幕把「开始切参数」说成 stage 2。按前面的三步和这一页的文字，应为 **stage 3**；stage 2 新分的是梯度。前两级「不能扩」也不是毫无节省，而是仍有整份参数这一项。

<div id="models" tabindex="-1">

### 30:41–31:49　同样分参数，这次飞来飞去的是激活

</div>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 看一份输入需要几张卡来算"><img src="assets/slides/cs336-08-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：流水线按层分、张量并行分矩阵、专家并行分不同前馈网络；序列并行配合张量并行" /></figure>
<span lang="en">Beyond DP · Model parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1850" title="从 30:50 打开原片（新标签页，原站可能有声音）" aria-label="从 30:50 打开原片（新标签页，原站可能有声音）"><time>30:50</time></a></span></div></header>
<div>
<h4 id="p31-title">看一份输入需要几张卡来算</h4>
<p>一个数据副本内部也可以组织多张卡。把它们串起来或让它们协作，主要传的是计算到一半的结果，而不是把缺的整层权重送到数据所在的地方。</p>
</div>
</div>
</div>
</section>

这就到了模型并行。跟 FSDP 一样，参数也放在不同 GPU 上。概念上的转折在于，现在我们要传的是**激活**。刚才像在模块外包了一层壳，里面照常算，先把参数运来。现在，比方上一层在 0 号卡，下一层在 1 号卡，两层之间的那个输出就得过去。

会碰见三种做法：按层切是流水线并行，按矩阵切是张量并行，把专家摆在不同地方是专家并行。张量并行 Percy 已经讲过一点，先从最直观的按层拆讲起。

## 流水线里，空着的时间能拿来干什么？

<div id="one-batch" tabindex="-1">

### 31:49–33:06　四张卡为什么只忙一张？

</div>

我刚学并行时也觉得这太简单了，层切开，放到不同 GPU 上就是了。前向把中间激活往后送，反向再把相应的偏导传回来。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 一份输入经过四个地方"><img src="assets/slides/cs336-08-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：第 0 至 3 层分别放在四张 GPU，红箭头向右，蓝箭头向左" /></figure>
<span lang="en">Layer-wise parallel</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）" aria-label="从 32:00 打开原片（新标签页，原站可能有声音）"><time>32:00</time></a></span></div></header>
<div>
<h4 id="p32-title">一份输入经过四个地方</h4>
<p>向右送下一层要读的激活；向左送损失对这份激活的梯度。后者用来继续求导，不是把整台机器的参数梯度传给邻居。</p>
</div>
</div>
</div>
</section>

可真这么干，图会难看得让人沮丧。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 时间往右走，计算先上楼再下楼"><img src="assets/slides/cs336-08-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：四行表示四张设备，底行先前向，顶行最先反向，最后一列才更新" /></figure>
<span lang="en">Layer-wise utilization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=1960" title="从 32:40 打开原片（新标签页，原站可能有声音）" aria-label="从 32:40 打开原片（新标签页，原站可能有声音）"><time>32:40</time></a></span></div></header>
<div>
<h4 id="p33-title">时间往右走，计算先上楼再下楼</h4>
<p>只放一份工作进流水线，同一时刻通常只有一级在算。忽略更新、通信且各级均衡，四张卡各忙约四分之一。前向之后留下的长空白要等反向传回来。</p>
</div>
</div>
</div>
</section>

四个加速器，各管四分之一的模型。时间从左往右，不同设备占不同行。最下面的 0 号卡做完第一段就停了，把活交给第二张。然后它呢？一直等到几乎最后才轮到它。前向一次只有一张在动，反向还是一次只有一张。绝大多数时候都闲着。这种本来能算、却没有工作可做的空档，就叫流水线的气泡。

<div id="pipe" tabindex="-1">

### 33:06–34:13　让下一份输入追上来

</div>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 第一份刚交出去，第二份就能进来"><img src="assets/slides/cs336-08-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：四个阶段、四个微批次，前向方块向右上铺开，反向向右下返回" /></figure>
<span lang="en">Pipeline parallel · Microbatches</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2020" title="从 33:40 打开原片（新标签页，原站可能有声音）" aria-label="从 33:40 打开原片（新标签页，原站可能有声音）"><time>33:40</time></a></span></div></header>
<div>
<h4 id="p34-title">第一份刚交出去，第二份就能进来</h4>
<p>看最底一行：交出第一份就接着算第二份。空白没有完全消失，前端要填满，后端要排空。页底的分母是有用计算时间；理想条件下气泡与有用时间之比为「阶段数减一」除以「微批次数」。</p>
</div>
</div>
</div>
</section>

把一批数据拆成小份来做。图上有四份，我加工完一份，递给下一层，手里立刻接第二份。这样有许多份在不同楼层同时往上走，后来再往回走。我们在意的是空着的时间跟真正干活的时间比有多少。如果想把空档压得很小，就得有足够多份可供流水。

之前为什么说 batch 是一种资源？因为现在我们找到了另一种花它的方式。可以不把这些样本全拿去开更多数据副本，而用来把同一条流水线填得更满。

> **编者校正 · 33:37–33:59**　口述从气泡比说到了「利用率」，又把微批次数简称为大小。设阶段数为 $p$，微批次数为 $m$，图上所算是 $(p-1)/m$，不是利用率。图例四级四份，空闲对有用是 3 比 4，利用率则是 4 除以 7。不是把每一份本身做大就能消掉气泡。

<div id="links" tabindex="-1">

### 34:13–35:23　这么难写的流水线，为什么不干脆放弃？

</div>

有种说法是，并行程序在加流水线之前，人还读得懂。那为什么要去碰它？一是切了层，相比每张卡都留完整模型能省存储，而且这件事还可以跟数据并行一块儿做。二是有些网络结构里，你真会看中它的通信方式。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 一条边界，每次只跟邻级交接"><img src="assets/slides/cs336-08-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：蓝框列出分层带来的存储收益和按激活大小计的点对点传输" /></figure>
<span lang="en">Why pipeline parallel?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2120" title="从 35:20 打开原片（新标签页，原站可能有声音）" aria-label="从 35:20 打开原片（新标签页，原站可能有声音）"><time>35:20</time></a></span></div></header>
<div>
<h4 id="p35-title">一条边界，每次只跟邻级交接</h4>
<p>若一个微批次有 b 条序列、每条 s 个位置、每个位置 h 个数，前向跨一个边界的是 b×s×h 个元素。更换阶段内的层数，不会让同一次交接自动变长。</p>
</div>
</div>
</div>
</section>

要传多大，看激活：batch 乘序列长度乘隐藏维度。而且这是点到点，一层交给另一层，不需要全组交换。次序排得好，网络可以用得很有效。实践中，常会把流水线摆到最慢的连接上。比如不同机群、甚至不同数据中心之间联络慢，就会考虑把阶段边界放在那里。

<div id="pp-qa" tabindex="-1">

### 35:23–36:35　同样八级，为什么两条线差那么多？

</div>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 把同样多的阶段交给大小不同的 batch"><img src="assets/slides/cs336-08-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：横轴流水线级数从 1 到 8，纵轴是每张 GPU 达到的每秒万亿次浮点运算，蓝线 batch 8，橙线 128" /></figure>
<span lang="en">Pipeline size versus batch size</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2170" title="从 36:10 打开原片（新标签页，原站可能有声音）" aria-label="从 36:10 打开原片（新标签页，原站可能有声音）"><time>36:10</time></a></span></div></header>
<div>
<h4 id="p36-title">把同样多的阶段交给大小不同的 batch</h4>
<p>橙线较平，蓝线随级数增加明显下降。这里是在特定实验下比较有效吞吐，不是把每张卡的空闲时间直接画成百分数。</p>
</div>
</div>
</div>
</section>

这组图来自 NVIDIA 的 Megatron 工作，后面还会碰到。他们把许多可选配置都跑了一遍。batch 够大，流水线级数多，仍有可能接近不用流水线时的利用率；可供安排的样本太少，级数一加，性能掉得很快。下一张有点复杂，先停一停，有问题吗？

**同学：** 前面说和 FSDP 相比，流水线的通信条件很好，具体是靠什么？

**Hashimoto：** 传的东西少。你传的是 batch 乘序列长度乘隐藏维度，在这里考虑的规模下，通常比把整个参数矩阵送过去小得多。

> 字幕把问句中的缩写记成 FSPD，按对比对象整理为 FSDP。「小得多」取决于实际形状，长序列、大微批次都能改变比较。

<div id="interleave" tabindex="-1">

### 36:35–37:13　能不能让反向插进前向的空档？

</div>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 给同一设备安排不止一段层"><img src="assets/slides/cs336-08-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：两条时间线比较普通和交错调度，蓝色前向，绿色反向，下图有更多细小的交接" /></figure>
<span lang="en">Utilization versus communication</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a></span></div></header>
<div>
<h4 id="p37-title">给同一设备安排不止一段层</h4>
<p>沿一行看，前向和反向轮流进来；再沿同一编号追踪一个微批次。把一张卡上的活拆成更多阶段，能减少灰色空档，也可能增加跨设备交接次数。</p>
</div>
</div>
</div>
</section>

大家还想出了更巧的排法。把原来的阶段再拆开，来自不同层、不同微批次的工作不一定整齐地分成前向一大片、反向一大片。可以在几份反向之间插入前向。这里讲者提到 DeepSeek 的工作。只要好好选每次前向、反向的时机，气泡还能再收小一些。

<div id="zero-bubble" tabindex="-1">

### 37:13–39:28　先把别人等着的梯度送走

</div>

还有个我觉得更妙的想法，叫零气泡流水线。它的出发点不只是换一换方块的顺序，而是先问清楚：反向计算这个方块里面，到底装了几件事？

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 把一个反向方块拆成 B 和 W"><img src="assets/slides/cs336-08-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：左图把反向分成传播激活梯度和求权重梯度，右图比较 1F1B 与两种填空排程" /></figure>
<span lang="en">Zero-bubble pipelining</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）" aria-label="从 39:00 打开原片（新标签页，原站可能有声音）"><time>39:00</time></a></span></div></header>
<div>
<h4 id="p38-title">把一个反向方块拆成 B 和 W</h4>
<p>F 是前向。B 把梯度传给前一个阶段，W 形成此处参数的梯度。下方两种方案用绿色 W 填一些原本的空档。浅黄的更新仍在末端，不能把尚未算出的梯度算进更新。</p>
</div>
</div>
</div>
</section>

沿计算图从末端倒着走，每到一个节点，一件事是继续把偏导传回去；另一件事是求这一处权重自己的梯度。对流水线来说，这两件事的紧迫程度完全不同。前一段在等信号，你不往回传，它就什么也干不了。权重那支却像是这条依赖链旁边的一个叶子。就让上一级开始工作而言，这一支晚点做也可以。

所以拆开。看 B，这些先做，尽快让信号传下去。再看 W，这些可以推迟，等本地出现空档时拿来补上。安排得好，几乎能把流水线塞满。代价是程序比你希望处理的复杂得多，能填多少还要看 B 和 W 各自的工作量。我第一次看到时真觉得，做系统还能想出这么巧的事情。

> **编者注**　「随时」只相对上一级等待的那条链而言。要算权重梯度，必须先有该层输入和上游梯度，推迟时不能提前释放它们，也不能拖过本次参数更新。零气泡是调度目标，不是任何负载都能达到的保证。

## 不沿深度切，沿宽度切会怎样？

<div id="width" tabindex="-1">

### 39:28–40:08　一次矩阵乘法能分成两次小的吗？

</div>

刚才是流水线。还有问题吗？好。一个很自然的类比是：把一段段层分出去，切的是网络的深度。可我们扩大模型时还有另一条轴，宽度。能不能沿宽度切？这就回到 Percy 讲过的张量并行。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 两边都得到同样形状的小答案，再相加"><img src="assets/slides/cs336-08-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：矩阵 X 按列拆成两块，A 按相应行拆，两项乘积相加得到 Y" /></figure>
<span lang="en">Model parallelism along width</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2370" title="从 39:30 打开原片（新标签页，原站可能有声音）" aria-label="从 39:30 打开原片（新标签页，原站可能有声音）"><time>39:30</time></a></span></div></header>
<div>
<h4 id="p39-title">两边都得到同样形状的小答案，再相加</h4>
<p>看结果左上角。用第 0、1 列得 0×10＋1×11＝11；用第 2、3 列得 2×12＋3×13＝63。同一个格子收到两份贡献，11＋63＝74。这里是相加，不是拼接两列结果。</p>
</div>
</div>
</div>
</section>

本质上就是把大的矩阵乘拆成小的矩阵乘，再把部分和合回去。想想之前的分块计算，也有同样的想法。这个基本动作在好多地方反复出现。

<div id="pair" tabindex="-1">

### 40:08–41:33　两个矩阵怎么切，才能把中间一步留在卡上？

</div>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 沿上、下两条支路各走一次"><img src="assets/slides/cs336-08-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：输入 X 从左进入，分别与 A 的两组列相乘，局部过 GeLU，再乘 B 的配对行，最后在 g 合并" /></figure>
<span lang="en">Tensor parallel · Paired matrices</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2450" title="从 40:50 打开原片（新标签页，原站可能有声音）" aria-label="从 40:50 打开原片（新标签页，原站可能有声音）"><time>40:50</time></a></span></div></header>
<div>
<h4 id="p40-title">沿上、下两条支路各走一次</h4>
<p>A 是横向拼列，B 是纵向叠行。左边 f 让两支都能读到相同的 X；右边 g 对两份 Z 的贡献作全归约，再经过 dropout。隐藏层两片没有在 GeLU 前做求和。</p>
<p>前向看 f 不改变数值、g 合并部分和；沿箭头反过来，g 让每支读到同一个上游梯度，f 才要加回两支对 X 的贡献。</p>
</div>
</div>
</div>
</section>

实际是什么样呢？把这张图里的 GeLU 那段拿出来。通常是一个 $X$ 进来，右乘矩阵 $A$，做非线性变换 GeLU，再乘 $B$ 投回去，得到输出 $Z$。现在我把 $A$ 拆成两个子矩阵，$B$ 也拆成两个，平行地做这两套计算，到末尾再汇合。

这里有个前后向的对偶关系，自己要实现 TP 时很要紧。前向在最左边，只是两边都拿同样的 $X$ 去算，$f$ 可以看成恒等。到了右端，$g$ 才做一次 all-reduce，把两边合在一起。反向就换过来。$g$ 是……对，$g$ 这时是恒等，因为传回来的那个偏导两边都用。等回到模块入口，我必须把两支算出的偏导相加，才能得到真正的输入梯度。所以现在在 $f$ 这边归约。

> **编者注**　40:15 附近口述把 $X$ 说在右边，图上它在最左。这里的恒等和求和针对一份逻辑输入、一份逻辑输出；没有凭空多出两份损失。

<div id="column" tabindex="-1">

### 41:33–42:22　行切和列切，在一个 Transformer 块里怎么配对？

</div>

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 前馈层和注意力层用了相似的分工"><img src="assets/slides/cs336-08-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：左边 MLP 先按列后按行，右边把注意力头分开，再用输出投影合并" /></figure>
<span lang="en">Column and row parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）" aria-label="从 42:00 打开原片（新标签页，原站可能有声音）"><time>42:00</time></a></span></div></header>
<div>
<h4 id="p41-title">前馈层和注意力层用了相似的分工</h4>
<p>把 Q、K、V 的输出列按头分开，各组在自己的头上做注意力；输出投影按配对的行拆。前馈层的上投影和下投影也是这个关系。归一化、路由器这类小模块可以复制。</p>
</div>
</div>
</div>
</section>

你们可能已经看出来了。一个块里，进 MLP 的那个投影、注意力里的那些输入投影，是按列切的。第二段恰好配上按行切的矩阵，也就是 MLP 的下投影和注意力的输出投影。很小的模块，像层归一化，还有 MoE 里的路由器，往往不值得再花开销分它。非线性也可以让各卡就地做。

<div id="fast" tabindex="-1">

### 42:22–44:03　张量并行为什么挑网络？

</div>

这种并行对资源非常饥渴。看刚才那张图，矩阵乘附近就有通信，前向在 $g$ 要归约，反向又有入口处的归约。传的量是激活那么大，而这样的事情发生得很频繁。真正吃紧的是通信。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 别只看卡数，再看什么时候出了机箱"><img src="assets/slides/cs336-08-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：3B 模型的每卡词元吞吐随 TP 度从 2 增到 32 而降低，8 到 16 之间降幅增大" /></figure>
<span lang="en">TP degree and interconnects</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）" aria-label="从 43:00 打开原片（新标签页，原站可能有声音）"><time>43:00</time></a></span></div></header>
<div>
<h4 id="p42-title">别只看卡数，再看什么时候出了机箱</h4>
<p>这套 GPU 系统的一台机器里有八张高速互连的卡。跨出那一组，通信条件改变。纵轴是每张卡每秒处理的词元数，不是整群机器处理的总数。</p>
</div>
</div>
</div>
</section>

所以在这里举的 GPU 机器上，通常会把 TP 限在一个节点里。一个机箱里八张卡连得很紧，做到八路还可以。再往外就到另一台机器了，链路慢得多，性能会突然掉一截。记住的是要用你手头最快的连接，而不是非要背八这个数。

这时候就可以想起开头的 TPU。那种大网格不一定有「这八张特别快，再出去突然变慢」的分界。规则的通信可以在网格上拿到很高的带宽，于是有人会把张量并行组做得比在 GPU 上大得多。换一种互连，你愿意拿来做 TP 和拿来做流水线的设备比例就会变。

> 42:26 附近字幕先说 computation hungry，42:48 又明确为 communication hungry；从两次归约和后面的网络对照看，重点是通信。预览在 42:30 显示第 42 页，42:40 退回第 41 页，42:50 再见第 42 页。

<div id="tp-pp" tabindex="-1">

### 44:03–44:56　没有流水线气泡，就一定更好吗？

</div>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 把每个阶段边界和每个块分开计"><img src="assets/slides/cs336-08-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：优点是不靠长队列填流水线，代价是每层都有激活尺寸的集合通信" /></figure>
<span lang="en">Tensor versus pipeline parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2650" title="从 44:10 打开原片（新标签页，原站可能有声音）" aria-label="从 44:10 打开原片（新标签页，原站可能有声音）"><time>44:10</time></a></span></div></header>
<div>
<h4 id="p43-title">把每个阶段边界和每个块分开计</h4>
<p>左下的流水线按一个微批次跨一次边界算 bsh 个元素；TP 行给的是每层约 8bsh×(n−1)/n 的归约载荷，n 为 TP 组大小。两行的计数单位不同，不能把 8 当成整网固定倍率。</p>
</div>
</div>
</div>
</section>

两种方法都拆模型，都能省一部分参数存储，也有机会省激活。张量并行的好处是没那种必须先填流水线的气泡。如果网络够快，不一定非靠大 batch 才能把计算单元用满。概念上也简单些，就是拆几次矩阵乘。

坏处呢？之前是 $bsh$ 这么多东西从一点交给另一点。现在每层都有以激活为单位的归约，而且参加的不止两张卡。能用高速互连就值得考虑 TP，慢的地方，多半要再考虑流水线。

> 字幕在 44:33 附近像是字母 a，原页写数字 8。这里说的全组参与仍是 all-reduce，不要按后面专家路由的 all-to-all 去实现。

## 参数装进去了，为什么一开始反向又不够了？

<div id="dynamic" tabindex="-1">

### 44:56–46:45　显存的最高点随计算移动

</div>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 红色山峰最高的时刻，不一定是总量最高的时刻"><img src="assets/slides/cs336-08-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：堆叠时间图中绿色参数、黄色优化器状态铺在下方，红色激活与蓝色梯度的峰错开" /></figure>
<span lang="en">Memory changes over time</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）" aria-label="从 46:00 打开原片（新标签页，原站可能有声音）"><time>46:00</time></a></span></div></header>
<div>
<h4 id="p44-title">红色山峰最高的时刻，不一定是总量最高的时刻</h4>
<p>先找红色快到顶的位置，再略往右看。反向已经产出一些蓝色梯度，红色激活还没放完。图例还区分临时量等，顶部标出的已分配与保留内存不是同一个数。</p>
</div>
</div>
</div>
</section>

讲到存储，还得把问题看细一点。最简单的想法是，显存不就是装参数那几位数吗？这对应图里绿色的部分。我们也谈过了优化器状态，就是黄色这块。现在看一张用 PyTorch 性能分析工具得到的图，你就会发现这两个远不是全部。

那些大红峰是激活。到了反向，沿途算出来的梯度也要有地方放。因此总量最大的时刻常常比激活最多的时刻稍晚一点：已经开始反向了，可许多激活还得留着。要降峰值，就得想想这个红色的大山包怎么办。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 先把每对柱子右边那根遮住"><img src="assets/slides/cs336-08-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：按 22B、175B、530B 和 1T 分组，蓝色为参数和优化器状态，绿色为激活" /></figure>
<span lang="en">Activation memory at larger scales</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2800" title="从 46:40 打开原片（新标签页，原站可能有声音）" aria-label="从 46:40 打开原片（新标签页，原站可能有声音）"><time>46:40</time></a></span></div></header>
<div>
<h4 id="p45-title">先把每对柱子右边那根遮住</h4>
<p>只比各组左边的基线。在这套配置下，蓝色部分没有随着总参数量等比例上涨，绿色却越来越大；红色虚线标出 80 GB。右边那些较矮的柱子用了额外节省手段。</p>
</div>
</div>
</div>
</section>

看大一点的语言模型。先别管写着 present work 那列，一会儿再谈。只看基线，即便序列只是相当长，还没到特别夸张的程度，激活也可能比参数那部分大得多。只想办法压权重，已经不够了。

<div id="square" tabindex="-1">

### 46:45–47:53　每层的激活跟哪些数一起长？

</div>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 括号外面的乘数要乘到两项上"><img src="assets/slides/cs336-08-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：每层保存量近似为 sbh 乘以括号内的 34 加 5as/h，旁边是符号表" /></figure>
<span lang="en">Activation memory per layer</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2830" title="从 47:10 打开原片（新标签页，原站可能有声音）" aria-label="从 47:10 打开原片（新标签页，原站可能有声音）"><time>47:10</time></a></span></div></header>
<div>
<h4 id="p46-title">括号外面的乘数要乘到两项上</h4>
<p>s 是序列长度，b 是微批次的序列条数，h 是隐藏宽度，a 是注意力头数。把括号乘开，第二项是 5abs²；固定其他量，把长度翻倍，它会变成四倍。系数已经带着这套保存策略的字节约定。</p>
</div>
</div>
</div>
</section>

要是该留的全留，可以先记一个粗略数。每层按 $sbh(34+5as/h)$ 估。为什么反复看见 $sbh$？序列中的每个位置、batch 里的每个样本、每个隐藏坐标，都会有相应的量要存。我们后面怎么省，都会再碰上这三个数。

至于括号里那个长得奇怪的 $5as/h$，它来自注意力里随长度平方增长的部分，连同相关的 dropout。像 FlashAttention 那样利用重算，就有机会不保存这一大项。

<div id="leftover" tabindex="-1">

### 47:53–49:21　切了一千份矩阵，为什么还有一项原封不动？

</div>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 找出没除以 t 的那个 10"><img src="assets/slides/cs336-08-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：按 TP 度 t 切开后，括号内变成 10 加 24/t 加 5as/(ht)" /></figure>
<span lang="en">Activation memory with TP</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a></span></div></header>
<div>
<h4 id="p47-title">找出没除以 t 的那个 10</h4>
<p>注意力和 MLP 的矩阵计算相关保存量可以跟着分。剩余项按本页分账：层归一化 4sbh，dropout 2sbh，注意力和 MLP 的输入 4sbh。三笔相加正好 10sbh。</p>
</div>
</div>
</div>
</section>

刚才我说模型并行还可以省激活，到底省在哪儿？TP 拆注意力和 MLP 里的矩阵乘。把 34 中的 24 那部分和注意力里按头分开的那部分除以张量并行度 $t$，已经很不错，大部分存储随卡数一起缩了。

可是还有层归一化、dropout，还有送进注意力和前馈层的输入。反向要用的中间结果得留下来。普通 TP 没有把层归一化分掉，自然也没分掉它要用的激活。假设你有一千颗芯片一起做 TP，本来以为能把激活压得特别小，结果还是得付那笔 $10sbh$。

> 48:11 附近讲者把 24 这项口头简称为 MLP。这里按讲义所在的注意力与 MLP 矩阵计算一起理解，不把 24 全部认作某一种算子的独立开销。

<div id="sp" tabindex="-1">

### 49:21–50:58　不沿特征切，换成每人留几个位置

</div>

这最后一块，一般用序列并行来补。这个名字我觉得非常容易误导人。等会儿还有一种叫上下文并行的东西，听上去倒更配得上「序列并行」这个名字。先看这里究竟在做什么。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 同一个块里交替换两种切法"><img src="assets/slides/cs336-08-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：归一化、dropout 和残差连接在序列并行区，注意力和前馈矩阵在张量并行区" /></figure>
<span lang="en">Sequence parallel and tensor parallel</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=2980" title="从 49:40 打开原片（新标签页，原站可能有声音）" aria-label="从 49:40 打开原片（新标签页，原站可能有声音）"><time>49:40</time></a></span></div></header>
<div>
<h4 id="p48-title">同一个块里交替换两种切法</h4>
<p>前向经过 g 时，把分开的位置收集起来；经过带横线的 g 时，按位置把相应的部分和归约分散回去。反向穿过同一边界，两种动作互换。图上方的长弧是残差支路。</p>
<p>这里说的逐点是对序列位置而言。归一化一个位置仍要看它的特征向量，不是把一个特征值单独拿去归一化。</p>
</div>
</div>
</div>
</section>

剩下的 $10sbh$ 主要在一些计算很轻的地方，比如层归一化。我不再按隐藏维度把它切开，而是沿序列轴切。要进入需要这些激活的部分时，就配上 all-gather 和 reduce-scatter。

这像不像 FSDP？我们需要注意力……应该说，需要激活。前向得往下算，反向求导又得读它。但中间那段时间，没必要让每张卡一直留着所有位置。按位置分着存，要用时再还原。前向图里的 $g$ 是全收集，$\bar g$ 是归约分散；反向两处的角色调过来。

<div id="rows" tabindex="-1">

### 50:58–52:15　表里最后两行只差哪一次切分？

</div>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 横着读一行，竖着只换一个条件"><img src="assets/slides/cs336-08-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：五行按无并行、TP、TP 加 SP、TP 加选择性重算、三者同用比较每层激活" /></figure>
<span lang="en">Activation memory · Five configurations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）" aria-label="从 51:00 打开原片（新标签页，原站可能有声音）"><time>51:00</time></a></span></div></header>
<div>
<h4 id="p49-title">横着读一行，竖着只换一个条件</h4>
<p>从第二行到第三行，10 也除以 t，平方项还在。从第二行到第四行，删掉平方项，10 没动。最后一行把两件事叠加，才是 34sbh/t。</p>
<p>右列是特定 Transformer、精度和保存策略下每个参与者每层的激活字节估计。不是参数、梯度和优化器都算在内的整机总量，也不是给每种架构的硬下限。</p>
</div>
</div>
</div>
</section>

现在来合账。什么都不并行，是 $34sbh$ 外加注意力那一块。做 TP，两类可切的部分能除以 $t$，但那些轻量操作还不能。再加 SP，把剩下那些也沿序列切开，保存量才整体跟着卡数缩小。

如果再肯重算，softmax 等中间量的那笔存储还可以省掉。于是剩下 $34sbh/t$。正常训练做手算时，我觉得可以把这个数当一个实际的低位参照。再加上优化器状态、参数和梯度，大致就能估一估要多少显存。

<div id="recompute-qa" tabindex="-1">

### 52:15–53:20　既然注意力能重算，MLP 为什么不能？

</div>

流水线和张量并行都讲过了。这里可能有些绕。我先停一下，进专家并行之前可以再问。

**同学：** 〔开头不清〕刚才说 $24/t$ 是 MLP 那部分。那部分不能也用重算再省一些吗？

**Hashimoto：** 能，MLP 也能重算。表里列出的范围之外，你还可以多做不少计算。只是要省这一项，反向时往往得把 MLP 再跑一趟，计算很贵，恐怕未必愿意。相比之下，注意力里那些重算通常划算一些，而且你很不想支付那个跟长度平方一起涨的存储代价。那实在很疼。

> 52:33.486 的字幕标有不可辨处，后半句里的 representation 按讲者回答整理为重算问题。这里正好限定了前面所谓的「下界」：是这组常用选择里的参照，不是越不过去的数学界。

## 分专家和分上下文，动的又是什么？

<div id="experts" tabindex="-1">

### 53:20–55:44　按整个专家分，还是把每个专家的矩阵切细？

</div>

现在看常用工具里最后一大块：专家并行。MoE 已经很常见，大模型中有不少都能利用这项好处。我自己会把它跟张量并行类比。两边都在拆前馈网络，都要为此付通信的代价；区别是，一个把矩阵拆了，另一个是把不同的 MLP 安排到不同设备上。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 先找词元出发的地方，再找专家住的地方"><img src="assets/slides/cs336-08-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：左图是带专家的编码器，右图将前馈专家分到设备，路由后分发再收回" /></figure>
<span lang="en">Expert parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）" aria-label="从 54:00 打开原片（新标签页，原站可能有声音）"><time>54:00</time></a></span></div></header>
<div>
<h4 id="p50-title">先找词元出发的地方，再找专家住的地方</h4>
<p>注意力下面的输入先在本地，路由决定每个词元去哪里。跨设备先 dispatch，把激活送去选中的专家；再 combine，把结果带回，按原来的词元位置合起来。不是每个词元都去每一台设备。</p>
</div>
</div>
</div>
</section>

从系统表现来看，张量并行……我是说，专家并行，也像 TP 一样需要很高的带宽，有机会把激活工作分散出去。可是如果本来就在做 MoE，给专家层选拆法时，通常先考虑 EP，再考虑继续加 TP。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 不要把本来就小的乘法切得更小"><img src="assets/slides/cs336-08-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：Megatron 指南比较专家层的矩阵形状、通信、计算图和词元重排" /></figure>
<span lang="en">Why prefer EP for expert layers?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3310" title="从 55:10 打开原片（新标签页，原站可能有声音）" aria-label="从 55:10 打开原片（新标签页，原站可能有声音）"><time>55:10</time></a></span></div></header>
<div>
<h4 id="p51-title">不要把本来就小的乘法切得更小</h4>
<p>图中以八位专家的配置举例，比较八路 EP、不切专家内部矩阵，与四路 EP 再配两路 TP。两边用的卡数可以相同，留下的本地矩阵大小和需要的路由工作却不同。建议针对专家层，不能推成整网禁用 TP。</p>
</div>
</div>
</div>
</section>

这张摘自 NVIDIA 的 Megatron 并行指南。我觉得它把 TP 的几个缺点列得很好。矩阵切得太细，留给 GPU 的乘法就小，利用率会掉。你希望矩阵乘尽量大，可 TP 正好让它变小。MoE 原本就只把一个词元交给少数专家，传被选中的稀疏路由激活，常比传一大组稠密的中间结果容易。

而且能直接把词元送到要处理它的位置。省掉一些计算……更准确地说，是省掉一些额外处理。反正已经有这些专家，把它们分散到设备上就很自然了。

> 字幕的 EP over RP 按第 51 页对比读作优先 EP 而非 TP；55:49 的 expert apparel 是同一话题下的疑似误识别。这里的「优先」还要看流量和负载，下一段就会碰到限制。

<div id="dispatch" tabindex="-1">

### 55:44–57:59　为什么要专门写一套发词元的库？

</div>

照这样说，大家像是应该随时用 EP。真做起来，问题远没那么简单。其实从 FSDP 往后讲的这些方法，TP、流水线，在系统上都不容易做好。这里我只举两个库，不展开内部实现，只想让你们知道这件事有多难。

> **画面对照 · 约 55:50–57:00**　预览另见一张讨论「把 EP 做好很难」的页面，左上是 DeepEP 字样和说明，右侧及下方有通信流程。它不在这份 73 页 PDF 里。57:10、57:20 回到[第 50 页的分发图](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p50)，57:30–57:50 又见前一张，左下多了黑底文字。小字不足以可靠辨读，不另编一个 PDF 页码。

DeepSeek 在 V3 那一时期做了自己的专家路由和分发库，这件事让我印象很深。他们一路看到很底层的 GPU 通信操作，想办法合并一些步骤，或者让硬件接过某些工作，把路由做得尽可能快。NVIDIA 也有类似的努力，讲到的是 Hybrid EP，同样在底层做高效分发。

为什么做到这个程度？因为一次又一次要做全组间的分发。每过一个这样的 MLP，就有词元要去不同地方。它们不到，专家的计算只能等。这样一来，不能光看一秒最多送多少东西；每一批词元多久能到，极其要紧。

还听说他们为了把最后一点性能挤出来，甚至找到了没有公开说明的 PTX 指令用法来加速通信。去追并行效率的前沿，有时要钻到这么低的层次。

> **编者注**　字幕把第一个库记作 DPP，画面标题区可辨 DeepEP；57:29 左右的 deep sea cloaks 结合语境可能指 DeepSeek 团队。PTX 是虚拟指令集，上面的轶事是讲者转述，不据此推断具体指令或加速比。

<div id="nesting" tabindex="-1">

### 57:59–59:22　八个数据副本之外，还要再找八张卡吗？

</div>

到现在为止，我把各种并行拆开讲，好像学会一块就能像搭积木一样扣上另一块。大多数场合差不多，像数据并行和张量并行就很容易组合。到了专家并行，有些约束得特别留心。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 同一组卡可以有两种分工"><img src="assets/slides/cs336-08-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：左图在两个数据副本间分专家，右图对照再配张量或流水线的安排" /></figure>
<span lang="en">Composing expert and data parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3510" title="从 58:30 打开原片（新标签页，原站可能有声音）" aria-label="从 58:30 打开原片（新标签页，原站可能有声音）"><time>58:30</time></a></span></div></header>
<div>
<h4 id="p52-title">同一组卡可以有两种分工</h4>
<p>固定看两列设备：在注意力处，它们可以各算各的样本；到了专家层，来自两边的词元可以在同一位专家前汇合。再加 TP 或 PP 时，要重新确认哪些卡持有同一份权重、哪些卡持有不同专家。</p>
</div>
</div>
</div>
</section>

旧一些的库里，一个很自然的组织法是，DP 用的那些副本也给 EP 用。假设有八路数据并行，就把专家分到这八个副本上。数据也分成八份，走到这里再按需要路由。也就是说先按 DP 把设备组划出来，EP 在这堆设备里面切。因为本来就要传词元，这么做很顺手。但它也给 EP 的规模加了上限，DP 和 EP 不再想怎么选就怎么选。

> 这一页的速记写成 EP 小于 DP。讲者刚举的是八个副本全用上，允许相等。约束来自这种组内安排，不是所有实现都要满足严格不等式。

<div id="fold-why" tabindex="-1">

### 59:22–61:00　注意力想多切，专家反而想少切

</div>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 同样多的卡，在两类层里重新编组"><img src="assets/slides/cs336-08-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：上方列出注意力和专家层对 TP 的相反偏好，下表用两套乘积描述相同设备" /></figure>
<span lang="en">Decoupling attention and expert groups</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3560" title="从 59:20 打开原片（新标签页，原站可能有声音）" aria-label="从 59:20 打开原片（新标签页，原站可能有声音）"><time>59:20</time></a></span></div></header>
<div>
<h4 id="p53-title">同样多的卡，在两类层里重新编组</h4>
<p>注意力一侧用 TP、CP、DP、PP；专家层一侧用专家内张量并行 ETP、专家并行 EP、专家的数据副本 EDP、PP。两列是对同一批设备的两种排法，不是把两列所有数字相乘。</p>
</div>
</div>
</div>
</section>

这里再讲一个由麻烦逼出来的有意思的设计。想想普通 MoE 改了哪里？它替换的是前馈层，注意力根本没动。我把专家摊得再开，也没帮注意力分工。为了拆注意力，我也许想把 TP 调得很高。

可是，如果同一套高 TP 也用在 MLP 上，那边已经有很多路 EP，再把每个专家的矩阵切一遍，剩下的乘法会小得可怜。于是出现冲突：注意力想要高 TP，专家 MLP 想要低 TP。近年的系统做法是把两边解开。注意力有自己的 TP 度，MoE 层有另一套。这样能把 EP、TP 和数据并行组合得更有效，当然，系统也更复杂了。

<div id="cp" tabindex="-1">

### 61:00–61:53　长序列拆开后，远处的键和值怎么过来？

</div>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 查询留在本地，键值块经过设备"><img src="assets/slides/cs336-08-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：两个设备各有查询块，横向箭头表示键值块向相邻设备传递" /></figure>
<span lang="en">Context parallelism and ring attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3690" title="从 61:30 打开原片（新标签页，原站可能有声音）" aria-label="从 61:30 打开原片（新标签页，原站可能有声音）"><time>61:30</time></a></span></div></header>
<div>
<h4 id="p54-title">查询留在本地，键值块经过设备</h4>
<p>每张卡处理长序列中的一段。为了让本地查询仍能看见别段允许访问的内容，图上移动的是键和值。只在各自一段里独立做注意力，依赖关系就变了。</p>
</div>
</div>
</div>
</section>

最后简短提一下上下文并行。对非常长的一条序列，把其中的激活分散给不同的加速器。可以让有关的块沿环传递，传到要用它们的地方，这跟 TPU 那种网格连接很合拍。讲到的 Ring Attention 就展示了这种路径。上下文并行是处理这类问题的常用办法，长上下文扩展训练和模型服务都用得上。概念跟前面有不少重合，今天就不往里推了。

<div id="tradeoffs" tabindex="-1">

### 61:53–63:20　把所有方法放在一张表里看

</div>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 红字提醒代价，不是给方法打总分"><img src="assets/slides/cs336-08-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：横向比较通信、每进程参数与激活、带宽、全局批量及使用难度；纵向比较数据、流水线、张量、序列或上下文、专家并行" /></figure>
<span lang="en">Recap · Parallelism trade-offs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）" aria-label="从 63:00 打开原片（新标签页，原站可能有声音）"><time>63:00</time></a></span></div></header>
<div>
<h4 id="p55-title">红字提醒代价，不是给方法打总分</h4>
<p>先固定本地工作量。数据并行用更多样本喂副本；流水线要有可排的微批次；张量并行有频繁的激活通信；专家并行要等路由。把 SP 和 CP 写在一行只说明都涉及序列，不能把两种计算视为相同。</p>
<p>表里把 FSDP 同步简写作梯度全归约。按第 25 页详细流程，这里是参数全收集和梯度归约分散。第一行 ZeRO-1 的课堂安排也与普通 DDP 有别。EP 行的「无」指不保证把所有激活按 EP 度缩小，不否认部分专家侧工作可以分散。</p>
</div>
</div>
</div>
</section>

第二部分到这里结束。看这张大表，前两行是数据并行那一家，下面是各种模型拆法。我把我觉得麻烦的地方标成了红色，很主观。想让你们看到的是：**没有一种并行处处都胜过其他办法。**

比如 FSDP，我特别喜欢，可它不直接帮你分激活，又会消耗全局 batch 的预算。那就给它配上 TP，激活可以少一些，也不必往 batch 里多加独立样本。但这时你又要很快的网络、很高的带宽。手边那些慢连接怎么办？也许得用另一种方法。大规模系统里常常几种一块儿上，道理就在这里。

<div id="moe-qa" tabindex="-1">

### 63:20–63:59　做了 MoE，流水线和 FSDP 还用得上吗？

</div>

**同学：** 〔前半句未辨明〕……它们也适用于 MoE 吗？还是只能……？

**Hashimoto：** 问的是流水线，还有 FSDP，能不能用在 MoE 上？当然能。过去一般把 EP 当成类似 TP 的东西，建议放在八张卡或者别的高速互连域里。现在已经有不少人不照着八这个数做了。即使如此，FSDP 或更一般的数据并行，加上流水线、张量并行，在前沿模型里都还用得非常多。

## 给定机器和 batch，怎样把并行方法配起来？

<div id="ratio" tabindex="-1">

### 63:59–66:05　把每层计算时间除以通信时间

</div>

你们在作业里也会做类似的事情。并行计算有一点很有趣，它是能动笔算的。给定分片方法，一层得做多少计算？选定通信方法，一层得送多少数据？给不同的分工分配不同数量的设备，这两笔账会怎么变化？分别算过，就可以再算组合。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 一条水平虚线，把等通信和有望盖住通信分开"><img src="assets/slides/cs336-08-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：在 4×4×4 网格上比较纯 FSDP、纯模型并行与混合方案，横轴为全局批量除以芯片总数，纵轴为计算耗时除以通信耗时" /></figure>
<span lang="en">FSDP versus model parallelism · TPU book</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a></span></div></header>
<div>
<h4 id="p56-title">一条水平虚线，把等通信和有望盖住通信分开</h4>
<p>横轴是 B/N，不要对混合布局一律读成每个数据副本拿到的样本数。蓝线只用 FSDP，橙线只用 MP，绿线合用两者。比值为 1 表示两种时间一样长。</p>
<p>图上约 400 和 850 两个分界来自这一组设备与模型假设。底部小表按每层比较算量和前后向通信字节，忽略门控那部分；不要把这里的 B 当成字节数。</p>
</div>
</div>
</div>
</section>

现在就能画出这样的图。固定一种 batch，选一种并行，看计算用时和通信用时的比值。只要计算段够长，**原则上**就可能把通信藏在计算下面。上方那条水平虚线标出分界。线以上，有机会把计算资源用足；掉到线下，就像从屋顶线的高效区滑下去，计算得等通信。

从右往左读会更有意思。按图的横轴，每颗芯片摊到两千这么多工作，纯 FSDP 已经相当好，瓶颈在计算。随着摊到的量变小，纯 FSDP 先碰到通信瓶颈。再怎么办？把模型并行混进来，这个例子里就是 TP。绿线在更小的 batch 区域也能维持在分界上方。你再换不同组合，目的就是继续把能有效工作的那段范围往外推。

> 算得比传得久，仍要有可以独立执行的计算和可同时使用的资源。这个比值不是实际 GPU 利用率；大于 1 也不保证所有传输都能隐藏。

<div id="recipe" tabindex="-1">

### 66:05–67:09　三维、四维，落到机器上怎么摆？

</div>

把这些办法放在一起，人们就叫它三维或四维并行。还有五维吗？我倒不确定。名字听上去复杂，可要我给一个起步办法，其实很简单。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 沿一行是一份模型，上下是不同数据副本"><img src="assets/slides/cs336-08-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：示意图有两行数据并行副本，每行三段流水线，每段内部还有几张卡合作" /></figure>
<span lang="en">3D or 4D parallelism</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a></span></div></header>
<div>
<h4 id="p57-title">沿一行是一份模型，上下是不同数据副本</h4>
<p>横向读，层依次分给第 0、1、2 段；段内再拆宽度或专家。纵向读，相同位置处理不同数据。箭头方向不同，传的东西也不同。左侧先解决容量，再用剩余设备扩大数据并行。</p>
</div>
</div>
</div>
</section>

第一步，无论用哪种办法，先把模型放进去。手里最好的互连给张量并行或专家并行。例如一台机器八张 GPU，就可以在里面做到八路。剩下还放不下的部分，用流水线往机器外扩，或者看带宽用 ZeRO 第三阶段，也就是 FSDP。

模型装下了呢？剩下的设备就尽量用来做数据并行。如果 batch 太小，还可以考虑梯度累积，争取更好的利用率。

> **编者注**　累积几次，能改变一次更新覆盖的样本量，也可能让某些梯度同步少做几次。但单次乘法没有因此变大，FSDP 每次前后向需要取的参数也未必少。要分清是在扩大有效 batch，还是在扩大一趟就能算的工作量。

<div id="guidelines" tabindex="-1">

### 67:09–68:05　倒着读一遍工程指南

</div>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 能少拆模型就少拆，要拆时先看高速域"><img src="assets/slides/cs336-08-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：左栏是减少模型并行、利用 NVLink 域与跨节点流水线，右栏是专家层和长序列的建议" /></figure>
<span lang="en">Megatron recommendations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）" aria-label="从 68:00 打开原片（新标签页，原站可能有声音）"><time>68:00</time></a></span></div></header>
<div>
<h4 id="p58-title">能少拆模型就少拆，要拆时先看高速域</h4>
<p>优先给数据副本留空间，与先拆到模型能放下，是从两端说一件事。指南把高频交换留在快速互连上；右栏另按专家层和长序列的结构给建议。</p>
</div>
</div>
</div>
</section>

大型并行训练库给的建议也差不多。我这里放了 Megatron 那份讲 MoE 的指南，稠密模型也能用其中不少想法。你会发现它是倒着讲的：第一条，尽量少做模型并行，尽量多做数据并行。只要能用更多卡来分数据，就这样做。

在 GPU 系统里，尽量把 EP 和 TP 留在 NVLink 高速域内，这里先想成一个机箱。要跨节点，再用流水线。做 MoE，专家层优先 EP；序列长，就考虑上下文并行，比如环形注意力。就是我们刚才讲的东西，换成了使用这些库的人会看到的说法。

<div id="sp-qa" tabindex="-1">

### 68:05–68:44　序列并行要不要另算一维？

</div>

讲最后一部分前，大家对这些维度怎么组合，还有什么想问的吗？

**同学：** 刚才您说上下文并行这个名字……序列并行……〔后半句不清。〕

**Hashimoto：** 对。序列并行通常和张量并行一起做，目的是减小激活占用。在很多用法里，它像是顺手加在 TP 上的一项改动，不是单独再摆一套并行。

> 68:18.010 开始的字幕含 decreasing parallel 和不可辨标记，问句不全；这里依据回答保留术语区别，不补出完整提问。

<div id="loop-qa" tabindex="-1">

### 68:44–69:37　假如同一组层要反复经过呢？

</div>

**同学：** 有人猜想会是循环使用同一块的 Transformer。这样一来，事情会更容易，还是更难？

**Hashimoto：** 这些循环 Transformer 的传闻，我也不知道该信多少。也许有吧，那会挺有意思。至于系统结构会怎么变，这个问题很好。

我猜 FSDP 这类办法会受影响。权重一会儿还要再用，就不好像之前那样拿来立刻扔了。换个方向看，留在手里就不用老去要。同样的东西反复用，参数效率高了，也许一些为放下参数才做的模型并行就没那么重要。至少对 FSDP 来说会很不一样。它刚才的节奏是取权重、放权重，再取、再放；在这个设想的循环里，你会想一直留着。

> 这是对共享权重的假设性讨论，不是对某个模型架构的确认。保留还是反复获取，仍取决于下一次使用隔了多远、能否承受那段驻留。

## 从扩展实验到真实配置，哪些数字值得带走？

<div id="sweep" tabindex="-1">

### 69:37–70:47　模型从十几亿长到万亿，哪个维度先停？

</div>

这篇工作已经有些年头，我仍觉得是非常好的材料之一。网络的基本限制没有变化得那么快。NVIDIA 和当时跟斯坦福有关的研究者一起，在许多规模、许多配置上跑了一遍，就想告诉你：规模变化，并行方法应该怎么跟着变？

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="英文课件第 59 页 · 顺着 TP、PP 两列往下，再回头算 DP"><img src="assets/slides/cs336-08-p59.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 59：Megatron-LM 扩展实验按参数量列出头数、宽度、层数、TP、PP、GPU 和吞吐，右侧补算 DP" /></figure>
<span lang="en">Scaling strategies · Narayanan et al. 2021</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4210" title="从 70:10 打开原片（新标签页，原站可能有声音）" aria-label="从 70:10 打开原片（新标签页，原站可能有声音）"><time>70:10</time></a></span></div></header>
<div>
<h4 id="p59-title">顺着 TP、PP 两列往下，再回头算 DP</h4>
<p>开头 TP 从 1 到 2、4、8，此后停在 8。再向下看，流水线从 1 逐渐加深，最后是 64。最后一行 3072 张卡，除以 8 再除以 64，只剩 6 个数据副本。</p>
<p>表格在问答开始前约 68:10 已经出现，之后镜头切到讲台。此处选重新开始解读表格时的样本，同一页只列一次。</p>
</div>
</div>
</div>
</section>

看，正是刚才的顺序。一开始尽量把设备留给数据并行。模型长大，TP 先往上加，碰到八就停下来。再往后，流水线越拉越长。大到一定程度，数据并行反倒降下去，最后只剩六路。不是不想再用 DP，而是得留出那么多张卡来分宽度和深度，才能放下这个模型。剩的才轮得到分数据。

<div id="scale" tabindex="-1">

### 70:47–71:20　卡多了，单卡的产出能不能稳住？

</div>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="英文课件第 60 页 · 纵轴已经除过卡数"><img src="assets/slides/cs336-08-p60.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 60：蓝线为单用 ZeRO-3，橙线为流水线、张量与数据并行组合，实虚线区分两种模型规模" /></figure>
<span lang="en">Scaling with three parallel dimensions</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）" aria-label="从 71:00 打开原片（新标签页，原站可能有声音）"><time>71:00</time></a></span></div></header>
<div>
<h4 id="p60-title">纵轴已经除过卡数</h4>
<p>第 30 页也见过这组趋势。原图说明全局 batch 固定，比较 175B 与 530B。横轴加卡，若每卡有效算量大致不变，合计才接近线性增加；不是总吞吐不变。</p>
</div>
</div>
</div>
</section>

配得好时，即使 GPU 数已经大得惊人，单卡利用得还是相当稳定。这也是为什么大家有动力把数据中心建得这么大。在我看来，算法和通信硬件已经好到让人有机会在很大规模、甚至跨中心训练时，仍把相当一部分算力用起来。

<div id="sweep-tp" tabindex="-1">

### 71:20–71:52　固定 64 张卡，宽度和深度应该各分几份？

</div>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="英文课件第 61 页 · 横轴是一对数，左边 PP，右边 TP"><img src="assets/slides/cs336-08-p61.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 61：64 张 A100 训练 162.2B 模型，比较五种流水线与张量并行组合，蓝橙两线分别为 batch 32 与 128" /></figure>
<span lang="en">Where to stop increasing TP</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4280" title="从 71:20 打开原片（新标签页，原站可能有声音）" aria-label="从 71:20 打开原片（新标签页，原站可能有声音）"><time>71:20</time></a></span></div></header>
<div>
<h4 id="p61-title">横轴是一对数，左边 PP，右边 TP</h4>
<p>从左向右 PP 由 2 增至 32，TP 由 32 降至 2；两条线在 8 和 8 附近都较高。右端两线拉开，是深流水线对 batch 更敏感。页脚写 machines，原图注给的口径是 64 张 A100 GPU。</p>
</div>
</div>
</div>
</section>

还有一组很好的定量证据：换不同 batch，TP 到哪里停？在这套设备上看，八很合适，超过八会碰到麻烦。另一边，流水线还是需要大 batch 才好用。为什么蓝线和橙线隔开了？流水线越深，batch 不够大带来的损失就越明显。

<div id="extra-work" tabindex="-1">

### 71:52–72:34　多算一次，反而能多处理几条序列？

</div>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p62-original" title="英文课件第 62 页 · 先比同一个 batch，再比各自能到的最右端"><img src="assets/slides/cs336-08-p62.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 62：固定 TP 为 8、PP 为 16，蓝线使用重算，一直延伸到比橙线大的 batch" /></figure>
<span lang="en">Activation recomputation and batch size</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）" aria-label="从 72:00 打开原片（新标签页，原站可能有声音）"><time>72:00</time></a></span></div></header>
<div>
<h4 id="p62-title">先比同一个 batch，再比各自能到的最右端</h4>
<p>两条线都有点的区域，不重算可能更快。用重算的蓝线能走到更右边，那时每秒处理的序列数反而可以更高。优势来自可用的配置范围改变，不是重算本身变成零开销。</p>
</div>
</div>
</div>
</section>

还有一件事，学过 FlashAttention 的人也许已经习惯了，也许还是会觉得反直觉。为什么会主动选择多做一遍计算？因为安排得好的激活重算能换回显存，显存又可以换成更大的 batch。机器有了足够多的工作，利用率就可能变好。所以多算，不一定让最后的有效吞吐变小。到这里，怎么从数字挑策略已经有个轮廓了。

<div id="olmo" tabindex="-1">

### 72:34–73:24　一种方法能用到多大规模？

</div>

最后看看几次训练，感受一下大家现在怎么配、做法又怎么变。AI2 的 Dolma 是一个七十亿参数的开源模型……说错了，是 **OLMo**，用 Dolma 数据集训练。这个 7B 模型用 FSDP 扩到相当多的加速器。具体多少张我一下记不起来了。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p63-original" title="英文课件第 63 页 · Dolma 是训练数据，模型叫 OLMo"><img src="assets/slides/cs336-08-p63.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 63：标题下嵌入分布式训练框架段落，说明经 PyTorch FSDP 分散权重和优化器状态" /></figure>
<span lang="en">OLMo · Data and model names</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）" aria-label="从 73:00 打开原片（新标签页，原站可能有声音）"><time>73:00</time></a></span></div></header>
<div>
<h4 id="p63-title">Dolma 是训练数据，模型叫 OLMo</h4>
<p>下方短注把 Dolma 当成了模型名，口头已更正。摘录还区分本地长期保存的高精度片、计算用的低精度权重和归约梯度的精度，不能套用前面那张 12 字节容量表。</p>
</div>
</div>
</div>
</section>

这说明，模型相对小时，单靠 FSDP 也能扩得出乎意料地好。我觉得有不少七十亿参数左右的模型就是这样练的。

> 72:46–72:54 附近保留了讲者自改。73:18 字幕的 7D-ish 按前后文读作 7B 左右；本段不据此补写设备数。

<div id="deepseek" tabindex="-1">

### 73:24–74:24　从稠密模型的 TP 到跨八台机器的 EP

</div>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p64-original" title="英文课件第 64 页 · 同一页在讲两代不同模型"><img src="assets/slides/cs336-08-p64.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 64：上部摘录介绍早期训练框架和重叠，下部单独列 V3 的 PP、EP 和 ZeRO 参数" /></figure>
<span lang="en">DeepSeek · Dense and expert layouts</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4410" title="从 73:30 打开原片（新标签页，原站可能有声音）" aria-label="从 73:30 打开原片（新标签页，原站可能有声音）"><time>73:30</time></a></span></div></header>
<div>
<h4 id="p64-title">同一页在讲两代不同模型</h4>
<p>不要把两块文字合成一份运行配置。上面提到 DP、TP、SP、1F1B 流水线和优化器状态分片；下面给 V3 的注记是 PP 16、EP 64，跨八个节点，另有 ZeRO-1。A2A 是专家分发所需的全到全交换。</p>
</div>
</div>
</div>
</section>

DeepSeek 在系统方面很有本事，做了一些特别的安排。早期这一个，用数据并行配 ZeRO 第一阶段，还有我们刚才说的张量并行、序列并行、流水线并行。到了 V3，记得 MoE 那节吧，它成了专家模型。保留流水线，又把专家并行摆到了原来张量并行承担的那个位置。

特别的地方是专家组有六十四路，要把八台机器编进一个 EP 域。组这么大，怎么让专家不老是空等？他们借用了排流水线时错开工作的办法，去覆盖全到全的传输，尽量减少利用率低的那些时段。这不是单把 EP 那个数字改大就能得到的。

<div id="yi" tabindex="-1">

### 74:24–74:51　同一类组合，换一个模型再看一次

</div>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p65-original" title="英文课件第 65 页 · 分别读稠密模型与专家模型的说明"><img src="assets/slides/cs336-08-p65.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 65：上方摘录谈优化器分片、节点内通信和流水线，下方把 Yi 与后来的专家方案并列" /></figure>
<span lang="en">Yi and Yi-Lightning</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></span></div></header>
<div>
<h4 id="p65-title">分别读稠密模型与专家模型的说明</h4>
<p>Yi 的注记是 ZeRO-1 加 TP、PP。下方另提 Yi-Lightning 时强调用 EP 承担原先一部分 TP 的工作。不要倒推出所有 Yi 版本都一样。</p>
</div>
</div>
</div>
</section>

另一个开放权重的例子是 Yi。还是 ZeRO 第一阶段配 TP 和 PP，经典的数据、张量、流水线三种并行组合。换成 MoE 后，常把专家那边的 TP 换成 EP。两者在这里想完成的任务相近，可沿天然的专家边界来分，可能效率更好一些。

<div id="llama" tabindex="-1">

### 74:51–75:54　同一批卡，为什么长上下文阶段少了那么多数据副本？

</div>

走到另一个极端，看非常大的稠密模型 Llama 3。我很喜欢它那份报告，因为很少有人不光笼统说用了些什么，还把不同训练阶段的配置都列了出来。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p66-original" title="英文课件第 66 页 · 盯住中、下两行相同的 16,384 张卡"><img src="assets/slides/cs336-08-p66.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 66：表格列出三个训练阶段的设备数、TP、CP、PP、DP、序列长度、批量和吞吐" /></figure>
<span lang="en">Llama 3 405B · Three training phases</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4510" title="从 75:10 打开原片（新标签页，原站可能有声音）" aria-label="从 75:10 打开原片（新标签页，原站可能有声音）"><time>75:10</time></a></span></div></header>
<div>
<h4 id="p66-title">盯住中、下两行相同的 16,384 张卡</h4>
<p>中行 TP 8、CP 1、PP 16、DP 128；末行 TP 8、CP 16、PP 16、DP 8。序列从 8,192 拉到 131,072，长度变成 16 倍。上下文分工扩大 16 倍，数据副本恰好只剩原来的十六分之一。</p>
<p>这里 Stage 1、2、3 是小批量起步、主体预训练、长上下文三个训练阶段，不是 ZeRO 级别。报告摘录按从内向外的 TP、CP、PP、DP 谈网络带宽与延迟要求。</p>
</div>
</div>
</div>
</section>

第一行是很开头那段热身，先略过。重点看中间，主体预训练是八路 TP，一路 CP，也就是没另拆上下文，十六级流水线，数据并行足足一百二十八路。最后要一个能处理很长上下文的模型，就进入扩展阶段。他们把 CP 大幅提上去，把 DP 降下来，用同样的设备去扛这段特别费显存的训练。

再注意，这是张量并行，不是专家并行。405B 这一版是很大的稠密模型，并不是 MoE。

<div id="faults" tabindex="-1">

### 75:54–76:25　跑得快还不够，机器会出故障

</div>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p67-original" title="英文课件第 67 页 · 这里数的是中断事件"><img src="assets/slides/cs336-08-p67.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 67：表题为 54 天预训练中意外中断的原因分类，列出设备、显存、软件、网络和主机等" /></figure>
<span lang="en">Llama 3 405B · Interruptions</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></span></div></header>
<div>
<h4 id="p67-title">这里数的是中断事件</h4>
<p>第一行 Faulty GPU 的中断次数列写 148，显存等故障另列。它不是坏掉的不同 GPU 的台数，也不是所有中断数。表内第一行百分比与其他行推得的分母并不吻合，别拿它反算可靠性。</p>
</div>
</div>
</div>
</section>

顺便说件今天不会细讲的事。将来你在这样的公司做基础设施，就会知道 GPU 老是会出故障。这里讲者拿表中 148 这个数举例。除了让并行跑得快，还得有冗余，训练过程中各种各样的意外才有办法处理。这里还有一整个分布式系统的问题。

<div id="gemma" tabindex="-1">

### 76:25–77:04　换到 TPU 上，非做流水线不可吗？

</div>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p68-original" title="英文课件第 68 页 · 放大网格，而不是先增加流水段"><img src="assets/slides/cs336-08-p68.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 68：摘录给出 2B、9B、27B 三档模型在 TPU 上的数据副本和模型分片" /></figure>
<span lang="en">Gemma 2 · TPU configurations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a></span></div></header>
<div>
<h4 id="p68-title">放大网格，而不是先增加流水段</h4>
<p>三档分别为 512×1、1024×4、768×8，对应 512、4096、6144 颗芯片。页左把方法概括为全分片与 TP、SP，摘录说的是类似 ZeRO 的分片技术，不等于指定 PyTorch 的具体封装。</p>
</div>
</div>
</div>
</section>

Google 这边的 Gemma 2，讲的是 FSDP 这一路，加上张量并行及配套的序列并行。我拿它出来，是因为它很像前面说的 TPU 那种主张：有了很大的环面网格，在网格上扩张量并行，未必非要做流水线。我也不清楚这条路能不能一直走下去。至少在 Gemma 这里的规模，它能工作。

> 76:24 后字幕多处作 Gamma，按第 68 页标题和摘录整理为 Gemma 2。

## 推荐配置和原始训练记录，能不能混着读？

<div id="mixtral" tabindex="-1">

### 77:04–77:54　不同层完全可以有不同的组

</div>

再看一些模型的配置。我查到一处很有用的地方：NVIDIA 有个 Megatron Bridge 仓库，给不同规模、不同设置的模型放了许多推荐训练配置。你想知道像八个专家的 8×22B，或 DeepSeek-V3 这样的结构，工程上会建议怎么拆，就可以去看这类材料。

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p69-original" title="英文课件第 69 页 · 不要把表外的猜测当作表内实测"><img src="assets/slides/cs336-08-p69.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 69：Megatron 摘表比较 Mixtral 8×7B、8×22B 和 DeepSeek-V3 的配置，8×22B 一行用 256 张卡" /></figure>
<span lang="en">Mixtral 8×22B · Megatron example</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4640" title="从 77:20 打开原片（新标签页，原站可能有声音）" aria-label="从 77:20 打开原片（新标签页，原站可能有声音）"><time>77:20</time></a></span></div></header>
<div>
<h4 id="p69-title">不要把表外的猜测当作表内实测</h4>
<p>8×22B 一行列 TP 4、PP 4、CP 1、EP 8。页上另写 DP「可能为 2」，是按特定乘法补的数。若按注意力侧 TP×CP×DP×PP 计，同一批 256 卡的 DP 是 16；若专家内也切四份，专家副本数才是 2。没有组定义时不要把两者互换。</p>
</div>
</div>
</div>
</section>

看 Mixtral，EP 八路，PP 四级，还给注意力配了四路 TP。跟刚才的经验相符，专家组大约控制在八张卡。

> 口述开头字幕作 Mistral，原页为 Mixtral。口头的年份说法和推荐配置都不能证明原作者何时、怎样训练了这个模型。这里解读的是推荐方案。

<div id="nemotron" tabindex="-1">

### 77:54–78:04　长上下文加专家，哪两项可以同时很大？

</div>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p70-original" title="英文课件第 70 页 · 先看这段出自哪一个训练阶段"><img src="assets/slides/cs336-08-p70.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 70：摘录来自长上下文扩展阶段，列出 CP 64、TP 2、EP 64" /></figure>
<span lang="en">Nemotron 3 Super 120B-A12B</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）" aria-label="从 78:00 打开原片（新标签页，原站可能有声音）"><time>78:00</time></a></span></div></header>
<div>
<h4 id="p70-title">先看这段出自哪一个训练阶段</h4>
<p>下方速记按 TP、PP、CP、EP 写成 2、0、64、64；摘录没给出一个可作乘数的 PP 度。不能把 0 放进设备数乘积，也不能从这里还原全部阶段。下一张总表把这一项留成问号。</p>
</div>
</div>
</div>
</section>

Nemotron 3 Super 也走了类似 DeepSeek-V3 的方向。这里专家并行很大；又因为所引这部分讲的是长上下文扩展，上下文并行也很大。要记得限定到这段材料说的阶段。

<div id="qwen" tabindex="-1">

### 78:04–78:50　写着同一个 TP 度，为什么表现还会不一样？

</div>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p71-original" title="英文课件第 71 页 · 先分清大小两档，再看每档的并行轴"><img src="assets/slides/cs336-08-p71.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 71：左表给出预训练、全量微调和参数高效微调的组合，右边另列不同工作负载的配置选项" /></figure>
<span lang="en">Qwen 3 · Suggested configurations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4690" title="从 78:10 打开原片（新标签页，原站可能有声音）" aria-label="从 78:10 打开原片（新标签页，原站可能有声音）"><time>78:10</time></a></span></div></header>
<div>
<h4 id="p71-title">先分清大小两档，再看每档的并行轴</h4>
<p>小档 30B-A3B 一行 TP 1、PP 1、EP 8；大档表内写 235B-A22B，建议 TP 2、PP 8、EP 32。页眉的 225B 与表内不一致，这里以表格辨识这组数。</p>
<p>右边是一组基准选择，不能把每行软件和硬件选项都推成模型作者采用的配方。</p>
</div>
</div>
</div>
</section>

最后一个是 Qwen 3。大档也走了比较大的专家并行，三十二路，八级流水线，还用两路 TP 拆注意力之类的矩阵。

NVIDIA 团队对不同模型怎么并行还做了许多基准比较。这里我不逐项解释，有兴趣可以去 Bridge 仓库看。哪怕只在 TP 这一项里面，仍有不少可以调的配置，性能差别可能很明显。这些东西真正拼到一起，系统集成工作很重。

<div id="patterns" tabindex="-1">

### 78:50–79:21　把表格遮去型号，还看得出什么规律？

</div>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p72-original" title="英文课件第 72 页 · 问号、没有启用、度数为一，要分开读"><img src="assets/slides/cs336-08-p72.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 72：按 DP、TP 或 SP、EP、PP、CP 汇排列举稠密与专家模型，混有训练报告和 Megatron 示例" /></figure>
<span lang="en">Overview of parallelism choices</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></span></div></header>
<div>
<h4 id="p72-title">问号、没有启用、度数为一，要分开读</h4>
<p>横向读前先认清出处和训练阶段。问号表示未给出，0 有时表示该方法不用，1 表示这一轴没有再切。汇总中有些格子是讲者的简记或推测，不能靠逐行相乘复原世界大小。</p>
</div>
</div>
</div>
</section>

我把这些放在一张表里，看看有什么共同点。能做数据并行时，大家都很愿意把数据并行域做大。TP 通常不超过八。EP 现在却可以相当大，我觉得这部分得益于 DeepSeek-V3 那一批为大规模专家并行建设的基础设施。再看长上下文，那里你会看到很大的 CP。

<div id="end" tabindex="-1">

### 79:21–80:05　把快链路、慢链路和 batch 一起安排

</div>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p73-original" title="英文课件第 73 页 · 几种资源没有必要用同一种办法消耗"><img src="assets/slides/cs336-08-p73.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 73：结尾列出多机多卡、组合而非单一方法、选择组合的经验规则" /></figure>
<span lang="en">Recap · Parallelism at scale</span><div><a href="https://cs336.stanford.edu/lectures/lecture_08.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=6-cXp-aOmdg&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）" aria-label="从 80:00 打开原片（新标签页，原站可能有声音）"><time>80:00</time></a></span></div></header>
<div>
<h4 id="p73-title">几种资源没有必要用同一种办法消耗</h4>
<p>装不下时先找该拆的对象；频繁互相等待的工作往高速域里放；跨慢链路和可用的样本预算再分别安排。能否接近满利用率仍要看具体条件。</p>
</div>
</div>
</div>
</section>

最后把整讲收起来。规模过了某一点，得同时考虑多张卡、多台机器，也许还得考虑多个数据中心。想在那种规模上高效工作，就要把手头不同的方法都拿出来。有快链路，有慢链路，还有一些办法要靠足够大的 batch。你希望别浪费其中任何一种资源。

好在，把这些并行方式组合起来，还是有一些相当简单、讲得通的经验规则。条件合适，有机会把计算硬件用得很充分。好，下周我想该讲缩放定律了。

## 哪些时间可以回查，哪些地方没有字幕？

小标题用对应段首字幕的起点，终点取下一段的起点，最后一段取末条字幕结束；四舍五入到秒。全片以分钟累计，所以 75:10 是 1 小时 15 分 10 秒。连续的标题只是导航，不表示每一秒都有可辨讲述。

| 没有字幕的区间 | 相邻话题 |
| --- | --- |
| 00:00.000–00:05.240 | 片头，第一条字幕之前 |
| 27:31.220–27:34.280 | 问逐层通信量之后、回答之前 |
| 36:32.820–36:35.380 | 问流水线通信量的回答之后 |
| 47:49.580–47:52.360 | 提到 FlashAttention 重算后 |
| 52:26.100–52:30.600 | 停下来请同学提问 |
| 53:01.950–53:04.880 | 回答 MLP 重算代价时 |
| 53:16.830–53:19.710 | 转到专家并行前 |
| 68:22.330–68:25.670 | 同学追问序列并行之后 |
| 71:17.270–71:20.210 | 切入不同 TP 配置的比较前 |
| 80:05.220–80:10.000 | 末句之后 |

上表列片头、片尾和每段超过两秒的内部空隙。没有字幕不等于静音。下表标的是含不可辨片段的**整条字幕**范围，不是缺字在音轨里的精确边界。

| 字幕序号 | 含不可辨标记的整条字幕 | 可以定位的上下文 |
| --- | --- | --- |
| 94 | 04:00.590–04:03.710 | 提问中只辨得 reduce-scatter 等片段 |
| 98 | 04:07.910–04:10.570 | 追问不全，随后讲者承认另有分解 |
| 638 | 26:14.160–26:15.840 | 关于上一张卡怎样取得梯度的问句开头 |
| 1263 | 52:33.486–52:35.320 | 询问能否再省 MLP 那部分保存量 |
| 1497 | 63:21.740–63:23.540 | 问 MoE 能否采用 PP 和 FSDP |
| 1615 | 68:18.010–68:22.330 | SP 名称追问的尾部 |

## 来源与使用范围

- **课堂**　Tatsunori Hashimoto，Stanford CS336 Spring 2026，Lecture 8: Parallelism，课表 4 月 22 日；Stanford Online 于 4 月 28 日发布。按单片 80:10 定位，播放列表的时长多一秒。依据本片 1,870 条 en-US 字幕逐段译述，合并口头重复，保留疑词和讲者自改。平台标记为非自动字幕，不等于逐句听校；未核音。
- **原页**　[斯坦福课程官网 PDF](https://cs336.stanford.edu/lectures/lecture_08.pdf) 与[固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_08.pdf)内容一致。按 73 个物理页对照，固定提交是 2026 年 9 月 12 日的学期后快照。讲义中的论文图、报告、库文档及评论归相应作者；课堂引述和推荐配置不作独立实测。ZeRO 的原论文范围、公式与评测界限见[课程资料](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=ledger)。
- **画面**　预览时间来自本片公开的 320 × 180 预览序列，每 10 秒一个样本。各页选能辨认的一次，不是首次出现或精确换页时刻。封面来自教室投影；EP 另有与固定 PDF 不同的画面，见[分发库一段](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=dispatch)。不是逐帧看过视频。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。原页取自讲义 PDF，并非录像截图。课堂内容按发言顺序自主译述，图下是编者读图说明。
