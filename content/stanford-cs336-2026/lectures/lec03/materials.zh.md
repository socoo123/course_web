---
title: “追”能偷看“球”吗？Transformer 与 RoFormer 精读
source: Vaswani 等，Attention Is All You Need；Su 等，RoFormer。选读范围与课程版本见页底。
source_version: arXiv 1706.03762v7；arXiv 2104.09864v5
license: 自主中文讲解、推导与评论；示例和图均为自拟，论文许可与署名见页底。
status: 两篇指定核心节及相关选读，非全篇翻译或实验复现。
---

# “追”能偷看“球”吗？Transformer 与 RoFormer 精读

把一句话切成三个词元：**猫　追　球**。训练时，三个字都在同一张表里。现在停在“追”上，让模型猜下一个字。假如“追”和“球”最匹配，模型怎么忍得住不去抄答案？

2017 年的《Attention Is All You Need》给出了一条读取规则：**先限定能读谁，再按匹配程度分配份额，最后按份额取值。** RoFormer 追问其中的“匹配”：如果两字一起往后挪两格，能不能让它们的分数保持不变？[直接看两支箭头](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)

## 1. “球”最匹配，为什么一份也拿不到？

想象每个字都有两栏：一栏是供查询 **Q** 比较的键 **K**，另一栏是能取回的值 **V**。拿“追”的查询去比每一把键，就有了三个匹配分数。

**比较用的是键，带走的是值。** 为方便口算，把通常是一串数的值缩成一个数：猫带 8，追带 4，球带 100。若只把 100 换成 1000，这次读取会变吗？

<style>
.rag-reel {margin:1.7em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:1rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-controls,.rag-frames {display:grid; min-width:0}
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
/* 图、解说和控件共用步进时钟。未点播放时只展示静态全图。 */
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
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:reduce) {.rag-reel :is(.btn,label,.figure-open,img) {transition:none; transform:none}}
@supports not selector(:has(:checked)) {.rag-toolbar :is(button,.rag-controls),.rag-frames .rag-step {display:none}}
</style>

<form class="rag-reel" id="attention-read" tabindex="-1" aria-labelledby="attention-read-title">
<div class="rag-toolbar">
<strong id="attention-read-title">“猫 追 球”：追这一行能读什么？</strong>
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
<figure class="diagram" id="attention-read-full" title="自拟示例 · 一次因果读取"><img src="assets/papers/attention-read.svg" width="432" height="474" alt="“追”只读猫和追，按三比一汇总值 8 和 4 得 7。球的匹配份数虽有 12，却被因果掩码挡住。" /></figure>
<p><strong>最匹配的“球”被挡住了</strong>训练时三个字都在纸上。站在“追”预测下一个字，能读“猫”和“追”，却不能看到“球”。播放后，跟着每一份数到 7。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="attention-read-1" title="1 / 5　比较"><img src="assets/papers/attention-read-1.svg" width="432" height="474" alt="比较查询和三个键。缩放得分取指数后，猫占 3 份，追占 1 份，球占 12 份，尚未排除未来。" /></figure>
<p><strong>先比键，不碰值</strong>拿“追”的查询逐个比键。把匹配分数换成份数：猫 3、追 1、球 12。右栏的 8、4、100 还没参与。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="attention-read-2" title="2 / 5　遮挡"><img src="assets/papers/attention-read-2.svg" width="432" height="474" alt="球在追的右边，尽管有 12 份也不能参与。猫和追合计 4 份。" /></figure>
<p><strong>划掉未来的 12 份</strong>“球”正是要猜的答案。把它从候选中排除，分母只剩 3 加 1。右栏的 100 也不会被取走。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="attention-read-3" title="3 / 5　分配"><img src="assets/papers/attention-read-3.svg" width="432" height="474" alt="只在合法位置中分配。猫得四分之三，追得四分之一，球为零。" /></figure>
<p><strong>只给可读的两列分</strong>总共 4 份，猫拿 3 份，追拿 1 份。把整条色带看成 100%，两个位置就分别占 75% 和 25%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="attention-read-4" title="4 / 5　取值"><img src="assets/papers/attention-read-4.svg" width="432" height="474" alt="从值 8 取四分之三得到 6，从 4 取四分之一得到 1，加起来是 7。" /></figure>
<p><strong>按同一条记录取值</strong>取 8 的四分之三是 6，取 4 的四分之一是 1。相加得到 7。这是一个头读回的数，还不是下一个字。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="attention-read-5" title="5 / 5　先分后遮的反例"><img src="assets/papers/attention-read-5.svg" width="432" height="474" alt="若先按 16 份分配再删球，猫和追仅剩十六分之四，读出 1.75 而非 7。" /></figure>
<p><strong>遮挡迟了一步</strong>若先分给三列再把“球”清零，分母还是 16。合法两列只剩总量的四分之一，读回 1.75。未来已偷偷改了结果。</p>
</div>
</div>
</form>

图中为了看清遮挡的作用，先让三个候选都亮出份数。真正计算时可以先遮掉未来的分数，根本不用算出那 12 份。剩下两步合起来叫 **softmax**：先把分数变成非负的“份数”（取指数），再把每项除以总份数。这里的数都是自拟的，不是论文里测到的注意力。

**答案：这次读取不变。** “球”没有份额，带 100 或 1000 都无关。更严的检查是只改“球”的键：把 12 份改成 120 份，结果也应当是 7。若先分完再清零，分母就从 16 变成了 124。即使没抄到一个未来的值，未来也影响了现在。

<details><summary>读式 (1)｜把 3、1、12 还原成分数，再从一行读到整张矩阵</summary>

看 Attention p.4 Figure 2 左图，沿底部的 Q、K 两路向上找第一次矩阵乘法，到最上面才用到 V。式 (1) 给的是未加掩码的写法；这里把图中的可选遮挡也写进去。

先手算一行。取键宽 $d_k=1$，查询为 1，键依次是 $\ln 3,0,\ln 12$。相乘并缩放后，三个分数仍是这三个数。取指数就得到图中的 3、1、12。若先把末项改成负无穷，取指数的结果就变成 3、1、0。

$$
\begin{aligned}
A_{\text{追},:}&=(3/4,1/4,0),\\
o_{\text{追}}&=8\cdot 3/4+4\cdot 1/4=7.
\end{aligned}
$$

若先归一化再只把末项乘零，读回 $(8\cdot3+4)/16=1.75$。如果还对剩余项重新归一化，在精确算术、剩余和非零的前提下能恢复原结果；但极端分差可能已让合法项下溢成零。

现在把多行查询叠起来。省去批次和头两条轴，每个词元占一行。查询有 $T_q$ 行，键和值各有 $T_k$ 行。$Q,K,V$ 是输入经过投影得到的激活，不是那三套投影权重。

$$
\begin{aligned}
Q&\in\mathbb R^{T_q\times d_k},\\
K&\in\mathbb R^{T_k\times d_k},\\
V&\in\mathbb R^{T_k\times d_v}.
\end{aligned}
$$

$QK^\top$ 的每一格是一对查询和键的内积，即对应坐标相乘再加起来。允许读时 $M_{ij}=0$，禁止时 $M_{ij}=-\infty$。

$$
\begin{aligned}
S&=QK^\top/\sqrt{d_k}+M,\\
A_{ij}&=\frac{\exp S_{ij}}{\sum_{r=1}^{T_k}\exp S_{ir}},\\
O&=AV\in\mathbb R^{T_q\times d_v}.
\end{aligned}
$$

从分母读轴：固定查询 $i$，让 $r$ 遍历**键**。每行单独分完一份，几行查询可以同时最喜欢“猫”。第 $j$ 列的权重必须去乘 $V$ 的第 $j$ 行；键宽和值宽倒不必相等。

</details>

## 2. “追”能读自己，为什么不算作弊？

拿两张纸条，上面写输入 `猫 追 球`，下面写目标 `追 球 。`。上下对齐，中间那一列上面是“追”，下面才是“球”。**允许看自己的输入，不等于允许看自己的答案。** 若还要训练第一个字，就给输入最前面加起始符 BOS，用它预测“猫”。这就是论文 Figure 1 里目标序列“右移”的意思。

<form class="rag-reel" id="read-mask" tabindex="-1" aria-labelledby="read-mask-title">
<div class="rag-toolbar">
<strong id="read-mask-title">右移过了，还要挡住哪一列？</strong>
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
<figure class="diagram" id="read-mask-full" title="下半图：点可以读，叉不能读"><img src="assets/papers/read-mask.svg" width="536" height="432" alt="编码器三行都能读三个源词；交叉注意力的两个译文查询也都能读三个源词。因果自注意力里，追这一行只能读猫和追，却要预测球。" /></figure>
<p><strong>把“追”这一行放大看</strong>竖着对齐输入和目标，横着找能读的键。播放时多放一个起始符 BOS，试试只做右移、只做遮挡各会漏掉什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-mask-1" title="1 / 5　只遮未来，不动输入"><img src="assets/papers/read-mask-1.svg" width="432" height="448" alt="上、下两条都是猫追球句号。第三行能读输入球，目标也正是球。" /></figure>
<p><strong>先给一个能抄答案的排法</strong>行是查询 Q，列是键 K。右上角都挡住了，可第三行沿对角线读到的“球”，和这一格要猜的字完全一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-mask-2" title="2 / 5　输入往右挪一格"><img src="assets/papers/read-mask-2.svg" width="432" height="448" alt="把目标往右错一格作输入，开头补 BOS。第三列变成上追下球。" /></figure>
<p><strong>把已经写出的字送到下一格</strong>下排不动。把“猫、追、球”各抄到右上方，开头补 BOS。第三行现在读到的是“追”，它的目标才是“球”。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-mask-3" title="3 / 5　拿掉遮挡试试"><img src="assets/papers/read-mask-3.svg" width="432" height="448" alt="保持右移，恢复所有连接。追这一行的第四列是球，答案仍可泄漏。" /></figure>
<p><strong>右移只管本格放什么</strong>训练时四个输入都已摆好。不挡右边，“追”仍能伸到第四列去取“球”。这就是上一个例子里的未来列。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-mask-4" title="4 / 5　连对角线也挡住"><img src="assets/papers/read-mask-4.svg" width="432" height="448" alt="只保留严格位于对角线下方的点。第一行四个叉，没有键可以参与归一化。" /></figure>
<p><strong>挡得太多也不行</strong>若只许读左边，BOS 前面一个键也没有。第一行没法分配份额；“追”这一行也失去了自己的值。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="read-mask-5" title="5 / 5　留下对角线"><img src="assets/papers/read-mask-5.svg" width="432" height="448" alt="恢复对角线，四行各有一、二、三、四个合法键。第三行不能读第四列。" /></figure>
<p><strong>右移和遮挡各做一件事</strong>BOS 能读自己；“追”能读 BOS、猫、追。第 1 节的口算只取猫、追两个合法键，没有给 BOS 另算一份。</p>
</div>
</div>
</form>

