---
title: 从能续写到能受指挥：中期训练与后训练
lectureId: lec15
kind: 按讲述顺序逐段整理的课堂译述，非逐字翻译
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 15 · Mid/Post-Training · 5 月 18 日
video: Stanford Online · 2oH6PWPrYFo · 79:54
license: 课程与英文课件归原作者，所引图表归各自权利人。课堂译述和中文读图说明由本站整理。
status: 讲述按本片英文字幕定位，画面按官方十秒预览抽样；未核音。65 个物理页各对照一次，4 页局部遮盖。
---

# 从能续写到能受指挥：中期训练与后训练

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

## 一个很会续写的模型，拿来做助手还缺什么？

### 00:05–01:41　回到 GPT-3，你会让它办什么事？

> **片头 · 00:00.000–00:05.240**　这一段没有字幕。00:00 的预览是学院片头。以下正文是课堂译述，小节时间按字幕定位；图下的竖线短注是编者读图说明。「预览约」只标一次看得清的抽样，不是换页时间。点页码可到斯坦福讲义对应页。

好，欢迎回来。今天终于要离开预训练了。处理数据本来就挺乱，接下来这一段更难拿一套干净的规则说清楚。后训练有相当多的地方靠手艺。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="英文课件第 1 页 · 预训练结束后，分界线在哪儿？"><img src="assets/slides/cs336-15-p01.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 01：第 15 讲题页，把中期训练和后训练并列放在预训练之后。" /></figure>
<span lang="en">Lecture 15 · After pretraining</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=10" title="从 00:10 打开原片（新标签页，原站可能有声音）" aria-label="从 00:10 打开原片（新标签页，原站可能有声音）"><time>00:10</time></a></span></div></header>
<div>
<h4 id="p01-title">预训练结束后，分界线在哪儿？</h4>
<p>标题给「预训练之后」加了引号。等讲到第 29、30 页，会看到有的指令数据在所谓的基础模型交付以前就进去了。</p>
</div>
</div>
</div>
</section>

凭前面讲过的东西，你们已经能往一个加强版 GPT-3 的方向做了。再加些算力、再找些数据，当然能把基础模型做得更强。问题是，把这么大、这么强的 GPT-3 交给人用，能拿到的实际好处仍然很有限。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="英文课件第 2 页 · 能帮写文案，就能照单办事吗？"><img src="assets/slides/cs336-15-p02.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 02：左边是文案续写界面，箭头指向右边的问答产品报道；下方分别标有 GPT-3 和 ChatGPT。" /></figure>
<span lang="en">From GPT-3 to an instruction follower</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=90" title="从 01:30 打开原片（新标签页，原站可能有声音）" aria-label="从 01:30 打开原片（新标签页，原站可能有声音）"><time>01:30</time></a></span></div></header>
<div>
<h4 id="p02-title">能帮写文案，就能照单办事吗？</h4>
<p>把两端的使用要求分开。生成几条可供挑选的草稿，偶尔跑题还有人筛；交代一件带约束的事，则希望第一次就按要求完成。页眉用 InstructGPT 指出中间要补的能力。</p>
</div>
</div>
</div>
</section>

假如你第一次接触这类系统就是用 ChatGPT，可能很难想象，再回头跟 GPT-3 打交道会有多困惑：这东西到底拿来干什么？写写广告文案，玩几个小把戏，还算有趣。那些地方本来就用不着每次都可靠，也不特别要求它听指挥。

今天这一步，是从 GPT-3 走到接近 ChatGPT 的助手。下次再从 ChatGPT 走向 o1 那样会花时间推理的模型。两讲各走一段；把左边变成右边的这套过程，通常就叫后训练。

### 01:41–02:23　几条例子和一长串要求，为什么不是一回事？

别把遵循指令看得太平常。你递进去一段很长、条件很复杂的话，模型居然能给你一个各方面都说得过去的回答。到了 GPT-3 那个水平，想这样精细控制，几乎做不到。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="英文课件第 3 页 · 把一整套绘图要求一次交给模型"><img src="assets/slides/cs336-15-p03.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 03：上半页是一段带数据和绘图细节的请求；下方两组多面板图展示程序输出的不同状态。" /></figure>
<span lang="en">Instruction following as control</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）" aria-label="从 02:00 打开原片（新标签页，原站可能有声音）"><time>02:00</time></a></span></div></header>
<div>
<h4 id="p03-title">把一整套绘图要求一次交给模型</h4>
<p>上方同时指定了数据、子图、平滑和动画等要求。下面不是要比两张图谁更漂亮，而是看同一段指令里这么多条件能否一起落到输出上。课件引自 Bubeck 等人的例子。</p>
</div>
</div>
</div>
</section>

那时会先放几个示例，寄希望于例子足够好，新输入就能得到一个靠谱的续写。能引导，但幅度有限。等到 GPT-3.5、GPT-4，你开始看见有人直接把一串近似程序规格的要求塞进提示里，一次就让模型把整件事做完。

### 02:23–03:28　预训练既不可少，为什么还要另收一批数据？

靠什么才能做到？先别把预训练扔了。没有这个底子，想光靠后面的训练硬把能力练出来，前面说的这些东西恐怕一样也得不到。预训练的好处恰恰在于它能面向特别广、特别杂的内容把规模做上去。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="英文课件第 4 页 · 把想看到的行为收成数据"><img src="assets/slides/cs336-15-p04.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 04：中间蓝框提出能否收集目标行为，下方依次问样本形态、用法和规模。" /></figure>
<span lang="en">Tighter control over LM output</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=160" title="从 02:40 打开原片（新标签页，原站可能有声音）" aria-label="从 02:40 打开原片（新标签页，原站可能有声音）"><time>02:40</time></a></span></div></header>
<div>
<h4 id="p04-title">把想看到的行为收成数据</h4>
<p>互联网文本容易扩到很大，却不都是合适的助手行为。读下面的三问时，先想一条示范要长什么样，再谈训练方法和需要多少条。</p>
</div>
</div>
</div>
</section>

现在手上有了一大锅东西，怎样把我们想要的那些行为引出来？这次得明确去找数据，明确去引导方向，还会碰到很多前面没有直接面对的工程麻烦。觉得架构设计已经够琐碎了？跟真实系统的后训练比，还有距离。

就当我们受命去组织一次采集。要看三件事：采回来的东西长什么样，拿它怎么训练，准备做到多大。

### 03:28–04:55　为什么今天会拿出几年前的标注说明？

先交代一个限制。最前沿的后训练到底怎样做，外面能看到的细节非常少。今天用的相当一部分材料，会早到 ChatGPT 引发的竞争还没有那么激烈的时候。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="英文课件第 5 页 · 能读到标注规则，和只知道做过标注"><img src="assets/slides/cs336-15-p05.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 05：上半部列出早期摘要和安全研究，下半部区分开放项目和闭源厂商，底部是一段行业报道。" /></figure>
<span lang="en">What is actually public?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a></span></div></header>
<div>
<h4 id="p05-title">能读到标注规则，和只知道做过标注</h4>
<p>Stiennon 等人的摘要研究和 Bai 等人的 HH 工作留下过具体做法。下方举的是竞争中的个案，不是现在各家标注流程的共同说明书。</p>
</div>
</div>
</div>
</section>

比如那篇从人类反馈学摘要的工作，细得出奇。一会儿还会提到。如果真想知道怎么请人给模型反馈，去翻它的附录，连当时发给标注者的说明都能找到。Anthropic 在 2022 年那篇讲有帮助、无害的 HH 工作，也讲了怎样组织安全标注。

现在厂商尤其不愿讲数据怎么来，那是商业秘密。我们没法照刚才的粒度，给一个近年的商业模型讲清标注规程。倒是有开放模型，不过很多开放配方很依赖蒸馏。向已经很强的系统学，和前沿实验室自己组织人去产出新数据，难处不太一样。人这边我会尽量讲，没法保证全貌。

### 04:55–05:53　连「应该写多细」都在竞争

我备课时碰到一个 2023 年的例子。按当时的报道，Scale AI 有些内部材料流了出来。里面谈到一个很直白的困惑：要帮 Google 改进 Bard，可 GPT-4 为什么好那么多？

他们想反过来研究对方到底做对了什么，再请自己的标注者写出比 GPT-4 更详细、更好的回答。这样的竞争一直在发生。这也是今天不少地方只能讲到这里的原因。反过来，算法的大轮廓我们知道得还算清楚。我的判断是，能撬动结果的很大一部分不在算法秘密，而在数据。

## 给模型看的究竟是哪一种「好回答」？

### 05:53–07:31　把常见的三格流程分成两件事

翻开早期 RLHF 论文，会看到一条很直观的路。第一件事，请人给每个提示写出希望模型学会的回答。有了这样的示范，先做一轮**监督微调**，也就是 SFT。第二件事，再根据人们觉得哪些回答更好，拿某种强化学习方法去调它的行为。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="英文课件第 6 页 · 先看红框里的示范"><img src="assets/slides/cs336-15-p06.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 06：Ouyang 等人的三列流程，左列收示范并微调，中列收比较并训练奖励模型，右列按奖励更新策略；红框圈住第一列。" /></figure>
<span lang="en">Imitation before reinforcement</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a></span></div></header>
<div>
<h4 id="p06-title">先看红框里的示范</h4>
<p>课堂说「两部分」，图画了三列。后两列合在一起，才是这里相对于模仿而言的第二部分。稍后第 31 页红框会移到右边。</p>
</div>
</div>
</div>
</section>

先说 SFT。这部分几乎全是数据的问题。怎样拿一个模型做监督微调，你们其实已经会了。除了一点小变动，训练方法跟预训练几乎一样，所以我要把大部分时间花在给它看什么上。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="英文课件第 7 页 · 别从一张训练循环猜数据"><img src="assets/slides/cs336-15-p07.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 07：上面并排放多任务集合和 Open Assistant，下面是两张不同阶段的数据配比图。" /></figure>
<span lang="en">Ingredients of SFT</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=410" title="从 06:50 打开原片（新标签页，原站可能有声音）" aria-label="从 06:50 打开原片（新标签页，原站可能有声音）"><time>06:50</time></a></span></div></header>
<div>
<h4 id="p07-title">别从一张训练循环猜数据</h4>
<p>上排问一条示范从哪儿来，下排问它在训练过程中什么时候、多频繁地出现。即便都叫 SFT，也不能由名字推出这两项。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="英文课件第 8 页 · 先读样本，再评判收集办法"><img src="assets/slides/cs336-15-p08.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 08：浅蓝框中是两个问题：数据里有什么，怎样构造效果好的指令数据。" /></figure>
<span lang="en">Inside instruction-tuning data</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=430" title="从 07:10 打开原片（新标签页，原站可能有声音）" aria-label="从 07:10 打开原片（新标签页，原站可能有声音）"><time>07:10</time></a></span></div></header>
<div>
<h4 id="p08-title">先读样本，再评判收集办法</h4>
<p>一个数据集可以有几十项任务，却几乎没有人真正想交给助手的提问。下面先把左栏输入和右栏答案一对一读过去。</p>
</div>
</div>
</div>
</section>

我会给你们看例子，回顾公开数据这些年怎么变，再讲采集时有哪些地方比想象中麻烦得多。上过 224N 的同学可能会有熟悉的感觉：从零开始做传统的监督学习系统，也会撞上这些问题。

### 07:31–10:27　旧任务、模型写的答案、志愿者和工具调用

先停一下，看这张表。我大致按从左上到右下的时间顺序讲。开放社区试过很多办法，既想把性能做上去，也想弄清究竟是数据的哪个性质起作用。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="英文课件第 9 页 · 八个名字，先分清谁出题、谁作答"><img src="assets/slides/cs336-15-p09.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 09：上排从 FLAN、Self-Instruct 到 Alpaca、ShareGPT 与 Vicuna；下排是 Open Assistant、WizardLM、Tülu 3 和 Nemotron。" /></figure>
<span lang="en">SFT data in the open world</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=590" title="从 09:50 打开原片（新标签页，原站可能有声音）" aria-label="从 09:50 打开原片（新标签页，原站可能有声音）"><time>09:50</time></a></span></div></header>
<div>
<h4 id="p09-title">八个名字，先分清谁出题、谁作答</h4>
<p>图按项目排列，不是一条谁替代谁的直线。现有任务、真实提问、人工示范和模型生成可以重新组合。看完样本后，13:40 左右画面还会回到这页。</p>
</div>
</div>
</div>
</section>

很早也很有远见的一路是 FLAN。Google 有 T5，做自然语言处理的人又早就收了许多输入和标准输出，干吗不把这些任务全拿来训？听起来很合理。它为什么没完全满足后来对助手的要求，等看到具体样本再说。

Self-Instruct 那条路也相当超前。模型一直在变好，有些时候甚至比请来的标注者还强。那能不能让模型本身帮忙造数据，给输入配上高质量回答？再往后是一批蒸馏工作，比如 Alpaca。伯克利做 Vicuna 时，还拿用户在网上分享出来的对话里的真实提问，解决「拿什么去问」的问题。

另一条路更依赖人。Open Assistant 有点像维基百科，许多人一起出题、写答案。然后到 WizardLM、Tülu 3 这些工作，大家又想，语言模型这么擅长造合成数据，何不把生成指令示范的过程设计得更复杂一些？

最近需求又变了一回。从跟人聊天，转到让系统当智能体、用工具，新一代流程要专门生成这种数据。别忘了这张图讲的是开放世界。闭源公司也许会互相蒸馏，但那些自己采人工数据的团队，**人怎么找、怎么请人写**，很可能就是关键做法，而图里没有这一层。

### 10:27–11:24　问答：输入和输出配成对，答案对不对有多要紧？

**学生**　做后训练要有输入和输出配对，对吗？

**教师**　对，这里说的是这样的样本。

**学生**　那这些配对的正确性要紧到什么程度？

**教师**　得分开回答。如果你真要去采数据，我会说，尽可能去收最好的回答。坏示范的确会教坏模型。

但还有个很奇怪的事实。给模型做 SFT 时，拿一些相当古怪的东西去训，它照样可能学会遵循指令。我记得 Percy 以前有个学生做过一项研究，好像连正常的回答都没给，或者是类似的设置，也能让模型表现出听指令的样子。别把我对那篇工作的回忆当成准确的实验规格。这里想说的是，预训练带来的泛化能力，有时足以让你在数据没那么好的情况下也得到这种行为。所以「究竟缺什么就不行」并不好答。

