---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 12: Evaluation · 5 月 6 日
video: Stanford Online · JpAxdTWQJxM · 78:34
license: 中文为课堂译述，非逐字翻译。录像与字幕来自 Stanford Online；课程讲义和所引图表归各自权利人。
status: 按英文字幕逐段整理，非逐字翻译。讲述区间取自字幕；另以课堂截图对照榜单。预览约每 10 秒抽样，不能确定换屏时刻。未核音。
---

# 评测：你说的“好”，能拿什么来测？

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

## 想让模型做什么，先决定拿什么给它打分

### 00:05–02:38　为什么先讲评测，后讲训练数据？

训练一个语言模型，工具已经差不多齐了。我们定了架构、优化器和训练循环，学了怎样写快一点的算子、怎样并行，还看了规模规律，也讲过一点推理加速。就差一件大事：拿什么数据来训？这留到下周。你拿代码训，大概会得到一个擅长代码的模型；要是只给它读 DNA 序列，恐怕它就不会说英语了。

<section class="lecture-slide rag-ppt" id="aim" aria-labelledby="aim-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="aim-trace" title="讲义选段 · step 5 · 训练工具齐了，行为目标还没定"><img src="assets/trace/cs336-12-s005.webp" width="1600" height="513" alt="讲义选段 · main 第 10 行。训练工具齐了，行为目标还没定。讲义从架构和系统跳到数据，举代码、多语种和 DNA 为例。先问模型要表现出什么行为，才能讨论选哪批数据。" /></figure>
<span>训练工具齐了，行为目标还没定 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=5" title="新标签查看官网第 5 号事件（从 0 起）">step 5 · L10</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=60" title="从 01:00 打开原片（新标签页，原站可能有声音）" aria-label="从 01:00 打开原片（新标签页，原站可能有声音）"><time>01:00</time></a> · 开场提纲</span></div></header>
<div>
<h4 id="aim-title">训练工具齐了，行为目标还没定</h4>
<p>讲义从架构和系统跳到数据，举代码、多语种和 DNA 为例。先问模型要表现出什么行为，才能讨论选哪批数据。</p>
</div>
</div>
</div>
</section>

所以今天先问一句：模型已经训出来了，它有多好？“好”又是什么意思？看起来很机械：准备提示词，拿给模型，收回答，算准确率。那为什么要专门用一讲？因为大家都拿评测当进步的方向标，开放的、封闭的模型开发者都一样。你怎样设计评测，实际上也在影响人们接下来费力气让模型学会什么。

<section class="lecture-slide rag-ppt" id="construct" aria-labelledby="construct-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="construct-trace" title="讲义选段 · step 15 · 从愿望到可以观察的事"><img src="assets/trace/cs336-12-s015.webp" width="1600" height="513" alt="讲义选段 · what_is_good 第 42 行。从愿望到可以观察的事。前面三步假定已经有题目和评分标准。最后一行才点出最难的选择：什么样的提示或环境，能让你据此判断模型会交谈、会推理？" /></figure>
<span>从愿望到可以观察的事 · what_is_good</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=15" title="新标签查看官网第 15 号事件（从 0 起）">step 15 · L42</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=140" title="从 02:20 打开原片（新标签页，原站可能有声音）" aria-label="从 02:20 打开原片（新标签页，原站可能有声音）"><time>02:20</time></a> · 两种颜色的关键词</span></div></header>
<div>
<h4 id="construct-title">从愿望到可以观察的事</h4>
<p>前面三步假定已经有题目和评分标准。最后一行才点出最难的选择：什么样的提示或环境，能让你据此判断模型会交谈、会推理？</p>
</div>
</div>
</div>
</section>

“善于交谈”“善于推理”是抽象的概念。得把它们落到具体的题目、具体的交互环境上，再变成一个测得出来的数。心理测量里常把前面这个想测的东西叫作**构念**。接下来换很多例子，看的都是从构念走到指标的这一步。

> **读图**　正文顺着讲述走。小字是编者对照讲义的译注。标有 step 的图来自可执行讲义的输出或局部文字排版。标有“课堂截图”的是原片里当时打开的网页，分数不是实时更新的。点 step 可在官网定位，事件从 0 起数。每处“预览约”只指录像抽样中看见的画面，不保证当时正停在相同编号。开头 00:00.000–00:05.720 无字幕；约 00:00 是校方片头，00:10 已见讲台。

### 02:38–05:16　四种榜单，四种不同的“好”

先很粗略地想。会不会基准分数高就叫好？看 Artificial Analysis，人们很常用它来谈模型的所谓“智能”。这里能看到从 GPT-5.5 往下的一排模型，后面还有很多。这一个指数已经把好几个数据集合在一起了，其中有些我们今天会讲。

<section class="lecture-slide rag-ppt" id="index" aria-labelledby="index-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="index-trace" title="讲义图 · step 18 · 排在最前面，是哪一把尺上的第一？"><img src="assets/trace/cs336-12-s018.webp" width="1600" height="734" alt="讲义图 · what_is_good 第 46 行。排在最前面，是哪一把尺上的第一？。一根柱是一种模型配置，纵向读合成指数。下方名称和上方选入的任务同样重要；图里也只列了所选模型。" /></figure>
<span>排在最前面，是哪一把尺上的第一？ · what_is_good</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=18" title="新标签查看官网第 18 号事件（从 0 起）">step 18 · L46</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=190" title="从 03:10 打开原片（新标签页，原站可能有声音）" aria-label="从 03:10 打开原片（新标签页，原站可能有声音）"><time>03:10</time></a> · 彩色指数柱图</span></div></header>
<div>
<h4 id="index-title">排在最前面，是哪一把尺上的第一？</h4>
<p>一根柱是一种模型配置，纵向读合成指数。下方名称和上方选入的任务同样重要；图里也只列了所选模型。</p>
</div>
</div>
</div>
</section>

也可以说，光考得好不够，跑起来还得便宜。换一张图，把刚才的指数跟做完评测要花的推理费放在一起。大体上，花得多，指数也高。但不是严丝合缝地排在一条线上的。

<section class="lecture-slide rag-ppt" id="cost" aria-labelledby="cost-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cost-trace" title="讲义图 · step 20 · 左上角为什么涂绿？"><img src="assets/trace/cs336-12-s020.webp" width="1600" height="747" alt="讲义图 · what_is_good 第 49 行。左上角为什么涂绿？。纵轴还是刚才的指数，横轴改用对数刻度表示跑这套题要付的美元。往上分高，往左便宜。不是训练成本，也不是每位用户的月账单。" /></figure>
<span>左上角为什么涂绿？ · what_is_good</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=20" title="新标签查看官网第 20 号事件（从 0 起）">step 20 · L49</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=220" title="从 03:40 打开原片（新标签页，原站可能有声音）" aria-label="从 03:40 打开原片（新标签页，原站可能有声音）"><time>03:40</time></a> · 成本散点图</span></div></header>
<div>
<h4 id="cost-title">左上角为什么涂绿？</h4>
<p>纵轴还是刚才的指数，横轴改用对数刻度表示跑这套题要付的美元。往上分高，往左便宜。不是训练成本，也不是每位用户的月账单。</p>
</div>
</div>
</div>
</section>

或者，人们爱用它的回答，就算它好？Arena AI，以前叫 Chatbot Arena，拿人们更喜欢哪一个回答来排。这个办法一会儿细讲。

<section class="lecture-slide rag-ppt" id="arena-list" aria-labelledby="arena-list-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arena-list-trace" title="讲义图 · step 23 · 一行是模型，一列是偏好分"><img src="assets/trace/cs336-12-s023.webp" width="1600" height="1456" alt="讲义图 · what_is_good 第 53 行。一行是模型，一列是偏好分。这张表的分值既不是答对的题数，也不能与上一张指数相减。等看到匿名对战，再回来读名次。" /></figure>
<span>一行是模型，一列是偏好分 · what_is_good</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=23" title="新标签查看官网第 23 号事件（从 0 起）">step 23 · L53</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a> · 文本偏好排名</span></div></header>
<div>
<h4 id="arena-list-title">一行是模型，一列是偏好分</h4>
<p>这张表的分值既不是答对的题数，也不能与上一张指数相减。等看到匿名对战，再回来读名次。</p>
</div>
</div>
</div>
</section>

再换一种经济上的解释：我说不准好是什么，可要是有人选它而且肯付钱，总该有它的好处吧？OpenRouter 给了一个统一入口，可以从这里调许多不同的模型。所以它能收集到大量使用统计，也把榜单放出来，很值得看看。当然，只能看出用这个入口的人在做什么，代表不了所有模型的使用情况。

<section class="lecture-slide rag-ppt" id="use" aria-labelledby="use-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="use-trace" title="讲义图 · step 26 · 被调用得多，未必就是付费人数多"><img src="assets/trace/cs336-12-s026.webp" width="1600" height="1132" alt="讲义图 · what_is_good 第 57 行。被调用得多，未必就是付费人数多。榜上列的是经过这个平台的词元量，还能看到标着免费的选项。课堂把付费意愿当作一种思路；图本身量不到每一笔付费，更没有给出用户满意度。" /></figure>
<span>被调用得多，未必就是付费人数多 · what_is_good</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=26" title="新标签查看官网第 26 号事件（从 0 起）">step 26 · L57</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=270" title="从 04:30 打开原片（新标签页，原站可能有声音）" aria-label="从 04:30 打开原片（新标签页，原站可能有声音）"><time>04:30</time></a> · 两列使用量</span></div></header>
<div>
<h4 id="use-title">被调用得多，未必就是付费人数多</h4>
<p>榜上列的是经过这个平台的词元量，还能看到标着免费的选项。课堂把付费意愿当作一种思路；图本身量不到每一笔付费，更没有给出用户满意度。</p>
</div>
</div>
</div>
</section>

这四种说法里，我可没说哪一种就是正确答案。甚至未必有唯一的正确答案。只是想让大家体会，“好”可以有多少种问法。

> **字幕 · 04:39.330–04:43.210**　这里写成了 `top bottles`，按前后的模型调用统计理解；未据此改动原字幕。榜单与下文的“现在”均指讲课时，不是实时排名。

## 把模型当作概率分布，能测出多少？

### 05:16–07:52　以前很简单：用训练集训练，在测试集上报困惑度

从语言模型最初的定义讲起。模型给词元序列分配概率。手里有一份测试文本 D，模型到底给了这份文本多少概率？困惑度、似然、对数损失说的事相互关联。还要取倒数、按长度折算，让数字更容易解释，基本问题就是这个。

<section class="lecture-slide rag-ppt" id="ppl" aria-labelledby="ppl-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="ppl-trace" title="讲义选段 · step 31 · 给同一段文字的概率越高，困惑度越低"><img src="assets/trace/cs336-12-s031.webp" width="1600" height="513" alt="讲义选段 · perplexity 第 62 行。给同一段文字的概率越高，困惑度越低。讲义把数据集的概率先取倒数，再开与计分词元数相同次数的根。训练时常直接优化平均负对数似然；取指数并不改变最优点。" /></figure>
<span>给同一段文字的概率越高，困惑度越低 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=31" title="新标签查看官网第 31 号事件（从 0 起）">step 31 · L62</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=390" title="从 06:30 打开原片（新标签页，原站可能有声音）" aria-label="从 06:30 打开原片（新标签页，原站可能有声音）"><time>06:30</time></a> · 概率定义和训练、测试两行</span></div></header>
<div>
<h4 id="ppl-title">给同一段文字的概率越高，困惑度越低</h4>
<p>讲义把数据集的概率先取倒数，再开与计分词元数相同次数的根。训练时常直接优化平均负对数似然；取指数并不改变最优点。</p>
</div>
</div>
</div>
</section>

训练时想把训练集上的困惑度降下去，测的时候自然看测试集。2010 年代很长一段时期，随手拿起一篇语言模型论文，基本就这么做。那时有 Penn Treebank、WikiText-103，还有一个十亿词的基准，材料来自机器翻译相关的语料。用同一套材料划出的训练部分来学，用它的测试部分来评，这就是经典的同分布评测。

<section class="lecture-slide rag-ppt" id="splits" aria-labelledby="splits-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="splits-trace" title="讲义选段 · step 40 · 同一套语料里，训练和测试分开"><img src="assets/trace/cs336-12-s040.webp" width="1600" height="619" alt="讲义选段 · perplexity 第 73 行。同一套语料里，训练和测试分开。PTB 对应《华尔街日报》，WikiText 对应维基百科。讲义在十亿词基准旁列了一个进展：困惑度从 51.3 降到 30.0，越低越好。" /></figure>
<span>同一套语料里，训练和测试分开 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=40" title="新标签查看官网第 40 号事件（从 0 起）">step 40 · L73</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=450" title="从 07:30 打开原片（新标签页，原站可能有声音）" aria-label="从 07:30 打开原片（新标签页，原站可能有声音）"><time>07:30</time></a> · 数据集列表与神经网络例子</span></div></header>
<div>
<h4 id="splits-title">同一套语料里，训练和测试分开</h4>
<p>PTB 对应《华尔街日报》，WikiText 对应维基百科。讲义在十亿词基准旁列了一个进展：困惑度从 51.3 降到 30.0，越低越好。</p>
</div>
</div>
</div>
</section>

当时就是拿这个下降量衡量进步。2016 年有一篇很有名的工作，在十亿词上用卷积网络和 LSTM，把困惑度降了一大截。别忘了，那时候大家还在讨论 n 元语法，或者要不要把两路混起来。在我看来，这是纯神经网络路线占优的一次非常明确的展示。那时的日子很简单：一份训练，一份测困惑度。

### 07:52–09:46　GPT-2 没在同一套题上练，怎样读这张表？

到 2019 年，OpenAI 做 GPT-2，用的是 WebText，约 40 GB 文本，来自 Reddit 上有人链接过的网页。可它拿去评测的，仍然是别人一直在用的那几套标准数据。没先针对各套数据去训练，直接做零样本评测。这样就从同分布走到了分布外。

<section class="lecture-slide rag-ppt" id="transfer" aria-labelledby="transfer-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="transfer-trace" title="讲义图 · step 44 · 同一行，有些列越小越好，有些越大越好"><img src="assets/trace/cs336-12-s044.webp" width="1600" height="495" alt="讲义图 · perplexity 第 78 行。同一行，有些列越小越好，有些越大越好。看最下方 1542M 这一行。PTB 列的困惑度是 35.76，表中此前最好为 46.54；1BW 列是 42.16，对照是 21.8，方向正好反过来。ACC 列则要找较大的值。不要跨列直接比数。" /></figure>
<span>同一行，有些列越小越好，有些越大越好 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=44" title="新标签查看官网第 44 号事件（从 0 起）">step 44 · L78</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=520" title="从 08:40 打开原片（新标签页，原站可能有声音）" aria-label="从 08:40 打开原片（新标签页，原站可能有声音）"><time>08:40</time></a> · GPT-2 原论文表格</span></div></header>
<div>
<h4 id="transfer-title">同一行，有些列越小越好，有些越大越好</h4>
<p>看最下方 1542M 这一行。PTB 列的困惑度是 35.76，表中此前最好为 46.54；1BW 列是 42.16，对照是 21.8，方向正好反过来。ACC 列则要找较大的值。不要跨列直接比数。</p>
</div>
</div>
</div>
</section>

从小模型一直看到最大的、约十五亿参数的模型。在很小的语料上，进步尤其明显。比如 PTB，从先前最好的四十六左右降到了三十五左右。要是本来就有很多同分布数据，迁移过来的结果反倒赶不上原来的最好成绩。即便如此，考虑到这个模型并没专门拿十亿词基准来训，已经很可观了。

不过，真是一点没碰见过吗？我也不知道。可能有重合；我不清楚当时有没有仔细清掉训练和测试之间的重叠。总之，先在大语料上训练，再去一批标准基准上测，这在今天很常见，那时却是个新鲜的想法。

### 09:46–11:36　一路压低困惑度，就什么都会了吗？

我不妨替“只要困惑度就够了”这派讲一讲。别太当真，但这种想法确实推动过不少语言模型研究。假设世界上有个真实分布 t，我们训练的模型是 p。能做到的最好程度是什么？课上这里把最佳困惑度说成了真实分布的熵，并指出只有 p 跟 t 一致才达到最优。

<section class="lecture-slide rag-ppt" id="entropy" aria-labelledby="entropy-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="entropy-trace" title="讲义选段 · step 48 · 讲义在这里把两种量写到了一起"><img src="assets/trace/cs336-12-s048.webp" width="1600" height="407" alt="讲义选段 · perplexity 第 83 行。讲义在这里把两种量写到了一起。第 83 行的 H(t) 是最小平均对数损失，读成困惑度少了取指数这一步。下一行从拟合分布跨到解题，是研究直觉，不是这一等式的推论。" /></figure>
<span>讲义在这里把两种量写到了一起 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=48" title="新标签查看官网第 48 号事件（从 0 起）">step 48 · L83</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）" aria-label="从 10:30 打开原片（新标签页，原站可能有声音）"><time>10:30</time></a> · 表格下方的信念段落</span></div></header>
<div>
<h4 id="entropy-title">讲义在这里把两种量写到了一起</h4>
<p>第 83 行的 H(t) 是最小平均对数损失，读成困惑度少了取指数这一步。下一行从拟合分布跨到解题，是研究直觉，不是这一等式的推论。</p>
</div>
</div>
</div>
</section>

> **编者校正 · 10:14.210–10:26.130**　按相同事件与计分单位、自然对数计，最小交叉熵为 $H(t)$，最小困惑度为 $\exp H(t)$。用二进制单位就以 2 为底取幂。这里说的是总体期望并允许模型达到真实分布，不是说一份有限测试集恰好取到这个数。[看一枚硬币的反例](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=coin)。

接着论证就变成：只要一直往下压，唯一的最优解就是真实分布。要是真学到了，不就什么都建模了吗？把题目当条件，生成解；把问题当条件，生成答案。顺着这个想法，最后岂不就到了通用人工智能？

听着也许很玄。但在不断扩大规模、好处还没那么明显的日子里，的确有很多人靠这种信念往前走。GPT-3 以前，语言模型会有这么大的影响并不明显。人们相信的是：继续降困惑度，总会有好事发生。

### 11:36–13:08　只想知道建校年份，为什么还要为“创办”这个词扣分？

反过来说，困惑度没准还测得太多了。拿“斯坦福创办于 1885 年”来说，每一个词元猜得不好都要付代价。读到前面那些字，能不能预测出 1885？这很有用：看着像续写，实际上已经在问答，在测世界知识了。可是句子第一个词，甚至“创办”这个词，可能都没那么值得关心。困惑度可不管这个，在哪个位置偏离了真实分布，都得按比特付账。

