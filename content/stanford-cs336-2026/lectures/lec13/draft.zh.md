---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 13 · Data (Sources, Datasets) · 5 月 11 日
video: Stanford Online · -qm0ln33G24 · 82:01
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 依据 1,419 条英文字幕、课后版可执行讲义、原站预览和课堂截图。未核音；小标题按讲述定位，图下是抽样所见，并非切换时刻。法律讨论限于当时课堂语境。
---

# 数据从哪儿来，又怎么变成模型吃到的东西？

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

## 开放了权重，还差哪张表？

### 00:04–01:21　架构写得很详细，训练材料呢？

> 00:00–00:04.640 没有字幕。预览 00:00 是校名片头，00:10 已切至讲台。

给你数据，怎么训练一个模型，前面已经讲过了。上次又讲了评测，至少知道可以用什么办法判断模型好不好。这周两讲要把那个「给你」拿掉：**到底应该拿什么来训？**

我会说，做语言模型，最要紧的一件事就是把数据弄对。凭什么这么说？看公司愿意告诉你什么。拿 Llama 3 的论文来看，模型结构写得很清楚，毕竟它把权重放了出来；连怎么训练都愿意讲。翻到预训练数据，能知道什么？用了各种材料，做过一些处理。照着做，你还真凑不出它那套数据。

<section class="lecture-slide rag-ppt" id="disclose" aria-labelledby="disclose-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="disclose-trace" title="讲义插图 · step 11 · 有处理动词，缺可重建的清单"><img src="assets/trace/cs336-13-s011.webp" width="1600" height="390" alt="讲义插图 · motivation 第 55 行 · 有处理动词，缺可重建的清单。看 §3.1：涉及知识截至何时、多种去重和清洗、排除某些含大量个人信息或成人内容的域。讲者说的“没说”是指缺少可照做的明细，不是这一段空白。" /></figure>
<span>有处理动词，缺可重建的清单 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=11" title="在斯坦福讲义中定位第 11 号事件（从 0 起）">step 11 · L55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=50" title="从 00:50 打开原片（新标签页，原站可能有声音）" aria-label="从 00:50 打开原片（新标签页，原站可能有声音）"><time>00:50</time></a> · 讲义内嵌的论文段落</span></div></header>
<div>
<h4 id="disclose-title">有处理动词，缺可重建的清单</h4>
<p>看 §3.1：涉及知识截至何时、多种去重和清洗、排除某些含大量个人信息或成人内容的域。讲者说的“没说”是指缺少可照做的明细，不是这一段空白。</p>
</div>
</div>
</div>
</section>

保密有两个很现实的理由。第一，你好不容易找到了管用的东西，干吗告诉竞争对手？第二，一旦说出自己用了哪些材料，可能就有人来追究版权问题。这个一会儿还会碰到。

### 01:21–02:18　少做标注，为什么数据团队还那么大？

基础模型以前，机器学习里一说做数据，大家就想到给监督学习逐条打标签。现在，至少预训练没那么依赖人工标签。可挑材料、整理、清洗的工作并没有消失。从这个角度说，数据过去是瓶颈，以后也会是。

<section class="lecture-slide rag-ppt" id="long-tail" aria-labelledby="long-tail-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="long-tail-trace" title="讲义选段 · step 17 · 不同领域会遇见不同的麻烦"><img src="assets/trace/cs336-13-s017.webp" width="1600" height="454" alt="讲义选段 · motivation 第 63 行 · 不同领域会遇见不同的麻烦。把监督标注、整理清洗和长尾问题连起来读。即使训练信号能从文本自己产生，也得有人处理特殊情形。" /></figure>
<span>不同领域会遇见不同的麻烦 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=17" title="在斯坦福讲义中定位第 17 号事件（从 0 起）">step 17 · L63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）" aria-label="从 02:00 打开原片（新标签页，原站可能有声音）"><time>02:00</time></a> · 长尾一行</span></div></header>
<div>
<h4 id="long-tail-title">不同领域会遇见不同的麻烦</h4>
<p>把监督标注、整理清洗和长尾问题连起来读。即使训练信号能从文本自己产生，也得有人处理特殊情形。</p>
</div>
</div>
</div>
</section>

架构和系统这边，同时挤进来做同一个问题的人数总有限。数据不一样。基础模型想做这么多事，长尾里还有一件又一件值得花人力的工作，这就解释了为什么模型开发方的数据团队会那么大。

> 02:09.009 的动词字幕标成疑词 `paralyze`。上下文在说工作可分给许多人，可能指并行，未据此认定原词。

### 02:18–03:44　什么算基础模型？要看你停在哪一步

今天主要讲预训练，先从网页文档这样的原始文本学起。中期训练再选质量更高、更有针对性的材料，加强某些能力，比如把上下文拉长。后训练则可能读对话记录，或者做强化学习，让模型进入专门的环境接受反馈。这时才更接近要完成的任务。

<section class="lecture-slide rag-ppt" id="stages" aria-labelledby="stages-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stages-trace" title="讲义选段 · step 21 · 看每一段把什么放进来"><img src="assets/trace/cs336-13-s021.webp" width="1600" height="402" alt="讲义选段 · motivation 第 68 行 · 看每一段把什么放进来。网页文档、针对某项能力的精选材料、对话或环境反馈，是常见的侧重点。下方还有一句提醒：阶段可以更多，边界并不硬。" /></figure>
<span>看每一段把什么放进来 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=21" title="在斯坦福讲义中定位第 21 号事件（从 0 起）">step 21 · L68</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=160" title="从 02:40 打开原片（新标签页，原站可能有声音）" aria-label="从 02:40 打开原片（新标签页，原站可能有声音）"><time>02:40</time></a> · 三阶段列表</span></div></header>
<div>
<h4 id="stages-title">看每一段把什么放进来</h4>
<p>网页文档、针对某项能力的精选材料、对话或环境反馈，是常见的侧重点。下方还有一句提醒：阶段可以更多，边界并不硬。</p>
</div>
</div>
</div>
</section>

这只是模板。实际流程里，分界可能很模糊，也不一定只有三步。大体趋势是先有大量参差不齐的材料，越到后面手里越少，挑得越细。

论文里说 base，往往是指预训练和中期训练之后的模型；instruct 或 chat 一般指做过后训练的模型。可现在什么才算 base，越来越说不清。看一些大模型，你只看到一个名字，例如 Qwen3.5-397B-A17B，没看到中途的检查点。不是说训练时没有中间状态，而是没有那一排可供你挑选的公开版本。

<section class="lecture-slide rag-ppt" id="models" aria-labelledby="models-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="models-trace" title="讲义选段 · step 29 · 模型名不能还原训练史"><img src="assets/trace/cs336-13-s029.webp" width="1600" height="402" alt="讲义选段 · motivation 第 77 行 · 模型名不能还原训练史。讲义把这个例子列在指令模型之下。只看到终点，不能据此拆出每一步贡献了多少能力。" /></figure>
<span>模型名不能还原训练史 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=29" title="在斯坦福讲义中定位第 29 号事件（从 0 起）">step 29 · L77</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=220" title="从 03:40 打开原片（新标签页，原站可能有声音）" aria-label="从 03:40 打开原片（新标签页，原站可能有声音）"><time>03:40</time></a> · 术语下的 Qwen 示例</span></div></header>
<div>
<h4 id="models-title">模型名不能还原训练史</h4>
<p>讲义把这个例子列在指令模型之下。只看到终点，不能据此拆出每一步贡献了多少能力。</p>
</div>
</div>
</div>
</section>

### 03:44–04:36　把 AI2 的三张表接起来读

好在像 AI2 的 OLMo 这类开放项目，让人看得见更多细节。比如第一张表，里面有许多大家还不熟悉的名字；看数据类型这一列就行了：网页、学术论文、数学网页，还有关于证明的代码。这些名字后面会逐个遇到。

<section class="lecture-slide rag-ppt" id="pre" aria-labelledby="pre-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pre-trace" title="讲义插图 · step 32 · 先看网页，再看小行"><img src="assets/trace/cs336-13-s032.webp" width="1600" height="885" alt="讲义插图 · motivation 第 81 行 · 先看网页，再看小行。OLMo 2 1124 Mix 的 token 列里，网页一项约 3.71T，合计约 3.90T。右边另有词、字节、文档数，不能横移一格当成同一种单位。" /></figure>
<span>先看网页，再看小行 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=32" title="在斯坦福讲义中定位第 32 号事件（从 0 起）">step 32 · L81</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=240" title="从 04:00 打开原片（新标签页，原站可能有声音）" aria-label="从 04:00 打开原片（新标签页，原站可能有声音）"><time>04:00</time></a> · 预训练表</span></div></header>
<div>
<h4 id="pre-title">先看网页，再看小行</h4>
<p>OLMo 2 1124 Mix 的 token 列里，网页一项约 3.71T，合计约 3.90T。右边另有词、字节、文档数，不能横移一格当成同一种单位。</p>
</div>
</div>
</div>
</section>

到了中段，有挑过的网页、指令数据，往往还会放进不少合成材料。

<section class="lecture-slide rag-ppt" id="mid" aria-labelledby="mid-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mid-trace" title="讲义插图 · step 34 · 一张表里有两条小计线"><img src="assets/trace/cs336-13-s034.webp" width="1600" height="1604" alt="讲义插图 · motivation 第 83 行 · 一张表里有两条小计线。Dolmino 的上半区列出精选网页、指令、论文和问答等，小计 832.6B token。下半区另列数学混合物，小计 10.7B；粉色几行中有多种合成数学题。" /></figure>
<span>一张表里有两条小计线 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=34" title="在斯坦福讲义中定位第 34 号事件（从 0 起）">step 34 · L83</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a> · 粉色数学区块</span></div></header>
<div>
<h4 id="mid-title">一张表里有两条小计线</h4>
<p>Dolmino 的上半区列出精选网页、指令、论文和问答等，小计 832.6B token。下半区另列数学混合物，小计 10.7B；粉色几行中有多种合成数学题。</p>
</div>
</div>
</div>
</section>

最后一张是后训练。除了对话，还有更多数学推理和编程，这时候也做安全方面的工作。**这些集合各自装了什么，是怎么选来、怎么处理的？** 这才是接下来要追的问题。

<section class="lecture-slide rag-ppt" id="post" aria-labelledby="post-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="post-trace" title="讲义插图 · step 36 · 这次单位换成了提示条数"><img src="assets/trace/cs336-13-s036.webp" width="1600" height="1379" alt="讲义插图 · motivation 第 85 行 · 这次单位换成了提示条数。Tülu 表按通用、知识、推理、代码、安全等类别排列。左边的总量并非两列实用量之和：监督微调和偏好训练各取多少提示，得分列看。" /></figure>
<span>这次单位换成了提示条数 · motivation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=36" title="在斯坦福讲义中定位第 36 号事件（从 0 起）">step 36 · L85</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=260" title="从 04:20 打开原片（新标签页，原站可能有声音）" aria-label="从 04:20 打开原片（新标签页，原站可能有声音）"><time>04:20</time></a> · 后训练提示表</span></div></header>
<div>
<h4 id="post-title">这次单位换成了提示条数</h4>
<p>Tülu 表按通用、知识、推理、代码、安全等类别排列。左边的总量并非两列实用量之和：监督微调和偏好训练各取多少提示，得分列看。</p>
</div>
</div>
</div>
</section>

## 「用了整个互联网」这句话，哪里不对？

### 04:36–05:55　服务器不能直接塞进预训练器

照这门课的习惯，回到起点。在走廊里常听人说，语言模型在整个互联网上训练。先不问「整个」，连对象都对不上。除非你指的是一个能上网采取行动、跟环境交互的强化学习智能体，否则普通预训练可不是这么做的。改成「公开的万维网」稍微好一点，也还不够准。

万维网首先是世界各处一台台正在运行的服务器。拿课程网站来说，你发请求，它给你一份响应。你能拿来训练的是取得的材料，不是那些正在运行的服务本身。

<section class="lecture-slide rag-ppt" id="live" aria-labelledby="live-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="live-trace" title="讲义选段 · step 45 · 一条请求，对应一次返回"><img src="assets/trace/cs336-13-s045.webp" width="1600" height="454" alt="讲义选段 · raw_sources 第 96 行 · 一条请求，对应一次返回。这里是讲义写出的课程主页请求，不是终端已下载全站的演示。即便地址不变，下一次响应也未必一样。" /></figure>
<span>一条请求，对应一次返回 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=45" title="在斯坦福讲义中定位第 45 号事件（从 0 起）">step 45 · L96</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a> · 课程主页请求示例</span></div></header>
<div>
<h4 id="live-title">一条请求，对应一次返回</h4>
<p>这里是讲义写出的课程主页请求，不是终端已下载全站的演示。即便地址不变，下一次响应也未必一样。</p>
</div>
</div>
</div>
</section>

一般会有人建一个爬虫，不一定非得是你。先给一批种子地址，从这里发现还有哪些网页，边找边下载。那让它一直跑下去，是不是就能把全网都拿到？

<section class="lecture-slide rag-ppt" id="crawler" aria-labelledby="crawler-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="crawler-trace" title="讲义选段 · step 49 · 知道该去哪里和拿到内容是两步"><img src="assets/trace/cs336-13-s049.webp" width="1600" height="350" alt="讲义选段 · raw_sources 第 101 行 · 知道该去哪里和拿到内容是两步。发现靠已有线索，下载要向站点请求。最后一行提出的限制，即使有足够机器也仍然存在。" /></figure>
<span>知道该去哪里和拿到内容是两步 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=49" title="在斯坦福讲义中定位第 49 号事件（从 0 起）">step 49 · L101</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=350" title="从 05:50 打开原片（新标签页，原站可能有声音）" aria-label="从 05:50 打开原片（新标签页，原站可能有声音）"><time>05:50</time></a> · 发现与下载两行</span></div></header>
<div>
<h4 id="crawler-title">知道该去哪里和拿到内容是两步</h4>
<p>发现靠已有线索，下载要向站点请求。最后一行提出的限制，即使有足够机器也仍然存在。</p>
</div>
</div>
</div>
</section>

### 05:55–07:34　有链接却读不到，连链接都没有呢？

先说动态内容。很多网站更像一个应用。你点按钮，填表，然后界面才换，地址却不一定换。举个例子，不能把 Discord 的链接跟一遍，就说把 Discord 的内容都收齐了。传统做法是从网页找超链接，再沿着链接去下一页；大量所谓深网内容根本不按这个方式出现。

<section class="lecture-slide rag-ppt" id="dynamic" aria-labelledby="dynamic-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dynamic-trace" title="讲义选段 · step 54 · 交互状态未必写在 URL 里"><img src="assets/trace/cs336-13-s054.webp" width="1600" height="402" alt="讲义选段 · raw_sources 第 108 行 · 交互状态未必写在 URL 里。有些界面需要操作才出现下一段内容。讲义举 Discord 和实验跟踪工具为例；此处预览看到的是讲义列表，不是这些服务的内部页面。" /></figure>
<span>交互状态未必写在 URL 里 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=54" title="在斯坦福讲义中定位第 54 号事件（从 0 起）">step 54 · L108</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=380" title="从 06:20 打开原片（新标签页，原站可能有声音）" aria-label="从 06:20 打开原片（新标签页，原站可能有声音）"><time>06:20</time></a> · 动态内容一组</span></div></header>
<div>
<h4 id="dynamic-title">交互状态未必写在 URL 里</h4>
<p>有些界面需要操作才出现下一段内容。讲义举 Discord 和实验跟踪工具为例；此处预览看到的是讲义列表，不是这些服务的内部页面。</p>
</div>
</div>
</div>
</section>

> 06:12.460 字幕在描述 URL 是否足以指定内容时夹有疑词 `of`，这里按后面的按钮和表单例子理解。

另一类问题是身份验证。要账号，有时还得付钱。Facebook、X、LinkedIn、《纽约时报》这些地方，大量内容在围墙内。它们当然也在网上，但外人不是架个爬虫就都能读到。说到 Facebook 自己，我得改口：平台自己就有数据，哪用再爬一遍？讲者也拿 xAI 与 X 的关系作类比。这里比的是取得条件，不等于说平台取得了所有后续使用权。

<section class="lecture-slide rag-ppt" id="account" aria-labelledby="account-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="account-trace" title="讲义选段 · step 58 · 同一个服务，内外两种可见范围"><img src="assets/trace/cs336-13-s058.webp" width="1600" height="350" alt="讲义选段 · raw_sources 第 113 行 · 同一个服务，内外两种可见范围。登录、订阅和平台内部持有是三种不同的情形。表里列的是课堂举例，并非各站现在的开放清单。" /></figure>
<span>同一个服务，内外两种可见范围 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=58" title="在斯坦福讲义中定位第 58 号事件（从 0 起）">step 58 · L113</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=440" title="从 07:20 打开原片（新标签页，原站可能有声音）" aria-label="从 07:20 打开原片（新标签页，原站可能有声音）"><time>07:20</time></a> · 需要身份验证的例子</span></div></header>
<div>
<h4 id="account-title">同一个服务，内外两种可见范围</h4>
<p>登录、订阅和平台内部持有是三种不同的情形。表里列的是课堂举例，并非各站现在的开放清单。</p>
</div>
</div>
</div>
</section>

### 07:34–10:00　不用登录，还有几层限制？

先把身份验证拿掉。网站根目录通常有个 `robots.txt` 文件，告诉不同的爬虫哪些路径不要去。看《纽约时报》当时的例子，往下滚，有一长串名字，讲者点了 OAI-SearchBot、PerplexityBot、QuoraBot，又提到 ChatGPT-User、ClaudeBot 等。读的时候得把代理名和跟在它下边的规则放在一起。

<section class="lecture-slide rag-ppt" id="robots" aria-labelledby="robots-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="robots-trace" title="讲义选段 · step 60 · 站点给谁写了哪条规则？"><img src="assets/trace/cs336-13-s060.webp" width="1600" height="402" alt="讲义选段 · raw_sources 第 116 行 · 站点给谁写了哪条规则？。这里保留的是课程讲义中的入口。08:00 的原片截图可见当时打开的纯文本文件，08:10 的预览已滚到另一组规则。这里没有用今天的站点副本替代。" /></figure>
<span>站点给谁写了哪条规则？ · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=60" title="在斯坦福讲义中定位第 60 号事件（从 0 起）">step 60 · L116</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=470" title="从 07:50 打开原片（新标签页，原站可能有声音）" aria-label="从 07:50 打开原片（新标签页，原站可能有声音）"><time>07:50</time></a> · 讲义中的示例链接</span></div></header>
<div>
<h4 id="robots-title">站点给谁写了哪条规则？</h4>
<p>这里保留的是课程讲义中的入口。08:00 的原片截图可见当时打开的纯文本文件，08:10 的预览已滚到另一组规则。这里没有用今天的站点副本替代。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="robots-live" aria-labelledby="robots-live-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="robots-live-original" title="课堂截图 · 08:00 · 先找到访问者名称，再读下面的一组规则"><img src="assets/screen/cs336-13-t0480.webp" width="1920" height="1080" alt="08:00 课堂截图：先找到访问者名称，再读下面的一组规则。当时打开的是《纽约时报》的 robots.txt。每一组先用 User-agent 指明适用对象，再列出路径规则。看到某一组写着 Disallow: /，要先看这条规则对谁生效，不能把它套到整个文件。" /></figure>
<span>先找到访问者名称，再读下面的一组规则</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）" aria-label="从 08:00 打开原片（新标签页，原站可能有声音）"><time>08:00</time></a></div></header>
<div>
<h4 id="robots-live-title">先找到访问者名称，再读下面的一组规则</h4>
<p>当时打开的是《纽约时报》的 robots.txt。每一组先用 User-agent 指明适用对象，再列出路径规则。看到某一组写着 Disallow: /，要先看这条规则对谁生效，不能把它套到整个文件。</p>
</div>
</div>
</div>
</section>

