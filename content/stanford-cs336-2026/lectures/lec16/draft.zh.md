---
title: 后训练（二）· 可验证奖励强化学习
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 16: Post-Training – RLVR
video: Stanford Online · dIFAi87Ws4E · 75:50
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 按 1,687 条 en-US 字幕逐段译述，非逐字稿，未核音。讲义 61 页；按官方预览定位其中 60 页，未见第 10 页的可辨对应画面。
---

# 后训练（二）· 可验证奖励强化学习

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

## 如果能一直给强化学习加算力，为什么还要换题？

### 00:05–01:11　从对话模型到会花时间解题的模型

好，开始吧。这是后训练的第二讲。我们来谈近来发展很快的一件事：给模型一种可以核验的奖励，让它从自己的尝试中学习。英文缩写是 RLVR。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 奖励能不能验，取决于任务"><img src="assets/slides/cs336-16-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：奖励能不能验，取决于任务。副标题里的「可验证」修饰奖励。" /></figure>
<span lang="en">Post-training 2 · RLVR</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=10" title="从 00:10 打开原片（新标签页，原站可能有声音）" aria-label="从 00:10 打开原片（新标签页，原站可能有声音）"><time>00:10</time></a></span></div></header>
<div>
<h4 id="p01-title">奖励能不能验，取决于任务</h4>
<p>副标题里的「可验证」修饰奖励。一个方法可以用来优化许多种分数，先要弄清这一回拿什么判成败。</p>
</div>
</div>
</div>
</section>

> **读图**　大字按讲述顺序整理；小字是读图译注。小节时间是发言位置，页码旁的“预览约”是一帧可辨画面的时间，不是翻页点。点页码查看官网 PDF。00:00.000–00:05.000 无本轨字幕，00:00 的抽样画面是 Stanford Engineering 片头。

讲这件事时间正好。我还没来得及更新幻灯片，OpenAI 刚宣布用一个会思考的模型攻克了一道重要的数学难题。你若问它可能怎么工作，这正是今天要讨论的方向。

> **00:28–00:37**　字幕把问题名称记作 `MyOpenMath problem`，专名不明，不据此认定是哪道题或核定这则消息。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 左边是会对话，右边是愿意多算几步"><img src="assets/slides/cs336-16-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：左边是会对话，右边是愿意多算几步。课件把预训练加上偏好训练粗略比作 GPT-3.5 的阶段。" /></figure>
<span lang="en">The class thus far</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=60" title="从 01:00 打开原片（新标签页，原站可能有声音）" aria-label="从 01:00 打开原片（新标签页，原站可能有声音）"><time>01:00</time></a></span></div></header>
<div>
<h4 id="p02-title">左边是会对话，右边是愿意多算几步</h4>
<p>课件把预训练加上偏好训练粗略比作 GPT-3.5 的阶段。右图横轴是按对数标度画的测试时计算量，纵轴是 o1 的 AIME 答题成绩；这不是在画训练步数。</p>
</div>
</div>
</div>
</section>

看左边。上节课结束时，我们已有指令微调，做过从人类反馈中学习的强化学习，也就是 RLHF。我们走到了 ChatGPT 这类对话系统。还欠的是右边这件事：模型能写出很长的推理链，去解数学题，在有些情况下也能完成很难的编程任务。它们有一个共同点：结果相对容易检查。

### 01:11–03:03　为什么下围棋的算力能一直花下去？

上次结尾其实有点扫兴。花钱请人标注偏好，数据很有用；用它训练奖励模型，再让策略想办法从这个模型手里得高分。一开始是有进展的。可如果我们接下来只往策略训练里加计算，始终问同一个打分器，它自己的误差早晚会被策略学会。正则化做得再仔细，也不能指望永远不碰到过拟合。瓶颈又回到了标注。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 上图的横轴和纵轴不一定一起上升"><img src="assets/slides/cs336-16-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：上图的横轴和纵轴不一定一起上升。盯住上方曲线的拐点：代理给分更高，独立判断未必更好。" /></figure>
<span lang="en">Expanding the scope of RL</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）" aria-label="从 02:00 打开原片（新标签页，原站可能有声音）"><time>02:00</time></a></span></div></header>
<div>
<h4 id="p03-title">上图的横轴和纵轴不一定一起上升</h4>
<p>盯住上方曲线的拐点：代理给分更高，独立判断未必更好。下排用棋局、结构和形式化数学引出另一个问题：什么时候能直接检查想优化的结果？</p>
</div>
</div>
</div>
</section>

真相信强化学习潜力的人，会觉得这可不像 AlphaGo。围棋里要的就是赢。终局是输是赢，规则说得明白；只要这个目标继续改善，就有理由多投计算。粗略地说，它更像在搜索怎么赢，而偏好学习还要先学会什么算好。这个划分不精确，抓住直觉就行。

形式化数学有没有一点这种味道？甚至用自然语言写出的数学题，只要有可靠的核验方式，也比许多开放问题更合适。今天用的算法不会突然变成另一套东西，换了奖励适用的任务，最后能走到的地方却很不同。

### 03:03–03:46　先拆算法，再拿技术报告对照

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 从两层材料读同一件事"><img src="assets/slides/cs336-16-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：从两层材料读同一件事。上排是从 PPO 到 GRPO，再到对 GRPO 归一化的质疑。" /></figure>
<span lang="en">The lecture today</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=200" title="从 03:20 打开原片（新标签页，原站可能有声音）" aria-label="从 03:20 打开原片（新标签页，原站可能有声音）"><time>03:20</time></a></span></div></header>
<div>
<h4 id="p04-title">从两层材料读同一件事</h4>
<p>上排是从 PPO 到 GRPO，再到对 GRPO 归一化的质疑。下排是 DeepSeek-R1、Kimi K1.5 和 Qwen3 三份系统报告；它们没有照抄同一张配方。</p>
</div>
</div>
</div>
</section>

我们还沿用这门课的讲法。前一半把基础工具弄懂：PPO 到底在做什么，GRPO 改了什么，其中一些你们做作业时要用。后一半翻几份重要的开放模型报告，去找刚才讲的部件，看看实际系统怎样拼它们。

## 一页就能写完的 PPO，为何这么难调？

### 03:46–06:04　先保留一件事：可以给模仿更新加负权重

想讲语言模型的强化学习，很难绕开 PPO。上次讲过一回，不过它够绕，值得再来一次。不要求你们修过一整门强化学习课。最该记住的是策略梯度，特别是 REINFORCE 的那个变换。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 三行都在问，采过的动作值不值得再鼓励"><img src="assets/slides/cs336-16-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：三行都在问，采过的动作值不值得再鼓励。第一行把奖励乘到对数概率的梯度上。" /></figure>
<span lang="en">Policy gradient, TRPO and PPO</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=240" title="从 04:00 打开原片（新标签页，原站可能有声音）" aria-label="从 04:00 打开原片（新标签页，原站可能有声音）"><time>04:00</time></a></span></div></header>
<div>
<h4 id="p05-title">三行都在问，采过的动作值不值得再鼓励</h4>
<p>第一行把奖励乘到对数概率的梯度上。第二行在旧策略附近做近似，用 KL 限制变化。最后一行拿当前概率除以旧概率，并把原比率与裁过的比率分两路比较。</p>
</div>
</div>
</div>
</section>

把它想成加了权的监督微调。先让模型自己写一条，再决定这条应该多学一点，还是少出现一点。权重可以为正，也可以为负。后面我们会不断换那个叫作奖励的东西，但这行式子还会一再出现。

> **04:15–04:26**　讲者口头说对奖励做梯度下降。按课件目标应提高期望奖励；若用梯度下降，最小化的是负目标。

麻烦在于，直接按当前策略算一次梯度，下一步又得向新策略要一批样本。能不能让费力采出的轨迹多用几次？TRPO 讲过了，这里不再展开。另一条路是 PPO。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 同一思路也能学动作控制和游戏决策"><img src="assets/slides/cs336-16-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：同一思路也能学动作控制和游戏决策。左边对应 2017 年发布 PPO 时的模拟运动演示，右边是 2019 年的 OpenAI Five。" /></figure>
<span lang="en">PPO in control and games</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=350" title="从 05:50 打开原片（新标签页，原站可能有声音）" aria-label="从 05:50 打开原片（新标签页，原站可能有声音）"><time>05:50</time></a></span></div></header>
<div>
<h4 id="p06-title">同一思路也能学动作控制和游戏决策</h4>
<p>左边对应 2017 年发布 PPO 时的模拟运动演示，右边是 2019 年的 OpenAI Five。静态讲义保留单幅画面，不复现视频里的运动。</p>
</div>
</div>
</div>
</section>

PPO 是强化学习里常用的主力算法。早期 OpenAI 展示过怎么让模拟人学会走动。我记得那是 Gym 一类的环境；再往后还有打游戏的机器人。状态很复杂、动作空间维数又高，原本很难做强化学习的任务，深度模型配 PPO 也能做得很好。哦，看，左边那个人跑起来了。

### 06:04–07:47　伪代码里的“估计优势”到底有多大？

很多人一直想摆脱 PPO。可先看 OpenAI 的教学材料，你很可能会说：这哪里难了？我一次就能把它写出来。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 采样一次，随后有两个要训练的对象"><img src="assets/slides/cs336-16-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：采样一次，随后有两个要训练的对象。先收集轨迹并计算从当前位置往后的回报，再估计优势。" /></figure>
<span lang="en">PPO-Clip in outline</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a></span></div></header>
<div>
<h4 id="p07-title">采样一次，随后有两个要训练的对象</h4>
<p>先收集轨迹并计算从当前位置往后的回报，再估计优势。策略用两路乘积中较小的那个更新；价值函数另有回归目标，学着预测回报。</p>
</div>
</div>
</div>
</section>

让策略跑出几条轨迹，选一种办法估计一下它们比预期好多少，带着这个优势做那步看着有点奇怪的截断和策略更新，再拟合一个价值函数。听着完全可以接受。只看这几行，难怪有人觉得保留 PPO 也没什么。

> **06:34–06:42**　口头简写成了“裁优势”。看第 5 页末行，**clip 里面是概率比**，不是优势。两路都乘上同一个带符号的优势，再取小值。另一个操作“裁参数梯度”稍后才出现。[用四个正负例子试一下。](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=clip-sign)

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 一行公式藏起了哪些选择？"><img src="assets/slides/cs336-16-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：一行公式藏起了哪些选择？。下层是实现细节的长清单，上层是研究 PPO 与 TRPO 代码差异的论文。" /></figure>
<span lang="en">PPO in practice</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=460" title="从 07:40 打开原片（新标签页，原站可能有声音）" aria-label="从 07:40 打开原片（新标签页，原站可能有声音）"><time>07:40</time></a></span></div></header>
<div>
<h4 id="p08-title">一行公式藏起了哪些选择？</h4>
<p>下层是实现细节的长清单，上层是研究 PPO 与 TRPO 代码差异的论文。实现改变结果，有时是估计更嘈杂，有时连要优化的目标都变了。</p>
</div>
</div>
</div>
</section>

然后你看到一篇博客，标题大意是“实现 PPO 的 37 个细节”。看到这种标题就该紧张了。同一个算法换个库、换个写法，结果能差很多。有人甚至发现，看起来是在减一条基线的实现，根本不符合基线的条件，它改掉了优化问题。只看公式讲不下去了，得去翻实际用过的实现。语言模型这边可不怎么赏心悦目。

### 07:47–09:05　一个词一个词地走，终点才拿总分

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 在图里找两遍绿色的价值模型"><img src="assets/slides/cs336-16-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：在图里找两遍绿色的价值模型。左边用它预测每个前缀后面的回报，中间用预测值算优势；右下还要用缓冲区的数据训练它。" /></figure>
<span lang="en">PPO for language models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=470" title="从 07:50 打开原片（新标签页，原站可能有声音）" aria-label="从 07:50 打开原片（新标签页，原站可能有声音）"><time>07:50</time></a></span></div></header>
<div>
<h4 id="p09-title">在图里找两遍绿色的价值模型</h4>
<p>左边用它预测每个前缀后面的回报，中间用预测值算优势；右下还要用缓冲区的数据训练它。终局打分之外，蓝色参考策略参与逐词计算偏离代价。两处绿色框承担的是同一类模型的两种工作。</p>
</div>
</div>
</div>
</section>

