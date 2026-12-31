---
title: 推理：怎样把电变成智能 · Dan Fu 课堂译述
lectureId: lec19
kind: 按课堂顺序自主改写的逐段整理译稿，非逐字翻译
source: Stanford CS336 · Spring 2026 · 第 19 讲 · Dan Fu · 6 月 3 日
video: Stanford Online · 9EEm4iMAF5s · 71:40
license: 中文为课堂译述，非逐字翻译。课堂截图取自 Stanford Online 发布的 Dan Fu 讲座，录像、投影片和所引图表归各自权利人。
status: 按本片 1,533 条英文字幕整理，保留缺词和问答；用十秒预览定位，再从原片截取 98 个画面，时点不代表换页。未核音。
---

# 推理：怎样把电变成智能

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
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
</style>

## 模型学会说话以后，谁负责把话送回来？

### 00:05–00:55　换到训练的另一边

谢谢大家，也谢谢 Percy 邀请我。这门课很有意思。你们花了不少时间研究怎样把模型训练出来，直到它能接你的话。今天换一个方向：模型已经交到你手上了。别人发来一句话，怎样真的把它跑起来，把电变成一个个词元，最后变成用户能用的智能？从这边看过去，会冒出一批不同的研究问题。

<section class="lecture-slide rag-ppt" id="start" aria-labelledby="start-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="start-original" title="课堂截图 00:50 · 从电到词元，中间差一套执行系统"><img src="assets/screen/cs336-19-t0050.webp" width="1920" height="1080" alt="00:50 课堂截图：从电到词元，中间差一套执行系统。Inference: Turning Electricity into Intelligence" /></figure>
<span lang="en">Inference: Turning Electricity into Intelligence</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=50" title="从 00:50 打开原片（新标签页，原站可能有声音）" aria-label="从 00:50 打开原片（新标签页，原站可能有声音）"><time>00:50</time></a></div></header>
<div>
<h4 id="start-title">从电到词元，中间差一套执行系统</h4>
<p>片头后先见讲台上的投影，随后切到标题。Dan Fu 署名下列出 UC San Diego 与 Together AI；后面既有生产服务的经验，也有实验室的研究。</p>
</div>
</div>
</div>
</section>

> **怎样对照**　小节标的是讲述时间；图下的时间可打开原片看当时的画面。小字是读图译注，正文是按发言重组的讲述。点图可放大查看英文投影。截图只表示这个时点的画面，不一定是第一次出现。开头 00:00.000–00:05.200 无字幕。

### 00:55–01:52　两年前的求职报告已经老了

我想用一次工业变革来形容我们正经历的事。这里有几张是两年前找工作时做的投影片，例子现在看已经很旧了。

<section class="lecture-slide rag-ppt" id="change" aria-labelledby="change-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="change-original" title="课堂截图 01:00 · 三栏先都淡着，接下来轮流看"><img src="assets/screen/cs336-19-t0060.webp" width="1920" height="1080" alt="01:00 课堂截图：三栏先都淡着，接下来轮流看。The New Industrial Revolution" /></figure>
<span lang="en">The New Industrial Revolution</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=60" title="从 01:00 打开原片（新标签页，原站可能有声音）" aria-label="从 01:00 打开原片（新标签页，原站可能有声音）"><time>01:00</time></a></div></header>
<div>
<h4 id="change-title">三栏先都淡着，接下来轮流看</h4>
<p>左边是对话，中间是图像，右边是另一类结构。三幅图要说明的不是同一项基准涨了多少分，而是模型能处理的对象变多了。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="text" aria-labelledby="text-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="text-original" title="课堂截图 01:20 · 第一栏亮起来：先看文字"><img src="assets/screen/cs336-19-t0080.webp" width="1920" height="1080" alt="01:20 课堂截图：第一栏亮起来：先看文字。Text generation" /></figure>
<span lang="en">Text generation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=80" title="从 01:20 打开原片（新标签页，原站可能有声音）" aria-label="从 01:20 打开原片（新标签页，原站可能有声音）"><time>01:20</time></a></div></header>
<div>
<h4 id="text-title">第一栏亮起来：先看文字</h4>
<p>旧例用 GPT-4 展示接近人类的文字生成。讲者在说话时把清单往前推到了新一批写代码的工具和模型。</p>
</div>
</div>
</div>
</section>

现在既能生成文字，也能生成代码。你们想到的可能是 Cursor、Claude Code，或者 GPT-5.5，已经不止图上的 GPT-4 了。

<section class="lecture-slide rag-ppt" id="image" aria-labelledby="image-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="image-original" title="课堂截图 01:30 · 中栏换成一幅山谷"><img src="assets/screen/cs336-19-t0090.webp" width="1920" height="1080" alt="01:30 课堂截图：中栏换成一幅山谷。Art generation" /></figure>
<span lang="en">Art generation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=90" title="从 01:30 打开原片（新标签页，原站可能有声音）" aria-label="从 01:30 打开原片（新标签页，原站可能有声音）"><time>01:30</time></a></div></header>
<div>
<h4 id="image-title">中栏换成一幅山谷</h4>
<p>这次亮的是生成出来的图像。除了从描述生成画面，反过来理解图像和视频也是一类任务。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="modes" aria-labelledby="modes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="modes-original" title="课堂截图 01:40 · 右边换了输入对象"><img src="assets/screen/cs336-19-t0100.webp" width="1920" height="1080" alt="01:40 课堂截图：右边换了输入对象。New modalities" /></figure>
<span lang="en">New modalities</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=100" title="从 01:40 打开原片（新标签页，原站可能有声音）" aria-label="从 01:40 打开原片（新标签页，原站可能有声音）"><time>01:40</time></a></div></header>
<div>
<h4 id="modes-title">右边换了输入对象</h4>
<p>右栏是结构示意。这里的延伸方向是用模型读文字以外的表示，不要把一张示意图解读成某一项医疗结果。</p>
</div>
</div>
</div>
</section>

图像和视频可以生成，也可以读进去处理。再往外走，还有科学问题、生物和健康领域的应用、DNA 模型。一直推动我做研究的有两个问题：是什么让这些变化成为可能？下一代怎么做得更好？

<section class="lecture-slide rag-ppt" id="why-scale" aria-labelledby="why-scale-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="why-scale-original" title="课堂截图 01:50 · 把三个例子遮住，留下两个问题"><img src="assets/screen/cs336-19-t0110.webp" width="1920" height="1080" alt="01:50 课堂截图：把三个例子遮住，留下两个问题。What made these advances possible?" /></figure>
<span lang="en">What made these advances possible?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=110" title="从 01:50 打开原片（新标签页，原站可能有声音）" aria-label="从 01:50 打开原片（新标签页，原站可能有声音）"><time>01:50</time></a></div></header>
<div>
<h4 id="why-scale-title">把三个例子遮住，留下两个问题</h4>
<p>横幅压在刚才的三列之上。接下来先找这些能力共同的推动因素，再问除了沿老路加大规模还有没有别的办法。</p>
</div>
</div>
</div>
</section>

### 01:52–02:50　从博士入学时的几亿参数说起

一个很明显的因素是规模。图也旧了。2018 年我刚读博士，那时最大的模型是几亿参数的量级，我们就觉得很了不起。到了 2019 年，GPT-2 一度被认为危险到不适合直接放出来。今天在这门课里，肯下功夫大概都能练到当年那个质量了。我不确定你们实际上练到了哪一步。

<section class="lecture-slide rag-ppt" id="growth" aria-labelledby="growth-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="growth-original" title="课堂截图 02:00 · 旧图截下的是早期四年"><img src="assets/screen/cs336-19-t0120.webp" width="1920" height="1080" alt="02:00 课堂截图：旧图截下的是早期四年。ML models scaling in parameters" /></figure>
<span lang="en">ML models scaling in parameters</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）" aria-label="从 02:00 打开原片（新标签页，原站可能有声音）"><time>02:00</time></a></div></header>
<div>
<h4 id="growth-title">旧图截下的是早期四年</h4>
<p>斜着向上的线串起不同年份的模型。图注从 100M 数到 500B，说的是参数规模，不是同一模型一次训练里参数不断增加。</p>
</div>
</div>
</div>
</section>

现在公开模型已经能到万亿以上。我猜最前沿的也许在五万亿到十万亿之间。规模上来以后，你会跟它聊天，让它写程序、分析复杂文本，甚至让它替你做作业。

<section class="lecture-slide rag-ppt" id="uses" aria-labelledby="uses-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="uses-original" title="课堂截图 02:40 · 右侧列出了聊天、写代码、读复杂文本"><img src="assets/screen/cs336-19-t0160.webp" width="1920" height="1080" alt="02:40 课堂截图：右侧列出了聊天、写代码、读复杂文本。New capabilities" /></figure>
<span lang="en">New capabilities</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=160" title="从 02:40 打开原片（新标签页，原站可能有声音）" aria-label="从 02:40 打开原片（新标签页，原站可能有声音）"><time>02:40</time></a></div></header>
<div>
<h4 id="uses-title">右侧列出了聊天、写代码、读复杂文本</h4>
<p>曲线旁添了用途，连报告中提到的内核也在“写代码”的例子里。讲者对未公开模型的规模是估计，不能从旧图读出那个数字。</p>
</div>
</div>
</div>
</section>

### 02:50–04:05　曼哈顿的马车为什么出现在推理课里？

转变的速度比我们预计的快，至少比我刚读博士时想的快。有个年代巧得很的类比。按我这里讲的故事，1902 年曼哈顿有十三万匹干活的马。不是养着玩，每匹马都承担着一部分运输工作，也每天制造一堆马粪。乘上十三万，这个问题就很大了。

<section class="lecture-slide rag-ppt" id="horse" aria-labelledby="horse-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="horse-original" title="课堂截图 02:50 · 先只看左边：马匹带来的城市负担"><img src="assets/screen/cs336-19-t0170.webp" width="1920" height="1080" alt="02:50 课堂截图：先只看左边：马匹带来的城市负担。Faster than we think · 1902" /></figure>
<span lang="en">Faster than we think · 1902</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=170" title="从 02:50 打开原片（新标签页，原站可能有声音）" aria-label="从 02:50 打开原片（新标签页，原站可能有声音）"><time>02:50</time></a></div></header>
<div>
<h4 id="horse-title">先只看左边：马匹带来的城市负担</h4>
<p>图下用役马数和排泄量表现问题的规模。先把运输方式固定住，就只能想办法处理马留下的东西。</p>
</div>
</div>
</div>
</section>

麻烦大到有人专门为这件事开会。讲到 1898 年纽约那次会，我打趣说，他们只好叫人捏着鼻子忍一忍。可是从 1902 年往后数十年，到 1912 年，曼哈顿的汽车已经比马多了。延续几百年的做法，在那么短的时间里就被另一种东西赶上了。

<section class="lecture-slide rag-ppt" id="car" aria-labelledby="car-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="car-original" title="课堂截图 03:50 · 右边添了汽车，问题本身变了"><img src="assets/screen/cs336-19-t0230.webp" width="1920" height="1080" alt="03:50 课堂截图：右边添了汽车，问题本身变了。Faster than we think · 1912" /></figure>
<span lang="en">Faster than we think · 1912</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=230" title="从 03:50 打开原片（新标签页，原站可能有声音）" aria-label="从 03:50 打开原片（新标签页，原站可能有声音）"><time>03:50</time></a></div></header>
<div>
<h4 id="car-title">右边添了汽车，问题本身变了</h4>
<p>左右两张老照片的年份是 1902 和 1912。这里是在打比方，年份和数字按讲者的叙述理解，不据此作城市史考证。</p>
</div>
</div>
</div>
</section>

### 04:05–04:31　我写程序的转折点是哪一年？

对我来说，写代码的那个“1912 年”大概就在去年。我从那时候起，大部分代码都借助语言模型来写。组里很多人也是。我鼓励学生用，当然，做作业的时候另说。

<section class="lecture-slide rag-ppt" id="year" aria-labelledby="year-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="year-original" title="课堂截图 04:10 · 照片下面又多了一行年份"><img src="assets/screen/cs336-19-t0250.webp" width="1920" height="1080" alt="04:10 课堂截图：照片下面又多了一行年份。Writing code · 2025" /></figure>
<span lang="en">Writing code · 2025</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a></div></header>
<div>
<h4 id="year-title">照片下面又多了一行年份</h4>
<p>讲者把自己的变化放在 2025 年。这个时间点只说他写程序的习惯，不是整个行业采用率的分界线。</p>
</div>
</div>
</div>
</section>

### 04:31–06:06　有了燃料，为什么还得造发动机？

这股规模增长，很大一部分是 GPU 托起来的。要打个比方，GPU 就像这一代人的石油。看这些投资公告，数额已经是几千亿美元甚至更多。

<section class="lecture-slide rag-ppt" id="oil" aria-labelledby="oil-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="oil-original" title="课堂截图 04:40 · 先出现数据中心建设的消息"><img src="assets/screen/cs336-19-t0280.webp" width="1920" height="1080" alt="04:40 课堂截图：先出现数据中心建设的消息。GPUs are the new oil" /></figure>
<span lang="en">GPUs are the new oil</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=280" title="从 04:40 打开原片（新标签页，原站可能有声音）" aria-label="从 04:40 打开原片（新标签页，原站可能有声音）"><time>04:40</time></a></div></header>
<div>
<h4 id="oil-title">先出现数据中心建设的消息</h4>
<p>左侧举的是 Stargate 项目。这里用投资计划展示大家愿意为算力付出多大代价，并非已交付 GPU 的统计。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="funds" aria-labelledby="funds-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="funds-original" title="课堂截图 04:50 · 再看右边的合作消息"><img src="assets/screen/cs336-19-t0290.webp" width="1920" height="1080" alt="04:50 课堂截图：再看右边的合作消息。GPU infrastructure investment" /></figure>
<span lang="en">GPU infrastructure investment</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=290" title="从 04:50 打开原片（新标签页，原站可能有声音）" aria-label="从 04:50 打开原片（新标签页，原站可能有声音）"><time>04:50</time></a></div></header>
<div>
<h4 id="funds-title">再看右边的合作消息</h4>
<p>右侧出现 HUMAIN 与 NVIDIA 的合作标题。讲者借它谈国家和主权财富基金也在关注这类基础设施。</p>
</div>
</div>
</div>
</section>

可石油放在汽车里不会自己变成运动。要有发动机。GPU 再多，也得有推理引擎和在上面跑的内核，才能把 Percy 刚才说的那堆沙子变成能做事的机器。

<section class="lecture-slide rag-ppt" id="dag" aria-labelledby="dag-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="dag-original" title="课堂截图 05:10 · 模型图还没有规定机器怎样跑"><img src="assets/screen/cs336-19-t0310.webp" width="1920" height="1080" alt="05:10 课堂截图：模型图还没有规定机器怎样跑。Models as graphs of operations" /></figure>
<span lang="en">Models as graphs of operations</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=310" title="从 05:10 打开原片（新标签页，原站可能有声音）" aria-label="从 05:10 打开原片（新标签页，原站可能有声音）"><time>05:10</time></a></div></header>
<div>
<h4 id="dag-title">模型图还没有规定机器怎样跑</h4>
<p>左边的方块和线给出运算与先后关系。先知道谁需要谁的结果，才谈得上把它安排到设备上。</p>
</div>
</div>
</div>
</section>

从数学上看，一次前向就是许多运算组成的有向无环图。这个抽象对象可以只存在于纸上。你还得写出真正的程序，把图里的工作分配下去。你们在训练一侧也做过类似的事，比如实现 FlashAttention。到了推理一侧，要处理的事情又多了一层。

<section class="lecture-slide rag-ppt" id="mapping" aria-labelledby="mapping-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mapping-original" title="课堂截图 05:50 · 右边加上了从程序到硬件的一步"><img src="assets/screen/cs336-19-t0350.webp" width="1920" height="1080" alt="05:50 课堂截图：右边加上了从程序到硬件的一步。Inference engines and GPU kernels" /></figure>
<span lang="en">Inference engines and GPU kernels</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=350" title="从 05:50 打开原片（新标签页，原站可能有声音）" aria-label="从 05:50 打开原片（新标签页，原站可能有声音）"><time>05:50</time></a></div></header>
<div>
<h4 id="mapping-title">右边加上了从程序到硬件的一步</h4>
<p>同一张模型图可以映射成不同的计算安排。这里的箭头往右，后半讲还要反过来问：了解硬件之后，要不要改模型本身？</p>
</div>
</div>
</div>
</section>

### 06:06–06:54　先跟一条请求走，再拆开两个研究问题

假如今天只记住一件事，我希望是这件：理解推理引擎和底层内核，能让你在机器学习算法上做出从上到下相互配合的改动。

<section class="lecture-slide rag-ppt" id="theme" aria-labelledby="theme-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="theme-original" title="课堂截图 06:10 · 不止是把现有程序写快一点"><img src="assets/screen/cs336-19-t0370.webp" width="1920" height="1080" alt="06:10 课堂截图：不止是把现有程序写快一点。Full-stack innovation" /></figure>
<span lang="en">Full-stack innovation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=370" title="从 06:10 打开原片（新标签页，原站可能有声音）" aria-label="从 06:10 打开原片（新标签页，原站可能有声音）"><time>06:10</time></a></div></header>
<div>
<h4 id="theme-title">不止是把现有程序写快一点</h4>
<p>黑底提要把推理、GPU 内核和算法连在一起。后面三个例子分别改了请求的去处、运算的先后和参数的使用次数。</p>
</div>
</div>
</div>
</section>