讲者说到「这不是技术……」时停了一下，转而强调自己的区分：文件自己不会把你挡在门外，也不能把它直接等同于合同。一个守规矩的访问者应该先读，若明确不让你爬，就停下。这段是在解释不同约束怎么起作用，不是判断某个站点的法律效力。

还有真会把访问挡下来的机制。比如 Cloudflare 之类的服务怀疑你是机器人，会让你做验证。站点也可能限制某些地址或地区，或限制单位时间内的请求量。这些都会让你和想取得的材料之间多一道门。

<section class="lecture-slide rag-ppt" id="conditions" aria-labelledby="conditions-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="conditions-trace" title="讲义选段 · step 66 · 允许访问服务，和允许复制作品，分别问"><img src="assets/trace/cs336-13-s066.webp" width="1600" height="506" alt="讲义选段 · raw_sources 第 123 行 · 允许访问服务，和允许复制作品，分别问。限速、拦截关系到请求能否完成。服务条款可能单列自动化访问或训练用途；即使条款没说，作品本身也还有许可问题。" /></figure>
<span>允许访问服务，和允许复制作品，分别问 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=66" title="在斯坦福讲义中定位第 66 号事件（从 0 起）">step 66 · L123</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=590" title="从 09:50 打开原片（新标签页，原站可能有声音）" aria-label="从 09:50 打开原片（新标签页，原站可能有声音）"><time>09:50</time></a> · 技术限制下方的两项条件</span></div></header>
<div>
<h4 id="conditions-title">允许访问服务，和允许复制作品，分别问</h4>
<p>限速、拦截关系到请求能否完成。服务条款可能单列自动化访问或训练用途；即使条款没说，作品本身也还有许可问题。</p>
</div>
</div>
</div>
</section>

再看服务条款，有的说不许自动化访问，有的涉及能不能拿这里的内容训练 AI。就算条款对训练一个字也没说，网页上的作品仍可能需要相应许可。而且这些条件还会随时间变。

### 10:00–11:29　两幅色带图，右边真是观测到的吗？

Shayne Longpre 等有篇 *Consent in Crisis*，去看一些常用语料里那些 URL 所在站点的限制，既看爬虫规则，也看服务条款。后面会讲到 C4、RefinedWeb 和 Dolma。先记住研究的问题：同一批常被人用来做数据的地方，早几年和后来一样好取吗？

<section class="lecture-slide rag-ppt" id="consent" aria-labelledby="consent-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="consent-trace" title="讲义插图 · step 70 · 沿上图的深红色看，再看下图图例"><img src="assets/trace/cs336-13-s070.webp" width="1600" height="1336" alt="讲义插图 · raw_sources 第 128 行 · 沿上图的深红色看，再看下图图例。上图按爬虫规则分类，下图按条款分类，底部还有分访问者的曲线。颜色含义不同。右端标有 Forecast 的区间是预测；看最上方色带要读厚度，不是把它的下边界当占比。" /></figure>
<span>沿上图的深红色看，再看下图图例 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=70" title="在斯坦福讲义中定位第 70 号事件（从 0 起）">step 70 · L128</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=640" title="从 10:40 打开原片（新标签页，原站可能有声音）" aria-label="从 10:40 打开原片（新标签页，原站可能有声音）"><time>10:40</time></a> · 两条堆叠色带</span></div></header>
<div>
<h4 id="consent-title">沿上图的深红色看，再看下图图例</h4>
<p>上图按爬虫规则分类，下图按条款分类，底部还有分访问者的曲线。颜色含义不同。右端标有 Forecast 的区间是预测；看最上方色带要读厚度，不是把它的下边界当占比。</p>
</div>
</div>
</div>
</section>

讲者指着上图说，早些年变动不大，到了 2023 年前后，全面限制的部分明显加厚，口头读成「快到一半」。再看下面的条款，他把早期形容成很少有专门声明，后期则常有，且常涉及 AI 用途。他要大家注意的是变化方向：即使 2020 年能取到某些东西，后来按条件仍能取得的那一块也可能变小。

> **读图提醒**　口头的「接近一半」「大多数」不能从这幅小图直接当作全网实测比例。图中有不同限制类别、抽样对象和预测区间；预览 11:30 可见已滚到下部曲线。没有拿今天的站点规则倒填当时的图。

### 11:29–12:50　不看版权，一天一百万次请求也有成本

这些规则，有人有意违反，也可能无意中就违反了。这里是一则站方抱怨。讲者一时想不起站名，只记得对方质问 Anthropic 的爬虫，怎么能在 24 小时里给服务器打来一百万次请求。另一条回应说 Read the Docs 也承受了类似压力。他希望那一阵的问题后来已经改了，但没有在课上验证。

<section class="lecture-slide rag-ppt" id="load" aria-labelledby="load-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="load-trace" title="讲义插图 · step 72 · 先看请求密度，再看谁付账"><img src="assets/trace/cs336-13-s072.webp" width="1600" height="1267" alt="讲义插图 · raw_sources 第 131 行 · 先看请求密度，再看谁付账。这是讲义保存的历史投诉，头像和个人标识已遮盖。发帖人谈到运维资源和访问负担；帖文不是独立流量统计，也不是责任裁定。" /></figure>
<span>先看请求密度，再看谁付账 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=72" title="在斯坦福讲义中定位第 72 号事件（从 0 起）">step 72 · L131</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）" aria-label="从 12:00 打开原片（新标签页，原站可能有声音）"><time>12:00</time></a> · 讲义收录的两则帖文</span></div></header>
<div>
<h4 id="load-title">先看请求密度，再看谁付账</h4>
<p>这是讲义保存的历史投诉，头像和个人标识已遮盖。发帖人谈到运维资源和访问负担；帖文不是独立流量统计，也不是责任裁定。</p>
</div>
</div>
</div>
</section>

就算先不碰版权，违反服务条款、无视爬虫规则，或单纯发出过多请求，这三件事已经值得分开看。额外负载要站方付钱，正常访问的人还会觉得网站变慢。至于版权，是另外一个复杂问题。

### 12:50–14:20　已经有人把副本放到网上，能直接拿来用吗？

最后还有影子图书馆。讲者举了 LibGen 和 Anna’s Archive。有人把原本需要付费的书和文章大规模收集起来，让人免费取得。会有下架令、诉讼和地区封锁，服务也可能转移到别处。支持者说，有些知识原本就该自由流通；讲者把未经许可复制和分发这些作品的情形概括为盗版。这两种话回答的不是同一个问题。涉及的书和论文很多，后面还会遇到它们的下游副本。

<section class="lecture-slide rag-ppt" id="limits" aria-labelledby="limits-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="limits-trace" title="讲义选段 · step 86 · 网络规模不能替代可用范围"><img src="assets/trace/cs336-13-s086.webp" width="1600" height="298" alt="讲义选段 · raw_sources 第 147 行 · 网络规模不能替代可用范围。前面有没发现的，也有发现却取不到的，还有拿得到但使用依据成问题的。讲义最后把技术与法律条件并排列出。" /></figure>
<span>网络规模不能替代可用范围 · raw_sources</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=86" title="在斯坦福讲义中定位第 86 号事件（从 0 起）">step 86 · L147</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=850" title="从 14:10 打开原片（新标签页，原站可能有声音）" aria-label="从 14:10 打开原片（新标签页，原站可能有声音）"><time>14:10</time></a> · 获取部分的小结</span></div></header>
<div>
<h4 id="limits-title">网络规模不能替代可用范围</h4>
<p>前面有没发现的，也有发现却取不到的，还有拿得到但使用依据成问题的。讲义最后把技术与法律条件并排列出。</p>
</div>
</div>
</div>
</section>

到这里再有人说「我的模型在互联网上训练」，你就知道该追问什么了。假如访问条款守了，速度也控制好了，后面还有一个完全不同的问题。

## 已经取得一份副本，接下来能做什么？

### 14:20–17:01　从鼓励创作出发，为什么要区分思想和表达？

能不能拿这些材料训练？过去一年有不少进展，但到讲课时还谈不上已经有了一个包打天下的答案。讲者在这里用美国制度举例。知识产权制度要做的，不是见到任何使用就说不行；它试图让人愿意继续创作。说到它有哪些分支，讲者列出版权、专利、商标，随后把刚才说的「秘密」补全为商业秘密。跟语言模型数据贴得最近的是版权。

<section class="lecture-slide rag-ppt" id="ip" aria-labelledby="ip-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ip-trace" title="讲义选段 · step 93 · 把问题缩到作品上"><img src="assets/trace/cs336-13-s093.webp" width="1600" height="402" alt="讲义选段 · copyright 第 155 行 · 把问题缩到作品上。四类制度不是同一种许可。接下来讲著作权，因为网页、文字、代码都可能承载人的表达。" /></figure>
<span>把问题缩到作品上 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=93" title="在斯坦福讲义中定位第 93 号事件（从 0 起）">step 93 · L155</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=930" title="从 15:30 打开原片（新标签页，原站可能有声音）" aria-label="从 15:30 打开原片（新标签页，原站可能有声音）"><time>15:30</time></a> · 知识产权的目标和分类</span></div></header>
<div>
<h4 id="ip-title">把问题缩到作品上</h4>
<p>四类制度不是同一种许可。接下来讲著作权，因为网页、文字、代码都可能承载人的表达。</p>
</div>
</div>
</div>
</section>

讲者把这段历史追溯到十八世纪初英国的《安妮法令》，以 1709 年为讲义里的时间标记；美国现代制度则着重讲 1976 年的版权法。抓住定义里的两个条件就好：是有独创性的作品，而且已经以某种可感知、复制或传达的形式固定下来。

有了「独创」这道条件，不能说什么集合都当然受保护。想想电话簿：只是把资料按普通方式排起来，跟在选择和编排上投入了创造，情况就不一样。还有一个对学计算机的人特别有用的区别：思想和表达。快速排序这个想法，和某人写下来的具体实现，不能看成一回事。

<section class="lecture-slide rag-ppt" id="expression" aria-labelledby="expression-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="expression-trace" title="讲义选段 · step 99 · 同一算法可以有许多种实现"><img src="assets/trace/cs336-13-s099.webp" width="1600" height="558" alt="讲义选段 · copyright 第 163 行 · 同一算法可以有许多种实现。电话簿的例子问编排有没有创意，快速排序的例子问复用的是方法还是代码表达。讲者到 77 分钟左右还会回头修正对“集合”的笼统说法。" /></figure>
<span>同一算法可以有许多种实现 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=99" title="在斯坦福讲义中定位第 99 号事件（从 0 起）">step 99 · L163</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1010" title="从 16:50 打开原片（新标签页，原站可能有声音）" aria-label="从 16:50 打开原片（新标签页，原站可能有声音）"><time>16:50</time></a> · 电话簿与快速排序</span></div></header>
<div>
<h4 id="expression-title">同一算法可以有许多种实现</h4>
<p>电话簿的例子问编排有没有创意，快速排序的例子问复用的是方法还是代码表达。讲者到 77 分钟左右还会回头修正对“集合”的笼统说法。</p>
</div>
</div>
</div>
</section>

### 17:01–18:50　写到网页上，是否要先去登记？

讲者把早期的「发表」和后来强调的「固定」作对照。别把版权想成申请专利：以为要先填一大摞材料、花一笔钱，才可能得到保护。自己写的东西发到网站上，即使没办登记，也不要因此假定别人可以随意复制。

诉讼是另一个问题。课堂拿美国的登记要求举例，提了一笔 65 美元的申请费，说跟真的打官司要付的律师费一比，门槛仍不高。这是他当场用来建立量感的例子，不是所有申请的统一条件和现行报价。

<section class="lecture-slide rag-ppt" id="term" aria-labelledby="term-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="term-trace" title="讲义选段 · step 105 · 登记、保护期限、期满是三件事"><img src="assets/trace/cs336-13-s105.webp" width="1600" height="714" alt="讲义选段 · copyright 第 171 行 · 登记、保护期限、期满是三件事。这一行把期限简写为 75 年。讲者借它解释为什么有期限，而不是给出可靠的到期计算办法；不要用这一行判断一本具体作品。" /></figure>
<span>登记、保护期限、期满是三件事 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=105" title="在斯坦福讲义中定位第 105 号事件（从 0 起）">step 105 · L171</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1090" title="从 18:10 打开原片（新标签页，原站可能有声音）" aria-label="从 18:10 打开原片（新标签页，原站可能有声音）"><time>18:10</time></a> · 期限和公有领域一行</span></div></header>
<div>
<h4 id="term-title">登记、保护期限、期满是三件事</h4>
<p>这一行把期限简写为 75 年。讲者借它解释为什么有期限，而不是给出可靠的到期计算办法；不要用这一行判断一本具体作品。</p>
</div>
</div>
</div>
</section>

保护为什么不是无限的？创作者刚创作时，总得防止别人直接拿走成果；过了足够长的时间，再继续排他，也许就起不到多少激励作用了。期限届满，原作进入公有领域，后人便能分享前人的成果。讲者说到很早以前的作家和艺术家，讲义用莎士比亚、贝多芬作例子。

> **编者校注 · 17:59–18:45**　字幕和讲义都有「75 年」，不能当通则。美国版权局说明，一般在 1978 年 1 月 1 日后创作的作品按作者终身加 70 年计；某些匿名、笔名或雇佣作品按首次发表起 95 年与创作起 120 年中较早届满者计；较早作品另有条件。也要分辨原作和后来制作的具体版本。

### 18:50–20:37　几乎处处都有版权，那还能用吗？

讲者故意把话说得很满：不妨先想成网上几乎什么都有版权。那我一训练岂不是就有问题？也不是。有两条常见思路。可以取得许可，或者在相应条件下主张合理使用。

许可是授权人给被授权人的。讲者开玩笑，把它说成「别来告我」的约定；真正要读的是后半句：你可以按许可允许的方式使用这件作品。

<section class="lecture-slide rag-ppt" id="permission" aria-labelledby="permission-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="permission-trace" title="讲义选段 · step 112 · 先找谁能授权，再看准许了什么"><img src="assets/trace/cs336-13-s112.webp" width="1600" height="454" alt="讲义选段 · copyright 第 181 行 · 先找谁能授权，再看准许了什么。得到许可和依据法定例外使用，并不是同一条路径。许可有范围，不能把讲者的口头比喻当成放弃一切权利。" /></figure>
<span>先找谁能授权，再看准许了什么 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=112" title="在斯坦福讲义中定位第 112 号事件（从 0 起）">step 112 · L181</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1170" title="从 19:30 打开原片（新标签页，原站可能有声音）" aria-label="从 19:30 打开原片（新标签页，原站可能有声音）"><time>19:30</time></a> · 两种思路与许可双方</span></div></header>
<div>
<h4 id="permission-title">先找谁能授权，再看准许了什么</h4>
<p>得到许可和依据法定例外使用，并不是同一条路径。许可有范围，不能把讲者的口头比喻当成放弃一切权利。</p>
</div>
</div>
</div>
</section>

要是作者本来就乐意别人用，非得让人等到保护期结束吗？Creative Commons 在 2001 年出现，讲者把它看作受保护作品和公有领域之间的一座桥。Wikipedia、开放课件、Khan Academy 都是课堂例子。创作者可以预先表达愿意怎样分享，而不用每次都从头谈。

<section class="lecture-slide rag-ppt" id="cc" aria-labelledby="cc-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cc-trace" title="讲义选段 · step 115 · 可预先允许，不等于无条件"><img src="assets/trace/cs336-13-s115.webp" width="1600" height="454" alt="讲义选段 · copyright 第 185 行 · 可预先允许，不等于无条件。讲者说“像公有领域一样”，强调的是可以提前许可流通。列出平台只能说明存在这类例子，并不表示平台内的每个对象都用相同条款。" /></figure>
<span>可预先允许，不等于无条件 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=115" title="在斯坦福讲义中定位第 115 号事件（从 0 起）">step 115 · L185</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1210" title="从 20:10 打开原片（新标签页，原站可能有声音）" aria-label="从 20:10 打开原片（新标签页，原站可能有声音）"><time>20:10</time></a> · 公共许可的由来</span></div></header>
<div>
<h4 id="cc-title">可预先允许，不等于无条件</h4>
<p>讲者说“像公有领域一样”，强调的是可以提前许可流通。列出平台只能说明存在这类例子，并不表示平台内的每个对象都用相同条款。</p>
</div>
</div>
</div>
</section>

> **编者校注**　CC 的六类常用许可有不同组合：署名、相同方式共享、非商业性使用、禁止演绎等条件不能省去。它们不等同于公有领域，不能从一个 CC 徽标直接推出某种训练、翻译或再发布已获准。

### 20:37–23:30　谈一份合同，还是主张合理使用？

如果作品不在公有领域，也没有现成的合适许可，手头有预算，可以跟内容方谈。讲者说，模型开发者和内容平台已有为训练基础模型而达成的交易。讲义举了 Google 与 Reddit、OpenAI 与 Shutterstock、OpenAI 与 Stack Exchange 这几组例子。究竟谈到了哪些权利，要读各自的协议。

<section class="lecture-slide rag-ppt" id="deals" aria-labelledby="deals-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="deals-trace" title="讲义选段 · step 119 · 从哪个渠道得到的许可？"><img src="assets/trace/cs336-13-s119.webp" width="1600" height="350" alt="讲义选段 · copyright 第 190 行 · 从哪个渠道得到的许可？。这里列的是开发方和内容方的配对，没有给出合同全文，不能拿一方的交易当作其他团队也取得了同样许可。" /></figure>
<span>从哪个渠道得到的许可？ · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=119" title="在斯坦福讲义中定位第 119 号事件（从 0 起）">step 119 · L190</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）" aria-label="从 21:00 打开原片（新标签页，原站可能有声音）"><time>21:00</time></a> · 三组合作例子</span></div></header>
<div>
<h4 id="deals-title">从哪个渠道得到的许可？</h4>
<p>这里列的是开发方和内容方的配对，没有给出合同全文，不能拿一方的交易当作其他团队也取得了同样许可。</p>
</div>
</div>
</div>
</section>

不走许可这条路，可能会主张美国版权法第 107 条里的合理使用。它难就难在没有哪一项能让你按一下按钮直接得出答案。讲者每讲一项都在强调倾向，真有争议还得放到具体事实中权衡。

第一，看用途和使用方式。为了教育，还是为了拿来出售？有没有赋予它不同的用途，还是照原样换个地方托管？第二，看被使用的是什么作品。讲者先说要写一段历史摘要，接着把例子具体化为记录二战事实的一页纸，拿它跟一首很有创意的诗相比；使用事实性和高度创作性的材料，分析会有差别。

<section class="lecture-slide rag-ppt" id="fair" aria-labelledby="fair-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fair-trace" title="讲义选段 · step 125 · 最后一行为什么是市场？"><img src="assets/trace/cs336-13-s125.webp" width="1600" height="662" alt="讲义选段 · copyright 第 197 行 · 最后一行为什么是市场？。前面三行依次问用途与性质、原作品的性质、取用部分的数量及重要性。最后回到激励创作：这次使用对原作品现有或潜在市场有什么影响？" /></figure>
<span>最后一行为什么是市场？ · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=125" title="在斯坦福讲义中定位第 125 号事件（从 0 起）">step 125 · L197</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）" aria-label="从 23:00 打开原片（新标签页，原站可能有声音）"><time>23:00</time></a> · 四项因素已全部出现</span></div></header>
<div>
<h4 id="fair-title">最后一行为什么是市场？</h4>
<p>前面三行依次问用途与性质、原作品的性质、取用部分的数量及重要性。最后回到激励创作：这次使用对原作品现有或潜在市场有什么影响？</p>
</div>
</div>
</div>
</section>

第三，看取了多少、取走了作品的什么部分。截一小段和把整本都拿走，通常情形不同。第四又回到刚才讲版权制度时的经济问题。你把一个作者的作品拿来，提供了足以替代原作的东西，让原作者更难靠它获得收入，这是一个方向；转换成别的用途，面向另一个市场，又是另一种情况。这里没有给一个「少于多少字就安全」的比例。

### 23:30–25:27　如果一整句都没抄呢？