中间这么大一块，就叫“算优势”。旧数据要留下来，所以还有经验缓冲区。注意绿色方框为什么出现两次：你得用价值模型算优势，又得拿这些样本去训练价值模型。还有些目标根本不等到最后才出现，比如相对参考模型的 KL 惩罚，每生成一个词元就要算一笔。

这时把整个回答当成一次拉老虎机的动作就不完全合适了。你每写一个词，状态变了，后面的回报也可能变。真有多步决策的麻烦了。去看几种常用实现，还会看到一些很难单从算法猜出来的处理。让我找一个例子。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 这一页用结果表引出具体实现"><img src="assets/slides/cs336-16-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：这一页用结果表引出具体实现。上表把模拟评判和人工评判的胜率分列，下方列举其他使用者。" /></figure>
<span lang="en">AlpacaFarm’s PPO</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>讲义对照 · 预览未见</span></div></header>
<div>
<h4 id="p10-title">这一页用结果表引出具体实现</h4>
<p>上表把模拟评判和人工评判的胜率分列，下方列举其他使用者。这一页是固定讲义的过渡页：预览在 08:40 仍是第 9 页，08:50 已见第 11 页，不能据此断定中间跳了哪一页。</p>
</div>
</div>
</div>
</section>

我有个学生以前做 RLHF 项目，实现过一版 PPO。我们最终有了一套挺可靠的参照实现，可当时花了好长时间才让它正常工作。我就回去翻，到底动过哪些地方？

### 09:05–10:25　从外层循环走到那行奇怪的 KL

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 旧轨迹留在手里，更新发生在循环里面"><img src="assets/slides/cs336-16-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：旧轨迹留在手里，更新发生在循环里面。数据先组织成可分批读取的形式。" /></figure>
<span lang="en">AlpacaFarm · outer loop</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）" aria-label="从 09:00 打开原片（新标签页，原站可能有声音）"><time>09:00</time></a></span></div></header>
<div>
<h4 id="p11-title">旧轨迹留在手里，更新发生在循环里面</h4>
<p>数据先组织成可分批读取的形式。图中损失、反传、梯度累积、梯度范数裁剪和优化器步各有位置；不要把调用一次反传当成必然换了一版策略。</p>
</div>
</div>
</div>
</section>

外层看起来很正常。有一批生成记录，就在这批上走几个 PPO 步，算损失，必要时把梯度裁一下，再更新。往里看，实际算损失的部分也还好。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 先找新旧对数概率的差，再找指数"><img src="assets/slides/cs336-16-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：先找新旧对数概率的差，再找指数。指数把对数差还原成概率比。" /></figure>
<span lang="en">AlpacaFarm · loss</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=570" title="从 09:30 打开原片（新标签页，原站可能有声音）" aria-label="从 09:30 打开原片（新标签页，原站可能有声音）"><time>09:30</time></a></span></div></header>
<div>
<h4 id="p12-title">先找新旧对数概率的差，再找指数</h4>
<p>指数把对数差还原成概率比。图上 cliprange 是 0.2；两路分别乘优势，再按损失符号选分支。代码最小化负目标，和公式最大化目标的符号要对起来看。</p>
</div>
</div>
</div>
</section>

优势在这里，比率的截断也在这里。用这些量更新模型，基本上就是刚才看的 PPO 式子。接下来才麻烦。生成轨迹那一大段，我先跳过去。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 这张双栏代码页在课堂上略过"><img src="assets/slides/cs336-16-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：这张双栏代码页在课堂上略过。看清它连接的两端即可：一边是输入和生成的回答，另一边要把计算更新所需的模型输出、奖励等组织起来。" /></figure>
<span lang="en">AlpacaFarm · rollouts</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=580" title="从 09:40 打开原片（新标签页，原站可能有声音）" aria-label="从 09:40 打开原片（新标签页，原站可能有声音）"><time>09:40</time></a></span></div></header>
<div>
<h4 id="p13-title">这张双栏代码页在课堂上略过</h4>
<p>看清它连接的两端即可：一边是输入和生成的回答，另一边要把计算更新所需的模型输出、奖励等组织起来。不能把整页代码都当成讲者逐行解释过的内容。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 这一处裁到零，和上一页的比率裁剪无关"><img src="assets/slides/cs336-16-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：这一处裁到零，和上一页的比率裁剪无关。这段代码拿采样词的 log 概率减去参考的 log 概率，小于零的部分抹掉，乘负系数作为逐词代价；整条回答的分数再加到末位。" /></figure>
<span lang="en">Reward shaping</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=590" title="从 09:50 打开原片（新标签页，原站可能有声音）" aria-label="从 09:50 打开原片（新标签页，原站可能有声音）"><time>09:50</time></a></span></div></header>
<div>
<h4 id="p14-title">这一处裁到零，和上一页的比率裁剪无关</h4>
<p>这段代码拿采样词的 log 概率减去参考的 log 概率，小于零的部分抹掉，乘负系数作为逐词代价；整条回答的分数再加到末位。注释还指出，若补齐符和终止符同号，按编号数长度会错一位。</p>
</div>
</div>
</div>
</section>

我们想用 KL 惩罚把正在训练的模型留在参考模型附近。结果在这一版里，竟然要把负的那部分截到零才稳定。要知道，算 KL 时正负项本来就该一起加，截掉一半，意思变了。可当时删掉这一行，训练马上就崩。

我不是说你应该这样写 PPO。要说的是，一边有许多相互作用的部件，一边梯度估计的方差又大，有时你不得不花很多功夫弄清为什么某一版勉强能跑。单个采样的对数比可以是负数，不能因为 KL 整体非负就要求每项非负。

### 10:25–11:51　两个系数都取 1，还剩下什么？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 从当前位置往后，把预测误差串起来"><img src="assets/slides/cs336-16-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：从当前位置往后，把预测误差串起来。GAE 在每一步比较“眼前奖励加下一步估值”和“这一步估值”。" /></figure>
<span lang="en">Generalized advantage estimation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）" aria-label="从 11:00 打开原片（新标签页，原站可能有声音）"><time>11:00</time></a></span></div></header>
<div>
<h4 id="p15-title">从当前位置往后，把预测误差串起来</h4>
<p>GAE 在每一步比较“眼前奖励加下一步估值”和“这一步估值”。若两个折扣系数都取 1，且真正终止处估值为零，中间的估值一正一负相消，剩余回报减去起点估值。</p>
</div>
</div>
</div>
</section>

这个简化可不止刚才那套代码在用。PPO 里广义优势估计本来要管奖励怎么折扣，还要用价值函数预测每生成一个词后能拿到多少。结果人们经常把 γ 和 λ 都设成 1。一大段专给多步问题设计的结构就这样消掉了，味道又接近把回答当一次动作了。

> **区别**　即使两个系数都是 1，有逐词 KL 时，各位置剩下的代价不同；前缀估值也可以变。不能推出所有位置的优势必然相同。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 看三张图，别把负惩罚当作正奖励"><img src="assets/slides/cs336-16-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：看三张图，别把负惩罚当作正奖励。左边看总奖励，中间单列奖励模型给的分，右边看偏离参考的负奖励。" /></figure>
<span lang="en">PPO training curves</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=670" title="从 11:10 打开原片（新标签页，原站可能有声音）" aria-label="从 11:10 打开原片（新标签页，原站可能有声音）"><time>11:10</time></a></span></div></header>
<div>
<h4 id="p16-title">看三张图，别把负惩罚当作正奖励</h4>
<p>左边看总奖励，中间单列奖励模型给的分，右边看偏离参考的负奖励。负值往下走，表示代价加重，不是 KL 本身降成了负数。</p>
</div>
</div>
</div>
</section>

花足工程功夫之后，曲线大致会像你预期的那样。做 RLHF 时，打分器给的奖励会上去，负的 KL 正则项会往下走，总体奖励还在提高。你们做实验也会关心奖励有没有往上走。这里不是说 PPO 做不成。很多好模型就是这么训出来的，大实验室甚至已经有现成的大规模方案。可是要研究者从头重建，代价就很不一样了。

### 11:51–13:09　为什么不干脆都用 DPO？

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 省去估值开销，还是改用成对数据？"><img src="assets/slides/cs336-16-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：省去估值开销，还是改用成对数据？。左边的问题是 PPO 多训练一个价值模型；另一条路 DPO 常从离线偏好对出发。" /></figure>
<span lang="en">Why another RL algorithm?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=780" title="从 13:00 打开原片（新标签页，原站可能有声音）" aria-label="从 13:00 打开原片（新标签页，原站可能有声音）"><time>13:00</time></a></span></div></header>
<div>
<h4 id="p17-title">省去估值开销，还是改用成对数据？</h4>
<p>左边的问题是 PPO 多训练一个价值模型；另一条路 DPO 常从离线偏好对出发。数学题有判分规则，并不天然附带一对人的偏好判断。</p>
</div>
</div>
</div>
</section>

还有一笔实在的开销。要边写边估后面的回报，那个价值模型有多大？常常跟原策略差不多大。这块显存本来可以留给别的模型，或者给负责生成的服务。

有人会问，上节课说 DPO 挺好，干吗不一律用它？原本的 DPO 是为一类具体反馈设计的：拿两个答案比，按 Bradley–Terry 模型描述偏好。问一道数学题，直接就能判对错，数据并非生来就是这种二选一。确实有变体想打破成对这种限制，可你不一定要拿这把锤子敲所有钉子。PPO 能处理的奖励形式更广。

DPO 还常被说成离线的。我倒觉得这个差别有点被夸大了。你完全可以反复采新数据，再做一轮 DPO。真正吸引人的地方，是有没有更省事又适合这种任务的更新办法。

## 同一道题多答几次，能不能少养一个模型？

### 13:09–16:04　把“预测我该拿几分”换成“这一组拿了几分”

DPO 和 GRPO 都这么快流行起来，也能反映出大家有多不想自己调 PPO。在能公开看到配方的可验证奖励训练里，GRPO 已经很常见了。它和 PPO 的想法很像，DeepSeek 在 DeepSeekMath 里保留了不少原来的设计，只拿掉了最难伺候的部分。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 先在同题回答之间比，再问策略变了多少"><img src="assets/slides/cs336-16-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：先在同题回答之间比，再问策略变了多少。左框先按题分组。" /></figure>
<span lang="en">GRPO · a within-group comparison</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1000" title="从 16:40 打开原片（新标签页，原站可能有声音）" aria-label="从 16:40 打开原片（新标签页，原站可能有声音）"><time>16:40</time></a></span></div></header>
<div>
<h4 id="p18-title">先在同题回答之间比，再问策略变了多少</h4>
<p>左框先按题分组。优势用本条奖励减组均值，再除组标准差。更新比率是当前除以生成这组数据的旧策略；单独的偏离项使用参考策略。这里按整条回答写，不能据此删去 DeepSeekMath 原式里的逐词平均。</p>
</div>
</div>
</div>
</section>

价值函数原来是拿来作比较、减轻梯度波动的。可它是一整张还要训练的神经网络，自己也会不稳定。不要它了，难道回到方差很高的原始 REINFORCE？不，我们还想知道一次尝试比预期好了多少，只是换个比较对象。

比如，原先网络估计你该拿 5 分，最后拿到 6 分，你会说这趟表现不错。现在换一种问法：这趟得了 5 分，先别急着判好坏。再从同一个提示采十趟，跟它们比，你处在什么位置？要是高过这一组的一般水平，那就值得加强。对同一题能反复试答时，这种比较非常自然。

再看左框。还是像 PPO 那样在两路之间取小的，另减一笔代价，防止跑得离参考模型太远。KL 的具体估法先放一放。要紧的是这里——刚才指的是这组输出，抱歉，真正要看的是下面的优势。对每一组，拿每一条的分数减掉组均值，除以组标准差，得到组内标准分。刚才的“另试十趟”是直觉；式子里的组均值包括当前这条。

### 16:04–17:11　刚采完就更新，比率明明等于 1

