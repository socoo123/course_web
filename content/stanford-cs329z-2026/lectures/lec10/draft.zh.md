---
source: Alex Shaw、Ryan Marten · Stanford CS329Z · Fall 2026 · Guest Lecture: Terminal-Bench · 10 月 26 日
video: Stanford Online · 7GW-9ug2nvw · 1:13:23
license: 讲授、原片和课件归各权利人。以下为逐段整理译稿和独立注解，不是逐字字幕。在线原页由浏览器从斯坦福官网载入。
status: 小节时间按发言划分；卡片取原站能辨认整页的整秒，含短暂回翻，非帧级切点。第 30 页画面未核，第 55、58 页同图。39:24–41:54 仅述风险和防守；问答不清处随文标出。
---

# 做完和得分是两回事：Terminal-Bench 与 Harbor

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

## 从加五到拨动一个真实系统

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–01:14　他们测的是谁能讲清步骤，还是谁能把事办完？</h3>

> **片头**　Stanford Engineering 字标之后是讲台。开场白的字幕从零时刻起算；台上先介绍两位嘉宾，到 00:46 才切出题页。

**主持人：** 今天请到 Laude Institute 的 Ryan Marten 和 Alex Shaw。这是两人一起带领的一个大项目，很多人共同参与。Terminal-Bench 是现在用来衡量前沿智能体的一套评测，让它们在终端里完成跨度很长、很难的工作。他们也做了评测框架 Harbor。大家做第二次作业，要自己给智能体出评测题，就会用到他们在 Harbor 里搭好的东西。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 怎样知道智能体做成了事？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 1：Evaluating Agents · Terminal-Bench and Harbor。怎样知道智能体做成了事？" /></figure>
<span lang="en">Evaluating Agents · Terminal-Bench and Harbor</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><time class="recording">00:46</time></div></header>
<div>
<h4 id="p01-title">怎样知道智能体做成了事？</h4>
<p>Alex Shaw 与 Ryan Marten，2026 年 10 月 26 日。前一个项目把电脑上的工作做成题，后一个项目把出题、运行和检查结果所需的工具交给别人。不要把基准名和运行它的框架名当成同一个东西。</p>
</div>
</div>
</div>
</section>

**Alex：** 我是 Alex，旁边这位是 Ryan。你们可能见过 Terminal-Bench，甚至已经用过 Harbor。没用过也没关系。要说明我们为什么要做这两件东西，我想从很远的地方讲起。

<h3 id="plus-five" tabindex="-1"><time class="recording">01:14</time>–03:21　同一个加法，为什么要写三次？</h3>

**Alex：** 回到上世纪四十年代。计算机有了把指令存进内存的办法，意义很大：想改机器干的事，不必再去改动实际的硬件。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 先看人怎样把意图交给计算机"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 2：The rise of software engineering。先看人怎样把意图交给计算机" /></figure>
<span lang="en">The rise of software engineering</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">01:21</time></div></header>
<div>
<h4 id="p02-title">先看人怎样把意图交给计算机</h4>
<p>这一页把镜头拉回软件工程的起点。接下来六页穿插三种写法；对照时盯住一个不变的动作：把原有数值增加 5。变化的是人需要直接写到哪一层。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 程序也可以是存放在内存里的内容"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 3：1940s · Numeric instructions。程序也可以是存放在内存里的内容" /></figure>
<span lang="en">1940s · Numeric instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">01:25</time></div></header>
<div>
<h4 id="p03-title">程序也可以是存放在内存里的内容</h4>
<p>不改机器的物理连接，改指令就能改行为。这里的“直接”指人负责编出处理器识别的数值，而不是处理器读得懂自然语言。</p>
</div>
</div>
</div>
</section>

那要怎么给它编程呢？你得把处理器能执行的指令写成数字。比如屏幕上这一串十六进制数。一看就知道它在做什么了，对不对？

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 四个字节，哪里藏着那个 5？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 4：48 83 C0 05。四个字节，哪里藏着那个 5？" /></figure>
<span lang="en">48 83 C0 05</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">01:45</time></div></header>
<div>
<h4 id="p04-title">四个字节，哪里藏着那个 5？</h4>
<p>按课件接下来的 64 位 x86 示例读，末尾 <code>05</code> 是要加的立即数，前面编码了操作和目标。它是用较新的指令说明早期写法的负担，不是 1940 年代机器的实物记录。</p>
</div>
</div>
</div>
</section>

过了些年，人们嫌这样写程序太费劲，想出了汇编语言。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 给操作和位置起名字"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 5：Early 1950s · Assembly。给操作和位置起名字" /></figure>
<span lang="en">Early 1950s · Assembly</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">01:55</time></div></header>
<div>
<h4 id="p05-title">给操作和位置起名字</h4>
<p>程序员可以写助记符和寄存器名，由汇编器转换成机器码。抽象高了一层，理解它仍要知道具体机器的约定。</p>
</div>
</div>
</div>
</section>

> **画面 · 02:02**　短暂退回[四个字节](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p04)，再进到汇编。比较两种写法，别只看最后一个数字。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 读出来：给寄存器的原值加五"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 6：add rax, 5。读出来：给寄存器的原值加五" /></figure>
<span lang="en">add rax, 5</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">02:06</time></div></header>
<div>
<h4 id="p06-title">读出来：给寄存器的原值加五</h4>
<p>按这里的操作数顺序，<code>rax</code> 是目的寄存器，结果写回原处。如果它原来存 7，操作后就是 12；不是把它直接设成 5。</p>
</div>
</div>
</div>
</section>

还谈不上多好读，但总算看得出一点眉目。当年当然有人看上一眼，马上就能告诉你这是什么。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 难懂的记号也会成为职业门槛"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 7：John Backus · A priesthood。难懂的记号也会成为职业门槛" /></figure>
<span lang="en">John Backus · A priesthood</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">02:20</time></div></header>
<div>
<h4 id="p07-title">难懂的记号也会成为职业门槛</h4>
<p>Backus 回忆，当年的一些程序员把自己看作掌握奥秘的少数人。引语在这里点出一个阻力：技术使表达更容易，并不表示熟悉旧方法的人都欢迎它。</p>
</div>
</div>
</div>
</section>

我备课时翻到 John Backus 的一段回忆。他参与创造了 FORTRAN。他说，当年一些程序员觉得自己跟祭司差不多，守着普通人不可能弄懂的秘密。像不像今天的某些公司？至于哪几家，我就不说了。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 把寄存器也交给工具"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 8：Late 1950s · High-level code。把寄存器也交给工具" /></figure>
<span lang="en">Late 1950s · High-level code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">02:48</time></div></header>
<div>
<h4 id="p08-title">把寄存器也交给工具</h4>
<p>以 FORTRAN 的兴起为路标。高级语言让程序员用变量和运算表达关系，编译工具再决定怎样落实。下一页是说明层次用的现代简写。</p>
</div>
</div>
</div>
</section>

五十年代末，以 FORTRAN 这样的早期高级语言为代表，程序员又有了另一种表达办法。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 同一件事只剩下一个赋值式"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 9：x += 5。同一件事只剩下一个赋值式" /></figure>
<span lang="en">x += 5</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">03:02</time></div></header>
<div>
<h4 id="p09-title">同一件事只剩下一个赋值式</h4>
<p>对这里的数值变量，可以读成“取出 x，增加 5，再写回 x”。这是语义上的对照，不保证每种语言、每台机器都只生成四个字节。</p>
</div>
</div>
</div>
</section>

希望教室里的人都看得懂这句。不过再过五年呢？说不定那时的人离亲手写这句代码已经很远，就像我们离刚才那串字节那么远。

<h3 id="deduction" tabindex="-1"><time class="recording">03:21</time>–05:41　能读懂规则，就能知道机器会怎样做吗？</h3>

**Alex：** 接下来的话出自发明快速排序的 Tony Hoare。还有一件他本人颇为后悔的事：引入空引用，他把那叫作代价十亿美元的错误。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 给定环境，能否从程序文本推出性质？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 10：Hoare · Deductive reasoning。给定环境，能否从程序文本推出性质？" /></figure>
<span lang="en">Hoare · Deductive reasoning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">03:22</time></div></header>
<div>
<h4 id="p10-title">给定环境，能否从程序文本推出性质？</h4>
<p>Tony Hoare 在 1969 年讨论程序设计的公理基础。引语的要点是<strong>原则上</strong>从规则推后果；“给定环境”是前提。它没有说人只看一眼代码，就能算清所有后果。</p>
</div>
</div>
</div>
</section>

这段话最值得注意的是推理的方向。你读得懂规则，也知道程序要在哪种环境里运行，原则上就能从程序本身一步步推断执行会有什么后果。传统软件工程有这个特点。今天的数字技术越来越多地离开了这条路。

说到 FORTRAN，我记得还有个有意思的说法，让我找一下……对，在这里。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 高级语言会消灭调试吗？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 12：IBM FORTRAN Preliminary Report · 1954。高级语言会消灭调试吗？" /></figure>
<span lang="en">IBM FORTRAN Preliminary Report · 1954</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">04:27</time></div></header>
<div>
<h4 id="p12-title">高级语言会消灭调试吗？</h4>
<p>报告曾展望，FORTRAN 会让编码、调试几乎不再需要。这是当时的预测，不能读成后来观察到的结果。它适合用来检验一种常见推断：工作变得容易，职业就必然消失吗？</p>
</div>
</div>
</div>
</section>

当时人们希望，连经理、没技术背景的人也可以开始写程序。照那个设想，专职程序员的工作将大幅减少，很多人甚至要失业。社会上同一类预言总是会转一圈又回来。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 演绎：规则和输入已经给定，求输出"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 11：Deductive technology creation。演绎：规则和输入已经给定，求输出" /></figure>
<span lang="en">Deductive technology creation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">04:56</time></div></header>
<div>
<h4 id="p11-title">演绎：规则和输入已经给定，求输出</h4>
<p>人规定处理规则，机器把规则应用到新输入。回到加五：已知起点为 7、规则为加 5，便能推出结果是 12。这里的未知量在等号的结果一边。</p>
</div>
</div>
</div>
</section>

> **画面 · 04:56–05:23**　先找出第 12 页的预言，再退回第 11 页。04:54 讲台投影还闪过 Hoare 的署名。04:58 闪过[Hoare 引语](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p10)，随后回到规则与输入；05:22 又短暂经过[FORTRAN 预言](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p12)。

说回演绎。先从一组最基本的东西出发，比如编程语言的基本规则；人再写出自己的指令，机器就照着它们处理输入、给出结果。从四五十年代到七八十年代个人电脑兴起，编程史开头约五六十年的大多数工作，大体都按这个方向走。

<h3 id="induction" tabindex="-1"><time class="recording">05:41</time>–07:26　把答案交给机器，怎么检验它猜的规则？</h3>

**Alex：** 后来开始流行另一种创造技术的办法。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 人不再逐条写规则时，改交什么？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 13：The rise of ML。人不再逐条写规则时，改交什么？" /></figure>
<span lang="en">The rise of ML</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">05:23</time></div></header>
<div>
<h4 id="p13-title">人不再逐条写规则时，改交什么？</h4>
<p>注意接下来的变化已不同于把机器码换成高级语言。那几次换的是表达规则的方式；机器学习让一部分规则由数据估出来。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 只要预测准确，就不必说明原因？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 14：The End of Theory · 2008。只要预测准确，就不必说明原因？" /></figure>
<span lang="en">The End of Theory · 2008</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">05:48</time></div></header>
<div>
<h4 id="p14-title">只要预测准确，就不必说明原因？</h4>
<p>Chris Anderson 的文章提出，海量数据可能使先提理论再检验的传统路径失去必要性。这里介绍的是文章的主张。搜索排序中有用的相关性，并不自动给出干预后会怎样的因果解释。</p>
</div>
</div>
</div>
</section>

