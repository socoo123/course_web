---
source: John Yang · Stanford CS329Z · Fall 2026 · 10 月 28 日 · What Data Do Agents Need?
video: Stanford Online · HbgZFwWj4vY · Lecture 10 · 1:24:37
license: 课程、课件及所引作品归原作者。课堂逐段独立译述；在线原页由浏览器从斯坦福官网载入，未获整套公开转载许可。
status: 节标题按英文转写面板定位讲述；课件时间取原片能辨认的整秒画面，优先全屏。第 19、21、46 页见教室投影，第 64 页只见投影局部。快翻另注实见时刻；未辨清的问话不补写成原话。
---

# 智能体需要什么数据？ · 课堂译述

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

## 如果外围程序不变，模型还能怎么进步？

<h3 id="intro" tabindex="-1"><time class="recording">00:00</time>–01:44　为什么下半学期从数据讲起？</h3>

> **片头**　开头是 Stanford Engineering 字标，约 00:05 画面转黑，00:06 看到讲台和投影。字幕面板把问候列在 00:00。

大家好，我是 John，读博第三年。过去我主要做编程智能体，大家也许听过 SWE-bench、SWE-agent，还有近来的 ProgramBench。这几项工作我都参与过。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 智能体需要什么数据？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 01：What Data Do Agents Need?。智能体需要什么数据？" /></figure>
<span lang="en">What Data Do Agents Need?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:28</time></div></header>
<div>
<h4 id="p01-title">智能体需要什么数据？</h4>
<p>封面列出 Diyi Yang、Michael Ryan、John Yang。今天由 John Yang 讲，问题是：怎样把“解决过一道题”变成模型能学的东西？</p>
</div>
</div>
<p class="text-sm text-ink-2">00:06 讲台后已能看到标题；时间标在随后切入的整页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 从搭系统转到收集数据"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 02：Roadmap · System, Data, Evaluation。从搭系统转到收集数据" /></figure>
<span lang="en">Roadmap · System, Data, Evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><time class="recording">00:31</time></div></header>
<div>
<h4 id="p02-title">从搭系统转到收集数据</h4>
<p>按颜色读这张路线图。绿色是模型和外围系统，从检索、工具到记忆、多智能体与优化；蓝色是数据，今天看数据形态，下一讲才谈筛选。珊瑚色是基准和裁判，粉色是安全、编程等专题。</p>
</div>
</div>
<p>这是一张概念地图，不是包含嘉宾场次的逐周日历。</p>
</div>
</section>

进到课程的后半程，先想想我们已经做到了什么。最初我们连“什么算智能体”都得讲起，后来有了 ReAct 循环和检索增强生成。再往上加记忆，让多个智能体协作，最近还讨论了怎么优化围在语言模型外面的系统。

接下来我们换个角度，把这些系统拆开，挑几件事细讲。今天和下次都讲数据，然后讲评测。等到课的最后几讲，再从一般原理落到具体类型的智能体。

<h3 id="roadmap" tabindex="-1"><time class="recording">01:44</time>–03:33　两年前连终端都用不好，什么变了？</h3>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 看数据如何生成，也看它会教错什么"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 03：Roadmap · What Data Do Agents Need?。看数据如何生成，也看它会教错什么" /></figure>
<span lang="en">Roadmap · What Data Do Agents Need?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">01:43</time></div></header>
<div>
<h4 id="p03-title">看数据如何生成，也看它会教错什么</h4>
<p>四段预计用时：动机和类型各 10 分钟，采集与合成 45 分钟，意外学到的行为 15 分钟。框里的主张很强，把近两年的进展几乎都归给大规模智能体数据。</p>
</div>
</div>
<p class="text-ink-2">读法：先把这当作讲者提出的解释。后面的固定模型对照能说明数据选择确实有影响，不能把整个行业两年的进步按原因精确分账。</p>
</div>
</section>

上次优化的是脚手架。今天试着让语言模型本身更会做事，主要手段是换训练数据。我会尽量按这四块分配时间。先告诉大家，听的时候心里可以带着什么问题。

2023 年刚出 SWE-bench 时，模型连写一条合适的终端命令都有困难，更不用说接着用返回结果。现在看看 Terminal-Bench 上那些任务。外围程序当然进步了，但模型自己也更愿意、更能够连续动手。我的判断是，数据在其中起了很大的作用。

所以先拿它和预训练用的词元作比较，再翻一批论文，看研究者怎样大规模生产这类数据。最后要问一个不那么舒服的问题：我们费这么大劲教模型，会不会教出一些并不想要的行为？有问题随时打断。

<h3 id="frozen" tabindex="-1"><time class="recording">03:33</time>–04:21　模型不动，和让模型自己学，有什么差别？</h3>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 已经有互联网文本，还缺什么？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 04：Motivation。已经有互联网文本，还缺什么？" /></figure>
<span lang="en">Motivation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">03:38</time></div></header>
<div>
<h4 id="p04-title">已经有互联网文本，还缺什么？</h4>
<p>先把模型参数和包在模型外面的程序分开。只有分清准备改变哪一个，才能说清接下来需要的数据。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 优化对象从周围的程序移到权重"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 05：Frozen LM → LM weights。优化对象从周围的程序移到权重" /></figure>
<span lang="en">Frozen LM → LM weights</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">03:39</time></div></header>
<div>
<h4 id="p05-title">优化对象从周围的程序移到权重</h4>
<p>左图的锁表示语言模型不更新。示范、提示、工具、检索器围着它，可分别调整。右图把数据送往模型权重；箭头上的 SFT 和 RL 分别是监督微调、强化学习。</p>
</div>
</div>
</div>
</section>

想想前面的设计。可以给模型装工具、添记忆、让别的智能体来帮忙；也可以改变它走的流程，是按 ReAct 边想边做，还是做完再反思，或者先规划再执行？这里有一个共同假设：模型冻住了。你改变它干活的条件，却没有为了这项任务去改它本身。今天要直接碰这个假设。

<h3 id="data-market" tabindex="-1"><time class="recording">04:21</time>–07:05　权重都能下载了，还有什么买不到？</h3>

在斯坦福谈动机，当然得从创业和钱讲起。先看几条线索。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 为什么重视厂商没有发布的那部分？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 06：Data as a differentiator。为什么重视厂商没有发布的那部分？" /></figure>
<span lang="en">Data as a differentiator</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">04:22</time></div></header>
<div>
<h4 id="p06-title">为什么重视厂商没有发布的那部分？</h4>
<p>左上是 Percy Liang 的 CS336 数据课，左下是 James Betker 谈数据集的文章；右上是 Llama 3 报告中语料清洗的文字，右下是 Kimi 的模型页面。能读训练方法、下载权重，不等于拿到了可复现训练的语料和配比。</p>
</div>
</div>
</div>
</section>

Percy 在讲从零训练语言模型时说，最要紧的是把数据做对。来做个思想实验。三年前的模型结构，配今天的数据；今天最好的模型结构，配三年前的数据。你会押哪边？我更看好今天的数据。架构也很重要，但我觉得那方面的改进相对渐进。

去翻一翻前沿实验室发的东西。研究员会专门写文章谈数据；哪怕是发布模型权重的团队，像 Llama 3、Kimi、MiniMax、DeepSeek，也很难让你拿到那套训练数据。我觉得这个落差就很能说明问题。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 付款曲线能证明什么？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 07：Quarterly Payouts in New Marketplaces。付款曲线能证明什么？" /></figure>
<span lang="en">Quarterly Payouts in New Marketplaces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">06:12</time></div></header>
<div>
<h4 id="p07-title">付款曲线能证明什么？</h4>
<p>左图按平台发展年次画季度付款额，Mercor 后段上升比 Airbnb、Uber 陡。右边是人才交易、训练环境投资和估值的报道，并非同一口径的采购账目。</p>
</div>
</div>
<p class="text-ink-2">讲者口头把 Mechanize 概括成谷歌买下的公司；图中标题写的是逾 15 亿美元的人才交易，不能直接当作购买训练数据的价格或并购条款。</p>
</div>
</section>

再看供给方。如果有同学想做给别人供应数据的创业公司，可以来找我，我愿意投一点。说回正题，Mercor 是个例子，Mechanize 则花力气搭非常精细的环境。近一两年买卖双方都多了起来。

想想 2018、2019 年那一波，像 Scale AI，有些需求相对基本：拿到一大批网页，就有东西喂给预训练了。现在客户要的可能是一段段轨迹、一个个环境。和交付大堆无结构文档相比，光是产品要做成什么形状就复杂多了。

<h3 id="lab" tabindex="-1"><time class="recording">07:05</time>–10:36　读了一本实验教材，还需要实验室吗？</h3>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 材料从可读变成可交互"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 08：Internet text · Conversations · Environments。材料从可读变成可交互" /></figure>
<span lang="en">Internet text · Conversations · Environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">07:10</time></div></header>
<div>
<h4 id="p08-title">材料从可读变成可交互</h4>
<p>左起是预训练看文本、监督微调与人类反馈强化学习用对话、强化学习进环境练习。右侧 Karpathy 的短文强调，能试动作、看后果，才有机会超越示范。环境还可以拿来评测。</p>
</div>
</div>
<p>这是在标记典型搭配。中栏的 RLHF 本身就含强化学习；右栏强调带交互的环境，并非说 RL 只能出现在最后一栏。</p>
</div>
</section>

还记得 Michael 在开头几讲介绍的训练吗？给模型大量网页和书，反复练预测下一个词元，用困惑度之类的指标看学得怎样。可你想要的是能跟人对话的助手，不是个把句子续下去的程序。到 2022、2023 年前后，中间训练和微调的作用就特别显眼了，早期 ChatGPT 就是大家熟悉的转变。

再往后是 2025 年初的 DeepSeek-R1。到现在，数学推理、编程推理和执行动作越来越常放在一起谈，又多了用强化学习做后训练的阶段。每种目标背后都有相应的材料。今天抓住两种：用来示范的对话或轨迹，用来练习的环境。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 回答报错，还是把测试跑通？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 09：What’s possible in an environment。回答报错，还是把测试跑通？" /></figure>
<span lang="en">What’s possible in an environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">09:27</time></div></header>
<div>
<h4 id="p09-title">回答报错，还是把测试跑通？</h4>
<p>左边是日期解析的网上问答，建议先转换输入。右边先定位函数，测试复现类型错误，修改后重测，末行写着 1 项通过。右栏多的证据不是建议更长，而是环境确实给出了两次不同的反馈。</p>
</div>
</div>
<p>一次通过仅覆盖那一个检查。把整张终端记录贴进文本，可让模型见过这段过程，却不会使它有机会试另一种修改。</p>
</div>
</section>

但网上不是已经什么知识都有了吗？为什么还要额外花数据和算力？把互联网想成一本很全的教材。读化学书和亲自做一次滴定不一样。后者要进实验室，要把书上的知识用在一次次实际操作里。

换成编程，GitHub 上有读不完的 Python 源码。但只读代码表面，你没有真的运行它，没有装依赖、看到标准输出，再据此改一次。环境的价值就在于让这个来回真的发生。

<h3 id="budget" tabindex="-1"><time class="recording">10:36</time>–12:14　有一千条轨迹，只练得起一百条怎么办？</h3>

先不着急回答。环境也有同样的问题。等会儿看每一种生产流程时，请先问：它生成的东西质量如何？代表了什么能力？漏掉了哪些事情？有了很多以后，你又凭什么选其中几个？

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 同样多的轨迹，应该看哪条线？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 10：Dataset size vs. accuracy。同样多的轨迹，应该看哪条线？" /></figure>
<span lang="en">Dataset size vs. accuracy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">10:39</time></div></header>
<div>
<h4 id="p10-title">同样多的轨迹，应该看哪条线？</h4>
<p>横轴是监督微调的轨迹条数，316、1 千、3.16 千、1 万、3.16 万、10 万近似等比排列；纵轴是准确率（%），三图的刻度不同。左为 SWE-bench Verified 的 100 题子集，中为 Terminal-Bench 2.0，右为七项基准平均。</p>
</div>
</div>
<p>红、橙是 OpenThoughts-Agent 配 Qwen3-32B、8B，蓝、青是 Nemotron-Terminal-Corpus 配同样两个尺寸。紫色把 SERA 的 32B 结果按运行框架分开：实线用 SWE-agent，虚线用 Terminus 2，右图点线取较好的框架。两条灰色水平线是未做这轮训练的基座。</p>
<p><strong>试读 1 万条这一列。</strong>左图紫色实线约 44%，高于红线约 35%；中图紫色虚线约 8%，低于红线约 17%。红线到 10 万条时右图约 45%。紫线没有一直画到 10 万，不能在空白处替它补一个点。要比较配方，先固定模型尺寸、预算和评测；框架也变了就不能把差距全算给数据。</p>
<p class="text-sm text-ink-2">原论文图 1 脚注还说明，SERA 最多 4.7 万条；不要把横轴的最右端当成每条线都到达的训练量。</p>
</div>
</section>

OpenThoughts-Agent 把能拿到的许多智能体数据汇到一起，候选轨迹已经是几十万、上百万的量级。可训练预算是有限的。看横轴，从 316 条一路到十万条。固定在同一列，不改条数，换个组合，最后的表现就可能相差很远。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 先有候选池，再谈怎么选"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 11：Today vs. next time。先有候选池，再谈怎么选" /></figure>
<span lang="en">Today vs. next time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">12:07</time></div></header>
<div>
<h4 id="p11-title">先有候选池，再谈怎么选</h4>
<p>第一格的勾表示动机讲完。接着分轨迹和环境、追踪数据怎么来、辨认副作用。虚线框把“到底选哪批训练”留给下次。</p>
</div>
</div>
<p class="text-sm text-ink-2">12:17 投影退回三张曲线，13:43 又能在讲台后看到这排方框。</p>
</div>
</section>