看了电影，自己写一段概述；理解算法，自己再实现一遍而不是抄代码。课堂把这两个例子和 Google Books 放在了一起。到图书搜索里，能搜到仍在保护期内的书，还能看到片段。这不是在向外提供别人的文字吗？作者组织和 Google 为此打了很久的官司，讲者用「十一年」形容过程之长，说相关结果有利于 Google。后来谈语言模型训练时，人们也会拿这件事来类比。

<section class="lecture-slide rag-ppt" id="books-search" aria-labelledby="books-search-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="books-search-trace" title="讲义选段 · step 129 · 类比时保留产品做的事"><img src="assets/trace/cs336-13-s129.webp" width="1600" height="402" alt="讲义选段 · copyright 第 202 行 · 类比时保留产品做的事。图书检索例子涉及索引、搜索和展示片段。自己实现思想则可能首先是保护对象的问题。这几行并不是说三种用途必须依靠完全相同的理由。" /></figure>
<span>类比时保留产品做的事 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=129" title="在斯坦福讲义中定位第 129 号事件（从 0 起）">step 129 · L202</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1450" title="从 24:10 打开原片（新标签页，原站可能有声音）" aria-label="从 24:10 打开原片（新标签页，原站可能有声音）"><time>24:10</time></a> · 图书检索和短片段</span></div></header>
<div>
<h4 id="books-search-title">类比时保留产品做的事</h4>
<p>图书检索例子涉及索引、搜索和展示片段。自己实现思想则可能首先是保护对象的问题。这几行并不是说三种用途必须依靠完全相同的理由。</p>
</div>
</div>
</div>
</section>

我们做机器学习，论文里很爱测逐字记忆。它当然可能有关，但版权范围不止字符串。具体角色、情节也可能是表达。讲者拿哈利·波特这个角色举例，不只是某一本书里的某一句。再看戏仿，为了讽刺原作，你做的东西得让人认出来是在讲它，这种用途也可能影响判断。不能只看是否产生了相似的东西，更不是有个 n-gram 重合率就能裁决；要看表达和经济影响。

<section class="lecture-slide rag-ppt" id="nonliteral" aria-labelledby="nonliteral-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="nonliteral-trace" title="讲义选段 · step 133 · 重合检测回答不了用途"><img src="assets/trace/cs336-13-s133.webp" width="1600" height="350" alt="讲义选段 · copyright 第 207 行 · 重合检测回答不了用途。角色、情节和戏仿说明相似的方式可以不同。没找到相同连续词串，不足以宣告没有问题；找到相同词串也不是裁决。" /></figure>
<span>重合检测回答不了用途 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=133" title="在斯坦福讲义中定位第 133 号事件（从 0 起）">step 133 · L207</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1520" title="从 25:20 打开原片（新标签页，原站可能有声音）" aria-label="从 25:20 打开原片（新标签页，原站可能有声音）"><time>25:20</time></a> · 逐字记忆下的反例</span></div></header>
<div>
<h4 id="nonliteral-title">重合检测回答不了用途</h4>
<p>角色、情节和戏仿说明相似的方式可以不同。没找到相同连续词串，不足以宣告没有问题；找到相同词串也不是裁决。</p>
</div>
</div>
</div>
</section>

### 25:27–27:35　把取得副本、训练、提供替代品拆开

对语言模型有什么启发？第一步是做出副本。模型还没开训，你甚至什么都没拿它做，复制行为本身就**可能**已经涉及权利问题。

至于训练……讲者说到这里又退了一步，想了想该怎么措辞：下面这不是已经确立的事实。直觉上，训练有某种转换的味道，毕竟跟把原作搬到另一个网站不一样。我们拿资料是为了学到一般规律、了解世界怎么运转，而不只为了复现某种具体写法。

<section class="lecture-slide rag-ppt" id="copy" aria-labelledby="copy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="copy-trace" title="讲义选段 · step 136 · 同一份材料经历了两个行为"><img src="assets/trace/cs336-13-s136.webp" width="1600" height="558" alt="讲义选段 · copyright 第 211 行 · 同一份材料经历了两个行为。讲义把复制一句写得很绝对，25:43 的字幕则有“可能”。25:53 起讲者主动限定下一句只是直觉。两处都不能删去这些条件。" /></figure>
<span>同一份材料经历了两个行为 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=136" title="在斯坦福讲义中定位第 136 号事件（从 0 起）">step 136 · L211</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）" aria-label="从 26:00 打开原片（新标签页，原站可能有声音）"><time>26:00</time></a> · 复制和训练分列</span></div></header>
<div>
<h4 id="copy-title">同一份材料经历了两个行为</h4>
<p>讲义把复制一句写得很绝对，25:43 的字幕则有“可能”。25:53 起讲者主动限定下一句只是直觉。两处都不能删去这些条件。</p>
</div>
</div>
</div>
</section>

另外，不论版权最终怎么判断，语言模型确实可能影响写作者、艺术家面对的市场。记得刚才的第四项吗？影响若是负面的，也会进入那项分析。所以合理使用这个问题并不好抓。

反过来，即便你有许可，或某一使用有合理使用的依据，别忘了作品还放在某个服务上。讲者用 YouTube 举例：视频本身可能采用公共许可，平台对机器人批量下载却另有约束。作品和取得途径又分开了。

<section class="lecture-slide rag-ppt" id="terms" aria-labelledby="terms-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="terms-trace" title="讲义选段 · step 141 · 能使用作品，不等于任何取法都可以"><img src="assets/trace/cs336-13-s141.webp" width="1600" height="402" alt="讲义选段 · copyright 第 217 行 · 能使用作品，不等于任何取法都可以。这里比较两个不同对象的条件。例子按课堂表述保留，不代替平台的实际条款。" /></figure>
<span>能使用作品，不等于任何取法都可以 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=141" title="在斯坦福讲义中定位第 141 号事件（从 0 起）">step 141 · L217</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1650" title="从 27:30 打开原片（新标签页，原站可能有声音）" aria-label="从 27:30 打开原片（新标签页，原站可能有声音）"><time>27:30</time></a> · 服务条款的例子</span></div></header>
<div>
<h4 id="terms-title">能使用作品，不等于任何取法都可以</h4>
<p>这里比较两个不同对象的条件。例子按课堂表述保留，不代替平台的实际条款。</p>
</div>
</div>
</div>
</section>

### 27:35–30:31　三场争议，究竟争的是哪一步？

> 以下均是讲者在 2026 年春课上的讲法。指控、讲者对裁判的转述和个人判断分别保留，不据此更新诉讼进度、确认赔付或提供法律意见。

先是《纽约时报》在 2023 年起诉 OpenAI。照课堂转述，原告指称新闻被用于训练，并说可以用提示让 ChatGPT 生成几乎逐字相同的新闻稿来作证。接下来讲者说了一句关于案件是否还在进行的话。

<section class="lecture-slide rag-ppt" id="nyt" aria-labelledby="nyt-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="nyt-trace" title="讲义选段 · step 144 · 训练和再现被放在同一项指控里"><img src="assets/trace/cs336-13-s144.webp" width="1600" height="298" alt="讲义选段 · copyright 第 221 行 · 训练和再现被放在同一项指控里。这里的标签是指控。27:55 的第 504 条字幕带有否定，无法据此可靠确定讲者对是否仍待决的判断，故不把该句改写成结案消息。" /></figure>
<span>训练和再现被放在同一项指控里 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=144" title="在斯坦福讲义中定位第 144 号事件（从 0 起）">step 144 · L221</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1670" title="从 27:50 打开原片（新标签页，原站可能有声音）" aria-label="从 27:50 打开原片（新标签页，原站可能有声音）"><time>27:50</time></a> · 报社案件的指控</span></div></header>
<div>
<h4 id="nyt-title">训练和再现被放在同一项指控里</h4>
<p>这里的标签是指控。27:55 的第 504 条字幕带有否定，无法据此可靠确定讲者对是否仍待决的判断，故不把该句改写成结案消息。</p>
</div>
</div>
</div>
</section>

再看作家起诉 Anthropic。指控包括取得数以百万计的盗版书，以及用书训练 Claude。讲者说，前一年有一项引人注意的裁判，在那一案的具体事实上把训练看作合理使用；但他的下一句话马上转向另一件事：副本是怎么来的？就算拿掉训练这一环，盗版取得副本的问题依然在。

<section class="lecture-slide rag-ppt" id="anthropic" aria-labelledby="anthropic-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="anthropic-trace" title="讲义选段 · step 148 · 不能拿其中一个结论覆盖另一行"><img src="assets/trace/cs336-13-s148.webp" width="1600" height="506" alt="讲义选段 · copyright 第 226 行 · 不能拿其中一个结论覆盖另一行。讲义把该案中的训练、取得盗版副本、购买后扫描分开列。讲者尤其强调先后顺序：后来又买了一份，不会自动抹去更早那次取得。" /></figure>
<span>不能拿其中一个结论覆盖另一行 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=148" title="在斯坦福讲义中定位第 148 号事件（从 0 起）">step 148 · L226</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1710" title="从 28:30 打开原片（新标签页，原站可能有声音）" aria-label="从 28:30 打开原片（新标签页，原站可能有声音）"><time>28:30</time></a> · 训练和取得副本分行</span></div></header>
<div>
<h4 id="anthropic-title">不能拿其中一个结论覆盖另一行</h4>
<p>讲义把该案中的训练、取得盗版副本、购买后扫描分开列。讲者尤其强调先后顺序：后来又买了一份，不会自动抹去更早那次取得。</p>
</div>
</div>
</div>
</section>

这里还有个细节。按照讲者对该案的描述，Anthropic 也买过纸书，拆掉装订，扫描成给自己使用的数字副本；这条取得路径和前一条被区别对待。不能回头说「现在我又买了，就当之前的事没发生」。他当堂报出和解规模约 15 亿美元，口算每本约三千美元。这是当时用来说明量级的说法，不是对适用书目、到账金额或程序进展的核验。

接着是针对 Meta 的案子。讲者提到作家对使用其书籍训练的指控，说往后翻到 LLaMA 论文就能看到有关用书的披露。他把紧随其后的那项判断概括为本案中的训练被认可，另说有关种子网络传输书籍的问题当时仍待处理。他接下来根据前例作了对 Meta 不乐观的预测；那是预测。

<section class="lecture-slide rag-ppt" id="meta" aria-labelledby="meta-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="meta-trace" title="讲义选段 · step 154 · 不要把“在这个案子里”拿掉"><img src="assets/trace/cs336-13-s154.webp" width="1600" height="350" alt="讲义选段 · copyright 第 233 行 · 不要把“在这个案子里”拿掉。上面一行说训练，下一行说另一项指控。讲义所处时点和课堂判断都不能代替案卷，也不能据此推断后来的处理结果。" /></figure>
<span>不要把“在这个案子里”拿掉 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=154" title="在斯坦福讲义中定位第 154 号事件（从 0 起）">step 154 · L233</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1790" title="从 29:50 打开原片（新标签页，原站可能有声音）" aria-label="从 29:50 打开原片（新标签页，原站可能有声音）"><time>29:50</time></a> · 另案中单列的传输争议</span></div></header>
<div>
<h4 id="meta-title">不要把“在这个案子里”拿掉</h4>
<p>上面一行说训练，下一行说另一项指控。讲义所处时点和课堂判断都不能代替案卷，也不能据此推断后来的处理结果。</p>
</div>
</div>
</div>
</section>

所以，说到「训练这件事被认为属合理使用」，讲者又把话收得更窄：至少在讨论到的这些具体事实下，没有被认作不属于合理使用。判得很窄，不等于任何人拿任何受保护材料训练都行。他仍把盗版图书明确排除在可取的做法之外。这方面的变化还很多。

<section id="ask-time" tabindex="-1" aria-label="问答：声音呢？旧版许可还算数吗？">

### 30:31–32:12　问答：声音呢？旧版许可还算数吗？

讲者先停下来问，关于取得数据还有问题吗？正式列数据集之前，他想先把大的社会背景交代清楚。

**学生**　〔30:52.190 开始的一条字幕不可辨。〕

**讲者**　你问的是怎么看语音数据和 ElevenLabs？这个我了解得不多，我们课后再谈。

**另一位学生**　〔31:05.310 的开头、31:11.790 的一截话听写缺失。〕假如我拥有一份作品，原来用的是某种许可，比如 CC，后来能否把许可改得更严，禁止某项用途？时间在这里起什么作用？如果原来那版宽松，后来改严了，还能不能拿旧版训练？

<section class="lecture-slide rag-ppt" id="time-law" aria-labelledby="time-law-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="time-law-trace" title="讲义选段 · step 158 · 提问把时间也加了进来"><img src="assets/trace/cs336-13-s158.webp" width="1600" height="402" alt="讲义选段 · copyright 第 238 行 · 提问把时间也加了进来。讲义停在“具体情形”和“仍在变化”的小结。30:40 至 32:10 的抽样已见讲台，下面关于旧版和新内容的区分来自口头回答，并非图中的法律规则。" /></figure>
<span>提问把时间也加了进来 · copyright</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=158" title="在斯坦福讲义中定位第 158 号事件（从 0 起）">step 158 · L238</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1830" title="从 30:30 打开原片（新标签页，原站可能有声音）" aria-label="从 30:30 打开原片（新标签页，原站可能有声音）"><time>30:30</time></a> · 转回讲台前的法律小结</span></div></header>
<div>
<h4 id="time-law-title">提问把时间也加了进来</h4>
<p>讲义停在“具体情形”和“仍在变化”的小结。30:40 至 32:10 的抽样已见讲台，下面关于旧版和新内容的区分来自口头回答，并非图中的法律规则。</p>
</div>
</div>
</div>
</section>

**讲者**　所以是问，先有一份许可，后来换了，原来的怎么办？第一，我不是律师。第二，我的理解是，先前那份许可下的东西也许仍能按原来方式训练。但很多时候面对的不是一袋固定不动的文件。想想 Reddit，每时每刻都有新东西。许可一变，后面产生的内容你可能就不能像原来那样用了。

> **编者提示**　这里没有解决具体许可是否可撤销、是否终止、旧版授予适用于哪些行为。先分开保存作品版本和当时的授予依据，再考虑后来新增的材料。

</section>

## 网页、百科、代码、论文，分别能拿到什么？

### 32:12–33:41　单次抓取和历年总数，怎么都叫页数？

回到采集。想完全控制取得什么材料，不少模型开发者会自己建爬虫。要是不想从头做，好在有一个从 2007 年就开始运作的非营利项目 Common Crawl。

讲者一开始按月估了三十亿到五十亿个页面，说不同批次会重叠，也在尽量增加新页面。念到网站给出的累计约三千亿页，他自己也觉得有点大，试着把前面的数乘以二十，发现对不上，就把这个疑问留了下来。按月的量和年数不能直接相乘，历期的采集规模也不一定相同。更不能把多次出现的页面全算作独立地址。

<section class="lecture-slide rag-ppt" id="crawl-count" aria-labelledby="crawl-count-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="crawl-count-trace" title="讲义选段 · step 166 · 重复访问也会贡献抓取记录"><img src="assets/trace/cs336-13-s166.webp" width="1600" height="402" alt="讲义选段 · common_crawl 第 247 行 · 重复访问也会贡献抓取记录。这里有频率、相邻批次重叠和历年累计三件事。即使知道总记录数，也不能反推出互联网上有多少个不同 URL。" /></figure>
<span>重复访问也会贡献抓取记录 · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=166" title="在斯坦福讲义中定位第 166 号事件（从 0 起）">step 166 · L247</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）" aria-label="从 33:00 打开原片（新标签页，原站可能有声音）"><time>33:00</time></a> · 一批与累计数字</span></div></header>
<div>
<h4 id="crawl-count-title">重复访问也会贡献抓取记录</h4>
<p>这里有频率、相邻批次重叠和历年累计三件事。即使知道总记录数，也不能反推出互联网上有多少个不同 URL。</p>
</div>
</div>
</div>
</section>

那整个网上到底有多少 URL？很难估。讲者提到 Google 自己报过的搜索索引量级，至少 100 PB；又指着一次 Common Crawl，说约二十亿页、约 372 TB，主要在谈文本相关的网页材料，不是在清点所有图片。搜索索引体积和网页存档体积本来也不是同一个量。

<section class="lecture-slide rag-ppt" id="april" aria-labelledby="april-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="april-trace" title="讲义选段 · step 169 · 把课堂数字和发布表分开"><img src="assets/trace/cs336-13-s169.webp" width="1600" height="298" alt="讲义选段 · common_crawl 第 251 行 · 把课堂数字和发布表分开。固定讲义写 2026 年 4 月、21.9 亿页和 372.2 TB。该批官方发布页列 21.9 亿页、未压缩内容 379.2 TiB。数值和单位都不同，不把两种写法当成同一测量的四舍五入。" /></figure>
<span>把课堂数字和发布表分开 · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=169" title="在斯坦福讲义中定位第 169 号事件（从 0 起）">step 169 · L251</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2010" title="从 33:30 打开原片（新标签页，原站可能有声音）" aria-label="从 33:30 打开原片（新标签页，原站可能有声音）"><time>33:30</time></a> · 四月批次一行</span></div></header>
<div>
<h4 id="april-title">把课堂数字和发布表分开</h4>
<p>固定讲义写 2026 年 4 月、21.9 亿页和 372.2 TB。该批官方发布页列 21.9 亿页、未压缩内容 379.2 TiB。数值和单位都不同，不把两种写法当成同一测量的四舍五入。</p>
</div>
</div>
</div>
</section>

[按发布表拆开新 URL、压缩量和未压缩量](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=april-count)

### 33:41–35:00　从队列里取一个地址，还要做哪些决定？

抓取的概念很简单，细节都在实现里。起手一批 URL，反复从队列拿一个，下载页面，找出里面的超链接，再把它们送回队列。这就像遍历一张图。真做起来，会在许多机器上并行跑。

<section class="lecture-slide rag-ppt" id="queue" aria-labelledby="queue-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="queue-trace" title="讲义插图 · step 171 · 沿着返回的箭头再走一次"><img src="assets/trace/cs336-13-s171.webp" width="1600" height="1072" alt="讲义插图 · common_crawl 第 254 行 · 沿着返回的箭头再走一次。调度器交给下载器的是 URL。下载器收回网页，把文本和元数据送进存储，把发现的地址送回队列。箭头回来了，不等于所有地址都值得立即再访。" /></figure>
<span>沿着返回的箭头再走一次 · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=171" title="在斯坦福讲义中定位第 171 号事件（从 0 起）">step 171 · L254</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）" aria-label="从 34:00 打开原片（新标签页，原站可能有声音）"><time>34:00</time></a> · 调度器、下载器与存储</span></div></header>
<div>
<h4 id="queue-title">沿着返回的箭头再走一次</h4>
<p>调度器交给下载器的是 URL。下载器收回网页，把文本和元数据送进存储，把发现的地址送回队列。箭头回来了，不等于所有地址都值得立即再访。</p>
</div>
</div>
</div>
</section>

现在就得选。哪些页优先？怎样遵守爬虫规则，不给一台服务器突然压上太多请求？变化快的页面也许值得频繁回去，不变的页面反复去只会浪费资源。重访需要另一套策略。

还记得动态网站吗？同一个 URL 会随浏览器状态返回不同东西。倒过来，不同 URL 也可能都通往同一篇内容；镜像站甚至就是为了保留一份副本。没处理好，两边都会把数目弄乱。

<section class="lecture-slide rag-ppt" id="policies" aria-labelledby="policies-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="policies-trace" title="讲义选段 · step 178 · 按地址去重会错两次"><img src="assets/trace/cs336-13-s178.webp" width="1600" height="402" alt="讲义选段 · common_crawl 第 262 行 · 按地址去重会错两次。一个地址变了内容，合在一起会丢版本；两个地址装同一材料，分开算又会添重复。选择、礼貌访问和重访策略各管其中一部分。" /></figure>
<span>按地址去重会错两次 · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=178" title="在斯坦福讲义中定位第 178 号事件（从 0 起）">step 178 · L262</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a> · 三项策略与最后的难处</span></div></header>
<div>
<h4 id="policies-title">按地址去重会错两次</h4>
<p>一个地址变了内容，合在一起会丢版本；两个地址装同一材料，分开算又会添重复。选择、礼貌访问和重访策略各管其中一部分。</p>
</div>
</div>
</div>
</section>

