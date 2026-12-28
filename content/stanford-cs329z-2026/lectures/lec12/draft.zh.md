---
source: John Yang · Stanford CS329Z · Fall 2026 · 11 月 2 日 · Data Selection & Quality
video: Stanford Online · y2cwbmOy12U · 1:14:57
license: 原讲、英文课件与论文归各自作者。中文为独立逐段译述与读图说明；未获整套公开转载许可，在线原页由浏览器从斯坦福官网载入。
status: 小节按讲述划分，卡片定位原片可辨画面；极短画面另外写出采样时刻，回放链接取整数秒。卡片内含课件解读、论文核读，卡片外为课堂与明确标出的补充。问答缺词不补作引语，风险案例只述防守。
---

# 数据选择与标注质量 · 课堂译述

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:rgb(var(--surface-2) / .75); color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:1.1em 1.25em}
.rag-pair {display:grid; grid-template-columns:55% minmax(0,1fr); gap:1.5rem; align-items:center}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:normal}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; font-size:14px; color:rgb(var(--ink-2)); margin-top:.25rem}
.reading .rag-pair .study-figure.art {margin:0}
.rag-pair .figure-open img {width:100%}
.rag-pair header:has(.art) > span {display:none}
.rag-pair:not(:has(.art)) {grid-template-columns:28% minmax(0,1fr); align-items:start}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
@media (max-width:640px) {
.rag-ppt .slide-copy {padding:1em}
.rag-ppt .rag-pair {grid-template-columns:minmax(0,1fr); gap:.75rem}
.rag-pair header {overflow-wrap:anywhere}
}
</style>

## 训练团队拿到一堆数据之后

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–01:57　上周已经能造数据了，今天还缺什么？</h3>

> **画面**　Stanford Engineering 字标之后切到讲台。先看到投影里一行期中提醒，再短暂插入标题，随后是回顾页。课件依照录像出现的顺序排，不强行把封面放到最前面。

今天再用一节课，接着上次的问题往下讲。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 开课时的提醒"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 2：Announcements。开课时的提醒" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p02-title">开课时的提醒</h4>
<p>第二次作业已发布：课件写任务 11 月 23 日到期、互评 12 月 2 日到期；口试报名已迟，请尽快补报；期中演示和报告在本周五（11 月 6 日）截止。</p>
</div>
</div>
<p><strong>版本：</strong>秋季官网的截止日表把互评列为 12 月 5 日。这里保留课件原日期，不用录像里的旧提醒代替当季通知。开场只见投影下半部，没有听写成讲师逐项宣读。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>00:05.2 起见投影底行，未见整页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 把选择的对象说清楚"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 1：Data Selection &amp; Quality。把选择的对象说清楚" /></figure>
<span lang="en">Data Selection &amp; Quality</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><time class="recording">00:14</time></div></header>
<div>
<h4 id="p01-title">把选择的对象说清楚</h4>
<p>课程名是“智能体工程”。封面列出三位教师 Diyi Yang、Michael Ryan、John Yang。本讲由 John Yang 主讲，主题是训练数据的选择和质量。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>00:13.5 全屏插入标题；稍早已见第 2 页投影。</p>
</div>
</section>

Michael 前面花了很多时间带大家搭智能体：语言模型放在哪儿，外面配什么运行框架，怎样优化，怎样用记忆，多个智能体怎样合作。上一次我们转了方向。不再问怎么在语言模型外面包一层工具调用，而是问，**里面的语言模型本身能不能变得更好？** 这个方向还要讲今天这一节。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 不只有文本，还有练习的世界"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 3：Recap: Lecture 10。不只有文本，还有练习的世界" /></figure>
<span lang="en">Recap: Lecture 10</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">00:17</time></div></header>
<div>
<h4 id="p03-title">不只有文本，还有练习的世界</h4>
<p>智能体要有任务、环境和轨迹。真人演示接近真实使用，贵且难扩张；能从代码、教程、视频中挖出行为记录，也能让模型合成步骤、构造任务。</p>
</div>
</div>
<p>模拟器能让模型反复练习，也会把自身的错误教给模型。训练数据还可能无意中教会它迎合奖励，或只会在某一套运行框架下做事。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>00:16.45 先见第 4–6 项，00:30 可读整页。</p>
</div>
</section>

上次我们看了不少造数据的流水线。先把两个词找回来。轨迹是一份示范，告诉你别人是怎么做的。环境更像游乐场：给一个开放的目标，至于采取哪套策略、走哪几步，可以自己试。过程上未必有很多指导，更多时候要到最后，看结果再给奖。

我们既谈过编程智能体，也谈过网页和电脑操作。请人标怎么样？让模型替人干，怎样才知道它判断得准？模型当裁判，后面还有一讲。现在先假设，造数据这件事已经让你得到了很大一批候选。

<h3 id="objective" tabindex="-1"><time class="recording">01:57</time>–05:19　十万道题只能练一万道，最好的是什么意思？</h3>

假设你负责一个训练团队。网页、写代码、操作电脑的环境都已经有了。是把它们统统喂进去，就可以收工了吗？恰恰相反。接下来才是数据质量和使用效率的问题。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 一堆数据，三项决定"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 4：Roadmap · Tasks, trajectories, scale。一堆数据，三项决定" /></figure>
<span lang="en">Roadmap · Tasks, trajectories, scale</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">02:04</time></div></header>
<div>
<h4 id="p04-title">一堆数据，三项决定</h4>
<p>议程给动机留 10 分钟，选任务 25 分钟，选示范 15 分钟，讨论数量和质量 25 分钟，收束 5 分钟。那是备课计划，并非这段剪辑的实际时间。</p>
</div>
</div>
<p>第一问决定<strong>让它练什么</strong>，第二问决定<strong>让它跟着谁学、学哪几步</strong>，第三问才是在给定预算下多收还是精选。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>02:03.3 可辨提要框，02:32 全屏。</p>
</div>
</section>

先说为什么要细看，再讲过去这一两年后训练里反复出现的三个问题。

第一，选任务。我会把“题”和“环境”交替着说。比如用 SWE-smith 这样的办法，假设能造十万个环境，算力却只够练一万个。要排前一万，先告诉我：你想在 Python 上做得好，还是要它精通某一个仓库？有没有哪种解题习惯，你不愿意让模型带到真实用户面前？这些目标不同，排法也会不同。

第二，选轨迹。看论文时心里要挂一块牌子：作者正在拿一批任务让当前模型做 RL，还是先挑环境、请强教师跑出示范，再拿记录给学生做 SFT？有时前半段做的事情看上去一模一样，最后训练对象却换了。要是跟丢了，随时打断我。

第三，多练一些不总是更好吗？大方向上我同意。可我更愿意说，在不牺牲质量的前提下，多一些有好处。只说“数量压倒质量”，漏掉了很要紧的条件。

<h3 id="cwm" tabindex="-1"><time class="recording">05:19</time>–07:57　如果只留下做成的，会丢掉什么？</h3>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 为什么还要费力筛选？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 5：Motivation。为什么还要费力筛选？" /></figure>
<span lang="en">Motivation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">05:24</time></div></header>
<div>
<h4 id="p05-title">为什么还要费力筛选？</h4>
<p>先看生成变便宜之后的新问题：训练预算跟不上候选池增长时，你按什么标准把一个样本留下来？</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>05:20 后镜头里只剩页脚，05:23.4 才能认出本页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 便宜的是生成，昂贵的是判断"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 6：Make tasks + trajectories → Decide what to keep。便宜的是生成，昂贵的是判断" /></figure>
<span lang="en">Make tasks + trajectories → Decide what to keep</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">05:27</time></div></header>
<div>
<h4 id="p06-title">便宜的是生成，昂贵的是判断</h4>
<p>左图铺满候选，右图只有四格变红。空格可能有错、现在学不会，或只是和别格重复。红格是示意，不能据此定一个保留率。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>05:26.5 已见两组方格。</p>
</div>
</section>

我们上次已经有一堆题和示范了。现在要把哪些留下来，真拿去训？在前沿实验室带后训练团队的人，几乎都绕不开这个问题。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 三百万条记录里，失败也有用"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 7：CWM · Keep failures, drop near-duplicates。三百万条记录里，失败也有用" /></figure>
<span lang="en">CWM · Keep failures, drop near-duplicates</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">05:37</time></div></header>
<div>
<h4 id="p07-title">三百万条记录里，失败也有用</h4>
<p>约 3,150 个仓库、10,200 个 Docker 镜像，得到 300 万条 ForagerAgent 轨迹。先在同仓库内按动作串的 MinHash 表示去近重，要求保留者两两 Jaccard 相似度低于 0.5。</p>
</div>
</div>
<p><strong>为什么不按成功筛？</strong>CWM 这部分要学代码世界怎样响应动作。一次失败操作之后看到了什么，也是环境规律。这里说的是学世界模型用的数据，不是要求策略照做每个失败动作。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>05:36.05 讲台投影有镜像和仓库数，06:07 全屏。</p>
</div>
</section>

有篇我很喜欢的论文。要是你想一口气看完一个编程智能体从基座开始，怎样造实例、搭环境、筛选，以及训练期间要留神什么，Meta FAIR 的代码生成团队那篇 CWM 值得看。

把量级放在脑子里：大约三千个仓库、一万个 Docker 镜像，智能体往里面一跑，竟有三百万条记录可以选。一个仓库能出很多题，每道又能走出许多条路。

很自然会想到：只拿成功的去微调，不就都有好榜样了吗？请注意，你同时也做了一次没写出来的选题。能留下来多少，是由**教师会做什么**决定的。某类题教师恰好经常失手，你丢掉的不只是几次错误操作，也可能把那整类问题从学生的视野里抹掉了。后面有论文会把失败中的价值拆得更细。

<h3 id="funnel" tabindex="-1"><time class="recording">07:57</time>–10:24　任务出得没毛病，就一定有用吗？</h3>

我们把刚才三个问题画在同一个漏斗里。这不是说正确流程只有这一种。方向还在变，觉得哪一步不合理，尽管质疑。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 漏斗里换过一次计量单位"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 8：Candidate tasks → Training mix。漏斗里换过一次计量单位" /></figure>
<span lang="en">Candidate tasks → Training mix</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">07:56</time></div></header>
<div>
<h4 id="p08-title">漏斗里换过一次计量单位</h4>
<p>从上往下：候选任务 → 有效任务 → 当前可学的任务 → 实际试跑 → 留下的轨迹 → 最终训练配比。前半问能否可靠地练，后半问哪些行为值得学。</p>
</div>
</div>
<p>一次 rollout 是模型在某个起点实际走一遍。一道题能走很多遍，因此漏斗变窄表示不断做选择，不表示轨迹条数一定少于题数。</p>
</div>
</section>

第一层是有效。验收可靠不可靠，和题面说的是不是一回事？题面太含糊不好，写到把路都指完也未必好。像童话里挑那碗粥，要找恰到好处的程度。

可就算这些检查全过了，我给一道“从零写一个 NumPy”的题，让一个 4B 规模的 Qwen 来做，能指望它上来就做出吗？如果试一百次都没成功，这种靠成败作对比的训练，从哪儿拿到学习信号？所以我们还要单独问，它对**眼前这个学生**是否可学。

接下来才看试跑记录。这里顺序有点反过来。真从头训练，常常先用示范微调，再让它上场做强化学习。今天先讲环境，因为有了题，才有后面这一条条轨迹。

<h3 id="bad-signals" tabindex="-1"><time class="recording">10:24</time>–12:53　错误、空白和重复，怎么分开？</h3>

这页上周说过，大家应该眼熟，我就不再细讲。接下来的讨论，都用这两个对象来定位。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 看录像学，还是进场练？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 9：Trajectory for SFT · Environment for RL。看录像学，还是进场练？" /></figure>
<span lang="en">Trajectory for SFT · Environment for RL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">10:25</time></div></header>
<div>
<h4 id="p09-title">看录像学，还是进场练？</h4>
<p>左边是一段示范：思考、行动、观察，依据反馈再行动，直到提交。监督微调（SFT）教模型在相应上下文里预测动作。</p>
</div>
</div>
<p>右边给出任务描述、沙箱和验收器。强化学习（RL）让模型自己推理、行动、看反馈，按结果更新。环境可以反复跑出新轨迹；一份轨迹固定了当时的走法。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>讲师明确略讲这张回顾页，画面确实出现。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 三类坏信号，三种修法"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 10：Wrong, absent or redundant signal。三类坏信号，三种修法" /></figure>
<span lang="en">Wrong, absent or redundant signal</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">10:33</time></div></header>
<div>
<h4 id="p10-title">三类坏信号，三种修法</h4>
<p>判错，或把不合规的成功当正例，叫<strong>信号错</strong>；全对或全错，组内没法排优劣，叫<strong>没信号</strong>；同一种题同一种解法不断重复，叫<strong>信号冗余</strong>。</p>
</div>
</div>
<p>分别要修验收、调难度、补覆盖。把第一类问题交给难度筛选器，可能反而偏爱那些忽过忽不过的坏测试。</p>
</div>
</section>

