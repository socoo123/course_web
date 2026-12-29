---
source: Edward J. Hu 等，LoRA（2021，v2）；Tim Dettmers 等，QLoRA（2023，v1）。编者选读。
license: A 为自主精读。B 为 CC BY 4.0 选段中译，穿插独立编者图解；原作链接、署名、修改说明与权利界限见页底。
status: LoRA §2、§§4.1–4.2、§§7.1–7.2；QLoRA §§2–4、§8 及附录 E、G。非两篇全文翻译或训练复现。
---

# 一百个任务要存一百份大模型吗？

一百家店，各有一套把顾客问题改写成数据库查询的规则。如果每家都要交付一份 350 GB 的模型，就是 35 TB。换成一份共用的底座，加上一百份各 35 MB 的改动，**只要约 354 GB**。省掉的那一项，到底在训练、存档还是推理时生效？

Hu 等人的 LoRA 让不同任务共用一个底座，只保存各自的改法。Dettmers 等人的 QLoRA 再问：**最大的那一份底座，还能不能缩小？** 两篇的实验又用了不同对照。可直接跳到[把预算分给哪些投影](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=spend-eight)、[四位权重怎样还原](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=nested-decode)或[表 4 的八次配对](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=mmlu-pairs)。若想从两个数算起，先看[客服例子的两条支路](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=two-scores)。

## A. LoRA：把“能适配”与“能压缩原模型”分开

### A1. 首先问：训练搜索空间究竟变了什么？

给一家店写个最小测试。顾客问「今天几单？」把要生成的查询简化成两个目标词元：`查`、`数量`。打分时，第二项要在**已经给出正确第一个词元**的条件下算。换成 LoRA 以后，是这条规则变了，还是能改动的参数变了？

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

<form class="rag-reel" id="token-score" tabindex="-1" aria-labelledby="token-score-title">
<div class="rag-toolbar">
<strong id="token-score-title">同一道题，换一组能调的参数</strong>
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
<figure class="diagram" id="token-score-full" title="编者图解 · 两种训练用同一把尺"><img src="assets/papers/token-score.svg" width="468" height="404" alt="两个正确词元的条件概率相乘。原模型得到 1/8，若把第二个条件概率从 1/4 提到 1/2，就得到 1/4。" /></figure>
<p><strong>两种训练用同一把尺</strong>两个正确词元的条件概率相乘。原模型得到 1/8，若把第二个条件概率从 1/4 提到 1/2，就得到 1/4。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="token-score-1" title="1 / 4　第一个词元看问题"><img src="assets/papers/token-score-1.svg" width="468" height="404" alt="输入只有「今天几单？」。把给正确答案「查」的概率画成半条，另一半分给其他可能。" /></figure>
<p><strong>第一个词元看问题</strong>输入只有「今天几单？」。把给正确答案「查」的概率画成半条，另一半分给其他可能。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="token-score-2" title="2 / 4　第二个词元还能看前缀"><img src="assets/papers/token-score-2.svg" width="468" height="404" alt="把正确的「查」接到问题后，模型给「数量」四分之一。这里用目标前缀，不用模型随手猜的词。" /></figure>
<p><strong>第二个词元还能看前缀</strong>把正确的「查」接到问题后，模型给「数量」四分之一。这里用目标前缀，不用模型随手猜的词。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="token-score-3" title="3 / 4　把两次条件连起来"><img src="assets/papers/token-score-3.svg" width="468" height="404" alt="第一段保留一半，在这一半里再取四分之一，整条目标序列占八分之一。" /></figure>
<p><strong>把两次条件连起来</strong>第一段保留一半，在这一半里再取四分之一，整条目标序列占八分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="token-score-4" title="4 / 4　只改善第二步"><img src="assets/papers/token-score-4.svg" width="468" height="404" alt="若第一步不变，第二步改为二分之一，目标序列就占四分之一。两种训练都能按这个标准评分。" /></figure>
<p><strong>只改善第二步</strong>若第一步不变，第二步改为二分之一，目标序列就占四分之一。两种训练都能按这个标准评分。</p>
</div>
</div>
</form>

§2 式 (1)–(2) 把同一个条件生成目标放在两种参数化下。全参微调从原参数出发，能直接改每一项。LoRA 冻结这些数，训练的是一小组能生成改动的数。**评分没变，能到达的答案可能变少。** 摘要、阅读理解、把自然语言改成 SQL 都能用这种上下文与目标配对；低秩方法本身并不要求只能用这个目标。

<details>
<summary>对照式 (1)–(2)：为什么能把两个条件概率写成一串加法？</summary>

把上下文记为 $x$，目标记为 $y$，数据集为 $\mathcal Z$。对条件概率的乘积取对数，连乘变成求和；对数单调，目标顺序不变。前面从 $1/8$ 到 $1/4$ 的改善，按自然对数算是 $\log 2$。

$$
\ell(\Phi)=\sum_{(x,y)\in\mathcal Z}
\sum_{t=1}^{|y|}\log p_\Phi(y_t\mid x,y_{<t}).
$$

全参直接最大化 $\ell(\Phi)$。固定初值 $\Phi_0$ 后，改为最大化 $\ell(\Phi_0+\Delta\Phi(\Theta))$，变量只剩 $\Theta$。增量写回去仍与原权重同形状，但不用为每个任务保存整张稠密矩阵。

</details>

**让两位顾客一起来。** 他们送来的两组输入恰好是 $(1,0)$ 和 $(0,1)$。店家希望第一位只改第一项，第二位只改第二项。对每个人单独试，单通道都能做到；为什么合在一起反而不行？

<form class="rag-reel" id="rank-gate" tabindex="-1" aria-labelledby="rank-gate-title">
<div class="rag-toolbar">
<strong id="rank-gate-title">两次独立修改，能否挤过一个通道？</strong>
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
<figure class="diagram" id="rank-gate-full" title="编者图解 · 两个目标方向，至少两条通路"><img src="assets/papers/rank-gate.svg" width="468" height="404" alt="同一组因子要同时服务两次输入。若输出只能沿一条固定直线，两次修改不能分别指向横轴和纵轴。" /></figure>
<p><strong>两个目标方向，至少两条通路</strong>同一组因子要同时服务两次输入。若输出只能沿一条固定直线，两次修改不能分别指向横轴和纵轴。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-gate-1" title="1 / 4　第一位只要向右"><img src="assets/papers/rank-gate-1.svg" width="468" height="404" alt="第一组输入挑出增量的第一列，目标是 (1, 0)。让共享写回方向沿横轴，可以满足。" /></figure>
<p><strong>第一位只要向右</strong>第一组输入挑出增量的第一列，目标是 (1, 0)。让共享写回方向沿横轴，可以满足。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-gate-2" title="2 / 4　第二位只要向上"><img src="assets/papers/rank-gate-2.svg" width="468" height="404" alt="第二组输入挑出第二列，要 (0, 1)。它不在刚才的直线上；放大或反向都不行。" /></figure>
<p><strong>第二位只要向上</strong>第二组输入挑出第二列，要 (0, 1)。它不在刚才的直线上；放大或反向都不行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-gate-3" title="3 / 4　转动共享方向"><img src="assets/papers/rank-gate-3.svg" width="468" height="404" alt="把方向转到纵轴，第二位满意，第一位却失去了横向修正。两个输入不能各自选择同一个 B 的朝向。" /></figure>
<p><strong>转动共享方向</strong>把方向转到纵轴，第二位满意，第一位却失去了横向修正。两个输入不能各自选择同一个 B 的朝向。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-gate-4" title="4 / 4　把中间通道加到两条"><img src="assets/papers/rank-gate-4.svg" width="468" height="404" alt="两列分别沿横轴、纵轴写回。让两组输入各选一列，就能实现这个秩为 2 的目标。" /></figure>
<p><strong>把中间通道加到两条</strong>两列分别沿横轴、纵轴写回。让两组输入各选一列，就能实现这个秩为 2 的目标。</p>
</div>
</div>
</form>

§4.1 式 (3) 在同一输入上叠加老映射与支路。$A$ 从 $k$ 个输入读出 $r$ 个系数，$B$ 的 $r$ 列是可用的写回方向，每列有 $d$ 项。前面两次独立修改构成单位矩阵，不能被秩 1 的 $BA$ 精确表示。反过来，满秩底座也可能只需修正一个方向。由此不能倒推预训练本身只需很少方向。

<details>
<summary>把 r 拉大能恢复什么，不能恢复什么？</summary>

$W_0\in\mathbb R^{d\times k}$，$A\in\mathbb R^{r\times k}$，$B\in\mathbb R^{d\times r}$。两个输出逐坐标相加，式 (3) 写 $h=W_0x+BAx$，紧随的正文另定分支缩放 $s=\alpha/r$。非零固定缩放不改变表达的秩上界。

令 $r\ge\min(d,k)$ 足以表示这张矩阵的任意增量，但你仍得开放其他要改的矩阵与偏置。§4.1 的表达能力讨论假定广泛覆盖；脚注 2 说偏置数量相对少，脚注 3 提醒困难任务可能得增加可训练参数。只给查询投影加宽，不能直接改写其他冻结矩阵。即便可达集合一样，优化两个因子的轨迹也不必与直接优化 $W$ 一样。

</details>

### A2. 一个更好的初始化问题：初始函数与初始梯度能否同时合适？

随机选读入方向，写端全部从零开始。这样第一天交出去的仍是老模型；但读端只要读出非零数，就有机会推动写端。若把两端都清空，反而没人能先动。见[笔记里的三种起点与一个反例](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=first-step)。

接着看一个容易漏掉的条件：式 (3) 后的 $\alpha/r$。把一条通道复制成两条，乘数从 2 变成 1；**初始输出相同，更新一次后还相同吗？**

<form class="rag-reel" id="seed-scale" tabindex="-1" aria-labelledby="seed-scale-title">
<div class="rag-toolbar">
<strong id="seed-scale-title">同样从零开始，第一步能走多远？</strong>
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
<figure class="diagram" id="seed-scale-full" title="编者图解 · 通道翻倍，步长未必不变"><img src="assets/papers/seed-scale.svg" width="468" height="404" alt="固定 α 为 2。复制读数为 1 的通道并使用普通梯度下降，步后单通道补 −2，两条合计补 −1。" /></figure>
<p><strong>通道翻倍，步长未必不变</strong>固定 α 为 2。复制读数为 1 的通道并使用普通梯度下降，步后单通道补 −2，两条合计补 −1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="seed-scale-1" title="1 / 4　先放一条通道"><img src="assets/papers/seed-scale-1.svg" width="468" height="404" alt="输入、读数和上游梯度都是 1。写端从 0 开始，缩放为 2，写端梯度就是 2。" /></figure>
<p><strong>先放一条通道</strong>输入、读数和上游梯度都是 1。写端从 0 开始，缩放为 2，写端梯度就是 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="seed-scale-2" title="2 / 4　单通道走一步"><img src="assets/papers/seed-scale-2.svg" width="468" height="404" alt="学习率 0.5，写端从 0 到 −1，再乘 2，输出增量为 −2。下方条长画增量的绝对值。" /></figure>
<p><strong>单通道走一步</strong>学习率 0.5，写端从 0 到 −1，再乘 2，输出增量为 −2。下方条长画增量的绝对值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="seed-scale-3" title="3 / 4　另起两条相同通道"><img src="assets/papers/seed-scale-3.svg" width="468" height="404" alt="重新从零开始，读数仍各为 1。每条乘数减到 1，两条写端梯度各为 1。" /></figure>
<p><strong>另起两条相同通道</strong>重新从零开始，读数仍各为 1。每条乘数减到 1，两条写端梯度各为 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="seed-scale-4" title="4 / 4　合计两条的新输出"><img src="assets/papers/seed-scale-4.svg" width="468" height="404" alt="每个写端到 −0.5，两条合计 −1。复制通道再除以宽度，并不让普通梯度下降的步幅保持不变。" /></figure>
<p><strong>合计两条的新输出</strong>每个写端到 −0.5，两条合计 −1。复制通道再除以宽度，并不让普通梯度下降的步幅保持不变。</p>
</div>
</div>
</form>

这里故意复制了读端，且用普通梯度下降，**不是论文的随机初始化或 Adam 实验**。作者用高斯随机 $A$、零 $B$，把 $\alpha$ 固定为最先试的 $r$；在适当缩放初始化、使用 Adam 时，把调 $\alpha$ 与调学习率作近似类比。比较不同宽度要一并记下初始化、缩放、学习率和优化器。

<details>
<summary>核对首步：缩放为什么进了两次？</summary>

上游梯度为 $g$ 时，$\nabla_B\mathcal L=s\,g(Ax)^\mathsf T$，$\nabla_A\mathcal L=s(B^\mathsf Tg)x^\mathsf T$。第一步 $B=0$，$A$ 不变。对每个读数均为 1 的通道，普通梯度下降把写端改为 $-\eta s$，下次前向又乘 $s$。$r$ 条合起来是 $-\eta r s^2=-\eta\alpha^2/r$。这里 $\eta=1/2$，故为 $-2/r$。这个推法不能直接套给逐坐标归一化更新的 Adam。

</details>

### A3. 参数预算应该买“更宽的子空间”，还是“更多插入位置”？

§4.2 把多头注意力的查询、键、值、输出投影分别看成完整矩阵，记作 Q、K、V、O，而不是每个头再算一张完整矩阵。这里研究的是注意力权重，前馈网络冻结；前馈层、LayerNorm、偏置的适配效果不是这组实验的结论。

§7.1 表 5 让 GPT-3 175B 的 96 层平分同一笔约 18M 可训练参数的预算。每层给你八个名额，每个名额是在一张方阵里增加一条中间通道。试着分给 Q、V，再试四种都分。

