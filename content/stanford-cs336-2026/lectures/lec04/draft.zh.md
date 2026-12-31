---
title: 一个词要读多少历史、动用多少参数？
lectureId: lec04
kind: 逐段整理译稿，按课堂顺序自主译述，非逐字翻译
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 4 · 2026-04-08
video: Stanford Online · cKSwj_qZ8Jg · 1:26:20
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 1,938 条英文字幕，60 个 PDF 物理页。讲述时间按字幕分段，画面时间取自每 10 秒一次的官方预览，未核音，非逐帧记录。
---

# 一个词要读多少历史、动用多少参数？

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

## 读得越长，哪一笔开销先失控？

### 00:05–01:35　两处改造：一处读历史，一处加工当前词

开始吧。先说一声，抱歉，今天早些时候这份课件还没传上去，现在有了。想在手边放一份，去课程网站找；那边要是还看不到，GitHub 上肯定有。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 把一个块分成两部分看"><img src="assets/slides/cs336-04-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：封面列出注意力替代方案和混合专家两项主题，下署 CS336、Tatsu H。" /></figure>
<span lang="en">Lecture 4 · Attention Alternatives and Mixtures of Experts</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=50" title="从 00:50 打开原片（新标签页，原站可能有声音）" aria-label="从 00:50 打开原片（新标签页，原站可能有声音）"><time>00:50</time></a></span></div></header>
<div>
<h4 id="p01-title">把一个块分成两部分看</h4>
<p>先看一个词元怎么从别的位置取信息，再看它拿到这些信息以后要经过哪几组参数。两处都能做选择，选择的对象却不同。</p>
</div>
</div>
</div>
</section>

上次我们拆了基本的 Transformer，改改里面几个部件，就得到了现在常见的语言模型。今天想再走远些，看看从这套骨架上长出来的、相当复杂的做法。

一类改注意力。要让模型读很长的文本，希望把许多原本随长度平方增长的计算，改成只随长度增长。另一类改多层感知机，也就是 MLP。用混合专家（MoE）之后，手上这点算力有机会用上一个参数多得多的模型。先从注意力开始。

> **读图**　小节标题是讲述区间。页码通往学校 PDF；“预览约”只表示在那个时点的官方抽样画面中认出了这页，不表示何时翻页。上图是课件原页，不是录像截图；竖线内为读图提示。00:00 的预览是片头，首条字幕从 00:05.200 开始。

### 01:35–02:49　短文本里明明是前馈层贵，为什么后来反过来了？

大家都在想办法把更多东西塞进上下文。想让模型手头有更多知识，或者你做的是一个要经手许多东西的智能体。看左图，横向按模型推出的时间排，纵轴还是对数刻度。即使这样画，你也能看出大家争相把窗口往上推，想接下更复杂的工作。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 把两幅图的横轴分开读"><img src="assets/slides/cs336-04-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：左侧为不同时间推出的模型及上下文窗口；右侧堆叠图中橙色注意力越往右越厚。" /></figure>
<span lang="en">Attention alternatives</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=130" title="从 02:10 打开原片（新标签页，原站可能有声音）" aria-label="从 02:10 打开原片（新标签页，原站可能有声音）"><time>02:10</time></a></span></div></header>
<div>
<h4 id="p02-title">把两幅图的横轴分开读</h4>
<p>左边问厂商让模型最多读多长；右边固定模型，把一次输入拿得越来越长。蓝色前馈部分近似沿直线长，橙色注意力部分越长越快。右边画的是堆叠量，不是一条比率曲线。</p>
</div>
</div>
</div>
</section>

怎么管住成本？先等等，还有右边这张图。序列短的时候，尤其对大模型，计算的大头往往是前馈层。它在每个位置做一遍相同规模的事，序列翻倍，工作也就翻倍。注意力呢？一个位置要跟其他位置一一打交道。把两边一起拉长，多出来的是平方那一项，很快就能超过前馈层。这才是长上下文让人头疼的地方。

### 02:49–05:16　两件现成的工具：少做几层，或让每层少搬数据

我们有哪些基本工具？一件上次已经讲过，另一件后面的系统课才会细讲。比如把局部注意力和全局注意力穿插起来。八层里只有一层做全局，其余都只看很近的地方，那笔很贵的开销就少了许多。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 横着看能读谁，竖着看能算多快"><img src="assets/slides/cs336-04-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：左上是多种局部和稀疏连线，左下是交替结构；右图比较 A100 上注意力前向与反向的吞吐。" /></figure>
<span lang="en">The basic toolkit</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=310" title="从 05:10 打开原片（新标签页，原站可能有声音）" aria-label="从 05:10 打开原片（新标签页，原站可能有声音）"><time>05:10</time></a></span></div></header>
<div>
<h4 id="p03-title">横着看能读谁，竖着看能算多快</h4>
<p>左边改变哪些位置相连。右边同一组柱子里，底下写同一个序列长度，蓝色是 PyTorch；纵轴是每秒完成的浮点运算，越高越好。某个长度没了蓝柱，不能当成耗时为零。</p>
</div>
</div>
</div>
</section>

另一件是系统工程。这个课有个贯穿始终的主题：细节要紧。受过传统理论计算机训练，很容易只关心大 O，究竟是一次还是二次。但要说真正改变了大家能用多长上下文、愿意为注意力花多少钱的东西，我会把 FlashAttention 放得很靠前。

它把计算重新排了排，尽量少花时间在存储器之间搬数据。具体怎么做，留到系统课和系统作业。这里只看效果：短一些的序列上，蓝色那组大概每秒三四十万亿次浮点运算。换个实现，有些地方就能快到两倍左右。再往右，原来那套做法连内存都装不下了。FlashAttention 不把那几张巨大的注意力矩阵完整地存下来，虽然也慢，还能跑。

平方项解决了吗？没有。只是常数也可以非常有力量。可要是输入五百万、一千万个 token，光靠这些招恐怕还是不够。有没有办法让开销只随长度线性地长？

> **画面增量**　03:20、05:00 的预览已有左右两组图，05:10 的预览多出页底蓝框里的追问。第 3 页保留最后的样子。

## 把历史装进一张固定大小的表

### 05:16–08:04　先拿掉一个运算，再移动一对括号

这些年大家试过很多路，有些开了头却没走通。差不多最近两年，才有一批配方经得起大规模训练和实际使用。这也是我今年第一次把线性时间注意力拿到这堂课上讲。要理解这一大串办法，起步只需要一个想法：**乘法结合律**。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 移括号之前，先看 ρ 还在不在"><img src="assets/slides/cs336-04-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：上方有包住查询与键乘积的 ρ，下方蓝框对照两种不同的矩阵乘法顺序。" /></figure>
<span lang="en">Linear attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=400" title="从 06:40 打开原片（新标签页，原站可能有声音）" aria-label="从 06:40 打开原片（新标签页，原站可能有声音）"><time>06:40</time></a></span></div></header>
<div>
<h4 id="p04-title">移括号之前，先看 ρ 还在不在</h4>
<p>Q 和 K 都有 n 行、每行 dₖ 个数，V 有 n 行、每行 dᵥ 个数。先让位置两两相遇，会得到 n 行 n 列。先把同一位置的键和值配好，再跨位置求和，留下的只有 dₖ 行 dᵥ 列。</p>
<p>字幕辨析 · 06:22–07:01：几处 row 和 Rho 按公式读作希腊字母 ρ，代表作用在分数上的变换，不是从矩阵里删掉一行。</p>
</div>
</div>
</div>
</section>

回忆一下。我们有查询 Q、键 K、值 V。先把 Q 乘 K 的转置，所有位置两两相遇。用这里的 ρ，也就是 softmax，把每一行分数归一化，再乘 V。就是我们熟悉的注意力。

现在请你暂时忘掉 softmax。假如 ρ 什么也不干呢？原来先算 $QK^\top$，光这一步就有 $n^2d_k$。现在我不改三个因子的顺序，只把括号从左边搬到右边，先算 $K^\top V$，再让 Q 来乘。

这一下，把两个很大的数相乘的地方换了。原来是长度乘长度，长度可能有几百万。现在跟长度相乘的是键宽和值宽的乘积。模型很大，这些宽度当然也可以很大，可能到几千、几万，可谁的隐藏表示有一百万个坐标？所以对我们在意的情形，这个交换非常划算。

<details>
<summary>编者拆账：两步各做了多少次乘加？</summary>

只看不带遮挡的双线性式。先算 $QK^\top$ 再读值，约 $n^2d_k+n^2d_v$ 次乘加。另一路先在长度方向求和，花 $nd_kd_v$；再给每个查询读一次，另花 $nd_kd_v$。这是乘加计数，不含投影等共同开销。**删去 softmax 才能这样挪**；后面有同学专门追问这件事。

</details>

### 08:04–09:55　同一个线性计算，训练像矩阵乘法，生成像循环网络

还有个更妙的地方。后面好几页的研究，我觉得很大程度就从这儿来。盯着右边这个矩阵乘法，放回自注意力里看，它很像一个循环神经网络（RNN）。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 每次只添一项，再用当前查询读"><img src="assets/slides/cs336-04-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：上方再次出现两个括号；中间的递推从旧状态加上键值外积，右边从新状态读出。" /></figure>
<span lang="en">Recurrent form of linear attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=590" title="从 09:50 打开原片（新标签页，原站可能有声音）" aria-label="从 09:50 打开原片（新标签页，原站可能有声音）"><time>09:50</time></a></span></div></header>
<div>
<h4 id="p05-title">每次只添一项，再用当前查询读</h4>
<p>顺着下标读：上一时刻的表 S 加上本次写入，才轮到本次查询。若给旧表再乘一个固定的衰减数，就接近页脚提到的 RetNet 形式。上方整矩阵写法省略了因果限制。</p>
</div>
</div>
</div>
</section>

我从左往右扫一遍，把当前的 k 和 v 乘起来，累加到上一步的状态 S 里。要输出，就拿当前的 q 来乘这张表。这跟刚才的线性注意力是同一件事，却写得很像一个 RNN 了。

循环网络用来推理好在哪？S 的大小固定，我一直带着它往前走就行了。训练的时候老得等前一步，就不那么讨喜。现在线性注意力的好处在于，两种写法可以换着用。训练时把已经给齐的输入排成大矩阵并行做；推理时一项项更新，享受固定状态的好处。

就这些量怎么随长度增长来说，太漂亮了。可惜现在这个模型也确实太“线性”了，光这样表达能力不够。这只是个起点。到这里有问题吗？

> **编者限定**　截至位置 t 的表只累加到 t。矩阵版也要让第 t 行只读到这里，两者才等价。用全段最后那张表回答第一格，会提前读到未来。课件的并行写法可以显式计算两两关系，未必也是线性工作量。[拿三次改数试试](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=ledger)。

### 09:55–11:12　七层便宜的，留一层昂贵的

很有意思的是，这个相当朴素的想法已经有人用在相当大的开放模型里。看 MiniMax M1：七层线性注意力，穿插一层完整的 softmax 注意力。跟当时很强的 o3、DeepSeek-R1 等放在一起，也相当有竞争力。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 别把七比一看成八层全线性"><img src="assets/slides/cs336-04-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：左侧分任务比较成绩，中间画随上下文增长的成本，右侧展开交替层的内部结构。" /></figure>
<span lang="en">MiniMax M1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）" aria-label="从 10:30 打开原片（新标签页，原站可能有声音）"><time>10:30</time></a></span></div></header>
<div>
<h4 id="p06-title">别把七比一看成八层全线性</h4>
<p>七比一数的是层，不是用时之比。看中间的增长曲线时，再回右边找那一层完整注意力。页底把趋势简写成线性，讲述特意留下了这个例外。</p>
</div>
</div>
</div>
</section>

大多数层对上下文长度的依赖缓和多了。但我不能说整个模型都是线性的，还有那些 softmax 层呢。这个例子说明，保留一些完整的两两连接，就连这么基本的线性做法也能在大规模上用起来。至于把它们全部拿掉，做到同等规模和效果，据我当时所知，还没人把这点坐实。接下来这几页给你们看的也都是混合模型。

> **回看**　10:50 的预览短暂回到[第 5 页的递推式](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p05)，11:00 又见第 6 页。约 11:27 讲者说翻过了头，随后重新指向线性递推。

### 11:12–14:17　Mamba-2：旧表的内容要全带到下一步吗？

要是你嫌刚才的东西太朴素，想看点更像复杂神经网络的东西，我们就从这个循环写法上添一点东西。这里把原式又抄了一次，免得大家来回翻。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 两处红字，分别管记忆和输出"><img src="assets/slides/cs336-04-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：上排是累加，下排在旧状态前插入 γ，在输出端另接当前值和 D；下方小图比较两种块。" /></figure>
<span lang="en">From linear attention to Mamba-2</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=750" title="从 12:30 打开原片（新标签页，原站可能有声音）" aria-label="从 12:30 打开原片（新标签页，原站可能有声音）"><time>12:30</time></a></span></div></header>
<div>
<h4 id="p07-title">两处红字，分别管记忆和输出</h4>
<p>先只比较等号右边的第一项。旧表前的 γ 取决于当前输入 x，决定还带走多少历史。输出后面另加的 v 与 D 不会沿这条捷径写回表里。两处红字分别在 15:33 和 21:45 左右得到补充说明。</p>
</div>
</div>
</div>
</section>