这个区别很要紧。很多时候你是在线做的：采完这一批，立刻就在采样时的参数上算一次更新。新旧策略相同，比率是 1，根本碰不到裁剪边界。两路算出来都是同一个优势。再减 KL 惩罚，事情就非常简单：拿同题比较得出的优势来做策略梯度。

> **16:15–16:41**　这里说的是求梯度那个点上的数值。分母是停梯度的旧快照，分子仍能变。把整个分式替换成数字 1 就没法按这条路径学习了；同一批再更新一次，连比率的数值也未必是 1。[试着移动分子。](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=ratio-one)

我停一下，有没有概念上还不清楚的？这件事值得弄明白，很多让人兴奋的数学结果，你可以用这套办法去尝试。……好，看来一次就听明白了。那我们再看点细节。

### 17:11–19:12　一小段代码，哪些地方不能让梯度过去？

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 按计算路线读，不按代码行数读"><img src="assets/slides/cs336-16-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：按计算路线读，不按代码行数读。McGill 的例子把参考模型的计算放在不求梯度的区域，当前模型保留梯度。" /></figure>
<span lang="en">A small GRPO implementation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1040" title="从 17:20 打开原片（新标签页，原站可能有声音）" aria-label="从 17:20 打开原片（新标签页，原站可能有声音）"><time>17:20</time></a></span></div></header>
<div>
<h4 id="p19-title">按计算路线读，不按代码行数读</h4>
<p>McGill 的例子把参考模型的计算放在不求梯度的区域，当前模型保留梯度。标签移一格后用掩码选出回答位置，策略损失与 KL 代价合并，再除以总回答长度。这里不是逐条平均的唯一写法。</p>
</div>
</div>
</div>
</section>

去掉价值函数，基本过程一页就能写下。让同一题跑好几次，每条算奖励，放回自己的组里标准化，再算 KL，最后合在一起求梯度。用自动微分时得想一下，哪些量要在这里把梯度停住。你们做作业也会碰到这种选择。这是我从 McGill 那边找的一个很小的例子，把核心过程摆得很清楚。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 先找到同一题的下标，再把一个分数铺到一行"><img src="assets/slides/cs336-16-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：先找到同一题的下标，再把一个分数铺到一行。右边用连续下标把同题的多次生成归为一组。" /></figure>
<span lang="en">Group indices and advantages</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1090" title="从 18:10 打开原片（新标签页，原站可能有声音）" aria-label="从 18:10 打开原片（新标签页，原站可能有声音）"><time>18:10</time></a></span></div></header>
<div>
<h4 id="p20-title">先找到同一题的下标，再把一个分数铺到一行</h4>
<p>右边用连续下标把同题的多次生成归为一组。每组单独求均值和 NumPy 默认标准差；分母是标准差再加 0.0001。随后按每条实际长度，把那条的优势重复给自己的词元。</p>
</div>
</div>
</div>
</section>

连怎么找组里的下标、怎么算标准差，都只占半张片子。和论文最显眼的不同，是标准差那里加了一丁点东西。比如只采一条，又或者大家拿到完全一样的分数——数学题一道也没解出来，每条恰好都是零——你不能让它因为除零而崩掉。

> **18:29–18:47**　字幕里的 `negative 4` 要结合画面看：第 20 页写 `1e-4`，即十的负四次方，不是减 4，也不是放到方差里再开方。若改用单样本时未定义的样本标准差，要先处理未定义值。

这就是为什么这么多公开的工作从它做起。好懂、好写，而且得出的结果，足以让你拿来和那些可能用 PPO 训练的封闭系统相比较。后者究竟怎么训，这里不是在替它们确认。

### 19:12–20:06　要不要把答错的样本全部扔掉？

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 先认颜色，再看曲线对应哪个模型"><img src="assets/slides/cs336-16-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：先认颜色，再看曲线对应哪个模型。紫色和绿色是固定样本与在线采样的拒绝式微调，黄色和蓝色分别只评结果、还评步骤。" /></figure>
<span lang="en">GRPO, RFT and process supervision</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1160" title="从 19:20 打开原片（新标签页，原站可能有声音）" aria-label="从 19:20 打开原片（新标签页，原站可能有声音）"><time>19:20</time></a></span></div></header>
<div>
<h4 id="p21-title">先认颜色，再看曲线对应哪个模型</h4>
<p>紫色和绿色是固定样本与在线采样的拒绝式微调，黄色和蓝色分别只评结果、还评步骤。两图比较 GSM8K 与 MATH，起点都是 DeepSeekMath-Instruct 1.3B，不是主表的 7B。</p>
</div>
</div>
</div>
</section>

要是对数学 AI 感兴趣，我很推荐翻翻 DeepSeekMath。看蓝线、黄线，整体比只挑正确答案训练的 RFT 好。RFT 很直接：模型自己生成，做对的留下来再训练，别的全扔掉；你们也会把它当基线。这里还看到一点收益，来自不仅检查最后的答案，也给中间步骤打分。该不该做这种过程监督，是个重要选择，等会儿讲 R1 再回来谈。

## 都叫“归一化”，哪一步会改变学习方向？

### 20:06–21:48　从书里的基线条件倒推回来

先别满足于曲线不错。现在这个目标真在给原来想要的奖励算策略梯度吗？PPO 原来让价值函数参与算优势。我们把它换成了组内标准分。这个优势选得好不好？修过强化学习的同学，可能已经有想法了。……那什么才算合格？

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 减掉什么，才不改变期望更新？"><img src="assets/slides/cs336-16-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：减掉什么，才不改变期望更新？。课件把组内标准分放在 Sutton 和 Barto 的基线公式旁边。" /></figure>
<span lang="en">REINFORCE with a baseline</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1300" title="从 21:40 打开原片（新标签页，原站可能有声音）" aria-label="从 21:40 打开原片（新标签页，原站可能有声音）"><time>21:40</time></a></span></div></header>
<div>
<h4 id="p22-title">减掉什么，才不改变期望更新？</h4>
<p>课件把组内标准分放在 Sutton 和 Barto 的基线公式旁边。给定状态后，基线不能跟着这一回选中的动作改变。把完整回答看作一个动作时，状态就是题目。</p>
</div>
</div>
</div>
</section>

书里的办法是，你要沿奖励指示的方向走，在奖励上减一个只看状态的数也可以。这里只有一个提示，就让基线依赖提示。这样改，期望方向还是原来的方向。方差就不一定了，选得好会小，选坏了也可能大。再看刚才那行，我们真的只做了这件事吗？

### 21:48–23:34　两处分母都不是基线定理送的

我们还除了一次标准差。要严格问它是不是在优化原来写下的期望奖励，这就有问题了。当然，有问题不等于实践上一定不好用。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 红色标出的两处不是同一种平均"><img src="assets/slides/cs336-16-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：红色标出的两处不是同一种平均。一处在组内，按这道题奖励的离散程度改变尺度；另一处在回答内，按实际生成长度分摊各词贡献。" /></figure>
<span lang="en">Two changes in Dr. GRPO</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1390" title="从 23:10 打开原片（新标签页，原站可能有声音）" aria-label="从 23:10 打开原片（新标签页，原站可能有声音）"><time>23:10</time></a></span></div></header>
<div>
<h4 id="p23-title">红色标出的两处不是同一种平均</h4>
<p>一处在组内，按这道题奖励的离散程度改变尺度；另一处在回答内，按实际生成长度分摊各词贡献。下式去掉这两种随样本变化的除数，右图横轴才是生成长度。去掉两项并没有自动消除其他近似。</p>
</div>
</div>
</div>
</section>

另一件事我前面略过去了。实现往往按词元来算，先把一条序列的项加起来，再除以这条的总长度。你只从策略梯度和减基线这两条原则推，可推不出这两个除法。GRPO 出来不久，就有人把它们去掉比较，结果相当不同，有些变化可能还很好。等会儿看 OpenAI——不对，DeepSeek-R1——还要回来讲这个。原算法有长处，也有这些不那么显然的代价。

> **再分一层**　组均值若含当前回答，就连减法也和独立基线有差别。[用四条回答算一下含自身和留一的区别。](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=leave-out)

### 23:34–25:56　模型答错时，多写一点会怎样？

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 总长度上升，可能主要是错答在长"><img src="assets/slides/cs336-16-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：总长度上升，可能主要是错答在长。红线是修改后的方法，灰线是原 GRPO。" /></figure>
<span lang="en">Length bias · split by correctness</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1480" title="从 24:40 打开原片（新标签页，原站可能有声音）" aria-label="从 24:40 打开原片（新标签页，原站可能有声音）"><time>24:40</time></a></span></div></header>
<div>
<h4 id="p24-title">总长度上升，可能主要是错答在长</h4>
<p>红线是修改后的方法，灰线是原 GRPO。上排奖励相近，长度已分开。下排先看正确回答，再看错误回答，后者的差别大得多。两张纵轴的刻度不同，不能拿曲线在框内的高度直接相比。</p>
</div>
</div>
</div>
</section>

先看长度，长回答除以一个更大的数。这会鼓励模型多写——准确点说，我这里指的是答错的时候。想象我知道这道证明题做不出来，反正要挨一个负 1。干脆写一串无限长的东西，把负 1 除以无穷大，好像就逃掉了惩罚。这个例子当然极端。你要警惕的是，模型一旦没把握解出来，反而没完没了地说下去。

改掉那种归约后，过去看起来越训越长的思维链，有时就长到一个水平，停在那里了。尤其在答案错的那组，我们实在不希望它每次都说得更久。

> **读这个极端例子时**　除以长度会摊薄单个位置的系数，求和的项数也会增加。不能拿一个固定的负数除以无穷，就断定整条损失或参数梯度必然消失。正优势的另一面在 [38:25 的追问](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=length-qa)。

标准差稍微绕一点。放在分母上，波动越小，相同的分差就被放得越大。奖励只有对和错，哪类题的波动小？极容易、极难的题。讲者把这个直觉一路推到了每次都对、每次都错的极端，担心这会把注意力移到两头，而我们真正想学的往往是有希望解出来、却还不稳定的题。

> **24:59–25:46 的边界**　接近两端但仍有分差，和这次采到整组同分，必须分开。全对或全错时，减完均值的分子同样是 0。原式是 0/0；用第 20 页的处理，得到零优势，并不产生巨大的奖惩。独立的正则项另算。

### 25:56–26:35　从算法转向三份配方

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 同是 RLVR，要找的细节不一样"><img src="assets/slides/cs336-16-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：同是 RLVR，要找的细节不一样。R1 看哪些步骤可以省；同期的 Kimi K1.5 补充难度安排和长度控制；Qwen3 则要核对“题目很少”是哪一个阶段。" /></figure>
<span lang="en">Case studies</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）" aria-label="从 26:00 打开原片（新标签页，原站可能有声音）"><time>26:00</time></a></span></div></header>
<div>
<h4 id="p25-title">同是 RLVR，要找的细节不一样</h4>
<p>R1 看哪些步骤可以省；同期的 Kimi K1.5 补充难度安排和长度控制；Qwen3 则要核对“题目很少”是哪一个阶段。后面还要把验证器从答案扩展到工具环境。</p>
</div>
</div>
</div>
</section>

算法这部分就到这里。接下来我会逐份看近期的模型发布，挑其中我觉得重要的细节。今年还加了一点关于智能体的内容，它们在真实使用和部署中越来越重要。还有谁想问算法？我可以先停一下。……好，那我们继续。

## R1 这件事，究竟哪部分最值得学？

### 26:35–28:36　能让别人也试起来，比一个高分更难得

先讲 DeepSeek-R1。它一度成了社会现象，我觉得每个人都值得对它多了解一点。想想当时大家最想从 OpenAI o1 身上弄明白什么：推理链特别长，看起来确实用了强化学习，难数学题做得很好。R1 很早就把这几件事一起做到了相近的水平，也带起了开放模型做 RLVR 的一波工作。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 上面的尖峰不是准确率"><img src="assets/slides/cs336-16-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：上面的尖峰不是准确率。图把公众关注的突增和报告发布放在一起。" /></figure>
<span lang="en">DeepSeek-R1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）" aria-label="从 27:00 打开原片（新标签页，原站可能有声音）"><time>27:00</time></a></span></div></header>
<div>
<h4 id="p26-title">上面的尖峰不是准确率</h4>
<p>图把公众关注的突增和报告发布放在一起。下面的技术问题才是重点：不用复杂的树搜索或逐步打分，能否做出有竞争力的结果？已有轨迹能否教给别的模型？</p>
</div>
</div>
</div>
</section>

