---
title: 概率、信息论与语言建模：算一条「去南门」的分数
lectureId: bridge02
kind: 编者先修桥接；非 Stanford 官方讲次
before: lec01
source: Stanford CS336 Spring 2026 · L01 讲义；CS336 Staff · Assignment 1, Version 26.0.3 §4.1
sourceVersion: lectures de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e；assignment1-basics a158843b20107949f1a8d7df1b05cd33b9166712
license: 约见情境、切分、概率与图为编者自拟；原讲义与许可见页底。
status: L01 前的独立练习，讨论计分定义与可比性，不是模型实测或作业实现。
---

# 概率、信息论与语言建模：算一条「去南门」的分数

放学前，同学问「在哪儿见？」你回了三个字：**去南门**。手机在你打完「去」时，给「北」75%，给「南」25%。你偏偏打了「南」。给这次预测打分，该记下手机最看好的 75%，还是你实际按下的 25%？

再看一个怪现象：两部手机都给「去南门」这条回复的指定写法 **10%** 的概率，报出的困惑度却一个是 **2.15**，一个是 **3.16**。先找出 10% 是怎么来的，再看它们各自除以了什么。

## 1. 看到「去」以后，为什么只剩四张纸条？

先不看手机。把过去十条回复各抄到一张纸条上。其中四条以「去」开头，这四条里三条接「北」，一条接「南」。闭眼等可能地抽一张，和已知第一字是「去」再猜，问的是两件事。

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

<form class="rag-reel" id="given-set" tabindex="-1" aria-labelledby="given-set-title">
<div class="rag-toolbar">
<strong id="given-set-title">同样三张「去北」，分母是 10 还是 4？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="given-set-full" title="全图 · 圈住符合条件的纸条"><img src="assets/diagrams/given-set.svg" width="456" height="406" alt="十张中四张以去开头，其中三张接北、一张接南。去北占全部的十分之三，北占去开头回复的四分之三。" /></figure>
<p><strong>分子没动，范围变了</strong>先找三张「去北」。再决定分母是全部纸条，还是只数已经知道以「去」开头的纸条。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="given-set-1" title="1 / 3　从全部十张中抽"><img src="assets/diagrams/given-set-1.svg" width="456" height="406" alt="十张纸条中三张标去北、一张去南、六张不是去开头。三张去北占十分之三。" /></figure>
<p><strong>两个条件同时满足</strong>还没看首字。要抽到「去」开头又接「北」的回复，十张里只有三张符合。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="given-set-2" title="2 / 3　已知首字是「去」"><img src="assets/diagrams/given-set-2.svg" width="456" height="406" alt="六张不以去开头的回复被移出，三张去北与一张去南留在圈里。" /></figure>
<p><strong>删去不可能的六张</strong>首字已经给了，就不能再把另外六张放进分母。你没有多找到一张「去北」。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="given-set-3" title="3 / 3　只在余下四张里分"><img src="assets/diagrams/given-set-3.svg" width="456" height="406" alt="四张分别占四分之一，北得到其中三份，南得到一份。" /></figure>
<p><strong>重新算每张的份额</strong>改在这四张里等可能地抽，每张的份额从十分之一变成四分之一。北占 75%，南占 25%。</p>
</div>
</div>
</form>

这叫**条件概率**。「已知首字是去」把抽取范围缩到四张，概率也要在这四张里重新分配。十张纸条给的是小样本里的频率。下面用一部假想手机，它恰好也给「去」后的北、南分了 75%、25%，但它对首字「去」给的是 **50%**，不必等于纸条中的 40%。

<details>
<summary>把竖线读成「已知」，把交集读成「两件事都发生」</summary>

令 $B$ 表示首字是「去」，$A$ 表示第二字是「北」。若 $P(B)>0$，

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)}
=\frac{3/10}{4/10}=\frac34.
$$

反过来，先乘进入这个范围的概率，再乘范围内的占比：$P(A\cap B)=P(B)P(A\mid B)$。如果条件本身的概率为零，就不能靠这个比值定义条件概率。模型仍可为给定输入直接规定一行预测分布。

</details>

## 2. 一条消息的概率，为什么可以一路乘？

把提问当作已知的起点 `c`，不为它计分。先按一个汉字一格切开回复，每格叫一个**词元**（token）。每一步已经写下的部分叫**前缀**。手机看到不同前缀，给出的下一格概率可以完全不同。

| 已知内容 | 接下来可能写什么 | 回复里实际写了什么 |
| --- | --- | --- |
| 起点 | 去 1/2，回 1/2 | 去 |
| 起点、去 | 南 1/4，北 3/4 | 南 |
| 起点、去南 | 门 4/5，楼 1/5 | 门 |
| 起点、去北 | 门 1/5，楼 4/5 | 这行本次不用 |

为便于手算，假定每行只有这两个候选有概率。**固定同一个前缀，横着相加才等于 1。** 走到下一行，要把上一步留下的份额再分一次。先猜：若只把中间的「南」换成「北」，虽然第二步更容易，整条「去北门」一定更容易吗？

