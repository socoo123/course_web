---
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · 第 16 讲 Post-Training – RLVR
video: Stanford Online · dIFAi87Ws4E · 75:50
license: 自主讲解、原创图与教学算例。课堂和论文归原权利人。
status: 课堂时间按英文字幕定位，未核音。示例为纸笔推算，不是模型实测或作业运行结果。
---

# 答案没变，为什么模型先学着避开它，后来又学着多写它？

一张纸剪掉一半，再剪掉剩下的一半。还剩原来的多少？**用分数或小数回答都可以。**

同一个模型试了四次。甲答 `1/4`，乙答 `0.25`，丙答 `1/2`，丁答 `1/8`。判卷程序只接受和标准字符串完全相同的答案。你能猜到，下一次训练会鼓励模型多写 `0.25`，还是少写吗？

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

<form class="rag-reel" id="answer-gate" tabindex="-1" aria-labelledby="answer-gate-title">
<div class="rag-toolbar">
<strong id="answer-gate-title">给同样四张答卷换一次判卷规则</strong>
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
<figure class="diagram" id="answer-gate-full" title="先别改模型"><img src="assets/diagrams/answer-gate.svg" width="480" height="400" alt="两种写法都符合题意。左边只比较字面，右边先读成数。沿着乙这一行，看它落到哪边。" /></figure>
<p><strong>先别改模型</strong>两种写法都符合题意。左边只比较字面，右边先读成数。沿着乙这一行，看它落到哪边。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="answer-gate-1" title="1 / 4　固定四个输出"><img src="assets/diagrams/answer-gate-1.svg" width="480" height="400" alt="四行来自同一道题。这里只写每条的末答，暂不根据过程长短给分。" /></figure>
<p><strong>固定四个输出</strong>四行来自同一道题。这里只写每条的末答，暂不根据过程长短给分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="answer-gate-2" title="2 / 4　只比字符"><img src="assets/diagrams/answer-gate-2.svg" width="480" height="400" alt="甲命中。乙和标准答案写法不同，跟丙、丁一起拿到零。验出来的通过率只有四分之一。" /></figure>
<p><strong>只比字符</strong>甲命中。乙和标准答案写法不同，跟丙、丁一起拿到零。验出来的通过率只有四分之一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="answer-gate-3" title="3 / 4　只改解析规则"><img src="assets/diagrams/answer-gate-3.svg" width="480" height="400" alt="把分数和有限小数读成精确的数。甲和乙指向同一点，丙和丁仍在点外。没有重新生成答案。" /></figure>
<p><strong>只改解析规则</strong>把分数和有限小数读成精确的数。甲和乙指向同一点，丙和丁仍在点外。没有重新生成答案。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="answer-gate-4" title="4 / 4　两张成绩单"><img src="assets/diagrams/answer-gate-4.svg" width="480" height="400" alt="通过数从一变二，只变了乙那一格。真实答对数一直是二。要知道模型会怎么学，下一步得看同组其他三条。" /></figure>
<p><strong>两张成绩单</strong>通过数从一变二，只变了乙那一格。真实答对数一直是二。要知道模型会怎么学，下一步得看同组其他三条。</p>
</div>
</div>
</form>

**奖励涨了，模型却一个字都没改。** 能拿规则核验结果，正是可验证奖励强化学习（RLVR）吸引人的地方。围棋的输赢容易定义，数学末答也常有标准答案，不必事事让人判断偏好。可是模型最终追的是程序发的分，不是你在心里给它判的分。[课堂 00:05–03:46 的动机](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p03)与[49:43–51:20 的答案等价问题](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p44)恰好接在这里。

把一个模型固定在某一版参数上，让它从头到尾试答一次，叫一条 **rollout**。下面一直保留这四条，先不重采。四份解答分别有 **2、4、6、8 个有效动作**，图中用方格代替，包含结束动作。它们是人为指定的长度，不是对上面四个末答字符串做分词的结果。换一组数据做对照时会单独标明。

## 1. 乙的原始分从来没小于零，怎么会被惩罚？

每题只采一条时，拿到 0 分，你不知道是题实在难，还是这条特别差。PPO 的一种做法是另训一个价值模型，预测写到这里往后还能得多少。**优势**说的是实际表现比比较基准高多少。预期 5 分，拿了 6 分，相差就是正 1。

GRPO 换一种问法：同一个提示多答几次，这次比同伴如何？不用养另一张预测网络，代价是得花钱生成一组答案。先把每条的得分减去组平均，再除以这组的标准差，量出它离平均有几格。高于平均给正权重，低于平均给负权重。不把其他题混进来。

<form class="rag-reel" id="group-score" tabindex="-1" aria-labelledby="group-score-title">
<div class="rag-toolbar">
<strong id="group-score-title">乙那根线为什么从左边穿到右边？</strong>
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
<figure class="diagram" id="group-score-full" title="零线表示同题平均"><img src="assets/diagrams/group-score.svg" width="480" height="400" alt="横条向右是加强，向左是减弱。这里用总体标准差，不加稳定项；两组都确实有分差。看乙，还要看没有改分的丙。" /></figure>
<p><strong>零线表示同题平均</strong>横条向右是加强，向左是减弱。这里用总体标准差，不加稳定项；两组都确实有分差。看乙，还要看没有改分的丙。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="group-score-1" title="1 / 4　字面对照，先减均值"><img src="assets/diagrams/group-score-1.svg" width="480" height="400" alt="四条只有甲拿 1，均值为 0.25。甲比均值高 0.75，其余各低 0.25。乙没有拿负分，却已经低于同伴。" /></figure>
<p><strong>字面对照，先减均值</strong>四条只有甲拿 1，均值为 0.25。甲比均值高 0.75，其余各低 0.25。乙没有拿负分，却已经低于同伴。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="group-score-2" title="2 / 4　再除以约 0.433"><img src="assets/diagrams/group-score-2.svg" width="480" height="400" alt="四条同除以一个尺度，甲变成约 +1.732，另外三条各约 −0.577。除法没有改变符号。" /></figure>
<p><strong>再除以约 0.433</strong>四条同除以一个尺度，甲变成约 +1.732，另外三条各约 −0.577。除法没有改变符号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="group-score-3" title="3 / 4　修判卷后重算均值"><img src="assets/diagrams/group-score-3.svg" width="480" height="400" alt="现在甲、乙各得 1，均值移到 0.5。乙从落后换到领先，丙、丁也从低 0.25 变为低 0.5。" /></figure>
<p><strong>修判卷后重算均值</strong>现在甲、乙各得 1，均值移到 0.5。乙从落后换到领先，丙、丁也从低 0.25 变为低 0.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="group-score-4" title="4 / 4　同除以 0.5"><img src="assets/diagrams/group-score-4.svg" width="480" height="400" alt="得到 +1、+1、−1、−1。连原始分不变的丙，权重大小也变了。下面都沿用修正后的组，除非明确另作对照。" /></figure>
<p><strong>同除以 0.5</strong>得到 +1、+1、−1、−1。连原始分不变的丙，权重大小也变了。下面都沿用修正后的组，除非明确另作对照。</p>
</div>
</div>
</form>

这就回答了开头的问题：字面判卷时，乙会被当作相对差的样本；承认数值等价之后，它和甲一样值得鼓励。方向说的是**这条样本给出的信号**，不保证一次更新后这条的实际概率一定照着动，其他样本也在改同一批参数。

<details><summary>复算标准分：这两组的除数分别是怎么来的？</summary>

写 $G$ 表示同题回答数，$r_i$ 是第 $i$ 条的分数。教学例用总体标准差 $s$，分母里可另加稳定常数 $\delta$：