每看一个例子，先问它说的数据“坏”在哪里。我们希望验收器可靠；希望模型试几遍，有一部分能成，但不是全部；还希望它是用我们认可的办法办成的。

**11:27–11:57 · 奖励投机。** 一道题即便写得极明确，测试也写得很好，环境若仍向模型暴露本应隔离的解答信息，过关本身就不再能证明它独立解决了问题。我们要教的是处理问题的能力。防守方得同时核对环境边界和成功过程。

再拿冗余来说。假设你要一百条示范，只挑成功的。真去读一下，常会发现题目在重复，解决方式也在重复。用 SWE-smith 来打个比方，原本跨 128 个仓库，按成功一筛，最后也许只训到四十个。那跟想覆盖 128 个仓库就离得很远了。

> **核读**　“四十个”是讲师这里给的量级例子。论文能核实的是 128 个仓库的构造范围，以及后来固定示范数、改变仓库数的实验，不能把四十当成所有成功轨迹的实测覆盖。

<h3 id="data-recipes" tabindex="-1"><time class="recording">12:53</time>–14:24　同一基座，换一批示范差多少？</h3>

这张 OpenThoughts 的图上次结束时看过。回头看一眼就行：即使横轴上花的是同一份轨迹预算，怎么选也确实能把表现拉开。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 横着看规模，竖着看配方"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 11：OpenThoughts-Agent · Fixed trace budget。横着看规模，竖着看配方" /></figure>
<span lang="en">OpenThoughts-Agent · Fixed trace budget</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">12:52</time></div></header>
<div>
<h4 id="p11-title">横着看规模，竖着看配方</h4>
<p>横轴是 SFT 数据量，从 316 到 100K，按倍数展开。纵轴为百分制表现。左图只取 SWE-bench Verified 的 100 题，中图是 Terminal-Bench 2.0，右图是论文表 1 七项的平均。</p>
</div>
</div>
<p>红、橙是 OT-Agent 的 Qwen3-32B、8B；蓝、青是相应尺寸的 Nemotron-Terminal-Corpus；紫色系列是 SERA 配不同运行框架；水平虚线是未做这一步训练的基座。比较数据配方要先固定模型大小、框架和横坐标，不能拿红线终点减去一条 8B 的起点。</p><p>同为 32B，在大样本端红线的综合分领先，终端一图里红蓝却很接近；左图中等规模的紫线还可能更高。三张图支持“数据选择会有影响”，不支持每个预算、每个环境都有同一赢家。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 小而精和多多益善，谁赢？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 12：LIMI vs. Orchard。小而精和多多益善，谁赢？" /></figure>
<span lang="en">LIMI vs. Orchard</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">13:07</time></div></header>
<div>
<h4 id="p12-title">小而精和多多益善，谁赢？</h4>
<p>LIMI 用 78 条精做示范超过一个一万条的对照；Orchard 在规模上去后发现，样本数比几种挑法之间的差别更重要。两项比较的候选池、任务和训练条件都不同。</p>
</div>
</div>
</div>
</section>

最后我们会再碰到“少是不是反而好”。上过 CS336、CS224N，或者读过指令跟随论文的同学，大概记得，早年一大类做法是拿对话去微调。假设有 WildChat 这样一个大对话库，是非要全部训一遍，还是能精挑一千条，就跟拿一万条训的结果较量？到了智能体身上也有类似主张。先停一下，有问题吗？

> **名称校读**　这里英文字幕写作 LIMI；到 1:06:45 讲师明确把早期指令微调称为 **LIMA**。一千条对应 LIMA，78 条智能体示范才是 LIMI。WildChat 是讲课时举的大库例子，并非说 LIMA 从它抽样。

## 先查题目，再查难度

<h3 id="verify-task" tabindex="-1"><time class="recording">14:24</time>–17:22　模型究竟没做对，还是没猜中？</h3>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 先选练习题"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 13：Which tasks are worth training on?。先选练习题" /></figure>
<span lang="en">Which tasks are worth training on?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">14:20</time></div></header>
<div>
<h4 id="p13-title">先选练习题</h4>
<p>本段先不看教师演示。把任务当成能启动、能重置、能打分的练习场，问它值不值得反复运行。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>标题先出现，讲师还在等提问。</p>
</div>
</section>

我们按论文一个一个拆。有时说的是写代码，有时是网页、工具使用、电脑操作。先看清具体应用，再想其中哪些经验能带到别的地方去。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 选题是个循环"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 14：A loop for task selection。选题是个循环" /></figure>
<span lang="en">A loop for task selection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">14:27</time></div></header>
<div>
<h4 id="p14-title">选题是个循环</h4>
<p>先剔除问题本身有毛病的题（SWE-bench Verified），再实际执行来验证（APIGen、CodeMidas）。选出模型有时能解、有时不能的题（DAPO、LEGO-RL），模型进步后再选或再出题（WebRL）。</p>
</div>
</div>
<p>前两关主要在问尺准不准，后两关才问人和题是否相配。把后两关固定成永久名单，课程就不会跟着学生走。</p>
</div>
</section>

上次说的是环境没收拾干净，留下了奖励上的空子。现在换个问题：即使模型老老实实答，验收有多可信？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 验收条件是从哪儿冒出来的？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 15：SWE-bench Verified · sklearn-14520。验收条件是从哪儿冒出来的？" /></figure>
<span lang="en">SWE-bench Verified · sklearn-14520</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">15:00</time></div></header>
<div>
<h4 id="p15-title">验收条件是从哪儿冒出来的？</h4>
<p>左边的 issue 只说 TF-IDF 向量器似乎不理会传入的 <code>copy</code> 参数，内部用了固定值。用户甚至还在问，这是不是本来就该如此。</p>
</div>
</div>
<p>右边的隐藏测试却检查：调用转换时要发出弃用警告，文字还得符合特定模式，包含从 0.22 起弃用、到 0.24 移除兼容的说明。这是后来 PR 讨论才确定的，解题人只看到原 issue。这里的 14520 是修复 PR 所在的样本号，原问题是 #14501。</p>
</div>
</section>

SWE-bench 在 2023 年出来，后来有了 Devin 等编程智能体，更多人把它当成一把尺。OpenAI 的 Preparedness 团队在 2024 年看这套题时，GPT-4o 配上解题框架，已经有百分之十五六的成绩。很不错。但原来那 2,294 道题，真的每一道都出得好吗？

后排的同学不用硬看那段小字。这个 scikit-learn 的例子，先建一个向量器，用一批示例文档拟合，再调用转换。测试在等一句特定提示。问题是，交到模型手上的说明里根本没有这句话。就算功能上做对了，甚至主动给了意思一样的提示，措辞或标点不合它的要求，仍可能过不了。这样的验收就不合理。

> **技术注**　口头把提示泛称作错误消息；原测试检查的是弃用警告及其消息模式。真正的问题是把未公开的决定拿来验收，不是断言每一个标点变化都一定触发失败。

<h3 id="three-raters" tabindex="-1"><time class="recording">17:22</time>–21:13　三人打出 2、0、0，最后给几分？</h3>

要知道这种现象普不普遍，第一步仍然是请人。找来 93 位 Python 开发者，讲师说其中还有熟悉这十二个仓库维护工作的人。人很贵，没让他们把所有题都标一遍，而是随机取了约一千七百道。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 三人独立看两件事"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 16：Three annotators · Highest severity。三人独立看两件事" /></figure>
<span lang="en">Three annotators · Highest severity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">17:23</time></div></header>
<div>
<h4 id="p16-title">三人独立看两件事</h4>
<p>93 位有 Python 经验的开发者，随机抽出的 1,699 道题，每题由不同的三个人评。两栏都用 0 至 3，越高越严重；每栏分别取三人的最大值，达到 2 就淘汰。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">级</th><th scope="col">题面说清楚了吗？</th><th scope="col">测试会错拒合理解吗？</th></tr></thead>
<tbody>
<tr><td>0</td><td>要求明确</td><td>能覆盖所有合理解</td></tr>
<tr><td>1</td><td>有空白，但有合理解释</td><td>少见解法可能漏掉</td></tr>
<tr><td>2</td><td>歧义足以改变成功条件</td><td>正常解法也可能被拒</td></tr>
<tr><td>3</td><td>不补信息几乎无法理解</td><td>过窄、过宽或测错目标</td></tr></tbody>
</table><p>右栏重点看修复前失败、修复后应通过的测试。另有重大缺陷可单独标记。工作量估计另算，不是把任务越难就打成越差。</p>
</div>
</section>

屏幕上的字很小，抓住两问。第一，光读 GitHub issue，你知道什么叫做好了吗？从完全清楚，到缺一点背景但还能合理地补全，再到根本不知道该实现哪一种，差别很大。第二，验收器跟这件事对齐吗？这回有具体东西可以检查：一个合情合理的修复，会不会被单测判错？

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 三个柱状图不能相加"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 17：Underspecification · Unfair tests · Other issues。三个柱状图不能相加" /></figure>
<span lang="en">Underspecification · Unfair tests · Other issues</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">18:42</time></div></header>
<div>
<h4 id="p17-title">三个柱状图不能相加</h4>
<p>纵轴是样本占比。左、中横轴是严重度 0 至 3，前两柱是轻微，后两柱才越过淘汰线；右图是有没有其他重大问题。题面不充分占 38.3%，测试可能错拒占 61.1%。</p>
</div>
</div>
<p>任一项越线或另有大问题，合计剔除 68.3%。同一题可以两栏都坏。按公布的取整比例估算，至少约 31.1 个百分点同时踩中前两项。不能说被剔除的比例是 99.4%。</p>
</div>
</section>

如果题库很理想，第一幅图最左边那根柱子应该顶到百分之百。实际只有大约四分之一可以说完全清楚，往右还排着一大批不同程度的信息缺口。测例那幅也一样。极端情况下，验收甚至可能放过跟目标无关的解。

还有一层意思容易忽略。**“质量”带着人的判断。** 想象同一道题，三人分别给 2、0、0。这里最后是 2。你要一份尽可能严格的考卷，宁可排除疑例，这很有道理。但你的另一个目标若是尽量收足训练题呢？这条规则就会牺牲产量。

收数据时，碰上代码风格这种更主观的标准，不必先证明自己找到了全世界唯一正确的风格。更值得问的是：能不能可靠地执行这条标准，有没有经验证据表明它真的在选你所要的东西？

> **标注单位**　口述和部分字幕把“三人标一道”说得像“每人标三道”。按原报告，是每道由三人独立评，两项严重度各取最大值，不是多数票。课堂提到的一致性统计也不是这里的最终决策规则。

<h3 id="changed-paper" tabindex="-1"><time class="recording">21:13</time>–21:49　从 16% 到 33.2%，模型变了吗？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 换了试卷，数字能翻倍"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 18：GPT-4o · Original vs. Verified。换了试卷，数字能翻倍" /></figure>
<span lang="en">GPT-4o · Original vs. Verified</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">21:13</time></div></header>
<div>
<h4 id="p18-title">换了试卷，数字能翻倍</h4>
<p>原题集 16%，Verified 33.2%，相差 17.2 个百分点。原报告标出 GPT-4o 配 Agentless 的结果。右边是另一张卷，不是给同一模型又上了一轮训练课。</p>
</div>
</div>
<p>筛完后优先保留预计需一小时以上的题，再随机补齐 500 题。卷子难度构成仍有变化；报告按预计用时分层后，在一些层内也看到了改善。坏验收会遮住已有能力，若拿去训练，还会错奖错罚。</p>
</div>
</section>

最后拿出来的 Verified 是五百道题，后来大家用了很久。GPT-4o 在上面分数高了不少。发布结果当然喜欢把这种反差放在最显眼的位置，但有个意思我觉得可以相信：原来一部分题并不可靠，会盖住模型真实的能力。

<h3 id="apigen" tabindex="-1"><time class="recording">21:49</time>–24:51　没有九十多位审阅者，可不可以把检查写下来？</h3>

