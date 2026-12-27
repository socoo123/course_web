---
source: Stanford CS329Z · Fall 2026 · Michael Ryan · LLMs for Builders · 2026-09-28
video: Stanford Online · Vr1NzH8bT44 · 1:17:53
license: 独立中文译述与教学注解；课件与录像归原权利人，不在公开版转载原图、原字幕或音视频。
status: 时间以官方录像为准，卡片取可辨画面，不等同于发言起点；PPT 号为 PDF 物理页。问句不清、画面差异与算例订正就地说明。
---

# 构建者需要知道的大语言模型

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

## 只调用模型，为什么还要拆开看？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–03:58　这门课在技术栈的哪一层？</h3>

**画面**　斯坦福工程学院片头转黑，接讲台。Michael Ryan 身旁只露出封面的一部分，00:33 才看到整页。

**Ryan：** 欢迎来到 CS329Z 第二讲。我是这门课的另一位老师 Michael。告诉大家一个小秘密，这是我第一次自己准备一整堂课，再站上来讲。哪里没听懂就举手打断我吧，我也在学，课后也欢迎给我反馈。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 从使用者的选择看模型"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 1：LLMs for Builders。从使用者的选择看模型" /></figure>
<span lang="en">LLMs for Builders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><time class="recording">00:33</time></div></header>
<div>
<h4 id="p01-title">从使用者的选择看模型</h4>
<p>课名是“AI 智能体工程”。封面列 Diyi Yang、Michael Ryan、John Yang 三位教师；这节由 Ryan 主讲。“构建者”要搭的是使用模型的系统。</p>
</div>
</div>
</div>
</section>

大家对大语言模型应该都不陌生。但往下挖会很深。我先画一张地图，分三层只是我自己的分法，别把边界当成定理。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 同一座金字塔上的三门课"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 2：The LLM Stack。同一座金字塔上的三门课" /></figure>
<span lang="en">The LLM Stack</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">00:41</time></div></header>
<div>
<h4 id="p02-title">同一座金字塔上的三门课</h4>
<p>底层是把模型做出来：分词、架构、预训练、后训练与强化学习，还得解决扩展规律、集群和 GPU 内核。中层要适应特定任务：上下文学习、微调、低秩适配（LoRA）、蒸馏，以及利用反馈的 RLHF、DPO。上层是聊天、检索增强和智能体等应用。</p>
</div>
</div>
<p>蓝圈 CS336 偏底层，绿圈 CS224N 跨层，洋红色指向 CS329Z；右上放大的是框架、多智能体、记忆、主动性、评测和设计。圈互相压住，不是三张彼此排斥的选课清单。</p>
</div>
</section>

画面先搭出三层空架子。想训练模型，底下得有人想清楚怎么把计算分给庞大的集群，怎么写 GPU 内核才能高效完成处理文本的矩阵乘法。你也可以不重做底座，只让现成模型在自己的情境下工作。再上去，可构建的系统比图里多得多。

到了 01:55 左右，先圈出 CS336，从头做语言模型，光这一层就够上一门课了。接着是覆盖面很广的自然语言处理课 CS224N。最后把我们的位置放大：主要在顶层，和前两门有交集，也有不少 CS224N 不讲的东西。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 应用层也受底下的实现约束"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 3：The highest level of the LLM stack。应用层也受底下的实现约束" /></figure>
<span lang="en">The highest level of the LLM stack</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">02:42</time></div></header>
<div>
<h4 id="p03-title">应用层也受底下的实现约束</h4>
<p>红字把两件事放在一起：工作位置在上层，作决定时却需要知道模型怎样运行。能提交一段长文本，与能低成本地从中读对一条记录，是两个问题。</p>
</div>
</div>
</div>
</section>

这学期大部分时间会直接用模型。今天例外，我想把那些会改变你使用方式的内部选择挑出来。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 从设计推到局限，再推到选型"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 4：Learning Objectives。从设计推到局限，再推到选型" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">03:00</time></div></header>
<div>
<h4 id="p04-title">从设计推到局限，再推到选型</h4>
<p>先解释训练和推理时做了哪些选择，再看它们怎样限制应用。同一个长上下文任务，除了能接收多长，还要问历史信息怎样保存、下一步怎样读回。</p>
</div>
</div>
</div>
</section>

比如理解了 KV 缓存、理解了不同的注意力形式，你在选模型时就会问：我这个长上下文场景真的能用吗？

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 跟着一次预测走过五个问题"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 5：Lecture Overview。跟着一次预测走过五个问题" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">03:38</time></div></header>
<div>
<h4 id="p05-title">跟着一次预测走过五个问题</h4>
<p>先定义模型；再看架构如何算出一张概率表、训练怎样改变它、推理如何使用它；最后把模型放回智能体，确定交给它什么、要求它交回什么。</p>
</div>
</div>
</div>
</section>

对这堂课要达到的目的还有疑问吗？好，我们开始。

## 先给整句话计分，再从模型里取出一句话

<h3 id="joint" tabindex="-1"><time class="recording">03:58</time>–05:26　为什么一句普通英文只有十的负十七次方量级？</h3>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 先把模型当作黑箱"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 6：What is a Language Model?。先把模型当作黑箱" /></figure>
<span lang="en">What is a Language Model?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">04:00</time></div></header>
<div>
<h4 id="p06-title">先把模型当作黑箱</h4>
<p>页底五段进度条走到第一段。眼下不拆网络，只要求它在给定前文后为每种下一项报出概率。</p>
</div>
</div>
</div>
</section>

把 token 暂时理解为词。我们回到那个最基本的等式，一段文本出现的概率怎么写？

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 从左往右，每一步都以已有前缀为条件"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 7：Probability of a sequence of tokens。从左往右，每一步都以已有前缀为条件" /></figure>
<span lang="en">Probability of a sequence of tokens</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">04:05</time></div></header>
<div>
<h4 id="p07-title">从左往右，每一步都以已有前缀为条件</h4>
<p>先出现等式，蓝色标整串 token 的联合概率，红圈表示从第 1 到第 T 项相乘，绿色标第 t 个 token 在前 t−1 个已经给定时的概率。首项的前缀为空。</p>
</div>
</div>
<p>这是概率链式法则，不需要假设相邻词互相独立。用同一个模型在不同前缀下反复求值，才得到右边的各个因子。</p>
</div>
</section>

$$
P(x_{1:T})=\prod_{t=1}^{T}P(x_t\mid x_{<t}).
$$

现在黑箱说，第一项 `The` 的概率是 0.0377；已经有了 `The`，再接 `class` 的概率是 0.0001。我们把同一件事一直做下去。每次移到右边，条件也跟着变长。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 句号也占一个位置"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 8：The class was about agents .。句号也占一个位置" /></figure>
<span lang="en">The class was about agents .</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">04:32</time></div></header>
<div>
<h4 id="p08-title">句号也占一个位置</h4>
<p>画面从六个框开始，逐行把概率送到右边相乘。第三项是给定前两项后出现 was 的 0.0344；末项是给定前五项后出现句号的 0.0252。课件给出的整串概率为 1.2 × 10⁻¹⁷。</p>
</div>
</div>
<p><strong>读数边界：</strong>只乘前三项已是 1.29688 × 10⁻⁷。中间两项用省略号代替，不能凭露出的四个数复原末行。这里没有把另一张表里的下一词概率拿来补空。</p>
</div>
</section>

这些数太小了，实际做法通常是先取对数，再把各项加起来，这样数值上稳定得多。注意我说的语言模型到底负责什么。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 红圈圈住等号左边"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 9：This is a Language Model。红圈圈住等号左边" /></figure>
<span lang="en">This is a Language Model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">05:22</time></div></header>
<div>
<h4 id="p09-title">红圈圈住等号左边</h4>
<p>投影先回到公式，再圈出整串的概率。条件分布是计算途径，最终能给不同完整序列打分；一个序列的概率很小，不能据此判它说的事是假的。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-generative" tabindex="-1"><time class="recording">05:26</time>–07:43　每一步都在选类别，为什么整体叫生成模型？</h3>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 先问要学分界还是分布"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：Generative vs. Discriminative Models。先问要学分界还是分布" /></figure>
<span lang="en">Generative vs. Discriminative Models</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">05:27</time></div></header>
<div>
<h4 id="p10-title">先问要学分界还是分布</h4>
<p>把“它像哪一类”与“什么样的样本会出现”区分开。两种模型都可能用于分类，不能只看最后返回了几个标签。</p>
</div>
</div>
</div>
</section>

假设蓝点是猫图，红点是狗图。逻辑回归或支持向量机会想把两群分开。生成模型则要掌握这些像素可能怎样组合，比如能产生一张猫图。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 同一批红蓝点，两种学习目标"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：Learn to Distinguish Classes · Learn Distribution of Data。同一批红蓝点，两种学习目标" /></figure>
<span lang="en">Learn to Distinguish Classes · Learn Distribution of Data</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">05:35</time></div></header>
<div>
<h4 id="p11-title">同一批红蓝点，两种学习目标</h4>
<p>左图虚线表示分界；右图两个色块表示数据集中的高密度区域。课件把逻辑回归、SVM 放左边，朴素贝叶斯、扩散模型放右边。椭圆是示意分布，不是另两条精确的分类边界。</p>
</div>
</div>
</div>
</section>

那请大家投个票。刚才这个能给 token 序列算概率的语言模型是哪一类？谁愿意说说？

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 只看乘号右边会产生什么错觉？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：Knowledge Check。只看乘号右边会产生什么错觉？" /></figure>
<span lang="en">Knowledge Check</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">06:11</time></div></header>
<div>
<h4 id="p12-title">只看乘号右边会产生什么错觉？</h4>
<p>每一因子看似在有限词表里做分类，但它们按前缀接起来定义了整条序列的概率。这里的判据是模型给什么对象建模，不是有没有用 softmax。</p>
</div>
</div>
</div>
</section>

**课堂停顿 · 06:21–06:32**　老师请人举手，等了一会儿。原字幕没有给出可辨的学生答案。

**Ryan：** 这个边界确实有点模糊。每次都要在 token 之间作选择，所以写成这样容易让人觉得是在做判别。但我能拿任意一串 token 来，问这一串有多可能，并不只是在区分某两个词。因此我把它归在生成一边。还有一个好处，我们能从这个模型里抽样。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 从评分到生成"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：LMs are generative。从评分到生成" /></figure>
<span lang="en">LMs are generative</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">07:27</time></div></header>
<div>
<h4 id="p13-title">从评分到生成</h4>
<p>把每个可能的下一项按条件概率排好；抽到一个，接到前缀末尾，再问一遍。能算这一步的分布，就能逐步造出序列。</p>
</div>
</div>
</div>
</section>

<h3 id="sampling" tabindex="-1"><time class="recording">07:43</time>–09:36　为什么第一步选最高，下一步却选第二？</h3>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 抽样和打分的方向相反"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：Language Model Sampling。抽样和打分的方向相反" /></figure>
<span lang="en">Language Model Sampling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">07:39</time></div></header>
<div>
<h4 id="p14-title">抽样和打分的方向相反</h4>
<p>之前给出完整句子，沿着它的一条路径读概率。现在只交开头，要求模型给出下一步可以走的路，再由解码策略作选择。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 四个框之后分叉"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：The class was about …。四个框之后分叉" /></figure>
<span lang="en">The class was about …</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">07:43</time></div></header>
<div>
<h4 id="p15-title">四个框之后分叉</h4>
<p>四项 The、class、was、about 已经固定。右边只画了十个候选，既有 to、as、the，也有数字词 two 和引号。十根箭头是同一个位置的十种可能，不是接下来十个位置。</p>
</div>
</div>
</div>
</section>

假如我专门训练一个模型，只让它区分这里应该是 `to` 还是 `as`，那就更像一个判别器。现在问的是整个词表：给定同一段开头，每种接法有多可能？

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 为什么每一行的条件都一样？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：Next-token probabilities。为什么每一行的条件都一样？" /></figure>
<span lang="en">Next-token probabilities</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">08:16</time></div></header>
<div>
<h4 id="p16-title">为什么每一行的条件都一样？</h4>
<p>分支向左移，右侧展开十条条件式。前五项 to、as、the、a、two 依次为 0.3171、0.0491、0.036、0.033、0.0147；how、getting、three、time、引号为 0.0124、0.0101、0.01、0.0091、0.0081。</p>
</div>
</div>
<p>十项相加只有 0.4996，剩余质量在没画出来的词上。注意 to 与 two 不是同一候选；后来训练时要找的 how 也在表中。</p>
</div>
</section>

看这个小动画。把长长的表达式收起来，把概率直接画成条。最高的一项是 `to`，那就先选它，搬到左边去。现在我们的问题已经变了。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 把橙框中的候选变成条件"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：about → to。把橙框中的候选变成条件" /></figure>
<span lang="en">about → to</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">08:29</time></div></header>
<div>
<h4 id="p17-title">把橙框中的候选变成条件</h4>
<p>红条长度对应各自概率，橙框落到 0.3171。移走其他行并不表示它们本来概率为零；本次选了 to，以后这条路径的分布就要以它为条件。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 多了一个 to，下一项换了一整张表"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：Greedy · Nucleus · Top k。多了一个 to，下一项换了一整张表" /></figure>
<span lang="en">Greedy · Nucleus · Top k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">08:45</time></div></header>
<div>
<h4 id="p18-title">多了一个 to，下一项换了一整张表</h4>
<p>前五项变成 be 0.1501、begin 0.0855、go 0.0627、start 0.0496、get 0.0390；下五项是 become 0.0342、enter 0.0313、take 0.0220、end 0.0192、graduate 0.0180。画面框的是第二名 begin。</p>
</div>
</div>
<p><strong>核采样（top-p）的 30% 怎么数？</strong>前三项之和 0.2983，还差 0.0017；纳入第四项后为 0.3479。按最短达标前缀、再归一化，begin 被选中的概率约为 0.0855 / 0.3479 = 24.6%。top-5 则再纳入 get。</p>
</div>
</section>

**Ryan：** 我并不总得挑概率最大的。贪心会选 `be`；核采样按概率从大往小累加，凑到指定的概率质量才停；top-k 是干脆限定前几个，比如前五。这里我偏要抽到 `begin`。看，我还特意做了这个小动画。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 分叉收回去，句子拼起来"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：The class was about to begin.。分叉收回去，句子拼起来" /></figure>
<span lang="en">The class was about to begin.</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">09:31</time></div></header>
<div>
<h4 id="p19-title">分叉收回去，句子拼起来</h4>
<p>先让 begin 进入已经选定的路径，再补上句号。课件写的是过去式 was。到这一步可以看出，第一步选最高和第二步抽到次高完全可以出现在同一条示例路径里。</p>
</div>
</div>
</div>
</section>

<h3 id="temperature" tabindex="-1"><time class="recording">09:36</time>–11:47　改变分布的尖锐程度，还是多留几条路？</h3>

再看一个填空：我累了，我要去……。同样的前缀，调一个超参数就能改变输出的多样性。温度低，越像只选第一名；温度高，其他接法也有更多机会。严格说，要除以温度的是变成概率之前的 logits，然后才归一化。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · “小睡”那根蓝柱为什么会变矮？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：Temperature。“小睡”那根蓝柱为什么会变矮？" /></figure>
<span lang="en">Temperature</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">09:39</time></div></header>
<div>
<h4 id="p20-title">“小睡”那根蓝柱为什么会变矮？</h4>
<p>横轴依次是 nap、break、rest、bath、shower，纵轴为概率百分比。四格的温度从 0.1、0.5 到 1、2。最冷时 nap 几乎拿走全部质量，温度上升把质量分给其他项；排序没因此颠倒。</p>
</div>
</div>
<p><strong>编者校读：</strong>页右红字和稍后口头简写成“概率除以 T 再归一化”，照字面做会约掉 T。按 10:11 的明确说法，应缩放未归一化分数。若只有原概率 p，就取 p 的 1/T 次幂再归一化。</p>
</div>
</section>

$$
P_T(i)=\frac{\exp(z_i/T)}{\sum_j \exp(z_j/T)},\qquad T>0.
$$

还有另一种想法：为什么走一步就要放弃别的可能？可以让两种开头都往前走一段再比。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 同时保留几个还没写完的前缀"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：Beam Search。同时保留几个还没写完的前缀" /></figure>
<span lang="en">Beam Search</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">10:30</time></div></header>
<div>
<h4 id="p21-title">同时保留几个还没写完的前缀</h4>
<p>从 start 向右看，第一层把 the 和 arrived 都保留；下一层再展开，绿色标出继续竞争的候选，例如 the 后的 green、witch。每一列是向前一步；比较的是路径分数，不是把所有位置上最绿的单词独立拼在一起。</p>
</div>
</div>
<p>束宽越大，每步要算的后继、要保存的路径状态通常越多。被提前删掉的路径即使后来会很出色，也没有机会回来。</p>
</div>
</section>

**Ryan：** 搜索能多看几步，可时间和内存都要付账。你得把这些状态留下来才比得成。策略要看任务，也得看预算。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 多样性和搜索成本是两件事"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Considerations for Sampling。多样性和搜索成本是两件事" /></figure>
<span lang="en">Considerations for Sampling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">11:05</time></div></header>
<div>
<h4 id="p22-title">多样性和搜索成本是两件事</h4>
<p>温度、top-p、top-k 调整从什么分布抽样；束搜索让多条路径并行竞争。课件给的起点是数学、代码可先试低温，创作可试更高多样性。不是说低温就能证明答案正确。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-temperature" tabindex="-1"><time class="recording">11:47</time>–16:04　温度有上限吗，能边生成边改吗？</h3>

**同学（开头不清）：** 图上那些温度值就是一般的取值边界吗？

> **画面 · 11:52–11:53 回翻**　[束搜索树](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p21)在投影上闪过，随即回到[四张温度柱图](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p20)。老师指着 `nap` 从尖峰到摊开的变化作答。

**Ryan：** 不是。这是个缩放因子，单说温度为 5，你很难直观预言会出现哪句话。看分布就好懂了，原先几乎竖直的一根柱子变低，质量摊开了。

**12:33、13:11 两次追问，问题原句不清。Ryan：** 对，那是词表的大小。我刚才跳过了分词，姑且叫它们词。实际把语言切成小块，词表可以有约 128,000 种块。每一步是在固定的集合上给出概率，可这些块组合起来能表示各种文本。128K 只是一个例子，做模型时可以选。

**同学 · 13:26：** 用着用着能换温度吗？

**Ryan：** 可以。我见得不多，但临时切换应该可行。我一时想不出这会让已经有的 KV 缓存失效的理由。

**同学 · 13:44（部分不清）：** 几条束之间究竟靠什么分胜负？是比较条件概率吗？

**Ryan：** 看任务。做数学题可能有外部检验器，也可以有价值函数引导。要是靠语言模型本身，就往前走比如五个 token，再看哪一段序列的概率更高。

**14:27，问句听辨不全。Ryan：** 通常不是学出这个采样温度，而是在使用时设定。我刚才说训练不用它，得补一句：做强化学习也要跑推理生成轨迹，所以仍得选一个温度。它通常不是靠这一步的梯度学出来的参数。

**同学 · 14:59：** 这里说的采样是用于哪一环，预训练还是推理？

**Ryan：** 每逢要模型生成文本就会遇到。智能体要生成，强化学习要生成一批尝试；这门课只要开口向模型要输出，就会碰到采样。再来最后一个问题？

**同学 · 15:38（末尾不清）：** 现在有些模型会先推理再答，温度对这部分呢？

**Ryan：** 也有影响。给推理模型选温度同样是一个设计决定，稍后会回到推理模型。

## 一张概率表是怎么算出来的？

<h3 id="architecture" tabindex="-1"><time class="recording">16:04</time>–17:54　从计数跳到只留解码器</h3>

> **画面 · 16:05–16:08 快进**　近景中柱图消失，只见投影的一小角，接着能读出[采样小结](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p22)和下面这页最末一条链接的尾部。没有逐条介绍读物。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 三条延伸阅读各解决什么问题？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：Further Reading。三条延伸阅读各解决什么问题？" /></figure>
<span lang="en">Further Reading</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">16:06</time></div></header>
<div>
<h4 id="p23-title">三条延伸阅读各解决什么问题？</h4>
<p>仅在快速前翻时露出局部。Hugging Face 两个入口分别讨论解码策略和分词器，一个管如何从分布取样，一个管词表中的项怎么来。第三个是深度生成模型导论，回到建模对象的区别。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 第二段：把概率黑箱拆开"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：Language Model Architecture。第二段：把概率黑箱拆开" /></figure>
<span lang="en">Language Model Architecture</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">16:08</time></div></header>
<div>
<h4 id="p24-title">第二段：把概率黑箱拆开</h4>
<p>现在换一个方向，由四个给定的输入位置，自下而上追到四行词表分数。画面下方的进度条移到架构。</p>
</div>
</div>
</div>
</section>

