---
title: PyTorch、einops 与资源核算 · 课堂译述
lectureId: lec02
kind: 按讲述顺序的逐段整理译稿，非逐字翻译
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 2 · 4 月 1 日
video: Stanford Online · kuYAsz7zspQ · 77:25
sourceVersion: lecture_02_recording.json · de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e · 2026-09-12 课后快照
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 按 1,425 条英文字幕整理。讲义图是 recording 事件局部排印，不是视频截帧；另用原站预览定位，并从原片截取现场窗口，未核音。
---

# PyTorch、einops 与资源核算 · 课堂译述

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

## 先猜一猜，训练要几天，显存又能装多大的模型？

### 00:05–01:01　上次课还在跑的那次训练，结果出来了

希望大家今天没淋到雨。我自己是没躲过去。上回提到 Marin 那次预算为 $10^{23}$ 次浮点运算的训练，当时还在跑。现在跑完了，有趣的是，结果和我们预先报的数相当接近。

<section class="lecture-slide rag-ppt" id="marin" aria-labelledby="marin-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="marin-trace" title="Trace 7 · 先找谷底，再看右下角的叉号"><img src="assets/trace/cs336-02-s007.webp" width="1600" height="1050" alt="Delphi 图上，每种颜色对应同一份算力预算，虚线沿低点向右下延伸，远端有两枚灰色预测叉。" /></figure>
<span>先找谷底，再看右下角的叉号 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=7" title="查看斯坦福 recording 原件第 7 号事件（新标签页）">Trace 7 · L24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=30" title="从 00:30 打开原片（新标签页，原站可能有声音）" aria-label="从 00:30 打开原片（新标签页，原站可能有声音）"><time>00:30</time></a> · 等算力曲线</span></div></header>
<div>
<h4 id="marin-title">先找谷底，再看右下角的叉号</h4>
<p>横轴是训练词元数，纵轴是 Paloma 宏平均损失。紫色菱形对应 10²³ 这次运行，旁注 Δloss = +0.005；更右边标 Marin 32B 与 GPT-5 等算力的灰叉是外推位置，不能读成两次都跑完了。</p>
</div>
</div>
</div>
</section>

这里每一条弯线，都是固定住计算预算，把小模型换几个尺寸、改变训练数据量，看看哪一点的损失最低。找到了这份算力下最合算的搭配，再用一系列这样的点去拟合缩放规律。我们在真正跑大实验以前就指出：损失应该落在这里。现在一对，差距在 0.05 以内。挺漂亮的吧？

照这条线，还能往 GPT-5 那个量级继续推，读出一个损失预测。当然，推那么远准不准，要看这个规律到底靠不靠得住。开场先报这么一个消息。

> **读图**　小节时间定位讲述；“预览约”只记在官方抽样中看见相应内容的时刻，不是切换时间。点 Trace 编号可到斯坦福的录像版讲义。标为“课堂截图”的图来自原片，点时间可回看。图中深色栏给出事件号和源码行，黄底是定位行，浅绿栏按事件号列出当时记录的值；不是按说话时间重跑的程序。图上 +0.005 落在口述的 0.05 以内，不把两者改成相同精度。

### 01:01–03:54　一道题算时间，另一道反过来算容量

上节课走了一遍课程全貌，也讲了第一次作业要用的分词。这回换到系统这一边。我们手里的资源是有限的，可能缺算力，可能缺内存，有时也缺数据，不过在这门课里数据不大可能先构成限制。在这些约束下，怎样训练出尽可能好的模型？得让每份计算用得更有效。可要去优化，总得先知道眼前这个计算到底花在哪里。

先看两道题，给大家一个目标。**700 亿个参数，15 万亿个 token，1,024 张卡，要训练多久？** 等等，题面这个型号要改，是 **H100**。

<section class="lecture-slide rag-ppt" id="days" aria-labelledby="days-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="days-trace" title="Trace 20 · 先把型号改对，再除以每天的工作量"><img src="assets/trace/cs336-02-s020.webp" width="1600" height="693" alt="题面写 B100，下方使用 H100 的稠密峰值与 0.5 的利用率，记录的 days 为 143.92659。" /></figure>
<span>先把型号改对，再除以每天的工作量 · motivating_questions</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=20" title="查看斯坦福 recording 原件第 20 号事件（新标签页）">Trace 20 · L77</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a> · 天数结果框</span></div></header>
<div>
<h4 id="days-title">先把型号改对，再除以每天的工作量</h4>
<p>第 72 行还写 B100，02:12–02:16 讲者已改口。总工作量 6.3 × 10²⁴，按给定利用率每天约 4.377 × 10²²。第 20 号事件保留了小数，约为 143.93 天。</p>
</div>
</div>
</div>
</section>

我先借用一条后面才来推的公式：参数个数乘训练词元数，再乘 6。然后去看规格表，每张 H100 每秒最多做多少事。还有个数叫 MFU，稍后解释，先取 0.5。把卡数和一天的秒数都乘上去，就知道一天能完成多少。总量除以它，课上读出来是一百四十三天。

再来一道。换成八张 H100，用 AdamW 更新模型，最多可以训多少参数？

<section class="lecture-slide rag-ppt" id="capacity" aria-labelledby="capacity-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="capacity-trace" title="Trace 24 · 一个参数为什么要让出四个位置？"><img src="assets/trace/cs336-02-s024.webp" width="1600" height="743" alt="每卡 800 亿字节，按每个参数共 12 字节，八卡相加可分到约 533 亿个参数。" /></figure>
<span>一个参数为什么要让出四个位置？ · motivating_questions</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=24" title="查看斯坦福 recording 原件第 24 号事件（新标签页）">Trace 24 · L82</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a> · 八卡容量与限制</span></div></header>
<div>
<h4 id="capacity-title">一个参数为什么要让出四个位置？</h4>
<p>先留出参数本身和梯度各 2 字节，再给两项历史统计各 4 字节。八卡容量合计 640 GB，除以 12 约为 533 亿。这里假定可以理想分摊，不是说每卡复制全模型也装得下。</p>
</div>
</div>
</div>
</section>

每张卡有 80 GB。先按每个参数占 2 加 2 加 4 再加 4 个字节算，为什么是这几项后面再看。这样就得到大约 530 亿。别急，这里甚至没算激活，也就是网络跑到中间产生的值。要放多少，跟每批有多大、序列有多长有关。两道题都是让你能随手估一下，先把大致规模想对，不必把每个小开销都算到最后一位。

### 03:54–04:43　写下一行代码时，还要想到什么？

上次我把能从课里带走的东西分成三类。今天的操作原理倒很直白，就是 PyTorch 怎么工作，张量怎么用。更想让大家带走的是个习惯：**每写一行代码，顺手想想它跑起来要花什么。** 再往后是直觉，看到计算就大致知道资源用在哪儿。今天没什么机器学习的神奇招数，那部分留给 Tatsu 下节课讲。

## 一个数到底占多大地方？

### 04:43–05:34　看一眼大模型的文件，再造一个小张量

从最下面搭起。参数、梯度、优化器的状态、数据、激活，几乎什么都是张量。比如打开 DeepSeek-V3.2 的模型文件，里面就是一项项张量，每项有自己的形状，也有自己的精度。向量和矩阵都算，还可以继续添轴。

<section class="lecture-slide rag-ppt" id="tensors" aria-labelledby="tensors-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tensors-trace" title="Trace 40 · 注释写了三维，形状里有几项？"><img src="assets/trace/cs336-02-s040.webp" width="1600" height="527" alt="第一次创建四个零，后两行都是四行八列；第三条注释称三阶，但记录仍是二维。" /></figure>
<span>注释写了三维，形状里有几项？ · tensors_basics</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=40" title="查看斯坦福 recording 原件第 40 号事件（新标签页）">Trace 40 · L97</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a> · 零张量与形状</span></div></header>
<div>
<h4 id="tensors-title">注释写了三维，形状里有几项？</h4>
<p>05:10 的抽样可见模型文件列表，回到讲义后是这三个构造。先看括号再看注释：第 97 行和上一行一样只传了两个尺寸，事件 40 的实际形状仍为 4 × 8。</p>
</div>
</div>
</div>
</section>

### 05:34–07:11　把 32 个比特分给符号、范围和精细程度

张量也能装整数和其他类型，不过接下来主要装浮点数。平常别人只说一个 float，你大概会想到 float32。把它摊开，一位管正负，八位给指数，决定数量级能跨多远，剩下的小数部分管这个数量级里面还能分多细。

<section class="lecture-slide rag-ppt" id="fp32" aria-labelledby="fp32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fp32-trace" title="Trace 47 · 从符号位向右数八个绿格"><img src="assets/trace/cs336-02-s047.webp" width="1600" height="335" alt="原图从左到右是 1 位符号、8 位指数、23 位小数域。" /></figure>
<span>从符号位向右数八个绿格 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=47" title="查看斯坦福 recording 原件第 47 号事件（新标签页）">Trace 47 · L105</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=380" title="从 06:20 打开原片（新标签页，原站可能有声音）" aria-label="从 06:20 打开原片（新标签页，原站可能有声音）"><time>06:20</time></a> · 单精度位图</span></div></header>
<div>
<h4 id="fp32-title">从符号位向右数八个绿格</h4>
<p>从位编号 31 读到 0：最左一个符号位，绿色指数占 30 到 23，粉色小数域占 22 到 0。三段合计 32 位，即 4 字节。颜色只按这张图读。</p>
</div>
</div>
</div>
</section>

这就是 fp32，也叫单精度。这个名字有历史原因。做科学计算时，给你个浮点数，起码得是这个精度，不够再用双精度 float64。深度学习反着走，常常嫌 32 位都多。我们做的这些运算，许多并不像有些数值模拟那样要求分得极细。

### 07:11–08:06　从 128 字节一下跳到二十多亿字节

在往下减以前，先算一遍。造一张 4 行 8 列的零矩阵。这里不指定类型，默认得到 float32；想用别的，就明说。先数出 32 个数，再乘每个数要用的 4 字节，合起来 128 字节。

<section class="lecture-slide rag-ppt" id="payload" aria-labelledby="payload-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="payload-trace" title="Trace 60 · 数格子和量格子宽度是两步"><img src="assets/trace/cs336-02-s060.webp" width="1600" height="617" alt="4 乘 8 的零张量，元素大小为 4 字节；辅助函数返回 numel 与 element_size 的乘积。" /></figure>
<span>数格子和量格子宽度是两步 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=60" title="查看斯坦福 recording 原件第 60 号事件（新标签页）">Trace 60 · L116</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=450" title="从 07:30 打开原片（新标签页，原站可能有声音）" aria-label="从 07:30 打开原片（新标签页，原站可能有声音）"><time>07:30</time></a> · 4 × 8 的断言</span></div></header>
<div>
<h4 id="payload-title">数格子和量格子宽度是两步</h4>
<p>第 819 行是被调用的辅助函数；07:40 的抽样能看到跳进函数，回来再检查 128。这里只算张量中的数，不是整个 Python 对象或进程占用。</p>
</div>
</div>
</div>
</section>

换个尺度。GPT-3 已经是挺早的模型了，它一个前馈层里，光一张矩阵就差不多要 2.3 GB。能想到的更大的矩阵还有很多。

> **编者换算**　07:50 附近的例子用 49,152 × 12,288 个 fp32 数，即 2,415,919,104 字节，等于 2,304 MiB 或 2.25 GiB，按十进制约 2.42 GB。讲述里的 2.3 是粗数。

### 08:06–11:01　同样砍掉十六位，砍在哪里？

我们追求效率，自然想少存一点。精度低了，存储省了，直接算十六位的数有时也能快一些，比如快一倍，但这不一定。还有个不太明显的好处：仅仅是要搬的东西少了，也可能节约时间。待会儿再看原因。

最直截了当的想法是把位数砍一半。float16 留一个符号位，指数只剩五位，其余给小数。毛病在哪儿？

<section class="lecture-slide rag-ppt" id="fp16" aria-labelledby="fp16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fp16-trace" title="Trace 65 · 先看五个指数位，别只数总宽"><img src="assets/trace/cs336-02-s065.webp" width="1600" height="536" alt="半精度位图把 16 位分成 1、5、10；指数只有五格。" /></figure>
<span>先看五个指数位，别只数总宽 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=65" title="查看斯坦福 recording 原件第 65 号事件（新标签页）">Trace 65 · L123</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=550" title="从 09:10 打开原片（新标签页，原站可能有声音）" aria-label="从 09:10 打开原片（新标签页，原站可能有声音）"><time>09:10</time></a> · 半精度位图</span></div></header>
<div>
<h4 id="fp16-title">先看五个指数位，别只数总宽</h4>
<p>和单精度比较，指数从 8 位变成 5 位。小数域还有 10 位，却未必有机会派上用场：数太小，最靠近它的可表示值可能已经是零。</p>
</div>
</div>
</div>
</section>

比如我要一个 $10^{-8}$。构造出来一看，怎么成零了？太大的数装不下，太小的也留不住。以前大家用 fp16 训练，常得和不稳定、下溢、上溢、NaN 打交道，相当费心。

<section class="lecture-slide rag-ppt" id="underflow" aria-labelledby="underflow-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="underflow-trace" title="Trace 70 · 零不是输入，是存进去以后读出的数"><img src="assets/trace/cs336-02-s070.webp" width="1600" height="567" alt="float16 张量输入一乘十的负八次方，记录值为零，下一行检查这一点。" /></figure>
<span>零不是输入，是存进去以后读出的数 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=70" title="查看斯坦福 recording 原件第 70 号事件（新标签页）">Trace 70 · L128</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=560" title="从 09:20 打开原片（新标签页，原站可能有声音）" aria-label="从 09:20 打开原片（新标签页，原站可能有声音）"><time>09:20</time></a> · 极小数与零</span></div></header>
<div>
<h4 id="underflow-title">零不是输入，是存进去以后读出的数</h4>
<p>事件 70 的 x 已经是 0。即使随后再把它转回 32 位，也只能得到一个更宽的零。与下图的事件 79 对看。</p>
</div>
</div>
</div>
</section>

