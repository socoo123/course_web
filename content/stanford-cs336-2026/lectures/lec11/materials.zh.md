---
title: "一个存档能省两种钱吗？冷却实验与 μTransfer 精读"
source: "Alexander Hägele 等，Scaling Laws and Compute-Optimal Training Beyond Fixed Training Durations；Greg Yang 等，Tensor Programs V"
source_version: "arXiv:2405.18392v3 · arXiv:2203.03466v2"
license: 独立中文讲解、推导与自绘图，非论文译本。两篇原文的署名、许可与精读位置见页底。
status: 编者补充阅读，非课程指定必读。论文观测与自拟算例分列；没有复现实验。
---

# 一个存档能省两种钱吗？冷却实验与 μTransfer 精读

手里有一个训练到第 20,000 步的模型。你想做两件事：**给它 5,000 步好好收尾；再训练一个宽四倍的版本。** 哪一件可以直接从存档接着走？哪一件只打算借它试出来的好设置？

Hägele 等人研究的是**同一模型能复用多长的历史**。Yang 等人研究的是**换一张宽度不同的参数表，还能复用哪些调参结果**。前者保留一份尚未降速的状态，后者通常重新初始化目标模型。把两件事都叫“迁移”，很容易拿错东西。

## 1. 同样五千步降到零，哪条曲线先慢下来？

先读 Hägele 等人关于冷却的研究，找出式 (1) 和图 2–4。想象总共走 25,000 步，最后 5,000 步才给学习率降温。令冷却刚开始时的速度为 1，末尾为 0。画两条路：一条均匀下降，另一条从 1 减掉**冷却进度的平方根**。

**先别看答案。冷却走完四分之一时，后一条还剩四分之三、一半，还是接近九成？**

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

<form class="rag-reel" id="cool-shape" tabindex="-1" aria-labelledby="cool-shape-title">
<div class="rag-toolbar">
<strong id="cool-shape-title">同一段冷却，先降得快和后降得快差多少？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="cool-shape-full" title="纸上换算 · 取最后 5,000 步"><img src="assets/diagrams/cool-shape.svg" width="496" height="398" alt="在冷却进度四分之一时，蓝线剩 75%，绿线剩 50%；两线在冷却结束时都到零。" /></figure>
<p><strong>看横轴的零在哪里</strong>两条线都从总步数 20,000 那里开始下坡。蓝是线性，绿是 1 减根号。横轴不是整次训练的进度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cool-shape-1" title="1 / 5　从平台下来"><img src="assets/diagrams/cool-shape-1.svg" width="496" height="398" alt="两条曲线重合在总步数 20,000 的平台末端。" /></figure>
<p><strong>总步数已过八成，冷却才开始</strong>第 20,000 步还在峰值。两条路这时的冷却进度都是零，学习率都保留 100%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cool-shape-2" title="2 / 5　再走 1,250 步"><img src="assets/diagrams/cool-shape-2.svg" width="496" height="398" alt="第 21,250 步，蓝线为 75%，绿线为 50%。" /></figure>
<p><strong>四分之一开根号是一半</strong>横轴到了 21,250 步。蓝线只减了四分之一，绿线已经减了一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cool-shape-3" title="3 / 5　走到冷却中点"><img src="assets/diagrams/cool-shape-3.svg" width="496" height="398" alt="第 22,500 步，蓝线为 50%，绿线为 29.3%。" /></figure>
<p><strong>先开根，再做减法</strong>第 22,500 步，一半的平方根约为 0.707。用 1 减掉它，绿线只剩约 29.3%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cool-shape-4" title="4 / 5　再走到四分之三"><img src="assets/diagrams/cool-shape-4.svg" width="496" height="398" alt="第 23,750 步，蓝线为 25%，绿线为 13.4%。" /></figure>
<p><strong>前面降得快，后面就缓</strong>蓝线剩 25%，绿线剩约 13.4%。两线的距离比第一段结束时小了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cool-shape-5" title="5 / 5　两条都走完"><img src="assets/diagrams/cool-shape-5.svg" width="496" height="398" alt="两条线在 25,000 步归零，绿线在中间始终低于蓝线。" /></figure>
<p><strong>终点相同，走法不相同</strong>两者都在 25,000 步归零。若只记录最后一个学习率，就会把两种经历误写成同一种。</p>
</div>
</div>
</form>

答案是**一半**。这里的进度从 20,000 步重新起算。别把总进度 85% 直接放进平方根，也别写成“剩余进度开根号”。后者在同一个时刻还有约 86.6%，方向恰好反过来。

**论文怎么比。** §3.2 图 3 用的是 210M 参数的模型，在 SlimPajama 子集上比较 22k、33k、44k 步。蓝线代表的大半程恒定学习率加末段冷却，在开始冷却前的验证困惑度较高，收尾后能接近为相同终点调过的余弦方案。两边都扫过峰值；恒定段适合的水平在这组实验中约为余弦较好峰值的一半。若硬让两边用同一个峰值，比较的就不是各自调好后的效果。

图 4 和附录 B.1 图 16–18 再单独看冷却形状。在所试范围内，先快后慢的 `1 − sqrt` 往往好于线性。可别顺着图把话说成“胜过所有余弦”：图 4 的长程余弦对照未特意调优。图 22 把余弦末值从峰值的十分之一再降到很小，能缩小甚至抹去差距；过大的峰值还会发散。**峰值、末值、用几步走完、怎样走**，是四个选择。

<details><summary>原文 §3 式 (1) 和 (1-sqrt)：写成能在边界处代入的函数</summary>

用 t 记当前步，H 为总步数，w 为预热步数，d 为冷却步数。假设 $0<w<H-d<H$。把峰值记为 $\eta_{\max}$，令冷却中的相对进度为 $u=(t-H+d)/d$。下面把原式在预热交界处补成连续取值：

$$
\frac{\eta_t}{\eta_{\max}}=
\begin{cases}
t/w,&0\le t\le w,\\
1,&w<t\le H-d,\\
f(u),&H-d<t\le H.
\end{cases}
$$

线性为 $f(u)=1-u$，论文的另一条是 $f(u)=1-\sqrt u$。两条在 0 时等于 1，在 1 时等于 0。对 $0<u<1$ 有 $\sqrt u>u$，所以绿色总在蓝色下方。最大竖直距离为 $\sqrt u-u=1/4-(\sqrt u-1/2)^2$，恰在 $u=1/4$ 取到 0.25。连续曲线下的面积分别为 $1/2$ 和 $1/3$。这比较的是归一化的学习率之和的连续近似，不是损失差。

图里的 25k 步取自附录表 2 的一个终点，比较两条函数是编者换算，不是从图 3 读取的一对实测曲线。[课堂中末值为零或峰值一成的两个说法](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=wsd)也要分开读。

</details>

### 5% 也能用，为什么后面的对照选了 20%？

图 5 给 124M 模型换几种训练长度，增加冷却占比，收益到约 20% 开始趋缓。图 6 却给出一个长训练的例子：20 万步里只用末尾一万步，`1 − sqrt` 已经很接近余弦。**占比虽小，绝对步数不小。** 25,000 步的 20% 只有 5,000 步。附录图 19、20 把同一批结果从比例轴换到步数轴，就是要你分开看它们。

<details><summary>图 7 里横轴的 0.5，跟“再训练 2,500 步”有什么不同？</summary>

给冷却前的权重取名 $w_a$，冷却后的取名 $w_b$。图 7 另造一条直线，评估 $w(s)=(1-s)w_a+s w_b$ 的损失。$s=0.5$ 是两份权重逐坐标取平均，并不保证训练在一半时恰好经过它。图里训练和验证困惑度沿这条线较平滑地下降，支持这两个端点之间存在一条低障碍通路；不证明优化器沿直线走，也不证明跨两个随机初始化平均仍能工作。

</details>

## 2. 三份成绩需要多少步？先读一行表，不要套“省一半”

§5 比较了 33M 至 360M 的 8 种模型，每种有 3 个训练终点。附录表 2 的 124M 一行写的是 **15k、25k、35k** 步。k 表示千步。对应数据量约 1.5B、2.6B、3.6B 个词元。这里 B 表示十亿。三次分别跑完整余弦要 75k 步。