先跟着一枚词元走一遍：你向模型发来请求，服务接手后怎么处理，哪几步需要选择。然后把其中两处放大，看看从服务的实际困难能提出哪些研究问题，又能做些什么。

<section class="lecture-slide rag-ppt" id="agenda" aria-labelledby="agenda-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agenda-original" title="课堂截图 06:30 · 沿着三张缩略图从左往右读"><img src="assets/screen/cs336-19-t0390.webp" width="1920" height="1080" alt="06:30 课堂截图：沿着三张缩略图从左往右读。In this talk" /></figure>
<span lang="en">In this talk</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a></div></header>
<div>
<h4 id="agenda-title">沿着三张缩略图从左往右读</h4>
<p>左边沿请求走，中间把解码放到 GPU 的时间轴上，右边把表示送回同一组层。后面致谢时还会看到这三幅图。</p>
</div>
</div>
</div>
</section>

### 06:54–07:34　做这些工作的是哪些人？

讲细节之前，容我介绍一下我今天代表的两个地方。在 UC San Diego 我有一个小实验室，今天会讲其中一部分工作。另一部分来自 Together。它做 AI 云，提供 GPU、推理、微调等服务。

<section class="lecture-slide rag-ppt" id="cloud" aria-labelledby="cloud-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cloud-original" title="课堂截图 07:00 · 训练出来的权重还要接上推理服务"><img src="assets/screen/cs336-19-t0420.webp" width="1920" height="1080" alt="07:00 课堂截图：训练出来的权重还要接上推理服务。The AI Native Cloud" /></figure>
<span lang="en">The AI Native Cloud</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）" aria-label="从 07:00 打开原片（新标签页，原站可能有声音）"><time>07:00</time></a></div></header>
<div>
<h4 id="cloud-title">训练出来的权重还要接上推理服务</h4>
<p>左边按算力和存储、模型、服务来分。中间的连线把训练和微调接到推理，右边才是应用和智能体。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="team" aria-labelledby="team-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="team-original" title="课堂截图 07:20 · 先是一小组研究人员"><img src="assets/screen/cs336-19-t0440.webp" width="1920" height="1080" alt="07:20 课堂截图：先是一小组研究人员。Research experience" /></figure>
<span lang="en">Research experience</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=440" title="从 07:20 打开原片（新标签页，原站可能有声音）" aria-label="从 07:20 打开原片（新标签页，原站可能有声音）"><time>07:20</time></a></div></header>
<div>
<h4 id="team-title">先是一小组研究人员</h4>
<p>这张图用人物介绍团队的研究背景。讲者说 Percy 也在屏幕上，并提醒大家未必看得到他的鼠标。</p>
</div>
</div>
</div>
</section>

这里有很强的研究背景。Percy 也在图里，你们大概看不到我指的地方。接下来要讲的很多东西，背后都有这么一批人。

<section class="lecture-slide rag-ppt" id="research" aria-labelledby="research-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="research-original" title="课堂截图 07:30 · 原来的几行照片扩成一整屏"><img src="assets/screen/cs336-19-t0450.webp" width="1920" height="1080" alt="07:30 课堂截图：原来的几行照片扩成一整屏。Research community" /></figure>
<span lang="en">Research community</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=450" title="从 07:30 打开原片（新标签页，原站可能有声音）" aria-label="从 07:30 打开原片（新标签页，原站可能有声音）"><time>07:30</time></a></div></header>
<div>
<h4 id="research-title">原来的几行照片扩成一整屏</h4>
<p>照片墙把前面的介绍扩展开来。它不是后面每一项工作的作者名单；具体工作要按各自署名来看。</p>
</div>
</div>
</div>
</section>

## 从请求进入系统，到第一个词出来

### 07:34–08:10　先别把示意图当成接线图

第一部分叫一枚词元的一生。你把请求交给一个推理系统，究竟经过哪些环节？这一组图借自我的学生 Austin 根据在 Together 的经历做的报告。

<section class="lecture-slide rag-ppt" id="token-life" aria-labelledby="token-life-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="token-life-original" title="课堂截图 07:40 · 先跟着一次请求走"><img src="assets/screen/cs336-19-t0460.webp" width="1920" height="1080" alt="07:40 课堂截图：先跟着一次请求走。Lifetime of a Token" /></figure>
<span lang="en">Lifetime of a Token</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=460" title="从 07:40 打开原片（新标签页，原站可能有声音）" aria-label="从 07:40 打开原片（新标签页，原站可能有声音）"><time>07:40</time></a></div></header>
<div>
<h4 id="token-life-title">先跟着一次请求走</h4>
<p>这一段转向推理服务。后面会先看到从左到右的总流程，再分别放大调度、缓存和执行。</p>
</div>
</div>
</div>
</section>

先提醒一下，这组投影片是用 Nano Banana Pro 生成的。大处画得不错，可别凑得太近看技术细节；真仔细看，会看到相当离谱的地方。

<section class="lecture-slide rag-ppt" id="warning" aria-labelledby="warning-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="warning-original" title="课堂截图 08:00 · 讲者自己提醒：不要照抄小字"><img src="assets/screen/cs336-19-t0480.webp" width="1920" height="1080" alt="08:00 课堂截图：讲者自己提醒：不要照抄小字。AI-generated illustrations" /></figure>
<span lang="en">AI-generated illustrations</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）" aria-label="从 08:00 打开原片（新标签页，原站可能有声音）"><time>08:00</time></a></div></header>
<div>
<h4 id="warning-title">讲者自己提醒：不要照抄小字</h4>
<p>下面几张示意图适合认流程和问题。图中标签、数字和连线都可能出错，不能当作真实运行记录。</p>
</div>
</div>
</div>
</section>

### 08:10–09:38　一个关于线性回归的问题，会经过几台机器？

请求进来，先要安排给哪些 GPU。预填和解码可能根本不在同一台机器。还要查一遍键值缓存，也就是 KV cache：这个请求，或者它的前一部分，我是不是见过？有什么计算可以省下来？

<section class="lecture-slide rag-ppt" id="engine" aria-labelledby="engine-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="engine-original" title="课堂截图 08:20 · 从左边进来，沿彩色主线找到输出"><img src="assets/screen/cs336-19-t0500.webp" width="1920" height="1080" alt="08:20 课堂截图：从左边进来，沿彩色主线找到输出。Inside an inference engine" /></figure>
<span lang="en">Inside an inference engine</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=500" title="从 08:20 打开原片（新标签页，原站可能有声音）" aria-label="从 08:20 打开原片（新标签页，原站可能有声音）"><time>08:20</time></a></div></header>
<div>
<h4 id="engine-title">从左边进来，沿彩色主线找到输出</h4>
<p>先调度，查可复用的 KV，再执行尚缺的部分、产生预测，最后返回词元。旁边分出的支路提醒你，设备怎么分和发生故障怎么办，也是服务的一部分。</p>
</div>
</div>
</div>
</section>

有了答案，才知道哪些词元是新的，要运行哪些机器学习运算。模型有多大、能怎么切，决定我们是在一台机器的几张卡之间分工，还是跨节点。硬件往前走，这里的选择也会变多。

等所有这些事情做好，用户看到的却只是这么一次对话：我那天翘课了，能不能说说 Percy 讲的线性回归是怎么回事？然后文字就出来了。我们得先弄清这种对话在机器那头长什么样。

### 09:38–11:21　写程序、读一本书、问一道微积分题

这张图尤其不能盯着小字看，有的 5 都长成了字母 S。线上流量跟训练时看到的词元不一样，也不会恰好符合你凭想象编出来的一套负载。

<section class="lecture-slide rag-ppt" id="workloads" aria-labelledby="workloads-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="workloads-original" title="课堂截图 09:40 · 左边问用户怎样来，右边问我们答应多快"><img src="assets/screen/cs336-19-t0580.webp" width="1920" height="1080" alt="09:40 课堂截图：左边问用户怎样来，右边问我们答应多快。Workload and service targets" /></figure>
<span lang="en">Workload and service targets</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=580" title="从 09:40 打开原片（新标签页，原站可能有声音）" aria-label="从 09:40 打开原片（新标签页，原站可能有声音）"><time>09:40</time></a></div></header>
<div>
<h4 id="workloads-title">左边问用户怎样来，右边问我们答应多快</h4>
<p>从上到下看输入输出长度、会话轮数和轮间间隔。右侧分别关心首词等待、相邻词的间隔和单卡能接的请求数；框中的目标是图例，不是这台服务的实测成绩。</p>
</div>
</div>
</div>
</section>

先看输入、输出各有多长。比如你在做 Cursor 这样的编程工具，智能体能看到整个代码库，用户就着代码提问。输入可能有几万个词元。输出则跟模型怎样训练有关：有的先写一段思考，有的很快给出短答。

换成摘要又不一样。有人把一整本书贴进对话框，接着来回追问情节。再换成普通聊天，只问一句“给我讲讲一阶微积分”，长度分布又变了。既要分应用，也要分模型。

### 11:21–11:59　提问的不一定每次都是人

你和编程智能体会来回商量：帮我做这件事；不对，我是另一个意思，换个做法。即便你不再说话，智能体也可能反复调用模型。它让工具用 grep 在代码库里找点东西，把结果喂回去；或者上网搜索用户提到的东西，再拿回来问模型。于是一个人的一句要求，到了服务端可能变成很多轮。

### 11:59–13:16　同样十轮，隔几秒回来，还是隔两周？

你拿手机跟语音助手聊天，下一轮可能很快就来。你要是把任务交给智能体，叫它自己反复试，节奏就变了。它做到一半卡住了，想请你帮个忙，你没看见消息，中间又会空很久。

所以我想知道每轮进来多少新词元、要生成多少、整场对话有多长。你会一直黏在 Claude 旁边来回说，还是问完一句就走，第二天再回来？还有一个量是两轮之间隔多久。比如我有个跟 ChatGPT 讨论每周怎样锻炼的对话，大约隔一周才打开一次，也就是两周回来一回。这跟写程序的流量差得远。

### 13:16–13:45　要的是马上有动静，还是整段尽快写完？

不同的应用还会定不同的目标。做交互，希望一秒内就回来最初几个词，哪怕它只是说“我想一想”。也可能你知道这一段要生成五百个词元，要求在某段时间内整段回来，让人读起来跟得上。带着这些要求，再看请求进来后的动作。

### 13:45–14:54　预填：一万个词元一起进来，先拿一个预测

有一段文字，先分词。你们已经熟悉这一步。从这里开始，调度就没那么简单了：这些词元见过吗？有些激活能不能直接查出来？把能用的部分认出来以后，机器学习计算主要有两段，预填和解码，它们差别很大。

<section class="lecture-slide rag-ppt" id="request" aria-labelledby="request-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="request-original" title="课堂截图 13:50 · 顺着箭头读到中间那个圈"><img src="assets/screen/cs336-19-t0830.webp" width="1920" height="1080" alt="13:50 课堂截图：顺着箭头读到中间那个圈。From request to token" /></figure>
<span lang="en">From request to token</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a></div></header>
<div>
<h4 id="request-title">顺着箭头读到中间那个圈</h4>
<p>分词和调度之后是预填；解码处有回路，新产生的词元会成为下一次输入。输出还要转回字符串，才能流式交给用户。</p>
</div>
</div>
</div>
</section>

先假设一万个词元全没见过。我要把这些位置的激活算出来，拿到接下来选词要用的分数。这里是一万进、先出一个。可以铺开很多位置一起算，往往很吃计算。这很像你们训练时一次拿很多词元，写好 FlashAttention，执行模型；只是不用再走反向传播。

### 14:54–16:20　解码：刚写出的东西，马上又成了输入

比如那一万词元是我的代码库，我问 ABC 函数在做什么。模型处理完提示，往后就一个词一个词地写。如果投机解码工作得好，一次也许能推进三四个。通常每生成一个，还得把它送回模型再走一遍。

算一下会发现，一次只处理这么一点新东西，浮点运算不算多。可是为了写这一个词，还是得把模型的权重读进来。这时等内存搬数据的时间就很突出了。

一次前向末尾，要从分数选出代表词元的编号，再转成文字。还会检查是否碰到停止词元，做一些安全检查，最后把词元送出去。引擎一直在等新请求；更准确地说，它不断重复调度、执行、采样这个循环。

> **编者注**　“每次加载模型”说的是执行时读取权重，不是每生成一个字就重新从磁盘加载模型。预填和解码的常见瓶颈还会随批量、长度和设备变化。

### 16:20–18:02　连续批处理：短任务走了，谁能进来？

现在让许多请求同时待在系统里。这张图要从上往下读，越往下时间越晚。第一步，有个人交来长文档等着分析，引擎要替他生成一大段。又进来一条请求，两条开始分享资源。首先是计算，得一起推进；还可能是显存，因为各自都在往 KV 缓存里放东西。

<section class="lecture-slide rag-ppt" id="batch" aria-labelledby="batch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="batch-original" title="课堂截图 16:20 · 先盯蓝条，再找第四步的橙条"><img src="assets/screen/cs336-19-t0980.webp" width="1920" height="1080" alt="16:20 课堂截图：先盯蓝条，再找第四步的橙条。Continuous batching" /></figure>
<span lang="en">Continuous batching</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=980" title="从 16:20 打开原片（新标签页，原站可能有声音）" aria-label="从 16:20 打开原片（新标签页，原站可能有声音）"><time>16:20</time></a></div></header>
<div>
<h4 id="batch-title">先盯蓝条，再找第四步的橙条</h4>
<p>蓝色长任务跨过多步，短任务退出后别的请求能补位。到第四步橙色长任务想进来，能否开工还要看剩余显存；一行是一轮调度，不是每条横杠都代表相同的秒数。</p>
</div>
</div>
</div>
</section>

短的可能一步就做完，下一个请求补进来，做上几步。再来一条很长的，就是第四步那个橙色的。可是在这个例子里，正在用的 KV 得放在 GPU 上。显存要是用完了，橙色请求只能先等。等前面的长任务做完，资源放出来，它才有地方开工。光是让许多请求同时活着，就已经有这么多选择。

### 18:02–19:00　同一本书，第二轮还得从封面读起吗？

很多人开头都说“你好，ChatGPT”或“你好，Claude”。理论上，完全相同的那一段，不必为每个人重新算一遍。或者你第一轮交来一本书，我已经预填过了。下一轮你只在后面添一小段，何必要再算整本书？

<section class="lecture-slide rag-ppt" id="prefix" aria-labelledby="prefix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="prefix-original" title="课堂截图 18:10 · 从树根往下走，在哪儿分叉就在哪儿停"><img src="assets/screen/cs336-19-t1090.webp" width="1920" height="1080" alt="18:10 课堂截图：从树根往下走，在哪儿分叉就在哪儿停。KV cache · radix tree" /></figure>
<span lang="en">KV cache · radix tree</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1090" title="从 18:10 打开原片（新标签页，原站可能有声音）" aria-label="从 18:10 打开原片（新标签页，原站可能有声音）"><time>18:10</time></a></div></header>
<div>
<h4 id="prefix-title">从树根往下走，在哪儿分叉就在哪儿停</h4>
<p>上面的共享路径可以接向不同会话。新请求要从头连续匹配；两条路径分开后，即便后面又出现相同的词，也不能凭这个词把两条历史接起来。</p>
</div>
</div>
</div>
</section>

这里用的就是 KV 缓存和前缀共享。拿一棵很传统的树，顺着进来的词元往下比，哪些已经见过？从哪里开始是新的？见过的那段，就去查先前留下的激活。

> **字幕辨析**　17:10 和 18:38 左右分别出现 KB、KC。树图标题和这段前后都在谈 KV cache。跨用户复用还要满足模型、位置和权限等条件，不能只凭问候语一样就复用。

### 19:00–19:58　放不进一张卡，切矩阵还是切专家？

假如模型有一万亿参数，手头每张卡有 280 GB 显存，通常没法在每张卡各放一整份。一个办法是每张大张量都切成四份，四张 GPU 一起算，这叫张量并行。

<section class="lecture-slide rag-ppt" id="parallel" aria-labelledby="parallel-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="parallel-original" title="课堂截图 19:00 · 左边切同一张表，右边沿路由找专家"><img src="assets/screen/cs336-19-t1140.webp" width="1920" height="1080" alt="19:00 课堂截图：左边切同一张表，右边沿路由找专家。Tensor parallel and expert parallel" /></figure>
<span lang="en">Tensor parallel and expert parallel</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）" aria-label="从 19:00 打开原片（新标签页，原站可能有声音）"><time>19:00</time></a></div></header>
<div>
<h4 id="parallel-title">左边切同一张表，右边沿路由找专家</h4>
<p>左图几张卡各拿一片，合起来完成一次运算。右图是按词元选专家；某个词元需要的专家可能在别的卡上，因此要移动数据。</p>
</div>
</div>
</div>
</section>

