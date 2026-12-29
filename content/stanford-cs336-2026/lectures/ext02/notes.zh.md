---
title: 优化器与训练动态：梯度已经转向，参数为什么还往回走？
lectureId: ext02
kind: 编者专题，非 Stanford 官方讲次
source: CS336 Spring 2026 A1 v26.0.3；PyTorch 2.9 SGD 与 AdamW 文档；Attention Is All You Need v7 §5.3。
license: 单参数轨迹、预算、分步图和自测为编者自拟。A1 第一方文档 MIT 声明见页底。
status: 预先给定梯度的机制对照。图中小数按显示位取近似，不是训练结果、超参数推荐或作业实现。
---

# 优化器与训练动态：梯度已经转向，参数为什么还往回走？

**同一个参数，停在 0.8。** 继续算，下一批梯度是 −1，参数竟然降到约 0.78262。只读回权重，仍交给它 −1，参数却升到约 0.9。两边学习率都是 0.1。哪边把正负号写反了？

先不要改符号。把一个参数放回起点 1，依次递给它四张纸条：**+2、+2、−1、0**。纸条上是已经过分母、缩放与裁剪检查的梯度。用同一串数隔离更新规则的影响；真实训练的参数一旦走岔，后续算出的梯度也可能不同。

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

## 1. 只看今天的方向，还是带着昨天的惯性？

把参数画在纵轴上。普通随机梯度下降（SGD）每次从旧值里减去「学习率 × 当前梯度」。梯度为正，参数降低；梯度为负，参数升高。随机性来自抽到的批次，不是再额外掷一次骰子。

另一条路多带一个数，叫**动量缓冲**。每次先把旧数减半，再加上今天的梯度；最后减去「学习率 × 缓冲里的数」。初值为 0。先猜第三张纸条 −1 能不能扭转方向。

<form class="rag-reel" id="opt-turn" tabindex="-1" aria-labelledby="opt-turn-title">
<div class="rag-toolbar">
<strong id="opt-turn-title">第三步变号，第四步归零，两条线怎么走？</strong>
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
<figure class="diagram" id="opt-turn-full" title="沿横轴读四次更新"><img src="assets/diagrams/opt-turn.svg" width="464" height="366" alt="普通 SGD 从 1 走到 0.8、0.6、0.7、0.7，动量版到 0.8、0.5、0.45、0.425。" /></figure>
<p><strong>沿横轴读四次更新</strong>上面的数字是每步新来的梯度，线的高度是更新后的参数。绿线只看当前，紫虚线还记得前几步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-turn-1" title="1 / 4　第一张纸条是 +2"><img src="assets/diagrams/opt-turn-1.svg" width="464" height="366" alt="两条路线都从 1 降到 0.8。" /></figure>
<p><strong>第一张纸条是 +2</strong>旧缓冲里什么也没有。两边都减去 0.1 乘 2。只看这一步，分不出谁记住了历史。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-turn-2" title="2 / 4　再来一个 +2"><img src="assets/diagrams/opt-turn-2.svg" width="464" height="366" alt="绿色降到 0.6，紫色的缓冲变成 3，降到 0.5。" /></figure>
<p><strong>再来一个 +2</strong>紫线先留下上次的半份，也就是 1，再加新来的 2。它这次减的是 0.3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-turn-3" title="3 / 4　用 −1 试着掉头"><img src="assets/diagrams/opt-turn-3.svg" width="464" height="366" alt="绿线回升到 0.7；紫线把 3 减半再减 1，还剩正 0.5，降到 0.45。" /></figure>
<p><strong>用 −1 试着掉头</strong>普通 SGD 立刻掉头。对动量版而言，今天的反对票还没抵掉旧方向。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-turn-4" title="4 / 4　梯度变成零"><img src="assets/diagrams/opt-turn-4.svg" width="464" height="366" alt="绿线停在 0.7，紫线的缓冲从 0.5 减到 0.25，参数降到 0.425。" /></figure>
<p><strong>梯度变成零</strong>零梯度没有新推力，但并不会把上一步的缓冲擦掉。这里确实交进去一个零，不是跳过这次更新。</p>
</div>
</div>
</form>

动量能把连续同向的信号加起来，也能让交替的信号抵消。代价是转弯时可能继续走旧方向。它不保证每次都更稳定，更不保证每一步都使当前批的损失下降。

