---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 10: Inference · 4 月 29 日
video: Stanford Online · EfM546A79aM · 85:30
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 依 1,509 条英文字幕逐段整理，另列 31 处内部空隙及缺词。画面由官方十秒预览及原片截图定位，非精确切屏时刻；未核音。讲义为课后修订版。
---

# 推理：从生成一个词到同时服务一批人 · 课堂译述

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

## 同一台机器，谁觉得它快？

### 00:05–01:38　交出模型之后，还要付多少次钱？

> **片头**　00:00 的预览是 Stanford Engineering 片头。00:00.000–00:05.320 没有字幕。

好，开始吧。上次 Tatsu 讲了规模定律。今天先岔开一次，来讲推理。问题说起来再简单不过：手里有一个训好的模型，给你一段提示，能不能尽快给出一个尽可能准确的回答？

<section class="lecture-slide rag-ppt" id="inference" aria-labelledby="inference-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="inference-trace" title="Trace 2 · 把模型和这一次的输入分开看"><img src="assets/trace/cs336-10-s002.webp" width="1620" height="680" alt="讲义事件 2，main 第 18 行。把模型和这一次的输入分开看。左边两根箭头，一根是已经训练好的模型，另一根是这次提交的提示。右边只画了一份回答。要比较两种服务方式，先问每次有哪些输入可以沿用。" /></figure>
<span>把模型和这一次的输入分开看 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=2" title="打开斯坦福可单步讲义的第 2 号事件（从 0 数）">Trace 2 · L18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=20" title="从 00:20 打开原片（新标签页，原站可能有声音）" aria-label="从 00:20 打开原片（新标签页，原站可能有声音）"><time>00:20</time></a> · 模型和提示的两条输入</span></div></header>
<div>
<h4 id="inference-title">把模型和这一次的输入分开看</h4>
<p>左边两根箭头，一根是已经训练好的模型，另一根是这次提交的提示。右边只画了一份回答。要比较两种服务方式，先问每次有哪些输入可以沿用。</p>
</div>
</div>
</div>
</section>

这门课只给推理留了一讲，可它越来越重要。研究者或许能把模型表现画成图，放进论文就算交差；其他人训练好模型，要拿来真用。跟助手聊天，写代码时补全，运行智能体，成批处理数据，哪一个不需要推理？

甚至不必等到产品上线。做评测，特别是要让模型自己写出回答的评测，你得跑生成。做强化学习，每一轮要先让现在的模型试着走出很多条轨迹，给它们打分，然后才有根据去更新权重。推理就在训练里面。

<section class="lecture-slide rag-ppt" id="uses" aria-labelledby="uses-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="uses-trace" title="Trace 9 · 出现在训练里的那一次生成"><img src="assets/trace/cs336-10-s009.webp" width="1620" height="366" alt="讲义事件 9，landscape 第 67 行。出现在训练里的那一次生成。评测里的任务是看回答怎么样；强化学习还要拿打分去更新模型。两者都可能得先等模型把整段回答生成出来。" /></figure>
<span>出现在训练里的那一次生成 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=9" title="打开斯坦福可单步讲义的第 9 号事件（从 0 数）">Trace 9 · L67</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=90" title="从 01:30 打开原片（新标签页，原站可能有声音）" aria-label="从 01:30 打开原片（新标签页，原站可能有声音）"><time>01:30</time></a> · 用途列表</span></div></header>
<div>
<h4 id="uses-title">出现在训练里的那一次生成</h4>
<p>评测里的任务是看回答怎么样；强化学习还要拿打分去更新模型。两者都可能得先等模型把整段回答生成出来。</p>
</div>
</div>
</div>
</section>

> **读图**　小节时间定位讲述；图下“预览约”只说当次抽样能看见什么，不能用来推断换屏秒数。有 Trace 号的是讲义图或代码、变量的局部排印；“课堂截图”来自当时的投影。Trace 链接直达学校的零基事件，L 后是源码行号。浅绿底的 out 是讲义保存值，黄底是所选事件。图下小字与编者注补充读法，正常字号沿课堂发言译述。

### 01:38–04:00　聊天有阅读速度的上限，工具调用呢？

效率贯穿这门课，到了这里分量尤其重。哪怕只算产品的使用，一次训练花费当然很大，但这次训练结束，钱就付完了。推理的账单呢？明天还要付，后天也要付。

举个量级上的例子。当时有人估计 OpenAI 一天要处理大约 8.6 万亿个 token。拿今年刚出的 DeepSeek-V4 比一比，它训练用了大约 32 万亿个。按这个日用量，不到四天，token 数就赶上一次这样的训练了。前沿模型还可能用更多数据训练，不过这么日复一日地跑下去，推理端的累计用量很可观。

<section class="lecture-slide rag-ppt" id="volume" aria-labelledby="volume-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="volume-trace" title="Trace 12 · 一个是每天的量，一个是整次训练的量"><img src="assets/trace/cs336-10-s012.webp" width="1620" height="366" alt="讲义事件 12，landscape 第 71 行。一个是每天的量，一个是整次训练的量。32 除以 8.6 约为 3.72 天。这是拿两个不同模型体系的 token 数作量级对照。讲义前一项写的是处理量，不能把它当成已核实的纯输出量。" /></figure>
<span>一个是每天的量，一个是整次训练的量 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=12" title="打开斯坦福可单步讲义的第 12 号事件（从 0 数）">Trace 12 · L71</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=140" title="从 02:20 打开原片（新标签页，原站可能有声音）" aria-label="从 02:20 打开原片（新标签页，原站可能有声音）"><time>02:20</time></a> · 两项数量对照</span></div></header>
<div>
<h4 id="volume-title">一个是每天的量，一个是整次训练的量</h4>
<p>32 除以 8.6 约为 3.72 天。这是拿两个不同模型体系的 token 数作量级对照。讲义前一项写的是处理量，不能把它当成已核实的纯输出量。</p>
</div>
</div>
</div>
</section>

> **编者注**　讲者从 token 数进一步谈到计算投入。训练有反向传播，推理也分读提示与续写；模型大小、上下文和输入输出比例都不同。这个除法不能证明两边的 FLOPs 或费用相等。

过去一年还有一个变化。假如语言模型主要是聊天助手，你问一句，它写一段，最后得有人读。人只能读那么快，到了某个点，你会觉得生成速度够了。现在进来一个问题，智能体先想、推理、调工具、检查做得怎么样，最后才写一小段给你看。中间吐出来的绝大部分 token 根本不打算给人读。

<section class="lecture-slide rag-ppt" id="agent-cost" aria-labelledby="agent-cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agent-cost-trace" title="Trace 15 · 用户看到的文字只是最后一段"><img src="assets/trace/cs336-10-s015.webp" width="1620" height="474" alt="讲义事件 15，landscape 第 75 行。用户看到的文字只是最后一段。同一条询问到同一份短答之间，可以夹着很多轮内部处理。只按最终显示的字数计费或估工作量，会漏掉这部分生成。" /></figure>
<span>用户看到的文字只是最后一段 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=15" title="打开斯坦福可单步讲义的第 15 号事件（从 0 数）">Trace 15 · L75</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a> · 聊天与智能体对照</span></div></header>
<div>
<h4 id="agent-cost-title">用户看到的文字只是最后一段</h4>
<p>同一条询问到同一份短答之间，可以夹着很多轮内部处理。只按最终显示的字数计费或估工作量，会漏掉这部分生成。</p>
</div>
</div>
</div>
</section>

所以我会把生成多少 token 看成花了多少计算预算的一种表示。问题定得足够难，就有理由让它投入更多计算，生成更多内容。这里不像人眼的阅读速度，没有同样明确的上限。每多挤出一点推理能力，都可能派上用场。

### 04:00–05:02　谁在做推理，工具怎么选？

商业上，提供闭源 API 的公司得把自己的模型服务起来。还有一批公司专门替你跑开放权重的模型。只要做产品或平台，这件事都绕不过去。

开源工具里，很多人会先试 vLLM；SGLang 也是一个选择，特别适合有很多智能体操作的工作负载，当时可能还没前一个普及。NVIDIA 的 TensorRT-LLM 做得很快，适用面更集中。如果想在 CPU 上、本机上运行，很多人会选 llama.cpp。

<section class="lecture-slide rag-ppt" id="engines" aria-labelledby="engines-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="engines-trace" title="Trace 24 · 服务平台和本地执行不是一个选择题"><img src="assets/trace/cs336-10-s024.webp" width="1620" height="690" alt="讲义事件 24，landscape 第 86 行。服务平台和本地执行不是一个选择题。前两行按所服务的模型区分提供商，后面才是推理软件。看平台、硬件与请求特征，不要把这份名单读成一个统一条件下测得的速度排名。" /></figure>
<span>服务平台和本地执行不是一个选择题 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=24" title="打开斯坦福可单步讲义的第 24 号事件（从 0 数）">Trace 24 · L86</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=290" title="从 04:50 打开原片（新标签页，原站可能有声音）" aria-label="从 04:50 打开原片（新标签页，原站可能有声音）"><time>04:50</time></a> · 软件列表</span></div></header>
<div>
<h4 id="engines-title">服务平台和本地执行不是一个选择题</h4>
<p>前两行按所服务的模型区分提供商，后面才是推理软件。看平台、硬件与请求特征，不要把这份名单读成一个统一条件下测得的速度排名。</p>
</div>
</div>
</div>
</section>

希望我已经说服大家：能把这件事加快一倍，哪怕只快一成，影响都会很大。可是“快”是什么意思？

### 05:02–07:06　第一枚、后面每一枚、所有人加起来

想象你在 ChatGPT 里发出问题。一段时间什么也没发生，过了若干毫秒，第一个 token 来了。**从提交到它出现**，这段时间叫首 token 等待时间，TTFT。交互时这很重要：你只能干等，越长越难受。等到开始出字，后面可能没必要特别快，反正还得读。

第二个量站在单个用户的角度。已经开始出字了，接下来文字流出来的速度怎么样？把它记成每个 token 要几秒，叫延迟。对交互应用这也有用。

<section class="lecture-slide rag-ppt" id="metrics" aria-labelledby="metrics-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="metrics-trace" title="Trace 29 · 先认清秒在分子还是分母"><img src="assets/trace/cs336-10-s029.webp" width="1620" height="528" alt="讲义事件 29，landscape 第 93 行。先认清秒在分子还是分母。首个结果等多久，后续每个结果隔多久，合起来每秒有多少个结果，是三个读数。Latency 看一条请求，Throughput 看许多条请求，不能直接互取倒数。" /></figure>
<span>先认清秒在分子还是分母 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=29" title="打开斯坦福可单步讲义的第 29 号事件（从 0 数）">Trace 29 · L93</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=400" title="从 06:40 打开原片（新标签页，原站可能有声音）" aria-label="从 06:40 打开原片（新标签页，原站可能有声音）"><time>06:40</time></a> · 三项指标</span></div></header>
<div>
<h4 id="metrics-title">先认清秒在分子还是分母</h4>
<p>首个结果等多久，后续每个结果隔多久，合起来每秒有多少个结果，是三个读数。Latency 看一条请求，Throughput 看许多条请求，不能直接互取倒数。</p>
</div>
</div>
</div>
</section>

换个角度，同时有很多人在问，一秒钟一共出了多少 token？这是吞吐。很多优化会让吞吐和延迟一起变好，可我们马上会看到，也有些选择得在两者之间取舍。假设你有一拍字节的数据想用语言模型处理，你关心的是这整个作业什么时候跑完；其中某条请求早一点出来还是晚一点出来，没那么重要。

### 07:06–08:56　同样的 Transformer，怎么突然用不满了？

用哪一把尺子都行，究竟是什么在决定推理效率？如果今天只记住一件事，可以记这个差别。做监督训练、监督微调，你把整条序列都拿到了。回想注意力和前馈层的计算，序列长度不过是张量上的一条轴。可以组织成很大的矩阵乘，一次把许多位置都算掉。

生成时却不行。它是自回归的，得先产生一个 token，才知道下一步喂什么。你不能把还没生成的那条轴直接铺开来算。这样一来，每搬来一个字节能做的计算就很难做多，也很难把加速器用足。

<section class="lecture-slide rag-ppt" id="training" aria-labelledby="training-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="training-trace" title="Trace 32 · 差在未来的输入还没拿到"><img src="assets/trace/cs336-10-s032.webp" width="1620" height="420" alt="讲义事件 32，landscape 第 97 行。差在未来的输入还没拿到。监督训练可以同时算多个已知位置，不等于允许前面的位置偷看后面。推理也有整段已知的部分，稍后会专门把提示和续写分开。" /></figure>
<span>差在未来的输入还没拿到 · landscape</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=32" title="打开斯坦福可单步讲义的第 32 号事件（从 0 数）">Trace 32 · L97</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）" aria-label="从 08:00 打开原片（新标签页，原站可能有声音）"><time>08:00</time></a> · 训练与生成对照</span></div></header>
<div>
<h4 id="training-title">差在未来的输入还没拿到</h4>
<p>监督训练可以同时算多个已知位置，不等于允许前面的位置偷看后面。推理也有整段已知的部分，稍后会专门把提示和续写分开。</p>
</div>
</div>
</div>
</section>

先预告一下路线。我们做点计算，看 Transformer 的算术强度、吞吐和延迟怎么联系起来。接着动手减成本：缩小 KV 缓存、做量化、剪模型。最后讲投机解码，再看服务真实请求时的一些麻烦。

## 盯住那条蓝色的 B 轴

### 08:56–10:59　两个输入都有的轴，什么时候反而不能约掉？

先复习一小段，把符号统一起来。这一讲不少内容来自 Google 那本 Scaling Book 里讲 Transformer 和推理的章节，很值得读。有几张图我也直接从那里借来了。

要看懂接下来的图，先借用类似 einops 的记法。一个字母既给轴起名字，又表示这条轴有多长。B 是一批里有几条序列，T 是序列有几个位置，D 是模型宽度，H 是一个头的宽度。

看第一式。左边是 B、T、D 三条轴，右边是一张 D 乘 H 的表，出来是 B、T、H。标红的 D 两边都出现，最后消失了；这是沿 D 把乘积加起来，也叫收缩。黑色的轴只出现在一个输入里，出来还在。换句话说，每条序列的每个位置各拿一个向量，乘同一张矩阵。

<section class="lecture-slide rag-ppt" id="axes" aria-labelledby="axes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="axes-trace" title="Trace 43 · 同样出现在两边，D 消失，B 保留"><img src="assets/trace/cs336-10-s043.webp" width="1620" height="582" alt="讲义事件 43，review_transformer 第 108 行。同样出现在两边，D 消失，B 保留。第一式 BTD × DH → BTH，D 是收缩轴。第二式 BD × BD → B，逐行点积，只把 D 加掉。B 是配对的批量轴，不能让第一行和别的行随意相乘。" /></figure>
<span>同样出现在两边，D 消失，B 保留 · review_transformer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=43" title="打开斯坦福可单步讲义的第 43 号事件（从 0 数）">Trace 43 · L108</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=650" title="从 10:50 打开原片（新标签页，原站可能有声音）" aria-label="从 10:50 打开原片（新标签页，原站可能有声音）"><time>10:50</time></a> · 两种收缩例</span></div></header>
<div>
<h4 id="axes-title">同样出现在两边，D 消失，B 保留</h4>
<p>第一式 BTD × DH → BTH，D 是收缩轴。第二式 BD × BD → B，逐行点积，只把 D 加掉。B 是配对的批量轴，不能让第一行和别的行随意相乘。</p>
</div>
</div>
</div>
</section>

还有一种轴，图里用蓝色。它在两个输入中都有，结果里也留着，彼此按同一编号对齐。比如两张表一行对一行做点积，出来是一排结果，每个样本一个。记住这种蓝色的轴。

### 10:59–13:11　按电路图走过一次注意力和前馈层

现在来看全图。有点像电路图吧？东西很多，不过我觉得这是对 Transformer 最清楚的一种定义。很多文字说明读完还是不知道具体发生了什么；这张图把每个张量的形状写了出来，你可以自己沿着线看谁依赖谁。

<section class="lecture-slide rag-ppt" id="circuit" aria-labelledby="circuit-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="circuit-trace" title="Trace 44 · 蓝色批量轴出现在注意力的两侧"><img src="assets/trace/cs336-10-s044.webp" width="1620" height="1600" alt="讲义事件 44，review_transformer 第 110 行。蓝色批量轴出现在注意力的两侧。左上角三条投影分出 Q、K、V。读右边的表：N 数查询头，K 数键值头，G 数每个键值头对应的查询头。圆点处收缩，下面两条前馈支路在星号处逐元素相乘。图里的 K 既是键张量的名字，也被用作头数，注意它出现的位置。" /></figure>
<span>蓝色批量轴出现在注意力的两侧 · review_transformer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=44" title="打开斯坦福可单步讲义的第 44 号事件（从 0 数）">Trace 44 · L110</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=730" title="从 12:10 打开原片（新标签页，原站可能有声音）" aria-label="从 12:10 打开原片（新标签页，原站可能有声音）"><time>12:10</time></a> · 注意力上半部及符号表</span></div></header>
<div>
<h4 id="circuit-title">蓝色批量轴出现在注意力的两侧</h4>
<p>左上角三条投影分出 Q、K、V。读右边的表：N 数查询头，K 数键值头，G 数每个键值头对应的查询头。圆点处收缩，下面两条前馈支路在星号处逐元素相乘。图里的 K 既是键张量的名字，也被用作头数，注意它出现的位置。</p>
</div>
</div>
</div>
</section>

输入 X 是上一层的激活。先过注意力，再过 MLP。用三张矩阵分别投影得到查询、键和值。查询有一批序列，每条有若干位置，每个位置又有 N 个头，每头 H 个数。键和值这里写的不是 N 而是 K：一会儿我们会允许键值头更少。

到查询和键相遇的地方，按头的宽度收缩。看见蓝色的 B 了吗？两边都有。先把这个细节记下来，后面我们要用它解释，为什么做推理时注意力特别容易卡住。

前馈层直截了当得多，无非几次矩阵乘。这一路做门控，另一路向上投影，合起来再往下投。大家已经实现过了，不在这里逐个展开。

### 13:11–14:22　F、N、K、G，还有两个“长度”

先用几个方便心算的约定。看到 F，就想象前馈层把 D 展宽到四倍。模型的宽度拆给 N 个头，每头 H，所以这里把 D 写成 N 乘 H。分组查询时，再把查询头数拆成**组数乘每组的头数**。