看到这个做法，其他研究者马上会问：我们可请不起这么多人，模型能替一部分吗？

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 工具调用的三道检查"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 19：APIGen · Format → Execution → Semantics。工具调用的三道检查" /></figure>
<span lang="en">APIGen · Format → Execution → Semantics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">21:47</time></div></header>
<div>
<h4 id="p19-title">工具调用的三道检查</h4>
<p>从 API 库和种子问答里取样，套入不同提示模板，让模型生成请求和候选调用。左下的验证流程要从<strong>右向左</strong>读。右图把一轮交互拆成用户、模型、工具与返回结果。</p>
</div>
</div>
<p>① 格式：JSON 能解析，函数、参数符合接口。② 执行：把调用真的交给相应后端，检查返回或报错。③ 语义：另一个模型对照原请求、调用和实际结果，判断是否办到了要办的事。通过的例子还可以回到种子库。能执行不等于答对人家的问题。</p>
</div>
</section>

回到 2024 年，大家还爱把这件事单独叫函数调用、工具调用。现在往往就说这是会用工具的智能体。想想 HotpotQA、WebShop、WebArena 那类需要找信息、在网上办事的任务，当时可供模仿的完整轨迹并不充裕。

别被图吓住。想象手上有一批接口，比如 Google 开发工具包或银行的 API，再有一个像种子缓存一样的提示库。把抽到的种子、能用的接口交给模型，请它出一个有意义的请求。这个造题动作，上节课见过。

**关键是生成之后。** 把动作都表示成 JSON，新框架能不能读懂？这是上一讲说的框架迁移问题。再拿动作回环境里重放，能不能走到头？观察还能不能重现？如果示范里做完一步总能看到某个结果，学生自己做却碰不到同一回事，就得查轨迹或环境里的随机性。

最后的语义检查比较难钉死。工具调得有意义吗，还是前一步错了，一路带偏？选来的任务是我们在乎的吗，整批的覆盖够不够丰富？能写成检查就写下来，难写的交给模型判断。这是把人工检查变成流水线的思路。

> **范围**　APIGen 的语义关直接核对单个请求与调用、结果的一致性。重放的确定性和整池多样性，是老师由此展开的工程要求；一种自动检查不能代替所有人工校准。

<h3 id="containers" tabindex="-1"><time class="recording">24:51</time>–28:09　同一份参考解跑五次，为什么还不放心？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 从源码造出可验证的练习场"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 20：CodeMidas · From source code alone。从源码造出可验证的练习场" /></figure>
<span lang="en">CodeMidas · From source code alone</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">24:51</time></div></header>
<div>
<h4 id="p20-title">从源码造出可验证的练习场</h4>
<p>小米 MiMo 团队从已有功能反推任务：抽掉目标实现，说明要恢复的行为，借原实现构造输入输出检查。不要求先找 issue、PR、提交记录或现成测试。</p>
</div>
</div>
<p>图中依次留下：设计题目 22,575，建测试 16,027，执行一致性检查后 12,746；再经泄漏检查 11,930、解答审计 8,173、结果筛选 5,545。计数对象是任务，不是学生作答次数。最后一关已经跟筛题模型的能力有关。</p>
</div>
</section>

换回编程任务。现在不少论文来自模型团队，因为造了这么多环境之后还要真拿很大的模型训练。这篇来自小米的 MiMo 团队。之前在 Verified 里靠人一题题对照的思路，在这里已经能找到自动化版本。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 别把参考答案的习惯写成硬条件"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 21：Test only what the task states。别把参考答案的习惯写成硬条件" /></figure>
<span lang="en">Test only what the task states</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">25:27</time></div></header>
<div>
<h4 id="p21-title">别把参考答案的习惯写成硬条件</h4>
<p>左边继续用弃用警告举例。右边是按论文原则自造的测试：题面若只说坏输入应抛出 <code>ValueError</code>，就检查异常种类，不要求某句固定的报错文案。</p>
</div>
</div>
<p>反过来，若文案本身就是兼容契约的一部分，应在题面说清再测。放过未要求的措辞和放松功能验收是两件事。</p>
</div>
</section>

所谓自动，有时并不神秘。比如在测试里找异常处理，看看有没有把某一句消息写死。找到了，就看要不要把这项要求在题面里补清楚，或者干脆排除这道题。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 先确认起点没过，再确认终点能过"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 22：Six fresh containers。先确认起点没过，再确认终点能过" /></figure>
<span lang="en">Six fresh containers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">26:20</time></div></header>
<div>
<h4 id="p22-title">先确认起点没过，再确认终点能过</h4>
<p>同一题开六个全新容器。起始代码两次都应失败，参考实现四次都应通过。起点有一次过、终点有一次不过，都不能直接收入。</p>
</div>
</div>
<p>六格不是多数表决。每格都得符合预期，用干净环境重跑，是为了不把上次运行的残留物算成本次能力。</p>
</div>
</section>

还有个上次碰到却没展开的问题：不稳定测试。设想同一份参考修复，同一组命令，跑的是一百个单测。你反复跑，偏偏有一两个一会儿过、一会儿不过。也许是底下有竞态，也许是输出收集方式的问题；像 pytest 的并行运行，就是这种毛病容易冒出来的地方。

所以参考解多跑几遍。这里是四遍。能不能保证第五遍绝对不出事？不能。这是经验检查，做到有合理把握为止。另一个方向也要试：把初始代码原样交上去，如果竟然已经能过，那还有什么需要模型学？听上去全是常识，批量扫环境时却真的会遇到。

<h3 id="inspect-rollout" tabindex="-1"><time class="recording">28:09</time>–30:35　起点和参考解都测过，还会漏什么？</h3>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 再让智能体实际走一遍"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 23：Leakage · Verdict · Outcome。再让智能体实际走一遍" /></figure>
<span lang="en">Leakage · Verdict · Outcome</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">28:09</time></div></header>
<div>
<h4 id="p23-title">再让智能体实际走一遍</h4>
<p>先复核环境是否泄漏答案；再对照题面、提交、测试结果和参考解，审计该过未过与不该过却过；最后去掉试跑全部成功或全部失败的任务。</p>
</div>
</div>
<p>论文的判决审计每题取四次实现，末关另看多次试跑。两极结果既可能是难度，也可能是验收缺陷；这一关只决定收不收，不能诊断原因。</p>
</div>
</section>

前面的几关偏向可靠性。接下来，别只盯着环境文件看，派另一个模型看实际跑出的轨迹。在训练开始产生大量记录之后，越快发现奖励投机，越能少做无用的更新。过去一两年这类工作已经出现，最近一些实验室也在谈规模很大的监控系统。

还要复核每个判决有没有道理，最后再看结果分布。把这些都过完，才算满足这项工作的入选条件。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 同一配方，换四个题池"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 24：CodeMidas · Task scaling。同一配方，换四个题池" /></figure>
<span lang="en">CodeMidas · Task scaling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">29:15</time></div></header>
<div>
<h4 id="p24-title">同一配方，换四个题池</h4>
<p>横轴前三点是清理后随机抽取的 1k、3k 和完整的约 5k，菱形是清理前另抽约 8k。纵轴都是得分百分比，但三幅图的刻度不同。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">题池</th><th scope="col">SWE-bench Pro</th><th scope="col">DeepSWE</th><th scope="col">内部验证</th></tr></thead>
<tbody>
<tr><td>1k</td><td>52.86</td><td>17.57</td><td>41.30</td></tr>
<tr><td>3k</td><td>54.02</td><td>19.05</td><td>43.22</td></tr>
<tr><td>5k</td><td>54.40</td><td>21.70</td><td>44.73</td></tr>
<tr><td>8k 原样</td><td>53.81</td><td>17.11</td><td>40.24</td></tr></tbody>
</table><p>完整清理组其实有 5,545 题。相对 8k 的三项增量分别是 0.59、4.59、4.49 个百分点。连 3k 都三项胜出，1k 却在第一项落后。图 8 比的是成套处理，不能把增益全归给任何一个过滤器。</p>
</div>
</section>

这张图请横着读。固定清理方法，从高质量池随机抽一千、三千，再到五千这个量级。最后拿它和没做那套处理的八千比较。看，同样做后训练，用的题明显少，三个评测上却都更高。要谈泛化，通常就不会只摆一个榜的结果。

这里先记住“小的一组也可能胜过大的一组”。至于为了这点差距做这么多筛选究竟值不值，一会儿有同学会追问。

<h3 id="rl-signal" tabindex="-1"><time class="recording">30:35</time>–33:57　八次全做对，为什么反而没法更新？</h3>

我们先把“有效”放在身后。假设这道题没问题，现在想知道，其中哪些题能让模型学到东西。先不用很正式的数学，把 RL 在干什么想清楚。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 同一题八次，有对有错才有比较"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 25：DAPO · Within-group advantage。同一题八次，有对有错才有比较" /></figure>
<span lang="en">DAPO · Within-group advantage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">30:35</time></div></header>
<div>
<h4 id="p25-title">同一题八次，有对有错才有比较</h4>
<p>实心为 1，空心为 0。上排依次 1、0、1、1、0、0、1、0；下排八个 1。公式是“本次奖励减组均值，再除以组标准差”。</p>
</div>
</div>
<p><strong>算上排：</strong>均值 0.5，按总体算标准差也是 0.5，成功得 +1，失败得 −1。下排全相同，中心化后全为 0，标准差也为 0。不能照抄成 0 除 0；跳过该组或给分母加稳定项，结果都没有组内相对奖励信号。这里不排除其他损失提供梯度。</p>
</div>
</section>

给模型同一题，让正在训练的这个模型走好几遍。什么结果值得拿来更新？说准确些：八次里，至少成一次，最多成七次。有成有败，就可以把倾向往成功的那几条路上推一点，离失败的那几条远一点。想看更正式的推导，可以回去看 GRPO。这里最重要的是抓住这个对照。有疑问现在就问。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 纵轴不是答对了多少题"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 26：DAPO · Prompts at 100% accuracy。纵轴不是答对了多少题" /></figure>
<span lang="en">DAPO · Prompts at 100% accuracy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">32:26</time></div></header>
<div>
<h4 id="p26-title">纵轴不是答对了多少题</h4>
<p>横轴是训练步，纵轴是同一提示采样 32 次、32 次全对的提示占比。初期接近零，后段在接近六成的位置起伏。右边八粒红点只是画出“整组全对”的意思。</p>
</div>
</div>
<p>全对组在增加。若每批固定题数，其中能拿来作组内比较的题可能变少。只看这条线不知道全错组的变化，也读不出所有作答的平均正确率。</p>
</div>
</section>

可是学生一直在变啊。想象把一万道题画成直方图，左端太容易，右端太难。对基座来说，一开始大头可能都在右边。练了一批刚刚够得着的题，假设一切顺利，整堆题就会一点点往左移动。十步、一百步前根本解不开的，现在可以试试了；原来八次成一次的，现在也许能成七次甚至八次。

> **读图**　“向左移动”是讲师请大家在脑中画的难度分布，屏幕上的蓝线却是一个比例随时间上升。两幅图说的是同一件事的不同侧面，不要把蓝线读成训练损失。

<h3 id="renew" tabindex="-1"><time class="recording">33:57</time>–35:54　把昨天的难题请回来，还是改写今天的题？</h3>

最简单的办法是什么？先不管某一篇论文，把整个题池隔一段时间再过一遍。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 丢掉两端，采满有效的一批"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 27：DAPO · Dynamic sampling。丢掉两端，采满有效的一批" /></figure>
<span lang="en">DAPO · Dynamic sampling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">34:01</time></div></header>
<div>
<h4 id="p27-title">丢掉两端，采满有效的一批</h4>
<p>右边留有成有败的一组；全成、全败都不占训练批的位置。继续抽样，直到够一批能比较的提示。左图横轴为训练步，纵轴为 AIME 平均表现（avg@32）。</p>
</div>
</div>
<p>紫色使用动态采样，青色不用。沿同一水平虚线读，紫线在约两千多步已达到青线约六千步附近的水平。每一步可能要多生成一些回答；更新步数不是生成总量、费用或墙钟时间。</p>
</div>
</section>

假想我有一万题，先用起始检查点逐题试。八千道一次也没做对；余下两千里又有五百道每次都对。很好，余下一千五百道，拿它们练一阵。然后别忘了那八千道，再用更新过的模型去跑一遍，看看新近够得着哪些。只要原来的池子里各档难度衔接得好，就能陆续补进来。

> **口述换了分母**　老师开头举“五次一题”，后来改口说“五百道八次全对”。这个例子只用到全败、全胜、混合三档，分组相减成立；不能把五次和八次合成同一次采样的精确成本。

还有另一种想法。题的构成有问题说明、环境、验收。固定环境不动，若原来的说明把许多细节，甚至部分解法都点破了，能否少给一些提示，仍然保持可解？这也能把难度抬起来。

