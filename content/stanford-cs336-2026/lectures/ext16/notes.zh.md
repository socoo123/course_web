---
title: "技术报告与源码阅读：四张答卷，三个分数"
lectureId: ext16
kind: "编者原创专题"
source: DeepSeek-AI，DeepSeek-R1 v2；Rafailov 等，DPO v3；Stanford CS336 Spring 2026，Assignment 5 两册及配套源码。
license: 独立讲解、教学算例与自绘图；论文版本、署名、改写和使用范围见页底。
status: 编者选读，不是独立课堂。报告数值与自拟算例分列；静态源码不表示作业已运行，也不表示复现了模型成绩。
---

# 技术报告与源码阅读：四张答卷，三个分数

**9 − 3 等于几？** 答题器交了四张纸，依次写着 **7、7、6、7**。

小报的标题是「换了训练方法，正确率从 25% 升到 100%，成本不变」。你找作者要新旧两份记录，他却只递来这四张纸。**不换模型，不改一个字，能凑出标题里的两个数吗？** 如果必须交一个答案，你又会交几？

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

<form class="rag-reel" id="six-ballots" tabindex="-1" aria-labelledby="six-ballots-title">
<div class="rag-toolbar">
<strong id="six-ballots-title">把同样四张答卷判三次</strong>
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
<figure class="diagram" id="six-ballots-full" title="一题，三种判法"><img src="assets/six-ballots.svg" width="480" height="400" alt="四张纸只有第三张正确。逐张平均为四分之一，至少对过一次得一分，投票选出错误的七，得零分。" /></figure>
<p><strong>先把判卷规则盖住</strong>这是一道自拟题。上面四张纸始终不换，下面只换把它们合成一个数的办法。哪种办法还需要有人认得正确答案？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="six-ballots-1" title="1 / 4　先留下四次回答"><img src="assets/six-ballots-1.svg" width="480" height="400" alt="第一、二、四张写七，第三张写六，正确答案是六。" /></figure>
<p><strong>先别替它挑</strong>如果用户只会随机收到其中一张，就要给每张纸相同的机会，不能事后把写着 6 的那张塞给他。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="six-ballots-2" title="2 / 4　每张纸各占一份"><img src="assets/six-ballots-2.svg" width="480" height="400" alt="每张各占四分之一，只有第三份算对，合起来是百分之二十五。" /></figure>
<p><strong>随机拿一张</strong>逐张判对错，得到 0、0、1、0。四个数的平均是 25%。它估计这套采样办法答一次有多大把握。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="six-ballots-3" title="3 / 4　只查有没有答对过"><img src="assets/six-ballots-3.svg" width="480" height="400" alt="四条路径中有一条抵达正确答案，所以这一题算成功。" /></figure>
<p><strong>找出一张就算过</strong>第三张已经让这一题过关。单题记录成 1，也就是 100%。这是有标准答案可核时的命中事件，不是盲选的成功率。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="six-ballots-4" title="4 / 4　交票数最多的答案"><img src="assets/six-ballots-4.svg" width="480" height="400" alt="三张七归成一堆，一张六单列。七以三票胜出，交卷得零分。" /></figure>
<p><strong>先选，再判</strong>不知道真值时按票数选，交出 7。现在才揭晓标准答案是 6，得 0。写对过和能挑对，隔着一个选择办法。</p>
</div>
</div>
</form>

**两数都算得出，却没有一次训练前后的比较。** 这四张纸能反驳「只有模型进步才会出现这两个数」，不能证明某次训练没用。读技术报告时，先问一个能动手回答的问题：保持输出不变，只换读法，结论还在吗？

## 1. 平均之前，先圈出一票有多大

在第三题前补两题。第一题只答一次，答对了；第二题也只答一次，答错了。如果你是挑一道题给答题器，而不是从所有交上来的纸里抽一张，第三题该占一半以上的分量吗？

<form class="rag-reel" id="mark-shares" tabindex="-1" aria-labelledby="mark-shares-title">
<div class="rag-toolbar">
<strong id="mark-shares-title">六张纸和三道题，谁各有一票？</strong>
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
<figure class="diagram" id="mark-shares-full" title="两把尺量同一沓纸"><img src="assets/mark-shares.svg" width="480" height="400" alt="三题分别对一张、零张、一张。按纸算六分之二，按题算十二分之五。" /></figure>
<p><strong>看第三题的宽度</strong>灰线分开题号。绿色是答对的部分。上尺给每张纸一样宽的地方，下尺给每道题一样宽的地方。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mark-shares-1" title="1 / 4　补齐另外两题"><img src="assets/mark-shares-1.svg" width="480" height="400" alt="第一题一张对，第二题一张错，第三题四张只对第三张。" /></figure>
<p><strong>先按题号收纸</strong>第一题的 5 正确，第二题的 7 错误。第三行还是开头那四张。眼前有三次提问、六次回答。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mark-shares-2" title="2 / 4　按交卷顺序铺开"><img src="assets/mark-shares-2.svg" width="480" height="400" alt="六张等宽，第三题占四格，第一格和第五格正确。" /></figure>
<p><strong>一张纸一票</strong>两张正确，共六张。第三题占四个位置，决定了三分之二的总分。结果是 2/6，即 1/3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mark-shares-3" title="3 / 4　把三题拉成一样宽"><img src="assets/mark-shares-3.svg" width="480" height="400" alt="第一题整段正确，第二题全错，第三题四小格中一格正确。" /></figure>
<p><strong>一道题一票</strong>第三题要把自己的一票分给四张纸。现在三题分别拿到 1、0、1/4，各自只占总分的三分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mark-shares-4" title="4 / 4　把两条正确部分对齐"><img src="assets/mark-shares-4.svg" width="480" height="400" alt="同一条满分尺上，按纸占十二格中的四格，按题占十二格中的五格。" /></figure>
<p><strong>差的一格从哪来？</strong>第一题的对从 1/6 升到 1/3，第三题那张对从 1/6 降到 1/12。合起来多了 1/12，得到 5/12。</p>
</div>
</div>
</form>

两种平均都合理。**按回答平均**回答的是「从已有的纸里等概率抽一张」；**按题平均**先等概率选题，再从该题的纸里抽一张。只有在每题采样能代表指定解码方式时，才适合再把后者解释成该题集上的单次表现估计。要是答错了才追加样本，还得把停止规则算进去。

<details><summary>每题次数不同，就一定会得到不同的平均吗？</summary>

第 $i$ 题答 $n_i>0$ 次，其中 $c_i$ 次正确。记 $a_i=c_i/n_i$，题数为 $N$。两把尺分别是

$$
A_{\text{纸}}=\frac{\sum_i n_i a_i}{\sum_i n_i},\qquad
A_{\text{题}}=\frac{1}{N}\sum_i a_i.
$$

这里第二把尺给出 $(1+0+1/4)/3=5/12$。每题次数相同足以保证两者相等，但不是必要条件：若次数改为 2、4、6，对了 1、2、3 次，两个平均都为 $1/2$。恰好算出同一个数不能鉴别程序用了哪把尺。

还要问：解析失败算错，还是从分母中删掉？把开头一张错卷改成无法解析，按「算错」仍是 $1/4$，删掉它就成了 $1/3$。后者只描述能解析的子集，不要让失败凭空消失。[再看 L12 怎样从输出提取答案](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=extract)。

</details>

### 为什么估计单答成绩，会让模型答 64 次？

把四张纸换成 64 张。每张判成 0 或 1，取平均，估计的仍是随机**一次**答对的概率，报告里常写 **pass@1**。如果只看 64 张里有没有一张对，才是在看「至少一次命中」。先让 64 张投票、再判胜出的答案，则是 **cons@64**。票数相同时选谁、两种写法是否算同一个答案，也得先讲好。

在 DeepSeek-R1 **v2 附录 D.1**，评测温度为 0.6，top-p 为 0.95，单条最多生成 32,768 个 token。AIME、GPQA 每题 64 条，MATH、Codeforces 每题 16 条，LiveCodeBench 每题 8 条。作者用多次正确性取平均估 pass@1，AIME 2024 另报 cons@64。[同样对三次，为什么投票结果还会变？](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=vote-eight)

<details><summary>手上四张有一张对，能宣称下次抽四张必过吗？</summary>

不能。先分开「这一组已经发生的事件」和「下一组的成功概率」。假设每次独立、成功概率恒为 $p$，$K$ 次至少成功一次的概率才是 $1-(1-p)^K$。即使真有 $p=1/4$，四次至少成功一次也只有 $175/256\approx68.36\%$，不是 100%。从四张纸估出的 $1/4$ 本身还会波动。若四次只是复制同一条输出，这个独立模型就不适用。[L12 的重复尝试反例](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=tries)。

</details>

### 如果每题多给十二张纸，成本还一样吗？

给这台答题器一份 20 题的小卷，每条最多写 128 个 token。原来每题 4 条，现在每题 16 条。预测一下：**什么量一定翻到四倍？什么量未必？**