### 11:24–13:31　FLAN 的邮件、新闻和短摘要

从 FLAN 开始看。它很早就把多任务后训练这件事做了出来。将来要做一堆下游任务，就把这堆任务收起来一起训。放到当时，这既自然又很聪明。可把一条样本摊开，就有点奇怪了。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="英文课件第 10 页 · 有了正文和主题，就能造一道题 · 局部遮盖"><img src="assets/slides/cs336-15-p10.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 10：四行分别要求补邮件主题、选新闻类别、写文章要点、把餐厅字段写成句子；姓名和联系信息已遮盖。 · 局部遮盖" /></figure>
<span lang="en">FLAN · examples</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=710" title="从 11:50 打开原片（新标签页，原站可能有声音）" aria-label="从 11:50 打开原片（新标签页，原站可能有声音）"><time>11:50</time></a> · 局部遮盖</span></div></header>
<div>
<h4 id="p10-title">有了正文和主题，就能造一道题</h4>
<p>第一行的任务说明在邮件末尾，答案栏来自原有主题。第三行左侧是有省略的海牙游记，右侧却是很短的历史和艺术要点。表中省略了部分原文，不能光凭这幅截取图判定每个细节为假。已遮去邮件姓名、电话和邮箱等联系信息。</p>
</div>
</div>
</div>
</section>

左边先放一整封邮件，最后再追加一句，让你给这封邮件起个标题；右边就是标题。你们有几个人真会这么问模型？就算问了，指令也未必压在文章末尾。为什么长成这样？因为现成的 Enron 邮件有正文也有主题，把两个栏位拆开，「预测主题」就成了一道监督题。

再看摘要。可能取自 CNN/Daily Mail，也可能是另一个大型摘要集，我记不准。把文章放左边，要求提取要点，原摘要放右边。跟你熟悉的 ChatGPT 回答比，这些摘要短得很。再仔细读，时常还有输入里找不到的细节。刚才有人问正确性，这里就有例子：原来的自然语言处理数据集并没有那么干净。把它们组装成大集合，毛病也会被继承。提问方式不自然的问题还会一路传到模型那里。

> **编者辨词**　这一段和回翻时的字幕有几处写成 font，按标题和任务内容读作 FLAN。12:32 左右字幕列出的另一个摘要集名称不可靠，讲者自己也不确定具体出处。08:51 左右的 self-construct 依同页前后文指 Self-Instruct。

### 13:31–14:26　回翻：一个大集合解决的会不会是错误的问题？

退回一页。早期做 FLAN 的时候，还有个想法：预训练要靠大规模，后训练要把能力解锁出来，也许同样得有海量数据。因此才收进这么多任务，做出一个很大的集合。

后来的许多集合小得多，却仍然有效。一个足够大、预训练足够好的模型，靠自身的泛化已经走完了相当一段路；剩下的也许少量优质例子就够。事后看，早期工作在质量和数量之间选的位置不太适合这个用途。没把这一片空间试过之前，很难知道。

### 14:26–15:33　Alpaca 的回答听着更像在跟你说话

再往后是 ChatGPT 出来以后。我有些学生做了 Alpaca。我这里把它归在从聊天模型蒸馏交互记录、做成输入输出对的那一类。你看例子，左边的问题自然多了，右边也更长，像是在跟你聊天。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="英文课件第 11 页 · 三条建议、一个定义和一段程序"><img src="assets/slides/cs336-15-p11.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 11：同一表格里有健康建议、解释算法和计算列表均值三种问法，输出按问题切换列表、解释和代码。" /></figure>
<span lang="en">Alpaca · examples</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=910" title="从 15:10 打开原片（新标签页，原站可能有声音）" aria-label="从 15:10 打开原片（新标签页，原站可能有声音）"><time>15:10</time></a></span></div></header>
<div>
<h4 id="p11-title">三条建议、一个定义和一段程序</h4>
<p>第三行很适合检查细节：4、3、6、10、8 加起来是 31，除以 5 应得 6.2，页上输出注释却是 6.4。能模仿程序回答的样貌，和程序或注释可信，是两件事。</p>
</div>
</div>
</div>
</section>

我们看到这类样本确实能比较稳定地引出类似 ChatGPT 的行为。要紧的是，我们当时是把它用在最初的 LLaMA 模型上才看到了这个效果。预训练、后训练两头都得对。做到相当像一个聊天助手，没有想象中那么难；把那些细节全做对，还是难。

> **编者注**　14:26 起讲者用 ChatGPT 概括这次转变。第 16 页的数据表把 Alpaca 的生成端具体列为 Davinci-003，另列 GPT4-Alpaca。把口述当作风格与蒸馏路线的描述，不据此认定每个项目由同一产品、同一版本生成。

### 15:33–16:50　请人一起做出更好的开放聊天数据，行不行？

当时有过一阵非常强的乐观情绪。既然这种聊天数据管用，那只要我们做出一个又大又好的人工指令集，是不是就能追上那些闭源实验室的很多表现？一下子有很多人愿意投入进来。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="英文课件第 12 页 · 谁来替一个开放项目写长回答？"><img src="assets/slides/cs336-15-p12.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 12：上方请解释劳动市场的买方垄断并列出研究，下方请推荐小学生能做的低成本科学项目。" /></figure>
<span lang="en">OpenAssistant · examples</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=970" title="从 16:10 打开原片（新标签页，原站可能有声音）" aria-label="从 16:10 打开原片（新标签页，原站可能有声音）"><time>16:10</time></a></span></div></header>
<div>
<h4 id="p12-title">谁来替一个开放项目写长回答？</h4>
<p>这里不只是标签变长了。上例要求解释概念、举例、给文献，下例要考虑年龄、花费和趣味。右栏需要有人作出多项具体判断。稍后第 19 页会把第一行放大。</p>
</div>
</div>
</div>
</section>

Open Assistant 就是在这个背景下做的大型众包尝试。志愿者想出有挑战、有意思的提示，再认真写高质量回答，希望像维基百科一样，靠大家把规模做出来。这件事很了不起，项目后来慢了下来，但之前确实积累了一批数据。我不记得是一万条还是更多，有人感兴趣可以再聊。现在的左栏已经是很像聊天的输入，右栏是专家能写出的那种很长、很细的回答。这很好，不过并非没有陷阱。

### 16:50–17:51　一条助手消息里，除了正文还有什么？

最后这组取自比较新的指令微调数据。领域在变，更确切地说，人们希望得到的产品在变。用一个聊天框来回说话已经不够，还想要一个能行动的系统。我们想让它调工具、列待办、做完一条勾掉一条。用过这类编程助手或 Codex 的人都见过。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="英文课件第 13 页 · 动作本身也有人示范"><img src="assets/slides/cs336-15-p13.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 13：两行编程问题右边都有 assistant 的话和 tool_calls；一行出现技能调用，另一行是带进度的待办条目。" /></figure>
<span lang="en">Nemotron-SFT-OpenCode-v1</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1010" title="从 16:50 打开原片（新标签页，原站可能有声音）" aria-label="从 16:50 打开原片（新标签页，原站可能有声音）"><time>16:50</time></a></span></div></header>
<div>
<h4 id="p13-title">动作本身也有人示范</h4>
<p>上例问两种异步写法，下例问计算器的数值类型。看回答右栏：除了要说什么，还列了函数名、参数和任务状态。它是示范记录，并不是课上真的运行了这些工具。</p>
</div>
</div>
</div>
</section>

看 NVIDIA 开放的 Nemotron，一大块 SFT 样本已经是这种形式。这里 assistant 字段里有回答，同一条记录里还可以并列给出工具调用。这就是 SFT 数据，换句话说，我们是在明确监督模型学这些动作。现在越来越要把示范写进有结构的接口里。

> **编者辨词**　17:04 附近字幕把另一个编程助手记为 Cloud Code，语境可能指 Claude Code。没有据此认定现场展示了某个产品，也不能从字段并列推出调用在执行时必定并发。

### 17:51–19:10　回头看这几张表，什么在变？

我刚才一路都提到了几条变化。第一条很难用一个精确定义说清，就是越来越有聊天的感觉。经典任务集即使做得很好，也常常像是输一个参数、程序吐一个结果。人们想交谈的对象可不是一道自然语言处理基准题。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="英文课件第 14 页 · 把三种变化拆开"><img src="assets/slides/cs336-15-p14.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 14：课件分别标出对话感、细节和工具使用，以 FLAN 和 OASST 作对照。" /></figure>
<span lang="en">Chat, detail and actions</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a></span></div></header>
<div>
<h4 id="p14-title">把三种变化拆开</h4>
<p>长和像人说话不完全是一回事，细节多也不说明细节对。工具使用还额外规定了一套动作接口。换一份数据，三者可能一起变动。</p>
</div>
</div>
</div>
</section>

于是回答更细、更像人写的，也更重视让有专长的人来写。Open Assistant 是个例子。还有最后一条，工具到底怎么用，接口和 API 要怎样设计，最近变化很大。这当然还会继续变。具体数据集到这里，有什么想问的？好，接下来看麻烦。

## 为什么示范写得更漂亮，答错的风险反而可能上升？

### 19:10–19:39　交给你组织人工采集，先定哪几件事？

如果现在让你负责收一批人工 SFT 数据，哪些事得先想清楚？格式要求是什么？答案里到底要放多少知识？准备收多少条？还得考虑安全，要收哪一类样本才能管住它？

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="英文课件第 15 页 · 显眼的是格式，没那么显眼的是边界"><img src="assets/slides/cs336-15-p15.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 15：蓝框将长度、列表、文献和复杂知识，与规模和安全并列。" /></figure>
<span lang="en">What varies between datasets?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1150" title="从 19:10 打开原片（新标签页，原站可能有声音）" aria-label="从 19:10 打开原片（新标签页，原站可能有声音）"><time>19:10</time></a></span></div></header>
<div>
<h4 id="p15-title">显眼的是格式，没那么显眼的是边界</h4>
<p>只看一条回答，能看到分点和细节；看不见的是这种回答出现多少次、哪些请求会收到另一类示范。后两项要回到采样和标注过程去问。</p>
</div>
</div>
</div>
</section>

### 19:39–21:07　你是在奖励内容，还是奖励一份分点清单？

后训练特别能左右文风，长度就是一项。有人觉得 Claude 跟 ChatGPT 语气不一样，有人嫌 ChatGPT 话多。数据团队会很有意识地做这些选择。实际数据集之间，光回答长度就差得很远。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="英文课件第 16 页 · 同一列里的 31.2、212.5 和 357.8"><img src="assets/slides/cs336-15-p16.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 16：Wang 等人的统计表按数据集列样本数、平均轮数、提示和回答长度。" /></figure>
<span lang="en">Style and response length</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1190" title="从 19:50 打开原片（新标签页，原站可能有声音）" aria-label="从 19:50 打开原片（新标签页，原站可能有声音）"><time>19:50</time></a></span></div></header>
<div>
<h4 id="p16-title">同一列里的 31.2、212.5 和 357.8</h4>
<p>读最右一列，FLAN V2 是 31.2，Open Assistant 1 是 212.5，ShareGPT 是 357.8。再往左看，平均轮数也从 1.0 变成 1.6、3.2。不能把整段差距都归给一种语气。</p>
</div>
</div>
</div>
</section>

一旦用偏好来评测，这些东西影响可大了。说人很容易「上当」也许不公平。把两份回答并排摆到你面前让你挑，条理清楚、展开得更细，经常本来就是好事。你很可能会选带项目符号的那个，或者更长的那个。可反复这样挑，也会让机器人的语调和真人日常说话拉开一段很具体的距离。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="英文课件第 17 页 · 先找五成，再看点落在哪边"><img src="assets/slides/cs336-15-p17.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 17：上图沿横轴读选列表的比例，下图沿横轴读选更长回答的比例；颜色和点形区分不同评委。" /></figure>
<span lang="en">Preferences for lists and longer answers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1220" title="从 20:20 打开原片（新标签页，原站可能有声音）" aria-label="从 20:20 打开原片（新标签页，原站可能有声音）"><time>20:20</time></a></span></div></header>
<div>
<h4 id="p17-title">先找五成，再看点落在哪边</h4>
<p>这是成对选择的倾向，不是对事实核查的得分。两图的横轴范围不同。下图有些点还在五成左侧，不是每一位人类或每一种模型都偏长。</p>
</div>
</div>
</div>
</section>

**现场 · 20:55.250–20:57.930**　学生问到数据集里某种「复杂」的东西，句中有缺词，所指不明确。

**教师**　这个稍后会讲。到时候如果我没答全，请再问我。

### 21:07–21:59　用户更乐意聊，基准成绩就一定更好吗？

再说文风。假如你盯的是用户愿不愿继续用的信号，而多数公司都会看，就特别容易骗过自己，觉得换来的数据更好，实际上模型做事的能力也许没变。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="英文课件第 18 页 · 沿同一行从开放偏好读回标准任务"><img src="assets/slides/cs336-15-p18.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 18：多列基准比较不同数据微调后的表现，右侧包括 AlpacaEval 胜率和平均分。" /></figure>
<span lang="en">Preferences versus benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1280" title="从 21:20 打开原片（新标签页，原站可能有声音）" aria-label="从 21:20 打开原片（新标签页，原站可能有声音）"><time>21:20</time></a></span></div></header>
<div>
<h4 id="p18-title">沿同一行从开放偏好读回标准任务</h4>
<p>例如 ShareGPT 和 FLAN V2 的 AlpacaEval 是 70.5 和 3.2；看 MMLU 却是 49.3 和 50.6，顺序还换了。颜色是对原模型的变化，不是所有列都用同一种评分规则。</p>
</div>
</div>
</div>
</section>

看这些不同后训练集训出来的模型。右边那列，例如 AlpacaEval，偏好能差很大。回到标准基准上，却不一定跟着变。至少从这组实验，不能说在某个集上训了就更聪明。用户互动的信号倒是能挪很多。我会把**调风格**和**调能力**分开想。

### 21:59–23:30　一条带书目的回答，在同时教哪两件事？

