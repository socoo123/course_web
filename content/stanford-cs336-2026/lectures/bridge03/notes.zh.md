---
title: 反向传播与自动微分：同样是 28 分，为什么梯度不同？
lectureId: bridge03
kind: 编者先修桥接，非 Stanford 官方讲次
before: lec03
source: PyTorch 2.9 自动微分文档、v2.9.0 广播说明；课程衔接见第 2、3 讲。
license: 计分器、反例、推导、图解和微例为编者原创；文档归相应作者。
status: 普通实数张量的一阶反向求导。数值按例中条件推算，非训练结果；文档版本不是课程环境要求。
---

# 反向传播与自动微分：同样是 28 分，为什么梯度不同？

你在调一个小游戏的计分器。旋钮 `x` 拧到 2，先把它平方，得到 **4 点能量**。基础分按每点 3 分算，奖励分按能量的平方算。屏幕上是 **12 + 16 = 28 分**。

现在想知道：把旋钮往右挪一点，分数对它有多敏感？两版程序都显示 28，一版报斜率 44，另一版只报 12。**只看分数，能找出哪根线接错了吗？**

## 1. 从 28 往回走，为什么起步写 1？

把能量叫 `u`，基础分叫 `a`，奖励分叫 `b`，总分叫 `L`。蓝箭头顺着运算走，算出分数。反过来问：如果总分本身多一点，总分会多几倍？当然是 **1 倍**。所以回程从 1 出发，不从 28 出发。

**先试着挡住右支。** 只看基础分，从 `x` 到 `u` 是平方，在 2 处斜率是 4；从 `u` 到 `a` 是乘 3。两段接起来，斜率是 4 × 3 = 12。现在让奖励分也跟着变。它该乘进这个 12，还是另外加一份？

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

<form class="rag-reel" id="bp-share" tabindex="-1" aria-labelledby="bp-share-title">
<div class="rag-toolbar">
<strong id="bp-share-title">一份能量用两次，回程要走几条路？</strong>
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
<figure class="diagram" id="bp-share-full" title="全图 · 沿路乘，回到同一个量时加"><img src="assets/shared-node-vjp.svg" width="480" height="462" alt="蓝箭头从 x 向下分到两支，绿色和紫色箭头向上送回 3 和 8；合计 11，再乘 4 得 44。" /></figure>
<p><strong>沿路乘，回到同一个量时加</strong>蓝线向下送数，彩色回箭头旁写的是这一步的斜率。先沿任意一条路从下往上读，再把另一条路算进来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-share-1" title="1 / 5　先算屏幕上显示的数"><img src="assets/bp-share-1.svg" width="480" height="462" alt="旋钮 2 平方得能量 4，向下分成基础分 12 和奖励分 16，汇入总分 28。" /></figure>
<p><strong>先算屏幕上显示的数</strong>能量只算一次。两条支路读的是同一个 4，不是两个能分开调整的旋钮。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-share-2" title="2 / 5　加法把 1 送到两边"><img src="assets/bp-share-2.svg" width="480" height="462" alt="总分的种子 1 沿两根回箭头到达 a 和 b，两边的局部斜率都是 1。" /></figure>
<p><strong>加法把 1 送到两边</strong>只改基础分 0.1，总分就改 0.1。只改奖励分也一样。加法传给每边的都是 1，不是平分成两份 0.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-share-3" title="3 / 5　基础分先送回 3"><img src="assets/bp-share-3.svg" width="480" height="462" alt="左支从 a 向上回到 u，乘以 3，暂时收到 3；右支还没计入。" /></figure>
<p><strong>基础分先送回 3</strong>每点能量值 3 分。把刚收到的 1 乘 3，写到能量旁。假如到这里就往回走，会漏掉谁？</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-share-4" title="4 / 5　奖励分再送回 8"><img src="assets/bp-share-4.svg" width="480" height="462" alt="右支从 b 向上回到 u，平方在 4 处的斜率是 8；两支回到同一处，得到 3 加 8 等于 11。" /></figure>
<p><strong>奖励分再送回 8</strong>奖励是能量的平方。在 4 处，斜率是 2 × 4 = 8。两支都因同一个能量变化，所以是 3 + 8，不是后来的 8 覆盖 3。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="bp-share-5" title="5 / 5　把合计数传回旋钮"><img src="assets/bp-share-5.svg" width="480" height="462" alt="从 u 回到 x 的箭头乘以平方在 2 处的斜率 4，最终得到 11 乘 4 等于 44。" /></figure>
<p><strong>把合计数传回旋钮</strong>总分对能量的斜率是 11，能量对旋钮的斜率是 4。合起来，旋钮多 0.001，总分大约多 0.044，不是多 44。</p>
</div>
</div>
</form>