全图下半部分的对角线是实点。把它全划掉，第一行连一个可读的键都不剩。反过来，若让输入和目标完全一样又允许读自己，模型就有机会直接抄写。[再看输入与损失怎样错开](#/c/stanford-cs336-2026/lec/bridge06?v=notes)

回到全图，上半部分换成翻译任务。**源文**“猫追球”是题目，不是待猜的译文。编码器读源文时，每个源词都能读所有有效源词。解码器写出 `Cat chases` 时，一条路只读已经写下的英文，另一条路可回看完整中文。后一条是**交叉注意力**：两个英文查询，三组中文键值，表格不必是正方形。

<form class="rag-reel" id="cross-read" tabindex="-1" aria-labelledby="cross-read-title">
<div class="rag-toolbar">
<strong id="cross-read-title">“球”换到源文一侧，还要挡住吗？</strong>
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
<figure class="diagram" id="cross-read-full" title="同一个源文，两种查询"><img src="assets/papers/cross-read.svg" width="432" height="448" alt="上面是三个源词间的九个连接，下面是两个译文查询与三个源词之间的六个连接。" /></figure>
<p><strong>列不动，换掉提问的人</strong>只画两个译文查询。假设编码器给三列的值是 8、4、100，且 chases 给各列同样的分数。错把下表也切成三角形，会少读什么？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cross-read-1" title="1 / 4　先读题目"><img src="assets/papers/cross-read-1.svg" width="432" height="448" alt="源文猫追球的三个查询都可以读取三个源词。下面两行还没有发问。" /></figure>
<p><strong>源文已经给全了</strong>上表的三行和三列都来自中文。九个实点表示九条允许的连接，不表示每条分到的份额都相同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cross-read-2" title="2 / 4　换成译文提问"><img src="assets/papers/cross-read-2.svg" width="432" height="448" alt="Cat 这一行接通猫、追、球三个源词，列没有改变。" /></figure>
<p><strong>键和值仍来自中文</strong>下表换成解码器的查询。即便现在只有 Cat 这一行在发问，它也能读最右边那个中文“球”。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cross-read-3" title="3 / 4　再添一行查询"><img src="assets/papers/cross-read-3.svg" width="432" height="448" alt="chases 也可见三列；给三列相同分数，读到八、四和一百的平均值。" /></figure>
<p><strong>同一份源文，可以再读</strong>两个查询各分自己的份额。只算 chases 这一行：三个分数相等，取回的数就是 (8 + 4 + 100) ÷ 3。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cross-read-4" title="4 / 4　误把源文当成未来"><img src="assets/papers/cross-read-4.svg" width="432" height="448" alt="把两行三列误切成下三角，chases 只剩第一、第二列，均值从约 37.33 降到 6。" /></figure>
<p><strong>两条路不能共用这张遮罩</strong>现在 chases 只能直接取 8 和 4。要挡的是还没写出的英文，不是已经给出的中文。源文若有填充格，仍要排除。</p>
</div>
</div>
</form>

2017 年基础模型有编码器、解码器各 6 层，宽度 512。重复的是层结构，不意味着六层绑在同一套参数上。固定的 2026 A1 只保留解码器式的因果读取，没有单独的源文编码器和交叉读取。再看三处差别：

| 沿着一个词元追踪 | 2017 基础模型 | 2026 A1 |
| --- | --- | --- |
| 何时加位置 | 两个栈的底部，词嵌入加正弦和余弦 | 各层把 Q、K 旋转，V 不转 |
| 何时归一化 | 残差相加后做 LayerNorm | 子层前做 RMSNorm，堆叠末尾另做最终归一化 |
| 前馈层怎么加工 | 两个带偏置的线性层，中间用 ReLU | 不带偏置的 SwiGLU 门控前馈层 |

<details><summary>读图 1｜三种读取各向谁伸手？归一化究竟在哪条路上？</summary>

Attention pp.3、5 的三种契约是：编码器自注意力的 Q/K/V 同源于源文；解码器自注意力同源于目标前缀，且每行有因果遮挡；交叉注意力的 Q 来自解码器，K/V 来自编码器。固定 A1 §3.4.4 的布尔掩码 **True 表示允许**，不要照搬含义相反的接口。

每个有效查询至少留一个合法键。若一行全为 $-\infty$，指数和为零，减最大值也会遇到 $-\infty-(-\infty)$。先规定哪些填充查询不参与计算或如何处理它们，不能用一个很大的负常数把无效行变成貌似合理的平均。

忽略 dropout，用 $F$ 表示一个子层。念加号左边那条原样传递输入的路：

$$
\begin{aligned}
\text{post-LN}:\quad y&=\operatorname{LN}(x+F(x)),\\
\text{pre-norm}:\quad y&=x+F(\operatorname{Norm}(x)).
\end{aligned}
$$

第一行连原样传过来的 $x$ 也要经过归一化；第二行只在送进 $F$ 之前归一化。看出路径不同，还不能推出哪一种训练必然稳定。[用梯度判断差异](#/c/stanford-cs336-2026/lec/ext01?v=notes)

</details>

## 3. 两个键差 8 分，应该把几成给第一名？

换一个只有两个合法键的例子。一个键有 64 个坐标，两个原始内积相差 8。直接分，赢家几乎独占；除以 64 再分，又快变成对半。原论文在这里除以 **8**，因为 8 是 64 的平方根。

<form class="rag-reel" id="score-scale" tabindex="-1" aria-labelledby="score-scale-title">
<div class="rag-toolbar">
<strong id="score-scale-title">把两个分数一起搬走，能让它们靠近吗？</strong>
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
<figure class="diagram" id="score-scale-full" title="键宽 64，虚线标出一半"><img src="assets/papers/score-scale.svg" width="536" height="314" alt="键宽为 64，两项原始内积相差 8。直接比较时较大项占约 99.97%，除以 8 后约占 73.11%，除以 64 后只占 53.12%。" /></figure>
<p><strong>先猜减法能不能救回来</strong>甲得 8 分，乙得 0 分。上方看两点相隔多远，下方看总份额中有多少分给甲。每种除法都从原来那对数出发。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-scale-1" title="1 / 4　原样分配"><img src="assets/papers/score-scale-1.svg" width="432" height="448" alt="甲在八，乙在零，相差八分。甲约占 99.97%，乙约占 0.03%。" /></figure>
<p><strong>八分的差距有多大？</strong>甲的份数约是乙的 2,981 倍。乙还有约 0.03%，小到在这条色带上几乎看不见。它没有被遮挡。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-scale-2" title="2 / 4　一起向左移 8 分"><img src="assets/papers/score-scale-2.svg" width="432" height="448" alt="甲从八移到零，乙从零移到负八。两点间距和色带分界不动。" /></figure>
<p><strong>只换零点</strong>两项都减最高分。指数不容易溢出了，但相隔仍是 8 格。乙没有因此多分到一点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-scale-3" title="3 / 4　原分数都除以 8"><img src="assets/papers/score-scale-3.svg" width="432" height="448" alt="甲落在一，乙在零，间隔缩到一分，甲的份额约 73.11%。" /></figure>
<p><strong>缩的是两点的间距</strong>把 8 和 0 同除以键宽的平方根 8。甲现在只比乙高 1 分，份数约是乙的 2.72 倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-scale-4" title="4 / 4　原分数都除以 64"><img src="assets/papers/score-scale-4.svg" width="432" height="448" alt="甲在 0.125，乙在零，色带分界退到 53.12%，接近中点。" /></figure>
<p><strong>多除一次会怎样？</strong>若直接除以键宽，差距只剩八分之一。甲仍然在前，分到的却只比一半多约 3.12 个百分点。</p>
</div>
</div>
</form>

一个内积要把许多项加起来。若这些项各自有正有负、彼此独立，正负会抵消一部分。项数翻到 4 倍，典型的波动幅度只会翻到 2 倍。**除以平方根是为了抵消这种波动的增长**，并不是要让所有查询都按七三开分配。训练后的向量可能彼此相关，长度也会变。

还有一种常见操作：把两个分数同时减去最高分。8 与 0 变成了 0 与 −8，差距还是 8，分配丝毫不变。这样做是为避免指数太大，[和控制分差是两件事](#/c/stanford-cs336-2026/lec/bridge07?v=notes)。

<details><summary>读脚注 4｜推一遍方差、条形图和 softmax 的局部导数</summary>

Attention p.4 脚注 4 用一个简化模型。假设 $q_i,k_i$ 各分量相互独立、均值 0、方差 1。每项乘积均值为零，二阶矩为 $\mathbb E[q_i^2]\mathbb E[k_i^2]=1$。不同项间协方差为零，方差相加：

$$
\begin{aligned}
\mathbb E[q^\top k]&=0,\\
\operatorname{Var}(q^\top k)&=d_k,\\
\operatorname{Var}(q^\top k/\sqrt{d_k})&=1.
\end{aligned}
$$

图中的差距设为 $D$。把两项同时减掉较大者，较大项的份额就是 $1/(1+e^{-D})$。依次代入 $8,1,1/8$，得到 99.97%、73.11%、53.12%。

若 $a_i=\exp(s_i)/\sum_r\exp(s_r)$，求导时，分子只有在 $i=j$ 时才变，分母每次都会变：

$$
\frac{\partial a_i}{\partial s_j}
=a_i(\mathbf 1_{i=j}-a_j).
$$

当一项已接近 1、其余接近 0，微调分数很难再改变份额。这是 softmax **这一步**的局部导数变小；不能脱离后续计算，说任何损失对分数的梯度一定消失。

</details>

## 4. 一个头读回 7，另一个头还能有什么用？

把猫和追带着的值仍定为 8、4。第一个头[照开头那样按三比一取](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)，得到 7；第二个头反过来按一比三取，得到 5。若一开始就把两种偏好平均掉，只会得到 6，已经看不出两个头意见不同。

<form class="rag-reel" id="read-heads" tabindex="-1" aria-labelledby="read-heads-title">
<div class="rag-toolbar">
<strong id="read-heads-title">两种读法要是提前平均，还能看出分歧吗？</strong>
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
<figure class="diagram" id="read-heads-full" title="两头共用示例值，粗线占三份"><img src="assets/papers/read-heads.svg" width="536" height="393" alt="两个头共用数值 8 和 4 以便比较。第一头按三比一读取 7，第二头按一比三读取 5。先拼成两个通道，再经输出投影。" /></figure>
<p><strong>给输出投影出一道减法题</strong>让输出中的一个数专门取“头 1 减头 2”。先算出两个头再相减，和把两头的份额先平均，会得到同一个数吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-heads-1" title="1 / 4　头 1：三份猫，一份追"><img src="assets/papers/read-heads-1.svg" width="432" height="448" alt="四格依次取二、二、二、一，共七。第二个头还没展示。" /></figure>
<p><strong>每一格代表四分之一</strong>猫带 8，每份能取 2；追带 4，每份取 1。头 1 把三格分给猫，正好重现前面的 7。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-heads-2" title="2 / 4　头 2：一份猫，三份追"><img src="assets/papers/read-heads-2.svg" width="432" height="448" alt="右边四格取二、一、一、一，合计五。第一个头的七不变。" /></figure>
<p><strong>同一个“追”，还可以另问一次</strong>头 2 更偏向追，所以带回 2 + 1 + 1 + 1。两头本可同时算，这里只是分开看。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-heads-3" title="3 / 4　把两个答案并排放"><img src="assets/papers/read-heads-3.svg" width="432" height="448" alt="两个头的输出七和五分别进入两个位置。取第一项减第二项，差为二。" /></figure>
<p><strong>拼接先保留两路</strong>若输出投影有一列权重为 1、−1，这一列就会读出 7 − 5。它只是一个自拟的投影，不是模型固定要做的减法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-heads-4" title="4 / 4　把偏好提前平均"><img src="assets/papers/read-heads-4.svg" width="432" height="448" alt="两路都改成两份猫、两份追，每路六。相同的输出投影只能得到零。" /></figure>
<p><strong>平均后，分歧找不回来了</strong>两头都按平均后的二比二读，结果成了 6 和 6。保持输出权重不动，再相减只剩 0。</p>
</div>
</div>
</form>

**多头注意力**允许不同头分别学比较和取值的办法。先并排保留 7 和 5，再通过一次输出投影混合。真实的头连值都可以不同，也未必自动分工成“一个管主语、一个管时态”。[为什么现代模型还会让几个查询头共用键和值？](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)

接下来的**前馈网络**（FFN）把“追”这个位置已经拿到的各个数再组合一次。它不直接去取“猫”那一行，但它的输入里已经有猫贡献的 6。说它逐位置工作，并不等于它不知道上下文。[对照门控前馈层的宽度](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=gate-width)

到模型最后，才给词表里的每个候选词元打分。**第一次 softmax 分给输入位置，最后一次分给词表里的候选答案。** 不能去读未来位置上的“球”，完全不妨碍模型把词表里的“球”排第一。固定 A1 的接口要返回这些尚未归一化的分数（logits），不要因为论文图顶端画了 softmax 就把概率交给要求 logits 的损失函数。[核对 A1 接口](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)

<details><summary>读多头式和式 (2)｜8 个头为什么刚好拼成 512 维？</summary>

Attention pp.4–5。按行存词元，$X$ 是查询来源，$Z$ 是键值来源，自注意力时两者相同。下标 $j$ 表示第几个头。

$$
\begin{aligned}
Q_j&=XW_j^Q,\\
K_j&=ZW_j^K,\quad V_j=ZW_j^V,\\
H_j&=\operatorname{Attention}(Q_j,K_j,V_j),\\
Y&=\operatorname{Concat}(H_1,\ldots,H_h)W^O.
\end{aligned}
$$

基础模型用 $h=8$，每头 $d_k=d_v=64$，拼接宽度 $8\times64=512$。增加头数的同时缩小每头维度，主要计算量才能与同总宽的单头接近。保持每头宽度不变再增头，账就不同了。

p.5 式 (2) 的前馈层在每个位置 $t$ 先从 512 维扩到 2048 维，把负数截为零，再投回 512 维：

$$
\begin{aligned}
h_t&=\operatorname{ReLU}(x_tW_1+b_1),\\
y_t&=h_tW_2+b_2.
\end{aligned}
$$

同一层在各位置复用同一套参数，不同层各有自己的参数。这里的单位置变换也可看成两次核宽为 1 的卷积，中间隔着激活。

</details>

<details><summary>读 §3.4｜同一张表怎样既查词又给词打分？</summary>

若词表有 $V_{\rm vocab}$ 项，嵌入表 $E$ 有 $V_{\rm vocab}$ 行、$d_{\rm model}$ 列。输入查第 $i$ 行；输出时让每个隐藏行向量 $h$ 对所有行打分：

$$
\begin{aligned}
e_i&=\sqrt{d_{\rm model}}\,E_{i,:},\\
\ell&=hE^\top\in\mathbb R^{V_{\rm vocab}}.
\end{aligned}
$$

原论文共享词表的设定里，源端嵌入、目标端嵌入与输出投影共用权重。上式只写权重部分。输入端的乘法调的是表示尺度，不是打分时除以 $\sqrt{d_k}$。若词表行的含义、顺序或向量宽度不匹配，就不能照此直接绑定。

</details>

## 5. 两个字一起往后挪，为什么分数从 6 变成了 2？

“猫”在“追”前面一格。把它们从第 0、1 格一起搬到第 2、3 格，彼此仍隔一格。想知道分数会不会变，先做一个**只改位置编号**的实验：不加新词，固定内容，不加遮挡，单独检查两个向量的内积。

把向量画成箭头。向右 2、向上 1，就记成 `(2, 1)`。算内积时，先把两支箭头的横坐标相乘，再把纵坐标相乘，最后相加。全图的两次比较中，虚线 K 都是水平的。播放到中间一步时，换成实线 Q 水平。只要有一支的纵坐标为 0，就只需乘两个横坐标。

<form class="rag-reel" id="addition-shift" tabindex="-1" aria-labelledby="addition-shift-title">
<div class="rag-toolbar">
<strong id="addition-shift-title">把位置加到内容上，哪一格会被抵消？</strong>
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
<figure class="diagram" id="addition-shift-full" title="空心点不动，比较虚线的长度"><img src="assets/papers/addition-shift.svg" width="536" height="388" alt="两段内容都取二、零。位置从零和一同时加二后，两支相加后的箭头从二、一与三、零变成二、负一与一、零。水平分量相乘，内积从六变成二。" /></figure>
<p><strong>先盯住向右两格的内容</strong>实线是 Q，虚线是 K。播放时，把橙色短箭头接在空心点上。每次把两个位置一起加一，猜猜哪一步会改变内积。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="addition-shift-1" title="1 / 4　两个内容完全一样"><img src="assets/papers/addition-shift-1.svg" width="432" height="448" alt="Q 和 K 都从原点指向右方两格，终点为同一个空心点。" /></figure>
<p><strong>先别加位置</strong>两个横坐标都是 2，纵坐标都是 0。只比较内容，内积就是 2 × 2 = 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="addition-shift-2" title="2 / 4　分别加上、加右"><img src="assets/papers/addition-shift-2.svg" width="432" height="448" alt="位置零给 Q 加向上的一格，位置一给 K 加向右的一格。结果为二一、三零。" /></figure>
<p><strong>先把两个位置放在 0、1</strong>Q 往上添一格，不改变横坐标。K 却从 2 伸到 3。两支短箭头互相垂直，内积多出的 2 来自 K 的位置碰到了 Q 的内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="addition-shift-3" title="3 / 4　一起前进一格"><img src="assets/papers/addition-shift-3.svg" width="432" height="448" alt="位置一给 Q 加向右的一格，位置二给 K 加向下的一格。横坐标变成三和二。" /></figure>
<p><strong>哪一支伸长了？</strong>现在是 Q 向右多出一格，K 向下。相乘的顺序调了个头，仍是 6。只试这一次平移，就会误以为内积总不变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="addition-shift-4" title="4 / 4　一起再前进一格"><img src="assets/papers/addition-shift-4.svg" width="432" height="448" alt="Q 在二，加向下的一格；K 在三，加向左的一格。二乘一等于二。" /></figure>
<p><strong>K 往回缩了一格</strong>从 K 的空心点往左走，终点只剩 1。两支短箭头还是垂直，内容那一项仍是 4，交叉项却从加 2 变成减 2。</p>
</div>
</div>
</form>

2017 论文把位置向量**加到**内容上。为方便看方向，这里让两段内容都向右 2 格，不再额外投影；位置本身是一支长度为 1 的小箭头，按顺时针方向依次指上、右、下、左。每步转 90° 是自拟频率。

- 第一次，Q 加“上”，K 加“右”。两支结果箭头的横坐标分别是 2 和 3，内积 **6**。
- 两边同时后移两格，Q 加“下”，K 加“左”。横坐标变成 2 和 1，内积 **2**。

两支**位置小箭头**一直垂直。问题出在它们和**内容**加在了一起。从位置 0、1 一起挪到 2、3 后，K 的位置小箭头把向右的内容抵消了一部分。能从一个位置推算下一个位置，不代表混合后的打分只看距离。 [换成旋转再试同样的平移](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)

<details><summary>读 Attention §3.5｜一步位移怎样由一次矩阵乘法得到？</summary>

看 p.6 未编号的两行位置编码。$t$ 是位置，$i$ 是从 0 数起的坐标对编号；偶数坐标放正弦，奇数坐标放余弦。

$$
\begin{aligned}
\omega_i&=10000^{-2i/d_{\rm model}},\\
p_{t,2i}&=\sin(t\omega_i),\\
p_{t,2i+1}&=\cos(t\omega_i).
\end{aligned}
$$

每一对坐标有自己的转速。将这一对按列记为 $s_i(t)=[\sin(t\omega_i),\cos(t\omega_i)]^\top$。令 $a=\Delta\omega_i$，把正弦、余弦的和角公式分行写出：

$$
\begin{aligned}
s_i(t+\Delta)&=
\begin{bmatrix}
\cos a&\sin a\\
-\sin a&\cos a
\end{bmatrix}s_i(t).
\end{aligned}
$$

固定偏移就固定了这张矩阵。验符号：从 $[0,1]^\top$ 出发，令 $a=\pi/2$，得到 $[1,0]^\top$，由上转向右。**右上正、左下负**是因为先写正弦。若先写余弦，两个符号会交换。

频率按等比变化。有限偶数宽度下，最慢一对的波长是 $2\pi\,10000^{1-2/d_{\rm model}}$，接近但不到 $2\pi\cdot10000$。原论文把可表达固定偏移、可能推广到更长序列作为动机，并没有证明长度外推必然成功。

</details>

<details><summary>读 RoFormer 式 (1)–(10)｜展开后，哪些项还记得绝对位置？</summary>

以下改用列向量。先只看同频的位置对，$s_i(m)^\top s_i(n)=\cos((m-n)\omega_i)$，确实只见位置差。可是一旦内容和位置先相加，再分别投影，记 $B=W_q^\top W_k$，就变成四项：

$$
\begin{aligned}
s_{mn}&=(x_m+p_m)^\top B(x_n+p_n)\\
&=x_m^\top Bx_n\\
&\quad+x_m^\top Bp_n+p_m^\top Bx_n\\
&\quad+p_m^\top Bp_n.
\end{aligned}
$$

中间两项让内容分别碰到位置 $n$ 和 $m$。图里取 $B=I$，第一项一直是 4，最后一项一直是 0，中间两项合计从 $+2$ 变成 $-2$。一般的 $B$ 甚至不保证最后一项还具有原先的旋转对称性。

读 RoFormer §§2.1–2.3 时，可按作者修改了哪一项来区分：

- 式 (5) 给 K、V 注入相对距离向量。若把距离截在阈值上，超过阈值的同向远距离共享同一标记。
- 式 (8) 直接在打分上加偏置。若按相对距离取 $b_{m-n}$，就能改变分配而不改 V。
- 式 (6) 展开四项；式 (7)、(9)、(10) 对内容与位置的交叉项、纯位置项作不同取舍。保留哪几项，决定能表达哪些相互作用，以及要计算什么。

这是对 RoFormer 背景节的比较，不表示逐篇核过该节引用的历史论文。

</details>

## 6. RoPE 改成旋转，为什么两边一起移就没事？

把位置小箭头收起来。**这一次，不往内容上加东西，而是直接转动投影后的内容箭头。** 查询 Q 与键 K 各按自己的位置转。若两边都后移一格，就像把整张纸转了一格，两支箭头之间的夹角不会变。

用两支长度都为 1 的箭头做实验。只需记住三种读数：同向是 **1**，垂直是 **0**，正相反是 **−1**。仍然只检查遮挡前的一对打分，不要求这对位置在因果模型里互相可见。

<form class="rag-reel" id="rope-shift" tabindex="-1" aria-labelledby="rope-shift-title">
<div class="rag-toolbar">
<strong id="rope-shift-title">两支箭头，每移一格逆时针转 90°</strong>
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
<figure class="diagram" id="rope-shift-full" title="自拟示例 · 共同平移与单边移动"><img src="assets/papers-rope-shift.svg" width="432" height="474" alt="按每格逆时针九十度旋转，位置从零、一一起移到二、三时内积仍为负一。只把键继续移至四时内积变成零。" /></figure>
<p><strong>看夹角，不看指向哪边</strong>实线是查询 Q，虚线是键 K。位置从 0、1 改成 2、3，两支箭头各自掉头，仍然正相反。再单移 K 会怎样？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rope-shift-1" title="1 / 5　固定内容"><img src="assets/papers/rope-shift-1.svg" width="432" height="474" alt="未加位置，两支长度为一的内容箭头分别指右、指上，互相垂直，内积为零。" /></figure>
<p><strong>先把位置都设为 0</strong>两支箭头长度都是 1。Q 向右，K 向上，互相垂直，所以内积为 0。以后只改位置，不换内容。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rope-shift-2" title="2 / 5　建立起点"><img src="assets/papers/rope-shift-2.svg" width="432" height="474" alt="查询在位置零仍向右，键在位置一转向左。两支箭头正相反，内积为负一。" /></figure>
<p><strong>把 K 放到位置 1</strong>K 从朝上转成朝左，Q 还朝右。两支单位箭头正相反，内积是 −1。记住这个起点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rope-shift-3" title="3 / 5　共同平移一格"><img src="assets/papers/rope-shift-3.svg" width="432" height="474" alt="查询在位置一指上，键在位置二指下。两支箭头一起转过九十度，内积仍为负一。" /></figure>
<p><strong>两边一起转四分之一圈</strong>Q 来到位置 1，K 来到位置 2。一个朝上，一个朝下，夹角仍是 180°，内积仍是 −1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rope-shift-4" title="4 / 5　共同平移两格"><img src="assets/papers/rope-shift-4.svg" width="432" height="474" alt="查询在位置二指左，键在位置三指右。与最初的位置相比都加二，内积仍为负一。" /></figure>
<p><strong>都掉头了，分数没变</strong>再一起前进一格，Q 向左，K 向右。和起点比都加了 2，K 仍比 Q 多走一格。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="rope-shift-5" title="5 / 5　只平移一边"><img src="assets/papers/rope-shift-5.svg" width="432" height="474" alt="查询留在位置二仍向左，键到位置四指上。夹角变回九十度，内积变成零。" /></figure>
<p><strong>只让 K 再前进一格</strong>Q 停在 2，K 到了 4。现在相差两格，不是一格。夹角变成 90°，内积由 −1 变为 0。</p>
</div>
</div>
</form>

上一节的位置小箭头按正弦、余弦的顺序画，所以顺时针转。这里用普通横纵坐标，正角逆时针转。每格 90° 是为了让方向一眼可辨，不是论文默认频率。共同平移时，Q 和 K 各自都变了，**保住的是它们的内积**。只改 K 时，两支箭头转得不一样多，分数就可能改变。注意这里的 −1 是匹配分数，不是负的 softmax 份额。

这条结论有两个前提：**内容向量固定，对应的一对坐标用相同的转速。** 真的在“猫追球”前面加上“小狗看见”，先前层算出的内容、可读的前缀、参与分配的其他键都可能变化。不能由此断言模型还会给“球”相同的概率。

<details><summary>读式 (11)–(16)｜把两次旋转化成一次相减</summary>

令 $m$ 是查询的位置，$n$ 是键的位置，$q=W_qx_m$、$k=W_kx_n$ 是还没注入本层位置的投影结果。式 (11) 要求打分里的**显式位置**只以位移出现，没要求两个向量本身与位置无关。

对普通 $[x,y]^\top$ 列向量，正角取逆时针方向，先写出一对坐标的旋转：

$$
R(a)=\begin{bmatrix}
\cos a&-\sin a\\
\sin a&\cos a
\end{bmatrix}.
$$

让 Q、K 分别转 $m\omega$ 和 $n\omega$。做内积时左边要转置，恰好相当于把那一侧的旋转倒过来：

$$
\begin{aligned}
\widetilde q_m&=R(m\omega)q,\\
\widetilde k_n&=R(n\omega)k,\\
\widetilde q_m^\top\widetilde k_n
&=q^\top R(m\omega)^\top R(n\omega)k\\
&=q^\top R((n-m)\omega)k.
\end{aligned}
$$

用到的是 $R(a)^\top=R(-a)$ 和 $R(a)R(b)=R(a+b)$。同时加 $c$ 后，$(n+c)-(m+c)=n-m$。图里 $q=(1,0)^\top,k=(0,1)^\top,\omega=\pi/2$，所以起点 $(m,n)=(0,1)$ 与平移后的 $(2,3)$ 都算得 $-1$。

</details>

<details><summary>辨号｜为什么矩阵写 n − m，复数却可以写 m − n？</summary>

把 $q=(a,b)^\top,k=(c,d)^\top$ 代进去，令 $\delta=n-m$：

$$
\begin{aligned}
s_{mn}&=(ac+bd)\cos(\delta\omega)\\
&\quad+(bc-ad)\sin(\delta\omega).
\end{aligned}
$$

若把同一对数看成复数 $z_q=a+ib,z_k=c+id$，对键取共轭，乘积为 $(ac+bd)+i(bc-ad)$。再乘旋转因子，取实部就得到同一个数：

$$
s_{mn}=\operatorname{Re}\!\left(
 z_q\overline{z_k}\,e^{i(m-n)\omega}
\right).
$$

共轭使角度相减；交换差的方向时，正弦项也变号。比较两份推导要同时核对行列约定、配对顺序、正转方向、共轭落在哪一边和位移定义。只把矩阵式里的差号单独反过来，图中起点就会错算成 $+1$。

</details>

<details><summary>选读 §3.4.1｜为什么每走一格，都转同样多？</summary>

把非零向量写成“长度和方向”。一种构造是让长度不随位置变，让 Q、K 的原方向各加同一个位置相位函数 $\phi$。若相位增量只由位置差决定，就有

$$
\begin{aligned}
\phi(t+\Delta)-\phi(t)&=g(\Delta),\\
\phi(t+1)-\phi(t)&=g(1)=\omega.
\end{aligned}
$$

在整数位置上，逐步相加，得到 $\phi(t)=\phi(0)+t\omega$（角度按整圈等价）。公共起始相位在差里消掉，可以取零。这解读了式 (20)–(33) 的一条构造路线，不是从内积约束证明所有位置编码都只能这样做。

</details>

## 7. 四个数都在，为什么换个配对就错了？

把一个头想成一排小表盘，每两根坐标轴组成一只表盘。现在给四个数 `2、3、5、7`，第一只表转 90°，第二只转 180°。转 90° 的办法是**交换两个数，再给新的第一个数变号**；转 180° 就把两个数都变号。

<form class="rag-reel" id="pair-layout" tabindex="-1" aria-labelledby="pair-layout-title">
<div class="rag-toolbar">
<strong id="pair-layout-title">2 的搭档是谁？先沿紫线找第一格</strong>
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
<figure class="diagram" id="pair-layout-full" title="实线转 90°，虚线转 180°"><img src="assets/papers/pair-layout.svg" width="536" height="389" alt="输入二、三、五、七。相邻配对先把二、三旋转九十度，再把五、七旋转一百八十度。按另一种前后半配对但不重排输入，结果完全不同。" /></figure>
<p><strong>改布局，能不能不改答案？</strong>两种配对都能旋转。盯住 3 和 5：只换连线，和连输入、输出的列序一起换，会发生什么？角度只为手算选取。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-layout-1" title="1 / 4　相邻的前两格先转"><img src="assets/papers/pair-layout-1.svg" width="432" height="448" alt="二和三交换，三变为负三；后两格暂存五和七。" /></figure>
<p><strong>先转四分之一圈</strong>(2, 3) 的横坐标变成原先纵坐标的相反数，纵坐标接过原来的 2。也就是先交换，再给新的第一格变号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-layout-2" title="2 / 4　相邻的后两格再转"><img src="assets/papers/pair-layout-2.svg" width="432" height="448" alt="五和七各自变号，不互换。按原顺序读出负三、二、负五、负七。" /></figure>
<p><strong>再转半圈</strong>半圈相当于转两次直角。第二对的两个数都变号，次序不变。把这一排留作对照。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-layout-3" title="3 / 4　只把连线改成跨半排"><img src="assets/papers/pair-layout-3.svg" width="432" height="448" alt="原输入不动，二和五配成第一对，三和七配成第二对。输出负五、负三、二、负七。" /></figure>
<p><strong>四个输入都还在，搭档变了</strong>跨半排取搭档，第一格要接第三格的 5，所以写下 −5。现在 3 属于转半圈的那对，留在第二格变成 −3。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-layout-4" title="4 / 4　先重排，再还原"><img src="assets/papers/pair-layout-4.svg" width="432" height="448" alt="上排先放二、五、三、七。跨半排旋转得到负三、负五、二、负七。换回中间两列，与相邻配对一致。" /></figure>
<p><strong>让同一对始终用同一个角度</strong>先交换中间两列，2 又能和 3 配上。按新布局旋转，再把输出的中间两列换回来，四格逐一吻合。</p>
</div>
</div>
</form>

相邻配对时，2 的搭档是 3，第一格输出 −3。改成前后半配对，2 的搭档变成 5，第一格就成了 −5。**两种布局都能用，不能只换配对函数。** 要让已有模型保持等价，必须连投影输出坐标、权重、频率表和缓存中的布局一起对应重排。

同样的错位还会发生在时间轴。旧键在位置 9，新查询在位置 11，旧键比它早 2 格。若新块从数组下标 0 开始，就把查询位置也写成 0，旧键反而会显得晚 9 格。要么继续用逻辑位置 11，要么把两边的坐标系一起平移，并相应处理已经旋转的键。[回到笔记看哪些键值会留在缓存](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)

<form class="rag-reel" id="cache-offset" tabindex="-1" aria-labelledby="cache-offset-title">
<div class="rag-toolbar">
<strong id="cache-offset-title">新块从 0 开始，旧键的角度怎么办？</strong>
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
<figure class="diagram" id="cache-offset-full" title="同一把旧键，三个位置差"><img src="assets/papers/cache-offset.svg" width="432" height="448" alt="位置九的键与十一的查询相差负二。只把查询改为零，差变为九；两边都减九，差恢复为负二。" /></figure>
<p><strong>新块的第 0 项，是整句的第 11 项</strong>自拟三槽滑窗，含当前位置。Q、K 的内容都朝右，每格逆时针转 90°。只看一对坐标，试着保住旧键和新查询的夹角。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cache-offset-1" title="1 / 5　先写入旧键和值"><img src="assets/papers/cache-offset-1.svg" width="432" height="448" alt="位置九和十分别写入槽零和一。键按位置转过九、十个直角，值八和四不旋转。" /></figure>
<p><strong>槽号只告诉你写到哪里</strong>按位置除以 3 的余数选槽。位置 9 在槽 0，键却要转 9 格，指向上方。值 8 保持原样。下方虚线是选中的旧键。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cache-offset-2" title="2 / 5　把 11 放进空槽"><img src="assets/papers/cache-offset-2.svg" width="432" height="448" alt="位置十一写入槽二。位置九的旧键向上，新查询在十一向下，相差负二，内积负一。" /></figure>
<p><strong>现在用 11 提问</strong>新位置的键和值写入槽 2。查询只在下方参与比较，不进缓存。它比旧键晚 2 格，两个直角正好转了半圈。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cache-offset-3" title="3 / 5　误用块内下标 0"><img src="assets/papers/cache-offset-3.svg" width="432" height="448" alt="缓存不变，查询却按零旋转。下方两支箭头垂直，位置差从负二误变为九。" /></figure>
<p><strong>旧键没动，只有 Q 回到起点</strong>拿数组下标给 Q 定角度，箭头就朝右了。明明是过去的键，看起来却比查询晚 9 格。这里单看打分，不改可见集合。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cache-offset-4" title="4 / 5　改用同一个新原点"><img src="assets/papers/cache-offset-4.svg" width="432" height="448" alt="把原位置九、十、十一都减九。旧键改向右，查询改向左，内积恢复负一。" /></figure>
<p><strong>两边都减 9 才能对上</strong>也可以一直沿用原编号。若要换原点，已缓存的旋转键也得反转 9 格，再用位置 2 提问。只改标签不行，值不用动。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cache-offset-5" title="5 / 5　窗口滑动，复用槽 0"><img src="assets/papers/cache-offset-5.svg" width="432" height="448" alt="位置十二替换槽零中的九，存入新键和值二。窗口还留十、十一；十的键与十二的查询仍差负二。" /></figure>
<p><strong>这次才真的丢掉了旧键</strong>三格滑窗只需 10、11、12。覆盖槽 0 时写入的是位置 12 的记录，按新原点转 3 格。若还要全局读取，就不能这样丢弃 9。</p>
</div>
</div>
</form>

[译稿 77:00–79:32 的增量读取](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p59)里有一处校正：能复用旧计算，不等于缓存了旧查询或整张分数表。这里的三槽轮换是自拟例子。为处理位置 11，开头只保留窗口内还要用的 9 和 10。

<details><summary>读式 (14)–(16)｜一只表盘的证明怎样覆盖整个头？</summary>

$d$ 是每个头中实际参与旋转的偶数维度，不是整层宽度。用从 0 开始的坐标对编号 $j$。每对有自己的频率，对应的查询和键用同一频率：

$$
\omega_j=10000^{-2j/d},\qquad 0\leq j<d/2.
$$

把每对的 $R(m\omega_j)$ 放在大矩阵 $R_m$ 的对角线上，其余块为零。各对互不干涉，上一节的抵消也就逐对发生：

$$
\begin{aligned}
R_m^\top R_n&=R_{n-m},\\
(R_mq)^\top R_nk
&=x_m^\top W_q^\top R_{n-m}W_kx_n.
\end{aligned}
$$

取 $m=n$ 可见 $R_m^\top R_m=I$，所以 $\|R_mq\|_2=\|q\|_2$。这只说明**旋转本身**不拉长箭头。投影得到的 Q、K 仍可能很长，不能由此保证打分、整个残差网络或梯度稳定。

</details>

<details><summary>读式 (34)｜为什么可以不建那张大矩阵？</summary>

对一对坐标 $(u,v)$ 转角 $a$，两行分别读成

$$
\begin{aligned}
u'&=u\cos a-v\sin a,\\
v'&=v\cos a+u\sin a.
\end{aligned}
$$

把两行看成原来的 $(u,v)$ 乘余弦，加上转过直角的 $(-v,u)$ 乘正弦。相邻配对时，用 $J$ 表示这次带符号的交换：

$$
\begin{aligned}
J(x)_{2j}&=-x_{2j+1},\\
J(x)_{2j+1}&=x_{2j}.
\end{aligned}
$$

令 $c_m,s_m$ 把每对的余弦和正弦各重复两次，所有坐标一起做逐元素乘加：

$$
R_mx=x\odot c_m+J(x)\odot s_m.
$$

p.7 式 (34) 的 $\otimes$ 在这里按对应坐标相乘读，本页用 $\odot$，避免看成 Kronecker 积。每个词元、每个头只需 $O(d)$ 工作，不必建 $d\times d$ 的稠密矩阵。配对不能跨词元、头或批次。固定 A1 §3.4.5 只转 Q、K，不转 V：改变的是怎样选择值，而不是顺手把取回的内容也转一遍。

</details>

## 8. RoPE 还保证了什么？先试两个反例

### §8.1　离得越远，分数一定越小吗？

让 Q、K 只在第一对坐标上有数，其他坐标全写零。两支内容箭头都向右，长度都是 1。现在不再用每步 90° 的教学频率，改用论文默认第一对的转速：**每步 1 弧度，约 57°**。走 3 步，快要指向反方向；走 6 步，却快转回原处了。

<form class="rag-reel" id="decay-rebound" tabindex="-1" aria-labelledby="decay-rebound-title">
<div class="rag-toolbar">
<strong id="decay-rebound-title">看 K 的影子：走远了，会不会转回来？</strong>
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
<figure class="diagram" id="decay-rebound-full" title="单频内积，虚线只连接整数点"><img src="assets/papers/decay-rebound.svg" width="536" height="336" alt="只开默认的第一对坐标，两个内容向量相同且长度为一。按距离取整数，距离三时内积约为负零点九九，距离六时约为正零点九六。" /></figure>
<p><strong>把“衰减”当成逐步下降，试着找反例</strong>只开第一对坐标，Q 朝右不动。K 每格转 1 弧度。圆盘上的点给出 K 在水平轴上的投影，下面把每个整数距离的读数记下来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="decay-rebound-1" title="1 / 5　从重合开始"><img src="assets/papers/decay-rebound-1.svg" width="432" height="448" alt="两支单位箭头都朝右，水平分量是一，折线从距离零、内积一开始。" /></figure>
<p><strong>把 Q 固定在位置 0</strong>实线 Q 和虚线 K 叠在一起。Q 的纵坐标是 0，所以 K 的横坐标就是这次内积。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="decay-rebound-2" title="2 / 5　向左越过竖直线"><img src="assets/papers/decay-rebound-2.svg" width="432" height="448" alt="K 逆时针转两弧度，指向左上方，投影落在负零点四二附近。" /></figure>
<p><strong>距离 2，内积已经变负</strong>K 走两步，约转了 115°。看它的端点向下投出的影子，已从原点右边移到了左边。记住它离原点约 0.42。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="decay-rebound-3" title="3 / 5　几乎转到最左端"><img src="assets/papers/decay-rebound-3.svg" width="432" height="448" alt="距离三的内积约负零点九九，绝对值从距离二的零点四二升到零点九九。" /></figure>
<p><strong>只看大小也不是一路变小</strong>第三步接近半圈，内积更负了，影子到原点的距离却更大了。现在连“绝对值总在减小”也被推翻了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="decay-rebound-4" title="4 / 5　转过最低点"><img src="assets/papers/decay-rebound-4.svg" width="432" height="448" alt="K 经左下方转到右下方，距离五的水平分量约正零点二八，内积已经回升。" /></figure>
<p><strong>再走两步，符号换了回来</strong>在第 3 格停下，容易以为远处只会更差。继续走到第 5 格，横坐标又为正，曲线已从谷底抬起。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="decay-rebound-5" title="5 / 5　接近转满一圈"><img src="assets/papers/decay-rebound-5.svg" width="432" height="448" alt="第六格的单位键指向右下方，横坐标约正零点九六，接近起点的正一。" /></figure>
<p><strong>距离翻倍，打分反弹</strong>从第 3 格到第 6 格，分数由约 −0.99 升到约 +0.96。这是一对向量的内积，不是把一整行分数归一化后的权重。</p>
</div>
</div>
</form>

相距 3 格时内积约 −0.99，相距 6 格时约 +0.96。即使不管正负，只看大小，也会从第 2 格的 0.42 回升到第 3 格的 0.99。**连默认频率都允许反弹。**

那论文 p.8 Figure 2 画的是什么？很多只表盘同时转，有时方向接近，有时彼此抵消。作者画的是与多种频率相加有关的**相对上界**在有限距离内的走势，曲线本身也有起伏。它不是某个头实测的注意力，更不意味着每对词的分数、每个归一化后的权重都会随距离单调下降。

给从未见过的位置算出角度，只说明公式还能算。模型有没有学过这种距离、干扰词变多后还能不能答对，要[另做长度外推实验](#/c/stanford-cs336-2026/lec/ext03?v=notes)。

<details><summary>选读 §3.4.3｜用分部求和拆开式 (35)–(37) 的上界</summary>

单频反例就是 $s(\Delta)=\cos\Delta$。多频时，沿用复数写法，令 $\Delta=m-n$，$r=d/2$。$h_j$ 记录内容，$S_t$ 只把前 $t$ 个频率的单位旋转向量相加：

$$
\begin{aligned}
h_j&=z_{q,j}\overline{z_{k,j}},\quad h_r=0,\\
S_t(\Delta)&=\sum_{j=0}^{t-1}e^{i\Delta\omega_j},\quad S_0=0.
\end{aligned}
$$

把每一个旋转向量改写成前后两个部分和之差，再收集同一个 $S_{j+1}$ 的系数：

$$
\begin{aligned}
C&=\sum_{j=0}^{r-1}h_je^{i\Delta\omega_j}\\
&=\sum_{j=0}^{r-1}h_j(S_{j+1}-S_j)\\
&=\sum_{j=0}^{r-1}(h_j-h_{j+1})S_{j+1}.
\end{aligned}
$$

打分是 $C$ 的实部。先用三角不等式，再把最大系数变化量提出来：

$$
\begin{aligned}
|\operatorname{Re}C|&\le |C|\\
&\le\sum_{j=0}^{r-1}|h_j-h_{j+1}|\,|S_{j+1}|\\
&\le\max_{0\le j<r}|h_j-h_{j+1}|\sum_{t=1}^r|S_t|.
\end{aligned}
$$

最后一行左边的因子随内容变；右边那一串长度只由频率和位移决定。原图考察后者除以 $r$ 之后的量。即便上界下降，也不要求每个被它约束的数同步下降。注意式 (36) 最后一个求和号**前面有负号**。把它乘进括号，$-(h_{j+1}-h_j)=h_j-h_{j+1}$，正是上面的次序。到式 (37) 取模后，整体的负号才可以直接去掉。

</details>

### 8.2　取回两个正数，结果能比它们都小吗？

还是 8 和 4。普通 softmax 的份额非负且加起来等于 1，只要是在做这一步的加权平均，读到的数一定在 **4 和 8 之间**。RoFormer 另谈了一种线性注意力，式 (19) 却可以读出 **2**。

<form class="rag-reel" id="signed-read" tabindex="-1" aria-labelledby="signed-read-title">
<div class="rag-toolbar">
<strong id="signed-read-title">分子转了半圈，分母也要跟着转吗？</strong>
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
<figure class="diagram" id="signed-read-full" title="实线 Q、虚线 K；分母用原方向"><img src="assets/papers/signed-read.svg" width="536" height="378" alt="一个查询与两把键的特征原本同向。只在分子中把第二把键转半圈，分子变成八减四，分母仍是一加一，读出二。" /></figure>
<p><strong>先把 4 和 8 圈成一段</strong>下面绿线是两个值之间的范围。暂不加因果遮挡，两把键都可读。这里先试非负特征，再试式 (19)，最后换回普通 softmax。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="signed-read-1" title="1 / 5　从同向的特征出发"><img src="assets/papers/signed-read-1.svg" width="432" height="448" alt="两列中查询和键的单位特征都朝右。两项各有一份，结果是六。" /></figure>
<p><strong>先按式 (18) 算一次</strong>先不转。两个键和查询同向，内积都是 +1。两项合计 12，分母是 2，读出的 6 正好在绿线中间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="signed-read-2" title="2 / 5　只看式 (19) 的分子"><img src="assets/papers/signed-read-2.svg" width="432" height="448" alt="分子第二列的键掉头，查询不动，原先的加四变成减四。" /></figure>
<p><strong>值 4 没变，乘数变了</strong>查询和第一把键在 0，第二把键在 1。自拟每格转半圈，第二个内积变成 −1。现在只算出分子，还不能把 4 当答案。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="signed-read-3" title="3 / 5　拿原来的方向算分母"><img src="assets/papers/signed-read-3.svg" width="432" height="448" alt="分母里的两把键都向右。分子四除以分母二，读数二落在四至八之外。" /></figure>
<p><strong>这次不是加权平均</strong>分母不转，所以两项仍是 1 和 1。结果相当于取一半的 8，减一半的 4。两个系数相加是 0，不是 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="signed-read-4" title="4 / 5　故意把分母也转了"><img src="assets/papers/signed-read-4.svg" width="432" height="448" alt="若分母也使用掉头的第二把键，会得到一减一，分母为零。" /></figure>
<p><strong>分子不变，却没法读了</strong>下排也转半圈，本来要相加的两项正好抵消。这说明为什么式 (19) 要留着原分母，不保证任意原分母都非零。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="signed-read-5" title="5 / 5　换回普通 softmax"><img src="assets/papers/signed-read-5.svg" width="432" height="448" alt="仍用同向、反向的二维单位箭头。缩放并取指数后份数约为二点零三和零点四九，读数约七点二二。" /></figure>
<p><strong>负分数不等于负份额</strong>把同样的单位箭头当作普通二维 Q、K。内积 +1、−1 各除以根号 2 再取指数，得到的两份都为正。图中份数取近似，读数用未舍入值。</p>
</div>
</div>
</form>

这次把查询和第一把键放在位置 0，第二把键放在位置 1，人为设每格转半圈。分子里同向记 +1，反向记 −1，所以是 8 减 4。分母仍按原方向算，是 1 加 1。得到 **4 除以 2，等于 2**。若连分母也照着转，就成了 1 减 1，没法除。

这里换了相似度的算法，也换了归一化的方法。**可以把 RoPE 用在线性注意力里，不代表给普通 softmax 注意力加上 RoPE，计算量就变成线性了。** [继续读其他架构怎样减少计算](#/c/stanford-cs336-2026/lec/lec04?v=notes)

<details><summary>读式 (17)–(19)｜先把键和值合起来，省在哪一步？</summary>

式 (17) 把权重写成相似度除以相似度之和。式 (18) 换用特征映射 $\phi(q),\psi(k)$ 的内积作相似度，通常选非负特征。先固定可见的键集合，按列存向量；矩阵乘法结合律允许把查询提出来：

$$
\begin{aligned}
G&=\sum_n\psi(k_n)v_n^\top,\\
z&=\sum_n\psi(k_n),\\
o_m^\top&=\frac{\phi(q_m)^\top G}{\phi(q_m)^\top z}.
\end{aligned}
$$

多个查询可以共用 $G,z$；若是因果前缀，可随位置递增累加。特征宽度和值宽度固定时，不必为所有位置对单独建立分数，工作量可随序列长线性增长。任意形状的遮挡未必允许这样复用。

式 (19) **先做特征映射，再旋转分子的特征**；分母仍用未旋转的 $z$ 和查询特征：

$$
\begin{aligned}
G_R&=\sum_n R_n\psi(k_n)v_n^\top,\\
o_m^\top&=\frac{(R_m\phi(q_m))^\top G_R}
{\phi(q_m)^\top z}.
\end{aligned}
$$

这样可避免旋转后的正负项在分母抵消，但原分母仍须非零。图中 $\phi(q_0)=\psi(k_0)=\psi(k_1)=(1,0)^\top$，$R_0=I,R_1=-I$，最终两个系数为 $1/2,-1/2$，和是 0。这不是一组概率，也不说明 $\exp(q^\top k/\sqrt{d_k})$ 自动拥有同样的精确有限维分解。

</details>

## 9. 只传一跳就够，为什么还会贵？

让第 6 个位置用到第 0 个位置的消息。全局因果注意力可以直接读过去。若每层只看自己和前两个位置，消息就得从 0 到 2，再到 4，最后到 6。这里从 0 开始编号，一共 7 个位置。

<form class="rag-reel" id="path-hops" tabindex="-1" aria-labelledby="path-hops-title">
<div class="rag-toolbar">
<strong id="path-hops-title">从 0 往右传，走到 6 要几层？</strong>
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
<figure class="diagram" id="path-hops-full" title="箭头从旧位置指向接收消息的位置"><img src="assets/papers/path-hops.svg" width="536" height="376" alt="七个位置上，全局因果注意力可以从零直达六。含自己的三格滑窗至少要零到二到四到六三跳。单向循环状态要传六次。" /></figure>
<p><strong>先看通路，再数一层里的格子</strong>上面只追踪 0 的消息。下方两张小表中，每行一个查询，每列一个键。着色一格就是允许一对位置交互，别把它当成走了一跳。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="path-hops-1" title="1 / 5　第一层就连通"><img src="assets/papers/path-hops-1.svg" width="432" height="448" alt="全局因果读取让六号可以直接接收零号的消息。左下七行分别有一至七个允许格。" /></figure>
<p><strong>一条箭头只算一跳</strong>第 6 格在第一层就能读输入 0。若要算出整层七格，下方左表合起来却有 1 + 2 + … + 7 = 28 个位置对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="path-hops-2" title="2 / 5　窗口含自己共三格"><img src="assets/papers/path-hops-2.svg" width="432" height="448" alt="局部第一层的零、一、二可收到输入零的消息。下方右表只留对角线和左边两条带。" /></figure>
<p><strong>新的一层，最多向右传两格</strong>第 2 格能读 0、1、2；第 3 格已经够不着 0。下方右表有 1 + 2 + 5 × 3 = 18 对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="path-hops-3" title="3 / 5　第二次交给位置 4"><img src="assets/papers/path-hops-3.svg" width="432" height="448" alt="位置二接到消息后，下一层把它传到位置四；五和六还收不到。" /></figure>
<p><strong>同一层不能连走两跳</strong>第 4 格读的是上一层的 2。不能先更新同一层的 2，再拿更新后的 2 给同一层的 4。那会偷偷多算一层。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="path-hops-4" title="4 / 5　第三次才到位置 6"><img src="assets/papers/path-hops-4.svg" width="432" height="448" alt="三条箭头依次经过二、四、六。三个完整滑窗层每层十八对，共五十四对。" /></figure>
<p><strong>每层省了，凑够距离未必省</strong>按每层七格全算，三层共 3 × 18 = 54 对。它超过了一层全局的 28 对。这里只比接通这条路的开销，不是说两种网络效果相同。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="path-hops-5" title="5 / 5　换成一个个传的状态"><img src="assets/papers/path-hops-5.svg" width="432" height="448" alt="循环状态沿零到六传递六次。下面两张表仍只对照全局和局部注意力的一层。" /></figure>
<p><strong>还有第三种等待</strong>单向循环在同一层里也得等前一个位置的状态。六次传递是串行依赖，不能把下面注意力的 28 对或 18 对当成它的跳数。</p>
</div>
</div>
</form>

**传递走几跳**和**一层要比较多少对**是两笔账。把七行允许读取的格子都数上，全局因果要算 1 到 7 的和，共 28 对。三格窗口只算 1、2，再加五个 3，共 18 对，但一层还传不到最远处。这些是允许交互的对数，不是硬件计时。[换个窗口宽度，消息能走多远？](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)

还要问第三件事：**哪些步骤必须等前一步做完？** 训练时答案都在纸上，掩码可以让同一层的各行同时算。自回归生成时还没有写出“追”，就不能用它接着猜“球”。路径短只代表有机会沟通，不保证学会远距离推理。[把投影和前馈层也计入资源账单](#/c/stanford-cs336-2026/lec/lec02?v=notes)

<details><summary>读 Table 1｜把每层工作量、串行依赖和最长路径分开</summary>

Attention §4，pp.6–7。设长度 $T$、宽度 $d$，窗口宽度 $r$，卷积核宽度 $k$。下列依赖说的是序列轴，不是实际耗时。

- 全局自注意力的两两交互为 $O(T^2d)$，每层各行可并行，允许通信的两位置之间只需 $O(1)$ 跳。另有 Q/K/V 和输出投影 $O(Td^2)$，前馈层还要 $O(Td\,d_{\rm ff})$。
- 典型循环层的工作量为 $O(Td^2)$，时间方向有 $O(T)$ 个串行步骤，最远路径也为 $O(T)$。论文在 $T<d$ 的背景下比较交互与循环项，不能据此认定任意长度的完整注意力层都更快。
- 局部注意力交互为 $O(rTd)$，每层可并行。表中最远路径简写为 $O(T/r)$。若因果窗口**含自身**且 $r>1$，最远精确要 $\lceil(T-1)/(r-1)\rceil$ 层。$r=1$ 时无法跨位置传递。
- 普通稠密通道卷积每层约 $O(kTd^2)$，一层内可并行。连续卷积核每层只拓宽有限范围；表中 $O(\log_k T)$ 的最长路径要结合 p.7 正文的扩张卷积来读，不能套到固定相邻卷积上。

</details>

## 10. 原论文 §5.3：哪两步的学习率恰好一样？

第 2,000 步和第 16,000 步，都是峰值的一半。前者还在爬坡，后者已经下坡很久。把步数翻到 4 倍才会让下降段的学习率减半，所以两边并不对称。

<form class="rag-reel" id="warmup" tabindex="-1" aria-labelledby="warmup-title">
<div class="rag-toolbar">
<strong id="warmup-title">步数翻倍，学习率就减半吗？</strong>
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
<figure class="diagram" id="warmup-full" title="式 (3) 的学习率，不是训练损失"><img src="assets/papers/warmup.svg" width="536" height="331" alt="纵轴按峰值归一化。第二千步上升到一半，第四千步到峰值；第一万六千步才降回一半。" /></figure>
<p><strong>下方两根条，哪根短就用哪根</strong>两项都用峰值作单位。紫条随步数成比例增长，绿条按平方根的倒数缩短。先猜第 8,000 步的读数，再看两个候选值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="warmup-1" title="1 / 4　更新到第 2,000 步"><img src="assets/papers/warmup-1.svg" width="432" height="448" alt="紫条是峰值的一半，绿条约为峰值的 1.414 倍。短条决定当前学习率。" /></figure>
<p><strong>直线上升的半程</strong>预热总长 4,000 步，已经走了一半。紫条是 0.5，绿条还大于 1，取短的那条，图上的点就落在 50% 线上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="warmup-2" title="2 / 4　两条在第 4,000 步相遇"><img src="assets/papers/warmup-2.svg" width="432" height="448" alt="紫条和绿条同长，都等于一。曲线到达峰值。" /></figure>
<p><strong>两项恰好同长</strong>早一步，较小的还是上升项；晚一步，较小的变成下降项。所以交点就是最高点，不必另外指定一次切换。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="warmup-3" title="3 / 4　步数翻到 8,000"><img src="assets/papers/warmup-3.svg" width="432" height="448" alt="紫条变为二，绿条约为 0.707。当前点高于一半。" /></figure>
<p><strong>翻倍还不够</strong>4,000 变成 8,000，平方根只变成原来的约 1.414 倍。取倒数，学习率还剩峰值的约 70.71%，不是 50%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="warmup-4" title="4 / 4　再翻到 16,000"><img src="assets/papers/warmup-4.svg" width="432" height="448" alt="直线项是四，反平方根项回到一半。曲线首尾两点落在相同的百分之五十线上。" /></figure>
<p><strong>要让平方根翻倍，步数得乘四</strong>从第 4,000 步算起，步数变成四倍，绿色短条才缩到 0.5。现在用的是下降项，却和第 2,000 步的上升项等高。</p>
</div>
</div>
</form>

2017 论文先用 4,000 个更新步线性预热，再按步数的平方根倒数下降，优化器用 Adam。固定 A1 §4.3–4.4 改用 **AdamW，预热后余弦下降，到终点后保持最小学习率**。不能把两套方案拼成一个“默认配置”。[对照优化器和学习率的作用](#/c/stanford-cs336-2026/lec/ext02?v=notes)

<details><summary>读式 (3)｜两条线在哪里相交？峰值多大？</summary>

Attention p.7 的 Adam 取 $\beta_1=0.9,\ \beta_2=0.98,\ \epsilon=10^{-9}$。令 $t\geq1$ 为更新步，$w=4000$ 为预热步数。论文用两者中较小的一项：

$$
\eta(t)=d_{\rm model}^{-1/2}
\min(t^{-1/2},\,t w^{-3/2}).
$$

把两项相等的条件变形，得到 $t^{3/2}=w^{3/2}$，交点就是 $t=w$。左侧取直线，右侧取反平方根：

$$
\eta(t)=d_{\rm model}^{-1/2}
\begin{cases}
tw^{-3/2},&1\le t\le w,\\
t^{-1/2},&t>w.
\end{cases}
$$

峰值为 $1/\sqrt{d_{\rm model}w}$。基础模型宽度 512 时约为 0.000699。升到一半要 $w/2$ 步，降回一半要等到 $4w$ 步。横轴是参数更新次数，不是已经读过的词元数。

</details>

<details><summary>选读 §5.1、§5.2、§5.4｜照抄曲线，还漏了哪些训练条件？</summary>

作者按近似序列长度组批，每批约 25,000 个源端词元和 25,000 个目标端词元；当时基础模型用单机 8 张 P100 训练 100,000 步，文中报告约 12 小时。基础配置在子层输出与残差相加之前，以及嵌入与位置编码相加之后使用 0.1 的 dropout，还用了 0.1 的标签平滑，避免训练目标把全部概率压给一个类别。

这些条件会共同影响结果。换了每步词元数，同样的预热步数就对应不同的数据量；换了硬件和实现，历史时长也不能当作今天的承诺。

</details>

## 11. 换一个条件，原来的答案还成立吗？

回到“猫追球”，只拿出“追”能读的两列。实心小格是匹配份数。**不要动词序，也不要重算查询**，只交换已经算好的数据。甲、乙哪一次仍然读出 7？

<form class="rag-reel" id="swap-test" tabindex="-1" aria-labelledby="swap-test-title">
<div class="rag-toolbar">
<strong id="swap-test-title">先选甲或乙，再播放核算</strong>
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
<figure class="diagram" id="swap-test-full" title="两种交换都从第一行出发"><img src="assets/papers/swap-test.svg" width="536" height="294" alt="只画两个合法位置。原来猫有三份、值八，追有一份、值四；甲只交换两列的值，乙把键和值一起交换。" /></figure>
<p><strong>先别往下看答案</strong>盯住带着 8 的那条记录。虚线搬键对应的份数，实线搬值。两列都能读，查询不变；哪一种交换保住了原来的配对？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="swap-test-1" title="1 / 3　先看两列怎样配对"><img src="assets/papers/swap-test-1.svg" width="432" height="448" alt="起点不移动。左列三份配八，右列一份配四，读回六加一。" /></figure>
<p><strong>不换任何东西</strong>上排是起点，下排是操作后的两列。实心格一共四个，每个占四分之一。先在左列取 6，再在右列取 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="swap-test-2" title="2 / 3　甲：只让值换列"><img src="assets/papers/swap-test-2.svg" width="432" height="448" alt="虚线不交叉，值八和四沿实线换位。左列三份配四，右列一份配八。" /></figure>
<p><strong>份额没跟着 8 走</strong>8 被换到右边，只拿到四分之一。左列变成 3，右列变成 2。虽然总共仍是四份，结果少了 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="swap-test-3" title="3 / 3　乙：把整对一起搬"><img src="assets/papers/swap-test-3.svg" width="432" height="448" alt="从原始两列重新开始，键和值同时换位。左列一份配四，右列三份配八。" /></figure>
<p><strong>换的是求和次序</strong>从同一个起点出发，这次 8 和它的三份没有拆开。先加 1 再加 6，和先加 6 再加 1 没有区别。</p>
</div>
</div>
</form>

<details><summary>1．只换值，和把键值一起换，有什么不同？</summary>

甲读到 5：四分之三乘 4，加四分之一乘 8。乙仍读到 7：带着 8 的那把键无论放在哪个合法列，都拿到四分之三。整对一起换，只改变求和次序。若直接交换原句中的词，位置、投影和可见性都可能一起变，那是另一道题。[回放一次读取](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)

</details>

<details><summary>2．没有读到“球”这一列，为什么还能把“球”预测成第一名？</summary>

注意力在可读的键位置间分配份额，输出层在词表间分配概率。当前输入“追”可以读，因为目标已错开一格。看不到未来位置，不会把对应字从词表里删掉。

</details>

<details><summary>3．键宽从 64 变成 256，原始内积的典型波动要放大几倍？</summary>

在分量独立、均值零、单位方差的假设下，标准差翻一倍，从 8 到 16。缩放分母也要从 8 改成 16。减去行最大值不能代替这次缩放。

</details>

<details><summary>4．“上”转到“右”，和“右”转到“上”，可以照抄同一张矩阵吗？</summary>

不行。按正弦、余弦排列的位置对，前进四分之一圈会从上到右，矩阵右上为正。普通横纵坐标的逆时针正转从右到上，右上为负。比较两个位移公式时还要检查转置和复数共轭；只看写的是谁减谁不能判错。

</details>

<details><summary>5．两支箭头一起平移，内积没变，能断言它很小吗？</summary>

不能。两支同向且长度都是 100 的箭头，内积就是 10,000。旋转保长度，不限制投影得到的长度。只移动其中一支时，内积还可能改变。[回看单边移动](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)

</details>

<details><summary>6．把稠密矩阵换成带符号的成对交换，省了什么？</summary>

正确配对、逐元素乘上对应正余弦再相加，与同一块对角旋转矩阵的结果相同。只需按维度做线性量级的工作，不必存储和处理大量的零。换错搭档则改变了数学变换。

</details>

<details><summary>7．只开第一只表盘，怎样推翻“每远一格，内积必降”？</summary>

令 Q、K 只在第一对坐标上相同且非零。按每步 1 弧度，相隔 3 步几乎反向，6 步却几乎同向。多频上界的趋势没有禁止这个例子。

</details>

<details><summary>8．值是 8 和 4，读到 2 一定是算错了吗？</summary>

若只看普通 softmax 加权平均，2 不在两个值之间，应该查错。若用 RoFormer 式 (19)，分子允许负项，分母又没用同样的旋转，系数不必组成概率分布，2 就是可能的。

</details>

## 带着问题回原文

页码从固定 PDF 的第一页数起。“核心”和“选读”是这份导读的安排，不代表课程要求全文必读。正文的“猫追球”、箭头、交换实验和图表均为自拟讲解或独立计算，没有转载论文原图，也不是训练结果。

### Attention Is All You Need

Ashish Vaswani、Noam Shazeer、Niki Parmar、Jakob Uszkoreit、Llion Jones、Aidan N. Gomez、Łukasz Kaiser、Illia Polosukhin，2017。固定 [arXiv:1706.03762v7](https://arxiv.org/abs/1706.03762v7)，2023-08-02 修订。[打开固定版 PDF](https://arxiv.org/pdf/1706.03762v7)

| 要查的问题 | 原文位置 |
| --- | --- |
| 谁能看到谁，右移在哪一端？ | §3.1，p.3 Figure 1；§3.2.3，p.5 |
| 缩放、遮挡、多头在哪一步？ | §3.2.1–3.2.2，pp.4–5；p.4 Figure 2、式 (1)、脚注 4 |
| 哪些参数逐位置共享？两个 softmax 有何不同？ | §3.3–3.4，p.5，式 (2) |
| 为什么要用多种正弦频率？ | §3.5，p.6，未编号的两行位置公式 |
| 哪些代价没算进表格？ | §4，pp.6–7；p.6 Table 1 和 p.7 的卷积限定 |
| 第 4,000 步为何达到峰值？ | §5.3，p.7，式 (3) |
| 选读：组批、机器、正则化 | §5.1–5.2，p.7；§5.4，pp.7–8 |

### RoFormer: Enhanced Transformer with Rotary Position Embedding

Jianlin Su、Yu Lu、Shengfeng Pan、Ahmed Murtadha、Bo Wen、Yunfeng Liu，2021。固定 [arXiv:2104.09864v5](https://arxiv.org/abs/2104.09864v5)，arXiv 修订日期 2023-11-08，PDF 题头另印 November 9, 2023。[打开固定版 PDF](https://arxiv.org/pdf/2104.09864v5)

| 要查的问题 | 原文位置 |
| --- | --- |
| 位置加入哪一项？ | §2.1–2.3，pp.2–4，式 (1)–(10) |
| 相对性要求什么？两次旋转怎样抵消？ | §3.1–3.2，pp.4–5，式 (11)–(16) |
| 哪个分母没有旋转？ | §3.3，pp.5–6；p.6 式 (17)–(19) |
| 怎样避免稠密矩阵？ | §3.4.2，p.7，式 (34) |
| 选读：为何每格等角？ | §3.4.1，pp.6–7，式 (20)–(33) |
| 选读：图中的上界是不是权重？ | §3.4.3，p.8，式 (35)–(37)、Figure 2；见本页 §8.1 |

<details><summary>对照原 PDF 时，哪几处符号需要留意？</summary>

按固定原页核对 Attention pp.3–7、RoFormer pp.3–8 的相关图表和公式。以下是对 RoFormer v5 的编者辨析，不把重推结果当作原文印刷：

- p.3 式 (4) 的正弦、余弦里用了未解释的位置字母 $k$。本页用 $t$ 表示位置，用 $i$ 表示坐标对。
- p.5 式 (15) 的频率编号从 1 起，后文又用从 0 起的写法。本页统一从 0 数第一对，频率是每步 1 弧度。
- p.5 式 (16) 最后的展开项漏了第一个 $x$ 的下标 $m$ 和 $W_q$ 的转置。把左边整个查询列向量转置后，应为 $x_m^\top W_q^\top R_{n-m}W_kx_n$。p.7 式 (32) 查询端的投影输入也印成了 $x_n$，这里统一用 $x_m$。
- p.8 式 (36) 的求和号前有一个负号。把它移进括号，相邻两项的次序就与本页 §8.1 一致；式 (37) 比较的是模长。

</details>

<details><summary>阅读范围、课程版本与许可</summary>

**范围。** 两篇的精读范围以上表为准。Attention 另参考题名、摘要和 §§1–2；§6.1 只参考开头，不把后续实验、参考文献和注意力可视化列作本页完整精读。RoFormer 另参考题名、摘要和 §1，不把 §4 实验及后续章节列作精读。没有复现论文实验，也没有把公式核对扩大为整篇逐页审校。

**对照课程。** [Spring 2026 A1 v26.0.3](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf) 的 §3.1、§§3.4–3.5、§§4.3–4.4 用于核对解码器、归一化、门控、旋转、掩码、输出与优化器接口；作业的实现要求以这份讲义为准。[第 3 讲固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_03.pdf) 用于架构与位置编码对照，固定提交日期 2026-09-12，晚于学期，不等同于录像当日版本。[回到第 3 讲笔记](#/c/stanford-cs336-2026/lec/lec03?v=notes)

**许可。** Attention 的 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/) 不授予公众全文翻译权；v7 首页针对新闻或学术作品的图表署名使用许可，不扩张为整篇翻译许可。RoFormer 固定版采用 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)，其[法律条款](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.en)不授权共享翻译改编。A1 的 MIT 许可不传递给论文或课堂素材。本页按独立问题组织，自行推导和评论，不是论文译本。

</details>