<form class="rag-reel" id="path-tree" tabindex="-1" aria-labelledby="path-tree-title">
<div class="rag-toolbar">
<strong id="path-tree-title">顺着真实的字走，哪条路通到「门」？</strong>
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
<figure class="diagram" id="path-tree-full" title="全图 · 南门与北门的两条路径"><img src="assets/diagrams/path-tree.svg" width="456" height="406" alt="起点先以二分之一到去。去南概率八分之一，接门后十分之一；去北概率八分之三，接门后四十分之三。" /></figure>
<p><strong>先选前缀，再选分支</strong>线旁是从该节点出发的条件概率。两个「门」在不同分支上，不能把其中一条线挪给另一条路。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="path-tree-1" title="1 / 4　先写「去」"><img src="assets/diagrams/path-tree-1.svg" width="456" height="406" alt="起点一分为二，去和回各占二分之一。" /></figure>
<p><strong>第一步先留一半</strong>起点已知，不再乘提问本身的概率。回复以「去」开头，继续往下分的是这一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="path-tree-2" title="2 / 4　在「去」后选「南」"><img src="assets/diagrams/path-tree-2.svg" width="456" height="406" alt="去分出南四分之一、北四分之三。去南占全部的八分之一。" /></figure>
<p><strong>四分之一是谁的四分之一？</strong>是「去」这一支的四分之一。两步合起来占一半的四分之一，也就是八分之一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="path-tree-3" title="3 / 4　在「去南」后选「门」"><img src="assets/diagrams/path-tree-3.svg" width="456" height="406" alt="去南再分出门五分之四和楼五分之一。走到去南门得十分之一。" /></figure>
<p><strong>最后一格很好猜</strong>给「门」的 4/5 虽比上一步的 1/4 大，仍然只取走原来那 1/8 的一部分。整条路径变为 1/10。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="path-tree-4" title="4 / 4　改成「去北门」再走一次"><img src="assets/diagrams/path-tree-4.svg" width="456" height="406" alt="去北占八分之三，但北后面只有五分之一给门。三步合计四十分之三，小于十分之一。" /></figure>
<p><strong>中间更常见，整条反而更少见</strong>换「北」以后不能继续用南边的 4/5。新的最后一项是 1/5，所以这条路只有 7.5%。</p>
</div>
</div>
</form>

这就是**链式法则**：前缀概率乘上真实后继在这个前缀下的概率。沿「去南门」走一次是 1/2 × 1/4 × 4/5 = **1/10**。每个因子都不超过 1，所以沿同一路径延长，联合概率不会变大。条件概率本身却可以一会儿高一会儿低。

固定手机里的模型，问「这段回复有多可能」，叫算概率。反过来，固定已经看到的回复，用这同一个数比较哪套模型参数更支持它，叫看**似然**。它不是「这套参数为真的概率」。

<details>
<summary>为什么不用假设各字独立？截断窗口和结束符又改变了什么？</summary>

用 $x_t$ 表示第 $t$ 个词元，$x_{<t}$ 表示它之前的所有词元，$\theta$ 表示模型参数。沿用上节的乘法，反复展开：

$$
\begin{aligned}
p_\theta(x_{1:3}\mid c)
&=p_\theta(x_1\mid c)\,p_\theta(x_2\mid c,x_1)\\
&\quad\cdot p_\theta(x_3\mid c,x_1,x_2),\\
p_\theta(x_{1:T}\mid c)
&=\prod_{t=1}^{T}p_\theta(x_t\mid c,x_{<t}).
\end{aligned}
$$

每一步保留完整过去，是条件概率的恒等式。在每个位置都改用不看其他词元的边际概率，才额外假设独立。只保留最近几格属于改变可用上下文；它可以定义另一个模型，不是链式法则要求丢掉过去。

没有外部提示时可省略 $c$。这里的 1/10 是从给定起点连续写出这三格的概率，没有要求此处停笔。若要问「恰好写完这三个字就结束」，还要乘上在这个前缀后出现结束符的条件概率。

</details>

## 3. 手机猜错了，下一步按照谁写的字继续？

**给现成的回复计分，用回复里的真实前缀。** 打完「去」之后，手机更想接「北」，但纸上写的是「南」，就取 1/4；下一次已知的是「去南」，所以再取 4/5。若换成让手机自己续写，它可以按分布抽样，也可以每次取最高项。那是在生成另一条回复。