<form class="rag-reel" id="spend-eight" tabindex="-1" aria-labelledby="spend-eight-title">
<div class="rag-toolbar">
<strong id="spend-eight-title">同样八个名额，给谁几格？</strong>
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
<figure class="diagram" id="spend-eight-full" title="编者图解 · 总数不变，落点不同"><img src="assets/papers/spend-eight.svg" width="468" height="404" alt="一格是一个秩通道。只做 Q、分给 Q 和 V、四种投影平分，都用掉八格。下方选列是验证准确率。" /></figure>
<p><strong>总数不变，落点不同</strong>一格是一个秩通道。只做 Q、分给 Q 和 V、四种投影平分，都用掉八格。下方选列是验证准确率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spend-eight-1" title="1 / 4　八格全投给 Q"><img src="assets/papers/spend-eight-1.svg" width="468" height="404" alt="查询投影宽度为 8，其他三处不变。WikiSQL 为 70.4%，MultiNLI 为 91.0%。" /></figure>
<p><strong>八格全投给 Q</strong>查询投影宽度为 8，其他三处不变。WikiSQL 为 70.4%，MultiNLI 为 91.0%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spend-eight-2" title="2 / 4　把四格移给 V"><img src="assets/papers/spend-eight-2.svg" width="468" height="404" alt="查询和值各留四格。WikiSQL 到 73.7%，MultiNLI 到 91.3%。不是增加训练参数换来的分差。" /></figure>
<p><strong>把四格移给 V</strong>查询和值各留四格。WikiSQL 到 73.7%，MultiNLI 到 91.3%。不是增加训练参数换来的分差。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spend-eight-3" title="3 / 4　四种投影平分"><img src="assets/papers/spend-eight-3.svg" width="468" height="404" alt="各两格，WikiSQL 仍是 73.7%，MultiNLI 到 91.7%。这个任务上四处平分比两处分配高 0.4 个百分点。" /></figure>
<p><strong>四种投影平分</strong>各两格，WikiSQL 仍是 73.7%，MultiNLI 到 91.7%。这个任务上四处平分比两处分配高 0.4 个百分点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spend-eight-4" title="4 / 4　对照两种任务"><img src="assets/papers/spend-eight-4.svg" width="468" height="404" alt="把三次分配并排看。WikiSQL 后两组平手，MultiNLI 不平手。不能从一句总体评价读出每列最优。" /></figure>
<p><strong>对照两种任务</strong>把三次分配并排看。WikiSQL 后两组平手，MultiNLI 不平手。不能从一句总体评价读出每列最优。</p>
</div>
</div>
</form>

图注和正文偏向 Q、V 组合，表中却没有逐项严格领先。表 5 首列给出跨种子标准差的量级：WikiSQL 约 0.5 个百分点，MultiNLI 约 0.1 个百分点；这是标准差，不是两次试验差值的显著性检验。后面 QLoRA 的[图 2 改了覆盖范围和基线](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=all-layers)，并不在相同条件下反驳这张表。

<details>
<summary>八个名额为什么等价？表里的 18M 和 35 MB 要按精确值读吗？</summary>

在相同宽度 $d$ 的方阵中，增加一个通道就增加 $2d$ 个可训练数。三种分配的每层总宽度分别是 $1×8$、$2×4$、$4×2$。按文中举的 $d=12{,}288$ 和 96 层直接计，合计 $96×2×12{,}288×8=18{,}874{,}368$ 个数，仅算两字节权重是 36 MiB。论文称预算约 18M、约 35 MB；后文复算共享存档时沿用论文近似值，不拿近似标签保证文件大小。

</details>

### A4. 小rank的成绩与“内在秩”之间隔着什么？

§7.2 表 6 换了实验。同样先选 Q、V，但这回允许改变总预算。在 WikiSQL 上，若把每处的 $r$ 从 1 提到 64，准确率会一路上升吗？

<form class="rag-reel" id="rank-sweep" tabindex="-1" aria-labelledby="rank-sweep-title">
<div class="rag-toolbar">
<strong id="rank-sweep-title">固定 Q、V，逐次加宽</strong>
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
<figure class="diagram" id="rank-sweep-full" title="编者图解 · 加宽 64 倍，并未一路上升"><img src="assets/papers/rank-sweep.svg" width="468" height="404" alt="每个点是一档宽度的 WikiSQL 验证准确率。横向按试验档排列，不按数值等距。纵轴只展开 73% 附近。" /></figure>
<p><strong>加宽 64 倍，并未一路上升</strong>每个点是一档宽度的 WikiSQL 验证准确率。横向按试验档排列，不按数值等距。纵轴只展开 73% 附近。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-sweep-1" title="1 / 4　从一条通道开始"><img src="assets/papers/rank-sweep-1.svg" width="468" height="404" alt="两处各给一条通道，得到 73.4%。这里总预算会随宽度一起变。" /></figure>
<p><strong>从一条通道开始</strong>两处各给一条通道，得到 73.4%。这里总预算会随宽度一起变。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-sweep-2" title="2 / 4　试两条，再试四条"><img src="assets/papers/rank-sweep-2.svg" width="468" height="404" alt="两条是 73.3%，四条是 73.7%。先降后升，不能用头两点就宣布最佳宽度。" /></figure>
<p><strong>试两条，再试四条</strong>两条是 73.3%，四条是 73.7%。先降后升，不能用头两点就宣布最佳宽度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-sweep-3" title="3 / 4　扩到八条"><img src="assets/papers/rank-sweep-3.svg" width="468" height="404" alt="八条是 73.8%，比第一档高 0.4 个百分点。这个量级也要和种子波动一起看。" /></figure>
<p><strong>扩到八条</strong>八条是 73.8%，比第一档高 0.4 个百分点。这个量级也要和种子波动一起看。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-sweep-4" title="4 / 4　再看六十四条"><img src="assets/papers/rank-sweep-4.svg" width="468" height="404" alt="最后是 73.5%。与第一档相差 0.1 个百分点。它支持小宽度在这里有竞争力，不给别的任务定上限。" /></figure>
<p><strong>再看六十四条</strong>最后是 73.5%。与第一档相差 0.1 个百分点。它支持小宽度在这里有竞争力，不给别的任务定上限。</p>
</div>
</div>
</form>

同表只改 Q，在 $r=1$ 时 WikiSQL 为 68.8%，到 $r=4$ 为 70.5%。**宽度是否够用，取决于放在哪里。** 脚注 6 还举出下游语言与预训练语言不同的设想：更全面的更新可能胜出。它是反例方向，不是该论文已做的跨语言实验。

> **编者校读**　§7.2 开头把四项组合末项写成 $W_c$，表 6 和 §4.2 用 $W_o$，上图按表头读。另一个细节是仅 Q、$r=8$ 的 MultiNLI 在表 5 为 91.0，在表 6 为 90.7。两表分别按原数解读，不拼成一次运行。

**好成绩并不直接告诉你学到哪些方向。** 论文接着问：把两次训练各自最突出的方向拿出来，有多少落在对方的空间里？先只看两根箭头，把重合程度记成 0 到 1 的分数。

<form class="rag-reel" id="subspace-angle" tabindex="-1" aria-labelledby="subspace-angle-title">
<div class="rag-toolbar">
<strong id="subspace-angle-title">从正交到包含，重合分怎样变？</strong>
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
<figure class="diagram" id="subspace-angle-full" title="编者图解 · 装得下，不一定一样大"><img src="assets/papers/subspace-angle.svg" width="468" height="404" alt="紫色只给一根单位方向。绿色若允许整个平面，就能装下它，得分也为 1；平面和直线并没有相等。" /></figure>
<p><strong>装得下，不一定一样大</strong>紫色只给一根单位方向。绿色若允许整个平面，就能装下它，得分也为 1；平面和直线并没有相等。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="subspace-angle-1" title="1 / 4　两条直线互相垂直"><img src="assets/papers/subspace-angle-1.svg" width="468" height="404" alt="一个方向朝右，一个朝上。紫箭头在绿方向上的投影长度为零，重合分是 0。" /></figure>
<p><strong>两条直线互相垂直</strong>一个方向朝右，一个朝上。紫箭头在绿方向上的投影长度为零，重合分是 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="subspace-angle-2" title="2 / 4　把绿方向转到四十五度"><img src="assets/papers/subspace-angle-2.svg" width="468" height="404" alt="投影长度约 0.707，平方后得 0.5。衡量的是投影的平方，不是夹角本身。" /></figure>
<p><strong>把绿方向转到四十五度</strong>投影长度约 0.707，平方后得 0.5。衡量的是投影的平方，不是夹角本身。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="subspace-angle-3" title="3 / 4　方向反过来也重合"><img src="assets/papers/subspace-angle-3.svg" width="468" height="404" alt="绿色箭头指左，紫色指右。内积为 −1，平方是 1。两者张成的是同一条直线。" /></figure>
<p><strong>方向反过来也重合</strong>绿色箭头指左，紫色指右。内积为 −1，平方是 1。两者张成的是同一条直线。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="subspace-angle-4" title="4 / 4　再给绿方一条独立方向"><img src="assets/papers/subspace-angle-4.svg" width="468" height="404" alt="绿色从直线扩展成平面。紫色仍被完全容纳。分母取较小维数，所以得分仍为 1。" /></figure>
<p><strong>再给绿方一条独立方向</strong>绿色从直线扩展成平面。紫色仍被完全容纳。分母取较小维数，所以得分仍为 1。</p>
</div>
</div>
</form>

<details>
<summary>把式 (4) 读成一串投影：为什么分母是较小维数？</summary>

对传入瓶颈的 $A$ 做奇异值分解，取两次训练前 $i$ 和前 $j$ 个**右奇异向量**，分别排成列正交矩阵 $U_i,V_j$。脚注 7 说也可研究写端 $B$ 的左奇异向量，但展示的是 $A$。

$$
\phi=\frac{\|U_i^\mathsf TV_j\|_F^2}{\min(i,j)}.
$$

分子把每对内积的平方加起来。若 $i\le j$，这相当于把 $U_i$ 的每根单位向量投到 $V_j$ 张成的空间，再累加投影长度的平方；最多为 $i$。交换双方同理。故 0 表示正交，1 表示小空间被包含。它不是两个权重矩阵的逐元素相关系数，也不会告诉你奇异值的大小。

</details>

**读图 3、4 时要换一个问题。** 图 3 比较同一个底座上宽度 8 和 64 的读端；图 4 固定宽度 64，改随机种子，并加独立高斯矩阵作参照。若只共享第一个方向，继续往后数，平均重合程度会怎样？

<form class="rag-reel" id="seed-plane" tabindex="-1" aria-labelledby="seed-plane-title">
<div class="rag-toolbar">
<strong id="seed-plane-title">共享一条轴，再纳入不同的轴</strong>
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
<figure class="diagram" id="seed-plane-full" title="编者图解 · 共同方向被分母摊薄"><img src="assets/papers/seed-plane.svg" width="468" height="404" alt="格子表示互相垂直的方向。两排共同选中的格子数除以较小的选中数，只在这个坐标轴例子里等于重合分。" /></figure>
<p><strong>共同方向被分母摊薄</strong>格子表示互相垂直的方向。两排共同选中的格子数除以较小的选中数，只在这个坐标轴例子里等于重合分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="seed-plane-1" title="1 / 4　先比较各自第一根"><img src="assets/papers/seed-plane-1.svg" width="468" height="404" alt="两次训练都选中第一轴。共同 1 根，较小维数也是 1，得分 1。" /></figure>
<p><strong>先比较各自第一根</strong>两次训练都选中第一轴。共同 1 根，较小维数也是 1，得分 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="seed-plane-2" title="2 / 4　给两边各添一根"><img src="assets/papers/seed-plane-2.svg" width="468" height="404" alt="甲再选第二轴，乙再选第三轴。共同仍为 1 根，分母增为 2，得分降到 0.5。" /></figure>
<p><strong>给两边各添一根</strong>甲再选第二轴，乙再选第三轴。共同仍为 1 根，分母增为 2，得分降到 0.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="seed-plane-3" title="3 / 4　只扩大乙的范围"><img src="assets/papers/seed-plane-3.svg" width="468" height="404" alt="乙把第二轴也纳入。甲的两根都被乙包含，分母仍是 2，得分又回到 1。" /></figure>
<p><strong>只扩大乙的范围</strong>乙把第二轴也纳入。甲的两根都被乙包含，分母仍是 2，得分又回到 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="seed-plane-4" title="4 / 4　换一对互不相交的轴"><img src="assets/papers/seed-plane-4.svg" width="468" height="404" alt="甲选一、二，乙改选四、五。这个构造中得分为零。它是几何对照，不是论文随机矩阵的测量值。" /></figure>
<p><strong>换一对互不相交的轴</strong>甲选一、二，乙改选四、五。这个构造中得分为零。它是几何对照，不是论文随机矩阵的测量值。</p>
</div>
</div>
</form>

图 3 展示第 48 层，作者报告 Q 和 V 的首要一维重合分都超过 0.5。图 4 的不同种子之间，Q 看来比 V 共享更多重要方向；随机高斯参照很弱。**这支持某些方向反复出现**，但把其他方向解释成训练噪声是作者的解释，不是由热图证明的定理。图 4 在物理第 12 页，色尺上限是 0.5，图 3 是 1.0，不能直接拿同一颜色比数值。其他层见作者附录 H.1。

### A5. “没有推理延迟增加”是带条件的代数结论

§4.1 的关键条件是两路同时读取同一个输入。对固定任务，先把 $sBA$ 加到 $W_0$，就能用一次通常的线性投影代替两路。现在，店甲和店乙各发来同一张订单，期望不同的结果。只给你**一个已经合并的矩阵**，能同时满足吗？

<form class="rag-reel" id="mixed-merge" tabindex="-1" aria-labelledby="mixed-merge-title">
<div class="rag-toolbar">
<strong id="mixed-merge-title">同一个输入，两家店要两个答案</strong>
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
<figure class="diagram" id="mixed-merge-full" title="编者图解 · 一个固定矩阵只能给一个答案"><img src="assets/papers/mixed-merge.svg" width="468" height="404" alt="输入都是 2，底座乘 5。甲的规则是再加一倍输入，乙是减两倍。分开选支路才能分别给出 12 和 6。" /></figure>
<p><strong>一个固定矩阵只能给一个答案</strong>输入都是 2，底座乘 5。甲的规则是再加一倍输入，乙是减两倍。分开选支路才能分别给出 12 和 6。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mixed-merge-1" title="1 / 4　只看共享底座"><img src="assets/papers/mixed-merge-1.svg" width="468" height="404" alt="两份请求的输入都是 2。乘 5 都得 10，这部分可以共用同一个权重。" /></figure>
<p><strong>只看共享底座</strong>两份请求的输入都是 2。乘 5 都得 10，这部分可以共用同一个权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mixed-merge-2" title="2 / 4　甲与乙选不同支路"><img src="assets/papers/mixed-merge-2.svg" width="468" height="404" alt="甲加 2 得 12，乙减 4 得 6。两份单独的规则都能和底座相加。" /></figure>
<p><strong>甲与乙选不同支路</strong>甲加 2 得 12，乙减 4 得 6。两份单独的规则都能和底座相加。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mixed-merge-3" title="3 / 4　把甲的规则焊进底座"><img src="assets/papers/mixed-merge-3.svg" width="468" height="404" alt="只剩乘 6 这一路。两份输入相同，输出都变成 12。乙的 6 消失了。" /></figure>
<p><strong>把甲的规则焊进底座</strong>只剩乘 6 这一路。两份输入相同，输出都变成 12。乙的 6 消失了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mixed-merge-4" title="4 / 4　把请求按规则分开"><img src="assets/papers/mixed-merge-4.svg" width="468" height="404" alt="给甲乘 6，给乙乘 3。可按任务分组用各自合并矩阵，也可共用底座、保留动态分支。" /></figure>
<p><strong>把请求按规则分开</strong>给甲乘 6，给乙乘 3。可按任务分组用各自合并矩阵，也可共用底座、保留动态分支。</p>
</div>
</div>
</form>