有些人听过 Albert Gu、Tri Dao 他们的 Mamba、Mamba-2，现在好像还有 Mamba-3。这一家原本从状态空间理论推出来。可要是只看每一步究竟做了什么，Mamba-2 的核心也可以从线性注意力很自然地走到。

原来有什么毛病？旧状态总是一股脑传过去。早在长短期记忆网络 LSTM 那时候，我们就知道，有时得记住，有时得让它归零。那就在旧状态前面添一道门 γ，决定往后带多少。

这里非常要紧的一点，γ 不需要先知道上一时刻的 S。它只看这一位置的输入 x。这一层的输入已经给定，我就能先把各位置的门算出来。于是刚才那种双重写法还在：可以组织成大矩阵乘法，也可以推理时逐步更新。

上回略提过 Nemotron 3。便宜的层用 Mamba-2，每隔一段又放一次完整注意力，在推理成本与表达能力之间做取舍。跟 Qwen3 的思考模型、GPT-OSS 放在一起看，效果相当不错，在挺长的输入上吞吐也好。至少对这一档相对小的开放模型，路是走得通的。别把它当成对最大那一档的证明。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 最右边那一组换了单位"><img src="assets/slides/cs336-04-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：上面是 Nemotron-3-Nano-30B-A3B 的分块排列，下面右端把吞吐单独隔开。" /></figure>
<span lang="en">Nemotron 3</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=860" title="从 14:20 打开原片（新标签页，原站可能有声音）" aria-label="从 14:20 打开原片（新标签页，原站可能有声音）"><time>14:20</time></a></span></div></header>
<div>
<h4 id="p08-title">最右边那一组换了单位</h4>
<p>上图小框有不同的重复次数，页脚的三比一只是概括。下图虚线左边按任务比准确率，右边按每块 GPU 每秒输出量比相对吞吐；右边的 3.3、1.0、1.5 要在图示 8k 输入、16k 输出条件下读。</p>
</div>
</div>
</div>
</section>

### 14:17–18:21　Gated DeltaNet：不但能拒绝写，还能沿着一把键改写

还能接着把递推做复杂吗？有个很实用的判断方法。只要决定这次怎么变换旧表的那些量能从输入算出来，不需要先等到旧表，就还有机会让训练用并行写法、推理用串行写法。下面这种叫 Gated DeltaNet。我看到不少论文在试，后面还会看到把它用到 3.5 那样规模的例子。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 先看旧表前的括号，再看本次写入前的同一个 β"><img src="assets/slides/cs336-04-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：上式是带衰减和直通项的 Mamba-2；蓝框内，新式把 β 同时放在沿键校正和写入处。" /></figure>
<span lang="en">Gated DeltaNet</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）" aria-label="从 18:00 打开原片（新标签页，原站可能有声音）"><time>18:00</time></a></span></div></header>
<div>
<h4 id="p09-title">先看旧表前的括号，再看本次写入前的同一个 β</h4>
<p>若 β 取零，括号退回单位矩阵，新写入也消失；旧表前仍有 γ。若只是想改一条记录，注意蓝色的 k 及其转置如何挑方向。讲义把输出直通项留在上式，不要接到下面的新状态里。</p>
</div>
</div>
</div>
</section>

先拿上面的 Mamba-2 对照。它让旧状态乘上 γ。哦，我刚才漏讲了输出那里那个 v，抱歉。为了把式子写全，我还加了从当前值直接到输出的一条路，有点像残差。这是架构上的补充，不是状态怎么更新的关键。现在先别管它。

Gated DeltaNet 加了第二道门 β。我把它想成一个允许“这次什么也别输入”的开关。β 等于零，就别把当前这份内容存进去。熟悉 LSTM 的人会觉得似曾相识：要不要忘、要不要把眼下的东西写进来，分开控制。虽然一开始未必是沿着同一套理论推出来的。

还有一点来自 DeltaNet 本身。光想做门控，你大可以拿一减 β 这样的数去乘。它却问：我马上要用当前这把键写东西，能不能先把旧表里沿着这把键的那部分清掉？这样新内容不是又在旧内容上堆一份。

看那块蓝色的 $I-\beta_t k_t k_t^\top$。我刚才把它说成像个投影，拿掉当前键方向上的东西。严格说并不总是这么回事，像单位化这样的条件还得考虑。大概的直觉先抓住就行。啊，对，这儿还有个蓝框。

> **讲者限定 · 17:38–17:46**　沿一把键完全擦除，需要相应的键长和写入强度；例如单位键加 β＝1。不是把以往每一个键都删掉。论文的具体块还对查询和键做了长度归一化，见[资料里两把相似键的反例](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=tilt)。17:40 抽样中尚未见蓝底，18:00 已出现。

再多说一句。很不同的出发点也能走到差不多的更新式。比如解某些元学习里的最小二乘问题，再比如快速权重编程、测试时训练。把外面那圈解释拿掉，会发现里面又冒出来这个沿键改写的东西。

### 18:21–20:49　换掉四分之三的层，怎么知道有没有伤到检索？

我很喜欢的开放模型里有 Qwen 3.5，还有它之前的 Qwen Next。它们采用的正是三层 Gated DeltaNet 配一层完整注意力。中间拿上一代和一些闭源模型来比，效果看起来没掉多少。看最右边，上下文越拖越长，Qwen Next 相对 Qwen3 的解码吞吐优势就越显眼。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 一张看能力，一张看解码"><img src="assets/slides/cs336-04-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：左侧有两种注意力的混合块，中间分任务对照，右侧是相对解码吞吐曲线。" /></figure>
<span lang="en">Qwen 3.5 / Qwen Next</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a></span></div></header>
<div>
<h4 id="p10-title">一张看能力，一张看解码</h4>
<p>先找右图接近水平的基线，再看另一条线相对它上升。这说明相对差距在变化，不能推出模型自己的绝对速度会随着输入变长而提高。跨模型成绩也不能单独归因给一种层。</p>
</div>
</div>
</div>
</section>

真正控制好其他条件、只问换掉几层会怎么样的研究不多。ByteDance Seed 和加州大学圣克鲁兹分校等团队有一组，把 Mamba-2、Gated DeltaNet 和其他架构放在一起，逐步增加混合比例。结果挺杂，先看右边那条虚线，它对应完整注意力。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 从三比一一直读到纯循环"><img src="assets/slides/cs336-04-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：左下四个分任务小图，右下是平均召回；横轴是线性层与完整注意力层的比例。" /></figure>
<span lang="en">Hybrid performance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=1250" title="从 20:50 打开原片（新标签页，原站可能有声音）" aria-label="从 20:50 打开原片（新标签页，原站可能有声音）"><time>20:50</time></a></span></div></header>
<div>
<h4 id="p11-title">从三比一一直读到纯循环</h4>
<p>横轴从 3:1、6:1、12:1、24:1 到 pure。向右是完整注意力越来越少。虚线是对照，不是所有实线都贴着它；看完平均值，再对照单键、多键和问答，别把一种题的走势套给另一种题。</p>
</div>
</div>
</div>
</section>

从左往右，把越来越多的层换成刚才说的递推层。挑表现较好的几条看，黄的、橙的、蓝的：在比例还不那么极端时，有些几乎不吃亏。过了某个地方，长上下文里的损失就明显了。走到最右边只剩循环层，整体看差距已经很难忽略。

还要挑题。单键检索这类测试，做长上下文的人很可能专门针对它做过优化。不如看看问答。比例升高，到最后全是递推层，性能往下掉的趋势就很清楚了。线性时间注意力，有人想问吗？我还有最后一种高效注意力要讲。

> **读图边界**　讲者说的是总体印象。左下有些任务的曲线会回升；右图不同曲线也不在同一比例开始下降。这张图不给出一个对所有任务通用的分界点。

### 20:49–22:52　问答：数学上等价，怎么会掉分？多出的 v 做什么？

<p id="eq-qa" tabindex="-1"><strong>同学 · 20:49（多处缺词）</strong>　刚才的并行形式和线性那种形式，数学上不是应该等价吗？那怎么又会看到效果变差？</p>

**Hashimoto**　对。抱歉，我刚才说“递推”的时候用得很宽，指的是这一大类，比如 Gated DeltaNet 也是一种递推。它跟最上面有 ρ 的完整 softmax 注意力并不等价。最开始拿掉 ρ，变成线性，这一步已经有损了。从那以后，同一份线性式写成对应的递推式，这里的等价才是精确的。

**现场 · 21:37–21:45**　问句整条不可辨。讲者指认了一项，接着从输出往回讲。

**Hashimoto**　嗯，是这一项吧？我们把键和值的乘积积起来，用查询去读。但在输出里，下游可能就是很需要当前这个词自己的值。那就再搭一条路，让当前输入的值可以直接传到注意力输出，有点像残差。D 控制直接放过去多少。

> **回看**　21:00 的预览切到讲台。22:30 可见[第 7 页的输出式](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p07)，22:40 又见第 11 页。这里说的 D 位于输出旁路，不能据此认定它与随输入变化的 γ 相同。

这就是线性时间注意力。有意思的是，经得住实际检验的许多模型，里面都有这样一个简单的递推。也有例外，但兜了一圈，最后不少东西看起来又挺像 LSTM。

## 不压缩整段历史，只挑其中几条来读呢？

### 22:52–25:15　两次打分：先决定候选，再在候选里读值

刚才的线性方法，从复杂度上看很漂亮。现在换一条路，仍然是很重要的高效注意力，但它可不是线性的。DeepSeek 在 V3.2 里用了 DSA。这里说要做稀疏注意力，缩写刚好也很像，并不是有意拿这几个字拼出来的。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 名单由索引器开，读值仍由注意力做"><img src="assets/slides/cs336-04-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：中间摘录有两条公式：先按索引头合并分数，再按每个查询的前 k 名取键值。" /></figure>
<span lang="en">Sparse adaptation · DSA</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=1390" title="从 23:10 打开原片（新标签页，原站可能有声音）" aria-label="从 23:10 打开原片（新标签页，原站可能有声音）"><time>23:10</time></a></span></div></header>
<div>
<h4 id="p12-title">名单由索引器开，读值仍由注意力做</h4>
<p>第一式里，当前查询位置 t 给出各索引头的查询和权重 w；候选位置 s 给出索引键。每头先做内积，把负值截成零，乘本头权重再相加。第二式才按这行分数取前 k 个位置的键值，做正式注意力。</p>
<p>校读 · 23:13–23:31 的缩写展开不清，第 13 页明确为 DeepSeek Sparse Attention。24:02–24:12 字幕把权重也说成来自先前位置；本页摘录分得很清楚：w 随查询走。式 (2) 的输出是注意力结果，不是一对新键值。</p>
</div>
</div>
</div>
</section>

假如有很长一段上下文，不让那次昂贵的注意力把它从头到尾读遍。先叫一个很轻的索引器来看，把其中一小部分挑出来。挑完以后，才在这些位置上做平常的注意力。

至少前向过程相当好懂。拿查询和键算内积，过一次 ReLU，再用权重把各头的贡献合起来。这样每个候选位置都有了一个数。取最大的 k 个，进下面那次正式计算。只要上面这个选择器足够轻，底下就能非常稀疏。

还有件我觉得很妙的事。在正常预训练里一直带着这套索引器，听起来就很麻烦。DSA、我记得还有 GLM 的经验是，不必从第一天就这样训。先训普通 Transformer；等到本来就要扩上下文的时候，再插进这个 lightning indexer，让模型在那个阶段学会跟它配合。这样额外付出的训练成本可以相当有限。

### 25:15–27:30　只训索引器，和连模型一起适配，有什么区别？

看 DeepSeek-V3.2。按他们当时的比较，跟 Claude 4.5 Sonnet、Gemini 3 都有一较高下的地方。我更想让你们看下面两张图：一张是预填，也就是读入用户交来的内容；另一张是解码，也就是开始往外写。跟没用稀疏注意力的上一代比，两种成本随着位置增加，都长得缓和多了。只在很小一部分上做贵的计算，道理说得通。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 大图看模型，小表才是切换方案的实验"><img src="assets/slides/cs336-04-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：左下是预填与解码的成本曲线；右上比较模型，右下列出 GLM-4.7-Flash 在不同长度的 RULER 结果。" /></figure>
<span lang="en">DeepSeek Sparse Attention · V3.2 and GLM-5</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）" aria-label="从 26:00 打开原片（新标签页，原站可能有声音）"><time>26:00</time></a></span></div></header>
<div>
<h4 id="p13-title">大图看模型，小表才是切换方案的实验</h4>
<p>右下实验用的是 GLM-4.7-Flash，不是把右上 GLM-5 的成绩直接搬下来。128K 一列，原模型 79.21，只预热索引器 71.35，完整 DSA 训练 78.86。先看冻结了谁，再说差距多大。</p>
</div>
</div>
</div>
</section>

另一个佐证是 GLM-5，我认为是当时很好的开放模型之一。他们也用了 DSA，报告里还有不错的消融。带预热、完整地去训、不用 DSA，拉到一起看。充分训练以后，跟完整注意力比，损失可以很小。连那些让循环模型挺为难的长上下文检索题，也能保住不少能力。