<form class="rag-reel" id="next-target" tabindex="-1" aria-labelledby="next-target-title">
<div class="rag-toolbar">
<strong id="next-target-title">一行概率，究竟抄哪一格？</strong>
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
<figure class="diagram" id="next-target-full" title="全图 · 每步把下一格当目标"><img src="assets/diagrams/next-target.svg" width="456" height="406" alt="输入末格依次是起点、去、南，目标依次是去、南、门。按真实目标取出二分之一、四分之一、五分之四。" /></figure>
<p><strong>把问题和答案错开一格</strong>上排是原记录。指向下一格的线告诉你，在哪一行查哪一个目标。最大的概率未必被选中。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="next-target-1" title="1 / 4　错误地让当前格答自己"><img src="assets/diagrams/next-target-1.svg" width="456" height="406" alt="若可见输入依次为去、南、门，目标也原样放在下方，就可以直接抄写。" /></figure>
<p><strong>分数再好也没有预测</strong>同一列既看到了这个字，又要回答这个字。仅仅禁止看右边，并不能阻止抄写本列。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="next-target-2" title="2 / 4　在开头放已知起点"><img src="assets/diagrams/next-target-2.svg" width="456" height="406" alt="输入最末一格改为起点、去、南。下一格目标依次为去、南、门。" /></figure>
<p><strong>每行只读到目标之前</strong>看到起点猜「去」，看到「去」猜「南」，看到「去南」猜「门」。可以一起算这三行，但每行都必须挡住自己的未来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="next-target-3" title="3 / 4　每行只拿真实目标"><img src="assets/diagrams/next-target-3.svg" width="456" height="406" alt="三行分别选中去二分之一、南四分之一、门五分之四，乘积为十分之一。" /></figure>
<p><strong>第二行要取较小项</strong>「北」有 3/4，却不是第二行目标。最后一行已知的是「去南」，必须查这个条件下的「门」。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="next-target-4" title="4 / 4　只把中间一项换成最大值"><img src="assets/diagrams/next-target-4.svg" width="456" height="406" alt="第二行改拿北四分之三，第三行仍沿用去南后门的五分之四。两行前缀接不上。" /></figure>
<p><strong>拼出了不存在的路径</strong>乘积虽变成 0.3，它不是原回复的概率，也不是「去北门」的 0.075。要接「北」，第三行就必须换成「去北」下的分布。</p>
</div>
</div>
</form>

在实际语言模型里，每个位置会先为词表里每个候选给一个原始分数，叫 **logit**。整排分数经过 **softmax**，变成非负、总和为 1 的概率，再按下一格的真实编号取值。图里直接给概率，不把原始分数当成概率。词元在数组中如何错开、为什么还得挡住未来，见 [L01 的输入与目标](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=predict)。

<details>
<summary>对照 A1 §4.1：一条长度为 m + 1 的记录，为什么只有 m 次预测？</summary>

把起点暂记为一个输入，连着回复组成 `起点、去、南、门` 四格。A1 的记号从 1 开始，第 $i$ 格拿到前缀 $x_{1:i}$，对应第 $i+1$ 格的目标。最后一个目标已经在第四格，第一格只提供条件，所以本例 $m=3$。若提示本身占许多格而又不评分，就另外标出目标范围。

式 (17) 中，$o_i$ 是第 $i$ 个位置的词表分数，$V$ 是词表。对同一行求和，再查真实目标 $y=x_{i+1}$：

$$
p_\theta(y\mid x_{1:i})=
\frac{\exp(o_i[y])}{\sum_{a\in V}\exp(o_i[a])}.
$$

分母扫的是这一行的所有候选，不是三次预测。若只有两个候选，分数分别为 $\ln 3$ 和 0，取指数得到 3 份和 1 份；目标在后者时只拿 $1/4$。真实词表中若所有分数都有限且按精确实数计算，每项都大于零。前面只留两条分支是为演算而设的简化分布。

</details>

## 4. 把一串小概率改记成一笔笔代价

给真答案的概率越低，这个答案越让模型意外。先用**比特**想：概率每减半，代价多 1 比特。1/2 花 1 比特，1/4 花 2 比特，4/5 接近 1，只花约 0.322 比特。三步合计约 3.322 比特。这是衡量意外程度的刻度，不是说真用小数个二进制位装下了一条消息。

把概率乘起来，等价于把这些代价加起来。图中换成课程常用的自然对数，单位叫 **nat**。先猜：若只把模型给「南」的概率从 1/4 降到 1/8，其余两项不动，整条回复的代价会翻倍吗？

<form class="rag-reel" id="surprise" tabindex="-1" aria-labelledby="surprise-title">
<div class="rag-toolbar">
<strong id="surprise-title">一条路径越走越窄，损失怎样累加？</strong>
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
<figure class="diagram" id="surprise-full" title="全图 · 概率相乘，代价相加"><img src="assets/diagrams/surprise.svg" width="456" height="406" alt="三步真实概率为二分之一、四分之一、五分之四，累乘至零点一。三段自然对数代价约为零点六九三、一点三八六、零点二二三。" /></figure>
<p><strong>上面看份额，下面看代价</strong>上方长条的整宽代表概率 1。下方每一段的长度代表这个字额外带来的损失。两把尺的单位不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="surprise-1" title="1 / 4　先记「去」"><img src="assets/diagrams/surprise-1.svg" width="456" height="406" alt="概率一半，累计损失约零点六九三 nat。" /></figure>
<p><strong>从确定无疑开始</strong>起点作为条件，尚未写字时累计代价为零。写「去」先乘 1/2，下面就多了第一段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="surprise-2" title="2 / 4　再记「南」"><img src="assets/diagrams/surprise-2.svg" width="456" height="406" alt="前缀概率缩到八分之一。新增损失约一点三八六 nat，是第一段的两倍。" /></figure>
<p><strong>最贵的一步</strong>「南」只拿到 1/4，相当于连续减半两次。单这一步就比猜第一个字贵一倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="surprise-3" title="3 / 4　最后记「门」"><img src="assets/diagrams/surprise-3.svg" width="456" height="406" alt="路径概率为十分之一，新增约零点二二三 nat，合计约二点三零三 nat。" /></figure>
<p><strong>走得更远，代价只多一点</strong>「门」的概率有 4/5。上条只从 1/8 减到 1/10，下面也只添了很短的一截。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="surprise-4" title="4 / 4　只把第二项再减半"><img src="assets/diagrams/surprise-4.svg" width="456" height="406" alt="南降到八分之一，北相应升到八分之七。去南门概率降为二十分之一，总代价约二点九九六 nat。" /></figure>
<p><strong>多花固定的一段</strong>第一步、第三步不动，整条概率减半。新增的代价仍是一个 ln 2，约 0.693 nat，并不是把整笔损失翻倍。</p>
</div>
</div>
</form>

