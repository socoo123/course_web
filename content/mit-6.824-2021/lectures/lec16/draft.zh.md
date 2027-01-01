---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 16: Big Data: Spark；qXb5rDGqFdc 英文原语言自动字幕
video: Lecture 16: Big Data: Spark · 78:48 · MIT 6.824: Distributed Systems · 上传日期 2021-04-30
license: 本视频独立元数据为 Creative Commons Attribution license (reuse allowed)，具体版本未提供；本文为自主中文逐段整理译述。 板书及原片内引图分别归讲者与原作者。
status: 全部 2026 条字幕按序文本阅读，整理为 30 个连续时间段，含约 55 分钟后的全部可恢复问答；按原片核对课堂代码与板书，未回听音轨。字幕区间并集 127 处间隙共 216.290 秒，最长 11 秒，不是静音检测；原始末条至 78:50，比整数片长多 2 秒。课堂窄依赖定义、PageRank shuffle、collect/count 与调度器容错疑点均单列校注。
---

# L16 中文译稿：Spark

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

先追踪同一条日志怎样经过 filter，再看它所在的 worker 被划掉以后，哪一段需要重跑。课堂几次在同一页换笔、改字，尤其注意蓝色 collect 与后来绿色的 count，以及课后学生要求多画几个子分区的那一刻。

## 计算结果还没出现，RDD 里有什么？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–02:00 回到 MapReduce，看看迭代计算需要什么

今天讲 Spark。它与学期开始时的 MapReduce 联系很紧密；大家在当时的 Lab 1 中实现过 MapReduce，而 Hadoop 是这套思路的开源实现。讲师把 Spark 非正式地称为它的后继者：面对需要大量机器处理的大数据和数据科学计算，Spark 已经很流行。

论文主要作者 Matei Zaharia 在博士研究中开展这项工作，后来与其他人创办 Databricks，将其商业化，同时支持 Apache 开源项目。它吸引人的原因之一，是能表达比单轮 MapReduce 更广的应用，尤其是迭代式计算。

接近两分钟时，讲师发现本地演示环境似乎出了问题，暂停检查。约 02:15 可见共享区域转黑，稍后重回原页；仅凭画面和字幕无法判定具体原因。

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）">02:00</a>–05:00 内存复用与这堂课的历史范围

短暂停顿后继续。如果程序需要做一轮 MapReduce，再把结果交给下一轮，然后再做下一轮，Spark 可以把中间结果留在内存，并提供相应的编程支持，避免轮轮写出、重新读取。

这与上一讲 FaRM 只有很宽泛的联系：两者都希望利用内存。FaRM 的对象是内存数据库；这里是大规模分析计算中的数据集，不能因此把二者的事务与故障模型混为一谈。

讲师提醒，论文发表于 2012 年，后来已有其他语言前端，不只 Scala；2021 课堂也提到 DataFrame。他用“带显式列的 RDD”帮助建立直觉，并说本讲仍以 RDD 解释共同思想。这不是 DataFrame 的完整定义，也不是关于当前版本接口弃用状态的结论。

<section class="lecture-slide rag-ppt" id="s0255" aria-labelledby="s0255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0255-original" title="课堂板书 04:15 · 先从“后继者”的引号读起"><img src="assets/screen/mit-6824-16-t0255.webp" width="1704" height="958" alt="课堂板书 04:15：Spark 2012 标题下写出 Hadoop、应用范围与内存计算。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=255" title="从 04:15 打开原片（新标签页，原站可能有声音）" aria-label="从 04:15 打开原片（新标签页，原站可能有声音）"><time>04:15</time></a></div></header>
<div>
<h4 id="s0255-title">先从“后继者”的引号读起</h4>
<p>标题是 Spark (2012)。讲师给 Successor 加了引号，下面另起两行写应用范围和内存计算。先把这两条当问题：哪些程序因此更好写，哪些数据因此少读一次？</p>
</div>
</div>
</div>
</section>

这项研究既有广泛应用，也帮助作者获得 ACM 博士论文奖，属于影响很大的博士研究。接下来通过例子理解编程模型、执行方式和容错。

> **时间边界：** 原始字幕在 02:09.840–02:20.840、02:23.840–02:34.840 各有 11 秒间隙，与这一段环境检查相邻。没有据此补写操作，也未通过音轨确认这些区间是否安静。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–08:00 一个 RDD 可以先只是“怎样得到数据”的描述

从论文中的日志分析例子开始。用户可以启动 Spark，以交互方式输入命令。第一步定义 `lines`，它代表 HDFS 文件中的各行。文件很大，分散在多个分区；例如第一批记录属于 P1，下一批属于 P2。

输入这行定义时，还没有把整个文件读入集群、处理所有记录。此时得到的是一个 RDD 对象，说明数据在哪里、怎样取得它。这就是惰性计算：真正工作推迟到需要结果的时候。

<section class="lecture-slide rag-ppt" id="s0435" aria-labelledby="s0435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0435-original" title="代码与板书 07:15 · 一行 textFile，右边却画了许多格"><img src="assets/screen/mit-6824-16-t0435.webp" width="1704" height="958" alt="代码与板书 07:15：lines 定义指向多个分区，下面还有 filter 和 persist。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=435" title="从 07:15 打开原片（新标签页，原站可能有声音）" aria-label="从 07:15 打开原片（新标签页，原站可能有声音）"><time>07:15</time></a></div></header>
<div>
<h4 id="s0435-title">一行 textFile，右边却画了许多格</h4>
<p>蓝箭头把 lines 的定义连向 P1、P2、P3。左边是一个集合的描述，右边是它可以被分别处理的部分；现在还没有一格写着计算结果。</p>
</div>
</div>
</div>
</section>

RDD 的操作大体分两类：transformation 描述从一个 RDD 得到另一个 RDD；action 才触发计算，例如 `count` 或 `collect`。RDD 本身只读、不可变，转换不会原地改写已有数据集。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–12:00 过滤日志，标记复用，再把转换串成流水线

第二步对 `lines` 过滤，只保留以 `ERROR` 开头的行，得到新 RDD `errors`。此时仍然只是积累配方，形成 lineage graph，即数据如何由前面的数据产生的依赖图。

<section class="lecture-slide rag-ppt" id="s0555" aria-labelledby="s0555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0555-original" title="课堂引表与板书 09:15 · 顺着返回类型读这张表"><img src="assets/screen/mit-6824-16-t0555.webp" width="1704" height="958" alt="课堂引表与板书 09:15：代码旁注 immutable，下方论文操作表区分转换和动作。" /></figure>
<div><span>课堂引表与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=555" title="从 09:15 打开原片（新标签页，原站可能有声音）" aria-label="从 09:15 打开原片（新标签页，原站可能有声音）"><time>09:15</time></a></div></header>
<div>
<h4 id="s0555-title">顺着返回类型读这张表</h4>
<p>左侧两箭头分指 Transformations 与 Actions。上半部的 filter 仍返回 RDD；下半部的 count 返回 Long，collect 返回序列。旁边的 immutable 指向 RDD，不是说用户程序不能再给变量赋值。</p>
</div>
</div>
</div>
</section>

等真正开始运行时，读取和过滤不必先把整份中间数据写成文件。可以读取一些记录，马上交给过滤，再继续下一批；后面还有转换时，就继续向下传递。讲师用流水线描述这个过程。

调用 `errors.persist()` 表示，希望这份错误日志在计算出来后留在内存，供后续查询复用。它并不立即触发计算。以后继续分析同一批错误信息，就不必每次从 HDFS 重读全部日志，再重复过滤。