现在按论文这组缩放实验的线性冷却占比 20%，自己设计一份只交这三个终点、**不额外保留最长未降速版本**的执行计划。第一份存档该放在 12k、15k 还是 20k？

<form class="rag-reel" id="cool-budget" tabindex="-1" aria-labelledby="cool-budget-title">
<div class="rag-toolbar">
<strong id="cool-budget-title">按 124M 那一行重排三次训练</strong>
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
<figure class="diagram" id="cool-budget-full" title="表 2 步数，编者的最短共用计划"><img src="assets/diagrams/cool-budget.svg" width="496" height="398" alt="三个终点 15、25、35 千步对应前缀 12、20、28 千步和冷却 3、5、7 千步。共用后 43 千步。" /></figure>
<p><strong>上方对齐进度，下方合并支出</strong>三条蓝色前缀在相同位置做相同工作，合并时只保留最长的一份。绿色末段每条都要付。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cool-budget-1" title="1 / 4　先对齐三个终点"><img src="assets/diagrams/cool-budget-1.svg" width="496" height="398" alt="三条完整训练长度分别为 15k、25k、35k，合计 75k。" /></figure>
<p><strong>如果全程各跑各的</strong>15 加 25 加 35，一共 75 千步。横轴是更新步数，不是每个参数分到几个词元。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cool-budget-2" title="2 / 4　切出三条尾巴"><img src="assets/diagrams/cool-budget-2.svg" width="496" height="398" alt="在 12k、20k、28k 处切开蓝色前缀与绿色冷却段。" /></figure>
<p><strong>末段占各自的五分之一</strong>15 的五分之一是 3；另两条为 5 和 7。三条未降速的前缀依次停在 12、20、28。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cool-budget-3" title="3 / 4　把重合的前缀拿掉"><img src="assets/diagrams/cool-budget-3.svg" width="496" height="398" alt="两条较短的前缀留为空框，沿着同一主干的两处存档可分别收尾。" /></figure>
<p><strong>最长那条已经路过前两站</strong>主干走到 28k，在 12k、20k 各留一份存档。上面两条蓝色虚框都不用再跑。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cool-budget-4" title="4 / 4　重算实际步数"><img src="assets/diagrams/cool-budget-4.svg" width="496" height="398" alt="共用条由 28k 蓝色和 3k、5k、7k 绿色组成，末端 43k，对照是 75k。" /></figure>
<p><strong>28 加 3 加 5 加 7</strong>总共 43k 步，比单跑三次少 32k。若还想要平台上第 35k 步的权重，得补 7k。</p>
</div>
</div>
</form>

第一处是 **12k**。开头那个 20k 存档恰好够做 25k 的终点，却已经错过了 15k 的分岔口。只保留最新权重、舍不得留旧检查点，可能就丢了回头回答问题的机会。

**不要把 43k 说成论文机器的计时。** 这是用表中步数和明示规则算出的计划，少 $32/75\approx42.7\%$ 的更新。论文图 13、24、25 才是在它那组不同大小、步数与批量的模型上统计的总运算和 GPU 小时，作者概括为约省一半。附录 A.3 还单计嵌入、注意力、前馈和词表输出，并用反向约为前向两倍的口径估算。把单行的步数比套到所有配置，会忽略每步价格不同。

<details><summary>从表 1、2 对到正文：为什么不是刚好每参数 10、20、30 个词元？</summary>

正文介绍的是选点思路。表 2 给 124M 的三个实列比值是 12.4、20.7、29.0，且参数量、总词元和批量有显示舍入。该组常用每批 200 条、序列长 512，一步约 102,400 个词元。25,000 步即 25,000 × 102,400 = 2,560,000,000 个，显示为 2.6B。别把舍入值倒算成新的精确批量。

表中这一行的余弦峰值是 0.001，恒定段为 0.0005，预热 300 步已算进前缀。若从同一处存档比较两种形状，还应固定冷却时的数据混合；倘若同时换成高质量语料，就是另一道题。

</details>

[换成笔记里最后一成收尾的 100M、200M、400M 再算](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=wsd-branching)。

## 3. 只保存一份平均权重，能把收尾也省掉吗？

§4.1 换了个主意。在恒定学习率下，模型仍在动。如果它在好位置附近来回摆，取这段路上若干份权重的平均会怎样？这叫**随机权重平均**（SWA）。平均的是同一条训练轨迹中对应的参数，不是分数，不是损失，也不是另起一轮训练。

看一张只有两个参数的平面。假设四次存档依次落在 (0, 4)、(2, 6)、(4, 4)、(6, 2)。你会先把哪两个点连起来？

<form class="rag-reel" id="cool-window" tabindex="-1" aria-labelledby="cool-window-title">
<div class="rag-toolbar">
<strong id="cool-window-title">两份窗口均值怎样拼成四步均值？</strong>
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
<figure class="diagram" id="cool-window-full" title="编者自拟 · 参数平面"><img src="assets/diagrams/cool-window.svg" width="496" height="398" alt="两段均值是 1、5 与 5、3。等长窗口的总平均在 3、4，正好是十字位置。" /></figure>
<p><strong>十字是要靠近的位置</strong>用实点表示四次权重，空心圆表示窗口平均。先把两两平均找出来，再问能不能把两段的分数直接平均。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cool-window-1" title="1 / 4　收第一段"><img src="assets/diagrams/cool-window-1.svg" width="496" height="398" alt="前两点 0、4 和 2、6 连成线段，中点为 1、5。" /></figure>
<p><strong>找线段的中点</strong>前两份坐标分别相加除以二。第一份窗口平均是 (1, 5)，并没有真的在这个点更新过一次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cool-window-2" title="2 / 4　收第二段"><img src="assets/diagrams/cool-window-2.svg" width="496" height="398" alt="新增后两点及第二段中点 5、3，两组各包含两次存档。" /></figure>
<p><strong>继续从原来的训练状态走</strong>训练不必改走第一个中点。把后两次的 (4, 4)、(6, 2) 连起来，第二个中点是 (5, 3)。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cool-window-3" title="3 / 4　再取一次中点"><img src="assets/diagrams/cool-window-3.svg" width="496" height="398" alt="连接两个窗口中心，在 3、4 得到四份权重的平均。" /></figure>
<p><strong>这次两段一样长</strong>取 (1, 5) 和 (5, 3) 的中点，正好落在十字 (3, 4) 上。若窗口长度不同，得按样本数加权。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cool-window-4" title="4 / 4　只留最近一段"><img src="assets/diagrams/cool-window-4.svg" width="496" height="398" alt="仅保留后段的 5、3，画出到目标的两条直角边 2 和 1。" /></figure>
<p><strong>改窗口，就是换模型</strong>只读第二个窗口，代表模型又回到 (5, 3)。到十字横差 2、纵差 1，平方距离是 5，不是零。</p>
</div>
</div>
</form>

令教学损失为到十字的平方距离。四次的损失分别是 9、5、1、13，平均为 7。**平均权重的损失却是 0。** 这是刻意选的例子，说明先平均什么很重要，不代表真实的网络总能得到改善。若两个谷底在 −1 和 1，损失是 $(x^2-1)^2$，两个端点都为零，中点的损失反而是 1。

**论文怎么做。** 作者每 500 步存一份窗口平均，合并等长窗口还可以检查更长区间；他们试出的合适窗口不超过 2,500 步。按每步 102,400 词元算，五个窗口对应 2.56 亿词元。图 10 中，恒定学习率上的 SWA 能明显改善中途结果，却没追平显式冷却；余弦轨迹上的中间权重也能受益。不新增梯度步，不等于不需要平均副本、存取或评估。

<details><summary>不等长的尾窗和另一种“无需调度”的方案</summary>

两个均值是 $a,b$，分别由 $m,n$ 个等权样本得到，总均值为 $(ma+nb)/(m+n)$。例如第一窗口含两次，第二窗口只含 (4, 4)，前三次合起来就是 $(2,14/3)$，不是直接把 (1, 5)、(4, 4) 再平分成 (2.5, 4.5)。