还有很多新模型用混合专家。根据来的词元，只激活其中一些专家。那就可以把不同专家放到不同卡。切法会改变瓶颈、运行模型至少要几张卡、还能同时容纳多少个会话。这不是把机器数填进去就完事了。

### 19:58–21:52　预填做一次，解码做很多次

一种大家都开始采用的做法，是把预填和解码放到不同组的 GPU、甚至不同的机器上。预填像训练，能给 GPU 很多浮点运算。解码每步计算少，又得读权重，很吃带宽。时间上也不一样：一次长预填通常比单步解码久得多，可一条提示只预填一次，后面却要反复解码。

<section class="lecture-slide rag-ppt" id="pd" aria-labelledby="pd-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pd-original" title="课堂截图 20:00 · 橙色做预填，蓝色接着写"><img src="assets/screen/cs336-19-t1200.webp" width="1920" height="1080" alt="20:00 课堂截图：橙色做预填，蓝色接着写。Prefill and decode disaggregation" /></figure>
<span lang="en">Prefill and decode disaggregation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）" aria-label="从 20:00 打开原片（新标签页，原站可能有声音）"><time>20:00</time></a></div></header>
<div>
<h4 id="pd-title">橙色做预填，蓝色接着写</h4>
<p>左右两组能分别安排并行方式。中间的连线很重要：右侧继续生成之前必须拿到能接上这段历史的状态。</p>
</div>
</div>
</div>
</section>

拆开以后，两边可以分别优化，连适用的芯片都可能不同。讲者拿 NVIDIA 和 LPU 的消息作例子，设想新一代系统让 GPU 做预填、另一种芯片做解码；又提到 OpenAI 和 Cerebras 的计算合作，以及 SambaNova 等公司在押注不同环节。

> **编者注**　21:05 起和后面问答里，字幕把 LPU 旁的厂商记作 Grok，按语境可能指 Groq。这里只保留“分工不同，硬件选择也可能不同”的例子，不据口述判断交易性质或某代产品的配置。

## 看着像模型变坏了，先查哪一层？

### 21:52–23:09　每十万次碰上一次，也躲不过去

当推理引擎每天处理万亿甚至更多词元，就会遇到一些很难缠的错误。下面几件事，按我的印象，多半是去年晚些时候在一些开源引擎里碰到的。小规模一直跑得好，放大以后就会出问题，哪怕触发机会只有 0.001% 或更低。

<section class="lecture-slide rag-ppt" id="bugs" aria-labelledby="bugs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bugs-original" title="课堂截图 22:00 · 把三幅异常曲线当作排查入口"><img src="assets/screen/cs336-19-t1320.webp" width="1920" height="1080" alt="22:00 课堂截图：把三幅异常曲线当作排查入口。Production debugging" /></figure>
<span lang="en">Production debugging</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1320" title="从 22:00 打开原片（新标签页，原站可能有声音）" aria-label="从 22:00 打开原片（新标签页，原站可能有声音）"><time>22:00</time></a></div></header>
<div>
<h4 id="bugs-title">把三幅异常曲线当作排查入口</h4>
<p>左边有突然下探，中间是高尖峰，右边在分布外多出一处异常。要查的是无效数、异常长的输出、意外词元这三条线索；这是示意，不是三份生产日志。</p>
</div>
</div>
</div>
</section>

有个内核只错了一点点，得凑到极少见的条件才触发。算到半途，有些候选词的分数变成了 NaN，也就是无效的数。我们看到的现象却是模型开始不停重复同一个词元，有时连着说“你好”，有时只剩一串感叹号。

### 23:09–24:07　模型说了“去搜索”，为什么迟迟不结束？

还有一次，有人改了工具调用的处理。所谓工具调用，就是模型表示“我要上网搜一下”。真去执行搜索的是外面那层普通程序。正常情况下，模型发出要求就先停，把控制权交回去，让程序把事办了。

某个引擎在这个地方没处理对。我们最先注意到的是生成长度突然冲高。模型要求搜索，却没能正常交还控制。它又要求搜索，接着困惑为什么还没搜，反反复复，能拖上几万个词元。只看最后一段文字，很容易把问题归给模型。

### 24:07–25:31　英文问题为什么突然收到中文回答？

另一件事同时影响了好几家服务方。起初有人怪量化。现象是明明用英文问，输出却会无缘无故蹦出汉字。也有人由此推测，这模型是不是拿另一个中文模型微调过。

那次的原因更隐蔽：一个内核的下标差了一位。偶尔会多读到 GPU 上一小段还没初始化的内存，经过后续计算，输出里就混进一个意外的汉字。下一步模型又看见自己刚生成的东西，好像开始揣测“我怎么用中文想起来了？用户大概在用中文问我”，于是整段转到中文。

有的模型确实会用中文思考，但也可能只是某一处代码差了一个位置。光看出现了哪种文字，分不出来。

> **字幕辨析**　24:13 左右的 `insurance providers` 与场景不合；24:49 附近的 `off by I` 在 25:21–25:27 又说成了明确的 off by one。`retention` 所指运算没有把握，不补成确切的内核名。以上都是讲者的故障故事，不是按症状就能套用的诊断规则。

## 缓存要留在哪里？请求又要去哪里？

### 25:31–27:39　GPU 放满以后，别处的速度也决定回答速度

做大规模服务，你希望缓存能留住尽量多的请求。既可能来自不同人，也可能是同一个人的许多次会话。放得多，才有机会让更多会话接着用。最早当然放在 GPU 上，可 GPU 显存很快就用完了。下一站是 CPU 的内存。

<section class="lecture-slide rag-ppt" id="tier" aria-labelledby="tier-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="tier-original" title="课堂截图 25:30 · 向下腾地方，向上把状态取回来"><img src="assets/screen/cs336-19-t1530.webp" width="1920" height="1080" alt="25:30 课堂截图：向下腾地方，向上把状态取回来。KV cache · offload, prefetch, share" /></figure>
<span lang="en">KV cache · offload, prefetch, share</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1530" title="从 25:30 打开原片（新标签页，原站可能有声音）" aria-label="从 25:30 打开原片（新标签页，原站可能有声音）"><time>25:30</time></a></div></header>
<div>
<h4 id="tier-title">向下腾地方，向上把状态取回来</h4>
<p>左边从 GPU 经主机内存到固态盘，反向箭头是取回或预取。中间还有排队的请求，右边是预填节点。字典里查得到，不代表执行它的卡已经能读。</p>
</div>
</div>
</div>
</section>

留意过 Jensen 最近的演讲，可能会发现他越来越强调 CPU。过去一些 CPU 的速度不足以跟上这些工作。想象价值五十万美元的机器，被你配上去的一千美元 CPU 卡住，就很不划算。从主机内存读回 KV 就可能成为那一环。

再往外，可以把更多 KV 放到盘上。现在连 SSD 的容量和速度也得关心。大家听到的那些抢购 SSD、DRAM 的传闻，背后就有这种需求。

真正写引擎时，得来回安排：这串词元好一阵没来了，是不是该从显存腾出去，送往主机、磁盘，或者某个全局存储？等新请求来了，又要先找，等数据搬回来，装到要用它的地方，才谈得上继续。

### 27:39–29:54　问答：很在乎速度的请求也能卸载到 SSD 吗？

**同学：** 这里说的 CPU 卸载，是不是只有某种特殊负载才会这么做？要是追求快，访问一次 SSD 得等很久吧？

有人请讲者重复问题。**Fu：** 问的是，究竟哪类任务才适合卸载。你们应该去听操作系统课。把这张图右边的 GPU 拿掉，看起来就很像七八十年代讲操作系统的图。以前电脑上打开的应用太多，内存不够，也得把一部分送到磁盘。现在又碰上了这个调度问题。

> **画面回看**　27:40 的预览已经出现[宽专家并行的故障图](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=failure)，27:50 又切回[缓存层级](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=tier)。28:00–28:10 是讲台，28:20–28:50 又见层级图，29:00–29:50 的教室远景还能看到同一幅图。

图左边，生成图片的工具倒是自己填出了一个挺不错的启发式方法：先淘汰最久没用过的，也就是 LRU。我猜也许能找到某篇老论文说它跟最优差不了一倍。当然，最好是能预知未来：我知道哪类请求快来了，先把它要的状态取回来。

有时候未来并不那么难猜。你打开聊天应用，点进一个月前的旧对话，这是个很强的信号，你可能马上会沿着那段对话问下去。那就可以提前往 GPU 上装。预测不到才退回到各种经验规则。

说到底，一批 GPU 能放多少流量？我还没碰到过嫌自家 GPU 流量太多、想主动少接一点的人。条件是要守住前面谈的服务承诺，在这个条件下尽可能多接。

> **编者注**　这里没有规定缓存容量、访问序列、比较对象或代价函数。讲者随口猜的“两倍以内”不是 LRU 在此系统里的保证。试算[提前 40 毫秒取回，什么时候还能省时间](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=restore)。

### 29:54–31:14　七十二张卡连起来，一张坏了怎么办？

Blackwell 这一代有 NVL72，把 72 张 GPU 用很快的互连放在一起。现在可以问：把万亿参数模型铺到这 72 张卡上有意义吗？换回了什么？还得考虑出故障怎么办。

<section class="lecture-slide rag-ppt" id="failure" aria-labelledby="failure-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="failure-original" title="课堂截图 30:00 · 上半看分发，下半看一个节点失效"><img src="assets/screen/cs336-19-t1800.webp" width="1920" height="1080" alt="30:00 课堂截图：上半看分发，下半看一个节点失效。Wide EP · fault tolerance on NVL72" /></figure>
<span lang="en">Wide EP · fault tolerance on NVL72</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）" aria-label="从 30:00 打开原片（新标签页，原站可能有声音）"><time>30:00</time></a></div></header>
<div>
<h4 id="failure-title">上半看分发，下半看一个节点失效</h4>
<p>上边许多连线把词元送到分布在各处的专家。下面有一组被红叉划掉。图上画了受影响的路径，但没有证明重分配、重放或恢复一定成功。</p>
</div>
</div>
</div>
</section>

设备可能因各种原因掉链子。讲者举了一个很具体的例子：接头是塑料件，插的时候用力不合适，线缆把它弄弯了一点，NVLink 就可能时好时坏。他又指着生成图里不合常理的风扇开了个玩笑。

现在换一个部署例子：模型切在 64 张 GPU 上，面对几百万用户、万亿词元。只坏一张，正在服务的请求怎么办？能不能让系统容忍这种故障？这些是研究问题，这里没有展开一套恢复协议。

### 31:14–31:29　一百万词元的上下文交给谁？

上下文也开始到一百万词元甚至更长了。怎样处理？是不是应当把同一个上下文也分到很多张 GPU 上？

<section class="lecture-slide rag-ppt" id="long-context" aria-labelledby="long-context-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="long-context-original" title="课堂截图 31:20 · 横向分开的是同一条长输入"><img src="assets/screen/cs336-19-t1880.webp" width="1920" height="1080" alt="31:20 课堂截图：横向分开的是同一条长输入。Context parallelism" /></figure>
<span lang="en">Context parallelism</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a></div></header>
<div>
<h4 id="long-context-title">横向分开的是同一条长输入</h4>
<p>不同颜色的区段落到不同设备，每张卡只握有一部分历史。段与段之间仍可能要交换信息，不能当成几份互不相干的请求。</p>
</div>
</div>
</div>
</section>

### 31:29–31:57　一次很小的路由改动

我想挑一个例子，看看站在整个系统的角度能做什么优化。几个月前我们做了一项工作，叫缓存感知的预填与解码分离，简称 CPD。在路由那一层，核心判断简短到可以说只有两行，效果却可能很大。

<section class="lecture-slide rag-ppt" id="switch" aria-labelledby="switch-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="switch-original" title="课堂截图 31:30 · 先在执行模型之前做决定"><img src="assets/screen/cs336-19-t1890.webp" width="1920" height="1080" alt="31:30 课堂截图：先在执行模型之前做决定。Optimization at the systems level" /></figure>
<span lang="en">Optimization at the systems level</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1890" title="从 31:30 打开原片（新标签页，原站可能有声音）" aria-label="从 31:30 打开原片（新标签页，原站可能有声音）"><time>31:30</time></a></div></header>
<div>
<h4 id="switch-title">先在执行模型之前做决定</h4>
<p>这一页从各张卡怎么分工，转回系统入口。下面改变的是新请求交给谁，不是改权重或换一种注意力。</p>
</div>
</div>
</div>
</section>

### 31:57–33:22　刚贴进来一本书，别让它堵住一句追问

进来的很多请求，都是谈到一半的对话。假设一个人平均说上十轮就走，那么大致每十个请求里有一个是全新的。这样的新请求可能一下带来几千个还没处理过的词元，算起来远比中途补一句贵。

<section class="lecture-slide rag-ppt" id="cpd" aria-labelledby="cpd-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cpd-original" title="课堂截图 32:00 · 路由器下面有两种预填资源"><img src="assets/screen/cs336-19-t1920.webp" width="1920" height="1080" alt="32:00 课堂截图：路由器下面有两种预填资源。Cache-aware prefill–decode disaggregation" /></figure>
<span lang="en">Cache-aware prefill–decode disaggregation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）" aria-label="从 32:00 打开原片（新标签页，原站可能有声音）"><time>32:00</time></a></div></header>
<div>
<h4 id="cpd-title">路由器下面有两种预填资源</h4>
<p>左边是复用很少的冷请求，中间接可以接着算的热请求，右边另有解码节点。下面的分布式缓存让不同节点有机会使用同一段已算出的状态。</p>
</div>
</div>
</div>
</section>

比如一个人把一本书贴进来，说“跟我聊聊这本书”。另一边，有人已经跟助手讨论起一加一为什么等于二。助手刚解释了一遍，对方追问“我没听懂”。你不想让这短短的一问一答，跟那本刚贴进来的书在同一批卡上抢资源。

所以可以这样分：新到的请求如果缓存命中率很低，就送到一组 GPU，让它们一起处理这类工作。其余已经热起来的请求，送到另一组预填节点。注意，第二组也是做预填的。

### 33:22–34:04　“最高快四成”到底说明了什么？

这么简单的改动，我们看到服务速度最高能提高四成。这个方向其实很早期。也许十年、二十年后的人回头看，会纳闷这种明摆着的事有什么好讲的。可我们也是刚开始用新的方式把这些系统跑在生产环境里，第一次见到这样的流量，才看出这里值得动手。

<section class="lecture-slide rag-ppt" id="cpd-result" aria-labelledby="cpd-result-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cpd-result-original" title="课堂截图 33:30 · 每组里比较灰柱和橙红柱"><img src="assets/screen/cs336-19-t2010.webp" width="1920" height="1080" alt="33:30 课堂截图：每组里比较灰柱和橙红柱。CPD · long-context serving" /></figure>
<span lang="en">CPD · long-context serving</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2010" title="从 33:30 打开原片（新标签页，原站可能有声音）" aria-label="从 33:30 打开原片（新标签页，原站可能有声音）"><time>33:30</time></a></div></header>
<div>
<h4 id="cpd-result-title">每组里比较灰柱和橙红柱</h4>
<p>纵轴是每秒处理的请求数（QPS）。左组把 2P1D 和 CPD 1D 对比，图上标出快 40%；右组比较 2P2D 和 CPD 2D，标出快 35%。这是两组吞吐量的比较，不能解释成每位用户都少等四成。</p>
</div>
</div>
</div>
</section>

> **编者对照**　团队另文把主要指标写成满足时延条件的可持续每秒请求数。[看资料里怎样分清发来多少、实际接住多少和首词等多久。](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-load)

## 一张 GPU 里，能不能也给小任务排队？

### 34:04–34:32　从一个词的旅程，转到一次解码

刚才沿推理流程走了一遍。接下来的两个研究项目，灵感都来自真正提供服务时看到的现象。先谈怎样让语言模型的解码快起来。这里用到的是 Megakernel，这是 Stanford 和 Together 的合作。

<section class="lecture-slide rag-ppt" id="mega" aria-labelledby="mega-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mega-original" title="课堂截图 34:10 · 这一次，放大的是解码那一圈"><img src="assets/screen/cs336-19-t2050.webp" width="1920" height="1080" alt="34:10 课堂截图：这一次，放大的是解码那一圈。Fast LLM decode with megakernels" /></figure>
<span lang="en">Fast LLM decode with megakernels</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2050" title="从 34:10 打开原片（新标签页，原站可能有声音）" aria-label="从 34:10 打开原片（新标签页，原站可能有声音）"><time>34:10</time></a></div></header>
<div>
<h4 id="mega-title">这一次，放大的是解码那一圈</h4>
<p>前面看许多请求怎样共享机器。现在沿一条请求往下，看看为生成下一个词，各个计算单元究竟在等什么。</p>
</div>
</div>
</div>
</section>

### 34:32–35:03　让一台大规模并行机器给一个词搬权重

