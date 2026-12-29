---
title: DPO：一份回答还是不常出现，比较模型为什么已经选它？
source: Rafailov、Sharma、Mitchell、Ermon、Manning、Finn · Direct Preference Optimization: Your Language Model is Secretly a Reward Model
source_version: arXiv:2305.18290v3 · 2024-07-29
license: CC BY 4.0；译文、署名、原文、改动与第三方权利边界见页底。
status: 编者选定 §§3–4、6.1–6.2、6.4–7 的完整中译，另含 §6 实验设置、相关图表和图注；读图与附录校读另标，不是全篇翻译或实验复现。
---

# DPO：把偏好模型中的奖励换成策略

两份摘要，审稿人选了 **W**，没选 **L**。同一篇文章再交给正在训练的模型，它写出 W 的概率只有四成，L 却有六成。现在有人说：「按这份模型隐含的偏好，W 有大约 62% 的机会赢。」

**四成和六成二，究竟哪一个算错了？** 先不要看公式。给你补一条信息：微调之前，W 只有两成机会出现。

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

<form class="rag-reel" id="relative-odds" tabindex="-1" aria-labelledby="relative-odds-title">
<div class="rag-toolbar">
<strong id="relative-odds-title">四成的生成概率，怎样变成六成二的偏好概率？</strong>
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
<figure class="diagram" id="relative-odds-full" title="不要把两种抽签混为一谈"><img src="assets/diagrams/relative-odds.svg" width="504" height="448" alt="不要把两种抽签混为一谈。蓝条问「模型写出哪一篇」，绿条问「两篇摆在一起，哪篇更可能被选」。后者还要看灰色的起点。这个两回答例子取 β 为 0.5。" /></figure>
<p><strong>不要把两种抽签混为一谈</strong>蓝条问「模型写出哪一篇」，绿条问「两篇摆在一起，哪篇更可能被选」。后者还要看灰色的起点。这个两回答例子取 β 为 0.5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="relative-odds-1" title="1 / 4　起点偏向 L"><img src="assets/diagrams/relative-odds-1.svg" width="504" height="448" alt="起点偏向 L。固定参考模型给 W 两成，L 八成。它是比较的尺，不随正在训练的模型移动。" /></figure>
<p><strong>起点偏向 L</strong>固定参考模型给 W 两成，L 八成。它是比较的尺，不随正在训练的模型移动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="relative-odds-2" title="2 / 4　当前仍偏向 L"><img src="assets/diagrams/relative-odds-2.svg" width="504" height="448" alt="当前仍偏向 L。现在 W 四成、L 六成。只问下一次更容易写出谁，答案还是 L。" /></figure>
<p><strong>当前仍偏向 L</strong>现在 W 四成、L 六成。只问下一次更容易写出谁，答案还是 L。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="relative-odds-3" title="3 / 4　各除以各自的起点"><img src="assets/diagrams/relative-odds-3.svg" width="504" height="448" alt="各除以各自的起点。W 变成原来的 2 倍，L 只剩原来的 3/4。提升倍数再作比，是 8 比 3，不是 4 比 6。" /></figure>
<p><strong>各除以各自的起点</strong>W 变成原来的 2 倍，L 只剩原来的 3/4。提升倍数再作比，是 8 比 3，不是 4 比 6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="relative-odds-4" title="4 / 4　比较时还要用 β"><img src="assets/diagrams/relative-odds-4.svg" width="504" height="448" alt="比较时还要用 β。取 β 为一半，比较赔率是 8/3 的平方根，约 1.633 比 1。分给 W 的份额约 62.02%。这没有把上面的四成改掉。" /></figure>
<p><strong>比较时还要用 β</strong>取 β 为一半，比较赔率是 8/3 的平方根，约 1.633 比 1。分给 W 的份额约 62.02%。这没有把上面的四成改掉。</p>
</div>
</div>
</form>

这就是论文题目里「语言模型暗中也是奖励模型」的意思。把一份回答相对同一个起点的变化拿来打分，策略就能同时用来生成、解释偏好。**62.02% 是这个偏好模型的预测，不是收回来的真实投票率。** [第二部分用原数值核算符号](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=sign-check)。

以下「我们」是原作者。标有**编者图解**的内容、动画、校读和自测是独立说明；展开相邻的「原文中译」可按原节顺序读完整段落、公式和图注。章节是编者选读范围，课程引用这项工作不等于要求逐节阅读。

## 第一部分：指定核心完整中译

### §3 预备知识

**编者图解 · 有了三票对一票，能恢复每一篇的绝对好坏吗？**

先把开头那次策略更新放在一边。假设四次独立判断里三次选 W，一次选 L。Bradley–Terry 模型先把两份分数各自变成正权重，再问 W 分到总权重的几成。若希望刚好拟合四票，能算出的只是两份权重之比。

<form class="rag-reel" id="bt-votes" tabindex="-1" aria-labelledby="bt-votes-title">
<div class="rag-toolbar">
<strong id="bt-votes-title">两边一起加分，会多拿一票吗？</strong>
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
<figure class="diagram" id="bt-votes-full" title="只看两叠筹码的比例"><img src="assets/diagrams/bt-votes.svg" width="504" height="448" alt="只看两叠筹码的比例。每叠的重量是分数取指数后的值。比较用相对重量，不看绝对零点。图中用一组可精确还原三比一的分数。" /></figure>
<p><strong>只看两叠筹码的比例</strong>每叠的重量是分数取指数后的值。比较用相对重量，不看绝对零点。图中用一组可精确还原三比一的分数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bt-votes-1" title="1 / 4　从四张票出发"><img src="assets/diagrams/bt-votes-1.svg" width="504" height="448" alt="从四张票出发。三张给 W，一张给 L。想拟合这组频率，预测 W 被选的概率应是四分之三。" /></figure>
<p><strong>从四张票出发</strong>三张给 W，一张给 L。想拟合这组频率，预测 W 被选的概率应是四分之三。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bt-votes-2" title="2 / 4　找一组可用分数"><img src="assets/diagrams/bt-votes-2.svg" width="504" height="448" alt="找一组可用分数。W 得 ln 3，L 得 0。取指数后是三枚和一枚，所以 W 占 3/4。" /></figure>
<p><strong>找一组可用分数</strong>W 得 ln 3，L 得 0。取指数后是三枚和一枚，所以 W 占 3/4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bt-votes-3" title="3 / 4　同时加上 ln 2"><img src="assets/diagrams/bt-votes-3.svg" width="504" height="448" alt="同时加上 ln 2。两边的指数权重都会翻倍。W 有六枚，L 有两枚。总量变大，比例没有变。" /></figure>
<p><strong>同时加上 ln 2</strong>两边的指数权重都会翻倍。W 有六枚，L 有两枚。总量变大，比例没有变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bt-votes-4" title="4 / 4　两组归一到同一条尺"><img src="assets/diagrams/bt-votes-4.svg" width="504" height="448" alt="两组归一到同一条尺。3/4 和 6/8 重合。可以从比较学出分数差 ln 3，却分不出两组绝对分数谁更真。" /></figure>
<p><strong>两组归一到同一条尺</strong>3/4 和 6/8 重合。可以从比较学出分数差 ln 3，却分不出两组绝对分数谁更真。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §3 示范、奖励建模、式 (1)–(2) 和符号注</summary>

我们回顾Ziegler等人的RLHF流程，后续工作[40,1,28]也采用了这一流程。它通常包括三个阶段：①监督微调（SFT）；②偏好采样与奖励学习；③强化学习优化。

**SFT。** RLHF通常先在目标下游任务的高质量数据上，以监督学习微调预训练语言模型，例如对话、摘要等任务，由此得到模型$\pi^{\mathrm{SFT}}$。

**奖励建模阶段。** 第二阶段，向SFT模型输入提示$x$，采样两个回答$y_1,y_2$，然后交给人工标注者选择。偏好写作$y_w\succ y_l\mid x$；其中$y_w$、$y_l$分别是两个候选中被偏好和不被偏好的补全。假定偏好来自某个无法直接取得的潜在奖励函数$r^*(x,y)$。有多种方式可对偏好建模，Bradley–Terry（BT）模型[5]是一种常用选择；如果有多个回答的排序，更一般的Plackett–Luce模型[32,23]同样适用于我们的框架。BT模型规定，人类偏好分布为原式(1)：

$$
\begin{aligned}
&p^*(y_1\succ y_2\mid x)\\
&=\frac{e^{r^*(x,y_1)}}{e^{r^*(x,y_1)}+e^{r^*(x,y_2)}}.
\end{aligned}
$$

假设有从$p^*$采样得到的静态比较数据集：

$$
\mathcal D=\{(x^{(i)},y_w^{(i)},y_l^{(i)})\}_{i=1}^{N}.
$$

我们可以参数化奖励模型$r_\phi(x,y)$，通过最大似然估计其参数。把问题看成二分类，负对数似然损失为原式(2)。为便于窄屏排版，先定义奖励差：

$$
\Delta r_\phi=r_\phi(x,y_w)-r_\phi(x,y_l),
$$

$$
\mathcal L_R=-\mathbb E_{\mathcal D}\log\sigma(\Delta r_\phi).
$$

这里$\sigma$是logistic函数。在语言模型中，$r_\phi(x,y)$通常以SFT模型初始化，并在最后一层Transformer上添加线性层，输出一个标量奖励预测[51]。为得到方差更低的奖励函数，先前工作会将奖励归一化，使其对每个$x$的平均值为零。

> **编者符号注。** 原文此处写作$\mathbb E_{x,y\sim\mathcal D}[r_\phi(x,y)]=0$并接“for all $x$”。按“每个提示”的语义理解，应把$x$固定后对该提示下的回答取均值；不是说每条回答的奖励都为零，也不是说总体均值为零必然推出每个提示的条件均值为零。

</details>

**编者图解 · 为什么不像一次普通考试，谁得分高就把概率全给谁？**

先把奖励当作已知。另做一个两回答的小实验：参考给 W、L 各一半，奖励分别为 $\log3$ 和 0，$\beta=1$。想多拿奖励，还得付偏离参考的代价。把所有概率压给 W，真的合算吗？

<form class="rag-reel" id="kl-budget" tabindex="-1" aria-labelledby="kl-budget-title">
<div class="rag-toolbar">
<strong id="kl-budget-title">把得分和偏离代价写在同一张账单上</strong>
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
<figure class="diagram" id="kl-budget-full" title="条长用同一把尺"><img src="assets/diagrams/kl-budget.svg" width="504" height="448" alt="条长用同一把尺。蓝色是平均奖励，橙色是要扣的 KL，余下绿色才是目标值。三行都用同一套奖励和同一个起点。" /></figure>
<p><strong>条长用同一把尺</strong>蓝色是平均奖励，橙色是要扣的 KL，余下绿色才是目标值。三行都用同一套奖励和同一个起点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kl-budget-1" title="1 / 4　原地不动"><img src="assets/diagrams/kl-budget-1.svg" width="504" height="448" alt="原地不动。W 占一半，平均奖励约 0.5493。没有偏离费，净值也是 0.5493。" /></figure>
<p><strong>原地不动</strong>W 占一半，平均奖励约 0.5493。没有偏离费，净值也是 0.5493。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kl-budget-2" title="2 / 4　把 W 提到四分之三"><img src="assets/diagrams/kl-budget-2.svg" width="504" height="448" alt="把 W 提到四分之三。平均奖励约 0.8240。扣去约 0.1308 的 KL，净值约 0.6931，值得挪这一步。" /></figure>
<p><strong>把 W 提到四分之三</strong>平均奖励约 0.8240。扣去约 0.1308 的 KL，净值约 0.6931，值得挪这一步。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kl-budget-3" title="3 / 4　再把最后一份也挪来"><img src="assets/diagrams/kl-budget-3.svg" width="504" height="448" alt="再把最后一份也挪来。全给 W 能拿约 1.0986，但要扣约 0.6931，净值只剩 0.4055。最高奖励反而留下最少。" /></figure>
<p><strong>再把最后一份也挪来</strong>全给 W 能拿约 1.0986，但要扣约 0.6931，净值只剩 0.4055。最高奖励反而留下最少。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kl-budget-4" title="4 / 4　别只按蓝条排名"><img src="assets/diagrams/kl-budget-4.svg" width="504" height="448" alt="别只按蓝条排名。比较三条绿色余量，四分之三那行最大。下一节说明为什么它还胜过没有画出来的所有中间比例。" /></figure>
<p><strong>别只按蓝条排名</strong>比较三条绿色余量，四分之三那行最大。下一节说明为什么它还胜过没有画出来的所有中间比例。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §3 强化微调、式 (3)、PPO 使用的奖励和可微性注</summary>