这个可加的量就是**负对数似然**（NLL）。自然对数记为 `ln`，取负号是为了让概率越高、损失越低。原回复的总 NLL 为 **2.302585 nat**；若按三个目标取平均，就是 **0.767528 nat/token**。在相同的计分对象上，最大化似然与最小化 NLL 方向一致。换成不同长度的文本，不能只看总和。

概率为 1，损失为 0。若模型把真实事件的概率定为 0，数学上的损失是正无穷，不能把这格当作没考。长串概率直接相乘还可能小到计算机记不住，逐项累计对数能避免先形成那个极小的整串乘积。

<details>
<summary>复算 nat、bit 和三项的精确值</summary>

每次给真实目标的条件概率记为 $p_t$，它的损失是 $\ell_t=-\ln p_t$。利用对数把乘积变为和：

$$
\begin{aligned}
\mathrm{NLL}&=-\ln\prod_t p_t=\sum_t\ell_t\\
&=\ln 2+\ln 4+\ln(5/4)\\
&=\ln 10\approx2.302585.
\end{aligned}
$$

用 $-\log_2 p$ 就以比特计量；自然对数的结果除以 $\ln 2$ 可换成比特。这里总计 $\log_2 10\approx3.321928$ 比特，平均约 1.107309 bits/token。图中反例的总损失为 $\ln 20$，与原数相差 $\ln 2$，即 1 比特。图中显示的分项经过舍入，合计用未舍入的数。

</details>

## 5. 交叉熵里的两份概率，分别是谁给的？

只看「去」之后。手机说「北」3/4、「南」1/4，这是**预测分布**。眼下只考「去南门」这一条，标准答案是「南」；给「北」的损失权重是 0，给「南」的是 1。这是**目标分布**，只有一项为 1 时叫独热目标（one-hot）。

**交叉熵**是按目标的份额，给预测带来的代价做加权平均。这里只有一个正确字，所以只记「南」这一项的损失。现在把考卷换成开头那四张「去」开头的纸条，三张接「北」，一张接「南」。假设它们除了「去」以外的可见条件也相同，手机的概率不变，平均代价还一样吗？

<form class="rag-reel" id="target-mix" tabindex="-1" aria-labelledby="target-mix-title">
<div class="rag-toolbar">
<strong id="target-mix-title">拿哪几张纸条，决定怎么算平均</strong>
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
<figure class="diagram" id="target-mix-full" title="全图 · 同一套预测，考一张和考四张"><img src="assets/diagrams/target-mix.svg" width="456" height="406" alt="模型给北四分之三、南四分之一。只考南损失一点三八六，三北一南平均零点五六二 nat。" /></figure>
<p><strong>方块是考卷，长条是代价</strong>「北」一张代价低，「南」一张代价高。预测不动，只改目标出现的次数，先算一次平均。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="target-mix-1" title="1 / 4　只考真实的「南」"><img src="assets/diagrams/target-mix-1.svg" width="456" height="406" alt="一张南对应模型的四分之一，损失约一点三八六 nat。北没有计分。" /></figure>
<p><strong>不是两项各占一半</strong>虽然两项都参与分配概率，计分时只取实际发生的那一项。预测最高的「北」这次并不是答案。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="target-mix-2" title="2 / 4　换成三张北、一张南"><img src="assets/diagrams/target-mix-2.svg" width="456" height="406" alt="三次北各约零点二八八，一次南约一点三八六，平均约零点五六二 nat。" /></figure>
<p><strong>三短一长</strong>这组卷子的频率恰好与预测相同。每张都占四分之一，较贵的「南」只算一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="target-mix-3" title="3 / 4　同一组卷子，预测对半分"><img src="assets/diagrams/target-mix-3.svg" width="456" height="406" alt="四张的损失均为零点六九三 nat，平均也是零点六九三。" /></figure>
<p><strong>照顾了南，却更常亏在北</strong>「南」比之前便宜了；可是三张「北」的代价都升高，平均比上一轮大。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="target-mix-4" title="4 / 4　把两项的概率颠倒"><img src="assets/diagrams/target-mix-4.svg" width="456" height="406" alt="北降到四分之一，南升到四分之三。三条长、一条短，平均一点一一二 nat。" /></figure>
<p><strong>还剩同样的两个概率</strong>3/4 和 1/4 都在，换了配对就不同。三张更常见的「北」全拿到小概率，平均代价继续升高。</p>
</div>
</div>
</form>

这也解释了为什么课堂里常把交叉熵和负对数似然连着说：**单个真实目标的交叉熵就是这一次观察的 NLL**。把这些数按真实计分次数平均，才得到平均 token 交叉熵。不能把模型自己的概率拿来给自己评分，也不能把全校消息里的「北」「南」频率当成每个前缀的答案。