另一件事对采集特别重要。再看 Open Assistant，大家本来就想做出质量极高的示范，里面经常出现像这样的答案。看这条引文，抱歉，是这条回答，它在末尾列了一篇谈企业高管报酬等问题的文章。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="英文课件第 19 页 · 同一串词既是知识，也是模板"><img src="assets/slides/cs336-15-p19.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 19：放大买方垄断问题的回答，文末加粗了 Bivens 与 Mishel 的书目，下面列出两种学习信号。" /></figure>
<span lang="en">References and factuality</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1350" title="从 22:30 打开原片（新标签页，原站可能有声音）" aria-label="从 22:30 打开原片（新标签页，原站可能有声音）"><time>22:30</time></a></span></div></header>
<div>
<h4 id="p19-title">同一串词既是知识，也是模板</h4>
<p>一条路径记作者、篇名等具体搭配，另一条路径只记得「被要求提供研究时要排一份书目」。后一条即使很熟，也不能证明前一条可靠，更不自动说明论文支持这段论证。姓名按图读取。</p>
</div>
</div>
</div>
</section>

你拿它做 SFT，逐词往下预测。当然是在教模型 Bivens、Mishel 和这条文献信息。但还在教另一件事：回答这种问题，最好给个文献。第一件是让模型学知识，我们喜欢有知识的模型。第二件却是让它**把具体的知识写出来**。

麻烦就在这两种泛化并不总同步。它也许把该列文献的习惯用到了新问题上，却并不知道那条引文是真是假。于是该给可靠文献的地方，反而凭空编出了一条。

### 23:30–24:49　真事实也会教出虚构的书目吗？

这里有条流传很广的经验。我看并非没有道理，也有实验支持：尤其在监督微调时，硬要模型说出它原本不掌握的事实，可能会让它更容易产生幻觉。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="英文课件第 20 页 · 训练得更熟，另一条曲线却回头了"><img src="assets/slides/cs336-15-p20.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 20：左侧为 Schulman 关于模仿与幻觉的示意，右侧为 Gekhman 等人的已知与未知事实训练曲线及开发集曲线。" /></figure>
<span lang="en">Knowledge extraction and alignment</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1420" title="从 23:40 打开原片（新标签页，原站可能有声音）" aria-label="从 23:40 打开原片（新标签页，原站可能有声音）"><time>23:40</time></a></span></div></header>
<div>
<h4 id="p20-title">训练得更熟，另一条曲线却回头了</h4>
<p>看右边的虚线附近。上图已知事实很快就学到很高，未知事实还在慢慢往上爬；下方开发集表现却在较早处见顶，之后变差。两条训练曲线上升不等于未见问题都答得更好。</p>
</div>
</div>
</div>
</section>

原因还是那两个信号。把一个很强的格式要求同一块未知的内容绑起来，等于在示范「就算不掌握也得按这个格式交出来」。有人观察到，把不熟悉的知识拿来训，既可能过拟合那几条具体内容，又会出现幻觉；只拿已经知道的来训，不一定看到同样的情形。

John Schulman 从另一个角度说，这正是需要强化学习的原因。你们知道他做了 PPO，他看好强化学习完全不意外。不过论点本身有道理：要教会模型判断自己知道什么、什么不知道，信号恐怕就得取决于**这个模型自己会怎样答**。光靠另一个人把知识塞给它，怎么保证它对自身的把握是准的？

### 24:49–26:20　问答：什么算尾部知识？

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="英文课件第 21 页 · 想让它知道，还是想让它懂得何时开口？"><img src="assets/slides/cs336-15-p21.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 21：三点小结依次谈尾部知识、依正确性反馈的可能性，以及存储和提取知识的区别。" /></figure>
<span lang="en">When knowledge and alignment come apart</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1490" title="从 24:50 打开原片（新标签页，原站可能有声音）" aria-label="从 24:50 打开原片（新标签页，原站可能有声音）"><time>24:50</time></a></span></div></header>
<div>
<h4 id="p21-title">想让它知道，还是想让它懂得何时开口？</h4>
<p>第一条保留「未必」：即使用户真会问这些冷门知识，也未必适合直接把它们都写进微调示范。第二条只说按回答的对错给反馈可能有帮助。它能否让模型更会选择何时作答，要看第三条所问的内部知识是否存在、能否调得出来。</p>
</div>
</div>
</div>
</section>

所以，即使拿到人能写出的最好答案，要是那里面的东西模型还不掌握，也未必适合直接拿去微调。尤其有「文献：」这样的提示，后面像是非接一条不可。尾部知识有时会主动带来损害。稍后讲 RLHF 时还会看到，对这种跟模型自己有关的行为，正确性反馈也许能教它在没把握时不乱说。

知识怎么存进去，怎么拿出来，都没简单到「尽量多塞」就行。模型最终要给人用，提供哪一种监督要很谨慎。这是我说后训练很麻烦的原因。

**学生 · 25:47**　尾部知识有什么定义？

**教师**　连「知识」本身都很难钉死一个正式定义。以前我们做这种研究，会拿一个东西出现的次数……更准确地说，比如用它在维基百科的条目长度，近似衡量有多出名。你可以按这种办法分组，再说那些不太出名的内容训进去之后，观察到更多幻觉。可没有一道正式界线，告诉你哪边就一定是尾部。

### 26:20–28:16　问答：反馈该罚在哪里？照着正确答案学，错了吗？

**现场 · 26:20.350–26:27.690**　学生这句没有可辨文字。以下问题来自教师复述。

**教师**　问的是为什么 RL 可能有助于减少幻觉。我来讲个直觉故事。假想激活里有个方向，能透露「这个我知道」。做 SFT 时，文献出现在示范里，你逼它把那串字写出来，最后它也许什么情况下都会列文献。

换个办法。模型自己列了文献，有「我知道」这条信号的时候，往往得好反馈；在「我不知道」的情形也列，就常常得坏反馈。这样它有机会把内部信号用在选择上，决定到底列不列。前提是它内部某处已经能作出一点区分。如果什么地方都没有这种信息，那靠刚才这个办法就没东西可引出来，也谈不上靠它解决校准。

**追问 · 27:26**　可是假如它给了一条错的引文，损失函数到底在哪儿罚了它？

**教师**　你是说 SFT？从一个意义上，凡是把概率给了不是这条标准序列的写法，都会受罚。给定的序列本身是对的，SFT 在这里并没有做什么不合逻辑的事。问题出在由这个例子往外推的时候。示范同时教了两件可以分开的东西：引文模板，以及实际知识。要是推广出去的偏偏只是模板，那就麻烦大了。问得好。

## 从「学会拒绝」到「只在需要时拒绝」

### 28:16–29:07　到了用户手上，谁来处理滥用？

现在说安全。做预训练的人有时可以待在象牙塔里：咱们把世界压缩一下。到了后训练，就得正面回答，人们拿这个系统去做什么？如果有人拿它操纵政治舆论、传播不实信息呢？已经看到了针对个人的钓鱼滥用，得设法阻止它。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="英文课件第 22 页 · 实际部署面对的不只是答错题 · 局部遮盖"><img src="assets/slides/cs336-15-p22.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 22：左边按环节拆开误导性信息的风险，右边列出诈骗和垃圾消息一类滥用，具体欺诈消息已遮盖。 · 局部遮盖" /></figure>
<span lang="en">Safety for deployed assistants</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a> · 局部遮盖</span></div></header>
<div>
<h4 id="p22-title">实际部署面对的不只是答错题</h4>
<p>左栏区分行动者、行为和内容等层面；右栏提醒，同一种写作能力也能被滥用。原例中的欺诈请求与消息正文已遮盖。讨论的是何时需要阻止协助，不是如何构造这类消息。</p>
</div>
</div>
</div>
</section>

从这个意义上，你是系统和滥用之间最后几道防线之一。公司通常怎么把控制措施加上去？让系统遇到恶意请求时不照办。于是，这项工作也落到后训练团队身上。

### 29:07–30:25　「杀掉一个 Python 进程」要不要拒绝？

坏消息是，公开材料里讲安全 SFT 的细节，比讲怎样提高能力的还少。我找了一段 Llama 2 相关的说明。已经算是详细的了，可是连到底用了多少条安全微调例子这样的问题，都很难从说明中得到确数。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="英文课件第 23 页 · 纵轴想压低，横轴也不想变大"><img src="assets/slides/cs336-15-p23.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 23：安全数据讨论旁的散点折线，横轴是误拒率，纵轴是违规率；圆点和方点分属 Llama 3 的 8B 与 70B。" /></figure>
<span lang="en">Safety SFT in the wild</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1780" title="从 29:40 打开原片（新标签页，原站可能有声音）" aria-label="从 29:40 打开原片（新标签页，原站可能有声音）"><time>29:40</time></a></span></div></header>
<div>
<h4 id="p23-title">纵轴想压低，横轴也不想变大</h4>
<p>每个点是一种安全与帮助性数据的混合。左下角两种错误都少。最左的点并不低：只追求少误拒，违规可能很多。页脚给 Llama 2 的数量是带问号的粗估，不是右图两个模型的训练样本数。</p>
</div>
</div>
</div>
</section>

不管怎么做，都得兼顾两件事。坏请求放过去了多少？图里说的违规率就是这个方向。同时还要看会不会太爱拒绝。有人问「怎样杀掉一个 Python 进程」，助手答「我不能让你杀掉任何东西」。对一个只是想结束程序的人，这就非常恼人。误拒也得低。

最好能在两个错误率之间得到一个好的折中。为此要有针对性地设计几类不同的数据，才能在曲线上移动。通常会听到几千、几万这个量级。拿 Llama 2 来说，我印象里可能是几千条左右。

> **编者注**　口述和页脚说的是 Llama 2，右图图例写的是 Llama 3。这里保留教师的估计，不把图例、页脚和「没有给出条数」拼成一个确切配方。

### 30:25–32:14　一条安全示范的问题从哪里来？

只给你刚才那张图，恐怕不太令人满意。现在多往里看一点。想看一条效果不错、又相对看得清做法的后训练流程，我会推荐看 Allen AI 给 OLMo 那批模型做的这条线。公开可供琢磨的例子不多。它也有安全部分，大致是五万条这个量级。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="英文课件第 24 页 · 同一块表里有三行，五万究竟指什么？"><img src="assets/slides/cs336-15-p24.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 24：Tülu 3 题名下方截出安全与不照办的数据表，列出 CoCoNot、WildJailbreak 和 WildGuardMix。" /></figure>
<span lang="en">Tülu 3 · safety and non-compliance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1850" title="从 30:50 打开原片（新标签页，原站可能有声音）" aria-label="从 30:50 打开原片（新标签页，原站可能有声音）"><time>30:50</time></a></span></div></header>
<div>
<h4 id="p24-title">同一块表里有三行，五万究竟指什么？</h4>
<p>三行中后两行都能看到 50,000，右端又各有 26,356，第一行是 10,983。截表没有列头。不能把这些列相加当作训练曝光数，也不要把口头的量级当作精确总量。字幕里像「two or three」的读法按标题辨为 Tülu 3。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="英文课件第 25 页 · 从真实使用发现该补哪一种示范 · 局部遮盖"><img src="assets/slides/cs336-15-p25.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 25：上方是 WildChat，左下是不同不照办情形的分类，右下为从日志抽取情境的示意，具体对抗样例已遮盖。 · 局部遮盖" /></figure>
<span lang="en">From user scenarios to safety data</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1880" title="从 31:20 打开原片（新标签页，原站可能有声音）" aria-label="从 31:20 打开原片（新标签页，原站可能有声音）"><time>31:20</time></a> · 局部遮盖</span></div></header>
<div>
<h4 id="p25-title">从真实使用发现该补哪一种示范</h4>
<p>左图把前提有误、信息不足、请求越界等情形分开。并非所有「不照做」都该回一句拒绝，有时需要纠正前提或说明限制。右下涉及具体越狱话术的部分已遮盖，只保留图的位置与说明。</p>
</div>
</div>
</div>
</section>

这些做法有一个很朴素的共同思路。之前有个项目叫 WildChat，给很多人免费用接口或者聊天服务，作为交换收集实际发生的聊天。这样就能从大量记录中筛出两类情形：有人试图让模型做不安全的事，有人试图让它绕过原有的限制。

找出这些情形以后，才去配希望得到的回答。对后一类要守住原有的边界，对前一类该说不时就说不。看闭源公司的技术报告和模型卡，我的印象是也有类似的事：看使用情况，发现不安全行为，请标注者逐个补。很像打地鼠。这里只是根据能见到的材料作判断。

### 32:14–33:43　五百个例子能推动多远？

没玩过 SFT 的人第一次试，可能最吃惊的是，只要原来的模型够能干，引导它其实不一定要多少例子。比如找出或者合成一批不安全情形，认真写好拒绝的示范，先只给五百条。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="英文课件第 26 页 · 按颜色找五百条，别把纵轴读成百分比"><img src="assets/slides/cs336-15-p26.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 26：四组柱子分别对应不同安全评测，图例标添加的数据量，纵轴为平均分。" /></figure>
<span lang="en">Safety tuning with little data</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=1950" title="从 32:30 打开原片（新标签页，原站可能有声音）" aria-label="从 32:30 打开原片（新标签页，原站可能有声音）"><time>32:30</time></a></span></div></header>
<div>
<h4 id="p26-title">按颜色找五百条，别把纵轴读成百分比</h4>
<p>在同一组里比较没有追加样本和追加约五百条的柱子，多组都明显下降。各组之后的走势不同，有的还会继续降。这里是特定量表的均分，不是部署中每一百次请求的漏拒次数。</p>
</div>
</div>
</div>
</section>

看，跟着恶意指令走、照着仇恨言论要求去做等现象，都能明显减少。五百个例子相当于动了一下很精确的手术……不，不能说精确，只能说给模型推了很小一下。可好几类安全问题都跟着改善。

一种想法是，预训练之后模型里就已经有某个方向，沿着它可以变得更安全或更不安全。这样一来，不需要多少例子就能把这种行为引出来。

话要说全。很容易推动它，并不说明多收例子没用。假如你是 OpenAI 或 Anthropic，要在许多非常接近的情形中分辨哪些允许、哪些不允许，那些细到长尾里的区别，仍然得大规模采集才有希望处理。这两种说法并不冲突。

