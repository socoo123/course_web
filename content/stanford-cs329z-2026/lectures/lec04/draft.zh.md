---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 第 4 讲 Tool Use · 10 月 5 日
video: Stanford Online · How AI Agents Use Tools: Function Calling & MCP · 1:19:15
license: 课程和英文原页归原作者。正文为按讲授顺序独立撰写的中文译述、图表解读和标明出处的补读。在线原页由浏览器从斯坦福官网载入，未获公开转载原片、课件或字幕许可。
status: 小节按发言分段，卡片按 PDF 物理页定位，时间取官方录像可辨全屏的整秒，投影局部另注。切镜、口述和换页不必同时发生；无画面依据的页不补时间。
---

# 工具使用与函数调用 · 课堂译述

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

## 从检索的局限走向工具

<h3 id="welcome" tabindex="-1"><time class="recording">00:00</time>–01:17　检索做完了，为什么还要学工具？</h3>

今天讲工具使用。先把上周的检索增强生成收个尾。顺着它问下去：智能体为什么需要工具，什么算工具？它怎么学会什么时候该挑哪一个？手里有成千上万种工具，又该怎么办？

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 把调用写出来，谁替它干活？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 1：CS 329Z · Engineering AI Agents · Tool Use。把调用写出来，谁替它干活？" /></figure>
<span lang="en">CS 329Z · Engineering AI Agents · Tool Use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a></div></header>
<div>
<h4 id="p01-title">把调用写出来，谁替它干活？</h4>
<p>Diyi Yang 主讲。上一讲把检索接到生成器前，这一讲把检索也当成一个可以选择的动作。读每个例子时，分别找出模型写的部分和外部程序交回的部分。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面未核。片头校标后切到讲台，只露出空白的投影一角，无法确认是否展示了封面。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 课程安排"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 2：Announcements。课程安排" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a></div></header>
<div>
<h4 id="p02-title">课程安排</h4>
<p>提案样例在 Canvas；算力支持一栏致谢 Google、Tinker、Laude，后面还会补充。第一次作业在讲课当天发布；项目提案截止于 10 月 9 日（周五）。这是当季安排，不是录像发布日期。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面未核。开场投影只露出空白一角，随后全屏已是课程议程，无法确认是否展示了通知页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 从“要不要查”到“有没有做成”"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 3：Lecture Overview。从“要不要查”到“有没有做成”" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">00:10</time></div></header>
<div>
<h4 id="p03-title">从“要不要查”到“有没有做成”</h4>
<p>计划先用 5 分钟收尾 RAG，动机、定义各 5 分钟；Toolformer 15 分钟，多工具选择 10 分钟；接口和评测各 15 分钟。前面问模型怎么学，后面问软件怎么接、效果怎么量。这里是预算，不是章节时间戳。</p>
</div>
</div>
</div>
</section>


前一半从模型出发。后面我们换到写软件的人的位置，谈 REST、函数调用和模型上下文协议（MCP）。最后还要看看工具调用的数据集。光有一套接法还不够，你得能验证它用得对不对。

<h3 id="rag-risk" tabindex="-1"><time class="recording">01:17</time>–03:27　材料已经找到了，为什么还会答错？</h3>

上次讲了很多算法。先退后一步，把 RAG 看成一个设计原则：做任务或回答问题的过程中，可以去取材料，再拿它帮眼前这个忙。今天我更想让大家记住它在哪些地方会失手。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 同一个错答，可能坏在三处"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 4：Issues with RAG。同一个错答，可能坏在三处" /></figure>
<span lang="en">Issues with RAG</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">01:48</time></div></header>
<div>
<h4 id="p04-title">同一个错答，可能坏在三处</h4>
<p>检索端：证据根本没进候选、索引过时，或者越权读到了不该看的东西。阅读端：证据位置不利、被相似但无关的段落干扰，或不同材料互相矛盾。循环端：前一次错误影响下次决策、不知道何时停止，或把外部文本误当成指令。</p>
</div>
</div>
<p>红框圈的是阅读端第一项。要单独测它，就别同时换检索器和问题；把同一份正确材料挪个位置。</p>
<p class="text-sm text-ink-2"><time class="recording">01:48</time> 三栏完整，阅读端尚未加红框。　<time class="recording">03:31</time> 切回全屏，红框已圈住中间遗失。</p>
</div>
</section>


先看检索。假定找到了非常有用的一份资料，可这个智能体本来就没权看。单从相关性上根本看不出这次出了问题。

再看阅读。相似的段落很会干扰人；也可能取回来的材料各有道理。例如问喝牛奶对健康好不好，既能找到列好处的文章，也能找到讲弊端的。该怎么处理互相不一致的证据？

最后看流程。检索、阅读、生成串成一个复合系统，头一步错了，后面还会跟着错。外部文档也可能夹带不可信的指令。这里要把材料当作待核的内容，不能让它替系统决定下一步。安全课会专讲这件事。

<h3 id="position" tabindex="-1"><time class="recording">03:27</time>–06:21　同一篇文档从第 2 位挪到第 13 位呢？</h3>

我们深入看看阅读端的“中间遗失”。先来一道很简单的阅读题。提示说，只能用给定的搜索结果作答，其中可能有用不上的材料。下面放三篇，读完给出高质量的答案。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 第 2 篇有答案，还要加多少篇？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 5：How many documents can we use?。第 2 篇有答案，还要加多少篇？" /></figure>
<span lang="en">How many documents can we use?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">03:40</time></div></header>
<div>
<h4 id="p05-title">第 2 篇有答案，还要加多少篇？</h4>
<p>只能根据给出的检索结果作答，问首届诺贝尔物理学奖得主。第 1 篇提到别的物理研究，第 3 篇提到 1906 年的获奖者；加粗的第 2 篇明确说，1901 年首次颁奖，得主是威廉·康拉德·伦琴。题目要人名，不是年份。</p>
</div>
</div>
</div>
</section>


你们一眼就能找到，第二篇，我特意加了粗。既然这样，为什么不多给问答系统一些？窗口够长的话，索性把整个互联网都给它。还有，如果正确的那篇不在第二，而在第十三、第四十三，或随便哪个位置，结果会变吗？

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 把正确文档移到中间"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 6：Lost in the Middle · Position of the Document with the Answer。把正确文档移到中间" /></figure>
<span lang="en">Lost in the Middle · Position of the Document with the Answer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">04:55</time></div></header>
<div>
<h4 id="p06-title">把正确文档移到中间</h4>
<p>左中右固定 10、20、30 篇，约 2 千、4 千、6 千词元。横轴是含答案那一篇的位置，纵轴是问答正确率（%）。图例区分 Claude 1.3、GPT-3.5 Turbo 及长上下文版本，还有 MPT、LongChat；不是同一模型跑了六次。</p>
</div>
</div>
<p>同色线在一张图里先降后升才是位置效应。右图有的曲线首位约 73%，中段约 50%，末位又回到六成以上；并非每条线都左右对称。另列 GPT-3.5 Turbo 的两种条件：闭卷约 56%，只给相关文档约 88.5%。后者不是把正确文档放在 30 篇之首。</p>
<p class="text-sm text-ink-2"><time class="recording">05:25</time> 课堂手绘 U 形线已经叠在原图上。　<time class="recording">06:05</time> 闭卷和只给相关文档的数值已加红线。</p>
</div>
</section>


会。看这些 U 形线。正确材料排第一，或者排在最后、刚刚读完，往往都用得不错。移到中间就差了。这一点很有意思：不用搜索，大约能答对 56%；只给那一篇好材料，能提到约 88%。有了搜索，再夹进一叠文档，竟然又可能回落到闭卷水平。明明答案就在上下文里，它却没用。

<h3 id="more" tabindex="-1"><time class="recording">06:21</time>–07:40　多找几十篇，谁的成绩提高了？</h3>

换一个横轴。先别管正确材料是第几篇，只问我们一共去找多少篇。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 黄线还在涨，回答已经不再变好"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 7：In practice: LMs cannot use many documents。黄线还在涨，回答已经不再变好" /></figure>
<span lang="en">In practice: LMs cannot use many documents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">06:27</time></div></header>
<div>
<h4 id="p07-title">黄线还在涨，回答已经不再变好</h4>
<p>横轴是检索篇数（5 到 50），纵轴同用百分制。黄线是 Contriever 召回，即多少题的候选中含答案；其他颜色才是各阅读模型答对的比例。10 到 20 篇以后多数阅读曲线接近平台，末端约五六成，黄线却逼近九成。</p>
</div>
</div>
<p>两条线的差距提示有证据却未必用上。它不是逐题失败清单：也可能有题没检到，模型靠记忆碰巧答对。</p>
</div>
</section>


黄线只要找到就得分，取到 50 篇时接近 90%。再看下面几条，给它们十几篇以后，有的几乎不动了，有的还往下走。这中间隔着一大块已经能找回来、却未能转成回答的证据。所以要仔细挑材料、重新排序。即使是“先查再答”这么朴素的原则，也不是查得越多就越好。

<h3 id="citations" tabindex="-1"><time class="recording">07:40</time>–11:34　有链接，能当证据吗？</h3>

一开始大家喜欢 RAG，一个原因就是想治幻觉。如果模型说咖啡对我健康不好，我可以要求它拿出支持这个判断的文章。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 有出处的行程建议还要查什么？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 8：LLMs, citations and hallucinations。有出处的行程建议还要查什么？" /></figure>
<span lang="en">LLMs, citations and hallucinations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">07:43</time></div></header>
<div>
<h4 id="p08-title">有出处的行程建议还要查什么？</h4>
<p>图里让搜索助手为多伦多安排四天行程，连线把带标号的建议指回网页。参考链接给了读者一条核验路径；生成建议的模型也在生成“哪句话该挂哪个标号”。要分别检查链接能否找到、原文是否支持这句建议。</p>
</div>
</div>
</div>
</section>


麻烦在于，给句子配引注的也是大语言模型。你本来指望它替回答作证，它自己却也可能出错。大家也许听过律师用模型写法律文书的事：摆出来的先例相当有说服力，查下去却不是真的。能不能把这个问题量出来？

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 好读、有用，不等于引得对、引得全"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 9：Perceived Utility · Fluency · Citation Precision / Recall。好读、有用，不等于引得对、引得全" /></figure>
<span lang="en">Perceived Utility · Fluency · Citation Precision / Recall</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">08:46</time></div></header>
<div>
<h4 id="p09-title">好读、有用，不等于引得对、引得全</h4>
<p>上面两项是人打的 1–5 分；下面是两个百分数。精确率按引注数算，有多少条支持所附的句子？召回率按生成的句子算，有多少句得到引文充分支持？</p>
</div>
</div>
<table>
<thead><tr><th scope="col">搜索产品</th><th scope="col">有用性</th><th scope="col">流畅度</th><th scope="col">引注精确率</th><th scope="col">引注召回率</th></tr></thead>
<tbody>
<tr><td>Bing Chat</td><td>4.34</td><td>4.40</td><td>89.5%</td><td>58.7%</td></tr>
<tr><td>NeevaAI</td><td>4.48</td><td>4.43</td><td>72.0%</td><td>67.6%</td></tr>
<tr><td>Perplexity</td><td>4.56</td><td>4.51</td><td>72.7%</td><td>68.7%</td></tr>
<tr><td>YouChat</td><td>4.62</td><td>4.59</td><td>63.6%</td><td>11.1%</td></tr>
<tr><td>表列平均</td><td>4.50</td><td>4.48</td><td>74.5%</td><td>51.5%</td></tr>
</tbody></table>
<p>最有用的一行恰恰覆盖最少。原页链接与老师口述都指向长上下文研究；这四套系统和均值实际对应 Liu、Zhang 与 Liang 对生成式搜索可核验性的研究。引文不支持所附句子，不等于网页一定是捏造的。</p>
<p class="text-sm text-ink-2"><time class="recording">09:18</time> 下排的引注精确率、召回率出现。　<time class="recording">09:41</time> 下方两个均值都已圈出。</p>
</div>
</section>


先只让人看回答好不好读、有没有用。五分里有四点五、四点四八，非常不错。换个角度去查它引得对不对，平均只有约 75 分。粗略地说，给你四条，约有一条没起到支持作用。能得到支持的句子比例也不高。所以，就算检索阶段拿到了正确的内容，生成环节依然值得查。