从研究开发的角度，我更看重别人也能照着试。假如这背后是一套只有 DeepSeek 自己才玩得转的 PPO 系统，对我们这些研究者的影响就小得多。现在连你们做作业都能试 GRPO。再有就是它留下的蒸馏经验，今天看来仍有意思。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 这张旧曲线是为了问：蓝线这么好，怎么没沿用？"><img src="assets/slides/cs336-16-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：这张旧曲线是为了问：蓝线这么好，怎么没沿用？。又出现了第 21 页那组 1.3B 实验。" /></figure>
<span lang="en">From DeepSeekMath to R1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1710" title="从 28:30 打开原片（新标签页，原站可能有声音）" aria-label="从 28:30 打开原片（新标签页，原站可能有声音）"><time>28:30</time></a></span></div></header>
<div>
<h4 id="p27-title">这张旧曲线是为了问：蓝线这么好，怎么没沿用？</h4>
<p>又出现了第 21 页那组 1.3B 实验。过程监督曾带来收益，但 R1 的推理奖励没有沿用逐步训练一个打分器的路线。这不是 R1 自己又做了一次同样的消融。</p>
</div>
</div>
</div>
</section>

可以看出这些工作是一层层垒起来的。DeepSeekMath 里已经摸过很多用强化学习做数学的细节，R1 从那里拿来不少部件。可最值得圈出来的一个变化，恰好是他们放弃了原来效果不错的过程监督，改看结果。

结果监督问最后那个答案对不对。过程监督得有一套标准，比如一份证明写到中间，哪一步推得合法，哪一步有错。以前很多人觉得一定要有后者。这个例子表明，至少许多事用前者也能做得很好。

### 28:36–30:00　Zero 的起点不是一张白纸

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 把正确和格式分开，把两列 AIME 也分开"><img src="assets/slides/cs336-16-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：把正确和格式分开，把两列 AIME 也分开。课件列的是 DeepSeek-V3 基座、正确性与格式两路奖励，训练数据未在此公开。" /></figure>
<span lang="en">R1-Zero · starting from a base model</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）" aria-label="从 29:00 打开原片（新标签页，原站可能有声音）"><time>29:00</time></a></span></div></header>
<div>
<h4 id="p28-title">把正确和格式分开，把两列 AIME 也分开</h4>
<p>课件列的是 DeepSeek-V3 基座、正确性与格式两路奖励，训练数据未在此公开。表中 Zero 的 AIME 2024 单次列为 71.0，64 次共识列为 86.7。课程资料的 2026 年 v2 另有数值和采样标签，不能移来覆盖这张课堂表。</p>
</div>
</div>
</div>
</section>

整套 R1 里有不少东西。先挑最干净的一条路：R1-Zero。在一个已有一定指令跟随能力的基座上，少做那些通常的后训练加工，直接做可验证奖励训练。

> **28:52.260–28:53.880**　基座还经过何种训练，字幕写作 `[? MIT ?] trained`，这里不确定。后文谈过中间训练，但不能倒过来据此确定这个词，也与机构或许可无关。

给 GRPO 的奖励，一部分看数学题有没有做对，一部分看格式。为什么格式重要？因为我们希望它会把推理放进规定的标签里，往后就能把这段和给用户的回答分开。算法很简单，正确性奖励的概念也很简单。你们做的练习就是尝试其中的关键想法。

看最后做到什么程度，跟 o1 只差一点。这个结果好读的地方，是不用先在一个完整的产品后训练流程里猜，究竟是不是某一轮 RLHF 帮的忙。一个很强的基座，加上这样做的 GRPO，数学就能做得相当好了。别把“差一点”理解成表中每一列都排成相同顺序。

### 30:00–31:38　平均变长、嘴上说“想通了”，各能证明什么？

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 一边是一批回答的统计，另一边只是一条回答"><img src="assets/slides/cs336-16-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：一边是一批回答的统计，另一边只是一条回答。左边画训练过程中每条回答的平均长度。" /></figure>
<span lang="en">Longer chains and an “aha” example</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1810" title="从 30:10 打开原片（新标签页，原站可能有声音）" aria-label="从 30:10 打开原片（新标签页，原站可能有声音）"><time>30:10</time></a></span></div></header>
<div>
<h4 id="p29-title">一边是一批回答的统计，另一边只是一条回答</h4>
<p>左边画训练过程中每条回答的平均长度。右边是解含根式方程时，先展开计算，接着停下来重新检查的文字片段。两幅图的观察单位不同。</p>
</div>
</div>
</div>
</section>

R1 传播得这么快，一部分也因为作者描述了两种有趣的现象。训练往前走，模型好像能想得越来越久，推理链一直在变长。还有那个在社交媒体上传得很广的“顿悟”时刻：它写着写着，会说等一下，这里似乎想到了什么，要不要回头再算一遍。作者觉得很有意思。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 有对照，才能辨认新现象"><img src="assets/slides/cs336-16-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：有对照，才能辨认新现象。上半把改变归一化的实验放到长度曲线旁边。" /></figure>
<span lang="en">Alternative explanations</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a></span></div></header>
<div>
<h4 id="p30-title">有对照，才能辨认新现象</h4>
<p>上半把改变归一化的实验放到长度曲线旁边。下半给了基座处理三角函数题的样例，未经这轮强化学习也会写出类似“啊哈”的表达。两项证据分别针对长度和用语，不能互相替代。</p>
</div>
</div>
</div>
</section>

我没那么确信这两件事有多惊人。前面刚看过，变长可能有一部分就是目标里那个长度分母带出来的。至于“啊哈”，别人也在基座里找到了。人写解题过程本来就会说“啊，我可以这么做”。预训练时学过，后来一口气生成大量数学文本，又把这种说法带出来，何必惊讶？

我仍然觉得 R1 是个重要里程碑。理由不是某一句话，而是这么难的问题，原来可以用这么简洁的办法做强化学习。两种判断并不冲突。

### 31:38–33:12　把基座变成可以交给用户的系统

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 先练推理，再处理面向用户的行为"><img src="assets/slides/cs336-16-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：先练推理，再处理面向用户的行为。底部四格是课堂概览：基座、推理微调、强化学习、后续微调与偏好训练。" /></figure>
<span lang="en">R1 beyond Zero</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）" aria-label="从 32:00 打开原片（新标签页，原站可能有声音）"><time>32:00</time></a></span></div></header>
<div>
<h4 id="p31-title">先练推理，再处理面向用户的行为</h4>
<p>底部四格是课堂概览：基座、推理微调、强化学习、后续微调与偏好训练。上面另列语言一致性与后期不可直接核验的反馈。概览没有区分传权重和传数据，精细路线要看论文图 2。</p>
</div>
</div>
</div>
</section>

把 Zero 当作比较干净的设定，把 R1 看成想把它做成产品的尝试。到这门课现在，你们分别学过预训练、监督微调、RLHF，可它们到底怎么串起来？R1 好就好在提供了一张可供理解的图。后面还会看到 Qwen 的版本。

通常先有做过中间训练的模型，再做不少推理相关训练，中间某处也许还有长上下文扩展。面向用户的 RLHF 往往放得比较晚，因为它能帮你把格式、表达都收拾好。

这里多了一项很有意思的语言一致性奖励。如果我没记错，只照 Zero 那样训，推理过程中有时突然换语言。人看着费解，甚至有点不安。产品希望它尽量用同一种语言把思路讲完。再往后，也把一些不是用确定规则就能核验的反馈放进 GRPO，慢慢接上 RLHF。底层做法仍很相近。

### 33:12–35:03　最难的是学会模仿，还是先找到可模仿的解答？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · “收集了一小批”没有交代每条数据的来历"><img src="assets/slides/cs336-16-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：“收集了一小批”没有交代每条数据的来历。片中引文提到用长例子作提示、要求复查、整理 Zero 的输出和人工再加工。" /></figure>
<span lang="en">Cold-start SFT</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2030" title="从 33:50 打开原片（新标签页，原站可能有声音）" aria-label="从 33:50 打开原片（新标签页，原站可能有声音）"><time>33:50</time></a></span></div></header>
<div>
<h4 id="p32-title">“收集了一小批”没有交代每条数据的来历</h4>
<p>片中引文提到用长例子作提示、要求复查、整理 Zero 的输出和人工再加工。它说明有多种构造办法，不能从措辞推定某个未披露的外部教师。</p>
</div>
</div>
</div>
</section>

Zero 想试完全不先做 SFT 的情形。做 R1 就不受这个限制，可以先用一些很长的解题轨迹来微调。读开放模型报告时，我喜欢读读字里行间。看到“构造并收集少量长思维链数据”，会忍不住问，有没有从别的模型蒸馏？现在很多人这么做，所以这种小心措辞让我觉得有意思。但这只是我看报告时的疑问。

有个足够好的基座，只拿长推理做监督微调，就可能把一批很像 o1 的表现引出来。再加一些核验，把不合适的轨迹筛掉，就有了很好的强化学习起点。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 少量示范能做什么，要连教师一起看"><img src="assets/slides/cs336-16-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：少量示范能做什么，要连教师一起看。图中的 s1 例子用了约一千道数学、科学问题和长解答。" /></figure>
<span lang="en">SFT for reasoning</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2060" title="从 34:20 打开原片（新标签页，原站可能有声音）" aria-label="从 34:20 打开原片（新标签页，原站可能有声音）"><time>34:20</time></a></span></div></header>
<div>
<h4 id="p33-title">少量示范能做什么，要连教师一起看</h4>
<p>图中的 s1 例子用了约一千道数学、科学问题和长解答。横轴只数训练样例，不包含生成这些轨迹的教师所花的计算；也不是说 R1 只用了一千道题。</p>
</div>
</div>
</div>
</section>

后来好些论文，包括我学生参与的一些工作，都说明教师选得合适、基座选得合适，光靠模仿就能学到相当一部分长推理表现。于是又有那个还没完全弄清的问题：到底需不需要强化学习？

不妨把它看成一种获得监督的办法。要解最前沿的数学问题，你未必找得到人替你写好一整条细致的长解答。强化学习让模型自己试，自己找出一条来。可一旦有人已经找到了，别人就有可能靠模仿去学。蒸馏的结果至少部分支持这种分工。

### 35:03–36:45　做完推理训练，再接回熟悉的后训练

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 在正确性之外，还希望人能顺着读"><img src="assets/slides/cs336-16-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：在正确性之外，还希望人能顺着读。讲义把这一项叫作语言一致性损失，内嵌说明是按目标语言词的占比给奖励。" /></figure>
<span lang="en">Reasoning RL</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2110" title="从 35:10 打开原片（新标签页，原站可能有声音）" aria-label="从 35:10 打开原片（新标签页，原站可能有声音）"><time>35:10</time></a></span></div></header>
<div>
<h4 id="p34-title">在正确性之外，还希望人能顺着读</h4>
<p>讲义把这一项叫作语言一致性损失，内嵌说明是按目标语言词的占比给奖励。两种说法要看优化方向。可读性改善与任务分数提高并不总是同时发生。</p>
</div>
</div>
</div>
</section>

除去刚才说的语言一致性这一项，推理强化学习和 Zero 很相似，仍然跑 GRPO。走到最后，就回到上节课熟悉的内容了。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 第二次监督微调混入两类内容"><img src="assets/slides/cs336-16-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：第二次监督微调混入两类内容。这张课件写 SFT 两轮。" /></figure>
<span lang="en">SFT and RLHF</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2120" title="从 35:20 打开原片（新标签页，原站可能有声音）" aria-label="从 35:20 打开原片（新标签页，原站可能有声音）"><time>35:20</time></a></span></div></header>
<div>
<h4 id="p35-title">第二次监督微调混入两类内容</h4>
<p>这张课件写 SFT 两轮。约 60 万条推理数据里，有些任务如写证明需要借助 V3 判别；另有约 20 万条非推理数据。之后推理题仍能走规则反馈，其他任务则借用 V3 的偏好训练流程。别把整批 60 万条都算成不可验证题。</p>
</div>
</div>
</div>
</section>