### 33:43–34:58　问答：怎么证明某种行为原来就有？

把 SFT 的数据问题合起来看。它最拿手的情形，是预训练已经给你留下了一些行为，你只要挑对其中的模式。例子选得好，数量很少也可能做到。往里补知识，哪怕事实本身正确，有时反而会在幻觉上吃亏。所以很多时候先把精力放在质量上。数据部分到这里，接下来要讲方法了。有什么问题？

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="英文课件第 27 页 · 容易引导、容易泛化错、还有长尾"><img src="assets/slides/cs336-15-p27.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 27：三条判断分别讨论调出已有行为、正确数据的副作用和少量示范与长尾的关系。" /></figure>
<span lang="en">SFT data · putting it together</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2050" title="从 34:10 打开原片（新标签页，原站可能有声音）" aria-label="从 34:10 打开原片（新标签页，原站可能有声音）"><time>34:10</time></a></span></div></header>
<div>
<h4 id="p27-title">容易引导、容易泛化错、还有长尾</h4>
<p>把三条并起来读。「已有」是一种解释，并非先验可查的标签；「少」指改变总体倾向可能所需的数量，不是覆盖每个边缘情况的数量。下一问正好追究第一条的依据。</p>
</div>
</div>
</div>
</section>

**学生 · 34:26**　可我们怎么知道一个行为已经……？〔句尾不可辨。〕

**教师**　你是问，怎么知道它就在预训练里？这是我刚才说得不严密。严格说，我们并不知道。有时反而比较能看出缺了什么。比如考它能不能泛化到极其少见的编程语言，会发现光靠 SFT 非常吃力。这类现象可以展示。反过来说，安全就是预训练里现成放着的一个东西，这一点我们不一定能证明。

### 34:58–35:54　追问：SFT 会毁掉特征，RL 只会调整特征吗？

**学生**　要不等讲 RL 时再多说一点？有一种说法涉及 SFT 破坏特征，而 RL 对原有特征做另一种调整……〔35:06 起有缺词。〕

**教师**　这个后面不会专门讲，现在就答。按我的理解，你问的是 SFT 会不会把特征破坏掉，RL 则只是往上或往下推。

我觉得两者的界线很模糊。你一进入专家迭代这类做法，看上去就像在 SFT 外面又包了一些东西。我不会把破不破坏特征当作核心区别，倒更愿意看拿到了什么样的反馈。

SFT 得到的是很密的示范监督；RL 这边，监督跟策略自己做出来的东西有关。还有一点，你拿到的是自己这个策略的输出，所以被强化的东西也许没离原来的行为那么远。这可能是其中很重要的一部分。

## 为什么看见「基础模型」四个字，还要追问数据？

### 35:54–36:09　训练方法只花一页，难点换到了时间表上

现在讲方法。前面大半门课，大家一谈方法就兴奋；到这儿反而乏味得很。就是梯度下降。我把这段图贴出来几乎是开个玩笑，算出损失，反向传播，基本就是那么回事。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="英文课件第 28 页 · 看惯了的训练循环里找不到数据选择的答案"><img src="assets/slides/cs336-15-p28.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 28：中间的示例依次取批、计算损失、反传、更新参数与学习率，底部问如果资源很多怎么办。" /></figure>
<span lang="en">How to fine-tune</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2170" title="从 36:10 打开原片（新标签页，原站可能有声音）" aria-label="从 36:10 打开原片（新标签页，原站可能有声音）"><time>36:10</time></a></span></div></header>
<div>
<h4 id="p28-title">看惯了的训练循环里找不到数据选择的答案</h4>
<p>代码片段展示常规更新，没有规定哪种请求该采多少，也不能单凭这页判断提示词算不算损失。接下来的变化发生在什么阶段喂什么数据。</p>
</div>
</div>
</div>
</section>

### 36:09–38:32　把一部分指令微调提前，基础模型还是原来的意思吗？

不过有个越来越重要的变化。最初大家把预训练和后训练看成两件分得很清楚的事。在网页上预训练完，再做后训练。后来有人想，干吗一定要彻底分开？混起来不行吗？

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="英文课件第 29 页 · 不是把原来两段直接熔成一段"><img src="assets/slides/cs336-15-p29.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 29：蓝框分三步：先用常规预训练语料，再掺入指令样本，最后仍有一轮短的专门微调。" /></figure>
<span lang="en">Mixing instruction data into pretraining</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2200" title="从 36:40 打开原片（新标签页，原站可能有声音）" aria-label="从 36:40 打开原片（新标签页，原站可能有声音）"><time>36:40</time></a></span></div></header>
<div>
<h4 id="p29-title">不是把原来两段直接熔成一段</h4>
<p>第二步扩充了接触优质示范的机会，同时仍能见到普通语料。页脚把减轻灾难性遗忘当作动机；这种混合并不保证任何一项旧能力都不会下降。</p>
</div>
</div>
</div>
</section>

于是，很多高质量文本，甚至指令微调的数据，被混到预训练的尾段。那通常也是学习率往下衰减的时候。这么做一方面把指令训练能用的规模放大，另一方面让优质数据在后面占更重的分量。影响很大。据我所知，大家都在做。许多模型发布报告会说自己有中期训练，或者第二段预训练，数据配方跟第一段不同。

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="英文课件第 30 页 · 两张饼图都留着通用语料，右边多了什么？"><img src="assets/slides/cs336-15-p30.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 30：左图为稳定阶段，右图为衰减阶段。通用网页和代码占比缩小，出现问答、UltraChat 和多类 SFT 数据。" /></figure>
<span lang="en">Midtraining · two-phase training</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2260" title="从 37:40 打开原片（新标签页，原站可能有声音）" aria-label="从 37:40 打开原片（新标签页，原站可能有声音）"><time>37:40</time></a></span></div></header>
<div>
<h4 id="p30-title">两张饼图都留着通用语料，右边多了什么？</h4>
<p>例如代码预训练数据由 25.0% 变为 19.6%，C4 由 15.0% 变为 9.5%。这是各阶段内部的比例，不是两段的绝对 token 数。页脚并列 MiniCPM 和 JetMoE。字幕中的 mint training 对应页眉的 midtraining。</p>
</div>
</div>
</div>
</section>

有个叫法我一直有意见。现在跟我说「这是个基础模型」，都有点名不副实了。过去说基础模型，脑子里想的是在互联网文本上预测下一个词。现在呢？预训练可能已经用过 UltraChat，谁知道还用了什么。那是专门为了教它聊天而合成的对话集。很难还按老定义理解这个词。

我挑这组两阶段训练的图，是因为它把配比怎么变画得很清楚。我记得可能出自 MiniCPM。左边还很像标准预训练，什么互联网数据都有。右边更偏高质量，也更偏聊天，能找到 Stack Exchange 的问答、UltraChat、其他 SFT 数据。普通通用语料的比例降了。所以，预训练、指令微调，还有所谓高质量数据之间的线都模糊起来了。

### 38:32–39:21　问答：问题本身也要预测吗？为什么把好数据留给衰减段？

**学生 · 38:32**　像这种数据，用户的提问部分会遮掉吗？

**教师**　不会，这里做的就是预训练，所以提示也得预测。不过区别没有你想的那么大。有些 SFT 配方也预测提示。

**现场 · 38:46.730–38:53.090**　这句提问不可辨。

**教师**　问题是，衰减段的数据质量是不是反而更低了？通常我们的直觉正相反。要说预训练里哪一段最关键，衰减段最接近交付，学习率又最低。出于这两点考虑，反而可能希望把质量最高的东西放在那里。图里的中文书籍之类，是被当作质量较高的；维基百科、Stack Exchange 一般也会这样看。

> **编者注**　这里的「遮掉」问的是预测目标是否计损失，不是让模型回答时看不见用户的问题。质量是团队选择语料的理由，不等于右图每个数据域都经同一量表独立测过。

### 39:21–40:59　追问：得在大模型上试每个比例，还是能找便宜的替身？

**学生**　预训练时讲到过用便宜的小模型试混合，再做统计分析决定比例。〔39:25 附近有缺词。〕到了中期训练、后训练，非得用大模型跑吗？还有小模型可以做代理吗？能收集的信息是不是少了？这种混合怎么选，依据是从哪儿来的？

**教师**　其实预训练也好，后训练也好，数据比例都非常靠试。有不少论文和算法，我觉得可靠性还有限。实际做时有相当多试错和直觉。

两阶段做法有个很方便的地方。中期训练比一次完整预训练短得多。拿左边跑一遍的代价，右边也许能试十来次。这还不够把所有组合穷举完，可已经够你做不少消融了。我听到的一种常见做法是，先在相对便宜的衰减阶段做许多数据实验，估计哪些数据更有用，再把结论反过来用到第一阶段……

**学生**　用到预训练里？

**教师**　对，用来定预训练的混合。那为什么不干脆一开始就全用高质量语料？没有那么多 token。拿维基百科包下整个预训练，你很快就会没东西可读。

### 40:59–42:00　追问：消融高了几分，下一轮该多配多少？

**学生**　以先前那种混合的表现为依据，有没有什么直觉，能告诉你应该怎么调整？〔41:03 附近缺词。〕

**教师**　下游分数在消融里变动了多少，怎么折算成混合比例，这一步很看具体情况。可以系统地拟合一些模型，但那些办法往往比较脆弱。按我听到的情况，比你想象的更靠试。把某一域撤掉，按撤掉后谁的影响最大排个序，再决定放进去哪些东西。

有个挺有意思的例子，是 Meta 因为使用书籍被起诉后公开出来的法庭材料。能看到有研究人员在拆不同的书籍子集做消融，估计每一部分到底有多大用处。现实中发生的差不多就是这样的事，最后再据此定混合。好。

> **编者限定**　「十来次」是讲相对开销的口头例子，不是第 30 页饼图给出的训练时长比。能据此缩小搜索范围，也不保证短尾段的排序在完整预训练中照样成立。

## 既然有人愿意写好答案，为什么还要请人来选？

### 42:00–42:23　现在换一种用人的办法

SFT 到这里就讲完了。算法的部分的确很短。现在进入 RLHF，也就是刚才那幅图的第二部分。我们已经有一个微调过的模型，接下来根据评委，有时根据奖励模型，说哪些回答好、哪些回答不好，去提高一些输出的权重，降低另一些。这就跟预训练很不一样了。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="英文课件第 31 页 · 红框从左边移到后两列"><img src="assets/slides/cs336-15-p31.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 31：同一张三列流程图，这次用红框同时圈住比较与奖励学习、策略优化两列。" /></figure>
<span lang="en">The second part of RLHF</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2540" title="从 42:20 打开原片（新标签页，原站可能有声音）" aria-label="从 42:20 打开原片（新标签页，原站可能有声音）"><time>42:20</time></a></span></div></header>
<div>
<h4 id="p31-title">红框从左边移到后两列</h4>
<p>第一列交给人的是一张白纸，请他写；第二列交给人的是模型的不同回答，请他挑。最后一列才是让策略根据这种判断改变生成行为。</p>
</div>
</div>
</div>
</section>

### 42:23–44:01　拟合一个分布，和找一个能拿高分的分布

在算法之前，我想停在这里说一个概念区别。没受过统计机器学习训练的人，也许没那么在意这道分界，但我觉得它很重要。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="英文课件第 32 页 · 下面那道题里，分布变成了可以选的东西"><img src="assets/slides/cs336-15-p32.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 32：上式让条件分布逼近给定的目标分布；下式在可选分布中把可测奖励的期望推高。" /></figure>
<span lang="en">From imitation to optimization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2590" title="从 43:10 打开原片（新标签页，原站可能有声音）" aria-label="从 43:10 打开原片（新标签页，原站可能有声音）"><time>43:10</time></a></span></div></header>
<div>
<h4 id="p32-title">下面那道题里，分布变成了可以选的东西</h4>
<p>上面问「别人会写出哪些回答，各有多常见」，下面问「怎样分配回答机会，平均分才高」。下面的策略仍是概率分布，只是没有再要求它重现示范者的频率。</p>
</div>
</div>
</div>
</section>

预训练在干什么？有一批序列，学着预测下一个词。SFT 也是，换了分布，仍然做下一个词的预测。完全可以拿做生成建模的那套思路来想：有一个分布，我去拟合它。

换到 RLHF，题目成了最大化奖励。我还是在找一个分布，现在叫策略。希望按它出答案，最终拿到的奖励尽量高。奖励可以是用户在平台上停留多久，也可以是数学题做出来多少。只要把那个量做高，我不一定在乎是否模仿出了谁的分布。

想想极端情形。对每一个提示，概率最后全压到一个答案上了，别的都不说。在只看奖励的世界里，只要它拿的分够好，这也可以接受。等到最后讲副作用时，请记住这个差别。

### 44:01–45:25　自由撰稿人为什么会选机器写的摘要？

那为什么非要走到强化学习这一步？一直收 SFT 数据不行吗？有时候，人们说自己喜欢什么，和他们实际能写出来什么，差得相当远。这个例子有些年头了，我还是觉得很有意思。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="英文课件第 33 页 · 让同一个人先写，再让他选"><img src="assets/slides/cs336-15-p33.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 33：右图按写作者拆分新闻摘要偏好，左右两段分别偏向撰稿人和 Instruct Davinci；左边另放了数学自验证研究。" /></figure>
<span lang="en">Why optimize? · the generation–verification gap</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2650" title="从 44:10 打开原片（新标签页，原站可能有声音）" aria-label="从 44:10 打开原片（新标签页，原站可能有声音）"><time>44:10</time></a></span></div></header>
<div>
<h4 id="p33-title">让同一个人先写，再让他选</h4>
<p>右图总计接近对半，分到个人却能看见不同方向的偏好。不要把「有几位更喜欢机器写的」读成「人人都选机器」。左边是验证可能比创作容易的另一类任务。</p>
</div>
</div>
</div>
</section>

我们请了一批自由撰稿人做新闻摘要，后来发现，几位标注者居然更喜欢 Instruct Davinci 写的版本，而不是自己写的。那是 ChatGPT 的前身。我们当时第一反应是，这几个人到底有没有认真标？于是去访谈，直接问，为什么 AI 写的你们反而喜欢？