提示已经处理完了，接下来一次只写一个词元。困难在于，为了这一个词，还得把整个模型走一遍。训练或长预填时有那么多位置可以并排做，现在把这样一台高度并行的机器，差不多用成了一台豪华的内存搬运器。

<section class="lecture-slide rag-ppt" id="one-word" aria-labelledby="one-word-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="one-word-original" title="课堂截图 34:40 · 先只有一小截开头"><img src="assets/screen/cs336-19-t2080.webp" width="1920" height="1080" alt="34:40 课堂截图：先只有一小截开头。One token at a time" /></figure>
<span lang="en">One token at a time</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2080" title="从 34:40 打开原片（新标签页，原站可能有声音）" aria-label="从 34:40 打开原片（新标签页，原站可能有声音）"><time>34:40</time></a></div></header>
<div>
<h4 id="one-word-title">先只有一小截开头</h4>
<p>屏幕上的句子停在“解码的困难在于……”这里。此刻想一想：要补出后面的第一个词，哪些权重就已经非读不可？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="growing-prefix" aria-labelledby="growing-prefix-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="growing-prefix-original" title="课堂截图 · 34:46 · 先前那半句还在，后面又接了两行"><img src="assets/screen/cs336-19-t2086.webp" width="1920" height="1080" alt="34:46 课堂截图：先前那半句还在，后面又接了两行。读到第二行末尾，再看第三行只写到一半的词。每往后走一步，前面写好的内容就成为下一步的条件。这是逐步揭示文字的投影片，不能拿两张截图的间隔去算模型速度。" /></figure>
<span>先前那半句还在，后面又接了两行</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2086" title="从 34:46 打开原片（新标签页，原站可能有声音）" aria-label="从 34:46 打开原片（新标签页，原站可能有声音）"><time>34:46</time></a></div></header>
<div>
<h4 id="growing-prefix-title">先前那半句还在，后面又接了两行</h4>
<p>读到第二行末尾，再看第三行只写到一半的词。每往后走一步，前面写好的内容就成为下一步的条件。这是逐步揭示文字的投影片，不能拿两张截图的间隔去算模型速度。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="paragraph" aria-labelledby="paragraph-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="paragraph-original" title="课堂截图 34:50 · 原来的半句话变成了一整段"><img src="assets/screen/cs336-19-t2090.webp" width="1920" height="1080" alt="34:50 课堂截图：原来的半句话变成了一整段。The decode challenge" /></figure>
<span lang="en">The decode challenge</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a></div></header>
<div>
<h4 id="paragraph-title">原来的半句话变成了一整段</h4>
<p>整段文字不是一次就知道的。先前写出的内容又会成为下一个词的条件。这组画面展示了前后的不同，没有给出生成这段话的实测时间。</p>
</div>
</div>
</div>
</section>

### 35:03–35:53　为什么会把一层切成这么多段？

另一个麻烦来自我们的编程习惯。通常是一个操作写一个内核。你们写过 FlashAttention，大概知道为什么要这样干：单写好一个内核就够费劲了。现在只管归一化，接着写矩阵乘法，再写注意力，各管一件事，开发起来简单多了。

<section class="lecture-slide rag-ppt" id="boundaries" aria-labelledby="boundaries-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="boundaries-original" title="课堂截图 35:10 · 沿红框数一次次交接"><img src="assets/screen/cs336-19-t2110.webp" width="1920" height="1080" alt="35:10 课堂截图：沿红框数一次次交接。Kernel boundaries" /></figure>
<span lang="en">Kernel boundaries</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2110" title="从 35:10 打开原片（新标签页，原站可能有声音）" aria-label="从 35:10 打开原片（新标签页，原站可能有声音）"><time>35:10</time></a></div></header>
<div>
<h4 id="boundaries-title">沿红框数一次次交接</h4>
<p>从输入走过归一化、QKV 投影、旋转、注意力和输出投影，再到后面的门控分支。曲线绕过了若干框，是还要加回去的残差。红框表示一种可能的内核划分，不是架构本身规定的边界。</p>
</div>
</div>
</div>
</section>

可是每一段都写得不错，不表示连起来就没有空闲时间。我们看看这些空隙是怎么来的。

### 35:53–37:32　看横条时，先找空白

这幅图是从一个具体的注意力推理内核抽出来的简图，不是逐周期记录。横轴是时间，从左往右。纵向把 GPU 上一个个流式多处理器排开，这些处理器叫 SM。按这里举的配置，H100 有 132 个，B200 有 148 个。每根条表示相应的处理器真在做有用的事，空着就是在等。

<section class="lecture-slide rag-ppt" id="stragglers" aria-labelledby="stragglers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stragglers-original" title="课堂截图 35:50 · 为什么有的行右边空了一大块？"><img src="assets/screen/cs336-19-t2150.webp" width="1920" height="1080" alt="35:50 课堂截图：为什么有的行右边空了一大块？。Stragglers and kernel launch" /></figure>
<span lang="en">Stragglers and kernel launch</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2150" title="从 35:50 打开原片（新标签页，原站可能有声音）" aria-label="从 35:50 打开原片（新标签页，原站可能有声音）"><time>35:50</time></a></div></header>
<div>
<h4 id="stragglers-title">为什么有的行右边空了一大块？</h4>
<p>左边绿色条在不同时刻结束，右边红色条却像在同一条起跑线上。早完工的行不能马上接新任务。先看这个形状，下一张再拆开不同的等待。</p>
</div>
</div>
</div>
</section>

有的要等其他操作做完，才有下一件事可干。这就是为什么只盯着一个内核反复优化，还是会在整张卡上看到空洞。

<section class="lecture-slide rag-ppt" id="gaps" aria-labelledby="gaps-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gaps-original" title="课堂截图 36:50 · 竖着的一条缝，和尾部的一块空地"><img src="assets/screen/cs336-19-t2210.webp" width="1920" height="1080" alt="36:50 课堂截图：竖着的一条缝，和尾部的一块空地。Launch, teardown and tails" /></figure>
<span lang="en">Launch, teardown and tails</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a></div></header>
<div>
<h4 id="gaps-title">竖着的一条缝，和尾部的一块空地</h4>
<p>竖带里有启动、读写内存和收尾。大块空白夹在先结束的绿条和最后才结束的绿条之间，那一块是拖尾；两种等待要分开算。</p>
</div>
</div>
</div>
</section>

启动一个内核和把它收掉，会留下整条的间隔。还有一种叫尾部效应。跟刚才把短提示和长提示放在一起的情形一样，这种现象会一直深入到注意力内部。一批输入有的很短，有的特别长，短的算完了，还得等长的。每过一个内核边界，都有可能再等一次，合起来就不小了。

### 37:32–38:23　把前一块全做完，改成等我所需的那几块

我们的尝试是把多个运算交给同一个大内核。和 FlashAttention 里的融合有点像，不过这里要跨过更多原先分开的操作。你不再把 GPU 想成“在一个设备上做一个运算”，而是把它想成一个有许多工作单元的分布式系统。

<section class="lecture-slide rag-ppt" id="thunder" aria-labelledby="thunder-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="thunder-original" title="课堂截图 37:40 · 红条可以嵌进绿条留下的空位"><img src="assets/screen/cs336-19-t2260.webp" width="1920" height="1080" alt="37:40 课堂截图：红条可以嵌进绿条留下的空位。Fused megakernels · ThunderGQA" /></figure>
<span lang="en">Fused megakernels · ThunderGQA</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2260" title="从 37:40 打开原片（新标签页，原站可能有声音）" aria-label="从 37:40 打开原片（新标签页，原站可能有声音）"><time>37:40</time></a></div></header>
<div>
<h4 id="thunder-title">红条可以嵌进绿条留下的空位</h4>
<p>上图等所有绿色工作都结束，红色才开始。下图把已满足条件的红色工作放到空出来的行；它仍要等自己的输入，不必等每一条绿线。图右侧给注意力推理内核标了 1.3–1.7 倍。</p>
</div>
</div>
</div>
</section>

我有一大堆工作。有些事得等别的事，比如图里的红色依赖一部分绿色。那我要怎样安排它们，分给哪些处理器，才能尽量让机器都有事做？现在值得研究的是这个调度问题。

### 38:23–39:03　从一个注意力内核到整层时间线

单把这个办法用在注意力推理内核上，我们就看到 30% 到 70% 的速度提升。还可以再往外做，做到整个模型。

<section class="lecture-slide rag-ppt" id="whole" aria-labelledby="whole-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="whole-original" title="课堂截图 38:30 · 整片色带里，交界处并不齐整"><img src="assets/screen/cs336-19-t2310.webp" width="1920" height="1080" alt="38:30 课堂截图：整片色带里，交界处并不齐整。Whole-model megakernels" /></figure>
<span lang="en">Whole-model megakernels</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2310" title="从 38:30 打开原片（新标签页，原站可能有声音）" aria-label="从 38:30 打开原片（新标签页，原站可能有声音）"><time>38:30</time></a></div></header>
<div>
<h4 id="whole-title">整片色带里，交界处并不齐整</h4>
<p>标题谈整个模型；讲者用 Llama-1B 的一层来指认细节。每行仍沿时间向右，不同颜色不是按整齐的竖线依次换班。</p>
</div>
</div>
</div>
</section>

眼前这条时间线取的是 Llama-1B 的一层。把这一层放到一个内核里以后，你会看到不少奇怪的交叠。下一项工作要用的权重，已经在前面的注意力还在算的时候开始读了。还有些归约工作，注意力没全部结束就已经在做。下面放大两处。

### 39:03–39:58　蓝条还没走完，橙条在干什么？

现代语言模型进到注意力层，先做 Q、K、V 的投影，再给相应的向量加旋转位置处理。图上蓝色的是 QKV 加 RoPE，橙色的是注意力开头那部分。

<section class="lecture-slide rag-ppt" id="kv-overlap" aria-labelledby="kv-overlap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="kv-overlap-original" title="课堂截图 39:10 · 先找蓝色条的右端，再看橙色从哪里起步"><img src="assets/screen/cs336-19-t2350.webp" width="1920" height="1080" alt="39:10 课堂截图：先找蓝色条的右端，再看橙色从哪里起步。QKV, RoPE and attention" /></figure>
<span lang="en">QKV, RoPE and attention</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2350" title="从 39:10 打开原片（新标签页，原站可能有声音）" aria-label="从 39:10 打开原片（新标签页，原站可能有声音）"><time>39:10</time></a></div></header>
<div>
<h4 id="kv-overlap-title">先找蓝色条的右端，再看橙色从哪里起步</h4>
<p>蓝色任务尚未全部结束，橙色一侧已经可以发出对历史 KV 的读取。搬的是先前留下的状态；当前词元的新查询还要等投影和位置处理。</p>
</div>
</div>
</div>
</section>

这里的机会特别适合解码。历史 KV 早就在那里，为什么非等这轮 QKV 算完才动手搬？你们看那些带标记的橙条，蓝条还在跑，缓存的读取已经开始了。等 QKV 这边把新查询交出来，再做余下的注意力运算。能细到这个地步控制机器，就能在一件事还没做完时启动另一件事。

### 39:58–40:15　输出投影不是要等注意力吗？

再看另一处。橙色还是注意力的前一部分，红色是后面的输出投影，也就是 O 投影。这次可以让输出投影在注意力结束之前就去读取它的权重。

<section class="lecture-slide rag-ppt" id="o-overlap" aria-labelledby="o-overlap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="o-overlap-original" title="课堂截图 40:00 · 能先到的是权重，不是注意力的答案"><img src="assets/screen/cs336-19-t2400.webp" width="1920" height="1080" alt="40:00 课堂截图：能先到的是权重，不是注意力的答案。Attention and O projection" /></figure>
<span lang="en">Attention and O projection</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）" aria-label="从 40:00 打开原片（新标签页，原站可能有声音）"><time>40:00</time></a></div></header>
<div>
<h4 id="o-overlap-title">能先到的是权重，不是注意力的答案</h4>
<p>注意力的尾部和投影的准备工作在时间上相遇。投影矩阵事先已知，而待投影的向量还没算齐；把这两件事拆开，就能解释为什么不矛盾。</p>
</div>
</div>
</div>
</section>

### 40:15–40:56　一个内核里怎么容纳这么多件事？

我们在 CUDA 里做了一个相当复杂的框架。抽象单位是指令。原先一个个小内核的功能，仍然可以分别写在各自的文件里。再用一套虚拟化的共享内存机制，安排这些子任务怎样一起运行。

<section class="lecture-slide rag-ppt" id="instructions" aria-labelledby="instructions-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="instructions-original" title="课堂截图 40:20 · 左边分清指令，右边处理共同用的空间"><img src="assets/screen/cs336-19-t2420.webp" width="1920" height="1080" alt="40:20 课堂截图：左边分清指令，右边处理共同用的空间。Megakernel CUDA framework" /></figure>
<span lang="en">Megakernel CUDA framework</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2420" title="从 40:20 打开原片（新标签页，原站可能有声音）" aria-label="从 40:20 打开原片（新标签页，原站可能有声音）"><time>40:20</time></a></div></header>
<div>
<h4 id="instructions-title">左边分清指令，右边处理共同用的空间</h4>
<p>每种操作有自己的工作，放在同一个执行环境里才有机会跨操作重叠读写。代码小字只作为局部示意，具体怎样交接缓冲区见资料中的模型。</p>
</div>
</div>
</div>
</section>

为了把这些事做出来，我们还做了一个写内核的库，叫 ThunderKittens。可以想成有点像 Triton，不过更靠近底层，能管到更细的地方。

<section class="lecture-slide rag-ppt" id="kittens" aria-labelledby="kittens-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="kittens-original" title="课堂截图 40:40 · 沿中间的缓冲区看两拨工作"><img src="assets/screen/cs336-19-t2440.webp" width="1920" height="1080" alt="40:40 课堂截图：沿中间的缓冲区看两拨工作。ThunderKittens" /></figure>
<span lang="en">ThunderKittens</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2440" title="从 40:40 打开原片（新标签页，原站可能有声音）" aria-label="从 40:40 打开原片（新标签页，原站可能有声音）"><time>40:40</time></a></div></header>
<div>
<h4 id="kittens-title">沿中间的缓冲区看两拨工作</h4>
<p>左图从大而远的存储走到靠近运算单元的存储。右图把搬运和计算分开，中间的缓冲区让一边准备下一份数据，另一边处理手上的一份。</p>
</div>
</div>
</div>
</section>

### 40:56–41:51　所谓“接近光速”，拿什么作分母？

这样做的回报是低延迟解码可以很接近硬件的极限。图里的数字现在又有进展了。先看图中青绿色的柱子，是 Megakernel，跟其他几个很强的引擎放在一起，速度高出一截。

<section class="lecture-slide rag-ppt" id="bandwidth" aria-labelledby="bandwidth-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bandwidth-original" title="课堂截图 41:00 · 两组柱按 GPU 分开，红字只点名 H100"><img src="assets/screen/cs336-19-t2460.webp" width="1920" height="1080" alt="41:00 课堂截图：两组柱按 GPU 分开，红字只点名 H100。Decoding throughput · batch size 1" /></figure>
<span lang="en">Decoding throughput · batch size 1</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）" aria-label="从 41:00 打开原片（新标签页，原站可能有声音）"><time>41:00</time></a></div></header>
<div>
<h4 id="bandwidth-title">两组柱按 GPU 分开，红字只点名 H100</h4>
<p>图题是 Llama-1B、BF16、批量 1，柱图比较解码速度。底部明确写的是 H100 上 72% 的带宽利用率，不是说比另一根柱快了 72%。</p>
</div>
</div>
</div>
</section>

在 H100 上我们做到了 72% 的带宽利用率。这里说的“光速”是打比方：先把复杂的实现问题都放一边，只问这张 GPU 从物理能力上看，做这件事最快能多快。这里说的约七成二，是相对于那个理想速度。

> **编者对照**　[作者团队的另一份报告](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=memory-limit)写的是 78%。两份材料没有交代足以对齐这两个数的全部测量细节。不要把推理内核的 1.3–1.7 倍、这里的带宽占比、前面服务端的四成合成一个数字。

<section class="lecture-slide rag-ppt" id="take-kernel" aria-labelledby="take-kernel-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="take-kernel-original" title="课堂截图 41:40 · 改变的还有怎样组织计算"><img src="assets/screen/cs336-19-t2500.webp" width="1920" height="1080" alt="41:40 课堂截图：改变的还有怎样组织计算。Deep kernel control" /></figure>
<span lang="en">Deep kernel control</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2500" title="从 41:40 打开原片（新标签页，原站可能有声音）" aria-label="从 41:40 打开原片（新标签页，原站可能有声音）"><time>41:40</time></a></div></header>
<div>
<h4 id="take-kernel-title">改变的还有怎样组织计算</h4>
<p>把原来隔着边界的工作放进同一份细粒度计划，才能看见可以提前做哪一小步。接下来的问题是，模型自己能不能也为这样的执行方式作改变？</p>
</div>
</div>
</div>
</section>

这一部分我想留下的是：真的摸清硬件，把内核控制到足够细，就有机会换一种组织计算的方式。很多机会是在深入做推理的时候才显出来的。

## 不再多存一套权重，还能让模型多想一步吗？