<section class="lecture-slide rag-ppt" id="s0705" aria-labelledby="s0705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0705-original" title="代码与板书 11:45 · 画出错误行，不代表已经读过文件"><img src="assets/screen/mit-6824-16-t0705.webp" width="1704" height="958" alt="代码与板书 11:45：P1 下出现错误分区，persist 一行加了下划线。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=705" title="从 11:45 打开原片（新标签页，原站可能有声音）" aria-label="从 11:45 打开原片（新标签页，原站可能有声音）"><time>11:45</time></a></div></header>
<div>
<h4 id="s0705-title">画出错误行，不代表已经读过文件</h4>
<p>右侧 P1 下方多了 Error 小框，上面是原分区。左边下划线落在 persist：要留下的是筛过的内容。真正第一次填这个框，还要等后面的动作。</p>
</div>
</div>
</div>
</section>

这已与多次独立 MapReduce 作业不同：作业之间若通过文件系统交换结果，要付出重新读取等成本；这里让跨查询复用成为编程模型的一部分。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–14:00 问答：分区并行、lineage 与事务日志

**问：P1 和 P2 中的错误日志能并行提取吗？** 可以。调度器把不同分区的任务交给不同 worker；各 worker 可以同时处理自己的分区。讲师同时提到流水线中的并行直觉，后面会进一步区分。

**问：lineage 与以前见到的事务日志，区别只是操作粒度吗？** 讲师说，事务日志通常按线性顺序记录操作，而 lineage 可以分叉、合并，一个转换可能依赖多个 RDD。两者都有“从开始状态按确定性操作恢复结果”的相似性，但不是同一种结构或协议。

**问：filter 可以各分区独立做，join、sort 呢？** 它们更复杂，稍后讨论。

**问：persist 是开始计算的时刻吗？** 不是。当前还都是描述，必须等到 action。

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–17:00 两个查询共用 errors，动作的名字不能混淆

讲师指着论文中的两个后续命令：一个查询包含 MySQL 的错误并计数，另一个筛选包含 HDFS 的错误、取出时间字段，再返回结果。它们展示的是同一 `errors` 可以被不同查询复用。

<section class="lecture-slide rag-ppt" id="s0855" aria-labelledby="s0855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0855-original" title="代码与板书 14:15 · 把同一配方交给不同 worker"><img src="assets/screen/mit-6824-16-t0855.webp" width="1704" height="958" alt="代码与板书 14:15：多个 W 分别画在 P1、P2、P3 上方，前两个分区下有结果框。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=855" title="从 14:15 打开原片（新标签页，原站可能有声音）" aria-label="从 14:15 打开原片（新标签页，原站可能有声音）"><time>14:15</time></a></div></header>
<div>
<h4 id="s0855-title">把同一配方交给不同 worker</h4>
<p>分区上方的 W 与下方的 P1、P2 对齐。第二格下面也有过滤后的结果框，说明可以分两路做，而不是先过滤完整个文件再拆开。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0885" aria-labelledby="s0885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0885-original" title="课堂代码 14:45 · 两个查询，先看最后一个词"><img src="assets/screen/mit-6824-16-t0885.webp" width="1704" height="958" alt="课堂代码 14:45：上方 MySQL 查询圈出 count，下方 HDFS 查询末行写 collect。" /></figure>
<div><span>课堂代码</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=885" title="从 14:45 打开原片（新标签页，原站可能有声音）" aria-label="从 14:45 打开原片（新标签页，原站可能有声音）"><time>14:45</time></a></div></header>
<div>
<h4 id="s0885-title">两个查询，先看最后一个词</h4>
<p>上面一段筛 MySQL，圈的是 count；下面筛 HDFS，再 split 取字段，末行写 collect。哪怕两份结果都要回到用户程序，回来的是数还是记录仍有差别。</p>
</div>
</div>
</div>
</section>

HDFS 查询的依赖链可以画成：`lines` → 过滤 ERROR 得到 `errors` → 过滤 HDFS → 提取时间字段 → 最后执行动作。中间 RDD 即使没有单独赋变量名，也仍然存在于这份计算描述中。

<section class="lecture-slide rag-ppt" id="s1005" aria-labelledby="s1005-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1005-original" title="代码与板书 16:45 · 把三行表达式展开成四个数据版本"><img src="assets/screen/mit-6824-16-t1005.webp" width="1704" height="958" alt="代码与板书 16:45：右侧以 filter、filter、map 串起 lines、errors、HDFS、time。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1005" title="从 16:45 打开原片（新标签页，原站可能有声音）" aria-label="从 16:45 打开原片（新标签页，原站可能有声音）"><time>16:45</time></a></div></header>
<div>
<h4 id="s1005-title">把三行表达式展开成四个数据版本</h4>
<p>右边从 lines 经过两次 filter 到 HDFS，再经 map 到 time。底下的 collect 在框外：它取出结果，不再生成一个名叫 collect 的 RDD。</p>
</div>
</div>
</div>
</section>

在终端输入动作并回车，才会启动这张图所描述的集群计算。画面中是贴进 Xournal++ 的代码，讲师在旁边逐层画出依赖。这里的回车是口头说明，不是可见的 spark-shell 执行记录。

> **口述校注：** 约 16 分钟把 `collect` 解释成计数；约 20:05 又说“刚才应是 count”。论文 §2.2.1 明确：MySQL 查询用 `count()`，HDFS 时间字段查询用 `collect()` 返回数组。`split('\t')(3)` 取索引 3 的字段，不能把口述“切成三份、第三份”当成 Scala 的精确索引语义。

## 丢一个分区，需要哪些输入才能重算？

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–20:00 driver、worker 与分区任务

用户程序运行在 driver 上，driver 构建计算描述并与集群协作；调度器知道 lineage，安排 worker 处理输入文件的分区。分区数量通常多于 worker 数量，这样一台机器做完较小分区后还能继续领取任务，减少由于工作量不均而闲置的情况。

在日志例子中，读取、两次过滤和字段提取，都可以在单个输入分区对应的流水线上完成。不同 worker 同时跑各自的分区任务，不必在每个简单转换之间交换全体数据。

<section class="lecture-slide rag-ppt" id="s1185" aria-labelledby="s1185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1185-original" title="课堂板书 19:45 · 代码从哪里来，数据从哪里来"><img src="assets/screen/mit-6824-16-t1185.webp" width="1704" height="958" alt="课堂板书 19:45：driver 和 scheduler 在上，worker 居中，底层是 HDFS 分区，右边写 collect。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1185" title="从 19:45 打开原片（新标签页，原站可能有声音）" aria-label="从 19:45 打开原片（新标签页，原站可能有声音）"><time>19:45</time></a></div></header>
<div>
<h4 id="s1185-title">代码从哪里来，数据从哪里来</h4>
<p>顺着 code 的长箭头从 driver 找到 W，再看底下 HDFS 的 P1、P2、P3。右边的绿括号框起一串转换，读图时要把“给哪个 worker 分任务”和“一个任务做哪几步”分开。</p>
</div>
</div>
</div>
</section>

最后的动作需要汇总各分区结果。`collect` 将元素返回应用，`count` 汇总数量；它们的返回内容不同。讲师在图上描述等待分区结果并做最终汇合。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 窄依赖与宽依赖：学生指出定义方向的问题

讲师借 MapReduce 类比：有些步骤只依赖本地父分区，可以直接向下计算；另一些需要汇集不同分区的信息，往往涉及网络通信。他把前者称为 narrow dependency，后者称为 wide dependency。

