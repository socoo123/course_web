---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 17: Alignment - Multimodality · 5 月 27 日
video: Stanford Online · 26FtD08ZpOU · 77:39
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 按英文字幕定位讲述，用十秒预览定位并对照原片截图；未核音。片头、片尾、较长字幕空隙和缺词见末节。
---

# 把图像送进语言模型以后 · 逐段整理译稿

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

## 能把声音画出来，也能看图说话吗？

<section id="opening" tabindex="-1" aria-label="临时换题：留一讲给多模态">

### 00:05–00:35　临时换题：留一讲给多模态

本来我还想接着讲强化学习。不过我只剩这一次给大家上课的机会了。看看现在几乎所有主流模型，如果这门课完全不谈多模态，总觉得缺了一块。今天就换个题目，做一次多模态模型的概览。真要展开，够单独开一门课；我们看看这一讲能走多远。

> **读图**　正文沿讲述顺序整理；图下竖线内是编者读图提示。讲义是程序逐步展开的，点 step 能回到官方讲义的对应位置，编号从 0 起。讲义图是原插图或按事件重排的局部文字；47:00 的课堂截图保留了投影漏掉特殊标记的样子。小节时间指讲述；“预览约”只指在那个抽样时刻见到相应画面，不是切换时刻。

</section>

### 00:35–01:55　从文字进、文字出，走向任意组合

到现在为止，我们只讨论过语言模型。别小看从一段文字变成另一段文字：什么语言都行，可以是代码、诗，甚至可以把 DNA 序列写进去。可是世界不止有文字，还有图像、声音和视频。

<section class="lecture-slide rag-ppt" id="modal" aria-labelledby="modal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="modal-trace" title="讲义插图 · step 5 · 四种东西，两种方向"><img src="assets/trace/cs336-17-s005.webp" width="1596" height="1152" alt="讲义插图 · main 第 9 行 · 四种东西，两种方向。左上是句子，右上是照片，下面是音频和视频。先别急着把它们压成同一格式：能拿哪几样来提问，与能产出哪几样，是两张不同的清单。" /></figure>
<span>四种东西，两种方向 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=5" title="在斯坦福讲义中查看 step 5，编号从 0 起">step 5 · L9</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=60" title="从 01:00 打开原片（新标签页，原站可能有声音）" aria-label="从 01:00 打开原片（新标签页，原站可能有声音）"><time>01:00</time></a> · 四种模态同屏</span></div></header>
<div>
<h4 id="modal-title">四种东西，两种方向</h4>
<p>左上是句子，右上是照片，下面是音频和视频。先别急着把它们压成同一格式：能拿哪几样来提问，与能产出哪几样，是两张不同的清单。</p>
</div>
</div>
</div>
</section>

理想中的全模态模型，也就是大家说的 omni model，应该能接收任意组合，再输出任意组合。例如我可以同时给你一张图和一段视频，围绕这两样东西提问；也可以要求生成图片，甚至把声音转成图像。只要输入输出能自由组合，就能想象出许多应用。

今天不会从头搭完这样一个模型。我想先给大家几块能用的部件，让模型至少能吃进去一些图像。我们主要讲这个方向。

### 01:55–03:15　为什么一个像素还算不上一个好词元？

有点奇怪，我打算倒过来论证。不是先从图像的特点推导出该用什么，而是承认一个现实：大家试了那么多别的办法，做到大规模时，在这些模态上 Transformer 仍是很有力的工具。那就得想办法用上它。

Transformer 原先为文字而设计，说的是 token 这种语言：收进一串位置，再输出一串东西。我在这里把 token 的意思放宽。除了文字里看到的离散编号，也可以直接给一串**连续向量**，就像已经查过嵌入表一样。关键是想让一格大致承载一个有意义的信息单位。子词多少带一点含义，孤零零一个像素就很难说了。所以包括图像、音频在内，都得设法整理成离散或连续的单位。

<section class="lecture-slide rag-ppt" id="units" aria-labelledby="units-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="units-trace" title="讲义选段 · step 11 · 先决定一格装什么"><img src="assets/trace/cs336-17-s011.webp" width="1728" height="522" alt="讲义选段 · main 第 17 行 · 先决定一格装什么。文字查表后得到向量。非文字也可以直接提供向量；下游能读这种输入，并不表示它已经学会反过来画出像素。" /></figure>
<span>先决定一格装什么 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=11" title="在斯坦福讲义中查看 step 11，编号从 0 起">step 11 · L17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=160" title="从 02:40 打开原片（新标签页，原站可能有声音）" aria-label="从 02:40 打开原片（新标签页，原站可能有声音）"><time>02:40</time></a> · 连续与离散词元一行</span></div></header>
<div>
<h4 id="units-title">先决定一格装什么</h4>
<p>文字查表后得到向量。非文字也可以直接提供向量；下游能读这种输入，并不表示它已经学会反过来画出像素。</p>
</div>
</div>
</div>
</section>

### 03:15–04:17　图像的“分词器”该是什么？

文字也不是天生就能直接喂给模型。第一讲讲了分词，大家还自己实现过 BPE。可以想象更好的分词器，也有人盼着干脆不要分词器，不过现有办法还不算太糟。换成图像，就要费点脑筋了：什么东西能起到像 BPE 那样的作用，把一张图变成 Transformer 能处理的一串表示？

<section class="lecture-slide rag-ppt" id="in-out" aria-labelledby="in-out-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="in-out-trace" title="讲义选段 · step 17 · 输入与输出分开问"><img src="assets/trace/cs336-17-s017.webp" width="1728" height="306" alt="讲义选段 · main 第 24 行 · 输入与输出分开问。一条路把图像送进去供理解，另一条路把模型的输出还原成声音或图像。前一条路通了，后一条路未必通。" /></figure>
<span>输入与输出分开问 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=17" title="在斯坦福讲义中查看 step 17，编号从 0 起">step 17 · L24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a> · 第二个问题已展开</span></div></header>
<div>
<h4 id="in-out-title">输入与输出分开问</h4>
<p>一条路把图像送进去供理解，另一条路把模型的输出还原成声音或图像。前一条路通了，后一条路未必通。</p>
</div>
</div>
</div>
</section>

第一个问题是，怎样把图像、视频、音频送进去？第二个是，怎样再把它们生成出来？这一讲的重心在第一个。

> **编注**　03:24、03:49 一带字幕写成 BP；结合第一讲和分词实现，按 BPE 理解，不据此认定原声拼读。

## 不给类别编号，图像能从旁边的文字学到什么？

### 04:17–05:53　退回 2021 年，找一找图像版的网页文本

不少现代视觉语言模型都站在 CLIP 这个基础上，值得多花一点时间。名字展开是对比式语言—图像预训练。那时已经有 GPT-2、GPT-3，语言建模进入了基础模型阶段。计算机视觉当然也有别的探索，不过传统上的强项是拿大量人标数据，比如 ImageNet，把 ResNet 之类的模型训练好，加上数据增强等技巧，成绩很不错。

<section class="lecture-slide rag-ppt" id="web-pairs" aria-labelledby="web-pairs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="web-pairs-trace" title="讲义选段 · step 23 · 网页上已有的配对能不能用？"><img src="assets/trace/cs336-17-s023.webp" width="1728" height="414" alt="讲义选段 · clip 第 53 行 · 网页上已有的配对能不能用？。原来的分类任务需要先整理出类别标签；换成图文对以后，图片旁边那段文字就可能提供学习信号。它不一定是干净的类别名。" /></figure>
<span>网页上已有的配对能不能用？ · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=23" title="在斯坦福讲义中查看 step 23，编号从 0 起">step 23 · L53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a> · 从有标注的照片转向图文对</span></div></header>
<div>
<h4 id="web-pairs-title">网页上已有的配对能不能用？</h4>
<p>原来的分类任务需要先整理出类别标签；换成图文对以后，图片旁边那段文字就可能提供学习信号。它不一定是干净的类别名。</p>
</div>
</div>
</div>
</section>

OpenAI 的研究者想问的是：网上现成的图片和配文那么多，能不能利用它们？做语言模型时，抓回来的文本很嘈杂，但模型够大，仍然能从中理出有用的东西。图像这边有没有一个对应物？这就引出了 CLIP。

### 05:53–07:30　从第一张图横着找，再从第一段话竖着找

我给你一批已经配好的图和文字，譬如三万二千对。先不管图像编码器内部长什么样，让它把每张图变成一个向量，于是有了三万二千个图像表示。对应的文字也一样，得到从第一段到第 N 段的文本表示。

<section class="lecture-slide rag-ppt" id="clip-pairs" aria-labelledby="clip-pairs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="clip-pairs-trace" title="讲义插图 · step 24 · 先只看左半张图"><img src="assets/trace/cs336-17-s024.webp" width="2133" height="888" alt="讲义插图 · clip 第 54 行 · 先只看左半张图。沿绿色的图像行往右，能和紫色的每一段文字碰一次；沿文字列往下也一样。浅蓝对角格记录原本的配对。右上是构造类别，右下才是一张新照片的预测。" /></figure>
<span>先只看左半张图 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=24" title="在斯坦福讲义中查看 step 24，编号从 0 起">step 24 · L54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=380" title="从 06:20 打开原片（新标签页，原站可能有声音）" aria-label="从 06:20 打开原片（新标签页，原站可能有声音）"><time>06:20</time></a> · 双塔矩阵与右侧分类图</span></div></header>
<div>
<h4 id="clip-pairs-title">先只看左半张图</h4>
<p>沿绿色的图像行往右，能和紫色的每一段文字碰一次；沿文字列往下也一样。浅蓝对角格记录原本的配对。右上是构造类别，右下才是一张新照片的预测。</p>
</div>
</div>
</div>
</section>

拿第一张图来说，它在数据里和第一段话配套。我希望这两个向量的点积，比第一张图与其他任何一段话的点积都大得多。再反过来，拿第一段话去找图，也希望它同第一张图的点积胜过同其他图的点积。对所有行、所有列都这样做，就有 **2N 道用 softmax 的分类题**。

### 07:30–08:15　代码里真正相乘的是哪两张表？

现在看代码。图像编码出来是一张按样本排的矩阵，文本也一样。把表示归一化，算带温度缩放的点积，接着做交叉熵。这还是多分类问题，只不过例子被排成了一个很有结构的二维表。这里有问题吗？

<section class="lecture-slide rag-ppt" id="clip-matrix" aria-labelledby="clip-matrix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="clip-matrix-trace" title="讲义插图 · step 30 · 两条投影先各走一步，再相乘"><img src="assets/trace/cs336-17-s030.webp" width="1190" height="1058" alt="讲义插图 · clip 第 61 行 · 两条投影先各走一步，再相乘。图像、文字塔原本可以分别输出 dᵢ、dₜ 个分量。各乘自己的投影矩阵，才同为每行 dₑ 个分量；逐行归一化后，图像表乘文字表的转置，再乘 exp(t)。同一个分数表，沿两轴分别算交叉熵再平均。" /></figure>
<span>两条投影先各走一步，再相乘 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=30" title="在斯坦福讲义中查看 step 30，编号从 0 起">step 30 · L61</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=470" title="从 07:50 打开原片（新标签页，原站可能有声音）" aria-label="从 07:50 打开原片（新标签页，原站可能有声音）"><time>07:50</time></a> · 两次交叉熵的伪代码</span></div></header>
<div>
<h4 id="clip-matrix-title">两条投影先各走一步，再相乘</h4>
<p>图像、文字塔原本可以分别输出 dᵢ、dₜ 个分量。各乘自己的投影矩阵，才同为每行 dₑ 个分量；逐行归一化后，图像表乘文字表的转置，再乘 exp(t)。同一个分数表，沿两轴分别算交叉熵再平均。</p>
</div>
</div>
</div>
</section>

> **编注**　口头用了笼统的矩阵宽度和行列数。这里每图恰配一段文字，故两边都是 N 行，交叉比较得到 N × N 个分数，不是 2N 个分数。讲者说的约 32,000 对，讲义例子是 32,768 对。[把两条投影画在同一张纸上](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=joint-space)

### 08:15–09:36　为什么复做这件事时，先用上了原来的模型？

再说几个搭建细节。数据从哪儿来？论文没有把所有细节都交代出来。大致是先找一批查询，到网上搜，挖出许多图片与文字的组合，最后有四亿对。原数据集没有发布，后来 OpenCLIP 做了复现和扩展。

<section class="lecture-slide rag-ppt" id="web-data" aria-labelledby="web-data-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="web-data-trace" title="讲义选段 · step 35 · 先筛配对，再训练下一个模型"><img src="assets/trace/cs336-17-s035.webp" width="1728" height="468" alt="讲义选段 · clip 第 67 行 · 先筛配对，再训练下一个模型。讲义列出约 50 万个查询、四亿对成品。原论文说每个查询至多收两万对，并非每个都凑足两万。OpenCLIP 这一行说的是另一条数据路径。" /></figure>
<span>先筛配对，再训练下一个模型 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=35" title="在斯坦福讲义中查看 step 35，编号从 0 起">step 35 · L67</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=550" title="从 09:10 打开原片（新标签页，原站可能有声音）" aria-label="从 09:10 打开原片（新标签页，原站可能有声音）"><time>09:10</time></a> · OpenCLIP 与 LAION 一行</span></div></header>
<div>
<h4 id="web-data-title">先筛配对，再训练下一个模型</h4>
<p>讲义列出约 50 万个查询、四亿对成品。原论文说每个查询至多收两万对，并非每个都凑足两万。OpenCLIP 这一行说的是另一条数据路径。</p>
</div>
</div>
</div>
</section>

有一套 LAION-5B，规模约五十亿，图片带文字说明。中间做了不少处理。有意思的是，他们先用 CLIP 来过滤数据，再拿筛过的数据训练 OpenCLIP，等于借已有模型启动下一轮。这一路至少能指出它所用的数据集和代码，并不表示原来那四亿对也公开了。

### 09:36–10:55　先缩短边，再切掉两头

网上的图像什么长宽比都有，可能又长又窄，也可能把长短边倒过来。神经网络往往不喜欢处理一直变的形状，固定尺寸省事。于是先缩放，让短边到 336 像素，也可能是 224，取决于目标尺寸；再以中心为准裁成正方形。

<section class="lecture-slide rag-ppt" id="crop" aria-labelledby="crop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="crop-trace" title="讲义选段 · step 39 · 缩短边不等于拉成方形"><img src="assets/trace/cs336-17-s039.webp" width="1728" height="360" alt="讲义选段 · clip 第 72 行 · 缩短边不等于拉成方形。先按比例用双三次插值缩放，长边仍可能超出方框。第二步才丢掉长边两端。若目标是边角的小字，第二步可能直接拿走答案。" /></figure>
<span>缩短边不等于拉成方形 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=39" title="在斯坦福讲义中查看 step 39，编号从 0 起">step 39 · L72</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）" aria-label="从 10:30 打开原片（新标签页，原站可能有声音）"><time>10:30</time></a> · 中心裁成方图</span></div></header>
<div>
<h4 id="crop-title">缩短边不等于拉成方形</h4>
<p>先按比例用双三次插值缩放，长边仍可能超出方框。第二步才丢掉长边两端。若目标是边角的小字，第二步可能直接拿走答案。</p>
</div>
</div>
</div>
</section>

这是为了方便，后面还会看到更好的办法。当时想的是在 ImageNet 上做分类；主体通常在中央，剪去的多半是背景，影响未必大。

> **编注**　课堂这里讲的是中心裁剪的处理路径；CLIP v1 §2.3 讲训练增强时写的是随机方裁。两者别互相代替。

<section id="augment" tabindex="-1" aria-label="问答：为什么不只拿图像做增强？">

### 10:55–12:36　问答：为什么不只拿图像做增强？

刚才讲了整体算法，图像和文字各自用什么还没说。正要进视觉编码器，有同学提问。

**提问与补充**　11:06 和 11:29 起的两段话听写缺失。讲者先试着确认：你问的是，为什么要拿图文对训练，而不是只用图像？

**讲者**　确实有一条路线靠图像增强来学表示。比如我想到 SimCLR 这类想法。对一张图做裁剪、随机扰动、旋转，还希望认出这是同一张图，让几种视图的嵌入接近。学一些比较底层的特征，这很有用。