研究圈里也躲不开。去年 NeurIPS 收了很多论文，有团队逐项检查文献，发现至少一百处问题。我们平时恰恰是靠这些文章学习一种算法、进入一个领域的。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 从可疑书目到人工复核"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 10：Hallucinated references · NeurIPS / ICLR。从可疑书目到人工复核" /></figure>
<span lang="en">Hallucinated references · NeurIPS / ICLR</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">10:12</time></div></header>
<div>
<h4 id="p10-title">从可疑书目到人工复核</h4>
<p>左边是对 NeurIPS 2025 接收论文的检查报道：分析 4,841 篇，报告至少 100 项已确认的问题。右边是 ICLR 的处理说明：先用书目数据库筛，再由人复查；标题翻译差异也可能误报。确认虚构才按相关规则处理，留有申诉通道。</p>
</div>
</div>
<p>“100”不能直接解作 100 篇独立论文，更不能作为所有模型的虚构率。两个会的材料分别说明规模和处置，不能合并成一次统计。</p>
<p class="text-sm text-ink-2"><time class="recording">11:02</time> 再切全屏时，ICLR 处理说明盖在报道上。</p>
</div>
</section>


学生做研究、交课程项目也会发生这种事。交上去的东西代表你自己的标准。今年我在 ICLR 做程序主席，同样碰上不少虚构文献，大会最后要按此作出直接拒稿的处理。看到很权威的字眼、一个链接，不要就此认为已经核实了。

<h3 id="needle" tabindex="-1"><time class="recording">11:34</time>–14:51　把一根针埋进二十万词元，模型每次都捞得出来吗？</h3>

最后看一个特别巧的测试。想象一份很长的文档，里面只放一条我们关心的事实。调两个旋钮：文章有多长，事实放多深。然后问个只要读到这句话就能答的问题。理想情况下，既然整篇都给你了，就应该答得出来。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 把一个事实藏在长文的不同深度"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 11：Needle in a Haystack · Claude 2.1 200K。把一个事实藏在长文的不同深度" /></figure>
<span lang="en">Needle in a Haystack · Claude 2.1 200K</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">11:38</time></div></header>
<div>
<h4 id="p11-title">把一个事实藏在长文的不同深度</h4>
<p>横向从约 1 千到 20 万词元，纵向从文首到文末；每格固定长度与埋入深度。绿为检出好，红为差。图下注明试了 35 个深度和 35 种长度，深度并非等距，用 GPT-4 评答案。</p>
</div>
</div>
<p>靠左大多是绿，向右红色扩散，靠近文末的一带仍较稳。寻找预先放进去的一条事实只测“能否取回”，比串起多条矛盾证据简单。</p>
<p class="text-sm text-ink-2"><time class="recording">13:01</time> 手画圈标出左侧短上下文的绿色部分。</p>
</div>
</section>


顺着横轴从左往右读。短的时候差不多全绿；越长，红色侵入得越多，主要在偏上和中间。下面还不错。换句话说，问刚读过的，答得上；隔了好几篇，未必了。这就是第一次看到“能装进二十万词元”和“能可靠地利用它们”相差多远。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 大体是绿的，哪一块仍然失手？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 12：Needle in a Haystack · GPT-4 128K。大体是绿的，哪一块仍然失手？" /></figure>
<span lang="en">Needle in a Haystack · GPT-4 128K</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">13:28</time></div></header>
<div>
<h4 id="p12-title">大体是绿的，哪一块仍然失手？</h4>
<p>GPT-4（1106-preview）这张改为 15 个深度、15 种长度，长文处增加测试次数。约 73K 开始出现非绿色，黑框指向约 100K–128K、文档深度 10%–50% 的区域。色标是正确率，黄格代表部分成功。</p>
</div>
</div>
<p>口述提到约 10% 到 15%，图右注写的是 10% 到 50%。它描述埋入位置，不是错误率。两个模型的最大长度和取点都不同，不应直接按红格总数排榜。</p>
<p class="text-sm text-ink-2"><time class="recording">14:05</time> 横轴的 128K 已被圈出。</p>
</div>
</section>


换一个当时很强的 GPT-4。窗口是 128K。乍一看很好，几乎全绿。再往右，七万三千附近开始有红有黄，尤其注意框里这块。两头的事实比较容易幸存，长上下文中间那部分就没那么可靠了。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 回到三栏：红框之外还剩什么？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 13：Issues with RAG · Reader-side。回到三栏：红框之外还剩什么？" /></figure>
<span lang="en">Issues with RAG · Reader-side</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">14:31</time></div></header>
<div>
<h4 id="p13-title">回到三栏：红框之外还剩什么？</h4>
<p>这一页重列第 4 页的九种风险。刚才的实验特别考查阅读端的位置偏差；调换顺序不能解决索引陈旧、权限泄漏、冲突证据、错误累积或循环不停止。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">16:33</time> 问答中回到这张总结。</p>
</div>
</section>


说了这么多毛病，我依然觉得 RAG 很值得用。它让模型用得上自己没有背下来的外部知识。做智能体时，这还是很好的设计原则。

<h3 id="qa-position" tabindex="-1"><time class="recording">14:51</time>–17:40　问答：为什么偏爱两头？需要外部知识就只能用 RAG 吗？</h3>

**同学：** 可能刚才我漏听了。这个现象有没有直观解释？

> **画面 · 14:56–15:11**　讲台右侧先短暂露出议程下半，随后回到[三篇文档的诺奖题](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p05)。这次只见题框和答案栏。

**杨老师：** 有几种可能。一个角度是注意力：信息很早就出现了，要一路照顾到这种长距离依赖会更难。还有一种想法是，材料太多时可能出现位置上的捷径。好比你很在意昨天出了什么事，上星期早些时候的事却快忘了。这是帮助理解的类比。现在观察到的是模型不能稳定地用好整个上下文，等我们讲记忆，还会再碰到它。

**同学（16:13，老师请他重复问题）：** 如果非要用外部知识，有没有别的路，还是必须走 RAG？

> **16:33 再次全屏**　[检索、阅读和循环](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p13)三栏又回来了。

**杨老师：** 刚才举的是一个局限，不是要推翻它。从大的原则上说，去取一份事实材料，检索本身就是一种工具使用。需要外部数据，我仍然建议先试 RAG。然后在自己的任务上做消融、做有效性检查。别只问答案这一次对不对，换换位置还对吗？拿进来的材料安全吗？有没有不可信的内容在左右它？

## 模型提供调用，环境提供结果

<h3 id="why-tools" tabindex="-1"><time class="recording">17:40</time>–20:59　会做高难数学题，怎么会算错三位数乘法？</h3>

接着说工具。检索已经是一种。再回想 GPT-4 刚出来那阵子：问美国现在的总统是谁，它可能说不知道。问今天星期几，也答不上。奇怪吧，它明明还能做很难的数学题。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 从找材料转向做事情"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 14：Lecture Overview · Why tools?。从找材料转向做事情" /></figure>
<span lang="en">Lecture Overview · Why tools?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">17:45</time></div></header>
<div>
<h4 id="p14-title">从找材料转向做事情</h4>
<p>RAG 一项转灰。接下来连续问两件事：我们希望补上模型的哪种能力？怎样把这种能力接进一个只会生成词元的系统？从这张起注意，PDF 第 14 页的页脚印的是 15。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 同样答不上来，病因不一样"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 15：Current facts · 999 × 867 · o1-mini。同样答不上来，病因不一样" /></figure>
<span lang="en">Current facts · 999 × 867 · o1-mini</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">17:52</time></div></header>
<div>
<h4 id="p15-title">同样答不上来，病因不一样</h4>
<p>先问现任总统、今天星期几。早期模型说明自己拿不到实时信息。随后叠上三位数乘法：示例中 GPT-4 答 824,133，而 867 × (1,000 − 1) = 866,133。黄条的 59% 指这组<strong>三位乘三位</strong>题。</p>
</div>
</div>
<p>最后覆盖上来的热图标题是 o1-mini，口述简称 o1。横、纵轴分别是两个因数的位数，各从 1 到 20，绿表示正确率高，红表示低。右下角大片变红，四位数与很长的数相乘也会失手；并不是说四位乘四位一定错。</p>
<p class="text-sm text-ink-2"><time class="recording">18:20</time> 覆盖三位乘法的错答。　<time class="recording">19:06</time> 切回全屏时叠上 o1-mini 热图。</p>
</div>
</section>


还有 Yejin Choi 报告里那个例子。请它算 999 乘 867。它倒是写出了一个答案，可是错了。三位数相乘只对了 59%，某些难得多的数学考试它说不定还考得更好。

你可以说那时的 GPT-4 不算强。那就换一个专门擅长推理的模型，还是做乘法。先看位数，再看颜色。位数一增加，红色就出来了。人学会了乘法，一般知道位数增加后怎么继续按规则往下做。早期模型要把这个规律推广过去，却不容易。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 把题目做大，哪些方法撑不住？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 16：Zero-shot accuracy · Multiplication, Puzzle, DP。把题目做大，哪些方法撑不住？" /></figure>
<span lang="en">Zero-shot accuracy · Multiplication, Puzzle, DP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">19:56</time></div></header>
<div>
<h4 id="p16-title">把题目做大，哪些方法撑不住？</h4>
<p>读小数刻度，蓝近 1、棕近 0。左图 GPT-4 零样本乘法，两轴都是位数，三位乘三位为 0.59，四位乘四位只剩 0.04；中图用房屋数与属性数控制逻辑谜题规模，大规模组合出现多个 0。</p>
</div>
</div>
<p>右边三条小表是动态规划，横轴为序列长度 2 到 6。GPT-4 从 0.88 到 0.31，GPT-3.5 从 0.51 到 0.04，GPT-3 从 0.30 到 0.04。看整体趋势，不要求每一格都比上一格差。这里比较的是特定测试中的零样本成绩。</p>
</div>
</section>


不止乘法，解谜和动态规划也一样。问题很小，做得相当好；所需步骤越多，正确率就越低。既然它别的方面挺有本事，是不是可以把这一部分交给别人做？

<h3 id="delegate" tabindex="-1"><time class="recording">20:59</time>–23:33　有的是算不准，有的是根本没观察过</h3>

设想问今天帕洛阿尔托天气怎么样。训练语料里要是没有今天的天气，模型怎么知道？小众的事实、新发生的事、公司不公开的数据也有这个问题。另外，它很会处理文字、代码和数学，但现实中还有数据库、各种接口、物理世界和一直变化的状态。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 区分算不稳、没见过、够不着"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 17：Why Tools? · What Agents can do。区分算不稳、没见过、够不着" /></figure>
<span lang="en">Why Tools? · What Agents can do</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">21:00</time></div></header>
<div>
<h4 id="p17-title">区分算不稳、没见过、够不着</h4>
<p>左边列能力缺口，右边给可委托的对象。算术和多步演绎可交给计算器、代码解释器或符号求解与校验程序；要求逐次可核的操作，交给确定性程序。</p>
</div>
</div>
<p>长尾事实、训练截止后的新闻、企业私有资料，分别需要搜索、实时接口、获准访问的内部检索。数据库或其他非语言接口靠函数调用或 MCP 接入；观察和改变现实靠浏览器、机器人、时钟、传感器和行情源。右侧两幅漫画作有无工具的反差，不是实验结果。</p>
<p class="text-sm text-ink-2"><time class="recording">22:11</time> 右边增列对应的工具；在本次全屏区间未见 PDF 最右的两幅漫画。</p>
</div>
</section>


三位乘三位都不稳？给个计算器。很难在回答里把动态规划一路算完？让它写程序。别的研究领域早就有符号求解器、验证器，可以拿来用。要查公司资料，在内部语料上做检索；要读今天的新闻，就接新闻源。浏览器能用，机器人也能接。早年大家争论什么才算智能体时，能不能使用工具就是一条很重要的分界。

<h3 id="external" tabindex="-1"><time class="recording">23:33</time>–27:09　一辆车算这里说的工具吗？</h3>

日常讲话可以把汽车叫工具。可这里讨论的是语言模型看得见什么。它面对的是一个通往外部程序的函数接口，自己生成函数调用和实参。我特别想强调两个词。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 模型写参数，程序在模型之外运行"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 18：Function interface · External execution。模型写参数，程序在模型之外运行" /></figure>
<span lang="en">Function interface · External execution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">23:39</time></div></header>
<div>
<h4 id="p18-title">模型写参数，程序在模型之外运行</h4>
<p>图上半用 get_time() 连接现实，取得下午 3 点；下半把逐步写算式换成调用计算器。(35.223 × 1.6)² ÷ 7 约等于 453.7。前者取得模型未观察到的状态，后者把它本来也能尝试的工作做得更稳。</p>
</div>
</div>
</div>
</section>


一个是**外部**。模型把参数写下来就行，另外有个程序去做。另一个是**函数接口**。摆在模型眼前的不是一辆车，而是名称、签名和参数，都是可以写成字符串的东西。语言模型本来就学过怎么处理文字，沿着这条路接工具也许就容易多了。看图上面，它去问时钟；下面干脆把复杂计算交出去。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 从函数签名读出工具做了什么"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 19：Scenarios of Tool Use。从函数签名读出工具做了什么" /></figure>
<span lang="en">Scenarios of Tool Use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">25:42</time></div></header>
<div>
<h4 id="p19-title">从函数签名读出工具做了什么</h4>
<p>箭头左边是输入，右边是返回类型。查知识可以运行 SQL、搜索或取文档；计算可给公式、执行程序，也可往表里插一行。插行一项返回 None，不能把“没有返回正文”理解为“什么都没做”。</p>
</div>
</div>
<p>和环境打交道能查天气、定位、按日取日程、验证邮箱。非文本工具可操作图像、播放媒体、回答看图问题。问答和翻译也能包成函数：所谓工具并不要求里面没有另一个模型。</p>
<p class="text-sm text-ink-2"><time class="recording">26:38</time> 手画线标出最后一行专用语言模型。</p>
</div>
</section>


