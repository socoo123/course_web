---
title: 同一组答卷，两份 GRPO 公式 · DeepSeekMath 与 DeepSeek-R1 精读
source: Zhihong Shao 等，DeepSeekMath；DeepSeek-AI，DeepSeek-R1。两篇均为编者选定的核心节与延伸阅读。
source_version: arXiv 2402.03300v3（2024-04-27）；2501.12948v2（2026-01-04，86 页）
license: 两篇论文均为 arXiv 非独占分发许可。自主中文精读、编者推导与重绘，不是论文译本。
status: 核心范围与选读页码见文末。表格保留原评测口径，演算和反例不代表复现实验。
---

# 两份 GRPO 公式，三种不同的“做得更好”

两份答卷，一份写了 2 格，一份写了 6 格。老师给短卷的每一格打 4 分，给长卷的每一格打 2 分。现在问：**两份平均多少分？**

说 3 的人，让每张卷子投一票。说 2.5 的人，让每个格子投一票。两人没有算错，分歧在谁有一票。DeepSeekMath 的目标把两道除法写在式子里；DeepSeek-R1 的展示式连所比较的概率单位都变了。[直接对看两行原式的粒度。](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)

再往下，看到“成绩变好”也要问单位：是同一题的一次尝试更常答对，还是多试几次能碰到新的正确答案？是同一组权重接着练，还是换一个基座去学别人生成的解答？这些问题决定了两篇报告各自能证明什么。

## 1. DeepSeekMath 图 4：去掉了谁，代价移到了哪里？

把答案遮住，只给你看开头两行。你能预测写到最后会得几分吗？哪怕这两行很像正确的开头，模型后面也可能算错；开头走错了，后面还可能自己纠正。这就是给每个前缀训练一个估值器的困难，尤其当判卷器只在最后给一次分时。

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

<form class="rag-reel" id="critic-switch" tabindex="-1" aria-labelledby="critic-switch-title">
<div class="rag-toolbar">
<strong id="critic-switch-title">把估值器拔掉，哪两条线还得留下？</strong>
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
<figure class="diagram" id="critic-switch-full" title="上下两排解决同一个问题"><img src="assets/papers/critic-switch.svg" width="480" height="400" alt="上排用前缀估值，下排用同题的多次作答。追踪紫色的偏离项：在两个方案里，它加入的位置不一样。" /></figure>
<p><strong>上下两排解决同一个问题</strong>上排用前缀估值，下排用同题的多次作答。追踪紫色的偏离项：在两个方案里，它加入的位置不一样。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="critic-switch-1" title="1 / 4　在每个前缀预测"><img src="assets/papers/critic-switch-1.svg" width="480" height="400" alt="上排只有一条轨迹。价值模型要根据已经写出的部分预测剩余回报。它和负责生成的策略都要训练。" /></figure>
<p><strong>在每个前缀预测</strong>上排只有一条轨迹。价值模型要根据已经写出的部分预测剩余回报。它和负责生成的策略都要训练。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="critic-switch-2" title="2 / 4　先改奖励，再估优势"><img src="assets/papers/critic-switch-2.svg" width="480" height="400" alt="按 Math 式（2），逐词的偏离代价先并入奖励，再和估值一起送往 GAE。因此改了代价也会改变优势。" /></figure>
<p><strong>先改奖励，再估优势</strong>按 Math 式（2），逐词的偏离代价先并入奖励，再和估值一起送往 GAE。因此改了代价也会改变优势。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="critic-switch-3" title="3 / 4　换成同题多答"><img src="assets/papers/critic-switch-3.svg" width="480" height="400" alt="下排把同一道题展开为一组，分别评分，用同伴的分数作比较。独立价值模型消失了，采样和评分没有消失。" /></figure>
<p><strong>换成同题多答</strong>下排把同一道题展开为一组，分别评分，用同伴的分数作比较。独立价值模型消失了，采样和评分没有消失。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="critic-switch-4" title="4 / 4　把正则移到另一条路"><img src="assets/papers/critic-switch-4.svg" width="480" height="400" alt="下排的参考偏离项直接进入目标，不先改组分数。比较线来自同题，给分者与参照模型仍有各自的工作。" /></figure>
<p><strong>把正则移到另一条路</strong>下排的参考偏离项直接进入目标，不先改组分数。比较线来自同题，给分者与参照模型仍有各自的工作。</p>
</div>
</div>
</form>

按 Math v3 §4.1.1，PPO 的价值网络常与策略同量级，省去它确实能省显存和计算。可是**没有价值模型不等于没有比较基准**，更不代表没有奖励模型、没有冻结的参考或只用生成一条答案。Math 这套训练仍要专门打分，每题还要并行探索许多次。

<details><summary>式（1）与式（2）：为什么给奖励减一项，不等于最后再减一项？</summary>

记题目为 $q$，生成答案 $o$，第 $t$ 个动作前的状态为 $h_t=(q,o_{<t})$。在同一个状态上，$\pi_\theta$ 是当前策略，$\pi_{\rm old}$ 给出采样时的概率，$\pi_{\rm ref}$ 是冻结的参照。令 $\rho_t=\pi_\theta(o_t\mid h_t)/\pi_{\rm old}(o_t\mid h_t)$。用下面的简写表示两路取小：

$$
C(\rho,A)=\min\{\rho A,\operatorname{clip}(\rho,1-\epsilon,1+\epsilon)A\}.
$$

Math 在式（1）中最大化 $\mathbb E[|o|^{-1}\sum_t C(\rho_t,A_t)]$。题来自问题分布，回答来自旧策略。式（2）把反馈改为

$$
r_t=r_\varphi(q,o_{\le t})-\beta\log\frac{\pi_\theta(o_t\mid h_t)}{\pi_{\rm ref}(o_t\mid h_t)}.
$$

$\beta$ 控制偏离代价。常见情形是奖励模型只给终局分，但每一步可以都有第二项。GAE 以估值和未来奖励构造优势。例如余下还有两步，各扣 0.1，终局得 1；不折扣、末端估值为 0 时，两处的剩余回报是 0.8 和 0.9，再各自减去当前估值。若先用原始终局分算优势，再在外面另扣偏离项，就不会把这串未来代价送到同一个估计器里。

</details>

## 2. Math 式（3）：短卷第一格能有几票？

现在只看同一道题的两条回答。把每个格子里的**整个目标项**暂时当成一个现成数，不把它当成概率。第一回短卷是 1、3，长卷每格都是 2。两种平均会碰巧相等。哪两个数一改，就能让错误实现露出来？

<form class="rag-reel" id="math-average" tabindex="-1" aria-labelledby="math-average-title">
<div class="rag-toolbar">
<strong id="math-average-title">不重新采样，先让错误的分母也算对一次</strong>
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
<figure class="diagram" id="math-average-full" title="每个小方格是一个有效词元"><img src="assets/papers/math-average.svg" width="480" height="400" alt="顶上两行有 2 格和 6 格。下面两条带子分别把一票分给两条回答或八个位置。色块的宽度表示权重，不是分值。" /></figure>
<p><strong>每个小方格是一个有效词元</strong>顶上两行有 2 格和 6 格。下面两条带子分别把一票分给两条回答或八个位置。色块的宽度表示权重，不是分值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="math-average-1" title="1 / 4　先遇到巧合"><img src="assets/papers/math-average-1.svg" width="480" height="400" alt="短卷 1、3 的均值是 2，长卷也为 2。先按卷或直接算八格，结果都等于 2。这一例检不出分母写错。" /></figure>
<p><strong>先遇到巧合</strong>短卷 1、3 的均值是 2，长卷也为 2。先按卷或直接算八格，结果都等于 2。这一例检不出分母写错。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="math-average-2" title="2 / 4　只换短卷的两个值"><img src="assets/papers/math-average-2.svg" width="480" height="400" alt="两个格子变成 4、4，长卷仍是六个 2。总和现在是 20，先别着急除。" /></figure>
<p><strong>只换短卷的两个值</strong>两个格子变成 4、4，长卷仍是六个 2。总和现在是 20，先别着急除。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="math-average-3" title="3 / 4　式（3）先给每卷半票"><img src="assets/papers/math-average-3.svg" width="480" height="400" alt="第一卷每格占 1/4，第二卷每格占 1/12。两卷分别贡献 2 和 1，相加是 3。" /></figure>
<p><strong>式（3）先给每卷半票</strong>第一卷每格占 1/4，第二卷每格占 1/12。两卷分别贡献 2 和 1，相加是 3。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="math-average-4" title="4 / 4　另试八格等权"><img src="assets/papers/math-average-4.svg" width="480" height="400" alt="每格改占 1/8，短卷一共只剩 1/4 票。短卷贡献 1，长卷贡献 1.5，合计 2.5。两行输入没动。" /></figure>
<p><strong>另试八格等权</strong>每格改占 1/8，短卷一共只剩 1/4 票。短卷贡献 1，长卷贡献 1.5，合计 2.5。两行输入没动。</p>
</div>
</div>
</form>

这两种分母并非乘上固定学习率就能互换。只要长短两行的平均恰好一样，或回答都等长，两套实现都可能蒙混过关。要验证自己在算哪一个量，就选**长度不同且行均值不同**的输入。[把正负号也放回去试一次。](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=length-weights)

<details><summary>展开第 13 页完整式（3），确认 KL 在哪层求和里</summary>

先按 $q\sim P(Q)$ 抽问题，再由 $\pi_{\rm old}(\cdot\mid q)$ 抽 $G$ 个回答 $o_i$。令 $T_i=|o_i|$，$h_{it}=(q,o_{i,<t})$。第一个除号只比较同一前缀上实际选中的同一个词：

$$
\rho_{it}=\frac{\pi_\theta(o_{it}\mid h_{it})}{\pi_{\rm old}(o_{it}\mid h_{it})}.
$$

按原式次序，把最大化的目标拆写为

$$
\begin{aligned}
a_{it}&=C(\rho_{it},\widehat A_{it})-\beta k_{it},\\
J_i&=\frac{1}{T_i}\sum_{t=1}^{T_i}a_{it},\\
J_{\rm GRPO}&=\mathbb E_{q,\{o_i\}}\!\left[\frac1G\sum_{i=1}^G J_i\right].
\end{aligned}
$$

$k_{it}$ 是下一节的式（4）。它在逐词的括号里，随整项一起取回答内平均，不是跟着优势去做组内标准化。只有生成的有效动作进入这里的 $T_i$。题面和对齐用的空格都不是动作；结束符、截断边界还要看实际实现。[检查预测目标的错位](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=one-mask)。

</details>

<details><summary>对照计算：为什么先裁概率比、后乘优势、最后才比大小？</summary>

另取 $\epsilon=0.2$，和 R1 v2 的训练常数无关。始终选择两个带符号乘积里较小的那个。

| 原比率 | 优势 | 原乘积 | 裁过比率再乘 | 最终值 |
| ---: | ---: | ---: | ---: | ---: |
| 1.5 | 2 | 3 | 2.4 | 2.4 |
| 0.5 | −2 | −1 | −1.6 | −1.6 |
| 1.5 | −2 | −3 | −2.4 | −3 |
| 0.5 | 2 | 1 | 1.6 | 1 |

正优势只在右侧走平，负优势只在左侧走平。最后两行保留原比率；先把两个比率取小再乘负优势，会答错。看[笔记的两条折线](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=clip-sign)。

</details>

## 3. Math 式（4）：既然写着 ref 除 current，为什么不是反向 KL？

固定一个前缀，只可能接“甲”或“乙”两个词。当前模型给它们一半一半，参考模型给四分之一、四分之三。把参考除以当前，得到 **0.5 和 1.5**。式（4）对每个比值做同一个加工：减去它的自然对数，再减 1。得到约 **0.1931 和 0.0945**。