**Ryan：** 先用很短的时间看看以前的做法。假如我看过一百万个 token，`dog` 跟在 `the` 后面出现过一千次，就可以根据计数来估计概率。接下来才有神经网络模型、循环网络、LSTM。我本来为这些都做了片子，得到的反馈是得删，感兴趣可以去看 CS224N。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 计数要找对分母"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：A brief history of Language Model Architectures。计数要找对分母" /></figure>
<span lang="en">A brief history of Language Model Architectures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">16:11</time></div></header>
<div>
<h4 id="p25-title">计数要找对分母</h4>
<p>时间线从 2010 年代以前常用的 n-gram，列到 2003 年的神经语言模型代表工作、2010 年的循环语言模型，再到 1997 年提出、约 2014 年在这一领域流行的 LSTM。年份是课件的路标，并非每种网络的发明时间。</p>
</div>
</div>
<p><strong>编者补足：</strong>估计 P(dog 给定 the)，分母应是有后继的 the 的次数；一百万是语料量。只给总量和一千对相邻词还算不出这个条件概率。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 今天集中讲哪一种架构？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：Transformers。今天集中讲哪一种架构？" /></figure>
<span lang="en">Transformers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">17:06</time></div></header>
<div>
<h4 id="p26-title">今天集中讲哪一种架构？</h4>
<p>标题把历史和后面的结构图分开。老师接下来讲支撑许多现代语言模型的 Transformer 及其变体，不逐一展开前页的早期模型。</p>
</div>
</div>
</div>
</section>

这张图来自 2017 年 Google 的那篇工作。左边是编码器，把输入变成一组表示交给右边。右边的解码器再把它们和自己已有的输出结合，最终给出词的概率。许多现代模型只用解码器，我们把左边盖上，只讲右边要用到的基本部件。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 为什么 PDF 上左半边是一整块红色？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：Transformers: Attention Is All You Need (2017)。为什么 PDF 上左半边是一整块红色？" /></figure>
<span lang="en">Transformers: Attention Is All You Need (2017)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">17:14</time></div></header>
<div>
<h4 id="p27-title">为什么 PDF 上左半边是一整块红色？</h4>
<p>录像先显示完整编码器和解码器，再分别用框标出两边，17:42 左边盖红；PDF 只留最后状态。右边从底部右移过的目标序列，经掩码自注意力、读取编码器的跨注意力和前馈层，最上方是线性层与 softmax。</p>
</div>
</div>
<p><strong>指定阅读 §3.1、§3.2.3：</strong>原作左塔可双向看源句，右塔的自注意力不能偷看后文。后面手搭的纯解码器没有来自左塔的跨注意力，并非原图只遮掉一半就原样运行。后面示意还是先归一化的画法，原论文则在残差相加后归一化。</p>
</div>
</section>

<h3 id="embeddings" tabindex="-1"><time class="recording">17:54</time>–19:16　四个词怎样变成一个矩阵？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 底部四个框就是全部已知输入"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：Decoder-only Transformer · input。底部四个框就是全部已知输入" /></figure>
<span lang="en">Decoder-only Transformer · input</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">17:54</time></div></header>
<div>
<h4 id="p28-title">底部四个框就是全部已知输入</h4>
<p>The、class、was、about 分占四个位置。要找的是 about 后面接什么；答案没有藏在第五个输入框里。</p>
</div>
</div>
</div>
</section>

**Ryan：** 我们一步步来。先把每个 token 变成向量。嵌入可以是一张跟着训练学出来的表，我不细讲查表本身。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 先用 token 编号查表"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Embedding。先用 token 编号查表" /></figure>
<span lang="en">Embedding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">17:55</time></div></header>
<div>
<h4 id="p29-title">先用 token 编号查表</h4>
<p>彩色点列表示取到的词向量，同一张表供各位置查。省略号表示没把全部维度画出来，点的颜色用来追踪是哪一行，不表示概率大小。</p>
</div>
</div>
</div>
</section>

还得交代谁在第一位、谁在第二位。后面一连串矩阵乘法自身并不会替你把这个编号写进去。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 位置也有一份向量"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：Positional Embedding。位置也有一份向量" /></figure>
<span lang="en">Positional Embedding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">18:29</time></div></header>
<div>
<h4 id="p30-title">位置也有一份向量</h4>
<p>每个词向量旁边多出一条位置向量，逐分量相加，维度要对得上。这里是加法式位置表示；不能据此断言所有新模型都把可训练位置表直接加在输入上。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 把四条横向量叠成四行"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：Decoder-only Transformer · sequence matrix。把四条横向量叠成四行" /></figure>
<span lang="en">Decoder-only Transformer · sequence matrix</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">18:49</time></div></header>
<div>
<h4 id="p31-title">把四条横向量叠成四行</h4>
<p>箭头把四个和送进同一张矩阵。设模型宽度为 d，输入 X 的形状就是 4 × d。要并行处理四项，可以共用一套权重，不需要四个互相独立的模型。</p>
</div>
</div>
</div>
</section>

大家还跟得上，看来都很专心。下面尤其要“注意”，因为我们要讲的恰好就是注意力。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 接下来反复用的是哪两条轴？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：Pay Close Attention Here!。接下来反复用的是哪两条轴？" /></figure>
<span lang="en">Pay Close Attention Here!</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">18:58</time></div></header>
<div>
<h4 id="p32-title">接下来反复用的是哪两条轴？</h4>
<p>沿着图追踪 4 和 3：前者是四个位置，后者是稍后画的一头内部宽度。把二者混掉，后面就分不清哪块存储会随历史增长。</p>
</div>
</div>
</div>
</section>

<h3 id="attention" tabindex="-1"><time class="recording">19:16</time>–22:29　一行怎样读出其他位置的信息？</h3>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 从这一层的入口重新看"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：Attention Layer · input。从这一层的入口重新看" /></figure>
<span lang="en">Attention Layer · input</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">19:16</time></div></header>
<div>
<h4 id="p33-title">从这一层的入口重新看</h4>
<p>下方叠起来的矩阵仍是四个词和位置的和。层内会做三种投影，但此刻只有一份序列输入，所以称为“自”注意力。</p>
</div>
</div>
</div>
</section>

**Ryan：** 先做 LayerNorm，利用均值和方差来归一化。接着做三次矩阵乘法。图上的大色块是权重，点阵是计算产生的激活值，不要把二者认反。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 归一化不混合词的位置"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：Layer Norm。归一化不混合词的位置" /></figure>
<span lang="en">Layer Norm</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">19:20</time></div></header>
<div>
<h4 id="p34-title">归一化不混合词的位置</h4>
<p>在每一行自己的特征维上计算均值和方差，居中并除以带稳定项的标准差，通常还会学习缩放和平移。老师口头用了“单位向量”的说法；这不保证每行欧氏长度等于 1。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 把同一行投影出三种用途"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：Q, K, V activations。把同一行投影出三种用途" /></figure>
<span lang="en">Q, K, V activations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">19:35</time></div></header>
<div>
<h4 id="p35-title">把同一行投影出三种用途</h4>
<p>黄块 W<sub>Q</sub> 生成查询 Q，红块 W<sub>K</sub> 生成键 K，蓝块 W<sub>V</sub> 生成值 V。小点条是偏置。若一头宽度为 3，三份激活各是 4 × 3，红色的键转置后画成 3 × 4。</p>
</div>
</div>
<p>查询表达“现在要找什么”，键供比较，值才是随后按权重读取的内容。转置并没有把四个历史位置换成三个，只把位置轴移到列上。</p>
</div>
</section>

看黄色的查询。这里有四个 token，见到四行就知道这是序列长度；另一条轴才是头内的表示维度。我尽量把图画成能看出矩阵形状的样子。把键的激活转过来，两个矩阵就能乘了。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 四行查询逐一和四列键比较"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：Attention scores · QKᵀ。四行查询逐一和四列键比较" /></figure>
<span lang="en">Attention scores · QKᵀ</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">20:42</time></div></header>
<div>
<h4 id="p36-title">四行查询逐一和四列键比较</h4>
<p>4 × 3 乘 3 × 4 得 4 × 4。第 i 行、第 j 列是位置 i 的查询与位置 j 的键的点积；右上角表示最早的位置在读后面的位置。分数还没有归一化，也没有乘值。</p>
</div>
</div>
</div>
</section>

**Ryan：** 假如我把训练句子全给你，你知道 `was` 和 `about`。真到解码时，刚拿到 `The` 的人怎么可能知道后面是什么？得把一些格子遮住。`about` 可以看 `The`，反过来不行。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 黑色的六格为什么恰好在右上？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：Causal Attention Mask。黑色的六格为什么恰好在右上？" /></figure>
<span lang="en">Causal Attention Mask</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">21:01</time></div></header>
<div>
<h4 id="p37-title">黑色的六格为什么恰好在右上？</h4>
<p>第 1 行只留自己，第 2 行留两格，第 3 行三格，第 4 行四格，共十格。非法格在 softmax 之前视作负无穷，不能只把分数置零，因为 exp(0) 仍等于 1。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 点积要除以头宽的平方根"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：Scaled dot product。点积要除以头宽的平方根" /></figure>
<span lang="en">Scaled dot product</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">21:38</time></div></header>
<div>
<h4 id="p38-title">点积要除以头宽的平方根</h4>
<p>画面给出 √d<sub>k</sub>。此例若键宽为 3，就除以 √3，不是除以序列长度 4，也不是直接除以 3。独立、均值零、方差一的分量相乘求和时，点积方差随键宽增大，缩放可避免一开始就过度尖锐。</p>
</div>
</div>
</div>
</section>

接着按行做 softmax，让每行权重加起来为 1。再乘刚才那份值的激活，把结果投回模型原来的维度。注意这里和底下的形状又一样了。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 黑三角右边出现一张权重表"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：Row-wise softmax。黑三角右边出现一张权重表" /></figure>
<span lang="en">Row-wise softmax</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">21:44</time></div></header>
<div>
<h4 id="p39-title">黑三角右边出现一张权重表</h4>
<p>只在每个查询能看的列之间分配质量。第一行只有一个合法键，权重必为 1；最后一行可以比较四个键。能看到某个位置，不等于一定会把显著的权重给它。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 决定看谁之后，才真正读取"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Weighted values · AV。决定看谁之后，才真正读取" /></figure>
<span lang="en">Weighted values · AV</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">21:54</time></div></header>
<div>
<h4 id="p40-title">决定看谁之后，才真正读取</h4>
<p>橙色的 4 × 4 权重矩阵 A 乘蓝色的 4 × 3 值矩阵 V，得到右侧褐色的 4 × 3。第 i 行等于所有可见值向量乘对应权重再求和，每行仍对应原来的查询位置。</p>
</div>
</div>
</div>
</section>

$$
\begin{aligned}
R &= \frac{QK^\top}{\sqrt{d_k}}+M,\\
A &= \operatorname{softmax}_{\mathrm{row}}(R),\\
H &= AV.
\end{aligned}
$$

第一行的 $R$ 是缩放并遮罩后的分数，第二行按行归一化得到权重，第三行用权重读取值。遮罩 $M$ 在可见处为 0，在未来位置为 $-\infty$。课件先画遮罩后标缩放，合法分数相同，被遮住的仍为负无穷。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 把一头的宽度映回主干"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：Output projection。把一头的宽度映回主干" /></figure>
<span lang="en">Output projection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">22:02</time></div></header>
<div>
<h4 id="p41-title">把一头的宽度映回主干</h4>
<p>右上粉色权重 W<sub>O</sub> 把 3 维读取结果投到 d 维，四个位置保留。图中的点阵现在和入口 X 一样宽，才有条件做逐项加法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 绕过注意力的长弧线带回了什么？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：Residual Connection。绕过注意力的长弧线带回了什么？" /></figure>
<span lang="en">Residual Connection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">22:13</time></div></header>
<div>
<h4 id="p42-title">绕过注意力的长弧线带回了什么？</h4>
<p>左侧弧线把原输入送到上方的加号，得到 X + HW<sub>O</sub>（略去偏置）。提供了一条不经过这整组投影的路径，方便信息和梯度传递。没有把序列再拼长一倍。</p>
</div>
</div>
</div>
</section>

**Ryan：** 残差连接有利于训练稳定，让梯度更顺畅地流过网络。这一大张就是注意力层。要是第一次见，可能挺吓人的。有什么问题吗？

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 要复制的是哪一部分？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：Attention Layer → Multi-Head Attention Layer。要复制的是哪一部分？" /></figure>
<span lang="en">Attention Layer → Multi-Head Attention Layer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">22:19</time></div></header>
<div>
<h4 id="p43-title">要复制的是哪一部分？</h4>
<p>22:19 左边换成指向多头的箭头，右边仍只有一套计算。先留意这一头产出的四行，等问题答完再把几头的结果并到一起。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-position" tabindex="-1"><time class="recording">22:29</time>–26:33　既然遮罩有方向，为什么还要位置？</h3>

> **画面 · 22:21 已回翻**　箭头只出现约两秒，就退回[残差图](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p42)。讲师随后一直用这张图接问题，23:02 附近还切回全屏。

**同学：** 图里那些只有三个小点的向量呢？

**Ryan：** 是偏置。形状配好以后，对每行都加上它。我画出来是为了完整，理解主干时不妨先放一边。

**同学 · 22:50（前半不清）：** 查询矩阵从哪儿来？

**Ryan：** 权重先随机初始化，头一次跑几乎只会得到胡言乱语。后面会讲训练。是的，做这次计算时用的是同一组固定的数。

**编者辨析：** 23:14 那句追问只辨得“这些是固定的？”固定、共享的是投影参数；换了输入，算出的查询通常也会变。不要把“共享”听成“不训练”。

**同学 · 23:30：** 能再解释一下为什么要加那个遮罩吗？

**Ryan：** 训练时整段 `The class was about` 都在。若是双向任务可以让它们相互看，但我想让 `The` 预测 `class`，怎么能在计算预测时就把 `class` 交给它？屏蔽掉以后，训练和真正生成才面对相同的信息条件。

**同学 · 24:18：** 可这个遮罩不就依赖各个向量在矩阵里的排列顺序吗？那为什么另外还要位置嵌入？

**Ryan：** 问得好。等到解码，确实会一行行地往下加。可做乘法时，即使总能找到某两个词之间的联系，也不等于能直接分辨 `was`、`class` 谁先谁后。不给位置，顺序很容易混掉。这里值得再深挖。

**现场补充 · 25:23–26:18（开头和末句不全）：** 指出遮罩带来顺序信息是对的，但那点信息并不容易利用。想想模型若要自己数数：第一个只能看一个，第二个得从前一个推断自己是第二个，第三个再接着归纳。凭什么指望它自发学会这套过程？如果直接告诉它位置，就不用这么绕。

**Ryan：** 谢谢。这位比我更常做架构，能听到这种补充很好。还有非问不可的吗？后面的片子还多，我得往下走了。

**编者补充 · 指定阅读 §3.1、§3.5：** 右移决定哪一项是目标，遮罩决定哪些连接合法，位置表示让相对或绝对位置更容易利用。三者不是一回事。论文对正弦编码长度外推说的是一种可能性，并没有保证任意长都有效。

<h3 id="multihead" tabindex="-1"><time class="recording">26:33</time>–28:37　多头拼好以后，怎么拿到最后一个词的预测？</h3>

> **画面 · 26:34**　回到[单头到多头的箭头](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p43)。这次要动右上角了。

**Ryan：** 多头是一个很自然的扩展。刚才只演示一头，真正用时要让同一段话有多种表示。把好几套权重叠起来，那一套计算就可以做许多次。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 先撤掉最后的投影"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：Multiple Weight Matrices。先撤掉最后的投影" /></figure>
<span lang="en">Multiple Weight Matrices</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">26:39</time></div></header>
<div>
<h4 id="p44-title">先撤掉最后的投影</h4>
<p>图上保留一头算到 AV 为止的路径。先不加回输入，等各头交出读取结果后，再共同映回原宽度。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 同一份输入，三套不同的投影"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Multi-Head Attention · parallel heads。同一份输入，三套不同的投影" /></figure>
<span lang="en">Multi-Head Attention · parallel heads</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">26:42</time></div></header>
<div>
<h4 id="p45-title">同一份输入，三套不同的投影</h4>
<p>黄色、红色、蓝色权重后面各多出几层。这里画三头，每头仍看四个位置；不同的参数允许它们学到不同的匹配方式，并不保证它们一定分工。</p>
</div>
</div>
</div>
</section>

接下来把叠在一起的三份结果并排摊开。投影矩阵得变大，投完我仍要原先那个尺寸。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 拼的是列，不是词序"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：Concatenate Attention Outputs。拼的是列，不是词序" /></figure>
<span lang="en">Concatenate Attention Outputs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">26:47</time></div></header>
<div>
<h4 id="p46-title">拼的是列，不是词序</h4>
<p>每头交出 4 × 3，把同一位置的三段特征接起来，得到 4 × 9。若误拼成 12 × 3，就等于把头编号当作新位置了。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 九列怎样回到 d 列？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：Bigger Projection Matrix。九列怎样回到 d 列？" /></figure>
<span lang="en">Bigger Projection Matrix</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">26:54</time></div></header>
<div>
<h4 id="p47-title">九列怎样回到 d 列？</h4>
<p>宽粉块对应 9 × d 的输出投影，乘完恢复 4 × d。长弧线仍可以把进入子层之前的表示加回来。三个 3 维头只是图示尺寸，不是原论文的头数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 撤下注释，把整个子图当作一个部件"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：Multi-Head Attention Layer。撤下注释，把整个子图当作一个部件" /></figure>
<span lang="en">Multi-Head Attention Layer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">27:14</time></div></header>
<div>
<h4 id="p48-title">撤下注释，把整个子图当作一个部件</h4>
<p>比较两端，位置数和主干宽度都没变。多套 Q、K、V、各头的因果读取、拼接和输出投影都在内部完成。</p>
</div>
</div>
</div>
</section>

**Ryan：** 把刚才做过的这些统称作多头因果自注意力。现在不用每次重画那些乘法了。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 粉色幕布盖住的是计算细节"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：Decoder-only Transformer · collapsing attention。粉色幕布盖住的是计算细节" /></figure>
<span lang="en">Decoder-only Transformer · collapsing attention</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">27:16</time></div></header>
<div>
<h4 id="p49-title">粉色幕布盖住的是计算细节</h4>
<p>课件保留了转场中间帧，连部分标题也被遮住。下方的输入和归一化仍在；大色块并不是一个形状这么大的新参数矩阵。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 大色块收成一个小模块"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：Multi-head, Causal Self-Attention Layer。大色块收成一个小模块" /></figure>
<span lang="en">Multi-head, Causal Self-Attention Layer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">27:18</time></div></header>
<div>
<h4 id="p50-title">大色块收成一个小模块</h4>
<p>“多头”说有几套投影，“因果”说只能读当前及以前，“自”说查询和键值都来自这条序列。上方仍有对应四个位置的输出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 再归一化一次"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：Layer Norm · second sublayer。再归一化一次" /></figure>
<span lang="en">Layer Norm · second sublayer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">27:23</time></div></header>
<div>
<h4 id="p51-title">再归一化一次</h4>
<p>粉色输出旁多出另一处 Layer Norm，给下一子层准备输入。图在分步搭建，前一处残差加法紧接着才画回来。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 第一条旁路接回来了"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：First residual path。第一条旁路接回来了" /></figure>
<span lang="en">First residual path</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">27:25</time></div></header>
<div>
<h4 id="p52-title">第一条旁路接回来了</h4>
<p>左边绕开注意力的线带回原表示。令这一结果为 Y；第二个子层读的是经过归一化的 Y，旁路则保留 Y 本身。</p>
</div>
</div>
</div>
</section>

