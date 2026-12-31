---
title: "模型架构与超参数 · 课堂译述"
lectureId: lec03
kind: "逐段整理译稿，按讲述顺序改写，非逐字翻译"
source: "Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · Lecture 3: Architectures · 4 月 6 日"
videoId: lVynu4bo1rY
duration: "89:14"
sourceVersion: "固定讲义 de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e，2026-09-12 学期后快照。"
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: "对应英文字幕 2020 条及讲义 67 页。讲述时间据字幕，画面时间据 10 秒间隔的官方预览抽样。未核音，未逐帧核对。"
---

# 模型架构与超参数 · 课堂译述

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

## 第一份模型配置，该照着谁写？

### 00:06–01:48　自己练不完的模型，能从别人的实验里学到什么？

> **片头 · 约 00:00–00:50**　抽样预览里可见片头和讲台，没见到标题页。下面保留讲义封面，不能据此断定它在课上没有出现。

今天聊架构。我一直觉得这里头有不少事很难想明白。要是几件简单的理论工具，比如 VC 维，就能告诉我们该怎么搭模型，那多好。可惜做不到。那我换个办法，把近年的论文摊开，看看大家究竟做了什么。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 一讲里要做两类决定"><img src="assets/slides/cs336-03-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：第 3 讲标题页，蓝色副标题点出语言模型架构与超参数，下署 CS336、Tatsu H。" /></figure>
<span lang="en">Lecture 3 · LM architecture and hyperparameters</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>标题页 · 预览未见</span></div></header>
<div>
<h4 id="p01-title">一讲里要做两类决定</h4>
<p>架构决定一层里的信息走哪条路，超参数决定这条路有多宽、这样的层要叠多少次。副标题开了个玩笑：关于这两件事，细节可能比你想知道的还多。</p>
</div>
</div>
</div>
</section>

> **读图方式**　正文按 Hashimoto 的讲述顺序译述。课件下方的小字是编者的读图说明。点 PPT 页码看英文 PDF。小节时间定位讲述；“预览约”是抽样看到这页的时间，不是翻页时刻。首条字幕起于 00:05.600。

要真想弄懂架构，比听我讲更好的办法，是你去训练几个模型，换换其中的部件，亲眼看看结果。这也是这门课为什么要你自己动手。难处在于，哪怕你有时间，我们也没那么多算力把每一种组合都跑一遍。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 把共同点和分歧分开看"><img src="assets/slides/cs336-03-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：提纲依次列出现代 Transformer、大模型的共同点与架构和训练变体。" /></figure>
<span lang="en">Outline and goals</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=100" title="从 01:40 打开原片（新标签页，原站可能有声音）" aria-label="从 01:40 打开原片（新标签页，原站可能有声音）"><time>01:40</time></a></span></div></header>
<div>
<h4 id="p02-title">把共同点和分歧分开看</h4>
<p>先认出自己要实现的模型，再去找两类选择：各家几乎都一样的，以及改来改去仍能训练出好模型的。最下面的加粗句把亲手实验排在读报告之前。</p>
</div>
</div>
</div>
</section>

退一步，向已经做过这些实验的人学。把视野放宽，有些设置在表现很好的模型里几乎不动，另一些却差别很大。我们就从 Vaswani 等人的 Transformer 出发，看看后来的人动了哪里。

### 01:48–03:09　课本上的 Transformer，为什么跟作业里的不一样？

学过自然语言处理的同学大概见过这张图。模型本身怎么知道一个词排在第几？给词向量加上一组正弦和余弦。前馈网络用什么处理信息？ReLU。归一化又放在哪里？加完残差之后，这叫 post-norm。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 顺着解码器一侧往上读"><img src="assets/slides/cs336-03-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：原始编码器、解码器并列；底部加位置编码，注意力和前馈层上方标有 Add &amp; Norm。" /></figure>
<span lang="en">The original Transformer</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=130" title="从 02:10 打开原片（新标签页，原站可能有声音）" aria-label="从 02:10 打开原片（新标签页，原站可能有声音）"><time>02:10</time></a></span></div></header>
<div>
<h4 id="p03-title">顺着解码器一侧往上读</h4>
<p>在右边找到底部的加号，再往上找黄色的 <strong>Add &amp; Norm</strong>。第一次加法把位置添进输入；后面的加法把分支的结果写回原信号，接着才做归一化。</p>
</div>
</div>
</div>
</section>

回头看作业一，怎么归一化挪到计算前头去了？还得实现 RoPE，前馈层也不用 ReLU 了。为什么挑这些？一个挺诚实的回答是，我们跟 Llama 学了不少。别人也一样。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 把一个重复块拆开"><img src="assets/slides/cs336-03-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：左为从 token 嵌入到输出的模型，右为带 RoPE、两处 Norm 和两条跳连的因果解码块。" /></figure>
<span lang="en">A simple, modern variant</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a></span></div></header>
<div>
<h4 id="p04-title">把一个重复块拆开</h4>
<p>右图从下往上，先看分出去的支路：读了一次 Norm，才进注意力；下一条支路同样先归一化，再进前馈层。留在左边的直线只经过加法。清单还列出 RoPE、SwiGLU 和去掉偏置。</p>
</div>
</div>
<p class="text-ink-2"><strong>字幕辨析 · 02:38</strong>　“SwiGLU GeLU”连在一起。课件写的是用 SwiGLU 取代 ReLU，不能由字幕推成要串接两种激活；作业要求以当季 A1 为准。</p>
</div>
</section>

可要是你打算自己从头训一个语言模型，这个问题就躲不过了。选项这么多，究竟选哪个？能不能从不同模型里各挑一件？

### 03:09–04:51　模型报告越堆越高，怎么比较？

Percy 老拿这件事打趣：我每年备这堂课都想把新模型看一遍。去年一开始想，能有几篇？Qwen2、Gemma 3、InternLM2……翻着翻着又冒出 Nemotron-4，光是新出的稠密模型就数到了十九个。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 同叫稠密模型，改动可能很小"><img src="assets/slides/cs336-03-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：多篇技术报告的首页叠在一起，包括 Llama 3、Falcon2、Nemotron-4 和 Reka。" /></figure>
<span lang="en">How should we think about architectures?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=210" title="从 03:30 打开原片（新标签页，原站可能有声音）" aria-label="从 03:30 打开原片（新标签页，原站可能有声音）"><time>03:30</time></a></span></div></header>
<div>
<h4 id="p05-title">同叫稠密模型，改动可能很小</h4>
<p>看中间横条上的 <strong>dense</strong>。这里数的还是每次都用到整套稠密前馈计算的模型。报告首页各不相同，翻到架构部分，变化可能只落在一两行。</p>
</div>
</div>
</div>
</section>

> **画面 · 约 03:00–03:30**　报告封面一张张叠上来。03:30 的预览已接近第 5 页，但封面叠放的位置与 PDF 不完全一样。

那今年总该慢点了吧？只算稠密模型，倒也没错。起初我列出 Qwen3、上周四刚出的 Gemma 4、OLMo 3，当然还得提 Percy 他们用 Marin 训练的模型。这就完了吗？再一找，又是一大摞。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 换一年，报告又铺满了屏幕"><img src="assets/slides/cs336-03-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：拼图包括 Llama 4、gpt-oss、DeepSeek-V3.2、Kimi K2 和 MiniMax 等发布材料。" /></figure>
<span lang="en">This year’s model releases</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a></span></div></header>
<div>
<h4 id="p06-title">换一年，报告又铺满了屏幕</h4>
<p>和上一页对照，这次的拼图里有不少混合专家模型（MoE）。它们会为不同输入选用不同专家。不能把整页都计入新增稠密模型。</p>
</div>
</div>
<p class="text-ink-2"><strong>字幕辨析 · 03:59</strong>　Marin 前的规模词记作“AP model”，不据此填写参数量。</p>
</div>
</section>

> **画面 · 约 03:40–04:10**　新一批报告也分步出现，起先只看得到部分封面。第 6 页留下的是铺开后的样子。

其中许多是混合专家模型，我们下一讲再谈。模型多也有好处。只看用相近方式训练的自回归语言模型，也够填出这么一张表了。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 先挑一列，不必背每一行"><img src="assets/slides/cs336-03-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：黑底对照表按模型排成多行，多列用彩色标签区分设计选项，右侧列有三个问题。" /></figure>
<span lang="en">Data on dense architectures</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=290" title="从 04:50 打开原片（新标签页，原站可能有声音）" aria-label="从 04:50 打开原片（新标签页，原站可能有声音）"><time>04:50</time></a></span></div></header>
<div>
<h4 id="p07-title">先挑一列，不必背每一行</h4>
<p>按行读，是一个模型的配方。按列读，才看得出共识：哪些列往下几乎只有一种标签？哪些列一直换？再回去查不同模型的实验能否解释这个现象。</p>
</div>
</div>
</div>
</section>

比方说，把各家的词表大小摆到一起，或只看归一化、位置编码那一列。这样看，已经能认出一些趋势。到末尾我们还会回到这张表。

### 04:51–07:30　为什么设计一层网络，还得考虑显卡和训练事故？

我们先挑积木：用哪种非线性函数，怎样表示位置。再具体一点，前馈层中间到底留多宽？是不是把隐藏维度乘四？词表留多少项？最后讲几招很底层的稳定训练技巧。为什么也放在今天？因为好些技巧，最后直接变成了网络的一部分。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 选部件、定尺寸、稳住训练"><img src="assets/slides/cs336-03-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：提纲列出激活与前馈、注意力和位置表示，又问前馈宽度、多头总宽和词表大小。" /></figure>
<span lang="en">What are we going to cover?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a></span></div></header>
<div>
<h4 id="p08-title">选部件、定尺寸、稳住训练</h4>
<p>把同一条前馈支路问三遍：它怎么算？中间容纳多少个数？层数增加之后，信号的大小还控制得住吗？这三个问题分别对应本页的三组条目。</p>
</div>
</div>
</div>
</section>

想想你要架构同时做到多少事。得从数据里学到东西，换到新数据上也能用；得让 GPU 干得快；还得训得下去。损失一路往下，看着挺美，训到一半突然炸掉，前面再好有什么用？这些要求全得装进同一个设计里，所以真实的架构往往没那么漂亮。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 一眼看出哪些设计后来又变了"><img src="assets/slides/cs336-03-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：稠密模型表旁标出 LLaMA-like、QK-norm、Hybrid attention 两组历史线索。" /></figure>
<span lang="en">Architecture variations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=400" title="从 06:40 打开原片（新标签页，原站可能有声音）" aria-label="从 06:40 打开原片（新标签页，原站可能有声音）"><time>06:40</time></a></span></div></header>
<div>
<h4 id="p09-title">一眼看出哪些设计后来又变了</h4>
<p>先在表中找一段连续相似的配置，再看靠后的模型多出了哪些做法。QK 归一化要管住注意力打分的尺度，混合注意力要降低读长文本的成本。</p>
</div>
</div>
</div>
</section>

从原始 Transformer 到 GPT-3 前后，什么方案都有人试。Llama 2 一出来，大家都想训一个自己的 Llama 2，于是冒出一批只有细微差别的模型。后来又有意思了：去年，围绕训练稳定性的改动很多；今年，不少人把心思花在怎样用上更长的上下文。共识形成之后，探索又开始了。

## 归一化放在哪儿，信号才能走得远？

### 07:30–09:33　沿着残差那条直线，数数要穿过几次归一化

架构上有很多问题大家意见不一，但说起原始 Transformer，有一个地方几乎人人都想改：LayerNorm 放错了地方。

把贯穿网络的那份表示叫作 x。注意力拿它去算一遍，算出一个改变量，加回 x。为了让信号尺度稳定，原来的做法是加完就归一化。问题是，这一下连那条直通的路也一起改了。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 只把送去加工的那一份归一化"><img src="assets/slides/cs336-03-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：左图绿色 Layer Norm 堵在灰色主路上；右图绿色块移到注意力和前馈分支的入口。" /></figure>
<span lang="en">Pre- vs. post-norm</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=460" title="从 07:40 打开原片（新标签页，原站可能有声音）" aria-label="从 07:40 打开原片（新标签页，原站可能有声音）"><time>07:40</time></a></span></div></header>
<div>
<h4 id="p10-title">只把送去加工的那一份归一化</h4>
<p>先用手遮住右图两条彩色支路。灰色箭头从底到顶只穿过两个加号，这就是 pre-norm 的直通路径。再遮左图，原来的 x 每次相加后还得穿过一个绿色块。</p>
</div>
</div>
</div>
</section>

另一种接法，把归一化挪出残差主路，分别放到多头注意力和前馈网络之前，叫 pre-norm。名字一会儿会有点绕。现在先把原来的 post-norm 记成**归一化落在残差主路上**，这才是区别所在。

现代语言模型大多把它移出去了。倒有个奇怪的例外，OPT 350M。为什么偏偏这个尺寸还这么放？我也不知道。

### 09:33–12:46　一开始想省掉预热，后来为什么一直保留 pre-norm？