但回去看一页，**这不是线性时间**。索引器现在还是得把各位置两两比一遍，做那些查询与键的内积。可以把维度压低，让索引头这一路很便宜，却没有用递推把平方项消掉。后面不会再花太长时间讲 DSA，不过这儿的 top-k 要记住，一会儿谈混合专家又会遇到它。

> **回看**　26:50 的预览回到[第 12 页](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p12)，27:10 再见第 13 页，27:30 已能看到 MoE 的引入页。字幕中 GLM-5 的相对年份不作为发行日期。

### 27:30–29:58　问答：索引也是平方，究竟快在哪？训练插在哪一步？

<p id="dsa-qa" tabindex="-1"><strong>同学 · 27:30（接下来有两处不可辨）</strong>　索引器的时间复杂度，是不是 n 的平方？</p>

**Hashimoto**　是。想知道挑什么，就得都看一下。这里没有什么巧妙的状态转移，确实在实打实地算内积。

**同学追问 · 27:50（末尾缺词）**　既然都扫过一遍，下一步又要做二次的注意力，那时间到底怎么省出来的？

**Hashimoto**　差不多像个系统上的窍门。索引器可以轻很多。比如他们说的，精度低不少；还可以只给索引这条路多做一次投影，把查询和键都变窄。于是第一步虽然全看，常数却很小。第二步按刚才的说法还是在做那种二次注意力，但面对的上下文已经短了，k 可以由我们控制。这一步贵，可规模小。所以别光盯着二次还是非二次，有时常数真是非常要紧。

> **编者拆账**　“小上下文上的二次”是口头类比。按第 12 页式 (2)，**每个查询**挑自己的 k 把键，并非先裁出同一段 k 个词让它们互相读。T 个因果查询，轻量比较有 $T(T+1)/2$ 对；正式配对有 $\sum_{t=1}^T\min(t,k)$ 对，至多 $Tk$，另计选取、搬运等成本。[数一遍哪些格子花了两次钱](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=sieve)。

**现场 · 28:40**　下一问原句不可辨。

**Hashimoto**　对，或者说这属于继续预训练。考虑到算力等等，常见做法不是一上来就拿特别长的输入训练，而是先把相对短的训好，再安排扩长的阶段。既然本来就要走第二程，何不把长上下文省钱的办法也放进去？能把看上去这么吓人的、不可微的 top-k 安上去居然就能用，是挺让人意外的。不过下一部分听完，也许你们就不那么怕它了。

**追问 · 29:22（开头缺词）**　那它跟其他后训练步骤也放在一起吗？

**Hashimoto**　我熟悉的不少开放模型，通常是短上下文预训练，接着长上下文扩展，**然后**才是后训练。

**同学 · 29:40（比较对象缺词）**　这里 k 的长度是不是跟……差不多？

**Hashimoto**　对，取值会更靠近短上下文那个量级，而且会封顶。输入再长也不让它一直涨。

### 29:58–31:43　问答：去掉 softmax 会不稳吗？将来的模型会用什么？

<p id="future-qa" tabindex="-1"><strong>同学 · 29:58（中间缺词）</strong>　拿掉 softmax 会不会造成训练不稳定？</p>

**Hashimoto**　好问题。我倒不觉得。就我知道的，还没见过这成为一项很突出的、已经有记录的问题。要说起来，softmax 反而常常是出问题的地方。我猜去掉它，稳定性说不定还会好些。

> **字幕辨析 · 30:05–30:12**　中间出现“linear softmax”和不连贯的后半句，无法按字面核定具体故障。这里保留讲者判断的方向，不把它变成对所有线性模型的稳定性保证。

**同学 · 30:24–30:51（多处缺词）**　能否预测下一代注意力会怎样？可辨的问题提到了低计算成本、低延迟，也想从大方向上了解会有什么特点。

**Hashimoto**　我不知道自己能不能猜准。一个有点取巧的回答是：行得通的这些招，可能最后都装进去了。就像我们以前把成功的配方揉在一起，架构就越来越复杂。

而且还可以往上看一层。用后训练教模型自己管上下文，什么时候压缩，什么时候检索。要做的事情很可能是把这些层次接起来。单说线性时间那条路，现在不少已经收敛到像 LSTM 或线性注意力的形态，短期内我看不出非得大变的理由。

### 31:43–34:23　问答：能不能用 FP4？状态空间模型还输在哪里？

**同学**　还有个低精度的问题。注意力能用 FP4 做吗？

**Hashimoto**　索引器多少就有这种考虑。四位浮点能不能做？可以试。可一到 softmax 这种操作，精度丢失、很小的数、上溢下溢，都可能真有影响。因此低精度做筛选，随后用更高精度做完整计算，让值向量的加权和更细致，这个分工我觉得说得通。至于整套注意力都用 FP4，甚至更低，我还不知道有什么特别好的做法。

**同学 · 32:36**　跟 Transformer 比，训练更复杂的状态空间模型，坏处是什么？

**Hashimoto**　一定有代价，不然大家都换了。我的答案是表达能力。softmax 注意力能让所有位置直接相连，这个能力很强，训练起来也方便。以前跟 LSTM 比，并行训练的硬件效率是注意力很大的优势。

现在这一批状态模型为什么能追上来？刚才那种双重写法已经弄得挺清楚了：递推能换成比较稠密的矩阵乘法，硬件效率这道坎好过多了。可如果你只有一个有限的状态，所有信息都得从里面穿过去，跟把所有东西都带着比，还是会损失一些。

**追问 · 33:47–33:54**　只能辨出状态空间和上下文几个词，比较条件不明。

**Hashimoto**　得把上下文的长度跟状态的大小放在一起想。状态大到足以容纳整段上下文，当然好，可那样你又要付很高的成本。想用一个特别小的状态，把这么大一段里的所有东西都压进去，很难。也许将来能把这笔取舍消掉；至少到现在，我看到的代价主要还在这里。

> **问答画面**　这段多次切到讲台。32:20 的抽样可见第 12 页，33:20 是第 7 页。讲者仍在回答注意力问题；混合专家的正式讲述从下面开始。

## 多几套参数，为什么不必每次都多算？

### 34:23–35:27　先把混合专家当成一种更省计算的 MLP

好，现在来讲混合专家。这东西从概念上看，似乎没把游戏规则整个改掉。拿来一个 MLP，别人好像只是给你换上了一个效率更高的 MLP。那为什么值得花这么长时间？

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 把问号和已经写进报告的设计分开"><img src="assets/slides/cs336-04-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：模型发布材料、论文标题与标有 GPT4 问号的图并排，列出 Mixtral、Grok、DeepSeek、OLMoE 和 Llama 4 等。" /></figure>
<span lang="en">Mixture of experts</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2080" title="从 34:40 打开原片（新标签页，原站可能有声音）" aria-label="从 34:40 打开原片（新标签页，原站可能有声音）"><time>34:40</time></a></span></div></header>
<div>
<h4 id="p14-title">把问号和已经写进报告的设计分开</h4>
<p>这页用发布实例说明采用范围。左上角的问号也要一起读：关于闭源模型内部结构的猜测，不能跟作者明确给出的配置放在同一栏。</p>
</div>
</div>
</div>
</section>

一是看看这张图。现在大家都在做、都在发布 MoE。你要是真想弄懂语言模型，总得知道它在干什么。二是它里面用的几种基本操作很有意思。弄懂这套结构，再去看别的神经网络，马上会在许多地方认出同样的零件。原来还可以这么设计。这一点比某一个模型更值得学。

### 35:27–36:55　四个前馈层全放进去，每个词只付一个的计算

左边是熟悉的 Transformer。先做注意力，有归一化，接下来是前馈网络 FFN。相当多的大块稠密计算都在这里。现在把这块大的 FFN 切成四块小的……等等，干脆先不切小。就让四个 FFN 跟原来的**一样大**。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 先看实线去向，再找虚线上的数"><img src="assets/slides/cs336-04-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：稠密块中间是一个前馈网络；稀疏块里有四个并列的 FFN，两个词各走一支。" /></figure>
<span lang="en">What’s a MoE?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2130" title="从 35:30 打开原片（新标签页，原站可能有声音）" aria-label="从 35:30 打开原片（新标签页，原站可能有声音）"><time>35:30</time></a></span></div></header>
<div>
<h4 id="p15-title">先看实线去向，再找虚线上的数</h4>
<p>沿一个词的实线，只经过四者中的一个。虚线给出该分支的权重。四份参数都要保管，同一次选择却不用算四份结果。这里换的是前馈层，注意力和主路上的加法还在。</p>
</div>
</div>
</div>
</section>

假设我有个神奇的办法，能对每个输入说，去找这一个 FFN。于是我有了四倍的参数——更准确地说，是 FFN 这一块有了四份参数。可对这个输入，不管前向还是反向，主要的前馈工作只做一份。

读早期论文，你会发现动机很直接：相信参数多一点更好，想再添参数，但不愿意为每个输入付遍这些参数的计算。那就需要右边这类结构。先把这幅图记在脑子里。

> **编者限定**　这是固定单个专家大小、每词选一个时的专家乘加账。还要打分、分派、存下所有专家，回程还要合并。不是把整模参数乘四以后承诺整机用时不变。

### 36:55–39:51　同样的计算能学到更多，和同样时间能学到更多

到 Hugging Face 上看，过了一定规模，好像随便拿起一个就是 MoE。为什么？有一个现象反复出现：总计算给得一样，只把稀疏可用的参数加上去，模型往往就变好了。就算同时只有一小部分在工作，参数多也可能有用。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 左图往下看，右图往上看"><img src="assets/slides/cs336-04-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：左边从 1 个专家排到 256 个，测试损失下降；右图按训练步数对照不同规模的 Switch 与 T5。" /></figure>
<span lang="en">Same FLOPs, more parameters</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2290" title="从 38:10 打开原片（新标签页，原站可能有声音）" aria-label="从 38:10 打开原片（新标签页，原站可能有声音）"><time>38:10</time></a></span></div></header>
<div>
<h4 id="p16-title">左图往下看，右图往上看</h4>
<p>左边横轴是稀疏参数，纵轴是损失。右边纵轴换成负的对数困惑度，越高越好；横轴标的是步数。要把同步数说成同运算量，还得检查每步花多少计算。</p>
</div>
</div>
</div>
</section>

今天会好几次回到 Google 早年的论文。这张来自 Fedus 等人 2022 年的工作，讲的是 Switch Transformer。激活的规模不变，专家一个劲儿地加，语言建模的测试损失就一路往下。假如你只在乎前向的浮点运算，这很吸引人。右边看训练，给相近的计算预算，更多专家那几条也表现得好。

从训练、从推理这两头看，感觉像白捡的好处。再换一篇看，是不是还是这样？

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 画一条水平线，看谁先到"><img src="assets/slides/cs336-04-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：左图给出达到同一质量的训练时间差，右图从训练损失、验证损失和 HellaSwag 比较 OLMoE 与稠密模型。" /></figure>
<span lang="en">Faster to train MoEs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2330" title="从 38:50 打开原片（新标签页，原站可能有声音）" aria-label="从 38:50 打开原片（新标签页，原站可能有声音）"><time>38:50</time></a></span></div></header>
<div>
<h4 id="p17-title">画一条水平线，看谁先到</h4>
<p>左边横轴已换成时间，箭头标出那组 Switch 对照的 7 倍。右边上排按读过的词量、下排按时长比较；讲者口中的“大约两倍”指另一组比较。不要拿两幅图的倍数相乘。</p>
</div>
</div>
</div>
</section>

左边还是前面那组 Fedus 的工作。另一边是 OLMoE，这是一篇把开放 MoE 怎么训练、实验怎么比较都摊出来的论文。不管看训练损失、验证损失，还是下游测试，同样训练一段时间，MoE 这边往往走得更远。粗略地说，在这组对照里可以有两倍左右的差距。这就是稀疏的吸引力。

> **字幕辨析 · 38:27**　机构名写作“AIQ”，不据此确认机构。图上两轴和不同实验的速度定义比这个拼写更能帮助读图。

再看已经发出来的模型。如果你在意的是推理要做多少次乘加，就先看激活参数。DeepSeek-V2 和更早的 DeepSeekMoE 出来时，跟那一批稠密模型摆在一起，激活得少得多，表现却可以一样好，甚至更好。算训练和服务整笔账的人也就有理由认真看它了。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 向左找少激活，向上找高分"><img src="assets/slides/cs336-04-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：散点图横轴为激活参数的十亿数，纵轴为 MMLU，红星标示 DeepSeek-V2。" /></figure>
<span lang="en">Competitive vs. dense equivalents</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2380" title="从 39:40 打开原片（新标签页，原站可能有声音）" aria-label="从 39:40 打开原片（新标签页，原站可能有声音）"><time>39:40</time></a></span></div></header>
<div>
<h4 id="p18-title">向左找少激活，向上找高分</h4>
<p>一颗点靠左上，说明在这项评测里用较少激活参数拿到了较高分。横轴既不是总参数，也不是部署延迟。数据、训练步数等没有在这张图里配平。</p>
</div>
</div>
</div>
</section>

### 39:51–40:42　专家天然就是一块一块的，可以分到不同设备上