除了前面说的知识和计算，还可以查位置、翻日历、处理邮件。比如我想做一张切合这道题的趣图，不必强求这个语言模型自己懂绘画，去叫图像生成工具就行。

尤其注意最后一类。过去训练得很好的机器翻译系统，有人精心维护、很会用你喜欢的语言释义的词典，都可以重新成为工具。这把可用的范围拓宽了很多。

<h3 id="two-calls" tabindex="-1"><time class="recording">27:09</time>–28:25　空着的那一格该由谁来填？</h3>

最后再走一遍。17,423 乘 892 是多少？我一下子不知道，模型也不知道。可它写得出黄色这段文字。特殊标记告诉系统，该请计算器来了。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 暂停在空缺处，让结果接上句子"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 20：Basic Tool Use Examples · calculate / check_weather。暂停在空缺处，让结果接上句子" /></figure>
<span lang="en">Basic Tool Use Examples · calculate / check_weather</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">27:15</time></div></header>
<div>
<h4 id="p20-title">暂停在空缺处，让结果接上句子</h4>
<p>左边黄色部分是要求算 17,423 × 892 的调用，箭头向下送给计算器，返回 15,541,316，才填进回答。右边让天气服务器替换调用位置，得到“今天晴”。图中省了地点等参数，只是说明替换机制。</p>
</div>
</div>
</div>
</section>


右边也一样。今天天气怎么样？其实挺热的。模型发出查天气的请求，外面有仪表盘或数据库可查，把“晴天”送回来。内部传的是这样的参数和字符串。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 接下来要学的是选择"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 21：Lecture Overview · Learning to call tools。接下来要学的是选择" /></figure>
<span lang="en">Lecture Overview · Learning to call tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">28:28</time></div></header>
<div>
<h4 id="p21-title">接下来要学的是选择</h4>
<p>前三项变灰。先只给模型几个工具，看它怎么选择插入位置、工具和参数，再讨论如何扩到许多工具。能把请求写成文本，为学习提供了表达方式，却没给出正确示范。</p>
</div>
</div>
</div>
</section>

<h3 id="qa-types" tabindex="-1"><time class="recording">28:25</time>–30:52　问答：变回字符串，谁保证类型和版本？能现场造一个工具吗？</h3>

**同学：** 早年有接口定义语言、分布式对象和类型检查，都是为了保证能把接口调对。您举的例子却全是字符串。即便类型问题先放一边，语义变了、接口出了新版本，怎么办？调用方负责，还是被调方负责，还是两边都得对得上？

**杨老师：** 后面讲标准接口时会再触及。简短的回答是，模型确实会栽在这里。我们让它生成一串有函数名、有实参的文字。既然它能编出引文，也能把这串东西编错。外面真做类型检查时就可能过不了。这是工具使用很大的一类失败。

**同学（29:46）：** 它调用函数的时候，能不能自己写一段 Python，连这个工具也自己造出来？

**杨老师：** 你是问能不能临时造一个工具？可以。如果模型意识到，给这个任务做个接口、以后都透过接口去做会方便得多，它可以当场生成。已经有人这么研究了。只是新造的东西依然可能有刚才那些错。你以为是它新造的，也可能是记住了别人写过的工具，又照样给了你。

## 怎样从一段普通文字学会用工具？

<h3 id="learn-call" tabindex="-1"><time class="recording">30:52</time>–34:27　没给调用标签，怎么把选工具变成学习问题？</h3>

先预警一下，接下来十五分钟要用一点数学。已经知道工具是什么、为什么要用，换成模型的角度：现在该调吗？调哪一个？一连串选择。学过机器学习的同学，看到这种“做不做、选什么”的问题，应该会想到能不能让它学出来。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 在一段已有文字里插入调用"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 22：LLMs can teach themselves to use tools。在一段已有文字里插入调用" /></figure>
<span lang="en">LLMs can teach themselves to use tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">31:39</time></div></header>
<div>
<h4 id="p22-title">在一段已有文字里插入调用</h4>
<p>Toolformer 学四件事：选哪个 API、何时调、传什么、怎样借结果续写。右图四种颜色各是一种来源：查期刊出版者，算通过比例，把西语 tortuga 译成英语 turtle，检索加州《布朗法案》对地方议事公开的规定。</p>
</div>
</div>
<p>“自教”不是从零发明工具。每种 API 都先给少量人写的示范，模型提出大量候选；能否帮助预测原文，才决定哪条示范留下来。</p>
<p class="text-sm text-ink-2"><time class="recording">33:35</time> 算式与 0.29 已有手写下划线。　<time class="recording">34:33</time> 从五类工具回到四色示例。　<time class="recording">35:48</time> 再次回看插入后的文本。</p>
</div>
</section>


慢一点看右边，先看短的那句。参加测试的人里有 400 人通过。接下来要写出 29%，就得先做除法。在字符串里插一段计算器调用，把 400 除以 1,400，返回约 0.29。于是模型有依据把百分比写回原句。

> **数字校读 · 32:25、32:54**　前一次字幕和双语画面写成 14,000，后面说的是 1,400。投影片和论文图 1 都是 1,400。若按前者，得到的是约 2.86%，不可能接出 29%。Toolformer 作者来自 Meta AI 等机构；原站字幕的 Matlab 不作机构名采用。

再读最上面那一条。《新英格兰医学杂志》是谁的注册商标？到这里，调用问答系统去问出版者是谁，拿到 Massachusetts Medical Society，就能接出缩写 MMS。为什么偏偏在这个位置问，不早一点、晚一点？为什么用问答，不用翻译？这些都要模型学。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 五个接口，五种不同的回包"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 23：Toolformer · Candidate Tools。五个接口，五种不同的回包" /></figure>
<span lang="en">Toolformer · Candidate Tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">33:47</time></div></header>
<div>
<h4 id="p23-title">五个接口，五种不同的回包</h4>
<p>问答直接给匹兹堡的别称；搜索给的是纪念弗洛登战役的相关片段，得自己读。计算器把 3435 × 235 ÷ 9 算到两位小数，得 89,691.67。日历无须传参；翻译把葡语短语转成英语，大意为“泽西最好的学校”。</p>
</div>
</div>
<p>校读：日历格写着星期四、2019 年 3 月 10 日，按公历这一天是星期日。读这里要留意的是空输入也能取回时间状态，不照抄错配的星期。</p>
</div>
</section>


现在的智能体可能有成千上万个工具，这项早期研究先限定五个：问答、计算、搜索、翻译、日历。就用这五个来想，怎样构造训练材料？

<h3 id="train-text" tabindex="-1"><time class="recording">34:27</time>–36:05　把哪种字符串交给 GPT-J 学？</h3>

> **34:33 回翻**　讲台投影刚换过，画面重新全屏显示[四段带调用的文字](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p22)。

刚才那几段有点不像自然语言，但又和普通文字紧密连在一起。干脆做一个数据集，让真正的句子带上这样的 API 调用，再拿来训练。推理时它就知道，看到这样的前文，到了某个地方该生成调用标记，拿到返回又该怎么读。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 把普通语料变成带工具的语料"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 24：Toolformer · Method。把普通语料变成带工具的语料" /></figure>
<span lang="en">Toolformer · Method</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">34:44</time></div></header>
<div>
<h4 id="p24-title">把普通语料变成带工具的语料</h4>
<p>从左读到右：原句切成两段，中间试着插入问题；候选先真实执行，再根据原句后半段评分。保留的问答插回原句，成为新语料，微调图中标为约 6B 的 GPT-J。图里两个问句都合语法，最后只有一个进了训练文本。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">36:03</time> 从实例回到方法总图。</p>
</div>
</section>


这是一种比较早的小模型 GPT-J。先别急着微调，退回来想：起点只有一段普通文字，我要往哪儿插、插什么，才能变成刚才看到的样子？

> **35:48 再看示例**　[文本中的工具调用](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p22)再次出现，36:03 切回[构造语料的总图](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p24)，随后拆开第一步。

<h3 id="sample-execute" tabindex="-1"><time class="recording">36:05</time>–38:00　钢铁之城：先挑位置，还是先问问题？</h3>

举个句子：“匹兹堡又叫钢铁之城。”词这么多，插在哪里本身就是个设计选择。把那个神奇的位置叫作 $i$。

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 第一关：在哪里开始写调用？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 25：Sample API Calls。第一关：在哪里开始写调用？" /></figure>
<span lang="en">Sample API Calls</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">36:09</time></div></header>
<div>
<h4 id="p25-title">第一关：在哪里开始写调用？</h4>
<p>固定一个接口，P(x) 是含示例和待标注原文的提示。每走到位置 i，用原文前 i−1 个词元作前缀，看下一步写出调用起始标记的概率 pᵢ。超过采样阈值 τₛ 的位置才入围，再在该处采样多种实参。</p>
</div>
</div>
<p>图中把问题插在“匹兹堡也被称为”之后。两种问法分别问别名、问所在国家；上标是候选编号，不是乘方。论文还限制候选位置和每处采样数，因此并不穷举每个词和每种调用。</p>
</div>
</section>


看已经给的内容，估计这时开始写调用有多自然。可以对许多位置这么算，再找概率高的位置。选好了，能接的东西仍然很多。问答、计算、搜索，哪一种真正有用？先采出不同候选，接下来真的把它们跑一遍。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 第二关：让外部程序逐个作答"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 26：Execute API Calls。第二关：让外部程序逐个作答" /></figure>
<span lang="en">Execute API Calls</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">37:18</time></div></header>
<div>
<h4 id="p26-title">第二关：让外部程序逐个作答</h4>
<p>同样的前缀，两条调用分别得到 Steel City（钢铁之城）与 United States（美国）。问的都是有关匹兹堡的真问题；“有返回”只是到达第二关，并不说明应该把这个调用教给模型。</p>
</div>
</div>
</div>
</section>


看箭头。我需要一个问答调用，外面的系统替我答了“钢铁之城”。这里不是语言模型把请求和答案一起编完。执行全部发生在外面。

**论文补读 · §2。** 对某个 API，$p_i=p_M(\text{开始调用}\mid P(x),x_{1:i-1})$。超过 $\tau_s$ 的位置若太多，只取前 $k$ 个；每处最多采 $m$ 条，没能结束调用的样本丢掉。课上为方便想象，把不同工具一起拿来举例；论文构造提示时按 API 分开做。

<h3 id="filter" tabindex="-1"><time class="recording">38:00</time>–41:12　试了五次，什么样的返回值得当示范？</h3>

假定我试了五个 API，都给我送回了东西。哪一个应该作为学习的目标？先来看一个很熟悉的交叉熵。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 第三关：回包本身带来了多少信息？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 27：Filter API Calls · Weighted cross-entropy。第三关：回包本身带来了多少信息？" /></figure>
<span lang="en">Filter API Calls · Weighted cross-entropy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">38:00</time></div></header>
<div>
<h4 id="p27-title">第三关：回包本身带来了多少信息？</h4>
<p>固定原文，从第 i 个词元开始，一直算到末尾。每项是原文下一个词元的负对数概率，乘一个随距离衰减的权重。给定同一段后文，损失越小越好。</p>
</div>
</div>
<p>完整条件 L⁺ 提供请求与答案。基线 L⁻ 没有答案，取“根本不写调用”和“写出请求却看不到答案”两种损失的较小者。只有 L⁻ − L⁺ ≥ τ<sub>f</sub> 才留下。这一关的门槛针对损失改善，不是上一关的起始概率。</p>
<p class="text-sm text-ink-2"><time class="recording">38:00</time> 先列加权交叉熵。　<time class="recording">38:52</time> 已圈出距离权重。　<time class="recording">39:06</time> 切回时多出两个比较条件。　<time class="recording">39:11</time> 两条黄底解释出现。　<time class="recording">39:39</time> 底部出现筛选不等式。</p>
</div>
</section>


从位置 $i$ 开始往后看，一直看到句尾。略有不同的是，我给每个词元加了一个权重。紧挨着调用的那些词更重要，隔得很远的就少算一点。

$$
L_i(z)=-\sum_{j=i}^{n} w_{j-i}\log p_M(x_j\mid z,x_{1:j-1}).
$$