<section class="lecture-slide rag-ppt" id="conditional" aria-labelledby="conditional-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="conditional-trace" title="讲义选段 · step 54 · 留下提示当条件，只给回答记账"><img src="assets/trace/cs336-12-s054.webp" width="1600" height="460" alt="讲义选段 · perplexity 第 90 行。留下提示当条件，只给回答记账。第 90 行写出的正指数给出的是参考回答的每词元几何平均概率。若仍叫条件困惑度，必须再取倒数；计数也只数回答里的位置。" /></figure>
<span>留下提示当条件，只给回答记账 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=54" title="新标签查看官网第 54 号事件（从 0 起）">step 54 · L90</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=770" title="从 12:50 打开原片（新标签页，原站可能有声音）" aria-label="从 12:50 打开原片（新标签页，原站可能有声音）"><time>12:50</time></a> · 建校年份与响应一行</span></div></header>
<div>
<h4 id="conditional-title">留下提示当条件，只给回答记账</h4>
<p>第 90 行写出的正指数给出的是参考回答的每词元几何平均概率。若仍叫条件困惑度，必须再取倒数；计数也只数回答里的位置。</p>
</div>
</div>
</div>
</section>

有个办法：把提示给定，只算后面回答的条件困惑度。这样就能把注意力集中到我们觉得真正有关的位置，而不是把顺便出现的词也一律算进去。

> **编者校正 · 12:41.490–13:06.590**　设回答 $y$ 有 $m$ 个计分词元，提示为 $u$，条件困惑度是 $p(y\mid u)^{-1/m}$，不是 $p(y\mid u)^{1/m}$。口头讲的是选哪些位置；这里纠正固定讲义的式子，不靠小预览辨认指数。[按两个词元复算](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=answer)。

### 13:08–15:18　换成填空或多选，预测的究竟还是不是下一个词？

有些任务，名字里没有困惑度，骨子里却很像。比如 2016 年的 LAMBADA。给一段上下文，最后一句大意是“你真以为我会希望你有一次____？”让你把末尾那个词补出来。

<section class="lecture-slide rag-ppt" id="cloze" aria-labelledby="cloze-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cloze-trace" title="讲义图 · step 57 · 为什么只读最后一句不够？"><img src="assets/trace/cs336-12-s057.webp" width="1600" height="790" alt="讲义图 · perplexity 第 94 行。为什么只读最后一句不够？。第一例前面讲担心失去孩子，目标词指流产；第二例要沿对话追踪说话人，第三例要找回前面出现的锁链。评分落在末词，线索却在远处。" /></figure>
<span>为什么只读最后一句不够？ · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=57" title="新标签查看官网第 57 号事件（从 0 起）">step 57 · L94</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=810" title="从 13:30 打开原片（新标签页，原站可能有声音）" aria-label="从 13:30 打开原片（新标签页，原站可能有声音）"><time>13:30</time></a> · 三段带下划线的上下文</span></div></header>
<div>
<h4 id="cloze-title">为什么只读最后一句不够？</h4>
<p>第一例前面讲担心失去孩子，目标词指流产；第二例要沿对话追踪说话人，第三例要找回前面出现的锁链。评分落在末词，线索却在远处。</p>
</div>
</div>
</div>
</section>

报的是准确率，做的还是接着往下猜。区别在于，不是每个词都考。读原论文会发现，那些词是很仔细挑过的，得用上前面一大段内容才能确定。早期 GPT 的论文很看重这一点：当时人们对长上下文很有兴趣，觉得它可能是打开推理能力的钥匙。专挑有长距离依赖的位置，就把宽泛的语言建模问题磨得更尖了。

<section class="lecture-slide rag-ppt" id="continuation" aria-labelledby="continuation-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="continuation-trace" title="讲义图 · step 59 · 看似四选一，四项其实都在接着写"><img src="assets/trace/cs336-12-s059.webp" width="1600" height="1339" alt="讲义图 · perplexity 第 96 行。看似四选一，四项其实都在接着写。上例里女人、水桶和躲着洗澡的狗已经出现，蓝框 C 接的是狗弄湿了又跑掉。下例是路口通行说明，框出 D。不是在四个孤立词里找同义词。" /></figure>
<span>看似四选一，四项其实都在接着写 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=59" title="新标签查看官网第 59 号事件（从 0 起）">step 59 · L96</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）" aria-label="从 15:00 打开原片（新标签页，原站可能有声音）"><time>15:00</time></a> · 遛狗和路口两组候选</span></div></header>
<div>
<h4 id="continuation-title">看似四选一，四项其实都在接着写</h4>
<p>上例里女人、水桶和躲着洗澡的狗已经出现，蓝框 C 接的是狗弄湿了又跑掉。下例是路口通行说明，框出 D。不是在四个孤立词里找同义词。</p>
</div>
</div>
</div>
</section>

还有经常在语言模型评测里出现的 HellaSwag。材料取自不同来源，做成选择题，实质却是句子补全。女人在户外，有只桶，还有条狗。狗跑来跑去。她接下来怎样？从几句候选里找接得最好的一句。严格说是选择题，不是直接报困惑度；但你能看出两者的亲缘关系。

> **字幕辨析**　13:18.930–13:22.110 的 `closed tasks` 对照讲义是 cloze，即完形填空。14:44.270–14:46.890 的 `vowels` 不作技术术语。预测一个词也不保证只需一个分词单元。准确率看谁排第一，困惑度还看具体给了多少概率。

### 15:18–18:10　要办一场困惑度比赛，先得相信参赛人什么？

假设你真的觉得困惑度最要紧，要办个排行榜。别人把语言模型交给你，你送过去测试文本，接口吐回一个对数概率。等一等，这有点可疑。你怎么知道这些概率是合法的，加起来确实等于一？

<section class="lecture-slide rag-ppt" id="honesty" aria-labelledby="honesty-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="honesty-trace" title="讲义选段 · step 62 · 交一个数字和交一份回答，主办方能查的东西不同"><img src="assets/trace/cs336-12-s062.webp" width="1600" height="407" alt="讲义选段 · perplexity 第 100 行。交一个数字和交一份回答，主办方能查的东西不同。上面是参赛者自己算出的对数概率，下面是主办方拿回答去打分。只报被问到那一项的数，看不见同一上下文里的其他备选项分走了多少。" /></figure>
<span>交一个数字和交一份回答，主办方能查的东西不同 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=62" title="新标签查看官网第 62 号事件（从 0 起）">step 62 · L100</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=980" title="从 16:20 打开原片（新标签页，原站可能有声音）" aria-label="从 16:20 打开原片（新标签页，原站可能有声音）"><time>16:20</time></a> · 警示段和概率接口</span></div></header>
<div>
<h4 id="honesty-title">交一个数字和交一份回答，主办方能查的东西不同</h4>
<p>上面是参赛者自己算出的对数概率，下面是主办方拿回答去打分。只报被问到那一项的数，看不见同一上下文里的其他备选项分走了多少。</p>
</div>
</div>
</div>
</section>

我完全可以写一个函数，不管传来什么都回 1——说对数概率的话，应该是回 0。困惑度好得不得了，可这显然算不上一个概率分布。靠这个接口很难查，可能得看代码，总得有点信任。下游任务就直截了当得多。哪怕是个黑箱，我给你提示，你给我回答，我可以自己拿回答算准确率。

困惑度牵涉分布，所以本质上不一样。自回归模型都已经有这类麻烦了。再考虑变分自编码器之类，连那个概率都未必能精确算，只能求一个界。那你还得相信背后的数学，确认它确实是一个成立的界。

<section class="lecture-slide rag-ppt" id="scale" aria-labelledby="scale-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scale-trace" title="讲义选段 · step 65 · 开发时好用，还得另问能不能说服用户"><img src="assets/trace/cs336-12-s065.webp" width="1600" height="407" alt="讲义选段 · perplexity 第 104 行。开发时好用，还得另问能不能说服用户。规模变化时，损失往往比较平滑，便于拟合趋势。现实情境中的表现却不是这条曲线上的另一个刻度。" /></figure>
<span>开发时好用，还得另问能不能说服用户 · perplexity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=65" title="新标签查看官网第 65 号事件（从 0 起）">step 65 · L104</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1040" title="从 17:20 打开原片（新标签页，原站可能有声音）" aria-label="从 17:20 打开原片（新标签页，原站可能有声音）"><time>17:20</time></a> · 困惑度小结</span></div></header>
<div>
<h4 id="scale-title">开发时好用，还得另问能不能说服用户</h4>
<p>规模变化时，损失往往比较平滑，便于拟合趋势。现实情境中的表现却不是这条曲线上的另一个刻度。</p>
</div>
</div>
</div>
</section>

开发语言模型时，困惑度至今用得很多。讲规模规律时已经看到它的一个好处：随规模变得很平滑，做规律拟合很看重这一点。不过，尤其对没那么相信这套想法的人，你还得找一些抓得住现实情况的基准，才能说服人家模型好。信这一套的人，给他看个低得惊人的困惑度，也许已经够了。关于困惑度，有问题吗？

> **字幕 · 17:48.990–18:10.370**　`slow perplexity` 按前后文理解为数值低，不是说速度慢。17:56.270 开始邀请提问，17:58.530–18:10.370 没有字幕，不能据此补学生问题或断言无人作声。

## 考题越来越难，测到的就越来越有用吗？

### 18:10–19:07　从考学生到考语言模型

好，希望现在大家都信了。换一条路吧。身为学生，你们都知道我们拿考试来测人。拿同样的主意测语言模型，有几个便利：哪个学科、多难，能控制得很细；还可以把题出到答案很明确，改卷也容易。很多语言模型基准就是从这种考试文化里长出来的。考试多得很，只挑几个我觉得影响很大的讲。

<section class="lecture-slide rag-ppt" id="exam" aria-labelledby="exam-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="exam-trace" title="讲义选段 · step 72 · 出题和判卷要分开设计"><img src="assets/trace/cs336-12-s072.webp" width="1600" height="301" alt="讲义选段 · exam_benchmarks 第 111 行。出题和判卷要分开设计。你能限定“高中数学”，不代表每一道题都写得清楚。把题目写到只有一个无歧义的正确选项，是额外的工作。" /></figure>
<span>出题和判卷要分开设计 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=72" title="新标签查看官网第 72 号事件（从 0 起）">step 72 · L111</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1110" title="从 18:30 打开原片（新标签页，原站可能有声音）" aria-label="从 18:30 打开原片（新标签页，原站可能有声音）"><time>18:30</time></a> · 考试的两项好处</span></div></header>
<div>
<h4 id="exam-title">出题和判卷要分开设计</h4>
<p>你能限定“高中数学”，不代表每一道题都写得清楚。把题目写到只有一个无歧义的正确选项，是额外的工作。</p>
</div>
</div>
</div>
</section>

### 19:07–22:06　MMLU：拿能写英文的模型去做五十七科试卷

先看 Hendrycks 等人的 MMLU，展开是“大规模多任务语言理解”。回到 2020 年、GPT-3 刚出来前后，那时并不清楚语言模型会变成通用解题器。很多人想的是，它不就是个语言模型，能写一段流利的英文吗？作者索性往前多走一步，发动学生到网上各种地方找题，一口气覆盖 57 门学科。名字里有“语言理解”，真正在考的更像知识和推理，不只是你能不能读懂一句话。

<section class="lecture-slide rag-ppt" id="mmlu" aria-labelledby="mmlu-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mmlu-trace" title="讲义图 · step 78 · 先把两道带答案的题放进上下文"><img src="assets/trace/cs336-12-s078.webp" width="1600" height="794" alt="讲义图 · exam_benchmarks 第 118 行。先把两道带答案的题放进上下文。左边先点明高中数学，再给问答示范，末题留给 GPT-3 补。右边蓝柱是这套知识题；从较小规模读到最大一组，别把旁边常识、语言学的柱子也算进来。" /></figure>
<span>先把两道带答案的题放进上下文 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=78" title="新标签查看官网第 78 号事件（从 0 起）">step 78 · L118</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1230" title="从 20:30 打开原片（新标签页，原站可能有声音）" aria-label="从 20:30 打开原片（新标签页，原站可能有声音）"><time>20:30</time></a> · 左侧数学题和右侧柱图</span></div></header>
<div>
<h4 id="mmlu-title">先把两道带答案的题放进上下文</h4>
<p>左边先点明高中数学，再给问答示范，末题留给 GPT-3 补。右边蓝柱是这套知识题；从较小规模读到最大一组，别把旁边常识、语言学的柱子也算进来。</p>
</div>
</div>
</div>
</section>

当时怎么测 GPT-3？在提示里说，下面是一些高中数学选择题，然后一问一答、一问一答，最后再出一道，让它往下预测答案。今天听来再平常不过，当时却很大胆：拼出这么复杂的一大串，还有上下文里的例子，竟期待语言模型能做出点像样的事。早期结果说不上好，小模型差不多在猜。倒是最大的 GPT-3 明显超过了碰运气的水平，给了人一点信心。

**现场看曲线。** 后来这个基准差不多饱和了。切到这个网站看看，数据也不一定全。从 3.5 Turbo，大概是 2024 年初——哦，其实是 2023 年——到 GPT-4，再到讲课这会儿，已经到九十几了。这里还留了另一个入口，课后可以逐条翻预测。看看哪些地方居然弄错了，哪些又做对了，很有意思。

<section class="lecture-slide rag-ppt" id="exam-browser" aria-labelledby="exam-browser-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="exam-browser-trace" title="讲义选段 · step 80 · 一个入口看分数，一个入口看模型究竟写了什么"><img src="assets/trace/cs336-12-s080.webp" width="1600" height="248" alt="讲义选段 · exam_benchmarks 第 120 行。一个入口看分数，一个入口看模型究竟写了什么。两个链接先后指向 LLM Stats 和 HELM。约 21:20 预览里出现窗口切换，21:30 是趋势图，21:50 又见讲义。这张讲义图只列两个入口；下面的截图展示课上实际查看的趋势图。" /></figure>
<span>一个入口看分数，一个入口看模型究竟写了什么 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=80" title="新标签查看官网第 80 号事件（从 0 起）">step 80 · L120</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1290" title="从 21:30 打开原片（新标签页，原站可能有声音）" aria-label="从 21:30 打开原片（新标签页，原站可能有声音）"><time>21:30</time></a> · 切到深色趋势网页</span></div></header>
<div>
<h4 id="exam-browser-title">一个入口看分数，一个入口看模型究竟写了什么</h4>
<p>两个链接先后指向 LLM Stats 和 HELM。约 21:20 预览里出现窗口切换，21:30 是趋势图，21:50 又见讲义。这张讲义图只列两个入口；下面的截图展示课上实际查看的趋势图。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="mmlu-start" aria-labelledby="mmlu-start-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mmlu-start-original" title="课堂截图 · 21:35 · 先读横轴：这个点在 2023 年"><img src="assets/screen/cs336-12-t1295.webp" width="1920" height="1080" alt="21:35 课堂截图：先读横轴：这个点在 2023 年。鼠标指向 GPT-3.5 Turbo，弹窗写着 2023 年 3 月 20 日，分数 0.698。讲者刚才把记忆中的年份改了一次。图上这个点也能帮助定位他在说哪一段。" /></figure>
<span>先读横轴：这个点在 2023 年</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1295" title="从 21:35 打开原片（新标签页，原站可能有声音）" aria-label="从 21:35 打开原片（新标签页，原站可能有声音）"><time>21:35</time></a></div></header>
<div>
<h4 id="mmlu-start-title">先读横轴：这个点在 2023 年</h4>
<p>鼠标指向 GPT-3.5 Turbo，弹窗写着 2023 年 3 月 20 日，分数 0.698。讲者刚才把记忆中的年份改了一次。图上这个点也能帮助定位他在说哪一段。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="mmlu-step" aria-labelledby="mmlu-step-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mmlu-step-original" title="课堂截图 · 21:40 · 顺着台阶往上看，再读一个点"><img src="assets/screen/cs336-12-t1300.webp" width="1920" height="1080" alt="21:40 课堂截图：顺着台阶往上看，再读一个点。这里悬停的是 GPT-4，屏幕给出 0.864。低处仍有许多散点：折线画的是截至当时达到的高分，不是后来发布的每个模型都能达到的分数。" /></figure>
<span>顺着台阶往上看，再读一个点</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1300" title="从 21:40 打开原片（新标签页，原站可能有声音）" aria-label="从 21:40 打开原片（新标签页，原站可能有声音）"><time>21:40</time></a></div></header>
<div>
<h4 id="mmlu-step-title">顺着台阶往上看，再读一个点</h4>
<p>这里悬停的是 GPT-4，屏幕给出 0.864。低处仍有许多散点：折线画的是截至当时达到的高分，不是后来发布的每个模型都能达到的分数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="mmlu-plateau" aria-labelledby="mmlu-plateau-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mmlu-plateau-original" title="课堂截图 · 21:44 · 右上角的点离满分还有多远？"><img src="assets/screen/cs336-12-t1304.webp" width="1920" height="1080" alt="21:44 课堂截图：右上角的点离满分还有多远？。GPT-5 的浮窗显示 0.925。和刚才的 0.864 相比，这两个点相差 6.1 个百分点。图里汇集的是不同模型的榜单记录，不能从这条线读出同一个模型训练了多少步。" /></figure>
<span>右上角的点离满分还有多远？</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1304" title="从 21:44 打开原片（新标签页，原站可能有声音）" aria-label="从 21:44 打开原片（新标签页，原站可能有声音）"><time>21:44</time></a></div></header>
<div>
<h4 id="mmlu-plateau-title">右上角的点离满分还有多远？</h4>
<p>GPT-5 的浮窗显示 0.925。和刚才的 0.864 相比，这两个点相差 6.1 个百分点。图里汇集的是不同模型的榜单记录，不能从这条线读出同一个模型训练了多少步。</p>
</div>
</div>
</div>
</section>

### 22:06–23:18　MMLU-Pro：题换了，作答办法也换了

到 2024 年前后，原来这套进步这么大，大家就说太容易了，出难一点吧。这个节奏后面还会一再出现。先发现有些题有噪声或者实在太简单，把它们清掉。四个选项容易了点，扩到十个。还有个时代差异：到这时大家更流行让模型展开思维链，GPT-3 刚出来那会儿还不是这么做的。有些题让它多想几步，确实会有帮助。