**RL微调阶段。** 学到的奖励函数用于反馈给语言模型。沿用先前工作[17,18]，优化目标为原式(3)：

$$
\max_{\pi_\theta}\ \mathbb E_{x\sim\mathcal D}
\big[J_x(\pi_\theta)\big],
$$

$$
\begin{aligned}
J_x(\pi_\theta)
&=\mathbb E_{y\sim\pi_\theta(\cdot\mid x)}r_\phi(x,y)\\
&\quad-\beta D_{\mathrm{KL}}\big(\pi_\theta\|\pi_{\mathrm{ref}}\big).
\end{aligned}
$$

KL中的两项都是给定同一个$x$的回答分布。$\beta$控制模型相对基础参考策略$\pi_{\mathrm{ref}}$的偏离，参考策略就是初始SFT模型$\pi^{\mathrm{SFT}}$；实践中，策略$\pi_\theta$也以该SFT模型初始化。加入这一约束很重要：它防止模型偏离奖励模型仍然准确的分布太远，同时保持生成多样性，避免坍缩为单一高奖励回答。由于语言生成是离散的，这个目标不能直接沿生成操作求导，通常使用强化学习优化。标准方法[51,40,1,28]构造如下奖励，再用PPO[39]最大化：

$$
\begin{aligned}
r(x,y)&=r_\phi(x,y)\\
&\quad-\beta\big[\log\pi_\theta(y\mid x)\\
&\hspace{3.7em}-\log\pi_{\mathrm{ref}}(y\mid x)\big].
\end{aligned}
$$

> **编者可微性注。** “离散”不等于期望目标在数学上没有导数；score-function策略梯度仍然存在。困难是不能像连续可重参数化样本那样，对离散采样直接反传。

</details>

### §4 直接偏好优化

**编者图解 · 从奖励走到策略，再走回来**

第一个方向：想让平均分高又不愿偏得太远，先复制起点的两份概率，按各自的奖励放大，再一起缩到和为一。刚才账单里最好的那一行不是碰巧猜中的。

<form class="rag-reel" id="tilted-policy" tabindex="-1" aria-labelledby="tilted-policy-title">
<div class="rag-toolbar">
<strong id="tilted-policy-title">为什么两份各一半，最后恰好成了三比一？</strong>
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
<figure class="diagram" id="tilted-policy-full" title="先数重量，再切一条总长为一的带"><img src="assets/diagrams/tilted-policy.svg" width="504" height="448" alt="先数重量，再切一条总长为一的带。保留奖励 ln 3 和 0，β 仍为 1。向右看，放大的只是临时重量，不是最终概率。最后试一次起点为零的例外。" /></figure>
<p><strong>先数重量，再切一条总长为一的带</strong>保留奖励 ln 3 和 0，β 仍为 1。向右看，放大的只是临时重量，不是最终概率。最后试一次起点为零的例外。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tilted-policy-1" title="1 / 4　先有两份一样大的底数"><img src="assets/diagrams/tilted-policy-1.svg" width="504" height="448" alt="先有两份一样大的底数。W、L 各 0.5。参考决定从多少开始，不是只对两个奖励做一次简单归一化。" /></figure>
<p><strong>先有两份一样大的底数</strong>W、L 各 0.5。参考决定从多少开始，不是只对两个奖励做一次简单归一化。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tilted-policy-2" title="2 / 4　分别乘三和一"><img src="assets/diagrams/tilted-policy-2.svg" width="504" height="448" alt="分别乘三和一。指数因子是 3 和 1。临时重量变成 1.5 和 0.5。把它们相加得 2，这就是这个提示的 Z。" /></figure>
<p><strong>分别乘三和一</strong>指数因子是 3 和 1。临时重量变成 1.5 和 0.5。把它们相加得 2，这就是这个提示的 Z。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tilted-policy-3" title="3 / 4　两边同除以二"><img src="assets/diagrams/tilted-policy-3.svg" width="504" height="448" alt="两边同除以二。把总长 2 缩回 1，三份落到 W，一份落到 L。最优概率正好是 0.75 和 0.25。" /></figure>
<p><strong>两边同除以二</strong>把总长 2 缩回 1，三份落到 W，一份落到 L。最优概率正好是 0.75 和 0.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tilted-policy-4" title="4 / 4　零乘三还是零"><img src="assets/diagrams/tilted-policy-4.svg" width="504" height="448" alt="零乘三还是零。只换起点为 W 零、L 一。W 的有限放大因子再高也分不到质量。相对参考的公式有支持集条件。" /></figure>
<p><strong>零乘三还是零</strong>只换起点为 W 零、L 一。W 的有限放大因子再高也分不到质量。相对参考的公式有支持集条件。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §4 变量替换，式 (4)–(5)</summary>

将强化学习用于语言模型微调等大规模问题面临不少困难，因此我们的目标是从偏好直接推导一种简单的策略优化方法。以往RLHF先学习奖励，再用RL优化奖励；我们选择一种特殊的奖励模型参数化方式，使其最优策略可以闭式取得，不再需要RL训练循环。关键思想是利用奖励函数到最优策略之间的解析映射，把定义在奖励函数上的损失，转成定义在策略上的损失。这种变量替换避免拟合一个显式、独立的奖励模型，但仍然在BT等既有人类偏好模型下优化。本质上，策略网络同时表示语言模型和隐式奖励。

**推导DPO目标。** 我们从与先前工作相同的RL目标，即式(3)出发，但使用一般奖励函数$r$。沿用先前结果[31,30,19,15]，KL约束奖励最大化的最优解为原式(4)：

$$
\pi_r(y\mid x)
=\frac{\pi_{\mathrm{ref}}(y\mid x)e^{r(x,y)/\beta}}{Z(x)},
$$

$$
Z(x)=\sum_y\pi_{\mathrm{ref}}(y\mid x)e^{r(x,y)/\beta}.
$$

$Z(x)$是配分函数，完整推导见原附录A.1。即便用真实奖励$r^*$的最大似然估计$r_\phi$，估计$Z(x)$仍很昂贵[19,15]，因此这种表示很难直接在实践中使用。不过，我们可以重排式(4)，将奖励写成其最优策略$\pi_r$、参考策略$\pi_{\mathrm{ref}}$和未知配分函数的表达式。两边取对数并整理，得到原式(5)：

$$
\begin{aligned}
r(x,y)&=\beta\log\frac{\pi_r(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)}\\
&\quad+\beta\log Z(x).
\end{aligned}
$$

</details>

反过来：看见某个策略，问「什么奖励能使它恰好最优」。每份隐含得分都少了同一笔钱。现在如果两个答案来自不同文章，还能说这笔钱不重要吗？

<form class="rag-reel" id="cancel-offset" tabindex="-1" aria-labelledby="cancel-offset-title">
<div class="rag-toolbar">
<strong id="cancel-offset-title">把配分项画成两条完全等长的尾巴</strong>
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
<figure class="diagram" id="cancel-offset-full" title="在同一个零点上读两次"><img src="assets/diagrams/cancel-offset.svg" width="504" height="448" alt="在同一个零点上读两次。虚线为零。奖励用自然对数，β 为 1。两条实线间的距离表示分差。先平移两点，再让其中一个提示改变。" /></figure>
<p><strong>在同一个零点上读两次</strong>虚线为零。奖励用自然对数，β 为 1。两条实线间的距离表示分差。先平移两点，再让其中一个提示改变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cancel-offset-1" title="1 / 4　先标原来的两个分数"><img src="assets/diagrams/cancel-offset-1.svg" width="504" height="448" alt="先标原来的两个分数。L 在零，W 在 ln 3，间距约 1.099。比较模型选 W 的概率是 3/4。" /></figure>
<p><strong>先标原来的两个分数</strong>L 在零，W 在 ln 3，间距约 1.099。比较模型选 W 的概率是 3/4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cancel-offset-2" title="2 / 4　一起减去 ln 2"><img src="assets/diagrams/cancel-offset-2.svg" width="504" height="448" alt="一起减去 ln 2。同篇文章的 Z 为 2。两点同时往左移动约 0.693，来到 ln(1/2) 和 ln(3/2)。" /></figure>
<p><strong>一起减去 ln 2</strong>同篇文章的 Z 为 2。两点同时往左移动约 0.693，来到 ln(1/2) 和 ln(3/2)。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cancel-offset-3" title="3 / 4　常数没了，间距没变"><img src="assets/diagrams/cancel-offset-3.svg" width="504" height="448" alt="常数没了，间距没变。从两个新点相减，仍是 ln 3。比较模型只读这段距离，因此两套分数的预测相同。" /></figure>
<p><strong>常数没了，间距没变</strong>从两个新点相减，仍是 ln 3。比较模型只读这段距离，因此两套分数的预测相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cancel-offset-4" title="4 / 4　把第二个点换成另一篇的"><img src="assets/diagrams/cancel-offset-4.svg" width="504" height="448" alt="把第二个点换成另一篇的。若第二题的 Z 为 4，L 的原分仍取 0，它会多移一段 ln 2。现在新间距是 ln 6，不能声称跨提示的常数也相消了。" /></figure>
<p><strong>把第二个点换成另一篇的</strong>若第二题的 Z 为 4，L 的原分仍取 0，它会多移一段 ln 2。现在新间距是 ln 6，不能声称跨提示的常数也相消了。</p>
</div>
</div>
</form>

第三个方向才是训练：把分差放回**人会选哪篇**的似然，用观察到的偏好对去拟合策略。只把奖励反解出来，不等于已经知道人会怎样选择。换了偏好模型，这一步也要重新做。

<details>
<summary>原文中译 · §4 同提示比较、式 (6)–(7) 和一致性条件</summary>

将这个重参数化应用于真实奖励$r^*$及其最优策略$\pi^*$。幸运的是，BT模型只取决于同一提示的两个补全之间的奖励差：

$$
\begin{aligned}
&p^*(y_1\succ y_2\mid x)\\
&=\sigma\big(r^*(x,y_1)-r^*(x,y_2)\big).
\end{aligned}
$$

把式(5)代入式(1)，配分函数就消去了，人类偏好概率只需用$\pi^*$与$\pi_{\mathrm{ref}}$表示。因此，BT模型下的最优RLHF策略满足原式(6)。令

$$
a^*(x,y)=\log\frac{\pi^*(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)},
$$

则

$$
\begin{aligned}
&p^*(y_1\succ y_2\mid x)\\
&=\frac{1}{1+e^{\beta[a^*(x,y_2)-a^*(x,y_1)]}}.
\end{aligned}
$$

推导见原附录A.2。虽然式(6)使用BT模型，我们也可以对更一般的Plackett–Luce模型推导相应表达式，见原附录A.3。

既然人类偏好数据的概率已经用最优策略、而非奖励模型表达，我们就能对参数化策略$\pi_\theta$建立最大似然目标。与式(2)的奖励建模相仿，定义

$$
a_\theta(x,y)=\log\frac{\pi_\theta(y\mid x)}{\pi_{\mathrm{ref}}(y\mid x)},
$$

$$
\begin{aligned}
z_\theta&=\beta\big[a_\theta(x,y_w)\\
&\hspace{2.8em}-a_\theta(x,y_l)\big],
\end{aligned}
$$

便得到原式(7)：

$$
\mathcal L_{\mathrm{DPO}}
=-\mathbb E_{\mathcal D}\log\sigma(z_\theta).
$$

这相当于换一种参数化来拟合隐式奖励，而其最优策略恰好就是$\pi_\theta$。由于该过程等价于拟合一个重参数化的BT模型，它具有相应理论性质，例如在偏好数据分布满足适当假设时的一致性[4]。§5将进一步讨论DPO与其他工作的理论关系。

</details>

**编者图解 · 两次负号，究竟往哪边推？**

回到开头那次 20% 到 40% 的更新。把 W 和 L 的整段对数概率暂时当成两个坐标。比较模型越把握不准，就越该重视手上的这份标注。别把损失的斜率和真正往前走的方向画成同一支箭头。