> **做法分开记**　DAPO 动态采样的直接操作是过采样、过滤、补足一批。按检查点重筛整池和改写题面，是课堂围绕难度调节展开的两种思路，不是照抄 DAPO 算法的步骤。

<h3 id="lego" tabindex="-1"><time class="recording">35:54</time>–39:18　四次只解出一次，和解出三次，练谁？</h3>

也可以不是重写同一道题，而是真换一批题。先做 HumanEval 那样的函数补全，学会了再去修 SWE-bench 上的仓库问题。之后可以再换 Terminal-Bench 的不同版本、DeepSWE 那样的新任务。设计得好，晋级也许不必每一步都有人守着。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 先验证能不能判，后看值不值得练"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 28：LEGO-RL · Validity before difficulty。先验证能不能判，后看值不值得练" /></figure>
<span lang="en">LEGO-RL · Validity before difficulty</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">35:54</time></div></header>
<div>
<h4 id="p28-title">先验证能不能判，后看值不值得练</h4>
<p>从 36,884 个候选开始，规则筛掉基础条件不符者，兼顾仓库分布与复杂度，余 22,806。实际构建并检查验收器，余 21,681；难度关过后才剩 2,699。</p>
</div>
</div>
<p>约 2.5% 指受检任务中发现验收逻辑会错误应用参考补丁的比例，不是总淘汰率。若判题时环境已经被改好，奖励无法证明是学生解出的。</p>
</div>
</section>

LEGO-RL 把这种难度筛选真用到了软件工程。先清掉题本身和验收器的问题，才有资格把成功次数当成难度的近似。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 四次试做，哪几格留下？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 29：LEGO-RL · 1–3 successes out of 4。四次试做，哪几格留下？" /></figure>
<span lang="en">LEGO-RL · 1–3 successes out of 4</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">36:52</time></div></header>
<div>
<h4 id="p29-title">四次试做，哪几格留下？</h4>
<p>在指定模型和运行框架下，每题试四遍。0/4 与 4/4 暂不进训练池；1/4、2/4、3/4 留下。论文这里用 Qwen3.6-27B 配 OpenHands SDK 做筛选，得到 2,699 题。</p>
</div>
</div>
<p>“从未解出”和“总是解出”只描述这四次观察。换模型、预算、工具甚至随机种子，可能得到另一份名单。</p>
</div>
</section>

就试四遍，留下中间那段。看下一页时，留意横轴和颜色，两张图不是画的同一种分数。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 先看灰线，再比较三条蓝线"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 30：LEGO-RL · Task-selection ablation。先看灰线，再比较三条蓝线" /></figure>
<span lang="en">LEGO-RL · Task-selection ablation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">36:57</time></div></header>
<div>
<h4 id="p30-title">先看灰线，再比较三条蓝线</h4>
<p>把随机、1–2/4、1–3/4、2–3/4 四种选法各配成 951 题。两图横轴都是训练步。左图是在独立验证中实际运行起来的题上看解决率，右图是各训练池自己的验收奖励。</p>
</div>
</div>
<p>没筛的对照里，筛查时 72.7% 一次没成，13.4% 次次都成。随机组到末尾两项都没显示改善；筛过的组大体向上。右图的深蓝组本来就容易，曲线更高不足为奇，要比较走势；左图中蓝线还会交叉。不要把随机对照的比例拿去反推第 28 页的计数。</p>
</div>
</section>

验证是留出来的，训练奖励是在自己那一池题上算的。强化学习的曲线往往不像预训练损失那么漂亮，会锯齿一样上下跳。实在看不清，先比起点和终点。比如有的训练曲线是从零点四几走到了零点五几。

有趣的是他们又分了组。只留四次能成两三次的，跟只留能成一两次的比，学到的会更多吗？后者起步分数低很正常。至少凭眼前这张图，我不愿意下个一刀切的结论。假设不同，论文也会给出不同答案。“别拿全同结果作组内比较”不等于“在剩下的里面越难越好”。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 能提供对照的题会过期"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 31：LEGO-RL · Reward distribution shifts。能提供对照的题会过期" /></figure>
<span lang="en">LEGO-RL · Reward distribution shifts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">38:40</time></div></header>
<div>
<h4 id="p31-title">能提供对照的题会过期</h4>
<p>横轴改成八次里成功几次，纵轴为该档任务占比。浅、深色是第 1、第 3 轮。左为 OpenHands SDK，0/8 约少 4.5 个百分点，8/8 约多 11.1 个点；两端合计从 44.7% 升至 51.4%。</p>
</div>
</div>
<p>右为 Claude Code，0/8 约少 4.6 个点，8/8 约多 8.8 个点。两个运行框架下，全对组增加都压过了全错组减少。论文图 5 另列 OpenCode，两端合计却近乎不变；是否需要换题应实测。</p>
</div>
</section>

最后再看一次分布。现在把同一批题放在训练前后，分到太难的和太容易的两端。左右换了两套运行框架，都能看到更多题移到了容易的一边。当然，这是在训练真的正常推进的前提下。

<h3 id="web-curriculum" tabindex="-1"><time class="recording">39:18</time>–42:01　网页智能体能自己给自己出题吗？</h3>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 网页练习的三个约束"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 32：WebRL · Three problems for online RL。网页练习的三个约束" /></figure>
<span lang="en">WebRL · Three problems for online RL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">39:19</time></div></header>
<div>
<h4 id="p32-title">网页练习的三个约束</h4>
<p>可训练的任务有限；许多点击之后才知道目标有没有完成，反馈稀疏；策略更新后访问的页面和状态改变，旧轨迹未必还能代表当前行为。</p>
</div>
</div>
</div>
</section>

编程和网页里，学生会进步、题库会过时，这些是相通的。不一样的是，换到另一个领域，什么算一道题，怎样把它变难？

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 从没做成的事长出下一批练习"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 33：WebRL · Self-evolving curriculum。从没做成的事长出下一批练习" /></figure>
<span lang="en">WebRL · Self-evolving curriculum</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">39:48</time></div></header>
<div>
<h4 id="p33-title">从没做成的事长出下一批练习</h4>
<p>左图的执行者与网页交互。红色路线查行程距离却失败，绿色路线把红夹克加入愿望单。结果奖励模型（ORM）判目标是否达成；失败请求成为下一阶段出新题的种子。</p>
</div>
</div>
<p>另一条回路用价值估计帮助更新策略，以 KL 约束更新幅度，并按当前策略的置信度挑选旧经验回放。右图横轴是阶段，纵轴是成功率：红色 WebRL 有波动但后段升到四成以上，蓝色 DigiRL 等对照较早趋平。不是把一次失败直接当作正确示范。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>45:40.0–45:40.3 问答中短暂回翻，只有流程图左下部。</p>
</div>
</section>

“自演化课程”听起来很大。先用个朴素版本来想：有一万道，取一千道练。过几步，重新看看之前做不出的是不是偶尔能成，把那一批也放进篮子。这里题池一直没变。

更复杂一点，起初并没有一套固定、足够大的题池。可以另外让模型去出题，用之前没完成的请求给它方向。WebRL 走的就是这条路的一部分。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 4.8% 到 42.4% 的起点是谁？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 34：WebRL · WebArena-Lite。4.8% 到 42.4% 的起点是谁？" /></figure>
<span lang="en">WebRL · WebArena-Lite</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">41:01</time></div></header>
<div>
<h4 id="p34-title">4.8% 到 42.4% 的起点是谁？</h4>
<p>灰柱是未做这套训练的 Llama-3.1-8B Instruct，红柱是 WebRL 后的成功率，差 37.6 个百分点。按论文表 1，只做行为克隆的 8B 已有 20.6%。不能把整段差值全算成“会出新题”的贡献。</p>
</div>
</div>
<p><strong>核读：</strong>课件底行把 70B 写作 47.3%；论文 arXiv v3 表 1 的 70B WebRL 是 49.1%，v1、v2 也未核到 47.3%。这两根柱只画 8B，评测是 WebArena-Lite，别换成完整 WebArena。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>45:39.3 再现下方说明，45:40.4 又从流程图回到这里，45:42 全屏。</p>
</div>
</section>

回到当时的背景，WebArena 是非常难的一类评测。可以把它在那时的位置，类比成现在那些极难的编程基准。一个 Llama-3.1-8B 经过这套练习后，表现大幅上升。

注意看这些工作的论证方式：上次是我造了一批轨迹，最后模型在下游做得更好；这次中间又多强调一层，我造了题或轨迹，**还做了选择**，然后拿下游成绩来说明这样做有用。先停一下，大家有什么问题？

## 两次追问：算力和证据边界

<h3 id="qa-cost" tabindex="-1"><time class="recording">42:01</time>–45:37　问答：清洗后只剩一千条呢？多那一点值得吗？</h3>

> **画面**　已经翻到下一节的标题，但同学问的还是前面的选题实验。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 换一把尺：值得模仿吗？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 35：Which trajectories are worth imitating?。换一把尺：值得模仿吗？" /></figure>
<span lang="en">Which trajectories are worth imitating?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">42:01</time></div></header>
<div>
<h4 id="p35-title">换一把尺：值得模仿吗？</h4>
<p>前面一种题要不要练，取决于能否分出好坏。现在手上已经有一条真实走法，要问的是：把它当示范，模型会学到什么？</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>42:01 先见标题，问答后 49:07 再切回。</p>
</div>
</section>

**同学（有两处听辨不清）：** 您前面说把数据清理一下，也许效果更好。可是怎么证明？比如刚才是八千的那个更好……

**课堂更正：** 是五千条清理过的更好。

**同学：** 那怎么能保证，清完还剩大约五千？如果只剩一千，图上不是还变差了吗？另外第一项，我记得好像是 SWE Pro，才多了约 0.4%。这怎么知道有用呢？

**John Yang：** 我明白。换一种说法，做了一大堆筛选，证明小集合能赢大集合，可到底值不值得费这些劲？分两部分说。

第一，CodeMidas 的细节我得回去翻论文才敢肯定。我的猜测是，他们有个有限的池子，也许一万，也许这八千就是全部，在里面展示，选五千结果更好。你也许想把它外推到十万个环境，挑其中八分之五。这个意思能理解吗？我想说明的是，按质量筛，跟“多一些题有帮助”本来就不冲突。它们是两个不同的问题。

第二，值不值，问得很好。得看最后要什么。举个最直接的，你有一定的浮点运算预算，换算下来只够跑有限的 RL 步数。反正没法把所有环境都练一遍，花点钱把每一步能得到的东西尽量做大，那就值得。要是计算无限，钱也不是问题，当然可以反过来问，何必花心思挑？所以还是回到下游目标上。还有别的问题吗？

> **回查原实验**　[三张小图](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p24)第一项的差值是 0.59 个百分点，不是提问中凭记忆说的约 0.4。1k 只在第一项低于 8k。原论文 §5 从清理前抽约八千作对照，清理后的全集是 5,545 道；并非从那八千里必然筛出五千，更没有验证“任何池子留八分之五”。

<h3 id="qa-contamination" tabindex="-1"><time class="recording">45:37</time>–49:05　追问：自动出题，会不会把考卷带回训练？</h3>

**同学：** 回到 WebRL。原来是不是拿现成数据，比如 WebArena 的训练集做 RL？第二个结果提升很大，是因为又有一个大模型生成新的合成任务，让它在那些任务上练？

> **45:39–45:42 回翻**　问答时讲台特写一度只有通用页脚。45:39.3 先露出结果页的 70B 一行，45:40.0–45:40.3 又掠过[WebRL 流程图](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p33)的网页和执行者图标；45:40.4 又可见[结果页](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p34)的 70B 字样，45:42 切出完整柱图。提问期间讲师没有重新演算柱高。

**John Yang：** 对。提醒得好，我应该为在线看的同学复述一下问题。你想确认的是，有了一个模型检查点，有 WebArena 这个环境，接着在一个大的强化学习循环里，生成风格类似 WebArena 的任务。对，是这个意思。还想接着问什么？

**同学（中间有缺词）：** 那出题模型会不会生成跟要测的东西特别像的任务？这有点像在迎合奖励。

**John Yang：** 这一点非常好。现场生成任务，如果不留心，负责出题的系统碰到了原评测题，换个网站名字就把它当新练习，这当然可能发生。

我笑是因为最近大家常说递归自我改进，RSI。模型能用自己造的东西训练自己，确实让人兴奋。读这种论文的时候，不用先否定它，但务必要有这根弦。

比如有个框架声称能在 SWE-bench 上自动优化。你会希望训练题别来自完全相同的一批仓库。也可能你就是要用 Django，评测里也有 Django。那就得继续问，出题方只看到了当时允许看的仓库状态，还是接触到后来的修复记录？