<section class="lecture-slide rag-ppt" id="s1215" aria-labelledby="s1215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1215-original" title="课堂板书 20:15 · 对照上一帧：collect 改写成了 count"><img src="assets/screen/mit-6824-16-t1215.webp" width="1704" height="958" alt="课堂板书 20:15：右侧括号旁写 stage，末端的动作改成绿色 count。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1215" title="从 20:15 打开原片（新标签页，原站可能有声音）" aria-label="从 20:15 打开原片（新标签页，原站可能有声音）"><time>20:15</time></a></div></header>
<div>
<h4 id="s1215-title">对照上一帧：collect 改写成了 count</h4>
<p>右下角蓝色 collect 变成绿色 count，time 上方的链没有重画。这个改动能确认讲师在切换最终动作；它没有改动上一页两条原始查询各自的代码。</p>
</div>
</div>
</div>
</section>

**问：论文说的是“每个父 RDD 分区最多被一个子 RDD 分区使用”，没有说“一个子分区最多使用一个父分区”，对吗？** 学生准确指出两个方向并不等价。讲师先确认，又继续用“子分区需要多个父分区就是宽依赖”的直觉解释，并用 count 类比；同时承认 count 是 action，不是另一个 RDD。

学生再次强调，论文文字允许多对一，并没有规定一对一。讲师暂时没有厘清，决定稍后返回这个问题。

<section class="lecture-slide rag-ppt" id="s1365" aria-labelledby="s1365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1365-original" title="课堂板书 22:45 · 这几条红线究竟是在数什么"><img src="assets/screen/mit-6824-16-t1365.webp" width="1704" height="958" alt="课堂板书 22:45：红色多路汇聚标在 count 下方，旁边标 narrow 与 wide。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1365" title="从 22:45 打开原片（新标签页，原站可能有声音）" aria-label="从 22:45 打开原片（新标签页，原站可能有声音）"><time>22:45</time></a></div></header>
<div>
<h4 id="s1365-title">这几条红线究竟是在数什么</h4>
<p>右下几格向同一个框汇合，上方写了 wide。这个例子表现的是汇总的直觉；只看到一个子框有许多入边，还不能按论文定义断定某个父分区有多个去向。</p>
</div>
</div>
</div>
</section>

> **校注：** 学生的方向性疑问成立。窄依赖的论文定义约束父分区向子分区的扇出，不等于严格一对一。共分区 join 就可让一个输出分区依赖两个输入 RDD 的对应分区。不能把任意 action 的汇总直接当作 RDD 间 shuffle dependency 的形式定义。课后 65:00–71:00 继续此问答；准确解释见课程资料 §4。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–26:00 问答：不 persist 会怎样，初始分区从哪里来

**问：不调用 `errors.persist()` 呢？** 下一次独立查询需要重新从初始文件构造 `errors`，重复前面的读取与过滤，而不是自动复用上一查询的所有内存结果。

<section class="lecture-slide rag-ppt" id="s1485" aria-labelledby="s1485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1485-original" title="代码与板书 24:45 · 去掉 persist，红框前面的工作还省得掉吗"><img src="assets/screen/mit-6824-16-t1485.webp" width="1704" height="958" alt="代码与板书 24:45：HDFS 查询被红框圈出，右边是从 lines 向下的依赖链。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1485" title="从 24:45 打开原片（新标签页，原站可能有声音）" aria-label="从 24:45 打开原片（新标签页，原站可能有声音）"><time>24:45</time></a></div></header>
<div>
<h4 id="s1485-title">去掉 persist，红框前面的工作还省得掉吗</h4>
<p>红框圈的是第二个查询，第一行仍从 errors 出发。右侧从 errors 往上回到 lines，正是没有缓存时下一次还要走的路。</p>
</div>
</div>
</div>
</section>

**问：MapReduce 会保存本地中间文件，Spark 不 persist 的中间结果也会保存到持久存储吗？** 讲师将一般路径概括为在内存中传递，并提到可以要求可靠保存，把选定数据集写到 HDFS，形成 checkpoint。

<section class="lecture-slide rag-ppt" id="s1545" aria-labelledby="s1545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1545-original" title="代码与板书 25:45 · 红色 reliable 是额外条件"><img src="assets/screen/mit-6824-16-t1545.webp" width="1704" height="958" alt="代码与板书 25:45：persist 下方红箭头指向手写的 reliable。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1545" title="从 25:45 打开原片（新标签页，原站可能有声音）" aria-label="从 25:45 打开原片（新标签页，原站可能有声音）"><time>25:45</time></a></div></header>
<div>
<h4 id="s1545-title">红色 reliable 是额外条件</h4>
<p>红笔从 persist 那行引出 reliable；它是讲师加在代码旁的说明，不是这三行印刷代码已传入的参数。把“以后复用”和“丢了仍能直接取回”分成两个问题。</p>
</div>
</div>
</div>
</section>

**问：初始分区是 HDFS 决定的，还是 Spark 决定的？** 对这个文件 RDD，初始划分来自文件系统中的数据块与文件布局。Spark 也允许重新划分数据，甚至给出自定义 partitioner；后面的 hash partitioning 会说明好处。

> **实现边界：** “全部在内存”是课堂简化。论文 §5.1 明确将 shuffle 中间记录物化在父分区所在节点以简化恢复；§5.3 有磁盘保存选项。普通 persist、shuffle 物化和可靠 checkpoint 是三件事。论文还分别使用 `RELIABLE` 与 `REPLICATE` 两种历史 flag 名称，不能据此构造现代 API 使用说明。

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–30:00 worker 失败：丢失的是可重算分区

现在考虑 worker 崩溃：它的内存与当前计算状态消失，下游仍可能需要它所负责的分区。调度器发现任务没有返回，可以在其他 worker 上重新执行相关阶段。

<section class="lecture-slide rag-ppt" id="s1635" aria-labelledby="s1635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1635-original" title="课堂板书 27:15 · 划掉的是 W，不是底下的输入"><img src="assets/screen/mit-6824-16-t1635.webp" width="1704" height="958" alt="课堂板书 27:15：一个 worker 被绿色叉划掉，底部 HDFS 分区仍完整。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1635" title="从 27:15 打开原片（新标签页，原站可能有声音）" aria-label="从 27:15 打开原片（新标签页，原站可能有声音）"><time>27:15</time></a></div></header>
<div>
<h4 id="s1635-title">划掉的是 W，不是底下的输入</h4>
<p>左侧 worker 被绿圈和叉标出，HDFS 那排分区还在，driver 也没有被划掉。这幅图预设恢复所需的配方和源数据都能找到。</p>
</div>
</div>
</div>
</section>

这类似 MapReduce 重新执行 map 或 reduce 任务，但这里的任务可能是一串转换。输入相同、转换具有确定性，就能再次生成相同输出。RDD 的不可变性正好与这个思路配合。

**问：这就是 RDD 不可变的原因吗？** 是，这是重要原因之一。这里的容错对象是分析计算 worker 的中间数据，不是前面 Raft/复制 KV 实验中任意客户端写入的持久状态；不能省略两者的输入假设区别。

<section class="lecture-slide rag-ppt" id="s1785" aria-labelledby="s1785-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1785-original" title="课堂板书 29:45 · 恢复单位落在最后两个词上"><img src="assets/screen/mit-6824-16-t1785.webp" width="1704" height="958" alt="课堂板书 29:45：Fault tolerance 页把 worker 丢失内存连到分区重算。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1785" title="从 29:45 打开原片（新标签页，原站可能有声音）" aria-label="从 29:45 打开原片（新标签页，原站可能有声音）"><time>29:45</time></a></div></header>
<div>
<h4 id="s1785-title">恢复单位落在最后两个词上</h4>
<p>先读 lost memory，再读 lost RDD partition。解法不是重启整套程序，而是给那个分区重跑 stage；末行 same partition 依赖相同输入和确定性。</p>
</div>
</div>
</div>
</section>