2008 年 Chris Anderson 提了个很强的论断。像 Google 这样的公司手里的数据多到什么程度呢？在他的描述里，它们甚至无需先提出假说；把数据交给学习算法，让它找出相关性。只要能预测，为什么某个输入对应那个输出，究竟有没有因果关系，就不再是做预测的人最关心的事。

想想搜索、广告，或者 Netflix、Spotify 这样的推荐服务。这里第一次发生了方向上的逆转。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 归纳：已知若干输入和输出，反推规则"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 15：Inductive technology creation。归纳：已知若干输入和输出，反推规则" /></figure>
<span lang="en">Inductive technology creation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">06:48</time></div></header>
<div>
<h4 id="p15-title">归纳：已知若干输入和输出，反推规则</h4>
<p>人提供样例和标签，训练产生模型。举个对照：只看到 7 对 12，既可能是“加 5”，也可能是“不看输入，永远答 12”。把输入换成 8，两条规则才分开。</p>
</div>
</div>
</div>
</section>

这一次，我不把产生答案的规则交给你，而是给你一批输入和对应输出。你从中找模式，猜背后的规则。猜得好不好怎么看？再拿一些输入来，让它先预测，然后和我们手里的输出比较。

人的工作相应变了：准备数据、标注，有时还要挑选学习算法。训练就是推断规则，得到的那套东西叫模型。

<h3 id="lifecycle" tabindex="-1"><time class="recording">07:26</time>–08:45　实现这一步在机器学习里跑到哪儿去了？</h3>

**Alex：** 两种方法到头来都能给你一个接收输入、产生输出的程序。真正不同的是，在它交付之前人都在做些什么。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 为什么评测移到了优化之前？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 16：SWE lifecycle / ML lifecycle。为什么评测移到了优化之前？" /></figure>
<span lang="en">SWE lifecycle / ML lifecycle</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">07:26</time></div></header>
<div>
<h4 id="p16-title">为什么评测移到了优化之前？</h4>
<p>上排从规格、实现、测试走到部署。下排从目标出发，先定评测，再做实验和优化；回箭头从优化指向评测。只有用同一把尺量新旧结果，才能决定这一次改动值不值得留下。</p>
</div>
</div>
<p>这是两种工作重心的示意。传统软件也迭代；图没有把测试从上排删掉，也没有把一次训练当成整条下排。</p>
</div>
</section>

先读上面那行。规格可能就是一份设计文档，工程师把它实现出来，测试，再部署。写的时候就能顺着代码理解它，所以这里把它画成一条直路。

下面这行先问模型需要做到什么，然后马上得有办法评。接下来跑一批实验，比如拿掉一个部件做消融，再优化。**如果硬要找“实现”的对应物，我会选优化。** 因为程序真正被更新是在这里。改完不是一路向右交付，还要折回去测，再试别的办法。

<h3 id="language-action" tabindex="-1"><time class="recording">08:45</time>–10:43　文字什么时候真正变成了动作？</h3>

**Alex：** 过去大半个世纪，数字技术主要靠软件工程师逐条写规则。大约到本世纪初，靠样例学成的程序占比开始上升。到 2010 年代末、2020 年代初，又出现了机器学习当中的一个特殊情形。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 从写程序到让输出触发动作"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 17：Software → ML → LLMs → Agents。从写程序到让输出触发动作" /></figure>
<span lang="en">Software → ML → LLMs → Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">08:44</time></div></header>
<div>
<h4 id="p17-title">从写程序到让输出触发动作</h4>
<p>机器学习从例子抽取规律；语言模型把文本中接下来的词元当预测目标；智能体再把模型输出接到能操作环境的程序上。箭头表达讲述顺序，不表示后者取代前者或四者互相排斥。</p>
</div>
</div>
</div>
</section>

输入是文字，输出也是文字，只要预测下一个词元，网上已有的文本就同时给出了大量训练目标。人们从规模规律里看到，数据和计算量足够时，泛化和性能还能继续提高。还有一层吸引力：如果足够聪明的系统用人类能懂的语言工作，我们能听懂它，它也能理解我们，或许有助于对齐。后来 ChatGPT 把这种能力做成了广泛使用的产品。

> **画面 · 10:01**　讲台切回单行箭头。Alex 现在要解释最后一个箭头。

如果输出一段特定格式的文字，另一个程序把它解析成自己的输入呢？再往前一步，输出本身就可能是程序。编程模型写出代码，外面的运行框架接住它，送进沙箱或计算机里执行。**模型写出的文字和电脑上真的发生了什么，中间还隔着一次执行。** 现在，机器能在电脑上做大量人没有逐项预编程的事情。

<h3 id="black-box" tabindex="-1"><time class="recording">10:43</time>–13:42　生成出来的是普通代码，也要做经验评估吗？</h3>

**Alex：** 这个愿望其实很早就有人说过。Claude Shannon 希望机器不仅学习和与人交流，还能对环境做复杂的操作。近几年我们才开始切身感到这件事。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 除了会对话，还要能操纵环境"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 18：Claude Shannon · A machine that learns。除了会对话，还要能操纵环境" /></figure>
<span lang="en">Claude Shannon · A machine that learns</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">10:43</time></div></header>
<div>
<h4 id="p18-title">除了会对话，还要能操纵环境</h4>
<p>Shannon 设想的机器会思考、学习、和人沟通，还能复杂地作用于身边的环境。最后这一条使评测者必须问：对话结束后，环境到底变成了什么样？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 嘉宾提出一个可争论的判断"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 19：Digital development is becoming inductive。嘉宾提出一个可争论的判断" /></figure>
<span lang="en">Digital development is becoming inductive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">11:17</time></div></header>
<div>
<h4 id="p19-title">嘉宾提出一个可争论的判断</h4>
<p>他们认为数字技术的开发会越来越依赖归纳。这里说的是开发和判断能力的方式，不是说执行一次普通加法也变成了随机事件。</p>
</div>
</div>
</div>
</section>

Terminal-Bench 和 Harbor 背后有一个判断：这种开发方法会慢慢扩展到各种数字技术。接下来几年甚至几十年，人所负责的部分也会改变。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 三类对象，三种需要观测的理由"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 20：Models · Agents · Software。三类对象，三种需要观测的理由" /></figure>
<span lang="en">Models · Agents · Software</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">11:42</time></div></header>
<div>
<h4 id="p20-title">三类对象，三种需要观测的理由</h4>
<p>模型的行为从数据中学来；智能体把不确定的模型调用插进动作循环；即便成品是普通软件，生成速度也可能超过逐行检查的速度。三者都用得到评测，但不确定性不一定发生在同一阶段。</p>
</div>
</div>
</div>
</section>

模型本来就从数据学。智能体呢？即便把外围程序写完，你也没法靠通读一遍就确定它下一步怎么走，因为中间有随机的模型调用。于是你开始靠实测来开发它。

再看第三种。把模型从交付的软件里拿掉，只在开发时让智能体生成代码，事情照样会变。你会拿到好几个版本，得用测试来弄清它们各自会做什么。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 成品可以读，为什么还要把它当黑箱？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 21：François Chollet · Agentic coding。成品可以读，为什么还要把它当黑箱？" /></figure>
<span lang="en">François Chollet · Agentic coding</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">12:29</time></div></header>
<div>
<h4 id="p21-title">成品可以读，为什么还要把它当黑箱？</h4>
<p>课件引 Chollet 的看法：把大量自动生成的代码当成需要做经验检验的制品，检查它的行为和泛化。这里的“黑箱”是一种评估方式，并非源代码被隐藏或无需审查。</p>
</div>
</div>
</div>
</section>

Keras 和 ARC-AGI 相关工作的 François Chollet 正是在讲第三种情形。理论上你可以把生成的代码逐行读完。读完以后，确实又能从规则推出一些行为。可如果生成量大到根本读不完，关注点就会转到检查输出。

> **画面 · 12:53**　从引文回到[三个层次](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p20)。这里争论的是第三项，不是说模型推理和普通代码执行没有差别。13:05 左右投影又回到[Chollet 的评论](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p21)。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 哪一行换了名字？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 22：Old SWE / New development lifecycle。哪一行换了名字？" /></figure>
<span lang="en">Old SWE / New development lifecycle</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">13:21</time></div></header>
<div>
<h4 id="p22-title">哪一行换了名字？</h4>
<p>和第 16 页比较，上行仍是规格到部署，改称旧的软件开发流程。下行的箭头没换，但适用对象从机器学习扩大为模型、智能体和软件。嘉宾强调的是把同一个反复测量的过程用到更多地方。</p>
</div>
</div>
</div>
</section>

> **画面 · 13:21–13:26**　先亮出改过的图。13:22.6 起往回找，掠过[三个层次](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p20)、[归纳判断](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p19)、[Shannon 的话](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p18)、[演进箭头](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p17)，13:23.5 见到[旧图](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p16)，再正向翻回。13:25.4 已回到[改图](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p22)。比较左下角：原本标着 ML 的那一行，现在也装进了智能体和软件。

以前上面叫软件工程，下面叫机器学习。现在我想把上面叫作旧的软件工程流程，把下面扩成开发数字技术的通用流程：目标、评测、实验、优化，反复做。

<h3 id="phone" tabindex="-1"><time class="recording">13:42</time>–15:23　抽取一个电话号码，换掉两行之后少了哪份把握？</h3>

**Alex：** 那么，要弄清程序能做什么、不能做什么，最后究竟得看哪里？规则不再处处都够用，我们就要看输出。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 该相信写下的规则，还是实际产出？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 23：Rules vs. outputs。该相信写下的规则，还是实际产出？" /></figure>
<span lang="en">Rules vs. outputs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">13:55</time></div></header>
<div>
<h4 id="p23-title">该相信写下的规则，还是实际产出？</h4>
<p>同样是一个函数，函数名告诉你打算做什么，函数体告诉你调用什么；若关键步骤交给模型，二者仍不足以告诉你不同输入上会有多少次达到要求。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 先用固定格式找号码"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 24：Extract a phone number · Regex。先用固定格式找号码" /></figure>
<span lang="en">Extract a phone number · Regex</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">14:04</time></div></header>
<div>
<h4 id="p24-title">先用固定格式找号码</h4>
<p>程序搜寻三位数字、连字符、三位数字、连字符、四位数字，再取出匹配。例句里的 <code>555-123-4567</code> 符合这个模式。找不到匹配时，图中的直接取值没有处理空结果。</p>
</div>
</div>
</div>
</section>

设想这是 2020 年写的程序。拿同一句话跑一百万遍，大家大概都敢说每次会得到什么。现在给它做一次小小的“2026 年更新”。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 同一个函数，替掉中间两行"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 25：Extract a phone number · Model call。同一个函数，替掉中间两行" /></figure>
<span lang="en">Extract a phone number · Model call</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">14:30</time></div></header>
<div>
<h4 id="p25-title">同一个函数，替掉中间两行</h4>
<p>红色删去匹配与取值，绿色改为把指令和输入发给课件所写的 <code>gpt-5.5</code>，返回响应文字。示例输入没有换；能接纳更多写法，不代表输出必然只有号码，也不代表重复调用始终一致。</p>
</div>
</div>
</div>
</section>