所以有了 bfloat16。Google Brain 在 2018 年做这个设计，想法是总长度不变，从小数那边借几位给指数。于是它跟 fp16 一样大，指数却能像 fp32 那样用八位。代价很明白，同一档里两个相邻数隔得更远了。

<section class="lecture-slide rag-ppt" id="bf16" aria-labelledby="bf16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bf16-trace" title="Trace 75 · 同一小数换个格式，零又变成非零"><img src="assets/trace/cs336-02-s075.webp" width="1600" height="807" alt="bf16 用八位指数、七位小数；稍后事件 79 的同一输入存成约 1.00117 乘十的负八次方。" /></figure>
<span>同一小数换个格式，零又变成非零 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=75" title="查看斯坦福 recording 原件第 75 号事件（新标签页）">Trace 75 · L134</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=640" title="从 10:40 打开原片（新标签页，原站可能有声音）" aria-label="从 10:40 打开原片（新标签页，原站可能有声音）"><time>10:40</time></a> · 脑浮点位图</span></div></header>
<div>
<h4 id="bf16-title">同一小数换个格式，零又变成非零</h4>
<p>上面是事件 75 的位图，下面是同一函数后续事件 79 的结果。它保住了数量级，没有精确保住十进制输入。这里说的范围相近不等于与 fp32 的端点、间距都一样。</p>
</div>
</div>
</div>
</section>

在不少深度学习任务里，这笔交换很值。先别上溢、别下溢。计算本来就带随机性，很多时候用不着那么细的刻度。好，后面这一段我先跳一下。

> **画面与原件有别**　下面两张图保留了课堂上出现的 `finfo` 数据和调用。固定 recording 在第 139 行后直接转到训练含义，没有这组调用的事件。因此这两张截图只标原片时间，不拿另一版代码填空。

<section class="lecture-slide rag-ppt" id="finfo" aria-labelledby="finfo-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="finfo-original" title="课堂截图 · 11:00 · 同样用 16 位，范围和间距相差多少？"><img src="assets/screen/cs336-02-t0660.webp" width="1920" height="1080" alt="11:00 课堂截图：同样用 16 位，范围和间距相差多少？。先比 max：float16 的上限是 65,504，bfloat16 约为 3.39 × 10³⁸。再比 eps，也就是 1 到下一个更大可表示数的距离：前者约 0.000977，后者是 0.0078125。后者的范围更大，1 附近的间距也大了八倍。" /></figure>
<span>同样用 16 位，范围和间距相差多少？</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）" aria-label="从 11:00 打开原片（新标签页，原站可能有声音）"><time>11:00</time></a></div></header>
<div>
<h4 id="finfo-title">同样用 16 位，范围和间距相差多少？</h4>
<p>先比 max：float16 的上限是 65,504，bfloat16 约为 3.39 × 10³⁸。再比 eps，也就是 1 到下一个更大可表示数的距离：前者约 0.000977，后者是 0.0078125。后者的范围更大，1 附近的间距也大了八倍。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="finfo-calls" aria-labelledby="finfo-calls-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="finfo-calls-original" title="课堂截图 · 11:10 · 关掉浮窗，才看清这三行在查什么"><img src="assets/screen/cs336-02-t0670.webp" width="1920" height="1080" alt="11:10 课堂截图：关掉浮窗，才看清这三行在查什么。三次 torch.finfo 依次传入 float32、float16、bfloat16，查询的是格式本身的数值界限。高亮已移到训练用量的讨论。这里按录像里能看到的调用读，不为它补造讲义事件号。" /></figure>
<span>关掉浮窗，才看清这三行在查什么</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=670" title="从 11:10 打开原片（新标签页，原站可能有声音）" aria-label="从 11:10 打开原片（新标签页，原站可能有声音）"><time>11:10</time></a></div></header>
<div>
<h4 id="finfo-calls-title">关掉浮窗，才看清这三行在查什么</h4>
<p>三次 torch.finfo 依次传入 float32、float16、bfloat16，查询的是格式本身的数值界限。高亮已移到训练用量的讨论。这里按录像里能看到的调用读，不为它补造讲义事件号。</p>
</div>
</div>
</div>
</section>

### 11:01–13:07　哪些地方宁可多花两个字节？

小模型用 float32 当然可以，省心。问题是每个数都得要四个字节，积少成多。换 float16，风险又太高。bf16 是个挺合适的折中，但也不是说它一定不会出问题。

> **11:45.680–11:49.040**　这里有一处听不清的字幕，不据此补写 bf16 的具体故障。

一个已经很常用的办法是混合精度。等我再编译一下，这里好像还是旧的内容。所谓混合，就是一部分计算用这种精度，另一部分用那种精度。先记一套便于下面算账的做法：参数、激活、梯度用 bf16，优化器状态用 fp32。为什么最后一项要特殊对待，稍后有例子。

<section class="lecture-slide rag-ppt" id="mixed" aria-labelledby="mixed-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mixed-trace" title="Trace 88 · 保存成什么，与计算时选什么"><img src="assets/trace/cs336-02-s088.webp" width="1600" height="433" alt="上半列出参数、激活、梯度与优化器的精度分工，下半指出矩阵乘法与指数运算可能走不同精度。" /></figure>
<span>保存成什么，与计算时选什么 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=88" title="查看斯坦福 recording 原件第 88 号事件（新标签页）">Trace 88 · L150</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=770" title="从 12:50 打开原片（新标签页，原站可能有声音）" aria-label="从 12:50 打开原片（新标签页，原站可能有声音）"><time>12:50</time></a> · AMP 的例子</span></div></header>
<div>
<h4 id="mixed-title">保存成什么，与计算时选什么</h4>
<p>先读第 146–147 行的存储假设，再读第 150 行的算子选择。不能反过来说，只要打开自动混合精度，模型参数就一定常驻为 bf16。</p>
</div>
</div>
</div>
</section>

PyTorch 有个 AMP 库。今天不往 API 里面深挖。大致用法是把一段代码包起来，让库尽量在适合的地方自动转到低精度。比如矩阵乘法通常可以，指数运算就可能让它留在 fp32。具体是哪种低精度，还要看设备和设置。

### 13:07–15:05　只有四位，怎样表示超过六的数？

本课大概用到 bf16 为止。还想往下试呢？大约四年前就有标准化的 fp8 格式。有人更需要范围，有人更要分辨率，所以有两个版本。NVIDIA 的 Transformer Engine 已经支持，我们不展开实现。

<section class="lecture-slide rag-ppt" id="fp8" aria-labelledby="fp8-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fp8-trace" title="Trace 91 · 两条短带都只有八位，指数却差一位"><img src="assets/trace/cs336-02-s091.webp" width="1600" height="993" alt="原图对照 FP16、BF16、FP8 E4M3、FP8 E5M2 的位分配及近似数值。" /></figure>
<span>两条短带都只有八位，指数却差一位 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=91" title="查看斯坦福 recording 原件第 91 号事件（新标签页）">Trace 91 · L154</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=810" title="从 13:30 打开原片（新标签页，原站可能有声音）" aria-label="从 13:30 打开原片（新标签页，原站可能有声音）"><time>13:30</time></a> · 四种格式并列</span></div></header>
<div>
<h4 id="fp8-title">两条短带都只有八位，指数却差一位</h4>
<p>这张图改用橙色表示指数、绿色表示小数域。末两行分别是 4 加 3 和 5 加 2，都另有一个符号位。同一个近似目标，图中分别读出 0.40625 和 0.375。精细程度和范围要分开比。</p>
</div>
</div>
</div>
</section>

最近还可以到 fp4。NVIDIA 去年推出 NVFP4。四位能有多少选择？我甚至一行就能把这些数写完，从 −6 到 6。真要只靠这一行数直接训练，恐怕不太行。这里还有个窍门：把一些值编成一块，每个值仍然只能从那几种里选，但整块可以共用一个倍数，一起放大缩小。

<section class="lecture-slide rag-ppt" id="block" aria-labelledby="block-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="block-trace" title="Trace 98 · 一块里的数共用一把尺子"><img src="assets/trace/cs336-02-s098.webp" width="1600" height="533" alt="固定码值从负六到六，下一行说明每块另配缩放因子，后面点名 Nemotron 3 Super。" /></figure>
<span>一块里的数共用一把尺子 · tensors_memory</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=98" title="查看斯坦福 recording 原件第 98 号事件（新标签页）">Trace 98 · L162</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=850" title="从 14:10 打开原片（新标签页，原站可能有声音）" aria-label="从 14:10 打开原片（新标签页，原站可能有声音）"><time>14:10</time></a> · 四位数值表</span></div></header>
<div>
<h4 id="block-title">一块里的数共用一把尺子</h4>
<p>把第 161 行看成还没有乘尺度的刻度表。假设一块整体乘 8，刻度 6 就能表示 48，但表里的 0.5 也同时变成 4。这个倍数是编者举例，不是课堂公布的量化配置。</p>
</div>
</div>
</div>
</section>

这就能比原表表示更多数，但不是块中每个元素都能独自选择整个范围。今年发布的 Nemotron 3 Super 就是我想举的低位训练例子。知道有这种办法很有用，可其中有些事轮不到你直接控制。不是随手造个张量、把名字换成 fp4 就可以了，不少工作在 NVIDIA 的软件栈里面。

### 15:05–17:00　问答：一起缩放，块内的比例怎么办？还能到一位吗？

**Liang**　这个岔开的话题讲得有点长，不过希望大家看出了精度选择的微妙之处。往下之前有什么问题吗？

**同学 · 15:19**　一块里的这些值如果全乘同一个系数，那它们之间的比例，不是仍然受四位那张表限制吗？

**现场 · 15:32**　提问的补充里能辨出最大值、分得更细等词，关系不清。

**Liang**　把这块再想一遍。块里面，各自有四位的选择；块外面，还有缩放因子的位数给所有人一起调。单独盯一个数，它能跨的量级就不止那张表了。可你没法让这个数远远跑到这一头，同时让紧挨它的另一个数又跑到完全不同的那一头去。它们没有各自独立的尺度。

**同学 · 16:08–16:16**　那一位呢？（两条字幕各有一处缺词，具体比较对象不明。）

**Liang**　这是区分训练和推理的好机会。一位，再低也没什么余地了。后面会讲量化。很多所谓用很少位数的工作，其实可以先用比如 bf16 把模型训好，接着才把它量化到一位、两位，拿去做推理。这个难度比直接训练一位的语言模型小多了。就我当时所知，还没见到让我信服的后一种结果。也许做得到。

> **编者注**　这是讲者当时的判断。“一位”究竟限定权重、激活、梯度还是全部过程，提问并未说清，不能拿这段判断某个特定模型的训练配方。

### 17:00–18:03　在笔记本上跑过的代码，哪一段其实没跑？

回到张量。多少个数，乘每个数要多少空间，这件事简单。还有个问题：数放在哪儿？这里 PyTorch 默认把它们放在 CPU 一侧，要借 GPU 的并行能力就得把数据放过去。

<section class="lecture-slide rag-ppt" id="device" aria-labelledby="device-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="device-trace" title="Trace 108 · 先查有没有 CUDA，再看下面两种放法"><img src="assets/trace/cs336-02-s108.webp" width="1600" height="1005" alt="原图用 PCI 总线连接 CPU 内存与 GPU 显存。分支检测不到 CUDA 就返回；后面的迁移和直接创建没有执行。" /></figure>
<span>先查有没有 CUDA，再看下面两种放法 · tensors_on_gpus</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=108" title="查看斯坦福 recording 原件第 108 号事件（新标签页）">Trace 108 · L174</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1060" title="从 17:40 打开原片（新标签页，原站可能有声音）" aria-label="从 17:40 打开原片（新标签页，原站可能有声音）"><time>17:40</time></a> · 设备图与提前返回</span></div></header>
<div>
<h4 id="device-title">先查有没有 CUDA，再看下面两种放法</h4>
<p>已有张量可以搬到设备 0，也可以一开始就在那里创建。实际记录在事件 110 检查、111 返回；第 187、191 行只是源码上下文。后面讲 HBM 到计算单元的搬运，是 GPU 内部的另一段路。</p>
</div>
</div>
</div>
</section>

我的讲义这里有个小麻烦，是在自己笔记本上执行的，机器上没有这块 GPU。所以有些代码只能给你们看，不会在这里跑。怎么搬张量大家大概都知道，就不细看了。记得真搬过去，否则你等的加速当然不会来。

## 不背转置的方向，能把矩阵乘对吗？

### 18:03–19:18　看到负二、负一，先想它们是谁

刚才说的是张量怎么存。要算张量操作的成本，得先知道这些操作在干什么。这里再岔开一点，说说 einops。以前用过的举个手？看起来大概三分之二。不错。

没用过的同学，看看我为什么喜欢它。一边是 x，一边是 y，突然看到一个转置，参数是 −2、−1。我得停下来，先想倒数第二条轴到底是什么，最后一条又是什么。光看编号很容易弄错。