对窄依赖，只需沿丢失分区对应的祖先向回找，并行重算所需部分。下一步看依赖横跨多个分区时的麻烦。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 宽依赖让一次失败影响更多祖先

假设某一步需要多个 worker 的父分区，随后又经过一些转换。下游 worker 失败，要重建其结果，便可能需要重新获得多个父分区。如果这些中间数据也不可用，就必须继续向上重算。

<section class="lecture-slide rag-ppt" id="s1905" aria-labelledby="s1905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1905-original" title="课堂板书 31:45 · 从叉号反向寻找输入"><img src="assets/screen/mit-6824-16-t1905.webp" width="1704" height="958" alt="课堂板书 31:45：下游框画叉，map 之上有三路输入汇聚。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1905" title="从 31:45 打开原片（新标签页，原站可能有声音）" aria-label="从 31:45 打开原片（新标签页，原站可能有声音）"><time>31:45</time></a></div></header>
<div>
<h4 id="s1905-title">从叉号反向寻找输入</h4>
<p>最下面的框被划掉。往上倒推，先过 map，再遇到三个上游框的汇合点。图右的 reconstruct RDD 指向要恢复的中间结果，不表示三份上游一定都已丢失。</p>
</div>
</div>
</div>
</section>

不同祖先可以并行恢复，但一次机器故障仍可能触发大量计算，尤其是很长、包含宽依赖的计算链。不是只把最后那个函数重跑一次就一定够了。

程序员可以在合适位置做 checkpoint，把某个 RDD 可靠保存。此后恢复可以从 checkpoint 读取分区，不必一直追溯到起始输入。这是用正常执行时的写出成本，换取失败后的较短恢复路径。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–35:00 问答：缓存不等于可靠检查点

**问：普通 persist 与 reliable flag 有何区别？** 课堂解释，普通 persist 主要为了把 RDD 留在内存供后续复用；checkpoint 则可靠写出，例如写到 HDFS，worker 失败后仍可从那里恢复。

<section class="lecture-slide rag-ppt" id="s2085" aria-labelledby="s2085-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2085-original" title="课堂板书 34:45 · 同一张图加上 checkpoint"><img src="assets/screen/mit-6824-16-t2085.webp" width="1704" height="958" alt="课堂板书 34:45：上游 RDD 旁手写 checkpoint，左下划线标出 checkpoints。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2085" title="从 34:45 打开原片（新标签页，原站可能有声音）" aria-label="从 34:45 打开原片（新标签页，原站可能有声音）"><time>34:45</time></a></div></header>
<div>
<h4 id="s2085-title">同一张图加上 checkpoint</h4>
<p>左边新增的解法是 checkpoints，右侧箭头指回上游 RDD。比较有、没有这一份可靠结果时，最远得追到哪里；这是恢复边界，不是每次查询都必须写一份。</p>
</div>
</div>
</div>
</section>

**问：后面的计算再也不用某个已缓存 RDD，能主动释放吗？** 讲师推测可以，但没有现场给出接口；他提到内存不够时可能移除或写出某些数据，并承认不确定具体策略。应用和 driver 退出后，这些内存自然也不再由本应用保留。

> **论文补充：** §5.3 实际明确给出 RDD 级 LRU 淘汰、避免同一个 RDD 分区循环替换的规则和 persistence priority；这里不把口头“可能溢写到 HDFS”升级为已经确认的统一实现策略。具体细节集中在课程资料 §5。

## PageRank：每一轮能省掉哪次搬运？

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 PageRank：适合展示复用的迭代例子

下面用 PageRank 说明 Spark 的长处。PageRank 根据链接关系衡量网页重要性；来自重要页面的链接，对被指向页面的排名有贡献。讲师回顾它与早期 Google 搜索排序的关系。

小图有三个网页 u1、u2、u3。u1 指向自己与 u3，u2 指向自己与 u3，u3 指向 u1。起初的手绘图少了一条边；随后列出邻接表，又补画了从 u1 到 u3 的弧线。

<section class="lecture-slide rag-ppt" id="s2235" aria-labelledby="s2235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2235-original" title="课堂板书 37:15 · 先别急着从草图抄出边表"><img src="assets/screen/mit-6824-16-t2235.webp" width="1704" height="958" alt="课堂板书 37:15：三页草图画出两个自环和若干跨页箭头，稍后继续补边。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2235" title="从 37:15 打开原片（新标签页，原站可能有声音）" aria-label="从 37:15 打开原片（新标签页，原站可能有声音）"><time>37:15</time></a></div></header>
<div>
<h4 id="s2235-title">先别急着从草图抄出边表</h4>
<p>可以辨出 u1、u2 的自环和 u2 指向 u3 的弯箭头。此时上方通往 u3 的边还没补齐，等讲师列完邻接表再数 u1 的出度。</p>
</div>
</div>
</div>
</section>

论文中的程序先描述计算，最后需要结果时才执行。这里与前面日志例子一样：建立 RDD 依赖关系不意味着已经运行整个集群作业。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–41:00 links 不变，ranks 每轮产生新版本

`links` 按网页记录出边列表：u1 对应 `[u1,u3]`，u2 对应 `[u2,u3]`，u3 对应 `[u1]`。课堂只有三个网页，真实输入却可能有数十亿网页，必须分区存放。

<section class="lecture-slide rag-ppt" id="s2295" aria-labelledby="s2295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2295-original" title="代码与板书 38:15 · 循环后面补了一句 ranks.collect()"><img src="assets/screen/mit-6824-16-t2295.webp" width="1704" height="958" alt="代码与板书 38:15：PageRank 循环下方出现蓝色 ranks.collect()。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2295" title="从 38:15 打开原片（新标签页，原站可能有声音）" aria-label="从 38:15 打开原片（新标签页，原站可能有声音）"><time>38:15</time></a></div></header>
<div>
<h4 id="s2295-title">循环后面补了一句 ranks.collect()</h4>
<p>黑字是贴在画布上的示例，蓝字是讲师补的动作。循环里反复定义 contribs 与 ranks，底下才提出“把最后一版交给我”的要求；这不是终端执行输出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2385" aria-labelledby="s2385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2385-original" title="代码与板书 39:45 · 按邻接表核对补上的箭头"><img src="assets/screen/mit-6824-16-t2385.webp" width="1704" height="958" alt="代码与板书 39:45：左侧邻接表和右侧补齐的三节点五边图并列。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2385" title="从 39:45 打开原片（新标签页，原站可能有声音）" aria-label="从 39:45 打开原片（新标签页，原站可能有声音）"><time>39:45</time></a></div></header>
<div>
<h4 id="s2385-title">按邻接表核对补上的箭头</h4>
<p>左上依次列 u1 的两个目标、u2 的两个目标和 u3 的一个目标。右上新画的大弧线从 u1 到 u3；连上两个自环，一共五条有向边。</p>
</div>
</div>
</div>
</section>

另一个 RDD `ranks` 存当前排名。例子把各网页初始值设为 1.0。`links` 被标记为 persist，因为每一轮都要使用同一份链接结构，而各轮 `ranks` 会变化。