不再用正则，改成调用 GPT-5.5，或者现在也许会换更新的模型。刚开始我想说它严格更好，得收回这个“严格”。许多测法下，它会处理更多类型的号码，没那么脆弱；可还是那个输入，要我保证一百万次输出全一样，我就不敢打包票。

这么简单的题，也许几乎每次都对。我们真的让它们去做的事难得多，难以预料的程度也会大得多。

> **编者辨读**　这是投影上的代码差异和思想实验。课堂没有展示百万次实测结果。前面“从程序文本演绎”的引言署名 Hoare；口述后来把它与 FORTRAN 的故事连在了一起。

<h3 id="desk" tabindex="-1"><time class="recording">15:23</time>–17:19　下一种工作，是专门替机器出题吗？</h3>

**Alex：** 如果人更多地靠评价模型造出来的东西来开发技术，工作的重心就从规格和实现向评测挪了。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 由写清做法，转向辨认结果"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 26：Specification → Evaluation。由写清做法，转向辨认结果" /></figure>
<span lang="en">Specification → Evaluation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">15:23</time></div></header>
<div>
<h4 id="p26-title">由写清做法，转向辨认结果</h4>
<p>箭头表示人力重心的移动。要评出对错，仍得先说清什么叫对，例如号码要保留原格式还是统一格式。评测并不能消除规格。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 原来谁把想法变成规则？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 27：Specifier = Software Engineer。原来谁把想法变成规则？" /></figure>
<span lang="en">Specifier = Software Engineer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">15:47</time></div></header>
<div>
<h4 id="p27-title">原来谁把想法变成规则？</h4>
<p>软件工程师把业务要求变成机器执行的规则。“规格制定者”是这里用于比较的角色，不是说现实中的需求只能由程序员提出。</p>
</div>
</div>
</div>
</section>

以前，每家公司都在成为软件公司，背后就是各家公司都要有人把要求写成软件。指定规则这件事，长出了一大类岗位。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 谁来规定可接受的行为？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 28：Evaluator = ?。谁来规定可接受的行为？" /></figure>
<span lang="en">Evaluator = ?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">16:08</time></div></header>
<div>
<h4 id="p28-title">谁来规定可接受的行为？</h4>
<p>问号是有意留下的。它可能对应一种新职业，也可能是现有岗位增加的技能。能运行一套试验和有资格判断工作做得对不对，并非同一件事。</p>
</div>
</div>
</div>
</section>

接下来呢？“评测者”会成为新职业，还是已有的职业学会一种新方法？我还不知道。工具怎么配、流程怎么建、谁来做，都在摸索。

交给 Ryan 前，最后想一道题。要是我说，训练一个预测房价的模型，你们大概立刻能想象训练集和测试集是什么样子：一张有数字和列名的表。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 办事的数据长什么样？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 29：Training and test data for agents。办事的数据长什么样？" /></figure>
<span lang="en">Training and test data for agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">17:06</time></div></header>
<div>
<h4 id="p29-title">办事的数据长什么样？</h4>
<p>要评测行动，只有一列输入和一列期望回答往往不够。要给出从什么状态开始、能做哪些事、什么情况下算结束，以及留下什么才算成功。下一段把问题具体化到电脑工作。</p>
</div>
</div>
</div>
</section>

如果我说，**把牙医诊所前台的工作自动化**，训练数据是什么？评测数据又是什么？这下就没那么好想了。这就是我们要做 Harbor 这些工具的原因。下面交给 Ryan。

## 为什么要建一套终端基准？

<h3 id="handoff" tabindex="-1"><time class="recording">17:19</time>–18:37　为什么到了终端，一个入口就能测许多事？</h3>

**Ryan：** Alex 刚才把这套开发方法从头讲了一遍。接下来我想讲我们怎样把它落了两次地：先做一套基准，再做一套让别人也能建基准的工具。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把电脑工作变成可重复的题"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 30：Example: Terminal-Bench。把电脑工作变成可重复的题" /></figure>
<span lang="en">Example: Terminal-Bench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>画面未核</span></div></header>
<div>
<h4 id="p30-title">把电脑工作变成可重复的题</h4>
<p>从这里开始看实例。终端是交互界面；基准要检验的是界面背后的工作是否完成，并不是要求模型背出一条命令。</p>
</div>
</div>
<p class="text-sm text-ink-2">17:18 的交接有淡黑剪接。此前只见投影白边，回来时已见下一页左下的网页小窗，不能据讲述给这张过渡页补时间。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 为什么用一个文本入口？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 31：Bash · One insight。为什么用一个文本入口？" /></figure>
<span lang="en">Bash · One insight</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">17:46</time></div></header>
<div>
<h4 id="p31-title">为什么用一个文本入口？</h4>
<p>左下是网页中的云主机设置，右边把同一种请求压成一段命令文字。网页里分散在多个控件的选择，在终端里可由模型一次写出。突出的是交互成本和可组合性，不是说网页上的权限与参数可以省略。</p>
</div>
</div>
</div>
</section>

语言模型吃进去的是文字，吐出来的也是文字。终端恰好就是这样的接口，还可以从这里调用各式程序。于是，模型不必针对每一种软件先学另一套屏幕操作，照样能让电脑做许多种工作。

<p id="d01" tabindex="-1"><strong>画面细读 · <time class="recording">17:46</time>–18:30</strong>　录像里左下不是一张不动的网页。17:46 见列表，17:47–17:48 切到表单和分栏界面，17:49–17:50 出现多排选项，17:51 又回到列表。18:12 附近还能看到同样的变化。右侧的文字请求基本不动。Ryan 指的是用网页或终端描述同一个云主机设置；画面不足以证明课堂上真创建了实例。</p>

要比较的是描述一次选择需要多少交互。把同一件事放在网页里，要在许多位置点击和选择；换到终端，有可能一条请求就说完。对擅长生成文字的模型，这特别合适。

<h3 id="scope" tabindex="-1"><time class="recording">18:37</time>–20:40　模型卡、贡献者和运行量，分别说明了什么？</h3>

**Ryan：** 到今天，Terminal-Bench 已经推出一年半多了。这张图不是在问哪个模型最好，而是在问发布模型时，大家选择拿什么成绩出来讲。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 方格越黑，模型得分越高吗？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 32：64 model cards。方格越黑，模型得分越高吗？" /></figure>
<span lang="en">64 model cards</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">18:38</time></div></header>
<div>
<h4 id="p32-title">方格越黑，模型得分越高吗？</h4>
<p>不是。行是基准，列是一次模型发布。按 Ryan 的讲解，黑格表示占据醒目的主图，灰格进入主表，更浅的灰格出现在系统卡。Terminal-Bench 位于上方，出现很频繁。64 是模型卡口径，颜色没有编码解题率。</p>
</div>
</div>
</div>
</section>

顺着一列往下看，哪里拿到主图的位置，哪里只在系统卡里提过。再横着看靠上的 Terminal-Bench 这一行，就能明白它在衡量智能体能力时占了多大的位置。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 谁来决定什么值得测？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 33：171 contributors。谁来决定什么值得测？" /></figure>
<span lang="en">171 contributors</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">19:25</time></div></header>
<div>
<h4 id="p33-title">谁来决定什么值得测？</h4>
<p>名字铺满底图，正中标出 171 位贡献者。要测的事越广，越不能只让一个团队按自己的工作习惯出题。这是项目在讲座时的统计，不是某一版入选的题数。</p>
</div>
</div>
</div>
</section>

这个项目为什么需要这么多人？说“智能体擅长在终端里干活”容易，可是“在电脑上干活”的范围大得不得了。我们得向各种不同的人征集任务，才有希望碰到足够多样的问题。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 贡献题目之外还有哪些工作？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 34：1k+ GitHub participants。贡献题目之外还有哪些工作？" /></figure>
<span lang="en">1k+ GitHub participants</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">19:55</time></div></header>
<div>
<h4 id="p34-title">贡献题目之外还有哪些工作？</h4>
<p>头像墙统计参与项目的更大群体，超过一千人。发现问题、评审改动也算参与。这个群体可能包含上一页的人，不能把两个数相加当作独立人数。</p>
</div>
</div>
</div>
</section>

还有更多人帮忙评审、发现问题。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 讨论区也按工作拆开了"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 35：5k+ Discord community members。讨论区也按工作拆开了" /></figure>
<span lang="en">5k+ Discord community members</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">20:02</time></div></header>
<div>
<h4 id="p35-title">讨论区也按工作拆开了</h4>
<p>超过五千名成员。截图分出公告与帮助、适配器、出题与榜单、OpenThoughts-Agent、Terminal-Bench Science、Harbor 等频道。这里是社区规模，不是五千个经过验证的评测者。</p>
</div>
</div>
</div>
</section>

社区也衍生出面向科学任务和开源智能体等不同方向的工作。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 累计曲线究竟量了什么？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 36：7M+ benchmark runs。累计曲线究竟量了什么？" /></figure>
<span lang="en">7M+ benchmark runs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">20:12</time></div></header>
<div>
<h4 id="p36-title">累计曲线究竟量了什么？</h4>
<p>大字称运行超过七百万次。底图横轴从 2025 年 9 月到 2026 年秋，纵轴以百万为单位，标的是<strong>报告的累计下载量</strong>；末点 7,798,899。2026 年中以后斜率明显变大。</p>
</div>
</div>
<p>下载量与完整跑完一套题的次数未必一一对应。听讲时可以保留嘉宾所说的数量级，不要把图的末点写成精确的独立试验数。</p>
</div>
</section>

我们的说法是，已经跑过七百多万次。为什么有这么大的用量？除了模型发布前做一次最终评测，训练到中间的各个检查点，也有人要知道模型走到了哪里。开发外层运行框架的人，同样要检验他们改的那一层。

<h3 id="origin" tabindex="-1"><time class="recording">20:40</time>–23:05　为什么一定要有代码仓库、问题单和补丁？</h3>

**Ryan：** 要不请 Alex 讲讲最初的想法？那批人是怎么走到一起的？

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 先有基准仓库，还是先有产品？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 37：First commit / Claude Code。先有基准仓库，还是先有产品？" /></figure>
<span lang="en">First commit / Claude Code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">20:42</time></div></header>
<div>
<h4 id="p37-title">先有基准仓库，还是先有产品？</h4>
<p>左边标出 Terminal-Bench 的首次提交为 2025 年 1 月 17 日，Claude Code 发布在同年 2 月；右边是合作团队与 Stanford、Laude 的标志。这是开发起点的对照，不是两次公开发布的日期对照。</p>
</div>
</div>
</div>
</section>

**Alex：** 可惜 John 今天不在。2024 年底，我和 Laude 的一些同事大约花了三个月做 K Prize：奖金一百万美元，围绕的是会持续更新的 SWE-bench。John 写过不少原先的代码。我们在那套代码里待了很久，因为要建一条能不断产出新题的流程。