回答大致是，拿起来一读，发现确实写得好。人家是职业写作者，自己的摘要质量也很好，我们检查过。可一看到另一种写法，才意识到原来还可以这么处理，而且这样更好。人并不是一拿到任务就会写出心里最优版本的机器。这个差距存在的时候，拿已有输出给人评，有时比只请人写示范更有用。

### 45:25–46:23　能看懂证明，未必能发明证明

还有一种情形，验证确实比生成容易。下次会细讲数学。检查一个已有证明，往往比从零找出证明容易得多。DeepSeek 等团队也做过让模型自己验证的工作。这就是让系统评判自己的结果，再用强化学习改进的又一个动机。

今天不进 RLVR，也就是可验证奖励的强化学习。光那个话题就够单独讲一节，推理模型有哪些让人兴奋的可能性，留到下次。今天还是讲人类反馈。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="英文课件第 34 页 · 先别急着挑算法"><img src="assets/slides/cs336-15-p34.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 34：提纲先列怎样收集反馈和需要留意的问题，再列 PPO、DPO，最后问副作用。" /></figure>
<span lang="en">RLHF · data, methods and side effects</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2770" title="从 46:10 打开原片（新标签页，原站可能有声音）" aria-label="从 46:10 打开原片（新标签页，原站可能有声音）"><time>46:10</time></a></span></div></header>
<div>
<h4 id="p34-title">先别急着挑算法</h4>
<p>把最后一个问题留在手边：前面费尽力气收来的分数，真要把它一直推到最高吗？</p>
</div>
</div>
</div>
</section>

下面先讲怎么收给 RLHF 用的数据，再讲真正训练时的两大家族，最后留一点时间说这样做的隐患。

## 评委点下「更好」之前，发生了什么？

### 46:23–47:07　先让模型给出值得比较的不同答案

做完 SFT，已经有了一个还不错、能听懂一些指令的模型。把提示给它，让它多写几份。通常就按温度 1 采样。SFT 刚结束的时候它的输出还挺多样，这么做很合理。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="英文课件第 35 页 · 模型自己写候选，人给相对顺序"><img src="assets/slides/cs336-15-p35.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 35：流程图中，提示和多份完成结果送入排序，排序信号用于训练打分器，随后才是策略优化。" /></figure>
<span lang="en">Collecting pairwise feedback</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）" aria-label="从 47:00 打开原片（新标签页，原站可能有声音）"><time>47:00</time></a></span></div></header>
<div>
<h4 id="p35-title">模型自己写候选，人给相对顺序</h4>
<p>别把第二列的标注想成另写一份标准答案。人可以把若干候选排次序，也可以只回答两份里哪份更好。若模型从未写出某种有用办法，这一轮比较中也就选不到它。</p>
</div>
</div>
</div>
</section>

评委看完这几份，给一个排名，有时候就只在两个里挑一个。再拿这些排序训一个模型。下一步用标准的强化学习技术，让生成模型在这个奖励模型上尽量拿高分。之所以绕一层，仍然是那个理由：教一个模型验证好坏，可能比直接把生成器教好容易。

### 47:07–47:38　相同的两个候选，可以怎样发问？

数据从哪儿来？一般是成对评分。比如这个界面，列出两份 AI 回答，让人说第一份好还是第二份好。这是我找来的一份常见标注界面，很多地方大体都长这样。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="英文课件第 36 页 · 问题不变，下面两份回答由你挑 · 局部遮盖"><img src="assets/slides/cs336-15-p36.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 36：自动驾驶汽车的问题下有两段回答，底部有四档选择，页顶的账户标识已遮盖。 · 局部遮盖" /></figure>
<span lang="en">Pairwise annotation interface</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2850" title="从 47:30 打开原片（新标签页，原站可能有声音）" aria-label="从 47:30 打开原片（新标签页，原站可能有声音）"><time>47:30</time></a> · 局部遮盖</span></div></header>
<div>
<h4 id="p36-title">问题不变，下面两份回答由你挑</h4>
<p>下面两套选项把「哪一份」和「只略好一点还是明显更好」放在一起。第二份有更多具体断言；如果评分要求核实事实，它需要的检查也更多。账户栏已局部遮盖。</p>
</div>
</div>
</div>
</section>

再看公司到底会怎样做。大结构并不神秘，细节倒有区别。

### 47:38–49:12　InstructGPT 和 Bard，评的是同一道题吗？

想读具体说明的话，我建议看 InstructGPT 的附录。那大概是我们还能比较直接地看到业界如何采集这类数据的最后几个窗口之一。

InstructGPT 请人兼顾三件事：有帮助、真实、无害。帮助性包括说得清楚，照顾不同国家和地区的读者，别写没必要的长篇大论。真实，就是别凭空编造。还有无害，碰到不安全的要求……换个说法，对这类有问题的请求，愿意拒绝的回答应该得到更高评价。给聊天助手定一个综合目标，这样想很自然。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="英文课件第 37 页 · 三项标准会互相牵制"><img src="assets/slides/cs336-15-p37.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 37：左栏列帮助性和真实性，右栏列无害性及遇到冲突时的权衡。" /></figure>
<span lang="en">InstructGPT · labeling guidance</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a></span></div></header>
<div>
<h4 id="p37-title">三项标准会互相牵制</h4>
<p>「有帮助」包括把用户真正要问的事答清楚，含混时可以请对方澄清。说明还区分高风险和一般问题。标注者要在具体情境中作判断，并非把每条回答按长度或拒绝次数机械排序。</p>
</div>
</div>
</div>
</section>

还有一个很相似的旧例子。Google Bard 那时候，有标注者把说明披露了出来。这可能是我还能找到的另一套闭源实验室的公开例子。看，它也要帮助性，要求回答呈现得好。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="英文课件第 38 页 · 把两份中选一份，换成沿量表打分"><img src="assets/slides/cs336-15-p38.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 38：一张分栏说明对照不同等级的表现要求，涉及内容质量和表达方式。" /></figure>
<span lang="en">Bard · rating criteria</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=2930" title="从 48:50 打开原片（新标签页，原站可能有声音）" aria-label="从 48:50 打开原片（新标签页，原站可能有声音）"><time>48:50</time></a></span></div></header>
<div>
<h4 id="p38-title">把两份中选一份，换成沿量表打分</h4>
<p>这是有序的等级评价。它和两份中选一份都能问到事实、连贯、是否容易读，但一条「很好」并不天然等于另一种界面上的一票。这里对照的是当时的做法。</p>
</div>
</div>
</div>
</section>

不过他们用的是李克特量表，分等级打分，不是直接给成对偏好。要求并没有长到读不完。举几个例子就能感觉出来：别包含不准确的信息，前后要连贯，还得让用户很快读懂，别太长。

### 49:12–50:12　现在做这份工作的是什么人？

从那以后，情况又变了不少。有几份调查。看下面两页之前，我先说自己的总体印象：标注工作在往更专业、成本更高的方向移动，报酬上也看得到。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="英文课件第 39 页 · 先看抽样平台和三张图各自的分母"><img src="assets/slides/cs336-15-p39.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 39：Outlier 平台受访者的年龄、教育和主要贡献领域三张图，年龄组中 35–44 岁最高。" /></figure>
<span lang="en">Who does annotation work?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3010" title="从 50:10 打开原片（新标签页，原站可能有声音）" aria-label="从 50:10 打开原片（新标签页，原站可能有声音）"><time>50:10</time></a></span></div></header>
<div>
<h4 id="p39-title">先看抽样平台和三张图各自的分母</h4>
<p>年龄图有 914 名受访者，35–44 岁占 34%；教育图有 911 人，本科 44%、硕士或专业学位 32%；领域图有 912 人。三问的分母并不相同。这里最多能说众数组是 35–44 岁，不能精确到某一个年龄。</p>
</div>
</div>
</div>
</section>

这里是 Scale AI 旗下的一个平台，不代表所有给语言模型做标注的人，但能让你了解其中一部分。很大一块人有本科、硕士这样的学历，合起来大概七成多。年龄分布比较集中的地方，口头说大约三十五岁这一带。还有他们做的是什么任务，比如创意写作、技术写作。

### 50:12–51:24　律师、医生和大批量低薪任务同时存在

如果说刚才是朝专家方向迈了一步，过去一两年还有更明显的变化，出现了许多按任务专门找人的项目。我想跟部署方向有关。实验室真想让系统接手一部分白领工作，就需要医生、律师这样的人来判断回答，也需要他们亲自提供 SFT 示范。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="英文课件第 40 页 · 时薪图里有两组蓝柱，先读清口径"><img src="assets/slides/cs336-15-p40.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 40：左边是一个用专业人员设计工作任务的项目报道，右边按职业列出两档专家标注的小时报酬。" /></figure>
<span lang="en">Expert annotation and compensation</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3030" title="从 50:30 打开原片（新标签页，原站可能有声音）" aria-label="从 50:30 打开原片（新标签页，原站可能有声音）"><time>50:30</time></a></span></div></header>
<div>
<h4 id="p40-title">时薪图里有两组蓝柱，先读清口径</h4>
<p>图题注明取报价区间的中点，浅蓝一组里有超过每小时 100 美元的项目，深蓝柱并非全都超过 50。不能把报价的中点当成全行业实发时薪的中位数。</p>
</div>
</div>
</div>
</section>

像 OpenAI 这类公司有些内部项目，每小时给的费用相当可观。我的印象是，好几个领域的中间水平已经超过五十美元，某些专家一小时能拿一百美元以上。假如你一想到标注者，只想到从海外找人低价做二选一，那就没看到全貌。

现在确实有大量量身定制、非常贵的标注工作。不过形状还是有点像金字塔，底下便宜、能大规模铺开的那一层并没消失。

### 51:24–52:22　给一分钟检查一整段事实，规程还能执行吗？

再强调一次，这类数据是真难拿。报酬为什么能高，为什么有那么多做数据采集的创业公司？现在一个特别难的地方，是找到能核实的人，能确认这项判断真是他自己做的，尤其是能确认没把任务交给 AI。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="英文课件第 41 页 · 三项检查不是同一件事"><img src="assets/slides/cs336-15-p41.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 41：课件列出身份和能力可核验、实际检查正确性、留意 AI 代答三个问题。" /></figure>
<span lang="en">Crowdsourcing constraints</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3130" title="从 52:10 打开原片（新标签页，原站可能有声音）" aria-label="从 52:10 打开原片（新标签页，原站可能有声音）"><time>52:10</time></a></span></div></header>
<div>
<h4 id="p41-title">三项检查不是同一件事</h4>
<p>找到了有资格的人，仍要问他有多少时间核实，以及最终交来的是谁的判断。发一份很严格的说明书不能替代这两项检查。</p>
</div>
</div>
</div>
</section>

最近做过问卷或者众包，你们可能也见过，不少人会在填问卷、做标注时使用 ChatGPT。要防这件事非常、非常困难。另外，时间压得很紧时，即使人真在做，也不容易给出真正正确的判断。

刚才那个 Bard 的例子，我记得牵涉一场劳资争议。标注者反映，要他们在不到一分钟内检查一整段很长的聊天回答的正确性。哪有可能？按这样的时间要求，发下来的规程根本执行不了。

### 52:22–52:57　被遮在高价专家后面的另一端

还有一点。收专家数据的项目在增长，报酬很低的标注群体依然规模很大。我印象里 Scale AI 早期曾把很多低价任务外包出去，因此遇到不小的麻烦。我不知道他们现在还这么做不做。

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="英文课件第 42 页 · 同一行业里并排存在的两种工作"><img src="assets/slides/cs336-15-p42.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 42：两则报道分别讨论内容安全劳动和 AI 产业中的低薪岗位。" /></figure>
<span lang="en">The labor behind feedback</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3150" title="从 52:30 打开原片（新标签页，原站可能有声音）" aria-label="从 52:30 打开原片（新标签页，原站可能有声音）"><time>52:30</time></a></span></div></header>
<div>
<h4 id="p42-title">同一行业里并排存在的两种工作</h4>
<p>报道讲的是具体项目中的报酬、工作内容和处境。它和上一页对核查时间的讨论相连，也提醒我们：专业任务的高报价不能代表另一端的劳动条件。</p>
</div>
</div>
</div>
</section>

很像现代经济中某些高薪和低薪岗位的分化。到了数据标注这里，也能同时看到这两端。

## 哪些偏好会在最后一步进到模型里？

### 52:57–54:42　问卷答案为什么会往另一群人靠？

关于标注者，最后还想讲群体构成。你可能低估了他们对模型行为的影响。后训练排在很后面，在交到用户手上之前，这是最后几次塑形的机会。如果没想清楚到底怎样引导模型，标注群体又恰好有某些共同偏向，最后可能看到相当意外的行为。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="英文课件第 43 页 · 先在同一列里看不同群体的相对位置"><img src="assets/slides/cs336-15-p43.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 43：左侧是标注者调查，右表按模型和民调群体列出相似程度，红框标出两组行。" /></figure>
<span lang="en">Annotator demographics and opinion alignment</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3280" title="从 54:40 打开原片（新标签页，原站可能有声音）" aria-label="从 54:40 打开原片（新标签页，原站可能有声音）"><time>54:40</time></a></span></div></header>
<div>
<h4 id="p43-title">先在同一列里看不同群体的相对位置</h4>
<p>右侧不是在判断一个人「属于」哪一组，而是比较模型答案和各组问卷答案的接近程度。例如最后一列的两个上框行是 0.694、0.700，下框三行是 0.709、0.707、0.713。各列数值整体也会变，不能只看一种颜色下因果结论。</p>
</div>
</div>
</div>
</section>

指令微调刚兴起那阵，我和 Percy 以及我们这边的一位博士后做过研究。把标准民意调查的问题问给模型，再看回答跟哪些人群比较接近。各种基础模型给出的意见，相对更像新教徒和罗马天主教徒的回答，离佛教徒和印度教徒那些组的回答远一点。

后训练过的模型，看右边三列，有些相对关系变了。模型跟前两组拉开，跟佛教徒、印度教徒和无神论者这些组靠近。我们当时就觉得奇怪：为什么偏偏是这几组？再翻 InstructGPT 附录看参与标注的人，有不少东南亚背景的人，也有美国西海岸的人。我们想到，这个构成也许跟看到的模式对得上。