### 35:00–36:08　已经有人给了纯文本，为什么还要看网页响应？

讲者挑了两种发布形式。先看 WARC。回忆一下 HTTP，发出 GET，指定 URL，服务器给回一个响应。我们这里关心的是 WARC 里保存这次响应的那条记录。再看 WET，上游已经替你做了一遍转换，把网页变成纯文本。这个过程会损失东西。

<section class="lecture-slide rag-ppt" id="formats" aria-labelledby="formats-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="formats-trace" title="讲义选段 · step 181 · 左边的问题是“收到了什么”，右边是“抽出了什么”"><img src="assets/trace/cs336-13-s181.webp" width="1600" height="298" alt="讲义选段 · common_crawl 第 266 行 · 左边的问题是“收到了什么”，右边是“抽出了什么”。课堂只挑了两种来比。WARC 是容器，还能装请求、抓取元数据等。WET 也不是自动挑好的正文；另有存放计算所得元数据的 WAT。三者关系见课程资料。" /></figure>
<span>左边的问题是“收到了什么”，右边是“抽出了什么” · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=181" title="在斯坦福讲义中定位第 181 号事件（从 0 起）">step 181 · L266</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2120" title="从 35:20 打开原片（新标签页，原站可能有声音）" aria-label="从 35:20 打开原片（新标签页，原站可能有声音）"><time>35:20</time></a> · WARC 和 WET 两行</span></div></header>
<div>
<h4 id="formats-title">左边的问题是“收到了什么”，右边是“抽出了什么”</h4>
<p>课堂只挑了两种来比。WARC 是容器，还能装请求、抓取元数据等。WET 也不是自动挑好的正文；另有存放计算所得元数据的 WAT。三者关系见课程资料。</p>
</div>
</div>
</div>
</section>

你可能会问，直接用现成的文本不就好了？HTML 转文本有很多办法，像 trafilatura 和 resiliparse。这里借后面要讲的 DataComp-LM 的一张消融表来比较：把现成 WET 换成另外的抽取工具，下游分数确实会跟着动。

<section class="lecture-slide rag-ppt" id="extract" aria-labelledby="extract-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="extract-trace" title="讲义插图 · step 185 · 粗体落在不同的行"><img src="assets/trace/cs336-13-s185.webp" width="1600" height="714" alt="讲义插图 · common_crawl 第 271 行 · 粗体落在不同的行。就课堂展示的配置看，WET 在两列分别是 20.7 和 12.2；另一列换了指标，领先的工具也换了。结论是抽取有影响，不是选出一个永远最佳的工具。" /></figure>
<span>粗体落在不同的行 · common_crawl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=185" title="在斯坦福讲义中定位第 185 号事件（从 0 起）">step 185 · L271</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）" aria-label="从 36:00 打开原片（新标签页，原站可能有声音）"><time>36:00</time></a> · 抽取器对照表</span></div></header>
<div>
<h4 id="extract-title">粗体落在不同的行</h4>
<p>就课堂展示的配置看，WET 在两列分别是 20.7 和 12.2；另一列换了指标，领先的工具也换了。结论是抽取有影响，不是选出一个永远最佳的工具。</p>
</div>
</div>
</div>
</section>