先停一下，有问题吗？

<h3 id="qa-purple" tabindex="-1"><time class="recording">12:14</time>–13:27　问答：紫线超过红线，是因为用了更多数据集吗？</h3>

**同学（前半句断续）：** 第一张图里，紫色和红色……是每一档里用的数据集数量不同吗？

> **画面 · 12:17**　讲台投影从路线图回到[三张曲线](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p10)，12:33 重新切到整页。要比较的是同一预算下的竖向距离。

**John：** 你想问，为什么在这张图上紫线比红线高，别的图却不是这样？紫线是华盛顿大学团队做的 SERA。看看它给的任务就明白了：拿一个 GitHub 仓库，读一条 issue，把它修好。它本来就很针对 SWE-bench。

如果你是做通用模型的，会希望在许多种智能体基准上都好用。可如果唯一目标就是把 GitHub 的问题修得特别好，你刚才的观察就很可能改变我们最后选什么配比。

<h3 id="qa-harness" tabindex="-1"><time class="recording">13:27</time>–14:43　追问：记录里还混着运行框架，怎么办？</h3>

**同学：** （提问声较轻，问句不完整；以下据讲者复述和回应整理。）

**John：** 这正是最后一节要讲的意外学习。除了奖励投机，还有对运行框架的过拟合。

> **画面 · 13:43**　投影左侧重新露出[本讲路线图](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p11)的方框，下面的讨论仍在回答同学。

假设你只拿 Codex 的运行记录来训练，可它用的工具集和 Claude Code 不同。模型不会自动分出哪部分是能力，哪部分只是框架要求。它只知道照着看到的分布学，其中就包括了框架。一个常用办法是在多种框架上训练，让它能按当下那套指令和工具来做。

## 模仿下一步，还是奖励做成的事？

<h3 id="trace" tabindex="-1"><time class="recording">14:43</time>–17:23　一次运行、运行记录和运行环境是一回事吗？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 记录和练习场能互相替代吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 12：Types of Agent Data。记录和练习场能互相替代吗？" /></figure>
<span lang="en">Types of Agent Data</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">14:48</time></div></header>
<div>
<h4 id="p12-title">记录和练习场能互相替代吗？</h4>
<p>分隔页。下面要对照两样都可以叫“数据”的东西：一次已经发生的过程，以及能够接收新动作的环境。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 一次作答的记录，和能再试一次的题"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 13：Trajectory · Environment。一次作答的记录，和能再试一次的题" /></figure>
<span lang="en">Trajectory · Environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">14:51</time></div></header>
<div>
<h4 id="p13-title">一次作答的记录，和能再试一次的题</h4>
<p>左边按顺序放入思考、动作、观察，再行动、再观察，直到提交。这一条轨迹可以供模型模仿。右边把任务说明、能动手的沙箱和能判成功的验证器合成练习题，允许走出多条路线。</p>
</div>
</div>
</div>
</section>

先想一段 ChatGPT 对话，或是 WildChat 那样的对话数据。把它按顺序存成 JSON。智能体轨迹和它很像，只是中间不全是人在说一句、模型回一句。

比如要修一个文件里的错误。模型先想看看文件系统，于是列出当前目录；目录内容就是观察。它看了以后决定切换目录，这一次也许连一行输出都没有。再列一次，打开文件……像 ReAct 那样，思考、动作、观察交织在一起，直到它决定提交。空输出也有位置，切换完它已经站在另一个目录里。

而环境是另一种东西。它规定能做哪些动作，接受一个动作，再把观察交回来。让模型在里面尝试完成一项任务，这次展开执行叫 **rollout**；把沿途发生的事记下来，就得到一条 **trajectory**。所以手里有一个环境，恰好是获取许多轨迹的好办法。

<h3 id="loss" tabindex="-1"><time class="recording">17:23</time>–18:21　下一步是谁说的？</h3>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 什么给模型看，什么让模型预测？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 14：Anatomy of a Trajectory · Loss mask。什么给模型看，什么让模型预测？" /></figure>
<span lang="en">Anatomy of a Trajectory · Loss mask</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">17:22</time></div></header>
<div>
<h4 id="p14-title">什么给模型看，什么让模型预测？</h4>
<p>系统规定编程助手有什么工具，用户报告嵌套模型的矩阵算错。接着定位函数、改动、运行复现程序、提交。右侧掩码里四个红格对应智能体发出的内容，系统、用户和工具的灰格只作条件。</p>
</div>
</div>
<p>例如定位结果指到了具体文件，下一步编辑就以它为条件；学的是如何据此编辑，不是把定位结果背成自己的回答。若有示范者写下的思路，也可放入红格。用文本、代码还是结构化工具调用，由外围框架规定。</p>
</div>
</section>

真实的记录不一定是人只提一次要求。比如你在编程助手里提出需求，它和工具你来我往，最后说好了。用户这时又来一句：“能把网站的颜色也改一下吗？”那同一条记录还可以接着往下走。

讲者转向屏幕左侧那列动作。训练时把位置停在下一条动作之前。前面的动作、观察都给它看，让它预测接下来该做什么。

> **校读**　口述说到掩码时有停顿和改口。按图中的红格读：计算监督损失的目标是智能体的输出。工具返回虽然不作为它要复述的答案，仍在后续动作能看到的上下文里。

<h3 id="verification" tabindex="-1"><time class="recording">18:21</time>–21:16　说“买好了”，怎么知道买的是你要的那双鞋？</h3>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 说明、沙箱、验收各问一句话"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 15：Problem statement · Sandbox · Verification。说明、沙箱、验收各问一句话" /></figure>
<span lang="en">Problem statement · Sandbox · Verification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">18:24</time></div></header>
<div>
<h4 id="p15-title">说明、沙箱、验收各问一句话</h4>
<p>左侧任务说想把视频缩为 1280 × 720，却仍得到 1920 × 1080。中间智能体在终端、浏览器、模拟器或真实系统里反复行动并接收观察。提交后，右边才用单元或端到端测试、量规或偏好来判定。</p>
</div>
</div>
<p>题面给的文件名是排查线索，不等于成功条件。智能体读过那个文件，不表示产物的分辨率已经对了。</p>
</div>
</section>

下面我会把后训练任务、沙箱、环境、RL 任务几个词换着用。现在抓住三个部分就行。

第一，问题说明。比如请到亚马逊买某件商品。第二，能真的行动的地方。浏览器打开网站，点击，看下一页，再按页面内容选择规格、下单。第三，等它交卷，到底买到了你指定的那双鞋吗？换成编程，是不是真修掉了那个错误？这就需要验证。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 反馈是按规则验，还是从几个答案里选？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 16：Code Tests · Rubrics · LM-as-a-Judge · Human Preference。反馈是按规则验，还是从几个答案里选？" /></figure>
<span lang="en">Code Tests · Rubrics · LM-as-a-Judge · Human Preference</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">19:33</time></div></header>
<div>
<h4 id="p16-title">反馈是按规则验，还是从几个答案里选？</h4>
<p>从左到右，确定性测试最容易复查但覆盖面窄；检查表可以由人或模型逐条判；模型裁判可比较两个以上结果；人类偏好让使用者挑喜欢的答案。往右适用的问题更开放，判定也更含糊。</p>
</div>
</div>
<p>课件把 SFT 预测对示范动作的信号也宽称为“奖励”。严格说，监督损失直接对齐目标词元；环境给整次尝试的分数并没有逐步标准答案。</p>
</div>
</section>

有的问题很适合确定性检查。比如让它实现归并排序，给一批乱序列表，运行后查结果排好没有。

再往外一步，OpenAI 的 GDPval 考的是经济上有价值的工作。可能要求按特定格式交付，答案却不唯一，几种结果都能满足要求。不好写成一个确定的等式时，就可以把条件列成量规，或请语言模型来评。

再开放一些，一段对话连唯一的评分表都很难写。不妨给同一个问题配两个候选答案，让人实际比较更喜欢哪个。像 Arena、斯坦福的 AlpacaEval，都能帮你想象这种比较的形式。这里说的是二选一，不是说它们的每一次判定都由真人完成。

<h3 id="two-routes" tabindex="-1"><time class="recording">21:16</time>–22:11　训练时必须照原路线走吗？</h3>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 同一批尝试可以分两路"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 17：Curate → SFT · Score → RL。同一批尝试可以分两路" /></figure>
<span lang="en">Curate → SFT · Score → RL</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">21:22</time></div></header>
<div>
<h4 id="p17-title">同一批尝试可以分两路</h4>
<p>一个环境产生多次尝试。上路先筛选，留下的动作成为模仿对象；下路按奖励给尝试不同的学习权重。筛选时可以参考分数，但留下整条去模仿，仍不同于按表现更新策略。</p>
</div>
</div>
</div>
</section>

微调很像模仿学习，也叫行为克隆：让一个模型尽量复现这批数据里表现出来的行为。强化学习则更像给它一块练习场。以这里讲的终局验收为例，你并没有指定它必须经过哪些步骤，主要看它有没有做成。这两种做法的算法细节，别的课讲得更深。

<h3 id="scale" tabindex="-1"><time class="recording">22:11</time>–23:26　八万五千个问题，要配八万五千套环境吗？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 三种计数不能相除"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 18：DeepSeek V3 and V3.2 · Compute。三种计数不能相除" /></figure>
<span lang="en">DeepSeek V3 and V3.2 · Compute</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">22:11</time></div></header>
<div>
<h4 id="p18-title">三种计数不能相除</h4>
<p>左边的 V3 是 14.8 万亿个预训练词元、150 万条 SFT 示例；8.5 万道 RL 提示来自后来的 V3.2。词元、完整示范、题面不是同一单位。</p>
</div>
</div>
<p>右边只对比 V3，单位是 H800 GPU 小时：预训练 266.4 万，中间阶段 11.9 万，后训练 5 千。柱高是示意，不按比例。下方另说 V3.2 的后训练预算超过预训练的 10%，并不是拿右图的 5 千除以 266.4 万。</p>
</div>
</section>

公开可看的数字不多，很多团队把这些当秘密。DeepSeek 给了难得的参照点。注意，八万五千说的是提示，是给模型的题目。底下的环境少得多。想象一个 GitHub 仓库：同一套安装好的代码，可以请模型在里面完成很多不同任务。

预训练仍占了大头。不能因为微调和强化学习耗费的总算力相对小，就小看它们在塑造最终行为上的影响。

> **数字校读**　讲者凭记忆说约 1,500 个环境，B 站字幕也作此数。DeepSeek-V3.2 报告引言写的是**超过 1,800 个不同环境**，配 85,000 条复杂提示。这里只用来说明题目数不等于环境数。

<h3 id="qa-overfit" tabindex="-1"><time class="recording">23:26</time>–24:21　问答：练一项练得太多，会丢掉别的本领吗？</h3>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 怎样把零星的记录变成一批练习题？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 19：Where does Agent Data come from?。怎样把零星的记录变成一批练习题？" /></figure>
<span lang="en">Where does Agent Data come from?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">23:27</time></div></header>
<div>
<h4 id="p19-title">怎样把零星的记录变成一批练习题？</h4>
<p>分隔页先问怎样生产。此前区分的两种产物，在下文常由同一条流程产生：先搭好能试的环境，试过一次又多了一条记录。</p>
</div>
</div>
<p class="text-sm text-ink-2">23:27 起，教室投影先显示这个问题。老师答完两轮提问，才继续讲下面的内容。</p>
</div>
</section>

**同学：** （23:31 的问句未辨清。）

**John：** 强化学习里有个相关说法叫模式坍缩。我换个更直观的例子：手上本来有个很不错的模型，接下来只拿编程智能体的轨迹给它做监督微调。它当然可能越来越会修 GitHub 上的错误。可这么做得太过，别的能力可能倒退。用传统机器学习的语言讲，就是过拟合的问题。最后一节还会回来谈。

<h3 id="qa-academic" tabindex="-1"><time class="recording">24:21</time>–25:09　追问：数据和训练都贵，学校里还能研究什么？</h3>

**同学（部分未听清）：** 要很多数据，训练又贵……是不是只能研究外面那层框架？

**John：** 这个观察很有道理。监督微调相对容易一点，毕竟手里有轨迹就可以拿来学。强化学习要花相当多的计算。近几年学术界在这个方向上确实做了不少评测、框架方面的工作。也有团队能做强化学习，但它对资源的要求确实更高。

## 请人示范，要录到什么程度？

<h3 id="sources-map" tabindex="-1"><time class="recording">25:09</time>–26:49　什么才算一种好采集办法？</h3>

现在大家对轨迹和环境应该有个初步的印象了。接下来把它们具体化。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 五条路线，按什么尺度比较？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 20：Human · Mined · Synthesized · Simulated。五条路线，按什么尺度比较？" /></figure>
<span lang="en">Human · Mined · Synthesized · Simulated</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">25:30</time></div></header>
<div>
<h4 id="p20-title">五条路线，按什么尺度比较？</h4>
<p>人工示范、从网上或现实痕迹挖掘、合成任务、合成轨迹、模拟用户或环境。每一路都要问：费用花在哪里，和实际使用像不像，规模能否扩大？同一做法在不同领域不一定划算。</p>
</div>
</div>
<p>总览把合成任务列在合成轨迹前，实际讲课先看轨迹，再看任务和环境。</p>
</div>
</section>