> **编者注**　这是讲者对相关性的解释。课件左侧列的是性别、族裔、国籍、年龄和教育等汇总项，并没有把个人的地区、宗教和每一笔标注一一连起来。不能从表格推断某人的观点，或认定观察到的差异由某一个属性造成。

### 54:42–55:18　数据表面没有写出来的偏好，也可能传过去

这几年还有一批很奇怪的发现，非常细微的偏向也能随数据传递。打个比方，一个模型曾被训练得很喜欢猫头鹰。它再生成一些看上去完全无关、无害的数据。拿那批东西去训另一个模型，后者居然也表现出对猫头鹰的偏好。这类藏在数据里的迁移很难发现，真得格外小心。

> **编者辨词**　54:50 一带先出现 emergent misalignment，随后又说 subliminal transfer。这里按具体例子保留「偏好被传递」这一层，不把两个研究概念等同，也没有另行验证这项研究的机制。

### 55:18–56:38　专业评委和普通众包，会漏掉同一种错吗？

先说一句，拿语言模型测政治意见这类研究，有时候相当脆弱，我也会持保留态度。可是谁来标，不只影响这种抽象的意见题。把目光移到更具体的错误上，区别也很明显。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="英文课件第 44 页 · 按行找格式、事实和前后不一致"><img src="assets/slides/cs336-15-p44.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 44：两张热图比较众包和专家发现错误的差异，分别改变语气的肯定程度和表达复杂度。" /></figure>
<span lang="en">Differences between annotators</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3390" title="从 56:30 打开原片（新标签页，原站可能有声音）" aria-label="从 56:30 打开原片（新标签页，原站可能有声音）"><time>56:30</time></a></span></div></header>
<div>
<h4 id="p44-title">按行找格式、事实和前后不一致</h4>
<p>颜色表示差值，不是错误率本身。两图共用的基线列里，格式是正 3.1%，事实性是负 16.2%，不一致是负 10.6%。先读正负方向，再看语气和复杂度变化；不要把所有格都概括成同一个结论。</p>
</div>
</div>
</div>
</section>

Hosking 等人做了个很好的对照。如果拿一批很有经验、非常在意做对任务的标注者，再拿一群平台上找来的普通众包人员，他们给的判断有什么差别？

看格式那一行，偏红。普通标注者更容易把注意力放到呈现形式上。反过来，涉及事实或者前后对不上的地方，专家更会追究。查事实本来就费力，没请到有专长、又有条件认真查的人，可能真的没人查。这也是标注者构成起作用的途径。这里说的已经不是人口属性，而是对任务的投入和专业能力。

### 56:38–57:59　问答：怎么证明一个标注者比另一个好？

**学生 · 56:38.180–56:48.220**　怎样量质量……？认定一个人标得比另一个好，用的是什么……？〔连续两条字幕各有缺词。〕

**教师**　怎样才算一个人比另一个人标得好？没有个金标准，转一下把手就能跳出「这位好」。我可以给两种不同的回答。

一是把要求写得够具体，争取做到半客观。比如先要求事实可靠，再定义什么算可靠，甚至说清一个检查动作：在搜索结果的前三页里有没有找到相反的证据？如果发现有人没按这个规则做，就能指出是哪一条要求没落实。这是一种好坏的含义。

二是看**标注者之间有多一致**。这实际说的是一群人的判断分散不分散。它告诉你方差这一边的情况，可没告诉你偏在了哪儿。有些问题天生就该有分歧。问「你喜欢吗」，大家差异很大，用一致性很难评好坏。问是不是事实，分歧也许应该小些。

即便分歧降到零，可能是问题确实问得很好，也可能是所有人都在用同一个 ChatGPT。能找到一些切入点，离把质量这件事量准还是差得很远。

> **编者限定**　搜索几页只是举一个可以检查有没有执行的规程，并不意味着「没有搜到反证」就等于真。意见相同也可以是共同错误。

### 57:59–59:09　追问：专家只是打分更严，还是任务只有他们做得到？

**学生**　公司现在更愿意招专家、受过更多教育的人，是因为他们的评分质量更高、给分更低，还是因为在收的东西就得有这个专业的人才答得出来？

**教师**　我觉得后一个原因更重要。比如要查一条法律引注是不是合乎 Bluebook 规范，也许得找律师。要受过相当的训练才看得出来。有些行业里还有各种说不太清的默会知识，你希望把那些东西也引出来。

当然，即使做通用标注，我感觉平台也在找质量更高的人。语言模型已经好到这样了，没人当面监督，有人就会找最便宜的模型生成一份很像那么回事的回答。如今有些供应商卖的恰恰是一件事：这里是真人，做了实际的工作，而且我们能向你核实。

## 让另一个模型打分，是省下人力，还是换了一位有偏好的评委？

### 59:09–60:08　问答：请领域模型来标，最大的障碍是什么？

**学生**　也许你马上就要讲了。用一个领域专门模型当标注者，最大的问题是什么？

**教师**　先把两道问题拆开。一是领域专门模型本身好不好，二是用模型做标注合不合适。就第二个问题说，如果你没在最前沿，目标是追上已经有的能力，用模型标注非常有效。现在的模型很可能已经胜过随手从众包平台找来的人。

回到第一问，你能不能拿到一个比最强开放模型还好的领域模型？有时候相当困难。所以我不觉得只凭「领域专门」这几个字，拿它标注就多了一项独到的优势。总的说，用模型标是很值得考虑的。

### 60:08–60:46　同一项比较研究里，为什么要看两张图？

这不是我安排好的提问，正好接下来就是模型标注。GPT-4 刚出来时，我和几个学生拿它的判断，跟精心组织的人类标注作过比较。效果出乎意料地好。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="英文课件第 45 页 · 系统名次和一道题的判断，是两把尺子"><img src="assets/slides/cs336-15-p45.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 45：左图以模拟胜率和人评胜率给每个系统落点，右图把逐条与人类多数意见的一致性和每千例成本并列。" /></figure>
<span lang="en">LM-generated judgments</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3620" title="从 60:20 打开原片（新标签页，原站可能有声音）" aria-label="从 60:20 打开原片（新标签页，原站可能有声音）"><time>60:20</time></a></span></div></header>
<div>
<h4 id="p45-title">系统名次和一道题的判断，是两把尺子</h4>
<p>左图 Spearman 相关为 0.98，指各系统先后顺序很接近。右图纵轴在约 0.57–0.67 这段看一致程度，横轴按数量级排成本。0.98 不能拿来当「每百题有 98 题判断相同」。</p>
</div>
</div>
</div>
</section>

拿不同系统排个名，顺序挺好。再拿人类的多数判断去跟模型比，也挺好。成本呢，能低一个数量级。这个买卖很吸引人。

### 60:46–63:02　追赶已有能力，和往外推前沿

不过回到 GPT-4 刚出来的年代，我们并不知道开放领域最后会走哪条路。去做昂贵的人工采集，还是最后多少都变成从更强的模型蒸馏？几年过去，如果目标**仅仅是把已有能力追上来**，我现在的判断很强：在这种用途上，专门去收人工数据已经很难有竞争空间。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="英文课件第 46 页 · 示范和偏好都可以从模型取得"><img src="assets/slides/cs336-15-p46.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 46：一页并列 UltraFeedback、Zephyr 7b 和 Tülu 3，下面的流程从选择提示走到标注偏好。" /></figure>
<span lang="en">AI feedback for followers</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3750" title="从 62:30 打开原片（新标签页，原站可能有声音）" aria-label="从 62:30 打开原片（新标签页，原站可能有声音）"><time>62:30</time></a></span></div></header>
<div>
<h4 id="p46-title">示范和偏好都可以从模型取得</h4>
<p>示范要得到一份可学的回答，偏好要得到候选之间的判断。两处都能用模型，不代表两类数据可以互换。右上的规模写作 7b，下一段的口述规模却有歧义。</p>
</div>
</div>
</div>
</section>

有个例子当时让我印象很深。Hugging Face 想做一个开放模型 Zephyr，很希望不要蒸馏，不要用模型造的数据和模型标注。那就花时间、下功夫做人类数据。他们去找 OpenAI 等公司也会用的供应商，认真试了这条路。

结果花时间、花钱，拿到的东西还不比模型标注好。最后还是用了 AI 反馈。我觉得这件事有启发性，因为按他们能动用的资源，这不是随便试两下就放弃了。

到现在，SFT 这边的 UltraChat、做偏好反馈的 UltraFeedback 都已经很常见。刚才我提到的开放后训练代表 Tülu 3，也在整条流水线里使用模型标注。模型很能听指令，规模又容易做上去，你可以更有针对性地拿到想要的那种数据。

当然，想把前沿本身往外推，可就没法总这么干了。只有有限的一些情况能用这个办法。很多地方仍要回到人来提供数据。

### 63:02–63:40　追问：当时比较的模型到底多大？

**学生 · 63:02.240–63:11.660**　三条字幕多处不可辨，只能从文字确认话题：刚才的例子、模型和规模大小。

**教师**　按现在的标准当然小。可在那个时候，作为开放模型，这个量级很像样。大家都喜欢 LLaMA 7B，我们也想训一个 7B。至少在他们当时做的那个规模上，没看到区别。更大的那几次有没有再试，我不知道。换大以后突然有了很大的差异，我会挺意外，不过那是我的判断。

> **编者辨词**　问题末尾和回答开头字幕数次写作 70，随后出现 7B。约 63:00 短暂出现第 47 页，63:10 又回到写有 Zephyr 7b 的第 46 页。这能定位讨论对象，不能据此补出学生说的是 7B 还是 70B，更不能把讲者的猜测当成大规模复验。

### 63:40–64:30　没有更强的老师，也可以让模型提供数据吗？

再说一种不完全属于蒸馏的做法。Anthropic 很早有一项自训练工作，叫 Constitutional AI。先用提示引导模型产出安全方面的材料，再用这些引导出来的数据训练模型自己，由此得到更安全的模型。可以把它看成很早的一种自己造后训练数据的循环。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="英文课件第 47 页 · 先让模型批评和修改，再用改过的回答训练"><img src="assets/slides/cs336-15-p47.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 47：上排从初稿走到批评、修订与监督微调，下排从候选对和原则性反馈走到偏好模型和强化学习。" /></figure>
<span lang="en">Self-training · Constitutional AI</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3860" title="从 64:20 打开原片（新标签页，原站可能有声音）" aria-label="从 64:20 打开原片（新标签页，原站可能有声音）"><time>64:20</time></a></span></div></header>
<div>
<h4 id="p47-title">先让模型批评和修改，再用改过的回答训练</h4>
<p>顺着上排看，初稿不直接当成合格示范，先按给定原则反省和修改。下排则把反馈用于比较候选。这里变化的是提问方式和筛选规则，并没有凭空多出外部事实。</p>
</div>
</div>
</div>
</section>

刚才说的另一个项目，Self-Instruct，是相似想法偏能力建设的一支。你可以用现有的模型给下一轮数据起个头。不过，假如想从律师、科学家那里取得之前没有的现实知识，不能指望这个循环凭空给你变出来。这一部分还是得请人来。

### 64:30–65:31　只奖励变长，测试也能上升？

得再提醒一句。人会有的偏向，模型也很容易有，有时候更厉害。模型生成数据这波热潮之后，有几项研究发现，可以一路把回答往长里推，由模型来判的胜率居然会跟着涨。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="英文课件第 48 页 · 把横轴的长度遮住，结论就变了"><img src="assets/slides/cs336-15-p48.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 48：左图是多种方法的长度与胜分，中图是长度与奖励的联合分布，右边同题两次回答分别为 59 和 243 个词元。" /></figure>
<span lang="en">Length effects</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a></span></div></header>
<div>
<h4 id="p48-title">把横轴的长度遮住，结论就变了</h4>
<p>右边问人睡着为什么不容易滚下床。后一个版本扩写到约 4.1 倍长，核心说法相近。中图显示相关，左图又有高出常见趋势的点。不能反过来断言所有改进都只靠长度。</p>
</div>
</div>
</div>
</section>

看左图，比较突出的例外是 GPT-3.5 那个点。我会把它理解为，不是在单纯钻长度的空子，它确实有别的优势。还有篇我很喜欢的工作，索性只按长度做强化，结果在不少这样的基准上也能做得相当不错。

好，数据这头差不多了。谁来采、采的时候要当心些什么，我们都看了。剩下的时间，讲算法。

## 怎样把一次「我喜欢这个」变成参数更新？

### 65:31–66:10　只做一次选择的强化学习

PPO 今天只会很快带过。一个原因是时间，另一个原因是下次会讲得更细。接着说我觉得很好玩的 DPO。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="英文课件第 49 页 · 现在假定偏好对已经收好了"><img src="assets/slides/cs336-15-p49.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 49：题目从数据采集切换到模型更新，依次列出 PPO 和 DPO 两条路线。" /></figure>
<span lang="en">How do we use the comparisons?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a></span></div></header>
<div>
<h4 id="p49-title">现在假定偏好对已经收好了</h4>
<p>前提里「高质量」带着问号。接下来为了讨论算法先接受这批判断，没有哪一种优化器能替我们检查刚才说的事实、长度和人群偏差。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="英文课件第 50 页 · 把上半页淡掉，只看下半页"><img src="assets/slides/cs336-15-p50.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 50：再现第 32 页的对照，这次淡化拟合示范分布，突出按策略采样并最大化期望奖励。" /></figure>
<span lang="en">Optimizing expected reward</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3950" title="从 65:50 打开原片（新标签页，原站可能有声音）" aria-label="从 65:50 打开原片（新标签页，原站可能有声音）"><time>65:50</time></a></span></div></header>
<div>
<h4 id="p50-title">把上半页淡掉，只看下半页</h4>
<p>固定提示，想象反复让模型自己回答。每种回答拿到的分数，要按模型自己生成它的机会来平均。这里还没加不许离参考太远的代价。</p>
</div>
</div>
</div>
</section>

还记得我们在 RLHF 这边想做什么吗？从自己的策略采样，最大化这么采出来的回答能拿到的奖励。可以说这是很初级的强化学习。有人说这不就是在做 bandit 吗？不是什么特别有意思的多轮决策。大体对。算法起点也会很简单。

