---
title: 过滤、去重、混合与合成数据 · 课堂译述
source: Percy Liang · Stanford CS336 Spring 2026 · Lecture 14: Data · 2026 年 5 月 13 日课表
video: Stanford Online · 5sxHosTLPF8 · 84:46
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 据 1,448 条英文字幕按时间逐段译述，非逐字翻译。讲述、十秒预览和原片截图分别定位；没有核音。
---

# 从抓来的网页到训练时读到的那一条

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

## 从网页里取哪几行，算不算模型设计？

### 00:05–01:17　数据还停在服务里

> **片头 00:00.000–00:05.240**　没有字幕。第一张预览是 Stanford Engineering 片头。

好，开始吧。今天是讲数据的第二天。上次我想让大家记住一件事：数据不会凭空掉下来。你用着一个网站，好像内容都在那里，可供人随时使用的在线服务，跟手里能处理的一批文件隔了好几步。

<section class="lecture-slide rag-ppt" id="raw" aria-labelledby="raw-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="raw-trace" title="事件选段 · step 7 · 同一批内容，三种形态"><img src="assets/trace/cs336-14-s007.webp" width="1600" height="576" alt="事件选段 · main 第 19 行。同一批内容，三种形态。以 GitHub 为例：在线服务、归档或抓取结果、加工后的 The Stack，分处三个环节。接下来先看预训练材料如何加工，再看中期训练和监督微调的合成例子。" /></figure>
<span>同一批内容，三种形态 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=7" title="新标签打开官网讲义，第 7 号事件（从 0 起）">step 7 · L19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=70" title="从 01:10 打开原片（新标签页，原站可能有声音）" aria-label="从 01:10 打开原片（新标签页，原站可能有声音）"><time>01:10</time></a> · 开场的两段提纲</span></div></header>
<div>
<h4 id="raw-title">同一批内容，三种形态</h4>
<p>以 GitHub 为例：在线服务、归档或抓取结果、加工后的 The Stack，分处三个环节。接下来先看预训练材料如何加工，再看中期训练和监督微调的合成例子。</p>
</div>
</div>
</div>
</section>

服务上的东西得有人导出，或者你去爬。拿到以后还得加工。上次也谈了服务条款和版权，要考虑许可，或者是否有合理使用的依据。光把数据拿到手就有这么多事情。今天更集中地看接下来的流水线：先变换，再过滤、去重、混合。最后留点时间说后训练，尤其是现在大家怎么用合成数据。前面大部分时间，请先想着预训练这件事。

> **对照方法**　小节时间跟着讲述走。下方小字是编者译注；点 step 打开学校的可执行讲义，编号从 0 起，L 后是对应源码行。事件选段把相邻的文字、代码和变量排在一起，浅黄标出定位行，浅绿是记录里的变量值，小数酌情舍入。预览时间只表示那一帧能辨认所说的内容，不表示点到了哪一行。标有 step 的是讲义图；标有“课堂截图”的是原片中的实际窗口。

### 01:17–03:10　把一棵树压成一行

变换上次说过一点。你可能想，我已经把网站抓回来了，这不就有文本了吗？去翻翻 Common Crawl。里面有 HTML、有 PDF；抓的是 GitHub，面对的还可能是一整个目录。网上最多的是 HTML，大部分功夫也花在它身上。

<section class="lecture-slide rag-ppt" id="html" aria-labelledby="html-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="html-trace" title="事件选段 · step 15 · 主体之外的东西要不要留下"><img src="assets/trace/cs336-14-s015.webp" width="1600" height="468" alt="事件选段 · transformation 第 46 行。主体之外的东西要不要留下。页眉、页脚、菜单和广告常被当作模板删去。HTML 原本有层次，渲染后还有相对位置，最后却要交出一条按先后排列的 token 序列。" /></figure>
<span>主体之外的东西要不要留下 · transformation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=15" title="新标签打开官网讲义，第 15 号事件（从 0 起）">step 15 · L46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a> · 线性化一行</span></div></header>
<div>
<h4 id="html-title">主体之外的东西要不要留下</h4>
<p>页眉、页脚、菜单和广告常被当作模板删去。HTML 原本有层次，渲染后还有相对位置，最后却要交出一条按先后排列的 token 序列。</p>
</div>
</div>
</div>
</section>

我们一般靠经验规则去掉导航、广告，把页面主要内容取出来。仔细想想，“主要”怎么定义？平时扔掉页眉、页脚，或许还扔菜单。可是要让模型知道一个网页长什么样，有些导航可能恰好值得学。哪些是正文，边界并不清楚。

图片怎么办？表格怎么办？从层次结构，或者从你在屏幕上看见的空间摆放，变成先后排列的一串 token，总要丢点东西。普通表格用 Markdown 还能表示。要是表格里套着表格呢？总有一步你得放弃某个细节，或者找个近似表示。

### 03:10–04:20　简单规则做得够不够好？

常见做法还是规则。首先要快；再说这里只求把文字提出来，通常不用太强的智能，规则也能做得不错。我觉得模型也有插手的机会，前提是它足够快，且确实能解决规则解决不了的东西。去看一看处理完的样本，你就知道规则偶尔也会失手。

<section class="lecture-slide rag-ppt" id="tools" aria-labelledby="tools-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tools-trace" title="事件选段 · step 16 · 有规则也要检查错例"><img src="assets/trace/cs336-14-s016.webp" width="1600" height="360" alt="事件选段 · transformation 第 47 行。有规则也要检查错例。讲义列出 trafilatura、resiliparse、jusText 和 lynx。下一张表只比较前两种提取器和现成的 WET 文本，不是对四个工具同时排名。" /></figure>
<span>有规则也要检查错例 · transformation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=16" title="新标签打开官网讲义，第 16 号事件（从 0 起）">step 16 · L47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=200" title="从 03:20 打开原片（新标签页，原站可能有声音）" aria-label="从 03:20 打开原片（新标签页，原站可能有声音）"><time>03:20</time></a> · 提取工具一行</span></div></header>
<div>
<h4 id="tools-title">有规则也要检查错例</h4>
<p>讲义列出 trafilatura、resiliparse、jusText 和 lynx。下一张表只比较前两种提取器和现成的 WET 文本，不是对四个工具同时排名。</p>
</div>
</div>
</div>
</section>

上次给大家看过，选哪件工具真的会影响成绩。你看这两项，resiliparse 和 trafilatura……要是看 DCLM 那组范围更大的评测，我想是 resiliparse 表现更好。

<section class="lecture-slide rag-ppt" id="wet" aria-labelledby="wet-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="wet-trace" title="讲义原图 · step 18 · 先决定看哪一列"><img src="assets/trace/cs336-14-s018.webp" width="1240" height="529" alt="讲义原图 · transformation 第 49 行。先决定看哪一列。WET 的 CORE 和 EXTENDED 是 20.7、12.2。trafilatura 的 CORE 为 24.5，略高于 resiliparse 的 24.1；换到 EXTENDED，resiliparse 以 13.4 高于 12.5。这里比较的是用提取结果训练出的模型。" /></figure>
<span>先决定看哪一列 · transformation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=18" title="新标签打开官网讲义，第 18 号事件（从 0 起）">step 18 · L49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a> · 三行提取结果</span></div></header>
<div>
<h4 id="wet-title">先决定看哪一列</h4>
<p>WET 的 CORE 和 EXTENDED 是 20.7、12.2。trafilatura 的 CORE 为 24.5，略高于 resiliparse 的 24.1；换到 EXTENDED，resiliparse 以 13.4 高于 12.5。这里比较的是用提取结果训练出的模型。</p>
</div>
</div>
</div>
</section>

[课程资料 · DCLM 表 3，为什么还要看处理速度](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-extract)

### 04:20–06:56　PDF 告诉你字画在哪，不一定告诉你先读哪段

再很快说说 PDF。Hugging Face 做了一份数据，叫 FinePDFs。假如你曾经打开过 PDF 文件，注意，不是用 PDF 阅读器打开，看到的会像左边这样。得经过渲染，你才看到右边那一页。

<section class="lecture-slide rag-ppt" id="pdf" aria-labelledby="pdf-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pdf-trace" title="讲义原图 · step 20 · 标题、横线、两栏和一幅图"><img src="assets/trace/cs336-14-s020.webp" width="1468" height="908" alt="讲义原图 · transformation 第 52 行。标题、横线、两栏和一幅图。左侧有字体资源、坐标和绘制指令；沿线到右侧，视觉标题靠字号和位置辨认，两栏文字要重新判断顺序，图注与图的关系还要从距离推断。" /></figure>
<span>标题、横线、两栏和一幅图 · transformation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=20" title="新标签打开官网讲义，第 20 号事件（从 0 起）">step 20 · L52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=280" title="从 04:40 打开原片（新标签页，原站可能有声音）" aria-label="从 04:40 打开原片（新标签页，原站可能有声音）"><time>04:40</time></a> · 绘制指令和双栏页面</span></div></header>
<div>
<h4 id="pdf-title">标题、横线、两栏和一幅图</h4>
<p>左侧有字体资源、坐标和绘制指令；沿线到右侧，视觉标题靠字号和位置辨认，两栏文字要重新判断顺序，图注与图的关系还要从距离推断。</p>
</div>
</div>
</div>
</section>

这些文件在普通网页上也找得到，Common Crawl 里就有。爬虫主要找文本，可是只给你一个 URL，没写扩展名，有时不取回来根本不知道那是 PDF。那篇博客有大量细节，我只挑一件：PDF 比较大，库里许多文件只抓到前面一截。缺了后面那截，你还得重新爬。

终于有了完整文件，又该怎么变成字？有的是扫描件，本质上是一张张图。工作里试了不少工具，相当一部分工作是让视觉语言模型做光学字符识别。跟刚才过一遍文本的花销可不一样。

<section class="lecture-slide rag-ppt" id="ocr" aria-labelledby="ocr-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ocr-trace" title="事件选段 · step 23 · 从补齐原件到恢复文字"><img src="assets/trace/cs336-14-s023.webp" width="1600" height="414" alt="事件选段 · transformation 第 55 行。从补齐原件到恢复文字。讲义并列 RolmOCR 这类视觉语言模型方案与 Docling，还要解决吞吐、清理和过滤。拿到字符之后，原来的版面关系可能已经丢了。" /></figure>
<span>从补齐原件到恢复文字 · transformation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=23" title="新标签打开官网讲义，第 23 号事件（从 0 起）">step 23 · L55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=330" title="从 05:30 打开原片（新标签页，原站可能有声音）" aria-label="从 05:30 打开原片（新标签页，原站可能有声音）"><time>05:30</time></a> · 重新抓取和识别步骤</span></div></header>
<div>
<h4 id="ocr-title">从补齐原件到恢复文字</h4>
<p>讲义并列 RolmOCR 这类视觉语言模型方案与 Docling，还要解决吞吐、清理和过滤。拿到字符之后，原来的版面关系可能已经丢了。</p>
</div>
</div>
</div>
</section>

好在，也可以说可惜，PDF 在整个互联网上只占很小一部分。这些文件常常很有价值。我个人的直觉是，肯花工夫把东西做成 PDF，通常真有点内容要讲，所以平均看可能胜过普通 HTML。仍然有大量清理、过滤要做。麻烦的是 HTML 至少还有 `h1` 和 `p` 告诉你哪段像标题、哪段像正文。PDF 设计出来就是为了把版面排对；视觉上排对，不等于语义结构也给你留好了。

经过这一番变换，我们总算有了文本。完了吗？还远得很。

## 让机器替你挑，先给它看什么？

### 06:56–08:18　拿一小撮想要的，去找更多同类

先把过滤抽象一点。想象你手边有两堆数据，一堆是你想要的，通常不多、质量不错，记为 T。另一堆 R 非常大，是上一步刚送到的整批 token。我要在 R 里面找出一个子集，让它像 T。差不多各种过滤，都可以先放到这张图里想一想。

<section class="lecture-slide rag-ppt" id="target" aria-labelledby="target-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="target-trace" title="讲义原图 · step 31 · 为什么目标样本画在圈外"><img src="assets/trace/cs336-14-s031.webp" width="1711" height="1001" alt="讲义原图 · filtering 第 63 行。为什么目标样本画在圈外。右边是拿来示范的 T，左边的大圈是要遍历的 R。想带走的是大圈里面新找到的 T′，不只是把那几篇示范文章原样找回来。" /></figure>
<span>为什么目标样本画在圈外 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=31" title="新标签打开官网讲义，第 31 号事件（从 0 起）">step 31 · L63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=440" title="从 07:20 打开原片（新标签页，原站可能有声音）" aria-label="从 07:20 打开原片（新标签页，原站可能有声音）"><time>07:20</time></a> · 两个椭圆和原始池内的子集</span></div></header>
<div>
<h4 id="target-title">为什么目标样本画在圈外</h4>
<p>右边是拿来示范的 T，左边的大圈是要遍历的 R。想带走的是大圈里面新找到的 T′，不只是把那几篇示范文章原样找回来。</p>
</div>
</div>
</div>
</section>

理由很多。你要训英语模型或德语模型，那就要辨认语言，不匹配的先拿掉。更常见的是挑质量：你也许想要百科式的信息，不想拿到一堆垃圾广告。再比如毒性，网上很不友善的东西很多，你可能不想让语言模型跟着学。

### 08:18–08:53　两个很难同时做到的要求

我已经有了目标样本。要是你的算法只能把那几篇再认出来，对我用处有限，所以得能推广。另一边它必须极快，因为你要对整个互联网这么做。想象输入有一百万亿个 token，最后留下的占比可能只有个位数的百分数。筛掉的那些，也要花钱看过才知道该筛掉。

<section class="lecture-slide rag-ppt" id="speed" aria-labelledby="speed-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="speed-trace" title="事件选段 · step 38 · 省的是训练，不是遍历"><img src="assets/trace/cs336-14-s038.webp" width="1600" height="522" alt="事件选段 · filtering 第 72 行。省的是训练，不是遍历。语言、质量和毒性是不同的标签。最后只留很少一部分时，评分开销仍按整个原始池计算，不能只算留下来的部分。" /></figure>
<span>省的是训练，不是遍历 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=38" title="新标签打开官网讲义，第 38 号事件（从 0 起）">step 38 · L72</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=520" title="从 08:40 打开原片（新标签页，原站可能有声音）" aria-label="从 08:40 打开原片（新标签页，原站可能有声音）"><time>08:40</time></a> · 泛化与速度两行</span></div></header>
<div>
<h4 id="speed-title">省的是训练，不是遍历</h4>
<p>语言、质量和毒性是不同的标签。最后只留很少一部分时，评分开销仍按整个原始池计算，不能只算留下来的部分。</p>
</div>
</div>
</div>
</section>

### 08:53–10:41　给文章一个分数，再决定怎样用它

还是这两堆。先根据 R 和 T 估计一个模型，从它得到给新文章评分的办法；再拿分数决定 R 中的每个例子怎么办。这其实是两步。

一条路是生成式的：我手里有 T，直接学一个 T 的模型。新文章按这个模型看来像不像目标文本？记住刚才的速度要求，这里多半不会训一个大语言模型。用 KenLM 之类的工具，做个 5-gram 模型就行。

<section class="lecture-slide rag-ppt" id="score" aria-labelledby="score-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="score-trace" title="事件选段 · step 46 · 两个概率问的不是同一句话"><img src="assets/trace/cs336-14-s046.webp" width="1600" height="522" alt="事件选段 · filtering 第 83 行。两个概率问的不是同一句话。生成模型看目标分布给文章多大概率；分类器看给定文章时属于目标类的分数。分数和最终保留动作是两层，后者还可以掷一次随机数。" /></figure>
<span>两个概率问的不是同一句话 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=46" title="新标签打开官网讲义，第 46 号事件（从 0 起）">step 46 · L83</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）" aria-label="从 10:30 打开原片（新标签页，原站可能有声音）"><time>10:30</time></a> · 两类模型与保留规则</span></div></header>
<div>
<h4 id="score-title">两个概率问的不是同一句话</h4>
<p>生成模型看目标分布给文章多大概率；分类器看给定文章时属于目标类的分数。分数和最终保留动作是两层，后者还可以掷一次随机数。</p>
</div>
</div>
</div>
</section>

现在更常见的是另一条路。把 T 当正例，从原料里随机拿一些当负例，也许把正负数量平衡一下，训出一个分类器。大家喜欢用 fastText，因为它真的快。这里可以把它想成拿一袋词作特征的简单线性分类器。以后来一篇，就算一分。质量要求多高，就据此设门槛。有时按分数随机留，有时直接卡掉。

### 10:41–11:27　为什么早期有人刻意不用模型筛质量？

<section class="lecture-slide rag-ppt" id="learned" aria-labelledby="learned-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="learned-trace" title="事件选段 · step 49 · 这里比较的是学习式质量筛选"><img src="assets/trace/cs336-14-s049.webp" width="1600" height="360" alt="事件选段 · filtering 第 87 行。这里比较的是学习式质量筛选。第一类例子包括 C4、Gopher、RefinedWeb、基础 FineWeb 和 Dolma；另一类列出 GPT-3、LLaMA、DCLM。前者仍可以有语言识别等模型，基础 FineWeb 与另加教育筛选的 FineWeb-Edu 也要分开。" /></figure>
<span>这里比较的是学习式质量筛选 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=49" title="新标签打开官网讲义，第 49 号事件（从 0 起）">step 49 · L87</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=670" title="从 11:10 打开原片（新标签页，原站可能有声音）" aria-label="从 11:10 打开原片（新标签页，原站可能有声音）"><time>11:10</time></a> · 两组语料名单</span></div></header>
<div>
<h4 id="learned-title">这里比较的是学习式质量筛选</h4>
<p>第一类例子包括 C4、Gopher、RefinedWeb、基础 FineWeb 和 Dolma；另一类列出 GPT-3、LLaMA、DCLM。前者仍可以有语言识别等模型，基础 FineWeb 与另加教育筛选的 FineWeb-Edu 也要分开。</p>
</div>
</div>
</div>
</section>

上节课讲过，早几年的一些数据集不想把筛选者的偏好带进去太多，有意避开这种办法。现在我觉得大家多少都会做一点。要是手里计算资源非常宽裕，确实可以少筛，多拿去训练。但我们大多数人没那么富裕。挑得不聪明，计算全消耗在质量很低的内容上了。

### 11:27–12:43　看到几个词就能猜语言，还会错在哪里？

先看语言识别。给你一段字，判断它是不是某种语言。Meta 有一组现成的 fastText 模型，直接拿来就能用，支持 176 种语言。训练材料要从多语站点找。你们知道维基百科有许多语言版本，还有翻译网站、用多种语言发布信息的网站。

<section class="lecture-slide rag-ppt" id="language" aria-labelledby="language-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="language-trace" title="事件选段 · step 55 · 把语种识别当第一道门"><img src="assets/trace/cs336-14-s055.webp" width="1600" height="522" alt="事件选段 · filtering 第 94 行。把语种识别当第一道门。讲义举 Wikipedia、翻译例句站 Tatoeba 和东南欧新闻 SETimes。这里的 176 是可识别语种数，不是某一语种的判定标准。" /></figure>
<span>把语种识别当第一道门 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=55" title="新标签打开官网讲义，第 55 号事件（从 0 起）">step 55 · L94</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=730" title="从 12:10 打开原片（新标签页，原站可能有声音）" aria-label="从 12:10 打开原片（新标签页，原站可能有声音）"><time>12:10</time></a> · 多语训练站点</span></div></header>
<div>
<h4 id="language-title">把语种识别当第一道门</h4>
<p>讲义举 Wikipedia、翻译例句站 Tatoeba 和东南欧新闻 SETimes。这里的 176 是可识别语种数，不是某一语种的判定标准。</p>
</div>
</div>
</div>
</section>