<section class="lecture-slide rag-ppt" id="s2445" aria-labelledby="s2445-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2445-original" title="代码与板书 40:45 · 同一张图，旁边再放一列数"><img src="assets/screen/mit-6824-16-t2445.webp" width="1704" height="958" alt="代码与板书 40:45：左右两侧分别是邻接表和三个初值为 1.0 的 rank。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2445" title="从 40:45 打开原片（新标签页，原站可能有声音）" aria-label="从 40:45 打开原片（新标签页，原站可能有声音）"><time>40:45</time></a></div></header>
<div>
<h4 id="s2445-title">同一张图，旁边再放一列数</h4>
<p>右边三条记录的第二项都是 1.0；左边同键记录的第二项却是目标列表。persist 的下划线在 links 那一行，别把这列初始排名误当成固定输入。</p>
</div>
</div>
</div>
</section>

每轮先 `links.join(ranks)`：根据 URL 连接，让同一网页的出边列表与当前 rank 出现在同一记录里。比如 u1 的结果带有它的两条出边以及 r1。join 的目的不是把任意两行拼起来，而是按相同键匹配。

<span class="lecture-point" id="t2460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）">41:00</a>–44:00 平分出边贡献，再按目标网页求和

接下来 flatMap 遍历各网页的出边，把当前 rank 平均分给每条边。u1 有两条出边，所以产生 `(u1,r1/2)` 与 `(u3,r1/2)`；u3 只有一条出边，产生给 u1 的全部 r3。

<section class="lecture-slide rag-ppt" id="s2505" aria-labelledby="s2505-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2505-original" title="代码与板书 41:45 · 先按源网页把两项拼在一起"><img src="assets/screen/mit-6824-16-t2505.webp" width="1704" height="958" alt="代码与板书 41:45：join 和 flatMap 下划线旁写出带列表与 rank 的连接结果。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="s2505-title">先按源网页把两项拼在一起</h4>
<p>右边中部蓝笔给出 u1、u3 两个连接结果：每行同时有 URL、出边列表和本轮 r。接下来取列表的长度当分母；还没按目的网页加总。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2565" aria-labelledby="s2565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2565-original" title="代码与板书 42:45 · 右下角绿色的两个二元组"><img src="assets/screen/mit-6824-16-t2565.webp" width="1704" height="958" alt="代码与板书 42:45：r1 画绿圈，下面有 u1 和 u3 各得 r1 一半的两行。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2565" title="从 42:45 打开原片（新标签页，原站可能有声音）" aria-label="从 42:45 打开原片（新标签页，原站可能有声音）"><time>42:45</time></a></div></header>
<div>
<h4 id="s2565-title">右下角绿色的两个二元组</h4>
<p>两个目标分别是 u1 和 u3，后面却都是 r1/2。蓝笔里的一条连接结果，经过 flatMap 变成两条贡献。这里刚换过键，所以不能把这两条再按源 u1 加回去。</p>
</div>
</div>
</div>
</section>

然后 `reduceByKey` 按目标 URL 聚合，把所有指向同一网页的贡献相加。u1 接到自己的一半及 u3 的全部贡献，即 $r_1/2+r_3$。再经过更新公式，产生下一轮 `ranks`，形状仍是每个 URL 对应一个排名数值。

<section class="lecture-slide rag-ppt" id="s2625" aria-labelledby="s2625-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2625-original" title="代码与板书 43:45 · 从两处找齐交给 u1 的份额"><img src="assets/screen/mit-6824-16-t2625.webp" width="1704" height="958" alt="代码与板书 43:45：contribs、ranks 被圈出，reduceByKey 及底部的两项贡献有绿色注记。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2625" title="从 43:45 打开原片（新标签页，原站可能有声音）" aria-label="从 43:45 打开原片（新标签页，原站可能有声音）"><time>43:45</time></a></div></header>
<div>
<h4 id="s2625-title">从两处找齐交给 u1 的份额</h4>
<p>左边 u3 的邻接表里只有 u1；右下则列着 u1 分给自己的半份。底边的两项对应 r1/2 和 r3/1。印刷代码的 mapValues 用 a/N，和书面讲义采用的缩放分数要分开读。</p>
</div>
</div>
</div>
</section>

字幕里出现 triples。画面右边的蓝字确实并排写了源、列表和 rank，但再往下，绿色贡献已是二元组“目标 URL、数值”；不能把两层记录混为一谈。公式归一化、悬挂节点和完整算法边界没有在此展开；不能把这个教学片段当成任意 Web 图的完整实现。

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–47:00 循环展开成增长的依赖图

若用多轮独立 MapReduce 实现，每轮结束把结果写出，下一轮再读入；`links` 也要反复参与计算。Spark 可以复用内存中的链接数据，并让中间结果交给后续计算。

看 Figure 3：`links` 建立后被多次使用；rank 的各个版本依次连接。虽然源代码写了循环，图里不是一条回边，而是不断增加新 RDD：ranks0、contribs0、ranks1、contribs1……旧 RDD 不被改写。

<section class="lecture-slide rag-ppt" id="s2775" aria-labelledby="s2775-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2775-original" title="课堂引图与板书 46:15 · 只有一份 links，却出现多份 ranks"><img src="assets/screen/mit-6824-16-t2775.webp" width="1704" height="958" alt="课堂引图与板书 46:15：论文 Figure 3 上加蓝箭头，links 多次引入，ranks 与 contribs 逐轮展开。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2775" title="从 46:15 打开原片（新标签页，原站可能有声音）" aria-label="从 46:15 打开原片（新标签页，原站可能有声音）"><time>46:15</time></a></div></header>
<div>
<h4 id="s2775-title">只有一份 links，却出现多份 ranks</h4>
<p>黑色竖线从 links 向下伸，每一轮都分一支进入新的 contribs；右边的下标依次增加。把这幅图铺平，能找到共享输入，找不到回到旧 ranks 的箭头。</p>
</div>
</div>
</div>
</section>

讲师开始讨论 join 可能需要跨机器收集两侧数据，但这取决于输入的分区方式。若两侧布局相配，可以省下重复重分区。

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）">47:00</a>–50:00 相同 partitioner 让 join 更局部

对 `links` 与 `ranks` 使用相同的键分区方式，例如把 URL 哈希到分区，那么一个 URL 的链接列表与 rank 就能安排在相应位置处理。u1 的两条记录在同一个分区位置，u2、u3 同理。

这来自数据库常见的分区连接优化。调度器看到两侧已有兼容 partitioner，不必再为 join 做全体数据重新分布。讲师把它描述为原本宽依赖的 join 可以变成窄依赖。

<section class="lecture-slide rag-ppt" id="s2865" aria-labelledby="s2865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2865-original" title="课堂引图与板书 47:45 · 先圈出值得优化的连接"><img src="assets/screen/mit-6824-16-t2865.webp" width="1704" height="958" alt="课堂引图与板书 47:45：join 被圈出，右侧写宽依赖和哈希分区优化。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2865" title="从 47:45 打开原片（新标签页，原站可能有声音）" aria-label="从 47:45 打开原片（新标签页，原站可能有声音）"><time>47:45</time></a></div></header>
<div>
<h4 id="s2865-title">先圈出值得优化的连接</h4>
<p>蓝圈在第一轮的 join 周围，右边写 wide dependency 和 hash-partition。讲师提出的优化有具体对象：让相同源 URL 的 links 与 ranks 对齐。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2955" aria-labelledby="s2955-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2955-original" title="课堂引图与板书 49:15 · 两处 u1 被连到一起"><img src="assets/screen/mit-6824-16-t2955.webp" width="1704" height="958" alt="课堂引图与板书 49:15：两个输入中的 u1 被蓝圈连接并指向 P1。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=2955" title="从 49:15 打开原片（新标签页，原站可能有声音）" aria-label="从 49:15 打开原片（新标签页，原站可能有声音）"><time>49:15</time></a></div></header>
<div>
<h4 id="s2955-title">两处 u1 被连到一起</h4>
<p>上方两排小框各有一个被圈出的 u1，一边来自 links，一边来自 ranks。斜箭头把它们引向 P1；它描述按键配对，没承诺 u1 的所有出边也终止于 P1。</p>
</div>
</div>
</div>
</section>