还有最后一个理由。再过几讲讲并行化，这在语言模型里非常要紧。模型大到一台设备塞不下，训练也好，推理也好，都希望多几种把它拆开的方式。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 追着一次输入看它在哪儿换设备"><img src="assets/slides/cs336-04-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：三列模型层之间，路由器与不同设备上的专家由横向连线相接。" /></figure>
<span lang="en">Parallelizable to many devices</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2390" title="从 39:50 打开原片（新标签页，原站可能有声音）" aria-label="从 39:50 打开原片（新标签页，原站可能有声音）"><time>39:50</time></a></span></div></header>
<div>
<h4 id="p19-title">追着一次输入看它在哪儿换设备</h4>
<p>本地拿到一个词元的表示，不表示本地恰好有它要用的专家。要把这排数送到持有权重的地方，计算完再汇回。多了分工，也多了两次传输。</p>
</div>
</div>
</div>
</section>

前馈层里的专家就是现成的一块一块。把各块放在不同设备上，路由的时候再把激活送过去。这叫专家并行。系统层面又多了一处可以优化的地方，服务模型时尤其有用。

### 40:42–41:55　从 Llama、GPT-OSS 看到较小的 Qwen MoE

西方发布的比较大的开放模型里，Llama 4、OpenAI 的 GPT-OSS 都是很好的例子。最近这一边发布的势头在我看来慢下来了，不过这两个各自都是很强的模型。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 一边写规格，一边列任务表现"><img src="assets/slides/cs336-04-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：左侧比较模型的激活和总参数等规格，右侧深色柱图比较任务表现。" /></figure>
<span lang="en">Some MoE results · Llama and GPT-OSS</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2450" title="从 40:50 打开原片（新标签页，原站可能有声音）" aria-label="从 40:50 打开原片（新标签页，原站可能有声音）"><time>40:50</time></a></span></div></header>
<div>
<h4 id="p20-title">一边写规格，一边列任务表现</h4>
<p>参数表先看列名，别把一整套参数当成每次都调用的数量。再看右边的测试项目，它回答的是在特定题上做得如何，本身没有测每词延迟。</p>
</div>
</div>
</div>
</section>

但很多 MoE 的研究和训练其实在中国。Qwen、DeepSeek，还有 MiniCPM 等，很早就开始把这些东西做出来让大家用，到现在还有很多好工作。比如早期 Qwen1.5-MoE，激活才约 27 亿个参数，已经能在不少比较里超过当时一些七十亿参数的稠密模型。我觉得这些很早的结果让开放社区相信，这条路值得走。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 看清 2.7B 写在哪一栏"><img src="assets/slides/cs336-04-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：两张表左边列任务，右边把总参数和激活参数分列，末行为 Qwen1.5-MoE-A2.7B。" /></figure>
<span lang="en">Earlier results · Qwen</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2480" title="从 41:20 打开原片（新标签页，原站可能有声音）" aria-label="从 41:20 打开原片（新标签页，原站可能有声音）"><time>41:20</time></a></span></div></header>
<div>
<h4 id="p21-title">看清 2.7B 写在哪一栏</h4>
<p>先在右表定位总计 14.3B、激活 2.7B，再横读左表的任务分数。比如 GSM8K 与 MMLU 并不是同一个名次；不能读成“每一项都赢过每个 7B”。</p>
</div>
</div>
</div>
</section>

### 41:55–44:31　问答：专家会堵住网络吗？训练时也只选几个吗？

说到 DeepSeek……有问题吗？请。

<p id="parallel-qa" tabindex="-1"><strong>同学 · 41:57</strong>　专家这样并行，互相通信会不会形成瓶颈？</p>

**Hashimoto**　会。把激活寄到别处是要花钱的。今天不展开通信原理，但等会儿给你们看一个少传一些的办法。你换来了更多设备合起来的算力，单台上的存储压力也能减轻，代价就是通信。最后值不值，非常依赖机器是怎么连的。

**同学 · 42:34**　那训练的时候……〔后半句不可辨〕

**Hashimoto**　这点很关键。**训练时也是稀疏的。** 先把后面几页的悬念说破一点：训练时若把所有专家都打开，事情倒容易。我能逐个看，谁对这个输入做得好，就知道该怎么选了。难就难在只开一个或 k 个，没开那几位干得怎么样，你根本看不见。即便如此，还得学会把词送对地方。这听起来很像强化学习、多臂老虎机，但我们不打算拿那套方法来解，靠的是一些经验办法和深度学习的魔力。

**同学 · 43:21**　换专家的粒度是什么？

**Hashimoto**　你问的是多大一份输入做一次选择？一个 token。……好，这正是你问的。每个词元都要选。还有，别把路由器想得太聪明。通常就是输入乘一张矩阵，不是先鉴定“这是医学问题”。倒可能是“这个词元看着像日文，送七号专家吧”。

**同学 · 43:53**　无论训练还是推理，这样并行下去有上限吗？

**Hashimoto**　有。越往更多设备上拆，通信成本会涨得很厉害。要是相关作业设计得顺利，你们就得考虑这件事：怎样的网络连接能让某种切分有意义？或者反过来，给定一种连接，应该怎样切模型？

> **画面**　42:00、42:10 的抽样能见到讲台。下面 44:30 的抽样才接上 DeepSeek 消融表。这里关于作业的说法是讲者当堂的设想，不替代正式要求。

### 44:31–47:24　为什么值得读早期报告？为什么研究原型仍常用稠密模型？

现在大家知道 DeepSeek，可能是因为 R1。但我原来设计这节课，第一稿差不多就是带大家读一篇 DeepSeek 论文。我喜欢的是，他们很早就开始把架构当成一个可以做扎实实验的问题。换成稠密层呢？哈希分派呢？Switch 路由呢？看早期 DeepSeekMoE 的报告，能学到很多这种设计上的取舍。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 把算力一行和损失一行对起来"><img src="assets/slides/cs336-04-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：表格三列分别为 Dense、Hash Layer、Switch，先给参数、运算与训练词数，再给损失和任务结果。" /></figure>
<span lang="en">Earlier results · DeepSeek</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2670" title="从 44:30 打开原片（新标签页，原站可能有声音）" aria-label="从 44:30 打开原片（新标签页，原站可能有声音）"><time>44:30</time></a></span></div></header>
<div>
<h4 id="p22-title">把算力一行和损失一行对起来</h4>
<p>三列都写每 2K 词元约 2.9T FLOPs、训练 100B 词元；总参数却不同。Pile 损失从 2.060 到 1.932 再到 1.881。固定映射也可能有收益，它给可学习路由提供了一个有用的比较对象。</p>
</div>
</div>
</div>
</section>

进展没有停在这儿。往后到 DeepSeek-V3、V3.2、GLM 这些模型，MoE 做得都很强。至少接下来这几年，我猜大模型还会主要沿这个方向走。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 分清每组柱子在考什么"><img src="assets/slides/cs336-04-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：蓝色斜纹为 DeepSeek-V3，对照组跨越知识、问答、数学、编程等测试。" /></figure>
<span lang="en">DeepSeek-V3 results</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2720" title="从 45:20 打开原片（新标签页，原站可能有声音）" aria-label="从 45:20 打开原片（新标签页，原站可能有声音）"><time>45:20</time></a></span></div></header>
<div>
<h4 id="p23-title">分清每组柱子在考什么</h4>
<p>看同一组内的差距。MATH 500、AIME 2024、Codeforces 和 SWE-bench Verified 等所量的本领不一样。前一页比较的是路由方案，这一页换成不同完整模型，不能倒过来替某一项设计做消融。</p>
</div>
</div>
</div>
</section>

那为什么没早一点流行起来？有些论文 2022 年就有了，Google 当时很用力在推。可好像一直等到 2024 年以后才真热起来。你们自己做各种语言模型研究，很可能手里跑的仍是稠密模型。既然能省计算，为什么？

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 上面讲装不装得下，下面讲训不训得完"><img src="assets/slides/cs336-04-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：上框讨论多设备条件，下面一组训练曲线中有一路突然失稳。" /></figure>
<span lang="en">Why haven’t MoEs been more popular?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2750" title="从 45:50 打开原片（新标签页，原站可能有声音）" aria-label="从 45:50 打开原片（新标签页，原站可能有声音）"><time>45:50</time></a></span></div></header>
<div>
<h4 id="p24-title">上面讲装不装得下，下面讲训不训得完</h4>
<p>总参数大，得先有地方存；即使装下，路由偏斜也会让一些设备空等。下方的尖峰是另一道门槛：原本一路在学习的模型可能突然失去可用的训练轨迹。</p>
</div>
</div>
</div>
</section>

因为很麻烦。基础设施复杂，刚才问的并行问题真不是把专家往各处一放就能高效利用。参数那么多，一张卡上塞不下；开训以后还可能一下炸掉。现在有一些挺管用的经验规则，可这东西并不容易伺候。

只用一页提一个旁支。有些人也拿注意力块做混合专家。见过几篇，但比换前馈层少得多，照我看到的经验也不那么容易调通。今天只讲左边这条主线。大部分大模型并没有把注意力头分片——我换个说法，是没有把它们**拆成供路由选择的专家**。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 辨认到底是哪一块在接受选择"><img src="assets/slides/cs336-04-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：左图只把前馈层换成专家，右图在注意力头附近也画了路由器，列出 ModuleFormer 和 JetMoE。" /></figure>
<span lang="en">MoE in a Transformer block</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2830" title="从 47:10 打开原片（新标签页，原站可能有声音）" aria-label="从 47:10 打开原片（新标签页，原站可能有声音）"><time>47:10</time></a></span></div></header>
<div>
<h4 id="p25-title">辨认到底是哪一块在接受选择</h4>
<p>先找两个 Router 出现的位置。把同一次计算切开交给几块设备，和根据输入只运行几条分支，不是同一件事。后者才是这一页讨论的选择。</p>
</div>
</div>
</div>
</section>

## 每个词去哪里，由谁来选？

### 47:24–48:16　把一个 MoE 拆成三个可以分别改的问题

刚才大致看了业内在做什么。现在如果换你来设计，能改什么？第一，路由函数。总得有人把这个 token 送到某个专家，具体怎么决定？第二，专家的尺寸。同一笔预算，可以养少数几个大的，也可以养许多个小的。最后是训练。想明白这个结构以后，你很快会发现，要训出一个会把东西往不同地方送的网络，还真不简单。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 先把三个旋钮拆开"><img src="assets/slides/cs336-04-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：三行依次写着路由函数、专家大小和训练目标。" /></figure>
<span lang="en">MoE · What varies?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2860" title="从 47:40 打开原片（新标签页，原站可能有声音）" aria-label="从 47:40 打开原片（新标签页，原站可能有声音）"><time>47:40</time></a></span></div></header>
<div>
<h4 id="p26-title">先把三个旋钮拆开</h4>
<p>即使都叫 top-k，选择者、每个被选分支的大小、训练时另加的约束也可能都不一样。做对照时，至少先说清其他两项有没有动。</p>
</div>
</div>
</div>
</section>

### 48:16–49:50　每列选、每行选，还是整张表一起解？

不管用哪种办法，都不想让所有专家全开。总得挑一个子集。可以让每个词挑自己最喜欢的专家，也可以反过来，让每个专家从眼前这一批词里挑最喜欢的那些。还可以有个复杂的路由器，看着整批说：这个去那儿，另一个去这儿，让总体的分配最好。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 横轴是词，纵轴是专家"><img src="assets/slides/cs336-04-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：三张相同的打分表分别框住一列、一行和全表。" /></figure>
<span lang="en">Routing function · Overview</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2930" title="从 48:50 打开原片（新标签页，原站可能有声音）" aria-label="从 48:50 打开原片（新标签页，原站可能有声音）"><time>48:50</time></a></span></div></header>
<div>
<h4 id="p27-title">横轴是词，纵轴是专家</h4>
<p>这张图把一个词画成一列。竖着给每个词取 k 个，专家收到的数目可能很不一样；横着给每个专家取 k 个，有的词可能入选好几次，有的没入选。整表匹配还要先写清容量等约束。</p>
</div>
</div>
</div>
</section>

实际最常见的是第一种，token choice top-k。每个词自己选 k 个专家。这里 OLMoE 刚好拿词选专家和专家选词做了对照。看验证损失，词选专家更低；换下游测试，也有较高的分数。另一种不是训不起来，也有成功例子。只是多数人更容易把词选专家这套弄好。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 先认 TC 与 EC，再看四个纵轴"><img src="assets/slides/cs336-04-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：对照曲线从左到右是训练、验证、HellaSwag 及 MMLU 的变化。" /></figure>
<span lang="en">Routing type · TC versus EC</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=2960" title="从 49:20 打开原片（新标签页，原站可能有声音）" aria-label="从 49:20 打开原片（新标签页，原站可能有声音）"><time>49:20</time></a></span></div></header>
<div>
<h4 id="p28-title">先认 TC 与 EC，再看四个纵轴</h4>
<p>TC 是词选专家，EC 是专家选词。前两图希望损失低，后两图希望成绩高。右端曲线有波动，不能拿一段曲线就宣布另一种办法不可能工作。</p>
</div>
</div>
</div>
</section>

我印象中 Llama 4 好像有个版本试过专家选词。不过我得为自己补一句，那也许是没发布的版本。拿它当证据不太有说服力。

### 49:50–51:05　学一排方向，还是干脆按编号分派？