<form class="rag-reel" id="write-limit" tabindex="-1" aria-labelledby="write-limit-title">
<div class="rag-toolbar">
<strong id="write-limit-title">先数空着的格，再数真正写过的格</strong>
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
<figure class="diagram" id="write-limit-full" title="生成上限和实际用量"><img src="assets/write-limit.svg" width="480" height="400" alt="每题四条和十六条，二十题最多生成一万零二百四十和四万零九百六十个词元。" /></figure>
<p><strong>一格是一张答卷</strong>每格最多装 128 个 token。格数按回答条数画，最后一步再单独放大一条，区分纸长和写了多长。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="write-limit-1" title="1 / 4　每题先拿四张"><img src="assets/write-limit-1.svg" width="480" height="400" alt="一题四张，每张上限一百二十八，合计最多五百一十二个词元。" /></figure>
<p><strong>盯住一题</strong>这是开头那题的四个名额。就算模型答到上限，四条加在一起也只能写 512 个 token。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="write-limit-2" title="2 / 4　铺满二十题"><img src="assets/write-limit-2.svg" width="480" height="400" alt="二十行各四格，共八十个生成名额，最多一万零二百四十个词元。" /></figure>
<p><strong>把同一规则给全卷</strong>20 题各 4 条，一共 80 条。生成上限是 80 乘 128，得到 10,240。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="write-limit-3" title="3 / 4　每题增到十六张"><img src="assets/write-limit-3.svg" width="480" height="400" alt="二十行各十六格，共三百二十个生成名额，上限变为四万零九百六十。" /></figure>
<p><strong>右边多出三份</strong>每题再拿 12 条，整卷变成 320 条。上限升为 40,960，正好是原来的四倍。投票还得处理这些回答。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="write-limit-4" title="4 / 4　放大一条提前停的回答"><img src="assets/write-limit-4.svg" width="480" height="400" alt="放大一格，其中写满三十二个词元便停止，余下九十六个没有生成。" /></figure>
<p><strong>空格不算产量</strong>假如这一条写到 32 就停，余下 96 个只是额度。要算真实生成量，得把每条的实际长度加起来。</p>
</div>
</div>
</form>

输出上限是 **题数 × 每题条数 × 每条长度上限**。它不包括读题的预填，也不是总运算量或秒数。提前停止、缓存复用、并批、投票或额外评委都会影响实际成本。测 pass@1 花了 64 次采样，不代表用户拿一次回答也要付 64 次；反过来，部署 64 票决策就不能只记一张纸。

## 2. 回到报告，哪一条线真的在变好？

现在把小报的标题换成一个有出处的数。DeepSeek-AI 在 **R1 v2 §2.3** 报告：R1-Zero 在 AIME 2024 的平均 pass@1 从 **15.6% 到 77.9%**，增加 62.3 个百分点。这里的「只做强化学习」限定在从已有 DeepSeek-V3 基座出发的 Zero 阶段，不是从空白权重起步，也不能概括后来的完整 R1 路线。

先给数字贴上模型和位置。v2 是 2026-01-04 的修订版，不是 2025-01-22 的首次提交。**下面三行不能拼成一条曲线。**

| 在哪里看到 | 能读到什么 | 容易拿错的标签 |
| --- | --- | --- |
| v2 图 1(a) 与 §2.3 | Zero 训练过程，蓝线 pass@1，红线 cons@16；正文另述自一致性 86.7% | 不能把 D.1 的 cons@64 写到红线上 |
| v2 表 3 的 AIME 2024 行 | Zero 的 pass@1 是 77.9，最终 R1 是 79.8 | 不是同一模型的两种投票法 |
| [L16 译稿 28:36–30:00，第 28 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p28) | 课件嵌表给 Zero 的 pass@1 是 71.0，cons@64 是 86.7 | 不能因同见 86.7 就把课堂表和 v2 当成同一次评测 |

表里最后一行的时间定位课堂怎样解释基座和奖励，数字来自课件，不把预览时刻当发言时间。D.1 描述一般评测协议，不能替图 1 每个点补出一份未公开的采样日志。

### 训练里也有个 16，它在数什么？

只盯报告里的「一步」，会发现一次生成竟有 8,192 条回答，一次训练却只吃 512 条。剩下的丢了吗？

<form class="rag-reel" id="zero-clocks" tabindex="-1" aria-labelledby="zero-clocks-title">
<div class="rag-toolbar">
<strong id="zero-clocks-title">同一个 16，先看单位是条还是批</strong>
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
<figure class="diagram" id="zero-clocks-full" title="一轮生成怎样供给多次更新"><img src="assets/zero-clocks.svg" width="480" height="400" alt="每题十六条，三十二题合五百一十二条。一次集中生成八千一百九十二条，可分十六批。四百步另换参考。" /></figure>
<p><strong>分清三只钟</strong>先按题数回答，再按批数更新，最后看谁在约束当前模型。图只核对报告给出的计数，不推测分卡或通信实现。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-clocks-1" title="1 / 4　每道题先有一组"><img src="assets/zero-clocks-1.svg" width="480" height="400" alt="一行十六格，表示同一道题按旧策略采出的十六条回答。" /></figure>
<p><strong>第一处 16 是条数</strong>rollout 指让一个策略先写出一批回答。负责写这批纸的是旧策略。Zero 这里的采样温度是 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-clocks-2" title="2 / 4　凑出一次训练用量"><img src="assets/zero-clocks-2.svg" width="480" height="400" alt="三十二行、每行十六格，共五百一十二条，是报告的一步。" /></figure>
<p><strong>一行是一道题</strong>每步有 32 道不同的题，每题 16 条。32 乘 16 得 512。图 1 图注把训练步定义成一次策略更新。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-clocks-3" title="3 / 4　集中生成再分批"><img src="assets/zero-clocks-3.svg" width="480" height="400" alt="十六个批块各代表五百一十二条，合起来八千一百九十二条。" /></figure>
<p><strong>第二处 16 是批数</strong>集中生成的 8,192 条随机分为 16 个小批，内部只过一遍。一遍说的是这批数据用几遍，不是整轮只更新一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-clocks-4" title="4 / 4　把更新时间放到同一把尺上"><img src="assets/zero-clocks-4.svg" width="480" height="400" alt="二十五格各十六步，四百步到达一次参考模型替换边界。" /></figure>
<p><strong>还有一只慢钟</strong>按每批一步折算，25 轮的步数是 400。每 400 步用最新策略替换参考模型。它是衡量偏离的尺，不等同于生成本批数据的旧策略。</p>
</div>
</div>
</form>

这里的 16 条、16 批、图上的 16 票，单位各不相同。只写「采 16 个」就丢掉了区别。[L16 资料：从题组到小批](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-batch)。

### 折线突然往上时，把配置变化画回去

假设答题器原来经常写到纸边才停。某天纸突然长了一倍，交上来的答案也长了。你会据此断定模型在那一天突然学会了反思吗？

<form class="rag-reel" id="zero-break" tabindex="-1" aria-labelledby="zero-break-title">
<div class="rag-toolbar">
<strong id="zero-break-title">第 8,200 步附近，哪一个上限翻倍了？</strong>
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
<figure class="diagram" id="zero-break-full" title="把训练限额和评测限额分行画"><img src="assets/zero-break.svg" width="480" height="400" alt="训练约八千二百步由三万二千七百六十八升至六万五千五百三十六。一般评测上限仍为三万二千七百六十八。" /></figure>
<p><strong>别把上限画成实测曲线</strong>横向是训练步，竖向是允许的输出长度。下方单列附录 D.1 的评测额度。这里没有画出任何假想准确率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-break-1" title="1 / 4　先画前一段"><img src="assets/zero-break-1.svg" width="480" height="400" alt="在约八千二百步之前，训练每条上限为三万二千七百六十八个词元。" /></figure>
<p><strong>先标可写到哪里</strong>顶边表示允许写的长度。真实回答可能短得多。横轴不是生成条数，也不是运行小时。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-break-2" title="2 / 4　接上后段的新上限"><img src="assets/zero-break-2.svg" width="480" height="400" alt="分界处训练上限翻倍，延伸到一万零四百步。" /></figure>
<p><strong>纸先变长了</strong>报告总计 10,400 步，约 1.6 个训练轮次。约 8.2k 步起上限翻倍，作者把长度和表现的跳升与这次改动联系起来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-break-3" title="3 / 4　另开评测一行"><img src="assets/zero-break-3.svg" width="480" height="400" alt="下方评测额度只有训练后段的一半，训练阶梯保持不动。" /></figure>
<p><strong>别顺手抬高评测额度</strong>一般评测仍写最多 32,768 个 token。图 1 右图画训练集平均长度，左图才是 AIME 表现。两者不是同一根纵轴。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-break-4" title="4 / 4　加一条待比较的虚线"><img src="assets/zero-break-4.svg" width="480" height="400" alt="从分界处另画保持原上限的虚线分支，这条分支没有观测结果。" /></figure>
<p><strong>缺的是另一条路</strong>若要分开长度干预与训练本身，需要可比的固定上限分支。虚线是想做的对照，不是报告给出的成绩。</p>
</div>
</div>
</form>

能说的是作者报告了改善，同时改变了长度配置。不能把局部跳升全归给固定条件下的自发进步，也不能反过来否认整段轨迹。要检验长度的影响，可从同一分界前状态分支，固定题源、其他训练设置与评测协议，记录实际长度、截断比例、花费和重复间差异。**固定步数不保证固定算力。** [L16 资料：回到图 1](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-cap)。

### 198 小时，怎么能记成十万多小时？

一个是墙上钟走的时间，一个是所有卡工作时间的和。先拿表 7 的第一列试算，再看最后一列有没有算进去你关心的东西。

