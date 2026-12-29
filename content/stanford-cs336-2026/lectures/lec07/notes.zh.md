---
source: Percy Liang · Stanford CS336 · Spring 2026 · 第 7 讲 Parallelism
video: Stanford Online · SzpOcwdIL0Y · 81:02
license: 两卡八词元、算例、反例与图解为编者原创。课堂、讲义及所引文档归各自作者。
status: 按英文字幕定位原讲；下文为独立手算，不是实测或作业实现。
---

# 两张卡都算到 9.6，为什么这一步还是错了？

同一批八个有效词元，一张卡训练，某个参数从 10 走到 **9.5**。换成两张卡，两边最后都是 **9.6**。初值相同，数据一个没丢，通信也没报错。

先别查小数精度。两张卡各拿一行，行都补到了六格。上面一行只有两个真词元，下面六个全是真的。现在有两种办法：**每张卡一票，还是每个真词元一票？**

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

<form class="rag-reel" id="token-vote" tabindex="-1" aria-labelledby="token-vote-title">
<div class="rag-toolbar">
<strong id="token-vote-title">同一批数据，两种投票法</strong>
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
<figure class="diagram" id="token-vote-full" title="同一批数据，两种投票法"><img src="assets/diagrams/token-vote.svg" width="480" height="374" alt="每格写的是这个词元让参数往下调的力度，叫梯度。空格不计分。上排每个给 1，下排每个给 3。" /></figure>
<p><strong>先数实心格，再看平均</strong>每格写的是这个词元让参数往下调的力度，叫梯度。空格不计分。上排每个给 1，下排每个给 3。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="token-vote-1" title="1 / 4　两行一样宽，有效数不同"><img src="assets/diagrams/token-vote-1.svg" width="480" height="374" alt="青色一行只有两个 1；橙色一行有六个 3。灰色位置不贡献梯度，也不能把它们算进分母。" /></figure>
<p><strong>两行一样宽，有效数不同</strong>青色一行只有两个 1；橙色一行有六个 3。灰色位置不贡献梯度，也不能把它们算进分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="token-vote-2" title="2 / 4　每人只报一个平均数"><img src="assets/diagrams/token-vote-2.svg" width="480" height="374" alt="两张卡报 1 和 3。若各占一半，合起来是 2。两个青格竟跟六个橙格有同样大的发言权。" /></figure>
<p><strong>每人只报一个平均数</strong>两张卡报 1 和 3。若各占一半，合起来是 2。两个青格竟跟六个橙格有同样大的发言权。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="token-vote-3" title="3 / 4　把每个词元的票还回去"><img src="assets/diagrams/token-vote-3.svg" width="480" height="374" alt="两边先各数出 2 和 18。一共 20 票分给八个词元，平均是 2.5。上排只该占四分之一。" /></figure>
<p><strong>把每个词元的票还回去</strong>两边先各数出 2 和 18。一共 20 票分给八个词元，平均是 2.5。上排只该占四分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="token-vote-4" title="4 / 4　从同一个 10 出发"><img src="assets/diagrams/token-vote-4.svg" width="480" height="374" alt="每单位梯度把参数往下调 0.2。走错的那条路只减去 0.4，正确的一条要减去 0.5。两边一起走错也会完全一致。" /></figure>
<p><strong>从同一个 10 出发</strong>每单位梯度把参数往下调 0.2。走错的那条路只减去 0.4，正确的一条要减去 0.5。两边一起走错也会完全一致。</p>
</div>
</div>
</form>

**先确定你在平均什么。** 如果目标本来就是每条序列同权，9.6 可以是对的。这里指定每个有效词元同权，答案才是 9.5。通信只知道把交来的数合起来，不知道一行里有几个词元该计分。

## 1. 先在一张卡上，把这八票的来历算清

八个词元都给同一台小机器一对输入 `[1, 2]`。这是故意的：把输入固定，只留下目标不同。机器有两层。第一层给出两个特征，第二层把它们合成一个数，再加一个可以学习的偏移量 **b**，现在是 10。为了能一直心算，暂时只更新 b。

把第一层想成两张打分卡。第一张按 3、4 给两个输入加权，第二张按 5、6 加权。第二层拿第一张的两倍，减去第二张的三倍。**第二张的分数更高，最后输出会不会也更高？**

<form class="rag-reel" id="small-net" tabindex="-1" aria-labelledby="small-net-title">
<div class="rag-toolbar">
<strong id="small-net-title">从两个输入走到一个预测</strong>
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
<figure class="diagram" id="small-net-full" title="从两个输入走到一个预测"><img src="assets/diagrams/small-net.svg" width="480" height="374" alt="上半段的两张打分卡彼此独立。到第二层，左边那份加进来，右边那份扣出去；最后才加偏移量。" /></figure>
<p><strong>八次计算共用这条路</strong>上半段的两张打分卡彼此独立。到第二层，左边那份加进来，右边那份扣出去；最后才加偏移量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="small-net-1" title="1 / 4　第一层给出两个特征"><img src="assets/diagrams/small-net-1.svg" width="480" height="374" alt="第一张算 1 × 3 ＋ 2 × 4，得到 11。第二张算 1 × 5 ＋ 2 × 6，得到 17。两数都为正，通过第一层的 ReLU 不变。" /></figure>
<p><strong>第一层给出两个特征</strong>第一张算 1 × 3 ＋ 2 × 4，得到 11。第二张算 1 × 5 ＋ 2 × 6，得到 17。两数都为正，通过第一层的 ReLU 不变。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="small-net-2" title="2 / 4　更大的那一项被扣掉"><img src="assets/diagrams/small-net-2.svg" width="480" height="374" alt="左路 11 乘 2 得 22，右路 17 乘 −3 得 −51，合起来是 −29。第二层不再做 ReLU。" /></figure>
<p><strong>更大的那一项被扣掉</strong>左路 11 乘 2 得 22，右路 17 乘 −3 得 −51，合起来是 −29。第二层不再做 ReLU。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="small-net-3" title="3 / 4　加一次偏移量"><img src="assets/diagrams/small-net-3.svg" width="480" height="374" alt="把 b 的 10 加到 −29 上，预测是 −19。八个词元的预测全一样；目标可以不同。" /></figure>
<p><strong>加一次偏移量</strong>把 b 的 10 加到 −29 上，预测是 −19。八个词元的预测全一样；目标可以不同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="small-net-4" title="4 / 4　看预测比目标高多少"><img src="assets/diagrams/small-net-4.svg" width="480" height="374" alt="上排目标是 −20，高了 1；下排目标是 −22，高了 3。这就是开头两种票面。改大右路的 17 会把预测往下拉。" /></figure>
<p><strong>看预测比目标高多少</strong>上排目标是 −20，高了 1；下排目标是 −22，高了 3。这就是开头两种票面。改大右路的 17 会把预测往下拉。</p>
</div>
</div>
</form>