<section class="lecture-slide rag-ppt" id="transpose" aria-labelledby="transpose-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="transpose-trace" title="Trace 121 · 同样长的两条轴，职责不同"><img src="assets/trace/cs336-02-s121.webp" width="1600" height="637" alt="两份全一张量形状均为 2 × 2 × 3，第二份换轴后相乘，输出为 2 × 2 × 2，每项都是 3。" /></figure>
<span>同样长的两条轴，职责不同 · einops_motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=121" title="查看斯坦福 recording 原件第 121 号事件（新标签页）">Trace 121 · L216</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a> · 交换最后两轴</span></div></header>
<div>
<h4 id="transpose-title">同样长的两条轴，职责不同</h4>
<p>开头两个 2 分别指同批样本数和序列长度。交换 y 的后两轴，让最后的三项特征与 x 的三项配对。输出刚好全是 2 长的轴，光看形状很难知道哪一轴有没有串错。</p>
</div>
</div>
</div>
</section>

变量可以有名字，为什么维度不行？einops 就是这样一个操作张量的库，灵感来自爱因斯坦求和记号。讲义连着一篇教程，可以自己过一遍。我只挑几件最基本的事。

### 19:18–20:52　四个乘积该加到哪一格？

把 `einsum` 想成一种广义的矩阵乘法，额外替你把下标记清楚。先看最普通的：一个 3 × 4，一个 4 × 3。老实说，这种情况直接写矩阵乘法就挺漂亮，也挺清楚。

换个写法。给第一张表的行、列起名叫 `seq1`、`hidden`；第二张叫 `hidden`、`seq2`。我只要求结果里留下 `seq1` 和 `seq2`。没在右边点名的 `hidden` 去哪儿了？沿它加起来。

<section class="lecture-slide rag-ppt" id="einsum" aria-labelledby="einsum-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="einsum-trace" title="Trace 133 · 结果的地址只要两个下标"><img src="assets/trace/cs336-02-s133.webp" width="1600" height="787" alt="3 × 4 和 4 × 3 的全一矩阵，一次用矩阵乘法，一次按 seq1、hidden、seq2 计算，结果都是 3 × 3 的四。" /></figure>
<span>结果的地址只要两个下标 · einops_einsum</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=133" title="查看斯坦福 recording 原件第 133 号事件（新标签页）">Trace 133 · L230</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1220" title="从 20:20 打开原片（新标签页，原站可能有声音）" aria-label="从 20:20 打开原片（新标签页，原站可能有声音）"><time>20:20</time></a> · 两张矩阵与结果</span></div></header>
<div>
<h4 id="einsum-title">结果的地址只要两个下标</h4>
<p>手指在第一张表上固定一行，在第二张上固定一列。四个 hidden 位置各贡献一个 1，四次都落到同一结果格。两条轴只决定往哪里写，第三条决定要加多少项。</p>
</div>
</div>
</div>
</section>

想象把这三个名字所有可能的取值都过一遍。每取一组，就能找到 x 里面的一格和 y 里面的一格，把它俩相乘，再把乘积倒进 z 里由 `seq1`、`seq2` 指定的那个格子。你可能觉得：就这么点事情，前面那个 `@` 明明更简单。好，那换一道。

### 20:52–22:50　不同样本之间也要互相比较吗？

回到前面那类问题，不过这次两个输入都取 2 × 3 × 4。老办法得先交换第二份输入的末两轴，还要记住 `@` 会把矩阵乘法以外的前导轴当成批次处理。想清楚这些才能知道结果是什么。

<section class="lecture-slide rag-ppt" id="batch" aria-labelledby="batch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="batch-trace" title="Trace 138 · 同一批号里，每个位置同另一边的三个位置比较"><img src="assets/trace/cs336-02-s138.webp" width="1600" height="887" alt="两份形状 2 × 3 × 4，结果是 2 × 3 × 3，首行三项各为 4。" /></figure>
<span>同一批号里，每个位置同另一边的三个位置比较 · einops_einsum</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=138" title="查看斯坦福 recording 原件第 138 号事件（新标签页）">Trace 138 · L241</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1300" title="从 21:40 打开原片（新标签页，原站可能有声音）" aria-label="从 21:40 打开原片（新标签页，原站可能有声音）"><time>21:40</time></a> · 按名字做逐批内积</span></div></header>
<div>
<h4 id="batch-title">同一批号里，每个位置同另一边的三个位置比较</h4>
<p>两边都写 batch，而且结果也保留 batch，所以每个样本有自己的 3 × 3 表。两条位置轴名字不同，不强迫它们的序号相等。只有 hidden 消失了。</p>
</div>
</div>
</div>
</section>

用名字就很直接了：一边有批次、第一组位置、特征，另一边有批次、第二组位置、特征。结果要批次和两组位置。转置哪儿去了？我把第二个输入按它本来的顺序写成位置在前、特征在后，这几个名字已经说明了谁跟谁相乘。要是第二个输入本来是特征在前，你就按那个顺序写。我老是把转置弄反，现在不用专门想它了，真省事。

再偷一点懒。把 `batch` 换成三个点。假如输入是十阶张量，前面有八条都要分别处理的轴，要我把八个名字挨个列出来吗？语言模型里常有批次、序列、头，你想在很多组数据上做同一种末两轴运算。省略号替你带着那些前导轴走，写出来的模块甚至不用事先知道一共来了几条轴。

> **读代码 · 22:20 左右**　[事件 140](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=140)把两边和结果开头都换成省略号。前导尺寸仍要满足广播规则；这不是取消形状约束。

### 22:50–24:03　问答：沿最后一轴求和，换个写法会更快吗？

刚才是 `einsum`。还有个 `reduce`，把求和、平均、最大、最小都装在一种写法里。拿这个 2 × 3 × 4 的张量来说，写 `dim=-1`，就是沿最后一维加。我还是不大喜欢这种记法。

<section class="lecture-slide rag-ppt" id="reduce" aria-labelledby="reduce-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reduce-trace" title="Trace 147 · 删掉的是轴名，怎么收拢由另一个参数决定"><img src="assets/trace/cs336-02-s147.webp" width="1600" height="627" alt="输入 2 × 3 × 4，前两轴原样保留，末轴四个一求和，得到 2 × 3 的四。" /></figure>
<span>删掉的是轴名，怎么收拢由另一个参数决定 · einops_reduce</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=147" title="查看斯坦福 recording 原件第 147 号事件（新标签页）">Trace 147 · L256</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1420" title="从 23:40 打开原片（新标签页，原站可能有声音）" aria-label="从 23:40 打开原片（新标签页，原站可能有声音）"><time>23:40</time></a> · 从四个数收到一个数</span></div></header>
<div>
<h4 id="reduce-title">删掉的是轴名，怎么收拢由另一个参数决定</h4>
<p>省略号在这里代替前两条轴。把操作由 sum 换成 mean，结果形状相同，但全一输入就会得到 1，而不是 4。</p>
</div>
</div>
</div>
</section>

我可以说：前面有若干条批次轴，这里就是前两条；最后有一条 `hidden`，到右边不再出现。再明确写 `sum`，就是沿它求和。把这个词换成 `mean`、`max` 或 `min` 就是别的归约了。

**同学 · 23:50**　这么写有加速吗？

**Liang**　最终还是用同类的基础操作。可以把它看成语法糖，我期望的是差不多的速度。

### 24:03–26:30　八个数明明排成一行，怎么只变换其中一条轴？

最后说 `rearrange`。我觉得这招挺有用，作业里也会碰到。有时你眼里的一条轴，本来是把两条轴压平得到的。现在偏偏只想对其中一条做运算，就要拆开，做完再合上。

设 x 是 3 × 8。每行这八个数其实代表一张 2 × 4 的小表。我要把每张小表乘上一张 4 × 4 的权重表。第一步怎么把那张小表拿回来？

<section class="lecture-slide rag-ppt" id="split" aria-labelledby="split-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="split-trace" title="Trace 156 · 括号里的乘积不能唯一决定拆法"><img src="assets/trace/cs336-02-s156.webp" width="1600" height="787" alt="三行八列先拆成 3 × 2 × 4，权重另为 4 × 4；明确给出 heads 等于二。" /></figure>
<span>括号里的乘积不能唯一决定拆法 · einops_rearrange</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=156" title="查看斯坦福 recording 原件第 156 号事件（新标签页）">Trace 156 · L268</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1540" title="从 25:40 打开原片（新标签页，原站可能有声音）" aria-label="从 25:40 打开原片（新标签页，原站可能有声音）"><time>25:40</time></a> · 展开后的两组特征</span></div></header>
<div>
<h4 id="split-title">括号里的乘积不能唯一决定拆法</h4>
<p>前面的 3 不变。括号里是头数乘每头的特征数，8 可以拆成 2 × 4，也可以拆成 4 × 2。给出 heads=2 才能确定每头四个数。绿色栏保留的是各步第一行或首个头的值。</p>
</div>
</div>
</div>
</section>

开头的省略号在这里就是那条长度 3 的轴。括号告诉库，后面的长度是 `heads` 乘 `hidden1`。当然得再给一条信息，八可以是二乘四，也可以是四乘二。我把头数定成二，于是 `hidden1` 只能是四。对比一下之前的 x 和现在的 x……这个显示也许有点难看清。

现在就能用那张 w 了。又是熟悉的矩阵乘法：前面的若干条轴不动，把 `hidden1` 跟另一边同名的轴配起来，留下 `hidden2`。变换完只要再拿括号把最后两条轴括起来，就回到一条了。

<section class="lecture-slide rag-ppt" id="merge" aria-labelledby="merge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="merge-trace" title="Trace 158 · 改数值的是中间一步，合并只改排列"><img src="assets/trace/cs336-02-s158.webp" width="1600" height="627" alt="乘完全一权重后每头四个数都是 4，合并成三行八列，行里的八个值仍为 4。" /></figure>
<span>改数值的是中间一步，合并只改排列 · einops_rearrange</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=158" title="查看斯坦福 recording 原件第 158 号事件（新标签页）">Trace 158 · L274</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1580" title="从 26:20 打开原片（新标签页，原站可能有声音）" aria-label="从 26:20 打开原片（新标签页，原站可能有声音）"><time>26:20</time></a> · 两轴重新并成一轴</span></div></header>
<div>
<h4 id="merge-title">改数值的是中间一步，合并只改排列</h4>
<p>26:10 的抽样落在按特征做变换的一行，26:20 已到合并。因为这次每个数都相同，哪怕把并轴顺序反过来，结果也看不出差别。下一问恰好问到了这个盲点。</p>
</div>
</div>
</div>
</section>

### 26:30–27:27　问答：先排完一行，还是先排完一列？

**同学**　把二维变成一维，不是有两种做法吗？可以按行，也可以按列吧？

**Liang**　你问从一维变……不对，从二维变成一维时选哪个顺序。这里括号里面把名字按什么顺序写，就指定了用哪种顺序。

刚用的时候可能得适应一下，不过值得。习惯按 `einsum` 的方式想，转置、归约这些事就顺多了，不必每来一种变化都去琢磨一个专门的基础操作。后面还会再用它。

> **自己试一行**　[把全一换成六个不同的编号](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=pack-order)，就能看出两种顺序究竟在哪个位置开始分叉。

## 做了多少次，和每秒做多少次

### 27:27–29:13　为什么同一个读音，写下来要多一条斜杠？

张量占多少地方，算过了。现在问要做多少计算。我们的计数单位是 FLOP，一次浮点运算，比如加法或者乘法。GPU 能做的事当然还很多，先把最常见、常常占去大头的这些算清楚。

有个叫法我一直觉得很烦。说出来都是 “flops”，你听不出我在说哪一个。小写 s 的 **FLOPs**，是总共干了多少活；**FLOP/s**，是每秒能干多少，也有人把后者写成全大写的 FLOPS。我以后尽量总写斜杠，免得把硬件速度和工作量弄混。

<section class="lecture-slide rag-ppt" id="units" aria-labelledby="units-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="units-trace" title="Trace 167 · 说训练一次看总量，说卡有多快看每秒"><img src="assets/trace/cs336-02-s167.webp" width="1600" height="433" alt="讲义在相邻两行把 FLOPs 解释为运算次数，把 FLOP/s 解释为运算速率。" /></figure>
<span>说训练一次看总量，说卡有多快看每秒 · tensor_operations_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=167" title="查看斯坦福 recording 原件第 167 号事件（新标签页）">Trace 167 · L284</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1710" title="从 28:30 打开原片（新标签页，原站可能有声音）" aria-label="从 28:30 打开原片（新标签页，原站可能有声音）"><time>28:30</time></a> · 两个同音的量</span></div></header>
<div>
<h4 id="units-title">说训练一次看总量，说卡有多快看每秒</h4>
<p>同样说到浮点运算，给整次训练标规模时不带秒，给硬件标速度时分母里有秒。两者相除才会剩下时间。</p>
</div>
</div>
</div>
</section>

说到 H100 有九百八十几 tera，讲的是后一个。说 GPT-3 训练花了多少，讲的是前一个。以后听我说 $10^{22}$、$10^{23}$ 或 $10^{25}$，通常是在报某一档模型的总计算规模。

> **数字辨析**　28:38–28:54 的字幕有连续报数和“325”一类不完整读数。[事件 169、170](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=169)列 GPT-3 为 $3.14\times10^{23}$，GPT-4 为推测的 $2\times10^{25}$ FLOPs；后者不是官方训练记录。

### 29:13–30:50　规格表上的大数为什么先要除以二？

去翻 H100 那张印得很漂亮的规格表……咦，不在这一页。算了，我把数字告诉你们。bf16 那一栏可以看到 1,979 TFLOP/s。你高高兴兴回去跑个基准，怎么根本跑不出来？去看小字，原来这个数假定了稀疏性。我们这里做普通稠密矩阵，要取它的一半。代码里老看见除以二，就是因此。