再接一个传统前馈网络，主要是矩阵乘法。它也有一条残差。两部分装到一起，就是一个 Transformer 块。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 蓝色子层只在每行内部加工"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：Feed Forward。蓝色子层只在每行内部加工" /></figure>
<span lang="en">Feed Forward</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">27:27</time></div></header>
<div>
<h4 id="p53-title">蓝色子层只在每行内部加工</h4>
<p>注意力收集其他位置的信息，前馈层则对各位置分别用同一组参数加工特征。老师简说成矩阵乘法；原作 §3.3 是两次线性变换，中间有 ReLU，并非只乘一次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 为什么还要从右侧绕一次？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Second residual path。为什么还要从右侧绕一次？" /></figure>
<span lang="en">Second residual path</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">27:34</time></div></header>
<div>
<h4 id="p54-title">为什么还要从右侧绕一次？</h4>
<p>第二条旁路把 Y 加到前馈输出上。按这组先归一化的图，结果是 Y + FFN(LN(Y))。第一条旁路跨注意力，第二条跨前馈，并没有从头跳到模型输出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 红色遮住两个子层"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Decoder-only Transformer · collapsing the block。红色遮住两个子层" /></figure>
<span lang="en">Decoder-only Transformer · collapsing the block</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">27:35</time></div></header>
<div>
<h4 id="p55-title">红色遮住两个子层</h4>
<p>与刚才的粉色覆盖不同，这次把注意力、前馈及其旁路一起收起来。底部的词与位置仍在块外，不能把查词表算作每层都重做的步骤。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 沿深度堆叠，位置数不变"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Transformer Block × N。沿深度堆叠，位置数不变" /></figure>
<span lang="en">Transformer Block × N</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">27:37</time></div></header>
<div>
<h4 id="p56-title">沿深度堆叠，位置数不变</h4>
<p>红块标出的 N 是块的层数，不是输入长度。每层仍传递四行向量，上一层输出是下一层输入；层间仍有先后依赖。</p>
</div>
</div>
</div>
</section>

**Ryan：** 要成为深层网络，就叠很多这样的块。最后加一个语言模型头，把隐藏维度映回词表大小。之前为了方便才把四项叠成矩阵，现在再摊开来看。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 最后才需要让列数等于词表大小"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Layer Norm · LM Head。最后才需要让列数等于词表大小" /></figure>
<span lang="en">Layer Norm · LM Head</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">27:45</time></div></header>
<div>
<h4 id="p57-title">最后才需要让列数等于词表大小</h4>
<p>经过末次归一化，用语言模型头把每行 d 维表示变成各候选的分数。这个“头”是输出层，不是前面几个注意力头中的一个。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 顶部红点现在代表候选分数"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：LM Head · logits。顶部红点现在代表候选分数" /></figure>
<span lang="en">LM Head · logits</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">27:56</time></div></header>
<div>
<h4 id="p58-title">顶部红点现在代表候选分数</h4>
<p>设词表含 V 项，输出为 4 × V。第 4 行给的是 about 后面各候选的分数，并不是对 about 本身作分类。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 这一次是在哪条轴上归一化？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：Softmax。这一次是在哪条轴上归一化？" /></figure>
<span lang="en">Softmax</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">27:57</time></div></header>
<div>
<h4 id="p59-title">这一次是在哪条轴上归一化？</h4>
<p>对每行的 V 个词表分数做 softmax。前面注意力归一化的对象是可见的历史位置，那张表只有四列，不能混用这两张概率表。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 把四行摊开，取最右一份"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：Next-token distributions。把四行摊开，取最右一份" /></figure>
<span lang="en">Next-token distributions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">28:00</time></div></header>
<div>
<h4 id="p60-title">把四行摊开，取最右一份</h4>
<p>前面三行分别能给 class、was、about 计分，最后一行才是还没写出来的那个位置。图把每行再单独画出 softmax，是拆开看同一操作，不要把概率又做一次 softmax。</p>
</div>
</div>
</div>
</section>

**Ryan：** 就在这儿，最后一个预测。还记得开头那张表吗？这就说明我们怎样得到下一项的预测。

> **录像中的衔接动画 · 28:08–28:21**　讲师先指投影上方，四个词框重新排开；左边只留下 `about`，右边留下末行输出。十个分支和概率从左侧展开，红条依次伸长。这是[前面候选表](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p17)和这页的合成演示，右边仍留着向量，没有重新选择 `to`。

<h3 id="cost" tabindex="-1"><time class="recording">28:37</time>–30:12　为什么又说常数，又说平方？</h3>

刚才有点钻到细节里了。现在看原论文的表，我们为什么能把整段四个位置一次交给 GPU？若是循环模型，前一个位置得先给出隐藏状态，才能轮到后一个；刚才四行是一起处理的。对已知语料做一次前向传播，这件事太重要了。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 框起来的是工作量与顺序依赖两列"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：Attention vs Recurrence。框起来的是工作量与顺序依赖两列" /></figure>
<span lang="en">Attention vs Recurrence</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">28:22</time></div></header>
<div>
<h4 id="p61-title">框起来的是工作量与顺序依赖两列</h4>
<p>n 是序列长，d 是宽度。自注意力每层交互 O(n²d)，沿序列最少串行步数和最长路径均为 O(1)；循环层是 O(nd²)、O(n)、O(n)。一次并行前向并不表示一个时钟周期，更不表示能一步写完未知回答。</p>
</div>
</div>
<p>表的另两行是卷积（核宽 k），O(knd²)、O(1)、O(log<sub>k</sub> n)；邻域大小为 r 的局部注意力，O(rnd)、O(1)、O(n/r)。缩窗省工作，远处的消息却可能要绕更多层。原作 §4 还指出，翻译任务中 n 小于 d 时两种工作量的比较尤其有利于注意力。</p>
</div>
</section>

<details><summary>指定阅读推演：已知的 200 个位置与待生成的 200 个位置</summary>

已知输入可以在层内铺成多行。只数因果遮罩允许的格子，100 行有 $100\times101/2=5{,}050$ 格；200 行有 20,100 格，接近四倍。若这 200 个位置是需要现写的回答，第二行以哪个 token 为输入还没决定，掩码造不出它来。这里算的是合法位置对，不是延迟；实际还要算投影、前馈和数据搬运。

</details>

**Ryan：** 另一面就是上下文一长，平方项太贵了。可回到论文发表那一年，Transformer 做得更好，成本还低。表里还有个今天看起来很可爱的词：big。当时的“大号”约两亿参数；现在有的模型按万亿算，它得叫特别特别小号。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 把方向、指标和代价放在同一行看"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：Transformers were better and cheaper。把方向、指标和代价放在同一行看" /></figure>
<span lang="en">Transformers were better and cheaper</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">29:46</time></div></header>
<div>
<h4 id="p62-title">把方向、指标和代价放在同一行看</h4>
<p>横向先读英德、英法翻译的 BLEU（越高越好），再看估计训练 FLOPs。课件底部 base 为 27.3、38.1，成本 3.3 × 10¹⁸；big 为 28.4、41.8，成本 2.3 × 10¹⁹。原论文表 3 的 big 是 213M 参数。</p>
</div>
</div>
<p>比较上一行 ConvS2S 集成：26.36、41.29，两个方向成本分别为 7.7 × 10¹⁹ 和 1.2 × 10²¹。big 对这个对照两项都更高，不代表 base 在每列都压过所有模型，训练计算量也不是今日 API 价格。</p>
</div>
</section>

## 把四乘四变成三乘三，省下的是什么？

<h3 id="linear" tabindex="-1"><time class="recording">30:12</time>–31:58　每来一个词，只留一张状态表行不行？</h3>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 换掉刚才最贵的那一步"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：Linear Attention。换掉刚才最贵的那一步" /></figure>
<span lang="en">Linear Attention</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">30:12</time></div></header>
<div>
<h4 id="p63-title">换掉刚才最贵的那一步</h4>
<p>这是从全注意力转向递推方法的短标题。接下来只改注意力部分；词嵌入、投影和把输出交给后续层的任务都还在。</p>
</div>
</div>
</div>
</section>

**Ryan：** 我们来动一动刚画好的图，看看能不能缓解跟上下文长度平方增长的问题。先拿走 softmax。这样一来，连续的矩阵乘法可以换个结合次序。原来是查询先和键相乘，这回让键和值先相乘。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 让序列先只进来一个 The"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：Attention Layer → Linear Attention。让序列先只进来一个 The" /></figure>
<span lang="en">Attention Layer → Linear Attention</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">30:15</time></div></header>
<div>
<h4 id="p64-title">让序列先只进来一个 The</h4>
<p>注意力图只填第一行。黄色查询、转置后的红色键、蓝色值都还保留；黑色未来区域提醒我们，哪怕更改算法，也不能使用尚未到来的词。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 换标题，还没换运算"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Linear Attention · starting point。换标题，还没换运算" /></figure>
<span lang="en">Linear Attention · starting point</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">30:28</time></div></header>
<div>
<h4 id="p65-title">换标题，还没换运算</h4>
<p>左侧箭头消失，右边依然能找到 softmax、缩放、对值求和与粉色输出投影。这是接下来要动手改的基线，不能因为标题已换就当它是最终公式。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 先说明这一步改变了模型"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：Drop Softmax。先说明这一步改变了模型" /></figure>
<span lang="en">Drop Softmax</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">30:29</time></div></header>
<div>
<h4 id="p66-title">先说明这一步改变了模型</h4>
<p>归一化的位置换成了直箭头。去掉逐行 softmax，才有机会重新给矩阵连乘加括号；softmax(QKᵀ)V 本身不能直接改写成 Q(KᵀV)。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 红框里哪两种乘法才可以互换？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：Change the associativity。红框里哪两种乘法才可以互换？" /></figure>
<span lang="en">Change the associativity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">30:33</time></div></header>
<div>
<h4 id="p67-title">红框里哪两种乘法才可以互换？</h4>
<p>固定输入，(QKᵀ)V 与 Q(KᵀV) 可以换括号，不能任意换矩阵顺序。课堂为看清结构略去缩放、特征映射和归一化；说“线性”不是说三个输入同时变化时整个网络是线性函数。</p>
</div>
</div>
<p>全序列若只算一次 KᵀV，早期位置也会见到后文。因此接下来用的是<strong>逐前缀</strong>的积与和，不是提前把整段折进一个矩阵再让所有词共用。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 暂时拿开上半张图"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：Kᵀ and V first。暂时拿开上半张图" /></figure>
<span lang="en">Kᵀ and V first</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">30:50</time></div></header>
<div>
<h4 id="p68-title">暂时拿开上半张图</h4>
<p>只留下第一项生成的三份向量。把 k 和 v 都记作宽度为 3 的行向量，kᵀ 是 3 × 1，v 是 1 × 3；先相乘得到外积，不是一个标量。</p>
</div>
</div>
</div>
</section>

**Ryan：** 看，现在中间要存的是三乘三，3 是头里的维度，不是词的个数。原来四个位置两两打分，画出来是四乘四。这里只有一个词，暂时就把这张表叫 $S_1$。

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 第一项写入九个格子"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：State S₁。第一项写入九个格子" /></figure>
<span lang="en">State S₁</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">30:52</time></div></header>
<div>
<h4 id="p69-title">第一项写入九个格子</h4>
<p>粉色点阵是 S₁ = k₁ᵀv₁。红框最后圈出底下唯一的输入 The，强调下标 1 是当前读到的位置；若换成一千个词，状态仍按头的维度安排。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 查询现在才登场"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：Query × state。查询现在才登场" /></figure>
<span lang="en">Query × state</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">31:11</time></div></header>
<div>
<h4 id="p70-title">查询现在才登场</h4>
<p>黄色的 q₁ 是 1 × 3，乘刚存好的 3 × 3 得到 1 × 3。比较过去先算 q₁k₁ᵀ 的那条路，这里根本不需要一整行历史分数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 读出来还要交还主干"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：Output projection and residual。读出来还要交还主干" /></figure>
<span lang="en">Output projection and residual</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">31:14</time></div></header>
<div>
<h4 id="p71-title">读出来还要交还主干</h4>
<p>上方重新接上粉色输出投影和黑色残差线。递推状态负责把历史送往下一位置；投影过的读出才是交往下一层的特征，两者用途不同。</p>
</div>
</div>
</div>
</section>

那下一个词来了怎么办？能丢的先清掉，把状态移到边上去，留好。再让下一项沿着同样的路线进来。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 先分清当前输出和跨步状态"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：Linear Attention Update Rule。先分清当前输出和跨步状态" /></figure>
<span lang="en">Linear Attention Update Rule</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">31:19</time></div></header>
<div>
<h4 id="p72-title">先分清当前输出和跨步状态</h4>
<p>标题改为更新规则，第一项的投影、查询键值以及 S₁ 此刻都在。设想现在停机，恢复第二步真正要从第一步带过去的，是哪一块？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 擦掉临时量，不是抹掉已学权重"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：Clear Unimportant Memory。擦掉临时量，不是抹掉已学权重" /></figure>
<span lang="en">Clear Unimportant Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">31:22</time></div></header>
<div>
<h4 id="p73-title">擦掉临时量，不是抹掉已学权重</h4>
<p>右侧出现清理指示，输入激活、Q/K/V 的本步点列和读出淡出，三块权重与 S₁ 留下。这里讨论单步推理，不是说反向传播时也不需要任何中间量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 把 S₁ 移到一旁"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：Save the state。把 S₁ 移到一旁" /></figure>
<span lang="en">Save the state</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">31:25</time></div></header>
<div>
<h4 id="p74-title">把 S₁ 移到一旁</h4>
<p>九个点没有增加。移到右侧是给新外积留出画图的位置，把上一时刻的信息保留下来，不是把状态写成一串新的提示词。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 第二项进来，旧状态等在右边"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：The → class。第二项进来，旧状态等在右边" /></figure>
<span lang="en">The → class</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">31:29</time></div></header>
<div>
<h4 id="p75-title">第二项进来，旧状态等在右边</h4>
<p>底下出现 class 与它自己的位置表示。这时要算的是第二行，不必把 The 当作一整行输入重新跑一遍。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 同一套参数读出新的一组向量"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：Second query, key and value。同一套参数读出新的一组向量" /></figure>
<span lang="en">Second query, key and value</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">31:32</time></div></header>
<div>
<h4 id="p76-title">同一套参数读出新的一组向量</h4>
<p>三种颜色的点重新填上，这次它们属于 class。右侧 S₁ 仍在，新来的 k₂、v₂ 还没有被并入。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 新来的九格先单独放"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：New outer product。新来的九格先单独放" /></figure>
<span lang="en">New outer product</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">31:33</time></div></header>
<div>
<h4 id="p77-title">新来的九格先单独放</h4>
<p>中间得到 k₂ᵀv₂，与右边 S₁ 尺寸一致。这个新块只描述第二项，不是前两个词合起来的新状态。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 逐格相加，历史就进来了"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：S₂ = S₁ + K₂ᵀV₂。逐格相加，历史就进来了" /></figure>
<span lang="en">S₂ = S₁ + K₂ᵀV₂</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">31:38</time></div></header>
<div>
<h4 id="p78-title">逐格相加，历史就进来了</h4>
<p>沿着加号向左读，得到 S₂。它包含两项外积之和，和第一步一样大。若只用中间那张新表，The 的贡献就会消失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 别把“写”和“读”说反"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：Read S₂ with Q₂。别把“写”和“读”说反" /></figure>
<span lang="en">Read S₂ with Q₂</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">31:42</time></div></header>
<div>
<h4 id="p79-title">别把“写”和“读”说反</h4>
<p>上方的点列短暂亮起：拿 q₂ 乘 S₂，再投影、加残差。录像里这个状态在 31:42 左右很短，紧接着就清掉了临时量。</p>
</div>
</div>
<p><strong>校读：</strong>31:33–31:41 讲第二项时，口述把参与外积和读出的 Q、K 对调了。这里按图中的红色 Kᵀ、蓝色 V 与黄色 Q，以及前一次演示来读。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 清理之后只传递更新过的状态"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：Clear Unimportant Memory · S₂。清理之后只传递更新过的状态" /></figure>
<span lang="en">Clear Unimportant Memory · S₂</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">31:43</time></div></header>
<div>
<h4 id="p80-title">清理之后只传递更新过的状态</h4>
<p>这次清完留下的是 S₂ 而不是 S₁。右移状态之后，不需要另存第一、第二项的两份独立历史，下一项只会看到它们合起来的结果。</p>
</div>
</div>
</div>
</section>

**Ryan：** 我们可以重复做：更新、读出、清空、滑过去。每来一个 token 都这样。好处就在这儿，始终只需要保留一张固定大小的表。

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 第三项沿用同一条递推"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：State S₃ · was。第三项沿用同一条递推" /></figure>
<span lang="en">State S₃ · was</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">31:48</time></div></header>
<div>
<h4 id="p81-title">第三项沿用同一条递推</h4>
<p>绿色 was 进入，S₃ = S₂ + k₃ᵀv₃。并排的几个小方块是在解释一次更新的操作数和结果，不是给每个词永久多分配一块状态。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 四个词以后仍然只有九格"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：State S₄ · about。四个词以后仍然只有九格" /></figure>
<span lang="en">State S₄ · about</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">31:51</time></div></header>
<div>
<h4 id="p82-title">四个词以后仍然只有九格</h4>
<p>底部添上 about，右边旧状态为 S₃，更新后左边是 S₄。图里有些点沿用了上一帧颜色，按状态下标和最右端输入看进度。压缩节省了存储，却也取消了直接寻址某一条旧记录的通道。</p>
</div>
</div>
</div>
</section>

<details><summary>指定阅读：为什么论文还要多存一条向量？</summary>

课堂只画分子的骨架。Katharopoulos 等 §3.2–3.3 用特征映射 $\phi$，实验选 $\operatorname{elu}(x)+1$。改用列向量，令 $S_0=0,z_0=0$，式 (9)–(12) 可写成：

$$
\begin{aligned}
S_i &= S_{i-1}+\phi(k_i)v_i^\top,\\
z_i &= z_{i-1}+\phi(k_i),\\
o_i &= \frac{\phi(q_i)^\top S_i}{\phi(q_i)^\top z_i}.
\end{aligned}
$$

多存的 $z_i$ 给出归一化分母。头宽固定时，跨位置携带的矩阵与向量都不随历史条数增长。这是换了相似度函数的模型，不是对原始 softmax 做等价提速。特征维 C、值宽 M 时，核心工作量是 $O(nCM)$；课堂说的平方是状态宽度的平方，不是整篇文本只计算一次。

</details>

<h3 id="hybrid" tabindex="-1"><time class="recording">31:58</time>–36:05　状态不长大，为什么反而容易忘？</h3>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 两幅双对数图各在量什么？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：Linear Attention · time and memory。两幅双对数图各在量什么？" /></figure>
<span lang="en">Linear Attention · time and memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">32:08</time></div></header>
<div>
<h4 id="p83-title">两幅双对数图各在量什么？</h4>
<p>横轴都是序列长，标到 2¹⁶。左纵轴为一次前向与反向耗时（毫秒），右纵轴为 GPU 显存（MB）。黑叉是线性方法，红三角为 softmax，蓝线是 1、4、8 轮哈希的 Reformer。黑线在这组实验中低、红线较陡且提早结束。</p>
</div>
</div>
<p>这是论文图 1 的算子实验，不是智能体端到端耗时。图里训练显存仍随长度上升；“常数”专指上几页递推推理时从一步传到下一步的状态。</p>
</div>
</section>

**Ryan：** 看另一个方向。给一篇文章，中间塞一句“有个特别的神奇数字是……”，再跟很多段别的内容。现在问：数字是什么？标准注意力可以带着问题回头找。递推模型却得在不知道最后会问什么的时候，就把这个数字一路带在那个小矩阵里。

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 找单个数字，还是找全所有数字？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：RULER · Needle in a Haystack。找单个数字，还是找全所有数字？" /></figure>
<span lang="en">RULER · Needle in a Haystack</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">32:27</time></div></header>
<div>
<h4 id="p84-title">找单个数字，还是找全所有数字？</h4>
<p>左侧先让一个键对应一个数 12345，再加入干扰键，最后让同一个键对应 12345、54321 两个值。右图横轴 1K、2K、4K、8K，纵轴准确率。约在 4K，紫色 Llama2-7b 仍约 85%，蓝色 RWKV-v5-7b 约 50%，绿色 Mamba-2.8b-slimpj 只约十几；8K 端三者都很低。</p>
</div>
</div>
<p>老师用后两种模型说明压缩历史的代价。它们是不同的递推架构，不等于二者都实现了上一页的简化公式；模型规模和训练条件也不同，这不是只改注意力形式的对照实验。</p>
</div>
</section>