<section class="lecture-slide rag-ppt" id="groups" aria-labelledby="groups-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="groups-trace" title="Trace 48 · 同一个乘积，哪一个字母数“组”？"><img src="assets/trace/cs336-10-s048.webp" width="1620" height="474" alt="讲义事件 48，review_transformer 第 114 行。同一个乘积，哪一个字母数“组”？。上面有日期的两行分别取 4 月 29 日和 5 月 2 日的第 114 行。乘法顺序不是问题，改动的是英文说明中 G 组与 K 组的区别。讲者在 18:46 后被问到这一点。学校当前链接打开的是改过的版本。" /></figure>
<span>同一个乘积，哪一个字母数“组”？ · review_transformer</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=48" title="打开斯坦福可单步讲义的第 48 号事件（从 0 数）">Trace 48 · L114</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a> · 当日约定行，见下方版本说明</span></div></header>
<div>
<h4 id="groups-title">同一个乘积，哪一个字母数“组”？</h4>
<p>上面有日期的两行分别取 4 月 29 日和 5 月 2 日的第 114 行。乘法顺序不是问题，改动的是英文说明中 G 组与 K 组的区别。讲者在 18:46 后被问到这一点。学校当前链接打开的是改过的版本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="groups-live" aria-labelledby="groups-live-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="groups-live-original" title="课堂截图 · 13:50 · 课堂投影里为什么会有两种读法？"><img src="assets/screen/cs336-10-t0830.webp" width="1920" height="1080" alt="13:50 课堂截图：课堂投影里为什么会有两种读法？。黄色行的等式是 N = K × G，括号中却写着分到 G 组。若 K 是 KV 头数、G 是每个 KV 头服务的查询头数，组数就该是 K。后面的提问针对的正是这一行旧说明。" /></figure>
<span>课堂投影里为什么会有两种读法？</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a></div></header>
<div>
<h4 id="groups-live-title">课堂投影里为什么会有两种读法？</h4>
<p>黄色行的等式是 N = K × G，括号中却写着分到 G 组。若 K 是 KV 头数、G 是每个 KV 头服务的查询头数，组数就该是 K。后面的提问针对的正是这一行旧说明。</p>
</div>
</div>
</div>
</section>

还会看到 S 和 T，都是序列长度。先把 S 叫作输入、条件那一侧的长度，把 T 叫作这次要算输出的长度。训练时对齐整段输入和预测位置，二者一样长；逐个生成时 S 是拿来作条件的长度，T 只有 1。

> **读符号**　这里说的是预测位置的数量相等，不是拿当前词当自己的标签。后文会把 T 具体化成这一次需要求 logits 的查询位置数。F 取 4D 也是热身约定，稍后的模型会用实际配置。

### 14:22–15:59　矩阵乘的账，先从显存读入开始记

第二讲算过算术强度。热一下身：X 是 B 行 D 列，W 是 D 行 F 列。就把它想成前馈层里的向上投影，多少个样本，从多宽投到多宽。要算强度，得记浮点运算多少次，以及数据搬了多少。

回到系统课。一开始，在高带宽显存 HBM 里读 X。今天用 BF16 算，每个数两字节，所以是 2BD 字节。再读 W，2DF 字节。做矩阵乘，每个输出要沿 D 做乘加，合起来 2BDF 次浮点运算。别忘了还有一步，要把 B 行 F 列的结果写回去。

<section class="lecture-slide rag-ppt" id="matmul" aria-labelledby="matmul-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="matmul-trace" title="Trace 67 · 写出去的结果也占一次流量"><img src="assets/trace/cs336-10-s067.webp" width="1620" height="690" alt="讲义事件 67，review_of_arithmetic_intensity 第 137 行。写出去的结果也占一次流量。把三项字节分别记在输入、权重、输出名下：2BD、2DF、2BF。一次乘加算两次浮点运算。这里只数一次读入、一次写回，不是硬件计数器。" /></figure>
<span>写出去的结果也占一次流量 · review_of_arithmetic_intensity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=67" title="打开斯坦福可单步讲义的第 67 号事件（从 0 数）">Trace 67 · L137</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=950" title="从 15:50 打开原片（新标签页，原站可能有声音）" aria-label="从 15:50 打开原片（新标签页，原站可能有声音）"><time>15:50</time></a> · 读、乘、写与断言</span></div></header>
<div>
<h4 id="matmul-title">写出去的结果也占一次流量</h4>
<p>把三项字节分别记在输入、权重、输出名下：2BD、2DF、2BF。一次乘加算两次浮点运算。这里只数一次读入、一次写回，不是硬件计数器。</p>
</div>
</div>
</div>
</section>

每笔读写都是按元素个数算，像是二次项。矩阵乘里却有三个维度相乘。这多出来的一次方很重要，正是靠它才有机会让每个字节被反复使用。

### 15:59–17:15　为什么结果近似等于批量？

用运算次数除以搬的字节数。每搬一个字节做越多计算越好。屏幕上先不用具体数字，留着符号，反倒容易看清这个式子。

<section class="lecture-slide rag-ppt" id="thin-limit" aria-labelledby="thin-limit-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="thin-limit-trace" title="Trace 71 · 先得到完整分式，再取薄矩阵的极限"><img src="assets/trace/cs336-10-s071.webp" width="1620" height="474" alt="讲义事件 71，review_of_arithmetic_intensity 第 143 行。先得到完整分式，再取薄矩阵的极限。out 第一行的分母含三项。把 D、F 都换成 c 乘 B，再让 c 增大，权重那项压过另外两项，保存的极限是 B。对于有限 D、F，精确值比 B 小。" /></figure>
<span>先得到完整分式，再取薄矩阵的极限 · review_of_arithmetic_intensity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=71" title="打开斯坦福可单步讲义的第 71 号事件（从 0 数）">Trace 71 · L143</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1000" title="从 16:40 打开原片（新标签页，原站可能有声音）" aria-label="从 16:40 打开原片（新标签页，原站可能有声音）"><time>16:40</time></a> · 强度变量与极限</span></div></header>
<div>
<h4 id="thin-limit-title">先得到完整分式，再取薄矩阵的极限</h4>
<p>out 第一行的分母含三项。把 D、F 都换成 c 乘 B，再让 c 增大，权重那项压过另外两项，保存的极限是 B。对于有限 D、F，精确值比 B 小。</p>
</div>
</div>
</div>
</section>

假定批量这一边比 D、F 小很多。让两个大维度都按某个倍数拉大，让这个倍数趋于无穷。算出来就只剩 B 了。还记得方阵的结果大约是边长除以 3 吗？这是相应的非方阵版本。

> **字幕辨析 · 16:38**　英文轨前一项近似记成了 D 等于 c 乘 D。和“小批量”的前提对照，讲义实际代换是 D 与 F 都等于 c 乘 B。

### 17:15–18:46　跟 H100 的哪两个规格比？

翻开硬件规格，一项是一秒能做多少次浮点运算，一项是 HBM 一秒能搬多少字节。前一个除以后一个，得到这台加速器的强度。现在把我们这次计算的强度和它比。高过这个数，按这个模型主要在等计算；低过这个数，主要在等数据。我们显然希望尽量用上计算单元。

<section class="lecture-slide rag-ppt" id="ridge" aria-labelledby="ridge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ridge-trace" title="Trace 76 · 295 是规格给的分界参照"><img src="assets/trace/cs336-10-s076.webp" width="1620" height="636" alt="讲义事件 76，review_of_arithmetic_intensity 第 149 行。295 是规格给的分界参照。讲义取每秒 989 万亿次浮点运算、3.35 万亿字节。相除约 295.22 次运算每字节。“B 大于 295”还依赖上一幅图的小批量近似，不能当作测得的饱和点。" /></figure>
<span>295 是规格给的分界参照 · review_of_arithmetic_intensity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=76" title="打开斯坦福可单步讲义的第 76 号事件（从 0 数）">Trace 76 · L149</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1070" title="从 17:50 打开原片（新标签页，原站可能有声音）" aria-label="从 17:50 打开原片（新标签页，原站可能有声音）"><time>17:50</time></a> · 加速器强度窗口</span></div></header>
<div>
<h4 id="ridge-title">295 是规格给的分界参照</h4>
<p>讲义取每秒 989 万亿次浮点运算、3.35 万亿字节。相除约 295.22 次运算每字节。“B 大于 295”还依赖上一幅图的小批量近似，不能当作测得的饱和点。</p>
</div>
</div>
</div>
</section>

这道矩阵乘在 H100 上，按刚才的近似，B 得过 295。反过来看极端情况：只有一个样本。整张 D 乘 F 的表照读，却只做 2DF 次运算。每个数取来就干这么一件事，强度约 1。这就是推理里经常出现的工作：你拿到的不是一块厚实的大矩阵，而是个很薄的东西。

### 18:46–20:27　问答：到底是 K 组，还是 G 组？

<section id="group-question" tabindex="-1" aria-label="关于分组符号的提问" style="scroll-margin-top:4.5rem"><p><strong>同学</strong>　想回到刚才那张 Transformer 图确认一下……</p></section>

**现场**　18:51 起几段提问有缺词，中间还有无字幕区间。能辨出是在质疑图中“分成几组”的写法。19:13 处字幕里的两个名词也不像可靠的技术名称。

**Liang**　让我看看，组数是……等一下，我先确认。K 是键值头的个数。所以每个键值头配 G 个……

**同学**　19:48 起能辨出在说每条键的路径和对应关系，也提到了 G、K。中间几个关键词不全。最后确认，问的就是这件事。

**Liang**　对，我想你说得对。**K 应该是组数，G 才是每一组里面的头数。** 对。谢谢提醒，我之后把它改掉。

> **版本对照**　[前面那张卡](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=groups)并排放了两版。4 月 29 日讲义把 N 写成 K 乘 G，文字却写成分到 G 组；图例已经写了每个 KV 头对应 G 个查询头。5 月 2 日把组数改为 K。19:00–20:30 抽样是讲台，未据此推断讲者现场改过文件。

## 哪些数不用重算，哪些数还是得读？

### 20:27–21:28　把同一个黑盒反复调用

来看推理的算术强度。先用最朴素的办法。左边绿色的是给定的几个词，末尾是 you。整串送进 Transformer，它会计算各处的键、值和激活，最后对输出词表给出一组分数，也就是 logits。按最后那个位置的分布采一个词出来。

<section class="lecture-slide rag-ppt" id="naive" aria-labelledby="naive-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="naive-trace" title="Trace 89 · 看每一列送进去的绿色和蓝色词"><img src="assets/trace/cs336-10-s089.webp" width="1620" height="807" alt="讲义事件 89，arithmetic_intensity_of_inference 第 165 行。看每一列送进去的绿色和蓝色词。第一列在已有提示后选出 up，第二列把 up 和提示拼在一起又送了一次，选出 never，第三列再把这一长串送进去。下方一排小柱图里，只有末端那一组用来决定下一个词。" /></figure>
<span>看每一列送进去的绿色和蓝色词 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=89" title="打开斯坦福可单步讲义的第 89 号事件（从 0 数）">Trace 89 · L165</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1250" title="从 20:50 打开原片（新标签页，原站可能有声音）" aria-label="从 20:50 打开原片（新标签页，原站可能有声音）"><time>20:50</time></a> · 三次完整前向</span></div></header>
<div>
<h4 id="naive-title">看每一列送进去的绿色和蓝色词</h4>
<p>第一列在已有提示后选出 up，第二列把 up 和提示拼在一起又送了一次，选出 never，第三列再把这一长串送进去。下方一排小柱图里，只有末端那一组用来决定下一个词。</p>
</div>
</div>
</div>
</section>

把刚采到的接到提示后面。再来一遍，这回出来的是 never。接回去，继续。只要手里有个黑盒，吃进一条序列，吐出词表上的分布，你就能这么干。Transformer 正好就是这么个黑盒。

### 21:28–23:10　下一轮多了一个词，为什么前面那么多位置还要重算？

能用是能用，代价可大了。假设目前的长度是 T。光注意力一次前向就要做和 T 的平方同量级的工作，每生成一个词做一遍，生成 T 个词合起来就是三次方的量级。

把图里要生成 up 的那一次，和后面要生成另一个词的那一次放在一起。前面那几个绿色词算出来的键和值，难道会因为右边多写了一个词就变了吗？它们根本不该变。

如果是双向模型，后面一添词，前面的激活可能全跟着变。但这是**因果** Transformer，后加的词影响不到以前的位置。那就把那些键和值留在 HBM。下一次生成，直接拿来用。等你算到图中最后一列，就不必重新给前面每个词算键和激活了。

### 23:10–24:19　第一枚回答出来时，它已经在缓存里了吗？

再看有缓存的版本。这次分成两个阶段。先做预填，也叫 prefill。你把提示给我，我算各位置的键和值，把缓存填起来，同时算出末端的输出分数。这一轮和刚才的计算一样。现在手里有两样东西：一份缓存，一份可用来采样的分布。

<section class="lecture-slide rag-ppt" id="prefill" aria-labelledby="prefill-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prefill-trace" title="Trace 94 · 沿上下两条路走，不要把采样和写缓存合成一步"><img src="assets/trace/cs336-10-s094.webp" width="1620" height="919" alt="讲义事件 94，arithmetic_intensity_of_inference 第 171 行。沿上下两条路走，不要把采样和写缓存合成一步。红框下面的绿条是提示的 KV，小柱图用来抽出 up。到了中间蓝框，才把 up 当输入，缓存条里添一小段，同时得到再下一个词的分布。右框继续沿用已经变长的条。" /></figure>
<span>沿上下两条路走，不要把采样和写缓存合成一步 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=94" title="打开斯坦福可单步讲义的第 94 号事件（从 0 数）">Trace 94 · L171</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1410" title="从 23:30 打开原片（新标签页，原站可能有声音）" aria-label="从 23:30 打开原片（新标签页，原站可能有声音）"><time>23:30</time></a> · 红框预填与蓝框生成</span></div></header>
<div>
<h4 id="prefill-title">沿上下两条路走，不要把采样和写缓存合成一步</h4>
<p>红框下面的绿条是提示的 KV，小柱图用来抽出 up。到了中间蓝框，才把 up 当输入，缓存条里添一小段，同时得到再下一个词的分布。右框继续沿用已经变长的条。</p>
</div>
</div>
</div>
</section>

抽到 up，把它再送进 Transformer。这一回会读刚才那份缓存，同时产生下一词的分布和一份新的键值。新的这一份，对应的是这次送进去的 up。并进缓存。再从新分布里抽一个词，再送回去，继续增长。

### 24:19–25:22　缓存里究竟有几个下标？

把维度列出来。一批有 B 条序列，每条有 S 个位置。每个位置，每一层，每个键值头，都得存 H 维的向量。键和值各一份。

<section class="lecture-slide rag-ppt" id="two-stages" aria-labelledby="two-stages-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-stages-trace" title="Trace 98 · 先把已知的并排算，再逐次追加"><img src="assets/trace/cs336-10-s098.webp" width="1620" height="474" alt="讲义事件 98，arithmetic_intensity_of_inference 第 176 行。先把已知的并排算，再逐次追加。沿一条序列看，预填能看到全部提示，生成则要逐步拿到新输入。讲义用一个 H 维向量描述一项；核算总字节时还要数 K 和 V 两种向量。" /></figure>
<span>先把已知的并排算，再逐次追加 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=98" title="打开斯坦福可单步讲义的第 98 号事件（从 0 数）">Trace 98 · L176</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1510" title="从 25:10 打开原片（新标签页，原站可能有声音）" aria-label="从 25:10 打开原片（新标签页，原站可能有声音）"><time>25:10</time></a> · 缓存尺寸和两阶段说明</span></div></header>
<div>
<h4 id="two-stages-title">先把已知的并排算，再逐次追加</h4>
<p>沿一条序列看，预填能看到全部提示，生成则要逐步拿到新输入。讲义用一个 H 维向量描述一项；核算总字节时还要数 K 和 V 两种向量。</p>
</div>
</div>
</div>
</section>

再说一遍，预填时你已经见到了整段提示，可以像训练时一样并行做，把 KV 算好。接着生成回答仍是一个接一个来。好处是，已经读过的词，不必再付一遍生成它们的 KV 的钱。大家对缓存还有问题吗？

## 两处都是矩阵乘，为什么一处凑批有用，另一处却不够？

### 25:22–27:15　前馈层的三张权重表

好，接下来把 MLP 和注意力各自的浮点运算和显存读写算一遍。S 是拿多少个位置作条件，T 是这次要算多少个位置的输出。先不代数，最后把预填的 T 等于 S、逐词生成的 T 等于 1 分别放进去。

只看矩阵乘，那是工作量的大头。别的操作有的运算不多，有的有机会融合进去。前馈层的账跟热身时一样，就不在每一行停了。先从 HBM 读入 X，再把参数读进来。向上投影，写回。算门控那一路，也写回。两路合起来，做向下投影，再写回去。

<section class="lecture-slide rag-ppt" id="mlp-io" aria-labelledby="mlp-io-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mlp-io-trace" title="Trace 122 · 三次乘法，权重只按三张表算"><img src="assets/trace/cs336-10-s122.webp" width="1620" height="930" alt="讲义事件 122，arithmetic_intensity_of_inference 第 205 行。三次乘法，权重只按三张表算。上投影和门从同一份输入出发，两个中间结果都是 B × T × F；向下投影把宽度还原。底下两条断言给出运算数和字节数。若实现还要从显存重读中间结果，这个简化字节式没有把那一笔算进去。" /></figure>
<span>三次乘法，权重只按三张表算 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=122" title="打开斯坦福可单步讲义的第 122 号事件（从 0 数）">Trace 122 · L205</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）" aria-label="从 27:00 打开原片（新标签页，原站可能有声音）"><time>27:00</time></a> · 前馈层计数代码</span></div></header>
<div>
<h4 id="mlp-io-title">三次乘法，权重只按三张表算</h4>
<p>上投影和门从同一份输入出发，两个中间结果都是 B × T × F；向下投影把宽度还原。底下两条断言给出运算数和字节数。若实现还要从显存重读中间结果，这个简化字节式没有把那一笔算进去。</p>
</div>
</div>
</div>
</section>

算完的量里有 B、T、D、F，也就是批量、这次处理的位置数、模型宽度和前馈层中间宽度。下面是字节数。用前一个除以后一个。

### 27:15–29:18　一条很长的提示，和许多人同时各写一个词