<form class="rag-reel" id="gpu-hours" tabindex="-1" aria-labelledby="gpu-hours-title">
<div class="rag-toolbar">
<strong id="gpu-hours-title">把时长乘上卡数，再决定哪些阶段相加</strong>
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
<figure class="diagram" id="gpu-hours-full" title="三项相加才是表 7 的合计"><img src="assets/gpu-hours.svg" width="480" height="400" alt="Zero、制作监督数据、R1 三项分别约为一百零一、五、四十一千卡时，合计一百四十七千卡时。" /></figure>
<p><strong>先遮住总价</strong>下方色段按表中千 H800 卡时的比例画。蓝色只算 Zero；另两段分别是制作监督数据和训练 R1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gpu-hours-1" title="1 / 4　先数同时工作的卡"><img src="assets/gpu-hours-1.svg" width="480" height="400" alt="八组各六十四张，共五百一十二张 H800，墙钟约一百九十八小时。" /></figure>
<p><strong>同一小时有 512 份</strong>报告写 64 乘 8 张 H800，Zero 用时约 198 小时。把这些卡各自经历的一小时都算上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gpu-hours-2" title="2 / 4　换算成卡时"><img src="assets/gpu-hours-2.svg" width="480" height="400" alt="512 乘 198 得 101,376 卡时，按千取整约 101 千卡时。" /></figure>
<p><strong>只点亮第一段</strong>按约数复乘是 101,376 卡时，与表中 101 千的粒度相容。不是说原始日志精确记到了个位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gpu-hours-3" title="3 / 4　把另外两段接上"><img src="assets/gpu-hours-3.svg" width="480" height="400" alt="新增五千卡时的监督数据制作与约四万一千卡时的 R1 训练。" /></figure>
<p><strong>别漏掉做数据的卡</strong>R1 用同样卡数，按约 80 小时复乘为 40,960 卡时。用表里取整后的 101、5、41 相加，得到 147 千。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gpu-hours-4" title="4 / 4　用表内假设标价"><img src="assets/gpu-hours-4.svg" width="480" height="400" alt="每卡时二美元，三段约为二十万二千、一万、八万二千美元，共二十九万四千美元。" /></figure>
<p><strong>这是一笔估价</strong>表 7 假设每 H800 卡时 2 美元，所以是 29.4 万美元。没列在三段里的成本，不能靠乘一次单价补出来。</p>
</div>
</div>
</form>

> **编者校读**　v2 第 35 页 B.4.4 对 R1 训练同时写了「约 4 天」和「约 80 小时」，不能把两个约数当成精确等式。按连续 4 个整日算，96 × 512 = 49,152 卡时；图中按原文的小时数算，80 × 512 = 40,960 卡时，与第 37 页表 7 的约 41 千卡时相符。仅凭这处差异，不能推断停机时间、利用率或实际运行日志记了什么。

这不是从零预训练基座的总账，也不是每次用户提问的成本。附录 B.4.4 还提到小模型预实验，表中没有单列其费用。**表格能支持哪笔总数，取决于它究竟加了哪几列。**

## 3. 采样开关写了，答题器就收到了吗？

回到第三题。假设你担心写出 6 的机会太少，想检查采样器有没有把它排除。先翻调用者的配置，然后沿着这个值走到**最后一次被读取的地方**。A5 正篇给了一个很好的检验机会。它是另一套教学任务，不是 R1 的实验源码。

正篇 §4.2.2 写温度 1、top-p 1、最多 512 个 token。top-p 决定采样时保留多少累计概率质量。设想两份调用字典，除了 `top_p` 分别写 1 和 0.8，其余完全相同。你预测最后组成的请求能把它们区分开吗？

<form class="rag-reel" id="forward-field" tabindex="-1" aria-labelledby="forward-field-title">
<div class="rag-toolbar">
<strong id="forward-field-title">跟着 top_p 走到请求边界</strong>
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
<figure class="diagram" id="forward-field-full" title="调用字典和发送内容不是一回事"><img src="assets/forward-field.svg" width="480" height="400" alt="温度、长度、条数、种子有贯通的路，top_p 停在请求体之前；服务端有效值未知。" /></figure>
<p><strong>看哪条线断了</strong>画面只跟踪五个采样字段。手册的要求、调用者能写的键、请求函数实际拣出的键，是三件事。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="forward-field-1" title="1 / 4　先放进五个键"><img src="assets/forward-field-1.svg" width="480" height="400" alt="调用者示例中有温度、长度、条数、种子和 top_p，后者写一。" /></figure>
<p><strong>把比较条件钉住</strong>温度和长度按手册填，条数和种子在两次假设调用中相同。这张字典只是用来追字段，不是一次运行日志。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="forward-field-2" title="2 / 4　穿过同名包装"><img src="assets/forward-field-2.svg" width="480" height="400" alt="五条线从调用者连到包装层，采样字典被整体传下去。" /></figure>
<p><strong>到这一步还没丢</strong>类方法把采样字典交给同名的模块函数。搜索到这里就停，会误以为每个键都能送达。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="forward-field-3" title="3 / 4　在请求体处分流"><img src="assets/forward-field-3.svg" width="480" height="400" alt="前四个字段越过请求边界，top_p 被挡在外面，右列没有该键。" /></figure>
<p><strong>这里重新挑了一遍</strong>模块函数另建请求体，逐个取键。它取了前四项，没取 top_p。后续序列化的是这个新对象。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="forward-field-4" title="4 / 4　只改调用者的 top_p"><img src="assets/forward-field-4.svg" width="480" height="400" alt="输入端把一改成零点八，两条不同输入汇到同一份显式字段，服务端仍有问号。" /></figure>
<p><strong>请求相同，默认值未知</strong>在这条路径上，单改这个键不能改变显式请求。若服务默认恰好为 1，仍可能满足题设；若不是，就需要另查。两种都不能从缺字段直接断定。</p>
</div>
</div>
</form>

<details><summary>怎样在固定源码中找出真正发出去的那一份？</summary>

两册封面都是 Spring 2026、26.0.0。仓库固定在 `c2734a26308710949fe13226960a1e8cece94b7e`。更新记录最新已列条目是 2.0.1，包版本是 1.0.0，GPU 可选依赖声明 `vllm==0.19.1`。它们分别标记改动记录、包和依赖约束，不能拿来覆盖手册或充当实际进程版本。

沿 `vllm_utils.py` 找四处，比搜键名更可靠：

| 行号 | 在这一站问什么？ | 读到的边界 |
| --- | --- | --- |
| 75–87 | 调的是方法还是同名函数？ | `VLLMServer.generate_completions` 把整个 `sampling_params` 交给模块级函数 |
| 180–209 | 字典原样往下走吗？ | 先按提示分批，再新建请求体，含模型、提示、温度、长度、`n`、种子和要求返回 token 编号的标记；有 `stop` 时再补停止相关字段。没有 `top_p` |
| 90–102 | 发送前还有合并吗？ | `_http_json` 对传入请求体做 JSON 序列化；这里没把原始采样字典合回去 |
| 210–219 | 返回什么，能倒推设置吗？ | 按每批的结果索引排序，收集文本、token 编号、结束原因。结果对象并不回显服务的全部生效参数 |