$$
\begin{aligned}
\bar r&=\frac1G\sum_i r_i, &s^2&=\frac1G\sum_i(r_i-\bar r)^2,\\
A_i&=\frac{r_i-\bar r}{s+\delta}.
\end{aligned}
$$

字面组的方差是 $(0.75^2+3\times0.25^2)/4=3/16$，所以 $s=\sqrt3/4$。先取 $\delta=0$，四个优势是 $[\sqrt3,-1/\sqrt3,-1/\sqrt3,-1/\sqrt3]$。修正后四个偏差的绝对值都是 0.5，总体标准差也就是 0.5。若改成除以 $G-1$ 的样本方差，后一组的标准差变为 $1/\sqrt3$，优势的绝对值变为 $\sqrt3/2$。看见代码写 `std`，先确认它用哪一种。

</details>

[课堂 13:09–17:11：从估值到同题比较](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p18) · [资料：图 4 中拿掉的究竟是哪条路径](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=critic-switch)。

## 2. 四个权重相加是零，凭什么还能学？

想象一个旋钮。往右拧一点，甲乙这两种正确结果更容易出现，丙丁更难出现。为了算得清，假设现在甲乙各自的对数概率随旋钮每单位上升 0.5，丙丁各自下降 0.5。四个优势乘到这四个变化率上，得到的竟是 **四个正 0.5**。取平均，仍然是正 0.5。

我们加的是“权重 × 这条回答的变化率”，不是四个光秃秃的权重。**强化学习可以让不可微的判卷器给出权重，再对当前模型的对数概率求导。** 不必把梯度穿过剪纸、答案解析或测试程序。这是[课堂 03:46–06:04 的策略梯度](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p05)里最常用的一步。

<details><summary>旋钮真的能存在吗？把一维例子写回策略梯度</summary>

令答对的总概率为 $p=1/(1+e^{-\theta})$。甲、乙各分 $p/2$，丙、丁各分 $(1-p)/2$。在 $\theta=0$，$p=1/2$，四条等可能。正确一侧的对数概率导数为 $1-p=0.5$，错误一侧为 $-p=-0.5$。这里对整条回答求导，不按长度平均。刚才的 0.5 是标准化权重下这批样本的平均；原始期望奖励的导数是 $p(1-p)=0.25$，不能混用。

一般地，题目 $x$ 来自固定分布，回答 $y$ 由策略 $\pi_\theta$ 产生，判分函数 $V(x,y)$ 不依赖可训练参数。在可交换求和与求导、支持集适当的条件下，用 $\nabla\pi=\pi\nabla\log\pi$：

$$
\begin{aligned}
J&=\mathbb E_{x,y}[V(x,y)],\\
\nabla J&=\mathbb E_{x,y}[V(x,y)\nabla\log\pi_\theta(y\mid x)],\\
\log\pi_\theta(y\mid x)&=\sum_t\log\pi_\theta(y_t\mid x,y_{<t}).
\end{aligned}
$$

最后一行来自自回归概率的连乘。终局只判一次，也能让整行的动作得到权重。把要最大化的目标交给最小化损失的优化器时，记得反号。若还在每一步加惩罚，剩余回报可能随位置变；看[课堂 10:25–11:51 的 GAE](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p15)。

</details>

### 减均值合法，为什么还要问“算没算我自己”？

把修正后的四条放回桌上。轮到给乙算基线，要是把它自己的 1 分也放进平均，比较对象就不再独立。先猜：把乙的答卷盖起来，乙比同伴领先的分差会更大还是更小？

<form class="rag-reel" id="leave-out" tabindex="-1" aria-labelledby="leave-out-title">
<div class="rag-toolbar">
<strong id="leave-out-title">算乙的比较线时，抽走它自己</strong>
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
<figure class="diagram" id="leave-out-full" title="本图只减，不除标准差"><img src="assets/diagrams/leave-out.svg" width="480" height="400" alt="不要把上一幅的标准分搬过来。上排四张答卷不换，下面只画被选中那条与基准之间的距离。" /></figure>
<p><strong>本图只减，不除标准差</strong>不要把上一幅的标准分搬过来。上排四张答卷不换，下面只画被选中那条与基准之间的距离。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="leave-out-1" title="1 / 4　四条都投票"><img src="assets/diagrams/leave-out-1.svg" width="480" height="400" alt="乙拿 1，含自身的平均是 2/4。乙比平均高 1/2。它也抬高了用来评价自己的那条线。" /></figure>
<p><strong>四条都投票</strong>乙拿 1，含自身的平均是 2/4。乙比平均高 1/2。它也抬高了用来评价自己的那条线。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="leave-out-2" title="2 / 4　盖住乙再算"><img src="assets/diagrams/leave-out-2.svg" width="480" height="400" alt="留下甲、丙、丁，总分 1，三人平均 1/3。乙的分数没动，正分差增加到 2/3。" /></figure>
<p><strong>盖住乙再算</strong>留下甲、丙、丁，总分 1，三人平均 1/3。乙的分数没动，正分差增加到 2/3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="leave-out-3" title="3 / 4　改为评价丙"><img src="assets/diagrams/leave-out-3.svg" width="480" height="400" alt="恢复乙、盖住丙。留下的三条总分 2，平均 2/3。丙拿 0，落后 2/3。基线要为每条重算。" /></figure>
<p><strong>改为评价丙</strong>恢复乙、盖住丙。留下的三条总分 2，平均 2/3。丙拿 0，落后 2/3。基线要为每条重算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="leave-out-4" title="4 / 4　两边一起比较"><img src="assets/diagrams/leave-out-4.svg" width="480" height="400" alt="含自己的差都是正负 1/2；留一后的差都是正负 2/3。这里刚好放大为 4/3 倍，不是多学到一道题。" /></figure>
<p><strong>两边一起比较</strong>含自己的差都是正负 1/2；留一后的差都是正负 2/3。这里刚好放大为 4/3 倍，不是多学到一道题。</p>
</div>
</div>
</form>

<details><summary>哪种基线不改期望？为什么含自身时出现 (G−1)/G？</summary>

记 $g_i=\nabla\log\pi_\theta(y_i\mid x)$。给定题目，不随这条动作变的基线 $b(x)$ 当作停梯度的权重。因为概率和是 1，

$$
\mathbb E[b(x)g_i\mid x]=b(x)\nabla\sum_y\pi_\theta(y\mid x)=0.
$$

所以这种减法不改变期望梯度。若是逐词动作，基线可看当前前缀，但不能偷看这一步选了什么。估计的方差可能减小，也可能变大。

令给定题目后的回答独立同分布，奖励逐条计算。不除标准差、不按随机长度平均、不裁比率；其他回答的奖励和本条的 $g_i$ 独立，交叉项期望为零。组均值里只有本条的 $r_i/G$ 留下来，于是

$$
\mathbb E[(r_i-\bar r)g_i\mid x]=\frac{G-1}{G}\mathbb E[r_i g_i\mid x].
$$

固定组大小时只是统一缩小；若不同题有不同 $G$，连相对题权也会变。留一法 $b_{-i}=\sum_{j\ne i}r_j/(G-1)$ 要求 $G>1$，可去掉这处自包含。回到字面判卷的 $[1,0,0,0]$，留一优势为 $[1,-1/3,-1/3,-1/3]$。再除随机标准差就不是这个推导了。

</details>

### 最难的题要除以零，会不会统治更新？