<form class="rag-reel" id="pair-gradient" tabindex="-1" aria-labelledby="pair-gradient-title">
<div class="rag-toolbar">
<strong id="pair-gradient-title">从一对回答拆出两支方向相反的箭头</strong>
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
<figure class="diagram" id="pair-gradient-full" title="先看箭头指的是导数还是更新"><img src="assets/diagrams/pair-gradient.svg" width="504" height="448" alt="先看箭头指的是导数还是更新。W 在上、L 在下。图把两份序列的对数概率当作局部坐标。冻结起点没有更新箭头。β 为 0.5。" /></figure>
<p><strong>先看箭头指的是导数还是更新</strong>W 在上、L 在下。图把两份序列的对数概率当作局部坐标。冻结起点没有更新箭头。β 为 0.5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-gradient-1" title="1 / 4　先看差值里的正负"><img src="assets/diagrams/pair-gradient-1.svg" width="504" height="448" alt="先看差值里的正负。提高 W 会增大比较分 z，提高 L 会减小它。两个局部导数分别是正 0.5 和负 0.5。" /></figure>
<p><strong>先看差值里的正负</strong>提高 W 会增大比较分 z，提高 L 会减小它。两个局部导数分别是正 0.5 和负 0.5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-gradient-2" title="2 / 4　损失随 z 下降"><img src="assets/diagrams/pair-gradient-2.svg" width="504" height="448" alt="损失随 z 下降。W 的比较概率约 0.6202，损失对 z 的导数约负 0.3798。乘这个负数，两支箭头第一次转向。" /></figure>
<p><strong>损失随 z 下降</strong>W 的比较概率约 0.6202，损失对 z 的导数约负 0.3798。乘这个负数，两支箭头第一次转向。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-gradient-3" title="3 / 4　读出损失梯度"><img src="assets/diagrams/pair-gradient-3.svg" width="504" height="448" alt="读出损失梯度。对 W 的局部系数约负 0.1899，对 L 约正 0.1899。它们是导数，不是要加到概率上的数。" /></figure>
<p><strong>读出损失梯度</strong>对 W 的局部系数约负 0.1899，对 L 约正 0.1899。它们是导数，不是要加到概率上的数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-gradient-4" title="4 / 4　做下降，再反一次"><img src="assets/diagrams/pair-gradient-4.svg" width="504" height="448" alt="做下降，再反一次。朝负梯度走，局部驱动力对 W 向右、对 L 向左。两路最终通过同一组模型参数，真实概率不保证各自按图独立移动。" /></figure>
<p><strong>做下降，再反一次</strong>朝负梯度走，局部驱动力对 W 向右、对 L 向左。两路最终通过同一组模型参数，真实概率不保证各自按图独立移动。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §4 梯度、隐式奖励和样本权重</summary>

**DPO的更新做了什么？** 为从机制上理解DPO，可以分析损失对参数$\theta$的梯度。令

$$
\widehat r_\theta(x,y)=\beta a_\theta(x,y),
$$

$$
\begin{aligned}
g_w&=\nabla_\theta\log\pi_\theta(y_w\mid x),\\
g_l&=\nabla_\theta\log\pi_\theta(y_l\mid x).
\end{aligned}
$$

§4的梯度等价写成

$$
\begin{aligned}
&\nabla_\theta\mathcal L_{\mathrm{DPO}}\\
&=-\beta\mathbb E_{\mathcal D}
\big[\sigma(-z_\theta)(g_w-g_l)\big].
\end{aligned}
$$

$\widehat r_\theta$是语言模型与参考模型共同隐式定义的奖励，§5继续解释。直观上，损失的梯度会增加偏好补全$y_w$的似然，降低不偏好补全$y_l$的似然。重要的是，每个样本的权重取决于隐式奖励把不偏好回答评得多高，即它将两个补全排序得有多错，并由$\beta$缩放，以计入KL约束的强度。实验表明这个权重很重要：去掉权重系数的朴素方法可能使语言模型退化，见原附录表3。

</details>

**编者图解 · 偏好票没换，偷偷换一把尺会怎样？**

<form class="rag-reel" id="reference-swap" tabindex="-1" aria-labelledby="reference-swap-title">
<div class="rag-toolbar">
<strong id="reference-swap-title">拿不到产生数据的模型，是个实质性缺口</strong>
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
<figure class="diagram" id="reference-swap-full" title="只动参考，不动回答和标签"><img src="assets/diagrams/reference-swap.svg" width="504" height="448" alt="只动参考，不动回答和标签。固定当前 W 四成、L 六成，β 为 0.5。沿着三次比较读，看 W 是否始终超过五成。第三次只是反例，不是论文配方。" /></figure>
<p><strong>只动参考，不动回答和标签</strong>固定当前 W 四成、L 六成，β 为 0.5。沿着三次比较读，看 W 是否始终超过五成。第三次只是反例，不是论文配方。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reference-swap-1" title="1 / 4　原先的尺是两成对八成"><img src="assets/diagrams/reference-swap-1.svg" width="504" height="448" alt="原先的尺是两成对八成。当前赔率是 2/3，起点赔率是 1/4。相除得 8/3，偏好概率约 0.6202。" /></figure>
<p><strong>原先的尺是两成对八成</strong>当前赔率是 2/3，起点赔率是 1/4。相除得 8/3，偏好概率约 0.6202。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reference-swap-2" title="2 / 4　拿一半一半作尺"><img src="assets/diagrams/reference-swap-2.svg" width="504" height="448" alt="拿一半一半作尺。换成一比一的参考赔率，相对比就只剩 2/3。W 的预测胜率约 0.4495，已经低于一半。" /></figure>
<p><strong>拿一半一半作尺</strong>换成一比一的参考赔率，相对比就只剩 2/3。W 的预测胜率约 0.4495，已经低于一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reference-swap-3" title="3 / 4　每次都拿自己作尺"><img src="assets/diagrams/reference-swap-3.svg" width="504" height="448" alt="每次都拿自己作尺。如果两条参考概率总和当前一模一样，两个提升倍数都是 1。此刻比较概率回到 0.5。别把这种动态换尺叫作固定参考。" /></figure>
<p><strong>每次都拿自己作尺</strong>如果两条参考概率总和当前一模一样，两个提升倍数都是 1。此刻比较概率回到 0.5。别把这种动态换尺叫作固定参考。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reference-swap-4" title="4 / 4　同一对答案三种判断"><img src="assets/diagrams/reference-swap-4.svg" width="504" height="448" alt="同一对答案三种判断。选哪份参考会改变目标。已有偏好集里若原采样模型不可得，论文用偏好回答拟合替代起点，并不声称恢复了原分布。" /></figure>
<p><strong>同一对答案三种判断</strong>选哪份参考会改变目标。已有偏好集里若原采样模型不可得，论文用偏好回答拟合替代起点，并不声称恢复了原分布。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §4 离线流程，已有数据和参考模型的初始化</summary>

**DPO流程。** 一般步骤如下：①对每个提示$x$，从参考策略采样两个补全，人工标注偏好，构造离线数据集$\mathcal D$；②给定参考策略、数据集和期望的$\beta$，优化语言模型，使DPO损失最小。实践中，通常希望复用已有公开偏好数据，而不是重新生成回答并收集人工偏好。由于偏好数据是由SFT模型采样得到的，只要该模型可用，就设置$\pi_{\mathrm{ref}}=\pi^{\mathrm{SFT}}$。如果该模型不可用，则通过最大化偏好回答的似然来初始化参考策略：

$$
\pi_{\mathrm{ref}}
=\arg\max_\pi\mathbb E_{\mathcal D}\log\pi(y_w\mid x).
$$

这有助于缓解不可取得的真实参考分布与DPO实际使用的参考模型之间的分布偏移。实现与超参数细节见原附录B。

</details>

### §6 实验设置：为核心实验补入的上下文

**编者图解 · 一条前缀可以造出多少对？**

下文的三种任务不要混看。情感实验有作者指定的打分真值，摘要和对话没有。先用附录 C.1 的采样安排，数一遍受控实验的数据从哪里来。

<form class="rag-reel" id="imdb-pairs" tabindex="-1" aria-labelledby="imdb-pairs-title">
<div class="rag-toolbar">
<strong id="imdb-pairs-title">两万五千个前缀，为什么能有十五万对？</strong>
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
<figure class="diagram" id="imdb-pairs-full" title="四个节点来自同一个前缀"><img src="assets/diagrams/imdb-pairs.svg" width="504" height="448" alt="四个节点来自同一个前缀。节点是四条续写，边是两两比较。先想，换个次序再展示一次，要不要另算一个无序候选对？" /></figure>
<p><strong>四个节点来自同一个前缀</strong>节点是四条续写，边是两两比较。先想，换个次序再展示一次，要不要另算一个无序候选对？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="imdb-pairs-1" title="1 / 4　每个前缀采四份"><img src="assets/diagrams/imdb-pairs-1.svg" width="504" height="448" alt="每个前缀采四份。从一段 2 到 8 个词元的影评开头生成四个续写。哪份更正面，交给指定情感分类器比较。" /></figure>
<p><strong>每个前缀采四份</strong>从一段 2 到 8 个词元的影评开头生成四个续写。哪份更正面，交给指定情感分类器比较。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="imdb-pairs-2" title="2 / 4　先连第一份"><img src="assets/diagrams/imdb-pairs-2.svg" width="504" height="448" alt="先连第一份。第一份能和其余三个比较，得到三条边。不再把反向展示另算一次。" /></figure>
<p><strong>先连第一份</strong>第一份能和其余三个比较，得到三条边。不再把反向展示另算一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="imdb-pairs-3" title="3 / 4　补齐其余三条边"><img src="assets/diagrams/imdb-pairs-3.svg" width="504" height="448" alt="补齐其余三条边。第二份再和第三、第四比，最后第三和第四比。共 3 加 2 加 1，得到六对。" /></figure>
<p><strong>补齐其余三条边</strong>第二份再和第三、第四比，最后第三和第四比。共 3 加 2 加 1，得到六对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="imdb-pairs-4" title="4 / 4　乘以全部前缀"><img src="assets/diagrams/imdb-pairs-4.svg" width="504" height="448" alt="乘以全部前缀。25,000 个前缀生成 100,000 份续写，组成 150,000 对。共享候选的边不等于十五万次独立采样，更不是十五万人投票。" /></figure>
<p><strong>乘以全部前缀</strong>25,000 个前缀生成 100,000 份续写，组成 150,000 对。共享候选的边不等于十五万次独立采样，更不是十五万人投票。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §6 引言、三项任务、两种评测、各条基线和脚注 2、4</summary>

本节通过实验评估DPO直接从偏好训练策略的能力。首先，在受控文本生成环境中，我们比较DPO与PPO等常用偏好学习算法，问它们如何权衡提高奖励与减小相对参考策略的KL。随后在更大模型、更困难的RLHF任务上评测，包括摘要与对话。我们发现，几乎不调超参数时，DPO往往达到或超过PPO式RLHF，以及根据学得奖励从$N$条采样轨迹中选最优者的强基线。以下先说明实验设置，更多细节见原附录C。

**任务。** 三种开放式文本生成任务都从偏好数据集学习策略。

- **受控情感生成：** $x$为IMDb电影评论前缀，策略生成正面情感的续写$y$。为做受控比较，使用预训练情感分类器生成偏好对：分类器赋给$y_w$的正面概率高于$y_l$。SFT阶段在IMDb训练集评论上微调GPT-2-large直至收敛，细节见原附录C.1。
- **摘要：** $x$是Reddit论坛帖子，策略概括其主要内容。我们使用Reddit TL;DR数据集[43]和Stiennon等人收集的人工偏好。SFT模型在人工撰写的论坛帖子摘要上微调，并使用TRLX[44]进行RLHF。偏好数据的采样模型与我们使用的SFT模型不同，但训练方式相似。原脚注2、4指向同一个CarperAI摘要SFT模型，链接列在页底。
- **单轮对话：** $x$为用户问题，可能涉及天体物理，也可能寻求人际关系建议；策略应提供有吸引力且有帮助的回答。我们使用Anthropic Helpful and Harmless数据集[1]，其中包含170k段人与自动助手的对话。每段对话末尾附有某个大型但身份未知的语言模型生成的两个回答，以及人工偏好标签。因为无法取得对应的预训练SFT模型，我们从现成语言模型出发，仅在被偏好的回答上微调，形成SFT模型。

**评测。** 我们采用两种方式。受控情感任务中的“真实奖励”就是指定情感分类器，因此可以计算奖励与参考策略KL的前沿，分析算法优化约束奖励目标的效果。现实任务中，真实奖励不可知，于是用相对基线策略的胜率评测：摘要质量和对话帮助性都由GPT-4代理人工判断。摘要的基线是测试集参考摘要，对话的基线是测试集中被偏好的回答。虽然已有研究认为语言模型可能比传统指标更适合自动评测[10]，我们仍在§6.4进行人类研究，检验使用GPT-4的合理性；结果显示其判断与人类有较强一致性，人类与GPT-4的一致程度通常接近或高于人类标注者之间的一致程度。