同时，迭代次数增加会拉长恢复路径；因此可以考虑每若干轮对 ranks 做 checkpoint，例如每十轮一次。这只是说明取舍的示例，不是 Spark 固定规定的周期。

> **物理位置校注：** 相同 partitioner 确定的是键到分区的映射；要把 join 完全变成本地读取，还需要调度与数据放置配合。故障重调度后不能仅凭 hash 相同就断言两个分区永远在同一台机器。

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–53:00 问答：复用、并行，以及一个不能照抄的结论

**问：links 每轮都重算吗？** 不用，它是明确 persist 的那一份。各轮 ranks 则是新 RDD；可视恢复成本偶尔可靠保存，但不必把每个中间结果都永久缓存。

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="课堂引图与板书 50:45 · 把 persist 和 checkpoint 分开找"><img src="assets/screen/mit-6824-16-t3045.webp" width="1704" height="958" alt="课堂引图与板书 50:45：links 左侧写 persist，右下写每十轮 checkpoint。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">把 persist 和 checkpoint 分开找</h4>
<p>左边 persist 的线伸向 links，右下把十轮与 checkpoint 写在一起。前者想减少一遍遍读固定图的开销，后者想少走几轮恢复路。</p>
</div>
</div>
</div>
</section>

**问：不同分区的 contribs 能并行算吗？** 可以。讲师再次区分不同分区在不同 worker 上运行，与一条流水线内部的转换衔接。

**问：如此一来，只有最后的 collect 才是宽依赖了吗？** 讲师在约 51:45 给予肯定，并说明最后需要收集所有分区。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="课堂引图与板书 52:15 · 竖框能说明并行，不能抹掉换键"><img src="assets/screen/mit-6824-16-t3135.webp" width="1704" height="958" alt="课堂引图与板书 52:15：分区竖框向下延伸到 collect，原图保留 reduce 和 map。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">竖框能说明并行，不能抹掉换键</h4>
<p>讲师又添了几列长框，底下写 collect。印刷图仍有 reduce + map。把两页都翻出来：前一页绿色贡献已经以目标为键，这一笔汇合没有因画了竖框而消失。</p>
</div>
</div>
</div>
</section>

> **关键校注：** 这个回答若用于整个 PageRank 计算，会误导。相同 partitioner 只消除了 `links.join(ranks)` 的重新分区；flatMap 把源 URL 的记录改成目标 URL 的贡献后，`reduceByKey` 一般仍须跨分区汇聚。不能推导“整个迭代只在最终 collect 通信”。原字幕确认了这段问答，本文保留并校正，而不是将它悄悄删去。

讲师总结，显式数据流让系统有机会利用分区、局部性、内存复用和并行性，既改善性能，又比固定的 MapReduce 两阶段模型更能表达多步计算。

## 课后追问：检查点、分区器与恢复

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）">53:00</a>–55:00 正式讲授结束与实验提醒

RDD 由函数式转换构建，lineage graph 既描述计算，又帮助调度器复用数据、进行优化及失败后重算。许多收益来自数据留在内存，避免反复进入外部存储。

<section class="lecture-slide rag-ppt" id="s3255" aria-labelledby="s3255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3255-original" title="课堂板书 54:15 · 重用和优化从同一个图分出去"><img src="assets/screen/mit-6824-16-t3255.webp" width="1704" height="958" alt="课堂板书 54:15：总结列出函数式转换、依赖图、复用、比 MR 更强的表达力与内存性能。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3255" title="从 54:15 打开原片（新标签页，原站可能有声音）" aria-label="从 54:15 打开原片（新标签页，原站可能有声音）"><time>54:15</time></a></div></header>
<div>
<h4 id="s3255-title">重用和优化从同一个图分出去</h4>
<p>板书从 Lineage graph 分出 reuse 和 clever optimizations。下面两行再分开谈表达力与内存性能；能写出迭代，不等于每个作业都能靠内存变快。</p>
</div>
</div>
</div>
</section>

讲师鼓励有兴趣的同学下载 Spark 或尝试 Databricks。这里是 2021 的课堂建议，不是本课程包已经运行了某个版本的实例，也不表示本文提供了当代安装教程。

正式课程接近结束，讲师提醒当时的 Lab 4B 较难，需要提前设计，不要太晚开始。愿意继续的同学留下问问题。该编号属于 2021 实验；本路线固定 2026 实验接口，不能直接用旧编号替换。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–57:00 课后问答：自动 checkpoint 在优化什么

**问：论文说可利用计算耗时自动选择 checkpoint，这到底在优化什么？** checkpoint 自己消耗时间与存储带宽；不做 checkpoint，失败后又可能从头重算。频繁保存虽然缩短重算，却可能让大部分时间耗在写检查点上。

所以要权衡正常执行成本与故障恢复成本。很昂贵的计算值得保留，小检查点可以更频繁；PageRank 的 ranks 每页一个数，面对巨大的 Web 图仍然可能很大。每十轮只是例子，周期需结合数据量和重算代价。

> **状态校注：** 论文 §5.4 把自动选择仍写作正在研究的方向，当时由用户指定；这段是在解释优化目标，不是展示已经实现的自动算法。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 课后问答：driver 故障未明，哈希分区再解释

**问：driver 在客户端一侧，若它崩溃，整张图不就丢了吗？** 讲师承认不确定具体行为，推测 scheduler 也保存信息、也许能重新连接。字幕中关于 scheduler 容错的语句本身含混。

> **版本校注：** 指定的 2012 论文 §5.1 明确说其实现尚不容忍 scheduler 故障。不能用这句课堂推测给论文添加 driver/scheduler 高可用保证；2021 具体实现也未在本任务中查证。

另一名学生要求详细解释 hash partitioning。讲师画两份带键的数据集，使用相同哈希函数把 k1、k2 等放到对应桶。两份数据的相同键落在对应位置，连接时只需处理配对分区，不必再次向全体机器寻找匹配记录。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–61:00 哈希桶不是“消灭所有图边通信”

学生把它理解为把相同键分到同一台机器，讲师确认。还有人问哈希函数是否需要保证计算不依赖另一机器上的链接，讲师继续从相同键的匹配角度回答。

<section class="lecture-slide rag-ppt" id="s3645" aria-labelledby="s3645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3645-original" title="课堂板书 60:45 · 把两个数据集竖着配对"><img src="assets/screen/mit-6824-16-t3645.webp" width="1704" height="958" alt="课堂板书 60:45：两个输入的 k1 都被分到第一列，k2 有另一条分桶路径。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3645" title="从 60:45 打开原片（新标签页，原站可能有声音）" aria-label="从 60:45 打开原片（新标签页，原站可能有声音）"><time>60:45</time></a></div></header>
<div>
<h4 id="s3645-title">把两个数据集竖着配对</h4>
<p>两行分别是 dataset1 和 dataset2，虚线分隔各列。沿两条 k1 的线走，它们落在第一列的上下两个框，圈里的加号表示对应分区一起处理。</p>
</div>
</div>
</div>
</section>

这里的保证针对两份数据中同键记录的连接，不是说 Web 图的任意出边都留在同一台机器。不同 URL 的贡献传播仍是另一项工作，不能与 join 的局部性混在一起。

