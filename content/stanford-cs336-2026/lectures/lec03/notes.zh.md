---
source: Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · L03 Architectures, hyperparameters
video: Stanford Online · lVynu4bo1rY · 89:14
license: 点单情境、分步图和小模型算例为本站原创。课程、论文及其图表归各自作者。
status: 问题导向的自学笔记。算例按给定配置推算，非模型实测；讲述时间按英文字幕定位，并非换页时刻。
---

# 模型架构与超参数：从一张点单看懂 Transformer

**小满点热茶，阿青点冰水。小满要____。**

你大概不会填「冰水」。但从空格往回找，最近的饮品偏偏是它。模型怎样把「小满」和前面的「热茶」连起来？如果把存放历史记录的空间从 **12 KiB 压到 4 KiB**，它还看得见那杯热茶吗？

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

<form class="rag-reel" id="order-route" tabindex="-1" aria-labelledby="order-route-title">
<div class="rag-toolbar">
<strong id="order-route-title">小满要喝什么？</strong>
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
<figure class="diagram" id="order-route-full" title="两种读法，共用两条记录"><img src="assets/diagrams/order-route.svg" width="454" height="400" alt="小满点热茶，阿青点冰水。甲给热茶四分之三，乙给冰水四分之三。" /></figure>
<p><strong>先猜两个头会不会读得一样</strong>两条订单都摆在面前。一个头更看重人名，一个头偏向近处。点「播放」，先试一个会拿错杯子的办法。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="order-route-1" title="1 / 4　先拿最近的一杯"><img src="assets/diagrams/order-route-1.svg" width="454" height="400" alt="第 8 格前面最近的饮品是第 6 格冰水。" /></figure>
<p><strong>近，不一定对</strong>从「要」往前找，先碰到的是冰水。若只按距离选，阿青的饮品就给了小满。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="order-route-2" title="2 / 4　从提问里认出顾客"><img src="assets/diagrams/order-route-2.svg" width="454" height="400" alt="第 7 格和第 1 格都是小满。" /></figure>
<p><strong>用上一个词补全问题</strong>第 8 格只写了一个「要」。如果前一层已把第 7 格的名字带过来，这里就能问：小满点了什么？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="order-route-3" title="3 / 4　把人名与饮品连起来"><img src="assets/diagrams/order-route-3.svg" width="454" height="400" alt="第 3 格的热茶和第 1 格的小满在同一条点单里。" /></figure>
<p><strong>找带着名字的记录</strong>假设第 3 格已经读过左边的「小满」。它现在既能用人名供匹配，又能提供饮品信息。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="order-route-4" title="4 / 4　读同样的记录，分不同的份额"><img src="assets/diagrams/order-route-4.svg" width="454" height="400" alt="甲读热茶、冰水的份额为四分之三、四分之一，乙刚好相反。" /></figure>
<p><strong>同一对饮品，两组权重</strong>只比较这两杯，甲给热茶三份、冰水一份，乙反过来。两头的结果还要合起来用，才会影响下一个词。</p>
</div>
</div>
</form>

图里把这句话人为切成 8 格，每格算一个 **token**，标点不占格。真正的分词器未必这样切。后面一直用这张点单：**能不能读到，愿意读多少，存下来占多大空间，是三个不同的问题。**

## 1. 「要」这个字，怎么知道问的是小满？

每一格起初只有自己的编号。模型用编号从一张表里取一排数，这排数叫**向量**。本例取 96 个数，所以说模型的**宽度**是 96。模型有 4 层，每层都能在这排数上补充信息。

如果第 8 格的输入里只有「要」，它还分不清是谁要喝。前一层可以先让它读到第 7 格的「小满」。同样，第 3 格的「热茶」可以先从左边读到人名。到了下一层，两个位置就有条件对上了。这里说的是一种**可能学到的路径**，不是从真实模型里测出的分工。

**注意力（Attention）** 就是让一个位置从允许访问的其他位置和自己那里取信息。把一次读取拆成三个问题：

- **Q，查询**：我现在要找什么？例如「小满点过的饮品」。
- **K，键**：这条记录有什么特征可供匹配？例如它跟谁有关。
- **V，值**：如果读这条记录，实际取回什么？例如饮品的有关特征。

这三个字母代表从向量算出的三组数，模型里没有手填的「顾客姓名」栏。一个**头**有自己的一套打分和汇总过程。即使两个头拿到完全相同的 K 和 V，只要查询不同，给两杯饮品分的份额也能不同。[用课程资料里的动画跟着一次打分，看到底取回了什么。](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)

<details>
<summary>图里的 ¾ 是怎么用的？它等于输出「热茶」的概率吗？</summary>

不是。为了只看「按份额取回」这一步，暂时只让两条饮品记录参与。把热茶的值简化成一对数 (1, 0)，冰水的值简化成 (0, 1)。

甲分给热茶 ¾、冰水 ¼，取回的是 (0.75, 0.25)；乙反过来，取回 (0.25, 0.75)。这是给下一步用的两排特征。实际的模型还要合并各头、经过后续计算，最后才给词表里的候选词分配概率。

</details>

### 一层里，谁去读，谁来加工？

**注意力**能跨位置读。「要」借此读到「小满」。**前馈网络（MLP，也叫 FFN）** 则只加工当前格已有的那排数。8 格用的是同一套加工规则，但各算各的，MLP 不能自己跑去翻第 3 格。

<figure class="diagram" id="block-fork" title="同一层里，MLP 读的是哪一版？"><img src="assets/diagrams/block-fork.svg" width="620" height="321" alt="串行先把注意力结果加回输入，再交给 MLP；并行时输入分别送往两支，最后与原输入汇合。此图省略归一化。" /></figure>

想判断两种排法是不是等价，可以问：**这层刚读到的人名，这层的 MLP 能马上用吗？** 串行能，并行要等后面的层。并行可能让硬件把几次计算合起来做，却也改了信息传递的先后。[对照课件里的两种接线方式。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p27)

<details>
<summary>把图里的「回加」写成两行，顺便读懂括号</summary>

用 $x$ 表示本层输入，$A$ 表示注意力，$M$ 表示 MLP，$N$ 表示调整数值大小的归一化。括号从里面往外读，加号表示同一格、同一列的数相加。

串行先得到一份新状态 $u$，再加工它：

$$
u=x+A(N_1(x)),\qquad y=u+M(N_2(u)).
$$

一种共享归一化的并行写法是：

$$
y=x+A(N(x))+M(N(x)).
$$