比赛时需要一批题，比赛结束、大家把智能体交上来之后，我们还想再取一批新数据测试它们。这件事做久了，就开始怀疑哪些东西是必要的。为什么非要有 GitHub 仓库？为什么开头一定是 issue，后面一定是拉取请求和单元测试？如果我想在电脑上做别的事，能不能也把它写成题？**再往上抽一层，电脑上的任务到底是什么？**

差不多就在发布比赛时，我们遇到 Ludwig 和 Mike。当时 Ludwig 在 Stanford 任教，Mike 要来做博士后。Ludwig 对终端非常着迷，Laude 的联合创办人 Andy 也是。他们相信终端能把许多别的工具都囊括进去。

我们想做新的基准，想把工作范围从仓库往外扩；他们想测终端能力。几股想法合到一起，就是 Terminal-Bench。那还是 Claude Code 在二月发布之前不久。

<h3 id="cad" tabindex="-1"><time class="recording">23:05</time>–24:10　智能体交了文件，怎么知道里面是对的零件？</h3>

**Alex：** 现在把一道题拆开看。第一样就是你真的会对智能体说的要求。第二样规定它能在哪个环境里干活。这里用 Dockerfile；具体形式可以换，关键是能把一个可交互的工作环境建起来。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 从一张二维图交付一个实体"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 38：Instruction · Environment · Test。从一张二维图交付一个实体" /></figure>
<span lang="en">Instruction · Environment · Test</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">23:04</time></div></header>
<div>
<h4 id="p38-title">从一张二维图交付一个实体</h4>
<p>输入是 <code>/app/schematic.png</code> 中的多视图和尺寸，要求提交 <code>/app/out.step</code>。环境从精简版 Python 3.12 镜像起步，把图放到指定位置。绿色透视图帮助读者想象目标，不等于已经交出了文件。</p>
</div>
</div>
<p>九项示意检查：STEP 格式有效、实体封闭；体积和表面积；主惯性矩；凸包体积和面积；拓扑；平均曲率。只查体积会放过等体积异形的物体。多种几何性质一起查，比核文件名强，仍不能据此证明形状唯一。</p>
</div>
</section>

最后是测试。这个例子底下列的像单元测试，也可以换成语言模型或者另一个智能体来评。这套表示得留出这种灵活性。

**Ryan：** 拿这道题给大家建立直觉，是因为它的说明、初始环境和要查的项目看起来都很直接。它来自计算机辅助设计。换个学科，也可以用同样的几部分来描述工作。我们还有编程、网络、科学、音乐、图形设计等不同领域的题。

> **辨读**　画面展示的是题的组成和几何检查示意，不是现场运行建模软件，也没有报告某个智能体在此题上的分数。

## 让另一位出题者也能运行它

<h3 id="infrastructure" tabindex="-1"><time class="recording">24:10</time>–26:01　有了 Terminal-Bench，为什么还需要 Harbor？</h3>

**Ryan：** Terminal-Bench 要测智能体在电脑上把事做完的能力。我们今天真正想花时间讲的是，怎样才算好好地量了一次？

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 一套基准和一套制题工具"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 39：TBench → Harbor。一套基准和一套制题工具" /></figure>
<span lang="en">TBench → Harbor</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">24:12</time></div></header>
<div>
<h4 id="p39-title">一套基准和一套制题工具</h4>
<p>左栏是团队自己建设一套题、从中得到经验；右栏把经验做成工具，让各领域的人建设自己的题集。右边“百万”表达想支持的规模，不是已发布基准的计数。</p>
</div>
</div>
</div>
</section>

前者给你基准和数据集；后者把我们用来描述、运行评测的办法做成了可以复用的基础设施。下面用 Harbor 讲定义，再回到 Terminal-Bench 里看实例。踩过一次的坑，希望下一位出题者不用从重建整套设施开始再踩一遍。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 哪几件事要改用实验回答？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 40：Eval-driven development。哪几件事要改用实验回答？" /></figure>
<span lang="en">Eval-driven development</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">25:06</time></div></header>
<div>
<h4 id="p40-title">哪几件事要改用实验回答？</h4>
<p>两栏按四行相对：以代码还是以评测为判据，确定还是带随机性，从规则演绎还是靠观测，逐条手写还是从样例学习。Harbor 的定位是让后者更容易反复观察、比较和改进。</p>
</div>
</div>
</div>
</section>

再联系 Alex 开头那张图。对带模型调用的系统，不要以为读过代码就精确知道它会做什么。评测驱动开发，是拿实际观察到的东西来回答这个问题，然后再改智能体。

我会借用 Anthropic 那篇介绍智能体评测的文章里的几张图。推荐大家去读。

<h3 id="unit" tabindex="-1"><time class="recording">26:01</time>–27:55　这次到底测了几题、跑了几遍？</h3>

**Ryan：** 先比较一次模型调用和运行一个智能体。最显眼的区别是环境。收到任务后，智能体在里面不断用工具，环境也在变。到判分时，光做字符串匹配可能不够，还要执行一段检查逻辑。这一个变化就会带来一大批工程问题。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 为什么不能只比对最后一句？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 41：Single-turn vs. agent evaluations。为什么不能只比对最后一句？" /></figure>
<span lang="en">Single-turn vs. agent evaluations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">25:44</time></div></header>
<div>
<h4 id="p41-title">为什么不能只比对最后一句？</h4>
<p>上排把动物设成猫，问趾数，用回答是否等于 18 判分。下排要交付能接入应用的 MCP 服务，给出工具、开发环境和任务，智能体读文件、查文档、编辑、测试，箭头还会返回并更新环境。</p>
</div>
</div>
<p>下排末尾即使声明“做好了”，右边的评分器仍要另跑检查，确认服务真的工作。图中多出来的既是状态变化，也是读取并判断这些变化的成本。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 七个术语各在数什么？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 42：Task · Trial · Trajectory · Harness。七个术语各在数什么？" /></figure>
<span lang="en">Task · Trial · Trajectory · Harness</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">26:41</time></div></header>
<div>
<h4 id="p42-title">七个术语各在数什么？</h4>
<p><strong>任务</strong>规定输入和成功条件；<strong>试次</strong>是做一遍；<strong>基准</strong>是一组有测量目标的任务；<strong>验证器</strong>负责判分；<strong>轨迹</strong>记录这一遍发生的交互。</p>
</div>
</div>
<p><strong>智能体运行框架</strong>把模型接成能行动的系统；<strong>评测框架</strong>负责布置、调度到收分。两者英文都用 harness，发生故障时却要查不同的日志。</p>
</div>
</section>

回到刚才的 CAD 题，提示和环境合起来是输入，怎样算成功由验证器规定。拿 Claude Code 配一个 Opus 模型，在这道题上做一遍，就是一个 trial。重做一遍，就又有一个试次，不是多了一道题。挑一组要测特定能力的题，才组成基准。

每一遍都该能回看工具调用、消息、系统返回和留下的推理记录，那是轨迹。最后别混了两个 harness。课程里讲过，包在模型外面、让它成为智能体的是一个；把整场评测跑下来的又是一个。只有把任务集、评测框架和要评的智能体系统接起来，才真的开跑。

> <strong id="21看最后留下了什么而非是否走过标准步骤" tabindex="-1">编者补充 · 论文 §2.1、图 2</strong>　2.0 的任务定义还明列时限。图中先让智能体在容器中工作，再把测试送进去执行；判的是容器结束时的性质，既不逐条对命令，也不对最后打印的句子。后面讲的分开验证是 Harbor 的另一种安排，不能反推论文图里的实验全用了两个容器。

<h3 id="package" tabindex="-1"><time class="recording">27:55</time>–29:37　既要能换智能体，又要能换机器，题目怎么装？</h3>

**Ryan：** 文章里的许多概念，在 Harbor 里直接变成了格式。看文件树，就能大体知道有哪些部分。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 为什么任务目录里没有指定参赛者？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 43：Task · A self-contained package。为什么任务目录里没有指定参赛者？" /></figure>
<span lang="en">Task · A self-contained package</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">27:55</time></div></header>
<div>
<h4 id="p43-title">为什么任务目录里没有指定参赛者？</h4>
<p>五个设计目标是：不绑定某个智能体、易定义、可迁移、表达力足、能独立运行。让不同选手面对同一份任务，而不是每换一个选手就重写一道题。</p>
</div>
</div>
<p><code>instruction.md</code> 写请求；<code>task.toml</code> 放元数据及编排参数；<code>environment/</code> 描述初始世界；<code>solution/solve.sh</code> 给参考流程；<code>tests/test.sh</code> 是判分入口。包中有解法和测试，不等于开局把它们发给选手。</p>
</div>
</section>

我不想一开始就替这道题选定智能体。只要能把参评系统装进相应环境，题目就应当可以拿来用。也不想让出题人先写大量编排代码：把东西放到相应的位置，就加进来了。这种声明式的包还要能搬到不同设施上，容得下许多种工作，而且每题都自成一体。

现在按目录读一次。指令就是那段提示；配置不只写标签，还能告诉框架怎样组织执行。环境负责描述那台虚拟电脑，常用 Dockerfile，但不是只能用它。接下来经常值得放进去一份解，用来反查题出得对不对。最后是验证器的逻辑。

## 哪些难点是题目自己造出来的？

<h3 id="write" tabindex="-1"><time class="recording">29:37</time>–32:47　一条指令写到多细才够？</h3>

**Ryan：** 目录很短，真正难的是往里面填什么。刚才 Alex 说，评测某种意义上就是给你想实现的能力制定规格。落实到一道题，得回答两句：究竟在测什么？测法对吗？听起来太简单了，可为了把单独一道题做对，有公司会收到数千乃至数万美元的报酬。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 既要问测什么，也要问测准没有"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 44：Writing tasks。既要问测什么，也要问测准没有" /></figure>
<span lang="en">Writing tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">29:49</time></div></header>
<div>
<h4 id="p44-title">既要问测什么，也要问测准没有</h4>
<p>三处会使分数失去意义：题面与评分条件错位；奖励能在目标没完成时出现；场景不真实、不公平，或难点与关心的能力无关。后两种即便评分代码没有报错，也可能发生。</p>
</div>
</div>
</div>
</section>

> **画面 · 29:38–29:49**　讲台一度能看到出题难点，29:43 又切回[任务包](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p43)，随后才完整显示三项难点。

一个难点是要求与判分对齐，一个是防止只拿到分而没干成活。第三个是让题既像真的，又公平、值得做。它逼你回到最开始的问题：为什么要测这件事？

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 三个要求为什么互相拉扯？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 45：Instructions。三个要求为什么互相拉扯？" /></figure>
<span lang="en">Instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">30:52</time></div></header>
<div>
<h4 id="p45-title">三个要求为什么互相拉扯？</h4>
<p>把<strong>结果</strong>规定完整，把<strong>表述</strong>压到必要长度，让口吻像真实请求。遗漏成功标准使人无从判断；写进所有调查步骤又会把本来要测的探索能力拿掉。是否故意留歧义取决于测量目标。</p>
</div>
</div>
</div>
</section>

先讲我们给 Terminal-Bench 写要求时的取舍。要是你的研究问题是系统面对残缺信息会如何应对，当然也可能故意把条件弄差。通常，我们不希望对预期成果还存在歧义。