**方法。** 除DPO外，我们评测多种使模型遵从人类偏好的方法。最简单的基线是在摘要任务中零样本提示GPT-J[45]，以及在对话任务中以两个示例提示Pythia-2.8B[3]。另有SFT模型，以及只在偏好回答$y_w$上做监督微调的Preferred-FT：在情感与摘要任务中，它从SFT模型开始；在单轮对话中，从一般预训练语言模型开始。Unlikelihood[46]也是伪监督方法，直接提高$y_w$的概率并降低$y_l$的概率，可为“不似然”项设置$\alpha\in[0,1]$。PPO使用从偏好数据学到的奖励；PPO-GT则是受控情感任务中的oracle，能够直接取得真实奖励。情感实验中有两个PPO-GT实现：一个现成实现[44]，另一个增加奖励归一化并进一步调参；后者的改动也用于基于学得奖励的普通PPO。

最后是Best-of-$N$：从SFT模型采样$N$个回答，对话任务则从Preferred-FT采样，再按偏好数据上学得的奖励选最高分回答。这个强基线将奖励模型质量与PPO优化分离，但即使$N$不大，推理时每个查询也必须生成$N$个补全，计算上很不实用。

</details>

### §6.1 DPO优化RLHF目标的效果如何？

**编者图解 · 图 2 左边的一个横坐标，是怎样算出来的？**

取只有两步的回答树。第一步参考各给一半，当前给左边四分之三、右边四分之一。走到左边后再遇到一次相同的分叉；走到右边后两模型完全相同。两次不同都要计入偏离，但第二次真的每条回答都会遇到吗？

<form class="rag-reel" id="kl-chain" tabindex="-1" aria-labelledby="kl-chain-title">
<div class="rag-toolbar">
<strong id="kl-chain-title">横轴要算整条回答，不是拿一个词元的比代替</strong>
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
<figure class="diagram" id="kl-chain-full" title="先看第二个分叉有多常被走到"><img src="assets/diagrams/kl-chain.svg" width="504" height="448" alt="先看第二个分叉有多常被走到。黑线是参考的等分，蓝线是当前的路径。每走到一次不同的分叉，局部 KL 约为 0.1308 纳特。" /></figure>
<p><strong>先看第二个分叉有多常被走到</strong>黑线是参考的等分，蓝线是当前的路径。每走到一次不同的分叉，局部 KL 约为 0.1308 纳特。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kl-chain-1" title="1 / 4　第一层人人经过"><img src="assets/diagrams/kl-chain-1.svg" width="504" height="448" alt="第一层人人经过。从参考的一半一半到当前的四分之三、四分之一，根的平均代价是 0.1308。" /></figure>
<p><strong>第一层人人经过</strong>从参考的一半一半到当前的四分之三、四分之一，根的平均代价是 0.1308。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kl-chain-2" title="2 / 4　接上左边的第二层"><img src="assets/diagrams/kl-chain-2.svg" width="504" height="448" alt="接上左边的第二层。这里再次付同样的代价，但当前只有四分之三的路径到这里。它对总数贡献约 0.0981。" /></figure>
<p><strong>接上左边的第二层</strong>这里再次付同样的代价，但当前只有四分之三的路径到这里。它对总数贡献约 0.0981。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kl-chain-3" title="3 / 4　右边的条件分布没变"><img src="assets/diagrams/kl-chain-3.svg" width="504" height="448" alt="右边的条件分布没变。剩下四分之一经过右边，两模型都等分，新增代价为零。去右边的第一步本身已经在根里算过。" /></figure>
<p><strong>右边的条件分布没变</strong>剩下四分之一经过右边，两模型都等分，新增代价为零。去右边的第一步本身已经在根里算过。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kl-chain-4" title="4 / 4　按当前路径加总"><img src="assets/diagrams/kl-chain-4.svg" width="504" height="448" alt="按当前路径加总。两层的期望代价相加约 0.2289。直接把两个局部 KL 都算足会高估；拿一条具体路径的对数比也不是这个期望。" /></figure>
<p><strong>按当前路径加总</strong>两层的期望代价相加约 0.2289。直接把两个局部 KL 都算足会高估；拿一条具体路径的对数比也不是这个期望。</p>
</div>
</div>
</form>

<details>
<summary>编者复算：用四个叶子独立算一次</summary>

参考在四个叶子上都给 $1/4$，当前给 $(9/16,3/16,1/8,1/8)$。例如最后一个叶子的单条对数比是 $\log(1/2)$，可以为负。按当前各叶概率加权，才得到序列 KL：

$$
\tfrac9{16}\log\tfrac94+\tfrac3{16}\log\tfrac34+\tfrac14\log\tfrac12
=\tfrac74\left(\tfrac34\log\tfrac32+\tfrac14\log\tfrac12\right)\approx0.22892.
$$

这解释了脚注 3 的「逐步相加」：每一步先按当前策略到达相应前缀的概率求平均。不要和下文给定一条已写出的回答、沿实际词元累加对数概率混在一起。

</details>

<form class="rag-reel" id="reward-front" tabindex="-1" aria-labelledby="reward-front-title">
<div class="rag-toolbar">
<strong id="reward-front-title">把横轴也放回来，再决定哪个点更好</strong>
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
<figure class="diagram" id="reward-front-full" title="自拟四个点，不是论文曲线的读数"><img src="assets/diagrams/reward-front.svg" width="504" height="448" alt="自拟四个点，不是论文曲线的读数。横轴是相对参考的序列 KL，越左偏移越小；纵轴是平均奖励，越高越好。先猜五个单位的代价换 0.65 分值不值。" /></figure>
<p><strong>自拟四个点，不是论文曲线的读数</strong>横轴是相对参考的序列 KL，越左偏移越小；纵轴是平均奖励，越高越好。先猜五个单位的代价换 0.65 分值不值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reward-front-1" title="1 / 4　先看到 A 和 B"><img src="assets/diagrams/reward-front-1.svg" width="504" height="448" alt="先看到 A 和 B。A 在 2、0.60，B 在 5、0.65。B 得分高一点，代价也更大。两个点无法只凭一个方向分出胜负。" /></figure>
<p><strong>先看到 A 和 B</strong>A 在 2、0.60，B 在 5、0.65。B 得分高一点，代价也更大。两个点无法只凭一个方向分出胜负。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reward-front-2" title="2 / 4　第三个点挡住 B"><img src="assets/diagrams/reward-front-2.svg" width="504" height="448" alt="第三个点挡住 B。C 在 3、0.70，比 B 更靠左还更高。若只看这两项，花更大代价选 B 没有必要。" /></figure>
<p><strong>第三个点挡住 B</strong>C 在 3、0.70，比 B 更靠左还更高。若只看这两项，花更大代价选 B 没有必要。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reward-front-3" title="3 / 4　加进最高分 D"><img src="assets/diagrams/reward-front-3.svg" width="504" height="448" alt="加进最高分 D。D 在 8、0.75。A、C、D 都没有被别的点同时在两个方向压过。按离散候选画出可选的边界。" /></figure>
<p><strong>加进最高分 D</strong>D 在 8、0.75。A、C、D 都没有被别的点同时在两个方向压过。按离散候选画出可选的边界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reward-front-4" title="4 / 4　现在加一道预算线"><img src="assets/diagrams/reward-front-4.svg" width="504" height="448" alt="现在加一道预算线。若序列 KL 至多为 4，B 和 D 都越线。可行点里选 C，奖励为 0.70。换成至多 2 就只能选 A。" /></figure>
<p><strong>现在加一道预算线</strong>若序列 KL 至多为 4，B 和 D 都越线。可行点里选 C，奖励为 0.70。换成至多 2 就只能选 A。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §6.1 训练扫描、序列 KL 脚注 3 与原图 2 完整图注</summary>

典型RLHF的KL约束奖励最大化，同时权衡利用奖励与限制策略偏离参考分布。因此比较算法时，必须同时考察奖励与KL；奖励稍高但KL大得多，不一定是理想结果。

图2展示了情感任务中不同算法的奖励—KL前沿。对各算法进行多次训练，每次选择不同的保守程度参数：PPO的目标KL为$\{3,6,9,12\}$，DPO的$\beta$为$\{0.05,0.1,1,5\}$，Unlikelihood的$\alpha$为$\{0.05,0.1,0.5,1\}$；Preferred-FT则改变随机种子。扫描总计22次运行。每训练100步就在测试提示集合上评测一次，直至收敛，计算真实奖励的平均值以及相对参考策略的平均序列级KL，方向为$D_{\mathrm{KL}}(\pi\|\pi_{\mathrm{ref}})$。

原脚注3说明，这里的序列级KL是各时间步KL之和。我们发现，DPO给出的前沿最有效，在保持较小KL时取得最高奖励。这一点值得注意：首先，DPO与PPO优化相同目标，但DPO明显更有效，其奖励/KL权衡严格优于所比较的PPO；其次，即使PPO可以取得真实奖励，即PPO-GT，DPO的前沿仍然更好。

**原图2图注中译。** 左：期望奖励相对于参考策略KL的前沿。DPO在图示各KL值下提供最高期望奖励，展示了优化质量。右：以人工摘要为基线、GPT-4为评委的TL;DR摘要胜率。DPO超过PPO的最佳摘要表现，同时对采样温度变化更稳健。

> **编者证据注。** 这里的“严格优于”描述该模型、分类器、超参数扫描和训练预算下观察到的前沿，不是所有PPO实现都不可能达到最优解的证明。图中分类器被定义为受控实验的奖励真值，也不意味着它无误地衡量人类全部偏好。

</details>

**编者读图**　原图 2 左图把 22 次训练扫描中的检查点放在同一对坐标里，每 100 步评一次。一个点的横坐标是测出来的偏移，不是实验前设的 PPO 目标 KL，更不是 DPO 的 $\beta$。比较的是这批设置下能达到的前沿，不是保证多调几次也不会改变的算法排名。

### §6.2 DPO能扩展到真实偏好数据集吗？

**编者图解 · 同样叫胜率，对手可能换了三次**

<form class="rag-reel" id="reference-duels" tabindex="-1" aria-labelledby="reference-duels-title">
<div class="rag-toolbar">
<strong id="reference-duels-title">61%、57%、58% 为什么不能做一道减法？</strong>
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
<figure class="diagram" id="reference-duels-full" title="先固定右边站的是谁"><img src="assets/diagrams/reference-duels.svg" width="504" height="448" alt="先固定右边站的是谁。前两场在原图 2 右图，由 GPT-4 判模型摘要和测试集参考摘要。第三场换成人直接比较 DPO 和 PPO，连温度也换了。" /></figure>
<p><strong>先固定右边站的是谁</strong>前两场在原图 2 右图，由 GPT-4 判模型摘要和测试集参考摘要。第三场换成人直接比较 DPO 和 PPO，连温度也换了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reference-duels-1" title="1 / 4　第一场约 61%"><img src="assets/diagrams/reference-duels-1.svg" width="504" height="448" alt="第一场约 61%。DPO 在温度 0 时面对人工参考摘要。胜率约 61%，不是 DPO 赢 PPO 的比例。" /></figure>
<p><strong>第一场约 61%</strong>DPO 在温度 0 时面对人工参考摘要。胜率约 61%，不是 DPO 赢 PPO 的比例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reference-duels-2" title="2 / 4　第二场约 57%"><img src="assets/diagrams/reference-duels-2.svg" width="504" height="448" alt="第二场约 57%。PPO 在温度 0 时也面对人工参考摘要，约 57%。两者差约四个百分点，仍不知道正面对决有多少票。" /></figure>
<p><strong>第二场约 57%</strong>PPO 在温度 0 时也面对人工参考摘要，约 57%。两者差约四个百分点，仍不知道正面对决有多少票。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reference-duels-3" title="3 / 4　第三场改为直接对决"><img src="assets/diagrams/reference-duels-3.svg" width="504" height="448" alt="第三场改为直接对决。改用温度 0.25 的 DPO 和温度 0 的 PPO，请人比较。此时人选择 DPO 的比例是 58%。" /></figure>
<p><strong>第三场改为直接对决</strong>改用温度 0.25 的 DPO 和温度 0 的 PPO，请人比较。此时人选择 DPO 的比例是 58%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reference-duels-4" title="4 / 4　回到同一场换评委"><img src="assets/diagrams/reference-duels-4.svg" width="504" height="448" alt="回到同一场换评委。保持这场对决的对手和温度，换成强调简洁的 GPT-4 评委，表 2 给出 54%。不是把前两次胜率相减得到的。" /></figure>
<p><strong>回到同一场换评委</strong>保持这场对决的对手和温度，换成强调简洁的 GPT-4 评委，表 2 给出 54%。不是把前两次胜率相减得到的。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §6.2 摘要、测试集基线、温度和直接人评</summary>