§4.2 图 11 还比较了 schedule-free optimizer。它改的是优化器的迭代规则，不能和上面的事后权重平均混称。在所试的 210M 模型上，把动量参数从 (0.90, 0.95) 改到 (0.95, 0.99) 明显影响表现；同配置下冷却方案持平或更好。作者没有做更广的调参，不能据此给这类优化器定终身排名。

</details>

## 4. 图 12 里有个点在对角线上方，究竟是谁赢？

论文问的不是两组损失曲线“看起来像不像”。它还把**同一模型大小、同一总词元数**的两个结果配成一个点。横坐标是冷却方案的困惑度，纵坐标是余弦方案的困惑度。困惑度越低越好。

先试三个自拟点。若甲在 (20, 21)，谁少了一点？

<form class="rag-reel" id="cool-pairs" tabindex="-1" aria-labelledby="cool-pairs-title">
<div class="rag-toolbar">
<strong id="cool-pairs-title">横轴是冷却，纵轴是余弦</strong>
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
<figure class="diagram" id="cool-pairs-full" title="按图 12 的方向自拟三对点"><img src="assets/diagrams/cool-pairs.svg" width="496" height="398" alt="甲 20、21 在等值线上方，乙 23、23 在线上，丙 26、25 在下方。" /></figure>
<p><strong>比较的是同一点的两个坐标</strong>斜线上的读数相等。在线的上方，竖着读到的数更大。困惑度不是正确率，别把赢家看反。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cool-pairs-1" title="1 / 4　放上甲"><img src="assets/diagrams/cool-pairs-1.svg" width="496" height="398" alt="甲在横轴 20 纵轴 21，向等值线落下一格。" /></figure>
<p><strong>上方是冷却较好</strong>同一份预算，冷却是 20，余弦是 21。在横轴 20 的地方往上，甲高于等值线一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cool-pairs-2" title="2 / 4　再放上乙"><img src="assets/diagrams/cool-pairs-2.svg" width="496" height="398" alt="乙在 23、23，正好压在等值线上。" /></figure>
<p><strong>斜线表示相同，不表示优秀</strong>两者都是 23。它们彼此相等，但这项训练的绝对困惑度和甲那一项不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cool-pairs-3" title="3 / 4　再放上丙"><img src="assets/diagrams/cool-pairs-3.svg" width="496" height="398" alt="丙在横轴 26 纵轴 25，离等值线向下一格。" /></figure>
<p><strong>下方这次由余弦胜出</strong>同一对里，25 小于 26。要比较调度，别把丙的余弦和甲的冷却拿来相减。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cool-pairs-4" title="4 / 4　把每对的差单独摆出来"><img src="assets/diagrams/cool-pairs-4.svg" width="496" height="398" alt="三点保留，各自竖向差额在右栏分为正一、零、负一。" /></figure>
<p><strong>平均为零也有输赢</strong>用余弦减冷却，分别是正一、零、负一。平均差是零，并不说明每个预算上两种方法都一样。</p>
</div>
</div>
</form>

论文图 12 的第三幅图中，冷却与余弦的配对点大致贴着等值线。第四幅图的横轴换成恒定段上的 SWA 后，部分点在下方，和 §4.1 中“缩小差距，但未必追平”相符。图里的横纵轴是困惑度，不要把一个点的竖直差当成等量的交叉熵差。

<details><summary>横向读 20、纵向读 21，换算成自然对数损失差是多少？</summary>

若在相同验证文本和分词器上按相同规则计分，自然对数交叉熵为 L，困惑度是 $e^L$。甲这一对，余弦减冷却的损失差为 $\ln(21/20)\approx0.04879$。丙这一对为 $\ln(25/26)\approx-0.03922$。即使两对困惑度差相反，损失差也未必抵消。

附录 A.1 与图 15 说明，小模型训练中途常用固定的 32 批验证数据画曲线，终点再看完整验证集。用相同小样本画出的线比较平滑，不等于换数据或换随机起点也毫无波动。共享前缀带来的相关性见[笔记里的两棵树](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=paired-runs)。

</details>

## 5. 平均分只差 0.03，任务选择还重要吗？

§3.3 不再只看困惑度。换到 **1B 参数、100B 词元**的 FineWeb 实验，附录表 4 给出一批任务。比较“余弦末值为峰值一成”和“末段占两成的 `1 − sqrt` 冷却”。这里的分数越大越好。先猜，若两种方案的综合分很接近，每个任务的差也会同样小吗？

<form class="rag-reel" id="cool-scores" tabindex="-1" aria-labelledby="cool-scores-title">
<div class="rag-toolbar">
<strong id="cool-scores-title">同一次比较，换任务就可能换赢家</strong>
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
<figure class="diagram" id="cool-scores-full" title="表 4 · 冷却减余弦，按表中分数计"><img src="assets/diagrams/cool-scores.svg" width="496" height="398" alt="综合分差负 0.03，MMLU 正 0.63，HellaSwag 负 0.50，PIQA 正 0.40。" /></figure>
<p><strong>竖线是零差，不是及格线</strong>条向右代表冷却更高，向左代表余弦更高。图只取三项任务和论文的综合分，综合分不是这三项的平均。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cool-scores-1" title="1 / 4　先看综合分"><img src="assets/diagrams/cool-scores-1.svg" width="496" height="398" alt="综合分一行向左伸出很短的 0.03。" /></figure>
<p><strong>表面上非常接近</strong>冷却 46.23，余弦 46.26。相减为 −0.03。光这一个数还看不出各任务的方向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cool-scores-2" title="2 / 4　打开 MMLU"><img src="assets/diagrams/cool-scores-2.svg" width="496" height="398" alt="MMLU 一行向右伸出 0.63。" /></figure>
<p><strong>方向翻过来了</strong>30.84 减 30.21 等于 0.63。换成只看这个任务，冷却的点估计反而更高。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cool-scores-3" title="3 / 4　打开 HellaSwag"><img src="assets/diagrams/cool-scores-3.svg" width="496" height="398" alt="HellaSwag 一行向左伸出 0.50。" /></figure>
<p><strong>另一项偏向余弦</strong>55.80 减 56.30 等于 −0.50。接近的总分里可以藏着方向相反的局部差别。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cool-scores-4" title="4 / 4　再看 PIQA"><img src="assets/diagrams/cool-scores-4.svg" width="496" height="398" alt="PIQA 一行向右伸出 0.40，原来三行不动。" /></figure>
<p><strong>不能从三项重算综合分</strong>76.50 减 76.10，差 0.40。表里还有其他任务。这些是观测差，不是显著性检验。</p>
</div>
</div>
</form>

表 5 再看 **460B 词元**：这张表的余弦对照改成了降到零，不能直接沿用表 4 的列名。线性冷却占 5%、10%、20% 时综合分分别为 47.84、47.98、47.92，并非越长越好。附录 A.2 还说明大测评会截取到 1,000 个样本。没有重复与误差范围，别把小差写成可靠的全面优势。

8B 呢？图 9 只有一组短程对照：FineWeb-Edu、20k 步、约 12B 词元，图上是训练困惑度，不能替代 8B 长程下游测评。**选择成本较低、效果相近的调度有实证支持；“所有规模上都最优”没有。**

## 6. 模型换宽度，还能把哪一种东西带过去？

换到 Yang 等人的 *Tensor Programs V*。现在不再从 20,000 步的原存档接着走。我们要换宽度，权重的形状都变了。能复用的是**窄模型上搜出的设置**，按同一套参数化规则，给宽模型重新初始化、分组和训练。

论文把便宜的小版本叫代理模型，真正要交付的叫目标模型。μP 是随尺寸改变参数配置的规则；**μTransfer** 是用这个规则在代理上选数、把选好的基础量送给目标的流程。所谓零次调参，指不拿目标模型再扫一轮候选，不是目标模型连训练都省了。