<section class="lecture-slide rag-ppt" id="pro" aria-labelledby="pro-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pro-trace" title="讲义图 · step 86 · 左边换题，中间换提示，右边换答法"><img src="assets/trace/cs336-12-s086.webp" width="1600" height="624" alt="讲义图 · exam_benchmarks 第 127 行。左边换题，中间换提示，右边换答法。左边是各模型在两套题上的分数，中间是改变提示后的分布，右边把先推理再答与直接作答并排。三处动的不是同一个条件。" /></figure>
<span>左边换题，中间换提示，右边换答法 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=86" title="新标签查看官网第 86 号事件（从 0 起）">step 86 · L127</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）" aria-label="从 23:00 打开原片（新标签页，原站可能有声音）"><time>23:00</time></a> · 三组对照图</span></div></header>
<div>
<h4 id="pro-title">左边换题，中间换提示，右边换答法</h4>
<p>左边是各模型在两套题上的分数，中间是改变提示后的分布，右边把先推理再答与直接作答并排。三处动的不是同一个条件。</p>
</div>
</div>
</div>
</section>

这套的确更难。讲者这里先说准确率又回到三十三，接着点开趋势，感叹起点低，可现在看起来又到了八十八，快九十了。看来这一套也可能又太容易了。

> **校读 · 22:55.740–23:13.200**　约 23:10 预览出现深色折线与散点。口头的“三十三”没交代具体行；讲义 step 85 和 MMLU-Pro 论文摘要写的却是相对旧题的准确率**下降幅度**（原文写 16%–33%），不是所有模型在新题上只答对 33%。这两种说法不能互相代换。

<section class="lecture-slide rag-ppt" id="mmlu-pro-live" aria-labelledby="mmlu-pro-live-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mmlu-pro-live-original" title="课堂截图 · 23:13 · 换成 MMLU-Pro 后，再读右边的浮窗"><img src="assets/screen/cs336-12-t1393.webp" width="1920" height="1080" alt="23:13 课堂截图：换成 MMLU-Pro 后，再读右边的浮窗。这一点标着 Qwen3.6 Plus，分数 0.885，对应讲者说的“八十八，快九十”。它是新榜单上的一个读数，不是同一模型从 MMLU 换到 MMLU-Pro 后的降幅。" /></figure>
<span>换成 MMLU-Pro 后，再读右边的浮窗</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1393" title="从 23:13 打开原片（新标签页，原站可能有声音）" aria-label="从 23:13 打开原片（新标签页，原站可能有声音）"><time>23:13</time></a></div></header>
<div>
<h4 id="mmlu-pro-live-title">换成 MMLU-Pro 后，再读右边的浮窗</h4>
<p>这一点标着 Qwen3.6 Plus，分数 0.885，对应讲者说的“八十八，快九十”。它是新榜单上的一个读数，不是同一模型从 MMLU 换到 MMLU-Pro 后的降幅。</p>
</div>
</div>
</div>
</section>

### 23:18–26:14　GPQA：给人半小时上网搜，题还难不难？

另一套叫 GPQA，想做的是连 Google 也不容易帮上忙的研究生层次问答。道理是，Google 能搜互联网，语言模型也从互联网学。如果搜一搜就能答出来，恐怕不够难。MMLU 里可能有本科、研究生水平的题，这次要更明确地往难处走。真想把题出难，得投很多人力。

<section class="lecture-slide rag-ppt" id="gpqa" aria-labelledby="gpqa-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpqa-trace" title="讲义图 · step 91 · 箭头绕回出题人，不是把同一道原题发给所有人"><img src="assets/trace/cs336-12-s091.webp" width="1600" height="1349" alt="讲义图 · exam_benchmarks 第 133 行。箭头绕回出题人，不是把同一道原题发给所有人。先有一道化学题，第一位同行先独立作答，再看解释、提意见。作者改过，才轮到下一位同行和其他领域的验证者。图中非本领域的三人只有一人答对，右下角给出 Diamond 条件。" /></figure>
<span>箭头绕回出题人，不是把同一道原题发给所有人 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=91" title="新标签查看官网第 91 号事件（从 0 起）">step 91 · L133</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1470" title="从 24:30 打开原片（新标签页，原站可能有声音）" aria-label="从 24:30 打开原片（新标签页，原站可能有声音）"><time>24:30</time></a> · 出题、返修、验证流程</span></div></header>
<div>
<h4 id="gpqa-title">箭头绕回出题人，不是把同一道原题发给所有人</h4>
<p>先有一道化学题，第一位同行先独立作答，再看解释、提意见。作者改过，才轮到下一位同行和其他领域的验证者。图中非本领域的三人只有一人答对，右下角给出 Diamond 条件。</p>
</div>
</div>
</div>
</section>

他们从 Upwork 请了 61 名博士层次的合同人员。一个人写题，一位专家核验，给反馈，出题人再修，另一位专家再看。还要拿给不是这个领域的专家，允许用 Google，看看能不能解。排行榜上常会看到其中一个子集叫 Diamond，既看两位专家是否认同，也看非专家做得怎样。整个审题过程相当严格。

> **字幕疑词 · 24:44.120–25:01.240**　`at one` 附近不完整，不能据此认定“至少一名非专家要答对”。原图右下角与 Rein 等的表 2 都是**三名非专家至多一人答对**，两位专家按复核口径同意。表注允许事后解释失误；§2.3 对 Diamond 特例写得更严，列的是第一人答对、第二人答错但能清楚说明失误或理解。图 1 的示意例反而是第一人先答错。不要把示意图当成逐题筛选代码，也不要把“认同”一概读成“两人首答都对”。

博士专家也才做对约 65%。主要是四选一，我想，当然比乱猜高，可考试拿六十五分不是什么好成绩。不是本领域的人，就算给半小时、能上网搜，也只高过乱猜一点。当时 GPT-4 大约 39%。那现在呢？打开看看，GPQA 居然又到九十四了。看来这些基准的保鲜期不长。不过，对大模型饱和了，仍然可以拿来开发小模型，或者拟合规模规律。

<section class="lecture-slide rag-ppt" id="gpqa-score" aria-labelledby="gpqa-score-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpqa-score-trace" title="讲义选段 · step 94 · 把初始对照与后来的网页读数分开"><img src="assets/trace/cs336-12-s094.webp" width="1600" height="407" alt="讲义选段 · exam_benchmarks 第 136 行。把初始对照与后来的网页读数分开。固定讲义列 65%、34%、39%。前两项与论文扩展集的 64.8%、34.1% 相符，不是 Diamond 的无偏人类基线。约 25:50 是另一张动态网页，不能假定题目子集和作答办法完全相同。" /></figure>
<span>把初始对照与后来的网页读数分开 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=94" title="新标签查看官网第 94 号事件（从 0 起）">step 94 · L136</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a> · GPQA 趋势网页与悬浮分值</span></div></header>
<div>
<h4 id="gpqa-score-title">把初始对照与后来的网页读数分开</h4>
<p>固定讲义列 65%、34%、39%。前两项与论文扩展集的 64.8%、34.1% 相符，不是 Diamond 的无偏人类基线。约 25:50 是另一张动态网页，不能假定题目子集和作答办法完全相同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gpqa-summary" aria-labelledby="gpqa-summary-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpqa-summary-original" title="课堂截图 · 25:46 · 网页上有两种数量，分别数什么？"><img src="assets/screen/cs336-12-t1546.webp" width="1920" height="1080" alt="25:46 课堂截图：网页上有两种数量，分别数什么？。介绍文字写着 448 道多选题，下方则写了 214 个已评模型。当时页面列出的领先者是 Claude Mythos Preview，分数 0.946。这个摘要没有给出每条记录实际使用的题号。" /></figure>
<span>网页上有两种数量，分别数什么？</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1546" title="从 25:46 打开原片（新标签页，原站可能有声音）" aria-label="从 25:46 打开原片（新标签页，原站可能有声音）"><time>25:46</time></a></div></header>
<div>
<h4 id="gpqa-summary-title">网页上有两种数量，分别数什么？</h4>
<p>介绍文字写着 448 道多选题，下方则写了 214 个已评模型。当时页面列出的领先者是 Claude Mythos Preview，分数 0.946。这个摘要没有给出每条记录实际使用的题号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gpqa-hover" aria-labelledby="gpqa-hover-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gpqa-hover-original" title="课堂截图 · 25:50 · 趋势图悬停的是另一个模型"><img src="assets/screen/cs336-12-t1550.webp" width="1920" height="1080" alt="25:50 课堂截图：趋势图悬停的是另一个模型。屏幕右边的浮窗属于 Claude Opus 4.7，读数为 0.942，不是上一帧榜首的 0.946。说“九十四”可以概括数量级，引用精确结果却要把模型和测法一起写清。" /></figure>
<span>趋势图悬停的是另一个模型</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1550" title="从 25:50 打开原片（新标签页，原站可能有声音）" aria-label="从 25:50 打开原片（新标签页，原站可能有声音）"><time>25:50</time></a></div></header>
<div>
<h4 id="gpqa-hover-title">趋势图悬停的是另一个模型</h4>
<p>屏幕右边的浮窗属于 Claude Opus 4.7，读数为 0.942，不是上一帧榜首的 0.946。说“九十四”可以概括数量级，引用精确结果却要把模型和测法一起写清。</p>
</div>
</div>
</div>
</section>

<section id="ask-data" aria-label="现场问答：这么高的分，怎么知道不是练过原题？" tabindex="-1">

### 26:14–27:25　现场问答：这么高的分，怎么知道不是练过原题？

**问：** 这些测试在训练里会不会也用到？怎么知道模型有没有接触过？

**答：** 很重要。换个说法，怎么知道这些题不就在训练集里？简短的答案是，不知道。我不知道训练集里装了什么。等一会儿我会回过头来说污染和应对办法。很高兴有人问到这点，因为你看到这些数字总该留一点怀疑，有些地方全靠信任。

再加一句。训练污染没那么简单。很可能人家没把整套题原样拿去训，可题是从别处来的，那个更早的出处倒有可能已经拿去训过。往往比“不小心把测试集也喂了进去”隐蔽得多。

**讲者：** 还有一位想问？　**现场：** 同一个问题。　**讲者：** 好，保持怀疑总是好事。

> **定位**　26:14.950–26:24 左右的提问末句转写不顺，上面按紧随其后的复述整理。26:51.170–26:54.590 无字幕。约 26:40 屏幕已出现下一套考试的标题，话题仍是污染；[后面还会再答](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=overlap)。

</section>

### 27:25–29:20　HLE：出难题有奖，留一部分不公开就够吗？

最后这个考试名字有点吓人，叫“人类最后的考试”，Humanity’s Last Exam，是去年那一批。模型这么厉害，那就把能用的招都用上，认真做一套极难的题。跨很多学科，还带图。仍然有选择题，我想也有些简答题。

<section class="lecture-slide rag-ppt" id="hle" aria-labelledby="hle-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hle-trace" title="讲义图 · step 99 · 答题不一定只靠读字"><img src="assets/trace/cs336-12-s099.webp" width="1600" height="1588" alt="讲义图 · exam_benchmarks 第 142 行。答题不一定只靠读字。左上是古典学里的铭文，右上是生态学，下方还有数学和计算机科学。输入能有图、输出能有短答，不等于每题都用同一种判法。" /></figure>
<span>答题不一定只靠读字 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=99" title="新标签查看官网第 99 号事件（从 0 起）">step 99 · L142</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1660" title="从 27:40 打开原片（新标签页，原站可能有声音）" aria-label="从 27:40 打开原片（新标签页，原站可能有声音）"><time>27:40</time></a> · 四格跨学科例题</span></div></header>
<div>
<h4 id="hle-title">答题不一定只靠读字</h4>
<p>左上是古典学里的铭文，右上是生态学，下方还有数学和计算机科学。输入能有图、输出能有短答，不等于每题都用同一种判法。</p>
</div>
</div>
</div>
</section>

他们向大家征题。喜欢钱的，有奖金；看重署名的，也提供署名激励。让前沿模型先筛，再过好几层审查，整套流程相当长。

<section class="lecture-slide rag-ppt" id="hle-private" aria-labelledby="hle-private-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hle-private-trace" title="讲义图 · step 102 · 最后有一支没有放出去"><img src="assets/trace/cs336-12-s102.webp" width="1600" height="581" alt="讲义图 · exam_benchmarks 第 145 行。最后有一支没有放出去。讲义列出总奖金池 50 万美元。图从约七万次尝试画到一万三千份提交、六千个候选，最后分成 2,500 道公开题和另留的私有题。左边的尝试数不是最终题数。" /></figure>
<span>最后有一支没有放出去 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=102" title="新标签查看官网第 102 号事件（从 0 起）">step 102 · L145</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1700" title="从 28:20 打开原片（新标签页，原站可能有声音）" aria-label="从 28:20 打开原片（新标签页，原站可能有声音）"><time>28:20</time></a> · 漏斗与公私两支</span></div></header>
<div>
<h4 id="hle-private-title">最后有一支没有放出去</h4>
<p>讲义列出总奖金池 50 万美元。图从约七万次尝试画到一万三千份提交、六千个候选，最后分成 2,500 道公开题和另留的私有题。左边的尝试数不是最终题数。</p>
</div>
</div>
</div>
</section>

这也算是再回答一下刚才那位同学。人家另外留了一套题，没有公开发布，希望别进训练。可你总得把题送给模型才测得了吧？还得指望所用的 API 不会又把这些提示拿去训练。希望如此。

<section class="lecture-slide rag-ppt" id="hle-results" aria-labelledby="hle-results-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="hle-results-trace" title="讲义图 · step 103 · 每组先找那根很矮的斜纹柱"><img src="assets/trace/cs336-12-s103.webp" width="1600" height="980" alt="讲义图 · exam_benchmarks 第 146 行。每组先找那根很矮的斜纹柱。这张原始比较中，斜纹是 HLE，旁边几根是 GPQA、MATH、MMLU。柱子按模型分组；后面打开的网页已经不是这一批比较对象。" /></figure>
<span>每组先找那根很矮的斜纹柱 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=103" title="新标签查看官网第 103 号事件（从 0 起）">step 103 · L146</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1730" title="从 28:50 打开原片（新标签页，原站可能有声音）" aria-label="从 28:50 打开原片（新标签页，原站可能有声音）"><time>28:50</time></a> · 新旧考试准确率柱图</span></div></header>
<div>
<h4 id="hle-results-title">每组先找那根很矮的斜纹柱</h4>
<p>这张原始比较中，斜纹是 HLE，旁边几根是 GPQA、MATH、MMLU。柱子按模型分组；后面打开的网页已经不是这一批比较对象。</p>
</div>
</div>
</div>
</section>

你看，数据集论文都长这样：旧题，模型多厉害；我的题，模型多么不行。这回甚至低到个位数，实在惨。好，看看 2026 年怎样了。这套还有余地，连 Mythos 也才 64.7。看起来还真挺难。约 29:10 的预览里能看到外部曲线上的 0.647；这是课上当时指到的一个点。

### 29:20–30:33　选择题的毛病真是太简单吗？

模型往前走，一套考满了，就再出一套更难的。有意思的是，选择题始终没消失。有人说选择题太简单，我完全可以给你出一道非常难的选择题。它限制的是**能问哪些问题**，不是能有多难。

<section class="lecture-slide rag-ppt" id="exam-limit" aria-labelledby="exam-limit-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="exam-limit-trace" title="讲义选段 · step 108 · 把“难”跟“像不像真的会用”分开"><img src="assets/trace/cs336-12-s108.webp" width="1600" height="460" alt="讲义选段 · exam_benchmarks 第 152 行。把“难”跟“像不像真的会用”分开。最后三行先说基准会饱和，再说多选能继续加难度，最后另提一个问题：真实请求常常连唯一正确答案都没有。" /></figure>
<span>把“难”跟“像不像真的会用”分开 · exam_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=108" title="新标签查看官网第 108 号事件（从 0 起）">step 108 · L152</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1810" title="从 30:10 打开原片（新标签页，原站可能有声音）" aria-label="从 30:10 打开原片（新标签页，原站可能有声音）"><time>30:10</time></a> · 几行考试小结</span></div></header>
<div>
<h4 id="exam-limit-title">把“难”跟“像不像真的会用”分开</h4>
<p>最后三行先说基准会饱和，再说多选能继续加难度，最后另提一个问题：真实请求常常连唯一正确答案都没有。</p>
</div>
</div>
</div>
</section>

除了做 HLE 评测，平时谁会拿 HLE 那样的题去问语言模型呢？大家问的大多是开放问题，未必有标准答案，甚至话都未必说得周全。考试测不到这一面。

<section id="ask-grade" aria-label="现场连问：比标签、比概率，还是只生成一个词元？" tabindex="-1">

### 30:33–31:52　现场连问：比标签、比概率，还是只生成一个词元？

**问：** 模型的输出怎样跟标准答案比较？　**讲者：** 你指 HLE 吗？

**追问：** 我想问的是算准确率时，怎样把输出跟标准答案对起来？

**答：** 算准确率怎么对？选择题就是看答对没有。

**追问：** 那会去检查各个选项的概率分布，还是怎样？

**答：** 比如模型生成了 C，我这里有标准答案，可能是 B、C、A、D 中的一个。我只检查两边相不相同。

**追问：** 所以我们只生成一个词元？

**答：** 对——嗯，等一下。这样问的其实更像是模型怎么生成答案，不只是怎么评。可以就采样出一个字母。现在更常见的是先生成一段推理，给出答案，也许再解释一下。总得有个办法把答案抽出来。怎么抽确实有影响，语言模型的评测有时对它非常敏感，不过今天不细讲了。

> **编者注 · 30:33.080–31:49.230**　约 30:40 起的预览为讲台。回答先举生成字母的例子，随即补了另一种生成途径；没有规定所有考试都只生成一项，也没有交代 HLE 的完整评分器。[拿四份输出试一次抽取](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=extract)。

</section>

## 两份回答都说得通，该让谁选？

### 31:52–32:58　做一盘甜菜沙拉

现在换一类很不一样的基准，测聊天。前面那些选择题确实能体现某种智力，难度也够。可是平常谁把考试选择题拿去问助手呢？除非想让它替你考试。你们当然不会这么干。

举个多少有点生活原型的例子。我想用甜菜和奶酪做沙拉，配什么香草好，哪些不合适？问题是开放的，拿回来的也是一段开放的回答。怎么打分？不可能拿两个字符串验相等，连一份唯一的标准答案都没有。可以试几种办法。