但是，你不能靠对一只狗的照片不断做增强，就把它变成另一种狗。文字能告诉你两张外观不同的照片之间还有一层语义联系。这问题很好。后面看看大家到底想解决什么任务，就会明白这种表示为什么有用。

</section>

### 12:36–14:03　把图切成小方块，排成一串

CLIP 试过不同的视觉编码器，有 ResNet，也有当时刚出现的视觉 Transformer。效果最好的是后者，所以通常人们说 CLIP，想到的是 ViT 版本。

<section class="lecture-slide rag-ppt" id="patches" aria-labelledby="patches-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="patches-trace" title="讲义插图 · step 42 · 从底部那一排小图往上看"><img src="assets/trace/cs336-17-s042.webp" width="1618" height="1023" alt="讲义插图 · clip 第 76 行 · 从底部那一排小图往上看。图里九个图块展平后分别做线性变换，加上位置；最左还有一个单独的分类位置。右边展开的是反复堆叠的编码层。九块只是画法，不是 L/14 的网格大小。" /></figure>
<span>从底部那一排小图往上看 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=42" title="在斯坦福讲义中查看 step 42，编号从 0 起">step 42 · L76</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=800" title="从 13:20 打开原片（新标签页，原站可能有声音）" aria-label="从 13:20 打开原片（新标签页，原站可能有声音）"><time>13:20</time></a> · ViT 左边切图、右边展开一层</span></div></header>
<div>
<h4 id="patches-title">从底部那一排小图往上看</h4>
<p>图里九个图块展平后分别做线性变换，加上位置；最左还有一个单独的分类位置。右边展开的是反复堆叠的编码层。九块只是画法，不是 L/14 的网格大小。</p>
</div>
</div>
</div>
</section>

把整张图拆成块。讲者记得原来的例子是 16 × 16，今天看的 CLIP 变体是 14 × 14。把每一块看成一排数，也就相当于视觉 Transformer 的一个 token。跟训练语言模型一样，加上位置嵌入，再交给一套标准的 Transformer。如果要做分类……不，先退一步：编码器给你的其实是一串向量。

### 14:03–15:29　从一串向量取出一个，怎样让重要位置多说一点？

一种办法是把所有向量平均，立刻就有一个向量。讲者顺着前面的图又介绍了注意力池化：先取所有位置激活的全局平均，用它作为查询，再跟各个位置的键、值做一轮注意力。这样读出一个新向量，或许比直接平均多吸收了些有用信息。

<section class="lecture-slide rag-ppt" id="pool" aria-labelledby="pool-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pool-trace" title="讲义选段 · step 43 · 不要把相邻两行拼成同一种架构"><img src="assets/trace/cs336-17-s043.webp" width="1728" height="306" alt="讲义选段 · clip 第 77 行 · 不要把相邻两行拼成同一种架构。第一行说的是用全局平均构造查询，第二行点出表现好的 ViT-L/14。按 CLIP 原文 §2.4，前一项是修改版 ResNet 的读出办法，并非前图中所有 ViT 的步骤。" /></figure>
<span>不要把相邻两行拼成同一种架构 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=43" title="在斯坦福讲义中查看 step 43，编号从 0 起">step 43 · L77</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=860" title="从 14:20 打开原片（新标签页，原站可能有声音）" aria-label="从 14:20 打开原片（新标签页，原站可能有声音）"><time>14:20</time></a> · 平均查询与注意力池化一行</span></div></header>
<div>
<h4 id="pool-title">不要把相邻两行拼成同一种架构</h4>
<p>第一行说的是用全局平均构造查询，第二行点出表现好的 ViT-L/14。按 CLIP 原文 §2.4，前一项是修改版 ResNet 的读出办法，并非前图中所有 ViT 的步骤。</p>
</div>
</div>
</div>
</section>

表现最好的那个型号叫 ViT-L/14。L 是大号，讲者凭印象说大约有 24 层，又表示不太确定。14 是块的边长，每块有红、绿、蓝三个通道。说到以 336 × 336 的图训练，他随即补充：前面其实先用较低分辨率，想来是因为高分辨率更费时间，后面才调高。[读原文中的两条视觉路线](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=tower-readout)

<section id="position-ask" tabindex="-1" aria-label="问答：明明有行和列，为什么只编一个序号？">

### 15:29–16:24　问答：明明有行和列，为什么只编一个序号？

**提问**　同学问位置嵌入是否该更复杂，接下来的比较对象没有辨清。讲者把问题复述成：图里只从 0 排到 9，我们能不能用更聪明的位置表示？

**讲者**　我印象里他们试过二维的办法，跟一维比似乎差不了多少。但我读这些结果时总得提醒自己：他们关心的是分类。对分类，也许差别不大。后面会看到确实把空间结构用进去的、更讲究的位置表示。

> **编注**　15:57 一带英文把一维比较写成了难以连读的词，讲者对论文归属也只说凭印象。能直接核对的是 ViT 论文附录 D.4 表 8：在 ViT-B/16 的 ImageNet 五样本线性评测、仅入口加位置的条件下，一维与二维分别为 0.64206 和 0.64001。不能由此推断读坐标或视频也不需要空间关系。

</section>

### 16:24–17:18　为什么用句尾那一格代表整段话？

文字这一边就是普通 Transformer，风格像同一团队做的 GPT-2。要从一串词里取出一个向量，先在开头加起始标记、末尾加结束标记，拿最高层结束标记所在位置的激活代表整段文字。

<section class="lecture-slide rag-ppt" id="text-end" aria-labelledby="text-end-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="text-end-trace" title="讲义选段 · step 47 · 读出句尾，不是让模型接着写"><img src="assets/trace/cs336-17-s047.webp" width="1728" height="468" alt="讲义选段 · clip 第 82 行 · 读出句尾，不是让模型接着写。这里列的是 12 层、约 6300 万参数的文字塔。句尾位置能汇集此前的文字，再投影到共享空间。下方的结果比较用这套表示做分类。" /></figure>
<span>读出句尾，不是让模型接着写 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=47" title="在斯坦福讲义中查看 step 47，编号从 0 起">step 47 · L82</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1220" title="从 20:20 打开原片（新标签页，原站可能有声音）" aria-label="从 20:20 打开原片（新标签页，原站可能有声音）"><time>20:20</time></a> · 稍后回到讲义，上方仍有文本塔与结果</span></div></header>
<div>
<h4 id="text-end-title">读出句尾，不是让模型接着写</h4>
<p>这里列的是 12 层、约 6300 万参数的文字塔。句尾位置能汇集此前的文字，再投影到共享空间。下方的结果比较用这套表示做分类。</p>
</div>
</div>
</div>
</section>

视觉编码器有了，文字编码器也有了。抽一批，把文字编码，把图像也处理成表示，构造刚才两组共 2N 项交叉熵，就可以训练下去。

> **编注**　17:08 的字幕用了“解码图像”。这里的操作仍是图像编码，不是生成像素；可返回[矩阵伪代码](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=clip-matrix)核对。

<section id="zero-shot" tabindex="-1" aria-label="那张图的右半边，原来就是零样本预测">

### 17:18–18:43　那张图的右半边，原来就是零样本预测

2021 年这件事最令人兴奋的结果是：在 ImageNet 上，零样本 CLIP 能胜过用约 120 万张 ImageNet 照片训练的 ResNet-50。想想那 120 万张图，背后是众包标注者花的多少时间。网页数据当然也包含无数人的劳动；区别在于，能不能直接借用已有的劳动成果，而不为这项任务再专门收集标注。

怎么做零样本？讲者先说这里似乎没配图：拿一张图像，再拿一组文字标签，用图像向量跟每个标签做点积，看哪个最大。经提醒，他回头找到了——对，[刚才那幅图的右半边](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=clip-pairs)正是在画这件事。18:30 的预览里，画面已经回到双塔图。上面先用文字准备类别，下面那张新图才是要预测的对象。

> **编注**　讲者和讲义用了“胜过”。CLIP v1 §3.1.3 对原始 ResNet-50 的措辞是“达到相当水平”，表 1 给 CLIP 的 ImageNet 数字是 76.2%。不要拿这句话去替代不同基线、不同评测设置的逐项比较。

</section>

<section id="dogs" tabindex="-1" aria-label="问答：同一批还有别的狗，模型会不会糊涂？">

### 18:43–20:12　问答：同一批还有别的狗，模型会不会糊涂？

**提问**　18:43 起原问题不可辨。按讲者复述，一张图里有狗，但同批别的配文也写了狗，那不就把模型弄糊涂了吗？

**讲者**　会有噪声。偶尔再来一只狗没关系，平均来看，不大可能每次碰到的都是狗，也可能是苹果或猫。还有更根本的噪声：这些图是从网页上来的，文字可能只是在图旁边，或者来自替代文字。有人研究过，配文并不一定如实枚举图里有什么。明摆着就是一只狗，写字的人干吗还非得说“这是一只狗”？

所以这件事能做成，挺出人意料，也挺有意思。不过过滤工作不少。随手拿来任意一张网页图片和一段文字，噪声很可能大到没法用。

</section>

### 20:12–21:24　如果给更强的语言模型，让它整句预测呢？

记住这里，最后还会回来。除了给配对排序，他们还试过从图像直接预测文字。一种只预测有哪些词，不管次序；另一种就用语言模型来写。看起来有点奇怪：用表达能力更强的模型反而做得差，或者更准确地说，学得不如那两种词袋办法省。

<section class="lecture-slide rag-ppt" id="transfer" aria-labelledby="transfer-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="transfer-trace" title="讲义插图 · step 53 · 沿同一条水平线往左读"><img src="assets/trace/cs336-17-s053.webp" width="1285" height="937" alt="讲义插图 · clip 第 90 行 · 沿同一条水平线往左读。横轴是处理过的图像数，纵轴是零样本 ImageNet 准确率。蓝线逐词预测，橙线预测词袋，绿线用词袋做对比。图上的约 3 倍与 4 倍是达到相近分类成绩所需样本量的对比。" /></figure>
<span>沿同一条水平线往左读 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=53" title="在斯坦福讲义中查看 step 53，编号从 0 起">step 53 · L90</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1250" title="从 20:50 打开原片（新标签页，原站可能有声音）" aria-label="从 20:50 打开原片（新标签页，原站可能有声音）"><time>20:50</time></a> · 三条曲线和两段水平箭头</span></div></header>
<div>
<h4 id="transfer-title">沿同一条水平线往左读</h4>
<p>横轴是处理过的图像数，纵轴是零样本 ImageNet 准确率。蓝线逐词预测，橙线预测词袋，绿线用词袋做对比。图上的约 3 倍与 4 倍是达到相近分类成绩所需样本量的对比。</p>
</div>
</div>
</div>
</section>

再看纵轴，这是 ImageNet 的分类准确率。目标若只是学一个比较粗的图像表示，就没那么需要把作者选了哪些词、先说哪个后说哪个都精确建模。这个区别待会儿会再出现。

### 21:24–22:37　在普通语言模型里，换同批的邻居有这么大影响吗？

回顾一下：图像为什么能带上语义？因为跟它配对的文字通常在说语义。虽然决策大多围绕分类，谈不上特别细致，它仍然能给后面的工作一个很扎实的起点。

<section class="lecture-slide rag-ppt" id="denominator" aria-labelledby="denominator-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="denominator-trace" title="讲义选段 · step 57 · 同批邻居参加了这道题"><img src="assets/trace/cs336-17-s057.webp" width="1728" height="360" alt="讲义选段 · clip 第 95 行 · 同批邻居参加了这道题。普通独立序列可以各算各的损失，最后聚合。这里换掉其他图文对，连原样本用来比较的候选也变了。分块计算不等于可省略其他块的分母贡献。" /></figure>
<span>同批邻居参加了这道题 · clip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=57" title="在斯坦福讲义中查看 step 57，编号从 0 起">step 57 · L95</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1330" title="从 22:10 打开原片（新标签页，原站可能有声音）" aria-label="从 22:10 打开原片（新标签页，原站可能有声音）"><time>22:10</time></a> · 全批 softmax 一行</span></div></header>
<div>
<h4 id="denominator-title">同批邻居参加了这道题</h4>
<p>普通独立序列可以各算各的损失，最后聚合。这里换掉其他图文对，连原样本用来比较的候选也变了。分块计算不等于可省略其他块的分母贡献。</p>
</div>
</div>
</div>
</section>

技术上的麻烦是这种 CLIP 配方要很大的批次，比如三万。一次只有一对当然不行，讲者说十对也不行；而且 softmax 横跨整个批次，不容易拆开。通常训练语言模型时，一批序列可以平行算完，最后汇总。这里样本之间会相互作用。

> **编注**　一对时只有一个候选，两个方向的正确概率都恒为 1，确实没有配对区分信号。十对时数学上仍能形成竞争，不能把小批效果差的经验理解为同一个零梯度结论。

## 拆掉全批分母，卡和卡之间还要交换什么？

### 22:37–24:03　一格一格判断配不配

Google 后来有一篇工作来处理这个问题，叫 SigLIP，名字说的就是把 sigmoid 损失用到图文预训练。可以先把它想成对 CLIP 的一处改进。CLIP 是多分类：给定配好的图文，把这张图和其他图竞争，或者让这段话同其他话竞争。SigLIP 提的问题更直接：任意交给我一张图和一段话，它们配不配？

<section class="lecture-slide rag-ppt" id="binary" aria-labelledby="binary-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="binary-trace" title="讲义选段 · step 64 · 从整列选一个，改成单格作判断"><img src="assets/trace/cs336-17-s064.webp" width="1728" height="414" alt="讲义选段 · siglip 第 103 行 · 从整列选一个，改成单格作判断。仍然可以排出原来的方阵。变化发生在格子怎么计分：不需要先把整行或整列的概率加成 1。" /></figure>
<span>从整列选一个，改成单格作判断 · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=64" title="在斯坦福讲义中查看 step 64，编号从 0 起">step 64 · L103</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1400" title="从 23:20 打开原片（新标签页，原站可能有声音）" aria-label="从 23:20 打开原片（新标签页，原站可能有声音）"><time>23:20</time></a> · 二分类问题</span></div></header>
<div>
<h4 id="binary-title">从整列选一个，改成单格作判断</h4>
<p>仍然可以排出原来的方阵。变化发生在格子怎么计分：不需要先把整行或整列的概率加成 1。</p>
</div>
</div>
</div>
</section>

讲者回指双塔图。23:28 左右字幕连续两次写成“对角”，正负例撞在了一起；到算法这一步，关系就清楚了。仍然先求嵌入、归一化、算点积，这次还要造一张标签表，**非对角格填 −1，对角格填 +1**。拿符号和分数相乘，送进对数 sigmoid 就行。

<section class="lecture-slide rag-ppt" id="sig-code" aria-labelledby="sig-code-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sig-code-trace" title="讲义插图 · step 65 · 标签乘到哪一项上？"><img src="assets/trace/cs336-17-s065.webp" width="1579" height="892" alt="讲义插图 · siglip 第 104 行 · 标签乘到哪一项上？。按框中伪代码，先用正尺度乘余弦、再加偏置，得到分数。正例保留分数，负例翻转符号。每格取负的 log-sigmoid，全部求和后除以原配对数 n，而不是 n²。" /></figure>
<span>标签乘到哪一项上？ · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=65" title="在斯坦福讲义中查看 step 65，编号从 0 起">step 65 · L104</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1430" title="从 23:50 打开原片（新标签页，原站可能有声音）" aria-label="从 23:50 打开原片（新标签页，原站可能有声音）"><time>23:50</time></a> · 带正负标签的算法框</span></div></header>
<div>
<h4 id="sig-code-title">标签乘到哪一项上？</h4>
<p>按框中伪代码，先用正尺度乘余弦、再加偏置，得到分数。正例保留分数，负例翻转符号。每格取负的 log-sigmoid，全部求和后除以原配对数 n，而不是 n²。</p>
</div>
</div>
</div>
</section>

<section id="sampling" tabindex="-1" aria-label="问答：得特意去挑难分的负例吗？">

### 24:03–24:54　问答：得特意去挑难分的负例吗？

**提问**　24:03 起的问题没有辨清，讲者复述为：这样做需不需要复杂的抽样策略？