跟我们要做的其他任务比，语种通常不难。给你几个词，大概就能说这是西班牙语，还是日语。当然一句话里会换语言，还有方言；我没说这个问题彻底解决了。不过训练一个好语言模型，瓶颈往往不在这里。有了分类器，再选个阈值，这一步一般挺靠经验的。

<section class="lecture-slide rag-ppt" id="lang-bar" aria-labelledby="lang-bar-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="lang-bar-trace" title="事件选段 · step 56 · 0.5 是分类分数的门槛"><img src="assets/trace/cs336-14-s056.webp" width="1600" height="360" alt="事件选段 · filtering 第 95 行。0.5 是分类分数的门槛。讲义给的 Dolma 例子保留英语分数至少 0.5 的页面。它没说只要一半单词是英语就保留；别把分类器的输出换成数词的比例。" /></figure>
<span>0.5 是分类分数的门槛 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=56" title="新标签打开官网讲义，第 56 号事件（从 0 起）">step 56 · L95</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=760" title="从 12:40 打开原片（新标签页，原站可能有声音）" aria-label="从 12:40 打开原片（新标签页，原站可能有声音）"><time>12:40</time></a> · Dolma 的分数条件</span></div></header>
<div>
<h4 id="lang-bar-title">0.5 是分类分数的门槛</h4>
<p>讲义给的 Dolma 例子保留英语分数至少 0.5 的页面。它没说只要一半单词是英语就保留；别把分类器的输出换成数词的比例。</p>
</div>
</div>
</div>
</section>

### 12:43–14:27　有公式的文章，门槛该高还是低？

再换个目标。你希望模型数学特别好，那就去找一大批数学文本。讲义这里写 OpenMathText，讲的是 2023 年一项从 Common Crawl 找数学材料的工作。它没把任务全交给一个分类器。先用规则，比如有没有 LaTeX 命令；又用上了刚才那条生成路线，在一份已知的数学语料 ProofPile 上训练 KenLM，困惑度低过门槛的留下；再训 fastText，判断写的是不是数学。

<section class="lecture-slide rag-ppt" id="math" aria-labelledby="math-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="math-trace" title="事件选段 · step 61 · 先问有没有额外的数学证据"><img src="assets/trace/cs336-14-s061.webp" width="1600" height="576" alt="事件选段 · filtering 第 101 行。先问有没有额外的数学证据。固定讲义列出 KenLM 困惑度低于 15,000；fastText 一行分别写 0.17 和 0.8。讲者用是否出现 LaTeX 解释两档：已有线索时，额外要求较低。" /></figure>
<span>先问有没有额外的数学证据 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=61" title="新标签打开官网讲义，第 61 号事件（从 0 起）">step 61 · L101</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a> · 数学分类器的两道门槛</span></div></header>
<div>
<h4 id="math-title">先问有没有额外的数学证据</h4>
<p>固定讲义列出 KenLM 困惑度低于 15,000；fastText 一行分别写 0.17 和 0.8。讲者用是否出现 LaTeX 解释两档：已有线索时，额外要求较低。</p>
</div>
</div>
</div>
</section>

这里有两道不同的门槛。有 LaTeX，要求就更高……抱歉，说反了，**有 LaTeX 时门槛更低**；没有 LaTeX，才要求分类分数更高。这样收集到约一百五十亿个 token。课上举的比较是，靠这样的定向搜集，模型在数学上可以胜过用二十倍、却没这样筛过的数据训练的模型。讲义把语料和模型量级分别写成 14.7B token 和 1.4B 参数。

所以我说，质量过滤是工具。不存在所有人共用的“好”。如果你要的就是数学，那就真的可以去捞数学，让模型在这件事上进步。

### 14:27–15:05　一边是百科文章，另一边是百科引用的网页

把上一次说过的 GPT-3 放进这个框架。正例来自维基百科、WebText 一类材料，也就是 Reddit 上高赞帖子链出去的网页，还有书。负例一般从网上抽。训一个看词特征的线性分类器，分数越高，文章越有机会留下。

<section class="lecture-slide rag-ppt" id="gpt" aria-labelledby="gpt-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpt-trace" title="事件选段 · step 67 · 分高可以更容易留下，不一定一刀切"><img src="assets/trace/cs336-14-s067.webp" width="1600" height="522" alt="事件选段 · filtering 第 108 行。分高可以更容易留下，不一定一刀切。固定讲义的正例列出 Wikipedia、WebText2、Books1、Books2，负例抽自 Common Crawl。后面的保留函数用随机抽样，不是把模型分数本身当保留概率。" /></figure>
<span>分高可以更容易留下，不一定一刀切 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=67" title="新标签打开官网讲义，第 67 号事件（从 0 起）">step 67 · L108</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=880" title="从 14:40 打开原片（新标签页，原站可能有声音）" aria-label="从 14:40 打开原片（新标签页，原站可能有声音）"><time>14:40</time></a> · GPT-3 正负例和打分步骤</span></div></header>
<div>
<h4 id="gpt-title">分高可以更容易留下，不一定一刀切</h4>
<p>固定讲义的正例列出 Wikipedia、WebText2、Books1、Books2，负例抽自 Common Crawl。后面的保留函数用随机抽样，不是把模型分数本身当保留概率。</p>
</div>
</div>
</div>
</section>

再看第一篇 LLaMA。小心听这句话：这里做正例的是**维基百科引用的页面**，并不是百科词条本身。思路相同，但一换正例，模型要学的样子就变了。

<section class="lecture-slide rag-ppt" id="wiki" aria-labelledby="wiki-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="wiki-trace" title="事件选段 · step 70 · 沿引用走出百科"><img src="assets/trace/cs336-14-s070.webp" width="1600" height="360" alt="事件选段 · filtering 第 113 行。沿引用走出百科。从词条里的引用指向站外页面，把这些页面当正例，拿 Common Crawl 的样本作对照。问题已从“像不像百科”换成了“像不像百科会引用的网页”。" /></figure>
<span>沿引用走出百科 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=70" title="新标签打开官网讲义，第 70 号事件（从 0 起）">step 70 · L113</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）" aria-label="从 15:00 打开原片（新标签页，原站可能有声音）"><time>15:00</time></a> · LLaMA 与 RedPajama 的材料</span></div></header>
<div>
<h4 id="wiki-title">沿引用走出百科</h4>
<p>从词条里的引用指向站外页面，把这些页面当正例，拿 Common Crawl 的样本作对照。问题已从“像不像百科”换成了“像不像百科会引用的网页”。</p>
</div>
</div>
</div>
</section>

### 15:05–16:32　怎么把昂贵的判断用在很大的代码库上？

微软的 phi-1 很有意思，也可以这么看。现在原料是代码。怎样挑对初学者有教育意义的例子？先把问题写进提示里：一个想学基本编程概念的学生，读这份代码能学到多少？从 R 抽十万条交给 GPT-4，判成正例的拿出来作目标集。

<section class="lecture-slide rag-ppt" id="phi-target" aria-labelledby="phi-target-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="phi-target-trace" title="事件选段 · step 78 · 先让昂贵的模型标一小批"><img src="assets/trace/cs336-14-s078.webp" width="1600" height="414" alt="事件选段 · filtering 第 122 行。先让昂贵的模型标一小批。固定源码把 R 写作 The Stack 的 Python 子集。15:17–15:25 附近字幕的否定和连接关系不清，原料名称按讲义说明；没有据此断定讲者当时说了哪个连接词。" /></figure>
<span>先让昂贵的模型标一小批 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=78" title="新标签打开官网讲义，第 78 号事件（从 0 起）">step 78 · L122</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=950" title="从 15:50 打开原片（新标签页，原站可能有声音）" aria-label="从 15:50 打开原片（新标签页，原站可能有声音）"><time>15:50</time></a> · 三行原料、提示与目标集</span></div></header>
<div>
<h4 id="phi-target-title">先让昂贵的模型标一小批</h4>
<p>固定源码把 R 写作 The Stack 的 Python 子集。15:17–15:25 附近字幕的否定和连接关系不清，原料名称按讲义说明；没有据此断定讲者当时说了哪个连接词。</p>
</div>
</div>
</div>
</section>

看出区别了吗？这回 T 本身就是一个昂贵分类器的产物。有了这小批结果，再训便宜的分类器。他们用了随机森林，我猜 fastText 也可以试。最后拿便宜的模型去全体原料里挑正例。用新数据集训练，步数更少，成绩反而更高。

<section class="lecture-slide rag-ppt" id="phi-result" aria-labelledby="phi-result-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="phi-result-trace" title="事件选段 · step 83 · 看分数时别遮住步数"><img src="assets/trace/cs336-14-s083.webp" width="1600" height="576" alt="事件选段 · filtering 第 127 行。看分数时别遮住步数。讲义把预训练代码模型的表示交给随机森林。列出的两组语言模型均为 1.3B 参数：原 Python 子集训练 96K 步得 12.19%，新子集 36K 步得 17.68%。不是同一步数的对照。" /></figure>
<span>看分数时别遮住步数 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=83" title="新标签打开官网讲义，第 83 号事件（从 0 起）">step 83 · L127</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=980" title="从 16:20 打开原片（新标签页，原站可能有声音）" aria-label="从 16:20 打开原片（新标签页，原站可能有声音）"><time>16:20</time></a> · HumanEval 两行结果</span></div></header>
<div>
<h4 id="phi-result-title">看分数时别遮住步数</h4>
<p>讲义把预训练代码模型的表示交给随机森林。列出的两组语言模型均为 1.3B 参数：原 Python 子集训练 96K 步得 12.19%，新子集 36K 步得 17.68%。不是同一步数的对照。</p>
</div>
</div>
</div>
</section>

### 16:32–17:25　同样的分类法也能用来识别毒性

还有一份叫 Jigsaw Toxic Comments 的数据。项目希望人们在网上讨论得更好。数据来自维基百科讨论页。碰上争议大的话题，大家可能吵得很凶。有人把评论标出来，指出其中有没有有害内容。你同样可以定义正负例，训练分类器。

<section class="lecture-slide rag-ppt" id="toxic" aria-labelledby="toxic-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="toxic-trace" title="事件选段 · step 87 · 这次分类的对象是讨论区评论"><img src="assets/trace/cs336-14-s087.webp" width="1600" height="414" alt="事件选段 · filtering 第 132 行。这次分类的对象是讨论区评论。Dolma 例子里列出毒性、严重毒性、粗俗、威胁、侮辱、身份仇恨。识别哪类评论和最后要排除哪类文本，要分开决定。" /></figure>
<span>这次分类的对象是讨论区评论 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=87" title="新标签打开官网讲义，第 87 号事件（从 0 起）">step 87 · L132</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）" aria-label="从 17:00 打开原片（新标签页，原站可能有声音）"><time>17:00</time></a> · Jigsaw 标注类别</span></div></header>
<div>
<h4 id="toxic-title">这次分类的对象是讨论区评论</h4>
<p>Dolma 例子里列出毒性、严重毒性、粗俗、威胁、侮辱、身份仇恨。识别哪类评论和最后要排除哪类文本，要分开决定。</p>
</div>
</div>
</div>
</section>

到这里你们应该已经有几种做法可以借鉴了。说清楚自己要哪种数据，为它做个分类器，拿去筛 Common Crawl。可还有个问题，很容易被漏掉。

## 最好的那条曲线，为什么后来往上走了？

### 17:25–18:23　“0.9 最好”还差一个条件

拿什么数据，取决于打算训练什么样的模型，特别是打算训练多少 token。刚才分类器给你一个分数，你不能报出 0.9，就说这个门槛最好。如果只训练很短一段时间，一般想把最好的内容先给模型。要是训练很长，你可能愿意容忍一些相对差的内容。

<section class="lecture-slide rag-ppt" id="length" aria-labelledby="length-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="length-trace" title="事件选段 · step 91 · 先固定手里的原料"><img src="assets/trace/cs336-14-s091.webp" width="1600" height="360" alt="事件选段 · filtering 第 137 行。先固定手里的原料。短训练可以只取较少的精选文本。长训练如果仍要求同样严，能用的新文本可能不够，剩下的预算就要用来重读。" /></figure>
<span>先固定手里的原料 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=91" title="新标签打开官网讲义，第 91 号事件（从 0 起）">step 91 · L137</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1100" title="从 18:20 打开原片（新标签页，原站可能有声音）" aria-label="从 18:20 打开原片（新标签页，原站可能有声音）"><time>18:20</time></a> · 长短训练的取舍</span></div></header>
<div>
<h4 id="length-title">先固定手里的原料</h4>
<p>短训练可以只取较少的精选文本。长训练如果仍要求同样严，能用的新文本可能不够，剩下的预算就要用来重读。</p>
</div>
</div>
</div>
</section>

你当然可以说，那我想练得久，又想有更多好数据。要是挥挥魔杖就能变出来，我也想。问题在于手边只有这么大一个池子。

### 18:23–20:14　一条蓝线、一条紫线，还要看竖线

这是 Michael Ryan 做的一项初步实验。模型有 1.57 亿参数，取的是 Common Crawl 里非常小的一份，横向越往右，训练得越久。先看蓝色的 DCLM。损失一开始从这边往下降。相应颜色的竖线是什么意思？到这里见完一轮了，下一条是第二轮，如此下去。

<section class="lecture-slide rag-ppt" id="epochs" aria-labelledby="epochs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="epochs-trace" title="讲义原图 · step 92 · 横轴对数刻度；纵轴是评测损失，低一些好"><img src="assets/trace/cs336-14-s092.webp" width="1990" height="1234" alt="讲义原图 · filtering 第 138 行。横轴对数刻度；纵轴是评测损失，低一些好。图题是 d512、157M、100 WARCs。图例列出 dclm 每轮 97.6M token，resiliparse 每轮 4.42B。蓝线先降后升；紫线起初更高，却能继续往右走。竖虚线标的是不同库存的轮次，不是误差棒。" /></figure>
<span>横轴对数刻度；纵轴是评测损失，低一些好 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=92" title="新标签打开官网讲义，第 92 号事件（从 0 起）">step 92 · L138</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）" aria-label="从 19:00 打开原片（新标签页，原站可能有声音）"><time>19:00</time></a> · 训练量、损失与整轮标记</span></div></header>
<div>
<h4 id="epochs-title">横轴对数刻度；纵轴是评测损失，低一些好</h4>
<p>图题是 d512、157M、100 WARCs。图例列出 dclm 每轮 97.6M token，resiliparse 每轮 4.42B。蓝线先降后升；紫线起初更高，却能继续往右走。竖虚线标的是不同库存的轮次，不是误差棒。</p>
</div>
</div>
</div>
</section>

量不大，早晚要重复。第二回读同样的东西，模型还能学到东西，所以损失还在下降。再往右，开始过拟合，蓝线拐上去了。再看 resiliparse，课上把它当作基本没做质量过滤的比较组。开始差不少，但能一直练。到它也绕完一轮，下降才越来越慢。

还没怎么重复时，好数据的优势很明显。看得特别多以后，原先那小份精选数据就没那么理想了。你也许会说，明知道要过拟合，我用精选数据就提早停呀。对，这条线你大概会在低处停。可就算停在这儿，也还是可能不如拿较宽松的数据再训练久一点。

> **编者辨读**　18:40–18:46 的字幕把单位写成 “works”。这里的 100 WARCs 来自讲义图题；不能说已经听清了这个词。图上的点和课堂判断针对这次实验，不能读成任意规模的最优门槛。[换一份有两次抽样的实验对照](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-trial)

<section id="ask-runs" tabindex="-1" aria-label="问答：每个点只有一次训练，要不要置信区间？">

### 20:14–21:09　问答：每个点只有一次训练，要不要置信区间？

**学生：** 我问的是指标怎么算，不完全针对这张图。每个点对应一次训练，对吗？

**讲者：** 对。

**学生：** 反复训练做这类实验时，要不要算置信区间？还是每种设置做一遍就够了？

**讲者：** 也就是说，一点只来自一次训练，是不是应该多做几遍，把置信区间也报出来？理想情况下当然应该，这是好习惯。很多论文里很少看到，原因是每次训练都相当贵。就我们自己做过的实验而言，至少预训练这一块，我觉得通常还算稳定。

</section>

<section id="ask-long" tabindex="-1" aria-label="问答：好数据也能多练吧？">

### 21:09–21:56　问答：好数据也能多练吧？

**学生：** 刚才把高质量和长训练分开讲了，怎么不考虑两者一起用呢？如果能用好数据练得更久，收益也会递减吗？

**讲者：** 假如能拿到更多高质量材料，一直训练下去，收益会不会变小？只要数据集有限，任何一份数据迟早都会走到这一步。不过在图上，那条线可能就位于更低的地方，从这儿继续往下走。

> 提问末尾的英文字幕重复了同一比较项，没法确认学生原想对比的两边。这里按讲者明确复述的部分整理。20:20–21:40 的抽样画面是讲台，21:50 又见前面的图。

</section>

### 21:56–22:55　两条路得到示范材料

好，往下走。尤其在算力有限时，过滤对训出好模型太重要了。要真有无限计算，你尽可以想象拿所有东西去训一台巨大的模型；现实里谁都得挑。先认清想要的好材料长什么样，再训个分类器，把这个判断推广出去。

<section class="lecture-slide rag-ppt" id="recipe" aria-labelledby="recipe-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="recipe-trace" title="事件选段 · step 95 · 昂贵的判断可以只做在小样本上"><img src="assets/trace/cs336-14-s095.webp" width="1600" height="360" alt="事件选段 · filtering 第 142 行。昂贵的判断可以只做在小样本上。已有喜欢的数据集，可以直接拿它示范；没有现成的，就写提示标注一批原料，再让小分类器学着挑。分类器只能推广示范中的偏好。" /></figure>
<span>昂贵的判断可以只做在小样本上 · filtering</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=95" title="新标签打开官网讲义，第 95 号事件（从 0 起）">step 95 · L142</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1350" title="从 22:30 打开原片（新标签页，原站可能有声音）" aria-label="从 22:30 打开原片（新标签页，原站可能有声音）"><time>22:30</time></a> · 过滤小结</span></div></header>
<div>
<h4 id="recipe-title">昂贵的判断可以只做在小样本上</h4>
<p>已有喜欢的数据集，可以直接拿它示范；没有现成的，就写提示标注一批原料，再让小分类器学着挑。分类器只能推广示范中的偏好。</p>
</div>
</div>
</div>
</section>

你可以从一份自己特别喜欢的数据集出发，说我还想要更多这样的。也可以写提示请语言模型对大池子中的一批样本先筛一遍，用筛出的好东西教更小的分类器，然后让它去看其余数据。

> 这里的“全拿去训”只是在讨论计算约束。增加算力并不免除使用条款、隐私和安全方面的要求。

## 都是好文章，为什么还要扔掉一部分？

