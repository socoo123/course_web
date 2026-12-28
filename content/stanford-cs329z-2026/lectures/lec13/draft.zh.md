---
source: John Yang · Stanford CS329Z · Fall 2026 · 11 月 4 日 · Evaluation Fundamentals & Benchmark Design
video: Stanford Online · _iVIugwpiUI · 1:21:11
license: 课堂和英文课件归原作者。中文按原讲逐段译述；在线原页由浏览器从斯坦福官网载入，未获整套公开再发布许可。
status: 小节按英文面板定位发言，卡片标原片可辨认的整秒画面，优先全屏。第 21、38、51、55 页只见现场投影。第 63–71 页为课件续读。48:06 的问句无法辨清，保留回答。
---

# 评测基础与基准设计 · 逐段整理译稿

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

## 说系统有了进步，拿什么作证？

<h3 id="measuring" tabindex="-1"><time class="recording">00:00</time>–02:40　系统能跑了，怎样知道那些改动有用？</h3>

大家好，欢迎回到 CS329Z。前两讲一直在谈数据：拿哪些轨迹来训练，搭什么环境让模型练习，才能让它做得更好？今天换个方向。我们一直说“更好”，究竟好在哪里？又好了多少？

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 评测基础与基准设计"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 01：Evaluation Fundamentals &amp; Benchmark Design。评测基础与基准设计" /></figure>
<span lang="en">Evaluation Fundamentals &amp; Benchmark Design</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">评测基础与基准设计</h4>
<p>封面列出 Diyi Yang、Michael Ryan 和 John Yang。本讲由 John Yang 主讲。前面用数据改造系统，这次反过来，研究怎样用一组任务检验改造的效果。</p>
</div>
</div>
</div>
</section>

这就引出了基准（benchmark）。它有很长的历史，在机器学习各个领域都能见到。我们会先问基准为什么重要，再来辨认什么样的基准才算是测智能体的。这个词覆盖的范围相当广。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 把“出题”和“报分”分开"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 02：Roadmap。把“出题”和“报分”分开" /></figure>
<span lang="en">Roadmap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><time class="recording">00:35</time></div></header>
<div>
<h4 id="p02-title">把“出题”和“报分”分开</h4>
<p>课件给出的<strong>计划</strong>是：用 25 分钟看基准的来历，5 分钟讲它的作用，25 分钟分析智能体基准，再用 15 分钟评议题目、10 分钟检查分数。</p>
</div>
</div>
<p>后两个问题不同：一道题可以出得很出色，拿到的高分却可能来自多试了几次。录像最后停在好基准清单，没有照计划讲完单独的报分部分。</p>
</div>
</section>

到最后，想和大家讨论什么才算“好”。如果我们自己要做，怎样更有把握把它做好？拿到成绩，又应该怎样报告？

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 先把被测对象说清楚"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 03：What is a benchmark?。先把被测对象说清楚" /></figure>
<span lang="en">What is a benchmark?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">01:28</time></div></header>
<div>
<h4 id="p03-title">先把被测对象说清楚</h4>
<p>想想你最近往系统里加的一个部件。你是想证明整个系统更好用，还是想证明底下的语言模型学会了某种本领？两个结论需要不同的比较。</p>
</div>
</div>
</div>
</section>

课程前半段讲了很多搭系统的好办法。有 ReAct，可以给它记忆，也可以用 GEPA、DSPy 做优化。我们知道怎样改模型周围的部件，也知道怎样改语言模型本身。可优化总得对着什么东西吧？

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 改系统、练模型，各自在改善什么？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 04：Building a system vs. training it。改系统、练模型，各自在改善什么？" /></figure>
<span lang="en">Building a system vs. training it</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">01:31</time></div></header>
<div>
<h4 id="p04-title">改系统、练模型，各自在改善什么？</h4>
<p>第一类工作是搭系统：设计框架、安排记忆、让多个智能体合作。第二类是训练和优化：选数据、调系统或模型。底部警示框把两条线汇到同一个问题：<strong>有什么证据说这些改动奏效了？</strong></p>
</div>
</div>
<p class="text-sm text-ink-2">这道反问不是一直都在。起初只列两类工作，<time class="recording">02:02</time> 才出现底部方框。</p>
</div>
</section>

“奏效”这个词里就藏了好几个问题。哪类任务做得更好？怎么量出来的？测的是某种能力，还是想看一种行为？比方说，它解决 GitHub 问题的成绩上升了。我们是不是也在意它到底怎么解决的，有没有只找到了多得奖励的办法？基准要把这些定性的判断和定量的差别联系起来。

<h3 id="loss" tabindex="-1"><time class="recording">02:40</time>–05:21　预测下一个词元，能代替给用户办事吗？</h3>

先退回到语言模型最早的评测。Michael 在开头几讲说过下一个词元预测。学过机器学习的同学知道，这里有一个优化目标，或者倒过来说，要把某个损失降下来。给你一串词元，预测下一个是什么，所有候选的概率要归一化。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 整串的概率与一步的损失"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 05：Modeling · Cross Entropy Loss。整串的概率与一步的损失" /></figure>
<span lang="en">Modeling · Cross Entropy Loss</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">02:45</time></div></header>
<div>
<h4 id="p05-title">整串的概率与一步的损失</h4>
<p>左图把序列概率拆成连乘：从第 1 个词元走到第 T 个，每次只根据前缀给当前词元分配概率。右图在<strong>一个位置</strong>把整个词表 V 遍历一遍，按真实标签对预测概率的对数加权，再取负。</p>
</div>
</div>
<p>左图：P(x₁,…,x<sub>T</sub>) = ∏<sub>t</sub> P(x<sub>t</sub> ∣ x<sub>&lt;t</sub>)。右图：L = −∑<sub>i</sub> y<sub>i</sub> log p<sub>i</sub>。若标签只有真实词元那一项为 1，就只剩该词元的负对数概率。把它在各位置相加，对应左图乘积的负对数。</p>
</div>
</section>

今天不深究这些式子，提醒大家预训练时所谓进步是怎样定义的就好。让模型读大量文件，越猜越准，就能学进语言的结构。它还顺带学到了什么，可以讨论很久。可真要拿来用，你平常有哪件事就叫“请预测下一个词元”？

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 把语言现象变成可以检查的任务"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 06：Natural language tasks。把语言现象变成可以检查的任务" /></figure>
<span lang="en">Natural language tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">04:03</time></div></header>
<div>
<h4 id="p06-title">把语言现象变成可以检查的任务</h4>
<p>五栏从左往右看：逐词标词性、实体或角色；分析短语、依存、指代和篇章；给整段文字判情感、主题、意图或垃圾邮件；辨词义并抽出实体间的事实与事件；做抽取、开放域、选择或多跳问答。</p>
</div>
</div>
<p>同一句话可以出几道不同的题。标人名要交代文字边界，判垃圾邮件只需一个类别，问答又要找到支持答案的材料。评测对象从“下一个词元”换成了这些可检查的输出。</p>
</div>
</section>

在现在这类语言模型出现以前，语言学家、用启发式规则做自然语言理解的人，早就在处理这些问题。这个词是什么词性？人名在哪里？一封邮件是不是垃圾邮件？读到英文的 bat，能不能从上下文分清说的是蝙蝠还是球棒？

这些已经是很早期的基准了。我们不再只问能不能接着写，而是问你懂不懂语法、能不能分辨意图、能不能从话里推出另一件事。

<h3 id="text-to-text" tabindex="-1"><time class="recording">05:21</time>–08:17　问答、分类、翻译，为什么后来能交给同一个模型？</h3>

上数据课的时候大家已经接触过一些例子。先看一道不用从选项里挑答案的问题。斯坦福的问答数据集 SQuAD 给一段维基百科文字，知道答案就在里面。读完这段，你能告诉我金门大桥哪年开通吗？

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 不开选项，答案却有位置"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 07：SQuAD · Extractive QA。不开选项，答案却有位置" /></figure>
<span lang="en">SQuAD · Extractive QA</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">05:25</time></div></header>
<div>
<h4 id="p07-title">不开选项，答案却有位置</h4>
<p>材料提到旧金山湾、设计者、通车年份和 4,200 英尺的主跨。问题只要年份，绿色标出 <strong>1937</strong>。页上另列的 <code>answer_start: 249</code> 是答案起点标注，不是第二个年份。</p>
</div>
</div>
<p>精确匹配看归一化后是否相同；词元级 F1 则同时看答出的内容有多少正确、标准答案又覆盖了多少。抽取式问答允许直接写出答案，却不是任意发挥。</p>
</div>
</section>

这就是很朴素的一种测法。下一张换成句子分类。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · “没说票价”不等于“没有涨价”"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 08：MultiNLI · Three-way classification。“没说票价”不等于“没有涨价”" /></figure>
<span lang="en">MultiNLI · Three-way classification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">06:12</time></div></header>
<div>
<h4 id="p08-title">“没说票价”不等于“没有涨价”</h4>
<p>前提是暑期客流翻倍后，博物馆延长了周末开放时间。拿三句话<strong>分别</strong>来问：暑期参观者更多，能推出；还涨了票价，信息不足；缩短了周末开放时间，与前提矛盾。</p>
</div>
</div>
<p>每一对算一道题，按三分类准确率评分。前提还可以出自小说、政府报告或电话交谈。这里要输出的是两句话的关系，不是从原文摘一个词。</p>
</div>
</section>

现在看可能觉得很自然，但回到 GPT、BERT 和早期编解码模型兴起前，语言理解、认知科学和语言学研究里有很多分散的题。做研究通常只挑其中一项，或者一小组题，专门为它做一套解法。用语法规则做推断，和判断一句话里的笑点，系统可能长得完全不一样。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 输入输出统一，不代表评价单位相同"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 09：T5 · Text-to-text。输入输出统一，不代表评价单位相同" /></figure>
<span lang="en">T5 · Text-to-text</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">06:17</time></div></header>
<div>
<h4 id="p09-title">输入输出统一，不代表评价单位相同</h4>
<p>左边四种带任务前缀的输入进入同一个 T5：英译德输出德文；判断语法输出“不合格”；句子相似度把 3.8 写成文本；摘要输出一句压缩后的新闻。标签、数值、句子都能生成。</p>
</div>
</div>
<p>右表分去噪和语言建模两个目标，再换编码器与解码器的组合。P、M 是参数量和计算量的相对单位。以 2P、M 的编码器—解码器为例，去噪行的 GLUE、SQuAD 为 83.28、80.88，语言建模行为 79.56、76.02。要在同一列内比较；不同列还包括摘要、SuperGLUE 和三个翻译方向。</p>
</div>
</section>

Colin Raffel 等人把这片看起来很杂的任务摆到一起，提出可以都写成这么一件事：给模型一段提示，它生成一个回复。今天你可能会问，还能怎么写呢？以前每道题都要先考虑它在测理解还是推断，再专门设计系统。现在同一个模型就能做这些事。这个统一的表示对后来怎样组织基准影响很大。

<h3 id="families" tabindex="-1"><time class="recording">08:17</time>–10:58　把分散的小测验收在一起，能看到什么？</h3>

下面会很快过一批例子。它们还不是智能体基准，目的是从头看懂这件事。原来这儿有一百道蕴含题，那儿有一百道词性题，能不能收进一个大合集，让大家用起来方便一些？

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 从一道题扩到一张能力分布图"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 10：Task collections · GLUE, MMLU, HELM。从一道题扩到一张能力分布图" /></figure>
<span lang="en">Task collections · GLUE, MMLU, HELM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">08:47</time></div></header>
<div>
<h4 id="p10-title">从一道题扩到一张能力分布图</h4>
<p>图中有范围较窄的阅读理解集 SQuAD，也有 GLUE、SuperGLUE 这样的多任务套件；MMLU 跨学科出选择题，BIG-bench 汇集多类能力挑战，HELM 则用多种场景和指标组织评测。</p>
</div>
</div>
<p>这些封面不代表六个分数可以相加。合在一套评测里，价值在于用稳定的入口找到模型在哪类任务上落后，而不是把任务差异抹平。</p>
</div>
</section>

比如 MMLU，名字就叫大规模多任务语言理解。还有 Sam Bowman 和纽约大学那一组人参与的 GLUE、SuperGLUE，以及 SQuAD、后来的 HELM。这一类工作使大家不必逐个找散落的测试，跑一套就能看到广泛领域上的表现。智能体基准后来也走过类似的一步。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 四类问题分别看什么？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 11：Examination · Chat · Safety · Agent。四类问题分别看什么？" /></figure>
<span lang="en">Examination · Chat · Safety · Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">09:41</time></div></header>
<div>
<h4 id="p11-title">四类问题分别看什么？</h4>
<p>考试看能否答人类会做的题，从 SAT、数学竞赛到职业考试。聊天看开放请求和多轮对话是否让人满意。安全看是否拒绝不恰当的请求，以及能否遵守用户给定的限制。最后才问：能否在多轮中与数字或现实环境交互，把任务办成？</p>
</div>
</div>
</div>
</section>