<form class="rag-reel" id="flat-group" tabindex="-1" aria-labelledby="flat-group-title">
<div class="rag-toolbar">
<strong id="flat-group-title">重复试答：分差变小，还是分差消失？</strong>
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
<figure class="diagram" id="flat-group-full" title="比较三份独立的判分结果"><img src="assets/diagrams/flat-group.svg" width="480" height="400" alt="每排都是同一道题的四次作答。只看不同得分分布，不把它们拼成模型训练曲线。" /></figure>
<p><strong>比较三份独立的判分结果</strong>每排都是同一道题的四次作答。只看不同得分分布，不把它们拼成模型训练曲线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="flat-group-1" title="1 / 4　两对两错"><img src="assets/diagrams/flat-group-1.svg" width="480" height="400" alt="均值和总体标准差都是 0.5。暂不加稳定项，甲比均值高 0.5，标准分为 1。" /></figure>
<p><strong>两对两错</strong>均值和总体标准差都是 0.5。暂不加稳定项，甲比均值高 0.5，标准分为 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="flat-group-2" title="2 / 4　只有甲对"><img src="assets/diagrams/flat-group-2.svg" width="480" height="400" alt="甲超过均值 0.75，标准差约 0.433，标准分约 1.732。保留了正负差异，才谈得上放大。" /></figure>
<p><strong>只有甲对</strong>甲超过均值 0.75，标准差约 0.433，标准分约 1.732。保留了正负差异，才谈得上放大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="flat-group-3" title="3 / 4　现在四条都错"><img src="assets/diagrams/flat-group-3.svg" width="480" height="400" alt="分母降到零，四个分子也一起归零。直接算是 0/0，不能画成一根无限长的负柱。" /></figure>
<p><strong>现在四条都错</strong>分母降到零，四个分子也一起归零。直接算是 0/0，不能画成一根无限长的负柱。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="flat-group-4" title="4 / 4　给分母加 0.0001"><img src="assets/diagrams/flat-group-4.svg" width="480" height="400" alt="全错组和全对组各自中心化后都是四个零。稳定项使这里能算，却分不出哪条更好。两组实际正确率仍截然相反。" /></figure>
<p><strong>给分母加 0.0001</strong>全错组和全对组各自中心化后都是四个零。稳定项使这里能算，却分不出哪条更好。两组实际正确率仍截然相反。</p>
</div>
</div>
</form>

独立二元试答，长期成功概率若是 $p$，长期标准差是 $\sqrt{p(1-p)}$。靠两端时它小。可你手里拿到的是**有限的一组**，同一批决定分子和分母，不能把长期标准差直接代入。取第 20 页的做法，两对两错时优势大小实际是 $0.5/0.5001\approx0.9998$；整组同分时是 0，独立的偏移惩罚仍可能有梯度。

单条一组也比不起来。总体标准差能算出 0，但若库用样本方差，只有一个数时已经除以 0，给未定义值再加一点也没用。**稳定常数解决的是除零，不会凭空造出第二种结果。** [课堂 18:20–19:12 的代码](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p20) · [20:06–25:56 的两处分母](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p23)。

## 3. 哪个概率能动？把三个版本分开

只看乙写到某个前缀时，接下来正好选中的那个词元。出卷时的模型给它 **0.50**。正式更新前，用目前参数再算，还是 **0.50**。另有一份希望别离得太远的参照，给它 **0.25**。该拿哪个当分母？

<form class="rag-reel" id="ratio-one" tabindex="-1" aria-labelledby="ratio-one-title">
<div class="rag-toolbar">
<strong id="ratio-one-title">同一个词、同一个前缀，移动哪根刻度？</strong>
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
<figure class="diagram" id="ratio-one-full" title="看冻结的两根线"><img src="assets/diagrams/ratio-one.svg" width="480" height="400" alt="old 留住采样时的条件概率。current 是唯一参与这次策略更新的参数。ref 是可选的偏移参照，不负责证明谁生成了乙。" /></figure>
<p><strong>看冻结的两根线</strong>old 留住采样时的条件概率。current 是唯一参与这次策略更新的参数。ref 是可选的偏移参照，不负责证明谁生成了乙。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ratio-one-1" title="1 / 4　存下 old"><img src="assets/diagrams/ratio-one-1.svg" width="480" height="400" alt="生成时给这个词 0.50。把数连同版本和采样设置留下来。后面不会让它跟着当前模型再算一遍。" /></figure>
<p><strong>存下 old</strong>生成时给这个词 0.50。把数连同版本和采样设置留下来。后面不会让它跟着当前模型再算一遍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ratio-one-2" title="2 / 4　在原处求导"><img src="assets/diagrams/ratio-one-2.svg" width="480" height="400" alt="current 也在 0.50，比率是 1。把当前概率试着加到 0.51，固定分母后比率就到 1.02；原点斜率并非零。" /></figure>
<p><strong>在原处求导</strong>current 也在 0.50，比率是 1。把当前概率试着加到 0.51，固定分母后比率就到 1.02；原点斜率并非零。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ratio-one-3" title="3 / 4　放进另一把尺"><img src="assets/diagrams/ratio-one-3.svg" width="480" height="400" alt="还在原来的 0.50 上，ref 是 0.25。当前除旧为 1，当前除参考却为 2。两个问题，不能换分母。" /></figure>
<p><strong>放进另一把尺</strong>还在原来的 0.50 上，ref 是 0.25。当前除旧为 1，当前除参考却为 2。两个问题，不能换分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ratio-one-4" title="4 / 4　一次更新以后"><img src="assets/diagrams/ratio-one-4.svg" width="480" height="400" alt="假设 current 移到 0.70。若还用这一条乙，旧值仍是 0.50，比率已到 1.40。ref 仍在 0.25，没有自动追过来。" /></figure>
<p><strong>一次更新以后</strong>假设 current 移到 0.70。若还用这一条乙，旧值仍是 0.50，比率已到 1.40。ref 仍在 0.25，没有自动追过来。</p>
</div>
</div>
</form>

在算梯度的点上 **current 和 old 数值相同**，不等于两个量在计算图里连着同一条线。动分子不动分母，比例会动；分子分母同动永远相消，或把整项直接写成常数 1，才会切断这条学习路径。

<details><summary>对谁求导？同一处的斜率为什么既能是 2，又能是 1？</summary>

把当前概率写作 $p$，旧值固定为 $b$，当前对数概率为 $\ell=\log p$。

$$
\rho=p/b=\exp(\ell-\log b),\qquad
\frac{\partial\rho}{\partial p}=1/b,\quad
\frac{\partial\rho}{\partial\ell}=\rho.
$$

在 $b=p=0.5$，对概率求导得 2，对对数概率求导得 1。对模型参数则是 $\nabla_\theta\rho=\rho\nabla_\theta\log\pi_\theta$。这也是为什么即时更新时可用加权对数概率取得相同的局部策略梯度，而不是把带梯度的项扔掉。

行为策略不止是权重版本。温度、top-p、允许的词集合、停止条件都会改变实际采样分布。若除数并非真实的生成概率，或候选在旧分布中没有支持，就不能声称这是精确的重要性校正。每步都要在**同一前缀、同一已选动作**上比，不能拿两次不同续写的最高分相除。

</details>

**还有一个方向容易弄反。** 衡量偏移时，经常关心的是当前到参考的 KL，单个采样词的对数比可以是负的。算偏移的那条路和刚才估计新旧变化的比率不同；[资料用两个可能的词复算 KL](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=kl-shift)，会看到为什么换一批旧样本，均值也会换。[课堂 09:36–10:25 的负值截断](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p14)是特定实现的处理，不是 KL 定义。

<details><summary>把这一轮摊开：哪里停梯度，谁跟着下一轮走？</summary>

<figure class="diagram" id="rlvr-contract" title="从选题到独立复核 · 一轮 RLVR"><img src="assets/rlvr-contract.svg" width="560" height="650" alt="旧策略生成回答，验证器和组统计提供固定权重，参考提供偏移约束，当前策略更新，再决定重采或评估旧数据。" /></figure>