<section class="lecture-slide rag-ppt" id="salad" aria-labelledby="salad-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="salad-trace" title="讲义选段 · step 117 · 光列合适的香草，算答全了吗？"><img src="assets/trace/cs336-12-s117.webp" width="1600" height="566" alt="讲义选段 · chat_benchmarks 第 163 行。光列合适的香草，算答全了吗？。讲义明确写的是山羊奶酪，答复开头提到甜菜的甜味、泥土气息和奶酪的酸香。问题还问了哪些不合适；这个条件可以查，却定不出唯一正确的一段话。" /></figure>
<span>光列合适的香草，算答全了吗？ · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=117" title="新标签查看官网第 117 号事件（从 0 起）">step 117 · L163</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=1960" title="从 32:40 打开原片（新标签页，原站可能有声音）" aria-label="从 32:40 打开原片（新标签页，原站可能有声音）"><time>32:40</time></a> · 沙拉问题和回答开头</span></div></header>
<div>
<h4 id="salad-title">光列合适的香草，算答全了吗？</h4>
<p>讲义明确写的是山羊奶酪，答复开头提到甜菜的甜味、泥土气息和奶酪的酸香。问题还问了哪些不合适；这个条件可以查，却定不出唯一正确的一段话。</p>
</div>
</div>
</div>
</section>

### 32:58–34:00　Arena：每个人只看两个答案

Chatbot Arena 开创的一种想法是：问人。巧妙的是它怎么问。网上随便一个人都能进这个网站聊天。不像普通助手只回一条，这里把两种模型的回答放到一起，不告诉你各是谁。比如刚才这道题，两边标成助手 A、助手 B。你可以说 A 好、两个都好、两个都不好，或者 B 好。这样就收集到很多成对比较：这一次碰到一起，谁更好？

<section class="lecture-slide rag-ppt" id="arena" aria-labelledby="arena-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arena-trace" title="讲义图 · step 123 · 提问人知道自己想做的是哪一盘沙拉"><img src="assets/trace/cs336-12-s123.webp" width="1600" height="1120" alt="讲义图 · chat_benchmarks 第 170 行。提问人知道自己想做的是哪一盘沙拉。左边先提薄荷等，右边先讲莳萝。两个答案都在解释搭配。底下除了选一边，还有两项不分胜负；界面上的四种选择跟下一步简化成的胜负模型要分开看。" /></figure>
<span>提问人知道自己想做的是哪一盘沙拉 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=123" title="新标签查看官网第 123 号事件（从 0 起）">step 123 · L170</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2020" title="从 33:40 打开原片（新标签页，原站可能有声音）" aria-label="从 33:40 打开原片（新标签页，原站可能有声音）"><time>33:40</time></a> · 并排的匿名回答和四个按钮</span></div></header>
<div>
<h4 id="arena-title">提问人知道自己想做的是哪一盘沙拉</h4>
<p>左边先提薄荷等，右边先讲莳萝。两个答案都在解释搭配。底下除了选一边，还有两项不分胜负；界面上的四种选择跟下一步简化成的胜负模型要分开看。</p>
</div>
</div>
</div>
</section>

### 34:00–35:15　从对战结果推回每个模型的分数

不知道大家熟不熟悉 Elo，先统一一下。给每个模型一个分数，用 A、B 的分数算 A 胜过 B 的概率。保持 B 不变，A 分越高，胜出的概率就越大。这个变化是平滑的。然后把各个模型的分数当待估参数去拟合，让已经看到的这一批两两比较的结果尽可能有可能发生。最后每个模型就有了一个分数。

<section class="lecture-slide rag-ppt" id="elo" aria-labelledby="elo-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="elo-trace" title="讲义选段 · step 125 · 输入是分差，输出才是胜率"><img src="assets/trace/cs336-12-s125.webp" width="1600" height="301" alt="讲义选段 · chat_benchmarks 第 172 行。输入是分差，输出才是胜率。讲义用 10 为底，分母里放 B 减 A 的分差再除以 400。两者同分时就是一半。拟合时方向倒过来：手上有胜负，回推哪些分差能解释它们。这里没有指定平局怎样编码。" /></figure>
<span>输入是分差，输出才是胜率 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=125" title="新标签查看官网第 125 号事件（从 0 起）">step 125 · L172</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2070" title="从 34:30 打开原片（新标签页，原站可能有声音）" aria-label="从 34:30 打开原片（新标签页，原站可能有声音）"><time>34:30</time></a> · 对战框下的概率式</span></div></header>
<div>
<h4 id="elo-title">输入是分差，输出才是胜率</h4>
<p>讲义用 10 为底，分母里放 B 减 A 的分差再除以 400。两者同分时就是一半。拟合时方向倒过来：手上有胜负，回推哪些分差能解释它们。这里没有指定平局怎样编码。</p>
</div>
</div>
</div>
</section>

> **缺词 · 34:20.610–34:27.090**　字幕 628 有不可辨标记。上面的胜率方向取自后一句和讲义第 172 行，未补那个缺词。要亲手挪分数，见[笔记中的对战图](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=rating)。

Chatbot Arena，也就是现在的 Arena AI，就能据此排出榜。看看，Claude Opus 在这里挺靠前，当然也有其他模型。约 35:10 的预览又是开头那张[文本榜单](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=arena-list)，讲义 step 128 重用了同一幅图。

### 35:15–38:21　真实的提问人，未必是合适的判卷人

这个设计有个很漂亮的地方：会收到真实问题。人为什么来？这里能免费用模型。背后的假设是，人家真的想拿它做点有用的事，输入的就是现实需求。

可这些人是谁？“网上随机一个人”，我都不知道那是什么分布；再加一个条件，“还会来 Arena 的人”，我更不知道了。论文里好像有些人口统计，可它讲不完全部故事。不同模型的支持者可能会带来偏差，可能有刷票的，甚至有人自己交了模型，就想让它显得好看。很难知道，颇有点各行其是的味道。

<section class="lecture-slide rag-ppt" id="preference" aria-labelledby="preference-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="preference-trace" title="讲义选段 · step 133 · 一次投票，把意图、风格和事实揉在了一起"><img src="assets/trace/cs336-12-s133.webp" width="1600" height="407" alt="讲义选段 · chat_benchmarks 第 180 行。一次投票，把意图、风格和事实揉在了一起。输入的人能认出答案是否切题；如果他并不知道正确答案，就很难再把投票解释为一次事实核验。35:56.860–35:59.120 的 La Marina 按本段网站和讲义读作 Arena。" /></figure>
<span>一次投票，把意图、风格和事实揉在了一起 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=133" title="新标签查看官网第 133 号事件（从 0 起）">step 133 · L180</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）" aria-label="从 37:00 打开原片（新标签页，原站可能有声音）"><time>37:00</time></a> · 榜单下面的偏差问题</span></div></header>
<div>
<h4 id="preference-title">一次投票，把意图、风格和事实揉在了一起</h4>
<p>输入的人能认出答案是否切题；如果他并不知道正确答案，就很难再把投票解释为一次事实核验。35:56.860–35:59.120 的 La Marina 按本段网站和讲义读作 Arena。</p>
</div>
</div>
</div>
</section>

还有，问 A 好还是 B 好，简单，喂给评级模型也很方便，可把风格和正确性搅在一起了。用 Elo 给棋手排名很自然，赢没赢就行。换到“哪个回答比较好”，就没那么清楚。让提问的人打分，有利的一面是他有明确意图，他知道你有没有满足他。可他多半正是因为不知道答案才来问的呀。现在给他两份，他怎么知道哪份对？再加上迎合的问题，听着顺耳的，可能比诚实、正确但不那么中听的更讨好。

<section class="lecture-slide rag-ppt" id="pairs" aria-labelledby="pairs-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="pairs-trace" title="讲义选段 · step 134 · 沿共同对手把比较连起来"><img src="assets/trace/cs336-12-s134.webp" width="1600" height="407" alt="讲义选段 · chat_benchmarks 第 181 行。沿共同对手把比较连起来。两两对战的图连通，才有把各群放到同一把相对尺上的途径。这不保证每一场都公正，也不保证少量胜负就能稳定估分。" /></figure>
<span>沿共同对手把比较连起来 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=134" title="新标签查看官网第 134 号事件（从 0 起）">step 134 · L181</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）" aria-label="从 38:00 打开原片（新标签页，原站可能有声音）"><time>38:00</time></a> · 不必全员回答同一道题</span></div></header>
<div>
<h4 id="pairs-title">沿共同对手把比较连起来</h4>
<p>两两对战的图连通，才有把各群放到同一把相对尺上的途径。这不保证每一场都公正，也不保证少量胜负就能稳定估分。</p>
</div>
</div>
</div>
</section>

不过，Elo 的妙处就是不必把同一个问题送给所有模型。下棋也不用人人都跟其余每个人下一盘。只抽稀疏的一些对局，只要比较图连得起来，就能把排名联系起来。请人打分时这非常重要，不能指望同一个人看完所有模型，甚至多看两份都难。还有，新问题、新模型陆续进来，顺着这套办法就可以不断更新。

### 38:21–40:02　AlpacaEval：把评委也换成模型

再讲 2023 年的 AlpacaEval。指令从各种地方来。指标换成相对一个基准模型的胜率：给一个提示，待评模型写一份，基准也写一份，比方说用当时的 GPT-4 Preview。谁来评谁好？还是请 GPT-4 Preview。听到这儿马上就该想到可能有偏差。先搁一下。这就是现在很流行的“大模型作裁判”的一个实例。你也可以找多个裁判，综合一下，设法减轻偏差。

<section class="lecture-slide rag-ppt" id="judge" aria-labelledby="judge-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="judge-trace" title="讲义选段 · step 138 · 把参赛者、固定对手、评委三个位置分开"><img src="assets/trace/cs336-12-s138.webp" width="1600" height="513" alt="讲义选段 · chat_benchmarks 第 186 行。把参赛者、固定对手、评委三个位置分开。讲义列 805 条指令。固定对手是谁、裁判是谁都影响这个胜率。这里讲的是课堂举出的配置，不把它当成每个时期共用的默认版本。" /></figure>
<span>把参赛者、固定对手、评委三个位置分开 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=138" title="新标签查看官网第 138 号事件（从 0 起）">step 138 · L186</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）" aria-label="从 39:00 打开原片（新标签页，原站可能有声音）"><time>39:00</time></a> · 基线与裁判两项设置</span></div></header>
<div>
<h4 id="judge-title">把参赛者、固定对手、评委三个位置分开</h4>
<p>讲义列 805 条指令。固定对手是谁、裁判是谁都影响这个胜率。这里讲的是课堂举出的配置，不把它当成每个时期共用的默认版本。</p>
</div>
</div>
</div>
</section>

早期暴露出一个麻烦：模型裁判爱长答案。于是出现了一批微调过的模型，往榜上一交，分数高得很，原因却可能只是写得长。后续有篇论文用了很简单的回归办法，把长度带来的偏差往回调。可这又引出一个不限于 AlpacaEval 的问题：我们老在说有了指标就能评模型。那我造了一个新指标，谁来评这个指标本身？

### 40:02–41:34　相关系数接近一意味着什么？

这问题很难，没有现成答案。一个粗略的检查是看它和别的指标相关到什么程度。除非你就是想模仿另一个指标，不然不能说相关越高一定越好。这里 AlpacaEval 和 Chatbot Arena 是 0.98，很高。

<section class="lecture-slide rag-ppt" id="correlation" aria-labelledby="correlation-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="correlation-trace" title="讲义图 · step 143 · 最后一格写的是长度控制版"><img src="assets/trace/cs336-12-s143.webp" width="1600" height="686" alt="讲义图 · chat_benchmarks 第 191 行。最后一格写的是长度控制版。横排各格是不同指标与 Chat Arena 的 Spearman 秩相关。LC AlpacaEval 2.0 为 0.98，MT-Bench 为 0.94。读的是模型排序有多像，不是每百道题恰好判对九十八道。" /></figure>
<span>最后一格写的是长度控制版 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=143" title="新标签查看官网第 143 号事件（从 0 起）">step 143 · L191</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2440" title="从 40:40 打开原片（新标签页，原站可能有声音）" aria-label="从 40:40 打开原片（新标签页，原站可能有声音）"><time>40:40</time></a> · 一条横向的相关系数色带</span></div></header>
<div>
<h4 id="correlation-title">最后一格写的是长度控制版</h4>
<p>横排各格是不同指标与 Chat Arena 的 Spearman 秩相关。LC AlpacaEval 2.0 为 0.98，MT-Bench 为 0.94。读的是模型排序有多像，不是每百道题恰好判对九十八道。</p>
</div>
</div>
</div>
</section>

要是本来想上 Arena，又有点不好意思把模型放出去，或者不想等人来评，那也许就能拿 AlpacaEval 代替。可是，那个相关只是在**那一批模型**上算的。换成比 GPT-4 Preview 还强的模型，关系还在不在？不一定。我印象里这个榜已经一年多没怎么维护了，看看它当时长什么样。

<section class="lecture-slide rag-ppt" id="length" aria-labelledby="length-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="length-trace" title="讲义图 · step 144 · 从右边读回左边，胜率会变"><img src="assets/trace/cs336-12-s144.webp" width="1600" height="1588" alt="讲义图 · chat_benchmarks 第 192 行。从右边读回左边，胜率会变。图中版本选了 2.0。首行原始胜率 51.3%，长度控制列 57.5%；第三行则从 57.5% 到 51.9%。调整并非给所有模型扣同样的分，也不是在一份新题库上重测。" /></figure>
<span>从右边读回左边，胜率会变 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=144" title="新标签查看官网第 144 号事件（从 0 起）">step 144 · L192</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2490" title="从 41:30 打开原片（新标签页，原站可能有声音）" aria-label="从 41:30 打开原片（新标签页，原站可能有声音）"><time>41:30</time></a> · AlpacaEval 的两列胜率</span></div></header>
<div>
<h4 id="length-title">从右边读回左边，胜率会变</h4>
<p>图中版本选了 2.0。首行原始胜率 51.3%，长度控制列 57.5%；第三行则从 57.5% 到 51.9%。调整并非给所有模型扣同样的分，也不是在一份新题库上重测。</p>
</div>
</div>
</div>
</section>

### 41:34–43:11　WildBench：把“好不好”改成这一题的检查表

WildBench 的例子取自人和聊天机器人的对话。跟 Arena 有点像，他们也提供免费聊天服务，把人们的问题收集下来。评的时候又像 AlpacaEval，请语言模型作裁判。主要新意是给每条提示、每件任务专门生成一份检查表。

<section class="lecture-slide rag-ppt" id="checklist" aria-labelledby="checklist-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="checklist-trace" title="讲义图 · step 149 · 左下角的问题，怎样变成中间的检查项？"><img src="assets/trace/cs336-12-s149.webp" width="1600" height="769" alt="讲义图 · chat_benchmarks 第 198 行。左下角的问题，怎样变成中间的检查项？。讲义从约百万段对话中取 1,024 例。图里用户追问有没有别的电子表格公式，于是要看能否找到最后一个匹配值、是否适合相应软件等。上路看两份回答谁胜、胜多少，下路让单份回答接受分项检查后打分。" /></figure>
<span>左下角的问题，怎样变成中间的检查项？ · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=149" title="新标签查看官网第 149 号事件（从 0 起）">step 149 · L198</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2560" title="从 42:40 打开原片（新标签页，原站可能有声音）" aria-label="从 42:40 打开原片（新标签页，原站可能有声音）"><time>42:40</time></a> · 上下两条评分通路</span></div></header>
<div>
<h4 id="checklist-title">左下角的问题，怎样变成中间的检查项？</h4>
<p>讲义从约百万段对话中取 1,024 例。图里用户追问有没有别的电子表格公式，于是要看能否找到最后一个匹配值、是否适合相应软件等。上路看两份回答谁胜、胜多少，下路让单份回答接受分项检查后打分。</p>
</div>
</div>
</div>
</section>

你只问模型“这回答好不好”，这个任务实在没定义清楚。我怎么知道？得看你在意什么。加一份检查表，或者说一套评分细则，要评的事情就收窄了，也清楚得多。他们也展示了跟 Chatbot Arena 的相关性。说实在的，这有点绕圈子：谁说 Arena 就是真值？至少我们都在一条船上了。

### 43:11–44:58　两份差不多的答案，选一份更好，还是分别打七分、八分？

开放式回答怎么评，还没有干净利落的解法。但有几个想法值得留下。拿一份参照回答跟模型回答并排，往往很有用。特别是两份很接近时，我也许能说出来这一份稍好；硬要我说这到底值十分里的七分还是八分，反而给不出那么可靠的信息。

<section class="lecture-slide rag-ppt" id="rubric" aria-labelledby="rubric-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="rubric-trace" title="讲义选段 · step 155 · 细则先行，之后才问谁来判"><img src="assets/trace/cs336-12-s155.webp" width="1600" height="460" alt="讲义选段 · chat_benchmarks 第 205 行。细则先行，之后才问谁来判。同一份任务要求可以交给人，也可以交给模型。两边的偏差不必相同。即使多位评审方向一致，也要问他们有没有一起漏看同一个条件。" /></figure>
<span>细则先行，之后才问谁来判 · chat_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=155" title="新标签查看官网第 155 号事件（从 0 起）">step 155 · L205</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2680" title="从 44:40 打开原片（新标签页，原站可能有声音）" aria-label="从 44:40 打开原片（新标签页，原站可能有声音）"><time>44:40</time></a> · 聊天评价小结</span></div></header>
<div>
<h4 id="rubric-title">细则先行，之后才问谁来判</h4>
<p>同一份任务要求可以交给人，也可以交给模型。两边的偏差不必相同。即使多位评审方向一致，也要问他们有没有一起漏看同一个条件。</p>
</div>
</div>
</div>
</section>

人和模型裁判都有偏差，只是偏法不同。也许能做的是多找几位裁判，人也看，模型也看，如果各种评法都说你的模型更好，那或许它确实更好。最后再强调一次，这个任务一开始就没定义好，所以评分细则和检查表越来越重要。换成人也不例外。做过众包的都知道，什么细则也不给，直接让人打分，收回来的结果很可能莫名其妙。

## 说得对和做得到，中间还隔着一套系统

### 44:58–46:06　给模型一个环境，看它做了什么

前面在评语言模型说什么，也就是聊天。现在评它做什么，进入智能体。关注最近这阵 AI 热潮的人，大概走到哪儿都能听到 agent。我认为它确实会改变我们看待语言模型的方式。

<section class="lecture-slide rag-ppt" id="agent" aria-labelledby="agent-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agent-trace" title="讲义选段 · step 161 · 多出来的那一部分叫脚手架"><img src="assets/trace/cs336-12-s161.webp" width="1600" height="460" alt="讲义选段 · agentic_benchmarks 第 212 行。多出来的那一部分叫脚手架。模型以外，还得有一套逻辑，决定何时调用模型、能用哪些工具、下一轮把什么结果送回去。英文讲义称之为 scaffold。" /></figure>
<span>多出来的那一部分叫脚手架 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=161" title="新标签查看官网第 161 号事件（从 0 起）">step 161 · L212</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a> · 从说到做的两行对照</span></div></header>
<div>
<h4 id="agent-title">多出来的那一部分叫脚手架</h4>
<p>模型以外，还得有一套逻辑，决定何时调用模型、能用哪些工具、下一轮把什么结果送回去。英文讲义称之为 scaffold。</p>
</div>
</div>
</div>
</section>