§4.2 因此对混合任务的批处理加了限定。单一任务免去额外支路算子，不等于加载、调度、切换和量化全都免费。实数里可减掉旧增量、加上新增量；浮点反复加减不保证逐位可逆，重编码更可能[改变输出](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=merge-grid)。

### A6. 三个“节省倍数”不能互换

**先看存档。** §4.2、脚注 4 的例子是 GPT-3 175B，只在 Q、V 上用 $r=4$。35 MB 是任务检查点，不包含那份 350 GB 底座。把店数从一变到一百，哪一笔要乘一百？

<form class="rag-reel" id="shared-copy" tabindex="-1" aria-labelledby="shared-copy-title">
<div class="rag-toolbar">
<strong id="shared-copy-title">给一百家店交付模型</strong>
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
<figure class="diagram" id="shared-copy-full" title="编者图解 · 共享的是大文件"><img src="assets/papers/shared-copy.svg" width="468" height="404" alt="每个大格代表一份 350 GB 底座，每个小点代表一份 35 MB 规则。格与点只计件，不比较面积。" /></figure>
<p><strong>共享的是大文件</strong>每个大格代表一份 350 GB 底座，每个小点代表一份 35 MB 规则。格与点只计件，不比较面积。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shared-copy-1" title="1 / 4　只服务一家店"><img src="assets/papers/shared-copy-1.svg" width="468" height="404" alt="独立存一份 350 GB 模型。若换成底座加支路，仍要底座，另存 35 MB；单店总量没有变小。" /></figure>
<p><strong>只服务一家店</strong>独立存一份 350 GB 模型。若换成底座加支路，仍要底座，另存 35 MB；单店总量没有变小。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shared-copy-2" title="2 / 4　复制到十家店"><img src="assets/papers/shared-copy-2.svg" width="468" height="404" alt="独立方案要 10 份大文件，约 3.5 TB。共享方案是一份大文件和 10 份小文件。" /></figure>
<p><strong>复制到十家店</strong>独立方案要 10 份大文件，约 3.5 TB。共享方案是一份大文件和 10 份小文件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shared-copy-3" title="3 / 4　把数量增加到一百"><img src="assets/papers/shared-copy-3.svg" width="468" height="404" alt="独立方案到 100 份大文件，约 35 TB。共享方案仍只留一个底座，另有 100 个小点。" /></figure>
<p><strong>把数量增加到一百</strong>独立方案到 100 份大文件，约 35 TB。共享方案仍只留一个底座，另有 100 个小点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shared-copy-4" title="4 / 4　只加右边的小文件"><img src="assets/papers/shared-copy-4.svg" width="468" height="404" alt="100 份规则合起来 3.5 GB，再加底座共 353.5 GB。不能把单个检查点的一万倍套给整套存档。" /></figure>
<p><strong>只加右边的小文件</strong>100 份规则合起来 3.5 GB，再加底座共 353.5 GB。不能把单个检查点的一万倍套给整套存档。</p>
</div>
</div>
</form>

**再看训练显存。** 论文另报 1.2 TB 到 350 GB，原因是多数参数不再需要梯度、Adam 状态等；不是显存也缩小一万倍。存档可以离线共享，训练时还有激活、临时量，见[笔记的分项预算](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=state-box)。

**最后看时间。** 正文称训练加速 25%，脚注 5 给出相同模型并行权重分片数时，每张 V100 每秒从 32.5 个词元到 43.1 个词元。试着把分母换一次。

<form class="rag-reel" id="time-base" tabindex="-1" aria-labelledby="time-base-title">
<div class="rag-toolbar">
<strong id="time-base-title">固定一秒，还是固定工作量？</strong>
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
<figure class="diagram" id="time-base-full" title="编者图解 · 同一对速率，两种百分比"><img src="assets/papers/time-base.svg" width="468" height="404" alt="固定一秒看多做多少，吞吐约增 32.6%。固定 3,250 个词元看少等多久，理想用时约降 24.6%。" /></figure>
<p><strong>同一对速率，两种百分比</strong>固定一秒看多做多少，吞吐约增 32.6%。固定 3,250 个词元看少等多久，理想用时约降 24.6%。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="time-base-1" title="1 / 4　先固定一秒"><img src="assets/papers/time-base-1.svg" width="468" height="404" alt="全参微调每张卡每秒 32.5 个词元，作为比较的分母。" /></figure>
<p><strong>先固定一秒</strong>全参微调每张卡每秒 32.5 个词元，作为比较的分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="time-base-2" title="2 / 4　一秒多做了 10.6 个"><img src="assets/papers/time-base-2.svg" width="468" height="404" alt="LoRA 每张卡每秒 43.1 个。新增的 10.6 除以 32.5，约为 32.6%。" /></figure>
<p><strong>一秒多做了 10.6 个</strong>LoRA 每张卡每秒 43.1 个。新增的 10.6 除以 32.5，约为 32.6%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="time-base-3" title="3 / 4　换成同样多的词元"><img src="assets/papers/time-base-3.svg" width="468" height="404" alt="下面的尺改为秒。假设速率恒定，全参做 3,250 个词元需要 100 秒。" /></figure>
<p><strong>换成同样多的词元</strong>下面的尺改为秒。假设速率恒定，全参做 3,250 个词元需要 100 秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="time-base-4" title="4 / 4　同量工作少等约 24.6 秒"><img src="assets/papers/time-base-4.svg" width="468" height="404" alt="按 43.1 个词元每秒算，所需时间约 75.4 秒。节省时间的分母是原来的 100 秒。" /></figure>
<p><strong>同量工作少等约 24.6 秒</strong>按 43.1 个词元每秒算，所需时间约 75.4 秒。节省时间的分母是原来的 100 秒。</p>
</div>
</div>
</form>

两个百分数都能由脚注推出。正文的 25% 接近固定工作量的时间降幅；不能因此把它直接标成吞吐增加 25%，也不能据此断定作者用了哪种计时方式。

### A7. 覆盖与读后问题

<details>
<summary>如果有八个名额，要先搜索宽度还是先搜索位置？</summary>

先画两张不同的表。固定总名额时比较位置，固定位置时再扫宽度；记录所有配置的实际参数数和同一验证指标。§7.1 表 5 回答前一个问题，§7.2 表 6 回答后一个问题。两张表都不能证明底座本身低秩，更不能替自己的任务选定宽度。

</details>

## B. QLoRA：指定核心节完整中文翻译

现在锁定同一份共享底座。**如果只给它四位，算梯度时用什么数？** 先分清「存下来」和「此刻参与乘法」，再读下面的每张表。

> **阅读约定**　正文的「我们」指 Dettmers 等四位原作者。§§2–4、§8 是所选各节的完整中译，后附 E、G。原论文引文编号照留。标有「编者」的旁注、可播放图解和算例都不是论文原文或原图；译文署名及 CC BY 4.0 修改说明在页底。

### B1. 原文§2：背景（完整译文）

**图1图注译文**：不同微调方法及其内存需求。QLoRA在LoRA的基础上，将Transformer模型量化到4位精度，并使用分页优化器处理内存峰值。

> 编者图形阅读提示：原图区分基础模型、适配器和优化器状态，箭头区分参数更新、梯度流与分页流；“4位”只标在基础模型，不是把三类状态全部标成4位。原图见 PDF 第 3 页；下方与笔记中的分步图均为编者自绘。

> **编者图解 · 图 1**　原图把 32 位优化器状态、16 位适配器与底座分开画。先预测：如果只是把底座改成了四位，更新的箭头就该指向四位码吗？

<form class="rag-reel" id="bit-roles" tabindex="-1" aria-labelledby="bit-roles-title">
<div class="rag-toolbar">
<strong id="bit-roles-title">编者图解 · 哪些对象接受更新？</strong>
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
<figure class="diagram" id="bit-roles-full" title="编者图解 · 更新、反向和搬页是三件事"><img src="assets/papers/bit-roles.svg" width="468" height="404" alt="蓝色表示底座，绿色表示适配器，紫色是优化器状态。只有可训练对象接受更新。紫格表示状态页的去向，格数为示意。" /></figure>
<p><strong>更新、反向和搬页是三件事</strong>蓝色表示底座，绿色表示适配器，紫色是优化器状态。只有可训练对象接受更新。紫格表示状态页的去向，格数为示意。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bit-roles-1" title="1 / 4　全参微调直接改底座"><img src="assets/papers/bit-roles-1.svg" width="468" height="404" alt="底座以 16 位保存。优化器状态服务于底座参数，更新也直接写向底座。这里还没有适配器。" /></figure>
<p><strong>全参微调直接改底座</strong>底座以 16 位保存。优化器状态服务于底座参数，更新也直接写向底座。这里还没有适配器。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bit-roles-2" title="2 / 4　把更新移到适配器"><img src="assets/papers/bit-roles-2.svg" width="468" height="404" alt="加一条 16 位支路，底座不再接收更新。穿过老层的反向信号仍可送向更早的支路。" /></figure>
<p><strong>把更新移到适配器</strong>加一条 16 位支路，底座不再接收更新。穿过老层的反向信号仍可送向更早的支路。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bit-roles-3" title="3 / 4　把底座的存储压到四位"><img src="assets/papers/bit-roles-3.svg" width="468" height="404" alt="只缩短底座的位宽条。适配器仍是 16 位，图 1 标出的优化器状态仍是 32 位。" /></figure>
<p><strong>把底座的存储压到四位</strong>只缩短底座的位宽条。适配器仍是 16 位，图 1 标出的优化器状态仍是 32 位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bit-roles-4" title="4 / 4　把暂不用的状态页移出"><img src="assets/papers/bit-roles-4.svg" width="468" height="404" alt="页从显存挪到 CPU 一侧。移走的是状态页，不是梯度要经过的底座，更不是训练出四位适配器。" /></figure>
<p><strong>把暂不用的状态页移出</strong>页从显存挪到 CPU 一侧。移走的是状态页，不是梯度要经过的底座，更不是训练出四位适配器。</p>
</div>
</div>
</form>

**分块k位量化。** 量化是把输入从包含更多信息的表示离散化为包含更少信息的表示的过程。它通常指把位数更多的数据类型转换为位数更少的类型，例如从32位浮点数转换为8位整数。为确保低位数据类型的整个范围都得到利用，通常用输入元素的绝对最大值作归一化，将输入数据重新缩放到目标数据类型的范围；这些输入元素通常组织成一个张量。例如，将32位浮点张量量化为范围为 $[-127,127]$ 的Int8张量：

$$
\begin{aligned}
c^{\rm FP32}&=\frac{127}{\operatorname{absmax}(X^{\rm FP32})},\\
X^{\rm Int8}&=\operatorname{round}
\bigl(c^{\rm FP32}X^{\rm FP32}\bigr).
\end{aligned}
\tag{1}
$$

其中 $c$ 为量化常数或量化尺度。反量化是逆过程：

$$
\begin{aligned}
\operatorname{dequant}(c^{\rm FP32},X^{\rm Int8})
&=\frac{X^{\rm Int8}}{c^{\rm FP32}}\\
&=X^{\rm FP32}.
\end{aligned}
\tag{2}
$$

> 编者注：式(2)最后一个等号依原文保留。由于式(1)发生舍入，右端应理解为恢复后的FP32近似值，而不是原始输入被无损找回；严格区分时记为 $\hat X$。

这种方法的问题是：如果输入张量中出现幅值很大的值，即离群值，一些量化区间——对应特定的比特组合——就不能得到充分利用，有些区间只分配到很少数值，甚至没有数值。为避免离群值问题，一种常见方法是把输入张量分成若干块，分别量化，各自拥有量化常数 $c$。形式化地，对输入 $X\in\mathbb R^{b\times h}$，先展平张量，再把线性序列切成 $n=(b\times h)/B$ 个大小为 $B$ 的连续块。对每块独立应用式(1)，得到量化张量和 $n$ 个量化常数 $c_i$。

> **编者图解 · 式 (1)–(2)**　同样是 0.1，第一次编码为 1，分块后却可以编码成 64。哪个更接近原数？下例取最近整数，半格向远离零的一边取。

<form class="rag-reel" id="byte-round" tabindex="-1" aria-labelledby="byte-round-title">
<div class="rag-toolbar">
<strong id="byte-round-title">编者图解 · 用 127 乘，再往哪边除？</strong>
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
<figure class="diagram" id="byte-round-full" title="编者图解 · 先分块，小数能用到更多刻度"><img src="assets/papers/byte-round.svg" width="468" height="404" alt="原数组为 0.1、0.2、0.3、10。下面用同一条 0 到 127 的码尺比较前两项，改变块边界后，两者不再挤在最左边。" /></figure>
<p><strong>先分块，小数能用到更多刻度</strong>原数组为 0.1、0.2、0.3、10。下面用同一条 0 到 127 的码尺比较前两项，改变块边界后，两者不再挤在最左边。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="byte-round-1" title="1 / 4　整块取最大值 10"><img src="assets/papers/byte-round-1.svg" width="468" height="404" alt="编码倍率是 127 除以 10，即 12.7。四个数被送到同一根整数码尺。" /></figure>
<p><strong>整块取最大值 10</strong>编码倍率是 127 除以 10，即 12.7。四个数被送到同一根整数码尺。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="byte-round-2" title="2 / 4　乘完后取最近整数"><img src="assets/papers/byte-round-2.svg" width="468" height="404" alt="四个码依次是 1、3、4、127。还原第一个数要除以 12.7，约为 0.07874，不是 0.1。" /></figure>
<p><strong>乘完后取最近整数</strong>四个码依次是 1、3、4、127。还原第一个数要除以 12.7，约为 0.07874，不是 0.1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="byte-round-3" title="3 / 4　把 0.1 和 0.2 切出来"><img src="assets/papers/byte-round-3.svg" width="468" height="404" alt="新块最大值为 0.2，编码倍率改为 635。后两项还在旧尺上，仍是 4 和 127。" /></figure>
<p><strong>把 0.1 和 0.2 切出来</strong>新块最大值为 0.2，编码倍率改为 635。后两项还在旧尺上，仍是 4 和 127。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="byte-round-4" title="4 / 4　把前两个码拉开"><img src="assets/papers/byte-round-4.svg" width="468" height="404" alt="前两个码变成 64 和 127，64 除以 635 约为 0.10079。多留一个倍率，才换来这个局部改善。" /></figure>
<p><strong>把前两个码拉开</strong>前两个码变成 64 和 127，64 除以 635 约为 0.10079。多留一个倍率，才换来这个局部改善。</p>
</div>
</div>
</form>