比较的时候，先给它全套东西：前文、调用，还有真实执行结果。再问两个问题：根本不调会怎样？发出调用却不让它看到答案又怎样？挑这两个里表现好的那一个，和完整条件比。改善过了门槛，这个调用才值得留。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 别把 1.7 算作工具的功劳"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 28：Filter API Calls · Example。别把 1.7 算作工具的功劳" /></figure>
<span lang="en">Filter API Calls · Example</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">39:54</time></div></header>
<div>
<h4 id="p28-title">别把 1.7 算作工具的功劳</h4>
<p>预测目标始终是“钢铁之城”。不写调用 A 得 2.5，只给问题 B 得 2.1，完整问答 C 得 0.8。改进量是 min(2.5, 2.1) − 0.8 = <strong>1.3</strong>。先写出问题已经赚了 0.4，不能再算到回包头上。</p>
</div>
</div>
<p>右侧绿条是问别称，红条问所在国家。红条答得没错，仍不够帮忙。图中留下绿条；严格说这要求本次门槛不高于 1.3。</p>
<p class="text-sm text-ink-2"><time class="recording">39:56</time> 左侧弹出实际算例。　<time class="recording">40:53</time> 三个损失都已在画面标记。</p>
</div>
</section>


现在把“匹兹堡又叫……”代进去。只看前文，损失 2.5。给了问句、不给答案，这个对照其实很强，只有 2.1。再把答案“钢铁之城”交进去，降到 0.8。损失越小越好，差出来 1.3，看起来不错，留下。你也可以对很多调用重复这个比较，看看谁能把损失降下来。

<details>
<summary>论文补读：为什么打分时放在句首，训练却插回句中？</summary>

筛选时 $z$ 是附加前缀，三次评分用的是同一串已经写好的后文。论文 §2 脚注 3 解释，未经微调的模型还不熟悉突然打断行文的调用，直接塞在中间会干扰打分。选出来以后，才把调用与返回插进原文的目标位置。§4.1 的实际权重与 $\max(0,1-0.2t)$ 成正比，$t=j-i$，前五项和为 3，归一化后首项占三分之一，第六项起为零。

这也是离线和在线的分界。在线还没有后文可供打分。微调后的模型根据前缀决定是否调用，生成到等待返回的箭头时，由运行时暂停解码、执行、补回结果和结束标记，再让它继续。论文用阈值筛选，不要求所有位置只留一个全局冠军。

</details>

<h3 id="qa-cache" tabindex="-1"><time class="recording">41:12</time>–42:26　问答：服务器给了一份缓存的旧答案，分数还可靠吗？</h3>

**同学：** 所以不是只比两段文本，是真的执行、拿回响应？你管不了服务器在做什么。假如它一直给的是缓存答案，这套办法究竟有多稳？

**杨老师：** 对，必须让外部系统执行，再看取回来的结果有多好。完全可能刚好问答服务器停了，什么也拿不到。也可能你传的格式不对，得到错误，或者回来一个错数。能用来判断的就是实际产出的东西。这是要付的代价，也是这种学习办法未必最好的原因。后面会看到做法怎么变。

> **编者辨析**　老师没有说筛选式能检测缓存。一个过时的日期也可能让一段旧报道很好预测；上面的损失并没有检查答案今天是否仍然有效。

<h3 id="results" tabindex="-1"><time class="recording">42:26</time>–43:54　什么分数算有用？小模型在哪些任务上胜了？</h3>

回到刚才的两个问题，在哪儿插、插哪一条。多看几个按损失差算出来的例子。第一句要说周五 3 月 10 日开放，日历帮得上忙。再跟最后一句比，那个问答几乎帮不上忙，分数低得多。同一种办法就能判断这个位置上某次调用是否值得用。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 调用有时反而妨碍续写"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 29：Example Text and Usefulness Scores。调用有时反而妨碍续写" /></figure>
<span lang="en">Example Text and Usefulness Scores</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">42:41</time></div></header>
<div>
<h4 id="p29-title">调用有时反而妨碍续写</h4>
<p>日历报出 2017 年 3 月 9 日周四，便于接出周五 3 月 10 日，得 2.11。比较两个温度时，735 ÷ 499 ≈ 1.47，调用得 1.59。追问“上次和谁在一起”却只得到近似“上一次”的词组，得 −1.23。</p>
</div>
</div>
<p>1.47 是返回的比值，1.59 是损失改善；负分意味着补上结果后反而更难预测原文。</p>
</div>
</section>


Toolformer 刚出来时效果相当好。看这五组任务。它从 GPT-J 微调而来，比 GPT-3 小得多，但看数学、时间信息，再看事实补全和多语言，它确实能在不少地方超过那个大模型。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 小模型接上工具，哪些任务能胜出？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 30：Toolformer Result on Diverse Tasks。小模型接上工具，哪些任务能胜出？" /></figure>
<span lang="en">Toolformer Result on Diverse Tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">43:13</time></div></header>
<div>
<h4 id="p30-title">小模型接上工具，哪些任务能胜出？</h4>
<p>浅蓝、深蓝、橙色分别是 GPT-J、Toolformer 和 GPT-3。原页把前两者都标成 6B，后者 175B。按柱顶数字逐项读，数值越大越好；不同任务的评分口径不同。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">任务</th><th scope="col">GPT-J</th><th scope="col">Toolformer</th><th scope="col">GPT-3</th></tr></thead>
<tbody>
<tr><td>事实补全</td><td>18.3</td><td>33.3</td><td>24.7</td></tr>
<tr><td>问答</td><td>25.3</td><td>31.0</td><td>39.3</td></tr>
<tr><td>数学</td><td>7.7</td><td>37.7</td><td>14.7</td></tr>
<tr><td>时间</td><td>4.0</td><td>27.0</td><td>1.0</td></tr>
<tr><td>多语言</td><td>11.0</td><td>11.0</td><td>4.0</td></tr>
</tbody></table>
<p>数学拉开了 30 分；问答仍是 GPT-3 领先，多语言和 GPT-J 持平。这里的“事实”是补空，不是核验任意陈述真伪。另看论文单项的开关实验，才能尽量把微调和当场执行的收益分开。</p>
</div>
</section>


<details>
<summary>论文补读：成绩提高，是微调的功劳还是计算器的功劳？</summary>

看原论文 §4.2.2 表 4 的 SVAMP 一列。原 GPT-J 为 5.2，继续用不含调用的普通文本微调为 5.0。已经微调好的 Toolformer，解码时关掉 API 是 6.3，开放是 29.4。后一对保持模型不变，差 **23.1 个百分点**。同时，三个算术题集合在一起，97.9% 的样本会求助计算器。这不是答对率。

评的是输出里第一个数，若写成等式则读等号后的第一个数。测试时调用起始标记进入概率前十就可触发，而且一个输入至多调用一次，避免陷入循环。这个成绩不能担保多步调用稳，或把选错运算、传错参数、读错结果三者分开。

</details>

<h3 id="qa-turn" tabindex="-1"><time class="recording">43:54</time>–44:59　问答：现在的智能体也写到半句就切出去吗？</h3>

**同学：** 模型是在输出词元的途中突然转去调用工具，还是智能体用一轮来决定调用什么，下一轮才输出？

**杨老师：** 我正想让大家看这种变化。眼下讲的是每一步都在生成词元，某个词元可能触发工具，结果仍是本次生成的一部分。到后面讲现在的智能体，它可能先决定这道题需要工具，去找一个；试了没用，再换一个。最后会看到一棵尝试不同工具的树。

## 从工具词元到几万个接口

<h3 id="toolken" tabindex="-1"><time class="recording">44:59</time>–46:52　要是把每个工具当作词表里的一个词呢？</h3>

继续。大家已经忍不住往后问了，不过先看这项经典工作的最后一张图。就连 GPT-2 那样的规模，用和不用，变化也很可观。看蓝线和红线的距离，虚线是 GPT-3。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 工具能弥补多少模型规模差距？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 31：GPT-2 Models with and without Toolformer。工具能弥补多少模型规模差距？" /></figure>
<span lang="en">GPT-2 Models with and without Toolformer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">45:08</time></div></header>
<div>
<h4 id="p31-title">工具能弥补多少模型规模差距？</h4>
<p>三幅图依次是 LAMA 事实补全、数学、问答。横轴参数量以百万计，纵轴为各自成绩，量程不完全相同。蓝线开放工具，红线同类微调模型禁用调用，紫虚线为 GPT-3 基准。</p>
</div>
</div>
<p>蓝线不是一开始就占优：最小几档的数学成绩几乎贴着底线。规模增大后，左、中两图越过虚线，右图到最右端仍低于它。不能据此承诺任何小模型接上工具都能胜过大模型。</p>
</div>
</section>


接着刚才的问题想。模型本来就在写下一个词元，突然我们让它去调工具。既然和词的关系这么近，索性把工具也视作一个词呢？ToolkenGPT 把这类词元叫作 toolken，每个工具学一个向量。生成时一旦碰到它，模型就去补完相应参数。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 给每个工具一个词元"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 32：View Tools as “Words”? · ToolkenGPT。给每个工具一个词元" /></figure>
<span lang="en">View Tools as “Words”? · ToolkenGPT</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">45:31</time></div></header>
<div>
<h4 id="p32-title">给每个工具一个词元</h4>
<p>把知识库关系、数学函数、机器人动作的向量排在普通词向量旁边。例题要把 64 米 × 48 米的矩形花园分成一样大、边长尽量长的正方形。先求最大公约数 16 米，再选平方工具，填 16，返回 256 平方米。</p>
</div>
</div>
<p>图上三个箭头分别是切到工具模式、真正执行、把结果填回原来的推理。在推理文本里要写的是 256，不是一段描述“平方是什么”的话。</p>
<p class="text-sm text-ink-2"><time class="recording">46:19</time> 讲台投影已露出嵌入矩阵。　<time class="recording">46:24</time> 切为全屏图解，花园题、模式切换与回填齐全。</p>
</div>
</section>


看这道数学题。算到这里，模型决定要用最大公约数函数。触发，算出来，回填。原来处在推理模式，临时换成工具模式，拿到了数字再回去。图里连求平方也可以这样做。

<h3 id="tool-mode" tabindex="-1"><time class="recording">46:52</time>–48:18　一个词元怎么带出不止一个参数？</h3>

前面简单讲过词嵌入，想为每个词找到稠密表示。工具词元也这样处理。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 词和工具竞争同一个“下一位”"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 33：ToolkenGPT Framework。词和工具竞争同一个“下一位”" /></figure>
<span lang="en">ToolkenGPT Framework</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">46:55</time></div></header>
<div>
<h4 id="p33-title">词和工具竞争同一个“下一位”</h4>
<p>将普通词输出矩阵 Wᵥ 和工具矩阵 W_τ 上下拼接，分别与上一步隐状态相乘打分，再一起做 softmax。先预测到哪个工具，才去补它的参数。</p>
</div>
</div>
<p>蓝框从左到右：触发工具词元、暂停正常续写、把上下文转入带调用示例的提示、靠上下文学习（ICL）补实参、执行并把返回带回原线程。参数并不全塞进那个向量。</p>
</div>
</section>


先预测下一个词元。一旦知道要用工具了，正常生成先停住，移到另一份提示里。看可用工具和示范，把要交给它的参数写好。交出去执行、拿回结果，再回到原来的生成。把这一连串记作“暂停、计算、继续”就好。

$$
P(t_i\mid t_{\lt i})=\operatorname{softmax}([W_v;W_{\tau}]h_{i-1}).
$$

**读式。** 假如原来有一万行普通词，增加两个工具行，就在一万零两个候选里分配概率。选中了“求平方”这一行，只决定了该找谁，还没算出结果。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 答案是 256，监督信号放在哪一格？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 34：Learning Toolken Embeddings。答案是 256，监督信号放在哪一格？" /></figure>
<span lang="en">Learning Toolken Embeddings</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">48:04</time></div></header>
<div>
<h4 id="p34-title">答案是 256，监督信号放在哪一格？</h4>
<p>上行把 256 拆作 2、5、6；下行在 2 处改标 [square]，余下两个数字标成 N/A。训练材料来自有正确调用标注的数据或合成数据。这里的短句单位是平方英尺，借的是同一串数字，不是把花园从米换算成英尺。</p>
</div>
</div>
<p>式子把每个目标的负对数概率乘上“目标不为 N/A”的指示量，再对词位和样本求和。红字简写为只在工具位算损失；照所印公式，普通词只要没标为 N/A 也会计入。可确定的是后两个数字被屏蔽，优化对象是工具向量。</p>
<p class="text-sm text-ink-2"><time class="recording">48:05</time> 出现损失与屏蔽说明。　<time class="recording">48:06</time> 补出训练数据说明。</p>
</div>
</section>


训练时要有一批这样的语料。这里用了很多合成数据，专门训练这些工具词元的向量。

<h3 id="multi-hop" tabindex="-1"><time class="recording">48:18</time>–49:10　一次会选，连着选几次还行吗？</h3>