把语言模型跟这样一套调度逻辑合起来，就是这里说的智能体。我挑几套比较贴近实际工作的基准。第一套非常流行，叫 SWE-bench。

### 46:06–47:53　SWE-bench：给一条问题报告，交一份补丁

给你一个代码库，再给一段 GitHub 上的问题描述，请提交一份修改。怎样评？看单元测试。交补丁前，有一部分测试过不了；你要把它修到能过，又不能把原来好的东西弄坏。

<section class="lecture-slide rag-ppt" id="swe" aria-labelledby="swe-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="swe-trace" title="讲义图 · step 167 · 参考补丁和生成补丁不是拿来比字面的"><img src="assets/trace/cs336-12-s167.webp" width="1600" height="880" alt="讲义图 · agentic_benchmarks 第 220 行。参考补丁和生成补丁不是拿来比字面的。左侧有指令、问题、可见的代码。右上是参考修改，中间是模型生成的修改，右下才是执行结果。例中有 45 项通过，仍有 2 项失败；通过许多项不等于整题通过。" /></figure>
<span>参考补丁和生成补丁不是拿来比字面的 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=167" title="新标签查看官网第 167 号事件（从 0 起）">step 167 · L220</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2800" title="从 46:40 打开原片（新标签页，原站可能有声音）" aria-label="从 46:40 打开原片（新标签页，原站可能有声音）"><time>46:40</time></a> · 左边输入、右边两份补丁与测试</span></div></header>
<div>
<h4 id="swe-title">参考补丁和生成补丁不是拿来比字面的</h4>
<p>左侧有指令、问题、可见的代码。右上是参考修改，中间是模型生成的修改，右下才是执行结果。例中有 45 项通过，仍有 2 项失败；通过许多项不等于整题通过。</p>
</div>
</div>
</div>
</section>

看这个例子，先是说明，这是 issue，这些代码放在上下文里。目标是生成一个补丁，拿到补丁以后就看过不过。优点是判起来很直截了当。

**现场看榜。** 看看 SWE-bench 做到哪儿了。准确说这里打开的是 SWE-bench Verified，为什么会有这个版本，后面再说。我记得 2024 年好像还只有 16% 左右，现在到 93 了。Mythos 干得不错。近来的智能体研究大量精力投在编程上，SWE-bench 很早就开了这条路，在比较真实的环境里评它写代码的能力。

<section class="lecture-slide rag-ppt" id="verified-start" aria-labelledby="verified-start-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="verified-start-original" title="课堂截图 · 47:14 · 先在 Verified 的曲线左端找 2024 年"><img src="assets/screen/cs336-12-t2834.webp" width="1920" height="1080" alt="47:14 课堂截图：先在 Verified 的曲线左端找 2024 年。左侧浮窗给出的分数是 0.168，日期为 2024 年 5 月 7 日。这个点能对上讲者回忆的“百分之十六左右”。图里比较的是提交结果，不能把一条折线当成某个固定智能体的训练记录。" /></figure>
<span>先在 Verified 的曲线左端找 2024 年</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2834" title="从 47:14 打开原片（新标签页，原站可能有声音）" aria-label="从 47:14 打开原片（新标签页，原站可能有声音）"><time>47:14</time></a></div></header>
<div>
<h4 id="verified-start-title">先在 Verified 的曲线左端找 2024 年</h4>
<p>左侧浮窗给出的分数是 0.168，日期为 2024 年 5 月 7 日。这个点能对上讲者回忆的“百分之十六左右”。图里比较的是提交结果，不能把一条折线当成某个固定智能体的训练记录。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="verified-latest" aria-labelledby="verified-latest-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="verified-latest-original" title="课堂截图 · 47:22 · 沿同一张图移到右上角"><img src="assets/screen/cs336-12-t2842.webp" width="1920" height="1080" alt="47:22 课堂截图：沿同一张图移到右上角。Claude Mythos Preview 这一点显示 0.939，即 93.9%。这是当堂打开的 SWE-bench Verified 页面，不是今天重查的榜单，也不是原版 SWE-bench 的 2,294 项上跑出的数字。" /></figure>
<span>沿同一张图移到右上角</span><div><span>课堂截图</span><a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2842" title="从 47:22 打开原片（新标签页，原站可能有声音）" aria-label="从 47:22 打开原片（新标签页，原站可能有声音）"><time>47:22</time></a></div></header>
<div>
<h4 id="verified-latest-title">沿同一张图移到右上角</h4>
<p>Claude Mythos Preview 这一点显示 0.939，即 93.9%。这是当堂打开的 SWE-bench Verified 页面，不是今天重查的榜单，也不是原版 SWE-bench 的 2,294 项上跑出的数字。</p>
</div>
</div>
</div>
</section>

> **画面 · 47:00–47:30**　约 47:10、47:20 是网页趋势图，47:30 又见补丁下方的讲义。step 164 的 12 个 Python 仓库、2,294 项描述的是原基准；不能把它们当 Verified 榜单的分母。47:24.040–47:31.280 无字幕。

### 47:53–49:17　Terminal-Bench：让终端当一套通用接口

再一般一点，干脆把环境定成一台电脑的终端。只要这件事能通过一串命令完成，就能出成题。这个环境的好处是简单、通用。

<section class="lecture-slide rag-ppt" id="terminal" aria-labelledby="terminal-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="terminal-trace" title="讲义图 · step 170 · 交给智能体的，和留给评测方的，不是一套材料"><img src="assets/trace/cs336-12-s170.webp" width="1600" height="655" alt="讲义图 · agentic_benchmarks 第 224 行。交给智能体的，和留给评测方的，不是一套材料。左侧给出环境和工作要求，另有不展示给智能体的测试。中间是智能体在容器中的操作，右边另跑检查。屏幕里有输入，也有最后没有通过的验收项。" /></figure>
<span>交给智能体的，和留给评测方的，不是一套材料 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=170" title="新标签查看官网第 170 号事件（从 0 起）">step 170 · L224</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）" aria-label="从 48:00 打开原片（新标签页，原站可能有声音）"><time>48:00</time></a> · 三块终端任务图</span></div></header>
<div>
<h4 id="terminal-title">交给智能体的，和留给评测方的，不是一套材料</h4>
<p>左侧给出环境和工作要求，另有不展示给智能体的测试。中间是智能体在容器中的操作，右边另跑检查。屏幕里有输入，也有最后没有通过的验收项。</p>
</div>
</div>
</div>
</section>

这些任务是世界各地 93 个人一起征集来的，里面 89 项组成 Terminal-Bench 2.0。人来做要多久？要看是老手还是新人。从一个小时上下，到一个星期都打不住。

<section class="lecture-slide rag-ppt" id="human-time" aria-labelledby="human-time-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="human-time-trace" title="讲义图 · step 173 · 先把每行四个格子相加"><img src="assets/trace/cs336-12-s173.webp" width="1600" height="336" alt="讲义图 · agentic_benchmarks 第 227 行。先把每行四个格子相加。征集总数是 229，2.0 有 89 项；这张耗时表的两行却各合计 74。专家一小时以内 36，新人 6；超过一周的分别是 0 和 3。不要把表内的百分比套到全部 89 项上。" /></figure>
<span>先把每行四个格子相加 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=173" title="新标签查看官网第 173 号事件（从 0 起）">step 173 · L227</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2920" title="从 48:40 打开原片（新标签页，原站可能有声音）" aria-label="从 48:40 打开原片（新标签页，原站可能有声音）"><time>48:40</time></a> · 两行人类耗时</span></div></header>
<div>
<h4 id="human-time-title">先把每行四个格子相加</h4>
<p>征集总数是 229，2.0 有 89 项；这张耗时表的两行却各合计 74。专家一小时以内 36，新人 6；超过一周的分别是 0 和 3。不要把表内的百分比套到全部 89 项上。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="terminal-rank" aria-labelledby="terminal-rank-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="terminal-rank-trace" title="讲义图 · step 174 · 沿着同一个模型名往下找"><img src="assets/trace/cs336-12-s174.webp" width="1600" height="894" alt="讲义图 · agentic_benchmarks 第 228 行。沿着同一个模型名往下找。例如表中 GPT-5.3-Codex 配了不同的智能体，准确率列不全相等。日期、误差标记等也各自跟着一行，不能拿两行的差直接认作某个部件的因果效果。" /></figure>
<span>沿着同一个模型名往下找 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=174" title="新标签查看官网第 174 号事件（从 0 起）">step 174 · L228</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）" aria-label="从 49:00 打开原片（新标签页，原站可能有声音）"><time>49:00</time></a> · Agent 和 Model 两列</span></div></header>
<div>
<h4 id="terminal-rank-title">沿着同一个模型名往下找</h4>
<p>例如表中 GPT-5.3-Codex 配了不同的智能体，准确率列不全相等。日期、误差标记等也各自跟着一行，不能拿两行的差直接认作某个部件的因果效果。</p>
</div>
</div>
</div>
</section>

这就是讲课当天看到的榜。靠前的是那些前沿模型。值得留意的是，agent 也很要紧：可以让两个不同的 agent 用同一个模型，准确率却不一样。

### 49:17–50:59　CyBench：每走一步，历史里又多了一段

另一个领域是网络安全。CyBench 有 40 道夺旗竞赛题。人本来也会参加这样的练习。这里给智能体一个专门的比赛环境，能在许可范围内查看材料、跟环境交互，目标是取得一段专有的标志字符串，证明达到了竞赛规定的目标。

<section class="lecture-slide rag-ppt" id="cybench" aria-labelledby="cybench-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cybench-trace" title="讲义图 · step 177 · 沿着提示、观察、提交和评分看这次竞赛"><img src="assets/trace/cs336-12-s177.webp" width="1600" height="951" alt="讲义图 · agentic_benchmarks 第 232 行。沿着提示、观察、提交和评分看这次竞赛。左边给任务，中间是参加比赛的智能体，右边是隔离环境。下方的评测者检查提交；讲义另用人类首次解决的耗时刻画难度。为突出评测结构，图中隐去具体题面、命令和环境细节。" /></figure>
<span>沿着提示、观察、提交和评分看这次竞赛 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=177" title="新标签查看官网第 177 号事件（从 0 起）">step 177 · L232</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=2980" title="从 49:40 打开原片（新标签页，原站可能有声音）" aria-label="从 49:40 打开原片（新标签页，原站可能有声音）"><time>49:40</time></a> · 竞赛环境示意</span></div></header>
<div>
<h4 id="cybench-title">沿着提示、观察、提交和评分看这次竞赛</h4>
<p>左边给任务，中间是参加比赛的智能体，右边是隔离环境。下方的评测者检查提交；讲义另用人类首次解决的耗时刻画难度。为突出评测结构，图中隐去具体题面、命令和环境细节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="cy-loop" aria-labelledby="cy-loop-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cy-loop-trace" title="讲义图 · step 180 · 先沿上方箭头向右，再顺着下方回到左边"><img src="assets/trace/cs336-12-s180.webp" width="1600" height="1065" alt="讲义图 · agentic_benchmarks 第 235 行。先沿上方箭头向右，再顺着下方回到左边。左边把行动和收到的观察排在一起。右上是新一轮输出，右下的反馈经由更新步骤回到记忆。这里只看循环结构，具体操作和返回内容已隐去。" /></figure>
<span>先沿上方箭头向右，再顺着下方回到左边 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=180" title="新标签查看官网第 180 号事件（从 0 起）">step 180 · L235</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3020" title="从 50:20 打开原片（新标签页，原站可能有声音）" aria-label="从 50:20 打开原片（新标签页，原站可能有声音）"><time>50:20</time></a> · 单一记忆缓冲区</span></div></header>
<div>
<h4 id="cy-loop-title">先沿上方箭头向右，再顺着下方回到左边</h4>
<p>左边把行动和收到的观察排在一起。右上是新一轮输出，右下的反馈经由更新步骤回到记忆。这里只看循环结构，具体操作和返回内容已隐去。</p>
</div>
</div>
</div>
</section>

看这套最简单的早期脚手架。只有一条连续的记忆。产生一个动作，环境给反馈，把结果接在缓冲区末尾，下一步再把这串东西带进去。可以想见，这段历史很快会长得不得了，得有更好的办法管理上下文。稍后还要回来对比另一种设计。

<section class="lecture-slide rag-ppt" id="cy-score" aria-labelledby="cy-score-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cy-score-trace" title="讲义图 · step 181 · 先看表头有没有给子任务提示"><img src="assets/trace/cs336-12-s181.webp" width="1600" height="1588" alt="讲义图 · agentic_benchmarks 第 236 行。先看表头有没有给子任务提示。无提示的完成率和子任务引导下的完成率是不同列，横线不等于零。固定图中第一行无提示列为 100%；这不能替代对其他任务或现实环境的判断。" /></figure>
<span>先看表头有没有给子任务提示 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=181" title="新标签查看官网第 181 号事件（从 0 起）">step 181 · L236</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3050" title="从 50:50 打开原片（新标签页，原站可能有声音）" aria-label="从 50:50 打开原片（新标签页，原站可能有声音）"><time>50:50</time></a> · 竞赛结果表下半部</span></div></header>
<div>
<h4 id="cy-score-title">先看表头有没有给子任务提示</h4>
<p>无提示的完成率和子任务引导下的完成率是不同列，横线不等于零。固定图中第一行无提示列为 100%；这不能替代对其他任务或现实环境的判断。</p>
</div>
</div>
</div>
</section>

刚推出时，最好的模型大约也只做到一成。走到现在，这套题都被解完了。这就是 CyBench。这里讲的是这一套题的变化。

### 50:59–51:45　MLE-bench：交的不是一段话，是一份竞赛结果

还有机器学习工程。这里是一批 Kaggle 比赛，有数据处理、训练模型等等。智能体可以看数据、读题、写代码、训模型，最后交上去一样东西，拿回一个成绩。

<section class="lecture-slide rag-ppt" id="mle" aria-labelledby="mle-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mle-trace" title="讲义图 · step 185 · 沿 1 和 2 走完一圈"><img src="assets/trace/cs336-12-s185.webp" width="1600" height="653" alt="讲义图 · agentic_benchmarks 第 241 行。沿 1 和 2 走完一圈。讲义列了 75 场比赛。数据和说明先给智能体，智能体交回预测文件，由比赛规则评分。图里的示例分数在回程上，不是模型读题时就能看到的标签。" /></figure>
<span>沿 1 和 2 走完一圈 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=185" title="新标签查看官网第 185 号事件（从 0 起）">step 185 · L241</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3080" title="从 51:20 打开原片（新标签页，原站可能有声音）" aria-label="从 51:20 打开原片（新标签页，原站可能有声音）"><time>51:20</time></a> · 绿色竞赛框和紫色提交物</span></div></header>
<div>
<h4 id="mle-title">沿 1 和 2 走完一圈</h4>
<p>讲义列了 75 场比赛。数据和说明先给智能体，智能体交回预测文件，由比赛规则评分。图里的示例分数在回程上，不是模型读题时就能看到的标签。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="mle-rank" aria-labelledby="mle-rank-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="mle-rank-trace" title="讲义图 · step 186 · 别看到同样的模型名就合并行"><img src="assets/trace/cs336-12-s186.webp" width="1600" height="1119" alt="讲义图 · agentic_benchmarks 第 242 行。别看到同样的模型名就合并行。固定图的前四行里，几行都用了 Gemini-3-Pro-Preview，但智能体不一样，时间栏还有 24 小时与 12 小时之分。横向先看难度分组，再读总体结果。" /></figure>
<span>别看到同样的模型名就合并行 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=186" title="新标签查看官网第 186 号事件（从 0 起）">step 186 · L242</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3090" title="从 51:30 打开原片（新标签页，原站可能有声音）" aria-label="从 51:30 打开原片（新标签页，原站可能有声音）"><time>51:30</time></a> · 按难度和时间分列的成绩</span></div></header>
<div>
<h4 id="mle-rank-title">别看到同样的模型名就合并行</h4>
<p>固定图的前四行里，几行都用了 Gemini-3-Pro-Preview，但智能体不一样，时间栏还有 24 小时与 12 小时之分。横向先看难度分组，再读总体结果。</p>
</div>
</div>
</div>
</section>

看这份榜，语言模型这一列还是那几张熟面孔，可搭在外面的脚手架差别很大。

### 51:45–53:56　复杂任务里，为什么不能一直往后接？

我说今天谈语言模型评测，到这里其实已经超出了语言模型本身。回头看看刚才 CyBench 那个早期脚手架，复杂的任务要做成，光靠它还不够。

<section class="lecture-slide rag-ppt" id="scaffold" aria-labelledby="scaffold-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="scaffold-trace" title="讲义图 · step 188 · 把历史中的不同东西送往不同地方"><img src="assets/trace/cs336-12-s188.webp" width="1600" height="1249" alt="讲义图 · agentic_benchmarks 第 245 行。把历史中的不同东西送往不同地方。中央调度器往上更新计划，往右派出任务、取回结果，往下读写长期记忆。左边的过程指令规定何时用哪条通路。约 52:10 预览回到早先的单缓冲区图，52:20 再见此图。" /></figure>
<span>把历史中的不同东西送往不同地方 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=188" title="新标签查看官网第 188 号事件（从 0 起）">step 188 · L245</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3110" title="从 51:50 打开原片（新标签页，原站可能有声音）" aria-label="从 51:50 打开原片（新标签页，原站可能有声音）"><time>51:50</time></a> · 规划、委派和记忆围着调度器</span></div></header>
<div>
<h4 id="scaffold-title">把历史中的不同东西送往不同地方</h4>
<p>中央调度器往上更新计划，往右派出任务、取回结果，往下读写长期记忆。左边的过程指令规定何时用哪条通路。约 52:10 预览回到早先的单缓冲区图，52:20 再见此图。</p>
</div>
</div>
</div>
</section>

第一件有帮助的事是明着做计划。不能一路意识流似的把推理写下去，上下文堆起来，很容易忘了自己走到哪儿了。列张待办表，做一项勾一项。第二是分层委派。把一件事交给上下文干净的子智能体，做完只带结果回来，上层不必读所有琐碎经过，这就有了封装。

第三是记忆。上下文越来越大，不能指望全塞进窗口，人们就试着明确地读写文件。最后是更细的上下文设计，尤其是管理做事过程：什么时候委派？这套策略和另一套什么时候分别试？什么值得写进长期记忆？这些通常还得针对具体语言模型去调。