至此只确认了**这个版本的这条构造路径**。要断言实际值，还需对应运行用的入口、真实请求、服务版本、模型生成配置与有效默认值。不能把任意一份同名代码当作产生目标表格的执行记录。[A5 正篇](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh) · [指导 §1.3 的证据分层](#/c/stanford-cs336-2026/lab/a5-reasoning?v=guide)。

</details>

### 如果 6 根本进不了抽签箱，再抽一万次呢？

给第三题造一个可以完整检查的世界。答题器只有 **7、8、6** 三种完整答案，机会依次是 **50%、30%、20%**。这是假设的总体，不是从四张纸推算出来的分布。现在明确规定：只保留前两项，再按原比例分完全部机会。哪张纸以后绝不会出现？

<form class="rag-reel" id="tail-six" tabindex="-1" aria-labelledby="tail-six-title">
<div class="rag-toolbar">
<strong id="tail-six-title">消失的两成，能靠事后加权补回来吗？</strong>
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
<figure class="diagram" id="tail-six-full" title="把候选区和实际抽到的区对齐"><img src="assets/tail-six.svg" width="480" height="400" alt="目标给七、八、六各五成、三成、两成。删除六后只剩八分之五和八分之三；乘回权重仍缺六。" /></figure>
<p><strong>绿格只在 6 上</strong>答对给 1，答错给 0。对照上下两排，先找出唯一能贡献得分的那一段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-six-1" title="1 / 4　把机会切成十份"><img src="assets/tail-six-1.svg" width="480" height="400" alt="十格里七占五格，八占三格，六占两格。" /></figure>
<p><strong>原来有两格能得分</strong>目标分布下，十份机会里有两份落在正确答案，平均奖励为 0.2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-six-2" title="2 / 4　只让头八格留下"><img src="assets/tail-six-2.svg" width="480" height="400" alt="第八格后落下一道边界，最后两格被划掉。" /></figure>
<p><strong>少和没有不一样</strong>截断后 6 从「不常抽到」变成「根本不在名单上」。能以正概率抽到的答案集合叫支持集。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-six-3" title="3 / 4　把剩下八格铺满"><img src="assets/tail-six-3.svg" width="480" height="400" alt="保留的五格和三格按八份重新铺满，分别占百分之六十二点五和三十七点五。" /></figure>
<p><strong>概率总和又是 1</strong>采样分布现在给 7 和 8 全部机会。每张拿到的纸都答错，重复采多少也只能观察到 0 分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-six-4" title="4 / 4　把看得到的份额乘回去"><img src="assets/tail-six-4.svg" width="480" height="400" alt="两段分别乘零点八，恢复到五成和三成，右侧原本属于六的两成仍为空。" /></figure>
<p><strong>权重不能造出样本</strong>7 和 8 的权重都是 0.8。它们的奖励都是 0，乘完还是 0。最后两格没有 6 的样本可乘。</p>
</div>
</div>
</form>

<details><summary>把「能采到」写成一个条件，顺便检查 0.8</summary>

记想研究的概率为 $p$，真正抽样用的概率为 $q$。在图中顺序下，$p=(0.5,0.3,0.2)$，$q=(0.625,0.375,0)$。前两项的比值分别为 $0.5/0.625=0.8$、$0.3/0.375=0.8$。

通常想靠重要性加权对任意奖励函数 $r$ 恢复目标期望，需要 $p(y)>0$ 的地方都有 $q(y)>0$。因为实际能求到的只有

$$
\sum_{y:q(y)>0} q(y)\frac{p(y)}{q(y)}r(y)
=\sum_{y:q(y)>0}p(y)r(y).
$$

右边漏了 6 对应的 $0.2\times1$。这里能直接算出缺口，是因为出题时写明了第三项和奖励；不是从截断样本里推回来的。分母加一个很小的数不会改变抽签箱。应改变采样覆盖，或明确只研究截断分布。真实 top-p 通常逐 token 选候选，图是一次选择整个答案的简化反例，并非 R1 或 A5 实际删掉了 6。

</details>

## 4. 同一对答案，「更喜欢 6」到底相对谁？

假设有人给同一题的 **6** 和 **7** 排了名，选 6、弃 7。现在换了一台答题器，6 的机会是 36%，7 是 30%，其余 34% 给 8。按当前模型看，6 排在 7 前面。**能不能因此说，它比参考模型更偏向 6？**

<form class="rag-reel" id="odds-six" tabindex="-1" aria-labelledby="odds-six-title">
<div class="rag-toolbar">
<strong id="odds-six-title">保持当前模型不动，只换比较起点</strong>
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
<figure class="diagram" id="odds-six-full" title="同一个六比七的比值，遇上两把尺"><img src="assets/odds-six.svg" width="480" height="400" alt="当前六和七的概率比为六比五，原参考为二比五，另一参考为三比一。相对变化一正一负。" /></figure>
<p><strong>先看哪一条从不动</strong>三种答案的概率都写全。比较两条指定回答时，只取 6 与 7 的概率之比，不把 8 的份额偷偷分给它们。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="odds-six-1" title="1 / 4　当前模型先表态"><img src="assets/odds-six-1.svg" width="480" height="400" alt="当前给七三成，八三成四，六三成六。六和七的比为六比五。" /></figure>
<p><strong>只问谁更可能</strong>36 大于 30。取对数不会颠倒这个顺序。按当前模型的原始条件对数概率比较，这一对判对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="odds-six-2" title="2 / 4　放回原来的三色条"><img src="assets/odds-six-2.svg" width="480" height="400" alt="旧参考给七五成，八三成，六两成，六比七为二比五。" /></figure>
<p><strong>旧参考偏向 7</strong>用上一节截断前的完整分布作参考，6 与 7 的比只有 2/5。不能拿已经删掉 6 的抽样箱来当作这个分母。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="odds-six-3" title="3 / 4　比较两次偏向"><img src="assets/odds-six-3.svg" width="480" height="400" alt="原来的二比五扩到现在的六比五，扩大三倍。" /></figure>
<p><strong>现在是原来的三倍</strong>当前比值 6/5 除以原参考 2/5，恰好是 3。此时原始排序和扣除参考后的方向一致。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="odds-six-4" title="4 / 4　换成更偏爱六的参考"><img src="assets/odds-six-4.svg" width="480" height="400" alt="另一参考给七两成、八两成、六六成，六比七为三。当前比值仍为六比五，只及新参考的五分之二。" /></figure>
<p><strong>原始排序对，相对方向反</strong>当前那排没有动。新参考本来就以 3 比 1 偏向 6。当前比它弱，倍率只剩 0.4。原始比较仍判对，相对比较却判错。</p>
</div>
</div>
</form>

这正是看 A5 选做 §6.4 时要停一下的地方。文字把指标叫隐式奖励模型的分类准确率，紧接着的**操作定义**却是：所选回答的原始条件对数概率严格高于被弃回答，才算该对正确。按题设选验证准确率最高的检查点，不能暗换成参考校正后的诊断。若另外报告后者，单独命名并写明参考模型。

比较整条回答时，要把各个 token 的条件对数概率加起来；再除以长度就换了量，长短不同时甚至会换序。两边还要对齐模板、结束符、平局处理与计入分母的样本对。[安全选做原题](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=zh) · [指导 §4.2 看相反方向的反例](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=guide) · [L15 资料的长度反例](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=length-flip)。

### 主文、附录和代码出现三种顺序，拿什么裁决？

只用刚才的三倍，不重做整套推导。把「选 6 相对选 7 的偏向增强了多少」取自然对数，再乘正系数 $\beta$，叫作**间隔** $z$。这次只为口算取 $\beta=1$，所以 $z=\ln 3$。如果模型已经把这对答案分得很开，继续把间隔推大一点，损失还会像打平时那样敏感吗？

<form class="rag-reel" id="sign-probe" tabindex="-1" aria-labelledby="sign-probe-title">
<div class="rag-toolbar">
<strong id="sign-probe-title">用同一个正间隔，分开三种斜率</strong>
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
<figure class="diagram" id="sign-probe-full" title="向左为负，向右为正"><img src="assets/sign-probe.svg" width="480" height="400" alt="固定间隔为三的自然对数，主式斜率负四分之一，照式二十一求导得正四分之三，附录末式的系数却为负四分之三。" /></figure>
<p><strong>先看箭头的方向和长度</strong>都把「选中减被弃」定义为正方向。箭头表示对同一个间隔的损失斜率，不是梯度下降后的参数移动量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sign-probe-1" title="1 / 4　先选能分出差别的点"><img src="assets/sign-probe-1.svg" width="480" height="400" alt="令间隔为三的自然对数，正间隔对应四分之三，反号对应四分之一。" /></figure>
<p><strong>不要只测打平</strong>把间隔送进 sigmoid，三份对一份，得到 3/4。反号就只得 1/4。如果只测零，两者都是一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sign-probe-2" title="2 / 4　从主式取斜率"><img src="assets/sign-probe-2.svg" width="480" height="400" alt="主文与附录 B 的损失在这里给出向左四分之一的箭头。" /></figure>
<p><strong>主文：越分明，越轻</strong>式 7 的负对数损失对间隔的斜率是负的 1/4。已经排得较好，再增加一点间隔，损失只会小幅下降。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sign-probe-3" title="3 / 4　照附录起式求导"><img src="assets/sign-probe-3.svg" width="480" height="400" alt="照附录式二十一把间隔倒过来，斜率变为向右四分之三。" /></figure>
<p><strong>换序还要算里层负号</strong>若按 A.4 起式的次序把负间隔送入 sigmoid，对原间隔求导会多出一次反向，结果是正的 3/4。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sign-probe-4" title="4 / 4　读附录印出的末式"><img src="assets/sign-probe-4.svg" width="480" height="400" alt="第三根箭头向左四分之三，与前两根都不同。" /></figure>
<p><strong>末式又不等于起式的导数</strong>保留相同的梯度差方向，A.4 末式印出的系数是负的 3/4。它既不是第二根箭头，也比主文那根大了三倍。</p>
</div>
</div>
</form>

| DPO v3 原处 | 只追踪减法和负号 |
| --- | --- |
| §4 式 (7)，第 4–5 页 | 损失里是选中项减被弃项；梯度的权重里次序颠倒。间隔越大，权重越小 |
| A.4，第 17 页 | 式 (21) 和式 (22) 下的中间量先放被弃项；末式权重又先放选中项，外面保留负号和选中减被弃的梯度差 |
| B，第 20 页 | 印出的损失示例先在当前、参考两边各取选中减被弃，再用当前减参考送入负 log-sigmoid；与主式一致 |

<details><summary>只求一个导数，为什么能区分三个读法？</summary>

固定一个提示，$w$ 指选中的 6，$l$ 指被弃的 7。$\pi$ 是当前模型，$\pi_{\rm ref}$ 是固定参考，相关概率为正。省略相同条件，写成

$$
z=\beta\log\frac{\pi(w)/\pi(l)}{\pi_{\rm ref}(w)/\pi_{\rm ref}(l)},\qquad
\sigma(z)=\frac{1}{1+e^{-z}}.
$$

主式单对损失 $\ell(z)=-\log\sigma(z)$。它的导数是 $-(1-\sigma(z))=-\sigma(-z)$。式 (21) 若照印出的次序读，损失是 $\ell(-z)$，对 $z$ 求导得到 $+\sigma(z)$。A.4 末式若把 $\nabla z$ 提出来，所乘的却是 $-\sigma(z)$。所以三者在 $\ln 3$ 处分别为 $-1/4,+3/4,-3/4$。这项诊断只验对间隔的局部系数，不保证共享参数更新后每个绝对概率都按预想变化。

</details>

结论按主式、主文梯度与附录 B 的一致读法写，另保留 A.4 的原貌和分歧。这是编者校读，不是作者已勘误。附录 B 只印了损失示例，返回逐对损失和另算的奖励，不是一份能重跑论文表格的训练系统。[L15 译稿 73:22–74:17，为什么错得多时更用力](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p58) · [L15 资料，完整符号校读](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=sign-check)。

## 5. 损失从 4 降到 3，可能一个参数也没动

把同一题改写成五格：`9　−　3　=　6`。前三格是题目，后两格是回答。每格用来猜下一格。给四次预测自拟四个损失 **1、3、2、6**，暂不管它们怎样算出。只想知道答题部分学得怎样，应该圈哪两次？

<form class="rag-reel" id="label-window" tabindex="-1" aria-labelledby="label-window-title">
<div class="rag-toolbar">
<strong id="label-window-title">圈的是输入，还是这一格要猜的字？</strong>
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
<figure class="diagram" id="label-window-full" title="按目标格圈住回答"><img src="assets/label-window.svg" width="480" height="400" alt="输入为九、减、三、等号，目标为减、三、等号、六。四项全算得三，只算后两项得四。" /></figure>
<p><strong>别漏掉等号</strong>沿竖线读：上面是已经看到的字，中间是要猜的字，下面是这一次的损失。等号是回答的第一个字。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="label-window-1" title="1 / 4　把目标往左错一格"><img src="assets/label-window-1.svg" width="480" height="400" alt="九预测减，减预测三，三预测等号，等号预测六。" /></figure>
<p><strong>左边的 3 在猜什么？</strong>虽然 3 还在题目里，它预测的已经是等号。遮罩必须对齐目标，不能只看同一列的输入属于谁。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="label-window-2" title="2 / 4　暂时给每列一票"><img src="assets/label-window-2.svg" width="480" height="400" alt="四列都圈入，损失一、三、二、六相加为十二。" /></figure>
<p><strong>整段都参与</strong>四个有效目标一共损失 12，除以 4 得 3。这里的 3 是平均损失，不是答题次数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="label-window-3" title="3 / 4　误把边界对齐输入"><img src="assets/label-window-3.svg" width="480" height="400" alt="只按输入找回答，框移到最后一列，只剩损失六。" /></figure>
<p><strong>反例：漏算第一字</strong>输入行只有等号属于回答，照它圈就只剩预测 6 的那一列，平均变成 6。这个边界晚了一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="label-window-4" title="4 / 4　把框往左补一格"><img src="assets/label-window-4.svg" width="480" height="400" alt="目标等号和六都入框，保留二和六，平均四。" /></figure>
<p><strong>回答的两次预测都在</strong>只看回答，保留 2 和 6，除以 2 得 4。若再把题目加入，平均就能降到 3，模型根本没变。</p>
</div>
</div>
</form>

A5 正篇 §4.2.1 的 `response_mask` 对齐移位后的标签，排除提示与填充；题目与回答分别分词，直接接合，中间不插特殊符号。安全选做 §4.2.1–4.2.2 则把含完整模板的文档加分隔后串接，取定长块做下一词预测。选做 §6.3 的偏好对又要求在每个回答后加 EOS。**一个任务里的边界，不能凭同叫「训练」就搬到另一个任务。**

### 位置全对，平均的先后还能改变结果吗？

保留 1、3、2、6 这四个数，另做一次纯算术实验。这次它们全是有效项，分属两条长短不同的回答：短的一项，长的三项。若每条回答各占一半，短答那一个数应当有多重？

<form class="rag-reel" id="split-batch" tabindex="-1" aria-labelledby="split-batch-title">
<div class="rag-toolbar">
<strong id="split-batch-title">先分给两条回答，还是先分给四个位置？</strong>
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
<figure class="diagram" id="split-batch-full" title="固定四个数，换三种除法"><img src="assets/split-batch.svg" width="480" height="400" alt="短答只有一，长答有三、二、六。按位置均值三，按回答均值三分之七，总和除八得一点五。" /></figure>
<p><strong>看短答占多宽</strong>上方是原始四个值，下方是在相同刻度下各项能拿到的系数。为了看清每项的权重，不把系数画成损失值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-batch-1" title="1 / 4　先分成一短一长"><img src="assets/split-batch-1.svg" width="480" height="400" alt="短答一项，长答三项，合计十二。" /></figure>
<p><strong>四项都有效</strong>这次没有遮掉任何一项。短答总数 1，长答总数 11。先猜短答那项能不能拿走一半的权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-batch-2" title="2 / 4　每个位置同权"><img src="assets/split-batch-2.svg" width="480" height="400" alt="一条等分成四份的色带，短答只占四分之一。" /></figure>
<p><strong>一起除以 4</strong>每项权重都是 1/4，长答合计拿 3/4，十二除以四得 3。若把长答拆出来先平均，不能忘记它原有三项。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-batch-3" title="3 / 4　每条回答同权"><img src="assets/split-batch-3.svg" width="480" height="400" alt="短答独占半条，长答三项各占六分之一，结果约二点三三。" /></figure>
<p><strong>先在答卷内平均</strong>两条均值是 1 与 11/3。再平分一次，得到 7/3。短答的一项权重是长答任一项的三倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="split-batch-4" title="4 / 4　换一个固定除数"><img src="assets/split-batch-4.svg" width="480" height="400" alt="四项各占八分之一，权重总和只有一半，总和除以八得一点五。" /></figure>
<p><strong>固定除数不必是均值</strong>自拟固定除数 8，每项都乘 1/8，合计系数为 1/2。少掉的一半不是被遮掉的字，而是整体尺度改变了。</p>
</div>
</div>
</form>

A5 正篇 §4.1.7 与 §4.2.3 先讲序列内平均再跨序列平均，适配器还区分 `sequence` 和 `constant`。切成更小的批也得保留原单位：想按有效位置平均，却把一项和三项的两个均值各分一半，就悄悄换成了第二把尺。[回到三道题的票数](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=mark-shares)。

### 都减了均值，为什么一个只走了七成远？

正篇 §4.1.6 式 (25) 下的展示公式把离均差平方和除以组大小，旁边的文字却明确要求实现使用默认 `torch.std` 的样本修正。用两个观测 **0、2** 做一把能把两者分开的尺。

<form class="rag-reel" id="std-ruler" tabindex="-1" aria-labelledby="std-ruler-title">
<div class="rag-toolbar">
<strong id="std-ruler-title">同样离中心一步，尺子的一个单位有多长？</strong>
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
<figure class="diagram" id="std-ruler-full" title="标准差变大，标准化坐标反而靠近"><img src="assets/std-ruler.svg" width="480" height="400" alt="零和二离均值一都相距一。总体标准差一，样本标准差根号二，标准化后坐标约为正负零点七零七。" /></figure>
<p><strong>看点到零的距离</strong>两行都以零为中心，用同一刻度。上面按总体处理，下面按样本修正。只看两点的平均，能分出它们吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="std-ruler-1" title="1 / 4　先找到中心"><img src="assets/std-ruler-1.svg" width="480" height="400" alt="零和二之间的中点为一，左右距离均为一。" /></figure>
<p><strong>先减去 1</strong>两点各离中心一步。把中心当作零，得到 −1 和 1。接下来要决定「一步」该有多长。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="std-ruler-2" title="2 / 4　距离平方后堆起来"><img src="assets/std-ruler-2.svg" width="480" height="400" alt="两段长度各一，各贡献一个单位方块，平方和二。" /></figure>
<p><strong>两个一相加</strong>无论左边还是右边，平方都是 1。总共两块，要先决定分母，再开平方。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="std-ruler-3" title="3 / 4　按两个观测均分"><img src="assets/std-ruler-3.svg" width="480" height="400" alt="两块分成两份，每份一，开方得一，标准化后为负一和一。" /></figure>
<p><strong>总体那把尺</strong>平方和 2 除以 2，再开方得 1。两点除以 1，离中心仍各是一个单位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="std-ruler-4" title="4 / 4　样本修正只除以一"><img src="assets/std-ruler-4.svg" width="480" height="400" alt="两块装进一份，开方为根号二。新坐标收至正负约零点七零七。" /></figure>
<p><strong>同一段距离，换了单位</strong>改除以 2 减 1，标准差是根号二。标准化后离零只有原来的约 70.7%。两行的平均仍然都是 0。</p>
</div>
</div>
</form>

这是单独的统计例，没加稳定项，也没套作业损失。样本修正用 $n-1$，只有一个数时这把尺就无法这样定义；若所有数相同，标准差为零，也不能直接相除。看到 `normalize`，先弄清它在分概率、合损失、数评测对象，还是估重复间的波动。

## 6. 看见一条断言，究竟排除了哪个错误？

有人递来测试代码，说：「损失没问题，答题器可靠。」先把一个具体错误放进去试想：**如果错误只在两份模型放在不同设备时出现，眼前这条断言有机会发现它吗？**

<form class="rag-reel" id="test-window" tabindex="-1" aria-labelledby="test-window-title">
<div class="rag-toolbar">
<strong id="test-window-title">一个测试能看见的范围有多大？</strong>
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
<figure class="diagram" id="test-window-full" title="从任务到断言，能看到的越来越少"><img src="assets/test-window.svg" width="480" height="400" alt="手册关心模板、设备和单对损失；接口等待接入，单例直接比较损失，不能证明跨设备、梯度及成绩。" /></figure>
<p><strong>框里是直接观察的东西</strong>每一列是一个可能的检查对象。把「题面写了」「接口收得到」「测试直接比较」「真的跑过」分开。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="test-window-1" title="1 / 4　先圈出题面要求"><img src="assets/test-window-1.svg" width="480" height="400" alt="选做手册的单对任务涉及模板与结束符、返回设备及损失值。" /></figure>
<p><strong>先从错误倒查</strong>§6.3 提到两模型可能不在同一设备，返回值应在被优化模型所在设备。模板和结束符也有要求。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="test-window-2" title="2 / 4　沿调用走到适配器"><img src="assets/test-window-2.svg" width="480" height="400" alt="测试指向单对入口，入口接受两个模型和成对文本，但固定版本在实现处中断。" /></figure>
<p><strong>有入口不代表有实现</strong>测试借一个适配器调用待接入的代码。这个版本的入口在接口说明后就抛出未实现异常，不是一套交付好的训练器。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="test-window-3" title="3 / 4　只画断言会比较的量"><img src="assets/test-window-3.svg" width="480" height="400" alt="小模型单对示例的直接比较只包围损失值，没有独立的跨设备和梯度断言。" /></figure>
<p><strong>遮住它看不见的列</strong>假设接好了实现，该单例直接看损失是否在容差内。模板错误可能影响这个值，但单一数值不能证明所有边界都处理正确。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="test-window-4" title="4 / 4　把另一份测试摆在旁边"><img src="assets/test-window-4.svg" width="480" height="400" alt="另一行连到打包内容、批形状和类型，仍没有实际运行结果或成绩。" /></figure>
<p><strong>另一张网接的是别的鱼</strong>数据测试会对照打包内容、洗牌差异和批属性，并没有补上一条跨设备损失断言。两行都是静态阅读，不是通过记录。</p>
</div>
</div>
</form>

<details><summary>对着测试文件，哪些结论还需要收窄？</summary>

- **一对回答。** `tests/adapters.py` 429–461 的 `run_compute_per_instance_dpo_loss` 接当前与参考模型、分词器、系数、提示及两条回答，约定返回该对损失张量，末行是 `NotImplementedError`。`tests/test_dpo.py` 第 7 行把它换了个短名字，44–63 行用两份本地小模型样本和一对文本调用，以 `isclose` 比较损失。没有单独验证跨设备、所有长度、参考冻结或训练效果。即使某次数字碰巧相等，梯度仍可能不同。
- **两种洗牌。** `adapters.py` 333–383 区分打包前洗文档和组批前洗样本。`tests/test_data.py` 14–52 对照未洗牌样本的数量、输入与标签，再要求洗牌结果有差异；随机排列可能恰巧不变，有差异也不证明均匀。55–83 比较批数，非末批查完整形状，所有批查整数类型。最后一批放宽形状，不等于放宽类型。
- **快照看了什么？** `tests/test_grpo.py` 15–26 的更新快照保留损失与参数，舍去元数据；170–189 分开测两种归约。测试里的裁剪例值 0.1 不等于正式比较的设置：正篇第 38 页给裁剪分支建议 0.2，GSPO 分支另列 0.0003。这是用途不同，不是三个数字互相纠错。

静态测试只告诉你准备比较什么。没有运行记录就不报通过；有单例结果也不把它当成整套训练、服务或真实题集的成绩。

</details>

## 7. 多答 64 次，能替代重新训练四次吗？

把开头那台答题器固定住。只多问它几遍「9 − 3」，能知道它换一套训练顺序会怎样吗？

<form class="rag-reel" id="sample-units" tabindex="-1" aria-labelledby="sample-units-title">
<div class="rag-toolbar">
<strong id="sample-units-title">重复的是纸、题，还是训练？</strong>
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
<figure class="diagram" id="sample-units-full" title="先数最外面的独立单位"><img src="assets/sample-units.svg" width="480" height="400" alt="同题多答、同模型换题、重新训练位于三层。六十四张纸可以只来自一个训练结果。" /></figure>
<p><strong>从左向右数分叉</strong>圆点表示一次训练所得的模型，方块表示题，短线表示一次回答。下面的格子只在对应层增加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sample-units-1" title="1 / 4　先留一条完整路径"><img src="assets/sample-units-1.svg" width="480" height="400" alt="一个模型接一道题，再接一张回答。" /></figure>
<p><strong>一条记录有三层身份</strong>先知道用的是哪次训练的模型，再找题号，最后才是第几次回答。三种编号不能互换。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sample-units-2" title="2 / 4　同题重答六十四次"><img src="assets/sample-units-2.svg" width="480" height="400" alt="一个模型、一题连到八行各八个回答标记，合计六十四次。" /></figure>
<p><strong>只在最右边分叉</strong>在适当的随机采样下，能更稳地估这一题的单答概率。训练次数仍然只有一次，题也只有一道。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sample-units-3" title="3 / 4　改为六十四题各一次"><img src="assets/sample-units-3.svg" width="480" height="400" alt="还是一个模型，改成六十四道题各对应一次回答。" /></figure>
<p><strong>同样 64 张，换了问题</strong>这回能看不同题上的差异。题目要能代表目标任务，重复改写还可能相关；它仍没有测训练间的波动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sample-units-4" title="4 / 4　改为四次训练各十六题"><img src="assets/sample-units-4.svg" width="480" height="400" alt="四次训练各接同样十六题，每题一条，合计仍为六十四张。" /></figure>
<p><strong>最左边才出现四份模型</strong>为看清层次，改成四次训练，每次评同一组 16 题。总回答数仍是 64；独立训练若确实成立，也只有四次，不是 64 次。</p>
</div>
</div>
</form>

A5 正篇 §4.3 要求四次运行，并显示运行间变异；可同时画均值与各条轨迹，或给出标明含义的区间或极值。手册允许把 GSM8K 的 `test.jsonl` 当验证集。若用它挑超参数、挑检查点，名字里有 test 也不会让它变回未看过的最终留出集。

### 把两个系统放在同一块里比

下面另设四个**事先配好的实验块**。每块让 A、B 在匹配的条件下各训练一次，用相同的 100 道题、每题一次、同一判法评分。只比较训练做法。以下分数是为了学读表而编的，不是 A5 或论文成绩。

| 块 | A 的正确率 | B 的正确率 | B 减 A，百分点 |
| --- | ---: | ---: | ---: |
| 1 | 40% | 42% | +2 |
| 2 | 50% | 51% | +1 |
| 3 | 60% | 59% | −1 |
| 4 | 70% | 72% | +2 |

<form class="rag-reel" id="pair-gains" tabindex="-1" aria-labelledby="pair-gains-title">
<div class="rag-toolbar">
<strong id="pair-gains-title">两列相差一个点，每次都赢了吗？</strong>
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
<figure class="diagram" id="pair-gains-full" title="把每一对的起点移到零"><img src="assets/pair-gains.svg" width="480" height="400" alt="四对从四十、五十、六十、七十出发，变化为正二、正一、负一、正二，平均正一。" /></figure>
<p><strong>先找往左走的那一支</strong>原分数跨了三十多个点，真正想比较的却是同一行里的小段。下半图把它们平移到公共起点并放大。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-gains-1" title="1 / 4　先标出四个起点"><img src="assets/pair-gains-1.svg" width="480" height="400" alt="四块的 A 依次为百分之四十、五十、六十、七十。" /></figure>
<p><strong>只看 A，起点很散</strong>四个实验块有各自的条件。直接把最好的 B 和最差的 A 相减，就把块的差别也算成了收益。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-gains-2" title="2 / 4　逐行接上 B"><img src="assets/pair-gains-2.svg" width="480" height="400" alt="同一行的 B 分别落在四十二、五十一、五十九、七十二，第三行向左。" /></figure>
<p><strong>先把伙伴找对</strong>不要按分数大小重新配对。第三块从 60 到 59，方向与其余三块相反。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-gains-3" title="3 / 4　把每对起点对齐"><img src="assets/pair-gains-3.svg" width="480" height="400" alt="改用百分点差值轴，零点向右二、一，向左一，再向右二。" /></figure>
<p><strong>差值才是这次的观测</strong>移走每行的起点，改读放大的差值尺。四个数是 2、1、−1、2。原分数的跨度不再遮住那次下降。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-gains-4" title="4 / 4　在差值尺上标出中心"><img src="assets/pair-gains-4.svg" width="480" height="400" alt="四支箭头合计四个百分点，除以四块，平均差标在正一。" /></figure>
<p><strong>平均不是每一次</strong>A 平均 55%，B 平均 56%。配对差值均值也是 1 个百分点；只看这一点，会错过第三块的负结果。</p>
</div>
</div>
</form>

配对的理由要在看分数之前说清。例如同一块共用相同起始状态和数据划分，块之间独立重新抽取训练随机因素。两个程序的种子恰巧写了相同数字，并不保证随机过程对齐。不能看完再挑四个有利的种子，也不能给不相关的两列硬配对。

<form class="rag-reel" id="pair-range" tabindex="-1" aria-labelledby="pair-range-title">
<div class="rag-toolbar">
<strong id="pair-range-title">一个百分点，比四次差值的波动大吗？</strong>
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
<figure class="diagram" id="pair-range-full" title="从四个差值到一个区间"><img src="assets/pair-range.svg" width="480" height="400" alt="四个差值围绕一的偏差是一、零、负二、一。均值标准误约零点七零七，示意区间负一点二五至正三点二五。" /></figure>
<p><strong>先找零落在哪里</strong>所有横向距离都用百分点量。依次画差值、偏离中心的距离、均值的标准误，以及在额外假设下得到的区间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-range-1" title="1 / 4　把四个点标在同一条尺上"><img src="assets/pair-range-1.svg" width="480" height="400" alt="负一处一个点，一处一个点，二处两个点，均值为一。" /></figure>
<p><strong>相同的数也要画两次</strong>两个 +2 来自不同实验块。把点叠开，别因为它们相同就只算一个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-range-2" title="2 / 4　从均值量距离"><img src="assets/pair-range-2.svg" width="480" height="400" alt="相对一的四个偏差分别为一、零、负二、一，平方和为六。" /></figure>
<p><strong>最长一段贡献了四份</strong>第三块离中心两步，平方后占了 4。其余三块合计 2。四个独立差值估样本方差，用 6 除以 3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-range-3" title="3 / 4　画出一份标准误"><img src="assets/pair-range-3.svg" width="480" height="400" alt="以一为中心，样本标准差约一点四一四，均值标准误约零点七零七，后者半宽减半。" /></figure>
<p><strong>波动和均值的不确定性不同</strong>样本标准差是根号二。均值的标准误再除以四的平方根，约为 0.707。这两条线都还不是 95% 区间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-range-4" title="4 / 4　把半宽扩到相应临界值"><img src="assets/pair-range-4.svg" width="480" height="400" alt="区间以一为中心，从负一点二五延伸到三点二五，穿过零。" /></figure>
<p><strong>四个块还排除不了零</strong>在下述假设下，半宽约 2.25。零还在区间里；这不证明 B 无效，也不支持「已经可靠提升」。</p>
</div>
</div>
</form>

<details><summary>为什么这次用 3.182？配对到底改了哪一项？</summary>

设四个独立块的差值 $d_i=B_i-A_i$ 来自同一近似正态总体。$n=4$，均值 $\bar d=1$，以下单位是百分点，方差单位是百分点的平方：

$$
\begin{aligned}
s_d^2&=\frac{1^2+0^2+(-2)^2+1^2}{4-1}=2,\\
\mathrm{SE}(\bar d)&=s_d/\sqrt4=1/\sqrt2,\\
\bar d\pm t_{0.975,3}\,\mathrm{SE}(\bar d)
&\approx 1\pm3.182/\sqrt2\approx[-1.25,3.25].
\end{aligned}
$$

3.182 是自由度 3 的双侧 95% Student $t$ 区间临界值近似。四块很少，分布假设无法靠这四个数保证。这是独立教学比较，不替换 A5 的绘图建议。固定同一题集时，区间描述这套条件下块间的不确定性，并未自动计入重新抽题的误差。

配对保留同一块里两列的共同涨落：$s_d^2=s_B^2+s_A^2-2s_{AB}$，$s_{AB}$ 是样本协方差。故意把 B 列倒序配错，重新相减得到 32、9、−9、−28，平均仍是 1，样本方差却变成 $1966/3\approx655.33$。均值没动不代表误差条可信。[L12 按题配对的另一种重复单位](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=paired)。

</details>

## 8. 拿到仓库，还差什么才能重做？

假如小报给了两个题库的名字，你能还原那张 20 题的卷子吗？先别管模型。只用甲、乙两种题源，各取几条，看看仅凭名字会漏掉什么。

<form class="rag-reel" id="mix-identity" tabindex="-1" aria-labelledby="mix-identity-title">
<div class="rag-toolbar">
<strong id="mix-identity-title">同样写着「甲和乙」，能保证同一份输入吗？</strong>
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
<figure class="diagram" id="mix-identity-full" title="成分、顺序、字节、许可分别核对"><img src="assets/mix-identity.svg" width="480" height="400" alt="相同三道题的后两题次序互换，读取、使用和再分发权限仍需分别核对。" /></figure>
<p><strong>三道题只是比方</strong>圆形来自甲，方形来自乙。下面的两份小卷都能叫「甲乙混合」。先数各有几个圆，再看每一题的位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mix-identity-1" title="1 / 4　只拿到两种题源名"><img src="assets/mix-identity-1.svg" width="480" height="400" alt="甲用圆形，乙用方形，两行三格卷子都还没有确定内容。" /></figure>
<p><strong>有清单，没有成品</strong>知道原始成分，不知道抽哪几条、怎样清洗成单轮、混多少、如何排序或切分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mix-identity-2" title="2 / 4　成分相同，比例不同"><img src="assets/mix-identity-2.svg" width="480" height="400" alt="第一份依次为甲一、甲二、乙一，第二份为甲一、乙一、乙二。" /></figure>
<p><strong>先数形状</strong>两份都同时含甲和乙，上面有两个圆，下面只有一个。仅凭名称，连比例都没固定。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mix-identity-3" title="3 / 4　配比相同，顺序不同"><img src="assets/mix-identity-3.svg" width="480" height="400" alt="第二份改成甲一、乙一、甲二，第二三格与第一份交叉。" /></figure>
<p><strong>再按题号连线</strong>即使两份有相同的三道题，也可能顺序不同。若按顺序喂给训练器，这已经不是同一条输入流。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mix-identity-4" title="4 / 4　同序也要分开查权限"><img src="assets/mix-identity-4.svg" width="480" height="400" alt="两行顺序对齐，另列读取、使用、转发三个待确认的范围。" /></figure>
<p><strong>最后才查字节和条款</strong>同样顺序的文字还可能有不同编码和换行。即使字节一致，也不能从校验值推出获准训练或转载。</p>
</div>
</div>
</form>

A5 选做 §4.1 写的是 UltraChat-200K 与 SafetyTunedLlamas 经处理后的单轮混合数据，位于课程共享卷。公开成分不等于拿到了那份成品。保存的 Llama-3.1-8B 模型元数据标记 `gated: manual`、许可标识 `llama3.1`；能读到元数据不等于某个账号已获批。没有精确数据和使用权，就把结论停在能核的部分，不用同名文件替代。

<details><summary>怎样让下一位读者找到同一份材料，又不把受限内容交出去？</summary>

在自己的记录里为论文、代码、数据、模型各记原网址、固定版本、取得时间、保存位置、SHA256、许可依据，再记读到哪一页、哪几行，哪些是自行解释。对外只给能公开的定位和必要说明，不贴私人路径、凭据、受限样本或原始请求中的敏感信息。

- 摘要值一致可用于核对文件字节，不能证明内容正确、网页仍可达或使用已经获准。代码提交也固定不了外部权重、服务默认值、硬件和运行时输入。
- 能读、能按某个用途使用、能再分发，要分别看条款。DPO 论文的 CC BY 4.0 不覆盖其他人的数据；R1 的 arXiv 分发许可不是面向公众的全文翻译授权。即使某份软件用 MIT，也不能替模型、论文和数据作决定。
- 固定 A5 文件树、README 和包声明里没找到覆盖全仓的许可声明。这不等于断言作者禁止所有使用，也不足以据此镜像手册或源文件。课程 AI 政策允许概念和 API 帮助，不允许代写作业或排行榜实现。
- 是没有访问资格、连接未建立，还是服务器返回了明确状态？分开写。连 HTTP 响应都没收到就不能写成 404。不可核的部分要讲清它阻止了哪条结论。

</details>

## 9. 给那条标题换一句经得起反驳的话

先把「换训练后，同成本从 25% 升到 100%」划掉。你有的只有同一道题的四张纸。试着把每个逗号后面的判断，都连回支持它的那一份东西。

<form class="rag-reel" id="reading-evidence-chain" tabindex="-1" aria-labelledby="reading-evidence-chain-title">
<div class="rag-toolbar">
<strong id="reading-evidence-chain-title">从四张纸到训练结论，中间还缺哪两座桥？</strong>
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
<figure class="diagram" id="reading-evidence-chain-full" title="静态约定、真实观测、受控解释"><img src="assets/reading-evidence-chain.svg" width="480" height="400" alt="公式和断言只说明约定。通往实际观测需要合法输入、生效配置与记录；通往归因需要可区分的对照和重复。" /></figure>
<p><strong>看实线到哪里为止</strong>蓝色是现有材料能走到的地方；虚线标出还需要什么。后两层是取证条件，不代表已经做过实验。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reading-evidence-chain-1" title="1 / 4　先固定对象和计分"><img src="assets/reading-evidence-chain-1.svg" width="480" height="400" alt="同一批四张纸分到单答、至少一次两条路径，得到四分之一和一。" /></figure>
<p><strong>先接能复算的两条线</strong>把算式和对象写全。一个是四张中的正确占比，一个是这一组的命中事件。没有新旧两台模型的记录。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reading-evidence-chain-2" title="2 / 4　把源码证据接到边界"><img src="assets/reading-evidence-chain-2.svg" width="480" height="400" alt="配置、请求构造和断言连到静态约定，在运行门槛前截止。" /></figure>
<p><strong>这里能看出冲突</strong>能指出字段没传、公式次序不同，也能算出反例。仅凭源码，不能说测试已过或真实服务采用了哪一种设置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reading-evidence-chain-3" title="3 / 4　补画观测要跨的桥"><img src="assets/reading-evidence-chain-3.svg" width="480" height="400" alt="加入合法输入、有效配置、逐条输出与运行日志的虚线通道，终点为条件内观测。" /></figure>
<p><strong>要说「确实跑出」</strong>还需经授权的实际输入、代码版本、生效配置和运行记录，能从逐条输出重算汇总，并交代失败、重复与成本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reading-evidence-chain-4" title="4 / 4　再补归因所需的对照"><img src="assets/reading-evidence-chain-4.svg" width="480" height="400" alt="从运行观测分出基线与改动两路，经过等预算和重复才汇到有限解释。" /></figure>
<p><strong>要说「是训练造成」</strong>还要有可比的基线、隔离主变化、对齐预算并做独立重复。就算齐了，也只在测过的任务与条件下解释。</p>
</div>
</div>
</form>

可以写成：**在这组自拟回答里，逐张判对的比例是 25%；至少出现过一次正确答案，按票数交卷却答错。没有两次训练的可比记录，不能判断训练收益或成本是否相同。**

### 下一次，怎样设计一份能查错的比较？

若真正想问的是「多给纸有没有用」，先不动训练。在有权使用的独立项目里，固定模型和题集，把每题回答数从 4 改到 16，两边都按相同规则投票。若计划共用同一批样本的前四条，提前写明，不要从十六条里事后挑最有利的四条。这比较的是推理预算。若问「换训练是否有用」，则要把两边的推理预算和判法拉齐，另做匹配的训练对照。

<details><summary>把七个问题写成一张能交给别人复算的主张卡</summary>

| 问题 | 留下什么？ |
| --- | --- |
| 具体哪句？ | 原页、表列、模型、阶段和任务；一句有限主张，注明没说什么 |
| 对比谁？ | 固定报告版次和代码提交，记录基线、输入身份、模型与数据版本、取材日期及校验值 |
| 什么在变？ | 分开写训练目标、行为采样与评测；记支持集、遮罩、计分单位、失败处理、平票与停止规则 |
| 谁真的用了设置？ | 从配置追到调用、消费位置、返回与断言；保存获准披露的运行配置与依赖版本，标出没覆盖的情况 |
| 如何反驳？ | 预先给出能分开两种解释的小例和单因素对照；分别限定训练、调参、失败重试和评测的 token、时间与费用，超限停止 |
| 哪些结果留下？ | 逐题输出和解析、汇总脚本版本、运行与失败记录、各次得分、重复单位、选检查点的规则；并排记下矛盾和采用某一读法的理由 |
| 可以说多远？ | 分清作者报告、静态核对、独立小算例、实际运行与端到端复现；写清误差条含义、尚不能排除的解释及适用条件 |

只做了阅读就交比较设计，不把计划写成日志。需要展开成自己的研究问题，可用[编者自拟综合项目指导](#/c/stanford-cs336-2026/lab/capstone?v=guide)，它不是官方第六份作业。

</details>

## 10. 合上报告，再替小报挑七处错

<details><summary>1．每题采 64 条，表头就一定该写 pass@64 吗？</summary>

不一定。逐条正确性取平均仍可估 pass@1；至少一次成功与多数票胜出分别是另两个事件。再问测量花了几次生成、实际交卷花了几次，别把测量成本等同部署成本。[换三种判法](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=six-ballots)。

</details>

<details><summary>2．手册要 top-p 为 1，请求没发这个键，能判实验错了吗？</summary>

只能断定这条显式路径没有转发它。默认值可能碰巧满足要求，也可能不同。需要对应运行的真实请求和服务有效配置，不能从缺字段猜值，或说任意设值都能生效。[追到请求体](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=forward-field)。

</details>

<details><summary>3．DPO 主文与附录冲突，能在译文里直接把附录换掉吗？</summary>

不能静默替作者修正。标明原页，区分主式、照附录起式求出的斜率和附录末式；用不为零的间隔区分。注明采用主文的理由和示例代码的局限，不把编者判断称作正式勘误。[复算三根箭头](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=sign-probe)。

</details>

<details><summary>4．正确答案原有两成机会，截断后为零，多采一万次能补回吗？</summary>

不能。同一采样器对它仍给零概率。可见部分加权后缺的仍是那两成。需改变覆盖，或缩小要估计的对象；给分母加小数不能创造样本。[补不回的两格](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=tail-six)。

</details>

<details><summary>5．全位置损失 3，小于只算回答的 4，是进步吗？</summary>

同一排数就能给出两个值。先对齐移位目标，再看哪些格有效、先沿哪一维平均。两边分母和对象都变了，无法据此比较模型。[把框移回目标行](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=label-window)。

</details>

<details><summary>6．四次配对后 B 平均高一个百分点，够不够说可靠？</summary>

这一例还不够。第三块下降，示意区间跨零，且小样本假设很重。报告每块、配对理由、选择规则与失败情况；多抽回答不能替代多次独立训练。[看误差条的单位](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=pair-range)。

</details>

<details><summary>7．看过源码、找到断言、保存 SHA256，离复现还有多远？</summary>

分别说明能定位静态内容、知道一个检查条件、有一份文件的字节指纹。入口可能没实现，断言可能没执行，文件也不一定供实际运行用过。还要把合法输入、真实配置、执行结果与重算连起来，归因则再加对照。[逐层看缺口](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=reading-evidence-chain)。

</details>

## 来源、版本与使用范围

- DeepSeek-AI，*DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning*，[arXiv:2501.12948v2，2026-01-04](https://arxiv.org/abs/2501.12948v2)。[§2.1](https://arxiv.org/pdf/2501.12948v2#page=3)、[图 1 与 §2.3](https://arxiv.org/pdf/2501.12948v2#page=4)、[表 3](https://arxiv.org/pdf/2501.12948v2#page=9)、[B.4.4](https://arxiv.org/pdf/2501.12948v2#page=35)、[表 7](https://arxiv.org/pdf/2501.12948v2#page=37)、[D.1](https://arxiv.org/pdf/2501.12948v2#page=39) 选读。按 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)处理，自主解释，不作全文翻译或 v1 差分。报告精读归 [L16 资料](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)。
- Rafael Rafailov、Archit Sharma、Eric Mitchell、Stefano Ermon、Christopher D. Manning、Chelsea Finn，*Direct Preference Optimization: Your Language Model is Secretly a Reward Model*，[arXiv:2305.18290v3，2024-07-29](https://arxiv.org/abs/2305.18290v3)，[§4 式 (7) 与梯度](https://arxiv.org/pdf/2305.18290v3#page=4)、[A.4](https://arxiv.org/pdf/2305.18290v3#page=17)、[B 损失示例](https://arxiv.org/pdf/2305.18290v3#page=20)。原作 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [许可条款](https://creativecommons.org/licenses/by/4.0/legalcode)。本页改用中文说明、单对标量记号和原创图例，非官方译本或作者勘误，第三方资产另计。论文正文在 [L15 资料](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=pair-gradient)。两篇的阅读范围均由编者选定。
- Stanford CS336 Staff，Spring 2026，[Assignment 5 固定提交](https://github.com/stanford-cs336/assignment5-alignment/tree/c2734a26308710949fe13226960a1e8cece94b7e)，[Reasoning RL 26.0.0](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/cs336_spring2026_assignment5_alignment.pdf) §§4.1.6–4.1.7、4.2–4.3 与后段裁剪比较；[Instruction Tuning and RLHF 选做 26.0.0](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/cs336_spring2026_assignment5_supplement_safety_rlhf.pdf) §§4.1–4.2、6.3–6.4 选读。配套 [请求构造](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/cs336_alignment/vllm_utils.py#L180-L219)、[适配器](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/tests/adapters.py#L429-L461)、[单对断言](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/tests/test_dpo.py#L44-L63)、[打包与批次](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/tests/test_data.py#L14-L83)、[归约快照](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/tests/test_grpo.py#L170-L189)，只读接口和静态测试，非手册译本、作业答案或通过记录。
- Stanford Online，Tatsunori Hashimoto，2026 春 [L15](https://www.youtube.com/watch?v=2oH6PWPrYFo) 和 [L16](https://www.youtube.com/watch?v=dIFAi87Ws4E)。站内讲述区间沿用对应译稿与英文字幕分段，按秒导航，非换页时刻；本专题无独立课堂，未核音。另见[课程 AI 政策](https://docs.google.com/document/d/1SZAlExB1qAc9izHt54gwunNpjKE6wXb8Y7yA_e-baK8/edit)及 [Meta Llama-3.1-8B 模型页](https://huggingface.co/meta-llama/Llama-3.1-8B)所对应的公开元数据；不据此推断账号权限。
- 纸条、概率、损失、统计与混合题库均为自拟教学例；报告计数和估价按所列原文换算。全部图为独立绘制，不是原图、真实请求、运行日志或课程成绩。未运行作业、模型、训练或评分服务。