- 先分开训练题与独立评测题，再选难度。保存旧权重身份、每个生成动作的旧 log 概率、采样和终止约定。
- 在当次策略更新里，评分器的输出、组统计、优势、旧概率和参考概率不反传。参考若使用，按配方另定刷新周期；[资料的算法 1](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks)把两个复制时刻分开。
- 总奖励还要和独立正确率、计算预算、随机种子及错误类型并列记录。只剩一条 reward 曲线，就分不清究竟变的是采样还是评分。

</details>

## 4. 比率出了区间，为什么有时还留着梯度？

另做一个局部对照，把优势暂定为 **+2 或 −2**，不是刚才四个人的标准分。允许的比较带取 0.8 到 1.2。先算原概率比乘优势，再把**概率比**夹到比较带里，也乘同一个优势；最后拿两项中**较小**的那个作最大化目标。先猜：比率已经是 1.4，遇到负优势，会被压回去吗？

<form class="rag-reel" id="clip-sign" tabindex="-1" aria-labelledby="clip-sign-title">
<div class="rag-toolbar">
<strong id="clip-sign-title">同一个比率换个符号，选中的分支会变吗？</strong>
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
<figure class="diagram" id="clip-sign-full" title="先看竖带，再找实心点"><img src="assets/diagrams/clip-sign.svg" width="480" height="400" alt="上下两排是优势 +2、−2。浅色带是比率 0.8 到 1.2。实心点在真正采用的目标上，空心点是没被选中的候选。" /></figure>
<p><strong>先看竖带，再找实心点</strong>上下两排是优势 +2、−2。浅色带是比率 0.8 到 1.2。实心点在真正采用的目标上，空心点是没被选中的候选。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="clip-sign-1" title="1 / 4　正优势，比率 1.4"><img src="assets/diagrams/clip-sign-1.svg" width="480" height="400" alt="原乘积 2.8，截断后 2.4，取 2.4。右侧走平，继续提高这一个比率不再多得好处。" /></figure>
<p><strong>正优势，比率 1.4</strong>原乘积 2.8，截断后 2.4，取 2.4。右侧走平，继续提高这一个比率不再多得好处。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="clip-sign-2" title="2 / 4　正优势，比率 0.6"><img src="assets/diagrams/clip-sign-2.svg" width="480" height="400" alt="原来是 1.2，截断给出 1.6，留下 1.2。好动作概率反而降了，还得让这次坏变化付代价。" /></figure>
<p><strong>正优势，比率 0.6</strong>原来是 1.2，截断给出 1.6，留下 1.2。好动作概率反而降了，还得让这次坏变化付代价。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="clip-sign-3" title="3 / 4　负优势，比率 0.6"><img src="assets/diagrams/clip-sign-3.svg" width="480" height="400" alt="原来是 −1.2，截断后是 −1.6。较小的是 −1.6。左侧走平，继续压低坏动作不再得益。" /></figure>
<p><strong>负优势，比率 0.6</strong>原来是 −1.2，截断后是 −1.6。较小的是 −1.6。左侧走平，继续压低坏动作不再得益。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="clip-sign-4" title="4 / 4　负优势，比率 1.4"><img src="assets/diagrams/clip-sign-4.svg" width="480" height="400" alt="原来是 −2.8，截断后是 −2.4，留下 −2.8。该减弱的动作反而变常见，这一段仍有斜率。" /></figure>
<p><strong>负优势，比率 1.4</strong>原来是 −2.8，截断后是 −2.4，留下 −2.8。该减弱的动作反而变常见，这一段仍有斜率。</p>
</div>
</div>
</form>

这里的 clip 只限制**沿有利方向继续走**的激励。比率本身可以越界，别的样本、参考惩罚、共享参数和优化器动量也可以继续改概率。把优势硬裁到这个区间，连负号都会丢掉。把参数梯度按范数缩短，则是另一层操作。

<details><summary>把图上的两条折线写成一个式子</summary>

$$
\begin{aligned}
\bar\rho&=\operatorname{clip}(\rho,1-\epsilon,1+\epsilon),\\
f(\rho,A)&=\min(\rho A,\bar\rho A)\\
&=\begin{cases}
A\min(\rho,1+\epsilon),&A\ge0,\\
A\max(\rho,1-\epsilon),&A<0.
\end{cases}
\end{aligned}
$$

这里 $\epsilon=0.2$ 是比率裁剪参数，和标准差旁的 $\delta=10^{-4}$ 无关。拐点两侧分别讨论导数；不在折点上要求唯一斜率。转成最小化损失要整体变号。

</details>

若乙相邻两步的比率分别是 1.4 和 0.7，连乘只有 **0.98**。整条看很接近 1，逐步看却都越界。逐词裁剪、整条裁剪、用平均对数比再取指数，度量的变化不同。逐词代理目标也不等于对所有离策略轨迹做了完整的无偏修正。[课堂 06:04–06:50 的裁剪口误](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p07) · [资料：两篇报告写的是同一层比率吗？](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)

## 5. 让每条回答一样重要，还是让每个词一样重要？

回到剪纸题。同一批答案、同一组优势，先取比率 1，不加 KL。甲乙每个有效动作的项都是 +1，丙丁都是 −1。先别急着求平均：**题目本身算不算模型交出的答案？**

<form class="rag-reel" id="one-mask" tabindex="-1" aria-labelledby="one-mask-title">
<div class="rag-toolbar">
<strong id="one-mask-title">只看甲，哪两个位置该收到奖励？</strong>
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
<figure class="diagram" id="one-mask-full" title="一行是输入，一行是预测对象"><img src="assets/diagrams/one-mask.svg" width="480" height="400" alt="把题目缩成两格，甲的两个动作记作答、止。为了和长回答排在一起，再补两格。找出应该进入分母的两个位置。" /></figure>
<p><strong>一行是输入，一行是预测对象</strong>把题目缩成两格，甲的两个动作记作答、止。为了和长回答排在一起，再补两格。找出应该进入分母的两个位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-mask-1" title="1 / 4　摆好未移位的记录"><img src="assets/diagrams/one-mask-1.svg" width="480" height="400" alt="先读题一、题二，再看到答和止，最后是两个补位。止是这次真实生成的结束动作。" /></figure>
<p><strong>摆好未移位的记录</strong>先读题一、题二，再看到答和止，最后是两个补位。止是这次真实生成的结束动作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-mask-2" title="2 / 4　预测目标左移一格"><img src="assets/diagrams/one-mask-2.svg" width="480" height="400" alt="输入题二时预测的是答，输入答时预测的是止。题一预测题二，那是题目本身，不算作答。" /></figure>
<p><strong>预测目标左移一格</strong>输入题二时预测的是答，输入答时预测的是止。题一预测题二，那是题目本身，不算作答。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-mask-3" title="3 / 4　按目标的位置选"><img src="assets/diagrams/one-mask-3.svg" width="480" height="400" alt="只保留指向答和止的两列。开头的题二、末尾的两个补位都不进损失分母。这条的有效长度仍然是 2。" /></figure>
<p><strong>按目标的位置选</strong>只保留指向答和止的两列。开头的题二、末尾的两个补位都不进损失分母。这条的有效长度仍然是 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-mask-4" title="4 / 4　不能只按编号删"><img src="assets/diagrams/one-mask-4.svg" width="480" height="400" alt="假设止和补位共用一个编号，按编号删会误丢真的止，只剩 1 格。按原始边界保留两格才对。" /></figure>
<p><strong>不能只按编号删</strong>假设止和补位共用一个编号，按编号删会误丢真的止，只剩 1 格。按原始边界保留两格才对。</p>
</div>
</div>
</form>