<form class="rag-reel" id="mu-proxy" tabindex="-1" aria-labelledby="mu-proxy-title">
<div class="rag-toolbar">
<strong id="mu-proxy-title">同一笔搜索预算，能看几组候选？</strong>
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
<figure class="diagram" id="mu-proxy-full" title="表 4 · IWSLT14 德译英"><img src="assets/diagrams/mu-proxy.svg" width="496" height="398" alt="相同调参 FLOPs 下，直接调 40M 模型试 5 组，约 4M 的四分之一宽代理试 64 组。中位 BLEU 为 35.00 和 35.33。" /></figure>
<p><strong>先数格子，再看分数</strong>每个小块是一组候选。两条轨道代表相同的调参运算预算，不是相同秒数。窄代理能多看许多组。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-proxy-1" title="1 / 4　直接搜索目标"><img src="assets/diagrams/mu-proxy-1.svg" width="496" height="398" alt="上轨分成五个等份，下轨留空。" /></figure>
<p><strong>先用大模型看五组</strong>第一条路把预算分成五份。在约 40M 参数的目标上直接试，再按验证损失选。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-proxy-2" title="2 / 4　到窄代理上搜索"><img src="assets/diagrams/mu-proxy-2.svg" width="496" height="398" alt="下轨装入 64 个小格，代表 64 组代理候选。" /></figure>
<p><strong>同一笔预算，换来更多尝试</strong>只缩小宽度到四分之一，代理约 4M 参数。这次预算允许看 64 组，不是只挑五个数照抄过去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-proxy-3" title="3 / 4　把选好的设置送过去"><img src="assets/diagrams/mu-proxy-3.svg" width="496" height="398" alt="代理候选汇到一个选定配置，由箭头送给重新训练的目标。" /></figure>
<p><strong>不是把代理权重拉宽</strong>在代理上选学习率、输出乘数和注意力相关乘数；再给目标按尺寸换算。普通参数化下直接迁移的对照出现了发散。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-proxy-4" title="4 / 4　看整轮搜索的中位数"><img src="assets/diagrams/mu-proxy-4.svg" width="496" height="398" alt="补上目标直接搜索与代理迁移的验证 BLEU 中位数 35.00 和 35.33。" /></figure>
<p><strong>35.33 比 35.00 高 0.33</strong>论文重复整轮随机搜索 25 次。两条路相比的是给定预算下的搜索结果分布，不是宣称代理每次选得更准。</p>
</div>
</div>
</form>

**图 6 是理解表 4 的关键。** 固定计算预算，代理能看更多候选，整体表现有优势。固定候选数量，直接在目标模型上选，反而略占优，代价是更贵。便宜的代理提供带噪声的估计；有优势的是整套搜索办法，不是每一票更准。图中格子等分的是预算示意，不是从参数量硬推单次成本。

<details><summary>原文 §7.1：选哪个分数，报告哪个分数？</summary>

这里是 post-LN Transformer 的德译英实验。代理只缩宽度。每次随机搜索后，作者按最低验证损失选超参数，而表 4 报给读者的是验证 BLEU，越高越好。选出的组合再用 5 次随机初始化评估。25 次整轮搜索的中位数，与单次搜索里最好的那一个候选，是两种统计量。

直接调目标的第 25 百分位为 33.62，μTransfer 为 35.27。默认 fairseq 那一行只列出 35.40，不能把它当成同样重复 25 次的中位数。作者用 FLOPs 而不是实耗时间来配平搜索，因为小模型未必能有效利用 GPU。

</details>

## 7. 同样都是二维表，为什么词嵌入不跟隐藏层一起除以四？

拿一个编者自拟的词表，固定有 8 个词。词元的内部表示从 4 格加宽到 16 格。按“输出行、输入列”的顺序看三张权重表。**别先数有几条轴，先数其中几条会跟着宽度变。**

<form class="rag-reel" id="mu-roles" tabindex="-1" aria-labelledby="mu-roles-title">
<div class="rag-toolbar">
<strong id="mu-roles-title">沿着一个词元数会长大的边</strong>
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
<figure class="diagram" id="mu-roles-full" title="固定词表 8，模型宽 4 变 16"><img src="assets/diagrams/mu-roles.svg" width="496" height="398" alt="输入表 4×8 变 16×8，隐藏表 4×4 变 16×16，输出表 8×4 变 8×16。" /></figure>
<p><strong>实线标出跟着宽度改变的边</strong>从左到右是输入嵌入、隐藏投影、词表输出。第一和第三张都是二维，却各只有一条边会长。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-roles-1" title="1 / 4　先画窄模型"><img src="assets/diagrams/mu-roles-1.svg" width="496" height="398" alt="三张表依次是 4×8、4×4、8×4。" /></figure>
<p><strong>左看行数，下面看列数</strong>所有表按输出乘输入记。嵌入把 8 种编号送进 4 格；隐藏投影在 4 格间变换；最后又给 8 个词打分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-roles-2" title="2 / 4　只展开输入嵌入"><img src="assets/diagrams/mu-roles-2.svg" width="496" height="398" alt="第一张表变高到 16 行、8 列，另外两张保留旧尺寸作对照。" /></figure>
<p><strong>词表没有变长</strong>第一张的行由 4 增到 16，列仍是 8。即便用查表实现，它仍是从固定输入到变宽输出的一组参数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-roles-3" title="3 / 4　再展开隐藏投影"><img src="assets/diagrams/mu-roles-3.svg" width="496" height="398" alt="中间方阵两边都扩张，面积从 16 格增至 256 格。" /></figure>
<p><strong>输入输出两边都变宽</strong>中间的方阵从 4 乘 4 变为 16 乘 16。宽度翻四倍，参数数目变成原来的十六倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-roles-4" title="4 / 4　最后展开输出"><img src="assets/diagrams/mu-roles-4.svg" width="496" height="398" alt="右表由 8 行 4 列变为 8 行 16 列，完成三个参数组。" /></figure>
<p><strong>从变宽的轴回到固定词表</strong>最后一张只有列数跟着变。外形像第一张的转置，但作用方向相反：一张把词读进来，一张把分数送出去。</p>
</div>
</div>
</form>

按附录 B 的叫法，两个维度随宽度增长的叫矩阵类；只有一个的叫向量类，即使存储时它实际是二维。没有随宽度增长的轴才是标量类。这里的“一维、二维”说的是扩大这一族模型时的变化规律，不是数组的维数。图中逐张展开是为了分类，半展开时那三张表还不能接成一个可执行网络。

Transformer 块**里面**的 MLP 呢？即使名字叫输入投影和输出投影，只要它们连接的模型宽度与前馈宽度都在增长，两张都是隐藏矩阵。Q、K、V 的总投影宽度和模型宽度一起增长时也一样。固定词表的最后那张读出表，才把变宽的表示送回固定维度。词表如果也在变，需要重新分类，不能照抄这幅图。

<details><summary>附录 A、B.1：参数化到底规定了什么？</summary>

给一张可训练的权重 W，除了初始方差和学习率，还可以在前向里实际使用 $aW$，其中 a 是固定乘数。参数化规定这三类量在放大时怎样改变，并不替你选出在某个具体宽度上的最佳常数。调参仍然存在，只是希望调的是可复用的部分。

输入嵌入按列向量看相当于一个独热输入选中一列。词表大小与宽度无关，初始方差保持某个常量就满足这里的宽度要求；不是强制等于词表大小的倒数。附录 B.1 还把 LayerNorm 缩放与偏置按一条增长的轴处理。原文 p.23 “What Are Considered Input Weights?” 首句的映射方向与表 3、紧接的例子及 p.24 不一致，本页以表格和明确形状为准。

</details>

## 8. 抄的是 0.004，优化器收到的也是 0.004 吗？

第 7 节的四格小模型是基准。现在**只取表 3 的无额外输出乘数写法**，并像式 (4) 一样把缩放相对于基准宽度来算。假设在基准处三组学习率都取 0.004。把宽度从 4 扩到 16，倍率是 4。

先猜第一组：SGD 和 Adam 会给嵌入相同的步子吗？这里比较的只是各自规则中的系数，不是说两种优化器用这个基础值都合适。