谁规定这两个数各占几成？不是分数线上面写着谁，而是**实际用谁的分布来平均**。把旧模型换成更偏爱甲的版本，能直接平均出同一个 KL 吗？

<form class="rag-reel" id="kl-shift" tabindex="-1" aria-labelledby="kl-shift-title">
<div class="rag-toolbar">
<strong id="kl-shift-title">两个样本值固定，只移动取样的分界</strong>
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
<figure class="diagram" id="kl-shift-full" title="一个前缀，两个可能的动作"><img src="assets/papers/kl-shift.svg" width="480" height="400" alt="蓝色是第一个词，橙色是第二个。条带宽度是期望里的权重，不是两次随机抽签恰好得到的频数。" /></figure>
<p><strong>一个前缀，两个可能的动作</strong>蓝色是第一个词，橙色是第二个。条带宽度是期望里的权重，不是两次随机抽签恰好得到的频数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kl-shift-1" title="1 / 4　先算两种代价"><img src="assets/papers/kl-shift-1.svg" width="480" height="400" alt="参照与当前的概率之比分别是 0.5、1.5。代入后第一个词代价更大。之后不改这两个数。" /></figure>
<p><strong>先算两种代价</strong>参照与当前的概率之比分别是 0.5、1.5。代入后第一个词代价更大。之后不改这两个数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kl-shift-2" title="2 / 4　按当前各占一半"><img src="assets/papers/kl-shift-2.svg" width="480" height="400" alt="把 0.1931 和 0.0945 等权相加，得到约 0.1438。这才是这个前缀下当前到参照的 KL。" /></figure>
<p><strong>按当前各占一半</strong>把 0.1931 和 0.0945 等权相加，得到约 0.1438。这才是这个前缀下当前到参照的 KL。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kl-shift-3" title="3 / 4　按旧策略三比一"><img src="assets/papers/kl-shift-3.svg" width="480" height="400" alt="旧策略给甲 3/4，给乙 1/4。代价更大的甲权重增加，平均变成约 0.1685，方向已经偏了。" /></figure>
<p><strong>按旧策略三比一</strong>旧策略给甲 3/4，给乙 1/4。代价更大的甲权重增加，平均变成约 0.1685，方向已经偏了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kl-shift-4" title="4 / 4　只在这个前缀纠正"><img src="assets/papers/kl-shift-4.svg" width="480" height="400" alt="把旧权重分别乘 2/3 和 2，回到一半一半。若生成到此的前缀本身也换了分布，这一步没有替你纠正它。" /></figure>
<p><strong>只在这个前缀纠正</strong>把旧权重分别乘 2/3 和 2，回到一半一半。若生成到此的前缀本身也换了分布，这一步没有替你纠正它。</p>
</div>
</div>
</form>

这里是用有限分布完整求和，不是宣称随便抽两条旧回答就恰好等于这个数。Math 式（3）对旧样本上的偏离项没有额外乘上这组校正权重；最后一步是**编者对照**，不是在改原式。

<details><summary>数值、采样分布和求导，为什么要分三次问？</summary>

固定前缀，简写当前分布为 $p$，参考为 $r$，旧策略为 $b$。设支持相同，各比值可定义且可积。Math p.14 的逐词量为

$$
u_t=\frac{r_t}{p_t},\qquad k_t=u_t-\log u_t-1.
$$

这里下标标记可选词，$r_t$ 表示参考概率，不是奖励。因为 $u-1\ge\log u$，每项非负；$u=1$ 时正好等于零，并非严格大于零。当前分布下 $\mathbb E_p[r/p]=1$，所以

$$
\mathbb E_p[k]=\mathbb E_p[\log(p/r)]=D_{\rm KL}(p\Vert r).
$$

反过来，单个 $\log(p/r)$ 可以为负。把它硬截到零，和用式（4）绝不是一回事。图中的两个均值准确写成

$$
\begin{aligned}
\mathbb E_p[k]&=\tfrac12\log(4/3),\\
\mathbb E_b[k]&=-\tfrac14+\tfrac34\log 2-\tfrac14\log(3/2).
\end{aligned}
$$

在这个固定前缀下，$\mathbb E_b[(p/b)k]=\mathbb E_p[k]$。但若要求的是整段当前轨迹上的期望，还得面对前缀分布变化。

最后是梯度。把当前采到的词固定，$\nabla k=(1-u)\nabla\log p$。因此最大化目标中的 $-\beta k$ 会给出 $\beta(u-1)\nabla\log p$。对随参数变化的 $\mathbb E_p[k]$ 求完整导数，还要考虑采样分布的变化。一个数值估计在给定条件下无偏，不能自动担保固定样本反传得到的也是那个完整导数。

</details>

## 4. 步骤分都一样，为什么前半段和后半段收到的信号不同？

Math §4.1.2 是结果监督。比如同题四次得到 0、0、1、1，总体均值和总体标准差都是 0.5，所以组内标准分是 −1、−1、+1、+1。整条回答复用自己的一个分数。这只说明它比同伴好还是坏，没指出哪一步推理才关键。

§4.1.3 给每个步骤末尾都打分。换一组**只有两条回答**的例子，每条四个词，分别在第 2、4 格结束一步。两条的步骤分恰好都是 0、2。你若只看最后，两条根本拉不开差距。改成过程监督后，第 2 格和第 3 格收到的信号一样吗？

<form class="rag-reel" id="step-returns" tabindex="-1" aria-labelledby="step-returns-title">
<div class="rag-toolbar">
<strong id="step-returns-title">前一笔扣分，能不能追到后来的动作？</strong>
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
<figure class="diagram" id="step-returns-full" title="上下两条共用一个统计池"><img src="assets/papers/step-returns.svg" width="480" height="400" alt="两条各四格。数字记在步骤结束处；给某个词分配信号时，只收结束位置不早于它的分数。看第 2 格和第 3 格之间的边界。" /></figure>
<p><strong>上下两条共用一个统计池</strong>两条各四格。数字记在步骤结束处；给某个词分配信号时，只收结束位置不早于它的分数。看第 2 格和第 3 格之间的边界。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="step-returns-1" title="1 / 4　先收齐四个步骤"><img src="assets/papers/step-returns-1.svg" width="480" height="400" alt="两条各在第 2 格得 0、第 4 格得 2。放到一起是 0、2、0、2，均值 1，总体标准差 1。" /></figure>
<p><strong>先收齐四个步骤</strong>两条各在第 2 格得 0、第 4 格得 2。放到一起是 0、2、0、2，均值 1，总体标准差 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="step-returns-2" title="2 / 4　再换成标准分"><img src="assets/papers/step-returns-2.svg" width="480" height="400" alt="两条的第一个结束点都变成 −1，第二个都变成 +1。不要分别按回答求和再做标准化。" /></figure>
<p><strong>再换成标准分</strong>两条的第一个结束点都变成 −1，第二个都变成 +1。不要分别按回答求和再做标准化。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="step-returns-3" title="3 / 4　从最后一步往前发"><img src="assets/papers/step-returns-3.svg" width="480" height="400" alt="末步的 +1 能到达第 1 到第 4 格，因为四个动作都可能影响最后一步。暂时四格都是 +1。" /></figure>
<p><strong>从最后一步往前发</strong>末步的 +1 能到达第 1 到第 4 格，因为四个动作都可能影响最后一步。暂时四格都是 +1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="step-returns-4" title="4 / 4　第一个结束点只管前两格"><img src="assets/papers/step-returns-4.svg" width="480" height="400" alt="再把 −1 送到第 1、2 格，刚好抵消。每条最终都是 0、0、1、1。第 3 格不能为已经结束的第一步负责。" /></figure>
<p><strong>第一个结束点只管前两格</strong>再把 −1 送到第 1、2 格，刚好抵消。每条最终都是 0、0、1、1。第 3 格不能为已经结束的第一步负责。</p>
</div>
</div>
</form>

若只看终局 2、2，是零方差组。论文写出的标准化式在这里没有定义；用[带稳定项的约定](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=flat-group)才得到全零。过程分能给信号，不表示步骤判定一定靠谱。两条步骤数不同时，**每一步一票**和**每条回答一票**也会产生不同的均值。

<details><summary>原式的集合、求和下标和零方差条件</summary>

结果监督用 $\widehat A_{it}=(r_i-\bar r)/s_r$。正文只写标准差，没有指定总体或样本修正，也没写零方差分支；加 $10^{-4}$ 是课堂示例代码的处理。若均值包含本条且样本独立，光做中心化的期望会有 $(G-1)/G$ 倍缩放。再除以随机标准差时，不能照搬独立基线的无偏结论。

过程监督记第 $i$ 条的第 $j$ 步结束位置为 $e_{ij}$，用同题所有步骤的分数构成多重集 $\mathcal R$，重复分数也按出现次数计入：

$$
\widetilde r_{ij}=\frac{r_{ij}-\operatorname{mean}(\mathcal R)}{\operatorname{std}(\mathcal R)},\qquad
\widehat A_{it}=\sum_{j:e_{ij}\ge t}\widetilde r_{ij}.
$$

等号让第 2 格也算第一步，往后求和让它同时算第二步。两种监督最后都回到式（3），不同的是构造 $\widehat A$ 的方式。

</details>

## 5. 算法 1：两个快照为什么不同步？

先把当前版本叫作 0。你可以把它复印两份。一份当作**这次答案是谁写的**的凭据，另一份当作**别偏离太远**的参照。下一批题来了，两个副本都要换吗？

<form class="rag-reel" id="two-clocks" tabindex="-1" aria-labelledby="two-clocks-title">
<div class="rag-toolbar">
<strong id="two-clocks-title">Math 的两层循环分别刷新什么？</strong>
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
<figure class="diagram" id="two-clocks-full" title="版本号是编者演示"><img src="assets/papers/two-clocks.svg" width="480" height="400" alt="圆点沿着更新顺序前进。旧策略跟着采样批走，参考策略跟着外层迭代走。这里特意让首批走两步，不是主表实验的设置。" /></figure>
<p><strong>版本号是编者演示</strong>圆点沿着更新顺序前进。旧策略跟着采样批走，参考策略跟着外层迭代走。这里特意让首批走两步，不是主表实验的设置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-clocks-1" title="1 / 4　外层开始，先定参照"><img src="assets/papers/two-clocks-1.svg" width="480" height="400" alt="当前为 0，复制出 ref 0。第一批开始时再存 old 0，按它采样和算组分数。" /></figure>
<p><strong>外层开始，先定参照</strong>当前为 0，复制出 ref 0。第一批开始时再存 old 0，按它采样和算组分数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-clocks-2" title="2 / 4　同批更新两次"><img src="assets/papers/two-clocks-2.svg" width="480" height="400" alt="当前依次走到 1、2。旧概率仍属于生成这批回答的 0，参考也没有动。第二步不能再假设比率等于一。" /></figure>
<p><strong>同批更新两次</strong>当前依次走到 1、2。旧概率仍属于生成这批回答的 0，参考也没有动。第二步不能再假设比率等于一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-clocks-3" title="3 / 4　下一批才换采样者"><img src="assets/papers/two-clocks-3.svg" width="480" height="400" alt="开始新批，old 取 2，ref 仍是 0。假定本批只更新一次，当前到 3，两个快照首次明显分开。" /></figure>
<p><strong>下一批才换采样者</strong>开始新批，old 取 2，ref 仍是 0。假定本批只更新一次，当前到 3，两个快照首次明显分开。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-clocks-4" title="4 / 4　外层交接"><img src="assets/papers/two-clocks-4.svg" width="480" height="400" alt="用新策略样本更新评分器，回放混入 10% 历史数据。新外层再取 ref 3。下一次采样才需要给新批登记 old。" /></figure>
<p><strong>外层交接</strong>用新策略样本更新评分器，回放混入 10% 历史数据。新外层再取 ref 3。下一次采样才需要给新批登记 old。</p>
</div>
</div>
</form>