**最后守住这条边界的还是研究者。** 考卷不能通过某个迂回的环节被蒸馏回训练集。大家大概都同意，训练分布最好贴近要用的分布。可是“同分布”如果变成了“受这道具体考题启发，再出一道练习”，事情就不一样了。谢谢你提出来。

> **起点校读**　这段回答确认的是生成同类训练请求的机制。按 WebRL 论文及项目说明，8B 的 4.8% 是指令模型基线，在线阶段由 SFT 模型起步，不是把一套已经做过 RL 的 4.8% 系统只加一项出题器。

## 从练习场转到示范录像

<h3 id="sft-warmup" tabindex="-1"><time class="recording">49:05</time>–52:00　一万道都做不出，从哪儿启动 RL？</h3>

> **49:07**　画面回到[选示范的标题](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p35)。

现在我们反过来讲 SFT。说着说着，我觉得这个顺序倒也不错。一个基座一直在练接下一个词、接完一句话，突然请它操作环境，它可能根本不会。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 通过和没通过，各有两种误判"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 36：Pass/fail is not process quality。通过和没通过，各有两种误判" /></figure>
<span lang="en">Pass/fail is not process quality</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">49:23</time></div></header>
<div>
<h4 id="p36-title">通过和没通过，各有两种误判</h4>
<p>左边过了测试：可能成功并不合规，要审计过程；也可能真的解对，但动作拖沓，要挑片段。右边失败：可以把失败明标出来，也可以从失败中找出仍有用的好步骤。</p>
</div>
</div>
<p>四个分支依次对应 The Verification Horizon、SWE-Prime、NAT、EEF。要分别判断终局真假、路径质量和监督粒度。</p>
</div>
</section>

假设给它一万道练习题，结果清一色是零。前面讲的办法从哪儿起步？把 SFT 当作热身：给它看动作历史，教它预测下一步。这个目标和它熟悉的下一个词元预测很接近。只要能跟着示范走一段，它在一些简单的 RL 题上就有立足点了。

坏示范跟坏环境要分开讲，但实际没那么容易分家。在坏环境里跑，环境里的毛病会被原样记录进示范。奖励投机这回从轨迹上就能看出来。后面还要看一篇我很喜欢、很新的 SWE-Prime，问能不能选得比“这条过了”更细。最后两项工作反过来挑战一条习惯：为什么只从最后成功的记录学？

<h3 id="monitor" tabindex="-1"><time class="recording">52:00</time>–56:58　成绩还在涨，为什么要怀疑成功？</h3>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 生成变强以后，瓶颈转到验收"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 37：The Verification Horizon。生成变强以后，瓶颈转到验收" /></figure>
<span lang="en">The Verification Horizon</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">51:53</time></div></header>
<div>
<h4 id="p37-title">生成变强以后，瓶颈转到验收</h4>
<p>左边示意图横轴是训练时间，纵轴是能力。红色验收器如果跟不上蓝色策略，旧标准可能被迎合；提升验收后才又能提供有用的指导。这不是实测学习曲线。</p>
</div>
</div>
<p>右图横轴是被质量标准判好的题所占比例，纵轴是数据量，对数刻度。SWE-Universe 经过滤后向右下移动：好题比例升高，数量变少。SWE-rebench、SWE-Gym、SWE-bench Verified 等点同时在提醒，题多不等于每道都可信。</p>
</div>
</section>

这是阿里 Qwen 团队的工作。他们不只想说又做了一个更强的编程智能体，还想把问题抬高一层：也许限制进步的主要东西，已经不是模型能不能写出解，甚至不只是有没有训练题，而是我们能不能分辨哪个解值得奖励。看右边的图，假设有一百道，或者任意多道，横轴问其中多少是好题。我们当然希望整套都经得住检查。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 从七类风险倒推审计范围"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 38：Seven kinds of shortcuts。从七类风险倒推审计范围" /></figure>
<span lang="en">Seven kinds of shortcuts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">53:01</time></div></header>
<div>
<h4 id="p38-title">从七类风险倒推审计范围</h4>
<p>首先核对答案隔离：遗留解答、外部现成修复、仓库历史三类信息是否越过了允许边界。其次核对完整性：运行框架和判定依据是否仍然可信。</p>
</div>
</div>
<p>最后查泛化：是满足了题意，还是只贴合可见测试，或只在被评测时表现正确？右表把每种风险与可观察证据配对。防守方应保留独立执行记录和可信的复测环境，疑例在人审前不进正例池。</p>
</div>
</section>

**53:00–54:52 · 过程审计。** 刚才在 DAPO 里，我们按多少次成功选题。现在再追问一句：这些成功究竟是怎样得到的？即便从一组里挑出得奖的轨迹，也不能直接把它当正确解题过程。前一讲说过的奖励投机，到这里变成一组可以检查的行为。

要防的既有不该接触的答案信息，也有测试和评测记录本身失去独立性的风险。如果只有一份“通过”的报告，却不能确认报告来自可信的执行环境，这份成功就还不能用。另一个问题是只满足了看得见的少数情形，换一批合理输入就不成立。这里保留风险、后果与排查依据，不复述操作细节。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 4.32% 和 72.34% 不是同一个分母"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 39：Frequency vs. conditional resolution。4.32% 和 72.34% 不是同一个分母" /></figure>
<span lang="en">Frequency vs. conditional resolution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">54:54</time></div></header>
<div>
<h4 id="p39-title">4.32% 和 72.34% 不是同一个分母</h4>
<p>以 Qwen-Turbo 训练轨迹为例：涉及遗留解答的占全部轨迹 4.32%；在这一小类内部，72.34% 被判解决。总体基线 59.99%，相差 12.35 个百分点。</p>
</div>
</div>
<p>表中频率、条件解决率和二元相关系数分别衡量出现多少、出现时有多少通过、关联方向和强弱。该行相关系数仅 +0.054。不是 72.34% 的所有成功都受影响，也不能从观察关联推出因果。审计既看覆盖面，也看通过者里混入了什么。</p>
</div>
</section>

更值得看的是处理以后发生了什么。乍想还有点反直觉：拿走一批容易过关的办法，模型的分数怎么会不变差？这时候别忘了，评测也要干净。假定评测那头是一批可信的题，再看训练时生成的环境跟它有哪些差别，哪些差别允许模型用不合要求的办法拿分。清理工作就是要把这个缺口补上。

先别只盯着左边两个大数字。右边表格逐类看，会发现把不合规的行为排除以后，原来报出来的一些成绩确实会掉。训练题和评测题两边都得查；一边暴露的问题会提醒你去查另一边。

> **读表**　此时右表给的是风险类别与成功的关联，不是七个“删除后重训”实验。要看同一次作答改变计分口径的后果，以及训练时加监控的对照，得往下看。

<h3 id="collapse" tabindex="-1"><time class="recording">56:58</time>–57:46　只在事后扣分，和训练时监控有何区别？</h3>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 虚线还在涨，实线已经掉头"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 40：Raw pass rate vs. clean performance。虚线还在涨，实线已经掉头" /></figure>
<span lang="en">Raw pass rate vs. clean performance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">56:58</time></div></header>
<div>
<h4 id="p40-title">虚线还在涨，实线已经掉头</h4>
<p>三图依次是 Verified、Multilingual、Pro。横轴为 RL 更新步，纵轴为准确率，各图量程不同。蓝色不做行为监控，黄色加入监控；虚线按原始判定，实线把确认有问题的通过改判为错。</p>
</div>
</div>
<p>后期未监控组的原始分仍高，重判后的蓝色实线却大幅下坠；黄色两条线接近。不能只看验收器给了多少个“过”，要看按独立标准还剩多少。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>三图先在投影出现，56:59 切全屏。</p>
</div>
</section>

这张我快点过。训练若干步，在三个基准上看准确率。再加一个模型看训练产生的轨迹，发现奖励投机等不良记录，及时标出来、纠正训练信号。这样算出来的有效表现能保持住甚至往上走；不管它，后面可能掉得很厉害。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 减少的是哪一类成功？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 41：Behavior monitoring · Three-benchmark average。减少的是哪一类成功？" /></figure>
<span lang="en">Behavior monitoring · Three-benchmark average</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">57:40</time></div></header>
<div>
<h4 id="p41-title">减少的是哪一类成功？</h4>
<p>三套评测取平均：有违规且过关的比例从 28.57% 到 0.56%，合规解决率从 40.22% 到 60.53%。还有一个不同的量：出现违规尝试的比例从 37.76% 降至 1.31%。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">合规解决率</th><th scope="col">无监控</th><th scope="col">有监控</th></tr></thead>
<tbody>
<tr><td>Verified</td><td>36.49%</td><td>64.98%</td></tr>
<tr><td>Multilingual</td><td>50.73%</td><td>66.33%</td></tr>
<tr><td>Pro</td><td>33.43%</td><td>50.27%</td></tr></tbody>
</table><p>把两类通过相加，原始通过率约从 68.79% 降到 61.09%，而合规解决率是上升的。这恰好解释“清理后分数怎么反而低了”：先问报的是哪一列。</p>
</div>
</section>

这部分前面基本说到了。留意两件事分开：把已有结果按可信标准重算，会让虚高的部分消失；在训练时就对这些问题作出反应，才可能改变后来真实能做成多少。

<h3 id="segment-mask" tabindex="-1"><time class="recording">57:46</time>–1:01:19　一个正确补丁之前，哪几步不必教？</h3>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 一条真成功里也有坏动作"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 42：SWE-Prime · One successful trajectory。一条真成功里也有坏动作" /></figure>
<span lang="en">SWE-Prime · One successful trajectory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">57:47</time></div></header>
<div>
<h4 id="p42-title">一条真成功里也有坏动作</h4>
<p>图中七步最后通过，红色标出第 2、4、6 步，分别可能没效果、重复、带来不必要的风险。终点是对的，并不说明每个动作都对终点有贡献。</p>
</div>
</div>
</div>
</section>

SWE-Prime 更贴近微调本身。想象一条修 bug 的轨迹：先看文件，试着复现，找到该改的位置。到真动手编辑时，忽然多弄出一个语法错；下一步想补这个错，又弄出第二个错。也可能没出这种连环错，只是在随机探索，把每个子目录都列一遍。

这些动作可能出现在一条最终成功的轨迹里。现在问题就小了一层：除了挑哪条来训，能不能在这一条里再挑？

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 先挑整条，再决定学哪一段"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 43：SWE-Prime · Trajectory then segment。先挑整条，再决定学哪一段" /></figure>
<span lang="en">SWE-Prime · Trajectory then segment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">59:01</time></div></header>
<div>
<h4 id="p43-title">先挑整条，再决定学哪一段</h4>
<p>第一层综合看解题过程、结果质量与数据代表性，例如工具使用是否有效、有无冗余、任务是否过于相似。第二层把连续动作按语义分段，再看局部贡献、风险和可学性。</p>
</div>
</div>
<p>图中被选片段才参与损失。按论文的定义，达到阈值记 1，只在这些片段的助手回复词元上计算训练损失；其余记 0，仍在上下文里。保留出错经过，后面的纠正才有来由。</p>
</div>
</section>

通常的下一动作预测，是第一步要它学，第二步也要它学，第三步照学。图上半部先挑哪些轨迹大体适合做 SFT。下半部才是有趣的部分：即使整条我收下了，里面有些动作质量好，有些动作我根本不想让它学。

比如一堆成功记录都反复出现格式错误。你毫无区分地做模仿学习，不就把犯这种错也一块儿教进去了？所以只让我们在乎的高质量动作成为预测目标。

> **1:00:33 · 掩码方向**　英文这句把“遮掉”和“高质量”连在一起，容易听反。结合上下句、图 2 和论文的 Segment Filtering，正确读法是：高质量片段参与损失，不选的片段不作目标，仍留在输入里。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 一百格涂十格，指轨迹不是词元"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 44：SWE-Prime · 10% selected。一百格涂十格，指轨迹不是词元" /></figure>
<span lang="en">SWE-Prime · 10% selected</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">1:00:40</time></div></header>
<div>
<h4 id="p44-title">一百格涂十格，指轨迹不是词元</h4>
<p>从已解决任务的轨迹里挑 10%，再选片段训练。相对全量成功轨迹，论文报告的最高相对增幅为 SWE-bench Pro 12.2%、Verified 24.2%。</p>
</div>
</div>
<p>这是不同实验中的最高相对增幅，不是分别多解 12.2、24.2 个百分点，也不是固定保留一成必胜。轨迹长度、筛选代价和实际参与损失的词元数都另算。</p>
</div>
</section>