训练 Transformer，最开始通常会把学习率从小值慢慢升上去，这段叫预热（warmup）。早期研究有个很实际的愿望：能不能把它省了？今天我们其实还在做预热。可当时大家把它关掉一试，马上就看出归一化位置的影响。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 相同训练进度下，哪条线收敛得好？"><img src="assets/slides/cs336-03-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：左图比较英越翻译开发集 BLEU，右侧为 IWSLT 的损失和 BLEU 以及 BERT 的验证损失。" /></figure>
<span lang="en">Pre- vs. post-norm: the data</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）" aria-label="从 10:30 打开原片（新标签页，原站可能有声音）"><time>10:30</time></a></span></div></header>
<div>
<h4 id="p11-title">相同训练进度下，哪条线收敛得好？</h4>
<p>左图看紫色虚线 PostNorm + LayerNorm，BLEU 越高越好。右边换成验证损失时要往低处看。不同小图的任务和优化设置不同，别把线上数字跨图相减。</p>
</div>
</div>
</div>
</section>

看那条紫色虚线，用原来的放法，收敛得就没那么好。换到分支前面，哪怕不预热，曲线也漂亮得多。可比省掉预热更重要的是，网络越堆越深，梯度怎么传回来？

做架构的人常说，别在残差流上添太多东西。想一下 pre-norm 那根直线，x 能一路传上去，反向传播时梯度也有一条直接回来的路。每个块都在主路上做一次 LayerNorm，就得把这次变换对梯度大小的影响也算进去。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 一张看层间差距，一张看训练尖峰"><img src="assets/slides/cs336-03-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：左图按层比较前馈权重梯度，蓝柱相近、橙柱逐层变高；右图按迭代次数画全局梯度范数。" /></figure>
<span lang="en">Why does norm placement matter?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=650" title="从 10:50 打开原片（新标签页，原站可能有声音）" aria-label="从 10:50 打开原片（新标签页，原站可能有声音）"><time>10:50</time></a></span></div></header>
<div>
<h4 id="p12-title">一张看层间差距，一张看训练尖峰</h4>
<p>左边是初始化等不同状态下各层的梯度。蓝柱较平，橙柱从浅层到深层差距很大。右边看的是同一次训练中偶尔蹿起的峰。横轴一个是层号，一个是训练进度。</p>
</div>
</div>
</div>
</section>

> **画面回看 · 约 11:10–12:40**　说到反传时，11:10、11:20 看的是[第 10 页的直通路径](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p10)，11:30 回到[第 9 页模型表](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p09)。11:40、11:50 对着上面的梯度图，12:00 又回看结构图，12:10 到 12:40 的抽样再见第 12 页。

蓝色这组，一开始各层的梯度就差不多大。还有人把训练过程里的尖峰记下来，发现改成 pre-norm，尖峰的高度、出现频率也有改善。对今天的大模型，能堆得深，训得稳，还能尝试更大的学习率，这些才是它留下来的好理由。

### 12:46–13:56　主路不动，分支算完再归一化行不行？

当然行。如果道理只是别挡住直通的路，为什么一定得放在计算前面？先让注意力算完，给它的结果做一次归一化，再加回主路，照样没碰那根直线。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 同样叫“后置”，看它在加号哪一边"><img src="assets/slides/cs336-03-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：左侧为主路 post-norm，右侧注意力和前馈计算各夹在两个绿色归一化块之间。" /></figure>
<span lang="en">Double norm or non-residual post-norm</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a></span></div></header>
<div>
<h4 id="p13-title">同样叫“后置”，看它在加号哪一边</h4>
<p>右图是双归一化。顺着黄色注意力块向上，先经过绿色块才进加号。若只留分支出口这一处，就是课件所说 OLMo 2 的分支后置；它与左图加完再归一化不同。</p>
</div>
</div>
</div>
</section>

Grok、Gemma 2、OLMo 2 这些模型里能见到这类变化。还有人干脆前后各放一次。说出来有点滑稽，碰到稳定性问题，往不同位置多放几个归一化层，常常真有用。那往注意力里面再放一个呢？还真有人这么做，后面讲。

## 不到千分之二的计算，为什么也值得省？

### 13:56–16:48　把 FLOPs 那一列遮住，再看运行时间

位置说完了，归一化本身怎么算？原来的 LayerNorm 先把这一排激活的平均值减掉，按波动大小缩放，最后还有学出来的缩放和平移。这办法没问题，很多模型就是这么训成的。现在更常见的是 RMSNorm，不减均值，通常也不加偏置。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 一排数，先不先把中心移到零？"><img src="assets/slides/cs336-03-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：上行 LayerNorm 有减均值和末尾的 β，下行 RMSNorm 只保留按尺度相除和乘 γ。" /></figure>
<span lang="en">LayerNorm vs. RMSNorm</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=870" title="从 14:30 打开原片（新标签页，原站可能有声音）" aria-label="从 14:30 打开原片（新标签页，原站可能有声音）"><time>14:30</time></a></span></div></header>
<div>
<h4 id="p14-title">一排数，先不先把中心移到零？</h4>
<p>每次只看一个位置的那排特征。上面先问“每个数离平均值多远”，下面直接问“这排数本身多大”。右边两组模型展示了这两种设计都能用。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者校读</strong>　14:05 字幕写成除以方差，实际要开平方。下式按普通二范数记号读又少了取平均这一步。RMS 指均方根，不能拿平方和直接代替均方。</p>
</div>
</section>

<details>
<summary>核对第 14 页：分母怎么写，平均的是哪些数？</summary>

**编者补式。** 设该位置的特征有 $d$ 个，$\mu=\frac1d\sum_i x_i$。常见定义分别为

$$
\operatorname{LN}(x)_i=\gamma_i\frac{x_i-\mu}{\sqrt{\frac1d\sum_j(x_j-\mu)^2+\epsilon}}+\beta_i,
$$

$$
\operatorname{RMSNorm}(x)_i=\gamma_i\frac{x_i}{\sqrt{\frac1d\sum_j x_j^2+\epsilon}}.
$$

这里对特征维求平均，不把不同位置或不同样本凑在一起。小正数 $\epsilon$ 避免全零输入出现零分母。

</details>

论可调的东西，LayerNorm 还多一些。换成 RMSNorm，吸引人的地方是实验里往往没看出什么效果损失，速度倒能快一些。从这里开始，架构和系统就分不开了。

上一讲 Percy 提过算术强度。数据搬进来，最好能让 GPU 连着做很多次乘加。如果只做一点点算术就又得把数据搬走，很不划算。减均值、加偏置要是没帮上多少忙，干吗非做不可？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 算得少的操作，值得优化吗？"><img src="assets/slides/cs336-03-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：表中张量收缩占浮点运算的 99.80%，统计归一化占 0.17%，逐元素运算占 0.03%。" /></figure>
<span lang="en">Why RMSNorm?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=940" title="从 15:40 打开原片（新标签页，原站可能有声音）" aria-label="从 15:40 打开原片（新标签页，原站可能有声音）"><time>15:40</time></a></span></div></header>
<div>
<h4 id="p15-title">算得少的操作，值得优化吗？</h4>
<p>只看这张表，优化归一化几乎不值得。即使把统计归一化的算术全省了，也只抹掉 0.17% 的浮点运算。注意表头只问算了多少次，没有问等了多久。</p>
</div>
</div>
</div>
</section>

你可能会说，才 0.17%，这么小的地方为什么费心？因为你把做了多少浮点运算当成了花了多少时间。这两个数字差得可能非常远。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 0.17% 和 25.5% 说的是同一行"><img src="assets/slides/cs336-03-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：统计归一化在运算量、时间两列分别为 0.17 和 25.5；流程图标出多头注意力与 LayerNorm 的运算和搬运之比。" /></figure>
<span lang="en">Why RMSNorm? Runtime</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=980" title="从 16:20 打开原片（新标签页，原站可能有声音）" aria-label="从 16:20 打开原片（新标签页，原站可能有声音）"><time>16:20</time></a></span></div></header>
<div>
<h4 id="p16-title">0.17% 和 25.5% 说的是同一行</h4>
<p>左表新增的运行时间列里，统计归一化占了约四分之一。右图黑底数字是运算量，白底数字看每次搬运能换来多少计算：注意力是 153，LayerNorm 只有 3.5。这是特定实验。</p>
</div>
</div>
</div>
</section>

小模型里尤其明显。快存储和慢存储之间搬来搬去，光这件事就得花时间。右边白色框标的是算术强度，黑色框标的是运算量。看 LayerNorm 那一行，它恰好属于我们希望尽可能少做的那类操作。

### 16:48–18:03　问答：归一化的时间占比怎么会这么高？

**同学（末尾缺词）**　归一化的数据搬运为什么会占这么大一块？

**Hashimoto**　看张量收缩，也就是这里的矩阵乘法，大部分工作在乘。看统计归一化，大部分工作在搬。就算要对每个数做的事很少，激活张量本身也可以很大，这笔时间还是要付。还有，刚才这组数字相当极端，来自很小的模型，矩阵尺寸也不太像现在实际会用的。它是帮你理解为什么有这么个优化机会。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 把吞吐和效果分成两次读"><img src="assets/slides/cs336-03-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：Narang 等的表中 Vanilla Transformer 和 RMS Norm 两行参数均约 223M，每秒步数分别为 3.50 和 3.68。" /></figure>
<span lang="en">RMSNorm: validation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a></span></div></header>
<div>
<h4 id="p17-title">把吞吐和效果分成两次读</h4>
<p>沿着最上面两行读，先看 Step/s，从 3.50 到 3.68；再看 Final loss，从 1.838 到 1.821。前者是每秒多走了几步，后者才是这一轮里模型学得怎么样。</p>
</div>
</div>
</div>
</section>

Narang 他们还做过一组架构替换实验。就这么个两亿多参数的小 Transformer，换成 RMSNorm，每秒步数上去了，效果居然也好些。后面这点我不敢保证每次都能有，算额外收获。光前面这点，已经足够让很多人换过去了。

### 18:03–20:15　加一个常数这么便宜，为什么连它也去掉？

往外多想一步，神经网络里这些偏置项到底帮了多大忙？原来的 Transformer 做线性变换时带偏置，现在很多实现在这儿也直接省了。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 把两处加法从前馈层里拿掉"><img src="assets/slides/cs336-03-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：上式两次矩阵乘法后各有偏置 b₁ 和 b₂，下式没有这两个加数。" /></figure>
<span lang="en">Dropping bias terms</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1090" title="从 18:10 打开原片（新标签页，原站可能有声音）" aria-label="从 18:10 打开原片（新标签页，原站可能有声音）"><time>18:10</time></a></span></div></header>
<div>
<h4 id="p18-title">把两处加法从前馈层里拿掉</h4>
<p>只找上式的两个 b：一个在激活之前，一个在输出端。下式保留两张权重矩阵和中间的非线性。这里说的是线性层的常数偏置，与稍后注意力里的相对位置偏置不同。</p>
</div>
</div>
</div>
</section>

还是那个道理：单看算术量很少，可相对而言，读写并不便宜。个别时候偏置还会带来稳定性问题。在我看来，主要理由还是把系统弄简单些。

现在回头看，归一化这部分比较容易讲，倒不是说我们已经有了一套很深的理论，而是大家的做法确实接近。很多人把它放在分支前面，也许还有一部分原因就是 Llama 2 这么做了。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 改位置与改算法，解决的是两件事"><img src="assets/slides/cs336-03-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：回顾列出移出残差主路、分支加第二次归一化、采用 RMSNorm 和减少偏置。" /></figure>
<span lang="en">LayerNorm recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1170" title="从 19:30 打开原片（新标签页，原站可能有声音）" aria-label="从 19:30 打开原片（新标签页，原站可能有声音）"><time>19:30</time></a></span></div></header>
<div>
<h4 id="p19-title">改位置与改算法，解决的是两件事</h4>
<p>先沿残差路径检查，梯度回来时能否直通；再看每次进入分支，归一化要读写多少数据。前一问帮你选位置，后一问帮你选算法。</p>
</div>
</div>
</div>
</section>

不太过瘾的地方也在这儿。事先你能推出来说，放心，去掉这些偏置肯定没事吗？我推不出来。是在各种模型上反复试过，大家才逐渐知道，在常见的语言建模任务里，线性层和归一化层往往都可以这么做。关于归一化还有问题吗？那我们接着往下。

## 给前馈层加一道门，参数会不会超支？

### 20:15–21:50　先认出哪些名字说的是同一件事

ReLU、GeLU、Swish、ELU、GeGLU、SeLU、SwiGLU、LiGLU……我早年受的是统计机器学习的训练，那时还想过，以后我要是连 SwiGLU 是什么都不知道，也挺值得自豪的。现在可不行了。至少得弄明白，这一长串名字里，哪一部分真跟效果有关？

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 把名字从末尾往前读"><img src="assets/slides/cs336-03-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：一长排激活函数名称从 ReLU 排到 LiGLU，下方追问用什么以及是否重要。" /></figure>
<span lang="en">Activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1220" title="从 20:20 打开原片（新标签页，原站可能有声音）" aria-label="从 20:20 打开原片（新标签页，原站可能有声音）"><time>20:20</time></a></span></div></header>
<div>
<h4 id="p20-title">把名字从末尾往前读</h4>
<p>先把以 GLU 结尾的一组圈出来。它们多了一条与原分支逐项相乘的路。再看前半截，才是其中一条路上用的激活函数。</p>
</div>
</div>
</div>
</section>