<form class="rag-reel" id="mu-rules" tabindex="-1" aria-labelledby="mu-rules-title">
<div class="rag-toolbar">
<strong id="mu-rules-title">把基础学习率送到三组参数</strong>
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
<figure class="diagram" id="mu-rules-full" title="表 3 的一套相对倍率"><img src="assets/diagrams/mu-rules.svg" width="496" height="398" alt="宽度乘四，SGD 各组倍率为 4、1、1/4；Adam 各组倍率为 1、1/4、1/4。初始方差倍率 1、1/4、1/16。" /></figure>
<p><strong>块数表示相对于基础值的倍率</strong>三列沿用嵌入、隐藏、输出。下面两行分别给 SGD 和 Adam，数字写相对倍数。基础值没有改。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-rules-1" title="1 / 4　先在基准处对齐"><img src="assets/diagrams/mu-rules-1.svg" width="496" height="398" alt="基准处三个参数组的方差和两组学习率倍率全部为 1。" /></figure>
<p><strong>同一个起点看不出规则</strong>在宽度 4 这一个点，三组的初始方差相对自身都是一倍。学习率在两个假设中也都先取同一个基础值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-rules-2" title="2 / 4　切到宽度 16"><img src="assets/diagrams/mu-rules-2.svg" width="496" height="398" alt="初始方差行的有效长度按 1、1/4、1/16 缩放。" /></figure>
<p><strong>方差和标准差不是同一个量</strong>输入的方差不变，隐藏方差除以 4，输出方差除以 16。取平方根，标准差才分别变成一倍、一半和四分之一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-rules-3" title="3 / 4　用普通 SGD"><img src="assets/diagrams/mu-rules-3.svg" width="496" height="398" alt="SGD 一行嵌入乘 4，隐藏不变，输出除以 4。" /></figure>
<p><strong>两端朝不同方向动</strong>第一组变成 0.016，隐藏保持 0.004，输出缩成 0.001。放大的是输入组，不是所有矩阵。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-rules-4" title="4 / 4　换成 Adam"><img src="assets/diagrams/mu-rules-4.svg" width="496" height="398" alt="Adam 一行倍率变成 1、1/4、1/4，与 SGD 的前两组不同。" /></figure>
<p><strong>隐藏组也缩小了</strong>输入组 0.004，隐藏与输出各 0.001。实际更新还要用动量和二阶矩，学习率不是参数改动本身。</p>
</div>
</div>
</form>

<details><summary>沿 §4 式 (3)、(4) 算一次初始方差</summary>

固定输入与输出尺寸，两个隐藏层同宽，记基准宽度 $n_0=4$，目标宽度 $n=16$，比例 $r=n/n_0=4$。只写此例中的单位系数。隐藏矩阵方差由 $1/n_0=1/4$ 变为 $1/n=1/16$；读出矩阵方差由 $1/n_0=1/4$ 变为 $1/(nr)=1/64$，对应标准差从 $1/2$ 变为 $1/8$。

式 (3) 直接用绝对宽度写量级，式 (4) 允许插入固定常数，从而在选定基准宽度时与标准参数化一致。两种规则在这个点完全重合，并不意味着换个宽度仍一样。一般多层网络还要按本组实际输入轴的增长倍率算，不能因为模型总参数大了十六倍，就让所有组学习率除以十六。

</details>

[译稿第 44 页的表](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p44)给输出另放了一个乘数，不能把那一行再叠到这里。下面把这处最容易重复缩放的地方拆开。

## 9. 一个除以四，究竟放在权重里还是读出时？

附录表 8 给出另一种等价的安排。它把输出表按向量类统一处理，允许输入输出共用词表权重；读出时专门加一次缩放。**这不是在表 3 的基础上再除一次。**

只取一个输出坐标。设它收到的特征值是 2，宽度倍率还是 4。为了看清乘数，先选定一对恰好对应的权重数，不把它们当成随机初始化的典型值。第一种存 1，第二种存 4。哪一边的输出会大？

<form class="rag-reel" id="out-factor" tabindex="-1" aria-labelledby="out-factor-title">
<div class="rag-toolbar">
<strong id="out-factor-title">两条线做同一件事：不能各抄一半</strong>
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
<figure class="diagram" id="out-factor-full" title="按附录 B.1 的相对倍率自拟"><img src="assets/diagrams/out-factor.svg" width="496" height="398" alt="存 1 乘 1，或存 4 乘四分之一，有效权重均为 1，输出为 2；错误叠加会得到 0.5。" /></figure>
<p><strong>先比有效权重，再看分数</strong>上路把缩放放进参数，下路留到输出时乘。输入特征固定为 2。两路输出一样，并不要求存储的数一样。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="out-factor-1" title="1 / 4　第一种存法"><img src="assets/diagrams/out-factor-1.svg" width="496" height="398" alt="上路以权重 1 和乘数 1 得到有效值 1，读出 2。" /></figure>
<p><strong>已经缩小的权重</strong>存 1，前向乘数为 1。输入是 2，单看这一项贡献 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="out-factor-2" title="2 / 4　第二种存法"><img src="assets/diagrams/out-factor-2.svg" width="496" height="398" alt="下路增加四倍长的存值条，经过四分之一乘数后和上路等长。" /></figure>
<p><strong>让前向操作补上倍率</strong>存 4，读出时再乘四分之一。有效权重仍为 1，这一项贡献仍为 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="out-factor-3" title="3 / 4　让两路各走一步"><img src="assets/diagrams/out-factor-3.svg" width="496" height="398" alt="上路存 0.75，下路存 3，按原乘数读出都为 1.5。" /></figure>
<p><strong>连更新规模也要配套</strong>假设两边归一化更新方向都为正一。上路减 0.25，下路减 1。存值是 0.75 和 3，折算后都读出 1.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="out-factor-4" title="4 / 4　回到开头，错抄两张表"><img src="assets/diagrams/out-factor-4.svg" width="496" height="398" alt="新增红色错误路，1 乘四分之一再乘 2，只得 0.5。" /></figure>
<p><strong>同一件事做了两次</strong>再取上路原存值 1，却套下路的四分之一乘数。特征没变，输出却从 2 退到 0.5。</p>
</div>
</div>
</form>

表 3 与表 8 里写的“输出学习率”不一样，却未必在说两种不同的函数变化。差别可能只是把倍率放在了不同地方。合并代码前要问：**初始化缩放过吗？优化器按哪种坐标更新？前向读出再乘什么？** [回看讲义第 51 页按组分列的做法](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p51)。

<details><summary>从方差到梯度：这两种写法在哪些条件下配对？</summary>

沿用 n 和 r，固定共同的基础倍率。B.1 中的无乘数版本可写成 $V$，其方差为 $\sigma^2/(nr)$，Adam 学习率为 $\eta/r$。另一种用 $U=rV$，方差则变成 $r^2\sigma^2/(nr)=\sigma^2/n_0$，学习率为 $\eta$，输出为 $Uz/r=Vz$。为便于比较，这里把附录额外可调的输出系数设为 1。

对同一损失，$\nabla_U\ell=(\nabla_V\ell)/r$。若归一化方向相同，按上述比例取两组步长，两边的有效权重改变量就相同。图中只是自拟的一步，未模拟完整 Adam。实际还要对齐状态、数值稳定项、梯度裁剪和正则化；只调初值不能使训练自动等价。若换成无自适应归一化的 SGD，梯度本身又小了 r 倍，要保持同样的有效改动，第二种坐标下的学习率得是第一种的 $r^2$ 倍。这就是表 8 输出 SGD 和表 3 不一样的原因。

</details>

## 10. 初始化已经稳住，为什么只走一步就随宽度放大？

§5 式 (5) 给了一个很小的网络：输入只有一个数，中间有一排数，最后再收成一个数。把输入取成 1，第一组权重记作 U，第二组记作 V，输出就是两排数逐格相乘再相加。

做一个**编者改造的确定性例子**。U 的每格都是 1，V 的正负号交替。两边配对相加，最初的输出恰好都是 0。任务是靠近目标 1。让两组都按旧状态求梯度、同时更新。先猜：把宽度从 4 加到 16，会不会仍然走差不多远？