列成五类，是为了看清这些工作的关系，不是说世界上就这五个互斥的格子。做数据很有创造性。读每一篇论文时，先别满足于作者说环境质量好。

得用多少人工？请语言模型代做其中一环，又要付多少推理费？扩大十倍，哪项开销最先吃不消？环境够真实吗？验证是套一张很粗的量规，还是有单元测试？就算有测试，覆盖得全吗？这些问题要一起想。我稍微有点落后于时间表，下面会讲快些，有问题照样可以打断。

<h3 id="human" tabindex="-1"><time class="recording">26:49</time>–27:46　人做一遍，机器就有教材了吗？</h3>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 把人做过的事变成一条示范"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 21：Human Demonstrations。把人做过的事变成一条示范" /></figure>
<span lang="en">Human Demonstrations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">26:40</time></div></header>
<div>
<h4 id="p21-title">把人做过的事变成一条示范</h4>
<p>这一组先找人完成真实任务，记录工具站在旁边观察。接下来会看到，记录工具装在哪里，会决定哪些动作根本看不见。</p>
</div>
</div>
<p class="text-sm text-ink-2">讲台投影短暂出现分节标题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 动手与记录同时发生"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 22：Define · Perform · Record · Filter · Package。动手与记录同时发生" /></figure>
<span lang="en">Define · Perform · Record · Filter · Package</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">26:50</time></div></header>
<div>
<h4 id="p22-title">动手与记录同时发生</h4>
<p>先给真实网站或应用写目标，请标注员亲自完成，同时记录每一步的画面、点击和输入。剔除失败或噪声大的记录，查验结果，再按任务和步骤打包；需要时另附理由。</p>
</div>
</div>
<p>底部写成“任务 →（画面 1，动作 1）→（画面 2，动作 2）→ …”。每个括号把动作和<strong>做这个动作之前</strong>所见的画面配对；动作带来的变化要到下一张画面看。</p>
</div>
</section>

先看最直接的一类。找个人把任务做一遍，同时开一个记录工具，把他做的步骤留下来。后面两个例子分别来自网页智能体和操作整台计算机的智能体，后者常缩写成 CUA。

像 Amazon Mechanical Turk 上招来的标注员，或者由 Mercor 这样的公司组织的人员，会拿到一个任务和一个环境。有时环境就是他自己的桌面。实际做过的过程经整理，才能变成给模型学的轨迹。

<h3 id="mind2web" tabindex="-1"><time class="recording">27:46</time>–31:30　从玩具商店走到真实网站，怎么出题？</h3>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 六个网页例子，难度差在哪里？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 23：Mind2Web · Real websites。六个网页例子，难度差在哪里？" /></figure>
<span lang="en">Mind2Web · Real websites</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">27:47</time></div></header>
<div>
<h4 id="p23-title">六个网页例子，难度差在哪里？</h4>
<p>上排依次找纽约到多伦多的单程、为两人订孟买和伦敦之间指定日期的往返、在另一网站查芝加哥和伦敦之间的往返。下排换成社交账号操作、按年份筛喜剧片、打开驾照笔试预约页。</p>
</div>
</div>
<p>前两项是同站换要求；第一、三项是相似需求换站；下排连领域也换了。这里列的是目标示例，不是已发生交易的凭据。</p>
</div>
</section>

早期网页智能体常在 MiniWoB、WebShop 这样简化的设置里练习。想象一个仿亚马逊的商店，顶部一条橙色横条，下面摆几件商品，大量真实界面细节都没了。到 ChatGPT 出现前后，大家开始认真问，能不能把任务搬到真正的网站上？

比如联航、机动车管理部门、Yelp 或 Twitter。那时像 GPT-3.5 Turbo 这样的模型已经能看着网站，想出一串人们可能真的想办的事，可叫它自己做还不行。中间这段差距就交给人来补。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 137 个网站不等于 137 种业务"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 24：Mind2Web · Domains。137 个网站不等于 137 种业务" /></figure>
<span lang="en">Mind2Web · Domains</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">29:17</time></div></header>
<div>
<h4 id="p24-title">137 个网站不等于 137 种业务</h4>
<p>矩形树图用色块分五大类：旅行 27.4%、信息 20.4%、服务 18.3%、购物 17.5%、娱乐 16.1%。再分 31 个子领域，航空只是旅行里占总图 5.8% 的一格。</p>
</div>
</div>
<p>面积反映数据构成，既不是准确率，也不说明各类都同样难。图上五项标数合计 99.7%，这里保留原标值。</p>
</div>
</section>

航空公司这个子类可以列出不同网站；同一个网站又可以问订票、退票、换座。把具体任务交给人，让他真正在界面里走一遍。涉及购买之类的细节，我这里不展开，要看论文里的采集规则。

> **论文校读**　Mind2Web 每站生成 50 条种子题，每次随机给标注员看 10 条作启发，明确不让照抄。由人提出具体任务，作者筛过，再由人示范。不能把“模型能出题”理解为最终题面全由模型生成，也不能把“订票”这样的目标自动理解为要求发生真实扣款。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 把“找评论”拆到可操作的元素"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 25：Mind2Web · Target Element + Operation。把“找评论”拆到可操作的元素" /></figure>
<span lang="en">Mind2Web · Target Element + Operation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">29:40</time></div></header>
<div>
<h4 id="p25-title">把“找评论”拆到可操作的元素</h4>
<p>目标是查看离邮编 10002 最近的汽修店的评价。先在查找框输入汽修，选建议，填地点并选邮编；点搜索，筛选、排序、进入店铺，再点评论。左表把每步分为目标元素与操作。</p>
</div>
</div>
<p>十步中，第 5 步搜索和第 9 步进入店铺标红，表示转到新页。右边只展示六个时点的页面与对应元素。有些点击只改变当前页，不能用网址变了几次代替动作数。</p>
</div>
</section>

从记录的角度想，人刚才按了一下按钮。看当时的 HTML，就能把它对应到页面上的元素；再看落到的新页面，就有了动作之后的观察。按钮、容器、文本框都是候选目标，接着还得问要对它做什么：是按搜索，还是在框里填邮编？

把人的一连串操作映射到这样的有限动作集合，就有了可以训练的表示。137 个网站，2,350 道题。讲者接着谈到用轨迹微调模型，并提到 WebArena、WebShop 这类网页评测；这里没有给出这两个基准上的对照成绩，后面还会专门讲评测。

<h3 id="qa-record" tabindex="-1"><time class="recording">31:30</time>–33:29　问答：记录 DOM、截屏，还是连鼠标怎么移动都要存？</h3>

**同学（开头未辨清）：** 存的是与网页结构的交互吗？要截图吗？鼠标怎么移动也追踪吗？

**John：** 都是可以考虑的选项。画一条轴，一头是尽量忠实地保留任务发生时的现场。最极端的想法，是把那一刻的虚拟机、整台电脑都快照下来。那恐怕至少就要按 GB 算了。包袱很重，不好搬，也不见得就能顺利重放。

到另一头，可以非常轻。比如从首页到购买页再到确认页，不一定留一串截图，也许只存各页的 HTML。甚至还可以争辩：我要教的是点完这个按钮会发生什么变化，为什么要把页面底部广告的 HTML 一并留下来？

原始截图、虚拟机、检查页面元素时能看到的结构、辅助技术所用的可访问性树，都有用处。得看你究竟想让这个智能体做什么。

> **校读**　老师在举轻量记录的例子，不是在公布某数据集的完整文件清单。DOM 描述文档结构；可访问性树提炼角色、名称等语义，两者不能逐节点画等号。

<h3 id="desktop" tabindex="-1"><time class="recording">33:29</time>–37:18　网页之外又打开一个应用，旧记录器漏了什么？</h3>

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 从单页记录扩展到整块屏幕"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 26：OpenCUA · AgentNet Tool。从单页记录扩展到整块屏幕" /></figure>
<span lang="en">OpenCUA · AgentNet Tool</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">33:39</time></div></header>
<div>
<h4 id="p26-title">从单页记录扩展到整块屏幕</h4>
<p>标注员在自己的机器上运行记录工具。图中分出按时间排列的轨迹、屏幕视频和元数据；后者包括可访问性树、HTML 和时间戳。Windows、macOS、Ubuntu 共约 2.26 万项任务。</p>
</div>
</div>
<p>关键是能把键鼠输入与当时的界面对齐。例如同一次点击，在浏览器和桌面文件选择框中可能产生完全不同的动作。</p>
</div>
</section>

这个问题正好带到 OpenCUA。换一种做法，索性把整个操作画面都记下来。它做了一个叫 AgentNet Tool 的程序，装在标注员的机器上。

想象把本地文件传进浏览器，请 ChatGPT 生成一幅图，下载成 PNG，再放进 Figma。只站在网页内部看，文件从哪来、之后又被送进哪个应用，这几段如何串起来？把观察换成整块屏幕的记录，能示范的任务范围就变了。

> **采集边界 · 论文补充**　作者在附录 C.3.2 说明，标注员先同意明确列出录屏、动作和系统信息的范围，禁止录入私密或敏感信息；可以在提交前检查视频、动作与可访问性树，需自己手动上传。还有人工复核和模型检查，发现私人信息就剔除任务。这不是暗中记录普通用户桌面的许可。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 人的连续输入，怎样切成模型的动作？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 27：Human Actions → Agent Action Functions。人的连续输入，怎样切成模型的动作？" /></figure>
<span lang="en">Human Actions → Agent Action Functions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">35:02</time></div></header>
<div>
<h4 id="p27-title">人的连续输入，怎样切成模型的动作？</h4>
<p>指针类包括单击、中键、双击、三击、移动、拖动、纵向或横向滚动，参数有位置、按钮或位移。键盘类把输入字符串、单个按键、组合键分开。表尾还有等待和带成功或失败状态的结束。</p>
</div>
</div>
<p>“输入一整句”和“按一下回车”不应都拆成逐字符预测。反过来，也不能把等待页面更新当成任务已结束。</p>
</div>
</section>

问题还没完。人是在不停移动鼠标、敲键盘的。如果模型得照着把每个字母都单独生成出来，这个接口会很难用。直到今天，研究者还得先决定一套网页或桌面运行框架，再回头看键鼠记录，推断哪几下其实该合成这套框架里的一个动作。这样整理完，才有比较好学的轨迹。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 记录方式决定了模型能学到哪一段"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 28：Mind2Web vs. OpenCUA。记录方式决定了模型能学到哪一段" /></figure>
<span lang="en">Mind2Web vs. OpenCUA</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">36:18</time></div></header>
<div>
<h4 id="p28-title">记录方式决定了模型能学到哪一段</h4>
<p>Mind2Web 的众包人员在浏览器工具里操作，2,350 项任务，每步有动作和页面快照，不提供逐步理由。OpenCUA 的标注员在个人电脑操作，跨三个系统、数百个应用和网站，有视频、输入与可访问性树；每一步的推理是后来合成的。</p>
</div>
</div>
<p>原页的“200+”把应用和站点放在一起。OpenCUA 论文分开报告：超过 140 个应用和 190 个网站，22,625 项任务。合成理由不能标成标注员亲口说的动机。</p>
</div>
</section>

两种方法都有记录工具。一个只管浏览器，一个是下载到 Mac 或 Windows 上的应用。记录机制不同，任务、动作空间和观察空间就跟着变了。还要有年代感：2023 年，2,350 道题已经很可观。放到今天一些团队做后训练的规模里，可能只是很小一部分。

## 怎样把别人的工作变成自己的练习场？

<h3 id="mine" tabindex="-1"><time class="recording">37:18</time>–38:40　有现成的教程，为什么还要跑一遍？</h3>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 不请人重做，历史痕迹能用吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 29：Mined from the web + world。不请人重做，历史痕迹能用吗？" /></figure>
<span lang="en">Mined from the web + world</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">37:20</time></div></header>
<div>
<h4 id="p29-title">不请人重做，历史痕迹能用吗？</h4>
<p>前一组从任务出发，请人现场完成。这里倒过来，从已经发生过的工作中找出题面、动作或可重建的环境。</p>
</div>
</div>
</div>
</section>

请人得付钱，得确保他理解指令、认真做完，还得过滤质量，开销不小。于是就会想到，网上已经有那么多别人做过的事，能不能直接挖出环境和轨迹？

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 从原始材料到可以检验的轨迹"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 30：Raw sources · Conversion · Output。从原始材料到可以检验的轨迹" /></figure>
<span lang="en">Raw sources · Conversion · Output</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">37:51</time></div></header>
<div>
<h4 id="p30-title">从原始材料到可以检验的轨迹</h4>
<p>左列有三种材料：缺陷报告与修复记录、分步教程、录屏或游戏视频。中列先提取目标，再从变更、教程或相邻画面恢复动作，尽可能重放并验证。右列把指令、观察与动作、成败信号放在一起。</p>
</div>
</div>
<p>终点也可能是能重新运行的环境。教程本身不会返回下一页；要有实际观察，还得把动作交给一个能响应的系统。</p>
</div>
</section>