<details>
<summary>写成公式：交叉熵、目标自身的熵和 A1 式 (16) 怎样对应？</summary>

同一前缀下，$q$ 表示目标，$p$ 表示预测。对目标概率为正的候选求和；若其中有预测概率为零的项，交叉熵为正无穷。

$$
H(q,p)=-\sum_{v:q(v)>0}q(v)\ln p(v).
$$

若 $q(y)=1$，只剩 $-\ln p(y)$。若按北、南排序，改用四张纸条的 $q=(3/4,1/4)$，预测恰等于目标时，交叉熵就是目标自身的**熵**：

$$
H(q,q)=-\tfrac34\ln\tfrac34-\tfrac14\ln\tfrac14\approx0.562335.
$$

预测对半分时，交叉熵为 $\ln 2\approx0.693147$；预测反过来是 $(1/4,3/4)$ 时，交叉熵约为 1.111641。这里把相同上下文的四次观察合起来，是因为四次使用同一行预测。

A1 §4.1 式 (16) 对数据集 $D$ 中每条长 $m+1$ 的记录都计 $m$ 个真实后继：

$$
\bar\ell=\frac{1}{|D|m}\sum_{x\in D}\sum_{i=1}^{m}
-\ln p_\theta(x_{i+1}\mid x_{1:i}).
$$

这里每项用自己的前缀，分母是样本条数乘每条目标数。若另行规定只考部分位置，就应连求和范围和分母一起改；不是把所有训练目标换成一份固定频率表。

</details>

## 6. 困惑度 2.15，是说手机每步有两个多选项吗？

设想另一部手机，三步给真实字的概率**次次相等**，但三次相乘还要是 1/10。每次应该给多少？大约 **0.4642**，因为它连乘三次约等于 0.1。取倒数得到 **2.1544**，这就是困惑度（PPL）。

如果每步都从 K 个候选里均匀分配，而真答案也在其中，每次就是 1/K，困惑度恰好等于 K。一般情况下，它只是按这个标准换算的**等效选择数**。即使每步只有两个候选，也能超过 2，因为有的真实答案得到的概率低于一半。

<form class="rag-reel" id="equal-odds" tabindex="-1" aria-labelledby="equal-odds-title">
<div class="rag-toolbar">
<strong id="equal-odds-title">把三次概率拉平，什么必须保持不变？</strong>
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
<figure class="diagram" id="equal-odds-full" title="全图 · 找三个相同的因子"><img src="assets/diagrams/equal-odds.svg" width="456" height="406" alt="二分之一、四分之一、五分之四的乘积与三个约零点四六四二的乘积同为零点一。倒数约二点一五四四。" /></figure>
<p><strong>保住乘积，不是保住总和</strong>每行满格都代表 1。先估计三根条要一起停在哪里，才能让整条消息和原来一样可能。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="equal-odds-1" title="1 / 4　把三次预测分别画出来"><img src="assets/diagrams/equal-odds-1.svg" width="456" height="406" alt="去、南、门各得零点五、零点二五、零点八。三项相乘是零点一。" /></figure>
<p><strong>先记住这条路的概率</strong>「南」最难猜，「门」最好猜。三项来自三行分布，条长无须相加为 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="equal-odds-2" title="2 / 4　试着改用算术平均"><img src="assets/diagrams/equal-odds-2.svg" width="456" height="406" alt="三条都变成约零点五一六七，乘积约零点一三七九，超过原来的零点一。" /></figure>
<p><strong>这个平均保住的是和</strong>三条长度加起来没有变，乘积却变大了。等于悄悄给原回复加了概率。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="equal-odds-3" title="3 / 4　用相同的因子乘回去"><img src="assets/diagrams/equal-odds-3.svg" width="456" height="406" alt="三条都落在约零点四六四二，连乘得到原来的零点一。" /></figure>
<p><strong>这才是几何平均</strong>从 0.1 开三次方，三条都比刚才短一点。每步这个概率的倒数约为 2.1544。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="equal-odds-4" title="4 / 4　换成两道算术平均相同的题"><img src="assets/diagrams/equal-odds-4.svg" width="456" height="406" alt="甲两步各二分之一，乙两步为四分之一与四分之三。乘积为四分之一与十六分之三，困惑度分别为二和约二点三零九。" /></figure>
<p><strong>少给真答案一次概率，有代价</strong>两组平均概率都是 1/2。乙的第一步更难，第二步虽然更容易，仍没把乘积补回来。</p>
</div>
</div>
</form>

所以先把**每个真实目标的损失**相加，再除以计分目标数，最后才做一次反变换。用自然对数就取指数 `exp`，用以 2 为底的对数就以 2 为底乘方。换单位不该改变 PPL。

<details>
<summary>从 A1 式 (18) 推到几何平均，顺便排除两个错误答案</summary>

令 $N>0$ 是真实计分次数，$p_t>0$ 是每次给真实目标的概率。由对数与指数互逆，

$$
\begin{aligned}
\mathrm{PPL}&=\exp\left(\frac1N\sum_{t=1}^{N}-\ln p_t\right)\\
&=\left(\prod_{t=1}^{N}p_t\right)^{-1/N}.
\end{aligned}
$$