§4.1.4 担心旧评分器跟不上新策略。外层更新的是奖励模型和参照，不是每次给策略反传就顺带训练评分器。算法 1 内层允许同一批做 $\mu$ 次更新。**§4.2 的 7B 主结果却明确是每次探索后只更新一次。** 不要用算法允许的上限替代实际实验安排。

<details><summary>算法 1 第 11 行确实指向式（21），为什么不能把它当作损失？</summary>

固定 v3 p.14 的原文写的是 Equation 21。p.13 才是含裁剪、两层平均和 KL 的完整目标式（3）。p.29–30 附录 A.1.5–A.1.6 为简化分析先假设每轮采完只更新一次，在求梯度处 current 数值等于 old，裁剪不活跃。此时式（19）的比率分子仍可求导。按式（20）收集乘在每个 $\nabla\log\pi_\theta$ 前的因子，才得到式（21）：

$$
GC_{\rm GRPO}=\widehat A_{it}+\beta\left(\frac{\pi_{\rm ref}(o_{it}\mid h_{it})}{\pi_\theta(o_{it}\mid h_{it})}-1\right).
$$

例如某个词的优势是 1、参照除当前是 0.5、$\beta=0.04$，局部系数就是 0.98。它是**梯度系数**，不是一个可以拿来直接求最大值的标量损失。只求这个系数的导数，固定的优势就消失了。附录末尾比值的条件简记为既往词元，这里补明同一题目，按式（19）读。不能悄悄把原算法行号改了，也不能把简化条件搬到多次更新上。[比率等于 1 时仍有导数](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=ratio-one)。

</details>

## 6. 把正负样本交给不同算法，究竟换了哪个开关？

按 Math §5.2.1 式（5）、表 10，把“用什么方法训练”拆成三个可以逐个问的问题：谁生成了这条？谁判的？最后给这个词的梯度乘了几？下图为了隔离最后一个问题，先固定同一组四条和对错，不去重画论文曲线。

<form class="rag-reel" id="math-weights" tabindex="-1" aria-labelledby="math-weights-title">
<div class="rag-toolbar">
<strong id="math-weights-title">一组两错两对，留下、丢弃还是反向学？</strong>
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
<figure class="diagram" id="math-weights-full" title="只画每个样本的局部权重"><img src="assets/papers/math-weights.svg" width="480" height="400" alt="四个位置按错、错、对、对排列。图中把给定示范、筛正例、同题比较和参考代价分开，不声称这些方法现实中吃到相同样本。" /></figure>
<p><strong>只画每个样本的局部权重</strong>四个位置按错、错、对、对排列。图中把给定示范、筛正例、同题比较和参考代价分开，不声称这些方法现实中吃到相同样本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="math-weights-1" title="1 / 4　全部当示范"><img src="assets/papers/math-weights-1.svg" width="480" height="400" alt="若把四条都作为无条件要模仿的记录，四个系数都是 1。图里故意保留错答来暴露这个假设，并非说真实 SFT 不筛数据。" /></figure>
<p><strong>全部当示范</strong>若把四条都作为无条件要模仿的记录，四个系数都是 1。图里故意保留错答来暴露这个假设，并非说真实 SFT 不筛数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="math-weights-2" title="2 / 4　只模仿答对的"><img src="assets/papers/math-weights-2.svg" width="480" height="400" alt="用正确性筛选，前两条变成 0，后两条仍是 1。RFT 没给错答一个直接的负系数。" /></figure>
<p><strong>只模仿答对的</strong>用正确性筛选，前两条变成 0，后两条仍是 1。RFT 没给错答一个直接的负系数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="math-weights-3" title="3 / 4　改作同题标准分"><img src="assets/papers/math-weights-3.svg" width="480" height="400" alt="用二元分数和总体标准差，得到 −1、−1、+1、+1。前两条现在有明确的反向信号。" /></figure>
<p><strong>改作同题标准分</strong>用二元分数和总体标准差，得到 −1、−1、+1、+1。前两条现在有明确的反向信号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="math-weights-4" title="4 / 4　单看第三条的正则修正"><img src="assets/papers/math-weights-4.svg" width="480" height="400" alt="假定在更新起点，第三条选中词的参照概率为当前的一半。系数由 1 变 0.98。其余示意词的参照比均取 1。" /></figure>
<p><strong>单看第三条的正则修正</strong>假定在更新起点，第三条选中词的参照概率为当前的一半。系数由 1 变 0.98。其余示意词的参照比均取 1。</p>
</div>
</div>
</form>

附录 A.1 的 SFT 示例来自选定数据；离线 RFT 从初始 SFT 模型取样，在线 RFT 从正在学习的策略取样，二者筛正例的办法可以相同。PPO 用奖励和估值算优势，GRPO 则用组比较。论文的 GRPO 实验还把规则换成了学到的奖励模型，不能把成绩差只算在“有了负梯度”上。

<details><summary>DPO 为什么需要另回原论文？PPO 和 GRPO 差距又有多依赖调参？</summary>