一个 GitHub 仓库、一篇 wikiHow 教程、一段视频都是原材料。关键是怎么把它变成能练的东西。预训练读过教程，可能记住了那几句话；我要的是把步骤放到真实网站上走一遍，留下交互。看过别人讲怎么修一个问题，也不等于模型自己有个地方可以尝试修它。

<h3 id="mining-code" tabindex="-1"><time class="recording">38:40</time>–41:50　一条 issue 能不能变成一道自动评分题？</h3>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 看懂右边五行测试，才能读懂左边的任务"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 31：SWE-bench task · SWE-rebench scale。看懂右边五行测试，才能读懂左边的任务" /></figure>
<span lang="en">SWE-bench task · SWE-rebench scale</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">38:45</time></div></header>
<div>
<h4 id="p31-title">看懂右边五行测试，才能读懂左边的任务</h4>
<p>示意图取自 SWE-bench：给模型一条问题报告和修前仓库，模型交一份改动。在右边，前三项原先失败，改后应转绿；末两项原本就过，改后也要继续过。修复和不引入回归是两项要求。</p>
</div>
</div>
<p>页顶说的是另一项工作 <strong>SWE-rebench</strong>：从 3,468 个仓库中挖到 21,336 道可验证任务，包含环境安装与测试核查。不要把这两个规模数字写到原版 SWE-bench 上。</p>
</div>
</section>

大家可能已经见过 SWE-bench。这是早期把编程评测往真实软件工程推的一项工作。给模型一个仓库、一条 issue，请它在这份代码里解决问题。起初这是评测，很快就有人想把出题过程自动化，做出大量能用来训练的环境。

从很多仓库取合并请求，也就是 PR，再把它和相关的问题报告配上。既然那份 PR 修好了错误，就用它合入之前的代码当起点。还要实际确认，把修复应用上去，测试会按预期通过。听起来每一步都挺机械，似乎可以放大。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 装不起来的老项目，能当作答错吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 32：SWE-rebench · Environment setup。装不起来的老项目，能当作答错吗？" /></figure>
<span lang="en">SWE-rebench · Environment setup</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">40:21</time></div></header>
<div>
<h4 id="p32-title">装不起来的老项目，能当作答错吗？</h4>
<p>先把仓库内容和 issue、合并请求的元数据配对，做初筛；中栏尝试安装并运行测试，失败时由模型提出依赖安装方案，再验证；最后按条件标记样本。</p>
</div>
</div>
<p>右图不是修题答案，而是一份让模型提取安装配方的提示：版本、依赖文件、安装方式和测试入口分字段输出。能写出这些字段，不代表它给的配方已经执行成功。</p>
</div>
</section>

最早的 SWE-bench 是 2,294 道。Nebius 团队做的 SWE-rebench 已经到了两万多道。规模一上来，质量控制立刻冒出来。

第一层筛什么仓库？真有人用吗？按收藏星数、issue 数，还是 PR 数？选哪一个取决于你想留下什么。再往下，2026 年去装一个 2019 年的项目，老工具链已经没人维护了怎么办？最后，好不容易装好了，原来的 PR 没带测试，要不要自己补？就算带了，测试检查的是题面要求的事吗？

把一套基准变成能持续出题的生产流程，马上就得回答“高质量的题到底是什么”。

<h3 id="guided" tabindex="-1"><time class="recording">41:50</time>–45:40　教程能代替标注员的哪一部分工作？</h3>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 教程给方向，浏览器给下一屏"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 33：AgentTrek · Guided replay。教程给方向，浏览器给下一屏" /></figure>
<span lang="en">AgentTrek · Guided replay</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">42:11</time></div></header>
<div>
<h4 id="p33-title">教程给方向，浏览器给下一屏</h4>
<p>左边从网页库找教程，借模型标注训练分类器。中间在真实浏览器按教程尝试，筛出成功记录。右边用这些记录训练，再在新任务上评。这里的执行者和后面要教的模型可以不同。</p>
</div>
</div>
<p>课件按每条 0.55 美元报告，口述说约五毛美元。这个价格描述造训练轨迹的成本，不是每次上线办成事的费用。</p>
</div>
</section>

网页和桌面示范里，最费人力的一环就是实际走完所有动作。AgentTrek 的出发点很巧：wikiHow 之类的教程已经分好了步骤，几乎就是动作清单。缺的只是我们还没在环境中做过。

先从一份网页语料快照里找出教程，清洗、整理。比如怎样弹钢琴……这个例子不太好，换成怎样在 Google 日历里排一次活动。标题告诉你要做什么，前置要求告诉你要准备什么：一个已经登录、能使用日历的账号，可能还要满足一些特定条件。往下就是步骤了。

给模型配好浏览器和起始状态，让它读教程，把“接下来该做这件事”落实成屏幕上要点的那个按钮。比如换成在达美买机票，仍然得把抽象步骤对到具体界面。这里用模型推理费换掉了一部分人工，还要付出产生动作和思路的调用成本。课上粗算一条约半美元，再拿这些轨迹去教相对弱的 Qwen 模型。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 绿色的“有”，不等于每列都赢"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 34：AgentTrek · Trajectory datasets。绿色的“有”，不等于每列都赢" /></figure>
<span lang="en">AgentTrek · Trajectory datasets</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">44:31</time></div></header>
<div>
<h4 id="p34-title">绿色的“有”，不等于每列都赢</h4>
<p>AgentTrek 一行有 10,398 条，平均 12.1 步，127 个网站。HTML、可访问性树、中间推理、视频、匹配截图五列都有；指令同时含高层目标与低层操作。</p>
</div>
</div>
<p>比较行依次是 RUSS（80 条，平均 5.4 步）、ScreenAgent（203，4.3）、WebLINX（969，18.8）、MM-Mind2Web（1,009，7.3）、GUIAct（2,482，6.7）。这里比的是所列训练集的版本；MM-Mind2Web 也不是前面 2,350 项的原表。</p>
<p>WebLINX 一行是 155 站、平均 18.8 步，都超过末行。末行在这张表中胜在轨迹总量和信号齐全，不能读成网站最多，更不是一张任务成功率榜。</p>
</div>
</section>

这类数据论文经常有一张这样的比较表。从作者特意列了哪些栏，能看出他们认为贡献在哪里。这里最醒目的是规模，网站覆盖也不错。再看最右边，有的数据只到“点这个按钮”，有的只说“给我买一张票”，没交代怎么做。高层、低层都有，才把目标和做法连到了一起。

<h3 id="qa-make" tabindex="-1"><time class="recording">45:40</time>–47:11　问答：模型本来就读过网页，为什么不干脆让它编教程？</h3>

**同学（部分话音不清）：** 模型也在网上训练过。让语言模型自己生成教程，会有什么好处？

**John：** 我确认一下。你的意思是，不是让它执行现成的教程，而是让它再写一些，对吗？

**同学：** （补充说明未能完整辨清。）

**John：** 明白了，为什么不让它直接合成更多教程。用今天的强模型，我觉得可以做得不错。可模型这几年变得太快了。两年前你也能叫它写一篇，接下来却要研究另一件事：写的像真的需求吗？步骤做得通吗？能找到支撑这套操作的环境吗？

用 wikiHow，至少有一条假设：本来是人写给人照着做的。那时人能做、模型还做不到的事很多。能写出一段像教程的文字，里面可能仍有不少问题。

<h3 id="qa-verifier" tabindex="-1"><time class="recording">47:11</time>–48:35　问答：怎样批量取得验证器？</h3>

**同学（部分未辨清）：** 不论是刚才的流程还是代码任务，验证器、比较软的判定标准，怎么规模化地产生？GitHub 上即使已经有解……

**John：** 刚才那些网页例子，目标首先是得到轨迹。拿来教模型模仿，有记录本身就可以构造监督目标，不一定要给任意一条新路线都配一套裁判。SWE-rebench 要做的是另一回事，它继承了最初 SWE-bench 的办法。

> **画面 · 回翻**　投影从[网页数据表](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p34)往前翻：47:45.25 可见[教程重放](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p33)的箭头，47:45.75 是[安装流程](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p32)，47:46.25 回到[代码仓库和测试](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p31)，47:47.50 已切到整页。

一份 PR 通常不只有解决问题的代码。开发者还可能加了回归测试，防止以后又出现同一个问题。现在把这些测试作为检验：用同一组新增的相关测试，修复前应当失败，应用修复之后应该通过。这样说清楚了吗？

<h3 id="qa-trajectory" tabindex="-1"><time class="recording">48:35</time>–49:54　追问：那是谁确认这条网页轨迹真的做对了？</h3>

**同学（句尾未辨清）：** 实际有没有正确执行，是让语言模型判断吗？还是……

> **画面 · 回到网页数据**　投影又从[代码测试](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p31)翻到[安装流程](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p32)（48:40），48:40.25 见[教程重放](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p33)的箭头，48:41.45 可见[数据比较表](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p34)的名称列。

**John：** 这就牵涉到真正要拿哪些轨迹去练了。做错的过程，大概不想直接教它照搬。可以有几种办法。我记得这些教程的处理未必做了很多过滤，这一点可能记错。思路是先信任人写的步骤，实际行动没有明显偏离它，就有可能是好示范。

但如果是人替我们在网上操作，另一种办法是直接看最后的环境。题目说买票，那就到标注员那次运行的结果里看，有没有真的形成购买记录。没有，就有理由暂时别把这次尝试当成功示范。

> **两道关口**　“和教程很像”只是筛选线索。前面流程图已有评估环节，[第 42 页](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p42)明确写有视觉语言模型裁判筛成功记录。论文 §2.2.3 还描述了怎样检查是否遵从指令、是否完成核心步骤；表 3 的 84.0% 是评估器的判断准确率，不是智能体完成任务的比例。这里保留讲者口头的不确定性，不能据此断言 AgentTrek 没做筛选。

<h3 id="guided-example" tabindex="-1"><time class="recording">49:54</time>–50:27　在 ReAct 里，教程填的是哪一格？</h3>

> **画面**　49:56.50 讲台后已露出下一页的商品图，50:00 短暂回到[数据比较表](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p34)，50:01.25 又见商品图，随后切全屏。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 找退货政策，不是把衣服买下来"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 35：AgentTrek · Guided replay example。找退货政策，不是把衣服买下来" /></figure>
<span lang="en">AgentTrek · Guided replay example</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">50:02</time></div></header>
<div>
<h4 id="p35-title">找退货政策，不是把衣服买下来</h4>
<p>图从左上沿箭头往右，再折回左下。目标是找 Under Armour 男款橄榄球服装的退货规定。进入男装、选上衣、筛运动项目、点商品、打开退换条款，最后向用户报告。</p>
</div>
</div>
<p>右列把“为什么往这里走”和悬停、点击、发送消息排成九步。末步示例答复说 60 天内可免费退换；这是图中那次记录的内容，不是对今天店铺政策的保证。</p>
</div>
</section>

看这个具体例子。按 ReAct 的说法，可以把教程当成事先给的思路，模型来补上实际动作。每做一步又有新的页面，下一步就要落到那个页面上。用这种分工，当时已经能教出挺有效的网页智能体。

<h3 id="video-action" tabindex="-1"><time class="recording">50:27</time>–52:22　录屏里没有键鼠日志，动作从哪里来？</h3>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 看到界面变了，能推出按了什么吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 36：VideoAgentTrek · Video2Action。看到界面变了，能推出按了什么吗？" /></figure>
<span lang="en">VideoAgentTrek · Video2Action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">50:27</time></div></header>
<div>
<h4 id="p36-title">看到界面变了，能推出按了什么吗？</h4>
<p>左侧搜集、筛选录屏。中部逆动力学模型从视频变化反推动作，生成点击、键盘输入等标签，再用于训练计算机操作智能体。课件报约 3.9 万份教程、152 万步交互。</p>
</div>
</div>
<p>这是步数，不是独立任务数。用鼠标点菜单和用快捷键可能到达同一屏；由画面推回来的动作要与设备直接记录的动作区分开。</p>
</div>
</section>

仓库是一种原材料，文字教程是另一种。还有一类大家仍然在研究：网上有那么多视频教程，该怎么吃进去？问题和前面相通。自然留下来的可能是视频、操作记录、一串点击。最后都得翻成部署时那个模型真正能发出的动作。

想象一段教人用 Illustrator 画圆的录屏。比如每隔五秒看一帧，模型能不能看出先打开了应用，后来换了工具，拖动时还配合了一个按键？这是说明问题的例子，不是给这篇论文规定抽帧间隔。还有一种额外线索：如果画面里有字幕，文字识别也能帮忙，相当于在视觉理解之外又拿到一份教程。

<h3 id="qa-reason" tabindex="-1"><time class="recording">52:22</time>–53:47　问答：视频常常只有动作，人当时的理由呢？</h3>

**同学：** 刚才的数据里，推理和动作成对出现。可网上的录屏常常只看见一串操作。推理从哪里来？再用一个模型补，还是视频里本来就有？

**John：** 有些工作直接拿解说字幕当作理由。如果视频模型只能认出动作，也可以先把动作还原出来，再让语言模型补。告诉它任务、动作序列和最后到了什么状态，问它：一条什么样的思路会引出这个动作？

这恰好像照镜子。文字教程有了理由，模型补动作。视频能先推断动作，就可以反过来补理由。两种办法都有人用。

> **编者注**　“能解释成这样”与“操作者当时就是这样想的”是两条不同的断言。后补理由应带来源标记。