「去南门」得到 $10^{1/3}\approx2.154435$。若先把三个概率算术平均再取倒数，得到 $60/31\approx1.935484$；若先各取倒数再算术平均，得到 $(2+4+1.25)/3\approx2.416667$。两者都不能让三个相同的概率乘回 1/10。

下列算术只使用直接给出的概率，不处理模型的分数或作业接口。

```python
import math

probabilities = [0.5, 0.25, 0.8]
nll = sum(-math.log(p) for p in probabilities)
mean_nll = nll / len(probabilities)
print(f"{nll:.6f} {mean_nll:.6f} {math.exp(mean_nll):.6f}")
```

三列应为 `2.302585 0.767528 2.154435`，依次是总损失、每目标平均损失和困惑度。

</details>

## 7. 只添一个填充格，为什么成绩竟然变好了？

把起点、三个字、结束符和一格填充放进六格长的记录。我们仍只考三个字。提示是给定条件，结束符这次不考，填充只是为了凑齐长度。**模型一个概率都没改，若用六格作分母，分数会怎样？**

<form class="rag-reel" id="valid-count" tabindex="-1" aria-labelledby="valid-count-title">
<div class="rag-toolbar">
<strong id="valid-count-title">把每一份损失和它的计数绑在一起</strong>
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
<figure class="diagram" id="valid-count-full" title="全图 · 六个存储格，只有三个目标"><img src="assets/diagrams/valid-count.svg" width="456" height="406" alt="起点、结束符和填充都不计，去南门贡献三份损失，平均用三作分母而不是六。" /></figure>
<p><strong>先圈要考的格子</strong>图上「终」是结束符，「填」是填充。上面数放了几格，下面数真的记了几笔。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="valid-count-1" title="1 / 4　只考三个字"><img src="assets/diagrams/valid-count-1.svg" width="456" height="406" alt="三根线把去、南、门送到计分栏，三项累计为 ln 10，除以三后困惑度约二点一五四。" /></figure>
<p><strong>分子和分母用同一批格</strong>每加入一个真实目标，就把这格的损失加进分子，给分母加 1。这里只连了三根线。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="valid-count-2" title="2 / 4　错把整条记录都数上"><img src="assets/diagrams/valid-count-2.svg" width="456" height="406" alt="分子仍只有三项，分母却从三变六，多出了三个没有损失的计数，困惑度降至约一点四六八。" /></figure>
<p><strong>白送了三道满分题</strong>相当于凭空添了三个零损失。平均损失被减半，连多加填充都会让成绩继续变好。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="valid-count-3" title="3 / 4　真的把结束符列为目标"><img src="assets/diagrams/valid-count-3.svg" width="456" height="406" alt="结束符概率设为二分之一，新增一项 ln 2。总损失成为 ln 20，计数成为四，困惑度约二点一一五。" /></figure>
<p><strong>这回连题目也改了</strong>要回答是否在「门」后立刻停笔，必须记下结束符的代价。分子、分母都改变，不能说只是改进了模型。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="valid-count-4" title="4 / 4　把所有目标都排除"><img src="assets/diagrams/valid-count-4.svg" width="456" height="406" alt="六格全部不计，损失没有任何项，计数为零，平均与困惑度均未定义。" /></figure>
<p><strong>没有考试，就没有均分</strong>可以给更大汇总贡献零损失、零计数。若汇总后仍无目标，就没有可报告的平均数，不能填 0 或 1。</p>
</div>
</div>
</form>

这条六格记录只是示意存储和计分的区别，不是 A1 要求的数据格式。部分位置不考时，累计的是**选中位置的条件损失**；条件里可以有未计分的提示。它不一定等于整条存储记录的负对数概率。

### 多个批次怎么合？把同一批题重新装袋试试

换一小组目标，特意让数字便于心算。甲批两格各得 1/2，乙批仅一格，得 1/8。换成比特就是 **1、1、3**。如果只把其中一格从甲批挪到乙批，前缀、答案和概率一个没变，最终成绩该变吗？

<form class="rag-reel" id="batch-weight" tabindex="-1" aria-labelledby="batch-weight-title">
<div class="rag-toolbar">
<strong id="batch-weight-title">三个目标装进两袋，谁该占两票？</strong>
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
<figure class="diagram" id="batch-weight-full" title="全图 · 同一组数据，三种算法"><img src="assets/diagrams/batch-weight.svg" width="456" height="406" alt="甲两项损失各一比特，乙一项三比特。平均批困惑度得五，平均批损失再还原得四，逐目标平均再还原约三点一七五。" /></figure>
<p><strong>先给三个目标各投一票</strong>两格各花 1 比特，另一格花 3 比特。看好代价高的那格：它本来只该占三分之一。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-weight-1" title="1 / 4　先把两批困惑度平均"><img src="assets/diagrams/batch-weight-1.svg" width="456" height="406" alt="甲批困惑度为二，乙批为八。直接算术平均得到五。" /></figure>
<p><strong>错在先还原再平均</strong>两批把损失各自还原成了 2 和 8。直接相加除以 2，既没按目标数加权，也没在可加的损失上平均。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-weight-2" title="2 / 4　先把两批均损失平均"><img src="assets/diagrams/batch-weight-2.svg" width="456" height="406" alt="两袋各分一半权重。甲两格各占四分之一，乙一格占二分之一，平均二比特，困惑度四。" /></figure>
<p><strong>还是多给乙一票</strong>现在单位改对了，权重却不对。1 比特和 3 比特各占一半，相当于把困难的那一格算了两次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-weight-3" title="3 / 4　拆开袋子，每格等权"><img src="assets/diagrams/batch-weight-3.svg" width="456" height="406" alt="三个目标各占三分之一，损失一加一加三共五比特，平均约一点六六七比特。" /></figure>
<p><strong>总共五比特，考了三次</strong>每格一票，平均是 5/3 比特。用 2 的 5/3 次方还原，得到约 3.1748，而不是 4 或 5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-weight-4" title="4 / 4　把第二格移进乙袋"><img src="assets/diagrams/batch-weight-4.svg" width="456" height="406" alt="甲一格，乙两格。三格等权仍得五比特除以三，批均值等权却变成一点五比特。" /></figure>
<p><strong>同一批题，别让分袋影响成绩</strong>重装后两袋均值是 1 与 2，直接平均又变成了 1.5。正确做法仍用总损失 5 和总计数 3。</p>
</div>
</div>
</form>