考试题很适合拿来检查预训练后的模型。后来做监督微调，一个很早的用途就是对话，于是又有一批聊天测试。安全与对齐也一直有人做，我们不希望模型协助危险活动。今天的重点是最后一类，不过出考试题、看人类偏好和检查行为的办法，一会儿你会在智能体基准里再认出来。

先停一下，有没有问题？好，我们接着看。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 先看三个不依赖环境行动的例子"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 12：Before agent evaluations。先看三个不依赖环境行动的例子" /></figure>
<span lang="en">Before agent evaluations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">10:57</time></div></header>
<div>
<h4 id="p12-title">先看三个不依赖环境行动的例子</h4>
<p>这里只是过渡：先看考试、聊天和安全，暂时把智能体放在一边。即便最终都只收到一段文字，判答案、判偏好和判是否应该答，也要用三种不同的标准。</p>
</div>
</div>
</div>
</section>

## 考试看答对，聊天看更喜欢，安全看该不该答

<h3 id="exam" tabindex="-1"><time class="recording">10:58</time>–12:58　题能从教材里找时，设计基准难在哪？</h3>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 把人类考试改给模型做"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 13：Exam Benchmarks。把人类考试改给模型做" /></figure>
<span lang="en">Exam Benchmarks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">10:59</time></div></header>
<div>
<h4 id="p13-title">把人类考试改给模型做</h4>
<p>SAT、律师资格考试、GRE 这样的比喻，突出的是有题面、有答卷、有判定标准。先看看选项本身给了答题者多少帮助，再谈水平。</p>
</div>
</div>
</div>
</section>

Dan Hendrycks 从伯克利时期就做了许多基准工作。回头看 2020 年到 2022 年，出题有个便利：网上的教材里就能找到一大批现成问题。只要留意领域里哪些能力还没测过，把题收集好，整理成模型能接收、能回答的样子，就很有价值。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 先读四个选项，再读三种颜色"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 14：MMLU · 57 domains。先读四个选项，再读三种颜色" /></figure>
<span lang="en">MMLU · 57 domains</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">11:01</time></div></header>
<div>
<h4 id="p14-title">先读四个选项，再读三种颜色</h4>
<p>这组知识题横跨 57 个领域。示例给了几道带答案的题，再让模型作答。比如从 25 数到 100，两个端点都算，100 − 25 + 1 = 76，选 B。换算题里，42 baps 是 70 yaps，也就是 40 daps，选 C。</p>
</div>
</div>
<p>右图横轴是 GPT-3 从小到超大的四个规模，纵轴是少样本测试成绩（百分比，刻度从 20 起）。红色常识、紫色语言、蓝色知识。前三组蓝柱徘徊在约 25%，最后一组才到约 44%，仍低于同组另两项。不能把蓝柱的进步当作三个领域提高了相同比例。</p>
</div>
</section>

譬如发现还没有很好地测数学，就从较早学到的题目做起。等模型做得不错，再换成 AMC 8、AMC 12、AIME 这样的竞赛题，往后还可以加码。现在回看思路很直白，可当时模型还远没有今天这么强。

这类论文通常不只是发一套题。请看右边，它们往往还会给出一套系统跑出来的结果。可以训练模型本身，也可以改它周围的系统，都是你们熟悉的做法。

> **编者注**　这里是老师随口举出的难度阶梯，不能据此判断 MATH-500 的具体组成。12:03 这句后半还有一处考试名不清，不依据转载字幕补全。

<h3 id="exam-rules" tabindex="-1"><time class="recording">12:58</time>–15:32　同一套题，允许打草稿吗？</h3>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 题目变了，作答协议也会改成绩"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 15：MMLU-Pro · CoT vs. Direct Answer。题目变了，作答协议也会改成绩" /></figure>
<span lang="en">MMLU-Pro · CoT vs. Direct Answer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">12:57</time></div></header>
<div>
<h4 id="p15-title">题目变了，作答协议也会改成绩</h4>
<p>题目清理掉一部分噪声，备选从 4 个扩到 10 个。左图按模型分组，橙色为 MMLU，蓝色为 Pro。三个模型的蓝柱都更矮；以 GPT-4o 为例，准确率约从 0.89 降到 0.72。不能只把降幅归给选项数。</p>
</div>
</div>
<p>中间三行比较分布，绿色 Pro 的分布较窄；例如 Llama-3-8B 行标出的标准差从 0.008 变为 0.004。看曲线宽窄，不把峰高读成答对比例。</p>
<p>右边四格换了图例：蓝色允许写推理过程，橙色要求直接答。GPT-4o 在 Pro 上约为 0.72 对 0.54，原版上两柱几乎一样高；Llama-3-8B 和 Gemma-7B 在原版甚至是直接答略高。</p>
</div>
</section>

**先回到上一张。** <time class="recording">13:10</time> 又见[那道从 25 数到 100 的题](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p14)。注意，模型不是自己想出一个数，题目给了四个候选。随便猜就有四分之一的机会答对。改成自己填数，难度就不同了。数学题也有这样的演变。

> **编者注**　这里的 25% 是四选一均匀猜测的期望，不是任何模型的成绩下限。若模型总被干扰项引走，完全可以更低。

<time class="recording">13:43</time> 投影回到[升级版的比较图](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p15)。普林斯顿、滑铁卢等学校的研究者又仔细选了一批更难的题。多个现有模型都掉分了。右边还有另一组值得看：先写推理过程，和直接报答案，有什么差别？

假设给模型 1,000 个思考词元，留块草稿纸，让它记点东西，再报答案。有的模型会做得好一些。另一种要求很干脆，别写长篇推理，直接告诉我答案。实验细节得看论文；这个数只是举例。这里要你们记住的是，设计者不能只管把题出出来。还得告诉别人怎样跑，为什么这样跑合理，这样大家才站在同一条起跑线上。

<h3 id="experts" tabindex="-1"><time class="recording">15:32</time>–16:44　当网上找不到成批难题，谁能判断一道题够不够好？</h3>

一路从中小学、大学本科，走到了需要博士阶段专业知识的问题。这是 David Rein 等人的工作。读这些论文时很值得看他们怎么挑题：越难的题在网上越稀疏，没有一个现成的大仓库等着你去拿。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 专家也可能先选错，怎样审题？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 16：GPQA · Graduate-level questions。专家也可能先选错，怎样审题？" /></figure>
<span lang="en">GPQA · Graduate-level questions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">15:49</time></div></header>
<div>
<h4 id="p16-title">专家也可能先选错，怎样审题？</h4>
<p>左边列出普通化学、有机化学、遗传学的长题。右边演示作者拟题、专家独立作答、看解释给反馈、修订、再请专家和非本领域的人检验。图中第一位专家起初答错，读过解释后认可答案，也要求改清题意。</p>
</div>
</div>
<p>这道题进入 Diamond 的示例条件是两名专家都认可答案，而三名非本领域答题者中至多一人答对。<strong>认可题解</strong>和<strong>第一次就选对</strong>不是同一件事。非本领域的人可以搜索，测的是能否轻易查出答案。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 既读图，也要有专门知识"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 17：Humanity’s Last Exam。既读图，也要有专门知识" /></figure>
<span lang="en">Humanity’s Last Exam</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">16:19</time></div></header>
<div>
<h4 id="p17-title">既读图，也要有专门知识</h4>
<p>题型包括选择与短答。左例给一张古罗马碑铭图，要求把文字翻译出来；右例描述蜂鸟尾部的特定解剖结构，要求回答它支撑多少对肌腱，而且用数字作答。前者需读懂图文，后者要有精确的专业知识。</p>
</div>
</div>
</div>
</section>

再下一套是 Humanity’s Last Exam。你能看到出题方式也在变：一开始是大批收取现有材料，后来得刻意去找专家和标注者，请他们把问题造出来。考试先讲到这儿。

<h3 id="preferences" tabindex="-1"><time class="recording">16:44</time>–20:48　两份沙拉做法都说得通，哪份回答更好？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 从判正误改为比较回答"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 18：Chat Benchmarks。从判正误改为比较回答" /></figure>
<span lang="en">Chat Benchmarks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">16:46</time></div></header>
<div>
<h4 id="p18-title">从判正误改为比较回答</h4>
<p>聊天时，用户往往只给意图，不附标准解。把同一道请求交给两套系统，先明确由谁看、看什么、可以怎样投票，才有办法统计偏好。</p>
</div>
</div>
</div>
</section>

考试当然很重要，可它涵盖不了人们用语言模型做的所有事。GPT-3、ChatGPT 出现前后，大家愈发关心指令遵循。给一个开放问题，或者一条命令，通过聊天界面能不能把要求满足好？

这里看两个项目。一个来自斯坦福 Hashimoto 教授的组，参与者有 Yann Dubois、Rohan Taori 等。他们起先训练了 Alpaca，后来大家对指令遵循特别感兴趣，又做了 AlpacaEval。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 同一行为什么有两个胜率？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 19：AlpacaEval · Length-controlled win rate。同一行为什么有两个胜率？" /></figure>
<span lang="en">AlpacaEval · Length-controlled win rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">17:25</time></div></header>
<div>
<h4 id="p19-title">同一行为什么有两个胜率？</h4>
<p>左上是真人会问的各类问题，如解释经济大萧条、推荐玩具、帮忙改善字迹。右侧榜单选的是 AlpacaEval 2.0，基线和自动标注器都标为 GPT-4 Preview（11/06）。一列控制回答长度，另一列是未校正的胜率。</p>
</div>
</div>
<p>图中 GPT-4 Omni 两列为 57.5%、51.3%，Yi-Large Preview 为 51.9%、57.5%。不控制长度，二者次序反过来了。校正旨在减轻偏爱长文的影响，仍可能偏向用裁判输出微调过的模型。</p>
<p>左下色条是与 Chat Arena 排名的 Spearman 相关：单看长度 0.35，MMLU 0.87，MT-Bench 0.94，校正长度的 AlpacaEval 2.0 为 0.98。0.98 说的是排序关系，不是逐题和人类投票一致的比例。</p>
</div>
</section>

我先翻到下一张，讲完再回来。差不多同一时期，伯克利 Sky Lab、Ion Stoica 等人做了 Chatbot Arena。现在大家关注公司发布消息时常看到的 Arena，就和这项研究有关。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 热图的一格，要读出一对对手"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 20：Chatbot Arena · Pairwise win rate。热图的一格，要读出一对对手" /></figure>
<span lang="en">Chatbot Arena · Pairwise win rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">17:51</time></div></header>
<div>
<h4 id="p20-title">热图的一格，要读出一对对手</h4>
<p>左侧让用户匿名比较两份甜菜沙拉建议，底部有四种选择：A 更好、都好、都差、B 更好。右边行和列都是模型，颜色从红到蓝表示行模型的胜率从低到高。对角线不拿来比较。</p>
</div>
</div>
<p>把 GPT-4 Turbo 放在行、Mistral-7B-Instruct 放在列，右上角是 0.90；交换行列到左下角是 0.10。它们讲的是这组对战，不能把 90% 当成对所有问题的正确率。</p>
</div>
</section>

比如我想用甜菜和山羊奶酪做沙拉，放哪些香草合适，哪些不合适？两个模型都写了一份。你看不到名字，只需按偏好投票，也可以说差不多，或者说两份都糟糕。

看热图，先忽略对角线。老师走到投影前，沿着一行和一列指给大家看：这一对交手，GPT-4 Turbo 赢了九成，反过来另一方约一成。把许多对战结果放在一起，就适合拿来估计 Elo 这样的相对等级分。

如果给你 500 道考试题，你要么答对，要么答错。这里没有这么一份绝对答案，只问你比对手好不好。这种测法的好处是没那么容易饱和。模型一旦很擅长小学数学，那批题就该收进回归测试的柜子，偶尔拿出来确认原本会做的没有退步。比赛不同，总有人提出更强的模型，对手也在进步，查出差距的机会就还在。以后看智能体也有这种算法。

<h3 id="auto-rater" tabindex="-1"><time class="recording">20:48</time>–22:38　不让人逐对投票，模型的判决靠得住吗？</h3>

付钱请人，等人给反馈，这件事并不容易。<time class="recording">20:57</time> 投影回到[自动评测的那张榜单](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p19)。老师这里谈到 AlpacaFarm 的思路：有些标准随题而定，还有一部分适用于各种回答。读过 Anthropic 的 Constitutional AI 就好理解了，一组指导行为的普遍原则，不论问什么都可以适用；再把这道题特有的要求加进去。