<section class="lecture-slide rag-ppt" id="week" aria-labelledby="week-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="week-trace" title="Trace 174 · 标题写了两周，乘式里有几个七天？"><img src="assets/trace/cs336-02-s174.webp" width="1600" height="519" alt="第 293 行说两周，第 294 行只乘一次七天，记录约 4.788 乘十的二十一次方次运算。" /></figure>
<span>标题写了两周，乘式里有几个七天？ · tensor_operations_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=174" title="查看斯坦福 recording 原件第 174 号事件（新标签页）">Trace 174 · L294</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1820" title="从 30:20 打开原片（新标签页，原站可能有声音）" aria-label="从 30:20 打开原片（新标签页，原站可能有声音）"><time>30:20</time></a> · 七天的乘式</span></div></header>
<div>
<h4 id="week-title">标题写了两周，乘式里有几个七天？</h4>
<p>8 张卡各按每秒 989.5 万亿次，乘 604,800 秒，得到 4.7875968 × 10²¹ 次。这里没乘 MFU，算的是理想上限，不是开场那次带利用率的估算。</p>
</div>
</div>
</div>
</section>

举个例子找找感觉。一台节点，八张 H100，跑两周，就是八乘两周里的秒数……**等一下，看这个算式，算的是一周。那就按一周。** 乘每秒的浮点运算数，差不多 $5\times10^{21}$。这样下次听见有人报一份硬件预算，另一个人报模型要花多少计算，你就能把它们放到一起比。没什么高深的，纸巾上就能算。

> **30:15–30:30 当堂改口**　不是少讲了另一个倍率；录像版表达式只有 7 天。规格表若已经给出稠密值，也不能再照搬那个除以二。

### 30:50–32:59　算一格、算一行、算完整张表

接下来做一点机械的事情。训练里很多计数说到底都落在线性变换上，拿它作例子并没有失去太多一般性。假设有若干个数据点，每个有 D 个输入，变成 K 个输出。这里把点的个数记作 B。

输入 x 有 B 行 D 列，权重 w 有 D 行 K 列。把它俩相乘，要做多少浮点运算？

<section class="lecture-slide rag-ppt" id="matmul" aria-labelledby="matmul-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="matmul-trace" title="Trace 188 · 选定一个输入行、一个特征、一个输出列"><img src="assets/trace/cs336-02-s188.webp" width="1600" height="669" alt="CPU 分支 B 为 1024，D 为 256，K 为 64；按每个三元组两次计，合计 33,554,432。" /></figure>
<span>选定一个输入行、一个特征、一个输出列 · tensor_operations_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=188" title="查看斯坦福 recording 原件第 188 号事件（新标签页）">Trace 188 · L315</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）" aria-label="从 32:00 打开原片（新标签页，原站可能有声音）"><time>32:00</time></a> · 三重下标与一次乘加</span></div></header>
<div>
<h4 id="matmul-title">选定一个输入行、一个特征、一个输出列</h4>
<p>输出有 1,024 × 64 格，每格取 256 对数。第 315 行的 actual_num_flops 是按乘加约定算的主项，不是性能计数器。若从第一个乘积开始累加，每格少一次加法。</p>
</div>
</div>
</div>
</section>

最简便就是把这三个尺寸都乘起来，再乘二。每选一组三个下标，就取两个数相乘，再加到对应那一格里。严格说，加法是 D 减一次，先略去这个差别。如果刚才有点快，等会儿我换一种说法。

别的运算呢？一张 m 行 n 列的表，逐个处理，代价跟表里有多少数一起长。两张表对应项相加，就是 mn 次加法。矩阵够大时，单比浮点运算，很少有别的操作能和矩阵乘法一样贵。我们先盯着它，不过讲内存时要加一个很重要的限定。

### 32:59–33:59　问答：有没有更省乘法的算法？不同指令应该等价计吗？

**同学**　矩阵乘法还有其他算法吧，刚才算的只是普通做法吗？

**Liang**　你说的是比三次方增长更慢的算法？

**同学**　对。

**Liang**　我们这里更常见的优化，是让矩阵乘法的算法跟整个系统、硬件一起设计，而不是主要去找渐近复杂度更低的算法。

**另一位同学 · 33:34**　把不同的算术操作按一样的次数算，它们实际做起来不会有快慢之分吗？

**Liang**　直觉上我也会觉得，相加好像应该比相乘快。就这里考虑的硬件实现来说，我会把这两者看得差不多。

> **33:34–33:59 字幕有歧义**　问题中出现了 `additional multiplication` 和 `division`，回应则比较加法与乘法。上面只整理能确定的疑问，不据此认定除法与乘法耗时相同，也不把 FLOP 计数当指令延迟。

### 33:59–34:46　不记三个尺寸，也能读出前向成本

把刚才的式子重新分组。B 是数据点数，D 乘 K 呢？不正是权重表里有多少参数吗？所以这一层做一次前向，约等于 **2 乘数据点数，再乘参数数目**。换成语言模型，数据点通常就数 token。作为一阶估算，Transformer 上也有这一项。你可能见过的那条带 6 的式子，已经开始露出样子了。

### 34:46–36:12　按下秒表，等到函数返回就停吗？

不巧这台机器跑的是 CPU，下面的数字用来说明 GPU 性能没什么意义。不过计时的方法可以过一遍。之前数了多少次运算，这件事并不依赖你在哪块硬件上运行。到底花多久呢？最直接就拿表量。再过几讲会仔细讨论基准测试。

<section class="lecture-slide rag-ppt" id="timing" aria-labelledby="timing-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="timing-trace" title="Trace 208 · 两端都要等，别把提交任务当成算完"><img src="assets/trace/cs336-02-s208.webp" width="1600" height="783" alt="计时函数先排空旧任务，每次矩阵乘完再检查是否需要同步，重复五次取均值。" /></figure>
<span>两端都要等，别把提交任务当成算完 · run</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=208" title="查看斯坦福 recording 原件第 208 号事件（新标签页）">Trace 208 · L866</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2150" title="从 35:50 打开原片（新标签页，原站可能有声音）" aria-label="从 35:50 打开原片（新标签页，原站可能有声音）"><time>35:50</time></a> · 计时函数与同步分支</span></div></header>
<div>
<h4 id="timing-title">两端都要等，别把提交任务当成算完</h4>
<p>事件 208 走到 CUDA 条件判断，下一行同步调用只在有 CUDA 时执行。前面的等待隔开旧任务，后面的等待确保本次工作完成。这里的同步行是代码说明，不是本机执行过的事件。</p>
</div>
</div>
</div>
</section>

尤其是 GPU，它跟主机异步工作。先让之前的事情做完，设一个同步点，再发起运算；发完了还得再等一次。忘了后面这一步，你会惊呼怎么快成这样！因为这个调用是不阻塞的，把任务交出去就回来了。还有个一般性的好习惯，多做几遍，取平均。

### 36:12–38:42　实际速度与承诺的速度，差在什么地方？

现在有了两件东西：你做了多少次浮点运算，还有这块硬件实际花了多少秒。用它们求每秒完成的次数。别忘了另一边，GPU 的规格表也报了一个速度。让我再试一下这个链接……可能真是链接给错了，课后再改。刚才说过，按我们需要的那一栏，大约是 989 TFLOP/s。实际的数和这个数通常不同。

<section class="lecture-slide rag-ppt" id="rate" aria-labelledby="rate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rate-trace" title="Trace 224 · 秒在分母，不在分子"><img src="assets/trace/cs336-02-s224.webp" width="1600" height="443" alt="记录里先取平均用时约 0.00433 秒，再把 33,554,432 除以这个数，得到每秒约 77.49 亿次。" /></figure>
<span>秒在分母，不在分子 · tensor_operations_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=224" title="查看斯坦福 recording 原件第 224 号事件（新标签页）">Trace 224 · L331</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2180" title="从 36:20 打开原片（新标签页，原站可能有声音）" aria-label="从 36:20 打开原片（新标签页，原站可能有声音）"><time>36:20</time></a> · 实测速率的除法</span></div></header>
<div>
<h4 id="rate-title">秒在分母，不在分子</h4>
<p>36:11–36:25 字幕用了 times，事件 224 的运算符却是除号。次数除以秒才是速率。这个计时来自录制讲义的 CPU 路径，不是 H100 的跑分。约 36:40 的画面到 NVIDIA 页脚，没有据此核到具体规格表。</p>
</div>
</div>
</div>
</section>

把这件事说成一个比例，就叫模型浮点运算利用率，MFU。拿实际每秒做的数，除以硬件许诺每秒能做的数。这里先不另算通信等开销。在口径一致的情况下，通常不会比许诺的还多，大多数时候少一些。

<section class="lecture-slide rag-ppt" id="mfu" aria-labelledby="mfu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mfu-trace" title="Trace 235 · 如果分母是 1，这个比值能信吗？"><img src="assets/trace/cs336-02-s235.webp" width="1600" height="831" alt="无 CUDA 时辅助函数返回 1，事件 235 的 mfu 沿用了每秒速率的量级，不是可解释的硬件利用率。" /></figure>
<span>如果分母是 1，这个比值能信吗？ · tensor_operations_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=235" title="查看斯坦福 recording 原件第 235 号事件（新标签页）">Trace 235 · L341</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2250" title="从 37:30 打开原片（新标签页，原站可能有声音）" aria-label="从 37:30 打开原片（新标签页，原站可能有声音）"><time>37:30</time></a> · 利用率的定义</span></div></header>
<div>
<h4 id="mfu-title">如果分母是 1，这个比值能信吗？</h4>
<p>第 826 行的 1 是拿不到硬件峰值时的返回值。于是记录里出现了几十亿的比值。这里要学的是分子、分母怎么配，不该引用这个值评价 CPU 或 GPU。</p>
</div>
</div>
</div>
</section>

现代模型能拿到 0.5 左右，我会觉得已经挺不错。单独一次规整的矩阵乘法，可能还能更高。要是整件事不对劲，低到比如 0.1，就值得去看看能改什么。写好自己的模型，你也可以算：按模型逻辑数 FLOPs，再看实际走过的墙钟时间，去和同口径的峰值比。

> **38:03–38:12**　单次矩阵乘法的示例数在字幕里连成了“80.8”，无法判断具体数值，不把它改写成一个精确百分比。

### 38:42–39:27　问答：已经除过二了，为什么还只能用上一半？

**现场 · 38:44**　提问整条不可辨。讲者接着复述了问题。

**Liang**　你问的是拿什么作为那个“承诺值”？我们刚才说的 989 已经是把带稀疏条件的数除过二了。在这个基础上，实际运行又可能只拿到它的 0.5，具体看你在做什么。

**同学 · 39:10（开头缺词）**　……只能得到 50% 的 MFU？

**Liang**　对，为什么只能拿到一半？问得好。等讲到内存瓶颈，我再回来回答。

### 39:27–40:27　一块卡也不只有一档速度

先收一下。我们做的很多计算有意设计成以矩阵乘法为主。每秒能做多少，一看硬件，二看数据类型。去看同一份规格表，不同格式的数对应不同速度。现在如果专门去做普通 float32 算术，未必是这些硬件着力优化的那条路。bf16、fp8 在适合的设备和操作上会快很多。至于 MFU，现在有了比较实际与峰值的办法。

## 算得少，等得久：每搬一个字节做了几件事？

### 40:27–42:38　存得下，为什么还会受内存限制？

回到那个问题：为什么 MFU 只有一半？要回答它，我得引进一个概念，叫算术强度。事情不是发一串矩阵乘法，再把每次乘法的时间加起来就完了。

<section class="lecture-slide rag-ppt" id="memory" aria-labelledby="memory-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="memory-trace" title="Trace 244 · 这一次，绿色连线的两头都在 GPU 这一边"><img src="assets/trace/cs336-02-s244.webp" width="1600" height="1199" alt="上方粉色区域是计算单元，下方蓝色区域是存储，中间一根绿线连接两端。" /></figure>
<span>这一次，绿色连线的两头都在 GPU 这一边 · arithmetic_intensity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=244" title="查看斯坦福 recording 原件第 244 号事件（新标签页）">Trace 244 · L429</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2450" title="从 40:50 打开原片（新标签页，原站可能有声音）" aria-label="从 40:50 打开原片（新标签页，原站可能有声音）"><time>40:50</time></a> · 计算与存储的连线</span></div></header>
<div>
<h4 id="memory-title">这一次，绿色连线的两头都在 GPU 这一边</h4>
<p>把输入沿绿线往上送，计算完成再把输出往下写。讲者约 42:10、44:30 又回到这张图。这里讨论的是高带宽显存和计算单元的关系，不是 17 分钟处跨 PCI 总线搬张量。</p>
</div>
</div>
</div>
</section>

把硬件画得像幅漫画：下面是高带宽内存 HBM，张量待在那里；上面是做计算的地方。矩阵要送上来，做完运算，再送回去。问这一趟多久，得看两种速度。一种是刚才说的每秒能做多少运算，另一种我们还没看过，就是每秒能送多少字节，叫内存带宽。

沿用 H100 的数，算力是每秒 1,979 万亿次再除以二，另一项大约每秒 3.3 TB。之前关心张量的大小，最容易想到的理由是模型太大，塞不进卡里就麻烦了。现在又有了一个理由：**装得下的东西也得花时间搬。** 张量有多大，也会影响运行得有多快。

> **编者对数**　[事件 253–254](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=254)里的具体值是稠密 bf16 每秒 989.5 万亿次和每秒 3.35 万亿字节。下面保留讲述的近似数，读图时用记录里的值。

### 42:38–45:05　一百多万个数，各和零比一次

算几个操作试试。先造一条大约一百万个 bf16 数的向量，对它做 ReLU。每一个位置都把原来的值和零比，取大的那个。只有这么一件事，但我要数两样东西。