**低秩适配器。** 低秩适配器（LoRA）微调[28]通过使用少量可训练参数来减少内存需求，这些参数通常称为适配器；完整模型的参数保持固定，不作更新。在随机梯度下降中，梯度经过固定的预训练模型权重传递给适配器，适配器通过更新来优化损失函数。LoRA通过额外的因子化投影增强一个线性投影。给定 $XW=Y$，其中 $X\in\mathbb R^{b\times h}$、$W\in\mathbb R^{h\times o}$，LoRA计算：

$$
Y=XW+sXL_1L_2.
\tag{3}
$$

其中 $L_1\in\mathbb R^{h\times r}$、$L_2\in\mathbb R^{r\times o}$，$s$ 是标量。

> **编者图解 · 式 (3)**　这里把样本横着放，和 LoRA 式 (3) 的列向量版本互为转置。令 $X=(2,1)$，$W$ 的两行为 $(1,0)$、$(1,2)$，$L_1$ 是一列 1，$L_2=(2,-1)$，$s=1/2$。注意最终要按位置相加，不能把两个输出拼接。

<form class="rag-reel" id="row-factor" tabindex="-1" aria-labelledby="row-factor-title">
<div class="rag-toolbar">
<strong id="row-factor-title">编者图解 · 行向量怎样过一格瓶颈？</strong>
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
<figure class="diagram" id="row-factor-full" title="编者图解 · 两个分支都回到两列"><img src="assets/papers/row-factor.svg" width="468" height="404" alt="老路从两列到两列。新路先挤成一列，再展开到两列并乘一半，最后两两相加。" /></figure>
<p><strong>两个分支都回到两列</strong>老路从两列到两列。新路先挤成一列，再展开到两列并乘一半，最后两两相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="row-factor-1" title="1 / 4　先让老路算完"><img src="assets/papers/row-factor-1.svg" width="468" height="404" alt="用 (2, 1) 加权取 W 的两行，得到 (3, 2)。留下这两格等支路。" /></figure>
<p><strong>先让老路算完</strong>用 (2, 1) 加权取 W 的两行，得到 (3, 2)。留下这两格等支路。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="row-factor-2" title="2 / 4　一列权重读入两格"><img src="assets/papers/row-factor-2.svg" width="468" height="404" alt="用同一个输入乘 L₁，两个位置各乘 1，再相加得到 3。中间只剩一个数。" /></figure>
<p><strong>一列权重读入两格</strong>用同一个输入乘 L₁，两个位置各乘 1，再相加得到 3。中间只剩一个数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="row-factor-3" title="3 / 4　从一格重新展开"><img src="assets/papers/row-factor-3.svg" width="468" height="404" alt="用 3 乘 L₂ 的两项，得到 (6, −3)。乘上缩放 0.5，回到 (3, −1.5)。" /></figure>
<p><strong>从一格重新展开</strong>用 3 乘 L₂ 的两项，得到 (6, −3)。乘上缩放 0.5，回到 (3, −1.5)。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="row-factor-4" title="4 / 4　两列各加各的"><img src="assets/papers/row-factor-4.svg" width="468" height="404" alt="第一列 3 加 3 得 6，第二列 2 减 1.5 得 0.5。与后面式 (5) 对照时，记住这里单写的缩放。" /></figure>
<p><strong>两列各加各的</strong>第一列 3 加 3 得 6，第二列 2 减 1.5 得 0.5。与后面式 (5) 对照时，记住这里单写的缩放。</p>
</div>
</div>
</form>

**参数高效微调的内存需求。** 一个重要讨论点是LoRA训练时的内存需求，包括使用的适配器数量与大小。由于LoRA自身的内存占用很小，我们可以使用更多适配器改善性能，而不会显著增加总内存用量。虽然LoRA被设计为参数高效微调（PEFT）方法，但大语言模型微调中大部分内存占用来自激活梯度，而不是所学习的LoRA参数。以在FLAN v2上训练的7B LLaMA为例，batch size为1，LoRA权重数量为常用的原模型权重的0.2%[28,37]时，LoRA输入梯度占567 MB，LoRA参数本身只占26 MB。使用梯度检查点[9]后，输入梯度降到平均每个序列18 MB，使其比全部LoRA权重加起来还更占内存。相比之下，4位基础模型占5,048 MB。这说明梯度检查点很重要，同时也说明过度削减LoRA参数数量只能带来很少的内存收益。因此，我们可以使用更多适配器而不显著增加总体训练内存占用；详细拆分见附录G。正如下文将讨论的，这对恢复完整16位精度下的性能至关重要。

> 编者注：上段保留v1的表述与数字，但“18 MB比全部26 MB更大”在相同口径下不成立；“大部分来自激活梯度”也不能解释为大于包括5,048 MB基础权重在内的总量。原文没有在该句补齐足以消除矛盾的聚合口径，本页不自行补造。可信的机制结论是：适配器参数、激活相关内存、基础模型和检查点策略须分开记账，不能只数可训练参数。附录G另有不同适配范围的账本，不能直接混成同一个设置。

> **编者校读 · 同一口径下比较**　把同一刻度上的两根短条放大。18、26 和 567 的大小次序，哪一步会被「每序列」这个限定改变？

<form class="rag-reel" id="activation-scale" tabindex="-1" aria-labelledby="activation-scale-title">
<div class="rag-toolbar">
<strong id="activation-scale-title">编者图解 · 先看激活，再看适配器</strong>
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
<figure class="diagram" id="activation-scale-full" title="编者图解 · 同一把尺上，18 小于 26"><img src="assets/papers/activation-scale.svg" width="468" height="404" alt="7B、FLAN v2、批量 1，按原文同列的数值比较。下方局部另用 0 到 32 MB 刻度，不能把每序列的数当任意批次总量。" /></figure>
<p><strong>同一把尺上，18 小于 26</strong>7B、FLAN v2、批量 1，按原文同列的数值比较。下方局部另用 0 到 32 MB 刻度，不能把每序列的数当任意批次总量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="activation-scale-1" title="1 / 4　把 567 MB 放上去"><img src="assets/papers/activation-scale-1.svg" width="468" height="404" alt="没有检查点时，文中列出 567 MB 输入梯度。这里先看 0 到 600 MB 的尺，底座不在这个范围。" /></figure>
<p><strong>把 567 MB 放上去</strong>没有检查点时，文中列出 567 MB 输入梯度。这里先看 0 到 600 MB 的尺，底座不在这个范围。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="activation-scale-2" title="2 / 4　加上适配器的 26 MB"><img src="assets/papers/activation-scale-2.svg" width="468" height="404" alt="适配器参数比 567 MB 小很多。两种对象不同，这里没有把参数扩大成含优化器的全部状态。" /></figure>
<p><strong>加上适配器的 26 MB</strong>适配器参数比 567 MB 小很多。两种对象不同，这里没有把参数扩大成含优化器的全部状态。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="activation-scale-3" title="3 / 4　换成检查点下的数值"><img src="assets/papers/activation-scale-3.svg" width="468" height="404" alt="输入梯度换成文中每序列平均 18 MB。条长现在短于 26 MB，不要继续沿用上一步的大小关系。" /></figure>
<p><strong>换成检查点下的数值</strong>输入梯度换成文中每序列平均 18 MB。条长现在短于 26 MB，不要继续沿用上一步的大小关系。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="activation-scale-4" title="4 / 4　放大两条短条"><img src="assets/papers/activation-scale-4.svg" width="468" height="404" alt="切换到 0 到 32 MB 的局部刻度，差距是 8 MB。若想另作汇总，必须知道每项对应几份、是否同时存活。" /></figure>
<p><strong>放大两条短条</strong>切换到 0 到 32 MB 的局部刻度，差距是 8 MB。若想另作汇总，必须知道每项对应几份、是否同时存活。</p>
</div>
</div>
</form>

### B2. 原文§3：QLoRA微调（完整译文）

QLoRA通过我们提出的两项技术实现高保真的4位微调：4位NormalFloat（NF4）量化和双重量化。此外，我们引入分页优化器，防止梯度检查点过程中的内存峰值导致内存耗尽错误；这类错误以往使大型模型难以在单机上微调。

QLoRA有一种低精度存储数据类型，在我们的设置中通常为4位；另有一种计算数据类型，通常为BFloat16。实际上，这意味着每当使用QLoRA权重张量时，先把它反量化为BFloat16，再执行16位矩阵乘法。

下面先讨论QLoRA的组成部分，再给出形式化定义。

**4位NormalFloat量化。** NormalFloat（NF）数据类型建立在分位数量化[15]之上。分位数量化是一种信息论意义上最优的数据类型，它保证输入张量中分配给每个量化区间的值数量相同。它通过经验累积分布函数估计输入张量的分位数。

分位数量化的主要限制是分位数估计开销较大。因此，实践中使用SRAM quantiles[15]等快速近似算法。由于这些分位数估计算法具有近似性质，该数据类型对离群值的量化误差很大，而离群值往往是最重要的值。

如果输入张量来自一种除量化常数外形状固定的分布，就可以避免昂贵的分位数估计及其近似误差。这时输入张量拥有相同的分位数，因此精确的分位数估计在计算上变得可行。

由于预训练神经网络权重通常服从以零为中心、标准差为 $\sigma$ 的正态分布，见附录F，我们可以缩放 $\sigma$，使分布恰好落入数据类型的范围，从而把所有权重转换到一种固定分布。我们为该数据类型任意指定范围 $[-1,1]$；因此，数据类型的分位数和神经网络权重都需要归一化到这一范围。

对于标准差 $\sigma$ 任意、范围为 $[-1,1]$ 的零均值正态分布，信息论意义上最优的数据类型按以下步骤计算：

1. 估计理论标准正态分布 $\mathcal N(0,1)$ 的 $2^k+1$ 个分位数，得到适合正态分布的k位分位数量化数据类型。
2. 将该数据类型的值归一化到 $[-1,1]$。
3. 通过绝对最大值重新缩放，把输入权重张量归一化到 $[-1,1]$，再进行量化。

权重范围与数据类型范围匹配后，就可以像通常那样量化。第3步等价于重新缩放权重张量的标准差，使其与k位数据类型的标准差匹配。更形式化地，数据类型的 $2^k$ 个值 $q_i$ 估计如下：

$$
q_i=\frac12\left[
Q_X\!\left(\frac{i}{2^k+1}\right)
+Q_X\!\left(\frac{i+1}{2^k+1}\right)
\right].
\tag{4}
$$

其中 $Q_X(\cdot)$ 是标准正态分布 $\mathcal N(0,1)$ 的分位数函数。对称k位量化的一个问题是，该方法不能精确表示零；而要对padding和其他零值元素作无误差量化，精确表示零是一项重要性质。

为保证离散零点0并使用k位数据类型的全部 $2^k$ 个表示，我们构造非对称数据类型：在负半轴估计 $2^{k-1}$ 个分位值，在正半轴估计 $2^{k-1}+1$ 个分位值，然后合并两组，并去掉两组共有的两个零中的一个。我们把由此得到、每个量化区间具有相同预期值数量的数据类型称为k位NormalFloat（NFk），因为它对零中心正态分布数据具有信息论意义上的最优性。精确码值见附录E。

> 编者注：原文此处写“全部 $2^k$ bits”，根据上下文译为“$2^k$ 个表示”，避免与k位编码长度混淆。正态分布本身没有有限支撑区间；上文“恰好落入”应结合有限张量和选定代表值的归一化理解，不能当成把整个正态分布无损塞进有限区间的数学命题。式(4)也没有单独给出足够的端点、零点及非对称构造细节，复核固定NF4时以附录E的明确码表为准。“信息论最优”不等于对任意分布或任意任务损失都最优。

> **编者图解 · 式 (4)**　分位数是在概率轴上等分，再去数轴上找分界。先拿四个等概率区间理解想法，**不要拿这四段当作 NF4 的查表算法**。最后再看 16 个位置如何留下一个精确零。

<form class="rag-reel" id="quantile-shape" tabindex="-1" aria-labelledby="quantile-shape-title">
<div class="rag-toolbar">
<strong id="quantile-shape-title">编者图解 · 同样四分之一，为什么宽窄不同？</strong>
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
<figure class="diagram" id="quantile-shape-full" title="编者图解 · 等概率不等于等距离"><img src="assets/papers/quantile-shape.svg" width="468" height="404" alt="标准正态的三个四分位分界约为 −0.674、0、0.674。中心密、尾部稀。这是分位数直觉，实际 16 项另见附录 E。" /></figure>
<p><strong>等概率不等于等距离</strong>标准正态的三个四分位分界约为 −0.674、0、0.674。中心密、尾部稀。这是分位数直觉，实际 16 项另见附录 E。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="quantile-shape-1" title="1 / 4　先在概率轴上等分"><img src="assets/papers/quantile-shape-1.svg" width="468" height="404" alt="从 0 到 1，平均切成四段。每段占四分之一的概率质量，不是四分之一的横向距离。" /></figure>
<p><strong>先在概率轴上等分</strong>从 0 到 1，平均切成四段。每段占四分之一的概率质量，不是四分之一的横向距离。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="quantile-shape-2" title="2 / 4　到分布里找相同面积"><img src="assets/papers/quantile-shape-2.svg" width="468" height="404" alt="以标准正态为例，把前三条内部分界落到曲线上。中间两段窄，两头延伸到无穷远，图中只画到正负 3。" /></figure>
<p><strong>到分布里找相同面积</strong>以标准正态为例，把前三条内部分界落到曲线上。中间两段窄，两头延伸到无穷远，图中只画到正负 3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="quantile-shape-3" title="3 / 4　回到四位的零点问题"><img src="assets/papers/quantile-shape-3.svg" width="468" height="404" alt="若正负各八个非零值，位置正好用完，没有单独的零。把两组都安排一个零，一侧取八项，另一侧取九项。" /></figure>
<p><strong>回到四位的零点问题</strong>若正负各八个非零值，位置正好用完，没有单独的零。把两组都安排一个零，一侧取八项，另一侧取九项。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="quantile-shape-4" title="4 / 4　合掉重复的一份零"><img src="assets/papers/quantile-shape-4.svg" width="468" height="404" alt="两份零重合，只留一个位置。得到 7 个负值、1 个零、8 个正值。下方按附录 E 的实际数值排开。" /></figure>
<p><strong>合掉重复的一份零</strong>两份零重合，只留一个位置。得到 7 个负值、1 个零、8 个正值。下方按附录 E 的实际数值排开。</p>
</div>
</div>
</form>