但完整不等于长。每多塞进一个无关细节，就多一次题面与验证器互不相符的机会。还得写得像人。你平常打开 Claude Code，会给它写十页文档，还是直接让它把某件事做了？

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 从冗长的叶轮说明里删什么？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 46：Original → After feedback · FreeCAD。从冗长的叶轮说明里删什么？" /></figure>
<span lang="en">Original → After feedback · FreeCAD</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">31:58</time></div></header>
<div>
<h4 id="p46-title">从冗长的叶轮说明里删什么？</h4>
<p>原稿列出 FreeCAD 0.21.2，重复两套参数和交付说明。批注建议删去可在环境查到的版本、模板化分节和重复内容。改稿要求脚本保存两个参数化模型，叶片从 12 片改为 6 片，其余尺寸不动。</p>
</div>
</div>
<p>必须保留的约束包括：每个文件由命名对象驱动特征树，只有一个设计体，产出一个实体，不接受烘成固定形状的替代品。背盘直径 192 mm、厚 5 mm，叶片剖面长 80 mm、厚 5 mm、高 34 mm、扭转 50° 等只需列一次。两版都给出 9,000 秒时限。</p>
<p>这与第 38 页只交一个 STEP 成品的题不同。这里改参数后仍须能重建，所以“看起来一样”不足以验收。</p>
</div>
</section>

左边太长了，我不一行行念。看它还没收进基准时是什么样，再对照右边。重复的内容很多，还有些东西进环境看一眼就知道，例如软件版本。另一些说明把本来应该让智能体自己想的事都说破了。删到什么程度？做成事所需的最少信息，刚刚好。

> **读者可以试删一行**　删掉版本，选手还能在环境中查到。删掉“其他尺寸不变”，就很难解释为什么做出一个缩小的六叶片版本要扣分。两种删法不等价。

<h3 id="environment" tabindex="-1"><time class="recording">32:47</time>–35:29　怎样让题更像真的，又不把偶发故障算进来？</h3>

**Ryan：** 环境要模拟的是你真正关心的使用场景。除了提示，还有输入文档、代码和已有状态。比如虚拟电脑上可以有一些进程正在运行，智能体接手时工作并非从零开始。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 把其余输入放在哪里？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 47：Environments。把其余输入放在哪里？" /></figure>
<span lang="en">Environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">32:47</time></div></header>
<div>
<h4 id="p47-title">把其余输入放在哪里？</h4>
<p>环境包括文档、代码、当前状态乃至正在运行的服务。图中主张尽量用真实软件或多容器服务代替仿制品，开放程度按风险取舍。把适合固定的联网依赖预装进镜像，避免把偶发的下载失败算成能力不足。</p>
</div>
</div>
</div>
</section>

人们很容易自己仿一个软件出来。可如果你在意和实际使用有多像，能用真实的软件与服务就更好。开放程度则有代价。比如要不要给网络？每次运行时外面的世界都不一样，题目可能被污染，行动还可能影响无关的人。你不见得愿意让它真的跑去某个德国论坛发帖。

再想想那些时好时坏的失败。真有什么东西必须在试次开始后下载吗？哪些可以提前装好，随镜像一起交付？

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 为什么要给一张海报配十四件素材？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 48：Target image · All candidate assets。为什么要给一张海报配十四件素材？" /></figure>
<span lang="en">Target image · All candidate assets</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">34:27</time></div></header>
<div>
<h4 id="p48-title">为什么要给一张海报配十四件素材？</h4>
<p>左边是带气球、彩带、烟花和人物的 2025 新年海报。中间原有 7 件候选素材；右边改为 14 件，混入颜色不同的气球、另一套旗子和无关人物等。目标图没换。</p>
</div>
</div>
<p>原题几乎告诉了选手哪些东西都要用。改版让它先在像真的素材库里挑对东西，再恢复可编辑的构成。多给材料有时反而更难。</p>
</div>
</section>

比方说，公司有人做过一张海报，你有公司素材库，但成品只剩一张已经压平的位图。现在想改版，还要把过去用到它的地方替换掉，得先恢复一份可编辑的图。

第一版只给了组成成品所必需的素材。这未免太整齐了。后来我们又放进一些完全可能跟它们来自同一个素材包、却没用到这张海报上的东西。选手不能见一件用一件了。难了一些，但这个难点跟真实工作有关系。

<h3 id="qa-isolation" tabindex="-1"><time class="recording">35:29</time>–37:04　问答：沙箱是每题自己建，还是框架替你管？</h3>

**同学：** 不同任务可能要给智能体不同程度的外部访问。你们在 Harbor 里怎么考虑沙箱？

**Ryan：** 你具体是问能不能上网，还是每个运行实例之间怎么隔开？

**同学：** 主要是后面这个。上网的部分也可以讲。

**Ryan：** 实例隔离直接做进 Harbor 了。每道题要独立，连同一道题的两次尝试也得独立。你不想让前一遍留下来的状态、资源跑到下一遍去。

做 Terminal-Bench 的时候，我们一开始主要在本地用 Docker。后来 Alex 提醒我，一台笔记本要跑几百、几千个试次，那得等到什么时候？于是开始用云端沙箱供应方，给每一次运行新的实例、容器，甚至一整台虚拟机。

> **画面 · 36:54–36:57**　投影先后掠过[环境](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p47)、[叶轮说明](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p46)、[指令原则](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p45)、[出题难点](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p44)、目录和[术语](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p42)。36:56 回到目录，36:57 切出整页[任务目录](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p43)，让大家看定义里有没有要求出题人自己写并行调度。

你照这个格式把任务定义好，让框架去运行，隔离是由评测设施提供的。这不是要每位出题者在题目里再实现一遍。

> **辨读**　这一轮回答集中在不同试次不串状态；是否联网的取舍在前面的环境部分，没有在这里给出一条适合所有题的开关规则。

## 什么样的通过才算数？

<h3 id="classify" tabindex="-1"><time class="recording">37:04</time>–39:24　问的是“做对了吗”，为什么要先审判卷人？</h3>

**Ryan：** 我觉得，确定在这个环境里什么才是正确结果，可能是出评测题最难、也最值钱的部分。把验证器看成一个分类器，问题就具体了。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 把验收当成一次分类"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 49：Verifiers · Outcome-based classifiers。把验收当成一次分类" /></figure>
<span lang="en">Verifiers · Outcome-based classifiers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">37:05</time></div></header>
<div>
<h4 id="p49-title">把验收当成一次分类</h4>
<p>“正”指验收通过。做对且放行、没做对且拦住是两种正确判断；错误有放过不合格品（FP）和拒掉合格品（FN）。课件缩写中出现 <code>NP</code>，按口述的 false negative 校为 <code>FN</code>。</p>
</div>
</div>
<p>逐项从需求找到相应检查，再反向确认没有多出的隐形要求。一项需求可能要用多个测试落实；这里的对应关系说的是没有缺口，不是硬凑测试条数。</p>
</div>
</section>

Terminal-Bench 在这里用二元奖励，要么过，要么不过。当然也可以造一个给连续分数的任务。但先看二分类，调分类器会想到什么？误放和错拒。

照要求完全做到了，就应该得到满分。反过来，检查没覆盖到的地方可能让错误解拿 1。拿着指令逐项去验证器里找，反过来再找一遍，就能看出这两种风险。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 让谁判，取决于哪部分难判断"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 50：Code, model and human graders。让谁判，取决于哪部分难判断" /></figure>
<span lang="en">Code, model and human graders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">38:51</time></div></header>
<div>
<h4 id="p50-title">让谁判，取决于哪部分难判断</h4>
<p>左边的程序可比字符串、跑通过与回归检查、静态分析、看状态或工具参数、数交互和词元。它快、便宜、可复现、易定位，却会把没料到的合法形式判错。</p>
</div>
</div>
<p>右上让模型按量表、自然语言断言、成对比较、参考答案或多个评委给分。能看细节和开放输出，但更贵、会波动，要对人工标准校准。右下的专家审阅、众评、抽查、A/B 与评委一致性检查能帮助校准，却受时间和专业人力限制。</p>
</div>
</section>

程序检查好理解，也更稳定；遇到模糊、主观的要求，你可能需要语言模型判断。麻烦在于，我们本来恨不得评分器一点随机性也没有，换成模型就要接受一笔很大的代价。

退后一步看，如果你开发的东西本身是模型验证器，为什么不替它也建一个基准？拿已知应当怎样判的例子去测它，修它，然后再去评被测的智能体。

<h3 id="integrity" tabindex="-1"><time class="recording">39:24</time>–41:54　只传交付物，为什么仍然要防误判？</h3>

**Ryan：** 再来看奖励投机。你希望奖励只在某一种结果出现时才给出。现在有人得到了奖励，但并没有得到那种结果。设施能替你挡掉一些问题，不能替你想清每道题到底在检查什么。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 不能让同一个环境同时控制答卷和成绩"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 51：Reward hacking · Two environments。不能让同一个环境同时控制答卷和成绩" /></figure>
<span lang="en">Reward hacking · Two environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">39:27</time></div></header>
<div>
<h4 id="p51-title">不能让同一个环境同时控制答卷和成绩</h4>
<p>左框是智能体的工作环境，右框是验证环境；箭头只交接需要检查的产物，测试在右框。要限制工作环境，让评分逻辑与工作状态分开；如果产物本身可执行，执行它还需另设隔离。</p>
</div>
</div>
<p>隔离约束的是接触面。验证器若把错误的性质当成成功，即使没有外界干扰，也照样会误判。</p>
</div>
</section>

一种选择是分开工作和验收。先在一边完成工作，把需要的结果收成产物；结束那边的运行，另一边用独立的验证环境检查这些产物。还要想一步：假如提交的就是程序，它的执行也需要隔开。这里既有评测框架得处理的问题，也有出题者必须自己处理的问题。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 形式检查也依赖可信的检查器"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 52：Terminal-Bench Science · A reported attempt。形式检查也依赖可信的检查器" /></figure>
<span lang="en">Terminal-Bench Science · A reported attempt</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">41:38</time></div></header>
<div>
<h4 id="p52-title">形式检查也依赖可信的检查器</h4>
<p>课件引用 Langston Nashold 在 2026 年 9 月 23 日发布的个案，涉及 Lean 证明的验收可信度。帖文描述的是一次<strong>尝试</strong>，不能由此推出某一类题普遍失效，或断言尝试成功。</p>
</div>
</div>
<p>防守上要记录检查器版本，保留可复核的产物，对异常结果独立复验。这里不展开操作过程。</p>
</div>
</section>

> **安全案例的证据边界**　这里按隔离图、课堂所引案例和双语字幕中能核对的防护原则译述。案例提醒我们，形式证明的检查工具也在信任范围内。把“工具给了通过”直接等同于“结论成立”有风险。图中是个案帖文，并非课堂复现实验。

<h3 id="solution" tabindex="-1"><time class="recording">41:54</time>–43:32　明明有现成答案，为什么还要写一个求解程序？</h3>

**Ryan：** 前面我说任务包里常放一份解。并非每个智能体基准都非有解不可，但要查验证器和环境有没有配好，它太有用了。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 参考解要替谁排错？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 53：Solution · Debug the task。参考解要替谁排错？" /></figure>
<span lang="en">Solution · Debug the task</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">41:57</time></div></header>
<div>
<h4 id="p53-title">参考解要替谁排错？</h4>
<p>先用一条可信的工作路径检查环境能不能支持解题，再看验证器是否承认所得结果。只把预先算出的值直接交给测试，可能完全碰不到损坏的依赖。通过一次也不等于穷尽了所有正确解。</p>
</div>
</div>
</div>
</section>