掩码（mask）说明哪些目标真是模型在这次回答中做的动作。若是碰到长度上限而截断，就不是自然结束；不能凭空补一个它没选过的结束动作。解析有没有拿到末答，截断记录是否保留，末端是否还需估值，都要另定规则。这个示例为了说明边界，特意保留生成的结束动作，不是在建议给每个作业样本额外插一个结束符。

<form class="rag-reel" id="length-weights" tabindex="-1" aria-labelledby="length-weights-title">
<div class="rag-toolbar">
<strong id="length-weights-title">同样 20 格，换一个分母，甲还抵得过丁吗？</strong>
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
<figure class="diagram" id="length-weights-full" title="比较整行分到的权重"><img src="assets/diagrams/length-weights.svg" width="480" height="400" alt="上方保留四条有效长度。看下方各行向右或向左伸出的总贡献。先预测：四张答卷两正两负，平均一定是零吗？" /></figure>
<p><strong>比较整行分到的权重</strong>上方保留四条有效长度。看下方各行向右或向左伸出的总贡献。先预测：四张答卷两正两负，平均一定是零吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-weights-1" title="1 / 4　先不除"><img src="assets/diagrams/length-weights-1.svg" width="480" height="400" alt="按行累加，甲 +2、乙 +4，丙 −6、丁 −8。正的一侧 6 格，负的一侧 14 格。相加是 −8。" /></figure>
<p><strong>先不除</strong>按行累加，甲 +2、乙 +4，丙 −6、丁 −8。正的一侧 6 格，负的一侧 14 格。相加是 −8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-weights-2" title="2 / 4　先按各自长度平均"><img src="assets/diagrams/length-weights-2.svg" width="480" height="400" alt="每一行都变成正负 1，再各占四分之一。甲与丁的整行贡献大小相等，最后是零。" /></figure>
<p><strong>先按各自长度平均</strong>每一行都变成正负 1，再各占四分之一。甲与丁的整行贡献大小相等，最后是零。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-weights-3" title="3 / 4　都除以固定预算"><img src="assets/diagrams/length-weights-3.svg" width="480" height="400" alt="每条预留 8 格，四条合计 32。真实动作照算，空位不补损失。此时丁有甲的四倍重，结果是 −8/32。" /></figure>
<p><strong>都除以固定预算</strong>每条预留 8 格，四条合计 32。真实动作照算，空位不补损失。此时丁有甲的四倍重，结果是 −8/32。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-weights-4" title="4 / 4　只除以已用的格子"><img src="assets/diagrams/length-weights-4.svg" width="480" height="400" alt="全批实际用了 20 格，结果是 −8/20。相对权重仍是四倍，绝对数值又变了。没有一个答案被重新生成。" /></figure>
<p><strong>只除以已用的格子</strong>全批实际用了 20 格，结果是 −8/20。相对权重仍是四倍，绝对数值又变了。没有一个答案被重新生成。</p>
</div>
</div>
</form>

同一批得出 **0、−0.25、−0.40**，差别不在判卷。第一种每条都先平分同一份额，甲的一个动作拿 $1/8$，丁的一个动作只拿 $1/32$。正优势下短的好回答每词加强得多；负优势下长的坏回答每词受罚较轻。另两种每词分别拿固定的 $1/32$ 或 $1/20$，不管来自哪一行。

这也解释了[课堂 38:25–40:02 那次追问](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=length-qa)。要看**答对和答错各自的长度**。少走几步还能做对，确实省钱；若挤掉必要步骤，准确率也会掉。错答每个词受到的负权重小，并不说明整条损失会随着长度增长而归零，因为求和项也变多。不能把这里算出的标量当成梯度大小。

<details><summary>三种归约的通式与两条回答的复核题</summary>

记 $a_{it}$ 为第 $i$ 条第 $t$ 个有效词元的目标项，$L_i$ 为实际有效长度且大于零，$L_0$ 为固定额度，$N$ 为回答条数。以下按最大化写：

$$
\begin{aligned}
S_{\rm seq}&=\frac1N\sum_i\frac1{L_i}\sum_t a_{it},\\
S_{\rm const}&=\frac{\sum_{i,t}a_{it}}{NL_0},\\
S_{\rm tok}&=\frac{\sum_{i,t}a_{it}}{\sum_i L_i}.
\end{aligned}
$$

只抽出甲、丙，保持现成项不重算优势，另把固定额度定为 6。每条平均仍得 $(1-1)/2=0$；固定分母得 $(2-6)/12=-1/3$；有效动作平均得 $(2-6)/8=-1/2$。对一个固定批，后两者只差尺度；换批后若长度改变，尺度比也变。第一种连同一批里的相对权重都改了。只调一次学习率不能通用地把三者互换。

若分成微批，先各自除以自己的有效词数，再等权平均微批，也可能偷偷改掉目标。例如只让甲乙在一个微批、丙丁在另一个，各组词平均正好为 +1、−1，等权平均得 0，不是全批的 −0.40。还原全批就要按 6 和 14 的有效数来加权。

</details>

[课堂 21:48–25:56：Dr. GRPO 改了哪两处](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p23) · [资料：让两种平均先相等，再亲手构造反例](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-average)。

## 6. 想让模型省字，直接奖励短回答行不行？

这次有意做一个**独立长度实验**：仍用同样四个末答和对错次序，只把过程改成 2、4、7、14 格。别把这次长度带回刚才的 20 格。Kimi 课堂案例不是只换损失分母，而是另外给长短打分。先猜：丙答错了，写 7 格，比平均还长，会扣长度分吗？

<form class="rag-reel" id="kimi-length" tabindex="-1" aria-labelledby="kimi-length-title">
<div class="rag-toolbar">
<strong id="kimi-length-title">一把长度尺，两个“中间”</strong>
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
<figure class="diagram" id="kimi-length-full" title="看丙在两条线的哪一边"><img src="assets/diagrams/kimi-length.svg" width="480" height="400" alt="短的一侧给正确回答加分，长的一侧扣分。错误回答拿不到正的长度分。图里只画长度这一项。" /></figure>
<p><strong>看丙在两条线的哪一边</strong>短的一侧给正确回答加分，长的一侧扣分。错误回答拿不到正的长度分。图里只画长度这一项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kimi-length-1" title="1 / 4　钉住最短和最长"><img src="assets/diagrams/kimi-length-1.svg" width="480" height="400" alt="最短 2，最长 14，相距 12。尺上两端的长度分分别是 +0.5 和 −0.5。" /></figure>
<p><strong>钉住最短和最长</strong>最短 2，最长 14，相距 12。尺上两端的长度分分别是 +0.5 和 −0.5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kimi-length-2" title="2 / 4　把中点放在 8"><img src="assets/diagrams/kimi-length-2.svg" width="480" height="400" alt="两端平均是 8，四条的算术平均却是 6.75。丙在 7，正好夹在两条线之间。" /></figure>
<p><strong>把中点放在 8</strong>两端平均是 8，四条的算术平均却是 6.75。丙在 7，正好夹在两条线之间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kimi-length-3" title="3 / 4　先不管对错"><img src="assets/diagrams/kimi-length-3.svg" width="480" height="400" alt="把每个长度放上斜线。甲、乙、丙、丁的原始长度分依次是 1/2、1/3、1/12、−1/2。" /></figure>
<p><strong>先不管对错</strong>把每个长度放上斜线。甲、乙、丙、丁的原始长度分依次是 1/2、1/3、1/12、−1/2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kimi-length-4" title="4 / 4　把错答正分抹掉"><img src="assets/diagrams/kimi-length-4.svg" width="480" height="400" alt="丙拿到 0，不扣也不奖；丁仍扣 1/2。继续压短丙也没有额外好处，免得学成遇到难题就放弃。" /></figure>
<p><strong>把错答正分抹掉</strong>丙拿到 0，不扣也不奖；丁仍扣 1/2。继续压短丙也没有额外好处，免得学成遇到难题就放弃。</p>
</div>
</div>
</form>