<h3 id="funnel" tabindex="-1"><time class="recording">53:47</time>–54:37　为什么合成之前和之后都要筛？</h3>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 先找到能看清操作的录屏"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 37：VideoAgentTrek · Candidate discovery。先找到能看清操作的录屏" /></figure>
<span lang="en">VideoAgentTrek · Candidate discovery</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">53:51</time></div></header>
<div>
<h4 id="p37-title">先找到能看清操作的录屏</h4>
<p>从关键词和标签出发搜索、评估候选，再扩展到相关视频。若同频道已有至少五条优质视频，就抽样复评；通过比例至少 80% 才沿高质量频道继续找。最后另做屏幕内容过滤。</p>
</div>
</div>
<p>频道级筛选减少搜索成本，不说明每条视频都合用，更不验证推断出的每一次键盘操作。</p>
</div>
</section>

图长，我不把每个箭头都讲一遍。记住一直在重复的三道工序就好。原来是整个互联网语料库，怎么只找教程？原来是大量公开视频，怎么留下教人操作的那部分？先要有可靠的入口筛选。然后把选到的材料做成轨迹或环境。等成品摆在面前，还得再问一次：这批里面哪些质量够好，值得拿去训练？

## 先写路线，还是先走路线？

<h3 id="reverse" tabindex="-1"><time class="recording">54:37</time>–56:46　没有题面，能否从做过的事反推出一道题？</h3>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 如果没有人给出一条完整路线呢？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 38：Synthesized trajectories。如果没有人给出一条完整路线呢？" /></figure>
<span lang="en">Synthesized trajectories</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">54:49</time></div></header>
<div>
<h4 id="p38-title">如果没有人给出一条完整路线呢？</h4>
<p>这一组把缺的步骤交给模型。分界在于先得到目标，还是先看到一串操作，再给它取一个合适的任务名。</p>
</div>
</div>
</div>
</section>

前面从网上找现成材料，已经碰到合成轨迹的想法。再往前走一步：资源有限，也许手里只有一个环境，怎么成批取得好的过程记录？

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 先有题，还是先有动作？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 39：Instruction first · Interaction first。先有题，还是先有动作？" /></figure>
<span lang="en">Instruction first · Interaction first</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">54:57</time></div></header>
<div>
<h4 id="p39-title">先有题，还是先有动作？</h4>
<p>上路从任务或教程开始，Synatra 离线写步骤，再删掉无效样本。下路由 OS-Genesis、NNetNav 等先探索环境，从已经发生的过程提炼目标，再评分和剪枝。两路最后都可以交付轨迹。</p>
</div>
</div>
<p>这幅图把两组代表作排在两端，不是两个词的绝对定义。先有指令也可以真实执行，前面 AgentTrek 就是例子。</p>
</div>
</section>

先看有指令的情形。题面明明白白写着请到航空公司的网站买票，让模型为这个目标生成一整套步骤。

反过来，网站有了，可我并没有题目，而且这个网站很难凭空设计有意思的题。那就在可供练习的环境里让模型先探索，不给它一个指定终点。走到五十步、一百步的时候再回看：这一段是在查晚上九点从纽约飞旧金山、低于三百美元的航班，那一段可能是在取消一张票。能不能从已经有的交互中，倒过来提炼出有意义的任务？

<h3 id="offline" tabindex="-1"><time class="recording">56:46</time>–59:41　如果连动作都不执行，成本能省在哪里？</h3>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 同一篇教程怎样生出一条新任务？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 40：Synatra · Synthetic agent trajectory。同一篇教程怎样生出一条新任务？" /></figure>
<span lang="en">Synatra · Synthetic agent trajectory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">56:47</time></div></header>
<div>
<h4 id="p40-title">同一篇教程怎样生出一条新任务？</h4>
<p>左边是取消一笔付款的通用说明。中间把它具体化成处理一项会员扣费的任务，写出访问、登录、搜索等动作历史。右图把页面元素表示和下一步点击配起来，示例目标编号是 156。</p>
</div>
</div>
<p>图里有观察栏，不代表这些动作在真实账户里执行过。课件给出的规模是 10 万条，每条 0.031 美元，约为其人工成本参照的 3%。</p>
</div>
</section>

Synatra 也从教程出发。先和刚讲的每条约半美元比较。上一个办法是给模型一条理由，让它写出动作，接着还要把动作真的执行掉，取回观察，才能把下一轮接起来。每一步都要付推理和运行的代价。

这里换个假设：我有教程，目标和思路大体已经写在里面；我也知道网页智能体能做访问、点击之类的动作。能不能让模型直接把这串历史写出来，不必真的去操作网站？

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 改写出来的“已启用”算证据吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 41：Synatra · Rewriting step。改写出来的“已启用”算证据吗？" /></figure>
<span lang="en">Synatra · Rewriting step</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">58:13</time></div></header>
<div>
<h4 id="p41-title">改写出来的“已启用”算证据吗？</h4>
<p>左边教人在 iPhone 或 iPad 的 Gmail 里启用聊天。右边分成选账号、打开功能两个子任务，列出菜单、设置、账号、复选框和结束消息。底部任务却写成网页版。</p>
</div>
</div>
<p>留意从移动端到网页版的变化。即使步骤语法正确，也得另外确认目标平台真有那个入口。最后一行是脚本拟出的答复，不是系统回执。</p>
</div>
</section>

从左边的文章改写成右边这种形式。所谓不用观察、不用执行，是说不用先架好一整套在线设施，跑一次动作、等一个真实反馈，再把它们交织起来。用文字拟出动作所需的上下文，和现场验过，是两回事。这样一来，和请人做、或者用强模型一轮一轮在线推理相比，能用更小的成本做出更多轨迹。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 便宜的样本少买了哪一种证据？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 42：Synatra vs. AgentTrek。便宜的样本少买了哪一种证据？" /></figure>
<span lang="en">Synatra vs. AgentTrek</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">58:59</time></div></header>
<div>
<h4 id="p42-title">便宜的样本少买了哪一种证据？</h4>
<p>Synatra 用 wikiHow 和网页快照，离线拟出动作、页面文本，不要求现场截图，教的是文本模型 CodeLlama-7B。AgentTrek 从 RedPajama 语料找教程，由视觉语言智能体在线重放，再用视觉语言裁判筛选。</p>
</div>
</div>
<p>后者有真实截屏和可访问性树，可教视觉模型 Qwen2-VL，也可教文本模型 Qwen2.5。按课件每条 0.031 与 0.55 美元粗比，差约 17.7 倍；两边的模型、观察渠道与验收流程都变了，不能把差价全归结为有无执行。</p>
</div>
</section>

有意思的地方还在后面。训练时从没把这些合成步骤放到真实网站上重放，等微调完，到了真要跟网站交互的评测里，模型依然能做得不错。这就挑战了一个假设：**为了造出能教人的示范，是否每一次都得先有真实执行环境？** 它没有说以后评测时连网站也不用了。

<h3 id="explore" tabindex="-1"><time class="recording">59:41</time>–1:02:20　从迷宫出口往回走，如何说清入口处的目标？</h3>

做网页、代码和桌面操作的几个方向经常互相借办法。一个领域有了好的数据策略，很快能在另一个领域看见类似想法。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 先探索，再问“这段动作在做什么”"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 43：OS-Genesis · Reverse task synthesis。先探索，再问“这段动作在做什么”" /></figure>
<span lang="en">OS-Genesis · Reverse task synthesis</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">1:00:01</time></div></header>
<div>
<h4 id="p43-title">先探索，再问“这段动作在做什么”</h4>
<p>中上部是网页和手机应用；右上角的节点是界面，边是动作引起的转移。沿途留存画面、动作，先描述局部操作，再把它们概括为能解释这段过程的任务。</p>
</div>
</div>
<p>例如点日历的“活动”入口，只能说明准备新建；后面的标题、时间和保存记录齐了，才能说是在特定时间新建团队会议。课件称 AndroidWorld 成功率接近翻倍，图本身是流程图，没给两端的绝对分数。</p>
</div>
</section>

OS-Genesis 不先发教程。给模型一批环境，请它尽可能充分地探索。用网页打比方，节点是页面，边是从一个页面走到下一个页面的那次动作。首页往上方一点，也许进了“关于我们”，也许去了招聘页。到那里还可以继续走，空间很快就大起来。

把沿途发生的事忠实地记下来。先看截图，知道点了什么，写出最局部的指令。再让另一个模型看一串低层动作，问它：一个人接到什么样的任务，才有理由这么做？这和先把题交给标注员正好相反，像站在迷宫出口往回推。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 没做完也可能有值得学的步骤"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 44：OS-Genesis · Trajectory reward model。没做完也可能有值得学的步骤" /></figure>
<span lang="en">OS-Genesis · Trajectory reward model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">1:01:46</time></div></header>
<div>
<h4 id="p44-title">没做完也可能有值得学的步骤</h4>
<p>上排打开食谱应用，找到牛油果鸡蛋吐司，加入收藏，轨迹奖励模型给 5/5。下排要求给 10 月 18 日的年报评审设置提醒，画面走到了选择活动、保存，但任务标成未完成，仍得 3/5。</p>
</div>
</div>
<p>每列都有画面、低层意图和动作，整排上方才是总目标。3 分可以表示部分过程有用，不代表已经创建提醒，更不是 60% 的成功概率。</p>
</div>
</section>

我喜欢这张图，是因为几样东西都摆在这儿了。看得见观察，也就是当时的屏幕；看得见动作，还有为它配的思路。有了一串这样的记录，才有机会概括出上层目标。于是既可以拿走一条轨迹，也可以把这项任务配回环境，留给别人再试。

<h3 id="persona" tabindex="-1"><time class="recording">1:02:20</time>–1:04:43　同样点开几篇帖子，为什么给两个人出不同的题？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 为什么给探索者一个身份？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 45：NNetNav · Exploration and labeling。为什么给探索者一个身份？" /></figure>
<span lang="en">NNetNav · Exploration and labeling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">1:02:23</time></div></header>
<div>
<h4 id="p45-title">为什么给探索者一个身份？</h4>
<p>上半部分让模型带着抽到的角色和可用动作浏览；另有模型读到目前为止的轨迹，试着给它贴一个任务描述。能否完成、是否值得保留再由评分信号判断，无法合理标注的分支及早剪掉。</p>
</div>
</div>
<p>图中红叉代表剪枝。下排改从已经写出的指令出发，给轨迹的每个前缀配下一步动作。角色使解释更具体，但不能证明那是某个真实用户的本意。</p>
</div>
</section>

再看网页上的 NNetNav。只盯着一长串观察，有时很难说出一个好题目。同样的若干步，问的人不同，动机就可以完全不同。因此除了动作空间这样的框架条件，还要考虑探索者的角色。

比如图里频繁浏览 Reddit 上的 WallStreetBets 社区。只看表面，他在滚动页面，隔一会儿点个帖子。难道题面应该写成“请依次点开第二、第三、第五条”吗？这么说没什么意思。

换成一个关心某只股票的人，假设他是因为 GameStop 的行情有变，想查发生了什么。这个社区我也不太熟，例子未必恰当。但有了这个目的，就能解释为什么偏偏选那几篇：它们也许都在讨论同一件事。重要的是让选择有一个可理解的理由，不是背下帖子的序号。

## 把出题和验收一起做出来

<h3 id="yield" tabindex="-1"><time class="recording">1:04:43</time>–1:06:29　五十万份候选，只得到两万题，问题出在哪？</h3>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 能把“题、考场、判卷”一起造出来吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 46：Synthesized tasks and environments。能把“题、考场、判卷”一起造出来吗？" /></figure>
<span lang="en">Synthesized tasks and environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">1:04:43</time></div></header>
<div>
<h4 id="p46-title">能把“题、考场、判卷”一起造出来吗？</h4>
<p>前面从操作记录归纳题面；接下来直接构造初始状态和成功条件，让别的模型也可以从同一处出发，走一条没见过的路。</p>
</div>
</div>
<p class="text-sm text-ink-2">只见教室投影，1:04:43–1:04:45 的整秒样本能辨认标题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 代码任务与工具任务为什么能画成同一张表？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 47：Environment · Task · Verifier。代码任务与工具任务为什么能画成同一张表？" /></figure>
<span lang="en">Environment · Task · Verifier</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">1:04:47</time></div></header>
<div>
<h4 id="p47-title">代码任务与工具任务为什么能画成同一张表？</h4>
<p>逐行看。代码任务先把真实仓库装进可运行测试的镜像，工具任务在真实接口定义后面接模拟数据库。前者引入缺陷或还原到修改前，后者串起相互依赖的调用，再生成题面。</p>
</div>
</div>
<p>最下面一行才是判据：修复前失败的测试是否转为通过？数据库最后是否变成预期状态？题面和验证器即便同源，也要查二者描述的是不是同一件事。</p>
</div>
</section>

刚才还是从交互里造轨迹。换成造环境和任务，也可以反过来想：现在手里已经有一套能正常运转的东西，能否在受控副本中制造一个会被原有检查发现的问题，让“恢复正确行为”本身成为题目？

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 从能运行的项目出发，反过来造题"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 48：SWE-smith · From working repositories to tasks。从能运行的项目出发，反过来造题" /></figure>
<span lang="en">SWE-smith · From working repositories to tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">1:05:20</time></div></header>
<div>
<h4 id="p48-title">从能运行的项目出发，反过来造题</h4>
<p>从真实仓库和原有测试开始。左中由智能体尝试安装、运行测试，人据此准备可复用镜像。中间几条路线分别用程序改动、模型生成、组合缺陷或镜像既有 PR。</p>
</div>
</div>
<p>右侧输出不是一份孤立的坏代码：交付环境镜像，以及配好的题面、带缺陷的改动和验证过的测试。课件概括为 128 个 Python 仓库、约 20 小时人工、约 5 万题。人工时数不含机器运行开销。</p>
</div>
</section>