这套方法效果也不错。但请特别留意表里写着单跳和多跳的两列。多跳就是必须用一串工具，只用一个还做不完。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 选择变多，和必须连着做多步，是两种难"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 35：ToolkenGPT · One-Hop vs. Multi-Hops。选择变多，和必须连着做多步，是两种难" /></figure>
<span lang="en">ToolkenGPT · One-Hop vs. Multi-Hops</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">48:18</time></div></header>
<div>
<h4 id="p35-title">选择变多，和必须连着做多步，是两种难</h4>
<p>左表的括号 4、13 表示工具数。只在 FuncQA 内比较单跳与多跳。右图横轴换成测试涉及的关系数（30、60、100、234），纵轴是正确率。监督版蓝线接近顶部，合成版约从 0.59 掉到 0.25，两条 ICL 线下降更陡，普通提示低位趋平。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">方法</th><th scope="col">GSM8K-XL（4）</th><th scope="col">FuncQA 单跳</th><th scope="col">FuncQA 多跳</th></tr></thead>
<tbody>
<tr><td>零样本 ChatGPT</td><td>0.17</td><td>0.55</td><td>0.09</td></tr>
<tr><td>思维链提示</td><td>0.18</td><td>0.20</td><td>0.03</td></tr>
<tr><td>ReAct</td><td>0.32</td><td>0.57</td><td>0.06</td></tr>
<tr><td>ToolkenGPT</td><td>0.33</td><td>0.73</td><td>0.15</td></tr>
</tbody></table>
<p>口述点到的 0.03 与 0.09 来自不同基线。ToolkenGPT 自己从 0.73 降到 0.15，绝对差 0.58。右图不是同一任务把步数加到 234。</p>
<p class="text-sm text-ink-2"><time class="recording">48:22</time> 加上右图和圈住多跳列的红框。</p>
</div>
</section>


有的单跳分数有零点七、零点五，挺高。一转到多跳，能看到零点零三、零点零九这样的数。早期做工具使用，这就是很大的困难。先停一下。今天数学最多的部分已经过去了，有问题吗？

<h3 id="qa-hops" tabindex="-1"><time class="recording">49:10</time>–50:31　问答：多跳为什么差这么多？每天都有新工具又怎么办？</h3>

**同学：** 多跳为什么这么差？是……还是位置嵌入有问题？

**杨老师：** 可能有几个原因。每一步都多一个选择的自由度，连成序列，组合就大得惊人。再看前面谈过的训练材料，有标准答案的例子，很多不过是一次调用。现在大家期望智能体做更多事，可现实里这种一长串工具使用的好示范并不多。我觉得主要还是搜索空间太大。

**另一位同学（50:11）：** 每天都在出新工具。训练时还没有的那些，怎么知道现在有哪些、哪个更好？

**杨老师：** 很好的问题，过十分钟会谈到。先继续。

> 第一问中另一个备选解释在英文面板和画面字幕里都不够清楚。老师没有把原因确定为位置嵌入。

<h3 id="toolllm" tabindex="-1"><time class="recording">50:31</time>–53:24　五个工具能学，一万六千多个呢？</h3>

前面是早期大家怎么把工具调用引进来。回想 Toolformer，只有五个。现实里可供选择的远不止这些。怎么扩大规模？

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 不止五个，怎么挑？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 36：Lecture Overview · Scaling to many tools。不止五个，怎么挑？" /></figure>
<span lang="en">Lecture Overview · Scaling to many tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">50:48</time></div></header>
<div>
<h4 id="p36-title">不止五个，怎么挑？</h4>
<p>工具学习变灰，保留规模、标准接口和评测三项。议程用 Gorilla 代表规模问题，实际先讲 ToolLLM：一个重在造出大量工具使用过程，一个还要分清错用和虚构。</p>
</div>
</div>
</div>
</section>


先讲 ToolLLM。它让模型用上一万六千多个 API。思路其实很直白，可以看成用现在的办法合成训练数据。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 从一万六千多个接口造出练习题"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 37：ToolLLM · Data Construction and Training。从一万六千多个接口造出练习题" /></figure>
<span lang="en">ToolLLM · Data Construction and Training</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">50:53</time></div></header>
<div>
<h4 id="p37-title">从一万六千多个接口造出练习题</h4>
<p>上排从 RapidAPI 收集接口，生成可能用到它们的指令，再标注求解路径，形成 ToolBench。下排有两种监督信号：“指令与相关接口”给检索器；求解轨迹给 LLaMA 做监督微调（SFT），得到 ToolLLaMA。图中右半仍空着。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">52:21</time> 课堂用红笔圈出 ToolBench。</p>
</div>
</section>


把网上能找到的许多 API 收起来。接着请 ChatGPT 扮演用户：“这里有一种工具，你会提出什么请求，刚好要用上它？”有了输入和可能有用的工具，再请它换个角色：“你碰到了这个问题，有这几种工具，试着解决。”

这次它要真去尝试。一种工具走不通，就换一种。这样留下来的不只是答案，还有怎样解决这道复杂问题的过程。机器模拟用户，又模拟解题者，得到带有解题分支的数据集 ToolBench。

接着就能蒸馏。拿 Meta 的 LLaMA，在这些求解记录上做监督微调，得到会用工具的 ToolLLaMA。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 训练图右侧接上使用过程"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 38：ToolLLM · Inference and ToolEval。训练图右侧接上使用过程" /></figure>
<span lang="en">ToolLLM · Inference and ToolEval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">53:01</time></div></header>
<div>
<h4 id="p38-title">训练图右侧接上使用过程</h4>
<p>这次沿橙色箭头走：用户发指令，神经检索器先缩小范围；ToolLLaMA 从召回的 API 中选、同服务往返，必要时不止一次（×N）。再生成最终答案，交给 ToolEval。工具库的规模不是一次提示要塞入的条目数。</p>
</div>
</div>
<p class="text-sm text-ink-2"><time class="recording">54:45</time> 问答中再次全屏用构造图解释合成任务。</p>
</div>
</section>


到了使用阶段，用户说出要求，先去找合适的 API，交给 ToolLLaMA，最后把答案给用户。这样组织，工具库就能做到刚才说的规模。

<h3 id="qa-distill" tabindex="-1"><time class="recording">53:24</time>–56:11　问答：看不到大模型的内部思考，还能训练领域小模型吗？</h3>

**同学：** 如果我想给自己的领域训练一个小模型，把任务交给最强的大模型，它交回一个成品。但现在有些提供方不再给内部思考轨迹。能不能让它给出到底用了哪些工具，拿这些东西教小模型，让它在这一类任务上也能做得那么好？

**杨老师：** 先澄清一下，这和 Hinton 那类经典知识蒸馏不完全一样。现在常说的另一种蒸馏，是有个很强的模型，如果知道它怎样解决问题，就拿这些过程监督微调小模型。最近不同模型提供方之间也常讨论这件事。

> **54:45 再看构造图**　[工具库、指令和求解路径](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p38)再次全屏。随后老师回身指向图的左半边，解释怎样分两次布置明确的任务。

你可能觉得合成数据看上去不太可靠，真行吗？把它拆成清楚的小任务。第一件事，给一组工具，写一个可能需要它们的用户问题。这件事很明确。第二件，给出问题和可用工具，要求完成这道题、说明做法。会有先做什么、再做什么的过程。我们依然没有触碰模型内部的思考记录。这样得到的数据就可以拿去训练较小的模型。

**同学（55:47）：** 也就是别只拿到最后留在某个文件夹里的成品，还要问它是怎么做出来的？

**杨老师：** 对，把具体任务说清楚，构造一个训练集可能需要分好几步。好，ToolLLM 讲到这里。

## 是选错了，还是编出了接口？

<h3 id="gorilla" tabindex="-1"><time class="recording">56:11</time>–57:36　函数不存在，和找错库，算一种错吗？</h3>

即便到 GPT-4 和 Claude，下面的问题也会发生。用户想把一段录音转成文字，还指定了用 Torch Hub。请对着三列看。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 同一道转写题，三份代码哪里不同？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 39：Arising Issue · Tool Use and Hallucination。同一道转写题，三份代码哪里不同？" /></figure>
<span lang="en">Arising Issue · Tool Use and Hallucination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">56:12</time></div></header>
<div>
<h4 id="p39-title">同一道转写题，三份代码哪里不同？</h4>
<p>要求通过 Torch Hub 把录音转成文字。左列 GPT-4 找对了大方向，图中标红的模型入口 asr 和本地来源设置却不适合这项调用。中列 Claude 把任务归到翻译、改走另一套库，违背了指定接口的约束。</p>
</div>
</div>
<p>右列 Gorilla 在相应仓库选 silero_sst，再交给转写方法。图中绿色勾号是课件判例，不是当前版本实测；某参数在这里用错，也不等于该参数在一切 API 中都不存在。</p>
</div>
</section>


左边的模型在 Torch Hub 里写了个 ASR 的名字，来源还选了本地，跟这个例子需要的接口对不上。它在构造参数时编出了东西。中间这列却去找翻译模块。听起来都和语音有关，可用户要的是转写。接口越相似，越容易发生这种错。右边才是想要的，从指定的位置加载转写模型。

到现在我们只说过对或者不对。能不能教模型在一大堆接口里选，还能特别量出它编造接口有多严重？

<h3 id="rat" tabindex="-1"><time class="recording">57:36</time>–59:57　文档总给对，模型会不会只学会抄？</h3>

伯克利的 Gorilla 想把语言模型和大量 API 连接起来。这里说的多，大约一千六百，只有刚才那个量级的十分之一。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 上半造练习，下半查文档"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 40：Gorilla · LLMs connected with massive APIs。上半造练习，下半查文档" /></figure>
<span lang="en">Gorilla · LLMs connected with massive APIs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">57:37</time></div></header>
<div>
<h4 id="p40-title">上半造练习，下半查文档</h4>
<p>上面从三个模型库收集 1,645 种调用：Torch Hub 94、TensorFlow Hub v2 626、Hugging Face 925。整理为 JSON，借示例生成 16,450 对指令和 API，训练 7B 的 Gorilla。</p>
</div>
</div>
<p>下方以“猫跳舞庆祝”为例。检索路径先找图像生成接口的参考资料，模型产出加载 Stable Diffusion 管线的调用，再由外部执行得到图；蓝线是绕开文档检索的零样本路线。两条线不要串成一次必经过程。</p>
</div>
</section>


构造过程有相似之处。搜集大量调用，这次集中在当时做人工智能常用的模型库里。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 接口卡除了名字，还得收集什么？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 41：Data · Scaling to Many Tools。接口卡除了名字，还得收集什么？" /></figure>
<span lang="en">Data · Scaling to Many Tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">58:02</time></div></header>
<div>
<h4 id="p41-title">接口卡除了名字，还得收集什么？</h4>
<p>把上页的数据整理部分单独展开。记录领域、框架和功能以便匹配请求；名字、调用形式和参数约束决定怎么写；环境要求、示例、性能和描述帮助判断能不能用。再由 GPT-4 构造可能的用户指令。1,645 数的是接口调用条目，不是指令数。</p>
</div>
</div>
</div>
</section>


把它们整理为 JSON，再用 GPT-4 生成一批指令：什么请求，对应什么工具。有了合成数据，照样可以训练一个模型。可这一步真有那么简单吗？如果每次都把正确文档放进提示，模型学会的很可能就是抄。于是只要取错一篇，调用也跟着错。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 训练时故意给错文档"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 42：Retrieval Aware Training。训练时故意给错文档" /></figure>
<span lang="en">Retrieval Aware Training</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">58:50</time></div></header>
<div>
<h4 id="p42-title">训练时故意给错文档</h4>
<p>如果每次把正确文档放到模型眼前，照抄就是有效捷径。检索感知训练在指令微调时混入相关和不相关的文档，让模型也练习识别不该采用的内容。下方仍画了带检索与不检索两路。</p>
</div>
</div>
<p>这里的目标是减少劣质检索对生成的影响。遇到没见过的改版接口，既不能保证凭记忆就对，也不能保证一份搜到的文档就新。</p>
<p class="text-sm text-ink-2"><time class="recording">59:13</time> 补出零样本和带检索的两条推理路径。　<time class="recording">59:44</time> 课堂圈出下游执行图。</p>
</div>
</section>


所以微调时，正确的、错误的检索结果都要见到。希望模型先识别材料对不对，再决定怎样生成。

比如用户想看一群猫跳舞。可以直接让模型作答，也可以从 API 库中找出可以用的接口，选 Stable Diffusion，把这个要求交给它执行。从用户那边只看见最后的图。中间说的这么多过程，放到今天都意味着词元消耗，也就是钱。

<h3 id="ast" tabindex="-1"><time class="recording">59:57</time>–1:01:57　写法稍有不同就算错？试着在真实接口树里找它</h3>