看起来式子长了一点。跟前面一样，假定 B 乘 T 比 D、F 小很多。做一次化简，剩下的就是 **B 乘 T**。多了几张矩阵，多了几条轴，本质没变，MLP 还是那种大矩阵乘。

<section class="lecture-slide rag-ppt" id="mlp-reuse" aria-labelledby="mlp-reuse-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mlp-reuse-trace" title="Trace 125 · 能合在一起的是行数"><img src="assets/trace/cs336-10-s125.webp" width="1620" height="528" alt="讲义事件 125，arithmetic_intensity_of_inference 第 210 行。能合在一起的是行数。把 B 条序列、每条 T 个位置摊成 BT 行，门和上投影都能反复使用各自的表。这里 out 的 BT 是取极限后的结果，不是任意尺寸的精确值。" /></figure>
<span>能合在一起的是行数 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=125" title="打开斯坦福可单步讲义的第 125 号事件（从 0 数）">Trace 125 · L210</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1660" title="从 27:40 打开原片（新标签页，原站可能有声音）" aria-label="从 27:40 打开原片（新标签页，原站可能有声音）"><time>27:40</time></a> · 前馈层强度的化简结果</span></div></header>
<div>
<h4 id="mlp-reuse-title">能合在一起的是行数</h4>
<p>把 B 条序列、每条 T 个位置摊成 BT 行，门和上投影都能反复使用各自的表。这里 out 的 BT 是取极限后的结果，不是任意尺寸的精确值。</p>
</div>
</div>
</div>
</section>

为什么这么自然？在 MLP 这里，一条序列和另一条相互独立，同一条里的不同位置也不互相看。两边谁贡献更多行都行。注意力就不一样，等一会儿再说。

预填时，长提示也好，批大也好，只要把这两者的乘积做大，就有机会把算力用上。轮到生成，两个麻烦来了。第一，T 是 1，每次只能往前走一个词。第二，剩下的 B 是并发请求数。

<section class="lecture-slide rag-ppt" id="concurrency" aria-labelledby="concurrency-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="concurrency-trace" title="Trace 131 · 有 1,000 个历史词，不代表有 1,000 行新工作"><img src="assets/trace/cs336-10-s131.webp" width="1620" height="528" alt="讲义事件 131，arithmetic_intensity_of_inference 第 217 行。有 1,000 个历史词，不代表有 1,000 行新工作。普通逐词生成中，每个活跃请求本轮只贡献一个新位置。要给同一份 MLP 权重多找几行工作，得看此时还有多少别的请求也能走这一步。" /></figure>
<span>有 1,000 个历史词，不代表有 1,000 行新工作 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=131" title="打开斯坦福可单步讲义的第 131 号事件（从 0 数）">Trace 131 · L217</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a> · 生成阶段的两个限制</span></div></header>
<div>
<h4 id="concurrency-title">有 1,000 个历史词，不代表有 1,000 行新工作</h4>
<p>普通逐词生成中，每个活跃请求本轮只贡献一个新位置。要给同一份 MLP 权重多找几行工作，得看此时还有多少别的请求也能走这一步。</p>
</div>
</div>
</div>
</section>

离线成批地跑，B 可以自己控制。聊天服务呢？得看眼下有多少人同时在用。可能高，可能低，一直在变。后面讲连续批处理时再回来管这件事。总的说，虽然序列长度帮不上忙，只要能凑够多条请求，生成阶段的 MLP 还有办法。

### 29:18–30:29　注意力的式子里，B 去哪儿了？

把目光转到注意力。S 是这次要访问的键值那边的长度，T 是你想给多少个位置算 logits。先从显存读 Q、K、V。用查询和键做乘法，算注意力分数；再过 softmax，按权重去乘值；最后把结果写回。这里也先不管 softmax 自身那点运算。

<section class="lecture-slide rag-ppt" id="attention-io" aria-labelledby="attention-io-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="attention-io-trace" title="Trace 147 · 四个张量都带 B"><img src="assets/trace/cs336-10-s147.webp" width="1620" height="852" alt="讲义事件 147，arithmetic_intensity_of_inference 第 239 行。四个张量都带 B。按普通多头的宽度，读 Q、写输出各是 BTD 个数，读 K、V 各是 BSD 个数。两次矩阵乘合起来是 4BSTD 次运算。取 BF16，强度就剩 ST 除以 S 加 T。讲义的 Q 乘 K 是按头做内积的简写。" /></figure>
<span>四个张量都带 B · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=147" title="打开斯坦福可单步讲义的第 147 号事件（从 0 数）">Trace 147 · L239</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1830" title="从 30:30 打开原片（新标签页，原站可能有声音）" aria-label="从 30:30 打开原片（新标签页，原站可能有声音）"><time>30:30</time></a> · 注意力强度的结果框</span></div></header>
<div>
<h4 id="attention-io-title">四个张量都带 B</h4>
<p>按普通多头的宽度，读 Q、写输出各是 BTD 个数，读 K、V 各是 BSD 个数。两次矩阵乘合起来是 4BSTD 次运算。取 BF16，强度就剩 ST 除以 S 加 T。讲义的 Q 乘 K 是按头做内积的简写。</p>
</div>
</div>
</div>
</section>

既然还是矩阵乘，运算量里应该比搬运量多出一层相乘的维度。现在要看多出来的是哪一个。答案是 S 乘 T，除以 S 加 T。注意这里没有批量。

### 30:29–31:46　长提示能把强度拉高，长历史却救不了下一步

预填时让 T 等于 S，化出来是 S 的一半。挺好，只要序列够长，注意力也有相当高的算术强度。先记住，式子里没出现 B，一会儿解释。

逐词生成就麻烦了。把 T 换成 1，剩下 S 除以 S 加 1。这比 1 还小，干脆就算它是 1 吧。可我们刚才想要多少来着？在 H100 上想把算力吃满，参照数是 295。这就是我们要找的瓶颈。

<section class="lecture-slide rag-ppt" id="attention-limit" aria-labelledby="attention-limit-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="attention-limit-trace" title="Trace 154 · 分母和分子一起长"><img src="assets/trace/cs336-10-s154.webp" width="1620" height="582" alt="讲义事件 154，arithmetic_intensity_of_inference 第 247 行。分母和分子一起长。S 变大时，预填得到 S/2，逐词这边却只会越来越接近 1。这是讲义对矩阵乘和理想读写的估算，没把整个注意力分数表落回 HBM，也没逐块测量 FlashAttention 的重读。" /></figure>
<span>分母和分子一起长 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=154" title="打开斯坦福可单步讲义的第 154 号事件（从 0 数）">Trace 154 · L247</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a> · 预填和生成两个变量</span></div></header>
<div>
<h4 id="attention-limit-title">分母和分子一起长</h4>
<p>S 变大时，预填得到 S/2，逐词这边却只会越来越接近 1。这是讲义对矩阵乘和理想读写的估算，没把整个注意力分数表落回 HBM，也没逐块测量 FlashAttention 的重读。</p>
</div>
</div>
</div>
</section>

### 31:46–33:58　看回开头那个成批点积

MLP 在生成时还可以，只要序列……不，我是说只要**批量**足够大。为什么注意力不行？

每条序列都去碰同一套前馈权重。权重大小不带 B。简单说，把权重拿进来一次，就可以替整批序列干活。这就是怎样获得高算术强度。注意力这边，每条序列有自己的 KV 缓存。查询、键、值全都跟着 B 变大了。

<section class="lecture-slide rag-ppt" id="blue-b" aria-labelledby="blue-b-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="blue-b-trace" title="Trace 159 · 再来一条请求，也带来另一段历史"><img src="assets/trace/cs336-10-s159.webp" width="1620" height="474" alt="讲义事件 159，arithmetic_intensity_of_inference 第 253 行。再来一条请求，也带来另一段历史。相同权重能处理新请求，不等于旧请求的键值可以回答新请求。32:23 附近字幕把依赖项写成 MLP，对照上下文与这里的讲义，应看各自是否依赖 B。" /></figure>
<span>再来一条请求，也带来另一段历史 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=159" title="打开斯坦福可单步讲义的第 159 号事件（从 0 数）">Trace 159 · L253</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=1970" title="从 32:50 打开原片（新标签页，原站可能有声音）" aria-label="从 32:50 打开原片（新标签页，原站可能有声音）"><time>32:50</time></a> · 两种复用的对照</span></div></header>
<div>
<h4 id="blue-b-title">再来一条请求，也带来另一段历史</h4>
<p>相同权重能处理新请求，不等于旧请求的键值可以回答新请求。32:23 附近字幕把依赖项写成 MLP，对照上下文与这里的讲义，应看各自是否依赖 B。</p>
</div>
</div>
</div>
</section>

所以单靠把 B 做大没有解决问题。每条序列都在做自己那份矩阵乘，彼此独立，多做几份也没有让同一份数据多用几次。

还记得一开始那个例子吗？两边沿一条轴对齐，实际上在做一批点积，算术强度也不怎么样。回到那张 Transformer 图，正是注意力这里蓝色的 B，让强度没法跟 B 一起长。

> **回看 · 33:30–33:50**　预览先回到[点积例子](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=axes)，再回到[电路图](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=circuit)，右边还浮着刚才算出的强度。没有另起一轮演算。

### 33:58–35:07　四格里哪一格最难办？

把结果排在一起。预填主要有机会受计算限制，生成主要受显存搬运限制。预填的 MLP 是 B 乘 S，好；注意力是 S 的一半，没那么好，能用。生成的 MLP 也能想办法，要有足够多的同时请求。真正难的是生成时的注意力。保持现在这套 Transformer 做法，就很难在这一格再挤出强度来。

<section class="lecture-slide rag-ppt" id="four-cases" aria-labelledby="four-cases-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="four-cases-trace" title="Trace 165 · 末行的限制有前提"><img src="assets/trace/cs336-10-s165.webp" width="1620" height="474" alt="讲义事件 165，arithmetic_intensity_of_inference 第 260 行。末行的限制有前提。这是固定普通多头、请求历史独立、每次一个新查询、按讲义字节表计算的比较。换 KV 头数、一次核验多个位置或改变可见历史，前提就变了。它也没有断言多凑请求对实际设备利用率毫无帮助。" /></figure>
<span>末行的限制有前提 · arithmetic_intensity_of_inference</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=165" title="打开斯坦福可单步讲义的第 165 号事件（从 0 数）">Trace 165 · L260</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2080" title="从 34:40 打开原片（新标签页，原站可能有声音）" aria-label="从 34:40 打开原片（新标签页，原站可能有声音）"><time>34:40</time></a> · 四种形状的小结</span></div></header>
<div>
<h4 id="four-cases-title">末行的限制有前提</h4>
<p>这是固定普通多头、请求历史独立、每次一个新查询、按讲义字节表计算的比较。换 KV 头数、一次核验多个位置或改变可见历史，前提就变了。它也没有断言多凑请求对实际设备利用率毫无帮助。</p>
</div>
</div>
</div>
</section>

我先停一下，有问题吗？以后再听到人说推理受内存限制，你们就知道这句话是从哪里来的了。

## 一轮搬多少，谁得等整轮？

### 35:07–36:00　作一个对计算最乐观的假设

现在把这些直觉和算式拿来估一估刚才关心的指标：吞吐、延迟，还有首个 token 要等多久。受数据搬运限制，有一点好处，事情反倒好算了。假设搬东西和做算术能完全重叠，其他开销先不管，那就只看要搬多少。好算是好算，另一方面也挺令人沮丧：花钱买的加速器，计算单元在那儿闲着。

<section class="lecture-slide rag-ppt" id="ideal" aria-labelledby="ideal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ideal-trace" title="Trace 171 · 只让读显存这笔开销决定时间"><img src="assets/trace/cs336-10-s171.webp" width="1620" height="474" alt="讲义事件 171，throughput_and_latency 第 335 行。只让读显存这笔开销决定时间。固定讲义有一句把延迟也称作 maximum。此处用标称带宽、不计额外开销，对给定的读量是在乐观地估时间，相应地高估可达吞吐，不是最坏等待时间的保证。" /></figure>
<span>只让读显存这笔开销决定时间 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=171" title="打开斯坦福可单步讲义的第 171 号事件（从 0 数）">Trace 171 · L335</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2150" title="从 35:50 打开原片（新标签页，原站可能有声音）" aria-label="从 35:50 打开原片（新标签页，原站可能有声音）"><time>35:50</time></a> · 估算前提</span></div></header>
<div>
<h4 id="ideal-title">只让读显存这笔开销决定时间</h4>
<p>固定讲义有一句把延迟也称作 maximum。此处用标称带宽、不计额外开销，对给定的读量是在乐观地估时间，相应地高估可达吞吐，不是最坏等待时间的保证。</p>
</div>
</div>
</div>
</section>

### 36:00–36:55　先把 Llama 2 13B 的形状填进去

举个例子。Llama 2 13B 放在一块 H100 上，延迟和吞吐该是多少？先看模型形状。序列有多长，模型多宽，前馈层多宽，多少个查询头、多少个键值头。这里还没有分组，N 等于 K。然后是每头的宽度、层数、词表大小，最后填上这块卡的内存带宽。

<section class="lecture-slide rag-ppt" id="config" aria-labelledby="config-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="config-trace" title="Trace 189 · 先留一个量不填：批量 B"><img src="assets/trace/cs336-10-s189.webp" width="1620" height="474" alt="讲义事件 189，compute_transformer_performance_stats 第 287 行。先留一个量不填：批量 B。S 取 1,024，D 是 5,120，F 用 13,824；40 个查询头、40 个键值头，每头 128 个数，40 层，词表 32,000。带宽是每秒 3.35 万亿字节。窗口把 B 留给稍后的代入。" /></figure>
<span>先留一个量不填：批量 B · compute_transformer_performance_stats</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=189" title="打开斯坦福可单步讲义的第 189 号事件（从 0 数）">Trace 189 · L287</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a> · 配置窗口</span></div></header>
<div>
<h4 id="config-title">先留一个量不填：批量 B</h4>
<p>S 取 1,024，D 是 5,120，F 用 13,824；40 个查询头、40 个键值头，每头 128 个数，40 层，词表 32,000。带宽是每秒 3.35 万亿字节。窗口把 B 留给稍后的代入。</p>
</div>
</div>
</div>
</section>

这些就是函数的输入。我要请它给我四个量：有多少参数，占多少空间，每个 token 等多久，合起来一秒出多少 token。

### 36:55–38:32　两个 2 从哪里来？

先问谁占地方。第一，参数。数一下词嵌入，数前馈层，再数键、查询、值这些投影，得到参数总数。还是按 BF16，每个参数占两字节。

另一个是 KV 缓存。把一条序列有多少个位置，乘键值头数，乘头的宽度，乘层数。这还不够，要为键和值乘一个 2，再为 BF16 乘一个 2。注意，刚才只算了**一条序列**。一共有 B 条，所以这一份乘 B，再加上权重占的地方。

<section class="lecture-slide rag-ppt" id="bytes" aria-labelledby="bytes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bytes-trace" title="Trace 193 · 只有第二笔要按请求数增加"><img src="assets/trace/cs336-10-s193.webp" width="1620" height="474" alt="讲义事件 193，compute_transformer_performance_stats 第 300 行。只有第二笔要按请求数增加。两张词表、每层三张前馈矩阵、查询和输出投影、键和值投影，先加成参数个数；再乘 2 才是字节。类注释误把 num_params 本身说成字节。每条缓存里的两个 2 则分别是向量种类和字节数。" /></figure>
<span>只有第二笔要按请求数增加 · compute_transformer_performance_stats</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=193" title="打开斯坦福可单步讲义的第 193 号事件（从 0 数）">Trace 193 · L300</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2300" title="从 38:20 打开原片（新标签页，原站可能有声音）" aria-label="从 38:20 打开原片（新标签页，原站可能有声音）"><time>38:20</time></a> · 参数与缓存计算</span></div></header>
<div>
<h4 id="bytes-title">只有第二笔要按请求数增加</h4>
<p>两张词表、每层三张前馈矩阵、查询和输出投影、键和值投影，先加成参数个数；再乘 2 才是字节。类注释误把 num_params 本身说成字节。每条缓存里的两个 2 则分别是向量种类和字节数。</p>
</div>
</div>
</div>
</section>

### 38:32–39:27　每秒有几轮，和每秒有几个词

那延迟呢？按前面那个重叠假设，时间就花在 HBM 和片上 SRAM 之间把这些参数和状态搬来搬去。拿刚才那一大笔字节除以带宽，得到一轮要多少秒。

吞吐把延迟倒过来……还有件事，这一轮是同时在生成 B 个 token。每一条看到的是它等一个 token 用的秒数，整个系统按每秒产出的 token 算，倒过来以后还得乘 B。

<section class="lecture-slide rag-ppt" id="rate" aria-labelledby="rate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rate-trace" title="Trace 195 · 一条多一个，整批多 B 个"><img src="assets/trace/cs336-10-s195.webp" width="1620" height="312" alt="讲义事件 195，compute_transformer_performance_stats 第 306 行。一条多一个，整批多 B 个。memory 在上一行是两类数据的容量。在这里又被当作每轮读一次的字节量，这是模型假设，不是容量和带宽天然可以互换。吞吐要用一整轮的 B 除以这一轮的秒数。" /></figure>
<span>一条多一个，整批多 B 个 · compute_transformer_performance_stats</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=195" title="打开斯坦福可单步讲义的第 195 号事件（从 0 数）">Trace 195 · L306</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2350" title="从 39:10 打开原片（新标签页，原站可能有声音）" aria-label="从 39:10 打开原片（新标签页，原站可能有声音）"><time>39:10</time></a> · 时长与吞吐代码</span></div></header>
<div>
<h4 id="rate-title">一条多一个，整批多 B 个</h4>
<p>memory 在上一行是两类数据的容量。在这里又被当作每轮读一次的字节量，这是模型假设，不是容量和带宽天然可以互换。吞吐要用一整轮的 B 除以这一轮的秒数。</p>
</div>
</div>
</div>
</section>

### 39:27–41:35　看符号结果，先别急着指定 B

好，把配置代进去。参数大约 130 亿，这点先对上了，毕竟名字就叫 13B。再看内存：有一项大约是 8 亿 3 千 8 百多万乘 B，还有一项不跟 B 走。前一项是缓存，后一项是参数个数的两倍。