<section class="lecture-slide rag-ppt" id="relu" aria-labelledby="relu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="relu-trace" title="Trace 260 · 读入 x 后，还要把 y 写回去"><img src="assets/trace/cs336-02-s260.webp" width="1600" height="383" alt="n 为 1024 的平方，每个 bf16 两字节，按独立调用读写各一遍，比较次数为 n。" /></figure>
<span>读入 x 后，还要把 y 写回去 · arithmetic_intensity_relu</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=260" title="查看斯坦福 recording 原件第 260 号事件（新标签页）">Trace 260 · L458</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2600" title="从 43:20 打开原片（新标签页，原站可能有声音）" aria-label="从 43:20 打开原片（新标签页，原站可能有声音）"><time>43:20</time></a> · 读与写的两项</span></div></header>
<div>
<h4 id="relu-title">读入 x 后，还要把 y 写回去</h4>
<p>一条向量有 1,048,576 项。读进来 2,097,152 字节，写出去同样多，一共 4,194,304 字节。不能只数读，也不能把两个字节当作做了两次比较。</p>
</div>
</div>
</div>
</section>

第一样，搬了多少。读 x，每个数两字节，n 个数就是 2n；写回 y 又要 2n。第二样，算了多少。每个元素和零比一次，按这里的口径算 n 次比较，没有其他大头了。

先算送数据的时间。字节数除以每秒的搬运量，得到 $10^{-6}$ 秒这个量级。再算算术时间，次数除以每秒的运算数，只有 $10^{-9}$ 秒这个量级。

<section class="lecture-slide rag-ppt" id="overlap" aria-labelledby="overlap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="overlap-trace" title="Trace 265 · 两项能一起进行时，最后等谁？"><img src="assets/trace/cs336-02-s265.webp" width="1600" height="543" alt="搬运估算约 1.252 微秒，计算项约 1.060 纳秒，第 265 号事件取两者较大值。" /></figure>
<span>两项能一起进行时，最后等谁？ · arithmetic_intensity_relu</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=265" title="查看斯坦福 recording 原件第 265 号事件（新标签页）">Trace 265 · L465</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2690" title="从 44:50 打开原片（新标签页，原站可能有声音）" aria-label="从 44:50 打开原片（新标签页，原站可能有声音）"><time>44:50</time></a> · 两只计时器</span></div></header>
<div>
<h4 id="overlap-title">两项能一起进行时，最后等谁？</h4>
<p>图中时间单位是秒。一个微秒是一千个纳秒。这里为比较量级，把一次比较也当一次操作并借用矩阵峰值；实际 ReLU 不等于在做 Tensor Core 矩阵乘法。三项都是估计，不是秒表结果。</p>
</div>
</div>
</div>
</section>

这里有个很重要的假设，做系统时也希望尽量靠近它：让搬运和计算重叠。不要坐着等所有数都到了才开算。一部分刚到就动手，算完的又能先往回送。数学上暂时假设两件事可以完全重叠，总时间就取两者较大的那个。现实里不可能处处完美，还有额外开销，不过现在够我们用了。于是总时间仍是微秒量级。

### 45:05–45:53　问答：ReLU 是什么？

**Liang**　如果等数据的时间比真正做算术还长，我们叫它内存受限。大部分时间在等那些比特到来。反过来，计算时间更长，瓶颈就在计算。那这儿的 ReLU 是什么？

**同学**　Rectified Linear Unit，修正线性单元。

**Liang**　哦，抱歉！我是想问它是内存受限，还是计算受限？

**同学**　内存受限。

**Liang**　对。计算时间和搬运时间差得实在太远了。

### 45:53–48:15　同样以一个字节为准，硬件能做 295 次，程序做了几次？

还有个等价的看法，这才轮到“强度”。先问机器：在能搬一个字节的那点时间里，最多可以做多少运算？拿规格表上的 FLOP/s 去除以 byte/s，两个“每秒”就消掉了。H100 算出来是 295。这个数挺值得记，粗记三百就行。

换到算法这一边，问它搬一个字节，**实际上安排了多少工作**。回到 ReLU，拿刚才算的工作量除以字节数。这里应该是……**四分之一，不是二分之一**。重点是很小，0.25。

<section class="lecture-slide rag-ppt" id="quarter" aria-labelledby="quarter-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="quarter-trace" title="Trace 274 · 旁边写着一半，算出来却是四分之一"><img src="assets/trace/cs336-02-s274.webp" width="1600" height="581" alt="第 478 行的注释仍是约 1/2，事件记录为 0.25，硬件比值约 295.37。" /></figure>
<span>旁边写着一半，算出来却是四分之一 · arithmetic_intensity_relu</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=274" title="查看斯坦福 recording 原件第 274 号事件（新标签页）">Trace 274 · L478</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）" aria-label="从 47:00 打开原片（新标签页，原站可能有声音）"><time>47:00</time></a> · 注释与变量框</span></div></header>
<div>
<h4 id="quarter-title">旁边写着一半，算出来却是四分之一</h4>
<p>46:59–47:07 讲者当场改正。n 次比较要读 2n、写 2n 字节，所以 n 除以 4n 才对。下一段点积也会出现一个二分之一，但它读两条输入，做的是乘加。</p>
</div>
</div>
</div>
</section>

现在可以改用这两个比来判瓶颈。算法的算术强度比机器的强度小，就先卡在搬运；大于它，就先卡在计算。为什么跟刚才比两个时间是一回事？写成两个分数，乘过去再除回来，恰好就是把几项换了位置。

我们会常常碰到内存受限的情况，因为搬数据很贵。在这种时候，希望搬同样的量能多完成些有用工作。听到 0.25 这个数，就该意识到在这块硬件上，算术单元恐怕大有时间在等。

**同学 · 48:03（末尾缺词）**　Transformer 里一些……典型的算术强度是多少？

**Liang**　好，马上说到。

### 48:15–49:46　把 ReLU 换成复杂得多的 GELU

要提高强度，可以设法让每个搬来的数多派一点用场。看另一个激活函数 GELU。公式长多了，负半轴也不像 ReLU 那样整片都截成零。现在把之前两笔账再算一次。来回搬多少？还是 2n 加 2n。算术呢？很粗地说，每个元素要做二十次，合起来 20n。所以强度大约是 5。

<section class="lecture-slide rag-ppt" id="gelu" aria-labelledby="gelu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gelu-trace" title="Trace 288 · 强度提高二十倍，越过拐点了吗？"><img src="assets/trace/cs336-02-s288.webp" width="1600" height="619" alt="每元素仍然读写四字节，按每个数约二十次操作，算术强度为五。" /></figure>
<span>强度提高二十倍，越过拐点了吗？ · arithmetic_intensity_gelu</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=288" title="查看斯坦福 recording 原件第 288 号事件（新标签页）">Trace 288 · L497</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）" aria-label="从 49:00 打开原片（新标签页，原站可能有声音）"><time>49:00</time></a> · 复杂的逐元素函数</span></div></header>
<div>
<h4 id="gelu-title">强度提高二十倍，越过拐点了吗？</h4>
<p>这里 n 换成了 1,024。比较的是每个元素的开销，不要拿两次不同大小的总用时比。第 492 行注释举了 tanh 近似，调用没有显式选择它；20 是手算估值，不是实测指令数。</p>
</div>
</div>
</div>
</section>

**Liang**　来判断一下，这回是内存受限还是计算受限？

**同学 · 49:09**　还是内存。

**Liang**　没错，因为 5 比 295 小得多。你可能一看 GELU 这么复杂，肯定比 ReLU 贵很多。可按我们现在这样分别拿出来算，瓶颈根本不在那一长串算术上。要搬同样多的数据，照这个模型算出来的时间会一样。

> **编者限定**　上面比较同样多元素、相同读写边界、完全重叠时的估计。不同实现是否融合、特殊函数的吞吐、缓存和启动代价都能改变结果；不能据此断言两个真实调用耗时相等。PyTorch 的 GELU 默认模式与近似模式见[资料页的算子说明](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=amp-route)。

### 49:46–50:33　点积只有一个输出，怎么也这么低？

换成线性运算。两条向量 x、w，长度都是 n，取点积。这回输入有两份，读第一条 2n 字节，第二条再来 2n，最后只写出一个标量，两个字节。做了 n 次乘法、n 减一次加法，一共 2n 减一次。那强度呢？这回才差不多是二分之一。还是挺差，还是内存受限。

<section class="lecture-slide rag-ppt" id="dot" aria-labelledby="dot-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dot-trace" title="Trace 303 · 输出从一排变成一个，输入仍要读两排"><img src="assets/trace/cs336-02-s303.webp" width="1600" height="569" alt="n 等于 1024，点积做 2047 次算术，搬 4098 字节，强度约 0.4995。" /></figure>
<span>输出从一排变成一个，输入仍要读两排 · arithmetic_intensity_dot_product</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=303" title="查看斯坦福 recording 原件第 303 号事件（新标签页）">Trace 303 · L516</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a> · 点积的一个输出</span></div></header>
<div>
<h4 id="dot-title">输出从一排变成一个，输入仍要读两排</h4>
<p>一个标量占 2 字节，所以分母末尾是加 2，不是再加 2n。把分子 2n − 1 和分母 4n + 2 各自的末项留下，能复算变量框里的小数。</p>
</div>
</div>
</div>
</section>

### 50:33–51:22　添上一整张权重表，能让机器忙起来吗？

现在 x 是向量，w 是 n 行 n 列。先别算，觉得矩阵乘向量会变成计算受限的举手？觉得还是内存的呢？好，算一下。

读 x 要 $2n$ 字节，读权重要 $2n^2$ 字节，也就是每格两字节、共 n 平方个格子，写 y 又要 $2n$ 字节。算术相当于做 n 个刚才的点积。结果看一眼，强度只高了这么一点点。还在内存受限的范围。

<section class="lecture-slide rag-ppt" id="matvec" aria-labelledby="matvec-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="matvec-trace" title="Trace 316 · 输入向量能反复用，矩阵里的每一格呢？"><img src="assets/trace/cs336-02-s316.webp" width="1600" height="569" alt="长度 1024 的一行乘 1024 阶方阵，读写共 2n² 加 4n 字节，强度约 0.9976。" /></figure>
<span>输入向量能反复用，矩阵里的每一格呢？ · arithmetic_intensity_matrix_vector_product</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=316" title="查看斯坦福 recording 原件第 316 号事件（新标签页）">Trace 316 · L532</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3070" title="从 51:10 打开原片（新标签页，原站可能有声音）" aria-label="从 51:10 打开原片（新标签页，原站可能有声音）"><time>51:10</time></a> · 向量与一张方阵</span></div></header>
<div>
<h4 id="matvec-title">输入向量能反复用，矩阵里的每一格呢？</h4>
<p>每个输出都能用到同一条 x，但各自要读 w 的不同列。工作量增加到 n 个点积，最大的搬运项也跟着长成 n² 这一档。算术强度仍然不到 1。</p>
</div>
</div>
</div>
</section>

### 51:22–52:53　终于过了三百：矩阵乘矩阵

这回有意思。两张矩阵相乘，一般可以是一张 n 行 m 列，另一张 m 行 n 列。这里两边先用一样大的方阵。读入第一张是 $2n^2$ 字节，读第二张又是 $2n^2$，写回结果再来一份。运算量呢？要做 $n^2$ 个点积。

<section class="lecture-slide rag-ppt" id="square" aria-labelledby="square-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="square-trace" title="Trace 329 · 读两张，写一张，做一整张表的点积"><img src="assets/trace/cs336-02-s329.webp" width="1600" height="681" alt="两张 1024 阶方阵相乘，记录强度约 341.17，硬件比值约 295.37。" /></figure>
<span>读两张，写一张，做一整张表的点积 · arithmetic_intensity_matmul</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=329" title="查看斯坦福 recording 原件第 329 号事件（新标签页）">Trace 329 · L547</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）" aria-label="从 52:00 打开原片（新标签页，原站可能有声音）"><time>52:00</time></a> · 方阵结果越过三百</span></div></header>
<div>
<h4 id="square-title">读两张，写一张，做一整张表的点积</h4>
<p>51:27 先口述一般矩形，实际例子两边都用 n。把 n² 个长度 n 的点积除以 6n² 字节，约掉 n² 得 (2n − 1)/6。代入 1,024 正好超过这条硬件界线。</p>
</div>
</div>
</div>
</section>

多少了？三百！好，三百四十上下。一般地大约是 n 除以三。直觉也对：送过去的东西按平方增长，能做的工作却按立方增长。两者一除，还剩一个跟 n 一起长的因子。把矩阵做大，情况就不同了。

听到有人要把 batch 做大、要大矩阵，就是这个道理。在等内存的那一边，光削掉一点算术，未必能更快。越过这个点，才有机会把 GPU 的计算能力用起来。终于碰到一个在这个估计里受计算限制的例子。

### 52:53–54:49　回答前面两个问题：Transformer 呢？MFU 呢？

刚才同学问 Transformer 的强度。作业和下节课里都会看见，它很大一部分就是大矩阵相乘，中间穿插一些别的操作。从算术强度看是个好消息，这样设计也有让大量计算落到这类操作上的考虑。

预告一下推理课。一次只往外写一个 token 的时候，这一步手里更像只有一个向量，要跟矩阵相乘。刚才看过，那容易卡在内存上。训练时一整段序列已经有了，可以放在一起处理。两者用的模型可能一样，硬件看到的形状却变了。

<section class="lecture-slide rag-ppt" id="decode" aria-labelledby="decode-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="decode-trace" title="Trace 335 · 先找有没有许多行可以共用这一张权重表"><img src="assets/trace/cs336-02-s335.webp" width="1600" height="681" alt="方阵这一块有计算与硬件两个强度值，讲义随后把大矩阵训练与逐步推理相对照。" /></figure>
<span>先找有没有许多行可以共用这一张权重表 · arithmetic_intensity_matmul</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=335" title="查看斯坦福 recording 原件第 335 号事件（新标签页）">Trace 335 · L555</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3210" title="从 53:30 打开原片（新标签页，原站可能有声音）" aria-label="从 53:30 打开原片（新标签页，原站可能有声音）"><time>53:30</time></a> · 训练和逐个生成的对比</span></div></header>
<div>
<h4 id="decode-title">先找有没有许多行可以共用这一张权重表</h4>
<p>绿色栏仍是上一个方阵的记录，不是推理跑分。低批量逐 token 解码接近前面的向量例子；批量增大、一次处理整段提示时，就不能把“推理”一概判成同一个瓶颈。</p>
</div>
</div>
</div>
</section>