先前提出窄依赖定义疑问的同学准备回到论文原文；讲师先问其他人是否还有问题。

<span class="lecture-point" id="t3660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）">61:00</a>–64:00 课后插问：FaRM 提交以后，恢复必须留下证据

有学生回到 FaRM：失败发生在决策点之前是否总是中止，之后是否由恢复机器再问 coordinator？讲师说明，不是简单等故障机器回来逐个重新询问。恢复过程会处理、排空相关日志，根据系统中留下的状态决定提交还是中止。

最关键的要求是：**一旦 coordinator 已告诉应用事务提交成功，系统里必须留有足够证据，使恢复流程仍然决定提交。** 这些证据来自相应日志记录、backup 提交记录与 primary 的提交记录。

<section class="lecture-slide rag-ppt" id="s3735" aria-labelledby="s3735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3735-original" title="课堂引图与板书 62:15 · 插问切回 More FaRM"><img src="assets/screen/mit-6824-16-t3735.webp" width="1704" height="958" alt="课堂引图与板书 62:15：FaRM 提交图上有 committed 标注，右侧和底部手绘两类记录。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3735" title="从 62:15 打开原片（新标签页，原站可能有声音）" aria-label="从 62:15 打开原片（新标签页，原站可能有声音）"><time>62:15</time></a></div></header>
<div>
<h4 id="s3735-title">插问切回 More FaRM</h4>
<p>时间图上方的 committed 箭头落在向应用报告的位置。先以这条线为界，再向前找哪些机器已经有了记录；别把这一页误读成 Spark 的调度时序。</p>
</div>
</div>
</div>
</section>

**问：某个 primary 尚未收到 COMMIT-PRIMARY 就失败呢？** 讲师解释，如果已有足够 backup 证据，恢复仍可完成提交，不一定必须从失败 primary 获知决定。

**问：若失败的是 backup？** 可以利用仍存活的 primary 提交信息以及其他数据/日志副本完成恢复。这里讲的是先前 FaRM 协议中的证据组合，不能简化成“看见任意一条记录就提交任意事务”。

<span class="lecture-point" id="t3840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）">64:00</a>–65:00 FaRM 的故障预算不因恢复而消失

学生继续问是否必须先选出新 primary。讲师用“把 recovery process 看作处理这项工作的角色”解释，并说不确定是否在这一步显式提升 primary。

**问：所谓足够 backup 是多少？** 课堂回到 $f+1$ 副本、容忍 $f$ 个故障的设定；每个相关分片必须仍有可用副本。在画出的 $f=1$ 示例中，不能把两份相关副本都丢掉后仍期待恢复。

<section class="lecture-slide rag-ppt" id="s3885" aria-labelledby="s3885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3885-original" title="课堂引图与板书 64:45 · 恢复还剩几台可提供证据"><img src="assets/screen/mit-6824-16-t3885.webp" width="1704" height="958" alt="课堂引图与板书 64:45：FaRM 页增加 f 加一和两处指向日志的绿色记号。" /></figure>
<div><span>课堂引图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3885" title="从 64:45 打开原片（新标签页，原站可能有声音）" aria-label="从 64:45 打开原片（新标签页，原站可能有声音）"><time>64:45</time></a></div></header>
<div>
<h4 id="s3885-title">恢复还剩几台可提供证据</h4>
<p>左侧补出 f+1，右侧备用副本的记录和底部主副本的记录都被绿笔指出。问的是同一分片还能找到哪些证据，不是整个集群总共还剩几台机器。</p>
</div>
</div>
</div>
</section>