<details>
<summary>只存各批平均损失和计数，还能还原全体分数吗？</summary>

能。两批有效目标数是 $N_1,N_2$，平均损失为 $L_1,L_2$，先还原总损失，再合并：

$$
L=\frac{N_1L_1+N_2L_2}{N_1+N_2}.
$$

若有空批，直接累计该批零总损失和零计数，不用未定义的均值乘零。只有各批计数相同，直接平均批均值才普遍等价。即使计数相同，也不能一般地对批 PPL 取算术平均，因为指数不是线性函数。

图中正确的 $L=5/3$ bits/token，所以 $2^L\approx3.174802$。按自然对数算应为 $L=5\ln 2/3$ nat/token，再取 $\exp(L)$。若直接对 5/3 取自然指数，会错算成约 5.29449。重装时保持每个目标的上下文不变；真把句子截断或拼接，连条件概率也可能变。

</details>

## 8. 同样是 10%，为什么一个是 2.15，另一个是 3.16？

回到开头两部手机。甲把回复切成 `去 / 南 / 门`，乙切成 `去 / 南门`。假设乙给「去」1/2，接着给整个「南门」1/5。两条指定路径概率都是 **1/10**，所以总损失一样。甲除以 3，乙只除以 2。甲每格的平均代价更小，仅凭这个差异就能把困惑度拉开。

**再改一次：乙给整块「南门」的概率从 1/5 提到 1/4。哪部手机给指定回复的概率更高？按每词元困惑度排，还是它赢吗？**

<form class="rag-reel" id="byte-base" tabindex="-1" aria-labelledby="byte-base-title">
<div class="rag-toolbar">
<strong id="byte-base-title">并排画同一句话，先对齐字节边界</strong>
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
<figure class="diagram" id="byte-base-full" title="全图 · 同样九个字节，三格与两格"><img src="assets/diagrams/byte-base.svg" width="456" height="406" alt="去南门共九个 UTF-8 字节。甲分三格，乙把南门合成一格。路径同为十分之一，每词元困惑度分别约二点一五和三点一六。" /></figure>
<p><strong>一条边界少了，原文没短</strong>每个字各占三个字节。乙的第二块横跨六个字节，不能把它和甲的第二格当成同一道题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="byte-base-1" title="1 / 4　甲把三个字分开"><img src="assets/diagrams/byte-base-1.svg" width="456" height="406" alt="甲三格分别占三个字节，三个概率连乘为十分之一。按三格平均，困惑度约二点一五四。" /></figure>
<p><strong>每次只猜一个字</strong>三个目标，平均时要把 ln 10 分给三个位置。下面九格是固定的原文字节，不含提问、结束符和填充。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="byte-base-2" title="2 / 4　乙合并后两个字"><img src="assets/diagrams/byte-base-2.svg" width="456" height="406" alt="乙第二块南门跨六个字节，两项概率乘积仍为十分之一。按两格平均，困惑度约三点一六二。" /></figure>
<p><strong>第二次直接猜两个字</strong>分子完全一样，分母从三个词元变成两个。要让两个相同因子乘到 1/10，每个就得更小。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="byte-base-3" title="3 / 4　改用原文字节作分母"><img src="assets/diagrams/byte-base-3.svg" width="456" height="406" alt="甲、乙各用约三点三二二比特除以九个原文字节，均约零点三六九比特每字节。" /></figure>
<p><strong>这一次用同一把尺</strong>把总代价换成比特，再除以两边共同的九个原文字节。两条指定路径的结果重新相等。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="byte-base-4" title="4 / 4　提高乙对「南门」的概率"><img src="assets/diagrams/byte-base-4.svg" width="456" height="406" alt="乙路径概率从十分之一升至八分之一，整段只需三比特。乙每字节约零点三三三比特，更少；每词元困惑度约二点八二八，仍更高。" /></figure>
<p><strong>两个排名反过来了</strong>乙给指定路径更多概率，按字节算代价更低。若只按每词元困惑度从低到高排，仍会误选甲。</p>
</div>
</div>
</form>