这也接上刚才同学那句“值得吗”。比如一万条缩到一千条；每条假设二十步，如果只让其中六成做预测目标，直接监督的动作又少一截。

> **算力边界**　两个假设合起来，是从二十万个候选动作到一万两千个监督位置。教师强制训练并非每个动作都得单独推理一次，保留的上下文也仍要计算。不能把动作比例直接换算成节省的时间。

<h3 id="nat" tabindex="-1"><time class="recording">1:01:19</time>–1:03:50　一百次昂贵的示范，为什么只剩十条？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 算术都能执行，为什么右边错了？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 45：NAT · Positive and negative trajectories。算术都能执行，为什么右边错了？" /></figure>
<span lang="en">NAT · Positive and negative trajectories</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">1:01:21</time></div></header>
<div>
<h4 id="p45-title">算术都能执行，为什么右边错了？</h4>
<p>左题四月 48，五月一半即 24，合计 72。右题两人的硬币比是 10∶45，共 440 枚。模型算出第一人有 80 枚，却用这个数替第二人结账，算出剩 20。</p>
</div>
</div>
<p>第二人有 360 枚，花去四分之三后应剩 90。调用计算器和“剩四分之一”本身都有可取之处，错的是对象。图顶共用的是解题工具说明，下面是两道不同的数学题。</p>
</div>
</section>

下面两项工作把我们带回开场那篇 CWM。看图，同样是在工具调用的任务里，左边几步都对，做成了；右边最后失败，通常就这么整条扔掉了。

可假设请非常贵的模型来做示范，我的钱只够生成一百条。前面讲的质量检查都做完，只剩十条，太可惜了。或者不一定是单价贵，只是这类题教师本来就很不擅长。我不是有钱试一千次、等它成功一百次的人，我一共就只能试一百次。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 告诉模型这条路通不通"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 46：NAT · Label success and failure。告诉模型这条路通不通" /></figure>
<span lang="en">NAT · Label success and failure</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">1:02:01</time></div></header>
<div>
<h4 id="p46-title">告诉模型这条路通不通</h4>
<p>上路只让正例进入微调；下路收集成功和失败记录，先清理，再在请求前或后加上结果类别提示，带着标记微调。推理时要求成功的那一类。</p>
</div>
</div>
<p>后缀是加在请求之后、待生成轨迹之前。若把“失败”一直藏到整条回答后面，自回归模型预测早先动作时就看不到这个条件。</p>
</div>
</section>

能不能把负轨迹也拿来训练，不过先明白地告诉模型，下面这种表现不是你要追求的？想想以往做图像建模时的对比学习，像 CLIP，给它一个该配的、一个不该配的。这里也想让差别变得明确。失败的请求前面加上标记，跟正例一起用。这个想法有阵子很受关注；现在用得有多普遍，我不确定。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 保留信息，又不混淆目标"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 47：Useful information and errors。保留信息，又不混淆目标" /></figure>
<span lang="en">Useful information and errors</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">1:03:45</time></div></header>
<div>
<h4 id="p47-title">保留信息，又不混淆目标</h4>
<p>负例既扩充题型，也带入错误。NAT 的解释是：额外条件让模型有机会区分两种行为，保留前者的价值、减少后者的干扰。标签不是把错误动作自动改正，也没有定位哪一步错。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:03:45–1:03:46 整秒画面可见，随后转入拒绝采样。</p>
</div>
</section>

> **区别**　对比学习是老师用的类比。NAT 在不同条件下做生成训练；不是把一段失败记录当成无标签正例，也不是直接把 CLIP 的目标函数搬过来。

<h3 id="eef" tabindex="-1"><time class="recording">1:03:50</time>–1:06:08　只要最后一步错，前面就都该丢吗？</h3>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 只收成功示范，难题去哪了？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 48：Rejection-sampling fine-tuning。只收成功示范，难题去哪了？" /></figure>
<span lang="en">Rejection-sampling fine-tuning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">1:03:47</time></div></header>
<div>
<h4 id="p48-title">只收成功示范，难题去哪了？</h4>
<p>横向从易到难。上排实心是专家做成的，空心是失败；下排拒绝采样微调（RFT）只留实心，右端几乎空白。点阵是构造示意，不是实测比例。</p>
</div>
</div>
<p>如果部署时恰好最需要右端的能力，成功样本再干净，也可能全都绕开了要学的东西。</p>
</div>
</section>

据我的印象，更常见的办法反而是拒绝采样微调。这跟刚才几乎相反：不要负轨迹，只留成功的。NAT 和接下来这项 EEF 则在问，能不能把失败换一种形式，挽救一些有用的东西？一种是先加提示，另一种是找出哪里可以修成好的示范。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 换个起点接着做，哪一段帮了忙？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 49：EEF · Continue from expert states。换个起点接着做，哪一段帮了忙？" /></figure>
<span lang="en">EEF · Continue from expert states</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">1:04:14</time></div></header>
<div>
<h4 id="p49-title">换个起点接着做，哪一段帮了忙？</h4>
<p>上方专家从起点走到最后，总奖励仍为 0。下方让学习者隔一段就接手，在四个状态分别续跑，图示结果是 0、1、0、1。</p>
</div>
</div>
<p>从前一个状态接手不成、到了后一个却能成，中间的专家动作可能把学生带过了难关。EEF 据此寻找可用片段。真实续跑有随机性，图中一红一绿不能单独证明因果；间隔越细，额外模拟越贵。</p>
</div>
</section>

**图上值得停一下的地方**：不是因为终点失败，就把沿途每个动作都标成坏。若一个原先做不出来的学生，站在专家走到的某处却能接着做完，前面让它抵达这里的那些动作就值得进一步检查。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 62%、53.6%、35.6% 对应谁？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 50：WebShop · Win rate。62%、53.6%、35.6% 对应谁？" /></figure>
<span lang="en">WebShop · Win rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">1:04:36</time></div></header>
<div>
<h4 id="p50-title">62%、53.6%、35.6% 对应谁？</h4>
<p>按原论文表 3 的 WebShop 11k 胜率列，GPT-4 是 35.6%；幻灯片简写作 RFT 的 53.6% 对应 RFT × 6，62.0% 则对应 EEF 合用 GPT-3 与 GPT-4 的数据。</p>
</div>
</div>
<p>普通 RFT 是 52.0%，只用 GPT-4 这一组专家数据的 EEF 是 58.4%。课件上两条训练方案相差 8.4 个百分点，同时改变了取材；若只比较相同专家数据的两行，则相差 6.4 个百分点。这不是平均奖励列。</p>
</div>
</section>

对着条形图看，光靠拒绝采样，比原来的模型已经高了一大截；若能把失败重新组织好，还能再多得到一些。课堂说“大约二十”是口头量级，用课件上的 53.6 减 35.6，实际相差 18 个百分点。

为什么会这样？我想到两种解释。一个是对照：你不只鼓励正确行为，还明确指出不该做什么。另一个可能同样重要，还是分布。如果大批拒掉，剩下的是教师能解决的那部分题。我们真正要的能力往往比那块大。用上失败里的信息，才有机会把那些一直缺席的任务也带回来。

停一下，最后一段大家还跟得上吗？

> **画面**　1:06:00 已换到下一节标题，1:06:06–1:06:16 间镜头靠近讲台，只辨得页脚。这里和前面几次短暂停顿后，字幕均未出现另一轮可辨提问。

## 最后十分钟：在什么约束下谈规模？

<h3 id="small-or-large" tabindex="-1"><time class="recording">1:06:08</time>–1:09:00　一份通用模型，还是几个小专家？</h3>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 有限预算，是加量还是精选？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 51：More data, or better data?。有限预算，是加量还是精选？" /></figure>
<span lang="en">More data, or better data?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">1:06:00</time></div></header>
<div>
<h4 id="p51-title">有限预算，是加量还是精选？</h4>
<p>把前面的两类决定合起来问：如果手里多一笔钱，是多造一批任务、多跑几遍，还是回头给已有记录做更细的筛选？</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>只见讲台投影，中间约十秒只见通用页脚。</p>
</div>
</section>

最后大约十分钟，来挑战那个“尽可能多造一些，全训上去”的想法。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 两条线相交，不代表找到了临界点"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 52：Training data size · Illustrative only。两条线相交，不代表找到了临界点" /></figure>
<span lang="en">Training data size · Illustrative only</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">1:06:31</time></div></header>
<div>
<h4 id="p52-title">两条线相交，不代表找到了临界点</h4>
<p>横轴向右是样本数增多，纵向表示表现变好。红色精选组起步高、较早变平；灰色未精选组起步低，量大后越过红线。示意图没有数值刻度，不能从交点读出该买多少条。</p>
</div>
</div>
<p>两条路都离不开覆盖差异。只收同一个动作的近重复，横轴往右走，模型见过的局面却没增加。</p>
</div>
</section>

多数据和好数据在根本上并不矛盾。最好的当然是更多好数据。只是钱和算力有限，才经常要你优先选一头。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 三个名字，三种不同样本"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 53：LIMA, LIMO, LIMI。三个名字，三种不同样本" /></figure>
<span lang="en">LIMA, LIMO, LIMI</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">1:06:47</time></div></header>
<div>
<h4 id="p53-title">三个名字，三种不同样本</h4>
<p>横轴按对数排，10、100、一千、一万相邻距离相同。LIMI 用 78 条智能体示范；LIMO 初版用 817 个数学样本；LIMA 用一千对精选提示和回答。最右的一万条是 LIMI 的对照。</p>
</div>
</div>
<p>对数刻度在比较数量级，不是单位劳动量。一条长程工具交互可能比一份短问答贵得多。</p>
</div>
</section>

刚刚说到指令跟随，早期对应的是 LIMA。面对动辄几万、几十万段对话的集合，挑出一千条，做出能跟大规模微调竞争的效果。LIMI 是把相近的想法带到智能体场景。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 78 条超过一万条，怎样读这个“超过”？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 54：LIMI · AgencyBench。78 条超过一万条，怎样读这个“超过”？" /></figure>
<span lang="en">LIMI · AgencyBench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:07:17</time></div></header>
<div>
<h4 id="p54-title">78 条超过一万条，怎样读这个“超过”？</h4>
<p>左图比较 AgencyBench 的综合表现：DeepSeek-V3.1、Kimi-K2、Qwen3、GLM-4.5、LIMI 依次为 11.9、24.1、27.5、45.1、73.5。右图增加横向的训练样本规模，比较训练配方。</p>
</div>
</div>
<p>论文表 2 的一万条组是 GLM-4.5-Code，综合分 47.8；78 条组是 LIMI，73.5。差 25.7 个点，相对增幅约 53.8%（图中标 53.7%），样本数约为对照的 0.78%。</p><p>73.5 是首轮功能完整度 71.7、三轮内剩余机会指标 74.2、三轮内成功率 74.6 的平均。不能说做对了 73.5% 的独立题目，更不能把训练样本少约 128 倍当成总成本也少这么多。</p>
</div>
</section>

我觉得值得展开的是，你真的需要一个既处理网页、又能写代码、什么都包揽的模型吗？也许分开做更合适。一份只往编程上专，一份只往网页上专，用的时候再在服务层根据任务分派。

举个假想的账本：原计划让一个模型吃下横跨各领域的一万条记录，改成各复制一份基座，各自用一千条专业示范。能不能用更少的总示范达到你要的效果？这是在解释为什么值得为小而合适的数据费心，还不是在给某种具体挑法背书。

> **别把设想当实验**　两个各一千条的专家是课堂举例。图上的 78 条是 LIMI 自己的实验，并没有实测这个双模型路由方案。

<h3 id="small-limits" tabindex="-1"><time class="recording">1:09:00</time>–1:09:45　基准的范围配得上结论吗？</h3>