**双重量化。** 我们引入双重量化（Double Quantization，DQ），即再次量化量化常数，以进一步节省内存。精确的4位量化需要较小块大小[13]，但这会带来不可忽略的内存开销。例如，对 $W$ 使用32位量化常数、块大小64时，平均每个参数要额外付出 $32/64=0.5$ 位。双重量化有助于减少量化常数的内存占用。

具体来说，双重量化把第一次量化得到的常数 $c_2^{\rm FP32}$ 当作第二次量化的输入。第二步得到被量化的量化常数 $c_2^{\rm FP8}$，以及第二级量化常数 $c_1^{\rm FP32}$。第二次量化使用8位浮点数、块大小256；我们没有观察到8位量化导致性能下降，这与Dettmers和Zettlemoyer[13]的结果一致。由于 $c_2^{\rm FP32}$ 为正，我们在量化前减去 $c_2$ 的均值，使其以零为中心，以利用对称量化。对块大小64而言，平均每参数的量化常数占用从0.5位减少为：

$$
\frac8{64}+\frac{32}{64\cdot256}
\approx0.127\ \text{位},
$$

即每参数减少0.373位。

> **编者图解 · 两层尺度**　原文把靠近权重的尺度叫 $c_2$，再向外一层才是 $c_1$。为什么只保存偏差还不够？取四个尺度 2、4、6、8，故意只给偏差三个代表值 −3、0、3，方便看出损失。**这个例子不是 FP8 的真实码表。**

<form class="rag-reel" id="center-recover" tabindex="-1" aria-labelledby="center-recover-title">
<div class="rag-toolbar">
<strong id="center-recover-title">编者图解 · 尺度也有自己的尺度</strong>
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
<figure class="diagram" id="center-recover-full" title="编者图解 · 偏差恢复后还得加均值"><img src="assets/papers/center-recover.svg" width="468" height="404" alt="四个原尺度的均值是 5。中间两项的偏差都被舍入为零，恢复后都变成 5，误差会传给各自整块。" /></figure>
<p><strong>偏差恢复后还得加均值</strong>四个原尺度的均值是 5。中间两项的偏差都被舍入为零，恢复后都变成 5，误差会传给各自整块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="center-recover-1" title="1 / 4　先把四张标签排开"><img src="assets/papers/center-recover-1.svg" width="468" height="404" alt="四个正尺度 2、4、6、8，中心在 5。竖虚线标记这个需要另存的数。" /></figure>
<p><strong>先把四张标签排开</strong>四个正尺度 2、4、6、8，中心在 5。竖虚线标记这个需要另存的数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="center-recover-2" title="2 / 4　减去共同的 5"><img src="assets/papers/center-recover-2.svg" width="468" height="404" alt="现在偏差依次为 −3、−1、1、3。围着零，两边都能利用。" /></figure>
<p><strong>减去共同的 5</strong>现在偏差依次为 −3、−1、1、3。围着零，两边都能利用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="center-recover-3" title="3 / 4　把偏差挤进三个格"><img src="assets/papers/center-recover-3.svg" width="468" height="404" alt="−3 和 3 各自保留。−1、1 都落到 0，已经不能再区分。这个例子把失真有意放大。" /></figure>
<p><strong>把偏差挤进三个格</strong>−3 和 3 各自保留。−1、1 都落到 0，已经不能再区分。这个例子把失真有意放大。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="center-recover-4" title="4 / 4　加回单独保留的 5"><img src="assets/papers/center-recover-4.svg" width="468" height="404" alt="恢复标签 2、5、5、8，而不是 −3、0、0、3。再拿恢复标签读出权重，才能回到正确量级。" /></figure>
<p><strong>加回单独保留的 5</strong>恢复标签 2、5、5、8，而不是 −3、0、0、3。再拿恢复标签读出权重，才能回到正确量级。</p>
</div>
</div>
</form>

> **编者延伸**　原方法用 FP8，每 256 份一级尺度再共享一个 FP32 二级尺度。按[笔记的 256 块整组](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=scale-cost)可以把 0.373 位还原成 764 字节的具体差额。

**分页优化器。** 分页优化器使用NVIDIA统一内存功能（原注3），在GPU偶尔内存不足时，自动在CPU与GPU之间逐页迁移，以使GPU处理不因该情形出错。其工作方式类似CPU内存与磁盘之间的常规内存分页。我们利用这一功能为优化器状态分配分页内存：GPU内存不足时，状态自动被驱逐到CPU内存；优化器更新步骤需要这些状态时，再把它们分页迁回GPU内存。

原注3：[NVIDIA CUDA C Programming Guide](https://docs.nvidia.com/cuda/cuda-c-programming-guide)。此链接为原文脚注保留，不表示本页重新核验了当前版本文档。

> 编者注：分页改变驻留位置而不是状态总量；CPU容量、缺页处理和互连传输仍有限。“不因该情形出错”是作者对机制的描述，不是所有设置永不OOM的保证。性能测量范围在下一节被作者明确限制。

> **编者图解 · 何时才会等？** 设迁回一页恰好要 2 个时间单位。更新时刻定在第 6 格。提前和按需迁回，流量相同，等待相同吗？这里比较两种调度假设，不指称论文实现一定预取。

<form class="rag-reel" id="page-fault" tabindex="-1" aria-labelledby="page-fault-title">
<div class="rag-toolbar">
<strong id="page-fault-title">编者图解 · 同一页，早回来还是晚回来？</strong>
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
<figure class="diagram" id="page-fault-full" title="编者图解 · 搬运一样多，等待不一样"><img src="assets/papers/page-fault.svg" width="468" height="404" alt="横向是时间。需要时才开始搬要等两格；若有空间且能提前两格开始，更新就可以按时开始。" /></figure>
<p><strong>搬运一样多，等待不一样</strong>横向是时间。需要时才开始搬要等两格；若有空间且能提前两格开始，更新就可以按时开始。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="page-fault-1" title="1 / 4　先排原定更新时刻"><img src="assets/papers/page-fault-1.svg" width="468" height="404" alt="前六格安排计算。虚线处需要优化器的一页，它此时在主机里。" /></figure>
<p><strong>先排原定更新时刻</strong>前六格安排计算。虚线处需要优化器的一页，它此时在主机里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="page-fault-2" title="2 / 4　等用到才迁回"><img src="assets/papers/page-fault-2.svg" width="468" height="404" alt="到第 6 格才开始搬，要花两格时间。更新必须从第 6 格推到第 8 格。" /></figure>
<p><strong>等用到才迁回</strong>到第 6 格才开始搬，要花两格时间。更新必须从第 6 格推到第 8 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="page-fault-3" title="3 / 4　换成提前一格"><img src="assets/papers/page-fault-3.svg" width="468" height="404" alt="若第 5 格就有空间并开始搬，最后一格仍压在原定更新之后，只等一格。" /></figure>
<p><strong>换成提前一格</strong>若第 5 格就有空间并开始搬，最后一格仍压在原定更新之后，只等一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="page-fault-4" title="4 / 4　再往前挪一格"><img src="assets/papers/page-fault-4.svg" width="468" height="404" alt="第 4 格开始搬，到第 6 格时已经就绪。用时没有消失，只是与两格计算重叠了。" /></figure>
<p><strong>再往前挪一格</strong>第 4 格开始搬，到第 6 格时已经就绪。用时没有消失，只是与两格计算重叠了。</p>
</div>
</div>
</form>

**QLoRA。** 使用以上组成部分，量化基础模型中的一个线性层加一个LoRA适配器可定义如下。为窄屏排版，用 $\mathcal D$ 简记原文的双重反量化算子doubleDequant，用 $\hat W^{\rm BF16}$ 简记其结果：

$$
\begin{aligned}
\hat W^{\rm BF16}
&=\mathcal D(c_1^{\rm FP32},c_2^{k\text{-bit}},W^{\rm NF4}),\\
Y^{\rm BF16}
&=X^{\rm BF16}\hat W^{\rm BF16}\\
&\quad+X^{\rm BF16}L_1^{\rm BF16}L_2^{\rm BF16}.
\end{aligned}
\tag{5}
$$

其中双重反量化算子 $\mathcal D$ 对上述三个输入依次恢复尺度与权重；原式(6)可等价分行为：

$$
\begin{aligned}
\hat c_2&=\operatorname{dequant}
(c_1^{\rm FP32},c_2^{k\text{-bit}}),\\
\hat W^{\rm BF16}
&=\operatorname{dequant}(\hat c_2,W^{4\text{-bit}})\\
&=W^{\rm BF16}.
\end{aligned}
\tag{6}
$$

我们对 $W$ 使用NF4，对 $c_2$ 使用FP8。$W$ 的块大小为64，以获得更高量化精度；$c_2$ 的块大小为256，以节省内存。

> **编者校读 · 式 (5)–(6)**　式 (6) 原版左边把权重输入泛记为 $W^{k\text{-bit}}$，右边内层恢复尺度，外层使用 $W^{4\text{-bit}}$；式 (5) 则明确写 NF4。译文把嵌套式拆开，没有额外训练一个 $\hat W$。沿用上例，把某个恢复的尺度 5 当成乘回用的块绝对最大值，跟踪同一项的恢复过程。

<form class="rag-reel" id="nested-decode" tabindex="-1" aria-labelledby="nested-decode-title">
<div class="rag-toolbar">
<strong id="nested-decode-title">编者图解 · 先解标签，后解权重</strong>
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
<figure class="diagram" id="nested-decode-full" title="编者图解 · 一个码要经过两次查找"><img src="assets/papers/nested-decode.svg" width="468" height="404" alt="外层标签恢复出块尺度 5。该块权重索引 12 对应约 0.44071，相乘约 2.20355，再转为 BF16。这里只演示读取顺序。" /></figure>
<p><strong>一个码要经过两次查找</strong>外层标签恢复出块尺度 5。该块权重索引 12 对应约 0.44071，相乘约 2.20355，再转为 BF16。这里只演示读取顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="nested-decode-1" title="1 / 4　先拿出三种对象"><img src="assets/papers/nested-decode-1.svg" width="468" height="404" alt="左边是共享的二级尺度，中间是编码过的一级尺度，右边是权重索引。索引 12 本身不是参与乘法的权重 12。" /></figure>
<p><strong>先拿出三种对象</strong>左边是共享的二级尺度，中间是编码过的一级尺度，右边是权重索引。索引 12 本身不是参与乘法的权重 12。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="nested-decode-2" title="2 / 4　恢复一级尺度"><img src="assets/papers/nested-decode-2.svg" width="468" height="404" alt="用外层尺度解出偏差。接上一个玩具例子，偏差恢复为 0，仍须加回均值 5。" /></figure>
<p><strong>恢复一级尺度</strong>用外层尺度解出偏差。接上一个玩具例子，偏差恢复为 0，仍须加回均值 5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="nested-decode-3" title="3 / 4　查权重的码本"><img src="assets/papers/nested-decode-3.svg" width="468" height="404" alt="索引 12 指向 0.44071 附近。用它乘恢复的尺度 5，约为 2.20355，尚未按计算精度舍入。" /></figure>
<p><strong>查权重的码本</strong>索引 12 指向 0.44071 附近。用它乘恢复的尺度 5，约为 2.20355，尚未按计算精度舍入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="nested-decode-4" title="4 / 4　把恢复值交给乘法"><img src="assets/papers/nested-decode-4.svg" width="468" height="404" alt="转成 BF16，按最近值约为 2.203125。这条路径提供冻结的乘数；训练写回在另一条适配器路径。" /></figure>
<p><strong>把恢复值交给乘法</strong>转成 BF16，按最近值约为 2.203125。这条路径提供冻结的乘数；训练写回在另一条适配器路径。</p>
</div>
</div>
</form>

更新参数时，只需要误差对适配器权重的梯度 $\partial E/\partial L_i$，不需要对4位权重的梯度 $\partial E/\partial W$。不过，计算 $\partial E/\partial L_i$ 涉及计算 $\partial X/\partial W$；该过程通过式(5)，把存储类型 $W^{\rm NF4}$ 反量化为计算类型 $W^{\rm BF16}$，以BFloat16精度计算导数 $\partial X/\partial W$。

> 编者注：上一段的 $\partial X/\partial W$ 是 v1 第 5 页的原文记号。它不符合式(5)中 $X$ 为输入、$W$ 为独立权重的通常依赖关系。正确的教学链式法则是：基础权重不更新，但反向需要输入梯度。令 $G=\partial E/\partial Y$，行向量约定下：
>
> $$
> \begin{aligned}
> \frac{\partial E}{\partial X}
> &=G\hat W^\mathsf T\\
> &\quad+G L_2^\mathsf T L_1^\mathsf T.
> \end{aligned}
> $$
>
> 不应把原记号照抄成实现公式。式(5)亦未显式写式(3)的缩放 $s$，实现时须明确它是否吸收到因子中。DQ减均值后的恢复均值操作被原式(6)的抽象算子省略，不能实现为永久丢弃均值。

> **编者图解 · 从哪里往回传？** 接式 (3) 的行向量例子，把一半的缩放吸收到 $L'_2=(1,-0.5)$，令恢复的 $\hat W$ 仍取前面的两行，给定上游 $G=(2,1)$。把当前支路自己的参数梯度，与上一层还需要的输入梯度分开算。

<form class="rag-reel" id="grad-row" tabindex="-1" aria-labelledby="grad-row-title">
<div class="rag-toolbar">
<strong id="grad-row-title">编者图解 · 冻结的乘数仍要读</strong>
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
<figure class="diagram" id="grad-row-full" title="编者图解 · 上游最终收到哪两格？"><img src="assets/papers/grad-row.svg" width="468" height="404" alt="同一对信号沿两路回传，底座给出 (2, 4)，支路给出 (1.5, 1.5)，共同输入需要 (3.5, 5.5)。" /></figure>
<p><strong>上游最终收到哪两格？</strong>同一对信号沿两路回传，底座给出 (2, 4)，支路给出 (1.5, 1.5)，共同输入需要 (3.5, 5.5)。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grad-row-1" title="1 / 4　相加处一分为二"><img src="assets/papers/grad-row-1.svg" width="468" height="404" alt="前向的两项是相加关系，所以反向时两边各拿到 (2, 1)，不用除以 2。" /></figure>
<p><strong>相加处一分为二</strong>前向的两项是相加关系，所以反向时两边各拿到 (2, 1)，不用除以 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grad-row-2" title="2 / 4　先让写端传回一格"><img src="assets/papers/grad-row-2.svg" width="468" height="404" alt="上游的 2 乘 1，再减去 1 的一半，得到 1.5。与读数 3 一起，足以算当前适配器的参数梯度。" /></figure>
<p><strong>先让写端传回一格</strong>上游的 2 乘 1，再减去 1 的一半，得到 1.5。与读数 3 一起，足以算当前适配器的参数梯度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grad-row-3" title="3 / 4　读端把一格送回两格"><img src="assets/papers/grad-row-3.svg" width="468" height="404" alt="读端是两个 1，故支路传回 (1.5, 1.5)。此时还缺冻结底座的贡献。" /></figure>
<p><strong>读端把一格送回两格</strong>读端是两个 1，故支路传回 (1.5, 1.5)。此时还缺冻结底座的贡献。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grad-row-4" title="4 / 4　底座乘转置再相加"><img src="assets/papers/grad-row-4.svg" width="468" height="404" alt="底座两行与 (2, 1) 分别点乘得 2 和 4。两路相加才是完整输入梯度；底座本身不更新。" /></figure>
<p><strong>底座乘转置再相加</strong>底座两行与 (2, 1) 分别点乘得 2 和 4。两路相加才是完整输入梯度；底座本身不更新。</p>
</div>
</div>
</form>

<details>
<summary>编者验算：只求当前支路的两个参数梯度，需要再乘底座吗？</summary>

在已经给定 $X$ 和 $G$ 的这层局部问题中，不需要。$Z=XL_1=3$，故 $\nabla_{L'_2}E=Z^\mathsf TG=(6,3)$；$\nabla_{L_1}E=X^\mathsf T(G{L'_2}^\mathsf T)=(3,1.5)^\mathsf T$。这里求的是吸收了缩放的 $L'_2$ 的梯度。若对原 $L_2$ 求导，还要乘 $1/2$。