**Ryan：** 除了位置表示怎样处理，单看这些运算，没有哪一步规定上下文必须在某个整数停下。但模型得学会怎么用这些位置。训练时接触过多长的上下文，会影响你真正能用到多长。

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 能算、见过、用得好是不同的界限"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：A Note about Context Length。能算、见过、用得好是不同的界限" /></figure>
<span lang="en">A Note about Context Length</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">33:12</time></div></header>
<div>
<h4 id="p85-title">能算、见过、用得好是不同的界限</h4>
<p>第一段谈架构，第二段才谈训练。课件强调训练长度的约束，不是在给一个所有模型通用的硬上限。位置编码办法、实现所允许的窗口和任务上的有效长度，都应分别确认。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 把读历史的能力和成本摆在一起"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：Bringing it together。把读历史的能力和成本摆在一起" /></figure>
<span lang="en">Bringing it together</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">33:35</time></div></header>
<div>
<h4 id="p86-title">把读历史的能力和成本摆在一起</h4>
<p>这一页把两段推导接上。先固定头宽，再分别问：处理完整序列要多少工作？生成过程中要跨步保存多少？最后才问能否读回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 线性时间与常数状态并不矛盾"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 87：Full Softmax Attention vs Linear Attention。线性时间与常数状态并不矛盾" /></figure>
<span lang="en">Full Softmax Attention vs Linear Attention</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">33:42</time></div></header>
<div>
<h4 id="p87-title">线性时间与常数状态并不矛盾</h4>
<p>全注意力处理 n 个位置，交互随 n² 增长；新位置能直接比较旧键，KV 历史随 n 增长。递推式每项更新固定状态，合计随 n 增长；新位置只能读汇总结果。这里的全注意力平方指整段交互，不是有缓存后每个新词还要重做整张表。</p>
</div>
</div>
</div>
</section>

**Ryan：** 实际可以把两种混起来。大部分层便宜地做线性更新，隔一段才给一次全局交互。看看这样做对从上下文里捞信息的任务有没有帮助。

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 同样以 DeltaNet 为底，有两种插层法"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 88：Mix global and linear attention。同样以 DeltaNet 为底，有两种插层法" /></figure>
<span lang="en">Mix global and linear attention</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">34:14</time></div></header>
<div>
<h4 id="p88-title">同样以 DeltaNet 为底，有两种插层法</h4>
<p>左边青色滑窗层与 DeltaNet 交替，小方格只画出对角附近的带状区域。右边在多层 DeltaNet 之间间隔插入红色全局层，小方格变成完整的下三角。后者可越过窗口直接读早期位置，但这些层仍付全局交互和缓存成本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p89" aria-labelledby="p89-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p89-original" title="英文课件第 89 页 · 哪一列真的变好了？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p89.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 89：DeltaNet · + Sliding Attn · + Global Attn。哪一列真的变好了？" /></figure>
<span lang="en">DeltaNet · + Sliding Attn · + Global Attn</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=89" title="查看英文课件第 89 页（PDF，新标签页）">PPT 89</a><time class="recording">34:28</time></div></header>
<div>
<h4 id="p89-title">哪一列真的变好了？</h4>
<p>从上到下为纯 DeltaNet、加滑窗、加全局层。Wiki 困惑度越低越好，依次 28.24、27.06、27.51；常识均分越高越好，三行都是 42.1；检索均分为 22.7、30.2、32.7。</p>
</div>
</div>
<p>以基线为起点，检索分别增加 7.5、10.0 分。滑窗的困惑度更低，全局层检索更强。只看常识一列根本选不出来，也不能把“加全局”概括成每项最优。</p>
</div>
</section>

**Ryan：** 简单常识问题未必要求回头看整段，表现没怎么变。现在再去看当时很受关注的开放模型，比如 Kimi K3，至少能读懂它的大致构造了。具体实现有门控、潜在表示之类的变化。

<section class="lecture-slide rag-ppt" id="p90" aria-labelledby="p90-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p90-original" title="英文课件第 90 页 · 从下向上认出两种注意力"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p90.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 90：Kimi K3。从下向上认出两种注意力" /></figure>
<span lang="en">Kimi K3</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=90" title="查看英文课件第 90 页（PDF，新标签页）">PPT 90</a><time class="recording">34:54</time></div></header>
<div>
<h4 id="p90-title">从下向上认出两种注意力</h4>
<p>先出现整张架构图，再加彩框。绿色 KDA 是带门控的线性注意力，红色 Stable LatentMoE 是前馈部分，蓝色 Gated MLA 是多头潜在注意力，再往上还有一层红色前馈。左上拆专家与路由，左下拆 Kimi Delta Attention 的投影和门控，右边细线是跨层通路。</p>
</div>
</div>
<p>老师要大家认出组件，并非把上一页 DeltaNet 的三行得分移植给 Kimi。图中 KDA、MLA 的实现也不能用课堂的九格玩具状态直接估显存。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p91" aria-labelledby="p91-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p91-original" title="英文课件第 91 页 · 模型选型会改变外围程序"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p91.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 91：Why does all of this matter for agents?。模型选型会改变外围程序" /></figure>
<span lang="en">Why does all of this matter for agents?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=91" title="查看英文课件第 91 页（PDF，新标签页）">PPT 91</a><time class="recording">35:26</time></div></header>
<div>
<h4 id="p91-title">模型选型会改变外围程序</h4>
<p>要把历史带很久，又希望每一步都够快，两种目标常有拉扯。应拿任务实测能不能找回关键条件和推理成本，决定更偏全局还是压缩，以及程序是否要替模型管理信息。</p>
</div>
</div>
</div>
</section>

**Ryan：** 智能体可能面对极长的上下文。现在你有一套词汇可以问：这个任务要回查旧记录，我是不是得换保有全局注意力的模型？我在外面写运行框架时，哪些局限要自己照顾？知道底下怎样运行，就知道可以试哪些选择。

## 模型怎样把训练数据变成习惯？

<h3 id="loss" tabindex="-1"><time class="recording">36:05</time>–38:06　明明第一名是 to，为什么只罚 how？</h3>

<section class="lecture-slide rag-ppt" id="p92" aria-labelledby="p92-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p92-original" title="英文课件第 92 页 · 第三段：让模型给真实后继更高概率"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p92.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 92：LLM Training。第三段：让模型给真实后继更高概率" /></figure>
<span lang="en">LLM Training</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=92" title="查看英文课件第 92 页（PDF，新标签页）">PPT 92</a><time class="recording">36:03</time></div></header>
<div>
<h4 id="p92-title">第三段：让模型给真实后继更高概率</h4>
<p>架构规定怎样算，训练还得规定怎样算错。下面回到开头同一条前缀，换一个问题：如果已经知道原文，如何把差距传给参数？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p93" aria-labelledby="p93-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p93-original" title="英文课件第 93 页 · 先定义损失，再谈更新"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p93.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 93：Defining the Loss。先定义损失，再谈更新" /></figure>
<span lang="en">Defining the Loss</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=93" title="查看英文课件第 93 页（PDF，新标签页）">PPT 93</a><time class="recording">36:11</time></div></header>
<div>
<h4 id="p93-title">先定义损失，再谈更新</h4>
<p>这里求的是一个便于优化的数，描述模型在给定训练样本上的偏差。损失越低越好，不是分数越大越优秀的比赛奖励。</p>
</div>
</div>
</div>
</section>

**Ryan：** 设想一小段训练数据，意思是“这门课讲智能体怎么工作、怎样搭 AI 系统”。我之前一直拿 `The class was about` 做例子，就是为这一刻准备的。

<section class="lecture-slide rag-ppt" id="p94" aria-labelledby="p94-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p94-original" title="英文课件第 94 页 · 把训练句子从 about 后切开"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p94.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 94：Training Data (Example)。把训练句子从 about 后切开" /></figure>
<span lang="en">Training Data (Example)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=94" title="查看英文课件第 94 页（PDF，新标签页）">PPT 94</a><time class="recording">36:25</time></div></header>
<div>
<h4 id="p94-title">把训练句子从 about 后切开</h4>
<p>原文的下一项是 how，后面还讲到工具、信息检索和多步执行。此刻训练的目标不是背整段大意，而是在给定的四个词后提高这个具体 token 的概率。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p95" aria-labelledby="p95-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p95-original" title="英文课件第 95 页 · 同样的十根分支，这次不能随便抽"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p95.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 95：The class was about … · training。同样的十根分支，这次不能随便抽" /></figure>
<span lang="en">The class was about … · training</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=95" title="查看英文课件第 95 页（PDF，新标签页）">PPT 95</a><time class="recording">36:43</time></div></header>
<div>
<h4 id="p95-title">同样的十根分支，这次不能随便抽</h4>
<p>看上去和第 15 页一样。区别不在输入而在监督信号：生成时还没有第五项；训练时要拿数据里的第五项对照。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p96" aria-labelledby="p96-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p96-original" title="英文课件第 96 页 · 右下角为什么要再放一遍原句？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p96.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 96：Predictions and data。右下角为什么要再放一遍原句？" /></figure>
<span lang="en">Predictions and data</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=96" title="查看英文课件第 96 页（PDF，新标签页）">PPT 96</a><time class="recording">36:47</time></div></header>
<div>
<h4 id="p96-title">右下角为什么要再放一遍原句？</h4>
<p>上方橙红条仍以 to 的 0.3171 最长，how 的 0.0124 只排第六。右下方原句独立于模型的选择，不能先让模型选第一再把第一当成标签。</p>
</div>
</div>
</div>
</section>

现在把数据摆回来，真正出现的是 `how`。还好，模型给了它一些概率，它也在列出的靠前候选里。

<section class="lecture-slide rag-ppt" id="p97" aria-labelledby="p97-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p97-original" title="英文课件第 97 页 · 红字和红框指向同一项"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p97.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 97：Ground truth · how。红字和红框指向同一项" /></figure>
<span lang="en">Ground truth · how</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=97" title="查看英文课件第 97 页（PDF，新标签页）">PPT 97</a><time class="recording">36:57</time></div></header>
<div>
<h4 id="p97-title">红字和红框指向同一项</h4>
<p>先在原文中把 how 变红，再沿着它找到词表上的同一行。这里没有对前五名逐一扣分，也没有拿“第六”当损失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p98" aria-labelledby="p98-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p98-original" title="英文课件第 98 页 · 只留下真实词的那一行"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p98.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 98：P(how) = 0.0124。只留下真实词的那一行" /></figure>
<span lang="en">P(how) = 0.0124</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=98" title="查看英文课件第 98 页（PDF，新标签页）">PPT 98</a><time class="recording">37:12</time></div></header>
<div>
<h4 id="p98-title">只留下真实词的那一行</h4>
<p>其他柱子淡出。读到的仍是按完整词表归一化后的 0.0124，不是对仅剩的 how 重新归一化成 1。其他 logits 仍通过原来的分母影响它。</p>
</div>
</div>
</div>
</section>

**Ryan：** 取这个概率的负对数。如果模型给 `how` 的概率更高，损失就更低，这正是我们想要的。

<section class="lecture-slide rag-ppt" id="p99" aria-labelledby="p99-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p99-original" title="英文课件第 99 页 · 自己按计算器，为什么不是 1.907？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p99.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 99：Loss = −log(0.0124)。自己按计算器，为什么不是 1.907？" /></figure>
<span lang="en">Loss = −log(0.0124)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=99" title="查看英文课件第 99 页（PDF，新标签页）">PPT 99</a><time class="recording">37:14</time></div></header>
<div>
<h4 id="p99-title">自己按计算器，为什么不是 1.907？</h4>
<p>课件数值对应以 10 为底：−log₁₀(0.0124) ≈ 1.90658，三位小数为 1.907。若用常见的自然对数，−ln(0.0124) ≈ 4.39006。两者只差正的常数倍；比较不同报告需先统一单位。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p100" aria-labelledby="p100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p100-original" title="英文课件第 100 页 · 为什么对整个词表求和，最后却只剩一项？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p100.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 100：Cross Entropy Loss。为什么对整个词表求和，最后却只剩一项？" /></figure>
<span lang="en">Cross Entropy Loss</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=100" title="查看英文课件第 100 页（PDF，新标签页）">PPT 100</a><time class="recording">37:34</time></div></header>
<div>
<h4 id="p100-title">为什么对整个词表求和，最后却只剩一项？</h4>
<p>红框从 1 加到词表大小 V。蓝框 yᵢ 是独热标签，只有 how 对应的值为 1，其余为 0。绿色 log pᵢ 是该候选的对数概率。最前面的负号把非正的对数变成非负损失。</p>
</div>
</div>
</div>
</section>

$$
L=-\sum_{i=1}^V y_i\log p_i=-\log p_{\text{how}}.
$$

这叫交叉熵。对每个位置都能这样做，再拿去训练模型。到这里有问题吗？好，注意力那部分很密，后面我们站得高一点看，可以喘口气了。

<h3 id="pretrain" tabindex="-1"><time class="recording">38:06</time>–40:10　爬到的网页为什么只留百分之一点四？</h3>

<section class="lecture-slide rag-ppt" id="p101" aria-labelledby="p101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p101-original" title="英文课件第 101 页 · 第一阶段先解决“读什么”"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p101.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 101：Pretraining。第一阶段先解决“读什么”" /></figure>
<span lang="en">Pretraining</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=101" title="查看英文课件第 101 页（PDF，新标签页）">PPT 101</a><time class="recording">37:57</time></div></header>
<div>
<h4 id="p101-title">第一阶段先解决“读什么”</h4>
<p>刚才是一个已知目标词的训练例子，现在问题变成从哪里获得海量这样的前缀和后继。原料首先是文档，不必每条都有人写一对问答。</p>
</div>
</div>
</div>
</section>

**Ryan：** 互联网抓回来的常常是 HTML。得从本来要交给浏览器渲染的东西里取出正文，可以用 Resiliparse、Trafilatura 一类的工具。如果要英文集，还得识别语言。

<section class="lecture-slide rag-ppt" id="p102" aria-labelledby="p102-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p102-original" title="英文课件第 102 页 · 每道过滤关心的问题不同"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p102.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 102：Data · from HTML to training text。每道过滤关心的问题不同" /></figure>
<span lang="en">Data · from HTML to training text</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=102" title="查看英文课件第 102 页（PDF，新标签页）">PPT 102</a><time class="recording">38:08</time></div></header>
<div>
<h4 id="p102-title">每道过滤关心的问题不同</h4>
<p>由左向右：抽取文字、辨认语种；再以规则找符号比例异常、重复过多等情况；模型过滤按学到的质量信号筛选；最后做去重，得到训练数据。语种选择不是质量判断，去重也不能代替质量判断。</p>
</div>
</div>
</div>
</section>

同一串文字重复许多遍，可能是垃圾；网页在不同地方反复出现，又会等于训练时反复过它。通常不想这样，当然也有例外。看看公开做数据竞赛的 DCLM。为了让线上同学也看得见，我改用鼠标指。

<section class="lecture-slide rag-ppt" id="p103" aria-labelledby="p103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p103-original" title="英文课件第 103 页 · 先认清桑基图所有百分比的分母"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p103.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 103：DCLM-Pool → DCLM-Baseline。先认清桑基图所有百分比的分母" /></figure>
<span lang="en">DCLM-Pool → DCLM-Baseline</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=103" title="查看英文课件第 103 页（PDF，新标签页）">PPT 103</a><time class="recording">39:25</time></div></header>
<div>
<h4 id="p103-title">先认清桑基图所有百分比的分母</h4>
<p>从 Common Crawl 抽取出的原始文档池算 100%。左边的英语筛选分走 50.8%，URL 0.8%，另有其他规则 9.0%、页面长度 7.9%、重复 9.6%、删词比例 2.0%；剩下 19.9%。</p>
</div>
</div>
<p>Bloom 过滤去重再扣 6.2 个百分点，余 13.7%；FastText 过滤再扣 12.3 个百分点，右上只剩 1.4%。这些数按原始<strong>文档数</strong>算，不是 token 比例，更不是把 19.9%、13.7%、1.4% 再连乘。</p>
</div>
</section>

单做英语过滤就去掉很大一块。再一路做完，训练时真正用到的只是处理过的内容中很小的一部分。

<h3 id="qa-txt" tabindex="-1"><time class="recording">40:10</time>–40:26　最后就是一堆文本文件？</h3>

**同学：** 做模型用的基本就是 `.txt` 那样的文件吗？

**Ryan：** 本质上是。写代码时你可以按需要组织它们，但这里说的是文本；当然还得把它切成 token。

<h3 id="mix" tabindex="-1"><time class="recording">40:26</time>–42:32　过了这么多道筛，模型实际读到什么？</h3>

<section class="lecture-slide rag-ppt" id="p104" aria-labelledby="p104-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p104-original" title="英文课件第 104 页 · 针对数学，哪几步需要换掉？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p104.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 104：Nemotron-CC-Math。针对数学，哪几步需要换掉？" /></figure>
<span lang="en">Nemotron-CC-Math</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=104" title="查看英文课件第 104 页（PDF，新标签页）">PPT 104</a><time class="recording">40:29</time></div></header>
<div>
<h4 id="p104-title">针对数学，哪几步需要换掉？</h4>
<p>从 Common Crawl 的 98 份快照按数学相关网址筛出约 2.2954 亿页。图中特意划掉前面提到的抽取器，改用 Lynx 处理 HTML；再用模型清理文字、去重、排除污染。最后约 1.0115 亿份文档、1332.6 亿 token。</p>
</div>
</div>
<p>饼图中数学占 60.28%，另有计算机科学 11.99%、物理 11.22%、统计等。按数学筛网页不表示每段都是纯数学，也不能拿这里的页数直接和上一张的总池比。</p>
</div>
</section>

**Ryan：** 面向数学会加额外的筛选，但大体还是原料、过滤、抽取文字、去重和去污染。再看我从 DCLM 随便找的几篇。你会发现资料有时挺怪的。

<section class="lecture-slide rag-ppt" id="p105" aria-labelledby="p105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p105-original" title="英文课件第 105 页 · PDF 上为什么只能看清最上面那张纸？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p105.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 105：Examples of Data from DCLM。PDF 上为什么只能看清最上面那张纸？" /></figure>
<span lang="en">Examples of Data from DCLM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=105" title="查看英文课件第 105 页（PDF，新标签页）">PPT 105</a><time class="recording">40:50</time></div></header>
<div>
<h4 id="p105-title">PDF 上为什么只能看清最上面那张纸？</h4>
<p>录像先给出动漫论坛的求片帖，接着叠上一篇美国烹饪学院早课的文章，最后是 EOSHIFT 的数组移位文档。PDF 是三份文档叠完以后的样子，不是只抽到编程资料。</p>
</div>
</div>
<p>讲师把最后一份随口称作汇编相关例子；按函数签名和边界说明，这是 Fortran 的 EOSHIFT 内在函数。移出的一端舍弃，另一端按边界值等规则补上。</p>
</div>
</section>

一位网友想找黑客题材的动画，还对配音有偏好；另一个页面刚好在讲烘焙课；网上又正好有人把这条函数的文档放了出来。模型得在这些相差极远的内容上接着猜下一个 token。这已经是费了很大功夫过滤后的模样。知识面广也来自这种杂。

<section class="lecture-slide rag-ppt" id="p106" aria-labelledby="p106-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p106-original" title="英文课件第 106 页 · 中间的网页只是其中一块"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p106.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 106：Composition of the Pile by Category。中间的网页只是其中一块" /></figure>
<span lang="en">Composition of the Pile by Category</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=106" title="查看英文课件第 106 页（PDF，新标签页）">PPT 106</a><time class="recording">41:42</time></div></header>
<div>
<h4 id="p106-title">中间的网页只是其中一块</h4>
<p>矩形面积表示组成份额，颜色表示大类。绿色有网页与问答站，蓝色有 PubMed Central、arXiv 等学术材料，橙色有书籍，另有对话与 GitHub 等。图展示的是当时的 The Pile 构成，不是对今天每一份材料可用性的声明。</p>
</div>
</div>
</div>
</section>

**Ryan：** 还可以收集学术资料、对话和许多其他来源。印象里最早也有些书，后来可能因为版权移除过，我不确定。东西凑齐，接下来就得想怎么混。

<section class="lecture-slide rag-ppt" id="p107" aria-labelledby="p107-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p107-original" title="英文课件第 107 页 · 不为每种比例重训一个大模型"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p107.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 107：Data Mixing · Swarm → Regression → Optimization。不为每种比例重训一个大模型" /></figure>
<span lang="en">Data Mixing · Swarm → Regression → Optimization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=107" title="查看英文课件第 107 页（PDF，新标签页）">PPT 107</a><time class="recording">42:09</time></div></header>
<div>
<h4 id="p107-title">不为每种比例重训一个大模型</h4>
<p>左图用多套配比 p 训练便宜的代理模型，得到任务表现。中图横轴是预测、纵轴是真实观测，散点靠近对角线才说明拟合有用。右图在可行配比集合中找预测损失的低点。代理上的最优点还得在目标尺度验证。</p>
</div>
</div>
</div>
</section>