比较不同切分时，可以把**总比特数除以同一段原文的字节数**。这里「去南门」没有标点或空格，按 UTF-8 编码共 9 字节。两条原路径都约为 **0.3691 bits/byte**。乙改良后是 3 ÷ 9，约 **0.3333 bits/byte**。字节和词元的边界甚至可以落在一个汉字内部，见 [L01 资料里拆开的「瓷」](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)。

但换分母不能修好所有比较。要固定原文与规范化、给定提示、可用的原文上下文与截断办法、文档边界、结束符和计分范围。若一边把难字删掉或把许多不同字都换成同一个未知符号，它做的已经不是同一道题。相同长度的 token 窗口也未必让两边看到同样多的原文。

<details>
<summary>只用 ASCII 的 ab 再算一遍；规范路径的概率就是字符串概率吗？</summary>

原文 `ab` 占两个 UTF-8 字节。分成 `[a,b]`，两个目标各得 1/2；合成 `[ab]`，整个词元得 1/4。两条指定编码路径的概率同为 1/4，总损失同为 2 比特。按词元平均分别是 1 和 2 bits/token，PPL 就是 **2 和 4**。若原文有 $M>0$ 个字节，自然对数算出的总损失换为每字节比特数：

$$
\mathrm{bits/byte}=\frac{\mathrm{NLL}}{M\ln 2}.
$$

这里两边都是 1 bit/byte。若一个模型内部有不止一条可生成同一字符串的词元路径，确定性编码器只给出其中一条。要得到完整字符串事件的概率，还要统一终止规则，对解码为该字符串的互斥完整路径求和。能把编码解回原文，不代表已经做过这次求和。上面的甲、乙属于不同计分方案，不能把两部手机给出的概率相加。

</details>

## 9. 分数更低，就一定更会回答吗？

先把两件事分开。训练集用来调模型参数，验证集用来挑方案，测试集留到方案定下再用。要是手机在训练时背过同一批回复，或者反复根据测试结果调参，分数就不再是对陌生消息的干净检验。即使把重复内容隔开，较低的 PPL 也只说明在约定条件下，平均给真实后继的对数概率更高。它不直接衡量约见地点是否说对，更不能保证一次采样就答对。

[看 L01 译稿 53:29–56:41 怎样区分内部比较和面向用户的评测](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=evaluate)。若回到[分词笔记里的双路径评分](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=score)，先画出同一段原文的起止位置，再圈出每边究竟计了几个目标。

<details>
<summary>「去南」后的门占 4/5，能直接说「去」后的门也占 4/5 吗？</summary>

不能。「去」之后紧接的是南或北。若问隔一格后是门的概率，要合并两条互斥路径：$1/4\times4/5+3/4\times1/5=7/20$。再乘首字「去」的 1/2，得到从起点写出「去南门」或「去北门」的总概率 7/40。[沿树把两条路分别乘完](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=path-tree)。

</details>

<details>
<summary>若把每一步都换成没有前缀的单字频率，还在用原来的链式分解吗？</summary>

不是。链式分解保留条件。把每一步都改成无条件频率，就把「去南」和「去北」后面的两种分布抹成了同一种。此时多了独立性假设。

</details>

<details>
<summary>两个真实目标各得 1/4。整条概率 1/16，困惑度就是 16 吗？</summary>

总损失是 $2\ln 4$，平均是 $\ln4\approx1.386294$ nat/token，困惑度是 4。16 是整条概率的倒数，还没开平方。[回到把概率拉平的例子](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=equal-odds)。

</details>

<details>
<summary>一批两个目标，平均损失 ln 2；一批一个目标，平均损失 ln 8。若困惑度算出 4 或 5，分别错在哪里？</summary>

4 是把两个批均值等权平均后取指数，5 是把两批 PPL 直接平均。应得 $\exp((2\ln 2+\ln 8)/3)\approx3.174802$。[把同样三格重新分袋](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=batch-weight)。

</details>

<details>
<summary>甲的 PPL 为 10，乙为 12，能直接推荐甲吗？</summary>

先核对语料、词表与切分、计分位置、提示和上下文、文档边界，以及是否隔离训练数据。约定一致才可说甲在这组目标上的平均损失更低。要推荐给同学用，还得测实际任务。[再看一次排名翻转](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=byte-base)。

</details>

## 来源与延伸阅读

- CS336 Staff，[CS336 Assignment 1 (basics): Building a Transformer LM](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，Spring 2026，Version 26.0.3，§4.1，印刷页 28–29：式 (16) 的逐目标平均、式 (17) 的真实后继概率与脚注 7、式 (18) 的困惑度。第一方软件及随附文档见 [Stanford University 的 MIT 许可](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/LICENSE)，不外推到第三方材料。
- Stanford CS336，Spring 2026，[L01 固定讲义的分词示例](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_01.py#L579-L678)，对照词元序列、编码往返、每词元字节数和 UTF-8。固定讲义是学期后的快照，不当作录像原话。正文的讲述定位取自 L01 译稿的字幕分段。
- 本页为编者先修，不是课堂译稿。纸条频率、条件树、分组、结束符和跨切分对照均为独立教学例，不是作业答案或实测结果。继续读 [L01：课程导论与分词](#/c/stanford-cs336-2026/lec/lec01?v=notes)。