需要通过冻结底座计算的是继续向前一层传递的 $\nabla_X E$。本层的前向与其上游信号当然也可能依赖底座值；不能把这个局部结论理解成整次训练都不必读取底座。

</details>

总之，QLoRA有一种存储数据类型，通常为4位NormalFloat；还有一种计算数据类型，即16位BrainFloat。我们把存储类型反量化到计算类型，以执行前向和反向传播；但只对使用16位BrainFloat的LoRA参数计算权重梯度。

### B3. 原文§4：QLoRA与标准微调（完整译文）

我们已经讨论QLoRA的工作方式，以及它如何显著降低模型微调所需内存。现在的主要问题是：QLoRA能否达到全模型微调同样的效果？此外，我们希望分析QLoRA的组成部分，包括NormalFloat4相对于标准Float4的影响。下面讨论为回答这些问题所开展的实验。

**实验设置。** 我们考虑三类架构：编码器、编码器—解码器以及仅解码器。对最大3B规模的模型，将QLoRA与16位适配器微调、全参微调比较。评估包括：RoBERTa-large[38]上的GLUE[58]，T5[49]上的Super-NaturalInstructions（TKInstruct）[61]，以及在Flan v2[39]和Alpaca[55]上微调LLaMA后的5-shot MMLU[24]。为进一步研究NF4相对其他4位数据类型的优势，我们采用Dettmers和Zettlemoyer[13]的设置，对125M至13B的不同模型（OPT[72]、LLaMA[57]、BLOOM[52]、Pythia[7]）测量量化后的零样本准确率和困惑度。为便于阅读，各具体设置的细节在对应结果部分给出；完整细节见附录A。

虽然分页优化器对在单张24/48 GB GPU上进行33B/65B QLoRA微调至关重要，我们没有提供分页优化器的严格测量，因为分页只在处理长序列mini-batch时出现，而这种情况较少。不过，我们分析了48 GB GPU上65B模型使用分页优化器的运行时间，发现batch size为16时，分页优化器与普通优化器的训练速度相同。未来工作应测量并刻画分页在何种条件下造成减速。

**默认LoRA超参数无法达到16位性能。** 按标准做法，仅把LoRA用于attention的query和value投影矩阵[28]时，我们无法在大型基础模型上复现全参微调性能。如图2所示，在Alpaca上微调LLaMA 7B时，我们发现最关键的LoRA超参数是总共使用多少个LoRA适配器；要达到全参微调的性能，需要在Transformer block的所有线性层使用LoRA。其他LoRA超参数，例如投影维度 $r$，不影响性能，见附录A。

类似地，我们发现全参微调基线的默认超参数也没有充分调好。我们在 $10^{-6}$ 至 $5\times10^{-5}$ 的学习率、8至128的batch size范围内搜索，以得到可靠的基线。7B LLaMA在Alpaca上的微调结果见图2。

**图2图注译文**：LLaMA 7B在Alpaca数据集上的RougeL。每个点代表使用不同随机种子的一次运行。我们改进了Stanford Alpaca全参微调的默认超参数，以构造强的16位比较基线。在所有Transformer层使用LoRA，是达到16位性能的关键。

> 编者图形阅读提示：第6页图2比较QLoRA-All、QLoRA-FFN、QLoRA-Attention以及两种全参Alpaca设置，区分4位/16位。正文“其他超参数不影响”是该实验范围内的观察，不是任意rank、任意任务的不变性；本页未完整精读附录A，不能补造其搜索网格。

> **编者图解 · 图 2**　如果只拿最弱的默认全参结果当标尺，哪些设置看起来都「够好」？先查训练位置，再换成调过的基线。下图以带门控的前馈层为例画覆盖关系，不把示意布局当作论文的逐模块配置清单，也不从散点估造精确分数。

<form class="rag-reel" id="all-layers" tabindex="-1" aria-labelledby="all-layers-title">
<div class="rag-toolbar">
<strong id="all-layers-title">编者图解 · 哪些线性层得到自己的改法？</strong>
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
<figure class="diagram" id="all-layers-full" title="编者图解 · 比较同一个块里的覆盖范围"><img src="assets/papers/all-layers.svg" width="468" height="404" alt="上排是注意力的四种投影，下排是前馈层的三种线性投影。只调注意力、只调前馈和两边都调，是三个不同实验。" /></figure>
<p><strong>比较同一个块里的覆盖范围</strong>上排是注意力的四种投影，下排是前馈层的三种线性投影。只调注意力、只调前馈和两边都调，是三个不同实验。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="all-layers-1" title="1 / 4　从常用的 Q、V 开始"><img src="assets/papers/all-layers-1.svg" width="468" height="404" alt="仅给查询和值安排支路。原文先讨论这项惯例；不能把图中 Attention 的标签直接等同于只调 Q、V。" /></figure>
<p><strong>从常用的 Q、V 开始</strong>仅给查询和值安排支路。原文先讨论这项惯例；不能把图中 Attention 的标签直接等同于只调 Q、V。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="all-layers-2" title="2 / 4　把注意力这一组圈全"><img src="assets/papers/all-layers-2.svg" width="468" height="404" alt="把键和输出投影也放进来。此时前馈部分仍然没有自己的可训练增量。" /></figure>
<p><strong>把注意力这一组圈全</strong>把键和输出投影也放进来。此时前馈部分仍然没有自己的可训练增量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="all-layers-3" title="3 / 4　换成只给前馈放支路"><img src="assets/papers/all-layers-3.svg" width="468" height="404" alt="注意力一组撤回，前馈的门、上投影和下投影分别得到一条支路。不是在上一步基础上继续增加。" /></figure>
<p><strong>换成只给前馈放支路</strong>注意力一组撤回，前馈的门、上投影和下投影分别得到一条支路。不是在上一步基础上继续增加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="all-layers-4" title="4 / 4　覆盖两组线性层"><img src="assets/papers/all-layers-4.svg" width="468" height="404" alt="把两组都放进来。作者在这个 7B、Alpaca 对照中强调这种覆盖，并改调全参基线，而非只对比默认配方。" /></figure>
<p><strong>覆盖两组线性层</strong>把两组都放进来。作者在这个 7B、Alpaca 对照中强调这种覆盖，并改调全参基线，而非只对比默认配方。</p>
</div>
</div>
</form>

> **编者校读**　图 2 的纵轴是 RougeL。四位一侧是 QLoRA-All、QLoRA-FFN、QLoRA-Attention；16 位一侧是 Alpaca (ours) 与 Stanford-Alpaca。点表示不同种子。作者调过的全参基线高于默认基线，因此只达到默认配置不能回答同一个问题。这里没有像 LoRA 表 5 那样声明总适配器预算固定。

**4位NormalFloat优于4位浮点数。** 虽然NF4在信息论意义上最优，仍需判断这种性质能否转化为经验优势。我们遵循Dettmers和Zettlemoyer[13]的设置，在语言建模和一组零样本任务上评估不同规模（125M至65B）、不同数据类型的量化语言模型：OPT[72]、BLOOM[52]、Pythia[7]和LLaMA。从图3和表2可以看到，NF4相对FP4和Int4显著改善性能，双重量化则在不降低性能的情况下减少内存占用。

**图3图注译文**：使用不同4位数据类型的LLaMA模型，在Winogrande、HellaSwag、PiQA、Arc-Easy和Arc-Challenge上的平均零样本准确率。与普通4位浮点数相比，NormalFloat显著改善了按位数衡量的准确率收益。双重量化（DQ）虽然只带来较小收益，却能更细致地控制内存占用，使特定规模模型（33B/65B）装入特定GPU（24/48 GB）。

> 编者图形阅读提示：图3横轴是总模型位数，纵轴是平均零样本准确率；这不是训练速度图。原节开头的125M–13B与本段125M–65B对应的描述不同，本译文均原样保留，不擅自统一范围。

**表2译文：** 对125M至13B的OPT、BLOOM、LLaMA、Pythia模型，比较不同数据类型在Pile Common Crawl上的平均困惑度。

| 数据类型 | 平均困惑度 |
| --- | ---: |
| Int4 | 34.34 |
| Float4（E2M1） | 31.07 |
| Float4（E3M0） | 29.48 |
| NFloat4 + DQ | 27.41 |

> **编者图解 · 图 3 与表 2**　图 3 越高越好，表 2 却越低越好。先固定表 2 的语料和平均口径。哪一对实验能单独告诉你 DQ 的作用？

<form class="rag-reel" id="ppl-bits" tabindex="-1" aria-labelledby="ppl-bits-title">
<div class="rag-toolbar">
<strong id="ppl-bits-title">编者图解 · 低了 6.93，能全算给 DQ 吗？</strong>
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
<figure class="diagram" id="ppl-bits-full" title="编者图解 · 四个结果，少一组拆分对照"><img src="assets/papers/ppl-bits.svg" width="468" height="404" alt="表 2 的横向条长是平均困惑度。最低的 27.41 同时用了 NF4 和 DQ；没有单列 NF4，所以无法在这张表内单独归因给 DQ。" /></figure>
<p><strong>四个结果，少一组拆分对照</strong>表 2 的横向条长是平均困惑度。最低的 27.41 同时用了 NF4 和 DQ；没有单列 NF4，所以无法在这张表内单独归因给 DQ。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ppl-bits-1" title="1 / 4　先标 Int4"><img src="assets/papers/ppl-bits-1.svg" width="468" height="404" alt="同一份 Pile Common Crawl 对照，Int4 是 34.34。这里的刻度是困惑度，不是百分比。" /></figure>
<p><strong>先标 Int4</strong>同一份 Pile Common Crawl 对照，Int4 是 34.34。这里的刻度是困惑度，不是百分比。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ppl-bits-2" title="2 / 4　换两种浮点划分"><img src="assets/papers/ppl-bits-2.svg" width="468" height="404" alt="E2M1 为 31.07，E3M0 为 29.48。相同的四位预算也有不同表示法。" /></figure>
<p><strong>换两种浮点划分</strong>E2M1 为 31.07，E3M0 为 29.48。相同的四位预算也有不同表示法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ppl-bits-3" title="3 / 4　放入 NF4 与 DQ 的组合"><img src="assets/papers/ppl-bits-3.svg" width="468" height="404" alt="最后一项是 27.41，比 Int4 低 6.93，比 E3M0 低 2.07。它包含两种变化。" /></figure>
<p><strong>放入 NF4 与 DQ 的组合</strong>最后一项是 27.41，比 Int4 低 6.93，比 E3M0 低 2.07。它包含两种变化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ppl-bits-4" title="4 / 4　补画缺少的对照位置"><img src="assets/papers/ppl-bits-4.svg" width="468" height="404" alt="要在这一指标下只比较 DQ，还得有不加 DQ 的 NF4。虚框表示缺行，不是困惑度为零。" /></figure>
<p><strong>补画缺少的对照位置</strong>要在这一指标下只比较 DQ，还得有不加 DQ 的 NF4。虚框表示缺行，不是困惑度为零。</p>
</div>
</div>
</form>

> **编者校读**　图 3 确有 Float、NFloat、NFloat + DQ 三组，但那里画的是 LLaMA 的五项零样本平均准确率对总模型位数，横轴是对数尺度。沿横向少用位数、沿纵向提高准确率，与表 2 跨模型的困惑度下降，不是同一测量。不能借图 3 给缺行填一个数。

**k位QLoRA达到16位全参微调和16位LoRA的性能。** 最近的研究发现，4位量化可以用于推理，但相对16位会导致性能下降[13,18]。这引出一个关键问题：能否通过4位适配器微调恢复损失的性能？我们在两种设置下检验。

第一种设置关注125M至3B的RoBERTa和T5模型，在GLUE与Super-NaturalInstructions上与完整16位微调进行比较。结果见表3。在两个数据集上，我们观察到16位、8位和4位适配器方法复现了16位全参微调基线的性能。这说明不精确量化造成的性能损失，可以通过量化后的适配器微调完全恢复。

**表3图注译文：** 在GLUE和Super-NaturalInstructions上，比较16位BrainFloat（BF16）、8位整数（Int8）、4位浮点（FP4）和4位NormalFloat（NF4）的实验。QLoRA复现了16位LoRA与全参微调的性能。

为保留所有单元格并减轻横向宽度，下表将原表按模型转置；BF16“复现”与原报告值分列，横线表示原文未给值。

| 数据集/模型 | BF16 | BF16复现 | LoRA BF16 | QLoRA Int8 | QLoRA FP4 | QLoRA NF4+DQ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| GLUE / RoBERTa-large | 88.6 | 88.6 | 88.8 | 88.8 | 88.6 | — |
| SNI / T5-80M | 40.1 | 40.0 | 40.5 | 40.4 | 40.3 | 40.4 |
| SNI / T5-250M | 42.1 | 42.2 | 42.6 | 42.9 | 42.4 | 42.7 |
| SNI / T5-780M | 48.0 | 47.3 | 47.1 | 45.4 | 47.5 | 47.7 |
| SNI / T5-3B | 54.3 | 54.9 | 55.4 | 56.5 | 55.6 | 55.3 |
| SNI / T5-11B | 62.0 | — | 60.7 | 60.7 | 60.9 | 60.9 |