最常用的路由器有多小呢？给每个专家一根向量，输入来了，逐个算内积，分数最高的那些就入选。很小的一次线性投影。早年 Google 的 Switch Transformer、GShard 这么做；后来 Grok、Mixtral、DBRX、DeepSeek 等也能看到这个思路。挑几个，各家不一样，起点常常就是内积。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 两条路径都能省去未选专家的计算"><img src="assets/slides/cs336-04-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：上图有学习出来的路由分数，右边列出不同 k；下图按哈希固定分派。" /></figure>
<span lang="en">Top-k and hashing</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></span></div></header>
<div>
<h4 id="p29-title">两条路径都能省去未选专家的计算</h4>
<p>上图 Switch 每词挑一个，GShard 举的是两个。下图即使没有学出来的排序，也不会把全部专家跑一遍。右侧 DeepSeek 没有标代际，不能把旁边的数当成后面 V3 表里的配置。</p>
</div>
</div>
</div>
</section>

有件事我一直觉得有点神奇。很多论文里根本不用学怎么送，把输入拿去做个哈希，分到不同前馈层，居然也能得到好处。没有学出来的 top-k 那么多，但确实有。所以论文里常拿它当基线，实际部署倒不常这样做。

### 51:05–52:57　只见到自己选过的结果，为什么不用强化学习？

你完全可以还用那个内积路由器，但把它看成一项策略，用强化学习来学。如果你习惯从经典学习理论出发，这个想法应该特别自然：我从一堆选项里选一个，或者从 n 个里挑 k 个，而且只能看到选中的结果。这不就是个老虎机问题吗？

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 学一个决策规则，或解一次分配问题"><img src="assets/slides/cs336-04-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：上图通过策略选择分支，下图把词和专家的分数交给线性指派。" /></figure>
<span lang="en">Policy learning and matching</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3110" title="从 51:50 打开原片（新标签页，原站可能有声音）" aria-label="从 51:50 打开原片（新标签页，原站可能有声音）"><time>51:50</time></a></span></div></header>
<div>
<h4 id="p30-title">学一个决策规则，或解一次分配问题</h4>
<p>上面问怎样根据收到的回报改变下次选择。下面先给当前整批配对打分，在指定约束下找总分好的分派。求解器至多能优化给它的评分，不知道未运行专家的真实任务损失。</p>
</div>
</div>
</div>
</section>

所以早期确实有人这样试过，比如 2013 年 Bengio 的工作。现在并不常用。强化学习算法本身有开销，还引进不少随机性。反过来，人们摸索出一套把简单 top-k 训得挺好的经验办法，就不大愿意再加这些复杂度了。

还有个我个人很喜欢的想法，特别讲道理。每一个词送到每一个专家的好处都给一个分数，然后解一个线性指派问题，把全局最优的搭配精确求出来。有些场合有效，但我没见过在大规模上这样做的。我猜相对另外几种，求起来实在太贵。

### 52:57–54:21　跟着公式走一次：打分、选中、加权、加回去

还是回到大家比较认同的 top-k 路由。刚才认真看 DSA 的同学会发现特别眼熟。要是看过 H-Net 一类论文，也可能认出这套动作。以后还会在很多地方碰见它。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 一个分数怎么接到一个前馈网络上？"><img src="assets/slides/cs336-04-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：从底部的输入与专家向量内积，往上到门的分段式，最后是加权和与残差。" /></figure>
<span lang="en">Top-k routing in detail</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3190" title="从 53:10 打开原片（新标签页，原站可能有声音）" aria-label="从 53:10 打开原片（新标签页，原站可能有声音）"><time>53:10</time></a></span></div></header>
<div>
<h4 id="p31-title">一个分数怎么接到一个前馈网络上？</h4>
<p>从下往上，先在专家之间做 softmax；进前 k 的门保留该分数，其余为零。最上面每个门乘的是对应 FFN 的输出，最右端还要加输入。这里只展开入选项就能算总和。</p>
<p>编者校读：右注另列先截断再归一化的模型。两种次序保留的份额未必一样，尤其 k＝1。V3 的具体算法还要区分 sigmoid 与归一化，见第 56 页。</p>
</div>
</div>
</div>
</section>

拿到输入，过一个很小的线性层。给每个专家的权重向量跟当前输入 u 算个内积，再用 softmax 在专家间算一组分 s。把前 k 个留下来，这就得到了控制各个专家的门。

回到上面那一行。这边是输入，最右是残差；中间是各个 FFN，前面的系数就是门。你大概已经能想象 top-k 路由是这样一条式子了。也许真正没料到的是门怎么学：只用每个专家的一根权重向量跟输入做内积就够了，没另请一个复杂网络来判断。

### 54:21–55:43　既然总有些工作相同，干吗让每个专家都学一遍？

就这么简单的结构，DeepSeek 等团队又做了些改变。普通 top-k 有 k 个……抱歉，在这张图里候选是 n 个，再从里面选。现在想想，也许有部分加工是所有词都需要的。我不想每次连这部分都换来换去。那就让一些专家一直工作，另一些看输入再决定。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 把同一笔加工预算重新切分"><img src="assets/slides/cs336-04-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：从左到右，原来选两个大块，拆开后选四个小块，再固定其中一个为绿色共享分支。" /></figure>
<span lang="en">Fine-grained and shared experts</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a></span></div></header>
<div>
<h4 id="p32-title">把同一笔加工预算重新切分</h4>
<p>中图在 2N 个小块里选四个。右图有一个绕开路由器，另从 2N−1 个里挑三个。数一数，三种方案的激活宽度可以一样；最后一种不是在四个之外又白加一个。</p>
</div>
</div>
</div>
</section>

DeepSeekMoE 的办法是先把专家切得更细，再把其中一部分设成共享。它们不经过路由器，每次都处理输入，结果也要汇回去。为什么这么做？不同专家里可能反复出现一大批为通用处理服务的权重。把这份活儿交给共享专家，其他专家就更有余地学各自不同的东西了。

### 55:43–57:01　两组实验，在哪一点上没达成共识？

刚说我喜欢 DeepSeek 做的那些消融，这里就有一张。起点是不设共享专家，十六个大专家里选两个，有点像早期 GShard 的设计。先拿出一块改成共享，再把专家切得越来越细。两处改动看起来都能带来进步。尤其 TriviaQA、NaturalQuestions，蓝色到黄色这一段差距就很大。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 先比蓝黄，再比黄绿橙"><img src="assets/slides/cs336-04-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：六组任务柱图，蓝为无共享的十六选二，黄色固定一块，绿色和橙色继续细分。" /></figure>
<span lang="en">DeepSeekMoE ablations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）" aria-label="从 56:00 打开原片（新标签页，原站可能有声音）"><time>56:00</time></a></span></div></header>
<div>
<h4 id="p33-title">先比蓝黄，再比黄绿橙</h4>
<p>蓝换黄：由十六选二改成一个共享加十五选一。黄、绿、橙分别是一个共享加十五选一、三十一选三、六十三选七。各任务用各自的最好结果归一化，柱高 1 不等于准确率 100%。</p>
</div>
</div>
</div>
</section>

再看看 OLMoE。它也是我很喜欢的一组控制得挺仔细的研究。共享有没有用？他们看下来，好处不大。专家多些、每个细些呢？这个方向倒也得到了支持。所以两组在共享这一点上有些分歧。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 别把上排和下排当成同一次干预"><img src="assets/slides/cs336-04-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：上排 32 个路由专家对照 31 个路由加 1 个共享；下排比较不同专家数。" /></figure>
<span lang="en">OLMoE ablations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3410" title="从 56:50 打开原片（新标签页，原站可能有声音）" aria-label="从 56:50 打开原片（新标签页，原站可能有声音）"><time>56:50</time></a></span></div></header>
<div>
<h4 id="p34-title">别把上排和下排当成同一次干预</h4>
<p>上排曲线相近，只能说在这个设置中没看出明显共享收益。下排才是在变粒度。读差距时还得把损失和任务得分的好坏方向倒过来。</p>
</div>
</div>
</div>
</section>

### 57:01–58:27　候选、选中、共享，这三列不要加错

看这张汇总，开头三个又是 Google 的工作。我老在表扬他们试了不少有意思的东西。往下是西方早一些的 Mixtral、DBRX、Grok。到 DeepSeek v1，细粒度和共享两样放到一起，后来许多人都沿用了。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 实际调用几块，不能只抄 Active 那一列"><img src="assets/slides/cs336-04-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：表头依次为模型、候选路由专家、激活路由专家、共享专家和相对粒度；V3 一行是 256、8、1、1/14。" /></figure>
<span lang="en">Expert routing setups</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3470" title="从 57:50 打开原片（新标签页，原站可能有声音）" aria-label="从 57:50 打开原片（新标签页，原站可能有声音）"><time>57:50</time></a></span></div></header>
<div>
<h4 id="p35-title">实际调用几块，不能只抄 Active 那一列</h4>
<p>在 V3 的一个专家层里，常开的 1 个在路由选择之外，加起来是 8＋1。不要拿 256 直接乘一整个稠密 FFN，也不能把 1/14 当作被选概率。第 56 页的候选数跟这里冲突，后面会核对。</p>
</div>
</div>
</div>
</section>

跟稠密模型里大家借鉴 Llama 的情形有些像。我觉得 DeepSeekMoE、DeepSeek-V3 在 MoE 这边起了类似作用。看 Qwen 3.5、GLM 等后来的模型，还会反复看到细粒度专家和共享专家。这套设计确实经受过许多次实际训练。有什么问题吗？

**同学 · 58:01**　如果有一个或几个共享专家，该怎么并行？

**Hashimoto**　共享这部分得让每份激活都通过，享受不到只选几个分支那种节省。可以把共享专家复制到需要它的地方，这样又用掉一些原本省下的存储，换取少通信。

> **回看**　52:10 的抽样短暂回到[第 29 页的路由对照](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p29)，52:20 又是第 30 页。到 58:00 抽样已见下一节的训练问题，讲述仍有这次共享分支的问答。

## 只见到入选的专家，路由器怎么学？

### 58:27–60:00　一个问题是不可微，另一个问题是缺少对照

路由器可以怎样设计，大致讲完了。现在来训练它。刚开始学 MoE 的时候，我想，这东西哪有可能训得好，能勉强训起来就不错了。可有一串很有深度学习特色的小办法，放在一起居然相当可靠。

早先有同学问，训练时能不能让全部专家都算一下？不想。我们有很多很多专家，全算，就要付全额计算费，训练时也得保持稀疏。可真只挑几个，问题就一起来了。第一，挑哪几个是个离散决定。第二，没挑的那些专家，要是当初送给它们，结果会怎样？我们连比较用的结果都没有。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 把“选了谁”和“选得好不好”分开"><img src="assets/slides/cs336-04-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：上面并列训练要稀疏和离散选择不可微的困难，下方列出强化学习、随机扰动和启发式均衡。" /></figure>
<span lang="en">How do we train MoEs?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3540" title="从 59:00 打开原片（新标签页，原站可能有声音）" aria-label="从 59:00 打开原片（新标签页，原站可能有声音）"><time>59:00</time></a></span></div></header>
<div>
<h4 id="p36-title">把“选了谁”和“选得好不好”分开</h4>
<p>没被选的专家没有这次任务的试做结果；已经执行的专家仍算出了输出，也可以乘连续变化的权重。选择名单这一环不光滑，不等于每一条梯度都断了。</p>
</div>
</div>
</div>
</section>

怎么办？一，用强化学习去优化门的策略，前面提过，不是主流。二，给决策加随机扰动，像做老虎机问题时在探索和利用之间找平衡。三，想一些乍看奇怪的规则，专门管各路到底收到多少词。猜猜最后用哪种？我已经暗示好几次了。第三种。还是先花一点时间看另外两种。

### 60:00–60:33　强化学习能用，不代表值得为它付代价

比如这里 Clark 等人的实验，就是问能不能用强化学习把路由器学出来。能。看看绿色那组，用 REINFORCE 的基线表现并不差。但梯度估计的方差和做法的复杂度要算进去。连这篇工作里同时比较的其他做法，都有明显好过这项基线的。既然没赢得那么干脆，就很难成为大家默认用的办法。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 同一专家数下，先横向比方法"><img src="assets/slides/cs336-04-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：多幅小图横轴为专家数量，纵轴为验证损失；右侧把不同路由方法叠在一起。" /></figure>
<span lang="en">RL for MoEs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3630" title="从 60:30 打开原片（新标签页，原站可能有声音）" aria-label="从 60:30 打开原片（新标签页，原站可能有声音）"><time>60:30</time></a></span></div></header>
<div>
<h4 id="p37-title">同一专家数下，先横向比方法</h4>
<p>先固定横坐标，再在同一规模的一组线上找低点。某种办法增加专家后损失也能降，并不等于用它学路由比其他办法更好。讲义将这组比较标作 Clark 等；这里按图说明，不从课堂简称补版本。</p>
</div>
</div>
</div>
</section>

### 60:33–62:25　两位专家几乎打平，要不要让另一位也试试？