### 41:51–42:35　新的尝试叫 Parcae

下面谈一项比较新的架构工作。它叫 Parcae，来自我在 UCSD 的实验室，由 Hayden 牵头，Zachary 和 Taylor 一起合作。

<section class="lecture-slide rag-ppt" id="parcae" aria-labelledby="parcae-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="parcae-original" title="课堂截图 42:10 · 这一次的主角是循环模型"><img src="assets/screen/cs336-19-t2530.webp" width="1920" height="1080" alt="42:10 课堂截图：这一次的主角是循环模型。Stable looped models with Parcae" /></figure>
<span lang="en">Stable looped models with Parcae</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2530" title="从 42:10 打开原片（新标签页，原站可能有声音）" aria-label="从 42:10 打开原片（新标签页，原站可能有声音）"><time>42:10</time></a></div></header>
<div>
<h4 id="parcae-title">这一次的主角是循环模型</h4>
<p>三位合作者中，左边是 Hayden Prairie，右边是 Taylor Berg-Kirkpatrick。中间一位在投影上写作 Zachary Novak，论文署名为 Zachary Novack。检索论文时用后者。41:50 的预览已能看到讲台上的这个标题。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="scale-again" aria-labelledby="scale-again-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-again-original" title="课堂截图 42:20 · 再看开头那张增长图，多了“数据”"><img src="assets/screen/cs336-19-t2540.webp" width="1920" height="1080" alt="42:20 课堂截图：再看开头那张增长图，多了“数据”。Scaling in parameters and data" /></figure>
<span lang="en">Scaling in parameters and data</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2540" title="从 42:20 打开原片（新标签页，原站可能有声音）" aria-label="从 42:20 打开原片（新标签页，原站可能有声音）"><time>42:20</time></a></div></header>
<div>
<h4 id="scale-again-title">再看开头那张增长图，多了“数据”</h4>
<p>曲线和能力清单与开头相似。这次题目把参数和数据并排放，讲者准备问能否换一种花计算量的方式。</p>
</div>
</div>
</div>
</section>

还记得开头吗？模型参数在增加，训练数据在增加，我们看到许多能力跟着来。可这是唯一的办法吗？能不能用别的途径换到这种质量？

<section class="lecture-slide rag-ppt" id="other-axis" aria-labelledby="other-axis-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="other-axis-original" title="课堂截图 42:30 · 原来的曲线退到问题背后"><img src="assets/screen/cs336-19-t2550.webp" width="1920" height="1080" alt="42:30 课堂截图：原来的曲线退到问题背后。Is this the only way to scale?" /></figure>
<span lang="en">Is this the only way to scale?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2550" title="从 42:30 打开原片（新标签页，原站可能有声音）" aria-label="从 42:30 打开原片（新标签页，原站可能有声音）"><time>42:30</time></a></div></header>
<div>
<h4 id="other-axis-title">原来的曲线退到问题背后</h4>
<p>下一步不先增加独立参数，而是问：一套已经存下的权重，能否在一次前向里多用几次？</p>
</div>
</div>
</div>
</section>

### 42:35–43:29　让表示再走一次，不是多生成一个词

Parcae 是我们对循环 Transformer 的一种做法。原本词元的表示一层一层往前走；现在走到某几层时，不忙着去下一段，先送回这几层，再走一圈。

<section class="lecture-slide rag-ppt" id="two-questions" aria-labelledby="two-questions-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-questions-original" title="课堂截图 42:40 · 左边问怎么反复走，右边问该走几次"><img src="assets/screen/cs336-19-t2560.webp" width="1920" height="1080" alt="42:40 课堂截图：左边问怎么反复走，右边问该走几次。Parcae · stability and scaling" /></figure>
<span lang="en">Parcae · stability and scaling</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2560" title="从 42:40 打开原片（新标签页，原站可能有声音）" aria-label="从 42:40 打开原片（新标签页，原站可能有声音）"><time>42:40</time></a></div></header>
<div>
<h4 id="two-questions-title">左边问怎么反复走，右边问该走几次</h4>
<p>左图用状态空间的思路处理反复传递时的不稳定；右边把循环次数和训练数据放到缩放问题里。后面的讨论会分开检验这两件事。</p>
</div>
</div>
</div>
</section>

这里有两件事。第一，直接把它绕回来训练，我们看到模型会炸，所以用了状态空间模型的一些理论来稳定这个过程。第二，我们看到了一些有意思的缩放关系：随着数据增加，循环的程度或许也应当提高。想把一份参数用足，可能就不该只用一遍。

### 43:29–44:44　为什么要绕回来？

<section class="lecture-slide rag-ppt" id="why-loop" aria-labelledby="why-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="why-loop-original" title="课堂截图 43:30 · 先把稳定性搁在一边"><img src="assets/screen/cs336-19-t2610.webp" width="1920" height="1080" alt="43:30 课堂截图：先把稳定性搁在一边。Why loop?" /></figure>
<span lang="en">Why loop?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2610" title="从 43:30 打开原片（新标签页，原站可能有声音）" aria-label="从 43:30 打开原片（新标签页，原站可能有声音）"><time>43:30</time></a></div></header>
<div>
<h4 id="why-loop-title">先把稳定性搁在一边</h4>
<p>第一问只谈为什么值得重复使用中间的那一段，暂时不假定已经能把它训练好。</p>
</div>
</div>
</div>
</section>

看一个激活沿着模型通过。到了紫色方块所在的位置，它会把上一次出来的表示再送过同一组层，重复若干次，最后才把结果交出去。

<section class="lecture-slide rag-ppt" id="feedback" aria-labelledby="feedback-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="feedback-original" title="课堂截图 43:40 · 多个紫框是同一组层在不同轮次的展开"><img src="assets/screen/cs336-19-t2620.webp" width="1920" height="1080" alt="43:40 课堂截图：多个紫框是同一组层在不同轮次的展开。Pass the activations back" /></figure>
<span lang="en">Pass the activations back</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2620" title="从 43:40 打开原片（新标签页，原站可能有声音）" aria-label="从 43:40 打开原片（新标签页，原站可能有声音）"><time>43:40</time></a></div></header>
<div>
<h4 id="feedback-title">多个紫框是同一组层在不同轮次的展开</h4>
<p>左边先得到条件表示，虚线把这份条件送往各轮；实线从前一轮状态通向后一轮。最右边的红块接走最后的状态。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="flops-knob" aria-labelledby="flops-knob-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="flops-knob-original" title="课堂截图 44:00 · 第一项好处：单独调计算深度"><img src="assets/screen/cs336-19-t2640.webp" width="1920" height="1080" alt="44:00 课堂截图：第一项好处：单独调计算深度。More FLOPs, same weights" /></figure>
<span lang="en">More FLOPs, same weights</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）" aria-label="从 44:00 打开原片（新标签页，原站可能有声音）"><time>44:00</time></a></div></header>
<div>
<h4 id="flops-knob-title">第一项好处：单独调计算深度</h4>
<p>每多经过一次紫框，就得再算一次，但不必为这一遍另存一套同样大小的权重。横向展开的长度和权重份数分开了。</p>
</div>
</div>
</div>
</section>

这样参数量可以保持不变，却多了一个调 FLOPs 的旋钮。如果多做计算能换来质量，你就有机会在不付出更多参数的条件下换到它。

<section class="lecture-slide rag-ppt" id="express" aria-labelledby="express-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="express-original" title="课堂截图 44:20 · 右下角又出现一篇关于表达能力的工作"><img src="assets/screen/cs336-19-t2660.webp" width="1920" height="1080" alt="44:20 课堂截图：右下角又出现一篇关于表达能力的工作。Expressivity" /></figure>
<span lang="en">Expressivity</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2660" title="从 44:20 打开原片（新标签页，原站可能有声音）" aria-label="从 44:20 打开原片（新标签页，原站可能有声音）"><time>44:20</time></a></div></header>
<div>
<h4 id="express-title">右下角又出现一篇关于表达能力的工作</h4>
<p>这里想比较的是给定独立参数量时，能表示哪些函数。能表示、能学会、能在实际任务上跑得好，是不同的问题。</p>
</div>
</div>
</div>
</section>

还有几年前的研究提出，循环带来的可能不止是多算几下。同样多的参数，有些东西原来的模型表达不了，绕回来以后却能表达。我们关心的是，每份参数能换回的质量，或者说每份参数和数据能换回的智能，究竟能有多高？

<section class="lecture-slide rag-ppt" id="per-param" aria-labelledby="per-param-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="per-param-original" title="课堂截图 44:40 · 最后添上的问题换了评价标准"><img src="assets/screen/cs336-19-t2680.webp" width="1920" height="1080" alt="44:40 课堂截图：最后添上的问题换了评价标准。Intelligence per parameter" /></figure>
<span lang="en">Intelligence per parameter</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2680" title="从 44:40 打开原片（新标签页，原站可能有声音）" aria-label="从 44:40 打开原片（新标签页，原站可能有声音）"><time>44:40</time></a></div></header>
<div>
<h4 id="per-param-title">最后添上的问题换了评价标准</h4>
<p>现在不只问分数高不高，还问为这个分数独立存了多少参数。光凭这个指标，仍不能判断每次回答的用时。</p>
</div>
</div>
</div>
</section>

### 44:44–45:38　早期的结果和网上的猜测

马里兰大学 Tom Goldstein 组里有一项工作，给出了一些很有希望的早期结果。看这里的 ARC 任务，这种做法似乎有机会做得比普通 Transformer 更好。

<section class="lecture-slide rag-ppt" id="rdm" aria-labelledby="rdm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rdm-original" title="课堂截图 44:50 · 左边列任务，右边是早先的论文"><img src="assets/screen/cs336-19-t2690.webp" width="1920" height="1080" alt="44:50 课堂截图：左边列任务，右边是早先的论文。A recurrent depth approach" /></figure>
<span lang="en">A recurrent depth approach</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2690" title="从 44:50 打开原片（新标签页，原站可能有声音）" aria-label="从 44:50 打开原片（新标签页，原站可能有声音）"><time>44:50</time></a></div></header>
<div>
<h4 id="rdm-title">左边列任务，右边是早先的论文</h4>
<p>这里举的是 Recurrent Depth Model 一类的早期工作，表头区分 ARC 的不同子任务。还没有讲到 Parcae 自己训练出来的表。</p>
</div>
</div>
</div>
</section>

在我们发布 Parcae 之前大概一周，网上还掀起过一阵讨论。有人猜 Claude Mythos 是循环语言模型。讲者明确说他不信这件事，并说发帖人后来又写文章收回了那种说法。我们在那之前就已经在做这个题目了。它值得研究，并不是因为网上的猜测。

<section class="lecture-slide rag-ppt" id="rumour" aria-labelledby="rumour-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rumour-original" title="课堂截图 45:00 · 两边是帖子和回应，不是内部结构图"><img src="assets/screen/cs336-19-t2700.webp" width="1920" height="1080" alt="45:00 课堂截图：两边是帖子和回应，不是内部结构图。Discussion about looped models" /></figure>
<span lang="en">Discussion about looped models</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）" aria-label="从 45:00 打开原片（新标签页，原站可能有声音）"><time>45:00</time></a></div></header>
<div>
<h4 id="rumour-title">两边是帖子和回应，不是内部结构图</h4>
<p>这页引用的是社交媒体上的猜想，账号和头像已遮盖。不能据此给某个未公开模型认定架构，更不能拿来当上面那张结果表的验证。</p>
</div>
</div>
</div>
</section>

### 45:38–46:39　学习率只挪一点，为什么就不收敛？

试着训练这些循环模型，你可能一改训练方法就坏了。学习率稍微换一下，做个很普通的扫描，常常十次里有九次收敛不了。要么出现 NaN，要么损失突然冲得很高。

<section class="lecture-slide rag-ppt" id="spikes" aria-labelledby="spikes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="spikes-original" title="课堂截图 45:40 · 左边换学习率，右边同时看尖峰和趋势"><img src="assets/screen/cs336-19-t2740.webp" width="1920" height="1080" alt="45:40 课堂截图：左边换学习率，右边同时看尖峰和趋势。Hyperparameter instability" /></figure>
<span lang="en">Hyperparameter instability</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2740" title="从 45:40 打开原片（新标签页，原站可能有声音）" aria-label="从 45:40 打开原片（新标签页，原站可能有声音）"><time>45:40</time></a></div></header>
<div>
<h4 id="spikes-title">左边换学习率，右边同时看尖峰和趋势</h4>
<p>左表只列基线与残差归一化两列，向下换学习率后叉号增多。右图里一条线在后期明显抬头，红色 Parcae 线较平顺。口头的“十次里九次”不是从这张表数的。</p>
</div>
</div>
</div>
</section>

模型越做越大，如果训练中出现这样的尖峰，我会把它当成哪里出了严重问题的信号，值得停下来弄清楚。以前有些权宜之计：层层加归一化，或者干脆说只许用 $2\times10^{-4}$ 这个学习率，别碰其他的。可为什么会如此敏感？我们觉得里面有更深的原因。

## 先把最复杂的方块拿开，看看剩下的两条路

### 46:39–47:16　把循环当成一个沿深度演化的系统

我们试着用一点状态空间模型的数学来处理。要是对整个紫色方块直接作解析研究，实在很复杂。光这个 R 里面就一大堆参数，还有 softmax、GELU、RoPE 等各不相同的操作。

<section class="lecture-slide rag-ppt" id="how-loop" aria-labelledby="how-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="how-loop-original" title="课堂截图 46:40 · 第二问变成“怎样让循环稳下来”"><img src="assets/screen/cs336-19-t2800.webp" width="1920" height="1080" alt="46:40 课堂截图：第二问变成“怎样让循环稳下来”。Stabilization · how to loop?" /></figure>
<span lang="en">Stabilization · how to loop?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2800" title="从 46:40 打开原片（新标签页，原站可能有声音）" aria-label="从 46:40 打开原片（新标签页，原站可能有声音）"><time>46:40</time></a></div></header>
<div>
<h4 id="how-loop-title">第二问变成“怎样让循环稳下来”</h4>
<p>要解释的是训练为什么会出现剧烈波动，而非先挑一个恰巧能跑完的学习率。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="residual" aria-labelledby="residual-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="residual-original" title="课堂截图 46:50 · 还是那串紫框，换一个观察对象"><img src="assets/screen/cs336-19-t2810.webp" width="1920" height="1080" alt="46:50 课堂截图：还是那串紫框，换一个观察对象。The residual stream" /></figure>
<span lang="en">The residual stream</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a></div></header>
<div>
<h4 id="residual-title">还是那串紫框，换一个观察对象</h4>
<p>前面看紫框用了几次。现在看相邻两个紫框之间，传过去的状态究竟发生了什么变化。</p>
</div>
</div>
</div>
</section>

### 47:16–47:51　一轮到底改了多少？

我们想，不如只盯着残差。一个块到下一个块之间，这个激活变化多大？先看到的一个经验现象是，变化往往没那么大。每个残差块都在改一点，却不一定把向量整个翻新。既然如此，能不能把这条流单独拿出来建模？

<section class="lecture-slide rag-ppt" id="state" aria-labelledby="state-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="state-original" title="课堂截图 47:20 · 红框不圈层，圈的是层间的状态"><img src="assets/screen/cs336-19-t2840.webp" width="1920" height="1080" alt="47:20 课堂截图：红框不圈层，圈的是层间的状态。How does the state change?" /></figure>
<span lang="en">How does the state change?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2840" title="从 47:20 打开原片（新标签页，原站可能有声音）" aria-label="从 47:20 打开原片（新标签页，原站可能有声音）"><time>47:20</time></a></div></header>
<div>
<h4 id="state-title">红框不圈层，圈的是层间的状态</h4>
<p>观察点落在两轮中间。要比较的是同一份表示在一次更新之前和之后的大小与方向。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="unfold" aria-labelledby="unfold-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="unfold-original" title="课堂截图 47:40 · 把一个紫框展开"><img src="assets/screen/cs336-19-t2860.webp" width="1920" height="1080" alt="47:40 课堂截图：把一个紫框展开。Inside a recurrent block" /></figure>
<span lang="en">Inside a recurrent block</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2860" title="从 47:40 打开原片（新标签页，原站可能有声音）" aria-label="从 47:40 打开原片（新标签页，原站可能有声音）"><time>47:40</time></a></div></header>
<div>
<h4 id="unfold-title">把一个紫框展开</h4>
<p>下方新出现的图里，一条路接上一轮的状态，另一条路接最初的条件表示。右边还有带残差连接的注意力和前馈层。</p>
</div>
</div>
</div>
</section>

于是我们给这条残差流写了一个动力系统。在模型代码里看上去平淡无奇的几处选择，换到这张图上，影响一下就很大了。

### 47:51–49:18　先把注意力和前馈运算收到一个盒子里

所有那些复杂的非线性、注意力、GELU、带中间层的前馈网络，先统统放进一个盒子，记作 R。我们知道它很大、很复杂，暂时把它放在旁边。看剩下两路。