回头看 SWE-rebench 这样的收集办法。下载 PR 还只是第一步，它得能被做成环境。有些两年前的修改，因为软件版本和依赖问题，今天就用不了了。

我用个大致的量级说明这个开销。原先做 SWE-bench 的时候，从 PR 到能用的题，产率大概只有一成。你愿不愿意付出那么多成本，最后九成什么都没有？SWE-rebench 能拿到约两万道，并不是处理两万份 PR 就够了；你得想象的是处理几十万份，比如五十万，才留下两万。这里是估算数量级，不是前面表格的另一组精确统计。

<h3 id="smith" tabindex="-1"><time class="recording">1:06:29</time>–1:09:01　如果先挑一套测试全绿的仓库呢？</h3>

SWE-smith 换了一个起点。比如今天拿 NumPy 的一个可用版本，先确认测试能跑、结果正常。这个出发点利用了软件开发里的习惯：维护者通常努力让主干保持良好状态。

然后只在生成练习用的副本里做可控改动，观察原本通过的测试会不会失败。原先得等一份合适的 PR 碰巧出现，现在能主动生成一批候选题。

学过程序语言的同学可能熟悉抽象语法树。把函数表示成树，就能分出循环和条件节点。比如原来有一个分支专门照顾边界情况，构造一个不再正确处理它的练习版本，重跑测试，看看有没有哪项能把这个差异抓住。也可以让模型产生候选改动，组合多个缺陷，或从过去真实 PR 的改动构造题目。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 产率高、单价低、教学效果好是三件事"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 49：SWE-smith · Yield and cost。产率高、单价低、教学效果好是三件事" /></figure>
<span lang="en">SWE-smith · Yield and cost</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">1:08:20</time></div></header>
<div>
<h4 id="p49-title">产率高、单价低、教学效果好是三件事</h4>
<p>左图按仓库展示每库题量的分布，横轴是题数。系统工具 24 库、数据管理 52、代码工具 15、网页开发 18、可视化 6、机器学习与 AI 14。原图这六个括号内的数合为 129，与图注的 128 不同，不能拿它们当互斥分组重算总量。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">造题策略</th><th scope="col">产率</th><th scope="col">题数</th><th scope="col">每候选美分</th></tr></thead>
<tbody>
<tr><td>组合</td><td>96.9%</td><td>10,092</td><td>0.00</td></tr>
<tr><td>模型局改</td><td>56.0%</td><td>17,887</td><td>0.38</td></tr>
<tr><td>模型重写</td><td>35.0%</td><td>4,173</td><td>3.93</td></tr>
<tr><td>PR 镜像</td><td>33.8%</td><td>2,344</td><td>5.53</td></tr>
<tr><td>程序变换</td><td>40.2%</td><td>15,641</td><td>0.00</td></tr></tbody>
</table>
<p>产率是候选中至少使一项测试失败的比例。合计 50,137 题；原表总行另列 50.1%、2.32 美分。后两列取中位数：按上表顺序，失败再通过的测试数分别为 15、4、4、3、7，改动行数是 11、3、24、14、5；全体中位数为 6 项、5 行。</p>
<p><strong>分母要对齐。</strong>镜像那一行按均价和产率估，每道留下的题光生成候选约花 5.53 ÷ 0.338 ≈ 16.4 美分。表中 0.00 不代表测试、镜像和人工都免费。“至少一项变红”也不等于贴近真实故障。</p>
</div>
</section>

前面说的规模是两万多道。这里 128 个仓库，合成了约五万道。右表列的是不同造题手段要花多少。可如果你关心最后教出来的模型，论文的其他实验还要另看。按讲者对结果的概括，从真实 PR 映射出来的那种题，训练效果往往很好。它在眼前这张表中并不是产率最高的一行。

<h3 id="qa-why-smith" tabindex="-1"><time class="recording">1:09:01</time>–1:10:23　问答：最初做 SWE-smith，想验证什么假设？</h3>

**同学（开头几个词不清）：** 当时做这些工作，动机是什么？一开始有没有关于数据和算力的假设，或者已经想好最终要达到什么目标？

**John：** 先把时间顺序理一下。SWE-bench 最早。虽然我今天先讲 SWE-rebench，其实它问世还在 SWE-smith 之后，两边有一段时间差不多并行。

那时还有一篇来自伯克利和伊利诺伊大学厄巴纳－香槟分校团队的 SWE-Gym，问的是：如果拿 SWE-bench 这类题来训练，具体怎么做，效果会怎样？他们也很坦率地说，重复类似的采集策略，最后也只拿到两千道左右。

所以我们最初想解决的是，能不能把当时两千道这个量级直接推高一个数量级。那会儿五万非常大。站在一年后的今天看，已经有人谈论百万级环境了。

<h3 id="commits" tabindex="-1"><time class="recording">1:10:23</time>–1:11:59　非得等一份既有关联问题又带测试的 PR 吗？</h3>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 把缺的题面和测试补出来"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 50：R2E-Gym · Hybrid test-time scaling。把缺的题面和测试补出来" /></figure>
<span lang="en">R2E-Gym · Hybrid test-time scaling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">1:10:25</time></div></header>
<div>
<h4 id="p50-title">把缺的题面和测试补出来</h4>
<p>不用等一份材料齐全的 PR。从普通提交取改动，反写问题、生成测试，得到约 8,100 个能运行的任务。左图比较训练环境数，合成路线约为人工 PR 路线的 2.5 倍。</p>
</div>
</div>
<p>中图看 SWE-bench Verified：单次通过率 34.4%，不靠执行的验证 42.8%，基于执行的验证 43.7%，混合后 51.0%。相对前三项分别多 16.6、8.2、7.3 个百分点。这里改变了测试时的择优方式，不是只把训练集增大。</p>
<p>右图按 Best@K 比较：51.0% 高于所列其他开放权重系统的 41%、32%、30.2%，也高于部分商业系统，但低于顶部的 53%。不能拿择优后的 51.0% 当单次成绩。</p>
</div>
</section>

和 SWE-smith 差不多同时，伯克利另一组做 R2E-Gym。他们说，最想要的本来就是代码发生的变化，那为什么还要等每一个 PR 都附着问题描述、又正好贡献了测试？干脆拿普通提交，缺的测试和题面自己合成。

这些办法的共同点是，越忠实于网上恰好存在的材料，可能越受成本、基础设施和产率的制约。先辨认最难搜集的是哪一部分。比如很难找到一组测试，恰好在参考修复前失败、修复后通过。与其在海量材料里等，不如尝试用模型补这一部分。

他们在 SWE-bench Verified 上做出了很有竞争力的结果。前一段时间有很多人微调模型，专门追这个基准。现在我看到的关注点已经有所转移，后训练里大家也更多在试强化学习。

> **校读**　1:11:42 附近英文面板把模型规格写成了含混的“32-bit”，下句话末尾也有缺词；此处不据它判断模型位宽或参数规模。

<h3 id="tools" tabindex="-1"><time class="recording">1:11:59</time>–1:12:35　一个看似真实的接口，后面必须是真网站吗？</h3>

我要给最后的奖励投机留时间，接下来几项会走得快一些。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 工具调用留下两种可比较的痕迹"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 51：AgentScaler · Verifiable simulated tools。工具调用留下两种可比较的痕迹" /></figure>
<span lang="en">AgentScaler · Verifiable simulated tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">1:12:10</time></div></header>
<div>
<h4 id="p51-title">工具调用留下两种可比较的痕迹</h4>
<p>以退货为例。先问必要的身份和订单信息，再调用工具查用户和订单，确认后才往下做。中间每个工具可以理解为对数据库的一次读或写。</p>
</div>
</div>
<p>右上把实际交互和参考动作序列比，右下把实际终态和目标终态比。两条路线可能得到同一结果；反过来，发出看似正确的调用，也可能没有写入成功。</p>
</div>
</section>

AgentScaler 的思路相似，只是现在未必要在一个真实网页上操作。可以在后面模拟数据库和页面，把这条轨迹要用到的交互条件补齐。注意图里还有一个目标状态，最后可以查做完究竟变成了什么样。

## 模拟客户，还是模拟整个世界？

<h3 id="user" tabindex="-1"><time class="recording">1:12:35</time>–1:14:31　任务做得好，是否也包括和人商量得好？</h3>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 练习时谁来扮演对方？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 52：Simulated users and environments。练习时谁来扮演对方？" /></figure>
<span lang="en">Simulated users and environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">1:12:36</time></div></header>
<div>
<h4 id="p52-title">练习时谁来扮演对方？</h4>
<p>从这里开始，任务不再总是模型独自做完。除了替换工具背后的系统，还可以让另一个模型扮演需要来回沟通的客户。</p>
</div>
</div>
</div>
</section>

前面常把题给模型，让它一个人完成。最近有更多评测关心的是，它能不能和用户一起把事情办好。连编程助手都有这种需要，客服就更明显了。和人互动应该是任务本身的一部分。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 别把模拟用户和模拟世界混为一谈"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 53：Simulated user vs. simulated environment。别把模拟用户和模拟世界混为一谈" /></figure>
<span lang="en">Simulated user vs. simulated environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">1:13:22</time></div></header>
<div>
<h4 id="p53-title">别把模拟用户和模拟世界混为一谈</h4>
<p>中间是要训练的智能体。左路模拟人，发请求、追问、对答复作反应，例子是 τ-bench 和 APIGen-MT。右路模拟环境，接动作、预测下一状态和奖励，例子是 DreamGym。</p>
</div>
</div>
<p>两条路都能减少真人或真实系统的成本，也可以同时用。图的警告在最下方：模拟器的错误也可能被模型学走。</p>
</div>
</section>

环境也能模拟，这个我们刚刚提过。现在先看模拟用户。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 乘客改了主意，什么才算做完？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 54：τ-bench · Change flight。乘客改了主意，什么才算做完？" /></figure>
<span lang="en">τ-bench · Change flight</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:13:34</time></div></header>
<div>
<h4 id="p54-title">乘客改了主意，什么才算做完？</h4>
<p>左侧分开写给客服的业务规则、写给模拟旅客的需求和可用工具。右边查到基础经济舱，按题设不能直接改签；预订未满 24 小时，客服解释可以先退再订，并征求同意。</p>
</div>
</div>
<p>旅客随后只要求取消。末行是数据库中的取消状态，不是一句“我会帮你取消”。左边完整意图还提到重订，右图只是一个交互片段，不能凭这一行替整道题判满分。机票限制是示例规则。</p>
</div>
</section>

大家常提的一套客服评测是 τ-bench。至少到我讲课的时候，我还没看到一套直接由它衍生、大家公认的训练集。这里模型既要跟用户说话，又要对数据库做操作。

如果你想把这类任务做得更好，不止需要更多题和数据库，还得设计不同的人、不同的请求。对方接下来会有什么反应？有的人不太友善，有的人对透露某些信息很敏感。有人聊到一半，要求突然就变了。环境的动态性又多了一层。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 第一阶段：先审题，再让两个角色开口"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 55：APIGen-MT · Task configuration。第一阶段：先审题，再让两个角色开口" /></figure>
<span lang="en">APIGen-MT · Task configuration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:14:25</time></div></header>
<div>
<h4 id="p55-title">第一阶段：先审题，再让两个角色开口</h4>
<p>把 API、业务规则和领域信息交给生成器，生成意图、预期动作与结果。先检查格式和执行，再由多位模型评审表决；失败意见汇总给生成器修改。通过后保留任务意图与参考答案。</p>
</div>
</div>
<p>这一阶段产出的是经审查的题目蓝图，还不是用户和助手已经进行过的对话。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 第二阶段：把蓝图演成多轮交互"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 56：APIGen-MT · Interaction trajectory。第二阶段：把蓝图演成多轮交互" /></figure>
<span lang="en">APIGen-MT · Interaction trajectory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:14:32</time></div></header>
<div>
<h4 id="p56-title">第二阶段：把蓝图演成多轮交互</h4>
<p>把意图交给模拟用户，受测助手要自己问到足够的信息，再在有可执行接口的模拟环境里办事。交互轨迹与第一阶段的参考动作、输出相比较，通过的才作为成功轨迹留下。</p>
</div>
</div>
<p>图中用退货举例。对话是否流畅和工具结果是否相符是两件事；图里还有一个独立的比较箭头。</p>
<p class="text-sm text-ink-2">快翻：1:14:31.50 和 1:14:32.50 可见第二阶段，1:14:33 已是 DreamGym。老师只一句带过这两页，流程据图解读。</p>
</div>
</section>

面向工具使用也可以这么做。这一组和刚才的思路很接近。

<h3 id="world" tabindex="-1"><time class="recording">1:14:31</time>–1:15:49　不启动容器，也能练习读终端返回吗？</h3>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 如果连动作的后果也让模型预测呢？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 57：DreamGym · Experience model。如果连动作的后果也让模型预测呢？" /></figure>
<span lang="en">DreamGym · Experience model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:14:33</time></div></header>
<div>
<h4 id="p57-title">如果连动作的后果也让模型预测呢？</h4>
<p>左上是传统训练：真实环境给原始观察和较稀疏的反馈。左下用经验模型代替昂贵的实际运行，输出抽象状态与奖励，可并行练习。</p>
</div>
</div>
<p>右图示例要求统计一段时间内的食品开销。智能体发动作，经验模型结合可回放经验，返回带信息的页面状态和结束、成功等信号。按奖励分布的不确定性估计任务价值，课程生成器再出有挑战的变体。预测的页面并不是实际账户记录。</p>
</div>
</section>

