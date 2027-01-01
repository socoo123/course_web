---
source: MIT 6.824 Spring 2021，Russ Cox，Lecture 10: Guest Lecture on Go: Russ Cox；视频 ID IdCbMO0Ey9I，英文自动字幕
video: Lecture 10: Guest Lecture on Go: Russ Cox · 95:27 · 2021-03-25 · MIT 6.824: Distributed Systems
license: 本视频独立查询的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明确；本页为中文整理，原页为 Russ Cox 的 2021 幻灯片，按 PDF 物理页转图，旁注为编者补充。
status: 已阅读全部 3145 条字幕，覆盖 00:00–95:27，含正式讲授与课后问答；投屏时段按整秒采样与 78 页 PDF 对照；小节标讲述范围，原页下的时间是可见画面采样点。未回听音轨。字幕末尾延至 95:28.639，原始时间保留；幻灯片笔误及历史版本边界另列校注。
---

# L10 中文译稿：Go 并发的模式与提示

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

## 没有并行机会，为什么还需要并发？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### 00:00–02:00 介绍与本讲目标

Frans 向来自不同时区的同学问好，并介绍今天的嘉宾 Russ Cox：他是 Go 项目的负责人之一，很早就参与 Plan 9，后来在 MIT 读博士，对 PDOS 的课程和软件都有贡献。课程转向 Go 是很好的经历，大家也可以向 Russ 提问题、提建议。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="2021 课件 · 第 1 页 · 并发程序，为什么要先看结构？"><img src="assets/slides/mit-lec10-p01.webp" width="1920" height="1484" alt="2021 课件 · 第 1 页：Patterns and Hints for Concurrency in Go，MIT 6.824，2021 年春季。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">2021 课件 · 第 1 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=50" title="从 00:50 打开原片（新标签页，原站可能有声音）" aria-label="从 00:50 打开原片（新标签页，原站可能有声音）"><time>00:50</time></a><span>标题画面</span></div></header>
<div>
<h4 id="p01-title">并发程序，为什么要先看结构？</h4>
<p>Russ Cox 在 MIT 6.824 的这堂课把“模式”和“提示”放在同一个标题里。读每份代码先找它解决的等待关系，再决定旁边的提示是否适用。</p>
</div>
</div>
</div>
</section>

Russ：我们设计 Go，是为了编写 Google 当时正在建设的分布式系统。这使它后来很适合云软件，也很适合 6.824。今天想解释我怎样思考 Go 并发程序，通过四种常见模式逐步设计和实现程序，穿插一些经验法则。

课表当时链接的可能是较早版本的幻灯片；即使已经看过，希望口头解释仍能帮助理解。模式本身或许可以复用，更重要的是其中的思考方法。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>查看同形封面</summary><figure class="diagram" id="p02-original" title="2021 课件 · 第 2 页 · 相同的第二张封面"><img src="assets/slides/mit-lec10-p02.webp" width="1920" height="1484" alt="2021 课件 · 第 2 页：第 2 页仍是 Russ Cox 的讲座标题。" /></figure></details>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">2021 课件 · 第 2 页</a><span>与前页同形</span></div></header>
<div>
<h4 id="p02-title">相同的第二张封面</h4>
<p>这两页在 PDF 里是独立页，画面上却没有可用来区分的文字。因此只给第一张标出标题画面样本，不假定讲者何时从第 1 页翻到第 2 页。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### 02:00–04:00 并发不是并行，屏幕共享短暂停顿

并发关心怎样组织程序，把独立执行的控制流组合起来，同时应对许多事情而不把代码弄成一团；并行关心实际执行时，多个计算是否同时运行。

并发自然可以支持并行，但今天主要目标是让代码更清楚。运行更快当然很好，却不是本讲的重点。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="2021 课件 · 第 3 页 · 并发是组织方式，并行是执行方式"><img src="assets/slides/mit-lec10-p03.webp" width="1920" height="1484" alt="2021 课件 · 第 3 页：Concurrency is not Parallelism，独立执行的组合和同时计算的区别。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">2021 课件 · 第 3 页</a><span>讲到此处时共享暂停</span></div></header>
<div>
<h4 id="p03-title">并发是组织方式，并行是执行方式</h4>
<p>上两行给出定义，下两行对比 dealing 与 doing。单核上可以交替照看多个请求；是否真有几份计算同时在执行，是另一个问题。讲到这里时，共享窗口仍停在标题。</p>
</div>
</div>
</div>
</section>

开始四种模式之前，先看一个简单问题：把状态放在数据里，还是放在控制流里？例如读取一个 C 风格的引号字符串。

**同学：** 幻灯片好像没在换。

**Russ：** 现在能看到序言那页吗？

**同学：** 不能，我们看到的还是标题页。

**Russ：** 刚开始共享时有个边框，后来消失了。让我先找一下 Zoom 的菜单……原来共享暂停了。

<span class="lecture-point" id="t0240" tabindex="-1"></span>

### 04:00–08:00 从显式状态机变成顺序代码

**Russ：** 好了，边框又有了。我会留意它。回到刚才那一页。

> **屏幕和讲述在这里重新合上。** [04:25](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=265) 还是封面，[04:26](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=266) 已能看到下面第 5 页的表达式。Russ 先退回第 4 页，再回到第 5 页讲例子。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="2021 课件 · 第 4 页 · 序言：用一个执行流保存状态"><img src="assets/slides/mit-lec10-p04.webp" width="1920" height="1484" alt="2021 课件 · 第 4 页：Prologue: Goroutines for State。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">2021 课件 · 第 4 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=283" title="从 04:43 打开原片（新标签页，原站可能有声音）" aria-label="从 04:43 打开原片（新标签页，原站可能有声音）"><time>04:43</time></a></div></header>
<div>
<h4 id="p04-title">序言：用一个执行流保存状态</h4>
<p>先拿单个字符串做试验。即便输入只能逐个读、没有办法同时处理好几个字符，保留一段执行到一半的控制流也可能让逻辑更清楚。</p>
</div>
</div>
</div>
</section>

字符串例子每次读取一个字符，并不需要并行。若不验证每种转义的具体含义，只想识别引号与反斜杠，可以写成一个很小的状态机。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="2021 课件 · 第 5 页 · 同一个引号，在两个位置有两种含义"><img src="assets/slides/mit-lec10-p05.webp" width="1920" height="1484" alt="2021 课件 · 第 5 页：正则表达式分开普通字符和以反斜杠开头的转义对。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">2021 课件 · 第 5 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=295" title="从 04:55 打开原片（新标签页，原站可能有声音）" aria-label="从 04:55 打开原片（新标签页，原站可能有声音）"><time>04:55</time></a></div></header>
<div>
<h4 id="p05-title">同一个引号，在两个位置有两种含义</h4>
<p>外层两个引号定边界。中间每次要么消费一个普通字符，要么把反斜杠和紧随其后的字符一起消费。反斜杠后的引号因此不会提前结束字符串。这里不核对具体转义是否合法。</p>
</div>
</div>
</div>
</section>

最机械的写法是：用 `state` 变量保存当前位置；循环读取字符，再根据 `state` 和字符决定下一状态。工具生成的代码可能如此，但人很难直接看出它在做什么。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="2021 课件 · 第 6 页 · 把解析进度编码成 0、1、2"><img src="assets/slides/mit-lec10-p06.webp" width="1920" height="1484" alt="2021 课件 · 第 6 页：单列代码在循环顶部读取字符，再用 switch 分派三个状态。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">2021 课件 · 第 6 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=322" title="从 05:22 打开原片（新标签页，原站可能有声音）" aria-label="从 05:22 打开原片（新标签页，原站可能有声音）"><time>05:22</time></a></div></header>
<div>
<h4 id="p06-title">把解析进度编码成 0、1、2</h4>
<p>状态 0 等开引号。状态 1 读普通内容，遇到闭引号成功，遇到反斜杠转 2。状态 2 不解释下一个字符，读过就回到 1。每次回到循环开头只读一个字符。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="2021 课件 · 第 7 页 · 第一步：把读取移进分支"><img src="assets/slides/mit-lec10-p07.webp" width="1920" height="1484" alt="2021 课件 · 第 7 页：箭头从统一 readChar 指向每个 case 各自读取的版本。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">2021 课件 · 第 7 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=347" title="从 05:47 打开原片（新标签页，原站可能有声音）" aria-label="从 05:47 打开原片（新标签页，原站可能有声音）"><time>05:47</time></a></div></header>
<div>
<h4 id="p07-title">第一步：把读取移进分支</h4>
<p>左边循环顶部只读一次；右边把它分别放在三个分支里。虽然代码长了，每次仍只进一个分支，消耗的字符数不变。状态 2 甚至不必保留读到的值。</p>
</div>
</div>
</div>
</section>

现在逐步改写。先把读取字符放进各个分支，再把“设置状态、回到 switch”改成跳到相应代码位置。随后去掉不必要的跳转，把只有一个入口的状态内联，合并共同的后继，最后把回跳改成普通循环。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="2021 课件 · 第 8 页 · 第二步：把状态值换成去向"><img src="assets/slides/mit-lec10-p08.webp" width="1920" height="1484" alt="2021 课件 · 第 8 页：左侧标红循环派发和状态赋值，右侧换成 state0、state1、state2 标签和 goto。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">2021 课件 · 第 8 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=358" title="从 05:58 打开原片（新标签页，原站可能有声音）" aria-label="从 05:58 打开原片（新标签页，原站可能有声音）"><time>05:58</time></a></div></header>
<div>
<h4 id="p08-title">第二步：把状态值换成去向</h4>
<p>原来先写 state，再由下一轮 switch 找分支。改成直接跳往对应标签后，下一条指令的位置就代表状态。这里先看转换关系，不把片段当作已通过 Go 类型检查的程序。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="2021 课件 · 第 9 页 · 删去跳往紧邻位置的指令"><img src="assets/slides/mit-lec10-p09.webp" width="1920" height="1484" alt="2021 课件 · 第 9 页：左侧标出的 goto state1 在右侧消失。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">2021 课件 · 第 9 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=367" title="从 06:07 打开原片（新标签页，原站可能有声音）" aria-label="从 06:07 打开原片（新标签页，原站可能有声音）"><time>06:07</time></a></div></header>
<div>
<h4 id="p09-title">删去跳往紧邻位置的指令</h4>
<p>state0 已经检查了开引号。失败就返回，成功时即使不写 goto，也会顺着代码进入 state1。两种结局都没有改变。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="2021 课件 · 第 10 页 · 只有一个入口，直接把代码搬进去"><img src="assets/slides/mit-lec10-p10.webp" width="1920" height="1484" alt="2021 课件 · 第 10 页：右侧在反斜杠分支中直接调用 readChar。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">2021 课件 · 第 10 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=377" title="从 06:17 打开原片（新标签页，原站可能有声音）" aria-label="从 06:17 打开原片（新标签页，原站可能有声音）"><time>06:17</time></a></div></header>
<div>
<h4 id="p10-title">只有一个入口，直接把代码搬进去</h4>
<p>只有读到反斜杠才进入 state2。把“再读一个字符”放回这个条件内部，就不用绕到文件下方再跳回来。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="2021 课件 · 第 11 页 · 两条路回到同一个位置"><img src="assets/slides/mit-lec10-p11.webp" width="1920" height="1484" alt="2021 课件 · 第 11 页：左侧两个回跳合成右侧末尾的一个回跳。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">2021 课件 · 第 11 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=388" title="从 06:28 打开原片（新标签页，原站可能有声音）" aria-label="从 06:28 打开原片（新标签页，原站可能有声音）"><time>06:28</time></a></div></header>
<div>
<h4 id="p11-title">两条路回到同一个位置</h4>
<p>有没有转义只影响是否多读一次。两条路径的结尾都跳回 state1，可以把共同的那一步提到条件外面。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="2021 课件 · 第 12 页 · 把回跳写作普通循环"><img src="assets/slides/mit-lec10-p12.webp" width="1920" height="1484" alt="2021 课件 · 第 12 页：状态标签和回跳改成一次前置检查和一个循环。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">2021 课件 · 第 12 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=397" title="从 06:37 打开原片（新标签页，原站可能有声音）" aria-label="从 06:37 打开原片（新标签页，原站可能有声音）"><time>06:37</time></a></div></header>
<div>
<h4 id="p12-title">把回跳写作普通循环</h4>
<p>左边最后那条向后的跳转，在右边成了 for。开引号在循环外只检查一次，循环内遇到非转义的闭引号才返回成功。</p>
</div>
</div>
</div>
</section>