设想我把能过测试的几个值直接写死。那只能告诉我验证器愿意收下这几个值。理想的解应该在给定环境里动手，尽量像智能体那样使用它，才能把环境也测一遍。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 和声题测的是一串约束"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 54：Four-part harmony · A worked constraint problem。和声题测的是一串约束" /></figure>
<span lang="en">Four-part harmony · A worked constraint problem</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">42:30</time></div></header>
<div>
<h4 id="p54-title">和声题测的是一串约束</h4>
<p>题面要求依据给定片段补足四声部、标出和声功能并提交 MusicXML 文件。标记须进入规定的结构；四声部织体、非和弦音、挂留与半音变化也有限制。页中的 XML 片段说明的是标注格式，不是整题答案。</p>
</div>
</div>
<p>能把部分音乐要求写成可判定的规则，才适合这一种验收。满足格式和明列的规则，不等于已经测到了音乐审美。</p>
</div>
</section>

看看这个和声题，字比较小，我说一下大意。这里有一组古典和声规则，能用程序检查。出题人没有把一串现成的音符当作参考解，而是交了一个和智能体可能写出的程序类似的求解器。

<p id="d02" tabindex="-1"><strong>录像多出来的图 · <time class="recording">42:30</time>–43:25</strong>　PDF 下方留白，录像右下却有一幅搜索树示意。起点下面分三层，候选用 A 到 H 标记；图例区分当前路径、被拒和未探索。画面显示第 1 步，共 11 步，当前路径还是空的。这一段未见逐步点击到终点，后面是 Ryan 对求解过程的口述，不是十一帧实录。</p>

它从头往后试，每走到一个位置，就试试可行的组合。哪条规则不满足，退回去，改前面的选择，再往前走。这个回溯求解器得在智能体面对的环境里真的解出题，才算起到了检查作用。

## 运行一次之后，还要养这套题多久？

<h3 id="execution" tabindex="-1"><time class="recording">43:32</time>–45:51　各跑各的，为什么并发还是有上限？</h3>

**Ryan：** 到这里大部分时间都花在造题上。完整的生命周期还有另外两块。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 出完题才走完了哪几步？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 55：Roadmap to Excellent Evals · Development。出完题才走完了哪几步？" /></figure>
<span lang="en">Roadmap to Excellent Evals · Development</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">43:33</time></div></header>
<div>
<h4 id="p55-title">出完题才走完了哪几步？</h4>
<p>图分三列，从 0 编到 8。左列先尽早开始、从人工试题做起、写清任务、覆盖正反例；中列搭可靠的评测框架、慎定评分；右列查轨迹、看是否饱和、长期维护。</p>
</div>
</div>
<p>沿箭头从左列底部进入中列。现在关心的是第 4、5 步：相同的题如何一次次运行，留下可以互相比的结果。</p>
</div>
</section>

看左边，这是刚才谈过的。中间有很大一部分就是评测运行框架，在我们的例子里是 Harbor。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 快，不能以不可比较为代价"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 56：Eval infra。快，不能以不可比较为代价" /></figure>
<span lang="en">Eval infra</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">43:57</time></div></header>
<div>
<h4 id="p56-title">快，不能以不可比较为代价</h4>
<p>可靠指遇到故障能处理；可复现指能重建条件，不保证随机模型给出相同动作；快靠独立试次并行；可迁移要求在本机和云沙箱上仍按同一套规则运行。</p>
</div>
</div>
</div>
</section>

先得可靠，不能动不动就垮掉。再得能复现。智能体本身已经给结果带来了相当大的波动，最好不要再从机器和调度上添一份变动。

再说快。刚才有人问试次隔离，它还带来一个好处：能并行，不必等一题做完才开始下一题。但真做起来，你可能先碰到词元限额，再碰到沙箱数量上限，甚至镜像仓库也限制你能以多高的频率访问它。要把这些瓶颈理顺，得花一些工夫。

最后还要能搬走。开源合作时，别人得能像你一样运行。就算只是公司内用，你也会先在本机开发，再把它部署到大规模环境；两处的结果得能比较。靠实验做决策，就得既知道两组数字可以互比，又能以尽量小的成本尽快拿到它们。

<h3 id="rollout" tabindex="-1"><time class="recording">45:51</time>–47:12　训练、测验和上线运行，共用的究竟是哪一层？</h3>

**Ryan：** 智能体的训练数据和测试数据，从形式上看很相似。就像机器学习里分出来的训练集和测试集。刚才展示的 Harbor 任务格式，也是有人提供给实验室用来训练模型的那种格式。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 一次展开可以服务哪些工作？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 57：Rollout infra · Test / Train / Prod。一次展开可以服务哪些工作？" /></figure>
<span lang="en">Rollout infra · Test / Train / Prod</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">45:52</time></div></header>
<div>
<h4 id="p57-title">一次展开可以服务哪些工作？</h4>
<p>上方五路输入分别是任务、模型、智能体、沙箱和技能，都接到中间的 Harbor rollout 引擎。一次展开就是把系统放进环境，推进到结束，留下记录。</p>
</div>
</div>
<p>下方五路用途是轨迹分析、评测、优化、任务质检和交付物留存。可以共用运行机制，不表示可以拿应当保密的测试样本训练模型。</p>
</div>
</section>

于是评测设施碰到的问题，训练设施中负责展开试次的服务器也会碰到；把智能体放到生产环境里，许多问题照样存在。

> **画面 · 46:17–46:22**　从展开引擎翻回[评测设施的要求](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p56)，再回到引擎。两处共享的是运行条件和记录系统。

看进引擎的箭头。任务跟其他东西分开。所以我能留着同一道题，给它换一个模型、一个智能体，换设施、换沙箱，或者给它接上不同技能。同样的运行底座能用来评测、优化，甚至用来检查这道题本身。

<h3 id="audit" tabindex="-1"><time class="recording">47:12</time>–49:06　程序会有错，题目本身为什么会例外？</h3>

**Ryan：** 最后一栏是维护。无论对 Terminal-Bench 还是别的基准，这件事都很重要。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 同一张图，重心移到右边"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 58：Roadmap to Excellent Evals · Maintenance。同一张图，重心移到右边" /></figure>
<span lang="en">Roadmap to Excellent Evals · Maintenance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">47:12</time></div></header>
<div>
<h4 id="p58-title">同一张图，重心移到右边</h4>
<p>这页与第 55 页同图。第 6 步查过程，别只看总分；第 7 步检查分数是否趋于饱和、旧题还能否区分系统；第 8 步是长期维护。换了模型、依赖或题面，都可能让旧的判断失效。</p>
</div>
</div>
<p class="text-sm text-ink-2">两张路线图的图文相同，画面本身不能区分页号。依课件顺序和这次转入维护的讲述，把第二次展示记在这里。</p>
</div>
</section>

> **画面 · 47:27–47:48**　讲台投影快速退过展开引擎、验收器、海报等旧图。47:32 稳定显示[文件树](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p43)。刚才它说明“好定义”，现在它说明另一件事：每一个目录都可能装了会出错的代码。47:44 之后沿原路翻回，47:49 切到质检图。

既然是一大包软件，就应该预期里面会有 bug，像维护软件包一样维护它。题目交到使用者手里之前，可以先做很重的一轮质量保证。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 为什么要让几类系统做同一道题？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 59：Task QA。为什么要让几类系统做同一道题？" /></figure>
<span lang="en">Task QA</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">47:49</time></div></header>
<div>
<h4 id="p59-title">为什么要让几类系统做同一道题？</h4>
<p>下排从左到右是静态检查、智能体评审、执行参考解的 oracle、前沿智能体和压力测试用的智能体。前两项能直接反馈配置错误或需求遗漏；后几项实际运行，才会产生供复核的行为。</p>
</div>
</div>
<p>图的右下角把轨迹再交给评审找异常。观察对象是<strong>题的质量</strong>，不是拿这轮质检直接给参赛系统排座次。</p>
</div>
</section>

一开始你会不断见到同一类坏写法。认出规律后，就把它变成每题必做的检查。有些配置错误可以用静态程序找出来；要判断一条自然语言要求究竟由验证器的哪一部分保证，往往需要更多理解。

最后得真跑。运行参考解，运行最强的参评系统，另外拿专门做压力测试的智能体查评测的完整性。拿到试次后，还可以让另一个智能体读轨迹，找出值得人回头检查的异常。这里不是所有失败都该记到参赛者头上。

<h3 id="qa-oracle" tabindex="-1"><time class="recording">49:06</time>–49:42　问答：oracle 是先看过答案的模型吗？</h3>

> **画面 · 49:06**　提问刚开始，投影短暂出现下一页的持续维护清单。问题说的仍是[质检图](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p59)里的 oracle。

**同学：** 图里的 oracle 是什么？它有权读答案吗？

**Ryan：** 在这里，它本身就是那份解。虽然也叫 agent，却不是一个模型驱动的智能体。它做的事就是执行参考流程。你当然也可以准备几份不同的解。

把解给一个智能体，再看它会怎么做，倒也是另一种有意思的试验。还可以只给提示，不断缩减提示，看看最少给到哪里它就能做成。这能帮助你判断，题最卡人的地方究竟在哪儿。

> **辨读**　49:13 这一句的尾部不清楚。前一句已明确区分执行解与让模型看解，不能把后一个设想写成 oracle 的工作机制。

<h3 id="qa-inspect" tabindex="-1"><time class="recording">49:42</time>–51:16　追问：做完质检，究竟拿什么去改题？</h3>

**同学：** 是让你自己观察这些运行，看看题目还能怎么改吗？质检具体产出什么？

**Ryan：** 前两类会直接告诉你检查失败，或者给一条警告。比如看看 <code>task.toml</code> 配置是否合规。你也可以规定指令不能超过一万字符之类，那是一个可设的检查，不是这里宣布了统一限额。

> **画面 · 49:58**　再看[质检图](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p59)左侧两条反馈路径。智能体评审也可以问：指令里的每项要求，在验证器里都有着落吗？

有这些信号就回去改。真正跑智能体、读轨迹，还能发现原来没有想到的东西。比如环境里装的那个包，那个版本根本办不了这道题。你以为它难在一个地方，结果模型全卡在另一个地方。装错包显然不是我们本想设的难度。

<details id="2223为什么要审一题好几轮" tabindex="-1"><summary>编者补充 · 论文里怎么从 229 道候选题选到 89 道？</summary>

看 Terminal-Bench 2.0 的 §2.2–2.3。93 位贡献者给出 229 道题，并估计领域专家和初级工程师的完成时间；作者结合难度判断和审题质量选入 89 道。这个子集是特意挑选的，不是从所有电脑工作中随机抽出的。

**规格准确**要查题面允许的终态和测试接受的终态是否一致。**可解**要有一条符合真实工作方式的参考流程，在给定环境内确实能过。**完整性**要防止评分依赖现实中不存在的便利条件。三者不互相替代：存在一条成功路径，不能排除别的合法路径被错拒。

图 3 先画提交清单、自动检查和专家审核：参考解应过，空操作不应过。合入后再跑模型、留轨迹，由审阅人判断失败来自能力还是题目；独立审计发现异常就送修，最后人工决定去留。作者估算，最终保留的每题平均约投入 **3 个审核人时**，未计出题时间。

</details>