如果我就用最普通的 ReLU，能不能训练出一个不错的语言模型？能，Chinchilla 就是个好例子。换成 GeLU 呢？看曲线，零附近多了个小凹口，那里的梯度也变了。GPT-3 用这一类激活，照样是很好的模型。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 两条曲线，先看零的左边"><img src="assets/slides/cs336-03-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：上方 ReLU 曲线在零处折起，下方 GeLU 平滑地从零以下弯过来；右边列有模型例子。" /></figure>
<span lang="en">Common activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1270" title="从 21:10 打开原片（新标签页，原站可能有声音）" aria-label="从 21:10 打开原片（新标签页，原站可能有声音）"><time>21:10</time></a></span></div></header>
<div>
<h4 id="p21-title">两条曲线，先看零的左边</h4>
<p>ReLU 把负输入全截成零。GeLU 让靠近零的一些负值通过，转折也更平滑。最下面的 SwiGLU 和 GeGLU 要用下一页的两条支路来理解。</p>
</div>
</div>
</div>
</section>

真正占上风的是下面这组，门控线性单元（GLU）。这一点跟刚才讲归一化很像，近年的模型大多选了某一种门控。

### 21:50–24:10　门控究竟多算了哪一步？

先拿一个再普通不过的前馈层。输入乘第一张矩阵，得到一排数；负的截成零，正的留下；再乘第二张矩阵，输出就有了。现在先别动最后那张矩阵，只改前半截。

做架构的人还有条经验，给信号加个门常常挺有用。那我们就拿同一份输入，另外乘一张矩阵 V，得到**一样长**的另一排数。第一项乘第一项，第二项乘第二项，一路乘过去。这下，每个位置能传下去多少，要看另一条路给的数。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 新矩阵 V 算出第二排数"><img src="assets/slides/cs336-03-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：上方红色的 ReLU 部分在中行多乘了一支 xV，底行把逐元素乘积送进 W₂。" /></figure>
<span lang="en">Gated activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1310" title="从 21:50 打开原片（新标签页，原站可能有声音）" aria-label="从 21:50 打开原片（新标签页，原站可能有声音）"><time>21:50</time></a></span></div></header>
<div>
<h4 id="p22-title">新矩阵 V 算出第二排数</h4>
<p>从红字往下追。原来第一张矩阵的输出经过 ReLU 就能往下走，现在还得与 xV 对位相乘。图里的圈乘号在这里表示逐元素乘，不把两排数加总成一个分数。</p>
</div>
</div>
</div>
</section>

最后仍然靠第二张矩阵把宽度投影回去。这种组合叫什么？前面用 ReLU，后面接 GLU，合起来就叫 ReGLU。把那条路上的激活换成刚才有小凹口的 GeLU，就得到 GeGLU。换成 Swish，就得到 SwiGLU。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 看清 Swish 和 SwiGLU 的分界"><img src="assets/slides/cs336-03-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：两式都有 xV 和最后的 W₂，区别是另一支用 GeLU 还是 Swish；页底提示要调整中间宽度。" /></figure>
<span lang="en">Gated variants of FF layers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1490" title="从 24:50 打开原片（新标签页，原站可能有声音）" aria-label="从 24:50 打开原片（新标签页，原站可能有声音）"><time>24:50</time></a></span></div></header>
<div>
<h4 id="p23-title">看清 Swish 和 SwiGLU 的分界</h4>
<p>Swish 在这里是让一个数乘上自己的 sigmoid，也叫 SiLU。做完这一步，还要把结果和另一路相乘，再投影回来。右边列了 Gemma 系列和 Llama 系列等例子。</p>
</div>
</div>
<p class="text-ink-2"><strong>字幕辨析 · 23:33–23:43</strong>　字幕把单支激活与整个门控构造混称，还出现了“squish”。按本页公式区分两者。门控乘数也不一定限制在 0 和 1 之间。</p>
</div>
</section>

Gemma、T5 家族里有不少用 GeGLU，Llama 一脉以及 PaLM 常见的是 SwiGLU。论数量，可能后者多一点。真要在几种门控中选，我倒没那么在意这个区别。

### 24:10–27:17　多了一张矩阵，还能跟普通前馈层公平地比吗？

先记住这个小细节，一会儿选超参数时用得上。原来两张矩阵，现在三张。要是中间宽度一动不动，多出来的参数算谁的？要让参数总数大致一样，就把中间宽度调到原来的三分之二。是个经验起点，没说非得这么定。

<details>
<summary>编者验算：多一张矩阵，为什么宽度只剩三分之二？</summary>

原来的模型宽度是 $d$，中间宽度是 $m$，一进一出共 $2dm$ 个矩阵参数。门控层有两路输入投影和一路输出投影，中间宽度改成 $m'$ 后共 $3dm'$ 个。令两者相等，得到 $m'=2m/3$。这里只配平前馈层的矩阵参数，不代表运行时间或中间激活的占用也相等。

用[笔记里的 96 维模型逐张数矩阵](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=gate-width)。

</details>

> **画面回看 · 约 24:20–24:40**　讲到多出的参数时，先回到[第 22 页找新增的 V](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p22)，再看[第 23 页下方的宽度提示](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p23)。

Shazeer 最初那篇论文里，差距其实很小。我挺欣赏他的一点是，他会多训几次，把波动范围摆出来，再看差距能不能反复出现。这里比的正是调过宽度、总参数相当的模型。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 先看平均分，再看波动和单项"><img src="assets/slides/cs336-03-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：Shazeer 的比较表按激活分行，列出平均分、CoLA、SST-2，底部另列参考结果和标准差。" /></figure>
<span lang="en">Do gated linear units work?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1530" title="从 25:30 打开原片（新标签页，原站可能有声音）" aria-label="从 25:30 打开原片（新标签页，原站可能有声音）"><time>25:30</time></a></span></div></header>
<div>
<h4 id="p24-title">先看平均分，再看波动和单项</h4>
<p>看平均分一列，ReLU 为 83.80，ReGLU 为 84.67。再看单项，所有门控并没有在每列都赢。末行是表中参考结果的标准差，不能给每个候选都套上同一条误差棒。</p>
</div>
</div>
</div>
</section>

另一组比较来自刚才提过的 Narang 等人。那几年 Google 做过好几组挺系统的架构实验。要注意，他们用的是 T5 这一类模型，跟我们现在讨论的纯自回归语言模型有区别。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 换一组实验，结论还能重复吗？"><img src="assets/slides/cs336-03-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：多种激活在同一张表里对比参数、算量、每秒步数、损失和下游任务分数。" /></figure>
<span lang="en">Other comparisons of GLUs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1580" title="从 26:20 打开原片（新标签页，原站可能有声音）" aria-label="从 26:20 打开原片（新标签页，原站可能有声音）"><time>26:20</time></a></span></div></header>
<div>
<h4 id="p25-title">换一组实验，结论还能重复吗？</h4>
<p>先确认 Params 和 Ops 两列接近，再找 Final loss：基线 1.838，GeGLU 1.792，SwiGLU 1.789。右侧还有各项任务得分。不能把这一列的细小差距当成所有任务的排名。</p>
</div>
</div>
</div>
</section>

不管看损失，还是看一些下游任务，几种门控都表现得不错。再加上后来那么多训练经验，值得记住的是：把逐项相乘这条路加进去，通常只多付很少的计算代价，就能看到改善。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · “经常更好”和“非它不可”差多远？"><img src="assets/slides/cs336-03-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：小结用 GPT-3 和使用平方 ReLU 的 Nemotron 340B 举反例，末行总结门控的收益。" /></figure>
<span lang="en">Gating and activations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）" aria-label="从 27:00 打开原片（新标签页，原站可能有声音）"><time>27:00</time></a></span></div></header>
<div>
<h4 id="p26-title">“经常更好”和“非它不可”差多远？</h4>
<p>平方 ReLU 是把截断后的结果平方。它也有乘法，却没有让另一张独立矩阵从同一输入算出一排门值。一个能工作的例外，足够否定“必须用门控”。</p>
</div>
</div>
</div>
</section>

GPT-3 就没用这一套。Nemotron 340B 更有意思，它用了平方 ReLU，听上去挺出人意料，也能训得很好。只是到今天，不用门控的已经不多见了。

## 注意力和前馈层，能不能同时开工？

### 27:17–29:29　省掉等待，代价是少读到什么？

下面这个点子我觉得很有意思，尽管过了几年，看起来没那么流行了。通常一个 Transformer 块里，得先做注意力，接下来才能做多层感知机，也就是 MLP。搞系统的人看到这儿可能马上会问，干吗要等？

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 串行块里，第二步读的是新结果"><img src="assets/slides/cs336-03-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：从底部的 Norm 到因果注意力、第一次残差相加，再到第二个 Norm 和逐位置前馈层。" /></figure>
<span lang="en">Serial vs. parallel layers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1640" title="从 27:20 打开原片（新标签页，原站可能有声音）" aria-label="从 27:20 打开原片（新标签页，原站可能有声音）"><time>27:20</time></a></span></div></header>
<div>
<h4 id="p27-title">串行块里，第二步读的是新结果</h4>
<p>从下往上找到中间的绿色 Add。过了这个加号，当前位置的表示里已经有了注意力刚从别处取回的信息。上面的前馈层能立刻拿这份新表示做计算。</p>
</div>
</div>
</div>
</section>

GPT-J 是个开源复现 GPT-3 的尝试，结果还把一些新点子带火了，其中之一就是并行层。PaLM 也用了。Google 在架构上有时比你想的大胆。

看 PaLM 报告里的写法，原来一层套一层，现在把同一份输入分别交给注意力和 MLP，两边各算各的，最后一起加回残差流。如果实现得好，归一化可以共用，有些矩阵乘法也能合起来做。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 共享输入，换取合并计算的机会"><img src="assets/slides/cs336-03-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：PaLM 报告摘录上下对照嵌套与并列两式，下面列出 Command A、Falcon 2 等模型。" /></figure>
<span lang="en">Parallel layers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1760" title="从 29:20 打开原片（新标签页，原站可能有声音）" aria-label="从 29:20 打开原片（新标签页，原站可能有声音）"><time>29:20</time></a></span></div></header>
<div>
<h4 id="p28-title">共享输入，换取合并计算的机会</h4>
<p>下式里两支都读 LayerNorm(x)，MLP 不用等注意力。代价也在这里：这一层的 MLP 看不到同层注意力刚取回的东西，得等后面的层再加工。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者校读</strong>　上式摘录适合看嵌套依赖；核对标准串行块的完整残差加法请对照第 27 页。摘录称大规模训练约快 15%，还区分了 8B、62B 的消融和对 540B 的外推。</p>
</div>
</section>

Cohere 等团队也用过，不过最近两年少多了。我猜，一方面串行版已经优化得相当好，另一方面原来能接连做两次处理，现在并排做，在这个意义上就像少掉了一半深度。那点系统收益未必抵得过表达能力上的损失。

> **编者注 · 29:15–29:19**　字幕里转换方向疑似说反。这里按上下两种依赖关系解释。“少一半”说的是这个块里两次计算不再前后串接，既没有砍掉一半参数，也没有测出固定的质量降幅。40 分钟处还有追问。

### 29:29–31:05　改了这么多，和原始模型还差多远？

这部分居然这么快就讲完了，也说明原来那套骨架相当经得住时间考验。我们动了归一化的位置、偏置项、前馈层里的门控。想想本来有多少东西可以改，这几处其实不多。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 回到模型表，按四列读变化"><img src="assets/slides/cs336-03-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：左侧复盘归一化位置、RMSNorm、门控和串并行，右侧用不同色块标出各模型的选择。" /></figure>
<span lang="en">Summary: architectures</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1770" title="从 29:30 打开原片（新标签页，原站可能有声音）" aria-label="从 29:30 打开原片（新标签页，原站可能有声音）"><time>29:30</time></a></span></div></header>
<div>
<h4 id="p29-title">回到模型表，按四列读变化</h4>
<p>颜色要在同一列里读。归一化类型一列的蓝色指 RMSNorm，串并行一列的蓝色却指并行。有些标了 post-norm 的还同时做了 pre-norm，别只凭一个标签推断完整接法。</p>
</div>
</div>
</div>
</section>

你可能要问，那些把注意力都换掉的模型呢？状态空间模型留到下一讲。今天先限在稠密注意力这个范围里。对着表看，RMSNorm 多，串行多，门控也多；归一化放在分支前还是前后都放，得更仔细些看。

> **字幕辨析 · 30:48–30:54**　字幕把 Falcon 说成例外，紧接着却又说用了门控。上下文互相冲突，不用这句话判定某个 Falcon 版本的具体配置。

## 一对词一起挪了位置，怎样让注意力仍认出它们相邻？

### 31:05–32:58　把位置加给词，还是加到两个词之间？

真要找一个各家分歧很大、现在还在变的地方，我会挑位置。先只看注意力里的内积：它拿到的是两排数，怎么知道哪个词排在前面？如果没有额外的位置信息，把那些键和值一起换个顺序，光靠内容很难看出原来的排列。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 位置究竟在哪里进模型？"><img src="assets/slides/cs336-03-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：四行对照正弦位置、可学习的绝对位置、注意力内的相对位置与 RoPE，并列示例模型。" /></figure>
<span lang="en">Variations in position embeddings</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1930" title="从 32:10 打开原片（新标签页，原站可能有声音）" aria-label="从 32:10 打开原片（新标签页，原站可能有声音）"><time>32:10</time></a></span></div></header>
<div>
<h4 id="p30-title">位置究竟在哪里进模型？</h4>
<p>先找加号。前两行把位置向量加给词向量，一种靠公式生成，一种按位置查表。第三行到两两打分时才引入位置关系。最后一行的 RoPE 则改动拿来做内积的向量。</p>
</div>
</div>
</div>
</section>