结果可以直接读懂：先检查开引号；然后循环读取，直到闭引号；遇到反斜杠就额外跳过下一个字符。原来用数据表示的状态，现在由程序计数器处在哪段代码表示。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="2021 课件 · 第 13 页 · 把结束条件搬到循环头时，别读错变量"><img src="assets/slides/mit-lec10-p13.webp" width="1920" height="1484" alt="2021 课件 · 第 13 页：右侧在循环外声明 c，循环内又用短声明读取字符。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">2021 课件 · 第 13 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=407" title="从 06:47 打开原片（新标签页，原站可能有声音）" aria-label="从 06:47 打开原片（新标签页，原站可能有声音）"><time>06:47</time></a></div></header>
<div>
<h4 id="p13-title">把结束条件搬到循环头时，别读错变量</h4>
<p>右侧想让循环条件检查上次读入的字符，但循环体内的短声明新建了另一个 c。外层 c 仍是零值，循环条件无法据此发现闭引号。</p>
</div>
</div>
</div>
</section>

即使手写程序没有那么机械，也可能有多余的 `inEscape` 标志，可以作类似简化。提示不是“永远不要状态变量”，而是：**如果更清楚，就把数据状态变成代码状态。**

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="2021 课件 · 第 14 页 · 布尔标记能否也省掉？"><img src="assets/slides/mit-lec10-p14.webp" width="1920" height="1484" alt="2021 课件 · 第 14 页：对照显式转义标记与在分支中直接读取下一个字符。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">2021 课件 · 第 14 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=433" title="从 07:13 打开原片（新标签页，原站可能有声音）" aria-label="从 07:13 打开原片（新标签页，原站可能有声音）"><time>07:13</time></a></div></header>
<div>
<h4 id="p14-title">布尔标记能否也省掉？</h4>
<p>左侧用 inEscape 让下一轮知道要跳过解释；右侧看见反斜杠便立刻多读一次。二者表达同一意图，右侧仍须修正上一页的变量遮蔽。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="2021 课件 · 第 15 页 · 把旧的状态编号指回新的代码位置"><img src="assets/slides/mit-lec10-p15.webp" width="1920" height="1484" alt="2021 课件 · 第 15 页：状态 0、1、2 和 inEscape 两个布尔值被标到 readString 的不同位置。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">2021 课件 · 第 15 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=475" title="从 07:55 打开原片（新标签页，原站可能有声音）" aria-label="从 07:55 打开原片（新标签页，原站可能有声音）"><time>07:55</time></a></div></header>
<div>
<h4 id="p15-title">把旧的状态编号指回新的代码位置</h4>
<p>左侧三枚箭头对应开头检查、循环取字符、消费转义字符。右侧的两枚箭头对应原来的布尔值。变量消失了，区分这些情形的信息还在。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 2021 PDF 第 13–15 页的简化循环在外层声明 `c` 后，内层又写 `c := readChar()`，会遮蔽用于循环条件的变量。第 15 页已对照 PDF 页面确认；按讲解意图应更新外层变量，而非重新声明。这里解释设计意图，不将幻灯片当可直接运行的代码。

## 把解析进度留在栈里，谁来负责退出？

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### 08:00–11:00 借另一个 goroutine 保存控制流

并非所有接口都允许函数主动调用 `readChar`。也可能调用方一次递交一个字符，要求 `ProcessChar(c)` 立刻返回当前状态。这时普通函数每次都要返回，无法用自己的执行位置保存“解析到了哪里”，只能显式存状态。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="2021 课件 · 第 16 页 · 现在换成外面喂字符"><img src="assets/slides/mit-lec10-p16.webp" width="1920" height="1484" alt="2021 课件 · 第 16 页：quoteReader 把整数状态保存在结构体，逐次处理字符。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">2021 课件 · 第 16 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）" aria-label="从 09:00 打开原片（新标签页，原站可能有声音）"><time>09:00</time></a></div></header>
<div>
<h4 id="p16-title">现在换成外面喂字符</h4>
<p>ProcessChar 每接收一个字符就必须返回。下一次调用没有上一次的局部执行位置，所以把 state 存进对象；成功、不合法和还需要输入是三种不同的回答。</p>
</div>
</div>
</div>
</section>

Go 还提供另一种选择：启动一个 goroutine，在它自己的栈上运行已经写好的顺序解析器。外层每次收到字符，就通过一个 channel 送进去；解析器通过另一个 channel 报告“需要更多输入”或结束状态。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="2021 课件 · 第 17 页 · 用两条方向相反的通道接回顺序解析器"><img src="assets/slides/mit-lec10-p17.webp" width="1920" height="1484" alt="2021 课件 · 第 17 页：quoteReader 改成两个通道；Init、readChar 和 ProcessChar 负责交接。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">2021 课件 · 第 17 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=628" title="从 10:28 打开原片（新标签页，原站可能有声音）" aria-label="从 10:28 打开原片（新标签页，原站可能有声音）"><time>10:28</time></a></div></header>
<div>
<h4 id="p17-title">用两条方向相反的通道接回顺序解析器</h4>
<p>char 向内传字符，status 向外答复。Init 先等第一次索取输入，后续每次送入字符再等状态。原页没有把 readString 的布尔返回转成终态发回去，readChar 的 int 与所需的 rune 也要统一。</p>
</div>
</div>
</div>
</section>

这样不用重写一个可能已经调试好的复杂解析器，也能满足逐字符输入的外部接口。**额外的 goroutine 可以持有额外的代码状态。**

Frans 确认大家可以随时打断提问，Russ 表示欢迎。

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### 11:00–13:00 不要忘记解析器何时结束

使用 goroutine 并非没有代价，必须保证它能退出。Russ 回看幻灯片，发现结束状态的发送没有完整画出来，现场说明应当有成功和输入错误的终点。

正常交互中，解析器需要字符时报告 `NeedMoreInput`；调用者继续供给，直到拿到终止状态，解析 goroutine 也应结束。如果调用者自己遇到 EOF 就直接离开，却不通知解析器，它可能永远等下一个字符。

