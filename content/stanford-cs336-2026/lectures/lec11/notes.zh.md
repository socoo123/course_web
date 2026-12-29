---
title: "缩放实验：把同一个终点比两遍"
source: "Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · L11 Scaling Laws"
video: "Stanford Online · vTfEyOyzV9E · 77:03"
license: 训练账本、反例、推导与分步图为编者自拟；课件、文献及其实验结果归各自作者。
status: 课堂时间据字幕定位，未核音。除明确指向课件或论文的数值外，以下为可手算的假设场景，并非训练实测。
---

# 缩放实验：把同一个终点比两遍

**预算刚够训练 4 亿个词元。能不能只跑一次，就交出训练到 1 亿、2 亿、4 亿时的三份最终成绩？**

有人交了一张表。第二行写着：读了 2 亿个词元，验证损失 2.080。你手里另一次训练也读了 2 亿，损失只有 2.000。两次用的模型一样，连数据顺序都一样。差出来的 0.080，是随机波动，还是有人把**途中的成绩**写成了**到站的成绩**？

先不拟合任何曲线。我们只追踪这一份实验账本。模型有 2,000 万个非嵌入参数，每次用 1 万个词元更新一次。为了少写零，下文用 **M 表示一百万**：模型记作 20M，三个终点记作 100M、200M、400M。损失都在同一份隔离的验证集上按词元算，越低越好。

## 1. 训练走了一样远，为什么不是同一个模型状态？

学习率决定一次更新沿着选定方向走多大的步子。先试最简单的余弦安排：从峰值出发，弯着降到零。短任务在 200M 结束，长任务在 400M 结束。

**先猜：读到 100M 的时候，两条路已经分开了吗？**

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

<form class="rag-reel" id="horizon" tabindex="-1" aria-labelledby="horizon-title">
<div class="rag-toolbar">
<strong id="horizon-title">把两条余弦曲线放在同一个时钟上</strong>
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
<figure class="diagram" id="horizon-full" title="同一时刻，不同进度"><img src="assets/diagrams/horizon.svg" width="496" height="398" alt="短任务在 200M 降到零，长任务在 200M 还有峰值的一半，到 400M 才降到零。" /></figure>
<p><strong>在 200M 画一条竖线</strong>横轴是已经读过的词元数，纵轴是还剩几成学习率。短任务已经收尾，长任务只是走到半程。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="horizon-1" title="1 / 4　短任务走到一半"><img src="assets/diagrams/horizon-1.svg" width="496" height="398" alt="蓝线从峰值走到 100M 的一半高度。" /></figure>
<p><strong>先读蓝线</strong>预定 200M 结束。100M 是中点，此时学习率已经降到峰值的 50%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="horizon-2" title="2 / 4　长任务才走四分之一"><img src="assets/diagrams/horizon-2.svg" width="496" height="398" alt="同在 100M，绿色点在 85.4%，蓝色点在 50%。" /></figure>
<p><strong>保持竖线不动</strong>从同一个起点，改成 400M 才结束。绿色点还在 85.4% 附近。两边连到达 100M 的过程都不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="horizon-3" title="3 / 4　再走到 200M"><img src="assets/diagrams/horizon-3.svg" width="496" height="398" alt="蓝线在 200M 归零，绿点只降到 50%。" /></figure>
<p><strong>表里的差别在这里</strong>蓝线已经降到底，绿线还剩一半。在绿点测一次损失，不能替代蓝点的终局评估。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="horizon-4" title="4 / 4　把长任务跑完"><img src="assets/diagrams/horizon-4.svg" width="496" height="398" alt="两线各到自己的终点，200M 处两点由虚线隔开。" /></figure>
<p><strong>不能从蓝点拼接出绿线</strong>到 400M，绿线也降到零了。两条曲线都有终点，但 200M 前那段绿色历史，不能用蓝色历史代替。</p>
</div>
</div>
</form>

这正是两行成绩可能不一致的原因。自拟账本里，2.080 来自长任务半途，2.000 来自短任务的终点。两者各自都有用。前者回答“照这条长计划，现在表现如何”，后者回答“要是只给 200M，按短计划训完能到哪里”。**不能把两者的差都算成多给数据的收益。** 也不能只凭这两个数就断定差值完全由学习率造成。

<details><summary>手算 50% 和 85.4%，再添一个非零的末值</summary>

暂时忽略预热。记已读词元为 $t$，计划终点为 $H$。固定批量后，用词元数或用更新步数算进度，比例相同。令 $q$ 为最低学习率占峰值的比例，$0\le t\le H$，则一条余弦计划可以写作

$$
\frac{\eta(t;H)}{\eta_{\max}}=q+(1-q)\frac{1+\cos(\pi t/H)}2.
$$

图中 $q=0$。代入 $t/H=1/2$ 得 0.5；换成 $1/4$ 得 $(1+\sqrt{2}/2)/2\approx0.853553$。若 $q=0.1$，两者变成 0.55 和约 0.8682。加上固定长度的预热，应从峰值处重新计算剩余段的进度。只要周期取决于终点，共享整段历史的问题就还在。

</details>

[译稿 09:59–11:09：四百万条序列的终点不能直接接到八百万](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=cosine) · [课程资料 §1：换成只在末段降速，曲线可以怎样选](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=cool-shape)

## 2. 想重用前半程，存档该留在哪一步？

把长下坡推迟。先用固定的 10M 词元慢慢提速，此后保持同一学习率，到各自任务最后一成才降到零。这个安排叫**预热、稳定、衰减**（WSD）。一成指下坡持续多久，降到零才是下坡终点的高度。这两个数都能另选。

先选一个存档位置：已经训完的 100M，还是还没开始收尾的 90M？

<form class="rag-reel" id="wsd-branching" tabindex="-1" aria-labelledby="wsd-branching-title">
<div class="rag-toolbar">
<strong id="wsd-branching-title">三个终点，哪些路只需走一次？</strong>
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
<figure class="diagram" id="wsd-branching-full" title="同一条主干，三段收尾"><img src="assets/wsd-branching.svg" width="496" height="398" alt="一条包含预热的主干延至 360M，分别从 90M、180M、360M 衰减到 100M、200M、400M。共享成本 430M，分开 700M。" /></figure>
<p><strong>从蓝色平台分路</strong>上面看学习率，下面按实际付费的词元数记账。绿线是各自的下坡，不能拿一个坡底接成下一段平台。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wsd-branching-1" title="1 / 5　预热后到 90M"><img src="assets/diagrams/wsd-branching-1.svg" width="496" height="398" alt="蓝线先用 10M 预热，再水平走到 90M，累计 90M。" /></figure>
<p><strong>存一份还没降速的状态</strong>第一个任务只剩 10M。先保存完整状态，不要用之后的低学习率覆盖这份存档。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wsd-branching-2" title="2 / 5　分出 10M"><img src="assets/diagrams/wsd-branching-2.svg" width="496" height="398" alt="第一条绿线从 90M 降到 100M，累计付费 100M。" /></figure>
<p><strong>第一份最终成绩</strong>从 90M 沿绿线降到 100M。读出成绩后把这支放下；下一次从蓝点出发。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wsd-branching-3" title="3 / 5　再分出 20M"><img src="assets/diagrams/wsd-branching-3.svg" width="496" height="398" alt="蓝线续至 180M，第二条绿线终点为 200M，累计 210M。" /></figure>
<p><strong>回到 90M，沿平台前进</strong>主干多走 90M，来到 180M。再降 20M，得到第二份成绩。总账是 180 加 10 加 20。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wsd-branching-4" title="4 / 5　最后分出 40M"><img src="assets/diagrams/wsd-branching-4.svg" width="496" height="398" alt="完整主干 360M，三个绿色收尾各为 10M、20M、40M，共 430M。" /></figure>
<p><strong>不是从 200M 的坡底出发</strong>从 180M 的存档沿平台走到 360M，才开始最后的 40M。主干的总长度已经包含预热。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="wsd-branching-5" title="5 / 5　与三次重跑对账"><img src="assets/diagrams/wsd-branching-5.svg" width="496" height="398" alt="分开训练 700M，共用前缀后 430M，差额 270M。400M 的预算线在 430M 左边。" /></figure>
<p><strong>400M 的预算还是不够</strong>分开要 700M，重用后要 430M。省下 270M，但比只走最长那条路多了两条短分支，仍要再付 30M。</p>
</div>
</div>
</form>