[同一网址的两条示例记录为什么对不上？](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=saturn)　[论文中的比较范围回第 14 讲](#/c/stanford-cs336-2026/lec/lec14?v=materials)

### 36:08–37:36　百科的材料为什么值得单独取？

通用抓取是一种做法，可网页并不像一个均匀的池子，随手舀一点就行。有些地方集中了很有意思、很有价值的内容。接下来挑三个：Wikipedia、GitHub 和 arXiv。

Wikipedia 从 2001 年开始，到课堂所说的时点，各种语言合在一起大约有六千七百万篇条目。它又不是想写什么都行的地方。不能把自己刚想出来的见解当百科资料放进去，要引证已有材料。那是不是可以说，这些内容反正网上都有？讲者马上改口：也不对，条目还会引书，而书你未必容易拿到。还有关注度要求，不能谁都给自己立个条目。

<section class="lecture-slide rag-ppt" id="wiki" aria-labelledby="wiki-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="wiki-trace" title="讲义选段 · step 196 · 两个选择先于模型训练发生"><img src="assets/trace/cs336-13-s196.webp" width="1600" height="506" alt="讲义选段 · wikipedia 第 284 行 · 两个选择先于模型训练发生。一个问题是陈述要有材料支持，另一个是这个主题是否值得独立成篇。别把“不能发表原创见解”误听成“都能在网页抓取里找到原始文献”。" /></figure>
<span>两个选择先于模型训练发生 · wikipedia</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=196" title="在斯坦福讲义中定位第 196 号事件（从 0 起）">step 196 · L284</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2250" title="从 37:30 打开原片（新标签页，原站可能有声音）" aria-label="从 37:30 打开原片（新标签页，原站可能有声音）"><time>37:30</time></a> · 条目范围和关注度</span></div></header>
<div>
<h4 id="wiki-title">两个选择先于模型训练发生</h4>
<p>一个问题是陈述要有材料支持，另一个是这个主题是否值得独立成篇。别把“不能发表原创见解”误听成“都能在网页抓取里找到原始文献”。</p>
</div>
</div>
</div>
</section>

### 37:36–39:50　网页早已改对，为什么下载的版本还是错的？

任何人都可以参与编辑，这正是 wiki 当年很大胆的地方。讲者说，到现在他都觉得这套机制能运作下去很不可思议。破坏性编辑会有人回退，也许现在还有机器人帮忙。跟其他协作系统一样，大部分工作集中在一小群人身上；他指着一位贡献者大约五百万次编辑的例子说明这种不均。

还有一件非常实用的事：每过一段时间，站方都会给出打好包的快照。要的是大批内容，就没必要自己对着每个页面爬了。讲者把它口语化地叫作一个压缩包，重点在站方提供批量导出，而不在具体封装格式。

<section class="lecture-slide rag-ppt" id="dump" aria-labelledby="dump-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dump-trace" title="讲义选段 · step 200 · 线上修订和批量导出各有日期"><img src="assets/trace/cs336-13-s200.webp" width="1600" height="298" alt="讲义选段 · wikipedia 第 289 行 · 线上修订和批量导出各有日期。回退会改变线上版本，已经做好的副本未必跟着改。要复查一个例子，先找到当时用的那份快照。" /></figure>
<span>线上修订和批量导出各有日期 · wikipedia</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=200" title="在斯坦福讲义中定位第 200 号事件（从 0 起）">step 200 · L289</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2300" title="从 38:20 打开原片（新标签页，原站可能有声音）" aria-label="从 38:20 打开原片（新标签页，原站可能有声音）"><time>38:20</time></a> · 定期发布快照一行</span></div></header>
<div>
<h4 id="dump-title">线上修订和批量导出各有日期</h4>
<p>回退会改变线上版本，已经做好的副本未必跟着改。要复查一个例子，先找到当时用的那份快照。</p>
</div>
</div>
</div>
</section>

讲者插进一项 Carlini 等人的历史研究。你大概会说，百科有破坏性内容也能被撤销，担心什么？问题就在两个时钟不一样。一份导出可能留下某个短期存在的错误版本；以后回滚了，训练用的副本里仍可能有它。他还转述另一类研究：材料中带入的错误关联，可能让模型对某个触发短语，比如一个产品名，表现出负面倾向。

<section class="lecture-slide rag-ppt" id="snapshot" aria-labelledby="snapshot-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="snapshot-trace" title="讲义选段 · step 204 · 检查实际留下的版本"><img src="assets/trace/cs336-13-s204.webp" width="1600" height="246" alt="讲义选段 · wikipedia 第 294 行 · 检查实际留下的版本。课堂提醒，即使是公认质量较高的站点，给定快照也可能有问题。这里仅保留研究主题和结论，不展示干扰步骤。" /></figure>
<span>检查实际留下的版本 · wikipedia</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=204" title="在斯坦福讲义中定位第 204 号事件（从 0 起）">step 204 · L294</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2380" title="从 39:40 打开原片（新标签页，原站可能有声音）" aria-label="从 39:40 打开原片（新标签页，原站可能有声音）"><time>39:40</time></a> · 历史研究的结论行</span></div></header>
<div>
<h4 id="snapshot-title">检查实际留下的版本</h4>
<p>课堂提醒，即使是公认质量较高的站点，给定快照也可能有问题。这里仅保留研究主题和结论，不展示干扰步骤。</p>
</div>
</div>
</div>
</section>

所以还得想一想，如果存在有意干扰的人，所谓高质量的地方会不会也夹着坏材料？讲者猜测提到的问题后来已经修过；这是他的推测，并非对平台现状的确认。

### 39:50–41:56　要的是仓库，还是围着仓库发生的事？

代码不光有助于学编程。讲者还提到一种常见看法：代码可能帮助一般推理。讲义特意把后一条标成经验说法。

GitHub 也是活的服务，从 2008 年就有了，跟 Common Crawl 差不多同龄。讲者报的是约四亿两千万个仓库、约两千八百万个公开仓库，都是课堂给的量级。点进一个项目，有目录树、历史提交，还有 issue、拉取请求和评论。文件会被复制，仓库会被派生，所以重复非常多。

<section class="lecture-slide rag-ppt" id="repos" aria-labelledby="repos-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="repos-trace" title="讲义选段 · step 213 · 一份文件可以在许多项目出现"><img src="assets/trace/cs336-13-s213.webp" width="1600" height="506" alt="讲义选段 · github 第 304 行 · 一份文件可以在许多项目出现。一个仓库既不是一个文件，也不等于一段完整的讨论。复制、派生可能让同段代码在不同目录树里反复出现。" /></figure>
<span>一份文件可以在许多项目出现 · github</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=213" title="在斯坦福讲义中定位第 213 号事件（从 0 起）">step 213 · L304</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2440" title="从 40:40 打开原片（新标签页，原站可能有声音）" aria-label="从 40:40 打开原片（新标签页，原站可能有声音）"><time>40:40</time></a> · 仓库结构及重复一行</span></div></header>
<div>
<h4 id="repos-title">一份文件可以在许多项目出现</h4>
<p>一个仓库既不是一个文件，也不等于一段完整的讨论。复制、派生可能让同段代码在不同目录树里反复出现。</p>
</div>
</div>
</div>
</section>

在使用条件上，讲者以有 MIT、Apache 等宽松许可的公开仓库为例，说可以考虑拿来训练。这里仍要把范围说清：看到仓库上的许可，不等于所有内嵌材料、参与者发言和个人信息都由它覆盖。

如果你想看仓库本身，就应走 Git 这样的仓库接口，而不是把 GitHub 的网页逐页抓下来。如果关心人怎么一起做软件，另有事件资料。课堂谈到 GitHub Archive 按小时保存的事件流，像评论、点星和其他动作，很有意思。

<section class="lecture-slide rag-ppt" id="events" aria-labelledby="events-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="events-trace" title="讲义选段 · step 217 · 文件历史和平台活动是两条路"><img src="assets/trace/cs336-13-s217.webp" width="1600" height="402" alt="讲义选段 · github 第 309 行 · 文件历史和平台活动是两条路。讲义分列 Git 协议、平台 API 和按小时归档的事件。固定讲义中“GitHub Archive”的链接实际错指 arXiv 下载帮助，不能用那个链接核查软件事件，更不要把“每个动作”理解为覆盖所有私有活动。" /></figure>
<span>文件历史和平台活动是两条路 · github</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=217" title="在斯坦福讲义中定位第 217 号事件（从 0 起）">step 217 · L309</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2490" title="从 41:30 打开原片（新标签页，原站可能有声音）" aria-label="从 41:30 打开原片（新标签页，原站可能有声音）"><time>41:30</time></a> · 事件流一行</span></div></header>
<div>
<h4 id="events-title">文件历史和平台活动是两条路</h4>
<p>讲义分列 Git 协议、平台 API 和按小时归档的事件。固定讲义中“GitHub Archive”的链接实际错指 arXiv 下载帮助，不能用那个链接核查软件事件，更不要把“每个动作”理解为覆盖所有私有活动。</p>
</div>
</div>
</div>
</section>

还有 Software Heritage。它着力保存的是软件仓库，而不是 issue、评论这类平台活动。GitHub 也不是唯一有代码的地方，GitLab、Bitbucket 等的仓库也在汇集范围之内。

<section class="lecture-slide rag-ppt" id="heritage" aria-labelledby="heritage-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="heritage-trace" title="讲义选段 · step 221 · 换一个保存者，换了一种覆盖"><img src="assets/trace/cs336-13-s221.webp" width="1600" height="402" alt="讲义选段 · github 第 314 行 · 换一个保存者，换了一种覆盖。汇集许多代码平台，增加的是仓库覆盖；要研究评审互动，仍要找相应事件，而不是只读文件。" /></figure>
<span>换一个保存者，换了一种覆盖 · github</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=221" title="在斯坦福讲义中定位第 221 号事件（从 0 起）">step 221 · L314</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2510" title="从 41:50 打开原片（新标签页，原站可能有声音）" aria-label="从 41:50 打开原片（新标签页，原站可能有声音）"><time>41:50</time></a> · 软件保存项目</span></div></header>
<div>
<h4 id="heritage-title">换一个保存者，换了一种覆盖</h4>
<p>汇集许多代码平台，增加的是仓库覆盖；要研究评审互动，仍要找相应事件，而不是只读文件。</p>
</div>
</div>
</div>
</section>

### 41:56–43:18　同一篇 arXiv 论文，有几种训练输入？

arXiv 从 1991 年就让研究者分享论文了，起初是物理，后来有了许多其他领域。按课堂估计，约三百万份投稿。每一条有元数据、PDF，还可能有 LaTeX 源码。

这时听见「我们用 arXiv 训练」，应该马上感觉少了点东西。你是把 PDF 变成文本，还是直接处理那一堆源码文件？两种输入可不一样。

<section class="lecture-slide rag-ppt" id="papers" aria-labelledby="papers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="papers-trace" title="讲义选段 · step 230 · 题名、排好的版和排版前的材料"><img src="assets/trace/cs336-13-s230.webp" width="1600" height="454" alt="讲义选段 · arxiv 第 323 行 · 题名、排好的版和排版前的材料。元数据适合定位，PDF 保留视觉排版，源码可能分散在多个文件里。用同一个站点名称代替这几种对象，就漏掉了转换步骤。" /></figure>
<span>题名、排好的版和排版前的材料 · arxiv</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=230" title="在斯坦福讲义中定位第 230 号事件（从 0 起）">step 230 · L323</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2550" title="从 42:30 打开原片（新标签页，原站可能有声音）" aria-label="从 42:30 打开原片（新标签页，原站可能有声音）"><time>42:30</time></a> · 投稿组成</span></div></header>
<div>
<h4 id="papers-title">题名、排好的版和排版前的材料</h4>
<p>元数据适合定位，PDF 保留视觉排版，源码可能分散在多个文件里。用同一个站点名称代替这几种对象，就漏掉了转换步骤。</p>
</div>
</div>
</div>
</section>

这里有基本审核，但不是同行评审。作者可以保留权利，也可以选择某种 CC 许可。讲者觉得这里特别方便，因为可以先看元数据，再按各篇声明挑选；他估计采用 CC 的很多，甚至可能占多数。这个比例只是他的印象，不能把整个平台认作同一种许可。又是同样的建议：有批量取得途径，就不要逐页爬。

<section class="lecture-slide rag-ppt" id="paper-rights" aria-labelledby="paper-rights-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="paper-rights-trace" title="讲义选段 · step 234 · 权利信息和批量入口不互相替代"><img src="assets/trace/cs336-13-s234.webp" width="1600" height="402" alt="讲义选段 · arxiv 第 327 行 · 权利信息和批量入口不互相替代。讲义另列元数据和作品许可。即使发现一篇可读的论文，训练、翻译、再发布也要分别确认适用条件。" /></figure>
<span>权利信息和批量入口不互相替代 · arxiv</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=234" title="在斯坦福讲义中定位第 234 号事件（从 0 起）">step 234 · L327</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2590" title="从 43:10 打开原片（新标签页，原站可能有声音）" aria-label="从 43:10 打开原片（新标签页，原站可能有声音）"><time>43:10</time></a> · 许可和批量取得</span></div></header>
<div>
<h4 id="paper-rights-title">权利信息和批量入口不互相替代</h4>
<p>讲义另列元数据和作品许可。即使发现一篇可读的论文，训练、翻译、再发布也要分别确认适用条件。</p>
</div>
</div>
</div>
</section>

<section id="ask-origin" tabindex="-1" aria-label="问答：合成材料受限吗？爬虫怎么排除盗版书？">

### 43:18–45:07　问答：合成材料受限吗？爬虫怎么排除盗版书？

**学生**　模型生成的数据，用起来有什么限制？

**讲者**　你问的是哪种数据？

**学生**　模型生成的。

**讲者**　噢，明白了，像合成数据，能不能用，对吧？待会儿还会谈。简短说，我想大概可以。

> 43:34.640 那条字幕给两个词都加了疑问标记；随后讲者明确复述为模型生成的合成数据。短答里的「大概」要保留，后面的 CommonPile 讨论会给出另一种取舍。

**另一位学生**　用像〔43:49.840，名称前半不可辨〕Crawl 这样的采集服务时，刚才说有些网站上有大量盗版书，怎样确保这些网站没进抓取结果？

**讲者**　你不可能每个网站都看一遍，怎么保证都没问题？这正是困难所在，保证不了。我猜 Common Crawl 里很可能也有书，还有些你不应该拿来训练的材料。有人会主张合理使用。别忘了，书跟你自己写的网站也没那么不一样，两者都可能受保护。书正式出版了，作者真去主张权利也许更方便一些，但问题不会因此只出在书上。要是你真的非常谨慎，有一个办法，后面我会给你们看。

> 43:20 的预览在讲义目录，43:30–45:00 抽样见讲台。提问中的名称不能靠回答里出现的 Common Crawl 反推。可直接对照[后面的谨慎方案](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=commonpile)。

</section>

## 早期模型靠什么挑网页？

### 45:07–46:50　BERT 的“书”究竟是哪来的？

已经知道网上有什么，现在回到那些真正拿来建模型的数据集。讲者先说回到 2019 年，再往前一点，从 2018 年的 BERT 谈起。当时就说两项：Wikipedia 和书。可这第二项到底什么书？

Smashwords 让人自助出版电子书。照课堂的数字，2024 年上面约有五十万本。讲者提到 2015 年的一项工作，开头说从站点抓书，接着把范围收窄：取的是其中标价为零的那些，汇成 BooksCorpus。

<section class="lecture-slide rag-ppt" id="free-books" aria-labelledby="free-books-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="free-books-trace" title="讲义选段 · step 248 · 定价筛过一次，取得条件还要另查"><img src="assets/trace/cs336-13-s248.webp" width="1600" height="454" alt="讲义选段 · books_corpus 第 348 行 · 定价筛过一次，取得条件还要另查。前半部分说平台上有多少书；后半部分才说语料如何选书。平台书目总数不是 BooksCorpus 的册数。" /></figure>
<span>定价筛过一次，取得条件还要另查 · books_corpus</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=248" title="在斯坦福讲义中定位第 248 号事件（从 0 起）">step 248 · L348</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）" aria-label="从 46:00 打开原片（新标签页，原站可能有声音）"><time>46:00</time></a> · 自出版平台和零售价</span></div></header>
<div>
<h4 id="free-books-title">定价筛过一次，取得条件还要另查</h4>
<p>前半部分说平台上有多少书；后半部分才说语料如何选书。平台书目总数不是 BooksCorpus 的册数。</p>
</div>
</div>
</div>
</section>

那是大家不怎么留心这类问题的时候。这个集合在学术界用了许多年，照讲者的说法，后来因为服务条款问题下了架。你不用花钱就能拿到一本书，不等于你可以把这批书收集起来作别的用途。

另一个值得记住的转向，是序列开始以文档为单位，而不只是各自孤立的句子。他拿早期大量以句子为主的语言建模研究作对照。连续读下去，模型才有机会看到句子之间的承接。

<section class="lecture-slide rag-ppt" id="documents" aria-labelledby="documents-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="documents-trace" title="讲义选段 · step 252 · 长度之外，还有邻接关系"><img src="assets/trace/cs336-13-s252.webp" width="1600" height="298" alt="讲义选段 · bert 第 338 行 · 长度之外，还有邻接关系。讲义拿十亿词基准作对照。即使词数一样，把文档打成一堆互不相邻的句子，也会改变能学到的上下文。" /></figure>
<span>长度之外，还有邻接关系 · bert</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=252" title="在斯坦福讲义中定位第 252 号事件（从 0 起）">step 252 · L338</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2800" title="从 46:40 打开原片（新标签页，原站可能有声音）" aria-label="从 46:40 打开原片（新标签页，原站可能有声音）"><time>46:40</time></a> · 文档与句子的对照</span></div></header>
<div>
<h4 id="documents-title">长度之外，还有邻接关系</h4>
<p>讲义拿十亿词基准作对照。即使词数一样，把文档打成一堆互不相邻的句子，也会改变能学到的上下文。</p>
</div>
</div>
</div>
</section>

### 46:50–48:03　GPT-2：让社区帮忙选外链

到了 2019 年的 GPT-2，大家知道有 Common Crawl，可直接拿来的材料太杂。怎么找优质网页？有人想了个巧办法：Reddit 上一条帖子受到认可，它指向的外部页面大概也值得读。于是拿有一定 karma 的帖子，收集它们的外链所指向的页面。不是把帖子文本本身全拿来。这么做得到了约八百万页、40 GB 文本。

<section class="lecture-slide rag-ppt" id="webtext" aria-labelledby="webtext-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="webtext-trace" title="讲义选段 · step 258 · 分数挂在帖子上，选进来的是网页"><img src="assets/trace/cs336-13-s258.webp" width="1600" height="350" alt="讲义选段 · gpt2_webtext 第 355 行 · 分数挂在帖子上，选进来的是网页。一个帖子可能因为很多原因受欢迎，分数只是替外链质量作近似判断。47:17 和 51:56 字幕说“大于 3”，固定讲义写“至少 3”，正好等于 3 的边界不能靠这两处确定。" /></figure>
<span>分数挂在帖子上，选进来的是网页 · gpt2_webtext</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=258" title="在斯坦福讲义中定位第 258 号事件（从 0 起）">step 258 · L355</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2840" title="从 47:20 打开原片（新标签页，原站可能有声音）" aria-label="从 47:20 打开原片（新标签页，原站可能有声音）"><time>47:20</time></a> · 帖子和外链的条件</span></div></header>
<div>
<h4 id="webtext-title">分数挂在帖子上，选进来的是网页</h4>
<p>一个帖子可能因为很多原因受欢迎，分数只是替外链质量作近似判断。47:17 和 51:56 字幕说“大于 3”，固定讲义写“至少 3”，正好等于 3 的边界不能靠这两处确定。</p>
</div>
</div>
</div>
</section>

原来的 WebText 没有随模型一起放出来，后来倒有一个不少人用过的开放复做版本。往后看时，不妨始终留意两个决定：从什么地方收，收来之后又按什么筛。

<section class="lecture-slide rag-ppt" id="openweb" aria-labelledby="openweb-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="openweb-trace" title="讲义选段 · step 262 · 复做思路，不是取得原快照"><img src="assets/trace/cs336-13-s262.webp" width="1600" height="350" alt="讲义选段 · gpt2_webtext 第 360 行 · 复做思路，不是取得原快照。讲义在 OpenWebTextCorpus 下列出提取帖子所含 URL、用 fastText 识别英语、去掉近重复。连选择条件一样也不能保证当时访问到的页面一样。" /></figure>
<span>复做思路，不是取得原快照 · gpt2_webtext</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=262" title="在斯坦福讲义中定位第 262 号事件（从 0 起）">step 262 · L360</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2860" title="从 47:40 打开原片（新标签页，原站可能有声音）" aria-label="从 47:40 打开原片（新标签页，原站可能有声音）"><time>47:40</time></a> · 复做版本的加工步骤</span></div></header>
<div>
<h4 id="openweb-title">复做思路，不是取得原快照</h4>
<p>讲义在 OpenWebTextCorpus 下列出提取帖子所含 URL、用 fastText 识别英语、去掉近重复。连选择条件一样也不能保证当时访问到的页面一样。</p>
</div>
</div>
</div>
</section>

### 48:03–49:29　CCNet：能不能让许多语言都用上同一套流程？

当时 Facebook 做 CCNet，目标是自动构建大规模的优质预训练材料，尤其想帮到低资源语言。如果每个步骤都要人专为英语仔细设计，那就不合适了。

他们先去重复，再用语言识别分类器，留下需要的语言。可怎么选出质量比较好的部分？这回换个判断标准：像不像 Wikipedia。大家觉得百科质量好，就在百科上训练语言模型，拿它给新文档打分，看这样的文本在它眼里有多自然。

<section class="lecture-slide rag-ppt" id="ccnet" aria-labelledby="ccnet-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ccnet-trace" title="讲义选段 · step 273 · 判断语言和判断风格不是一件事"><img src="assets/trace/cs336-13-s273.webp" width="1600" height="454" alt="讲义选段 · ccnet 第 372 行 · 判断语言和判断风格不是一件事。轻度规范化后去掉重复段落，识别目标语言，再用百科训练的五元语言模型估计相似程度。最后那一关偏爱什么，取决于拿什么训练了打分器。" /></figure>
<span>判断语言和判断风格不是一件事 · ccnet</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=273" title="在斯坦福讲义中定位第 273 号事件（从 0 起）">step 273 · L372</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）" aria-label="从 49:00 打开原片（新标签页，原站可能有声音）"><time>49:00</time></a> · 百科模型给文档打分</span></div></header>
<div>
<h4 id="ccnet-title">判断语言和判断风格不是一件事</h4>
<p>轻度规范化后去掉重复段落，识别目标语言，再用百科训练的五元语言模型估计相似程度。最后那一关偏爱什么，取决于拿什么训练了打分器。</p>
</div>
</div>
</div>
</section>

所以，WebText 借的是社区外链，这里借的是百科式语言。讲者说他们在相应的 BERT 实验里，用这种办法可以找到比单纯百科大得多的材料，效果也能超过只训百科。CCNet 这个名字后面还会出现，它也指这套工具。

### 49:29–51:46　C4：如果只写几条看得懂的规则呢？

Google 在 2019 年有篇很长的报告，最有名的是 T5，主张把各种自然语言任务放进文本到文本的统一形式。不过讲者觉得，里面另一项重要贡献是 C4。

那时常碰到的两难，一边是小而精的集合，一边是很大但夹杂太多无用东西的 Common Crawl。直接训练，效果很差。怎样留下足够大而且足够好的部分？已经看过 Reddit 外链、百科语言模型，这一回索性写一组规则。办法简单，效果还真不错。

<section class="lecture-slide rag-ppt" id="rules" aria-labelledby="rules-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rules-trace" title="讲义选段 · step 287 · 先分清删一行，还是扔掉整页"><img src="assets/trace/cs336-13-s287.webp" width="1600" height="558" alt="讲义选段 · t5_c4 第 391 行 · 先分清删一行，还是扔掉整页。讲义从 2019 年 4 月的一次抓取谈起。句末标点、词数约束作用于行；句子太少、命中某些词或模板等条件则可能淘汰整页。50:46 的口述为超过五词，讲义为至少五词。" /></figure>
<span>先分清删一行，还是扔掉整页 · t5_c4</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=287" title="在斯坦福讲义中定位第 287 号事件（从 0 起）">step 287 · L391</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3050" title="从 50:50 打开原片（新标签页，原站可能有声音）" aria-label="从 50:50 打开原片（新标签页，原站可能有声音）"><time>50:50</time></a> · 行和整页的条件</span></div></header>
<div>
<h4 id="rules-title">先分清删一行，还是扔掉整页</h4>
<p>讲义从 2019 年 4 月的一次抓取谈起。句末标点、词数约束作用于行；句子太少、命中某些词或模板等条件则可能淘汰整页。50:46 的口述为超过五词，讲义为至少五词。</p>
</div>
</div>
</div>
</section>

例如行要用标点收尾，还要够长；页里连三个句子都没有，删。出现词表里的某些词，删。使用条款那样大段重复的套话也不想要。有一个符号特别有意思：左花括号。把带它的页面去掉，也就去掉了很多代码。可见当时并没在想着怎么训一个编程模型。最后还要筛成英语。

结果是约 1,560 亿 token，口头说约 800 GB，讲义写 806 GB。跟 GPT-2 的 40 GB 比，已经大出很多。后来有人分析 C4，究竟哪些站点特别常见？讲者在图上点出了百科和专利。

<section class="lecture-slide rag-ppt" id="domains" aria-labelledby="domains-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="domains-trace" title="讲义插图 · step 293 · 不要把最长的条读成页面最多"><img src="assets/trace/cs336-13-s293.webp" width="1600" height="770" alt="讲义插图 · t5_c4 第 399 行 · 不要把最长的条读成页面最多。左边按域名后缀分，右边按站点分。横轴标的是 token 数，而且用对数刻度。右图顶部可见专利站、英语百科普通版和移动版。" /></figure>
<span>不要把最长的条读成页面最多 · t5_c4</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=293" title="在斯坦福讲义中定位第 293 号事件（从 0 起）">step 293 · L399</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3100" title="从 51:40 打开原片（新标签页，原站可能有声音）" aria-label="从 51:40 打开原片（新标签页，原站可能有声音）"><time>51:40</time></a> · 两组蓝色横条</span></div></header>
<div>
<h4 id="domains-title">不要把最长的条读成页面最多</h4>
<p>左边按域名后缀分，右边按站点分。横轴标的是 token 数，而且用对数刻度。右图顶部可见专利站、英语百科普通版和移动版。</p>
</div>
</div>
</div>
</section>

### 51:46–52:44　抓了十二次，怎么还是凑不出 40 GB？

还有个附带的试验，也来做一份像 WebText 的材料：用 Reddit 上得分达到门槛的帖子的外链来挑网页。把十二次抓取放在一起，得到约 17 GB。刚才 WebText 报了多少？40 GB。讲者说，如果该有的页面全在，怎么会差这么多？这提示 Common Crawl 可能没有覆盖全。他又说当时用这份材料，几个 NLP 基准的表现有改善。

<section class="lecture-slide rag-ppt" id="missing" aria-labelledby="missing-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="missing-trace" title="讲义选段 · step 296 · 有差距，不等于知道漏掉几成"><img src="assets/trace/cs336-13-s296.webp" width="1600" height="454" alt="讲义选段 · t5_c4 第 403 行 · 有差距，不等于知道漏掉几成。两边报告的是文本体积。地址清单、访问时间、抽取、去重等都可能不同，不能把 17 除以 40 当成从同一清单测出的页面召回率。" /></figure>
<span>有差距，不等于知道漏掉几成 · t5_c4</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=296" title="在斯坦福讲义中定位第 296 号事件（从 0 起）">step 296 · L403</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3140" title="从 52:20 打开原片（新标签页，原站可能有声音）" aria-label="从 52:20 打开原片（新标签页，原站可能有声音）"><time>52:20</time></a> · 十二批与两种体积</span></div></header>
<div>
<h4 id="missing-title">有差距，不等于知道漏掉几成</h4>
<p>两边报告的是文本体积。地址清单、访问时间、抽取、去重等都可能不同，不能把 17 除以 40 当成从同一清单测出的页面召回率。</p>
</div>
</div>
</div>
</section>

[换一个有明确目标清单的例子，试算真正的覆盖](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=coverage)

## 多找几个地方，还是把一种材料做得更好？

### 52:44–54:05　GPT-3 把哪些东西放到了一起？

刚才有人工规则、像百科的程度、社区外链。到 GPT-3，他们自己处理了一批 Common Crawl，又用 WebText 的扩展版。注意，两个集合并不互斥。外链指向的页面也可能进了通用抓取，只是前一种找法得到的分布更有针对性。

还有 Books1、Books2，论文只说互联网上的书，到底是哪几批，读者还是不知道。再加 Wikipedia。讲者口头说大约五百 GB、四千亿 token；固定讲义的体积一行写 570 GB。这些是课堂拿来比较量级的数，不是能反推出一个统一换算系数的一对精确数。

<section class="lecture-slide rag-ppt" id="gpt" aria-labelledby="gpt-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpt-trace" title="讲义选段 · step 304 · 名字不等于清单"><img src="assets/trace/cs336-13-s304.webp" width="1600" height="454" alt="讲义选段 · gpt3 第 411 行 · 名字不等于清单。受定向选择的网页、通用抓取、两组书和百科放在同一页上。既有可能重叠的项目，也有光看名称不知道组成的项目。" /></figure>
<span>名字不等于清单 · gpt3</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=304" title="在斯坦福讲义中定位第 304 号事件（从 0 起）">step 304 · L411</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3200" title="从 53:20 打开原片（新标签页，原站可能有声音）" aria-label="从 53:20 打开原片（新标签页，原站可能有声音）"><time>53:20</time></a> · Books1 和 Books2</span></div></header>
<div>
<h4 id="gpt-title">名字不等于清单</h4>
<p>受定向选择的网页、通用抓取、两组书和百科放在同一页上。既有可能重叠的项目，也有光看名称不知道组成的项目。</p>
</div>
</div>
</div>
</section>

那怎么处理 Common Crawl？干脆训练一个分类器，一边是他们先认作高质量的材料，一边是其他网页，让它学会区分。然后还得做模糊去重，因为不同来源之间已经有重叠。这就多了一条路线：给它两组例子，让它自己学什么像「好」。

<section class="lecture-slide rag-ppt" id="proxy" aria-labelledby="proxy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="proxy-trace" title="讲义选段 · step 309 · 两步分别在消除什么？"><img src="assets/trace/cs336-13-s309.webp" width="1600" height="350" alt="讲义选段 · gpt3 第 418 行 · 两步分别在消除什么？。分类器借 WebText、百科和书等作参照；相似性检查另问，同一材料是不是以不同样子进了不止一个集合。高分不代表独立。" /></figure>
<span>两步分别在消除什么？ · gpt3</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=309" title="在斯坦福讲义中定位第 309 号事件（从 0 起）">step 309 · L418</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3230" title="从 53:50 打开原片（新标签页，原站可能有声音）" aria-label="从 53:50 打开原片（新标签页，原站可能有声音）"><time>53:50</time></a> · 分类器与模糊去重</span></div></header>
<div>
<h4 id="proxy-title">两步分别在消除什么？</h4>
<p>分类器借 WebText、百科和书等作参照；相似性检查另问，同一材料是不是以不同样子进了不止一个集合。高分不代表独立。</p>
</div>
</div>
</div>
</section>

### 54:05–55:23　The Pile：志愿者能找出多少种材料？

GPT-3 出来是件大事。有人开始想，能不能把类似的工作公开做出来？EleutherAI 有一群人就在 Discord 上讨论、协调，都来找自己觉得值得收的材料，最后做成 The Pile。哪怕今天回看，名单也相当丰富。

<section class="lecture-slide rag-ppt" id="pile" aria-labelledby="pile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pile-trace" title="讲义插图 · step 317 · 先读原始量，再乘使用轮次"><img src="assets/trace/cs336-13-s317.webp" width="1600" height="1312" alt="讲义插图 · the_pile 第 427 行 · 先读原始量，再乘使用轮次。表里共 22 项。比如 arXiv 这一行从 56.21 GiB 乘两遍到 112.42 GiB。最下面 825.18 GiB 与 1,254.20 GiB 分属原始量和按轮次折算的量，不是多收了一批文章。" /></figure>
<span>先读原始量，再乘使用轮次 · the_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=317" title="在斯坦福讲义中定位第 317 号事件（从 0 起）">step 317 · L427</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a> · 多来源总表</span></div></header>
<div>
<h4 id="pile-title">先读原始量，再乘使用轮次</h4>
<p>表里共 22 项。比如 arXiv 这一行从 56.21 GiB 乘两遍到 112.42 GiB。最下面 825.18 GiB 与 1,254.20 GiB 分属原始量和按轮次折算的量，不是多收了一批文章。</p>
</div>
</div>
</div>
</section>

上面有网页、PubMed、下一段要说的 Books3，还有 arXiv、GitHub、Wikipedia、IRC 对话、另一套书和哲学论文等。讲义还特意注明，一般网页可从 WARC 重新抽取，论文也可以用源码，而不是一律拿站方现成的纯文本。

翻到最后几行，居然还有一批安然公司的邮件。讲者把它同公司出事后调查期间材料被公开联系起来。能碰到规模像样的邮件集合很难得，可要是这就是你手里的电子邮件，那它代表的「人通常怎么写邮件」也太特别了。能拿到的分布，不一定就是你在找的分布。

<section class="lecture-slide rag-ppt" id="enron" aria-labelledby="enron-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="enron-trace" title="讲义选段 · step 322 · 有这种文体，不等于抽到了普通邮件"><img src="assets/trace/cs336-13-s322.webp" width="1600" height="454" alt="讲义选段 · the_pile 第 433 行 · 有这种文体，不等于抽到了普通邮件。一批来自特定组织、特定时期的历史通信有明显选择性。这里仅对照讲义列出的类别，不展示任何信件、参与者或联系信息。" /></figure>
<span>有这种文体，不等于抽到了普通邮件 · the_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=322" title="在斯坦福讲义中定位第 322 号事件（从 0 起）">step 322 · L433</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3320" title="从 55:20 打开原片（新标签页，原站可能有声音）" aria-label="从 55:20 打开原片（新标签页，原站可能有声音）"><time>55:20</time></a> · 科研资料与特定邮件集合</span></div></header>
<div>
<h4 id="enron-title">有这种文体，不等于抽到了普通邮件</h4>
<p>一批来自特定组织、特定时期的历史通信有明显选择性。这里仅对照讲义列出的类别，不展示任何信件、参与者或联系信息。</p>
</div>
</div>
</div>
</section>

### 55:23–56:45　两批书，沿原路找回去

讲书，得先说 1971 年开始的 Project Gutenberg。讲者强调，它考虑作品是否通过了版权方面的核查，大量书已经进入公有领域。PG-19 又从中挑了一批。讲者把出版截止年说成了 2019，还用前面提过的保护年限推想为什么会有这么多旧书。

<section class="lecture-slide rag-ppt" id="pg" aria-labelledby="pg-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pg-trace" title="讲义选段 · step 329 · 这里应读作 1919 年以前出版"><img src="assets/trace/cs336-13-s329.webp" width="1600" height="506" alt="讲义选段 · project_gutenberg 第 446 行 · 这里应读作 1919 年以前出版。字幕和固定讲义都写了 2019。项目作者的 README 说的是出版年份早于 1919，不是抓取年份、项目年份，更不是一条通用的版权到期规则。" /></figure>
<span>这里应读作 1919 年以前出版 · project_gutenberg</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=329" title="在斯坦福讲义中定位第 329 号事件（从 0 起）">step 329 · L446</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3350" title="从 55:50 打开原片（新标签页，原站可能有声音）" aria-label="从 55:50 打开原片（新标签页，原站可能有声音）"><time>55:50</time></a> · PG-19 截止年一行</span></div></header>
<div>
<h4 id="pg-title">这里应读作 1919 年以前出版</h4>
<p>字幕和固定讲义都写了 2019。项目作者的 README 说的是出版年份早于 1919，不是抓取年份、项目年份，更不是一条通用的版权到期规则。</p>
</div>
</div>
</div>
</section>

另一批是 The Pile 里的 Books3。课堂说约二十万本，讲义给出的量级是 19.6 万，来自影子图书馆，其中有不少读者熟悉的当代作家。讲者感慨，2020 年时不少人没有留意这个问题，已经有人拿去训了，后来它被下架了。他明确劝大家不要再用。这个名字还会回来，因为上游用过它，会影响后来沿用那条配方的人。

<section class="lecture-slide rag-ppt" id="book-chain" aria-labelledby="book-chain-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="book-chain-trace" title="讲义选段 · step 336 · 同是书，出处不同"><img src="assets/trace/cs336-13-s336.webp" width="1600" height="246" alt="讲义选段 · books3 第 453 行 · 同是书，出处不同。有作者主动发布、有经过清理的历史作品，也有取得方式引起争议的副本。这个历史例子只讨论沿袭关系，不提供书目、访问渠道或原文。" /></figure>
<span>同是书，出处不同 · books3</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=336" title="在斯坦福讲义中定位第 336 号事件（从 0 起）">step 336 · L453</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3400" title="从 56:40 打开原片（新标签页，原站可能有声音）" aria-label="从 56:40 打开原片（新标签页，原站可能有声音）"><time>56:40</time></a> · 相关集合的下架说明</span></div></header>
<div>
<h4 id="book-chain-title">同是书，出处不同</h4>
<p>有作者主动发布、有经过清理的历史作品，也有取得方式引起争议的副本。这个历史例子只讨论沿袭关系，不提供书目、访问渠道或原文。</p>
</div>
</div>
</div>
</section>

### 56:45–58:05　Stack Exchange：预训练里早有长得像监督样本的内容

Stack Exchange 大家可能常用，以前也许用得更多。它从 2008 年前后的程序问答发展到很多主题，用户提问，另一些人回答。

为什么我觉得这很有意思？一说预训练，大家就想到百科那样一段段正文。可网络上有些内容已经很像监督训练要给模型看的东西了：问题就是用户真的会问的，后面跟着解答。模型会一些问答行为，也许就跟读过这种结构有关，不必把什么都归于神奇的涌现。

<section class="lecture-slide rag-ppt" id="answers" aria-labelledby="answers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="answers-trace" title="讲义选段 · step 344 · 原本就有“问完接着答”的结构"><img src="assets/trace/cs336-13-s344.webp" width="1600" height="402" alt="讲义选段 · stackexchange 第 463 行 · 原本就有“问完接着答”的结构。讨论站的用户先后写出问题与回答，不一定需要另请标注者配对。这里只是讲者对潜在学习信号的解释，不是对某项能力做了归因实验。" /></figure>
<span>原本就有“问完接着答”的结构 · stackexchange</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=344" title="在斯坦福讲义中定位第 344 号事件（从 0 起）">step 344 · L463</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3450" title="从 57:30 打开原片（新标签页，原站可能有声音）" aria-label="从 57:30 打开原片（新标签页，原站可能有声音）"><time>57:30</time></a> · 问答形式和实际应用</span></div></header>
<div>
<h4 id="answers-title">原本就有“问完接着答”的结构</h4>
<p>讨论站的用户先后写出问题与回答，不一定需要另请标注者配对。这里只是讲者对潜在学习信号的解释，不是对某项能力做了归因实验。</p>
</div>
</div>
</div>
</section>

此外还有票数等元数据，可以拿来做选择。又一次，不必逐页爬，课堂提的是站方成批导出的材料。

<section class="lecture-slide rag-ppt" id="votes" aria-labelledby="votes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="votes-trace" title="讲义选段 · step 346 · 文本之外，哪些字段还值得保留？"><img src="assets/trace/cs336-13-s346.webp" width="1600" height="298" alt="讲义选段 · stackexchange 第 465 行 · 文本之外，哪些字段还值得保留？。讲义提及票数、评论、标签和 XML 导出。票数提供一种排序线索，并不保证答案正确；也不能从“匿名化”一词断言文本里不再有个人信息。" /></figure>
<span>文本之外，哪些字段还值得保留？ · stackexchange</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=346" title="在斯坦福讲义中定位第 346 号事件（从 0 起）">step 346 · L465</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）" aria-label="从 58:00 打开原片（新标签页，原站可能有声音）"><time>58:00</time></a> · 元数据与批量导出</span></div></header>
<div>
<h4 id="votes-title">文本之外，哪些字段还值得保留？</h4>
<p>讲义提及票数、评论、标签和 XML 导出。票数提供一种排序线索，并不保证答案正确；也不能从“匿名化”一词断言文本里不再有个人信息。</p>
</div>
</div>
</div>
</section>

### 58:05–59:40　Gopher：把做法交代得很细，材料却只用了一部分

现在到 2021 年。DeepMind 有个叫 Gopher 的模型，讲者说它没有发布，后来的 Chinchilla 又盖过了它的名气。但他很推荐读这篇文章，原因是数据处理交代得特别细。说到这儿他又补了一句：当然，除了那些没告诉你数据里究竟有什么的地方。

<section class="lecture-slide rag-ppt" id="massive" aria-labelledby="massive-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="massive-trace" title="讲义选段 · step 359 · 先把两个相似的名字分开"><img src="assets/trace/cs336-13-s359.webp" width="1600" height="662" alt="讲义选段 · gopher_massivetext 第 479 行 · 先把两个相似的名字分开。总集合叫 MassiveText，自己处理的那块网络文本叫 MassiveWeb。它同 C4、书、新闻、代码仓库和百科并列。讲者在说披露程度，不是声称原论文完全没写其他来源。" /></figure>
<span>先把两个相似的名字分开 · gopher_massivetext</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=359" title="在斯坦福讲义中定位第 359 号事件（从 0 起）">step 359 · L479</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3520" title="从 58:40 打开原片（新标签页，原站可能有声音）" aria-label="从 58:40 打开原片（新标签页，原站可能有声音）"><time>58:40</time></a> · MassiveText 的来源表列</span></div></header>
<div>
<h4 id="massive-title">先把两个相似的名字分开</h4>
<p>总集合叫 MassiveText，自己处理的那块网络文本叫 MassiveWeb。它同 C4、书、新闻、代码仓库和百科并列。讲者在说披露程度，不是声称原论文完全没写其他来源。</p>
</div>
</div>
</div>
</section>

他们保留英文，去重，网页质量还是用人工规则来筛。一部分原因就是觉得这样能控制得更具体。现在你该能看出有两派了：有人愿意写规则，有人愿意训分类器。最后留下的文字确实跟名字一样多，可真正训 Gopher 时，只用了总量中的一小部分。

<section class="lecture-slide rag-ppt" id="subset" aria-labelledby="subset-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="subset-trace" title="讲义选段 · step 364 · 比率的分母不是 TB"><img src="assets/trace/cs336-13-s364.webp" width="1600" height="454" alt="讲义选段 · gopher_massivetext 第 486 行 · 比率的分母不是 TB。讲义列约 10.5 TB、训练 300B token，并把后者略写成 12%。论文 §3.4 写约 12.8%，分母是整个集合的 token。不同来源的使用份额还非常不均匀。" /></figure>
<span>比率的分母不是 TB · gopher_massivetext</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=364" title="在斯坦福讲义中定位第 364 号事件（从 0 起）">step 364 · L486</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3570" title="从 59:30 打开原片（新标签页，原站可能有声音）" aria-label="从 59:30 打开原片（新标签页，原站可能有声音）"><time>59:30</time></a> · 处理步骤和实际训练量</span></div></header>
<div>
<h4 id="subset-title">比率的分母不是 TB</h4>
<p>讲义列约 10.5 TB、训练 300B token，并把后者略写成 12%。论文 §3.4 写约 12.8%，分母是整个集合的 token。不同来源的使用份额还非常不均匀。</p>
</div>
</div>
</div>
</section>

[直接算为什么总量只够 12.8%，百科的名义用量却能超过一遍](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=gopher-mix)

### 59:40–61:53　LLaMA：百科本身，和百科引用的页面

讲者说，早期 LLaMA 的一大好处，是数据处理讲得相当具体。在那些并没把一切都开放的模型里，这样交代的后来越来越少。

> **编者校注 · 59:40**　字幕和讲义目录把初代 LLaMA 放在 2022 年；首篇论文的 arXiv 元数据为 2023 年 2 月 27 日。不要把数据的采集年份和论文首次发布日期混成一个年份。

Common Crawl 这一块用了刚讲过的 CCNet，但分类目标值得听仔细：判断一个页面像不像 Wikipedia **引用的资料**，而不是像不像百科条目。百科正文可能风格太固定了；既然它引用了另一批文章，何不把那些页面当作好的例子？

<section class="lecture-slide rag-ppt" id="reference" aria-labelledby="reference-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reference-trace" title="讲义选段 · step 369 · 正例向外挪了一跳"><img src="assets/trace/cs336-13-s369.webp" width="1600" height="350" alt="讲义选段 · llama 第 491 行 · 正例向外挪了一跳。条目是写给百科读者的，参考资料可能是新闻、报告或别的文体。更换正例改变了筛选偏好，并不保证外部每一篇都正确。" /></figure>
<span>正例向外挪了一跳 · llama</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=369" title="在斯坦福讲义中定位第 369 号事件（从 0 起）">step 369 · L491</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3620" title="从 60:20 打开原片（新标签页，原站可能有声音）" aria-label="从 60:20 打开原片（新标签页，原站可能有声音）"><time>60:20</time></a> · 百科引文作目标</span></div></header>
<div>
<h4 id="reference-title">正例向外挪了一跳</h4>
<p>条目是写给百科读者的，参考资料可能是新闻、报告或别的文体。更换正例改变了筛选偏好，并不保证外部每一篇都正确。</p>
</div>
</div>
</div>
</section>

还有 C4，经过许可筛选等处理的 GitHub 代码，Wikipedia，Project Gutenberg 和 Books3。看后面这条链：论文里明写了用 Books3，那从哪里来？从 The Pile。再往上？影子图书馆。讲者据此解释，为什么有些开发者后来不那么愿意把用过的数据一一列出来。

<section class="lecture-slide rag-ppt" id="upstream" aria-labelledby="upstream-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="upstream-trace" title="讲义选段 · step 373 · 名字能把下游连到上游"><img src="assets/trace/cs336-13-s373.webp" width="1600" height="454" alt="讲义选段 · llama 第 495 行 · 名字能把下游连到上游。同一个清单里，两种书的取得路径并不相同。论文使用 LaTeX，问答还涉及答案顺序；把名字抄完，仍少了加工办法。" /></figure>
<span>名字能把下游连到上游 · llama</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=373" title="在斯坦福讲义中定位第 373 号事件（从 0 起）">step 373 · L495</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）" aria-label="从 61:00 打开原片（新标签页，原站可能有声音）"><time>61:00</time></a> · 书籍一行</span></div></header>
<div>
<h4 id="upstream-title">名字能把下游连到上游</h4>
<p>同一个清单里，两种书的取得路径并不相同。论文使用 LaTeX，问答还涉及答案顺序；把名字抄完，仍少了加工办法。</p>
</div>
</div>
</div>
</section>

再加用 LaTeX 处理的 arXiv、Stack Exchange 等，得到约 1.2 万亿 token。没放出这一整套数据，但描述已经详细到 Together 可以照思路做 RedPajama v1，别人又接着用它。讲者说，这个复做版最初也有 Books3，后来已经去掉了。一次早期决定，能一路传到很远。

<section class="lecture-slide rag-ppt" id="pajama" aria-labelledby="pajama-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pajama-trace" title="讲义选段 · step 377 · 描述、原集、复做版和再去重版分别看"><img src="assets/trace/cs336-13-s377.webp" width="1600" height="350" alt="讲义选段 · llama 第 500 行 · 描述、原集、复做版和再去重版分别看。预览 61:30 和 61:40 可见的仍是讲义里的链接及下一行 SlimPajama，不是打开的数据集清单。关于移除 Books3 的话来自讲者，不能说是这里亲眼查到的网页变更。" /></figure>
<span>描述、原集、复做版和再去重版分别看 · llama</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=377" title="在斯坦福讲义中定位第 377 号事件（从 0 起）">step 377 · L500</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3690" title="从 61:30 打开原片（新标签页，原站可能有声音）" aria-label="从 61:30 打开原片（新标签页，原站可能有声音）"><time>61:30</time></a> · 复做版本的链接行</span></div></header>
<div>
<h4 id="pajama-title">描述、原集、复做版和再去重版分别看</h4>
<p>预览 61:30 和 61:40 可见的仍是讲义里的链接及下一行 SlimPajama，不是打开的数据集清单。关于移除 Books3 的话来自讲者，不能说是这里亲眼查到的网页变更。</p>
</div>
</div>
</div>
</section>

### 61:53–63:26　只认真做网页，可不可以不另配一大堆集合？

RefinedWeb 想说明，光网页也可以做得很好。我们刚才一直在谈 GitHub、arXiv、Stack Exchange 等专门来源；可换个角度看，网上原本什么类型都有。那就试试主要靠一般抓取，重点放在把网页做对。

先认真把 HTML 转成文本，用 Gopher 那一类规则筛，尽量避免用质量模型把分布收得太窄，再去重复。讲者提到约五万亿 token，其中放出来约六千亿。整个处理结果和实际发布的那部分又不是一个量。

<section class="lecture-slide rag-ppt" id="refined" aria-labelledby="refined-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="refined-trace" title="讲义选段 · step 388 · 发布量小于建成的总量"><img src="assets/trace/cs336-13-s388.webp" width="1600" height="402" alt="讲义选段 · refinedweb 第 511 行 · 发布量小于建成的总量。从 WARC 开始重新抽取，按规则挑选，再做相似性去重。回避模型式质量判断是当时的设计动机，不代表规则已经消除了偏差。" /></figure>
<span>发布量小于建成的总量 · refinedweb</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=388" title="在斯坦福讲义中定位第 388 号事件（从 0 起）">step 388 · L511</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3770" title="从 62:50 打开原片（新标签页，原站可能有声音）" aria-label="从 62:50 打开原片（新标签页，原站可能有声音）"><time>62:50</time></a> · 网页方案的规模行</span></div></header>
<div>
<h4 id="refined-title">发布量小于建成的总量</h4>
<p>从 WARC 开始重新抽取，按规则挑选，再做相似性去重。回避模型式质量判断是当时的设计动机，不代表规则已经消除了偏差。</p>
</div>
</div>
</div>
</section>

Hugging Face 的 FineWeb 从复做 RefinedWeb 出发，又改了不少。讲者说，拿当时许多批 Common Crawl，按规则过滤、去重、处理个人信息，最后约十五万亿 token。注意一下这些集合增长的速度。

<section class="lecture-slide rag-ppt" id="fine" aria-labelledby="fine-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fine-trace" title="讲义选段 · step 396 · “不用模型”要看究竟管哪一步"><img src="assets/trace/cs336-13-s396.webp" width="1600" height="506" alt="讲义选段 · refinedweb 第 520 行 · “不用模型”要看究竟管哪一步。讲义还列出 95 批、语言判断，以及邮件地址和公网 IP 的处理。回避某类质量模型，不代表不做语言识别；处理若干标识，也不是承诺所有身份线索都被清掉。" /></figure>
<span>“不用模型”要看究竟管哪一步 · refinedweb</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=396" title="在斯坦福讲义中定位第 396 号事件（从 0 起）">step 396 · L520</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3800" title="从 63:20 打开原片（新标签页，原站可能有声音）" aria-label="从 63:20 打开原片（新标签页，原站可能有声音）"><time>63:20</time></a> · FineWeb 的末行</span></div></header>
<div>
<h4 id="fine-title">“不用模型”要看究竟管哪一步</h4>
<p>讲义还列出 95 批、语言判断，以及邮件地址和公网 IP 的处理。回避某类质量模型，不代表不做语言识别；处理若干标识，也不是承诺所有身份线索都被清掉。</p>
</div>
</div>
</div>
</section>

[第 14 讲：FineWeb 的版本与论文正文](#/c/stanford-cs336-2026/lec/lec14?v=materials)

### 63:26–64:37　Dolma：同一个流程里，哪些地方用了模型？

接着看 AI2 的 Dolma。有自己处理的 Common Crawl，有一会儿会讲的 The Stack，还有已经认识的 C4 和其他材料。Reddit 那一块来自 Pushshift，讲者说那时还能取得这些资料，后来访问条件收紧了。学术材料则用 AI2 的 Semantic Scholar 积累的论文来做。

<section class="lecture-slide rag-ppt" id="dolma" aria-labelledby="dolma-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dolma-trace" title="讲义插图 · step 401 · 同一列比较，同一行换单位"><img src="assets/trace/cs336-13-s401.webp" width="1600" height="830" alt="讲义插图 · dolma 第 525 行 · 同一列比较，同一行换单位。Reddit 约 3.77 亿文档，The Stack 约 2.10 亿；看最右边的 Llama token，却分别是 89B 和 411B。第一列的 GB、文档数、词数、token 数不能互换。合计 3,059B 是全表，不只网页一项。" /></figure>
<span>同一列比较，同一行换单位 · dolma</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=401" title="在斯坦福讲义中定位第 401 号事件（从 0 起）">step 401 · L525</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3820" title="从 63:40 打开原片（新标签页，原站可能有声音）" aria-label="从 63:40 打开原片（新标签页，原站可能有声音）"><time>63:40</time></a> · 分来源的四种数量</span></div></header>
<div>
<h4 id="dolma-title">同一列比较，同一行换单位</h4>
<p>Reddit 约 3.77 亿文档，The Stack 约 2.10 亿；看最右边的 Llama token，却分别是 89B 和 411B。第一列的 GB、文档数、词数、token 数不能互换。合计 3,059B 是全表，不只网页一项。</p>
</div>
</div>
</div>
</section>

细看网页处理，识别语言用的是模型，到了质量过滤又特意避免模型，处理有害内容时则同时有规则和分类器。为什么听起来前后矛盾？因为它们在做三个不同的判断。讲者把成品规模概括为约三万亿 token。

<section class="lecture-slide rag-ppt" id="dolma-filter" aria-labelledby="dolma-filter-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dolma-filter-trace" title="讲义选段 · step 408 · 先问分类器在分什么"><img src="assets/trace/cs336-13-s408.webp" width="1600" height="454" alt="讲义选段 · dolma 第 534 行 · 先问分类器在分什么。fastText 用于语言，Gopher、C4 一类规则用于质量，Jigsaw 分类器和规则用于另一种风险；下面还有 Bloom 过滤器去重。一个“筛过了”不能代替这几项说明。" /></figure>
<span>先问分类器在分什么 · dolma</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=408" title="在斯坦福讲义中定位第 408 号事件（从 0 起）">step 408 · L534</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3870" title="从 64:30 打开原片（新标签页，原站可能有声音）" aria-label="从 64:30 打开原片（新标签页，原站可能有声音）"><time>64:30</time></a> · 三种判断并列</span></div></header>
<div>
<h4 id="dolma-filter-title">先问分类器在分什么</h4>
<p>fastText 用于语言，Gopher、C4 一类规则用于质量，Jigsaw 分类器和规则用于另一种风险；下面还有 Bloom 过滤器去重。一个“筛过了”不能代替这几项说明。</p>
</div>
</div>
</div>
</section>

### 64:37–67:26　同叫质量过滤，分类器看过哪些正例？

讲者觉得，DataComp-LM 可能是让模型式质量过滤逐渐成为常规选择的一个转折点。这个工作的出发点其实是建立一套标准流程，大家可以换数据方法，按相同方式比较结果。但他观察到，很多人更直接地把发布的成品拿来训练。

把 Common Crawl 处理成 DCLM-Pool，课堂给出的量级是 240 万亿 token。讲者把它叫作「还没筛」的庞大起点，觉得也许比任何人真正拿去训练的量都大。问题是不少内容用处不大。沿着图往右，只要英语，再过若干规则，去重，最后才用模型。走到右边还剩多少？他指的是图中写的 1.4%。

<section class="lecture-slide rag-ppt" id="pool" aria-labelledby="pool-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pool-trace" title="讲义插图 · step 418 · 看清 1.4% 的分母"><img src="assets/trace/cs336-13-s418.webp" width="1600" height="865" alt="讲义插图 · dclm 第 544 行 · 看清 1.4% 的分母。原图图注明写相对起初的文档总数，且进入流程前已有文本抽取。19.9%、13.7%、1.4% 沿用同一个文档分母，不是连续相乘的通过率，尤其不能拿 1.4% 去乘 240T token。" /></figure>
<span>看清 1.4% 的分母 · dclm</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=418" title="在斯坦福讲义中定位第 418 号事件（从 0 起）">step 418 · L544</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3950" title="从 65:50 打开原片（新标签页，原站可能有声音）" aria-label="从 65:50 打开原片（新标签页，原站可能有声音）"><time>65:50</time></a> · 从左向右变细的流带</span></div></header>
<div>
<h4 id="pool-title">看清 1.4% 的分母</h4>
<p>原图图注明写相对起初的文档总数，且进入流程前已有文本抽取。19.9%、13.7%、1.4% 沿用同一个文档分母，不是连续相乘的通过率，尤其不能拿 1.4% 去乘 240T token。</p>
</div>
</div>
</div>
</section>

这个分类器偏偏好用得有点出人意料。正例一部分是 OpenHermes-2.5 这类指令材料，其中很多由 GPT-4 生成；另一部分来自 ELI5，一个人们会把自己好奇的问题拿来请人解释的问答社区。讲者临时点开例子让大家看了看这里的人在问什么。

<section class="lecture-slide rag-ppt" id="eli" aria-labelledby="eli-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="eli-trace" title="讲义选段 · step 422 · 打开之后，显示的是样本查看器"><img src="assets/trace/cs336-13-s422.webp" width="1600" height="350" alt="讲义选段 · dclm 第 549 行 · 打开之后，显示的是样本查看器。66:20 预览是讲义；66:30 确实切到 Hugging Face 的 sentence-transformers/eli5 数据查看页，可见 Data Studio、问题列和取样界面。66:40 已回到讲义。不是 Reddit 帖子直播，也不从小字补写原问题。" /></figure>
<span>打开之后，显示的是样本查看器 · dclm</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=422" title="在斯坦福讲义中定位第 422 号事件（从 0 起）">step 422 · L549</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a> · 讲义的 ELI5 示例入口</span></div></header>
<div>
<h4 id="eli-title">打开之后，显示的是样本查看器</h4>
<p>66:20 预览是讲义；66:30 确实切到 Hugging Face 的 sentence-transformers/eli5 数据查看页，可见 Data Studio、问题列和取样界面。66:40 已回到讲义。不是 Reddit 帖子直播，也不从小字补写原问题。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="eli-viewer" aria-labelledby="eli-viewer-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="eli-viewer-original" title="课堂截图 · 66:30 · 左边已经有样本，右边还是取样入口"><img src="assets/screen/cs336-13-t3990.webp" width="1920" height="1080" alt="66:30 课堂截图：左边已经有样本，右边还是取样入口。顶部标的是 sentence-transformers/eli5，选中的是 Data Studio。左栏是 question 字段，右侧提供随机取样的查询。这里展示的是数据集查看器，不是社区原帖；问题正文已遮盖。" /></figure>
<span>左边已经有样本，右边还是取样入口</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=3990" title="从 66:30 打开原片（新标签页，原站可能有声音）" aria-label="从 66:30 打开原片（新标签页，原站可能有声音）"><time>66:30</time></a></div></header>
<div>
<h4 id="eli-viewer-title">左边已经有样本，右边还是取样入口</h4>
<p>顶部标的是 sentence-transformers/eli5，选中的是 Data Studio。左栏是 question 字段，右侧提供随机取样的查询。这里展示的是数据集查看器，不是社区原帖；问题正文已遮盖。</p>
</div>
</div>
</div>
</section>

负例呢？就从 RefinedWeb 取，前面说过，这是相对宽松地筛过的网络文本。把 fastText 暂时想成线性分类器就可以了。讲者在这里还报出 3.8 万亿 token；按讲义的归属，这是筛后产物的量级，不是负例训练集的大小。

<section class="lecture-slide rag-ppt" id="fasttext" aria-labelledby="fasttext-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fasttext-trace" title="讲义插图 · step 428 · 比较的是特定训练配置下的结果"><img src="assets/trace/cs336-13-s428.webp" width="1600" height="735" alt="讲义插图 · dclm 第 556 行 · 比较的是特定训练配置下的结果。表题限定在 1B–1×。末行是两组正例搭配的 fastText 方案，两列 30.2、15.4，均高于这张表的其他行；不能把它读成逐篇判定网页质量的准确率。" /></figure>
<span>比较的是特定训练配置下的结果 · dclm</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=428" title="在斯坦福讲义中定位第 428 号事件（从 0 起）">step 428 · L556</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4030" title="从 67:10 打开原片（新标签页，原站可能有声音）" aria-label="从 67:10 打开原片（新标签页，原站可能有声音）"><time>67:10</time></a> · 质量筛法比较表</span></div></header>
<div>
<h4 id="fasttext-title">比较的是特定训练配置下的结果</h4>
<p>表题限定在 1B–1×。末行是两组正例搭配的 fastText 方案，两列 30.2、15.4，均高于这张表的其他行；不能把它读成逐篇判定网页质量的准确率。</p>
</div>
</div>
</div>
</section>

这些办法拿来比较，那个看似奇怪的组合在这张表里表现很好。至少在开放社区里，有一段时间不少人把它当成质量过滤的参照。[两篇论文的细节仍在第 14 讲](#/c/stanford-cs336-2026/lec/lec14?v=materials)。

### 67:26–69:55　只剩几万亿 token，能不能多留一点？

NVIDIA 做 Nemotron-CC 时，换了个出发点：前面这道筛子太严，绝大部分都被扔掉了。只剩多少来着？约 3.8 万亿。想要更多 token，又想保住质量，怎么办？

他们把事情做得更复杂一点。先让现成的大模型给 FineWeb 文档判断教育价值，积累标签，再训一个跑得快的小分类器。讲者口头用 fastText 来说这一步；讲义只写把打分能力提炼给更快的模型。另一个分类器就沿用 DCLM 那个。

<section class="lecture-slide rag-ppt" id="ensemble" aria-labelledby="ensemble-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ensemble-trace" title="讲义选段 · step 438 · 慢模型给信号，快模型铺开用"><img src="assets/trace/cs336-13-s438.webp" width="1600" height="610" alt="讲义选段 · nemotron_cc 第 567 行 · 慢模型给信号，快模型铺开用。教育价值的打分和“像哪些正例”的打分来自不同地方。讲义还提到抽取器影响能留下多少文本；预算在分类器上场之前就已改变。" /></figure>
<span>慢模型给信号，快模型铺开用 · nemotron_cc</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=438" title="在斯坦福讲义中定位第 438 号事件（从 0 起）">step 438 · L567</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4100" title="从 68:20 打开原片（新标签页，原站可能有声音）" aria-label="从 68:20 打开原片（新标签页，原站可能有声音）"><time>68:20</time></a> · 两种判断信号</span></div></header>
<div>
<h4 id="ensemble-title">慢模型给信号，快模型铺开用</h4>
<p>教育价值的打分和“像哪些正例”的打分来自不同地方。讲义还提到抽取器影响能留下多少文本；预算在分类器上场之前就已改变。</p>
</div>
</div>
</div>
</section>

下面还用到了合成数据。是不是最早这么做的？讲者不确定，也就不这么说了；但它确实是很重视在预训练里使用合成材料的项目之一。对于被评得低的内容，让语言模型改写一下，写得更像百科。对于被评得高的内容，反过来，让模型出题。比如拿一篇文章生成几对问答，要求概括这份文档、抽出关键信息，等等。

<section class="lecture-slide rag-ppt" id="rewrite" aria-labelledby="rewrite-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rewrite-trace" title="讲义选段 · step 441 · 改写一篇文章，和用它造任务"><img src="assets/trace/cs336-13-s441.webp" width="1600" height="402" alt="讲义选段 · nemotron_cc 第 571 行 · 改写一篇文章，和用它造任务。低分一侧改表达，高分一侧产生问题、摘要等任务。讲义给的是 6.3T，其中高质量子集 1.1T。派生出新文本不等于又找到一份独立事实证据。" /></figure>
<span>改写一篇文章，和用它造任务 · nemotron_cc</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=441" title="在斯坦福讲义中定位第 441 号事件（从 0 起）">step 441 · L571</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4150" title="从 69:10 打开原片（新标签页，原站可能有声音）" aria-label="从 69:10 打开原片（新标签页，原站可能有声音）"><time>69:10</time></a> · 两种派生操作</span></div></header>
<div>
<h4 id="rewrite-title">改写一篇文章，和用它造任务</h4>
<p>低分一侧改表达，高分一侧产生问题、摘要等任务。讲义给的是 6.3T，其中高质量子集 1.1T。派生出新文本不等于又找到一份独立事实证据。</p>
</div>
</div>
</div>
</section>

课堂把成品说成约六万亿 token，比前一套大了不少。不过换个参照，又还不算那么大：讲者拿 Llama 3 训练约十五万亿、Qwen3 约三十六万亿来比较。马上又补了个限制：这些数字里有多少是**不重复的库存**，其实不清楚。论文报训练量可能把重复也算进来。同一批从头到尾读两遍，训练 token 数就是两倍。

<section class="lecture-slide rag-ppt" id="epochs" aria-labelledby="epochs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="epochs-trace" title="讲义选段 · step 443 · 不要在同一列里混算库存和消费"><img src="assets/trace/cs336-13-s443.webp" width="1600" height="246" alt="讲义选段 · nemotron_cc 第 574 行 · 不要在同一列里混算库存和消费。这里上行描述能取得的集合与子集，下行举模型训练消费。69:41.180 的字幕中 counts 前有缺词；下一句关于两遍计两次是清楚的，不能用它恢复原词。" /></figure>
<span>不要在同一列里混算库存和消费 · nemotron_cc</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=443" title="在斯坦福讲义中定位第 443 号事件（从 0 起）">step 443 · L574</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4180" title="从 69:40 打开原片（新标签页，原站可能有声音）" aria-label="从 69:40 打开原片（新标签页，原站可能有声音）"><time>69:40</time></a> · 成品规模与训练量两行</span></div></header>
<div>
<h4 id="epochs-title">不要在同一列里混算库存和消费</h4>
<p>这里上行描述能取得的集合与子集，下行举模型训练消费。69:41.180 的字幕中 counts 前有缺词；下一句关于两遍计两次是清楚的，不能用它恢复原词。</p>
</div>
</div>
</div>
</section>

[拿一个库存只占一成的子集试着分预算](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=budget)

### 69:55–70:55　分数最高的子集，是不是以后只要这么多？

讲者说他们的高质量子集在比较里胜过先前的一些集合。注意看末列和其中的单项，不能从均值领先直接推到每项领先。

<section class="lecture-slide rag-ppt" id="hq" aria-labelledby="hq-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hq-trace" title="讲义插图 · step 444 · 横读末行，竖读一个任务"><img src="assets/trace/cs336-13-s444.webp" width="1600" height="455" alt="讲义插图 · nemotron_cc 第 575 行 · 横读末行，竖读一个任务。按这张课堂表，Nemotron-CC 的平均值是 57.8，高质量子集为 60.1。单看 PIQA，前者 80.5，后者 80.1，顺序相反。这里比较的是表中设置，不是数据质量的统一量尺。" /></figure>
<span>横读末行，竖读一个任务 · nemotron_cc</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=444" title="在斯坦福讲义中定位第 444 号事件（从 0 起）">step 444 · L575</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a> · 最右边的平均分</span></div></header>
<div>
<h4 id="hq-title">横读末行，竖读一个任务</h4>
<p>按这张课堂表，Nemotron-CC 的平均值是 57.8，高质量子集为 60.1。单看 PIQA，前者 80.5，后者 80.1，顺序相反。这里比较的是表中设置，不是数据质量的统一量尺。</p>
</div>
</div>
</div>
</section>

到这里是不是觉得各家做法有点像？起手一份网页抓取，要么写规则，要么训练模型来筛。选模型就得决定，究竟拿什么代表好数据，再让分类器把其他文档过一遍。你可以要整整两百多万亿个 token，结果大概参差不齐；也可以严到只留一万亿。两端之间可能有个合适的取舍，讲者没有给一个通用阈值。

## 还差两件事：代码的前后文，谁有权分享材料

### 70:55–72:27　只收代码文件，还漏了什么？

最后讲两件事。先讲代码，再回头回答许可问题。到了 2022 年，编程能力显然会很重要。The Stack 就是想把代码数据认真做好的一项工作。初版按仓库收集，留下宽松许可下的部分，去掉近重复，最后得到一……讲者马上改口，是约三 TB 代码。

<section class="lecture-slide rag-ppt" id="stack" aria-labelledby="stack-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stack-trace" title="讲义选段 · step 452 · 别把仓库、文件、保留体积看成同一个数"><img src="assets/trace/cs336-13-s452.webp" width="1600" height="454" alt="讲义选段 · the_stack 第 583 行 · 别把仓库、文件、保留体积看成同一个数。71:21 的字幕只有“137 个仓库”，固定讲义写 137M，另列 51B 个文件、约 5B 个不同文件；两处仓库数相差百万倍，不能靠推测补音。71:30 起体积有口头自改，讲义为 3.1 TB。" /></figure>
<span>别把仓库、文件、保留体积看成同一个数 · the_stack</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=452" title="在斯坦福讲义中定位第 452 号事件（从 0 起）">step 452 · L583</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4290" title="从 71:30 打开原片（新标签页，原站可能有声音）" aria-label="从 71:30 打开原片（新标签页，原站可能有声音）"><time>71:30</time></a> · 初版仓库、许可与去重</span></div></header>
<div>
<h4 id="stack-title">别把仓库、文件、保留体积看成同一个数</h4>
<p>71:21 的字幕只有“137 个仓库”，固定讲义写 137M，另列 51B 个文件、约 5B 个不同文件；两处仓库数相差百万倍，不能靠推测补音。71:30 起体积有口头自改，讲义为 3.1 TB。</p>
</div>
</div>
</div>
</section>

2024 年的更新放进了更多种东西。GitHub 那边的 issue、评论和 PR，Software Heritage 那边的仓库，还有从网站取得的文档。这些都得加工。仓库里有不想拿来当代码读的二进制文件，还得处理恶意文件。尤其在 PR 里，不少活动是机器人产生的，要筛掉。再去重、遮盖个人信息。PR 数量大得很，得从里面抽一部分，兼顾代表性和能处理的规模。

<section class="lecture-slide rag-ppt" id="code-pool" aria-labelledby="code-pool-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="code-pool-trace" title="讲义选段 · step 458 · 这是几类不同的清理工作"><img src="assets/trace/cs336-13-s458.webp" width="1600" height="454" alt="讲义选段 · the_stack 第 590 行 · 这是几类不同的清理工作。文件类型、恶意内容、自动化互动、个人信息和重复不能靠一种判据解决。还得决定讨论抽多少，免得分析软件过程的任务变成只看自动消息。" /></figure>
<span>这是几类不同的清理工作 · the_stack</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=458" title="在斯坦福讲义中定位第 458 号事件（从 0 起）">step 458 · L590</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4340" title="从 72:20 打开原片（新标签页，原站可能有声音）" aria-label="从 72:20 打开原片（新标签页，原站可能有声音）"><time>72:20</time></a> · 更新后的处理项</span></div></header>
<div>
<h4 id="code-pool-title">这是几类不同的清理工作</h4>
<p>文件类型、恶意内容、自动化互动、个人信息和重复不能靠一种判据解决。还得决定讨论抽多少，免得分析软件过程的任务变成只看自动消息。</p>
</div>
</div>
</div>
</section>

### 72:27–73:32　冷门语言能不能借用常用语言的材料？

讲者特别喜欢其中一个点子。Python、C 的代码多得是，换成 Nim 呢？他说自己以前甚至没听说过这种语言。材料不够，可许多语言都能编译到类似的底层中间表示。于是把源码和对应的 LLVM 中间表示摆在一起。模型有机会从大量常见的中间表示，学到它和稀少的源码写法之间怎么对应。

<section class="lecture-slide rag-ppt" id="llvm" aria-labelledby="llvm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="llvm-trace" title="讲义选段 · step 459 · 共享的是中间表示这一侧"><img src="assets/trace/cs336-13-s459.webp" width="1600" height="350" alt="讲义选段 · the_stack 第 591 行 · 共享的是中间表示这一侧。上下并列源码和转换所得表示是为了学习映射。下一行列及其他已有集合，作用在更大的训练组合；不要把编程模型用过的每个集合都列成代码库本体。" /></figure>
<span>共享的是中间表示这一侧 · the_stack</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=459" title="在斯坦福讲义中定位第 459 号事件（从 0 起）">step 459 · L591</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4370" title="从 72:50 打开原片（新标签页，原站可能有声音）" aria-label="从 72:50 打开原片（新标签页，原站可能有声音）"><time>72:50</time></a> · 低资源语言与中间表示</span></div></header>
<div>
<h4 id="llvm-title">共享的是中间表示这一侧</h4>
<p>上下并列源码和转换所得表示是为了学习映射。下一行列及其他已有集合，作用在更大的训练组合；不要把编程模型用过的每个集合都列成代码库本体。</p>
</div>
</div>
</div>
</section>

当然，训练代码模型时还会往里加其他觉得有用的东西。刚才讲的 Stack v2 这一大块主要是代码；围绕它训练模型所用的整份混合物又是另一个对象。

### 73:32–74:44　只改一行，模型前面应该读多少行？

PR 天生不是一条从左到右的序列，周围的事件也不是。要把它交给语言模型，得先排成一串。最棘手的决定之一就是给多少背景。假如一次操作只改一行，光写那一行当然最省。可要让模型学会为什么这么改，也许应该连前后几行一起给，也许需要给整个文件。把结构排成序列时就得决定。

<section class="lecture-slide rag-ppt" id="context" aria-labelledby="context-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="context-trace" title="讲义选段 · step 463 · 同一个修改，可以带着不同的条件出现"><img src="assets/trace/cs336-13-s463.webp" width="1600" height="298" alt="讲义选段 · the_stack 第 596 行 · 同一个修改，可以带着不同的条件出现。保留几行和保留整个文件，既改变模型能看到的因果线索，也改变一份训练预算能容纳的 PR 数量。" /></figure>
<span>同一个修改，可以带着不同的条件出现 · the_stack</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=463" title="在斯坦福讲义中定位第 463 号事件（从 0 起）">step 463 · L596</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）" aria-label="从 74:00 打开原片（新标签页，原站可能有声音）"><time>74:00</time></a> · 补丁周围的上下文</span></div></header>
<div>
<h4 id="context-title">同一个修改，可以带着不同的条件出现</h4>
<p>保留几行和保留整个文件，既改变模型能看到的因果线索，也改变一份训练预算能容纳的 PR 数量。</p>
</div>
</div>
</div>
</section>

最后交给模型的东西大概像屏幕上这样，有点像 XML。先有 PR，再列出文件的差异。评论不止是文本，还得表达什么时候发生了评论这个事件、评审是什么状态。于是模型看到的不光是怎么写出代码，还有围绕代码做软件开发的过程。

<section class="lecture-slide rag-ppt" id="review" aria-labelledby="review-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="review-trace" title="讲义插图 · step 464 · 先找文件，再沿事件编号找回评论"><img src="assets/trace/cs336-13-s464.webp" width="1600" height="841" alt="讲义插图 · the_stack 第 597 行 · 先找文件，再沿事件编号找回评论。左边从说明、基础版本走到文件和差异块；右边有评论、评审、回复对象和定位行。两块是同一事件给出的字段示意，不是真实用户扣在某行上的原话。" /></figure>
<span>先找文件，再沿事件编号找回评论 · the_stack</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=464" title="在斯坦福讲义中定位第 464 号事件（从 0 起）">step 464 · L597</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a> · 同一步的左右两个示例</span></div></header>
<div>
<h4 id="review-title">先找文件，再沿事件编号找回评论</h4>
<p>左边从说明、基础版本走到文件和差异块；右边有评论、评审、回复对象和定位行。两块是同一事件给出的字段示意，不是真实用户扣在某行上的原话。</p>
</div>
</div>
</div>
</section>

[把一次修改裁短，试猜丢掉了什么](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=context-cut)

### 74:44–76:29　对用途没把握，就不收，最后能留下多少？

回到前面的问题。先假定网上许多材料都受版权保护，其中有一部分给了宽松许可，还有些已经在公有领域。对别的材料，也许可以主张合理使用，但这件事并没有一个覆盖所有情形的定论。假如你非常不愿承担风险，拿不准就先不收，会怎么样？

讲者先问，只用这类有依据的材料能不能训出好模型？停了一下，换成一个更有意思的问题：**到底能走多远？** 这就是他介绍 CommonPile 时给大家的出发点。

<section class="lecture-slide rag-ppt" id="commonpile" aria-labelledby="commonpile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="commonpile-trace" title="讲义选段 · step 472 · 这里又回到第 43 分钟的提问"><img src="assets/trace/cs336-13-s472.webp" width="1600" height="454" alt="讲义选段 · common_pile 第 606 行 · 这里又回到第 43 分钟的提问。先规定纳入条件，再研究能做到什么程度。不是先把网页全抓来，指望一个筛子证明里面绝无问题；也不是声称这种政策是唯一可行的法律判断。" /></figure>
<span>这里又回到第 43 分钟的提问 · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=472" title="在斯坦福讲义中定位第 472 号事件（从 0 起）">step 472 · L606</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4530" title="从 75:30 打开原片（新标签页，原站可能有声音）" aria-label="从 75:30 打开原片（新标签页，原站可能有声音）"><time>75:30</time></a> · 许可约束下的研究问题</span></div></header>
<div>
<h4 id="commonpile-title">这里又回到第 43 分钟的提问</h4>
<p>先规定纳入条件，再研究能做到什么程度。不是先把网页全抓来，指望一个筛子证明里面绝无问题；也不是声称这种政策是唯一可行的法律判断。</p>
</div>
</div>
</div>
</section>

他们到处去找值得训而且符合这套条件的材料。代码里有 The Stack v2。还有很多政府和法律资料、各种 wiki、一些普通网站和新闻、论文、论坛、公有领域图书、教育资源。最后能凑到大约 8 TB，讲者说，考虑到给自己加的限制，这已经不小了。

<section class="lecture-slide rag-ppt" id="licensed" aria-labelledby="licensed-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="licensed-trace" title="讲义插图 · step 474 · 不是每种文体都带来一样多的字节"><img src="assets/trace/cs336-13-s474.webp" width="1600" height="693" alt="讲义插图 · common_pile 第 609 行 · 不是每种文体都带来一样多的字节。上方括号标整组，柱子是组内不同集合；纵轴按量级变化。代码组标 4,775 GB，教育资源组只有 15 GB，不能把两根柱子的像素高度直接相除当体积比。" /></figure>
<span>不是每种文体都带来一样多的字节 · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=474" title="在斯坦福讲义中定位第 474 号事件（从 0 起）">step 474 · L609</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4570" title="从 76:10 打开原片（新标签页，原站可能有声音）" aria-label="从 76:10 打开原片（新标签页，原站可能有声音）"><time>76:10</time></a> · 分类柱图</span></div></header>
<div>
<h4 id="licensed-title">不是每种文体都带来一样多的字节</h4>
<p>上方括号标整组，柱子是组内不同集合；纵轴按量级变化。代码组标 4,775 GB，教育资源组只有 15 GB，不能把两根柱子的像素高度直接相除当体积比。</p>
</div>
</div>
</div>
</section>

### 76:29–78:36　有个开放标记，怎么还会挑错？

这件事比听起来难多了。不是一看 Apache、CC 就说好，放进来。先有一种叫许可洗白的现象。别人拿了一件自己无权转授的作品，随手写个 CC BY，谁都能在网上这么写。你要分清这个标记到底有没有依据，可没那么容易。

<section class="lecture-slide rag-ppt" id="launder" aria-labelledby="launder-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="launder-trace" title="讲义选段 · step 477 · 贴标者不一定有权授予"><img src="assets/trace/cs336-13-s477.webp" width="1600" height="350" alt="讲义选段 · common_pile 第 613 行 · 贴标者不一定有权授予。先分开记录“有人这样标了”和“顺着作品能核实”。后一项缺失时，前一项不能自己补齐它。" /></figure>
<span>贴标者不一定有权授予 · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=477" title="在斯坦福讲义中定位第 477 号事件（从 0 起）">step 477 · L613</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a> · 许可标记可能来自转载者</span></div></header>
<div>
<h4 id="launder-title">贴标者不一定有权授予</h4>
<p>先分开记录“有人这样标了”和“顺着作品能核实”。后一项缺失时，前一项不能自己补齐它。</p>
</div>
</div>
</div>
</section>

再看另一种常见情形。刚才讲的 Dolma 是个集合，集合层面放了一个比较宽松的许可。它能延伸到其中每件单独的作品吗？不能这样推。说到这里讲者也停顿了一下：集合本身能不能受版权保护？他想了想，说集合也可能受保护，反正人们可以给各种东西挂上许可。跟前面电话簿的例子连起来看，编排和编排所用的单篇材料得分开。

<section class="lecture-slide rag-ppt" id="collection" aria-labelledby="collection-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="collection-trace" title="讲义选段 · step 478 · 在下载平台上再往里找一层"><img src="assets/trace/cs336-13-s478.webp" width="1600" height="298" alt="讲义选段 · common_pile 第 614 行 · 在下载平台上再往里找一层。集合所写的 ODC-By 是这里举的例子。即使确认了集合本身的使用条件，仍然要沿每项材料的出处看，不能从数据集卡片的标记推遍内容。" /></figure>
<span>在下载平台上再往里找一层 · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=478" title="在斯坦福讲义中定位第 478 号事件（从 0 起）">step 478 · L614</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4650" title="从 77:30 打开原片（新标签页，原站可能有声音）" aria-label="从 77:30 打开原片（新标签页，原站可能有声音）"><time>77:30</time></a> · 集合条款和单项权利</span></div></header>
<div>
<h4 id="collection-title">在下载平台上再往里找一层</h4>
<p>集合所写的 ODC-By 是这里举的例子。即使确认了集合本身的使用条件，仍然要沿每项材料的出处看，不能从数据集卡片的标记推遍内容。</p>
</div>
</div>
</div>
</section>

所以去 Hugging Face 上找，看见页面标着开放，并不能停手。一层层找下去，单篇并不一定也这样授权。CommonPile 的这套选择还放弃了合成数据。为什么？

有些开放权重模型可能带很宽松的许可。讲者先说，就使用这些模型而言，也许问题不大；可是再问一步，模型本身大概还用过没有明确授权的材料。倘若先通过这种模型生成数据，再说已经完全避开了原来的问题，照他的话，多少也有点把来路洗掉的意味。这里是在解释项目为什么谨慎，不是宣布所有合成材料一律不可用。

<section class="lecture-slide rag-ppt" id="synthetic" aria-labelledby="synthetic-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="synthetic-trace" title="讲义选段 · step 479 · 为什么和 43:45 的短答听起来不一样？"><img src="assets/trace/cs336-13-s479.webp" width="1600" height="350" alt="讲义选段 · common_pile 第 615 行 · 为什么和 43:45 的短答听起来不一样？。问题从“某种使用可不可以”变成了“能否把整条上游都说明白”。模型许可证、模型学过的东西、生成样本的来路不是同一项证据。" /></figure>
<span>为什么和 43:45 的短答听起来不一样？ · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=479" title="在斯坦福讲义中定位第 479 号事件（从 0 起）">step 479 · L615</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4700" title="从 78:20 打开原片（新标签页，原站可能有声音）" aria-label="从 78:20 打开原片（新标签页，原站可能有声音）"><time>78:20</time></a> · 合成数据的不确定性</span></div></header>
<div>
<h4 id="synthetic-title">为什么和 43:45 的短答听起来不一样？</h4>
<p>问题从“某种使用可不可以”变成了“能否把整条上游都说明白”。模型许可证、模型学过的东西、生成样本的来路不是同一项证据。</p>
</div>
</div>
</div>
</section>

### 78:36–79:29　比较图能回答“走多远”吗？

拿这些数据训出来的模型，跟早期 LLaMA、MPT、Qwen 等放在一些基准上比较。讲者的评价是，还真不算差。跟 Qwen 比仍然有差距，跟早一些、大约 2023 年那批模型相比，有些地方能超出来。

<section class="lecture-slide rag-ppt" id="compare" aria-labelledby="compare-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="compare-trace" title="讲义插图 · step 480 · 先挑一个基准，再认图例"><img src="assets/trace/cs336-13-s480.webp" width="1600" height="623" alt="讲义插图 · common_pile 第 617 行 · 先挑一个基准，再认图例。黄色是 Comma，斜纹是 Qwen3。看 ARC-C、编程任务，再换到 HSwag，排位并不恒定。这里不是只改一个许可开关、其余训练条件全部固定的实验。" /></figure>
<span>先挑一个基准，再认图例 · common_pile</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=480" title="在斯坦福讲义中定位第 480 号事件（从 0 起）">step 480 · L617</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a> · 知识推理和代码两组柱子</span></div></header>
<div>
<h4 id="compare-title">先挑一个基准，再认图例</h4>
<p>黄色是 Comma，斜纹是 Qwen3。看 ARC-C、编程任务，再换到 HSwag，排位并不恒定。这里不是只改一个许可开关、其余训练条件全部固定的实验。</p>
</div>
</div>
</div>
</section>

所以他觉得，在这个约束下能有相当不错的结果，但如果没有更多 token，想竞争还是挺难。他也不认为这就是最后的结论：真下功夫，也许还能从有明确许可的材料里挖出更多东西。

## 回到开头：谁决定最后喂给模型什么？

### 79:29–81:10　从正在运行的网站，一直追到训练序列

希望现在能体会到，数据这件事有多丰富。它不会从天上掉下来，也不是去 Hugging Face 找个名字、按一次下载就完了。东西总有来处。最上面是一项项运行中的服务；站方肯出快照，或者有人动手造爬虫，原始材料才会送到你眼前。这里面有技术环境，也有社会条件。

<section class="lecture-slide rag-ppt" id="chain" aria-labelledby="chain-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="chain-trace" title="讲义选段 · step 485 · 中间两次都得有人作决定"><img src="assets/trace/cs336-13-s485.webp" width="1600" height="350" alt="讲义选段 · main 第 42 行 · 中间两次都得有人作决定。第一次决定取到什么，第二次决定怎么变换、筛选、去重。成品的名字不会把这些选择重新告诉你。" /></figure>
<span>中间两次都得有人作决定 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=485" title="在斯坦福讲义中定位第 485 号事件（从 0 起）">step 485 · L42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4810" title="从 80:10 打开原片（新标签页，原站可能有声音）" aria-label="从 80:10 打开原片（新标签页，原站可能有声音）"><time>80:10</time></a> · 服务、原料和处理结果</span></div></header>
<div>
<h4 id="chain-title">中间两次都得有人作决定</h4>
<p>第一次决定取到什么，第二次决定怎么变换、筛选、去重。成品的名字不会把这些选择重新告诉你。</p>
</div>
</div>
</div>
</section>

接着还得有人决定怎么把原料变成能用的东西。每一个变换、过滤和去重的选择都会影响最后的模型。尤其是过滤，你想想，从两百万亿 token 缩到不到三万亿，中间到底作了多少决定？这么大的缩减，值得仔细研究。

> 80:31 这里举的是数量级，不能把它同前面某个项目的精确规模拼成一张收支表。

许多模型的 Transformer 架构大同小异，可是数据怎么样处理，最后可能差很多。法律和伦理的问题也远不止今天能讲完的这些。

<section class="lecture-slide rag-ppt" id="outro" aria-labelledby="outro-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="outro-trace" title="讲义选段 · step 486 · 结构相近，读到的序列可能不同"><img src="assets/trace/cs336-13-s486.webp" width="1600" height="350" alt="讲义选段 · main 第 43 行 · 结构相近，读到的序列可能不同。小结先把数据放回模型差异的问题。81:00 起抽样切到讲台；后面有关启发式方法和作业的讲述按字幕保留，不给未见的末行另填翻页时间。" /></figure>
<span>结构相近，读到的序列可能不同 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_13&amp;step=486" title="在斯坦福讲义中定位第 486 号事件（从 0 起）">step 486 · L43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=-qm0ln33G24&amp;t=4850" title="从 80:50 打开原片（新标签页，原站可能有声音）" aria-label="从 80:50 打开原片（新标签页，原站可能有声音）"><time>80:50</time></a> · 小结里模型差异一行</span></div></header>
<div>
<h4 id="outro-title">结构相近，读到的序列可能不同</h4>
<p>小结先把数据放回模型差异的问题。81:00 起抽样切到讲台；后面有关启发式方法和作业的讲述按字幕保留，不给未见的末行另填翻页时间。</p>
</div>
</div>
</div>
</section>

<section id="next" tabindex="-1" aria-label="阈值是怎么定出来的？">

### 81:10–81:56　阈值是怎么定出来的？

跟课里有些可以从基本原理推出来的内容比，数据处理至少目前还是挺乱的。凭经验挑个分类器，想条规则，在这里画一道门槛。也正因此，能改进的地方很多。做第四次作业时，想想有没有更好的办法；也许就是一个研究方向。

今天到这里。下次继续说数据，会谈一些后训练的数据，也会再深入说说过滤。

> 最后一条字幕止于 81:56.080，离 82:01 还差 4.920 秒。预览 81:50 见讲台，82:00 见校名片尾，不补对白。

</section>

## 哪些时刻有字幕缺口或疑词？

小标题用累计分钟，按主题的第一条英文字幕向下取整到秒，接到下一段起点；最后一段止于末条字幕所在秒。“预览约”按十秒预览定位，可能比提到这件事更早或更晚。带 step 的图来自固定讲义，“课堂截图”则保留当时打开的网页。网页切换、讲台和回翻只按实际抽到的画面说明。

<details><summary>片头、片尾与 21 处超过两秒的内部空隙</summary>

空隙只指字幕没有覆盖，不能据此认定停顿、静音或页面切换。按毫秒保留原边界。

| 相邻字幕 | 未覆盖区间 | 秒 |
| --- | --- | ---: |
| 片头 | 00:00.000–00:04.640 | 4.640 |
| 111 → 112 | 05:52.480–05:55.320 | 2.840 |
| 211 → 212 | 11:26.260–11:29.080 | 2.820 |
| 356 → 357 | 19:30.230–19:33.310 | 3.080 |
| 468 → 469 | 25:47.720–25:50.500 | 2.780 |
| 487 → 488 | 26:54.860–26:58.160 | 3.300 |
| 548 → 549 | 30:28.250–30:31.070 | 2.820 |
| 552 → 553 | 30:46.530–30:51.690 | 5.160 |
| 578 → 579 | 32:07.160–32:12.240 | 5.080 |
| 644 → 645 | 36:06.310–36:08.900 | 2.590 |
| 670 → 671 | 37:53.820–37:56.660 | 2.840 |
| 695 → 696 | 39:14.890–39:17.790 | 2.900 |
| 850 → 851 | 47:42.320–47:47.700 | 5.380 |
| 920 → 921 | 51:53.200–51:56.880 | 3.680 |
| 968 → 969 | 54:57.670–55:04.090 | 6.420 |
| 978 → 979 | 55:42.030–55:45.210 | 3.180 |
| 1008 → 1009 | 57:46.120–57:48.860 | 2.740 |
| 1040 → 1041 | 59:37.630–59:40.630 | 3.000 |
| 1104 → 1105 | 63:22.020–63:26.840 | 4.820 |
| 1150 → 1151 | 66:32.110–66:35.570 | 3.460 |
| 1308 → 1309 | 75:28.380–75:30.960 | 2.580 |
| 1359 → 1360 | 78:33.040–78:36.100 | 3.060 |
| 片尾 | 81:56.080–82:01.000 | 4.920 |

</details>

<details><summary>八条含缺词或疑词的字幕，以及一句否定存疑的话</summary>

时间标的是整条字幕，不表示整段不可辨。

| 条号 | 区间 | 哪一部分没有定论 |
| ---: | --- | --- |
| 42 | 02:09.009–02:10.910 | paralyze 带问号；不确认为并行一词 |
| 117 | 06:12.460–06:15.220 | 对 URL 能否完整指定内容的描述里，of 带问号 |
| 504 | 27:55.020–27:57.780 | 案件状态的否定词；不是显式缺词，另列提醒 |
| 554 | 30:52.190–30:55.530 | 学生原问题不可辨，语音和 ElevenLabs 出自讲者复述 |
| 558 | 31:05.310–31:07.510 | 第二位提问人的开头不可辨 |
| 560 | 31:11.790–31:14.190 | 持有作品的设想，中间一截不可辨 |
| 774 | 43:34.640–43:36.400 | synthetic 与 data 带问号，概念由讲者随后重述 |
| 782 | 43:49.840–43:52.760 | Crawl 前的名称不可辨 |
| 1204 | 69:41.180–69:44.620 | counts 前缺词，紧接着讲了重复计数 |

</details>

## 来源与使用说明

- Percy Liang，Stanford CS336 *Language Modeling from Scratch*，Spring 2026，第 13 讲 *Data (Sources, Datasets)*。[课程表](https://cs336.stanford.edu/)列 5 月 11 日，Stanford Online 于 5 月 19 日发布。单片 4,921 秒，采用 en-US 英文字幕的时间与文字；平台标为非自动轨不等于核对过原音。译述合并口头重复，保留讲者的限定、疑问、自改与问答。法律与平台例子是当时课堂讨论，不是当前法律意见。
- [斯坦福可执行讲义](https://cs336.stanford.edu/lectures/?trace=lecture_13)；[固定课后版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_13.py)与[事件记录](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_13.json)，2026 年 9 月 12 日快照。step 从 0 起，含调用和返回，L 是源码行。图为选取的讲义局部重新排版或该事件内嵌原图，底色标出对照行，间隔表示节选；并非逐步执行的录像或 PDF 页。原材料与所引论文图表归各自权利人。step 72 保留对头像与个人标识的遮盖。
- 官方播放器 320 × 180 预览，每 10 秒抽一帧，片长内从 00:00 至 82:00。抽样能辨别讲义位置、图表、讲台和部分网页跳转，不精确到切换秒数或每处小字。课堂打开的爬虫规则与 ELI5 查看器取自 Stanford Online 原片，遮盖了浏览器个人标识和样本问题正文。录像中的网页、课后讲义的存图和另查的发布页分别说明。
- 版权边界对照：美国版权局[保护期限](https://www.copyright.gov/help/faq/faq-duration.html)和[合理使用四因素](https://www.copyright.gov/fair-use/)，Creative Commons [许可类型](https://creativecommons.org/cc-licenses/)。另对照 [PG-19 项目说明](https://github.com/google-deepmind/pg19)与 [LLaMA 论文元数据](https://arxiv.org/abs/2302.13971)，均限 2026 年 11 月 15 日留存的相关说明。没有以课堂代替判决书或用后来网页推定课堂当日的内容。
- [Common Crawl 2026 年四月发布表](https://commoncrawl.org/blog/april-2026-crawl-archive-now-available)、[Rae 等的 Gopher 论文 §3.4](https://arxiv.org/pdf/2112.11446v2#page=7)用于核对分母。深入比较见[课程资料](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=gopher-mix)；其余论文只按课堂涉及的内容说明，不把课外阅读当作讲者额外讲授。