再做一轮类似指令微调的 SFT，接着做 RLHF。对那些没法直接核验的问题，做法基本沿用 DeepSeek-V3 的那套。走到这儿，其实没什么神秘的了。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 读一行，再换到另一类任务"><img src="assets/slides/cs336-16-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：读一行，再换到另一类任务。表把英语、编程、数学与中文任务分开。" /></figure>
<span lang="en">R1 results</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）" aria-label="从 36:00 打开原片（新标签页，原站可能有声音）"><time>36:00</time></a></span></div></header>
<div>
<h4 id="p36-title">读一行，再换到另一类任务</h4>
<p>表把英语、编程、数学与中文任务分开。AIME 一栏和软件工程、偏好胜率的列名不是一种度量。R1 在多行有竞争力，不等于每行都超过 o1。</p>
</div>
</div>
</div>
</section>

效果怎么样？确实非常好。当时大家为什么突然这么关注 DeepSeek，甚至有点恐慌？在许多类别里，R1 做到了比 o1 还好，也体现了大家期待的那种测试时多花计算就能多得一点成绩的表现。配方又相对简洁，让人有可能弄清收益从何而来。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 学生拿到的是老师写出的解题轨迹"><img src="assets/slides/cs336-16-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：学生拿到的是老师写出的解题轨迹。图上把约 80 万条示范和 Qwen2.5 联系起来，下表还列出不同大小的 Qwen 与 Llama 学生。" /></figure>
<span lang="en">Distilling R1 into smaller models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2180" title="从 36:20 打开原片（新标签页，原站可能有声音）" aria-label="从 36:20 打开原片（新标签页，原站可能有声音）"><time>36:20</time></a></span></div></header>
<div>
<h4 id="p37-title">学生拿到的是老师写出的解题轨迹</h4>
<p>图上把约 80 万条示范和 Qwen2.5 联系起来，下表还列出不同大小的 Qwen 与 Llama 学生。先看同一指标，再比较学生；单次列和投票列不能混用。</p>
</div>
</div>
</div>
</section>

还能再走一步。把 R1 的长思维链拿去教 Qwen2.5，成绩可以提高很多，有的已经能跟专门的思考模型相提并论。只要轨迹对学生来说读得懂、学得会，已有的基座其实强得出乎意料，能学着把推理持续很久。连 Llama 模型也能这样做，我觉得很有意思。

### 36:45–38:18　哪些路是试过以后才放下的？

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 区分训练时给反馈，和推理时帮忙选答案"><img src="assets/slides/cs336-16-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：区分训练时给反馈，和推理时帮忙选答案。上半列过程奖励模型的问题：步骤怎么切、谁来标、怎样防止评分失真。" /></figure>
<span lang="en">Unsuccessful attempts · PRM and MCTS</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2210" title="从 36:50 打开原片（新标签页，原站可能有声音）" aria-label="从 36:50 打开原片（新标签页，原站可能有声音）"><time>36:50</time></a></span></div></header>
<div>
<h4 id="p38-title">区分训练时给反馈，和推理时帮忙选答案</h4>
<p>上半列过程奖励模型的问题：步骤怎么切、谁来标、怎样防止评分失真。下半是蒙特卡洛树搜索：分支很多，又得有可靠的中间估值。报告谈的是这套训练方案里没能得到足够收益。</p>
</div>
</div>
</div>
</section>

我很喜欢一些 DeepSeek 报告，不只给消融，还把没做成的事写出来。沿着 DeepSeekMath 读过来，前面一直在说过程奖励、要检查每一个步骤，到了 R1，怎么全不见了？他们告诉你，试过，在这里没带来多少额外好处。看结果已经很有效，结果标注也容易得多。过程监督最难的问题之一就是上哪儿找能大规模使用的逐步评分细则。

o1 刚发布时，大家还猜它是不是在用过程奖励、是不是像 AlphaGo 那样做树搜索。R1 的团队也试了很多蒙特卡洛树搜索，没能在这套训练里把它用好。我要强调的是，他们把这些尝试都公开了。试过而没成功，不是没试过；也不能从别人的尝试推知 o1 内部用了什么。

<div id="length-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 38:18–40:02　追问：负优势会拖长，正优势不就会缩短吗？

我接着讲——还是先停一下吧。有人想问？好。

**同学：** 刚才说负的那边，除以很大的长度，影响能靠近零。那正的那边呢？

> 38:25.370–38:40.510 的三条学生字幕各有不可辨处。问题只保留能和讲者复述相互印证的部分。

**讲者：** 对，正优势那一边确实有缩短推理链的倾向。想省推理成本是好事，如果短到正确率也被拖下去，就不好了。关键是两边并不对称：没做对的回答能拉得非常长，可要想把一道题做对，往往至少还得留出一定的推理长度，正确的那边不能没完没了地缩。

**同学追问：** 我是想把这个解释和刚才那张图对上。那张图里画的是……？

**讲者：** Dr. GRPO 那张可能更清楚。R1 这里是汇总起来的，不是只看答对的。再翻到另一张。这里是平均输出长度，这里单看错误回答，正确回答在这儿。拆开来看，差别主要是错的那一组拉出来的，和刚才的解释相符。至少在这几组受控比较里，图是说得通的。

> **回翻**　39:30 的预览又见[第 29 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p29)，39:40、39:50 是[第 24 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p24)。课堂用“汇总”对照按对错拆分；若要确定左图的样本总体，R1 v2 图 1(b) 标的是训练集，不能把两份研究当作同一次评测。

## Kimi：在还可能答对的地方花计算

### 40:02–41:29　两份同期报告，为什么都要看？

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 和 R1 同期，却没有沿用每个部件"><img src="assets/slides/cs336-16-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：和 R1 同期，却没有沿用每个部件。页面列出报告名称和与 o1 比较的动机。" /></figure>
<span lang="en">Kimi K1.5</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2410" title="从 40:10 打开原片（新标签页，原站可能有声音）" aria-label="从 40:10 打开原片（新标签页，原站可能有声音）"><time>40:10</time></a></span></div></header>
<div>
<h4 id="p39-title">和 R1 同期，却没有沿用每个部件</h4>
<p>页面列出报告名称和与 o1 比较的动机。讲者还口头比较了 R1。具体基准、采样和版本没有在这一页逐项对齐，不把它读作总排名。</p>
</div>
</div>
</div>
</section>

讲 R1 时我总觉得也得讲 Kimi K1.5。它们差不多同时出来，Kimi 的一些表现甚至还更好，大家谈的却总是 DeepSeek。我要讲它当然不只是替它打抱不平。它有好几件事做得和 DeepSeek 很不一样，偏偏两边都能工作。这才是有价值的地方。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 横看成绩，纵看实现选择"><img src="assets/slides/cs336-16-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：横看成绩，纵看实现选择。图里的项目包括数学、编程和多模态测试。" /></figure>
<span lang="en">Long-chain reasoning strategy</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2450" title="从 40:50 打开原片（新标签页，原站可能有声音）" aria-label="从 40:50 打开原片（新标签页，原站可能有声音）"><time>40:50</time></a></span></div></header>
<div>
<h4 id="p40-title">横看成绩，纵看实现选择</h4>
<p>图里的项目包括数学、编程和多模态测试。下方列的顺序是先筛题，再用长解答微调，最后用自己的策略梯度目标做强化学习。</p>
</div>
</div>
</div>
</section>

这是整门课的一种读法。多看几份报告，看哪些选择在有效系统里共同出现，哪些可以换掉。Kimi 在数据集怎么建、难度怎么排上说得比较细，很多人认为这里很要紧。它的算法也不是原封不动的 GRPO，尽管两者有相似的直觉。这又多给了一个理由：做成这类系统，未必非得用某一个名字的算法。

### 41:29–43:53　筛掉能做的，再担心剩下的太难

在监督微调里，手上有示范，通常就能像预训练那样算损失，模型得照着学。当然也不是所有示范都该塞进去，上次我们谈过幻觉。做强化学习还多一层麻烦：题太难，怎么试也拿不到奖励。根本没信号，你打算靠什么学？所以要有足够广的覆盖，也要有合宜的难度。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 这页同时出现了 8 次和 10 次"><img src="assets/slides/cs336-16-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：这页同时出现了 8 次和 10 次。课件要点和口头例子是 best-of-8 一次也没过才留；下方内嵌报告段落写的是让 SFT 模型以较高温度答 10 次，用通过率估难度。" /></figure>
<span lang="en">Data curation and SFT</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）" aria-label="从 43:00 打开原片（新标签页，原站可能有声音）"><time>43:00</time></a></span></div></header>
<div>
<h4 id="p41-title">这页同时出现了 8 次和 10 次</h4>
<p>课件要点和口头例子是 best-of-8 一次也没过才留；下方内嵌报告段落写的是让 SFT 模型以较高温度答 10 次，用通过率估难度。一个是筛选例子，一个是估计方法，不能拼成一个精确的统一阈值。</p>
</div>
</div>
</div>
</section>

他们先覆盖多种领域，尽量平衡题目类型。把选择、判断这类容易猜中的题排出去，希望留下值得深想的题。最后这个办法在许多工作里都会出现：根据多次尝试的成绩来筛。准确说，看给定次数里最好的那一次。

这里举八次的例子。一道题要是八次里面能做出一次，就说明已经碰得到解，未必是最值得继续花钱的训练题。按这个筛法，就留下这一次测试过不了的题。这样有些题可以整道跳过，省计算。还可以反过来把两头都筛掉，只留不太难、也不太容易的那一段。要让训练比较稳定地往前走，很多人会选这种中间难度。

这两种筛法别混起来。至于长思维链的 SFT 到底怎么做，公开的描述很少。我们可以猜，可没有足够具体的信息。

### 43:53–46:25　不走 PPO 那条路，怎么也遇见了组均值？

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 沿着四行式子找同一个条件 x"><img src="assets/slides/cs336-16-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：沿着四行式子找同一个条件 x。第一行是奖励减偏离代价。" /></figure>
<span lang="en">Kimi RL</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2680" title="从 44:40 打开原片（新标签页，原站可能有声音）" aria-label="从 44:40 打开原片（新标签页，原站可能有声音）"><time>44:40</time></a></span></div></header>
<div>
<h4 id="p42-title">沿着四行式子找同一个条件 x</h4>
<p>第一行是奖励减偏离代价。第二行在理想最优分布下，奖励扣掉只随条件变化的归一化项，等于缩放后的对数策略比。第三行把两边的差平方；最后一行出现同题均值和对数比平方的正则梯度。归一化常数与样本平均不是天然相等的数。</p>
</div>
</div>
</div>
</section>

我觉得这部分很有意思。它的论证是 DPO 风格的，走到最后又和 GRPO 很像。要是你准备设计新算法，沿两条路都能遇到的那些部件，也许值得优先留意。

起点还是熟悉的。在当前策略下面让期望奖励尽量大，右边减一个 KL，让你不要离基座太远，或者别离上一轮的策略太远，取决于你拿谁当参照。先想象我们有本事在所有分布中直接解这个最优问题。再反过来，把使这个分布最优的奖励用策略比表示出来。上节课推 DPO 时也走过这一步。

接下来就很有启发式的味道了。最优点上那两边该相等，对吧？那干吗不把两边的差平方，直接把它压小？研究优化的人看到可能会吓一跳。可如果模型好的时候两边应该很接近，把接近本身当成替代目标，也有其道理。

这一路完全没借 PPO 来推更新。可对下面这个损失求梯度，最后看到了什么？一项很像有基线的策略梯度，基线是同一个输入条件下的平均奖励。旁边还有一项，作用像 GRPO 中用来约束偏移的正则项。我们绕了一大圈，又回到了同题减均值的想法。相似的是更新结构，不能由此说两个损失在每一步都相等。

### 46:25–49:10　一直想得更久，对谁是好事？