再往经验办法这边挪一步，就有随机近似。Shazeer 等早期的工作里，训练时不是每次都按同一个确定的排名做决定。先看 H：原来输入和路由参数做内积，得到一排分。现在再加一份噪声，噪声有多大也跟输入有关。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 噪声在截断名单以前加入"><img src="assets/slides/cs336-04-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：框里 H 有内积和高斯噪声两部分，KeepTopK 把其他位置设成负无穷，外面再做 softmax。" /></figure>
<span lang="en">Noisy top-k</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3700" title="从 61:40 打开原片（新标签页，原站可能有声音）" aria-label="从 61:40 打开原片（新标签页，原站可能有声音）"><time>61:40</time></a></span></div></header>
<div>
<h4 id="p38-title">噪声在截断名单以前加入</h4>
<p>先看中间的加号。标准正态噪声乘一个由输入算出的正尺度，可能改变临界处的名次。再砍掉前 k 之外的位置，最后才把剩余分数变成份额。这与第 31 页先分完再挑不同。</p>
<p>字幕中的 Shazier 按讲义署名读作 Shazeer。训练中的随机选择仍然会生成一份离散名单，不是把全部专家都打开。</p>
</div>
</div>
</div>
</section>

现在保留前 k，再用 softmax 给它们权重。这是干什么呢？如果有两个专家几乎并列，就有时候选中这一个，有时候选中另一个。反传时，希望这次确实帮了忙的那个能得到更大的权重。扰动就这样打破接近平手的局面，给了我们一点探索的机会。

长远看，希望有用的专家越来越被重视。随机变化也许能让专家对输入变化不那么脆弱。还有个细节，门不是只交出一张“选了谁”的名单，入选的 k 个里还有相对轻重，靠这一步才有机会学它们谁更有用。

### 62:25–63:13　哪些噪声后来又被拿掉了？

Fedus 等人在 2022 年用了个很相近的办法。这里讲的是乘上一点均匀随机扰动，也是为了练得更稳健。曾经挺管用。不过 Google 后来的路由工作又把它拿掉了。它是不是一定需要？真不清楚。后来也有消融让人觉得，不用这些随机与稳健性技巧，反而可能得到更好的稳定性和最终质量。至少不能说非得靠这种探索才训得动。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 先看扰动加在哪里，再看稳定了几次"><img src="assets/slides/cs336-04-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：上方伪代码在 softmax 前改路由分数并转换精度；下方表格分开列稳定轮次和质量。" /></figure>
<span lang="en">Jitter and ablation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3770" title="从 62:50 打开原片（新标签页，原站可能有声音）" aria-label="从 62:50 打开原片（新标签页，原站可能有声音）"><time>62:50</time></a></span></div></header>
<div>
<h4 id="p39-title">先看扰动加在哪里，再看稳定了几次</h4>
<p>这张表基线稳定 4/6，输入抖动和 dropout 各 3/3；基线的平均质量一栏反而更高。试验次数少，不能由这张表推出“拿掉噪声必然更稳”。</p>
<p>编者校读：讲述和页下注说乘性扰动，截图却是给 logits 用 +=。Switch 附录 C 写输入乘性扰动，图 15 伪代码也写分数相加。作用位置和运算都不同，详见课程资料的路由小节。</p>
</div>
</div>
</div>
</section>

## 最受欢迎的专家，会不会把其他专家饿死？

### 63:13–64:14　今天被选中的，明天更容易被选中

这就到真正经常用的那批经验办法了，很多都和负载均衡有关。假设我把探索和利用的问题全放一边，只做普通梯度下降，可能发生什么？

先选出前 k 个。在这一小批里，表现好的专家得到很强的信号。反传好像在说，这个专家不错，多给点权重，把相应的参数往这个方向挪一挪。权重大了，下次更容易进名单，进得多，就有更多机会得到训练。最后，强的可能把活儿全抢走了。

这就是专家坍缩，也可以从另一头叫专家饥饿。它不是纸面上想象出来的小问题。想靠简单的训练方法把 MoE 做出来，最需要解决的就是这件事。

### 64:14–66:00　为什么拿实际分派比例乘平均概率？

办法是在语言建模的损失之外再加一项，让词别太集中地涌向某几个专家。看 Switch Transformer 这张。专家从 1 排到 N，手里还有一批词。要让上面这两个向量的内积小一些。它们到底是什么？

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 同一批词，数两次"><img src="assets/slides/cs336-04-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：式 (4) 把 f 与 P 逐项相乘再求和；式 (5) 数每行赢家，式 (6) 累加整列概率。" /></figure>
<span lang="en">Switch · Load balancing loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3810" title="从 63:30 打开原片（新标签页，原站可能有声音）" aria-label="从 63:30 打开原片（新标签页，原站可能有声音）"><time>63:30</time></a></span></div></header>
<div>
<h4 id="p40-title">同一批词，数两次</h4>
<p>给每个词圈一个赢家，每列圈数除以词数就是 f。先不管圈，直接把每列的概率求平均，就是 P。前者是实际选择统计，后者保留着每次选择有多接近，反向传播走的是后者。</p>
</div>
</div>
</div>
</section>

f 是实际派给这个专家的词占多大比例。P 是它的软版本，不是只管最后有没有派到这里，而是路由器一共给这个专家分了多少概率质量。现在把两项乘起来，再把各位专家加在一起。说实话，我不会从第一性原理一路推导出这么一项。

我觉得最容易理解它的办法是求导。挑一个专家，对它拿到的平均概率 P 求导，剩下来什么？就是分给它的词所占的比例，再乘上共同的系数。于是，来的人越多，压低这部分概率的那股力就越大。这是我理解这个惩罚的方式。刚看到式 (4) 可能觉得莫名其妙，想一下它怎样改变更新方向，目的就清楚了。

> **符号校读 · 65:12–65:42**　讲者口头用“更负的梯度”描述向下压。按图中要最小化的正损失，固定硬分派以后，对平均概率 $P_i$ 的偏导是 **正的** $\alpha N f_i$，对单个词概率要再除以词数。做梯度下降才取负号；若求到 softmax 之前的分数，还得考虑所有专家之间的牵连。[看一批四个词的实际导数](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=balance)。

### 66:00–67:12　让每个专家都有事做，也让每台机器都有事做

有了这些零件，已经能把 DeepSeek 早期两代的 MoE 大致拼出来。照常算任务损失，沿着真正跑过的专家反传，先不另解离散选择和探索那两个难题。再加上刚才那个按专家做均衡的想法，把所占的比例跟分到的概率相乘。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 给同一张分派表换一个分组方法"><img src="assets/slides/cs336-04-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：上框按专家写损失，下框先把同一设备上的专家合成一组，再写设备级目标。" /></figure>
<span lang="en">DeepSeek v1–2 · Experts and devices</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a></span></div></header>
<div>
<h4 id="p41-title">给同一张分派表换一个分组方法</h4>
<p>看清上框还有选中数与专家数的缩放，不是把 top-1 的分母照搬过来。下面数的是整台设备的忙闲；一台机器上的某位很忙、另一位很闲，可以有完全相同的设备总负载。</p>
</div>
</div>
</div>
</section>

DeepSeek 做系统的人很在意硬件。比如我这台机器上放四个专家，那台也有四个，希望两台都能忙起来，别一台提前干完等另一台。所以除了按专家，再按设备加一项。作用很像，只不过现在先把属于同一台的分派汇在一起，改用设备的份额来算。这样做是为了利用率。

### 67:12–67:53　“不用辅助损失”到底省掉了哪一项？

到了 V3，他们给每个专家配了一个偏置，用在线调整的办法让专家之间均衡，就能省掉前面一些辅助损失。不过到最后，为了不发生特别极端的失衡，又得把一部分辅助约束放回来。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 看清不等式和返回值里有没有偏置"><img src="assets/slides/cs336-04-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：上框用带偏置的分数判断入选，返回原始分数；下框标明还有序列级辅助损失。" /></figure>
<span lang="en">DeepSeek-V3 · Bias for selection</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4040" title="从 67:20 打开原片（新标签页，原站可能有声音）" aria-label="从 67:20 打开原片（新标签页，原站可能有声音）"><time>67:20</time></a></span></div></header>
<div>
<h4 id="p42-title">看清不等式和返回值里有没有偏置</h4>
<p>读上面的分段式，条件里有 b，左边真正留下的数没有 b。下面换成单条序列的统计，防止一整条序列过分拥挤。说某一种均衡办法不用额外损失，不是说整个目标函数只有语言建模一项。</p>
</div>
</div>
</div>
</section>

就当一个旁注吧。V3 和其他一些工作已经想办法去掉几项看着不怎么漂亮的辅助目标。能不能一项都不靠？按我当时看到的实际做法，还没这么简单。

> **编者区分**　V3 正式配置和为了比较而运行的消融不是同一个实验。技术报告单独比较过完全移除均衡辅助损失的版本；正式训练另留很小的逐序列项。[对照偏置、入选名单和最终权重](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=bias)。

### 67:53–70:21　干脆什么均衡都不做，图上会少掉什么？

你也许会说，这么多经验小招，能不能把负载损失整个删掉？看看后果。这里上下两组都出自 OLMoE。在上面那排，粉色那条用了均衡，走势很正常。拿掉以后，损失高了不少，训练损失也不好看。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 先看损失，再看每种颜色收到几个词"><img src="assets/slides/cs336-04-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：上排列出训练、均衡和验证指标；下排左边无均衡时黄、粉两色占据大部分，右边多条曲线接近。" /></figure>
<span lang="en">Removing the balancing loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）" aria-label="从 69:00 打开原片（新标签页，原站可能有声音）"><time>69:00</time></a></span></div></header>
<div>
<h4 id="p43-title">先看损失，再看每种颜色收到几个词</h4>
<p>在下排固定一个训练时刻竖着读。左边两条高线接走了几乎整批，其他几条贴近零；右边多位专家都分到了工作。曲线颜色只在各自的图例中解释，别把上排的“有均衡”当成下排的某个专家。</p>
</div>
</div>
</div>
</section>

更能说明问题的是下面：各个专家在干什么？没有均衡时，几乎所有词都去了两个地方，黄色这位和偏粉的那位。加上这项看着挺随意的规则，大家倒都收到了词，用得相当均匀。没加的时候，那一大堆参数等于白放在那里，训练的大部分时间什么活也没干。

回头想这套办法，我还是觉得有点不可思议。明明里面有个不可微的 top-k，整个结构也不简单，添个均衡项，剩下的就顺着已经走通的路反传，模型居然能训得这么好。我猜很大一部分原因是两股力量在拉扯：好用，就有人愿意多用它；用得过多，均衡项又往回拉。

> **回看 · 69:20–69:50**　抽样已回到[第 41 页的两个均衡层次](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p41)。这里的“反传”没有让没运行的 FFN 交出同一个词的试做成绩。

再补一句。DSA 里见过 top-k；试着摆脱传统分词器的 H-Net 一类工作也会用到类似想法。我猜，以后会常见这种做法：前面做离散选择，再设计均衡或别的辅助目标，帮它学起来。不是说这些模型都用了同一条 Switch 损失。

### 70:21–71:39　问答：“专家”真按学科分工吗？按专家均衡还不够？

<p id="expert-qa" tabindex="-1"><strong>同学 · 70:21（开头缺词）</strong>　刚才听上去 MoE 像一种系统优化。要是真去看这些专家，能看出它们各自在不同领域做事吗？</p>

**Hashimoto**　有些论文确实把哪些词去了哪些专家画了出来。但路由器那么简单，不要把“专家”想成医生、律师。你会看到标点偏向某个专家，其他符号去另一个，一些非英语的文字又去别处。可你很难一眼认出“哦，这是专读《华尔街日报》的专家”。不是这种很好起名字的语义分工。

**现场 · 71:06–71:12**　原问句不可辨。回应讨论的是，已经按专家均衡，为什么还要额外看设备。

**Hashimoto**　如果专家平分到各台机器上，而且你真的把每个专家的使用量约束得一模一样，那设备当然也一样忙。但按我的理解，大家不愿意把专家这项拧到那么紧，强行全一样会妨碍学习。机器等机器的问题又足够要紧，所以宁愿再花一点损失预算，专门鼓励设备之间均衡。

## 从一次分派，追到跨卡通信和训练故障

### 71:39–72:42　数据和模型都已经切过，专家还能怎么切？

结束前还想稍微讲一点系统。以后正式讲并行，主要会从常规办法说起。可以把数据分成许多小块，分给各台机器；也可以把模型切开，让各台机器各管一部分。两种当然还能组合。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 沿同一列，先看权重再看输入"><img src="assets/slides/cs336-04-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：左图有跨设备的专家路径；右边两排对照不同并行方式下，权重和数据怎样铺到计算核上。" /></figure>
<span lang="en">Parallel axes for MoEs</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4350" title="从 72:30 打开原片（新标签页，原站可能有声音）" aria-label="从 72:30 打开原片（新标签页，原站可能有声音）"><time>72:30</time></a></span></div></header>
<div>
<h4 id="p44-title">沿同一列，先看权重再看输入</h4>
<p>上排同色块关乎各处拿哪些权重，下排关乎各处处理哪些输入。专家并行给权重多添了一种天然的切分单位；一个词需要哪一块，仍取决于这次路由。</p>
<p>画面提示：70:00 已出现这张图，70:30、71:40 抽样切到讲台；这里取进入系统讲解后的样本。问题还没答完，画面可能已经先往下走了。</p>
</div>
</div>
</div>
</section>

每一种切法都有尽头。数据并行总要受批大小限制，要是可分的样本都用完了，还怎么分？模型也有些很自然的切口，把这些地方全切过，就很难再往下切了。现在再加一条按专家并行的轴，余地就大了。而且某些实现还能借用硬件对稀疏矩阵乘法的支持。