<section class="lecture-slide rag-ppt" id="affine" aria-labelledby="affine-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="affine-trace" title="Trace 199 · 每增加一条，读量多 838,860,800 字节"><img src="assets/trace/cs336-10-s199.webp" width="1620" height="582" alt="讲义事件 199，compute_transformer_performance_stats 第 312 行。每增加一条，读量多 838,860,800 字节。先看 memory 的常数 26,030,899,200，它对应 13,015,449,600 个参数。latency 把两项都除以带宽；throughput 虽然被符号系统改写过，仍然是 B 除以延迟。" /></figure>
<span>每增加一条，读量多 838,860,800 字节 · compute_transformer_performance_stats</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=199" title="打开斯坦福可单步讲义的第 199 号事件（从 0 数）">Trace 199 · L312</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2440" title="从 40:40 打开原片（新标签页，原站可能有声音）" aria-label="从 40:40 打开原片（新标签页，原站可能有声音）"><time>40:40</time></a> · 四项符号输出</span></div></header>
<div>
<h4 id="affine-title">每增加一条，读量多 838,860,800 字节</h4>
<p>先看 memory 的常数 26,030,899,200，它对应 13,015,449,600 个参数。latency 把两项都除以带宽；throughput 虽然被符号系统改写过，仍然是 B 除以延迟。</p>
</div>
</div>
</div>
</section>

延迟不过是把这个式子整体缩放一下，形状没变。吞吐有意思些。B 越大，缓存越多，处理一轮就得多搬数据，所以延迟跟着上升。吞吐却先往上走，因为更多请求平摊了加载参数的代价。能一直涨吗？不能，轮次本身也在变慢，吞吐会渐渐靠近一个上限，不可能跑到无穷大。

这儿有问题吗？记住延迟对 B 是条直线。每多一条请求带来一份缓存，还有一笔不随 B 变的参数开销。吞吐的形状就是 B 除以 B 加一个常数，再乘个系数。

### 41:35–42:33　只服务一个人，还是同时服务六十四个人？

往里填几个数。批量是 1 时，每个 token 等大约 0.008 秒，吞吐大约每秒 124 个。现在把批量往上调。看到没有？延迟上去了，吞吐也上去了。一个是变坏，一个是变好。

<section class="lecture-slide rag-ppt" id="bus" aria-labelledby="bus-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bus-trace" title="Trace 203 · 8.02 毫秒和 23.80 毫秒都是每轮的估计"><img src="assets/trace/cs336-10-s203.webp" width="1620" height="798" alt="讲义事件 203，throughput_and_latency 第 345 行。8.02 毫秒和 23.80 毫秒都是每轮的估计。先看 b1：这一轮只生成一个，约 124.68 token/s。再看 b64：同一用户等得久了一些，但一轮生成 64 个，合起来约 2,689.48 token/s。第二组光权重和 KV 就约 79.72 GB，离 80 GB 不远了。" /></figure>
<span>8.02 毫秒和 23.80 毫秒都是每轮的估计 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=203" title="打开斯坦福可单步讲义的第 203 号事件（从 0 数）">Trace 203 · L345</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2530" title="从 42:10 打开原片（新标签页，原站可能有声音）" aria-label="从 42:10 打开原片（新标签页，原站可能有声音）"><time>42:10</time></a> · 第一个和第二个批量的输出</span></div></header>
<div>
<h4 id="bus-title">8.02 毫秒和 23.80 毫秒都是每轮的估计</h4>
<p>先看 b1：这一轮只生成一个，约 124.68 token/s。再看 b64：同一用户等得久了一些，但一轮生成 64 个，合起来约 2,689.48 token/s。第二组光权重和 KV 就约 79.72 GB，离 80 GB 不远了。</p>
</div>
</div>
</div>
</section>

挺有意思，平时我们只说想把它变快，现在这两个“快”居然可以朝相反方向走。你该往哪边调批量，得看你要的到底是哪一种。

### 42:33–43:30　要是手上有一大堆文档，就把批量再加四倍？

假设是批量处理，最想要高吞吐。再加。延迟更差了，对，吞吐也更好了。但这次真正的问题是内存不够。光是要装下这些缓存，就会超过 H100 的容量。换 B200，也许能再大一些，终究还有个上限。

<section class="lecture-slide rag-ppt" id="too-large" aria-labelledby="too-large-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="too-large-trace" title="Trace 205 · 符号函数会给出数字，不负责让它装进显存"><img src="assets/trace/cs336-10-s205.webp" width="1620" height="744" alt="讲义事件 205，throughput_and_latency 第 349 行。符号函数会给出数字，不负责让它装进显存。批量 256 算出约 240.78 GB，已经超过 80 GB。下方的断言检查的是“确实超过”。即使窗口还列出 71.87 毫秒和约 3,562 token/s，也不能据此说这块卡完成了这次运行。" /></figure>
<span>符号函数会给出数字，不负责让它装进显存 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=205" title="打开斯坦福可单步讲义的第 205 号事件（从 0 数）">Trace 205 · L349</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2570" title="从 42:50 打开原片（新标签页，原站可能有声音）" aria-label="从 42:50 打开原片（新标签页，原站可能有声音）"><time>42:50</time></a> · 第三组输出与容量检查</span></div></header>
<div>
<h4 id="too-large-title">符号函数会给出数字，不负责让它装进显存</h4>
<p>批量 256 算出约 240.78 GB，已经超过 80 GB。下方的断言检查的是“确实超过”。即使窗口还列出 71.87 毫秒和约 3,562 token/s，也不能据此说这块卡完成了这次运行。</p>
</div>
</div>
</div>
</section>

所以你甚至到不了刚才那条渐近线。很可能先撞到容量限制，而且越往后，再添一批请求换来的吞吐增量也越来越少。

### 43:30–44:30　为什么坐巴士的个人要多等？

批量增加，得读写更多 KV。你是其中一条请求，也要等同一批的工作做完。想想坐巴士：先等，等完了才走。个人等待并不短；要论一次能运走多少人，巴士很在行。我们的模型参数也一样，装进来一次，替好多条序列一起做事。

<section class="lecture-slide rag-ppt" id="tradeoff" aria-labelledby="tradeoff-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tradeoff-trace" title="Trace 215 · 这一次只动了批量"><img src="assets/trace/cs336-10-s215.webp" width="1620" height="474" alt="讲义事件 215，throughput_and_latency 第 361 行。这一次只动了批量。固定模型、每条序列的长度和硬件，比较一次解码。把“个人要等”和“合起来产出”分成两行。等会儿换成减少缓存读量这个旋钮，两者就不一定冲突了。" /></figure>
<span>这一次只动了批量 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=215" title="打开斯坦福可单步讲义的第 215 号事件（从 0 数）">Trace 215 · L361</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2670" title="从 44:30 打开原片（新标签页，原站可能有声音）" aria-label="从 44:30 打开原片（新标签页，原站可能有声音）"><time>44:30</time></a> · 大小批量对照</span></div></header>
<div>
<h4 id="tradeoff-title">这一次只动了批量</h4>
<p>固定模型、每条序列的长度和硬件，比较一次解码。把“个人要等”和“合起来产出”分成两行。等会儿换成减少缓存读量这个旋钮，两者就不一定冲突了。</p>
</div>
</div>
</div>
</section>

再确认一下，小批量，单人等得少，总吞吐低。大批量，吞吐好，单人等得久。

### 44:30–44:58　把整个模型多放几份呢？

推理还有一个方向是并行。可以把模型切开，分到多台设备上。今天不仔细讲，有兴趣可以读 Scaling Book 讲推理那一章。先想最简单的情形：干脆启动 M 份模型。各走各的，单条延迟不变，吞吐可以变成 M 倍。

<section class="lecture-slide rag-ppt" id="replicas" aria-labelledby="replicas-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="replicas-trace" title="Trace 216 · 复制不是把同一条回答切成 M 段"><img src="assets/trace/cs336-10-s216.webp" width="1620" height="312" alt="讲义事件 216，throughput_and_latency 第 363 行。复制不是把同一条回答切成 M 段。这句话假设每个副本有足够的独立资源和可分给它的工作。若把同一模型或同一份 KV 拆到设备之间，新的数据交换也要计时。" /></figure>
<span>复制不是把同一条回答切成 M 段 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=216" title="打开斯坦福可单步讲义的第 216 号事件（从 0 数）">Trace 216 · L363</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2690" title="从 44:50 打开原片（新标签页，原站可能有声音）" aria-label="从 44:50 打开原片（新标签页，原站可能有声音）"><time>44:50</time></a> · 复制与切分两行</span></div></header>
<div>
<h4 id="replicas-title">复制不是把同一条回答切成 M 段</h4>
<p>这句话假设每个副本有足够的独立资源和可分给它的工作。若把同一模型或同一份 KV 拆到设备之间，新的数据交换也要计时。</p>
</div>
</div>
</div>
</section>

### 44:58–45:47　刚才那几组延迟，能回答首个词要等多久吗？

还落下一项，首 token 时间。它主要看预填。预填结束，就已经可以开始给出结果了。所以想早点看到第一个 token，可以考虑预填用小一些的批量；要把后续吞吐做高，生成时可以凑大一些的批。吞吐和延迟怎么互相牵制，大家还有问题吗？

<section class="lecture-slide rag-ppt" id="ttft" aria-labelledby="ttft-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ttft-trace" title="Trace 220 · 别把第一段等待记到后面每一轮上"><img src="assets/trace/cs336-10-s220.webp" width="1620" height="366" alt="讲义事件 220，throughput_and_latency 第 368 行。别把第一段等待记到后面每一轮上。这里从模型开始处理谈起。实际服务从用户提交开始计时，还要加上排队、分词和传输等时间。前面的每轮读量公式没有包含这些项目。" /></figure>
<span>别把第一段等待记到后面每一轮上 · throughput_and_latency</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=220" title="打开斯坦福可单步讲义的第 220 号事件（从 0 数）">Trace 220 · L368</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a> · 首词与生成的批量建议</span></div></header>
<div>
<h4 id="ttft-title">别把第一段等待记到后面每一轮上</h4>
<p>这里从模型开始处理谈起。实际服务从用户提交开始计时，还要加上排队、分词和传输等时间。前面的每轮读量公式没有包含这些项目。</p>
</div>
</div>
</div>
</section>

## 少存一些东西，模型还答得好吗？

### 45:47–46:56　当缓存比参数还大

现在我们有了一套想问题的办法，能从算术强度、吞吐、延迟去看推理。那怎么把它加快？选择相当多，从改模型架构，一直到纯系统优化，中间还有许多办法。这也是推理有意思的地方。

讲到这里，大家大概已经被我反复提醒够了：瓶颈是内存，而 KV 缓存很占地方。请求多到一定程度，它占的地方甚至比参数还大。那就从它开刀。不过要小心，别在这个过程中把准确率损失得太多。

<section class="lecture-slide rag-ppt" id="lossy" aria-labelledby="lossy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="lossy-trace" title="Trace 227 · 少读了多少，答得怎样，要分两次看"><img src="assets/trace/cs336-10-s227.webp" width="1620" height="312" alt="讲义事件 227，reduce_kv_cache_size 第 374 行。少读了多少，答得怎样，要分两次看。前半节的算式可以估算少存多少、少搬多少。它不能证明改过的模型在同一批题上还会答对。接下来每种改动都得面对第二个问题。" /></figure>
<span>少读了多少，答得怎样，要分两次看 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=227" title="打开斯坦福可单步讲义的第 227 号事件（从 0 数）">Trace 227 · L374</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a> · 缩小 KV 的目标</span></div></header>
<div>
<h4 id="lossy-title">少读了多少，答得怎样，要分两次看</h4>
<p>前半节的算式可以估算少存多少、少搬多少。它不能证明改过的模型在同一批题上还会答对。接下来每种改动都得面对第二个问题。</p>
</div>
</div>
</div>
</section>

### 46:56–47:54　先不减少提问的人，减少可供查阅的记录

分组查询注意力 GQA 我们见过。普通多头注意力里，每个位置，每个头有自己的查询、键和值。换成分组查询，查询的数目不变，组数少一些，每组算一套键和值。按刚才说定的符号，K 数的是组。

<section class="lecture-slide rag-ppt" id="gqa" aria-labelledby="gqa-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gqa-trace" title="Trace 229 · 从下面的蓝条往上数"><img src="assets/trace/cs336-10-s229.webp" width="1620" height="756" alt="讲义事件 229，reduce_kv_cache_size 第 377 行。从下面的蓝条往上数。三幅图各有 8 个查询头，键值组分别是 8、4、1。连到同一套键值的查询仍然各自打分。这幅示意图里的头数不是刚才那台 40 头模型的配置。" /></figure>
<span>从下面的蓝条往上数 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=229" title="打开斯坦福可单步讲义的第 229 号事件（从 0 数）">Trace 229 · L377</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2840" title="从 47:20 打开原片（新标签页，原站可能有声音）" aria-label="从 47:20 打开原片（新标签页，原站可能有声音）"><time>47:20</time></a> · 三种头的连接图</span></div></header>
<div>
<h4 id="gqa-title">从下面的蓝条往上数</h4>
<p>三幅图各有 8 个查询头，键值组分别是 8、4、1。连到同一套键值的查询仍然各自打分。这幅示意图里的头数不是刚才那台 40 头模型的配置。</p>
</div>
</div>
</div>
</section>

一头一组，K 等于 N，就是 MHA，没有节省。另一个极端，K 等于 1，叫多查询注意力 MQA。这个极端我不太看好。中间有没有一个地方，既比较快，质量又能接受？

### 47:54–49:00　看曲线时先确认横轴是什么

这是 2023 年引入 GQA 的论文里的图。看每个样本花多长时间，这跟延迟、吞吐都有关。全多头那边很高。从 K 等于 1 开始，时间少很多；把 K 逐渐往上加，到 8 还不错。继续加，到后面时间就明显上去了。

<section class="lecture-slide rag-ppt" id="gqa-time" aria-labelledby="gqa-time-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gqa-time-trace" title="Trace 235 · 横轴是组数，不是并发请求数"><img src="assets/trace/cs336-10-s235.webp" width="1620" height="1032" alt="讲义事件 235，reduce_kv_cache_size 第 384 行。横轴是组数，不是并发请求数。蓝线往右是增加可独立使用的 KV 组，最右落到多头参照线上。纵轴是每样本秒数，不是前面算的一轮逐词延迟。讲者对 MQA 的评价很强，不能据此推出没人使用它，或从这张时间图推出质量优劣。" /></figure>
<span>横轴是组数，不是并发请求数 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=235" title="打开斯坦福可单步讲义的第 235 号事件（从 0 数）">Trace 235 · L384</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2900" title="从 48:20 打开原片（新标签页，原站可能有声音）" aria-label="从 48:20 打开原片（新标签页，原站可能有声音）"><time>48:20</time></a> · 每样本时间曲线</span></div></header>
<div>
<h4 id="gqa-time-title">横轴是组数，不是并发请求数</h4>
<p>蓝线往右是增加可独立使用的 KV 组，最右落到多头参照线上。纵轴是每样本秒数，不是前面算的一轮逐词延迟。讲者对 MQA 的评价很强，不能据此推出没人使用它，或从这张时间图推出质量优劣。</p>
</div>
</div>
</div>
</section>

为什么延迟、吞吐会变好？给每个位置存的缓存缩到了原来的 K/N。既然现在主要是在等数据，把要搬的东西减掉，就是加速的机会。

### 49:00–50:02　同样是 64 条请求，把 40 组换成 8 组

回到熟悉的 Llama 配置。起点是 K 等于 N，没有……说准确点，是普通多头，没有减少键和值。批量取 64。刚才我们已经见过它的吞吐和延迟了。现在改成五个查询头共用一套键值。内存一下子就小了很多，结果是延迟改善，吞吐也改善。

<section class="lecture-slide rag-ppt" id="gqa-same" aria-labelledby="gqa-same-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gqa-same-trace" title="Trace 242 · 先固定 B，只看两行 latency"><img src="assets/trace/cs336-10-s242.webp" width="1620" height="1068" alt="讲义事件 242，reduce_kv_cache_size 第 396 行。先固定 B，只看两行 latency。K 从 40 到 8，估计总量从 79.72 降到 33.41 GB，单步从 23.80 降到 9.97 毫秒，吞吐从约 2,689 到 6,417 token/s。参数个数也因投影缩窄而变了。底下那句 Worse latency 和上面的 out 相抵触。" /></figure>
<span>先固定 B，只看两行 latency · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=242" title="打开斯坦福可单步讲义的第 242 号事件（从 0 数）">Trace 242 · L396</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=2980" title="从 49:40 打开原片（新标签页，原站可能有声音）" aria-label="从 49:40 打开原片（新标签页，原站可能有声音）"><time>49:40</time></a> · 两个 K 值的结果并列</span></div></header>
<div>
<h4 id="gqa-same-title">先固定 B，只看两行 latency</h4>
<p>K 从 40 到 8，估计总量从 79.72 降到 33.41 GB，单步从 23.80 降到 9.97 毫秒，吞吐从约 2,689 到 6,417 token/s。参数个数也因投影缩窄而变了。底下那句 Worse latency 和上面的 out 相抵触。</p>
</div>
</div>
</div>
</section>

可见延迟和吞吐不总是对着干。确实把读量减下来，两项可以一起变好。刚才让两者产生张力的，主要是**批量**。

> **原件冲突 · 49:36–49:59**　讲者说两项都改善。4 月 29 日与课后版的 Trace 243 却都把这一次延迟写作变差。按两次保存值，等待变短；这与下一次把批量调大的比较不同。

### 50:02–50:52　把腾出来的地方用来扩大批量

好，现在再把批量往上调一调。原来 256 放不下对吧？这次，账面上放得下了。因为批量加大，延迟受了些损失，不过吞吐也上去了。实际调的时候这两个参数可以一起玩。先缩小 KV，用空出来的地方扩批量，再选一个你接受的取舍。

<section class="lecture-slide rag-ppt" id="gqa-more" aria-labelledby="gqa-more-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gqa-more-trace" title="Trace 245 · 这次不改 K，改回 256 条"><img src="assets/trace/cs336-10-s245.webp" width="1620" height="636" alt="讲义事件 245，reduce_kv_cache_size 第 401 行。这次不改 K，改回 256 条。现在是 65.63 GB，约 19.59 毫秒一轮，合计约 13,068 token/s。和上一步的 9.97 毫秒相比确实变慢。批量四倍，吞吐只约为两倍；不能把口头的增长描述理解成严格正比。两组都没有计入工作区。" /></figure>
<span>这次不改 K，改回 256 条 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=245" title="打开斯坦福可单步讲义的第 245 号事件（从 0 数）">Trace 245 · L401</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a> · 第三组配置出现</span></div></header>
<div>
<h4 id="gqa-more-title">这次不改 K，改回 256 条</h4>
<p>现在是 65.63 GB，约 19.59 毫秒一轮，合计约 13,068 token/s。和上一步的 9.97 毫秒相比确实变慢。批量四倍，吞吐只约为两倍；不能把口头的增长描述理解成严格正比。两组都没有计入工作区。</p>
</div>
</div>
</div>
</section>