**答案是 90M。** 一份检查点不只是模型权重，还得能恢复动量等优化器状态、已读到的数据位置、学习率计数和会影响后续计算的随机状态。要共用，就得让两条任务在分岔之前的规则和实际历史相同。连预热都按各自总长度的 10% 来定，起点附近就分了家。

账本给了两个不同的答案：

- 相比从头跑三次，少做 270M 的训练，约省 **38.6%**。这是处理量，没算保存、恢复、验证和调参，也不是两种调度质量相同的证明。
- 相比只跑最长的一次，要**多走 30M**。如果 400M 是硬上限，三份都要按原约定收尾就办不到。可以只报最长那份最终成绩，把前两份标作中途观测；或明确改变预算和方案。别悄悄省掉两段下坡。

<details><summary>支出为什么有时接近一半，有时完全不是？</summary>

同一模型、固定批量和每步成本，各终点从小到大是 $H_i$，收尾长度是 $d_i$。预热加平台阶段必须完全可复用，每个分支都从未衰减的状态开始。只求这些终点，不额外延长主干，则

$$
C_{\rm separate}=\sum_i H_i,\qquad
C_{\rm share}=\max_i(H_i-d_i)+\sum_i d_i.
$$

这里按处理量计价。三档独立计算共 70,000 步；共享后是 36,000 步主干加 1,000、2,000 和 4,000 步，合计 43,000 步。若还要一份未经衰减的 400M 主干，需再付 40M，总账变为 470M。

等间隔终点 $H_i=iH$ 从头重跑要 $Hk(k+1)/2$。若每次收尾都是固定占比，光把所有收尾加起来就仍有平方项；若每次收尾是固定步数，情况才不同。另一种网格每次翻倍，从头重跑也已小于最长一次的两倍。不能脱离网格和收尾规则宣称开销必从平方变线性。

</details>

[译稿 11:09–14:06：平台、回退和末段追赶](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=wsd) · [资料 §2：用论文中 124M 模型的真实步数重算](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=cool-budget)

### 省下来的计算，也省掉了多少独立证据？

前面只有一个随机起点。现在出两份 430M 的钱，独立做青、橙两轮。**从 200M 再加到 400M，损失能下降多少？** 先想想，能不能从六个数里挑一高一低直接相减。

<form class="rag-reel" id="paired-runs" tabindex="-1" aria-labelledby="paired-runs-title">
<div class="rag-toolbar">
<strong id="paired-runs-title">同一棵树上的成绩，先在树内相减</strong>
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
<figure class="diagram" id="paired-runs-full" title="两轮训练，六个结果"><img src="assets/diagrams/paired-runs.svg" width="496" height="398" alt="青色一轮的三项损失为 2.110、2.000、1.950；橙色为 2.150、2.040、2.030。两行独立，各行共用前缀。" /></figure>
<p><strong>每行有自己的共同历史</strong>三列各自都完成了收尾。现在只比较后两列。每行内部可以配对，两行之间才换了随机起点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paired-runs-1" title="1 / 4　第一条主干"><img src="assets/diagrams/paired-runs-1.svg" width="496" height="398" alt="青色根连到同一行的三个终点。后两项为 2.000 和 1.950。" /></figure>
<p><strong>三个数不是三次重复</strong>三处都用了青色起点、早期批次和动量。它们测的是三个不同终点，共享早期的好运或坏运气。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paired-runs-2" title="2 / 4　第二次重新开始"><img src="assets/diagrams/paired-runs-2.svg" width="496" height="398" alt="第二棵树出现。跨行从 2.040 到 1.950 的虚线代表差 0.090 的错配。" /></figure>
<p><strong>换一个独立起点</strong>橙色一行从头训练，分支规则保持不变。拿橙色 2.040 减青色 1.950，会把起点差异也算进去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paired-runs-3" title="3 / 4　只比同一行"><img src="assets/diagrams/paired-runs-3.svg" width="496" height="398" alt="两行的后两列各自成对，差为 0.050 和 0.010。" /></figure>
<p><strong>两次各降了多少？</strong>青色 2.000 减 1.950，下降 0.050。橙色 2.040 减 2.030，只降了 0.010。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paired-runs-4" title="4 / 4　把两次差值等权平均"><img src="assets/diagrams/paired-runs-4.svg" width="496" height="398" alt="差值 0.010 与 0.050 放在同一条刻度上，中点为 0.030。" /></figure>
<p><strong>描述两棵树，不夸大把握</strong>两次下降量的均值是 0.030。结果本身的分散就值得报告。这里没有六次独立的改善实验。</p>
</div>
</div>
</form>