真值分别是 −20、−22，预测都是 −19。用“误差的平方除以二”作每个词元的损失。b 增加一点，预测也跟着升高同样多；在这个损失下，b 的梯度正好是**预测减目标**。这就解释了上排的 1 和下排的 3。正梯度说明减小 b 能让当前损失下降。

<details><summary>为什么是这个导数？怎样独立核对更新方向？</summary>

令 $x=[1,2]$，第一层权重两列为 $[3,4]^\top$、$[5,6]^\top$；$h$ 是第一层输出，$p$ 是预测，$y_i$ 是第 $i$ 个词元的目标。

$$
\begin{aligned}
h&=\operatorname{ReLU}\!\left(x\begin{bmatrix}3&5\\4&6\end{bmatrix}\right)=[11,17],\\
p&=2h_0-3h_1+b=-29+b,\\
\ell_i&=\tfrac12(p-y_i)^2,\qquad
\frac{\partial\ell_i}{\partial b}=(p-y_i)\frac{\partial p}{\partial b}=p-y_i.
\end{aligned}
$$

在 b 为 10 时，两行各自的平均损失是 0.5 和 4.5，按词元算全批是 $(2\times0.5+6\times4.5)/8=3.5$。换到 9.5 后预测变成 −19.5，误差变成 0.5 和 2.5，平均损失是 2.375。换到 9.6 也能降到 2.58。**两条曲线都会降**，所以“损失降了”也查不出这次缩放错误。

</details>

## 2. 两张卡什么时候可以各自更新？

把两个工作进程分别编号为 **rank 0、rank 1**，图里简称 R0、R1。这一组的人数叫 **world size**，这里是 2。约定每个进程管一张卡，不把编号当成 GPU 的硬件属性。

先按数据切。R0 管两个词元，R1 管六个；两边各保留小机器的**全部参数**。这叫数据并行。两边从同一份参数出发，前向得到各自的预测，反向算出各自的梯度。这时它们还不能各走各的。

给两边各发一份相同的合计数，这种通信叫 **all-reduce**。例如把两张卡的“梯度总和、有效个数”写成 `(2, 2)`、`(18, 6)`，按位置相加，双方各得 `(20, 8)`。再用第一个数除第二个数。**不能把已经平均过的 1 和 3 当总和送去加，也不能把 20 再除以卡数。**

课堂的例子正好可以直接平均：[128 行分给四人，每人 32 行](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=rows)，最后的损失又是在相同宽度上取均值。换成带掩码的词元，先要看上面的反例。用现成的 [DDP 时，谁负责除以组大小？](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=ddp-scale)

<details><summary>各地有效数不同、某地为零、累积多个小批时，分母到底是哪一个？</summary>

设第 $r$ 个人的真实计数是 $n_r$，所有人的真实计数加起来为 $N$。同一参数版本 $\theta_t$ 上，$S_r$ 是当地各个有效词元的梯度之和。假定每个词元的贡献可以这样相加，且拆分没有改变前向所依赖的上下文或跨样本统计。

$$
\begin{aligned}
N&=\sum_r n_r,\qquad S_r=\sum_{i\in\mathcal B_r}\nabla\ell_i(\theta_t),\\
g&=\frac{\sum_r S_r}{N} = \sum_{r:n_r>0}\frac{n_r}{N}\,g_r,\qquad g_r=\frac{S_r}{n_r}\quad(n_r>0).
\end{aligned}
$$

各地有效数相等时，直接平均 $g_r$ 对任意贡献都成立；有效数不同也可能碰巧一样，例如所有局部均值恰好相同，但不能依赖这种巧合。若按重要性加权，用权重和替代计数，并在分子乘同一套权重。