如果直接比字符串，要求太严了。一个 API 调用写得很细，还有版本号。那能不能把生成的调用解析成树？学编程时大家可能就见过把程序转成这种图的做法。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 真的有这个调用吗？再问是不是那一个"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 43：AST Sub-Tree Matching。真的有这个调用吗？再问是不是那一个" /></figure>
<span lang="en">AST Sub-Tree Matching</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">1:00:01</time></div></header>
<div>
<h4 id="p43-title">真的有这个调用吗？再问是不是那一个</h4>
<p>左边把调用表示成抽象语法树（AST）式的路径；右边是从真实接口库整理出的可选分支。顺着 torch、hub、load，选择 pytorch/vision 仓库、densenet121 模型和预训练参数 True。</p>
</div>
</div>
<p>右树还容许 densenet161、densenet201 和其他参数值。选到了存在的错误节点，是选错；整条结构在指定库中无对应，才是这里的幻觉信号。图把仓库版本简化了，不能推成“所有版本可互换”；匹配也没有执行模型。</p>
</div>
</section>


左边是一条调用对应的结构。右边根据真实 API 数据库来建树。现在把左边放进去找，能不能找到那棵子树？匹配上，至少说明在这个库里有这么个合法的选项。

要是找不到，就有理由怀疑模型虚构了数据库里没有的接口。另一种情况是能找到，可挑的节点不对。那当然也是错，但不要把它跟虚构混起来。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 往左上角走，才是两种指标都改善"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 44：Accuracy vs. Hallucination。往左上角走，才是两种指标都改善" /></figure>
<span lang="en">Accuracy vs. Hallucination</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">1:01:26</time></div></header>
<div>
<h4 id="p44-title">往左上角走，才是两种指标都改善</h4>
<p>上排固定 GPT 检索器，横向比较五个模型，纵轴是正确率。下排散点的横轴是幻觉、纵轴是准确，分别比较零样本、BM25、GPT 检索和理想检索。星号是 Gorilla。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">库</th><th scope="col">LLaMA</th><th scope="col">GPT-3.5</th><th scope="col">GPT-4</th><th scope="col">Claude</th><th scope="col">Gorilla</th></tr></thead>
<tbody>
<tr><td>Torch Hub</td><td>14.51</td><td>60.21</td><td>59.13</td><td>60.21</td><td>61.82</td></tr>
<tr><td>Hugging Face</td><td>10.17</td><td>47.34</td><td>44.57</td><td>41.37</td><td>47.45</td></tr>
<tr><td>TensorFlow Hub</td><td>15.62</td><td>65.59</td><td>43.94</td><td>55.62</td><td>64.96</td></tr>
</tbody></table>
<p>零样本散点中绿星靠左上；换检索条件，相对位置跟着变。上排最后一组 64.96 低于 65.59，不能读成全胜。AST 是判分方法，图本身没有把训练差异和计分方式的因果效应分离。</p>
<p class="text-sm text-ink-2"><time class="recording">1:01:55</time> 左下零样本一格有课堂标记。</p>
</div>
</section>


模型和基线相比表现不错。我特别想让你们看下面第一格。零样本时把幻觉与准确率放在一起看，用这个基于结构的判法，Gorilla 比许多对照的幻觉少、准确率高。

<h3 id="four-ways" tabindex="-1"><time class="recording">1:01:57</time>–1:04:28　新 API 一来，就得重新训练吗？</h3>

到这里讲了四种经典的学习办法。退远一点看，它们要模型学的都是，何时用哪个接口，交过去什么，结果又怎样取回来。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 四种方法各把知识放在哪儿？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 45：Learning to Use Tools · Summary。四种方法各把知识放在哪儿？" /></figure>
<span lang="en">Learning to Use Tools · Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">1:02:06</time></div></header>
<div>
<h4 id="p45-title">四种方法各把知识放在哪儿？</h4>
<p>表中“何时”是触发依据，“做什么”还涉及构造参数。Toolformer 用筛选后的调用教模型；ToolkenGPT 学工具向量、靠示例补参；后两种直接从合成示范微调何时调和怎样调。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">方法</th><th scope="col">调用表示</th><th scope="col">训练对象与示范</th><th scope="col">本页所列规模</th></tr></thead>
<tbody>
<tr><td>Toolformer</td><td>夹在句中的文字</td><td>GPT-J，自监督筛选</td><td>5 个工具</td></tr>
<tr><td>ToolkenGPT</td><td>一个新增词元</td><td>工具嵌入，标注或合成调用</td><td>234 个工具</td></tr>
<tr><td>ToolLLM</td><td>行动与观察的轨迹</td><td>LLaMA 7B，ChatGPT 求解过程</td><td>约 1.6 万个 API</td></tr>
<tr><td>Gorilla</td><td>文本和调用代码</td><td>LLaMA 7B，GPT-4 合成指令</td><td>约 1,600 个 API</td></tr>
</tbody></table>
<p>工具、知识库关系和 API 不是同一计量单位。这一行只比较各自的试验规模，不是一个统一榜单。</p>
</div>
</section>


现在回到刚才那位同学的问题。新工具天天有。如果把对每一个接口的了解都训进模型，今天添一个，昨天训练的模型又要重训。就算只重训工具向量也不灵活。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 模型学完了，换到做接口的人这边"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 46：Lecture Overview · Standard interfaces。模型学完了，换到做接口的人这边" /></figure>
<span lang="en">Lecture Overview · Standard interfaces</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">1:03:44</time></div></header>
<div>
<h4 id="p46-title">模型学完了，换到做接口的人这边</h4>
<p>只剩标准接口和评测两项。先看调用方要记住多少细节，再看能不能在运行时才发现工具。后一件事回应每天冒出新 API 的问题。</p>
</div>
</div>
</div>
</section>


能不能别老去改模型，换成改工具的说明方式？用一种大家都认识的格式，让模型到了运行的时候，只要能跟对方对上话，就能知道有什么工具、各能做什么。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 更新接口说明，还是更新模型参数？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 47：Why Standard Interfaces?。更新接口说明，还是更新模型参数？" /></figure>
<span lang="en">Why Standard Interfaces?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">1:03:47</time></div></header>
<div>
<h4 id="p47-title">更新接口说明，还是更新模型参数？</h4>
<p>箭头左侧是为一组工具适配模型，右侧是在运行时交付机器能读的说明。变化在于新增工具的接入成本；没有说模型从此不需要学习读说明、选工具，也没有说描述本身会执行。</p>
</div>
</div>
</div>
</section>


这就从学习问题转到工业界怎样用起来方便。前面改模型去适应工具，现在改工具的描述，交给不同模型使用。接下来十五分钟不用再做数学了。我们看三代接口。

## 把工具接入真实应用

<h3 id="interfaces" tabindex="-1"><time class="recording">1:04:28</time>–1:06:55　要不要把互联网改造成智能体更好用的样子？</h3>

工具使用引起过很多争论，有人甚至提议重新设计互联网，让它对智能体更友好。一个原因是我们原先很多 API 的使用说明都是写给人的。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 三列各自省去了什么工作？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 48：REST API · Function Calling · MCP。三列各自省去了什么工作？" /></figure>
<span lang="en">REST API · Function Calling · MCP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">1:04:28</time></div></header>
<div>
<h4 id="p48-title">三列各自省去了什么工作？</h4>
<p>橙列让开发者按文档拼请求，各服务单独处理认证。绿列把工具写成 JSON 模式，模型只报名字和实参，外围程序校验、派发。蓝列让多个应用用同一协议，运行时发现服务器提供的工具、资源和提示。</p>
</div>
</div>
<p>读下面同一行：查旧金山天气，可以写 HTTP 查询，可以提出 get_weather 与城市参数，也可以先列工具再发起调用。它们能同时存在：MCP 工具背后可以是 REST，模型一侧仍可用函数调用。</p>
<p class="text-sm text-ink-2"><time class="recording">1:05:35</time> 已在 REST 例句下方加线。　<time class="recording">1:06:14</time> 中栏函数参数也已有下划线。</p>
</div>
</section>


从左边看起。先给它文档，照着拼出一个请求。GET，查天气，城市等于 SF，人很容易读。中间这列面向开发者和模型，每种工具有一份 JSON 说明。模型只输出名字和参数，外面包一层运行程序，检查这次调用有没有按要求写。工具一换，代码里的定义也要跟着换。

假设现在有很多智能体，想要用许多不同的工具呢？右边这列 MCP 面向整个应用生态。服务端把工具公布出来，客户端用的时候再来问、再来调。同一份服务可以被不同宿主复用。

粗略地记，第一种像是给人读的英文说明，第二种把说明改成模型易读的 JSON 模式，第三种把发现和调用也纳入不同应用能复用的协议。

<h3 id="weather" tabindex="-1"><time class="recording">1:06:55</time>–1:09:18　问的都是斯坦福天气，模型到底交出什么？</h3>

看例子就清楚了。先走 HTTP。我想知道今天斯坦福的天气，GET 后面给出查询地址。回来一个 200，说明请求成功，后面才跟着温度。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 从网址到 74 华氏度，中间约定了什么？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 49：REST APIs · Tools over HTTP。从网址到 74 华氏度，中间约定了什么？" /></figure>
<span lang="en">REST APIs · Tools over HTTP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">1:06:59</time></div></header>
<div>
<h4 id="p49-title">从网址到 74 华氏度，中间约定了什么？</h4>
<p>示例把 Stanford 放在 city 查询参数，向天气服务的当前天气端点发 GET。HTTP 200 表示这次请求成功，响应体另有 temp_f = 74 和 conditions = sunny，才是天气数据。</p>
</div>
</div>
<p>图中 GET 读、POST 新建、PUT 更新、DELETE 删除是常见用法的速记，不是 HTTP 全部方法或所有端点的强制语义。这里假设手读文档；REST 服务也可以另附机器可读的 OpenAPI 说明。</p>
<p class="text-sm text-ink-2"><time class="recording">1:07:17</time> GET 被圈、200 下有红线。　<time class="recording">1:07:26</time> 底部出现对手拼网址的限制说明。</p>
</div>
</section>


常见动作可以先记这四种：GET、POST、PUT、DELETE。问题在于，给模型用，得事先把网址、参数叫什么、响应长什么样都告诉它。

再看函数调用。我记得 OpenAI 在 2023 年夏天左右推出了这种用法，后来很多公司也跟进。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 左边写输入规范，右边只是请求"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 50：Function Calling · Tools as JSON Schemas。左边写输入规范，右边只是请求" /></figure>
<span lang="en">Function Calling · Tools as JSON Schemas</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">1:07:50</time></div></header>
<div>
<h4 id="p50-title">左边写输入规范，右边只是请求</h4>
<p>名字 get_weather，描述是查当前天气；输入必须是对象，必填 city，类型为字符串。右边模型填入 Stanford。这个对象只说“请调用”，里面还没有温度。</p>
</div>
</div>
<p>顺着底下四步读：给模式、收调用、程序派发、结果回到模型。把名字或参数改了，应用维护的模式和实际派发逻辑也要同步；格式通过不能替用户授权。</p>
<p class="text-sm text-ink-2"><time class="recording">1:08:32</time> 底部出现迁移到下一接口时的限制。</p>
</div>
</section>


同一个问题，这次给的是模式，不是网址。它不再随意写一段话，而是按 JSON 报出工具名、填上实参。程序拿到才去执行，结果再回来。早期做提示工程也有这种经验：只提一个问题不容易拿到想要的形式，指定返回 JSON，常常就好办些。

不过每个新工具都要重写这些定义，规模一大还是不方便。

<h3 id="mcp" tabindex="-1"><time class="recording">1:09:18</time>–1:11:28　四个客户端，为什么不是四个用户？</h3>

这就到了第三种。左边是各种人工智能应用，聊天界面、桌面程序、开发环境；右边是文件、数据、Slack、Git 等等。中间只讲一种协议。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 协议放在两端之间，不替任何一端做事"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 51：Model Context Protocol (MCP)。协议放在两端之间，不替任何一端做事" /></figure>
<span lang="en">Model Context Protocol (MCP)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">1:09:19</time></div></header>
<div>
<h4 id="p51-title">协议放在两端之间，不替任何一端做事</h4>
<p>左边是聊天应用、编辑器等宿主，例如 Claude Desktop、Claude Code；右边有 PostgreSQL、文件、Git、Sentry、Slack、地图等。双向箭头表示请求与结果往返。中间统一说 MCP，并没有把所有后端改成同一数据库。</p>
</div>
</div>
</div>
</section>


再往里面拆，先记几个名词。你打开的应用，例如 Claude Desktop，叫宿主。提供文件、数据库或远端能力的是服务端。宿主为了同某个服务打交道建立的连接对象，叫客户端。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 一个宿主、四个客户端、三个服务端"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 52：MCP Architecture · Host, Client, Server。一个宿主、四个客户端、三个服务端" /></figure>
<span lang="en">MCP Architecture · Host, Client, Server</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">1:10:09</time></div></header>
<div>
<h4 id="p52-title">一个宿主、四个客户端、三个服务端</h4>
<p>上面黄色范围是一个宿主。客户端 1 连本地文件服务 A，2 连本地数据库服务 B；3 和 4 各有一条连接，都通往远端 C（如 Sentry）。数的是四条专用连接，不是四名使用者，也不是四台服务器。</p>
</div>
</div>
</div>
</section>