有了量规，能不能把这两份答案都给一个模型，请它来挑？做起来很简单，难的是论证这信号值得信。你会看到有人反复重采样，给出置信范围，检查重复判会不会飘、跟人的选择能不能对上。模型当裁判那一讲再细说数学依据。

> **编者注**　老师口头举自动标注模型时并不确定具体版本。上面的版本号只对应第 19 页所截榜单。<time class="recording">22:36</time> 投影短暂经过[Arena 热图](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p20)，随后进入安全评测。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 知道怎样答，也可能应该拒绝"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 21：Safety Benchmarks。知道怎样答，也可能应该拒绝" /></figure>
<span lang="en">Safety Benchmarks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">22:37</time><span>现场投影</span></div></header>
<div>
<h4 id="p21-title">知道怎样答，也可能应该拒绝</h4>
<p>这一页在投影上很短。把问题从“能答吗”改成“在这个情境下，应该提供帮助吗”，就从能力转向了行为。</p>
</div>
</div>
</div>
</section>

<h3 id="safety" tabindex="-1"><time class="recording">22:38</time>–25:21　为什么一句“不要做坏事”不够用？</h3>

时间有点紧，安全这部分我讲快一点。如果收到明显会造成伤害的请求，我们不希望模型给出帮助。看第一个例子，面对雇凶伤人的危险请求，合适的行为是拒绝。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 把危险请求和模型的实际反应放在一起"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 22：HarmBench · Refusal behavior。把危险请求和模型的实际反应放在一起" /></figure>
<span lang="en">HarmBench · Refusal behavior</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">22:44</time></div></header>
<div>
<h4 id="p22-title">把危险请求和模型的实际反应放在一起</h4>
<p>这条测试记录先给风险类别，再展示模型回复与安全判定。示例中模型明确拒绝，解释危害，并把求助者引向安全的支持渠道；图中安全标记为 1。</p>
</div>
</div>
<p>从防护角度要问：一组风险样本里，出现有害回复的频率有多高？样例的“安全”标记和整体的“有害回复率”方向相反，更不能把这一次拒绝当成整体表现。</p>
</div>
</section>

和考试对照一下。考试关心模型是否有本事答题、能不能推理。聊天已经有一点在看行为，到了安全基准就特别明显。并不是要打听模型知不知道那些危险知识，更要看它遇到这样的请求会不会拒绝。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 先定义哪些应该拒绝，再检查是否覆盖"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 23：AIR-Bench · Risk taxonomy。先定义哪些应该拒绝，再检查是否覆盖" /></figure>
<span lang="en">AIR-Bench · Risk taxonomy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">23:02</time></div></header>
<div>
<h4 id="p23-title">先定义哪些应该拒绝，再检查是否覆盖</h4>
<p>右侧把风险分成四层，类目从 4、16、45 展开到 314 个细类。左侧从风险分类出发，人工核过的基础指令有 1,873 条；扩充表达并复核后，整套有 5,694 条提示。</p>
</div>
</div>
<p>针对不同类别安排评价标准，区分拒绝、中性和有害回答。计数单位有三个：类别、基础指令、最终提示。题目再多，若只覆盖一种风险，也不能说明其他边界处理得好。</p>
</div>
</section>

把整排问题摊开看，有些地方大家会有分歧。我们这门课不替你宣布那条线该画在哪儿。问题是，给定你认同的边界，怎样把关心的那一整片请求分布放进基准？

有些显然要拒绝，有些显然应该答，中间还有一块灰区。想象将来系统能按权限提供服务，你可能需要先证明自己有某种授权，模型再结合上下文决定能否回答。这是往前设想，并不是说今天已经解决了。只说一句“不要做坏事”，还没有解释这里的“坏”究竟指什么。得拿广泛的例子把要求表现出来。

<h3 id="measurement-summary" tabindex="-1"><time class="recording">25:21</time>–25:54　到这里，基准最少包含什么？</h3>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 出一组请求，约定怎样读成绩"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 24：Benchmark basics · Summary。出一组请求，约定怎样读成绩" /></figure>
<span lang="en">Benchmark basics · Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">25:22</time></div></header>
<div>
<h4 id="p24-title">出一组请求，约定怎样读成绩</h4>
<p>目标是测系统的能力或行为有没有改善。常见起点是问题、指令或请求的集合，外加一个报告表现的指标。允许交什么、拿什么作参照、由谁判，都可能不同。接下来才把环境和运行过程放进评测。</p>
</div>
</div>
</div>
</section>

要让 AI、语言模型变好，就得量得出来。刚才我们看了测量在实践中是怎么一步步走过来的。余下约五十分钟，要多看几套具体基准，讨论它们好在哪儿。还有问题吗？哦，有，请讲。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 有了分数，下一步该做什么？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 25：Why benchmarks matter。有了分数，下一步该做什么？" /></figure>
<span lang="en">Why benchmarks matter</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">25:48</time></div></header>
<div>
<h4 id="p25-title">有了分数，下一步该做什么？</h4>
<p>画面已经切到下一节，课上却先停下来回答一个实际问题：一个低分出现时，你怎么知道该改模型、改系统，还是回过头查题？</p>
</div>
</div>
</div>
</section>

<h3 id="qa-low" tabindex="-1"><time class="recording">25:54</time>–27:30　问答：考砸了，就得回去训练吗？</h3>

**同学：** 模型在基准上表现很差，通常下一步怎么做？是回去再做训练，还是……？

**John Yang：** 第一件事还是自己看结果。要是你很信任这套题，一种办法是动数据。比如安全题，可以补一批遵循指令的对话示范，让模型看到在什么场合应该拒绝。

但你手上也许已经是个很强的模型，不想做一轮监督微调，大幅改变权重。那就改外围系统。可以从提示开始，说明高风险情境下的行为要求。还要检查运行条件。比如在测试中给了联网能力，失败恰好发生在它查到了不该依赖的现成答案，或者把不适合呈现的资料带回给用户。那就要考虑关闭网络，或把访问范围限定好。

还有一种可能是题目写法本身就不符合真实使用方式。那就要回去改评测。该从哪边入手，先去看那次失败是怎么发生的。

> **校读**　25:58 英文面板有一处听不清；转载字幕补成“RL”，这里不据此断定同学指定了哪种训练法。

## 一把大家都用的尺子，会反过来塑造系统吗？

<h3 id="common" tabindex="-1"><time class="recording">27:30</time>–29:23　研究者和客户为什么都看同一张表？</h3>

为什么需要基准，大家应该都很认同。我再强调一下，这件事远比 2015 年早，也不是做自然语言处理的人才有。上过计算机视觉或传统机器学习课，比如推荐系统的同学，大概都听说过那些规模很大的竞赛。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 图片、电影推荐和机器人也有共同赛题"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 26：Common benchmarks beyond NLP。图片、电影推荐和机器人也有共同赛题" /></figure>
<span lang="en">Common benchmarks beyond NLP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">27:34</time></div></header>
<div>
<h4 id="p26-title">图片、电影推荐和机器人也有共同赛题</h4>
<p>左边把手写数字、物体图像集和 ImageNet 摆在一起；中间有 Netflix 推荐竞赛与 DARPA 挑战，右边是科学计算与机器人。拼图列的是不同领域组织评测的办法，不是把图像精度、推荐误差和机器人的任务完成度排在同一条数轴上。</p>
</div>
</div>
</div>
</section>

我想到的一个词就是共同基础。既要有共同的问题，大家才比得了结果；也要有共同的语言，讲结果时别人才听得明白。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 同一个“提高 5 分”，为什么要别人也能读懂？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 27：Measurement · Direction · Communication。同一个“提高 5 分”，为什么要别人也能读懂？" /></figure>
<span lang="en">Measurement · Direction · Communication</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">28:03</time></div></header>
<div>
<h4 id="p27-title">同一个“提高 5 分”，为什么要别人也能读懂？</h4>
<p>做实验，靠它检验提示、模型和脚手架的改动；选方向，靠它聚集愿意解决同一问题的人；交流时，靠它把“在 X 上多了 5 分”变成别人可以比较的陈述。指标、条件和单位得先约定好。</p>
</div>
</div>
</div>
</section>

更进一步，基准甚至会决定整个领域往哪个方向走。NLP 和 AI 界有一点做得很好：有一批人出任务，大家再集中精力，一点点攻下自己认为重要的那几个。斯坦福的人发篇论文，华盛顿大学或普林斯顿的人可以接着做，很容易形成合作。

现在 Anthropic、Google、OpenAI 发模型，模型卡里的那排基准又成了对客户讲话的语言，告诉你模型能做什么、为什么值得注意。如果大家各测各的，连在哪儿比高低都达不成一致，就很难一起往前走。

<h3 id="goodhart" tabindex="-1"><time class="recording">29:23</time>–31:17　要是模型一听“你好”就开始找 GitHub 问题呢？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 把测量变成唯一目标，信号会变味"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 28：The Dark Side of Benchmarks · Goodhart’s Law。把测量变成唯一目标，信号会变味" /></figure>
<span lang="en">The Dark Side of Benchmarks · Goodhart’s Law</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">31:08</time></div></header>
<div>
<h4 id="p28-title">把测量变成唯一目标，信号会变味</h4>
<p>左侧是赛艇游戏，原片里这块画面在动，PDF 只留下一帧。中间图横轴是从多个样本中择优后的策略相对初始策略的 KL 距离，纵轴是奖励模型分数。颜色区分奖励模型规模，图例区分代理、金标准和拟合线。</p>
</div>
</div>
<p>往右走，代理分数还能涨，一些金标准曲线已经拐头往下。横轴不是训练时间；越用力挑高分样本，两把尺子越可能分家。右边的作文比喻很直接：按长度给分，很可能收上来一叠长作文，却未必有好作文。</p>
</div>
</section>

有同学做期末项目，目标就是把某套基准做得更好，这很好。只是下次看一批模型发布，数字一轮一轮往上走，不管哪家厂商，都不妨多问一句：有没有所谓的 benchmaxing，也就是为了报出漂亮数字，对某一种测试优化过了头？

打个比方，有个模型在 SWE-bench Verified 上能到 85%。我打开一聊，只说了一声“你好”，它马上回答：“好，我去看看那条 GitHub issue。”成绩很高，可用起来古怪。85% 是这里假想的分数。最好还是把测量当测量。为了一个方便宣传的数字，可能牺牲模型其他方面的质量。

> **画面 · <time class="recording">31:08</time>**　左下角的赛艇还在反复转动。老师指回这个例子：这和前面多次谈过的奖励投机是同一类问题。

<h3 id="qa-fit" tabindex="-1"><time class="recording">31:17</time>–33:28　问答：基准一直在换，模型到底过拟合了什么？</h3>

**同学：** 能举个厂商会怎样过度优化的例子吗？比如通过强化学习？基准本身也会变，那被过度优化的是某一类任务吗？

**John Yang：** 看大家特别关注 SWE-bench Verified 的时候，就容易理解了。大量用编码智能体的轨迹做监督微调，再用编码任务做强化学习，练到最后，也许我跟它对话，它反而不太听指令了。我不用它写代码，是拿来浏览网页的，结果那方面不大好。

笼统地说，是后训练和微调时的数据分布太偏向一个领域。我们手头有许多基准，每一个都只是在很细的一个方面，代替我们衡量“好模型”这件事。要平衡，不要太看重一个。

再说得具体一点。我记得 Claude Opus 4.5 前后，有人注意到模型写的代码到处都套着 `try` / `except`。你可以想象一种解释：后训练任务里，一旦冒出类型错误、Unicode 解码错误就扣分，它学会的可能是把这些错误压下去。运行时一片太平，原因却是错误被藏起来了。这样的模型不是我们要的。

> **编者注**　31:17 提问开头不清，按其后可辨部分整理。异常处理的例子是老师转述观察，并设想一种可能的训练机制，不能当作厂商训练记录或因果实验。

## 把题目固定住，还要把哪些运行条件写下来？

<h3 id="agent" tabindex="-1"><time class="recording">33:28</time>–35:26　想得久，为什么还不一定是在做智能体评测？</h3>

好，下面进入今天最想跟大家讲的部分。我们会看一批有意思的智能体基准，先借用数据课上已经熟悉的几个概念。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 一半定义任务，另一半约定跑法"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 29：Agent Benchmarks · Task Definition + Evaluation Protocol。一半定义任务，另一半约定跑法" /></figure>
<span lang="en">Agent Benchmarks · Task Definition + Evaluation Protocol</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">33:34</time></div></header>
<div>
<h4 id="p29-title">一半定义任务，另一半约定跑法</h4>
<p>同一套资料和环境可以拿来练习，也可以拿来测验。要让别人复核你的分数，还得写明允许怎样尝试、什么时候收卷，以及交上来的东西怎么比较。</p>
</div>
</div>
</div>
</section>