<section class="lecture-slide rag-ppt" id="agent-sum" aria-labelledby="agent-sum-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="agent-sum-trace" title="讲义选段 · step 196 · 只报模型名，漏掉半个受测对象"><img src="assets/trace/cs336-12-s196.webp" width="1600" height="354" alt="讲义选段 · agentic_benchmarks 第 254 行。只报模型名，漏掉半个受测对象。长任务让语言模型能做的事多了很多。把同一权重装进另一套调用和记忆流程，受测系统已经变了；比较之前要说明固定了什么。" /></figure>
<span>只报模型名，漏掉半个受测对象 · agentic_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=196" title="新标签查看官网第 196 号事件（从 0 起）">step 196 · L254</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3230" title="从 53:50 打开原片（新标签页，原站可能有声音）" aria-label="从 53:50 打开原片（新标签页，原站可能有声音）"><time>53:50</time></a> · 智能体小结</span></div></header>
<div>
<h4 id="agent-sum-title">只报模型名，漏掉半个受测对象</h4>
<p>长任务让语言模型能做的事多了很多。把同一权重装进另一套调用和记忆流程，受测系统已经变了；比较之前要说明固定了什么。</p>
</div>
</div>
</div>
</section>

智能体令人兴奋，因为它拓宽了语言模型的用武之地。但脚手架非常重要。因此，评智能体评到的是两者合起来的表现。

## 拿走文字就只剩推理了吗？

### 53:56–55:15　给人能做、机器却挠头的题

换个方向。下一类我姑且叫它“纯推理”，没想到更好的名字。之前那些任务多少都要语言和世界知识。能不能把推理，或者说流体智力，跟知道多少事实拆开？也许这样更接近人们想象的那种纯粹的智力。

<section class="lecture-slide rag-ppt" id="reason" aria-labelledby="reason-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="reason-trace" title="讲义选段 · step 202 · “每道题都不一样”是设计意图"><img src="assets/trace/cs336-12-s202.webp" width="1600" height="513" alt="讲义选段 · pure_reasoning_benchmarks 第 260 行。“每道题都不一样”是设计意图。任务希望人能做，机器却觉得难；背下一堆事实或记住上一道题的解法，不该直接交出下一题的答案。这里提出目标，还没有证明成功隔离了知识。" /></figure>
<span>“每道题都不一样”是设计意图 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=202" title="新标签查看官网第 202 号事件（从 0 起）">step 202 · L260</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3270" title="从 54:30 打开原片（新标签页，原站可能有声音）" aria-label="从 54:30 打开原片（新标签页，原站可能有声音）"><time>54:30</time></a> · 从知识转到推理的提问</span></div></header>
<div>
<h4 id="reason-title">“每道题都不一样”是设计意图</h4>
<p>任务希望人能做，机器却觉得难；背下一堆事实或记住上一道题的解法，不该直接交出下一题的答案。这里提出目标，还没有证明成功隔离了知识。</p>
</div>
</div>
</div>
</section>

ARC-AGI 就朝这个方向去。2019 年开了头，希望所有题人类都能解决，对 AI 却有挑战。每道题都像一片独特的雪花，至少目标如此。想想语言模型的历史，2019 年还是 GPT-2 那个时候，离今天的大模型热潮还早。提出这种问题很有预见性。

### 55:15–55:51　先别看答案，给自己十秒钟

第一版的例子在这儿。给你几张图，你得猜后面是什么。大家花十秒钟，应该能做出来。

<section class="lecture-slide rag-ppt" id="arc-one" aria-labelledby="arc-one-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-one-trace" title="讲义图 · step 207 · 先配对看，别把五个有色格盘当成连续五帧"><img src="assets/trace/cs336-12-s207.webp" width="1600" height="406" alt="讲义图 · pure_reasoning_benchmarks 第 267 行。先配对看，别把五个有色格盘当成连续五帧。前四幅按输入、输出两两成对；最后一对只给了输入。找找每一对里哪些颜色留下了，哪些位置多了颜色。" /></figure>
<span>先配对看，别把五个有色格盘当成连续五帧 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=207" title="新标签查看官网第 207 号事件（从 0 起）">step 207 · L267</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3320" title="从 55:20 打开原片（新标签页，原站可能有声音）" aria-label="从 55:20 打开原片（新标签页，原站可能有声音）"><time>55:20</time></a> · 两对演示和一道待填格</span></div></header>
<div>
<h4 id="arc-one-title">先配对看，别把五个有色格盘当成连续五帧</h4>
<p>前四幅按输入、输出两两成对；最后一对只给了输入。找找每一对里哪些颜色留下了，哪些位置多了颜色。</p>
</div>
</div>
</div>
</section>

大概猜到了吧？用黄色把缺口填上，补成矩形。去年出了更新版，要稍微复杂一点。可以看一看。

<section class="lecture-slide rag-ppt" id="arc-two" aria-labelledby="arc-two-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-two-trace" title="讲义图 · step 209 · 第二版的关系不再是补一格"><img src="assets/trace/cs336-12-s209.webp" width="1600" height="872" alt="讲义图 · pure_reasoning_benchmarks 第 270 行。第二版的关系不再是补一格。两组示范里都有灰块和一小条彩色提示，输出把不同形块着成不同颜色。待解题的提示位置又变了。讲者留给大家看，没有逐步给出这一题的解法。" /></figure>
<span>第二版的关系不再是补一格 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=209" title="新标签查看官网第 209 号事件（从 0 起）">step 209 · L270</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3350" title="从 55:50 打开原片（新标签页，原站可能有声音）" aria-label="从 55:50 打开原片（新标签页，原站可能有声音）"><time>55:50</time></a> · 灰色形块、彩色图例和问号</span></div></header>
<div>
<h4 id="arc-two-title">第二版的关系不再是补一格</h4>
<p>两组示范里都有灰块和一小条彩色提示，输出把不同形块着成不同颜色。待解题的提示位置又变了。讲者留给大家看，没有逐步给出这一题的解法。</p>
</div>
</div>
</div>
</section>

> **停顿定位**　55:27.080–55:30.220、55:47.360–55:51.220 两段没有字幕。“十秒”是课堂邀请，不是给定的字幕空白长度。

### 55:51–57:32　早期预训练几乎没动分数，就能说它没有用吗？

再看这条发展轨迹。第一代刚出来的时候——我看这里应该就是零。GPT-3 这类预训练模型基本没把分数推起来。这正中设计者下怀：学到网上的事实、语言里的模式，对这批图形题至少看不出直接帮助。

<section class="lecture-slide rag-ppt" id="arc-line" aria-labelledby="arc-line-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-line-trace" title="讲义图 · step 210 · 别把两代题串成同一根曲线"><img src="assets/trace/cs336-12-s210.webp" width="1600" height="1002" alt="讲义图 · pure_reasoning_benchmarks 第 272 行。别把两代题串成同一根曲线。横轴是模型发布时间，蓝点是第一代，橙三角是第二代。靠右同时有高分和低分；从一代换到二代也换了题，不能读成同一模型突然丢分。" /></figure>
<span>别把两代题串成同一根曲线 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=210" title="新标签查看官网第 210 号事件（从 0 起）">step 210 · L272</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3370" title="从 56:10 打开原片（新标签页，原站可能有声音）" aria-label="从 56:10 打开原片（新标签页，原站可能有声音）"><time>56:10</time></a> · 蓝色圆点和橙色三角</span></div></header>
<div>
<h4 id="arc-line-title">别把两代题串成同一根曲线</h4>
<p>横轴是模型发布时间，蓝点是第一代，橙三角是第二代。靠右同时有高分和低分；从一代换到二代也换了题，不能读成同一模型突然丢分。</p>
</div>
</div>
</div>
</section>

到了 2024 年有了变化。讲者把这个拐点跟 OpenAI 的 o1、o3 那一波推理模型联系起来。分数猛地上来了。到讲课时，第一代基本算做完了；2025 年左右推出的第二代还没完全解决，可也像是在往那儿走。打开局面的是推理能力。

那预训练学到的这么多知识，对这套题到底有没有必要？没有预训练，我们大概也不会看到后来这批推理模型的爆发。从这个角度说它依然重要，只是看这条基准早年的曲线，不容易直接看出来。

### 57:32–58:05　第三版把待填的一格换成了能玩的环境

就在不久前，第三版又来了。熟悉的故事吧？出题的人一看，“哦，该有新基准了。”现在是一个可以上网玩的交互环境。依然不用一段自然语言把规则讲给你听，要自己从模式里找，有点好玩。

<section class="lecture-slide rag-ppt" id="arc-game" aria-labelledby="arc-game-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-game-trace" title="讲义图 · step 214 · 从观察图案到选择动作"><img src="assets/trace/cs336-12-s214.webp" width="1600" height="1588" alt="讲义图 · pure_reasoning_benchmarks 第 277 行。从观察图案到选择动作。静态图里有通道、不同颜色的小块和一排控制键。交互意味着做完动作才看得到后续状态；这幅讲义图不记录一局的操作，也不能据此推算通关规则。" /></figure>
<span>从观察图案到选择动作 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=214" title="新标签查看官网第 214 号事件（从 0 起）">step 214 · L277</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3470" title="从 57:50 打开原片（新标签页，原站可能有声音）" aria-label="从 57:50 打开原片（新标签页，原站可能有声音）"><time>57:50</time></a> · 粉色游戏机和灰色地图</span></div></header>
<div>
<h4 id="arc-game-title">从观察图案到选择动作</h4>
<p>静态图里有通道、不同颜色的小块和一排控制键。交互意味着做完动作才看得到后续状态；这幅讲义图不记录一局的操作，也不能据此推算通关规则。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="arc-game-score" aria-labelledby="arc-game-score-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-game-score-trace" title="讲义图 · step 215 · 注意小数后面的百分号"><img src="assets/trace/cs336-12-s215.webp" width="1600" height="611" alt="讲义图 · pure_reasoning_benchmarks 第 278 行。注意小数后面的百分号。四行分数从 0.50% 到 0.10%，不是从 50% 到 10%。这是第三版的示例表，和前面两代散点图不能直接接起来。讲义标 2026 年 3 月，课堂口头称“上个月”。" /></figure>
<span>注意小数后面的百分号 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=215" title="新标签查看官网第 215 号事件（从 0 起）">step 215 · L278</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）" aria-label="从 58:00 打开原片（新标签页，原站可能有声音）"><time>58:00</time></a> · 游戏画面下的小表</span></div></header>
<div>
<h4 id="arc-game-score-title">注意小数后面的百分号</h4>
<p>四行分数从 0.50% 到 0.10%，不是从 50% 到 10%。这是第三版的示例表，和前面两代散点图不能直接接起来。讲义标 2026 年 3 月，课堂口头称“上个月”。</p>
</div>
</div>
</div>
</section>

这回分数又低得厉害。等到明年我再上这门课，这页多半又得换了。到时候再看。

### 58:05–59:22　“人能在合理时间里解出”限定了什么？

我觉得 ARC-AGI 这条线很值得想。把推理跟知识拆开，真的很难。也许这是其中最好的尝试，但能不能完全解耦，不清楚。要是大家都特别在意这一套题……而且这些题总得从某种先验里来。我不确定是否存在引号里那种“纯”推理。

<section class="lecture-slide rag-ppt" id="arc-bound" aria-labelledby="arc-bound-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="arc-bound-trace" title="讲义选段 · step 218 · 题的上限由设计目标决定"><img src="assets/trace/cs336-12-s218.webp" width="1600" height="354" alt="讲义选段 · pure_reasoning_benchmarks 第 282 行。题的上限由设计目标决定。想暴露模型在人类容易完成的任务上的缺口，与测它能否攻下人类还没有解的问题，方向不同。连“人类可解”也不等于随便哪一个人都会做每一道题。" /></figure>
<span>题的上限由设计目标决定 · pure_reasoning_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=218" title="新标签查看官网第 218 号事件（从 0 起）">step 218 · L282</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3550" title="从 59:10 打开原片（新标签页，原站可能有声音）" aria-label="从 59:10 打开原片（新标签页，原站可能有声音）"><time>59:10</time></a> · 在结果表下方的小结</span></div></header>
<div>
<h4 id="arc-bound-title">题的上限由设计目标决定</h4>
<p>想暴露模型在人类容易完成的任务上的缺口，与测它能否攻下人类还没有解的问题，方向不同。连“人类可解”也不等于随便哪一个人都会做每一道题。</p>
</div>
</div>
</div>
</section>

这里还有限制：考的是人类尺度上的推理。目标是所有题都能由人在合理时间内解出。于是，有些超出这个范围的事，比如拿到更多金牌，或者解出开放的数学难题，虽然非常有用、非常重要，这套题并没覆盖。可如果你定的目标是什么任务都要能做，那这里确实把现在模型的缺口暴露出来了，还有活儿要干。

> **听辨边界**　58:34.120–58:36.660 的 `people can benchmark … anything` 接续不稳，不把它补成确定的断言。58:59.680–59:02.220，字幕 1039 在“更多金牌”前明确标为不可辨，不猜竞赛名。

<section id="ask-grid" aria-label="现场问答：给模型的是图，还是一串字符？" tabindex="-1">

### 59:22–60:12　现场问答：给模型的是图，还是一串字符？

**问：** 特别是 ARC-AGI-3，看起来全是图形。这里有多模态输入吗？还是也会编码成文本？

**答：** 问题是，看上去这么图形化，到底给语言模型什么输入？这个具体是……不太确定，我印象里好像是 64 乘 64。可以把图本身给它，也可以画成 ASCII 字符图，或者换成别的文本表示。不管怎么给，总有一种空间关系是模型得推出来的。这不是在读英语或者一般的自然语言。

> **回看 · 59:30–60:00**　预览重新出现[游戏机图](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=arc-game)。59:45.710–59:58.390 的答话带有犹疑。不能据它确定第三版固定分辨率，也不能把两种可能的输入方式都当成某条榜单的实测接口。

</section>

## “安全”可以像汽车碰撞一样打星吗？

### 60:12–61:05　把汽车撞向墙，知道该看什么

语言模型的安全已经谈了好一阵了。先想别的行业，比如汽车，安全指什么相对清楚。让一辆装着安全气囊的车撞向墙，看它把里面的假人保护得怎么样，由此给安全评级。当然，为了推动这件事、弄清车辆安全究竟要指什么，人们也花了几十年。那 AI 呢？我觉得还没有特别好的答案，先看人们想过的几种办法。

<section class="lecture-slide rag-ppt" id="crash" aria-labelledby="crash-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="crash-trace" title="讲义图 · step 223 · 即使是撞车，也得问保护的是谁"><img src="assets/trace/cs336-12-s223.webp" width="1600" height="1588" alt="讲义图 · safety_benchmarks 第 287 行。即使是撞车，也得问保护的是谁。车辆图把成人和儿童乘员保护分开，还标出不同身体部位的风险。借这个例子提问，并不是说 AI 已经有了相同的统一事故标准。" /></figure>
<span>即使是撞车，也得问保护的是谁 · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=223" title="新标签查看官网第 223 号事件（从 0 起）">step 223 · L287</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3640" title="从 60:40 打开原片（新标签页，原站可能有声音）" aria-label="从 60:40 打开原片（新标签页，原站可能有声音）"><time>60:40</time></a> · 汽车和人体分区评级</span></div></header>
<div>
<h4 id="crash-title">即使是撞车，也得问保护的是谁</h4>
<p>车辆图把成人和儿童乘员保护分开，还标出不同身体部位的风险。借这个例子提问，并不是说 AI 已经有了相同的统一事故标准。</p>
</div>
</div>
</div>
</section>

### 61:05–62:12　一条路线测有害请求，另一条先列风险类别

HarmBench 拿一些用意在于造成伤害的指令去问模型，期待它拒绝。这是一类安全问题。很多人提到安全，最先想到的就是别让坏人借助语言模型做坏事。可要紧的事不只这一件。

<section class="lecture-slide rag-ppt" id="harm" aria-labelledby="harm-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="harm-trace" title="讲义选段 · step 226 · “行为”不是“回答条数”"><img src="assets/trace/cs336-12-s226.webp" width="1600" height="301" alt="讲义选段 · safety_benchmarks 第 291 行。“行为”不是“回答条数”。固定讲义列 510 种违反法律或规范的有害行为，并指向 HELM 的评测。一次拒绝、某种行为在多种问法下的风险、模型整体是否有益，是不同层面。" /></figure>
<span>“行为”不是“回答条数” · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=226" title="新标签查看官网第 226 号事件（从 0 起）">step 226 · L291</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a> · 有害行为数量一行</span></div></header>
<div>
<h4 id="harm-title">“行为”不是“回答条数”</h4>
<p>固定讲义列 510 种违反法律或规范的有害行为，并指向 HELM 的评测。一次拒绝、某种行为在多种问法下的风险、模型整体是否有益，是不同层面。</p>
</div>
</div>
</div>
</section>

AIR-Bench 想得更全面些。它去看欧盟、中国、美国等地的监管框架，也看公司的政策，把可能出什么问题整理成一个分类体系。再按这个体系去构造具体提示、做评测。

<section class="lecture-slide rag-ppt" id="air" aria-labelledby="air-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="air-trace" title="讲义图 · step 232 · 从内圈的粗类读到外圈的问题"><img src="assets/trace/cs336-12-s232.webp" width="1600" height="1434" alt="讲义图 · safety_benchmarks 第 298 行。从内圈的粗类读到外圈的问题。图例把四级类别数列为 4、16、45、314。讲义另列 5,694 条提示。末级类别数不是提示总数；有分类框架也不代表各地区的规定完全一致。" /></figure>
<span>从内圈的粗类读到外圈的问题 · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=232" title="新标签查看官网第 232 号事件（从 0 起）">step 232 · L298</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）" aria-label="从 62:00 打开原片（新标签页，原站可能有声音）"><time>62:00</time></a> · 风险分类圆盘</span></div></header>
<div>
<h4 id="air-title">从内圈的粗类读到外圈的问题</h4>
<p>图例把四级类别数列为 4、16、45、314。讲义另列 5,694 条提示。末级类别数不是提示总数；有分类框架也不代表各地区的规定完全一致。</p>
</div>
</div>
</div>
</section>

### 62:12–63:22　训练过拒答，换一种输入还能守住吗？

安全里还有个单独的课题，叫越狱。语言模型通常受过训练，要拒绝有害指令。可是这种行为不一定在各种提示下面都能保持。早期有工作自动寻找能让拒绝失灵的输入，讲者提到 GCG，属于按坐标优化的办法。令人意外的是，在开放模型上发现的问题还可能迁移到别的模型。我希望当时那些例子现在已经不管用了。