没时间深入展开。你可以先用很多小模型或别的代理预测配比好不好，再找合适的权重。比如网页 30%、GitHub 20%——这两个数只是我在举例，并不是刚才那张图里的最优配方。

<h3 id="middle" tabindex="-1"><time class="recording">42:32</time>–44:07　既然后面要微调，为什么还要提前混入领域数据？</h3>

<section class="lecture-slide rag-ppt" id="p108" aria-labelledby="p108-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p108-original" title="英文课件第 108 页 · 先动数据分布"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p108.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 108：Midtraining。先动数据分布" /></figure>
<span lang="en">Midtraining</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=108" title="查看英文课件第 108 页（PDF，新标签页）">PPT 108</a><time class="recording">42:33</time></div></header>
<div>
<h4 id="p108-title">先动数据分布</h4>
<p>中训练这张标题夹在通用预训练与后训练之间。这里仍然可以用同一个下一词目标，变化在怎样安排后段的数据，而不是一定要另造一个损失函数。</p>
</div>
</div>
</div>
</section>

**Ryan：** 想让它更擅长数学、代码之类的目标领域，可以在这时候调整配比。看 Marin 这个公开训练项目，预训练和降温阶段用了两张配方表。注意商务软件那一行，后面有的格子权重变大了。

<section class="lecture-slide rag-ppt" id="p109" aria-labelledby="p109-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p109-original" title="英文课件第 109 页 · 同一行同一列跨两张热图比"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p109.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 109：Change your data mix。同一行同一列跨两张热图比" /></figure>
<span lang="en">Change your data mix</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=109" title="查看英文课件第 109 页（PDF，新标签页）">PPT 109</a><time class="recording">42:35</time></div></header>
<div>
<h4 id="p109-title">同一行同一列跨两张热图比</h4>
<p>左为预训练，右为 cooldown。行是网页开发、文史、商务软件与策略、宗教、临床与牙科等领域；列是 Q0 至 Q4 的质量分组。商务软件行右端的 Q4 在右图更深。没有逐格数值，不能从色深倒推出精确配比，也不能断言整行都上升。</p>
</div>
</div>
</div>
</section>

如果知道最终会在哪个领域微调，不妨让模型先接触一些这类数据。实验中再做领域微调，专门配过料的模型在领域测试上的损失更低。甚至在别的任务上，遗忘程度也可能小一点。

<section class="lecture-slide rag-ppt" id="p110" aria-labelledby="p110-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p110-original" title="英文课件第 110 页 · 蓝色和橙色不能共用一根纵轴"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p110.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 110：Specialized pretraining mix。蓝色和橙色不能共用一根纵轴" /></figure>
<span lang="en">Specialized pretraining mix</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=110" title="查看英文课件第 110 页（PDF，新标签页）">PPT 110</a><time class="recording">43:04</time></div></header>
<div>
<h4 id="p110-title">蓝色和橙色不能共用一根纵轴</h4>
<p>左图每块蓝砖为领域集一遍，示意混入 10–50 遍。右图固定基座预训练量 200B token，实线为混入 33 遍领域数据，虚线为通用预训练；横轴是随后微调步数。蓝线读左轴领域测试损失，橙线读右轴通用损失，越低越好。</p>
</div>
</div>
<p>实线蓝星的最低点约 1.47，早于虚线约 1.49 的低点。到各自蓝星时，对应橙色三角显示实线的通用损失较低。别把它说成“微调越久所有任务都越好”：继续往右，橙线明显上升。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p111" aria-labelledby="p111-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p111-original" title="英文课件第 111 页 · 为什么图里宁愿绕个弯？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p111.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 111：Midtraining bridges distributions。为什么图里宁愿绕个弯？" /></figure>
<span lang="en">Midtraining bridges distributions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=111" title="查看英文课件第 111 页（PDF，新标签页）">PPT 111</a><time class="recording">43:45</time></div></header>
<div>
<h4 id="p111-title">为什么图里宁愿绕个弯？</h4>
<p>左、下、右三点是预训练、中训练、目标参数。红虚线是直接微调的示意路径，白线经中间点，避开中间红色区域。底色表示示意性的梯度对齐程度，不是刚才的损失刻度，也不是测出来的训练耗时。</p>
</div>
</div>
</div>
</section>

**Ryan：** 最后我希望模型能答用户的问题、能做智能体任务，右边那个目标就是想去的地方。先换一段训练分布，有时能把这个跨度接起来。

<h3 id="post" tabindex="-1"><time class="recording">44:07</time>–47:31　教它怎样说、让人挑、用程序验，各在奖励什么？</h3>

<section class="lecture-slide rag-ppt" id="p112" aria-labelledby="p112-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p112-original" title="英文课件第 112 页 · 从接着写网页转向执行指令"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p112.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 112：Posttraining。从接着写网页转向执行指令" /></figure>
<span lang="en">Posttraining</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=112" title="查看英文课件第 112 页（PDF，新标签页）">PPT 112</a><time class="recording">44:07</time></div></header>
<div>
<h4 id="p112-title">从接着写网页转向执行指令</h4>
<p>接下来三种信号分别是示范答案、人与人作出的偏好比较、可检查的完成条件。都能改变模型行为，但并不在回答同一个问题。</p>
</div>
</div>
</div>
</section>

**Ryan：** 先说今天还很重要的指令微调，也叫监督微调，SFT。比如给它一句“请回答下面的问题：氮的沸点是多少？”再给一份我希望助手真正说出来、写得很好的回答。现在数据很集中，不是把网上所有东西扔给它。

<section class="lecture-slide rag-ppt" id="p113" aria-labelledby="p113-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p113-original" title="英文课件第 113 页 · 图上三种颜色怎样读？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p113.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 113：Instruction Finetuning。图上三种颜色怎样读？" /></figure>
<span lang="en">Instruction Finetuning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=113" title="查看英文课件第 113 页（PDF，新标签页）">PPT 113</a><time class="recording">44:11</time></div></header>
<div>
<h4 id="p113-title">图上三种颜色怎样读？</h4>
<p>蓝色问氮的沸点，示例为 −320.4 °F；粉色给带推导的示范，23 个苹果用掉 20 个又买 6 个，余 9 个。绿线以下才是未见任务：用人物生卒年份判断两个人能否对话。图标注约 1.8K 个训练任务，绿色部分不是把测试答案也教了一遍。</p>
</div>
</div>
</div>
</section>

然后是向人的偏好学习。早期 InstructGPT 的做法，第一步正是刚才那种人写回答、模型模仿的训练。

<section class="lecture-slide rag-ppt" id="p114" aria-labelledby="p114-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p114-original" title="英文课件第 114 页 · 同一问题的几份回答怎样变成更新信号？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p114.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 114：Learning from Human Preferences。同一问题的几份回答怎样变成更新信号？" /></figure>
<span lang="en">Learning from Human Preferences</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=114" title="查看英文课件第 114 页（PDF，新标签页）">PPT 114</a><time class="recording">44:52</time></div></header>
<div>
<h4 id="p114-title">同一问题的几份回答怎样变成更新信号？</h4>
<p>左列是人工示范训练监督策略；中列让模型给出多份回答，由人排序，用比较数据训练奖励模型；右列再对策略生成的回答打分，用强化学习更新生成策略。预测偏好的模型和负责写答案的策略不能混为一谈。</p>
</div>
</div>
</div>
</section>

我们问人更喜欢哪份、不喜欢哪份，然后让另一个模型预测这种偏好。策略会越来越倾向于写那些被判为受欢迎的东西。问题在于，“人喜欢”到底指什么？

<section class="lecture-slide rag-ppt" id="p115" aria-labelledby="p115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p115-original" title="英文课件第 115 页 · 偏好不是固定不动的标准答案"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p115.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 115：Problems with Human Feedback。偏好不是固定不动的标准答案" /></figure>
<span lang="en">Problems with Human Feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=115" title="查看英文课件第 115 页（PDF，新标签页）">PPT 115</a><time class="recording">45:34</time></div></header>
<div>
<h4 id="p115-title">偏好不是固定不动的标准答案</h4>
<p>同一人跨时间未必一致，不同人也未必相同；优化可把讨好、显得很权威当捷径；样本怎样取得、标注者怎样工作，本身还有伦理问题。提高偏好分数和提高事实准确率不是一回事。</p>
</div>
</div>
</div>
</section>

**Ryan：** 我做个性化研究时问一个人喜欢哪份，他说第一份，风格好。隔几周再拿同一道题去问，他反而喜欢另一份，理由是更直截了当。人还常常喜欢模型夸自己，那模型就有讨好的动机。

还得问谁在帮你看这些数据。早期有低收入地区的标注员，报酬很低，却得看让人很不舒服的内容；即使今天，有些人的工时也并不理想。不能只盯着最后算出来的分。

<section class="lecture-slide rag-ppt" id="p116" aria-labelledby="p116-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p116-original" title="英文课件第 116 页 · 把问题换成“能验过吗”"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p116.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 116：Reinforcement Learning with Verifiable Rewards。把问题换成“能验过吗”" /></figure>
<span lang="en">Reinforcement Learning with Verifiable Rewards</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=116" title="查看英文课件第 116 页（PDF，新标签页）">PPT 116</a><time class="recording">46:49</time></div></header>
<div>
<h4 id="p116-title">把问题换成“能验过吗”</h4>
<p>右栏列单元测试、Lean 证明检查、精确匹配、系统状态。下方 GRPO 示意同一题生成一组候选，分别评分，组内比较得到优势信号；还标出参考策略与 KL 约束。可验证奖励说的是分数怎么来，不是只能搭配某一种优化算法。</p>
</div>
</div>
<p>图下沿用奖励模型的通用框图，讲师此处强调可以直接用检查器给分。测试缺一类情况，过了现有测试也不代表完全正确。验证器设计是这条路线的限制。</p>
</div>
</section>

**Ryan：** 对数学和代码，我们常能问一个有标准的事：最后答案对不对？生成的程序通过了这些测试吗？按那个结果奖励，就不必让奖励模型去猜人爱不爱看了。

<h3 id="agent-training" tabindex="-1"><time class="recording">47:31</time>–49:14　智能体训练题为什么还要带一份可运行的环境？</h3>

> **录像独有 · 47:32**　投影短暂出现 `Agent Training` 标题，随即换成下面的四列流程。PDF 没有单独的标题页。

<section class="lecture-slide rag-ppt" id="p117" aria-labelledby="p117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p117-original" title="英文课件第 117 页 · 从一个真实仓库做出一批能验收的任务"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p117.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 117：Agent-Specific Training · SWE-smith。从一个真实仓库做出一批能验收的任务" /></figure>
<span lang="en">Agent-Specific Training · SWE-smith</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=117" title="查看英文课件第 117 页（PDF，新标签页）">PPT 117</a><time class="recording">47:33</time></div></header>
<div>
<h4 id="p117-title">从一个真实仓库做出一批能验收的任务</h4>
<p>从左到右：带源码和测试的仓库；由现有智能体尝试安装、运行测试，开发者据此制作环境；用程序改动、模型改写、组合缺陷或反向构造已有修复，产出待修版本；最后配齐镜像、任务说明、变更和可验的测试。</p>
</div>
</div>
<p>图中测试要能区分修复前后。任务实例是环境和题目，解题轨迹是某次实际尝试；有了一万道题，并不自动等于有一万条成功示范。</p>
</div>
</section>

**Ryan：** 这是许多同类工作中的一个。先看看仓库装不装得起来，能运行就做成 Docker 镜像。然后在隔离环境里构造缺陷，例如把已有修复反过来，或者改动函数。再生成一份问题描述，让智能体修，跑测试判断有没有成功。解答也可以是模型生成的，关键是能检查。

<section class="lecture-slide rag-ppt" id="p118" aria-labelledby="p118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p118-original" title="英文课件第 118 页 · 40.2 在哪一行，指什么？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p118.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 118：SWE-smith · Lite and Verified。40.2 在哪一行，指什么？" /></figure>
<span lang="en">SWE-smith · Lite and Verified</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=118" title="查看英文课件第 118 页（PDF，新标签页）">PPT 118</a><time class="recording">48:30</time></div></header>
<div>
<h4 id="p118-title">40.2 在哪一行，指什么？</h4>
<p>看开放权重组最后两行，运行系统都是 SWE-agent。7B 行训练规模约 2k，Lite 11.7、Verified 15.2；32B 行约 5k，Lite 30.7、Verified 40.2。上方还有模型和运行系统不同的对照，如 Claude 3.7 Sonnet 配 SWE-agent 为 48.0、58.2。</p>
</div>
</div>
<p>论文表 3 报告单次尝试解决率（%），不是多试几次后的成功率。32B 为 Qwen 2.5 Coder Instruct 系列微调所得，正文给出筛后 5,016 条训练轨迹；不能把 7B 那行当作 32B 训练前的表现。</p>
</div>
</section>

**Ryan：** 这个例子把 32B 模型在 SWE-bench Verified 上带到了大约 40%。我印象里一开始可能在 9% 左右。只靠这种合成任务和经测试的解答，就能用来训练。

**编者校读：** “9% 左右”是老师当场的估计，课件没有对应基线。SWE-smith v1 在第 2 页写的是达到 40.2%、提升 33.4 个百分点，按此倒推为 6.8%；不要用口述约数计算精确增幅。论文这一表展示的是成功轨迹微调，不能只因前面讲了 RLVR 就把它标成在线强化学习对照。

<section class="lecture-slide rag-ppt" id="p119" aria-labelledby="p119-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p119-original" title="英文课件第 119 页 · 章名已翻到推理，提问还在谈训练"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p119.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 119：LLM Inference。章名已翻到推理，提问还在谈训练" /></figure>
<span lang="en">LLM Inference</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=119" title="查看英文课件第 119 页（PDF，新标签页）">PPT 119</a><time class="recording">48:58</time></div></header>
<div>
<h4 id="p119-title">章名已翻到推理，提问还在谈训练</h4>
<p>屏幕从 48:58 左右起停在这一页。下面三分多钟仍是上一节的问答，直到 52:42 才正式讲推理。区分“输入能放多长”和“做一件事要持续多久”是这组问题的关键。</p>
</div>
</div>
</div>
</section>

**Ryan：** 训练部分先讲到这里。时间还剩半小时左右，正好留给推理和智能体。往下讲之前，有没有关于怎样训练模型做智能体的问题？

<h3 id="qa-long" tabindex="-1"><time class="recording">49:14</time>–50:45　任务要做几天甚至几周，用什么数据训练？</h3>

**同学：** 要处理那种持续好几天、甚至好几周的长上下文任务，训练数据通常是什么样？

**Ryan：** 好问题，得拆开说。刚才还漏讲了上下文扩展：起初在一定长度上预训练，后来希望它能处理更长的文档，可以让它在更长的材料上继续练。这又回到前面位置表示能不能用好的问题。

至于**跨度很长的任务**，大量工作是在构造智能体环境。有公司专做强化学习环境，现在这生意很有吸引力。就像刚才拿仓库出题，可以找人设计，也可以做质量很高的合成题，让它既长又难。这种环境可以拿来评估，也可以拿来训练。

**现场追问 · 50:29：** 代码？

**Ryan：** 确实最常见。也有人做 GDPval 那类实际工作生产力任务，但写代码相对最容易搭起来，所以特别普遍。

<h3 id="qa-data" tabindex="-1"><time class="recording">50:45</time>–52:42　互联网数据见顶了吗？中训练的线画在哪里？</h3>

**同学：** 数据质量是不是到平台期了？人积累下来的知识，是不是已经差不多都用过了？

**Ryan：** 这个我能讲很多，我有篇相关的工作快出来了，正是想从互联网预训练材料里再多挖一些价值。今天已经有很多合成数据，每天都能生成数万亿 token。拿我所说的开放模型训练规模来比，量级在 36 万亿 token 以内。从基础设施能产出多少来看，完全生成一份预训练数据已经可以想象。

但我不建议因此就全换掉。网上内容五花八门，恰恰是它的长处。将来能从互联网取得的收益也许真会饱和，那时可能得更多靠强化学习推模型往前走。这是我的判断，不是说今天已经碰到了那条线。

**同学 · 51:52（措辞不完整）：** 预训练和中间这段训练怎么划分？

**Ryan：** 坦白说，有点凭感觉。可能会变一变学习率的降温安排，主要还是数据分布换了。用别人跟我解释的方式说，预训练时你都说不清这一大堆里面究竟有什么；中训练时知道应该有些不错的数学之类，也会抽样瞧一瞧，但量还很大；真到后训练，你就很清楚自己在拿什么教它了。

## 同样是计算下一项，为什么首字和后面的字快慢不同？

<h3 id="gpu" tabindex="-1"><time class="recording">52:42</time>–55:04　算得慢，还是数据送不到？</h3>

<section class="lecture-slide rag-ppt" id="p120" aria-labelledby="p120-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p120-original" title="英文课件第 120 页 · 两段都要经过同一个模型"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p120.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 120：Prefill and Decode。两段都要经过同一个模型" /></figure>
<span lang="en">Prefill and Decode</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=120" title="查看英文课件第 120 页（PDF，新标签页）">PPT 120</a><time class="recording">52:46</time></div></header>
<div>
<h4 id="p120-title">两段都要经过同一个模型</h4>
<p>预填充（prefill）把已经给定的提示处理完；解码（decode）在这份历史上逐步续写。两者不是两个不同的网络，差别先来自每次已知、可并行处理多少位置。</p>
</div>
</div>
</div>
</section>

**Ryan：** 这部分有一点系统课的味道。先看硬件。学过计算机入门的话，应该记得 CPU 会把指令派给算术逻辑单元。换成 GPU，我们宁愿把更多资源用在大量并算上，不那么追求灵活控制和分支。

<section class="lecture-slide rag-ppt" id="p121" aria-labelledby="p121-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p121-original" title="英文课件第 121 页 · 绿色小格为什么差这么多？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p121.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 121：CPUs and GPUs。绿色小格为什么差这么多？" /></figure>
<span lang="en">CPUs and GPUs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=121" title="查看英文课件第 121 页（PDF，新标签页）">PPT 121</a><time class="recording">52:56</time></div></header>
<div>
<h4 id="p121-title">绿色小格为什么差这么多？</h4>
<p>左边 CPU 的控制和缓存占了不小的面积，只画四个绿色 ALU；右边 GPU 把绿色计算单元铺成网格，两边下方都有 DRAM。面积是强调设计取舍的示意，不是一款芯片的真实单元数。只有能同时派出足够多的相似运算，右边的优势才容易发挥。</p>
</div>
</div>
</div>
</section>

峰值 FLOP/s 是每秒最多能做多少浮点运算。可是把数据搬到计算单元也要时间。比如得从另一层存储里把 KV 搬过来，带宽限制的是每秒能搬多少字节。芯片再能算，等数据的时候也得闲着。

<section class="lecture-slide rag-ppt" id="p122" aria-labelledby="p122-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p122-original" title="英文课件第 122 页 · 屋顶的拐点是怎么来的？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p122.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 122：Roofline Performance Model。屋顶的拐点是怎么来的？" /></figure>
<span lang="en">Roofline Performance Model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=122" title="查看英文课件第 122 页（PDF，新标签页）">PPT 122</a><time class="recording">53:47</time></div></header>
<div>
<h4 id="p122-title">屋顶的拐点是怎么来的？</h4>
<p>横轴是算术强度 I，每搬 1 字节做几次浮点运算；纵轴是能达到的 FLOP/s。斜线斜率是带宽 B，水平线是峰值算力 F。紫色边界取二者较低的那一个：最多 min(BI, F)。</p>
</div>
</div>
<p>虚线在 I = F/B。左侧受带宽约束，右侧受算力约束。不能把 GB/s 与 FLOP/s 两个不同单位的数直接相减。这个上限也不保证程序跑得到。</p>
</div>
</section>

**Ryan：** 刚好有意思的地方在于，处理一大段已知输入和一个个往外写，常常会撞到不同的上限。

<h3 id="cache" tabindex="-1"><time class="recording">55:04</time>–56:52　写完一个词，擦掉哪些，留下哪些？</h3>