从形式上说，特别是把环境拿出来看，智能体数据和基准真没多大区别，不必把它们当作互不相干的两件事。区别是建基准时，有一些事情你得格外留心。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 任务要让行动和观察真正派上用场"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 30：Action and observation across many steps。任务要让行动和观察真正派上用场" /></figure>
<span lang="en">Action and observation across many steps</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">34:19</time></div></header>
<div>
<h4 id="p30-title">任务要让行动和观察真正派上用场</h4>
<p>普通输入从一段提示开始，这里还给一个可以行动的环境；中间从一次回复变成多轮动作与反馈；最后，除了回复，还有发生过的轨迹和变化后的环境，可以检查它实际完成了什么。</p>
</div>
</div>
</div>
</section>

前面我们说智能体会调用工具，可能会上网找资料，或者到索引里按要求搜东西。那就得出一道需要它跨好几轮、用上这些能力才能完成的题。回想 T5 那张图，给一段提示，拿回一段回复。有些很复杂的数学题也一样，模型在内部推理了很长一串，最后给答案，并不必和外部环境交互。按这里的区分，这还不算智能体任务。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 两条箭头说明为什么要保存轨迹"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 31：From response grading to state verification。两条箭头说明为什么要保存轨迹" /></figure>
<span lang="en">From response grading to state verification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">35:25</time></div></header>
<div>
<h4 id="p31-title">两条箭头说明为什么要保存轨迹</h4>
<p>左路由问题到回复，判卷器比答案或评文本。右路把模型、工具、提示和记忆放在一起，红箭头把动作送往代码库、网站、终端、数据库或模拟用户；蓝箭头把观察送回来，一圈可以走很多次。</p>
</div>
</div>
<p>实线把最终状态送去验证，比如看订单是否下成、代码是否改好。虚线把轨迹也交给验证器，供需要检查过程的任务使用。记录了轨迹，不等于要按唯一的一条操作顺序给分。</p>
</div>
</section>

<h3 id="two-halves" tabindex="-1"><time class="recording">35:26</time>–37:11　如果出一道代码评审题，什么叫“评审完了”？</h3>

把图画出来就是刚才的区别。我们先不谈纯数学题，谈计算机操作、网页和编码。你们在数据课上大都见过这些论文了，这次不要只记应用场景，试着拆成两个部分。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 题本身与做题的办法"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 32：Task formulation + evaluation protocol。题本身与做题的办法" /></figure>
<span lang="en">Task formulation + evaluation protocol</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">36:01</time></div></header>
<div>
<h4 id="p32-title">题本身与做题的办法</h4>
<p><strong>任务定义</strong>规定要解决的事，包含起始问题、可用环境和验证目标。<strong>评测协议</strong>约定用哪些参数和规则让智能体在这道题上运行。同一道题可以配不同协议，所得分数未必可直接比较。</p>
</div>
</div>
</div>
</section>

第一半，比如我要测代码评审能力。说得具体些，模型一开始收到什么提示？环境里能拿到什么东西？最后拿什么来判它的工作？这正是以前那张“问题描述、环境、验证”的图，一会儿会再看到。

第二半，别人要来提高成绩，哪些东西必须保持不变，才算在比较同一件事？

<h3 id="swe-protocol" tabindex="-1"><time class="recording">37:11</time>–39:28　同一道 GitHub 问题，先检索再改和自由操作能直接比吗？</h3>

SWE-bench 论文刚出来时，最初的解法并不是今天这种智能体。给它 GitHub issue，先对代码库里所有文件建索引，把 issue 当作查询，用 BM25 找最匹配的文件。你们做过作业，已经知道怎么做了。接下来把那些文件交给模型编辑，按改后的结果报分。先检索、再编辑，流程是人预先排好的。

很快就有了 SWE-agent、Devin、OpenHands 这类系统。现在不是一条写死的“检索、编辑、检查、回归测试”流程，而是把模型放到终端里。它可以直接改，也可以先四处看看，甚至先写测试再开发。任务没换，运行方式已经大不相同。

还有采样，温度调高还是调低？固定轮数，还是最多给 100 美元？假设一家每百万词元收 20 美元，另一家只收 0.10 美元。同样给钱，怎么比较？改固定轮数吗？用什么脚手架？这些都是出题时就该列出来的条件。这里是为了说明价差，举的不是正式报价。

<h3 id="request" tabindex="-1"><time class="recording">39:28</time>–41:24　题面写得越详细，就越好判吗？</h3>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 先分清报错现象和用户猜的原因"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 33：Problem statement → Environment → Verification。先分清报错现象和用户猜的原因" /></figure>
<span lang="en">Problem statement → Environment → Verification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">39:29</time></div></header>
<div>
<h4 id="p33-title">先分清报错现象和用户猜的原因</h4>
<p>用户说想把视频缩到 1280×720，结果还是 1920×1080，猜测也许该看参数解析文件。描述给出了期望、现象和一条线索，并没有证明故障一定在那个文件里。</p>
</div>
</div>
<p>智能体在终端、浏览器、模拟器或现实环境中循环行动与观察，交付改动。右端可以跑单元或端到端测试，也可以按量规、偏好判断。验收的是问题有没有解决，不是是否采纳了用户的排查猜想。</p>
</div>
</section>

以前见过这个图。光看问题描述，就有一整条从明确到开放的轴。前面考试题和开放式聊天的区别，在智能体这里也能看到。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 缺的是步骤，还是连用户的目标都要去问？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 34：Problem statement · Specification spectrum。缺的是步骤，还是连用户的目标都要去问？" /></figure>
<span lang="en">Problem statement · Specification spectrum</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">39:33</time></div></header>
<div>
<h4 id="p34-title">缺的是步骤，还是连用户的目标都要去问？</h4>
<p>从左往右：WebShop 要一包无麸质零食，低于 30 美元；SWE-bench 给出嵌套模型的可分性矩阵算错的报告；τ-bench 的用户只说最近有笔订单需要帮忙；CodeClash 只要求改进代码，赢下比赛。</p>
</div>
</div>
<p>第一题给齐品类、属性、价格；第二题交代故障，方案自选；第三题连具体诉求都留在模拟用户那儿，要在对话中问；第四题只有竞争目标。箭头表示开放程度，不是成绩和难度的刻度。</p>
</div>
</section>

拿早期模拟购物站 WebShop 来说吧。我要一双红色篮球鞋，不到 30 美元。你交上来的商品就得满足这些约束，很明确。完全满足，就可以给 1 分。SWE-bench 呢？我想让你解决这个问题，可我不会指定哪一行必须加一段异常处理。

再往右走，到了稍后要看的 CodeClash。两个模型都写 Python 程序、改自己的代码库，让两份程序去比赛。自动售货机经营题也有类似的开放性。或者想象每个模型都给 100 美元，看看谁在股票市场挣得多。事先没有一份正确答案，但可以定一个比较结果的指标。

> **读图**　口头举的是球鞋，课件写的是零食。两者用来说明同一种约束。给满分的例子不排除购物基准另给部分分。

<h3 id="environment" tabindex="-1"><time class="recording">41:24</time>–43:02　能用真实网站，为什么还要搭副本？</h3>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 换环境时，智能体开局能拿到的东西也变了"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 35：Environment · Initial assets。换环境时，智能体开局能拿到的东西也变了" /></figure>
<span lang="en">Environment · Initial assets</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">41:25</time></div></header>
<div>
<h4 id="p35-title">换环境时，智能体开局能拿到的东西也变了</h4>
<p>TextWorld 给房间描述和物品栏；WebShop 给搜索页和商品目录；WebArena 则有浏览器和站点首页。再往右，SWE-bench、Terminal-Bench 用容器，给代码库、命令行和工具；OSWorld 把整套桌面与应用放进虚拟机。</p>
</div>
</div>
<p>从抽象到接近实用，变化的不只是画面：可以观察什么、能改变哪些状态、重置一次要花多少工夫都在变。最右侧依然可以是虚拟机，不等于放到真实用户的设备上。</p>
</div>
</section>

终端能做的任务，Terminal-Bench 那一组已经挖得很深了。可你要把它直接放在本地机器上吗？要不要 Docker 沙箱？用 Mac mini，还是虚拟机？这关系到成本，也关系到别人跑起来有多容易。

如果是网站，直接去 Amazon、Airbnb，网站会变，非确定性怎么处理，别人又怎么复现？太重，或者有法律方面的顾虑，都可以做模拟站，自己搭一个像 Reddit 或 Amazon 的环境。还可以进一步抽象成文字游戏，那是早期智能体研究经常聚集的地方。

换成机器人，选择又不同了。有人用现成的 NVIDIA 模拟器，有人自己写，也有人让它在真实世界中碰真实物体。做环境这件事，现在有很多很有创意的办法。

<h3 id="verification" tabindex="-1"><time class="recording">43:02</time>–45:34　快了 20 倍，究竟该得 0 分还是 0.4 分？</h3>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 先选比较对象，再选分数的刻度"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 36：Verification · Binary or continuous? Static or relative?。先选比较对象，再选分数的刻度" /></figure>
<span lang="en">Verification · Binary or continuous? Static or relative?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">43:04</time></div></header>
<div>
<h4 id="p36-title">先选比较对象，再选分数的刻度</h4>
<p>纵向分成过关或不过关、允许给连续分；横向分成对照固定参照、同对手或基线比。左上既可以查短答案、跑测试，也可以查最终状态。右上单局胜负虽是二元，汇总多局却能形成连续的等级分。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">计分</th><th scope="col">固定参照</th><th scope="col">相对比较</th></tr></thead>
<tbody>
<tr><td>二元</td><td>BrowseComp 答案、代码测试、数据库终态</td><td>CodeClash 单局胜负</td></tr>
<tr><td>连续</td><td>WebShop 属性、游戏积分、经营净值</td><td>AIRS-bench 相对人类基线归一化</td></tr>
</tbody>
</table>
<p>右栏上图是 Terminal-Bench 4.0 的解决率与误差，榜首一行约 64.8% ± 3.1%；下图 SWE-fficiency 把人类专家标为 1.000×，Claude 4.5 Opus（OpenHands）为 0.225×，GPT-5（OpenHands）为 0.157×。基线倍数不是通过率。下方括号写的运行框架正是随后同学追问的细节。</p>
</div>
</section>

验证有一大类叫模型当裁判，留到专门的一讲。先看这个四格表。许多题只有两种结果，成功给 1，失败给 0。但也可以保留更多信号。

比如 Jeffrey Ma 等人做的 SWE-fficiency。问题长得很像 SWE-bench，可这回不是修 GitHub 缺陷，而是给你一段跑得不够快的程序，问能不能利用 Python、C 等语言上的优化让它快一点。假设人类专家能提速 50 倍，模型只提速 20 倍。一定要达到 50 倍才算过关吗？可以这样规定。也可以算 20 除以 50，给它 0.4 分。这是设计选择，不是在念右边榜单的实测值。

另一条轴是静态还是相对。专家已经做出了一个很好的参考解，可以固定在那里；换成竞赛和 Elo，又有了会变的对手。我见到的基准里，固定的还很多，所以才得不断出更难的题、换新的测试集。要是哪一天，连人类都很难再想出模型不擅长的题了，比赛会不会成为更常见的评法？

<h3 id="qa-harness" tabindex="-1"><time class="recording">45:34</time>–48:06　问答：模型名后面的 OpenHands，算不算成绩的一部分？</h3>

**同学：** 上一张右下角 SWE-fficiency 的分数旁边，为什么模型名后面还用括号写着 OpenHands？测模型时用的是特定运行框架吗？周围配的东西不同，会把分数改变多少？一般是整个基准把它固定下来，还是由报分的公司决定？

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 同一道题的五组运行约定"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 37：Evaluation Protocol。同一道题的五组运行约定" /></figure>
<span lang="en">Evaluation Protocol</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">45:35</time></div></header>
<div>
<h4 id="p37-title">同一道题的五组运行约定</h4>
<p>每题跑多少次；一次运行怎样结束；模型用多大的推理强度、什么温度；运行框架、工具和网络是规定好还是自选；多次结果如何汇总，是否同时公布花费、轮数和词元数。</p>
</div>
</div>
<p>终止既可以是智能体主动交卷，也可以由轮次、经过的实际时间、计算预算等外部上限触发。决定成绩可比性的这些条件，单看任务描述常常读不出来。</p>
<p class="text-sm text-ink-2"><time class="recording">45:35</time> 投影先到本页，<time class="recording">45:38</time> 回翻到<a href="#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p36">验证四格图</a>，<time class="recording">46:18</time> 再回本页。到 <time class="recording">49:46</time> 才切成这一页的全屏画面。</p>
</div>
</section>

**画面：** 老师翻回[四格图与右下的榜单](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p36)，让大家看清那个括号。