**讲者**　至少一开始的做法，就在同一种矩阵上操作。我猜你在想一般的对比方法：有时得平衡正负例，或者找那些跟正例挨得很近、容易混淆的负例，免得引入偏差。这里的基本版本倒很直接。

> **编注**　“没有复杂抽样也能写出基本算法”和“什么分布抽到的负例都等价”是两句话。试着[拿走两个异地负例](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=remote-pairs)，看总损失少了什么。

</section>

### 24:54–25:26　有字的照片还能多给一条线索

这是在 Google 做的。他们用到约 2022 年另一项语言图像工作引出的 WebLI，十亿量级的图文对。图片里本来就有字怎么办？他们还做 OCR，把字认出来，这也是凑出图文配对的一种办法。接着过滤；这套数据覆盖多种语言。

<section class="lecture-slide rag-ppt" id="webli" aria-labelledby="webli-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="webli-trace" title="讲义选段 · step 71 · 数据集覆盖的语言，和一次训练选的语言"><img src="assets/trace/cs336-17-s071.webp" width="1728" height="468" alt="讲义选段 · siglip 第 111 行 · 数据集覆盖的语言，和一次训练选的语言。讲义把抓取、OCR、保留高质量的一成和约百种语言列在一起。SigLIP 原文 §4.2 的对照只取英语图文；多语训练另见 §4.3，不能把两次实验合为一次。" /></figure>
<span>数据集覆盖的语言，和一次训练选的语言 · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=71" title="在斯坦福讲义中查看 step 71，编号从 0 起">step 71 · L111</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1530" title="从 25:30 打开原片（新标签页，原站可能有声音）" aria-label="从 25:30 打开原片（新标签页，原站可能有声音）"><time>25:30</time></a> · WebLI 列表与效率小标题</span></div></header>
<div>
<h4 id="webli-title">数据集覆盖的语言，和一次训练选的语言</h4>
<p>讲义把抓取、OCR、保留高质量的一成和约百种语言列在一起。SigLIP 原文 §4.2 的对照只取英语图文；多语训练另见 §4.3，不能把两次实验合为一次。</p>
</div>
</div>
</div>
</section>

### 25:26–26:24　一个硬件比较，先别急着做除法

讲者想强调的是训练更省。他举的数，一边是 256 个 TPUv3、十天，另一边是 32 个 v4、五天。还提醒大家不能只看代际编号：能在一个 pod 放多少芯片、互连怎样，和单片每秒能做多少运算不是一回事。他凭印象说在这个尺度下 v4 并不更快，甚至说到“慢六成左右”；又补充，早期 CLIP 的实现也未必朝最大吞吐优化，可能优先是先把事情做成。

<section class="lecture-slide rag-ppt" id="hardware" aria-labelledby="hardware-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hardware-trace" title="讲义选段 · step 74 · 把课堂的两组数和原始训练报告分开"><img src="assets/trace/cs336-17-s074.webp" width="1728" height="306" alt="讲义选段 · siglip 第 115 行 · 把课堂的两组数和原始训练报告分开。字幕连续两次说 CLIP，讲义第二行写的是 SigLIP。CLIP v1 §2.5 报告最大 ViT 用 256 张 V100、12 天。设备、配方和工作量没有对齐，不能拿两行相除得到算法加速比。" /></figure>
<span>把课堂的两组数和原始训练报告分开 · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=74" title="在斯坦福讲义中查看 step 74，编号从 0 起">step 74 · L115</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a> · 两项设备与天数</span></div></header>
<div>
<h4 id="hardware-title">把课堂的两组数和原始训练报告分开</h4>
<p>字幕连续两次说 CLIP，讲义第二行写的是 SigLIP。CLIP v1 §2.5 报告最大 ViT 用 256 张 V100、12 天。设备、配方和工作量没有对齐，不能拿两行相除得到算法加速比。</p>
</div>
</div>
</div>
</section>

> **编注**　25:36–26:09 的设备性能口述不作为规格结论。更能说明这里的机制的是下一幅图：在某一时刻究竟要把多大的分数块放在一张卡上？

### 26:24–27:38　不搬图像，只轮换文字向量

回想系统部分。可以先按数据并行来想，每台设备分到一部分图文对，不过和语言建模不一样，不同样本会相互作用。第一轮，各台设备先把本地能配出来的组合都算完。

<section class="lecture-slide rag-ppt" id="ring" aria-labelledby="ring-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ring-trace" title="讲义插图 · step 75 · 横排写的是图像，竖排写的是文字"><img src="assets/trace/cs336-17-s075.webp" width="2184" height="821" alt="讲义插图 · siglip 第 116 行 · 横排写的是图像，竖排写的是文字。三台设备各管四张图。第一轮三个 4 × 4 的对角块里既有正例也有负例。之后黄色块每轮移一站，打勾的旧块已计入和；每台一次只需物化眼前的一个小块。" /></figure>
<span>横排写的是图像，竖排写的是文字 · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=75" title="在斯坦福讲义中查看 step 75，编号从 0 起">step 75 · L116</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1640" title="从 27:20 打开原片（新标签页，原站可能有声音）" aria-label="从 27:20 打开原片（新标签页，原站可能有声音）"><time>27:20</time></a> · 设备 1 的第二批文字</span></div></header>
<div>
<h4 id="ring-title">横排写的是图像，竖排写的是文字</h4>
<p>三台设备各管四张图。第一轮三个 4 × 4 的对角块里既有正例也有负例。之后黄色块每轮移一站，打勾的旧块已计入和；每台一次只需物化眼前的一个小块。</p>
</div>
</div>
</div>
</section>

然后把文字表示发出去。盯着设备 1：它一直有图 1 到 4。现在收到文字 5 到 8，能算另一块负例了；再收到文字 9 到 12，又有一块。这样轮流传，直到非对角的整块也全覆盖。这里可以边到边加，因为每格不用等一个全局 softmax 分母。

### 27:38–28:37　批次从几千扩到一百万，是同一个实验吗？

讲者把好处概括成“批次大小和损失解耦”。在 CLIP 里，改变批大小就改了每题的候选数。换成逐对判断，就可以试更小的批次。他特别提到低于 16K 的范围，认为这种情形改善很明显。到 28:10，他用“小批只是方差更大，期望还是同一个损失”作比较，但字幕又写成 CLIP。另一头虽然能把批次做得极大，继续放大未必有用；前面讲过临界批大小，这里他记的量级是 32K。

<section class="lecture-slide rag-ppt" id="small-batch" aria-labelledby="small-batch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="small-batch-trace" title="讲义选段 · step 79 · 先看哪个模型动了视觉塔"><img src="assets/trace/cs336-17-s079.webp" width="1728" height="360" alt="讲义选段 · siglip 第 121 行 · 先看哪个模型动了视觉塔。课上的三行把几个实验并排概括。原论文图 2 左侧是锁住图像塔的 SigLiT，百万量级在这里；中间是从头训两塔的 SigLIP，右侧才是多语版本。" /></figure>
<span>先看哪个模型动了视觉塔 · siglip</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=79" title="在斯坦福讲义中查看 step 79，编号从 0 起">step 79 · L121</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1710" title="从 28:30 打开原片（新标签页，原站可能有声音）" aria-label="从 28:30 打开原片（新标签页，原站可能有声音）"><time>28:30</time></a> · 小批结论与百万规模</span></div></header>
<div>
<h4 id="small-batch-title">先看哪个模型动了视觉塔</h4>
<p>课上的三行把几个实验并排概括。原论文图 2 左侧是锁住图像塔的 SigLiT，百万量级在这里；中间是从头训两塔的 SigLIP，右侧才是多语版本。</p>
</div>
</div>
</div>
</section>

> **编注**　原文 §4.2 报告的英语 WebLI 比较中，批次小于 32K 时 SigLIP 胜过同数据 softmax 基线，约 32K 达到本实验峰值；不是所有任务都有一条 16K 或 32K 的硬界线。每格损失形式固定，不保证改了正负比例和权重后整批期望不变。这里保留口头模型名的出入，不把它当作无偏性证明。

## 已有一个会看、一个会说，怎样接起来？

### 28:37–29:40　不是从头再训练两座塔

到这里手里有了 CLIP 和 SigLIP。先拿最简化的接口来说，给一张固定尺寸的图，比如 336 × 336，拿回一个包含语义的表示。现在可以搭视觉语言模型，也就是 VLM 了。我会拿两个家族来说，LLaVA 和 Qwen。大体做法很像，细节各有差异。

把已有的图像表示注入语言模型。已经有图像编码器，也已经有训练过的大语言模型，接下来是把两块拼接起来。所以它更有点像中期训练或后训练，不是白手起家。

### 29:40–30:42　先选好会看和会说的两端

LLaVA 论文是 2023 年的。那会儿一些闭源模型已经能做视觉推理，讲者记得是 GPT-4。LLaVA 也展示了某种视觉推理能力。按讲者当时的评价，还赶不上 GPT-4；让人兴奋的是，有了一个能打开来看看内部究竟怎么做的模型。

<section class="lecture-slide rag-ppt" id="vicuna" aria-labelledby="vicuna-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="vicuna-trace" title="讲义选段 · step 85 · 各借一项已有能力"><img src="assets/trace/cs336-17-s085.webp" width="1728" height="306" alt="讲义选段 · llava 第 128 行 · 各借一项已有能力。CLIP 提供视觉编码器，Vicuna 负责生成文字。这里要的不是 CLIP 原来的文本塔，而是可以沿着上下文接着写的语言模型。" /></figure>
<span>各借一项已有能力 · llava</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=85" title="在斯坦福讲义中查看 step 85，编号从 0 起">step 85 · L128</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1830" title="从 30:30 打开原片（新标签页，原站可能有声音）" aria-label="从 30:30 打开原片（新标签页，原站可能有声音）"><time>30:30</time></a> · 视觉与语言两端列在一起</span></div></header>
<div>
<h4 id="vicuna-title">各借一项已有能力</h4>
<p>CLIP 提供视觉编码器，Vicuna 负责生成文字。这里要的不是 CLIP 原来的文本塔，而是可以沿着上下文接着写的语言模型。</p>
</div>
</div>
</div>
</section>

视觉这头用 CLIP；文字解码这头是 Vicuna，用最初那代 LLaMA 在 ShareGPT 对话上微调出来。那些是真人跟 ChatGPT 聊完、自己分享到网站上的对话。讲者说他不确定那个网站现在还在不在。

### 30:42–32:06　先有车和行李的标注，再有围绕照片的对话

从 MS COCO 开始。人已经给图片标过框，写过描述。能不能在这些人工劳动的基础上合成新数据？把描述或检测到的物体交给 GPT-4，让它出题、编排对话。

<section class="lecture-slide rag-ppt" id="teacher" aria-labelledby="teacher-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="teacher-trace" title="讲义插图 · step 91 · 横线以上是提示，以下才是生成物"><img src="assets/trace/cs336-17-s091.webp" width="1770" height="1198" alt="讲义插图 · llava 第 135 行 · 横线以上是提示，以下才是生成物。上面既有不同写法的描述，也有人、背包等物体的框。旁边的照片是给读者看的，文字教师收到的是这些符号信息；生成后，再把问答和原图配回去。" /></figure>
<span>横线以上是提示，以下才是生成物 · llava</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=91" title="在斯坦福讲义中查看 step 91，编号从 0 起">step 91 · L135</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1890" title="从 31:30 打开原片（新标签页，原站可能有声音）" aria-label="从 31:30 打开原片（新标签页，原站可能有声音）"><time>31:30</time></a> · 车、行李、框和三种回答</span></div></header>
<div>
<h4 id="teacher-title">横线以上是提示，以下才是生成物</h4>
<p>上面既有不同写法的描述，也有人、背包等物体的框。旁边的照片是给读者看的，文字教师收到的是这些符号信息；生成后，再把问答和原图配回去。</p>
</div>
</div>
</div>
</section>

看这张车旁堆着行李的照片。上面的说明有人写，位置也有人标。我可以让 GPT-4 围绕它写对话，得到一问一答；也可以让它出详细描述，跟原有配文有些相像；还可以要求它出复杂推理题。比如先辨认车是什么类型，再想这些人搬运行李会遇到什么难处。三类合起来约 15.8 万条，接下来就可以拿来训练了。

> **编注**　这是聊天指令数据。别把生成题目的纯文字教师，同演示中能接收图片的模型混为一谈。[原表 1 的提示与回答](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=teacher-view)

### 32:06–33:24　同一个宽度，不等于同一种语言

来看图。CLIP 选表现很好的 ViT-L/14，图块是 14 × 14。图像经视觉编码器变成向量，但这么出来的向量还不在文字表示所在的空间里。于是乘一个矩阵 W，换成能跟文字嵌入放在一起的向量。文字这边照常查嵌入。

<section class="lecture-slide rag-ppt" id="connector" aria-labelledby="connector-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="connector-trace" title="讲义插图 · step 95 · 蓝框出来后，还要过一道橙框"><img src="assets/trace/cs336-17-s095.webp" width="1782" height="713" alt="讲义插图 · llava 第 140 行 · 蓝框出来后，还要过一道橙框。左边从图像得到一串网格特征 Zᵥ，经 W 变成 Hᵥ；右边的问题给出 Hq。两串表示成为条件，上方绿色位置才是语言回复。不要把前面做整图检索的单个向量当成所有图块。" /></figure>
<span>蓝框出来后，还要过一道橙框 · llava</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=95" title="在斯坦福讲义中查看 step 95，编号从 0 起">step 95 · L140</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=1970" title="从 32:50 打开原片（新标签页，原站可能有声音）" aria-label="从 32:50 打开原片（新标签页，原站可能有声音）"><time>32:50</time></a> · 投影 W 与两路输入</span></div></header>
<div>
<h4 id="connector-title">蓝框出来后，还要过一道橙框</h4>
<p>左边从图像得到一串网格特征 Zᵥ，经 W 变成 Hᵥ；右边的问题给出 Hq。两串表示成为条件，上方绿色位置才是语言回复。不要把前面做整图检索的单个向量当成所有图块。</p>
</div>
</div>
</div>
</section>

两边现在都成了向量，这一整串通过普通 Transformer，就能产生输出。讲者把它说成“某种意义上把图像变成文字 token”，好处是能接上预训练语言模型。

> **编注**　这里的“文字”说的是兼容的输入形式；没有要求选出词表里最像每块图像的一个编号。相同宽度只是先让矩阵乘法能进行，接下来还得学会怎么用。

### 33:24–34:37　对齐阶段为什么只让中间那个矩阵动？

训练分两步。第一步，冻结视觉编码器和语言模型，只训练这个矩阵 W。他们称为对齐阶段。你随手随机取一个 W，得到的图像表示当然不像语言模型熟悉的自然语言嵌入。训练 W，就是要把图像送到它读得懂的位置。

<section class="lecture-slide rag-ppt" id="freeze" aria-labelledby="freeze-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="freeze-trace" title="讲义选段 · step 98 · 两行里始终没动的是视觉编码器"><img src="assets/trace/cs336-17-s098.webp" width="1728" height="306" alt="讲义选段 · llava 第 144 行 · 两行里始终没动的是视觉编码器。第一行只学 W；第二行 W 接着学，语言模型也参加更新。两行都不把训练换回图文配对的双向分类。" /></figure>
<span>两行里始终没动的是视觉编码器 · llava</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=98" title="在斯坦福讲义中查看 step 98，编号从 0 起">step 98 · L144</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2060" title="从 34:20 打开原片（新标签页，原站可能有声音）" aria-label="从 34:20 打开原片（新标签页，原站可能有声音）"><time>34:20</time></a> · 第二阶段一行</span></div></header>
<div>
<h4 id="freeze-title">两行里始终没动的是视觉编码器</h4>
<p>第一行只学 W；第二行 W 接着学，语言模型也参加更新。两行都不把训练换回图文配对的双向分类。</p>
</div>
</div>
</div>
</section>

第二步，视觉编码器仍然冻住，训练 W 和语言模型。现在才在这些数据上微调语言模型。回想刚才那张表，图片可以搭配一段对话、一份描述，或者一个复杂推理例子。归根结底是图像加文字进去，文字出来。34:30 的预览也回到了车和行李的例子。

