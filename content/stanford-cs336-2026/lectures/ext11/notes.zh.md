---
source: Edward J. Hu 等，LoRA（v2）；Tim Dettmers 等，QLoRA（v1）。编者拓展选读。
license: 下面的两项打分、手算与分步图为编者自拟；论文、译文及许可说明见课程资料。
status: 小矩阵和资源预算是条件算例，不是训练结果、显存实测或正式作业。
---

# 给「改址」多加 9 分，为什么还是没选中？

「快递还没发，能换个地址吗？」一个客服系统给两个动作打分：**查件 8 分，改址 −2 分**。现在不许改动原模型，只给这一层加一条小支路。新支路给改址补了 9 分。够了吗？

别急着算 $-2+9$。同一条支路也可能抬高查件的分数。更奇怪的是，保持支路一字不动，只把原模型换成低位编码，胜者就可能反过来。

## 1. 两个动作，为什么只借一个中间数？

把上游送来的两个数记作 $x=(4,2)$，后文写成数对，计算时按列向量处理。老模型第一行算 $4+2×2=8$，第二行算 $0-2=-2$。它的四个系数是固定的。新支路先拿输入做一次减法，得到一个数，再按一比三分给两个动作。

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

<form class="rag-reel" id="two-scores" tabindex="-1" aria-labelledby="two-scores-title">
<div class="rag-toolbar">
<strong id="two-scores-title">给改址加 9 分，能赢吗？</strong>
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
<figure class="diagram" id="two-scores-full" title="编者图解 · 两项分数一起变"><img src="assets/diagrams/two-scores.svg" width="468" height="404" alt="查件从 8 到 11，改址从 −2 到 7。相差 10 分变成相差 4 分，第一名没换。" /></figure>
<p><strong>两项分数一起变</strong>查件从 8 到 11，改址从 −2 到 7。相差 10 分变成相差 4 分，第一名没换。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-scores-1" title="1 / 4　先算老模型"><img src="assets/diagrams/two-scores-1.svg" width="468" height="404" alt="蓝条是原分数。零线左边是负分；两条的右端相差 10 分。" /></figure>
<p><strong>先算老模型</strong>蓝条是原分数。零线左边是负分；两条的右端相差 10 分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-scores-2" title="2 / 4　两个输入合成一个数"><img src="assets/diagrams/two-scores-2.svg" width="468" height="404" alt="先用 2 乘 4，再减去 2，得到 6。这是支路唯一能往下传的数。" /></figure>
<p><strong>两个输入合成一个数</strong>先用 2 乘 4，再减去 2，得到 6。这是支路唯一能往下传的数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-scores-3" title="3 / 4　把 6 分到两路"><img src="assets/diagrams/two-scores-3.svg" width="468" height="404" alt="分别乘 1 和 3，再同乘一半，绿色增量是 3 和 9。改址追回了 6 分。" /></figure>
<p><strong>把 6 分到两路</strong>分别乘 1 和 3，再同乘一半，绿色增量是 3 和 9。改址追回了 6 分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-scores-4" title="4 / 4　回到各自的旧分数"><img src="assets/diagrams/two-scores-4.svg" width="468" height="404" alt="沿同一根刻度相加，查件得到 11，改址得到 7。不能只看改址的增量。" /></figure>
<p><strong>回到各自的旧分数</strong>沿同一根刻度相加，查件得到 11，改址得到 7。不能只看改址的增量。</p>
</div>
</div>
</form>

这就是一条**低秩适配**（LoRA）支路。读入那一行叫 $A=(2,-1)$，写回的那一列叫 $B=(1,3)^\mathsf T$，统一缩放 $s=1/2$。中间能传几个数，就把支路宽度 $r$ 设成几。这里 $r=1$。这是为了看清机制而给定的一组系数，不是一次训练学出来的值。

新支路想把改址再抬高 3 分，**不许查件再涨**。若只调读入的 $A$，能办到吗？

<form class="rag-reel" id="rank-ray" tabindex="-1" aria-labelledby="rank-ray-title">
<div class="rag-toolbar">
<strong id="rank-ray-title">盯住补分的方向，不看总分</strong>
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
<figure class="diagram" id="rank-ray-full" title="编者图解 · 一条直线的限制"><img src="assets/diagrams/rank-ray.svg" width="468" height="404" alt="横轴是给查件补的分，纵轴是给改址补的分。固定写回比例一比三，所有补分只能落在同一条线上。" /></figure>
<p><strong>一条直线的限制</strong>横轴是给查件补的分，纵轴是给改址补的分。固定写回比例一比三，所有补分只能落在同一条线上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-ray-1" title="1 / 4　写回先定方向"><img src="assets/diagrams/rank-ray-1.svg" width="468" height="404" alt="中间数取 2，乘一半后是 1。两项补分是 1 和 3，画成从原点出发的箭头。" /></figure>
<p><strong>写回先定方向</strong>中间数取 2，乘一半后是 1。两项补分是 1 和 3，画成从原点出发的箭头。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-ray-2" title="2 / 4　读得更多，箭头伸长"><img src="assets/diagrams/rank-ray-2.svg" width="468" height="404" alt="把中间数改为 6，终点变成 (3, 9)。箭头变长，第二项仍是第一项的三倍。" /></figure>
<p><strong>读得更多，箭头伸长</strong>把中间数改为 6，终点变成 (3, 9)。箭头变长，第二项仍是第一项的三倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-ray-3" title="3 / 4　只加第二项，够不着"><img src="assets/diagrams/rank-ray-3.svg" width="468" height="404" alt="目标 (3, 12) 不在这条线上。即使随意改 A，也不能把同一个 B 写成两种比例。" /></figure>
<p><strong>只加第二项，够不着</strong>目标 (3, 12) 不在这条线上。即使随意改 A，也不能把同一个 B 写成两种比例。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-ray-4" title="4 / 4　放开第二个方向"><img src="assets/diagrams/rank-ray-4.svg" width="468" height="404" alt="多一条只给改址加 3 的通道，能从 (3, 9) 走到 (3, 12)。要保留两种独立改法，就要两条方向。" /></figure>
<p><strong>放开第二个方向</strong>多一条只给改址加 3 的通道，能从 (3, 9) 走到 (3, 12)。要保留两种独立改法，就要两条方向。</p>
</div>
</div>
</form>