这里改变了**奖励本身**，不是把已有的奖励分给更多或更少的词。只看这一项，正确回答有理由更简练，错答只要不在过长那边就不再挨罚。所有回答一样长时没有这把尺，原公式分母是零；若自行约定该批关闭长度项，要明说这是自己的选择。[课堂 46:25–49:10 的几何题例子](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p43)。

<details><summary>课件的长度式子和平方替代目标分别管什么？</summary>

按课件第 43 页，$L_{\max}>L_{\min}$ 时，

$$
\lambda_i=\tfrac12-\frac{L_i-L_{\min}}{L_{\max}-L_{\min}},\qquad
b_i=\begin{cases}\lambda_i,&\text{正确},\\\min(0,\lambda_i),&\text{错误}.\end{cases}
$$

而[第 42 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p42)问的是策略怎么学。设参照分布为 $b$，偏离代价强度 $\tau>0$；固定题目，允许在分布空间直接求最优解，则 $p^*\propto b\exp(r/\tau)$，也即 $r-\tau\log Z=\tau\log(p^*/b)$，其中 $Z$ 使所有概率加起来是 1。Kimi 案例将两边的差平方，用当前策略替换最优策略，构造可优化的误差。课件最后写出减同题平均奖励的策略梯度，另加对数比平方的约束。均值是估计中的比较基准，通常不等于 $\tau\log Z$。最优时满足一个等式，不代表改成平方损失后有限步的轨迹一样，更不等于沿用了 PPO 的裁剪。

</details>

## 7. 只买得起 64 条试答，该把钱花在哪儿？

还拿剪纸题作比方。假如某一版策略只有一成机会交出能过关的答案，连续八次全错，是不是应该把这道题永久删掉？先分开三件事：**筛题**想知道留下谁，**训练**需要能互相比较的答案，**评测**要说清允许模型试几次。

<form class="rag-reel" id="sample-window" tabindex="-1" aria-labelledby="sample-window-title">
<div class="rag-toolbar">
<strong id="sample-window-title">八次里见过成功，就一定能给组内信号吗？</strong>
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
<figure class="diagram" id="sample-window-full" title="分开数全错、混合、全对"><img src="assets/diagrams/sample-window.svg" width="480" height="400" alt="独立二元试答，每条的成功概率相同。只有中间那段同时见到成功和失败。两边对训练都没分差，但需要的补救完全不同。" /></figure>
<p><strong>分开数全错、混合、全对</strong>独立二元试答，每条的成功概率相同。只有中间那段同时见到成功和失败。两边对训练都没分差，但需要的补救完全不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sample-window-1" title="1 / 4　成功率只有 1%"><img src="assets/diagrams/sample-window-1.svg" width="480" height="400" alt="八次大多全错。混合组只有约 7.73%。给这种题更多预算，仍很可能没有一次可用的正例。" /></figure>
<p><strong>成功率只有 1%</strong>八次大多全错。混合组只有约 7.73%。给这种题更多预算，仍很可能没有一次可用的正例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sample-window-2" title="2 / 4　成功率升到 10%"><img src="assets/diagrams/sample-window-2.svg" width="480" height="400" alt="混合组约 56.95%，全错仍约 43.05%。一次 best-of-8 失败，不能证明这类题从来做不出来。" /></figure>
<p><strong>成功率升到 10%</strong>混合组约 56.95%，全错仍约 43.05%。一次 best-of-8 失败，不能证明这类题从来做不出来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sample-window-3" title="3 / 4　成功率正好一半"><img src="assets/diagrams/sample-window-3.svg" width="480" height="400" alt="混合组约 99.22%。全错与全对各占约 0.39%，前者完全没解出，后者已经做得很好。" /></figure>
<p><strong>成功率正好一半</strong>混合组约 99.22%。全错与全对各占约 0.39%，前者完全没解出，后者已经做得很好。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sample-window-4" title="4 / 4　成功率高到 99%"><img src="assets/diagrams/sample-window-4.svg" width="480" height="400" alt="又只有约 7.73% 的组能比较，这回大多是全对。若只报零优势组的比例，看不出是太难还是太容易。" /></figure>
<p><strong>成功率高到 99%</strong>又只有约 7.73% 的组能比较，这回大多是全对。若只报零优势组的比例，看不出是太难还是太容易。</p>
</div>
</div>
</form>

同样 64 条回答，每题 8 条能摊给 8 道题；每题 16 条只能看 4 道。组大一些，统计量可能更稳，题目却更少。若题目的长度和工具费用不同，回答数相同也不等于算力相同。

<details><summary>把“至少一次”“有对有错”和“这道题被保留”各算一遍</summary>

设每次独立，成功率为 $p$，同题尝试 $G$ 次。

$$
\begin{aligned}
P(\text{全错})&=(1-p)^G,\\
P(\text{至少一次对})&=1-(1-p)^G,\\
P(\text{混合})&=1-(1-p)^G-p^G.
\end{aligned}
$$

当 $p=0.1,G=8$ 时，三数依次是 0.43046721、0.56953279、0.56953278。后两项极接近，但相差的是八次全对的概率。$p=0.5$ 时，若只留八次都不过的题，留存率仅 0.00390625。训练题总体会被改变。现实中的相关采样、同类错误和判卷噪声，会让这个独立模型失效。

pass@8 只问有没有一条对，实际要返回正确的那条还得选得出来；让打分器选最优、按答案票数选、给定真值事后查有无成功，不能共用一个标签。看[资料里的八票反例](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=vote-eight)。本讲[41:29–43:53](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p41)也要区分课上八次筛题的例子和报告摘录里十次估难度的办法。

</details>

### 四条一起等，还是写完一条就更新？

<form class="rag-reel" id="lag-batch" tabindex="-1" aria-labelledby="lag-batch-title">
<div class="rag-toolbar">
<strong id="lag-batch-title">还是 2、4、6、8 格，最慢的一条何时变旧？</strong>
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
<figure class="diagram" id="lag-batch-full" title="比较两条调度线"><img src="assets/diagrams/lag-batch.svg" width="480" height="400" alt="假想四条同时从版本 0 开始，每格花一拍，不计传输和更新耗时。这里只比较版本，不拿这个简化模型预测真实速度。" /></figure>
<p><strong>比较两条调度线</strong>假想四条同时从版本 0 开始，每格花一拍，不计传输和更新耗时。这里只比较版本，不拿这个简化模型预测真实速度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lag-batch-1" title="1 / 4　甲先交卷"><img src="assets/diagrams/lag-batch-1.svg" width="480" height="400" alt="两拍时甲完成，乙、丙、丁各只写了两格。若整批同步，甲的槽位还得等六拍。" /></figure>
<p><strong>甲先交卷</strong>两拍时甲完成，乙、丙、丁各只写了两格。若整批同步，甲的槽位还得等六拍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lag-batch-2" title="2 / 4　前两条刚好齐了"><img src="assets/diagrams/lag-batch-2.svg" width="480" height="400" alt="四拍时乙也完成。先累计甲乙的梯度，参数仍是版本 0。丙、丁继续用同一个生成快照。" /></figure>
<p><strong>前两条刚好齐了</strong>四拍时乙也完成。先累计甲乙的梯度，参数仍是版本 0。丙、丁继续用同一个生成快照。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lag-batch-3" title="3 / 4　此处另试一次提前更新"><img src="assets/diagrams/lag-batch-3.svg" width="480" height="400" alt="若四拍时就用甲乙更新，当前变成版本 1。丙丁仍由冻结的版本 0 生成，不能给它们的记录改签名。" /></figure>
<p><strong>此处另试一次提前更新</strong>若四拍时就用甲乙更新，当前变成版本 1。丙丁仍由冻结的版本 0 生成，不能给它们的记录改签名。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lag-batch-4" title="4 / 4　同样的四张卷，两种版本关系"><img src="assets/diagrams/lag-batch-4.svg" width="480" height="400" alt="到八拍，整批最后才更新，求导时四条都来自当前版本。提前更新那条线，后两张交来时已经旧了一版。" /></figure>
<p><strong>同样的四张卷，两种版本关系</strong>到八拍，整批最后才更新，求导时四条都来自当前版本。提前更新那条线，后两张交来时已经旧了一版。</p>
</div>
</div>
</form>