### 22:55–24:22　整站镜像和只改了几个文件的仓库

现在数据筛过一遍，姑且说留下的都是我们认定的好材料。可里面仍有重复。最直接的一种是完全相同。看看这些镜像站，镜像本来就是为了提供一份副本。爬虫未必聪明到知道两个站其实提供同样的东西。它把好几个站都走一遍，你就拿到了好几份。

<section class="lecture-slide rag-ppt" id="mirrors" aria-labelledby="mirrors-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mirrors-trace" title="事件选段 · step 100 · 在哪一层看才叫完全相同"><img src="assets/trace/cs336-14-s100.webp" width="1600" height="306" alt="事件选段 · deduplication 第 147 行。在哪一层看才叫完全相同。讲义从古登堡计划镜像和 GitHub 分叉讲起。整个项目可能已经不同，逐个文件看却仍有大块相同。23:30 的预览另见一页清单。" /></figure>
<span>在哪一层看才叫完全相同 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=100" title="新标签打开官网讲义，第 100 号事件（从 0 起）">step 100 · L147</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1400" title="从 23:20 打开原片（新标签页，原站可能有声音）" aria-label="从 23:20 打开原片（新标签页，原站可能有声音）"><time>23:20</time></a> · 两种重复，随后切到镜像清单</span></div></header>
<div>
<h4 id="mirrors-title">在哪一层看才叫完全相同</h4>
<p>讲义从古登堡计划镜像和 GitHub 分叉讲起。整个项目可能已经不同，逐个文件看却仍有大块相同。23:30 的预览另见一页清单。</p>
</div>
</div>
</div>
</section>

又比如你把一个代码仓库 fork 出来，的确做了修改，但大概只动了几个文件。余下 99% 可能原封不动。这样的重复比比皆是。还有一些不是明显的镜像，也看不出谁派生自谁，只差几个 token。也许有人抄了一下，也许两边都来自第三处。

### 24:22–25:47　只差一个逗号，要算两篇吗？

先看服务条款和许可证。MIT 许可在多少地方出现过？只要抄的时候没打错字，许可那一段很可能一模一样。可把它嵌进去的网页，其他部分可能完全不同。我们已经说过的页眉、页脚也会重复。

<section class="lecture-slide rag-ppt" id="pairs" aria-labelledby="pairs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pairs-trace" title="讲义原图 · step 104 · 高亮的是相同部分，空出的地方才值得细看"><img src="assets/trace/cs336-14-s104.webp" width="1248" height="494" alt="讲义原图 · deduplication 第 152 行。高亮的是相同部分，空出的地方才值得细看。Wiki-40B 两个奖项共用介绍格式；LM1B 的句子只差一个逗号；C4 两条航班广告替换了出发地、日期、班次和航线。对整行做精确比较会漏掉这些相似性。" /></figure>
<span>高亮的是相同部分，空出的地方才值得细看 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=104" title="新标签打开官网讲义，第 104 号事件（从 0 起）">step 104 · L152</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1520" title="从 25:20 打开原片（新标签页，原站可能有声音）" aria-label="从 25:20 打开原片（新标签页，原站可能有声音）"><time>25:20</time></a> · 三行文本并排对读</span></div></header>
<div>
<h4 id="pairs-title">高亮的是相同部分，空出的地方才值得细看</h4>
<p>Wiki-40B 两个奖项共用介绍格式；LM1B 的句子只差一个逗号；C4 两条航班广告替换了出发地、日期、班次和航线。对整行做精确比较会漏掉这些相似性。</p>
</div>
</div>
</div>
</section>

看 LM1B，也就是那个十亿词的基准，文章有些纯排版差异。一个版本有个逗号，另一个没有。我也不知道为什么，反正就是会碰到。再看这段，像广告吧？写一次模板，把加拿大换成美国，就又多了一条。你把算力花在不停读这种换几个实体的版本上，GPU 就白忙了。

### 25:47–26:17　一段奇怪的商品描述为什么值得追？

还有更极端的。这就是我为什么劝大家亲自看数据。有人查 C4，发现一段商品描述竟然有六万一千多份。往回追更怪，看着像在讲婚礼设计，查到的商品却是一款防毒面具。我也说不上怎么回事。网络就是这么奇怪。

<section class="lecture-slide rag-ppt" id="copies" aria-labelledby="copies-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="copies-trace" title="事件选段 · step 106 · 先按内容计数，再回去看页面"><img src="assets/trace/cs336-14-s106.webp" width="1600" height="360" alt="事件选段 · deduplication 第 155 行。先按内容计数，再回去看页面。固定讲义给出 61,036 次。这个数说的是同一段描述的出现次数，并不等于六万多种商品，也没有证明六万多张网页全文相同。" /></figure>
<span>先按内容计数，再回去看页面 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=106" title="新标签打开官网讲义，第 106 号事件（从 0 起）">step 106 · L155</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a> · 重复次数一行</span></div></header>
<div>
<h4 id="copies-title">先按内容计数，再回去看页面</h4>
<p>固定讲义给出 61,036 次。这个数说的是同一段描述的出现次数，并不等于六万多种商品，也没有证明六万多张网页全文相同。</p>
</div>
</div>
</div>
</section>

### 26:17–27:14　有三件事很容易混在一起

最直接的是效率。拿掉真副本，token 变少了，信息却基本没少。同一内容老在训练里出现，还容易被记住。这里引的工作就谈到这点。如果大量重复的恰好是有版权的材料，或者涉及隐私的材料，记住它就可能有别的问题。我想最普遍的理由仍然是，不愿意把计算浪费掉。

<section class="lecture-slide rag-ppt" id="memory" aria-labelledby="memory-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="memory-trace" title="事件选段 · step 111 · 一条是开销，一条是风险"><img src="assets/trace/cs336-14-s111.webp" width="1600" height="306" alt="事件选段 · deduplication 第 161 行。一条是开销，一条是风险。少读相同内容可以少算一些，也可能减少记忆。下一步说的去污染，要拿训练数据与被隔离的评测材料比较，检查的边界又不同。" /></figure>
<span>一条是开销，一条是风险 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=111" title="新标签打开官网讲义，第 111 号事件（从 0 起）">step 111 · L161</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1610" title="从 26:50 打开原片（新标签页，原站可能有声音）" aria-label="从 26:50 打开原片（新标签页，原站可能有声音）"><time>26:50</time></a> · 效率和记忆两条理由</span></div></header>
<div>
<h4 id="memory-title">一条是开销，一条是风险</h4>
<p>少读相同内容可以少算一些，也可能减少记忆。下一步说的去污染，要拿训练数据与被隔离的评测材料比较，检查的边界又不同。</p>
</div>
</div>
</div>
</section>

相关的另一件事是去污染，甚至可以说更重要。还是要查重合，只不过这次的要求很明确：别让测试集跑进训练集。[课程资料 · 为什么只删题目和选项的匹配串](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-overlap)

### 27:14–27:50　先说清楚你要删的是什么

去重怎么做？第一，拿什么当一项？句子、段落，还是整篇文档？第二，怎样才算匹配？必须一模一样吗？两边都有某个子项就算，还是要看共有子项占多大比例？第三，发现两页相同以后，怎么处理？一份也不留，还是留下其中一份？

<section class="lecture-slide rag-ppt" id="decide" aria-labelledby="decide-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="decide-trace" title="事件选段 · step 115 · 只说“去过重”还原不了结果"><img src="assets/trace/cs336-14-s115.webp" width="1600" height="414" alt="事件选段 · deduplication 第 166 行。只说“去过重”还原不了结果。把一句话当单位，和把它所在的整篇文章当单位，删掉的是不同东西。同一套匹配结果再配两种保留策略，最终语料仍然不同。" /></figure>
<span>只说“去过重”还原不了结果 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=115" title="新标签打开官网讲义，第 115 号事件（从 0 起）">step 115 · L166</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1660" title="从 27:40 打开原片（新标签页，原站可能有声音）" aria-label="从 27:40 打开原片（新标签页，原站可能有声音）"><time>27:40</time></a> · 比较单位、匹配和动作</span></div></header>
<div>
<h4 id="decide-title">只说“去过重”还原不了结果</h4>
<p>把一句话当单位，和把它所在的整篇文章当单位，删掉的是不同东西。同一套匹配结果再配两种保留策略，最终语料仍然不同。</p>
</div>
</div>
</div>
</section>

### 27:50–28:46　一篇文章能不能自己知道自己重复了？

过滤是就这一项提问：这一项好不好？不同项互不相干，很容易并行，扫一遍，工作量跟数据量大致成正比。即便是这样，我们还得想法把每次判断做得便宜些，用规则或者很小的模型。

去重恰恰是要拿这一项跟别的项比。总不能把每一对都摆出来，做平方量级的比较。到了互联网规模，还是希望开销接近线性。幸好算法领域给我们提供了一些很漂亮的想法。先从哈希说起。

<section class="lecture-slide rag-ppt" id="pairs-cost" aria-labelledby="pairs-cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pairs-cost-trace" title="事件选段 · step 117 · 线性是扩展目标"><img src="assets/trace/cs336-14-s117.webp" width="1600" height="306" alt="事件选段 · deduplication 第 169 行。线性是扩展目标。固定讲义指出非得看别项，不能逐篇独立决定。先按短键分组，是为了大幅缩小真正要碰面的范围；若一大团数据都挤进同一个桶，代价仍可能很高。" /></figure>
<span>线性是扩展目标 · deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=117" title="新标签打开官网讲义，第 117 号事件（从 0 起）">step 117 · L169</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1690" title="从 28:10 打开原片（新标签页，原站可能有声音）" aria-label="从 28:10 打开原片（新标签页，原站可能有声音）"><time>28:10</time></a> · 逐项和相互比较</span></div></header>
<div>
<h4 id="pairs-cost-title">线性是扩展目标</h4>
<p>固定讲义指出非得看别项，不能逐篇独立决定。先按短键分组，是为了大幅缩小真正要碰面的范围；若一大团数据都挤进同一个桶，代价仍可能很高。</p>
</div>
</div>
</div>
</section>

### 28:46–29:38　拿一个短值代表长字符串

大家应该都见过哈希函数。输入一份东西，比如一个字符串，输出一个整数，或者一个短得多的字符串。两个不同东西映到同一个值，就叫碰撞。

<section class="lecture-slide rag-ppt" id="hash" aria-labelledby="hash-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hash-trace" title="事件选段 · step 127 · 查表用的短键不能代替内容"><img src="assets/trace/cs336-14-s127.webp" width="1600" height="630" alt="事件选段 · hash_functions 第 187 行。查表用的短键不能代替内容。讲义把强调抗碰撞的用途和强调速度的查表用途并排。这里准备使用 MurmurHash；29:01–29:04 的字幕末词可疑，按讲义的不同输入、相同输出理解。" /></figure>
<span>查表用的短键不能代替内容 · hash_functions</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=127" title="新标签打开官网讲义，第 127 号事件（从 0 起）">step 127 · L187</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1770" title="从 29:30 打开原片（新标签页，原站可能有声音）" aria-label="从 29:30 打开原片（新标签页，原站可能有声音）"><time>29:30</time></a> · 哈希函数的取舍</span></div></header>
<div>
<h4 id="hash-title">查表用的短键不能代替内容</h4>
<p>讲义把强调抗碰撞的用途和强调速度的查表用途并排。这里准备使用 MurmurHash；29:01–29:04 的字幕末词可疑，按讲义的不同输入、相同输出理解。</p>
</div>
</div>
</div>
</section>

有的函数用在密码学或比特币之类的场合，讲究抗碰撞。还有些主要是为了快，比如用在哈希表里的，遇到碰撞也不至于出大问题。今天用后一类。拿个字符串，像这样，就得到一个数。

<section class="lecture-slide rag-ppt" id="hash-value" aria-labelledby="hash-value-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hash-value-trace" title="事件选段 · step 128 · 一个输入，一个整数"><img src="assets/trace/cs336-14-s128.webp" width="1600" height="306" alt="事件选段 · hash_functions 第 188 行。一个输入，一个整数。固定事件记录给字符串 hello 算出的 h 是 613153351。这是讲义的具体返回值，不是给字符串定义的永久编号。" /></figure>
<span>一个输入，一个整数 · hash_functions</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=128" title="新标签打开官网讲义，第 128 号事件（从 0 起）">step 128 · L188</a><span>原片 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1776" title="从 29:36 打开原片（新标签页，原站可能有声音）" aria-label="从 29:36 打开原片（新标签页，原站可能有声音）"><time>29:36</time></a> · 返回值与类型提示</span></div></header>
<div>
<h4 id="hash-value-title">一个输入，一个整数</h4>
<p>固定事件记录给字符串 hello 算出的 h 是 613153351。这是讲义的具体返回值，不是给字符串定义的永久编号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="hash-on-screen" aria-labelledby="hash-on-screen-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hash-on-screen-original" title="课堂截图 · 29:36 · 同一个结果，屏幕上多了两个逗号"><img src="assets/screen/cs336-14-t1776.webp" width="1920" height="1080" alt="29:36 课堂截图：同一个结果，屏幕上多了两个逗号。最下方黄色行对 hello 调用 mmh3.hash，左上角的 h 显示为 613,153,351。逗号是千位分隔符，旁边的 int 是类型提示；这个窗口里只有一个整数。" /></figure>
<span>同一个结果，屏幕上多了两个逗号</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1776" title="从 29:36 打开原片（新标签页，原站可能有声音）" aria-label="从 29:36 打开原片（新标签页，原站可能有声音）"><time>29:36</time></a></div></header>
<div>
<h4 id="hash-on-screen-title">同一个结果，屏幕上多了两个逗号</h4>
<p>最下方黄色行对 hello 调用 mmh3.hash，左上角的 h 显示为 613,153,351。逗号是千位分隔符，旁边的 int 是类型提示；这个窗口里只有一个整数。</p>
</div>
</div>
</div>
</section>

### 29:38–30:30　六个字符串怎么变成五个？

精确去重的想法很简单。以字符串为单位，完全匹配才算，匹配的一组只留一个。这儿有一列元素。给每个算个哈希，把相同键的放到一起，组里挑一个出来。看，重复的少了。

<section class="lecture-slide rag-ppt" id="exact" aria-labelledby="exact-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="exact-trace" title="事件选段 · step 138 · 调过顺序，还少了一个 hello"><img src="assets/trace/cs336-14-s138.webp" width="1600" height="414" alt="事件选段 · exact_deduplication 第 204 行。调过顺序，还少了一个 hello。输入是 Hello!、hello、hello there、hello、hi、bye。返回顺序是 hi、bye、hello、hello there、Hello!。没有去标点或统一大小写。示范直接按键取首项；要求严格相等时还要在组内核对实际内容。" /></figure>
<span>调过顺序，还少了一个 hello · exact_deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=138" title="新标签打开官网讲义，第 138 号事件（从 0 起）">step 138 · L204</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）" aria-label="从 30:00 打开原片（新标签页，原站可能有声音）"><time>30:00</time></a> · 输入与输出两个列表</span></div></header>
<div>
<h4 id="exact-title">调过顺序，还少了一个 hello</h4>
<p>输入是 Hello!、hello、hello there、hello、hi、bye。返回顺序是 hi、bye、hello、hello there、Hello!。没有去标点或统一大小写。示范直接按键取首项；要求严格相等时还要在组内核对实际内容。</p>
</div>
</div>
</div>
</section>

它好就好在容易讲清楚发生了什么。可面对一团乱的网页，这还不够；只差一点的往往匹配不上。还有，写这段程序的办法很多。我这么写是有点 MapReduce 的味道：各处分头算键，再按键汇到一起处理，比较容易并行，规模也就做得上去。

### 30:30–31:26　要是删的是文章中间三句话呢？

T5 那篇工作处理 Common Crawl 做出 C4，用的也是精确去重。只不过它拿连续三句话当一项，完全相同就只留一份。仔细想想，听着有点儿怪。两篇文章中间各有这么三句，只留一份，另一篇中间就得硬生生把那三句掏走。上下文也许再也连不上了。但他们确实这么做了。

<section class="lecture-slide rag-ppt" id="spans" aria-labelledby="spans-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="spans-trace" title="事件选段 · step 146 · 匹配准确也可能删错地方"><img src="assets/trace/cs336-14-s146.webp" width="1600" height="468" alt="事件选段 · exact_deduplication 第 214 行。匹配准确也可能删错地方。相同的是一个三句片段，后果却落在包含它的文档上。片段删掉之后，后面的代词、解释或结论可能再也找不到前提。" /></figure>
<span>匹配准确也可能删错地方 · exact_deduplication</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=146" title="新标签打开官网讲义，第 146 号事件（从 0 起）">step 146 · L214</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1870" title="从 31:10 打开原片（新标签页，原站可能有声音）" aria-label="从 31:10 打开原片（新标签页，原站可能有声音）"><time>31:10</time></a> · 三句窗口和连贯性警告</span></div></header>
<div>
<h4 id="spans-title">匹配准确也可能删错地方</h4>
<p>相同的是一个三句片段，后果却落在包含它的文档上。片段删掉之后，后面的代词、解释或结论可能再也找不到前提。</p>
</div>
</div>
</div>
</section>

## 这次要让相似的东西更容易撞上

### 31:26–32:45　用交集除以并集

怎样去掉近重复？得先把“近”定义出来。用一种很常见的集合相似度，叫 Jaccard。取两个集合的交集，数元素有多少；再数并集里的元素；前一个数除以后一个数。

<section class="lecture-slide rag-ppt" id="jaccard" aria-labelledby="jaccard-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="jaccard-trace" title="事件选段 · step 162 · 分母里的共同元素只数一次"><img src="assets/trace/cs336-14-s162.webp" width="1600" height="576" alt="事件选段 · jaccard_minhash 第 230 行。分母里的共同元素只数一次。A 为 1、2、3、4；B 为 1、2、3、5。交集有 3 项，并集有 5 项，得到 0.6。右侧变量窗口里的结果对应这两个非空集合。" /></figure>
<span>分母里的共同元素只数一次 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=162" title="新标签打开官网讲义，第 162 号事件（从 0 起）">step 162 · L230</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1930" title="从 32:10 打开原片（新标签页，原站可能有声音）" aria-label="从 32:10 打开原片（新标签页，原站可能有声音）"><time>32:10</time></a> · Jaccard 返回值</span></div></header>
<div>
<h4 id="jaccard-title">分母里的共同元素只数一次</h4>
<p>A 为 1、2、3、4；B 为 1、2、3、5。交集有 3 项，并集有 5 项，得到 0.6。右侧变量窗口里的结果对应这两个非空集合。</p>
</div>
</div>
</div>
</section>

在这儿，两边都有 1、2、3，合在一起有 1 到 5，所以是 0.6。这数从 0 到 1。两边毫不相干就是 0，两边相同就是 1。我们可以说，超过某个门槛，比方说 0.99，就算近重复。现在的问题是，能不能在线性量级的时间里找出这样的文档对？算法上有个老办法，叫 MinHash。

### 32:45–33:46　先别急，MinHash 只是第一步

嗯，我应该说第一步才对，还不是最后的答案。要找一个随机的哈希函数，使 A 和 B 碰撞的概率正好是它们的 Jaccard。为什么这很妙？一边是我们会高效处理的哈希，另一边是我们真正想要的相似度。现在随机取函数，就把两者连在一起了。