### 50:52–51:33　算术能算读量，不能算准确率

做完这种可能损失信息的改动，最后一定要查准确率。这篇论文里，时间好看，在一组评测上结果也挺好。不过看到准确率，得留一点怀疑。这是一个特定模型的结果。等一下看 DeepSeek 的论文，你会看到也有损失的情形。不是单靠数学能推出的东西，都得留个心眼。

<section class="lecture-slide rag-ppt" id="gqa-score" aria-labelledby="gqa-score-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gqa-score-trace" title="Trace 248 · 先找同为 XXL 的两行"><img src="assets/trace/cs336-10-s248.webp" width="1620" height="474" alt="讲义事件 248，reduce_kv_cache_size 第 405 行。先找同为 XXL 的两行。MHA-XXL 与 GQA-8-XXL 的平均列分别是 47.2 与 47.1，时间列是 1.51 与 0.28 秒。平均接近不表示每一列都相同；也别拿较小的 Large 那一行当作同规模对照。" /></figure>
<span>先找同为 XXL 的两行 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=248" title="打开斯坦福可单步讲义的第 248 号事件（从 0 数）">Trace 248 · L405</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3080" title="从 51:20 打开原片（新标签页，原站可能有声音）" aria-label="从 51:20 打开原片（新标签页，原站可能有声音）"><time>51:20</time></a> · 多任务结果表</span></div></header>
<div>
<h4 id="gqa-score-title">先找同为 XXL 的两行</h4>
<p>MHA-XXL 与 GQA-8-XXL 的平均列分别是 47.2 与 47.1，时间列是 1.51 与 0.28 秒。平均接近不表示每一列都相同；也别拿较小的 Large 那一行当作同规模对照。</p>
</div>
</div>
</div>
</section>

### 51:33–53:14　不一定要删头，也可以先把记录压窄

说到 DeepSeek，这里是另一条缩缓存的路。普通多头有相应的查询、键和值。GQA 减的是每个词……让我换个说法，减的是键和值的套数。现在看多头潜在注意力 MLA。可以仍然需要那么多套键和值，却不直接把展开的东西都存下来。

<section class="lecture-slide rag-ppt" id="mla" aria-labelledby="mla-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mla-trace" title="Trace 250 · 认准斜线填充的部分"><img src="assets/trace/cs336-10-s250.webp" width="1620" height="583" alt="讲义事件 250，reduce_kv_cache_size 第 408 行。认准斜线填充的部分。斜线标的是推理时要留下来的状态。左边按头保留，中间几种减少套数，最右边先存右侧一条压缩表示，再通过投影提供多头需要的内容。蓝色查询不在历史缓存里。" /></figure>
<span>认准斜线填充的部分 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=250" title="打开斯坦福可单步讲义的第 250 号事件（从 0 数）">Trace 250 · L408</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3130" title="从 52:10 打开原片（新标签页，原站可能有声音）" aria-label="从 52:10 打开原片（新标签页，原站可能有声音）"><time>52:10</time></a> · 四类缓存对照</span></div></header>
<div>
<h4 id="mla-title">认准斜线填充的部分</h4>
<p>斜线标的是推理时要留下来的状态。左边按头保留，中间几种减少套数，最右边先存右侧一条压缩表示，再通过投影提供多头需要的内容。蓝色查询不在历史缓存里。</p>
</div>
</div>
</div>
</section>

通常怎么得到键和值？从一个位置的激活出发，分别乘一张矩阵得到 K，再乘另一张得到 V。铺开常常有 N 乘 H 那么宽，跟模型宽度一个量级，很大。现在先把激活投影到 C 维。DeepSeek-V2 的例子，从一万六千左右压到 512，压得很厉害。再从这份压缩表示得到 K 和 V。要存的就只是那份小的，什么时候要用，再把需要的东西算出来。

### 53:14–53:52　为什么压到 512 以后还没算完？

这里有个麻烦，旋转位置编码 RoPE 和这个压缩做法不能直接配在一起。于是又加出一段维度专门处理位置。即便加回来，节省仍然很可观。在搬运缓存占主导的那一段，你把缓存做小，延迟和吞吐就跟着改善。到某个点之前，关系可以相当直接。

<section class="lecture-slide rag-ppt" id="rope-part" aria-labelledby="rope-part-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rope-part-trace" title="Trace 254 · 512 之外，还要留 64"><img src="assets/trace/cs336-10-s254.webp" width="1620" height="636" alt="讲义事件 254，reduce_kv_cache_size 第 412 行。512 之外，还要留 64。固定讲义用 16,384 作展开宽度的参照，给出内容 512、位置 64，合计 576。不是给每个头各放一份 576，也不能把它直接当成整机加速比。重建或重排投影有自己的代价。" /></figure>
<span>512 之外，还要留 64 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=254" title="打开斯坦福可单步讲义的第 254 号事件（从 0 数）">Trace 254 · L412</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3220" title="从 53:40 打开原片（新标签页，原站可能有声音）" aria-label="从 53:40 打开原片（新标签页，原站可能有声音）"><time>53:40</time></a> · 潜向量和位置项</span></div></header>
<div>
<h4 id="rope-part-title">512 之外，还要留 64</h4>
<p>固定讲义用 16,384 作展开宽度的参照，给出内容 512、位置 64，合计 576。不是给每个头各放一份 576，也不能把它直接当成整机加速比。重建或重排投影有自己的代价。</p>
</div>
</div>
</div>
</section>