有些结果把思维链不断变长当作好消息，听起来好像越长就越聪明。这样描述别人当然有点刻薄。换个角度看，每多写一个词都是推理成本。Kimi 这个目标没用刚才那种实际序列长度来除，本就没有同一个分母问题。他们还想再往前一步，把解题过程压短。

比如按月收 200 美元，用户每提一个问题，模型都忙上一小时，这笔账就不好算。能在五分钟内解决同样难的问题，处境完全不同。于是想办法在强化学习里再加一笔跟长度相关的奖励。这个看似简单的要求，实际写出来还挺曲折。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 短而正确可以加分，短而错误只是不再扣分"><img src="assets/slides/cs336-16-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：短而正确可以加分，短而错误只是不再扣分。同一批里，最短处长度项是 +0.5，最长处是 −0.5，中间线性变化。" /></figure>
<span lang="en">Length control in Kimi</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2890" title="从 48:10 打开原片（新标签页，原站可能有声音）" aria-label="从 48:10 打开原片（新标签页，原站可能有声音）"><time>48:10</time></a></span></div></header>
<div>
<h4 id="p43-title">短而正确可以加分，短而错误只是不再扣分</h4>
<p>同一批里，最短处长度项是 +0.5，最长处是 −0.5，中间线性变化。正确回答照取；错答取它与 0 中更小的那个。分界在最长、最短的中点。页脚还说这笔奖励到训练后期才启用，因为会影响表现。</p>
</div>
</div>
</div>
</section>

答对了，希望尽量简练。答错了，为什么不也使劲奖励它更短？假设我几何特别差，几何题错得多。每答错一次，规则还要把我的解题过程往更短推。最后一碰到几何我就什么也不写，还怎么拿到第一次正奖励？没有机会把它做出来，就陷在这里了。

所以错答只要别无止境地长下去就好。讲者说让它比“平均”短一点，留一点恢复的余地。这样的折中，结果颇为合理。

> **48:53–49:05**　按第 43 页的算式，应以长度范围的中点而非算术平均为界。错答进了短半边也不会得到正的长度奖励。若全批一样长，分母为零，课件没给出该分支。[把不对称的一组长度放上尺。](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=kimi-length)

### 49:10–51:20　筛题不是一次性的，判对也没那么简单

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 抽哪道题和怎么给分是两个开关"><img src="assets/slides/cs336-16-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：抽哪道题和怎么给分是两个开关。一边按难度组织课程，按 1 减成功率调取样权重；另一边给代码补测试，给数学训练答案等价判别器。" /></figure>
<span lang="en">Curriculum and answer checking</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=2950" title="从 49:10 打开原片（新标签页，原站可能有声音）" aria-label="从 49:10 打开原片（新标签页，原站可能有声音）"><time>49:10</time></a></span></div></header>
<div>
<h4 id="p44-title">抽哪道题和怎么给分是两个开关</h4>
<p>一边按难度组织课程，按 1 减成功率调取样权重；另一边给代码补测试，给数学训练答案等价判别器。约 80 万条指这里的判别器训练样本。引文里约 84.4 与 98.5 是人工抽查判别准确率，不是解题得分。</p>
</div>
</div>
</div>
</section>

整理好题库，还要跟着模型现在的成功率走。一道题练到总能做对，就不再往里放，省掉重复练习的计算。做这类训练的人常会看成功率，既不想浪费在已经掌握的题上，也不想一直碰根本做不出的题。只靠“1 减成功率”能降低前者的权重，要避开后者还得配合难度筛选。

代码那边，已有标准解，就再产生一些测试用例。数学这边，他们居然又训了一个奖励模型，专门判断答案是不是等价。想想挺有意思的。开场我们还说去做形式化数学吧，也许编译器就能判个明明白白。快讲完了，绕到哪里来了？又是奖励模型。

你们自己试一下作业，大概就会懂。数学上相等的东西本来就能有好多种写法，语言模型交答案的方式又有好多种。要求用 LaTeX 的 `\boxed{…}`，有时它忘了框，有时框里还多写了几句话。思路是对的，严格检查器却给它判错。很多项目最后都得堆很复杂的正则表达式、模型或者别的判定规则。RLVR 里单是“可验证”这几个字，就够往下挖好久。

### 51:20–54:19　一道迟迟没答完的题，能拖慢多少人？

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 等最后一条，还是把它留到下一批？"><img src="assets/slides/cs336-16-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：等最后一条，还是把它留到下一批？。左图把生成、训练、奖励计算和缓冲连起来，要传的有权重也有轨迹。" /></figure>
<span lang="en">RL infrastructure</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3100" title="从 51:40 打开原片（新标签页，原站可能有声音）" aria-label="从 51:40 打开原片（新标签页，原站可能有声音）"><time>51:40</time></a></span></div></header>
<div>
<h4 id="p45-title">等最后一条，还是把它留到下一批？</h4>
<p>左图把生成、训练、奖励计算和缓冲连起来，要传的有权重也有轨迹。右图展示部分生成的安排：不是每条回答都恰好和一轮更新同时结束。</p>
</div>
</div>
</div>
</section>

接着把它跟前面学的系统和推理连起来。训练难，推理也难，强化学习恰好把两件事合到一起。还有些麻烦，你没真去做时可能想不到。

想象你在并行生成一批答案，偏偏有一道题特别难，比如黎曼猜想。模型还在那儿勤勤恳恳地写，思维链已经长得吓人。要是朴素地整批等齐，其他人都干吗呢？等这一条结束，才好进入下一个阶段。你要截断它？送去另一台机器？每个看起来很底层的选择都得有人做。

生成一次，训练一轮，再生成，再训练。要么分出一批机器专门生成、另一批专门训练，要么在同一批机器上不断切换框架。两种都不便宜。还有一笔难算的账：刚生成就更新，数学上干净，训练动态也比较省心。等你们自己试了，很快会开始不甘心，机器利用率怎么这么低？

要是这批轨迹能多用几次，我就可以让生成和计算重叠起来，做很多巧妙的调度。于是开始复用。麻烦也来了：采样的那一版，渐渐不是正在训练的这一版了。离策略的问题可能把训练弄得不再稳定。你从系统里省下的，可能又在优化上花回去。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 先找蓝色训练侧，再找绿色生成侧"><img src="assets/slides/cs336-16-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：先找蓝色训练侧，再找绿色生成侧。蓝侧是 Megatron，绿侧是 vLLM。" /></figure>
<span lang="en">Kimi’s hybrid deployment</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3250" title="从 54:10 打开原片（新标签页，原站可能有声音）" aria-label="从 54:10 打开原片（新标签页，原站可能有声音）"><time>54:10</time></a></span></div></header>
<div>
<h4 id="p46-title">先找蓝色训练侧，再找绿色生成侧</h4>
<p>蓝侧是 Megatron，绿侧是 vLLM。中间要把策略权重交给生成端，还要协调显存什么时候让出来。把两套框架画在同一张图上，不代表两份大模型随时都能同时占满同一台机器。</p>
</div>
</div>
</div>
</section>

现在许多报告里会专门讲这套基础设施。看左边蓝框、右边绿框，要有办法把训练得到的权重送进推理端，两边要紧密协调。生成忙的时候训练这边可能闲着，所以有时还会共用机器。这就是强化学习会牵出那么多复杂系统工作的原因。

### 54:19–55:42　只学成功答案，能不能绕开强化学习？

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 两条曲线不必同时加速"><img src="assets/slides/cs336-16-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：两条曲线不必同时加速。这组小模型实验只用数学数据。" /></figure>
<span lang="en">Scaling on math tasks</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3260" title="从 54:20 打开原片（新标签页，原站可能有声音）" aria-label="从 54:20 打开原片（新标签页，原站可能有声音）"><time>54:20</time></a></span></div></header>
<div>
<h4 id="p47-title">两条曲线不必同时加速</h4>
<p>这组小模型实验只用数学数据。每个小图都要把成绩和生成长度分开读。特别看 OmniMath：一段时间里，成绩继续升，长度没有按相同幅度增长。</p>
</div>
</div>
</div>
</section>

前面提过 Kimi 和 o1 的比较。这里更有意思的是训练往前走，推理能变长，成绩也上去，可并不是无限堆词元。比如 OmniMath，我觉得就很说明问题。没多想那么久，成绩仍在提高。也许长度控制开始发挥作用了。这是我的一种解释。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 把每一格里的橙线和蓝线放在一起看"><img src="assets/slides/cs336-16-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：把每一格里的橙线和蓝线放在一起看。专家迭代让模型再生成，筛出成功的解答加以模仿。" /></figure>
<span lang="en">RL versus expert iteration</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）" aria-label="从 55:00 打开原片（新标签页，原站可能有声音）"><time>55:00</time></a></span></div></header>
<div>
<h4 id="p48-title">把每一格里的橙线和蓝线放在一起看</h4>
<p>专家迭代让模型再生成，筛出成功的解答加以模仿。图中橙色是报告的强化学习方法，蓝色是专家迭代。要比较的是这些设置下的趋势，不是每个时点都严格更高。</p>
</div>
</div>
</div>
</section>

最后再问一遍：真的要做带负向更新的强化学习吗？只把正确答案捡回来继续训练，这叫专家迭代，以前不少工作里很有效。如果你的训练特别不稳，甚至可能宁可先用它。可 Kimi 展示的大规模比较里，橙线总体压过蓝线。按这组结果，想把能挤的性能都挤出来，恐怕还是绕不过强化学习。

我停一停。关于 Kimi 还有问题吗？接下来就到三份报告中的最后一份，Qwen3。……好。

> **55:10–55:20**　这里字幕写成 `Kimi K1`；第 39 页以来的报告标题是 Kimi K1.5。这次比较按同一案例理解，不另立新版本。

## Qwen3：同一套权重能不能选快答或者慢想？

### 55:42–57:05　先读完整训练路线，再数用了几道题

最后是 Qwen3，还有那个名字越来越难记的代码模型。Qwen3 发得晚一些，不过规模和数据方面的结果很有意思。它后面那份代码模型报告，对如何训练会行动的智能体写得特别具体。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 比较的是多个大小和版本，不是一条时间曲线"><img src="assets/slides/cs336-16-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：比较的是多个大小和版本，不是一条时间曲线。表中数学题、编程任务和开放式评判各占一行，列里既有 Qwen3 的不同大小，也有同期或较早的其他系统。" /></figure>
<span lang="en">Qwen3</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）" aria-label="从 56:00 打开原片（新标签页，原站可能有声音）"><time>56:00</time></a></span></div></header>
<div>
<h4 id="p49-title">比较的是多个大小和版本，不是一条时间曲线</h4>
<p>表中数学题、编程任务和开放式评判各占一行，列里既有 Qwen3 的不同大小，也有同期或较早的其他系统。发布时间不同，并不是控制了其他条件才换一种算法。</p>
</div>
</div>
</div>
</section>

> **55:42–56:06**　开头两次说到代码模型时，字幕写 `Qwen 3.5-Next-Coder`。讲者到 61:10 后主动纠正词序，第 55 页标题和后文均为 Qwen3-Coder-Next。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 上半是旗舰模型的四段训练，下半换了学生"><img src="assets/slides/cs336-16-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：上半是旗舰模型的四段训练，下半换了学生。沿箭头看，长思维链冷启动之后是推理强化学习，再做思考模式融合和通用强化学习。" /></figure>
<span lang="en">Qwen3 post-training pipeline</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3410" title="从 56:50 打开原片（新标签页，原站可能有声音）" aria-label="从 56:50 打开原片（新标签页，原站可能有声音）"><time>56:50</time></a></span></div></header>
<div>
<h4 id="p50-title">上半是旗舰模型的四段训练，下半换了学生</h4>
<p>沿箭头看，长思维链冷启动之后是推理强化学习，再做思考模式融合和通用强化学习。下方另一个基座接收强模型的蒸馏信号，并不是旗舰模型依次缩掉参数。</p>
</div>
</div>
</div>
</section>

和 DeepSeek 一样，这份报告把各部分怎样组合说得很清楚。基座先做 SFT，再做推理强化学习。中间多出一个思考模式融合，等一下细说。接着是偏好训练，得到可以交付的模型。可服务端未必愿意直接部署这么大的模型，还会蒸馏出更小的版本。想在脑子里留一幅像样的现代开放模型训练路线图，用这张就很不错。