<section class="lecture-slide rag-ppt" id="mh" aria-labelledby="mh-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mh-trace" title="事件选段 · step 166 · 把随机性放在函数上"><img src="assets/trace/cs336-14-s166.webp" width="1600" height="522" alt="事件选段 · jaccard_minhash 第 237 行。把随机性放在函数上。先固定两份集合，然后对随机函数取概率。相似度是固定的，两份签名在这一位是不是相等却是随机事件。不能从一次命中反过来断定相似度。" /></figure>
<span>把随机性放在函数上 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=166" title="新标签打开官网讲义，第 166 号事件（从 0 起）">step 166 · L237</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）" aria-label="从 33:00 打开原片（新标签页，原站可能有声音）"><time>33:00</time></a> · 碰撞概率的定义</span></div></header>
<div>
<h4 id="mh-title">把随机性放在函数上</h4>
<p>先固定两份集合，然后对随机函数取概率。相似度是固定的，两份签名在这一位是不是相等却是随机事件。不能从一次命中反过来断定相似度。</p>
</div>
</div>
</div>
</section>

平时设计哈希，好像总想让不同项尽量落到不同地方。这里我偏偏想要碰撞，但不要随便碰。我要它跟相似程度配合得刚刚好：越像，越常撞。

### 33:46–34:18　为什么要取最小？

写出来其实很短。集合中的每个元素都算一次哈希，再取最小值。第一次看到可能会想，怎么忽然冒出一个最小值？换成最大值也行。这是在给所有元素排一个共同的先后次序，选出排头的那一个。

<section class="lecture-slide rag-ppt" id="minimum" aria-labelledby="minimum-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="minimum-trace" title="事件选段 · step 169 · 同一个种子，两边都用"><img src="assets/trace/cs336-14-s169.webp" width="1600" height="360" alt="事件选段 · jaccard_minhash 第 242 行。同一个种子，两边都用。函数输入包含集合和种子。函数体在讲义源码下一行：用这个种子算各元素的哈希，再取最小值。比较时两边要用同一把尺子。" /></figure>
<span>同一个种子，两边都用 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=169" title="新标签打开官网讲义，第 169 号事件（从 0 起）">step 169 · L242</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2030" title="从 33:50 打开原片（新标签页，原站可能有声音）" aria-label="从 33:50 打开原片（新标签页，原站可能有声音）"><time>33:50</time></a> · MinHash 定义附近</span></div></header>
<div>
<h4 id="minimum-title">同一个种子，两边都用</h4>
<p>函数输入包含集合和种子。函数体在讲义源码下一行：用这个种子算各元素的哈希，再取最小值。比较时两边要用同一把尺子。</p>
</div>
</div>
</div>
</section>

### 34:18–36:30　闭上眼睛，任抽一行放到最前面

把两个集合画成两列。每行是一个元素，出现填 1，没出现填 0。A 里是前四个；B 有前三个，没有 4，多一个 5。这叫特征矩阵。想象随机哈希把这些行重排了，比如 4、3、1、5、2，也可能是另一个顺序。现在问，按这个顺序，A 在哪一行先遇到 1，B 又在哪一行先遇到 1？

<section class="lecture-slide rag-ppt" id="matrix" aria-labelledby="matrix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="matrix-trace" title="事件选段 · step 176 · 先到的是 4，两个集合就错开了"><img src="assets/trace/cs336-14-s176.webp" width="1600" height="522" alt="事件选段 · jaccard_minhash 第 251 行。先到的是 4，两个集合就错开了。沿课堂举的 4、3、1、5、2 往下扫。A 在 4 停，B 要到 3 才停。若最先来的是 1、2、3 中任一个，两边会一起停下。" /></figure>
<span>先到的是 4，两个集合就错开了 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=176" title="新标签打开官网讲义，第 176 号事件（从 0 起）">step 176 · L251</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2070" title="从 34:30 打开原片（新标签页，原站可能有声音）" aria-label="从 34:30 打开原片（新标签页，原站可能有声音）"><time>34:30</time></a> · 五行两列的特征矩阵</span></div></header>
<div>
<h4 id="matrix-title">先到的是 4，两个集合就错开了</h4>
<p>沿课堂举的 4、3、1、5、2 往下扫。A 在 4 停，B 要到 3 才停。若最先来的是 1、2、3 中任一个，两边会一起停下。</p>
</div>
</div>
</div>
</section>

每个元素排第一的机会一样。1 在最前面，两列选到的就是同一项。2 呢？也是。3 也一样。如果先出来的是 4，A 有、B 没有，两边选到的必然不同；5 反过来，结论相同。

再盯着这张表看一眼。随机函数好比从这几行里选了一行做第一行。两边最小值相等，问的就是两边是不是在同一行停。这就是证明：挑到交集的机会有多大？五行里三行。对随机选择的函数来说，碰撞的概率正等于我们想要的相似度。

> **编者注**　上述论证用的是均匀随机排列，没有并列名次。用不同种子的普通哈希近似这个过程，要另看独立性和并列的影响。[用另一对集合自己试排](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-min)

### 36:30–37:29　让代码做一百次

现在用代码看一下。换一个种子，就换一个函数。一共一百个。每回检查 A 的 MinHash 和 B 的 MinHash 相不相等，最后只要数相等的那些，占全部尝试多大一部分。结果是 0.6。

<section class="lecture-slide rag-ppt" id="estimate" aria-labelledby="estimate-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="estimate-trace" title="事件选段 · step 184 · 这一次正好有六十次匹配"><img src="assets/trace/cs336-14-s184.webp" width="1600" height="414" alt="事件选段 · jaccard_minhash 第 262 行。这一次正好有六十次匹配。固定记录的 estimated_jaccard 为 0.6。后面有一条误差小于 0.01 的断言，检查的是这个输入与这批种子；换对文档或种子，不保证仍过关。" /></figure>
<span>这一次正好有六十次匹配 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=184" title="新标签打开官网讲义，第 184 号事件（从 0 起）">step 184 · L262</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a> · 原值和估计值两个读数</span></div></header>
<div>
<h4 id="estimate-title">这一次正好有六十次匹配</h4>
<p>固定记录的 estimated_jaccard 为 0.6。后面有一条误差小于 0.01 的断言，检查的是这个输入与这批种子；换对文档或种子，不保证仍过关。</p>
</div>
</div>
</div>
</section>

关键是不用先做所有两两比较。我可以单独给 A 算，单独给 B 算，再给别的集合算，最后找谁碰在了一起。到这里，关于 MinHash 有问题吗？

> 37:19.910–37:29.410 没有字幕，不能由停顿推断是否有人回答。

### 37:29–38:00　可我想要的明明是 0.99 以上

能哈希了，但一次碰撞没告诉我 Jaccard 过了门槛。我要找的是相似度高过 0.99 的 A 和 B。现在做到的只是说，两样东西相撞的机会等于 Jaccard。单拿这件事还不太好用，随机性太大，没法放心。

<section class="lecture-slide rag-ppt" id="once" aria-labelledby="once-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="once-trace" title="事件选段 · step 186 · 比例估计与单次命中是两件事"><img src="assets/trace/cs336-14-s186.webp" width="1600" height="414" alt="事件选段 · jaccard_minhash 第 265 行。比例估计与单次命中是两件事。一百次比较给一个匹配比例；拿其中一个函数分桶，只给出一个是或否。两者都不能自动替代任务要求的阈值判定。" /></figure>
<span>比例估计与单次命中是两件事 · jaccard_minhash</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=186" title="新标签打开官网讲义，第 186 号事件（从 0 起）">step 186 · L265</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2260" title="从 37:40 打开原片（新标签页，原站可能有声音）" aria-label="从 37:40 打开原片（新标签页，原站可能有声音）"><time>37:40</time></a> · 验证结果后的提醒</span></div></header>
<div>
<h4 id="once-title">比例估计与单次命中是两件事</h4>
<p>一百次比较给一个匹配比例；拿其中一个函数分桶，只给出一个是或否。两者都不能自动替代任务要求的阈值判定。</p>
</div>
</div>
</div>
</section>

## 四个位置全对，还是四个数全相同？

### 38:00–38:53　想要一段更陡的概率变化

接下来用局部敏感哈希，LSH。这是理论计算机科学里一个挺经典、也很漂亮的想法。前面的方法平均来看没错，越像就越常撞，但波动很大。我们希望过了一定相似度才很容易撞，没过时机会很小。所以要把概率的变化变陡，不能让它从头到尾都只是相似度本身。

<section class="lecture-slide rag-ppt" id="sharpen" aria-labelledby="sharpen-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="sharpen-trace" title="事件选段 · step 195 · 从直线走向陡坡"><img src="assets/trace/cs336-14-s195.webp" width="1600" height="414" alt="事件选段 · locality_sensitive_hashing 第 276 行。从直线走向陡坡。一次理想 MinHash 的命中概率就是相似度。下面组合多次尝试，想把不够像的压下去，把很像的抬上来；这仍是概率。" /></figure>
<span>从直线走向陡坡 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=195" title="新标签打开官网讲义，第 195 号事件（从 0 起）">step 195 · L276</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2330" title="从 38:50 打开原片（新标签页，原站可能有声音）" aria-label="从 38:50 打开原片（新标签页，原站可能有声音）"><time>38:50</time></a> · 单次碰撞与目标</span></div></header>
<div>
<h4 id="sharpen-title">从直线走向陡坡</h4>
<p>一次理想 MinHash 的命中概率就是相似度。下面组合多次尝试，想把不够像的压下去，把很像的抬上来；这仍是概率。</p>
</div>
</div>
</div>
</section>

### 38:53–39:33　把十二次比较分成三段

用更多的函数，先假定它们相互独立。这一段稍微技术一点，我们走慢些。把 n 个函数分成 b 段，每段 r 个，英文把一段叫一个 band。举个例子：12 个函数，3 段，每段 4 个。第一段是第 1 到 4 个；第二段，第 5 到 8 个；第三段，第 9 到 12 个。

<section class="lecture-slide rag-ppt" id="bands" aria-labelledby="bands-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bands-trace" title="事件选段 · step 202 · 一共十二个位置"><img src="assets/trace/cs336-14-s202.webp" width="1600" height="468" alt="事件选段 · locality_sensitive_hashing 第 285 行。一共十二个位置。在两篇文档上用同一套编号。竖线把签名切成 3 个 band，不是 4 个。下一步只在同一编号之间做比较。" /></figure>
<span>一共十二个位置 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=202" title="新标签打开官网讲义，第 202 号事件（从 0 起）">step 202 · L285</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2370" title="从 39:30 打开原片（新标签页，原站可能有声音）" aria-label="从 39:30 打开原片（新标签页，原站可能有声音）"><time>39:30</time></a> · 三组函数的排布</span></div></header>
<div>
<h4 id="bands-title">一共十二个位置</h4>
<p>在两篇文档上用同一套编号。竖线把签名切成 3 个 band，不是 4 个。下一步只在同一编号之间做比较。</p>
</div>
</div>
</div>
</section>

### 39:33–41:03　先按位置比，再把是非合起来

每个函数都会告诉你两边有没有碰上。现在把“整对算不算碰上”重新定义。只要存在一段，其中所有函数都返回相同的值……比如第 5、6、7、8 个都返回同一个值……抱歉，是这么回事：**第 5 个函数在 A 和 B 上的值相等，第 6 个函数在 A 和 B 上的值也相等**，第 7、第 8 个也都各自相等。这一段就触发了，这对就算命中。

<section class="lecture-slide rag-ppt" id="match" aria-labelledby="match-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="match-trace" title="事件选段 · step 203 · 40:06–40:31 的改口决定了比较方向"><img src="assets/trace/cs336-14-s203.webp" width="1600" height="414" alt="事件选段 · locality_sensitive_hashing 第 287 行。40:06–40:31 的改口决定了比较方向。若两边第 5 到 8 位同为 7、2、9、4，这段就命中。7 不必等于 2。反过来，即使两边都有这四个数，位置错开也不算对应位置全等。数列为编者举例。" /></figure>
<span>40:06–40:31 的改口决定了比较方向 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=203" title="新标签打开官网讲义，第 203 号事件（从 0 起）">step 203 · L287</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2420" title="从 40:20 打开原片（新标签页，原站可能有声音）" aria-label="从 40:20 打开原片（新标签页，原站可能有声音）"><time>40:20</time></a> · 整段命中条件</span></div></header>
<div>
<h4 id="match-title">40:06–40:31 的改口决定了比较方向</h4>
<p>若两边第 5 到 8 位同为 7、2、9、4，这段就命中。7 不必等于 2。反过来，即使两边都有这四个数，位置错开也不算对应位置全等。数列为编者举例。</p>
</div>
</div>
</div>
</section>

也可以是第一段全部对上，或者第三段全部对上。哪怕两段都对上也行。无需所有函数统统匹配。发挥作用的就是这套“与、或”组合：段内每一位都对，段与段之间只要任一段对。[试一次十二位签名](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-bands)

### 41:03–42:46　单段才一成机会，试五段有多少？

给定 A 和 B 的 Jaccard，现在按这个新定义，两边碰上的概率是多少？我们真的算一次。这回换参数，相似度 0.8，分成 5 段，每段 10 个函数。先指着其中一段问，它全部对上的机会多大？每一位都要对，所以是 0.8 的 r 次方。这个数通常很小，随 r 指数下降。

<section class="lecture-slide rag-ppt" id="fixed-band" aria-labelledby="fixed-band-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fixed-band-trace" title="事件选段 · step 210 · 先算指定一段"><img src="assets/trace/cs336-14-s210.webp" width="1600" height="522" alt="事件选段 · get_prob_collision 第 293 行。先算指定一段。此时 s 为 0.8，b 为 5，r 为 10，不再是上一例的 3 和 4。连续十个位置都对，概率约 0.107374。" /></figure>
<span>先算指定一段 · get_prob_collision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=210" title="新标签打开官网讲义，第 210 号事件（从 0 起）">step 210 · L293</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2510" title="从 41:50 打开原片（新标签页，原站可能有声音）" aria-label="从 41:50 打开原片（新标签页，原站可能有声音）"><time>41:50</time></a> · 单段概率的变量窗</span></div></header>
<div>
<h4 id="fixed-band-title">先算指定一段</h4>
<p>此时 s 为 0.8，b 为 5，r 为 10，不再是上一例的 3 和 4。连续十个位置都对，概率约 0.107374。</p>
</div>
</div>
</div>
</section>

要的是某一段对上，反过来就好算了。一段没对上的概率是 1 减掉刚才的数。这个结果提高到 b 次方，就是 b 段全部失手的概率。再用 1 减它，得到至少中了一次的概率。大约四成。比单段高，这很合理，因为现在给了你 b 次机会。

<section class="lecture-slide rag-ppt" id="any-band" aria-labelledby="any-band-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="any-band-trace" title="事件选段 · step 211 · 把五次都失败的情况扣掉"><img src="assets/trace/cs336-14-s211.webp" width="1600" height="576" alt="事件选段 · get_prob_collision 第 294 行。把五次都失败的情况扣掉。固定记录的结果约 0.433308。五段可能同时命中，不可直接把 0.107374 乘五当成答案。课堂所说的 0.4 是粗略数。" /></figure>
<span>把五次都失败的情况扣掉 · get_prob_collision</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=211" title="新标签打开官网讲义，第 211 号事件（从 0 起）">step 211 · L294</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2560" title="从 42:40 打开原片（新标签页，原站可能有声音）" aria-label="从 42:40 打开原片（新标签页，原站可能有声音）"><time>42:40</time></a> · 至少一段命中的返回值</span></div></header>
<div>
<h4 id="any-band-title">把五次都失败的情况扣掉</h4>
<p>固定记录的结果约 0.433308。五段可能同时命中，不可直接把 0.107374 乘五当成答案。课堂所说的 0.4 是粗略数。</p>
</div>
</div>
</div>
</section>

### 42:46–43:57　把概率画出来

横轴放相似度。我们刚才代入的是 0.8，再向上看命中概率。相似度为 0，概率就应当是 0；相似度为 1，概率是 1。注意中间这个很有意思的 S 形。我们希望某个门槛以下尽量不命中，过了尽量命中，最好像发生相变一样。把刚才那种函数画出来，就有这么个形状。

<section class="lecture-slide rag-ppt" id="curve" aria-labelledby="curve-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="curve-trace" title="讲义原图 · step 214 · 红线看倾向，蓝点看某次结果"><img src="assets/trace/cs336-14-s214.webp" width="1340" height="860" alt="讲义原图 · locality_sensitive_hashing 第 299 行。红线看倾向，蓝点看某次结果。蓝点只有入选与未入选两排，红线说明从少有命中到常常命中的趋势。原图右侧刻度有重复，不拿它查上例的具体参数或数值；0.433308 来自变量窗口。" /></figure>
<span>红线看倾向，蓝点看某次结果 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=214" title="新标签打开官网讲义，第 214 号事件（从 0 起）">step 214 · L299</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）" aria-label="从 43:00 打开原片（新标签页，原站可能有声音）"><time>43:00</time></a> · 红色曲线与蓝色散点</span></div></header>
<div>
<h4 id="curve-title">红线看倾向，蓝点看某次结果</h4>
<p>蓝点只有入选与未入选两排，红线说明从少有命中到常常命中的趋势。原图右侧刻度有重复，不拿它查上例的具体参数或数值；0.433308 来自变量窗口。</p>
</div>
</div>
</div>
</section>

### 43:57–45:03　分成十段，每段十个

好，换一串具体的数，从 0.7 一直到 0.98。先用 b 等于 10、r 也等于 10。按刚才的定义算出来，从大约 0.25 到接近 1。拿它来找一道界线，看起来还不赖。

<section class="lecture-slide rag-ppt" id="ten" aria-labelledby="ten-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ten-trace" title="事件选段 · step 233 · 看 0.7 和 0.9 两行"><img src="assets/trace/cs336-14-s233.webp" width="1600" height="468" alt="事件选段 · locality_sensitive_hashing 第 303 行。看 0.7 和 0.9 两行。十段、每段十个，0.7 的命中概率约 0.2491，0.9 约 0.9863。这一组结果是候选概率，尚未比较原集合是否达到指定标准。" /></figure>
<span>看 0.7 和 0.9 两行 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=233" title="新标签打开官网讲义，第 233 号事件（从 0 起）">step 233 · L303</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2660" title="从 44:20 打开原片（新标签页，原站可能有声音）" aria-label="从 44:20 打开原片（新标签页，原站可能有声音）"><time>44:20</time></a> · 第一组概率列表</span></div></header>
<div>
<h4 id="ten-title">看 0.7 和 0.9 两行</h4>
<p>十段、每段十个，0.7 的命中概率约 0.2491，0.9 约 0.9863。这一组结果是候选概率，尚未比较原集合是否达到指定标准。</p>
</div>
</div>
</div>
</section>

可你若把界线放在 0.9，低于它的仍有可能碰上。这就是误报。需要的话，可以在后面再把它们筛掉。上面那些则大多能留下。

> **编者注**　若最后要求真实 Jaccard 达标，可以只对这些候选重算。重算能去掉已入选的误报，却看不见从没入选的漏报。也有流程直接拿碰撞边成簇，见[FineWeb 的实际做法](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-cluster)。