若允许训练 $B$，直线本身可以转；**一个样本**的目标不需要因此就升到两维。限制在于训好后，所有输入的改变量都得沿这同一条线。换成两个线性无关的目标改法，一条线就放不下了。见[资料 A1 · 两个样本能否同时改对](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=rank-gate)。

<details>
<summary>把这一层写成矩阵：受限制的究竟是谁？</summary>

$$
W_0=\begin{bmatrix}1&2\\0&-1\end{bmatrix},\quad
\Delta W=sBA=\begin{bmatrix}1&-0.5\\3&-1.5\end{bmatrix}.
$$

$$
h=W_0x+sB(Ax),\qquad s=\alpha/r.
$$

若有 $k$ 个输入、$d$ 个输出，则 $A$ 是 $r\times k$，$B$ 是 $d\times r$。秩就是能张成多少个独立方向。$BA$ 的输出都在 $B$ 的列空间里，因此 $\operatorname{rank}(\Delta W)\le r$，实际还可能更低。增量第二行正好是第一行的三倍，秩为 1；原矩阵行列式为 $-1$，合并后为 $-9.5$，两者都满秩。**不能从增量的秩推回底座的秩。**

参数数也不等于独立自由度。对任一可逆的 $r\times r$ 矩阵 $C$，$(BC)(C^{-1}A)=BA$。中间数换了坐标，结果可以完全相同。

</details>

## 2. 冻结权重，能把这条路剪掉吗？

假如 $x$ 是上一层可训练支路送来的，它得知道：「我把第一个输入略微调大，最后会怎样？」**冻结**只是不改老模型的四个系数。输入变了，老模型的输出照样变。

给反向传播接一个简单的测试量：查件分加两倍改址分。它给两项输出传回的信号就是 $g=(1,2)$。这只是检验导数的量尺，不是客服系统该优化的目标。先猜：第一项输入加一点，老路和支路各传回多少？

<form class="rag-reel" id="back-route" tabindex="-1" aria-labelledby="back-route-title">
<div class="rag-toolbar">
<strong id="back-route-title">冻结参数，不截断输入梯度</strong>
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
<figure class="diagram" id="back-route-full" title="编者图解 · 两条路都能传回变化"><img src="assets/adapter-gradient-ledger.svg" width="468" height="404" alt="冻结的底座传回 (1, 0)，适配器传回 (7, −3.5)。上一层应该收到两者之和 (8, −3.5)。" /></figure>
<p><strong>两条路都能传回变化</strong>冻结的底座传回 (1, 0)，适配器传回 (7, −3.5)。上一层应该收到两者之和 (8, −3.5)。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="back-route-1" title="1 / 4　前向共用一个输入"><img src="assets/diagrams/back-route-1.svg" width="468" height="404" alt="蓝路算原矩阵，绿路算缩放后的两次投影。输出相加，所以反向时同一对上游信号会分给两路。" /></figure>
<p><strong>前向共用一个输入</strong>蓝路算原矩阵，绿路算缩放后的两次投影。输出相加，所以反向时同一对上游信号会分给两路。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="back-route-2" title="2 / 4　反向先沿蓝路走"><img src="assets/diagrams/back-route-2.svg" width="468" height="404" alt="第一个输入多 1，原分数多 (1, 0)。第二个多 1，原分数多 (2, −1)，加权后正好抵消。" /></figure>
<p><strong>反向先沿蓝路走</strong>第一个输入多 1，原分数多 (1, 0)。第二个多 1，原分数多 (2, −1)，加权后正好抵消。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="back-route-3" title="3 / 4　支路也要往回走"><img src="assets/diagrams/back-route-3.svg" width="468" height="404" alt="写回的两项按 1、2 加权，再乘一半，传给中间数的是 3.5。沿 A 回到输入是 (7, −3.5)。" /></figure>
<p><strong>支路也要往回走</strong>写回的两项按 1、2 加权，再乘一半，传给中间数的是 3.5。沿 A 回到输入是 (7, −3.5)。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="back-route-4" title="4 / 4　在共同输入处相加"><img src="assets/diagrams/back-route-4.svg" width="468" height="404" alt="上一层收到 (8, −3.5)。若把蓝路从计算图里整段切断，第一个数会错成 7。只有 A、B 交给优化器。" /></figure>
<p><strong>在共同输入处相加</strong>上一层收到 (8, −3.5)。若把蓝路从计算图里整段切断，第一个数会错成 7。只有 A、B 交给优化器。</p>
</div>
</div>
</form>

存不存底座的**参数梯度**，和需不需要把**输入梯度**传给上一层，是两个问题。切断整段运算会漏掉刚才的 1。反过来，如果前面已没有任何量需要梯度，就不必把反向一路延伸到原始输入。可对照 [L02 的三条计算路径](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=three-paths)。

<details>
<summary>用链式法则核对 A、B、x 三笔梯度</summary>

令 $z=Ax=6$，$g=\nabla_h\mathcal L$。这一组系数下 $sB^\mathsf Tg=3.5$，因此

$$
\begin{aligned}
\nabla_B\mathcal L&=s\,gz^\mathsf T=(3,6)^\mathsf T,\\
\nabla_A\mathcal L&=s(B^\mathsf Tg)x^\mathsf T=(14,7),\\
\nabla_x\mathcal L&=W_0^\mathsf Tg+sA^\mathsf TB^\mathsf Tg\\
&=(1,0)^\mathsf T+(7,-3.5)^\mathsf T.
\end{aligned}
$$

数学上对 $W_0$ 仍可求出 $gx^\mathsf T$，冻结使我们可以不为它求值、存储和更新，并没有把这个导数变成零。多样本时按损失的约定累加或平均。论文另一种记号把输入按行放，见[资料 B2 · 沿行向量传回去](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=grad-row)。

</details>

## 3. 起步时要一分不加，为什么不能两边都填零？

回到**训练开始前**。仍用同一张输入，暂把 $B$ 擦成零。老模型的两项分数一分不动；可 $A$ 还读出了 6。现在稍微改变 $B$，输出会立刻跟着变。