- 某个 rank 没有有效位置：它贡献零和与零计数，仍要参加约定的通信；不要先算一次零除零。整组都为零，则均值未定义，各人共同跳过这一次更新，不能让部分优化器单独向前走。
- 多个微批次构成一步：同一参数版本上把每个 rank、每个微批次的分子和分母一起累计。把 2 个词元的均值和 6 个词元的均值各除以 2 再累加，仍然会错成 2。延迟通信改变的是时刻，不会替你校正权重。
- 同一个位置因采样或填充被重复计入，或拆分改变了模型的批内统计，问题已不只是除数。先核对样本身份、掩码和前向语义。关于累积，见[第 2 讲](#/c/stanford-cs336-2026/lec/lec02?v=notes)。

</details>

### 大家都收到了 2.5，为什么还可能走散？

假设优化器除了这次的力度，还会沿用上次留下的惯性。简化成一条规则：**新惯性等于旧惯性乘 0.8，再加这次梯度**；然后每单位新惯性仍让 b 减 0.2。先猜，若恢复训练时只恢复了参数，漏掉了一张卡的惯性，会怎样？

<form class="rag-reel" id="same-step" tabindex="-1" aria-labelledby="same-step-title">
<div class="rag-toolbar">
<strong id="same-step-title">一份梯度，能不能修好两份不同的历史？</strong>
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
<figure class="diagram" id="same-step-full" title="一份梯度，能不能修好两份不同的历史？"><img src="assets/diagrams/same-step.svg" width="480" height="374" alt="两列一直表示两张卡，深色框是共同收到的值。先看两边历史都为零的情形，再只改右边的一格。" /></figure>
<p><strong>比较左、右两张状态表</strong>两列一直表示两张卡，深色框是共同收到的值。先看两边历史都为零的情形，再只改右边的一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="same-step-1" title="1 / 4　同一起点，先不动参数"><img src="assets/diagrams/same-step-1.svg" width="480" height="374" alt="两边 b 都是 10，旧惯性都是 0。各自的梯度总和还不同，要等 2 和 18 汇合，不能先各走一步。" /></figure>
<p><strong>同一起点，先不动参数</strong>两边 b 都是 10，旧惯性都是 0。各自的梯度总和还不同，要等 2 和 18 汇合，不能先各走一步。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="same-step-2" title="2 / 4　同一份梯度到齐"><img src="assets/diagrams/same-step-2.svg" width="480" height="374" alt="双方都用 20 除以 8。旧惯性为 0 时，新惯性就是 2.5，两边都应减 0.5。" /></figure>
<p><strong>同一份梯度到齐</strong>双方都用 20 除以 8。旧惯性为 0 时，新惯性就是 2.5，两边都应减 0.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="same-step-3" title="3 / 4　两边分别完成更新"><img src="assets/diagrams/same-step-3.svg" width="480" height="374" alt="两边都走到 9.5。规则相同，旧状态相同，收到的梯度也相同，所以这次不用再从一边复制新参数。" /></figure>
<p><strong>两边分别完成更新</strong>两边都走到 9.5。规则相同，旧状态相同，收到的梯度也相同，所以这次不用再从一边复制新参数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="same-step-4" title="4 / 4　回到起点，只改右边的历史"><img src="assets/diagrams/same-step-4.svg" width="480" height="374" alt="若右边旧惯性是 1，新惯性就是 0.8 ＋ 2.5。它会减去 0.66，落在 9.34；左边仍是 9.5。再传一遍相同梯度也救不回旧状态。" /></figure>
<p><strong>回到起点，只改右边的历史</strong>若右边旧惯性是 1，新惯性就是 0.8 ＋ 2.5。它会减去 0.66，落在 9.34；左边仍是 9.5。再传一遍相同梯度也救不回旧状态。</p>
</div>
</div>
</form>

这就是同步训练每一步都要守住的条件。初始参数、优化器状态、步数、学习率和更新规则相同，同步后拿到同一份梯度，下一步才继续相同。开头两张卡都到 9.6，守住的是**副本之间相同**，没有守住**与指定目标相同**。即便两者都满足，浮点求和的次序、随机操作与 kernel 仍可能使结果和单卡不逐位相等。

<details><summary>能先在各卡做 Adam，再把参数平均吗？</summary>

不能当成一般等价变换。即使两边有效计数相同，只看局部梯度 1 和 3：先把梯度平均再平方是 $2^2=4$，分别平方再平均却是 $(1+9)/2=5$。二阶矩的输入已经不同，后面还有开方与除法。平均已经更新过的参数也没有让各自的矩回到同一份状态。

<figure class="diagram" id="update-contract" title="把数值换成符号：一次同步更新的依赖关系"><img src="assets/dp-update-contract.svg" width="640" height="740" alt="两条数据路径先在同一参数版本上求梯度，再按有效计数合并，共同的更新规则在两侧各执行一次。" /></figure>

图里的 $U$ 是一步更新规则，$s_t$ 是保存到第 $t$ 步的历史。梯度到齐是更新的前提，不表示通信必须等到全部反向结束才开始。对照[59:15–60:43 的同步位置](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=grad)和[反向期间能否先发一个桶](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=bucket-clock)。

</details>

## 3. 模型放不下，能不能连权重也切开？

普通数据并行里，两张卡各有两层完整权重。换成四张卡，每卡要存的模型仍是完整的一份。把目光从数据移到刚才第一层：如果一张卡只拿一张打分卡，能不能算对？

全体一起算同一个词元，各自拿权重的一部分，这叫张量并行。判断通信时先问：**两个局部结果准备填进同一个格子，还是两个不同的格子？**

### 输出有两个位置，就先留住两个位置

<form class="rag-reel" id="column-seam" tabindex="-1" aria-labelledby="column-seam-title">
<div class="rag-toolbar">
<strong id="column-seam-title">第一层：两张卡算出的数该放在哪里？</strong>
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
<figure class="diagram" id="column-seam-full" title="第一层：两张卡算出的数该放在哪里？"><img src="assets/diagrams/column-seam.svg" width="480" height="374" alt="青色列负责特征 0，橙色列负责特征 1。两边都要看到完整的输入 1、2。预测一下，哪些数能在本地算完？" /></figure>
<p><strong>看切口穿过哪一条轴</strong>青色列负责特征 0，橙色列负责特征 1。两边都要看到完整的输入 1、2。预测一下，哪些数能在本地算完？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="column-seam-1" title="1 / 4　同一份输入送到两边"><img src="assets/diagrams/column-seam-1.svg" width="480" height="374" alt="拆的是权重的列，不是把输入 1 给左边、2 给右边。每一列的乘法都要用到这两个数。" /></figure>
<p><strong>同一份输入送到两边</strong>拆的是权重的列，不是把输入 1 给左边、2 给右边。每一列的乘法都要用到这两个数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="column-seam-2" title="2 / 4　分别算，不先通信"><img src="assets/diagrams/column-seam-2.svg" width="480" height="374" alt="左边得到 3 ＋ 8，右边得到 5 ＋ 12。逐个数做 ReLU 仍是 11 和 17，暂时不需要凑齐另一列。" /></figure>
<p><strong>分别算，不先通信</strong>左边得到 3 ＋ 8，右边得到 5 ＋ 12。逐个数做 ReLU 仍是 11 和 17，暂时不需要凑齐另一列。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="column-seam-3" title="3 / 4　按列号拼回去"><img src="assets/diagrams/column-seam-3.svg" width="480" height="374" alt="两人都要用整排时，收齐两片并横接。第 0 格是 11，第 1 格是 17。先到的那一片不能抢第 0 格。" /></figure>
<p><strong>按列号拼回去</strong>两人都要用整排时，收齐两片并横接。第 0 格是 11，第 1 格是 17。先到的那一片不能抢第 0 格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="column-seam-4" title="4 / 4　错用加法，就少了一个坐标"><img src="assets/diagrams/column-seam-4.svg" width="480" height="374" alt="如果只留下 28，就分不清 11、17 和 17、11。下一层对两列一个加、一个扣，不可能只靠总数答对。" /></figure>
<p><strong>错用加法，就少了一个坐标</strong>如果只留下 28，就分不清 11、17 和 17、11。下一层对两列一个加、一个扣，不可能只靠总数答对。</p>
</div>
</div>
</form>

不信就交换两列。`[11,17]` 送给第二层，偏移前是 −29；`[17,11]` 送进去却是 1。两者相加都得 28，信息一旦丢掉，后面没法猜回来。

课堂采用的是一层做完就[收齐激活、再沿特征轴拼接](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=cat)。这叫列切分，约定输入在左、权重在右。GELU 和 ReLU 都只看一个数，能在片内做。若要用整行特征算均方根再归一化，每张卡只知道一部分平方和，便不能各自按自己的分母去除。[收齐了，形状为什么还不对？](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=feature-axis)

### 两路要填同一个位置，才该相加

第二层本来就只输出一个数。让左边保留 11 和系数 2，右边保留 17 和系数 −3。这样第一层的两列可以暂不收齐。各自乘完，给出的不是两个特征，而是**同一份预测的两笔贡献**。

<form class="rag-reel" id="row-sum" tabindex="-1" aria-labelledby="row-sum-title">
<div class="rag-toolbar">
<strong id="row-sum-title">第二层：两笔贡献何时能过零点？</strong>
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
<figure class="diagram" id="row-sum-full" title="第二层：两笔贡献何时能过零点？"><img src="assets/diagrams/row-sum.svg" width="480" height="374" alt="一把水平尺标出 0。青色向右加 22，橙色向左减 51，落点在零的左边。偏移量暂时不计入。" /></figure>
<p><strong>先找负号</strong>一把水平尺标出 0。青色向右加 22，橙色向左减 51，落点在零的左边。偏移量暂时不计入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="row-sum-1" title="1 / 4　先看到青色的 22"><img src="assets/diagrams/row-sum-1.svg" width="480" height="374" alt="11 乘 2 只是一笔局部贡献。它是正数，却不能断言总结果为正。" /></figure>
<p><strong>先看到青色的 22</strong>11 乘 2 只是一笔局部贡献。它是正数，却不能断言总结果为正。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="row-sum-2" title="2 / 4　把另一张卡的贡献接上"><img src="assets/diagrams/row-sum-2.svg" width="480" height="374" alt="17 乘 −3 是 −51。从 22 向左退 51，越过零点，停在 −29。两人都要这个答案时可以求和并复制。" /></figure>
<p><strong>把另一张卡的贡献接上</strong>17 乘 −3 是 −51。从 22 向左退 51，越过零点，停在 −29。两人都要这个答案时可以求和并复制。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="row-sum-3" title="3 / 4　假如要加一道 ReLU"><img src="assets/diagrams/row-sum-3.svg" width="480" height="374" alt="这次故意改变网络，在加偏移前加一道只留正数的门。对合计值 −29 用门，得到 0。" /></figure>
<p><strong>假如要加一道 ReLU</strong>这次故意改变网络，在加偏移前加一道只留正数的门。对合计值 −29 用门，得到 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="row-sum-4" title="4 / 4　把门提前，结果反了"><img src="assets/diagrams/row-sum-4.svg" width="480" height="374" alt="本地先过门会保住 22，却抹掉 −51。最后相加成了 22。门的位置变了，算的已是另一个函数。" /></figure>
<p><strong>把门提前，结果反了</strong>本地先过门会保住 22，却抹掉 −51。最后相加成了 22。门的位置变了，算的已是另一个函数。</p>
</div>
</div>
</form>

这里切开的是第二层权重的**行**，也是乘法中要逐项乘完再加起来的那条轴，常叫收缩轴。主例没有在这里加门，仍然要把 −29 加一次 b 得 −19。若两边各先加一次 10，再求和，就会变成 −9。

<details><summary>把一行换成许多行，列切、行切的等式怎样读？</summary>

$M$ 是摊平后的词元数，$h$ 是输入宽度，$k$ 是输出宽度，$R$ 是参与这次张量并行的进程数。先看能均分的情形。输入 $X$ 的形状是 $M\times h$，权重 $W$ 是 $h\times k$。

列切时，把权重左右分成宽 $k/R$ 的条带。中括号里的空格表示横向拼接：

$$
W=[W_0\ \cdots\ W_{R-1}],\quad XW=[XW_0\ \cdots\ XW_{R-1}].
$$

行切时，每个人拿 $W$ 的一组行和 $X$ 对应的列。每项都是 $M\times k$，但每项都缺了别人的乘积：

$$
X=[X_0\ \cdots\ X_{R-1}],\quad
W=\begin{bmatrix}W_0\\\vdots\\W_{R-1}\end{bmatrix},\qquad XW=\sum_{r=0}^{R-1}X_rW_r.
$$

完整结果要复制到每个消费者时用 SUM all-reduce；若后续只需各持结果的一片，考虑 [SUM reduce-scatter](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=keep-half)。能这样改取决于下一步要的布局。一般 $\phi(a+b)\ne\phi(a)+\phi(b)$；最小反例取 2、−3，先加后 ReLU 得 0，先 ReLU 再加得 2。

</details>

## 4. 回传时，刚才拼在一起的两列还要相加吗？

回到上排一个词元，目标 −20，预测 −19。只看它自己的损失，还没除全批的 8。预测端传回的信号是 1。现在不仅要知道 b 怎么改，还想知道**输入的两个数各改一点，会怎样影响损失**。

<form class="rag-reel" id="back-edge" tabindex="-1" aria-labelledby="back-edge-title">
<div class="rag-toolbar">
<strong id="back-edge-title">反过来走：同一输入被用了两次</strong>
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
<figure class="diagram" id="back-edge-full" title="反过来走：同一输入被用了两次"><img src="assets/diagrams/back-edge.svg" width="480" height="374" alt="从下游传回的 1 经过第二层分成 2 和 −3。两张卡各管一列权重，但两列都读过同一个输入。" /></figure>
<p><strong>朝着输入走，别朝着权重走</strong>从下游传回的 1 经过第二层分成 2 和 −3。两张卡各管一列权重，但两列都读过同一个输入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="back-edge-1" title="1 / 4　先分到两列"><img src="assets/diagrams/back-edge-1.svg" width="480" height="374" alt="第二层给 11 的系数是 2，给 17 的系数是 −3。第一层的两个值都大于零，ReLU 在这里不截断信号。" /></figure>
<p><strong>先分到两列</strong>第二层给 11 的系数是 2，给 17 的系数是 −3。第一层的两个值都大于零，ReLU 在这里不截断信号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="back-edge-2" title="2 / 4　左列回一份"><img src="assets/diagrams/back-edge-2.svg" width="480" height="374" alt="用左列的 3、4 分别乘 2，向输入的两个位置交回 6、8。这还不是完整的输入梯度。" /></figure>
<p><strong>左列回一份</strong>用左列的 3、4 分别乘 2，向输入的两个位置交回 6、8。这还不是完整的输入梯度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="back-edge-3" title="3 / 4　右列也回一份"><img src="assets/diagrams/back-edge-3.svg" width="480" height="374" alt="用右列的 5、6 分别乘 −3，得到 −15、−18。两条路都指向输入 0 和输入 1，不可拼成四个位置。" /></figure>
<p><strong>右列也回一份</strong>用右列的 5、6 分别乘 −3，得到 −15、−18。两条路都指向输入 0 和输入 1，不可拼成四个位置。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="back-edge-4" title="4 / 4　在共用的输入处相加"><img src="assets/diagrams/back-edge-4.svg" width="480" height="374" alt="第一个位置得 6 − 15，即 −9；第二个得 8 − 18，即 −10。权重却是两列各有各的坐标，不要把两列权重梯度也混作一列。" /></figure>
<p><strong>在共用的输入处相加</strong>第一个位置得 6 − 15，即 −9；第二个得 8 − 18，即 −10。权重却是两列各有各的坐标，不要把两列权重梯度也混作一列。</p>
</div>
</div>
</form>

用一个局部扰动自查：输入的第一个数加 0.01，预测会增加 0.06 再减少 0.15，净变 −0.09。在误差原来是 1 的地方，损失的一阶改变量就是 −0.09，和图里的 −9 对得上。注意这是**一阶近似**，平方损失的精确改变量还多一个 0.00405。

<details><summary>为什么收集的反向会是归约再分片？什么情况下会多算一倍？</summary>

列切时，设 $G_r$ 是分到局部输出的上游信号，已包含激活函数的局部导数。两种求导的结果分别是

$$
\nabla_{W_r}\mathcal L=X^\top G_r,\qquad
\nabla_X\mathcal L=\sum_r G_r W_r^\top.
$$

主例两列权重的梯度为 $[2,4]^\top$ 和 $[-3,-6]^\top$。它们留在不同列。上图相加的是对同一输入的贡献，不是把这两个权重梯度相加。

再单看一次 all-gather。原片 $x_j$ 被送给每个消费者 $r$，消费者分别向它传回 $g_{r,j}$。每个所有者 $j$ 要收的是 $\sum_r g_{r,j}$。把所有消费者的梯度按列相加、各所有者只拿回自己的一片，就是 SUM reduce-scatter。反过来，SUM reduce-scatter 的线性伴随是 all-gather；若前向还除过组大小，反向也带这个比例。

前提是这些真是应当加起来的贡献。若两个 TP 副本只是重复计算同一份逻辑损失，两个 1 都算进去就变成了 2。先声明损失归谁、重复项怎样缩放。低层通信把数交到另一进程，不保证任意接口都会替你建立这条反向边。原讲[67:58–69:38 的追问](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=cat)讨论了责任边界，没有演示 TP 后向。

</details>

## 5. 切在层与层之间，两张卡能同时忙吗？

这一次让第一张卡包办第一层，第二张卡包办第二层。沿深度分层叫流水线并行。第一张卡把 `[11,17]` 这样的**中间激活**交给第二张。反向时，第二张交还对这份激活的梯度，例如刚才的 `[2,−3]`；它自己那层权重的梯度仍留在第二张。

若整批一起走，第一张忙四拍，第二张空等四拍；再反过来。现在把八个真实词元重新排成 A、B、C、D 四个微批，每批两个。假定每个阶段处理每批都花一拍，交接先算作瞬时。**同样八份工作，需要八拍吗？**

<form class="rag-reel" id="micro-line" tabindex="-1" aria-labelledby="micro-line-title">
<div class="rag-toolbar">
<strong id="micro-line-title">四个微批穿过两层</strong>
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
<figure class="diagram" id="micro-line-full" title="四个微批穿过两层"><img src="assets/diagrams/micro-line.svg" width="480" height="374" alt="每一列是一拍，每一行是一张卡。相同字母沿右下方走。空白是还没排到的工作，斜纹是这轮确定空等的时间。" /></figure>
<p><strong>沿列看谁同时忙</strong>每一列是一拍，每一行是一张卡。相同字母沿右下方走。空白是还没排到的工作，斜纹是这轮确定空等的时间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="micro-line-1" title="1 / 5　第 1 拍，先填第一段"><img src="assets/diagrams/micro-line-1.svg" width="480" height="374" alt="A 先算第一层。第二层拿不到 A 的两个特征，只能等。这格空当叫气泡。" /></figure>
<p><strong>第 1 拍，先填第一段</strong>A 先算第一层。第二层拿不到 A 的两个特征，只能等。这格空当叫气泡。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="micro-line-2" title="2 / 5　第 2 拍，终于能并排做"><img src="assets/diagrams/micro-line-2.svg" width="480" height="374" alt="R0 在做 B，R1 在做 A。它们不是同时处理同一个微批，而是走两条不同的依赖链。" /></figure>
<p><strong>第 2 拍，终于能并排做</strong>R0 在做 B，R1 在做 A。它们不是同时处理同一个微批，而是走两条不同的依赖链。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="micro-line-3" title="3 / 5　第 3 拍，A 已经出去了"><img src="assets/diagrams/micro-line-3.svg" width="480" height="374" alt="R0 做 C，R1 做 B。B 只能吃上一拍算出的 B，不能因为 C 先到就换一个标签。" /></figure>
<p><strong>第 3 拍，A 已经出去了</strong>R0 做 C，R1 做 B。B 只能吃上一拍算出的 B，不能因为 C 先到就换一个标签。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="micro-line-4" title="4 / 5　第 4 拍，上游最后一次开工"><img src="assets/diagrams/micro-line-4.svg" width="480" height="374" alt="R0 做 D，R1 做 C。八个词元都经过第一层了，第二层仍然少最后一批。" /></figure>
<p><strong>第 4 拍，上游最后一次开工</strong>R0 做 D，R1 做 C。八个词元都经过第一层了，第二层仍然少最后一批。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="micro-line-5" title="5 / 5　第 5 拍，等最后一份出站"><img src="assets/diagrams/micro-line-5.svg" width="480" height="374" alt="R1 做完 D。两行一共十格，八格有工作，首尾各空一格。此处只排了理想前向，还没算反向和通信。" /></figure>
<p><strong>第 5 拍，等最后一份出站</strong>R1 做完 D。两行一共十格，八格有工作，首尾各空一格。此处只排了理想前向，还没算反向和通信。</p>
</div>
</div>
</form>

**分层解决放哪，调度解决何时算。** 这次理想前向从 8 拍降到 5 拍，不能由此推出实际训练速度。长短不均、发消息的固定开销、缓冲不足都可能吃掉好处。[原讲分层与四次发送](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=handoff)用的是 128 行、每个微批 32 行；只展示前向，没有完整的流水反传与重叠。

<details><summary>为什么发出第一个微批后不能马上更新第一层？</summary>

A 的反向要用与它前向匹配的参数和中间结果；B、C、D 也应属于约定好的同一次更新。若发完 A 就改权重，后续微批会在另一个模型上求梯度。异步发送又可能尚在读那块激活，不能先拿同一块内存去装 B。调度必须知道每份数据属于哪个微批、哪个参数版本、哪些读者已经结束。

把视角移到数据并行，提前发送**已经就绪的一组梯度**是允许的；提前用未收齐的梯度更新则是另一回事。反向拆分、流水调度和状态分片见[第 8 讲](#/c/stanford-cs336-2026/lec/lec08?v=notes)。

</details>

## 6. 总字节没变，怎么反而慢了？

继续用这八个词元。每个过边界的激活有两个数，每个数按 4 字节计。只看前向，这条边要送 8 × 2 × 4 = **64 字节**。想象一条小链路：每发一条消息先花 1 微秒，再以每微秒 16 字节传载荷。同一条链路一次只能处理一条消息。

<form class="rag-reel" id="link-budget" tabindex="-1" aria-labelledby="link-budget-title">
<div class="rag-toolbar">
<strong id="link-budget-title">同样 64 字节，发一次还是四次？</strong>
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
<figure class="diagram" id="link-budget-full" title="同样 64 字节，发一次还是四次？"><img src="assets/diagrams/link-budget.svg" width="480" height="374" alt="灰块是每次启动，彩块是实际载荷。下行很早就能交付第一份，但最后一份未必更早。" /></figure>
<p><strong>比较两行占住链路的长度</strong>灰块是每次启动，彩块是实际载荷。下行很早就能交付第一份，但最后一份未必更早。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="link-budget-1" title="1 / 4　先发整批"><img src="assets/diagrams/link-budget-1.svg" width="480" height="374" alt="启动一次，传四个 16 字节块，一共 5 微秒。若接收方要等整条消息，前面四个时刻都用不上它。" /></figure>
<p><strong>先发整批</strong>启动一次，传四个 16 字节块，一共 5 微秒。若接收方要等整条消息，前面四个时刻都用不上它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="link-budget-2" title="2 / 4　单发第一份"><img src="assets/diagrams/link-budget-2.svg" width="480" height="374" alt="A 只要一次启动和一次传输，2 微秒就能交付。下游可以更早开始工作。" /></figure>
<p><strong>单发第一份</strong>A 只要一次启动和一次传输，2 微秒就能交付。下游可以更早开始工作。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="link-budget-3" title="3 / 4　B、C、D 也要各自启动"><img src="assets/diagrams/link-budget-3.svg" width="480" height="374" alt="四条消息仍共 64 字节，可灰色启动块从一块变四块。单看链路忙的总时间变成 8 微秒。" /></figure>
<p><strong>B、C、D 也要各自启动</strong>四条消息仍共 64 字节，可灰色启动块从一块变四块。单看链路忙的总时间变成 8 微秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="link-budget-4" title="4 / 4　现在换一条启动更慢的路"><img src="assets/diagrams/link-budget-4.svg" width="480" height="374" alt="每次启动变成 3 微秒，传输速度不变。整批要 7 微秒，四条各用 4 微秒，共 16 微秒。把每层都要走的路放远，代价会反复出现。" /></figure>
<p><strong>现在换一条启动更慢的路</strong>每次启动变成 3 微秒，传输速度不变。整批要 7 微秒，四条各用 4 微秒，共 16 微秒。把每层都要走的路放远，代价会反复出现。</p>
</div>
</div>
</form>

图只算链路工作，假设各块都可供发送，不是把这几微秒生硬加到上一幅的“拍”上。要估总时长，还得画出什么时候有数据可发、下游何时真的需要它，只有没被其他工作盖住的部分才会延长关键路径。

- 每层都收齐宽度的张量并行，下一层很快就会用，先考虑把它放在高速互连域内。换成列、行相配，还能少收一次中间激活。
- 流水线只在阶段边界交接，可能容忍更慢的路，但不能免掉微批气泡和启动开销。数据并行的梯度若能早发，有机会盖在其他层反向下面；最后一桶仍可能拖尾。
- 模型放得下也别只看总卡数。固定每卡批量不断加卡，全局批量会一起长；超过有用范围后，更多样本未必能等比例减少训练步数。参数、梯度、优化器状态或激活放不下时，则先找究竟谁占空间。

[原讲 23:14–26:18 的互连层次](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=fabric)和[76:10 后的选择](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=choices)解释了为什么“张量并行最多八张卡”不是定律。对于同一个中间值，重算、留在本地、交给别处保管再搬回来，是三种不同的代价。

## 7. 计时器显示最久的，是最慢的卡吗？

给同一对进程各发一只表。为看清等待，把它们先放到同一条假想的毫秒时间轴上。R0 在 0 开表，独立工作 3 毫秒；R1 在 1 开表，独立工作 6 毫秒。两边做完才进结束屏障，最后一位到齐后，再花 1 毫秒一起放行。谁报的时间长？

<form class="rag-reel" id="tail-time" tabindex="-1" aria-labelledby="tail-time-title">
<div class="rag-toolbar">
<strong id="tail-time-title">两个起点，碰到同一个终点</strong>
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
<figure class="diagram" id="tail-time-full" title="两个起点，碰到同一个终点"><img src="assets/diagrams/tail-time.svg" width="480" height="374" alt="彩块是本地任务，斜纹是先到的人等同伴，紫块是共同放行。这里特意把本地工作设为独立任务，不把它们误画成一次必须协同完成的集合操作。" /></figure>
<p><strong>沿上、下两行分别读表</strong>彩块是本地任务，斜纹是先到的人等同伴，紫块是共同放行。这里特意把本地工作设为独立任务，不把它们误画成一次必须协同完成的集合操作。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-time-1" title="1 / 4　两只表没有同时启动"><img src="assets/diagrams/tail-time-1.svg" width="480" height="374" alt="上行从 0 开始，下行从 1 开始。各人只知道自己的时间差，除非另做校准，不能拿两台机器的绝对钟面相减。" /></figure>
<p><strong>两只表没有同时启动</strong>上行从 0 开始，下行从 1 开始。各人只知道自己的时间差，除非另做校准，不能拿两台机器的绝对钟面相减。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-time-2" title="2 / 4　R0 在 3 就做完"><img src="assets/diagrams/tail-time-2.svg" width="480" height="374" alt="下行要到 7。若结束条件是各自完成，任务时间分别是 3 和 6 毫秒。" /></figure>
<p><strong>R0 在 3 就做完</strong>下行要到 7。若结束条件是各自完成，任务时间分别是 3 和 6 毫秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-time-3" title="3 / 4　先到的多等了四毫秒"><img src="assets/diagrams/tail-time-3.svg" width="480" height="374" alt="上行从 3 等到 7，再和下行一起走过放行的 1 毫秒。等得久不表示这张卡算得慢。" /></figure>
<p><strong>先到的多等了四毫秒</strong>上行从 3 等到 7，再和下行一起走过放行的 1 毫秒。等得久不表示这张卡算得慢。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-time-4" title="4 / 4　在 8 同时停表"><img src="assets/diagrams/tail-time-4.svg" width="480" height="374" alt="R0 报 8，R1 报 7。长读数竟来自先做完本地工作的 R0。平均数 7.5、最大值 8、本地最慢 6 回答了三个问题。" /></figure>
<p><strong>在 8 同时停表</strong>R0 报 8，R1 报 7。长读数竟来自先做完本地工作的 R0。平均数 7.5、最大值 8、本地最慢 6 回答了三个问题。</p>
</div>
</div>
</form>

所以要先写下计时区间。只量 Python 调用返回，可能只量到入队；等设备，并不能说明别的进程走到了哪一行；把结束屏障放进区间，又把等待同伴的时间算了进去。多次试验时，保留各轮各 rank 的分布，区分单轮落后者、跨轮长尾和平均吞吐。

课堂 [47:14–48:30 的两次等待](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=stopwatch)把屏障也算进时间；[53:20–55:08 的问答](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=rs-rate)没有给出通用换序规则。具体等待谁，见[三种终点](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=three-waits)。

## 8. 先对齐分子，才有资格比较带宽

回到原讲的**四卡**计时例子。两次都写“约一亿个元素”，看起来 reduce-scatter 少做了后半段，应该少搬一半。先遮住耗时，找一找这个“一亿”写的是一整块，还是一行。

<form class="rag-reel" id="byte-scale" tabindex="-1" aria-labelledby="byte-scale-title">
<div class="rag-toolbar">
<strong id="byte-scale-title">同一个行长，两种完整输入</strong>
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
<figure class="diagram" id="byte-scale-full" title="同一个行长，两种完整输入"><img src="assets/diagrams/byte-scale.svg" width="480" height="374" alt="先数每人拿到多少输入，再数折算到每人的传输量。不是数网线上实际出现了多少个包。" /></figure>
<p><strong>一小格代表 100 MiB</strong>先数每人拿到多少输入，再数折算到每人的传输量。不是数网线上实际出现了多少个包。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="byte-scale-1" title="1 / 4　先算一行的大小"><img src="assets/diagrams/byte-scale-1.svg" width="480" height="374" alt="一行有 100 × 1,024² 个元素，若每个 4 字节，就是 400 MiB。all-reduce 的每卡输入正好一行。" /></figure>
<p><strong>先算一行的大小</strong>一行有 100 × 1,024² 个元素，若每个 4 字节，就是 400 MiB。all-reduce 的每卡输入正好一行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="byte-scale-2" title="2 / 4　四人求和还要人人拿全"><img src="assets/diagrams/byte-scale-2.svg" width="480" height="374" alt="按点对点模型，合并折算为三小格，分发再折算三小格。每卡合计六格，600 MiB。" /></figure>
<p><strong>四人求和还要人人拿全</strong>按点对点模型，合并折算为三小格，分发再折算三小格。每卡合计六格，600 MiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="byte-scale-3" title="3 / 4　把另一段输入展开"><img src="assets/diagrams/byte-scale-3.svg" width="480" height="374" alt="reduce-scatter 每卡有四行输入，共 1,600 MiB。虽只计合并，四行各取四分之三，合计十二格，1,200 MiB。" /></figure>
<p><strong>把另一段输入展开</strong>reduce-scatter 每卡有四行输入，共 1,600 MiB。虽只计合并，四行各取四分之三，合计十二格，1,200 MiB。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="byte-scale-4" title="4 / 4　真的把完整输入对齐"><img src="assets/diagrams/byte-scale-4.svg" width="480" height="374" alt="若第二段也只有 400 MiB，折算后就是 300 MiB，才是上一种的半数。相同比例的耗时还得另加速率相近、固定开销很小等假设。" /></figure>
<p><strong>真的把完整输入对齐</strong>若第二段也只有 400 MiB，折算后就是 300 MiB，才是上一种的半数。相同比例的耗时还得另加速率相近、固定开销很小等假设。</p>
</div>
</div>
</form>

这里的带宽要说清口径。拿全量字节数除以时间，是算法带宽。按参与人数和操作类型再乘一个系数，是 nccl-tests 的总线带宽口径。它便于比较，**不是物理链路计数器**。把每秒字节除以 $10^9$ 才是 GB/s，除以 $1024^3$ 是 GiB/s。[课堂打印出来的标签和除数不一致](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=bytes)。

<details><summary>用同一份 rank 0 输出核算两种单位，为什么反推时差一点？</summary>

令 $S$ 是完整数组的字节数，$R$ 是组大小，$t$ 是秒。对 all-reduce，$S$ 取单人输入；对 reduce-scatter 也取单人完整输入；对 all-gather 取单人最终完整输出。按点对点归一化模型：

$$
\begin{aligned}
b_{\rm alg}&=S/t,\\
b_{\rm AR}&=\frac{2(R-1)}{R}\frac S t,\\
b_{\rm RS}=b_{\rm AG}&=\frac{R-1}{R}\frac S t\quad\text{（相同的 } S,t\text{）}.
\end{aligned}
$$

前面的 2 是归并与分发两份代价。一次发送在另一头收到，不要又把两端重复加进去。系数趋近常数，不会让分母里的实测时间脱离卡数、拓扑、拥堵和消息大小。环和树如何组织这些传输见[集合通信算法专题](#/c/stanford-cs336-2026/lec/ext07?v=notes)。

以放大图里的 600 MiB 算，若用显示值 1.60 ms，$600/1024/0.00160\approx366.21$ GiB/s，约 393.22 GB/s。另一个是 $1200/1024/0.00261\approx449.0$ GiB/s，而原输出显示 450。时间先舍入到百分之一毫秒，带宽却由舍入前的时间另算并取整；例如 2.606 ms 也会显示 2.61 ms，反算约 449.68 GiB/s，取整是 450。这说明两种显示可以相容，并非断定原始时间就是 2.606 ms。

</details>

<details><summary>读这份教学程序，哪些前提不能原样带到下一次实验？</summary>

- [讲义的两条路径](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=spawn)不同。单步时 rank 0 走分布式空操作，不能据此证明四卡通信成功；CPU/Gloo 的能力和性能也不能代替 CUDA/NCCL。PyTorch 2.9 文档里 AVG 限 NCCL 2.10 及以上。
- DP 默认只做一步，循环中没有清理旧梯度。若直接改成多步，旧贡献会留在下一步。初始化辅助函数每次重设同一随机种子，相同形状的块可能重复；不能证明它们等同于一份参考矩阵的不同切片。
- 示范用固定本机地址、端口、整除断言、集中造数据，计时中还有设备绑定的前提。若在不同设备或流上工作，先看[究竟等到了谁](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=wait-edge)。
- 列 TP 和 PP 只走前向。FSDP 虽也把状态分片，每个数据 rank 可以在需要时临时取得完整单元再算；TP 则是多人合作做同一个层。不要把二者的本地矩阵乘画成一样。参见[第 8 讲资料](#/c/stanford-cs336-2026/lec/lec08?v=materials)。

</details>

## 9. 换一个条件，试着找第一处错误

<details><summary>一张卡剩 1 个词元，另一张剩 3 个，局部均值变成 4 和 0。目标还是每词元同权，应该拿多少？</summary>

$(1\times4+3\times0)/4=1$，不是 2。若仍用 0.2 的学习率从 10 出发，普通梯度下降会到 9.8。先检查分母，别急着换通信库。[重排八票](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)。

</details>

<details><summary>两边都收到了 11 和 17，第二层却算出 1 而不是 −29，先查哪一项？</summary>

看是不是拼成了 `[17,11]`，或分片到权重列的对应关系倒了。若只检查“大家收到了一样的张量”，抓不到这个错误。继续试[第一维和特征维的差别](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=feature-axis)。

</details>

<details><summary>把八个词元改成两个微批，仍是两段、每份工作量也跟着变，前向要几拍？</summary>

规定原先两个词元花一拍，处理四个就花两拍。A 在第一段占 2 拍，两段并行各做一份占 2 拍，最后 B 在第二段再占 2 拍，共 6 拍。不能把四词元的新微批仍算一拍来宣称更快。若交接慢，少发两条消息也可能值得。[对照四批排法](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=micro-line)。

</details>

<details><summary>异步发送一返回就把同一块内存填成下一批，可以吗？每个进程都到屏障呢？</summary>

都不能仅凭这一点认定安全。等的应是这块内存最后一次读写和相应消费者；组内集合调用还要一一匹配。若不同进程发起操作顺序错了，同样长的两份数据甚至可能被错加而不报错。[把桶顺序换一下](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=slot-order)。

</details>

## 按问题回到课堂

时间来自字幕主题起点，取整到秒；链接指向对应事件或紧邻问答的读图处。开头 00:00–00:05、结尾 80:57–81:02 为不完整秒的概略表示。精确首尾、65 处超过两秒的内部空隙和疑词在译稿末尾，空隙不是已确认静音。

| 讲述区间 | 直接回看 |
| --- | --- |
| 00:05–04:18 | [上周的慢显存怎么成了快内存？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=node) |
| 04:18–05:50 | [单步和运行输出为什么分开？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=two-runs) |
| 05:50–08:16 | [谁算一个参与者？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=rank) |
| 08:16–12:32 | [复制、切分、拼接和归约；NumPy 问答](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=broadcast) |
| 12:32–16:48 | [列和先分后合](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=reduce-scatter) |
| 16:48–21:53 | [按目的地转置、负载、指定接收者与接口问答](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=transpose) |
| 21:53–26:18 | [普通电脑、交换域和跨机路径](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=classic) |
| 26:18–31:04 | [RDMA、RoCE 与 NCCL](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=rdma) |
| 31:04–36:13 | [机柜、互连、优化、第九张卡与 TPU 问答](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=nccl) |
| 36:13–40:01 | [启动、地址和屏障](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=worker) |
| 40:01–42:19 | [打印顺序、原地求和与 rank 问答](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=in-place) |
| 42:19–46:38 | [两个缓冲、异步追问、再收齐](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=empty) |
| 46:38–49:10 | [预热和计时边界](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=warm) |
| 49:10–53:20 | [归一化与两个不同的载荷](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=bytes) |
| 53:20–55:08 | [设备同步和屏障谁先？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=rs-rate) |
| 55:08–59:15 | [按行分给四人](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=dp) |
| 59:15–62:59 | [先平均什么；整除与模型替换](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=grad) |
| 62:59–67:08 | [按列分、分配列表、拼回激活](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=tp) |
| 67:08–69:38 | [对偶和自动求导追问](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=cat) |
| 69:38–74:23 | [按层分、微批次、接收与发送](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=pp) |
| 74:23–78:03 | [重叠、混合并行和硬件选择](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=other) |
| 78:03–80:57 | [编译器分片；重算、本地留存或跨卡搬运](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=compiler) |

## 来源与继续阅读

- Percy Liang，Stanford CS336 Spring 2026，第 7 讲 *Parallelism*，4 月 20 日。[斯坦福交互讲义](https://cs336.stanford.edu/lectures/?trace=lecture_07)与[固定源码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_07.py)，学期后快照。数值校读取[配套运行输出](https://cs336.stanford.edu/lectures/var/traces/lecture_07_stdout.txt)，不当作本站实测。
- NVIDIA，[Performance reported by NCCL tests](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md)，Time、Algorithm bandwidth、Bus bandwidth 中的 AllReduce、ReduceScatter、AllGather；PyTorch 2.9，[Distributed communication package](https://docs.pytorch.org/docs/2.9/distributed.html) 的集合通信、同步与 `ReduceOp`。具体形状、版本限定、DDP 和异步顺序集中在[本讲的编者补充阅读](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=sum-shared)。
- 两层小模型、两张卡八个词元、扰动和计时轴均为编者算例。原课没有实现 TP、PP 后向，本文只讨论数学依赖。测量方法见[性能分析](#/c/stanford-cs336-2026/lec/ext06?v=notes)，混合专家的模型动机见[第 4 讲](#/c/stanford-cs336-2026/lec/lec04?v=notes)，路由和容量见[专家并行专题](#/c/stanford-cs336-2026/lec/ext09?v=notes)。