这就是**反向传播**。前向传数，反向传的是“最终分数对这里的变化有多敏感”。这份从后面传来的敏感度叫**上游梯度**。同一个参数被不同词元、样本或分支使用时，每次使用都可能送回一份贡献。**复用的是同一个参数，不能只留最后一份。**

**自动微分**把实际执行的可微运算接成图，按每个运算的局部求导规则组合这些贡献。它没有替你拧旋钮。训练时，分数常换成要减小的损失；怎么利用梯度改参数，是优化器的工作。

<details>
<summary>为什么串联用乘法、分支用加法？能不背口诀吗？</summary>

设 $u=f(x)$，$a=g(u)$，$b=h(u)$，$L=a+b$。在可微点附近，用切线近似很小的变化：

$$
\begin{aligned}
\Delta u &\approx f'(x)\,\Delta x,\\
\Delta L &\approx g'(u)\,\Delta u+h'(u)\,\Delta u,\\
\frac{dL}{dx}&=\bigl(g'(u)+h'(u)\bigr)f'(x).
\end{aligned}
$$

写 $\bar u=\partial L/\partial u$，就是给“最后的分数对能量的斜率”起个短名字。回到上一步只需 $\bar x=\bar u f'(x)$。也可以分别算完两条路再加：$3\times4+8\times4=12+32=44$。

只取 $L=3x^2$ 时，在 2 处函数值和导数碰巧都是 12。在 3 处，函数值是 27，导数是 18。把值当成导数，只会在巧合处蒙对。

</details>

## 2. 奖励仍有 16 分，为什么斜率少了 32？

差别就在奖励分的输入。第一版写 `b = u.square()`，第二版写 `b = u.detach().square()`。后者给奖励分读的仍是 4，但求导时不再顺着这次读取回到 `u`。这就解释了为什么总分没变，旋钮却只收到基础分的 12。

再做个能分清故障的实验：给总分加一个初值为 0 的可调补分项 `p`，让它始终连着总分。每次都用全新的 `x` 和 `p`。**若两支都切断，`x.grad` 会自动填一个 0 吗？**

<form class="rag-reel" id="bp-cut" tabindex="-1" aria-labelledby="bp-cut-title">
<div class="rag-toolbar">
<strong id="bp-cut-title">断一支、断两支、接一条斜率为零的路</strong>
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
<figure class="diagram" id="bp-cut-full" title="全图 · 同为 28，回程有四种结果"><img src="assets/bp-cut.svg" width="480" height="446" alt="四行对照中，连通两支得到 44；只接基础分得到 12；两支断开时 x.grad 为 None；接回零倍项得到数值 0。" /></figure>
<p><strong>同为 28，回程有四种结果</strong>只看回程。叉号表示这条边不再连回能量。每次都保留补分项，因此四次都能从总分开始反传。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-cut-1" title="1 / 4　两份贡献都到达"><img src="assets/bp-cut-1.svg" width="480" height="446" alt="总分通过基础分和奖励分向能量传 3 和 8，合计 11 乘 4 回到 x；补分 p 得到 1。" /></figure>
<p><strong>两份贡献都到达</strong>沿原图算一次。补分是加法的第三项，单独得到 1，既不占走基础分的梯度，也不改变总分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-cut-2" title="2 / 4　只在奖励入口断开"><img src="assets/bp-cut-2.svg" width="480" height="446" alt="奖励到 u 的回箭头被截断；基础分仍传 3，经过斜率 4 后，x 得 12。" /></figure>
<p><strong>只在奖励入口断开</strong>奖励照样贡献 16 分，但反传不经过它到达能量。基础分这条路还在，3 × 4 = 12。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-cut-3" title="3 / 4　两条回路都断开"><img src="assets/bp-cut-3.svg" width="480" height="446" alt="基础分和奖励分到 u 的路都被截断，p 仍接到 1，x 的梯度槽为空。" /></figure>
<p><strong>两条回路都断开</strong>补分项使这次反向可以执行。全新的 x 一次贡献也没收到，所以它的槽是 None。如果连补分也没有，总分本身就不要求梯度了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-cut-4" title="4 / 4　另接一条零倍路"><img src="assets/bp-cut-4.svg" width="480" height="446" alt="总分新增一条经 0 乘 u 返回的通路，传回数值 0，再乘 4，x 的梯度槽里写入 0。" /></figure>
<p><strong>另接一条零倍路</strong>保留两处断点，只在总分里另加 0 × u。这次有一条可求导的路，只是局部斜率为零。收到 0 和什么也没收到不是同一种状态。</p>
</div>
</div>
</form>

**`None` 是存储状态，不是一个导数值。** 尚未反向、刚清空、没有连通的路径、查看了默认不留梯度的中间量，都可能看到它。反过来，梯度是零也不能断定程序错了：除乘零外，两路可能抵消，掩码、饱和或低精度也可能使结果为零。