Math 附录 A.1.4 的式（12）把正负回答内的对数比各按长度平均，式（14）又用压缩的词级记法表示系数。不要拿这个统一视角反过来覆盖原 DPO 论文的成对目标：原文用整条序列对数概率的和，再由整对差值决定 sigmoid 权重。见[上一讲 DPO 精读](#/c/stanford-cs336-2026/lec/lec15?v=materials)。

另一个**独立对照**在 R1 v2 附录 A.3 图 4，p.16。用的是 DeepSeek-Coder-V2-Lite（16B MoE，每次激活 2.4B）在 MATH 上的实验。PPO 的 GAE 参数从 0.95 调到 1.0，曲线明显靠近 GRPO。优势包括不用再调这部分和省去估值器，不是证明调好的 PPO 永远学不会。它和 Math 的 1.3B、7B 都不是同一组实验。

</details>

## 7. 看表 5 前，先给每条实验线贴好型号

Math §4.2 从 **DeepSeekMath-Instruct 7B** 开始，在原 SFT 集里只取 GSM8K、MATH 相关的思维链题，约 14.4 万道。下图选同为 MATH 的两组，想一想：只把“用不用工具”换一下，强化学习前后的差还一样大吗？

<form class="rag-reel" id="math-transfer" tabindex="-1" aria-labelledby="math-transfer-title">
<div class="rag-toolbar">
<strong id="math-transfer-title">同一个 7B，MATH 的两条起跑线</strong>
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
<figure class="diagram" id="math-transfer-full" title="横轴是准确率，不是提升百分比"><img src="assets/papers/math-transfer.svg" width="480" height="400" alt="只比较表 5 里同一种推理方式的前后两行。圆点是 Instruct，方点是 RL。横轴截取 40% 至 65%，差值按百分点读。" /></figure>
<p><strong>横轴是准确率，不是提升百分比</strong>只比较表 5 里同一种推理方式的前后两行。圆点是 Instruct，方点是 RL。横轴截取 40% 至 65%，差值按百分点读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="math-transfer-1" title="1 / 4　先固定无工具的口径"><img src="assets/papers/math-transfer-1.svg" width="480" height="400" alt="只取思维链这一行，训练前 MATH 是 46.8%。先把这个点钉住。" /></figure>
<p><strong>先固定无工具的口径</strong>只取思维链这一行，训练前 MATH 是 46.8%。先把这个点钉住。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="math-transfer-2" title="2 / 4　沿同一行去找 RL"><img src="assets/papers/math-transfer-2.svg" width="480" height="400" alt="RL 行为 51.7%，差 4.9 个百分点。这是该阶段见过相应题型的情形。" /></figure>
<p><strong>沿同一行去找 RL</strong>RL 行为 51.7%，差 4.9 个百分点。这是该阶段见过相应题型的情形。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="math-transfer-3" title="3 / 4　换路线，重置起点"><img src="assets/papers/math-transfer-3.svg" width="480" height="400" alt="工具集成的 Instruct 原本就有 57.4%。不能拿它和刚才那一行的终点算本路线的增益。" /></figure>
<p><strong>换路线，重置起点</strong>工具集成的 Instruct 原本就有 57.4%。不能拿它和刚才那一行的终点算本路线的增益。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="math-transfer-4" title="4 / 4　同路线增加 1.4 点"><img src="assets/papers/math-transfer-4.svg" width="480" height="400" alt="工具集成的 RL 行为 58.8%。终点更高，增加量却更小。两条线不是一次只改了工具开关的随机实验。" /></figure>
<p><strong>同路线增加 1.4 点</strong>工具集成的 RL 行为 58.8%。终点更高，增加量却更小。两条线不是一次只改了工具开关的随机实验。</p>
</div>
</div>
</form>

按原表重排相关四行，数值单位为百分比：

| 推理方式／模型 | GSM8K | MATH | MGSM-zh | CMATH |
| --- | ---: | ---: | ---: | ---: |
| CoT／Instruct 7B | 82.9 | 46.8 | 73.2 | 84.6 |
| CoT／RL 7B | 88.2 | 51.7 | 79.6 | 88.8 |
| 工具集成／Instruct 7B | 83.7 | 57.4 | 72.0 | 84.3 |
| 工具集成／RL 7B | 86.7 | 58.8 | 78.4 | 87.6 |

原表 p.12 灰字是 32 候选投票，GSM8K 列 Gemini Ultra 的 94.4 和 Gemini Pro 的 86.5 都是灰字。上面四行用的是其余数字的 Top1 口径。作者报告 RL 后各项都提高，并与当时多种开放及闭源模型作比较；外部行不意味着训练和推理预算都对齐。

所谓域内只相对这次 RL 阶段：GSM8K 和 MATH 的**思维链**设定是域内，其他组合按作者划为域外。看到中文题、工具集成等也改善，可以谈迁移迹象，不能推出预训练或 SFT 从未见过类似题。

<details><summary>§4.2 的其余训练数值，以及哪三幅图不该接成一条曲线</summary>

| 设置 | 原文口径 |
| --- | --- |
| 初始奖励模型 | DeepSeekMath-Base 7B，学习率 $2\times10^{-5}$ |
| 策略 | Instruct 7B，学习率 $10^{-6}$，KL 系数 0.04 |
| 探索 | 每题 64 个输出，最大长度 1,024；每次探索后一次更新 |
| 训练批大小 | 1,024；该段没再拆计数口径，不把它擅自改写成题数 |

- **图 5，p.19**：1.3B 的 RFT、在线 RFT 和两种监督的 GRPO。早期在线和离线采样者还像，后期在线 RFT 拉开；作者报告组比较更好，过程监督又有收益。
- **图 6，p.20**：另看 7B 迭代训练，两轮里第一次变化尤其明显。参照、评分器和采样数据也会变，不是单独多跑几步。
- **图 7，p.21**：7B 在温度 0.7、不同候选数下的 Maj@K 与 Pass@K。作者概括为投票命中改善，但至少一次命中的指标未相应改善。它支持“把已有正确候选推到更常见位置”的解释，不证明所有强化学习都无法扩大可解题的集合。[用八张选票拆开这两件事。](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=vote-eight)

</details>

§5.2.3 提出拓宽题目与搜索方式、让算法对噪声反馈更稳、让评分器能应对新题和新解码分布，表达不确定性并提供可靠步骤分。文中提到 PRM800K 约 20% 的标注问题是作者援引的报告，不是这里重新测出的误标率。

§6 的边界也很具体：几何和定理证明仍偏弱，初试三角形、椭圆题有失败；少样例提示没有显示出 GPT-4 那样的增益。论文所述继续训练总量 5,000 亿词元，其中约 1,200 亿数学词元来自 Common Crawl。这是基座的背景，不能拿约 14.4 万道后训练题代表全部学习成本。

## 8. DeepSeek-R1：同名 GRPO，比较的还是一个词吗？

把一条回答缩成两个词。第一个词在新策略下比旧策略常见 40%，第二个在相应前缀上少见 30%。两个词各看一次都越了 0.8–1.2 这条带，整句却几乎没有变。**什么时候相乘，什么时候裁剪，不能交换。**

下面读的是 **2026 年 1 月 4 日的 v2**，共 86 页。Zero 在 §2，完整 R1 在 §3，阶段评测在 §4，局限在 §6，蒸馏在附录 F。不要用 2025 年初另一版的章节号来找这些公式。

<form class="rag-reel" id="ratio-level" tabindex="-1" aria-labelledby="ratio-level-title">
<div class="rag-toolbar">
<strong id="ratio-level-title">1.4 和 0.7 各过一次门，还是先乘？</strong>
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
<figure class="diagram" id="ratio-level-full" title="两条路用同一对条件概率比"><img src="assets/papers/ratio-level.svg" width="480" height="400" alt="为隔离粒度，暂设优势 +1、裁剪半径 0.2，不计 KL。图是按论文展示式做的编者对照，并非 R1 的真实训练常数。" /></figure>
<p><strong>两条路用同一对条件概率比</strong>为隔离粒度，暂设优势 +1、裁剪半径 0.2，不计 KL。图是按论文展示式做的编者对照，并非 R1 的真实训练常数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ratio-level-1" title="1 / 4　检查第一格"><img src="assets/papers/ratio-level-1.svg" width="480" height="400" alt="当前除旧是 1.4。正优势那一路在 1.2 处走平，所以逐词方式先记 1.2。" /></figure>
<p><strong>检查第一格</strong>当前除旧是 1.4。正优势那一路在 1.2 处走平，所以逐词方式先记 1.2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ratio-level-2" title="2 / 4　检查第二格"><img src="assets/papers/ratio-level-2.svg" width="480" height="400" alt="在同一段回答的第二个前缀上，比率 0.7。正优势要保留这次不利变化，第二格仍记 0.7。" /></figure>
<p><strong>检查第二格</strong>在同一段回答的第二个前缀上，比率 0.7。正优势要保留这次不利变化，第二格仍记 0.7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ratio-level-3" title="3 / 4　Math 式（3）"><img src="assets/papers/ratio-level-3.svg" width="480" height="400" alt="两格各处理过了，才在行内取平均。得到 0.95。此处只画一条回答对组平均前的贡献。" /></figure>
<p><strong>Math 式（3）</strong>两格各处理过了，才在行内取平均。得到 0.95。此处只画一条回答对组平均前的贡献。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ratio-level-4" title="4 / 4　R1 式（1）的写法"><img src="assets/papers/ratio-level-4.svg" width="480" height="400" alt="换一条计算路，原始比率连乘是 0.98，在带内。按整条只裁一次就留下 0.98，和 0.95 不同。" /></figure>
<p><strong>R1 式（1）的写法</strong>换一条计算路，原始比率连乘是 0.98，在带内。按整条只裁一次就留下 0.98，和 0.95 不同。</p>
</div>
</div>
</form>

Math §4.1.1 是逐词元的比率和回答内平均。R1 v2 §2.1 式（1）与附录 A.3 式（11）写的是**回答概率比**，没有逐词下标，也没有每条的长度分母。不能为了让两式看起来一样，给后者擅自添一层平均。反过来，报告只展示了这个层级，也不能拿它断言训练内核逐行怎么写。

<details><summary>按 R1 第 3 页的顺序读式（1）–（3）</summary>

沿用第 1 节的 $C$。$q\sim P(Q)$，同题 $G$ 条回答由冻结的旧策略采样：

$$
\begin{aligned}
\rho_i&=\frac{\pi_\theta(o_i\mid q)}{\pi_{\rm old}(o_i\mid q)},\\
J&=\mathbb E\!\left[\frac1G\sum_i\big(C(\rho_i,A_i)-\beta k_i\big)\right],\\
u_i&=\frac{\pi_{\rm ref}(o_i\mid q)}{\pi_\theta(o_i\mid q)},\qquad k_i=u_i-\log u_i-1,\\
A_i&=\frac{r_i-\operatorname{mean}(r)}{\operatorname{std}(r)}.
\end{aligned}
$$

式（1）用当前除旧来比较变化，式（2）里是参考除当前，式（3）把同题奖励变成相对信号。若按自回归模型对同一完整回答逐位置连乘，整条比率就是各条件比率的积；没有先取几何平均。式（2）称为 KL 估计时，仍有[前文的取样前提](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=kl-shift)。

</details>

## 9. Zero：不先做监督微调，仍要设计什么？

Zero 从 DeepSeek-V3-Base 起步。所谓“纯 RL”，是这个**后训练分支**没有先拿人工解题轨迹做 SFT，不是从随机参数开始，也没有省掉选题、提示模板、核验器或预训练。看 §2.2 式（4），即使只给规则分，也有两个独立问题：能不能判对，能不能按约定区分推理和答案？

<form class="rag-reel" id="zero-rule" tabindex="-1" aria-labelledby="zero-rule-title">
<div class="rag-toolbar">
<strong id="zero-rule-title">两个各值一分的条件，谁会打成平手？</strong>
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
<figure class="diagram" id="zero-rule-full" title="独立示例，不是作业评分器"><img src="assets/papers/zero-rule.svg" width="480" height="400" alt="假定末答单独可提取，内容和推理标签分别判为 0 或 1。四个组合恰好各出现一次，观察哪些答卷最后同分。" /></figure>
<p><strong>独立示例，不是作业评分器</strong>假定末答单独可提取，内容和推理标签分别判为 0 或 1。四个组合恰好各出现一次，观察哪些答卷最后同分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-rule-1" title="1 / 4　只检查末答"><img src="assets/papers/zero-rule-1.svg" width="480" height="400" alt="甲乙的数值正确，丙丁错误。若只看答案，两张正确卷同分。" /></figure>
<p><strong>只检查末答</strong>甲乙的数值正确，丙丁错误。若只看答案，两张正确卷同分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-rule-2" title="2 / 4　另查推理标签"><img src="assets/papers/zero-rule-2.svg" width="480" height="400" alt="甲丙用了指定格式，乙丁没有。这里格式检查不会把另一栏的原始记录抹掉。" /></figure>
<p><strong>另查推理标签</strong>甲丙用了指定格式，乙丁没有。这里格式检查不会把另一栏的原始记录抹掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-rule-3" title="3 / 4　两栏等权相加"><img src="assets/papers/zero-rule-3.svg" width="480" height="400" alt="甲 2，乙和丙各 1，丁 0。一个答对但格式错，一个格式对但答错，单看总分无法分辨。" /></figure>
<p><strong>两栏等权相加</strong>甲 2，乙和丙各 1，丁 0。一个答对但格式错，一个格式对但答错，单看总分无法分辨。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-rule-4" title="4 / 4　减掉组平均"><img src="assets/papers/zero-rule-4.svg" width="480" height="400" alt="均值恰为 1。乙和丙的相对信号都为零，甲和丁方向相反。除以非零标准差也不会打破平手。" /></figure>
<p><strong>减掉组平均</strong>均值恰为 1。乙和丙的相对信号都为零，甲和丁方向相反。除以非零标准差也不会打破平手。</p>
</div>
</div>
</form>

数学题得能提取最终答案，代码题要编译、执行、看测试，逻辑题也得有明确判据。格式奖励让推理放入 `<think>` 区域，表 1 模板还把最终回答放入 `<answer>` 区域。式（4）写的是 $R_{\rm rule}=R_{\rm acc}+R_{\rm format}$，两项同权。上图的二元组合是为展示相加的效果，不是假定每个真实解析器都允许内容正确但格式不合的情形。

这里没有为推理任务训练神经网络结果奖励或过程奖励模型。作者担心持续优化会放大评分器的漏洞，也要反复花钱重训。**规则奖励是 Zero 的选择，不是 GRPO 的定义。** Math 就用了学习得到的奖励模型。[A5 正篇](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh)又另有要求：总分取答案项，格式也可能影响能否判出答案，但不额外加一分。

### 一次 rollout 和一次更新相差多少？

<form class="rag-reel" id="zero-batch" tabindex="-1" aria-labelledby="zero-batch-title">
<div class="rag-toolbar">
<strong id="zero-batch-title">同样是 16，第一次在数回答，第二次在数更新</strong>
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
<figure class="diagram" id="zero-batch-full" title="由小到大对齐三层单位"><img src="assets/papers/zero-batch.svg" width="480" height="400" alt="点表示一条回答，小块表示该步的一道题，长条分段表示一次生成覆盖的更新。不要把 8,192 看成独立题数。" /></figure>
<p><strong>由小到大对齐三层单位</strong>点表示一条回答，小块表示该步的一道题，长条分段表示一次生成覆盖的更新。不要把 8,192 看成独立题数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-batch-1" title="1 / 4　同题生成 16 条"><img src="assets/papers/zero-batch-1.svg" width="480" height="400" alt="先收齐一组，比较的是同一个问题下的 16 个输出。每个小点是一条完整回答。" /></figure>
<p><strong>同题生成 16 条</strong>先收齐一组，比较的是同一个问题下的 16 个输出。每个小点是一条完整回答。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-batch-2" title="2 / 4　一步使用 32 题"><img src="assets/papers/zero-batch-2.svg" width="480" height="400" alt="每题 16 条，一步合计 512 条。图中的每个小块现在代表刚才的整组。" /></figure>
<p><strong>一步使用 32 题</strong>每题 16 条，一步合计 512 条。图中的每个小块现在代表刚才的整组。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-batch-3" title="3 / 4　一轮生成供 16 步"><img src="assets/papers/zero-batch-3.svg" width="480" height="400" alt="8,192 条随机拆成 16 个各含 512 条的小批，每批处理一遍。后面的批次即使首次使用，也可能面对已更新的参数。" /></figure>
<p><strong>一轮生成供 16 步</strong>8,192 条随机拆成 16 个各含 512 条的小批，每批处理一遍。后面的批次即使首次使用，也可能面对已更新的参数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-batch-4" title="4 / 4　参照每 400 步刷新"><img src="assets/papers/zero-batch-4.svg" width="480" height="400" alt="按每轮 16 步换算，400 步容纳 25 轮。不要把刷新参考的周期当作每隔 400 步才重新采样。" /></figure>
<p><strong>参照每 400 步刷新</strong>按每轮 16 步换算，400 步容纳 25 轮。不要把刷新参考的周期当作每隔 400 步才重新采样。</p>
</div>
</div>
</form>

图 1 图注明确，step 是一次策略更新。于是 $32\times16=512$，$8192/512=16$。**一个内部 epoch 说明数据过几遍，不说明参数只改一次。** 按整轮无残批换算，10,400 步是 650 轮生成，包含 5,324,800 个回答使用位置；不是这么多独立题，更不是这么多个不同的训练样本来源。

<details><summary>把 Zero、R1 首轮与第二轮的设置分开</summary>

| 比较项 | R1-Zero §2.1 | R1 第一轮 RL §3.2.1 |
| --- | --- | --- |
| 学习率；KL 系数 | $3\times10^{-6}$；0.001 | 同左 |
| 生成温度；每题条数 | 1；16 | 同左 |
| 单步 | 32 道不同的题，512 条输出 | 同左 |
| rollout | 8,192 条拆成 16 个小批，内部只过一遍 | 同左 |
| 参考更新 | 每 400 步用最新策略替换 | 同左 |
| 长度上限 | 到约 8.2k 步由 32,768 改为 65,536 | 32,768 |
| 另需辨认 | 共 10,400 步，1.6 个训练周期 | 原文明确写 $\epsilon=10$；不能套入 Zero 未明列的参数 |

第二轮另见[最后 400 步](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=late-mix)。这里的设置不能拿去覆盖 Math §4.2 的一次探索后单次更新，也不等于作业规定的单步基线。

</details>

## 10. 在图 1 的横轴上，还有一道不画出来就会漏掉的线

读到平均回答更长、准确率更高，先把图盖住。假如中途把可写的纸从一张变成两张，你还会把那一刻的全部增长都归给模型自己吗？

<form class="rag-reel" id="zero-cap" tabindex="-1" aria-labelledby="zero-cap-title">
<div class="rag-toolbar">
<strong id="zero-cap-title">先画可用额度，再读“想得更久”</strong>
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
<figure class="diagram" id="zero-cap-full" title="只画报告明列的上限和结果"><img src="assets/papers/zero-cap.svg" width="480" height="400" alt="横轴是训练更新，纵向蓝色高度是允许写到的最大长度，不是实际平均长度。下方成绩是报告的摘要数，不是拟合曲线。" /></figure>
<p><strong>只画报告明列的上限和结果</strong>横轴是训练更新，纵向蓝色高度是允许写到的最大长度，不是实际平均长度。下方成绩是报告的摘要数，不是拟合曲线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-cap-1" title="1 / 4　起点是已有的基座"><img src="assets/papers/zero-cap-1.svg" width="480" height="400" alt="初始 AIME 2024 平均 pass@1 为 15.6%。训练先允许每条最多 32,768 个词元。" /></figure>
<p><strong>起点是已有的基座</strong>初始 AIME 2024 平均 pass@1 为 15.6%。训练先允许每条最多 32,768 个词元。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-cap-2" title="2 / 4　把 8.2k 标出来"><img src="assets/papers/zero-cap-2.svg" width="480" height="400" alt="在总共 10,400 步的轴上放好分界。左边训练的上限一直只有后面的一半。" /></figure>
<p><strong>把 8.2k 标出来</strong>在总共 10,400 步的轴上放好分界。左边训练的上限一直只有后面的一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-cap-3" title="3 / 4　分界后上限翻倍"><img src="assets/papers/zero-cap-3.svg" width="480" height="400" alt="新的上限为 65,536。作者还报告这里成绩与长度均有跳升。单看这道分界，分不出预算和参数学习分别贡献多少。" /></figure>
<p><strong>分界后上限翻倍</strong>新的上限为 65,536。作者还报告这里成绩与长度均有跳升。单看这道分界，分不出预算和参数学习分别贡献多少。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-cap-4" title="4 / 4　把两种读数分开"><img src="assets/papers/zero-cap-4.svg" width="480" height="400" alt="最终平均 pass@1 是 77.9%，自一致性报告为 86.7%。这不是同一个模型先后两次训练的成绩。" /></figure>
<p><strong>把两种读数分开</strong>最终平均 pass@1 是 77.9%，自一致性报告为 86.7%。这不是同一个模型先后两次训练的成绩。</p>
</div>
</div>
</form>

§2.3 和图 1(a) 讨论 AIME 2024；相对 15.6%，最终单次估计增加 **62.3 个百分点**。图例明确标蓝线 pass@1、红线 cons@16。正文还报告自一致性 86.7%。附录 D.1 另有 cons@64，不能反过来给这条红线改名。[课堂第 28 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p28)嵌表则是 **71.0 / 86.7**，两列明确为 pass@1 与 cons@64。数值部分重合，版本和标签仍要分开。

图 1(b) 画的是**训练集每条回答的平均长度**，与 AIME 评测不是同一纵轴。作者把变长、反思、尝试其他解法解释为自主发展出来的策略，也提到表 2 中间检查点会在解根式题时停下来重查，及附录 C 的词频现象。样例能证明它写出了这种表达，不能证明某个词触发了正确推理。尤其不能抹掉 §2.1 明写的上限变化。要追因果，至少固定长度预算、抽样和判卷协议，再对比成功率与错误类型。

## 11. 图 2 的三份基座，不能连成一条权重线

Zero 的长回答有时混用语言，可读性也不稳定。R1 希望把能解题的本事放到对话系统里。第 6 页图 2 从上方画了多份 **V3-Base**，另有一份 **V3**。想一想：如果只把 Dev2 的权重继续训练，干吗还要在 Dev3 上面再画一次 Base？

<form class="rag-reel" id="dev-fork" tabindex="-1" aria-labelledby="dev-fork-title">
<div class="rag-toolbar">
<strong id="dev-fork-title">顺着实线找参数，顺着虚线找示范</strong>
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
<figure class="diagram" id="dev-fork-full" title="竖线接着训练，横向虚线只送数据"><img src="assets/papers/dev-fork.svg" width="480" height="400" alt="顶端三个 Base 表示从共同基座分别出发。不要把左到右的所有箭头串成一次连续的参数更新。" /></figure>
<p><strong>竖线接着训练，横向虚线只送数据</strong>顶端三个 Base 表示从共同基座分别出发。不要把左到右的所有箭头串成一次连续的参数更新。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dev-fork-1" title="1 / 4　先有 Zero 的尝试"><img src="assets/papers/dev-fork-1.svg" width="480" height="400" alt="第一份 Base 做规则强化学习得到 Zero。筛过正确性、格式的轨迹再经 V3 和人整理，提供冷启动材料。" /></figure>
<p><strong>先有 Zero 的尝试</strong>第一份 Base 做规则强化学习得到 Zero。筛过正确性、格式的轨迹再经 V3 和人整理，提供冷启动材料。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dev-fork-2" title="2 / 4　第二份 Base 学示范"><img src="assets/papers/dev-fork-2.svg" width="480" height="400" alt="冷启动数据送到第二列。由 Base 微调得到 Dev1，再做第一轮推理强化学习得到 Dev2。这里是连续的权重路径。" /></figure>
<p><strong>第二份 Base 学示范</strong>冷启动数据送到第二列。由 Base 微调得到 Dev1，再做第一轮推理强化学习得到 Dev2。这里是连续的权重路径。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dev-fork-3" title="3 / 4　把 Dev2 的输出转给第三列"><img src="assets/papers/dev-fork-3.svg" width="480" height="400" alt="Dev2 送的是筛过的解答，不是直接把参数交给 Dev3。还有 V3 一侧提供的通用数据。两路汇进新一轮微调。" /></figure>
<p><strong>把 Dev2 的输出转给第三列</strong>Dev2 送的是筛过的解答，不是直接把参数交给 Dev3。还有 V3 一侧提供的通用数据。两路汇进新一轮微调。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dev-fork-4" title="4 / 4　看 Dev3 究竟从哪儿来"><img src="assets/papers/dev-fork-4.svg" width="480" height="400" alt="第三份 Base 接受这批混合示范得到 Dev3。之后才沿这一列继续做第二轮强化学习，得到 R1。" /></figure>
<p><strong>看 Dev3 究竟从哪儿来</strong>第三份 Base 接受这批混合示范得到 Dev3。之后才沿这一列继续做第二轮强化学习，得到 R1。</p>
</div>
</div>
</form>

| 图 2 的落点 | 策略从哪里起步 | 数据或奖励解决什么问题 |
| --- | --- | --- |
| Dev1 | V3-Base 做冷启动 SFT | 数千条对话式长示范，让过程更易读 |
| Dev2 | Dev1 做第一轮 RL | 推理题规则分，加语言一致性 |
| Dev3 | 另从 V3-Base 做 SFT | 用 Dev2 筛出的推理示范，混入通用表达和工程任务 |
| R1 | 从 Dev3 继续第二轮 RL | 保留推理反馈，后段再加通用指令和偏好 |

附录 B.3.2 开头说，先由人把部分轨迹改得更自然，作为示例让模型改写更多，再人工复核。作者还提醒，第一人称、反思语气有面向用户的设计成分，不应凭文字风格认定它具有人的心智。这里补的是指定版本披露的流程，不把[课堂的冷启动猜测](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p32)写成确定的外部蒸馏关系。

### 约 80 万份示范，为什么不是 80 万份同一种长推理？

<form class="rag-reel" id="dev-data" tabindex="-1" aria-labelledby="dev-data-title">
<div class="rag-toolbar">
<strong id="dev-data-title">把约数和表 5 的精确计数放在不同的尺上</strong>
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
<figure class="diagram" id="dev-data-full" title="两种分类，不是两套要相加的数据"><img src="assets/papers/dev-data.svg" width="480" height="400" alt="上方按采集路线读约数；下方按论文表 5 的任务领域累加。两种描述都指监督数据，别在它们之间画一一对应关系。" /></figure>
<p><strong>两种分类，不是两套要相加的数据</strong>上方按采集路线读约数；下方按论文表 5 的任务领域累加。两种描述都指监督数据，别在它们之间画一一对应关系。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dev-data-1" title="1 / 4　从推理分支采样筛选"><img src="assets/papers/dev-data-1.svg" width="480" height="400" alt="第一轮 RL 的检查点为同题生成多条，保留合格回答。约 60 万条推理相关数据，有些还借助 V3 比对参考答案。" /></figure>
<p><strong>从推理分支采样筛选</strong>第一轮 RL 的检查点为同题生成多条，保留合格回答。约 60 万条推理相关数据，有些还借助 V3 比对参考答案。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dev-data-2" title="2 / 4　加入其他类型"><img src="assets/papers/dev-data-2.svg" width="480" height="400" alt="约 20 万条非推理数据也进来，包括表达、问答和工程任务。上面两个约数合起来是约 80 万。" /></figure>
<p><strong>加入其他类型</strong>约 20 万条非推理数据也进来，包括表达、问答和工程任务。上面两个约数合起来是约 80 万。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dev-data-3" title="3 / 4　改按领域核算"><img src="assets/papers/dev-data-3.svg" width="480" height="400" alt="下面重新起算。数学 395,285 加代码 211,129，共 606,414。不能把这两类直接等同于上面的推理分支。" /></figure>
<p><strong>改按领域核算</strong>下面重新起算。数学 395,285 加代码 211,129，共 606,414。不能把这两类直接等同于上面的推理分支。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dev-data-4" title="4 / 4　补齐其余三类"><img src="assets/papers/dev-data-4.svg" width="480" height="400" alt="再加 STEM 10,124、逻辑 10,395、通用 177,812，表内总数为 804,745。它不是再额外生成的一批。" /></figure>
<p><strong>补齐其余三类</strong>再加 STEM 10,124、逻辑 10,395、通用 177,812，表内总数为 804,745。它不是再额外生成的一批。</p>
</div>
</div>
</form>

附录 B.3.3，pp.26–27：推理数据还会过滤混杂语言、过长段落、代码块等可读性问题；第二类部分复用 V3 的数据，有写作、事实问答、翻译、程序修复和前端开发等。简单寒暄不必配长推理。表 5 按领域计，多为单轮，平均 5,355.3 词元；作者提醒这可能限制多轮对话能力。

B.4.2 在 p.35 给两次 SFT 写的是 V3-Base、2–3 轮、批大小 128、上下文 32,768、学习率从 $5\times10^{-5}$ 余弦降到 $5\times10^{-6}$。[课堂第 35 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p35)写两轮。读固定版要保留其范围，不能拿课堂概览替换附录。后面做蒸馏的那句“80 万”也要顺着 B.4.3 和 F 的交叉指向读，不能把这些数直接相加当成独立样本量。

## 12. 一般问题分给哪位评委？两位看到的范围一样吗？

§3.1 的帮助性评分器只看交给用户的最终回答，避免过程长度和措辞干扰对效用的判断。安全评分器的任务不同，即使末答看起来无害，过程里的风险也得算进去。把两位评委都接到同一个截断函数上，至少有一位会看到错误范围。

<form class="rag-reel" id="reward-view" tabindex="-1" aria-labelledby="reward-view-title">
<div class="rag-toolbar">
<strong id="reward-view-title">同一段响应，移动评审窗口</strong>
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
<figure class="diagram" id="reward-view-full" title="先分任务，再决定看哪一段"><img src="assets/papers/reward-view.svg" width="480" height="400" alt="绿色是最终回答，蓝色是推理部分。框线圈住送入评审的内容。这里比较评分器的训练与输入，不是每条都要同时打两次分。" /></figure>
<p><strong>先分任务，再决定看哪一段</strong>绿色是最终回答，蓝色是推理部分。框线圈住送入评审的内容。这里比较评分器的训练与输入，不是每条都要同时打两次分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reward-view-1" title="1 / 4　画出一条完整记录"><img src="assets/papers/reward-view-1.svg" width="480" height="400" alt="每条响应有两段。训练帮助性评委时，还要为同一提示配上另一条候选，不能把前后两段当成一对答案。" /></figure>
<p><strong>画出一条完整记录</strong>每条响应有两段。训练帮助性评委时，还要为同一提示配上另一条候选，不能把前后两段当成一对答案。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reward-view-2" title="2 / 4　帮助性看两个末答"><img src="assets/papers/reward-view-2.svg" width="480" height="400" alt="对 A、B 分别只取最终回答，成对比较。交换位置、做多次判断，是为降低把左边误当成更好的偏差。" /></figure>
<p><strong>帮助性看两个末答</strong>对 A、B 分别只取最终回答，成对比较。交换位置、做多次判断，是为降低把左边误当成更好的偏差。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reward-view-3" title="3 / 4　安全看整条"><img src="assets/papers/reward-view-3.svg" width="480" height="400" alt="现在换成安全任务，取一条完整响应，过程与末答都看。给单条打安全或不安全的标签，不做 A 胜 B 的选择。" /></figure>
<p><strong>安全看整条</strong>现在换成安全任务，取一条完整响应，过程与末答都看。给单条打安全或不安全的标签，不做 A 胜 B 的选择。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reward-view-4" title="4 / 4　路由不相加"><img src="assets/papers/reward-view-4.svg" width="480" height="400" alt="一般问题按数据所属类别使用相应模型反馈。图中两路通向各自的结果，不是把两个模型分数无条件加到一条上。" /></figure>
<p><strong>路由不相加</strong>一般问题按数据所属类别使用相应模型反馈。图中两路通向各自的结果，不是把两个模型分数无条件加到一条上。</p>
</div>
</div>
</form>

<details><summary>式（5）和（6）：66,000 和 106,000 的单位为什么不同？</summary>

- **帮助性**：66,000 对。非推理问题来自公开数据或用户明确同意用于改进模型的数据。用 DeepSeek-V3 按 Arena-Hard 风格作判断，每对询问 4 次，随机交换位置，平均独立判断，保留分差 $\Delta>1$ 的对。整个数据集中较优与较差回答长度尽量可比。架构沿用 R1 并加标量奖励头。筛分差也改变了训练分布，偏向较易区分的对。
- **安全性**：106,000 个提示及其模型响应，按安全准则做单条标注。它不是 106,000 个偏好对。
- 二者训练批大小 256、学习率 $6\times10^{-6}$、训练一轮、最长 8,192 词元。打分推理时文中说没另设显式上限，不是物理上下文无限。

</details>

### 第一轮的 10，第二轮的 400

§3.2.1 把第一轮的 GRPO 裁剪参数明确写成 **10**。按展示的对称区间直接代入，得到 $[-9,11]$。非负概率比不会撞到负下界；不能凭熟悉的 PPO 例子把它改成 0.1 或 0.2。报告指出，设小了截断较多，设大了可能不稳。这里解释的是纸面公式，没有根据这行话反推未公开内核。

语言一致性分数按**推理中的词数**算，8 个词里 6 个属于目标语言便是 0.75，不是按字符、分词器词元或回答条数来除。式（7）把该比例加到最终奖励，论文说推理与非推理数据均适用。B.6 图 7 的语言消融用的是 **DeepSeek-R1-Distill-Qwen-7B**，不是拿最终大模型做的一对重复训练。作者观察到加该项后语言较稳，数学接近，代码略有代价。

<form class="rag-reel" id="late-mix" tabindex="-1" aria-labelledby="late-mix-title">
<div class="rag-toolbar">
<strong id="late-mix-title">最后 400 步是什么意思？</strong>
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
<figure class="diagram" id="late-mix-full" title="第二轮总长固定为 1,700 步"><img src="assets/papers/late-mix.svg" width="480" height="400" alt="先别把所有奖励分支涂满整条时间轴。图下半是后段批次的两类样本，蓝、橙两路各走各的。" /></figure>
<p><strong>第二轮总长固定为 1,700 步</strong>先别把所有奖励分支涂满整条时间轴。图下半是后段批次的两类样本，蓝、橙两路各走各的。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="late-mix-1" title="1 / 4　先放入原来的推理任务"><img src="assets/papers/late-mix-1.svg" width="480" height="400" alt="第二轮从 Dev3 开始，采样温度改为 0.7。前 1,300 步尚未引入一般指令和偏好模型奖励。" /></figure>
<p><strong>先放入原来的推理任务</strong>第二轮从 Dev3 开始，采样温度改为 0.7。前 1,300 步尚未引入一般指令和偏好模型奖励。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="late-mix-2" title="2 / 4　仅在最后一段加入"><img src="assets/papers/late-mix-2.svg" width="480" height="400" alt="标出末尾 400 步。它占这一轮约 23.5% 的步数，不代表一般样本占整个训练集的 23.5%。" /></figure>
<p><strong>仅在最后一段加入</strong>标出末尾 400 步。它占这一轮约 23.5% 的步数，不代表一般样本占整个训练集的 23.5%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="late-mix-3" title="3 / 4　追一条推理样本"><img src="assets/papers/late-mix-3.svg" width="480" height="400" alt="数学、代码或逻辑样本沿规则判分的路走。保留本来的正确和格式结构，不要求帮助性模型再打一次分。" /></figure>
<p><strong>追一条推理样本</strong>数学、代码或逻辑样本沿规则判分的路走。保留本来的正确和格式结构，不要求帮助性模型再打一次分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="late-mix-4" title="4 / 4　再追一条一般样本"><img src="assets/papers/late-mix-4.svg" width="480" height="400" alt="按类别选相应模型分，另有格式项。语言一致性是可加到两类样本上的一项，不是第三个互斥的题库。" /></figure>
<p><strong>再追一条一般样本</strong>按类别选相应模型分，另有格式项。语言一致性是可加到两类样本上的一项，不是第三个互斥的题库。</p>
</div>
</div>
</form>

§3.2.2 说更高温度会出现不连贯生成。一般指令与基于偏好的反馈只在 1,700 步的最后 400 步加入。不要把这个 400 和**每 400 步刷新参考策略**混为同一个开关。B.5 图 6 另举了一次奖励继续升而 Codeforces 测试表现下降的例子；这是偏好分可被过度优化的证据，并非对最后 400 步每一步的逐点描述。

<details><summary>式（7）–（10）：总式里有三项，每条样本都拿三份分吗？</summary>

$$
\begin{aligned}
R_{\rm lang}&=\frac{\#\text{目标语言词}}{\#\text{推理中的词}},\\
R&=R_{\rm reasoning}+R_{\rm general}+R_{\rm lang},\\
R_{\rm reasoning}&=R_{\rm rule},\\
R_{\rm general}&=R_{\rm reward\ model}+R_{\rm format}.
\end{aligned}
$$

这里按混合批次理解：推理题走规则，一般问题用分到的模型反馈。不能把一个样本既当数学规则题又当两种一般偏好题。原文没有在这几式里给出足以重建所有混合比例、空推理段分母和奖励标度的约定。

</details>

## 13. 表 3：把最后一列遮住，猜哪一行会掉分

先挑两行。AIME 2024 看单次解题表现，IF-Eval 要整条提示严格通过。若把更好用的回答形式教给基座，两条线一定同时上升吗？

<form class="rag-reel" id="stage-scores" tabindex="-1" aria-labelledby="stage-scores-title">
<div class="rag-toolbar">
<strong id="stage-scores-title">对齐五列，不把列顺序当作一条训练轨迹</strong>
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
<figure class="diagram" id="stage-scores-full" title="每一列都是独立列出的模型"><img src="assets/papers/stage-scores.svg" width="480" height="400" alt="点的位置共用百分制刻度，蓝点为 AIME，绿方块为 IF-Eval。按图 2 的分支来读：Zero 和 Dev1 并非一次连续更新，Dev2 到 Dev3 也经过重新微调。" /></figure>
<p><strong>每一列都是独立列出的模型</strong>点的位置共用百分制刻度，蓝点为 AIME，绿方块为 IF-Eval。按图 2 的分支来读：Zero 和 Dev1 并非一次连续更新，Dev2 到 Dev3 也经过重新微调。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stage-scores-1" title="1 / 4　先放 Zero 和 Dev1"><img src="assets/papers/stage-scores-1.svg" width="480" height="400" alt="AIME 从 77.9 对到 59.0，IF-Eval 从 46.6 对到 71.7。同一对系统，两个指标给出的排序正相反。" /></figure>
<p><strong>先放 Zero 和 Dev1</strong>AIME 从 77.9 对到 59.0，IF-Eval 从 46.6 对到 71.7。同一对系统，两个指标给出的排序正相反。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stage-scores-2" title="2 / 4　加入 Dev2"><img src="assets/papers/stage-scores-2.svg" width="480" height="400" alt="第一轮推理 RL 后，AIME 到 74.0，IF-Eval 到 72.0。相对 Dev1，两项增加的幅度并不接近。" /></figure>
<p><strong>加入 Dev2</strong>第一轮推理 RL 后，AIME 到 74.0，IF-Eval 到 72.0。相对 Dev1，两项增加的幅度并不接近。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stage-scores-3" title="3 / 4　加入 Dev3"><img src="assets/papers/stage-scores-3.svg" width="480" height="400" alt="重做混合示范微调后，AIME 是 78.1，IF-Eval 也是 78.1。图里两种记号在同一高度，不代表两项在测同一件事。" /></figure>
<p><strong>加入 Dev3</strong>重做混合示范微调后，AIME 是 78.1，IF-Eval 也是 78.1。图里两种记号在同一高度，不代表两项在测同一件事。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="stage-scores-4" title="4 / 4　最后加入 R1"><img src="assets/papers/stage-scores-4.svg" width="480" height="400" alt="AIME 到 79.8，IF-Eval 到 83.3。最后一步还是两项都涨，换到表里的 MMLU 或 C-SimpleQA 却不是这样。" /></figure>
<p><strong>最后加入 R1</strong>AIME 到 79.8，IF-Eval 到 83.3。最后一步还是两项都涨，换到表里的 MMLU 或 C-SimpleQA 却不是这样。</p>
</div>
</div>
</form>

再看另外两行。Dev3 到 R1，AlpacaEval 2.0 从 62.1 到 87.6，增加 **25.5 个百分点**；ArenaHard 从 75.6 到 92.3，增加 **16.7 个百分点**。摘要式的“25%、17%”不能读成相对增长。同期 AIME 只增加 1.7 个百分点。Zero 的 GPQA 75.8、CNMO 88.1 反而高于 R1 的 71.5、78.8。只看最终模型获胜的行会漏掉重要的权衡。

<details><summary>展开 p.9 表 3 的 21 行，逐项比较五个开发结果</summary>

| 基准／指标 | Zero | Dev1 | Dev2 | Dev3 | R1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MMLU／EM | 88.8 | 89.1 | 91.2 | 91.0 | 90.8 |
| MMLU-Redux／EM | 85.6 | 90.0 | 93.0 | 93.1 | 92.9 |
| MMLU-Pro／EM | 68.9 | 74.1 | 83.8 | 83.1 | 84.0 |
| DROP／3-shot F1 | 89.1 | 89.8 | 91.1 | 88.7 | 92.2 |
| IF-Eval／Prompt Strict | 46.6 | 71.7 | 72.0 | 78.1 | 83.3 |
| GPQA Diamond／pass@1 | 75.8 | 66.1 | 70.7 | 71.2 | 71.5 |
| SimpleQA／Correct | 30.3 | 17.8 | 28.2 | 24.9 | 30.1 |
| FRAMES／Acc. | 82.3 | 78.5 | 81.8 | 81.9 | 82.5 |
| AlpacaEval2.0／LC-winrate | 24.7 | 50.1 | 55.8 | 62.1 | 87.6 |
| ArenaHard／GPT-4-1106 | 53.6 | 77.0 | 73.2 | 75.6 | 92.3 |
| LiveCodeBench／pass@1-CoT | 50.0 | 57.5 | 63.5 | 64.6 | 65.9 |
| Codeforces／Percentile | 80.4 | 84.5 | 90.5 | 92.1 | 96.3 |
| Codeforces／Rating | 1444 | 1534 | 1687 | 1746 | 2029 |
| SWE Verified／Resolved | 43.2 | 39.6 | 44.6 | 45.6 | 49.2 |
| Aider-Polyglot／Acc. | 12.2 | 6.7 | 25.6 | 44.8 | 53.3 |
| AIME 2024／pass@1 | 77.9 | 59.0 | 74.0 | 78.1 | 79.8 |
| MATH-500／pass@1 | 95.9 | 94.2 | 95.9 | 95.4 | 97.3 |
| CNMO 2024／pass@1 | 88.1 | 58.0 | 73.9 | 77.3 | 78.8 |
| CLUEWSC／EM | 93.1 | 92.8 | 92.6 | 91.6 | 92.8 |
| C-Eval／EM | 92.8 | 85.7 | 91.9 | 86.4 | 91.8 |
| C-SimpleQA／Correct | 66.4 | 58.8 | 64.2 | 66.9 | 63.7 |

保留原指标口径。Codeforces 的 rating 不能和百分位混加，EM、三样例 F1、通过率、偏好胜率也不能求一个“平均能力”。原表用粗体标记作者报告的 $t$ 检验 $p<0.01$ 的结果，此处只列数值，不重做显著性判断。

Zero 对 Dev1，ArenaHard 也从 53.6 换到 77.0，和可用性的改善一致；不能把两条不同训练路线相减，当作只改 SFT 的因果效应。Dev1 到 Dev2 代码、数学和 STEM 多项提高，一般偏好指标并非都如此。Dev2 和 Dev3 对照，AlpacaEval 与 Aider-Polyglot 提高，与加入通用、工程数据相符，不能证明每个单项收益只来自一个数据源。

</details>

## 14. 八个回答中三个正确，能知道投票结果吗？

在 Math 图 7 里，至少一次命中和投票命中可以有不同趋势。R1 附录 D.1 还要用很多次采样**估一次答对的概率**。用同一批票把三种算法算一遍，先别看模型名字。

<form class="rag-reel" id="vote-eight" tabindex="-1" aria-labelledby="vote-eight-title">
<div class="rag-toolbar">
<strong id="vote-eight-title">只改变五张错票怎样分堆</strong>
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
<figure class="diagram" id="vote-eight-full" title="正确答案一直有三票"><img src="assets/papers/vote-eight.svg" width="480" height="400" alt="绿色是相同的正确答案，橙色与紫色等表示不同错误答案。按完全相同的最终答案堆叠，取票数最多的一堆，不涉及平票规则。" /></figure>
<p><strong>正确答案一直有三票</strong>绿色是相同的正确答案，橙色与紫色等表示不同错误答案。按完全相同的最终答案堆叠，取票数最多的一堆，不涉及平票规则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-eight-1" title="1 / 4　先看八次里的对错"><img src="assets/papers/vote-eight-1.svg" width="480" height="400" alt="三次正确、五次错误。随机取这八次中的一次，命中比例为 3/8。它估的是单次表现。" /></figure>
<p><strong>先看八次里的对错</strong>三次正确、五次错误。随机取这八次中的一次，命中比例为 3/8。它估的是单次表现。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-eight-2" title="2 / 4　换成“有没有”"><img src="assets/papers/vote-eight-2.svg" width="480" height="400" alt="只要出现过一次正确就算命中。这一组的指示值为 1。它既不是单次正确率，也不是对所有题的 pass@8 估计。" /></figure>
<p><strong>换成“有没有”</strong>只要出现过一次正确就算命中。这一组的指示值为 1。它既不是单次正确率，也不是对所有题的 pass@8 估计。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-eight-3" title="3 / 4　五张错票投向同一个答案"><img src="assets/papers/vote-eight-3.svg" width="480" height="400" alt="正确只有三票，对面错误答案有五票。得票最高的答案是错的。" /></figure>
<p><strong>五张错票投向同一个答案</strong>正确只有三票，对面错误答案有五票。得票最高的答案是错的。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="vote-eight-4" title="4 / 4　另作一个分堆对照"><img src="assets/papers/vote-eight-4.svg" width="480" height="400" alt="五张错票改成 2、2、1。正确答案的三票变成最大的一堆。对错向量不变，票选结果却翻转了。" /></figure>
<p><strong>另作一个分堆对照</strong>五张错票改成 2、2、1。正确答案的三票变成最大的一堆。对错向量不变，票选结果却翻转了。</p>
</div>
</div>
</form>

只凭 3/8，无法知道具体的 cons@8。最后一步改的是错答的身份，没改正确次数。D.1 的做法则是用每次是否正确的指示数求均值，再跨题汇总。**用 64 次估 pass@1，不等于在报 pass@64。**

<details><summary>评测提示、采样预算和污染检查：哪些比较不能直接做？</summary>

D.1，pp.39–41。贪心生成长输出更容易重复，检查点间波动也大。报告用温度 0.6、top-p 0.95、上限 32,768 采样，AIME 和 GPQA 每题 64 次，MATH 和 Codeforces 每题 16 次，LiveCodeBench 每题 8 次。设 $c_j$ 表示第 $j$ 次的正确性，单题 $\widehat{\mathrm{pass@1}}=K^{-1}\sum_{j=1}^K c_j$。AIME 还另报 cons@64，不覆盖训练图的 cons@16。

- AlpacaEval 2.0、Arena-Hard 由 GPT-4-Turbo-1106 成对比较，只给最终摘要，减少推理长度的干扰。若干原本的少样例模板改成零样例，MMLU 等沿用对应评测框架的提示。
- LiveCodeBench 取 2024 年 8 月至 2025 年 1 月；Codeforces 取 10 场 Div.2，配专家测试；SWE Verified 用 agentless，Aider 用 diff。部分 o1-1217 分数来自其官方报告，不是同一团队统一重跑。
- 作者报告预训练、后训练都用题目或参考解的 10-gram 做过滤；数学方面移除约 600 万份潜在预训练文本，数学 SFT 与 RL 题来自 2023 年之前的竞赛，也做匹配过滤。改写仍可能穿过，作者承认 2024 年前的基准可能有污染。基座知识截止时间也不能单独证明某题没见过。

</details>

## 15. 32B 学生胜出，先把老师花的钱画回去

附录 F 里的学生只做 SFT，没有再跑一轮 RL。F.1 另让 Qwen2.5-32B-Base 自己探索数学、代码、STEM，训练超过一万步。两个方向都能得出 32B 模型，它们拥有的信息却不同。把训练示范这条箭头抹掉，会误以为是两种算法在同一起跑线上跑了一次。

<form class="rag-reel" id="distill-path" tabindex="-1" aria-labelledby="distill-path-title">
<div class="rag-toolbar">
<strong id="distill-path-title">表 16：只比较两条 32B 路线</strong>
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
<figure class="diagram" id="distill-path-full" title="上排自己探索，下排接收教师数据"><img src="assets/papers/distill-path.svg" width="480" height="400" alt="两排横条都只读 AIME 2024 的 pass@1。方框数量不代表计算量。对照中没有把老师的花费算成零。" /></figure>
<p><strong>上排自己探索，下排接收教师数据</strong>两排横条都只读 AIME 2024 的 pass@1。方框数量不代表计算量。对照中没有把老师的花费算成零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="distill-path-1" title="1 / 4　让 32B 自己找解"><img src="assets/papers/distill-path-1.svg" width="480" height="400" alt="上排用数学、代码和 STEM 做超过一万步强化学习，得到 Qwen2.5-32B-Zero。单次列是 47.0。" /></figure>
<p><strong>让 32B 自己找解</strong>上排用数学、代码和 STEM 做超过一万步强化学习，得到 Qwen2.5-32B-Zero。单次列是 47.0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="distill-path-2" title="2 / 4　另给学生整理好的示范"><img src="assets/papers/distill-path-2.svg" width="480" height="400" alt="下排先有更强的教师和筛选过程，再有约 80 万份监督数据。这里的知识并非学生独立搜索所得。" /></figure>
<p><strong>另给学生整理好的示范</strong>下排先有更强的教师和筛选过程，再有约 80 万份监督数据。这里的知识并非学生独立搜索所得。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="distill-path-3" title="3 / 4　学生只做监督微调"><img src="assets/papers/distill-path-3.svg" width="480" height="400" alt="蒸馏 Qwen-32B 在同一列为 72.6。把两个端点相减得到 25.6 个百分点，不是节省了 25.6% 算力。" /></figure>
<p><strong>学生只做监督微调</strong>蒸馏 Qwen-32B 在同一列为 72.6。把两个端点相减得到 25.6 个百分点，不是节省了 25.6% 算力。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="distill-path-4" title="4 / 4　换成投票列再比"><img src="assets/papers/distill-path-4.svg" width="480" height="400" alt="同两行换看 cons@64，分别是 60.0、83.3。差值换成 23.3 点。两条路线与两列口径始终分开。" /></figure>
<p><strong>换成投票列再比</strong>同两行换看 cons@64，分别是 60.0、83.3。差值换成 23.3 点。两条路线与两列口径始终分开。</p>
</div>
</div>
</form>

B.4.3 说用 B.3.3 所述约 80 万数据训练 2–3 轮，批大小 64，上下文 32,768，余弦衰减到初始学习率的十分之一。F 把这批概括成用 R1 生成并整理的示范；B.3.3 展开了推理与通用数据的不同渠道。因此不能进一步声称每条都是最终 R1 独自产出的长推理，或把学生的 SFT 成本当作整条路线的成本。

<details><summary>表 6、15、16、17：底座、学生、独立 RL 三种记录逐行对齐</summary>

以下六行为蒸馏学生。起点按 p.35 表 6，成绩按 p.61 表 15，前两个分数是 AIME 2024 单次和 64 票，最后一个是 MATH 单次。

| 学生 | 实际起点 | 初始学习率 | 单次 | 64 票 | MATH |
| --- | --- | ---: | ---: | ---: | ---: |
| Qwen 1.5B | Qwen2.5-Math-1.5B | 0.00010 | 28.9 | 52.7 | 83.9 |
| Qwen 7B | Qwen2.5-Math-7B | 0.00008 | 55.5 | 83.3 | 92.8 |
| Qwen 14B | Qwen2.5-14B | 0.00007 | 69.7 | 80.0 | 93.9 |
| Qwen 32B | Qwen2.5-32B | 0.00006 | 72.6 | 83.3 | 94.3 |
| Llama 8B | Llama-3.1-8B | 0.00005 | 50.4 | 80.0 | 89.1 |
| Llama 70B | Llama-3.3-70B-Instruct | 0.00002 | 70.0 | 86.7 | 94.5 |

看 Qwen 7B、14B：单次提高，投票列反而下降。学生并非共用一套起点和超参数，尤其 Llama 70B 的起点已经是 Instruct。不能仅凭这张表量出参数量的净效应。

另一个对照，p.61 表 16：

| 模型 | AIME 单次 | AIME 64 票 | MATH | GPQA | LiveCodeBench |
| --- | ---: | ---: | ---: | ---: | ---: |
| QwQ-32B-Preview | 50.0 | 60.0 | 90.6 | 54.5 | 41.9 |
| Qwen2.5-32B-Zero | 47.0 | 60.0 | 91.6 | 55.0 | 40.2 |
| R1-Distill-Qwen-32B | 72.6 | 83.3 | 94.3 | 62.1 | 57.2 |

独立 RL 这行按 B.4.1 使用学习率 $2\times10^{-6}$、每题 16 条、温度 1，不能把大模型的所有超参平移过来。蒸馏路线在列出的指标更高，但教师训练、生成与筛选、学生训练、最后部署是四笔费用。B.4.4 表 7 的 Zero 101K、SFT 数据准备 5K 和 R1 41K 合为 147K H800 GPU 小时，是报告列的上游费用，不是表 16 这两个 32B 实验各自的对等预算。

再换一项**独立实验**。p.62 表 17 用 Qwen2-Math-7B，约一万步策略更新的 Zero 和 Instruct 在 AIME 2024 分别为 22.3、7.9，2025 分别为 18.1、4.6。不能和表 15 的 Qwen2.5-Math-7B 蒸馏学生接成同一条训练线。

</details>

## 16. 什么失败了？先问是训练，还是挑答案

附录 G.1 里早期 7B 稠密、16B 混合专家基座在 AIME 验证上没有明显改善，回答变长却常重复。换到 32B 稠密、230B 或 671B 混合专家后才看到明显收益。上一节表 17 又有特定 7B 的正面例子。**基座、已有能力、数据与反馈都重要，不能据此定出一个“低于 32B 必败”的门槛。** AIME 还是研发时的主要验证集，不应再标为从未参与选择的盲测。

判断一条短而有标准答案的输出，规则和对照真值的模型核验都可能好用；把同样做法推广到长篇创作，可靠性就难保证。作者主张用 RL 找可验证题的解，用 SFT 补难可靠打分的表达任务。G.2 里留下的两次困难，恰好能解释反馈为什么这么贵。

<form class="rag-reel" id="search-cost" tabindex="-1" aria-labelledby="search-cost-title">
<div class="rag-toolbar">
<strong id="search-cost-title">另一个玩具例：一条解答上多加两次检查</strong>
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
<figure class="diagram" id="search-cost-full" title="比较的是工作量，不是胜率"><img src="assets/papers/search-cost.svg" width="480" height="400" alt="树只画三层，每次保留两条可能的延伸。它用来数待判断的中间状态，不是论文测出的树宽或运行时间。" /></figure>
<p><strong>比较的是工作量，不是胜率</strong>树只画三层，每次保留两条可能的延伸。它用来数待判断的中间状态，不是论文测出的树宽或运行时间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="search-cost-1" title="1 / 4　只核验终点"><img src="assets/papers/search-cost-1.svg" width="480" height="400" alt="先沿一条线走三步。若只看最后是否过关，只向末端的检查器问一次。前两步没有各自的判定。" /></figure>
<p><strong>只核验终点</strong>先沿一条线走三步。若只看最后是否过关，只向末端的检查器问一次。前两步没有各自的判定。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="search-cost-2" title="2 / 4　逐步都问"><img src="assets/papers/search-cost-2.svg" width="480" height="400" alt="改成过程监督，同一条线要判三次。现在不仅得定什么算一步，还得知道哪些中间状态值得肯定。" /></figure>
<p><strong>逐步都问</strong>改成过程监督，同一条线要判三次。现在不仅得定什么算一步，还得知道哪些中间状态值得肯定。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="search-cost-3" title="3 / 4　再把每层展开两路"><img src="assets/papers/search-cost-3.svg" width="480" height="400" alt="允许每个节点有两个后继，三层的新节点数依次是 2、4、8，合计 14 个。要处处估值，代价不同了。" /></figure>
<p><strong>再把每层展开两路</strong>允许每个节点有两个后继，三层的新节点数依次是 2、4、8，合计 14 个。要处处估值，代价不同了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="search-cost-4" title="4 / 4　如果第一层就剪去一边"><img src="assets/papers/search-cost-4.svg" width="480" height="400" alt="这棵示意树的八个终点只剩四个。若唯一合格的终点在被剪的那一侧，后面估得再细也到不了。" /></figure>
<p><strong>如果第一层就剪去一边</strong>这棵示意树的八个终点只剩四个。若唯一合格的终点在被剪的那一侧，后面估得再细也到不了。</p>
</div>
</div>
</form>

- **过程奖励模型**（PRM）：怎样切步骤、怎样给中间状态标真值、怎样避免模型专挑评分器弱点？人工不易扩展，自动标注有噪声，重训还要算成本。用它重排已生成候选或辅助搜索仍可能值得。这里没获得足够回报的是作者的大规模训练设置。
- **蒙特卡洛树搜索**（MCTS）：作者试过用预训练的价值模型指导分步搜索，再用找到的问答训练策略和价值模型。词元续写空间远大于固定棋盘的动作集合，限制扩展会过早放弃某些路径，细粒度估值又难训。推理时多算一些能得到好解，不等于反复用自搜索数据就能稳定提升训练中的模型。

### 不要把这个版本的结论带到它没有做好的地方

| §6 里的边界 | 为什么不能从数学分数外推 |
| --- | --- |
| 结构化输出和工具 | 这一版的结构化输出仍不理想，不能靠搜索或计算器稳定改善表现。构造专门环境是设想，不是已有能力。 |
| 词元效率 | 难题可能分到更多计算，简单题仍会想得过久。长度增加并不自动意味着效率提高。 |
| 语言混用 | 训练重点偏中英文，其他语言仍可能转到英语。语言一致性奖励没有抹掉基座分布的影响。 |
| 提示敏感 | 少样例在其评测里可能降分，作者建议直接描述问题与输出格式。不能推成所有模型都应禁用示范。 |
| 软件工程 | 环境评测很慢，作者没有在此广泛铺开大规模 RL，相比 V3 的增益有限。拒绝采样与异步评测是后续方向。 |
| 开放任务 | 可靠奖励难造，长时间追逐偏好模型会强化捷径，所以仍要人工监督和有限更新。工具与真实世界反馈的前景不等于这些实验已经完成。 |

## 17. 自测：只给一个式号或一个分数，够不够？

<details><summary>1．没有价值模型，是不是连基线也没有？</summary>

不是。Math 的估值网络消失了，组均值还在。对同一题全对或全错时，中心化分子为零；标准差也为零，需先约定如何处理。

</details>

<details><summary>2．算法 1 让我看式（21），能直接把它求平均再当 loss 吗？</summary>

不能。那是一次更新起点附近的梯度系数。含裁剪和逐词 KL 的完整标量目标要找式（3）。[对齐两套时钟。](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks)

</details>

<details><summary>3．推理步骤在位置 2、4 结束，标准分为 −1、+1，位置 2 能看到哪两个信号？</summary>

两笔都能，因为结束位置等于当前位置也算，合计 0。位置 3 只剩 +1。[用反向箭头核对。](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=step-returns)

</details>

<details><summary>4．第二轮全部 1,700 步都用偏好模型吗？</summary>

不是。最后 400 步才引入一般指令和偏好奖励。一个一般问题用对应的评委，不同时无条件叠加所有分支。

</details>

<details><summary>5．训练图有 86.7%，能只按这个数把它标成 cons@64 或 pass@1 吗？</summary>

不能。图 1 标 cons@16 和 pass@1，正文另述自一致性结果；D.1 与课堂嵌表另有 cons@64。先认图表和指标，再填数字。64 次采样求均值仍可在估 pass@1。

</details>

<details><summary>6．拿到一个会说“等一下”的样本，能证明反思使它答对了吗？</summary>

只能证实生成了这种文本。要看同样预算下正确率、原基座已有的表达和中途长度上限变化。对照还需隔离想检验的变量。

</details>

<details><summary>7．Dev2、Dev3 和最后的蒸馏学生，哪些传的是参数？</summary>

Dev2 生成的数据用于另一份 Base 上的 SFT，不能把 Dev3 当作直接继承 Dev2 的权重。Dev3 到 R1 才继续更新。学生用自己的起点学整理后的示范，不继承大教师整套参数。[回看图 2。](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=dev-fork)

</details>

## 带着问题回到原页

页码按固定 PDF 从 1 数。这里的核心与选读由编者划分；课堂推荐、作业沿用方法或提示模板，都不等于官方要求全文阅读。

| 核心节 | 物理页 | 可回看的难点 |
| --- | --- | --- |
| DeepSeekMath §4.1.1 | 11–14 | [图 4 估值路径](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=critic-switch)、[式（3）双层平均](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-average)、[式（4）KL](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=kl-shift) |
| Math §§4.1.2–4.1.3 | 14 | [末答与过程分的不同归属](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=step-returns) |
| Math §4.1.4、§4.2 | 15；算法 1 在 14，表 5 在 12 | [两个快照](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks)、[7B 域内与域外](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-transfer) |
| DeepSeek-R1 §§2.1–2.3 | 2–5 | [回答比率](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)、[规则奖励](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-rule)、[更新批次](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-batch)、[长度与成绩](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-cap) |
| R1 §§3.1–3.2.2 及图 2 | 6–8 | [权重和数据](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=dev-fork)、[评分范围](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=reward-view)、[两轮 RL](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=late-mix) |
| R1 §4 | 8–9 | [五个开发结果和表 3](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=stage-scores) |
| R1 §6 | 10–11 | [反馈、工具与泛化局限](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=search-cost) |

| 选读或补充核对 | 物理页 | 位置 |
| --- | --- | --- |
| Math §§5.2.1–5.2.3、§6 | 18–22 | [表 10、图 5–7 与梯度系数](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-weights) |
| Math A.1.4–A.1.6，另对照 A.1.1–A.1.3 | 29–30；前置在 28 | [式（21）的假设](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks) |
| R1 D.1 | 39–41 | [单次估计、多次尝试与投票](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=vote-eight) |
| R1 F–F.1 | 60–62 | [表 15–17 的蒸馏与独立 RL](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=distill-path) |
| R1 G.1–G.2 | 62–64 | [基座、验证器、PRM 与 MCTS](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=search-cost) |
| R1 A.3 | 14–16 | 另一个基座上的 PPO 调参比较 |
| R1 B.3.2、B.3.3 的方法段和表 5；B.4–B.6 的训练设置、表 6–7 与图 6–7 | 20–21、26–27、34–37 | [监督数据](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=dev-data)、[偏好信号与语言对照](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=late-mix) |

## 来源、版本和许可

- Zhihong Shao、Peiyi Wang、Qihao Zhu、Runxin Xu、Junxiao Song、Xiao Bi、Haowei Zhang、Mingchuan Zhang、Y. K. Li、Y. Wu、Daya Guo，*DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models*，[v3，2024-04-27](https://arxiv.org/abs/2402.03300v3) · [固定 PDF](https://arxiv.org/pdf/2402.03300v3)。精读范围见上表，不含完整的预训练、监督微调章节及 §5.1，未独立复核所有外部基线。
- DeepSeek-AI、Daya Guo 等，*DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning*，[v2，2026-01-04 与作者名单](https://arxiv.org/abs/2501.12948v2) · [固定 PDF](https://arxiv.org/pdf/2501.12948v2)。正文及附录范围见上表。B 的补充核对不含全部示范、系统实现；D.2、D.3、E 和 H–J 等未作为完整精读。没有复现训练或重新跑评测。
- 两篇均按 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)处理，不把模型的 MIT 或软件许可延伸成论文翻译权。采用自主讲解、事实数据重排、编者推导与自绘图。图中注明的论文数值保留各自的比较单位，其余小例子并非作者追加实验。
- [回到本讲笔记](#/c/stanford-cs336-2026/lec/lec16?v=notes) · [后训练目标专题](#/c/stanford-cs336-2026/lec/ext14?v=notes) · [A5 正篇](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh)。