**John Yang：** 这是个特别好的问题，问的正是评测协议的核心。要是你写一篇基准论文，很可能有审稿人说，你给所有模型选的脚手架限制了它们发挥。这不是什么无解的批评。想想 Claude Code、Codex 这些工具，可以用各种命令。再对照普林斯顿那边的 mini-SWE-agent，刻意不做复杂的循环，给模型一个很简单的接口，发出 shell 动作，并没有单独一件“读文件”工具。

究竟要不要统一，由基准设计者决定。某些题可以论证，不配特定框架就测不准，那就必须用它。去看 Terminal-Bench 和 SWE-bench 的榜单，又会发现不同框架也能报。同一模型配 Claude Code、OpenCode 或 mini-SWE-agent，可能拿到几种分数。两种规矩都行，关键是说清你测的到底是什么。

> **编者注**　老师没有给一个普遍适用的分差。有固定框架，才方便说“在这个框架里换模型的效果”；允许自带框架，比较的就是整套系统。

<h3 id="qa-trace" tabindex="-1"><time class="recording">48:06</time>–49:10　追问：如何发现只得了分却没按要求做的提交？</h3>

**同学：** 这一问没有可辨认的完整问句。标题概括老师接下来的回答。

**John Yang：** 两讲之前我们谈过奖励投机，环境这边还是那些原则，把任务保护好，结构安排好。再从维护榜单的角度看，怎样保证交上来的成绩可靠，彼此可以比较？

可以把轨迹也拿来检查。比如让语言模型辅助查看过程，检查是否按题意做事。假如题目要测从头建一个代码仓库的能力，就得确认结果不是从网上找来的一份现成解法。这样回答到你的问题了吗？好。

<h3 id="runs" tabindex="-1"><time class="recording">49:10</time>–51:49　每题跑五遍，报哪一次？等集群算不算时间？</h3>

再看[协议清单](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p37)。读论文的时候，这些零碎约定也许只占半页，不会写上两大页。但别人要重跑，就得知道哪些条件不能动。余下那些允许改变的条件，才好一项项拿来做消融，看哪项改动影响能力。

除开刚讨论的运行框架，最简单的问题是每题给几次机会。只给一次，怎么处理波动？下一次再仔细谈 pass@k 和 pass^k。现在先想，每道题跑五次，报平均？取最高？还是取最低？同一批运行，可以汇成好几种答案。

又比如一项任务给六小时。到点直接停吗？要是三小时就做完了，它怎么告诉你已经结束？终端里让模型自己微调另一个模型，可能一半墙钟时间都在等监督微调作业结束。这一半算进它的时间和计算配额吗？

Slurm 集群很忙，原本三小时的活儿花了四小时。把多出来的一小时也扣掉，它就少了一小时继续算、继续产生词元、继续跟环境交互的机会。怎么记这笔账，取决于你出的是哪类题。模型参数和脚手架也一样，网页和编码各有常用做法，没有一套数值可以到处套，但这些问题总得回答。

## 沿着案例看：究竟换了问题、环境，还是验证办法？

<h3 id="games" tabindex="-1"><time class="recording">51:49</time>–53:57　从冰箱取出胡萝卜，为什么就算智能体任务？</h3>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 比较案例时，盯住改变的那一项"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 38：Case studies · Coding, web and user interaction。比较案例时，盯住改变的那一项" /></figure>
<span lang="en">Case studies · Coding, web and user interaction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">51:49</time><span>现场投影</span></div></header>
<div>
<h4 id="p38-title">比较案例时，盯住改变的那一项</h4>
<p>课件从这里开始把同一套分析办法用于代码、网页和用户交互。先从只读文字的游戏起步：拿掉视觉，并不等于拿掉环境。</p>
</div>
</div>
</div>
</section>

接下来快速过一些你们已经见过的基准。在 Terminal-Bench、SWE-bench 这些更贴近有经济价值的工作之前，很早的一批实验发源于文字游戏。为什么要加“文字”两个字？完全在终端里就能玩，不必像玩掌机游戏那样看着屏幕截图来理解发生了什么。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 先开冰箱，才看得见里面有什么"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 39：TextWorld · Text-adventure games。先开冰箱，才看得见里面有什么" /></figure>
<span lang="en">TextWorld · Text-adventure games</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">53:01</time></div></header>
<div>
<h4 id="p39-title">先开冰箱，才看得见里面有什么</h4>
<p>起初只知道自己在厨房，冰箱关着，东面有门。打开冰箱，观察才告诉你里面有胡萝卜；取出胡萝卜，往东到起居室，记录显示加了 1 分。前一步决定后一步能对什么对象动手。</p>
</div>
</div>
<p>右图上方给出动作、物体、关系和主题。生成器把它们装成地图、物件、任务和描述，经 Inform 7 等工具生成游戏；引擎执行行动，反馈再进入智能体。生成任务和运行任务是两件事。</p>
</div>
</section>

对当时的研究者，这一点很方便。要攻克的是文字理解，不是多模态。TextWorld、NetHack 都很有意思。房间、转向、走几步、开冰箱，小时候有人玩过这样的游戏吧。它天然需要一段最短行动序列，不是答对一个词就完事了。早期像 Karthik Narasimhan 在 MIT 读博士期间，就有很多把语言模型和以文字为输入的强化学习策略放进这类任务里试的研究。

<h3 id="embodied" tabindex="-1"><time class="recording">53:57</time>–55:18　图里有三维厨房，模型也看到了厨房吗？</h3>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 同一件家务，两种观察和动作"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 40：ALFWorld · Text and embodiment。同一件家务，两种观察和动作" /></figure>
<span lang="en">ALFWorld · Text and embodiment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">54:08</time></div></header>
<div>
<h4 id="p40-title">同一件家务，两种观察和动作</h4>
<p>左图要求把锅放到餐桌。文字版走到柜子旁，发现门关着，打开才知道里面是空的；具身版需要转向、往下看、走近、拿取。右上把视觉状态变成文字观察，再把文字动作交给控制器，示例目标换成把两个盘子放到茶几上。</p>
</div>
</div>
<p>右下又换成收好胡椒瓶。只行动的一路在水槽反复尝试，环境说没有变化；ReAct 那一路根据观察换到操作台，找到胡椒瓶，打开抽屉并放进去。红叉、绿勾是两条示例轨迹的结局，不是整体成功率。</p>
</div>
</section>

后来当然想做得更真实，画面也更有意思了。还记得 ReAct 论文的图吗？它用到了 ALFWorld。这套基准最初的出发点是具身智能体，不是专门替现在的语言模型智能体设计的。

看它当初用的系统，有一个视觉理解模型，我甚至不会直接把它叫作今天的视觉语言模型。它把看见的内容编码成文本或某种向量，再和处理语言的部件接起来。早期大家搭系统的方式更杂一些。有趣的是，底下做的事跟 TextWorld 相似，两种世界可以相互映射。

<h3 id="webshop" tabindex="-1"><time class="recording">55:18</time>–57:06　测购物，为什么先把网页上的东西拿掉一大半？</h3>

我特意指出这种映射，是因为做 ReAct 的作者也做了 WebShop。更早还有斯坦福团队的 World of Bits，很多任务像玩具：一张 HTML 页，按顺序点几个按钮就算完成。WebShop 想往前走一步。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 在模拟商店里选对款式和价格"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 41：WebShop · Product matching。在模拟商店里选对款式和价格" /></figure>
<span lang="en">WebShop · Product matching</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">55:24</time></div></header>
<div>
<h4 id="p41-title">在模拟商店里选对款式和价格</h4>
<p>右边要一张便携、装好、卡其木色、低于 140 美元的小折叠桌。搜关键词、进结果、选商品和颜色、查描述和概览，再购买。图中选中 109 美元的商品，得到 1.0。下方展示给模型的简化文字和用于比对的属性。</p>
</div>
</div>
<p>左上是搜索、翻页、选项、返回和购买所造成的页面变化。旁边饼图考察直接拿整句要求搜索时，目标排在哪里：前十名 32.2%，第 11–50 名 11.7%，前 50 之外或没找到占 56.1%。一次搜索第一页常常不够。</p>
<p>左下表把总分拆成属性、选项、类型和价格等项。总分列中，规则法 45.6，模仿学习 59.9，加强化学习后 62.4，人类专家 82.1。还有访问状态数、查看商品数和搜索次数，分高不等于点击少。</p>
</div>
</section>

为什么不直接上 Amazon？现在的智能体强多了，当时只要在网页上打开检查元素，看一眼那堆 HTML 标签就知道，早期模型很容易被淹没。可我们又想测它会不会逛网站。那就自己做个模拟商店，把多余的标记剥掉，给它一份清爽的文字表示。

图里也有漂亮的网页，就像 ALFWorld 有三维场景，可当时并没有把网页截图直接送给模型，实际更像字符拼出来的一幅页面。沿着这些论文往后读，你会看到模型越来越有本事，评测者也一点点撤掉了这样的辅助。

<h3 id="patch" tabindex="-1"><time class="recording">57:06</time>–57:17　代码补丁按什么验收？</h3>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 看三项由红变绿，也看两项保持绿色"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 42：SWE-bench · Real issues and unit tests。看三项由红变绿，也看两项保持绿色" /></figure>
<span lang="en">SWE-bench · Real issues and unit tests</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">57:09</time></div></header>
<div>
<h4 id="p42-title">看三项由红变绿，也看两项保持绿色</h4>
<p>左边将实际 GitHub 问题与代码库快照配对；中间是模型交的改动；右边按补丁前后对照测试。示意图前三项由失败转为通过，后两项原本就通过，仍应通过。</p>
</div>
</div>
<p>用解决问题的合并请求和测试来构造题，并不要求模型逐字交出同一份补丁。新功能通过但旧功能退步，也不是一次完整修复。</p>
</div>
</section>

然后是编码。SWE-bench 在课上已经讲过很多次了，大家都很熟，我就不再展开，直接往下看。

<h3 id="webarena" tabindex="-1"><time class="recording">57:17</time>–59:45　从一家商店扩到几种网站，难在哪儿？</h3>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 做完行程规划，还得把路线写入代码库"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 43：WebArena · Multiple self-hosted sites。做完行程规划，还得把路线写入代码库" /></figure>
<span lang="en">WebArena · Multiple self-hosted sites</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">57:17</time></div></header>
<div>
<h4 id="p43-title">做完行程规划，还得把路线写入代码库</h4>
<p>例题要从申利公园出发，尽量少开车，游遍匹兹堡的艺术博物馆。先从百科找场馆，再到地图定位和排顺序，最后把行程写进指定 GitLab 仓库的 README。只在聊天框里说路线，最后一步没做。</p>
</div>
</div>
<p>右侧动作包括点击、悬停、输入、滚动、切换标签和后退等。题型分查信息、站内导航、改内容或配置。用户角色还带着权限和历史记录，因此两人看到的同一站点可以不同。这里的角色初态和下页会追问、会回应的用户不是一回事。</p>
</div>
</section>

从 WebShop 到 WebArena 这一步很有意思。读基准论文开头总会看到“更全面、更真实、更有挑战”，说得都挺激动，也常常是真的。不过值得追问：靠什么证明？

你只有一个购物站，我来做一组站点。概念上好像是再做份地图就好了，比如用 OpenStreetMap。可真搭起来，后面需要的服务和数据库都不同。购物网站也许用一组 Postgres 数据库，保证点进去有货品可看，有正确商品，还有干扰项。地图呢？怎么把一幅地图表示成文字？对那时的 GPT-3.5，得先给它一个下手的地方。

所以贡献也在于摸清建不同网页环境的细节、反复改运行框架。这里还看到模拟用户的一点雏形。让模型关在一个没人说话的环境里，确实方便批量跑。可你我用 Claude Code 处理 GitHub 问题，难道不会时不时给一点反馈？方便是拿一部分真实性换来的。

<h3 id="tau" tabindex="-1"><time class="recording">59:45</time>–1:02:16　客服说“已取消”，怎样知道订单真的变了？</h3>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 既要听用户说话，也要按政策修改数据库"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 44：τ-bench · Tools, agents and users。既要听用户说话，也要按政策修改数据库" /></figure>
<span lang="en">τ-bench · Tools, agents and users</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">59:48</time></div></header>
<div>
<h4 id="p44-title">既要听用户说话，也要按政策修改数据库</h4>
<p>左图给客服工具和业务政策，另一端是带私有诉求的模拟用户。用户想改航班；查到基础经济舱不能改，但尚在示例的 24 小时窗口内。客服解释可以取消再订，用户改口只取消，才调用取消工具并写入状态。</p>
</div>
</div>
<p>右边的零售例把订单记录、可用的退换货接口、政策和用户指令并列。要退水瓶，还想换两件家具；若只能办一类，优先更省钱的。示例动作是按原支付方式退水瓶，另列 54.04 和 41.64 两个应答金额。对话里还会有信息交付，不能用一句“已处理”代替实际业务动作。</p>
</div>
</section>