### 45:03–45:51　增加一段里的行数

r 是一个桶里要一起检查的函数个数。把它增加，门槛附近的变化更陡，曲线往右走，一切都更难碰上。为什么？刚才那个指数变大了。看看低相似度这头，原来还有 0.25，现在只有 0.008 左右。对 Jaccard 较低的文档，这回很难命中了。

<section class="lecture-slide rag-ppt" id="rows" aria-labelledby="rows-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rows-trace" title="事件选段 · step 252 · 同样十段，单段加长一倍"><img src="assets/trace/cs336-14-s252.webp" width="1600" height="414" alt="事件选段 · locality_sensitive_hashing 第 306 行。同样十段，单段加长一倍。s 为 0.7 时，命中概率降到约 0.00795；即使 s 为 0.9，也只剩约 0.72645。少了误报，还可能多漏一些想要的结果。" /></figure>
<span>同样十段，单段加长一倍 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=252" title="新标签打开官网讲义，第 252 号事件（从 0 起）">step 252 · L306</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a> · 每段增加到二十行后的列表</span></div></header>
<div>
<h4 id="rows-title">同样十段，单段加长一倍</h4>
<p>s 为 0.7 时，命中概率降到约 0.00795；即使 s 为 0.9，也只剩约 0.72645。少了误报，还可能多漏一些想要的结果。</p>
</div>
</div>
</div>
</section>

### 45:51–46:38　再多给几次机会

这次增大 b，方向相反，曲线往左，命中容易了。它数的是有多少段。只要中一段就够了，多几段，当然多几次机会。对照这两列，刚才 0.9 才有七成多，这次到了九成多。低相似度这边也会上来，但看我们指的这处，上来得没那么多。

<section class="lecture-slide rag-ppt" id="more" aria-labelledby="more-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="more-trace" title="事件选段 · step 271 · 保留二十行，把段数加倍"><img src="assets/trace/cs336-14-s271.webp" width="1600" height="360" alt="事件选段 · locality_sensitive_hashing 第 309 行。保留二十行，把段数加倍。s 为 0.9 时，概率从约 0.72645 升到 0.92517；s 为 0.7 时，从约 0.00795 升到 0.01584。别把三个实验当作固定总长度：它们各用 100、200、400 个位置。" /></figure>
<span>保留二十行，把段数加倍 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=271" title="新标签打开官网讲义，第 271 号事件（从 0 起）">step 271 · L309</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2780" title="从 46:20 打开原片（新标签页，原站可能有声音）" aria-label="从 46:20 打开原片（新标签页，原站可能有声音）"><time>46:20</time></a> · 二十段的概率列表</span></div></header>
<div>
<h4 id="more-title">保留二十行，把段数加倍</h4>
<p>s 为 0.9 时，概率从约 0.72645 升到 0.92517；s 为 0.7 时，从约 0.00795 升到 0.01584。别把三个实验当作固定总长度：它们各用 100、200、400 个位置。</p>
</div>
</div>
</div>
</section>

选好 b 和 r，可以让过渡越来越尖。不过两个数都加，一样要多付代价。

<section class="lecture-slide rag-ppt" id="curves" aria-labelledby="curves-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="curves-trace" title="讲义原图 · step 272 · 向左还是向右，先看改的是哪个量"><img src="assets/trace/cs336-14-s272.webp" width="1340" height="860" alt="讲义原图 · locality_sensitive_hashing 第 310 行。向左还是向右，先看改的是哪个量。图例按 b 标出 50、25、20、5。增加段数会增加命中机会；图中没有列齐每条曲线的 r，不能反推它们就是刚才三个数表。48:00 是后面回看这幅图的预览。" /></figure>
<span>向左还是向右，先看改的是哪个量 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=272" title="新标签打开官网讲义，第 272 号事件（从 0 起）">step 272 · L310</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a> · 回看四条概率曲线</span></div></header>
<div>
<h4 id="curves-title">向左还是向右，先看改的是哪个量</h4>
<p>图例按 b 标出 50、25、20、5。增加段数会增加命中机会；图中没有列齐每条曲线的 r，不能反推它们就是刚才三个数表。48:00 是后面回看这幅图的预览。</p>
</div>
</div>
</div>
</section>

### 46:38–48:10　九千个位置，应该把门槛写成多少？

看一个更接近实际量级的设置。课上举的去重例子是 20 个 band，每个 450 行。大家先有个量级概念。一般可以用 $(1/b)^{1/r}$ 估计那段转折在哪儿。如果你想在相似度 0.9 附近分开，就想办法选 b 和 r，把这个数放在 0.9 那里，再去调过渡有多陡。

<section class="lecture-slide rag-ppt" id="turn" aria-labelledby="turn-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="turn-trace" title="事件选段 · step 277 · 0.9 是另举的目标，不是这次计算结果"><img src="assets/trace/cs336-14-s277.webp" width="1600" height="468" alt="事件选段 · locality_sensitive_hashing 第 316 行。0.9 是另举的目标，不是这次计算结果。讲义这一次让 b 等于 20、r 等于 450，算得约 0.993365。FineWeb 附录讨论另一个 9000 位设置，两个维度恰好相反；签名一样长，曲线却不同。" /></figure>
<span>0.9 是另举的目标，不是这次计算结果 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=277" title="新标签打开官网讲义，第 277 号事件（从 0 起）">step 277 · L316</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2840" title="从 47:20 打开原片（新标签页，原站可能有声音）" aria-label="从 47:20 打开原片（新标签页，原站可能有声音）"><time>47:20</time></a> · 段数、行数和近似位置</span></div></header>
<div>
<h4 id="turn-title">0.9 是另举的目标，不是这次计算结果</h4>
<p>讲义这一次让 b 等于 20、r 等于 450，算得约 0.993365。FineWeb 附录讨论另一个 9000 位设置，两个维度恰好相反；签名一样长，曲线却不同。</p>
</div>
</div>
</div>
</section>

为什么挑这个位置呢？回想一段全部命中的概率。在这个相似度上，正好是 1 除以 b。再算 A、B 整体的命中概率，就得到一个近乎固定的数。你看，是 0.64。可以把它理解成陡变中间的一个参照点。把两边越拉越开，下面趋向 0，上面趋向 1。

<section class="lecture-slide rag-ppt" id="pivot" aria-labelledby="pivot-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pivot-trace" title="事件选段 · step 281 · 这里不是五成分界"><img src="assets/trace/cs336-14-s281.webp" width="1600" height="468" alt="事件选段 · locality_sensitive_hashing 第 321 行。这里不是五成分界。一段命中的概率为 1/20，至少一段命中是 1 减去 0.95 的 20 次方，约 0.641514。让 b 增大时这个参照值趋于 1 减去 1/e；要比较陡峭度，还得控制转折位置。" /></figure>
<span>这里不是五成分界 · locality_sensitive_hashing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=281" title="新标签打开官网讲义，第 281 号事件（从 0 起）">step 281 · L321</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=2870" title="从 47:50 打开原片（新标签页，原站可能有声音）" aria-label="从 47:50 打开原片（新标签页，原站可能有声音）"><time>47:50</time></a> · 阈值与碰撞概率的变量窗</span></div></header>
<div>
<h4 id="pivot-title">这里不是五成分界</h4>
<p>一段命中的概率为 1/20，至少一段命中是 1 减去 0.95 的 20 次方，约 0.641514。让 b 增大时这个参照值趋于 1 减去 1/e；要比较陡峭度，还得控制转折位置。</p>
</div>
</div>
</div>
</section>

<section id="ask-lsh" tabindex="-1" aria-label="还有什么问题？">

### 48:10–48:55　还有什么问题？

关于 LSH 有问题吗？这里完整的名字是 MinHash LSH。LSH 是一个更一般的想法，可以配合不同的哈希办法。语言模型的数据去重这里关心的是 Jaccard，所以我们配的是 MinHash。去重这部分还有什么问题？

> 48:43.210–48:55.150 没有字幕。不从空隙补出一段问答。

</section>

<section id="across" tabindex="-1" aria-label="两个集合各自都清理过，还要查一次吗？">

### 48:55–49:21　两个集合各自都清理过，还要查一次吗？

再补一句。接下来你们会看到，训练材料经常是几份已经做好的数据集一起进来。每一份内部也许都去过重。可两份之间很可能重复，所以最好把整个训练集合放在一起再查一遍。实际并不总有人做这一步。

> 这里说的是检查跨来源重合。发现重合后是否只留一份，要结合保留策略看；[逐快照和全局处理](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-snapshots)给出了结果可能不同的例子。
</section>

## 两个库各拿一半，为什么小库要读五十次？

### 49:21–50:29　库里有什么，跟模型读什么是两回事

进入下一件事，数据混合。把之前做的串起来看：很原始的 HTML 或 PDF，变成文字，挑出好内容，再去掉重复，得到一组规模小些的好文档。通常这是针对**某个来源**做的。训练语言模型，用的却是好多个来源。

看这个网站。Marin 正在追踪下一次训练有哪些可用的数据。东西非常多：Nemotron、刚说过的 FinePDFs、一些机构藏书、代码，等等。问题是，把这些东西怎么组合到一起？

<section class="lecture-slide rag-ppt" id="marin" aria-labelledby="marin-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="marin-trace" title="讲义原图 · step 288 · 横条数库存，单位是十亿 token"><img src="assets/trace/cs336-14-s288.webp" width="2048" height="850" alt="讲义原图 · data_mixing 第 335 行。横条数库存，单位是十亿 token。固定讲义图按代码、数学、多语、网页和专门数据等类别着色。长条表示手头有多少，不能直接读成训练时抽多少。下方两张截图分别展示课堂打开的目录概览和数据集列表。" /></figure>
<span>横条数库存，单位是十亿 token · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=288" title="新标签打开官网讲义，第 288 号事件（从 0 起）">step 288 · L335</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a> · 现场打开 Marin 目录，并非图中同一截面</span></div></header>
<div>
<h4 id="marin-title">横条数库存，单位是十亿 token</h4>
<p>固定讲义图按代码、数学、多语、网页和专门数据等类别着色。长条表示手头有多少，不能直接读成训练时抽多少。下方两张截图分别展示课堂打开的目录概览和数据集列表。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="marin-catalog" aria-labelledby="marin-catalog-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="marin-catalog-original" title="课堂截图 · 50:00 · 库存可以按内容分，也可以按产生方式分"><img src="assets/screen/cs336-14-t3000.webp" width="1920" height="1080" alt="50:00 课堂截图：库存可以按内容分，也可以按产生方式分。目录顶部是 107 个数据集，共 18,085.1B 个词元。左图按网页、代码、数学等类别统计，右图按内容的产生方式分：原生 58.3%、机器翻译 12.9%、合成 28.8%。同一批数据被分了两次，不能把两张图的数量相加。" /></figure>
<span>库存可以按内容分，也可以按产生方式分</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></div></header>
<div>
<h4 id="marin-catalog-title">库存可以按内容分，也可以按产生方式分</h4>
<p>目录顶部是 107 个数据集，共 18,085.1B 个词元。左图按网页、代码、数学等类别统计，右图按内容的产生方式分：原生 58.3%、机器翻译 12.9%、合成 28.8%。同一批数据被分了两次，不能把两张图的数量相加。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="marin-list" aria-labelledby="marin-list-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="marin-list-original" title="课堂截图 · 50:10 · 把一条横条还原成一个数据集"><img src="assets/screen/cs336-14-t3010.webp" width="1920" height="1080" alt="50:10 课堂截图：把一条横条还原成一个数据集。在下面的表里找到 finepdfs，沿这一行向右读，tokens (B) 列为 1,186.47。再往右是类别和产生方式。库存表中没有给出每批训练样本应该从这一行抽多少。" /></figure>
<span>把一条横条还原成一个数据集</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3010" title="从 50:10 打开原片（新标签页，原站可能有声音）" aria-label="从 50:10 打开原片（新标签页，原站可能有声音）"><time>50:10</time></a></div></header>
<div>
<h4 id="marin-list-title">把一条横条还原成一个数据集</h4>
<p>在下面的表里找到 finepdfs，沿这一行向右读，tokens (B) 列为 1,186.47。再往右是类别和产生方式。库存表中没有给出每批训练样本应该从这一行抽多少。</p>
</div>
</div>
</div>
</section>

### 50:29–51:02　把 The Pile 的表读横一点

再翻一篇早些年的工作，The Pile。当时有这些组成部分。看这一列，他们给每一项分了一个权重。也就是说，有一个定义在来源上的概率分布。它究竟是怎么定出来的呢？

<section class="lecture-slide rag-ppt" id="pile" aria-labelledby="pile-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pile-trace" title="讲义原图 · step 290 · 原始容量、权重、轮数、有效容量"><img src="assets/trace/cs336-14-s290.webp" width="1240" height="915" alt="讲义原图 · data_mixing 第 338 行。原始容量、权重、轮数、有效容量。例如 Pile-CC 原有 227.12 GiB，权重 18.11%，算一轮。英语 Wikipedia 原有 6.38 GiB，权重 1.53%，算三轮。表中是容量及折算值，不可直接当成上图的 token 数。" /></figure>
<span>原始容量、权重、轮数、有效容量 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=290" title="新标签打开官网讲义，第 290 号事件（从 0 起）">step 290 · L338</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3050" title="从 50:50 打开原片（新标签页，原站可能有声音）" aria-label="从 50:50 打开原片（新标签页，原站可能有声音）"><time>50:50</time></a> · The Pile 组件表</span></div></header>
<div>
<h4 id="pile-title">原始容量、权重、轮数、有效容量</h4>
<p>例如 Pile-CC 原有 227.12 GiB，权重 18.11%，算一轮。英语 Wikipedia 原有 6.38 GiB，权重 1.53%，算三轮。表中是容量及折算值，不可直接当成上图的 token 数。</p>
</div>
</div>
</div>
</section>

### 51:02–52:35　三个来源，先试三种简单的方案

具体点。手里有三个来源，现在要填三个概率，这就叫数据混合。要是从第一性原理想……好吧，头一种做法恐怕正相反：看感觉。根据直觉手调。你们也许想不到，大家这么做的次数还真不少。刚才那组看起来就很像凭感觉定的。连比较新的论文也可能先用某种方法算一遍，再这里那里扳一点。

<section class="lecture-slide rag-ppt" id="mixture" aria-labelledby="mixture-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mixture-trace" title="事件选段 · step 294 · 三项相加等于一"><img src="assets/trace/cs336-14-s294.webp" width="1600" height="360" alt="事件选段 · data_mixing 第 343 行。三项相加等于一。固定讲义暂给 Wikipedia 0.3、Common Crawl 0.5、GitHub 0.2。它只是展示一份配方是什么样子，没说这三个数字经过了优化。" /></figure>
<span>三项相加等于一 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=294" title="新标签打开官网讲义，第 294 号事件（从 0 起）">step 294 · L343</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3070" title="从 51:10 打开原片（新标签页，原站可能有声音）" aria-label="从 51:10 打开原片（新标签页，原站可能有声音）"><time>51:10</time></a> · 三种数据与示例权重</span></div></header>
<div>
<h4 id="mixture-title">三项相加等于一</h4>
<p>固定讲义暂给 Wikipedia 0.3、Common Crawl 0.5、GitHub 0.2。它只是展示一份配方是什么样子，没说这三个数字经过了优化。</p>
</div>
</div>
</div>
</section>

也可以均匀抽。每取一个块，先等概率选来源。或者按库存比例来，有多少 token 就给多大权重。数据越多，分得越多，这也挺合理。可有个庞大又不怎么样的数据集，它可能一把吞掉大部分预算。好像还不太合适。

<section class="lecture-slide rag-ppt" id="baseline" aria-labelledby="baseline-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="baseline-trace" title="事件选段 · step 298 · “平均”要问平均给谁"><img src="assets/trace/cs336-14-s298.webp" width="1600" height="414" alt="事件选段 · data_mixing 第 348 行。“平均”要问平均给谁。来源均匀让三家各得三分之一；按库存比例则是让每一份库存得到大致相同的平均使用机会。庞大的来源在后一种做法下更有分量。" /></figure>
<span>“平均”要问平均给谁 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=298" title="新标签打开官网讲义，第 298 号事件（从 0 起）">step 298 · L348</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3130" title="从 52:10 打开原片（新标签页，原站可能有声音）" aria-label="从 52:10 打开原片（新标签页，原站可能有声音）"><time>52:10</time></a> · 手调、均匀和按库存比例</span></div></header>
<div>
<h4 id="baseline-title">“平均”要问平均给谁</h4>
<p>来源均匀让三家各得三分之一；按库存比例则是让每一份库存得到大致相同的平均使用机会。庞大的来源在后一种做法下更有分量。</p>
</div>
</div>
</div>
</section>

### 52:35–53:39　质量高就多给点，行吗？

直觉上当然该把更好的来源调高。可记住两件事。其一，要有多样性。文学、代码、论文，可能根本没法拿同一把尺子量。真能说这篇论文比这段代码质量高吗？你希望语言模型各方面都做得不错，总不能把全部概率押在论文上。

其二，每个来源都是有限的。给小来源太大权重，你很快就用完它，接下来只好一轮又一轮地练。说得直白一点，就是把**完全一样的那批 token** 反复拿来训练。第二点有些隐蔽，值得拆开看。

<section class="lecture-slide rag-ppt" id="finite" aria-labelledby="finite-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="finite-trace" title="事件选段 · step 302 · 一类材料不等于另一类材料的低分版"><img src="assets/trace/cs336-14-s302.webp" width="1600" height="468" alt="事件选段 · data_mixing 第 353 行。一类材料不等于另一类材料的低分版。文学和代码承担不同任务，不能只按一个质量分排序。即便确实想提高某一类的权重，也得先看看它的库存能不能满足需求。" /></figure>
<span>一类材料不等于另一类材料的低分版 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=302" title="新标签打开官网讲义，第 302 号事件（从 0 起）">step 302 · L353</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3210" title="从 53:30 打开原片（新标签页，原站可能有声音）" aria-label="从 53:30 打开原片（新标签页，原站可能有声音）"><time>53:30</time></a> · 多样性和库存上限</span></div></header>
<div>
<h4 id="finite-title">一类材料不等于另一类材料的低分版</h4>
<p>文学和代码承担不同任务，不能只按一个质量分排序。即便确实想提高某一类的权重，也得先看看它的库存能不能满足需求。</p>
</div>
</div>
</div>
</section>

### 53:39–54:23　训练一万亿，不等于有一万亿份不同的内容

只剩两个来源。叫它们“低”和“高”。低的有十万亿个 token，高的有一百亿。通常比较精选的那一份小得多。先来一个朴素的配方：均匀。高一半，低一半。计划训练一万亿个 token。