最初的做法很像傅里叶分析，用不同频率的正弦和余弦把位置写下来。后来一批模型干脆给每个位置各学一个向量。还有 T5、Chinchilla 等模型，改的是注意力的计算，比如隔了三个位置，就让这对位置的分数多出一个相应的偏移。

现在特别流行的是旋转位置编码，简称 RoPE。它居然从相对少有人注意的工作，变成了 GPT-J 等模型采用、2024 年以后到处能见到的做法。要理解它，得先接受一个挺强的要求。

### 32:58–36:07　让两个箭头一起转，夹角会变吗？

假设两个词挨在一起，挪到句尾还是挨在一起。能不能让打分只在意它们隔了多远，不在意这一对到底出现在开头还是结尾？我还要求，左右两边各自拿着自己的内容和位置，先各算出一个向量，再照常取内积，就能做到这一点。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 两边各算各的，合起来只看位移"><img src="assets/slides/cs336-03-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：页顶用两个独立位置向量的内积表示内容与位置差的函数，下面比较加法编码的交叉项和成对的偏置。" /></figure>
<span lang="en">RoPE: the relative-position constraint</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=1990" title="从 33:10 打开原片（新标签页，原站可能有声音）" aria-label="从 33:10 打开原片（新标签页，原站可能有声音）"><time>33:10</time></a></span></div></header>
<div>
<h4 id="p31-title">两边各算各的，合起来只看位移</h4>
<p>固定两个内容向量，再把两个位置同时往后挪。页顶等式要求分数不变。下方的相对项可以直接依赖一对位置，但未必已经写成两端各自计算的向量。</p>
</div>
</div>
</div>
</section>

为什么直接把正弦、余弦加进去不行？一做内积，会多出一边的词向量跟另一边的位置向量相乘的项。这些交叉项还认得绝对位置。按位置查表当然也没有这个保证。直接加相对偏置呢？它看的是相对距离，可没按我要求的方式拆成两端。

换条思路。两个向量一起转过相同角度，长度没变，夹角也没变，所以内积不变。拿两个暂时还没带位置信息的词向量试试看。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 从 we know 到 of course we know"><img src="assets/slides/cs336-03-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：三幅箭头图从未加位置的 we、know 开始，分别演示位置 0、1 与位置 2、3 的两组旋转。" /></figure>
<span lang="en">RoPE: rotate the pair</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）" aria-label="从 35:00 打开原片（新标签页，原站可能有声音）"><time>35:00</time></a></span></div></header>
<div>
<h4 id="p32-title">从 we know 到 of course we know</h4>
<p>中图里 we 不转，know 转一步。右图里 we 转两步，know 转三步。把中图两支深色箭头一起转两步，就到右图。始终相差一步的是<strong>位置额外加上的转角</strong>。</p>
</div>
</div>
</div>
</section>

第一句是 we know that。从零开始数，we 在 0，不动；know 在 1，转一个位置的角度。换成 of course we know，前面多了两个词，we 在 2，know 在 3。现在两支箭头朝向都变了，可相互之间的夹角跟刚才一样。这样一转，再做内积，就把共同挪动的部分抵消了。

> **编者注**　35:10–35:48 字幕几处把 know 记成 no，按第 32 页的两个短句读。这里固定的是旋转前的两份内容；真实句子多了前文，内容本身也可能变化。因果遮罩还规定能看见谁。不能据此说整个模型感知不到绝对位置，或一定能处理训练时没见过的长度。

### 36:07–39:03　几百个坐标往哪转？代码应该改哪两行？

平面里好想，高维可就有太多种转法了。怎么办？把长向量切成一对一对的坐标，每一对各自在自己的平面里转，问题就回到了二维。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 给每一对坐标配一个转速"><img src="assets/slides/cs336-03-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：上部坐标轴展示一对数如何旋转，下方彩色小格按对分组，右侧另画部分旋转的示意。" /></figure>
<span lang="en">RoPE: pair the coordinates</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2180" title="从 36:20 打开原片（新标签页，原站可能有声音）" aria-label="从 36:20 打开原片（新标签页，原站可能有声音）"><time>36:20</time></a></span></div></header>
<div>
<h4 id="p33-title">给每一对坐标配一个转速</h4>
<p>一行是一处位置，同一行的不同色组用不同转速。竖着看同一组，随位置改变而改变角度。右图只把部分坐标拿来转，另外一些保留原值。</p>
</div>
</div>
</div>
</section>

有的转得特别慢，隔很远还在逐渐变化；有的转得特别快，适合分辨是不是紧挨着。每对各自转完，把它们合在一起就是新向量。论文从复数讲起，我自己觉得，记住二维平面就够直观了。

还有别的选择。比如讲到刚发布的 Gemma 4，课上把一种局部旋转的想法称为 proportional RoPE，举的是只转最前一对坐标的例子。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 大矩阵里只有一串小方块在工作"><img src="assets/slides/cs336-03-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：旋转矩阵非零元素按二乘二小块沿主对角线排列，块内是带正负号的正弦和余弦。" /></figure>
<span lang="en">The actual RoPE math</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）" aria-label="从 38:00 打开原片（新标签页，原站可能有声音）"><time>38:00</time></a></span></div></header>
<div>
<h4 id="p34-title">大矩阵里只有一串小方块在工作</h4>
<p>盯住左上角的两行两列。旋转后的头两个数只用旧的头两个数，旁边全是零。下一对重复同样的动作，只换转速。实现时不用真的把空白处都存成零。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者校读</strong>　36:23 字幕写成 3D，但后面按两个坐标一组，37:10 又明确说二维。第 33 页右图和讲述是部分旋转的示意，不把“前两个”当成对 Gemma 4 各层正式配置的核验。</p>
</div>
</section>

看，又有正弦、余弦，跟最初的办法挺像吧？最要紧的差别是，这回拿它们来乘、来旋转，没把一个独立的位置向量加到内容上，所以不会冒出刚才那种交叉项。

<details>
<summary>编者推一步：为什么旋转之后只剩位置差？</summary>

把某一对坐标写成列向量。设每前进一步转 $\theta$，位置 $i$ 的旋转记成 $R(i\theta)$。转置相当于反向旋转，于是

$$
(R(i\theta)q)^\top R(j\theta)k
= q^\top R((j-i)\theta)k.
$$