假设四个槽不补新任务，整批等齐要花 $4\times8=32$ 个槽位拍，真在生成的只有 20 个，利用率 62.5%。分批可以少等，但也可能引入策略滞后。**一批拆 32 个微批、累积完只更新一次**，与每个微批都更新是两回事。前者可保持同一个参数点；后者从第二步起就要面对旧数据。

实际还有训练和推理框架的切换、权重传输、工具耗时。截断最慢的一条能省时，也可能正好截掉它快要写出的答案。[课堂 51:20–54:19](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p45) · [资料：为什么一次 rollout 可以有 16 次更新](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-batch)。

## 8. 答卷里多了一次工具返回，还能给每个词都发奖吗？

把剪纸题交给一个可以用计算器的助手。它先发起运算，环境返回 `0.25`，它据此作答。若拿整段日志当成它写的文本，连工具给出的正确结果也被当成模型自己选对了。先沿图追踪谁写了哪一段。

<form class="rag-reel" id="tool-actions" tabindex="-1" aria-labelledby="tool-actions-title">
<div class="rag-toolbar">
<strong id="tool-actions-title">一条会调用工具的轨迹，哪些格子是模型写的？</strong>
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
<figure class="diagram" id="tool-actions-full" title="两种颜色表示两个作者"><img src="assets/diagrams/tool-actions.svg" width="480" height="400" alt="蓝色来自外部，绿色由模型选择。箭头是信息传递，不代表每一步都要对模型求梯度。" /></figure>
<p><strong>两种颜色表示两个作者</strong>蓝色来自外部，绿色由模型选择。箭头是信息传递，不代表每一步都要对模型求梯度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tool-actions-1" title="1 / 4　给出题目"><img src="assets/diagrams/tool-actions-1.svg" width="480" height="400" alt="环境提供剪纸题。模型只能以题目为条件，不能因为最后答对就把题目也当成自己的正确动作。" /></figure>
<p><strong>给出题目</strong>环境提供剪纸题。模型只能以题目为条件，不能因为最后答对就把题目也当成自己的正确动作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tool-actions-2" title="2 / 4　发出一次请求"><img src="assets/diagrams/tool-actions-2.svg" width="480" height="400" alt="模型选择调用计算器，并给出要算的表达式。调用本身属于它的动作，可以计入策略损失。" /></figure>
<p><strong>发出一次请求</strong>模型选择调用计算器，并给出要算的表达式。调用本身属于它的动作，可以计入策略损失。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tool-actions-3" title="3 / 4　工具返回 0.25"><img src="assets/diagrams/tool-actions-3.svg" width="480" height="400" alt="数值由环境写入记录。它改变后面的条件，但这一格不进入模型动作的分母。" /></figure>
<p><strong>工具返回 0.25</strong>数值由环境写入记录。它改变后面的条件，但这一格不进入模型动作的分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tool-actions-4" title="4 / 4　模型提交 1/4"><img src="assets/diagrams/tool-actions-4.svg" width="480" height="400" alt="最后的回答又是模型动作。四个事件中两段由模型控制；真实分母数这两段的有效动作词元，不是简单数两个事件。" /></figure>
<p><strong>模型提交 1/4</strong>最后的回答又是模型动作。四个事件中两段由模型控制；真实分母数这两段的有效动作词元，不是简单数两个事件。</p>
</div>
</div>
</form>

若任务要求独立修复一个旧缺陷，环境却泄露后来的修复，奖励提高只说明它能得到过关结果。先隔离答案、保护测试和初始状态、记录工具操作，再在独立环境复核。不仅要问“测试过了没”，还要问“它在什么条件下过的”。形式证明同样得查命题与允许的假设，不能把[课堂 65:34–69:11 的经历](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p60)写成已经定位的编译器缺陷。

### 分数升，合格率降，能同时发生吗？

<form class="rag-reel" id="reward-flip" tabindex="-1" aria-labelledby="reward-flip-title">
<div class="rag-toolbar">
<strong id="reward-flip-title">另外两批各 100 份，检查判卷错误</strong>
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
<figure class="diagram" id="reward-flip-full" title="别把通过人数当作合格人数"><img src="assets/diagrams/reward-flip.svg" width="480" height="400" alt="这是独立构造的计数例，不是四张剪纸答卷的后续训练记录。每个小格是一份，四种色块按判定交集排列。" /></figure>
<p><strong>别把通过人数当作合格人数</strong>这是独立构造的计数例，不是四张剪纸答卷的后续训练记录。每个小格是一份，四种色块按判定交集排列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reward-flip-1" title="1 / 4　先看策略 A 的真值"><img src="assets/diagrams/reward-flip-1.svg" width="480" height="400" alt="独立复核有 90 份合格，10 份不合格。先把这条真值边界记住。" /></figure>
<p><strong>先看策略 A 的真值</strong>独立复核有 90 份合格，10 份不合格。先把这条真值边界记住。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reward-flip-2" title="2 / 4　叠上 A 的判卷结果"><img src="assets/diagrams/reward-flip-2.svg" width="480" height="400" alt="真合格里放过 78，错拒 12；不合格里误放 2。所以程序显示通过 80，不是 90。" /></figure>
<p><strong>叠上 A 的判卷结果</strong>真合格里放过 78，错拒 12；不合格里误放 2。所以程序显示通过 80，不是 90。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reward-flip-3" title="3 / 4　换到策略 B 的真值"><img src="assets/diagrams/reward-flip-3.svg" width="480" height="400" alt="另取 100 份，合格只有 70。现在判卷器如果变得更常接受错误答案，分数会怎样？" /></figure>
<p><strong>换到策略 B 的真值</strong>另取 100 份，合格只有 70。现在判卷器如果变得更常接受错误答案，分数会怎样？</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reward-flip-4" title="4 / 4　叠上 B 的判卷结果"><img src="assets/diagrams/reward-flip-4.svg" width="480" height="400" alt="真合格放过 68，错拒 2，另误放 27。通过数变 95。程序涨 15 个百分点，真实合格率却降 20 个百分点。" /></figure>
<p><strong>叠上 B 的判卷结果</strong>真合格放过 68，错拒 2，另误放 27。通过数变 95。程序涨 15 个百分点，真实合格率却降 20 个百分点。</p>
</div>
</div>
</form>

把失败原因按顺序分开：题意和判分规则一致吗？是不是提取错了末答？执行环境、单位、等价条件、测试范围和超时是否合适？模型能否看到或改动本不该接触的评分依据？仅看平均奖励，回答不了其中任何一问。

## 9. 拿到一份模型报告，先遮住最后的总分