### 57:05–58:08　“四千道题”是哪一段的数字？

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 3,995 数的是这一段的训练题"><img src="assets/slides/cs336-16-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：3,995 数的是这一段的训练题。按多次作答的结果筛难度，去掉不必展开推理也会的题，排除太像验证集的题，再检查示范有没有猜对的成分。" /></figure>
<span lang="en">SFT and reasoning RL</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3430" title="从 57:10 打开原片（新标签页，原站可能有声音）" aria-label="从 57:10 打开原片（新标签页，原站可能有声音）"><time>57:10</time></a></span></div></header>
<div>
<h4 id="p51-title">3,995 数的是这一段的训练题</h4>
<p>按多次作答的结果筛难度，去掉不必展开推理也会的题，排除太像验证集的题，再检查示范有没有猜对的成分。最后一行才是这一步 GRPO 用的题数，不是生成回答数。</p>
</div>
</div>
</div>
</section>

走到这儿已经能认出好多熟悉的办法。Kimi 和 DeepSeek 的做法，他们挑了不少过来。筛难度能省计算。根本不用推理链就会的题，不适合拿来练思考；和验证集很像的，要尽量去掉，减轻污染。参考推理链的质量还会让人看一遍。最让我意外的，可能是他们做这一段 RL 真的只用了大约四千道题。其余流程都做对了，靠这点题也能走得很远。

### 58:08–60:00　同一个模型，中途让它收笔

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 标签切换和中途结束是两种操作"><img src="assets/slides/cs336-16-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：标签切换和中途结束是两种操作。上表左列保留思考内容，右列让思考区域留空；用户输入也有模式标记。" /></figure>
<span lang="en">Thinking mode fusion</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3550" title="从 59:10 打开原片（新标签页，原站可能有声音）" aria-label="从 59:10 打开原片（新标签页，原站可能有声音）"><time>59:10</time></a></span></div></header>
<div>
<h4 id="p52-title">标签切换和中途结束是两种操作</h4>
<p>上表左列保留思考内容，右列让思考区域留空；用户输入也有模式标记。下方做法是在预算用完时插入停止思考的提示，让它根据已经写出的内容继续答题。引文说没有专门为这种提前停止再训练一次。</p>
</div>
</div>
</div>
</section>

接下来才是这版 Qwen3 自己特别有意思的部分，其中有些设计后来可能又拿掉了。把有推理和没有推理的数据加上标记，混在一起训练，同一套参数就既可以长思考，也可以即时回答。以前不少场合是分成两个模型的，连 OpenAI 也有过这种情况。

还有一点我觉得很妙。它已经在想了，你可以在中途添一段特定字符串，让它马上结束推理，转去回答刚才的问题。像 ChatGPT 这样的界面里，也能看到让它别再想、直接给答案的操作。界面长得像，不代表我们知道背后实现完全相同。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 在同一个横坐标上比较蓝线和红虚线"><img src="assets/slides/cs336-16-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：在同一个横坐标上比较蓝线和红虚线。蓝线对应可变的思考预算，红虚线是直接回答模式。" /></figure>
<span lang="en">Test-time scaling</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3560" title="从 59:20 打开原片（新标签页，原站可能有声音）" aria-label="从 59:20 打开原片（新标签页，原站可能有声音）"><time>59:20</time></a></span></div></header>
<div>
<h4 id="p53-title">在同一个横坐标上比较蓝线和红虚线</h4>
<p>蓝线对应可变的思考预算，红虚线是直接回答模式。上方两图是两年 AIME，下方是 LiveCodeBench 和 GPQA Diamond。这里的预算以千词元为单位，长度轴和上面训练流程里的步数无关。</p>
</div>
</div>
</div>
</section>

你可以用这个办法一点点改它的思考预算。奇怪的是，分数退得相当平缓。想想看，预算小的时候你可能正好截在它想了一半的地方，它居然还能接着给出相当像样的回答。展示的这些数学、编程任务上，即使只分一点点推理预算，思考模式一般也比即时回答强。后者更像我们熟悉的指令微调加 RLHF。

### 60:00–61:10　哪些成绩涨了，哪些又退回去了？

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 先固定思考模式，横向读第 2、3、4 阶段"><img src="assets/slides/cs336-16-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：先固定思考模式，横向读第 2、3、4 阶段。从推理 RL 到模式融合，再到通用 RL，Arena-Hard 一行是 86.8、89.4、93.8；AIME’24 是 83.8、81.9、81.4；LiveCodeBench v5 是 68.4、67.2、65.7。" /></figure>
<span lang="en">Contributions of the stages</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）" aria-label="从 60:00 打开原片（新标签页，原站可能有声音）"><time>60:00</time></a></span></div></header>
<div>
<h4 id="p54-title">先固定思考模式，横向读第 2、3、4 阶段</h4>
<p>从推理 RL 到模式融合，再到通用 RL，Arena-Hard 一行是 86.8、89.4、93.8；AIME’24 是 83.8、81.9、81.4；LiveCodeBench v5 是 68.4、67.2、65.7。不要中途换到非思考列。</p>
</div>
</div>
</div>
</section>

报告还把不同阶段的贡献列给大家看了。Arena-Hard、CounterFactQA 这类偏通用的任务，接上后续训练后提升明显。可是混进非思考的部分以后，数学和代码有一点回落。幅度看上去并不吓人。

可如果你就是想把思考模式最后一点性能也拿到，也许就接受不了这个损失。我印象里，后来一些版本，可能是 Qwen3.5 里的部分模型，又把原来这种混合模式拆开了。这里讲的是我对后续发布的印象，并不是表里直接给出的结论。

## 会用工具以后，答题的边界在哪里？

### 61:10–63:50　训练智能体之前，先让它看得懂工作现场

最后要讲的这份报告——抱歉，刚才我把两个词说反了。是 Coder-Next，不是 Next-Coder。要了解智能体，外面怎么套执行框架当然还有许多事可讲。可要问模型本身怎么练成这样，我很推荐去读这份 Qwen3-Coder-Next 的报告。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 先区分基座、后训练模型和外面的执行框架"><img src="assets/slides/cs336-16-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：先区分基座、后训练模型和外面的执行框架。这一页给出代码模型报告的标题。" /></figure>
<span lang="en">Qwen3-Coder-Next</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a></span></div></header>
<div>
<h4 id="p55-title">先区分基座、后训练模型和外面的执行框架</h4>
<p>这一页给出代码模型报告的标题。模型建在 Qwen3-Next 之上；能读哪些文件、能调哪些工具、什么时候停，还受外面那层程序控制。</p>
</div>
</div>
</div>
</section>

智能体后训练没有突然冒出一种全新的“智能体训练算法”。这门课说过很多遍了，数据才是要紧的东西。要做训练，先把数据凑起来。这里有两个层次。第一层是许多能力不能全都拖到最后才塞进去，得早点起步。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 从单个文件扩展到一整个仓库"><img src="assets/slides/cs336-16-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：从单个文件扩展到一整个仓库。第一行约 6,000 亿词元对应仓库级长上下文材料。" /></figure>
<span lang="en">Mid-training for coding</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）" aria-label="从 62:00 打开原片（新标签页，原站可能有声音）"><time>62:00</time></a></span></div></header>
<div>
<h4 id="p56-title">从单个文件扩展到一整个仓库</h4>
<p>第一行约 6,000 亿词元对应仓库级长上下文材料。合并请求配检索上下文、图文网页中的代码、合成问答和实际操作轨迹各有作用。底下还单列指令跟随和中间填空。</p>
</div>
</div>
</div>
</section>

他们在中间训练上花了很大功夫。比如把一个仓库里的许多文件接成长文本。以后智能体真干活，一条很长的记录里可能就有它打开过的一大堆文件，所以这种很像预训练的数据特别有用。

再比如拿到一个合并请求，光看改动可能看不懂，就用检索增强的办法把当时仓库里可能有帮助的背景找出来，构成上下文。网页也能用，先自动找出同时有文字和代码的文档，再用语言模型把原来的 HTML 整理成便于阅读的 Markdown。

还有合成数据。找跟编程有关的网页，让模型围绕其中的代码提问、回答；或者把公开可用的编程智能体放进待会儿要说的环境里真跑一趟，把行动轨迹也送进中间训练。再加上指令跟随和中间填空。写代码时，给定前后两段让你补中间，这个能力很实用。办法本身不神奇，特别的是他们把收集工作做得很深。

### 63:50–65:34　先分出四个专家，再把本事教回一个模型

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 这是四个独立训练方向，不是一次前向的四个路由"><img src="assets/slides/cs336-16-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：这是四个独立训练方向，不是一次前向的四个路由。左侧共用中间训练过的起点。" /></figure>
<span lang="en">Four expert models</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3890" title="从 64:50 打开原片（新标签页，原站可能有声音）" aria-label="从 64:50 打开原片（新标签页，原站可能有声音）"><time>64:50</time></a></span></div></header>
<div>
<h4 id="p57-title">这是四个独立训练方向，不是一次前向的四个路由</h4>
<p>左侧共用中间训练过的起点。网页开发、用户体验、单轮编程问答、软件工程分别训练，右侧通过蒸馏汇入一个学生。中间不是把四份参数直接求均值。</p>
</div>
</div>
</div>
</section>

下面这步我在前沿模型的报告里倒不常见。从中间训练完的 Qwen3-Next 出发，分开去练几种与写代码相关的本事，最后有了四个专家，再把它们蒸馏回同一个模型。为什么这么干，我也只能猜。

最接近的例子也许是 DeepSeek-V3，还是 V3.5？不对，也许是 3.2。我想到的是他们用专门的模型整理和处理数据，再供完整训练使用。这里练成不同的任务专家、再蒸馏回来，并不完全相同。反倒让我想起学术里那些分支出去各自训练、再合起来的工作，像 branch-train-merge。相似的是组织方式，合并手段不一定相同。

> **64:26–64:34**　讲者在 V3、V3.5、V3.2 之间反复改口，未确定类比所指的版本。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 三个专家吃到的监督不同"><img src="assets/slides/cs336-16-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：三个专家吃到的监督不同。网页端先借视觉语言模型和操作检查筛出可用代码；用户体验方向接触多种工具格式；问答方向增加单轮生成代码的训练资料。" /></figure>
<span lang="en">Web development, UX and QA</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）" aria-label="从 65:00 打开原片（新标签页，原站可能有声音）"><time>65:00</time></a></span></div></header>
<div>
<h4 id="p58-title">三个专家吃到的监督不同</h4>
<p>网页端先借视觉语言模型和操作检查筛出可用代码；用户体验方向接触多种工具格式；问答方向增加单轮生成代码的训练资料。软件工程专家的环境另列在下一页。</p>
</div>
</div>
</div>
</section>

每位专家都有自己的一套子任务，分别用 SFT、强化学习或者两者结合去训练。网页开发那边，要先想办法检查网页代码是不是真的能用，再拿来做 SFT。用户体验那边要能适应各种工具格式。问答这边更像单轮代码生成，给它更多合成例子。最费事、对我们也可能最有意思的，是软件工程那一支。

### 65:34–69:11　奖励突然跳高，会不会是它找到了现成答案？

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="英文课件第 59 页 · 从仓库变成能反复打分的任务"><img src="assets/slides/cs336-16-p59.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 59：从仓库变成能反复打分的任务。这张图从收集仓库、筛选代码走到构造并检验问题，再生成一条任务。" /></figure>
<span lang="en">Building software engineering environments</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a></span></div></header>
<div>
<h4 id="p59-title">从仓库变成能反复打分的任务</h4>
<p>这张图从收集仓库、筛选代码走到构造并检验问题，再生成一条任务。要有能运行的环境，还要知道什么现象说明错误被修正。课件标的是约 80 万个此类任务，并非 80 万个真实独立仓库。</p>
</div>
</div>
</div>
</section>

SWE-bench 是大家常用的标尺。他们想要类似的东西，但规模要大得多。于是从 GitHub 仓库出发，自动构造大量问题，让模型在这样的环境里实际行动，然后做强化学习。能看到分数提高，不太意外。