<section class="lecture-slide rag-ppt" id="stock" aria-labelledby="stock-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stock-trace" title="事件选段 · step 309 · 先分账，再看要绕多少轮"><img src="assets/trace/cs336-14-s309.webp" width="1600" height="360" alt="事件选段 · data_mixing 第 362 行。先分账，再看要绕多少轮。记号 T 表万亿，B 表十亿。库存分别是 10T 和 10B。预算只有 1T，一分为二，每边需要 500B；两边都得满足同样的需求。" /></figure>
<span>先分账，再看要绕多少轮 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=309" title="新标签打开官网讲义，第 309 号事件（从 0 起）">step 309 · L362</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3250" title="从 54:10 打开原片（新标签页，原站可能有声音）" aria-label="从 54:10 打开原片（新标签页，原站可能有声音）"><time>54:10</time></a> · 两份库存、各半与训练总量</span></div></header>
<div>
<h4 id="stock-title">先分账，再看要绕多少轮</h4>
<p>记号 T 表万亿，B 表十亿。库存分别是 10T 和 10B。预算只有 1T，一分为二，每边需要 500B；两边都得满足同样的需求。</p>
</div>
</div>
</div>
</section>

我说训练一万亿，没说每一个都不重复。指的是训练走了多少步，除以批量……或者说，乘以批量。

> **编者注**　按每个全局训练步实际消费的 token 数计量。如果每步一样多，总消费是步数乘每步 token 数；若 batch size 数的是序列，还要算进每条序列贡献的有效 token。

### 54:23–55:08　先看低的那一边

看这个量。低质量库里的一个元素，平均被拿去训练几次？也就是它见了几轮。把分给这一类的概率乘总训练 token 数，得到要向这边索取的量，再除以它一共有多少。这里小于 1。按一轮内顺着库读过去的想法，碰到其中的 5%，每个读一遍，就满足需求了。

<section class="lecture-slide rag-ppt" id="low" aria-labelledby="low-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="low-trace" title="事件选段 · step 310 · 五千亿只占这边的百分之五"><img src="assets/trace/cs336-14-s310.webp" width="1600" height="468" alt="事件选段 · data_mixing 第 363 行。五千亿只占这边的百分之五。500B 除以 10,000B，得到 0.05 轮。若是有放回的随机抽样，0.05 是平均暴露量，不能保证恰好有 5% 的不同内容被读过。" /></figure>
<span>五千亿只占这边的百分之五 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=310" title="新标签打开官网讲义，第 310 号事件（从 0 起）">step 310 · L363</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a> · 低质量库的轮数窗口</span></div></header>
<div>
<h4 id="low-title">五千亿只占这边的百分之五</h4>
<p>500B 除以 10,000B，得到 0.05 轮。若是有放回的随机抽样，0.05 是平均暴露量，不能保证恰好有 5% 的不同内容被读过。</p>
</div>
</div>
</div>
</section>

### 55:08–56:14　再看高的那一边

这边显示多少？50。因为我只有一百亿。既然一半一半，就得从这边取五千亿。上哪儿去找这么多？只好把每份反复看五十次。

<section class="lecture-slide rag-ppt" id="high" aria-labelledby="high-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="high-trace" title="事件选段 · step 311 · 还是五千亿，这边得绕五十圈"><img src="assets/trace/cs336-14-s311.webp" width="1600" height="522" alt="事件选段 · data_mixing 第 364 行。还是五千亿，这边得绕五十圈。500B 除以 10B 是 50 轮，比另一边的平均暴露量高一千倍。出问题的可能是权重和库存不相配，不能直接读成“好数据就该多训五十轮”。" /></figure>
<span>还是五千亿，这边得绕五十圈 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=311" title="新标签打开官网讲义，第 311 号事件（从 0 起）">step 311 · L364</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3310" title="从 55:10 打开原片（新标签页，原站可能有声音）" aria-label="从 55:10 打开原片（新标签页，原站可能有声音）"><time>55:10</time></a> · 高低两项轮数</span></div></header>
<div>
<h4 id="high-title">还是五千亿，这边得绕五十圈</h4>
<p>500B 除以 10B 是 50 轮，比另一边的平均暴露量高一千倍。出问题的可能是权重和库存不相配，不能直接读成“好数据就该多训五十轮”。</p>
</div>
</div>
</div>
</section>

这点非常重要。有些大模型训练就在这里出过错。不能光看一批数据长什么样，判断质量不错，随手定个分布就开始抽。这样恰好漏掉了一条信息：**这样的样本到底有多少？** 听明白了吗？这儿停一下，大家有问题吗？

<section id="ask-fifty" tabindex="-1" aria-label="问答：为什么非要五十轮？">

### 56:14–57:10　问答：为什么非要五十轮？

**学生：** 高质量数据……［有缺词］……低质量……［有缺词］。为什么起初就需要五十轮？是不是少得多的轮数就能得到差不多的表现？

**讲者：** 问得好。为什么要五十轮？我的意思恰好是，你并不需要五十轮。最坏也就是浪费计算……不，抱歉，**最好也不过是浪费计算，最坏还会过拟合**。之所以写出五十，是因为你进去随手填了那两个混合权重，不仔细盯着，结果就会不知不觉跑上五十轮。想带走的教训是，把各份数据到底训了几轮算出来。

> 56:04.260–56:14.800 无字幕。问话开头第 951、952 条有局部不可辨标记；后面关于五十轮的追问可以读到。[自己算一份只给 20% 仍然超额的配方](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-quota)

</section>

<section id="ask-batch" tabindex="-1" aria-label="问答：先跑十步 Python，再跑十步作文吗？">

### 57:10–58:25　问答：先跑十步 Python，再跑十步作文吗？

**学生：** 这个混合比例到了训练里，是怎样体现的？每步换吗？或者分十步一组，说我先要十步 Python 代码，再来十步散文？决定怎么排的时候，有什么直觉吗？

**讲者：** 也就是说，训练的时候，混合到底落在哪里？通常就是抽样。你得填一个 batch，对其中每个位置，都可以先抽它来自哪个组成部分，再从那里拿一条序列填进去。一条序列一般来自一个组成部分。并不是每取一个 token 就换一次来源。

所以一个 batch 里面就应该能混起来。比例是这样在批里体现的，然后用这个批训练，而不是说，这一步专门是代码，下一步……通常还是想把波动降下来，让一批里有些混合。[等概率抽两篇文章，token 也是一半吗？](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-batch)

</section>

### 58:25–60:00　给每个来源一个用完就停的额度

这个问题很早就被注意到了。UniMax 那篇工作训练多语模型，一眼就能看出有的语言材料太少，必须做点什么。早些时候有人从按量混合出发，把数量提高到某个幂次，让分布变平一些。

<section class="lecture-slide rag-ppt" id="unimax" aria-labelledby="unimax-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="unimax-trace" title="事件选段 · step 316 · 把上限先换成同一种单位"><img src="assets/trace/cs336-14-s316.webp" width="1600" height="522" alt="事件选段 · data_mixing 第 370 行。把上限先换成同一种单位。库存的幂从 0 变到 1，依次从来源均匀走到按量分配。讲义最后一行把请求量和 C 直接比较；若 C 表示轮数，右边应是 C 乘这个来源的 token 库存。" /></figure>
<span>把上限先换成同一种单位 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=316" title="新标签打开官网讲义，第 316 号事件（从 0 起）">step 316 · L370</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3570" title="从 59:30 打开原片（新标签页，原站可能有声音）" aria-label="从 59:30 打开原片（新标签页，原站可能有声音）"><time>59:30</time></a> · 尽量均匀但限制轮数</span></div></header>
<div>
<h4 id="unimax-title">把上限先换成同一种单位</h4>
<p>库存的幂从 0 变到 1，依次从来源均匀走到按量分配。讲义最后一行把请求量和 C 直接比较；若 C 表示轮数，右边应是 C 乘这个来源的 token 库存。</p>
</div>
</div>
</div>
</section>

这里干脆把约束写出来。尽量均匀地抽来源，但谁也不许超过硬性的轮数上限。例如我只允许从某个来源读二十轮。二十轮已经读完？没办法，这边不能再取，去别处。这相当于装了个保险。分配给一个来源的概率乘上训练 token 数，得到的请求量不能超出给它的额度。满足这条约束的混合有简单的算法可求。

## 小模型说这份配方好，大模型该不该照用？

### 60:00–60:45　如果要填五十个数呢？

换个方向。我们还没真正回答一开始该怎么定混合。要有五十个来源，就有五十个数等着你填。按库存比例不够好；要不估计一下质量，照质量的比例抽？还是启发式的。我觉得比较有章法、又容易看懂的一类是回归式混合，比如 RegMix、Olmix，以及类似的工作。

### 60:45–62:17　先把一次昂贵的试验换成许多便宜的试验

假设最终想训个大模型。先缩小到比如三亿参数，设有三个组成部分，试一批不同的权重。每组都真的训练一个小模型。这样得到一群小模型，每个模型在你选的目标上给你一个数，可以是某种下游指标，也可以是困惑度，取决于你要什么。

<section class="lecture-slide rag-ppt" id="regression" aria-labelledby="regression-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="regression-trace" title="讲义原图 · step 319 · 左上角是真正试过的配比，左下角是预测"><img src="assets/trace/cs336-14-s319.webp" width="1325" height="928" alt="讲义原图 · data_mixing 第 374 行。左上角是真正试过的配比，左下角是预测。第一行给 Hacker News、GitHub、PhilPapers 分别 9.5%、35.9%、54.6%，目标为 5.46。右边拟合并搜索，左下角换成 22.8%、67.0%、10.2%，标的是预测最低值 5.34，不能当作大模型实测。" /></figure>
<span>左上角是真正试过的配比，左下角是预测 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=319" title="新标签打开官网讲义，第 319 号事件（从 0 起）">step 319 · L374</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3670" title="从 61:10 打开原片（新标签页，原站可能有声音）" aria-label="从 61:10 打开原片（新标签页，原站可能有声音）"><time>61:10</time></a> · 四格回归搜索图</span></div></header>
<div>
<h4 id="regression-title">左上角是真正试过的配比，左下角是预测</h4>
<p>第一行给 Hacker News、GitHub、PhilPapers 分别 9.5%、35.9%、54.6%，目标为 5.46。右边拟合并搜索，左下角换成 22.8%、67.0%、10.2%，标的是预测最低值 5.34，不能当作大模型实测。</p>
</div>
</div>
</div>
</section>

现在有一堆点了。拿输入，也就是混合权重，去拟合输出，也就是损失。得到一个很便宜的模型，能回答“如果用这组配比训练，我会得到多大的损失”。然后优化这个混合……更准确地说，是**优化这个拟合出来的函数**，求一份最优配比，再把它给大模型。跟缩放律是不是有点像？先靠便宜计算回答问题，再放大。

### 62:17–63:27　拿哪些点拟合？拿什么当目标？

得做几处决定。试哪些配方？每份配方已经是一个概率分布，你还需要一套办法来抽这些分布，常见的是 Dirichlet 分布。拿什么回归？有人用线性模型，也有人用提升决策树。

<section class="lecture-slide rag-ppt" id="objective" aria-labelledby="objective-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="objective-trace" title="事件选段 · step 322 · 目标一变，搜出来的偏好也变"><img src="assets/trace/cs336-14-s322.webp" width="1600" height="360" alt="事件选段 · data_mixing 第 377 行。目标一变，搜出来的偏好也变。要选择抽配方的分布、拟合器和目标。还得选代理模型规模，在成本和推断可靠性之间取舍。别用最终要报告的测试题反复选配方。" /></figure>
<span>目标一变，搜出来的偏好也变 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=322" title="新标签打开官网讲义，第 322 号事件（从 0 起）">step 322 · L377</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）" aria-label="从 63:00 打开原片（新标签页，原站可能有声音）"><time>63:00</time></a> · 目标指标一行</span></div></header>
<div>
<h4 id="objective-title">目标一变，搜出来的偏好也变</h4>
<p>要选择抽配方的分布、拟合器和目标。还得选代理模型规模，在成本和推断可靠性之间取舍。别用最终要报告的测试题反复选配方。</p>
</div>
</div>
</div>
</section>

再就是目标。大家常用下游评测，但是要非常小心过拟合。我们在做预训练，本来想要一个通用模型，不是专门拟合那几项下游评测。如果手头一溜儿全是代码题，猜猜结果？提高所有代码数据的权重，这不用多高深的道理。回头请模型写首诗，才发现调过头。按比例抽、均匀抽至少没有这一种问题，因为它们根本不看下游成绩。

### 63:27–64:50　代理模型应该有多小？

还得决定小规模离大规模有多远。越小越便宜，可小得太过分，结果也许没有代表性。反过来，拿很大的模型做这些试验还有什么意义？那不如直接训练。这相当于把超参数搜索全放到最大规模，贵得做不起。

<section class="lecture-slide rag-ppt" id="methods" aria-labelledby="methods-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="methods-trace" title="讲义原图 · step 324 · 先按行找设计选择，再按列比方法"><img src="assets/trace/cs336-14-s324.webp" width="1371" height="878" alt="讲义原图 · data_mixing 第 379 行。先按行找设计选择，再按列比方法。表中把代理模型大小、试几种配方、如何抽样、拟合哪类函数和如何求解分开。RegMix 一列以 17 个域试 512 组，OlmixBase 一列写 3(m+1) 组，另有是否限制重复的区别。" /></figure>
<span>先按行找设计选择，再按列比方法 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=324" title="新标签打开官网讲义，第 324 号事件（从 0 起）">step 324 · L379</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3860" title="从 64:20 打开原片（新标签页，原站可能有声音）" aria-label="从 64:20 打开原片（新标签页，原站可能有声音）"><time>64:20</time></a> · 多种搜索方法的比较表</span></div></header>
<div>
<h4 id="methods-title">先按行找设计选择，再按列比方法</h4>
<p>表中把代理模型大小、试几种配方、如何抽样、拟合哪类函数和如何求解分开。RegMix 一列以 17 个域试 512 组，OlmixBase 一列写 3(m+1) 组，另有是否限制重复的区别。</p>
</div>
</div>
</div>
</section>

Olmix 那篇有张挺好的表，把许多能放到同一框架里的方法摆到一起。代理模型常在几千万参数这个量级。还要决定抽多少份配方。这里 m 是混合里的参数数目……抱歉，是**域的数目**。可以用 Dirichlet，也可以用指数网格。回归可以作对数线性拟合，往往效果不错。最后还有不同办法解这个优化问题。

### 64:50–66:24　要相信两件并不当然成立的事

第一，回归器只在一批小训练上拟合。接下来你还要优化它。问题在于，到了它认为最好的那个点，它还准不准？如果只是从原来的分布里随机抽一份配方，拿来预测，这跟日常讲的泛化差不多，大概还行。做优化就不同了。它会往极端走，可能恰好走到你几乎没试过的地方。

<section class="lecture-slide rag-ppt" id="two-hopes" aria-labelledby="two-hopes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-hopes-trace" title="事件选段 · step 326 · 两道检查不能互相替代"><img src="assets/trace/cs336-14-s326.webp" width="1600" height="252" alt="事件选段 · data_mixing 第 381 行。两道检查不能互相替代。先问最小值附近的预测是否可靠，再问小训练选出的好配方放大是否仍好。随便抽一点预测得准，不能同时回答这两个问题。" /></figure>
<span>两道检查不能互相替代 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=326" title="新标签打开官网讲义，第 326 号事件（从 0 起）">step 326 · L381</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）" aria-label="从 66:00 打开原片（新标签页，原站可能有声音）"><time>66:00</time></a> · 比较表下面的两个期望</span></div></header>
<div>
<h4 id="two-hopes-title">两道检查不能互相替代</h4>
<p>先问最小值附近的预测是否可靠，再问小训练选出的好配方放大是否仍好。随便抽一点预测得准，不能同时回答这两个问题。</p>
</div>
</div>
</div>
</section>

第二，你得相信小规模的最优混合可以移到大规模。我觉得至少在开放社区常做的那些规模，这件事好像常常行得通，或者说，还没明显错得离谱。但规模效应明摆着。想想前面那幅过滤图，训练多很多 token 时，相对低质量的材料可能也值得用。最优点当然未必一样。这一跃要谨慎。

### 66:24–67:39　小模型为什么会爱上维基百科？

等等，有一种规模效应我们明明已经见过，是可以想办法处理的。还拿那两份库存：十万亿低质量，一百亿高质量。用很少的 token 训练一个小模型，也许你就把绝大部分概率压在高质量上了。这是我举的假想例子。量那么少，还没开始反复转圈。模型可能给你这样的感觉：“维基百科太棒了，干脆全用它吧。”

<section class="lecture-slide rag-ppt" id="proxy" aria-labelledby="proxy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="proxy-trace" title="事件选段 · step 332 · 小实验没有付过重读的代价"><img src="assets/trace/cs336-14-s332.webp" width="1600" height="468" alt="事件选段 · data_mixing 第 389 行。小实验没有付过重读的代价。固定讲义示例把 90% 分给仅有 10B 的小库。若小实验用 10B，需求是 9B；大实验用 1T，需求就成 900B。后者相当于九十轮，不是前者的训练条件。" /></figure>
<span>小实验没有付过重读的代价 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=332" title="新标签打开官网讲义，第 332 号事件（从 0 起）">step 332 · L389</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4020" title="从 67:00 打开原片（新标签页，原站可能有声音）" aria-label="从 67:00 打开原片（新标签页，原站可能有声音）"><time>67:00</time></a> · 小训练偏向高质量的例子</span></div></header>
<div>
<h4 id="proxy-title">小实验没有付过重读的代价</h4>
<p>固定讲义示例把 90% 分给仅有 10B 的小库。若小实验用 10B，需求是 9B；大实验用 1T，需求就成 900B。后者相当于九十轮，不是前者的训练条件。</p>
</div>
</div>
</div>
</section>

真把这个比例给大模型，你会在那点高质量数据上转非常多圈，过拟合就麻烦了。怎么办？刚才提的 Olmix 里面就有一种解法，给轮数封顶。这是一个选择。

### 67:39–68:25　把匮乏也缩到小实验里

另一个办法可能有几个名字，其中一个叫模拟轮次，simulated epoching。原则是让小规模看起来像大规模。其实是这门课一再出现的主题。还记得 μP 吗？用恰当的参数化，让超参数有机会迁移。这里也是一样。不能小训练从来没见过重复，大训练却反复读，那对数据做的是两种性质都不一样的操作。

<section class="lecture-slide rag-ppt" id="downsample" aria-labelledby="downsample-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="downsample-trace" title="事件选段 · step 336 · 训练预算缩多少，可用库存也缩多少"><img src="assets/trace/cs336-14-s336.webp" width="1600" height="360" alt="事件选段 · data_mixing 第 394 行。训练预算缩多少，可用库存也缩多少。68:25–68:32 的英文字幕有一个词写成 downstream。按前后明确的百分之一以及固定讲义的 downsample，这里指下采样，不是换成下游任务。" /></figure>
<span>训练预算缩多少，可用库存也缩多少 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=336" title="新标签打开官网讲义，第 336 号事件（从 0 起）">step 336 · L394</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4110" title="从 68:30 打开原片（新标签页，原站可能有声音）" aria-label="从 68:30 打开原片（新标签页，原站可能有声音）"><time>68:30</time></a> · 按比例缩小各来源</span></div></header>
<div>
<h4 id="downsample-title">训练预算缩多少，可用库存也缩多少</h4>
<p>68:25–68:32 的英文字幕有一个词写成 downstream。按前后明确的百分之一以及固定讲义的 downsample，这里指下采样，不是换成下游任务。</p>
</div>
</div>
</div>
</section>

### 68:25–69:36　一百亿对一万亿