> **编注**　课堂紧挨着讲了合成数据和两步训练，没在这里单列第一步的数据。LLaVA v2 §4.2 写得更细：先用 CC3M 筛出的 595K 对，随机问一句请描述图片，目标是原配文；聊天分支下一步才用 158K 条合成指令。ScienceQA 是另一种微调情境。[看两条数据路径](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=train-forks)

### 34:37–35:25　如果用户没问“奇怪在哪儿”呢？

论文里有个有意思的例子。用户问：“这张图有什么反常的地方？”模型能说，你一般不会在一辆小型厢车后头熨衣服。

<section class="lecture-slide rag-ppt" id="ironing" aria-labelledby="ironing-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ironing-trace" title="讲义插图 · step 99 · 把第一问删掉，另起对话"><img src="assets/trace/cs336-17-s099.webp" width="1443" height="1506" alt="讲义插图 · llava 第 145 行 · 把第一问删掉，另起对话。下半部分先清空历史，再只问场景里发生了什么。第二次仍提到在车上熨衣很不寻常。能否主动指出反常之处，和能否在明确暗示后指出来，不是同一道题。" /></figure>
<span>把第一问删掉，另起对话 · llava</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=99" title="在斯坦福讲义中查看 step 99，编号从 0 起">step 99 · L145</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a> · 黄色车尾的熨衣示例</span></div></header>
<div>
<h4 id="ironing-title">把第一问删掉，另起对话</h4>
<p>下半部分先清空历史，再只问场景里发生了什么。第二次仍提到在车上熨衣很不寻常。能否主动指出反常之处，和能否在明确暗示后指出来，不是同一道题。</p>
</div>
</div>
</div>
</section>

作者还特意指出，换成不提示“异常”的一般问法，模型仍主动谈到这一点。讲者说 GPT-4 当然也能做到，当时另一些模型却没抓住。关于 LLaVA 有问题吗？

## 从一张照片到多张图、再到视频

### 35:25–37:05　组件升级，入口变多

刚才讲的是 2023 年。跳到 2024 年的 LLaVA-OneVision，中间还有 1.5、NeXT 等工作，讲者希望把这一串变化放在下一套系统里一起看。基本配方没变，想处理的应用却更广了：除了单图，还有多图和视频。视频可以先看成从时间轴抽出的一串帧。

<section class="lecture-slide rag-ppt" id="one-system" aria-labelledby="one-system-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-system-trace" title="讲义插图 · step 106 · 先找没变的那条路"><img src="assets/trace/cs336-17-s106.webp" width="1443" height="756" alt="讲义插图 · llava_onevision 第 153 行 · 先找没变的那条路。底部有单图、多图和视频三种来源，上面仍是视觉编码、投影、语言模型。左侧列出新部件：SigLIP、两层 MLP、Qwen-2。图像怎么分块和模型怎么回答是两层设计。" /></figure>
<span>先找没变的那条路 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=106" title="在斯坦福讲义中查看 step 106，编号从 0 起">step 106 · L153</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2170" title="从 36:10 打开原片（新标签页，原站可能有声音）" aria-label="从 36:10 打开原片（新标签页，原站可能有声音）"><time>36:10</time></a> · 三类输入共用一个主干</span></div></header>
<div>
<h4 id="one-system-title">先找没变的那条路</h4>
<p>底部有单图、多图和视频三种来源，上面仍是视觉编码、投影、语言模型。左侧列出新部件：SigLIP、两层 MLP、Qwen-2。图像怎么分块和模型怎么回答是两层设计。</p>
</div>
</div>
</div>
</section>

视觉编码器升级到 SigLIP。文字解码器现在用 Qwen-2，在讲者看来，这很可能是当时数一数二的语言模型。连接视觉输出与语言输入的那块，有人叫投影器，也有人叫适配器，现在从一次线性投影换成了两层 MLP。很像在一套已有系统里逐项换零件。

### 37:05–38:58　认错一个字母时，不妨先看模型收到了什么

他们想做 OCR。要把字认对，必须保住很细的差异，不然 J 看着就像 I。还记得 CLIP 的缩放和裁剪吗？给你一页文档，缩一缩再切到 336 × 336，还读得出来吗？

<section class="lecture-slide rag-ppt" id="anyres" aria-labelledby="anyres-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="anyres-trace" title="讲义选段 · step 114 · 让每次读入的大小固定，让次数可变"><img src="assets/trace/cs336-17-s114.webp" width="1728" height="576" alt="讲义选段 · llava_onevision 第 162 行 · 让每次读入的大小固定，让次数可变。把大图分成若干行、若干列，每块都合编码器的尺寸。要是总位置太多，再压缩特征。先把整页缩小和先读局部再压缩，丢掉的信息未必相同。" /></figure>
<span>让每次读入的大小固定，让次数可变 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=114" title="在斯坦福讲义中查看 step 114，编号从 0 起">step 114 · L162</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）" aria-label="从 38:00 打开原片（新标签页，原站可能有声音）"><time>38:00</time></a> · 切成多块再拼接一行</span></div></header>
<div>
<h4 id="anyres-title">让每次读入的大小固定，让次数可变</h4>
<p>把大图分成若干行、若干列，每块都合编码器的尺寸。要是总位置太多，再压缩特征。先把整页缩小和先读局部再压缩，丢掉的信息未必相同。</p>
</div>
</div>
</div>
</section>

他们的办法叫 AnyRes。把图切成几块，每块正合视觉编码器要求的分辨率，比如 336 × 336。每一块单独编码成向量，再把它们接起来。既然这个编码器一次看不了那么大，与其上来就缩掉，不如多看几个局部。碰到超高分辨率图像或视频，位置太多，那时再下采样。

比较漂亮的地方是它能随输入而变。句子有长有短，Transformer 本来就会处理不同长度；图像分辨率也有大有小，刚好借用这个本领。

> **编注**　37:40 左右讲者与讲义把 AnyRes 的引入归给 LLaVA 1.5。OneVision v3 引言与图 2 将旧版 AnyRes 指向 LLaVA-NeXT。这里保留课堂说法与论文指向的不同，不据此认定首创。336 是讲解时的例子，下面这套 SigLIP 预算用的是 384。

### 38:58–39:36　整页看一遍，分块再看一遍

看这里的一页论文。确实有一条路径会先把整页缩小，得到它整体的编码。可旁边还有另一路，把它切成视觉编码器能接收的块，各自编码，再把这些块的表示接到一起。位置实在太多，就用插值把数量降下来。

<section class="lecture-slide rag-ppt" id="paper-tiles" aria-labelledby="paper-tiles-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="paper-tiles-trace" title="讲义插图 · step 116 · 下边保全貌，上边保局部"><img src="assets/trace/cs336-17-s116.webp" width="2484" height="876" alt="讲义插图 · llava_onevision 第 164 行 · 下边保全貌，上边保局部。上路的彩色网格在编码后才缩紧，代表按需对特征做双线性插值；下路把整页缩成一幅小图后单独编码。两条路径最后都交给语言模型。" /></figure>
<span>下边保全貌，上边保局部 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=116" title="在斯坦福讲义中查看 step 116，编号从 0 起">step 116 · L164</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2360" title="从 39:20 打开原片（新标签页，原站可能有声音）" aria-label="从 39:20 打开原片（新标签页，原站可能有声音）"><time>39:20</time></a> · 整页和分块两条路线</span></div></header>
<div>
<h4 id="paper-tiles-title">下边保全貌，上边保局部</h4>
<p>上路的彩色网格在编码后才缩紧，代表按需对特征做双线性插值；下路把整页缩成一幅小图后单独编码。两条路径最后都交给语言模型。</p>
</div>
</div>
</div>
</section>

### 39:36–41:11　一张图看仔细，三十二帧就得省着看

技术上都可以归结成图像，但他们还是有意调节了每种输入的分量，希望不同模态的长度大体可比。视频一长，很可能一堆重复帧就把数据占满了。

<section class="lecture-slide rag-ppt" id="one-budget" aria-labelledby="one-budget-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-budget-trace" title="讲义插图 · step 119 · 三行的乘法不是同一个 N"><img src="assets/trace/cs336-17-s119.webp" width="2071" height="882" alt="讲义插图 · llava_onevision 第 167 行 · 三行的乘法不是同一个 N。单图是一张全景加最多九块，10 × 729 = 7,290；多图示例上限为 12 × 729 = 8,748；视频按 32 × 196 = 6,272。数的是这张图给出的视觉位置预算，不是同一个严格上限。" /></figure>
<span>三行的乘法不是同一个 N · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=119" title="在斯坦福讲义中查看 step 119，编号从 0 起">step 119 · L167</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2420" title="从 40:20 打开原片（新标签页，原站可能有声音）" aria-label="从 40:20 打开原片（新标签页，原站可能有声音）"><time>40:20</time></a> · 三种输入和右侧上限</span></div></header>
<div>
<h4 id="one-budget-title">三行的乘法不是同一个 N</h4>
<p>单图是一张全景加最多九块，10 × 729 = 7,290；多图示例上限为 12 × 729 = 8,748；视频按 32 × 196 = 6,272。数的是这张图给出的视觉位置预算，不是同一个严格上限。</p>
</div>
</div>
</div>
</section>

只有一张图，可以凑近看：一份缩过的全图，再加局部，讲者说最多九块。一次给好几张，就都退远一点看，每张只用基础分辨率。视频还得再降，每帧用更少的位置。即使这里只取到三十二帧，也很快会碰到上下文长度的问题。稍后会看到，多模态很大一部分工作正是在对付长上下文。

### 41:11–42:36　想让它读表，就给它准备读表的任务

他们选数据的思路是重视质量。换个说法，针对性非常强。想要视觉问答，就做视觉问答；想让它就表格回答问题，就给它这样的任务。已经很有后训练的味道了。

<section class="lecture-slide rag-ppt" id="one-single" aria-labelledby="one-single-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-single-trace" title="讲义插图 · step 125 · 一张图也能问很多种问题"><img src="assets/trace/cs336-17-s125.webp" width="2512" height="1158" alt="讲义插图 · llava_onevision 第 174 行 · 一张图也能问很多种问题。圆环把通用问题、文档图表与屏幕、识字、数学推理和语言等任务分开。右边的长清单说明每个扇区还得由许多具体数据集填起来。" /></figure>
<span>一张图也能问很多种问题 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=125" title="在斯坦福讲义中查看 step 125，编号从 0 起">step 125 · L174</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2500" title="从 41:40 打开原片（新标签页，原站可能有声音）" aria-label="从 41:40 打开原片（新标签页，原站可能有声音）"><time>41:40</time></a> · 单图 3.2M 任务分布</span></div></header>
<div>
<h4 id="one-single-title">一张图也能问很多种问题</h4>
<p>圆环把通用问题、文档图表与屏幕、识字、数学推理和语言等任务分开。右边的长清单说明每个扇区还得由许多具体数据集填起来。</p>
</div>
</div>
</div>
</section>

这里也很直接地借 GPT-4 系列模型做蒸馏来追求好成绩。讲者觉得不算理想，不过没有人工标注预算时就会这么做。现在单图、多图、视频都有了，组成部分特别多。有些任务非常具体，给两张图，请你找不同。他说先记着这一点，一会儿再回来。

<section class="lecture-slide rag-ppt" id="one-mix" aria-labelledby="one-mix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-mix-trace" title="讲义插图 · step 126 · 换了一张圆环，也换了分母"><img src="assets/trace/cs336-17-s126.webp" width="2456" height="1049" alt="讲义插图 · llava_onevision 第 175 行 · 换了一张圆环，也换了分母。这里按单图、多图、视频分组。红色多图部分能找到找不同之类的任务。不能把上一张图中某类任务的百分比，直接套到这 160 万条上。" /></figure>
<span>换了一张圆环，也换了分母 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=126" title="在斯坦福讲义中查看 step 126，编号从 0 起">step 126 · L175</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2540" title="从 42:20 打开原片（新标签页，原站可能有声音）" aria-label="从 42:20 打开原片（新标签页，原站可能有声音）"><time>42:20</time></a> · OneVision 1.6M 混合数据</span></div></header>
<div>
<h4 id="one-mix-title">换了一张圆环，也换了分母</h4>
<p>这里按单图、多图、视频分组。红色多图部分能找到找不同之类的任务。不能把上一张图中某类任务的百分比，直接套到这 160 万条上。</p>
</div>
</div>
</div>
</section>

### 42:36–43:30　为什么两步变三步？

训练仍从对齐开始，第一步只训练投影器，也就是适配器。接下来两步改为训练整个模型。刚才还只讲两步，现在为什么是三步？讲者说，未必有一个多么根本的理论理由。中间一步更偏向用高质量数据补知识，最后一步更像将来真要做的下游任务。

<section class="lecture-slide rag-ppt" id="one-train" aria-labelledby="one-train-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-train-trace" title="讲义插图 · step 129 · 三段训练，表里却有四列"><img src="assets/trace/cs336-17-s129.webp" width="2213" height="1216" alt="讲义插图 · llava_onevision 第 179 行 · 三段训练，表里却有四列。表头叫 1、1.5、2；最后一段又分单图与混合训练。先看可训练模块：仅投影器，接着全模型。数据行是 558K、4M、3.2M、1.6M；不要把开头的 558K 换成初代 LLaVA 的 595K。" /></figure>
<span>三段训练，表里却有四列 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=129" title="在斯坦福讲义中查看 step 129，编号从 0 起">step 129 · L179</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）" aria-label="从 43:00 打开原片（新标签页，原站可能有声音）"><time>43:00</time></a> · 三个阶段与可训练参数表</span></div></header>
<div>
<h4 id="one-train-title">三段训练，表里却有四列</h4>
<p>表头叫 1、1.5、2；最后一段又分单图与混合训练。先看可训练模块：仅投影器，接着全模型。数据行是 558K、4M、3.2M、1.6M；不要把开头的 558K 换成初代 LLaVA 的 595K。</p>
</div>
</div>
</div>
</section>

### 43:30–44:09　两张图拼成一道题，会读还得会算

有件事他们觉得很有意思：不同输入形式之间能发生迁移。比如示意图、统计图一类的任务，按讲者描述，训练里是单图，并没做过把一张表和另一张图摆在一起问的这种组合。测试时，一张给表格，一张给图形，模型却能把两边联系起来聊。

<section class="lecture-slide rag-ppt" id="sector" aria-labelledby="sector-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sector-trace" title="讲义插图 · step 132 · 读出两个条件，别顺手接受最后一行"><img src="assets/trace/cs336-17-s132.webp" width="1883" height="1044" alt="讲义插图 · llava_onevision 第 183 行 · 读出两个条件，别顺手接受最后一行。左边半径 11、圆心角 40°，右边 Allstate 每单位面积 63。模型选对了公式与价格，但它写出的面积 38.01 和末尾 2,386.03 美元都经不起复算。" /></figure>
<span>读出两个条件，别顺手接受最后一行 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=132" title="在斯坦福讲义中查看 step 132，编号从 0 起">step 132 · L183</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2630" title="从 43:50 打开原片（新标签页，原站可能有声音）" aria-label="从 43:50 打开原片（新标签页，原站可能有声音）"><time>43:50</time></a> · 扇形和保险价目表</span></div></header>
<div>
<h4 id="sector-title">读出两个条件，别顺手接受最后一行</h4>
<p>左边半径 11、圆心角 40°，右边 Allstate 每单位面积 63。模型选对了公式与价格，但它写出的面积 38.01 和末尾 2,386.03 美元都经不起复算。</p>
</div>
</div>
</div>
</section>

<details><summary>编者复算：哪一步开始出错？</summary>

扇形占圆的九分之一，面积是 $121\pi/9\approx42.23697$。按题面保留两位，先取 42.24，再乘 63 得 **2,661.12** 美元；若保留全精度到最后才舍入，则是 2,660.93 美元。即使沿用图里的 38.01，乘 63 也该是 2,394.63。讲者在说明可以跨图取信息，没在课堂上核这道乘法。[自己分两张卡验算](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=two-cards)

</details>

### 44:09–45:29　一系列屏幕，或一段带圈的视频

再看一种组合：单张图上学过 OCR，从多张图中学过关系推理，能不能把两件事合起来？给它一串界面截图，它能描述截图之间发生了什么。这对做图形界面的智能体很有用。