接下来评测摘要与单轮对话。摘要中，ROUGE等自动指标与人类偏好的相关性可能较差[40]；先前工作发现，使用人类偏好进行PPO微调能得到更有效的摘要。我们在TL;DR测试集采样补全，计算相对测试集参考摘要的平均胜率。所有方法的采样温度从0.0变化到1.0，胜率见图2右侧。DPO、PPO与Preferred-FT都微调相同的GPT-J SFT模型。

DPO在温度0.0时取得约61%的胜率，超过PPO在其最佳温度0.0时的57%。DPO的最高胜率也超过Best-of-$N$基线。我们没有对DPO的$\beta$进行实质性调参，因此这些结果可能低估其潜力。DPO对采样温度明显更稳健；PPO在高温度下可能退化到基础GPT-J的水平。Preferred-FT没有显著超过SFT。§6.4还通过人类评测直接比较DPO与PPO：温度0.25的DPO回答，在与温度0的PPO回答比较时，被偏好的比例为58%。

</details>

<form class="rag-reel" id="hh-pool" tabindex="-1" aria-labelledby="hh-pool-title">
<div class="rag-toolbar">
<strong id="hh-pool-title">对话里的 Best-of-128，为什么不是一个训练好的 PPO？</strong>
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
<figure class="diagram" id="hh-pool-full" title="先看在哪一步付生成费"><img src="assets/diagrams/hh-pool.svg" width="504" height="448" alt="先看在哪一步付生成费。单轮 HH 对话的起点是用偏好回答微调的 Pythia-2.8B。一边直接改策略，一边在每次请求时挑选。下面一排点是后者这次真的要生成的候选。" /></figure>
<p><strong>先看在哪一步付生成费</strong>单轮 HH 对话的起点是用偏好回答微调的 Pythia-2.8B。一边直接改策略，一边在每次请求时挑选。下面一排点是后者这次真的要生成的候选。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="hh-pool-1" title="1 / 4　先拟合一个可用的起点"><img src="assets/diagrams/hh-pool-1.svg" width="504" height="448" alt="先拟合一个可用的起点。原来生成偏好集的模型拿不到。用被偏好的回答做 Preferred-FT，得到本实验的参考策略。" /></figure>
<p><strong>先拟合一个可用的起点</strong>原来生成偏好集的模型拿不到。用被偏好的回答做 Preferred-FT，得到本实验的参考策略。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="hh-pool-2" title="2 / 4　从这里分出两条路"><img src="assets/diagrams/hh-pool-2.svg" width="504" height="448" alt="从这里分出两条路。左路用偏好对训练 DPO 后生成一份。右路仍从 Preferred-FT 出发，先画出第一组十六份候选。" /></figure>
<p><strong>从这里分出两条路</strong>左路用偏好对训练 DPO 后生成一份。右路仍从 Preferred-FT 出发，先画出第一组十六份候选。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="hh-pool-3" title="3 / 4　右路凑齐八组"><img src="assets/diagrams/hh-pool-3.svg" width="504" height="448" alt="右路凑齐八组。八行各十六个，生成量共一百二十八份。打分器只交付其中一份，其余也消耗了推理预算。" /></figure>
<p><strong>右路凑齐八组</strong>八行各十六个，生成量共一百二十八份。打分器只交付其中一份，其余也消耗了推理预算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="hh-pool-4" title="4 / 4　对手是测试集中选中的回答"><img src="assets/diagrams/hh-pool-4.svg" width="504" height="448" alt="对手是测试集中选中的回答。两路交付的回答都和数据集的偏好回答比，由 GPT-4 判断。右路是论文采用的粗略代理，不是一个同条件的 PPO 实测点。" /></figure>
<p><strong>对手是测试集中选中的回答</strong>两路交付的回答都和数据集的偏好回答比，由 GPT-4 判断。右路是论文采用的粗略代理，不是一个同条件的 PPO 实测点。</p>
</div>
</div>
</form>

<details>
<summary>原文中译 · §6.2 单轮对话、脚注 5–6、原图 3 图注和对照边界</summary>

单轮对话使用Anthropic HH测试集中仅有一轮人类—助手交互的子集。GPT-4以测试集中的偏好回答为参照计算胜率。由于没有标准SFT模型，我们从预训练Pythia-2.8B出发，先在偏好回答上训练Preferred-FT作为参考模型，使补全落在模型分布内，再训练DPO。还比较了从Preferred-FT生成的128个候选中选最优者，以及以两个示例提示的Pythia-2.8B基础模型；在各方法表现最佳的温度下，DPO达到或超过它们。此任务的Best-of-$N$在128个补全左右趋于饱和，见原附录图4。

我们也评测了一个知名来源提供、在Anthropic HH上用PPO训练的RLHF模型，但未能找到使它优于基础Pythia-2.8B的提示或采样温度。结合TL;DR结果，以及两个方法优化相同奖励函数这一点，我们将Best-of-128视作PPO级别性能的粗略代理。总体上，DPO是既具有计算效率、又能优于Anthropic HH偏好回答的方法，并达到或超过计算昂贵的Best-of-128。图3还显示，DPO较快收敛到其最佳表现。原脚注5、6所指的模型及TRLX示例见页底。

**原图3图注中译。** 左：GPT-4计算的Anthropic HH单轮对话胜率；原图注称DPO是唯一优于该测试集中被选“摘要”的方法。右：训练过程中不同采样温度的胜率。DPO相对数据标签的改进在不同采样温度下较为稳定。

> **编者原文边界。** 图注的“summaries”原词在这个对话实验中应理解为回答；而左图的Best-of-128也能超过0.5，因此“唯一”不能脱离正文的“计算高效”限定。另一个边界是，作者没有在这里建立一个表现良好的同设定PPO直接对照，而使用Best-of-128作粗略代理；不能把代理比较改写成对所有对话PPO训练的直接胜出。

</details>

**编者补读 · §6.3 与表 1，不在下列中译范围内。** 上面的摘要来自论坛帖子。换一批新闻，沿用原策略和评委，会发生什么？

<form class="rag-reel" id="new-domain" tabindex="-1" aria-labelledby="new-domain-title">
<div class="rag-toolbar">
<strong id="new-domain-title">两种方法都没过一半，怎么还能说其中一种领先？</strong>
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
<figure class="diagram" id="new-domain-full" title="新题库和新基线要一起读"><img src="assets/diagrams/new-domain.svg" width="504" height="448" alt="新题库和新基线要一起读。换成 CNN/DailyMail 新闻，比较对象也随之换成新闻参考摘要。下面只画论文表 1 里的四个百分数。" /></figure>
<p><strong>新题库和新基线要一起读</strong>换成 CNN/DailyMail 新闻，比较对象也随之换成新闻参考摘要。下面只画论文表 1 里的四个百分数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="new-domain-1" title="1 / 4　把新闻送给原来的策略"><img src="assets/diagrams/new-domain-1.svg" width="504" height="448" alt="把新闻送给原来的策略。策略仍是从 Reddit 摘要实验得到的。评委用简洁版说明，把帖子改称新闻；测试没有重新训练这两份策略。" /></figure>
<p><strong>把新闻送给原来的策略</strong>策略仍是从 Reddit 摘要实验得到的。评委用简洁版说明，把帖子改称新闻；测试没有重新训练这两份策略。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="new-domain-2" title="2 / 4　在温度零比较"><img src="assets/diagrams/new-domain-2.svg" width="504" height="448" alt="在温度零比较。DPO 对新闻参考摘要的胜率是 36%，PPO 是 26%。相差十个百分点，两者都低于一半。" /></figure>
<p><strong>在温度零比较</strong>DPO 对新闻参考摘要的胜率是 36%，PPO 是 26%。相差十个百分点，两者都低于一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="new-domain-3" title="3 / 4　温度换成 0.25"><img src="assets/diagrams/new-domain-3.svg" width="504" height="448" alt="温度换成 0.25。现在对应 31% 和 23%，差八个百分点。相对排名没翻，不代表绝对成绩令人满意。" /></figure>
<p><strong>温度换成 0.25</strong>现在对应 31% 和 23%，差八个百分点。相对排名没翻，不代表绝对成绩令人满意。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="new-domain-4" title="4 / 4　把一半的线画穿两组"><img src="assets/diagrams/new-domain-4.svg" width="504" height="448" alt="把一半的线画穿两组。四根柱子都不到五成。只能说在这次迁移里 DPO 相对领先；一次迁移不能证明对任何新领域都稳健。" /></figure>
<p><strong>把一半的线画穿两组</strong>四根柱子都不到五成。只能说在这次迁移里 DPO 相对领先；一次迁移不能证明对任何新领域都稳健。</p>
</div>
</div>
</form>

### §6.4 用人类判断检验GPT-4判断

**编者图解 · 评委和人更接近，是哪一种接近？**

先读表 2 的同一列。S 只要求抓主要信息，C 还强调准确、简练，避免不相关细节。附录 C.2 说明评委用的是当时的 GPT-4-0314，每次随机排两篇的先后；不要把结果外推成今天任意同名服务的稳定属性。

<form class="rag-reel" id="judge-grid" tabindex="-1" aria-labelledby="judge-grid-title">
<div class="rag-toolbar">
<strong id="judge-grid-title">总体比例更接近，逐题反而离得更远</strong>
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
<figure class="diagram" id="judge-grid-full" title="两块刻度的分母不同"><img src="assets/diagrams/judge-grid.svg" width="504" height="448" alt="两块刻度的分母不同。上面问 DPO 赢了多少，下面问评委与人投向同一边多少。这里用的是论文表 2 的 DPO 列，不根据百分数猜测原始票数。" /></figure>
<p><strong>两块刻度的分母不同</strong>上面问 DPO 赢了多少，下面问评委与人投向同一边多少。这里用的是论文表 2 的 DPO 列，不根据百分数猜测原始票数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="judge-grid-1" title="1 / 4　人类的落点是 58%"><img src="assets/diagrams/judge-grid-1.svg" width="504" height="448" alt="人类的落点是 58%。DPO 温度 0.25 对 PPO 温度 0。先只标人类选 DPO 的比例，下面另留一排给逐题一致率。" /></figure>
<p><strong>人类的落点是 58%</strong>DPO 温度 0.25 对 PPO 温度 0。先只标人类选 DPO 的比例，下面另留一排给逐题一致率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="judge-grid-2" title="2 / 4　普通提示得到 47%"><img src="assets/diagrams/judge-grid-2.svg" width="504" height="448" alt="普通提示得到 47%。S 提示下 GPT-4 给出 47% 的胜率，离人评有 11 个百分点。逐项和人同向的比例为 70%。" /></figure>
<p><strong>普通提示得到 47%</strong>S 提示下 GPT-4 给出 47% 的胜率，离人评有 11 个百分点。逐项和人同向的比例为 70%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="judge-grid-3" title="3 / 4　要求简洁后得到 54%"><img src="assets/diagrams/judge-grid-3.svg" width="504" height="448" alt="要求简洁后得到 54%。C 提示下的胜率移到 54%，离人评只差 4 个百分点。但逐项一致率反而从 70% 变为 67%。" /></figure>
<p><strong>要求简洁后得到 54%</strong>C 提示下的胜率移到 54%，离人评只差 4 个百分点。但逐项一致率反而从 70% 变为 67%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="judge-grid-4" title="4 / 4　补上人和人之间的尺"><img src="assets/diagrams/judge-grid-4.svg" width="504" height="448" alt="补上人和人之间的尺。人和人同向为 65%，也是下排的数。选哪种提示要看你要估计系统胜率，还是还原某一道题的选择。" /></figure>
<p><strong>补上人和人之间的尺</strong>人和人同向为 65%，也是下排的数。选哪种提示要看你要估计系统胜率，还是还原某一道题的选择。</p>
</div>
</div>
</form>

**原文中译 · §6.4 评委提示和表 2**

我们基于TL;DR摘要实验进行人类研究，检验GPT-4判断的可靠性，并使用两种GPT-4提示。GPT-4 (S)，即simple，只问哪个摘要更好地概括帖子的关键信息。GPT-4 (C)，即concise，还要求比较哪个摘要更简洁；使用这一提示是因为，在(S)提示下，GPT-4相较人类更偏好较长、重复较多的摘要。完整提示见原附录C.2。

我们选择最高表现的DPO（温度0.25）、最低表现的PPO（温度1.0）和居中的SFT（温度0.25），以覆盖多种样本质量；三者都与贪心采样的PPO，即其最佳温度0时的结果比较。在两种提示下，GPT-4与人类的一致程度大体与人类之间相当，因此可以作为合理代理。受人工评委数量限制，只有DPO与PPO-1的比较收集了多个人类判断。总体上，GPT-4 (C)给出的胜率更能代表人类，所以§6.2采用该提示。人工研究的网页界面和志愿者名单见原附录D.3。