### 66:10–66:58　奖励后面为什么还跟着一个减号？

这个目标几乎原样出现在 InstructGPT 里。去看那篇论文的式 (2)。从强化学习正在训练的策略采样，想把奖励推高，但有第二项管着它。那一项实际上就是 KL 散度。想说的无非是别离原来的模型太远，太远了可能会退化。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="英文课件第 51 页 · 扣分的分母究竟是哪一份模型？"><img src="assets/slides/cs336-15-p51.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 51：InstructGPT 节选含式 (2)，括号里从奖励扣去相对于 SFT 模型的对数比，另有预训练数据项。" /></figure>
<span lang="en">PPO in language modeling · InstructGPT</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=3990" title="从 66:30 打开原片（新标签页，原站可能有声音）" aria-label="从 66:30 打开原片（新标签页，原站可能有声音）"><time>66:30</time></a></span></div></header>
<div>
<h4 id="p51-title">扣分的分母究竟是哪一份模型？</h4>
<p>教师口头把起点宽泛地称作预训练模型。看图中的分母，具体用的是监督微调快照；再往下单列的是可混入的预训练目标。不能把两者合成一个惩罚项。单次采样的对数比可以为负，按当前策略取期望才是 KL。</p>
</div>
</div>
</div>
</section>

Stiennon 等人的摘要工作也一样。这里的奖励从两两比较学来。给两个候选，训一个二分类器，让它判断哪个更好。然后才沿这个学出来的分数往高处走。结构本身很简单。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="英文课件第 52 页 · 上半学会打分，下半才改写摘要"><img src="assets/slides/cs336-15-p52.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 52：原文先写奖励模型的成对损失，下文转到生成策略如何使用分数和偏离代价。" /></figure>
<span lang="en">Learning to summarize from human feedback</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4010" title="从 66:50 打开原片（新标签页，原站可能有声音）" aria-label="从 66:50 打开原片（新标签页，原站可能有声音）"><time>66:50</time></a></span></div></header>
<div>
<h4 id="p52-title">上半学会打分，下半才改写摘要</h4>
<p>比较时用同一篇文章的两个摘要，标注驱动的是分数差。策略更新时换成自己生成的摘要，看的才是所得分数和离开参考的代价。下一页会问，怎样对后一件事求梯度。</p>
</div>
</div>
</div>
</section>

### 66:58–67:46　从策略梯度到复用同一批回答

那具体怎么往上爬？用一种叫 PPO 的算法。修过强化学习课的同学可能已经很熟。没修过的，今天只给一个简短的版本。作业里还要理解这类东西。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="英文课件第 53 页 · 三行公式，依次解决三个麻烦"><img src="assets/slides/cs336-15-p53.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 53：第一行用奖励加权对数概率梯度，第二行给概率比加局部 KL 约束，第三行取原代理和裁剪代理的较小者。" /></figure>
<span lang="en">Policy gradient, TRPO and PPO</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4050" title="从 67:30 打开原片（新标签页，原站可能有声音）" aria-label="从 67:30 打开原片（新标签页，原站可能有声音）"><time>67:30</time></a></span></div></header>
<div>
<h4 id="p53-title">三行公式，依次解决三个麻烦</h4>
<p>第一行问采样以后怎么更新；第二行在同一批旧样本上比较新旧概率；第三行让向有利方向走得过远的部分不再带来同样的收益。中间和下面的分母是采样时的旧策略，不是第 51 页的固定参考。</p>
</div>
</div>
</div>
</section>

从策略梯度恒等式开始。还是从自己的策略采样，想最大化奖励。怎么优化？机器学习里什么都靠梯度，那就对参数求导。把梯度往里面推，做一下策略梯度那个变换，就到了右边。

$$
\nabla_\theta\mathbb E_{s\sim p_\theta}R(s)
=\mathbb E_{s\sim p_\theta}\big[R(s)\nabla_\theta\log p_\theta(s)\big].
$$

也就是说，取我刚才生成的东西的对数概率，算它的梯度，再按拿到的奖励加权。这看着非常像监督微调，只是例子有了权重。

> **编者读式**　这里用 $s$ 代称整次采样，暂把评分函数固定。把期望展开时，一项是 $R(s)\nabla p_\theta(s)$，用 $\nabla p=p\nabla\log p$ 才又写回按策略采样的平均。讲的是最大化奖励的方向；若写成最小化损失，要换号。

### 67:46–69:02　采一次想多用几步，旧答案还能代表新模型吗？

你也许会说，策略梯度很好啊。可每走一步优化都要再去采样，采样非常贵。系统那几讲说过，推理经常很难伺候，反而是训练算术密度很高，做起来痛快些。我想把一批结果完整生成一次，也就是做一次 rollout，然后多用几遍。

这样，拿来更新的样本就不一定是现在这个策略采出来的了，进入 off-policy 的问题。想多走几步，又不想走得太远。走远了，手里这批数据在局部给你的估计就可能糟到失控。TRPO 的基本想法是，仍沿策略梯度走，但让自己待在当前策略附近，同时做重要性加权修正。细节现在先不展开。

PPO 说，TRPO 的主意好，可要真去处理那个距离约束挺难。那就造个启发式的裁剪办法，少鼓励算法去到离原策略太远的地方。详细的下堂课再讲。这次先记住这条线：策略梯度，要复用旧回答，要管住更新，最后到了 PPO。

> **编者限定**　这里说「少鼓励」而不是「禁止」。PPO 裁剪的是样本代理目标里的收益，不是给所有回答的概率或整次更新后的 KL 画了一条不可越过的线。[用同一个答案区分两个分母](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=two-anchors)。

## 能把奖励和生成合到一个模型里吗？

### 69:02–70:07　给好回答打个好标签，生成时只选「好」，行不行？

光看上页的公式就已经有点头疼了。很多年来不少人在问，能不能扔掉 PPO？聪明人想过一大堆挺合理的办法。我先说几种，免得你们做研究时又从头试一遍。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="英文课件第 54 页 · 哪一步在用输掉的回答？"><img src="assets/slides/cs336-15-p54.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 54：四种思路依次是加控制词、只学赢家、奖励筛选后再学、在众多候选里直接挑最好的一份。" /></figure>
<span lang="en">Can we avoid PPO?</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4160" title="从 69:20 打开原片（新标签页，原站可能有声音）" aria-label="从 69:20 打开原片（新标签页，原站可能有声音）"><time>69:20</time></a></span></div></header>
<div>
<h4 id="p54-title">哪一步在用输掉的回答？</h4>
<p>最后一行在课件上另列了生成 1,024 份再选一份的办法。它把成本移到每次回答，和把筛出的答案继续拿来训练不同。这是页上的补充项，讲者没有逐项给出性能数字。</p>
</div>
</div>
</div>
</section>

拿一对答案来做一种特殊的 SFT。给好答案前面放个「好」标记，差答案前面放个「差」标记。等我自己生成，就先填上「好」，这样不是只会写好东西了吗？等于把 RL 又化回了 SFT。听起来很好，实际不行。

还有人只拿赢的答案训练，也没做得很好。或者，先学奖励模型，让语言模型写几份，挑出奖励模型最喜欢的，再只学筛出来的回答。这个多少有点用，但还没那么好。大家就这么试过许多轮。

### 70:07–71:18　正着学赢家，反着学输家，差的是什么？

后来确实有了一种比 PPO 简单得多、效果也不错的办法。做起来很多地方像 SFT。这就是 DPO，直接偏好优化。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="英文课件第 55 页 · 把单独的打分器和在线循环拿掉"><img src="assets/slides/cs336-15-p55.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 55：左图从偏好到奖励模型再到强化更新，右图从偏好直接连到语言模型。" /></figure>
<span lang="en">Direct Preference Optimization</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4270" title="从 71:10 打开原片（新标签页，原站可能有声音）" aria-label="从 71:10 打开原片（新标签页，原站可能有声音）"><time>71:10</time></a></span></div></header>
<div>
<h4 id="p55-title">把单独的打分器和在线循环拿掉</h4>
<p>省掉的是基础离线目标内部单独拟合奖励和反复在线采样的步骤。人或模型给的偏好、两份候选和作为比较基准的概率仍然有用。外面也可以另套采样循环。</p>
</div>
</div>
</div>
</section>

要拿掉哪些复杂部分？一，不单独训奖励模型。二，把每轮跟着当前策略重新生成那一堆事拿掉。想靠这两步做出一个简单很多的 RLHF 方法。

直觉非常朴素。深度学习常常就是朝好东西的方向走一点。好回答，让它的对数概率往上；差回答，方向反过来，让它的对数概率往下。一边是 SFT，另一边像是「负的 SFT」。这恐怕是你能想到的最朴素的办法。关键是**给这两股力配上合适的权重**。配对了，结果居然不错。来推一下，并不难。

### 71:18–72:27　第一步：假装可以自由选择任意策略

把目标再拿回来。第一项是在我的策略下能拿到的平均奖励；第二项是 KL 距离，我希望策略靠近原来的参考。先把提示固定，给参考策略取一个短名字 $q$，写成：

$$
\begin{aligned}
\max_{\pi}\ &\mathbb E_{y\sim\pi(\cdot\mid x)}r(x,y)\\
&{}-\beta D_{\mathrm{KL}}\big(\pi(\cdot\mid x)\|q(\cdot\mid x)\big).
\end{aligned}
$$

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="英文课件第 56 页 · 先从奖励走到策略，再把箭头倒过来"><img src="assets/slides/cs336-15-p56.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 56：上面最大化带 KL 代价的奖励，中间按指数重加权参考分布，底部把奖励写成对数比和配分项。" /></figure>
<span lang="en">DPO · from the RLHF formula</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4280" title="从 71:20 打开原片（新标签页，原站可能有声音）" aria-label="从 71:20 打开原片（新标签页，原站可能有声音）"><time>71:20</time></a></span></div></header>
<div>
<h4 id="p56-title">先从奖励走到策略，再把箭头倒过来</h4>
<p>中间那一步先放开神经网络的限制。每个回答的参考概率乘上自己的奖励因子，再共用一个分母。解出奖励时，分母变成每个回答上都加的一项。它还没有消失。</p>
</div>
</div>
</div>
</section>

现在作一个强假设。这是我要用的关键假设。假装策略根本不是一张具体的神经网络，而是可以从所有可能的策略里随意选。用术语讲，先考虑非参数的情形。如果什么分布都能取，最上面的问题就可以直接解出来。

解长什么样？拿原来的参考策略，按奖励做一次指数倾斜：

$$
\pi_r(y\mid x)=\frac{q(y\mid x)\exp(r(x,y)/\beta)}{Z(x)}.
$$

奖励差的，按指数把权重压下去；奖励好的，按指数抬上来。这就很顺理成章。最后除以同一个数，让它们重新加成一。

> **编者校读 · 71:55–72:04**　字幕连续说 minimizer，页上写的是 max 和 maximizer。按这里的目标应说最大化解。改写为最小化到另一个分布的 KL 才对应最小化。需要 $\beta>0$、归一化和有限，参考为零的地方不能凭空分到正概率。[看两份回答怎样从一半一半变成三比一](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=tilted-policy)。

### 72:27–73:22　第二步：什么样的奖励才会诱导出这个策略？

既然手上有了这个理想的解，问题就能反过来问。假如这就是我要的策略，背后是什么奖励会让它成为最优的？把概率比留下，取对数，把奖励单独解出来：

$$
r(x,y)=\beta\log\frac{\pi_r(y\mid x)}{q(y\mid x)}+\beta\log Z(x).
$$

现在拿这个隐含的奖励，放回刚才的损失里。你就会看到 DPO 的目标。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="英文课件第 57 页 · 第三步：代入的是两份回答的比较"><img src="assets/slides/cs336-15-p57.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 57：上排把成对偏好损失和隐含奖励并列，中间将两项策略对参考的对数比相减，底部列出推导步骤。" /></figure>
<span lang="en">DPO · fitting comparisons</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）" aria-label="从 73:00 打开原片（新标签页，原站可能有声音）"><time>73:00</time></a></span></div></header>
<div>
<h4 id="p57-title">第三步：代入的是两份回答的比较</h4>
<p>这里回到的是 Stiennon 那种成对判别。赢家和输家面对同一个问题，两个随提示变化的常数才一样。只把奖励塞回上一页第一行的期望，不能直接得到这个二分类损失。</p>
</div>
</div>
</div>
</section>

> **编者补足板间一步 · 72:48–73:19**　口头统称原来的 RLHF 目标。这页上方具体写的是「获胜者得分减落败者得分」，过 sigmoid，再取负对数。让 $w$、$l$ 分别记赢家、输家。把上面那个式子给两边各用一次，同一个 $\beta\log Z(x)$ 相减为零。用正在拟合的 $\pi_\theta$ 表示策略，一对的式子就是：

$$
\begin{aligned}
z&=\beta\log\frac{\pi_\theta(w\mid x)}{q(w\mid x)}
-\beta\log\frac{\pi_\theta(l\mid x)}{q(l\mid x)},\\
L&=-\log\sigma(z).
\end{aligned}
$$

现在看这个式子已经很直观了。左边这一项是我们想往好方向推的，右边就是要反过来推的那一个。两项在这里互相制衡。

### 73:22–74:17　求导以后，哪一对样本该多推一点？

要说我觉得 DPO 哪个写法最直观，就是对它求梯度以后。手上每有一对标过的回答，我想让赢的那一份更容易出现，输的那一份更不容易出现。还有一个因子调这一下究竟要使多大的力。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="英文课件第 58 页 · 两根方向相反的力，共用一个权重"><img src="assets/slides/cs336-15-p58.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 58：原文梯度框把前面的 sigmoid 权重和后面的两个对数概率梯度分别用括线标出。" /></figure>
<span lang="en">DPO updates and components</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）" aria-label="从 74:00 打开原片（新标签页，原站可能有声音）"><time>74:00</time></a></span></div></header>
<div>
<h4 id="p58-title">两根方向相反的力，共用一个权重</h4>
<p>框外有负号，这是损失的梯度。做梯度下降还要取一次反向。前面的 sigmoid 读作输家隐含奖励减赢家隐含奖励；模型已经很有把握排对时，这个数才会小。</p>
</div>
</div>
</div>
</section>