<section class="lecture-slide rag-ppt" id="ui-steps" aria-labelledby="ui-steps-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ui-steps-trace" title="讲义插图 · step 134 · 四张截图之间有三次变化"><img src="assets/trace/cs336-17-s134.webp" width="1545" height="1485" alt="讲义插图 · llava_onevision 第 185 行 · 四张截图之间有三次变化。从应用商店搜索页，到键入查询、进入应用详情，再到启动画面。任务要求从相邻画面推测操作。生成一段描述，并不代表模型实际按过按钮。" /></figure>
<span>四张截图之间有三次变化 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=134" title="在斯坦福讲义中查看 step 134，编号从 0 起">step 134 · L185</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2670" title="从 44:30 打开原片（新标签页，原站可能有声音）" aria-label="从 44:30 打开原片（新标签页，原站可能有声音）"><time>44:30</time></a> · 四张手机画面和动作说明</span></div></header>
<div>
<h4 id="ui-steps-title">四张截图之间有三次变化</h4>
<p>从应用商店搜索页，到键入查询、进入应用详情，再到启动画面。任务要求从相邻画面推测操作。生成一段描述，并不代表模型实际按过按钮。</p>
</div>
</div>
</div>
</section>

还有一种叫视觉提示。你在图片里画个圈，圈本身就是图片的一部分，意思却是“请针对这里做点什么”。他们只在单图里给过这类提示，现在换成视频，要求描述被标出的球员，那位球员已经跨过好几帧了。

<section class="lecture-slide rag-ppt" id="player" aria-labelledby="player-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="player-trace" title="讲义插图 · step 136 · 提示位置会跟着画面移动"><img src="assets/trace/cs336-17-s136.webp" width="1190" height="1624" alt="讲义插图 · llava_onevision 第 187 行 · 提示位置会跟着画面移动。从上往下看，标记在不同帧中指向同一位球员。只在某一帧找一个圈不够，还得把随后的位置和动作联系起来。" /></figure>
<span>提示位置会跟着画面移动 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=136" title="在斯坦福讲义中查看 step 136，编号从 0 起">step 136 · L187</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2690" title="从 44:50 打开原片（新标签页，原站可能有声音）" aria-label="从 44:50 打开原片（新标签页，原站可能有声音）"><time>44:50</time></a> · 球场与被标出的球员</span></div></header>
<div>
<h4 id="player-title">提示位置会跟着画面移动</h4>
<p>从上往下看，标记在不同帧中指向同一位球员。只在某一帧找一个圈不够，还得把随后的位置和动作联系起来。</p>
</div>
</div>
</div>
</section>

初看这些数据，你可能觉得每种任务都是冲着它专门做的，那不就是监督学习吗？不过任务足够多以后，似乎确实有些能力能组合起来。讲者觉得这是件让人安心的事。

### 45:29–46:01　哪一部分最费功夫？

回头看，结构很标准：视觉编码器、投影器、语言模型。花大力气的地方是数据整理，尤其大量合成的、针对任务的数据。讲者很欣赏 LLaVA 系列的一点，是除了权重还发布了数据，比较便于别人复做和研究。

<section class="lecture-slide rag-ppt" id="one-summary" aria-labelledby="one-summary-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-summary-trace" title="讲义选段 · step 139 · 把部件清单和训练任务对着读"><img src="assets/trace/cs336-17-s139.webp" width="1728" height="360" alt="讲义选段 · llava_onevision 第 191 行 · 把部件清单和训练任务对着读。同一套连接方式，能拿到哪些训练问题、这些问题能否组合，很大程度上决定了能检验什么。三个展示案例不是对整套测试集的正确率保证，公开获取也不等于所有上游样本都可再发布。" /></figure>
<span>把部件清单和训练任务对着读 · llava_onevision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=139" title="在斯坦福讲义中查看 step 139，编号从 0 起">step 139 · L191</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2740" title="从 45:40 打开原片（新标签页，原站可能有声音）" aria-label="从 45:40 打开原片（新标签页，原站可能有声音）"><time>45:40</time></a> · 数据策划一行</span></div></header>
<div>
<h4 id="one-summary-title">把部件清单和训练任务对着读</h4>
<p>同一套连接方式，能拿到哪些训练问题、这些问题能否组合，很大程度上决定了能检验什么。三个展示案例不是对整套测试集的正确率保证，公开获取也不等于所有上游样本都可再发布。</p>
</div>
</div>
</div>
</section>

## Qwen：先压成固定长度，再把长度还给图像

### 46:01–47:14　两百五十六个位置，从哪里来？

Qwen 也在 2023 年开始做这一批多模态模型。第一版叫 Qwen-VL。大家应该能看出套路了，我走快一点。视觉端用 OpenCLIP 的编码器，也就是前面说的开放复做路线。适配器这次是一层交叉注意力，带二维位置嵌入，把结果变成固定的 256 个位置。

<section class="lecture-slide rag-ppt" id="queries" aria-labelledby="queries-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="queries-trace" title="讲义选段 · step 147 · 谁向谁发出查询？"><img src="assets/trace/cs336-17-s147.webp" width="1728" height="468" alt="讲义选段 · qwen_vl 第 200 行 · 谁向谁发出查询？。学习出来的一组查询向量去读图像特征，查询的数目固定，输出长度也就固定。这里保留讲义源码中的尖括号；屏幕上恰好是这些符号不见了。" /></figure>
<span>谁向谁发出查询？ · qwen_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=147" title="在斯坦福讲义中查看 step 147，编号从 0 起">step 147 · L200</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）" aria-label="从 47:00 打开原片（新标签页，原站可能有声音）"><time>47:00</time></a> · 特殊标记一行在投影上显示不全</span></div></header>
<div>
<h4 id="queries-title">谁向谁发出查询？</h4>
<p>学习出来的一组查询向量去读图像特征，查询的数目固定，输出长度也就固定。这里保留讲义源码中的尖括号；屏幕上恰好是这些符号不见了。</p>
</div>
</div>
</div>
</section>

不太灵活，对吧？后面就会改。不过这一代的视觉编码器本身也不怎么动态。诶，这里像是被截掉了。还有几个特别的标记：`<img>` 标图像，`<box>` 标框，`<ref>` 用来指称所说的东西。讲者打趣，拿 HTML 当幻灯片就会碰上这种事。

<section class="lecture-slide rag-ppt" id="tokens-missing" aria-labelledby="tokens-missing-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tokens-missing-original" title="课堂截图 · 47:00 · 源码里的三个标记，在投影上只剩分隔符"><img src="assets/screen/cs336-17-t2820.webp" width="1920" height="1080" alt="47:00 课堂截图：源码里的三个标记，在投影上只剩分隔符。看黄色的第 201 行。Special tokens 后面能见到逗号，却读不到讲者正在解释的三个标记。与上面保留尖括号的讲义选段对照，就能看出是页面显示漏了字，不是模型没有这些标记。" /></figure>
<span>源码里的三个标记，在投影上只剩分隔符</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）" aria-label="从 47:00 打开原片（新标签页，原站可能有声音）"><time>47:00</time></a></div></header>
<div>
<h4 id="tokens-missing-title">源码里的三个标记，在投影上只剩分隔符</h4>
<p>看黄色的第 201 行。Special tokens 后面能见到逗号，却读不到讲者正在解释的三个标记。与上面保留尖括号的讲义选段对照，就能看出是页面显示漏了字，不是模型没有这些标记。</p>
</div>
</div>
</div>
</section>

> **编注**　讲义第 199 行写作 ViT-bigC。Qwen-VL v3 模型部分与附录配置表写的是 OpenCLIP 的 **ViT-bigG**。输入从 224 边长到 448，视觉序列由 256 到 1,024；可学习查询仍是 256 个。不能把读出长度当成原图只切出了这么多块。

### 47:14–47:51　也叫预训练，冻结位置却换了

这里也分三段。第一段管它叫预训练，可不是从随机权重开始。大规模、质量参差一些的数据先上，语言模型冻结，视觉编码器和适配器一起学。这跟刚才 LLaVA 的开头不一样：现在视觉端已经在动。

<section class="lecture-slide rag-ppt" id="qwen-stages" aria-labelledby="qwen-stages-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="qwen-stages-trace" title="讲义插图 · step 150 · 从左到右追踪同一个模块"><img src="assets/trace/cs336-17-s150.webp" width="2427" height="1064" alt="讲义插图 · qwen_vl 第 204 行 · 从左到右追踪同一个模块。第一列语言模型不更新，视觉端与交叉注意力更新；第二列三者都更新；第三列视觉端停住，另外两块继续学。读阶段名称之前，先看各格子上的训练或冻结符号。" /></figure>
<span>从左到右追踪同一个模块 · qwen_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=150" title="在斯坦福讲义中查看 step 150，编号从 0 起">step 150 · L204</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2860" title="从 47:40 打开原片（新标签页，原站可能有声音）" aria-label="从 47:40 打开原片（新标签页，原站可能有声音）"><time>47:40</time></a> · 三列训练路线</span></div></header>
<div>
<h4 id="qwen-stages-title">从左到右追踪同一个模块</h4>
<p>第一列语言模型不更新，视觉端与交叉注意力更新；第二列三者都更新；第三列视觉端停住，另外两块继续学。读阶段名称之前，先看各格子上的训练或冻结符号。</p>
</div>
</div>
</div>
</section>

### 47:51–48:27　从十四亿对，到有任务的图文

这张表列了第一阶段用到的一些数据集。规模是十四亿个例子。

<section class="lecture-slide rag-ppt" id="qwen-data" aria-labelledby="qwen-data-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="qwen-data-trace" title="讲义插图 · step 152 · 先分清哪一列才进入训练"><img src="assets/trace/cs336-17-s152.webp" width="1190" height="794" alt="讲义插图 · qwen_vl 第 206 行 · 先分清哪一列才进入训练。最后一行用约数写成 5B 到 1.4B，保留 28%。各个子集的保留率相差很大，不能把 28% 当成所有行统一抽样的概率。" /></figure>
<span>先分清哪一列才进入训练 · qwen_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=152" title="在斯坦福讲义中查看 step 152，编号从 0 起">step 152 · L206</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a> · 原量与清理后两栏</span></div></header>
<div>
<h4 id="qwen-data-title">先分清哪一列才进入训练</h4>
<p>最后一行用约数写成 5B 到 1.4B，保留 28%。各个子集的保留率相差很大，不能把 28% 当成所有行统一抽样的概率。</p>
</div>
</div>
</div>
</section>

第二段换更高质量、针对任务的数据，图像分辨率也提高。熟悉的视觉问答、图表问题又出现了。这一段所有参数都训练。最后一段用指令微调数据，冻结视觉编码器，训练适配器与语言模型。

<section class="lecture-slide rag-ppt" id="qwen-tasks" aria-labelledby="qwen-tasks-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="qwen-tasks-trace" title="讲义插图 · step 154 · 最后一行为什么没有图像？"><img src="assets/trace/cs336-17-s154.webp" width="1962" height="734" alt="讲义插图 · qwen_vl 第 208 行 · 最后一行为什么没有图像？。除了描述、回答、指物定位和 OCR，表里还列出纯文字自回归任务。扩展视觉能力的时候，仍希望保住原有的语言能力。" /></figure>
<span>最后一行为什么没有图像？ · qwen_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=154" title="在斯坦福讲义中查看 step 154，编号从 0 起">step 154 · L208</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2890" title="从 48:10 打开原片（新标签页，原站可能有声音）" aria-label="从 48:10 打开原片（新标签页，原站可能有声音）"><time>48:10</time></a> · 第二阶段的任务表</span></div></header>
<div>
<h4 id="qwen-tasks-title">最后一行为什么没有图像？</h4>
<p>除了描述、回答、指物定位和 OCR，表里还列出纯文字自回归任务。扩展视觉能力的时候，仍希望保住原有的语言能力。</p>
</div>
</div>
</div>
</section>

### 48:27–49:16　给你一堆人物，能把指定的两个找出来吗？

看几个例子。这是 Qwen，当然也有中文。他们希望这个视觉模型能把语言模型原有的能力包进来。既然语言模型会写代码，视觉模型也得会，比如从图里的代码找问题。

<section class="lecture-slide rag-ppt" id="boxes" aria-labelledby="boxes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="boxes-trace" title="讲义插图 · step 156 · 答案里带坐标，为什么仍算文字输出？"><img src="assets/trace/cs336-17-s156.webp" width="2089" height="1404" alt="讲义插图 · qwen_vl 第 211 行 · 答案里带坐标，为什么仍算文字输出？。中间下方先给拥挤的图片，再把答出的框坐标画回原图。左下从代码截图找错，右上比较城市，右下识别长段文字。界面把框画出来，不意味着模型重画了照片。" /></figure>
<span>答案里带坐标，为什么仍算文字输出？ · qwen_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=156" title="在斯坦福讲义中查看 step 156，编号从 0 起">step 156 · L211</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）" aria-label="从 49:00 打开原片（新标签页，原站可能有声音）"><time>49:00</time></a> · 代码、楼层、人物和两座城市</span></div></header>
<div>
<h4 id="boxes-title">答案里带坐标，为什么仍算文字输出？</h4>
<p>中间下方先给拥挤的图片，再把答出的框坐标画回原图。左下从代码截图找错，右上比较城市，右下识别长段文字。界面把框画出来，不意味着模型重画了照片。</p>
</div>
</div>
</div>
</section>

中间那张不知道大家看不看得清，问能不能找出蜘蛛侠和绿巨人。它能输出边界框。注意，真正输出的不是一张新图，是框的位置。还可以做 OCR，可以拿两张图作比较，等等。

### 49:16–50:13　一条小公式和一整页博客为什么不该占一样长？

再看 Qwen2-VL。讲者说换了较大的视觉编码器，更值得看的是开始做动态分辨率。想想从 LLaVA 到 OneVision 时遇到的问题：图像尺寸各不相同，特别是一旦要做视频，就很难把每一张都限定为同样的长度。

<section class="lecture-slide rag-ppt" id="native" aria-labelledby="native-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="native-trace" title="讲义插图 · step 162 · 横着数的是视觉内容，不是文件个数"><img src="assets/trace/cs336-17-s162.webp" width="2239" height="1503" alt="讲义插图 · qwen2_vl 第 218 行 · 横着数的是视觉内容，不是文件个数。图中网页标 11,427 格，小公式只标 8 格，另一张照片 1,125 格，视频 2,208 格。第一幅长图高 8,204、宽 1,092；把两边各除以 28，得到 293 × 39。这个数法还没算边界标记。" /></figure>
<span>横着数的是视觉内容，不是文件个数 · qwen2_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=162" title="在斯坦福讲义中查看 step 162，编号从 0 起">step 162 · L218</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=2990" title="从 49:50 打开原片（新标签页，原站可能有声音）" aria-label="从 49:50 打开原片（新标签页，原站可能有声音）"><time>49:50</time></a> · 长网页、小公式、风景和视频</span></div></header>
<div>
<h4 id="native-title">横着数的是视觉内容，不是文件个数</h4>
<p>图中网页标 11,427 格，小公式只标 8 格，另一张照片 1,125 格，视频 2,208 格。第一幅长图高 8,204、宽 1,092；把两边各除以 28，得到 293 × 39。这个数法还没算边界标记。</p>
</div>
</div>
</div>
</section>

看这里，一张很大的图可能对应一万一千多个 token，旁边这条小公式只要八个。同样都是“一张图”，让它们各用合适的长度就好。

> **编注**　“较大”不能直接理解为比初代 Qwen-VL 的视觉塔更大。初代报告表 1 给的是 1.9B；Qwen2-VL 表 1 的三个语言模型规格共享 675M 的 ViT。

### 50:13–50:59　二乘二合并，为什么讲义上是 66？

讲者拿前面的 AnyRes 作类比。想象 224 × 224 的图像区域交给 ViT，以 14 为块边长。50:30 的抽样还短暂回到了初代的编码器说明。他提到 OpenCLIP 的起点，接着说这套模型还会微调。为了缩短上下文，把每个 2 × 2 邻域压成一个，最后他说得到 66 个 token。视频则每秒抽两帧，整段用到一万六千个左右就封顶。