<details>
<summary>在 CPU 上复现四种接法：为什么特意加 p？</summary>

```python
import torch

for mode in ("both", "base", "neither", "zero"):
    x = torch.tensor(2.0, requires_grad=True)
    p = torch.tensor(0.0, requires_grad=True)
    u = x.square()
    left = u if mode in ("both", "base") else u.detach()
    right = u if mode == "both" else u.detach()
    loss = p + 3 * left + right.square()
    if mode == "zero":
        loss = loss + 0 * u
    loss.backward()
    dx = None if x.grad is None else x.grad.item()
    print(mode, loss.item(), dx, p.grad.item())
```

四行的总分都是 `28.0`，`dx` 依次是 `44.0`、`12.0`、`None`、`0.0`，`p.grad` 都是 `1.0`。若第三行没有 `p`，且没有其他需要梯度的输入，在这个不要求梯度的总分上直接调用 `backward()` 会报错。给断开的值重新设 `requires_grad_()` 可以另起一个求导起点，接不回旧边。

`detach()` 返回的新张量与原张量共享存储。它不是数值快照；原地写入可能连另一边一起改，还可能破坏反向要用的值。见[内存语义](#/c/stanford-cs336-2026/lec/bridge05?v=notes)。

</details>

**先别把非有限值也叫作断路。** `NaN` 或 `inf` 已经是算出来的异常数。例如先做除零，再把那一项从最终求和中删掉，反向仍可能经过非法运算。应先挑出有效分母再除。若前向正常、反向却异常，还要查 `sqrt(0)` 这样的斜率奇点，详见[稳定计算与梯度诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)。

## 3. 左右各拧一点，为什么验不出 12？

拿不准时，可以在旋钮的两边各测一次，把分数差除以旋钮间距。这叫**中心差分**。现在用断掉奖励回路的程序做这个检查。先猜：重跑两遍前向，奖励会一直是 16 吗？

<form class="rag-reel" id="bp-probe" tabindex="-1" aria-labelledby="bp-probe-title">
<div class="rag-toolbar">
<strong id="bp-probe-title">只换一个条件：两次试探都重算奖励吗？</strong>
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
<figure class="diagram" id="bp-probe-full" title="全图 · 用同一把尺量两种变化"><img src="assets/bp-probe.svg" width="480" height="407" alt="横尺表示分数。重算奖励时两端是 23.8621 和 32.6781，固定奖励时缩为 26.83 和 29.23；同除以 0.2。" /></figure>
<p><strong>用同一把尺量两种变化</strong>两次试探的旋钮位置一样。上排每次都重算奖励，下排在两次试探中都用 16。哪排对应断掉奖励回路的局部问题？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-probe-1" title="1 / 4　先试左端 1.9"><img src="assets/bp-probe-1.svg" width="480" height="407" alt="在 28 左侧标出 23.8621；基础分 10.83 加奖励 13.0321。" /></figure>
<p><strong>先试左端 1.9</strong>能量是 3.61，基础分是 10.83，奖励是 13.0321。detach 不会让下一次前向沿用上一次的能量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-probe-2" title="2 / 4　右端也重算奖励"><img src="assets/bp-probe-2.svg" width="480" height="407" alt="右端 2.1 得到 32.6781，两端相距 8.816，除以 0.2 得 44.08。" /></figure>
<p><strong>右端也重算奖励</strong>能量变成 4.41，奖励也变成 19.4481。差分接近 44，是因为你量了两项一起改变时的斜率。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-probe-3" title="3 / 4　另开一排，把左端奖励锁在 16"><img src="assets/bp-probe-3.svg" width="480" height="407" alt="第二排左端从 23.8621 向 28 靠近至 26.83，只有基础分在变。" /></figure>
<p><strong>另开一排，把左端奖励锁在 16</strong>这次先在中心算好奖励 16，把同一个数交给两次试探。左端变成 10.83 + 16，不再用 13.0321。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-probe-4" title="4 / 4　右端也用同一个 16"><img src="assets/bp-probe-4.svg" width="480" height="407" alt="第二排右端移到 29.23，两端相距 2.4，除以 0.2 得 12。" /></figure>
<p><strong>右端也用同一个 16</strong>右端只把基础分换成 13.23。现在两端相减恰好消掉固定的奖励，量到的才是剩余路径的斜率。</p>
</div>
</div>
</form>

同样的前向数值，可以配不同的求导约定。`detach()` 让这一支在**本次求导**时按常量处理，并不会自动把以后的实验输入冻在 4。要验证这个局部问题，就得在试探时显式固定奖励。若本意是让奖励参与学习，应该接回原路，而不是把差分结果调成 12。

<details>
<summary>44.08 为什么不恰好是 44？</summary>

把两项都重算，函数是 $L(x)=3x^2+x^4$。在 2 处展开，左右各走 $h$，可得

$$
\frac{L(2+h)-L(2-h)}{2h}=44+8h^2.
$$

所以 $h=0.1$ 得到 44.08，改成 0.01 得到 44.0008。固定奖励后函数变成 $3x^2+16$，精确算术下中心差分恰好给 12。有限差分要重跑前向，步长太小还会受舍入和相减消去影响；在折点附近，左右也未必有相同斜率。自动微分不是对每个参数做这样的试探。

</details>

## 4. 屏幕分成两栏，反向到底在算谁的梯度？

先别合计。屏幕显示 `(a, b) = (12, 16)`。要问总分的斜率，就给两栏各 1 份；只关心基础分，就给 `(1, 0)`；要问“基础减奖励”，就给 `(1, −1)`。这对数叫**种子向量**。三次对同一旋钮求导，答案分别是 44、12 和 −20。

再给计分器加一个旋钮，才能看清**哪边合并、哪边保留**。用两个输入 `x₁ = 2`、`x₂ = 3`。第一栏把两数相乘，得 6；第二栏把第一数加上第二数的平方，得 11。目标改成“第一栏算两份，再扣第二栏一份”。先猜：哪个旋钮往右拧，反而会掉分？

<form class="rag-reel" id="bp-vjp" tabindex="-1" aria-labelledby="bp-vjp-title">
<div class="rag-toolbar">
<strong id="bp-vjp-title">两个输出各占几份，由谁决定？</strong>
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
<figure class="diagram" id="bp-vjp-full" title="全图 · 一行一个输出，一列一个旋钮"><img src="assets/bp-vjp.svg" width="480" height="446" alt="局部斜率第一行 3、2，第二行 1、6。两行分别乘 2 和负 1，按列加成 5 和负 2。" /></figure>
<p><strong>一行一个输出，一列一个旋钮</strong>先用左边的份数乘整行，再沿每一列向下加。剩下的两格属于两个输入，不再属于两栏得分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-vjp-1" title="1 / 4　先看不带权的斜率表"><img src="assets/bp-vjp-1.svg" width="480" height="446" alt="第一栏对两个旋钮的斜率为 3、2，第二栏为 1、6。" /></figure>
<p><strong>先看不带权的斜率表</strong>第一栏是相乘，拧一个旋钮时另一个就是它的斜率。第二栏对第一个旋钮斜率为 1，对第二个是 2 × 3 = 6。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-vjp-2" title="2 / 4　第一栏算双份"><img src="assets/bp-vjp-2.svg" width="480" height="446" alt="第一行两个局部斜率乘 2，向下送出 6、4。" /></figure>
<p><strong>第一栏算双份</strong>把第一行放大两倍。只看这一栏，两个旋钮都能加分。第二栏还没扣，别急着动旋钮。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-vjp-3" title="3 / 4　再扣掉第二栏"><img src="assets/bp-vjp-3.svg" width="480" height="446" alt="第二行乘负 1 后送出负 1、负 6，两列各自相加，得到 5、负 2。" /></figure>
<p><strong>再扣掉第二栏</strong>第一列 6 − 1 = 5。第二列 4 − 6 = −2。第二个旋钮让扣分项涨得更快，所以总效果是掉分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-vjp-4" title="4 / 4　把种子换成两个 1"><img src="assets/bp-vjp-4.svg" width="480" height="446" alt="第二行改为正贡献，第一行不再加倍；两列的合计改为 4、8。" /></figure>
<p><strong>把种子换成两个 1</strong>现在问的是两栏之和。虽然仍得到两个数，第二个已经从负变正。用全 1 来消除报错，可能悄悄换了问题。</p>
</div>
</div>
</form>

这张局部斜率表叫 **Jacobian**，也叫雅可比矩阵。指定种子后，把输出那一维加掉，只留下每个输入的贡献，叫**向量与雅可比矩阵的乘积**（VJP）。一次普通反传通常直接算乘积，不必建出整张大表。训练最后若已合成一个实数标量，种子 1 就够了。

<details>
<summary>用列向量写，为什么是转置？全 1 为什么不是整个矩阵？</summary>

设 $y=f(x)$ 有 $m$ 个输出、$n$ 个输入，$J_{ij}=\partial y_i/\partial x_j$。种子 $v$ 有 $m$ 个分量；它可以是后续标量损失对 $y$ 的梯度。把它固定在当前点：

$$
\bar x_j=\sum_{i=1}^{m}v_i J_{ij},\qquad \bar x=J^\top v\in\mathbb R^n.
$$

把结果横写就是 $v^\top J$。本例 $y=(x_1x_2,x_1+x_2^2)$：

$$
J=\begin{bmatrix}3&2\\1&6\end{bmatrix},\qquad
J^\top\begin{bmatrix}2\\-1\end{bmatrix}=
\begin{bmatrix}5\\-2\end{bmatrix}.
$$

全 1 只给两行之和。要分辨每一行，分别用 $(1,0)$ 和 $(0,1)$ 就能取回两行；如果分两次反向，要重新前向或有意保留所需的图。

</details>

## 5. 四处共用一个偏置，为什么不能再除以 4？

再把两个显示栏各加一个校准值 `bias = [0.5, −0.5]`，让它们在两场游戏、每场两轮里共用。输入形状是 `[2, 2, 2]`，三根轴依次是场次、轮次、栏位。偏置只有 `[2]`，前向却能在四处相加，叫**广播**。不熟悉轴的读法可先看[张量形状](#/c/stanford-cs336-2026/lec/bridge01?v=notes)。

现在给四次显示各自一对上游梯度。图里写的是**传回来的份数，不是校准值**。先盯住第一栏：`1、3、10、30` 该怎样回到同一个参数？

<form class="rag-reel" id="bp-bias" tabindex="-1" aria-labelledby="bp-bias-title">
<div class="rag-toolbar">
<strong id="bp-bias-title">四对数退回两个槽，哪根轴不能消掉？</strong>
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
<figure class="diagram" id="bp-bias-full" title="全图 · 同色才进同一个槽"><img src="assets/bp-bias.svg" width="480" height="421" alt="两场两轮共四个使用位置，第一列 1、3、10、30 汇成 44，第二列 2、4、20、40 汇成 66。" /></figure>
<p><strong>同色才进同一个槽</strong>蓝色始终是第一栏，紫色始终是第二栏。同一栏被用了四次，但只有一个可调的偏置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-bias-1" title="1 / 5　先从两个偏置分出去"><img src="assets/bp-bias-1.svg" width="480" height="421" alt="一对偏置分别被两场两轮读取，向四个显示位置送出同一对校准值。" /></figure>
<p><strong>先从两个偏置分出去</strong>不论哪场哪轮，第一栏加 0.5，第二栏减 0.5。这是逻辑上的复用，不要求另外存四套可训练参数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-bias-2" title="2 / 5　换方向，收四对上游数"><img src="assets/bp-bias-2.svg" width="480" height="421" alt="四处回传的上游分别是第一场的 1、2 和 3、4，第二场的 10、20 和 30、40。" /></figure>
<p><strong>换方向，收四对上游数</strong>加法对偏置的局部斜率是 1。每个位置收到多少，就把多少贡献给相应栏位。这里没有 0.5 倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-bias-3" title="3 / 5　每场先合两轮"><img src="assets/bp-bias-3.svg" width="480" height="421" alt="每场两条回路各自汇合，第一场得到 4、6，第二场得到 40、60。" /></figure>
<p><strong>每场先合两轮</strong>第一场按栏加，1 + 3 = 4，2 + 4 = 6。第二场得到 40、60。不能把一对里的两个栏位先加在一起。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-bias-4" title="4 / 5　再合两场"><img src="assets/bp-bias-4.svg" width="480" height="421" alt="两场的两对小计汇成一对偏置梯度，第一栏 44，第二栏 66。" /></figure>
<p><strong>再合两场</strong>第一栏收 4 + 40，第二栏收 6 + 60。形状从两场两轮两栏退回两栏。这里的 44 与单旋钮的 44 只是巧合。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="bp-bias-5" title="5 / 5　多除一次，尺度就变了"><img src="assets/bp-bias-5.svg" width="480" height="421" alt="同一把尺上，44 和 66 被额外除以 4，缩为 11 和 16.5。" /></figure>
<p><strong>多除一次，尺度就变了</strong>偏置复用了四次，不表示目标取了平均。若上游本来就带着均值分母，现在再除会把每一栏缩成应有的四分之一。</p>
</div>
</div>
</form>

原则是：**前向增加或从 1 扩开的轴，反向沿那些轴求和，恢复原形状。** 若原偏置是 `[1, 1, 2]`，结果也要保留前两个长度为 1 的轴。反过来，前向 `sum` 把数合起来，反向就把收到的梯度发给每个加数；`mean` 还要按实际平均的项数分。只平均有效词元时，分母不是填充后的总格数。

<details>
<summary>把场次、轮次换成 batch、time，写出一般式</summary>

令 $X$ 的形状为 $[B,T,D]$，$c$ 为 $[D]$ 的偏置，$Y_{itd}=X_{itd}+c_d$。记传回的数组为 $G=\partial L/\partial Y$。则

$$
\frac{\partial L}{\partial X_{itd}}=G_{itd},\qquad
\frac{\partial L}{\partial c_d}=\sum_{i=1}^B\sum_{t=1}^T G_{itd}.
$$

每个输入元素只在自己的位置出现一次，而 $c_d$ 出现在同一栏的每个位置。求和来自链式法则，不是自动选了一种损失归一化。本例各轴长度均为正。

</details>

<details>
<summary>CPU 微例：给两栏不同种子，再把四对数收回去</summary>

```python
import torch

x = torch.tensor([2.0, 3.0], requires_grad=True)
y = torch.stack((x[0] * x[1], x[0] + x[1].square()))
v = torch.tensor([2.0, -1.0])
(g,) = torch.autograd.grad(y, x, grad_outputs=v)
print(g.tolist(), x.grad is None)

bias = torch.tensor([0.5, -0.5], requires_grad=True)
base = torch.zeros((2, 2, 2))
upstream = torch.tensor([[[1.0, 2.0], [3.0, 4.0]],
                         [[10.0, 20.0], [30.0, 40.0]]])
(base + bias).backward(upstream)
print(bias.grad.tolist())
```

预期是 `[5.0, -2.0] True` 和 `[44.0, 66.0]`。第一段用 `autograd.grad` 把请求的乘积作为返回值拿走，不往这里的 `x.grad` 累加。第二段改用 `backward`，结果就留在 `bias.grad`。多元素输出要给与输出形状匹配的种子，别把输入的形状当成种子形状。

</details>

## 6. 计分器重算了一次，为什么还记着旧的 44？

回到第一张图。直接创建、要求梯度的 `x` 是**叶子**，由 `x.square()` 算出的 `u` 是**非叶子**。默认调用 `backward()`，参与这次求导且需要梯度的叶子会把贡献加到自己的 `.grad`。中间量需要把结果继续往前传，默认却不把结果留在自己的 `.grad`。

现在特意在反向前给 `u` 调用 `retain_grad()`，方便观察。算完 28 分这一轮，再用**同一个 `x`** 新算 `5 * x`，反向一次。你会读到 5，还是 49？

<form class="rag-reel" id="bp-buffer" tabindex="-1" aria-labelledby="bp-buffer-title">
<div class="rag-toolbar">
<strong id="bp-buffer-title">图重新画，旧梯度槽会自己清空吗？</strong>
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
<figure class="diagram" id="bp-buffer-full" title="全图 · 别把两种加法混在一起"><img src="assets/bp-buffer.svg" width="480" height="408" alt="第一次的两支在 u 汇成 11，x 存下 44；另一次新图带来 5 得 49，清空再算只留 5。" /></figure>
<p><strong>别把两种加法混在一起</strong>上面是当前图，下面是同一个叶子的存储槽。第一轮里要把路径加起来；跨轮是否还加旧数，则由你决定什么时候清槽。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-buffer-1" title="1 / 5　先给中间量留个位置"><img src="assets/bp-buffer-1.svg" width="480" height="408" alt="第一张图的 x 经过 u 分支得到 28；u 请求保留梯度，叶子 x 的槽尚为空。" /></figure>
<p><strong>先给中间量留个位置</strong>仅有前向，还没有梯度。给 u 留梯度不改变平方或加法的规则，只改变稍后能否从它自己的槽读到结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-buffer-2" title="2 / 5　同一张图合两条路"><img src="assets/bp-buffer-2.svg" width="480" height="408" alt="两支向 u 送回 3、8，u 留下 11；回到叶子 x 后，槽里存下 44。" /></figure>
<p><strong>同一张图合两条路</strong>第一次反向，经过 u 的总贡献是 11。即使去掉保留操作，x 仍能收到 44，只是默认不能从 u.grad 读到 11。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-buffer-3" title="3 / 5　新图只接一个乘法"><img src="assets/bp-buffer-3.svg" width="480" height="408" alt="原计算分支退场，替换成 x 乘 5 得 10 的新图，下面仍保留上一轮的 44。" /></figure>
<p><strong>新图只接一个乘法</strong>新的前向只算 5 × 2 = 10，不会因为上一轮用过平方就再算平方。叶子还是同一个对象，它的旧梯度也还在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bp-buffer-4" title="4 / 5　第二次反向再加 5"><img src="assets/bp-buffer-4.svg" width="480" height="408" alt="新图的斜率 5 进入叶子槽，条带从 44 延长到 49。" /></figure>
<p><strong>第二次反向再加 5</strong>第二次不是给 28 分再求一次导，而是给新算的 10 求导。它送来 5，和旧的 44 相加。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="bp-buffer-5" title="5 / 5　清掉旧槽，再建图反向"><img src="assets/bp-buffer-5.svg" width="480" height="408" alt="旧贡献条被清空，只留下新一次 5 乘 x 带来的 5。" /></figure>
<p><strong>清掉旧槽，再建图反向</strong>先令 x.grad 为 None，再重新计算 5 × x 并反向。这次只剩 5。若每个微批都这样清空，也会把本想保留的贡献删掉。</p>
</div>
</div>
</form>

<details>
<summary>CPU 微例：亲手区分图内求和与跨次累加</summary>

```python
import torch

x = torch.tensor(2.0, requires_grad=True)
u = x.square()
u.retain_grad()
loss = 3 * u + u.square()
loss.backward()
print(u.grad.item(), x.grad.item())

(5 * x).backward()
print(x.grad.item())

x.grad = None
(5 * x).backward()
print(x.grad.item())
```

三行依次应为 `11.0 44.0`、`49.0`、`5.0`。真实训练若要让几个微批合成一次更新，通常在这个有效批次开始前清梯度，按正确分母累积，再做一次更新；既不要每个微批都清，也不要把上一批的梯度混进来。[微批的分母和裁剪次序](#/c/stanford-cs336-2026/lec/ext01?v=notes)另有例子。

</details>

### 遇到空槽，按什么顺序查？

1. **对象对吗？** 看 `requires_grad`、`is_leaf`、`grad_fn`。`x` 是直接创建的叶子，`grad_fn` 为 `None`；`u` 有指向反向运算的入口。给结果另起变量名不会把它变成叶子。真正改变浮点类型的转换也可能产生非叶子。按 API 约定，不要求梯度的张量也算叶子，但这不代表它会收到梯度。
2. **路通吗？** 查本次实际走过的分支、`detach()` 和 `no_grad()` 的范围。`model.eval()` 改的是某些层的训练或评估行为，不关闭求导；`no_grad()` 不会自动切换层的模式。见[训练闭环](#/c/stanford-cs336-2026/lec/bridge06?v=notes)。
3. **你把结果留在哪儿？** `autograd.grad` 返回请求的结果；普通 `backward()` 默认累加到叶子。中间量想留一份，须在反向前 `retain_grad()`。再查是不是刚清了槽。可对照[第 2 讲保留中间梯度的演示](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=retain)。

`zero_grad(set_to_none=True)` 和把已有梯度填零有实际区别。PyTorch 优化器通常跳过梯度为 `None` 的参数；拿到零张量仍可能执行一步，已有动量或权重衰减仍可能让参数改变。见[优化器与训练动态](#/c/stanford-cs336-2026/lec/ext02?v=notes)。

<details>
<summary>反向之后还剩什么？三个名字相近的开关管什么？</summary>

前向按实际执行的运算建立新图。有的反向规则要用到前向的数，例如平方要知道输入才能算两倍输入。保存这些值要占内存，原地覆盖它们还可能触发版本检查。普通反向结束后，重算所需的保存内容通常会释放。即使变量还在，也不能指望同一张旧图总能再反向一次。

| 操作 | 留下什么 | 不会代劳的事 |
| --- | --- | --- |
| `u.retain_grad()` | 指定非叶子的梯度 | 不能保证旧图可再次反向 |
| `retain_graph=True` | 再次对这张图反向所需的内容 | 不清空参数梯度；需要时应在第一次释放前指定 |
| `create_graph=True` | 给求导运算本身建图，供更高阶求导 | 不代替选择观测对象和清梯度 |

只记录一次标量分数时，可以取 `loss.item()`，不用把每步仍连着图的张量长期存进日志列表。若用 `autograd.grad` 请求一个未参与计算的输入，默认会报错；显式允许未使用输入且不要求把缺失梯度物化为零时，才会得到对应的 `None`。这与读取叶子的 `.grad` 是两件事。

</details>

## 7. 多接一条直通路，梯度就不会消失了？

把能量单独拿出来，给它接一条直通路和一条倍率可变的支路，最后相加。这是最小的**残差连接**。直通路始终把 1 原样送回。分支若给 −1，总共能拿到多少？

<form class="rag-reel" id="bp-skip" tabindex="-1" aria-labelledby="bp-skip-title">
<div class="rag-toolbar">
<strong id="bp-skip-title">直通路没断，合计却能变成零</strong>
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
<figure class="diagram" id="bp-skip-full" title="全图 · 同一个 1，遇上三种分支"><img src="assets/bp-skip.svg" width="480" height="400" alt="直通斜率恒为 1，分支斜率依次为 2、0、负 1。合计分别为 3、1、0。" /></figure>
<p><strong>同一个 1，遇上三种分支</strong>以能量 u 为输入，比较三种倍率。下方数轴把两路贡献首尾相接，终点才是对 u 的总斜率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bp-skip-1" title="1 / 3　同方向时放大"><img src="assets/bp-skip-1.svg" width="480" height="400" alt="直通从 0 指到 1，分支再从 1 向右走 2，终点为 3；输出为 12。" /></figure>
<p><strong>同方向时放大</strong>直通送回 1，分支送回 2。两路一起，正好是前面基础分 3 × u 的斜率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bp-skip-2" title="2 / 3　分支贡献为零"><img src="assets/bp-skip-2.svg" width="480" height="400" alt="分支倍率降为 0，第二段缩为一点，终点停在 1；输出为 4。" /></figure>
<p><strong>分支贡献为零</strong>分支这次没有影响，直通仍有作用。输入略增，输出就增加同样多。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bp-skip-3" title="3 / 3　分支把直通抵消"><img src="assets/bp-skip-3.svg" width="480" height="400" alt="直通仍向右走 1，分支从 1 向左走回 0；输出为 0，合计斜率为 0。" /></figure>
<p><strong>分支把直通抵消</strong>分支现在做的是取反。直通加回多少，分支就减掉多少。路一直通着，却没有净变化。</p>
</div>
</div>
</form>

<details>
<summary>换成一整排特征，直通项还在吗？</summary>

设 $y=x+F(x)$，两项形状相同。用刚才的列向量约定，传回 $\bar y$ 时，$\bar x=\bar y+J_F(x)^\top\bar y$。第一项原样通过，第二项由分支的局部斜率决定。它可能增强第一项，也可能抵消。只有当这两项之间确实是直接相加、途中没有其他运算时，才这样拆。对照[第 3 讲把归一化移过加号](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=residual-route)。

</details>

## 换个条件，先在纸上预判

<details>
<summary>把奖励改成扣分，和切断奖励是一回事吗？</summary>

不是。改成 $L=3u-u^2$，在 $x=2$ 时两支传回 $3$ 和 $-8$，所以对旋钮的斜率是 $(3-8)\times4=-20$。切断原奖励的回路只是少了右支，对旋钮仍是 12。

</details>

<details>
<summary>两栏都给 1，能从结果分辨哪栏贡献了 6 吗？</summary>

不能。第二个旋钮只看到 $2+6=8$。例如 $3+5$ 也会给 8。要分开看，可分别给两栏单独的单位种子。

</details>

<details>
<summary>输入形状是 [2, 3, 4]，偏置是 [4]。对全部输出求均值，每个偏置收到多少？</summary>

一共 24 项，每项传回 $1/24$。每个偏置只对应自己的栏位，被用了 6 次，得到 $6/24=1/4$。不要再除一次 6。

</details>

<details>
<summary>去掉 u.retain_grad()，能量旁是空的，旋钮旁仍是 44，合理吗？</summary>

合理。11 必须经过这里，才能继续乘 4。是否把这份中间结果留给你查看，不决定这条通路是否存在。直接访问默认不保留梯度的非叶子还可能看到警告。

</details>

<details>
<summary>第一次反向就保留图，不清 x.grad，原来的 28 分再反向一次会读到什么？</summary>

若第一次已指定 `retain_graph=True`，同一图再次反向且中途没有修改参数，叶子收到另一个 44，合计 88。保留图不是清梯度。若第一次就释放了平方所需的保存值，第二次才指定保留已经太晚。

</details>

## 来源与阅读范围

这是一份编者先修练习，不是独立课堂或作业解答。图中分数、路径、数值核对与 CPU 微例都为自拟；只讨论普通实数张量、默认梯度模式下的一阶求导，另标出局部关闭求导的情形。

- PyTorch 贡献者，[Autograd mechanics](https://docs.pytorch.org/docs/2.9/notes/autograd.html)，2.9 文档。采用从 How autograd encodes the history 到 In-place correctness checks 的动态图、保存张量、不可微点、除零、梯度开关与模式说明；不涉及多线程、复数与钩子。
- PyTorch 2.9 API：[Tensor.is_leaf](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.is_leaf.html)、[Tensor.backward](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.backward.html)、[autograd.grad](https://docs.pytorch.org/docs/2.9/generated/torch.autograd.grad.html)、[Tensor.detach](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.detach.html)、[Optimizer.zero_grad](https://docs.pytorch.org/docs/2.9/generated/torch.optim.Optimizer.zero_grad.html)。分别用于叶子、种子与累加、返回值与未使用输入、共享存储、空梯度与零梯度。部分 API 页的源码链接指向 v2.9.1。
- PyTorch [Broadcasting semantics，v2.9.0](https://github.com/pytorch/pytorch/blob/v2.9.0/docs/source/notes/broadcasting.rst)说明前向广播；反向归约由上面的链式法则推得。[上游许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)不扩及第三方资料或课程录像。
- Stanford CS336 [第 2 讲固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_02.py#L485-L535)的 `gradients_basics` 和 `gradients_flops` 开头用于衔接中间梯度；固定稿为学期后修订，不当作录像逐字记录。