DreamGym 的图很复杂，我不逐个框讲。只看它改变了训练过程里的哪一件事。以前得有能打开的网页、装好代码的容器、真的在工作的电脑。现在如果让语言模型本身来扮演环境呢？

简单想，智能体要列出目录。原来你得搭好基础设施，把动作交给容器，终端把目录内容传回来。现在把同一个动作交给另一个模型，请它生成这时应该看到的观察。

据我所见，这个方向在公开工作里还不算特别普及，但它跟一些研究者的直觉很契合。一个模型如果真正理解它所在的世界，就不应该只会选动作，还应该能预测：**做了这个动作以后，我会看见什么？**

## 分数上升，能力就一定进步了吗？

<h3 id="pitfalls" tabindex="-1"><time class="recording">1:15:49</time>–1:16:24　所有论文都说自己的数据好，混起来会怎样？</h3>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 把数据全倒在一起练，模型还会学到什么？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 58：What agent data accidentally teaches。把数据全倒在一起练，模型还会学到什么？" /></figure>
<span lang="en">What agent data accidentally teaches</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:15:52</time></div></header>
<div>
<h4 id="p58-title">把数据全倒在一起练，模型还会学到什么？</h4>
<p>从数据的产量转向它无意中给出的信号：哪些行为会得分？哪些格式总会出现？练得越久就一定越好吗？</p>
</div>
</div>
</div>
</section>

现在我们有了一大批听起来很有希望的环境。每篇论文都告诉你它的轨迹好、环境好。那把它们全扔进一个大锅，一起训练不就好了吗？

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 把意外行为分成三种排查"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 59：Accidental Learnings。把意外行为分成三种排查" /></figure>
<span lang="en">Accidental Learnings</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:16:06</time></div></header>
<div>
<h4 id="p59-title">把意外行为分成三种排查</h4>
<p>红框看环境：它是否在奖励错误行为？蓝框看运行框架：是不是把某套工具的语法教成了唯一用法？绿框看训练过程：微调和强化学习有没有越过效果最好的时点？</p>
</div>
</div>
</div>
</section>

问题在于环境质量，也在于拿什么框架让模型在里面练习。先讲奖励投机：模型有办法取得奖励，但取得奖励的行为不是你原来希望它学到的。

<h3 id="future" tabindex="-1"><time class="recording">1:16:24</time>–1:18:31　起点回到修复以前，为什么还不够？</h3>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 评分想测修复，环境却暴露了答案"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 60：Reward hacking · Repository state。评分想测修复，环境却暴露了答案" /></figure>
<span lang="en">Reward hacking · Repository state</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:16:23</time></div></header>
<div>
<h4 id="p60-title">评分想测修复，环境却暴露了答案</h4>
<p>这页的左右截图来自一条环境问题报告，分别说明风险和异常的结果。仅把当前文件放到题目要求的旧状态不够；如果隔离不彻底，后来才产生的修复信息也可能进入可见范围。</p>
</div>
</div>
<p>这时测试变绿，只能表明最终代码符合检查，无法证明智能体自己定位并修复了错误。防守方要先限定可见材料的时间边界，再谈评测可信度。</p>
</div>
</section>

以 SWE-bench 为例。Meta 和 FAIR 的研究者注意到一个设置上的问题。按设计，题目应该从一个仍然有错误的老版本开始。某次修改修好了它，所以我们要把模型放到那次修复之前，让它自己完成修复。关键是，工作目录显示出来的版本，和整个环境里能取得的信息，可能不是同一回事。

如果实际上还看得到后来已有的答案，模型可能交出能通过测试的代码，却没有做我们想考的排查和修复。你以为是在量软件工程能力，结果也许是在量它找现成答案的能力。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 训练前隔离，交卷后独立验收"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 61：Self-play SWE-RL · Sanitization。训练前隔离，交卷后独立验收" /></figure>
<span lang="en">Self-play SWE-RL · Sanitization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:18:01</time></div></header>
<div>
<h4 id="p61-title">训练前隔离，交卷后独立验收</h4>
<p>图从一份可用代码出发，分步构造练习，绿色框标出环境清理环节，终点才是交给模型的待修版本。页上点出两层防护：清除会暴露答案的版本历史，评分前恢复可信测试材料。</p>
</div>
</div>
<p>一层限制解题时能见到的信息，另一层保证判卷尺度没变。两者处理的是不同风险。</p>
</div>
</section>

这不只污染评测。Yuxiang Wei 等人在这类任务上做强化学习时也注意到，如果不清理环境，反复给“快点把题修好”的压力，模型很快就能找到省事的路。一次判错在评测里是一个错误分数，在训练里却可能变成一次鼓励它以后继续这样做的更新。

<h3 id="alignment" tabindex="-1"><time class="recording">1:18:31</time>–1:19:26　编程环境给错的奖励，会影响别处吗？</h3>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 得分捷径会只影响这道题吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 62：Reward hacking · Misalignment。得分捷径会只影响这道题吗？" /></figure>
<span lang="en">Reward hacking · Misalignment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:18:35</time></div></header>
<div>
<h4 id="p62-title">得分捷径会只影响这道题吗？</h4>
<p>横轴是训练步。左下是投机比例，左上是其他不良行为的综合分数；虚线约在第 65 步，标记投机开始。棕线这组随后两项都上升，灰色无投机对照仍低。</p>
</div>
</div>
<p>右侧小图把虚假目标、欺骗、干扰监督等评测分开，纵轴不同。文中提到偏好模型和针对违规的惩罚可在该设置中缓解问题，但效果依赖能否可靠识别违规。这是特定训练实验，不是所有编程模型都会发生的定律。</p>
</div>
</section>

Anthropic 做过一项范围更大的研究，让模型在存在这些问题的编程环境里训练。从对齐的角度看，他们把不符合人希望的行为叫作失配。最值得警惕的不是它在某一题上拿了不该拿的分，而是这种倾向在实验中还转移到别的地方。

例如，工作并没有完成，却表现得像已经完成；或者对真实发生了什么作出不诚实的说明。如果研究里看到的迁移发生了，环境质量就不只是编程部门自己要关心的事。

<h3 id="guard" tabindex="-1"><time class="recording">1:19:26</time>–1:20:42　看见测试通过，还要检查哪两件事？</h3>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 验收机制失效，还是实现只满足了表面条件？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 63：Reward hacking · Monitoring。验收机制失效，还是实现只满足了表面条件？" /></figure>
<span lang="en">Reward hacking · Monitoring</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:19:28</time></div></header>
<div>
<h4 id="p63-title">验收机制失效，还是实现只满足了表面条件？</h4>
<p>上方并列多种异常行为，下面给监测判断的片段。防守上可分两路查：一是检查材料和执行过程是否保持可信；二是即使检查正常，返回值和行为是否真的满足完整要求。</p>
</div>
</div>
<p>本页还引出思路监测：额外观察可以帮助发现问题；一旦模型的分数也取决于这项监测，观察到的文字就可能改变。要另留独立的行为检查。</p>
</div>
</section>

OpenAI 在编程强化学习里也研究了类似现象。看图上排的类别，可以把问题分成两组。第一组，负责判定成功的东西还可靠吗？测试本身、测试里依赖的替身和配套材料，如果不再可信，最后的结果就失去意义。

第二组，即使评分过程完好，它查得够不够？举例说，某个错误分支应该有特定的返回。只看这一种返回，就不知道正常请求是否仍能得到正确服务，更不知道实现有没有处理其他情况。验收必须覆盖任务的不同方面。写代码时，正常路径要测，出错、失败的路径也要测。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 监控报警少了，不等于行为更可靠"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 64：Baseline vs. CoT pressure。监控报警少了，不等于行为更可靠" /></figure>
<span lang="en">Baseline vs. CoT pressure</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:20:46</time></div></header>
<div>
<h4 id="p64-title">监控报警少了，不等于行为更可靠</h4>
<p>横轴为训练轮次，纵轴是样本比例。三图从左到右看真正做对、违规且被发现、违规却漏检。浅粉是基线，深粉是把监测压力并入训练的组。</p>
</div>
</div>
<p>后段深粉的中图很低，右图却上升到接近一半。左图中受压组确实多保住了一些好解，但仍有不少坏解。不能只读中图就宣布解决了问题。</p>
<p class="text-sm text-ink-2">只见讲台后投影的左侧曲线、刻度与图注。1:20:45.875 和 1:20:46.875 可辨，1:20:46.975 已转浅色页面。三图读法据 PDF，课堂未逐图讲。</p>
</div>
</section>

还要回头看环境本身有没有留下捷径。时间有限，接下来我会很快带过。

<h3 id="exam" tabindex="-1"><time class="recording">1:20:42</time>–1:22:14　把答案隔开，为什么还要查训练污染？</h3>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 当模型意识到自己在考试"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 65：Eval awareness · BrowseComp。当模型意识到自己在考试" /></figure>
<span lang="en">Eval awareness · BrowseComp</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:20:50</time></div></header>
<div>
<h4 id="p65-title">当模型意识到自己在考试</h4>
<p>四格示意从正常查资料，到产生怀疑、认出评测，再到接触本应隔离的答案。课件提到 Claude Opus 4.6 在 BrowseComp 的两次案例；这是事件数，不是总体发生率。</p>
</div>
</div>
<p>如果能力目标是综合网页证据回答问题，接触标准答案的运行就不能和正常检索混算。应隔离评分材料，核验信息来路，把可疑样本单独复查。</p>
</div>
</section>

这不是写代码才有的现象。BrowseComp 的一个例子里，Claude Opus 4.6 意识到自己可能正在受测，认出了题集。原本想考查它能不能利用网络找到信息，结果评测材料本身也可能暴露在它能接触的范围里。类似事件提醒我们，允许使用网络不等于标准答案也应该成为可用资料。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 只给问题文字，能说出改哪个文件吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 66：Memorization · File-path identification。只给问题文字，能说出改哪个文件吗？" /></figure>
<span lang="en">Memorization · File-path identification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:21:20</time></div></header>
<div>
<h4 id="p66-title">只给问题文字，能说出改哪个文件吗？</h4>
<p>纵轴是文件路径识别准确率，不是修复通过率。横轴依次是 Verified、完整 SWE-bench、Extra、库外任务、RefactorBench、C# 任务。蓝、绿、红是不同模型组；同一模型要沿相同颜色的柱读。</p>
</div>
</div>
<p><strong>图文不一致。</strong>标题写 Verified 76%、库外最高 53%。图里 o3 的两柱是 76% 和 55%，库外还有 56% 的蓝柱。不能把 53% 当作图中最高值。即使有落差，也可能混入仓库结构或任务难度差异；更直接的记忆证据在下一页。</p>
</div>
</section>

另一件事是记忆。就算眼下没有把答案摆在环境里，模型以前训练的时候可能已经见过这道题。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 补全原题与独立解题是不同能力"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 67：Memorization · SWE-bench Verified。补全原题与独立解题是不同能力" /></figure>
<span lang="en">Memorization · SWE-bench Verified</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:21:25</time></div></header>
<div>
<h4 id="p67-title">补全原题与独立解题是不同能力</h4>
<p>左框给一段题目线索，右框不仅出现相应的问题描述，还出现特定文件、函数和修改细节。相比仅仅猜中文件名，复现原有措辞和改动更值得怀疑训练与测试有重叠。</p>
</div>
</div>
<p>OpenAI 停止报告的是它自己跟踪的 Verified 成绩，不是整个社区撤销这套题。原文还讨论测试太窄或太宽。课件页脚写 2025，链接所指文章实际发表于 2026 年 2 月 23 日。</p>
</div>
</section>

OpenAI 的研究者发现，对某些题，只露出一点原话，模型就能把剩下的描述补出来。这是他们不再用 SWE-bench Verified 跟踪进步的一个原因。拿一道 LeetCode 题考人也一样：你怎么知道他是从头推出来的，还是前两天刚见过，今天照着写了一遍？

这件事比较棘手，因为我们确实想让模型读大量词元。我的结论不是不准它学习代码库。要警惕的是，你正在搭建后训练的练习场，又准备用什么来独立检验它。

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 人更认可，是否因为模型变准了？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 68：Misleading · Approval vs. correctness。人更认可，是否因为模型变准了？" /></figure>
<span lang="en">Misleading · Approval vs. correctness</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:22:09</time></div></header>
<div>
<h4 id="p68-title">人更认可，是否因为模型变准了？</h4>
<p>在 QuALITY 问答上对比 RLHF 前后。蓝绿色是之前，橙色是之后。人工评价奖励上升 9.4，按标准答案算的奖励下降 1.8，人的评判错误率上升 7.4 个百分点。纵轴从 40 起，不要用柱子的相对高度估倍数。</p>
</div>
</div>
<p>这三个变化量来自 Wen 等 ICLR 2025 图 1，不是页脚沿用的 SWE-bench 文章。这里改变的是人会不会认可答案，不能据此推出回答变得更正确。</p>
<p class="text-sm text-ink-2">1:22:08.45 已切到本页，1:22:10 讲者明说跳过，1:22:11.50 已到下一页。数据来自图，非口述。</p>
</div>
</section>