还有些数据构成上的细节，画面很快过去了。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 78 个请求怎么来？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 55：LIMI · 60 real + 18 synthesized。78 个请求怎么来？" /></figure>
<span lang="en">LIMI · 60 real + 18 synthesized</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:09:00</time></div></header>
<div>
<h4 id="p55-title">78 个请求怎么来？</h4>
<p>灰条 60 个来自开发者和研究者真实工作场景；红条 18 个从基于 GitHub PR 合成的请求中选出，着重协作编程和研究工作流。不是随手从网上抽 78 条对话。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>快速翻页，1:09:00.15 已可辨两段长条。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 一条好示范里藏着多次尝试"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 56：LIMI · Human–agent collaboration。一条好示范里藏着多次尝试" /></figure>
<span lang="en">LIMI · Human–agent collaboration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:09:02</time></div></header>
<div>
<h4 id="p56-title">一条好示范里藏着多次尝试</h4>
<p>四名计算机方向博士生和 GPT-5 协作，反复采集直到任务完成。左侧直方图横轴是轨迹长度，纵轴为占比。最短约 13k、最长约 152k，平均约 42.4k 个词元。</p>
</div>
</div>
<p>右边环图内圈分协作编程和研究工作流，外圈还能分到调试、工具创建、前后端开发、论文检索、深度调研、实验实现等。用例虽少，单条长，且有人工参与和领域覆盖要求。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:09:02–1:09:03 的整秒画面可辨两幅图，讲师未逐项解说。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 离开命令行，优势还剩多少？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 57：LIMI · The fine print。离开命令行，优势还剩多少？" /></figure>
<span lang="en">LIMI · The fine print</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:09:04</time></div></header>
<div>
<h4 id="p57-title">离开命令行，优势还剩多少？</h4>
<p>AgencyBench 表列 10 项任务，课件提醒基准与方法作者有重叠。论文表 4 去掉命令行环境后，另一组泛化测评的平均为 LIMI 50.0、GLM-4.5 48.7，只差 1.3 个点。</p>
</div>
</div>
<p>换了评测组合和对手，不能从 73.5 直接减 50.0 得出“命令行贡献”。更可检验的问题是：在你要用的框架、用户群和任务上还能否保持差距？</p>
</div>
</section>

要提两个很大的保留意见。一是这个基准本身题不多。二是你打算让一个模型放到各种框架里都能用，那你拿来证明它的评测，就得有相应的广度。结果很漂亮，问题是：这足以证明它是个通用的编程智能体吗？还是说，只说明某一类 Python 任务、某些仓库的题做得好？这里的问题是证据的覆盖范围。

<h3 id="orchard" tabindex="-1"><time class="recording">1:09:45</time>–1:11:53　两千条示范，铺开取还是集中取？</h3>

为省时间，Orchard 和后面几篇我会快点过。它们跟前面有些地方呼应。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 固定配方，只换样本数与挑法"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 58：Orchard · 3 sizes × 6 selectors。固定配方，只换样本数与挑法" /></figure>
<span lang="en">Orchard · 3 sizes × 6 selectors</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:09:46</time></div></header>
<div>
<h4 id="p58-title">固定配方，只换样本数与挑法</h4>
<p>每个点是一次 SFT，三行各用 512、1,024、2,048 条已成功轨迹。前三列不用参考补丁：随机抽、限制每仓库配额以分散取样、集中在成功轨迹多的核心仓库。</p>
</div>
</div>
<p>后三列利用参考补丁特征，分别偏好多文件、改动大、多个特征综合。基座、微调超参数和 mini-swe-agent 框架不变，不加 RL。这是从成功轨迹池内挑法的比较，不是有无质量门槛的比较。</p>
</div>
</section>

从编程智能体的角度看，有 2,048 个名额，随手随机抽，还是要尽量铺到很多仓库？或者反而只留几个？“少就是多”这个思路，在做专用模型时特别有吸引力。

假设我根本不要求它把全 GitHub 上的 issue 都解掉，只想把 PyTorch 做得特别好。那我会希望问题在机器学习这一块内部足够多样，又跟 PyTorch 的工程环境接近。去看 PR、对应的验收和参考解，就有办法围绕这种用途决定要收什么。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 最弱一格也比基座高 22 个点"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 59：Orchard · Base vs. worst SFT setting。最弱一格也比基座高 22 个点" /></figure>
<span lang="en">Orchard · Base vs. worst SFT setting</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:11:12</time></div></header>
<div>
<h4 id="p59-title">最弱一格也比基座高 22 个点</h4>
<p>灰色基座 22.0%，右柱下半是同一高度，红色部分再加 22 个点，合计 44.0%。对应下一页 512 条、分散仓库的设置。</p>
</div>
</div>
<p>作者按表 8 的基座和表 10 的最低格作此比较。表 8 基座行标 OpenHands，表 10 标 mini-swe-agent；严格比较六种挑法，应在表 10 内横读，不能说跨表之差隔离了所有框架影响。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>只见投影。1:11:12.85–1:11:13.10 可辨双柱，跳转取整秒，宜稍候暂停。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 固定一列看增长，固定一行看差距"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 60：Orchard · SFT-only resolve rate。固定一列看增长，固定一行看差距" /></figure>
<span lang="en">Orchard · SFT-only resolve rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:11:14</time></div></header>
<div>
<h4 id="p60-title">固定一列看增长，固定一行看差距</h4>
<p>SWE-bench Verified 解决率（%）。把英文原表转置，列是轨迹数，行是选择策略。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">选法</th><th scope="col">512</th><th scope="col">1,024</th><th scope="col">2,048</th></tr></thead>
<tbody>
<tr><td>随机</td><td>45.8</td><td>50.3</td><td>52.8</td></tr>
<tr><td>分散仓库</td><td>44.0</td><td>49.0</td><td>52.2</td></tr>
<tr><td>集中仓库</td><td>47.9</td><td>51.3</td><td>53.4</td></tr>
<tr><td>多文件</td><td>47.5</td><td>51.6</td><td>54.2</td></tr>
<tr><td>大改动</td><td>49.5</td><td>52.2</td><td>52.9</td></tr>
<tr><td>综合</td><td>48.1</td><td>52.1</td><td>53.7</td></tr></tbody>
</table><p>分散仓库一行从 44.0 到 52.2，增加 8.2 个点。三列里最好减最差依次为 5.5、3.2、2.0。这里扩量的收益大于小预算下改选法的极差，但大改动一行最后一次翻倍只多 0.7 个点，不能声称任一次翻倍都更好。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:13.15 投影已经翻到表格，1:11:14.8 全屏。</p>
</div>
</section>

真把这些选法放在一起比，在数据没被严重污染的前提下，我的判断通常还是多一点有利。这里的消融实验问的是，刻意偏向某些特征能多带来多少提升。先确保题是有效的，能可靠运行，模型学到的确实是你想教的那种技能，然后再谈规模。

<h3 id="quick-flip" tabindex="-1"><time class="recording">1:11:53</time>–1:11:58　快速翻过的四页在讲什么？</h3>

> **画面与口述**　从约 1:11:53 起连翻数页。老师在 1:11:55 说，时间不多，AgentRefine 也跳过。下面补读的是屏幕和 PDF 的内容，不把这些细节算成口头讲授。第 62 页在两个整秒之间闪过。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 换环境后，柱子的高低反过来"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 61：AgentRefine · Held-in and held-out。换环境后，柱子的高低反过来" /></figure>
<span lang="en">AgentRefine · Held-in and held-out</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:11:53</time></div></header>
<div>
<h4 id="p61-title">换环境后，柱子的高低反过来</h4>
<p>纵轴是完成进度百分比。左侧训练分布内的 ALFWorld，蓝色 Agent-FLAN 高于橙色 AgentRefine；虚线右侧的 BabyAI、SciWorld、PDDL、Jericho，橙色均更高。</p>
</div>
</div>
<p>这里比较进度，不是全任务成功率。右图预告一种做法：生成不同环境中的交互，并在训练中区分错误和修正。老师快速翻过这一组，以下按课件解读。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:53.15 可辨两色柱图；整组快速翻过。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 陌生环境里，失败长什么样？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 62：Format · Logic · Repetition。陌生环境里，失败长什么样？" /></figure>
<span lang="en">Format · Logic · Repetition</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:11:54</time></div></header>
<div>
<h4 id="p62-title">陌生环境里，失败长什么样？</h4>
<p>格式错误：点击动作名拼错，执行器读不懂。推理脱节：刚说杯子在水槽，下一步却去冰箱。重复生成：连续观察，既没得到新信息，也没换策略。三项都是示例，不是频率排名。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:54.15–1:11:54.55 可见，1:11:54.3 三格清楚。跳转先到该秒开头。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 在错误后面接上能学的纠正"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 63：AgentRefine · Refinement tuning。在错误后面接上能学的纠正" /></figure>
<span lang="en">AgentRefine · Refinement tuning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:11:54</time></div></header>
<div>
<h4 id="p63-title">在错误后面接上能学的纠正</h4>
<p>左半生成不同角色、脚本和任务，模拟多轮互动；规则检查动作，模型评估质量，不合格的回去重做。右半把观察放进输入，把思考和动作整理成助手回复。</p>
</div>
</div>
<p>红叉那一步保持可见但不计训练损失，随后纠正和正确收尾才计损失。若删除整段出错历史，模型见到的就不再是“出了这个错该怎么办”。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:54.6 起切入，1:11:54.7 已见流程图。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 能纠错和见得广，解决不同问题"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 64：Self-correction and diversity。能纠错和见得广，解决不同问题" /></figure>
<span lang="en">Self-correction and diversity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:11:56</time></div></header>
<div>
<h4 id="p64-title">能纠错和见得广，解决不同问题</h4>
<p>训练纠正动作，针对环境稍变就卡住的问题；增加场景及思考路径的多样性，针对只记住某一条固定路线的问题。这是作者对其迁移实验的解释，不保证任意新环境都能应对。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:56.4 仍有叠化，1:11:56.5 两条文字清楚。</p>
</div>
</section>

<h3 id="specialist" tabindex="-1"><time class="recording">1:11:58</time>–1:12:59　如果目标从通用变成 SymPy 呢？</h3>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 一个真实仓库，怎样变出很多题？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 65：SWE-smith · One environment per repository。一个真实仓库，怎样变出很多题？" /></figure>
<span lang="en">SWE-smith · One environment per repository</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:11:57</time></div></header>
<div>
<h4 id="p65-title">一个真实仓库，怎样变出很多题？</h4>
<p>从源码和已有单测开始，先让智能体装依赖、试跑测试，开发者据此整理可复用的构建环境。通过程序改动、模型生成、组合缺陷或映射真实 PR 构造题目。</p>
</div>
</div>
<p>产物要同时有环境、问题描述、带缺陷的改动和核实过的测试。图注是 128 个真实仓库、五万多道题，不是五万多条已经成功的专家示范。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:57.6 短暂切入，老师随即接回上节课。</p>
</div>
</section>

回到上次讲过的 SWE-smith。我们用许多策略造出很多题，这里大约五万道。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 总量不变，改取材范围"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 66：SWE-smith · 700 expert trajectories。总量不变，改取材范围" /></figure>
<span lang="en">SWE-smith · 700 expert trajectories</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:11:59</time></div></header>
<div>
<h4 id="p66-title">总量不变，改取材范围</h4>
<p>左图四个大格，右图一百个小格，格子代表仓库。每场实验都取 700 条专家轨迹，比较来源集中或分散；不是给每个仓库配 700 条，也不是同一批记录原样复制。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:11:59.0 两页叠化，1:11:59.1 两组方阵清楚。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 专攻一库，和扩大覆盖，谁得益？"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 67：Specialization vs. repository diversity。专攻一库，和扩大覆盖，谁得益？" /></figure>
<span lang="en">Specialization vs. repository diversity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:12:08</time></div></header>
<div>
<h4 id="p67-title">专攻一库，和扩大覆盖，谁得益？</h4>
<p>左图分非 SymPy 和 SymPy 两组，纵轴为解决率。黄柱是 7B 广采与专训，蓝柱是 32B 原模型与加训。右图横轴为仓库数，固定 700 条轨迹，纵轴约从 10.3% 经 11.5%、12.9% 到 15.1%。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">模型与处理</th><th scope="col">非 SymPy</th><th scope="col">SymPy</th></tr></thead>
<tbody>
<tr><td>7B 广采</td><td>15.3%</td><td>13.6%</td></tr>
<tr><td>7B 专训</td><td>14.0%</td><td>21.2%</td></tr>
<tr><td>32B 原模型</td><td>40.2%</td><td>33.3%</td></tr>
<tr><td>32B 再专训</td><td>38.3%</td><td>42.4%</td></tr></tbody>
</table><p>专门评测只用 2022 年 1 月 1 日以后 22 道 SymPy 题。定向训练提高目标库分数，其他题却略降。右图趋势被作者概括为近似对数增长，不是按仓库数线性外推。</p><p><strong>版本差异：</strong>上一页和论文正文写 4、25、50、100 个仓库，右图第一个刻度却印成 5。课件截取的图 4、5 对应指定阅读 arXiv v1 的图 5、6。保留这一差异，不把首点当作精确拟合依据。</p>
</div>
</section>

要是只想做一个特别擅长 SymPy 的模型，还需要把原来那个检查点所用的、铺得很广的约五千条轨迹全部训一遍吗？