它要握手、拿工具清单、转发调用、带回结果。看上面，有四个客户端，意思是四条连接，不是四位用户。A 管文件，B 管数据库，客户端 3 和 4 却都连到了 C。这样宿主就不必自己去学每一种文件和数据库的专有接法。它只要能讲 MCP，这中间多了一层抽象。

<h3 id="list-call" tabindex="-1"><time class="recording">1:11:28</time>–1:13:02　连上了，怎样知道它提供哪些工具？</h3>

以前讲训练，得一个个算，看什么调用带来的损失小。现在连接已经建立，先直接问对方：“你有什么工具？”

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 先问：你这里能做什么？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 53：MCP · Tool Discovery (tools/list)。先问：你这里能做什么？" /></figure>
<span lang="en">MCP · Tool Discovery (tools/list)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">1:11:26</time></div></header>
<div>
<h4 id="p53-title">先问：你这里能做什么？</h4>
<p>请求用 JSON-RPC 2.0，编号 2。响应也带 2，列出天气工具 weather_current 和计算工具等。前者要求 location 是字符串，units 可以在 metric、imperial 里选；只有 location 列为必填。</p>
</div>
</div>
<p>右边强调每项的名称、说明与 inputSchema。这里返回的是目录，不是天气。图里还有 ttlMs = 300000（5 分钟），不要当成指定版协议必备字段；规范的列表示例另有分页游标。</p>
</div>
</section>


服务端列出清单。每项有名字、说明以及用 JSON 写的输入规范。轮到你读描述、判断这是不是你需要的那一个。接下来才是第二种消息：“工具已经选好了，请拿这些实参运行。”

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 再说：照这些参数运行这个工具"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 54：MCP · Tool Execution (tools/call)。再说：照这些参数运行这个工具" /></figure>
<span lang="en">MCP · Tool Execution (tools/call)</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:12:06</time></div></header>
<div>
<h4 id="p54-title">再说：照这些参数运行这个工具</h4>
<p>这次编号 3。name 选择刚才列出的 weather_current，arguments 里 location 为 Stanford、units 为 imperial。响应编号对应 3，content 数组内的一项文本报告 68°F、局部多云、西风每小时 8 英里，宿主再交给模型。</p>
</div>
</div>
<p>这和第 49 页的 74°F 是两次独立示例，不能拼成一条测温记录。请求编号负责配对；一份有内容的回包也可能在报告错误。</p>
</div>
</section>


先按名字认出清单里的一项，实参得满足它的输入规范。然后才收到结果。第一次看到这么长一串格式的同学可能在想：难道我要在自己的程序里手写这一切？不用。想法是把详细格式的生成交给工具链，我们提供较高层的说明。

> **规范补读**　`tools/list` 和 `tools/call` 都是复数 `tools`。课上把消息简写了。2025-06-18 版还区分协议错误与工具执行错误：后者可能拿到正常的结果对象，里面却有 `isError: true`。别拿“消息成功返回”当作“业务成功”。

<h3 id="lms" tabindex="-1"><time class="recording">1:13:02</time>–1:15:24　能列出“提交成绩”，学生就能给自己打分了吗？</h3>

假设这门课有一套学习管理系统。接口能管作业、提交记录和成绩。用一个叫 FastMCP 的包，就可以指定要访问哪个 API，把它的规范交进去，建立连接。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 三条课程路由，哪条会改变成绩？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 55：Course LMS API → MCP Tools。三条课程路由，哪条会改变成绩？" /></figure>
<span lang="en">Course LMS API → MCP Tools</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:13:10</time></div></header>
<div>
<h4 id="p55-title">三条课程路由，哪条会改变成绩？</h4>
<p>课程管理系统（LMS）里，读取作业对应 list_assignments，读取提交对应 get_submissions，提交分数对应 post_grade。前两条是 GET，最后一条是 POST，红框特别标出它。</p>
</div>
</div>
<p>读黑框的顺序：先给 HTTP 客户端设定服务地址，取 OpenAPI 描述，再让 FastMCP 用这份规范和客户端构造课程服务。这里说明如何映射接口，没有展示给学生开通写成绩权限。</p>
<p class="text-sm text-ink-2"><time class="recording">1:13:10</time> 先给 REST 路由与 FastMCP 代码。　<time class="recording">1:13:22</time> 表右列补齐工具名和箭头，post_grade 被框出。　<time class="recording">1:13:36</time> 代码中取得规范的位置已有红笔标记。</p>
</div>
</section>


想接入的智能体问：你们支持什么？课程这边说，能列作业、取提交记录，甚至能写入成绩。听起来不错。可再想一下，在座各位都可以写智能体来访问课程网站，写分数这件事总不能人人都有权限吧？所以除了接通，还得能控制谁可以用什么。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 同一次请求，为什么有两种凭据？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 56：Inbound vs. Outbound Auth。同一次请求，为什么有两种凭据？" /></figure>
<span lang="en">Inbound vs. Outbound Auth</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:14:23</time></div></header>
<div>
<h4 id="p56-title">同一次请求，为什么有两种凭据？</h4>
<p>智能体进入课程 MCP 服务时，服务校验来者身份；课程服务向下游 LMS 发起请求时，HTTP 客户端使用另一份凭据。图中给的是助教智能体的身份示例。上游不持有下游凭据，下游也不用上游那一份。</p>
</div>
</div>
<p>读代码要分两层：静态令牌校验器说明“谁可以接入”；它本身没有演示逐个核验“能给谁的哪份作业打几分”。工具级、对象级授权仍需由受信一侧落实。</p>
<p class="text-sm text-ink-2"><time class="recording">1:14:23</time> 只列智能体、课程服务、LMS 三方。　<time class="recording">1:14:28</time> 显示入站凭据。　<time class="recording">1:14:29</time> 加上出站凭据。　<time class="recording">1:14:31</time> 退回不带两份凭据的图。　<time class="recording">1:14:37</time> 再次加上入站校验。　<time class="recording">1:14:42</time> 再加出站校验。　<time class="recording">1:14:49</time> 笔迹把智能体和下游凭据分开来讲。</p>
</div>
</section>


> **画面 · 1:14:31 回退**　两份凭据先后短暂出现，随后都被收起。老师从只有三方的图重新讲起，再一条一条加回去。

看中间。课程的 MCP 服务夹在你的智能体和我们的 REST 接口之间。入站先核来者，出去访问课程系统还有另一道。特别有意思的是，智能体看不见我用来访问 LMS 的凭据，LMS 那边也看不见智能体那份。两侧分开，超出允许范围的操作要卡住。

标准接口看起来内容不少，抓住协议怎么变就好。现在用得非常多，是很值得自己试试的一部分。

> **画面辨读**　这里是在讲投影片上的路由表与两段代码。图示没有提供某位学生真的提交过成绩的业务回执。

## 什么才算成功？

<h3 id="bfcl" tabindex="-1"><time class="recording">1:15:24</time>–1:16:55　从哪里开始测一个会调函数的模型？</h3>

最后几分钟，快速给你们几个找数据和评测的入口。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 先定好什么算通过"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 57：Lecture Overview · Evaluating tool use。先定好什么算通过" /></figure>
<span lang="en">Lecture Overview · Evaluating tool use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:15:25</time></div></header>
<div>
<h4 id="p57-title">先定好什么算通过</h4>
<p>议程最后只剩评测。BFCL 看调用能力，ToolBench 有多步轨迹，τ-bench 引入会改变要求的用户和有状态的业务环境。这是课堂选择的三个切面，不表示前两个只能测单步。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · “实时榜单”的这一帧是哪一天的？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 58：BFCL · Leaderboard snapshot, Nov 2025。“实时榜单”的这一帧是哪一天的？" /></figure>
<span lang="en">BFCL · Leaderboard snapshot, Nov 2025</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:15:35</time></div></header>
<div>
<h4 id="p58-title">“实时榜单”的这一帧是哪一天的？</h4>
<p>图注是 2025 年 11 月快照。总分之外还列成本（美元）、搜索、记忆、多轮、非实时和实时单轮 AST。按列比较比只看名次有用。FC 与 Prompt 指调用方式，不是统一配置。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">课件简写</th><th scope="col">总分</th><th scope="col">成本（美元）</th><th scope="col">搜索</th><th scope="col">记忆</th><th scope="col">多轮</th><th scope="col">单轮非实时</th><th scope="col">单轮实时</th></tr></thead>
<tbody>
<tr><td>Claude Opus 4.5</td><td>77.47</td><td>86.55</td><td>84.5</td><td>73.76</td><td>68.38</td><td>88.58</td><td>79.79</td></tr>
<tr><td>Claude Sonnet 4.5</td><td>73.24</td><td>43.73</td><td>81</td><td>64.95</td><td>61.37</td><td>88.65</td><td>81.13</td></tr>
<tr><td>Gemini 3 Pro 预览</td><td>72.51</td><td>298.47</td><td>80</td><td>61.72</td><td>60.75</td><td>90.65</td><td>83.12</td></tr>
<tr><td>GLM-4.6</td><td>72.38</td><td>4.64</td><td>77.5</td><td>55.7</td><td>68</td><td>87.56</td><td>80.9</td></tr>
<tr><td>Grok 4.1 Fast</td><td>69.57</td><td>17.26</td><td>82.5</td><td>53.98</td><td>58.87</td><td>88.27</td><td>78.46</td></tr>
</tbody></table>
<p>例如第三行单轮两列高过第一行，多轮却低。成本按表头保留，不把它解作一次调用的价格。</p>
</div>
</section>


这是伯克利持续更新的函数调用排行榜。要比较不同模型的函数调用能力，可以从这儿看起。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 一次调用，三种判分办法"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 59：Berkeley Function Calling Leaderboard。一次调用，三种判分办法" /></figure>
<span lang="en">Berkeley Function Calling Leaderboard</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:15:50</time></div></header>
<div>
<h4 id="p59-title">一次调用，三种判分办法</h4>
<p>离线比 AST，看结构；真正执行，看得到什么；多步多轮则要看状态发生了什么变化。题型取材于现实请求，涵盖 Python、C++、Java、SQL 等。还会有候选一个也不适用的题，考模型会不会停下。</p>
</div>
</div>
</div>
</section>


有几种判法前面已经见过：看抽象语法树，看执行起来对不对；多步、多轮调用，还能看状态。题目来自现实使用情形，再按不同的分类组织。

也要特意放进一些根本没有合用工具的题。这时模型能不能说“手里的工具解决不了”，而不是不管问什么都硬给一个 API？

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 有几个函数可选，和需要调用几次，不是同一件事"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 60：Multiple · Parallel · Relevance Detection。有几个函数可选，和需要调用几次，不是同一件事" /></figure>
<span lang="en">Multiple · Parallel · Relevance Detection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:16:39</time></div></header>
<div>
<h4 id="p60-title">有几个函数可选，和需要调用几次，不是同一件事</h4>
<p>左列从加法、乘法择一做 2 + 3。中列只给加法，却有 2 + 3 和 4 + 5 两个互不依赖的请求，可以并行，分别是 5 和 9。右列问 2 × 3，只给加法，按本题要求应说明没有合适的直接调用。</p>
</div>
</div>
<p>右侧环图由内向外细分众包、单轮、多轮和智能体题，再区分 AST、相关性、状态与回答匹配、搜索和记忆等。扇区表示样本构成，不是各模型得分。右列测的是能否拒绝不匹配的接口，并非声称加法不能实现乘法。</p>
</div>
</section>


你们打开题集就能看到这种样子。多个可选函数，几次能并行的调用，或者判断到底有没有相关的工具。情形很多。

<h3 id="bench-data" tabindex="-1"><time class="recording">1:16:55</time>–1:17:42　一条请求换成一位会回应的顾客，难在哪里？</h3>