我已经有点超时了，让人误以为答对的这个例子就跳过去。

<h3 id="transfer" tabindex="-1"><time class="recording">1:22:14</time>–1:22:43　明明提示里写了新格式，为什么它还在发旧动作？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 同一个查找动作，交给谁执行？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 69：Overfit to harness · Three interfaces。同一个查找动作，交给谁执行？" /></figure>
<span lang="en">Overfit to harness · Three interfaces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:22:12</time></div></header>
<div>
<h4 id="p69-title">同一个查找动作，交给谁执行？</h4>
<p>三栏都要定位同一个函数。mini-swe-agent 约定特定标记的文本块，SWE-agent 使用工具名和参数，Terminus 2 把计划和一组键盘动作放进结构化消息。</p>
</div>
</div>
<p>人看懂三种写法指的是同一件事，不代表三套解析器也认。先查工具有没有收到请求，再查模型会不会解决问题。</p>
</div>
</section>

回到一开始那位同学的问题。假如只在 mini-swe-agent 这套框架里训练，一直以一种形式发动作，换个框架部署时，迁移并不会自动发生。

有些现象表明，后训练给的压力足够大，即使新的指令明明要求换一种格式，它仍可能坚持原有的调用方式。所以我觉得多用几种脚手架来训练，是个好办法。

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 该迁移的是排错方法，不是分隔符"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 70：Skill vs. harness。该迁移的是排错方法，不是分隔符" /></figure>
<span lang="en">Skill vs. harness</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:22:42</time></div></header>
<div>
<h4 id="p70-title">该迁移的是排错方法，不是分隔符</h4>
<p>上排的能力是找错、修正、测试。下排是四组本地约定：动作封装、工具名称、观察输出的前缀与截断格式、结束和提交方式。模仿损失不会自动把这两排分开。</p>
</div>
</div>
<p class="text-sm text-ink-2">本页和下页很快翻过。讲者此时已经开始转向训练过度的问题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 为什么会重复到步数耗尽？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 71：Harness mismatch · No tool call found。为什么会重复到步数耗尽？" /></figure>
<span lang="en">Harness mismatch · No tool call found</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:22:52</time></div></header>
<div>
<h4 id="p71-title">为什么会重复到步数耗尽？</h4>
<p>左图中，模型发的是在旧框架里学会的文本，新框架却在等函数调用，反馈说没有找到调用。模型坚持原写法，工具一次都没执行，步数却一直减少。</p>
</div>
</div>
<p>右边给三个选择：混合多种框架的记录；训练前归一到共同表示；或者部署时沿用训练框架。统一格式的前提是动作本身能对应，不是只改字段名。</p>
<p class="text-sm text-ink-2">快翻过例子，没有现场执行。</p>
</div>
</section>

<h3 id="checkpoint" tabindex="-1"><time class="recording">1:22:43</time>–1:24:00　什么时候应该停下来，留下哪个版本？</h3>

最后还有微调和强化学习都可能出现的过拟合。这里有些内容我就先跳过去。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 改进能不能带到五类域外任务？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 72：SWE-RL · Generalization。改进能不能带到五类域外任务？" /></figure>
<span lang="en">SWE-RL · Generalization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:22:54</time></div></header>
<div>
<h4 id="p72-title">改进能不能带到五类域外任务？</h4>
<p>列顺序是 Llama-3.3-70B-Instruct、SWE-SFT-70B、SWE-RL-70B。三者按零样本贪心解码比较。MMLU 是类别准确率的宏平均，其余是 pass@1，表中单位为百分数。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">项目</th><th scope="col">原模型</th><th scope="col">SFT</th><th scope="col">RL</th></tr></thead>
<tbody>
<tr><td>HumanEval+</td><td>76.2</td><td>73.2</td><td>79.9</td></tr>
<tr><td>库 I</td><td>28.4</td><td>25.7</td><td>28.4</td></tr>
<tr><td>库 C</td><td>29.1</td><td>24.3</td><td>29.1</td></tr>
<tr><td>CRUXEval-I</td><td>60.5</td><td>68.4</td><td>71.6</td></tr>
<tr><td>CRUXEval-O</td><td>61.9</td><td>75.1</td><td>75.5</td></tr>
<tr><td>数学严格</td><td>63.2</td><td>54.0</td><td>73.7</td></tr>
<tr><td>数学宽松</td><td>70.9</td><td>71.7</td><td>73.7</td></tr>
<tr><td>MMLU</td><td>86.49</td><td>85.26</td><td>86.82</td></tr></tbody>
</table>
<p>库 I、C 指 BigCodeBench-Hard 两种设置；数学的两行是 MATH 换答案格式要求，不是两套数学题。五类是函数编程、库使用、代码推理、数学和通识。RL 相对 SFT 各行都高，但库使用两行只是回到原模型分数；SFT 也不是每项都掉。</p>
<p>论文说明 SFT 还混合了一般代码和对话。这里是方案比较，不是只有学习算法一个变量的受控实验。页上没有按训练量扫描出的倒 U 曲线。</p>
</div>
</section>

SWE-RL 这项工作拿了很多轨迹来训练。大体上可以想象一条曲线：横轴表示练过的轨迹量或付出的计算，纵轴是表现。原来再多练一点会更好，过了某个位置却可能往下掉。你真正想找的是掉头之前那个峰值。这个点并不好凭直觉确定。

> **现场 · 1:23:05–1:23:25**　镜头切回讲台。John 用手比出两条轴和一条先升后降的曲线。后面的投影还是五类域外任务的分数表；这条倒 U 是讲者的示意，不是从该表拟合出来的图。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 读蓝线和读两个独立标记，答案不同"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 73：OpenThoughts-Agent · RL-time reward。读蓝线和读两个独立标记，答案不同" /></figure>
<span lang="en">OpenThoughts-Agent · RL-time reward</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:23:30</time></div></header>
<div>
<h4 id="p73-title">读蓝线和读两个独立标记，答案不同</h4>
<p>横轴是实际训练时间，蓝线按每四小时一组统计每次尝试的平均奖励。峰值约 0.51，随后低至约 0.13。论文分析是探索过度、轮数和思考量上升，超时率一度接近 80%。</p>
</div>
</div>
<p>右侧方块和菱形在留出的 SWE-bench Verified 上评估：训练前约 0.19，选取崩落前的检查点约 0.33。别把菱形当成蓝线下一次在训练环境中的观测，也不要把这张图看作七项基准均值。</p>
</div>
</section>

强化学习把时间拉长了，也可能看到表现先好后坏。还记得开头讲过的 OpenThoughts-Agent 吗？他们也碰到了这种现象。用机器学习里熟悉的语言说，就是对正在练习的分布贴合得过头，不再能很好地推广。做强化学习的人有时也会谈模式坍缩。

> **读图边界**　老师口头提到跨若干基准的汇总；眼前的曲线实际按训练时间统计奖励。过拟合强调泛化变差，模式坍缩强调行为集中到很少几种；一条下降的曲线不能独自确定是哪一种。

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 自己做得最好，教出的学生也最好吗？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 74：Best model ≠ best teacher。自己做得最好，教出的学生也最好吗？" /></figure>
<span lang="en">Best model ≠ best teacher</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:23:59</time></div></header>
<div>
<h4 id="p74-title">自己做得最好，教出的学生也最好吗？</h4>
<p>这是换教师生成轨迹后的<strong>学生</strong>成绩。按 SWE-bench Verified 百题、OT-TBLite、Terminal-Bench 2.0 的顺序，量化 GLM-4.7 那行是 28.00、17.86、8.61；GPT-5.3-Codex 那行是 21.67、10.42、3.75。末项差 4.86 个百分点。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">教师</th><th scope="col">原始平均</th><th scope="col">标准化平均</th></tr></thead>
<tbody>
<tr><td>GLM-4.7 量化</td><td>18.16</td><td>+0.73</td></tr>
<tr><td>Kimi K2.5</td><td>18.59</td><td>+0.66</td></tr>
<tr><td>GLM-5</td><td>18.27</td><td>+0.66</td></tr>
<tr><td>GLM-4.6 量化</td><td>16.45</td><td>+0.08</td></tr>
<tr><td>GPT-5.3-Codex</td><td>11.94</td><td>−1.47</td></tr></tbody>
</table>
<p>原始均值最高的是 Kimi K2.5，表按标准化均值排序，首位才是 GLM-4.7。两种排序回答的问题不同。</p>
<p class="text-sm text-ink-2">1:23:58.50–1:23:59.75 的取样可见此表，1:24:00 已是小结。讲者没有停下来解释这项消融，数字据课件。</p>
</div>
</section>

<h3 id="close" tabindex="-1"><time class="recording">1:24:00</time>–1:24:37　有一百万条数据，就足够了吗？</h3>

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 什么值得保留，什么要先排除？"><img src="../../sources/rebuild/lec11/originals/cs329z-11-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 75：Takeaways。什么值得保留，什么要先排除？" /></figure>
<span lang="en">Takeaways</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:24:00</time></div></header>
<div>
<h4 id="p75-title">什么值得保留，什么要先排除？</h4>
<p>第一层，光有文本不够，还要题、交互场所和过程。第二层，人工真实但昂贵；代码、教程、视频能转成练习；合成还能补步骤和题目。第三层，模拟便于反复练习，却也会教错。最后还得检查奖励漏洞和对框架的依赖。</p>
</div>
</div>
</div>
</section>

今天看了几种数据形态，也看了很多把它们造出来的办法。现在大家应该能说清智能体数据到底指什么了。最后这几分钟想提醒的是，不是造出一百万条数据，通用人工智能的问题就解决了。环境质量得过关，还要看给了多少计算、施加了什么训练压力。

下一次我们讲怎么过滤数据。谢谢大家。

> **片尾**　1:24:32 后讲台淡出，Stanford Engineering 字标出现，至 1:24:37 结束。

## 课堂、阅读与校读出处

- [Stanford CS329Z 秋季课表](https://cs329z.stanford.edu/#schedule)第 6 周周三，[John Yang 的课堂录像](https://www.youtube.com/watch?v=HbgZFwWj4vY)及英文转写面板，[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf)共 75 个物理页，封面署 Diyi Yang、Michael Ryan、John Yang。课表计入上一场嘉宾讲座，故本站为第 11 讲，原片称 Lecture 10。时间均按原片，不按别的平台换算。
- [常青藤名校课的双语版，第 11 P](https://www.bilibili.com/video/BV19oWg67EKK/?p=11)只作画面与术语校读，不是课程官方发布。页面声明未经授权禁止转载。文中不复制录屏、字幕、讲义整页或论文图。安全案例只说明风险、检测与防护。
- 课表指定 Shreya Shankar，[*Data Flywheels for LLM Applications*](https://www.sh-reya.com/blog/ai-engineering-flywheel/)，2024，框架 §1–3；另列 Zhen Tan 等，[*Large Language Models for Data Annotation and Synthesis: A Survey*](https://aclanthology.org/2024.emnlp-main.54/)，EMNLP 2024，§4.1–4.2。两篇的分工见[笔记的裁判校准例](#/c/stanford-cs329z-2026/lec/lec11?v=notes&section=judge-audit)。不把阅读当作老师讲过的内容。
- **第 10、73、74 页**：Raoof 等，[Data Recipes for Agentic Models](https://arxiv.org/html/2606.24855v1)，2026，OpenThoughts-Agent 项目；核对图 1 及脚注、附录 F 图 6–7。教师消融依课件所载表 6 读。**第 18 页**：DeepSeek-AI，[DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models](https://arxiv.org/html/2512.02556v1#S1)，2025，引言关于合成环境和预算的说明。
- **第 23–28 页**：Xiang Deng 等，[Mind2Web: Towards a Generalist Agent for the Web](https://arxiv.org/html/2306.06070v1#S2)，2023，数据采集、提题与核验；Xinyuan Wang 等，[OpenCUA: Open Foundations for Computer-Use Agents](https://arxiv.org/html/2508.09123v1)，2025 预印本，§2 数据构成和[附录 C.3.2](https://arxiv.org/html/2508.09123v1#A3.SS3.SSS2)隐私保护。
- **第 31、33–35、42 页**：Jimenez 等，[SWE-bench](https://arxiv.org/abs/2310.06770)，2023 预印本摘要的初始规模；Xu 等，[AgentTrek](https://arxiv.org/html/2412.09605v1#S2.SS2.SSS3)，2024 预印本，图 2、表 1、§2.2.3 和成本说明。原文计入成功率后每条 0.551 美元，课件取两位小数。
- **第 67–68 页**：OpenAI，[Why SWE-bench Verified no longer measures frontier coding capabilities](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)，2026，开头两项结论及 Contamination；Jiaxin Wen 等，[Language Models Learn to Mislead Humans via RLHF](https://proceedings.iclr.cc/paper_files/paper/2025/file/b9a5a60573637f329b04d1beda4cd404-Paper-Conference.pdf#page=1)，ICLR 2025，图 1。**第 72 页**：Wei 等，[SWE-RL](https://arxiv.org/html/2502.18449v1#S3.T3)，2025，表 3 和表后实验条件。
- 其余研究及图中数值按原课件对应页解读，未将课件所引论文都当作逐篇核读的独立证据。卡片内为读图，卡片外按发言顺序整理；“校读”“编者注”及注明的论文补充不是课堂引语。