同一前缀带来的相关性不全是坏事。要比两种收尾，就可以把起跑时的偶然差别配掉。反过来，如果做留出评估时把同一主干的分支随机拆到两边，就高估了自己面对新训练的把握。应按训练家族分组，[把组内配对和组间不确定性分开](#/c/stanford-cs336-2026/lec/ext12?v=notes)。

## 3. 最佳学习率每次都变，真的非重调不可吗？

现在扩大搜索，另花预算在三个规模上试三档学习率。数据与模型同步翻倍，仍用刚才的终点规则。数值是为了辨别选择误差而设的；中间那格沿用青色训练到 200M 的 2.000。三列把学习率写成 **0.0001 的倍数**，不是拿 1、3、10 当真实步长。

先订一条验收线：在这一行里，损失比见到的最低值多不超过 **0.005** 都值得保留。你只看第一名，和按这条线选，会得出相同的结论吗？

<form class="rag-reel" id="grid-valley" tabindex="-1" aria-labelledby="grid-valley-title">
<div class="rag-toolbar">
<strong id="grid-valley-title">同一张网格，两种“最佳”</strong>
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
<figure class="diagram" id="grid-valley-full" title="三行共同能用的是哪一列？"><img src="assets/diagrams/grid-valley.svg" width="496" height="398" alt="原候选 1、3、10 中的最低点依次为 10、3、1，三行却都能接受 3。" /></figure>
<p><strong>圈出近优，而不只圈冠军</strong>行标签是模型量和词元量，单位都是 M。框住行最小，淡绿色也在可接受范围。先看原来三列，播放到最后再补一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grid-valley-1" title="1 / 5　从小模型开始"><img src="assets/diagrams/grid-valley-1.svg" width="496" height="398" alt="第一行三档为 2.140、2.112、2.110，框住 10 这一列。" /></figure>
<p><strong>第一名在边上</strong>小模型 10M 读 100M 个词元。10 这一列以 2.110 胜出，但往右已经没有测点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grid-valley-2" title="2 / 5　模型和数据都加倍"><img src="assets/diagrams/grid-valley-2.svg" width="496" height="398" alt="第二行是 2.004、2.000、2.030，框住 3 这一列。" /></figure>
<p><strong>最低点换到中间</strong>模型 20M、数据 200M。最低为 2.000。和上一行的最低点相比，学习率从 0.001 移到了 0.0003。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grid-valley-3" title="3 / 5　再加倍一次"><img src="assets/diagrams/grid-valley-3.svg" width="496" height="398" alt="第三行是 1.930、1.934、1.980，框住 1 这一列。" /></figure>
<p><strong>第一名又到了边上</strong>模型 40M、数据 400M，最低点来到已测三档的最左侧。连起三个框，看着像每次都得减小学习率。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grid-valley-4" title="4 / 5　把可接受的都留下"><img src="assets/diagrams/grid-valley-4.svg" width="496" height="398" alt="淡绿色覆盖三行近优格，中间的 3 从上到下全部留下。" /></figure>
<p><strong>其实一直可以选 3</strong>三行用 3 时，分别只多了 0.002、0、0.004。它们全都没超过事先规定的 0.005。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="grid-valley-5" title="5 / 5　向左多试一格"><img src="assets/diagrams/grid-valley-5.svg" width="496" height="398" alt="第三行增加 0.5 这档，新的最低值为 1.921，第三行的 1 和 3 都退出可接受集合。" /></figure>
<p><strong>原先的可行区也会变</strong>只给第三行加一档 0.5，测到 1.921。现在用 3 要多付 0.013。原先那个“都可以”的说法受网格范围限制。</p>
</div>
</div>
</form>

**有个冠军在移动，不等于原来那一档已经不能用；三行能共用一档，也不等于已经消除了漂移。** 网格把连续的位置变成少数几个选择。最优点碰到边界，先向外补测。几个点挤得很近，先看重复训练的波动，再决定是否值得为它们分别拟合。

<details><summary>0.005 和课件里的 0.25% 是同一个规定吗？</summary>

不是。这里取绝对容差 $\delta=0.005$。若 $G$ 是试过的网格，$L(h)$ 是候选配置 h 对应的终点损失，保留的是

$$
\mathcal H_\delta=\{h\in G:L(h)\leq \min_{u\in G}L(u)+\delta\}.
$$

当最低损失是 2.000 时，取最低值的 0.25% 恰好也是 0.005；换成 1.930，取它的 0.25% 是 0.004825，就不同了。这是容差，不是置信区间。近优范围也依赖用什么指标、什么单位。

还要防一种偏差：在同一批带噪声的测量里选最小者，候选越多，越容易选中恰好偏低的数。另用独立起点重复、保留没参加调参的评估数据。别把搜索时的最低读数当成无偏的正式成绩。

</details>

[译稿 17:09–20:02：DeepSeek 的同预算多点问答](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=deep-grid) · [资料 §6：等预算与等候选数为什么会换结论](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-proxy)

### 只沿对角线做实验，会把什么弄混？

刚才三次都让模型和数据一起翻倍。若学习率往下走，你能说清是因为模型更大，还是因为数据更多吗？要分开，就补上两格：只加数据、只加参数。

这次不拿自拟损失拟合。借用[译稿 31:51–33:28 的第 33 页](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p33)最后一行指数，只问它**会作出怎样的相对预测**。用 20M 模型读 200M 词元作为起点，学习率倍率记成 1。

<form class="rag-reel" id="drift-path" tabindex="-1" aria-labelledby="drift-path-title">
<div class="rag-toolbar">
<strong id="drift-path-title">同样多给一倍数据，为什么学习率预测一升一降？</strong>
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
<figure class="diagram" id="drift-path-full" title="把一起放大拆成两步"><img src="assets/diagrams/drift-path.svg" width="496" height="398" alt="左上基准 1，右上只增数据为 1.237，左下只增模型为 0.610，右下两者都增为 0.755。" /></figure>
<p><strong>每个格子写学习率倍率</strong>从左上出发，向右加数据，向下加参数。按同一条经验式，不同方向给出不同答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="drift-path-1" title="1 / 4　钉住基准"><img src="assets/diagrams/drift-path-1.svg" width="496" height="398" alt="20M 参数、200M 词元一格标 1，其余待定。" /></figure>
<p><strong>先别问绝对值</strong>相对比较能消掉公式的常数。这里是同一套调度、语料与参数化下的纸上推算，不是新测量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="drift-path-2" title="2 / 4　只向右"><img src="assets/diagrams/drift-path-2.svg" width="496" height="398" alt="从基准向右的绿色箭头到 1.237。" /></figure>
<p><strong>同一模型读两倍数据</strong>保持 20M 参数，读到 400M。数据量的指数为正，倍率约 1.237。批量的预测也会变大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="drift-path-3" title="3 / 4　只向下"><img src="assets/diagrams/drift-path-3.svg" width="496" height="398" alt="从基准向下的蓝色箭头到 0.610。" /></figure>
<p><strong>同一份数据喂给大模型</strong>回到基准，保持 200M 词元，改为 40M 参数。参数量的指数为负，预测只剩约 0.610 倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="drift-path-4" title="4 / 4　一起加倍"><img src="assets/diagrams/drift-path-4.svg" width="496" height="398" alt="两路汇合到 40M 参数、400M 词元，合成倍率 0.755，低于基准。" /></figure>
<p><strong>减小的作用更强</strong>两个倍率相乘，约为 0.755。只沿对角线看，根本看不出单独增加数据时它反而上升。</p>
</div>
</div>
</form>

<details><summary>复算指数，为什么看计算量也能拟合出一条线？</summary>

写 $N$ 为参数数目，$D$ 为总词元，$B$ 为每次更新的词元数。按该页的 Step Law，$\eta\propto N^{-0.713}D^{0.307}$，$B\propto D^{0.571}$。因此只加倍 D，学习率乘 $2^{0.307}\approx1.237$，批量乘 $2^{0.571}\approx1.486$。只加倍 N，学习率乘 $2^{-0.713}\approx0.610$，批量预测不动。一起翻倍则学习率乘 $2^{-0.406}\approx0.755$。

若稠密模型主干计算近似 $C\propto ND$，又一直沿 $D=10N$ 采样，就有 $N,D\propto C^{1/2}$。在**这条路径上**，同一组关系可以写成 $\eta\propto C^{-0.203}$ 和 $B\propto C^{0.2855}$。离开这条路就不等价。按损失、按计算、按数据作预测都可能有用，不表示它们找到了同一个唯一原因。

</details>

这些系数不是我们账本里的实测规律。[译稿 35:20–39:22](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=step-trend)特意保留了学习率随数据量上升的争议；换成 WSD 或换语料，方向和系数都要重查。有两种办法：像早期 DeepSeek 那样**估计漂移**，或像 MiniCPM 那样先改参数化，**尽量压小漂移**。后者也没替你选好批量。

## 4. 同一个权重衰减数，跑得久会不会拉得更狠？

把别的更新先关掉，只看解耦权重衰减。每一步都把一个数缩小一点，步子越大，缩得越多。取学习率 0.0003，衰减系数 0.1，原来是 1，每一步之后变成上一步的 0.99997 倍。

下面只模拟恒定学习率，不把预热和末段混进来。**同样读 400M 词元，把每批从一万改成两万，最后还剩得一样多吗？**

<form class="rag-reel" id="decay-clock" tabindex="-1" aria-labelledby="decay-clock-title">
<div class="rag-toolbar">
<strong id="decay-clock-title">数的是更新次数，不是读过多少词元</strong>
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
<figure class="diagram" id="decay-clock-full" title="一根长度为 1 的条，逐步缩短"><img src="assets/diagrams/decay-clock.svg" width="496" height="398" alt="100M、200M、400M 按每批一万更新后余量约 74.1%、54.9%、30.1%，最后 400M 换两万每批为 54.9%。" /></figure>
<p><strong>盯住最后两行</strong>每次收缩比例相同。末两行读过一样多的数据，短条却只剩三成，长条还剩一半多。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="decay-clock-1" title="1 / 4　第一次一万步"><img src="assets/diagrams/decay-clock-1.svg" width="496" height="398" alt="点亮一万步，第一根条约余 74.1%。" /></figure>
<p><strong>收缩很小，累计不小</strong>100M 除以一万，是一万次更新。把 0.99997 连乘一万次，约剩 74.1%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="decay-clock-2" title="2 / 4　再来一万步"><img src="assets/diagrams/decay-clock-2.svg" width="496" height="398" alt="第二行两万步，余量约 54.9%。" /></figure>
<p><strong>不是再减 25.9 个百分点</strong>前一段剩下的数再乘约 0.741。读到 200M 时，约剩 54.9%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="decay-clock-3" title="3 / 4　走满原来的长任务"><img src="assets/diagrams/decay-clock-3.svg" width="496" height="398" alt="第三行四万步，余量约 30.1%。" /></figure>
<p><strong>四万步都要收缩</strong>400M 除以一万，是四万步。现在只剩约 30.1%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="decay-clock-4" title="4 / 4　把每批翻倍"><img src="assets/diagrams/decay-clock-4.svg" width="496" height="398" alt="第四行两万步，余量回到 54.9%，与 200M 的一万批量相同。" /></figure>
<p><strong>同一总量，少了一半更新</strong>改成每批两万，400M 只走两万步。于是最后一行和第二行一样长，不是和第三行一样长。</p>
</div>
</div>
</form>

<details><summary>换回先升后降的学习率，该怎样累计？</summary>

保留纯收缩部分，原数为 $w_0$，第 t 步学习率是 $\eta_t$，衰减系数是 $\lambda$：

$$
\begin{aligned}
w_{t+1}&=(1-\eta_t\lambda)w_t,\\
w_T&=w_0\prod_{t=0}^{T-1}(1-\eta_t\lambda)\\
&\approx w_0\exp\left(-\lambda\sum_t\eta_t\right).
\end{aligned}
$$

最后一步用了 $\log(1-u)\approx-u$，需要每步的 $u=\eta_t\lambda$ 很小，而且累计的平方项不能大到影响所需精度。图中两万步的精确乘积约 0.548807，指数近似是 0.548812。有梯度和动量时，这个乘积只描述初始权重那部分直接收缩，不代表最终训练权重。

</details>

如果目标是比较能达到的最好成绩，两种配方可以各自选衰减强度；如果想知道“只改批量有什么因果效果”，就该交代更新次数和收缩历史也变了。[译稿 74:19–75:11：强衰减与迁移失败的边界](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p56) · [复习 AdamW 的更新](#/c/stanford-cs336-2026/lec/ext02?v=notes)

## 5. 新优化器少读一成数据，墙上的钟也会少走一成吗？

仍拿 20M 参数那一行来比，目标损失 2.000。假设以下数字来自给每种方法安排的**完整终点实验**，不是从各自的长曲线中途随手截一个点。对照用 AdamW，另一个方法称为乙。每批一万词元，所以 1M 要更新 100 次。

<form class="rag-reel" id="finish-line" tabindex="-1" aria-labelledby="finish-line-title">
<div class="rag-toolbar">
<strong id="finish-line-title">按到达同一目标的代价排名</strong>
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
<figure class="diagram" id="finish-line-full" title="换一次单位，名次就变了"><img src="assets/diagrams/finish-line.svg" width="496" height="398" alt="甲用 200M、两万秒，乙用 180M、两万二千五百秒。乙省词元但未省时间。" /></figure>
<p><strong>先问“快”是哪一种快</strong>上面数词元，下面数秒。甲是认真调过的 AdamW，乙是假设的候选方法。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="finish-line-1" title="1 / 4　先用没调好的甲"><img src="assets/diagrams/finish-line-1.svg" width="496" height="398" alt="上方甲为 300M，乙为 180M，两条之差 120M。" /></figure>
<p><strong>乙看上去赢得很大</strong>甲起初要 300M 才能达到目标，乙只要 180M。直接报省了四成，会把甲的失调当成乙的功劳。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="finish-line-2" title="2 / 4　给甲同等的搜索机会"><img src="assets/diagrams/finish-line-2.svg" width="496" height="398" alt="甲的条缩短为 200M；乙不动，差距降为 10%。" /></figure>
<p><strong>真正要比的是第二次</strong>让两种方法各调自己的学习率和权重衰减。甲只需 200M，乙仍用 180M，差距变成 20M。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="finish-line-3" title="3 / 4　给每一步标价"><img src="assets/diagrams/finish-line-3.svg" width="496" height="398" alt="甲的时间条到 20,000 秒，乙需要 18,000 步。" /></figure>
<p><strong>甲先计时</strong>甲每步 1 秒，200M 是两万步。乙只走一万八千步，但每步要 1.25 秒，先猜它能不能早到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="finish-line-4" title="4 / 4　补齐乙的时间"><img src="assets/diagrams/finish-line-4.svg" width="496" height="398" alt="乙的时间条超过甲，到 22,500 秒；词元条仍比甲短。" /></figure>
<p><strong>步数少，时间反而长</strong>一万八千乘 1.25 是 22,500。乙晚了 2,500 秒，比甲多用 12.5% 的墙钟时间。</p>
</div>
</div>
</form>

如果乙每步浮点运算量多 10%，跑完整项任务就是甲的 $0.90\times1.10=0.99$ 倍。三份答案同时成立：少 **10% 词元**，少 **1% 运算**，多 **12.5% 时间**。这里计的是选定配置的训练费，搜索本身还得单列。比较前应约定搜索预算、候选范围、选取指标、硬件、精度和失败处理，不能只让乙精调。[课堂的强基线](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=baseline) · [怎样实际计时](#/c/stanford-cs336-2026/lec/ext06?v=notes)

### 小的时候赢了，放大该再测哪几个点？

先用一笔粗账。$N$ 代表这一族稠密模型的非嵌入参数量，$D$ 代表读过的词元数；都按 M 计。只为给实验排位置，先用 $N\times D$ 表示主要计算开销。计算量相同和数据配比相同，在纸上是两条完全不同的线。

<form class="rag-reel" id="two-axes" tabindex="-1" aria-labelledby="two-axes-title">
<div class="rag-toolbar">
<strong id="two-axes-title">把九个实验点连成三种对照</strong>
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
<figure class="diagram" id="two-axes-full" title="斜向右下和斜向右上，各固定了什么？"><img src="assets/diagrams/two-axes.svg" width="496" height="398" alt="三乘三表，参数 10、20、40M，词元 100、200、400M。两条对角线交在 20M 与 200M。" /></figure>
<p><strong>看颜色相交的中心</strong>格内数字是 N 乘 D。蓝线的每个参数都配 10 个词元，绿线每格的乘积都是 4,000。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-axes-1" title="1 / 4　从一个配置开始"><img src="assets/diagrams/two-axes-1.svg" width="496" height="398" alt="标出中心 4,000，其他位置留空。" /></figure>
<p><strong>只知道中间这一点</strong>20 乘 200 等于 4,000。一个点不能告诉你放大后怎样，也不能告诉你多喂一倍数据会怎样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-axes-2" title="2 / 4　沿蓝线扩大计算"><img src="assets/diagrams/two-axes-2.svg" width="496" height="398" alt="蓝色对角线依次为 1,000、4,000、16,000。" /></figure>
<p><strong>配比不变</strong>10 配 100，20 配 200，40 配 400。每个参数都读 10 个词元。每次一起加倍，主要计算量翻四倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-axes-3" title="3 / 4　横着多喂数据"><img src="assets/diagrams/two-axes-3.svg" width="496" height="398" alt="中间一行的开销分别为 2,000、4,000、8,000。" /></figure>
<p><strong>先把模型钉在 20M</strong>分别读 100M、200M、400M，每参数得到 5、10、20 个词元。这样换配比，也改变了总计算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-axes-4" title="4 / 4　沿绿线挪预算"><img src="assets/diagrams/two-axes-4.svg" width="496" height="398" alt="另一条对角线全部为 4,000，和蓝色配比线只在中心相交。" /></figure>
<p><strong>同样的算量也能换配比</strong>10 配 400 和 40 配 100 都是 4,000。前者每参数有 40 个词元，后者只有 2.5 个。要给每种优化器都做相同的一组对照。</p>
</div>
</div>
</form>

如果新方法只是更善于把大量知识塞进较少的参数，它可能只在绿线右上角占优。若它有隐含的正则化效果，数据相对少的左下角也许更需要它。**这些都是有待检验的解释。** 不能把一个点的胜利外推到整张表。换成稀疏模型或长上下文，也别再把这个乘积当成完整的计费方式。

<details><summary>4,000 换成大约多少次浮点运算？哪些失败不能塞回表里？</summary>

按稠密主干训练每参数、每词元约 6 次浮点运算粗估，中心是 $6\times20\times10^6\times200\times10^6=2.4\times10^{16}$ 次。未单计注意力的长度项、词表、重算和优化器开销。论文做对照时不一定用这套口径。

对于每个配置，至少分清三种记录：

- 正常完成：有同一评估规则下的终点损失。
- 数值发散：这套配方在该规模的失败证据。保留尝试数、失败位置与恢复规则，不能只保留成功样本，也不要填个任意大数当终点损失。
- 机器故障或作业中断：终点缺失，不据此判算法发散，更不能拿中途值凑表。

[译稿 45:00–49:21 的两条轴与 Marin 反例](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=both-axes)中，小规模贴着拟合线不妨碍下一档突然失稳。对预算很大的训练，可以先留一档较大规模，不参与拟合，专门拿来验预测。

</details>

### 把矩阵交给 Muon，究竟哪张表被改了？

假设乙用了一种近似 Muon 的矩阵更新。它和前面的计时数字没有实测对应。取一层里两个互相垂直的方向，动量给出的更新沿第一方向长 4 格，沿第二方向长 1 格。暂时把所有近似、额外缩放都拿掉，只看**理想的极分解方向**。先猜：把两根箭头都改成一格，权重本身也会变成两根单位箭头吗？

<form class="rag-reel" id="muon-map" tabindex="-1" aria-labelledby="muon-map-title">
<div class="rag-toolbar">
<strong id="muon-map-title">先改更新，再拿它去减权重</strong>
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
<figure class="diagram" id="muon-map-full" title="三张表的对角线"><img src="assets/diagrams/muon-map.svg" width="496" height="398" alt="动量对角为 4、1；理想方向为 1、1；权重 6、2 减去该方向后为 5、1。" /></figure>
<p><strong>方向没换，长度变了</strong>蓝色表示第一方向，绿色表示第二方向。每对长条就是这张对角矩阵在两轴上的作用。下排从原权重出发。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="muon-map-1" title="1 / 4　读动量"><img src="assets/diagrams/muon-map-1.svg" width="496" height="398" alt="动量一行的第一根条长 4，第二根长 1。原权重分别为 6、2。" /></figure>
<p><strong>每行的两根条分属两条轴</strong>这次动量矩阵恰好是对角的，对角数都为正，奇异值就是 4 和 1。还没动权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="muon-map-2" title="2 / 4　把两个非零方向拉齐"><img src="assets/diagrams/muon-map-2.svg" width="496" height="398" alt="中间的理想方向两条等长，均为 1。" /></figure>
<p><strong>改的是候选更新</strong>理想化后，第一根从 4 缩成 1，第二根本来就是 1。原来的权重表仍为 6、2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="muon-map-3" title="3 / 4　用一步长 1 相减"><img src="assets/diagrams/muon-map-3.svg" width="496" height="398" alt="权重一行从 6、2 缩到 5、1，原长度有虚线标记。" /></figure>
<p><strong>输出的权重并不正交</strong>从 6 和 2 各减 1，留下 5 和 1。第一方向仍能被新权重放大五倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="muon-map-4" title="4 / 4　换一个秩亏输入"><img src="assets/diagrams/muon-map-4.svg" width="496" height="398" alt="第二方向没有更新，权重仍为 2；第一方向仍从 6 变成 5。" /></figure>
<p><strong>没有的方向不能凭空补上</strong>改用动量 4、0。若只保留非零奇异方向，更新是 1、0。还是从原权重 6、2 出发，这次剩下 5、2。</p>
</div>
</div>
</form>

<details><summary>从对角例子走到矩形矩阵；为什么不每步做一次 SVD？</summary>

把动量得到的矩阵记作 B。只保留正奇异值的紧致分解为 $B=U_r\Sigma_rV_r^\top$，理想方向 $Q=U_rV_r^\top$。它满足 $Q^\top Q=V_rV_r^\top$，这是投影。满列秩时它才等于输入空间的单位矩阵；满行秩时是 $QQ^\top=I$。秩亏时不能说所有方向都变成单位长度。

真正更新是类似 $W\leftarrow W-\eta Q$ 的操作，并非把 W 换成 Q。课堂版本用有限步 Newton–Schulz 类矩阵运算近似处理动量，不需每步精确 SVD。有限步的非零奇异值未必精确到 1。向量增益、嵌入、输出等是否交给 AdamW 或其他规则，要看具体分组，不能把一张伪代码推广到全模型。

</details>

[译稿 49:21–57:22](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=muon)从竞速讲到 Kimi K2。大训练能跑完，说明某套完整配方可行；没有同规模同预算、调好的 AdamW 对照，就没有测出因果收益。**Muon 是优化器，μP 是随尺寸改变配置的规则。** 接下来才说后者。

## 6. 只把模型加宽，能不能不再重选学习率？

回到账本里那档 0.0003。假如你决定保留这个**基础值**，先问一句：模型放大时，传到各组权重上的学习率还都是 0.0003 吗？在最大更新参数化（μP）里，答案通常是否定的。先约定每类参数要怎样随宽度换尺度，再希望外面那个供搜索的数不用大改。

要单独检验宽度，把刚才沿对角线一起增大的数据量先钉回 200M，保持层数、数据顺序、批量、调度和损失定义不变。下面把某个隐藏层缩成 4 个数和 16 个数来做纸上诊断。**层宽翻四倍不是模型总参数翻四倍**，这两排数不是拿 20M 与 40M 直接换算的。

### 看每格有多大，再看它有没有真的变

一格是一个激活坐标，也就是这一层算出的一个数。把一排数平方、相加再开根号，得到整排的长度。若再除以格数的平方根，就是均方根（RMS）。为了便于口算，先让各格的绝对值相同。

<form class="rag-reel" id="width-check" tabindex="-1" aria-labelledby="width-check-title">
<div class="rag-toolbar">
<strong id="width-check-title">长度没变，会不会反而是坏消息？</strong>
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
<figure class="diagram" id="width-check-full" title="一排 4 格，一排 16 格"><img src="assets/diagrams/width-check.svg" width="496" height="398" alt="4 格和 16 格的初始 RMS 都为 1，长度为 2 和 4。改变量 RMS 若都为 0.5，长度应为 1 和 2。" /></figure>
<p><strong>分开量原值和改变量</strong>蓝色是更新前的特征，绿色是一步中的改变量。数多四倍，整排长度应怎样变化，才能让平均每格动得一样多？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="width-check-1" title="1 / 4　先量 4 个数"><img src="assets/diagrams/width-check-1.svg" width="496" height="398" alt="4 个蓝色坐标，整排长度 2，RMS 为 1。" /></figure>
<p><strong>每个数的大小是 1</strong>四个平方相加是 4，开根得 2。换成 RMS，再除以 2，就回到了 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="width-check-2" title="2 / 4　把格数翻四倍"><img src="assets/diagrams/width-check-2.svg" width="496" height="398" alt="新增 16 格一行，长度为 4，RMS 仍为 1。" /></figure>
<p><strong>长度翻倍才对</strong>同样每格大小为 1。16 个数的长度是 4。若坚持把长度压在 2，平均每格反而小了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="width-check-3" title="3 / 4　让两次更新一样长"><img src="assets/diagrams/width-check-3.svg" width="496" height="398" alt="两行绿色改变量长度都为 1，RMS 分别为 0.5 和 0.25。" /></figure>
<p><strong>整排都只移动 1</strong>窄层四格各动 0.5，宽层十六格各动 0.25。整排长度相同，宽层平均每格只动了一半。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="width-check-4" title="4 / 4　给宽层每格也走半格"><img src="assets/diagrams/width-check-4.svg" width="496" height="398" alt="宽层绿色改变量加倍，整排长度变为 2，RMS 回到 0.5。" /></figure>
<p><strong>这是第二个要检查的量</strong>十六格各动 0.5，整排改变量的长度就要到 2。现在宽度变了，两次的典型坐标变化才一样大。</p>
</div>
</div>
</form>

**A1 看更新前，A2 看一步的变化。** 只看第一项，可能得到一个开局漂亮、越宽却越学不动的隐藏层。反之，一步改得太大也会失稳。两个要求都针对随宽度变化的量级，不是硬性规定每层的 RMS 必须恰好等于 1。

<details><summary>为什么有上界还不够？</summary>

对宽 n 的隐藏激活 h，课堂追求的是

$$
\frac{\|h\|_2}{\sqrt n}=\Theta(1),\qquad
\frac{\|\Delta h\|_2}{\sqrt n}=\Theta(1).
$$

左边是各坐标的均方根，既有不随宽度爆炸的上界，也有不退到零的尺度。若把更新的总长度永远固定在 1，右边的 RMS 就成了 $1/\sqrt n$；它确实是 $O(1)$，却趋向零。这里的讨论针对典型隐藏特征，不能据此要求每个样本、每个坐标、每个输出分数都满足相同的非零下界。

</details>

[译稿 60:39–62:31：特征学习与核极限](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=invariants) · [资料中的坐标检查：标准差和 RMS 会给出不同警报](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-coordinate)

### 初始化：“最多放大两倍”不等于“一定放大两倍”

还是一张两方向的表，这次看的是**权重本身**。横向乘 2，纵向乘 0.5。给它一支长 1 的箭头，能送出一支多长的箭头？换个方向，答案会不会变？

<form class="rag-reel" id="spectral-bound" tabindex="-1" aria-labelledby="spectral-bound-title">
<div class="rag-toolbar">
<strong id="spectral-bound-title">在同一张矩阵前旋转输入</strong>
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
<figure class="diagram" id="spectral-bound-full" title="把圆压成椭圆"><img src="assets/diagrams/spectral-bound.svg" width="496" height="398" alt="矩阵把单位圆映为横半轴 2、纵半轴 0.5 的椭圆。横向输入达到上界，纵向不能。" /></figure>
<p><strong>虚线圆里的每一根半径都长 1</strong>右边的椭圆是所有这些端点的去处。最长的半轴为 2，但最短的只有 0.5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spectral-bound-1" title="1 / 4　先沿横轴"><img src="assets/diagrams/spectral-bound-1.svg" width="496" height="398" alt="左侧向右 1 的箭头映到右侧向右 2。" /></figure>
<p><strong>这一次刚好取到最大值</strong>输入向右 1，输出向右 2。要是只拿这一个输入做实验，很容易误以为总是翻倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spectral-bound-2" title="2 / 4　换成竖直"><img src="assets/diagrams/spectral-bound-2.svg" width="496" height="398" alt="两支箭头转向上，输出箭头长度 0.5。" /></figure>
<p><strong>还是单位长度</strong>输入向上 1，这一次输出只向上 0.5。同一张矩阵，放大倍数差了四倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spectral-bound-3" title="3 / 4　换到斜向"><img src="assets/diagrams/spectral-bound-3.svg" width="496" height="398" alt="斜向单位箭头映到 1.2、0.4，点在椭圆上。" /></figure>
<p><strong>两个坐标各算各的</strong>输入是 0.6、0.8，长度仍为 1。输出是 1.2、0.4，长度约 1.265，仍未到上界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spectral-bound-4" title="4 / 4　收齐所有可能方向"><img src="assets/diagrams/spectral-bound-4.svg" width="496" height="398" alt="叠加半径为 2 的上界圆，输出椭圆只在横轴两端接触它。" /></figure>
<p><strong>外圈不是每个点都够得到</strong>从原点到椭圆最远处的距离是 2，这个最大放大倍数才叫算子范数。把上界当成等号会漏掉图里的短箭头。</p>
</div>
</div>
</form>

<details><summary>课堂的高斯初始化：平均平方与最坏方向是两套计算</summary>

设 $W\in\mathbb R^{n\times m}$，输入宽 m、输出宽 n。对固定输入 h，若各权重独立、均值零、方差 $\sigma^2$，则每个输出坐标都由 m 项相加组成，交叉项期望为零：

$$
\mathbb E_W\|Wh\|_2^2=n\sigma^2\|h\|_2^2.
$$

输入长度的平方若在 m 的量级，取 $\sigma^2\asymp1/m$，输出每坐标的平均平方就在常数量级。这是平均意义的论证，要求 h 与这张新抽到的矩阵独立。

另一个问题是最大放大倍数。对任意 h 都有 $\|Wh\|_2\leq\|W\|_{\rm op}\|h\|_2$。高维独立高斯矩阵的典型谱范数尺度是 $\sigma(\sqrt m+\sqrt n)$。要把这个尺度定在 $\sqrt{n/m}$，一种选法是

$$
\sigma=\frac{\sqrt{n/m}}{\sqrt m+\sqrt n}
\asymp\frac1{\sqrt m}\min(1,\sqrt{n/m}).
$$

例：从 16 维送往 4 维，按左式标准差取 $1/12$，乘上 $4+2$ 得 $1/2$。而让独立输入的平均每坐标平方维持原值，对应标准差 $1/4$。两者回答的问题不同。若 $n/m$ 越来越小，典型方向和最坏方向尤其不能混用。右边的量级式还忽略了常数，别把它理解为左式逐点相等。

</details>

### 更新：什么时候可以把上界写成等号？

关键在于这次改动是**为哪一个输入造出来的**。给当前层送入两格 1。假设反传回来一列数 2、−1，告诉我们两个输出应往哪个方向调整。用步长 0.5 做一次单样本 SGD。先别想整座网络，只看这一步给这一层添上的矩阵。

<form class="rag-reel" id="outer-step" tabindex="-1" aria-labelledby="outer-step-title">
<div class="rag-toolbar">
<strong id="outer-step-title">由一个输入造出来的改动，换个输入还管用吗？</strong>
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
<figure class="diagram" id="outer-step-full" title="同一张更新表，两个探针"><img src="assets/diagrams/outer-step.svg" width="496" height="398" alt="单样本更新的两列都是负一和零点五；作用于原输入得负二和一，作用于垂直输入为零。" /></figure>
<p><strong>乘法沿行算</strong>第一行是 −1、−1，第二行是 0.5、0.5。分别喂进 1、1 和 1、−1。一个会让两列相加，另一个恰好相消。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="outer-step-1" title="1 / 4　一列复制两次"><img src="assets/diagrams/outer-step-1.svg" width="496" height="398" alt="由输入 1、1 和梯度 2、负一构成两列相同的更新矩阵。" /></figure>
<p><strong>为什么两列正好相等？</strong>把 2、−1 乘上负的步长，得到 −1、0.5。输入的两格都是 1，所以各用一次这列数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="outer-step-2" title="2 / 4　用原输入去试"><img src="assets/diagrams/outer-step-2.svg" width="496" height="398" alt="输入为 1、1，输出改变量是负二、一。" /></figure>
<p><strong>两个方向上的贡献都相加</strong>第一行是 −1 加 −1，第二行是 0.5 加 0.5。对原输入，权重改动直接送来 −2、1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="outer-step-3" title="3 / 4　第二格改成负一"><img src="assets/diagrams/outer-step-3.svg" width="496" height="398" alt="输入换为 1、负一，更新表的两列相消，结果为零向量。" /></figure>
<p><strong>原来两列一样，现在相减</strong>输入长度没有变化，两个输出改变量却都归零。只改探针，不重算更新。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="outer-step-4" title="4 / 4　再用第二个样本训练"><img src="assets/diagrams/outer-step-4.svg" width="496" height="398" alt="第二个更新矩阵两行为负一、一和负零点五、零点五。平均后为对角矩阵负一、零点五，秩为二。" /></figure>
<p><strong>两张表平均，不能再按一列推算</strong>给第二个输入配上梯度 2、1，另算更新，再与第一张取平均。两列不再成比例，矩阵已经有两个独立方向。</p>
</div>
</div>
</form>

这里的**秩一**是指非零更新的列都来自同一列数，只差倍数，不是说原权重里只有一列有用。喂回原输入时，恰好用到了更新最能放大的方向；换到垂直方向，就一个数也改不动。

<details><summary>从这个外积推到整层，哪个等号是精确的？</summary>

记层输入为 h，损失对层输出的梯度为 g。单样本线性层有

$$
\begin{aligned}
G&=\nabla_W\ell=gh^\top,\quad \Delta W=-\eta G,\\
\Delta Wh&=-\eta g\|h\|_2^2,\\
\|\Delta W\|_{\rm op}&=\eta\|g\|_2\|h\|_2.
\end{aligned}
$$

这里 $\eta>0$。同一个 h 满足 $\|\Delta Wh\|_2=\|\Delta W\|_{\rm op}\|h\|_2$。图中 $\|h\|_2=\sqrt2$，$\|g\|_2=\sqrt5$，相乘再乘 0.5 得 $\|\Delta W\|_{\rm op}=\sqrt{2.5}$，乘回输入长度正是 $\sqrt5$。换探针 $v=(1,-1)^\top$，则 $h^\top v=0$。

如果上一层也在变，整个输出的变化精确分成

$$
\Delta y=W\Delta h+\Delta Wh+\Delta W\Delta h.
$$

第一项看上游，第二项有上面的对齐，第三项只能先用上界。即使每项都不大，主导项也可能互相抵消。希望第二项的长度约为 $\sqrt n$、输入长度约为 $\sqrt m$，才会把更新的目标谱尺度定为 $\sqrt{n/m}$。

</details>

<details><summary>再加什么假设，才得到 SGD 的层步长？为什么不能照搬给 Adam？</summary>

还要假设单层对损失的一阶贡献不消失也不爆炸，即 $|\langle G,\Delta W\rangle_F|\asymp1$。这不是把整个网络的实际损失差写成精确等号。SGD 使梯度和更新反向共线；秩一又使 Frobenius 范数等于谱范数。在这些条件下，

$$
\begin{aligned}
|\langle G,\Delta W\rangle_F|
 &=\|\Delta W\|_{\rm op}\|G\|_{\rm op},\\
\|G\|_{\rm op}&\asymp\sqrt{m/n},\\
\eta&=\|\Delta W\|_{\rm op}/\|G\|_{\rm op}\asymp n/m.
\end{aligned}
$$

若只有上界 $O(1)$，不能推得双侧量级。多样本可能像最后一帧那样破坏秩一；即使仍用单样本，Adam 按坐标调整更新，通常也不与原梯度共线。第 50 页另列的 Adam 层学习率随 $1/m$ 变化，属于不同假设。它不是这里的证明，也不是要给 Transformer 每张表一刀切地除以同一个 m。

</details>

[译稿 62:31–71:49：从谱上界到单样本 SGD](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=init-scale) · [资料中对照输入、隐藏、输出三组规则](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-rules)

## 7. 最后怎样给这张账本签字？

回到开头的任务。**要交哪一种成绩，才决定哪些实验能共用。** 若硬限 400M，按现有安排只能完成最长的一条，另两份需标明是中间检查点。若获准再加 30M，可以补齐同一主干的两个较早终点，但三份不是三次独立复验。若还要同时回答“换优化器更好吗”“换宽度还适用吗”，那些是另外两笔预算。

| 看到的现象 | 下一次最能分清问题的对照 |
| --- | --- |
| 大模型高于预测 | 先对齐终点、指标、数据及参数计数；再检查配方是否漂移，最后才质疑拟合形状 |
| 最低学习率总在网格边上 | 向外补一档，重复近优候选，别先画外推线 |
| 一个优化器在小模型上很快 | 各自调好基线，再分开比较总算量、数据配比和真实时间 |
| μP 的小模型迁移很好 | 固定数据和深度，只扫宽度，查初始激活、更新 RMS、输出与分组学习率 |
| 发散以后只剩漂亮的成功曲线 | 把尝试次数、失败类别、重启和留出结果一起摆回去 |

还得查那些会改写结论的条件。学习率谷底在多个宽度对齐，不保证换深度、上下文、稀疏度、数据分布或后训练目标还对齐。[课堂的压力测试](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=stress)中，RMSNorm 的可学增益、Lion 一类符号更新、较强的解耦权重衰减都出现过迁移失败。那是特定分组和实验下的反例，不是组件禁用清单；去掉增益代价小也不是一条普遍规律。

如果你只有 12 小时探索，就按墙钟时间和可恢复性排实验；若手里只有固定一份语料，要另外考虑重复使用。如果最终更关心上线成本，还要把推理、下游测评列为单独目标。训练最优的那一点，未必是你想交付的模型。[第 9 讲的资源与配比问题](#/c/stanford-cs336-2026/lec/lec09?v=notes) · [A3 实验指导](#/c/stanford-cs336-2026/lab/a3-scaling?v=guide)

## 自测：只改账本里的一个条件

<details><summary>1．已有 200M 的坡底权重和 180M 的完整存档，想做 400M，恢复哪一份？</summary>

恢复还未降速的 180M 完整存档，按原规则再走 180M 平台，再降 40M。新增 220M，而非从坡底再加 200M。若只有坡底，重新升温可以是另一项实验，但不是这条 WSD 的等价续跑。

</details>

<details><summary>2．两条主干各有三个终点，测“多给 200M 的收益”有几个配对差值？</summary>

每条主干用 200M 与 400M 各一对，共两个。示例的 0.050 和 0.010 都应报告；不把六个终点当六次独立重复。[重放两棵树](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=paired-runs)。

</details>

<details><summary>3．乙每步最多能慢多少，才仍比甲更早到？</summary>

甲走 20,000 步，每步 1 秒；乙走 18,000 步。乙每步要小于 $20{,}000/18{,}000=10/9$ 秒才严格胜出。恰好等于时平手。能少走 10% 的步数，不等于每步可以随便加开销。

</details>

<details><summary>4．模型加宽四倍，基础学习率仍为 0.0003。某隐藏矩阵的 Adam 组按输入宽度倍率取倒数，这组用多少？</summary>

若它的输入也增宽四倍，原组学习率等于基础值，其他因子不动，则新值是 0.000075。固定词表的输入嵌入未必同样缩放。[先数会随宽度增长的轴](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-roles)。

</details>

<details><summary>5．给一个新输入，为什么不能用更新矩阵的最大放大倍数直接预测输出变化？</summary>

它可能没沿着最大右奇异方向。[外积例子](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=outer-step)里，两个等长探针得到的改变量长度分别是 $\sqrt5$ 和 0。若上下游同时改变，连只算这一项都不够。

</details>

## 按问题回到课堂

下表按本讲英文字幕的主题边界向下取整到秒，首尾与大于两秒的内部空隙见译稿末表。点问题回到讲述段落，原页下单列的预览是另一个时钟。

| 讲述区间 | 回到译稿 |
| --- | --- |
| 00:00–00:05 | 首条字幕之前 |
| 00:05–01:20 | [为什么还要再讲一次缩放？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=field) |
| 01:20–02:58 | [从 2022 年的经典工作，到近年的开放模型](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=recent) |
| 02:58–05:06 | [为什么选 MiniCPM 和最早的 DeepSeek LLM？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=pair) |
| 05:06–06:26 | [既然要固定学习率，为什么表里还要改学习率？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=mini-init) |
| 06:26–08:16 | [终版不算大，也不想反复训练几百次](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=ladder) |
| 08:16–09:59 | [为什么还要单独找批量？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=mini-batch) |
| 09:59–11:09 | [四百万条序列的终点，能不能接着训到八百万？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=cosine) |
| 11:09–12:48 | [在梯形的哪一点留一份模型？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=wsd) |
| 12:48–14:06 | [稳定段落后，降速还能追上吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=finish) |
| 14:06–15:55 | [曲线很顺，就能确信要喂更多数据吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=mini-fit) |
| 15:55–17:09 | [不去消除漂移，直接预测它](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=deepseek) |
| 17:09–19:33 | [两张热图，怎样变成两条外推线？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=deep-grid) |
| 19:33–20:02 | [问答：为什么同一个计算量下有一大排点？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=grid-qa) |
| 20:02–21:21 | [不用一条连续的下坡，分两次降](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=deep-cool) |
| 21:21–22:34 | [拟合完以后，真正的大模型落在哪里？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=final-stars) |
| 22:34–23:34 | [两段话带过的批量与学习率](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=qwen) |
| 23:34–25:37 | [选专家数量：再稀疏一点，值不值？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=sparse) |
| 25:37–26:53 | [从多算一些到多答对几题，中间隔着什么？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=downstream) |
| 26:53–28:09 | [想选混合架构，该先排除哪种风险？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=hybrid) |
| 28:09–29:26 | [为什么现在少见几十页的调参过程了？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=recipes) |
| 29:26–30:26 | [问答：把后训练也算进来，原先的关系会怎么变？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=post-qa) |
| 30:26–31:51 | [先看预测，再看能不能免去预测](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=stepfun) |
| 31:51–33:28 | [说“随规模改变”，这个规模究竟是谁？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=axes) |
| 33:28–35:20 | [一片片切开，最低的位置好找吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=contour) |
| 35:20–36:40 | [为什么右图挤成一束，左图却分开了？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=step-trend) |
| 36:40–38:04 | [从稠密到混合专家容易，换一批文本呢？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=transfer-data) |
| 38:04–39:22 | [同时增加模型和数据，两个方向会打架吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=joint) |
| 39:22–41:39 | [问答：现成的公式够不够，还得自己跑网格吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=borrow) |
| 41:39–43:39 | [一次很短的竞速，能替大训练作决定吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=speedrun) |
| 43:39–45:00 | [只动一下 AdamW，原先的优势还剩多少？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=baseline) |
| 45:00–45:58 | [只有一条从小到大的横轴，还漏了什么？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=both-axes) |
| 45:58–47:23 | [小模型读很多遍，大模型只读一点，谁受益？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=ratio) |
| 47:23–49:21 | [一路贴着直线，为什么最后还是炸了？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=broken) |
| 49:21–51:15 | [为什么要在动量和更新参数之间加一行？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=muon) |
| 51:15–52:51 | [压小大的、抬高小的：是哪一个东西的奇异值？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=spectrum) |
| 52:51–54:44 | [竞速、放大实验、正式训练，各能证明什么？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=kimi) |
| 54:44–55:34 | [问答：在 GPU 上分解矩阵，不是很慢吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=svd-qa) |
| 55:34–56:17 | [问答：每层甚至每个参数，都能选自己的优化器吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=groups-qa) |
| 56:17–57:22 | [问答：先调两个数再调其他的，会漏掉相互作用吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=interaction-qa) |
| 57:22–58:29 | [究竟想让哪一个数不再移动？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=mup) |
| 58:29–59:46 | [预测稳定，和目标模型真的训过，是哪两件事？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=cerebras) |
| 59:46–60:39 | [一种从矩阵放大倍数出发的解释](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=spectral-paper) |
| 60:39–62:31 | [激活不爆炸就行了？还得看改动有多大](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=invariants) |
| 62:31–65:18 | [第一步：一个矩阵该把上一层的长度放大多少？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=init-scale) |
| 65:18–66:34 | [第二步：一次更新哪里真能取到等号？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=rank-one) |
| 66:34–68:49 | [三项各有多大，加起来就一定有多大吗？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=no-cancel) |
| 68:49–70:24 | [第三步：要倒推学习率，还缺一次损失变化的假设](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=loss-step) |
| 70:24–71:49 | [把蓝框读成具体规则：输入变宽，哪些步子会缩小？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=fan-in) |
| 71:49–72:35 | [比系数更值得记住的是出发点](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=limits) |
| 72:35–73:55 | [先复现一次谷底不动的现象](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=stress) |
| 73:55–75:11 | [换激活、加增益、换优化器，哪一个会破坏迁移？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=gains) |
| 75:11–75:52 | [那么 μP 究竟值不值得用？](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=value) |
| 75:52–76:53 | [在实际训练中，画完线也不能打包票](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=close) |
| 76:53–76:58 | [下课](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=goodbye) |
| 76:58–77:03 | 末条字幕之后 |

## 来源与延伸阅读

- Tatsunori Hashimoto，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，2026 年 5 月 4 日，第 11 讲。原站录像由 Stanford Online 发布，按 `vTfEyOyzV9E` 单片时长 77:03 与英文字幕定位。讲述与课件对照见[中文译稿](#/c/stanford-cs336-2026/lec/lec11?v=draft)。
- [课程固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_11.pdf)：第 8–18 页 MiniCPM 与训练终点；19–30 页经验预测与架构；31–37 页超参数漂移；38–43 页优化器与失败案例；44–58 页谱条件和压力测试。报告在本页作为课堂案例引用，不把课堂图表当成独立复现实验。
- [两篇编者选读](#/c/stanford-cs336-2026/lec/lec11?v=materials)：Hägele 等人关于冷却和权重平均的对照；Yang 等人的 *Tensor Programs V*。原始 Chinchilla 研究仅在[第 9 讲课程资料](#/c/stanford-cs336-2026/lec/lec09?v=materials)展开。
- 100M、200M、400M 账本、网格损失、计时、两维矩阵与所有分步图均为教学构造，不是模型默认值或训练记录。漂移倍率取自课件第 33 页末行的指数，仅作条件推算。