<form class="rag-reel" id="mu-one-step" tabindex="-1" aria-labelledby="mu-one-step-title">
<div class="rag-toolbar">
<strong id="mu-one-step-title">第一步，原来会抵消的数怎么全在往上加？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="mu-one-step-full" title="自拟线性网络 · 输入和目标都为 1"><img src="assets/diagrams/mu-one-step.svg" width="496" height="398" alt="标准参数化的一步输出由宽 4 的 1.25 变到宽 16 的 4.25；本例 μP 两边均到 0.5。" /></figure>
<p><strong>把两种贡献接起来</strong>蓝段来自改 V，绿段来自改 U。橙线是目标 1。把宽度从 4 格换成 16 格，哪种方法的色条会越过橙线一大截？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-one-step-1" title="1 / 5　先配对"><img src="assets/diagrams/mu-one-step-1.svg" width="496" height="398" alt="两排各有 4 和 16 个交替正负的小块，起点都在零。" /></figure>
<p><strong>初始输出同为零</strong>宽 4 的 V 各为正负 0.5，宽 16 各为正负 0.25。正负数量相同，乘全 1 的 U 再相加仍为零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-one-step-2" title="2 / 5　宽 4，用统一步长"><img src="assets/diagrams/mu-one-step-2.svg" width="496" height="398" alt="标准参数化宽 4 的蓝段为 1，绿段为 0.25，合计 1.25。" /></figure>
<p><strong>四项同号相加</strong>两组都用 0.25。改 V 给输出添了 4 个 0.25，再加改 U 贡献的 0.25，一步到 1.25。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-one-step-3" title="3 / 5　宽 16，同一步长"><img src="assets/diagrams/mu-one-step-3.svg" width="496" height="398" alt="标准参数化宽 16 的蓝段为 4，绿段仍为 0.25，总计 4.25。" /></figure>
<p><strong>多出来的不是随机噪声</strong>每个新加的 V 都顺着 U 往同一方向走。这次蓝段有 16 个 0.25，跨到 4，再加 0.25，一步过头。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-one-step-4" title="4 / 5　换成成套的 μP"><img src="assets/diagrams/mu-one-step-4.svg" width="496" height="398" alt="新添 μP 宽 4 的一行，长 0.25 的两段合计 0.5。" /></figure>
<p><strong>先在宽 4 试</strong>把 V 的初始绝对值改成 1/4，V 步长变成 1/16，U 步长变成 1。蓝绿各添四分之一，输出为 0.5。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="mu-one-step-5" title="5 / 5　再放到宽 16"><img src="assets/diagrams/mu-one-step-5.svg" width="496" height="398" alt="μP 宽 16 的两段也合计 0.5，与宽 4 对齐。" /></figure>
<p><strong>让各自的总贡献不随格数暴涨</strong>V 初始绝对值是 1/16，V 步长是 1/64，U 步长是 4。两段仍各贡献 0.25。这个结果只要求尺度一致，不是一步达到最优。</p>
</div>
</div>
</form>

旧的 V 有正有负，**更新 V 时新添的却都跟 U 同向**。再和 U 相乘，就像把每格平方再加，正负抵消的直觉失效了。不是只要起跑前的总输出小，第一次训练就一定安全。

<details><summary>逐项核算：为什么交叉项消失？怎样与原文区分？</summary>

取损失 $\ell=(V^\top U-1)^2/2$。初值 $V^\top U=0$，所以第一步的两个梯度分别是 $-U,-V$。用 $a$ 作 V 的步长、$b$ 作 U 的步长：