<section class="lecture-slide rag-ppt" id="p123" aria-labelledby="p123-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p123-original" title="英文课件第 123 页 · 橙色的狐狸怎样走到蓝色的后续词？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p123.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 123：Prefill and Decode · cached KV。橙色的狐狸怎样走到蓝色的后续词？" /></figure>
<span lang="en">Prefill and Decode · cached KV</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123" title="查看英文课件第 123 页（PDF，新标签页）">PPT 123</a><time class="recording">55:01</time></div></header>
<div>
<h4 id="p123-title">橙色的狐狸怎样走到蓝色的后续词？</h4>
<p>The quick brown fox 四个提示词都已经在，橙色部分可以一起生成各自的键和值。虚线标明历史可复用。先得到 jumps，把它变成已知项才能继续得到 over。蓝色箭头表示结果成为下一轮的输入。</p>
</div>
</div>
</div>
</section>

比如我把整篇作文贴给 ChatGPT，请它帮我改。那份提示已经准备好，一次前向传播能让很多行同时参与矩阵乘法，比较容易把算力用满。

<section class="lecture-slide rag-ppt" id="p124" aria-labelledby="p124-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p124-original" title="英文课件第 124 页 · 四行都填满，遮罩为什么还在？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p124.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 124：Prefill。四行都填满，遮罩为什么还在？" /></figure>
<span lang="en">Prefill</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=124" title="查看英文课件第 124 页（PDF，新标签页）">PPT 124</a><time class="recording">55:14</time></div></header>
<div>
<h4 id="p124-title">四行都填满，遮罩为什么还在？</h4>
<p>回到 The class was about。下方已有四行，上方 Q、K、V 一次算出，权重仍是下三角。并行只是同时算各行，不是放开因果关系。最后一行的分数就能用来选首个新 token。</p>
</div>
</div>
</div>
</section>

**Ryan：** 现在准备回答。为了做动画方便，我没有把画面继续往第五项以后延长，而是从 `The` 重新开始。请把它看成展示解码过程，不是说实际服务把刚才的提示整个丢了。

<section class="lecture-slide rag-ppt" id="p125" aria-labelledby="p125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p125-original" title="英文课件第 125 页 · 只有第一行亮着"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p125.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 125：Decode · The。只有第一行亮着" /></figure>
<span lang="en">Decode · The</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=125" title="查看英文课件第 125 页（PDF，新标签页）">PPT 125</a><time class="recording">55:43</time></div></header>
<div>
<h4 id="p125-title">只有第一行亮着</h4>
<p>这一轮只处理一个位置，黄色查询拿到一行，红色 Kᵀ 增加一列，蓝色 V 增加一行。画面保留四个位置的轮廓帮助比较，不表示四次都重算四行。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p126" aria-labelledby="p126-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p126-original" title="英文课件第 126 页 · 算完第一项后，第一次清屏"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p126.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 126：Clear Unimportant Memory · one position。算完第一项后，第一次清屏" /></figure>
<span lang="en">Clear Unimportant Memory · one position</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=126" title="查看英文课件第 126 页（PDF，新标签页）">PPT 126</a><time class="recording">56:01</time></div></header>
<div>
<h4 id="p126-title">算完第一项后，第一次清屏</h4>
<p>本步查询、得分、读出和中间激活都可以退出下一步的工作区。红色与蓝色点没被擦掉；未来的新查询还要用这组键和值，权重本身也不会清空。</p>
</div>
</div>
</div>
</section>

> **画面 · 56:01–56:11**　先显示清理提示，随即[退回第一行还亮着的图](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p125)。讲师走向投影，用手指过输入和上方那一行，随后[再次清理](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p126)。

看，几乎每个地方都只有一行在工作。下一项进来以后，本步很多东西就没用了。但是键和值的激活得保留。

<section class="lecture-slide rag-ppt" id="p127" aria-labelledby="p127-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p127-original" title="英文课件第 127 页 · 第二行怎样找到第一行？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p127.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 127：Decode · class。第二行怎样找到第一行？" /></figure>
<span lang="en">Decode · class</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=127" title="查看英文课件第 127 页（PDF，新标签页）">PPT 127</a><time class="recording">56:19</time></div></header>
<div>
<h4 id="p127-title">第二行怎样找到第一行？</h4>
<p>class 给出新的查询和它自己的键值。旧键与新键一起参与比较，旧值和新值一起参与加权；上一项的查询不需要重新拿出来。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p128" aria-labelledby="p128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p128-original" title="英文课件第 128 页 · 第二次停下来数点"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p128.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 128：Clear Unimportant Memory · two positions。第二次停下来数点" /></figure>
<span lang="en">Clear Unimportant Memory · two positions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=128" title="查看英文课件第 128 页（PDF，新标签页）">PPT 128</a><time class="recording">56:24</time></div></header>
<div>
<h4 id="p128-title">第二次停下来数点</h4>
<p>每头宽度为 3 时，红色有 2 × 3 个数，蓝色也有 2 × 3 个数。这 12 个数是此层此头的历史，没算其他层、权重与临时工作区。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p129" aria-labelledby="p129-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p129-original" title="英文课件第 129 页 · 新的一行要读三份历史"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p129.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 129：Decode · was。新的一行要读三份历史" /></figure>
<span lang="en">Decode · was</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=129" title="查看英文课件第 129 页（PDF，新标签页）">PPT 129</a><time class="recording">56:25</time></div></header>
<div>
<h4 id="p129-title">新的一行要读三份历史</h4>
<p>绿色 was 进来，键转置的第三列、值的第三行同时填上。当前查询只需算这一行的三个可见分数，旧两行的注意力分数没有一起重算。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p130" aria-labelledby="p130-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p130-original" title="英文课件第 130 页 · 一闪而过的第三次清屏"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p130.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 130：Clear Unimportant Memory · three positions。一闪而过的第三次清屏" /></figure>
<span lang="en">Clear Unimportant Memory · three positions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=130" title="查看英文课件第 130 页（PDF，新标签页）">PPT 130</a><time class="recording">56:26</time></div></header>
<div>
<h4 id="p130-title">一闪而过的第三次清屏</h4>
<p>56:26 的短暂过渡中，三行的临时结果消失，K 和 V 各留三个位置。即使只做一个新查询，缓存也已经从第一步的 6 个数增至 18 个。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p131" aria-labelledby="p131-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p131-original" title="英文课件第 131 页 · 最后一个查询面对四组键值"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p131.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 131：Decode · about。最后一个查询面对四组键值" /></figure>
<span lang="en">Decode · about</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=131" title="查看英文课件第 131 页（PDF，新标签页）">PPT 131</a><time class="recording">56:27</time></div></header>
<div>
<h4 id="p131-title">最后一个查询面对四组键值</h4>
<p>橙色 about 加入，当前查询能比较四个位置。若模型和前缀完全相同，这一行做的因果读取与整段预填中最末一行是同一件事。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p132" aria-labelledby="p132-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p132-original" title="英文课件第 132 页 · 删掉本步结果后，还有什么增长？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p132.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 132：Clear Unimportant Memory · four positions。删掉本步结果后，还有什么增长？" /></figure>
<span lang="en">Clear Unimportant Memory · four positions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=132" title="查看英文课件第 132 页（PDF，新标签页）">PPT 132</a><time class="recording">56:27</time></div></header>
<div>
<h4 id="p132-title">删掉本步结果后，还有什么增长？</h4>
<p>查询不累积，分数不累积；图里红色 3 × 4、蓝色 4 × 3 均保留。仅这一头就有 24 个标量。不要拿它与线性递推的 3 × 3 状态混为同一个缓存。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p133" aria-labelledby="p133-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p133-original" title="英文课件第 133 页 · 把计算图拿走，留下两块历史"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p133.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 133：KV Cache。把计算图拿走，留下两块历史" /></figure>
<span lang="en">KV Cache</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133" title="查看英文课件第 133 页（PDF，新标签页）">PPT 133</a><time class="recording">56:39</time></div></header>
<div>
<h4 id="p133-title">把计算图拿走，留下两块历史</h4>
<p>键转置只是画法；键和值各按位置追加。若有 L 层、H 个键值头、每头键和值宽都为 d，每元素 b 字节，单序列 n 项的理想存储为 2LHndb 字节。不含分配空洞、量化元数据或其他中间量。</p>
</div>
</div>
</div>
</section>

**Ryan：** 这就是我前面一直说的 KV cache。每多写一点，就多一点历史得带着走。稍后会讲智能体怎样管理它。

<h3 id="latency" tabindex="-1"><time class="recording">56:52</time>–57:33　首字要等多久，后面的字间隔又是多久？</h3>

<section class="lecture-slide rag-ppt" id="p134" aria-labelledby="p134-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p134-original" title="英文课件第 134 页 · 同一幅屋顶图，左右多了两个标签"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p134.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 134：Roofline · Decode and Prefill。同一幅屋顶图，左右多了两个标签" /></figure>
<span lang="en">Roofline · Decode and Prefill</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=134" title="查看英文课件第 134 页（PDF，新标签页）">PPT 134</a><time class="recording">56:52</time></div></header>
<div>
<h4 id="p134-title">同一幅屋顶图，左右多了两个标签</h4>
<p>预填靠右：同一批载入的权重可以服务许多已知行，比较容易受算力限制。小批量逐项解码靠左：读权重和 KV 很多，新算的行很少，常受带宽限制。批量、长度与内核都会移动落点，这不是永远固定的分类。</p>
</div>
</div>
</div>
</section>

预填把初始权重和词表示装进来，就能连续做很多乘法。解码则常常远没碰到芯片的峰值。所以提升搬运效率值得做。量性能时，也应该分开看首个 token 等多久，以及后来每个 token 花多少时间。

<section class="lecture-slide rag-ppt" id="p135" aria-labelledby="p135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p135-original" title="英文课件第 135 页 · 橙色长线和两个蓝点间的距离"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p135.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 135：Metrics。橙色长线和两个蓝点间的距离" /></figure>
<span lang="en">Metrics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=135" title="查看英文课件第 135 页（PDF，新标签页）">PPT 135</a><time class="recording">57:27</time></div></header>
<div>
<h4 id="p135-title">橙色长线和两个蓝点间的距离</h4>
<p>横轴是流逝时间。请求发出到拿到第一个 token 叫 TTFT；已有首项后，连续蓝点之间的平均间隔常用 TPOT 表示。若共有 m > 1 个输出，首尾之间只有 m−1 个间隔。服务端排队和网络也可能算进用户测得的首字时间。</p>
</div>
</div>
</div>
</section>

<h3 id="speculative" tabindex="-1"><time class="recording">57:33</time>–58:29　大模型能不能一次检查好几个词？</h3>

> **画面 · 57:34–57:38**　先出现一张绿色小框串行、蓝色大框并行的两步图。讲师说还有一张更清楚的，换成下面的黑蓝图。官网 PDF 只收后一版。

**Ryan：** 想办法让大模型一次处理更多已经知道的词，就能更充分用上算力。找一个很小的模型打草稿，让它一次写一个。现在我们有了一串候选，真正信任的大模型就能并行处理它们。

<section class="lecture-slide rag-ppt" id="p136" aria-labelledby="p136-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p136-original" title="英文课件第 136 页 · 小模型串行写，大模型并行验"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p136.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 136：Speculative Decoding。小模型串行写，大模型并行验" /></figure>
<span lang="en">Speculative Decoding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=136" title="查看英文课件第 136 页（PDF，新标签页）">PPT 136</a><time class="recording">57:38</time></div></header>
<div>
<h4 id="p136-title">小模型串行写，大模型并行验</h4>
<p>从 Once 出发，小模型依次提议 upon、a、time、there。目标模型以错开一位的输入 Once、upon、a、time 并行给出四个位置的分布。前三个绿勾接受，第四个红叉拒绝 there。</p>
</div>
</div>
<p>可并行的是对已给草稿的因果评分。若前面已经错了，后面的绿勾也不能直接拿来续写，它们依赖了不再成立的前缀。这里解释老师采用的贪心例子，不是随机采样的完整接受校正规则。</p>
</div>
</section>

<h3 id="qa-draft" tabindex="-1"><time class="recording">58:29</time>–59:17　学生追问：目标模型是在批小模型的作业吗？</h3>

**同学：** 现在是大模型在检查小模型做的东西吗？

**Ryan：** 对。像之前那样跑一遍，各个位置的对数概率都拿到了。假定策略是贪心，就逐个检查草稿词是不是目标模型在那个位置最可能生成的那个。如果我不是在 `there`，而是到 `a` 就不接受，接下来就得从更早的地方重新起草。正因为有一串可以一次接受，才有加速机会。还有问题吗？

**编者补足：** 第二项就拒绝时，能沿用的草稿只有 `upon`，接上目标模型在该位置的选择，再由这个新前缀继续。不能越过拒绝点挑中后面的 `time`。

<h3 id="draft-cost" tabindex="-1"><time class="recording">59:17</time>–59:54　草稿越长越划算吗？</h3>

<section class="lecture-slide rag-ppt" id="p137" aria-labelledby="p137-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p137-original" title="英文课件第 137 页 · 三条横轴相同，纵轴完全不同"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p137.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 137：Speculative Decoding · draft length K。三条横轴相同，纵轴完全不同" /></figure>
<span lang="en">Speculative Decoding · draft length K</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=137" title="查看英文课件第 137 页（PDF，新标签页）">PPT 137</a><time class="recording">59:21</time></div></header>
<div>
<h4 id="p137-title">三条横轴相同，纵轴完全不同</h4>
<p>三图横轴都是草稿长度 K，从 0 到 7。左边是采 128 项的平均毫秒数，蓝色 HumanEval 代码题在 K=7 时约 680 ms；橙色 XSum 摘要在 K≈3 时最低，约 930 ms，到 7 又接近 1000 ms。</p>
</div>
</div>
<p>中图接受率随 K 下降，到 7 时蓝约 0.68、橙约 0.46。右图单轮总耗时从约 14 ms 升到约 29 ms。并排看才能解释：每轮写得更多，若没相应多接受，反会拖慢整段。数值按图估读。</p>
</div>
</section>

**Ryan：** HumanEval 这个名字有点容易误会，它是编程基准；XSum 是摘要。在这里代码能接受的比例更高。也许代码在这种意义下更容易预测、更容易压缩。要按你自己的领域来看。

## 不改参数，给这道题多花计算，花在哪里？

<h3 id="scaling" tabindex="-1"><time class="recording">59:54</time>–1:01:41　多写几行能发现什么错误？</h3>

<section class="lecture-slide rag-ppt" id="p138" aria-labelledby="p138-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p138-original" title="英文课件第 138 页 · 改变的是解一道新题时的投入"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p138.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 138：Inference Time Scaling · Test Time Scaling。改变的是解一道新题时的投入" /></figure>
<span lang="en">Inference Time Scaling · Test Time Scaling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=138" title="查看英文课件第 138 页（PDF，新标签页）">PPT 138</a><time class="recording">59:55</time></div></header>
<div>
<h4 id="p138-title">改变的是解一道新题时的投入</h4>
<p>同一个已经训练好的模型，可以在单次尝试中生成更多中间步骤，也可以独立尝试多次。前者让一次解答有机会纠错，后者让候选集合更大。两种都要付推理成本。</p>
</div>
</div>
</div>
</section>

**Ryan：** 回到刚才同学问的推理模型。先看一种今天听来已经挺老的做法：你可以要求它一步步做，也可以给它几个展示了解题过程的例子，让它跟着做。原来只用交一个答案，现在先写中间步骤再交答案。为什么这算扩展？因为在处理这道题时，模型多做了计算。

<section class="lecture-slide rag-ppt" id="p139" aria-labelledby="p139-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p139-original" title="英文课件第 139 页 · 餐厅究竟还剩几个苹果？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p139.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 139：Chain of Thought。餐厅究竟还剩几个苹果？" /></figure>
<span lang="en">Chain of Thought</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=139" title="查看英文课件第 139 页（PDF，新标签页）">PPT 139</a><time class="recording">1:00:04</time></div></header>
<div>
<h4 id="p139-title">餐厅究竟还剩几个苹果？</h4>
<p>示范题是 5 个球加两罐、每罐 3 个，共 11 个。左侧示范只给答案，下面的苹果题直接答成 27。右侧示范写出计算，下面就先从 23 个扣掉用去的 20 个，再加买来的 6 个，得 9 个。一次对照展示的是做法，不是准确率实验。</p>
</div>
</div>
</div>
</section>

现在还有专门训练过、会花更长时间推理的模型，不只是拿一段提示去要求它。注意右边有一个“等等”，它发现可能弄错了。

<section class="lecture-slide rag-ppt" id="p140" aria-labelledby="p140-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p140-original" title="英文课件第 140 页 · 先涨 25% 再打七五折，能回到 80 美元吗？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p140.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 140：Reasoning LLM · jacket。先涨 25% 再打七五折，能回到 80 美元吗？" /></figure>
<span lang="en">Reasoning LLM · jacket</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=140" title="查看英文课件第 140 页（PDF，新标签页）">PPT 140</a><time class="recording">1:00:48</time></div></header>
<div>
<h4 id="p140-title">先涨 25% 再打七五折，能回到 80 美元吗？</h4>
<p>短解直接算 80 × 1.25 = 100，100 × 0.75 = 75。长解先怀疑涨跌抵消，再检查两次比例的基数，第一次增加 20，第二次减少 25，仍得 75。两栏最终都正确，不能据此说短解一定错。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p141" aria-labelledby="p141-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p141-original" title="英文课件第 141 页 · 写下的中间量也能被反驳"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p141.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 141：“Aha” moments。写下的中间量也能被反驳" /></figure>
<span lang="en">“Aha” moments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=141" title="查看英文课件第 141 页（PDF，新标签页）">PPT 141</a><time class="recording">1:01:26</time></div></header>
<div>
<h4 id="p141-title">写下的中间量也能被反驳</h4>
<p>电影票与爆米花共 18 美元，票贵 6 美元。若只写 p + 6 = 18，就漏掉了爆米花本身。应为 p + (p + 6) = 18，所以爆米花 6，电影票 12。红圈标的是发现漏项的转折。</p>
</div>
</div>
<p>把结果代回去，两者相加为 18、相差为 6，才是可核验的理由。“等等”这类话本身不构成正确性证据。</p>
</div>
</section>

**Ryan：** 它能停一下，回头检查，而不必从一开始就坚持同一个错误。这有帮助，可显然也更贵。

<h3 id="effort" tabindex="-1"><time class="recording">1:01:41</time>–1:04:00　一个“高、中、低”的旋钮怎样学出来？</h3>

<section class="lecture-slide rag-ppt" id="p142" aria-labelledby="p142-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p142-original" title="英文课件第 142 页 · 先读横轴，再决定往右走值不值"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p142.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 142：Agents’ Last Exam · cost per task。先读横轴，再决定往右走值不值" /></figure>
<span lang="en">Agents’ Last Exam · cost per task</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=142" title="查看英文课件第 142 页（PDF，新标签页）">PPT 142</a><time class="recording">1:01:41</time></div></header>
<div>
<h4 id="p142-title">先读横轴，再决定往右走值不值</h4>
<p>横轴每题成本，刻度从几美分到数十美元，间距按倍率展开；纵轴是得分百分比。不同颜色各有一条折线。右侧放大课件标作 GPT-6 Astra 的蓝色星标，从 Low 的约 53% 上行至 Max 的约 59%，中途还有多个档。</p>
</div>
</div>
<p>课堂把花费与生成 token 数联系起来；图的单位是金额，不是 token。跨模型单价不一定相同，线也不都单调。这里仅解读课堂所示发布图，不把它当成当前独立评测。</p>
</div>
</section>

**Ryan：** 现在模型发布时会见到这类图。和扩大参数量不同，这条扩展轴在用户手里。知道某一道题难，我就愿意为它单独多花点，允许模型用更多 token。

<section class="lecture-slide rag-ppt" id="p143" aria-labelledby="p143-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p143-original" title="英文课件第 143 页 · 用户的数学题不变，变的是系统消息"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p143.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 143：Setting the Reasoning Level · GPT-OSS。用户的数学题不变，变的是系统消息" /></figure>
<span lang="en">Setting the Reasoning Level · GPT-OSS</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=143" title="查看英文课件第 143 页（PDF，新标签页）">PPT 143</a><time class="recording">1:02:22</time></div></header>
<div>
<h4 id="p143-title">用户的数学题不变，变的是系统消息</h4>
<p>三块蓝色区域分别指定 low、medium、high，灰色用户问题保持相同。档位控制希望模型投入的推理量，不是把温度从低调到高，也不是每次必然用满同一长度。</p>
</div>
</div>
</div>
</section>