**原表2完整数值：所有列均与温度0的PPO比较。** 除第一行外，数值以百分比计；“—”表示未收集，而非零。

| 统计量 | DPO | SFT | PPO-1 |
| --- | ---: | ---: | ---: |
| 回答者数（原表N respondents） | 272 | 122 | 199 |
| GPT-4 (S)胜率 | 47 | 27 | 13 |
| GPT-4 (C)胜率 | 54 | 32 | 12 |
| 人类胜率 | 58 | 43 | 17 |
| GPT-4 (S)—人类逐判断一致率 | 70 | 77 | 86 |
| GPT-4 (C)—人类逐判断一致率 | 67 | 79 | 85 |
| 人类—人类逐判断一致率 | 65 | — | 87 |

**原表2图注中译。** 比较TL;DR摘要上的人类与GPT-4胜率，以及逐条判断的一致程度。人类与GPT-4的意见一致程度，大体相当于人类彼此之间。每个实验都比较表列方法生成的摘要与温度0的PPO生成的摘要。

> **编者分母注。** “某方法赢了多少”与“两位评委是否作出同一判断”不是同一指标。比如DPO的人类胜率是58%，而GPT-4 (C)—人类一致率是67%；后者不是DPO另一个胜率。这里也没有把有限人评推出为所有任务、所有评委提示的普适有效性。

**编者反例 · 不用论文里的原始票，也能看清两个指标的区别。**

<form class="rag-reel" id="equal-win" tabindex="-1" aria-labelledby="equal-win-title">
<div class="rag-toolbar">
<strong id="equal-win-title">两个评委都投了三张赞成票，能没有一题同意吗？</strong>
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
<figure class="diagram" id="equal-win-full" title="每列是一道题，不能把答案重新排序"><img src="assets/diagrams/equal-win.svg" width="504" height="448" alt="每列是一道题，不能把答案重新排序。六道独立的二选一，无平局。实心圆选 W，空心圆选 L。看最下面有几列相同。此图是自拟票，不是表 2 的反推。" /></figure>
<p><strong>每列是一道题，不能把答案重新排序</strong>六道独立的二选一，无平局。实心圆选 W，空心圆选 L。看最下面有几列相同。此图是自拟票，不是表 2 的反推。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="equal-win-1" title="1 / 4　先固定第一排"><img src="assets/diagrams/equal-win-1.svg" width="504" height="448" alt="先固定第一排。评委甲前三题都选 W，后三题都选 L。W 胜率是一半。" /></figure>
<p><strong>先固定第一排</strong>评委甲前三题都选 W，后三题都选 L。W 胜率是一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="equal-win-2" title="2 / 4　乙先照着投"><img src="assets/diagrams/equal-win-2.svg" width="504" height="448" alt="乙先照着投。乙也在前三题投 W。两人各有三张赞成票，六题都一致。" /></figure>
<p><strong>乙先照着投</strong>乙也在前三题投 W。两人各有三张赞成票，六题都一致。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="equal-win-3" title="3 / 4　交换乙的第三票和第四票"><img src="assets/diagrams/equal-win-3.svg" width="504" height="448" alt="交换乙的第三票和第四票。W 票数仍是三张。第 3、4 题意见相反了，所以只有四题同向，约 66.7%。" /></figure>
<p><strong>交换乙的第三票和第四票</strong>W 票数仍是三张。第 3、4 题意见相反了，所以只有四题同向，约 66.7%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="equal-win-4" title="4 / 4　把乙的三张票都挪到右边"><img src="assets/diagrams/equal-win-4.svg" width="504" height="448" alt="把乙的三张票都挪到右边。两位评委仍各给 W 50% 的胜率，却没有一题同向。一致率是零。" /></figure>
<p><strong>把乙的三张票都挪到右边</strong>两位评委仍各给 W 50% 的胜率，却没有一题同向。一致率是零。</p>
</div>
</div>
</form>

### §7 讨论

**原文中译 · §7 讨论和作者列出的局限**

从偏好学习，是训练有能力且对齐的语言模型的一种强大、可扩展框架。我们提出DPO这一简单训练范式，不借助强化学习训练循环，就能从偏好训练语言模型。与其为了使用现成RL算法，把偏好学习问题强行改造成标准RL问题，DPO识别了语言模型策略与奖励函数之间的映射，从而用简单的交叉熵损失直接满足人类偏好，而不使用RL，也不损失该理论框架下的一般性。几乎不调超参数时，DPO达到或超过包括PPO在内的既有RLHF方法，因此实质性降低了根据人类偏好训练更多语言模型的门槛。

**局限与未来工作。** 这些结果提出了一些重要问题。与显式奖励学习相比，DPO策略如何在分布外泛化？初步结果显示它能像PPO模型一样泛化，但还需更全面研究。例如，使用DPO策略自标注的训练，能否同样有效地利用无标签提示？奖励过度优化会怎样出现在直接偏好优化中？图3右侧轻微的性能下降是否就是这种现象？此外，本文只评测到6B参数，探索将DPO扩展到大几个数量级的前沿模型，是值得研究的方向。评测方面，GPT-4计算的胜率受提示影响，未来可研究怎样从自动系统获取高质量判断。DPO也可能用于人类偏好语言模型以外的场景，包括其他模态的生成模型。

**编者读法**　原图 3 右侧后段的小幅下降是作者提出的疑问，不是已经查明的过度优化。最高 6B 的模型范围、特定温度和比较对手，都跟这条证据绑在一起。[回看课堂对不同实验条件的保留](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p61)。

## 第二部分：编者公式校读与原创练习

### 1. 最优解是分布层面的结果，不是有限神经网络的保证

**编者图解 · 一个比较有没有把其他答案也管住？**

<form class="rag-reel" id="free-mass" tabindex="-1" aria-labelledby="free-mass-title">
<div class="rag-toolbar">
<strong id="free-mass-title">固定 W 对 L 的优势，把质量转给没参赛的 U</strong>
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
<figure class="diagram" id="free-mass-full" title="现在有三个可能的回答"><img src="assets/diagrams/free-mass.svg" width="504" height="448" alt="现在有三个可能的回答。起点 W、L、U 分别是 10%、40%、50%。只收过 W 胜 L 的票，U 从来没被比较过。观察底下那对赔率和上面的整条分布。" /></figure>
<p><strong>现在有三个可能的回答</strong>起点 W、L、U 分别是 10%、40%、50%。只收过 W 胜 L 的票，U 从来没被比较过。观察底下那对赔率和上面的整条分布。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="free-mass-1" title="1 / 4　固定尺上的比是 1 比 4"><img src="assets/diagrams/free-mass-1.svg" width="504" height="448" alt="固定尺上的比是 1 比 4。参考模型中 W 对 L 的赔率为 0.10 除以 0.40，即 1/4。U 占了一半。" /></figure>
<p><strong>固定尺上的比是 1 比 4</strong>参考模型中 W 对 L 的赔率为 0.10 除以 0.40，即 1/4。U 占了一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="free-mass-2" title="2 / 4　第一份策略给 W 两成"><img src="assets/diagrams/free-mass-2.svg" width="504" height="448" alt="第一份策略给 W 两成。当前依次为 20%、30%、50%。W 对 L 的赔率是 2/3，除以起点的 1/4，得到 8/3。" /></figure>
<p><strong>第一份策略给 W 两成</strong>当前依次为 20%、30%、50%。W 对 L 的赔率是 2/3，除以起点的 1/4，得到 8/3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="free-mass-3" title="3 / 4　同时缩小两名参赛者"><img src="assets/diagrams/free-mass-3.svg" width="504" height="448" alt="同时缩小两名参赛者。把 W 和 L 都乘 0.4，各剩 8% 和 12%。多出来的三成给 U，它升到 80%。" /></figure>
<p><strong>同时缩小两名参赛者</strong>把 W 和 L 都乘 0.4，各剩 8% 和 12%。多出来的三成给 U，它升到 80%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="free-mass-4" title="4 / 4　赔率始终没动"><img src="assets/diagrams/free-mass-4.svg" width="504" height="448" alt="赔率始终没动。8/12 仍是 2/3。两份策略在这张票上损失一样，真实写出 W 的机会却从 20% 降到 8%。需要更多比较才能约束 U。" /></figure>
<p><strong>赔率始终没动</strong>8/12 仍是 2/3。两份策略在这张票上损失一样，真实写出 W 的机会却从 20% 降到 8%。需要更多比较才能约束 U。</p>
</div>
</div>
</form>

<details>
<summary>编者校读 · 附录 A.1 的 KL 重写、§5 的等价类与方差解释</summary>

附录A.1的核心不是“把奖励除以温度做softmax”这么一句口诀。固定$x$，令$Z(x)$有限、$\beta>0$，并只在参考策略支持集上考虑策略。定义$\pi_r$如式(4)，可把目标精确重写为

$$
\begin{aligned}
J_x(\pi)&=\beta\log Z(x)\\
&\quad-\beta D_{\mathrm{KL}}(\pi\|\pi_r).
\end{aligned}
$$

第一项不依赖待优化策略，KL非负，因此非参数化策略空间里的最优解为$\pi_r$。参考分布概率为零的回答，不能凭这个公式凭空获得正质量；若把正质量放到参考零概率处，正向KL会发散。有限模型族、有限偏好覆盖、偏好模型失配和非凸优化，都会阻止“闭式最优策略”直接等同于实际训练所得策略。

§5.1再说明，$r'(x,y)=r(x,y)+f(x)$不改变同提示内的偏好差，也不改变式(4)的最优策略。因此DPO只需选取奖励等价类的一个代表；它选出的代表满足配分函数为1。这里的“不损失一般性”指这个奖励等价类的参数化结论，不是保证实际标注者具有统一、传递、无冲突的偏好。

§5.2将配分函数的对数与soft value baseline联系起来：它不改变分布层面的最优解，却会影响策略梯度方差。这个解释不意味着任何critic都无用，而是说明“目标等价”和“估计器同样稳定”不能混为一谈。

</details>

<form class="rag-reel" id="soft-baseline" tabindex="-1" aria-labelledby="soft-baseline-title">
<div class="rag-toolbar">
<strong id="soft-baseline-title">最优策略不动，单次梯度的抖动会变吗？</strong>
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
<figure class="diagram" id="soft-baseline-full" title="只替换一个与回答无关的基线"><img src="assets/diagrams/soft-baseline.svg" width="504" height="448" alt="只替换一个与回答无关的基线。自拟两种回答，当前各一半，奖励 3 和 1。对 W 的二分类分数求导，两种样本的对数概率斜率为正、负 0.5。" /></figure>
<p><strong>只替换一个与回答无关的基线</strong>自拟两种回答，当前各一半，奖励 3 和 1。对 W 的二分类分数求导，两种样本的对数概率斜率为正、负 0.5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="soft-baseline-1" title="1 / 4　先按奖励乘斜率"><img src="assets/diagrams/soft-baseline-1.svg" width="504" height="448" alt="先按奖励乘斜率。不减基线，采到 W 梯度估计为 1.5，采到 L 为负 0.5。它们等可能，平均是 0.5。" /></figure>
<p><strong>先按奖励乘斜率</strong>不减基线，采到 W 梯度估计为 1.5，采到 L 为负 0.5。它们等可能，平均是 0.5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="soft-baseline-2" title="2 / 4　画出离均值的距离"><img src="assets/diagrams/soft-baseline-2.svg" width="504" height="448" alt="画出离均值的距离。两种结果离 0.5 都有 1，方差是 1。期望方向没问题，每一次却能差很大。" /></figure>
<p><strong>画出离均值的距离</strong>两种结果离 0.5 都有 1，方差是 1。期望方向没问题，每一次却能差很大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="soft-baseline-3" title="3 / 4　两种奖励都减去二"><img src="assets/diagrams/soft-baseline-3.svg" width="504" height="448" alt="两种奖励都减去二。基线不看选中了谁。奖励变成 1 和负 1。再乘各自斜率，都得到正 0.5。" /></figure>
<p><strong>两种奖励都减去二</strong>基线不看选中了谁。奖励变成 1 和负 1。再乘各自斜率，都得到正 0.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="soft-baseline-4" title="4 / 4　两个点重合"><img src="assets/diagrams/soft-baseline-4.svg" width="504" height="448" alt="两个点重合。期望仍是 0.5，这个特例的方差降到零。不是任意基线都这么好，也不是在说论文的软价值恒等于二。" /></figure>
<p><strong>两个点重合</strong>期望仍是 0.5，这个特例的方差降到零。不是任意基线都这么好，也不是在说论文的软价值恒等于二。</p>
</div>
</div>
</form>