### 72:42–73:55　同一块 GPU 上的几个小矩阵，能不能一起做？

设一块 GPU 上有几个专家。最直接的想法是一位专家做一次小矩阵乘法。可我们更想做大一点的乘法，把缓存用足。那就把它看成有结构的稀疏计算。最简单的形状是沿着对角线排一些块，也可以做更细的、硬件和算子擅长处理的稀疏结构。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 紫色块之外，哪些乘法根本没必要做？"><img src="assets/slides/cs336-04-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：三幅示意从多次独立乘法，到块对角，再到更细的块稀疏乘法。" /></figure>
<span lang="en">Batched, block diagonal and block sparse</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4370" title="从 72:50 打开原片（新标签页，原站可能有声音）" aria-label="从 72:50 打开原片（新标签页，原站可能有声音）"><time>72:50</time></a></span></div></header>
<div>
<h4 id="p45-title">紫色块之外，哪些乘法根本没必要做？</h4>
<p>把同去一位专家的输入排到一起，只让这一组乘自己的权重。整张表中跨专家的空白不需要真的补成稠密的零再相乘。右图进一步切块，适应各组不同的行数。</p>
</div>
</div>
</div>
</section>

这样就有机会把输入和各个专家的乘法安排得很规整，也很快。MoE 产生的工作形状恰好能跟某些高效计算方式对上。这是硬件和架构一道设计的例子。并不是随便把矩阵里许多格子清零，GPU 就会自动跑得快。

### 73:55–75:08　先缩窄要寄出去的那一份

还有个挺新的例子，来自 Nemotron 3。刚才谁问到通信来着？用专家并行，一个词属于另一台设备上的专家，就得把它的激活送过去。这笔通信可能很大。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 找到发送之前和汇回之后的两个绿色块"><img src="assets/slides/cs336-04-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：左侧为普通 MoE，右侧在路由专家的通信两端插入向下和向上投影，共享旁支绕行。" /></figure>
<span lang="en">LatentMoE and communication</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）" aria-label="从 74:00 打开原片（新标签页，原站可能有声音）"><time>74:00</time></a></span></div></header>
<div>
<h4 id="p46-title">找到发送之前和汇回之后的两个绿色块</h4>
<p>沿右图从底往上，先把要发出去的表示投影到较少的坐标，再分发，收到结果后升回去。共享支路如果就地计算，可以保持原来的宽度。这里缩的是设备之间传的每个词，不是历史缓存。</p>
</div>
</div>
</div>
</section>

共享专家这一路我可以不跨设备发，那就保留宽一点的表示。要发出去的路由专家这一支，却希望用低维向量。于是从残差流分出来，先往下投影，再发起把这些激活送到各处的集体通信。这样能省下一大块通信，又不用承受把整个隐藏维度都压小的那些代价。它给你提供了另一种权衡办法。

### 75:08–76:36　别人的请求，怎么会影响我的回答？

讲个挺有意思的插曲。现在很多实现已经处理了它。早些年要是很直接地写一套 MoE 服务，除非恰好在你的输入分布上负载完全均匀，不然总有几位专家比别的更受欢迎。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 红叉挡住的是一次计算，不是原文中的一个词"><img src="assets/slides/cs336-04-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：从路由到重排、专家计算和复位，一条请求在重排时被红叉截住，其他箭头继续。" /></figure>
<span lang="en">When a routing queue overflows</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></span></div></header>
<div>
<h4 id="p47-title">红叉挡住的是一次计算，不是原文中的一个词</h4>
<p>同一批词按目的地排队。某个专家的槽位满了，溢出的那一份不产生这条分支的贡献，原来的残差路径还在。换掉同批其他请求，落在容量线哪边也可能改变。</p>
</div>
</div>
</div>
</section>

比如这里的零号专家特别热门，队伍越积越长。长到装不下怎么办？早期有不少推理代码就悄悄跳过这一次专家计算，回传一个零，当作没发生，模型接着往下算。

这会带来一种很怪的随机性。别人的请求恰好也要找你用的专家，就有可能把你挤出队伍。结果你得到的答案反而差了。现在有不丢分派的做法，也就是 dropless，像 MegaBlocks 等常用开放框架解决了许多这种问题。

> **字幕辨析 · 76:21**　“drop less”按这里不因固定槽位溢出而跳过计算的语境整理。它不保证每个线上服务都如此，也不代表负载再歪都不用等。[换一批词，看同一格会不会被跳过](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=slots)。

### 76:36–78:11　路由器里又多了一次 softmax

MoE 设计方面还有个问题，稳定性。上次聊架构时我怎么说的来着？指数要当心，除法也要当心，那 softmax 正踩在这两个危险点上。我们现在又做了什么？在常见的 top-k 路由里，又放了一次 softmax。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 把精度花在最敏感的那一小段"><img src="assets/slides/cs336-04-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：页上提示指数对输入误差的放大，下方为路由器使用较高精度与 z-loss 的式子。" /></figure>
<span lang="en">MoE stability</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4630" title="从 77:10 打开原片（新标签页，原站可能有声音）" aria-label="从 77:10 打开原片（新标签页，原站可能有声音）"><time>77:10</time></a></span></div></header>
<div>
<h4 id="p48-title">把精度花在最敏感的那一小段</h4>
<p>先给分数取指数，求和，取对数，最后才平方。这里针对的是选专家的那排分数，不是词表里每个候选答案的分数。只把路由局部转到 32 位，也不要求把跨设备传输全改成 32 位。</p>
</div>
</div>
</div>
</section>

Google 早年做 MoE，Barret Zoph 等人有一整篇工作讲稳定性。这就是他们关心的问题之一。往后你们还会看到，对某些又敏感又难处理的地方，干脆只在那一小块用 float32。这里就是只给专家路由器用。还可以添一个 z-loss。

上回讲过 z-loss 怎么帮着控制 softmax 的数值问题。在 MoE 这儿，它很早就是稳住路由器的一种办法。再看 OLMoE 的消融，拿掉和加上对比一下。光看训练损失里密密麻麻的尖峰，就知道它能帮上什么忙了。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 别只看曲线最后落到哪儿"><img src="assets/slides/cs336-04-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：四幅曲线比较有无路由 z-loss 的训练损失、验证损失和下游表现。" /></figure>
<span lang="en">Router z-loss ablation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4670" title="从 77:50 打开原片（新标签页，原站可能有声音）" aria-label="从 77:50 打开原片（新标签页，原站可能有声音）"><time>77:50</time></a></span></div></header>
<div>
<h4 id="p49-title">别只看曲线最后落到哪儿</h4>
<p>第一幅浅蓝色是没有 z-loss 的那组，频繁冲高。顺着相同训练词数对到右边看。尖峰是不是变少，和专家各自接到了多少词，要用不同的量判断。</p>
</div>
</div>
</div>
</section>

### 78:11–79:41　预训练很合算，小数据微调为什么反而棘手？

还有个麻烦，最近用语言模型的人可能有体会。MoE 参数实在太多。数据少，还想把专家都微调一遍，很容易严重过拟合。看稠密模型，训练和验证挨得比较近；换稀疏模型，两条线张得就大了。这是下游任务，我记得是 GLUE 那类测试中的一道。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 把同一种模型的训练线和验证线配起来"><img src="assets/slides/cs336-04-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：上图题为 SuperGLUE CB，左下比较不同更新范围，右下摘录写有 1.4M 训练样例。" /></figure>
<span lang="en">Fine-tuning sparse models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></span></div></header>
<div>
<h4 id="p50-title">把同一种模型的训练线和验证线配起来</h4>
<p>蓝色训练线很快逼近顶部，橙色验证线却留在较低处。先看同模型两条线的距离，再看左下只更新部分参数的比较。上图明确写的是 SuperGLUE 的 CB；右下 140 万是另一份材料里的例子，不是 CB 的样本数。</p>
</div>
</div>
</div>
</section>

怎么干预？可以只调不属于 MoE 的前馈层，也可以只调注意力。最近我挺常看到后面这种。模型里要是还保留稠密层，也可以只动那些地方。还有个带点“苦涩教训”味道的解法：别局限于手里那点数据，干脆用一百四十万条。数据足够多，微调阶段把大部分 MoE 重新拿来学，泛化差距也许就没那么大。

> **编者区分**　这里的 140 万沿用第 50 页和口述，不拿它填 V3 的配置表。V3 技术报告 §5.1 另写的是 150 万条指令微调样例。也不能从这两个例子倒推出一个防过拟合的固定门槛。

## 已有一个稠密模型，能从这里起步吗？

### 79:41–81:04　从相同的副本，怎样长出不一样的专家？

最后一个 MoE 特有的技巧叫 upcycling。过去这一年没那么流行了，今年我甚至想不起见过哪一个新模型明确这样做。但点子挺好，也真做出过不错的模型。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 把已经学会的前馈层复制出去"><img src="assets/slides/cs336-04-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：左图从已有稠密块连到带多份 MLP 和新路由器的块；右图比较追加预训练时间与验证表现。" /></figure>
<span lang="en">Upcycling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）" aria-label="从 80:00 打开原片（新标签页，原站可能有声音）"><time>80:00</time></a></span></div></header>
<div>
<h4 id="p51-title">把已经学会的前馈层复制出去</h4>
<p>共用的部分沿用旧权重，专家以旧前馈层为起点，路由器是新加的。右图横轴从“还要再训练多久”读，不能把复制那一刻当成曲线终点。</p>
</div>
</div>
</div>
</section>

如果手里已经训好了一个稠密模型，却想要 MoE，为什么不拿它来初始化？大部分东西直接复制，MLP 也复制，不过复制出好多份。配一个随机初始化的路由器，然后**接着训**。

不同输入分到哪里有随机差异，各份 MLP 此后看见的数据不同，就会开始分化。早期提出这个办法的论文里，跟把同一个稠密模型接着训练相比，用它起步转成 MoE，有些语言建模的准确率能好得多。这是个很漂亮的对照。后来也有人在更大的规模上做了。

### 81:04–82:12　从 MiniCPM 和 Qwen 的起点，数清总量和激活量

比如 MiniCPM。我也很喜欢他们做的那些细致消融。他们拿一个 2.4B 的模型出发，扩成一个一百多亿参数的 MoE。跟起点比，许多地方看着像捡到了便宜。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 别漏掉表下的继续训练量"><img src="assets/slides/cs336-04-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：页顶标明八选二、约 4B 激活，表底并列 MiniCPM-2.4B 与 MiniCPM-MoE，页脚写约 520B 训练词元。" /></figure>
<span lang="en">Upcycling · MiniCPM</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）" aria-label="从 81:00 打开原片（新标签页，原站可能有声音）"><time>81:00</time></a></span></div></header>
<div>
<h4 id="p52-title">别漏掉表下的继续训练量</h4>
<p>表中 MMLU 从 53.46 到 58.90，GSM8K 从 53.83 到 61.56。看这些列的同时别忘了还花了约 520B 词元的训练。约 4B 是激活数，不是整个模型的大小。</p>
<p>数字冲突 · 81:04–81:18：字幕开头作 many CPM，随后明确说 MiniCPM；总量在字幕是 13.4B，表格末行是 13.6B。两处不能混抄，未用其他版本替讲者补数。</p>
</div>
</div>
</div>
</section>

Qwen 做早期 MoE 时，也拿原来的 1.8B Qwen 初始化，做出 Qwen1.5 那个激活 2.7B 的模型。这是我印象中很早就在较大规模上做成功、表现也很好的例子。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 1.8B、2.7B 和 14.3B 各指哪一件事？"><img src="assets/slides/cs336-04-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：页顶注明以 Qwen 1.8B 初始化，路由六十选四，另有四个共享；表末列出总参数与激活参数。" /></figure>
<span lang="en">Upcycling · Qwen MoE</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4910" title="从 81:50 打开原片（新标签页，原站可能有声音）" aria-label="从 81:50 打开原片（新标签页，原站可能有声音）"><time>81:50</time></a></span></div></header>
<div>
<h4 id="p53-title">1.8B、2.7B 和 14.3B 各指哪一件事？</h4>
<p>1.8B 是起点。按表末行 Qwen1.5-MoE-A2.7B 读，14.3B 是转换后的总量，2.7B 是每词激活量。字幕里的版本名有断裂，不把它另立为一个模型。</p>
</div>
</div>
</div>
</section>

那为什么现在反而少看到了？既然已经打算把最大、最重要的那轮训练花在 MoE 上，何必先单独练一个稠密模型再转？不如从头就按 MoE 开始。这是我对近期做法的观察。之所以还想讲，是希望你们知道，手里有旧模型时还有这么一种选择。

## 把这些部件拼成一个模型

### 82:12–83:50　顺着 DeepSeek 的三次变化读架构

最后走一遍 DeepSeek 的几代模型。对 MoE 或架构设计感兴趣，我很鼓励你们去读他们的报告，写得好，有不少值得深挖的细节。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 第一代已经有了后来常见的几块"><img src="assets/slides/cs336-04-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：上方标总量 16B、激活 2.8B，中间画两种专家，下方左右分别是路由与均衡项。" /></figure>
<span lang="en">DeepSeekMoE v1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=4950" title="从 82:30 打开原片（新标签页，原站可能有声音）" aria-label="从 82:30 打开原片（新标签页，原站可能有声音）"><time>82:30</time></a></span></div></header>
<div>
<h4 id="p54-title">第一代已经有了后来常见的几块</h4>
<p>按讲义这代的叫法，两个共享，另从 64 个路由专家中选六个。先沿直通的共享路，再走有门的条件路。右边还要分别统计专家与设备的负载。</p>
</div>
</div>
</div>
</section>