<section class="lecture-slide rag-ppt" id="system" aria-labelledby="system-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="system-original" title="课堂截图 47:50 · 一条实线带着旧状态，一条带着初始输入"><img src="assets/screen/cs336-19-t2870.webp" width="1920" height="1080" alt="47:50 课堂截图：一条实线带着旧状态，一条带着初始输入。Dynamic system over the residual" /></figure>
<span lang="en">Dynamic system over the residual</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2870" title="从 47:50 打开原片（新标签页，原站可能有声音）" aria-label="从 47:50 打开原片（新标签页，原站可能有声音）"><time>47:50</time></a></div></header>
<div>
<h4 id="system-title">一条实线带着旧状态，一条带着初始输入</h4>
<p>从右侧走出的新状态，可以拆看成旧状态的传递、固定输入的注入和块内的额外改动。式子上方的小横线对后面区分连续量与离散量很重要。</p>
</div>
</div>
</div>
</section>

B 这边处理最初那份向量，也就是进循环以前得到的输入。A 这个向量——应该说矩阵——则决定每一轮怎样变换传下来的残差。把 Transformer 复杂的部分放到一边，就能用一个很简单的角度比较先前不同的循环做法。

<section class="lecture-slide rag-ppt" id="add-concat" aria-labelledby="add-concat-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="add-concat-original" title="课堂截图 48:40 · 新添的表格把两种旧做法排到同一组列里"><img src="assets/screen/cs336-19-t2920.webp" width="1920" height="1080" alt="48:40 课堂截图：新添的表格把两种旧做法排到同一组列里。Addition and concatenation" /></figure>
<span lang="en">Addition and concatenation</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2920" title="从 48:40 打开原片（新标签页，原站可能有声音）" aria-label="从 48:40 打开原片（新标签页，原站可能有声音）"><time>48:40</time></a></div></header>
<div>
<h4 id="add-concat-title">新添的表格把两种旧做法排到同一组列里</h4>
<p>一种是直接相加，旧状态和输入都原样通过；另一种是先拼在一起再乘学习到的矩阵，可以分出分别作用在两路上的部分。</p>
</div>
</div>
</div>
</section>

以前的选择看起来都挺自然。有人用恒等映射，大家加在一起就行；有人用完全可以学习的矩阵。关键是同样的选择被连续用很多次以后，会发生什么。

### 49:18–49:44　暂时去掉复杂项，剩下的能直接算

我们做了个观察，状态量级很大程度上是这两条线性路径控制的。假设暂时去掉复杂的非线性部分，会剩下什么？

<section class="lecture-slide rag-ppt" id="three-terms" aria-labelledby="three-terms-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="three-terms-original" title="课堂截图 49:20 · 先留住全式，认清将要删掉的是哪一项"><img src="assets/screen/cs336-19-t2960.webp" width="1920" height="1080" alt="49:20 课堂截图：先留住全式，认清将要删掉的是哪一项。Linearize the system" /></figure>
<span lang="en">Linearize the system</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2960" title="从 49:20 打开原片（新标签页，原站可能有声音）" aria-label="从 49:20 打开原片（新标签页，原站可能有声音）"><time>49:20</time></a></div></header>
<div>
<h4 id="three-terms-title">先留住全式，认清将要删掉的是哪一项</h4>
<p>右端最后还有随状态和输入变化的那一项。讲者说前两项在观察中主导了量级，这是尝试简化的动机，不是把第三项证明成了零。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="linear" aria-labelledby="linear-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="linear-original" title="课堂截图 49:40 · 最后一项消失了，旧状态和输入还在"><img src="assets/screen/cs336-19-t2980.webp" width="1920" height="1080" alt="49:40 课堂截图：最后一项消失了，旧状态和输入还在。The linear surrogate" /></figure>
<span lang="en">The linear surrogate</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2980" title="从 49:40 打开原片（新标签页，原站可能有声音）" aria-label="从 49:40 打开原片（新标签页，原站可能有声音）"><time>49:40</time></a></div></header>
<div>
<h4 id="linear-title">最后一项消失了，旧状态和输入还在</h4>
<p>画面上的简化只发生在分析里。真正运行的模型仍要执行注意力和前馈网络，否则就不是刚才那个循环块了。</p>
</div>
</div>
</div>
</section>

现在得到的系统相当简单，直接展开递推就能求解。知道一开始的激活和注入的那一项，就能推到很多轮以后。

### 49:44–51:10　同一个乘子，用十六次会怎样？

<section class="lecture-slide rag-ppt" id="powers" aria-labelledby="powers-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="powers-original" title="课堂截图 49:50 · 左边追踪初值，右边把历次注入加起来"><img src="assets/screen/cs336-19-t2990.webp" width="1920" height="1080" alt="49:50 课堂截图：左边追踪初值，右边把历次注入加起来。Closed form" /></figure>
<span lang="en">Closed form</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=2990" title="从 49:50 打开原片（新标签页，原站可能有声音）" aria-label="从 49:50 打开原片（新标签页，原站可能有声音）"><time>49:50</time></a></div></header>
<div>
<h4 id="powers-title">左边追踪初值，右边把历次注入加起来</h4>
<p>较早进入的那一份要再经过许多轮，较晚进来的经过较少轮。两路都会碰到同一个状态传递矩阵的幂。</p>
</div>
</div>
</div>
</section>

这里决定结果的很大一部分就是 A。尤其要注意的是，它被乘上了很高的次方。

<section class="lecture-slide rag-ppt" id="exponents" aria-labelledby="exponents-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="exponents-original" title="课堂截图 50:00 · 两个红框落在指数上"><img src="assets/screen/cs336-19-t3000.webp" width="1920" height="1080" alt="50:00 课堂截图：两个红框落在指数上。Repeated powers" /></figure>
<span lang="en">Repeated powers</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></div></header>
<div>
<h4 id="exponents-title">两个红框落在指数上</h4>
<p>左边是从初值一直传下来的次数；右边的和式里，各次注入有不同的传播次数。一次看起来不大的差别，反复用起来可能很大。</p>
</div>
</div>
</div>
</section>

有个量叫 A 的谱半径。课堂上我先粗略地把它比成一种衡量矩阵大小的东西。试着把矩阵换成一个数，假如它学成了 2，连续用十六次，就把一份原来的激活放大到 $2^{16}$ 倍。这能帮我们理解为什么会出现那些特别大的损失尖峰。

<section class="lecture-slide rag-ppt" id="radius" aria-labelledby="radius-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="radius-original" title="课堂截图 50:20 · 下方加上了判别量和旧方法的对照"><img src="assets/screen/cs336-19-t3020.webp" width="1920" height="1080" alt="50:20 课堂截图：下方加上了判别量和旧方法的对照。Spectral radius" /></figure>
<span lang="en">Spectral radius</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a></div></header>
<div>
<h4 id="radius-title">下方加上了判别量和旧方法的对照</h4>
<p>直接相加对应单位传递，处在边界上；自由学习的传递可能越过边界。看的是简化系统中反复乘的那一个离散矩阵。</p>
</div>
</div>
</div>
</section>

用这套分析去看以前论文里对 A、B 的选择，我们把它们称作临界稳定，或者可能让系统不稳定的选择。

> **编者注**　50:17–50:24 讲者把谱半径简说成范数。一般矩阵的最大特征值模和最大奇异值不能互换；即使最后会衰减，开头也可能先放大。[看一步从 1 跳到 8 的反例](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=transient)。

### 51:10–51:55　“负对角”还缺少哪一步？

既然任由这两路去学，可能把状态放得很大，那能不能反过来选一种写法，先把数学上容易爆炸的情形排掉？

<section class="lecture-slide rag-ppt" id="constrain" aria-labelledby="constrain-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="constrain-original" title="课堂截图 51:20 · 先把旧方法和循环入口放在一起"><img src="assets/screen/cs336-19-t3080.webp" width="1920" height="1080" alt="51:20 课堂截图：先把旧方法和循环入口放在一起。Constrain A and B for stability" /></figure>
<span lang="en">Constrain A and B for stability</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3080" title="从 51:20 打开原片（新标签页，原站可能有声音）" aria-label="从 51:20 打开原片（新标签页，原站可能有声音）"><time>51:20</time></a></div></header>
<div>
<h4 id="constrain-title">先把旧方法和循环入口放在一起</h4>
<p>注意左边两条线以及中间的步长。后面的标记会分别落在旧状态分支和输入分支，而不是给每个 Transformer 块的输出套同一种操作。</p>
</div>
</div>
</div>
</section>

讲者说，A 这一路实际上做成负对角的形式，希望反复传递以后那一项趋近于零，不会膨胀。

<section class="lecture-slide rag-ppt" id="negative" aria-labelledby="negative-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="negative-original" title="课堂截图 51:30 · 红框先圈住上面控制衰减的量"><img src="assets/screen/cs336-19-t3090.webp" width="1920" height="1080" alt="51:30 课堂截图：红框先圈住上面控制衰减的量。Negative diagonal" /></figure>
<span lang="en">Negative diagonal</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3090" title="从 51:30 打开原片（新标签页，原站可能有声音）" aria-label="从 51:30 打开原片（新标签页，原站可能有声音）"><time>51:30</time></a></div></header>
<div>
<h4 id="negative-title">红框先圈住上面控制衰减的量</h4>
<p>图上写着负对角，下面还连着步长。负号约束的是生成衰减的连续参数，不能把红框里的负数直接拿去作每轮乘子。</p>
</div>
</div>
</div>
</section>

B 那一路则放一道很简单的归一化。和 A 不一样，沿一份输入对结果的贡献往后追，B 只作用一次；不会像 A 那样一轮一轮连乘自己。

<section class="lecture-slide rag-ppt" id="input-norm" aria-labelledby="input-norm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="input-norm-original" title="课堂截图 51:40 · 第二个红框在 B 的左边"><img src="assets/screen/cs336-19-t3100.webp" width="1920" height="1080" alt="51:40 课堂截图：第二个红框在 B 的左边。Normalize the input" /></figure>
<span lang="en">Normalize the input</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3100" title="从 51:40 打开原片（新标签页，原站可能有声音）" aria-label="从 51:40 打开原片（新标签页，原站可能有声音）"><time>51:40</time></a></div></header>
<div>
<h4 id="input-norm-title">第二个红框在 B 的左边</h4>
<p>被调整大小的是送进来的条件表示，不是把 B 的每个元素都裁进某个区间。每一轮仍有这份输入，不是只在第一轮注入。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="discrete" aria-labelledby="discrete-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="discrete-original" title="课堂截图 51:50 · 对照表最下一行补上了稳定性一栏"><img src="assets/screen/cs336-19-t3110.webp" width="1920" height="1080" alt="51:50 课堂截图：对照表最下一行补上了稳定性一栏。Stable linear transition" /></figure>
<span lang="en">Stable linear transition</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3110" title="从 51:50 打开原片（新标签页，原站可能有声音）" aria-label="从 51:50 打开原片（新标签页，原站可能有声音）"><time>51:50</time></a></div></header>
<div>
<h4 id="discrete-title">对照表最下一行补上了稳定性一栏</h4>
<p>经过这种参数化，反复作用的离散传递的谱半径被压在 1 以下。结论对应下方表头所说的线性时不变系统。</p>
</div>
</div>
</div>
</section>

这样一来，谱半径就小于 1，刚才那个系统就稳定了。再带回实际模型，看看训练会变成什么样。

> **编者校读**　51:27–51:55 的口述省略了离散化；字幕的 `linear norm`、`E can be` 也不够明确。按作者论文和实现，连续对角为负，经正步长的指数映射才得到介于 0 与 1 之间的乘子；归一化在前段输出上。[看两种“负二”为什么结果相反](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=parcae-decay)。这不是对完整网络的收敛证明。

### 51:55–53:26　状态没炸，为什么损失还是会突然升高？

现在训练这套重新安排过 A、B 的 Parcae。即使用刚才让别的模型很难受的 $6\times10^{-4}$ 学习率，最后也能得到平稳得多的损失曲线。我们同时来看激活的范数。

<section class="lecture-slide rag-ppt" id="two-plots" aria-labelledby="two-plots-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-plots-original" title="课堂截图 52:00 · 沿同一段训练进度，左右各找一次异常"><img src="assets/screen/cs336-19-t3120.webp" width="1920" height="1080" alt="52:00 课堂截图：沿同一段训练进度，左右各找一次异常。Training loss and recurrent state norm" /></figure>
<span lang="en">Training loss and recurrent state norm</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）" aria-label="从 52:00 打开原片（新标签页，原站可能有声音）"><time>52:00</time></a></div></header>
<div>
<h4 id="two-plots-title">沿同一段训练进度，左右各找一次异常</h4>
<p>左图看损失，右图看循环状态有多大。某条线在右边没有猛涨，不能代替检查它在左边是否出现尖峰。</p>
</div>
</div>
</div>
</section>

橙色基线没有这样的约束。讲者形容它冲到了 $10^{19}$ 的量级。蓝线对应给状态做了归一化的模型。我对它的理解是这样的：模型或许想把激活摊得更开，让不同概念离得更远，表示起来更容易；你又用归一化硬把它拉回到 1 附近。这两股力量在打架，可能就表现成损失的尖峰。

所以看右边，数值很规整，激活并没有眼看着炸掉；可左边损失的行为仍然很难看。换成直接调整传播方式，倒能让这些循环更稳。

<section class="lecture-slide rag-ppt" id="stable" aria-labelledby="stable-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="stable-original" title="课堂截图 53:20 · 图下多了一句“无需残差归一化”"><img src="assets/screen/cs336-19-t3200.webp" width="1920" height="1080" alt="53:20 课堂截图：图下多了一句“无需残差归一化”。Stabilizing the recurrent residual" /></figure>
<span lang="en">Stabilizing the recurrent residual</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3200" title="从 53:20 打开原片（新标签页，原站可能有声音）" aria-label="从 53:20 打开原片（新标签页，原站可能有声音）"><time>53:20</time></a></div></header>
<div>
<h4 id="stable-title">图下多了一句“无需残差归一化”</h4>
<p>这里不再靠每一轮末尾硬拉回残差尺度，并不意味着拿掉所有归一化。刚才输入端的那一道仍然在。两种说法不能混在一起。</p>
</div>
</div>
</div>
</section>

> **编者注**　数量级和“打架”的解释按口述保留，前者是近似值，后者是讲者的直觉。资料另看[作者怎样追查一场晚期失败](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=parcae-spike)。

### 53:26–54:13　质量是跟谁比的？

训练更稳定之外，我们也看到了质量改善。先跟一种早先的循环 Transformer 比，叫 Recurrent Depth Model，简称 RDM。横着看好几种任务，Parcae 的整体表现上去了。

<section class="lecture-slide rag-ppt" id="quality-rdm" aria-labelledby="quality-rdm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="quality-rdm-original" title="课堂截图 53:40 · 先出现的是循环模型之间的比较"><img src="assets/screen/cs336-19-t3220.webp" width="1920" height="1080" alt="53:40 课堂截图：先出现的是循环模型之间的比较。Parcae versus RDM" /></figure>
<span lang="en">Parcae versus RDM</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3220" title="从 53:40 打开原片（新标签页，原站可能有声音）" aria-label="从 53:40 打开原片（新标签页，原站可能有声音）"><time>53:40</time></a></div></header>
<div>
<h4 id="quality-rdm-title">先出现的是循环模型之间的比较</h4>
<p>第一张表把验证指标和多项下游任务排在一起。平均数提高，不表示每个任务都提高。精确数字要回到论文的表 3。</p>
</div>
</div>
</div>
</section>

再跟一套很强的普通 Transformer 基线比。那套基线来自大家一直想办法把训练做快的项目。拿同样的基本架构，把中间一段绕回来，再把它稳住，我们既看到了更低的困惑度，也看到了下游质量的提高。

<section class="lecture-slide rag-ppt" id="quality-base" aria-labelledby="quality-base-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="quality-base-original" title="课堂截图 53:50 · 下方又加了一张不同的表"><img src="assets/screen/cs336-19-t3230.webp" width="1920" height="1080" alt="53:50 课堂截图：下方又加了一张不同的表。Parcae versus fixed-depth Transformers" /></figure>
<span lang="en">Parcae versus fixed-depth Transformers</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3230" title="从 53:50 打开原片（新标签页，原站可能有声音）" aria-label="从 53:50 打开原片（新标签页，原站可能有声音）"><time>53:50</time></a></div></header>
<div>
<h4 id="quality-base-title">下方又加了一张不同的表</h4>
<p>上表是与 RDM 的比较，下表才是固定深度基线。下表改变了执行深度，不能只凭同档模型的结果就说两边花了同样多的训练计算。</p>
</div>
</div>
</div>
</section>

> **字幕辨析**　53:45 附近的 `nanochannel` 在相应论文中写作简化的 nanochat 配置。这里只据作者文本核对名称。比较同参数档、同数据与同计算量的区别，见[课程资料](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=quality-match)。

## 训练预算到手，该买更多数据还是多绕几圈？

### 54:13–54:59　从老问题开始：加参数，还是加数据？

做完这些，我们开始试着找一些最初的缩放关系。循环能让质量变好，听起来不错。可是该不该更积极地用它？有什么证据支持继续往这边投？