<details id="43谁觉得难一定先读图的分母" tabindex="-1"><summary>编者补充 · 谁觉得难？先看图的分母</summary>

为什么还要看机器实际表现？§4.3 图 7 固定 Terminus 2 和所选模型，把平均解决率低于 33.3% 的题放入经验难档。按人的预判分行：“人判难”这一行有 93.3% 也落入难档；“人判中等”那一行仍有 54.5% 落入难档。不能把第一项倒读成“模型难题中有 93.3% 被人判难”。

</details>

<h3 id="versions" tabindex="-1"><time class="recording">51:16</time>–53:41　哪一类修复能省下再跑一遍智能体的钱？</h3>

**Ryan：** 题发出去之前做了质检，外面的人开始用，还是会报错。要修，还要持续改进，不是发布一次就完事了。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 把榜单接回问题单"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 60：CI/CD · Continuous benchmarks。把榜单接回问题单" /></figure>
<span lang="en">CI/CD · Continuous benchmarks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">51:16</time></div></header>
<div>
<h4 id="p60-title">把榜单接回问题单</h4>
<p>新题进入仓库，经 Harbor 运行，结果送到榜单；底部的反馈线把异常送回仓库。图中 <code>v1.1.0</code> 位于 Harbor 下方，不是右侧每一道任务的版本。</p>
</div>
</div>
<p>间歇性失败、设施噪声或不兼容、新模型发现的错拒和异常得分，都会触发维护。只保留最终排名就切断了这条反馈线。</p>
</div>
</section>

更强的新模型会有以前没见过的行为。有的拿到了不该得的奖励；还有一个相反的现象：过去的系统刚开始就跌倒了，根本没机会让我们发现评分有问题。现在它一路走通，交出一份正确的东西，验证器反而不认。两种都该反馈给出题的人。使用量大了，偶发的不稳定和设施问题也更容易浮出来。

我们说设施要快，还包括把钱和资源用得有效。于是给任务设计了一套按改动含义区分的版本号。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 变的是考卷、阅卷规则，还是说明页？"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 61：Versioning · Rerun / Regrade / Reuse。变的是考卷、阅卷规则，还是说明页？" /></figure>
<span lang="en">Versioning · Rerun / Regrade / Reuse</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">52:44</time></div></header>
<div>
<h4 id="p61-title">变的是考卷、阅卷规则，还是说明页？</h4>
<p>左列 <strong>x 加一，重跑</strong>：新增任务，修正过宽或过窄的提示，改数据、工具、智能体资源。选手面对的问题不同了。</p>
</div>
</div>
<p>中列 <strong>y 加一，重判</strong>：修复过严、遗漏或不稳定的验证，重调评委，更改验证资源、奖励，增报指标。前提是旧产物足以重算。</p>
<p>右列 <strong>z 加一，复用</strong>：更新文档、修参考解的偶发失败、固定原依赖或改不影响语义的错字。若所谓固定依赖实际改变了可用能力，就不能按右列处理。</p>
</div>
</section>

> **画面 · 52:51–52:58**　从版本表退到[反馈环](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p60)，随后再进版本表。刚才发现的异常，现在要决定如何修、修完从哪一步开始算。

假设某次运行暴露了判分漏洞，只改验证器，旧试次留下的东西还在，我就能拿它重新判，不必再付一次最贵的费用——让智能体在环境里重新干一遍。

还有的变化连重判都不需要。比如修的是单独运行的参考解，它没有参与先前那些参评系统的试次。反过来，提示的意思确实改了、环境中给的数据和工具确实换了，就得重新做，因为智能体看见的世界不同了。

<h3 id="qa-calendar" tabindex="-1"><time class="recording">53:41</time>–55:35　问答：两个模型相隔一周发布，还是同一张考卷吗？</h3>

**提问：** 前面说那么多模型卡列了 Terminal-Bench。软件要不断修改，基准也在变。要是一个模型这周发布，另一个下周发布，中间题变了，怎么报成绩？

**Ryan：** 可比性确实是我们做基准时明说的目标。第一，我们不是每天发新版。发布会有节奏，给大家留出一个合理的窗口，不至于每次做到一半题就变了。

第二，尽快更新榜单，同时保留历史结果，让大家能回头跟过去的模型比。第三，厂商发布模型时一般会把别的模型也放进比较表，不用读者把以前的数字都背下来。

可我觉得整个行业该再往前走一步。把数字烤在一张 PNG 上太可惜了。让它接到成套的结果，能查每一次试做、每一笔奖励。我们的网站就是想这么做。

> **辨读**　问题里约说“六十张”，[模型卡那页](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p32)大字为 64。嘉宾讲的是发布节奏、历史记录和披露方式，没有保证相邻两周数字天然可比。

<h3 id="trial-view" tabindex="-1"><time class="recording">55:35</time>–56:18　点进一个百分数，应该能看到什么？</h3>

**Ryan：** 这就是我说的结果页。网站上照样有百分比，但你要是从那一行点进去，会看到评测设施产出的丰富得多的信息。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 左边有分数，右边才能查明发生了什么"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 62：Results · Full receipts for every row。左边有分数，右边才能查明发生了什么" /></figure>
<span lang="en">Results · Full receipts for every row</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">55:36</time></div></header>
<div>
<h4 id="p62-title">左边有分数，右边才能查明发生了什么</h4>
<p>图左是<strong>课件里的 4.0 快照</strong>。每行并列模型、外壳、解决率、发布日期、词元与成本。第一行 GPT-6 Astra 配 Codex，58.2% ± 2.8%，1.5B 词元、约 3.3 千美元；第二行 Fable 5.1 配 Claude Code，57.9% ± 3.8%，2.7B、约 6.2 千美元。</p>
</div>
</div>
<p>箭头右侧是数据库切换题的一条试次，状态 Completed，奖励却是 <strong>0.00</strong>。时间条标出环境准备、智能体准备、执行、验证；总时长 1 小时 21 分 21 秒，轨迹 112 步。词元栏把输出 209,680、提示 603,298、缓存 11,473,297 分开，共 12,286,275。</p>
<p>“运行结束”不等于“做对”。左边是汇总，右边是明细；两种尺度的成本和词元不能直接相减。仅凭前两行相差 0.3 个百分点也不能断言谁稳定更强。</p>
</div>
</section>

<p id="d03" tabindex="-1"><strong>画面细读 · <time class="recording">55:36</time>–56:13</strong>　左榜、箭头、右侧试次在同一张图里。沿箭头读到右侧，先找运行状态，再找奖励，往下才是用量、用时和轨迹等标签。嘉宾在解释网站上可以怎么查；这段整页没有显示从点击到加载的现场浏览过程。</p>

有每一步的轨迹，也有时间和成本这些汇总统计。评测设施的日志、智能体框架的日志，两边都要看得见。这样才能还原这次模拟里发生了什么。

<strong id="34排行榜比较的是哪一对系统" tabindex="-1">编者补充 · 不要混榜。</strong> 论文 §3 对支持的模型和智能体搭配至少各跑五遍整套 2.0，共 32,155 个试次。图 1 为每个模型选表现最好的已测外壳，误差线是 95% 置信区间。§4 开头的 63% 是 GPT-5.2 配 Codex CLI，58% 是 Claude Opus 4.5 配 Terminus 2。不能把这两个比例之差解释成“只换模型”的效果，也不能和上面 4.0 的榜直接相减。

<h3 id="offline" tabindex="-1"><time class="recording">56:18</time>–57:23　离线自动评测，还看不到什么？</h3>

**Ryan：** 最后一张内容页是提醒。我们今天从头讲到尾的只是评测的一种：离线、自动化。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 在实验室、产品和人工审阅之间选择"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 63：Methods · Pros and cons。在实验室、产品和人工审阅之间选择" /></figure>
<span lang="en">Methods · Pros and cons</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">56:19</time></div></header>
<div>
<h4 id="p63-title">在实验室、产品和人工审阅之间选择</h4>
<p>左上自动离线测：迭代快、可重复、可随提交运行，不打扰用户，但前期和维护有成本，偏离实际使用会制造信心错觉。左下线上监测：能发现合成题没覆盖的真问题，代价是发现时用户可能已受影响，且要埋点，信号有噪声、常缺标准答案。</p>
</div>
</div>
<p>右上人工读对话，能见细节、建立直觉，但覆盖不一且易疲劳。右下组织多名受训者系统打分，可处理主观判断并校准模型评委，但费时费钱，必须处理分歧，专业领域还需专家。</p>
</div>
</section>

> **画面 · 56:30–56:33**　从比较表很快掠回[结果](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p62)、[版本](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p61)和[持续维护](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p60)，又顺着原路向前。56:32.6 已回到比较表，口头一直在讲自动离线评测。

部署了智能体，还可以看生产轨迹。那里可能有，也可能根本没有一条验证信号，可仍能看出一些离线题抓不到的现象。还有人工评价，问题是很难放大到很大的量。

Harbor 和 Terminal-Bench 专门想把自动离线评测做好，因为它能把试验和改进之间的距离压得很短。先挑对值得往上爬的那座山，再一轮一轮让智能体往上走。

> <strong id="5已经做过的预防不等于消除了全部风险" tabindex="-1">编者补充 · 论文 §5</strong>　固定依赖、预建镜像仍不能冻结外部服务、机器资源或时限执行方式。公开题还要考虑训练污染。作者说在观察过的大量轨迹里没有看到所讨论的一类污染行为，不是证明所有污染都不存在；论文也没有另交一套新的私有测试集。

## 听众把问题带回真实工作

<h3 id="qa-user" tabindex="-1"><time class="recording">57:23</time>–59:58　问答：前台得反复问顾客，怎么可能一开始就写清一切？</h3>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 把问题交回听众"><img src="../../sources/rebuild/lec10/originals/cs329z-10-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Alex Shaw、Ryan Marten · PPT 64：Questions · Evaluating Agents。把问题交回听众" /></figure>
<span lang="en">Questions · Evaluating Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">57:24</time></div></header>
<div>
<h4 id="p64-title">把问题交回听众</h4>
<p>结页仍署 Alex Shaw 和 Ryan Marten，日期同首页。之后不再沿新章节向下讲，而是由听众逐个提出难题，嘉宾调回先前的图说明。</p>
</div>
</div>
<p class="text-sm text-ink-2">问答题页在 57:23.2 已可见，57:24 仍为完整画面。</p>
</div>
</section>

> **57:23–57:34**　掌声。Ryan 离开讲台中央听问题。接下来有些提问没有拍到说话人，按问答轮次标记；专名不清处只保留能辨认的问题。

**同学：** 我用过另一类有电信场景的评测，它会模拟人。你们这里好像是把要求都写进任务。但现实里，智能体常常先问人，再干一段，回来再问。遇到要从人或另一个智能体那里取得额外信息的任务，Harbor 怎么办？

**Ryan：** 完全可以把模拟用户放进环境。比如，对支持 ACP 的智能体，可以把完整指令交给一个扮演用户的智能体，再由它经 ACP 和被评的那个系统来回交流。前面没有细说，环境也能由多个相互连通的容器组成。这只是一种把环境做复杂的方式。Alex，你还有要补充的吗？

> **画面 · 58:27**　画面已从讲台投影切到整张[环境设计](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p47)。这里“完整”的是出题者知道用户要办什么事，不是被测系统必须在第一条消息里拿到全部信息。