另外，精度也会改变强度的比较。再回到 MFU，刚才说的是承诺值……说反了，是实际值除以承诺值。你如果在等内存，实际的吞吐当然上不去。那个高峰值说的是能一直做计算的情形，不是连等数据的时间都能消失。

> **54:03、54:21–54:28**　前一句字幕写 fp16，五个强度示例的 recording 均指定 bf16。两者每个数都占两字节，不能因此说它们的数值范围相同。后一句讲者自己纠正了 MFU 的相除方向。

### 54:49–55:50　问答：既然经常在等，为什么不把硬件配得更平衡？

**同学 · 54:54（开头缺词）**　听起来这些模型不少地方都在等内存。能用到五成算力，有时七八成就已经很不错了。跟带宽比起来，计算单元是不是做得太大了？为什么把它做得这么大，又让它空等？

**Liang**　问题是，能不能设计一种配比更合适的加速器，对吧？等到讲 GPU、看清内部怎么工作，也许可以再讨论为什么会这样。要是你已经知道答案，应该去告诉 Jensen，说不定你就能设计出更好的硬件。

### 55:50–57:04　怎样沿着屋顶线读出两种限制？

把性能和算术强度的关系画出来。横轴是强度，挑一个横坐标，差不多就是挑定一种算法。图上有几条折线，把它们想成不同的加速器，比如 H100、B200。纵轴才是实际能做到的每秒浮点运算数。

<section class="lecture-slide rag-ppt" id="roof" aria-labelledby="roof-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="roof-trace" title="Trace 341 · 看同一条竖线，哪种硬件能再往上走？"><img src="assets/trace/cs336-02-s341.webp" width="1600" height="1293" alt="Roofline 原图以对数坐标比较两种带宽的上界，左侧斜升，右侧在相同的峰值处变平。" /></figure>
<span>看同一条竖线，哪种硬件能再往上走？ · roofline_plots</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=341" title="查看斯坦福 recording 原件第 341 号事件（新标签页）">Trace 341 · L562</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3370" title="从 56:10 打开原片（新标签页，原站可能有声音）" aria-label="从 56:10 打开原片（新标签页，原站可能有声音）"><time>56:10</time></a> · 两条折线与平台</span></div></header>
<div>
<h4 id="roof-title">看同一条竖线，哪种硬件能再往上走？</h4>
<p>这幅示例图具体固定了算力峰值，只改变带宽。左侧 Algo 1 的竖线碰到两条不同高度的斜线；绿色区的 Algo 2 已碰到共同平台。中间黄区更微妙，同一个算法换条线，瓶颈就能换边。原图没有把两条线标成两款实卡。</p>
</div>
</div>
</div>
</section>

像 ReLU、点积这么低的强度，都在左边，给计算单元送不够活，离峰值就远。往右走，强度提高，能达到的速度跟着升。直到一个转折点，算力终于成了限制。再往右，也不能冲破峰值那块屋顶。

## 从一次乘法到一步训练，为什么多出两趟？

### 57:04–59:10　线性变换做完，还隔着一道 ReLU

回到训练。刚才主要看的是单个张量操作，尤其是矩阵乘法：占多少存储，做多少计算，两者怎么互相影响。真正训练的时候还要加上什么？先定一个反复用的网络。这里名字说是线性网络，**不对，应该就叫深网络**。

<section class="lecture-slide rag-ppt" id="network" aria-labelledby="network-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="network-trace" title="Trace 350 · 在两块紫色矩阵之间找两根绿条"><img src="assets/trace/cs336-02-s350.webp" width="1600" height="438" alt="图中三张 D × D 的紫色权重表之间，各有线性输出、ReLU 和激活，输入与输出都是 B × D。" /></figure>
<span>在两块紫色矩阵之间找两根绿条 · deep_linear_network</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=350" title="查看斯坦福 recording 原件第 350 号事件（新标签页）">Trace 350 · L571</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3460" title="从 57:40 打开原片（新标签页，原站可能有声音）" aria-label="从 57:40 打开原片（新标签页，原站可能有声音）"><time>57:40</time></a> · 三层网络示意</span></div></header>
<div>
<h4 id="network-title">在两块紫色矩阵之间找两根绿条</h4>
<p>沿水平方向走，乘完矩阵后先有一根绿色的激活前值，再经过 ReLU 得到下一根。57:41–57:45 讲者已纠正旧函数名。约 60:20、73:50、75:10 再见这张图时，分别在讨论梯度和保存哪些值。</p>
</div>
</div>
</div>
</section>

输入 B 行 D 列，过一层，先乘一张 D 行 D 列的权重表，得到激活前的数。每个数再经过一次 ReLU，才有第一层的激活。下面一层接着来，反复这样做，最后输出和输入一样大。

看一下 PyTorch 里的样子。网络由一组块组成，每块有一个权重向量……抱歉，是一张权重**矩阵**。每层 D 的平方个参数，L 层就是 L 乘 D 的平方。一批数据送进来，按顺序过这些块，每个都做线性变换、逐个做 ReLU，就这么简单。

<section class="lecture-slide rag-ppt" id="weights" aria-labelledby="weights-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="weights-trace" title="Trace 369 · 输入四行，为什么 192 里没有乘四？"><img src="assets/trace/cs336-02-s369.webp" width="1600" height="819" alt="D 为 8，L 为 3，参数数目是 192，随后使用的 batch 为 4，每块用一张独立矩阵。" /></figure>
<span>输入四行，为什么 192 里没有乘四？ · deep_linear_network</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=369" title="查看斯坦福 recording 原件第 369 号事件（新标签页）">Trace 369 · L579</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3520" title="从 58:40 打开原片（新标签页，原站可能有声音）" aria-label="从 58:40 打开原片（新标签页，原站可能有声音）"><time>58:40</time></a> · 参数数目框</span></div></header>
<div>
<h4 id="weights-title">输入四行，为什么 192 里没有乘四？</h4>
<p>每层有 8 × 8 个可学数，三张一共 192。每一行输入都读同一张权重表，所以四行会改变计算次数，不会再造四套参数。约 59:00 的预览可见块内先乘再做 ReLU。</p>
</div>
</div>
</div>
</section>

### 59:10–60:16　损失是半个平方，倒回来会留下什么？

再缩小一点，先看最简单的线性回归。x 这条向量是 1、2、3，权重 w 取三个 1。做点积，再看预测和目标 5 的差，算个平方损失。调用反向传播以后，计算图里面有些变量的梯度栏会被填上，有些没有。看 w，它的梯度就是 1、2、3。这些是 PyTorch 的基本操作。我要问的其实是：刚才按下 `backward`，背后做了多少事？

<section class="lecture-slide rag-ppt" id="scalar" aria-labelledby="scalar-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scalar-trace" title="Trace 406 · 为什么 w 的梯度刚好等于输入？"><img src="assets/trace/cs336-02-s406.webp" width="1600" height="767" alt="输入点积为六，损失是预测减五再平方的一半，只有 w.grad 记录了三个值 1、2、3。" /></figure>
<span>为什么 w 的梯度刚好等于输入？ · gradients_basics</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=406" title="查看斯坦福 recording 原件第 406 号事件（新标签页）">Trace 406 · L368</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）" aria-label="从 60:00 打开原片（新标签页，原站可能有声音）"><time>60:00</time></a> · 权重梯度框</span></div></header>
<div>
<h4 id="scalar-title">为什么 w 的梯度刚好等于输入？</h4>
<p>这次预测比目标大 1。平方前的二分之一抵消求导带来的 2，所以每个权重收到“差 1 乘对应输入”。x 没请求梯度；预测和损失是中间结果，没有默认把经过它们的梯度留下。三处空白的理由不完全一样。</p>
</div>
</div>
</div>
</section>

### 60:16–62:08　把第二层单独抽出来

先把模型简化成两层。输入 x 是 B 行 D 列，乘第一张权重表得到 h₁，**暂时略掉 ReLU**，再乘同样大小的第二张表，得到 h₂。这里我特意用 `einsum`，一会儿就知道为什么。

第一步，x 上有 `batch` 和 `in`，w₁ 上有 `in` 和 `out`，就得到 `batch` 和 `out`。h₁ 再和 w₂ 做一遍，还是矩阵乘法。为了拿到一个数，随手定义一个损失。现在先让框架把 h₁、h₂ 的梯度都留着，调试的时候拿来对照。接着对损失反传。

<section class="lecture-slide rag-ppt" id="retain" aria-labelledby="retain-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="retain-trace" title="Trace 423 · 先让两根中间信号留下自己的梯度"><img src="assets/trace/cs336-02-s423.webp" width="1600" height="633" alt="两次矩阵乘法相接，先取 h₂ 的整体平均再平方，反传前分别对 h₁、h₂ 调用 retain_grad。" /></figure>
<span>先让两根中间信号留下自己的梯度 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=423" title="查看斯坦福 recording 原件第 423 号事件（新标签页）">Trace 423 · L392</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a> · 保留中间梯度</span></div></header>
<div>
<h4 id="retain-title">先让两根中间信号留下自己的梯度</h4>
<p>60:20 重现的是前面那张网络图，但这里使用的是两层简化式。第 387 行算的是“平均之后的平方”，不等于“各自平方再平均”。留梯度是为了稍后逐项比对，并不是每次训练都必须做。</p>
</div>
</div>
</div>
</section>

现在把镜头拉近，只看第二层。输入 h₁ 右乘 w₂ 得到 h₂，没有别的了。前向的工作量呢？三个维度乘起来，bf16 有两字节……**抱歉，这跟字节没关系。乘二，是因为一次加法、一次乘法。**

<section class="lecture-slide rag-ppt" id="two" aria-labelledby="two-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-trace" title="Trace 427 · 这个 2 不是两个字节"><img src="assets/trace/cs336-02-s427.webp" width="1600" height="369" alt="前向工作量是 2 × B × D × D，记录为 134,217,728；上一行提到了 bf16。" /></figure>
<span>这个 2 不是两个字节 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=427" title="查看斯坦福 recording 原件第 427 号事件（新标签页）">Trace 427 · L398</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）" aria-label="从 62:00 打开原片（新标签页，原站可能有声音）"><time>62:00</time></a> · 前向次数框</span></div></header>
<div>
<h4 id="two-title">这个 2 不是两个字节</h4>
<p>61:56–62:08 当场更正。B = 1,024，D = 256。右边的值是按乘加约定记的操作数。即使把一项改存四字节，也不需要把这串乘法里的 2 改成 4。</p>
</div>
</div>
</div>
</section>

### 62:08–64:40　同一个上游梯度，为什么要分别乘两张不同的表？

想想链式法则。反向传播有两样东西要给出来：一份传回输入，告诉前面那一层损失会怎么变；另一份给参数自己，告诉你这层的权重该往哪儿改。

先要 h₁ 的梯度。现在已知损失对 h₂ 的梯度，也就是 `h2.grad`。它的两个下标是 `batch`、`out`。再拿 w₂，两个下标是 `in`、`out`。我要的是损失对 h₁ 的梯度，所以得留 `batch` 和 `in`。该加掉的就是 `out`。

<section class="lecture-slide rag-ppt" id="back-input" aria-labelledby="back-input-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="back-input-trace" title="Trace 433 · 误差往前走时，留下样本和输入坐标"><img src="assets/trace/cs336-02-s433.webp" width="1600" height="383" alt="上游梯度与第二张权重按输出轴相乘求和，手算结果与 h1.grad 对照。" /></figure>
<span>误差往前走时，留下样本和输入坐标 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=433" title="查看斯坦福 recording 原件第 433 号事件（新标签页）">Trace 433 · L407</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3800" title="从 63:20 打开原片（新标签页，原站可能有声音）" aria-label="从 63:20 打开原片（新标签页，原站可能有声音）"><time>63:20</time></a> · 按输出轴收拢</span></div></header>
<div>
<h4 id="back-input-title">误差往前走时，留下样本和输入坐标</h4>
<p>固定一个样本、一个输入坐标。这个坐标会影响多个输出，沿 out 把这些贡献加齐，才轮到上一层。第 407 行用 allclose 和自动求导核对；图里没有一份另行实测的速度。</p>
</div>
</div>
</div>
</section>

我以前看微积分里的矩阵式，总得想到底要转置哪一张、先后怎么排。用 `einsum` 就好想多了。先想一个标量，肯定是后面传来的梯度乘 w₂；剩下只问该怎样取下标。看名字和形状，答案就出来了。我们刚才让 `backward` 算出了 `h1.grad`，现在自己列一遍，检查，确实对得上。

另一份呢？要对 w₂ 求导，后面传回来的消息没变，改成乘 h₁。你想对乘法的一边求导，就拿上游梯度去乘**另一边**。把维度写开，这一次消失的是 batch。每个样本都对同一张表有贡献，得把它们加在一起。