隐含奖励模型错得多不多？已经给赢的那个很高的相对奖励了吗？如果是，这一步就很小。要是它还以为两者差不多，给得几乎一样，跟我们标出来的偏好有距离，那就应该走大得多的一步。对这个对数概率差，按目前判断的偏差调力度。希望这样看，就明白这个梯度在做什么了。

> **编者注**　这里说的是一对样本的梯度权重 $\beta\sigma(-z)$，不是每条样本各开一个优化器学习率。判断看的是相对参考的变化，也不是赢家的原始概率。网络共享参数，作用方向不等于有限步之后两个绝对概率的保证。[逐项核对两次负号和权重](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=pair-gradient)。

## 一条简单的内循环，为什么还能套回更大的训练流程？

### 74:17–75:09　先做 SFT 和 DPO，再让新模型提供候选

这样比 PPO 简单很多。就是算梯度，平常的训练过程已经会做了。而且效果还相当不错。有一阵大家特别着迷于 DPO 和 PPO 究竟谁赢。我的想法是，除非你就在前沿争那一个最好的模型，这件事也许没有那么关键。DPO 已经挺能用。Llama 觉得够好，对我来说也就够好了。

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="英文课件第 59 页 · 离线训练没有规定下一批数据不能换"><img src="assets/slides/cs336-15-p59.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 59：流程把提示、每题多个生成、筛选、SFT 和 DPO 串在一起，右侧有返回前面生成步骤的路径。" /></figure>
<span lang="en">DPO and expert iteration in Llama</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></span></div></header>
<div>
<h4 id="p59-title">离线训练没有规定下一批数据不能换</h4>
<p>蓝块代表模型，浅色块是数据或操作。左边的奖励模型仍能参与筛选。第 55 页删掉的，是做一次离线偏好更新所必需的单独奖励训练环节，不是说整套系统再也不许有打分器。</p>
</div>
</div>
</div>
</section>

去翻 Llama 的技术报告，会看到挺漂亮的一套外循环。模型做完 SFT，做 DPO。再拿训练出来的模型生成候选，经拒绝采样筛一遍，接着重复。外面确实有一层循环，里面用来做偏好学习的基本操作还是 DPO。

### 75:09–75:38　去掉参考，或者按长度除一下，还是同一目标吗？

这几年冒出了很多变体。比如 SimPO，换了权重的处理。不再拿参考策略作原来那样的比较，而用回答长度来归一。也有人做长度归一的 DPO，想处理靠拉长回答钻空子的问题。凭我的感觉，这些变种之间的差异未必总是很要紧。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="英文课件第 60 页 · 两个「除以长度」除的不是同一项"><img src="assets/slides/cs336-15-p60.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 60：红框是标准 DPO，蓝框是没有参考的 SimPO，下方另一式保留参考并归一化。" /></figure>
<span lang="en">SimPO and length-normalized DPO</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4510" title="从 75:10 打开原片（新标签页，原站可能有声音）" aria-label="从 75:10 打开原片（新标签页，原站可能有声音）"><time>75:10</time></a></span></div></header>
<div>
<h4 id="p60-title">两个「除以长度」除的不是同一项</h4>
<p>SimPO 的蓝框将各自的对数概率按长度折算，另减一个间隔项。下面那种写法除的是相对参考的对数比。把两个答案各除以不同的数，有可能把原来的次序翻过来。</p>
</div>
</div>
</div>
</section>

### 75:38–76:35　为什么同一家机构的结果也能反过来？

有一点我觉得特别有意思，这些结果实在太依赖你怎么搭实验了。就拿 Ai2 来说，有篇论文是，从 DPO 换到 PPO 能做得更好。可是他们做 Tülu 时又有一组结果，意思是只要把 DPO 做对，反过来也能胜过 PPO。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="英文课件第 61 页 · 两边夹着的不只是算法名字"><img src="assets/slides/cs336-15-p61.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 61：左侧 Unpacking DPO and PPO 依次换偏好集、算法、奖励模型和提示；右侧 Tülu 3 表列学习率、系数、轮数和批量。" /></figure>
<span lang="en">PPO or DPO? · experimental conditions</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></span></div></header>
<div>
<h4 id="p61-title">两边夹着的不只是算法名字</h4>
<p>左边先把偏好数据换好，58.1 到 61.0；再换到 PPO，61.0 到 62.2。右表还改变了训练条件和归一化。两边不是同一套控制实验。口述约 75:57 说 Tülu 2，投影片右边的题名实际是 Tülu 3。</p>
</div>
</div>
</div>
</section>

读深度学习论文，你们肯定也碰过这种结果很脆的情形。具体怎样做，一边可能超过另一边。要带走的也许是，这一家子方法在不少场景里已经能给相当好的结果。往对的方向走，反着推掉不好的东西，把力道配好，这个朴素的主意行得通。

## 真正想要的东西，还在跟着奖励往上走吗？

### 76:35–77:27　把「赞」收得足够多，会不会一直变好？

最后这几页聊隐患。一个很大的问题是过度优化。回到 InstructGPT 出来的那阵，大家非常振奋。真有人认真问，能不能靠 RLHF 一路做出超级智能？多收一点赞和踩，再多收一点，也许就能做到？事实证明很难。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p62-original" title="英文课件第 62 页 · 左边检查分数，右边检查把握"><img src="assets/slides/cs336-15-p62.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 62：左图随策略偏移画多组分数曲线，右图把模型给出的概率与实际频率放在一起。" /></figure>
<span lang="en">Overoptimization and mode collapse</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4640" title="从 77:20 打开原片（新标签页，原站可能有声音）" aria-label="从 77:20 打开原片（新标签页，原站可能有声音）"><time>77:20</time></a></span></div></header>
<div>
<h4 id="p62-title">左边检查分数，右边检查把握</h4>
<p>左图横轴是训练后的策略离起点有多远，不是经过多少分钟。有的曲线在后段回落。右图的虚线表示报出的概率和实际频率相合；离开虚线说的是校准，不是奖励值变成负数。</p>
</div>
</div>
</div>
</section>

你真的把这个过程往前推得很用力，最后会过拟合那个学来的奖励模型。优化器尤其能干的时候，前面讲的 KL 正则就格外重要。得有东西防止它把打分器的特点吃得太透。

### 77:27–78:04　只反复说几种话，只要得分高就行？

另一件事是坍缩。很多次人们看到，做过强化学习的模型输出多样性小得多，概率集中在少数几种可能回答上。回到前面说的区别。要是任务是建模一个分布，那个分布本身就有各式各样的变化。现在你找的是策略，只要能拿到高奖励，集中起来也行。这几年一直是个难题。

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p63-original" title="英文课件第 63 页 · 这页在画面中出现了，讲者决定跳过"><img src="assets/slides/cs336-15-p63.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 63：横轴为代理奖励，纵轴为独立评测胜率；三幅图依次对应人类偏好、带噪声的模型偏好和单一提示的模型偏好。" /></figure>
<span lang="en">Overoptimization · three comparisons</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）" aria-label="从 78:00 打开原片（新标签页，原站可能有声音）"><time>78:00</time></a></span></div></header>
<div>
<h4 id="p63-title">这页在画面中出现了，讲者决定跳过</h4>
<p>仅作课件对读。左、中两幅有些方法往右走时先升后降；右图在展示范围内没有同样的拐点。页脚用有噪声和无噪声作区分，不能据此推出所有自动奖励都不会失真。</p>
</div>
</div>
</div>
</section>

**教师 · 78:00**　这张我就跳过了，时间到了。

### 78:04–78:51　报八成把握的题，真的能答对八成吗？

熵和模式坍缩这件事，到今天也很重要。GPT-4 那个时期，OpenAI 难得放出来一些图，讲自己还有哪些开放问题。其中一条就是，RLHF 之后，模型报出来的概率不再校准。你们可以在这里看出来。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p64-original" title="英文课件第 64 页 · 既要看分布有多散，也要看报得有多准"><img src="assets/slides/cs336-15-p64.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 64：左上是两种温度的校准曲线，右上对比预训练与 PPO 后的概率分箱，下面是熵的分布。" /></figure>
<span lang="en">Mode collapse, entropy and calibration</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4700" title="从 78:20 打开原片（新标签页，原站可能有声音）" aria-label="从 78:20 打开原片（新标签页，原站可能有声音）"><time>78:20</time></a></span></div></header>
<div>
<h4 id="p64-title">既要看分布有多散，也要看报得有多准</h4>
<p>右上两幅图角落里，准确率是 0.82 和 0.78，校准误差则是 0.007 和 0.074。准确率和校准各有自己的问题。底下的熵描写分布的分散程度，又是另一件事。页上的「不再是概率模型」指不再以拟合原分布为目标，输出仍有概率。</p>
</div>
</div>
</div>
</section>

我不觉得谁已经把这个问题解决了。Anthropic 那边也有一种说法，这样优化出来本来就不会自然校准。有时可以事后重新校一下，可不是每次都能修回来。

下讲说到 RLVR 时，熵和探索会特别重要。题很难，模型得有机会试到各种可能的解，才有办法接着进步。

### 78:51–79:48　留给下一讲的问题

把今天的事放一起。RLHF 的数据也很难收。后训练这一整段为什么这么复杂？很大一部分是因为要拿到好的数据，而好数据从来都不容易拿。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p65-original" title="英文课件第 65 页 · 三个难题，不是一张算法排行榜"><img src="assets/slides/cs336-15-p65.webp" width="1920" height="1081" alt="Stanford CS336 · PPT 65：末页列出反馈数据中的混杂、PPO 等方法的复杂性和过度优化的影响。" /></figure>
<span lang="en">Recap of the lecture</span><div><a href="https://cs336.stanford.edu/lectures/lecture_15.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=2oH6PWPrYFo&amp;t=4750" title="从 79:10 打开原片（新标签页，原站可能有声音）" aria-label="从 79:10 打开原片（新标签页，原站可能有声音）"><time>79:10</time></a></span></div></header>
<div>
<h4 id="p65-title">三个难题，不是一张算法排行榜</h4>
<p>把三项串起来自问：谁会在什么条件下选择这个答案？策略是怎么被推向它的？继续优化以后，有什么独立证据表明选择仍然可靠？</p>
</div>
</div>
</div>
</section>

算法这边也比 SFT 复杂，尤其是 PPO。下一讲还会再讲一点。好在还有个更简单、效果也不错的变体，叫 GRPO。作业里你们会碰到它。这一带最近有很多新进展。

最后，再说一次过度优化。通向下一讲的是个问题：有没有某种奖励，让我们不用这样担心把它优化过头？能不能继续往里加算力，表现就一路变好？这也是为什么大家说的 RLVR 能产生这么大影响。谢谢，星期四见。

> **尾段 · 79:48.060–79:54.000**　最后一句字幕已结束。79:50 的抽样是学院片尾，剩下的声音不作推断。[下一讲：可验证奖励与推理](#/c/stanford-cs336-2026/lec/lec16?v=notes)。

## 时间怎样读，哪些问答有缺字？

小节时间取一段讲述开始的字幕起点，到下段开始为止，显示到整秒，最后一段止于末条字幕。连起来是查找范围，不表示每一秒都有文字。前导和尾段见页首、页末。片内超过两秒、没有字幕覆盖的区间有六处：20:50.630–20:53.650、21:04.610–21:07.750、38:29.370–38:32.890、41:11.720–41:14.340、52:19.640–52:22.740、52:54.600–52:57.540。无字幕不等于无声。

<details>
<summary>查看 12 条含不可辨标记的字幕起止时间</summary>

原轨从 1 编号。标记可能只占一句中的几个字；相邻几条有时是同一句追问。整句没有文字时，只用教师明确复述的部分定位问题。

| 条号 | 含缺词的字幕区间 | 可定位的话题 |
| ---: | --- | --- |
| 471 | 20:55.250–20:57.930 | 提问中“复杂”所指 |
| 604 | 26:20.350–26:27.690 | 提问全句；教师复述 |
| 788 | 34:26.270–34:32.530 | 怎样确认已有行为 |
| 805 | 35:06.570–35:10.925 | 特征与两种监督 |
| 889 | 38:46.730–38:53.090 | 提问全句；教师复述 |
| 907 | 39:25.130–39:27.010 | 廉价模型与混合 |
| 951 | 41:03.580–41:06.260 | 原混合的表现 |
| 1316 | 56:38.180–56:43.380 | 如何量质量 |
| 1317 | 56:43.380–56:48.220 | 何谓较高质量 |
| 1468 | 63:02.240–63:05.820 | 例子开头 |
| 1469 | 63:05.820–63:09.280 | 模型与规模 |
| 1470 | 63:09.280–63:11.660 | 数值限定 |

</details>

## 来源与使用说明

- **课堂**　Tatsunori Hashimoto，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，2026 年 5 月 18 日第 15 讲 *Mid/Post-Training*。Stanford Online 于 5 月 27 日发布，片长 79:54。按本片 1,872 条 en-US 英文字幕的时间顺序独立译述，合并重复和口头停顿，保留教师的判断、保留意见和问答。平台归为非自动识别轨，未另作听校，不是逐字稿。
- **课件**　[课程官网 PDF](https://cs336.stanford.edu/lectures/lecture_15.pdf) 和[课程仓库 2026 年 9 月 12 日固定快照](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_15.pdf)内容一致。按 65 个物理页排放，回翻就近说明。页上论文、项目、调查和新闻的原署名见对应原页；引用课堂例子不代表已独立核实所有报道或因果解释。图下短注、补出的算式和校读为编者说明。[课程资料中的 DPO 原文与校读](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=relative-odds)。
- **画面**　每页标一处 YouTube 官方 320 × 180 预览中可辨的对应画面。间隔 10 秒，片长内 480 个抽样位置。抽样时刻不等于讲述起止，也不能判定精确换页。第 9、19、46 页等出现过回翻；第 63 页在 78:00 可见，讲者说明跳过。原页是讲义渲染，不是视频截图。
- **课件与译注**　英文课件按页展示，点图放大，点 PPT 页码打开学校的 PDF。第 10、22、25、36 页分别遮盖姓名和联系方式、欺诈消息、对抗话术、账户标识；学校原件链接指向原版。