$$
\begin{aligned}
V'&=V+aU,\quad U'=U+bV,\\
{V'}^\top U'&=V^\top U+aU^\top U+bV^\top V+abU^\top V\\
&=an+b\|V\|^2.
\end{aligned}
$$

这里交叉项为零，是因为我们专门选了两两抵消的 V，不是通常都为零。

- 图的前两行采用标准参数化的量级，$|V_i|=1/\sqrt n$，所以 $\|V\|^2=1$。取 $a=b=1/4$，得 $(n+1)/4$。
- 后两行用原文表 3 不加基准宽度常数的量级，$|V_i|=1/n$，所以 $\|V\|^2=1/n$。取 $a=1/(4n)$、$b=n/4$，得 $1/4+1/4=1/2$。这是另一个教学约定，不是把第 8 节的基准设置带进来。
- 若在原来那组上把两个步长都压成 $1/(4n)$，则输出变成 $1/4+1/(4n)$，看似受控，但每个 U 坐标只改 $1/(4n\sqrt n)$，越来越接近不学。这说明全网统一降速可能牺牲特征学习。

原论文用高斯初始化和一个由输入、标签与损失决定的因子，借平方和的典型大小说明尺度。这里把随机数换成定值，只为看清同向累积，不把一次选定的向量当作高斯实验或收敛证明。

</details>

## 11. 注意力里，一个头的分数也会同向累积吗？

定义 4.1 还改了一处：每头查询与键的点积，按头宽 d 的倒数缩放。你可能刚在别处学过“除以平方根”。两种说法先做了不同的假设。

把一个头里的每个查询和键都设为 1，模拟**完全对齐**的极端情况。若一边 4 格，点积为 4；增到 16 格，点积变成 16。让它们分别除以 2 和 4，能把结果变回同一个数吗？

<form class="rag-reel" id="mu-attn" tabindex="-1" aria-labelledby="mu-attn-title">
<div class="rag-toolbar">
<strong id="mu-attn-title">谁增加了四倍：头数还是每头宽度？</strong>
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
<figure class="diagram" id="mu-attn-full" title="自拟同向极端例 · 每项积为 1"><img src="assets/diagrams/mu-attn.svg" width="496" height="398" alt="头宽 4 到 16，普通缩放打分 2 到 4，除以头宽为 1 到 1，基准校准后为 2 到 2。" /></figure>
<p><strong>只改一个头里的格数</strong>两排小格各贡献 1。下面比较三种分母。最后一行先用基准头宽 4 对齐，再改变缩放速度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-attn-1" title="1 / 4　先做点积"><img src="assets/diagrams/mu-attn-1.svg" width="496" height="398" alt="两排分别有 4 和 16 个同向格子，点积之比为四倍。" /></figure>
<p><strong>正负没有抵消</strong>头里的乘积都等于 1。4 格相加是 4，16 格相加是 16。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-attn-2" title="2 / 4　用头宽的平方根"><img src="assets/diagrams/mu-attn-2.svg" width="496" height="398" alt="第一行两根条为 2 和 4。" /></figure>
<p><strong>分母只加倍</strong>4 除以 2 是 2，16 除以 4 是 4。分数仍翻倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-attn-3" title="3 / 4　直接除以头宽"><img src="assets/diagrams/mu-attn-3.svg" width="496" height="398" alt="第二行两个读数同为 1，第一行仍为 2、4。" /></figure>
<p><strong>分母也增加四倍</strong>把 4 和 16 分别除以自己，两个读数都变成 1。小模型原来的分数也跟着变了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-attn-4" title="4 / 4　想保住原来的起点"><img src="assets/diagrams/mu-attn-4.svg" width="496" height="398" alt="最后一行同为 2。基准头宽的分数和第一行相等。" /></figure>
<p><strong>再乘基准头宽的平方根 2</strong>不用每个规模都重新选常数。两边一起乘 2，结果都为 2，宽 4 时正好和原来的打法对齐。</p>
</div>
</div>
</form>

如果每项独立、均值为零、方差为 1，和的标准差只按平方根长；[第 3 讲的原始注意力算例](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=score-scale)讲的是这件事。训练后的查询和键可能相关。上图故意取消抵消，展示为什么按 d 缩放有不同的动机。它既不是对真实注意力分数的观测，也没证明所有训练用除以 d 都更好。

<details><summary>附录 B.1：基准宽度与头宽不是一回事</summary>

令 $d_0$ 为基准头宽，作者给出带可调乘数的写法

$$
s= \alpha_{\rm attn}\frac{\sqrt{d_0}}{d}q^\top k .
$$

取 $d=d_0$ 且乘数为 1，恰与除以 $\sqrt{d_0}$ 一致。若模型加宽的方式是从 4 个头变为 16 个头、每头仍有 4 格，这个分母就不变。改变总投影矩阵和改变每头打分是两件事。图里只有一对 Q、K，并未计算归一化后的注意力份额；要算份额还要同一查询的其他键。

</details>

## 12. 不必等到训完，先查哪些量已经跑偏

看 Yang 等人图 5。横轴是宽度。每条线对一个固定训练步数，从初始化到前四步，检查词表输出分数、注意力分数、词嵌入相对初值的变化。标准参数化下，前两类变化会随宽度放大，词嵌入却没有同样的增长。它们没有在用同一速度学习，这也是统一降学习率难以两全的原因。

**图 5 画的是变化向量各坐标的标准差。** 笔记用的是 RMS。对于一排数，这两者有时恰好一样，有时差得很大。先猜，若四个数都增加 1，哪一个读数会是零？

<form class="rag-reel" id="mu-coordinate" tabindex="-1" aria-labelledby="mu-coordinate-title">
<div class="rag-toolbar">
<strong id="mu-coordinate-title">所有坐标一起平移，标准差看得见吗？</strong>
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
<figure class="diagram" id="mu-coordinate-full" title="编者自拟 · 比较同一步相对初值的变化"><img src="assets/diagrams/mu-coordinate.svg" width="496" height="398" alt="改变量交替正负 1 时标准差和 RMS 都是 1；全为正 1 时标准差为 0，RMS 为 1。" /></figure>
<p><strong>虚线表示坐标均值</strong>左边看每个坐标的改变量，右边是两种读数。把整排移到同一高度，标准差会忽略共同的移动。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-coordinate-1" title="1 / 4　先量 4 格"><img src="assets/diagrams/mu-coordinate-1.svg" width="496" height="398" alt="四根柱对称分布在零线两侧，标准差与均方根相同。" /></figure>
<p><strong>正负各半</strong>改变量按 −1、1、−1、1 排。均值是 0，两种算法都给 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-coordinate-2" title="2 / 4　复制到 16 格"><img src="assets/diagrams/mu-coordinate-2.svg" width="496" height="398" alt="十六根等高正负柱，两个统计量仍为 1。" /></figure>
<p><strong>数量变了，尺度没变</strong>重复同一组四次。按坐标平均后，标准差和均方根不变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-coordinate-3" title="3 / 4　让改变量随宽度长大"><img src="assets/diagrams/mu-coordinate-3.svg" width="496" height="398" alt="十六根柱从正负 1 增至正负 4，标准差和 RMS 升到 4。" /></figure>
<p><strong>两种读数都会报警</strong>仍有一半正、一半负，但每格的绝对值变成 4。两种量都变成 4，不是增加坐标数本身造成的。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-coordinate-4" title="4 / 4　整排改成正一"><img src="assets/diagrams/mu-coordinate-4.svg" width="496" height="398" alt="十六根正一柱都到达均值线，标准差归零，RMS 仍是 1。" /></figure>
<p><strong>均值线移动到柱顶</strong>每格相对初值都走了 1，减掉均值后全为零。标准差为 0，均方根仍为 1。两种诊断没有矛盾。</p>
</div>
</div>
</form>

<details><summary>怎么算这些诊断量？检查通过就能保证迁移吗？</summary>

固定一组输入，取同一层同一位置的向量 $z=x_t-x_0$。记坐标平均为 $\bar z$。用总体方差而非无偏估计时，

$$
\operatorname{RMS}(z)^2=\frac1n\sum_i z_i^2
=\frac1n\sum_i(z_i-\bar z)^2+\bar z^2.
$$

所以最好同时记平均值、分散程度和绝对尺度。这里的标准差是在**同一向量的坐标间**计算，不是不同随机种子之间的置信范围。附录 D.1 的检查用于排除明显的爆炸或退化。它不能替代跨宽度的终点超参数扫描。[再看单样本推导中哪一步用了对齐](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=outer-step)。

D.2 还讨论把输出层或查询投影初始化为零，减小窄模型和宽极限之间的初始差异。若某个量被设计为零，不能只凭第零步没有信号就判失败；要看走过预期的更新后能否获得信号。不要把这个建议扩展成所有隐藏权重都清零。

</details>

**作者自己划的范围。** 表 1、2 把“拿去迁移的量”和“跨过去的尺寸”分开。可以考察把优化相关的基础值、初始化常数和乘数迁过去；宽度、深度、批量、序列长度、训练步数是可能改变的规模条件。跨批量试学习率，不等于替你找到了最佳批量。附录 E.1 还说明跨批量实验固定更新步数，这会改变总计算量。

图 4 和 §6.1 的 Wikitext-2 实验用 pre-LN Transformer，逐列扫单个超参数，其他保持固定，结果取 5 个随机种子平均。比如初始标准差跨宽度相对稳定，跨深度就不那么稳；作者也不把 pre-LN 下的深度现象直接推广到 post-LN。宽度以外的迁移主要是有限实验结果。权重衰减、dropout 还受数据量和过拟合影响；预训练损失的好设置，未必是小数据微调的好设置。[回看增益、Lion 和衰减的反例](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=gains)。

## 13. 论文说调参只花约 7%，到底除以了什么？

GPT-3 这一节同时改变了宽度和训练长度。目标模型 32 个残差块、宽度 4,096，约 6.7B 参数，计划训练 300B 词元。代理宽度 256，约 40M 参数。论文不是随便试了两三次，而是做了 **467 次代理训练**。先估一个数：较长的那组次数只有短组的三分之一左右，它一定更便宜吗？

<form class="rag-reel" id="mu-search" tabindex="-1" aria-labelledby="mu-search-title">
<div class="rag-toolbar">
<strong id="mu-search-title">从附录 F.4 的两批代理试验算到 7%</strong>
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
<figure class="diagram" id="mu-search-full" title="按计划长度近似 · B 表示十亿"><img src="assets/diagrams/mu-search.svg" width="496" height="398" alt="短组 350 次各 4B，长组 117 次各 16B，一共 3,272B；按参数量加权约为目标预算的 6.51%。" /></figure>
<p><strong>看次数，更要看每次多长</strong>上两行按总词元量比较代理工作。下方先按参数量折成目标模型的等价词元，再与目标的 300B 比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-search-1" title="1 / 4　把短组加起来"><img src="assets/diagrams/mu-search-1.svg" width="496" height="398" alt="第一行代理词元条到 1,400B。" /></figure>
<p><strong>350 次，各跑 4B</strong>只按计划长度，合计 1,400B。不能因为单次只跑一小截，就不数试了多少组。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-search-2" title="2 / 4　把长组加起来"><img src="assets/diagrams/mu-search-2.svg" width="496" height="398" alt="第二行条比第一行长，标为 1,872B。" /></figure>
<p><strong>117 次，各跑 16B</strong>总共 1,872B。虽然次数少得多，按这套估法，它比上面一组更贵。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-search-3" title="3 / 4　换成同样大的模型再比"><img src="assets/diagrams/mu-search-3.svg" width="496" height="398" alt="从两批汇成 3,272B，再按 40 除以 6,700 折到 19.53B。" /></figure>
<p><strong>40M 只有 6.7B 的约一百六十八分之一</strong>两批合计 3,272B，乘 40 再除以 6,700，折合目标大小约 19.53B 词元的工作。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-search-4" title="4 / 4　找到真正的分母"><img src="assets/diagrams/mu-search-4.svg" width="496" height="398" alt="300B 的目标条中，代理预算对应约 19.53B，占 6.51%。" /></figure>
<p><strong>以一次完整目标预训练为 100%</strong>19.53 除以 300，约为 6.51%。这是代理搜索费对一次目标预训练费的比例，不是目标训练便宜了 93%。</p>
</div>
</div>
</form>

<details><summary>用计划长度重算，失败训练怎么办？</summary>

按每词元计算量与参数量近似成正比，模型参数都用 M，词元都用 B，单位在比值里消掉：

$$
\frac{40(4\times350+16\times117)}{6700\times300}
=\frac{130880}{2010000}\approx0.06511.
$$

这里用的是附录估法。p.33 最后一项的次数下标仍印作 $N_1$，按上方两组描述及公式应把 117 计入第二组。350 次短程中 286 次完成且未发散；117 次长程中 80 次完成且未发散。共有 366 次满足这个条件，另外 101 次不能当作完整的成功结果。也不能反过来只算 366 次的预算：早停消耗、重试和实际硬件时间不是这条估式测出的。

代理比较了两种训练长度，线性学习率下降的时长随之改变。搜索除了学习率，还包括初始化尺度、注意力与输出温度、嵌入和相对位置乘数等。论文最后选中学习率 0.006、初始化尺度 2.5、嵌入乘数 10。只抽第一个数移到另一套分组、精度和调度里，不是复做这个实验。

</details>

## 14. 目标模型分数更好，能把差全归给 μP 吗？

§7.4 表 7 中，作者重跑的 6.7B 模型验证损失是 2.03，μTransfer 版本是 1.98。只盯这一行，容易把 0.05 直接当成参数化带来的提升。先把两次训练的条件摊开。

<form class="rag-reel" id="mu-evidence" tabindex="-1" aria-labelledby="mu-evidence-title">
<div class="rag-toolbar">
<strong id="mu-evidence-title">不只学习率变了：两次训练在哪儿分开？</strong>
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
<figure class="diagram" id="mu-evidence-full" title="原文 §7.4、图 15 与表 7"><img src="assets/diagrams/mu-evidence.svg" width="496" height="398" alt="重跑对照用绝对位置、FP16、余弦；迁移组用相对位置、FP32、线性。验证损失分别为 2.03、1.98。" /></figure>
<p><strong>沿两条轨迹找同时改动的条件</strong>表中两边都是 6.7B。它们在位置、精度和学习率路径上也不同。看见端点差，不等于已经隔离出一个原因。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mu-evidence-1" title="1 / 4　先匹配模型规模"><img src="assets/diagrams/mu-evidence-1.svg" width="496" height="398" alt="两个 6.7B 的起点并列，其余条件待展开。" /></figure>
<p><strong>两头都写 6.7B</strong>这是应该对上的一个条件。仅匹配规模还不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mu-evidence-2" title="2 / 4　对照位置方案"><img src="assets/diagrams/mu-evidence-2.svg" width="496" height="398" alt="两条路径分开，基线连到绝对位置，迁移版连到相对位置。" /></figure>
<p><strong>原本打算对齐，却没有对齐</strong>作者后来发现，重跑基线仍然用了绝对位置，迁移版本却使用相对位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mu-evidence-3" title="3 / 4　再查训练精度"><img src="assets/diagrams/mu-evidence-3.svg" width="496" height="398" alt="在各自路径上增加 FP16 和 FP32 两个不同节点。" /></figure>
<p><strong>只有一边改用了 FP32</strong>迁移版最初遭遇反向 FP16 下溢，后来切到 FP32；重跑对照仍用 FP16。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mu-evidence-4" title="4 / 4　最后才看终点"><img src="assets/diagrams/mu-evidence-4.svg" width="496" height="398" alt="加入余弦对线性、验证损失 2.03 对 1.98，两路没有只改一项。" /></figure>
<p><strong>余弦和线性也不同</strong>两条路径最后抵达 2.03 和 1.98。这是一整套设置的比较，不能把 0.05 全算给某一处改动。</p>
</div>
</div>
</form>

换个指标还会看到另一面：表 7 里 LAMBADA 零样本准确率是迁移组 73.5、重跑组 70.8；少样本一行却是 74.7 对 77.1。这里的零样本说的是**评测提示中有没有示例**，和不在目标模型上重新搜索超参数不是一件事。该表若干困惑度还使用自定义分词方式，不能直接与别处的数字拼榜。

所以，开头那两件事该这样做：同一模型改变训练长度，留住的是**还没冷却的模型和训练状态**；改变模型宽度，带走的是**已验证的参数化与基础配置**。任何一边都要保留比较条件。节省了重新搜索的费用，不代表消除了外推风险。

## 自测：你会接受这三份实验结论吗？

<details><summary>“25k 步收尾和 35k 步收尾，同用第 20k 步的存档，所以下一步都该降速。”</summary>

不对。若末段统一占 20%，前者从 20k 开始冷却，后者要保持原速到 28k。从 20k 这份状态可以走出两条路，但下一步的计划不同。[回到三条尾巴](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=cool-budget)。

</details>

<details><summary>“加宽四倍后，读出表没改初始方差，所以这份实现一定不是 μP。”</summary>

信息不足。若按表 8 的实现，存储方差可以不动，但输出要配套缩放。先检查读出乘数和学习率，再查有没有漏做或重复缩放。若按图中错误路径，输出会从 2 变为 0.5。

</details>

<details><summary>“两边都跑了 5 组，算力预算已经公平。”</summary>

同样的候选数只控制了搜索样本数。单次开销、目标与代理的宽度、训练步数都可能不同。比较总预算应把失败和搜索代价计入，比较实际等待还需测量硬件利用率与并行安排。[回看相同 FLOPs 下的 5 组与 64 组](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-proxy)。

</details>

## 来源、精读位置与许可

两篇均为围绕本讲问题的编者补充，不是斯坦福指定必读或课程讲义的重复翻译。图形、手算、提问与反例为独立编写，标出原表的数字只用于解读相应实验。页码从固定 PDF 第一页计起。

### Scaling Laws and Compute-Optimal Training Beyond Fixed Training Durations

Alexander Hägele、Elie Bakouch、Atli Kosson、Loubna Ben Allal、Leandro Von Werra、Martin Jaggi，NeurIPS 2024。[arXiv:2405.18392v3](https://arxiv.org/abs/2405.18392v3)，2024-10-17，[固定版 PDF](https://arxiv.org/pdf/2405.18392v3)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。本页依据其公式和对照数据另作讲解、重新计算与作图，不转载论文图版。若涉及基于该文的改编，相应改编按同一许可共享。

| 读图问题 | 原文定位 |
| --- | --- |
| 起跑时要不要知道终点？下坡先快还是先慢？ | §§1–3.2，pp.1–6，式 (1)、(1-sqrt)，图 1–7；附录 B.1，pp.19–22，图 15–22 |
| 平均权重能否取代冷却？ | §4，pp.7–8，图 10、11 |
| 表中一行怎样计步？点在对角线上方代表谁更好？ | §§5–6，pp.8–10，图 12、13；附录 A，pp.16–18，表 1–3、图 14；B.2–B.3，pp.19、22–23，图 23–26 |
| 目标换成下游指标呢？ | §3.3，p.6，图 8、9；附录 A.2、B.5，pp.16–17、26，表 4、5 |

### Tensor Programs V: Tuning Large Neural Networks via Zero-Shot Hyperparameter Transfer

Greg Yang、Edward J. Hu、Igor Babuschkin、Szymon Sidor、Xiaodong Liu、David Farhi、Nick Ryder、Jakub Pachocki、Weizhu Chen、Jianfeng Gao，2022。[arXiv:2203.03466v2](https://arxiv.org/abs/2203.03466v2)，2022-03-28，[固定版 PDF](https://arxiv.org/pdf/2203.03466v2)。[arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)不等于公众取得全文翻译再发行授权。这里只作独立分析和必要的实验数字对照。

| 读图问题 | 原文定位 |
| --- | --- |
| 代理是什么？能迁哪些数？ | §§1–4、6，pp.1–8，算法 1、表 1–3、式 (3)–(4)、定义 4.1；附录 A、E.1，pp.22、29 |
| 初始正常为何一步放大？怎样检查？ | §5，pp.6–7，式 (5)、图 5；附录 D.1–D.2，p.27 |
| 词表、前馈和头维度分别算哪一类？ | 附录 B、B.1，pp.22–25，表 8、9，与 p.5 表 3 对照 |
| 同预算与同次数的区别，代理搜索费怎样估？ | §§7.1–7.4，pp.8–11，表 4–7、图 6；附录 F.4，pp.32–34，图 14、15 |

原论文对实验范围以外的理论讨论不作全篇证明审校。与本讲对应的原页见[调度与收尾](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p14)和[μP 两个条件](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p46)；Chinchilla 原论文精读仅在[第 9 讲](#/c/stanford-cs336-2026/lec/lec09?v=materials)。