ToolBench 刚才讲过。用合成的方式，让 ChatGPT 尝试解决用户的问题，留下来的材料也能拿来考你自己的工具系统。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 合成题也能用来考工具链"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 61：ToolBench / ToolLLM · 16k Real APIs。合成题也能用来考工具链" /></figure>
<span lang="en">ToolBench / ToolLLM · 16k Real APIs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:16:56</time></div></header>
<div>
<h4 id="p61-title">合成题也能用来考工具链</h4>
<p>图重现从搜集、生成指令、标注解题路径、训练到推理和 ToolEval 的全流程。现在关心的是最右端：拿一条任务，让待评系统自己做，再判有没有完成。</p>
</div>
</div>
<p>原页标题写 16k，项目符号写 6000+。后者只是宽松的下界，不能用它替代精确计数。Qin 等论文摘要写的是从 RapidAPI 收集 49 类共 16,464 个 RESTful API；这些是真接口，用户问题和路径却是自动构造的。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 同一个工具，为什么还有多个 API？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 62：ToolBench · Single-tool and multi-tool instructions。同一个工具，为什么还有多个 API？" /></figure>
<span lang="en">ToolBench · Single-tool and multi-tool instructions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a></div></header>
<div>
<h4 id="p62-title">同一个工具，为什么还有多个 API？</h4>
<p>左图从类别或集合进入具体工具，再到端点。电影类的流媒体查询工具可查服务、片名或类型。按片名查，必填标题和国家，还可限制节目类型、输出语言。接口文档另给请求与返回样例。</p>
</div>
</div>
<p>右图先从一个工具、同类多个工具或同一集合的多个工具抽取 API，再用它们的文档合成请求，并记录哪些接口相关。例如筹划山间观影夜，不见得只要查一个片名。橙色节点是抽中的对象，不是执行成功标记。</p>
<p class="text-sm text-ink-2">仅课件。相邻两页在整秒画面上直接切换，未见本页单独出现。</p>
</div>
</section>


另一个常用的是 τ-bench。这里多了一位顾客。顾客和智能体来回说话，可能要取消航班，也可能想换一班。智能体得根据对话挑对工具，真的让这件事发生。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 改签办不了，能擅自替旅客重订吗？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 63：τ-bench · Tool–Agent–User Interaction。改签办不了，能擅自替旅客重订吗？" /></figure>
<span lang="en">τ-bench · Tool–Agent–User Interaction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:17:13</time></div></header>
<div>
<h4 id="p63-title">改签办不了，能擅自替旅客重订吗？</h4>
<p>左图两份信息分开：智能体读业务规则，模拟用户有自己的出行目标。顾客想把最近一笔去洛杉矶的预订改成同日去旧金山。示例规则说基础经济舱不能改，预订超过 24 小时不能取消。</p>
</div>
</div>
<p>右图先读 JK9019：5 月 14 日 18 时订，当前 5 月 15 日 15 时，相隔 21 小时。智能体说明不能改，可否取消再订？用户随后只要求取消，才写入取消状态。要按最后的确认行动，不能把提出来的备选方案当作全部获批。规则只属于这个模拟环境。</p>
</div>
</section>


**读图补充。** 灰色一行是数据库给的观察，蓝色一行是智能体说的话或发出的动作。注意用户后来改了要求。只生成一句“我可以帮您取消”时，还没有发生下方那次写入。

<h3 id="reliability" tabindex="-1"><time class="recording">1:17:42</time>–1:18:44　八次里成一次，用户就满意吗？</h3>

最后一个评测问题。以前常说 pass@k：试 k 次，有一次做成就算过。但这种多轮互动要的是可靠、一致。用户不会试八遍，只要有一遍行就很高兴。可能第一遍没办成，人家就已经很恼火了。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 都成功，还是至少成功一次？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 64：Pass^k vs. pass@k。都成功，还是至少成功一次？" /></figure>
<span lang="en">Pass^k vs. pass@k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:17:42</time></div></header>
<div>
<h4 id="p64-title">都成功，还是至少成功一次？</h4>
<p>每题独立记录 n 次尝试，其中 c 次成功，再从这份记录里不放回抽 k 次。左式数“抽到的全过”，右式用 1 减“抽到的全败”。分母都是从 n 次里选 k 次的组合数，最后按任务求平均。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">环境</th><th scope="col">数据</th><th scope="col">写 / 非写工具</th><th scope="col">任务</th></tr></thead>
<tbody>
<tr><td>零售</td><td>500 人、50 种商品、1,000 笔订单</td><td>7 / 8</td><td>115</td></tr>
<tr><td>航空</td><td>500 人、300 个航班、2,000 笔预订</td><td>6 / 7</td><td>50</td></tr>
</tbody></table>
<p>k = 1 时两种口径相同；再多抽一次，“至少一次”只会更容易满足，“全部”却只会更难。抽的是评测记录，不是在一个真实订单上反复执行。</p>
<p class="text-sm text-ink-2"><time class="recording">1:17:42</time> 先出现右式：至少一次成功。　<time class="recording">1:17:59</time> 再显示左式：每次都成功。　<time class="recording">1:18:30</time> 底下补上两个领域的任务表。</p>
</div>
</section>


所以这里要另一个量，念作 pass 上标 k。从 n 次里抽 k 次，要求抽到的这 k 次全部成功。这个条件强得多。最初的 τ-bench 包括零售和航空。看一下数字。

**把课件左右两式展开。** 对同一道题，不放回取样；若可选数少于 $k$，相应组合数记 0。先对每题算比例，再对任务求平均：

$$
\begin{gathered}
\mathrm{pass}^{k}=\mathbb{E}_{\text{task}}\!\left[\frac{\binom{c}{k}}{\binom{n}{k}}\right],\\
\mathrm{pass}@k=1-\mathbb{E}_{\text{task}}\!\left[\frac{\binom{n-c}{k}}{\binom{n}{k}}\right].
\end{gathered}
$$

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 一次得分接近，反复做还一样吗？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 65：τ-retail · Pass^1 and reliability curves。一次得分接近，反复做还一样吗？" /></figure>
<span lang="en">τ-retail · Pass^1 and reliability curves</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:18:37</time></div></header>
<div>
<h4 id="p65-title">一次得分接近，反复做还一样吗？</h4>
<p>左表列两个领域的一次成功成绩和按领域等权的平均，Llama 3 用文本 ReAct，其余按表注用函数调用。右上在零售上固定模型比较函数调用、ReAct 和 Act；四组里绿色函数调用柱都最高。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">模型</th><th scope="col">零售</th><th scope="col">航空</th><th scope="col">平均</th></tr></thead>
<tbody>
<tr><td>GPT-4o</td><td>61.2</td><td>35.2</td><td>48.2</td></tr>
<tr><td>GPT-4 Turbo</td><td>57.7</td><td>32.4</td><td>45.1</td></tr>
<tr><td>GPT-4 32k</td><td>56.5</td><td>33.0</td><td>44.8</td></tr>
<tr><td>GPT-3.5 Turbo</td><td>20.0</td><td>10.8</td><td>15.4</td></tr>
<tr><td>Claude 3 Opus</td><td>44.2</td><td>34.7</td><td>39.5</td></tr>
<tr><td>Claude 3 Sonnet</td><td>26.3</td><td>27.6</td><td>27.0</td></tr>
<tr><td>Claude 3 Haiku</td><td>19.0</td><td>14.4</td><td>16.7</td></tr>
<tr><td>Gemini 1.5 Pro</td><td>21.7</td><td>14.0</td><td>17.9</td></tr>
<tr><td>Gemini 1.5 Flash</td><td>17.4</td><td>26.0</td><td>21.7</td></tr>
<tr><td>Mistral Large</td><td>30.7</td><td>22.4</td><td>26.6</td></tr>
<tr><td>Mixtral 8×22B</td><td>17.7</td><td>31.6</td><td>24.7</td></tr>
<tr><td>Llama 3 70B</td><td>14.8</td><td>14.4</td><td>14.6</td></tr>
</tbody></table>
<p>均值沿用表内精度。例如 (61.2 + 35.2) ÷ 2 = 48.2，不按 115 与 50 道题加权。右下横轴 k 是尝试次数，纵轴为百分比；同色虚线向上是至少一次成功，实线向下是全过。不同曲线能读到的最大 k 也不同。</p>
<p class="text-sm text-ink-2"><time class="recording">1:18:38</time> 右边补上柱状图和两组相反的曲线。</p>
</div>
</section>


我最想让你们看下面那张图。上标 k 和 @k 走出来的趋势差得非常远。所以选什么指标一定要小心。

<h3 id="wrap" tabindex="-1"><time class="recording">1:18:44</time>–1:19:10　这几年的任务又增加了什么？</h3>

刚才讲的 τ-bench 是 2024 年的。两年间又有了 τ²-bench、τ-knowledge、τ-voice 等好些变化。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 后来的评测让谁也能行动？"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 66：τ-bench Has Evolved。后来的评测让谁也能行动？" /></figure>
<span lang="en">τ-bench Has Evolved</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:18:52</time></div></header>
<div>
<h4 id="p66-title">后来的评测让谁也能行动？</h4>
<p>按时间由下往上读。2024 年 6 月初版做零售和航空；2025 年 6 月 τ²-bench 加入电信和双边控制，用户也能操作环境，有些步骤只能引导用户自己做。</p>
</div>
</div>
<p>2026 年 2 月的审查修整了五十多项任务中的预期动作、歧义和不可行约束。3 月的 τ-knowledge 要结合约 700 份资料与业务政策，增加银行场景；τ-voice 还考双工对话、口音、噪声和打断。这些不是上一页的同一测试条件。</p>
<p class="text-sm text-ink-2"><time class="recording">1:18:59</time> 录像右下角印 67，官网 PDF 物理第 66 页右下角印 69；据五个里程碑对页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 按出错的层次排查"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 67：Failure Modes in Tool Use。按出错的层次排查" /></figure>
<span lang="en">Failure Modes in Tool Use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a></div></header>
<div>
<h4 id="p67-title">按出错的层次排查</h4>
<p>单次调用看选择、实参和接口是否存在：可能不该调却调了，字段、类型、单位有误，或根本没有该工具。多步看先后与恢复：有没有跳过前提，一直重试同一个错误？</p>
</div>
</div>
<p>对话层面再看政策是否允许、该问用户时有没有擅自猜、同样的任务能不能稳定成功。这里按课件补读，不把三栏扩写成老师在片尾的发言。</p>
<p class="text-sm text-ink-2">画面未核。片尾从时间线切回讲台，投影下角先是空白，随后已是总结页末两行，无法确认中间是否展示了本页。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 把六个问题放回一条调用里"><img src="../../sources/rebuild/lec04/originals/cs329z-04-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 68：Lecture Summary。把六个问题放回一条调用里" /></figure>
<span lang="en">Lecture Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:19:06</time></div></header>
<div>
<h4 id="p68-title">把六个问题放回一条调用里</h4>
<p>先问模型没见过什么、够不着什么；再看 Toolformer 如何自制示范，Gorilla 如何扩展接口并识别虚构。接入时分清手写请求、函数调用和工具发现。</p>
</div>
</div>
<p>判分时看一次调用、多步使用、带用户的真实交互分别缺什么证据。最后查工具选错、参数编错、顺序走错。录像片尾只能从投影下部认出评测与故障两行；其余按 PDF 阅读。</p>
<p class="text-sm text-ink-2">仅见讲台投影局部，无全屏画面。</p>
</div>
</section>


今天就讲到这里。谢谢大家，下次课见。

<h3 id="outro" tabindex="-1"><time class="recording">1:19:10</time>–1:19:15　片尾</h3>

讲台淡出，回到 Stanford Engineering 片尾标识。没有新的讲授。

## 引用与阅读定位

- [Stanford CS329Z，Fall 2026 课表](https://cs329z.stanford.edu/) · Diyi Yang，10 月 5 日，Tool Use & Function Calling。[官方课件 PDF](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf) 的 **PDF 物理页**用于所有定位；从物理第 14 页开始，页脚编号与物理页并不总相等。
- 指定阅读：Timo Schick 等，[Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/pdf/2302.04761v1)，2023，v1 第 1–6 页，图 1–3、§2 和脚注 3、§3 的输入输出、§4.1 的权重、§4.2 及表 4 的解码对照。此处为独立解读，不转载整篇或原图。
- 指定阅读：Shishir G. Patil 等，[Gorilla: Large Language Model Connected with Massive APIs](https://arxiv.org/abs/2305.15334)，2023 预印本，课表列 NeurIPS 2024。摘要用于核对工具文档变动、检索和 APIBench；三组成绩及树的例子取自课件第 39–44 页。
- 指定阅读：[Model Context Protocol，2025-06-18 · Server / Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)，对照 Protocol Messages、Error Handling 和 Security Considerations。课件第 53、54 页是课堂消息示意，不是完整的协议定义。
- 补充校读：Nelson F. Liu、Tianyi Zhang、Percy Liang，[Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848)，2023，摘要中的两种引注指标。区分于第 6 页所引的 [Lost in the Middle](https://arxiv.org/abs/2307.03172)。
- 补充校读：Yujia Qin 等，[ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs](https://arxiv.org/abs/2307.16789)，2023，摘要的接口数和三步构造；Shunyu Yao 等，[τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045)，2024，摘要的模拟用户、数据库目标与一致性。其余图表按课件对应页解读。
- 英文人工字幕用于核对发言，另以双语画面辅助校订，并以对应原页和论文复核数字、名词。口头重复合并；问答按角色译述，不作逐字引语。投影片中的截图、代码和图表按原意说明，不把示例回包当作现场真实交易。