拿刚才的三个开关去读报告：**谁生成、谁评分、哪一项被平均掉了？** 再检查论文有没有做过你想象中的对照。

| 看到一句话 | 翻回去找什么 | 最多能说到哪里 |
| --- | --- | --- |
| R1-Zero 没用 SFT | [起点和长度上限](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-cap) | 已有强基座的这条后训练路线没先 SFT；不是从随机参数学起。变长、自我纠正的词和答对率一起变化，没有隔离因果。 |
| 过程监督不必要 | [Math 的逐步归属](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=step-returns)与[R1 的失败经验](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=search-cost) | 一项实验受益，另一套配方没采用。评分成本、规模与步骤定义不同。 |
| Kimi 胜过只学正例 | [课堂 54:19–55:42](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p48) | 看生成预算、正例数、训练量和调参投入，不能推成负梯度在任何环境都占优。 |
| Qwen3 只用约四千题 | [第 51 页](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p51) | 3,995 是一个推理阶段的题数，不包括预训练、SFT、多次试答、后续训练和蒸馏。 |
| 思考模式收益显著 | [第 52–54 页的模式和阶段](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p52) | 同一模型能靠提示换模式，提前收笔后还会继续回答；直接截断其他模型不保证能做到。通用指标和部分数学、代码成绩可能反向变化。 |
| 智能体只用 3B 就过七成 | [第 60 页的三列](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p60) | 80A3 中 3B 是激活量。70.6、71.1、71.3 对应三个执行框架，不是训练中三个相继的成绩。 |

进 [A5 推理实验](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh) 时换回它的定义。总奖励按答案项，格式另记，格式不合也可能让答案无法过关。不要额外加一份论文里的格式奖励，或把参考 KL 当成每道题的必需项。对照算法时固定其他条件，分别交代独立题数、每题回答数、生成和训练词数、工具调用、权重版本差、耗时、种子间波动。具体步骤与排错见[实验指导](#/c/stanford-cs336-2026/lab/a5-reasoning?v=guide)。

## 10. 合上图，换一个条件

<details><summary>1．乙改写成 0.250，真值、字面分和数值分分别怎么变？</summary>

相对原来的 0.25，三者都不变。它仍等于 1/4，仍不等于字符串 `1/4`，仍能通过本例的精确数值判定。若改变的是实际分词长度，按行平均的每词份额还可能变。

</details>

<details><summary>2．八条全错，加 0.0001 后优势有多大？全对呢？</summary>

两组都是 0。先减掉各自均值，分子已经是零。全对和全错要分别记录；独立正则项不一定消失。

</details>

<details><summary>3．把 old 和 current 接到同一个可求导张量上，结果会怎样？</summary>

分式恒为 1，比例路径的梯度消失。生成时的概率应固定，当前分子保留梯度。微批只反传不换参数，和每微批都做更新不同。[重看三根刻度](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=ratio-one)。

</details>

<details><summary>4．比率 1.4，优势 −2。为什么目标不是 −2.4？</summary>

原乘积 −2.8 更小。负优势在低于下界时走平，高于上界还要处理这次反向变化。[换一次符号](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=clip-sign)。

</details>

<details><summary>5．删掉标准差和实际长度分母，含自己的组均值就严格无偏了吗？</summary>

仍要处理独立同分布下 $(G-1)/G$ 的缩放。固定四条是 3/4；改变组大小还会改题权。留一法只解决其中一处。

</details>

<details><summary>6．每个词都给 +1 或 −1，整批标量为零，就可以跳过更新吗？</summary>

不能。不同动作对参数的变化率不同。旋钮例里四个优势和为零，乘完各自导数以后平均为正 0.5。检查每条信号，而不是只检查它们的和。

</details>

<details><summary>7．拿到一个负的采样对数比，KL 算错了吗？</summary>

未必。被采中的那个词当前概率低于参考，就会是负值。正确分布上的期望才是非负 KL；另一个非负的逐样本估计量也有采样前提。

</details>

<details><summary>8．64 条预算把组从 8 改成 16，pass@8 还能直接和投票分比吗？</summary>

训练覆盖从 8 题降到 4 题，未必只改了方差。评测里至少一次正确和选出票数最多的答案，本来就是不同的问题，还要固定采样预算和选择规则。

</details>

<details><summary>9．同样的回答变长，更常写“再想想”，足以证明学会了反思吗？</summary>

不能。分开看正确与错误长度、原基座的表达、允许的长度上限和同预算独立正确率；再设计只改变一个因素的对照。也不能因为基座已有这种话就否认强化学习带来的成绩提升。

</details>

<details><summary>10．某次智能体奖励突升，先扩大训练，还是先检查轨迹？</summary>

先抽查原始行动和观察，核实测试完整性、答案可见性、工具权限、独立复核结果与预算。在评分条件都没守住时，扩大计算可能只会强化捷径。

</details>

## 按问题回课堂

| 讲述区间 | 对应讲解 |
| --- | --- |
| 00:05–03:46 | [偏好代理为什么不能一直优化](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p03) |
| 03:46–06:04 | [策略梯度、轨迹复用和 PPO](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p05) |
| 06:04–13:09 | [估值、逐词惩罚、GAE 与 DPO 的条件](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p09) |
| 13:09–20:06 | [组内标准分、即时更新和只学正例](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p18) |
| 20:06–26:35 | [基线、标准差与长度分母](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p22) |
| 26:35–31:38 | [R1-Zero 与顿悟解释](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p28) |
| 31:38–38:18 | [面向用户的后训练、蒸馏和未成功尝试](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p31) |
| 38:18–40:02 | [追问：正优势那一半呢](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=length-qa) |
| 40:02–46:25 | [Kimi 的难度筛选和平方替代目标](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p41) |
| 46:25–51:20 | [长度奖励、课程与答案等价](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p43) |
| 51:20–55:42 | [推理和训练协调、专家迭代](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p46) |
| 55:42–61:10 | [Qwen3 的四阶段与思考模式](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p50) |
| 61:10–65:34 | [中间训练和四类代码专家](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p56) |
| 65:34–69:11 | [环境判定、异常跃升与泛化](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p59) |
| 69:11–70:24 | [还能继续加算力的条件](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p61) |
| 70:24–75:38 | [思考开关](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=mode-qa)、[起始能力](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=mid-qa)、[专家蒸馏](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=experts-qa)、[长上下文](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=context-qa)、[领域顺序与遗忘](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=domains-qa) |
| 75:38–75:45 | 致谢与掌声字幕 |

## 来源与边界

- Tatsunori Hashimoto，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，[第 16 讲录像](https://www.youtube.com/watch?v=dIFAi87Ws4E)，单片 75:50。按英文字幕起点取整至秒定位；00:00–00:05 及 75:45.080–75:50 无本轨字幕，内部超过两秒的空隙见[逐段译稿](#/c/stanford-cs336-2026/lec/lec16?v=draft)。未核音。
- [固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_16.pdf)，2026 年 9 月课后快照。第 5–24 页为算法与实现，第 25–38 页为 R1，第 39–48 页为 Kimi，第 49–61 页为 Qwen 和智能体。Kimi、Qwen、Dr. GRPO 与课中实现按课堂案例解读，不等同于独立审计整篇论文或代码。
- [DeepSeekMath v3 和 DeepSeek-R1 v2 精读](#/c/stanford-cs336-2026/lec/lec16?v=materials)区分报告原式、开发阶段与独立对照。更多推导见[后训练目标专题](#/c/stanford-cs336-2026/lec/ext14?v=notes)。剪纸题、概率旋钮、分母、调度和判卷反例均为编者自拟，不是报告实测或官方作业答案。