<details>
<summary>为什么这一项不会改变期望？</summary>

对固定提示、固定采样分布，在这里把基线 $b(x)$ 当成不随采样回答改变的常数。$\sum_y p(y)\nabla\log p(y)=\nabla\sum_y p(y)=0$，所以减掉它不改变这个分数函数估计的期望。图单独展示固定奖励部分，未画 KL 项或学习价值网络的过程。§5.2 讨论的特定基线与 $\beta\log Z(x)$ 有关；实际估计它也有成本。

</details>

**编者补读 · 三份回答，要选出整个名次呢？**

<form class="rag-reel" id="rank-chain" tabindex="-1" aria-labelledby="rank-chain-title">
<div class="rag-toolbar">
<strong id="rank-chain-title">先拿走第一名，第二轮分母还剩多少？</strong>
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
<figure class="diagram" id="rank-chain-full" title="附录 A.3 的一组自拟权重"><img src="assets/diagrams/rank-chain.svg" width="504" height="448" alt="附录 A.3 的一组自拟权重。三份回答的指数权重分别是 3、2、1。想看到的完整顺序是 W 在前、L 第二、U 最后。每次只从还在场的回答中挑。" /></figure>
<p><strong>附录 A.3 的一组自拟权重</strong>三份回答的指数权重分别是 3、2、1。想看到的完整顺序是 W 在前、L 第二、U 最后。每次只从还在场的回答中挑。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-chain-1" title="1 / 4　第一轮共六份重量"><img src="assets/diagrams/rank-chain-1.svg" width="504" height="448" alt="第一轮共六份重量。W 有三份，第一名是 W 的概率为 3/6。此时不能先把 U 忽略掉。" /></figure>
<p><strong>第一轮共六份重量</strong>W 有三份，第一名是 W 的概率为 3/6。此时不能先把 U 忽略掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-chain-2" title="2 / 4　拿掉已选的 W"><img src="assets/diagrams/rank-chain-2.svg" width="504" height="448" alt="拿掉已选的 W。余下 L 两份、U 一份。条件在 W 已经第一，接着选中 L 的概率为 2/3。" /></figure>
<p><strong>拿掉已选的 W</strong>余下 L 两份、U 一份。条件在 W 已经第一，接着选中 L 的概率为 2/3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-chain-3" title="3 / 4　最后只剩 U"><img src="assets/diagrams/rank-chain-3.svg" width="504" height="448" alt="最后只剩 U。最后一名没有选择余地，概率为 1。整条顺序的概率为 3/6 乘 2/3 乘 1，等于 1/3。" /></figure>
<p><strong>最后只剩 U</strong>最后一名没有选择余地，概率为 1。整条顺序的概率为 3/6 乘 2/3 乘 1，等于 1/3。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-chain-4" title="4 / 4　改为只给两份候选"><img src="assets/diagrams/rank-chain-4.svg" width="504" height="448" alt="改为只给两份候选。如果开始就只有 W 和 L，W 胜的概率是 3/5。这是二选一模型，不是刚才完整排名的概率。" /></figure>
<p><strong>改为只给两份候选</strong>如果开始就只有 W 和 L，W 胜的概率是 3/5。这是二选一模型，不是刚才完整排名的概率。</p>
</div>
</div>
</form>

在 Plackett–Luce 模型里，每轮剩余权重都按同一个提示归一化。一起乘一个常数，每一轮的分子和分母都能消掉它。这才是附录 A.3 把同样的变量替换推广到完整排名的理由，不能把共享回答的所有两两判断当独立投票直接相乘。

### 2. A.4有符号不一致：以主式和求导核对

<form class="rag-reel" id="sign-check" tabindex="-1" aria-labelledby="sign-check-title">
<div class="rag-toolbar">
<strong id="sign-check-title">故意把赢家输家写反，哪个例子会被推得最重？</strong>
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
<figure class="diagram" id="sign-check-full" title="用三个分差检查符号"><img src="assets/diagrams/sign-check.svg" width="504" height="448" alt="用三个分差检查符号。下图固定 β 为 1。蓝色按正文取输家减赢家，橙色演示反过来的权重。对照的是权重，不是把整个误写的损失当作正确目标。" /></figure>
<p><strong>用三个分差检查符号</strong>下图固定 β 为 1。蓝色按正文取输家减赢家，橙色演示反过来的权重。对照的是权重，不是把整个误写的损失当作正确目标。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sign-check-1" title="1 / 4　明显判反"><img src="assets/diagrams/sign-check-1.svg" width="504" height="448" alt="明显判反。取 z 为负 ln 9，此时只给赢家一成胜率。正确权重是 0.9，读反只剩 0.1。" /></figure>
<p><strong>明显判反</strong>取 z 为负 ln 9，此时只给赢家一成胜率。正确权重是 0.9，读反只剩 0.1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sign-check-2" title="2 / 4　恰好打平"><img src="assets/diagrams/sign-check-2.svg" width="504" height="448" alt="恰好打平。在 z 等于零处，两种读法的权重都是 0.5。只测打平的例子发现不了符号错。" /></figure>
<p><strong>恰好打平</strong>在 z 等于零处，两种读法的权重都是 0.5。只测打平的例子发现不了符号错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sign-check-3" title="3 / 4　已经很有把握"><img src="assets/diagrams/sign-check-3.svg" width="504" height="448" alt="已经很有把握。换成 z 等于 ln 9，赢家胜率九成。正确权重降到 0.1，读反反而是 0.9。" /></figure>
<p><strong>已经很有把握</strong>换成 z 等于 ln 9，赢家胜率九成。正确权重降到 0.1，读反反而是 0.9。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sign-check-4" title="4 / 4　把三点连起来"><img src="assets/diagrams/sign-check-4.svg" width="504" height="448" alt="把三点连起来。正确机制给错得重的对更大的权重。只要沿着横轴看斜率方向，就能发现附录末式与正文解释不一致。" /></figure>
<p><strong>把三点连起来</strong>正确机制给错得重的对更大的权重。只要沿着横轴看斜率方向，就能发现附录末式与正文解释不一致。</p>
</div>
</div>
</form>

<details>
<summary>编者勘误 · v3 第 17 页式 (21) 与主文的次序，逐步求导</summary>

实际查看v3物理页17发现：附录A.4式(21)把sigmoid中的次序写成不偏好项减偏好项，后续最终梯度中的sigmoid次序也与§4不一致。这不是提取文本造成的换序；原PDF亦如此。与此同时，主文式(7)、页5梯度和附录B代码一致。因此本页主译文按§4原式保留，以下给出编者独立链式求导，而不暗中把附录原式改成“作者已修正”。

$$
\ell(z)=-\log\sigma(z),
\qquad \ell'(z)=-\sigma(-z).
$$

$$
\nabla_\theta z_\theta=\beta(g_w-g_l),
$$

$$
\nabla_\theta\ell
=-\beta\sigma(-z_\theta)(g_w-g_l).
$$

当模型已将偏好顺序分得很清楚，$z$很大，权重接近零；当排序颠倒，$z$很负，权重接近$\beta$。这正是主文的机制解释。附录A.2末尾把偏好概率称为“per-instance loss”也要结合式(7)理解：概率还需取负对数才是损失。

</details>

<form class="rag-reel" id="beta-weight" tabindex="-1" aria-labelledby="beta-weight-title">
<div class="rag-toolbar">
<strong id="beta-weight-title">加大 β，每一下都更轻吗？</strong>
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
<figure class="diagram" id="beta-weight-full" title="固定这一对的对数比差为 ln 4"><img src="assets/diagrams/beta-weight.svg" width="504" height="448" alt="固定这一对的对数比差为 ln 4。理想策略的偏离代价和当前一对的梯度系数是两件事。下图在同一个模型位置，只改 β。高度表示局部权重。" /></figure>
<p><strong>固定这一对的对数比差为 ln 4</strong>理想策略的偏离代价和当前一对的梯度系数是两件事。下图在同一个模型位置，只改 β。高度表示局部权重。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="beta-weight-1" title="1 / 4　β 取一半"><img src="assets/diagrams/beta-weight-1.svg" width="504" height="448" alt="β 取一半。此时指数赔率为 2。权重是 0.5 除以 3，约 0.1667。" /></figure>
<p><strong>β 取一半</strong>此时指数赔率为 2。权重是 0.5 除以 3，约 0.1667。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="beta-weight-2" title="2 / 4　β 取一"><img src="assets/diagrams/beta-weight-2.svg" width="504" height="448" alt="β 取一。赔率变为 4。权重是 1 除以 5，升到 0.2。" /></figure>
<p><strong>β 取一</strong>赔率变为 4。权重是 1 除以 5，升到 0.2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="beta-weight-3" title="3 / 4　β 取二"><img src="assets/diagrams/beta-weight-3.svg" width="504" height="448" alt="β 取二。赔率变为 16。权重是 2 除以 17，约 0.1176。先升后降。" /></figure>
<p><strong>β 取二</strong>赔率变为 16。权重是 2 除以 17，约 0.1176。先升后降。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="beta-weight-4" title="4 / 4　换一对恰好打平的回答"><img src="assets/diagrams/beta-weight-4.svg" width="504" height="448" alt="换一对恰好打平的回答。如果对数比差为零，权重则是 β 的一半。这三种设置会给出 0.25、0.5、1，方向不再和上面那组相同。" /></figure>
<p><strong>换一对恰好打平的回答</strong>如果对数比差为零，权重则是 β 的一半。这三种设置会给出 0.25、0.5、1，方向不再和上面那组相同。</p>
</div>
</div>
</form>

### 3. 序列概率、mask和参考模型各有什么边界？

<form class="rag-reel" id="path-score" tabindex="-1" aria-labelledby="path-score-title">
<div class="rag-toolbar">
<strong id="path-score-title">从提示末尾出发，沿两条分支走到 EOS</strong>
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
<figure class="diagram" id="path-score-full" title="只收回答格的对数概率"><img src="assets/diagrams/path-score.svg" width="504" height="448" alt="只收回答格的对数概率。换一组有不同长度的示例。上排 W 只有两步，下排 L 有四步。格内上下两行是当前和冻结参考在已有前缀下给目标词元的概率。" /></figure>
<p><strong>只收回答格的对数概率</strong>换一组有不同长度的示例。上排 W 只有两步，下排 L 有四步。格内上下两行是当前和冻结参考在已有前缀下给目标词元的概率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="path-score-1" title="1 / 4　先对齐第一格"><img src="assets/diagrams/path-score-1.svg" width="504" height="448" alt="先对齐第一格。提示是共同条件，不能并入回答置信度。W 首步当前 0.4、参考 0.2；L 首步两边都是 0.4。两条回答起点相同，目标不同。" /></figure>
<p><strong>先对齐第一格</strong>提示是共同条件，不能并入回答置信度。W 首步当前 0.4、参考 0.2；L 首步两边都是 0.4。两条回答起点相同，目标不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="path-score-2" title="2 / 4　W 已经走完"><img src="assets/diagrams/path-score-2.svg" width="504" height="448" alt="W 已经走完。W 的第二格是 EOS，双方都给 0.5。连乘得到当前 0.20、参考 0.10。后面两个填充位置不算分。" /></figure>
<p><strong>W 已经走完</strong>W 的第二格是 EOS，双方都给 0.5。连乘得到当前 0.20、参考 0.10。后面两个填充位置不算分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="path-score-3" title="3 / 4　L 继续读自己的前缀"><img src="assets/diagrams/path-score-3.svg" width="504" height="448" alt="L 继续读自己的前缀。L 当前前三步连乘为 0.4 乘 0.75 乘 0.8，等于 0.24。参考是 0.4 乘 0.5 乘 0.5，等于 0.10。还不能停。" /></figure>
<p><strong>L 继续读自己的前缀</strong>L 当前前三步连乘为 0.4 乘 0.75 乘 0.8，等于 0.24。参考是 0.4 乘 0.5 乘 0.5，等于 0.10。还不能停。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="path-score-4" title="4 / 4　补上 L 的结束符"><img src="assets/diagrams/path-score-4.svg" width="504" height="448" alt="补上 L 的结束符。当前再乘 0.625，参考再乘 0.5。完整概率是 0.15 和 0.05。W 相对参考翻倍，L 却变成三倍。" /></figure>
<p><strong>补上 L 的结束符</strong>当前再乘 0.625，参考再乘 0.5。完整概率是 0.15 和 0.05。W 相对参考翻倍，L 却变成三倍。</p>
</div>
</div>
</form>

图把分词简化成 W「待查、EOS」和 L「见、A17、闭馆、EOS」，用任意小词表演示。首步还可生成其他内容，其余分支未画，不把 W 和 L 当作全部质量。图上沿路**乘**条件概率，实际在对数轴上就是**加**。不要拿某一格已经取过平均的值替整条路径。