<section class="lecture-slide rag-ppt" id="back-weight" aria-labelledby="back-weight-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="back-weight-trace" title="Trace 435 · 权重不属于某一行，要收齐所有行的贡献"><img src="assets/trace/cs336-02-s435.webp" width="1600" height="333" alt="两个 einsum 的输出分别是 batch 与 in、in 与 out，第二式对 batch 求和，并与 w2.grad 比较。" /></figure>
<span>权重不属于某一行，要收齐所有行的贡献 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=435" title="查看斯坦福 recording 原件第 435 号事件（新标签页）">Trace 435 · L410</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3870" title="从 64:30 打开原片（新标签页，原站可能有声音）" aria-label="从 64:30 打开原片（新标签页，原站可能有声音）"><time>64:30</time></a> · 改按批次轴收拢</span></div></header>
<div>
<h4 id="back-weight-title">权重不属于某一行，要收齐所有行的贡献</h4>
<p>把两个箭头右边并排看。上式保留 batch，得到和 h₁ 一样大的表。下式把 batch 消去，得到和 w₂ 一样大的表。注意下面用的是这一层原来的输入，不是它的输入梯度。</p>
</div>
</div>
</div>
</section>

> **字幕辨析**　60:25 的 “BID”、60:55 的 “buy”、62:54 的 “Alt”、63:14 的 “batch n” 按上述两次乘法的实际形状整理，不另造维度名。

### 64:40–66:47　开场那个 6，终于能拆开了

好处是，一旦把这两条都写出来，我们就会数它们的工作量了。无论你把哪条轴看作要分开做的批次，仍然是把三个下标所有组合过一遍，再汇总到相应的地方。**加到哪里不同，按乘加主项算的工作量却一样。** 所以这里反向恰好是前向的两倍，因为我要两份梯度，一份给权重，一份给输入。我停一下，有问题吗？

<section class="lecture-slide rag-ppt" id="twice" aria-labelledby="twice-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="twice-trace" title="Trace 436 · 两支各约一趟，合成 268,435,456 次"><img src="assets/trace/cs336-02-s436.webp" width="1600" height="731" alt="前向估计为 134,217,728 次，反向两支各按相同约定计，记录合计 268,435,456 次。" /></figure>
<span>两支各约一趟，合成 268,435,456 次 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=436" title="查看斯坦福 recording 原件第 436 号事件（新标签页）">Trace 436 · L412</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3910" title="从 65:10 打开原片（新标签页，原站可能有声音）" aria-label="从 65:10 打开原片（新标签页，原站可能有声音）"><time>65:10</time></a> · 两支反向的总量</span></div></header>
<div>
<h4 id="twice-title">两支各约一趟，合成 268,435,456 次</h4>
<p>两倍针对这个同时需要输入和权重梯度的第二层，且按乘加主项计。若第一层输入不需要梯度，就会少一支。65:31.940–65:39.580 是本讲最长的字幕空隙，没有据此补写回答。</p>
</div>
</div>
</div>
</section>

刚才只算了 w₂ 这一层，对网络其余参数也照这样算。合在一起，前向是两倍的数据点数乘参数数目，反向是四倍，两者一加就是六倍。常看到的 $6ND$ 就这么来，没什么神秘的。这里的 D 是那种写法里的数据量，别跟刚才的特征宽度弄混。

<section class="lecture-slide rag-ppt" id="train-six" aria-labelledby="train-six-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="train-six-trace" title="Trace 443 · 先确认数的是一步，还是从头到尾"><img src="assets/trace/cs336-02-s443.webp" width="1600" height="583" alt="讲义合并 2、4 两项为 6，随后说明对短上下文的 Transformer 是近似。" /></figure>
<span>先确认数的是一步，还是从头到尾 · gradients_flops</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=443" title="查看斯坦福 recording 原件第 443 号事件（新标签页）">Trace 443 · L422</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=3970" title="从 66:10 打开原片（新标签页，原站可能有声音）" aria-label="从 66:10 打开原片（新标签页，原站可能有声音）"><time>66:10</time></a> · 所有层的主项</span></div></header>
<div>
<h4 id="train-six-title">先确认数的是一步，还是从头到尾</h4>
<p>每一步，数据点数取这一步用的行数；累计整次训练，才取处理过的词元数。长上下文还会增加位置两两交互的工作，不能只靠参数个数推完。</p>
</div>
</div>
</div>
</section>

推导用的是这种深层感知机。用来估 Transformer 也相当不错，条件是上下文别太长。拉得很长，就会多出一笔随上下文长度平方增长的计算，刚才这张账里可没有它。

## 参数更新一次以后，什么东西得留下来？

### 66:47–69:20　用早于 Adam 的方法，看优化器为什么要有记忆

有了梯度，训练还差哪一步？优化。再拿回刚才那种深网络。为了不把第一次作业要做的东西直接给大家，我换一个优化器，叫 AdaGrad。它是 2011 年的，比 Adam 早。可以把它看成从普通随机梯度下降走向 Adam 的中间一步。

动量关心梯度本身的历史，AdaGrad 用到梯度平方。把两类信息结合起来，就能理解 Adam 为什么要维护两样东西。今天没时间仔细讲各种优化器的性质，我们关心怎么用、要留下什么。

<section class="lecture-slide rag-ppt" id="optim" aria-labelledby="optim-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="optim-trace" title="Trace 458 · “记住方向”和“记住幅度”是两笔状态"><img src="assets/trace/cs336-02-s458.webp" width="1600" height="583" alt="示例改成两行、宽四、三层，旁边列出动量、AdaGrad、RMSProp、Adam 的联系。" /></figure>
<span>“记住方向”和“记住幅度”是两笔状态 · optimizer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=458" title="查看斯坦福 recording 原件第 458 号事件（新标签页）">Trace 458 · L624</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a> · 几种优化器的联系</span></div></header>
<div>
<h4 id="optim-title">“记住方向”和“记住幅度”是两笔状态</h4>
<p>这次 B = 2、D = 4、L = 3，不再是刚才数出 192 个参数的那一组。动量跟踪梯度的一阶信息，RMSProp 对平方做指数平均，Adam 还保留一阶信息。这是便于比较的关系，不是完整更新公式。</p>
</div>
</div>
</div>
</section>

创建优化器，把梯度算出来，接着调用更新。自己实现优化器时，你会按参数组、组里的参数往下看。比如有这样几张权重表，优化器运行中得有一块属于各参数的存储，叫优化器状态。

<section class="lecture-slide rag-ppt" id="history" aria-labelledby="history-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="history-trace" title="Trace 477 · 先从旧状态取数，再把新平方加进去"><img src="assets/trace/cs336-02-s477.webp" width="1600" height="833" alt="更新过程先取当前梯度和该参数以往的平方和，累加这一轮的平方，写回后再调整参数。" /></figure>
<span>先从旧状态取数，再把新平方加进去 · step</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=477" title="查看斯坦福 recording 原件第 477 号事件（新标签页）">Trace 477 · L693</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4120" title="从 68:40 打开原片（新标签页，原站可能有声音）" aria-label="从 68:40 打开原片（新标签页，原站可能有声音）"><time>68:40</time></a> · 写回平方和</span></div></header>
<div>
<h4 id="history-title">先从旧状态取数，再把新平方加进去</h4>
<p>不存在旧记录时从零起步。历史量在这里叫 g2，按参数分开，保留到下一次更新。第 696 行在开方前还加了很小的正数。这里读的是课堂里的教学写法，不是建议用 .data 修改训练图。</p>
</div>
</div>
</div>
</section>

AdaGrad 具体存的是每个位置到现在为止的梯度平方和。从状态里把它取出来，用本轮梯度更新，再存回去。先把 g2 更新好，随后才动参数。更新时，梯度要除以梯度平方平均……更准确地说，是**平方和**的平方根。

> **编者对照**　[事件 465–467](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=465)把整个模型输出先取成一个标量，再和两个目标做均方误差，会发生广播，不是分别预测两个样本。[事件 498](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=498)能看到按三张权重表分开的 `g2`。清掉本轮梯度，不会把这些历史也清掉。讲述口头简称 Adam，具体作业接口仍看当季要求。

我想把训练循环跳过去……等一下。好像顺手把不该跳的也跳了。回来。刚才看了优化器状态，现在得看它用了多少内存。

### 69:20–71:43　算错一遍，才看得清哪一个数已经带了单位

每层 D 平方个参数，一共 L 层。按十六位存，每个要两个字节。激活呢？每层每个样本都有宽度 D 的一排数，所以按 bf16，就是 2 乘 B 乘 D 乘 L。梯度相当于给全部参数另配一份，也是 bf16。然后是优化器状态……

**Liang · 70:08–70:24**　这儿得改，抱歉，这是笔误。这里该用的是**参数的个数，不是参数占的内存**。这两处都是。梯度用参数个数乘二，下面这一项是四乘参数个数。

<section class="lecture-slide rag-ppt" id="byte-error" aria-labelledby="byte-error-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="byte-error-trace" title="Trace 504 · 看到 96 时，先问是 96 个，还是 96 字节"><img src="assets/trace/cs336-02-s504.webp" width="1600" height="967" alt="记录里参数 96、激活 48、梯度 192、状态 384，总和 720。后两项沿用已经换成字节的参数大小。" /></figure>
<span>看到 96 时，先问是 96 个，还是 96 字节 · optimizer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=504" title="查看斯坦福 recording 原件第 504 号事件（新标签页）">Trace 504 · L656</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4210" title="从 70:10 打开原片（新标签页，原站可能有声音）" aria-label="从 70:10 打开原片（新标签页，原站可能有声音）"><time>70:10</time></a> · 仍在使用字节数的两行</span></div></header>
<div>
<h4 id="byte-error-title">看到 96 时，先问是 96 个，还是 96 字节</h4>
<p>原件留有错误，绿色栏故意照录。参数只有 4 × 4 × 3 = 48 个。按当堂修正，参数 96、激活 48、梯度 96、AdaGrad 状态 192，共 <strong>432 字节</strong>，不是 720。若把单一状态换成两份 fp32 状态，合计 624 字节。都是指定精度的纸面账，不是这段代码的显存实测。</p>
</div>
</div>
</div>
</section>

为什么给那一项四个字节？优化器状态习惯上用 fp32，是为了稳定。也有人用 bf16 试过。要平方，要跨好多步累积和平均，精度不够就容易出问题。AdaGrad 这一份，每个参数四字节；Adam 既留一阶又留二阶，光状态就要八字节。可见相当一部分内存花在这里。

再记住内存的两个作用。一方面得在 HBM 里给它找地方，另一方面，要用时还得送到计算单元。通常在这里的计算里，优化器状态并不是决定计算速度的主要瓶颈。可它占着这么多空间，就会让你没法把更大的模型塞进去。

### 71:43–72:10　每步的次数，别再和刚才的字节数混在一起

合起来，参数个数是 D 乘 D 乘 L，算量仍按刚才的数据点数和参数数目去估。Transformer 要麻烦一些，第一次作业会让你们更仔细地算这笔账。训练循环我跳过了，基本就是复习。

<section class="lecture-slide rag-ppt" id="step-cost" aria-labelledby="step-cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="step-cost-trace" title="Trace 510 · 把 48 个参数用在两行上"><img src="assets/trace/cs336-02-s510.webp" width="1600" height="469" alt="第 665 行按 6 乘批量乘参数数目估计，一步为 576 次，随后提示在作业中细算。" /></figure>
<span>把 48 个参数用在两行上 · optimizer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=510" title="查看斯坦福 recording 原件第 510 号事件（新标签页）">Trace 510 · L665</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4310" title="从 71:50 打开原片（新标签页，原站可能有声音）" aria-label="从 71:50 打开原片（新标签页，原站可能有声音）"><time>71:50</time></a> · 一步训练的表达式</span></div></header>
<div>
<h4 id="step-cost-title">把 48 个参数用在两行上</h4>
<p>71:49 的字幕把前面的系数记作 D；按第 665 行以及前后两次总结，应读作 6。2 × 48 × 6 = 576 次是这里的主项估算。第 664 行先用 D²L 得到 48，这个数并没有乘字节宽度。</p>
</div>
</div>
</div>
</section>

> **跳过的部分**　约 69:10 先回到调用列表，69:20 又回到优化器。72:04–72:10 明确跳过训练循环。recording 仍有事件 517–942（包括进入和返回），不表示老师按这四百多个事件逐行讲过。

## 不换模型，怎样少留一些中间结果？

### 72:10–73:20　第一种：让小批次轮流来，梯度先别清

下课前想很快提两个办法。刚才已经看到内存既影响能训练多大的模型，有时也影响快慢。第一个办法叫梯度累积。通常希望 batch 足够大，让训练稳定些，直到某个临界大小，Tatsu 后面会讲。可是要保存的激活跟 batch 一起长，迟早可能放不下。

那就拆成一个个微批。算出一份梯度，留下，别清零；再算下一份，接着往上加。等到凑够大批量除以微批量这么多次，才更新一次参数，然后清掉梯度。

<section class="lecture-slide rag-ppt" id="accumulate" aria-labelledby="accumulate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="accumulate-trace" title="Trace 956 · 一次过 1,024 行，改成四次各过 256 行"><img src="assets/trace/cs336-02-s956.webp" width="1600" height="781" alt="十六层宽一千零二十四，激活计数从 16,777,216 个元素降为 4,194,304 个。" /></figure>
<span>一次过 1,024 行，改成四次各过 256 行 · gradient_accumulation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=956" title="查看斯坦福 recording 原件第 956 号事件（新标签页）">Trace 956 · L746</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4390" title="从 73:10 打开原片（新标签页，原站可能有声音）" aria-label="从 73:10 打开原片（新标签页，原站可能有声音）"><time>73:10</time></a> · 累积后再更新</span></div></header>
<div>
<h4 id="accumulate-title">一次过 1,024 行，改成四次各过 256 行</h4>
<p>第 740、746 行虽然把变量叫 memory，式子还没乘每项字节。按 bf16，这一项由 32 MiB 变成 8 MiB。抽样画面写到更新和清零的规则，数值来自固定事件，不是从预览像素读出。</p>
</div>
</div>
</div>
</section>