只要看 $M$ 的输入是更新后的 $u$，还是原来的 $x$，就能分辨。这里省略了其他可选组件。

</details>

## 2. 新信息写进来，原来的内容怎么办？

想象「要」已经有了关于顾客的线索。下一层可以把新线索**加回去**，不用从头重写整排数。一直往下传的这份状态就是**残差流**；旁边负责提供增量的注意力或 MLP 叫**分支**。

如果数有时很大、有时很小，分支很难始终用同样的尺度工作。**归一化**就像调整刻度。把它放在什么地方，比叫它什么名字更重要。试一个极端情况：让分支不贡献任何新信息，只输出零。输入还能保持原样吗？

<form class="rag-reel" id="residual-route" tabindex="-1" aria-labelledby="residual-route-title">
<div class="rag-toolbar">
<strong id="residual-route-title">哪一条路能原样传递输入？</strong>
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
<figure class="diagram" id="residual-route-full" title="把归一化 N 移过加号"><img src="assets/lec03-residual-path.svg" width="454" height="435" alt="F 恒为零，归一化无偏置；三种结构中只有相加后再归一化会改变主路的输出。" /></figure>
<p><strong>沿着从左到右的直线找 N</strong>上面一支 F 这次不写新信息。N 表示按均方根调整大小。哪个加号后面还横着一道 N？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="residual-route-1" title="1 / 3　分支先调整大小"><img src="assets/diagrams/residual-route-1.svg" width="454" height="435" alt="输入分成两路，分支先经过 N 再经过 F，主路不变。" /></figure>
<p><strong>Pre：给分支一份调整过的输入</strong>直线上的 [1, 7] 没被动过。上面只送回来两个零，相加后仍是 [1, 7]。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="residual-route-2" title="2 / 3　相加后再调整"><img src="assets/diagrams/residual-route-2.svg" width="454" height="435" alt="第二行的 N 在加号之后，输入即使只加了零，也会被除以约 5。" /></figure>
<p><strong>Post：连原有的数也一起改</strong>加完还是 [1, 7]，但出口处要除以约 5，于是变成 [0.2, 1.4]。这是三条路径中唯一改变结果的一条。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="residual-route-3" title="3 / 3　只调整分支输出"><img src="assets/diagrams/residual-route-3.svg" width="454" height="435" alt="第三行 N 在 F 之后、加号之前，所以主路不变。" /></figure>
<p><strong>分支后：注意 N 仍在加号之前</strong>零向量经过这里的 N 仍是零。第一行和第三行在这个特例中相同；只要 F 真写入了信息，两者通常就不同。</p>
</div>
</div>
</form>

**看加号。** Pre-norm 先调整送给分支的那份副本，直路不动。经典 Post-norm 要等两路加完再调整。还有人把归一化放到分支末尾，虽然也是「后」，但没跨过加号。[看原讲怎样区分「分支之后」和「残差相加之后」。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p13)

这个区别在训练时也有用。模型要把末端的错误信号往回传，告诉早期的参数该怎么改。保留直路，就有一份信号不必层层经过归一化。它没有保证其他分支不会把信号放得太大，训练仍可能需要先用小学习率热身。

### 图里的 5 从哪里来？

只拿一格里的两个数 **1 和 7**。先不考虑额外的缩放和偏移。

- **RMSNorm**：先平方成 1 和 49，取平均得 25，开平方得 5。两个原数都除以 5，得到 **0.2 和 1.4**。
- **LayerNorm**：先减去平均数 4，变成 −3 和 3。再把这对数按同样方法缩放，得到 **−1 和 1**。

<figure class="diagram" id="norm-dots" title="LayerNorm 会让这对数分居零的两边"><img src="assets/diagrams/norm-dots.svg" width="622" height="270" alt="两个特征为 1 和 7，经 LayerNorm 近似为负一和一，经 RMSNorm 近似为零点二和一点四。第一行数轴与其余两行刻度不同。" /></figure>

把原来的两个数都加 3，再试一次。LayerNorm 减掉新均值后依然是 −3 和 3；RMSNorm 直接处理 4 和 10，结果就变了。前者去掉了整体偏移，后者保留了这方面的信息。两者都只在**这一个位置的特征之间**统计，不把小满和阿青混着平均。

<details>
<summary>对照课件公式：为什么分母里有平均，还有一个很小的数？</summary>

把一格的特征数记为 $d$，第 $i$ 个数记为 $x_i$。$\sum$ 表示把指定的数加起来，除以 $d$ 才得到平均。记均值为 $\mu$，方差为 $\sigma^2$：

$$
\mu=\frac{1}{d}\sum_i x_i,\qquad
\sigma^2=\frac1d\sum_i(x_i-\mu)^2.
$$

$\gamma$ 是每列可学习的缩放，$\beta$ 是可选的偏移。当所有输入都为零时，分母里的小正数 $\epsilon$ 防止除零。前面的心算取缩放为 1、偏移为 0，忽略这个微小修正。分支输出为零时仍保留它。

$$
\operatorname{LN}(x)_i=\gamma_i\frac{x_i-\mu}{\sqrt{\sigma^2+\epsilon}}+\beta_i
$$

$$
\operatorname{RMSNorm}(x)_i=\gamma_i\frac{x_i}{\sqrt{\frac{1}{d}\sum_j x_j^2+\epsilon}}
$$

[第 14 页](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p14)没有显式写出均方根里的平均因子。不要直接拿向量长度当均方根：仅在上面的两数例子里，前者是 $\sqrt{50}$，后者是 5。

</details>

<details>
<summary>再深一层：反向传递时，哪一项没经过归一化？</summary>

把分支写成 $F$。$J$ 表示局部变化率组成的矩阵，$I$ 表示不改变传入信号的恒等矩阵。各导数都在对应输入处求值。

$$
\begin{aligned}
y_{\rm pre}&=x+F(N(x)), &J_{\rm pre}&=I+J_FJ_N,\\
y_{\rm post}&=N(x+F(x)),&J_{\rm post}&=J_N(I+J_F).
\end{aligned}
$$