<section class="lecture-slide rag-ppt" id="when-loop" aria-labelledby="when-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="when-loop-original" title="课堂截图 54:20 · 第三问是怎样分配额外计算"><img src="assets/screen/cs336-19-t3260.webp" width="1920" height="1080" alt="54:20 课堂截图：第三问是怎样分配额外计算。Scaling laws · when to loop?" /></figure>
<span lang="en">Scaling laws · when to loop?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3260" title="从 54:20 打开原片（新标签页，原站可能有声音）" aria-label="从 54:20 打开原片（新标签页，原站可能有声音）"><time>54:20</time></a></div></header>
<div>
<h4 id="when-loop-title">第三问是怎样分配额外计算</h4>
<p>前面问能不能训练成功。接下来换成有多种办法都能花掉同一笔预算时，怎样选。</p>
</div>
</div>
</div>
</section>

退回几年前，当大家想把模型往上推的时候，一个自然的问题是，应该把模型本身做大，还是让它多读一些数据？

<section class="lecture-slide rag-ppt" id="scale-cost" aria-labelledby="scale-cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-cost-original" title="课堂截图 54:40 · 投影先问：怎样增加训练计算量？"><img src="assets/screen/cs336-19-t3280.webp" width="1920" height="1080" alt="54:40 课堂截图：投影先问：怎样增加训练计算量？。How to scale training FLOPs?" /></figure>
<span lang="en">How to scale training FLOPs?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a></div></header>
<div>
<h4 id="scale-cost-title">投影先问：怎样增加训练计算量？</h4>
<p>多做浮点运算是要付出的成本。光知道这个数增加了，还不知道是每个词元算得更多，还是一共读了更多词元。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="two-dials" aria-labelledby="two-dials-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="two-dials-original" title="课堂截图 54:50 · 先问扩什么，选项还没出现"><img src="assets/screen/cs336-19-t3290.webp" width="1920" height="1080" alt="54:50 课堂截图：先问扩什么，选项还没出现。What to scale" /></figure>
<span lang="en">What to scale</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3290" title="从 54:50 打开原片（新标签页，原站可能有声音）" aria-label="从 54:50 打开原片（新标签页，原站可能有声音）"><time>54:50</time></a></div></header>
<div>
<h4 id="two-dials-title">先问扩什么，选项还没出现</h4>
<p>左边只出现了 What to Scale。把训练的总运算量翻一倍，不等于一定要让参数量翻一倍。接下来的两次揭示分别给出一种花法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="scale-parameters" aria-labelledby="scale-parameters-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-parameters-original" title="课堂截图 · 54:53 · 第一种花法是把模型做大"><img src="assets/screen/cs336-19-t3293.webp" width="1920" height="1080" alt="54:53 课堂截图：第一种花法是把模型做大。左边先出现 Model size (parameters)，也就是要学习的参数量。想象训练材料不变，每读一个词元却要用上更多参数，训练所需的运算量就会增加。" /></figure>
<span>第一种花法是把模型做大</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3293" title="从 54:53 打开原片（新标签页，原站可能有声音）" aria-label="从 54:53 打开原片（新标签页，原站可能有声音）"><time>54:53</time></a></div></header>
<div>
<h4 id="scale-parameters-title">第一种花法是把模型做大</h4>
<p>左边先出现 Model size (parameters)，也就是要学习的参数量。想象训练材料不变，每读一个词元却要用上更多参数，训练所需的运算量就会增加。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="scale-data" aria-labelledby="scale-data-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-data-original" title="课堂截图 · 54:55 · 第二种花法是让模型多读数据"><img src="assets/screen/cs336-19-t3295.webp" width="1920" height="1080" alt="54:55 课堂截图：第二种花法是让模型多读数据。左边多了 Data，右边的式子把参数量记为 N、训练词元数记为 D。两个负幂项分别随 N 和 D 增大而减小。预算固定时，增大一个量要让另一个量让步，才需要比较不同分法。" /></figure>
<span>第二种花法是让模型多读数据</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3295" title="从 54:55 打开原片（新标签页，原站可能有声音）" aria-label="从 54:55 打开原片（新标签页，原站可能有声音）"><time>54:55</time></a></div></header>
<div>
<h4 id="scale-data-title">第二种花法是让模型多读数据</h4>
<p>左边多了 Data，右边的式子把参数量记为 N、训练词元数记为 D。两个负幂项分别随 N 和 D 增大而减小。预算固定时，增大一个量要让另一个量让步，才需要比较不同分法。</p>
</div>
</div>
</div>
</section>

人们问这两个量该怎样一起变，得到了一批挺复杂的幂律，还有这些色彩很漂亮的图。

<section class="lecture-slide rag-ppt" id="scale-lines" aria-labelledby="scale-lines-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-lines-original" title="课堂截图 55:00 · 沿着一条曲线找到低点，再换颜色"><img src="assets/screen/cs336-19-t3300.webp" width="1920" height="1080" alt="55:00 课堂截图：沿着一条曲线找到低点，再换颜色。Traditional scaling laws" /></figure>
<span lang="en">Traditional scaling laws</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）" aria-label="从 55:00 打开原片（新标签页，原站可能有声音）"><time>55:00</time></a></div></header>
<div>
<h4 id="scale-lines-title">沿着一条曲线找到低点，再换颜色</h4>
<p>每一档计算预算都可以试几种分法。先在同一档里比较，再看预算改变时低点往哪边走。不要把整组曲线误看成一次训练随时间的记录。</p>
</div>
</div>
</div>
</section>

### 54:59–55:44　讲者说的“向右下”在追哪条线？

在这张图上，假如一路竖直往下，那就好像是在说：只多用数据，参数不必加。要是平着向右，那就是别加数据，只加参数。可你看到的方向是又往右又往下。于是我们得到的建议是，两者应该一起扩。

<section class="lecture-slide rag-ppt" id="scale-recurrence" aria-labelledby="scale-recurrence-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-recurrence-original" title="课堂截图 · 55:05 · 第三行多了一个问号：能不能让同一组参数多算几次？"><img src="assets/screen/cs336-19-t3305.webp" width="1920" height="1080" alt="55:05 课堂截图：第三行多了一个问号：能不能让同一组参数多算几次？。右侧仍是参数量与数据量的旧图。左边新出现的 Recurrence 指同一组层循环执行的次数。它能增加每个词元上的计算，又不必按相同比例新增参数；该选几次，右边这组图还回答不了。" /></figure>
<span>第三行多了一个问号：能不能让同一组参数多算几次？</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3305" title="从 55:05 打开原片（新标签页，原站可能有声音）" aria-label="从 55:05 打开原片（新标签页，原站可能有声音）"><time>55:05</time></a></div></header>
<div>
<h4 id="scale-recurrence-title">第三行多了一个问号：能不能让同一组参数多算几次？</h4>
<p>右侧仍是参数量与数据量的旧图。左边新出现的 Recurrence 指同一组层循环执行的次数。它能增加每个词元上的计算，又不必按相同比例新增参数；该选几次，右边这组图还回答不了。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="frontier" aria-labelledby="frontier-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="frontier-original" title="课堂截图 55:50 · 红箭头穿过不同颜色曲线的低处"><img src="assets/screen/cs336-19-t3350.webp" width="1920" height="1080" alt="55:50 课堂截图：红箭头穿过不同颜色曲线的低处。Scale data with parameters" /></figure>
<span lang="en">Scale data with parameters</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3350" title="从 55:50 打开原片（新标签页，原站可能有声音）" aria-label="从 55:50 打开原片（新标签页，原站可能有声音）"><time>55:50</time></a></div></header>
<div>
<h4 id="frontier-title">红箭头穿过不同颜色曲线的低处</h4>
<p>右移表示在更大的预算下选择了不同的模型尺寸，下移表示验证损失更低。讲者用这个走势串起不同预算的选择；单凭一条线的斜率读不出数据量。</p>
</div>
</div>
</div>
</section>

现在你会听到一万亿参数、三十五万亿训练词元这样的例子。模型和数据都放大，希望得到更好的质量。可循环这件事要放在哪里？

> **字幕辨析**　55:38 前后两个大数旁的美元符号不合语境，这里分别是参数数和词元数，不是报价。这段是读图直觉，不是说只要损失下降就能推出两项都增加。

### 55:44–57:00　把模型大小钉住，再看多走几轮值不值

有好几种可能。也许根本不该循环，始终让那一块只走一遍。也许应该绕很多次。也可能在中间某个地方就够了。这里是我们最初做的几组实验。

<section class="lecture-slide rag-ppt" id="iso" aria-labelledby="iso-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="iso-original" title="课堂截图 56:00 · 左右是两个模型档，横轴换成循环深度"><img src="assets/screen/cs336-19-t3360.webp" width="1920" height="1080" alt="56:00 课堂截图：左右是两个模型档，横轴换成循环深度。To loop or not to loop?" /></figure>
<span lang="en">To loop or not to loop?</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）" aria-label="从 56:00 打开原片（新标签页，原站可能有声音）"><time>56:00</time></a></div></header>
<div>
<h4 id="iso-title">左右是两个模型档，横轴换成循环深度</h4>
<p>分别在左图和右图内看，不要跨过去连成一条线。横轴向右表示训练时平均走得更深，纵轴越低表示验证损失越小。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="fixed" aria-labelledby="fixed-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fixed-original" title="课堂截图 56:20 · 先锁定面板，再锁定颜色"><img src="assets/screen/cs336-19-t3380.webp" width="1920" height="1080" alt="56:20 课堂截图：先锁定面板，再锁定颜色。Iso-parameter, iso-FLOP curves" /></figure>
<span lang="en">Iso-parameter, iso-FLOP curves</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3380" title="从 56:20 打开原片（新标签页，原站可能有声音）" aria-label="从 56:20 打开原片（新标签页，原站可能有声音）"><time>56:20</time></a></div></header>
<div>
<h4 id="fixed-title">先锁定面板，再锁定颜色</h4>
<p>同一面板内固定模型档；同一颜色再固定训练 FLOPs。往右多走几圈时，要调整看过的数据量，才不会超过这条曲线代表的预算。</p>
</div>
</div>
</div>
</section>

在每个模型大小上，我们把参数和计算量控制住，改训练数据量和循环次数。换不同颜色、换到更靠下的曲线时，训练能用的计算量也增加了。现在看两个模型，都会再次看到往右下的趋势。

<section class="lecture-slide rag-ppt" id="iso-valley" aria-labelledby="iso-valley-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="iso-valley-original" title="课堂截图 56:40 · 红箭头连的是不同预算各自的好位置"><img src="assets/screen/cs336-19-t3400.webp" width="1920" height="1080" alt="56:40 课堂截图：红箭头连的是不同预算各自的好位置。Recurrence versus training data" /></figure>
<span lang="en">Recurrence versus training data</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3400" title="从 56:40 打开原片（新标签页，原站可能有声音）" aria-label="从 56:40 打开原片（新标签页，原站可能有声音）"><time>56:40</time></a></div></header>
<div>
<h4 id="iso-valley-title">红箭头连的是不同预算各自的好位置</h4>
<p>在一条曲线上，过了低点再向右可能变差。把不同预算的低点连起来，较大的预算下，合算的循环深度总体也在增加。</p>
</div>
</div>
</div>
</section>

这提示我们，如果参数量固定，打算用更多数据去训练，那么循环程度或许也应该提高。

> **编者注**　56:14 附近字幕里的 `isometric` 不能用来定义实验。口述把左右图的“相同”说得很快，画面和论文分别标了 140M 与 370M；同参是各自在一档内比。固定预算时多循环要让出数据；增加预算后，新低点才可能两者都更多。[用两笔预算走一遍。](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=iso-budget)

### 57:00–57:15　能不能用规律预估质量？

<section class="lecture-slide rag-ppt" id="power" aria-labelledby="power-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="power-original" title="课堂截图 57:00 · 左两张追深度，右两张追数据"><img src="assets/screen/cs336-19-t3420.webp" width="1920" height="1080" alt="57:00 课堂截图：左两张追深度，右两张追数据。Power laws for the selected depths and tokens" /></figure>
<span lang="en">Power laws for the selected depths and tokens</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）" aria-label="从 57:00 打开原片（新标签页，原站可能有声音）"><time>57:00</time></a></div></header>
<div>
<h4 id="power-title">左两张追深度，右两张追数据</h4>
<p>横轴换成训练 FLOPs。每一档先选出表现好的配置，再分别记下它走多少轮、读多少词元。现在两边的点都大体向右上走。</p>
</div>
</div>
</div>
</section>

这些循环次数表现出相当经典的幂律关系。开始有了这样的关系，就能尝试预估：如果把循环和训练词元一起往上推，质量会到什么地方？

<section class="lecture-slide rag-ppt" id="joint" aria-labelledby="joint-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="joint-original" title="课堂截图 57:10 · 四张小图下加上了一句归纳"><img src="assets/screen/cs336-19-t3430.webp" width="1920" height="1080" alt="57:10 课堂截图：四张小图下加上了一句归纳。Scale recurrences and tokens jointly" /></figure>
<span lang="en">Scale recurrences and tokens jointly</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3430" title="从 57:10 打开原片（新标签页，原站可能有声音）" aria-label="从 57:10 打开原片（新标签页，原站可能有声音）"><time>57:10</time></a></div></header>
<div>
<h4 id="joint-title">四张小图下加上了一句归纳</h4>
<p>最合算的深度和最合算的数据量都依赖预算。这里说的是实验里的经验趋势，不是每多给一倍算力就该把每一项都翻倍。</p>
</div>
</div>
</div>
</section>

### 57:15–58:36　问答：参数、数据和循环可以一起扩大吗？

**同学：** 刚才固定了模型大小……循环。如果联合……一起缩放呢？

**Fu：** 我们确实有过一张很复杂的三维图，把循环、数据和参数放在一起。要是相信那张图，方向就像刚才说的，往右、往下，还要再朝另一个方向走。意思是有条件的话，三样一起扩。

<section class="lecture-slide rag-ppt" id="three-axes" aria-labelledby="three-axes-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="three-axes-original" title="课堂截图 57:30 · 红箭头画在前两张二维图上"><img src="assets/screen/cs336-19-t3450.webp" width="1920" height="1080" alt="57:30 课堂截图：红箭头画在前两张二维图上。Fitted recurrence curves" /></figure>
<span lang="en">Fitted recurrence curves</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3450" title="从 57:30 打开原片（新标签页，原站可能有声音）" aria-label="从 57:30 打开原片（新标签页，原站可能有声音）"><time>57:30</time></a></div></header>
<div>
<h4 id="three-axes-title">红箭头画在前两张二维图上</h4>
<p>57:20–57:30 的抽样仍是四张小图，左两张添了箭头。讲者这时谈起一张很难读的三维图，不能把屏幕上的四张图冒充那张图。</p>
</div>
</div>
</div>
</section>

那张三维图实在别扭，不好看。现在一组幂律在说，数据增加时循环也要增加；另一组在说，数据增加时模型参数也该增加。合在一起，至少给了三样都值得考虑的提示。

> **画面回看**　57:40–57:50 的预览转到讲台。58:00–58:30 回到[带红箭头的两组等计算量曲线](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=iso-valley)。问题里有三处缺词，按回答整理方向，不恢复原句。

有一个更具体的情形：如果你已经决定了模型大小，只想继续多喂数据，是不是也该把循环加上？据我所知，今天常见的大模型还都挤在图的最左边，没有这样循环，却已经用上了极大量的数据。这让人怀疑，也许同一笔训练还可以安排得好一点。

### 58:36–59:30　两个点同样大、同样贵，读过的词元却不一样多

把同一个实验换个画法。现在固定模型大小。橙线是固定深度的参照，跟普通 Transformer 那样不反复绕。蓝线是允许循环时，给定这笔 FLOPs 能到达的位置。

<section class="lecture-slide rag-ppt" id="same-budget" aria-labelledby="same-budget-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="same-budget-original" title="课堂截图 58:50 · 竖着配对比较，不沿一条线从头读到尾"><img src="assets/screen/cs336-19-t3530.webp" width="1920" height="1080" alt="58:50 课堂截图：竖着配对比较，不沿一条线从头读到尾。Scaling recurrences versus more data" /></figure>
<span lang="en">Scaling recurrences versus more data</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3530" title="从 58:50 打开原片（新标签页，原站可能有声音）" aria-label="从 58:50 打开原片（新标签页，原站可能有声音）"><time>58:50</time></a></div></header>
<div>
<h4 id="same-budget-title">竖着配对比较，不沿一条线从头读到尾</h4>
<p>左边每一幅图里，先挑同一个横坐标的两点。橙色主要把计算花在更多数据上，蓝色还选择循环深度。右边的 Core 分数有反例：最低预算下，140M 档循环与固定深度是 7.6 对 7.9，370M 档是 15.2 对 16.8。370M 档中间一行还同为 18.1。验证损失占优不等于每一档下游得分都更高。</p>
</div>
</div>
</div>
</section>

橙点和蓝点耗掉的训练 FLOPs 一样，模型大小一样，见过的数据量却不同。我们发现，把增加循环也当作走到这个计算量的办法，而不是一味多读数据，能得到更低的验证损失。这才让我想，也许一些很大的预训练也应该试试循环。以上就是 Parcae。