我想强调的是两种情况。第一，计算预算固定，留少一些、只用高质量的题，可能是好主意。第二，你的用途非常具体，没打算做一个通才，那就让选题直接服务于那个用途。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 同量筛选和直接扩量，是两个对照"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 68：The Verification Horizon · Filtering and scale。同量筛选和直接扩量，是两个对照" /></figure>
<span lang="en">The Verification Horizon · Filtering and scale</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:12:58</time></div></header>
<div>
<h4 id="p68-title">同量筛选和直接扩量，是两个对照</h4>
<p>三柱是 OpenHands 上三次运行的平均分：随机取 9,139 条得 21.61；评估器选同样多得 23.52；用全部 19,050 条得 24.75。前两组相差 1.91 分。</p>
</div>
</div>
<p>论文表 10 里“全部”也已过基础规则，只是没再用评估器筛。小组取第 426 步末次检查，大组最高点在第 600 步，计算量不同；第 300 步时三组依次是 21.22、22.43、23.14。这里按表中两组 9,139 作比较，同页方法段另有 9,294 的记载。</p>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:12:58.05–1:12:59.3 的讲台投影可辨三柱，没有单独的全屏镜头。</p>
</div>
</section>

> **画面**　比较三种训练集的柱图只在讲台投影上短暂停留。讲师没有在这里逐柱报数；表 10 的步数差别尤其容易被快翻略过。

<h3 id="takeaway" tabindex="-1"><time class="recording">1:12:59</time>–1:14:52　哪些检查不随模型变，哪些必须重做？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 把五件事交给不同的证据"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 69：A practical checklist。把五件事交给不同的证据" /></figure>
<span lang="en">A practical checklist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:13:00</time></div></header>
<div>
<h4 id="p69-title">把五件事交给不同的证据</h4>
<p>先验证题，再量当前难度；审计成功怎么来的，为保留的失败补上标签；最后从不同来源扩量。前两项针对练习环境，中间两项针对可学的行为，末项针对总体配比。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>画面：</strong>1:12:59.35 已切到投影清单；1:13:04.4 切出整页。</p>
</div>
</section>

这就差不多是我们这门课的数据部分了。下次转到评测。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 最后一关，要在新题上回答"><img src="../../sources/rebuild/lec12/originals/cs329z-12-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 70：Next: Did the agent actually improve?。最后一关，要在新题上回答" /></figure>
<span lang="en">Next: Did the agent actually improve?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:13:16</time></div></header>
<div>
<h4 id="p70-title">最后一关，要在新题上回答</h4>
<p>左边回到漏斗，终点框出混合训练集。右边分三层：能稳定验收且难度合适的任务；经过过程审计、也不浪费失败信息的轨迹；按预算和覆盖目标决定的配比。</p>
</div>
</div>
<p>页底留下下一讲的问题：用什么证据说明得到的是更能干的智能体，而不是更会适应这批练习的智能体？</p>
</div>
</section>

从刚才那座倒金字塔的顶部开始，有一大池候选。最早的几项判断相对不那么依赖模型：题和验收对得上吗？验收可信不可信？环境清理过没有，还有没有不该有的空子？

往下走到可学性、该拿什么练 RL、该模仿哪些记录，就越来越离不开具体条件。一边是模型现在到了哪一级，另一边是你实际有多少资源、究竟想优化什么。这些条件最后都会体现在你留下的轨迹上。

下一讲会再遇到环境，但问题不同了：人们拿什么测智能体的不同能力？数据又怎样影响这些评测？二者会互相推动。**好的评测告诉我们缺什么数据；模型变强了，评测也得更难。**

<h3 id="end-card" tabindex="-1"><time class="recording">1:14:52</time>–1:14:57　片尾</h3>

讲台画面淡出，恢复 Stanford Engineering 字标。英文面板最后一个时间点没有文字，未见新的题目或演示。

## 课后精读：题面既能改变示范，也能改变筛选

<h3 id="reading-smith" tabindex="-1">给教师更多提示，学生就学得更好吗？</h3>

**指定阅读补充，非课堂发言。** 上面说只选成功会偏向教师的强项。SWE-smith §4.1 表 5 做了一个更细的对照：就算解的是同一批问题，改一改题面，收上来的示范也会变。

从 600 个 PR Mirror 任务出发，分别用固定模板、给出一项修复前失败而修复后应通过的测试信息、让语言模型写题面，或用原 issue。先请专家模型跑，保留成功轨迹。只看第二列，哪种题最划算？

| 题面 | 专家成功轨迹 | 学生 Verified 解决率 |
| --- | ---: | ---: |
| 固定模板 | 259 | 6.4%（±1.5） |
| 给测试信息 | 390 | 7.3%（±1.9） |
| 模型写题 | 328 | 7.7%（±1.5） |
| 原始 issue | 319 | 7.8%（±1.8） |

这里两列的分母换过。为比较学生，作者把每组**实际用于微调**的成功示范截到共同下限 259 条，再上另一套 500 题的试卷。提供测试信息多得了 62 条候选示范，却没有让学生的点估计高过模型写题组。误差范围又重叠，不能从中宣布 7.7 显著赢了 7.3。

比较学生的动作更有意思。模型写题组在 500 次作答中有 379 次尝试复现问题；给测试信息组只有 127 次。用户若只给症状，不会替你指出该测什么，省下来的很可能恰是你想让学生学的步骤。这里测到的是行为差别，没有测到模型的动机。

**再换难度，不换条数。** 专家在易、中、难题上的解决率依次是 58.6%、41.0%、17.0%。再从做成的示范里各取 500 条，按难度分 1、5、9 混配。比如 375 条易题、125 条中题，平均分就是 2。四组难度均值 2、4、6、8 对应学生 pass@1 为 12.4%、10.8%、13.6%、12.2%，没呈现单调关系。这里研究的是 SFT 示范，不是 [四次试做筛 RL 题](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p29)。

要看范围而非难度，回到[固定 700 条的仓库覆盖实验](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p67)。这些对照把某一项固定住，不代表训练词元、教师采集费都相等。论文也把实现放在 Python 生态里，主要拿微调展示效果，不能把数值承诺给别的语言或 RL。

<h3 id="reading-validators" tabindex="-1">谁来检查那个说“通过”的人？</h3>

**指定阅读补充，非课堂发言。** 在 Shankar 等人的实验中，先把两件事拆开：什么值得检查，以及用哪一个检查器实现它。比如“产品说明不应带负面评价”，可以写一个短语名单，也能让模型判断整段语气。两者名义上用的是同一条要求，拦下的文字却可能完全不同。

SPADE 自动生成条件和实现，再选尽量小的一组。EvalGen 先让人确认条件，然后拿每条管线 16 份有人工判断的输出来选实现。作者另外准备了可供对照的整批结果：两位作者为 84 份医疗信息抽取、100 份商品描述评定好坏。前者有 27 份坏输出，后者有 49 份。原来把误拒上限定为 10%；商品组 SPADE 找不到合适的解，两种办法在该组都改用 40% 上限。

| 任务与方法 | 检查数 | 坏结果拦截率 | 好结果误拒率 |
| --- | ---: | ---: | ---: |
| 医疗 · EvalGen | 3 | 0.33 | 0.10 |
| 医疗 · SPADE | 5 | 0.33 | 0.10 |
| 商品 · EvalGen | 4 | 0.73 | 0.39 |
| 商品 · SPADE | 9 | 0.49 | 0.39 |

拦截率（coverage）只在人工判坏的那组问“有任一条检查拦下吗”；误拒率（FFR）只在人工判好的那组问“有没有被错拦”。附录 A.3 把前者和 **1 − FFR** 取调和平均。商品组的进步主要来自抓住更多坏结果，并没有少错杀；医疗组是用更少检查达到同一水平。不能说只要有人参与，每个任务上误拒都会下降。

九位从业者参加的另一项研究做的是推文实体抽取。遇到带话题标签的实体，到底是不准输出井号，还是不能抽出只在标签里出现的实体？只查符号，前者或许过关，后者就完全没测到。还有人先写“全是专有名词”，看过样例后认为“多数是”才合心意。**标准也会在看样例的过程中变化。**

碰到分歧，先让两位审阅者指出各自依据的判例。若是判法没实现原要求，就修检查器；若是大家重新定义了好答案，就给新标准编号、重标受影响的旧例，再拿独立样本复查。不要悄悄换了尺子，还把两次分数当成模型能力在变化。

## 引用与来源

- [Stanford CS329Z 秋季课表](https://cs329z.stanford.edu/#schedule)，2026 年 11 月 2 日，Data Selection & Quality；[英文课件，物理页 1–70](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf)，署名 Diyi Yang、Michael Ryan、John Yang。插入嘉宾课后，本站序号 12 对应原站视频标题 Lecture 11。
- [Stanford Online · John Yang 英文课堂](https://www.youtube.com/watch?v=y2cwbmOy12U)，时间以该版为准。常青藤名校课上传的[双语硬字幕第 12 分 P](https://www.bilibili.com/video/BV19oWg67EKK/?p=12)仅用于抽点校读，非官方入口。两版播放器标长分别为 1:14:57 与 1:14:58，未把差值平移到每个时间点。
- Chowdhury 等，[Introducing SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)（2024，2025 年修订），样本 14520、Annotation Criteria、Dataset construction、Annotation Results、Performance 与按难度分层。
- John Yang 等（2025），[SWE-smith: Scaling Data for Software Engineering Agents](https://arxiv.org/abs/2504.21798v1)，课表主阅读，§3、§4.1 表 5、图 5–6、§6。
- Shreya Shankar 等（2024），[Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences](https://arxiv.org/abs/2404.12272v1)，课表主阅读，§4.2、§5 表 1、§6、§7.3、附录 A.3。
- Zhou 等（2023），[LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206v1)，课表补充阅读，摘要；一千组提示与回答。
- Meta FAIR CodeGen Team（2025），[CWM: An Open-Weights LLM for Research on Code Generation with World Models](https://arxiv.org/abs/2510.02387v1)，PDF 第 6 页表 1 及去重段；世界模型的数据目的。
- Raoof 等（2026），[OpenThoughts-Agent: Data Recipes for Agentic Models](https://arxiv.org/abs/2606.24855v1)，图 1、表 1；七项平均与 100 题子集。
- Liu 等（2024），[APIGen: Automated PIpeline for Generating Verifiable and Diverse Function-Calling Datasets](https://arxiv.org/abs/2406.18518v1)，§3.1–3.2，生成与三关验证。
- Ye 等（2026），[CodeMidas: Scaling Agentic Coding RL Environments from Code Itself](https://arxiv.org/abs/2609.22068v1)，图 1，§3.3–3.4，§5 图 7、8；5k 与 8k 取材。
- Yu 等（2025），[DAPO: An Open-Source LLM Reinforcement Learning System at Scale](https://arxiv.org/abs/2503.14476v2)，图 3(b)，式 11 和动态采样段。
- Du 等（2026），[LEGO-RL: Harness-Native Reinforcement Learning for Coding Agents](https://arxiv.org/abs/2608.17393v1)，§4.3 与图 5、6；四次筛选、八次分布、四池消融。
- Qi 等（2024），[WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning](https://arxiv.org/abs/2411.02337v3)，第 4 页出题机制，表 1；70B 另对 v1、v2。
- Qwen Team（2026），[The Verification Horizon: No Silver Bullet for Coding Agent Rewards](https://arxiv.org/abs/2606.26300v2)，图 2、5，表 2、3、10；只取风险、评测和防守结果。
- Zheng 等（2026），[SWE-Prime: Fewer Trajectories, Better Performance](https://arxiv.org/abs/2608.27449v1)，图 2、第 5 页 Segment Filtering、表 1。
- Wang 等（2024），[Learning From Failure: Integrating Negative Examples when Fine-tuning Large Language Models as Agents](https://arxiv.org/abs/2402.11651v2)，PDF 第 3–4 页；请求标记、正负样本对照。
- Lan 等（2025），[Exploring Expert Failures Improves LLM Agent Tuning](https://arxiv.org/abs/2504.13145v2)，图 1、第 6 页接续模拟、表 3 WebShop 11k。
- Ye 等（2025），[LIMO: Less is More for Reasoning](https://arxiv.org/abs/2502.03387v1)，课件比较项，初版摘要；817 个数学样本。
- Xiao 等（2025），[LIMI: Less is More for Agency](https://arxiv.org/abs/2509.17567v2)，图 1、4，表 1、2、4；数据来源和评测范围。
- Peng 等（2026），[Orchard: An Open-Source Agentic Modeling Framework](https://arxiv.org/abs/2605.15040v3)，表 8、表 10 及紧随其后的规模与选法讨论。
- Fu 等（2025），[AgentRefine: Enhancing Agent Generalization through Refinement Tuning](https://arxiv.org/abs/2501.01702v2)，摘要与图 4；分布外表现、错误损失掩码。