GLUE指标为Acc.；SNI是Super-NaturalInstructions，指标为RougeL。

> 编者注：作者“复现”的文字结论不表示每个单元格相同。例如T5-11B的原BF16报告为62.0、QLoRA NF4+DQ为60.9，且没有作者自己的BF16复现值；RoBERTa-large的NF4+DQ列是缺失项，不应补值。保留这些不齐整处比把表概括成“全部无损”更准确。

> **编者图解 · 表 3**　同是 55.3 分，拿哪一列作基线会让差距变成 1.0、0.4 或 −0.1？先固定 T5-3B，再换到 11B 看缺了什么。

<form class="rag-reel" id="model-rows" tabindex="-1" aria-labelledby="model-rows-title">
<div class="rag-toolbar">
<strong id="model-rows-title">编者图解 · 一个结果，三个基线</strong>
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
<figure class="diagram" id="model-rows-full" title="编者图解 · 把差值写成「NF4 减基线」"><img src="assets/papers/model-rows.svg" width="468" height="404" alt="同样是 T5-3B 的 55.3，减原报告、作者复现和 BF16 LoRA 分别得 +1.0、+0.4、−0.1。三根箭头不是三次低位训练。" /></figure>
<p><strong>把差值写成「NF4 减基线」</strong>同样是 T5-3B 的 55.3，减原报告、作者复现和 BF16 LoRA 分别得 +1.0、+0.4、−0.1。三根箭头不是三次低位训练。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="model-rows-1" title="1 / 4　先减原报告"><img src="assets/papers/model-rows-1.svg" width="468" height="404" alt="原报告 54.3，NF4 加 DQ 为 55.3。沿 RougeL 数轴向右走 1.0。" /></figure>
<p><strong>先减原报告</strong>原报告 54.3，NF4 加 DQ 为 55.3。沿 RougeL 数轴向右走 1.0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="model-rows-2" title="2 / 4　换成作者复现的全参值"><img src="assets/papers/model-rows-2.svg" width="468" height="404" alt="基线换到 54.9，终点不动。差距缩短为 +0.4。" /></figure>
<p><strong>换成作者复现的全参值</strong>基线换到 54.9，终点不动。差距缩短为 +0.4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="model-rows-3" title="3 / 4　再换成 BF16 适配器"><img src="assets/papers/model-rows-3.svg" width="468" height="404" alt="从 55.4 走到 55.3，要向左 0.1。比较对象已经不是全参微调。" /></figure>
<p><strong>再换成 BF16 适配器</strong>从 55.4 走到 55.3，要向左 0.1。比较对象已经不是全参微调。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="model-rows-4" title="4 / 4　换型号要重找基线"><img src="assets/papers/model-rows-4.svg" width="468" height="404" alt="T5-11B 的原报告 62.0，低位组合为 60.9，差 −1.1。作者复现一格是空的，不能算出另一种差值。" /></figure>
<p><strong>换型号要重找基线</strong>T5-11B 的原报告 62.0，低位组合为 60.9，差 −1.1。作者复现一格是空的，不能算出另一种差值。</p>
</div>
</div>
</form>

第二种设置中，由于11B及以上模型的全参微调需要不止一台配备大显存GPU的服务器，我们转而检验7B至65B规模下，4位QLoRA能否达到16位LoRA的性能。为此，在Alpaca和FLAN v2两个指令数据集上微调LLaMA 7B至65B，并用MMLU的5-shot准确率评估。结果见表4：NF4加双重量化完全恢复了16位LoRA的MMLU性能。此外，FP4的QLoRA比16位BrainFloat LoRA基线大约低1个百分点。这进一步支持两项发现：(1)使用NF4的QLoRA复现了16位全参微调与16位LoRA微调的性能；(2)NF4在量化精度上优于FP4。

**表4图注译文：** LLaMA 7B–65B模型在Alpaca和FLAN v2上使用适配器微调，不同数据类型下的平均5-shot MMLU测试准确率。总体上，NF4加双重量化达到BFloat16性能，而FP4持续落后两者约1个百分点。

| 模型/数据集 | BFloat16适配器 | Float4适配器 | NFloat4+DQ适配器 |
| --- | ---: | ---: | ---: |
| 7B / Alpaca | 38.4 | 37.2 | 39.0 |
| 7B / FLAN v2 | 45.6 | 44.0 | 44.5 |
| 13B / Alpaca | 47.2 | 47.3 | 47.5 |
| 13B / FLAN v2 | 50.6 | 50.0 | 50.7 |
| 33B / Alpaca | 57.7 | 55.9 | 57.3 |
| 33B / FLAN v2 | 60.5 | 58.5 | 59.2 |
| 65B / Alpaca | 61.8 | 61.3 | 61.8 |
| 65B / FLAN v2 | 62.5 | 63.3 | 63.9 |
| 原表均值 | 53.0 | 52.2 | 53.1 |

> 编者注：原图注的“持续落后”是总体概括，并非逐单元格成立：65B/FLAN v2的FP4为63.3，高于BF16的62.5。更重要的是，表4三列都是适配器微调，**没有33B或65B的16位全参微调列**。不能用此表证明该规模的全参等效；§8明确承认这一点。

> **编者图解 · 表 4（物理第 8 页）**　列头的位数指适配器微调时采用的**底座表示**，不是把支路权重也改成四位。每次都用 NF4 + DQ 减去同一规模、同一数据的 BF16 LoRA。八个差值里，有几项真的赢了？

<form class="rag-reel" id="mmlu-pairs" tabindex="-1" aria-labelledby="mmlu-pairs-title">
<div class="rag-toolbar">
<strong id="mmlu-pairs-title">编者图解 · 按同一行做八次减法</strong>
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
<figure class="diagram" id="mmlu-pairs-full" title="编者图解 · 三负、一平、四正"><img src="assets/papers/mmlu-pairs.svg" width="468" height="404" alt="横轴零点是同一行 BF16 LoRA。左边表示低位组合较低，右边表示较高；差值单位为百分点。仍然没有全参这一列。" /></figure>
<p><strong>三负、一平、四正</strong>横轴零点是同一行 BF16 LoRA。左边表示低位组合较低，右边表示较高；差值单位为百分点。仍然没有全参这一列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mmlu-pairs-1" title="1 / 4　先加 7B 两行"><img src="assets/papers/mmlu-pairs-1.svg" width="468" height="404" alt="Alpaca 为 +0.6，FLAN v2 为 −1.1。换训练数据就能改变差值的符号。" /></figure>
<p><strong>先加 7B 两行</strong>Alpaca 为 +0.6，FLAN v2 为 −1.1。换训练数据就能改变差值的符号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mmlu-pairs-2" title="2 / 4　加上 13B"><img src="assets/papers/mmlu-pairs-2.svg" width="468" height="404" alt="Alpaca 为 +0.3，FLAN v2 为 +0.1。两次都是正值，不代表每个问题都答对。" /></figure>
<p><strong>加上 13B</strong>Alpaca 为 +0.3，FLAN v2 为 +0.1。两次都是正值，不代表每个问题都答对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mmlu-pairs-3" title="3 / 4　再加 33B"><img src="assets/papers/mmlu-pairs-3.svg" width="468" height="404" alt="Alpaca 为 −0.4，FLAN v2 为 −1.3。八行里最大的负差在这里。" /></figure>
<p><strong>再加 33B</strong>Alpaca 为 −0.4，FLAN v2 为 −1.3。八行里最大的负差在这里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mmlu-pairs-4" title="4 / 4　最后加 65B"><img src="assets/papers/mmlu-pairs-4.svg" width="468" height="404" alt="Alpaca 为 0，FLAN v2 为 +1.4。八项合计 −0.4 个百分点，按显示值等权平均为 −0.05。" /></figure>
<p><strong>最后加 65B</strong>Alpaca 为 0，FLAN v2 为 +1.4。八项合计 −0.4 个百分点，按显示值等权平均为 −0.05。</p>
</div>
</div>
</form>

> **编者校读 · 均值列另看**　原表均值按印刷值保留为 53.0、52.2、53.1。若只用八个已显示的单元格等权复算，分别是 53.0375、52.1875、**52.9875**。最后一项按一位小数是 53.0，不是 53.1；从这里看不到足以解释差异的汇总规则。不要把原表均值之差 +0.1 和逐行复算的 −0.05 混作同一结果，更不能据这种微小差距宣布谁稳定胜出。

<details>
<summary>编者复算：差异能简单归给每格先舍入吗？</summary>

BF16、FP4、NF4 + DQ 八格分别合计 424.3、417.5、423.9。最后一组若各格都只是按最近的 0.1 舍入，那么每格误差最多 0.05，八格等权平均的误差也最多 0.05。因此未舍入均值至多为 $52.9875+0.05=53.0375$，不到显示为 53.1 通常需要的 53.05。**仅靠逐格舍入不足以解释**；这不排除作者使用了其他汇总方式。原表没有提供这里需要的明细，不代作者改数。

</details>

**小结。** 我们的结果一致显示，在评估设置成熟的学术基准上，使用NF4的4位QLoRA达到16位全参微调和16位LoRA微调的性能。我们也表明，NF4比FP4更有效，双重量化不会降低性能。合在一起，这构成有力证据，表明4位QLoRA微调能可靠地产生与16位方法相匹配的结果。

与此前的量化研究[13]一致，我们的MMLU和Elo结果表明，在给定微调与推理资源预算下，降低精度并增加基础模型参数数量是有益的。这凸显了QLoRA效率收益的重要性。由于在我们的4位微调实验中，没有观察到相对全参微调的性能退化，这引出了一个问题：QLoRA微调中性能与精度的权衡究竟位于何处？我们将其留给未来工作探索。

接下来，我们研究在学术研究硬件上无法用完整16位微调探索的规模上的指令微调。

> 编者注：本节作者的总结须与两类对照的实际规模和§8一起读。“给定资源预算”也不是所有硬件、所有任务上总应选更大低精度模型的定理。本页的核心翻译在此结束§4，不延伸为§5–7完整译文。

### B4. 原文§8：局限与讨论（完整译文）

我们已提供证据，说明QLoRA能够用4位基础模型和低秩适配器复现16位全参微调的性能。**尽管有这些证据，我们并未证明QLoRA在33B和65B规模上能达到完整16位微调的性能。** 由于资源成本巨大，我们将这项研究留给未来工作。

另一项限制是指令微调模型的评估。我们提供了MMLU、Vicuna基准和OA基准上的评估，但没有在BigBench、RAFT、HELM等其他基准上评估，因此不能确保我们的结论能推广到这些基准。另一方面，我们对MMLU开展了相当广泛的研究，也开发了新的聊天机器人评估方法。

从现有证据看，这些基准上的性能很可能取决于微调数据与基准数据有多相似。例如，FLAN v2与MMLU相似，却不同于聊天机器人基准；Chip2数据集则相反，两种模型在MMLU与Vicuna上的得分也相应变化。这说明，我们不仅需要更好的基准和评估，还必须谨慎思考到底在评估什么：想让模型擅长课堂中的高中与大学知识，还是擅长聊天对话？抑或别的能力？因为使用现成基准评估总比创建新基准容易，某些基准可能把整个研究社区引向特定方向。作为一个社区，我们应确保基准测量的是我们真正关心的东西。

虽然我们对一般聊天能力作了详细评估，但另一项限制是对Guanaco只进行了有限的负责任AI评估。表8比较了Guanaco-65B与其他模型生成带社会偏见token序列的可能性。我们看到Guanaco-65B的平均得分显著低于其他未经微调的预训练模型。因此，在OASST1上微调似乎减少了LLaMA基础模型的偏见。这些结果令人鼓舞，但尚不清楚Guanaco在其他类型的偏见评估中是否也表现良好。对Guanaco及类似聊天模型的进一步偏见分析被留给未来工作。

还有一项限制是，我们没有评估其他位精度，例如3位基础模型，也没有评估其他适配器方法。除了LoRA，还有许多已被证明有效的参数高效微调（PEFT）方法，但尚不清楚它们能否扩展到大模型。我们使用LoRA，是因为已有许多结果证明了其稳健性；然而其他适配器可能产生更好的性能。由于量化后的微调似乎能恢复量化损失的大部分信息，这也许允许更激进的量化。例如，对基础模型作3位GPTQ量化再加LoRA，微调后也可能达到16位全参微调的性能。

> 编者注：最后一句是作者提出的研究可能性，不是v1已经验证的3位结果。这里对表8的提及保留原文，但不把单一偏见测试提升为“模型安全”证明；表8位于非本次核心的相关上下文，本页不扩展复刻。§8原文“colleague knowledge”按上下文译为大学知识，属于已标明的文字整理。

> **编者图解 · §8**　见到「达到同样性能」，先想象一张需要三条证据的表：同一规模、同一训练对象、同一评价。只要换了其中一项，就得重新找对照。

<form class="rag-reel" id="claim-limit" tabindex="-1" aria-labelledby="claim-limit-title">
<div class="rag-toolbar">
<strong id="claim-limit-title">编者图解 · 哪道问题真的有对照？</strong>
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
<figure class="diagram" id="claim-limit-full" title="编者图解 · 把结论留在有对照的位置"><img src="assets/papers/claim-limit.svg" width="468" height="404" alt="小模型有全参对照，大模型有适配器对照。换成 33B、65B 的全参问题，或换成另一项能力，必须另找证据。" /></figure>
<p><strong>把结论留在有对照的位置</strong>小模型有全参对照，大模型有适配器对照。换成 33B、65B 的全参问题，或换成另一项能力，必须另找证据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="claim-limit-1" title="1 / 4　小规模有全参一行"><img src="assets/papers/claim-limit-1.svg" width="468" height="404" alt="取表 3 的 T5-3B，既有全参复现，也有 NF4 加 DQ 的适配器结果。两端可对照。" /></figure>
<p><strong>小规模有全参一行</strong>取表 3 的 T5-3B，既有全参复现，也有 NF4 加 DQ 的适配器结果。两端可对照。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="claim-limit-2" title="2 / 4　移到大规模的适配器实验"><img src="assets/papers/claim-limit-2.svg" width="468" height="404" alt="表 4 给 33B 和 65B 提供两种底座下的适配器结果。两端仍相连，但左端的训练对象变了。" /></figure>
<p><strong>移到大规模的适配器实验</strong>表 4 给 33B 和 65B 提供两种底座下的适配器结果。两端仍相连，但左端的训练对象变了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="claim-limit-3" title="3 / 4　追问大模型全参微调"><img src="assets/papers/claim-limit-3.svg" width="468" height="404" alt="把左端换回全参，表 4 没有这两格。旧的连接不能跨过中间的空缺。" /></figure>
<p><strong>追问大模型全参微调</strong>把左端换回全参，表 4 没有这两格。旧的连接不能跨过中间的空缺。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="claim-limit-4" title="4 / 4　再把问题换成别的能力"><img src="assets/papers/claim-limit-4.svg" width="468" height="404" alt="MMLU、对话和社会偏见不是同一把尺。换了评测，原来的同分不能填入新的空格。" /></figure>
<p><strong>再把问题换成别的能力</strong>MMLU、对话和社会偏见不是同一把尺。换了评测，原来的同分不能填入新的空格。</p>
</div>
</div>
</form>