第三种 $y=x+N(F(x))$ 也有独立的 $I$ 项。反向传播用这些矩阵的转置乘上传来的梯度。第一、第三种的 $I$ 可以原样传回一份，但分支贡献仍可能增强或抵消它。[用小例子复习链式法则](#/c/stanford-cs336-2026/lec/bridge03?v=notes)。

</details>

为什么还要省掉均值或偏置？**少算几步和少等几秒并不等价。** 读出一整排数、处理、写回也花时间。能否把几次读写合到一起，比它占全模型多少次乘加更能解释某些场景的收益。[第 16 页把运算占比和耗时放在了一起。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p16)

## 3. 加一道门，为什么反而要把中间层做窄？

普通 MLP 先把 96 个数展开，逐个做一次非线性变换，再收回 96 个数。非线性变换也叫**激活函数**。例如 ReLU 直接把负数变成零；SiLU 则允许一些小的负值通过。

**SwiGLU** 多算一路。两路都从同一个输入出发，一路先经过 SiLU，然后与另一路**同一列乘同一列**。这样，另一路可以按当前输入调节每个特征的影响。

<figure class="diagram" id="gate-mix" title="激活函数管一条路，门控把两条路逐项相乘"><img src="assets/diagrams/gate-mix.svg" width="610" height="251" alt="ReLU 的负半轴为零，SiLU 保留小的负值。右边的三对示例值分别相乘，得到六、零和负一。" /></figure>

看右边第二列：一边是零，另一边多大都过不去。第三列的结果却能是负数。所以「门」只是比喻，不必是 0 到 1 之间的概率。[分清 SiLU 这条曲线和 SwiGLU 这整块结构。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p23)

现在做比较。用一张 96 行、384 列的权重表，可以把 96 个输入变成 384 个中间数。变回去还要一张反方向的表。如果新加的门也用这么宽的一张表，比较就不公平了。

<form class="rag-reel" id="gate-width" tabindex="-1" aria-labelledby="gate-width-title">
<div class="rag-toolbar">
<strong id="gate-width-title">六格预算，怎样多放一张矩阵？</strong>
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
<figure class="diagram" id="gate-width-full" title="两张宽表和三张窄表"><img src="assets/diagrams/gate-width.svg" width="454" height="447" alt="两个 96 乘 384 的矩阵与三个 96 乘 256 的矩阵，各含 73,728 个权重。直接加一张宽表会变成 110,592。" /></figure>
<p><strong>先数格子，不用背比例</strong>同样的 6 格，原来分给 2 张表。现在想分给 3 张，哪个尺寸可以缩？紫色是把结果送回原宽度的那张表。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gate-width-1" title="1 / 3　普通 MLP 用两张表"><img src="assets/diagrams/gate-width-1.svg" width="454" height="447" alt="一张上投影和一张下投影各占三格。" /></figure>
<p><strong>先定一个公平的起点</strong>把 96 个数变成 384 个数要一张表，再变回 96 要另一张。两张方向相反，但都占 3 格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gate-width-2" title="2 / 3　额外的一路也要权重"><img src="assets/diagrams/gate-width-2.svg" width="454" height="447" alt="如果中间宽度仍为 384，三张表需九格。" /></figure>
<p><strong>新增的门也要从输入读数据</strong>多出橙色的 3 格，原来 6 格的预算被用成 9 格。即使效果变好，也可能只是参数变多了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gate-width-3" title="3 / 3　三张表各占两格"><img src="assets/diagrams/gate-width-3.svg" width="454" height="447" alt="将宽度缩为 256 后，三张表共六格。" /></figure>
<p><strong>只缩中间，不缩两端</strong>每张分 2 格，中间宽度就从 384 降到 256。门控的两路一样宽，相乘后仍能投影回 96。</p>
</div>
</div>
</form>

普通版和缩窄后的门控版，各用 **73,728** 个权重。常见的「取原宽的三分之二」来自**把同一笔预算分给三张表**。如果真实硬件喜欢别的尺寸，可以再取整；这个比例不保证效果最好，也不保证两版用时相同。

<details>
<summary>从 384 算到 256，再看论文里的符号</summary>

宽度 96 不动。普通版用两张表，每张 96 × 384 个数。门控版要三张，每张只能分到 73,728 ÷ 3 = 24,576 个数；再除以 96，就剩 **256** 列。方向相反的最后一张表则有 256 行。

一般地，残差宽度是 $d$，原中间宽度是 $m_0$，新宽度是 $m$。不计偏置：

$$
2dm_0=3dm\quad\Rightarrow\quad m=\tfrac23 m_0.
$$

若 $m_0=4d$，就得到常见的 $m=8d/3$。$X$ 是把各位置叠在一起的输入，$W_a,W_g$ 把宽度从 $d$ 变到 $m$，$W_o$ 把它变回来。下面的 $\odot$ 就是图里同一列相乘：

$$
\begin{aligned}
\operatorname{SiLU}(u)&=u/(1+e^{-u}),\\
Y&=(\operatorname{SiLU}(XW_a)\odot XW_g)W_o.
\end{aligned}
$$

学习到的权重数量相同，仍然要分别看中间结果占多少空间、能否合并运算、每秒处理多少词。

</details>

值得模仿的是[课件里的实验设计](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p24)：先对齐参数，短训练重复几次，看改善是否大过随机波动。只看到一份用门控的大模型报告，不能把它的全部优势归给这道门。

## 4. 热茶隔得远，是分低，还是根本看不见？

把「要」放回第 8 格。它离热茶 5 格，离冰水 2 格。模型要利用这段距离，和模型能不能看见这两格，是两件事。

**位置编码影响怎么打分。** 想象把 Q 和 K 画成两根指针。RoPE（旋转位置编码）按所在位置转动指针。第 8 格和第 3 格如果一起往后挪两格，各多转相同的角度，两根指针之间的夹角就没变。这个比较里，重要的是相隔 5 格。[试着只转一根，再一起转两根。](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)

**窗口决定谁有资格参加。** 如果规定每格只能直接读自己和左边两格，第 8 格根本不能直接跟第 3 格比。再好的位置编码也打不开这条路。可要是连续有几层都这么读呢？

<form class="rag-reel" id="window-reach" tabindex="-1" aria-labelledby="window-reach-title">
<div class="rag-toolbar">
<strong id="window-reach-title">第几层才可能读到「热茶」？</strong>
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
<figure class="diagram" id="window-reach-full" title="三次接力，一次直达"><img src="assets/diagrams/window-reach.svg" width="466" height="449" alt="从第八格往回追，一层能追到 6，二层到 4，三层到 2。第三格热茶这时才进范围；一层全局则能直达。" /></figure>
<p><strong>读图时，从上往下倒推</strong>每往下一行，沿依赖关系回溯一层。带数字的格子都是可能的输入，箭头只挑一条能到热茶的路。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="window-reach-1" title="1 / 4　一层局部注意力"><img src="assets/diagrams/window-reach-1.svg" width="466" height="449" alt="最后一格可以直接读第六、七、八格。" /></figure>
<p><strong>最早只能看到冰水</strong>窗口里包含当前位置，向左还剩两个名额。刚好够到第 6 格，热茶在外面。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="window-reach-2" title="2 / 4　回溯两层"><img src="assets/diagrams/window-reach-2.svg" width="466" height="449" alt="两次回溯最多到第四格，仍然碰不到第三格。" /></figure>
<p><strong>别忘了第 6 格也读过别人</strong>从第 6 格再退两格，能到第 4 格。所有可走的路合起来覆盖 4 到 8，依然够不到第 3 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="window-reach-3" title="3 / 4　回溯三层"><img src="assets/diagrams/window-reach-3.svg" width="466" height="449" alt="第八格可以经第六格和第四格追到第三格。" /></figure>
<p><strong>第一次有路到热茶</strong>第 4 格能读到第 3 格。正着看，信息可从 3 传到 4、再到 6、最后到 8。第 1 格的名字还没进范围。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="window-reach-4" title="4 / 4　换成一层全局注意力"><img src="assets/diagrams/window-reach-4.svg" width="466" height="449" alt="第八格能直接看从第一格到自己的全部八个位置。" /></figure>
<p><strong>连第一格也能直接看了</strong>一层全局就打通所有过去位置。它提供一条更短的路，能否从热茶和冰水中选对，还得看学到的权重。</p>
</div>
</div>
</form>

第 3 格到第 8 格至少需要三次局部传递。注意，第 1 格的「小满」还要多走一步。**读得到饮品，未必读得到是谁点的。** 这也是为什么只检查答案里的某个词是否在窗口内，不能判断整件事能否答对。

同样是 4 层，可以让 3 层只读近处，另 1 层读全部过去。这样省下了不少远距离比较，还留了一次直接查找的机会。[看课堂里局部层和全局层怎样穿插。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p65) 有路可走只表示信息**可能**传来，不保证模型会把正确线索保留下来。

<details>
<summary>用八个格子数一遍：一共省下多少次位置比较？</summary>

只看一个查询头。全局因果注意力里，第 1 格有 1 个可见位置，第 2 格有 2 个……到第 8 格有 8 个，一层合计 **36 对**。窗口宽 3 时，逐行是 1、2、3、3、3、3、3、3，合计 **21 对**。

- 四层全局：4 × 36 = **144 对**。
- 三层局部、一层全局：3 × 21 + 36 = **99 对**。

数的是允许交互的位置对，不是某个实现实际执行的指令数。只要固定比例的层仍然全局比较，序列很长时就仍有一项随长度的平方增长。

</details>

<details>
<summary>窗口的通式，以及 RoPE 直觉成立的条件</summary>

这里窗口宽度 $w$ **包括当前位置**，一次最多向左移动 $w-1$ 格。只用这样的局部层，连续 $L$ 次最多覆盖 $1+L(w-1)$ 格，还要截到序列开头。把窗口定义为「能回看的历史步数」时，计数会差一格。

令序列长为 $T$，模型宽度为 $d$，各头总宽按 $d$ 计。若每 $r$ 层有一层全局且 $L$ 能被 $r$ 整除，窗口不超过序列长度，配对计算的量级为：

$$
O\!\left(\frac{L}{r}T^2d+\left(L-\frac{L}{r}\right)Twd\right).
$$

RoPE 的指针类比要求**固定旋转前的内容向量**。每对坐标有自己的转速，同一对里的 Q 和 K 按同一规律旋转。真实模型的输入会受前层和因果边界影响，整句挪动后的输出不一定不变。即使不用显式位置编码，因果掩码也已使前后位置的可见集合不同。详见[课件中的旋转示例](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p32)及[长上下文专题](#/c/stanford-cs336-2026/lec/ext03?v=notes)。

</details>

## 5. 写出「热茶」以后，还得把整句读一遍吗？

接下来固定为**四层都读全部过去**，只研究缓存。最初的 8 格已经给齐，模型能在每一层把这些位置并排处理，同时用因果掩码保证不偷看右边。这一步叫**预填**（prefill）。第 8 格处理完，就能给第 9 格的候选词打分了。

假设这次选中了「热茶」。要继续往后写，就得把「热茶」当成第 9 格新输入，去预测第 10 格。现在就多了一份新查询。旧位置从没看过第 9 格，它们的结果无需重算。

<figure class="diagram" id="decode-work" title="一层、一个头：每次只多算最后一行"><img src="assets/diagrams/decode-work.svg" width="620" height="362" alt="预填八个位置有三十六个可见位置对。处理第九个输入时，旧的格子无需再算，新一行要读八个历史位置及自身。" /></figure>

看右图底行。前 8 个紫格是新查询跟过去的比较，最后一个橙格是跟自己的比较。把上一轮留下来的东西展开看：

- **留下 K**，新问题才有东西可比。**留下 V**，比完才有东西可取。这就是每层的 **KV 缓存（KV cache）**。
- **旧 Q 不必留下**。它问的是旧问题。旧分数也不能代替这次的打分，图中淡灰的三角形只表示做过的工作，并非一张存进缓存的表。

省掉了重算，不等于省掉了读。第 9 格还要访问前 8 格的 K 和 V，生成越长，读的东西越多。模型参数也得参与每一步；小批量逐词生成时，等数据搬过来可能比做算术更费时间。[看原讲的增量计算示意和缓存纠错。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p59)

<details>
<summary>长度翻倍，是哪一部分接近四倍？</summary>

在普通多头注意力中，先假定查询总宽、键总宽、值总宽都是 $d$。$B$ 是同批序列数，$T$ 是每条的长度。一次乘加算两次浮点运算。

- 逐格投影：Q、K、V 和合并后的输出共四张方阵，大约 $8BTd^2$ 次。序列翻倍，处理的行数翻倍。
- 跨格读取：每个查询与各个键打分，再按份额合并值。按完整方阵算约 $4BT^2d$ 次。行和列一起翻倍，格子变成四倍。只计算因果三角会改变常数，增长趋势不变。

宽度的平方来自整张投影表；长度的平方来自位置两两配对。带着缓存**只追加一个位置**时，新增的只是最后一行。把所有生成步骤的读写量相加，不能当作这一步的耗时。[课件第 60 页](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p60)用的是简化的累计估算，实际表现还取决于实现、批量与硬件。

</details>

## 6. 六个头读历史，为什么只用两组缓存？

回到开头的两种读法：谁点了这杯，哪杯离得最近。人们完全可以拿着不同的问题，去读同一张订单。模型也可以让多个查询头共用一组 K 和 V。**共享的是记录，不是读记录时分配的权重。**

先算一组有多大。我们的模型有 6 个查询头，每头用 16 个数。每个位置、每一层、每个 KV 头各存 16 个 K 数值和 16 个 V 数值。每个数占 2 字节，因此一份是 **64 字节**。一组存完 8 格、4 层，正好是 **2,048 字节，即 2 KiB**。

<form class="rag-reel" id="kv-share" tabindex="-1" aria-labelledby="kv-share-title">
<div class="rag-toolbar">
<strong id="kv-share-title">六个头怎样分两组读？</strong>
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
<figure class="diagram" id="kv-share-full" title="同一份上下文，三种共享方式"><img src="assets/diagrams/kv-share.svg" width="454" height="448" alt="六个查询头共用两组 KV。每组覆盖四层八个位置，占 2 KiB。MHA、GQA、MQA 的缓存分别为 12、4、2 KiB。" /></figure>
<p><strong>先数上面的线，再数下面的格</strong>每个 Q 都要读过去。上图是分两组的方案。对比下面三行，用哪种方案能刚好装进 4 KiB，又保留尽可能多组？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-share-1" title="1 / 4　MHA：每头一组"><img src="assets/diagrams/kv-share-1.svg" width="454" height="448" alt="六个查询头分别读取自己的键和值，共需 12 KiB。" /></figure>
<p><strong>六套记录，互不共享</strong>六个头都能为历史位置保存自己的 K、V。每组占 2 KiB，一共 12 KiB，放不下。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-share-2" title="2 / 4　GQA：三头合用一组"><img src="assets/diagrams/kv-share-2.svg" width="454" height="448" alt="前三个查询头读第一组，后三个读第二组，共需 4 KiB。" /></figure>
<p><strong>保留六种读法，只留两套记录</strong>Q1、Q2、Q3 读同一组，后三个读另一组。六条线没少，缓存恰好从 12 KiB 降到 4 KiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-share-3" title="3 / 4　MQA：全部头共用"><img src="assets/diagrams/kv-share-3.svg" width="454" height="448" alt="六个查询头共用一组 K 和 V，缓存只剩 2 KiB。" /></figure>
<p><strong>还能再省一半</strong>这次所有头只读一套记录。每个头仍然可以分配不同的权重，但不能再为各组分别保存不同的特征。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-share-4" title="4 / 4　回到 4 KiB 的预算"><img src="assets/diagrams/kv-share-4.svg" width="454" height="448" alt="两组 KV 刚好装满 4 KiB，查询头仍有六个。" /></figure>
<p><strong>别把读法和记录混为一谈</strong>想保留尽可能多组，选两组。每次仍有六个查询头各自打分；能省下的是历史记录，不能据此说整台模型快了三倍。</p>
</div>
</div>
</form>

这就回答了开头的问题。**在 4 KiB 里，8 格一个也没删。** 用分组查询注意力（GQA），6 个查询头分成两组，每组的 3 个头共用记录。第 3 格的热茶仍在，读它的角度却受到更多约束。因此不能保证缩小缓存后答得一样好。

如果改用滑动窗口，也能减少要保留的历史，却可能把第 3 格挡在第 8 格的直接视野之外。想检查一个长对话为什么丢了前面的信息，先分清它用的是**减少记录的份数**，还是**减少记录覆盖的位置**。[对照 MHA、GQA、MQA 三种头的连接图。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p62)

<details>
<summary>能把训练好的六组缓存直接删掉四组吗？</summary>

不能把它当作一个保持原模型行为的开关。普通多头注意力（MHA）的六套 K、V 可能各自学了不同的投影。删掉四组，其他查询头原来要找的特征可能就没了。

Ainslie 等人的 GQA 论文先把组内的 K 投影权重取平均，V 投影权重也各自取平均，再继续预训练，让模型适应新的共享方式。论文的对照来自特定的 T5 系列配置，并没有证明所有任务上都没有代价。多查询注意力（MQA）把所有查询头压到仅共享一套 K、V，约束更强。[看课堂怎样同时比较效果和时间。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p63)

</details>

<details>
<summary>换两条各 128 格的请求，缓存还算得出来吗？</summary>

先从一组的 64 字节出发。两条请求各 128 格、共 4 层，则每一组占 64 × 2 × 128 × 4 = 65,536 字节，即 **64 KiB**。六组就是 384 KiB，两组是 128 KiB，一组是 64 KiB。

如果 $B$ 表示等长请求数，$T$ 是每条已缓存的位置数，$L$ 是层数，$h_{kv}$ 是 KV 头数，$k$ 是每头的数值个数，$s$ 是每个数占的字节，按 K 和 V 同宽计算：

$$
M_{\rm KV}=2\,B\,T\,L\,h_{kv}\,k\,s.
$$

最前面的 2 是 K 和 V 两份，跟最后的每数 2 字节没有关系。这是逻辑载荷，不计内存分配、对齐、其他张量或分片复制。如果实现把共享的记录复制成每头一份，真实节省就会打折扣。

</details>

## 7. 缓存少了三分之二，模型也小了三分之二吗？

一桌新客人进来，上一桌的缓存可以清掉，模型学到的权重却还在。**权重属于模型，缓存属于正在处理的这段上下文。** 不能把两者的数字直接相加，连单位都不同。

<figure class="diagram" id="model-stock" title="为什么缓存少三分之二，参数却只少了约 9%？"><img src="assets/diagrams/model-stock.svg" width="620" height="393" alt="固定四层、宽度九十六和共享词表，只把 KV 头从六改为二。门控、词表、归一化和注意力里的 Q、输出投影没有变，参数只少了 49,152。" /></figure>

上面那两条长条里，只有绿色的注意力部分变短了。即使在绿色里，也只是生成 K 和 V 的表缩小了。生成 Q 和拼回结果的表没变。**少了 49,152 个权重，约占原模型的 9.1%。** 如果所有参数都存成每个 2 字节，权重少占 96 KiB；这是和每条订单节省的 8 KiB 不同的另一笔钱。

<details>
<summary>逐项核账：490,080 个参数是怎么加起来的？</summary>

固定 4 层、宽度 96、词表 1,000 项、6 个查询头、2 个 KV 头、每头 16 个数。层与层之间不共享权重。用无偏置投影、每层两次 RMSNorm、末尾再一次；输入和输出共用词表权重。旋转位置编码不另存一张可训练的位置表。不加额外的 QK 归一化。

| 这一项数什么 | 怎样数 | 权重数 |
| --- | --- | ---: |
| 每层：查询和输出 | 两张 96 × 96 | 18,432 |
| 每层：键和值 | 两张 96 × 32 | 6,144 |
| 每层：门控 MLP | 三张各 96 × 256 个数 | 73,728 |
| 每层：两次归一化 | 两排 96 | 192 |
| 四层合计 | 每层 98,496，乘 4 | 393,984 |
| 全模型另加 | 共享词表 96,000，末尾归一化 96 | 96,096 |

所以总数是 393,984 + 96,096 = **490,080**。换回六个 KV 头后，键和值的宽度从 32 回到 96，每层增加 2 × 96 × 64 = 12,288，四层增加 49,152，得到 **539,232**。

</details>

<details>
<summary>如果要读代码：每个轴、每个符号代表什么？</summary>

$B$ 是同批请求条数，$T$ 是位置数，$d$ 是每格的宽度，$m$ 是 MLP 中间宽度。$h_q$ 表示查询头数，$h_{kv}$ 表示 KV 头数，$k$ 表示每头宽度。下面按一种常见的轴顺序写，暂不考虑转置。

| 对象 | 展开的形状 | 点单例子 |
| --- | --- | --- |
| 输入编号 | $(B,T)$ | 1 条，8 格 |
| 每格状态 | $(B,T,d)$ | 每格 96 个数 |
| Q、每头读出的结果 | $(B,T,h_q,k)$ | 每格 6 头，每头 16 个数 |
| K 或 V，各自 | $(B,T,h_{kv},k)$ | 每格 2 头，每头 16 个数 |
| MLP 两条路，各自 | $(B,T,m)$ | 每格 256 个数 |
| 输出分数 | $(B,T,V)$ | 每格 1,000 个候选词 |

最后一行的 $V$ 是词表大小，不是注意力的值。设 $e=1$ 代表输入输出共享词表权重，不共享时取 2。按本例的结构：

$$
\begin{aligned}
P_{\rm layer}&=2d(h_q+h_{kv})k+3dm+2d,\\
P_{\rm total}&=eVd+LP_{\rm layer}+d.
\end{aligned}
$$

普通 MHA 在 $h_qk=d$ 时，四张注意力投影表合计 $4d^2$；门控中间宽度取 $8d/3$ 时，MLP 用 $8d^2$。这才有「每层约 $12d^2$」的速算。换成 GQA 或者改变中间宽度就要重新算。共享词表权重只能省参数，给每个候选词打分的计算仍在。

</details>

<details>
<summary>只用整数运算复算成本，不用装深度学习框架</summary>

```python
d, m, layers, vocab = 96, 256, 4, 1000
hq, hkv, k = 6, 2, 16
attn = 2 * d * (hq + hkv) * k
mlp = 3 * d * m
params = vocab * d + layers * (attn + mlp + 2 * d) + d
batch, length, bytes_per_value = 2, 128, 2
kv_bytes = 2 * batch * length * layers * hkv * k * bytes_per_value
print(attn, mlp, params, kv_bytes)
```

依次是每层注意力参数、每层 MLP 参数、整模参数、两条 128 格请求的 KV 字节数：`24576 73728 490080 131072`。把 `hkv` 从 2 改为 6，观察哪一列不动。

</details>

## 8. 为什么训练时答得很好，一到生成却不行？

训练时能把整行文字放在一起算，生成时只能用已知的前缀。假如模型在训练时偷偷看了一眼右边的「热茶」，考试分数会很好，真正只拿到「小满要」时却没有这条捷径。查这个问题，得先认出两处长得很像的运算。

**softmax** 把一排分数变成总和为 1 的份额。分数越高，分到的越多。用同一个算法，分配的对象却可以完全不同。

<figure class="diagram" id="score-places" title="两次把分数变成比例，分的对象不同"><img src="assets/diagrams/score-places.svg" width="622" height="260" alt="左边是注意力头在两个可见位置之间分配权重，右边是输出层在两个候选词之间分配概率。两组比例分别自拟，不能直接换算。" /></figure>

左图只拿两个**位置**演示，右图只拿两个**候选词**演示，数值各自假设。左边读了四分之三的热茶信息，绝不意味着右边就有四分之三的概率输出热茶。

### 一个看似能稳定训练的操作，怎么会让答案漏出来？

为了不让极大的分数主宰整行，有时会给分数设一道柔和的上限（soft-cap）：越接近两端，分数越难继续增大或减小。另一个操作是**因果掩码**：预测下一个词时，绝对不许读右边。

训练时让第 8 格去预测第 9 格。为看清问题，只取最后三格，给前两格同样的分数。先遮挡再压缩，和先压缩再遮挡，真的一样吗？

<form class="rag-reel" id="mask-order" tabindex="-1" aria-labelledby="mask-order-title">
<div class="rag-toolbar">
<strong id="mask-order-title">为什么遮住了答案，还会偷看？</strong>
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
<figure class="diagram" id="mask-order-full" title="同一组分数，两种先后次序"><img src="assets/diagrams/mask-order.svg" width="445" height="478" alt="第三个位置是未来。先遮挡再对所有分数做有限软上限，会给未来位置约 6.34% 的权重；最终遮挡则是零。" /></figure>
<p><strong>重点是最后一列有没有归零</strong>只看三个位置，假设前两格同分。设一个很小的上限 2，让错误容易看见。图里的负无穷表示彻底禁止。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mask-order-1" title="1 / 3　先把未来遮住"><img src="assets/diagrams/mask-order-1.svg" width="445" height="478" alt="把第九格的原始得分改成负无穷。" /></figure>
<p><strong>第 9 格已经有正确答案</strong>训练时，后面的词也可能放在同一批输入里。先把这一格改成负无穷；如果现在直接计算比例，它会分到零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mask-order-2" title="2 / 3　压缩让禁止失效"><img src="assets/diagrams/mask-order-2.svg" width="445" height="478" alt="负无穷被压到负二，未来位置分到了约百分之六点三四的权重。" /></figure>
<p><strong>很小和不允许是两回事</strong>对所有格做软上限，负无穷被映成有限的 −2。它又能分到一点权重，训练时就可能偷看正确答案。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mask-order-3" title="3 / 3　硬约束放在最后"><img src="assets/diagrams/mask-order-3.svg" width="445" height="478" alt="对可见得分做软上限，再把未来位置设为负无穷，前两项各占一半。" /></figure>
<p><strong>让最后一步决定谁能参与</strong>先处理分数，最后再应用因果掩码。前两项各占一半，第 9 格完全退出。这才符合预测下一词的规则。</p>
</div>
</div>
</form>

**不允许，就要让它的份额严格为零。** 用未来词替换测试最直接：固定前 8 格，把第 9 格的「热茶」换成「冰水」，关闭随机干扰。在同样的计算条件下，第 8 格输出的预测分数应该不变。若变化超过数值误差，先查泄漏路径，不要急着加层。

<details>
<summary>算一遍：图里的 6.34% 是怎么来的？</summary>

把输入分数 $u$ 变成 $c\tanh(u/c)$，$c$ 为正。示意图取 $c=2$。$\tanh$ 会把极大的负数压到接近 −1，所以负无穷经过该变换会变成 −2。三个分数成了 0、0、−2。

softmax 先取指数，再除以总和。前两项各贡献 1，最后一项贡献约 0.1353。因此未来格的份额是：

$$
\frac{e^{-2}}{1+1+e^{-2}}\approx 0.0634.
$$

最后再用掩码设为负无穷，指数才为零。这里假设至少有一个可见位置。真实系统也可让禁止位置完全不参与计算；要检查的是最终可见集合，而非某个固定函数名。[原讲讨论了软上限对质量的代价](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p56)，这个次序反例是编者补充。

</details>

### 如果不是偷看，而是真的算出了异常值呢？

**先找到第一个出错的位置。** 训练曲线的尖峰只是结果。把同一批样本重放一次，注意力打分、输出分数和反向传回的梯度，谁先出现极端值或无效值？

- **注意力打分前**，Q、K 已经太大：可检查 [QK 归一化](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p55)。它先调节两边的大小，不会让所有位置得分相同。
- **输出层**，整排分数一起漂高：[z-loss](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p54) 给这种漂移加代价。给每个候选词同加 100，分数差没变，预测概率也没变；但用来计算比例的中间数会大很多。
- **求比例时**才出问题：先检查有没有整排都被遮住，以及是否用稳定的数值算法。反向时才做的梯度裁剪，救不回前向已经产生的无效值。

<details>
<summary>两个候选词打平时，为什么还需要区分求值方法和 z-loss？</summary>

分数是 (0, 0) 或 (100, 100)，两个词的理论概率都是各一半。求概率时先减去该行的最大值，两种情况都化成 (0, 0)，避免直接计算特别大的指数。这个操作不改变学习目标。

设 $z=\log\sum_j e^{u_j}$，称为对数归一化因子。两组的 $z$ 分别是 $\log 2$ 和 $100+\log 2$。z-loss 在**最小化**的负对数似然上加一个正的惩罚：

$$
\mathcal L=\mathcal L_{\rm NLL}+\lambda z^2,\qquad \lambda>0.
$$

这就改变了目标，让模型更愿意把 $z$ 保持在 0 附近。课件用**最大化**对数似然的写法时要减去惩罚。z-loss 没有替每个分数画死上下界，也不代替稳定的求值方法。进一步看[数值稳定与梯度诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)。

</details>

## 9. 轮到你定模型配置，先改哪个数？

假设有了能正常训练的版本。现在有人提议：「把 4 层改成 9 层，模型就更聪明了。」先问一句：**多出来的层用什么换？**

<figure class="diagram" id="depth-exchange" title="宽度缩到三分之二，怎样分配相近的矩阵预算？"><img src="assets/diagrams/depth-exchange.svg" width="620" height="373" alt="在各层矩阵都按宽度平方以相同比例缩放的假设下，四层宽九十六和九层宽六十四的矩阵主项相等，但九层要按顺序做更多次更新。" /></figure>

两摞的方片面积总和一样。这个简化比较只看每层主要权重表，假设它们都按宽度的平方、以相同比例变化。层数多了，每格要顺着更多层往下走；层数少而更宽，每层的矩阵更大。即使参数相近，延迟和设备利用率也可能不同。[看课件曲线的低谷有多宽，而不只找最低的一个点。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p46)

另外三个经常被误当成硬规定的选择：

**头宽一定要凑出模型宽度吗？** 本例 6 头各 16 个数，拼起来刚好是 96。若每头改成 24 个数，就拼成 144；只要输出投影把 144 变回 96，就还能和原状态相加。若代码先投到 96 再平均切分，当然得满足它的整除要求。数学上能接得起来，不代表作业接口接受。[看不同配置，注意表里的不自洽数字。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p43)

**词表越大越好吗？** 「热茶」可以是一格，也可能拆成「热」「茶」两格。更大词表可能缩短序列，却让查表和输出要面对更多词。本例的共享词表每增加一项就多 96 个权重。比较两种分词器时，用同一份原文、相同边界和一致计分规则，再看每字节要花多少比特，不能直接比较每个 token 的平均损失。[回到课堂的多语词表与计分问答。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p47)

**数据只过一遍，还要权重衰减吗？** 训练时随机丢掉一部分激活（dropout），与每次更新时让权重稍微缩小（weight decay），作用不同。后者还会和学习率一起改变参数走过的路径。即使经典的过拟合不明显，也该在隔离的验证集上比较；重复文本和数据泄漏不会因为只过一遍而消失。[看不同学习率安排下的曲线。](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p50)

### 把问题变成一次能解释的对照

| 看到的现象 | 第一项对照 | 除了结果，还要看什么 |
| --- | --- | --- |
| 总把近处的冰水给小满 | 交换两条订单的顺序，答案仍应是热茶 | 是没有通路，还是只会选最近的词？ |
| 同时服务的请求太少 | 固定长度与查询头数，比较不同 KV 分组 | 缓存实际占用、每词延迟和回答质量 |
| 换门控后损失更低 | 用 384 对 256，先对齐参数 | 同一批数据、相同训练量、重复运行的波动 |
| 训练很好，生成却错 | 只换未来词，比较过去位置的输出 | 泄漏、标签是否错位、训练与生成的输入差别 |

做一次对照，只改你要检验的那个因素，并说清固定了什么。**同参数、同训练词数、同运算量、同训练时长是四个不同的问题。** 课堂调查能帮你挑一个起点，不能替你下结论。实际写作业时以 [A1 的接口和要求](#/c/stanford-cs336-2026/lab/a1-basics?v=guide) 为准。

## 10. 换一张订单，试试能不能自己判断

<details>
<summary>把「小满点热茶」换成「小满点冰水」，阿青改点热茶。八格和模型都没变，哪些数会变？</summary>

查询和键值向量的内容、各头分配的份额、预测分数都可能变化。窗口允许的位置、缓存字节数、权重数量不变。答对一例说明不了模型会按人名找饮品；交换人名、饮品和远近是更好的检验。

</details>

<details>
<summary>如果「热茶」被拆成两个 token，4 KiB 还能放下两组缓存吗？</summary>

这时输入共 9 格。每格每层每组 64 字节，4 层 2 组要 **4,608 字节，即 4.5 KiB**，比原来多 512 字节。只改分词方式就可能改变这笔开销。[回看每个实心格里装了什么。](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)

</details>

<details>
<summary>窗口含自己共 3 格，四层全是局部层。第 8 格最早能追到哪一格？</summary>

每层最多往左挪两格，四次能走八步，但序列只从第 1 格开始。路径 8 → 6 → 4 → 2 → 1 走得通。它不是让第 8 格在某一层直接看见第 1 格。[逐步回溯窗口。](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)

</details>

<details>
<summary>六个查询头改成均匀分三组，把两组时的模型原样拿来就行吗？</summary>

每组 2 个查询头，分得开，但 K、V 投影宽度要从 32 变成 48，旧权重形状并不吻合。8 格 4 层的缓存会从 4 KiB 变成 6 KiB。查询头仍是六个，并不会因为分组改变就少算几行查询。

</details>

<details>
<summary>预算不变：普通 MLP 中间宽度如果是 768，做门控时要取多少？</summary>

两张表的预算分给三张，每张只能占原来的三分之二。中间宽度取 512。若取 768，矩阵参数就多了 50%。是否值得多花这笔预算，得另做一次对照。[重新分配六格预算。](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=gate-width)

</details>

<details>
<summary>分支完全不写新信息，为什么输出还是变了？要查哪里？</summary>

先查加号之后有没有归一化，再看主路是否有别的变换。若是分支后的归一化，检查它有没有偏置：有偏置时，即使输入是零，分支也可能输出非零。[回看三条不同的路径。](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=residual-route)

</details>

<details>
<summary>模型生成很慢，换成 GQA 以后却没快多少，能推翻缓存计算吗？</summary>

不能。先确认是否真正共享存储，再看耗时是不是主要花在读取 KV。也可能时间都花在搬模型参数、做 MLP、算输出词表上。比较实际吞吐和显存时，还要固定批量、长度、精度与硬件。参见[第 2 讲资源核算](#/c/stanford-cs336-2026/lec/lec02?v=notes)。

</details>

## 按问题回到课堂

点问题可直接读相应课件旁的讲解。左边是讲述区间，课件下的时间是录像中的示例画面，两者不必相同。

| 讲述区间 | 课堂问题与对应课件 |
| --- | --- |
| 00:06–07:30 | [开场和架构调查](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p02) |
| 07:30–13:56 | [残差直路为什么重要](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p10) |
| 13:56–20:15 | [RMSNorm、偏置和搬运时间](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p14) |
| 20:15–27:17 | [激活、门控与等参数比较](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p22) |
| 27:17–31:05 | [串行和并行的区别](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p27) |
| 31:05–39:03 | [从位置表示到旋转](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p32) |
| 39:03–43:40 | [问答：旋转、读技术报告、并行层](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p33) |
| 43:40–44:37 | [实例化模型要决定什么](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p36) |
| 44:37–49:53 | [中间层宽度的常例与反例](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p38) |
| 49:53–51:32 | [头维度和模型宽度](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p43) |
| 51:32–55:11 | [深宽比例和并行代价](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p46) |
| 55:11–56:36 | [单语和多语词表](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p47) |
| 56:36–59:22 | [问答：多模态词表与跨分词器计分](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p47) |
| 59:22–64:04 | [丢弃法、权重衰减和优化过程](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p50) |
| 64:04–65:02 | [问答：扩散模型和正则化](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p51) |
| 65:02–67:07 | [训练稳定性与两处 softmax](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p53) |
| 67:07–69:28 | [输出端的 z-loss](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p54) |
| 69:28–72:03 | [点积前的 QK 归一化](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p55) |
| 72:03–74:09 | [分数的软上限与代价](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p56) |
| 74:09–77:00 | [部署、预填与硬件利用](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p58) |
| 77:00–79:32 | [增量生成和缓存](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p59) |
| 79:32–81:07 | [一套键值：MQA](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p61) |
| 81:07–83:17 | [分组共享：GQA](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p62) |
| 83:17–85:08 | [问答：搜索、训练中调整、共享键值](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p63) |
| 85:08–88:39 | [局部与全局交替、混合架构](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p65) |
| 88:39–89:10 | [怎样从模型调查中选起点](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p67) |

片头 00:00–00:06 和片尾 89:10–89:14 没有字幕。表中按字幕主题边界取整到秒；问答沿用相关课件作为定位点。下一讲继续讨论[如何改造注意力和前馈网络](#/c/stanford-cs336-2026/lec/lec04?v=notes)。

## 来源与延伸阅读

- Tatsunori Hashimoto，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)第 3 讲，2026-04-06；[官方讲义](https://cs336.stanford.edu/lectures/lecture_03.pdf)，第 10–19 页为归一化，20–29 页为门控和层间依赖，30–35 页为旋转位置，36–51 页为超参数，52–56 页为稳定性，57–67 页为注意力变体与总结。时间索引取原讲英文字幕，画面核对方法见[中文译稿](#/c/stanford-cs336-2026/lec/lec03?v=draft)。
- **编者补充**：Biao Zhang、Rico Sennrich，2019，[Root Mean Square Layer Normalization](https://arxiv.org/pdf/1910.07467#page=3)，§4 式 (4)、§4.1。对照平方后为何要取平均，以及不减均值失去了哪种不变性。
- **编者补充**：Noam Shazeer，2020，[GLU Variants Improve Transformer](https://arxiv.org/pdf/2002.05202#page=2)，§2 式 (6)、§3.1–3.2、表 1。对照三张矩阵、宽度调整和重复训练。
- **编者补充**：Joshua Ainslie 等，2023，[GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints](https://arxiv.org/pdf/2305.13245#page=2)，§2.1–2.2、图 2、§3.1–3.2。注意转换旧模型还做了继续训练。
- **编者补充**：Albert Q. Jiang 等，2023，[Mistral 7B](https://arxiv.org/pdf/2310.06825#page=2)，§2、图 1–3。对照局部注意力的层间传播、滚动缓存与预填；本文按「窗口包括自身」计数。
- 注意力的逐项计算与旋转的几何推导集中在[两篇论文的图解精读](#/c/stanford-cs336-2026/lec/lec03?v=materials)。本页所有点单、权重份额、矩阵预算和掩码反例均为自拟教学例，不是对某个模型内部行为的观测。