> **编者注 · 53:19**　字幕把 RoPE 的作用对象说到键和值。常见 RoPE 旋转的是查询和键；这里的困难是带位置的变换妨碍直接合并投影，不是说 MLA 绝不能使用位置编码。参见[第 4 讲](#/c/stanford-cs336-2026/lec/lec04?v=notes)。

### 53:52–54:47　两张表里缺了同一列吗？

再查质量。看，这组结果和前面 GQA 那篇的结论有点紧张。这里是 MHA，这里是 GQA，这一列的数要小些。

<section class="lecture-slide rag-ppt" id="dense-table" aria-labelledby="dense-table-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dense-table-trace" title="Trace 258 · 先比较稠密 7B 的两列"><img src="assets/trace/cs336-10-s258.webp" width="1620" height="696" alt="讲义事件 258，reduce_kv_cache_size 第 417 行。先比较稠密 7B 的两列。同看 5-shot MMLU，8 组的 GQA 一列是 41.2，MHA 是 45.2。模型和评测已经换过，不能据这四分推翻前一张表里的某个具体测量。" /></figure>
<span>先比较稠密 7B 的两列 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=258" title="打开斯坦福可单步讲义的第 258 号事件（从 0 数）">Trace 258 · L417</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3260" title="从 54:20 打开原片（新标签页，原站可能有声音）" aria-label="从 54:20 打开原片（新标签页，原站可能有声音）"><time>54:20</time></a> · 第 8 表</span></div></header>
<div>
<h4 id="dense-table-title">先比较稠密 7B 的两列</h4>
<p>同看 5-shot MMLU，8 组的 GQA 一列是 41.2，MHA 是 45.2。模型和评测已经换过，不能据这四分推翻前一张表里的某个具体测量。</p>
</div>
</div>
</div>
</section>

他们的 MLA 呢？甚至比 MHA 好一点。姑且说差不多吧。这两列要好于……等一下，这张表里没有 GQA，得回上一张才看得见。

<section class="lecture-slide rag-ppt" id="moe-table" aria-labelledby="moe-table-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="moe-table-trace" title="Trace 260 · 这次是两对 MoE，不再是刚才的稠密模型"><img src="assets/trace/cs336-10-s260.webp" width="1620" height="650" alt="讲义事件 260，reduce_kv_cache_size 第 419 行。这次是两对 MoE，不再是刚才的稠密模型。小模型一对、大模型一对，各比 MHA 和 MLA。大模型每 token 的缓存元素数一行是 860.2K 对 34.6K，不是字节数。小模型的 C-Eval 列也有反向变化。两张表拼起来并没有一个同配置的三方对照。" /></figure>
<span>这次是两对 MoE，不再是刚才的稠密模型 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=260" title="打开斯坦福可单步讲义的第 260 号事件（从 0 数）">Trace 260 · L419</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a> · 第 9 表</span></div></header>
<div>
<h4 id="moe-table-title">这次是两对 MoE，不再是刚才的稠密模型</h4>
<p>小模型一对、大模型一对，各比 MHA 和 MLA。大模型每 token 的缓存元素数一行是 860.2K 对 34.6K，不是字节数。小模型的 C-Eval 列也有反向变化。两张表拼起来并没有一个同配置的三方对照。</p>
</div>
</div>
</div>
</section>

### 54:47–55:30　问答：直接把模型维度降下来会怎样？

**同学**　和直接减少模型的维度比起来，这样做怎么样？

**Liang**　好问题。这几组消融里没有这个比较。我猜，直接缩模型宽度会更差，因为你不分青红皂白，什么都一起缩了。这些办法的窍门，恰恰在于找到模型里哪些地方经得起挤一挤。能不能事先就确定？我觉得未必。得多做些实验，看哪里真的行。

### 55:30–56:53　让上一层替这一层留一份记录

还有一个办法，叫跨层注意力 CLA。本来每一层都有自己的键和值。现在只挑一部分层算 KV，轮到这一层的时候，就用前面那一层的缓存。

<section class="lecture-slide rag-ppt" id="cla" aria-labelledby="cla-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cla-trace" title="Trace 262 · 红线不是残差，它把键和值送到了后一个模块"><img src="assets/trace/cs336-10-s262.webp" width="1620" height="1626" alt="讲义事件 262，reduce_kv_cache_size 第 422 行。红线不是残差，它把键和值送到了后一个模块。对照两边的红色 KV 投影框。左边两个块各有一个，右边下方算一份，沿红线供上方注意力再用。上方仍有自己的查询投影，不能把这一层的注意力也一并省掉。" /></figure>
<span>红线不是残差，它把键和值送到了后一个模块 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=262" title="打开斯坦福可单步讲义的第 262 号事件（从 0 数）">Trace 262 · L422</a><span>讲义原图，预览未见同屏</span></div></header>
<div>
<h4 id="cla-title">红线不是残差，它把键和值送到了后一个模块</h4>
<p>对照两边的红色 KV 投影框。左边两个块各有一个，右边下方算一份，沿红线供上方注意力再用。上方仍有自己的查询投影，不能把这一层的注意力也一并省掉。</p>
</div>
</div>
</div>
</section>

GQA 是跨头共享，这里是跨层共享。那篇论文把能得到的折中画在一起，说可以把帕累托前沿往外推。什么意思？对一种方法，你总可以调 K，调头宽，扫出好几种缓存大小。说到头宽，这也和刚才问缩模型维度的事有点关系。把跨层共享添进来，有些点就更划算了。

<section class="lecture-slide rag-ppt" id="cla-front" aria-labelledby="cla-front-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cla-front-trace" title="Trace 265 · 先定缓存预算，再向下找点"><img src="assets/trace/cs336-10-s265.webp" width="1620" height="1296" alt="讲义事件 265，reduce_kv_cache_size 第 425 行。先定缓存预算，再向下找点。横轴是每个 token 的缓存字节，采用对数刻度；纵轴是验证困惑度，低一些更好。看相近横坐标上红点和蓝点谁更低。不能读成任意红点都胜过所有蓝点，图里也没有直接测每秒出词数。" /></figure>
<span>先定缓存预算，再向下找点 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=265" title="打开斯坦福可单步讲义的第 265 号事件（从 0 数）">Trace 265 · L425</a><span>讲义原图，预览未见同屏</span></div></header>
<div>
<h4 id="cla-front-title">先定缓存预算，再向下找点</h4>
<p>横轴是每个 token 的缓存字节，采用对数刻度；纵轴是验证困惑度，低一些更好。看相近横坐标上红点和蓝点谁更低。不能读成任意红点都胜过所有蓝点，图里也没有直接测每秒出词数。</p>
</div>
</div>
</div>
</section>

### 56:53–59:12　只留近处的，消息还能走多远？

我们这么一路很快地看下来，再加一种老而自然的想法：局部注意力，或者叫滑动窗口注意力。完整注意力有一张边长等于序列长度的方表。生成每个词的时候，我能不能只看最近若干个位置？往后走一格，这段范围也跟着走一格。

<section class="lecture-slide rag-ppt" id="window" aria-labelledby="window-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="window-trace" title="Trace 267 · 从整张表到一条带，再到稀疏连接"><img src="assets/trace/cs336-10-s267.webp" width="1620" height="496" alt="讲义事件 267，reduce_kv_cache_size 第 428 行。从整张表到一条带，再到稀疏连接。深色格表示允许交互的连接。前两幅对照全连接和相邻窗口；后两幅分别把取样点拉开、把某些全局位置与局部带合起来。图展示连接模式，自回归生成还得排除未来位置。" /></figure>
<span>从整张表到一条带，再到稀疏连接 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=267" title="打开斯坦福可单步讲义的第 267 号事件（从 0 数）">Trace 267 · L428</a><span>讲义原图，预览未见同屏</span></div></header>
<div>
<h4 id="window-title">从整张表到一条带，再到稀疏连接</h4>
<p>深色格表示允许交互的连接。前两幅对照全连接和相邻窗口；后两幅分别把取样点拉开、把某些全局位置与局部带合起来。图展示连接模式，自回归生成还得排除未来位置。</p>
</div>
</div>
</div>
</section>

这样，缓存就不用随着整条序列一直长。批量和其他那些维度当然还在，但固定宽度的窗口装满以后，再写多长也只需保留这段。做长上下文时这很诱人。实际能传来信息的距离又不只这么短：有很多层，下一层看的那些位置，在上一层也读过更早的位置，消息就能一层层传过来。

还可以花点心思，不必在近处密密地全取，可以间隔着取。或者既有一段本地窗口，又让它看到某些固定的全局点。

代价呢？准确率还是可能受影响。表达能力受了限制，没有免费的午餐，这顿饭也许还挺贵。于是大家把局部和全局交错起来，有的层做完整注意力，有的层只看近处。缓存省掉一部分，在质量和速度之间找平衡。

> **画面与符号**　55:00 至 62:20 的十秒抽样都是讲台。上面跨层、曲线、滑窗三幅按对应讲义事件放置，不推定它们在录像中的切换时间。讲者口头用 K 表示最近多少个词，这里不是前面说的 KV 组数。

### 59:12–60:38　问答：混合模型中，滑窗和递推状态各留得住什么？

**同学**　做混合模型，换成一种线性时间的做法，跟放一个滑动窗口相比，取舍在哪里？

**Liang**　你问的是线性注意力和滑窗注意力吧？今天不专讲线性注意力，简单说一下。有一类方法不逐个存历史 KV，而是把到现在为止的历史压进一份表示。最粗略地想，把各步的贡献不断加进一个向量里。那它占的地方当然也不随序列长度增加。

还可以做得复杂些，用门控、DeltaNet、Mamba 这样的机制，尽量既压缩，又别忘得太厉害。拿它们替换滑窗，有人得到了不错的结果。也不一定非得二选一。完整注意力、滑窗、线性注意力可以放在一起，各自在捕捉不同的东西。

要是你关心很近的地方，想保留高分辨率的细节，滑窗很合适。如果想要一份对前面许多事情的大致概括，另一种也许更好。

> **术语辨析**　提问字幕写作 linear time invariant，讲者转述成 linear attention，后续又谈递推模型。这里保留问题怎样被理解，不把三者当作同义词。把贡献“加进一个向量”是口头直觉，不是所有线性注意力的状态形状或更新公式。

### 60:38–62:18　追问：上下文越长，就越该压成一个状态吗？

**同学**　那如果是一句特别长的上下文，你会觉得用这种注意力更好吗？

**Liang**　长上下文时，线性注意力会更好吗？还是有代价。想象“大海捞针”那种题，给了你一段很长的上下文，得找回某个细节。硬把整个历史挤进很小一份状态，信息会丢，到时候可能就取不出来了。

**同学**　我的感觉是，大家用混合架构，总会保留一些能看很远的注意力。我想弄清楚的，是余下那些层用滑窗，或者换成 Mamba、DeltaNet 这样的层，有什么代表性的差别。用 DeltaNet 会一直更好吗？

**Liang**　也许我会说，Mamba、DeltaNet 能做的事更多一些。你可以想想，Mamba 在递推时能看上一步的状态，大概能表达滑窗里某些方面的行为。从这个意义上说，线性注意力以及它的扩展或许有更多可发挥的余地。滑窗这件事一旦规定下来，就……

**现场**　62:15.970–62:16.470 有一小段不可辨。讲者应了一声，转到下一张图。这里没有得出哪一种在所有任务上都更好的结论。

### 62:18–63:44　先把若干个位置压成一个，再决定读哪几个

再很快地看一下 DeepSeek。他们一直在试不同的注意力。刚才看过把键值表示压窄的 MLA，这里还有压缩稀疏注意力、DeepSeek 稀疏注意力、重度压缩注意力。缩写这么多，我也总记不住哪个是哪一个。直接看图。

<section class="lecture-slide rag-ppt" id="sparse" aria-labelledby="sparse-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sparse-trace" title="Trace 275 · 先沿小箭头选块，再沿大箭头读内容"><img src="assets/trace/cs336-10-s275.webp" width="1620" height="922" alt="讲义事件 275，reduce_kv_cache_size 第 437 行。先沿小箭头选块，再沿大箭头读内容。下方长排是历史位置，左侧保留近邻窗口。中间先压缩，虚线框用较轻的查询和索引键给候选打分，选出靠前的一部分。顶端把选中的压缩记录和局部记录接起来。图没有为所有压缩方案各画一套独立流程。" /></figure>
<span>先沿小箭头选块，再沿大箭头读内容 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=275" title="打开斯坦福可单步讲义的第 275 号事件（从 0 数）">Trace 275 · L437</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3790" title="从 63:10 打开原片（新标签页，原站可能有声音）" aria-label="从 63:10 打开原片（新标签页，原站可能有声音）"><time>63:10</time></a> · 压缩条、索引支路和窗口支路</span></div></header>
<div>
<h4 id="sparse-title">先沿小箭头选块，再沿大箭头读内容</h4>
<p>下方长排是历史位置，左侧保留近邻窗口。中间先压缩，虚线框用较轻的查询和索引键给候选打分，选出靠前的一部分。顶端把选中的压缩记录和局部记录接起来。图没有为所有压缩方案各画一套独立流程。</p>
</div>
</div>
</div>
</section>

平常你有一串 KV 词元，另一边是这次查询的词元。压缩这一步，每 m 个合为一个。稀疏这一步，又从里面挑出一部分。怎么挑？另算一些轻量的查询和键，做一次小得多的注意力，得到索引分数。先很快地判断值得保留哪些，再真正用它们。还可以再压得更厉害。时间关系，先到这里。

### 63:44–64:29　从头、从层、从长度，还是换一种生成方式？

目标还是那个：减少缓存。前面说过，推理往往卡在内存这里，所以希望把节省换成更好的吞吐和延迟，又不要丢掉准确率。你可以在头数、每个头的维度、层间共享上做文章，也可以让一部分层只看局部。线性注意力刚才也聊到了。还有别的路，比如用扩散模型，不按普通自回归方式逐个生成，也有机会快得多。

<section class="lecture-slide rag-ppt" id="axes-recap" aria-labelledby="axes-recap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="axes-recap-trace" title="Trace 283 · 问清楚是少存几套，还是少看几个位置"><img src="assets/trace/cs336-10-s283.webp" width="1620" height="528" alt="讲义事件 283，reduce_kv_cache_size 第 446 行。问清楚是少存几套，还是少看几个位置。同样叫缩缓存，分组与跨层改变存多少套，低维表示改变每套多宽，滑窗改变保留多长。换成递推状态甚至可能不再逐项保留过去的位置。" /></figure>
<span>问清楚是少存几套，还是少看几个位置 · reduce_kv_cache_size</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=283" title="打开斯坦福可单步讲义的第 283 号事件（从 0 数）">Trace 283 · L446</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3860" title="从 64:20 打开原片（新标签页，原站可能有声音）" aria-label="从 64:20 打开原片（新标签页，原站可能有声音）"><time>64:20</time></a> · 结构方法小结</span></div></header>
<div>
<h4 id="axes-recap-title">问清楚是少存几套，还是少看几个位置</h4>
<p>同样叫缩缓存，分组与跨层改变存多少套，低维表示改变每套多宽，滑窗改变保留多长。换成递推状态甚至可能不再逐项保留过去的位置。</p>
</div>
</div>
</div>
</section>

## 减少位数和删掉部件，是同一种省法吗？

### 64:29–65:11　表示一个数要花几位？

再讲几个重要的办法。量化与其说改架构，不如说是从系统角度想办法把东西变小。把数字的精度降下来，少用一些内存。既然在等内存，我们当然希望延迟和吞吐表现更好。不过还得担心准确率。有很多档可以选，从 BF16 一直到 INT4。

<section class="lecture-slide rag-ppt" id="rounding" aria-labelledby="rounding-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rounding-trace" title="Trace 294 · 把 5.2342 映射成整数，再还原"><img src="assets/trace/cs336-10-s294.webp" width="1620" height="636" alt="讲义事件 294，quantization 第 459 行。把 5.2342 映射成整数，再还原。讲义变量按 0.1 的步长和零点 4 计算。除以步长、取整再加 4 得到 56；减 4 乘回步长得到 5.2。这个小数例子见于讲义，字幕没有逐行口算，不能当成课堂实测的误差统计。" /></figure>
<span>把 5.2342 映射成整数，再还原 · quantization</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=294" title="打开斯坦福可单步讲义的第 294 号事件（从 0 数）">Trace 294 · L459</a><span>原片 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3897" title="从 64:57 打开原片（新标签页，原站可能有声音）" aria-label="从 64:57 打开原片（新标签页，原站可能有声音）"><time>64:57</time></a> · 反量化代码，结果见讲义保存值</span></div></header>
<div>
<h4 id="rounding-title">把 5.2342 映射成整数，再还原</h4>
<p>讲义变量按 0.1 的步长和零点 4 计算。除以步长、取整再加 4 得到 56；减 4 乘回步长得到 5.2。这个小数例子见于讲义，字幕没有逐行口算，不能当成课堂实测的误差统计。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="rounding-code" aria-labelledby="rounding-code-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rounding-code-original" title="课堂截图 · 64:57 · 高亮停在反量化公式上"><img src="assets/screen/cs336-10-t3897.webp" width="1920" height="1080" alt="64:57 课堂截图：高亮停在反量化公式上。顺着上面的三行读，输入是 5.2342，步长是 0.1，零点是 4。最后一行先减去零点，再乘步长。画面能确认公式与输入，56 和 5.2 则是上面讲义记录里的中间值与结果。" /></figure>
<span>高亮停在反量化公式上</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3897" title="从 64:57 打开原片（新标签页，原站可能有声音）" aria-label="从 64:57 打开原片（新标签页，原站可能有声音）"><time>64:57</time></a></div></header>
<div>
<h4 id="rounding-code-title">高亮停在反量化公式上</h4>
<p>顺着上面的三行读，输入是 5.2342，步长是 0.1，零点是 4。最后一行先减去零点，再乘步长。画面能确认公式与输入，56 和 5.2 则是上面讲义记录里的中间值与结果。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="bits" aria-labelledby="bits-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bits-trace" title="Trace 295 · 同样八位，浮点和整数怎么分配不同"><img src="assets/trace/cs336-10-s295.webp" width="1620" height="762" alt="讲义事件 295，quantization 第 461 行。同样八位，浮点和整数怎么分配不同。先看总格数，再看符号、指数和有效数的划分。图中第二行是 FP16，讲述也提到了 BF16，两者位宽相同但分法不同。整数没有浮点指数。不能用这张图给所有八位格式指定同一个可表示范围。" /></figure>
<span>同样八位，浮点和整数怎么分配不同 · quantization</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=295" title="打开斯坦福可单步讲义的第 295 号事件（从 0 数）">Trace 295 · L461</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）" aria-label="从 65:00 打开原片（新标签页，原站可能有声音）"><time>65:00</time></a> · 数值格式条形图</span></div></header>
<div>
<h4 id="bits-title">同样八位，浮点和整数怎么分配不同</h4>
<p>先看总格数，再看符号、指数和有效数的划分。图中第二行是 FP16，讲述也提到了 BF16，两者位宽相同但分法不同。整数没有浮点指数。不能用这张图给所有八位格式指定同一个可表示范围。</p>
</div>
</div>
</div>
</section>

> **措辞 · 64:48**　字幕和 Trace 288 都出现了 higher latency。若延迟以秒计，越高就是等得越久。结合前面设定的目标，这里按改善表现理解，不把它当作节省内存必然加速的证明。

### 65:11–66:37　先让模型习惯误差，还是等训练完再修？

如果担心量化把模型弄坏，有一种办法是训练时就把这件事考虑进去。前向的时候，先量化，再反量化，相当于让训练过程不断碰到这种误差。权重可以学着适应它，通常会好一些。这叫量化感知训练，QAT。缺点是得付大规模训练的钱。

另一条更常见也往往便宜得多的路，先训练好模型，再做量化。这叫训练后量化，PTQ。最直接的做法，按层或者按张量，用样本确定步长和零点，各自量化。这样做效果往往不够好。

<section class="lecture-slide rag-ppt" id="calibrate" aria-labelledby="calibrate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="calibrate-trace" title="Trace 309 · 差别在什么时候还能调整权重"><img src="assets/trace/cs336-10-s309.webp" width="1620" height="744" alt="讲义事件 309，quantization 第 478 行。差别在什么时候还能调整权重。上半段把近似带入训练；下半段拿样本做校准。最后一行的 GPTQ 还考虑量化造成的误差，利用曲率信息去调整尚未量化的权重。" /></figure>
<span>差别在什么时候还能调整权重 · quantization</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=309" title="打开斯坦福可单步讲义的第 309 号事件（从 0 数）">Trace 309 · L478</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a> · QAT、PTQ 和 GPTQ</span></div></header>
<div>
<h4 id="calibrate-title">差别在什么时候还能调整权重</h4>
<p>上半段把近似带入训练；下半段拿样本做校准。最后一行的 GPTQ 还考虑量化造成的误差，利用曲率信息去调整尚未量化的权重。</p>
</div>
</div>
</div>
</section>

比如 GPTQ，用一些 Hessian 信息，一层层量化。你知道现在这一步引入了误差，就在那些还没有量化的权重上作些补偿。

### 66:37–67:39　重要的是权重大，还是碰到它的输入大？

再精细一点，考虑激活。观察到有些激活通道的数值比较大，那么跟这些通道相乘的权重就更值得保护。不妨多给它们一点精度。

看这张图。一张 FP16 的权重表，要量化到比如 INT3。先看和它相乘的激活，这几列是一些通道，其中有些常常很大。那就想办法给相应的权重留高一些的精度，比方说保留 FP16，别的还是三位整数。只保护少数重要通道。

<section class="lecture-slide rag-ppt" id="awq" aria-labelledby="awq-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="awq-trace" title="Trace 317 · 讲者指的是中图，右图还有一步"><img src="assets/trace/cs336-10-s317.webp" width="1620" height="528" alt="讲义事件 317，quantization 第 487 行。讲者指的是中图，右图还有一步。左边直接舍入。中间根据激活找重要权重，少数保留 FP16，图上明确标出混合精度的硬件效率问题。右边是量化前先缩放权重，仍用统一低位表示。不能把课堂对中图的讲解当成 AWQ 最终方案的完整定义。" /></figure>
<span>讲者指的是中图，右图还有一步 · quantization</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=317" title="打开斯坦福可单步讲义的第 317 号事件（从 0 数）">Trace 317 · L487</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4030" title="从 67:10 打开原片（新标签页，原站可能有声音）" aria-label="从 67:10 打开原片（新标签页，原站可能有声音）"><time>67:10</time></a> · 三种权重处理并排</span></div></header>
<div>
<h4 id="awq-title">讲者指的是中图，右图还有一步</h4>
<p>左边直接舍入。中间根据激活找重要权重，少数保留 FP16，图上明确标出混合精度的硬件效率问题。右边是量化前先缩放权重，仍用统一低位表示。不能把课堂对中图的讲解当成 AWQ 最终方案的完整定义。</p>
</div>
</div>
</div>
</section>

### 67:39–68:52　从大模型上拆掉一些东西，再把它修好

还有剪枝。拿一个大模型，硬拆掉一些部件，再修。办法听上去粗糙，居然挺管用。看 NVIDIA 的这篇工作。第一步要估计不同部件的重要性，把最值得保留的挑出来。然后拿掉一些隐藏单元，甚至整层。

<section class="lecture-slide rag-ppt" id="prune" aria-labelledby="prune-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prune-trace" title="Trace 324 · 按箭头从左上绕一圈"><img src="assets/trace/cs336-10-s324.webp" width="1620" height="806" alt="讲义事件 324，model_pruning 第 495 行。按箭头从左上绕一圈。在校准数据上给头、通道等部件估重要性，重排后裁去一部分。左下的小结构还不是终点，要用原模型指导它继续训练。讲义附的校准样本数是 1,024，不是方法要求的固定数目。" /></figure>
<span>按箭头从左上绕一圈 · model_pruning</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=324" title="打开斯坦福可单步讲义的第 324 号事件（从 0 数）">Trace 324 · L495</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4100" title="从 68:20 打开原片（新标签页，原站可能有声音）" aria-label="从 68:20 打开原片（新标签页，原站可能有声音）"><time>68:20</time></a> · 排序、裁剪、蒸馏循环</span></div></header>
<div>
<h4 id="prune-title">按箭头从左上绕一圈</h4>
<p>在校准数据上给头、通道等部件估重要性，重排后裁去一部分。左下的小结构还不是终点，要用原模型指导它继续训练。讲义附的校准样本数是 1,024，不是方法要求的固定数目。</p>
</div>
</div>
</div>
</section>

现在手上又有一个模型了，不过大概不太好用。怎么办？继续在你真正关心的数据或任务上训练一段，把它修回来。从一个角度看，这是用训练去换一个成本更低、可以少存状态的模型，只不过起点是一个好模型留下来的部件。

### 68:52–69:16　15B 缩到 8B，横轴是什么？

这里的结果还不错。他们把一个 15B 模型做到 8B，准确率没掉太多，而为了完成这次转换要用来训练的量小了不少。

<section class="lecture-slide rag-ppt" id="prune-result" aria-labelledby="prune-result-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prune-result-trace" title="Trace 330 · 沿绿色虚线看起点和裁剪后的点"><img src="assets/trace/cs336-10-s330.webp" width="1620" height="1385" alt="讲义事件 330，model_pruning 第 502 行。沿绿色虚线看起点和裁剪后的点。纵轴是 MMLU 分数，横轴用训练的万亿 token 数表示代价。绿色虚线从 Nemotron-4 15B 走向 Minitron。不要把图上与另一个模型的训练成本比较读成推理每步加速，也不要忘了起点已经训练过。" /></figure>
<span>沿绿色虚线看起点和裁剪后的点 · model_pruning</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=330" title="打开斯坦福可单步讲义的第 330 号事件（从 0 数）">Trace 330 · L502</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4150" title="从 69:10 打开原片（新标签页，原站可能有声音）" aria-label="从 69:10 打开原片（新标签页，原站可能有声音）"><time>69:10</time></a> · MMLU 与训练量</span></div></header>
<div>
<h4 id="prune-result-title">沿绿色虚线看起点和裁剪后的点</h4>
<p>纵轴是 MMLU 分数，横轴用训练的万亿 token 数表示代价。绿色虚线从 Nemotron-4 15B 走向 Minitron。不要把图上与另一个模型的训练成本比较读成推理每步加速，也不要忘了起点已经训练过。</p>
</div>
</div>
</div>
</section>

### 69:16–69:54　从头练，还是从旧模型凑一个起点？

小结一下。我们一直想做的，是别损失太多准确率，又把推理弄得便宜一些。主要可以从参数或者 KV 缓存下手。定一套更快的架构，从头把它训练好，是一种方案。也可以先定好更快的架构，再从原来那个结构都不一定相同的模型里拆零件，拼一台怪模怪样的机器，然后用蒸馏把它修好。

<section class="lecture-slide rag-ppt" id="repair" aria-labelledby="repair-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="repair-trace" title="Trace 339 · 两条路都得先说清新模型是什么"><img src="assets/trace/cs336-10-s339.webp" width="1620" height="582" alt="讲义事件 339，main 第 41 行。两条路都得先说清新模型是什么。一条路直接训练新模型。另一条用旧模型的部分权重初始化，再让小模型学习原模型的行为。不能把训练后的效果算到单独删除层这一步上。" /></figure>
<span>两条路都得先说清新模型是什么 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=339" title="打开斯坦福可单步讲义的第 339 号事件（从 0 数）">Trace 339 · L41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4190" title="从 69:50 打开原片（新标签页，原站可能有声音）" aria-label="从 69:50 打开原片（新标签页，原站可能有声音）"><time>69:50</time></a> · 两条训练路线</span></div></header>
<div>
<h4 id="repair-title">两条路都得先说清新模型是什么</h4>
<p>一条路直接训练新模型。另一条用旧模型的部分权重初始化，再让小模型学习原模型的行为。不能把训练后的效果算到单独删除层这一步上。</p>
</div>
</div>
</div>
</section>

### 69:54–71:43　问答：一直等于 100 的神经元也算重要吗？

<section id="constant-question" tabindex="-1" aria-label="关于重要性和恒定激活的提问" style="scroll-margin-top:4.5rem"><p><strong>同学</strong>　能再讲讲怎么区分哪些层重要、哪些不重要吗？</p></section>

**Liang**　一般会拿一组校准样本，让输入走过模型，看激活的大小。有些单元几乎死掉了，响应接近 0。反过来，数值大的会想把它留下。这是大致想法。

**同学**　为什么激活大就有关系呢？要是它只是一直都很大呢？

**Liang**　你是问，要是所有激活都很大？通常这是个经验观察，有一些通道显著大于别的通道。要不是这样，这些方法就未必起作用。模型碰巧训练成了这个样子，我们就能利用它。

**同学**　我说的是某一个神经元，在**所有样本上都等于 100**。这一定说明它有意义吗？说不定是训练留下的某种现象，我……

> **缺词 · 71:16.810–71:20.330**　这句末尾一部分不可辨，不能据回答补写问题。

**Liang**　哦，我明白了。一个神经元总是 100。那还可以看方差之类的量。就算一直是 100，你也不能直接删掉，删了整个计算可能都会不对。要是均值高、方差小，说不定有办法把这一项当成偏置合进去。

## 能并行检查，为什么还要一个个猜？

### 71:43–72:26　如果不肯牺牲大模型的分布

再很快地讲一个点子。前面那些有损的做法能把缓存压得很小，可能也损害准确率。现在换一种，我觉得很漂亮，叫投机采样，也叫投机解码。

回忆一下，预填的时候，序列里的词已经给了你，你可以并行编码，而且还会得到那些位置上的概率。这个工作适合把计算用起来，很快。自己从头往下生成就不一样，一步一个。换句话说，**你给我一段话，让我判断它有多合适，比让我自己逐个词写出来容易得多。**

<section class="lecture-slide rag-ppt" id="check" aria-labelledby="check-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="check-trace" title="Trace 346 · 只利用已知位置，不让模型看到未来"><img src="assets/trace/cs336-10-s346.webp" width="1620" height="420" alt="讲义事件 346，speculative_sampling 第 511 行。只利用已知位置，不让模型看到未来。有了候选，目标模型就知道要送进去的输入，可以同时给各个前缀之后的候选算分。较早的位置仍然只看自己的前缀。能并行求分不等于能不经检查全部收下。" /></figure>
<span>只利用已知位置，不让模型看到未来 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=346" title="打开斯坦福可单步讲义的第 346 号事件（从 0 数）">Trace 346 · L511</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4340" title="从 72:20 打开原片（新标签页，原站可能有声音）" aria-label="从 72:20 打开原片（新标签页，原站可能有声音）"><time>72:20</time></a> · 预填和逐个生成对照</span></div></header>
<div>
<h4 id="check-title">只利用已知位置，不让模型看到未来</h4>
<p>有了候选，目标模型就知道要送进去的输入，可以同时给各个前缀之后的候选算分。较早的位置仍然只看自己的前缀。能并行求分不等于能不经检查全部收下。</p>
</div>
</div>
</div>
</section>

### 72:26–73:11　小模型先写四个，大模型一次读完

就利用这个不对称。找一个便宜的草稿模型 p，让它先猜几个，比方说四个。再把这些词交给我们真正想用的那个大模型 q，让它看一遍，决定哪些收、哪些不收。

这里要配得合适。小模型也受内存限制，也得逐个生成，但它小，逐个来还不算太贵。目标模型又大又贵，可我们交给它的工作正好是一批已经给定的位置，可以并排处理，也就未必那么贵了。

### 73:11–73:51　演示：为什么有时一下出来好几个？

这段演示把两种做法放在一起。只用大模型，一个词一个词吐，进展很慢。换成投机解码，看下面，小模型先往前跑了一截，写出一串候选，然后大模型来审。这样有时能一下交付好几个，过一会儿又来一批。

<section class="lecture-slide rag-ppt" id="burst" aria-labelledby="burst-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="burst-trace" title="Trace 350 · 演示在录像里，讲义这一步是入口"><img src="assets/trace/cs336-10-s350.webp" width="1620" height="450" alt="讲义事件 350，speculative_sampling 第 516 行。演示在录像里，讲义这一步是入口。上方是普通逐词生成，下面是先提议再检查。73:20、73:30、73:40、73:50 的预览能看见两条进度不同的输出。这里排的是讲义文字和演示链接名；下面三张截图来自课上播放的演示。" /></figure>
<span>演示在录像里，讲义这一步是入口 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=350" title="打开斯坦福可单步讲义的第 350 号事件（从 0 数）">Trace 350 · L516</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4410" title="从 73:30 打开原片（新标签页，原站可能有声音）" aria-label="从 73:30 打开原片（新标签页，原站可能有声音）"><time>73:30</time></a> · 录像正在放上下两路的独立演示</span></div></header>
<div>
<h4 id="burst-title">演示在录像里，讲义这一步是入口</h4>
<p>上方是普通逐词生成，下面是先提议再检查。73:20、73:30、73:40、73:50 的预览能看见两条进度不同的输出。这里排的是讲义文字和演示链接名；下面三张截图来自课上播放的演示。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="draft-proposal" aria-labelledby="draft-proposal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="draft-proposal-original" title="课堂截图 · 73:30 · 黄色的一截还只是草稿"><img src="assets/screen/cs336-10-t4410.webp" width="1920" height="1080" alt="73:30 课堂截图：黄色的一截还只是草稿。上面一行是普通解码，下面一行是投机解码。下方已经写到秋叶开始变色，黄色部分是小模型一次提出的后续文字。先记住这句话怎样开头，再看下一帧。" /></figure>
<span>黄色的一截还只是草稿</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4410" title="从 73:30 打开原片（新标签页，原站可能有声音）" aria-label="从 73:30 打开原片（新标签页，原站可能有声音）"><time>73:30</time></a></div></header>
<div>
<h4 id="draft-proposal-title">黄色的一截还只是草稿</h4>
<p>上面一行是普通解码，下面一行是投机解码。下方已经写到秋叶开始变色，黄色部分是小模型一次提出的后续文字。先记住这句话怎样开头，再看下一帧。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="draft-revision" aria-labelledby="draft-revision-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="draft-revision-original" title="课堂截图 · 73:40 · 刚才那串黄色文字并没有全部留下"><img src="assets/screen/cs336-10-t4420.webp" width="1920" height="1080" alt="73:40 课堂截图：刚才那串黄色文字并没有全部留下。下行在第一句话之后改成了 I love seeing…，而不是刚才提议的 The leaves start…。草稿往前写了多少，与最终收下多少，是两件事。此刻新的一段黄色文字已经出现在句末。" /></figure>
<span>刚才那串黄色文字并没有全部留下</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4420" title="从 73:40 打开原片（新标签页，原站可能有声音）" aria-label="从 73:40 打开原片（新标签页，原站可能有声音）"><time>73:40</time></a></div></header>
<div>
<h4 id="draft-revision-title">刚才那串黄色文字并没有全部留下</h4>
<p>下行在第一句话之后改成了 I love seeing…，而不是刚才提议的 The leaves start…。草稿往前写了多少，与最终收下多少，是两件事。此刻新的一段黄色文字已经出现在句末。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="draft-finished" aria-labelledby="draft-finished-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="draft-finished-original" title="课堂截图 · 73:50 · 下行已到句末，上行还在继续"><img src="assets/screen/cs336-10-t4430.webp" width="1920" height="1080" alt="73:50 课堂截图：下行已到句末，上行还在继续。下面的结尾已经不再标黄，上面仍在逐个补词。这几帧用于看候选、改写和交付的区别。这是课堂播放的示意动画，不能用课堂时间差计算模型加速比。" /></figure>
<span>下行已到句末，上行还在继续</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4430" title="从 73:50 打开原片（新标签页，原站可能有声音）" aria-label="从 73:50 打开原片（新标签页，原站可能有声音）"><time>73:50</time></a></div></header>
<div>
<h4 id="draft-finished-title">下行已到句末，上行还在继续</h4>
<p>下面的结尾已经不再标黄，上面仍在逐个补词。这几帧用于看候选、改写和交付的区别。这是课堂播放的示意动画，不能用课堂时间差计算模型加速比。</p>
</div>
</div>
</div>
</section>

### 73:51–75:20　不收下一个候选时，到底要抽什么？

差不多同时出了几篇讲投机解码的论文，这里是一篇给的算法。设先向前看 K 个位置。从 p 抽 K 个词，还是按自回归顺序抽。拿到这一串以后，让 q 并行计算这些位置的分数。现在要用一点概率，判断接不接受。

<section class="lecture-slide rag-ppt" id="accept" aria-labelledby="accept-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="accept-trace" title="Trace 352 · 先并行算 K 加 1 组分数，再按顺序检查"><img src="assets/trace/cs336-10-s352.webp" width="1620" height="1234" alt="讲义事件 352，speculative_sampling 第 519 行。先并行算 K 加 1 组分数，再按顺序检查。这里 K 是候选长度。对同一条已接受的前缀，拿目标概率 q 除以提议概率 p，和 1 取较小值。拒绝时按目标多出来的那部分概率重抽并退出内层循环；如果全接受，最后一组分数还可以再抽一个词。" /></figure>
<span>先并行算 K 加 1 组分数，再按顺序检查 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=352" title="打开斯坦福可单步讲义的第 352 号事件（从 0 数）">Trace 352 · L519</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4460" title="从 74:20 打开原片（新标签页，原站可能有声音）" aria-label="从 74:20 打开原片（新标签页，原站可能有声音）"><time>74:20</time></a> · 算法第 2 框</span></div></header>
<div>
<h4 id="accept-title">先并行算 K 加 1 组分数，再按顺序检查</h4>
<p>这里 K 是候选长度。对同一条已接受的前缀，拿目标概率 q 除以提议概率 p，和 1 取较小值。拒绝时按目标多出来的那部分概率重抽并退出内层循环；如果全接受，最后一组分数还可以再抽一个词。</p>
</div>
</div>
</div>
</section>

接受的概率是 1 和 q/p 两者里的小值。目标模型给这个词的概率比小模型大很多，那当然愿意收；到了 1 以后就不用再加。要是拒绝了呢？从这里这个残差分布采样，然后退出这一串检查。

这很像拒绝采样。普通拒绝采样有时一拒绝，这一回什么也没拿到，还要再来。这里即使第一枚就被拒了，也会拿到一个修正的样本。而且可以保证，最后拿到的是目标模型分布的精确样本。

### 75:20–75:40　讲义写了两词证明，课堂跳过

这个简短的证明我就跳过了。用的基本是和拒绝采样一样的概率推理，算出来确实是目标分布。

<section class="lecture-slide rag-ppt" id="residual" aria-labelledby="residual-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="residual-trace" title="Trace 361 · 这一行少写了“归一化后”"><img src="assets/trace/cs336-10-s361.webp" width="1620" height="558" alt="讲义事件 361，speculative_sampling 第 529 行。这一行少写了“归一化后”。假设小模型给 A 太多、给 B 太少。逐项取 q 减 p 的正部，只有 B 还缺质量；除以缺口之和，才得到图中的 [0, 1]。这些行出现在讲义与预览中，不表示讲者逐行证明过。" /></figure>
<span>这一行少写了“归一化后” · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=361" title="打开斯坦福可单步讲义的第 361 号事件（从 0 数）">Trace 361 · L529</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4530" title="从 75:30 打开原片（新标签页，原站可能有声音）" aria-label="从 75:30 打开原片（新标签页，原站可能有声音）"><time>75:30</time></a> · 屏幕出现两词例与概率等式</span></div></header>
<div>
<h4 id="residual-title">这一行少写了“归一化后”</h4>
<p>假设小模型给 A 太多、给 B 太少。逐项取 q 减 p 的正部，只有 B 还缺质量；除以缺口之和，才得到图中的 [0, 1]。这些行出现在讲义与预览中，不表示讲者逐行证明过。</p>
</div>
</div>
</div>
</section>

> **编者补充**　[把十份概率真的挪一次](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=mass)，可以检查为什么不能拒绝之后直接再按 q 采一次。

### 75:40–76:04　草稿越长越好吗？

早期论文已经看到速度上的收益。不过草稿太短，用不好目标模型那一侧的批处理；太长呢，又更容易中途遭到拒绝，后面的活白干了。这个例子里，三四个左右是一个不错的位置。

<section class="lecture-slide rag-ppt" id="sample-bench" aria-labelledby="sample-bench-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sample-bench-trace" title="Trace 365 · 表上先找 batch 为 1，候选数为 4"><img src="assets/trace/cs336-10-s365.webp" width="1620" height="752" alt="讲义事件 365，speculative_sampling 第 534 行。表上先找 batch 为 1，候选数为 4。这是讲义引用的 Chinchilla 表，不是刚才演示的计时。XSum 分核采样和贪心两组，HumanEval 另列。后者的 14.1 和 5.73 毫秒相除约 2.46。XSum 首组显示 14.1、7.52 与 1.92 倍，前两项直接相除约 1.88，不强行把三项说成相等。" /></figure>
<span>表上先找 batch 为 1，候选数为 4 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=365" title="打开斯坦福可单步讲义的第 365 号事件（从 0 数）">Trace 365 · L534</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4540" title="从 75:40 打开原片（新标签页，原站可能有声音）" aria-label="从 75:40 打开原片（新标签页，原站可能有声音）"><time>75:40</time></a> · 投机与普通采样的对照表</span></div></header>
<div>
<h4 id="sample-bench-title">表上先找 batch 为 1，候选数为 4</h4>
<p>这是讲义引用的 Chinchilla 表，不是刚才演示的计时。XSum 分核采样和贪心两组，HumanEval 另列。后者的 14.1 和 5.73 毫秒相除约 2.46。XSum 首组显示 14.1、7.52 与 1.92 倍，前两项直接相除约 1.88，不强行把三项说成相等。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="lookahead" aria-labelledby="lookahead-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="lookahead-trace" title="Trace 366 · 左图看生成整段的时间，右图只看一轮"><img src="assets/trace/cs336-10-s366.webp" width="1620" height="796" alt="讲义事件 366，speculative_sampling 第 535 行。左图看生成整段的时间，右图只看一轮。横轴是草稿长度。往右走，单轮耗时增加，中图接受率降低。左图 XSum 在三四个附近较低，HumanEval 在图示范围内还继续下降。因此三四个不是两条曲线共有的最优解。" /></figure>
<span>左图看生成整段的时间，右图只看一轮 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=366" title="打开斯坦福可单步讲义的第 366 号事件（从 0 数）">Trace 366 · L535</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4550" title="从 75:50 打开原片（新标签页，原站可能有声音）" aria-label="从 75:50 打开原片（新标签页，原站可能有声音）"><time>75:50</time></a> · 三条统计曲线</span></div></header>
<div>
<h4 id="lookahead-title">左图看生成整段的时间，右图只看一轮</h4>
<p>横轴是草稿长度。往右走，单轮耗时增加，中图接受率降低。左图 XSum 在三四个附近较低，HumanEval 在图示范围内还继续下降。因此三四个不是两条曲线共有的最优解。</p>
</div>
</div>
</div>
</section>

### 76:04–76:55　没修到能独立上线的小模型，还能做什么？

草稿模型通常远比目标模型小，又希望它跟目标尽量接近。那你自然会想到蒸馏。刚才那一大套做法就全接上了：想办法给模型减负、缩缓存。如果减完以后你很满意，直接拿来服务就好。如果没那么满意，它至少还有机会当草稿模型，让主模型在后面把关。

投机解码这几年已经有很多改进原始做法的工作，今天就不展开了。

<section class="lecture-slide rag-ppt" id="draft-models" aria-labelledby="draft-models-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="draft-models-trace" title="Trace 374 · 讲者略过的扩展，先辨认谁在产生候选"><img src="assets/trace/cs336-10-s374.webp" width="1620" height="670" alt="讲义事件 374，speculative_sampling 第 545 行。讲者略过的扩展，先辨认谁在产生候选。左上是较小模型逐个草拟，左下的 Medusa 画了多个预测头，右下 EAGLE 还接入了特征。这里是讲义列出的方向，不是说本堂课验证了这些训练方法，或它们有同样的速度和概率保证。" /></figure>
<span>讲者略过的扩展，先辨认谁在产生候选 · speculative_sampling</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=374" title="打开斯坦福可单步讲义的第 374 号事件（从 0 数）">Trace 374 · L545</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4610" title="从 76:50 打开原片（新标签页，原站可能有声音）" aria-label="从 76:50 打开原片（新标签页，原站可能有声音）"><time>76:50</time></a> · 几种提议路径的图</span></div></header>
<div>
<h4 id="draft-models-title">讲者略过的扩展，先辨认谁在产生候选</h4>
<p>左上是较小模型逐个草拟，左下的 Medusa 画了多个预测头，右下 EAGLE 还接入了特征。这里是讲义列出的方向，不是说本堂课验证了这些训练方法，或它们有同样的速度和概率保证。</p>
</div>
</div>
</div>
</section>

## 一批人不会同时来，也不会同时走

### 76:55–77:29　先别把用户想成一块长方形的数据

最后很快讲讲动态负载。你在运营一个网站，用户上来跟模型聊天。到达时间不同，有些人共享一部分前缀，各自的长短也不一样。很难再像训练时那样，手边正好有一整块齐齐整整的 token。

### 77:29–78:34　每生成一轮，就有一次换人的机会

早期有个叫 Orca 的系统，提出了连续批处理的想法。看这里：第一条请求有这么长的前缀，现在正生成这一个词。这是第二条，接着第三条、第四条。每条前缀长度不同，排起来边缘参差不齐。

<section class="lecture-slide rag-ppt" id="continuous" aria-labelledby="continuous-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="continuous-trace" title="Trace 391 · 先看静态批次里谁提前结束了"><img src="assets/trace/cs336-10-s391.webp" width="1620" height="507" alt="讲义事件 391，continuous_batching 第 559 行。先看静态批次里谁提前结束了。黄色是已知输入，蓝色接着生成，红色标出各行结束。右边第三行到第 5 列已经结束，第二行要走到第 8 列。图画出了原来的空档，不是说图中已经有一条新请求填了进来。" /></figure>
<span>先看静态批次里谁提前结束了 · continuous_batching</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=391" title="打开斯坦福可单步讲义的第 391 号事件（从 0 数）">Trace 391 · L559</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4670" title="从 77:50 打开原片（新标签页，原站可能有声音）" aria-label="从 77:50 打开原片（新标签页，原站可能有声音）"><time>77:50</time></a> · 四行长短不同的请求</span></div></header>
<div>
<h4 id="continuous-title">先看静态批次里谁提前结束了</h4>
<p>黄色是已知输入，蓝色接着生成，红色标出各行结束。右边第三行到第 5 列已经结束，第二行要走到第 8 列。图画出了原来的空档，不是说图中已经有一条新请求填了进来。</p>
</div>
</div>
</div>
</section>

我们一步一步解码。对活跃的每条序列各生成一个词。下一步再各生成一个。哪条结束了，就把它从批里拿出去；有新请求到了，可以把新的放进来，接着走。不用等这一批里最长的那一个也结束。所谓连续，就是这个批的成员在不断更新，旧的完成后离开，新的加进来。

### 78:34–79:34　三条分别长 3、9、5，矩阵怎么拼？

马上有个问题。我们之前的批处理不是都要求形状相同吗？一个张量切开，各片尺寸一样。眼下这条长 3、那条长 9、还有一条长 5，怎么办？

可以选择性地凑批。注意力依赖自己的序列长度。一个是 3 乘 3 的计算，另一个是 9 乘 9 的计算，不好直接当成同样的一片。各按各的序列处理。但非注意力部分，比如占了许多运算的 MLP，就可以把这些位置全接在一起，形成一条大序列，一起送进去。

<section class="lecture-slide rag-ppt" id="selective" aria-labelledby="selective-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="selective-trace" title="Trace 402 · 并成 17 行，不是让三个人互相读"><img src="assets/trace/cs336-10-s402.webp" width="1620" height="528" alt="讲义事件 402，continuous_batching 第 573 行。并成 17 行，不是让三个人互相读。3 加 9 加 5 得到 17，逐位置操作可以共用一张 17 行的输入。注意力要保留序列边界；可以让支持变长的实现一次处理多段，不能取消段间隔离。这里说的是不同长度的有效行，不代表逐词生成每轮要重送全部历史。" /></figure>
<span>并成 17 行，不是让三个人互相读 · continuous_batching</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=402" title="打开斯坦福可单步讲义的第 402 号事件（从 0 数）">Trace 402 · L573</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4770" title="从 79:30 打开原片（新标签页，原站可能有声音）" aria-label="从 79:30 打开原片（新标签页，原站可能有声音）"><time>79:30</time></a> · 选择性批处理的尺寸例</span></div></header>
<div>
<h4 id="selective-title">并成 17 行，不是让三个人互相读</h4>
<p>3 加 9 加 5 得到 17，逐位置操作可以共用一张 17 行的输入。注意力要保留序列边界；可以让支持变长的实现一次处理多段，不能取消段间隔离。这里说的是不同长度的有效行，不代表逐词生成每轮要重送全部历史。</p>
</div>
</div>
</div>
</section>

### 79:34–80:15　KV 到底放在哪儿？

最后一个点子是 PagedAttention，来自最初介绍 vLLM 的那篇论文。现在 vLLM 当然还有很多东西，当初的核心想法是这个。

请求进来了，总得给它的缓存找个地方。这里会有碎片。以前用硬盘的同学可能还记得，隔一阵得给硬盘做一次碎片整理。

### 80:15–80:52　先圈一大片等它慢慢填，哪里会浪费？

你不知道什么时候会停。比如把最多生成的长度设成 1,024，那就得给能一路写到上限的情形留够空间。这一片又不能随便交给别人。实际可能远远没生成那么多，内部就浪费了。再看请求和请求之间，也会有一些小缝，太小了，不好拿来给别的请求用。这是另一种浪费。

<section class="lecture-slide rag-ppt" id="frag" aria-labelledby="frag-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="frag-trace" title="Trace 410 · 白缝、以后会写的格、到结束仍没用的格"><img src="assets/trace/cs336-10-s410.webp" width="1620" height="416" alt="讲义事件 410，paged_attention 第 582 行。白缝、以后会写的格、到结束仍没用的格。图中两块示例的上限分别为 2,048 和 512，不是口头举的 1,024。讲义图把请求内部再细分：后来会用的叫预留，到结束也没用的才是内部碎片。夹在请求之间的是外部碎片。" /></figure>
<span>白缝、以后会写的格、到结束仍没用的格 · paged_attention</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=410" title="打开斯坦福可单步讲义的第 410 号事件（从 0 数）">Trace 410 · L582</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4820" title="从 80:20 打开原片（新标签页，原站可能有声音）" aria-label="从 80:20 打开原片（新标签页，原站可能有声音）"><time>80:20</time></a> · 两段预留和中间空隙</span></div></header>
<div>
<h4 id="frag-title">白缝、以后会写的格、到结束仍没用的格</h4>
<p>图中两块示例的上限分别为 2,048 和 512，不是口头举的 1,024。讲义图把请求内部再细分：后来会用的叫预留，到结束也没用的才是内部碎片。夹在请求之间的是外部碎片。</p>
</div>
</div>
</div>
</section>

### 80:52–81:27　把连续性留给顺序，不强求地址挨着

做系统的人懂操作系统。这个问题以前好像解决过，那就把同样的办法搬来。把一条序列的缓存拆成固定大小的块，物理上可以不挨着。就取这句英文，从 Four 开头，一直读到 forth。每四个词切一块。摆在哪儿都行，但大家按同样大小的块对齐，有了统一单位。

<section class="lecture-slide rag-ppt" id="paging" aria-labelledby="paging-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="paging-trace" title="Trace 416 · 中间那一块并不是序列的开头"><img src="assets/trace/cs336-10-s416.webp" width="1620" height="853" alt="讲义事件 416，paged_attention 第 589 行。中间那一块并不是序列的开头。按逻辑顺序找第 0、1、2 块：前四个词在底下，接着四个在上面，最后两个在中间。查询 forth 要访问所有有效位置，不能把尾部两个空格当成词。这里沿用图里按词示意的切法。" /></figure>
<span>中间那一块并不是序列的开头 · paged_attention</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=416" title="打开斯坦福可单步讲义的第 416 号事件（从 0 数）">Trace 416 · L589</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4880" title="从 81:20 打开原片（新标签页，原站可能有声音）" aria-label="从 81:20 打开原片（新标签页，原站可能有声音）"><time>81:20</time></a> · 查询和三个分散的块</span></div></header>
<div>
<h4 id="paging-title">中间那一块并不是序列的开头</h4>
<p>按逻辑顺序找第 0、1、2 块：前四个词在底下，接着四个在上面，最后两个在中间。查询 forth 要访问所有有效位置，不能把尾部两个空格当成词。这里沿用图里按词示意的切法。</p>
</div>
</div>
</div>
</section>

### 81:27–81:58　在一个池子里交错放置，就是共享了吗？

现在两条请求可以用同一片缓存空间。这一条的块放在这里、这里，另一条的块放在那儿。看，互相穿插。只要有索引，记得清楚各自在什么地方，就没问题。

<section class="lecture-slide rag-ppt" id="pool" aria-labelledby="pool-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pool-trace" title="Trace 418 · 先看黄色请求，再看绿色请求"><img src="assets/trace/cs336-10-s418.webp" width="1620" height="824" alt="讲义事件 418，paged_attention 第 592 行。先看黄色请求，再看绿色请求。黄色 A 按顺序找 7、1、3；绿色 B 找 5、2。它们共用池子，但这里没有一个物理块同时属于两条请求。到后面两张表指向同一个块，才真正省去了一份前缀副本。" /></figure>
<span>先看黄色请求，再看绿色请求 · paged_attention</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=418" title="打开斯坦福可单步讲义的第 418 号事件（从 0 数）">Trace 418 · L592</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4910" title="从 81:50 打开原片（新标签页，原站可能有声音）" aria-label="从 81:50 打开原片（新标签页，原站可能有声音）"><time>81:50</time></a> · 两张逻辑表夹着物理块池</span></div></header>
<div>
<h4 id="pool-title">先看黄色请求，再看绿色请求</h4>
<p>黄色 A 按顺序找 7、1、3；绿色 B 找 5、2。它们共用池子，但这里没有一个物理块同时属于两条请求。到后面两张表指向同一个块，才真正省去了一份前缀副本。</p>
</div>
</div>
</div>
</section>

### 81:58–82:42　系统提示能不能只算一回？

有一类很适合真的共享。很多用户前面都顶着同一段系统提示，那就把系统提示的 KV 算一次，缓存下来。接下来的很多查询都能用，没理由每条请求再算一遍。

<section class="lecture-slide rag-ppt" id="prefix" aria-labelledby="prefix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prefix-trace" title="Trace 420 · 上面相同的指令和示例可共享，下面各算各的"><img src="assets/trace/cs336-10-s420.webp" width="1620" height="761" alt="讲义事件 420，paged_attention 第 595 行。上面相同的指令和示例可共享，下面各算各的。对照两列的颜色。上方是任务前缀，下面才是本次输入与输出。只有前缀的计算条件相同，才可以沿用它的状态；不能只看后面碰巧又出现了同一个词。" /></figure>
<span>上面相同的指令和示例可共享，下面各算各的 · paged_attention</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=420" title="打开斯坦福可单步讲义的第 420 号事件（从 0 数）">Trace 420 · L595</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4940" title="从 82:20 打开原片（新标签页，原站可能有声音）" aria-label="从 82:20 打开原片（新标签页，原站可能有声音）"><time>82:20</time></a> · 两份任务的相同前段</span></div></header>
<div>
<h4 id="prefix-title">上面相同的指令和示例可共享，下面各算各的</h4>
<p>对照两列的颜色。上方是任务前缀，下面才是本次输入与输出。只有前缀的计算条件相同，才可以沿用它的状态；不能只看后面碰巧又出现了同一个词。</p>
</div>
</div>
</div>
</section>

另一类常见应用是同一份提示，我想要多个回答。那同样可以共享提示那一段的缓存，后面才是每个样本自己写的内容。

### 82:42–83:46　两个样本在一块还没填满的地方分叉

就用刚才那句话，写到 our 后面停住。第一块装了开头四个词。接下来那一块已经有 years、ago、our，还差一格。我们从这里采两个样本。能继续共用的部分就留着，如果恰好选了相同的词，直觉上还可以一起往下走；如果选了不同的词，就把块拆开，各自接着写。这是写时复制。能多共享一段前缀就多共享一段。

<section class="lecture-slide rag-ppt" id="fork" aria-labelledby="fork-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fork-trace" title="Trace 424 · 被复制的是块 1，块 7 不动"><img src="assets/trace/cs336-10-s424.webp" width="1620" height="854" alt="讲义事件 424，paged_attention 第 600 行。被复制的是块 1，块 7 不动。A1 要往共享尾部写，先申请物理块 3，从块 1 复制已有内容，改掉 A1 的映射。块 1 的引用数从 2 降至 1。A1 的新词进 3，A2 的新词留在 1。分支写入前就要保证独占，不能先互相覆盖再拆。" /></figure>
<span>被复制的是块 1，块 7 不动 · paged_attention</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=424" title="打开斯坦福可单步讲义的第 424 号事件（从 0 数）">Trace 424 · L600</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=4990" title="从 83:10 打开原片（新标签页，原站可能有声音）" aria-label="从 83:10 打开原片（新标签页，原站可能有声音）"><time>83:10</time></a> · 两条分支与红色复制箭头</span></div></header>
<div>
<h4 id="fork-title">被复制的是块 1，块 7 不动</h4>
<p>A1 要往共享尾部写，先申请物理块 3，从块 1 复制已有内容，改掉 A1 的映射。块 1 的引用数从 2 降至 1。A1 的新词进 3，A2 的新词留在 1。分支写入前就要保证独占，不能先互相覆盖再拆。</p>
</div>
</div>
</div>
</section>

> **编者注**　口头用“采到相同的词”说明共享的可能。论文给的规则看的是谁还引用该块、这一次是否要改写，不保证实现会自动把相同采样结果合并。可在[课程资料的尾块动画](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=cow)里分别走一次复制和写入。

还有很多针对 kernel 的优化，今天没有时间展开。总的思路是把操作系统里管理内存的办法，用来管理推理过程里的这些状态。

### 83:46–85:24　今天为什么这么在意架构？

总结一下。推理很重要，跟训练非常不同。用的是同一个模型，请它做的事却变了，结果很容易受搬数据的速度限制。真要做在线聊天，负载本身还在不停变。

可以量化，设计新架构，剪枝、蒸馏，也可以做投机采样。贯穿今天的想法，是想办法降低缓存等成本，又别太伤准确率。做实际服务还能从系统里借来很多主意，像分页，像投机执行。

<section class="lecture-slide rag-ppt" id="outlook" aria-labelledby="outlook-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="outlook-trace" title="Trace 436 · 每一种节省都要问省的是哪一步"><img src="assets/trace/cs336-10-s436.webp" width="1620" height="582" alt="讲义事件 436，main 第 60 行。每一种节省都要问省的是哪一步。分页省预留和重复副本，投机采样争取少走几轮昂贵的串行生成。后者还可能多用一套草稿模型的状态。不能把课堂总括理解成每一种都减少了 KV 的字节数。" /></figure>
<span>每一种节省都要问省的是哪一步 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_10&amp;step=436" title="打开斯坦福可单步讲义的第 436 号事件（从 0 数）">Trace 436 · L60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=EfM546A79aM&amp;t=5100" title="从 85:00 打开原片（新标签页，原站可能有声音）" aria-label="从 85:00 打开原片（新标签页，原站可能有声音）"><time>85:00</time></a> · 讲义最后的五项小结</span></div></header>
<div>
<h4 id="outlook-title">每一种节省都要问省的是哪一步</h4>
<p>分页省预留和重复副本，投机采样争取少走几轮昂贵的串行生成。后者还可能多用一套草稿模型的状态。不能把课堂总括理解成每一种都减少了 KV 的字节数。</p>
</div>
</div>
</div>
</section>

有一个没来得及深谈、刚才只带到一点的方向，我觉得潜力很大，就是新架构。状态空间模型、线性注意力、扩散，都值得想一想。现在这种注意力的组织方式，和它得一路带着的 KV 缓存，从某个角度说对推理真不友好。如果设计之初就把推理作为目标，也许能打开新的空间。

好，就停在这儿。下次课 Tatsu 回来，接着讲规模定律的第二部分。

> **片尾**　85:20 的预览回到讲台，最后一句字幕止于 85:24.280；到 85:30.000 不再有字幕。

## 哪些时段没有字幕，哪些话只听写了一半？

小节用第一条相关字幕的起点向下取整到秒，接到下一小节；最后一节接到末条字幕的末秒。下表精确到毫秒，编号从 1 数，与从 0 数的讲义事件不是同一套编号。空档只说明没有字幕，不能判断是静音、操作还是漏记。

<details>
<summary>展开首尾与 31 个内部空档，按前一条字幕定位</summary>

| 无字幕区间 | 前一条 | 前后在谈什么 |
| --- | ---: | --- |
| 00:00.000–00:05.320 | 片头 | 片头，第一句之前 |
| 14:19.660–14:22.960 | 279 | 长度 S、T 的区别 → 算术强度热身 |
| 18:31.960–18:34.690 | 355 | 矩阵乘向量的工作量 → 推理时的薄矩阵 |
| 18:56.512–19:03.409 | 363 | 同学请讲者回到 Transformer 图 |
| 19:09.468–19:13.340 | 364 | 询问轴的含义，前后都缺词 |
| 19:17.960–19:22.180 | 365 | 同学询问分组 → 讲者检查 |
| 19:45.150–19:48.010 | 370 | 每个 KV 头配几个查询 → 同学继续说明 |
| 20:24.270–20:27.920 | 384 | 接受分组更正 → 朴素生成 |
| 24:16.310–24:19.960 | 450 | 把新状态并进缓存 → 缓存维度 |
| 24:34.820–24:38.120 | 455 | 向量宽度 H → 预填与生成 |
| 25:12.860–25:22.020 | 468 | 征询缓存问题 → 分析前馈和注意力 |
| 34:46.860–34:57.560 | 623 | 停下来征询问题 → 回到内存瓶颈 |
| 35:03.510–35:07.070 | 625 | 小结 → 推理指标 |
| 35:24.410–35:27.310 | 631 | 内存瓶颈 → 如何用读量估时 |
| 35:58.080–36:00.660 | 642 | 加速器闲置 → 举 Llama 2 的例子 |
| 40:17.430–40:20.850 | 705 | 吞吐表达式 → 随批量的变化 |
| 41:03.980–41:06.600 | 719 | 吞吐不可能无限大 → 征询问题 |
| 41:10.820–41:14.360 | 720 | 征询问题 → 复述直线和渐近关系 |
| 41:31.820–41:35.040 | 726 | 吞吐的分式形状 → 代入批量 |
| 43:27.400–43:30.780 | 760 | 收益递减 → 巴士类比 |
| 44:14.630–44:17.330 | 774 | 共享参数 → 两类批量的取舍 |
| 45:39.420–45:47.830 | 799 | 征询吞吐与延迟问题 → 推理加速 |
| 53:11.850–53:14.390 | 920 | 从潜表示得到键和值 → 位置项 |
| 54:11.040–54:17.680 | 935 | 提及 GQA 结果有差别 → 对照各列 |
| 54:43.740–54:47.080 | 944 | 回看表格 → 缩小模型宽度的提问 |
| 55:59.850–56:05.150 | 967 | 沿用前一层 KV → 跨层与跨头对照 |
| 60:50.240–60:54.140 | 1053 | 复述长上下文追问 → 大海捞针的例子 |
| 65:08.160–65:11.240 | 1134 | 精度选择 → 量化感知训练 |
| 69:13.770–69:16.590 | 1202 | 剪枝修复所用训练量 → 两条训练路线 |
| 73:48.970–73:51.820 | 1295 | 放映投机解码的例子 → 算法 |
| 74:54.390–74:57.690 | 1315 | 按概率接受 → 拒绝时重抽 |
| 81:35.080–81:40.410 | 1442 | 两条请求共用缓存池 → 块交错放置 |
| 85:24.280–85:30.000 | 1509 | 最后一句之后，至片尾 |

</details>

<details>
<summary>展开 7 条带不可辨标记的字幕及术语校读</summary>

| 字幕编号 | 所在整条字幕的区间 | 位置 |
| ---: | --- | --- |
| 363 | 18:51.140–18:56.512 | 分组提问 |
| 364 | 19:03.409–19:09.468 | 分组提问 |
| 371 | 19:48.010–19:54.255 | 分组提问 |
| 372 | 19:54.255–19:59.010 | 分组提问 |
| 373 | 19:59.010–20:06.450 | 分组提问 |
| 1082 | 62:15.970–62:16.470 | 递推状态讨论 |
| 1245 | 71:16.810–71:20.330 | 恒定激活追问 |

表列的是含缺词的整条字幕，不把整条都当作不可辨。19:13 附近的 tables、cubes 与问题不合，不据此另立术语。20:44–23:10 几个英文示例词的拼写、先后在字幕中不一，按讲义箭头解释输入和输出。

结合语境和同讲材料，03:00 前后的 genetic 按智能体语境理解；VLM、BLM 指 vLLM，ienops 指 einops，attaching 依图例读作 batching，HPM 读作 HBM，MAmmoTH 读作矩阵乘 matmul，KB cache 和 69:29 的 CPU cache 按 KV cache，TFRT 按 TTFT。52 分前后几处 deep sea 指 DeepSeek，63:18 的 LiDAR weight 结合图中索引支路按轻量打分理解。以上是文字和图示校读，不是听音判词。

</details>

## 来源、版本与使用说明

- Percy Liang，Stanford CS336 Spring 2026，第 10 讲 *Inference*，日程 2026-04-29。Stanford Online 于 2026-05-11 发布，EfM546A79aM，85:30。按该片 en-US 字幕的 1,509 条非空记录整理可辨讲解、演示与问答，合并口头重复；平台列为非自动字幕，不保证逐句准确。没有独立核音。
- [学校可单步讲义](https://cs336.stanford.edu/lectures/?trace=lecture_10)对应[固定源码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_10.py)及[保存的 437 个事件](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_10.json)，编号 0 至 436。卡片摘排与讲述相关的局部；同一张图回看时不重复。省略号跳过中间行，代码、变量与表内测量分别是讲义内容、公式求值与所引工作的报告，不是本页重跑的结果。
- [4 月 29 日版](https://github.com/stanford-cs336/lectures/blob/060680c053d3988d47d677ea973832843f3cd3a1/lecture_10.py#L114)和[5 月 2 日修订](https://github.com/stanford-cs336/lectures/commit/923e7b0825912a12c4c65cb9222fcb42ac9a8198)：第 48 号事件从 G 组改成 K 组，第 12 号事件换了 DeepSeek-V4 资料链接的表示。9 月 12 日固定快照保留这两处修订，不等同于上课的屏幕。第 243 号事件与延迟结果的矛盾仍在。
- “预览约”取自本片官方预览，每 10 秒抽一张，从 00:00 到 85:20。抽样只定位可见区域，不能保证能读清每个值、复原首次出现时刻或证明全程没有切镜。课堂截图取自 Stanford Online 本讲原片，73 分钟处只截取演示的不同状态，不嵌入演示片。讲义引用的 Scaling Book 图、论文表及第三方例图归各自权利人。
- [本讲笔记](#/c/stanford-cs336-2026/lec/lec10?v=notes)把用户时钟和显存读量分开计算；[PagedAttention 指定章节中译与图解](#/c/stanford-cs336-2026/lec/lec10?v=materials)单独讨论论文的算法及实验，不是课堂逐字记录。