这个例子把档位直接写进系统提示。然后问题就来了：模型怎么懂得“低”应该少写一些？我举两个训练办法。

<section class="lecture-slide rag-ppt" id="p144" aria-labelledby="p144-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p144-original" title="英文课件第 144 页 · 一个按长度连续扣分，一个单独罚超支的错误"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p144.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 144：Inkling · Kimi K3。一个按长度连续扣分，一个单独罚超支的错误" /></figure>
<span lang="en">Inkling · Kimi K3</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=144" title="查看英文课件第 144 页（PDF，新标签页）">PPT 144</a><time class="recording">1:02:36</time></div></header>
<div>
<h4 id="p144-title">一个按长度连续扣分，一个单独罚超支的错误</h4>
<p>左侧 Inkling 把任务奖励减去 λ(e) × token 数；低投入档的 λ 更大，高投入档更小。右侧 Kimi K3 的课堂规则：正确 +1，错误但不超预算为 0，错误且超预算为 −1。后者没有画“答对也按每词扣分”。</p>
</div>
</div>
<p>右下三列是通用任务、通用智能体、编程智能体；每列再分高、中、低三档，三乘三共九个教师，箭头汇入一个学生做多教师蒸馏。部署时不是每个问题同时请九个教师投票。</p>
</div>
</section>

**Ryan：** 回忆代码环境，任务本来就会给一个能验证的分数。第一种做法再按档位对所用 token 罚得轻一点或重一点。第二种挺有意思：你若做对，多用一点也可以；但要是做错了，最好别再超预算。再让针对不同领域、不同投入训练的教师把输出教给一个学生。

<h3 id="sampling-many" tabindex="-1"><time class="recording">1:04:00</time>–1:04:59　抽到了正确答案，和挑出了正确答案差多远？</h3>

<section class="lecture-slide rag-ppt" id="p145" aria-labelledby="p145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p145-original" title="英文课件第 145 页 · 把成败拆成覆盖和选择"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p145.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 145：Scaling with Repeated Sampling。把成败拆成覆盖和选择" /></figure>
<span lang="en">Scaling with Repeated Sampling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=145" title="查看英文课件第 145 页（PDF，新标签页）">PPT 145</a><time class="recording">1:04:01</time></div></header>
<div>
<h4 id="p145-title">把成败拆成覆盖和选择</h4>
<p>先从同一道题生成多份候选，图里只有绿色的候选正确。第一问是集合里有没有解，第二问是能不能把它认出来。单测或证明检查器可以提供外部判断；多数投票只是缺少可靠检查器时的替代信号。</p>
</div>
</div>
</div>
</section>

**Ryan：** 如果有个很强的验证器，就多生成几次，逐份检查，直到有一份对。尝试数增加，至少做对一次的题会更多。直觉上很好理解，也值得单独看。

<section class="lecture-slide rag-ppt" id="p146" aria-labelledby="p146-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p146-original" title="英文课件第 146 页 · 这四幅上升曲线没有测选择错误"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p146.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 146：Coverage · pass@k。这四幅上升曲线没有测选择错误" /></figure>
<span lang="en">Coverage · pass@k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=146" title="查看英文课件第 146 页（PDF，新标签页）">PPT 146</a><time class="recording">1:04:15</time></div></header>
<div>
<h4 id="p146-title">这四幅上升曲线没有测选择错误</h4>
<p>横轴按对数刻度从 1 到 10⁴ 次抽样，纵轴是至少一次成功的覆盖率。蓝、绿为 Llama-3 8B、70B 指令模型，红虚线是 GPT-4o 单次。MiniF2F-MATH 末端约一半，CodeContests 仍不到四成；下面 MATH、GSM8K 标了理想验证器，逐渐逼近 1。</p>
</div>
</div>
<p>在已生成的集合里再添候选，不会让原有正确解消失；但若选择器会被新添的错误解误导，最后交上去的答案未必改善。</p>
</div>
</section>

没有验证器呢？也可以从好几种解法里看最后哪一个答案最一致。比如这三次分别是 18、26、18 美元。18 出现最多，那就交 18。

<section class="lecture-slide rag-ppt" id="p147" aria-labelledby="p147-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p147-original" title="英文课件第 147 页 · 卖蛋一天能得多少钱？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p147.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 147：Self-Consistency。卖蛋一天能得多少钱？" /></figure>
<span lang="en">Self-Consistency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=147" title="查看英文课件第 147 页（PDF，新标签页）">PPT 147</a><time class="recording">1:04:27</time></div></header>
<div>
<h4 id="p147-title">卖蛋一天能得多少钱？</h4>
<p>每天 16 个，早饭吃掉 3 个、做点心用掉 4 个，剩 9 个，每个 2 美元，故为 18。上面的单条贪心路径误把用掉的 7 个当成卖掉的，得到 14；下方三条路径的终值分别为 18、26、18。按终值合并，不要求推导文字完全相同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p148" aria-labelledby="p148-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p148-original" title="英文课件第 148 页 · 多条路径怎样汇合也很重要"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p148.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 148：ARC (Challenge)。多条路径怎样汇合也很重要" /></figure>
<span lang="en">ARC (Challenge)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=148" title="查看英文课件第 148 页（PDF，新标签页）">PPT 148</a><time class="recording">1:04:51</time></div></header>
<div>
<h4 id="p148-title">多条路径怎样汇合也很重要</h4>
<p>横轴为推理路径数，纵轴准确率百分比。蓝星的自洽表决从约 36% 升至 40 路时约 54%；绿方块的抽样再排序末端约 44%；橙点是单路贪心，约 43% 的水平线。增加抽样次数不是把单路贪心也训练强了，系统性错解仍可能占多数。</p>
</div>
</div>
</div>
</section>

## 怎样让模型接进系统？

<h3 id="agents" tabindex="-1"><time class="recording">1:04:59</time>–1:05:41　模型在闭环中的输入和输出交给谁？</h3>

**Ryan：** 对推理还有问题吗？要不就说说智能体用的模型——我猜你们本来就是冲这个来的。（现场笑声）

<section class="lecture-slide rag-ppt" id="p149" aria-labelledby="p149-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p149-original" title="英文课件第 149 页 · 最后一段，回到应用层"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p149.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 149：LLMs for Agents。最后一段，回到应用层" /></figure>
<span lang="en">LLMs for Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=149" title="查看英文课件第 149 页（PDF，新标签页）">PPT 149</a><time class="recording">1:04:58</time></div></header>
<div>
<h4 id="p149-title">最后一段，回到应用层</h4>
<p>前面把一次生成拆开了。现在关注模型两边的接口：别的组件如何交给它可利用的上下文，它如何交回别的组件能处理的结果。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p150" aria-labelledby="p150-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p150-original" title="英文课件第 150 页 · 红框没有包住整个智能体"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p150.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 150：Agents: Key Components。红框没有包住整个智能体" /></figure>
<span lang="en">Agents: Key Components</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=150" title="查看英文课件第 150 页（PDF，新标签页）">PPT 150</a><time class="recording">1:05:10</time></div></header>
<div>
<h4 id="p150-title">红框没有包住整个智能体</h4>
<p>上方的规划推理、记忆连到中间的模型核心；下面有检索、计算器、代码、搜索、文件操作等工具，再往下才是动作。右侧是操作系统、浏览器、数据库等环境。动作作用于环境，观察从环境回到核心。</p>
</div>
</div>
<p>这是第一讲的回顾图。模型输出“打算调用计算器”与外部组件真的完成计算、把结果送回，是箭头上不同的位置。</p>
</div>
</section>

上次 Diyi 老师用这张图介绍过智能体。我们今天一直讲的是红框里的大语言模型。要把资料送进这个核心、再把结果交出去，得先想清楚结构。

<section class="lecture-slide rag-ppt" id="p151" aria-labelledby="p151-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p151-original" title="英文课件第 151 页 · 能读懂一句话，不等于能接好下一个组件"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p151.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 151：Structured I/O。能读懂一句话，不等于能接好下一个组件" /></figure>
<span lang="en">Structured I/O</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=151" title="查看英文课件第 151 页（PDF，新标签页）">PPT 151</a><time class="recording">1:05:25</time></div></header>
<div>
<h4 id="p151-title">能读懂一句话，不等于能接好下一个组件</h4>
<p>这段讨论输入字段、约定的输出形式和固定选项。约束格式可以减少解析失败，但不替调用方决定字段在业务上是否成立。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p152" aria-labelledby="p152-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p152-original" title="英文课件第 152 页 · 从左边单一网络到右边一群组件"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p152.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 152：Motivating Structured I/O。从左边单一网络到右边一群组件" /></figure>
<span lang="en">Motivating Structured I/O</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=152" title="查看英文课件第 152 页（PDF，新标签页）">PPT 152</a><time class="recording">1:05:29</time></div></header>
<div>
<h4 id="p152-title">从左边单一网络到右边一群组件</h4>
<p>右边有模型、存储、检索和可执行工具，箭头来回连接。每一条连接都要有共享约定：下一端按什么字段读、哪些值允许缺失。若只能靠人读完一段话再猜，流程便很难自动接下去。</p>
</div>
</div>
</div>
</section>

<h3 id="schema" tabindex="-1"><time class="recording">1:05:41</time>–1:07:02　已知固定开头，为什么还要模型逐项猜？</h3>

**Ryan：** 我可以事先要求输出是 JSON，还知道它要以名为 `summary` 的字段开始。通常让模型先写左花括号和引号，再运行一次得出字段名，再写接下来的引号和冒号。明明约定好的部分，为什么要反复问它？

<section class="lecture-slide rag-ppt" id="p153" aria-labelledby="p153-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p153-original" title="英文课件第 153 页 · 把只有一条路的若干步合起来"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p153.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 153：Constrained Decoding · compressed FSM。把只有一条路的若干步合起来" /></figure>
<span lang="en">Constrained Decoding · compressed FSM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=153" title="查看英文课件第 153 页（PDF，新标签页）">PPT 153</a><time class="recording">1:05:41</time></div></header>
<div>
<h4 id="p153-title">把只有一条路的若干步合起来</h4>
<p>图例的蓝方框是有限状态机状态，黄色是 token，绿色六边形是一次模型解码。左上按字符从状态 0 走到 13，右上把固定的对象开头、字段名、冒号、空格和引号压成一条边。</p>
</div>
</div>
<p>下排的同一段前缀按分词画成四个黄色块。普通路径交错着四个绿色解码标记；压缩路径可以把确定部分一并交给模型处理，到分歧处再选。上排字符边数和下排 token 数没有一一对应。</p>
</div>
</section>

SGLang 用有限状态机来做这件事。唯一能走的路就直接走；如果有岔路，但只有两种合法 token，就把选择限到那两种。除了按约定输出，这还可能快不少，不必让模型每次都做已知的选择。

<section class="lecture-slide rag-ppt" id="p154" aria-labelledby="p154-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p154-original" title="英文课件第 154 页 · 从“会按格式写”到“单位时间能做几份”"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p154.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 154：Normalized throughput on Llama-7B。从“会按格式写”到“单位时间能做几份”" /></figure>
<span lang="en">Normalized throughput on Llama-7B</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=154" title="查看英文课件第 154 页（PDF，新标签页）">PPT 154</a><time class="recording">1:06:45</time></div></header>
<div>
<h4 id="p154-title">从“会按格式写”到“单位时间能做几份”</h4>
<p>横向比较 MMLU、ReAct、生成式智能体、树形思考、模型裁判、JSON 解码、长短对话、DSPy 流程等负载；纵轴为归一化吞吐，越高越好。橙色 SGLang 以 1 作对照，绿色 vLLM 在 JSON 解码约 0.35，在长多轮对话则接近 1；蓝色 Guidance、灰色 LMQL 只在部分组有明显柱。</p>
</div>
</div>
<p>图比较整套运行时；SGLang 还有其他优化，不能把差值全部归功于状态机，也不能把吞吐当成格式准确率。确定前缀仍须进入模型的历史，只是可以合并处理。</p>
</div>
</section>

<h3 id="signature" tabindex="-1"><time class="recording">1:07:02</time>–1:07:59　写一个签名，模型真正收到什么？</h3>

<section class="lecture-slide rag-ppt" id="p155" aria-labelledby="p155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p155-original" title="英文课件第 155 页 · 从一条约见消息提取三项"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p155.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 155：DSPy Signatures。从一条约见消息提取三项" /></figure>
<span lang="en">DSPy Signatures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=155" title="查看英文课件第 155 页（PDF，新标签页）">PPT 155</a><time class="recording">1:07:01</time></div></header>
<div>
<h4 id="p155-title">从一条约见消息提取三项</h4>
<p>示例 Extract 把 message 声明为输入，name 是字符串输出，email 允许缺省，intent 只能取 meeting、intro、follow-up。Sarah 给出邮箱并问周四能否见面；右侧结果将姓名、所给邮箱和 meeting 分开。</p>
</div>
</div>
<p>意图是“约见”，并不意味着对方已经同意，更不意味着日历中已经写入一场会议。字段可空和字段可以胡填也不同。</p>
</div>
</section>

**Ryan：** 后面我还会回来专门讲 DSPy。你可以先规定输入是一条消息，要拿到名字、邮箱、意图。把 Sarah 的短信交进去，就能按结构解析出这几项。那背后到底做了什么？

<section class="lecture-slide rag-ppt" id="p156" aria-labelledby="p156-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p156-original" title="英文课件第 156 页 · 声明被展开为系统与用户两段消息"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p156.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 156：DSPy Signatures: Peek inside。声明被展开为系统与用户两段消息" /></figure>
<span lang="en">DSPy Signatures: Peek inside</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=156" title="查看英文课件第 156 页（PDF，新标签页）">PPT 156</a><time class="recording">1:07:45</time></div></header>
<div>
<h4 id="p156-title">声明被展开为系统与用户两段消息</h4>
<p>蓝区列出各字段类型、分隔标记、输出顺序及结束标记，还说明抽取任务。灰区填入实际 message，要求按 name、email、intent 顺序返回，最后写 completed。邮箱可为字符串或空值，意图受枚举约束。</p>
</div>
</div>
<p>这是可读的提示模板，和上一页状态机在解码时强制可选集合不是同一层；二者可以配合。仅给格式示例不等于每个输出都通过了类型校验。</p>
</div>
</section>

系统其实构造了一段提示，说明应该怎样回答、有什么细节。还可以和 SGLang 一类的库配合，让模型真按这么写。

<h3 id="choices" tabindex="-1"><time class="recording">1:07:59</time>–1:09:35　如果只想要两个分数，还要生成一段话吗？</h3>

<section class="lecture-slide rag-ppt" id="p157" aria-labelledby="p157-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p157-original" title="英文课件第 157 页 · 固定两类时，直接接一个小头"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p157.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 157：Constrain the Model: Classifiers。固定两类时，直接接一个小头" /></figure>
<span lang="en">Constrain the Model: Classifiers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=157" title="查看英文课件第 157 页（PDF，新标签页）">PPT 157</a><time class="recording">1:07:59</time></div></header>
<div>
<h4 id="p157-title">固定两类时，直接接一个小头</h4>
<p>图从底部的分词及编号，经 DistilBERT 得到表示，再把序列代表位置交给逻辑回归；示例给负面 15%、正面 85%，返回正类 1。这里关心的是类别分数，不是如何把“正面”两个字生成出来。</p>
</div>
</div>
</div>
</section>

**Ryan：** 确切知道要哪几个分数，就可以训练一个分类器。近来大家爱谈 System One 这一叫法。相关公司并没有把实际实现全说出来，我不想猜。这里只拿斯坦福公开介绍的一种方法举例，并不声称它就是那家公司的方案。

<section class="lecture-slide rag-ppt" id="p158" aria-labelledby="p158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p158-original" title="英文课件第 158 页 · 如果每一轮的候选动作都不一样呢？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p158.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 158：System One Models · contrastive state-action。如果每一轮的候选动作都不一样呢？" /></figure>
<span lang="en">System One Models · contrastive state-action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=158" title="查看英文课件第 158 页（PDF，新标签页）">PPT 158</a><time class="recording">1:08:24</time></div></header>
<div>
<h4 id="p158-title">如果每一轮的候选动作都不一样呢？</h4>
<p>左边把状态、动作分别编码，比点积；训练图红色对角线表示配对样本。右上把当前可选动作写成描述并编码。右下用新状态给候选打分：向左 5%、跳 80%、向右跑 15%，所以挑跳跃。</p>
</div>
</div>
<p>固定分类头的一列通常有固定含义；这里可以更换候选描述。给定列表里没有的动作不会因为得分高就自动出现。图示是决策方法，不是该商业产品的逆向结论。</p>
</div>
</section>

画面借了游戏的例子。状态也可以是文本，动作可以是选择题答案、正负情感，或者面前有一列工具却不知道用哪个。把两边都变成向量，点积给你相似程度，最后只在关心的选项里作决定。

<h3 id="tools" tabindex="-1"><time class="recording">1:09:35</time>–1:10:17　工具名写出来，为什么还不够？</h3>

<section class="lecture-slide rag-ppt" id="p159" aria-labelledby="p159-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p159-original" title="英文课件第 159 页 · 颜色分别圈出工具请求和返回内容"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p159.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 159：Example: Tool Calling。颜色分别圈出工具请求和返回内容" /></figure>
<span lang="en">Example: Tool Calling</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=159" title="查看英文课件第 159 页（PDF，新标签页）">PPT 159</a><time class="recording">1:09:35</time></div></header>
<div>
<h4 id="p159-title">颜色分别圈出工具请求和返回内容</h4>
<p>问答例找期刊出版者，计算器把 400 ÷ 1400 约成 0.29，翻译例把西语 tortuga 译作 turtle，检索例补充加州 Brown Act 的说明。各例都要区分送给工具的参数、工具返回的信息和模型后面继续写的文字。</p>
</div>
</div>
<p>400/1400 的精确值是 2/7，约 28.57%，按整数百分比是 29%。模型只写出形似调用的字符串，不是已经跑过计算器的证据。</p>
</div>
</section>

**Ryan：** 这里拿的是 Toolformer 的例子。实际调用工具有很多协议，也有人干脆让模型写出调用命令的代码。重点是调用方得读得出来，否则它怎么知道该找计算器，还是该做搜索？结构化输入输出还有问题吗？好。

## 上下文不是无限的文件夹

<h3 id="context" tabindex="-1"><time class="recording">1:10:17</time>–1:11:30　改好一句提示，和管好十轮交互差在哪儿？</h3>

<section class="lecture-slide rag-ppt" id="p160" aria-labelledby="p160-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p160-original" title="英文课件第 160 页 · 最后一个标题：管理整个输入"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p160.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 160：Context Engineering。最后一个标题：管理整个输入" /></figure>
<span lang="en">Context Engineering</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=160" title="查看英文课件第 160 页（PDF，新标签页）">PPT 160</a><time class="recording">1:10:12</time></div></header>
<div>
<h4 id="p160-title">最后一个标题：管理整个输入</h4>
<p>投影在老师征集上一个问题时已经换页。现在先不问如何强制输出，而问每次采样以前，模型到底拿到哪些 token。</p>
</div>
</div>
</div>
</section>

**Ryan：** 早期 ChatGPT 刚流行时，大家很在乎该怎样措辞，甚至会想，要不要告诉模型答不好就有天大的后果。今天我们手里有那么多能交给它的材料，关键就变成该怎样组织、怎样删减。

<section class="lecture-slide rag-ppt" id="p161" aria-labelledby="p161-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p161-original" title="英文课件第 161 页 · 左边只发一次，右边每轮都在做选择"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p161.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 161：Prompt engineering vs. context engineering。左边只发一次，右边每轮都在做选择" /></figure>
<span lang="en">Prompt engineering vs. context engineering</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=161" title="查看英文课件第 161 页（PDF，新标签页）">PPT 161</a><time class="recording">1:10:20</time></div></header>
<div>
<h4 id="p161-title">左边只发一次，右边每轮都在做选择</h4>
<p>左侧单轮请求把系统提示、用户消息放进窗口，得到助手答复。右侧候选池多了文档、工具、记忆、领域知识和消息历史；中间只截取其中一部分。工具调用带回结果，下轮还要重新选。图下剪刀表示要取舍，而不是规定一律删除最早的消息。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p162" aria-labelledby="p162-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p162-original" title="英文课件第 162 页 · 列出五类可能争抢位置的输入"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p162.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 162：What goes in the context of an agent?。列出五类可能争抢位置的输入" /></figure>
<span lang="en">What goes in the context of an agent?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=162" title="查看英文课件第 162 页（PDF，新标签页）">PPT 162</a><time class="recording">1:11:01</time></div></header>
<div>
<h4 id="p162-title">列出五类可能争抢位置的输入</h4>
<p>系统提示规定当前职责；消息历史包含用户请求与更正；记忆是从别处调回的信息；工具结果是这次观察到的文件或检索内容；附件是另外提供的原始材料。它们的有效期与作用并不相同。</p>
</div>
</div>
</div>
</section>