> **编者校读**　§8 指向物理第 15 页表 8。该表考察 CrowS，分数越低表示生成偏见序列的可能性越低；平均行 LLaMA-65B 为 66.6，Guanaco-65B 为 43.5。它不能代表所有偏见、所有人群或聊天安全，更不能当作另一套 MMLU。FLAN v2 与 Chip2 的例子也提醒我们，题型接近训练数据可能影响结果。

### B5. 附录E选读：固定NF4码表

以下是原文附录E给出的全部16个代表值。按索引拆为两组仅为窄屏阅读；索引由本页添加，不表示硬件打包顺序的额外保证。

| 序号 | 代表值 | 序号 | 代表值 |
| ---: | ---: | ---: | ---: |
| 0 | -1.0 | 8 | 0.07958029955625534 |
| 1 | -0.6961928009986877 | 9 | 0.16093020141124725 |
| 2 | -0.5250730514526367 | 10 | 0.24611230194568634 |
| 3 | -0.39491748809814453 | 11 | 0.33791524171829224 |
| 4 | -0.28444138169288635 | 12 | 0.44070982933044434 |
| 5 | -0.18477343022823334 | 13 | 0.5626170039176941 |
| 6 | -0.09105003625154495 | 14 | 0.7229568362236023 |
| 7 | 0.0 | 15 | 1.0 |

**编者辨析**：16个码值中含一个精确零，正负代表值不严格对称。它们是归一化码本值，恢复一个具体权重还需要该块尺度；单独知道4位索引并不知道权重数值。

> **编者图解 · 附录 E**　同一张查找表，两个块都拿出第 8 号。只凭这四位，能还原出相同的数吗？以下按表中从 0 起算的顺序演示，暂不做 BF16 舍入。

<form class="rag-reel" id="zero-slot" tabindex="-1" aria-labelledby="zero-slot-title">
<div class="rag-toolbar">
<strong id="zero-slot-title">编者图解 · 同一个索引，两个恢复值</strong>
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
<figure class="diagram" id="zero-slot-full" title="编者图解 · 索引只决定比例"><img src="assets/papers/zero-slot.svg" width="468" height="404" alt="第 8 号代表约 0.07958。块尺度为 2 与 10 时，恢复值分别约为 0.15916 和 0.79580。只有第 7 号在两块里都恢复为零。" /></figure>
<p><strong>索引只决定比例</strong>第 8 号代表约 0.07958。块尺度为 2 与 10 时，恢复值分别约为 0.15916 和 0.79580。只有第 7 号在两块里都恢复为零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-slot-1" title="1 / 4　先看相邻的三个位置"><img src="assets/papers/zero-slot-1.svg" width="468" height="404" alt="第 6、7、8 号分别约为 −0.09105、0、0.07958。零的位置固定，左右间距不相等。" /></figure>
<p><strong>先看相邻的三个位置</strong>第 6、7、8 号分别约为 −0.09105、0、0.07958。零的位置固定，左右间距不相等。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-slot-2" title="2 / 4　拿出第 8 号给第一块"><img src="assets/papers/zero-slot-2.svg" width="468" height="404" alt="乘上第一块尺度 2，恢复约 0.15916。横向条长表示恢复值，不是索引大小。" /></figure>
<p><strong>拿出第 8 号给第一块</strong>乘上第一块尺度 2，恢复约 0.15916。横向条长表示恢复值，不是索引大小。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-slot-3" title="3 / 4　同一个码交给第二块"><img src="assets/papers/zero-slot-3.svg" width="468" height="404" alt="第二块尺度变成 10，恢复约 0.79580。条长正好变为原来的五倍。" /></figure>
<p><strong>同一个码交给第二块</strong>第二块尺度变成 10，恢复约 0.79580。条长正好变为原来的五倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-slot-4" title="4 / 4　两块都改取第 7 号"><img src="assets/papers/zero-slot-4.svg" width="468" height="404" alt="两根条都退到零。尺度仍不同，但有限尺度乘精确零，结果都是零。" /></figure>
<p><strong>两块都改取第 7 号</strong>两根条都退到零。尺度仍不同，但有限尺度乘精确零，结果都是零。</p>
</div>
</div>
</form>

### B6. 附录G选读：内存占用（完整选段译文）

**图6图注译文**：不同LLaMA模型的内存占用拆分。输入梯度大小按batch size 1、序列长度512计算，并且只估计适配器与基础模型权重相关部分，不含attention。柱状图上的数字是总占用中各组成项的MB数。一些模型虽不能完全装进特定GPU，分页优化器可以提供足够空间使模型装入。

**附录G正文译文**：不同LLaMA基础模型进行QLoRA训练时的内存占用见图6。可以看到33B模型无法完全装进24 GB，因此需要分页优化器来训练。图中同样采用batch size 1、序列长度512以及梯度检查点。这意味着，如果使用更大的batch，或者处理长序列，激活梯度可能消耗相当多的内存。

**编者读图记录**：图例区分输入梯度、优化器、权重梯度、适配器和基础模型；图中总量标注分别为7B的6.9 GB、13B的11.3 GB、33B的24.7 GB、65B的45.0 GB。它不是任意序列长度的显存保证。图注的“no attention”限定估计范围，不能据此宣称完整训练峰值已全部计入。第26页基础模型7B条形标为5,046 MB，与§2正文5,048 MB略有差异，本页保留来源差别，不用它们拼成精确统一账本。

> **编者图解 · 图 6**　原图四根柱子都到 100%，每一根的分母却不同。把横轴换成 GB，再画一条 24 GB 的线，哪一档从线内走到了线外？

<form class="rag-reel" id="footprint" tabindex="-1" aria-labelledby="footprint-title">
<div class="rag-toolbar">
<strong id="footprint-title">编者图解 · 同为百分之百，能否放进同一张卡？</strong>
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
<figure class="diagram" id="footprint-full" title="编者图解 · 从占比切到绝对容量"><img src="assets/papers/footprint.svg" width="468" height="404" alt="按图 6 的总量标签画在同一根 GB 尺上。33B 的 24.7 超过 24，65B 的 45.0 低于 48。都不是完整训练峰值的保证。" /></figure>
<p><strong>从占比切到绝对容量</strong>按图 6 的总量标签画在同一根 GB 尺上。33B 的 24.7 超过 24，65B 的 45.0 低于 48。都不是完整训练峰值的保证。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="footprint-1" title="1 / 4　每根先各自归一"><img src="assets/papers/footprint-1.svg" width="468" height="404" alt="四个模型各自的全部估算占用都是 100%。条长相同，只说明各自归一，不能据此比较绝对容量。" /></figure>
<p><strong>每根先各自归一</strong>四个模型各自的全部估算占用都是 100%。条长相同，只说明各自归一，不能据此比较绝对容量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="footprint-2" title="2 / 4　把分母换回 GB"><img src="assets/papers/footprint-2.svg" width="468" height="404" alt="共用一条 0 到 48 GB 的刻度。总量依次为 6.9、11.3、24.7、45.0，长度不再相等。" /></figure>
<p><strong>把分母换回 GB</strong>共用一条 0 到 48 GB 的刻度。总量依次为 6.9、11.3、24.7、45.0，长度不再相等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="footprint-3" title="3 / 4　先画 24 GB 容量线"><img src="assets/papers/footprint-3.svg" width="468" height="404" alt="33B 已经多出约 0.7 GB，65B 也越线。这里仅对照标签数，不是说搬走 0.7 GB 就能安全运行。" /></figure>
<p><strong>先画 24 GB 容量线</strong>33B 已经多出约 0.7 GB，65B 也越线。这里仅对照标签数，不是说搬走 0.7 GB 就能安全运行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="footprint-4" title="4 / 4　把线移到 48 GB"><img src="assets/papers/footprint-4.svg" width="468" height="404" alt="65B 的标注量距这条线还有 3 GB。输入梯度估计未含注意力，更长样本或更大批量仍可能改变结果。" /></figure>
<p><strong>把线移到 48 GB</strong>65B 的标注量距这条线还有 3 GB。输入梯度估计未含注意力，更长样本或更大批量仍可能改变结果。</p>
</div>
</div>
</form>

<details>
<summary>编者读图：想复查原图柱内的 MB 数字，先看哪几组？</summary>

按 7B、13B、33B、65B 的顺序，蓝色底座区的标数为 5,046、8,476、19,302、37,074；绿色优化器区为 1,152、1,800、3,510、5,760；另有红字 288、450、877.5、1,440。单位都是 MB。图例还有权重梯度与输入梯度，不应只把这三串标数相加去冒充整根柱。特别是 7B 的适配器配置不能由 §2 的 26 MB 直接替换。

</details>

### B7. 覆盖与未读边界

| 找这个问题 | 论文位置与处理 | PDF 物理页 |
| --- | --- | --- |
| 条件目标与可达改法 | LoRA §2；自主精读 A1 | 2–3 |
| 因子、缩放、合并与资源 | LoRA §§4.1–4.2，脚注 2–5；A1–A3、A5–A6 | 4–5 |
| 预算、宽度与方向重合 | LoRA §§7.1–7.2，表 5–6、图 3–4、脚注 6–7；A3–A4 | 10–11；图 4 在 12 |
| 底座、适配器与内存 | QLoRA §2，全部正文、式 (1)–(3)、图 1 图注中译 | 3–4 |
| 四位存储、双重量化与分页 | QLoRA §3，全部正文、式 (4)–(6)、原注 3 中译 | 4–5 |
| 全参和适配器两类比较 | QLoRA §4，全部正文、图 2–3 图注、表 2–4 完整中译 | 5–7；表 4 在 8 |
| 未建立哪些结论 | QLoRA §8，五段完整中译 | 15–16 |
| 查代表值、读内存估计 | QLoRA 附录 E 全 16 项、G 正文与图 6 图注选读中译 | 24、26 |

<details>
<summary>合上原表：65B 和 16 位「打平」，至少要补哪三句话？</summary>

先报训练对象：表 4 的对照是 BF16 底座上的 LoRA，不是 16 位全参。再报数据与指标：Alpaca 微调、5-shot MMLU、两项都是 61.8%。最后报边界：换成 FLAN v2 两格已不相等；§8 没有建立 33B、65B 与全参等效，也没有由 MMLU 证明聊天和安全表现。

</details>

## 来源记录与课程边界

**论文署名与固定来源**：Edward J. Hu、Yelong Shen、Phillip Wallis、Zeyuan Allen-Zhu、Yuanzhi Li、Shean Wang、Lu Wang、Weizhu Chen，*LoRA: Low-Rank Adaptation of Large Language Models*，[arXiv:2106.09685v2](https://arxiv.org/abs/2106.09685v2)，2021-10-16；[固定PDF](https://arxiv.org/pdf/2106.09685v2)。首位作者按 arXiv 署名，PDF 首页写作 Edward Hu；前两位等贡献。

**权利边界**：固定版本元数据链接至[arXiv非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，未确认授予公众全文翻译/改编权。A部分是独立问题组织、推导和有限事实分析，不是连续转述原文，也不复制论文图片或整表。代码许可证不替代文章授权。没有完整精读§5各实验、§7.3或附录D/H；实际读到的§5引入、§5.1开头及核心脚注只作上下文，未扩称全文阅读。

两篇均为本专题的编者拓展选读，不是新增官方必读或作业。QLoRA 的题名、摘要、§1 和表 8 仅作上下文；§§5–7、§9 及附录 A–D、F 不列为完整精读。声明的范围不包括训练、吞吐、显存、聊天或安全结果复现。两篇均可从[公共资料](#/c/stanford-cs336-2026)回查。

### B0. 署名、许可、版本和改动说明

**原作者**：Tim Dettmers、Artidoro Pagnoni、Ari Holtzman、Luke Zettlemoyer；前两位等贡献。**原题**：*QLoRA: Efficient Finetuning of Quantized LLMs*。**固定版本**：[arXiv:2305.14314v1](https://arxiv.org/abs/2305.14314v1)，2023-05-23；[固定PDF](https://arxiv.org/pdf/2305.14314v1)。

该固定版本按[Creative Commons Attribution 4.0 International（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)发布；[许可全文与免责条款](https://creativecommons.org/licenses/by/4.0/legalcode)。B部分译文及其翻译改动亦按CC BY 4.0提供。原作与译文按现状提供，不作准确性或适用性保证。

**范围**：原文§2、§3、§4、§8全部正文、式(1)–(6)，§4表2–4和相关图注；另附附录E、G的选读。§4表4实际浮动至第8页，不能因核心页标为5–7而漏掉。本文不是26页全文翻译，也不把编者核心范围称作课程官方全文必读。

**改动说明**：由本课程编者译为中文；长公式分行，表3按模型转置、表4按模型/数据集转置，数值和缺失项保留；图1–3仅译图注并给出文字阅读提示，不复制原图；原文编号保留。所有额外纠错、限制和解释均标为“编者注”，不冒充作者原话。原文引用编号如[28]保留为原论文参考文献编号，完整书目请见固定PDF；不表示本页重新阅读过每一篇被引论文。译文中的“我们”指原作者。

**非官方与第三方边界**：这不是作者、华盛顿大学或Stanford认可的官方译本。CC许可只涵盖许可人有权许可的材料，不自动覆盖LLaMA权重、第三方数据集、商标、服务、第三方图像或被引作品。本页未镜像这些材料，也未下载模型或执行训练。

**补充修改说明**：保留以上译文的原有改动与署名。另加中文问题引导、编者校读及自绘分步图，按原段落就近插入；图 6 同样只译图注并自拟读图示意。保留表 4 印刷均值，在译表外单列等权复算；补明式 (6) 左右的位宽记法、式 (5) 的局部梯度以及图表的可比条件。不重画或嵌入原论文截图，编者例子不代表论文实测。