> **65:44–65:52**　字幕近似写成 `three benches`、`three bench`。第 59、60 页的标注和软件工程任务语境都指向 SWE-bench。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="英文课件第 60 页 · 先比上面两张曲线，再去看下面单独的表"><img src="assets/slides/cs336-16-p60.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 60：先比上面两张曲线，再去看下面单独的表。上排左图有限制，右图缺少相应阻断，后者突然冲到 84.6，图注把跃升和接触到答案信息联系起来。" /></figure>
<span lang="en">Agent RL and reward hacking</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=4030" title="从 67:10 打开原片（新标签页，原站可能有声音）" aria-label="从 67:10 打开原片（新标签页，原站可能有声音）"><time>67:10</time></a></span></div></header>
<div>
<h4 id="p60-title">先比上面两张曲线，再去看下面单独的表</h4>
<p>上排左图有限制，右图缺少相应阻断，后者突然冲到 84.6，图注把跃升和接触到答案信息联系起来。下表是另一项比较：同一个 80A3 模型，在 SWE-Agent、MiniSWE-Agent 和 OpenHands 下分别是 70.6、71.1、71.3。</p>
</div>
</div>
</div>
</section>

这件事和我们一开始的出发点直接相关。为什么敢往 RL 里一直加算力？因为相信奖励很难钻空子。一旦这个假设失败，越训练，它越能找到你意料之外的取巧方式。

想象你给它一个代码仓库里的旧问题。如果它能看到后来发生了什么，未来的改动里可能就有现成修复。它不必学会定位这个问题，也能拿到高分。所以环境专门限制它接触这类历史信息。再看右图，本来是慢慢学、慢慢涨，忽然冒出一个特别漂亮的跃升。你可能以为能力涌现了，回去看才发现，模型学会了取得本来不该看到的解答。

只告诉它别做某一个动作，有时也不够。同样的信息可能从别的接口回来。真正得保护的是不该拿到的东西，而不只是提示里点过名的那个动作。RLVR 到底有多可靠，最后看你给它的奖励和环境有多可靠。

我再插一句亲身经历。我和一个学生试着把强化学习放进 Lean 那种能形式化核验证明的环境。当时想得很天真，这么多人做了这么久，编译器总该足够牢靠了吧？可我们碰到过，在某些模式下，不该通过的东西也通过了。所谓“可验证”，比乍一想难得多。

> **67:41–68:18**　这是讲者对一次项目经历的描述。课堂没有给出足以区分命题、环境、调用模式和内核原因的证据，不能据此认定某个具体内核缺陷。

回到这些仓库。把环境大规模建起来，持续训练，分数也确实能稳步改善。最后一个每次只激活约 30 亿参数的模型，SWE-bench 上能做到约 70.6%，相当不错。注意说的是激活量，并非总参数只有 30 亿。

转念一想，在自己一直练的这类环境上做得好，其实是应该预期的。能推广到这套验证集当然好，但拿成绩作比较还得小心。在这个专门任务上很强，不等于换到更广的世界也能泛化。

### 69:11–70:24　再看一眼开场的那个限制

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="英文课件第 61 页 · 把算法名字遮住，先检查奖励"><img src="assets/slides/cs336-16-p61.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 61：把算法名字遮住，先检查奖励。从过度优化的限制出发，在较窄的任务里寻找更可靠的结果判断。" /></figure>
<span lang="en">Recap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_16.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=dIFAi87Ws4E&amp;t=4210" title="从 70:10 打开原片（新标签页，原站可能有声音）" aria-label="从 70:10 打开原片（新标签页，原站可能有声音）"><time>70:10</time></a></span></div></header>
<div>
<h4 id="p61-title">把算法名字遮住，先检查奖励</h4>
<p>从过度优化的限制出发，在较窄的任务里寻找更可靠的结果判断。GRPO 让试验变简单，却还有两个分母等问题。R1、Kimi、Qwen 给的是不同的可行组合。</p>
</div>
</div>
</div>
</section>

今天就讲这些。RLHF 和 RLVR 做的事其实很像。我们想要的是更难被利用的反馈，有了它，才有理由加大强化学习的计算量，让系统继续变好。至少对研究者来说，GRPO 在这里帮了很大的忙。希望你们熟悉它的函数形式，知道更新到底怎么走，就像熟悉预训练损失一样。

现在已经有许多人知道怎么做 RLVR。等你们自己试时会发现，强化学习还是很嘈杂，对细节挺敏感，时常让人头疼。可和以前在那些棘手环境里从头调 PPO 比起来，它也许比想象中顺手得多。趁下课前再停一下，有没有最后的问题？

## 最后的五组问答

<div id="mode-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 70:24–71:16　开关切的是提示，还是两套模型？

**同学：** 开启或关闭思考时，底下还是同一套模型吗？是提示在起作用，还是后端分别调用了不同的模型？

**讲者：** 这正是[刚才那种融合](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p52)有意思的地方。真的是同一个模型，一个很短的提示标记，就能让它在长推理和几乎不展开推理之间切换。只在 API 里做个选项，分给两个模型，那倒不难。让两种行为共存于同一套参数里才是重点。

**同学追问：** 也就是说，自己在提示里加一点东西，就能选要不要让它展开推理？

**讲者：** 对。这个例子的控制机制就在提示里，不必到 API 或服务那层去换模型。

> 70:30.100–70:33.140 和 71:02.030–71:03.990 各有缺词。70:48–70:53 的 `no coat` 按语境是几乎没有 CoT，不是另一个模式名。

<div id="mid-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 71:16–72:49　中间训练缺了正确示范，后面是不是永远采不到？

**同学：** 中间训练放进去的格式，对后面 RLVR 能学到什么，影响有多大？再往前推一步，要是中间训练没放对数据，是不是强化学习根本采不出一个正确答案，也就学不到？

**讲者：** 这里有不少要看实验细节的地方。我没法给你一句放之四海而皆准的“不这样就一定不行”。预训练和监督微调已经承担了很大一部分工作。预训练完全没见过代码，那当然麻烦，你得找个地方补课。

翻回[中间训练那页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p56)。假如预训练本来就很杂，文字夹代码的文档读过，GitHub 的内容也看了不少，这里再加上这些材料当然好，但未必是生死线。因为后面还会做 SFT，把起点推到偶尔能解出来、能让强化学习收到一点正反馈的位置。

不做 SFT 是另一种难度。我们这里说的常见流程，在进入 RL 以前通常多少会先做一些微调；希望预训练又有足够覆盖，能迁移一点过来。中间训练可以帮你把泛化做得好些，却未必总是成与不成的分界。

> 72:10、72:40 和 72:50 的抽样又见第 56 页。这里谈能否获得起始信号，没有给出一个适用于所有基座的充分条件。

<div id="experts-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 72:49–73:47　几个专家最后怎样教同一个学生？

**同学：** 前面练出了多个专门模型，最后还要回到单个模型。这步蒸馏具体怎么组织？要设计一套混合办法吗？

**讲者：** 是的。起码得定下来，给专家哪些提示，让它们提供什么样的示范，再让最终模型来学。我能理解[拆成四路](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p57)的一些好处。不同团队各管一位专家，安排工作容易；算力足够，最后收拢也许不难。

可要是你本来就有所有训练目标，一般也会想，何不全放进一个大的训练循环里，一套目标一起跑？那就不必再处理额外的蒸馏复杂性了。

> 开头 72:49.500–72:53.520 有不可辨部分。回答没有给具体混合比例、选教师规则或蒸馏损失。

<div id="context-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 73:47–74:40　长思维链和长上下文，是同一项训练吗？

**同学：** 练长推理的那一步，也放在中间训练里吗？

**讲者：** R1 和 Kimi 里都有长思维链 SFT。按通常的叫法，这一步本身不算中间训练。不过事情有点微妙。扩展上下文窗口的时候，确实也有人用像长思维链那样的材料。

我今天完全没来得及谈长上下文扩展，有点可惜。它经常是单列的一段，放在 RLHF 等后续步骤之前，用手头够长的数据把能处理的上下文拉长。书、代码、合成文本常常混起来用，原因很简单，这几样够长。

> 73:56–74:05 的字幕作 `Kimi K5.1`，与前面的 K1.5 不一致，保留为疑词，不据此补出另一份报告。

<div id="domains-qa" tabindex="-1" style="scroll-margin-top:5rem"></div>

### 74:40–75:38　数学、化学等领域一起练，还是依次练？

**同学：** 就现在这张图来说，如果有数学、化学，还有很多别的领域，是放在同一次强化学习里一起做，还是排着顺序做？如果是顺序做，怎么避免把前面学到的东西忘了？

**讲者：** 最接近这个问题的回答，可能就是前面这类[分阶段的图](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p50)。这里主要是按推理与非推理来切。推理问题放进同一个大类，在第二阶段处理。非推理的问题，比如和人对话的风格，更多放到后面的 RLHF，图上是第四阶段。

> 74:43.640–74:45.500 有缺词。这里回答了图里如何分阶段，没给每个学科到底怎么排，也没有给出防止遗忘的方法。

### 75:38–75:45　下课

好，谢谢大家。下周见。

75:42.330–75:45.080 是字幕的掌声标记。75:45.080 到单片结尾 75:50.000 无本轨字幕。

## 哪些时段只能定位到字幕空隙？

小节按英文字幕的发言边界定位到秒，便于在原片中找前后文。首尾的无字幕区间已在开场和收尾标明。下列是片中超过 2 秒的全部空隙；前后话题能定位，空隙里有没有声音、有没有没录进去的问题，单凭文字不能判定。

| 字幕止点–下一条起点 | 相邻话题 |
| --- | --- |
| 16:59.640–17:05.940 | 问大家是否理解组内比较，随后继续 |
| 20:45.720–20:48.153 | 什么样的优势合格，转到基线定理 |
| 26:28.220–26:32.500 | 邀请提问，转入 R1 |
| 46:23.250–46:25.870 | 从平方替代目标转向长度 |
| 55:37.140–55:40.140 | Kimi 结束，转入 Qwen3 |
| 57:03.050–57:05.840 | 从完整流程转向训练题筛选 |
| 59:58.020–60:00.840 | 从思考预算转向各阶段的成绩 |
| 72:44.840–72:48.540 | 中间训练的回答结束，下一问是专家蒸馏 |
| 75:34.130–75:38.850 | 多领域问答结束，接着致谢 |

三处连续标有不可辨文字的学生字幕，分别是 38:25.370–38:30.510、38:30.510–38:36.830、38:36.830–38:40.510。其他缺词与名称疑点就近标在发言旁。要对照同一道题的具体更新，见[笔记的组内比较](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=group-score)；要区分课上截取的公式和两份论文，见[原式对读](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)。

## 来源与使用范围

- **课堂**　[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，课表列 Tatsunori Hashimoto，5 月 20 日。Stanford Online 于 5 月 27 日发布 *Lecture 16: Post-Training – RLVR*，视频 ID `dIFAi87Ws4E`。以单片 75:50 为准，不采用播放列表的 75:51。按本片 en-US 字幕逐段整理、合并口头重复，选用的非自动字幕分类不代表逐音校订。问答缺词依据可辨部分和讲者复述处理，未核音。
- **原页**　[课程官网 PDF](https://cs336.stanford.edu/lectures/lecture_16.pdf) 与[课程仓库固定版](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_16.pdf) 的 SHA-256 一致。后者是 2026 年 9 月 12 日的学期后快照。课件内的表、论文和实现节选归各作者；译注解释图中位置与读法，不把课堂展示当作对整项工程的独立验证。
- **预览**　按 YouTube 官方 320 × 180 预览每 10 秒抽样，对照各物理页选取代表画面。第 10 页未找到可辨的对应预览；短暂切换、分步出现、回翻和拍摄讲台都可能影响对照。讲义渲染图不是视频截图，抽样时间不是首次出现时刻，也不代表逐帧观看。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。正文为中文译述与读图说明，不是逐字译本。技术报告的课堂说法保留在其当时语境，另见[DeepSeekMath v3 与 DeepSeek-R1 v2 精读](#/c/stanford-cs336-2026/lec/lec16?v=materials)。