如果不清楚这些纸条从哪来，先看[反向传播](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-buffer)、[从数据到一次更新](#/c/stanford-cs336-2026/lec/bridge06?v=notes)和[不同阶段的梯度](#/c/stanford-cs336-2026/lec/ext01?v=notes&section=dx-find)。

<details>
<summary>把两条线写成等式，明确是哪一种动量</summary>

按最小化目标写。第 $t$ 次更新从 1 开始编号；$g_t$ 是在旧参数 $\theta_{t-1}$ 处算出并交给优化器的批均值梯度，$\eta_t$ 是这一次实际使用的学习率。暂时不加衰减。普通 SGD 为

$$
\theta_t=\theta_{t-1}-\eta_t g_t.
$$

动量版取 $b_0=0$，保留比例 $\mu=0.5$，不启用 dampening 或 Nesterov：

$$
b_t=\mu b_{t-1}+g_t,\qquad
\theta_t=\theta_{t-1}-\eta_t b_t.
$$

四次的 $b_t$ 为 2、3、0.5、0.25。这一格是带衰减的梯度和，不是位移。若第三个梯度是 −1.5，恰好抵消；比 −1.5 更负才会让这条线当场掉头。

</details>

### 把学习率乘进去再存起来，不也一样吗？

暂时只换第二步的学习率：从 0.1 提到 0.2。前两张纸条仍是 +2、+2。现在旧梯度该按今天的价算，还是留着昨天的价？

<form class="rag-reel" id="opt-unit" tabindex="-1" aria-labelledby="opt-unit-title">
<div class="rag-toolbar">
<strong id="opt-unit-title">同名的动量，缓冲区里是什么单位？</strong>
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
<figure class="diagram" id="opt-unit-full" title="把第二步拆成新旧两笔"><img src="assets/diagrams/opt-unit.svg" width="464" height="366" alt="第二步减去的量，整段乘新步长为 0.6，旧项带旧步长为 0.5，存指数均值为 0.3。" /></figure>
<p><strong>把第二步拆成新旧两笔</strong>实色是第一步留下来的贡献，浅色是第二步新加的贡献。比较的是第二步减多少，不是参数最后剩多少。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-unit-1" title="1 / 4　先让两种存法走一步"><img src="assets/diagrams/opt-unit-1.svg" width="464" height="366" alt="梯度和存法与位移存法，第一步都减 0.2，到 0.8。" /></figure>
<p><strong>先让两种存法走一步</strong>一种存梯度 2，另一种已经乘了 0.1，存下 0.2。两种存法暂时落在同一点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-unit-2" title="2 / 4　把新步长乘在外面"><img src="assets/diagrams/opt-unit-2.svg" width="464" height="366" alt="第二步用 0.2 乘整个缓冲 3，旧项贡献 0.2，新项贡献 0.4，到 0.2。" /></figure>
<p><strong>把新步长乘在外面</strong>这时上一轮的一半梯度也按新步长折算。两部分合起来减掉 0.6。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-unit-3" title="3 / 4　让旧位移保留原价"><img src="assets/diagrams/opt-unit-3.svg" width="464" height="366" alt="第一步位移大小 0.2 只留下 0.1，再加新项 0.4，第二步到 0.3。" /></figure>
<p><strong>让旧位移保留原价</strong>历史里已经带了旧学习率。今天加倍的只有新来的一笔，第二步少减了 0.1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-unit-4" title="4 / 4　如果存的是加权平均"><img src="assets/diagrams/opt-unit-4.svg" width="464" height="366" alt="均值版第一步到 0.9，第二步用 0.2 乘 1.5，落在 0.6。" /></figure>
<p><strong>如果存的是加权平均</strong>改成只收新梯度的一半，连第一步也变了。照抄同一个学习率，不能把三种缓冲看成一回事。</p>
</div>
</div>
</form>

<details>
<summary>PyTorch 的首步、dampening 和另外两种记法</summary>

PyTorch 2.9 的 SGD 文档把学习率乘在缓冲外。首步直接用第一份梯度初始化缓冲，之后才对新梯度乘 $1-\tau$，其中 $\tau$ 是 dampening。例：$\tau=0.25$，首步仍是 2，第二步为 $0.5\times2+0.75\times2=2.5$，不能从第一步就乘 0.75。图中取 $\tau=0$。

另一写法将步长放进历史：$w_t=\mu w_{t-1}+\eta_t g_t$，再从参数减去 $w_t$。同样从零起步，学习率恒定时 $w_t=\eta b_t$，学习率变化时一般不能这样换算。

若用指数均值 $u_t=\mu u_{t-1}+(1-\mu)g_t$，同样零初始化下 $u_t=(1-\mu)b_t$。这里它只有缓冲和的一半。比较框架先对齐状态定义和首步，再比较学习率。

</details>

## 2. 把同一张纸条，抄进两个不同的格子

恢复每步 0.1 的学习率，从 1 重新走四步。AdamW 的第一格 $m$ 记方向，第二格 $v$ 记最近的**平方大小**。先把解耦衰减系数明确设成 0，单独观察这两格。它们从 0 开始：

- 绿色的 $m$：保留旧值的一半，加上新梯度的一半。
- 紫色的 $v$：保留旧值的四分之三，加上新梯度平方的四分之一。

第三张纸条是 −1。它会让哪一格减少？试着先分清「新加的部分」和「格里的总量」。

<form class="rag-reel" id="opt-moments" tabindex="-1" aria-labelledby="opt-moments-title">
<div class="rag-toolbar">
<strong id="opt-moments-title">负数进两格，会不会都往左扣？</strong>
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
<figure class="diagram" id="opt-moments-full" title="先看符号，再看平方"><img src="assets/diagrams/opt-moments.svg" width="464" height="366" alt="一阶状态依次为 1、1.5、0.25、0.125，二阶依次为 1、1.75、1.5625、1.171875。" /></figure>
<p><strong>先看符号，再看平方</strong>每行是一张新纸条。播放后实色表示打折的旧量，浅色表示新加的正数；向左的箭头表示抵消。短竖线给出新落点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-moments-1" title="1 / 4　梯度 2 先平方成 4"><img src="assets/diagrams/opt-moments-1.svg" width="464" height="366" alt="第一格写入 2 的一半，第二格写入 4 的四分之一，结果都是 1。" /></figure>
<p><strong>梯度 2 先平方成 4</strong>数值碰巧相同，但第一格的单位是梯度，第二格的单位是梯度平方。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-moments-2" title="2 / 4　同一张纸条再来一次"><img src="assets/diagrams/opt-moments-2.svg" width="464" height="366" alt="一阶留下 0.5 再加 1；二阶留下 0.75 再加 1。" /></figure>
<p><strong>同一张纸条再来一次</strong>第一格成了 1.5，第二格成了 1.75。旧值保留得多，不代表新值也占得多。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-moments-3" title="3 / 4　负号只进第一格"><img src="assets/diagrams/opt-moments-3.svg" width="464" height="366" alt="一阶从留下的 0.75 扣 0.5 得 0.25；二阶从 1.3125 加 0.25 得 1.5625。" /></figure>
<p><strong>负号只进第一格</strong>新平方是正的，可它补不回打折减掉的部分，所以总量也下降了。别把下降解释成加了负平方。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-moments-4" title="4 / 4　零也会推进历史"><img src="assets/diagrams/opt-moments-4.svg" width="464" height="366" alt="新梯度为零，两个旧值分别乘二分之一和四分之三。" /></figure>
<p><strong>零也会推进历史</strong>一阶剩 0.125，二阶剩 1.171875。拿到零张量仍然算了一步，计数也要变。</p>
</div>
</div>
</form>

$v$ **不是方差**。前两张梯度一模一样，样本之间没有波动，平方却一直是 4。两格都按参数坐标分别保存，而不是全模型共用两个数。加上计数和参数组信息才是完整的优化器状态；状态精度和真实字节数还要看实现。[第 2 讲 66:47–69:20](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=optim)用 AdaGrad 的平方和讲历史，不等于这里的指数平均。另见[浮点表示](#/c/stanford-cs336-2026/lec/bridge07?v=notes)和[资源核算](#/c/stanford-cs336-2026/lec/bridge08?v=notes)。

<details>
<summary>从单个参数推广到向量</summary>

$0\le\beta_1,\beta_2<1$ 分别控制两格的保留比例，本例用 0.5 和 0.75 方便心算。初值 $m_0=v_0=0$，下面的平方、开方和相除都按坐标进行：

$$
\begin{aligned}
m_t&=\beta_1m_{t-1}+(1-\beta_1)g_t,\\
v_t&=\beta_2v_{t-1}+(1-\beta_2)g_t^2.
\end{aligned}
$$

第一格是一阶原始矩的指数估计，第二格是二阶原始矩的指数估计。没有减掉均值平方。若启用 AMSGrad，分母还涉及历史最大值；本例不开启。

</details>

## 3. 连续两次都是 2，为什么第一格一次也没到 2？

想象平均值是一整排座位。第一步只把一半座位给了新梯度，另一半还坐着初始的零。第二步，初始零的座位还剩四分之一。既然只想平均真正见过的梯度，就该除以**真正分给它们的权重总和**。这就是偏差校正。

<form class="rag-reel" id="opt-bias" tabindex="-1" aria-labelledby="opt-bias-title">
<div class="rag-toolbar">
<strong id="opt-bias-title">两格都从零开始，为什么不能除同一个数？</strong>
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
<figure class="diagram" id="opt-bias-full" title="灰色尾巴没有装过梯度"><img src="assets/diagrams/opt-bias.svg" width="464" height="366" alt="第一步两格已使用权重分别为一半和四分之一；走四步后分别为 0.9375 和约 0.6836。" /></figure>
<p><strong>灰色尾巴没有装过梯度</strong>每一条的总长度是 1。彩色小段从左到右是早到晚的梯度或平方，右边灰色仍属于初始零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-bias-1" title="1 / 4　第一步还没装满"><img src="assets/diagrams/opt-bias-1.svg" width="464" height="366" alt="m 为 1 除以 0.5 得 2；v 为 1 除以 0.25 得 4。" /></figure>
<p><strong>第一步还没装满</strong>两格都写着 1，却要还原成两个不同的数。先看清各自分了多少权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-bias-2" title="2 / 4　第二步，灰尾缩短"><img src="assets/diagrams/opt-bias-2.svg" width="464" height="366" alt="两格彩色部分分别变成 0.75 和 0.4375，校正后仍为 2 和 4。" /></figure>
<p><strong>第二步，灰尾缩短</strong>新旧纸条都是 +2。校正后，连续相同的输入没有凭空长大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-bias-3" title="3 / 4　第三步出现反向票"><img src="assets/diagrams/opt-bias-3.svg" width="464" height="366" alt="第一格除以 0.875 得约 0.2857，第二格除以 0.578125 得约 2.7027。" /></figure>
<p><strong>第三步出现反向票</strong>去掉的是零起点的影响，不是前两张正梯度。校正后第一格依然为正。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-bias-4" title="4 / 4　第四步收到零"><img src="assets/diagrams/opt-bias-4.svg" width="464" height="366" alt="校正后第一格约 0.1333，第二格约 1.7143。" /></figure>
<p><strong>第四步收到零</strong>这一次收到的零是货真价实的新观测，也要拿走它的权重。它不同于初始化占着的灰色位置。</p>
</div>
</div>
</form>

<details>
<summary>为什么除以 1 减 β 的 t 次方？它消除了哪种偏差？</summary>

展开第一格，来自第 $i$ 张纸条的权重为 $(1-\beta_1)\beta_1^{t-i}$。从 $i=1$ 加到 $t$，得到 $1-\beta_1^t$。第二格同理。对 $t\ge1$，记校正后的两格为

$$
\hat m_t=\frac{m_t}{1-\beta_1^t},\qquad
\hat v_t=\frac{v_t}{1-\beta_2^t}.
$$

若各步梯度期望相同，都是 $\bar g$，那么 $\mathbb E[m_t]=(1-\beta_1^t)\bar g$。二阶矩若稳定也有对应结论。这样校正零起点造成的偏小，不会消除噪声，也不保证组合成的比值无偏，非平稳时更不等于最新的梯度。$t=0$ 的校正分母为零。这里的 $t$ 数这份参数状态实际更新的次数，不强制所有调度接口都从 1 编号。

</details>

### 现在能算出 0.78262 了吗？

用校正后的第一格当分子。第二格是平方，开方后才与分子同单位。**先把分子除以这个尺度，再乘 0.1，从参数里减掉。** 为便于读图，主轨迹用根号外 $10^{-8}$ 的小量，表中略去它对末位以下的影响。

<form class="rag-reel" id="opt-step" tabindex="-1" aria-labelledby="opt-step-title">
<div class="rag-toolbar">
<strong id="opt-step-title">第三步明明拿到 −1，为什么仍减约 0.01738？</strong>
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
<figure class="diagram" id="opt-step-full" title="四张纸条换成四次位移"><img src="assets/diagrams/opt-step.svg" width="464" height="366" alt="前两步比值约 1，第三步约 0.1738，第四步约 0.1018，参数依次约 0.9、0.8、0.78262、0.77244。" /></figure>
<p><strong>四张纸条换成四次位移</strong>分母列显示校正二阶矩的平方根。下方数轴只放大 0.75 至 1 的区间，空心点是旧参数，蓝竖线是新参数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-step-1" title="1 / 4　两格都校正过了"><img src="assets/diagrams/opt-step-1.svg" width="464" height="366" alt="第一步分子 2，分母约 2，比值约 1，参数到 0.9。" /></figure>
<p><strong>两格都校正过了</strong>第一张梯度虽是 2，参数却只减了约 0.1。此时若换成 4，分子和分母都会跟着翻倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-step-2" title="2 / 4　第一格曾经变大"><img src="assets/diagrams/opt-step-2.svg" width="464" height="366" alt="第二步两格原值增大，但校正后的分子和分母仍约为 2，参数降到 0.8。" /></figure>
<p><strong>第一格曾经变大</strong>不是每一步都得走得更远。这里第二次的落点正是开头要恢复的检查点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-step-3" title="3 / 4　旧方向还占上风"><img src="assets/diagrams/opt-step-3.svg" width="464" height="366" alt="第三步分子约 0.2857，尺度约 1.644，正比值约 0.17379。" /></figure>
<p><strong>旧方向还占上风</strong>参数从 0.8 再减约 0.01738。当前梯度为负，控制位移符号的第一格却为正。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-step-4" title="4 / 4　零梯度并未清空两格"><img src="assets/diagrams/opt-step-4.svg" width="464" height="366" alt="第四步分子约 0.1333，尺度约 1.3093，参数再降到约 0.77244。" /></figure>
<p><strong>零梯度并未清空两格</strong>这一回还有约 0.01018 的位移。若根本没交梯度，便不是这条轨迹了。</p>
</div>
</div>
</form>

<details>
<summary>第三步的精确分数；为什么只验第一步容易漏错？</summary>

第三步有 $m_3=1/4$、$v_3=25/16$，校正后 $\hat m_3=2/7$、$\hat v_3=100/37$。忽略很小的 $\varepsilon$，方向是 $\sqrt{37}/35\approx0.17379$，位移为它的负十分之一。第四步校正后是 $2/15$ 和 $12/7$。

这个例子第一步恰好 $m_1/\sqrt{v_1}=1$，校正后也是 1。若漏了两处校正，第一步竟可能过关。第二步看原值相除，$1.5/\sqrt{1.75}\approx1.134$，而正确比值仍约为 1。再对照第三步的变号和第四步的零，才能区分更多错误。

</details>

## 4. 同样写一个 ε，为什么两个版本就差了一截？

把第一步单独取出来。为了把差异放大到肉眼可见，**只在这组对照里**把分母里的小量 $\varepsilon$ 改为 1。PyTorch 文档把它加在校正后的平方根外；A1 固定讲义把偏差校正折进步长，分母用的是未校正的平方根。填进去的数字一样，作用也一样吗？

<form class="rag-reel" id="opt-eps" tabindex="-1" aria-labelledby="opt-eps-title">
<div class="rag-toolbar">
<strong id="opt-eps-title">把两种写法都换算成分子 2，再比分母</strong>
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
<figure class="diagram" id="opt-eps-full" title="先统一单位"><img src="assets/diagrams/opt-eps.svg" width="464" height="366" alt="忽略小量、校正后加一、未校正根外加一、校正根内加一，方向大小依次为 1、约 0.667、0.5、约 0.894。" /></figure>
<p><strong>先统一单位</strong>上面两条共用满格 4，下面比值满格 1。黑线把原来的尺度和后来加的量分开。大号小量只用来辨认公式。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-eps-1" title="1 / 4　暂时忽略小量"><img src="assets/diagrams/opt-eps-1.svg" width="464" height="366" alt="校正后分子 2，平方根 2，比值为 1。" /></figure>
<p><strong>暂时忽略小量</strong>这里只因分母非零才可做这个对照。不能在全零历史上直接约掉分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-eps-2" title="2 / 4　加在校正后的根号外"><img src="assets/diagrams/opt-eps-2.svg" width="464" height="366" alt="PyTorch 口径的分母是 2 加 1，方向为三分之二。" /></figure>
<p><strong>加在校正后的根号外</strong>给校正后的尺度加一份，方向从 1 缩到约 0.667。这里比较的是乘学习率前的数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-eps-3" title="3 / 4　加在未校正的根号外"><img src="assets/diagrams/opt-eps-3.svg" width="464" height="366" alt="A1 第一步原始分母是 1 加 1；统一成分子 2 时分母为 4，方向为一半。" /></figure>
<p><strong>加在未校正的根号外</strong>第一步只分了四分之一的平方权重，开方是二分之一。换回同一口径，这个 1 的作用变成了 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-eps-4" title="4 / 4　再试一次错误移位"><img src="assets/diagrams/opt-eps-4.svg" width="464" height="366" alt="若换成根号内 4 加 1，开方后约 2.236，方向约 0.894。" /></figure>
<p><strong>再试一次错误移位</strong>根号内要加的是平方单位。随手把同一个数挪进去，又得到另一种算法。</p>
</div>
</div>
</form>

$\varepsilon$ 不是机器精度 `finfo.eps`，也不是修理 `NaN` 的开关。尺度比它大很多，影响才小。若整个梯度序列同时乘正数 $c$，分子和平方根都乘 $c$，但根号外的小量没有变，等于把它改成了 $\varepsilon/c$。只把某一步放大，连前两项的同比例变化也没有保证。把损失从平均换成求和还可能改动裁剪、溢出和衰减的相对作用。

<details>
<summary>把偏差校正移到步长时，哪一项要跟着换单位？</summary>

记 $c_1=1-\beta_1^t$、$c_2=1-\beta_2^t$。PyTorch 2.9 文档在不开 AMSGrad 时的自适应方向为 $a_t=\hat m_t/(\sqrt{\hat v_t}+\varepsilon_P)$。A1 v26.0.3 §4.3 算法 1 把 $\sqrt{c_2}/c_1$ 乘进数据项步长。单看这部分：

$$
\eta_t\frac{\sqrt{c_2}}{c_1}\frac{m_t}{\sqrt{v_t}+\varepsilon_A}
=\eta_t\frac{\hat m_t}{\sqrt{\hat v_t}+\varepsilon_A/\sqrt{c_2}}.
$$

因此要逐步一致，需要 $\varepsilon_P=\varepsilon_A/\sqrt{c_2}$，通常不是两个相同的常数。本例第一步 $c_2=1/4$。在足够大梯度下两者数值可能非常接近，不等于可以替换作业约定。A1 的衰减使用基础学习率，不用这个折入偏差校正的数据项步长。

</details>

## 5. 把权重往零拉，为什么不能总靠给梯度加一项？

恢复极小的 $\varepsilon$，仍只看第一张 +2。参数是 1，学习率 0.1，这次开一个很显眼的衰减系数 $\lambda=0.5$。想直接收缩旧参数，就减去 $0.1\times0.5\times1=0.05$。另一种做法是在损失里加 L2 惩罚，让梯度从 2 变成 2.5。两种做法在哪一步分家？

<form class="rag-reel" id="opt-decay" tabindex="-1" aria-labelledby="opt-decay-title">
<div class="rag-toolbar">
<strong id="opt-decay-title">0.5 走进了历史，还是只碰旧参数？</strong>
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
<figure class="diagram" id="opt-decay-full" title="先追 0.5 的去向"><img src="assets/diagrams/opt-decay.svg" width="464" height="366" alt="普通 SGD 配 L2 到 0.75，Adam 配 L2 约到 0.9，AdamW 约到 0.85，先更新后收缩约到 0.855。" /></figure>
<p><strong>先追 0.5 的去向</strong>全图条长表示本次减去的量。要弄清最后三条为何不同，依次看两格状态接收的是 2 还是 2.5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-decay-1" title="1 / 4　普通 SGD 可以合并"><img src="assets/diagrams/opt-decay-1.svg" width="464" height="366" alt="数据梯度 2 和惩罚梯度 0.5 相加，乘 0.1 减去 0.25。" /></figure>
<p><strong>普通 SGD 可以合并</strong>参数到 0.75。直接先收缩 0.05，再减数据项 0.2，也是 0.75。这里没有动量和自适应分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-decay-2" title="2 / 4　让 Adam 收到 2.5"><img src="assets/diagrams/opt-decay-2.svg" width="464" height="366" alt="惩罚进了梯度，两格原值变为 1.25 与 1.5625。" /></figure>
<p><strong>让 Adam 收到 2.5</strong>校正后分子和平方根都成了 2.5，比值约为 1。第一步只减约 0.1，惩罚还留在两格里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-decay-3" title="3 / 4　把收缩放在历史之外"><img src="assets/diagrams/opt-decay-3.svg" width="464" height="366" alt="AdamW 两格只见数据梯度 2，旧参数先缩成 0.95，再减约 0.1。" /></figure>
<p><strong>把收缩放在历史之外</strong>落点约 0.85。两格仍是原来的 1 和 1。所谓解耦，是把收缩从梯度统计里拿出去。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-decay-4" title="4 / 4　先减数据项再缩呢？"><img src="assets/diagrams/opt-decay-4.svg" width="464" height="366" alt="若从 1 先减到 0.9，再乘 0.95，得到约 0.855。" /></figure>
<p><strong>先减数据项再缩呢？</strong>最后才乘 0.95，会连刚才的数据位移也缩掉一截。这不是上一步的顺序。</p>
</div>
</div>
</form>

普通无动量 SGD 的等价性，不会自动延伸到带历史的更新。还要看哪些参数组参与衰减，尤其是偏置和归一化参数。别偷偷换了分组，再把结果归给优化器名字。[第 3 讲 61:23–64:04：权重衰减与学习率安排放在一起比较](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p50)

<details>
<summary>两种「拉回零」的等式与失效条件</summary>

对损失加 $\lambda\|\theta\|_2^2/2$，就会给数据梯度加 $\lambda\theta$。普通 SGD 满足

$$
\theta-\eta(g+\lambda\theta)=(1-\eta\lambda)\theta-\eta g.
$$

若中途还要做裁剪、动量或按坐标归一化，就不能直接把上式搬过去。PyTorch SGD 的 `weight_decay` 是把这项加入梯度；AdamW 则用数据梯度形成方向 $a_t$，参数为

$$
\theta_t=(1-\eta_t\lambda)\theta_{t-1}-\eta_t a_t.
$$

这里两路都从同一旧参数和已算好的数据梯度出发，不在衰减之后重新算梯度。若改成 $(1-\eta_t\lambda)(\theta_{t-1}-\eta_t a_t)$，就多出 $\eta_t^2\lambda a_t$，本例约为 0.005。

</details>

### 解耦了，为什么还要记学习率历史？

做一个干净的对照：从参数 1 和空历史重来，每次交给 AdamW 一个**零梯度张量**，保留正的小量和衰减。没有数据方向，只有收缩。每步都拿走现在的 5%，四步后还剩 80% 吗？

<form class="rag-reel" id="opt-product" tabindex="-1" aria-labelledby="opt-product-title">
<div class="rag-toolbar">
<strong id="opt-product-title">每步减去的是哪一个数的 5%？</strong>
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
<figure class="diagram" id="opt-product-full" title="同一系数，三种收缩量"><img src="assets/diagrams/opt-product.svg" width="464" height="366" alt="四次学习率 0.1 后约剩 0.81451，两次剩 0.9025，一次 0.2 则剩 0.9。" /></figure>
<p><strong>同一系数，三种收缩量</strong>小格里是每步保留的比例。最后两行连学习率之和都相同，但保留比例的乘积仍有一点差别。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-product-1" title="1 / 4　从整份 1 开始"><img src="assets/diagrams/opt-product-1.svg" width="464" height="366" alt="第一步减去 0.05，剩 0.95。" /></figure>
<p><strong>从整份 1 开始</strong>橙色是本次拿走的部分。没有把它放进历史，下一步只看剩下的参数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-product-2" title="2 / 4　第二次的底数变了"><img src="assets/diagrams/opt-product-2.svg" width="464" height="366" alt="对 0.95 再取百分之五，减去 0.0475，剩 0.9025。" /></figure>
<p><strong>第二次的底数变了</strong>不是再减一个固定的 0.05。少做一次更新，就少乘一次 0.95。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-product-3" title="3 / 4　第三次接着乘"><img src="assets/diagrams/opt-product-3.svg" width="464" height="366" alt="第三次得到 0.857375。" /></figure>
<p><strong>第三次接着乘</strong>每一步都在缩小，拿走的绝对量也越来越小。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-product-4" title="4 / 4　四次之后"><img src="assets/diagrams/opt-product-4.svg" width="464" height="366" alt="第四次约剩 0.81451，仍多于 0.8。" /></figure>
<p><strong>四次之后</strong>这是初始权重单独挨四次收缩的结果，不能拿它当作有数据和动量时的最终参数。</p>
</div>
</div>
</form>

<details>
<summary>什么时候可以只看学习率的和？</summary>

纯收缩保留 $\theta_0\prod_{t=1}^T(1-\eta_t\lambda)$。在各步 $0\le\eta_t\lambda\ll1$、累计二次误差足够小时，利用 $\ln(1-x)\approx-x$ 才近似为 $\theta_0\exp(-\lambda\sum_t\eta_t)$。当乘积中的因子为零会抹掉旧量，为负还会翻转符号，不能统称温和衰减。见[第 11 讲：同样词元预算下的累计收缩](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=decay-clock)。

</details>

## 6. 预热两步：第二次尝试，还是第二次真的更新？

把纸条放回产生它们的过程。每次先算两个微批，分别含 2、6 个有效目标。第二次尝试遇到非有限梯度，跳过更新；下一次成功才收到第二张 +2。假定失败后不重读该批，调度按成功更新计。第几次尝试会用到峰值学习率？

<form class="rag-reel" id="opt-clock" tabindex="-1" aria-labelledby="opt-clock-title">
<div class="rag-toolbar">
<strong id="opt-clock-title">哪一只钟在跳步时停下？</strong>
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
<figure class="diagram" id="opt-clock-full" title="同时数微批、尝试和成功更新"><img src="assets/diagrams/opt-clock.svg" width="464" height="366" alt="四次尝试共八个微批，第二次跳过，成功三次，读过 32 个目标，24 个进入实际更新。" /></figure>
<p><strong>同时数微批、尝试和成功更新</strong>小块和大块表示两批分别有 2、6 个目标。蓝条数读过的，绿条只数进入成功更新的。失败消耗了计算，但没有写入矩。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-clock-1" title="1 / 4　收齐两份，只走一步"><img src="assets/diagrams/opt-clock-1.svg" width="464" height="366" alt="读了 8 个目标，两个微批合成成功更新 1。" /></figure>
<p><strong>收齐两份，只走一步</strong>矩估计只接到一个合并后的梯度。不能把每个微批都当一次状态更新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-clock-2" title="2 / 4　第二次没能更新"><img src="assets/diagrams/opt-clock-2.svg" width="464" height="366" alt="读过的变为 16，成功编号停在 1，进入更新的仍是 8。" /></figure>
<p><strong>第二次没能更新</strong>这一步不改变参数和矩。按这里声明的时钟，预热也没有迈出第二步。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-clock-3" title="3 / 4　第三次才到峰值"><img src="assets/diagrams/opt-clock-3.svg" width="464" height="366" alt="读过 24 个，第二次成功累计用上 16 个目标。" /></figure>
<p><strong>第三次才到峰值</strong>现在才轮到第二张 +2。若预热两次成功更新，此刻才该到顶。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-clock-4" title="4 / 4　第四次收到 −1"><img src="assets/diagrams/opt-clock-4.svg" width="464" height="366" alt="累计读过 32 个目标，计入成功更新 24 个，更新编号为 3。" /></figure>
<p><strong>第四次收到 −1</strong>复查第三张纸条时，要找第四次尝试的日志。若只留一个叫 step 的数，就有可能找错批次。</p>
</div>
</div>
</form>

读过的有效目标与进入成功更新的有效目标，任选其一当横轴都要先声明。变长时要累加实际计分数；重复看到的目标重复计，去重语料量另报。若某个参数在一次成功更新里独自没拿到梯度，它自己的计数还可能与全局不同。见[缩放、跳步和窗口边界](#/c/stanford-cs336-2026/lec/ext01?v=notes&section=dx-window)。

### 把三种调度放到同一把横尺上

常数学习率让每张纸条都用同一个外部乘数，仍然不保证位移一样大。**预热**（warmup）则先用小步，再逐渐放大，避免在历史和数值尺度尚未适应时一上来就走大步。它做的是控制步长，不是校正零起点，更不能修复错标签、全遮挡或非法反向。

另做一组调度对照，不改写开头四步的常数学习率。把传给调度的编号记作 $j$，预热到 $j=2$，峰值 0.1。一条在 $j=6$ 降到 0.02 并保持，另一条过峰后按平方根倒数下降。**先猜 $j=4$：** 谁会更高？

<form class="rag-reel" id="opt-warm" tabindex="-1" aria-labelledby="opt-warm-title">
<div class="rag-toolbar">
<strong id="opt-warm-title">同样的峰值，后半段还能互换吗？</strong>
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
<figure class="diagram" id="opt-warm-full" title="看曲线，先读横轴"><img src="assets/diagrams/opt-warm.svg" width="464" height="366" alt="两条曲线在 2 到达 0.1，在 4 分别约为 0.06、0.0707，绿色在 6 以后保持 0.02。" /></figure>
<p><strong>看曲线，先读横轴</strong>这是为心算缩短的两条曲线。绿色采用有终点的余弦衰减；紫色虚线用同峰值的反平方根，不是原论文的实际步数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-warm-1" title="1 / 4　读零点和第一点"><img src="assets/diagrams/opt-warm-1.svg" width="464" height="366" alt="编号 0 为零，编号 1 取 0.05。" /></figure>
<p><strong>读零点和第一点</strong>如果第一次更新取编号 1，就用 0.05；若接口第一次拿到 0，起步值就不同。先问实际传入了哪个数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-warm-2" title="2 / 4　在 2 到顶"><img src="assets/diagrams/opt-warm-2.svg" width="464" height="366" alt="编号 2 时两条线重合在 0.1。" /></figure>
<p><strong>在 2 到顶</strong>若沿用前图按成功编号取值的协议，第三次尝试才碰到这个点。两格矩的校正不由这条曲线负责。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-warm-3" title="3 / 4　再走两步"><img src="assets/diagrams/opt-warm-3.svg" width="464" height="366" alt="编号 4，余弦线到 0.06，紫线约为 0.0707。" /></figure>
<p><strong>再走两步</strong>绿色正好处在峰值和下限的中点。紫色只是除以根号 2，还没减半。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-warm-4" title="4 / 4　越过余弦终点"><img src="assets/diagrams/opt-warm-4.svg" width="464" height="366" alt="编号 6 绿色到底，编号 8 仍为 0.02；紫色在 8 降到 0.05。" /></figure>
<p><strong>越过余弦终点</strong>余弦线提前停在 4，并不等于走完这套预算。紫线还会继续下降，没有在 6 停住。</p>
</div>
</div>
</form>

Vaswani 等的原方案用 Adam，预热 4,000 步后按反平方根下降。[第 3 讲资料 §10：原论文 §5.3 的两条候选线](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=warmup)给出原式和配置。固定 A1 §4.3–4.4 用 AdamW 和预热后余弦；它按 iteration 接收编号，不能自行换成词元进度。

<details>
<summary>图里的端点与中点怎样复算？</summary>

图中 $0\le j<2$ 取 $0.1j/2$；在 $2\le j\le6$，绿色取 $0.02+0.04[1+\cos(\pi(j-2)/4)]$，结束后保持 0.02。另一条在 $j\ge2$ 取 $0.1\sqrt{2/j}$，此前共用直线；零点不求倒数。这里只是给定数字的比较，不是两套配方实际效果的比较。

一份可解释的日志至少能把「本次尝试、成功编号、传入的 $j$、此次真正用到的学习率、下次准备使用的学习率」对上。若改按有效目标数 $U$ 报进度，可写 $r=U/U_{\rm budget}$，注明采用更新前还是更新后的计数，以及是否包含失败尝试。

</details>

## 7. 每批多读四倍，历史也变长了吗？

现在讨论一张纸条怎么做出来。每条序列有 128 个有效预测目标。小批量每步 8 条，大批量每步 32 条，都已经把累积的微批合并在内。下面不再跳步。仍用绿色第一格的保留比例 0.5。

<form class="rag-reel" id="opt-memory" tabindex="-1" aria-labelledby="opt-memory-title">
<div class="rag-toolbar">
<strong id="opt-memory-title">同一个旧梯度，再读 4096 个目标后还剩多少？</strong>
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
<figure class="diagram" id="opt-memory-full" title="按数据量截一刀"><img src="assets/diagrams/opt-memory.svg" width="464" height="366" alt="小批再读 4096 个目标走四步，原始贡献剩十六分之一；大批只走一步，剩一半。" /></figure>
<p><strong>按数据量截一刀</strong>上面数越过了几次更新边界，下面量第一格里某笔旧贡献相对于刚写入时还剩多少。这里看的是未校正的历史。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-memory-1" title="1 / 4　都过一次更新"><img src="assets/diagrams/opt-memory-1.svg" width="464" height="366" alt="小批读 1024 个，大批读 4096 个，旧贡献各剩一半。" /></figure>
<p><strong>都过一次更新</strong>衰减只看跨过几步，不直接数这一批有多长。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-memory-2" title="2 / 4　第二次再减半"><img src="assets/diagrams/opt-memory-2.svg" width="464" height="366" alt="两边分别多读 2048 和 8192 个目标，旧贡献都剩四分之一。" /></figure>
<p><strong>第二次再减半</strong>在步数轴上两条记忆一样长，换成数据轴就不同了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-memory-3" title="3 / 4　没有硬截止点"><img src="assets/diagrams/opt-memory-3.svg" width="464" height="366" alt="三步之后，小批读过 3072，大批读过 12288，原贡献还有八分之一。" /></figure>
<p><strong>没有硬截止点</strong>通常说的「记住几步」是一个量级。到了某一步，旧信息不会被突然清空。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-memory-4" title="4 / 4　四步只剩十六分之一"><img src="assets/diagrams/opt-memory-4.svg" width="464" height="366" alt="四步后小批读了 4096，大批读了 16384。" /></figure>
<p><strong>四步只剩十六分之一</strong>把小批这次和大批第一步比较，读过的量才相同。大批留下的是小批的八倍。</p>
</div>
</div>
</form>

<details>
<summary>换成常用的 β，怎么估计记忆长度？</summary>

在未校正的指数平均里，距今 $k$ 步的贡献相对写入时为 $\beta^k$。$0<\beta<1$ 时，半衰期为 $\ln(1/2)/\ln\beta$；量级估计 $1/(1-\beta)$ 则不是精确半衰期。$\beta=0.9,0.99,0.999$ 分别给出约 10、100、1000 步的量级。序列变长时要逐步累加实际计分的目标数，不能按张量槽位换算。

</details>

### 把两条训练曲线挪到同一个预算终点

小批更新 1,000 次。大批也跑 1,000 次，验证损失更低，就能说大批学得更省吗？

<form class="rag-reel" id="opt-batch" tabindex="-1" aria-labelledby="opt-batch-title">
<div class="rag-toolbar">
<strong id="opt-batch-title">对齐总量后，橙色预热段对齐了吗？</strong>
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
<figure class="diagram" id="opt-batch-full" title="同样读 1,024,000 个目标"><img src="assets/diagrams/opt-batch.svg" width="464" height="366" alt="批量 8 需要 1000 步，批量 32 需要 250 步；若都预热一成，则分别预热 100 与 25 步。" /></figure>
<p><strong>同样读 1,024,000 个目标</strong>橙段包含在总量里，不是额外加的训练量。先试着强制相同步数，再把数据量和预热份额分别对齐。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-batch-1" title="1 / 4　数每一步装多少"><img src="assets/diagrams/opt-batch-1.svg" width="464" height="366" alt="小批 8 条共 1024 个目标，大批 32 条共 4096 个目标。" /></figure>
<p><strong>数每一步装多少</strong>每格都是一条有效长度 128 的序列。若有填充或忽略标签，要先去掉那些不计分的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-batch-2" title="2 / 4　两边各走一千步"><img src="assets/diagrams/opt-batch-2.svg" width="464" height="366" alt="大批处理 4096000 个目标，小批为 1024000；前 100 步也差四倍。" /></figure>
<p><strong>两边各走一千步</strong>两条曲线在步数轴上走到同一处，不表示见过相同数量的训练目标。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-batch-3" title="3 / 4　把大批截到二百五十步"><img src="assets/diagrams/opt-batch-3.svg" width="464" height="366" alt="总量都为 1024000；若仍预热 100 步，则一边占 10%，另一边占 40%。" /></figure>
<p><strong>把大批截到二百五十步</strong>同一个预热步数占掉了大批将近一半的预算。只对齐终点，还没有对齐学习率进度。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-batch-4" title="4 / 4　再对齐橙段"><img src="assets/diagrams/opt-batch-4.svg" width="464" height="366" alt="把大批预热改为 25 步，两边预热都处理 102400 个目标。" /></figure>
<p><strong>再对齐橙段</strong>这只对齐了预热份额。历史按步衰减，步数和累计收缩都可能不同，仍不能宣布更新过程等价。</p>
</div>
</div>
</form>

[第 11 讲 08:16–09:59：固定批量的一列怎么读](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p11)。改变批量还会改变梯度噪声。独立同分布、有限方差时，均值的噪声方差随样本数按倒数下降；同一段文字里的词元往往相关。不能把「批量翻倍，学习率必翻倍」当成定律。

<details>
<summary>只用 CPU 整数算术复算总量和预热</summary>

若 $K$ 次更新，每步 $B$ 条、每条 $S$ 个有效目标，$U=KBS$。变长时改用 $U=\sum_{t=1}^K n_t$，其中 $n_t$ 是第 $t$ 次更新包含的有效目标总数。本例整除，没有残余窗口。

```python
length = 128
budget = 8 * length * 1000
for batch in (8, 32):
    per_step = batch * length
    updates = budget // per_step
    print(batch, per_step, updates, 100 * per_step)
```

两行是 `8 1024 1000 102400` 和 `32 4096 250 409600`。最后一列强制两边都预热 100 步，正是图中第三步的错位。若优先匹配训练量，先说清是否允许最后一批不满额或稍微超出预算。

</details>

### 是同样多的训练目标，还是同样长的时间？

再加一个假设：小批一步用 1 秒，大批一步用 2 秒，忽略评估和保存开销。大批单步慢一倍，你会选哪边先完成上面的预算？

<form class="rag-reel" id="opt-budget" tabindex="-1" aria-labelledby="opt-budget-title">
<div class="rag-toolbar">
<strong id="opt-budget-title">每步慢一倍，整趟为什么只用一半时间？</strong>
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
<figure class="diagram" id="opt-budget-full" title="先选要固定的量"><img src="assets/diagrams/opt-budget.svg" width="464" height="366" alt="小批与大批每步 1 秒和 2 秒，同量总耗时 1000 与 500 秒；固定 500 秒则读 512000 与 1024000 个目标。" /></figure>
<p><strong>先选要固定的量</strong>这里的用时全是假设，不是硬件实测。每对条只在同一行比较，不跨行拿秒数和目标数比长度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-budget-1" title="1 / 4　固定一步"><img src="assets/diagrams/opt-budget-1.svg" width="464" height="366" alt="小批一步耗时 1 秒，大批一步耗时 2 秒。" /></figure>
<p><strong>固定一步</strong>如果只报每步几秒，小批赢了。可是这一步交出来的工作量不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-budget-2" title="2 / 4　换成每秒"><img src="assets/diagrams/opt-budget-2.svg" width="464" height="366" alt="小批每秒 1024 个目标，大批每秒 2048 个。" /></figure>
<p><strong>换成每秒</strong>大批每步多装四倍，只慢两倍，所以每秒处理的量反而翻倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-budget-3" title="3 / 4　对齐目标总量"><img src="assets/diagrams/opt-budget-3.svg" width="464" height="366" alt="同样处理 1024000 个目标，小批要 1000 秒，大批要 500 秒。" /></figure>
<p><strong>对齐目标总量</strong>用上图的 1000 步和 250 步，分别乘各自的单步时间。这还没比较模型质量。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-budget-4" title="4 / 4　固定墙钟五百秒"><img src="assets/diagrams/opt-budget-4.svg" width="464" height="366" alt="小批只读到 512000，大批读到 1024000。" /></figure>
<p><strong>固定墙钟五百秒</strong>同时间可以比验证表现，但要一起报读了多少数据。不能把这张图当作相同训练量下的质量结论。</p>
</div>
</div>
</form>

如果研究统计效率，固定有效目标和验证口径；如果研究同样算力能做什么，还要把模型大小、序列长度和注意力代价算进去，不机械套 $6ND$ 的参数主项估计。若关心墙钟收益，固定硬件、计时边界并报告吞吐。若问哪套配方调好后最好，给各方相当的搜索预算、多个随机种子和同一验证集，另报调参开销。[第 11 讲 43:39–45:00：为什么基线也得认真调](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p39)

## 8. 同一个 −1 走得短，是学习率变了，还是分母变了？

回到第三步，把学习率固定在 0.1，衰减重新关掉。原来的前两张是 +2、+2；只把它们换成 **+10、−2**。这样特意让第二步之后的第一格仍是 1.5。第三张两边都给 −1。第一格完全一样，位移还会不同吗？

<form class="rag-reel" id="opt-spike" tabindex="-1" aria-labelledby="opt-spike-title">
<div class="rag-toolbar">
<strong id="opt-spike-title">用两段历史隔离第二格的作用</strong>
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
<figure class="diagram" id="opt-spike-full" title="第一格一样，平方历史却不同"><img src="assets/diagrams/opt-spike.svg" width="464" height="366" alt="第三步一阶状态两边均为 0.25，校正平方根约 1.644 与 5.104，位移大小约 0.01738 与 0.00560。" /></figure>
<p><strong>第一格一样，平方历史却不同</strong>绿色用原来三张纸条，紫色只改前两张。第三步给相同梯度，比较本步位移，不要求前两步落在同一个参数值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-spike-1" title="1 / 4　换大第一张纸条"><img src="assets/diagrams/opt-spike-1.svg" width="464" height="366" alt="原来第一步 m 和 v 都是 1；对照变为 5 和 25。" /></figure>
<p><strong>换大第一张纸条</strong>平方把大信号放得更明显。只看这一步，分子和分母都变了，没法单独判断谁在起作用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-spike-2" title="2 / 4　把第一格重新对齐"><img src="assets/diagrams/opt-spike-2.svg" width="464" height="366" alt="第二张给负 2，紫色 m 变成 1.5，与原轨迹相同；v 仍为 19.75。" /></figure>
<p><strong>把第一格重新对齐</strong>紫色第一格留下 2.5 再扣 1；第二格却是 18.75 再加 1。负号不能撤回第一步的大平方。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-spike-3" title="3 / 4　递给两边同一个 −1"><img src="assets/diagrams/opt-spike-3.svg" width="464" height="366" alt="第三步两边 m 同为 0.25，v 分别为 1.5625 和 15.0625。" /></figure>
<p><strong>递给两边同一个 −1</strong>现在计数、学习率和第一格都一样。剩下不同的是分母里那一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-spike-4" title="4 / 4　比较实际减掉的量"><img src="assets/diagrams/opt-spike-4.svg" width="464" height="366" alt="更大的校正平方根使紫色的位移只有约 0.00560，绿色约 0.01738。" /></figure>
<p><strong>比较实际减掉的量</strong>若只记录梯度和学习率，会漏掉这次缩小。尖峰后应观察尺度怎样恢复，一次变小不证明训练永久停住。</p>
</div>
</div>
</form>

有了这次对照，再读日志就知道该补什么。按参数组留下实际学习率、梯度与一阶矩的范数、平方根尺度的分位数、更新前后的参数差；还要留几个关键坐标的**符号**，否则看不出变号。含衰减时把收缩与数据位移分开。

| 观察 | 先固定什么 | 再比什么 |
| --- | --- | --- |
| 预热到顶时损失突跳 | 同一批、同一起点与历史 | 查实际用到的编号和步长，只改峰值；勿同时换批量 |
| 梯度变号，参数仍向旧方向走 | 同一梯度，关掉衰减作对照 | 对比当前梯度和第一格的符号 |
| 尖峰后走得小 | 同一学习率、校正计数和分子 | 看第二格是否抬高，区别于学习率下降 |
| 大批按步数看起来更好 | 同一验证集和调参预算 | 分别改用有效目标和墙钟作横轴 |
| 读回权重后下一步反向了 | 同一参数、同一输入、同一学习率 | 逐项比矩、计数、调度与数据位置 |

<details>
<summary>再算一遍尖峰的分母和更新比</summary>

第三步的校正分子都是 $2/7$，第二格要除以 $1-0.75^3=37/64$。原轨迹 $v_3=25/16$，对照 $v_3=241/16$，所以两个平方根分别为 $\sqrt{100/37}$ 和 $\sqrt{964/37}$。忽略极小的 $\varepsilon$，位移大小之比为 $\sqrt{100/964}\approx0.322$。

若要量相对变化，参数组原范数非零时可报 $\rho_t=\|\Delta\theta_t\|_2/\|\theta_{t-1}\|_2$。原轨迹第三步约为 $0.01738/0.8=2.17\%$。零或近零参数另报绝对位移；不同层和不同训练阶段没有统一合格线。若前向或梯度本身异常，先回到[第一个失真的量](#/c/stanford-cs336-2026/lec/ext01?v=notes&section=dx-find)。

</details>

## 9. 回到 0.8：两份检查点到底差了什么？

把第二步结束的参数复制两份，明确让下一步都拿到 −1。第一份接着用原先两格和计数，第二份只带权重。你现在能预判两个箭头的方向了吗？

<form class="rag-reel" id="opt-resume" tabindex="-1" aria-labelledby="opt-resume-title">
<div class="rag-toolbar">
<strong id="opt-resume-title">不改参数、不改梯度，只换恢复的状态</strong>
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
<figure class="diagram" id="opt-resume-full" title="两种落点都算得通"><img src="assets/diagrams/opt-resume.svg" width="464" height="366" alt="参数约 0.8，完整恢复后减到约 0.78262，只恢复参数则加到约 0.9。" /></figure>
<p><strong>两种落点都算得通</strong>左边是减小，右边是增大。两条路起点、数据梯度和学习率完全相同，不同的是更新前的记忆。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="opt-resume-1" title="1 / 4　打开旧记录"><img src="assets/diagrams/opt-resume-1.svg" width="464" height="366" alt="第二步末参数约 0.8，一阶矩 1.5，二阶矩 1.75，计数 2。" /></figure>
<p><strong>打开旧记录</strong>下一张 −1 是这份状态的第三张纸条。若丢了旧格，看到的就只剩一个孤立数字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="opt-resume-2" title="2 / 4　带着历史继续"><img src="assets/diagrams/opt-resume-2.svg" width="464" height="366" alt="第三步 m 为 0.25，v 为 1.5625，校正比值约正 0.17379。" /></figure>
<p><strong>带着历史继续</strong>虽然梯度是负的，历史仍让参数向左走，得到约 0.78262。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="opt-resume-3" title="3 / 4　只恢复权重"><img src="assets/diagrams/opt-resume-3.svg" width="464" height="366" alt="把负 1 当首张，得到 m 为负 0.5、v 为 0.25、计数 1，参数向右到约 0.9。" /></figure>
<p><strong>只恢复权重</strong>重新开始并没有算错符号。没有了前两步的正贡献，方向就随第一张新纸条走了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="opt-resume-4" title="4 / 4　只漏掉计数也不行"><img src="assets/diagrams/opt-resume-4.svg" width="464" height="366" alt="保留两格却用第一步的校正因子，比值约 0.2，参数到约 0.78。" /></figure>
<p><strong>只漏掉计数也不行</strong>方向看起来没问题，落点仍不对。对照恢复时不能只验损失，也不能只验矩张量。</p>
</div>
</div>
</form>

因此，开头两边都没写反符号。**权重相同只是从同一个位置出发，连同状态一起恢复，才有机会沿同一条路继续。** 再拿第四张纸条检验：若它真是一张零梯度，原轨迹会走到约 0.77244；若该参数 `.grad is None`，PyTorch 的这类优化器通常跳过它，仍停在约 0.78262，自己的计数也不前进。

<details>
<summary>恢复时，除了权重还要对齐哪些字段？</summary>

固定 A1 §5.2 要恢复模型、优化器和迭代编号。要逐步比对真实记录，再按所用机制对齐参数组与顺序、学习率调度、缩放器、数据游标及随机数状态。若在微批窗口中途存档，还要还原未用完的累积梯度、有效分母和窗口位置，或在明确的边界重来。

PyTorch 的优化器 `state_dict()` 包含逐参数 `state` 和 `param_groups`，不代替模型权重。加载时参数 ID 按组内顺序与实际参数配对，不能指望只靠同名自动纠偏。2.9 文档还特别提示先初始化学习率调度器，再加载优化器状态，以免已恢复的学习率被覆盖。最后对照恢复后第一步实际使用的学习率，而不只看配置文件。

</details>

## 10. 合上表格自己推一次

<details>
<summary>参数、当前梯度、学习率都相同，少恢复一份状态为什么还会反向？</summary>

接着旧状态，第三步的第一格为 $0.5\times1.5-0.5=0.25$；丢掉旧状态则是 $-0.5$。正分母改变大小，不会把这两个相反的符号变成相同。只丢计数也会改变偏差校正。

</details>

<details>
<summary>偏差已经校正过，为什么还要考虑预热？</summary>

校正补的是零初始化占用的权重，预热控制的是每次位移外面的学习率。即使第一步比值已经约为 1，乘 0.01 和乘 0.1 仍然差十倍。模型是否需要预热还要看具体条件。

</details>

<details>
<summary>第二格是方差吗？根号外的小量可以挪进去吗？</summary>

两次输入都为 2，方差为零，校正后的二阶原始矩却是 4。根号里是平方单位，根号外是梯度单位；同样加 1，分母会分别变为 $\sqrt5$ 和 3。[重看分母的四种长度](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-eps)

</details>

<details>
<summary>AdamW 已把衰减解耦，同一个系数为什么还会缩得不一样？</summary>

解耦表示不把收缩写进两格，不表示与学习率无关。纯收缩是每步保留比例的乘积；学习率轨迹、参与更新的次数或参数组改变，结果都会受影响。

</details>

<details>
<summary>批量变为四倍，总目标数不变，原先的 100 步预热还合适吗？</summary>

不能先验断定。原例的更新次数从 1000 变为 250，100 步预热占比从一成到四成。改成 25 步能对齐预热期的目标数，却没对齐记忆覆盖、收缩次数、噪声和硬件效率。先确定比较的是数据、计算量还是时间，再看验证结果。

</details>

## 来源、版本与使用范围

- 编者专题，无独立课堂。课堂时间取 Stanford Online 对应英文字幕与站内译稿的讲述区间，取整到秒，不作换页时刻。Percy Liang，[第 2 讲 recording 固定原件](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)内嵌 `lecture_02.py` 的优化器与 AdaGrad 段。Tatsunori Hashimoto，[第 3 讲第 50 页](https://cs336.stanford.edu/lectures/lecture_03.pdf#page=50)、[第 11 讲第 11 页](https://cs336.stanford.edu/lectures/lecture_11.pdf#page=11)和[第 39 页](https://cs336.stanford.edu/lectures/lecture_11.pdf#page=39)。
- CS336 Staff，[Assignment 1 (basics): Building a Transformer LM](https://raw.githubusercontent.com/stanford-cs336/assignment1-basics/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，Spring 2026 v26.0.3：§4.2 开头、§4.3 算法 1、§4.4、§5.2 检查点、§5.3 训练循环开头、§7.2 批量比较及 AI 工具政策。作业以固定版本为准，见 [A1 指导](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)与[公共资料](#/c/stanford-cs336-2026)。
- Ashish Vaswani 等，2017，*Attention Is All You Need*，[arXiv:1706.03762v7](https://arxiv.org/abs/1706.03762v7) §5.1–5.3、式 (3)。这里只辨别组批和学习率方案；§5.3 是编者选定的核心节，§5.1–5.2 是选读。[完整导读在第 3 讲资料](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=warmup)，不是原文翻译。
- PyTorch 贡献者，2.9 文档：[SGD](https://docs.pytorch.org/docs/2.9/generated/torch.optim.SGD.html)、[AdamW](https://docs.pytorch.org/docs/2.9/generated/torch.optim.AdamW.html) 的公式、参数、动量说明、`state_dict` 与加载警告，以及 [zero_grad](https://docs.pytorch.org/docs/2.9/generated/torch.optim.Optimizer.zero_grad.html)。文档链接的源码标记为 v2.9.1，不代表课程依赖。上游 [v2.9.0 LICENSE](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE) 不外推到文档站的全部资产。本文是自主机制对照，不另作 Adam 或 AdamW 论文精读。

### A1 第一方文档许可

[MIT](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/LICENSE)适用于第一方软件及配套文档，不含第三方论文、数据、图像和服务。以上自拟教学例不代表 Stanford 官方结论。

Copyright 2025 Stanford University

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