> **编者对照**　论文的等算力实验用的是固定深度的 Parcae 对照，和前面[常规 Transformer 的质量表](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=quality-base)不是同一组比较。[看低预算下反而落后的结果。](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=core-flip)

## 回到服务现场：什么条件会让选择改变？

### 59:30–60:33　回到全栈这件事

退后一步看，我希望大家感受到，弄清楚推理、GPU 内核和各个配合的环节，能反过来打开算法设计的空间。例如换个路由方法，就可以用不同的方式接更多流量；重写内核，系统里的一段能跑得更快；换个架构，独立参数少了，也许能把模型塞进更少的 GPU，少做通信。

这些是同一个研究问题的不同部分。希望教室里至少有一个人愿意接着往下追。谢谢，接下来可以问问题。

> **画面回看**　59:30–59:40 又见[开头的全栈提要](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=theme)，59:50–60:10 可见教室里的同一投影。60:20–60:30 的预览转到讲台。

### 60:33–60:46　掌声与提问转场

字幕标出掌声。主持人说还剩五到十分钟，有问题可以举手。

<section class="lecture-slide rag-ppt" id="thanks" aria-labelledby="thanks-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="thanks-original" title="课堂截图 60:40 · 致谢画面把三条线重新摆在一起"><img src="assets/screen/cs336-19-t3640.webp" width="1920" height="1080" alt="60:40 课堂截图：致谢画面把三条线重新摆在一起。Thank you · three examples" /></figure>
<span lang="en">Thank you · three examples</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=9EEm4iMAF5s&amp;t=3640" title="从 60:40 打开原片（新标签页，原站可能有声音）" aria-label="从 60:40 打开原片（新标签页，原站可能有声音）"><time>60:40</time></a></div></header>
<div>
<h4 id="thanks-title">致谢画面把三条线重新摆在一起</h4>
<p>左边是请求流，中间是解码速度，右边是循环模型。问答期间屏幕还会回到这里，并没有随每个问题出现一套新的实验图。</p>
</div>
</div>
</div>
</section>

### 60:46–61:58　问答：要从零开始训练，还是能改一个已有模型？

<div class="lecture-point" id="pretrained-qa" tabindex="-1"></div>

**同学：** Parcae 是从一开始就带着循环训练的吗？如果拿一个现成的……

**Fu：** 你问的是不是从头练，还有能不能在预训练模型上直接做点什么。几个月前有篇很会开玩笑的博客，作者说自己什么都没训练，就赢了某项排行榜比赛。做法是在一个已有模型里取两三层，让它们重复走，结果某些数学题的表现居然好了一点。

我们也在看这件事，也许不久后会有点结果。有些预训练模型，光是添那么一点循环，就可能得到更高质量。这个现象很奇怪，甚至让我有些不安：我也说不清为什么会这样。我们很感兴趣。希望能说服 Hayden 去仔细看激活——更具体说，去看实际权重，找找为什么绕一次会好。

> **字幕辨析**　60:51.960–60:54.360 的提问有缺词。61:09 附近字幕记作 `Quinn`，可能指 Qwen，但无法仅凭这条确定模型版本。回答没有把这个故事变成对任意现成模型都有效的改造方法。

### 61:58–63:25　追问：参数少了，推理就能快吗？

<div class="lecture-point" id="memory-qa" tabindex="-1"></div>

**同学：** 前面讲的是怎么把训练计算用得划算。那对推理、对内存有什么影响？能怎样加快速度？

**Fu：** 我个人很喜欢这个方向，有个原因是做推理服务时，GPU 显存经常成了主要限制。模型参数少些，就有机会留出更多 KV 空间，或者用更少的卡切模型，让设备间少说几句话。小模型能给你很多安排上的余地。

我还有个愿望：要是能把那个循环块做得足够小，写一个小小的 Megakernel，就在里面非常快地反复跑这一段。到目前为止，我们还没能把块做到那么小。

想想下一代 LPU 这一类设备。讲者粗略举了“二百五十兆字节上下”的例子，能装进去的东西很少。要是专门把权重设计到刚好能放下，就可能一直把它们留在那里，只让激活快速穿过去。跨过某些容量门槛时，收益可能不再是线性的一点点。我希望不久能走到那一步。

> **画面与范围**　62:10 的远景又见[致谢画面](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=thanks)。这里没有循环块常驻片上后的性能演示，容量也不是经核实的芯片规格。别把前面[已经跑过的 Llama 解码](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=bandwidth)当成这个愿望的实测。

### 63:25–64:44　问答：要是这么快，Megakernel 的代价是什么？

<div class="lecture-point" id="effort-qa" tabindex="-1"></div>

**同学：** ……我好奇，这总是严格更优吗？取舍是……

**Fu：** 问的是这种内核要付什么代价。代价是工程师的心血。写起来实在太费人了。比如给一位很强的内核工程师一整年，在一种硬件上，可能也就给两三个模型做出批量 1 到 16 的版本。你再说想跑 17？他可能得说，不行，从头再来。

在 Together，我们想做编译器，让这个过程有一些能自动完成的部分。问题很难。把许多操作放进一个大内核，这个主意在过去几十年的 GPU 编程里也有过几起几落。真能做到，讲者认为速度可能很难再超过；但要把它做出来，需要付出非常大的精力。

> **编者注**　提问有两处不可辨。批量从 16 到 17 是讲者夸张说明专门化代价的例子，不是所有实现都在这个数失效，也不是排期依据。

### 64:44–66:17　问答：先知道部署芯片，会怎样改架构？

<div class="lecture-point" id="hardware-qa" tabindex="-1"></div>

**提问：** 再多讲一点协同设计好吗？前面提到了 LPU、Cerebras 这些新硬件。如果已经知道要在它上面提供服务，设计模型时应当怎样变？

**Fu：** 先看内存，这往往是最先碰到的限制。比如锁定某种 Cerebras 芯片，就该去看那块晶圆到底有多少可用内存。按这个数定模型大小，而且装完权重得给 KV 等东西留够空间。

仔细看近来的中国模型，有些选择让我猜测，设计时也许已经在考虑华为的芯片。这是我的推测。再看量化格式。打算在 NVIDIA 上提供服务，讲者举的是 Nemotron 和 NVFP4；换成 AMD 一类平台，他拿 MXFP4 来对照。两种都有自己的取舍。你会根据最后选的机器，连这些细节都作相应调整。

> **画面与范围**　64:50、65:00 又见致谢页，随后是讲台。这几句话是在举格式与硬件相互影响的例子，并不能用来判定某种格式只可能在一家平台运行。

### 66:17–67:54　问答：单看训练最优，循环能赢过直接加参数吗？

<div class="lecture-point" id="compute-qa" tabindex="-1"></div>

**同学：** 假如只在乎训练时怎样最划算，会不会有时候循环比增加参数好？还是说它主要就是降低推理成本的手段？

**Fu：** 说到计算最优，通常是给定一个 FLOPs 预算……

**现场提醒：** 请把问题重复一下。

**Fu：** 对，抱歉。问的是在 Parcae 这样的模型里，会不会宁愿多循环，也不去加参数。说“计算最优”总得先给一笔计算预算，再问你想达到什么目标。从这个角度看，问题多少有点人为。要是只想要更好的模型而预算能加，那就多给计算。

已经选好模型大小，可以训练久一点。模型大小卡得很死，也可以多绕几圈。要是手头没有更多数据，就得挑一个在这些数据上还能充分训练的大小。讲者说到“过度训练”又改成“尽可能训练好”。你还有好几种选择。

而且总得问，做出来会有人用吗？怎样给它提供服务？如果是开放给大家的模型，多大的模型今天就能在使用者的笔记本上跑？这些都会影响你一开始就决定训练多大的模型。我会期待模型做大、再多用数据能提高质量，可到底怎么分，还得看这些设计条件。

> **编者注**　这里没有给“循环永远比增加参数更优”的结论。前面的曲线先把参数档固定住了，并没有完成三个自由变量的全局搜索。

### 67:54–69:59　问答：编程智能体和离线批处理该用同一种模型吗？

<div class="lecture-point" id="workload-qa" tabindex="-1"></div>

**提问：** 回到开头，智能体写代码和整批处理数据是不同的应用。对最合适的架构来说，最大的差别是什么？模型开发者最后可能只能选一种，又希望许多场景都能用。

**Fu：** 智能体一轮一轮地工作，很重要的一点是让 KV 缓存尽量保持热。批量处理就不一定。比如每份文档只出现一次，翻译完就走，对话结束后还留着它以备下轮复用，价值就小得多。

像 DeepSeek 的 MLA，相比一些别的模型，会把 KV 压得很厉害。要是模型还可以用更低的精度来处理 KV，比如课上提到的 4 位格式，那需要存的量也会很不一样。对智能体的会话很敏感时，这些都是值得看的选择。

还有一个也许更根本的差异：要不要因果注意力？有些大批量任务根本不要求另一端生成许多词。讲者举了搜索里用 BERT 的例子：把一整段交给双向注意力处理一次，取出一个向量，存进数据库就行。聊天却总有一段需要逐词生成。中间也有过 T5 这样的选择，一边允许双向处理，另一边再做生成。

> **编者注**　68:00–68:20 的预览又回到致谢页。68:57 左右字幕作 `FPA`，可能是 FP8，后面 FP4 可辨。一次性翻译仍可能在这次解码内使用 KV；缺少的是跨请求再用这份前缀的机会。搜索产品当前使用什么模型，也不能由讲者的推测确定。

### 69:59–71:28　最后一个问题：跨 GPU 通信也能塞进同一内核吗？

<div class="lecture-point" id="communication-qa" tabindex="-1"></div>

**同学：** ……把所有东西融到一个内核里……前面又谈了跨多台机器的通信……这两件事怎样配合？

**Fu：** 好问题。复述一下：如果计算里还夹着多张 GPU 的通信，Megakernel 要怎么做？我们有过一些非常早期的探索。如果安排得合适，连 NCCL 调用也可以融合进去。不过还没找到一个特别有说服力的通用场景。有时真正卡住你的就是那次 NCCL 调用本身的时延。

通信确实也可以成为融合的一部分。讲者举了他称作 DeepSeek 4 的工作，说其中有个针对混合专家推理层的局部 Megakernel，把一部分通信也融合进去了。照这个方向走，可能越来越多模型会有一个局部的大内核，只拿下运算的一部分，不一定为整个模型写一个。当然，愿意付刚才说的那份心血，也可以努力把整件事做到底。

> **画面与范围**　70:10–70:20 的预览仍是致谢页。问题有四条字幕含缺词，只按复述辨明方向。这里没有跨机执行的现场演示，提到的模型和库也没有展示可核的发布版本。[看局部交接的依赖如何限制加速。](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=wire)

### 71:28–71:35　结束

主持人提醒时间到了，请大家再次感谢 Dan。字幕标出掌声，Fu 向邀请他来讲课的大家道谢。71:30 的抽样还是讲台；最后一条字幕止于 71:35.860，余下到 71:40.000 不补写发言。

## 怎样找回没有听清的地方？

讲述标题按主题起始字幕向下取整到秒，结束接下一题，最后一题取末条字幕结束所在秒。题目之间连起来是便于定位，不表示中间一直有人说话。图下的时刻是另一套时钟：公开预览按十秒一格抽样，可能已经翻到下一个问题，也可能回看旧图。

<details><summary>片头、片尾及超过两秒的 19 处内部空隙</summary>

这些时间没有相应字幕，不等于已经核实的静音。编号从第一条非空字幕算起。

| 未覆盖区间 | 前后字幕 | 间隔（秒） |
| --- | --- | ---: |
| 00:00.000–00:05.200 | 片头 → 1 | 5.200 |
| 02:26.390–02:29.550 | 47 → 48 | 3.160 |
| 13:43.120–13:45.780 | 287 → 288 | 2.660 |
| 16:17.650–16:20.950 | 350 → 351 | 3.300 |
| 21:49.370–21:52.930 | 471 → 472 | 3.560 |
| 25:27.400–25:31.780 | 549 → 550 | 4.380 |
| 29:50.990–29:54.010 | 638 → 639 | 3.020 |
| 31:26.200–31:29.700 | 674 → 675 | 3.500 |
| 38:20.850–38:23.430 | 818 → 819 | 2.580 |
| 38:59.900–39:03.280 | 831 → 832 | 3.380 |
| 40:13.110–40:15.810 | 857 → 858 | 2.700 |
| 40:37.070–40:40.580 | 863 → 864 | 3.510 |
| 51:08.390–51:10.970 | 1089 → 1090 | 2.580 |
| 54:10.490–54:13.030 | 1155 → 1156 | 2.540 |
| 59:27.770–59:30.910 | 1268 → 1269 | 3.140 |
| 60:43.020–60:46.000 | 1295 → 1296 | 2.980 |
| 60:54.360–60:56.720 | 1298 → 1299 | 2.360 |
| 63:22.920–63:25.940 | 1358 → 1359 | 3.020 |
| 64:41.000–64:44.500 | 1384 → 1385 | 3.500 |
| 67:51.230–67:54.970 | 1456 → 1457 | 3.740 |
| 71:35.860–71:40.000 | 1533 → 片尾 | 4.140 |

</details>

<details><summary>逐条定位：九条带缺词标记的提问和两处掌声</summary>

听不清的片段用省略号或问题方向代替，不能由讲者复述还原每一个词。掌声是字幕已有的标记。

| 字幕 | 时段 | 所在环节 |
| ---: | --- | --- |
| 1225 | 57:15.730–57:18.650 | 固定参数下的循环，缺词 |
| 1226 | 57:18.650–57:21.110 | 联合缩放，两处缺词 |
| 1293 | 60:33.820–60:35.775 | 总结后的掌声 |
| 1298 | 60:51.960–60:54.360 | 如何用预训练模型，缺词 |
| 1360 | 63:27.140–63:30.560 | 取舍问题开头，缺词 |
| 1363 | 63:35.660–63:37.280 | 取舍问题结尾，不可辨 |
| 1503 | 70:04.210–70:09.510 | 最后一问开头，缺词 |
| 1504 | 70:09.510–70:12.710 | 融进一个内核，缺词 |
| 1506 | 70:15.190–70:18.950 | 跨机通信，缺词 |
| 1508 | 70:21.870–70:26.270 | 成本问题结尾，缺词 |
| 1532 | 71:31.810–71:33.390 | 最后的掌声 |

</details>

<details><summary>还有哪些词要留一个问号？</summary>

- 07:46–08:10，讲者说明接下来的示意图由工具生成；09:40 左右还举了数字和字母混淆的例子。这里只按讲述使用流程，不照录图中难辨的轴和小字。
- 09:23 左右的 `Chad` 像是对聊天助手的称呼；10:43 左右短答处字幕把输入、输出混在一起。译述保留用户提问和模型作答的区别。
- 21:05–21:49、62:52–63:11、64:45–65:00 的芯片名与商业消息均按课堂举例处理。24:13–25:27 的疑词及其后澄清见[第三个故障](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=bugs)之后的正文。
- 34:04 回顾时说到 kernel，但上半段标题和内容是词元经历的服务流程；36:55 附近的 `kernel lock` 按屏幕上的启动、收尾和拖尾分别理解，不补写锁机制。63:37 左右的 `my kernels` 由后文确定在讨论 Megakernel。
- 50:17–51:55 的谱半径、离散化与归一化另列了编者校读；53:45、55:38、56:14 的名称、美元符号和等预算条件也已就近说明。68:09–68:24 提问中 `not be reasonable` 和上下文不合，只保留想兼顾多种用途的提问方向。

</details>

## 来源与使用范围

- Dan Fu，[Stanford CS336 · Spring 2026 课表](https://cs336.stanford.edu/)第 19 讲，2026-06-03。Stanford Online 于 6 月 5 日发布[Guest Lecture: Dan Fu](https://www.youtube.com/watch?v=9EEm4iMAF5s)。播放列表中的序位是 18，讲次是 19；时长采用单片的 71:40。
- 按该片 en-US 字幕顺序译述可辨内容，合并重复与停顿。说话人以介绍、提问和复述为依据；非自动字幕的分类不代表已经听校。现场故事、行业消息、个人估计和设想均按发言时点理解。
- 课堂未另列可对照的正式讲义文件。先用 Stanford Online 的十秒预览定位，再从原片截取 98 张 1920 × 1080 的课堂画面；45:00 的社交账号和头像已遮盖。回翻和讲台切镜就近说明。图下时间是可回看的取帧时点，不是 PDF 页码或精确的首次切换时刻。
- 校读与课堂分开：[课程资料](#/c/stanford-cs336-2026/lec/lec19?v=materials)列出 Together AI 的 CPD 报告、Hazy Research 的低延迟内核报告、Prairie 等的 Parcae 论文与实现。它们是编者另读的原作，不是讲义或指定阅读。基础机制见[第 10 讲](#/c/stanford-cs336-2026/lec/lec10?v=notes)、[服务专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)；PagedAttention 的[论文正文留在第 10 讲](#/c/stanford-cs336-2026/lec/lec10?v=materials)。
