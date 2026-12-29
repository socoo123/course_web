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

<figure class="diagram" id="read-mask" title="自拟例子 · 实点可以读，叉号禁止读。先看下半图的“追”这一行。"><img src="assets/papers/read-mask.svg" width="536" height="432" alt="编码器三行都能读三个源词；交叉注意力的两个译文查询也都能读三个源词。因果自注意力里，追这一行只能读猫和追，却要预测球。" /></figure>

下半图的对角线是实点。把它全划掉，第一行连一个可读的键都不剩。反过来，若让输入和目标完全一样又允许读自己，模型就有机会直接抄写。[再看输入与损失怎样错开](#/c/stanford-cs336-2026/lec/bridge06?v=notes)

上半图换成翻译任务。**源文**“猫追球”是题目，不是待猜的译文。编码器读源文时，每个源词都能读所有有效源词。解码器写出 `Cat chases` 时，一条路只读已经写下的英文，另一条路可回看完整中文。后一条是**交叉注意力**：两个英文查询，三组中文键值，表格不必是正方形。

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

<figure class="diagram" id="score-scale" title="自拟对照 · 同一对分数，深色条是较大项得到的份额。"><img src="assets/papers/score-scale.svg" width="536" height="314" alt="键宽为 64，两项原始内积相差 8。直接比较时较大项占约 99.97%，除以 8 后约占 73.11%，除以 64 后只占 53.12%。" /></figure>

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

把猫和追带着的值仍定为 8、4。第一个头按三比一取，得到 7；第二个头反过来按一比三取，得到 5。若一开始就把两种偏好平均掉，只会得到 6，已经看不出两个头意见不同。

<figure class="diagram" id="read-heads" title="自拟双头读取 · 粗线带来三份，细线带来一份。为便于对比，故意让两头的值相同。"><img src="assets/papers/read-heads.svg" width="536" height="393" alt="两个头共用数值 8 和 4 以便比较。第一头按三比一读取 7，第二头按一比三读取 5。先拼成两个通道，再经输出投影。" /></figure>

**多头注意力**允许不同头分别学比较和取值的办法。先并排保留 7 和 5，再通过一次输出投影混合。真实的头连值都可以不同，也未必自动分工成“一个管主语、一个管时态”。[为什么现代模型还会让几个查询头共用键和值？](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)

接下来的**前馈网络（FFN）**把“追”这个位置已经拿到的各个数再组合一次。它不直接去取“猫”那一行，但它的输入里已经有猫贡献的 6。说它逐位置工作，并不等于它不知道上下文。[对照门控前馈层的宽度](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=gate-width)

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

把向量画成箭头。向右 2、向上 1，就记成 `(2, 1)`。算内积时，先把两支箭头的横坐标相乘，再把纵坐标相乘，最后相加。图里虚线箭头总是水平的，纵坐标为 0，所以只要看横坐标。

<figure class="diagram" id="addition-shift" title="自拟反例 · 空心点是共同的内容终点。加上位置后，虚线 K 的水平长度从 3 变成了 1。"><img src="assets/papers/addition-shift.svg" width="536" height="388" alt="两段内容都取二、零。位置从零和一同时加二后，两支相加后的箭头从二、一与三、零变成二、负一与一、零。水平分量相乘，内积从六变成二。" /></figure>

2017 论文把位置向量**加到**内容上。为方便看方向，这里让两段内容都向右 2 格，不再额外投影；位置本身是一支长度为 1 的小箭头，按顺时针方向依次指上、右、下、左。每步转 90° 是自拟频率。

- 第一次，Q 加“上”，K 加“右”。两支结果箭头的横坐标分别是 2 和 3，内积 **6**。
- 两边同时后移两格，Q 加“下”，K 加“左”。横坐标变成 2 和 1，内积 **2**。

两支**位置小箭头**一直垂直。问题出在它们和**内容**加在了一起。第二次，小箭头把向右的内容抵消了一部分。能从一个位置推算下一个位置，不代表混合后的打分只看距离。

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

<figure class="diagram" id="pair-layout" title="自拟配对实验 · 顺着连线读数。两只表的角度是为手算选的，非默认频率。"><img src="assets/papers/pair-layout.svg" width="536" height="389" alt="输入二、三、五、七。相邻配对先把二、三旋转九十度，再把五、七旋转一百八十度。按另一种前后半配对但不重排输入，结果完全不同。" /></figure>

相邻配对时，2 的搭档是 3，第一格输出 −3。改成前后半配对，2 的搭档变成 5，第一格就成了 −5。**两种布局都能用，不能只换配对函数。** 要让已有模型保持等价，必须连投影输出坐标、权重、频率表和缓存中的布局一起对应重排。

同样的错位还会发生在时间轴。旧键在位置 9，新查询在位置 11，旧键比它早 2 格。若新块从数组下标 0 开始，就把查询位置也写成 0，旧键反而会显得晚 9 格。要么继续用逻辑位置 11，要么把两边的坐标系一起平移，并相应处理已经旋转的键。[回到笔记看哪些键值会留在缓存](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)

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

<figure class="diagram" id="decay-rebound" title="自拟单频反例 · 点是整数距离的内积，虚线仅引导视线。这不是论文 Figure 2。"><img src="assets/papers/decay-rebound.svg" width="536" height="336" alt="只开默认的第一对坐标，两个内容向量相同且长度为一。按距离取整数，距离三时内积约为负零点九九，距离六时约为正零点九六。" /></figure>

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

最后一行左边的因子随内容变；右边那一串长度只由频率和位移决定。原图考察后者除以 $r$ 之后的量。即便上界下降，也不要求每个被它约束的数同步下降。这里采用 $h_j-h_{j+1}$ 的次序；原文式 (36) 末端反写了差，去掉绝对值时两者差一个负号，式 (37) 的模长上界不受影响。

</details>

### 8.2　取回两个正数，结果能比它们都小吗？

还是 8 和 4。普通 softmax 的份额非负且加起来等于 1，只要是在做这一步的加权平均，读到的数一定在 **4 和 8 之间**。RoFormer 另谈了一种线性注意力，式 (19) 却可以读出 **2**。

<figure class="diagram" id="signed-read" title="自拟式 (19) 反例 · 单位特征最初都朝右。分子里第二把键转半圈，分母里不转。"><img src="assets/papers/signed-read.svg" width="536" height="378" alt="一个查询与两把键的特征原本同向。只在分子中把第二把键转半圈，分子变成八减四，分母仍是一加一，读出二。" /></figure>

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

<figure class="diagram" id="path-hops" title="自拟最短通路 · 顺箭头看信息怎样传播。滑窗每跳须经过新的一层。"><img src="assets/papers/path-hops.svg" width="536" height="376" alt="七个位置上，全局因果注意力可以从零直达六。含自己的三格滑窗至少要零到二到四到六三跳。单向循环状态要传六次。" /></figure>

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

<figure class="diagram" id="warmup" title="按 Attention 式 (3) 自行计算 · 纵轴除以峰值，画到第 16,000 步，不是训练损失曲线。"><img src="assets/papers/warmup.svg" width="536" height="331" alt="纵轴按峰值归一化。第二千步上升到一半，第四千步到峰值；第一万六千步才降回一半。" /></figure>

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

<figure class="diagram" id="swap-test" title="自拟自测 · 甲、乙分别从起点出发。按每一列的实心格数去取该列的值。"><img src="assets/papers/swap-test.svg" width="536" height="294" alt="只画两个合法位置。原来猫有三份、值八，追有一份、值四；甲只交换两列的值，乙把键和值一起交换。" /></figure>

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
- p.8 式 (36) 最右侧的相邻系数差与前一项展开相反；本页 §8.1 保留求和过程，区分带符号的等式与取绝对值之后的上界。

</details>

<details><summary>阅读范围、课程版本与许可</summary>

**范围。** 两篇的精读范围以上表为准。Attention 另参考题名、摘要和 §§1–2；§6.1 只参考开头，不把后续实验、参考文献和注意力可视化列作本页完整精读。RoFormer 另参考题名、摘要和 §1，不把 §4 实验及后续章节列作精读。没有复现论文实验，也没有把公式核对扩大为整篇逐页审校。

**对照课程。** [Spring 2026 A1 v26.0.3](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf) 的 §3.1、§§3.4–3.5、§§4.3–4.4 用于核对解码器、归一化、门控、旋转、掩码、输出与优化器接口；作业的实现要求以这份讲义为准。[第 3 讲固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_03.pdf) 用于架构与位置编码对照，固定提交日期 2026-09-12，晚于学期，不等同于录像当日版本。[回到第 3 讲笔记](#/c/stanford-cs336-2026/lec/lec03?v=notes)

**许可。** Attention 的 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/) 不授予公众全文翻译权；v7 首页针对新闻或学术作品的图表署名使用许可，不扩张为整篇翻译许可。RoFormer 固定版采用 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)，其[法律条款](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.en)不授权共享翻译改编。A1 的 MIT 许可不传递给论文或课堂素材。本页按独立问题组织，自行推导和评论，不是论文译本。

</details>