<form class="rag-reel" id="first-step" tabindex="-1" aria-labelledby="first-step-title">
<div class="rag-toolbar">
<strong id="first-step-title">同样补零分，谁能先动？</strong>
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
<figure class="diagram" id="first-step-full" title="编者图解 · 零增量有三种起点"><img src="assets/diagrams/first-step.svg" width="468" height="404" alt="图中箭头表示非零的参数梯度。只让写端为零，先动写端；只让读端为零，先动读端。两端都为零就停住。" /></figure>
<p><strong>零增量有三种起点</strong>图中箭头表示非零的参数梯度。只让写端为零，先动写端；只让读端为零，先动读端。两端都为零就停住。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="first-step-1" title="1 / 4　保留读端，写端为零"><img src="assets/diagrams/first-step-1.svg" width="468" height="404" alt="A 读出 6。B 虽然现在写不出分，却能收到 (3, 6)；传回 A 的信号被零 B 挡住。" /></figure>
<p><strong>保留读端，写端为零</strong>A 读出 6。B 虽然现在写不出分，却能收到 (3, 6)；传回 A 的信号被零 B 挡住。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="first-step-2" title="2 / 4　反过来，只留写端"><img src="assets/diagrams/first-step-2.svg" width="468" height="404" alt="改用 B = (1, 3)，把 A 置零。中间数变成 0，B 的梯度消失，A 得到 (14, 7)。" /></figure>
<p><strong>反过来，只留写端</strong>改用 B = (1, 3)，把 A 置零。中间数变成 0，B 的梯度消失，A 得到 (14, 7)。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="first-step-3" title="3 / 4　两端同时为零"><img src="assets/diagrams/first-step-3.svg" width="468" height="404" alt="两条参数梯度都消失。普通梯度下降只看这两条信号，分支就启动不了。" /></figure>
<p><strong>两端同时为零</strong>两条参数梯度都消失。普通梯度下降只看这两条信号，分支就启动不了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="first-step-4" title="4 / 4　换个输入再试"><img src="assets/diagrams/first-step-4.svg" width="468" height="404" alt="恢复第一种初始化，改送 (1, 2)。两倍的 1 恰好减去 2，读数为零。这个样本也推不动 B。" /></figure>
<p><strong>换个输入再试</strong>恢复第一种初始化，改送 (1, 2)。两倍的 1 恰好减去 2，读数为零。这个样本也推不动 B。</p>
</div>
</div>
</form>

LoRA 论文把 $A$ 按高斯分布随机初始化，令 $B=0$。上面的 $A$ 只是好算的代替值。通常先有 $B$ 的梯度，$B$ 变了以后 $A$ 才可能动；输入投影为零、上游信号为零或多样本抵消都是例外。两边都随机通常能动，却不再保证从原函数出发。换成量化底座时，零支路复现的也是**量化后的底座**。

<details>
<summary>再做一次零空间检查：不是某个缩放造成的巧合吗？</summary>

换用 $s=1,A=(1,2),B=0,g=(3,-1)$。输入 $(2,1)$ 时读出 4，所以 $\nabla_B=(12,-4)^\mathsf T$，$\nabla_A=0$。输入 $(2,-1)$ 时读出 0，两边的参数梯度全为零。学习率再大也不能把精确的零梯度放大成信号。改变 $r$ 时还要检查[资料 A2 · 缩放和首步](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=seed-scale)。

</details>

## 4. 换成小支路，为什么这层反倒要多存 8 字节？

小例子有四个老系数。$A$ 有两个数，$B$ 也有两个数。四个换四个，旧的还不能扔。假设每个可训练数要用 16 字节，冻结数只存一份 2 字节的权重。全参要 64 字节，支路方案要 **64 + 8 = 72 字节**。什么时候才划算？

<form class="rag-reel" id="state-box" tabindex="-1" aria-labelledby="state-box-title">
<div class="rag-toolbar">
<strong id="state-box-title">先数要训练的格，再数要留下的格</strong>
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
<figure class="diagram" id="state-box-full" title="编者图解 · 从小层到宽层"><img src="assets/diagrams/state-box.svg" width="468" height="404" alt="小层没有省下任何可训练数。换到 4096 进、4096 出、中间 8 格，适配器的训练状态只要 1 MiB，底座仍占 32 MiB。" /></figure>
<p><strong>从小层到宽层</strong>小层没有省下任何可训练数。换到 4096 进、4096 出、中间 8 格，适配器的训练状态只要 1 MiB，底座仍占 32 MiB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="state-box-1" title="1 / 4　小层直接改四个数"><img src="assets/diagrams/state-box-1.svg" width="468" height="404" alt="每个可训练数跟着一整套状态。四套各 16 字节，合计 64 字节。" /></figure>
<p><strong>小层直接改四个数</strong>每个可训练数跟着一整套状态。四套各 16 字节，合计 64 字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="state-box-2" title="2 / 4　换四个数，留下旧底座"><img src="assets/diagrams/state-box-2.svg" width="468" height="404" alt="A、B 各两个适配器参数，仍要四套状态。底座另留四个 2 字节的数，多出来 8 字节。" /></figure>
<p><strong>换四个数，留下旧底座</strong>A、B 各两个适配器参数，仍要四套状态。底座另留四个 2 字节的数，多出来 8 字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="state-box-3" title="3 / 4　换到一张大方阵"><img src="assets/diagrams/state-box-3.svg" width="468" height="404" alt="下面改用 MiB。全参训练 4096 的平方个数。参数、梯度、主副本和两份矩一起占 256 MiB。" /></figure>
<p><strong>换到一张大方阵</strong>下面改用 MiB。全参训练 4096 的平方个数。参数、梯度、主副本和两份矩一起占 256 MiB。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="state-box-4" title="4 / 4　只给窄支路留训练状态"><img src="assets/diagrams/state-box-4.svg" width="468" height="404" alt="底座只保留 32 MiB 参数。支路训练 65,536 个数，另要 1 MiB，合计 33 MiB。条长只比较同单位的行。" /></figure>
<p><strong>只给窄支路留训练状态</strong>底座只保留 32 MiB 参数。支路训练 65,536 个数，另要 1 MiB，合计 33 MiB。条长只比较同单位的行。</p>
</div>
</div>
</form>

大层有 $4096^2=16{,}777{,}216$ 个老系数，支路只训练 $8×(4096+4096)=65{,}536$ 个。可训练比例是 $1/256$，**这一项**从 256 MiB 降到 1 MiB；加上冻结底座，就不是缩小 256 倍了。

<details>
<summary>16 字节从哪来？怎样换成自己的优化器？</summary>