v1 那个 DeepSeekMoE，已经很像后来许多模型的原型了。共享、细粒度专家，普通 top-k 路由，再配辅助损失做均衡。要说有个最典型的 MoE，大概就长这样。

再把它放大，到了 V2，两位共享还在，细粒度专家多出许多。现在设计里多了设备路由这一块，还有通信均衡。训练语言模型不只是弄懂深度学习，还得非常尊重系统的约束。对我来说 V2 正是这种做法的体现。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 选哪些设备，和设备收到多少流量"><img src="assets/slides/cs336-04-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：页上列 236B 总计、21B 激活，两个共享及 160 个路由专家中选六个；页下分列设备限制与通信均衡。" /></figure>
<span lang="en">DeepSeekMoE V2</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5000" title="从 83:20 打开原片（新标签页，原站可能有声音）" aria-label="从 83:20 打开原片（新标签页，原站可能有声音）"><time>83:20</time></a></span></div></header>
<div>
<h4 id="p55-title">选哪些设备，和设备收到多少流量</h4>
<p>左边先限制一次路由能涉及哪些设备；右边再管不同方向的通信负担。口述把两者概括为面向系统的额外约束。限制候选集合是路由规则，不等同于在损失上再加一项。</p>
</div>
</div>
</div>
</section>

V3 还是保留共享和细粒度，不过换了做均衡的办法。刚刚说过，可以不用那一项专家辅助损失，靠偏置调节。算每位专家权重的办法也变了，课上把它顺口说成“sigmoid 加 softmax”。大结构倒还是很像。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 同一页有三个地方不能照着抄"><img src="assets/slides/cs336-04-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：页标题写 V3，下面一行却是 V2；中间写共享 1、细粒度 258、激活 8，左下有 sigmoid 与求和分母。" /></figure>
<span lang="en">DeepSeekMoE V3</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5010" title="从 83:30 打开原片（新标签页，原站可能有声音）" aria-label="从 83:30 打开原片（新标签页，原站可能有声音）"><time>83:30</time></a></span></div></header>
<div>
<h4 id="p56-title">同一页有三个地方不能照着抄</h4>
<p>先看标题和 671B 总量、每词 37B 激活。副行误标 V2；候选又写成 258，和第 35 页的 256 不同。左下虽标 Sigmoid+Softmax，式子实际把入选的 sigmoid 分数相加作分母，没有再取一次指数。</p>
<p>编者核对 · 83:25–83:50：DeepSeek-V3 技术报告 §4.2 明列 256 个路由专家，每词选 8，另有 1 个共享；§2.1.2 式 (13)–(16) 用带偏置分数选人，用不带偏置的原分数归一化。此处是原报告对照，不改写讲者的用词。</p>
</div>
</div>
</div>
</section>

### 83:50–85:05　MLA：缓存里能不能只放一份短表示？

既然已经讲到这里，顺便把 DeepSeek-V3 余下几个有意思的设计看一眼。我很欣赏他们考虑系统的方式。一个叫多头潜在注意力，MLA。原来拿隐藏输入直接做出 Q、K、V。现在先做一份维度小得多的潜在表示 c，再从这种表示产生查询、键、值。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 找到虚线框里哪两份东西要留下"><img src="assets/slides/cs336-04-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：左边定位注意力子层，右边分开画查询和键值两条压缩路径，带阴影的小标记表示生成时缓存。" /></figure>
<span lang="en">Multi-head Latent Attention</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）" aria-label="从 84:00 打开原片（新标签页，原站可能有声音）"><time>84:00</time></a></span></div></header>
<div>
<h4 id="p57-title">找到虚线框里哪两份东西要留下</h4>
<p>从下面的输入往上走。查询先压到自己的 c，再生成多个头；键和值共用另一份 c。查询支路服务本次提问，历史键值这边才有要留给下一步的记录。不能把两个 c 当成同一个向量。</p>
</div>
</div>
</div>
</section>

这样做能省很多空间。以前缓存里得存下各个键和值；现在，内容这部分可以只留那些 c，希望每一份都小得多。这就是名字里“潜在”的意思。以后要访问历史，留下的正是这样的潜在激活。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 内容可以合并投影，位置还要单列"><img src="assets/slides/cs336-04-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：上方从压缩的 KV 向量生成内容键值，下面对照没有和有旋转时内积中间的矩阵。" /></figure>
<span lang="en">MLA · KV cache and decoupled position</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5090" title="从 84:50 打开原片（新标签页，原站可能有声音）" aria-label="从 84:50 打开原片（新标签页，原站可能有声音）"><time>84:50</time></a></span></div></header>
<div>
<h4 id="p58-title">内容可以合并投影，位置还要单列</h4>
<p>不随位置变化的键上投影，可以移到查询一边先算。若中间夹着随两位置变化的旋转，就不再是一张对所有历史通用的矩阵。底行提示让少量维度另负担位置。</p>
<p>字幕辨析 · 84:20–84:56 的 KB cashing、KB cache 按语境及公式读作 KV 缓存。页上“只存 c”说的是内容路径；带解耦位置路径时，每个位置还要留对应的旋转键。</p>
</div>
</div>
</div>
</section>

一个得小心的地方是 RoPE。一旦旋转，跟这种缓存办法会打架。要想清楚哪些维度怎样转。他们用的办法是留一些不放在那份压缩内容里的维度，专门装位置。再细我今天就不往里钻了。

> **想把这句补全**　[把上投影挪到查询一侧，再数缓存](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=latent)。位置旋转本身见[第 3 讲的两支箭头](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)。

### 85:05–85:41　MTP：除了下一个，还给更远的词一道训练题

最后一个点子，我觉得挺巧，在 V3 里用了，不过按我看到的，当时还没那么普遍。叫多词元预测，MTP。以前只让它预测紧接着的一个，现在还让它预测后面几个。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="英文课件第 59 页 · 数额外的预测深度，不要把示意图全算进去"><img src="assets/slides/cs336-04-p59.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 59：左侧画主模型和串接的 MTP 模块，图注说实际只加一步，右侧另放 EAGLE 结构对照。" /></figure>
<span lang="en">Multi-Token Prediction</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5110" title="从 85:10 打开原片（新标签页，原站可能有声音）" aria-label="从 85:10 打开原片（新标签页，原站可能有声音）"><time>85:10</time></a></span></div></header>
<div>
<h4 id="p59-title">数额外的预测深度，不要把示意图全算进去</h4>
<p>主干已经预测下一词。“再多一步”是额外预测下下个词。左图能画出多级，V3 实际额外深度为一。右图用来联系推测解码，并不把 EAGLE 直接算进 V3 的训练模块。</p>
</div>
</div>
</div>
</section>

从统计上讲，也许这种要求会让它更善于提前准备、预测未来。还有个很好的系统理由：模型里顺便有了个能给推测解码提候选的部件。Percy 后面讲推理时会细说。用得好，就有机会把逐词解码加快。

> **编者限定**　讲者说“一次预测多个”是在说训练目标。V3 的额外模块有前后依赖，并非从同一格同时独立猜几个词，更不能不核验就一起写进答案。[沿着输入和目标错开的位置走一次](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=depth)。

### 85:41–86:16　最后半分钟：稀疏到底让我们买到了什么？

时间差不多了。合起来看，MoE 这个想法很巧：利用稀疏性，让可用的参数多过每次真正掏计算费的那部分。你不用为所有参数逐一计算，又有机会享受到更大参数容量的好处。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="英文课件第 60 页 · 只付部分计算，仍能用大参数库"><img src="assets/slides/cs336-04-p60.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 60：末页三点依次是稀疏、离散选择和已有的效果与成本证据。" /></figure>
<span lang="en">MoE summary</span><div><a href="https://cs336.stanford.edu/lectures/lecture_04.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=cKSwj_qZ8Jg&amp;t=5170" title="从 86:10 打开原片（新标签页，原站可能有声音）" aria-label="从 86:10 打开原片（新标签页，原站可能有声音）"><time>86:10</time></a></span></div></header>
<div>
<h4 id="p60-title">只付部分计算，仍能用大参数库</h4>
<p>第一点说不是每个输入都要运行整个模型；第二点说简单的选择办法可以学起来；最后才是经验效果。把它们合在一起，也没有说任何硬件、任何批量都一定更快。</p>
</div>
</div>
</div>
</section>

刚听到路由这个问题，也许会觉得难极了。结果非常简单的办法到了大规模照样能管用。现在看来，MoE 还会在这里待很久，值得你们把它是什么、怎么工作的弄明白。谢谢大家。

## 字幕在哪里停过？

讲述按英文字幕的主题边界就近取整到秒，过一小时仍以累计分钟计。相邻小节共用一个导航边界，不表示其间一直有人说话。末句字幕到 86:15.510，单视频到 **86:20（1:26:20）**。开头、结尾及内部超过两秒的空白如下。没有字幕不能当作静音，也不能由前后两句话猜补。

| 无字幕区间 | 位置 |
| --- | --- |
| 00:00.000–00:05.200 | 片头 |
| 02:08.050–02:10.690 | 两种增长曲线之间 |
| 09:51.740–09:54.710 | 递推与混合实例之间 |
| 11:08.770–11:11.670 | MiniMax 与遗忘门之间 |
| 13:46.920–13:49.700 | Nemotron 性能对照 |
| 19:00.170–19:03.030 | 混合架构与消融之间 |
| 22:23.100–22:26.340 | 输出直通项答问 |
| 22:48.820–22:52.485 | 线性方法与 DSA 之间 |
| 30:21.040–30:23.960 | 稳定性回答之后 |
| 33:54.190–33:56.843 | 有限状态追问之中 |
| 44:27.140–44:30.580 | 专家并行问答之后 |
| 49:43.390–49:46.610 | 词选专家的例外 |
| 67:48.590–67:52.810 | 偏置均衡之后 |
| 69:47.960–69:50.740 | 两股力量与其他模型之间 |
| 71:34.850–71:37.550 | 设备均衡答问之后 |
| 71:57.010–72:00.707 | 数据并行说明之中 |
| 75:04.750–75:07.650 | 通信压缩与排队之间 |
| 81:22.370–81:24.910 | 两个转换实例之间 |
| 86:15.510–86:20.000 | 末句之后 |

<details>
<summary>19 条含不可辨标记的字幕：编号与起点</summary>

有的是整句，有的只缺几个词。对问句缺失的地方，只转述仍能辨认的回应。

| 话题 | 字幕编号与起点 |
| --- | --- |
| 等价性 | 452 · 20:48.750，454 · 20:56.390，456 · 21:02.550 |
| 直通项 | 471 · 21:37.320 |
| 索引与选中成本 | 601 · 27:36.770，602 · 27:37.530，610 · 27:56.570 |
| 训练阶段与 k | 632 · 28:39.790，650 · 29:21.590，658 · 29:40.450 |
| 稳定性与未来架构 | 666 · 29:57.810，677 · 30:23.960，678 · 30:28.360，681 · 30:44.580 |
| 状态大小 | 755 · 33:47.150，756 · 33:50.690 |
| 训练时的稀疏 | 963 · 42:34.370 |
| 语义与设备均衡 | 1596 · 70:20.700，1616 · 71:06.390 |

</details>

## 来源与许可

- **课堂**　[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，2026 年 4 月 8 日第 4 讲，Tatsunori Hashimoto。Stanford Online 在 4 月 15 日上传 *Lecture 4: Attention Alternatives*（`cKSwj_qZ8Jg`）。时间取自单视频 5,180 秒，不采用列表的 5,181 秒。按本片 en-US 字幕 1–1,938 条顺序自主译述，合并口头重复；平台标为非自动识别不等于逐词核音。未补听缺词或核定发言人身份。
- **课件**　[学校原 PDF](https://cs336.stanford.edu/lectures/lecture_04.pdf) 与[课程仓库固定件](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_04.pdf)内容一致，共 60 个物理页。固定提交日期 2026 年 9 月 12 日，晚于授课，不等于录像当天的源文件。第三方图表署名见原页。
- **定位**　从官方播放器 320 × 180、每 10 秒一个样本的预览序列中，为各物理页选一帧相符的代表时间。比对的是画面内容，不是逐帧翻页记录。回翻、指图和逐项显示时，讲述、预览、定稿可能不在同一步。原图由 PDF 渲染，非录像截图；未核音。
- **辨析**　课件第 9、39、40、42、50、56–59 页的编者校读另对照 [Gated Delta Networks v3](https://arxiv.org/pdf/2412.06464v3#page=6) §3.4、[Switch Transformers v3](https://arxiv.org/pdf/2101.03961v3#page=29) 附录 C、图 15 和 §2.2、[DeepSeek-V3 Technical Report v2](https://arxiv.org/pdf/2412.19437v2#page=7) §§2、4.2、4.5、5.1 开头。作者、范围和许可见[课程资料](#/c/stanford-cs336-2026/lec/lec04?v=materials)。这些校读、图下说明和折叠算例不是课堂增补发言。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。正文按讲述顺序用中文整理，图下的说明是编者解读，不是原文逐句翻译。