代码上是个挺简单的变化。讲者在这里用了一句“省计算”，随即转到下一个办法。

> **编者辨析 · 73:12–73:19**　直接减少的是同时活着的激活，不是让四份输入少算了三份。每份先求均值时，还要按该份有效样本或词元数加权。[笔记里用一份一行、另一份三行试算](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=micro-split)。

### 73:20–75:33　第二种：前向少存，反向回去再做一遍

通常训练时要为反向保留各层的激活。有意思的是，推理时不用求梯度。就眼前这条一层接一层的网络来说，手里留着当前这一层的值，就能往下算。训练时按每层一份、每个数两字节，就是 B 乘 D 乘 2 再乘 L。能不能减掉一些？

<section class="lecture-slide rag-ppt" id="remat" aria-labelledby="remat-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="remat-trace" title="Trace 968 · 这次是 64 行，而且式子已经乘了 2"><img src="assets/trace/cs336-02-s968.webp" width="1600" height="631" alt="批量 64、宽 1024、层数 16，按每层一份 bf16 算出 2,097,152 字节；测量函数另返回零。" /></figure>
<span>这次是 64 行，而且式子已经乘了 2 · activation_checkpointing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=968" title="查看斯坦福 recording 原件第 968 号事件（新标签页）">Trace 968 · L760</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4430" title="从 73:50 打开原片（新标签页，原站可能有声音）" aria-label="从 73:50 打开原片（新标签页，原站可能有声音）"><time>73:50</time></a> · 重回三层示意下方</span></div></header>
<div>
<h4 id="remat-title">这次是 64 行，而且式子已经乘了 2</h4>
<p>看回<a href="#/c/stanford-cs336-2026/lec/lec02?v=draft&amp;section=network">三层图</a>的绿色中间量。2 MiB 是用简化模型乘出来的。事件 970 的 0 是设备条件导致的返回值，不说明网络没有占用内存。</p>
</div>
</div>
</div>
</section>

这就是激活检查点，也有人叫梯度检查点或者重新物化。前向只留部分层的结果。反向走到某一处，缺东西怎么办？找前面最近一次留下来的结果，从那里把缺的部分再算出来。这是系统里很通用的一种交换：不想多占空间，就愿意多做一点计算。

要把它放进同一个模型，其实很容易。等一下，我好像没看到刚才那一行……做法是，在原先调用一层的地方，用 `torch.utils.checkpoint` 里的函数包住它。仍然做这段计算，可不再让里面所有中间结果一直留到反向，只留下以后确实需要的东西。

<section class="lecture-slide rag-ppt" id="checkpoint" aria-labelledby="checkpoint-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="checkpoint-trace" title="Trace 978 · 两次都是零，不能拿来计算节省率"><img src="assets/trace/cs336-02-s978.webp" width="1600" height="881" alt="有检查点和没有检查点的两次 memory 记录都是零。下方是同一源码里包装层和无 CUDA 时提前返回的部分。" /></figure>
<span>两次都是零，不能拿来计算节省率 · activation_checkpointing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=978" title="查看斯坦福 recording 原件第 978 号事件（新标签页）">Trace 978 · L778</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4480" title="从 74:40 打开原片（新标签页，原站可能有声音）" aria-label="从 74:40 打开原片（新标签页，原站可能有声音）"><time>74:40</time></a> · 辅助函数的设备判断</span></div></header>
<div>
<h4 id="checkpoint-title">两次都是零，不能拿来计算节省率</h4>
<p>约 74:40 预览可见测量助手，74:50 可见包装层的源码。第 802 行是源码上下文，没有该行的执行事件。第 807–808 行在无 CUDA 时连传入函数都不调用。即使换到 GPU，多元素输出直接无参 backward 也缺少上游梯度；不能把这两次返回当成有效基准。</p>
</div>
</div>
</div>
</section>

看原来这个深网络，假设 ReLU 之前和之后的两组数你都留着，每个块就用了两份空间。现在把一次线性变换加一次 ReLU 当成一块，前面的那组先不存。这样按这张图，几乎能省掉一半。比如反向走到第三块，要用 ReLU 前面的 g₃，可以拿第二块的输出 h₂ 重新做一次线性变换，g₃ 就又有了。

> **编者限定**　这里的“一半”针对 [三层图](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=network)里假定成对保存的绿色条，不是所有 PyTorch 实现都会为 ReLU 单独留两份，也不是整卡内存减半。真实算子可能从输出就能判断导数。可对照[哪些张量一直活到反向](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=save-life)。

### 75:33–76:16　如果连每一层的出口也不留呢？

还能再走一步。一个极端，每一层都存。另一个极端，一层也不存。后者在存储上很节省，但为了求每一层的梯度都要从头再跑一趟，计算量就跑到层数的平方去了。

折中点呢？比如每隔根号 L 层留一次。讲者在这里把激活存储和重算开销都说成根号 L，认为这样就平衡了。

<section class="lecture-slide rag-ppt" id="spacing" aria-labelledby="spacing-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="spacing-trace" title="Trace 983 · 根号 L 数的是一段，还是整次反向？"><img src="assets/trace/cs336-02-s983.webp" width="1600" height="633" alt="九层示意中隔三层保存 h3、h6、h9；底下比较每层保存、全部从头和间隔保存三种选择。" /></figure>
<span>根号 L 数的是一段，还是整次反向？ · activation_checkpointing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=983" title="查看斯坦福 recording 原件第 983 号事件（新标签页）">Trace 983 · L789</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a> · 九层分段示意</span></div></header>
<div>
<h4 id="spacing-title">根号 L 数的是一段，还是整次反向？</h4>
<p>最后一行保留录像里的说法。若分三段，每段完整重跑一次并暂存这段需要的值，一段最多重跑三层，全网是三段各三层，不是全网只多跑三层。具体框架还可能算齐所需值就停。</p>
</div>
</div>
</div>
</section>

> **编者辨析 · 75:57–76:15**　“根号 L”可以描述这种分段策略的边界数、单段长度和峰值存储量级。每段重建一次的**全网**额外层工作是线性量级。若每求一个梯度都从头重跑，又是另一种算法。[逐段看哪些结果重新出现、何时释放](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=segment-replay)。

### 76:16–77:21　最后再校正一次：一步到底数多少数据点？

回头看，做来做去都在操作张量：参数、梯度、激活、优化器状态、数据。希望大家愿意试试用 einops 的方式去想这些操作。六乘数据点数乘参数数目，训练的 FLOPs 公式现在不神秘了。要是说**一步**训练，那这里的数据点数应该写这一批的大小。

<section class="lecture-slide rag-ppt" id="summary" aria-labelledby="summary-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="summary-trace" title="Trace 988 · 先读 per training step"><img src="assets/trace/cs336-02-s988.webp" width="1600" height="683" alt="讲义收尾从张量、命名轴、每步 FLOPs 说到强度和两种减内存办法。" /></figure>
<span>先读 per training step · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&amp;step=988" title="查看斯坦福 recording 原件第 988 号事件（新标签页）">Trace 988 · L65</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=kuYAsz7zspQ&amp;t=4600" title="从 76:40 打开原片（新标签页，原站可能有声音）" aria-label="从 76:40 打开原片（新标签页，原站可能有声音）"><time>76:40</time></a> · 一步的公式</span></div></header>
<div>
<h4 id="summary-title">先读 per training step</h4>
<p>76:41–76:46 讲者补上了批量这个限定。这里所说“矩阵乘法受计算限制”，要连同 52 分钟处“大而且复用充分”的前提一起读；前面的矩阵乘向量已经给过反例。</p>
</div>
</div>
</div>
</section>

算术强度和屋顶线，能帮助判断是在等内存，还是计算本身占了上风。像刚才那些大矩阵乘，常见的是计算受限，许多别的操作则是在等数据。最后，梯度累积和激活检查点都能降低内存压力，留出空间把批量做大。今天到这儿。下周 Tatsu 来讲模型架构。

## 哪些位置没有字幕？

第一条字幕从 00:05.040 开始，最后一条到 77:20.780。片头约 00:00 的预览是 Stanford Engineering 标识，约 00:10 可见讲台；77:20 的抽样已是黑场。没有据此补写发言，也没有把字幕间隙认作静音。

<details><summary>片头、片尾和 37 段超过两秒的内部空隙（精确到毫秒）</summary>

| 字幕空隙 | 秒数 |
| --- | ---: |
| 00:00.000–00:05.040 | 5.040 |
| 02:56.790–02:59.390 | 2.600 |
| 03:50.730–03:54.230 | 3.500 |
| 07:38.390–07:41.640 | 3.250 |
| 10:22.200–10:26.840 | 4.640 |
| 10:50.620–10:54.800 | 4.180 |
| 11:59.520–12:02.840 | 3.320 |
| 17:17.760–17:20.610 | 2.850 |
| 17:40.230–17:43.850 | 3.620 |
| 20:40.480–20:43.400 | 2.920 |
| 22:45.700–22:49.670 | 3.970 |
| 23:58.490–24:03.170 | 4.680 |
| 26:24.800–26:30.220 | 5.420 |
| 26:53.120–26:57.080 | 3.960 |
| 27:17.040–27:19.740 | 2.700 |
| 30:01.610–30:04.370 | 2.760 |
| 30:07.010–30:09.665 | 2.655 |
| 36:07.770–36:11.958 | 4.188 |
| 36:36.330–36:39.030 | 2.700 |
| 37:02.760–37:07.500 | 4.740 |
| 39:22.590–39:26.226 | 3.636 |
| 39:38.150–39:41.862 | 3.712 |
| 40:22.590–40:27.330 | 4.740 |
| 45:31.650–45:34.390 | 2.740 |
| 45:42.110–45:44.870 | 2.760 |
| 45:50.490–45:53.310 | 2.820 |
| 49:03.720–49:09.522 | 5.802 |
| 49:42.760–49:46.220 | 3.460 |
| 50:29.110–50:33.060 | 3.950 |
| 51:14.030–51:16.870 | 2.840 |
| 54:05.920–54:08.860 | 2.940 |
| 54:45.020–54:47.880 | 2.860 |
| 57:01.530–57:04.450 | 2.920 |
| 58:14.360–58:17.260 | 2.900 |
| 61:06.330–61:09.050 | 2.720 |
| 64:35.220–64:40.324 | 5.104 |
| 65:31.940–65:39.580 | 7.640 |
| 66:43.950–66:47.490 | 3.540 |
| 77:20.780–77:25.000 | 4.220 |

</details>

<details><summary>八条带不可辨标记的字幕，原编号和起止时间</summary>

| 编号 | 时间 | 所在语境 |
| --- | --- | --- |
| 207 | 11:45.680–11:49.040 | bf16 的风险，缺一部分话 |
| 282 | 15:32.140–15:36.220 | 块缩放追问，最大值与精度的关系不清 |
| 295 | 16:08.100–16:15.480 | 一位表示的提问中段 |
| 296 | 16:15.480–16:16.300 | 上一提问的末尾 |
| 717 | 38:44.550–38:47.980 | 关于峰值口径的问题本身不可辨 |
| 724 | 39:10.370–39:15.550 | 50% MFU 的追问开头 |
| 894 | 48:07.400–48:08.300 | Transformer 强度提问末尾 |
| 1020 | 54:54.880–55:00.000 | 加速器与带宽配比问题开头 |

</details>

## 来源与使用说明

- **课堂**　Percy Liang，Stanford CS336 Spring 2026，[4 月 1 日第 2 讲](https://cs336.stanford.edu/)，*PyTorch (einops), resource accounting*。Stanford Online 于 2026-04-14 发布，编号 `kuYAsz7zspQ`，77:25。讲述时间按本片 en-US 非自动识别类别字幕 1–1,425 的起点分段，邻段共用边界，取近似整秒。平台分类不代表逐字校订。合并重复与口头停顿，保留能辨认的演示、问答、更正和疑点，不是逐字译本，未核音。
- **编程讲义**　只用课表的 [recording version](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording) 与[固定 JSON](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)。线上 JSON 与该快照的 SHA-256 相同。Trace 后是从 0 起算的 `steps` 下标；L 是内嵌 `lecture_02.py` 从 1 起算的行号。讲义共 881 行，992 个事件，不是 PDF。定位行、旁边选列的源码、带各自事件号的记录值和内嵌图件经重新排印；省略处以省略号隔开，长行折行，略去追踪器标记，张量只列首行或局部读数。含相邻或相关步骤，不代表它们同屏或同步执行。没用平行维护的同名新版源码重建课堂，也未执行课程训练程序。
- **图件**　原图按 recording 内的图像事件定位：7 为 [Marin / Delphi 的缩放图](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=7)，47、65、75 为三种浮点格式，91 为 [NVIDIA Transformer Engine 格式图](https://docs.nvidia.com/deeplearning/transformer-engine/user-guide/examples/fp8_primer.html)，108、244 是两种搬运示意，341 为 [JAX Scaling Book 的 roofline 图](https://jax-ml.github.io/scaling-book/roofline/)，350、411、962 使用同一张深网络图，只展示一次。原图与固定仓库所列对应 blob 一致，图下竖线内是编者译注；不把讲义链接当作指定阅读。
- **画面和许可**　“预览约”指 Stanford Online 本片的公开预览序列（320 × 180，标称间隔 10 秒）中能辨认该图、同题代码或变量区域的一处抽样，并非确切的操作或换页时间；小字、精确变量值以原件为准。未逐帧看视频。课程原图、源码及其他图表归各权利人。11:00 和 11:10 两张截图取自 Stanford Online 本讲原片。[自行复算](#/c/stanford-cs336-2026/lec/lec02?v=notes) · [核对框架接口](#/c/stanford-cs336-2026/lec/lec02?v=materials)