如果用户会来回对话，你得想保留哪些历史。上周也提过记忆，后面会有一整讲。调用工具取回文件、做完搜索，又该怎么放进来？当然还有附件。那干脆全塞进去不就行了？

<h3 id="oolong" tabindex="-1"><time class="recording">1:11:30</time>–1:12:57　能找到一根针，能把几十份材料各数一遍吗？</h3>

**Ryan：** 一是前面算过，全注意力的交互随长度平方增长，会贵。可就算不计成本，还有上下文退化。看这个例子：这里有好多新闻，问八月和九月哪个月的经济报道更多。不能只把某一句复制出来，要辨认每篇谈什么、是哪一天的，还得数。

<section class="lecture-slide rag-ppt" id="p163" aria-labelledby="p163-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p163-original" title="英文课件第 163 页 · 两种需要跨段累积的题"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p163.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 163：Context Rot · OOLONG。两种需要跨段累积的题" /></figure>
<span lang="en">Context Rot · OOLONG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163" title="查看英文课件第 163 页（PDF，新标签页）">PPT 163</a><time class="recording">1:11:31</time></div></header>
<div>
<h4 id="p163-title">两种需要跨段累积的题</h4>
<p>左图先挑八九月的文章，再判断是否关于经济，九月符合的有 2 篇，八月 1 篇，所以选九月。右图从 12 小时对话里找角色 Jester 施放 Healing Word 的次数：先认出是谁做了动作，再按动作筛，最后计 2 次。</p>
</div>
</div>
<p>只搜到一篇经济新闻或一处咒语，无法说明剩下的材料中没有更多。第二种失败是漏数或重数，即使找到过很多相关内容也会发生。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p164" aria-labelledby="p164-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p164-original" title="英文课件第 164 页 · 黄线是哪一条，纵轴是哪种量？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p164.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 164：OOLONG-synth · OOLONG-real。黄线是哪一条，纵轴是哪种量？" /></figure>
<span lang="en">OOLONG-synth · OOLONG-real</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=164" title="查看英文课件第 164 页（PDF，新标签页）">PPT 164</a><time class="recording">1:12:13</time></div></header>
<div>
<h4 id="p164-title">黄线是哪一条，纵轴是哪种量？</h4>
<p>横轴为上下文长度，左侧合成任务从 8K 起，右侧真实任务从 64K 起，纵轴是 0 到 1 的得分。黄色空心圆为 Gemini 2.5 Pro，左图约从 0.88 降到 256K 的 0.13；右图约从 0.60 到 512K 的 0.30。黑虚线是左图的随机基线。</p>
</div>
</div>
<p>并非每条线都逐点下降，也不是每个模型都画到相同长度。老师口头说“差不多九成、快到满分，后来约一成”是在概括左图，不宜把同一组数安到右图或直接当作所有任务的准确率。</p>
</div>
</section>

上下文越长，这个任务通常越难。看那条黄线，只有少数文档的时候相当好，堆上许多文档以后只剩很低的分数。你就算放得下，也未必想全放。

<section class="lecture-slide rag-ppt" id="p165" aria-labelledby="p165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p165-original" title="英文课件第 165 页 · 第一次作业要自己试什么？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p165.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 165：There is no one way to build the context。第一次作业要自己试什么？" /></figure>
<span lang="en">There is no one way to build the context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=165" title="查看英文课件第 165 页（PDF，新标签页）">PPT 165</a><time class="recording">1:12:45</time></div></header>
<div>
<h4 id="p165-title">第一次作业要自己试什么？</h4>
<p>这里没有给唯一的拼装顺序。作业一要为智能体设计上下文，后面几页是可拿去比较的选择，不是已经证明对所有模型有效的模板。</p>
</div>
</div>
</div>
</section>

<h3 id="harness" tabindex="-1"><time class="recording">1:12:57</time>–1:13:59　工具和资料多一点，一定更有用吗？</h3>

**Ryan：** 第一个建议是别弄得太臃肿。看 Harness Tax 做的对比。Codex、Claude Code 大家可能都认识，Pi 是个开源运行框架，只有读、写、编辑和 Bash 这几件工具。有时这样集中就够了。

<section class="lecture-slide rag-ppt" id="p166" aria-labelledby="p166-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p166-original" title="英文课件第 166 页 · 固定模型后，比较三套运行框架"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p166.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 166：Avoid bloat · Terminal-Bench 2。固定模型后，比较三套运行框架" /></figure>
<span lang="en">Avoid bloat · Terminal-Bench 2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=166" title="查看英文课件第 166 页（PDF，新标签页）">PPT 166</a><time class="recording">1:12:58</time></div></header>
<div>
<h4 id="p166-title">固定模型后，比较三套运行框架</h4>
<p>每组从上到下是 Pi、Codex、Claude Code；左图横轴为每次尝试的美元成本，右图为成功率，绿色轮廓标出较优项。横条旁还画了不确定区间，分数接近时别把点估计排名当显著差异。</p>
</div>
</div>
<p><strong>逐组读数（成本 / 成功率）：</strong>Fable 5 三套分别为 1.08 / 71.1%、0.98 / 72.2%、1.55 / 75.6%；Opus 4.8 为 0.76 / 72.2%、0.85 / 72.2%、0.90 / 68.9%；Sonnet 4.6 为 0.61 / 65.6%、0.55 / 63.3%、0.67 / 62.2%；Haiku 4.5 为 0.25 / 47.8%、0.21 / 31.1%、0.25 / 41.1%。</p>
<p>老师提到长图还有后续模型。就课件可见的四组，Pi 成功率两组领先、一组并列、一组不及 Claude Code。成本冠军也不总是 Pi。整套框架同时改变许多东西，这不是“仅删工具”的因果实验。</p>
</div>
</section>

**Ryan：** 我看到的比较里，除了 Fable，Pi 在这组终端任务上表现最好。你不一定要在上下文里挂一大串工具。记忆和文件也可以检索，需要什么再给什么。下一讲专门讲检索，今天不展开。

<section class="lecture-slide rag-ppt" id="p167" aria-labelledby="p167-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p167-original" title="英文课件第 167 页 · 不是把整个库搬进提示"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p167.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 167：Avoid bloat · retrieval。不是把整个库搬进提示" /></figure>
<span lang="en">Avoid bloat · retrieval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=167" title="查看英文课件第 167 页（PDF，新标签页）">PPT 167</a><time class="recording">1:13:41</time></div></header>
<div>
<h4 id="p167-title">不是把整个库搬进提示</h4>
<p>上路把请求送入嵌入模型、向量库搜索、重排，再把选中的材料送给大模型；下路把原请求也送过去。只给搜到的文件不交代用户想做什么，或只给问题不交材料，都会丢掉一路信息。</p>
</div>
</div>
</div>
</section>

**指定阅读补充：** Rajasekaran 等还区分了预先召回和临时查找。先保留文件路径、版本、查询这类轻量线索，按需再读取原件，可以省窗口，却会多出访问往返，也可能找错入口。两种方法可以混用。

<h3 id="prefix" tabindex="-1"><time class="recording">1:13:59</time>–1:14:45　在开头补一句话，会动到后面哪些缓存？</h3>

<section class="lecture-slide rag-ppt" id="p168" aria-labelledby="p168-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p168-original" title="英文课件第 168 页 · 先记住红蓝点属于哪个前缀"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p168.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 168：Add sequentially。先记住红蓝点属于哪个前缀" /></figure>
<span lang="en">Add sequentially</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168" title="查看英文课件第 168 页（PDF，新标签页）">PPT 168</a><time class="recording">1:13:59</time></div></header>
<div>
<h4 id="p168-title">先记住红蓝点属于哪个前缀</h4>
<p>标题先出现，随后画出四个位置和上方两份缓存。The、class、was、about 分别处在第 1、2、3、4 位。若现有前缀和推理配置不变，尾部追加材料，旧位置与它们能看到的前文保持不变。</p>
</div>
</div>
</div>
</section>

**Ryan：** 还有一件事，多轮对话要考虑按时间顺序追加。有时候直觉会说，接下来要问这份文档，那我把文档塞到整个对话最前头好了。现在看看，这会动到什么。

<section class="lecture-slide rag-ppt" id="p169" aria-labelledby="p169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p169-original" title="英文课件第 169 页 · 为什么原来四项要一起打叉？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p169.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 169：Actually … · Invalidated。为什么原来四项要一起打叉？" /></figure>
<span lang="en">Actually … · Invalidated</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=169" title="查看英文课件第 169 页（PDF，新标签页）">PPT 169</a><time class="recording">1:14:26</time></div></header>
<div>
<h4 id="p169-title">为什么原来四项要一起打叉？</h4>
<p>画面把 Actually 插到 The 之前，原词右移，about 被挤出示意图。先标 KV Cache，再用箭头指出位置表示都变了，1:14:38 红叉落在缓存上。以课堂这套从头精确匹配的缓存为例，共同前缀变成空串。</p>
</div>
</div>
<p>旧词文字虽然没改，但位置和它们能看见的前文都变了。中间插入时，插入点以前仍可能复用；头插的结论不是“任何修改都使整段失效”。是否真命中还要看服务支持、驻留和分块策略。</p>
</div>
</section>

以前是 `The class was about`，现在是 `Actually, the class was about`。先前的位置嵌入都变了，而 KV 又依赖它们。整份旧缓存就不能这样用了。所以尽量顺着时间加。

<h3 id="experiments" tabindex="-1"><time class="recording">1:14:45</time>–1:15:15　怎样判断这番调整真的值得？</h3>

<section class="lecture-slide rag-ppt" id="p170" aria-labelledby="p170-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p170-original" title="英文课件第 170 页 · 同一模型启用工具和禁用工具，曲线差多少？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p170.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 170：Evaluate context choices empirically。同一模型启用工具和禁用工具，曲线差多少？" /></figure>
<span lang="en">Evaluate context choices empirically</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=170" title="查看英文课件第 170 页（PDF，新标签页）">PPT 170</a><time class="recording">1:14:44</time></div></header>
<div>
<h4 id="p170-title">同一模型启用工具和禁用工具，曲线差多少？</h4>
<p>三图横轴为模型参数量（百万），纵轴为相应任务分数。蓝色是 Toolformer，红色是关闭工具，虚线是 GPT-3 水平。靠右大模型处，LAMA 约 29 对 18，数学约 27 对 11，问答约 31 对 27；问答仍低于约 39 的虚线。</p>
</div>
</div>
<p>同一改动在三类任务上收益不同。图的实验是工具开关，没有比较文件格式；后者是讲师接下来提出的另一个可测问题。</p>
</div>
</section>

**Ryan：** 这篇工作比较有、没有工具是出于论文自己的目的。我只想举个实验的例子。你也可能在犹豫上下文要用 Markdown 还是 YAML。把这些选择真正换进去，跑一遍基准，看结果。这就是把它变成一个工程问题。

<h3 id="compaction" tabindex="-1"><time class="recording">1:15:15</time>–1:15:58　压缩掉哪句话，任务的性质就变了？</h3>

<section class="lecture-slide rag-ppt" id="p171" aria-labelledby="p171-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p171-original" title="英文课件第 171 页 · 摘要漏掉了执行前提"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p171.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 171：Compaction。摘要漏掉了执行前提" /></figure>
<span lang="en">Compaction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=171" title="查看英文课件第 171 页（PDF，新标签页）">PPT 171</a><time class="recording">1:15:15</time></div></header>
<div>
<h4 id="p171-title">摘要漏掉了执行前提</h4>
<p>保留过多，很快得再压一次；保留过少，会失去完成任务的关键条件。下方是转述一封收件箱事故的社交帖：原意是先建议、等指示，报道把未经确认的删除与上下文压缩联系起来。它不是一份独立的事故复盘。</p>
</div>
</div>
</div>
</section>

**Ryan：** 等到需要压缩，上下文已经很长了。现在真正要决定的是留下什么。上次 Diyi 提到这个例子，我就放进来了。有人让助手通读收件箱，删信之前必须先和自己确认。一整个收件箱太长，马上触发压缩。偏偏“要先确认”没留下，结果它直接删了邮件。所以得特别当心。

**编者补充：** 不要把同意与否仅寄托在自由文本摘要中。执行方应独立检查当前对象、动作和有效确认；找不到确认就停。课外文章还提出用外部结构化笔记保存未完事项，让子任务只回传需要的结果，这两种办法同样不能替用户授权。

<h3 id="recursive" tabindex="-1"><time class="recording">1:15:58</time>–1:17:25　长材料能留在环境里，由模型自己分批看吗？</h3>

<section class="lecture-slide rag-ppt" id="p172" aria-labelledby="p172-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p172-original" title="英文课件第 172 页 · 大段输入不直接塞给顶层调用"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p172.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 172：Recursive Language Models · prompt as a variable。大段输入不直接塞给顶层调用" /></figure>
<span lang="en">Recursive Language Models · prompt as a variable</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=172" title="查看英文课件第 172 页（PDF，新标签页）">PPT 172</a><time class="recording">1:16:01</time></div></header>
<div>
<h4 id="p172-title">大段输入不直接塞给顶层调用</h4>
<p>左上根任务要找长篇故事里某场灾难前制成的物品。正文作为环境变量，红叉表示没有把全文直接铺到根模型输入。中间先看前 100 个字符，再按章节切开。右侧分别让子调用查找物件或证据，结果回到环境，底部才拼出最后回答。</p>
</div>
</div>
<p>这是幻灯片上的程序交互示意，画面没有切到现场运行的终端。子调用接收的仍是一段提示，因此同一种操作可以继续向下分。分界处的事实、重复计数和子调用代价仍需检查。</p>
</div>
</section>

**Ryan：** 最后一个话题是比较新的递归语言模型。这是另一种避免被迫压缩的思路。把提示本身变成环境的一部分，放进变量里。模型可以要求“我先看前 100 个字符”，也可以按某个标记把它拆开。还有一个模型查询函数，它可以再去调用模型。

> **画面 · 1:16:56–1:16:58**　投影短暂闪出下页的[五根柱子](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p173)，随即[翻回程序图](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p172)。老师转向投影，继续说明子调用把局部结果送回上层。

初始提示一直是那个变量。但截取一段给子智能体以后，那段本身又是提示。于是可以让不同子调用检查上下文的一部分，只返回想要的东西；最后再从这些返回值里取出有关部分组织答案。这就是递归结构。

<section class="lecture-slide rag-ppt" id="p173" aria-labelledby="p173-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p173-original" title="英文课件第 173 页 · 小模型为什么能超过直接跑的大模型？"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p173.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 173：OOLONG trec_coarse · 263k token context。小模型为什么能超过直接跑的大模型？" /></figure>
<span lang="en">OOLONG trec_coarse · 263k token context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=173" title="查看英文课件第 173 页（PDF，新标签页）">PPT 173</a><time class="recording">1:16:57</time></div></header>
<div>
<h4 id="p173-title">小模型为什么能超过直接跑的大模型？</h4>
<p>这是约 263K 上下文的一项任务，纵轴为得分百分比。1:17:12 左右回到此图。从左到右：GPT-5 为 34.2%，GPT-5-mini 为 23.2%，递归的 GPT-5-mini 为 51.1%，不带子调用的 RLM(GPT-5) 为 40.9%，ReAct + GPT-5 + BM25 为 30.7%。</p>
</div>
</div>
<p>mini 改为这一递归方案后相差 27.9 个百分点，也比直接用 GPT-5 高 16.9 个百分点。第四柱与第三柱不仅子调用条件不同，基座也不同；不能用两柱之差隔离子调用贡献。图里没有等成本比较。</p>
</div>
</section>

**Ryan：** 还记得前面看过的 OOLONG 吗？在图上这项比较里，GPT-5-mini 这样做反而拿到了最高的表现，超过直接用 GPT-5。

<h3 id="recap" tabindex="-1"><time class="recording">1:17:25</time>–1:17:53　从下一项的概率走回智能体</h3>

<section class="lecture-slide rag-ppt" id="p174" aria-labelledby="p174-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p174-original" title="英文课件第 174 页 · 五段进度条终于走完"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p174.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 174：Summary。五段进度条终于走完" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=174" title="查看英文课件第 174 页（PDF，新标签页）">PPT 174</a><time class="recording">1:17:25</time></div></header>
<div>
<h4 id="p174-title">五段进度条终于走完</h4>
<p>先用同一条前缀理解生成，再把一层计算拆开，检查训练和推理各做了什么。最后回到模型与环境的连接处。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p175" aria-labelledby="p175-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p175-original" title="英文课件第 175 页 · 把五项连成一次调用"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p175.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 175：Summary · five topics。把五项连成一次调用" /></figure>
<span lang="en">Summary · five topics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=175" title="查看英文课件第 175 页（PDF，新标签页）">PPT 175</a><time class="recording">1:17:28</time></div></header>
<div>
<h4 id="p175-title">把五项连成一次调用</h4>
<p>语言模型给出分布；Transformer 或线性注意力决定怎样读历史；预训练、中训练、后训练和智能体数据改变参数；预填、解码与测试时投入决定本次怎样算；结构化接口和上下文工程决定它接收与交付什么。</p>
</div>
</div>
</div>
</section>

**Ryan：** 希望这堂课帮大家认识了语言模型。以后我们不会再大篇幅讲它里面怎么工作，而是要把它用起来。谢谢大家。

**画面与声音标记**　1:17:39 左右镜头回到讲台，仍是五项总结。英文面板在 1:17:47 标记掌声，随后是工程学院尾标，没有新的讲授。

<section class="lecture-slide rag-ppt" id="p176" aria-labelledby="p176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p176-original" title="英文课件第 176 页 · 仅课件：周三讲检索增强生成"><img src="../../sources/rebuild/lec02/originals/cs329z-02-p176.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 176：See you on Wednesday for RAG!。仅课件：周三讲检索增强生成" /></figure>
<span lang="en">See you on Wednesday for RAG!</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=176" title="查看英文课件第 176 页（PDF，新标签页）">PPT 176</a><span>仅课件</span></div></header>
<div>
<h4 id="p176-title">仅课件：周三讲检索增强生成</h4>
<p>PDF 用这张告别页预告 RAG。录像从总结直接淡到学院片尾；没有给这页配一个虚构的上课时刻。讲师在前面的按需检索段落已口头预告过下一讲。</p>
</div>
</div>
</div>
</section>

## 引用与来源

- Stanford CS329Z，Fall 2026，[9 月 28 日 LLMs for Builders 课表与指定阅读](https://cs329z.stanford.edu/)，[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf)。封面列 Diyi Yang、Michael Ryan、John Yang。Stanford Online、本讲主讲 Michael Ryan，时长据官方视频元数据；正文为独立逐段整理译述，非逐字翻译。页码按物理顺序，秒数用于定位画面，局部投影、动画与声音有先后。

- 指定阅读：Vaswani 等，[Attention Is All You Need](https://arxiv.org/pdf/1706.03762v7)，NeurIPS 2017，§3.1–3.5、式 (1)–(2)、§4 表 1、§6 表 2–3。原论文的双塔和课上手搭的纯解码器分开讲。

- 指定阅读：Katharopoulos、Vyas、Pappas、Fleuret，[Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention](https://proceedings.mlr.press/v119/katharopoulos20a/katharopoulos20a.pdf)，ICML 2020，§3.1–3.3、式 (5)–(12) 和图 1。文中带分母的递推是对课堂演示的补充。

- 指定阅读：Rajasekaran、Dixon、Ryan、Hadfield，[Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)，Anthropic，2025，提示与上下文、按需检索，以及长任务的压缩、结构化笔记和子智能体段。

- 编者核对：John Yang 等，[SWE-smith: Scaling Data for Software Engineering Agents](https://arxiv.org/pdf/2504.21798v1)，2025，第 2 页、§4 表 3；GNU Fortran，[EOSHIFT 函数](https://gcc.gnu.org/onlinedocs/gfortran/EOSHIFT.html)，说明与标准一节。

- 其他实验曲线、模型名与案例按对应课件当时的标注解读，原始图源见各页图脚。课堂和课件未见开放再发布许可；不公开分发原字幕、课件图或录像截图。民间双语版仅作校读，非正式课程入口。