小训练看一百亿个 token，大训练看一万亿。那就按一百分之一去抽每一个来源。拿这份缩过的库存来做刚才的配比试验，之前特别有吸引力的解，可能看起来就没那么好了。

<section class="lecture-slide rag-ppt" id="simulated" aria-labelledby="simulated-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="simulated-trace" title="事件选段 · step 342 · 大库缩到 100B，小库缩到 0.1B"><img src="assets/trace/cs336-14-s342.webp" width="1600" height="522" alt="事件选段 · data_mixing 第 398 行。大库缩到 100B，小库缩到 0.1B。固定记录的比例为 0.01。给小库 90% 的话，10B 的训练要从 0.1B 里支出 9B，仍是九十轮。对齐的是平均重复压力，不是模型能力。" /></figure>
<span>大库缩到 100B，小库缩到 0.1B · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=342" title="新标签打开官网讲义，第 342 号事件（从 0 起）">step 342 · L398</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4130" title="从 68:50 打开原片（新标签页，原站可能有声音）" aria-label="从 68:50 打开原片（新标签页，原站可能有声音）"><time>68:50</time></a> · 下采样比例及两份缩小后的库存</span></div></header>
<div>
<h4 id="simulated-title">大库缩到 100B，小库缩到 0.1B</h4>
<p>固定记录的比例为 0.01。给小库 90% 的话，10B 的训练要从 0.1B 里支出 9B，仍是九十轮。对齐的是平均重复压力，不是模型能力。</p>
</div>
</div>
</div>
</section>

因为这时你拿不到全套维基百科，只能拿其中很小的一份。立刻会发现，天哪，要反复读这么多遍。损失可能变得很差。优化时就会去找平衡一些的方案。也就是说，还在小规模的时候，就把大训练会遇到的数据稀缺模拟出来了。

<section class="lecture-slide rag-ppt" id="balance" aria-labelledby="balance-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="balance-trace" title="事件选段 · step 345 · 换一组数看看会发生什么"><img src="assets/trace/cs336-14-s345.webp" width="1600" height="306" alt="事件选段 · data_mixing 第 401 行。换一组数看看会发生什么。讲义随后手写低、高为 0.7、0.3；高质量那一边仍要读三十轮。这只展示从九成退到三成的方向，没有给出一次求解实测的最优比例。" /></figure>
<span>换一组数看看会发生什么 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=345" title="新标签打开官网讲义，第 345 号事件（从 0 起）">step 345 · L401</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4170" title="从 69:30 打开原片（新标签页，原站可能有声音）" aria-label="从 69:30 打开原片（新标签页，原站可能有声音）"><time>69:30</time></a> · 改配比的示例行</span></div></header>
<div>
<h4 id="balance-title">换一组数看看会发生什么</h4>
<p>讲义随后手写低、高为 0.7、0.3；高质量那一边仍要读三十轮。这只展示从九成退到三成的方向，没有给出一次求解实测的最优比例。</p>
</div>
</div>
</div>
</section>

### 69:36–70:43　要小心自己优化的到底是什么

这一节归根结底是，有百科、通用网页、代码，还有不知从哪儿收集来的一批数学材料，怎么平衡？回归式混合给了我们一套挺好的思考框架。在小规模估计从配比到损失的函数，优化，再往大规模推广。

<section class="lecture-slide rag-ppt" id="mix-end" aria-labelledby="mix-end-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mix-end-trace" title="事件选段 · step 349 · 优化前补上最容易漏的约束"><img src="assets/trace/cs336-14-s349.webp" width="1600" height="522" alt="事件选段 · data_mixing 第 406 行。优化前补上最容易漏的约束。可以直接给轮数封顶，或让代理训练也遇到缺数据。两种办法都针对重复与过拟合；评测目标选偏了，仍要另外解决。" /></figure>
<span>优化前补上最容易漏的约束 · data_mixing</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=349" title="新标签打开官网讲义，第 349 号事件（从 0 起）">step 349 · L406</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4220" title="从 70:20 打开原片（新标签页，原站可能有声音）" aria-label="从 70:20 打开原片（新标签页，原站可能有声音）"><time>70:20</time></a> · 混合小结</span></div></header>
<div>
<h4 id="mix-end-title">优化前补上最容易漏的约束</h4>
<p>可以直接给轮数封顶，或让代理训练也遇到缺数据。两种办法都针对重复与过拟合；评测目标选偏了，仍要另外解决。</p>
</div>
</div>
</div>
</section>

务必小心轮数和过拟合。要么封顶，要么模拟。再抽象一点，无论想优化什么，都得小心，真的很容易把错误的东西优化得非常好。进入下一个话题前，有人想问数据混合吗？

<section id="ask-small" tabindex="-1" aria-label="问答：缩得太小，连一次都读不到呢？">

### 70:43–71:43　问答：缩得太小，连一次都读不到呢？

**学生：** 下采样之后，数据会不会少到很难推广？

**讲者：** 你是问会不会得到一个小得过头的数据集？当然会。有时真的只剩一点点 token。我猜结果会是，优化出来的方案只给它很小的概率，放回大规模以后，也许又能拿到合适数量的 token。原则上说得通。可也有取整问题。本来打算在这个来源上跑一轮，一不小心取成零轮，完全没训。遇到这种情况可以作专门安排，比如保证在这份数据上至少走一轮。

> 这是讲者提出的处理想法，不是取整无影响的保证。[把预算和库存各缩一百倍](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-proxy)

</section>

<section id="ask-grid" tabindex="-1" aria-label="问答：同一份网页库内部也能混吗？">

### 71:43–72:56　问答：同一份网页库内部也能混吗？

**学生：** 这里不同来源似乎恰好对应不同主题。有没有人拿一个本身就很多样的数据集，在它里面做混合？

**讲者：** 是问混合的单位到底是什么，不同领域，还是同一库里面也行？对，这点我刚才忘了提，多谢你问。Nemotron 那篇……［这里有缺词］。就说我只交给你一份 Common Crawl 吧。你能把它再分开，按域分，也有整理网页的工具能按主题分。另一边又可以按质量筛。

这样就有了一张二维网格。一个轴是领域，一个轴是质量，每个小格都可以当一项来配。这是自动确定混合单元的一种方式。再往上，还可以加上别人专门交给你的额外来源。

> 72:15.150–72:17.430 的字幕有不可辨标记，后面提到网页整理工具的团队名也不明确，不补归属。70:50–73:00 的抽样画面主要是讲台，没有把这张口头网格冒充讲义原图。
</section>

## 一百二十万条回答，背后有多少道题？

### 72:56–73:48　从打基础转向做任务

最后很快看一下后训练的数据。到目前为止我们讲的大体是预训练，也许还包括中期训练。材料通常不依赖某个具体任务。RegMix 那部分有点例外，那里你确实在努力让某个损失变小，但数据本身还是比较通用，想培养的是基本能力。

到了后训练，数据就紧紧跟着任务走了。我不准备作全面综述，只挑最近发布的几份有意思的数据集，尤其是代码方面的。现在大家对它很感兴趣。

### 73:48–74:52　先有环境，再有题，最后才是回答

<section class="lecture-slide rag-ppt" id="teacher" aria-labelledby="teacher-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="teacher-trace" title="事件选段 · step 356 · 环境、任务、响应分别从哪儿来"><img src="assets/trace/cs336-14-s356.webp" width="1600" height="360" alt="事件选段 · post_training_data 第 413 行。环境、任务、响应分别从哪儿来。做软件题时，环境可以是一个仓库，任务是交给模型的问题，回答则可能是一连串操作。换个回答者，未必多了一道题。" /></figure>
<span>环境、任务、响应分别从哪儿来 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=356" title="新标签打开官网讲义，第 356 号事件（从 0 起）">step 356 · L413</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4450" title="从 74:10 打开原片（新标签页，原站可能有声音）" aria-label="从 74:10 打开原片（新标签页，原站可能有声音）"><time>74:10</time></a> · 三步采集方式</span></div></header>
<div>
<h4 id="teacher-title">环境、任务、响应分别从哪儿来</h4>
<p>做软件题时，环境可以是一个仓库，任务是交给模型的问题，回答则可能是一连串操作。换个回答者，未必多了一道题。</p>
</div>
</div>
</div>
</section>

通常怎么做？定一组环境，想代码就把它理解成一批 GitHub 仓库。再定一组任务或者提示。最后从一个强模型那里收集回答，它就是教师。所以至少看开放社区，后训练数据差不多全是……应该说大部分是合成出来的。

你也可以把这个强模型换成人，只是慢而且贵。往前推几年，站在能力最前沿时，要请很多人、花很多钱来写回答。现在即使在前沿，也能用人和 AI 一起工作的混合做法。这里想强调的是，总得有个教师提供回答。

### 74:52–76:26　OpenThoughts 从哪里找题？

一个例子叫 OpenThoughts。o1 出来那阵，很多目光转向推理，尤其数学和科学。大家在想，怎么为这些能力弄到好用的后训练数据？最后他们用这里这个教师模型，做出了一百二十万个例子。

<section class="lecture-slide rag-ppt" id="open" aria-labelledby="open-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="open-trace" title="事件选段 · step 358 · 先别把 1.2M 写到题目数旁边"><img src="assets/trace/cs336-14-s358.webp" width="1600" height="360" alt="事件选段 · post_training_data 第 416 行。先别把 1.2M 写到题目数旁边。固定讲义指明教师是 QwQ-32B，共有 27 个人工与合成材料来源。1.2M 是制作完成后的例子数；一个提示可以对应许多回答。" /></figure>
<span>先别把 1.2M 写到题目数旁边 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=358" title="新标签打开官网讲义，第 358 号事件（从 0 起）">step 358 · L416</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4520" title="从 75:20 打开原片（新标签页，原站可能有声音）" aria-label="从 75:20 打开原片（新标签页，原站可能有声音）"><time>75:20</time></a> · 项目名、教师和规模</span></div></header>
<div>
<h4 id="open-title">先别把 1.2M 写到题目数旁边</h4>
<p>固定讲义指明教师是 QwQ-32B，共有 27 个人工与合成材料来源。1.2M 是制作完成后的例子数；一个提示可以对应许多回答。</p>
</div>
</div>
</div>
</section>

环境、任务、问题从何而来？他们找了很多渠道。有人写的东西，课上提到 Stack Exchange、NuminaMath，也有合成的。现在看到的还只是代码这一部分的一个子集，数学、化学还有更多。项目很大，很多人都帮了忙。

<section class="lecture-slide rag-ppt" id="questions" aria-labelledby="questions-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="questions-trace" title="讲义原图 · step 360 · 同样叫代码题，题型差得很远"><img src="assets/trace/cs336-14-s360.webp" width="1240" height="862" alt="讲义原图 · post_training_data 第 418 行。同样叫代码题，题型差得很远。清单既有 CodeGolf 这类力求字符最少的题，也有代码评审、多语练习及合成题集。各行写的是前端来源的规模，不等于最后按这些数相加得到的训练规模。" /></figure>
<span>同样叫代码题，题型差得很远 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=360" title="新标签打开官网讲义，第 360 号事件（从 0 起）">step 360 · L418</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a> · 代码题清单</span></div></header>
<div>
<h4 id="questions-title">同样叫代码题，题型差得很远</h4>
<p>清单既有 CodeGolf 这类力求字符最少的题，也有代码评审、多语练习及合成题集。各行写的是前端来源的规模，不等于最后按这些数相加得到的训练规模。</p>
</div>
</div>
</div>
</section>

有些是编程练习，有些更贴近真实工作……嗯，CodeGolf 可能实在算不上真实。这里的 Code Review 大概就实际得多。

### 76:26–77:13　数学做得最好的老师，教出来的学生也最好吗？

拿到这么一批题以后，回答怎么生成？他们做了挺全面的比较。选少数几个来源，效果可能比试图兼收并蓄还好。同一道提示多采几个回答有帮助，例如采 16 个。

有一条很有意思，更强的模型不一定是更好的教师。比如 QwQ-32B，现在看来已经很老，个头也小。在这儿它却比 DeepSeek-R1 更会教学生，而后者在那时大概是最强的一批开放模型之一。他们还发现，简单筛一遍答案并没有帮上忙。

<section class="lecture-slide rag-ppt" id="teach-results" aria-labelledby="teach-results-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="teach-results-trace" title="事件选段 · step 362 · 分清教师分数和学生分数"><img src="assets/trace/cs336-14-s362.webp" width="1600" height="468" alt="事件选段 · post_training_data 第 420 行。分清教师分数和学生分数。固定讲义把多次取样、教师比较、答案过滤和少数优质题源分开列出。这里是这组实验的观察，并不能推出任意弱模型都是好老师，或放弃核验永远有利。" /></figure>
<span>分清教师分数和学生分数 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=362" title="新标签打开官网讲义，第 362 号事件（从 0 起）">step 362 · L420</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4640" title="从 77:20 打开原片（新标签页，原站可能有声音）" aria-label="从 77:20 打开原片（新标签页，原站可能有声音）"><time>77:20</time></a> · 流程图上方有四条比较结论</span></div></header>
<div>
<h4 id="teach-results-title">分清教师分数和学生分数</h4>
<p>固定讲义把多次取样、教师比较、答案过滤和少数优质题源分开列出。这里是这组实验的观察，并不能推出任意弱模型都是好老师，或放弃核验永远有利。</p>
</div>
</div>
</div>
</section>

### 77:13–77:46　沿着流量图往右看

整个过程大概是这样。左面许多来源流进来，问题集中处理，再随机抽，我想这里是在下采样题目。每题生成多份答案，汇到右边，才是最终的数据集。于是刚才说的一百二十万是例子数。要知道实际问题有多少，把它除以 16。

<section class="lecture-slide rag-ppt" id="answers" aria-labelledby="answers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="answers-trace" title="讲义原图 · step 365 · 六千加一万六千加五万三千，再乘十六"><img src="assets/trace/cs336-14-s365.webp" width="1390" height="812" alt="讲义原图 · post_training_data 第 423 行。六千加一万六千加五万三千，再乘十六。原图依次标出筛题、题目去重、随机抽题和多答案生成。抽到科学 6K、代码 16K、数学 53K，共 75K 个问题；每题 16 份，得到 1.2M 条。" /></figure>
<span>六千加一万六千加五万三千，再乘十六 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=365" title="新标签打开官网讲义，第 365 号事件（从 0 起）">step 365 · L423</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4650" title="从 77:30 打开原片（新标签页，原站可能有声音）" aria-label="从 77:30 打开原片（新标签页，原站可能有声音）"><time>77:30</time></a> · 浅色的多路汇流图</span></div></header>
<div>
<h4 id="answers-title">六千加一万六千加五万三千，再乘十六</h4>
<p>原图依次标出筛题、题目去重、随机抽题和多答案生成。抽到科学 6K、代码 16K、数学 53K，共 75K 个问题；每题 16 份，得到 1.2M 条。</p>
</div>
</div>
</div>
</section>

> **编者辨读**　77:23–77:25 字幕写的是 duplicate，固定讲义图却清楚标了 Deduplicate Questions（题目去重）。上面图注按原图解释；未核音，不能据图替换讲者的原词。[一题八答，怎样切训练和验证集](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-split)

### 77:46–79:03　SWE-smith：从一份真的仓库造出新任务

刚才是数学、科学，再加上一些代码。最近大家想做的是能当软件开发者的模型，不是光会吐一段代码，而是能像智能体那样把开发的事情做下去。

<section class="lecture-slide rag-ppt" id="smith" aria-labelledby="smith-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="smith-trace" title="讲义原图 · step 367 · 真实的是环境，新造的是题目"><img src="assets/trace/cs336-14-s367.webp" width="1432" height="545" alt="讲义原图 · post_training_data 第 426 行。真实的是环境，新造的是题目。左边是代码和单元测试，先尝试安装和运行，再制作环境。中间列了按程序改动、模型生成、合并缺陷和模拟 PR 等策略。右边把环境、问题、带缺陷的修改和验证用的测试交到一起。" /></figure>
<span>真实的是环境，新造的是题目 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=367" title="新标签打开官网讲义，第 367 号事件（从 0 起）">step 367 · L426</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4700" title="从 78:20 打开原片（新标签页，原站可能有声音）" aria-label="从 78:20 打开原片（新标签页，原站可能有声音）"><time>78:20</time></a> · 从真实仓库走到任务实例</span></div></header>
<div>
<h4 id="smith-title">真实的是环境，新造的是题目</h4>
<p>左边是代码和单元测试，先尝试安装和运行，再制作环境。中间列了按程序改动、模型生成、合并缺陷和模拟 PR 等策略。右边把环境、问题、带缺陷的修改和验证用的测试交到一起。</p>
</div>
</div>
</div>
</section>

SWE-smith 的主意是，给你一个仓库，让语言模型自动造任务。先交给一个智能体，尽力把依赖安装好，让项目能用。再想办法改动代码，可能引入一些缺陷，然后做验证。验证过，就有了任务实例。题目是合成的，但能拿到五万个。放在去年那个时候，已经很大了。讲义列的起点是 128 个 GitHub 仓库。之后又出了不少工作。

## 如果项目根本跑不起来，还能收集解题过程吗？

### 79:03–80:01　每个仓库都做一个环境，太难了

比如 NVIDIA 的 SWE-Zero。这里的观察挺有意思。跟做数学题不同，软件工程任务背着一大堆依赖。很多 GitHub 仓库拿来根本跑不起来。得装依赖，版本也可能早就过期了。尤其是你把仓库退回某个合并请求刚提出来的时间点，简直乱成一团。

<section class="lecture-slide rag-ppt" id="dependencies" aria-labelledby="dependencies-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dependencies-trace" title="事件选段 · step 373 · 去掉哪一步，才能多取得一些轨迹"><img src="assets/trace/cs336-14-s373.webp" width="1600" height="414" alt="事件选段 · post_training_data 第 433 行。去掉哪一步，才能多取得一些轨迹。一条路是给每个仓库重做专属环境；另一条路是先问，模型在生成解法时不接收运行反馈，还能不能做成一部分任务。下面的比较没有取消最后的评测。" /></figure>
<span>去掉哪一步，才能多取得一些轨迹 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=373" title="新标签打开官网讲义，第 373 号事件（从 0 起）">step 373 · L433</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4790" title="从 79:50 打开原片（新标签页，原站可能有声音）" aria-label="从 79:50 打开原片（新标签页，原站可能有声音）"><time>79:50</time></a> · SWE-Zero 的环境问题</span></div></header>
<div>
<h4 id="dependencies-title">去掉哪一步，才能多取得一些轨迹</h4>
<p>一条路是给每个仓库重做专属环境；另一条路是先问，模型在生成解法时不接收运行反馈，还能不能做成一部分任务。下面的比较没有取消最后的评测。</p>
</div>
</div>
</div>
</section>

要把覆盖面扩到那么多仓库，怎么办？他们没有坚持给每一个都搭专门的 Docker 镜像。他们发现，这些模型已经强到能够在没有执行反馈的情况下解决相当多的任务。

### 80:01–80:29　允许执行是八十，不允许也快七十