> **回翻核对：** [11:36](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=696) 回到 [第 16 页](#p16) 的返回分支，[12:03](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=723) 又见 [第 17 页](#p17)。[12:38](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=758) 和 [13:01](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=781) 再次对照这两页：前一版有显式的成功或失败返回，改成 goroutine 后谁把终态送回去？

因此，任何这样的改写都必须回答：每个 goroutine 为什么、何时退出？这里的幻灯片是模式示意，不是完整处理 EOF、取消和终止消息的库。

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### 13:00–15:00 泄漏的 goroutine 会留在原地等你检查

这类错误有一个好处：阻塞的执行流通常会留在原处，便于观察。示例启动许多 goroutine，让它们在 `h` 中向无人接收的 channel 发送，再启动一个 HTTP 服务。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="2021 课件 · 第 18 页 · 制造一百个不会返回的发送者"><img src="assets/slides/mit-lec10-p18.webp" width="1920" height="1484" alt="2021 课件 · 第 18 页：循环启动 100 个 goroutine，h 在向无缓冲通道发送时停住。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">2021 课件 · 第 18 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=808" title="从 13:28 打开原片（新标签页，原站可能有声音）" aria-label="从 13:28 打开原片（新标签页，原站可能有声音）"><time>13:28</time></a></div></header>
<div>
<h4 id="p18-title">制造一百个不会返回的发送者</h4>
<p>从 main 顺着 f、g 走到 h。全局通道没有接收者，发送之后那次递归根本到不了。HTTP 服务仍能工作，所以等服务崩溃未必会发现问题。</p>
</div>
</div>
</div>
</section>

在 Unix 终端按 `Ctrl-\` 会发送 SIGQUIT，使程序打印 goroutine 栈并退出；可以看到 `h` 被 `g` 调用、`g` 被 `f` 调用，以及阻塞的 channel 发送位置。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="2021 课件 · 第 19 页 · 从阻塞位置反读调用栈"><img src="assets/slides/mit-lec10-p19.webp" width="1920" height="1484" alt="2021 课件 · 第 19 页：SIGQUIT 后的两段栈以 h 为栈顶，状态都是 chan send。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">2021 课件 · 第 19 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=832" title="从 13:52 打开原片（新标签页，原站可能有声音）" aria-label="从 13:52 打开原片（新标签页，原站可能有声音）"><time>13:52</time></a></div></header>
<div>
<h4 id="p19-title">从阻塞位置反读调用栈</h4>
<p>先看方括号里的 chan send，再从 h 向下找 g、f 和创建位置。两组参数不同，但停在同一条发送语句。这个 Unix 终端操作会结束进程。</p>
</div>
</div>
</div>
</section>

如果 HTTP 服务导入 `net/http/pprof`，也可以访问 `/debug/pprof/goroutine` 查看仍在运行的程序。输出会把相同栈聚合，并按数量呈现；若某个位置泄漏了一百个执行流，它通常很显眼。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="2021 课件 · 第 20 页 · 程序还不能停，怎样找同一类堵塞？"><img src="assets/slides/mit-lec10-p20.webp" width="1920" height="1484" alt="2021 课件 · 第 20 页：HTTP goroutine profile 把 100 个相同栈聚成一组。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">2021 课件 · 第 20 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=865" title="从 14:25 打开原片（新标签页，原站可能有声音）" aria-label="从 14:25 打开原片（新标签页，原站可能有声音）"><time>14:25</time></a></div></header>
<div>
<h4 id="p20-title">程序还不能停，怎样找同一类堵塞？</h4>
<p>第一行是总数 106，下一行开头的 100 是共享同一调用栈的一组。沿下面三行就能定位 h、g、f。不要把服务自身的其他执行流也算成这次泄漏。</p>
</div>
</div>
</div>
</section>

提示是：不要只等程序崩溃，主动查看有哪些 goroutine 长期停在同一个位置。

## 一、发布与订阅：慢读者会挡住谁？

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### 15:00–17:00 模式一：发布／订阅接口

发布／订阅把事件产生者与消费者解耦，中间的服务负责连接双方。现实系统还会按事件种类过滤；本例先假设过滤已经处理，只研究并发。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="2021 课件 · 第 21 页 · 模式一：发布与订阅"><img src="assets/slides/mit-lec10-p21.webp" width="1920" height="1484" alt="2021 课件 · 第 21 页：Pattern 1，Publish/subscribe server。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">2021 课件 · 第 21 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=915" title="从 15:15 打开原片（新标签页，原站可能有声音）" aria-label="从 15:15 打开原片（新标签页，原站可能有声音）"><time>15:15</time></a></div></header>
<div>
<h4 id="p21-title">模式一：发布与订阅</h4>
<p>先只保留一个问题：发布者、订阅者互不直接调用时，事件的顺序和结束由谁保证？</p>
</div>
</div>
</div>
</section>

接口包含 Publish、Subscribe、Cancel。订阅者交出一个接收事件的 channel；之后发布的事件会按共同的次序送给各个订阅者。取消时仍使用同一个 channel，先前已发布但尚未送达的事件处理完之后，服务关闭输出，表示以后不会再有事件。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="2021 课件 · 第 22 页 · 把三条接口注释当作验收条件"><img src="assets/slides/mit-lec10-p22.webp" width="1920" height="1484" alt="2021 课件 · 第 22 页：PubSub 接口含 Publish、Subscribe 和 Cancel 及交付次序约定。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">2021 课件 · 第 22 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=959" title="从 15:59 打开原片（新标签页，原站可能有声音）" aria-label="从 15:59 打开原片（新标签页，原站可能有声音）"><time>15:59</time></a></div></header>
<div>
<h4 id="p22-title">把三条接口注释当作验收条件</h4>
<p>当前订阅者收事件，新订阅只收之后的事件；大家看到同一顺序，并尊重发布者的程序顺序。Cancel 之后，之前已经发布但还没送完的事件仍须送完。</p>
</div>
</div>
</div>
</section>

channel 上信息从发送者流向接收者，关闭也是这个方向的通知。接收者不能通过随意关闭 channel 告诉发送者“我不想收了”，那会把通信方向倒过来。需要双向沟通时，可以使用两个 channel，两个方向甚至可以有不同的消息类型。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="2021 课件 · 第 23 页 · 关闭只沿发送方向表达终点"><img src="assets/slides/mit-lec10-p23.webp" width="1920" height="1484" alt="2021 课件 · 第 23 页：接口下方增加关闭通道以表示不再发送的提示。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">2021 课件 · 第 23 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1003" title="从 16:43 打开原片（新标签页，原站可能有声音）" aria-label="从 16:43 打开原片（新标签页，原站可能有声音）"><time>16:43</time></a></div></header>
<div>
<h4 id="p23-title">关闭只沿发送方向表达终点</h4>
<p>接收方从已关闭且排空的 channel 收到结束信号。它不能反过来关闭一个仍有人发送的 channel 来表达取消；取消需要另一条请求路径。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### 17:00–20:00 最简单的 mutex 版本及慢订阅者

先用一个 map 保存订阅 channel，一把 mutex 保护它。Publish 遍历 map 发事件，Subscribe 增加条目，Cancel 删除条目并关闭 channel。多个调用者可能同时进入，所以这些方法都需要同步。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="2021 课件 · 第 24 页 · 先试最直接的互斥锁"><img src="assets/slides/mit-lec10-p24.webp" width="1920" height="1484" alt="2021 课件 · 第 24 页：Server 包含 mutex 与订阅表，发布、注册和取消都持锁。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">2021 课件 · 第 24 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1055" title="从 17:35 打开原片（新标签页，原站可能有声音）" aria-label="从 17:35 打开原片（新标签页，原站可能有声音）"><time>17:35</time></a></div></header>
<div>
<h4 id="p24-title">先试最直接的互斥锁</h4>
<p>三个方法都先拿同一把锁，订阅集合不会在广播到一半时被修改。这里把“向所有人发送”也放在临界区中，代价要到有人接得慢时才显出来。</p>
</div>
</div>
</div>
</section>

在 Lock 后立即写 `defer Unlock`，可以照顾多个返回分支，函数 panic 时也会执行 defer。若 panic 发生时共享状态已经损坏，问题另当别论；这里只考虑较简单的情况。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="2021 课件 · 第 25 页 · 在刚拿到锁的地方安排解锁"><img src="assets/slides/mit-lec10-p25.webp" width="1920" height="1484" alt="2021 课件 · 第 25 页：原有三段代码旁加上优先用 defer 解锁的提示。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">2021 课件 · 第 25 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1114" title="从 18:34 打开原片（新标签页，原站可能有声音）" aria-label="从 18:34 打开原片（新标签页，原站可能有声音）"><time>18:34</time></a></div></header>
<div>
<h4 id="p25-title">在刚拿到锁的地方安排解锁</h4>
<p>对照三个 Lock 紧随的 defer。以后给方法增加提前返回的条件，这些分支仍会在函数退出时释放锁。释放锁本身不会修复已经破坏的数据。</p>
</div>
</div>
</div>
</section>

例子对重复订阅、取消不存在的订阅使用 panic，这是为了简化。它意味着把这种误用视为编程错误；更通用的 API 可能返回 error。

更重要的问题是慢消费者。Publish 持有锁依次发送，如果一个订阅者迟迟不收，其他订阅者和订阅管理也会被拖住。但若应用已经约定消费者及时接收，这个简单实现可能足够好：不要为了复杂而复杂。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="2021 课件 · 第 26 页 · 手指停在那一行发送上"><img src="assets/slides/mit-lec10-p26.webp" width="1920" height="1484" alt="2021 课件 · 第 26 页：Publish 在持有互斥锁时循环发送，右下提醒考虑慢执行流。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">2021 课件 · 第 26 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1198" title="从 19:58 打开原片（新标签页，原站可能有声音）" aria-label="从 19:58 打开原片（新标签页，原站可能有声音）"><time>19:58</time></a></div></header>
<div>
<h4 id="p26-title">手指停在那一行发送上</h4>
<p>假设循环当前轮到一个不收消息的订阅者。发送走不完，Publish 也就没有返回，defer 尚未执行。此时连新订阅都可能排在这把锁后面。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### 20:00–24:00 慢消费者的三种代价

简单方案的一个特点是 Publish 返回时，事件已经交给各接收方；不代表对方处理完了，只代表完成交接。给订阅 channel 加少量缓冲，可以吸收短暂延迟，但不能解决任意慢的消费者。

一般只有几种选择：减慢事件产生速度，丢弃或合并事件，或者把所有未消费的事件排起来。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="2021 课件 · 第 27 页 · 跟不上时，谁支付差额？"><img src="assets/slides/mit-lec10-p27.webp" width="1920" height="1484" alt="2021 课件 · 第 27 页：慢消费者的三种处置：减速、舍弃、排队，提醒警惕无界队列。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">2021 课件 · 第 27 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1360" title="从 22:40 打开原片（新标签页，原站可能有声音）" aria-label="从 22:40 打开原片（新标签页，原站可能有声音）"><time>22:40</time></a></div></header>
<div>
<h4 id="p27-title">跟不上时，谁支付差额？</h4>
<p>降速让生产者等；丢弃会改变可观察的事件流；排队要占用储存空间。os/signal 与 runtime/pprof 是需要按各自语义理解的例子，不能由此推出普通消息也能随意丢。</p>
</div>
</div>
</div>
</section>

Profiler 是合并／记录丢失的一种例子：如果读取 profile 数据的一方落后，缓冲耗尽后不能无限等待，就累计丢失的采样，并让 profile 显示这些数据没有被记录。`os/signal` 则可能直接省略无法投递的信号通知；调用者需要准备有缓冲的 channel，重复信号还可能合并，这与 Unix 信号本身的某些语义相近。

如果真的不能丢事件，就必须保存积压。但是分布式系统总有慢机器和离线机器，**引入无界队列之前要仔细想清楚**。Go 没有直接提供无限缓冲 channel，并不是忘了做，而是这种选择通常需要额外设计。

## 先交出所有权，再交出积压队列

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### 24:00–28:00 把 mutex 改成状态所有者

为继续演示，先把服务变成一个专门运行 `loop` 的 goroutine，通过 publish、subscribe、cancel 三个 channel 接收工作。订阅 map 现在只是这个 loop 的局部变量，其他执行流不能直接访问它。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="2021 课件 · 第 28 页 · 把订阅表交给一个长期循环"><img src="assets/slides/mit-lec10-p28.webp" width="1920" height="1484" alt="2021 课件 · 第 28 页：Server 从 mutex 加 map 改为三条通道及 subReq。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">2021 课件 · 第 28 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1494" title="从 24:54 打开原片（新标签页，原站可能有声音）" aria-label="从 24:54 打开原片（新标签页，原站可能有声音）"><time>24:54</time></a></div></header>
<div>
<h4 id="p28-title">把订阅表交给一个长期循环</h4>
<p>左边把表和锁交给每个方法；右边只暴露三个收工作用的 channel。订阅和取消请求除了目标通道 c，还捎带答复通道 ok。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="2021 课件 · 第 29 页 · 把三个临界区挪成三个分支"><img src="assets/slides/mit-lec10-p29.webp" width="1920" height="1484" alt="2021 课件 · 第 29 页：三条箭头把原有 Publish、Subscribe、Cancel 映射到 select 的三条分支。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">2021 课件 · 第 29 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1528" title="从 25:28 打开原片（新标签页，原站可能有声音）" aria-label="从 25:28 打开原片（新标签页，原站可能有声音）"><time>25:28</time></a></div></header>
<div>
<h4 id="p29-title">把三个临界区挪成三个分支</h4>
<p>按箭头从左读到右。原先可能并发调用的三个方法变成同一个 loop 每轮选中的一个分支。取消分支把接收变量写作 c、下文却用 r，是课件变量名不一致。</p>
</div>
</div>
</div>
</section>

三个方法变成小封装：Publish 把事件交进去；Subscribe、Cancel 发送包含目标 channel 和回复 channel 的请求，等待 loop 告知结果。原来互斥锁的“现在是谁在修改状态”，变成了单一执行流天然串行的控制流。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="2021 课件 · 第 30 页 · 对外方法还要等什么？"><img src="assets/slides/mit-lec10-p30.webp" width="1920" height="1484" alt="2021 课件 · 第 30 页：左边的持锁方法被右边只收发通道的小方法代替。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">2021 课件 · 第 30 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1557" title="从 25:57 打开原片（新标签页，原站可能有声音）" aria-label="从 25:57 打开原片（新标签页，原站可能有声音）"><time>25:57</time></a></div></header>
<div>
<h4 id="p30-title">对外方法还要等什么？</h4>
<p>发布只负责把事件交给循环；订阅与取消发出请求后，还要读各自的 ok 才知道成功与否。这里的 Publish 返回点已经不同于直接持锁逐个发送的版本。</p>
</div>
</div>
</div>
</section>

这种转换让所有权清楚，但不是每次都更好。原来的数据结构更便于直接观察关键状态。Raft 就是一个很特别的例子：副本可能刚认为自己是 leader，下一刻就发现被替换；日志也可能因纠正而改变。因此显式状态加锁，往往比把状态藏在程序计数器里更适合 Raft。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="2021 课件 · 第 31 页 · 现在只有 loop 读写那张表"><img src="assets/slides/mit-lec10-p31.webp" width="1920" height="1484" alt="2021 课件 · 第 31 页：合在一页的通道、请求包装方法与维护订阅表的循环。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">2021 课件 · 第 31 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1616" title="从 26:56 打开原片（新标签页，原站可能有声音）" aria-label="从 26:56 打开原片（新标签页，原站可能有声音）"><time>26:56</time></a></div></header>
<div>
<h4 id="p31-title">现在只有 loop 读写那张表</h4>
<p>把左边的公开方法当作入口，右边的循环当作状态所有者。它仍然逐个向订阅者发送；表的并发访问解决了，慢消费者问题并未消失。</p>
</div>
</div>
</div>
</section>

接下来给每个订阅者增加一个 helper，由它独自处理积压，主循环只负责维护订阅关系。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="2021 课件 · 第 32 页 · 让每个订阅者各有一段排队逻辑"><img src="assets/slides/mit-lec10-p32.webp" width="1920" height="1484" alt="2021 课件 · 第 32 页：helper 的第一版直接在 select 中发送 q 的首项。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">2021 课件 · 第 32 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1677" title="从 27:57 打开原片（新标签页，原站可能有声音）" aria-label="从 27:57 打开原片（新标签页，原站可能有声音）"><time>27:57</time></a></div></header>
<div>
<h4 id="p32-title">让每个订阅者各有一段排队逻辑</h4>
<p>接到新事件就追加，输出成功才取走队首。先问两个边界：开始时一个事件也没有怎么办？输入以后不会再来时又怎么结束？</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1680" tabindex="-1"></span>

### 28:00–31:00 队列 helper 的两个陷阱

helper 一边接收新事件加入队列，一边向订阅者发送队首。初稿中有两个问题。

第一，空队列时仍在 `select` 的发送表达式中访问 `q[0]`。进入 select 会求值这些表达式，并非选中后才求值，所以可能越界。修正办法是先决定当前是否有可发事件：没数据时让发送 channel 为 nil，有数据时再设置真实 channel 和队首值。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="2021 课件 · 第 33 页 · 进入 select 以前，先判断队列是否非空"><img src="assets/slides/mit-lec10-p33.webp" width="1920" height="1484" alt="2021 课件 · 第 33 页：从直接求值 q[0] 改成预先计算 next 和可用的输出通道。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">2021 课件 · 第 33 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1713" title="从 28:33 打开原片（新标签页，原站可能有声音）" aria-label="从 28:33 打开原片（新标签页，原站可能有声音）"><time>28:33</time></a></div></header>
<div>
<h4 id="p33-title">进入 select 以前，先判断队列是否非空</h4>
<p>右侧只有在队列非空时才读取第一项，同时给 sendOut 赋值。为空时 sendOut 是 nil，这条发送分支永远不会就绪，也没有危险的下标表达式。</p>
</div>
</div>
</div>
</section>

第二，输入关闭后不能立即抛弃队列。接收时检查 `ok`，发现输入关闭就把输入 channel 置 nil，停止从它接收；之后继续发送积压。输入已经结束且队列清空，才关闭输出、返回。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="2021 课件 · 第 34 页 · 圈出右侧的两个条件：需要的是“或”"><img src="assets/slides/mit-lec10-p34.webp" width="1920" height="1484" alt="2021 课件 · 第 34 页：右侧识别关闭并将 in 设为 nil，但循环头写了逻辑与。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">2021 课件 · 第 34 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1765" title="从 29:25 打开原片（新标签页，原站可能有声音）" aria-label="从 29:25 打开原片（新标签页，原站可能有声音）"><time>29:25</time></a></div></header>
<div>
<h4 id="p34-title">圈出右侧的两个条件：需要的是“或”</h4>
<p>只要输入还可能来，或者队列还没有空，就要继续。原页写的是“且”，第一次进入时队列为空就会退出。收到关闭信号后禁用输入、送完积压、最后关闭输出，才符合约定。</p>
</div>
</div>
</div>
</section>

> **编者校注：** [29:40 的原片](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=1780)和 PDF 都印着 `in != nil && len(q) > 0`。字幕中也有连接词含混，判断应以“先排空再关闭”的协议为准。可用[队列动画](#/c/mit-6.824-2021/lec/lec10?v=notes&section=drain-queue)分别测试开始与结束。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="2021 课件 · 第 35 页 · 回到尚未分离队列的服务器"><img src="assets/slides/mit-lec10-p35.webp" width="1920" height="1484" alt="2021 课件 · 第 35 页：旧的服务器循环，订阅表保存布尔值，取消直接关闭输出。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">2021 课件 · 第 35 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1798" title="从 29:58 打开原片（新标签页，原站可能有声音）" aria-label="从 29:58 打开原片（新标签页，原站可能有声音）"><time>29:58</time></a></div></header>
<div>
<h4 id="p35-title">回到尚未分离队列的服务器</h4>
<p>注意表值还是布尔量，Publish 也仍向输出通道直接发送。下一步要改的恰好是这两处，以及由谁关闭最终输出。</p>
</div>
</div>
</div>
</section>

服务的订阅 map 从“输出 channel → 是否订阅”变成“输出 channel → helper 输入”。订阅时创建 helper，取消时关闭 helper 输入，由 helper 负责送完积压再关闭最终输出。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="2021 课件 · 第 36 页 · 改变表中保存的对象，交出关闭责任"><img src="assets/slides/mit-lec10-p36.webp" width="1920" height="1484" alt="2021 课件 · 第 36 页：新旧循环对照，右侧每次订阅建立一个独立的 helper。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">2021 课件 · 第 36 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1836" title="从 30:36 打开原片（新标签页，原站可能有声音）" aria-label="从 30:36 打开原片（新标签页，原站可能有声音）"><time>30:36</time></a></div></header>
<div>
<h4 id="p36-title">改变表中保存的对象，交出关闭责任</h4>
<p>表值换成 helper 的输入 h，广播写给 h，取消关闭 h。输出通道留给 helper 在排空时关闭。示意页中的 h 赋值和取消分支变量名仍需按作用域修正。</p>
</div>
</div>
</div>
</section>

这样，以后若要改成丢弃或合并事件，主要改变 helper；订阅关系管理基本不用动。让独立关注点由独立 goroutine 承担，可以让程序结构更清楚。

## 二、工作调度：该为任务还是机器开执行流？

<span class="lecture-point" id="t1860" tabindex="-1"></span>

### 31:00–33:00 模式二：工作调度器的起点

第二种模式是工作调度器，类似大家在当年 MapReduce 实验中见过的部分。这里把 RPC 隐藏在 `call(server,task)` 中，先假设服务器列表固定。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="2021 课件 · 第 37 页 · 模式二：工作调度器"><img src="assets/slides/mit-lec10-p37.webp" width="1920" height="1484" alt="2021 课件 · 第 37 页：Pattern 2，Work scheduler。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">2021 课件 · 第 37 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1881" title="从 31:21 打开原片（新标签页，原站可能有声音）" aria-label="从 31:21 打开原片（新标签页，原站可能有声音）"><time>31:21</time></a></div></header>
<div>
<h4 id="p37-title">模式二：工作调度器</h4>
<p>换一个流向：刚刚是一件事发给所有订阅者；现在一个任务只要从空闲机器里选一台去做。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="2021 课件 · 第 38 页 · 先数清楚两类对象"><img src="assets/slides/mit-lec10-p38.webp" width="1920" height="1484" alt="2021 课件 · 第 38 页：Schedule 的三个参数分别为服务器、任务数和调用函数。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">2021 课件 · 第 38 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1899" title="从 31:39 打开原片（新标签页，原站可能有声音）" aria-label="从 31:39 打开原片（新标签页，原站可能有声音）"><time>31:39</time></a></div></header>
<div>
<h4 id="p38-title">先数清楚两类对象</h4>
<p>servers 是固定机器列表，numTask 是要完成的任务数。call 才表示哪台机器处理哪一项；目前没有失败返回值。</p>
</div>
</div>
</div>
</section>

需要记录哪些服务器空闲。一个带缓冲 channel 可以当作并发安全的阻塞队列：初始化时把所有服务器放进去；每个任务拿走一台服务器、执行、再放回去。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="2021 课件 · 第 39 页 · 把机器名当成一张可借出的票"><img src="assets/slides/mit-lec10-p39.webp" width="1920" height="1484" alt="2021 课件 · 第 39 页：idle 的容量为服务器数，循环把每个服务器名放入队列。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">2021 课件 · 第 39 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1925" title="从 32:05 打开原片（新标签页，原站可能有声音）" aria-label="从 32:05 打开原片（新标签页，原站可能有声音）"><time>32:05</time></a></div></header>
<div>
<h4 id="p39-title">把机器名当成一张可借出的票</h4>
<p>一台空闲机器对应一张票。缓冲上限取机器数，最初可以把全部票放进去；取不到时说明没有空闲机器，调用者自然等待。</p>
</div>
</div>
</div>
</section>

最初的循环为每个任务启动一个 goroutine。它表达了任务相互独立，但有两个问题：闭包使用循环变量，以及没有管理好等待和数量。先看循环变量的问题。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="2021 课件 · 第 40 页 · 先启动，再等待机器"><img src="assets/slides/mit-lec10-p40.webp" width="1920" height="1484" alt="2021 课件 · 第 40 页：每个任务启动一个 goroutine，进入函数后才从 idle 取服务器。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">2021 课件 · 第 40 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1953" title="从 32:33 打开原片（新标签页，原站可能有声音）" aria-label="从 32:33 打开原片（新标签页，原站可能有声音）"><time>32:33</time></a></div></header>
<div>
<h4 id="p40-title">先启动，再等待机器</h4>
<p>往下数三次动作：领票、执行、还票。循环本身不会等各次执行做完。另一个问题藏在闭包里的 task：它取的是哪一轮的值？</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### 33:00–35:00 循环变量捕获与 race detector

按 2021 Go 的语义，闭包运行时，外层循环可能已经改了 `task`。race detector 能帮助定位这种问题。Google 甚至鼓励部分服务将极少量生产流量送到开启检测的实例，尽早发现竞争，而不是事后排查数据损坏。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="2021 课件 · 第 41 页 · 一份竞争报告，先找哪两次访问？"><img src="assets/slides/mit-lec10-p41.webp" width="1920" height="1484" alt="2021 课件 · 第 41 页：race detector 用三条线连到循环自增、读取变量和创建执行流的位置。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">2021 课件 · 第 41 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=1985" title="从 33:05 打开原片（新标签页，原站可能有声音）" aria-label="从 33:05 打开原片（新标签页，原站可能有声音）"><time>33:05</time></a></div></header>
<div>
<h4 id="p41-title">一份竞争报告，先找哪两次访问？</h4>
<p>右边的读对应函数体使用 task，写对应外层循环递增。第三条线告诉你这个 goroutine 在哪里创建。此处是 2021 年的循环变量语义。</p>
</div>
</div>
</div>
</section>

一种修正是给匿名函数加参数，把 task 的值在启动时传进去。`go` 语句必须带一次函数调用，也让这种求值和复制自然发生。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="2021 课件 · 第 42 页 · 参数传进来了，就一定安全了吗？"><img src="assets/slides/mit-lec10-p42.webp" width="1920" height="1484" alt="2021 课件 · 第 42 页：匿名函数新增 task2 形参，并把 task 传入。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">2021 课件 · 第 42 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2025" title="从 33:45 打开原片（新标签页，原站可能有声音）" aria-label="从 33:45 打开原片（新标签页，原站可能有声音）"><time>33:45</time></a></div></header>
<div>
<h4 id="p42-title">参数传进来了，就一定安全了吗？</h4>
<p>右边启动时已经复制 task，参数却叫 task2。别在函数签名处停下，跟到真正发起 call 的那一行再决定。</p>
</div>
</div>
</div>
</section>

如果参数起名 `task2`，却忘记修改函数体里的 `task`，错误仍然存在。使用同名参数遮蔽外层变量，可以避免不小心又读旧变量。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="2021 课件 · 第 43 页 · OOPS 指向仍然读外层变量的地方"><img src="assets/slides/mit-lec10-p43.webp" width="1920" height="1484" alt="2021 课件 · 第 43 页：右栏标红 call 中的 task，并写出 OOPS。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">2021 课件 · 第 43 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2048" title="从 34:08 打开原片（新标签页，原站可能有声音）" aria-label="从 34:08 打开原片（新标签页，原站可能有声音）"><time>34:08</time></a></div></header>
<div>
<h4 id="p43-title">OOPS 指向仍然读外层变量的地方</h4>
<p>调用使用的还是 task，刚复制的 task2 根本没被使用。这是故意保留下来的错误版本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="2021 课件 · 第 44 页 · 让旧名字在函数体里指向局部副本"><img src="assets/slides/mit-lec10-p44.webp" width="1920" height="1484" alt="2021 课件 · 第 44 页：右侧匿名函数改为同名形参 task。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">2021 课件 · 第 44 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2058" title="从 34:18 打开原片（新标签页，原站可能有声音）" aria-label="从 34:18 打开原片（新标签页，原站可能有声音）"><time>34:18</time></a></div></header>
<div>
<h4 id="p44-title">让旧名字在函数体里指向局部副本</h4>
<p>形参也叫 task。调用点求值时拿外层变量，进入匿名函数后同名参数遮住它，于是原来的 call 语句自然读到副本。</p>
</div>
</div>
</div>
</section>

另一种写法是在循环体开头建立新变量 `task := task`，再让闭包捕获它。第一次看会觉得奇怪，但它表达的是为这一轮建立独立副本。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="2021 课件 · 第 45 页 · 把复制动作提到循环体"><img src="assets/slides/mit-lec10-p45.webp" width="1920" height="1484" alt="2021 课件 · 第 45 页：循环内创建 task2 并交给闭包使用。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">2021 课件 · 第 45 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2085" title="从 34:45 打开原片（新标签页，原站可能有声音）" aria-label="从 34:45 打开原片（新标签页，原站可能有声音）"><time>34:45</time></a></div></header>
<div>
<h4 id="p45-title">把复制动作提到循环体</h4>
<p>右边先建 task2，再让闭包读 task2。每次进入循环体的局部变量不同，延后执行也不依赖外层计数器的当前值。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="2021 课件 · 第 46 页 · 左右两个 task，作用域并不同"><img src="assets/slides/mit-lec10-p46.webp" width="1920" height="1484" alt="2021 课件 · 第 46 页：右侧以 task 短声明复制同名外层变量。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">2021 课件 · 第 46 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2110" title="从 35:10 打开原片（新标签页，原站可能有声音）" aria-label="从 35:10 打开原片（新标签页，原站可能有声音）"><time>35:10</time></a></div></header>
<div>
<h4 id="p46-title">左右两个 task，作用域并不同</h4>
<p>短声明右侧先求值，读到外层当前值；新声明的左侧变量在此后遮住它。这里展示的是旧版本的习惯写法，不要求新版循环机械加这一行。</p>
</div>
</div>
</div>
</section>

> **版本校注：** Go 1.22 对循环头用 `:=` 声明的变量改为逐迭代独立。此处解释历史课堂；对外层已有变量用 `=` 赋值，或捕获其他共享对象，仍需另行分析。

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### 35:00–38:00 限制执行流数量，并等待真正结束

另一个问题是任务太多。如果一百万个任务对应五台服务器，创建一百万个 goroutine，只是让绝大多数阻塞着等待资源。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="2021 课件 · 第 47 页 · 看似没有队列，排队的人在哪里？"><img src="assets/slides/mit-lec10-p47.webp" width="1920" height="1484" alt="2021 课件 · 第 47 页：提示警惕无界排队，代码里先开 goroutine 再读 idle。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">2021 课件 · 第 47 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2131" title="从 35:31 打开原片（新标签页，原站可能有声音）" aria-label="从 35:31 打开原片（新标签页，原站可能有声音）"><time>35:31</time></a></div></header>
<div>
<h4 id="p47-title">看似没有队列，排队的人在哪里？</h4>
<p>抛开变量问题，只看 go 和取 idle 的相对位置。没有机器时，尚未开工的任务各占一个等待中的 goroutine。</p>
</div>
</div>
</div>
</section>

把“取得空闲服务器”放到启动 goroutine 之前，派发循环就会被资源数量限制：有空闲服务器才开工。这形成背压，活跃的任务执行流数量接近服务器数量。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="2021 课件 · 第 48 页 · 先取得资源，再允许新任务启动"><img src="assets/slides/mit-lec10-p48.webp" width="1920" height="1484" alt="2021 课件 · 第 48 页：取服务器的语句从匿名函数内部移动到外部。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">2021 课件 · 第 48 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2164" title="从 36:04 打开原片（新标签页，原站可能有声音）" aria-label="从 36:04 打开原片（新标签页，原站可能有声音）"><time>36:04</time></a></div></header>
<div>
<h4 id="p48-title">先取得资源，再允许新任务启动</h4>
<p>右边把接收 idle 移到 go 语句之前。没票时停住的是派发循环，不需要为每一个还轮不到的任务保留一份执行栈。</p>
</div>
</div>
</div>
</section>

所有任务派发完之后，还要把所有服务器从空闲队列中收回来；当固定数量的服务器全部归还，才能知道任务结束。这样的好处是，仍能用普通 for 循环表达控制流程。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="2021 课件 · 第 49 页 · 最后一项派出，不等于最后一项完成"><img src="assets/slides/mit-lec10-p49.webp" width="1920" height="1484" alt="2021 课件 · 第 49 页：调度末尾增加按服务器总数回收 idle 的循环。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">2021 课件 · 第 49 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2186" title="从 36:26 打开原片（新标签页，原站可能有声音）" aria-label="从 36:26 打开原片（新标签页，原站可能有声音）"><time>36:26</time></a></div></header>
<div>
<h4 id="p49-title">最后一项派出，不等于最后一项完成</h4>
<p>最下面再循环接收与机器数相等的票。在每台机器恰好有一张票、每个任务做完才归还的约束下，收齐所有票说明再没有正在使用的机器。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="2021 课件 · 第 50 页 · 把“每个任务开一次”换个看法"><img src="assets/slides/mit-lec10-p50.webp" width="1920" height="1484" alt="2021 课件 · 第 50 页：回收循环仍在，强调启动任务与使用服务器的代码段。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">2021 课件 · 第 50 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2206" title="从 36:46 打开原片（新标签页，原站可能有声音）" aria-label="从 36:46 打开原片（新标签页，原站可能有声音）"><time>36:46</time></a></div></header>
<div>
<h4 id="p50-title">把“每个任务开一次”换个看法</h4>
<p>与上一页源码大体相同，强调的是中间那次启动。若任务极多、机器很少，为何不让一台机器的执行流连续处理多项工作？</p>
</div>
</div>
</div>
</section>

还可以进一步改成“一台服务器一个 goroutine”，而不是“一个任务一个 goroutine”。channel 里现在放待执行任务，服务器循环取任务。主执行流发完任务后关闭 work，worker 的 range 循环结束，再报告自己已退出；主执行流按服务器数量收齐这些通知。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="2021 课件 · 第 51 页 · 固定机器，数每台机器的收工报告"><img src="assets/slides/mit-lec10-p51.webp" width="1920" height="1484" alt="2021 课件 · 第 51 页：固定服务器方案按机器启动循环，关闭 work 后按服务器数等待 done。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">2021 课件 · 第 51 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2257" title="从 37:37 打开原片（新标签页，原站可能有声音）" aria-label="从 37:37 打开原片（新标签页，原站可能有声音）"><time>37:37</time></a></div></header>
<div>
<h4 id="p51-title">固定机器，数每台机器的收工报告</h4>
<p>work 里改放任务号。每一台服务器循环领活，读到输入已经关闭且排空才发一次 done。末尾统计的是机器数，还不是任务数。</p>
</div>
</div>
</div>
</section>

## 新机器和重试怎样改变关闭时机？

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### 38:00–40:00 服务器动态加入后，完成通知引发死锁

如果服务器可以随时加入，就把服务器来源改成 channel，单独开一个执行流接收新服务器并启动对应 worker。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="2021 课件 · 第 52 页 · 机器不再一次性给全"><img src="assets/slides/mit-lec10-p52.webp" width="1920" height="1484" alt="2021 课件 · 第 52 页：servers 从切片变为通道，另一个 goroutine 负责接收并启动 worker。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">2021 课件 · 第 52 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2310" title="从 38:30 打开原片（新标签页，原站可能有声音）" aria-label="从 38:30 打开原片（新标签页，原站可能有声音）"><time>38:30</time></a></div></header>
<div>
<h4 id="p52-title">机器不再一次性给全</h4>
<p>右边把服务器列表换成输入通道，由独立的接入循环启动新 worker。只要后面还可能有新服务器，就不能拿初始列表长度当收工总数。</p>
</div>
</div>
</div>
</section>

但现在不容易知道总共有多少服务器，所以改成数完成的任务：每个任务完成后发一次 done，最后收齐任务总数即可。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="2021 课件 · 第 53 页 · 把 done 从循环外移到循环里"><img src="assets/slides/mit-lec10-p53.webp" width="1920" height="1484" alt="2021 课件 · 第 53 页：改为每个任务发送完成消息，等待数量也由服务器数改成任务数。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">2021 课件 · 第 53 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2343" title="从 39:03 打开原片（新标签页，原站可能有声音）" aria-label="从 39:03 打开原片（新标签页，原站可能有声音）"><time>39:03</time></a></div></header>
<div>
<h4 id="p53-title">把 done 从循环外移到循环里</h4>
<p>每次 call 后报告一次，末尾等 numTask 次。计数对象终于固定了，但 worker 在收到下一份工作前还得先把完成通知交出去。通道 range 只能接一个迭代值，页中保留了旧切片写法的痕迹。</p>
</div>
</div>
</div>
</section>

这个看似小的改动引入了死锁。主执行流忙着发送下一个任务，要等全部派完才接收 done；worker 做完一个任务，先发送 done，只有它被接收后才能继续取任务。于是主执行流等 worker 接任务，worker 等主执行流接结果。

运行时打印的栈会显示双方都在 channel 发送处阻塞。关键不是“哪个 channel 错了”，而是两个方向的通信被安排成了互相依赖。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="2021 课件 · 第 54 页 · 两条栈为什么都写着发送？"><img src="assets/slides/mit-lec10-p54.webp" width="1920" height="1484" alt="2021 课件 · 第 54 页：两条 chan send 的栈分别指向派工和回报完成的语句。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">2021 课件 · 第 54 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2386" title="从 39:46 打开原片（新标签页，原站可能有声音）" aria-label="从 39:46 打开原片（新标签页，原站可能有声音）"><time>39:46</time></a></div></header>
<div>
<h4 id="p54-title">两条栈为什么都写着发送？</h4>
<p>一端停在 work 的发送，另一端停在 done 的发送。线交叉表示彼此等对方先切到接收。只需一台机器、两个任务就能出现这个局部等待环。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### 40:00–43:00 解除循环等待，再处理重试和关闭

可以用 select 同时发送工作和接收完成，也可以把发送循环放进独立 goroutine，让主执行流专门计数。两种逻辑本来就不要求先后执行，分离后便能相互推进。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="2021 课件 · 第 55 页 · 做法一：派发期间也可以收回报"><img src="assets/slides/mit-lec10-p55.webp" width="1920" height="1484" alt="2021 课件 · 第 55 页：WorkLoop 同时尝试发任务和收 done，完成计数 i 跨循环保存。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">2021 课件 · 第 55 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2416" title="从 40:16 打开原片（新标签页，原站可能有声音）" aria-label="从 40:16 打开原片（新标签页，原站可能有声音）"><time>40:16</time></a></div></header>
<div>
<h4 id="p55-title">做法一：派发期间也可以收回报</h4>
<p>select 选中 work 发送后才进入下一项；若先收到 done，只增加完成数，不能把当前尚未派出的任务跳过。派完再把剩余报告收齐。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="2021 课件 · 第 56 页 · 做法二：派发和回收各自推进"><img src="assets/slides/mit-lec10-p56.webp" width="1920" height="1484" alt="2021 课件 · 第 56 页：右边把派发与 close 放入新的执行流，主流程统计完成。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">2021 课件 · 第 56 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2431" title="从 40:31 打开原片（新标签页，原站可能有声音）" aria-label="从 40:31 打开原片（新标签页，原站可能有声音）"><time>40:31</time></a></div></header>
<div>
<h4 id="p56-title">做法二：派发和回收各自推进</h4>
<p>独立的派发者即便因没有 worker 取任务而暂停，主流程仍能收 done。这个接收恰好使刚做完的 worker 有机会继续领活。</p>
</div>
</div>
</div>
</section>

若任务数固定且可接受内存成本，最简单的方案还可以是让 work 的缓冲足够容纳全部任务。每个任务只占一个很小的队列项，通常比一个等待中的 goroutine 栈便宜得多；但这仍是需要评估的容量选择。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="2021 课件 · 第 57 页 · 做法三：让派发端可以一次放下全部任务"><img src="assets/slides/mit-lec10-p57.webp" width="1920" height="1484" alt="2021 课件 · 第 57 页：work 从无缓冲改为可放下 numTask 个整数的缓冲通道。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">2021 课件 · 第 57 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2456" title="从 40:56 打开原片（新标签页，原站可能有声音）" aria-label="从 40:56 打开原片（新标签页，原站可能有声音）"><time>40:56</time></a></div></header>
<div>
<h4 id="p57-title">做法三：让派发端可以一次放下全部任务</h4>
<p>容量取 numTask，来自这一次任务总数已知的前提。它把排队成本转为一批任务号占用的空间，不能移植成所有业务都适用的固定容量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="2021 课件 · 第 58 页 · 现在能先关 work，因为还没有人重试"><img src="assets/slides/mit-lec10-p58.webp" width="1920" height="1484" alt="2021 课件 · 第 58 页：一列代码汇总有缓冲队列的版本，关闭 work 在收 done 之前。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">2021 课件 · 第 58 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2481" title="从 41:21 打开原片（新标签页，原站可能有声音）" aria-label="从 41:21 打开原片（新标签页，原站可能有声音）"><time>41:21</time></a></div></header>
<div>
<h4 id="p58-title">现在能先关 work，因为还没有人重试</h4>
<p>先放完所有任务，关闭输入，然后收齐固定数量的成功通知。这个顺序要求以后没有其他发送者；下一页把这个前提拿掉。</p>
</div>
</div>
</div>
</section>

再考虑失败：令 `call` 返回是否成功。成功则发 done；失败则把任务放回 work，供后续尝试。因为 worker 也成为 work 的发送者，不能在初始派发结束就关闭 work；必须等全部逻辑任务成功，确认不会再有重试发送，才关闭。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="2021 课件 · 第 59 页 · 失败不增加完成数，而是把任务放回去"><img src="assets/slides/mit-lec10-p59.webp" width="1920" height="1484" alt="2021 课件 · 第 59 页：成功走 done，失败走 work；调用签名增加布尔返回值。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">2021 课件 · 第 59 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2505" title="从 41:45 打开原片（新标签页，原站可能有声音）" aria-label="从 41:45 打开原片（新标签页，原站可能有声音）"><time>41:45</time></a></div></header>
<div>
<h4 id="p59-title">失败不增加完成数，而是把任务放回去</h4>
<p>右边的 call 多了一个布尔结果。若失败，刚从队列取走的一项重新成为待办；若成功才发 done。一个任务在同一时刻不能因此变成两份待办。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="2021 课件 · 第 60 页 · 重试使 worker 也成为发送者"><img src="assets/slides/mit-lec10-p60.webp" width="1920" height="1484" alt="2021 课件 · 第 60 页：关闭 work 从初次派发后移到收齐 done 之后。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">2021 课件 · 第 60 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2548" title="从 42:28 打开原片（新标签页，原站可能有声音）" aria-label="从 42:28 打开原片（新标签页，原站可能有声音）"><time>42:28</time></a></div></header>
<div>
<h4 id="p60-title">重试使 worker 也成为发送者</h4>
<p>看红色的 close 从哪里移到了哪里。现在要先等够成功通知，才能断言没有失败任务再入队。这是假定每项始终只保留一份、不会额外并行投机的模型。</p>
</div>
</div>
</div>
</section>

为什么不直接杀掉所有 worker？执行流可能持有锁，或正处于另一段通信中，突然终止会破坏别人的假设。应通过明确的结束协议让它自行清理并返回。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="2021 课件 · 第 61 页 · 收齐成功仍有一个循环没退出"><img src="assets/slides/mit-lec10-p61.webp" width="1920" height="1484" alt="2021 课件 · 第 61 页：整合重试和延后关闭的调度器，建立 worker 的 goroutine 还在等待。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">2021 课件 · 第 61 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2579" title="从 42:59 打开原片（新标签页，原站可能有声音）" aria-label="从 42:59 打开原片（新标签页，原站可能有声音）"><time>42:59</time></a></div></header>
<div>
<h4 id="p61-title">收齐成功仍有一个循环没退出</h4>
<p>依次看 work、done 和 servers。处理任务的 worker 能由 work 关闭而停止，接入新机器的循环却可能仍在等下一台机器。</p>
</div>
</div>
</div>
</section>

最后还要停止那个等待新服务器的执行流：增加退出通知，让它在“收到新服务器”和“调度已经结束”之间选择。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p62-original" title="2021 课件 · 第 62 页 · 给接入循环也留一个出口"><img src="assets/slides/mit-lec10-p62.webp" width="1920" height="1484" alt="2021 课件 · 第 62 页：新增 exit 通道，监听服务器的循环可以选择结束。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">2021 课件 · 第 62 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2593" title="从 43:13 打开原片（新标签页，原站可能有声音）" aria-label="从 43:13 打开原片（新标签页，原站可能有声音）"><time>43:13</time></a></div></header>
<div>
<h4 id="p62-title">给接入循环也留一个出口</h4>
<p>exit 与接收新服务器放到同一个 select。任务都成功时，调度者关闭工作通道，再通知接入循环返回。示意以服务器来源持续开放为前提。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 这是解释并发结构的调度模型，不涵盖真实 MapReduce 的输出提交、重复尝试和服务器故障协议。它不是本路线 2026 Lab 1 的完整答案。

## 三、副本客户端：谁来收迟到的回复？

<span class="lecture-point" id="t2580" tabindex="-1"></span>

### 43:00–45:00 模式三：访问复制服务的客户端

现在假设同一服务有多个副本，客户端可以向任意一个合适副本发请求。初始化时给客户端服务器列表和访问单台服务器的 `callOne`；对外的 Call 不要求应用决定具体用哪台服务器。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p63-original" title="2021 课件 · 第 63 页 · 模式三：让客户端面对多个副本"><img src="assets/slides/mit-lec10-p63.webp" width="1920" height="1484" alt="2021 课件 · 第 63 页：Pattern 3，Replicated service client。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">2021 课件 · 第 63 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2607" title="从 43:27 打开原片（新标签页，原站可能有声音）" aria-label="从 43:27 打开原片（新标签页，原站可能有声音）"><time>43:27</time></a></div></header>
<div>
<h4 id="p63-title">模式三：让客户端面对多个副本</h4>
<p>任务调度器等每个任务都成功，这里的同一次调用却只需要一个可用的回复。正是返回条件的变化，带来了迟到结果怎么处理的问题。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p64-original" title="2021 课件 · 第 64 页 · 隐藏选哪台机器的决定"><img src="assets/slides/mit-lec10-p64.webp" width="1920" height="1484" alt="2021 课件 · 第 64 页：ReplicatedClient 包含初始化和可并发的 Call。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">2021 课件 · 第 64 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2633" title="从 43:53 打开原片（新标签页，原站可能有声音）" aria-label="从 43:53 打开原片（新标签页，原站可能有声音）"><time>43:53</time></a></div></header>
<div>
<h4 id="p64-title">隐藏选哪台机器的决定</h4>
<p>Init 交给客户端服务器名单和单点调用函数；应用只调用 Call，多条 goroutine 可以同时调用它。示例没有替真实系统解决写入去重或验证副本新鲜度。</p>
</div>
</div>
</div>
</section>

希望先尝试上次成功的服务器，若太慢再换一台。跨调用需要保存的共享状态很少，主要是“偏好的服务器编号”，因此用一把 mutex 保护它最直接。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p65-original" title="2021 课件 · 第 65 页 · 共享的只有偏好，不要把网络也锁住"><img src="assets/slides/mit-lec10-p65.webp" width="1920" height="1484" alt="2021 课件 · 第 65 页：客户端结构中 mutex 紧邻 prefer。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">2021 课件 · 第 65 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2667" title="从 44:27 打开原片（新标签页，原站可能有声音）" aria-label="从 44:27 打开原片（新标签页，原站可能有声音）"><time>44:27</time></a></div></header>
<div>
<h4 id="p65-title">共享的只有偏好，不要把网络也锁住</h4>
<p>列表和调用函数初始化后不再改动。多次 Call 需要共同更新的是 prefer；用一把锁取出或写回编号，就能把慢网络留在锁外。</p>
</div>
</div>
</div>
</section>

尽管今天大量讨论 channel，**如果 mutex 是最清楚的写法，就用 mutex**。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p66-original" title="2021 课件 · 第 66 页 · 第一次尝试：把调用移到后台"><img src="assets/slides/mit-lec10-p66.webp" width="1920" height="1484" alt="2021 课件 · 第 66 页：后台 goroutine 把 callOne 的结果发到单个缓冲槽。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">2021 课件 · 第 66 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2696" title="从 44:56 打开原片（新标签页，原站可能有声音）" aria-label="从 44:56 打开原片（新标签页，原站可能有声音）"><time>44:56</time></a></div></header>
<div>
<h4 id="p66-title">第一次尝试：把调用移到后台</h4>
<p>result 带回回复和服务器编号。只有一次尝试时，容量为 1 的通道能容纳这一次发送。当前函数于是可以在远端调用进行中照看别的事件。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### 45:00–47:00 超时后尝试另一台，接受最先到达的结果

示例的 `callOne` 总会在返回时给一个 Reply，没有额外的失败值，因此这里把“太久没回来”作为开始另一次尝试的信号。需要在后台 goroutine 中执行它，当前 Call 则等待结果或 timer。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p67-original" title="2021 课件 · 第 67 页 · 等结果和等时间可以写在一个地方"><img src="assets/slides/mit-lec10-p67.webp" width="1920" height="1484" alt="2021 课件 · 第 67 页：一秒计时器、defer Stop 与两个 select 分支。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">2021 课件 · 第 67 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2740" title="从 45:40 打开原片（新标签页，原站可能有声音）" aria-label="从 45:40 打开原片（新标签页，原站可能有声音）"><time>45:40</time></a></div></header>
<div>
<h4 id="p67-title">等结果和等时间可以写在一个地方</h4>
<p>第一个能继续的分支决定当前动作。计时器到期只说明该考虑下一次尝试，并没有让后台的 callOne 停下来。Stop 在这里是 2021 年的资源管理提示。</p>
</div>
</div>
</div>
</section>

若拿到结果就返回；若 timer 到期，就重设定时器，向下一台发起尝试。所有尝试共用一个结果 channel，因此即使已经尝试第三台，第一台终于回来，也可以接收第一台的结果。

全部服务器都尝试过后，就等待某个结果，不再有新的服务器可切换。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p68-original" title="2021 课件 · 第 68 页 · 每个副本至多试一次，所有尝试共用一个收件箱"><img src="assets/slides/mit-lec10-p68.webp" width="1920" height="1484" alt="2021 课件 · 第 68 页：循环依次启动副本调用并重置计时器，循环外再接收结果。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">2021 课件 · 第 68 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2806" title="从 46:46 打开原片（新标签页，原站可能有声音）" aria-label="从 46:46 打开原片（新标签页，原站可能有声音）"><time>46:46</time></a></div></header>
<div>
<h4 id="p68-title">每个副本至多试一次，所有尝试共用一个收件箱</h4>
<p>每次超时只推进到下一台。最早发出的调用也可能最后才回，仍能把结果放进同一个 done。缓冲按服务器总数预留，所有服务器试完后改成直接等一个回复。</p>
</div>
</div>
</div>
</section>

结果 channel 的缓冲要容纳这些尝试的结果。调用者只拿第一个就走了，剩余尝试仍可能完成；给它们足够位置发送，才能避免卡在无人接收的结果发送上。

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### 47:00–49:00 问答：为什么还要 Stop timer

**问：程序不再引用 timer 时，为什么垃圾回收不能自动收走它？**

Russ 解释当时的实现：活跃 timer 仍被 runtime 的队列引用，垃圾回收无法区分这个内部引用与程序的引用，所以要 Stop，将不需要的 timer 从活跃队列移除。曾经考虑对 timer channel 作特殊处理，但当时尚未采用。

> **回翻核对：** [47:25](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=2845) 曾短暂显示第 69 页。随后退回 [第 68 页](#p68) 和 [第 67 页](#p67)，[48:04](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=2884) 仍可见 Stop 的提示。[48:42](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=2922) 又回到多次尝试，再向下看偏好编号。

最后加入偏好编号：每次从上次成功的服务器开始绕一圈尝试，得到结果后，在锁保护下更新偏好，再返回。为了让几条成功路径共享收尾代码，示例使用 goto；若它让控制流更清楚，没有必要教条地禁止。

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p69-original" title="2021 课件 · 第 69 页 · 绕一圈，再记住哪个副本回答了"><img src="assets/slides/mit-lec10-p69.webp" width="1920" height="1484" alt="2021 课件 · 第 69 页：从 prefer 开始循环，用公共的 Done 更新成功服务器。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">2021 课件 · 第 69 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2942" title="从 49:02 打开原片（新标签页，原站可能有声音）" aria-label="从 49:02 打开原片（新标签页，原站可能有声音）"><time>49:02</time></a></div></header>
<div>
<h4 id="p69-title">绕一圈，再记住哪个副本回答了</h4>
<p>先复制 prefer，逐项用偏移量取模选择服务器。无论结果来自等待中的哪条路径，都跳到 Done，在锁内记录真正回答的编号。它只是下次起点，不代表一项领导权证明。</p>
</div>
</div>
</div>
</section>

> **版本校注：** Go 1.23 的 timer channel 实现改变了未引用 timer 的回收行为，且默认是否启用取决于主模块的 `go` 版本等配置。这里保留 2021 问答，当前实验模块的边界见 [L10 笔记 §7](#/c/mit-6.824-2021/lec/lec10?v=notes)。缓冲只能帮助已经返回的 RPC 发送结果，不能终止永不返回的底层调用。

## 四、协议复用：一条连接上怎样认领回复？

<span class="lecture-point" id="t2940" tabindex="-1"></span>

### 49:00–52:00 模式四：协议复用器

协议复用器是 RPC 系统的一个核心部件。底层服务能发消息、收消息，并能从消息中读出 tag；请求与它的回复使用相同 tag。复用器要让多个 goroutine 同时调用 Call，却各自收到正确回复。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p70-original" title="2021 课件 · 第 70 页 · 模式四：让多条请求共用一条通信路径"><img src="assets/slides/mit-lec10-p70.webp" width="1920" height="1484" alt="2021 课件 · 第 70 页：Pattern 4，Protocol multiplexer。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">2021 课件 · 第 70 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2967" title="从 49:27 打开原片（新标签页，原站可能有声音）" aria-label="从 49:27 打开原片（新标签页，原站可能有声音）"><time>49:27</time></a></div></header>
<div>
<h4 id="p70-title">模式四：让多条请求共用一条通信路径</h4>
<p>不再是一个请求等多个副本，而是多个调用者共用一个下层服务。即使答复顺序不同，每个调用者也必须得到自己的那份。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p71-original" title="2021 课件 · 第 71 页 · 上层可并发，下层同方向不可重入"><img src="assets/slides/mit-lec10-p71.webp" width="1920" height="1484" alt="2021 课件 · 第 71 页：上面是 ProtocolMux，下面是带 ReadTag、Send 和 Recv 的 Service 约定。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">2021 课件 · 第 71 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=2998" title="从 49:58 打开原片（新标签页，原站可能有声音）" aria-label="从 49:58 打开原片（新标签页，原站可能有声音）"><time>49:58</time></a></div></header>
<div>
<h4 id="p71-title">上层可并发，下层同方向不可重入</h4>
<p>多条 Call 可以重叠，ReadTag 也允许并发。但底层不能出现两个同时进行的 Send，或两个同时进行的 Recv。并没有禁止一个 Send 和一个 Recv 并行。</p>
</div>
</div>
</div>
</section>

先设一个发送循环，只由它调用底层 Send，避免要求底层自己处理并发发送；再设一个接收循环，只由它调用 Recv。发送和接收可以独立推进，但各自内部串行。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p72-original" title="2021 课件 · 第 72 页 · 把通信分方向，把答复按编号登记"><img src="assets/slides/mit-lec10-p72.webp" width="1920" height="1484" alt="2021 课件 · 第 72 页：Mux 的字段、待完成映射与两个循环的启动。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">2021 课件 · 第 72 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3034" title="从 50:34 打开原片（新标签页，原站可能有声音）" aria-label="从 50:34 打开原片（新标签页，原站可能有声音）"><time>50:34</time></a></div></header>
<div>
<h4 id="p72-title">把通信分方向，把答复按编号登记</h4>
<p>send 送向写循环，pending 用 tag 查找答复应去的通道。此页是结构草图：未显示 send 的初始化，声明和 make 中的通道方向也不一致。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p73-original" title="2021 课件 · 第 73 页 · 谁可以调用底层的 Send？"><img src="assets/slides/mit-lec10-p73.webp" width="1920" height="1484" alt="2021 课件 · 第 73 页：单独的 sendLoop 在一个循环中依次转发消息。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">2021 课件 · 第 73 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3058" title="从 50:58 打开原片（新标签页，原站可能有声音）" aria-label="从 50:58 打开原片（新标签页，原站可能有声音）"><time>50:58</time></a></div></header>
<div>
<h4 id="p73-title">谁可以调用底层的 Send？</h4>
<p>所有调用先排到同一个 send，唯一的 sendLoop 从中逐条取出。底层一次只面对一次发送，应用却可以同时有许多已经发出但未返回的请求。</p>
</div>
</div>
</div>
</section>

另外用 pending map 记录“tag 对应哪个等待 channel”，并用 mutex 保护。接收循环得到回复，读取 tag，在锁内取出对应 channel 并删除条目，再把回复交给等待者。

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p74-original" title="2021 课件 · 第 74 页 · 收到回复后，先认领，再转交"><img src="assets/slides/mit-lec10-p74.webp" width="1920" height="1484" alt="2021 课件 · 第 74 页：recvLoop 在同一临界区取出并删除 pending 条目，再向对应通道发送。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">2021 课件 · 第 74 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3082" title="从 51:22 打开原片（新标签页，原站可能有声音）" aria-label="从 51:22 打开原片（新标签页，原站可能有声音）"><time>51:22</time></a></div></header>
<div>
<h4 id="p74-title">收到回复后，先认领，再转交</h4>
<p>拿到 tag 后，锁内先找到通道再删除映射，解锁后才发送回复。找到和删除必须是一件事。这里写 Tag，接口中写 ReadTag，阅读时留意拼写差异。</p>
</div>
</div>
</div>
</section>

Call 的路径是：读出请求 tag，建立自己的完成 channel，在 map 中登记，检查没有冲突，然后交给发送循环，最后等待回复。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p75-original" title="2021 课件 · 第 75 页 · 为什么先登记再发包？"><img src="assets/slides/mit-lec10-p75.webp" width="1920" height="1484" alt="2021 课件 · 第 75 页：右栏出现 Call，按 tag 注册后发送并等待，左侧是两个循环。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">2021 课件 · 第 75 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3110" title="从 51:50 打开原片（新标签页，原站可能有声音）" aria-label="从 51:50 打开原片（新标签页，原站可能有声音）"><time>51:50</time></a></div></header>
<div>
<h4 id="p75-title">为什么先登记再发包？</h4>
<p>如果发包在前，一份极快的答复可能先于登记到达。右侧先检查冲突、安装映射，再把请求交给发送循环，自己只等专属通道。锁与通道分别处理不同问题。</p>
</div>
</div>
</div>
</section>

这种写法同时使用了 goroutine、channel 和 mutex，各自承担最清楚的职责。Russ 回忆自己以前用 C 写过许多这类代码，Go 的结构容易表达得多。

> **编者校注：** PDF 的复用器片段还有 `ReadTag`／`Tag` 名称、map channel 类型及 send channel 初始化等不完整之处。本页描述协议结构，不提供从幻灯片拼出的可编译实现，也不宣称已验证该示例。

## 课堂问答：语言设计与实现的取舍

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### 52:00–56:00 预先收集的问答：Go 的开发与设计目标

四种模式讲完，Russ 展示提示清单，开始回答同学事先提交的问题。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p76-original" title="2021 课件 · 第 76 页 · 把四个模式缩成几条检查问题"><img src="assets/slides/mit-lec10-p76.webp" width="1920" height="1484" alt="2021 课件 · 第 76 页：Hints，讲授结束前的提示清单标题。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">2021 课件 · 第 76 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3134" title="从 52:14 打开原片（新标签页，原站可能有声音）" aria-label="从 52:14 打开原片（新标签页，原站可能有声音）"><time>52:14</time></a></div></header>
<div>
<h4 id="p76-title">把四个模式缩成几条检查问题</h4>
<p>回想最费力的三处：解析器为什么退出、完成消息由谁接、回复的责任由谁认领。逐项说出答案，比记住应该多用哪一种原语更有用。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p77-original" title="2021 课件 · 第 77 页 · 一页清单的读法：状态、等待、退出"><img src="assets/slides/mit-lec10-p77.webp" width="1920" height="1484" alt="2021 课件 · 第 77 页：提示包括竞争检测、关闭通道、调试栈、队列上界以及按清晰程度选择原语。" /></figure>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">2021 课件 · 第 77 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=3150" title="从 52:30 打开原片（新标签页，原站可能有声音）" aria-label="从 52:30 打开原片（新标签页，原站可能有声音）"><time>52:30</time></a><span>投屏未见页底网址</span></div></header>
<div>
<h4 id="p77-title">一页清单的读法：状态、等待、退出</h4>
<p>先找状态由谁拥有，再逐条问通信为何能够继续、每个执行流怎样结束。最后才选 buffer、mutex 或 goroutine。PDF 右下补有一行短网址；课堂采样中没有它，下面页码链接使用 2021 课表实际指定的文件。</p>
</div>
</div>
</div>
</section>

**Go 做了多久，团队多大？** 讨论始于 2007 年 9 月，Russ 在 2008 年博士毕业后全职加入；2009 年开放源码；课堂先说到原定的 Go 1 时间，再纠正为 2012 年 3 月。最初约五人，后来 Google 内部直接从事 Go 的团队约五十人，还有大量外部贡献者，不能忽略他们的作用。

**最重要的设计目标是什么？** 最初是解决 Google 自己的分布式软件问题；后来云软件普及，更多人也遇到类似需求。另一个目标是让很多程序员能够合作维护代码。即使团队很小，也可能依赖许多开源作者的代码，因此这个问题普遍存在。

核心设计组通常要讨论到形成共识才加入新东西，所以有时很慢；但组合起来的特性因而相对稳定。泛型也是如此：相比早期提案，当时终于觉得新方案像 Go 的自然一部分。

<span class="lecture-point" id="t3360" tabindex="-1"></span>

### 56:00–59:00 defer、导出名与当时的泛型计划

有同学喜欢 defer，Russ 也喜欢，并提到其他语言对这一想法的吸收。

**为什么用首字母大小写决定导出？** 起初为了推进开发，暂时让一切公开；后来必须增加隐藏机制。C++ 的 public/private 区域需要向前找最近的标记，Java 则要在各声明处重复写关键字。团队也讨论了 Python 下划线等约定。

大小写方案刚提出时，Russ 觉得不美观，却找不到足够理由反对。后来发现它非常有用：不仅在声明处，在每次使用名字时都能直接看出它是不是对包外开放的能力。

关于泛型，当时仍是提案和实现中的功能，计划进入未来的 Go 1.18。Russ 期待能自然表达通用的 min/max，而不必为每种类型起不同名称。

> **历史边界：** 本段保留 2021 年的计划，不把预测的发布日期和库 API 当作现在的事实。

<span class="lecture-point" id="t3540" tabindex="-1"></span>

### 59:00–62:00 不完美的用途、简单性与暂缓泛型

**Go 会不会被用于不最合适的领域？** 会，所有语言都有这种情况。一个已有系统主要用 Go 写，即使某部分用其他语言更自然，跨语言集成的成本也可能更高。

Russ 举整数数列百科搜索后台的例子：查询未知数列时需要复杂数学与大数计算，但由于整体服务的结构，直接用 Go 做也有现实理由。

**简单是否意味着故意不给开发者需要的功能？** 不是。集合与 map 很接近，可以用布尔或空值 map 表达；泛型则是担心过早设计错误。Go 开始时，团队刚看过其他语言引入泛型的复杂经历，知道没有泛型也能先写许多有用程序，便留出时间积累经验、向专家学习。

Russ 认为更早拥有泛型当然方便，但当时未必能设计出后来令人满意的形式。

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### 62:00–65:00 goroutine 与 Plan 9，调度实现在哪里

**goroutine 与 Plan 9 线程库的关系是什么？协作调度是否造成问题？**

早年的经验确实有影响。Alef 有 channel、select 和类似 task 的设施，但没有垃圾回收；一些 task 被绑定到同一线程，只在通信点切换。程序员可能凭记忆认为几个 task 不会同时运行，因此无锁共享数据。

小程序里这种推理还勉强可行，半年后或换人维护就很容易忘记分组。Go 从一开始就要求把 goroutine 当成独立、可能被抢占的执行流；需要共享就明确用锁或通信同步，而不是靠记住调度时机。

早期实现的抢占点有限，后来扩大到函数入口；紧循环仍可能延迟垃圾回收。再后来使用信号机制改善抢占。但语言层面的编程模型并不是“只在你知道的几点才会切换”。

**想读调度器代码从哪里开始？** 可以从 runtime 的 `proc.go` 入手。Russ 将 runtime 比作运行在操作系统之上的小操作系统，并建议学习操作系统课程来理解其中的调度与执行状态。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### 65:00–68:00 负下标与垃圾回收器的难点

**为何没有 Python 式负下标？** 从末尾取值很方便，但一个倒序循环的 off-by-one 可能因此悄悄读到数组另一头，反而隐藏 bug。团队倾向于让这种越界立即显现，而不是增加特殊语法。

**最难实现的部分是什么？** 很多调度和通信组件都有先前经验，垃圾回收更难。Go 允许程序员较直接地控制内存布局，例如结构体内嵌结构体，而不是每个组成部分都间接指向另一个对象；又允许取内部字段的地址，回收器因此要识别指向分配对象中部的指针。

网络服务还要求低停顿，不能为了回收暂停全部请求很久。多核提供了后台并发回收的机会，但真正做对仍需要专门知识和持续工作。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### 68:00–70:00 问答：为何允许紧凑内存布局

**问：为何把结构体嵌套表示成一整块内存？**

答：一方面减少对象分配数量，减轻回收器负担；另一方面提高缓存局部性。处理器按缓存行读取相邻数据，紧凑布局常比追逐分散的指针更有效。

Russ 举 Gerrit 和 SHA-1 值的表示成本为例：像二十字节这样小而固定的值，如果必须额外分配对象或引入间接层，成本会不断累积。让程序员有布局控制是有意选择。

**是否自动并行化循环？** 标准 Go 工具链没有把它作为主要方向。其他后端可能利用已有编译优化，但 Google 常见的需求更偏向服务与请求之间的并发，而不是自动拆分大型向量运算。

> **字幕校订：** 此处 ASR 的 `garrett`、`shot one` 分别按语境整理为 Gerrit、SHA-1；没有把对其他语言表示方式的口头比较扩展为全面性能结论。

## 从一把锁谈到共享数组与包名

<span class="lecture-point" id="t4200" tabindex="-1"></span>

### 70:00–73:00 锁保护不变量，为什么不做可重入锁

**问：如何决定锁的取得与释放位置？为何不支持可重入锁？**

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>查看只有一行字的原页</summary><figure class="diagram" id="p78-original" title="2021 课件 · 第 78 页 · 问答时短暂翻过的末页"><img src="assets/slides/mit-lec10-p78.webp" width="1920" height="1484" alt="2021 课件 · 第 78 页：仅左上方有 BLANK CODE 字样。" /></figure></details>
<div><a href="https://swtch.com/mit-6824-go-2021.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">2021 课件 · 第 78 页</a><a class="recording-time" href="https://www.youtube.com/watch?v=IdCbMO0Ey9I&amp;t=4222" title="从 70:22 打开原片（新标签页，原站可能有声音）" aria-label="从 70:22 打开原片（新标签页，原站可能有声音）"><time>70:22</time></a></div></header>
<div>
<h4 id="p78-title">问答时短暂翻过的末页</h4>
<p>这一页左上角只有 BLANK CODE。下一秒就回到了提示清单，随后倒回到待完成表的代码；这一刻没有新增的程序或第五种模式。</p>
</div>
</div>
</div>
</section>

我们口头说“mutex 保护 map”，实际意思是保护一组关于数据的不变量，以及那些依赖这些不变量、执行过程中又可能暂时破坏它们的操作。

取得锁表示：现在可以依赖这些不变量。释放锁表示：即使刚才暂时破坏过，现在也已经恢复，下一位拿锁者可以继续依赖它们。

> **投屏回到复用器：** [70:23](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=4223) 是提示清单，下一秒翻到 [第 75 页](#p75) 的登记路径，[70:25](https://www.youtube.com/watch?v=IdCbMO0Ey9I&t=4225) 已停在 [第 74 页](#p74) 的接收循环。现在只看取出、删除、解锁这三行。

在复用器里，一个 pending channel 应至多收到一次回复。因此读取条目和删除条目要在同一临界区。若中间解锁再重锁，取消操作就可能插入，双方对谁负责完成请求产生错误判断。

可重入锁让“取得锁后不变量成立”不再那么直观：也许同一调用栈上层已经拿着锁，并且正在临时修改状态。下层再次加锁，并没有真正经过另一个完整临界区的边界。

另一个问题是重构。原来依赖同一调用栈重入的函数，移到新 goroutine 后，会真正等待上层释放锁；上层若又等它完成，就死锁了。Russ 因而建议按不变量理解锁，不依赖可重入行为。

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### 73:00–75:00 现场问答：map、filter 与循环

**问：从 Python 转来，习惯 map、filter、列表推导式，为什么 Go 常建议写循环？**

答：在当时的类型系统中，很难表达这些通用函数的类型；另外，一串 map/filter 可能产生多次遍历和中间分配，而单个循环能将工作合并，减少垃圾。

但这不是说函数式写法永远不好。泛型引入后，可以建立相应的通用库；Russ 预计会出现围绕 slices 的操作。若它们适合问题，就可以用。

> **编者校注：** 对未来库的举例属于课堂设想；没有据此登记当前标准库存在 `slices.Map` 或 `slices.Filter`。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### 75:00–78:00 现场问答：为什么多开一个执行流就有意义

**问：有些例子看起来直接调用函数也可以，为什么非要独立 goroutine？**

答：目标是让本来独立的职责能够独立推进。回到调度器：派发者要发送下一个任务，worker 要先报告前一个任务完成。若主执行流必须派完才收结果，两边就会互等。

把派发循环放到另一执行流后，它可以等 worker 接任务；主执行流则可以接收 done，让 worker 继续。不是“开线程”神奇地解决问题，而是去掉了一个不必要的先后约束。

随后有人问 race detector 怎样工作，Russ 开始介绍它与 LLVM ThreadSanitizer 的关系。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### 78:00–80:00 race detector 检查 happens-before

检测器为被访问的地址维护额外信息，例如最近由哪个执行流读或写；通信、锁等同步事件则建立执行流之间的 happens-before 关系。

如果某次读与写之间没有恰当的同步顺序，就可能报告竞争。即使两个访问在墙钟时间上恰好没有同时发生，也不能用这种偶然错开代替同步关系。

检测需要额外内存和时间，课堂给出的是数量级上的开销感受；在测试或少量流量上使用，仍通常比事后排查内存损坏值得。有人确认名称，Russ 回答是 LLVM 项目中的 ThreadSanitizer。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### 80:00–82:00 slice 为什么是数组的视图

**问：为什么 slice 被设计成底层数组的视图？**

答：为了高效表达常见的内存操作。排序时把数组分成两半递归处理，希望传递的是对原存储一段区间的描述，而不是复制整段数据。

C 中常用“首元素指针加元素数”描述一段数组；可增长数组还要记录已经分配的容量，避免每增加一个元素都重新分配。slice 把这些惯例放进一个较安全、较自然的语言结构中。

它与底层存储分开，使创建子视图方便，但也意味着多个 slice 可能共享数组，不能把 slice 值的复制理解成底层数据复制。

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### 82:00–84:00 模块路径、命名空间与正式下课

**问：为什么从带域名的路径获取模块，而不是全靠中央短名称仓库？**

Russ 说，最初并不想运营一个中心服务，也不希望大家争夺 `db` 这样的短名称。域名提供了分散的命名空间，工具可以去对应的源码服务获取代码。

他还讨论了多仓库生态中名称归属不清所带来的混淆与风险，用以解释为什么觉得域名边界有价值。

> **编者校注：** 这是嘉宾对设计动机和其他生态的口头比较，不将其中关于外部包管理器的概括当作已独立核验的当前行为。

Frans 提醒，下一节有课的同学可以离开，并感谢 Russ。Russ 愿意再留一会儿回答问题。后面是录像实际保留的课后问答。

## 课后交流：维护一门语言意味着什么？

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### 84:00–86:00 课后：什么时候值得创建一门语言

先有人提醒课表上的幻灯片与这次展示不完全相同；Russ 表示会提供新 PDF。

**问：什么时候重新设计语言才是解决问题的最好办法？**

答：几乎从来都不是轻松的最佳选择。当时 Google 有大量程序员共享大型代码库，编译慢；事件驱动回调结构难以维护，多核利用和线程设施也不理想，确实有许多问题值得尝试新办法。

但把 Go 做到今天花了大量工作，而且成功不只来自语言本体，还来自生态、工具、go 命令以及周边设施。只盯语法和类型系统，会低估这些部分。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### 86:00–88:00 成熟项目的兼容性与自举

**问：Go 成熟之后，与早期工作有何不同？**

早期很容易改，今天非常难。最初所有 Go 代码都在一个仓库里，修改语法后，团队甚至可以一起看着编辑器批量更新世界上全部 Go 文件。比如 channel、map 早期暴露过的指针写法，后来就这样调整。

如今用户规模很大，不能随意做破坏兼容的改变；即使增加特性，也要考虑许多用户已有的代码和反馈。

**问：Go 自己用什么实现？** 原来的编译器与 runtime 用 C；后来做了针对原有 C 代码的翻译工作，尽量保留累积的实现知识，转成 Go，另有少量汇编。这样 Go 用户更容易参与项目，而不必先成为熟练的 C 开发者。

<span class="lecture-point" id="t5280" tabindex="-1"></span>

### 88:00–91:00 特性优先级与 min/max

**问：怎样决定加入什么语言特性？**

长时间里语言几乎被冻结，近年才有一些很小的变化，为较大变化积累经验，例如数字中的下划线分隔。泛型显然是下一项重要工作，但仍要弄清怎样设计；新特性应避免与现有特性产生奇怪干扰，并真正帮助目标领域中的大量用户。

**问：为何一直没有通用 min/max？**

因为没有泛型时，很难用统一类型签名表达，需要按类型区分名称。Russ 当时也在考虑它们是否应成为内建功能；有人提醒 math 已有浮点版本，他承认这是继承 C 数学库背景的结果，最后如何安排还要决定。

本段是 2021 年尚未定稿的设计讨论，不是当前工具链的 API 说明。

<span class="lecture-point" id="t5460" tabindex="-1"></span>

### 91:00–93:00 从竞赛编程到系统工作

**问：从算法竞赛转到系统和语言实现，经历了怎样的变化？**

Russ 说自己从一开始就更喜欢系统，竞赛是有趣的旁支，不是主要活动；他参加时的竞赛环境也不同于如今。语言实现仍会遇到基本算法，比如标准排序、差分算法，所以那些知识有用，但日常编程的重心不同。

同学追问竞赛是否只是副业，他确认如此，也感叹现在的竞争和投入方式已经变化很大。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### 93:00–95:27 学术与工业，以及维护二十年的代码

**问：为什么从学术研究走向工业工作？**

Russ 讲到自己在新泽西、靠近 Bell Labs 长大，因而有机会在中学与大学时期接触 Plan 9。他曾计划读完研究生回到研究实验室，但环境发生了变化；后来 Google 有许多有趣的分布式系统工作，提供了另一条道路。他也考虑过其他工业研究机构。

工业界仍有带研究性质的工作，只是机会与环境会改变。与学术的一项差异是：工业工作特别关心系统真正可靠地运行，并支持十年甚至更久；论文完成后往往可以转向下一个问题，而产品需要持续维护。

Russ 最后感叹，Go 中有些代码来自更早的积累，如今仍在修改自己二十年前写下的文件，是一种很特别的体验。录像在这段感想附近结束，未保留进一步答复。

## 引用与校订说明

- Russ Cox，MIT 6.824 Spring 2021，*Lecture 10: Guest Lecture on Go: Russ Cox*；视频 ID `IdCbMO0Ey9I`。入口与逐视频元数据见[公共资料](#/c/mit-6.824-2021)。本页基于全部自动字幕顺序整理，省略口头重复，保留演示改写、现场修正与问答。
- 原始 ASR 为 `sources/lec10-2021.en-orig.json3`；规范化 JSON、VTT、文本位于 `sources/lec10-captions-2021/`。3145 条，00:00.240–95:28.639；末条超过整数时长 1.639 秒，原始时间未修改。口述段落按字幕编排，不能把画面采样当作音轨复听。
- [2021 幻灯片](https://swtch.com/mit-6824-go-2021.pdf)由 Russ Cox 制作，78 个物理页按原比例转为图像，保留页码、代码改写、错例及末页。第 1–2 页同形；第 3 页讲到但共享暂停；第 77 页纸面网址与录像画面有差别。译注和代码校订由编者补充。
- ASR 中 `go teams`／`guardians` 等按语境统一为 goroutine，`read care`／`process care` 按幻灯片整理为 readChar／ProcessChar，`plan line` 为 Plan 9；名字与代码标识以来源交叉核对。未凭文本补造屏幕动作或声称逐句准确听写。
- [Go 1.22 Release Notes](https://go.dev/doc/go1.22)与 [Go 1.23 Timer Channel Changes](https://go.dev/wiki/Go123Timer)只用于明确标注的新版本校注。其他历史观点保留为嘉宾当时发言。
- [MIT 6.824: Distributed Systems · 2021 原片](https://www.youtube.com/watch?v=IdCbMO0Ey9I)元数据标注 CC Attribution，未给具体版本。画面时间取共享内容的整秒样本，不代表精确翻页边界。课件页的权利由原作者保留，不把录像的许可套到课件。