设底座参数数目 $P=dk$，支路参数数目 $P_a=r(d+k)$。本例不另训偏置、归一化和输出层；如要训练，须逐项加回。1 MiB 是 $2^{20}$ 字节。

| 参数相关状态 | 全参，字节 | LoRA，字节 |
| --- | ---: | ---: |
| BF16 权重 | $2P$ | $2P+2P_a$ |
| BF16 参数梯度 | $2P$ | $2P_a$ |
| FP32 主副本 | $4P$ | $4P_a$ |
| Adam 一阶、二阶矩各一份 FP32 | $8P$ | $8P_a$ |
| 合计 | $16P$ | $2P+16P_a$ |

按此约定，省空间要求 $P_a/P<7/8$。实现若不用主副本、把梯度存成 FP32，或改变优化器状态精度，都要重新算。**这只是参数相关的载荷**，没有把激活、输入梯度、注意力临时量、重算、反量化和矩阵乘工作区、通信缓冲及分配器保留空间算进去。峰值取决于哪些量同时活着，见 [ext04 的峰值时间线](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=live-peak)和 [ext06 的测量方法](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

</details>

**那能快 256 倍吗？** 把前面的两条反向箭头放回大层就能看出问题。若还要训练更早一层，底座不能只做一次前向就结束。

<form class="rag-reel" id="work-path" tabindex="-1" aria-labelledby="work-path-title">
<div class="rag-toolbar">
<strong id="work-path-title">冻结后能划掉哪次大乘法？</strong>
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
<figure class="diagram" id="work-path-full" title="编者图解 · 少算权重梯度，保留输入梯度"><img src="assets/diagrams/work-path.svg" width="468" height="404" alt="一格代表一次同量级的底座矩阵乘。训练更早一层时，三格中仍有两格要算；支路另算。" /></figure>
<p><strong>少算权重梯度，保留输入梯度</strong>一格代表一次同量级的底座矩阵乘。训练更早一层时，三格中仍有两格要算；支路另算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="work-path-1" title="1 / 4　先沿底座前进"><img src="assets/diagrams/work-path-1.svg" width="468" height="404" alt="每个词元都得通过完整的老矩阵。支路越窄，也不会缩小这次乘法。" /></figure>
<p><strong>先沿底座前进</strong>每个词元都得通过完整的老矩阵。支路越窄，也不会缩小这次乘法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="work-path-2" title="2 / 4　全参时反向分两处"><img src="assets/diagrams/work-path-2.svg" width="468" height="404" alt="一条路算输入梯度，另一条把输入和上游信号配成权重梯度。现在共三次大乘法。" /></figure>
<p><strong>全参时反向分两处</strong>一条路算输入梯度，另一条把输入和上游信号配成权重梯度。现在共三次大乘法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="work-path-3" title="3 / 4　冻结只删掉一处"><img src="assets/diagrams/work-path-3.svg" width="468" height="404" alt="不再形成底座的权重梯度，但前一层仍在学习，输入梯度不能删。" /></figure>
<p><strong>冻结只删掉一处</strong>不再形成底座的权重梯度，但前一层仍在学习，输入梯度不能删。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="work-path-4" title="4 / 4　加回支路的运算"><img src="assets/diagrams/work-path-4.svg" width="468" height="404" alt="A 和 B 都有前向、输入和权重梯度。下排为放大示意；每组两个小乘法，合起来远小于一次大乘法。" /></figure>
<p><strong>加回支路的运算</strong>A 和 B 都有前向、输入和权重梯度。下排为放大示意；每组两个小乘法，合起来远小于一次大乘法。</p>
</div>
</div>
</form>

<details>
<summary>只数矩阵乘加：六次小乘法怎样与大矩阵比较？</summary>

对 $T$ 个词元，一次底座前向约 $2Tdk$ FLOPs，输入与权重梯度各约同量。一组适配器前向是 $2Trk+2Tdr$。本例两次小乘合计为一次大乘的 $1/256$。若两边都求输入梯度，不重算，仅数稠密矩阵乘，冻结后约为全参的 $(2+3/256)/3\approx67.06\%$。这甚至不是整个 Transformer 的算量比，更不是时间比。访存、算子尺寸、注意力、通信和重算都会改写时间，参见 [L04 的逐层结构](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=ledger)、[L06 的分块与访存](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=soft-traffic)。

</details>

## 5. 旁边多了一个 10，为什么客服突然答对了？

先不碰支路。给四个老系数配一把有九个刻度的尺：整数码从 −4 到 4。把块里最大的绝对值记作 $a$，一格就是 $a/4$。存最接近的刻度号，使用时再乘回格距。**这是玩具整数尺，不是 NF4。**

在同一块尾端接一个来自别处的 10。它不参与这两个动作的打分，只参与定格距。先猜：四个老系数还能照原样读回来吗？

<form class="rag-reel" id="block-scale" tabindex="-1" aria-labelledby="block-scale-title">
<div class="rag-toolbar">
<strong id="block-scale-title">同一组权重，换一个邻居</strong>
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
<figure class="diagram" id="block-scale-full" title="编者图解 · 一起定尺，答案可以翻转"><img src="assets/diagrams/block-scale.svg" width="468" height="404" alt="四个老数单独定尺，最后是 (11, 7)。让 10 也参与定尺，最后变成 (8, 9)。这是舍入造成的翻转，不是学到了改址。" /></figure>
<p><strong>一起定尺，答案可以翻转</strong>四个老数单独定尺，最后是 (11, 7)。让 10 也参与定尺，最后变成 (8, 9)。这是舍入造成的翻转，不是学到了改址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="block-scale-1" title="1 / 4　原来的尺正好够用"><img src="assets/diagrams/block-scale-1.svg" width="468" height="404" alt="最大绝对值是 2，格距 0.5。四个数的码为 2、4、0、−2，乘回后毫无损失。" /></figure>
<p><strong>原来的尺正好够用</strong>最大绝对值是 2，格距 0.5。四个数的码为 2、4、0、−2，乘回后毫无损失。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="block-scale-2" title="2 / 4　新邻居拉开刻度"><img src="assets/diagrams/block-scale-2.svg" width="468" height="404" alt="上限从 2 变成 10，原先的 1 和 −1 都更接近 0。原来的 2 更接近 2.5。" /></figure>
<p><strong>新邻居拉开刻度</strong>上限从 2 变成 10，原先的 1 和 −1 都更接近 0。原来的 2 更接近 2.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="block-scale-3" title="3 / 4　用恢复值重算"><img src="assets/diagrams/block-scale-3.svg" width="468" height="404" alt="读回 0、2.5、0、0。老路只给出 (5, 0)，再加原来的 (3, 9)，改址反超 1 分。" /></figure>
<p><strong>用恢复值重算</strong>读回 0、2.5、0、0。老路只给出 (5, 0)，再加原来的 (3, 9)，改址反超 1 分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="block-scale-4" title="4 / 4　在 10 之前切开"><img src="assets/diagrams/block-scale-4.svg" width="468" height="404" alt="把 10 单独成块，老块重新使用 0.5 的格距。结果回到 (11, 7)，但必须多存一把尺。" /></figure>
<p><strong>在 10 之前切开</strong>把 10 单独成块，老块重新使用 0.5 的格距。结果回到 (11, 7)，但必须多存一把尺。</p>
</div>
</div>
</form>

这次答对靠的是**舍入误差**。换一个输入，误差未必帮忙。更小的块常能保护多数小数，却增加尺度数，离群值所在的块仍会受影响。可对照[资料 B1 · 原文 Int8 的乘法与除法](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=byte-round)。

<details>
<summary>怎么避免把量化与恢复的倍率用反？</summary>

对非零块，$s_q=a/q_{\max}$ 是恢复时相乘的格距。编码 $q_i=\operatorname{round}(w_i/s_q)$，恢复 $\hat w_i=s_q q_i$。论文式 (1) 的 $c=1/s_q$ 是编码时的乘数。全零块应约定直接存零、恢复为零，不要除以零。

再试 $[0.1,0.2,0.3,10]$，整数码改为 $[-7,7]$。共用一把尺时步长是 $10/7$，前三个数全进零格。前两个单独成块时步长是 $0.2/7$，0.1 恰落在 3 与 4 之间；若半格取向远离零的一侧，它编码为 4，恢复约 0.1143，仍有误差。第四个数所在的块仍会抹掉 0.3。

</details>

## 6. 四位不是十六个等距的数

换成 QLoRA 常用的 NF4。四个位只能指定 16 个位置；每个位置对应一项预先选好的代表值。先去掉旁边的 10，再以四个老系数的绝对最大值 2 作尺度。原来的 $1$ 和 $-1$ 分别缩到 $0.5$ 和 $-0.5$。**它们读回来还互为相反数吗？**

<form class="rag-reel" id="nf-lookup" tabindex="-1" aria-labelledby="nf-lookup-title">
<div class="rag-toolbar">
<strong id="nf-lookup-title">拿同一把 NF4 尺查正负两边</strong>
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
<figure class="diagram" id="nf-lookup-full" title="编者图解 · 同样远离零，未必同样还原"><img src="assets/diagrams/nf-lookup.svg" width="468" height="404" alt="两侧各选离输入最近的代表值。乘回 2 后，原来的 1 约为 0.8814，原来的 −1 约为 −1.0501。" /></figure>
<p><strong>同样远离零，未必同样还原</strong>两侧各选离输入最近的代表值。乘回 2 后，原来的 1 约为 0.8814，原来的 −1 约为 −1.0501。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="nf-lookup-1" title="1 / 4　按块最大值归一化"><img src="assets/diagrams/nf-lookup-1.svg" width="468" height="404" alt="把 1 和 −1 同除以 2，落在正负 0.5。短线标出附录 E 的 16 个实际代表值。" /></figure>
<p><strong>按块最大值归一化</strong>把 1 和 −1 同除以 2，落在正负 0.5。短线标出附录 E 的 16 个实际代表值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="nf-lookup-2" title="2 / 4　放大正半边"><img src="assets/diagrams/nf-lookup-2.svg" width="468" height="404" alt="0.5 到 0.44071 比到 0.56262 略近，故取第 12 号。索引从 0 起算。" /></figure>
<p><strong>放大正半边</strong>0.5 到 0.44071 比到 0.56262 略近，故取第 12 号。索引从 0 起算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="nf-lookup-3" title="3 / 4　再放大负半边"><img src="assets/diagrams/nf-lookup-3.svg" width="468" height="404" alt="−0.5 到 −0.52507 更近，故取第 2 号。不能把正侧的码值直接变号。" /></figure>
<p><strong>再放大负半边</strong>−0.5 到 −0.52507 更近，故取第 2 号。不能把正侧的码值直接变号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="nf-lookup-4" title="4 / 4　按块尺度乘回来"><img src="assets/diagrams/nf-lookup-4.svg" width="468" height="404" alt="两个近似值回填到原矩阵。另两项 2 和 0 正好能表示。加上原支路，两项约为 10.526 和 6.900。" /></figure>
<p><strong>按块尺度乘回来</strong>两个近似值回填到原矩阵。另两项 2 和 0 正好能表示。加上原支路，两项约为 10.526 和 6.900。</p>
</div>
</div>
</form>

这里按最近代表值手算，暂不加尺度二次量化误差，也不做 BF16 舍入。实际论文把冻结权重存为 NF4 码和尺度，使用时恢复到 BF16 做乘法；适配器也用 BF16。**存四位，不等于做四位乘法。** 恢复可以按块、按层或融合实现；不能假定常驻整份 BF16 模型，也不能把工作区一概记成零。

码本在零附近更密，能精确表示零。设计动机是很多预训练权重近似零中心正态分布；按有限块最大值归一化后，分布未必仍是标准正态。码字利用率、均方误差和下游准确率也不是同一个目标。查看[分位点的动机](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=quantile-shape)和[附录 E 的 16 项](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=zero-slot)。

<details>
<summary>反向时是否需要对离散的「选第几号」求导？</summary>

记冻结的恢复值为 $\hat W=D(Q(W_0))$。前向 $h=\hat Wx+sBAx$；反向把上一节的老路换成 $\hat W^\mathsf Tg$。在固定 $g=(1,2)$ 的测试中，它约为 $(0.8814,-0.1003)$，所以输入梯度约为 $(7.8814,-3.6003)$。$A,B$ 的局部求导公式不变。实际任务的 $g$ 也可能随前向变化。

不更新码、尺度或原权重，就不需要沿取整算子回传梯度。若想直接训练取整前的权重，已经换了问题。见[资料 B2 · 式 (5)–(6) 如何恢复](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=nested-decode)。

</details>

## 7. 如果已经只用四位，怎么还能再省 0.373 位？

把客服层放大回 $4096×4096$。每 64 个权重共用一张写着尺度的标签。标签若是 FP32，要占 32 位；每个权重还得摊半位。**省的是标签，不是四位码本身。**

<form class="rag-reel" id="scale-cost" tabindex="-1" aria-labelledby="scale-cost-title">
<div class="rag-toolbar">
<strong id="scale-cost-title">装好 256 块，再压缩它们的标签</strong>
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
<figure class="diagram" id="scale-cost-full" title="编者图解 · 从 1,024 字节到 260 字节"><img src="assets/diagrams/scale-cost.svg" width="468" height="404" alt="每个大组有 16,384 个权重。码始终占 8,192 字节，尺度从 1,024 降到 260 字节，差额 764 字节。" /></figure>
<p><strong>从 1,024 字节到 260 字节</strong>每个大组有 16,384 个权重。码始终占 8,192 字节，尺度从 1,024 降到 260 字节，差额 764 字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-cost-1" title="1 / 4　先收好四位码"><img src="assets/diagrams/scale-cost-1.svg" width="468" height="404" alt="每块 64 个数，每个 4 位，打包后每块 32 字节。256 块合在一起是 8,192 字节。" /></figure>
<p><strong>先收好四位码</strong>每块 64 个数，每个 4 位，打包后每块 32 字节。256 块合在一起是 8,192 字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-cost-2" title="2 / 4　给每块放一个尺度"><img src="assets/diagrams/scale-cost-2.svg" width="468" height="404" alt="256 张标签，每张 4 字节，合计 1,024 字节。每个权重因此多摊 0.5 位。" /></figure>
<p><strong>给每块放一个尺度</strong>256 张标签，每张 4 字节，合计 1,024 字节。每个权重因此多摊 0.5 位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-cost-3" title="3 / 4　把标签也编码"><img src="assets/diagrams/scale-cost-3.svg" width="468" height="404" alt="减去均值后，把每个尺度的偏差压成一个 8 位码。这些码共 256 字节，但还缺恢复它们的尺度。" /></figure>
<p><strong>把标签也编码</strong>减去均值后，把每个尺度的偏差压成一个 8 位码。这些码共 256 字节，但还缺恢复它们的尺度。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-cost-4" title="4 / 4　补上一张共享标签"><img src="assets/diagrams/scale-cost-4.svg" width="468" height="404" alt="再放 1 个 4 字节的二级尺度。总共 260 字节，已含这张标签，未含固定均值等小项。" /></figure>
<p><strong>补上一张共享标签</strong>再放 1 个 4 字节的二级尺度。总共 260 字节，已含这张标签，未含固定均值等小项。</p>
</div>
</div>
</form>

这叫**双重量化**（DQ）。读的时候先恢复标签并加回均值，再用标签恢复权重。尺度本身也会失真，影响同一块里所有用它的数。可用[资料 B2 的三个刻度](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=center-recover)亲手试一次。

一个整组省下 $764×8/16{,}384=0.373046875$ 位/权重。从 **4.5** 而非 4 开始减，得到约 **4.127 位/权重**。整张大矩阵的底座由 32 MiB 变为约 8.254 MiB，加上前面的 1 MiB 支路状态，是 **9.254 MiB**。仅限整块理想载荷。

<details>
<summary>最后一块只有一个数，能直接乘 4.127 吗？</summary>

完整一级、二级块的尺度开销是

$$
\frac8{64}+\frac{32}{64\cdot256}=0.126953125\ \text{bit/weight}.
$$

假设有 650 亿参数都能覆盖，理想差额约 $65×10^9×0.373046875/8\approx3.03$ GB，按十进制。覆盖率、精度、固定均值、码本与对齐会改变结果。

若有 $P$ 个权重连续打包、尾块只为实际元素留码，$n_1=\lceil P/64\rceil$，$n_2=\lceil n_1/256\rceil$。字节数为

$$
\lceil P/2\rceil+n_1+4n_2+M_{\rm fixed}.
$$

$P=16{,}385$ 时，前三项是 $8{,}193+257+8=8{,}458$，比刚好一大组多 6 字节。若只有开头的四个权重，未压尺度需要 $2+4=6$ 字节，压后却要 $2+1+4=7$ 字节，连固定均值都还没算。小块不是必省。按张量分别分块或填充整块时还得逐张量取整。

</details>

## 8. 还剩不到 1 MiB，能顶住一次重算吗？

只给这层留 10 MiB。参数相关状态占 9.254 MiB，其中 Adam 两份矩共 0.5 MiB。训练一个长样本时，假设还要同时放 1 MiB 临时量。处理办法之一是让暂时不用的优化器状态页去主机待一会儿。

<form class="rag-reel" id="resident" tabindex="-1" aria-labelledby="resident-title">
<div class="rag-toolbar">
<strong id="resident-title">十格显存里，谁能暂时离开？</strong>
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
<figure class="diagram" id="resident-full" title="编者图解 · 腾地方不等于删除"><img src="assets/diagrams/resident.svg" width="468" height="404" alt="图中放大 8 到 10.5 MiB 这一段。移走 0.5 MiB 后，1 MiB 临时量能放下；换成 1.5 MiB 仍会超限。" /></figure>
<p><strong>腾地方不等于删除</strong>图中放大 8 到 10.5 MiB 这一段。移走 0.5 MiB 后，1 MiB 临时量能放下；换成 1.5 MiB 仍会超限。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="resident-1" title="1 / 4　先看同时驻留的量"><img src="assets/diagrams/resident-1.svg" width="468" height="404" alt="底座和其余状态到 8.754 MiB，Adam 两份矩占 0.5 MiB。离上限只剩约 0.746 MiB。" /></figure>
<p><strong>先看同时驻留的量</strong>底座和其余状态到 8.754 MiB，Adam 两份矩占 0.5 MiB。离上限只剩约 0.746 MiB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="resident-2" title="2 / 4　一口气加 1 MiB"><img src="assets/diagrams/resident-2.svg" width="468" height="404" alt="需求到 10.254 MiB，越过容量线。这里画的是需求，超出的部分并没有分配成功。" /></figure>
<p><strong>一口气加 1 MiB</strong>需求到 10.254 MiB，越过容量线。这里画的是需求，超出的部分并没有分配成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="resident-3" title="3 / 4　把矩页暂迁到主机"><img src="assets/diagrams/resident-3.svg" width="468" height="404" alt="把 0.5 MiB 挪走，临时量向左补位，需求降到 9.754 MiB。主机里仍有这两份矩。" /></figure>
<p><strong>把矩页暂迁到主机</strong>把 0.5 MiB 挪走，临时量向左补位，需求降到 9.754 MiB。主机里仍有这两份矩。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="resident-4" title="4 / 4　先释放，再迁回"><img src="assets/diagrams/resident-4.svg" width="468" height="404" alt="临时量消失，更新前把 0.5 MiB 取回。显存回到 9.254 MiB，账上多了一次往返。" /></figure>
<p><strong>先释放，再迁回</strong>临时量消失，更新前把 0.5 MiB 取回。显存回到 9.254 MiB，账上多了一次往返。</p>
</div>
</div>
</form>

这就是分页优化器解决的**驻留**问题。激活检查点则选择少存部分中间结果、在需要时重算；二者可以同时用。若临时量变成 1.5 MiB，移走两份矩后仍要 10.254 MiB，分页也救不了。

假设只有一条持续带宽 1 GiB/s 的链路，搬出、搬回各 0.5 MiB，纯传输至少约 0.977 ms。一般为 $2S/B$，$S$ 是单程字节数，$B$ 是每秒字节数；墙钟增量还看能否重叠、缺页及调度。主机空间也有限。对照[资料 B2 的缺页时间线](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=page-fault)与[附录 G 的实际估计范围](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=footprint)。

## 9. 上线时把支路并回去，还是那两项分数吗？

回到四个老系数。单一固定任务、两条线性路径用同一个输入时，先乘再加，与先合并再乘相同。但若上线的文件也要按块编码，**合并会改变块的最大值**。再用第 5 节的九刻度尺试试。

<form class="rag-reel" id="merge-grid" tabindex="-1" aria-labelledby="merge-grid-title">
<div class="rag-toolbar">
<strong id="merge-grid-title">先定尺再补分，还是补完重新定尺？</strong>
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
<figure class="diagram" id="merge-grid-full" title="编者图解 · 两种顺序，两对结果"><img src="assets/diagrams/merge-grid.svg" width="468" height="404" alt="左路先恢复老矩阵再补分，仍是 (11, 7)。右路把合并后的矩阵重新量化，变成 (12, 7.5)。" /></figure>
<p><strong>两种顺序，两对结果</strong>左路先恢复老矩阵再补分，仍是 (11, 7)。右路把合并后的矩阵重新量化，变成 (12, 7.5)。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="merge-grid-1" title="1 / 4　老矩阵可以准确读回"><img src="assets/diagrams/merge-grid-1.svg" width="468" height="404" alt="上限 2、格距 0.5。加支路之前，老路给出 (8, −2)，支路另外给出 (3, 9)。" /></figure>
<p><strong>老矩阵可以准确读回</strong>上限 2、格距 0.5。加支路之前，老路给出 (8, −2)，支路另外给出 (3, 9)。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="merge-grid-2" title="2 / 4　先合并，不舍入"><img src="assets/diagrams/merge-grid-2.svg" width="468" height="404" alt="增量逐格加进老矩阵，得到两行 (2, 1.5) 和 (3, −2.5)。乘 (4, 2) 后仍是 (11, 7)。" /></figure>
<p><strong>先合并，不舍入</strong>增量逐格加进老矩阵，得到两行 (2, 1.5) 和 (3, −2.5)。乘 (4, 2) 后仍是 (11, 7)。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="merge-grid-3" title="3 / 4　最大值变成 3"><img src="assets/diagrams/merge-grid-3.svg" width="468" height="404" alt="换成格距 0.75，2 就近落到 2.25，−2.5 落到 −2.25。另两个数不用动。" /></figure>
<p><strong>最大值变成 3</strong>换成格距 0.75，2 就近落到 2.25，−2.5 落到 −2.25。另两个数不用动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="merge-grid-4" title="4 / 4　拿新矩阵再打一遍分"><img src="assets/diagrams/merge-grid-4.svg" width="468" height="404" alt="第一行算出 12，第二行算出 7.5。代数合并没有错；额外的一次舍入改变了函数。" /></figure>
<p><strong>拿新矩阵再打一遍分</strong>第一行算出 12，第二行算出 7.5。代数合并没有错；额外的一次舍入改变了函数。</p>
</div>
</div>
</form>

若用 $R$ 表示编码再恢复，例中 $R(W_0)+\Delta W$ 与 $R(W_0+\Delta W)$ 不同；就算从恢复值出发，$R(R(W_0)+\Delta W)$ 也可能改变分支结果。对 QLoRA 来说，保留较高精度的合并矩阵会增大存储，重新量化又要重新查误差。

<details>
<summary>什么时候可以省掉支路算子？如何做一个最小回归检查？</summary>

- 关闭随机 dropout，确定输入、转置、偏置和 $\alpha/r$ 完全对应。实数下 $W_0x+sBAx=(W_0+sBA)x$；浮点运算顺序改变时按容差比，不要求逐位相等。
- 保留不可变底座。反复加减适配器可能积累浮点误差。若同批请求走不同任务，一个合并矩阵一般代表不了它们，见[资料 A5 的两张工单](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=mixed-merge)。
- 一个不涉及半格的标量检查：恢复权重 1、增量 0.26、输入 2，合并前后都是 2.52；再放到步长 0.5 的网上，权重变成 1.5，输出 3，误差 0.48。
- 推理时还要看反量化、批量、带宽和并发。[ext10 的 KV 缓存](#/c/stanford-cs336-2026/lec/ext10?v=notes)不会因为权重是四位就同步缩到四分之一。

</details>

## 10. 这次改址答对，能说四位与全参一样好吗？

一个例子上答对，不代表所有例子都一样；甚至两项得分相等，也得先看是哪两套系统。假设给你论文中的一个结果：65B 模型在 Alpaca 上微调后，5-shot MMLU 两列都是 61.8%。先遮住列名，你能认出哪一列是全参微调吗？

<form class="rag-reel" id="bench-pair" tabindex="-1" aria-labelledby="bench-pair-title">
<div class="rag-toolbar">
<strong id="bench-pair-title">同为 61.8%，谁在跟谁比？</strong>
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
<figure class="diagram" id="bench-pair-full" title="编者图解 · 全参那一列没有测"><img src="assets/diagrams/bench-pair.svg" width="468" height="404" alt="65B、Alpaca，两项都是适配器微调。BF16 说的是底座精度，不表示所有底座权重都参与训练。" /></figure>
<p><strong>全参那一列没有测</strong>65B、Alpaca，两项都是适配器微调。BF16 说的是底座精度，不表示所有底座权重都参与训练。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bench-pair-1" title="1 / 4　先钉住模型和数据"><img src="assets/diagrams/bench-pair-1.svg" width="468" height="404" alt="只取 65B 在 Alpaca 上微调的一行，评测固定为 5-shot MMLU。先放入 BF16 底座的 61.8%。" /></figure>
<p><strong>先钉住模型和数据</strong>只取 65B 在 Alpaca 上微调的一行，评测固定为 5-shot MMLU。先放入 BF16 底座的 61.8%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bench-pair-2" title="2 / 4　再放入低位底座"><img src="assets/diagrams/bench-pair-2.svg" width="468" height="404" alt="NF4 加 DQ 的底座也得到 61.8%。两边的训练对象都是适配器。两根等长的线支持这个局部对照。" /></figure>
<p><strong>再放入低位底座</strong>NF4 加 DQ 的底座也得到 61.8%。两边的训练对象都是适配器。两根等长的线支持这个局部对照。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bench-pair-3" title="3 / 4　把真正想问的对照放进来"><img src="assets/diagrams/bench-pair-3.svg" width="468" height="404" alt="第三行需要更新全部参数，表里没有这个数。空位没有长度，不能把它当零分或抄成上一行。" /></figure>
<p><strong>把真正想问的对照放进来</strong>第三行需要更新全部参数，表里没有这个数。空位没有长度，不能把它当零分或抄成上一行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bench-pair-4" title="4 / 4　数据一换，两行分开"><img src="assets/diagrams/bench-pair-4.svg" width="468" height="404" alt="同一规模改用 FLAN v2，把刻度放大到 60% 至 65%。BF16 为 62.5%，NF4 加 DQ 为 63.9%。原来的平手不能推到另一组数据。" /></figure>
<p><strong>数据一换，两行分开</strong>同一规模改用 FLAN v2，把刻度放大到 60% 至 65%。BF16 为 62.5%，NF4 加 DQ 为 63.9%。原来的平手不能推到另一组数据。</p>
</div>
</div>
</form>

论文把两类比较放在相邻的表里。[表 3 比较全参和适配器](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=model-rows)；[表 4 比较不同底座的适配器](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=mmlu-pairs)。§8 明说没有建立 33B、65B 与 16 位全参微调等效的证据。即便同一指标接近，也不证明逐题、跨任务或不同随机种子都相同。

要改进这个客服系统，先收集查件和改址都会出现的留出样本，固定提示、打分规则和数据，再分别改变[支路铺在哪些矩阵](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=spend-eight)、[每条支路多宽](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=rank-sweep)和底座精度。训练哪些参数，与[哪些词元该计入损失](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=desk-mask)是两项决定。

## 11. 遮住图，换一个条件

<details>
<summary>同一支路把查件也抬高了。只准把中间数从 6 改成别的数，改址要严格领先，至少要过哪条线？</summary>

设中间数为 $z$，差距为 $(8+z/2)-(-2+3z/2)=10-z$。$z=10$ 只平手，严格领先要 $z>10$。换成别的输入时底座分差也会变，不能照搬 10。

</details>

<details>
<summary>增量秩为 2，合并矩阵就只能有两个方向吗？两个因子同时从零开始呢？</summary>

都不能这样推。$I_3$ 的前两个对角元各加 1，增量秩 2，结果仍有 3 个独立方向。两因子都为零时，彼此都给不出启动梯度。只清空写端才通常能让写端先动；还要检查输入是否被读成零。

</details>

<details>
<summary>上游支路的输入梯度第一项从 8 变成 7，底座的梯度缓存又确实是空的，先查什么？</summary>

查是否整段截断了底座前向的求导记录。空缓存是冻结的正常现象，输入却仍需那一份 1。低位底座同理：使用恢复值传回信号，不必训练舍入算子。

</details>

<details>
<summary>适配器少 256 倍，四位又省 0.373，分页再搬走半 MiB，能把这些数直接乘起来吗？</summary>

不能。256 是单层可训练数的比；0.373 是每个权重的尺度节省位数；分页移动的是同时驻留的位置，不减少逻辑状态。三者都不是端到端速度或峰值的倍率。

</details>

<details>
<summary>合并前后数学上相等，为什么仍须用最终交付文件评测？65B 那一行能替代吗？</summary>

重编码会换尺，舍入后的模型可能改变输出。65B 那一行既不是这个客服任务，也没有全参对照。要把原始支路、未重编码的合并版和最终低位文件在同一批样本上分开比。

</details>

## 来源与阅读边界

- Edward J. Hu、Yelong Shen、Phillip Wallis、Zeyuan Allen-Zhu、Yuanzhi Li、Shean Wang、Lu Wang、Weizhu Chen，*LoRA: Low-Rank Adaptation of Large Language Models*，[arXiv:2106.09685v2](https://arxiv.org/abs/2106.09685v2)，2021-10-16。§2、§§4.1–4.2、§§7.1–7.2 与图 4、脚注 2–7；本页是独立推导。
- Tim Dettmers、Artidoro Pagnoni、Ari Holtzman、Luke Zettlemoyer，*QLoRA: Efficient Finetuning of Quantized LLMs*，[arXiv:2305.14314v1](https://arxiv.org/abs/2305.14314v1)，2023-05-23。§§2–4、§8，表 4 在物理第 8 页；另读附录 E、G。完整选段译文、原文疑点、署名及许可见[本专题课程资料](#/c/stanford-cs336-2026/lec/ext11?v=materials)。
- 两篇均为编者选读，不是新增官方必读。客服分数、量化网格、显存上限和带宽情境均为教学假设。手算不代替实测，也不涉及模型训练。