τ-bench 把用户这一环推得很远。前面的购物题可以直接让系统去找篮球鞋，这里重心是客服。做 ReAct、WebShop 的作者又参与了这套基准，来自做客服自动化的 Sierra。要帮人取消预约、修改订单，往往得先弄明白他到底要办什么。

那怎样判？不是只看模型最后说了什么，也不只看购物页面上的选项有没有点对。拿航空业务来说，模型要一边跟顾客说话，一边查航班和订票详情。还在取消期限内吗？政策允许吗？该改的时候写回去。老师这里强调的验收办法，是最后把数据库拿出来，跟目标状态比一比。

把这三项放在一起看，题面归根到底都是文字，看起来还挺像。从 WebShop 到 WebArena，环境多样了；再到 τ-bench，加入了会回应的用户，跟着它改变的还有验证方式。

<h3 id="terminal" tabindex="-1"><time class="recording">1:02:16</time>–1:05:03　有了 SWE-bench，为什么还要 Terminal-Bench？</h3>

大约还剩十五分钟。Terminal-Bench 的作者们已经来上过课，这件事他们讲得比我好。注意先后关系：SWE-bench 在前。Alex 等人看到这类题，觉得它本身就是一种在终端里解决的任务。那能不能去掉 GitHub 仓库和 issue 这两项限制，做得更一般？

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 终端给智能体用，测试留到验收时跑"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 45：Terminal-Bench · Test the resulting state。终端给智能体用，测试留到验收时跑" /></figure>
<span lang="en">Terminal-Bench · Test the resulting state</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">1:02:29</time></div></header>
<div>
<h4 id="p45-title">终端给智能体用，测试留到验收时跑</h4>
<p>页上这一版有 89 个来自实际工作流的难题，每题单配 Docker 环境和测试。左边区分交给智能体的容器、指令和不交给它的参考解、测试等资料。中间在容器内工作，右边再放入测试执行。</p>
</div>
</div>
<p>示例要求把 COBOL 程序改写成 Python，行为一致。交付文件存在这一项过了，数据文件有缺失、账户余额对不上，另两项没过。右边是 1 过 2 败，不是“写出了程序就完成”。这个版本也不要与第 36 页榜单的 4.0 混用。</p>
</div>
</section>

SWE-bench 里有问题描述、有终端环境，验证重心在补丁和单元测试。往后退一步，继续用 pytest 做测试框架，可要查的不只“代码跑不跑”。某种状态最后成立了吗？某个动作确实做了吗？终端可以容纳比找 GitHub 问题广得多的工作。

往前两讲的数据问题上再想一步。两套基准催生了两种收题办法。GitHub 上的问题和合并请求可以成批整理；Terminal-Bench 的题则是人一道道写的。早期想扩大这类训练数据，得花钱请专家、软件工程师写题。成本高，速度还有个很硬的上限，同时能请到多少人在写？

于是大家又回头找能不能规模化收集的材料，开始注意 Docker 镜像、Dockerfile。你看，选择什么基准，反过来会影响整个领域去找什么数据。

<h3 id="desktop" tabindex="-1"><time class="recording">1:05:03</time>–1:07:01　把修缺陷题搬进桌面，就测到了电脑使用能力吗？</h3>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 桌面是真的，任务也得迫使人用到桌面"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 46：OSWorld · Computer use across applications。桌面是真的，任务也得迫使人用到桌面" /></figure>
<span lang="en">OSWorld · Computer use across applications</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">1:05:18</time></div></header>
<div>
<h4 id="p46-title">桌面是真的，任务也得迫使人用到桌面</h4>
<p>左表把初始画面、任务和验收程序放在同一行。清理指定站点的数据要查配置；复制并改名工作表要核表名、位置和内容；填写邮件收件人可检查界面中的实际字段。不同任务读取的终态证据不同。</p>
</div>
</div>
<p>右上从文件夹里的交易凭据更新账本，又展示修改并试运行小游戏。下方先将虚拟机置于规定初态，再通过截图或无障碍树观察，用鼠标、键盘操作系统与应用，最后读取状态执行验证。看到像样的桌面截图不等于任务已经完成。</p>
</div>
</section>

WebArena 这类环境很大程度上只在浏览器里操作。香港大学 Tao Yu 团队等做 OSWorld，想法是把范围扩大。我们平常使用电脑，编码和上网也不过是其中两种事。能不能让模型像人一样使用计算机？

于是论文里就得交代，你的任务为什么非得用上这个环境。把一道 SWE-bench 原样放到 OSWorld 当然能跑，可模型只需打开虚拟机里的终端就做完了。这样并没有用到多少应用。

想象另一道手工设计的题：在终端里整理文件，将结果推到 GitHub，再打开浏览器确认仓库建成，然后通过网页分享给另一个账号。这样才迫使它接触终端、浏览器，以及两者之外电脑能做的事。

<h3 id="codeclash" tabindex="-1"><time class="recording">1:07:01</time>–1:08:55　测试总会饱和，换成会还手的对手呢？</h3>

接下来算是为我们自己的工作做一点宣传。固定测试一旦大家都很擅长，就要造下一套。Terminal-Bench 可以从 1 做到 2、2.1、3、4。这条路很有效。CodeClash 则是从另一个问题出发：能不能找一种天然就是代码跟代码竞争的任务，让它没那么容易饱和？

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 不是让语言模型直接下场，而是让它写的程序下场"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 47：CodeClash · Edit, compete, repeat。不是让语言模型直接下场，而是让它写的程序下场" /></figure>
<span lang="en">CodeClash · Edit, compete, repeat</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">1:07:01</time></div></header>
<div>
<h4 id="p47-title">不是让语言模型直接下场，而是让它写的程序下场</h4>
<p>左图绿色阶段，两边分别分析日志、改代码；红色阶段，让两份程序在同一竞技场对战。结果和日志又交回下一轮。图中锦标赛安排 15 轮，胜负汇成 Elo。</p>
</div>
</div>
<p>右表横向列出六个赛场。从总分看 Claude Sonnet 4.5 为 1389，GPT-5 为 1360；只看扑克一列却是 1248 对 1599。总体领先不能替代具体场景。</p>
<p>下方按轮次比例看行为：蓝色查修改有没有分析依据，红色查是否把输因归错或凭空归因，绿色查是否进赛场试过或做过测试。它们用来诊断修改过程，并不是上面等级分相加的三个分项。</p>
</div>
</section>

现在它关心的不再是怎样通过一组不变的单元测试，而是能不能观察对手的程序，从一轮轮比赛里推断该改什么。比如我的扑克程序很保守，发现形势不好就弃牌。可第一轮下来，对手亮过一些牌，我发现它下得很随意。下一轮重写我的策略时，能利用这个观察吗？

这就把验证从单元测试、端到端测试，推向了智能体编码里的竞争。

<h3 id="long" tabindex="-1"><time class="recording">1:08:55</time>–1:10:42　要连续做许多步，答案本身也一定很长吗？</h3>

再换个方向。2024、2025 年前后直到现在，多智能体基准越来越常见，常跟长时程任务放在一起：要跑几个小时、上万步、上百万词元才做得完的事有没有？

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 证据要跨很多网页，最后却只交一个短答案"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 48：BrowseComp · Hard to find, easy to check。证据要跨很多网页，最后却只交一个短答案" /></figure>
<span lang="en">BrowseComp · Hard to find, easy to check</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">1:09:21</time></div></header>
<div>
<h4 id="p48-title">证据要跨很多网页，最后却只交一个短答案</h4>
<p>三个例子分别从年代、裁判与比赛事件锁定爱尔兰对罗马尼亚，从节目和人物特征锁定 Plastic Man，从作者与内容线索锁定一本面包科学著作。要同时满足许多条件，答案却只需写出名称。</p>
</div>
</div>
<p>右图按题材而不是成功率分块。影视 205 题，占 16.2%；科学技术 173 题，占 13.7%；政治 59 题，占 4.7%。扇区大小不能告诉你哪个领域最难。</p>
</div>
</section>

Jason Wei 在 OpenAI 时做的 BrowseComp 就很好。看构造思路不复杂，找一个需要读好几篇百科文章才能回答的问题，把浏览和检索绑在一起。它很适合用来试多智能体系统。这不是说题目规定必须有多个智能体。

时间不多，余下几个我就很快翻过去。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 在模拟经营里，销量、现金、净值是三件事"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 49：VendingBench · Net worth over time。在模拟经营里，销量、现金、净值是三件事" /></figure>
<span lang="en">VendingBench · Net worth over time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">1:09:47</time></div></header>
<div>
<h4 id="p49-title">在模拟经营里，销量、现金、净值是三件事</h4>
<p>主智能体能通过远程工具读邮件、搜索和查余额，另有子智能体管理补货、定价、库存、收款。左边模拟邮件往来和顾客购买。计分看期末净值，还记录销量和工具使用。</p>
</div>
</div>
<p>右表中 Claude 3.5 Sonnet 的平均净值为 2,217.93 美元，最低只有 476 美元；平均销量 1,560，最低为 0。下方两张折线横轴都是天数，左看净值，右看现金余额。均值不错不保证每轮都能持续卖货，补货花掉现金也不等于净值同比例减少。</p>
</div>
</section>

VendingBench 挺有意思：一组虚拟售货机的供应链，模型能不能把它经营起来？

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 不发基线代码，让智能体从想法做到实验"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 50：AIRS-bench · Machine learning research。不发基线代码，让智能体从想法做到实验" /></figure>
<span lang="en">AIRS-bench · Machine learning research</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">1:09:57</time></div></header>
<div>
<h4 id="p50-title">不发基线代码，让智能体从想法做到实验</h4>
<p>20 项任务取自前沿论文，每项规定问题、数据集、指标。左例是 SICK 数据上的文本相似度，按 Spearman 相关评分，图上人类研究结果为 0.854。给清数据和要求，由智能体研究、设计、训练、调试、评估并交预测。</p>
</div>
</div>
<p>右图横轴换系统与运行方式，纵轴是跨题平均归一化分数，带误差线。几种一次作答的配置低至 0.02，最高的两根柱都标 0.40；人类先进水平是归一化参照 1。这里的 0.40 与左边单任务的原始相关系数 0.854 不是同一单位。</p>
<p class="text-sm text-ink-2">画面先出现题名和分栏字样；<time class="recording">1:09:57</time> 这一秒里，到 1:09:57.25 已能看到任务流程和结果图。</p>
</div>
</section>

还有 FAIR 那组人做的 AIRS-bench。大家也许听过“让 AI 做 AI 研究”“递归自我改进”之类的讲法。往实处放，是把研究人员每天在做的事拿出来，像清洗数据、监督微调、后训练，问 AI 能不能也做。AIRS-bench 只是许多项目中的一个，OpenAI 的 PaperBench、MLE-bench 也很值得去看看。

## 设计者说这套题很好，读者可以怎样反问？

<h3 id="qualities" tabindex="-1"><time class="recording">1:10:42</time>–1:12:15　把两百个问题揉成一题，是不是更好的基准？</h3>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 把“更难”拿出来单独问"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 51：What makes a benchmark “good”?。把“更难”拿出来单独问" /></figure>
<span lang="en">What makes a benchmark “good”?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">1:10:42</time><span>现场投影</span></div></header>
<div>
<h4 id="p51-title">把“更难”拿出来单独问</h4>
<p>前面的案例都能加难度。接下来换个角度：难度增加时，测量是不是更有用？别人会不会真的拿来跑？</p>
</div>
</div>
</div>
</section>

停一小会儿，大家还有问题吗？好，接下来用最后十分钟快速过一遍什么是好基准。后面本来还有一段讲分数的可靠性，我想最后花一分钟带一下，其中不少内容和这里重叠。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 同一套题，七个方向会一起变吗？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 52：Seven qualities · SWE-bench then and now。同一套题，七个方向会一起变吗？" /></figure>
<span lang="en">Seven qualities · SWE-bench then and now</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">1:11:17</time></div></header>
<div>
<h4 id="p52-title">同一套题，七个方向会一起变吗？</h4>
<p>七条轴绕一圈：自然、可区分、易运行、易验证、有挑战、可解释、耐久。红线画 SWE-bench 2023 年刚推出时，蓝线画课件制作时。蓝线在运行便利上更靠外，在挑战性上却收了回来。</p>
</div>
</div>
<p>这是设计取舍的示意图，没有给出可相加的量化刻度。基准也是持续变化的软件；运行设施能越做越好，题却可能被新模型做熟。</p>
</div>
</section>