<section class="lecture-slide rag-ppt" id="merge" aria-labelledby="merge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="merge-trace" title="讲义选段 · step 164 · 64 是网格数，66 是带首尾的长度"><img src="assets/trace/cs336-17-s164.webp" width="1728" height="306" alt="讲义选段 · qwen2_vl 第 220 行 · 64 是网格数，66 是带首尾的长度。224 ÷ 14 得到每边 16 格，四格并成一格后是 8 × 8 = 64。Qwen2-VL 原文另在整张图的视觉序列前后各放一个标记，64 + 2 = 66。不要每合并四格就加两个标记。" /></figure>
<span>64 是网格数，66 是带首尾的长度 · qwen2_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=164" title="在斯坦福讲义中查看 step 164，编号从 0 起">step 164 · L220</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3040" title="从 50:40 打开原片（新标签页，原站可能有声音）" aria-label="从 50:40 打开原片（新标签页，原站可能有声音）"><time>50:40</time></a> · 2 × 2 与 66 一行</span></div></header>
<div>
<h4 id="merge-title">64 是网格数，66 是带首尾的长度</h4>
<p>224 ÷ 14 得到每边 16 格，四格并成一格后是 8 × 8 = 64。Qwen2-VL 原文另在整张图的视觉序列前后各放一个标记，64 + 2 = 66。不要每合并四格就加两个标记。</p>
</div>
</div>
</div>
</section>

> **编注**　Qwen2-VL v2 §2.1 用一张 224 × 224 的图举例，明确写了 `<|vision_start|>` 和 `<|vision_end|>`。这是原文补充，不是课堂另讲过的加法。其动态网格不要求每张大图先拆成固定的 224 方图。视频还用时间深度为 2 的三维卷积；训练中每段视频的额度写作 16,384，不能拿 66 直接乘抽帧数。[逐步数出 64 和 66](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=grid-merge)

### 50:59–52:17　问题回来了：离我两格，是往右、往下，还是过了两帧？

还记得刚才问位置嵌入的同学吗？这次真的换了。用的是多模态旋转位置嵌入，简称 M-RoPE。回想 RoPE，把两个向量按位置旋转，它们内积里的位置效应取决于相对距离。文字里只要数中间隔多少个 token 就够了。

<section class="lecture-slide rag-ppt" id="three-axes" aria-labelledby="three-axes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="three-axes-trace" title="讲义插图 · step 167 · 同一帧内改变行列，下一帧再推时间"><img src="assets/trace/cs336-17-s167.webp" width="2121" height="632" alt="讲义插图 · qwen2_vl 第 224 行 · 同一帧内改变行列，下一帧再推时间。左边同一帧中的小块共享时间索引，空间索引却不同；文字段用同步递增的三项。右边把三个轴分给旋转的不同分量，不是把每个图块复制成三份。" /></figure>
<span>同一帧内改变行列，下一帧再推时间 · qwen2_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=167" title="在斯坦福讲义中查看 step 167，编号从 0 起">step 167 · L224</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3100" title="从 51:40 打开原片（新标签页，原站可能有声音）" aria-label="从 51:40 打开原片（新标签页，原站可能有声音）"><time>51:40</time></a> · 戴帽小狗与三轴位置</span></div></header>
<div>
<h4 id="three-axes-title">同一帧内改变行列，下一帧再推时间</h4>
<p>左边同一帧中的小块共享时间索引，空间索引却不同；文字段用同步递增的三项。右边把三个轴分给旋转的不同分量，不是把每个图块复制成三份。</p>
</div>
</div>
</div>
</section>

现在每个位置、每一块都有一组三个坐标：高、宽、时间。各个轴分别做旋转，再把对应部分接起来。想法挺直接；不过下一版会发现，这样分配还不算理想。

### 52:17–52:50　初始化沿用哪一代？

讲者说到用 Qwen 初始化语言模型，口头型号有一处来回切换。按当前讲义，这里读 Qwen2。接着仍然是相似的三段训练。最后列了一串本领：能理解一些视频，能做数学题、写代码、调用函数，等等。

<section class="lecture-slide rag-ppt" id="q2-train" aria-labelledby="q2-train-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="q2-train-trace" title="讲义选段 · step 172 · 不要把上一代的 OpenCLIP 搬到这里"><img src="assets/trace/cs336-17-s172.webp" width="1728" height="414" alt="讲义选段 · qwen2_vl 第 230 行 · 不要把上一代的 OpenCLIP 搬到这里。Qwen2-VL v2 §2.2 与这组讲义文字一致：语言侧从 Qwen2 起步，视觉侧来自 DFN 的 ViT。先只训练视觉端，再全参训练，最后固定 ViT 做语言侧指令微调。" /></figure>
<span>不要把上一代的 OpenCLIP 搬到这里 · qwen2_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=172" title="在斯坦福讲义中查看 step 172，编号从 0 起">step 172 · L230</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3150" title="从 52:30 打开原片（新标签页，原站可能有声音）" aria-label="从 52:30 打开原片（新标签页，原站可能有声音）"><time>52:30</time></a> · 三阶段全部展开</span></div></header>
<div>
<h4 id="q2-train-title">不要把上一代的 OpenCLIP 搬到这里</h4>
<p>Qwen2-VL v2 §2.2 与这组讲义文字一致：语言侧从 Qwen2 起步，视觉侧来自 DFN 的 ViT。先只训练视觉端，再全参训练，最后固定 ViT 做语言侧指令微调。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="q2-examples" aria-labelledby="q2-examples-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="q2-examples-trace" title="讲义插图 · step 174 · 同一个入口，答案可能完全不同"><img src="assets/trace/cs336-17-s174.webp" width="2229" height="1338" alt="讲义插图 · qwen2_vl 第 233 行 · 同一个入口，答案可能完全不同。从画面读出公式、读多语文档、看视频、给出函数调用，要求模型保留的线索不一样。示例说明任务形式，不是各项正确率。" /></figure>
<span>同一个入口，答案可能完全不同 · qwen2_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=174" title="在斯坦福讲义中查看 step 174，编号从 0 起">step 174 · L233</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3160" title="从 52:40 打开原片（新标签页，原站可能有声音）" aria-label="从 52:40 打开原片（新标签页，原站可能有声音）"><time>52:40</time></a> · 放射状任务图</span></div></header>
<div>
<h4 id="q2-examples-title">同一个入口，答案可能完全不同</h4>
<p>从画面读出公式、读多语文档、看视频、给出函数调用，要求模型保留的线索不一样。示例说明任务形式，不是各项正确率。</p>
</div>
</div>
</div>
</section>

## Qwen3：同样三根轴，改一改频率分配

### 52:50–54:00　图差不多，细节却会影响效果

下面很快看一下 Qwen3-VL。这个报告是上一年的。你看，还是很像的结构图，算不上翻天覆地的改造，但这些变化很可能影响质量。我先列几项，一会儿再回头看图。

<section class="lecture-slide rag-ppt" id="q3-map" aria-labelledby="q3-map-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="q3-map-trace" title="讲义插图 · step 179 · 记住两处，稍后会放大看"><img src="assets/trace/cs336-17-s179.webp" width="2018" height="1261" alt="讲义插图 · qwen3_vl 第 238 行 · 记住两处，稍后会放大看。视频那一串小格旁有文字时间。右边虚线框还有几根从视觉塔不同深度接入语言层的线。前者解决何时发生，后者改变视觉信息从哪里进入。" /></figure>
<span>记住两处，稍后会放大看 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=179" title="在斯坦福讲义中查看 step 179，编号从 0 起">step 179 · L238</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3190" title="从 53:10 打开原片（新标签页，原站可能有声音）" aria-label="从 53:10 打开原片（新标签页，原站可能有声音）"><time>53:10</time></a> · 橙色主干与右侧小框</span></div></header>
<div>
<h4 id="q3-map-title">记住两处，稍后会放大看</h4>
<p>视频那一串小格旁有文字时间。右边虚线框还有几根从视觉塔不同深度接入语言层的线。前者解决何时发生，后者改变视觉信息从哪里进入。</p>
</div>
</div>
</div>
</section>

语言端换成 Qwen3，有稠密模型，也有混合专家模型。讲者认为基座本身很强，对最后的模型帮助很大。另一个投入很深的方向是长上下文，上限到 256K。处理长视频时，这件事就很要紧。视觉端用 SigLIP 2，讲者把它介绍成在兼容原架构的前提下改进的版本。

### 54:00–54:59　不是重排视频帧，而是重排旋转分量

以前怎么把时间、宽度、高度分给各个维度？先切一整段给时间，再一整段给宽度，再给高度。可是 RoPE 的不同分量分别对应不同频率。这样一分，可能某个轴全是很慢的频率，另一个轴全是很快的频率。

<section class="lecture-slide rag-ppt" id="interleave" aria-labelledby="interleave-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="interleave-trace" title="讲义选段 · step 186 · 把三根轴都摊到高低频上"><img src="assets/trace/cs336-17-s186.webp" width="1728" height="414" alt="讲义选段 · qwen3_vl 第 247 行 · 把三根轴都摊到高低频上。讲义用 t、w、h 表示时间、宽度、高度。比较成段排列和轮流排列：每根轴仍拿到若干分量，但在频率表上覆盖的区间不同。字母序是简图，不是模型权重的逐维清单。" /></figure>
<span>把三根轴都摊到高低频上 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=186" title="在斯坦福讲义中查看 step 186，编号从 0 起">step 186 · L247</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a> · 两种轴排列写在同一行</span></div></header>
<div>
<h4 id="interleave-title">把三根轴都摊到高低频上</h4>
<p>讲义用 t、w、h 表示时间、宽度、高度。比较成段排列和轮流排列：每根轴仍拿到若干分量，但在频率表上覆盖的区间不同。字母序是简图，不是模型权重的逐维清单。</p>
</div>
</div>
</div>
</section>

他们就把这些分量穿插起来。于是每根轴都能接触到高频，也能接触到低频。讲者用时间可能全低、某个空间轴可能全高来举例，说明的是偏在一端的问题，并非在给出固定的频带次序。

### 54:59–56:05　“两秒之后”怎样变成可以直接指给模型看的东西？

还有一个改变是明确写出视频时间。讲者想回头指图，先翻到了上一代，随即发现找错了。55:10 的抽样是 Qwen2，55:20 已回到[Qwen3 那幅结构图](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=q3-map)。他说这里字恐怕太小，大家仔细看。

以前的时间是隐含的：帧放在不同位置，位置编码就带来时间的区别。现在把“零秒”这样的时间也写成 token，模型能读到一个明说的时间。为什么有用？大概是因为你可以在问题里直接指它，比如问“两秒之后发生了什么”。

<section class="lecture-slide rag-ppt" id="timestamps" aria-labelledby="timestamps-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="timestamps-trace" title="讲义选段 · step 187 · 帧在第几格，和时间写成什么，是两回事"><img src="assets/trace/cs336-17-s187.webp" width="1728" height="360" alt="讲义选段 · qwen3_vl 第 248 行 · 帧在第几格，和时间写成什么，是两回事。论文 §2.3 举的是在一组视频位置前放表示时间的文字串。它会占上下文，不保证在分词器里恰好只占一格。下一行转向另一笔账：长样本在损失里占多少分量。" /></figure>
<span>帧在第几格，和时间写成什么，是两回事 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=187" title="在斯坦福讲义中查看 step 187，编号从 0 起">step 187 · L248</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3380" title="从 56:20 打开原片（新标签页，原站可能有声音）" aria-label="从 56:20 打开原片（新标签页，原站可能有声音）"><time>56:20</time></a> · 时间戳和下一条损失说明同屏</span></div></header>
<div>
<h4 id="timestamps-title">帧在第几格，和时间写成什么，是两回事</h4>
<p>论文 §2.3 举的是在一组视频位置前放表示时间的文字串。它会占上下文，不保证在分词器里恰好只占一格。下一行转向另一笔账：长样本在损失里占多少分量。</p>
</div>
</div>
</div>
</section>

### 56:05–56:46　长视频会不会把短例子的声音淹掉？

还用了一种按平方根归一化的逐 token 损失。视频例子可能很长，单图例子却很短。如果把每个计分位置都看得同样重，视频就有可能压过其他例子。讲者特别说，细节并不很清楚；他理解为按样本长度的平方根作某种归一化，以减轻特别长的样本的影响。

> **编注**　报告引言说明从按样本计的损失改为平方根归一化的逐位置损失。仅凭这一句，不能推出“整段视频的输入长度就是分母”，也不能推断每个视觉位置都要预测。[先比较两种明确的计分规则](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=loss-weight)

### 56:46–57:54　为什么只取视觉塔最上面一层？

最后一个有趣的地方是适配器。回忆一下，最早那个 LLaVA 是线性投影，后来是 MLP，再看到过交叉注意力。现在是 DeepStack 一类的办法。视觉编码器本来就算出一层又一层的嵌入，既然有了，能不能直接加进语言模型的残差流里？

<section class="lecture-slide rag-ppt" id="deep-stack" aria-labelledby="deep-stack-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="deep-stack-trace" title="讲义选段 · step 190 · 输入层不再是唯一的门"><img src="assets/trace/cs336-17-s190.webp" width="1728" height="306" alt="讲义选段 · qwen3_vl 第 252 行 · 输入层不再是唯一的门。57:20 的预览又回到结构图右边的虚线框。Qwen3-VL §2.2 说，从 ViT 三个深度取出特征，经各自的合并模块，分别加到语言模型前三层相应的隐藏状态中。" /></figure>
<span>输入层不再是唯一的门 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=190" title="在斯坦福讲义中查看 step 190，编号从 0 起">step 190 · L252</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）" aria-label="从 57:00 打开原片（新标签页，原站可能有声音）"><time>57:00</time></a> · 跨层融合与文献一行</span></div></header>
<div>
<h4 id="deep-stack-title">输入层不再是唯一的门</h4>
<p>57:20 的预览又回到结构图右边的虚线框。Qwen3-VL §2.2 说，从 ViT 三个深度取出特征，经各自的合并模块，分别加到语言模型前三层相应的隐藏状态中。</p>
</div>
</div>
</div>
</section>

这样就比单纯把视觉端当成黑箱、让它吐一串向量接在最前面融合得更深。

> **编注**　57:03 的口头团队归属和讲义链接不一致。讲义与 Qwen3-VL 报告都指向 Meng 等人 2024 年的 DeepStack；报告也区分了早先多尺度输入与本次取 ViT 中间层的做法。

### 57:54–58:43　预训练有四段，后训练还有三段

现在训练流水线已经相当复杂。先是预训练，里面分四段。第一步先训适配部分，接着是三段越来越长的序列，从 8K 到 32K，再到 256K。大部分训练 token 花在中间两段。后训练又有三件事：在长推理链数据上做监督微调、知识蒸馏，再做一些强化学习。

<section class="lecture-slide rag-ppt" id="q3-budget" aria-labelledby="q3-budget-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="q3-budget-trace" title="讲义插图 · step 193 · 按行数是第二、三行，按编号则是 S1、S2"><img src="assets/trace/cs336-17-s193.webp" width="1874" height="453" alt="讲义插图 · qwen3_vl 第 256 行 · 按行数是第二、三行，按编号则是 S1、S2。S0 只训合并模块，用 67B 个 token；S1、S2 都约 1T，长度是 8,192、32,768；S3 长到 262,144，预算却是 100B。最长的序列不等于最大的训练总量。" /></figure>
<span>按行数是第二、三行，按编号则是 S1、S2 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=193" title="在斯坦福讲义中查看 step 193，编号从 0 起">step 193 · L256</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3500" title="从 58:20 打开原片（新标签页，原站可能有声音）" aria-label="从 58:20 打开原片（新标签页，原站可能有声音）"><time>58:20</time></a> · 四行预训练预算</span></div></header>
<div>
<h4 id="q3-budget-title">按行数是第二、三行，按编号则是 S1、S2</h4>
<p>S0 只训合并模块，用 67B 个 token；S1、S2 都约 1T，长度是 8,192、32,768；S3 长到 262,144，预算却是 100B。最长的序列不等于最大的训练总量。</p>
</div>
</div>
</div>
</section>

> **编注**　讲者用“都先训适配器”串联几代模型；前面初代 Qwen-VL 首段还训练视觉端，不能据这句省略。后训练这里只列出环节，没有展开奖励或采样算法。

### 58:43–59:21　成绩表里的粗体该横着看