<details>
<summary>编者校读 · 计分范围、冻结的参考、附录 B 超参数</summary>

DPO原式使用**回答序列的条件概率**，不是每token平均对数概率：

$$
\log\pi_\theta(y\mid x)
=\sum_{t=1}^{T}\log\pi_\theta(y_t\mid x,y_{<t}).
$$

提示token负责提供条件，不应混入回答似然；padding不计分，EOS是否计入必须在两分支和参考模型之间一致。把和改成平均会改变不同长度回答的相对权重，已不是不加说明的原DPO。参考模型被冻结：反传通过当前策略的两条回答路径，不通过参考log-prob。隐式奖励可以作为日志指标，但不用再另训一个可反传奖励网络。

本节不提供官方作业实现。原附录B的默认配方是$\beta=0.1$、batch 64、RMSprop、学习率$10^{-6}$、150步线性warmup；TL;DR改用$\beta=0.5$，其他参数相同。它们是该论文实验设置，不是所有DPO训练或2026作业都必须照搬的定律。

</details>

<form class="rag-reel" id="length-flip" tabindex="-1" aria-labelledby="length-flip-title">
<div class="rag-toolbar">
<strong id="length-flip-title">分别按长度除，谁的相对提升更大？</strong>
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
<figure class="diagram" id="length-flip-full" title="沿用刚才两条路径"><img src="assets/diagrams/length-flip.svg" width="504" height="448" alt="沿用刚才两条路径。W 的相对倍数是 2，用两格；L 的相对倍数是 3，用四格。横向条长表示自然对数，下面比较每一小段的长度。" /></figure>
<p><strong>沿用刚才两条路径</strong>W 的相对倍数是 2，用两格；L 的相对倍数是 3，用四格。横向条长表示自然对数，下面比较每一小段的长度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-flip-1" title="1 / 4　先比较总长"><img src="assets/diagrams/length-flip-1.svg" width="504" height="448" alt="先比较总长。W 的整段对数比约 0.693，L 约 1.099。用原式，前者减后者为负。" /></figure>
<p><strong>先比较总长</strong>W 的整段对数比约 0.693，L 约 1.099。用原式，前者减后者为负。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-flip-2" title="2 / 4　按词元数均分"><img src="assets/diagrams/length-flip-2.svg" width="504" height="448" alt="按词元数均分。把 W 的条分成两份，把 L 的条分成四份。这里是把总和等分来展示平均，不是声称每一步的真实贡献相等。" /></figure>
<p><strong>按词元数均分</strong>把 W 的条分成两份，把 L 的条分成四份。这里是把总和等分来展示平均，不是声称每一步的真实贡献相等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-flip-3" title="3 / 4　各取一份并对齐"><img src="assets/diagrams/length-flip-3.svg" width="504" height="448" alt="各取一份并对齐。W 平均约 0.347，L 平均约 0.275。短条的一份反而更长，分差变成正数。" /></figure>
<p><strong>各取一份并对齐</strong>W 平均约 0.347，L 平均约 0.275。短条的一份反而更长，分差变成正数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-flip-4" title="4 / 4　连比较结论也翻了"><img src="assets/diagrams/length-flip-4.svg" width="504" height="448" alt="连比较结论也翻了。固定 β 为 0.5，按和时 W 胜的预测约 44.95%，按均值约 50.90%。归一化确实换了目标。" /></figure>
<p><strong>连比较结论也翻了</strong>固定 β 为 0.5，按和时 W 胜的预测约 44.95%，按均值约 50.90%。归一化确实换了目标。</p>
</div>
</div>
</form>

这和提示有没有参加前向计算无关，也不是为防止下溢而做的等价数值处理。若固定同一条提示，两边公共常数会在序列**和**的差里消掉；各自再除以不同长度就不能这么推了。[课堂第 60 页的两种变体](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p60)。

### 4. 原创算例：比值提升不等于绝对概率胜出

<details>
<summary>把第一幅图的四成、六成二和局部系数放回同一行算式</summary>

只考虑两个回答，参考分布为$(0.2,0.8)$，当前分布为$(0.4,0.6)$，第一个是偏好回答，取$\beta=0.5$。偏好回答仍比另一回答概率小，但相对参考的赔率已改善：

$$
z=\tfrac12\log\frac{0.4/0.2}{0.6/0.8}
=\tfrac12\log\frac83.
$$

于是$z\approx0.490415$，模型隐式预测该偏好成立的概率约$0.620204$，损失为$\log(1+\sqrt{3/8})$。对两个独立log-prob坐标的局部系数是$(-0.189898,+0.189898)$。这里“独立坐标”用于解释梯度，不代表神经网络能独立改变两条序列而不影响其他回答。

再从最优分布看：参考分布$(1/2,1/2)$，奖励$(\log3,0)$，取$\beta=1$，则$Z=2$、最优策略$(3/4,1/4)$。DPO隐式奖励为$(\log(3/2),\log(1/2))$；它与原奖励相差共同常数$-\log2$，但偏好概率仍为$3/4$。这同时检验了支持集内重参数化、配分函数消去与奖励不可辨识性。

</details>

### 5. 自测与分层答案

**1．“DPO不需要奖励模型”是否等于不需要奖励信息？**

<details>
<summary>核对第 1 题</summary>

不等于。显式奖励网络可以省略，偏好标签仍提供训练信号；标签质量、采样覆盖与标注者分歧仍然存在。

</details>

**2．为什么两条回答必须来自同一个提示才能直接消去$Z$？**

<details>
<summary>核对第 2 题</summary>

因为被消去的是相同的$\beta\log Z(x)$；跨提示比较一般有两个不同常数。

</details>

**3．能否把$\pi_{\mathrm{ref}}$理解成每次更新前的old policy？**

<details>
<summary>核对第 3 题</summary>

不能。论文的参考模型是训练目标的锚点，不是PPO中的采样行为策略快照。随每一步改参考会改变DPO目标。

</details>

**4．增大$\beta$是否总使每一步梯度更小？**

<details>
<summary>核对第 4 题</summary>

不一定。理想RLHF最优解中，更大$\beta$意味着更强KL约束；但当前样本的梯度系数是$\beta\sigma(-\beta\Delta a)$，不是简单的反比。目标层面与局部优化动力学必须分开。

</details>

**5．GPT-4 (C)的54%与人类58%为什么都合理但不能互换？**

<details>
<summary>核对第 5 题</summary>

它们使用不同评委；一致率又是另一分母。判断标准、提示、采样温度和比较基线都是测量定义的一部分。

</details>

## 来源、许可与实际阅读边界

- 原作：Rafael Rafailov、Archit Sharma、Eric Mitchell、Stefano Ermon、Christopher D. Manning、Chelsea Finn，*Direct Preference Optimization: Your Language Model is Secretly a Reward Model*。固定[arXiv:2305.18290v3](https://arxiv.org/abs/2305.18290v3)，版本日期2024-07-29；[固定PDF](https://arxiv.org/pdf/2305.18290v3)。首次提交年份2023不替代本页的固定版本日期。
- 许可：固定元数据的许可链接为[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，[法律文本](https://creativecommons.org/licenses/by/4.0/legalcode)允许在遵守署名和修改说明的条件下制作、传播翻译改编。本文译文同以CC BY 4.0提供。**修改说明：** 中文翻译、排版分行、辅助符号、编者注与原创算例；保留实验数值与限定，明确记录附录符号问题。本页非官方译本，未经作者或Stanford背书；原作按许可不提供保证。
- 第三方边界：论文许可不自动授权再分发IMDb、Reddit、Anthropic HH中的原始文本、模型权重、GPT-4服务或第三方软件。本页不镜像这些资产，也未下载它们。原文脚注2/4：[摘要SFT模型](https://huggingface.co/CarperAI/openai_summarize_tldr_sft)；脚注5：[对话PPO模型](https://huggingface.co/reciprocate/ppo_hh_pythia-6B)；脚注6：[TRLX HH示例](https://github.com/CarperAI/trlx/tree/main/examples/hh)。这些仅保留原文所指地址，不表示本轮审计了可用性或其许可。

- **图解改动**　原节顺序、作者口吻、公式、相关图 2、3 和表 2 的中译与脚注保留；用折叠分开长段和校读。新增的分步示意、算例、评测对照为编者独立解释，非论文原图。开头两回答例与第二部分自拟数值相同，四点前沿、六票错位和各分叉并非论文数据；有论文数值的图已在相邻文字注明表、节及条件。
- **选读范围**　§§3–4、6.1–6.2、6.4–7 为编者选定的核心，补入 §6 开头的实验设置，非斯坦福官方必读清单。§6.3 与表 1 只作独立图解；§§5.1–5.2、A.1–A.4、B、C.1–C.2 及 C.3、D.1 的基线说明用于核对，非附录完整中译。§§1–2、A.5–A.6、其他附录和外部文献不在完整精读范围。不提供模型权重、原始样本或作业实现。

### 译文保留的原论文参考编号

正文方括号沿用 DPO 原论文的参考编号，下面保留相应书目的定位；年份按原参考表，不代表另行精读这些文献。IMDb 数据对应原表 [24]。

| 原编号 | 文献识别 | 原参考表物理页 |
| --- | --- | --- |
| [1] | Bai等，Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback | 11 |
| [3] | Biderman等，Pythia | 11 |
| [4] | Bong与Rinaldo，Generalized Results for the Existence and Consistency of the MLE in the Bradley–Terry–Luce Model | 11 |
| [5] | Bradley与Terry，Rank Analysis of Incomplete Block Designs: I. The Method of Paired Comparisons | 11 |
| [10] | Chen等，Exploring the Use of Large Language Models for Reference-Free Text Quality Evaluation | 11 |
| [15] | Go等，Aligning Language Models with Preferences through f-Divergence Minimization | 12 |
| [17] | Jaques等，Sequence Tutor | 12 |
| [18] | Jaques等，Human-Centric Dialog Training via Offline Reinforcement Learning | 12 |
| [19] | Korbak等，On Reinforcement Learning and Distribution Matching for Fine-Tuning Language Models with No Catastrophic Forgetting | 12 |
| [23] | Luce，Individual Choice Behavior | 12 |
| [24] | Maas 等，Learning Word Vectors for Sentiment Analysis | 12 |
| [28] | Ouyang等，Training Language Models to Follow Instructions with Human Feedback | 13 |
| [30] | Peng等，Advantage-Weighted Regression | 13 |
| [31] | Peters与Schaal，Reinforcement Learning by Reward-Weighted Regression for Operational Space Control | 13 |
| [32] | Plackett，The Analysis of Permutations | 13 |
| [39] | Schulman等，Proximal Policy Optimization Algorithms | 14 |
| [40] | Stiennon等，Learning to Summarize from Human Feedback | 14 |
| [43] | Völske等，TL;DR: Mining Reddit to Learn Automatic Summarization | 14 |
| [44] | von Werra等，CarperAI/trlx v0.6.0 | 14 |
| [45] | Wang与Komatsuzaki，GPT-J-6B | 14 |
| [46] | Welleck等，Neural Text Generation with Unlikelihood Training | 14 |
| [51] | Ziegler等，Fine-Tuning Language Models from Human Preferences | 14 |

### 章节、符号与相关学习页

本页是这篇论文的唯一中文正文归属。第一部分的「我们」指论文作者，第二部分是编者的公式校读和练习。W、L 对应 $y_w,y_l$，简记 $q=\pi_{\mathrm{ref}}$；对数一律用自然对数。阅读式 (7) 前先认清序列条件概率、KL 和同一提示下的比较。

| 核心原节 | 物理PDF页 | 本页内容 |
| --- | --- | --- |
| §3 Preliminaries | 3–4 | SFT、奖励建模、KL正则RLHF |
| §4 Direct Preference Optimization | 4–5 | 最优策略、变量替换、损失与梯度、离线流程 |
| §6.1 | 8–9 | 奖励—KL前沿 |
| §6.2 | 9 | 摘要与单轮对话 |
| §6.4 | 10 | GPT-4与人类判断的比较 |
| §7 | 10 | 结论及尚未解决的问题 |

核对位置：图 2 在物理页 7，图 3 在页 8，表 1 在页 9，表 2 在页 10。§§5.1–5.2 在页 5–6，A.1–A.4 在页 15–17，B 在页 19–20，C.1–C.2 在页 20–21。附录 B 的损失与超参数在页 20。[本讲笔记](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=notice-ratio) · [课堂推导](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p56) · [后训练目标专题](#/c/stanford-cs336-2026/lec/ext14?v=notes) · [官方安全选做说明](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=zh)。