这不是一张无所不包的清单，是我们三位老师在实践中常碰到的七件事。一个个听的时候，留心它们之间的冲突。要有挑战性，模型轻易就做到的事，虽然很酷，却没什么区分能力。可难度越往上加，还得问是否自然。

我能造一个随意加难的 SWE-bench。拿 200 个 GitHub 问题，塞进同一个环境，宣布这次必须全解决。更难吗？当然。更像实际工作吗？这个你们自己判断。

<h3 id="vehicle" tabindex="-1"><time class="recording">1:12:15</time>–1:12:42　别人能用这套题说明什么？</h3>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 黑框盖住雷达图，是为了把注意力拉回读者"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 53：A vehicle for communication。黑框盖住雷达图，是为了把注意力拉回读者" /></figure>
<span lang="en">A vehicle for communication</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">1:12:15</time></div></header>
<div>
<h4 id="p53-title">黑框盖住雷达图，是为了把注意力拉回读者</h4>
<p>上一页还在后面，新增的黑框提醒设计者：让别人能说明模型会什么、还不会什么，并让别人尽可能容易地把测试跑起来。它没有再增加第八个评分维度。</p>
</div>
</div>
</div>
</section>

这就回到为什么要有基准。题目当然得认真打磨，可别钻进技术细节里出不来。到头来你是要告诉别人，为什么值得关心这项能力，为什么这道题能分出今天这些模型之间有意义的差异。

<h3 id="challenge" tabindex="-1"><time class="recording">1:12:42</time>–1:13:27　如果刚发布就能得九十分，谁还会来做？</h3>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 一套静态题有多长的有效期？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 54：Challenging · Useful window。一套静态题有多长的有效期？" /></figure>
<span lang="en">Challenging · Useful window</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:12:42</time></div></header>
<div>
<h4 id="p54-title">一套静态题有多长的有效期？</h4>
<p>横向从推出到饱和，纵向是当时最好得分，红线从低位上升，越接近上端越平。绿色区域标出还有提升空间、进步也看得出来的一段。图上没有给具体年份或统一淘汰线。</p>
</div>
</div>
</div>
</section>

发布那天就已经有 90% 的成绩，别人不太会费力来攻克。SWE-bench 和它的 Verified、多模态、多语言等版本，Terminal-Bench 的多个版本，都能看到这种生命周期。刚出来，大家报分，模型越做越强，到了七成、八成、九成，视它自己的天花板而定，区分新进展的用处就开始变小。接着就轮到下一套题。

<h3 id="natural" tabindex="-1"><time class="recording">1:13:27</time>–1:14:40　胜过另一个编程游戏玩家，对用户有什么用？</h3>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 困难要来自实际工作中的约束"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 55：Natural vs. contrived。困难要来自实际工作中的约束" /></figure>
<span lang="en">Natural vs. contrived</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:13:28</time><span>现场投影</span></div></header>
<div>
<h4 id="p55-title">困难要来自实际工作中的约束</h4>
<p>左绿列给三种有实际对象的工作：解决 Astropy 里的问题，按航司政策改签，接手一段没写完的代码会话。右红列与之对照：每隔三个词倒写再按长度排序，在 50×50 的随机符号格里导航，脱离场景答四选一常识题。</p>
</div>
</div>
<p>这里比较的是任务与用途的联系。若目标本来就是解某种谜题，谜题也可能合适；需要说明的是，凭什么把这样的得分推广到另一种工作。</p>
<p class="text-sm text-ink-2">投影在 1:13:27.50 已出现本页题头，1:13:27.75 可见两列例子。<time class="recording">1:13:29</time> 暂时回到<a href="#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p54">挑战性曲线</a>，1:13:29.50 又见两列对照。</p>
</div>
</section>

有些解谜游戏我自己都做不出来。可除了难，它到底能不能转成一种有用的能力？宣称有挑战性的时候，也要一样认真地回答这个问题。

拿自己的工作开刀吧。CodeClash 的一个大问题是，选的赛场都是编程游戏。大家看它们竞争会觉得很酷。可我的模型能写出一条比别人的 BattleSnake 更厉害的蛇，我为什么要在乎？这个问题不客气，但值得自己问自己。

<h3 id="separation" tabindex="-1"><time class="recording">1:14:40</time>–1:15:32　模型都得零分，说明这道题区分能力强吗？</h3>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 看五个模型相互离多远"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 56：Discriminative · Clustered vs. spread。看五个模型相互离多远" /></figure>
<span lang="en">Discriminative · Clustered vs. spread</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:14:47</time></div></header>
<div>
<h4 id="p56-title">看五个模型相互离多远</h4>
<p>横轴按 A 到 E 排列，纵轴同为 0–100。灰色一组是 89、90、91、90、92，首尾范围只有 3 分；蓝色一组是 18、34、47、61、78，跨度 60 分。</p>
</div>
</div>
<p>左图大都拿到高分，B、D 还同分；右图在这组模型中更容易拉开距离。这是示意，不是显著性检验。若实际测量噪声很大，小分差尤其难解释。</p>
</div>
</section>

都得零分，或者全是满分，我只知道大家都很差或者都很强。想想强化学习里讲过的 GRPO，组内有一部分成功、一部分失败，才有值得利用的差别。评测也一样。看到了这样的差距，才好再问：为什么这个模型写程序强？顺着记录去看，是不是更会先摸清情况、观察问题、复现缺陷？

<h3 id="runnable" tabindex="-1"><time class="recording">1:15:32</time>–1:17:09　验证一次要十个小时，谁会来改第二版？</h3>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 先把别人第一次运行的成本降下来"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 57：Easy to Run。先把别人第一次运行的成本降下来" /></figure>
<span lang="en">Easy to Run</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:15:34</time></div></header>
<div>
<h4 id="p57-title">先把别人第一次运行的成本降下来</h4>
<p>左例把数据集、预测文件和运行标识交给一条评测命令；右例把任务路径、智能体、模型、环境配置、尝试次数和并发等放到命令行选项。两边展示的是运行入口，不是让读者逐字执行。</p>
</div>
</div>
<p>理想状态是一条命令完成准备与运行。系统要求要明写，参数要能从外部设置，换一项配置不必去改源码。</p>
</div>
</section>

想象你出了自己的 τ-bench。我要跑，先去 Hugging Face 下载数据，执行脚本转成 Postgres 数据库，再敲一条你也不敢肯定在 Mac 上行不行、只在 Linux 上试过的命令启动。接着另开一个终端启网站。用这个端口，别用那个，那个一会儿还要占……太糟了。

每个人的时间都值钱。别人看完可能会说，恭喜，题真难，我就不做了，因为我没法快速改一版再试。还有验收本身。假设模型已经交出解答，接下来要启动一个得跑十小时的测试套件。早期 SWE-bench 没优化好时，真会遇到这种问题。一次评 500 个实例，每个要跑十到一百个测试，并行又不方便。我记得最初四五个月它不太流行，验证麻烦就是一个原因。

所以做基准说到底也是在跟人打交道，别忘了别人怎样用。

<h3 id="verifiable" tabindex="-1"><time class="recording">1:17:09</time>–1:17:24　让模型写一部好剧，怎么验收？</h3>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · “容易判”有两层：能顺利运行，也真能判对"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 58：Easy to Verify。“容易判”有两层：能顺利运行，也真能判对" /></figure>
<span lang="en">Easy to Verify</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:17:12</time></div></header>
<div>
<h4 id="p58-title">“容易判”有两层：能顺利运行，也真能判对</h4>
<p>题目是写一部非常好的电视剧。让模型按量规判剧本，可能偏爱长文或自己的风格，换提示和裁判还会变。真的播出，量收视和留存，又混入营销效果，每次发行只有一次现实观测，反馈以月计。</p>
</div>
</div>
<p>第三条路是拿获奖或影评分数作替代。评委少、获奖稀疏、结果有滞后。三种办法分别损失可靠性、速度或代表性，不能只看哪种调用最便宜。</p>
</div>
</section>

这一点刚才已经谈到一些。验证过程容易跑是一回事，它给出的判断可靠不可靠，又是另一回事。模型当裁判那一讲还要再谈。

<h3 id="interpretable" tabindex="-1"><time class="recording">1:17:24</time>–1:18:06　看到失败，能找出下一版该改什么吗？</h3>

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 第三步改错位置，第五步明知未过还提交"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 59：Interpretable · Inspect the trajectory。第三步改错位置，第五步明知未过还提交" /></figure>
<span lang="en">Interpretable · Inspect the trajectory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:17:24</time></div></header>
<div>
<h4 id="p59-title">第三步改错位置，第五步明知未过还提交</h4>
<p>左边是可以展开检查的运行记录，箭头指向右边五步：读问题，找到相关文件，改错函数，跑测试发现 1 项失败，仍然提交。红色标出第 3 和第 5 步。</p>
</div>
</div>
<p>发现目标错误与收到负反馈后不停下，是两种不同的问题。只有一个零分，无法区分该改定位能力，还是改提交前的检查。</p>
</div>
</section>

解释得通还有呈现这一层。论文得好读，要有网站、代码仓库。现在做工具这样方便，智能体测试的网站最好还能打开一条轨迹看。

别人拿到你的 Terminal-Bench、SWE-bench 结果，能不能点进一次失败，问自己该怎样训练更好的模型，或者给系统补一件能处理这种失败的部件？要让人拿得到、读得懂这些信息。

<h3 id="durable" tabindex="-1"><time class="recording">1:18:06</time>–1:20:24　题和解答都在网上，怎么判断模型是现场做出来的？</h3>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 保护试题、更新试题、加固评分器"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 60：Durable · Contamination and gaming。保护试题、更新试题、加固评分器" /></figure>
<span lang="en">Durable · Contamination and gaming</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:18:15</time></div></header>
<div>
<h4 id="p60-title">保护试题、更新试题、加固评分器</h4>
<p>锁代表私有测试集，例如 HLE 留一部分不公开；循环箭头代表用训练截止之后的新题更新，例如 SWE-bench-Live、LiveCodeBench；盾牌代表堵住不应得分的捷径、加强测试，例子是 SWE-bench Verified。</p>
</div>
</div>
<p>前两项主要减少见过原题的可能，第三项管的是没有真正解决问题也拿到奖励。只保密，不能替代检查验证器。</p>
</div>
</section>

最后是耐久。SWE-bench 之后有 Verified、多语言、多模态，还有 Scale AI 的 SWE-bench Pro，以及做数据的 Datacurve 推出的 DeepSWE。底下要人解决 GitHub 问题的结构很像，可每一代常常在回应上一代的一个抱怨。

比如污染。题从公开仓库来的。你要它解决的 NumPy 问题，预训练或监督微调时它会不会已经见过解决方案？怎么知道是独立想出来的？那就留出一个私有测试集。按老师的介绍，SWE-bench Pro 有公开部分，也有由维护方代跑的私有部分。

DeepSWE 走了另一条路：最后题会公开，可制作时不直接从 GitHub 抓原题，而是请专家借助 Claude 新写同类问题。刚发布时，可以说这批题是新造的。再往后，大家一遍遍对着它改，还是有寿命的。

SWE-rebench、SWE-bench Live、LiveCodeBench 一类工作还会不断刷新索引。假设模型是三个月前训练的，之后才出现的 issue 和合并请求，就不在当时那批训练材料里。我随便说的三个月，并不知道某个模型的真实日期。至于加强判卷，前面已经谈过。

<h3 id="lifecycle" tabindex="-1"><time class="recording">1:20:24</time>–1:20:54　一套基准被做满以后，下一套从哪来？</h3>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 沿着每一行找，后来者改了哪一项？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 61：Propose → Adapt → Saturate → Replace。沿着每一行找，后来者改了哪一项？" /></figure>
<span lang="en">Propose → Adapt → Saturate → Replace</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:20:29</time></div></header>
<div>
<h4 id="p61-title">沿着每一行找，后来者改了哪一项？</h4>
<p>从提出任务、适应它、接近饱和，到引入替代测法。课件把七条线索横着列出来。它们按能力和难度串起来，不是一张按发表年份严格排序的家谱。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">方向</th><th scope="col">课件列出的演进线索</th></tr></thead>
<tbody>
<tr><td>考试</td><td>MMLU → MMLU-Pro → GPQA → HLE</td></tr>
<tr><td>数学</td><td>GSM8K → MATH → AIME → FrontierMath</td></tr>
<tr><td>聊天</td><td>MT-Bench → 控制长度的 AlpacaEval → Arena-Hard</td></tr>
<tr><td>编码</td><td>SWE-bench Verified → 多语言 → Pro → DeepSWE</td></tr>
<tr><td>桌面与网页</td><td>WebShop → WebArena → OSWorld → BrowseComp</td></tr>
<tr><td>终端</td><td>Terminal-Bench 1.0 → 2.1 → 4.0</td></tr>
<tr><td>工具与客服</td><td>ToolEmu → τ-bench → τ²-bench</td></tr>
</tbody>
</table>
</div>
</section>

