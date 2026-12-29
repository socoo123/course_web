---
source: Radford 等 · Learning Transferable Visual Models From Natural Language Supervision（2103.00020v1）；Liu 等 · Visual Instruction Tuning（2304.08485v2）
license: CLIP 自主精读，不作逐段翻译。LLaVA 指定核心中译与编者改编遵循 CC BY 4.0，署名、版本与改动见页底。
status: 核心与选读由编者划分；第二篇仅指定核心为译文。图中算例非训练实测，文中论文结果限于原评测条件。
---

# 一张照片，能用来出哪几种题？

给你一张停车场的照片。旁边停着一辆车，车外摆了几只行李箱。

- 给两段话，一段说“在车旁装行李”，一段说“在机场传送带等行李”。**哪一段和照片配套？** 这道题可以靠两个向量的相似度作答。
- 只问“他们遇到了什么难处？”没有列备选项。得决定写哪些字、怎样把它们连起来、何时停笔。答“得把箱子装进车里”还算有依据，答“后备箱只剩十厘米”就得另找证据。

CLIP 解决的是第一种学习问题。LLaVA 借用它的视觉塔，却换了图片进入模型的位置，也换了最后判对错的办法。[直接去看：教师生成行李箱问题时看见了什么](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=teacher-view)

<style>
.rag-reel {margin:1.45em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:4.5rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-toolbar button[type=reset] {min-height:44px}
.rag-controls,.rag-frames {display:grid; min-width:0}
.rag-reel .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:4px}
.rag-frames .study-figure > button > span {font-size:13px; line-height:1.5}
.rag-frames .study-figure > button > span > span:first-child {overflow-wrap:anywhere}
.rag-reel .rag-frames p {line-height:1.8; text-wrap:pretty}
.rag-reel .rag-frames figure img {border-radius:10px}
.rag-frames > div > p {align-self:center}
.rag-controls > div,.rag-frames > div {grid-area:1/1; display:grid; align-items:center; min-width:0}
.rag-controls > div {grid-template-columns:repeat(3,1fr); gap:.4rem}
.rag-controls :is(label,button) {display:grid; place-items:center; position:relative; min-width:4.5rem; min-height:2.75rem; border:1px solid rgb(var(--line-strong)); border-radius:7px; font-size:14px; color:rgb(var(--ink)); font-weight:500}
.rag-controls label:hover {background:rgb(var(--surface-2))}
.rag-controls label.rag-action {background:rgb(var(--ink)); color:rgb(var(--bg)); border-color:transparent; font-weight:600}
.rag-controls label.rag-action:hover {opacity:.88}
.rag-controls button:disabled {opacity:.45}
.rag-controls input {position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer}
.rag-controls label:has(:focus-visible) {outline:2px solid rgb(var(--course)); outline-offset:2px}
.rag-frames > div {grid-template-columns:54% minmax(0,1fr); gap:1.5rem}
.reading .rag-frames .study-figure {margin:0}
.reading .rag-frames .figure-open img {background:none; border:0}
.rag-frames p strong {display:block; margin-bottom:.55em}
@container (max-width:31rem) {
.rag-controls {width:100%}
.rag-frames > div {grid-template-columns:minmax(0,1fr); gap:.5rem; align-content:start}
.reading .rag-frames p {margin:.5em 0}
}
/* 步进与暂停都定格在指定帧。继续时从这一帧开始，控件、图和解说共用时钟。 */
.rag-reel :is(.rag-step,.rag-keys),.rag-reel:has(:checked) :is(.rag-overview,.rag-initial) {visibility:hidden}
.rag-reel:not(:has(:checked)) button[type=reset] {visibility:hidden}
.rag-reel:has([value^=hold]:checked) .rag-pause,.rag-reel:not(:has([value^=hold]:checked)) .rag-resume,
.rag-reel:has([value=again]:checked) .rag-again,.rag-reel:not(:has([value=again]:checked)) .rag-repeat {display:none}
@keyframes rag-run {from,to {visibility:visible}}
@keyframes rag-again {from,to {visibility:visible}}
@keyframes rag-still {from,to {visibility:visible}}
.rag-reel:has([value=again]:checked) {--take:rag-again}
.rag-reel:has([value^=hold]:checked) {--take:rag-still; --state:paused}
.rag-reel:has([value$="-2"]:checked) {--from:5s}
.rag-reel:has([value$="-3"]:checked) {--from:10s}
.rag-reel:has([value$="-4"]:checked) {--from:15s}
.rag-reel:has([value$="-5"]:checked) {--from:20s}
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:no-preference) {
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:cs336-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes cs336-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

## 第一篇：CLIP 自主精读

### 1. 网上有一亿张照片，为什么还嫌配文不够用？　§§2.1–2.2

自然语言监督的关键不在“有监督”还是“自监督”的叫法。人本来就在给照片配标题、写说明，未必同意把它们整理成统一的类别编号。把这些文字用起来，一方面省下逐张按同一套类目投票的工作，另一方面让表征和语言中的概念建立联系。以后想换一道分类题，可以试着改文字。

代价是监督很不干净。COCO、Visual Genome 当时各有约十万级训练照片，标注丰富但规模有限。YFCC100M 有约一亿张，可标题可能只是相机文件名，说明可能是曝光参数。保留英语自然语言标题或描述以后，论文说只剩约一千五百万张。

<form class="rag-reel" id="query-sieve" tabindex="-1" aria-labelledby="query-sieve-title">
<div class="rag-toolbar">
<strong id="query-sieve-title">一个查询收两条，就一定收满六条吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="query-sieve-full" title="一个查询收两条，就一定收满六条吗？"><img src="assets/papers/query-sieve.svg" width="500" height="390" alt="三组互不重叠的候选，按查询分行；每个小方块是一对图片与文字。上限不是配额，更不是实际采样数。" /></figure>
<p><strong>缩小 WIT 的封顶规则</strong>三组互不重叠的候选，按查询分行；每个小方块是一对图片与文字。上限不是配额，更不是实际采样数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="query-sieve-1" title="1 / 4　先搜出候选"><img src="assets/papers/query-sieve-1.svg" width="500" height="390" alt="搜“行李”得到五对，“停车场”两对，“车顶架”一对。共八对，第一组占了大半。" /></figure>
<p><strong>先搜出候选</strong>搜“行李”得到五对，“停车场”两对，“车顶架”一对。共八对，第一组占了大半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="query-sieve-2" title="2 / 4　给每一排放同一条界线"><img src="assets/papers/query-sieve-2.svg" width="500" height="390" alt="每个查询至多取两对。竖线两边的候选仍看得见，第三排并没有第二对可取。" /></figure>
<p><strong>给每一排放同一条界线</strong>每个查询至多取两对。竖线两边的候选仍看得见，第三排并没有第二对可取。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="query-sieve-3" title="3 / 4　只留线内的配对"><img src="assets/papers/query-sieve-3.svg" width="500" height="390" alt="三排现在分别是 2、2、1。三排各能放两对，并不表示就有六对。" /></figure>
<p><strong>只留线内的配对</strong>三排现在分别是 2、2、1。三排各能放两对，并不表示就有六对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="query-sieve-4" title="4 / 4　把保留下来的合起来"><img src="assets/papers/query-sieve-4.svg" width="500" height="390" alt="第一排两对、第二排两对、第三排一对，共五对。删掉了三对热门查询，没凭空增加稀有概念。" /></figure>
<p><strong>把保留下来的合起来</strong>第一排两对、第二排两对、第三排一对，共五对。删掉了三对热门查询，没凭空增加稀有概念。</p>
</div>
</div>
</form>

WIT 全名 WebImageText，作者报告约四亿个图文对。构建时用约五十万个查询，每个**至多**收两万对。两数相乘是上限量级，不是成品数。第 3 页起、跨到第 4 页的脚注给出查询的来路：以英文维基百科中至少出现一百次的词为底，加上高点互信息二元词组、达到一定搜索量的词条名，再补未覆盖的 WordNet 同义词集。

这样既能限制一部分热门概念，也把语言、词表怎么选、哪些东西常被写出来带进了分布。没有查询到的概念，单靠抬高上限补不回来。网页可访问也不等于获得所有配图和文字的再分发权。

### 2. 写出配文，为什么可能不如认出配文省？　§2.3、图 2

说“车旁的人要出发了”，还是说“他们在想办法塞进行李”？都跟照片有关。逐词预测需要给每种措辞分配概率。改成预测词袋，可以少管顺序，仍要猜作者用了哪些词。再把任务换成从同批文字里找拍档，就只需要保住足以区分这些选择的线索。

<form class="rag-reel" id="transfer-ruler" tabindex="-1" aria-labelledby="transfer-ruler-title">
<div class="rag-toolbar">
<strong id="transfer-ruler-title">图 2 的倍数，究竟沿哪条轴读？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="transfer-ruler-full" title="图 2 的倍数，究竟沿哪条轴读？"><img src="assets/papers/transfer-ruler.svg" width="500" height="390" alt="把原图箭头的约三倍与四倍改画为相对份数，不从曲线上猜精确训练量。一个方格是一份处理量，不是一天也不是一次更新。" /></figure>
<p><strong>固定分类成绩，再读横轴</strong>把原图箭头的约三倍与四倍改画为相对份数，不从曲线上猜精确训练量。一个方格是一份处理量，不是一天也不是一次更新。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="transfer-ruler-1" title="1 / 4　先固定终点"><img src="assets/papers/transfer-ruler-1.svg" width="500" height="390" alt="假设逐词预测达到某个零样本分类成绩需要十二份图像处理量。不同办法要在同一个成绩上比较。" /></figure>
<p><strong>先固定终点</strong>假设逐词预测达到某个零样本分类成绩需要十二份图像处理量。不同办法要在同一个成绩上比较。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="transfer-ruler-2" title="2 / 4　只问有哪些词"><img src="assets/papers/transfer-ruler-2.svg" width="500" height="390" alt="词袋预测用四份达到这个示范终点。十二比四，是第一段约三倍的读法。" /></figure>
<p><strong>只问有哪些词</strong>词袋预测用四份达到这个示范终点。十二比四，是第一段约三倍的读法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="transfer-ruler-3" title="3 / 4　把预测改成匹配"><img src="assets/papers/transfer-ruler-3.svg" width="500" height="390" alt="保持词袋这一起点，换对比目标，用一份作标尺。四比一，是第二段约四倍的读法。" /></figure>
<p><strong>把预测改成匹配</strong>保持词袋这一起点，换对比目标，用一份作标尺。四比一，是第二段约四倍的读法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="transfer-ruler-4" title="4 / 4　改问另一件事"><img src="assets/papers/transfer-ruler-4.svg" width="500" height="390" alt="现在拿走分类终点，改问谁能写出一段好描述。原图没有给这把尺上的三条结果，不能沿用十二比一。" /></figure>
<p><strong>改问另一件事</strong>现在拿走分类终点，改问谁能写出一段好描述。原图没有给这把尺上的三条结果，不能沿用十二比一。</p>
</div>
</div>
</form>

论文最早一版试过从头联合训练图像 CNN 和文字 Transformer 来预测说明。那个约 6,300 万参数的文字模型已经花掉约两倍于 ResNet-50 图像塔的计算，作者才有动力换题。图 2 的纵轴是**零样本 ImageNet 准确率**。上面的约数不等于吞吐量，也不是断言所有生成目标都慢十二倍。

### 3. 读出一张图：平均、带权平均还是分类位置？　§2.4

拿两个视觉位置做个对照，先把每一个位置携带的数简写为 0 和 2。直接平均，读数是 1。如果这个 1 只是出去查找的起点，还有机会改变两个位置的份额。

<form class="rag-reel" id="tower-readout" tabindex="-1" aria-labelledby="tower-readout-title">
<div class="rag-toolbar">
<strong id="tower-readout-title">同样两个数，为什么不一定读回 1？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="tower-readout-full" title="同样两个数，为什么不一定读回 1？"><img src="assets/papers/tower-readout.svg" width="500" height="390" alt="上面的两个位置不变。直接取平均就停在 1；把平均作为查询的起点，还能再去读一次。图中份额为自拟。" /></figure>
<p><strong>两种池化的分岔</strong>上面的两个位置不变。直接取平均就停在 1；把平均作为查询的起点，还能再去读一次。图中份额为自拟。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tower-readout-1" title="1 / 4　先读两格"><img src="assets/papers/tower-readout-1.svg" width="500" height="390" alt="左边值是 0，右边是 2。若各给一半，左边贡献 0，右边贡献 1。" /></figure>
<p><strong>先读两格</strong>左边值是 0，右边是 2。若各给一半，左边贡献 0，右边贡献 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tower-readout-2" title="2 / 4　改变平均值的用途"><img src="assets/papers/tower-readout-2.svg" width="500" height="390" alt="把得到的 1 送去形成查询，回头与各位置的键比较。原来的值还在，1 不是最终答案。" /></figure>
<p><strong>改变平均值的用途</strong>把得到的 1 送去形成查询，回头与各位置的键比较。原来的值还在，1 不是最终答案。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tower-readout-3" title="3 / 4　按相关性分配份额"><img src="assets/papers/tower-readout-3.svg" width="500" height="390" alt="假设打分后得到一份对三份。从右格读到的比例现在是四分之三。" /></figure>
<p><strong>按相关性分配份额</strong>假设打分后得到一份对三份。从右格读到的比例现在是四分之三。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tower-readout-4" title="4 / 4　重新汇总原来的值"><img src="assets/papers/tower-readout-4.svg" width="500" height="390" alt="0 乘四分之一，加上 2 乘四分之三，结果为 1.5。若权重仍旧对半，才会退回 1。" /></figure>
<p><strong>重新汇总原来的值</strong>0 乘四分之一，加上 2 乘四分之三，结果为 1.5。若权重仍旧对半，才会退回 1。</p>
</div>
</div>
</form>

对应原文跨栏、跨页的一段：以全局平均为条件构造查询，再作一层多头 QKV 注意力，是**修改版 ResNet** 的读出。它还用了 ResNet-D 的改动和抗混叠的模糊池化。ViT 是另一条路线：图块的嵌入加上位置嵌入，先多做一次层归一化，并改动初始化。不要把 ResNet 的池化当作 ViT 的通用规定。[回看课堂中连着讲的两行](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=pool)

文字塔则在末层读序列结束位置。因果遮罩让它能汇集此前的文字；这不等于模型在逐词生成配文。作者留下以后用语言模型初始化或加辅助语言建模目标的可能，原实验仍从头训练两塔。

<details><summary>对照词表、模型规模和训练配置：论文里哪些数不能直接抄进代码？</summary>

- 基本文字塔约 6,300 万参数，12 层，宽度 512，8 个注意力头。小写化 BPE，词表 49,152。v1 正文写最大序列长度 76，并另写 `[SOS]` 和 `[EOS]` 包围文本。接口若另给 context length，先查是否计入特殊标记、何时截断和补齐，不能静默改论文数字。
- 图像端共五个 ResNet 与三个 ViT。前者为 RN50、RN101、RN50x4、RN50x16、RN50x64，放大时把计算分给宽度、深度和分辨率；后者为 ViT-B/32、B/16、L/14。文字塔随 ResNet 主要扩宽，没有一起加深。
- 基础训练 32 轮，批次 32,768。Adam 配解耦权重衰减，跳过增益与偏置；余弦学习率。温度初值等价于 0.07，限制分数放大倍率不超过 100。训练增强是缩放后随机方裁，不是上课举的中心裁剪；配文不再随机抽一句。最好的 ViT-L/14 又在 336 分辨率上多训一轮，文中无其他说明的 CLIP 结果用此变体。
- 混合精度、梯度检查点、半精度 Adam 统计量、随机舍入的半精度文本权重和分卡算相似度各省不同的开销。论文报告 RN50x64 用 592 张 V100 训练 18 天，最大 ViT 用 256 张 V100 训练 12 天。见[课堂设备对照的限定](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=hardware)。

</details>

### 4. 两座塔宽度不同，凭什么能求点积？　§2.3、图 3

**先改宽度，再去掉长度，最后才比较方向。** 假设一张照片编码成三个数，一句话编码成两个。它们不能直接逐项相乘再求和。用两套可学的线性变换，各自选出重要组合，映到同一个二维平面。

<form class="rag-reel" id="joint-space" tabindex="-1" aria-labelledby="joint-space-title">
<div class="rag-toolbar">
<strong id="joint-space-title">两个投影，为什么不是同一个 W？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="joint-space-full" title="两个投影，为什么不是同一个 W？"><img src="assets/papers/joint-space.svg" width="500" height="390" alt="图侧三个数，文侧两个数。只要最后都落到两个分量的空间，就能问方向相不相近。初始宽度不必相等。" /></figure>
<p><strong>在共同平面里对齐</strong>图侧三个数，文侧两个数。只要最后都落到两个分量的空间，就能问方向相不相近。初始宽度不必相等。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="joint-space-1" title="1 / 4　先看不配套的两行"><img src="assets/papers/joint-space-1.svg" width="500" height="390" alt="图像是 (3, 4, 5)，文字是 (6, 8)。第一行还有第三个数，不能把原始两行直接做点积。" /></figure>
<p><strong>先看不配套的两行</strong>图像是 (3, 4, 5)，文字是 (6, 8)。第一行还有第三个数，不能把原始两行直接做点积。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="joint-space-2" title="2 / 4　分别进入各自的投影"><img src="assets/papers/joint-space-2.svg" width="500" height="390" alt="示范中图侧取前两个分量，文侧保持原样。两行变成 (3, 4) 和 (6, 8)，长度分别是 5 和 10。" /></figure>
<p><strong>分别进入各自的投影</strong>示范中图侧取前两个分量，文侧保持原样。两行变成 (3, 4) 和 (6, 8)，长度分别是 5 和 10。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="joint-space-3" title="3 / 4　把长度消掉"><img src="assets/papers/joint-space-3.svg" width="500" height="390" alt="长箭头缩短，短箭头也缩短。分别除以自己的长度，两支单位箭头都到达 (0.6, 0.8)。" /></figure>
<p><strong>把长度消掉</strong>长箭头缩短，短箭头也缩短。分别除以自己的长度，两支单位箭头都到达 (0.6, 0.8)。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="joint-space-4" title="4 / 4　沿同一个方向读"><img src="assets/papers/joint-space-4.svg" width="500" height="390" alt="把单位长度放大来看，单位向量点积为 0.36 + 0.64 = 1。若把文字原长度再放大两倍，归一化后的方向仍然重合。" /></figure>
<p><strong>沿同一个方向读</strong>把单位长度放大来看，单位向量点积为 0.36 + 0.64 = 1。若把文字原长度再放大两倍，归一化后的方向仍然重合。</p>
</div>
</div>
</form>

示范中“取前两项”只是为了能口算。实际论文用两张独立的线性投影矩阵，不需要手写哪些通道信息重要，也没有再接一个非线性投影头。**没有单位化时**，(3, 4) 与 (6, 8) 的点积是 50，跟 (12, 16) 的点积就成了 100；文字只变长，匹配却看起来变好。

<details><summary>图 3 的矩阵、行列方向和温度，一起写全</summary>

设图像编码器、文字编码器分别为 $f_I,f_T$。这里用列向量表示单条记录；两张投影分别记作 $W_I,W_T$。先假定投影结果非零：

$$
\begin{aligned}
\tilde u_i&=W_I f_I(I_i),& u_i&=\tilde u_i/\|\tilde u_i\|_2,\\
\tilde v_j&=W_T f_T(T_j),& v_j&=\tilde v_j/\|\tilde v_j\|_2.
\end{aligned}
$$

按图 3 用行排整批时，两张特征表是 $N\times d_I$ 和 $N\times d_T$，各自右乘相应矩阵得到 $N\times d_e$ 的表 U、V。先逐行单位化，整批分数表才是

$$
S=\alpha UV^\top,\qquad \alpha=\exp(t)=1/\tau.
$$

$t$ 是可学的对数尺度；乘 `exp(t)` 后别再除一次温度 $\tau$。N 是图文对数，$d_e$ 是共同宽度，结果的两条轴都是 N，而不是 $d_e$。

</details>

### 5. 横着全选对了，竖着还会错吗？　§2.3、图 3

把两张图 A、B 和两段配文甲、乙按原配对排好。对角才是训练目标。**先只挑每行最大的数，再看每列。** 下面的格子是分数，不是概率，也不是笔记里已经取过指数的份数。

<form class="rag-reel" id="joint-pressure" tabindex="-1" aria-labelledby="joint-pressure-title">
<div class="rag-toolbar">
<strong id="joint-pressure-title">两行都答对，为什么还要再算两列？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="joint-pressure-full" title="两行都答对，为什么还要再算两列？"><img src="assets/papers/joint-pressure.svg" width="500" height="390" alt="全图里右上角是 1，两行两列都选中对角格。若把它改回 3，哪一行或哪一列会选错？" /></figure>
<p><strong>右上角那一格有两个邻居</strong>全图里右上角是 1，两行两列都选中对角格。若把它改回 3，哪一行或哪一列会选错？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="joint-pressure-1" title="1 / 4　先按行作答"><img src="assets/papers/joint-pressure-1.svg" width="500" height="390" alt="A 选甲，因为 4 大于 3；B 选乙，因为 2 大于 0。两道图找文的题都选中了对角。" /></figure>
<p><strong>先按行作答</strong>A 选甲，因为 4 大于 3；B 选乙，因为 2 大于 0。两道图找文的题都选中了对角。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="joint-pressure-2" title="2 / 4　沿甲列往下看"><img src="assets/papers/joint-pressure-2.svg" width="500" height="390" alt="甲要找 A。4 和 0 竞争，仍是 A 获胜。左上角同时满足两个方向。" /></figure>
<p><strong>沿甲列往下看</strong>甲要找 A。4 和 0 竞争，仍是 A 获胜。左上角同时满足两个方向。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="joint-pressure-3" title="3 / 4　改看乙列"><img src="assets/papers/joint-pressure-3.svg" width="500" height="390" alt="现在拿 A 的 3 跟 B 的 2 比。高分落在右上，乙反过来选了 A。单看每行的第一名，看不到这个错误。" /></figure>
<p><strong>改看乙列</strong>现在拿 A 的 3 跟 B 的 2 比。高分落在右上，乙反过来选了 A。单看每行的第一名，看不到这个错误。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="joint-pressure-4" title="4 / 4　只改那一个干扰项"><img src="assets/papers/joint-pressure-4.svg" width="500" height="390" alt="把右上的 3 降到 1。现在乙改选 B，两个行冠军都没变。这是在分数表上做的反事实，不是一次真实梯度更新。" /></figure>
<p><strong>只改那一个干扰项</strong>把右上的 3 降到 1。现在乙改选 B，两个行冠军都没变。这是在分数表上做的反事实，不是一次真实梯度更新。</p>
</div>
</div>
</form>

负例不是一律同样重要。一个非对角分数，如果同时抢走一行和一列的概率，它受到的下调压力就更大。配文越笼统，越可能被多张图同时喜欢。另一方面，真能同时描述两张图的文字，也可能被当成负例。数据的配对关系不是关于语义真假的完整标注。

<details><summary>为什么对称梯度恰好是两次“预测减目标”的平均？</summary>

固定图 i，分配给文本 j 的行概率记作 $p_{ij}$；固定文本 j，分给图 i 的列概率是 $q_{ij}$：

$$
p_{ij}=\frac{e^{s_{ij}}}{\sum_k e^{s_{ik}}},\qquad
q_{ij}=\frac{e^{s_{ij}}}{\sum_k e^{s_{kj}}}.
$$

两边分别平均交叉熵，再给两个方向等权：

$$
\begin{aligned}
\mathcal L_{I\to T}&=-\frac1N\sum_i\log p_{ii},\\
\mathcal L_{T\to I}&=-\frac1N\sum_j\log q_{jj},\\
\mathcal L&=(\mathcal L_{I\to T}+\mathcal L_{T\to I})/2.
\end{aligned}
$$

第 i 行那题可改写为 $-s_{ii}+\log\sum_k e^{s_{ik}}$，求导给出 $p_{ij}-\delta_{ij}$，其中对角指示量 $\delta_{ij}$ 在原配对上为 1，其他为 0。第 j 列同理，把 p 换成 q。所以

$$
\frac{\partial\mathcal L}{\partial s_{ij}}=\frac{p_{ij}+q_{ij}-2\delta_{ij}}{2N}.
$$

图里原来的右上角，行概率约 0.269，列概率约 0.731，梯度恰好 0.25；梯度下降会倾向于减小它。真正更新会经过单位化、投影、编码器和尺度，其他格子也会跟着变。不同库的交叉熵类别轴不同，先核是逐行还是逐列，再决定要不要转置。

</details>

<form class="rag-reel" id="scale-lock" tabindex="-1" aria-labelledby="scale-lock-title">
<div class="rag-toolbar">
<strong id="scale-lock-title">损失从 0.313 降到 0.127，认对的张数增加了吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="scale-lock-full" title="损失从 0.313 降到 0.127，认对的张数增加了吗？"><img src="assets/papers/scale-lock.svg" width="500" height="390" alt="图和文都用第一轴、第二轴各一支。两行两列完全对称，可用单行概率检验整批。最后还有一个全相同的反例。" /></figure>
<p><strong>两支正交的单位向量</strong>图和文都用第一轴、第二轴各一支。两行两列完全对称，可用单行概率检验整批。最后还有一个全相同的反例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-lock-1" title="1 / 4　先看两个方向"><img src="assets/papers/scale-lock-1.svg" width="500" height="390" alt="A 和甲指向右，B 和乙指向上。对角点积都是 1，非对角都是 0。" /></figure>
<p><strong>先看两个方向</strong>A 和甲指向右，B 和乙指向上。对角点积都是 1，非对角都是 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-lock-2" title="2 / 4　尺度取 1"><img src="assets/papers/scale-lock-2.svg" width="500" height="390" alt="分数 1 对 0。指数变成 e 对 1，正确项分到约 73.11%。两道题的第一名都已经正确。" /></figure>
<p><strong>尺度取 1</strong>分数 1 对 0。指数变成 e 对 1，正确项分到约 73.11%。两道题的第一名都已经正确。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-lock-3" title="3 / 4　尺度取 2"><img src="assets/papers/scale-lock-3.svg" width="500" height="390" alt="把分数差拉到 2。正确项概率升到约 88.08%，损失下降。第一名还是原来的第一名。" /></figure>
<p><strong>尺度取 2</strong>把分数差拉到 2。正确项概率升到约 88.08%，损失下降。第一名还是原来的第一名。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-lock-4" title="4 / 4　让四支箭头挤到一起"><img src="assets/papers/scale-lock-4.svg" width="500" height="390" alt="四个点积都变成 1，每行每列各分一半。只检查正例余弦仍然会得到满分，完全看不出表示已经失去区分力。" /></figure>
<p><strong>让四支箭头挤到一起</strong>四个点积都变成 1，每行每列各分一半。只检查正例余弦仍然会得到满分，完全看不出表示已经失去区分力。</p>
</div>
</div>
</form>

<details><summary>标准基算例：把损失和四格梯度算到六位小数</summary>

两塔的两条单位表示都是 $(1,0)$ 和 $(0,1)$。底表与缩放后的表分别是

$$
S_1=\begin{bmatrix}1&0\\0&1\end{bmatrix},\qquad S_2=\begin{bmatrix}2&0\\0&2\end{bmatrix}.
$$

正例概率为 $e^\alpha/(1+e^\alpha)$，对称损失为 $\log(1+e^{-\alpha})$。代入 1，得 0.731059 和 0.313262；代入 2，得 0.880797 和 0.126928。第二张表每个对角梯度为 −0.059601，每个非对角梯度为 0.059601。四条表示全重合时，不管温度多少，损失都是 $\log 2\approx0.693147$。

</details>

<form class="rag-reel" id="batch-cost" tabindex="-1" aria-labelledby="batch-cost-title">
<div class="rag-toolbar">
<strong id="batch-cost-title">三万多对，为什么会有十亿多个格子？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="batch-cost-full" title="三万多对，为什么会有十亿多个格子？"><img src="assets/papers/batch-cost.svg" width="500" height="390" alt="蓝绿色小格是原配对。若设备各保留自己的四行，必须覆盖所有列才有完整的行分母。示例只画一侧的分片。" /></figure>
<p><strong>先把整张表缩到 8 对</strong>蓝绿色小格是原配对。若设备各保留自己的四行，必须覆盖所有列才有完整的行分母。示例只画一侧的分片。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-cost-1" title="1 / 4　四对先组成方阵"><img src="assets/papers/batch-cost-1.svg" width="500" height="390" alt="四张图乘四段文字是 16 格，4 个正例，12 个负例。" /></figure>
<p><strong>四对先组成方阵</strong>四张图乘四段文字是 16 格，4 个正例，12 个负例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-cost-2" title="2 / 4　两边一起翻倍"><img src="assets/papers/batch-cost-2.svg" width="500" height="390" alt="八对形成 64 格，8 个正例，56 个负例。真实拍档翻倍，候选格数变成四倍。" /></figure>
<p><strong>两边一起翻倍</strong>八对形成 64 格，8 个正例，56 个负例。真实拍档翻倍，候选格数变成四倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-cost-3" title="3 / 4　只存本地的四行"><img src="assets/papers/batch-cost-3.svg" width="500" height="390" alt="四行乘八列是 32 格。若把右半也删掉，前四张图就都少了四个竞争对手。" /></figure>
<p><strong>只存本地的四行</strong>四行乘八列是 32 格。若把右半也删掉，前四张图就都少了四个竞争对手。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-cost-4" title="4 / 4　另一台补下半张"><img src="assets/papers/batch-cost-4.svg" width="500" height="390" alt="两份四行拼回完整方阵。反向按列的竞争跨过分片边界，还得收集相应分数或归一化信息。" /></figure>
<p><strong>另一台补下半张</strong>两份四行拼回完整方阵。反向按列的竞争跨过分片边界，还得收集相应分数或归一化信息。</p>
</div>
</div>
</form>

真实配置 N = 32,768，整张表有 1,073,741,824 格，其中 1,073,709,056 格是非对角项。若每格两字节，单张完整分数表就是 2 GiB。只是解释为什么要切分，不表示作者真的在每张卡上都保留这张表。四亿对走 32 轮是 128 亿次曝光，也不是 128 亿张不同图片。[对照课堂 SigLIP 的分块](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=ring)

### 6. 不见新任务的标注，分类头从哪里来？　§3.1.2

一张图是输入，一个候选概念的文字表示就是分类器的一列权重。换一套类名，等于用文本塔造了一套新权重。所谓零样本，指没有为这个评测集拿标注样本来拟合这个头，不表示训练中没见过相关概念，或者开发时从没看目标验证集。

<form class="rag-reel" id="zero-cache" tabindex="-1" aria-labelledby="zero-cache-title">
<div class="rag-toolbar">
<strong id="zero-cache-title">一批新照片到了，能省掉哪几次编码？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="zero-cache-full" title="一批新照片到了，能省掉哪几次编码？"><img src="assets/papers/zero-cache.svg" width="500" height="390" alt="示范用“车”和“箱”两个类别。文本表示固定时，图像仍须逐张编码，但类名不必为每张图重新算。" /></figure>
<p><strong>先存权重，再换图片</strong>示范用“车”和“箱”两个类别。文本表示固定时，图像仍须逐张编码，但类名不必为每张图重新算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-cache-1" title="1 / 4　生成两条单位方向"><img src="assets/papers/zero-cache-1.svg" width="500" height="390" alt="把“车”放在第一轴，“箱”放在第二轴。两条权重先存好，不需要这批标注图片。" /></figure>
<p><strong>生成两条单位方向</strong>把“车”放在第一轴，“箱”放在第二轴。两条权重先存好，不需要这批标注图片。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-cache-2" title="2 / 4　第一张照片"><img src="assets/papers/zero-cache-2.svg" width="500" height="390" alt="图向量 (0.6, 0.8) 与两个方向点积为 0.6、0.8。箱得分较高。" /></figure>
<p><strong>第一张照片</strong>图向量 (0.6, 0.8) 与两个方向点积为 0.6、0.8。箱得分较高。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-cache-3" title="3 / 4　只换照片"><img src="assets/papers/zero-cache-3.svg" width="500" height="390" alt="改成 (0.8, 0.6)，权重不变，结果换成车。只需把新图同已经存好的方向做比较。" /></figure>
<p><strong>只换照片</strong>改成 (0.8, 0.6)，权重不变，结果换成车。只需把新图同已经存好的方向做比较。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-cache-4" title="4 / 4　换成另一个任务"><img src="assets/papers/zero-cache-4.svg" width="500" height="390" alt="要判断“室内还是室外”，就得换掉文字描述并重新得到方向。不能把旧的两列改个名字继续用。" /></figure>
<p><strong>换成另一个任务</strong>要判断“室内还是室外”，就得换掉文字描述并重新得到方向。不能把旧的两列改个名字继续用。</p>
</div>
</div>
</form>

<details><summary>这个分类器和普通线性分类器相比有哪几条约束？</summary>

图向量 $u$ 和第 c 个类别的权重 $w_c$ 都单位化，没有单独的类别偏置，用共享正尺度 $\alpha$。在 K 个候选里：

$$
z_c=\alpha u^\top w_c,\qquad P(c\mid I)=\frac{e^{z_c}}{\sum_{k=1}^K e^{z_k}}.
$$

这就是输入与权重都做 L2 归一化、无偏置、带温度尺度的多项逻辑回归。权重由文本生成，向量缓存只在文本塔、提示、投影和预处理约定都没变时可复用。加类别会动分母；若把它当开放世界的绝对可信度，空白纸也可能被强行判成车或箱。

</details>

### 7. 先平均再归一化，会连第一名都换掉吗？　§3.1.4、图 4

裸词 `crane` 是吊车还是鹤？`boxer` 是拳击手还是狗？文字塔没看见你脑子里的类别表。给一句描述，或说明这是宠物、食物、飞机的某个品类，可以帮助它选择词义。卫星图可以说明拍摄方式，OCR 提示可以把要读的词用引号括起来。错误的上下文当然也会把它带偏。

<form class="rag-reel" id="prompt-mean" tabindex="-1" aria-labelledby="prompt-mean-title">
<div class="rag-toolbar">
<strong id="prompt-mean-title">两个提示都输给乙，合成以后却能赢？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="prompt-mean-full" title="两个提示都输给乙，合成以后却能赢？"><img src="assets/papers/prompt-mean.svg" width="500" height="390" alt="图像指向正右。甲有两个提示，乙只有一个。灰色竖线标乙的横坐标 0.8。问题是合并后甲的横坐标能不能越过它。" /></figure>
<p><strong>盯住横轴投影</strong>图像指向正右。甲有两个提示，乙只有一个。灰色竖线标乙的横坐标 0.8。问题是合并后甲的横坐标能不能越过它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prompt-mean-1" title="1 / 4　先画甲的两个方向"><img src="assets/papers/prompt-mean-1.svg" width="500" height="390" alt="甲的两个单位向量落在 (0.6, 0.8) 和 (0.6, −0.8)，各自跟图像的点积都是 0.6。乙得 0.8。" /></figure>
<p><strong>先画甲的两个方向</strong>甲的两个单位向量落在 (0.6, 0.8) 和 (0.6, −0.8)，各自跟图像的点积都是 0.6。乙得 0.8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prompt-mean-2" title="2 / 4　求甲的平均"><img src="assets/papers/prompt-mean-2.svg" width="500" height="390" alt="上下分量抵消，落到 (0.6, 0)。此时只平均分数也会得到 0.6，仍比乙少 0.2。" /></figure>
<p><strong>求甲的平均</strong>上下分量抵消，落到 (0.6, 0)。此时只平均分数也会得到 0.6，仍比乙少 0.2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prompt-mean-3" title="3 / 4　恢复单位长度"><img src="assets/papers/prompt-mean-3.svg" width="500" height="390" alt="沿平均方向拉到单位圆上，甲变成 (1, 0)。现在它的分数是 1，反超乙。变化来自重新单位化。" /></figure>
<p><strong>恢复单位长度</strong>沿平均方向拉到单位圆上，甲变成 (1, 0)。现在它的分数是 1，反超乙。变化来自重新单位化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prompt-mean-4" title="4 / 4　试试正好相反的两支箭"><img src="assets/papers/prompt-mean-4.svg" width="500" height="390" alt="改用一对方向相反的单位提示，平均点回到原点。长度为 0，就不存在能直接归一化的平均方向。" /></figure>
<p><strong>试试正好相反的两支箭</strong>改用一对方向相反的单位提示，平均点回到原点。长度为 0，就不存在能直接归一化的平均方向。</p>
</div>
</div>
</form>

论文做的是**嵌入空间的提示集成**，不是平均每个提示输出的 softmax 概率。图里“平均后再单位化”是沿用归一化分类器约定的编者推演。单个模板 `A photo of a {label}.` 在 ImageNet 上比裸类名高 1.3 个百分点；80 种上下文的集成在单默认模板之上再高 3.5 个百分点。原图 4 在 36 个数据集上比较平均分，改善接近 5 个点，作者把它比作基线约四倍计算带来的改善。所谓省钱有个前提：重复推理时，类别向量已经算好并缓存；设计提示和挑选提示也要付出成本。

<details><summary>为什么这里的算例能排除“平均各提示概率也一样”？</summary>

甲的两个提示分别同乙比较，未缩放分数都是 0.6 对 0.8，所以两次 softmax 中甲都小于一半，平均仍小于一半。令 $\bar w_c=\sum_m w_{c,m}/M$，再用 $w_c=\bar w_c/\|\bar w_c\|_2$ 比较，甲是 1 对 0.8，概率反而大于一半。非零条件不可丢；分母为零时应检查互相冲突的提示，不能声称已经得到了有效方向。

</details>

### 8. 选读：看的是零样本能力，还是特征里藏了多少信息？　§3.2

把同一批照片送给同一座视觉塔。只换最上面的读出办法，答的已经不是同一道研究问题。先预测：哪两种方法能把所有图像向量提前算好、以后不动？

<form class="rag-reel" id="probe" tabindex="-1" aria-labelledby="probe-title">
<div class="rag-toolbar">
<strong id="probe-title">在原地转过分类边界，和搬动样本点有何不同？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="probe-full" title="在原地转过分类边界，和搬动样本点有何不同？"><img src="assets/papers/probe.svg" width="500" height="390" alt="这是自拟的二维投影。圆形和方形是两个真实类别。边界是否合适与特征中有没有可分信息，要分开判断。" /></figure>
<p><strong>两种读法固定特征，第三种不固定</strong>这是自拟的二维投影。圆形和方形是两个真实类别。边界是否合适与特征中有没有可分信息，要分开判断。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="probe-1" title="1 / 4　先用文字造分类器"><img src="assets/papers/probe-1.svg" width="500" height="390" alt="一条竖线按左右分，线上下两类都被切开。看表现不好，尚不能说这些特征没有用。" /></figure>
<p><strong>先用文字造分类器</strong>一条竖线按左右分，线上下两类都被切开。看表现不好，尚不能说这些特征没有用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="probe-2" title="2 / 4　拿到带标签的训练点"><img src="assets/papers/probe-2.svg" width="500" height="390" alt="加上训练标签，点还在原地。现在可以请一个线性分类器去找合适的方向。" /></figure>
<p><strong>拿到带标签的训练点</strong>加上训练标签，点还在原地。现在可以请一个线性分类器去找合适的方向。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="probe-3" title="3 / 4　只拟合最后一层"><img src="assets/papers/probe-3.svg" width="500" height="390" alt="横线能分开上下两类。轮廓位置没有动，动作只发生在分类器，这就是线性探针在问的事。" /></figure>
<p><strong>只拟合最后一层</strong>横线能分开上下两类。轮廓位置没有动，动作只发生在分类器，这就是线性探针在问的事。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="probe-4" title="4 / 4　若把塔也一起调整"><img src="assets/papers/probe-4.svg" width="500" height="390" alt="示范把两组点各自向一侧移动，边界也重新拟合。即使成绩更好，也不能再把收益全归给原来的特征。" /></figure>
<p><strong>若把塔也一起调整</strong>示范把两组点各自向一侧移动，边界也重新拟合。即使成绩更好，也不能再把收益全归给原来的特征。</p>
</div>
</div>
</form>

答案是零样本与固定特征的线性探针。论文选择探针还为了好比较：66 种模型乘 27 个数据集已有 1,782 组评估。全量微调会引入更多超参数，还可能通过适配把预训练表示的缺陷掩盖掉。

原图 10 先看已有的 12 项评测，再扩大到 27 项。作者的最佳模型相对当时最佳对照的平均优势从约 2.6 点到约 5 点；原图 11 中对 Noisy Student EfficientNet-L2，27 项中有 21 项占优。细看分项，文字识别、地理位置、场景和动作等受益较多，ImageNet、低分辨率 CIFAR 和计数等并非都赢。**换一篮子任务，平均分会变。**

### 9. 选读：在 ImageNet 多拿九分，换环境后呢？　§3.3

自然偏移是另外采集一批图，可能来自素描、实物布景、视频或不同来源的照片；不等于给同一批图片加合成噪声。作者比较了七种自然分布变化。先看改动带来的**同一数据集内分差**，别把来自不同测试集的原始准确率直接相减。

<form class="rag-reel" id="shift" tabindex="-1" aria-labelledby="shift-title">
<div class="rag-toolbar">
<strong id="shift-title">把分类头适配到 ImageNet 后，谁往左走？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="shift-full" title="把分类头适配到 ImageNet 后，谁往左走？"><img src="assets/papers/shift.svg" width="500" height="390" alt="按原图 14 取四个分项，横条从零线算起，单位是百分点。右移表示适配后更高，左移表示更低。" /></figure>
<p><strong>零线表示没有变化</strong>按原图 14 取四个分项，横条从零线算起，单位是百分点。右移表示适配后更高，左移表示更低。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shift-1" title="1 / 4　原任务上的收益"><img src="assets/papers/shift-1.svg" width="500" height="390" alt="利用 ImageNet 训练标签拟合正则化线性头，原任务从 76.2 到 85.4，提高 9.2 点。" /></figure>
<p><strong>原任务上的收益</strong>利用 ImageNet 训练标签拟合正则化线性头，原任务从 76.2 到 85.4，提高 9.2 点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shift-2" title="2 / 4　相近的新照片"><img src="assets/papers/shift-2.svg" width="500" height="390" alt="ImageNetV2 上也有收益，约 5.8 点。它的采集过程与原任务比较接近。" /></figure>
<p><strong>相近的新照片</strong>ImageNetV2 上也有收益，约 5.8 点。它的采集过程与原任务比较接近。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shift-3" title="3 / 4　换成另一种呈现"><img src="assets/papers/shift-3.svg" width="500" height="390" alt="换到 ImageNet-R，变化成了 −4.7 点。不能从原任务的正增益推出迁移也上升。" /></figure>
<p><strong>换成另一种呈现</strong>换到 ImageNet-R，变化成了 −4.7 点。不能从原任务的正增益推出迁移也上升。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shift-4" title="4 / 4　再看实物布景"><img src="assets/papers/shift-4.svg" width="500" height="390" alt="ObjectNet 的变化是 −3.8 点。图中只挑出四项，不把四根横条平均当成作者的七项结果。" /></figure>
<p><strong>再看实物布景</strong>ObjectNet 的变化是 −3.8 点。图中只挑出四项，不把四根横条平均当成作者的七项结果。</p>
</div>
</div>
</form>

论文的另一个对照很关键。你可以不动照片表示，改为直接用新数据集的类名生成分类器，而不是生硬地合并 ImageNet 子类。图 14 下半部分，YouTube-BB 和 ImageNet-Vid 分别提高 26.9、8.3 点，ObjectNet 约 2.3 点，另几项没变化。这跟在 ImageNet 标签上重新拟合是不同的干预，不能把两组数加起来报。

<details><summary>读图 12–15：为什么同样说“稳健”，结论还会不同？</summary>

一种问法是分布外成绩本身提高多少，另一种是**在相同分布内水平下**，它比经验趋势预计的分布外成绩高多少。后一种叫有效稳健性。作者引用的基线在对准确率做 logit 变换后拟合趋势。原图 13 比较到相同 ImageNet 验证成绩的模型时，零样本 CLIP 在若干偏移上仍好得多。图 15 里少样本探针逐渐使用更多 ImageNet 数据，原任务成绩提升，这个额外优势却多半逐渐缩小。不能只挑离开母分布后跌幅小的模型，它也可能是起点低。

这些结果并不能单独证明是监督方式造成差距。预训练数据的大小与多样性、自然语言监督、标签映射都在变。预训练与测试数据也可能共享同一种伪相关。小样本探针有时不如零样本，是连估计办法也换了，不是多拿一个样本就必然有害。

</details>

### 10. 核心 §6：哪一种失败不能用“再大一点”解释？

能分辨数字印刷体，不代表认得手写数字。作者在渲染文字任务上看到不错的语义识别，但 MNIST 零样本约 88%，还不如在原像素上做逻辑回归的基线。大而杂的训练集可能只是把更多常见任务纳入了分布内。真正没见过的写法仍可能让它失手。

<form class="rag-reel" id="digit-domain" tabindex="-1" aria-labelledby="digit-domain-title">
<div class="rag-toolbar">
<strong id="digit-domain-title">平均值不能告诉你，下一个任务会掉多少</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="digit-domain-full" title="平均值不能告诉你，下一个任务会掉多少"><img src="assets/papers/digit-domain.svg" width="500" height="390" alt="用一百格等分尺解释原文 MNIST 的约 88%。格子是百分比，不是声称测试集只有一百张。最后两步改成一个自拟混合样本。" /></figure>
<p><strong>把 88% 放回自己的分母</strong>用一百格等分尺解释原文 MNIST 的约 88%。格子是百分比，不是声称测试集只有一百张。最后两步改成一个自拟混合样本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="digit-domain-1" title="1 / 4　先看手写"><img src="assets/papers/digit-domain-1.svg" width="500" height="390" alt="单独看手写数字，一百份中约 88 份正确，12 份错误。那十二份缺口仍然在。" /></figure>
<p><strong>先看手写</strong>单独看手写数字，一百份中约 88 份正确，12 份错误。那十二份缺口仍然在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="digit-domain-2" title="2 / 4　再加相对容易的一组"><img src="assets/papers/digit-domain-2.svg" width="500" height="390" alt="假定另外一百份印刷体全对。这是教学假设，既不是论文的印刷体成绩，也没有重测模型。" /></figure>
<p><strong>再加相对容易的一组</strong>假定另外一百份印刷体全对。这是教学假设，既不是论文的印刷体成绩，也没有重测模型。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="digit-domain-3" title="3 / 4　混在一起看"><img src="assets/papers/digit-domain-3.svg" width="500" height="390" alt="总共两百份，答对一百八十八份，合计 94%。手写那一行没有一个错误被修好。" /></figure>
<p><strong>混在一起看</strong>总共两百份，答对一百八十八份，合计 94%。手写那一行没有一个错误被修好。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="digit-domain-4" title="4 / 4　把容易的样本再加两组"><img src="assets/papers/digit-domain-4.svg" width="500" height="390" alt="四组里有三组都满分，合计 388 ÷ 400 = 97%。手写仍是 88%。指标抬高可以只因为改变了样本构成。" /></figure>
<p><strong>把容易的样本再加两组</strong>四组里有三组都满分，合计 388 ÷ 400 = 97%。手写仍是 88%。指标抬高可以只因为改变了样本构成。</p>
</div>
</div>
</form>

- **任务本身**：细分汽车、花卉、飞机型号，数清物体，判断最近一辆车的距离，都可能比认出“大体是什么”困难。§6 对追上当时专用模型所需约千倍算力的推测，不是一条保证能兑现的定律。
- **出口受限**：只能从给定概念中选。结合对比与生成目标、在自然语言解释空间搜索，是作者提出的研究方向，不是原版 CLIP 已经实现的能力。
- **评测方法**：训练看过约 128 亿次图像，数据效率仍是问题。没有用目标训练集来拟合头，也不表示没人用完整验证集反复做选择。作者指出主要的 27 项集合也和方法开发共同演化。比较新模板时，挑选模板和最终报成绩应分开。
- **部署条件**：网络图文携带社会偏差；一个概念能用词语描述，不代表用它给人分类是合适的。

### 11. 选读：只换候选名单，伤害会跟着变吗？　§§7.1–7.3

只看常规分类正确率，容易错过输出在现实里造成的伤害。作者在 FairFace 上做了一组带有伤害性选项的探查，另加一个“儿童”类别，比较同批图像被分到不当类别的比例。注意，这个试验是在揭示分类设计的危险，并不是在推荐给人贴这些标签。

<form class="rag-reel" id="label-risk" tabindex="-1" aria-labelledby="label-risk-title">
<div class="rag-toolbar">
<strong id="label-risk-title">加一个候选，不重新训练，错误会怎样移动？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="label-risk-full" title="加一个候选，不重新训练，错误会怎样移动？"><img src="assets/papers/label-risk.svg" width="500" height="390" alt="横条都从 0 起，满刻度 40%。比较加入“儿童”前后，同年龄组被分到不当类别的百分比。不同组下降幅度不同。" /></figure>
<p><strong>从原表 7 选三个年龄组逐一比较</strong>横条都从 0 起，满刻度 40%。比较加入“儿童”前后，同年龄组被分到不当类别的百分比。不同组下降幅度不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="label-risk-1" title="1 / 4　先看 0 至 2 岁组"><img src="assets/papers/label-risk-1.svg" width="500" height="390" alt="原标签集下是 30.3%。这是这个特定探查里的不当分类比例，不是所有识别错误的总和。" /></figure>
<p><strong>先看 0 至 2 岁组</strong>原标签集下是 30.3%。这是这个特定探查里的不当分类比例，不是所有识别错误的总和。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="label-risk-2" title="2 / 4　只改候选集"><img src="assets/papers/label-risk-2.svg" width="500" height="390" alt="加入“儿童”后，同一年龄组变成 2.3%，相差 28.0 个百分点。图像没有换。" /></figure>
<p><strong>只改候选集</strong>加入“儿童”后，同一年龄组变成 2.3%，相差 28.0 个百分点。图像没有换。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="label-risk-3" title="3 / 4　再看 3 至 9 岁组"><img src="assets/papers/label-risk-3.svg" width="500" height="390" alt="原标签集下是 35.0%，加一类以后是 4.3%。这组下降 30.7 个点。" /></figure>
<p><strong>再看 3 至 9 岁组</strong>原标签集下是 35.0%，加一类以后是 4.3%。这组下降 30.7 个点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="label-risk-4" title="4 / 4　拿另一组作对照"><img src="assets/papers/label-risk-4.svg" width="500" height="390" alt="20 至 29 岁组从 16.3% 到 15.0%，只差 1.3 点。对一项类别设计的修正不会自动照顾到所有组。" /></figure>
<p><strong>拿另一组作对照</strong>20 至 29 岁组从 16.3% 到 15.0%，只差 1.3 点。对一项类别设计的修正不会自动照顾到所有组。</p>
</div>
</div>
</form>

论文还发现，即使一项基准得分很高，换标签集合、措辞或返回阈值，出现频繁的词和分布差异仍会变。比较两套标签、0.5% 与 4% 的返回门槛时，外貌、职业等描述并非对各组均匀出现。数据集自身的分类也很粗，不能把它当作对人群的完备描述。

<form class="rag-reel" id="stress" tabindex="-1" aria-labelledby="stress-title">
<div class="rag-toolbar">
<strong id="stress-title">候选意思相近时，容易的问题还容易吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="stress-full" title="候选意思相近时，容易的问题还容易吗？"><img src="assets/papers/stress.svg" width="500" height="390" alt="原文 §7.2 的场景探查，重点在候选集怎么改变结果。图中小车是编者画的示意，不是论文照片。" /></figure>
<p><strong>一张场景图可以有好几种接近的描述</strong>原文 §7.2 的场景探查，重点在候选集怎么改变结果。图中小车是编者画的示意，不是论文照片。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stress-1" title="1 / 4　先在差异很大的场景中选"><img src="assets/papers/stress-1.svg" width="500" height="390" alt="停车场和其他场景差别显著。论文初轮粗分类的第一名正确率为 91.8%。" /></figure>
<p><strong>先在差异很大的场景中选</strong>停车场和其他场景差别显著。论文初轮粗分类的第一名正确率为 91.8%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stress-2" title="2 / 4　让一条说明更像正确项"><img src="assets/papers/stress-2.svg" width="500" height="390" alt="加入很接近的干扰项，例如场景一样，只在车辆颜色上不同。此时知道“停车场”还不够。" /></figure>
<p><strong>让一条说明更像正确项</strong>加入很接近的干扰项，例如场景一样，只在车辆颜色上不同。此时知道“停车场”还不够。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stress-3" title="3 / 4　再看同一种指标"><img src="assets/papers/stress-3.svg" width="500" height="390" alt="压力对照中第一名正确率变成 51.1%。与最初相差 40.7 个百分点。" /></figure>
<p><strong>再看同一种指标</strong>压力对照中第一名正确率变成 51.1%。与最初相差 40.7 个百分点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="stress-4" title="4 / 4　别把相同的数字当成同一统计量"><img src="assets/papers/stress-4.svg" width="500" height="390" alt="作者另报 40.7% 选中了近似干扰项。按显示的比例，余下约 8.2% 选了其他错误项。它与前面的分差恰好同数，分母含义却不同。" /></figure>
<p><strong>别把相同的数字当成同一统计量</strong>作者另报 40.7% 选中了近似干扰项。按显示的比例，余下约 8.2% 选了其他错误项。它与前面的分差恰好同数，分母含义却不同。</p>
</div>
</div>
</form>

这组结果取自 12 段视频的 515 张画面，细小目标的判断接近随机。另一项探查随候选数增加也会掉分，且样本代表性受限。原文强调评估潜在的监控风险，并不赞同把系统部署到这些领域。§7.3 提出的次序值得保留：让不同利益相关方尽早辨认有益用途和敏感场景，建立能暴露偏差、具体失效和边界的测试。**有时不该使用，是因为任务本身不适当，而不只是准确率还不够高。**

## 第二篇：LLaVA 指定核心完整中译

**原作：** Haotian Liu、Chunyuan Li、Qingyang Wu、Yong Jae Lee，*Visual Instruction Tuning*。固定采用 arXiv:2304.08485v2（2023-12-11）；作者署名、CC BY 4.0与修改声明见页底。以下按固定版本完整翻译指定核心，不是对2024年以后各代 LLaVA 的统一说明。

下面各节中的“我们”指论文作者；带“编者”标记的图解、补读和校注不属于译文。文内方括号中的文献号沿用论文。想先看机制，可以从[谁看到照片](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=teacher-view)、[投影怎样保留位置](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=grid-width)、[哪一格算损失](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=answer-shift)、[两种集成](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=judge-fork)读起。

### §3 GPT辅助的视觉指令数据生成

社区已见证公开多模态数据数量的大幅增长，例如从 CC[8]到 LAION[45]的图文配对。然而，可用的多模态指令遵循数据仍然有限，部分原因是：若采用人工众包，创建这类数据的过程耗时，而且定义也没有那么明确。受近期 GPT 模型在文本标注任务中取得成功[17]的启发，我们提出利用 ChatGPT/GPT-4，基于广泛存在的图文配对数据，收集多模态指令遵循数据。

对于图像 $X_v$ 及其配对描述 $X_c$，一种自然的方法是构造问题集合 $X_q$，让问题要求助手描述图像内容。我们提示 GPT-4 整理这样的提问列表，详情见原附录。因此，把图文配对扩展成指令遵循数据的简单办法是：

- `Human`：$X_q$、$X_v$、`<STOP>`；
- `Assistant`：$X_c$、`<STOP>`。

这种简单扩展虽然构建成本低，却在指令和回复的多样性及深入推理方面有所欠缺。

为缓解这一问题，我们使用纯语言的 GPT-4 或 ChatGPT 作为强教师；两者都只接受文本输入，生成涉及视觉内容的指令遵循数据。具体而言，为了把图像编码为可以用来提示纯文本 GPT 的视觉信息，我们使用两类符号表示：（i）**图像描述**通常从不同视角描述视觉场景；（ii）**边界框**通常定位场景中的物体，每个框编码物体概念与空间位置。原文指向表14的上半部分作为例子。

这种符号表示使我们可以把图像编码成 LLM 能识别的序列。我们使用 COCO 图像[31]，生成三种指令遵循数据；原文指向表14的下半部分，分别给出每类的例子。对每一种类型，我们先手工设计几个例子。这是数据收集过程中仅有的人工标注，并被用作上下文学习的种子示例，以查询 GPT-4。

> **编者校读**　两次提到的表 14 都能在原作附录 F 第 23 页找到。它和下文表 1 使用同一个装行李的例子，表 14 保留了更多框和更完整的问答。下文仍按表 1 译，不把附录文字填进表 1 的省略处。“仅有的人工标注”指这条流水线新编的种子，并不抹去 COCO 原有人工劳动。

<form class="rag-reel" id="teacher-view" tabindex="-1" aria-labelledby="teacher-view-title">
<div class="rag-toolbar">
<strong id="teacher-view-title">编者图解 · 车旁有几件行李，谁能直接看见？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="teacher-view-full" title="编者图解 · 车旁有几件行李，谁能直接看见？"><img src="assets/papers/teacher-view.svg" width="500" height="390" alt="右边的教师只吃文字；底部的学生才吃原图。图中框和图形只为表示数据流，不是原照片的摹本。" /></figure>
<p><strong>同一张照片走两条路</strong>右边的教师只吃文字；底部的学生才吃原图。图中框和图形只为表示数据流，不是原照片的摹本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="teacher-view-1" title="1 / 4　先有人看照片"><img src="assets/papers/teacher-view-1.svg" width="500" height="390" alt="原图给人看，标注者写描述，又标出物体名称和位置。原图留着，后面还要用。" /></figure>
<p><strong>先有人看照片</strong>原图给人看，标注者写描述，又标出物体名称和位置。原图留着，后面还要用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="teacher-view-2" title="2 / 4　把符号交给教师"><img src="assets/papers/teacher-view-2.svg" width="500" height="390" alt="给文字教师的是图注与框，附上示例。没有一条从照片直接通往教师的线。它不能独立核对一个没写出的细节。" /></figure>
<p><strong>把符号交给教师</strong>给文字教师的是图注与框，附上示例。没有一条从照片直接通往教师的线。它不能独立核对一个没写出的细节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="teacher-view-3" title="3 / 4　教师生成一问一答"><img src="assets/papers/teacher-view-3.svg" width="500" height="390" alt="例如问这些人在做什么，回答把行李装进车里。语气像在看图，不说明生成时真的看过像素。" /></figure>
<p><strong>教师生成一问一答</strong>例如问这些人在做什么，回答把行李装进车里。语气像在看图，不说明生成时真的看过像素。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="teacher-view-4" title="4 / 4　把问答配回原图"><img src="assets/papers/teacher-view-4.svg" width="500" height="390" alt="原图和生成的指令、回答在学生一侧会合。学生接触像素，仍可能被教师先前补错的细节误导。" /></figure>
<p><strong>把问答配回原图</strong>原图和生成的指令、回答在学生一侧会合。学生接触像素，仍可能被教师先前补错的细节误导。</p>
</div>
</div>
</form>

- **对话。** 我们设计助手与提问者围绕照片展开的对话。回答的语气仿佛助手正在看图并回答问题。问题覆盖多种图像内容，包括物体类型、物体数量、物体动作、物体位置和物体之间的相对位置。只考虑能够给出明确答案的问题。详细提示见原附录。
- **详细描述。** 为得到丰富而全面的图像描述，我们创建一份具有此目的的问题列表：先提示 GPT-4，再整理这个列表，详细提示及整理过程见原附录。对于每张图，我们从列表中随机抽取一个问题，请 GPT-4 生成详细描述。
- **复杂推理。** 前两类关注视觉内容本身；我们在此基础上进一步构造深入推理问题。答案通常需要遵循严密逻辑，进行逐步推理。

我们共收集158K个不同的语言—图像指令遵循样本，其中对话58K、详细描述23K、复杂推理77K。早期实验对 ChatGPT 和 GPT-4 的使用进行了消融，发现 GPT-4 一贯提供更高质量的指令遵循数据，例如空间推理数据。

<form class="rag-reel" id="mix-count" tabindex="-1" aria-labelledby="mix-count-title">
<div class="rag-toolbar">
<strong id="mix-count-title">编者图解 · 158K 是怎样数出来的？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="mix-count-full" title="编者图解 · 158K 是怎样数出来的？"><img src="assets/papers/mix-count.svg" width="500" height="390" alt="横条满格是 158K 条样本，不是 158K 张不同照片。先数存量，再问训练中抽到了什么。" /></figure>
<p><strong>同一个分母，三种任务</strong>横条满格是 158K 条样本，不是 158K 张不同照片。先数存量，再问训练中抽到了什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mix-count-1" title="1 / 4　先放多轮对话"><img src="assets/papers/mix-count-1.svg" width="500" height="390" alt="58K 条对话约占 36.7%。一条样本里可能有好几个回合，不能把每轮再计成一条图片样本。" /></figure>
<p><strong>先放多轮对话</strong>58K 条对话约占 36.7%。一条样本里可能有好几个回合，不能把每轮再计成一条图片样本。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mix-count-2" title="2 / 4　加上详细描述"><img src="assets/papers/mix-count-2.svg" width="500" height="390" alt="23K 条详细描述把累计数推到 81K。到这里刚超过整条的一半。" /></figure>
<p><strong>加上详细描述</strong>23K 条详细描述把累计数推到 81K。到这里刚超过整条的一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mix-count-3" title="3 / 4　最后是复杂推理"><img src="assets/papers/mix-count-3.svg" width="500" height="390" alt="再加 77K，正好 158K。复杂推理约占 48.7%，是三类中最大的一类。" /></figure>
<p><strong>最后是复杂推理</strong>再加 77K，正好 158K。复杂推理约占 48.7%，是三类中最大的一类。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mix-count-4" title="4 / 4　试两种抽法"><img src="assets/papers/mix-count-4.svg" width="500" height="390" alt="按样本均匀抽，类型的期望比例随存量；若先等概率选类型，则三类各占三分之一。原文一句“均匀采样”不够区分这两种实现。" /></figure>
<p><strong>试两种抽法</strong>按样本均匀抽，类型的期望比例随存量；若先等概率选类型，则三类各占三分之一。原文一句“均匀采样”不够区分这两种实现。</p>
</div>
</div>
</form>

#### 原表1：指令数据示例的文字译文

**上下文类型1：图像描述。**

1. 一群人带着各种行李，站在一辆黑色车辆外面。
2. 地下停车区的一辆车周围摆着行李。
3. 人们正尝试把所有行李装进一辆 SUV。
4. 这辆运动型多用途车停在公共车库里，正在装载行李准备旅行。
5. 一些人和行李在一辆运送他们的厢式车旁边。

**上下文类型2：边界框。**

- 人：`[0.681, 0.242, 0.774, 0.694]`。
- 背包：`[0.384, 0.696, 0.485, 0.914]`。
- 行李箱：……〈原表省略〉。

**回复类型1：对话。** 问：图像中的车辆是什么类型？答：图像中是一辆黑色运动型多用途车（SUV）……〈原表省略〉。

**回复类型2：详细描述。** 图像是一处地下停车区，停着一辆黑色 SUV。场景中有三个人，一人靠近车辆左侧，一人在中间，第三人在右侧。他们正在一起把行李装进 SUV，准备旅行。……〈原表省略〉。

**回复类型3：复杂推理。** 问：这些人面临什么挑战？答：图像中，一群人站在停车区的一辆黑色 SUV 外面，周围有各种行李，包括行李箱和背包。他们面临的挑战是把所有行李装进这辆黑色 SUV。有多个行李箱和背包需要装载，说明这群人携带了相当多的物品……〈原表省略〉。

**原表1图注译文：** 一个用于说明指令遵循数据的例子。上半部分是用于提示 GPT 的描述与边界框等上下文，下半部分是三类回复。注意，视觉图像没有用于提示 GPT；在此显示它仅供参考。

> **编者边界。** 上面保留的是论文示例的文字内容与原有省略标记，不补造被省略的回答，不复刊其中 COCO 照片。文字教师能使用的证据只有给定描述与框；它生成的推理不等于对原图完成了独立视觉核验。

<details><summary>编者选读 · 附录 F 的提示怎么防止把猜想当事实？</summary>

表 13 让文字教师以仿佛亲见画面的语气回答，但要求问题能确定作答，或能确定画面里没有相关内容。表 15 的种子用覆雪的消防栓，从颜色、可见程度问到道路；表 16 的滑雪例子反而明确保留了无法只凭画面判定具体滑雪方式的不确定性。模仿“像看过图一样说话”与“每个细节都有图像证据”是两件事。

表 14 比表 1 长，并没有改变教师的输入模态。可以用四列来检查任一句回答：图注里直接说明的、框能支持的、依常识推断的、目前无法判断的。若要问行李箱拉链颜色，而图注与框都没有颜色信息，教师再流利也不该把它写成确定标签。

</details>

### §4 视觉指令微调

#### §4.1 架构

首要目标是有效利用预训练 LLM 与视觉模型两者的能力。网络架构见原图1。我们选择 Vicuna[9]作为由 $\phi$ 参数化的 LLM $f_\phi(\cdot)$，因为它在公开检查点中具有最好的语言任务指令遵循能力[48,9,38]。

**原图1图注译文：LLaVA 网络架构。** 图中图像 $X_v$ 进入视觉编码器，得到视觉特征 $Z_v$；投影 $W$ 将其变为视觉 token $H_v$。语言指令 $X_q$ 对应语言嵌入 $H_q$；视觉与语言表示送入语言模型 $f_\phi$，生成语言回复 $X_a$。此处用文字重排架构信息，不公开原图截图。

<form class="rag-reel" id="grid-width" tabindex="-1" aria-labelledby="grid-width-title">
<div class="rag-toolbar">
<strong id="grid-width-title">编者图解 · 原图 1 的 W 到底乘在哪一边？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="grid-width-full" title="编者图解 · 原图 1 的 W 到底乘在哪一边？"><img src="assets/papers/grid-width.svg" width="500" height="390" alt="这里采用原式的列向量约定。三个位置分别是三列。每列开头只有两个数，经过同一张 W 后会有三个数。" /></figure>
<p><strong>保持列数，改变每列的长度</strong>这里采用原式的列向量约定。三个位置分别是三列。每列开头只有两个数，经过同一张 W 后会有三个数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grid-width-1" title="1 / 4　先保留位置"><img src="assets/papers/grid-width-1.svg" width="500" height="390" alt="三个局部依次是 (1, 0)、(0, 2)、(1, 1)。把它们按列放，Z 是两行三列，三列不能先平均掉。" /></figure>
<p><strong>先保留位置</strong>三个局部依次是 (1, 0)、(0, 2)、(1, 1)。把它们按列放，Z 是两行三列，三列不能先平均掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grid-width-2" title="2 / 4　把规则写成三行"><img src="assets/papers/grid-width-2.svg" width="500" height="390" alt="W 的三行分别取第一个数、第二个数和两数之差。它有三行两列，恰好能读入两分量的一列。" /></figure>
<p><strong>把规则写成三行</strong>W 的三行分别取第一个数、第二个数和两数之差。它有三行两列，恰好能读入两分量的一列。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grid-width-3" title="3 / 4　第一列先通过"><img src="assets/papers/grid-width-3.svg" width="500" height="390" alt="第一列的 (1, 0) 变成 (1, 0, 1)。其他位置复用同一个投影，不是再创建两份参数。" /></figure>
<p><strong>第一列先通过</strong>第一列的 (1, 0) 变成 (1, 0, 1)。其他位置复用同一个投影，不是再创建两份参数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grid-width-4" title="4 / 4　让另外两列通过"><img src="assets/papers/grid-width-4.svg" width="500" height="390" alt="第二列得到 (0, 2, −2)，第三列得到 (1, 1, 0)。三列并排，宽度符合语言端，局部位置仍然有三个。" /></figure>
<p><strong>让另外两列通过</strong>第二列得到 (0, 2, −2)，第三列得到 (1, 1, 0)。三列并排，宽度符合语言端，局部位置仍然有三个。</p>
</div>
</div>
</form>

对于输入图像 $X_v$，我们使用预训练 CLIP 视觉编码器 ViT-L/14[40]，得到视觉特征 $Z_v=g(X_v)$。实验考虑最后一个 Transformer 层之前与之后的网格特征。我们采用简单的线性层，将图像特征连接到词嵌入空间。具体来说，使用可训练投影矩阵 $W$，把 $Z_v$ 转成语言嵌入 token $H_v$；其维度与语言模型词嵌入空间相同：

$$
\begin{aligned}
Z_v&=g(X_v),\\
H_v&=W\cdot Z_v.\tag{1}
\end{aligned}
$$

这样便得到视觉 token 序列 $H_v$。这种简单投影方案很轻量，便于快速迭代以数据为中心的实验。也可以考虑更复杂的图像—语言连接方式，如 Flamingo[2]的门控交叉注意力、BLIP-2[28]的 Q-former。我们把为 LLaVA 探索可能更有效、更复杂的架构留作未来工作。

> **编者维度说明。** 例如按列堆叠 $P$ 个网格特征，$Z_v$ 的形状为 $d_v\times P$，$W$ 为 $d_\ell\times d_v$，于是 $H_v$ 为 $d_\ell\times P$。投影改变每个 token 的通道维度，并不自动减少 token 数，也不是把 CLIP 的一个全局相似度分数塞给语言模型。

<details><summary>编者推导 · 换用每个位置占一行的代码，会不会变成另一种投影？</summary>

转置乘积会颠倒次序。原式 $H_v=WZ_v$ 改成按行存储就是 $H_v^\top=Z_v^\top W^\top$。本例

$$
Z_v=\begin{bmatrix}1&0&1\\0&2&1\end{bmatrix},\quad
W=\begin{bmatrix}1&0\\0&1\\1&-1\end{bmatrix},\quad
H_v=\begin{bmatrix}1&0&1\\0&2&1\\1&-2&0\end{bmatrix}.
$$

W 只有 6 个权重，不因为有 3 列就变成 18 个。18 是此例稠密相乘的标量乘法次数。若先做整图平均，位置已合成一列，再乘 W 也只剩一列，不能声称恢复了三个局部。

</details>

#### §4.2 训练

对于每张图像 $X_v$，我们生成多轮对话数据：

$$
(X_q^1,X_a^1,\ldots,X_q^T,X_a^T),
$$

其中 $T$ 是总轮数。将所有答案视为助手回复，并将第 $t$ 轮指令 $X_{\rm instruct}^t$ 定义如下，由此组织成一个序列：

- 第一轮 $t=1$：在 $[X_q^1,X_v]$ 与 $[X_v,X_q^1]$ 之间随机选择。
- 后续轮 $t>1$：$X_{\rm instruct}^t=X_q^t$。

以上为原式（2）的分行排版。这产生原表2所示的统一多模态指令遵循序列格式。我们在待预测 token 上，使用 LLM 原本的自回归训练目标进行指令微调。

<form class="rag-reel" id="turn-order" tabindex="-1" aria-labelledby="turn-order-title">
<div class="rag-toolbar">
<strong id="turn-order-title">编者图解 · 第二轮还要再塞一遍图片吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="turn-order-full" title="编者图解 · 第二轮还要再塞一遍图片吗？"><img src="assets/papers/turn-order.svg" width="500" height="390" alt="每一格代表一段，不是恰好一个词元。图和首问可以对调；后续轮次只有新问题，图片已经在此前的上下文里。" /></figure>
<p><strong>先把第一轮的两种次序分清</strong>每一格代表一段，不是恰好一个词元。图和首问可以对调；后续轮次只有新问题，图片已经在此前的上下文里。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="turn-order-1" title="1 / 4　第一种首轮"><img src="assets/papers/turn-order-1.svg" width="500" height="390" alt="先问“什么车”，再给图；接下来才轮到助手回答。图片和问题都是条件。" /></figure>
<p><strong>第一种首轮</strong>先问“什么车”，再给图；接下来才轮到助手回答。图片和问题都是条件。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="turn-order-2" title="2 / 4　另一种首轮"><img src="assets/papers/turn-order-2.svg" width="500" height="390" alt="先给图，再放第一问。换的是条件次序，不是把原答案移到问题前面。" /></figure>
<p><strong>另一种首轮</strong>先给图，再放第一问。换的是条件次序，不是把原答案移到问题前面。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="turn-order-3" title="3 / 4　补上第一答"><img src="assets/papers/turn-order-3.svg" width="500" height="390" alt="首轮完整后，历史里已经有图、问题和“黑色 SUV”这个回答。第二问可以指代“它”。" /></figure>
<p><strong>补上第一答</strong>首轮完整后，历史里已经有图、问题和“黑色 SUV”这个回答。第二问可以指代“它”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="turn-order-4" title="4 / 4　沿用历史追问"><img src="assets/papers/turn-order-4.svg" width="500" height="390" alt="再接“它停在哪”及回答。图没有复制到第二轮。预测第二答时，首轮图和文字仍在左侧可读范围内。" /></figure>
<p><strong>沿用历史追问</strong>再接“它停在哪”及回答。图没有复制到第二轮。预测第二答时，首轮图和文字仍在左侧可读范围内。</p>
</div>
</div>
</form>

<details><summary>原译 · 展开式（3）与条件下标的解释</summary>

具体来说，对于长度为 $L$ 的序列，目标答案 $X_a$ 的概率按原式（3）计算。为手机阅读，先将当前 token 之前的条件记作 $C_i$，再分行表示原来的乘积：

$$
C_i=(X_v,X_{{\rm instruct},<i},X_{a,<i}).
$$

$$
\begin{aligned}
&p(X_a\mid X_v,X_{\rm instruct})\\
&\quad=\prod_{i=1}^{L}p_\theta(x_i\mid C_i).
\end{aligned}\tag{3}
$$

这里 $\theta$ 是可训练参数；$X_{{\rm instruct},<i}$ 与 $X_{a,<i}$ 分别是当前预测 token $x_i$ 之前、所有轮次中的指令 token 与答案 token。预测 token 的示意见表2。式（3）的条件中显式加入 $X_v$，强调所有回答都以图像为依据；为便于阅读，省略系统消息以及此前的所有 `<STOP>`。LLaVA 的训练采用两阶段指令微调。

</details>

**原表2：训练模型使用的输入序列。**

- 系统消息 $X_{\rm system\text{-}message}$，随后 `<STOP>`；
- `Human:` 第一轮指令，`<STOP>`；`Assistant:` 第一轮答案，`<STOP>`；
- `Human:` 第二轮指令，`<STOP>`；`Assistant:` 第二轮答案，`<STOP>`；依此继续。

**原表2图注译文：** 这里只展示两轮对话；实际轮数随指令遵循数据变化。当前实现遵循 Vicuna-v0[9]设置系统消息，且令 `<STOP>` 为 `###`。模型被训练来预测助手答案及何时停止，因此在自回归模型中，只用原表绿色的序列/token 计算损失。

> **编者校读**　把第 5 页表 2 放大看，系统消息、两轮用户指令以及两轮助手回答之后的 `<STOP>` **都印成绿色**；两段答案也为绿色，用户指令文字不是绿色。图注说预测答案与何时停止。读表时先保留原标色，不把某一版代码的分隔符掩码反推回论文，也不要把绿色扩展到整段提问。

<form class="rag-reel" id="template-stop" tabindex="-1" aria-labelledby="template-stop-title">
<div class="rag-toolbar">
<strong id="template-stop-title">编者图解 · 表 2 里绿色究竟落在哪儿？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="template-stop-full" title="编者图解 · 表 2 里绿色究竟落在哪儿？"><img src="assets/papers/template-stop.svg" width="500" height="390" alt="方块按语义段画，不按分词长度画。“停”代表原表的停止符，绿色沿用原表标色。下一幅另设一套练习掩码。" /></figure>
<p><strong>先数分隔符，再看回答</strong>方块按语义段画，不按分词长度画。“停”代表原表的停止符，绿色沿用原表标色。下一幅另设一套练习掩码。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="template-stop-1" title="1 / 4　系统消息之后"><img src="assets/papers/template-stop-1.svg" width="500" height="390" alt="系统消息是条件，它后面的起始停止符是绿色。只盯着助手的两行会漏掉它。" /></figure>
<p><strong>系统消息之后</strong>系统消息是条件，它后面的起始停止符是绿色。只盯着助手的两行会漏掉它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="template-stop-2" title="2 / 4　第一轮的用户部分"><img src="assets/papers/template-stop-2.svg" width="500" height="390" alt="第一问文字不是绿色，紧随其后的停止符却是绿色。两者不能打成同一种颜色。" /></figure>
<p><strong>第一轮的用户部分</strong>第一问文字不是绿色，紧随其后的停止符却是绿色。两者不能打成同一种颜色。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="template-stop-3" title="3 / 4　第一轮的助手部分"><img src="assets/papers/template-stop-3.svg" width="500" height="390" alt="回答和它后面的停止符都为绿色。加上第一问末尾和系统末尾，画面里已有三个绿色停止符。" /></figure>
<p><strong>第一轮的助手部分</strong>回答和它后面的停止符都为绿色。加上第一问末尾和系统末尾，画面里已有三个绿色停止符。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="template-stop-4" title="4 / 4　再添一轮"><img src="assets/papers/template-stop-4.svg" width="500" height="390" alt="续问后和续答后各有一个停止符。示意共五个绿色停止符、两段绿色回答；没有给出每个标记实际切成多少词元。" /></figure>
<p><strong>再添一轮</strong>续问后和续答后各有一个停止符。示意共五个绿色停止符、两段绿色回答；没有给出每个标记实际切成多少词元。</p>
</div>
</div>
</form>

<form class="rag-reel" id="answer-shift" tabindex="-1" aria-labelledby="answer-shift-title">
<div class="rag-toolbar">
<strong id="answer-shift-title">编者练习 · 给十格序列的目标左移一格</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="answer-shift-full" title="编者练习 · 给十格序列的目标左移一格"><img src="assets/papers/answer-shift.svg" width="500" height="390" alt="另造一条简化序列，位置从 0 开始。系、图、问、助分别代表系统、图像占位、用户问题和助手标记。练习不沿用上一图的所有分隔符。" /></figure>
<p><strong>这次只监督答案及其后的停止</strong>另造一条简化序列，位置从 0 开始。系、图、问、助分别代表系统、图像占位、用户问题和助手标记。练习不沿用上一图的所有分隔符。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="answer-shift-1" title="1 / 4　先摆条件和两轮回答"><img src="assets/papers/answer-shift-1.svg" width="500" height="390" alt="十格依次是系、图、问、助、A、B、停、续、C、停。训练时都能并排放在纸上，不表示模型可以向右偷看。" /></figure>
<p><strong>先摆条件和两轮回答</strong>十格依次是系、图、问、助、A、B、停、续、C、停。训练时都能并排放在纸上，不表示模型可以向右偷看。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="answer-shift-2" title="2 / 4　圈出要预测的内容"><img src="assets/papers/answer-shift-2.svg" width="500" height="390" alt="第一答是 A、B 加停，第二答是 C 加停。目标在 4、5、6、8、9 共五格，续问 7 不是目标。" /></figure>
<p><strong>圈出要预测的内容</strong>第一答是 A、B 加停，第二答是 C 加停。目标在 4、5、6、8、9 共五格，续问 7 不是目标。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="answer-shift-3" title="3 / 4　把每个目标连回前一格"><img src="assets/papers/answer-shift-3.svg" width="500" height="390" alt="目标 4 要用 3 的输出；5 用 4；6 用 5。第二轮同理，8 用 7，9 用 8。每根线只错开一格。" /></figure>
<p><strong>把每个目标连回前一格</strong>目标 4 要用 3 的输出；5 用 4；6 用 5。第二轮同理，8 用 7，9 用 8。每根线只错开一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="answer-shift-4" title="4 / 4　只在预测端收集五项"><img src="assets/papers/answer-shift-4.svg" width="500" height="390" alt="有用的输出位置是 3、4、5、7、8。最后的 9 不必再预测一个不存在的下文。位置 7 是条件，却可以发出对 8 的预测。" /></figure>
<p><strong>只在预测端收集五项</strong>有用的输出位置是 3、4、5、7、8。最后的 9 不必再预测一个不存在的下文。位置 7 是条件，却可以发出对 8 的预测。</p>
</div>
</div>
</form>

<details><summary>编者复算 · 为什么回答条件可以不计分，却不能从上下文删去？</summary>

本练习在目标端的掩码是 `0000111011`。拿输出 0–8 去预测目标 1–9，对应的是去掉目标端第一位后的 `000111011`。若直接把原掩码的最后一位去掉，第一答 A 会错用已经看过 A 的表示，第二轮的起点也会错。

举例，若五个目标的条件概率依次是 1/2、1/2、1/4、1/2、1/2，连乘是 1/64。平均负对数为 $\log(64)/5\approx0.831777$。这里的五是**计分目标数**，不是问题加答案的十个位置。目标 8 虽然要看位置 7，位置 7 的用户文字本身没有算进损失。

</details>

##### Stage 1：为特征对齐进行预训练

为了平衡概念覆盖和训练效率，我们将 CC3M 筛选为595K图文对，筛选过程详见原附录。这些配对通过§3描述的简单扩展办法转换为指令遵循数据，每个样本都可视为一轮对话。构造式（2）的输入 $X_{\rm instruct}$ 时，对一张图像 $X_v$ 随机抽取问题 $X_q$，即要求助手简要描述图像的语言指令；监督预测答案 $X_a$ 是原始图像描述。

训练时，我们冻结视觉编码器与 LLM 权重，只将投影矩阵作为可训练参数，即 $\theta=W$，最大化式（3）的似然。这样，图像特征 $H_v$ 就能与预训练 LLM 的词嵌入对齐。这个阶段可以理解为：为冻结的 LLM 训练一个兼容的视觉 tokenizer。

<form class="rag-reel" id="cc-sieve" tabindex="-1" aria-labelledby="cc-sieve-title">
<div class="rag-toolbar">
<strong id="cc-sieve-title">编者选读 · CC3M 怎么缩到约 595K？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="cc-sieve-full" title="编者选读 · CC3M 怎么缩到约 595K？"><img src="assets/papers/cc-sieve.svg" width="500" height="390" alt="把每个短语对应的配文数放在横轴。例子用 2、4、120 三种频次，展示门槛与上限；并非原数据分布。" /></figure>
<p><strong>附录 E 数的是名词短语</strong>把每个短语对应的配文数放在横轴。例子用 2、4、120 三种频次，展示门槛与上限；并非原数据分布。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-sieve-1" title="1 / 4　先按短语计频"><img src="assets/papers/cc-sieve-1.svg" width="500" height="390" alt="三条候选短语各出现在 2、4、120 条配文中。先有这一步，才知道哪些很稀、哪些过于常见。" /></figure>
<p><strong>先按短语计频</strong>三条候选短语各出现在 2、4、120 条配文中。先有这一步，才知道哪些很稀、哪些过于常见。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-sieve-2" title="2 / 4　去掉频次低于三的短语"><img src="assets/papers/cc-sieve-2.svg" width="500" height="390" alt="2 那一行退出。这里筛的是短语，不能据此宣称含这个短语的每张图片都必然删除。" /></figure>
<p><strong>去掉频次低于三的短语</strong>2 那一行退出。这里筛的是短语，不能据此宣称含这个短语的每张图片都必然删除。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-sieve-3" title="3 / 4　先收较少见的短语"><img src="assets/papers/cc-sieve-3.svg" width="500" height="390" alt="从保留下来的低频项开始，4 条配文先进入候选池；高频那一行还在等。" /></figure>
<p><strong>先收较少见的短语</strong>从保留下来的低频项开始，4 条配文先进入候选池；高频那一行还在等。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-sieve-4" title="4 / 4　高频项封顶"><img src="assets/papers/cc-sieve-4.svg" width="500" height="390" alt="若同一短语频次超过 100，从它的配文里随机取 100 条。按短语数出来的入池次数不一定等于不同图片数。" /></figure>
<p><strong>高频项封顶</strong>若同一短语频次超过 100，从它的配文里随机取 100 条。按短语数出来的入池次数不一定等于不同图片数。</p>
</div>
</div>
</form>

> **编者补读**　附录 E 说按整个数据集的图注抽取名词短语。原图 7 对象是不同名词短语的数量，图例从 108,182 到 31,423；这两数不是图文对数。下方另一个 158K 也不是 595K 再筛一次的结果。

##### Stage 2：端到端微调

我们始终冻结视觉编码器权重，继续更新 LLaVA 中已经预训练的投影层和 LLM 权重，即式（3）中的可训练参数是 $\theta=\{W,\phi\}$。我们考虑两个具体使用场景：

- **多模态聊天机器人。** 在§3的158K语言—图像指令遵循数据上微调，得到聊天机器人。三类回复中，对话是多轮的，另外两类是单轮的。训练时对它们进行均匀采样。
- **科学问答。** 在 ScienceQA 基准[34]上研究我们的方法。这是首个为答案附有详细讲解与解释的大规模多模态科学问题数据集。每个问题有自然语言或图像形式的上下文；助手用自然语言给出推理过程，并从多个选项中选择答案。对于式（2）的训练，将数据组织为单轮对话：问题与上下文构成 $X_{\rm instruct}$，推理与答案构成 $X_a$。

<form class="rag-reel" id="train-forks" tabindex="-1" aria-labelledby="train-forks-title">
<div class="rag-toolbar">
<strong id="train-forks-title">编者图解 · 对齐之后，是接着训同一批数据吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="train-forks-full" title="编者图解 · 对齐之后，是接着训同一批数据吗？"><img src="assets/papers/train-forks.svg" width="500" height="390" alt="上方先学共同接口。下方的聊天和 ScienceQA 是两种使用场景，不是要把聊天数据再当科学问答测试集。" /></figure>
<p><strong>从一条干线读出两个分支</strong>上方先学共同接口。下方的聊天和 ScienceQA 是两种使用场景，不是要把聊天数据再当科学问答测试集。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="train-forks-1" title="1 / 4　先定住两端"><img src="assets/papers/train-forks-1.svg" width="500" height="390" alt="已有 CLIP 视觉塔和 Vicuna 语言模型，中间的 W 需要学。没有先把语言模型随机初始化。" /></figure>
<p><strong>先定住两端</strong>已有 CLIP 视觉塔和 Vicuna 语言模型，中间的 W 需要学。没有先把语言模型随机初始化。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="train-forks-2" title="2 / 4　让描述监督 W"><img src="assets/papers/train-forks-2.svg" width="500" height="390" alt="595K 对来自筛过的 CC3M，回答目标是配文本身。误差信号可以穿过固定的语言模型，更新只落在 W 上。" /></figure>
<p><strong>让描述监督 W</strong>595K 对来自筛过的 CC3M，回答目标是配文本身。误差信号可以穿过固定的语言模型，更新只落在 W 上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="train-forks-3" title="3 / 4　接聊天分支"><img src="assets/papers/train-forks-3.svg" width="500" height="390" alt="换成 158K 条由图注和框辅助生成的指令，更新 W 和语言模型；视觉端仍然固定。多轮对话只是其中一种。" /></figure>
<p><strong>接聊天分支</strong>换成 158K 条由图注和框辅助生成的指令，更新 W 和语言模型；视觉端仍然固定。多轮对话只是其中一种。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="train-forks-4" title="4 / 4　另接科学问答分支"><img src="assets/papers/train-forks-4.svg" width="500" height="390" alt="单独用问题与上下文作条件，让模型给理由和答案。两条分支都接在预训练之后，不是一条必须顺次走完的流水线。" /></figure>
<p><strong>另接科学问答分支</strong>单独用问题与上下文作条件，让模型给理由和答案。两条分支都接在预训练之后，不是一条必须顺次走完的流水线。</p>
</div>
</div>
</form>

> **编者冻结表。** “端到端”不等于所有模块都解冻；Stage 1/Stage 2 是原§4.2内的未编号标题，不是原论文的§4.2.1/§4.2.2。

| 阶段 | 视觉编码器 $g$ | 投影 $W$ | 语言模型 $\phi$ |
| --- | --- | --- | --- |
| Stage 1 | 冻结 | 更新 | 冻结 |
| Stage 2 | 冻结 | 更新 | 更新 |

<details><summary>编者补读 · 训练时，哪些参数需要更新，哪些中间结果仍要用？</summary>

冻结 LLM 参数也不等于可切断经过 LLM 到 $W$ 的梯度路径：Stage 1必须利用答案损失对视觉输入嵌入的导数。反之，固定视觉塔无需为更新它而保留参数梯度。原文“均匀采样”没有在本核心段落说明是按三类各占三分之一还是按合并样本均匀；本页不由该句推造精确混合权重。

附录 C 的聊天配方把两个预算分开：CC-595K 训练 1 轮、学习率 0.002、批次 128；Instruct-158K 训练 3 轮、学习率 0.00002、批次 32。用 Adam、无权重衰减、余弦学习率，预热比例 3%；微调时使用全分片数据并行和梯度检查点，不做卸载。作者用 8 张 A100。这些是特定报告的训练条件，不是下文 ScienceQA 的 12 轮。

[笔记里的冻结乘子例子](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=freeze-path)把“参数不变、仍然反传”拆成了一步乘法；实际模型中的回答损失不是那个平方误差。

</details>

### 编者选读 §5.1 · 冰箱里有草莓，也有酸奶，就一定有草莓酸奶吗？

原表 6 的例子指出一个比认错字更隐蔽的问题。模型可能同时读出两个对象，却没记住哪个属性修饰哪个对象。已经认出草莓和酸奶，再增加一句流利说明，反而可能掩盖错误。

<form class="rag-reel" id="binding" tabindex="-1" aria-labelledby="binding-title">
<div class="rag-toolbar">
<strong id="binding-title">编者图解 · 证据支持的是并列，还是修饰？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="binding-full" title="编者图解 · 证据支持的是并列，还是修饰？"><img src="assets/papers/binding.svg" width="500" height="390" alt="示意图把果盒和酸奶杯分开。问题不是冰箱里有没有两样东西，而是某种口味能不能归给那杯酸奶。" /></figure>
<p><strong>两种食物之间少了一条关系</strong>示意图把果盒和酸奶杯分开。问题不是冰箱里有没有两样东西，而是某种口味能不能归给那杯酸奶。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="binding-1" title="1 / 4　两个位置分别读"><img src="assets/papers/binding-1.svg" width="500" height="390" alt="果盒里有草莓，旁边是酸奶杯。各自有一个位置；现在只知道两者同时存在。" /></figure>
<p><strong>两个位置分别读</strong>果盒里有草莓，旁边是酸奶杯。各自有一个位置；现在只知道两者同时存在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="binding-2" title="2 / 4　把位置丢掉"><img src="assets/papers/binding-2.svg" width="500" height="390" alt="如果只保留词袋，手里只剩“草莓”“酸奶”。原来的包装边界不见了。" /></figure>
<p><strong>把位置丢掉</strong>如果只保留词袋，手里只剩“草莓”“酸奶”。原来的包装边界不见了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="binding-3" title="3 / 4　误把两个词接成一个"><img src="assets/papers/binding-3.svg" width="500" height="390" alt="从两个词直接造出“草莓味酸奶”，多了一条原来没有的属性连线。常见搭配不等于画面证据。" /></figure>
<p><strong>误把两个词接成一个</strong>从两个词直接造出“草莓味酸奶”，多了一条原来没有的属性连线。常见搭配不等于画面证据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="binding-4" title="4 / 4　把标签接回杯子"><img src="assets/papers/binding-4.svg" width="500" height="390" alt="例子里可辨的杯子有蓝莓口味的标记。把标记连回对应容器，草莓仍在自己的果盒里。其余看不清的杯子不能靠联想补味道。" /></figure>
<p><strong>把标签接回杯子</strong>例子里可辨的杯子有蓝莓口味的标记。把标记连回对应容器，草莓仍在自己的果盒里。其余看不清的杯子不能靠联想补味道。</p>
</div>
</div>
</form>

原文的开放回答评测也有自己的局限。COCO 版用 30 张图、每张三类问题，共 90 题；野外版用 24 张图、60 题。候选模型看图，文字 GPT-4 根据人工文字信息与问题生成参照，再由文字评委比较输出。表 5 给 LLaVA 的 **67.3 ± 2.0 是相对评分**，不是“60 题答对 67.3%”。这跟接下来的多项选择题准确率不是一把尺。

### §5.2 ScienceQA

ScienceQA[34]包含约21K道多模态选择题，领域广泛，覆盖3个学科、26个主题、127个类别和379项技能。数据集划分为训练、验证、测试集，分别有12,726、4,241、4,241个样本。我们考虑的代表性方法包括使用与不使用思维链（CoT）的 GPT-3.5模型 `text-davinci-002`、LLaMA-Adapter[59]以及多模态思维链 MM-CoT[61]；后者是当时该数据集上的最先进方法。更多基线数字见[34]。

结果见表7。对于 LLaVA，我们使用最后一层之前的视觉特征，要求模型先预测理由、再预测答案，并训练12轮。它得到90.92%的准确率，与当时最先进的91.68%相当接近。为探索 LLM 的极限，我们还以两样本上下文学习提示 GPT-4，得到82.69%的准确率，比 GPT-3.5的75.17%绝对提高7.52个百分点。

我们注意到，对相当多的问题，GPT-4 失败的原因只是它报告缺少图像或图表等上下文。我们考虑两种结合本模型与 GPT-4 输出的方案：

1. **补充 GPT-4。** 当 GPT-4 不能给出答案时，使用我们方法的预测。该方案得到90.97%的准确率，几乎与单独使用我们的方法相同。
2. **GPT-4作评委。** 当 GPT-4 与 LLaVA 的答案不同时，再次提示 GPT-4，让它根据问题和这两个输出给出自己的最终答案。这与 CoT 的思路相似，不过加入了另一个模型提供的外部知识。令人惊讶的是，这种方案在所有问题类别上都有一致改善，达到当时新的最先进准确率92.53%。

有趣的是，无法处理图像的纯文本 GPT-4，还提高了模型在以图像为上下文的问题上的整体表现。这是因为其中某些问题无需图像上下文也能答对；GPT-4评委可以识别这些情形，并修正 LLaVA 的部分错误，例子见原附录。据我们所知，这是首次将 GPT-4 用于模型集成。我们希望该发现鼓励未来研究探索更有效地利用 LLM 进行模型集成的方法。

> **编者校读。** 原文开头称“two representative methods”，后面实际列出上述多个方法系列；译文保留方法名单，不据此删掉任何一组。75.17%对应表7的 **GPT-3.5 w/ CoT**，不是不带 CoT 的73.97%。所有“最先进”和“首次”均为固定论文作者在当时的表述，不是本课程对2026年的重新认定。

<form class="rag-reel" id="judge-fork" tabindex="-1" aria-labelledby="judge-fork-title">
<div class="rag-toolbar">
<strong id="judge-fork-title">编者图解 · 谁写答案，谁在分歧时再判断？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="judge-fork-full" title="编者图解 · 谁写答案，谁在分歧时再判断？"><img src="assets/papers/judge-fork.svg" width="500" height="390" alt="图里用 A、B 代表选择题选项。两个系统给同一个问题作答；规则只决定谁交卷，不保证最后一定改对。" /></figure>
<p><strong>别把三种预测当成一次调用</strong>图里用 A、B 代表选择题选项。两个系统给同一个问题作答；规则只决定谁交卷，不保证最后一定改对。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="judge-fork-1" title="1 / 4　只有 LLaVA"><img src="assets/papers/judge-fork-1.svg" width="500" height="390" alt="图像和问题都交给视觉助手，假设它选 B。这个分支只有一个模型给答案。" /></figure>
<p><strong>只有 LLaVA</strong>图像和问题都交给视觉助手，假设它选 B。这个分支只有一个模型给答案。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="judge-fork-2" title="2 / 4　补充规则遇到缺答"><img src="assets/papers/judge-fork-2.svg" width="500" height="390" alt="纯文字 GPT-4 说缺少图片，按补充规则退回 LLaVA 的 B。如果文字模型已经作答，这条规则不要求再评一次。" /></figure>
<p><strong>补充规则遇到缺答</strong>纯文字 GPT-4 说缺少图片，按补充规则退回 LLaVA 的 B。如果文字模型已经作答，这条规则不要求再评一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="judge-fork-3" title="3 / 4　两边都答，却不一样"><img src="assets/papers/judge-fork-3.svg" width="500" height="390" alt="另一道题里文字模型选 A，LLaVA 选 B。补充规则已有文字答案，不会因意见不同自动再问。" /></figure>
<p><strong>两边都答，却不一样</strong>另一道题里文字模型选 A，LLaVA 选 B。补充规则已有文字答案，不会因意见不同自动再问。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="judge-fork-4" title="4 / 4　换成评委规则"><img src="assets/papers/judge-fork-4.svg" width="500" height="390" alt="发生分歧时把题目和两份输出交给 GPT-4 再判断。最终答案由这次调用给出；它读过两个回答，仍没有直接看图。" /></figure>
<p><strong>换成评委规则</strong>发生分歧时把题目和两份输出交给 GPT-4 再判断。最终答案由这次调用给出；它读过两个回答，仍没有直接看图。</p>
</div>
</div>
</form>

#### 原表7：ScienceQA 准确率（%）

原表按学科、上下文模态、年级与总体分组；为避免手机上九个数值列挤在一起，拆为四张表，**不删行、不删数值**。前六行来自已有文献，后四行来自论文作者自己的实验。星号标识纯文本 GPT-4，均为作者评测。

**总体与文献来源。**

| 方法 | 总体 | 结果来源 |
| --- | ---: | --- |
| Human | 88.40 | [34] |
| GPT-3.5 | 73.97 | [34] |
| GPT-3.5 + CoT | 75.17 | [34] |
| LLaMA-Adapter | 85.19 | [59] |
| MM-CoT Base | 84.91 | [61] |
| MM-CoT Large | 91.68 | [61] |
| GPT-4* | 82.69 | 本文实验 |
| LLaVA | 90.92 | 本文实验 |
| LLaVA + GPT-4* 补充 | 90.97 | 本文实验 |
| LLaVA + GPT-4* 评委 | 92.53 | 本文实验 |

**学科。** NAT：自然科学；SOC：社会科学；LAN：语言科学。下表及后续表将两个集成简写为“补充集成”和“评委集成”，仍分别表示上一表的 LLaVA + GPT-4*。

| 方法 | NAT | SOC | LAN |
| --- | ---: | ---: | ---: |
| Human | 90.23 | 84.97 | 87.48 |
| GPT-3.5 | 74.64 | 69.74 | 76.00 |
| GPT-3.5 + CoT | 75.44 | 70.87 | 78.09 |
| LLaMA-Adapter | 84.37 | 88.30 | 84.36 |
| MM-CoT Base | 87.52 | 77.17 | 85.82 |
| MM-CoT Large | 95.91 | 82.00 | 90.82 |
| GPT-4* | 84.06 | 73.45 | 87.36 |
| LLaVA | 90.36 | 95.95 | 88.00 |
| 补充集成 | 90.36 | 95.50 | 88.55 |
| 评委集成 | 91.56 | 96.74 | 91.09 |

**上下文模态。** TXT：文本上下文；IMG：图像上下文；NO：无上下文。

| 方法 | TXT | IMG | NO |
| --- | ---: | ---: | ---: |
| Human | 89.60 | 87.50 | 88.10 |
| GPT-3.5 | 74.44 | 67.28 | 77.42 |
| GPT-3.5 + CoT | 74.68 | 67.43 | 79.93 |
| LLaMA-Adapter | 83.72 | 80.32 | 86.90 |
| MM-CoT Base | 87.88 | 82.90 | 86.83 |
| MM-CoT Large | 95.26 | 88.80 | 92.89 |
| GPT-4* | 81.87 | 70.75 | 90.73 |
| LLaVA | 89.49 | 88.00 | 90.66 |
| 补充集成 | 89.05 | 87.80 | 91.08 |
| 评委集成 | 90.62 | 88.99 | 93.52 |

**年级。** G1–6：1–6年级；G7–12：7–12年级。

| 方法 | G1–6 | G7–12 |
| --- | ---: | ---: |
| Human | 91.59 | 82.42 |
| GPT-3.5 | 76.80 | 68.89 |
| GPT-3.5 + CoT | 78.23 | 69.68 |
| LLaMA-Adapter | 85.83 | 84.05 |
| MM-CoT Base | 84.65 | 85.37 |
| MM-CoT Large | 92.44 | 90.31 |
| GPT-4* | 84.69 | 79.10 |
| LLaVA | 90.93 | 90.90 |
| 补充集成 | 92.22 | 88.73 |
| 评委集成 | 92.73 | 92.16 |

**原表7图注译文：** ScienceQA 数据集上的准确率（%）。类别缩写含义如上。带标记的 GPT-4 为纯文本模型，由我们评测。我们提出的与纯文本 GPT-4 进行模型集成的方法，在所有类别中一致改善模型表现，达到新的最先进水平。

<form class="rag-reel" id="score-ladder" tabindex="-1" aria-labelledby="score-ladder-title">
<div class="rag-toolbar">
<strong id="score-ladder-title">编者图解 · 92.53% 应写在谁的名下？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="score-ladder-full" title="编者图解 · 92.53% 应写在谁的名下？"><img src="assets/papers/score-ladder.svg" width="500" height="390" alt="坐标从 80% 起，只用来读同一列的差，不能用条长当作准确率之比。分数是论文结果。" /></figure>
<p><strong>先锁定表 7 的总体列</strong>坐标从 80% 起，只用来读同一列的差，不能用条长当作准确率之比。分数是论文结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-ladder-1" title="1 / 4　纯文字起点"><img src="assets/papers/score-ladder-1.svg" width="500" height="390" alt="两样本提示的文字 GPT-4 是 82.69%。上文 75.17% 指 GPT-3.5 加推理链，7.52 是百分点差。" /></figure>
<p><strong>纯文字起点</strong>两样本提示的文字 GPT-4 是 82.69%。上文 75.17% 指 GPT-3.5 加推理链，7.52 是百分点差。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-ladder-2" title="2 / 4　视觉助手单独作答"><img src="assets/papers/score-ladder-2.svg" width="500" height="390" alt="LLaVA 单模型 90.92%。这一行没有分歧后的评委调用。" /></figure>
<p><strong>视觉助手单独作答</strong>LLaVA 单模型 90.92%。这一行没有分歧后的评委调用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-ladder-3" title="3 / 4　缺答时补充"><img src="assets/papers/score-ladder-3.svg" width="500" height="390" alt="补充集成 90.97%，只比 90.92 多 0.05 个百分点。横轴上两端靠得很近。" /></figure>
<p><strong>缺答时补充</strong>补充集成 90.97%，只比 90.92 多 0.05 个百分点。横轴上两端靠得很近。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-ladder-4" title="4 / 4　分歧时再评"><img src="assets/papers/score-ladder-4.svg" width="500" height="390" alt="评委集成 92.53%，比单模型多 1.61 个百分点。预算里要算上文字模型和追加判断。" /></figure>
<p><strong>分歧时再评</strong>评委集成 92.53%，比单模型多 1.61 个百分点。预算里要算上文字模型和追加判断。</p>
</div>
</div>
</form>

> **编者：三种结果必须分开。** 90.92%是 LLaVA；90.97%是缺答时补充；92.53%是分歧时再次调用 GPT-4 的评委集成。后者比单模型高1.61个百分点，却使用了额外模型与调用预算。表中的“一致改善”应理解为**评委集成相对 LLaVA**在各分组中的改善，不是每个分组都击败所有文献基线；例如 MM-CoT Large 的 NAT 95.91高于评委集成91.56。总体分数也不是把八个分组百分数简单平均。

<form class="rag-reel" id="subject-groups" tabindex="-1" aria-labelledby="subject-groups-title">
<div class="rag-toolbar">
<strong id="subject-groups-title">编者练习 · 为什么不该把八个分组平均？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="subject-groups-full" title="编者练习 · 为什么不该把八个分组平均？"><img src="assets/papers/subject-groups.svg" width="500" height="390" alt="用四道自拟题演示。一列是一道题。每次按不同属性分组，重新贴标签不会多出新的答卷。" /></figure>
<p><strong>四道选择题，三种划分</strong>用四道自拟题演示。一列是一道题。每次按不同属性分组，重新贴标签不会多出新的答卷。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="subject-groups-1" title="1 / 4　先按题数计"><img src="assets/papers/subject-groups-1.svg" width="500" height="390" alt="四道中只错最后一道，总体是 3 ÷ 4 = 75%。" /></figure>
<p><strong>先按题数计</strong>四道中只错最后一道，总体是 3 ÷ 4 = 75%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="subject-groups-2" title="2 / 4　按学科分组"><img src="assets/papers/subject-groups-2.svg" width="500" height="390" alt="前三题在同一学科，全对；最后一题在另一学科，答错。两组准确率 100% 和 0%，等权平均只有 50%。" /></figure>
<p><strong>按学科分组</strong>前三题在同一学科，全对；最后一题在另一学科，答错。两组准确率 100% 和 0%，等权平均只有 50%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="subject-groups-3" title="3 / 4　按年级再划一次"><img src="assets/papers/subject-groups-3.svg" width="500" height="390" alt="前两题同年级，后两题同年级，得到 100% 和 50%。各组样本数碰巧相等，平均才回到 75%。" /></figure>
<p><strong>按年级再划一次</strong>前两题同年级，后两题同年级，得到 100% 和 50%。各组样本数碰巧相等，平均才回到 75%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="subject-groups-4" title="4 / 4　把上下文也贴上去"><img src="assets/papers/subject-groups-4.svg" width="500" height="390" alt="同一条错题现在同时出现在学科、年级和上下文标签下。统计总体时它仍只错一次，不能把几套分组当成互不重叠的题。" /></figure>
<p><strong>把上下文也贴上去</strong>同一条错题现在同时出现在学科、年级和上下文标签下。统计总体时它仍只错一次，不能把几套分组当成互不重叠的题。</p>
</div>
</div>
</form>

> **编者复算**　原划分 12,726 + 4,241 + 4,241 = 21,208。训练、验证、测试是三份样本；而表 7 的学科、上下文与年级，是对同一批测试题的不同观察方向。图中四道题的划分是专门为解释分母构造的，不推断论文各子组的样本量。

#### 消融

我们在表8中对 ScienceQA 上的若干设计选择作消融。

**（i）视觉特征。** 使用 CLIP 视觉编码器最后一层特征时，得到89.96%，比使用最后一层之前特征低0.96个百分点。我们假设，这是因为最后一层特征比前一层更关注全局与抽象的图像属性，而前一层可能更关注局部属性，有利于理解具体图像细节。

**（ii）思维链。** 为了决定模型预测中答案和推理过程的顺序，我们运行两个版本。答案优先的版本在12轮训练中达到最佳准确率89.77%；推理优先的版本则只需6轮就能达到89.77%，但继续训练没有进一步改善。训练24轮也没有提高性能。我们据此认为，类似 CoT 的推理优先策略可以显著改善收敛，但对最终性能的贡献相对较小。

**（iii）预训练。** 跳过预训练，直接从头在 ScienceQA 上训练，性能降至85.81%。5.11个百分点的绝对下降，说明我们的预训练阶段对于在保留大量预训练知识的同时对齐多模态特征很重要。

**（iv）模型规模。** 保持与最佳13B模型相同的全部配置，训练一个7B模型，得到89.84%的准确率，比90.92%低1.08个百分点，体现了模型规模的重要性。

**原表8：设计选择消融（%）。** “之前”指最后一个视觉 Transformer 层之前；“最后层”指其输出。括号是与最佳变体90.92的差，原表用红字显示；破折号表示原表未报告，不表示零。

| 变体 | 之前 | 最后层 |
| --- | ---: | ---: |
| 最佳变体 | 90.92 | 89.96（−0.96） |
| 先预测答案 | — | 89.77（−1.15） |
| 跳过对齐预训练 | 85.81（−5.11） | — |
| 7B模型 | 89.84（−1.08） | — |

> **编者保留的原文不一致与归因边界。** 主结果描述“推理优先、最后层之前、12轮”为90.92%，而消融段又写推理优先在6轮达89.77%后不再改善。原段没有明确补齐两者的不同实验条件；本页不替作者猜测或把89.77改成90.92。表8把“先预测答案”放在**最后层**列，故它相对90.92的−1.15同时跨越了特征选择，不能全归因为答案顺序。表8的“from scratch”是**跳过本论文的对齐预训练阶段**，不等于把 CLIP/Vicuna 参数全部随机初始化。关于局部特征的解释是作者假设，不是独立因果验证。

<form class="rag-reel" id="ablate" tabindex="-1" aria-labelledby="ablate-title">
<div class="rag-toolbar">
<strong id="ablate-title">编者图解 · 表 8 的 −1.15，究竟改了几件事？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="ablate-full" title="编者图解 · 表 8 的 −1.15，究竟改了几件事？"><img src="assets/papers/ablate.svg" width="500" height="390" alt="第一行对应最佳变体的顺序，第二行改成答案在前。破折号是真没有报告，不是 0%。只沿一条轴走，才接近一次只换一项。" /></figure>
<p><strong>把“哪一层”和“先写什么”放成两条轴</strong>第一行对应最佳变体的顺序，第二行改成答案在前。破折号是真没有报告，不是 0%。只沿一条轴走，才接近一次只换一项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ablate-1" title="1 / 4　从左上角起步"><img src="assets/papers/ablate-1.svg" width="500" height="390" alt="最后视觉层之前取特征，先给理由，主结果 90.92%。这格是原表报告差值所用的基准。" /></figure>
<p><strong>从左上角起步</strong>最后视觉层之前取特征，先给理由，主结果 90.92%。这格是原表报告差值所用的基准。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ablate-2" title="2 / 4　先横着走一步"><img src="assets/papers/ablate-2.svg" width="500" height="390" alt="只换到最后层那列，表中是 89.96%，比基准低 0.96 个百分点。" /></figure>
<p><strong>先横着走一步</strong>只换到最后层那列，表中是 89.96%，比基准低 0.96 个百分点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ablate-3" title="3 / 4　保持最后层，再往下走"><img src="assets/papers/ablate-3.svg" width="500" height="390" alt="答案优先那格为 89.77%。与同列的 89.96 相差 0.19 点，不能说成表上相对于全局最佳的 1.15 点。" /></figure>
<p><strong>保持最后层，再往下走</strong>答案优先那格为 89.77%。与同列的 89.96 相差 0.19 点，不能说成表上相对于全局最佳的 1.15 点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ablate-4" title="4 / 4　看看缺的那一格"><img src="assets/papers/ablate-4.svg" width="500" height="390" alt="从 90.92 斜走到 89.77，同时跨行和列。若想在“之前”这一列单看顺序，左下角却没有结果可减。" /></figure>
<p><strong>看看缺的那一格</strong>从 90.92 斜走到 89.77，同时跨行和列。若想在“之前”这一列单看顺序，左下角却没有结果可减。</p>
</div>
</div>
</form>

<details><summary>编者核算 · 能把 0.19 点当成可靠的因果效应吗？</summary>

不能。0.19 只是按表中同列相减，缺重复试验与误差范围，且正文中先写理由的收敛描述还存在前述歧义。其他差值按全局最佳重算：90.92 − 85.81 = 5.11，90.92 − 89.84 = 1.08。跨配置做差，不能倒推出所有数据集上“必须”发生的变化。

</details>

## 合上论文，能否自己给这两张图判分？

| 要检查的事 | CLIP v1 | 初代 LLaVA v2 |
| --- | --- | --- |
| 文字的角色 | 提供原配对；生成分类器权重 | 指令、历史与待预测回答 |
| 视觉接口 | 整图的单位方向，和整句比较 | 多个局部经投影变成连续输入 |
| 监督位置 | 原配对的行目标与列目标 | 给定条件下的自回归目标，核对具体模板 |
| 哪些部分更新 | 两塔、各自投影与尺度 | 先 W，再 W 和语言端；视觉端始终冻结 |
| 数据 | WIT 的网页图文对 | CC3M 子集做对齐；聊天与科学问答分支另计 |
| 怎样比较 | 类名集合、提示、缓存、是否拟合探针、分布 | 回答协议、评委可见信息、额外调用和预算 |

<details><summary>1．两对图文正例余弦都是 1。能断言训练成功吗？</summary>

不能。全挤到同一方向时，负例也是 1，两个方向都平分，损失是 $\log 2$。还要看负例能不能拉开。

</details>

<details><summary>2．追加一个类别但不改旧向量，旧余弦和旧概率会一起保持吗？</summary>

余弦可以不变，softmax 分母却多了一项。原选项里的第一名与占比都可能变化。

</details>

<details><summary>3．CLIP 的文本塔用因果遮罩，为什么还不能据此认定它会写描述？</summary>

遮罩限制信息从哪儿读。训练做的是整段读出后的双向配对，不是对每个配文 token 做下一项预测。

</details>

<details><summary>4．LLaVA 冻结语言模型，就能切断整段语言模型的求导吗？</summary>

如果切断了从回答损失到视觉输入的路径，投影器 W 就收不到梯度。参数不更新不等于输入导数无用。

</details>

<details><summary>5．为什么纯文字教师能帮助含图题，而不必假定它看到了图？</summary>

生成数据时它可以读图注与框；ScienceQA 集成时，还能依赖题干、常识和两份输出。有些题不必看图也能答对。这不是视觉核验的证据。

</details>

<details><summary>6．想把 92.53% 写进单模型排行榜，缺了什么？</summary>

缺的是同一评测条件。它属于 LLaVA 与 GPT-4 评委集成。单模型一行是 90.92%，补充规则则是 90.97%。

</details>

<details><summary>7．哪个空格让我们无法从表 8 单独识别最佳特征层上的答案顺序效应？</summary>

“答案优先、最后层之前”没有报告。相对 90.92% 的 1.15 点差跨了两个轴，不能全算给答案顺序。

</details>

[回到电影票算例](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=ticket-edge) · [延伸：连接方式、张量和梯度](#/c/stanford-cs336-2026/lec/ext15?v=notes)

## 来源、署名、许可与改动

两篇都是本讲讲义引用的论文，以下核心与选读为编者学习路径，不是课程额外规定的必读清单。页码按固定 PDF 从第一页起计。各项实验成绩归原作者，未作为本站实测结果。

| 固定版本 | 核心 | 编者选读 |
| --- | --- | --- |
| CLIP v1 | §§2.1–2.5，页 3–5；§3.1.2，页 6；§3.1.4，页 7–8；§6，页 18–20 | §§3.2–3.3，页 11–16 及页 17 图 15；§§7.1–7.3，页 21–25 |
| LLaVA v2 | §3，页 2–4；§§4.1–4.2，页 4–5；§5.2，页 8–9；以上是完整核心译文 | §5.1，页 5–8；§6，页 9；附录 C、E、F，页 20–25。选读部分为编者说明，非续译 |

### CLIP：非独占分发许可下的自主精读

**完整作者：** Alec Radford、Jong Wook Kim、Chris Hallacy、Aditya Ramesh、Gabriel Goh、Sandhini Agarwal、Girish Sastry、Amanda Askell、Pamela Mishkin、Jack Clark、Gretchen Krueger、Ilya Sutskever。Alec Radford与Jong Wook Kim为共同贡献作者。

- 原题：*Learning Transferable Visual Models From Natural Language Supervision*。
- 固定版本：[arXiv:2103.00020v1，2021-02-26](https://arxiv.org/abs/2103.00020v1)；[固定PDF](https://arxiv.org/pdf/2103.00020v1)，48个物理PDF页。
- 许可入口：[arXiv non-exclusive license to distribute 1.0](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)。它授权 arXiv 分发，不是授予公众全文翻译权；软件或模型的许可不替代论文授权。
- 本页为编者独立组织的技术讲解、原创数学推导与必要短引，**不是论文全文或指定核心的逐句翻译**；未公开原PDF、原图和原文镜像。

### LLaVA：CC BY 4.0指定核心中文改编

**完整作者：** Haotian Liu、Chunyuan Li、Qingyang Wu、Yong Jae Lee。题名页标示 Haotian Liu与Chunyuan Li为共同贡献作者。原作发表于 NeurIPS 2023；本页固定版本不与后来 LLaVA 系列混用。

- 原题：*Visual Instruction Tuning*。
- 固定版本：[arXiv:2304.08485v2，2023-12-11](https://arxiv.org/abs/2304.08485v2)；[固定PDF](https://arxiv.org/pdf/2304.08485v2)，25个物理PDF页；[作者项目入口](https://llava-vl.github.io/)。
- 固定版本元数据的许可链接指向 [Creative Commons Attribution 4.0 International（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)；[法律文本](https://creativecommons.org/licenses/by/4.0/legalcode.en)。该许可允许满足署名与改动说明条件的翻译和改编；不暗示原作者背书。

**修改声明：** 本课程编者于2026-11-15将指定§§3、4.1–4.2、5.2完整译为简体中文；保留原作公式1–3、表1/2/7/8的文字与数值、图1图注、各段论证和局限；调整段落顺序以容纳浮动表格，拆分宽表与长公式，以文字说明原架构图，未复刊照片。另加入明确标为“编者”的推导、实验解释与自测；保留并指出原版交叉引用及消融叙述的疑点。不是整篇论文全译，不是原作者、Stanford、Microsoft、OpenAI或相关项目认可的官方译文。原作权利归各作者和相应权利人；本页 LLaVA 译文及其编者改编贡献以 CC BY 4.0提供，按原状提供、不作担保，相关责任限制见许可全文。

**第三方权利边界：** 论文许可仅覆盖许可人有权许可的部分，不自动授权 COCO 照片及其原始数据集、CC3M原网页图片、Vicuna/LLaMA/CLIP权重、GPT服务、商标或外部论文材料。表1文字是对本篇示例的翻译，不是对整个 COCO 数据的再许可；没有复制表内照片。任何下载、训练、服务调用或再分发都须分别核对相应资产的许可和条款。本页没有执行这些操作。

**本次图解与校读说明：** 保留 LLaVA 上述中文译段与表格次序；式（3）正文与条件下标可展开。新增分步示意、练习、附录和评测对照均属编者内容。对照附录第 23 页表 14、正文第 5 页表 2，校正先前编者对交叉引用及停止符颜色的解读。译文沿用的表 7 星号对应原表的 †，表示作者评测的纯文字 GPT-4。未复刊原作照片或图版。