讲到这里已经很像一篇系统论文了。前面挑出了几个核心新想法，还有大量细节各不相同。最后看成绩，跟 Gemini、GPT-5、Opus 4.1 这些闭源模型放在一张表里。讲者让大家逐行找最好的粗体数字，由此说明 Qwen 系列很有竞争力。

<section class="lecture-slide rag-ppt" id="q3-table" aria-labelledby="q3-table-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="q3-table-trace" title="讲义插图 · step 195 · 有粗体，也有下划线"><img src="assets/trace/cs336-17-s195.webp" width="1190" height="1607" alt="讲义插图 · qwen3_vl 第 259 行 · 有粗体，也有下划线。原报告表 2 的两种标记分属推理和非推理两组。例如 MMMU 行，推理组粗体是 84.2，非推理组下划线是 80.9。别拿整栏的粗体个数当作一个统一测验成绩。" /></figure>
<span>有粗体，也有下划线 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=195" title="在斯坦福讲义中查看 step 195，编号从 0 起">step 195 · L259</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=3540" title="从 59:00 打开原片（新标签页，原站可能有声音）" aria-label="从 59:00 打开原片（新标签页，原站可能有声音）"><time>59:00</time></a> · 结果表的上半部</span></div></header>
<div>
<h4 id="q3-table-title">有粗体，也有下划线</h4>
<p>原报告表 2 的两种标记分属推理和非推理两组。例如 MMMU 行，推理组粗体是 84.2，非推理组下划线是 80.9。别拿整栏的粗体个数当作一个统一测验成绩。</p>
</div>
</div>
</div>
</section>

## 现场追问：会看、会生成、会对齐，是哪一件事？

<section id="video-ask" tabindex="-1" aria-label="要不要输出一段视频，由谁决定？">

### 59:21–60:41　要不要输出一段视频，由谁决定？

**提问**　59:25 起有一段未能辨认，讲者在 59:54 左右复述：视频生成怎么办，怎么知道该给视频还是文字？

**讲者**　首先，刚讲的这些模型不生成视频，也不生成图像。多模态发生在输入一侧，输出一直是文字。其次，除了强化学习以外，这里的大部分阶段是在逐个 token 给监督。数据里给的目标是什么，就照那个目标学。不是每写完一段描述都找另一个大模型做评委、看看描述得多好。到了强化学习，才可以换着试不同奖励。

> **编注**　这里说的是按目标位置给监督，不能反推所有输入位置都算损失。也不要跟[论文里用评委整合 ScienceQA 两个候选答案](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=judge-fork)混在一起。

</section>

<section id="loading" tabindex="-1" aria-label="从系统看，训练真的只多一座视觉塔吗？">

### 60:41–61:56　从系统看，训练真的只多一座视觉塔吗？

**提问**　能辨认的开头是：“从系统角度说，训练多模态模型比纯语言模型更难吗？”后半段没有可读字幕。

**讲者**　至少不会更容易。就像你提到的，数据集大了，视频光是把它加载进来就有可能成为瓶颈。之前我们讲语言模型，很少在数据加载上费口舌，因为相对便宜。现在必须算上这一步。原来的那些原则照样适用，得让加载和实际计算异步进行。

</section>

<section id="weight-ask" tabindex="-1" aria-label="视频位置多，训练权重就一定高吗？">

### 61:56–63:00　视频位置多，训练权重就一定高吗？

**讲者**　还有第二个问题……抱歉，能再说一下吗？

**补充提问**　62:01 的补充未能辨认。下面是讲者接着回答的内容。

**讲者**　对，图片和视频可能有更多 token，特别是视频。这是刚才谈归一化的一个原因，希望别因此就给视频更大的权重。你觉得它太重，可以把它往下调。前一两周讨论数据混合时说过，各种数据的权重可以按合适的方式选。

不过文字的总量也非常大。模型训练会用到几十万亿个 token。我不愿意直接说，多模态 token 的总数就远超文字。好，你们两位里好像这位先举手。

</section>

<section id="align-ask" tabindex="-1" aria-label="对齐的时候，语言模型自己已经学过语言了吗？">

### 63:00–64:00　对齐的时候，语言模型自己已经学过语言了吗？

**提问**　63:00 起的问题缺失。讲者在 63:23 复述，重点是：做这种对齐时，语言模型是不是预训练过的？

**讲者**　当然得预训练过。要不然这里说对齐就没什么意义了。现在是固定语言模型，训练一个适配器，把给定的图像编码器和给定的语言模型连起来。至于训多久，选一个 token 预算，比如六百七十亿，然后就按这个量训练。这里并没有一个自适应的“已经对齐”阈值。

> **编注**　这个数能在[刚才的 S0 行](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=q3-budget)找到。它既不是参数量，也不是所有模型应套用的通用门槛。

</section>

<section id="params-ask" tabindex="-1" aria-label="视觉端参数少，是因为它只看小块吗？">

### 64:00–65:14　视觉端参数少，是因为它只看小块吗？

**提问**　64:00 起原问题不清，按 64:32 的复述，同学在问视觉编码器的参数是不是少很多。

**讲者**　通常是。我找一下前面在哪里列的……不在这儿。一个简单的直觉是，图块很小，视觉编码器在某种意义上干的是比较局部的活儿，先弄清这些块。不是在一个小块上进行大量知识推理，很多能力还留在语言模型那一边。

</section>

<section id="units-ask" tabindex="-1" aria-label="回翻参数表：七百二十亿，还是七千二百万？">

### 65:14–66:13　回翻参数表：七百二十亿，还是七千二百万？

讲者继续往前翻，终于找到 LLaVA 那张表，先说语言模型是 72 billion。停了一下，发现自己正在看的数有点奇怪，随即改口说这个是 72 million。小得多的是投影器。他又说 ViT 通常不到十亿参数，最后仍把“处理比较局部”作为直观解释，准备继续往下。

> **编者读表**　65:30–66:00 的预览回到[OneVision 三阶段表](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=one-train)。同一行左端是 72.7B 语言模型这一档，首段可训练的投影器是 72.0M，后面全模型列是 73.2B。把 M 换成 B 会差一千倍；两列也都不是单独的 ViT。前面初代 Qwen-VL 的 1.9B 已说明“不足十亿”不是上界。ViT 的注意力还能跨图块读信息，“局部”是讲者的直觉，不是只能看本块的硬遮罩。

</section>

### 66:13–67:18　三代之间，哪些东西始终没变？

讲到 Qwen3，今天这一类视觉语言模型就先收住。讲者称它成绩很强。后几代 Qwen 在数据上做了很多工作，但关于具体配方和比例，公开的细节不多。想多看一点可以去看 LLaVA 系列，或者 AI2 的另一篇论文；他说没来得及讲那篇。

<section class="lecture-slide rag-ppt" id="family" aria-labelledby="family-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="family-trace" title="讲义选段 · step 200 · 把几处细小变化放回同一结构"><img src="assets/trace/cs336-17-s200.webp" width="1728" height="414" alt="讲义选段 · qwen3_vl 第 265 行 · 把几处细小变化放回同一结构。输入处理、序列长度、接入层次都能改；仅凭架构图却还原不了各阶段采样比例。分数表也不能单独解释是哪一处改动贡献了增益。" /></figure>
<span>把几处细小变化放回同一结构 · qwen3_vl</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=200" title="在斯坦福讲义中查看 step 200，编号从 0 起">step 200 · L265</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4030" title="从 67:10 打开原片（新标签页，原站可能有声音）" aria-label="从 67:10 打开原片（新标签页，原站可能有声音）"><time>67:10</time></a> · 小结末行谈扩大规模</span></div></header>
<div>
<h4 id="family-title">把几处细小变化放回同一结构</h4>
<p>输入处理、序列长度、接入层次都能改；仅凭架构图却还原不了各阶段采样比例。分数表也不能单独解释是哪一处改动贡献了增益。</p>
</div>
</div>
</div>
</section>

从 Qwen 到 Qwen2、Qwen3，有些变化可能很重要，但大框架还在。更多是在扩大规模，整理更多数据集，发现上下文不够长就去做长上下文，再把图像处理打磨好。

> **编注**　66:18 的字幕给 SOTA 接了一段异常展开，按通常的“当时领先水平”理解；66:41 的 AI2 论文名缺失，不据此猜题名。

## 把图像也放到待预测的一边

### 67:18–68:25　不另接一个画图的头，还有别的办法吗？

现在跳到一个很不同的方向。Meta 在 2024 年有一篇工作叫 Chameleon。前面那些 VLM 把图像编码成向量，注入语言模型，输出端仍然只能生成文字，不能生成图像。

<section class="lecture-slide rag-ppt" id="outlet" aria-labelledby="outlet-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="outlet-trace" title="讲义选段 · step 206 · 图像走进了模型，未必走得出来"><img src="assets/trace/cs336-17-s206.webp" width="1728" height="306" alt="讲义选段 · chameleon 第 272 行 · 图像走进了模型，未必走得出来。前面几种系统把图像当条件，回答端却没有把结果变成像素的步骤。扩散生成头是讲者先举的一个选择，接下来要看不同的办法。" /></figure>
<span>图像走进了模型，未必走得出来 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=206" title="在斯坦福讲义中查看 step 206，编号从 0 起">step 206 · L272</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）" aria-label="从 68:00 打开原片（新标签页，原站可能有声音）"><time>68:00</time></a> · 旧式 VLM 的生成限制</span></div></header>
<div>
<h4 id="outlet-title">图像走进了模型，未必走得出来</h4>
<p>前面几种系统把图像当条件，回答端却没有把结果变成像素的步骤。扩散生成头是讲者先举的一个选择，接下来要看不同的办法。</p>
</div>
</div>
</div>
</section>

怎么改？路子不止一条。可以拿一个 VLM，给它接上扩散头，就能做图像生成。这里我想讲另一个主意：Chameleon 问，能不能把所有东西都变成离散 token？可能因为我是做语言的，我在审美上特别喜欢这个想法。这样分析图像和生成图像就可以沿用一套方式了。

### 68:25–69:16　说几句，画一张，再接着说

比如要画图，给一段文字提示，图像就是接下来能生成的另一串 token。也可以换过来，把图像放在前面。

<section class="lecture-slide rag-ppt" id="mixed" aria-labelledby="mixed-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mixed-trace" title="讲义插图 · step 209 · 把视线从左图的入口移到右图的出口"><img src="assets/trace/cs336-17-s209.webp" width="1190" height="669" alt="讲义插图 · chameleon 第 276 行 · 把视线从左图的入口移到右图的出口。左边香蕉和文字都进入同一条序列；图像有起止标记。右边不止能续写香蕉面包的说明，还能生成一段蓝色编号，经过图像解码器再看到面包。" /></figure>
<span>把视线从左图的入口移到右图的出口 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=209" title="在斯坦福讲义中查看 step 209，编号从 0 起">step 209 · L276</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4110" title="从 68:30 打开原片（新标签页，原站可能有声音）" aria-label="从 68:30 打开原片（新标签页，原站可能有声音）"><time>68:30</time></a> · 绿色文字与蓝色图像码</span></div></header>
<div>
<h4 id="mixed-title">把视线从左图的入口移到右图的出口</h4>
<p>左边香蕉和文字都进入同一条序列；图像有起止标记。右边不止能续写香蕉面包的说明，还能生成一段蓝色编号，经过图像解码器再看到面包。</p>
</div>
</div>
</div>
</section>

看看 Chameleon 论文的这个例子。你可以说，“有点无聊，给我看几种有意思的鸟吧。”回来的东西可以先是文字，再有一幅图，再一段文字、再一幅图，彼此穿插。

<section class="lecture-slide rag-ppt" id="birds" aria-labelledby="birds-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="birds-trace" title="讲义插图 · step 210 · 为什么不是把一篇文章写完再配图？"><img src="assets/trace/cs336-17-s210.webp" width="1190" height="1123" alt="讲义插图 · chameleon 第 277 行 · 为什么不是把一篇文章写完再配图？。例子中巨嘴鸟、海鹦和红腹锦鸡各有说明，中间插进相应图像。模型允许在文字与一段视觉码之间来回切换，图像不是单独放在回答末尾的附件。" /></figure>
<span>为什么不是把一篇文章写完再配图？ · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=210" title="在斯坦福讲义中查看 step 210，编号从 0 起">step 210 · L277</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）" aria-label="从 69:00 打开原片（新标签页，原站可能有声音）"><time>69:00</time></a> · 鸟图与逐段文字相间</span></div></header>
<div>
<h4 id="birds-title">为什么不是把一篇文章写完再配图？</h4>
<p>例子中巨嘴鸟、海鹦和红腹锦鸡各有说明，中间插进相应图像。模型允许在文字与一段视觉码之间来回切换，图像不是单独放在回答末尾的附件。</p>
</div>
</div>
</div>
</section>

这样看，全模态的一个愿景是图文真能生活在同一个空间。这里的做法，是先让它们看起来都像一串文字编号。这是一种路子。

### 69:16–70:46　连续的颜色为什么要先就近选一个编号？

还缺一块，怎样把图片变成能逐个预测的离散单位？有个比较早的想法，Oord 等人在 2017 年提出的向量量化变分自编码器，简称 VQ-VAE。

<section class="lecture-slide rag-ppt" id="quantize" aria-labelledby="quantize-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="quantize-trace" title="讲义插图 · step 215 · 离散选择夹在两个连续过程之间"><img src="assets/trace/cs336-17-s215.webp" width="1753" height="1057" alt="讲义插图 · chameleon 第 283 行 · 离散选择夹在两个连续过程之间。先得到一张连续特征网格，每个位置在码本里找最近的原型，记下编号。重建时按这些编号取回原型，送给解码器。下方列出的量化项与重建误差不是同一项。" /></figure>
<span>离散选择夹在两个连续过程之间 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=215" title="在斯坦福讲义中查看 step 215，编号从 0 起">step 215 · L283</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4220" title="从 70:20 打开原片（新标签页，原站可能有声音）" aria-label="从 70:20 打开原片（新标签页，原站可能有声音）"><time>70:20</time></a> · 编码器、码本、解码器</span></div></header>
<div>
<h4 id="quantize-title">离散选择夹在两个连续过程之间</h4>
<p>先得到一张连续特征网格，每个位置在码本里找最近的原型，记下编号。重建时按这些编号取回原型，送给解码器。下方列出的量化项与重建误差不是同一项。</p>
</div>
</div>
</div>
</section>

先学一个映射，让图像变成连续向量。再把向量“舍入”到离它最近的码。想象有个码本，大约八千个原型向量，对应不同的图块表示。每个位置选最近的，这就构成了编码端。解码端拿到这些码，尝试把原图重建出来。

训这种模型，基本的事是让重建误差变小。不过最近邻这一步不可微，还有些别的项要加，今天来不及深入讲。

### 70:46–71:24　八千是可选项，不是序列长度

最后的规模是这样：一张 512 × 512 的图片变成 1,024 个 token，每一个都从大约八千项里选。现在既有文字，又有图像变成的这串码。数据长得和纯自然语言不一样了，他们还训练了新的分词器。

<section class="lecture-slide rag-ppt" id="code-size" aria-labelledby="code-size-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="code-size-trace" title="讲义选段 · step 216 · 1,024 个位置，每个有 8,192 种视觉码可选"><img src="assets/trace/cs336-17-s216.webp" width="1728" height="252" alt="讲义选段 · chameleon 第 284 行 · 1,024 个位置，每个有 8,192 种视觉码可选。前一个数是每张图展开后的长度，后一个数是图像码本的容量。同一个编号可以出现多次。混合词表还要容纳文字，并不只有这 8,192 个词条。" /></figure>
<span>1,024 个位置，每个有 8,192 种视觉码可选 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=216" title="在斯坦福讲义中查看 step 216，编号从 0 起">step 216 · L284</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4280" title="从 71:20 打开原片（新标签页，原站可能有声音）" aria-label="从 71:20 打开原片（新标签页，原站可能有声音）"><time>71:20</time></a> · 码本数字与 BPE 两行</span></div></header>
<div>
<h4 id="code-size-title">1,024 个位置，每个有 8,192 种视觉码可选</h4>
<p>前一个数是每张图展开后的长度，后一个数是图像码本的容量。同一个编号可以出现多次。混合词表还要容纳文字，并不只有这 8,192 个词条。</p>
</div>
</div>
</div>
</section>