把两个位置各加 2，差值没有变。第 31 页用 $i-j$ 作自变量，反过来记只要同时调整转角方向即可。各对分别做同样的事，再把内积加起来。参看[本讲参考资料](#/c/stanford-cs336-2026/lec/lec03?v=materials)。

</details>

那写作业时这段代码插在哪儿？先像平常一样把隐藏状态投影成查询、键和值，再根据当前位置的编号取正弦和余弦，拿去转查询和键。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 先投影，再转 Q 和 K，最后打分"><img src="assets/slides/cs336-03-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：代码中 q_proj、k_proj、v_proj 之后取得 cos、sin，再由 apply_rotary_pos_emb 返回 query_states、key_states。" /></figure>
<span lang="en">Implementation and code for RoPE</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2310" title="从 38:30 打开原片（新标签页，原站可能有声音）" aria-label="从 38:30 打开原片（新标签页，原站可能有声音）"><time>38:30</time></a></span></div></header>
<div>
<h4 id="p35-title">先投影，再转 Q 和 K，最后打分</h4>
<p>别看见生成角度那行用了 value_states 就以为 V 也转了。往下看真正做旋转的调用，接收和返回的是 Q、K。后面才接通常的多头自注意力计算。</p>
</div>
</div>
</div>
</section>

用矩阵乘也行，把每一对的旋转直接写出来也行。注意这件事发生在**每次计算注意力的时候**，不能只在模型最底下给输入做一次就算完。想通了这两支箭头，RoPE 其实就没那么绕了。

### 39:03–43:40　问答：高维旋转、论文读法、并行层与相对位置

> **画面 · 约 39:00**　预览里已经出现下一节的超参数提纲。讲者先停下来，接着回答架构问题。

**同学 · 39:17**　有没有论文试过更高维的旋转？

**Hashimoto**　好问题。我想不出看过哪一篇。在高维空间里另选一个二维平面来转，也能看成刚才做法的变体。沿一条闭合的曲线走，原则上也可以想，但我没见过这样的具体工作。

**同学 · 39:37（开头缺词）**　怎么从论文和技术报告里提炼出这类知识？

**Hashimoto**　我知道的办法有两个。一个是要看得够广，广到能认出反复出现的模式，今天我就在试着做这件事。另一个是自己试，缩到小得多的规模也行，让你对这些部件怎么配合有点直觉，能给自己一个解释。现在单独读一篇尤其难，因为很少有一份报告把所有细节都交代清楚。

**同学 · 40:21（两处缺词）**　刚才的并行层，系统效率上的理由明白了。两种接法的准确率究竟差多少？小到训练的人可以忽略吗？

**Hashimoto**　证据其实挺不一致。只读 PaLM 的报告，会觉得他们很有把握，速度能多出约 15%，质量又不吃亏。可是后来不少 Google 模型也不用这个了，算是可能有代价的间接信号。据我所知，缺少那种控制得很好、能把串行和并行差别单独拎出来的对照，所以很难给你一个准确数字。

**同学 · 41:28（末尾缺词）**　p-RoPE 和 RoPE 有什么区别？

**Hashimoto**　主要是选哪些坐标旋转。有些频率很低，转来转去也没挪多远。要是维度非常紧张，可以考虑让这些坐标不转。我的理解是，这类优化尤其针对隐藏维度很少的小模型。

> **问答中的回翻**　约 41:50 能看到[坐标配对图](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p33)，约 42:30 又回到[相对位置的目标等式](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p31)。到约 43:50 的预览，才又见超参数提纲。

**同学 · 42:04**　前面说相对位置表示没有那种内积形式，是因为它基本上只作用在键上吗？

**Hashimoto**　要想想我们到底希望消掉什么。拿加法式正弦、余弦来说，展开会有位置和词向量混在一起的交叉项，从这里仍能推回绝对位置。要先认同“只留相对位置”这个目标，RoPE 才显得顺理成章。

> **校读 · 42:13–42:19**　回答开头字幕提到 keys and values，所指的相对位置方案不清。不要把它当成 RoPE 的操作对象；38:33–38:38 和第 35 页都指向查询与键。

**现场 · 42:53–42:58**　这一条字幕整句不可辨。下面只保留能辨认的回应。

**Hashimoto**　这里的麻烦在于分解。要是你既要求只看相对位置，又要求写成一边只用自己的词和位置、另一边也一样，最后做内积，那么直接往注意力矩阵里加一项，不是按这套要求构造的。说实话，这更像是形式上的偏好。直接改注意力矩阵也有不少做得相当好的方法，只是没成为最主流的那一种。

> **编者注**　43:19 附近的方法名字幕作“l of i”，不据此补名。第 31 页底部原式仍有点乘，关键是附加项同时依赖两个位置；并非断言所有相对偏置在数学上都不可能分解。

## 要填进配置文件的数字，哪些值得花钱搜索？

### 43:40–44:37　把抽象模型变成一组具体数字

光是理解语言模型，你可以不管这些。一到自己要创建模型，马上就得填数。前馈层多大？几个头？词表多大？dropout 和权重衰减设多少？我手里有这么多 token，还需要正则化吗？模型该做深，还是做宽？

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 先把每个数字对应到一个部件"><img src="assets/slides/cs336-03-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：提纲把前馈大小、头数和词表列为一组，再追问正则化与深宽选择。" /></figure>
<span lang="en">Hyperparameters</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2660" title="从 44:20 打开原片（新标签页，原站可能有声音）" aria-label="从 44:20 打开原片（新标签页，原站可能有声音）"><time>44:20</time></a></span></div></header>
<div>
<h4 id="p36-title">先把每个数字对应到一个部件</h4>
<p>有些数决定张量形状，比如前馈宽度。有些数决定训练时怎么更新参数，比如权重衰减。前一种会影响模型能不能接起来，后一种要结合训练过程看。</p>
</div>
</div>
</div>
</section>

从零开始，这么多维一起搜，想想都头大。好在大家实际试过、反复采用的范围很小。看看这些取值，你就能把搜索用在更有希望的地方。

### 44:37–46:42　前馈层要把输入放大几倍？

先量两个宽度。一份表示从上一层送过来，有多少个数？这是模型宽度。进了 MLP，乘完第一张矩阵，又变成多少个数？这是前馈层的中间宽度。它俩的比，恰好就是第一张权重矩阵两条边的比。看起来很重要吧，毕竟它管着中间能做多丰富的处理。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 普通前馈层先试四倍"><img src="assets/slides/cs336-03-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：前馈公式下面把中间维度与模型维度分列，中央给出前者为后者四倍的经验起点。" /></figure>
<span lang="en">Feedforward to model dimension</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2710" title="从 45:10 打开原片（新标签页，原站可能有声音）" aria-label="从 45:10 打开原片（新标签页，原站可能有声音）"><time>45:10</time></a></span></div></header>
<div>
<h4 id="p37-title">普通前馈层先试四倍</h4>
<p>找 W₁ 和 W₂ 之间那一段。若一份输入原有 96 个数，按四倍规则，这里会临时展开成 384 个数，最后仍收回 96 个。变宽的是支路内部。</p>
</div>
</div>
</div>
</section>

许多模型给出的回答，简单得有点意外：四倍。先别问为什么偏偏是四，一会儿看数据。第一个例外你们其实已经知道了，刚才留在脑子里的那个三分之二，这就用上了。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 三张矩阵平分原来的预算"><img src="assets/slides/cs336-03-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：表中 T5 v1.1 为 2.5，Qwen 14B 为 2.67，Mistral 7B 和 Llama 2 70B 为 3.5，PaLM 为 4。" /></figure>
<span lang="en">Exception 1: GLU variants</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2790" title="从 46:30 打开原片（新标签页，原站可能有声音）" aria-label="从 46:30 打开原片（新标签页，原站可能有声音）"><time>46:30</time></a></span></div></header>
<div>
<h4 id="p38-title">三张矩阵平分原来的预算</h4>
<p>四倍再乘三分之二，得到约 2.67 倍。刚才展开的 384 个数，在两条门控支路上就各改成 256 个。表的上半段还有一批比这更宽的模型。</p>
</div>
</div>
</div>
</section>

于是 2.5、2.67 这一带就很好解释。那 3.5 怎么来的？讲到 Llama 2，这里的考虑是，注意力那边共享键值，做得比较省，前馈层就可以多分一点预算。再乘个大约 1.33 的数，就到三倍半附近了。这个额外系数并没有非它不可的道理。翻报告时，门控常看到二点几或三倍半，不门控常看到四倍。

> **编者注**　46:01 起讲者用 MQA 概括这一类节省。第 38 页只列宽度比，不列 KV 头数。后面的第 61–62 页再细分共享一组与共享多组，别用这个倍数反推某个模型的头数。

### 46:42–49:53　T5 真把中间层开到了六十四倍？

有些技术报告读多了会觉得挺没意思：我们沿用了 Llama，只改了一个地方。Google 有时可真敢试。我最喜欢的例子之一是 T5。普通人说四倍，它说六十四倍。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 把 1,024 个数展开成 65,536 个"><img src="assets/slides/cs336-03-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：T5 11B 的前馈宽度 65,536 与模型宽度 1,024 并列，下方引用报告关于加速器的说明。" /></figure>
<span lang="en">Exception 2: T5</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a></span></div></header>
<div>
<h4 id="p39-title">把 1,024 个数展开成 65,536 个</h4>
<p>两个数一除正好是 64。框里给的是硬件理由：大块稠密矩阵乘法可能更适合 TPU。页脚还列出较宽的 Gemma 等例子，但和 64 倍仍差得远。</p>
</div>
</div>
</div>
</section>

这也有个说得通的系统理由。矩阵乘法越大，越可能让硬件忙起来。Gemma 2 等模型也把比例往上推过一些，可我想不出另一个推到六十四倍的。

到底哪些倍数合适？Kaplan 等人 2020 年那篇著名的缩放律论文，主旨并不在这里，但里面有一小幅图恰好专门扫了这个比例。模型很小，可以把各种取值都试一遍。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 不必把谷底找准到小数点"><img src="assets/slides/cs336-03-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：五千万参数实验的横轴是前馈宽度比，纵轴是损失相对增加的百分比，两条折线右端上升。" /></figure>
<span lang="en">Why this range of multipliers?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2890" title="从 48:10 打开原片（新标签页，原站可能有声音）" aria-label="从 48:10 打开原片（新标签页，原站可能有声音）"><time>48:10</time></a></span></div></header>
<div>
<h4 id="p40-title">不必把谷底找准到小数点</h4>
<p>纵轴是比最好结果多损失了多少。沿横轴往右，曲线先贴着底部，再明显抬头。课堂把约 1 至 10 叫作宽容区，图上各点并非一样好，更不能直接外推到任意规模。</p>
</div>
</div>
</div>
</section>

倍数在一到十左右，谷底挺宽，离最优值损失不大。再往十几、几十推，曲线就翘起来了。刚才说的二点六到四这一段，正好都落在相当舒服的地方。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 能训好，不等于算力花得最值"><img src="assets/slides/cs336-03-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：小结并列普通层四倍、门控约 2.66 倍、T5 六十四倍，以及 T5 v1.1 的 GeGLU 2.5 倍。" /></figure>
<span lang="en">Lessons from the feedforward ratio</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=2950" title="从 49:10 打开原片（新标签页，原站可能有声音）" aria-label="从 49:10 打开原片（新标签页，原站可能有声音）"><time>49:10</time></a></span></div></header>
<div>
<h4 id="p41-title">能训好，不等于算力花得最值</h4>
<p>把最后两条连起来看。旧 T5 证明极端取值也能工作，新版本却回到常见范围。版本间还换了门控等设置，不能把这当成只改变宽度的一次对照。</p>
</div>
</div>
</div>
</section>

我可没说第一版 T5 是个坏模型。它挺好，只是这么分配计算可能不划算。整件事最有意思的结尾是，后来号称改进版的 T5 v1.1，又把这个倍数改回了 2.5。报告没明说为什么，但这个选择挺耐人寻味。

### 49:53–51:32　头数乘每头宽度，为什么总凑成模型宽度？

我教 CS224N 的时候就觉得这事挺奇怪。多头注意力有好几个头，我们通常让每个头比原来单个头窄一些，窄到多少呢？用模型宽度除以头数。再把所有头拼起来，不多不少又是原来的宽度。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · “分成几份”和“先投影多宽”要分开"><img src="assets/slides/cs336-03-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：CS224N 摘录展示把投影结果从序列乘总宽改排成多头张量，再把头轴移到前面。" /></figure>
<span lang="en">Head dimension × number of heads</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3040" title="从 50:40 打开原片（新标签页，原站可能有声音）" aria-label="从 50:40 打开原片（新标签页，原站可能有声音）"><time>50:40</time></a></span></div></header>
<div>
<h4 id="p42-title">“分成几份”和“先投影多宽”要分开</h4>
<p>已经有一排 96 个数，若平分给 6 个头，每头只能拿 16 个。但投影本身可以先算出另一种总宽，再均分给 6 个头。重排要守住元素总数，投影没有这条限制。</p>
</div>
</div>
</div>
</section>

这只是大家很常用的一种设计。想改变注意力投影的总宽和模型宽度之比，完全可以。新模型、老模型放在一起看，多数还是选一附近。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 在表里自己算一次末列"><img src="assets/slides/cs336-03-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：GPT-3 用 96 个头、每头 128、模型宽度 12,288；T5 和 LaMDA 对应的比值高于 1。" /></figure>
<span lang="en">How many heads?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）" aria-label="从 51:00 打开原片（新标签页，原站可能有声音）"><time>51:00</time></a></span></div></header>
<div>
<h4 id="p43-title">在表里自己算一次末列</h4>
<p>用头数乘每头宽度，再除以模型宽度。GPT-3 是 1；T5 的 128 个头各有 128 维，合计 16,384，除以 1,024 是 16。末行 Qwen 3.5 的比值是 1.2。</p>
</div>
</div>
<p class="text-ink-2"><strong>表内校算</strong>　PaLM 行印的是 48、258、18,432，按本页口径算约为 0.67，与末列 1.48 不符。不猜哪一格应改。50:54–51:06 字幕作“coin”“lambda”，此处模型名按表读。</p>
</div>
</section>

T5 又是个例外，LaMDA 也不太一样。关于这个倍数，细致的消融不算多，已有的结果给我的印象是，一附近有一段挺宽容的范围。真要选一个更值得琢磨的超参数，我会选下面这个。

### 51:32–55:11　同样做大一个模型，该多堆几层，还是把每层加宽？

我们把模型从小往大做，经常先定一个比例，再按这个比例一起放大。于是你现在挑的这个数，会一路决定以后增加规模时，有多少花在深度上，多少花在宽度上。

如果你一直在想推理能力，也许会倾向做得很深。要是你在想硬件利用率，可能反而喜欢浅一些。这一项确实比前几项分歧大，不过仔细看，大家也没有往两头走得太远。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 先弄清谁除以谁"><img src="assets/slides/cs336-03-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：表头为模型宽度除以层数，BLOOM 205、GPT-3 等 128、Llama 约 102、Gemma 4 为 61、T5 11B 为 33。" /></figure>
<span lang="en">Aspect ratios</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3160" title="从 52:40 打开原片（新标签页，原站可能有声音）" aria-label="从 52:40 打开原片（新标签页，原站可能有声音）"><time>52:40</time></a></span></div></header>
<div>
<h4 id="p44-title">先弄清谁除以谁</h4>
<p>这里用宽度除以层数。若有 32 层、每层宽 3,200，比值就是 100。相同宽度下，层数翻倍，这个数会减半。表中 100 左右是一片区域，不是一条硬边界。</p>
</div>
</div>
</div>
</section>

GPT-3、Llama 大致都在一百这个量级。为什么不拼命堆深？假设模型非常深，一张卡装不下，要怎么分给许多张卡？你可能得沿着层数切。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 四张卡一起干活，为什么还得等？"><img src="assets/slides/cs336-03-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：第 0 至 3 层各放在一块 GPU 上，红色前向箭头依次向右，蓝色反向箭头依次向左。" /></figure>
<span lang="en">Depth, parallelism and latency</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3170" title="从 52:50 打开原片（新标签页，原站可能有声音）" aria-label="从 52:50 打开原片（新标签页，原站可能有声音）"><time>52:50</time></a></span></div></header>
<div>
<h4 id="p45-title">四张卡一起干活，为什么还得等？</h4>
<p>跟着同一个输入走，GPU 2 得等 GPU 1 把前面的结果送过来，反传时又得反向等。可以让不同小批次错开前进，但同一批数据的前后依赖仍然在。</p>
</div>
</div>
</div>
</section>

按层切，叫流水线并行，真做起来挺麻烦，系统课会讲。模型很宽就可以把一次大矩阵计算拆到多张卡上，叫张量并行，相对好处理些。这样看，系统希望宽一点，表达能力也许希望深一点。

这么重要的取舍，实验倒又给了我们不小的余地。Kaplan 那篇论文里还有另一组扫描，拿不同规模的模型都试了一遍。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 先在同一条线上比，再换模型规模"><img src="assets/slides/cs336-03-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：左图三条不同模型规模的曲线中段较平；右边四幅散点图以 FLOPs 为横轴，圆圈标记不同模型。" /></figure>
<span lang="en">Evidence on aspect ratio scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3250" title="从 54:10 打开原片（新标签页，原站可能有声音）" aria-label="从 54:10 打开原片（新标签页，原站可能有声音）"><time>54:10</time></a></span></div></header>
<div>
<h4 id="p46-title">先在同一条线上比，再换模型规模</h4>
<p>左图看各条线的低谷落在什么位置。右图换个问题，把各种深宽组合按计算量排开后，效果是不是随计算量一起变好？两组实验都没有说深宽比毫无影响。</p>
</div>
</div>
</div>
</section>

不管模型大些小些，比较合适的位置没差得离谱，大致都在一百附近，也许还要低一点。再看 Tay 等人那组实验，深宽搭配可以很多，但把结果按 FLOPs 排开，算得更多的模型往往更好，差异有相当大一部分就这样解释了。

所以先挑个合理的范围。进了这段范围，与其费力去猜某个比例在表达能力上占多大便宜，不如看看自己的系统到底能跑多快。

## 换了语言、图像或分词器，词表和成绩怎么比？

### 55:11–56:36　为什么有的词表三万项，有的超过二十万？

早些时候，许多开源模型只求把英语做好，词表放三万多项就很常见。后来大家想支持更多语言，或者索性拿去做产品，连 GPT-4 这样的闭源模型也算进来，词表一下就大了许多。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 这里数的是可选的词元，不是读过多少词"><img src="assets/slides/cs336-03-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：左表单语模型多为三万到五万项，右表多语和生产模型有十万以上的例子，也列出 Yi 的六万四千项。" /></figure>
<span lang="en">Typical vocabulary sizes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3390" title="从 56:30 打开原片（新标签页，原站可能有声音）" aria-label="从 56:30 打开原片（新标签页，原站可能有声音）"><time>56:30</time></a></span></div></header>
<div>
<h4 id="p47-title">这里数的是可选的词元，不是读过多少词</h4>
<p>先比较左表 Llama 的 32,000 和右表 mT5 的 250,000。表头 Token count 在这里指词表里不同编号的数量，不是训练语料长度，也不是上下文窗口。</p>
</div>
</div>
</div>
</section>

右边十万、二十万这个量级很常见，Google 有些还更大。要覆盖很多语言，当然想多留些位置。不过别把差别全算在多语头上。右边的模型通常也大，缩放研究还发现，模型越大，越能用得上大词表。现在本来也很少有人再专门训一个特别大的单语模型。

### 56:36–59:22　问答：图像也要占词表吗？不同分词器如何计分？

> **画面 · 约 56:40–59:30**　问答前后的预览里已经能看到第 48 页的正则化问题，中间还会切到讲台。关于词表和计分的讨论仍在继续。

**同学（开头缺词）**　……这种情况下，词表规模怎么定？

**Hashimoto**　你说的是多语言，还是……

**同学**　多模态。

**Hashimoto**　那得看你怎么编码。如果连图像也切成离散 token，就得给这些图像符号留出空间。有的开源模型单独配了一套图像分词器，词表也相当大。

**同学 · 57:12（比较对象有缺词）**　这样跨着比较 bits 指标，合理吗？

**Hashimoto**　这已经不太像超参数问题了，不过问得好。往后退一步，语言建模是生成建模，模型给一串东西赋概率。只要两边面对的是同一串原始内容，模型又能给各种字符串赋概率，就可以在这个层面比较。

现在具体问，两种分词器的每字节比特数（bits per byte）能比吗？先查两件事。第一，原文动没动？以前有些分词器碰上某些词会直接丢掉，那比较就失效了。能完整表示输入的分词器就没有这个问题。第二，按什么长度平均？两边可能切出了不同数量的 token，但原文有多少字节是一样的，按字节算，分母就对上了。

> **编者注 · 57:45**　字幕作“have adulterated”，与随后“不丢词、不改串”的解释冲突。这里按后面的论证整理，没有补听否定词。即使字节数相同，也要对齐预处理、上下文、边界和计分路径。能还原原文不等于已把所有可生成同一原文的分词路径概率加总。

**追问 · 58:35（数处不可辨）**　从可辨字幕看，话题转到固定分词器时的困惑度、下游任务表现，以及换指标后是否还有类似关系。

**Hashimoto**　困惑度和刚才说的指标是有关联的。如果你问的是这个……但要是你比较的时候又换了别的东西……

**现场**　追问后段有缺口。讲者最后说还没弄明白同学具体想问什么，课后再谈。

> **编者限定**　字幕一处写作 BPP。固定分词结果与文本时，总负对数似然变小，每词元困惑度和每字节比特数都会变小。换了分词器就不能直接按每词元困惑度排序。这段问答也没有得出“指标变好，下游一定变好”的结论。

## 数据只读一遍，为什么还要做权重衰减？

### 59:22–61:23　从机器学习入门课的直觉出发，会怎么选？

再往细处钻一点。dropout 和其他正则化方法，放到预训练里会冒出一个挺反直觉的问题。网上的数据那么多，往往算力先用完了，数据都还没看完。很可能同一份语料只走一遍。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 如果很少反复看同一份数据呢？"><img src="assets/slides/cs336-03-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：页上列出万亿级 token 和单遍随机梯度训练两条理由，再问实际中是否使用正则化。" /></figure>
<span lang="en">Dropout and regularization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3640" title="从 60:40 打开原片（新标签页，原站可能有声音）" aria-label="从 60:40 打开原片（新标签页，原站可能有声音）"><time>60:40</time></a></span></div></header>
<div>
<h4 id="p48-title">如果很少反复看同一份数据呢？</h4>
<p>经典的顾虑是反复练同一批例子，训练集上越来越好，换一批数据却更差。这里的前提是数据充足、算力有限、很少重复遍历。先看这个前提，才能理解下一页的反差。</p>
</div>
</div>
</div>
</section>

在这种情况下，有理由认为随机梯度下降不至于把整套数据背得很厉害，过拟合恐怕不是最主要的问题。有的人相信到什么程度？干脆只看训练损失。那现在请你选，dropout 还开不开？权重衰减还要不要？

> **编者注**　单遍描述的是遍历次数，不保证样本内容不重复，更不排除记忆和数据泄漏。只看训练损失是课堂举出的做法，并非建议放弃验证集。

可惜现在的技术报告连这些细节都未必肯写。能查到的那部分却挺意外，好些模型两样都用过。尤其是权重衰减，即使在现在表现很好的语言模型里也常见。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 把两列分开读，会看到不同的去留"><img src="assets/slides/cs336-03-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：配置表按模型列 dropout 和权重衰减，GPT-3 两项都有，Llama 前一项为零、后一项为 0.1。" /></figure>
<span lang="en">Dropout and weight decay</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a></span></div></header>
<div>
<h4 id="p49-title">把两列分开读，会看到不同的去留</h4>
<p>dropout 在训练时随机屏蔽一部分信号；权重衰减把参数往零拉一点。两列可以独立选择。页底星号提醒：报告没提 dropout，尤其是闭源模型，不等于确认取零。</p>
</div>
</div>
</div>
</section>

### 61:23–64:04　看起来像正则化，改的会不会是优化过程？

这也是为什么我觉得深度学习难讲。很多东西凑在一起，作用跟分开想完全不同。有些论文给出挺有意思的证据：权重衰减有时候帮的是优化器，未必是我们原先以为的那种防过拟合效果。

先看训练损失对验证损失。换几种权重衰减强度，各种颜色还是挤在同一条对角线附近。没有出现什么明显的训练与验证差距，让权重衰减去把它补上。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 左图看泛化差距，右边两图看训练过程"><img src="assets/slides/cs336-03-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：左侧散点沿对角线分布，中图使用余弦学习率衰减，右图保持常数学习率，曲线颜色代表不同权重衰减强度。" /></figure>
<span lang="en">Why weight decay?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3700" title="从 61:40 打开原片（新标签页，原站可能有声音）" aria-label="从 61:40 打开原片（新标签页，原站可能有声音）"><time>61:40</time></a></span></div></header>
<div>
<h4 id="p50-title">左图看泛化差距，右边两图看训练过程</h4>
<p>先别跨图比颜色。左图问同样训练损失下，验证损失有没有单独变好。中图和右图问同样训练步数下，哪组训练损失更低。把学习率计划换掉，排序也会变。</p>
</div>
</div>
</div>
</section>

再来，把权重衰减和学习率衰减放在一起看。学习率按余弦往下走时，权重衰减较强的那几条线，起步反倒慢一些，但到后段能收敛到更低的位置。学习率保持不变，未必还是这么回事。你脑子里原来的直觉，可能更接近后一种情形。

这也是 Percy 和我为什么让大家亲手去做。你本来以为加上去的是个防过拟合的东西，跑起来才发现，跟优化器配在一起，它连怎么走到最后都改变了。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 哪些数字可以先定，哪些要成对试？"><img src="assets/slides/cs336-03-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：左侧分别列出前馈宽度、头维度、深宽比和正则化，右侧回到跨模型配置表。" /></figure>
<span lang="en">Summary: hyperparameters</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）" aria-label="从 64:00 打开原片（新标签页，原站可能有声音）"><time>64:00</time></a></span></div></header>
<div>
<h4 id="p51-title">哪些数字可以先定，哪些要成对试？</h4>
<p>普通前馈先试四倍，门控先试 8/3 倍，约为 2.67 倍；多头总宽先取模型宽度；深宽比可先看一百附近。头宽约定的直接实验证据较少。正则化要连着优化器一起看。</p>
</div>
</div>
</div>
</section>

这些乍看挺吓人的超参数，很多都有大家用得不错的起点。正则化这件事我倒建议你多试几种，因为即便不需要专门去防过拟合，它跟优化器的相互作用也可能出乎意料。先停一下，有问题吗？

### 64:04–65:02　问答：扩散模型也照搬吗？正则化为何能改变优化？

**同学 · 64:07**　扩散模型的架构，有什么显著差别吗？

**Hashimoto**　老实说我看得还不够。做大规模扩散训练的人没那么多，还有不少是拿已有的模型改的，骨架可能跟 Llama 这一类很接近。你要问的是从头训练，哪种架构最优，我现在答不上来。

**同学 · 64:35（末尾缺词）**　对于正则化为什么主要影响……有什么解释吗？

**Hashimoto**　我不会笼统地说正则化都有这个优化效果。dropout 就没表现出这么好的配合，这也许是用它的人少下来的原因。权重衰减把参数往零拉，可能让你敢用更大的学习率，也可能允许你把学习率降得更快。这些量可以有很多种相互影响的方式。

> **编者延伸**　这里给的是可能的机制。要分清更新公式里的学习率和衰减系数，见[优化器专题](#/c/stanford-cs336-2026/lec/ext02?v=notes)。

## 训练到一半突然失稳，先查模型里的哪两处？

### 65:02–67:07　损失还在往下降，怎么知道有危险？

前面一直在讲怎么搭出有表达能力的模型。这几年还有一个同样重要的问题：能不能安安稳稳地把训练跑完？模型越贵，你越会在意这个问题。刚才说很多超参数在一个范围里都行，那几项改来改去，也许只差一点点。可要是训练到中途突然炸了呢？

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 上面看损失，下面看一次次尖峰"><img src="assets/slides/cs336-03-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：OLMo 两次训练的对照，上图蓝色损失曲线总体较低，下图蓝色梯度范数却反复出现高峰。" /></figure>
<span lang="en">Stability tricks</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a></span></div></header>
<div>
<h4 id="p52-title">上面看损失，下面看一次次尖峰</h4>
<p>上图蓝线整体更低，但不时突然冲高。对齐横轴往下看，蓝色梯度范数的峰密集得多。只凭某一步的损失高低，就会漏掉另一条对训练很重要的线索。</p>
</div>
</div>
</div>
</section>

> **画面回看 · 约 65:10–65:40**　稳定性曲线出现后，预览短暂回到[第 51 页超参数小结](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p51)，接着又是第 52 页。这里仍按发言顺序讲训练风险。

到处是尖峰，最后可能得到一个质量很差的模型。更糟的是，投进去几百万美元，走到某一步，从此再也训不下去。你可不想得到图里蓝线那样的训练过程。

那查哪里？不光语言模型，神经网络一有数值问题，有几处地方就值得先查。一个是 softmax。它既有指数，增长特别快；又有除法，分母出问题就很危险。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 同一个运算，要分两处查"><img src="assets/slides/cs336-03-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：左图输出头顶端有 Softmax，右图放大 Transformer 块，第二处 softmax 在因果多头自注意力内部。" /></figure>
<span lang="en">Beware of softmaxes</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a></span></div></header>
<div>
<h4 id="p53-title">同一个运算，要分两处查</h4>
<p>输出端在一整张词表里分配概率；注意力里则给当前查询可见的各个位置分配权重。两处都是把一排分数变成和为 1 的一排权重，分配的对象不同。</p>
</div>
</div>
</div>
</section>

一个在输出端，给出下一个词的概率分布。另一个藏在注意力里，把注意力分数归一化。两个地方都得留神，尤其是注意力。

### 67:07–69:28　输出概率不变，能把归一化常数拉回来吗？

先来看输出端。算损失要用正确答案的对数概率。把它拆开，一项是模型给这个答案的分数，另一项是为了让所有概率加起来等于一，需要减掉的那一项，记作 log Z。

就算第一项看着还好，第二项也值得担心。Z 是把所有候选的分数取指数再加起来。数值太大可能溢出，太小，在机器上又可能算成零。我们希望 Z 能待在 1 附近，换句话说，log Z 靠近 0。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 把可自由平移的那部分管起来"><img src="assets/slides/cs336-03-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：左框把对数概率拆为目标分数减 log Z，右框在对数似然中减去平方项，下方摘录 PaLM 的辅助损失。" /></figure>
<span lang="en">Output softmax: z-loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4150" title="从 69:10 打开原片（新标签页，原站可能有声音）" aria-label="从 69:10 打开原片（新标签页，原站可能有声音）"><time>69:10</time></a></span></div></header>
<div>
<h4 id="p54-title">把可自由平移的那部分管起来</h4>
<p>想象词表里每个候选都加 5 分。分数差没变，概率也没变，但 log Z 会跟着加 5。右边的平方项给这个原本可以随意移动的整体高度定了一个偏好的位置。</p>
</div>
</div>
<p class="text-ink-2"><strong>讲者自更正 · 68:40</strong>　Devlin 的工作先说成 2024 年，随即改为 2014 年。右框最大化对数似然，故减去惩罚；改写成最小化损失时要加上惩罚。</p>
</div>
</section>

这里恰好有点余地。给每个输出分数都加上同一个常数，归一化那边会把它抵消掉，最后的概率完全不变。那就给目标函数再添一项，专门惩罚 log Z 偏离零的程度，偏得越远，平方以后罚得越重。这就是 z-loss。

Devlin 等人很早就用过这个想法。PaLM 用了，后来 Baichuan、DCLM、OLMo 等模型也拿它稳住输出端。看着很简单，效果出乎意料地不错。

<details>
<summary>编者推一步：给每个词都加 5 分，为什么概率不变？</summary>

设词元 $j$ 的原始分数为 $u_j$，$Z=\sum_j e^{u_j}$。整体加 5 后，分子与分母都乘 $e^5$，所以

$$
\frac{e^{u_j+5}}{\sum_i e^{u_i+5}}=\frac{e^{u_j}}{Z},\qquad \log Z'=\log Z+5.
$$

以正确词元 $y$ 为目标，最小化时用 $-u_y+\log Z+\lambda(\log Z)^2$，其中 $\lambda>0$。这约束的是对数归一化常数，没有给每个分数设上下界。实际求值仍应使用稳定的 logsumexp；有限实数输入在精确算术下的指数和本就大于零。

</details>

### 69:28–72:03　注意力已经做过 pre-norm，为什么 Q、K 还要再做一次？

再去看注意力。还记得刚才半开玩笑说的办法吗，哪里不稳，就看看能否再塞进一次归一化。QK norm 的设计差不多就是这个思路。

平时怎么做？进分支先归一化，投影得到 Q、K、V，拿 Q 和 K 算内积，分数过 softmax，再按权重把 V 汇在一起。现在多插一步：**在 Q 和 K 刚要相乘之前，分别给它们做归一化。**

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 把第二道归一化放到投影之后"><img src="assets/slides/cs336-03-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：多头注意力图中央叠着一幅再加归一化层的漫画，底部列举 DCLM、OLMo、Gemma、Qwen 等模型。" /></figure>
<span lang="en">Attention softmax: QK norm</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4310" title="从 71:50 打开原片（新标签页，原站可能有声音）" aria-label="从 71:50 打开原片（新标签页，原站可能有声音）"><time>71:50</time></a></span></div></header>
<div>
<h4 id="p55-title">把第二道归一化放到投影之后</h4>
<p>漫画挡住了部分连线。按讲述找插入点：分支入口的归一化管住投影前的输入，QK norm 管住投影后的查询与键。两边即使读同一份输入，也会经过不同的权重矩阵。</p>
</div>
</div>
<p class="text-ink-2"><strong>字幕辨析 · 70:49</strong>　“RMSE norm”按本段和课件读作 RMSNorm。控制向量尺度不等于内积恒为 1。向量方向、头宽、可学习的缩放仍能影响打分。</p>
</div>
</section>

> **画面增量 · 约 69:30–71:40**　早些的预览能看到 QK 归一化的计算图。到约 71:40，漫画已经叠了上来，遮住中间一段。第 55 页 PDF 保存的是叠加后的版本。

这样，送进点积两头的数就能保持在差不多的尺度上，接下来喂给 softmax 的分数也更好控制。这办法先在视觉、多模态模型里得到应用，像 IDEFICS、Chameleon，后来训练纯语言模型的人发现，同一个招数也管用。

从很多次训练来看，往往不用付出明显的质量代价，就能避免一部分注意力失稳。回顾一下这一路：最初是分支入口做归一化，后来有人在分支出口也加，现在连分支内部的 Q 和 K 也各有一次。

### 72:03–74:09　直接给分数封顶，不是更省心吗？

还有一招，我在 Google 的模型里见得多一些。QK norm 从上游入手，先控制两边的尺度，指望算出来的分数规矩些。要是想下更重的手呢？把马上要进 softmax 的分数，也就是 logits 本身，限制在一定范围里。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 平滑地压向上下界，也会付出代价"><img src="assets/slides/cs336-03-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：上方摘录用 tanh 压缩分数，示例为自注意力层 50、最终层 30；下表比较基线、软封顶和 QK 归一化等方法的困惑度。" /></figure>
<span lang="en">Logit soft-capping</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）" aria-label="从 72:00 打开原片（新标签页，原站可能有声音）"><time>72:00</time></a></span></div></header>
<div>
<h4 id="p56-title">平滑地压向上下界，也会付出代价</h4>
<p>想象一条两端渐渐变平的曲线。小分数近似原样通过；再大的分数也只能逼近上限。下表看困惑度，越低越好。单独做 soft-cap 的结果略高于基线，QK norm 在这组比较里较低。</p>
</div>
</div>
</div>
</section>

名字里有个“软”字，是说它用 tanh 平滑地接近边界，实际上边界非常硬，过不去。课上举的是 Gemma 系列。NVIDIA 有人把不同的稳定训练办法放到一起比：QK norm 让学习率能再开大一点，效果也稍好；单做 soft-cap 却损失了一些质量。

想想原因。模型本来很想让某个信号远远压过其他信号，封顶之后，差距没法再扩大了。这是个有代价的限制。它很直接地稳住了注意力的输出……说得不对，是稳住了**进入 softmax 的那排 logits**。

> **讲者自更正 · 73:47**　最后一句先说输出，随即改为 softmax 的输入。课上还提到几个 Gemma 版本；第 56 页只给出一组示例，不能把阈值推广到每个版本。

<details>
<summary>编者补充：软封顶为什么要小心掩码？</summary>

对有效位置的分数 $s$ 使用 $c\tanh(s/c)$，$c>0$。若先把不可见位置填成 $-\infty$ 再套这个函数，就会把它变成有限的 $-c$。稳妥的做法是先处理有效分数，再施加遮罩，确保禁止访问的位置仍得不到权重。整行都被遮住时还要按具体实现另行处理。三种干预都不能代替稳定求值与[梯度异常排查](#/c/stanford-cs336-2026/lec/ext01?v=notes)。

</details>

## 解码时为什么总在搬数据，能让几个头共用一份吗？

### 74:09–77:00　读整段提示词和续写一个词，哪儿不一样？

最后来动一动注意力本身。我们今天从普通的两两注意力出发，先看能不能少养几套键和值，再看能不能只读一部分历史。想听状态空间模型、线性时间注意力的同学，还得等到下一讲。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 两种节省，减的是不同的东西"><img src="assets/slides/cs336-03-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：第一行 GQA、MQA 指向推理开销；第二行列稀疏和滑窗注意力；第三行把状态空间模型留到下讲。" /></figure>
<span lang="en">Attention heads</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4430" title="从 73:50 打开原片（新标签页，原站可能有声音）" aria-label="从 73:50 打开原片（新标签页，原站可能有声音）"><time>73:50</time></a></span></div></header>
<div>
<h4 id="p57-title">两种节省，减的是不同的东西</h4>
<p>先问同一个历史位置要存几套 K、V，再问新来的查询能看多少个历史位置。共享键值不必缩短可见历史；缩小窗口也不必减少查询头。</p>
</div>
</div>
</div>
</section>

把自己从训练者换成部署模型的人。模型训完了，有许多用户来用，每服务一个人都要花钱。要为两样东西付费：一次次计算，还有一次次访问存储。后者会影响响应时间，也影响设备能不能充分利用。

先拿训练或预填充（prefill）作参照。用户的提示词已经全交给你了，许多位置可以一起算。看这张账单，既有投影矩阵的开销，又有把各个位置两两配起来、做 softmax 的开销。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 已知整段输入，权重可以一次供很多位置用"><img src="assets/slides/cs336-03-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：粉色查询与黄色键相乘，得到按头堆叠的位置分数方阵，再用归一化权重组合值；右侧注明 n 小于 d。" /></figure>
<span lang="en">Attention cost: training and prefill</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4540" title="从 75:40 打开原片（新标签页，原站可能有声音）" aria-label="从 75:40 打开原片（新标签页，原站可能有声音）"><time>75:40</time></a></span></div></header>
<div>
<h4 id="p58-title">已知整段输入，权重可以一次供很多位置用</h4>
<p>灰色方阵的一行是一个查询对各位置的分数，一张方阵对应一个头。整批位置一起投影，读进来的权重可以反复用。右边的 k 是每个头有多少维，h 才是头数。</p>
</div>
</div>
<p class="text-ink-2"><strong>两处校读</strong>　76:12 附近把二次注意力和 d² 连说。位置两两配对产生的是长度 n 的平方，投影才出现宽度 d 的平方。76:38–76:41 讲者把 k 从“头数”改口为“每头维度”。</p>
</div>
</section>

所以头维度要够大，参与乘法的矩阵才不至于太小。序列够长，或者一批里同时算的样本够多，同样一次搬运就能多算很多次。这样的工作比较容易把 GPU 用起来。

<details>
<summary>编者拆账：第 58 页为什么只把一项写在总算量里？</summary>

沿用课件的简化：批量 $b$，序列长 $n$，模型宽 $d$，有 $h$ 个头，每头 $k=d/h$ 维。常规多头注意力中，各位置的线性投影约需 $O(bnd^2)$ 次运算；两两打分与按权重读值另有 $O(bhn^2k)=O(bn^2d)$。页中限定 $n<d$，故只留前者写主阶。长上下文不能照搬这个省略。

若把分数矩阵写回存储，访问量的粗略分项有激活 $bnd$、分数 $bhn^2$ 和权重 $d^2$。融合算子能改变实际读写；因果遮罩限制可见性，仍允许对已知输入并行计算。这些是数量级，不是设备利用率的实测保证。

</details>

### 77:00–79:32　既然有缓存，为什么每一步还得读那么多？

现在开始给用户续写。我得先生成一个 token，把它放回上下文，再生成下一个。下一步的输入还没产生，怎么把整段输出一口气并行算掉？这就是普通自回归生成绕不开的依赖。

好消息是，前面的东西不用从头全算一遍。把历史里可以复用的部分留下，每来一个新位置，只补它所需要的那部分交互。这里用的就是 KV cache。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="英文课件第 59 页 · 新来一个查询，旧位置留下什么？"><img src="assets/slides/cs336-03-p59.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 59：PDF 保留了缓存动画的第一步静态图，上下两行对照不使用缓存与使用缓存时的 Q、K、分数和 V。" /></figure>
<span lang="en">Attention cost: incremental generation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4650" title="从 77:30 打开原片（新标签页，原站可能有声音）" aria-label="从 77:30 打开原片（新标签页，原站可能有声音）"><time>77:30</time></a></span></div></header>
<div>
<h4 id="p59-title">新来一个查询，旧位置留下什么？</h4>
<p>第一步还没有历史，所以上下看起来一样。到下一步，新查询拿历史 K 算相关性，再用所得权重读历史 V。旧位置已经投影好的 K、V 可以复用，每层都有自己的缓存。</p>
</div>
</div>
<p class="text-ink-2"><strong>编者校正 · 77:25–77:59</strong>　字幕提到缓存过去的 key 和 query，又说保留旧的 Q·K 分数子矩阵。普通 KV cache 存的是历史<strong>键 K 和值 V</strong>，不存旧查询或整张分数表。复用过去的计算与保存旧分数是两件事。</p>
</div>
</section>

计算省下来了，麻烦却落到了算术强度上。每往前走一步，就得读数据，取参数，做这一步的点积。到下一步，很多东西又得读。整段下来，大体还是在做原来那些矩阵运算，只是从成批做变成了分步做，访存的样子全变了。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="英文课件第 60 页 · 把生成过程中每次读取的历史长度加起来"><img src="assets/slides/cs336-03-p60.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 60：页中分列历史 K、V 的累计读取与多步投影读权重两项，并标出长度除以宽度和批量倒数的影响。" /></figure>
<span lang="en">Incremental arithmetic intensity</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></span></div></header>
<div>
<h4 id="p60-title">把生成过程中每次读取的历史长度加起来</h4>
<p>第一次只看很短的历史，后来越读越长。把每一步加起来，读历史的总量会按长度的平方增长。投影权重也从整批复用一次，变成每步都有一笔。这一页算的是整段，不是某一步。</p>
</div>
</div>
</div>
</section>

原来权重这一项只有一份宽度平方，现在前面多了个序列长度。再看算术强度，批量大些有帮助，序列短些也有帮助，或者模型宽度特别大。可你要服务的偏偏是个小模型，用户还想读长文，那项“长度除以宽度”很难往下压。怎么办？

<details>
<summary>编者推一步：一次生成与整段累计，分别怎么数？</summary>

忽略固定提示长度，从空历史开始算。第 $t$ 步完整读取已有键值，规模随 $btd$ 增长；走到 $n$ 步，$1+2+\cdots+n=n(n+1)/2$，累计约 $O(bn^2d)$。另按每步都读一遍投影权重估算，累计约 $O(nd^2)$。

用第 58 页的主项算量除以这两项访问量，得到第 60 页的简化强度：

$$
\frac{bnd^2}{bn^2d+nd^2}=\left(\frac{n}{d}+\frac1b\right)^{-1}.
$$

注意括号外面还有倒数。这里按元素估量，忽略字节宽度、缓存层级和算子实现。它解释的是搬运压力，不能直接换算成每个 token 需要的毫秒数。

</details>

### 79:32–81:07　MQA：各问各的问题，共用同一套键值

普通多头注意力，每个头都有自己的查询、键和值。现在只让查询各不相同，让所有头共用同一份 K 和同一份 V，行不行？这就叫多查询注意力（Multi-Query Attention，MQA）。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="英文课件第 61 页 · 图上仍有一叠查询，缓存却只剩一对"><img src="assets/slides/cs336-03-p61.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 61：左侧粉色 K Cache、V Cache 沿绿色广播线连到右边多份逐头注意力，顶部黄色查询仍按头分开。" /></figure>
<span lang="en">Multi-query attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4830" title="从 80:30 打开原片（新标签页，原站可能有声音）" aria-label="从 80:30 打开原片（新标签页，原站可能有声音）"><time>80:30</time></a></span></div></header>
<div>
<h4 id="p61-title">图上仍有一叠查询，缓存却只剩一对</h4>
<p>沿绿色虚线看，同一份 K、V 被许多查询使用。各个查询仍能给相同的历史位置打出不同分数。页上说的“一个维度”指一组 KV 头，每个键和值仍然是一整个向量。</p>
</div>
</div>
</div>
</section>

原来每个头都要各存一份，现在只需要一份，来回搬的东西就少多了。刚才很难处理的那一项，分母上现在又多了个头数。头越多，这一改可能越划算。

> **讲者自更正 · 80:10–80:31**　先把算术强度也说成降低，随后改为提高。主要计算仍要做，搬运变少，单位搬运能换来的计算才更多。能否真的少搬，还取决于实现有没有把共享数据重复展开。

可这样一来，所有问题都得用同一套键和值来回答。原来每个头能各自决定怎么保存信息，现在这份自由度没了。有没有折中的办法？

### 81:07–83:17　GQA：要共用几组，才既快又准？

从两个极端往中间走。查询头数不动，让键值头比它少一些，但别一下子降到一组。几个查询头分一组，组里共用键和值，组与组之间还能不一样。这就叫分组查询注意力（Grouped-Query Attention，GQA）。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p62-original" title="英文课件第 62 页 · 先数蓝色查询，再数红色键与黄色值"><img src="assets/slides/cs336-03-p62.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 62：三幅图都画了八个查询头，从左到右分别对应八组、四组和一组键值。" /></figure>
<span lang="en">Grouped-query attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4900" title="从 81:40 打开原片（新标签页，原站可能有声音）" aria-label="从 81:40 打开原片（新标签页，原站可能有声音）"><time>81:40</time></a></span></div></header>
<div>
<h4 id="p62-title">先数蓝色查询，再数红色键与黄色值</h4>
<p>左边一对一，中间两个查询共用一组，右边八个查询全共用。若每头宽度、层数、历史长度和精度都固定，中图的 KV 缓存是左图的一半，右图是左图的八分之一。</p>
</div>
</div>
</div>
</section>

所以我们手里多了个能调的数，留多少组键和值。留得多，能分别表达的东西就多；留得少，推理时就省。DeepSeek-V2 还有另一种分解方法，叫多头潜在注意力（MLA），取舍又不一样，下次再略讲。

> **换个头数试试**　原页画的是 8 个查询头、4 组键值。[笔记里改成 6 个查询头、2 组键值](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)，看每组服务几个查询、每层能省下多少缓存。

有意思的是，这个折中在实验里很划算。我们来读这张图。一边是下游任务的表现，另一边是处理一个样本花的时间。你希望时间越短越好，同时效果尽量别掉。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p63-original" title="英文课件第 63 页 · 横着读速度，竖着读效果"><img src="assets/slides/cs336-03-p63.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 63：左侧开发集困惑度表比较 MHA 与 MQA；右上散点比较每样本耗时和效果，右下曲线比较不同 GQA 组数的耗时。" /></figure>
<span lang="en">Does MQA hurt?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=4970" title="从 82:50 打开原片（新标签页，原站可能有声音）" aria-label="从 82:50 打开原片（新标签页，原站可能有声音）"><time>82:50</time></a></span></div></header>
<div>
<h4 id="p63-title">横着读速度，竖着读效果</h4>
<p>左表从多头到单组共享，困惑度由 29.9 升到 30.2，越低越好。右上图则希望点靠左上，GQA 靠近多头的表现，耗时更接近 MQA。右下图把组数推到最多时，耗时也接近多头。</p>
</div>
</div>
</div>
</section>

完整多头的效果很好，可真贵。全改成 MQA，便宜了，效果也掉了。为了赶到同一个速度目标，把整个模型缩小呢？这组实验里损失更大。换成 GQA，推理成本已经低了许多，表现却还很接近完整多头。

这就是为什么现在到处都能看见 GQA。推理的细节 Percy 后面会仔细讲。今天先有个直觉：不必把共享推到最极端，就可能把两边的大部分好处都留下来。关于 GQA 或缓存，有问题吗？

### 83:17–85:08　问答：还搜超参数吗？哪些量能边训边改？

**同学（三处缺词）**　已经有这么多经验规则了，你们在多大程度上还会自己搜索超参数，多少直接照经验用？

**Hashimoto**　两者都有。每轮训练通常得有个想验证的想法，知道准备改哪里。很多报告里，超参数不怎么动，架构也常常一次改一项，整套都换掉的很少。Google 倒是挺敢动，Gemma 系列试了不少有意思的东西。比如最近的 Gemma 4，给不同层各自配嵌入，在内存占用和计算量之间作取舍。

**同学 · 84:17（开头缺词）**　有没有试过在训练过程中动态改变这些参数？

**Hashimoto**　让我想想。权重衰减有，会有人配合学习率一起调，这个经验办法挺好用。别的我一时想不出太多。尤其架构上的尺寸，改了接口就对不上了，通常从一开始就固定。

**同学 · 84:56（前后缺词）**　MQA 不只是在推理时用，对吗？

**Hashimoto**　对。训练的时候就按一定的重复关系来做。

> **编者注**　从可辨回应能确定的是训练也涉及共享结构。这里的“重复”指多个查询头对应同一组键值，不要求真的在显存里复制多份，更不是在推理时把已经独立训练好的头直接合并。

## 只看附近几个词，怎么用到很远的上文？

### 85:08–88:39　把完整注意力留给少数层

最后一个办法其实很老了，叫滑动窗口注意力。翻 GPT-3 的论文，会看到它交替使用两类层：一种能看从开头到当前位置的全部内容，另一种只能看固定窗口里的内容。把能看的地方涂出来，后一种就像矩阵里的一条带子。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p64-original" title="英文课件第 64 页 · 看同一行，哪些格子还有颜色？"><img src="assets/slides/cs336-03-p64.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 64：下方三张位置矩阵由完整因果三角形，变为带状加跨步连接、局部块加固定远端连接。" /></figure>
<span lang="en">Sparse and sliding window attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=5130" title="从 85:30 打开原片（新标签页，原站可能有声音）" aria-label="从 85:30 打开原片（新标签页，原站可能有声音）"><time>85:30</time></a></span></div></header>
<div>
<h4 id="p64-title">看同一行，哪些格子还有颜色？</h4>
<p>一行代表一个查询位置，蓝色是允许访问的范围。左图把过去全涂上，中、右两图在近处留连续区域，远处只留部分连接。这里展示多种稀疏模式，并非每张图都是纯滑窗。</p>
</div>
</div>
</div>
</section>

OpenAI 早年就研究过各种这样的图案。最近一年，这个想法又特别受欢迎。我们想要长上下文的效果，又不想为每一层都付一遍读完整段历史的价钱。

在最近这批开放模型里，我较早注意到的是 Cohere Command A。每四层里留一层完整注意力，中间三层用滑动窗口，只在附近看。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p65-original" title="英文课件第 65 页 · 三层看近处，一层看全局"><img src="assets/slides/cs336-03-p65.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 65：Command A 图从顶部的分词器和输入嵌入向下展开，三层局部注意力之后是完整注意力，右侧放大两类块。" /></figure>
<span lang="en">Interleaving local and full attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=5210" title="从 86:50 打开原片（新标签页，原站可能有声音）" aria-label="从 86:50 打开原片（新标签页，原站可能有声音）"><time>86:50</time></a></span></div></header>
<div>
<h4 id="p65-title">三层看近处，一层看全局</h4>
<p>顺着左图从上往下读。局部层用带 RoPE 的滑窗注意力，完整层用 NoPE，即这一处不再显式加位置编码。下一层即使又只读附近，也能读到上一层已经汇入的远处信息。</p>
</div>
</div>
</div>
</section>

沿着这些块往上走……这张图画反了，得往下走。每多经过一层，信息都在汇合。所以后面的局部注意力，也能用到更大范围的信息。这样处理长上下文，不一定非要换成状态空间模型。

还有人连位置表示一起改。负责远距离的那一层索性不放 RoPE，找信息时有点像在一袋词里找内容；近处这一层仍然保留位置关系。用什么位置表示，局部和全局怎么排，这两件事可以搭着试。

> **编者注**　NoPE 只说明该处没有额外的显式位置编码。因果遮罩和前面各层仍可能带来顺序线索。局部层能间接利用远处信息，也不等于可以直接检索任意旧词。试着[沿窗口逐层追踪一个词](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)。

我觉得这还是架构里变动最活跃的一块。Llama 4、Gemma 4、OLMo 3 等模型也在组合局部和完整注意力，完整层是否继续用 RoPE，又可以有不同选择。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p66-original" title="英文课件第 66 页 · 相同的交替思路，便宜的那几层可以换"><img src="assets/slides/cs336-03-p66.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 66：左为 Gemma 4 的局部与全局注意力块，中间是 OLMo 3 配置摘录，右为 Qwen 3.5 和 Qwen3-Next 的混合层结构。" /></figure>
<span lang="en">Other interleaved architectures</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=5300" title="从 88:20 打开原片（新标签页，原站可能有声音）" aria-label="从 88:20 打开原片（新标签页，原站可能有声音）"><time>88:20</time></a></span></div></header>
<div>
<h4 id="p66-title">相同的交替思路，便宜的那几层可以换</h4>
<p>先找左图的 Local 和 Global，再看中间表里的窗口与 RoPE 设置。右图换了搭档：完整注意力之间用的是 Gated DeltaNet。不能把三种模型都画成完全相同的三层滑窗加一层全局。</p>
</div>
</div>
</div>
</section>

右边的 Qwen 3.5 有点不同。它也是四层里有一层完整注意力，但另外几层用的是 Gated DeltaNet，属于这里说的状态空间一类。它到底怎么工作，留到下一讲。先看共同点，模型里有些层用相对便宜的办法处理序列，另一些层仍然保留完整注意力。这种混搭到目前为止在不少模型上都挺管用。

<details>
<summary>编者算一遍：四层里只有一层全局，整段计算就变成线性了吗？</summary>

长度为 $n$，窗口最多看 $w$ 个位置，且 $w$ 远小于 $n$。忽略头数和每头宽度，三层局部的配对数合计不超过 $3nw$，一层完整因果注意力仍有 $n(n+1)/2$ 对。相较四层全局，省下的配对很多；只要全局层比例固定且非零，随长度增长的二次项仍在。这是配对数，不等同于实测加速比。

</details>

### 88:39–89:10　回到那张模型表，现在能看出什么？

把这些模型放在一起，你会慢慢认出一些重复出现的设计，对哪些可以直接拿来当起点也有个大致判断。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p67-original" title="英文课件第 67 页 · 用开头的表，挑下一次想做的实验"><img src="assets/slides/cs336-03-p67.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 67：开头的跨模型对照表再次铺满页面，表下点出位置表示、激活函数和分词的差异。" /></figure>
<span lang="en">Recap and conclusion</span><div><a href="https://cs336.stanford.edu/lectures/lecture_03.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=lVynu4bo1rY&amp;t=5330" title="从 88:50 打开原片（新标签页，原站可能有声音）" aria-label="从 88:50 打开原片（新标签页，原站可能有声音）"><time>88:50</time></a></span></div></header>
<div>
<h4 id="p67-title">用开头的表，挑下一次想做的实验</h4>
<p>按列再读一次。面对经常相同的配置，可以先沿用；遇到分歧，就问它改的是计算、搬运、训练稳定性，还是能看到的上下文。带着这个问题，才知道下次实验该固定什么。</p>
</div>
</div>
</div>
</section>

怎么处理上下文、怎么编码位置，大家依然不太一样，连分词都有差别。但也有不少相同之处。希望你们回去做作业、试排行榜上的方案时，手里已经有些直觉了。谢谢大家。

> **片尾 · 约 88:40–89:10**　预览从总结页转到 Stanford Engineering 片尾。最后一条字幕止于 89:09.750；录像到 89:14 为止，没有再据画面补写发言。

## 哪些时间能定位讲述，哪些只对应画面？

小节按 Stanford Online 本讲的 2,020 条英文字幕分段，边界取整到秒，相接的时间用来导航，不代表整秒都有发言。原始字幕首尾及内部超过两秒的空隙如下。**没有字幕不等于静音**，也不据此推测发生了什么。

| 无字幕区间 | 前后内容 |
| --- | --- |
| 00:00.000–00:05.600 | 首条字幕之前 |
| 22:11.580–22:14.800 | 从普通前馈层转到门控 |
| 55:08.850–55:11.410 | 深宽比与词表之间 |
| 56:32.980–56:35.520 | 词表讲解与课堂问答之间 |
| 59:01.760–59:04.540 | 跨分词器计分的追问中 |
| 67:02.780–67:06.680 | 两处 softmax 与输出端详解之间 |
| 74:02.850–74:06.470 | 稳定性与注意力变体之间 |
| 89:09.750–89:14.000 | 末条字幕之后 |

<details>
<summary>哪些问答在字幕里有缺词？查看 18 条带不可辨标记的字幕定位</summary>

下表给出原字幕编号与含缺词的字幕起点，方便回查。大部分只有局部不可辨，不能把整段都当成缺失，也不能根据后来的回答倒推出学生的原话。

| 所在段落 | 编号与起点 |
| --- | --- |
| 归一化耗时 | 388 · 16:51.830 |
| 读报告、并行层 | 904 · 39:37.320，924 · 40:23.850，932 · 40:47.460 |
| 部分旋转、相对表示 | 950 · 41:32.820，984 · 42:53.880 |
| 多模态与分词器 | 1288 · 56:38.160，1303 · 57:17.050 |
| 困惑度和下游表现 | 1341 · 58:47.100，1345 · 59:04.540，1347 · 59:10.370 |
| 权重衰减 | 1469 · 64:37.880 |
| 搜索范围 | 1890 · 83:17.890，1891 · 83:24.780，1893 · 83:29.460 |
| 训练中改参数、MQA | 1911 · 84:16.610，1928 · 84:55.720，1929 · 85:01.040 |

</details>

## 来源与使用说明

- **课堂**　Stanford CS336 · Spring 2026，第 3 讲 *Architectures*。课表列主讲 Tatsunori Hashimoto，授课日 2026 年 4 月 6 日。Stanford Online 于 4 月 15 日发布录像（lVynu4bo1rY，89:14）。使用本片 en-US 字幕逐段整理，合并口头重复，保留问答与当堂更正。平台将其归为非自动识别字幕，不代表已经逐句听校；本页未核音。
- **讲义**　各页按顺序对应[斯坦福课程官网原件](https://cs336.stanford.edu/lectures/lecture_03.pdf)的 67 个物理页。所用 PDF 与[课程仓库固定版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_03.pdf)的 SHA-256 一致。后者是 2026 年 9 月 12 日的学期后快照。图表和论文摘录的原出处见各页署名，图下为中文读图说明，折叠推导与 96 维算例为编者补充。
- **画面**　“预览约”取自 YouTube 官方 320 × 180 视频预览序列，每 10 秒抽样一次，按画面与讲义比对。第 2–67 页均能找到对应抽样，第 1 页未见，不能断定课堂跳过了标题。时间指一张可辨的代表性预览，并非首次出现或精确翻页时刻；分步叠加、回翻与切到讲台都可能使画面和当前话题错开。没有逐帧核对，PDF 渲染图也不是录像截图。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。单片元数据未给出可核实的开放许可。正文按课堂顺序自主译述，不是逐字译本。