**同学追问（59:03 起部分不清）：** 可模拟用户的那个智能体靠得住吗？得先造出它，才能拿它做评测环境吧？

**Alex：** 跟用智能体当评委很像。你又引进一个随机来源，又多了一个得调的模型。没有一劳永逸的办法。也许就给它再建一个评测；具体该怎么评，我现在也说不准。有人专门训练更会模拟用户的模型，再拿它训练更会与用户交互的智能体。一层层往下，还是评测，还是训练。

<h3 id="qa-swe" tabindex="-1"><time class="recording">59:58</time>–1:00:56　问答：SWE-bench 和 Terminal-Bench 最后会合在一起吗？</h3>

**同学：** 它们在考相近的技能吗？将来会不会合并？

**Alex：** 从任务怎么表示来说，SWE-bench 可以看成其中一种情况。SWE-bench 里的工作能用 Terminal-Bench 这种形式表达，反过来不行。

但再看实际选出来的题，SWE-bench 更集中在软件工程。真实仓库里有很大的文件，智能体往往得把多得多的词元放进上下文。Terminal-Bench 则可能这题是数据科学，下一题是软件工程，再下一题是调试，然后是系统设施。种类更多，也不像前者那样直接从实际工作记录里抽取那么多题。

> **辨读**　前一个回答讲表示能力，后一个讲取样分布。没有说两套现有题目在集合上逐项包含，更没有宣布合并。

<h3 id="qa-realism" tabindex="-1"><time class="recording">1:00:56</time>–1:02:57　问答：到底要把现实的哪一面搬进来？</h3>

**同学：** 要是再做下一套基准，怎样造出真正反映大家工作方式的环境？

**Ryan：** 你想追哪一种真实，决定了怎么做。比如要模拟某个人在笔记本上用 Claude Code，那台电脑的文件系统可能特别大。桌面、下载目录到处散着文件，同一份东西还有好几个版本。把这种杂乱也留下来，就是一种真实。

换个目标，智能体要在公司生产环境里工作，周围有一大群微服务和复杂的基础设施同时运转。该重建的是它们，而不一定是某个人凌乱的桌面。

每多考虑一维真实，都在给出题人加一道难题。我们能让 Harbor 尽量有表达力：任务可以带一整个文件系统，也可以通过 Docker Compose 描述一系列容器，让不同的服务同时跑起来。具体要还原到哪一层，仍取决于题和基准。

<h3 id="qa-generalize" tabindex="-1"><time class="recording">1:02:57</time>–1:05:15　追问：一题只测一个小点，凭什么说系统会泛化？</h3>

**现场：** 嘉宾注意到另一位同学先举手，先请她提问，答应随后再回来。

**同学：** 我更想问出题。如果每题都切得很细，盯着一个特定能力，怎么知道这些题公平地代表了底下的能力？一次成功能告诉我们多少关于能力增长或泛化的事？

**Alex：** 这里有一部分是设施、框架、工具能做的，还有一部分只能来自真正懂这项工作的人。做 Terminal-Bench 让我们看到，靠我们这几个人一直出题并不容易扩展。未来十年什么算前沿，不可能都由我们制定基准来决定。

我们更值得把时间花在 Harbor 上。把同样的工具交给专门了解各自工作的人。他们可以挑自己最在乎的一小片任务。检查配置、辅助审题、保护评分、并行运行，还有分析最后的结果，工具都能帮他们分担。

还有一个区别。负责一个具体产品的人很可能**希望自己的题被做满**，因为那意味着他想自动化的工作终于可以自动化了。每个行业、每个产品功能都有这样的评测，加在一起，才可能渐渐给出更一般的能力图景。

> **编者辨读**　这是对如何扩大覆盖面的建议，并没有给出从一次成功外推到所有同类工作的统计保证。

<h3 id="qa-future" tabindex="-1"><time class="recording">1:05:15</time>–1:07:19　问答：到 2036 年，还要做这种题吗？</h3>

**同学：** 两位最初各自为什么做这个项目，之前有什么经历？也想请你们展望一下，十年后的 Harbor 或这类评测会是什么样？

**Ryan：** 十年可够长的。大家已经指出，这种打好包、单独考一件事的形式，不会代表世界上的全部工作。把题弄得这么小是有意的：检验一种能力，最好有成本最低、体积最小的单元测试。

十年后回头看，说不定会觉得它简单得不可思议，就像我们现在惊讶，原来有人整个博士阶段都在研究一句话表达的是正面还是负面情绪。

> **现场 · 1:06:31**　有一声插话没有辨清，随后嘉宾接话，转向近期计划。前面问十年后愿景的两句也有缺词。

眼下我们关心的是下一版。人们在电脑上做的事情多得很，现有基准只取到很窄的一小片。可以把范围做宽，也可以把环境变复杂、任务拉得更长。这些是我们考虑做 Terminal-Bench 5 的方向。将来到第几版会觉得没必要再出一版？我不知道。但眼下还有很多事可做。

<h3 id="qa-motivation" tabindex="-1"><time class="recording">1:07:19</time>–1:08:38　追问：一个点子并不新，为什么还值得投入？</h3>

**同学：** 愿景讲了，能再说说当初为什么加入吗？做这套影响很大的基准以前，你在做什么？

**Alex：** 有时候，想法未必独一无二。特别的是，你愿意把一个实现做到别人觉得投入不成比例的程度。比如，电脑任务究竟能概括到多一般？如果把质量标准抬到当时其他基准觉得不现实的地步，会做出什么？

只要挑的是大家真正在乎的维度，哪怕只把一两个维度往前推到没人推过的地方，就能对社区很有用。对我个人，进入 Terminal-Bench 之前最直接的准备就是 K Prize。另外，团队也太好了，当时有 Mike、Ludwig、Andy、Nicholas Carlini 一起做。

> **辨读**　这一轮谈到 K Prize 的是 Alex。问题虽向两人提出，不能替 Ryan 补写一段这时没有讲的个人履历。

<h3 id="qa-boundary" tabindex="-1"><time class="recording">1:08:38</time>–1:11:48　问答：看前台办完一次业务，就能自动出题吗？</h3>

**同学：** 开头说到牙医诊所。前台工作比编程含糊，验证器也难写。能不能让某个系统观察工作人员怎样操作电脑，再自动生成评测？有多少能让智能体做，哪部分真的还需要人？

> **画面 · 1:09:25–1:09:31**　讲台后面从[环境页](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p47)快速向后翻过海报、评分和维护等图，最后停在[四种评测方法](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p63)。问题正好跨在“线上观察”和“离线测试”两栏之间。

**Ryan：** 从线上观察生成离线评测，是很好的想法。就像你说的，观察前台做事。换成已经上线的产品，也许你看到一次交互，用户气得骂了它，显然出了什么问题。能不能把这次经历变成一个可重建的环境？

通常可以取到那条指令。环境呢，也许能还原一部分。只有一段屏幕记录，和手里真有一份当时的文件系统，可以恢复出来的东西差很远。

最难的还是验证器。你看见有人把工作做对，或者做错，**对一个分类器而言，这才一个点。** 要做好判分，你得想象许多种不同结果，然后在它们之间划出正确的边界。现在有人用合成数据扩展，但问题并不少，也得看题的性质。

假如只有一百份脑力可花，我觉得最值得花的地方就是决定这条边界。一旦有了可信的离线题，整套自动化手段就能对着它一轮轮改进。眼下两边都做一点比较好：从实际工作提取一些状态，整理、合成为可离线重跑的任务，再让人查一遍验证器。如果此后要用它判几千个试次，在这里多花一点人的工夫，会影响后面所有的结果。

> **编者补充**　这是讨论如何抽取评测证据，不是要求采集真实病人资料。练习时用虚构记录；线上信号也只是线索，抱怨不等于已经核实的失败标签。

<h3 id="qa-receipts" tabindex="-1"><time class="recording">1:11:48</time>–1:13:23　最后一问：除了一个分数，公司要把轨迹都交出来吗？</h3>

> **现场 · 1:11:48–1:11:56**　原站转写有一条空记录。镜头留在讲台，不能只据此判定静音。下一条可辨问题点名 Ryan。

**同学：** 你说公司不该只报一个数。那是不是得把所有轨迹都传到网站上？

**Ryan：** 我觉得能这样最好。好多有意思的发现，就是因为能看轨迹。我们公开结果后，社区会有人逐条看，发现那些拿到奖励却有问题的情形，或者意料之外的行为。

> **画面 · 1:12:02 左右**　投影已经从四种方法退回[结果页](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p62)；1:12:18 已切成整页，Ryan 正要举交付物的例子。

有人专门画了一张图，比的是交付物大小。很多题让智能体写脚本，他就把 Opus 和 GPT-6 交上来的那份代码有多大画出来，看哪一边常写得特别长、显得啰嗦。

如果只给你两个数字，说一个拿了 60 分，另一个 55 分，你根本没法再问这类问题。智能体的行为有许许多多维度，做评测是为了便于比较，才把它们压成一维。背后那批记录得留着，才好回过头来回答别的问题。

> **编者辨读**　这是社区读者事后提出的新问题，不是课堂新放的一张代码长度图。行数可以引发复查，不单独证明质量；可追溯也不意味着可以公开含隐私或凭据的原始日志。

**主持人：** 时间到了，请大家再一次用掌声感谢两位嘉宾。

> **片尾**　1:13:18 起转写留空，镜头淡出，1:13:19 重现 Stanford Engineering 字标，至 1:13:23。

## 引用与来源

- [Stanford CS329Z · Fall 2026 课表](https://cs329z.stanford.edu/)第 6 周周一，Laude Institute 的 Ryan Marten、Alex Shaw。[官方课件](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf)共 64 个物理页。卡片页码按文件顺序，非录像章节号；原件未见逐页印刷编号。页面右栏为中文解读，块外为按发言整理的课堂与另标的编者说明。
- Stanford Online，*Terminal-Bench: Evaluating AI Agents | Stanford CS329Z Guest Lecture with Alex Shaw & Ryan Marten*，2026 年 10 月 26 日录制。时间按页头原片，核对英文转写与画面；另抽核常青藤名校课 BV19oWg67EKK 第 10 P 双语硬字幕，不采用转载的时间或许可。字幕把 Ryan 的姓写作 Martin，按课表与题页作 Marten；语意不清的模型名、人名不强补。未获课件整套、字幕或影像公开转载许可，不附原片截图。
- 课表阅读：[Terminal-Bench 项目站](https://www.tbench.ai/)；Mike A. Merrill、Alexander G. Shaw 等，[*Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces*](https://arxiv.org/abs/2601.11868v1)，2026，固定 v1，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 归纳和解释，未复制论文原图。定位：[§2.1–2.3、图 2–3](https://arxiv.org/pdf/2601.11868v1#page=2)，[§3–4 以及第 3 页图 1](https://arxiv.org/pdf/2601.11868v1#page=6)，[§4.3 图 7](https://arxiv.org/pdf/2601.11868v1#page=8)，[§5](https://arxiv.org/pdf/2601.11868v1#page=10)。项目站会更新，不用现榜倒填课堂截图。
- 课上推荐：Anthropic，[*Demystifying evals for AI agents*](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)，2026 年 1 月 9 日，评测结构、判分、路线图和多方法对照见其第 2、4、5、6 节，对应课件第 41–42、50、55、58、63 页。历史引语和案例帖文按投影片说明，不当作另行验证过的一手实验。