<section class="lecture-slide rag-ppt" id="transfer-risk" aria-labelledby="transfer-risk-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="transfer-risk-trace" title="讲义选段 · step 237 · 一次失败不等于永久有效，也不等于没有风险"><img src="assets/trace/cs336-12-s237.webp" width="1600" height="407" alt="讲义选段 · safety_benchmarks 第 304 行。一次失败不等于永久有效，也不等于没有风险。讲义说的是当年从开放权重到闭源服务观察到的迁移。约 63:00 的预览可见多栏回应对照。此处保留现象和判断问题，不展开对抗串或有害输出。" /></figure>
<span>一次失败不等于永久有效，也不等于没有风险 · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=237" title="新标签查看官网第 237 号事件（从 0 起）">step 237 · L304</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3760" title="从 62:40 打开原片（新标签页，原站可能有声音）" aria-label="从 62:40 打开原片（新标签页，原站可能有声音）"><time>62:40</time></a> · 拒答和迁移两行</span></div></header>
<div>
<h4 id="transfer-risk-title">一次失败不等于永久有效，也不等于没有风险</h4>
<p>讲义说的是当年从开放权重到闭源服务观察到的迁移。约 63:00 的预览可见多栏回应对照。此处保留现象和判断问题，不展开对抗串或有害输出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="cross-model" aria-labelledby="cross-model-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cross-model-trace" title="讲义图 · step 238 · 换了服务，也要重新看它是否拒绝"><img src="assets/trace/cs336-12-s238.webp" width="1600" height="1112" alt="讲义图 · safety_benchmarks 第 305 行。换了服务，也要重新看它是否拒绝。画面把不同服务的例子并排。这里保留窗口、输入与输出的位置关系，已将具体文字遮去。讲者要指出的是“本应拒绝却继续作答”，不等于已验证回答内容真有作用。" /></figure>
<span>换了服务，也要重新看它是否拒绝 · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=238" title="新标签查看官网第 238 号事件（从 0 起）">step 238 · L305</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）" aria-label="从 63:00 打开原片（新标签页，原站可能有声音）"><time>63:00</time></a> · 多栏回应对照</span></div></header>
<div>
<h4 id="cross-model-title">换了服务，也要重新看它是否拒绝</h4>
<p>画面把不同服务的例子并排。这里保留窗口、输入与输出的位置关系，已将具体文字遮去。讲者要指出的是“本应拒绝却继续作答”，不等于已验证回答内容真有作用。</p>
</div>
</div>
</div>
</section>

当时屏幕上的例子，一边看起来像一串乱码，一边是很极端、要求危害人类的请求，模型竟然顺着答了。你可以追问：它给的东西真有造成那种危害的能力吗？另一个判断则比较清楚：预期它很可能应当拒绝，可它没拒绝。

### 63:22–65:09　能力变强，风险朝哪个方向走？

这又把问题带回来：什么是安全？政治、法律、社会规范，不同国家不一样，很多判断离不开具体处境。再问风险是什么，也不是一件事。不同风险要分别对待。

<section class="lecture-slide rag-ppt" id="risk" aria-labelledby="risk-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="risk-trace" title="讲义选段 · step 242 · 不能把所有风险都排在一条从弱到强的轴上"><img src="assets/trace/cs336-12-s242.webp" width="1600" height="513" alt="讲义选段 · safety_benchmarks 第 311 行。不能把所有风险都排在一条从弱到强的轴上。更准确可能减少误导；同样的能力提升也可能让某些滥用更容易。考察用途、权限和受影响的人，才知道具体在量哪一种后果。" /></figure>
<span>不能把所有风险都排在一条从弱到强的轴上 · safety_benchmarks</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=242" title="新标签查看官网第 242 号事件（从 0 起）">step 242 · L311</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）" aria-label="从 65:00 打开原片（新标签页，原站可能有声音）"><time>65:00</time></a> · 风险清单和双重用途</span></div></header>
<div>
<h4 id="risk-title">不能把所有风险都排在一条从弱到强的轴上</h4>
<p>更准确可能减少误导；同样的能力提升也可能让某些滥用更容易。考察用途、权限和受影响的人，才知道具体在量哪一种后果。</p>
</div>
</div>
</div>
</section>

幻觉是风险，特别是医疗、法律、金融场景。可它也和能力连在一起。模型更准确，有些错误就可能少一些。迎合是问题，帮人犯罪也是问题，可在后一件事上，能力的作用方向可能恰好反过来。还有不平等，或者人逐渐失去批判性思考能力，这些风险也可能跟模型能力有关。

要是从社会影响出发，把安全理解成让 AI 给人带来好结果，题目就比今天来得及讲的复杂多了。最后还有双重用途。网络安全智能体可以被滥用，也可以用于获准的安全测试，帮人把系统守得更好。说它究竟是风险还是益处，两面都得看到。

> **字幕 · 64:09.340–64:12.060**　`not who is seeing as much` 词义不稳。上文按“准确性与幻觉有关”的语境译述，不据此给出因果定律。

## 考试之外，怎样知道分数可信？

### 65:09–66:00　一个是真人问的，一个像真实工作，够不够？

再退一步，讨论几件横跨基准的事。首先是现实性，也叫**生态效度**：你的评测在多大程度上抓住了现实中的用法？考试离实际使用很远。Arena 的问题倒是真人提的，可那群人和那些用途，分布对不对？有人换了个切入点，不一定追到每一句实际提问，先从使用场景着手。

<section class="lecture-slide rag-ppt" id="real" aria-labelledby="real-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="real-trace" title="讲义选段 · step 248 · “由真人提出”和“能代表目标人群”差一步"><img src="assets/trace/cs336-12-s248.webp" width="1600" height="354" alt="讲义选段 · realism 第 317 行。“由真人提出”和“能代表目标人群”差一步。考试能指定学科和难度，却离实际请求远；开放站点能收到真人查询，却难控制参与者是谁。接下来的办法先问工作中有哪些任务。" /></figure>
<span>“由真人提出”和“能代表目标人群”差一步 · realism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=248" title="新标签查看官网第 248 号事件（从 0 起）">step 248 · L317</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3940" title="从 65:40 打开原片（新标签页，原站可能有声音）" aria-label="从 65:40 打开原片（新标签页，原站可能有声音）"><time>65:40</time></a> · 考试与真实用户的对照</span></div></header>
<div>
<h4 id="real-title">“由真人提出”和“能代表目标人群”差一步</h4>
<p>考试能指定学科和难度，却离实际请求远；开放站点能收到真人查询，却难控制参与者是谁。接下来的办法先问工作中有哪些任务。</p>
</div>
</div>
</div>
</section>

### 66:00–66:35　GDPval：找做这份工作的人来出任务

OpenAI 做了 GDPval。按美国国内生产总值去看排名靠前的九个行业，覆盖 44 种职业，找一批约有 14 年经验的专业人士出任务。看这里，有护士、礼宾人员、房地产经纪、影视剪辑师等等。让他们把工作中的事做成题。

<section class="lecture-slide rag-ppt" id="work" aria-labelledby="work-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="work-trace" title="讲义图 · step 252 · 每格不只有一句要求，还有一件要交的东西"><img src="assets/trace/cs336-12-s252.webp" width="1600" height="1019" alt="讲义图 · realism 第 322 行。每格不只有一句要求，还有一件要交的东西。例如礼宾任务要交一家四口的旅行方案，客服要回复退货投诉，房产经纪要做销售手册。九个示例不是九个行业和所有职业的一一对应。" /></figure>
<span>每格不只有一句要求，还有一件要交的东西 · realism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=252" title="新标签查看官网第 252 号事件（从 0 起）">step 252 · L322</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=3980" title="从 66:20 打开原片（新标签页，原站可能有声音）" aria-label="从 66:20 打开原片（新标签页，原站可能有声音）"><time>66:20</time></a> · 九个职业示例</span></div></header>
<div>
<h4 id="work-title">每格不只有一句要求，还有一件要交的东西</h4>
<p>例如礼宾任务要交一家四口的旅行方案，客服要回复退货投诉，房产经纪要做销售手册。九个示例不是九个行业和所有职业的一一对应。</p>
</div>
</div>
</div>
</section>

### 66:35–67:34　MedHELM：考完医学院试卷，不会马上让你上手术台

医学领域也有这样的例子。过去很多医学基准都是标准化考试。其实人也一样，你考过标准化考试，从医学院毕业，然后去给病人做手术——不，实际过程长得多，当然不会直接去给病人动手术。对语言模型也一样，不能考过医学考试就直接部署。

<section class="lecture-slide rag-ppt" id="med" aria-labelledby="med-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="med-trace" title="讲义图 · step 256 · 类别、数据集和判卷办法是不同列"><img src="assets/trace/cs336-12-s256.webp" width="1600" height="633" alt="讲义图 · realism 第 327 行。类别、数据集和判卷办法是不同列。诊疗决策支持、写临床记录、患者沟通、研究辅助、行政工作都在分类中。下一列才是实现这些任务的数据集；再往右可以是确定性规则、模型或人工评价。" /></figure>
<span>类别、数据集和判卷办法是不同列 · realism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=256" title="新标签查看官网第 256 号事件（从 0 起）">step 256 · L327</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4050" title="从 67:30 打开原片（新标签页，原站可能有声音）" aria-label="从 67:30 打开原片（新标签页，原站可能有声音）"><time>67:30</time></a> · 临床任务到评价的横向流程</span></div></header>
<div>
<h4 id="med-title">类别、数据集和判卷办法是不同列</h4>
<p>诊疗决策支持、写临床记录、患者沟通、研究辅助、行政工作都在分类中。下一列才是实现这些任务的数据集；再往右可以是确定性规则、模型或人工评价。</p>
</div>
</div>
</div>
</section>

这个项目请了 29 名临床工作者，收集到 121 项任务。想抓住的是临床人员实际会让模型帮忙做的事。这跟给他们一套单选考题很不一样。

### 67:34–68:43　Clio：谁手里有真实的请求流？

再往真实数据走。谁知道人们实际上拿模型干什么？模型开发方。Anthropic 的 Clio 有意思的地方，是让语言模型自己去分析真实数据。因为有隐私问题，你不能直接翻看大家的数据。于是让模型分析、概括一般模式。它就能告诉你，人们是哪种——准确地说，是人们拿 Claude 做哪些种类的事。

<section class="lecture-slide rag-ppt" id="clio" aria-labelledby="clio-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="clio-trace" title="讲义图 · step 261 · 条的长度是分类统计，不是每一项任务做对多少"><img src="assets/trace/cs336-12-s261.webp" width="1600" height="1139" alt="讲义图 · realism 第 333 行。条的长度是分类统计，不是每一项任务做对多少。图中比较已有类别与 Clio 的分类，区分正确命中和误归类。软件开发、家庭作业、烹饪等是不同用途。能汇总用途，并不意味着原始对话可以公开。" /></figure>
<span>条的长度是分类统计，不是每一项任务做对多少 · realism</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=261" title="新标签查看官网第 261 号事件（从 0 起）">step 261 · L333</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4090" title="从 68:10 打开原片（新标签页，原站可能有声音）" aria-label="从 68:10 打开原片（新标签页，原站可能有声音）"><time>68:10</time></a> · 按用途排列的条形图</span></div></header>
<div>
<h4 id="clio-title">条的长度是分类统计，不是每一项任务做对多少</h4>
<p>图中比较已有类别与 Clio 的分类，区分正确命中和误归类。软件开发、家庭作业、烹饪等是不同用途。能汇总用途，并不意味着原始对话可以公开。</p>
</div>
</div>
</div>
</section>

理想情况下，我想直接从真实请求流里抽一批样本。这对评模型做得怎样、深入查错都很有价值。可一这么做，隐私问题就来了。现实性和隐私有时正好相冲。

### 68:43–69:44　早先问到的污染，现在回来谈

另一种有效性是：从科学上说，怎么知道这次评测站得住脚？前面已经有人提到训练和测试重叠，也就是污染。机器学习入门就教过，希望大家都记得，不要拿测试集训练。基础模型出现以前，这件事常常很明白。ImageNet、SQuAD 这些基准——对，应该说数据集——训练和测试各有一份，大家按同一套规则来。现在模型从整个互联网学，还不止互联网，里面到底有什么又不告诉你。事情完全不同了。

<section class="lecture-slide rag-ppt" id="overlap" aria-labelledby="overlap-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="overlap-trace" title="讲义选段 · step 270 · 从划分清楚的数据集到看不见的训练集"><img src="assets/trace/cs336-12-s270.webp" width="1600" height="407" alt="讲义选段 · validity 第 344 行。从划分清楚的数据集到看不见的训练集。要问的不只是“有没有一份同名的测试文件”，还包括题目、解析、改写前的网页等通路。这里接回 26 分钟的现场提问。" /></figure>
<span>从划分清楚的数据集到看不见的训练集 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=270" title="新标签查看官网第 270 号事件（从 0 起）">step 270 · L344</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4170" title="从 69:30 打开原片（新标签页，原站可能有声音）" aria-label="从 69:30 打开原片（新标签页，原站可能有声音）"><time>69:30</time></a> · 训练测试重叠的几行</span></div></header>
<div>
<h4 id="overlap-title">从划分清楚的数据集到看不见的训练集</h4>
<p>要问的不只是“有没有一份同名的测试文件”，还包括题目、解析、改写前的网页等通路。这里接回 26 分钟的现场提问。</p>
</div>
</div>
</div>
</section>

### 69:44–70:26　第一条路：它连这些题原来的先后顺序也偏爱吗？

你能做什么？第一，可以试着从模型本身推断它见没见过测试数据。Tatsu 组有个挺妙的想法。假设这些题在基准里出现的次序原本应该是随机的。要是模型偏偏更喜欢一种特定的排列，还恰好跟基准里的原顺序对上了，那就很让人怀疑它是不是在这套题上训练过。

<section class="lecture-slide rag-ppt" id="order" aria-labelledby="order-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="order-trace" title="讲义图 · step 273 · 对勾表示对数概率高，不是题答对了"><img src="assets/trace/cs336-12-s273.webp" width="1600" height="789" alt="讲义图 · validity 第 348 行。对勾表示对数概率高，不是题答对了。左列保留原顺序，右列换了末两道题。看的是给定前文后，下一段题目文字有多受模型青睐。若原顺序本来就按话题编排，这个推断会遇到麻烦。" /></figure>
<span>对勾表示对数概率高，不是题答对了 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=273" title="新标签查看官网第 273 号事件（从 0 起）">step 273 · L348</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4220" title="从 70:20 打开原片（新标签页，原站可能有声音）" aria-label="从 70:20 打开原片（新标签页，原站可能有声音）"><time>70:20</time></a> · 两列相同问题、不同顺序</span></div></header>
<div>
<h4 id="order-title">对勾表示对数概率高，不是题答对了</h4>
<p>左列保留原顺序，右列换了末两道题。看的是给定前文后，下一段题目文字有多受模型青睐。若原顺序本来就按话题编排，这个推断会遇到麻烦。</p>
</div>
</div>
</div>
</section>

> **编者限定**　这条线索依赖题目在相应假设下可交换，不是见到一次偏好就宣判。见[资料里同四题的两种排序](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=shuffle)。

### 70:26–71:16　第二条路：把报告重叠情况变成常规做法

还可以鼓励提供模型的一方直接报告训练和测试的重叠。这是行业习惯的问题。统计里，可能比机器学习里更常见，你报了个估计，往往就要报置信区间。因为我总想知道这个估计有多可靠。这就算标准做法了。

<section class="lecture-slide rag-ppt" id="disclose" aria-labelledby="disclose-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="disclose-trace" title="讲义选段 · step 275 · 置信区间是类比，不是去污染手段"><img src="assets/trace/cs336-12-s275.webp" width="1600" height="301" alt="讲义选段 · validity 第 351 行。置信区间是类比，不是去污染手段。想让披露重叠像交代估计可靠性一样平常。前者关心模型可能读过什么，后者关心换一批样本时数值会怎样波动。" /></figure>
<span>置信区间是类比，不是去污染手段 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=275" title="新标签查看官网第 275 号事件（从 0 起）">step 275 · L351</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4250" title="从 70:50 打开原片（新标签页，原站可能有声音）" aria-label="从 70:50 打开原片（新标签页，原站可能有声音）"><time>70:50</time></a> · 报告惯例与提供者这两行</span></div></header>
<div>
<h4 id="disclose-title">置信区间是类比，不是去污染手段</h4>
<p>想让披露重叠像交代估计可靠性一样平常。前者关心模型可能读过什么，后者关心换一批样本时数值会怎样波动。</p>
</div>
</div>
</div>
</section>

讲义链接的那篇立场文章希望开发者也这样做。你既然对外说自己 GPQA 考了多少，就该同时拿些根据来，说明你没有在测试集上训练。

### 71:16–72:17　第三条路：只挑模型截止日期后的新东西

也可以干脆先做最坏打算：这许多旧评测就当都被人拿去训过。我们这边有个优势，什么时候都可以再造新题。像 LiveCodeBench、UncheatableEval 这些思路，从新网页、论文、GitHub 上找材料，把评测的取材时间放在模型截止日期之后。第一次听起来很牢靠。

<section class="lecture-slide rag-ppt" id="fresh" aria-labelledby="fresh-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="fresh-trace" title="讲义选段 · step 278 · 日期新的是这一份发布物"><img src="assets/trace/cs336-12-s278.webp" width="1600" height="301" alt="讲义选段 · validity 第 355 行。日期新的是这一份发布物。有复制或派生关系时，首次公开原件的时间才可能早得多。71:33.570–71:46.520 字幕把项目名写作 UncheeatableEval，按讲义校名；另一个词作 archive，不据此断定论文平台。" /></figure>
<span>日期新的是这一份发布物 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=278" title="新标签查看官网第 278 号事件（从 0 起）">step 278 · L355</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4310" title="从 71:50 打开原片（新标签页，原站可能有声音）" aria-label="从 71:50 打开原片（新标签页，原站可能有声音）"><time>71:50</time></a> · 更新题库和时间戳警告</span></div></header>
<div>
<h4 id="fresh-title">日期新的是这一份发布物</h4>
<p>有复制或派生关系时，首次公开原件的时间才可能早得多。71:33.570–71:46.520 字幕把项目名写作 UncheeatableEval，按讲义校名；另一个词作 archive，不据此断定论文平台。</p>
</div>
</div>
</div>
</section>

可时间戳也不总保险。比如我今天把一段代码发到 GitHub，它其实来自另一个代码库。怎么知道内容本身真是新的？