> **跨讲边界：** 这里保留真实插问，不把讲师对角色切换的简略口述当成完整 FaRM 重配置协议。FaRM 的复制、日志与恢复阶段见 [L15 课程资料](#/c/mit-6.824-2021/lec/lec15?v=materials)。

## 用反例重新读窄依赖的定义

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–68:00 再读论文定义：多对一为什么不必然是宽依赖

回到 Spark，师生按页码定位到第 6 页 Table 3 下方的定义。此时共享画面还停在 FaRM，随后换成手画的分区关系，并没有在屏幕上逐行展示那段原文。学生重复指出：每个父分区最多被一个子分区使用，不意味着每个子分区只能使用一个父分区。

<section class="lecture-slide rag-ppt" id="s3975" aria-labelledby="s3975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3975-original" title="课堂板书 66:15 · 只画一个 map，两种说法都成立"><img src="assets/screen/mit-6824-16-t3975.webp" width="1704" height="958" alt="课堂板书 66:15：绿色 map 箭头从一个 parent partition 到一个 child partition。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=3975" title="从 66:15 打开原片（新标签页，原站可能有声音）" aria-label="从 66:15 打开原片（新标签页，原站可能有声音）"><time>66:15</time></a></div></header>
<div>
<h4 id="s3975-title">只画一个 map，两种说法都成立</h4>
<p>父分区到子分区只有一支绿箭头。此时“每个父只供一个子”和“每个子只读一个父”都真，无法用这幅图裁定哪一句才是定义。</p>
</div>
</div>
</div>
</section>

讲师先画 map 的一对一关系，再画多个父分区进入一个子分区。学生指出，根据文字定义，后一种多对一关系仍可能是窄依赖，并举共分区 join：输出分区确实读取两边的父分区。

<section class="lecture-slide rag-ppt" id="s4065" aria-labelledby="s4065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4065-original" title="课堂板书 67:45 · 真正区分两个方向的是右边"><img src="assets/screen/mit-6824-16-t4065.webp" width="1704" height="958" alt="课堂板书 67:45：右图多条箭头进入同一子分区，左图仍为一对一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4065" title="从 67:45 打开原片（新标签页，原站可能有声音）" aria-label="从 67:45 打开原片（新标签页，原站可能有声音）"><time>67:45</time></a></div></header>
<div>
<h4 id="s4065-title">真正区分两个方向的是右边</h4>
<p>右侧已有三个父框，但只画了一个子框。遮住左图，从右边任一个父框出发数终点：仍只有一个。若所有依赖如图所示，它并不违反论文的窄依赖判据。</p>
</div>
</div>
</div>
</section>

讲师承认 join 是这样的例子，但一度怀疑原句有笔误。双方并未立刻达成形式化一致。讨论还提到，实现某个转换的人需要向框架提供依赖信息，调度器依据这些信息判断执行方式；不是只看源代码中画了多少个箭头。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–71:00 争论没有消除定义差异，正文保留并校正

学生建议把多个子分区也画出来：如果同一父分区的记录会被多个下游分区使用，那就明确是宽依赖。讲师补图，双方同意这类一对多/多对多情形属于宽依赖。

但对于只有一个子分区的多对一关系，讲师仍倾向于把“需要多个来源/通信”称为 wide，甚至概括 narrow 为一对一。学生表示，自己主要困惑于这与论文文字之间的差异；最后讨论以承认文本容易令人困惑结束。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="课堂板书 70:45 · 新增的交叉线改变了哪一项条件"><img src="assets/screen/mit-6824-16-t4245.webp" width="1704" height="958" alt="课堂板书 70:45：右半标 wide 并有交叉箭头，左下标 narrow 和 no communication。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">新增的交叉线改变了哪一项条件</h4>
<p>右边从一个子框扩成三个，同一父框能通向不止一个子框。现在才确实有父分区扇出。左下 no communication 表示局部执行的理想情形，并非窄依赖的定义。</p>
</div>
</div>
</div>
</section>

> **定点核验结论：** PDF 第 6–7 页的定义、共分区 join 图与实现说明相互一致，没有证据支持把该定义判成笔误。判别应按每个父分区被多少子分区依赖，而非把“子分区有多个父亲”当充分条件。窄依赖也不绝对等于零网络传输：丢失、本地性未满足时仍可能远程取数据。此处是课堂未澄清的概念边界，不能写成学生已接受一个正确的一对一定义。

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–74:00 课后问答：流水线不是为每个函数单开并发任务

师生短暂谈到阅读难度：FaRM、Spanner 是本学期较复杂的论文。随后有人问，除了不同分区并行，同一条链上的转换怎样并行？

讲师重新找图，先把一串转换作为 stage：调度器对不同分区运行这样的 stage，各 worker 之间是真正并行的。

stage 内部则是流水式处理：读一批记录，经过 filter 留下较少记录，再交给下一步，不必先完成整份 RDD 才进行下一个简单转换。讲师随后特意弱化“同时执行”的说法：这些转换未必真正并发，而是以 pipeline 方式衔接。它不意味着每个 filter 都对应一个独立线程或远程任务。

<section class="lecture-slide rag-ppt" id="s4425" aria-labelledby="s4425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4425-original" title="代码与板书 73:45 · 一个任务里可以穿过几道筛子"><img src="assets/screen/mit-6824-16-t4425.webp" width="1704" height="958" alt="代码与板书 73:45：绿色 Stage 括住日志查询链，左下说明 worker 在分区上执行。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4425" title="从 73:45 打开原片（新标签页，原站可能有声音）" aria-label="从 73:45 打开原片（新标签页，原站可能有声音）"><time>73:45</time></a></div></header>
<div>
<h4 id="s4425-title">一个任务里可以穿过几道筛子</h4>
<p>绿色 Stage 标在右边整条链旁，左下写每个 worker 在一个分区上跑一个阶段。这里沿着 lines 到 time 读是一条流水线，横向复制到别的分区才是多路并行。</p>
</div>
</div>
</div>
</section>

学生说这澄清了批量传递的直觉。这里的批次是课堂解释方式，论文还给出逐元素 iterator 串接；不能仅据此推定固定批大小或多线程实现。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 使用过 Spark 的学生追问 DAG 与 RDD

另一名学生说自己实习时使用过 Spark，未来工作还会用，这堂课帮助理解了背景。讲师笑说，本讲未必直接教会写 Spark 程序，重点是系统机制。

学生问：Spark 会构造任务的有向无环图，那么 RDD、task 和图里的依赖是什么关系？讲师先纠正名称，应该说 narrow/wide dependencies，而不是 narrow/wide partitions。

接着准备重新画图区分数据与计算。不能把“一个 RDD”“一个任务”“一条依赖”当成三个可互换的名字。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–78:00 RDD 是分区集合，箭头是转换关系

讲师画出 RDD 内部的多个分区，再画下一份 RDD。RDD 之间的箭头表示转换；每次转换产生新的 RDD。执行时，调度器再据此形成阶段与分区任务。

仅在 RDD 层级画一根箭头，无法看出具体分区之间是怎样连接的。图上看起来都是单箭头，不代表都是窄依赖；必须了解操作、partitioner 与分区依赖。

<section class="lecture-slide rag-ppt" id="s4635" aria-labelledby="s4635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4635-original" title="课堂板书 77:15 · 红框包一层，箭头就有了两个粒度"><img src="assets/screen/mit-6824-16-t4635.webp" width="1704" height="958" alt="课堂板书 77:15：两组红色 RDD 外框包围绿色父子分区，蓝字标转换。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4635" title="从 77:15 打开原片（新标签页，原站可能有声音）" aria-label="从 77:15 打开原片（新标签页，原站可能有声音）"><time>77:15</time></a></div></header>
<div>
<h4 id="s4635-title">红框包一层，箭头就有了两个粒度</h4>
<p>外层红框标 RDD，内部绿框才是分区。左边的蓝字 transformation 指出版本之间的关系；要判断依赖宽窄，还得回到红框里面看绿线怎么接。</p>
</div>
</div>
</div>
</section>

讲师再次用最后的汇总说明“图中一根箭头可能代表多来源工作”。这个解释帮助区分图的粒度，但仍须遵循前面对 action 与 RDD 依赖的校注。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–78:48 最后的学习建议

学生希望找到更多资料，理解 Spark 如何构建 DAG、调度任务。讲师建议去看 Matei Zaharia 的博士论文，预计里面有更详细的 scheduler 章节。这里是课堂推荐，本文没有把那部博士论文列为已读来源。

<section class="lecture-slide rag-ppt" id="s4695" aria-labelledby="s4695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4695-original" title="代码与板书 78:15 · 最后又回到这条查询链"><img src="assets/screen/mit-6824-16-t4695.webp" width="1704" height="958" alt="代码与板书 78:15：绿色阶段旁标出各转换，末端蓝色 wide 指向 collect。" /></figure>
<div><span>代码与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=qXb5rDGqFdc&amp;t=4695" title="从 78:15 打开原片（新标签页，原站可能有声音）" aria-label="从 78:15 打开原片（新标签页，原站可能有声音）"><time>78:15</time></a></div></header>
<div>
<h4 id="s4695-title">最后又回到这条查询链</h4>
<p>底下多出 wide 指向 collect 的批注。它保留了课堂把汇总称作 wide 的用法；正式判定 RDD 间依赖时，仍应按每个父分区有几个子分区来读。</p>
</div>
</div>
</div>
</section>

学生继续确认这能帮助理解计算图，字幕在这句话附近结束。没有根据常见课程结束方式补写道别。最后一条原字幕始于 78:46.640，结束于 78:50；标题以元数据片长 78:48 收束，原始字幕保留超时。

## 引用与来源

- 课堂画面：Frans Kaashoek，MIT 6.824 Spring 2021，频道 MIT 6.824: Distributed Systems，[第 16 讲原片](https://www.youtube.com/watch?v=qXb5rDGqFdc)。本页选取 38 帧，裁去软件边框，遮去与授课无关的会议角标。图边时间可直达采样秒，不表示换页；小节时间沿用字幕分段。图旁中文为编者读图，非讲者逐字原话。视频标注 Creative Commons Attribution，未注明具体版本；未核音。

- Frans Kaashoek，MIT 6.824 Spring 2021 L16；2021-04-29 课表，视频 `qXb5rDGqFdc`，2021-04-30 上传。全部英文 `en-orig` 自动字幕以无损按分钟分组依次阅读，未听音轨；按原片的代码、图示与手写更改核对术语。
- 全部时间间隙、2026 条字幕与正文段落对应、白名单元数据及 source SHA256 见 `sources/p7-lec16/manifest-fragment.json`、`review.txt`。本讲字幕没有分组讨论段，不虚构分组交流；02 分钟环境检查和若干停顿保留。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-spark.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/spark-faq.txt)，课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。画布中的 PageRank 代码采用论文公式；讲义中的 spark-shell 命令和三节点十轮输出属于书面材料。
- ASR 中 white/wide、petition/partition、scanner/scheduler、patreon/PageRank、smart/Spark、photons/fault tolerance 等按上下文及论文校订；collect/count、窄依赖、driver 故障等不能仅靠词替换解决的实质疑点已保留。
- [课程资料](#/c/mit-6.824-2021/lec/lec16?v=materials)给出原论文全篇精读与原页校核；[课程笔记](#/c/mit-6.824-2021/lec/lec16?v=notes)集中整理不变量、反例与自测。没有运行 Spark 演示或固定 2026 实验。