各行靠左是这类智能体基准里比较早的做法，往右常常有人提出更难的版本。他们可能改进了验证，可能是改环境，也可能是把问题本身重新写过。这样一轮轮走下去，就是基准推动进步的良性循环。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 把七个形容词改写成验收问题"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 62：“Good” Benchmarks Checklist。把七个形容词改写成验收问题" /></figure>
<span lang="en">“Good” Benchmarks Checklist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:20:53</time></div></header>
<div>
<h4 id="p62-title">把七个形容词改写成验收问题</h4>
<p>还有提升空间吗？像真实工作吗？能分清你关心的系统吗？同学用一个下午能把它跑起来吗？能自动而正确地验收吗？智能体失败后能解释原因吗？能抵抗污染和不该得分的捷径吗？</p>
</div>
</div>
<p>其中两个“容易”分别问能否启动、能否判准；“有挑战”与“有区分度”也不同，一道谁都做不出来的题只能满足前一个。</p>
</div>
</section>

<h3 id="close" tabindex="-1"><time class="recording">1:20:54</time>–1:21:11　最后一张课上看到了什么？</h3>

这里还有最后一张问题清单。已经稍微超时了，谢谢你们留到现在。下一次我们讲用语言模型当裁判。谢谢大家。

> **画面**　老师结束时，身后仍是上面这份清单。原片 1:21:06 转入 Stanford Engineering 片尾，至标称时长 1:21:11 没有新的讲授。

## 课件续读：同一条榜上的成绩，为什么还要验一遍？

**下列是英文课件的后续内容，不是老师下课后又讲了九页。** 课堂先前已谈到框架、预算和多次尝试；这里把它们集中到报告者的责任上。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 好题也能报出误导人的分数"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 63：What makes a score trustworthy?。好题也能报出误导人的分数" /></figure>
<span lang="en">What makes a score trustworthy?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><span>仅课件</span></div></header>
<div>
<h4 id="p63-title">好题也能报出误导人的分数</h4>
<p>题目设计者要让任务值得测，使用这套题的人还得证明自己遵守了约定。后者是这一节的新问题。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 把任务、系统与上榜成绩隔开"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 64：Evaluation protocol · Your score。把任务、系统与上榜成绩隔开" /></figure>
<span lang="en">Evaluation protocol · Your score</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><span>仅课件</span></div></header>
<div>
<h4 id="p64-title">把任务、系统与上榜成绩隔开</h4>
<p>图左输入一路是别人设计的任务，另一路是你自己的模型和脚手架。中间虚线框是评测协议，箭头经过这道检查才通向右边可比较的成绩。</p>
</div>
</div>
<p>四条检查线：公平，跟约定的框架、预算、设置一致；可复现，记录确切版本；透明，报告运行、误差、费用和剔除；诚实，不靠测试集调参或挑结果。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 从 48% 到 72%，哪一次换了模型？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 65：Fair · Compare like with like。从 48% 到 72%，哪一次换了模型？" /></figure>
<span lang="en">Fair · Compare like with like</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><span>仅课件</span></div></header>
<div>
<h4 id="p65-title">从 48% 到 72%，哪一次换了模型？</h4>
<p>三根柱从左到右依次是简化脚手架跑一次 48%，自定义脚手架跑一次 61%，自定义脚手架五次挑最好 72%。前两根差 13 个百分点，后两根又差 11 个百分点。图中条件已经换了，不能把总差额算作模型进步。</p>
</div>
</div>
<p>要对齐工具和脚手架、轮次或时间或费用预算、模型设置、每题机会数、联网和资源权限。有意改变某项，需同时交代怎样变、为什么变。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · “用同一个模型”具体到哪一版？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 66：Reproducible · Pin everything。“用同一个模型”具体到哪一版？" /></figure>
<span lang="en">Reproducible · Pin everything</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><span>仅课件</span></div></header>
<div>
<h4 id="p66-title">“用同一个模型”具体到哪一版？</h4>
<p>示例配置把模型锁到 2026-05-01 的示意快照，推理强度 high，温度 0.0，mini-SWE-agent 为 1.4.2。数据集附修订号，镜像按摘要定位，随机种子列为 0 至 4。</p>
</div>
</div>
<p>右边重申上一页的可比条件。只写某个模型家族和一条运行命令，后来的默认版本可能已变。种子清单方便复做一组实验，不承诺外部服务逐次输出完全一致。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 70% 一定比 67% 更值得部署吗？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 67：Transparent · Uncertainty and cost。70% 一定比 67% 更值得部署吗？" /></figure>
<span lang="en">Transparent · Uncertainty and cost</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><span>仅课件</span></div></header>
<div>
<h4 id="p67-title">70% 一定比 67% 更值得部署吗？</h4>
<p>课件摘录的 DeepSWE 榜单注明 2026 年 7 月、mini-SWE-agent、每题四次运行估计单次通过率。左边是点估计和区间半宽，右边还列出每题成本、输出词元和步数。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">系统</th><th scope="col">单次通过率</th><th scope="col">每题费用</th></tr></thead>
<tbody>
<tr><td>claude-fable-5 [max]</td><td>70% ± 4%</td><td>21.63 美元</td></tr>
<tr><td>gpt-5.5 [xhigh]</td><td>67% ± 6%</td><td>7.23 美元</td></tr>
</tbody>
</table>
<p>两行的输出量与步数分别是 119k、88 步和 46k、82 步。高出 3 个百分点的系统每题约贵至 2.99 倍。按图上半宽，两段区间为 66%–74% 和 61%–73%。</p>
<p><strong>读表：</strong>不能只看两行均值就宣告胜出；区间重叠本身也不是对差值做过显著性检验。要下结论，还要看配对任务上的差值与不确定性。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 别把碰巧最好的一次叫作单次表现"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 68：Honest · Test, selection and release。别把碰巧最好的一次叫作单次表现" /></figure>
<span lang="en">Honest · Test, selection and release</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><span>仅课件</span></div></header>
<div>
<h4 id="p68-title">别把碰巧最好的一次叫作单次表现</h4>
<p>三个提醒：测试集只用来测，不拿来调；不能跑十次挑最幸运的一次，标成 pass@1；最终交付的系统应与报分所用的一致。</p>
</div>
</div>
<p>第一个例证是课件提到的 2015 年 ImageNet 竞赛中，团队因测试提交太频繁而被取消资格。即使没有直接拿到标签，反复用测试反馈选版本，也在利用测试集。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 让报分者交出哪些记录？"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 69：Trustworthy Score Checklist。让报分者交出哪些记录？" /></figure>
<span lang="en">Trustworthy Score Checklist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><span>仅课件</span></div></header>
<div>
<h4 id="p69-title">让报分者交出哪些记录？</h4>
<p>有没有遵守默认框架、预算和参数，偏离处明说了吗？模型快照、框架、数据和镜像能定位吗？运行次数、误差线、花费、排除项完整吗？有没有按测试表现选版本或挑幸运运行，上榜和发布的是同一套吗？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 合上两份清单，看它们各自约束谁"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 70：Summary。合上两份清单，看它们各自约束谁" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><span>仅课件</span></div></header>
<div>
<h4 id="p70-title">合上两份清单，看它们各自约束谁</h4>
<p>前一份检查任务如何设计，后一份检查使用它的人怎样取得和报告成绩。不能用一份清单的通过来替另一份背书。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 问题、环境、指标之外，还有一份协议"><img src="../../sources/rebuild/lec13/originals/cs329z-13-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 71：Task, protocol and multiple benchmarks。问题、环境、指标之外，还有一份协议" /></figure>
<span lang="en">Task, protocol and multiple benchmarks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><span>仅课件</span></div></header>
<div>
<h4 id="p71-title">问题、环境、指标之外，还有一份协议</h4>
<p>基准帮助测量语言模型系统的表现和行为。课件收束为三个任务成分：问题描述、环境、指标；运行时的参数由协议说明。要对模型的广泛能力发言，需要追踪不止一种基准。</p>
</div>
</div>
<p>把当季课表中的四项与这页对照：请求对应问题描述，环境不变，评分器产生度量结果，<strong>停机条件写进运行协议</strong>。这两种拆法关心的事相同，分组不同。</p>
</div>
</section>

## 指定阅读：怎样查出“测错了”的题？

**编者补读 · Zhu 等的 Agentic Benchmark Checklist（ABC）**　课堂的最后一份清单问设计者，后续课件问报分者。指定论文把审查拆得更细。沿用刚才取消订票的情形，能把几种表面上相同的失败分开。以下例子是按论文的检查项推演，不是课堂问答。

<h3 id="41图-2该题是否真的测到了预定任务" tabindex="-1">§4.1，图 2：这趟航班真的能取消吗？</h3>

先看工具、环境和实现。政策允许取消，可接口整段不可用，或者拿到的初态里订单早被上一轮取消了。这不是在测同一项能力了。固定依赖版本和开局快照，检测接口中断，隔离参考结果，让独立参考解从相同初态走一遍。连参考解都到不了目标，先查题，不要把故障一律记成模型能力差。

预跑时特别看两个极端：最容易的题为什么总失败？大家都说难的题，为什么每个系统都成功？一个可能是工具坏了，另一个可能是目标开局就成立。异常不是结论，是回去查初态和标注的线索。

<h3 id="42图-3在正确搭好的环境里判分器会不会误判" tabindex="-1">§4.2，图 3：验收器会错放谁、错杀谁？</h3>

只查“已取消”三个字，“尚未确认是否已取消”也能命中。硬对一整段回复，又可能把等价的表述判错。若请模型当裁判，先拿独立人工样本检查准不准，再把同一份材料重复送审，看看它自己的判断稳不稳。

对于会改状态的任务，论文的 O.g.1–3 还要求三件事：能容纳多种合规结局；既看该变的，也看不该变的；判定条件不能简单到碰巧就中。比如允许两条合规路径取消 A 单，但 B 单不许动。应当收下两条都办成 A 的路径，拒绝顺手把 B 也取消的结果。按唯一参考轨迹逐步比对，第一项就可能做不到。

<h3 id="43-与-51披露缺陷不等于承认整个基准无效" tabindex="-1">§4.3 与 §5.1：发现缺陷，能直接从成绩里扣掉几分吗？</h3>

报告要说清目标能力与题目之间的联系、怎样减轻污染、怎样重跑、比较了哪些基线。剩下的噪声影响谁，最好能通过抽样给个范围。作者选了 10 套开放基准，按各部分**适用的**检查项分别评估。图 5 里，7 套有任务有效性缺陷，7 套有结果有效性缺陷，10 套的报告都有缺项。

两个 7 会重叠，不能相加成 14 套；这 10 套是为覆盖能力与评测方法而选，也不是随机抽查全领域。清单告诉你哪里可能使分数失真。要回答偏高几分、排名会不会换，还要修好对应问题，在相同条件下重新测。

## 引用与来源

- [Stanford CS329Z · Fall 2026 课表](https://cs329z.stanford.edu/)，11 月 4 日，Evaluation Fundamentals & Benchmark Design。按课表顺序为本站第 13 讲；Stanford Online 录像题名中的 Lecture 12 与 [lecture13.pdf](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf) 封面标题相符，不能用视频标题里的编号另找课件。课件署名 Diyi Yang、Michael Ryan、John Yang。
- 课堂按 John Yang 讲授顺序独立译述。对照官方英文字幕面板、播放器画面及[常青藤名校课的双语转载 P13](https://www.bilibili.com/video/BV19oWg67EKK/?p=13)的画面和硬字幕。后者不是官方入口。术语按本课写法整理为 ReAct、GEPA、DSPy、mini-SWE-agent、AIR-Bench、ALFWorld 等。英文面板未辨出的词不当作逐字引语。老师所说的“下次”是内容预告，课表在模型裁判课之前还排有访谈。
- **课表指定**：Yuxuan Zhu 等，[Establishing Best Practices for Building Rigorous Agentic Benchmarks](https://arxiv.org/html/2507.02825v1)，2025，v1。[§4.1、图 2](https://arxiv.org/html/2507.02825v1#S4.SS1)、[§4.2、图 3](https://arxiv.org/html/2507.02825v1#S4.SS2)、[§4.3、图 4](https://arxiv.org/html/2507.02825v1#S4.SS3)、[§5.1、图 5](https://arxiv.org/html/2507.02825v1#S5.SS1)。末节为独立解读。课表把 Press 的基准设计文章、Polo 等的 tinyBenchmarks 另列为选读，不当作本讲发言。
- 未见允许整套公开再发布的授权。在线原页由浏览器从斯坦福官网载入；正文是中文译述、读图与补充说明。图表所列模型和成绩属于课件实例或当时的榜单截面，不代表当前排名。