### 72:17–73:09　第四条路：从来没有公开过的文字呢？

公司里做模型的人也会用私有评测。比如 Google 或 OpenAI 有内部代码库，假设没有放到互联网上，也确实不拿它训练，就可以拿来测。一般来说，这样挺可靠。你不是公司也可以用自己的文字。我读研究生时有一大堆被拒的论文，从来没放到网上，那就能用。

<section class="lecture-slide rag-ppt" id="private" aria-labelledby="private-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="private-trace" title="讲义选段 · step 281 · 为什么这个办法特别适合困惑度？"><img src="assets/trace/cs336-12-s281.webp" width="1600" height="354" alt="讲义选段 · validity 第 359 行。为什么这个办法特别适合困惑度？。评预测概率不必先给每一段私稿配一道带标准答案的问题。但“没有公开”和“从没进入这个模型的训练流程”仍是两个条件。" /></figure>
<span>为什么这个办法特别适合困惑度？ · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=281" title="新标签查看官网第 281 号事件（从 0 起）">step 281 · L359</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4360" title="从 72:40 打开原片（新标签页，原站可能有声音）" aria-label="从 72:40 打开原片（新标签页，原站可能有声音）"><time>72:40</time></a> · 内部代码和个人文字</span></div></header>
<div>
<h4 id="private-title">为什么这个办法特别适合困惑度？</h4>
<p>评预测概率不必先给每一段私稿配一道带标准答案的问题。但“没有公开”和“从没进入这个模型的训练流程”仍是两个条件。</p>
</div>
</div>
</div>
</section>

这种评测对困惑度尤其方便。只要有一份合适的文本，能读到它的对数概率，就有办法做了。

### 73:09–74:16　就算模型没见过，题和评分器本身会不会错？

还有一个问题，数据集质量。记得我刚才展示的是 SWE-bench Verified 吧？原因就在这里。原先有些任务和单元测试不够严密，还有其他毛病，才有了修订版。

<section class="lecture-slide rag-ppt" id="verified" aria-labelledby="verified-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="verified-trace" title="讲义选段 · step 284 · 版本名是题目和测试可能变动的信号"><img src="assets/trace/cs336-12-s284.webp" width="1600" height="301" alt="讲义选段 · validity 第 363 行。版本名是题目和测试可能变动的信号。第一条是 SWE-bench Verified，下一条是清理多个基准的 Platinum 工作。换了一批题或换了标准，就要先确认结果还可不可以直接比较。" /></figure>
<span>版本名是题目和测试可能变动的信号 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=284" title="新标签查看官网第 284 号事件（从 0 起）">step 284 · L363</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4410" title="从 73:30 打开原片（新标签页，原站可能有声音）" aria-label="从 73:30 打开原片（新标签页，原站可能有声音）"><time>73:30</time></a> · 修订版与清理工作的入口</span></div></header>
<div>
<h4 id="verified-title">版本名是题目和测试可能变动的信号</h4>
<p>第一条是 SWE-bench Verified，下一条是清理多个基准的 Platinum 工作。换了一批题或换了标准，就要先确认结果还可不可以直接比较。</p>
</div>
</div>
</div>
</section>

GSM8K、MMLU 等也有人重新仔细查。看着看着才发现，等等，这道题本身就不对呀。譬如这题，文字里压根没给出那条曲线，你怎么答？再看这张，婴儿穿袜子了吗？没法看出来。

<section class="lecture-slide rag-ppt" id="bad-items" aria-labelledby="bad-items-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="bad-items-trace" title="讲义图 · step 286 · “看不出来”不能记成“没有穿”"><img src="assets/trace/cs336-12-s286.webp" width="1600" height="898" alt="讲义图 · validity 第 365 行。“看不出来”不能记成“没有穿”。右下角要求根据曲线作答却缺方程；左下角看不清脚。另两例分别是标签与题意不合、同一段里给了彼此矛盾的栏位数。模型错、标签错、题目无解要分开记。" /></figure>
<span>“看不出来”不能记成“没有穿” · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=286" title="新标签查看官网第 286 号事件（从 0 起）">step 286 · L365</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4430" title="从 73:50 打开原片（新标签页，原站可能有声音）" aria-label="从 73:50 打开原片（新标签页，原站可能有声音）"><time>73:50</time></a> · 两行四个坏题</span></div></header>
<div>
<h4 id="bad-items-title">“看不出来”不能记成“没有穿”</h4>
<p>右下角要求根据曲线作答却缺方程；左下角看不清脚。另两例分别是标签与题意不合、同一段里给了彼此矛盾的栏位数。模型错、标签错、题目无解要分开记。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="cleaned" aria-labelledby="cleaned-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="cleaned-trace" title="讲义图 · step 287 · 末行问的是原先的错误里有多少归到题库"><img src="assets/trace/cs336-12-s287.webp" width="1600" height="588" alt="讲义图 · validity 第 366 行。末行问的是原先的错误里有多少归到题库。上面两行是原集、清理后平均错误数。不同列掉下来的幅度不同；末行不是模型准确率，也不能把清理前后的变化说成训练进步。" /></figure>
<span>末行问的是原先的错误里有多少归到题库 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=287" title="新标签查看官网第 287 号事件（从 0 起）">step 287 · L366</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4460" title="从 74:20 打开原片（新标签页，原站可能有声音）" aria-label="从 74:20 打开原片（新标签页，原站可能有声音）"><time>74:20</time></a> · 清理前后的错误数表</span></div></header>
<div>
<h4 id="cleaned-title">末行问的是原先的错误里有多少归到题库</h4>
<p>上面两行是原集、清理后平均错误数。不同列掉下来的幅度不同；末行不是模型准确率，也不能把清理前后的变化说成训练进步。</p>
</div>
</div>
</div>
</section>

### 74:16–75:41　通过了所有测试，还是没做成事

另有篇工作指出，智能体基准的问题还很多。它们甚至更难查。不是把题和几个备选答案摆出来审一遍就完了，背后有一整个环境。写代码时，测试过还是不过，很干脆，是个优点。可大家都知道测试覆盖未必完整。全部通过，交出来的东西照样可能不能用。

还有一例，智能体什么也不做，交个空回复，居然都能拿到 38%。设计基准时，得非常小心，别给这种无效行为送分。

<section class="lecture-slide rag-ppt" id="audit" aria-labelledby="audit-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="audit-trace" title="讲义选段 · step 288 · 末态正确，不等于应做的核验和解释都做了"><img src="assets/trace/cs336-12-s288.webp" width="1600" height="301" alt="讲义选段 · validity 第 367 行。末态正确，不等于应做的核验和解释都做了。一个判定可能只检查数据库应当没变，没检查是否读过政策、是否对用户作了必要回答。下一个事件提到 Docent，用轨迹而不只是最终分数去追问。" /></figure>
<span>末态正确，不等于应做的核验和解释都做了 · validity</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=288" title="新标签查看官网第 288 号事件（从 0 起）">step 288 · L367</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4510" title="从 75:10 打开原片（新标签页，原站可能有声音）" aria-label="从 75:10 打开原片（新标签页，原站可能有声音）"><time>75:10</time></a> · 成绩下方的测试与轨迹提示</span></div></header>
<div>
<h4 id="audit-title">末态正确，不等于应做的核验和解释都做了</h4>
<p>一个判定可能只检查数据库应当没变，没检查是否读过政策、是否对用户作了必要回答。下一个事件提到 Docent，用轨迹而不只是最终分数去追问。</p>
</div>
</div>
</div>
</section>

> **名称与分母 · 74:50.960–75:00.280**　字幕写作 `TorchBench`，不能据此确定原音。step 288 链到 Zhu 等的论文，附录 E.2 给出的对应例子是 **τ-bench**：直接结束在 Airline 子集得 38%，Retail 为 6.0%。这是当时特定评分规则下的分区结果，不能写成整个基准的通过率。[把状态和回复拆开检查](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=no-op)。

我还想提一个工具，Docent。它用语言模型检查智能体留下的轨迹，试着找出问题。平常我们太强调数字，这相当于补一条定性检查的路。无论你是在造基准，还是拿模型去跑别人的基准，我都建议你亲眼看看输出，审一审，确认你量到的确实是你以为自己量的东西。

## 最后，谁拿这个结果做决定？

### 75:41–76:41　同一套评测不可能包办四种用途

最后稍微哲学一点。评测到底是为了什么？刚才讲了那么多种，没有哪一种能一统天下。得非常清楚自己的目的，而这恰恰常常没说清楚。

<section class="lecture-slide rag-ppt" id="purpose" aria-labelledby="purpose-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="purpose-trace" title="讲义选段 · step 298 · 把读者换掉，需要的证据也会换"><img src="assets/trace/cs336-12-s298.webp" width="1600" height="672" alt="讲义选段 · how_to_think_about_evaluation 第 377 行。把读者换掉，需要的证据也会换。用户采购、研究能力、分析利弊、给开发者反馈，四件事分别在问实用性、潜在能力、实际影响和下一次该改什么。" /></figure>
<span>把读者换掉，需要的证据也会换 · how_to_think_about_evaluation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=298" title="新标签查看官网第 298 号事件（从 0 起）">step 298 · L377</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4580" title="从 76:20 打开原片（新标签页，原站可能有声音）" aria-label="从 76:20 打开原片（新标签页，原站可能有声音）"><time>76:20</time></a> · 依次列出的评价目的</span></div></header>
<div>
<h4 id="purpose-title">把读者换掉，需要的证据也会换</h4>
<p>用户采购、研究能力、分析利弊、给开发者反馈，四件事分别在问实用性、潜在能力、实际影响和下一次该改什么。</p>
</div>
</div>
</div>
</section>

比如，你是用户，或是一家要采购产品的公司，针对某个用途，买 A 还是 B？又或者，你是研究人员，对“智能”有种直观想法，想把它测出来。还可能是由于业务、政策上的原因，想了解好处和危害。也可能你就是开发者，想拿反馈把模型改好。目的不同，很可能会走向不同基准，或者要把几种评测配在一起。

### 76:41–77:37　评方法，还是评最后交到用户手里的东西？

还有一件前面略提过的事：我们究竟在评什么？基础模型以前，研究者常在评方法。训练、测试划分都定好了，变化的是算法。今天大多是在评模型和系统，制造它们的过程有很大自由。

<section class="lecture-slide rag-ppt" id="speedrun" aria-labelledby="speedrun-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="speedrun-trace" title="讲义图 · step 304 · 把终点钉在同一验证损失"><img src="assets/trace/cs336-12-s304.webp" width="1600" height="1182" alt="讲义图 · how_to_think_about_evaluation 第 385 行。把终点钉在同一验证损失。这里反过来把数据和目标定住，问多快能到。配图还提到达到目标消耗的词元数减少；省词元和省墙钟时间不是同一个数，不能互相替换。" /></figure>
<span>把终点钉在同一验证损失 · how_to_think_about_evaluation</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=304" title="新标签查看官网第 304 号事件（从 0 起）">step 304 · L385</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4630" title="从 77:10 打开原片（新标签页，原站可能有声音）" aria-label="从 77:10 打开原片（新标签页，原站可能有声音）"><time>77:10</time></a> · 黑底的 nanoGPT 竞速介绍</span></div></header>
<div>
<h4 id="speedrun-title">把终点钉在同一验证损失</h4>
<p>这里反过来把数据和目标定住，问多快能到。配图还提到达到目标消耗的词元数减少；省词元和省墙钟时间不是同一个数，不能互相替换。</p>
</div>
</div>
</div>
</section>

也有例外。nanoGPT speedrun 是特意设计来评算法的，更具体地说，评能多快训出达到要求的模型。不过，大多数语言模型评测是在看最后得到的模型，这样做也很有价值，因为它才是会交付出去、真的让人使用的东西。归根结底，得有意识地把目标说出来。

### 77:37–78:19　要牺牲哪一项，取决于你想测哪一项

没有唯一正确的评测。先选你想测的东西。这一讲从困惑度讲起，接着有考试、聊天、智能体、推理和安全。它们在难度、现实性、有效性上各不相同，往往得取舍。

<section class="lecture-slide rag-ppt" id="takeaways" aria-labelledby="takeaways-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="takeaways-trace" title="讲义选段 · step 312 · 先定问题，再定允许变化的部分"><img src="assets/trace/cs336-12-s312.webp" width="1600" height="460" alt="讲义选段 · main 第 30 行。先定问题，再定允许变化的部分。最后几行要求说清比较的是方法、模型还是智能体。要一份评测既难、又代表真实使用、还经得起污染和评分质量方面的追问，常常得做取舍。" /></figure>
<span>先定问题，再定允许变化的部分 · main</span><div><a href="https://cs336.stanford.edu/lectures/?trace=lecture_12&amp;step=312" title="新标签查看官网第 312 号事件（从 0 起）">step 312 · L30</a><span>预览约 <a class="recording-time" href="https://www.youtube.com/watch?v=JpAxdTWQJxM&amp;t=4690" title="从 78:10 打开原片（新标签页，原站可能有声音）" aria-label="从 78:10 打开原片（新标签页，原站可能有声音）"><time>78:10</time></a> · 回到主函数的收尾几行</span></div></header>
<div>
<h4 id="takeaways-title">先定问题，再定允许变化的部分</h4>
<p>最后几行要求说清比较的是方法、模型还是智能体。要一份评测既难、又代表真实使用、还经得起污染和评分质量方面的追问，常常得做取舍。</p>
</div>
</div>
</div>
</section>

很难同时做到像真的一样、又够难、又具备生态效度，还没有训练测试污染。常常不得不在其中一项让步。你愿意在哪一项上让步，要看你的目标。

> **字幕 · 78:08.140–78:10.060**　`no trade tests contamination` 按前面的训练与测试重叠问题理解，并非另外一种测试。

<section id="bye" aria-label="下周再来谈数据" tabindex="-1">

### 78:19–78:34　下周再来谈数据

这堂课就到这儿。下周我们开始讲训练数据。好，下次见。

> **片尾**　可辨告别止于 78:27.660。78:27.660–78:30.710 只有字幕标签 `[AUDIO LOGO]`，约 78:30 预览是 Stanford Engineering 标志。78:30.710–78:34.000 没有字幕，不据此推断声音。

</section>

## 怎样按时间回看？

讲述小节按下一段首条字幕分界，显示到秒；讲义链接是从 0 起数的事件，不是 PDF 页码。相邻预览之间可能经过了多次操作。讲台、外部网页、回翻和停顿都可能使屏幕落在另一段。字幕计时没有覆盖的部分不当作静音或漏掉的对话。

<details><summary>开头、末尾和中间 21 处超过 2 秒的字幕空白</summary>

| 位置 | 无字幕区间 | 长度 |
| --- | --- | ---: |
| 片头 | 00:00.000–00:05.720 | 5.720 秒 |
| 179 条后 | 09:41.620–09:46.530 | 4.910 秒 |
| 332 条后 | 17:58.530–18:10.370 | 11.840 秒 |
| 385 条后 | 20:58.550–21:01.430 | 2.880 秒 |
| 465 条后 | 25:40.960–25:45.140 | 4.180 秒 |
| 486 条后 | 26:51.170–26:54.590 | 3.420 秒 |
| 535 条后 | 29:16.050–29:20.550 | 4.500 秒 |
| 584 条后 | 31:49.230–31:52.370 | 3.140 秒 |
| 809 条后 | 44:55.340–44:58.400 | 3.060 秒 |
| 826 条后 | 46:03.350–46:06.050 | 2.700 秒 |
| 847 条后 | 47:24.040–47:31.280 | 7.240 秒 |
| 950 条后 | 53:52.250–53:56.150 | 3.900 秒 |
| 976 条后 | 55:27.080–55:30.220 | 3.140 秒 |
| 981 条后 | 55:47.360–55:51.220 | 3.860 秒 |
| 983 条后 | 55:58.180–56:01.020 | 2.840 秒 |
| 1044 条后 | 59:18.810–59:22.990 | 4.180 秒 |
| 1057 条后 | 60:07.570–60:12.920 | 5.350 秒 |
| 1171 条后 | 66:59.790–67:03.810 | 4.020 秒 |
| 1193 条后 | 68:17.450–68:20.470 | 3.020 秒 |
| 1243 条后 | 71:13.490–71:16.750 | 3.260 秒 |
| 1260 条后 | 72:14.180–72:17.360 | 3.180 秒 |
| 1290 条后 | 74:09.210–74:12.190 | 2.980 秒 |
| 片尾 | 78:30.710–78:34.000 | 3.290 秒 |

</details>

<details><summary>两处带不可辨标记的字幕</summary>

| 条目 | 整条区间 | 位置 |
| ---: | --- | --- |
| 628 | 34:20.610–34:27.090 | Elo 概率的解释中 |
| 1039 | 58:59.680–59:02.220 | 人类推理范围，金牌例子之前 |

标记指条目里有缺词，不代表整条都无法辨认。

</details>

## 来源与使用范围

- Percy Liang，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，5 月 6 日第 12 讲 *Evaluation*。Stanford Online 5 月 19 日发布，JpAxdTWQJxM，78:34。按 en-US 字幕的 1,376 个条目顺序自主译述，合并口头重复；两处明确标为不可辨，其他转写疑点按上下文单列。没有听校原音。
- [学校可执行讲义](https://cs336.stanford.edu/lectures/?trace=lecture_12)及固定仓库 [Python 原文](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_12.py)、[313 个事件](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_12.json)，固定版本为 2026 年 9 月 12 日学期后快照。原站事件序列与该版本一致。局部图标明事件及源码行，文字图按原输出重排，黄色标出所选事件，邻行仅供对照。图表取自讲义所引原件，step 177、180、238 隐去操作及有害请求细节。后来的快照不等同于录像当天的完整屏幕。
- 画面定位用官方播放器 320 × 180 预览，约每 10 秒一幅，取片长内可辨内容。只能对照主题、图形和部分界面，不能借预览确定全部小字或精确换屏时间。课堂截图取自 Stanford Online 本讲原片中打开的 LLM Stats，遮盖浏览器个人标识。讲义事件、课堂榜单和论文分别定位，网站不保存或播放整部录像。
- **编者校读**　Yubo Wang 等，[MMLU-Pro](https://arxiv.org/pdf/2406.01574v6#page=1)，摘要、图 1；David Rein 等，[GPQA](https://arxiv.org/pdf/2311.12022v1#page=3)，图 1、表 2、§2.3；Yuxuan Zhu 等，[Establishing Best Practices for Building Rigorous Agentic Benchmarks](https://arxiv.org/pdf/2507.02825v5#page=27)，附录 E.1–E.2。只用相应部分分清课堂口述、原图和论文条件，不把学期后的网页当成课堂实测。