> **编注**　Chameleon v2 第 4 页写的是 65,536 项的混合词表，内含 8,192 个图像码。这里借 VQ-VAE 讲直觉，不是把 2017 年的模型原封不动搬到这套系统里。

### 71:24–72:09　码准备好以后，才能说“就是训练语言模型”

到这一步，训练思路反而很简单，普通语言建模。没有刚才另接适配器的那套流程；现在面对的就是一串等着续写的编号。这是最吸引人的地方。

<section class="lecture-slide rag-ppt" id="recipe" aria-labelledby="recipe-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="recipe-trace" title="讲义选段 · step 220 · 先分训练进度，再分阶段内部的数据"><img src="assets/trace/cs336-17-s220.webp" width="1728" height="360" alt="讲义选段 · chameleon 第 289 行 · 先分训练进度，再分阶段内部的数据。讲义把时间分成前 80% 和后 20%。前一段列出纯文字、配对图文、交错图文；后一段降低旧数据权重并加入高质量数据。后段的对半混合不能倒读成全程各占一半。" /></figure>
<span>先分训练进度，再分阶段内部的数据 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=220" title="在斯坦福讲义中查看 step 220，编号从 0 起">step 220 · L289</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）" aria-label="从 72:00 打开原片（新标签页，原站可能有声音）"><time>72:00</time></a> · 第二阶段混入高质量数据</span></div></header>
<div>
<h4 id="recipe-title">先分训练进度，再分阶段内部的数据</h4>
<p>讲义把时间分成前 80% 和后 20%。前一段列出纯文字、配对图文、交错图文；后一段降低旧数据权重并加入高质量数据。后段的对半混合不能倒读成全程各占一半。</p>
</div>
</div>
</div>
</section>

还是分两段，不过普通语言模型不也常分两段甚至更多吗？第一段占大头，主要是无监督学习，既有纯文字也有图文。第二段再混进高质量数据。

> **编注**　71:32 附近关于视觉编码器的字幕语句残缺。结合前后文，只能说序列建模不再要求同前面一样去微调一个接入视觉塔的适配器；把像素编码成码、把码解回像素的部件仍不可少。

### 72:09–73:16　能叫同一个名字，不代表同样好猜

不过会出问题。首先训练并不稳定。即便把文字和图片的表示都叫离散 token，也掩盖不了一串东西本来是图像的事实。讲者拿下一项有多难猜作比较：很多词在上下文里还挺容易预测，熵相对低。换成图片，我哪知道下一个位置偏偏是蓝色里的哪一种蓝？

<section class="lecture-slide rag-ppt" id="drift" aria-labelledby="drift-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="drift-trace" title="讲义选段 · step 223 · 两种手段管的不是同一处"><img src="assets/trace/cs336-17-s223.webp" width="1728" height="360" alt="讲义选段 · chameleon 第 293 行 · 两种手段管的不是同一处。QK 归一化约束注意力里做点积的查询和键；z-loss 给输出端的对数归一化常数加代价。同一批数据可以同时碰到内部注意力和最终输出的稳定性问题。" /></figure>
<span>两种手段管的不是同一处 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=223" title="在斯坦福讲义中查看 step 223，编号从 0 起">step 223 · L293</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4390" title="从 73:10 打开原片（新标签页，原站可能有声音）" aria-label="从 73:10 打开原片（新标签页，原站可能有声音）"><time>73:10</time></a> · 范数增长与两种处理</span></div></header>
<div>
<h4 id="drift-title">两种手段管的不是同一处</h4>
<p>QK 归一化约束注意力里做点积的查询和键；z-loss 给输出端的对数归一化常数加代价。同一批数据可以同时碰到内部注意力和最终输出的稳定性问题。</p>
</div>
</div>
</div>
</section>

混在一起训时，他们发现不少范数一路长，损失变得不稳。QK 归一化、z-loss 正则等措施能在一定程度上缓解这种增长。这里没有说每一种图片永远都比每一句文字难猜。

### 73:16–74:43　为什么先前看好的方法又不那么流行了？

这里我连成绩表都不放了。之所以要讲这项工作，是因为一个模型、各模态一体处理，确实很漂亮。代价是讲者觉得效果未必那么好，而且离散化会丢信息。再想一次 OCR，把很小的字量化成另一套码以后，可能再也读不出来。多种模态一起训练也难，前面 Qwen 遇到过调权重的问题，到这里更突出。

<section class="lecture-slide rag-ppt" id="trade" aria-labelledby="trade-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="trade-trace" title="讲义选段 · step 226 · 先问两种笔画会不会落到同一个码"><img src="assets/trace/cs336-17-s226.webp" width="1728" height="360" alt="讲义选段 · chameleon 第 297 行 · 先问两种笔画会不会落到同一个码。如果区别它们的最后一点细节在量化时被抹掉，后面的模型只能根据周围信息猜。能重建一张像原图的图片，比保住每一个数字容易得多。" /></figure>
<span>先问两种笔画会不会落到同一个码 · chameleon</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=226" title="在斯坦福讲义中查看 step 226，编号从 0 起">step 226 · L297</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4430" title="从 73:50 打开原片（新标签页，原站可能有声音）" aria-label="从 73:50 打开原片（新标签页，原站可能有声音）"><time>73:50</time></a> · 小结中点出 OCR</span></div></header>
<div>
<h4 id="trade-title">先问两种笔画会不会落到同一个码</h4>
<p>如果区别它们的最后一点细节在量化时被抹掉，后面的模型只能根据周围信息猜。能重建一张像原图的图片，比保住每一个数字容易得多。</p>
</div>
</div>
</div>
</section>

VQ-VAE 一类办法有一段时间很流行，很多人拿它做图像生成。原因很直观：手里有个按离散单位续写的 Transformer，怎样叫它生成图片？先设法让图片也变成离散单位。后来扩散模型越来越普及，成了可行的生成手段，这条路线就不像过去那么热门了。74:10–74:40 的预览又回到码本图。

## 同一份图像，需要保留多少细节？

<section id="speculation" tabindex="-1" aria-label="“原生多模态”四个字能告诉我们内部结构吗？">

### 74:43–75:31　“原生多模态”四个字能告诉我们内部结构吗？

现在大家期待前沿模型能做多模态，甚至要求它们是原生多模态或者全模态的。Gemini、GPT 这些模型发布时都会强调这一点，确实也能处理不同模态。可到底怎样搭起来的，并没那么多公开细节。

讲者在 75:14–75:31 明说，**下面只是他的猜测**：也许用连续编码器，免得太早丢掉信息；再用扩散一类的方法做生成。不要把这句话当成对闭源系统的结构披露。

<section class="lecture-slide rag-ppt" id="omni" aria-labelledby="omni-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="omni-trace" title="讲义选段 · step 231 · 回到开场的两条方向"><img src="assets/trace/cs336-17-s231.webp" width="1728" height="414" alt="讲义选段 · main 第 42 行 · 回到开场的两条方向。理解的入口和生成的出口可以不对称。讲义在这里提的是语义与细节之间的取舍；不能单凭“全模态”就判定某家公司用了哪种编码器。" /></figure>
<span>回到开场的两条方向 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=231" title="在斯坦福讲义中查看 step 231，编号从 0 起">step 231 · L42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4550" title="从 75:50 打开原片（新标签页，原站可能有声音）" aria-label="从 75:50 打开原片（新标签页，原站可能有声音）"><time>75:50</time></a> · 理解与生成并列</span></div></header>
<div>
<h4 id="omni-title">回到开场的两条方向</h4>
<p>理解的入口和生成的出口可以不对称。讲义在这里提的是语义与细节之间的取舍；不能单凭“全模态”就判定某家公司用了哪种编码器。</p>
</div>
</div>
</div>
</section>

</section>

### 75:31–76:20　回头看，CLIP 当初为什么可以不管那些词序？

根本问题还是怎么处理非文字的东西。理解一种模态跟生成它，有种有趣的不对称。恐怕没有一套编码器放之四海皆准。做 CLIP 分类时关心的是高层含义，一小段向量就可能足够。要认字，或者真要画一张图，细小的东西就重要了。讲者认为扩散的一项长处是能在不同频率的细节上细调。

### 76:20–77:12　一段长视频，要给多大声音？

不止一种模态时，要仔细权衡每一种占多少分量。比如视频里可能有很多相近的帧，按讲者的比较，每个位置的信息密度不及文字，别让视频压倒文字。

<section class="lecture-slide rag-ppt" id="ending" aria-labelledby="ending-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ending-trace" title="讲义选段 · step 234 · 把三件事分别检查"><img src="assets/trace/cs336-17-s234.webp" width="1728" height="414" alt="讲义选段 · main 第 45 行 · 把三件事分别检查。编码器保留了什么，Transformer 怎样利用上下文，生成模块最后输出什么。连续输入和扩散出口是一种组合，不是对所有系统的必要条件。" /></figure>
<span>把三件事分别检查 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_17&amp;step=234" title="在斯坦福讲义中查看 step 234，编号从 0 起">step 234 · L45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=26FtD08ZpOU&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）" aria-label="从 77:00 打开原片（新标签页，原站可能有声音）"><time>77:00</time></a> · 最后一条关于生成的路线</span></div></header>
<div>
<h4 id="ending-title">把三件事分别检查</h4>
<p>编码器保留了什么，Transformer 怎样利用上下文，生成模块最后输出什么。连续输入和扩散出口是一种组合，不是对所有系统的必要条件。</p>
</div>
</div>
</div>
</section>

在讲者看来，当前很实用的办法还是用连续编码器。CLIP 已经有五年了，捕捉图像语义仍常靠它或相近的思路；Transformer 也还在。至于生成，他认为扩散模型很有用，但这一讲没有展开它。

<section id="end-class" tabindex="-1" aria-label="结束：感兴趣可以自己试">

### 77:12–77:34　结束：感兴趣可以自己试

今天多模态就到这里。课程没有布置这方面的作业；如果好奇，讲者鼓励大家自己动手试试训练这些模型。

</section>

## 哪些时刻只有画面，哪些问题听写不全？

讲述按字幕起点向下取整到秒分段，下一段的起点结束上一段的导航区间。第一条从 00:05.000 开始，最后一条止于 77:34.060；00:00 的抽样是校名，77:30 是讲台。抽样不能补回没有字幕的话，也不能说明空隙里没有声音。

<details><summary>片头、片尾和 29 段超过两秒的内部字幕空隙</summary>

以下是字幕未覆盖的时间。按此前所有字幕的最晚结束时刻计算，不是静音标记。

| 未覆盖区间 | 秒数 |
| --- | ---: |
| 00:00.000–00:05.000 | 5.000 |
| 08:11.390–08:15.210 | 3.820 |
| 09:34.290–09:36.950 | 2.660 |
| 10:49.760–10:55.840 | 6.080 |
| 11:58.610–12:01.496 | 2.886 |
| 12:33.850–12:36.870 | 3.020 |
| 14:46.320–14:49.360 | 3.040 |
| 15:36.140–15:40.660 | 4.520 |
| 16:20.840–16:24.740 | 3.900 |
| 18:19.790–18:23.630 | 3.840 |
| 18:35.450–18:40.870 | 5.420 |
| 21:21.200–21:24.484 | 3.284 |
| 27:11.410–27:15.296 | 3.886 |
| 28:34.370–28:37.070 | 2.700 |
| 33:21.770–33:24.510 | 2.740 |
| 39:33.740–39:36.800 | 3.060 |
| 41:09.220–41:11.960 | 2.740 |
| 43:25.890–43:30.230 | 4.340 |
| 45:26.560–45:29.300 | 2.740 |
| 46:47.850–46:51.210 | 3.360 |
| 49:07.070–49:10.090 | 3.020 |
| 52:53.310–52:56.110 | 2.800 |
| 55:08.840–55:12.020 | 3.180 |
| 55:56.300–55:59.080 | 2.780 |
| 57:51.410–57:54.430 | 3.020 |
| 59:18.320–59:21.340 | 3.020 |
| 60:11.900–60:16.200 | 4.300 |
| 64:45.520–64:48.820 | 3.300 |
| 65:30.720–65:35.640 | 4.920 |
| 66:11.360–66:13.870 | 2.510 |
| 77:34.060–77:39.000 | 4.940 |

</details>

<details><summary>11 条带不可辨标记的字幕与当时的问题</summary>

区间是整条字幕的跨度，可能只有几个词没辨认出来。

| 字幕 | 时间 | 能确认的边界 |
| ---: | --- | --- |
| 185 | 11:06.020–11:24.700 | 听写缺失；按回答知道在比较图文监督与单图增强。 |
| 188 | 11:29.560–11:33.660 | 对上一问的补充缺失。 |
| 256 | 15:33.440–15:36.140 | 位置问题说到例子时缺词，不能据此还原比较对象。 |
| 312 | 18:43.870–19:00.470 | 学生原问缺失；讲者用狗的配文复述。 |
| 405 | 24:03.275–24:17.320 | 原问缺失；讲者复述为负例抽样。 |
| 979 | 59:25.450–59:54.900 | 原问缺失；讲者分别回答视频生成和监督方式。 |
| 994 | 60:51.780–61:16.860 | 系统问题后半缺失；前半问多模态是否更难训练。 |
| 1009 | 62:01.200–62:02.860 | 追问的补充缺失，随后谈到权重。 |
| 1028 | 63:00.370–63:23.010 | 对齐问题原话缺失，只有讲者对预训练和预算的回答。 |
| 1043 | 64:00.610–64:32.340 | 原问缺失，讲者复述为两个模块的参数量比较。 |
| 1081 | 66:41.580–66:43.620 | 能读出 AI2，论文名缺失。 |

</details>

## 来源与读图说明

- Stanford CS336，Spring 2026，官方排课为 Percy Liang，5 月 27 日。[Stanford Online 单片](https://www.youtube.com/watch?v=26FtD08ZpOU) 6 月 4 日发布，时长 77:39。标题沿用 Alignment - Multimodality；开场实际转入多模态总览。按 en-US 英文字幕 1,264 条整理实质讲解、例子和问答，合并口头重复，无人工核音。学生说不清的地方只记录可辨内容和讲者复述。
- [官方交互讲义](https://cs336.stanford.edu/lectures/?trace=lecture_17)与[固定脚本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_17.py)及[事件序列](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_17.json)，固定于学期后的 2026-09-12 快照。step 0–234 包括函数进入与返回；32 个带图事件就近各列一次，纯文字取相邻步重排，行号对应固定讲义。预览为该片原站 320 × 180、十秒间隔抽样，按画面选代表时刻；不代表每处文字当时都可读，不推断精确换步时间。课堂截图取自 Stanford Online 本讲原片。英文讲义、录像及所引图表归各自权利人。
- **编者核对**　Radford 等，[CLIP v1](https://arxiv.org/pdf/2103.00020v1#page=3)，§§2.1–2.5、3.1.2–3.1.4；Liu 等，[LLaVA v2](https://arxiv.org/pdf/2304.08485v2#page=3)，§§3、4.1–4.2，见[课程资料](#/c/stanford-cs336-2026/lec/lec17?v=materials)的原文精读与许可。Dosovitskiy 等，[ViT v2](https://arxiv.org/pdf/2010.11929v2#page=17)，附录 D.4 表 8；Zhai 等，[Sigmoid Loss for Language Image Pre-Training v4](https://arxiv.org/pdf/2303.15343v4#page=3)，§§3.2–3.3、图 1–2、§§4.1–4.3 的批次对照。
- **编者核对**　Li 等，[LLaVA-OneVision v3](https://arxiv.org/pdf/2408.03326v3#page=4)，引言、视觉表示图 2–3、训练阶段与文献 [82]；Bai 等，[Qwen-VL v3](https://arxiv.org/pdf/2308.12966v3#page=3)，模型设计、表 1 和附录配置；Wang 等，[Qwen2-VL v2](https://arxiv.org/pdf/2409.12191v2#page=4)，表 1、§§2.1–2.2；Qwen Team，[Qwen3-VL 报告 v2](https://arxiv.org/pdf/2511.21631v2#page=3)，引言、§§2.1–2.3、预训练表与表 2；Chameleon Team，[Chameleon v2](https://arxiv.org/pdf/2405.09818v2#page=4)，图像分词、预训练数据、稳定性与优化。以上仅用于辨析相应段落，不把论文补充当成讲者原话。