<section class="lecture-slide rag-ppt" id="execution" aria-labelledby="execution-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="execution-trace" title="讲义原图 · step 374 · 先固定同一个模型和同一列"><img src="assets/trace/cs336-14-s374.webp" width="1240" height="439" alt="讲义原图 · post_training_data 第 434 行。先固定同一个模型和同一列。第一组 MiniMax-M2.5 的 SWE-bench (V) 一列，不允许执行为 69.5，允许为 80.2。另一列是 57.2 和 74.1。课上口述的“八十、近七十”对应前一列，不能跨列相减。" /></figure>
<span>先固定同一个模型和同一列 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=374" title="新标签打开官网讲义，第 374 号事件（从 0 起）">step 374 · L434</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4810" title="从 80:10 打开原片（新标签页，原站可能有声音）" aria-label="从 80:10 打开原片（新标签页，原站可能有声音）"><time>80:10</time></a> · 允许与不允许执行的配对表</span></div></header>
<div>
<h4 id="execution-title">先固定同一个模型和同一列</h4>
<p>第一组 MiniMax-M2.5 的 SWE-bench (V) 一列，不允许执行为 69.5，允许为 80.2。另一列是 57.2 和 74.1。课上口述的“八十、近七十”对应前一列，不能跨列相减。</p>
</div>
</div>
</div>
</section>

看其中一个模型。允许执行能到八十；不能执行代码，居然也能到接近七十。考虑它根本不能跑代码，挺不错了。看来这些模型心里多少有一套对代码语义的理解。用这种办法，他们生成了三十万条智能体轨迹。

### 80:29–81:05　从真实的 PR 出发，改掉给智能体的指令

这回出发点都是真实 GitHub PR，也就有别于 SWE-smith 里新造出来的题。他们用的是 OpenHands 这套框架。为了不让智能体取巧，还有许多细节要处理。

<section class="lecture-slide rag-ppt" id="environment" aria-labelledby="environment-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="environment-trace" title="事件选段 · step 378 · 十五万条 PR 不等于三十万个独立问题"><img src="assets/trace/cs336-14-s378.webp" width="1600" height="468" alt="事件选段 · post_training_data 第 438 行。十五万条 PR 不等于三十万个独立问题。固定讲义并列 300K 条轨迹与 150K 条 PR，并强调去掉任务时点之后的提交，避免让智能体直接翻到之后才有的答案。这里只给了总数，不能断定每个 PR 都有同样多条轨迹。" /></figure>
<span>十五万条 PR 不等于三十万个独立问题 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=378" title="新标签打开官网讲义，第 378 号事件（从 0 起）">step 378 · L438</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4840" title="从 80:40 打开原片（新标签页，原站可能有声音）" aria-label="从 80:40 打开原片（新标签页，原站可能有声音）"><time>80:40</time></a> · 轨迹、PR 与环境限制</span></div></header>
<div>
<h4 id="environment-title">十五万条 PR 不等于三十万个独立问题</h4>
<p>固定讲义并列 300K 条轨迹与 150K 条 PR，并强调去掉任务时点之后的提交，避免让智能体直接翻到之后才有的答案。这里只给了总数，不能断定每个 PR 都有同样多条轨迹。</p>
</div>
</div>
</div>
</section>

通常你会给智能体这样的要求：先探索，设计测试，做修改，再验证。SWE-Zero 版本说得非常直白，不能运行 Python 代码。能做的是搜索、查看文件之类的基本操作。

<section class="lecture-slide rag-ppt" id="prompt" aria-labelledby="prompt-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prompt-trace" title="讲义原图 · step 379 · 红色版本拿掉了执行和测试"><img src="assets/trace/cs336-14-s379.webp" width="1240" height="963" alt="讲义原图 · post_training_data 第 439 行。红色版本拿掉了执行和测试。上半假定开发环境已经就绪，包含创建测试与验证；下半要求静态分析，不写也不执行测试。80:58–81:05 字幕里有个命令名不确定，不能据此编一份完整可用工具清单。" /></figure>
<span>红色版本拿掉了执行和测试 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=379" title="新标签打开官网讲义，第 379 号事件（从 0 起）">step 379 · L439</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）" aria-label="从 81:00 打开原片（新标签页，原站可能有声音）"><time>81:00</time></a> · 蓝、红两版 OpenHands 指令</span></div></header>
<div>
<h4 id="prompt-title">红色版本拿掉了执行和测试</h4>
<p>上半假定开发环境已经就绪，包含创建测试与验证；下半要求静态分析，不写也不执行测试。80:58–81:05 字幕里有个命令名不确定，不能据此编一份完整可用工具清单。</p>
</div>
</div>
</div>
</section>

### 81:05–81:45　连“不准运行”这条也得筛

他们从一个很大的 Qwen 模型蒸馏，还要筛轨迹。因为有时模型不听指令，说了不能跑，它仍会试着去执行。哦，他们还有一批一万三千条智能体轨迹，是需要执行反馈的。接着分阶段微调，先在刚才那批上做，再继续微调。前沿成绩还在很高的地方，不过已经有了一些进展。

<section class="lecture-slide rag-ppt" id="hero" aria-labelledby="hero-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hero-trace" title="讲义原图 · step 382 · 同一列里的箭头才是一组比较"><img src="assets/trace/cs336-14-s382.webp" width="1363" height="1033" alt="讲义原图 · post_training_data 第 442 行。同一列里的箭头才是一组比较。横轴是模型大小，纵轴是 SWE-bench Verified 解决率。图中 32B 的 SWE-Zero 为 57.5%，SWE-Hero 为 62.2%，相差 4.7 个百分点；不要与前表同一模型能否执行的比较混淆。" /></figure>
<span>同一列里的箭头才是一组比较 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=382" title="新标签打开官网讲义，第 382 号事件（从 0 起）">step 382 · L442</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4890" title="从 81:30 打开原片（新标签页，原站可能有声音）" aria-label="从 81:30 打开原片（新标签页，原站可能有声音）"><time>81:30</time></a> · 模型大小与解决率的散点图</span></div></header>
<div>
<h4 id="hero-title">同一列里的箭头才是一组比较</h4>
<p>横轴是模型大小，纵轴是 SWE-bench Verified 解决率。图中 32B 的 SWE-Zero 为 57.5%，SWE-Hero 为 62.2%，相差 4.7 个百分点；不要与前表同一模型能否执行的比较混淆。</p>
</div>
</div>
</div>
</section>

> **编者辨读**　固定讲义在图前把教师写作 Qwen3-Coder-480B，把需要执行反馈的 13K 条轨迹另列为 SWE-Hero。81:29–81:37 的字幕对两次微调都写 SWE-Zero。图能分辨两种名字和各自的点，不能据此声称已经听清第二阶段的名称。

### 81:45–82:13　SWE-rebench：先想办法装起来

很快看一下 SWE-rebench。这也是一次大量搜集 PR 的尝试。这类工作大致都得找很多 GitHub 仓库，试着安装。很多大概会失败，那就再努力想点办法。之后还要用语言模型来给出响应。

<section class="lecture-slide rag-ppt" id="rebench" aria-labelledby="rebench-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rebench-trace" title="讲义原图 · step 387 · 先抽任务，再搭环境，再判断实例"><img src="assets/trace/cs336-14-s387.webp" width="1240" height="612" alt="讲义原图 · post_training_data 第 448 行。先抽任务，再搭环境，再判断实例。原图中部在提出安装脚本和实际验证之间来回。固定讲义另列 450K 条 PR、来自 3.4K 个仓库的 21K 个交互式 Python 任务，提及用 Qwen 2.5-72B-Instruct 安装依赖并评估 PR。图里最右列是标注筛选，不是新增 21K 条教师回答。" /></figure>
<span>先抽任务，再搭环境，再判断实例 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=387" title="新标签打开官网讲义，第 387 号事件（从 0 起）">step 387 · L448</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）" aria-label="从 82:00 打开原片（新标签页，原站可能有声音）"><time>82:00</time></a> · 三列流程和安装重试回路</span></div></header>
<div>
<h4 id="rebench-title">先抽任务，再搭环境，再判断实例</h4>
<p>原图中部在提出安装脚本和实际验证之间来回。固定讲义另列 450K 条 PR、来自 3.4K 个仓库的 21K 个交互式 Python 任务，提及用 Qwen 2.5-72B-Instruct 安装依赖并评估 PR。图里最右列是标注筛选，不是新增 21K 条教师回答。</p>
</div>
</div>
</div>
</section>

### 82:13–82:55　把轻量的做法放大到一千二百万条

接下来这个今天刚出来。把 SWE-Zero 的想法放大，能做到一千二百万条智能体轨迹。它的好处就是轻量。用的是 SWE-rebench 那边的任务。记得他们原本希望让任务都能执行吗？只成功了一部分。换到不依赖执行反馈的做法，原先没跑起来的也可以用。这次模型很小，因为要做的数据实在太多。

<section class="lecture-slide rag-ppt" id="million" aria-labelledby="million-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="million-trace" title="事件选段 · step 390 · 先数哪几类任务，再数轨迹"><img src="assets/trace/cs336-14-s390.webp" width="1600" height="468" alt="事件选段 · post_training_data 第 452 行。先数哪几类任务，再数轨迹。固定讲义写的是 SWE-rebench-v2：32K 可执行任务加 120K 不可执行任务。另列 mini-coder-1.7b 和 mini-swe-agent。12M 数的是轨迹，不是独立任务数，也不是成功数。" /></figure>
<span>先数哪几类任务，再数轨迹 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=390" title="新标签打开官网讲义，第 390 号事件（从 0 起）">step 390 · L452</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=4960" title="从 82:40 打开原片（新标签页，原站可能有声音）" aria-label="从 82:40 打开原片（新标签页，原站可能有声音）"><time>82:40</time></a> · 扩大轨迹规模和任务计数</span></div></header>
<div>
<h4 id="million-title">先数哪几类任务，再数轨迹</h4>
<p>固定讲义写的是 SWE-rebench-v2：32K 可执行任务加 120K 不可执行任务。另列 mini-coder-1.7b 和 mini-swe-agent。12M 数的是轨迹，不是独立任务数，也不是成功数。</p>
</div>
</div>
</div>
</section>

> 82:39–82:45 的字幕在“32,000”之后写成了“120”，与讲义的 120K 不同。这里保留差别，不把后者冒充听校结果。“今天”也没有换算成录像发布日期。

### 82:55–83:44　提示从哪里来，回答又从哪里来？

可以看到，数据集越来越复杂。开始是不用搭什么外部环境的数学题，现在是做软件开发，代码方面的数据集也在迅速变大。尽管如此，还是能沿着同一条线去想。

<section class="lecture-slide rag-ppt" id="routes" aria-labelledby="routes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="routes-trace" title="事件选段 · step 394 · 从题目这一侧看合成程度"><img src="assets/trace/cs336-14-s394.webp" width="1600" height="468" alt="事件选段 · post_training_data 第 457 行。从题目这一侧看合成程度。可以从头构造提示，可以给真实环境配合成任务，也可以从已有的 GitHub PR 取题。换到响应这一侧，三者都可能请一个模型来演示解法。" /></figure>
<span>从题目这一侧看合成程度 · post_training_data</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=394" title="新标签打开官网讲义，第 394 号事件（从 0 起）">step 394 · L457</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=5000" title="从 83:20 打开原片（新标签页，原站可能有声音）" aria-label="从 83:20 打开原片（新标签页，原站可能有声音）"><time>83:20</time></a> · 提示来源的三种做法</span></div></header>
<div>
<h4 id="routes-title">从题目这一侧看合成程度</h4>
<p>可以从头构造提示，可以给真实环境配合成任务，也可以从已有的 GitHub PR 取题。换到响应这一侧，三者都可能请一个模型来演示解法。</p>
</div>
</div>
</div>
</section>

先有提示，怎么得到这些提示，各有取舍。可以全合成；也可以半合成，环境是真的，任务是合成的；还可以题目本身就是真的。回答通常找有能力的模型来给，可它还得是一位好教师。代码环境是个大麻烦。过滤之类的细节也很多，今天没法逐一讲了。

### 83:44–84:36　今天讲过的这些，还不像真正做数据的日常

收一下。关于过滤，先定义你心目中的好数据，训一个轻量分类器，把抓到的网页过一遍，挑出符合要求的一小部分。去重很重要，既免得过拟合，也能省计算。混合呢，在小规模试配方，再往大规模推。最后看了后训练的几种数据。

<section class="lecture-slide rag-ppt" id="close" aria-labelledby="close-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="close-trace" title="事件选段 · step 405 · 最后一行为何又回到具体样本"><img src="assets/trace/cs336-14-s405.webp" width="1600" height="684" alt="事件选段 · main 第 36 行。最后一行为何又回到具体样本。分类器要有目标，去重要能扩展，混合要能迁移，后训练的材料更像要做的任务。讲义最后单列的是领域知识和直接看例子，这些不在那几个公式里。" /></figure>
<span>最后一行为何又回到具体样本 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_14&amp;step=405" title="新标签打开官网讲义，第 405 号事件（从 0 起）">step 405 · L36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=5sxHosTLPF8&amp;t=5070" title="从 84:30 打开原片（新标签页，原站可能有声音）" aria-label="从 84:30 打开原片（新标签页，原站可能有声音）"><time>84:30</time></a> · 结尾的讲义小结</span></div></header>
<div>
<h4 id="close-title">最后一行为何又回到具体样本</h4>
<p>分类器要有目标，去重要能扩展，混合要能迁移，后训练的材料更像要做的任务。讲义最后单列的是领域知识和直接看例子，这些不在那几个公式里。</p>
</div>
</div>
</div>
</section>

不过我得说，真正做数据，大量工作相当琐碎，非常依赖具体领域。要造出这些好数据集，你必须实际去看一个个例子。所以光听今天这一堂，其实很难体会做数据的日常是什么样子。希望至少给了大家一幅大致的图景。好，今天就到这里。

<section id="end" tabindex="-1" aria-label="最后一条字幕">

### 84:36–84:40　最后一条字幕

字幕把 84:36.830–84:40.180 标为掌声。**84:40.180–84:46.000** 没有字幕；84:40 的抽样画面可见 Stanford Engineering 片尾。没有据画面补写发言。

</section>

## 哪些地方只有画面，没有字幕？

小节按英文字幕主题切分，起点向下取整到秒，下一节的起点也是上一节的导航终点，最后一节止于末条字幕。各段相接不表示期间一直在讲话。1,448 条字幕时间并集为 4,921.650 秒。空隙不等于静音、翻页或一定有漏听；下表用原时码，缺词单列。

<details><summary>片头、片尾和中间 36 处超过 2 秒的字幕空隙</summary>

| 位置 | 无字幕区间 | 秒数 |
| --- | --- | ---: |
| 片头 | 00:00.000–00:05.240 | 5.240 |
| 第 6 条后 | 00:23.860–00:26.680 | 2.820 |
| 第 83 条后 | 05:00.840–05:03.640 | 2.800 |
| 第 218 条后 | 12:32.800–12:35.460 | 2.660 |
| 第 279 条后 | 16:08.260–16:10.900 | 2.640 |
| 第 284 条后 | 16:29.620–16:32.840 | 3.220 |
| 第 368 条后 | 20:55.520–20:58.780 | 3.260 |
| 第 385 条后 | 21:49.430–21:53.290 | 3.860 |
| 第 496 条后 | 27:47.200–27:50.080 | 2.880 |
| 第 584 条后 | 32:41.380–32:45.840 | 4.460 |
| 第 605 条后 | 33:43.250–33:46.170 | 2.920 |
| 第 638 条后 | 35:51.620–35:55.060 | 3.440 |
| 第 640 条后 | 36:03.720–36:08.420 | 4.700 |
| 第 658 条后 | 37:13.230–37:16.010 | 2.780 |
| 第 659 条后 | 37:19.910–37:29.410 | 9.500 |
| 第 697 条后 | 39:30.960–39:33.760 | 2.800 |
| 第 700 条后 | 39:41.480–39:44.080 | 2.600 |
| 第 716 条后 | 40:59.530–41:03.640 | 4.110 |
| 第 741 条后 | 42:40.370–42:46.430 | 6.060 |
| 第 758 条后 | 43:47.440–43:57.260 | 9.820 |
| 第 759 条后 | 43:57.760–44:00.600 | 2.840 |
| 第 800 条后 | 46:35.950–46:38.790 | 2.840 |
| 第 820 条后 | 48:06.660–48:10.040 | 3.380 |
| 第 826 条后 | 48:36.180–48:39.520 | 3.340 |
| 第 827 条后 | 48:43.210–48:55.150 | 11.940 |
| 第 855 条后 | 50:55.360–50:58.020 | 2.660 |
| 第 856 条后 | 50:59.560–51:02.580 | 3.020 |
| 第 931 条后 | 55:05.420–55:08.120 | 2.700 |
| 第 948 条后 | 56:04.260–56:14.800 | 10.540 |
| 第 952 条后 | 56:25.480–56:29.240 | 3.760 |
| 第 995 条后 | 58:21.770–58:25.550 | 3.780 |
| 第 1188 条后 | 69:31.550–69:36.750 | 5.200 |
| 第 1207 条后 | 70:39.180–70:43.640 | 4.460 |
| 第 1223 条后 | 71:38.540–71:43.880 | 5.340 |
| 第 1274 条后 | 74:31.300–74:34.060 | 2.760 |
| 第 1327 条后 | 77:42.110–77:46.770 | 4.660 |
| 第 1394 条后 | 81:54.120–81:56.860 | 2.740 |
| 片尾 | 84:40.180–84:46.000 | 5.820 |

</details>

| 字幕编号 | 带标记的整条区间 | 可辨边界 |
| ---: | --- | --- |
| 951 | 56:16.440–56:22.880 | 学生提到高质量数据，后半有缺词。 |
| 952 | 56:22.880–56:25.480 | 续问中有缺词，只能确认还提到低质量数据。 |
| 1236 | 72:15.150–72:17.430 | 讲者提到 Nemotron 后有缺词，不能据此确定工具归属。 |
| 1448 | 84:36.830–84:40.180 | 字幕标记为掌声。 |

## 来源与使用说明

- **录像**　[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)列第 14 讲 Data，主讲 Percy Liang，课表日期 2026-05-13。Stanford Online 发布于 2026-05-27，视频 5sxHosTLPF8，84:46。按本片 en-US 字幕独立逐段译述，合并口头重复，保留追问、改口和疑处；平台把字幕归为非自动识别，未核音。录像入口在页头。
- **讲义**　[官网可执行讲义](https://cs336.stanford.edu/lectures/?trace=lecture_14)对应 406 个事件，step 0–405；不是按 PDF 页码播放的课件。按[固定版本的源程序](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_14.py)及[同版事件记录](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_14.json)定位。2026-09-12 的学期后版本不等于录像当时的逐步执行。图源见对应事件，图下为编者译注，正文的实验描述沿用课堂语境。
- **预览**　“预览约”取自同一视频的 YouTube 官方 320 × 180 缩略预览，每 10 秒抽一张，按可辨的表、图、列表或代码区对照。不能据此确定首次出现、点击时刻、每个小数字或未采到的中间状态。另从 Stanford Online 本讲原片核对了 29:36 的单值窗口，以及 50:00 和 50:10 的 Marin 目录。
- **使用范围**　课堂按讲述顺序译述，附讲义原图、事件选段与原片截图。两篇论文的译文授权与录像分开，见[课程资料](#/c/stanford-cs336-2026/lec/lec14?v=materials)。[用一份时刻表自己算一次](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-quota)
