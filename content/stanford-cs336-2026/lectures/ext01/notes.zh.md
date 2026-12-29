---
title: 稳定计算与梯度诊断：损失没变，更新怎么小了百倍？
lectureId: ext01
kind: 编者专题，非 Stanford 官方讲次
source: PyTorch 2.9 文档、v2.9.0 自动微分调试源码；CS336 Spring 2026 A1 v26.0.3；第 2、3 讲。
license: 八个目标的例子、推导、分步图和自测均为编者自拟。上游资料权利归各自作者。
status: 单次更新的诊断练习。图中用理想范数裁剪；CPU 片段只验证局部机制，不是作业实现、训练结果或 GPU 实测。
---

# 稳定计算与梯度诊断：损失没变，更新怎么小了百倍？

**同一批题做两遍，平均损失都是 0.6931，刚裁完的梯度长度都是 5。** 学习率也没变。可是两个参数合起来，第一次移动了 0.5，第二次只移动了 0.005。该先调大学习率，还是先查那两个「5」？

先把现场缩到一张纸上。模型只在「茶、水」里选下一个字。甲有 2 个要猜的字，乙有 6 个，分两次计算，最后只更新一次。起点是两个参数 $(1,2)$，普通 SGD，学习率 0.1，没有动量和衰减。两次都把反向信号放大了 100 倍，也都在更新前还原。日志没写的是：在哪一步还原？

**先预测：** 如果只是把一批题拆开算，哪几个数必须保持不变？下面每次只改一个地方。先找出即使损失不变也会出错的环节，再用它们排查这次的百倍差距。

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

## 1. 先核对一道题：能读哪一格，哪一格要计分？

甲的原串是「水 茶 茶」，乙是「水」后面接六个「茶」。每条从第一个字开始猜下一个，不跨到另一条。两行各留六个输入槽。甲的第一个输入是「水」，它对应的目标是什么？

<form class="rag-reel" id="dx-mask" tabindex="-1" aria-labelledby="dx-mask-title">
<div class="rag-toolbar">
<strong id="dx-mask-title">第一格看到自己，算不算偷看？</strong>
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
<figure class="diagram" id="dx-mask-full" title="先分开数键和目标"><img src="assets/diagrams/dx-mask.svg" width="464" height="366" alt="甲只有两个计分目标，乙有六个；第一格输入是水，目标是茶。" /></figure>
<p><strong>先分开数键和目标</strong>上排是已知输入，下排是评判答案。横着读哪些输入，和竖着看哪些目标计分，是两条规则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-mask-1" title="1 / 4　让答案原地不动"><img src="assets/diagrams/dx-mask-1.svg" width="464" height="366" alt="错误地把甲前两个输入当目标，第一格读水就能抄水。" /></figure>
<p><strong>让答案原地不动</strong>先看第 1 列。即使不许看右边，只要目标照抄输入，模型就能靠抄自己得分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-mask-2" title="2 / 4　只改目标还不够"><img src="assets/diagrams/dx-mask-2.svg" width="464" height="366" alt="第一格的目标改成第二个字茶，但仍能读到右边两个茶。" /></figure>
<p><strong>只改目标还不够</strong>把下一个字移来作目标。如果第 1 格还能读第 2 格，答案仍在它眼前。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-mask-3" title="3 / 4　把自己也挡掉呢？"><img src="assets/diagrams/dx-mask-3.svg" width="464" height="366" alt="第一格只允许读严格左侧时，六个位置全被遮住。" /></figure>
<p><strong>把自己也挡掉呢？</strong>这里左边一个字也没有。如果还要求它分配注意力，就没有分母可用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-mask-4" title="4 / 4　给每道题一份合法前缀"><img src="assets/diagrams/dx-mask-4.svg" width="464" height="366" alt="第一个查询只读水，目标是茶，右边五格都不读。" /></figure>
<p><strong>给每道题一份合法前缀</strong>因果规则包含当前输入，不含未来。第 2 格可以读前两格，甲的第 3 格起不再计分。</p>
</div>
</div>
</form>

甲的第 3 格可以摆着原串末字，却没有下一个字可猜。「—」表示没有输入或不计分，不是要模型预测的第三类。**有效目标数是 8，不是 12。** 如果整批一个目标也没有，平均值无定义；停止这次计算或按明示规则跳过，不把它报成零损失。

检查掩码要看用途。加性注意力掩码可以用 `-inf` 表示禁止；未遮挡的普通分数、参数和激活却应当有限。需要归一化的每行至少要有一个合法键。忽略填充查询要单独规定，不能把某个后端恰好返回的零行当通用语义。试着只替换未来的输入，固定随机性和其余条件，较早位置的预测不应超出舍入误差地变化。

[第 3 讲资料：右移和遮挡各挡住哪条路](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=read-mask) · [第 3 讲笔记：为什么限幅会把禁区重新打开](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=mask-order)

<details>
<summary>再查三个即使形状对了也可能错的地方</summary>

- 输入编号是整数、在嵌入表范围内，还要核对分词器及特殊符号的身份；不同词表里的同一编号可以是不同字。输出目标要落在输出词表内，忽略位按接口另算。
- 写明批、时间、特征、词表各是哪一轴。能广播不表示沿对了轴。把逐位置得分留到最后，手查甲第 1 格到底在两个候选字间归一化，还是把别的位置也算进去了。
- 核对文档边界、移位方向和分母。训练损失异常低，先排查抄答案；异常高，先看正确目标的概率和计分集合。均匀预测的损失是 $\ln V$，真实随机初始化未必均匀。

</details>

## 2. 两个分数都涨到一千，哪一项才值得报警？

先抽出一道目标为「茶」的题。模型给两个候选字的分数叫 logits。起点都是 0，答对概率各题都是一半，单题交叉熵即 $-\ln(1/2)=\ln 2$。把两个分数都加 1000，会不会让它突然很肯定？

<form class="rag-reel" id="dx-output" tabindex="-1" aria-labelledby="dx-output-title">
<div class="rag-toolbar">
<strong id="dx-output-title">平移和换第一名，哪种变化更危险？</strong>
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
<figure class="diagram" id="dx-output-full" title="同时读份额、损失和熵"><img src="assets/diagrams/dx-output.svg" width="464" height="366" alt="两次平局的茶概率都为一半；领先者互换后茶概率为四分之一或四分之三。" /></figure>
<p><strong>同时读份额、损失和熵</strong>绿条是「茶」的概率。损失只追问正确答案分了多少；熵追问整行有多集中，不看答案是谁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-output-1" title="1 / 4　先给两边各一份"><img src="assets/diagrams/dx-output-1.svg" width="464" height="366" alt="分数都是零，茶、水各半，损失和熵都约为 0.693。" /></figure>
<p><strong>先给两边各一份</strong>用自然对数，损失和熵以 nat 计。这里的两份相等，模型还没有偏向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-output-2" title="2 / 4　两列同加 1000"><img src="assets/diagrams/dx-output-2.svg" width="464" height="366" alt="两列都从零加到 1000，共同加分的标记右移，概率不变。" /></figure>
<p><strong>两列同加 1000</strong>只要分差保留下来，两边的相对份数仍是 1 比 1。直接算很大的指数却可能先溢出。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-output-3" title="3 / 4　让水多拿两份"><img src="assets/diagrams/dx-output-3.svg" width="464" height="366" alt="水比分数相同的基线高 ln 3，茶分到 25%，损失约 1.386，熵约 0.562。" /></figure>
<p><strong>让水多拿两份</strong>水只要高出 ln 3 分，取指数后的份数就是茶的三倍。目标在少的一边。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-output-4" title="4 / 4　把领先者换成茶"><img src="assets/diagrams/dx-output-4.svg" width="464" height="366" alt="茶分到 75%，损失约 0.288，熵仍约 0.562。" /></figure>
<p><strong>把领先者换成茶</strong>两份概率只是对调，集中程度相同。只看熵，分不出来它是自信地答对，还是自信地答错。</p>
</div>
</div>
</form>

本案两次都逐位置打平。检查的不是总均值，而是相同输入下、相同位置的分差、目标概率和归一化结果。平移不改变精确算术下的预测；浮点加法可能抹掉细小分差。稳定求值见[浮点数与误差](#/c/stanford-cs336-2026/lec/bridge07?v=notes)。[第 3 讲 65:02–67:07](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p52)把损失和梯度尖峰对起来看；[67:07–69:28](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p54)讲的是额外约束整体漂移，不能拿它代替这里的检查。

<details>
<summary>熵在哪一轴算？怎样缩小到第一个坏值？</summary>

对位置 $(b,t)$，令 $p_{btv}$ 是第 $v$ 个候选的概率。熵为

$$
H_{bt}=-\sum_{v=1}^{V}p_{btv}\ln p_{btv},\qquad 0\ln 0:=0.
$$

均匀分布给出 $\ln V$，不是 $\ln(BT)$；候选受限时按实际分布解释。低熵也可能是塌缩，高熵也可能是题难。没有适合所有数据和训练阶段的警戒线。

先在模块交界处用 `torch.isfinite` 找非有限元素的数量和首个坐标，缩小到「前一个正常、后一个异常」的区间，再进到具体操作。有限子集非空才报最小、最大、均值、均方根和需要的分位数、零值或离群比例。注明是整层、每个位置还是每列，不要用全局均值淹没相反信号。只对故障小样本加密观察，避免长期保留整张激活表和频繁同步。

</details>

## 3. 末端都是 0.6931，为什么反向能走出两种坏数？

先做两次故障试验，之后都撤掉。第一种，甲旁边有一段全是填充。想单独查看甲的段均值，能否**先把所有段都除一遍，再挑非空段**？

<form class="rag-reel" id="dx-divide" tabindex="-1" aria-labelledby="dx-divide-title">
<div class="rag-toolbar">
<strong id="dx-divide-title">丢掉空段的结果，等于没做那次除法吗？</strong>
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
<figure class="diagram" id="dx-divide-full" title="两条路线都只显示甲"><img src="assets/diagrams/dx-divide.svg" width="464" height="366" alt="先除再选和先选再除都显示 ln 2，对空段总损失的梯度却分别为 NaN 与零。" /></figure>
<p><strong>两条路线都只显示甲</strong>把每段总损失先看成一个独立输入。这里只观察甲的均值，不改变八道题的训练目标。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-divide-1" title="1 / 4　空段没有分母"><img src="assets/diagrams/dx-divide-1.svg" width="464" height="366" alt="甲的总损失是 2 ln 2，除以 2；空段总损失 0，除以 0。" /></figure>
<p><strong>空段没有分母</strong>空段的总和是零，平均却没有定义。第一处错误已在前向发生。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-divide-2" title="2 / 4　删掉坏结果"><img src="assets/diagrams/dx-divide-2.svg" width="464" height="366" alt="挑出甲后输出等于 ln 2，空段刚算出的 NaN 没有进入读数。" /></figure>
<p><strong>删掉坏结果</strong>只看末端会以为一切正常。可那次除法仍留在自动微分记录里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-divide-3" title="3 / 4　反向仍经过除法"><img src="assets/diagrams/dx-divide-3.svg" width="464" height="366" alt="上游给甲和空段的信号为 1 和 0，分别除以 2 和 0 后得到 0.5 和 NaN。" /></figure>
<p><strong>反向仍经过除法</strong>反向求分子梯度要用上游信号除以分母。零信号也不能让 0 除以 0 变合法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-divide-4" title="4 / 4　把选择放在除法前"><img src="assets/diagrams/dx-divide-4.svg" width="464" height="366" alt="只为甲建除法，空段不参与，两个输入梯度分别为 0.5 和 0。" /></figure>
<p><strong>把选择放在除法前</strong>先选计数大于零的段，再做有意义的除法。空段的总损失没有贡献，得到真正的零。</p>
</div>
</div>
</form>

同样，先把非零数除以零再筛掉 `inf` 也会留下非法路径。若条件选择前两边的表达式已经求值，换成 `where` 并不会自动避开除零。`nan_to_num` 或 `detach()` 也不能替你定义正确的目标。[第 2 讲资料：从反向图看选择的位置](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=mask-before)

第二种，不再有非法除法。另加一项 $\sqrt r$，让 $r$ 从正数靠近 0。它对损失的贡献越来越小，对自己的梯度也越来越小吗？

<form class="rag-reel" id="dx-root" tabindex="-1" aria-labelledby="dx-root-title">
<div class="rag-toolbar">
<strong id="dx-root-title">额外损失变小，斜率会跟着变小吗？</strong>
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
<figure class="diagram" id="dx-root-full" title="沿曲线走向左下角"><img src="assets/diagrams/dx-root.svg" width="464" height="366" alt="平方根的值走向零，右侧斜率却从二分之一增长到无界。" /></figure>
<p><strong>沿曲线走向左下角</strong>横轴是独立的非负参数 r。蓝线是它贡献的值，绿线的陡峭程度表示这项对参数有多敏感。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-root-1" title="1 / 4　从 1 开始"><img src="assets/diagrams/dx-root-1.svg" width="464" height="366" alt="在 r 等于 1 时，值为 1，切线斜率为 0.5。" /></figure>
<p><strong>从 1 开始</strong>让 r 稍微动一点，平方根只动约一半。两者的数值都正常。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-root-2" title="2 / 4　向左移到四分之一"><img src="assets/diagrams/dx-root-2.svg" width="464" height="366" alt="在 0.25 处，值为 0.5，斜率变成 1。" /></figure>
<p><strong>向左移到四分之一</strong>曲线降低，切线却更陡了。这两种变化可以同时发生。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-root-3" title="3 / 4　再靠近零"><img src="assets/diagrams/dx-root-3.svg" width="464" height="366" alt="在 0.01 处，值为 0.1，斜率已达 5。" /></figure>
<p><strong>再靠近零</strong>输入还在合法范围内。计算值没有溢出，敏感度已经是出发时的十倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-root-4" title="4 / 4　正好走到零"><img src="assets/diagrams/dx-root-4.svg" width="464" height="366" alt="在零处平方根为零，右侧斜率无界，PyTorch 反向给出正无穷。" /></figure>
<p><strong>正好走到零</strong>总损失回到原来的 ln 2。坏数第一次出现在反传，不能用梯度裁剪补出有限导数。</p>
</div>
</div>
</form>

两种故障的修法不同。前者要阻止未定义的运算进入图，后者要检查这个目标在边界上是否适用。给根号里添常数会改变函数，不能不加解释地当成修复。

<details>
<summary>用一个 CPU 标量看清「值有限」和「梯度有限」</summary>

$r>0$ 时斜率是 $1/(2\sqrt r)$。在 0 处没有有限的右导数。把原来那项与 $r$ 无关的损失拿掉，结果更容易看清：

```python
import torch

r = torch.tensor(0.0, dtype=torch.float64, requires_grad=True)
loss = r.sqrt()
loss.backward()
print(loss.item(), r.grad.item())
print(torch.isfinite(loss).item(), torch.isfinite(r.grad).item())
```

两行分别为 `0.0 inf` 和 `True False`。若还不清楚哪个反向节点生成了 `NaN`，让可重现片段的前向和反向都处在 `torch.autograd.detect_anomaly()` 内，以便看到对应的前向调用。默认 `check_nan=True` 针对反向 `NaN`，不能指望它抓住所有 `inf`、错位目标或坏尺度。只在调试时启用，不用它计时。

</details>

## 4. 先看梯度栏里有没有数，再问数有多大

另拿一个可以求导的标量 $q=0$ 当探针。每次先把梯度清成 `None`，重建计算图，在原损失上加一项，做一次普通 `backward()`。加 $q$ 和加 $q-q$ 都没改损失，梯度栏会相同吗？

<form class="rag-reel" id="dx-slot" tabindex="-1" aria-labelledby="dx-slot-title">
<div class="rag-toolbar">
<strong id="dx-slot-title">空栏、零和无穷，哪一个表示没写入？</strong>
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
<figure class="diagram" id="dx-slot-full" title="按路径读梯度槽"><img src="assets/diagrams/dx-slot.svg" width="464" height="366" alt="没用 q、加 q 减 q、加 q、加根号 q，四次梯度依次是 None、零、一、正无穷。" /></figure>
<p><strong>按路径读梯度槽</strong>原损失只依赖那两个参数。四次都把 q 设成零，只换它与损失的连接。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-slot-1" title="1 / 4　没有走过这条路"><img src="assets/diagrams/dx-slot-1.svg" width="464" height="366" alt="没有连接到 q 的反向边，梯度槽保持 None。" /></figure>
<p><strong>没有走过这条路</strong>原损失可以正常反传，却没用到 q。清空以后，没有东西写回这个槽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-slot-2" title="2 / 4　走了两条，彼此抵消"><img src="assets/diagrams/dx-slot-2.svg" width="464" height="366" alt="正一和负一两条反向贡献汇入 q.grad，得到零。" /></figure>
<p><strong>走了两条，彼此抵消</strong>这里确实算了两份梯度。结果为零不能证明断图。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-slot-3" title="3 / 4　只留正的那条"><img src="assets/diagrams/dx-slot-3.svg" width="464" height="366" alt="删去负支路，q 的值仍为零，梯度变为一。" /></figure>
<p><strong>只留正的那条</strong>函数值和变化率不是同一个数。只看原损失的末位小数，完全察觉不到这次改动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-slot-4" title="4 / 4　换成开方支路"><img src="assets/diagrams/dx-slot-4.svg" width="464" height="366" alt="对 q 开平方的路径传回正无穷。" /></figure>
<p><strong>换成开方支路</strong>这回既不是空栏，也不是正常的非零梯度。先停在这个节点，别把它混进全局范数。</p>
</div>
</div>
</form>

本案要更新的是两个参数，不是探针。检查时对照「本批应该用到谁」的名单。冻结、条件分支未走、还没反向、清零太早、意外断图，都可能留下空栏。零还可能来自遮挡、饱和或低精度下溢。把空栏全填成零会改变某些优化器的行为，已有动量或衰减可能继续推参数。

非叶子中间量默认不留 `.grad`；要观察它，须事先保留，或直接向 `torch.autograd.grad` 要返回值，后者不负责累积到 `.grad`。[第 2 讲 60:16–62:08：保留中间梯度](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=retain) · [反向传播：空槽和跳过更新](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-skip)

## 5. 同样是八次平局，怎么得到长度 10？

撤掉探针。给这张纸上的模型装两个旋钮。第一个参数离 1 的偏移叫 $x$，第二个离 2 的偏移叫 $y$。起点两个偏移都是 0。「茶」的分数固定为 0，「水」的分数按位置取：

| 位置 | 甲的两题 | 乙的前四题 | 乙的后两题 |
| --- | ---: | ---: | ---: |
| 「水」的分数 | $48x$ | $16y$ | $32y$ |

这是按位置预先规定的灵敏度，不拿目标当输入。所有题在起点都给「水」一半概率。把它的分数稍微抬高，正确答案「茶」的损失就会上升。**先猜：** 甲只有两题，贡献一定比乙小三倍吗？

<form class="rag-reel" id="dx-slope" tabindex="-1" aria-labelledby="dx-slope-title">
<div class="rag-toolbar">
<strong id="dx-slope-title">每题都损失 ln 2，为什么推力不一样？</strong>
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
<figure class="diagram" id="dx-slope-full" title="按列从上往下算"><img src="assets/diagrams/dx-slope.svg" width="464" height="366" alt="八个水分数的斜率分别为两份 48、四份 16 和两份 32，减半后两组和为 48 与 64，再各除 8。" /></figure>
<p><strong>按列从上往下算</strong>上面是分数对相应旋钮的斜率。下面先换成损失的斜率，再把每题的贡献放回同一个平均数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-slope-1" title="1 / 4　先看哪个旋钮在动"><img src="assets/diagrams/dx-slope-1.svg" width="464" height="366" alt="甲的两根柱长 48，乙有四根 16、两根 32。" /></figure>
<p><strong>先看哪个旋钮在动</strong>只动 x，只有甲的分数变。只动 y，只有乙的分数变。柱高不是概率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-slope-2" title="2 / 4　从分数换成损失"><img src="assets/diagrams/dx-slope-2.svg" width="464" height="366" alt="把每题斜率乘以一半，得到 24、24、四个 8、两个 16。" /></figure>
<p><strong>从分数换成损失</strong>目标是茶。打平时，损失对水的分数的斜率恰好是水的概率，也就是一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-slope-3" title="3 / 4　分别加到两个坐标"><img src="assets/diagrams/dx-slope-3.svg" width="464" height="366" alt="甲的两份 24 相加为 48；乙的四份 8 和两份 16 相加为 64。" /></figure>
<p><strong>分别加到两个坐标</strong>不同参数的贡献分开收集。现在得到的是总损失的梯度，还差一次除法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-slope-4" title="4 / 4　共用八题的分母"><img src="assets/diagrams/dx-slope-4.svg" width="464" height="366" alt="用 48 和 64 各除以 8，得到梯度的两个分量 6 和 8。" /></figure>
<p><strong>共用八题的分母</strong>这就是平均损失的原始梯度。两个分量平方后相加是 100，开平方得到长度 10。</p>
</div>
</div>
</form>

<details>
<summary>为什么乘「水」的概率？如果本来就想选水呢？</summary>

令 $u$ 是水的分数，茶为 0。若目标是茶，则 $p_{\text{茶}}=1/(1+e^u)$，损失 $\ell=\ln(1+e^u)$，所以

$$
\frac{\partial\ell}{\partial u}=\frac{e^u}{1+e^u}=p_{\text{水}}.
$$

若目标是水，损失再减一个 $u$，斜率就成了 $p_{\text{水}}-1$。两种目标在平局时损失相等，斜率却正好相反。这也是为什么先核对标签，不能只看损失曲线。上式用于推导，不建议用朴素指数处理极值。

</details>

### 大层的总范数更大，就更危险？

换一个观察口径。把刚才的 $(6,8)$ 看成一组梯度，再造一个有四对同样数值的组。只增加元素数，哪一个读数应该不变？

<form class="rag-reel" id="dx-rms" tabindex="-1" aria-labelledby="dx-rms-title">
<div class="rag-toolbar">
<strong id="dx-rms-title">四倍的元素，等于四倍的梯度强度吗？</strong>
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
<figure class="diagram" id="dx-rms-full" title="用同一把尺量总量和每个数"><img src="assets/diagrams/dx-rms.svg" width="464" height="366" alt="两组的二范数分别为 10 和 20，每元素均方根都约 7.07。" /></figure>
<p><strong>用同一把尺量总量和每个数</strong>蓝条是整组长度，绿条是每元素的均方根。各组的数值模式一样，只有组的尺寸不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-rms-1" title="1 / 4　先放一对"><img src="assets/diagrams/dx-rms-1.svg" width="464" height="366" alt="6 和 8 的平方和是 100，总范数为 10。" /></figure>
<p><strong>先放一对</strong>这里有两个标量，不是一个。求均方根要用元素数，不用参数张量的个数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-rms-2" title="2 / 4　第二对入列"><img src="assets/diagrams/dx-rms-2.svg" width="464" height="366" alt="两对重复，平方和 200，范数约 14.14。" /></figure>
<p><strong>第二对入列</strong>再添两个一样的数，平方和翻倍，范数没有翻倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-rms-3" title="3 / 4　凑齐四对"><img src="assets/diagrams/dx-rms-3.svg" width="464" height="366" alt="四对共八个数，平方和 400，范数 20。" /></figure>
<p><strong>凑齐四对</strong>只看蓝条，很容易把尺寸变大误读成单个元素异常。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-rms-4" title="4 / 4　换成每个元素的尺度"><img src="assets/diagrams/dx-rms-4.svg" width="464" height="366" alt="用 20 除以根号 8 得 7.07，与第一组相同。" /></figure>
<p><strong>换成每个元素的尺度</strong>比较同一阶段的梯度，再加上零值比例、极端位置和实际参数变化。不能只按总长度给层排危险等级。</p>
</div>
</div>
</form>

<details>
<summary>总范数、均方根、实际更新比，分别记什么？</summary>

对第 $k$ 组，$n_k>0$ 为元素数。共享参数只按同一份参数计一次。设 $g_k$ 为这组在指定阶段的梯度，$\Delta\theta_k$ 为更新后减更新前的参数差：

$$
G_k=\|g_k\|_2,\qquad R_k=G_k/\sqrt{n_k},\qquad
U_k=\frac{\|\Delta\theta_k\|_2}{\|\theta_{k,\text{前}}\|_2+\varepsilon}.
$$

$R_k$ 就是先把每个数平方、取平均、再开方；对普通激活也能这样量。$U_k$ 里的小正数只是保护分母。接近零初始化时单报绝对位移，不设统一比率阈值。本例忽略这项小修正，起点长度 $\sqrt5$，两次实际更新比分别约 0.224 和 0.00224。

有限元素也可能在平方或求和时溢出。例如两个 $10^{20}$ 的二范数约为 $1.4142\times10^{20}$，能用 FP32 近似表示，但直接在 FP32 里平方已经过大。小样本对照要在归约**之前**提高精度；把已经溢出的范数转成双精度没有用。

</details>

## 6. 反向写得对吗？只往一个方向推一下

让第一个参数增加 $0.6h$，第二个减少 $0.8h$，这就是沿单位方向 $d=(0.6,-0.8)$ 走一小步。刚才算出的梯度预测：损失对这一步的斜率是 $6\times0.6-8\times0.8=-2.8$。向前走一点，应该变小。

独立核对只需要两次函数值：从同一个起点向前和向后各走 $h$，把两端的损失差除以 $2h$。这叫**中心差分**。八道题在平局处特别对称，误差不明显。仍用同一个起点和方向，先换一个弯得更明显的测试函数 $f(a,b)=(a^2+b^2)^2$。步子越小，结果一定越好吗？

<form class="rag-reel" id="dx-probe" tabindex="-1" aria-labelledby="dx-probe-title">
<div class="rag-toolbar">
<strong id="dx-probe-title">两次前向，能不能验出一个方向的梯度？</strong>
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
<figure class="diagram" id="dx-probe-full" title="用已知答案校准尺子"><img src="assets/diagrams/dx-probe.svg" width="464" height="366" alt="四次中心差分分别约为负 21、负 20.04、负 20.0004 和零。" /></figure>
<p><strong>用已知答案校准尺子</strong>这次解析斜率是 −20。全图比较斜率大小；播放时横轴是沿方向 d 挪动的距离，纵轴是函数值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-probe-1" title="1 / 4　先跨一大步"><img src="assets/diagrams/dx-probe-1.svg" width="464" height="366" alt="横坐标负 0.5 和正 0.5 的两个绿点相距一整步，连线斜率为负 21。" /></figure>
<p><strong>先跨一大步</strong>蓝色曲线在两端弯曲。绿线连的是两次采样，紫虚线是起点的切线。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-probe-2" title="2 / 4　把两点向中间挪"><img src="assets/diagrams/dx-probe-2.svg" width="464" height="366" alt="两端改成负 0.1 与正 0.1，差分斜率变为负 20.04。" /></figure>
<p><strong>把两点向中间挪</strong>这次读数接近切线。若左右两次换了数据、掩码或随机分支，连线就不再属于同一条曲线。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-probe-3" title="3 / 4　再靠近十倍"><img src="assets/diagrams/dx-probe-3.svg" width="464" height="366" alt="在正负 0.01 取样，斜率约负 20.0004。" /></figure>
<p><strong>再靠近十倍</strong>缩小间距确实有用，但要看连续几个步长的趋势，不用最小步长当真值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-probe-4" title="4 / 4　小到连输入都没动"><img src="assets/diagrams/dx-probe-4.svg" width="464" height="366" alt="步长十的负十八次方，双精度下两个扰动点重合，分子变为零。" /></figure>
<p><strong>小到连输入都没动</strong>这次算出的零不能推翻自动微分。先检查两次输入在机器里是否真的不同。</p>
</div>
</div>
</form>

<details>
<summary>复算两条斜率，再用 CPU 对照四次函数</summary>

在光滑、确定的邻域内，比较

$$
q_{\rm AD}=\nabla f(\theta)^\top d,\qquad
q_{\rm FD}=\frac{f(\theta+hd)-f(\theta-hd)}{2h}.
$$

中心差分在三阶导数有界等条件下有 $O(h^2)$ 截断误差。四次函数在 $(1,2)$ 的值是 25，梯度是 $(20,40)$。沿 $d$ 移动 $u$，函数变为 $(5-2u+u^2)^2$，所以中心差分在精确算术下等于 $-20-4h^2$。八题原例则利用 $\ln(1+e^u)-\ln(1+e^{-u})=u$，正负两端相减恰好抵消偶次部分，得到前面的 $-2.8$。

```python
import torch

x = torch.tensor([1.0, 2.0], dtype=torch.float64, requires_grad=True)
d = torch.tensor([0.6, -0.8], dtype=torch.float64)
f = lambda q: q.square().sum().square()
(g,) = torch.autograd.grad(f(x), x)
with torch.no_grad():
    h = 1e-4
    fd = (f(x + h * d) - f(x - h * d)) / (2 * h)
print(g.tolist())
print(f"{torch.dot(g, d).item():.6f} {fd.item():.6f}")
```

输出为 `[20.0, 40.0]` 和 `-20.000000 -20.000000`，这里可用 $10^{-5}$ 的绝对误差对照。不同方向可能暴露不同错误；一个方向投影相同，不能证明整个梯度都对。跨过不可微点、换了离散分支、撒了不同的 dropout 掩码，都会破坏简单比较的前提。

</details>

## 7. 损失相同，为什么合并以后方向反了？

回到八道题。把甲的总梯度除以甲的两题，得到 $(24,0)$；把乙的总梯度除以乙的六题，得到 $(0,32/3)$。两份平均损失都是 $\ln 2$。既然看起来一样，直接把两个平均梯度各取一半呢？

<form class="rag-reel" id="dx-weight" tabindex="-1" aria-labelledby="dx-weight-title">
<div class="rag-toolbar">
<strong id="dx-weight-title">平分给两批，还是平分给八道题？</strong>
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
<figure class="diagram" id="dx-weight-full" title="把同一方向当试纸"><img src="assets/diagrams/dx-weight.svg" width="464" height="366" alt="按目标权重为二比六，投影负 2.8；按批权重为四比四，投影约正 2.93。" /></figure>
<p><strong>把同一方向当试纸</strong>上面的八格代表总权重分成八份，不是八个新样本。绿色给甲，紫色给乙。下面量合并后的两个梯度分量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-weight-1" title="1 / 4　先只听甲的"><img src="assets/diagrams/dx-weight-1.svg" width="464" height="366" alt="八份权重全给甲，梯度为 24 和 0。" /></figure>
<p><strong>先只听甲的</strong>甲的两题都只影响第一个参数。若只优化甲的均值，乙不会有贡献。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-weight-2" title="2 / 4　两批各分一半"><img src="assets/diagrams/dx-weight-2.svg" width="464" height="366" alt="权重分成四份与四份，合并梯度为 12 和约 5.33。" /></figure>
<p><strong>两批各分一半</strong>短批里每道题都比长批里的一道题重要三倍。这是一套不同的目标。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-weight-3" title="3 / 4　改成逐题等权"><img src="assets/diagrams/dx-weight-3.svg" width="464" height="366" alt="把两份权重从甲移给乙，梯度变成 6 和 8。" /></figure>
<p><strong>改成逐题等权</strong>甲有八题中的两题，只拿四分之一。乙拿四分之三。现在与一次算完八题相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-weight-4" title="4 / 4　向同一方向投影"><img src="assets/diagrams/dx-weight-4.svg" width="464" height="366" alt="蓝箭头指负方向，橙箭头指正方向，读数分别为负 2.8 和约正 2.93。" /></figure>
<p><strong>向同一方向投影</strong>横轴是沿 d 的有符号斜率，中央为零。两套目标连应该升还是降都没说到一起，损失数字却一模一样。</p>
</div>
</div>
</form>

所以差分也要选对参照。对写错的「批均值再平均」做自动微分和差分，两者完全可以一致。**要查分母，就把独立的八题逐题平均当参照。** [第 2 讲 72:10–73:20：为什么先积累再更新](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=accumulate) · [另一组不等长微批](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=micro-split)

<details>
<summary>变长、空微批和最后一个不足窗口怎么算？</summary>

令第 $i$ 个非空微批有 $n_i$ 个有效目标，均值 $L_i=\sum_j\ell_{ij}/n_i$。有效集合不依赖参数，且 $N=\sum_i n_i>0$ 时：

$$
L=\sum_i\frac{n_i}{N}L_i,\qquad
\nabla L=\sum_i\frac{n_i}{N}\nabla L_i.
$$

空微批没有自己的均值，可按约定只累计非空贡献。末窗要用真实 $N$。只有各批有效数相同，按微批数平分才普遍等价。另拿一个分量检查：有效数 2、6，两个均值的斜率是 1、3，逐题等权为 $(2+18)/8=2.5$，逐批等权是 2。上图误算的投影是 $0.6\times12-0.8\times16/3=44/15$。

这些等式还要求在相同参数处计算、目标可加。不在微批之间更新或清空梯度；若模块依赖批统计、随机选择不同，拆批可能已经改变前向函数。即使数学等价，浮点归约也不保证逐位相同。

</details>

## 8. 把每一份都裁到 5 以内，总和还会超吗？

现在甲、乙按八题分母折算好的贡献是 $(6,0)$ 和 $(0,8)$。限制一次更新的梯度长度，意思是给**合起来的整根箭头**规定一个最大长度。先画出两份贡献，再选在哪里动剪刀。

<form class="rag-reel" id="dx-clip" tabindex="-1" aria-labelledby="dx-clip-title">
<div class="rag-toolbar">
<strong id="dx-clip-title">先合后裁，还是先裁后合？</strong>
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
<figure class="diagram" id="dx-clip-full" title="盯住箭头尖和蓝色边界"><img src="assets/diagrams/dx-clip.svg" width="464" height="366" alt="半径 5 的圆弧上有点 3、4，分别裁剪后的和 5、5 却在圆外。" /></figure>
<p><strong>盯住箭头尖和蓝色边界</strong>这里只画第一象限。蓝弧上每个点到原点的距离都是 5，弧内才满足限制。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-clip-1" title="1 / 4　沿两个坐标接起来"><img src="assets/diagrams/dx-clip-1.svg" width="464" height="366" alt="先沿横轴走 6，再竖直走 8，合向量长度是 10。" /></figure>
<p><strong>沿两个坐标接起来</strong>两份贡献已经按有效目标加权。虚线从原点指向它们的和。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-clip-2" title="2 / 4　整根缩成一半"><img src="assets/diagrams/dx-clip-2.svg" width="464" height="366" alt="两个分量同时缩小一半，尖端落在 3、4。" /></figure>
<p><strong>整根缩成一半</strong>方向不变，长度刚好是 5。这里用理想裁剪，忽略实现中的小修正。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-clip-3" title="3 / 4　退回去，分开裁"><img src="assets/diagrams/dx-clip-3.svg" width="464" height="366" alt="横向的 6 缩成 5，纵向的 8 也缩成 5，拼起来到达 5、5。" /></figure>
<p><strong>退回去，分开裁</strong>每一小段单独看都合规。可两段用了不同的缩放倍数，合起来并没有落在弧上。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-clip-4" title="4 / 4　从同一个原点比"><img src="assets/diagrams/dx-clip-4.svg" width="464" height="366" alt="合后裁长 5，分开裁再相加长约 7.07，两箭头方向也不同。" /></figure>
<p><strong>从同一个原点比</strong>即使再补一次总裁剪，也只能把橙箭头拉短，不能把它转回绿色方向。</p>
</div>
</div>
</form>

本案两次都应该对同一份完整梯度裁一次。真实日志要同时保留**裁剪前**的范数、触发比例和裁剪后值。只记最后的 5，看不出原来是 10 还是 1000。频繁触发时，先查数据、任务尺度和分母，不急着再降阈值。

<details>
<summary>全局二范数、逐元素截断和框架返回值</summary>

把各组有限梯度视作一根长向量，$G^2=\sum_k\sum_i g_{k,i}^2$。阈值 $M>0$；理想规则在 $G\le M$ 时原样保留，否则统一乘 $M/G$。非零方向得以保留。$g=(3,4)$、$M=2$ 时变为 $(1.2,1.6)$；逐元素截到 $[-2,2]$ 却会得到 $(2,2)$，长度为 $\sqrt8$，方向也变了。

PyTorch 的 `clip_grad_norm_` 原地改梯度，返回所算的裁剪前总范数；`error_if_nonfinite=True` 可让非有限总范数显式报错。分母加小量会让边界附近的结果略小于理想值；A1 §4.5 明列 $10^{-6}$。这些都不能把 `NaN` 或 `inf` 还原成可靠的有限梯度。框架行为用来辨认日志，作业另有从零实现的要求。

</details>

## 9. 放大 100 倍，应该在哪一步还原？

**自动选择精度**（autocast）按算子选择计算类型。**损失缩放**（loss scaling）把标量损失乘以正数 $s$，使反向传播中的小数不那么容易下溢。前者不表示把所有状态都改为 16 位；后者不增加尾数精度，也救不回前向已经溢出的数。是否需要缩放取决于范围、算子和实现，不能只看 BF16 或 FP16 的名字。

[第 2 讲 11:01–13:07：存储与计算的精度](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=mixed) · [第 2 讲资料：缩放得抢在什么时候](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=loss-scale)

先排查一种容易混淆的错误。甲算完时立即把自己的梯度除回去，再加乙放大过的梯度，最后统一除一次。哪一份会少算？

<form class="rag-reel" id="dx-window" tabindex="-1" aria-labelledby="dx-window-title">
<div class="rag-toolbar">
<strong id="dx-window-title">只提前还原甲，后来还能一起除吗？</strong>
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
<figure class="diagram" id="dx-window-full" title="同一个缓冲区，单位必须一样"><img src="assets/diagrams/dx-window.svg" width="464" height="366" alt="两份都放大时是 600 和 800；只还原甲时变成 6 和 800，统一除后第一个坐标错误。" /></figure>
<p><strong>同一个缓冲区，单位必须一样</strong>第一排两项都带着放大倍数。第二排只有乙还带着。比较最后两个坐标，能反推哪一段先混了单位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-window-1" title="1 / 4　甲先写入 600"><img src="assets/diagrams/dx-window-1.svg" width="464" height="366" alt="按目标加权后的甲分量是 6，乘 100 后得到 600，乙还没写入。" /></figure>
<p><strong>甲先写入 600</strong>缩放整个损失，导数也整体放大。现在看到的梯度不是原单位。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-window-2" title="2 / 4　中途还原甲"><img src="assets/diagrams/dx-window-2.svg" width="464" height="366" alt="缓冲区的第一项从 600 降为 6。" /></figure>
<p><strong>中途还原甲</strong>单看这一步很合理。但准备继续往同一个槽里加贡献时，它已经不再与下一份同尺度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-window-3" title="3 / 4　乙仍放大 100 倍"><img src="assets/diagrams/dx-window-3.svg" width="464" height="366" alt="加入乙以后缓冲区是 6 和 800，两个坐标的单位不同。" /></figure>
<p><strong>乙仍放大 100 倍</strong>不能再用一个公共倍数还原。若两份落在同一个坐标里，连各自占多少都分不出来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-window-4" title="4 / 4　手算再除一次的后果"><img src="assets/diagrams/dx-window-4.svg" width="464" height="366" alt="假想再除 100，缓冲区变成 0.06 和 8，橙线标出第一项应在 6。" /></figure>
<p><strong>手算再除一次的后果</strong>这里只是错误算术。框架并不允许对同一优化器的一次更新重复调用去缩放接口。</p>
</div>
</div>
</form>

这会只削弱甲，还会改变方向，并非开头两个分量一起变小的现象。再试另一种：**先拿阈值 5 去裁放大后的梯度，再除以 100**。这回两个「5」的单位一样吗？

<form class="rag-reel" id="dx-scale" tabindex="-1" aria-labelledby="dx-scale-title">
<div class="rag-toolbar">
<strong id="dx-scale-title">两次都裁到 5，参数为什么只动了百分之一？</strong>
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
<figure class="diagram" id="dx-scale-full" title="先把「5」贴上单位"><img src="assets/diagrams/dx-scale.svg" width="464" height="366" alt="先还原再裁得到长度 5，先裁再还原得到 0.05，乘学习率后为 0.5 和 0.005。" /></figure>
<p><strong>先把「5」贴上单位</strong>两条路线都从同一份梯度开始，差别只是两次操作对调。每帧右下标出满格值；等单位相同再比大小。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-scale-1" title="1 / 4　先收齐两份"><img src="assets/diagrams/dx-scale-1.svg" width="464" height="366" alt="甲乙放大后的缓冲区为 600 和 800，长度为 1000。" /></figure>
<p><strong>先收齐两份</strong>这次没有中途还原。甲、乙在同一个尺度上，可以统一处理。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-scale-2" title="2 / 4　一边还原，一边先裁"><img src="assets/diagrams/dx-scale-2.svg" width="464" height="366" alt="上排先除以 100 得 10，下排把放大后的 1000 直接裁到 5。" /></figure>
<p><strong>一边还原，一边先裁</strong>下排的 5 仍是放大后的长度。它等价于给原单位设了 0.05 的阈值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-scale-3" title="3 / 4　完成剩下的操作"><img src="assets/diagrams/dx-scale-3.svg" width="464" height="366" alt="上排原梯度从 10 裁到 5，下排裁后的 5 再除以 100 得 0.05。" /></figure>
<p><strong>完成剩下的操作</strong>上排交给优化器的是 3 和 4，下排是 0.03 和 0.04。现在才是同一单位下的比较。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-scale-4" title="4 / 4　读回更新后的参数"><img src="assets/diagrams/dx-scale-4.svg" width="464" height="366" alt="学习率 0.1，起点 1 和 2，分别到达 0.7 和 1.6，或 0.997 和 1.996。" /></figure>
<p><strong>读回更新后的参数</strong>两条位移相差 100 倍。放大学习率会掩盖某一批的症状；下一批若没触发裁剪，反会走得过远。</p>
</div>
</div>
</form>

这就是开头的故障。即使原梯度本来只有 $(3,4)$，在阈值 5 处不需缩短，先裁 $(300,400)$ 再还原也会得到 $(0.03,0.04)$。这里能把缩小倍数直接传给位移，是因为用的是普通 SGD；[自适应优化器](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-eps)不一定如此。

<details>
<summary>单个优化器配合 GradScaler，按什么顺序观察？</summary>

1. 确定完整窗口的有效目标分母，开始时清一次梯度。每个微批按正确权重算前向和损失；通常仅用 autocast 包住这一部分，反向放在作用域外。反向相关算子沿用对应前向选定的类型。
2. 同一窗口内保持 $s>0$ 不变，利用 $\nabla(sL)=s\nabla L$ 累积。中途改变倍数，或把 $g_1+s g_2$ 整体除以 $s$，得到的是 $g_1/s+g_2$，不是 $g_1+g_2$。
3. 所有贡献到齐，若要检查或裁剪，才对该优化器显式 `unscale_` 一次，记录未缩放、未裁剪的值。遇到非有限值不试图用裁剪修复；有限时才按原尺度裁。若元素有限但总范数算溢出，也要先停下核查，不能假定元素检查会拦住它。
4. 由 `scaler.step` 按检测结果决定是否实际调用优化器；已经显式还原过就不再还原。`scaler.update` 在这一窗口结束时调整后续倍数。若在检测后又自行造出非有限值，不要指望已有检测替后续变换担保。
5. 记录尝试编号、实际更新编号、是否跳过和前后 scale。按约定推进调度，别把一次跳过记成成功更新。持续跳步或倍数持续下降要重新定位。

</details>

## 10. 如果只能多记一列日志，先补哪一列？

这次最有用的是**裁剪入口的范数，连同它的单位**。图中从参数倒查，看为什么只补「裁剪出口」会把人引向错误结论。

<form class="rag-reel" id="dx-find" tabindex="-1" aria-labelledby="dx-find-title">
<div class="rag-toolbar">
<strong id="dx-find-title">从真实位移倒查第一次分歧</strong>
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
<figure class="diagram" id="dx-find-full" title="上下有顺序，左右作对照"><img src="assets/diagrams/dx-find.svg" width="464" height="366" alt="原始缓冲区长度均为 1000；送入裁剪分别为 10 与 1000，裁完都为 5，交给 SGD 为 5 与 0.05。" /></figure>
<p><strong>上下有顺序，左右作对照</strong>同一行两根短线按该行较大的数定标。不同的行不共用横尺。最早分歧不一定出现在波动最大的曲线上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dx-find-1" title="1 / 4　对齐更新编号"><img src="assets/diagrams/dx-find-1.svg" width="464" height="366" alt="两次参数位移长度分别是 0.5 和 0.005。" /></figure>
<p><strong>对齐更新编号</strong>先确认两边真做了一次更新，学习率都是 0.1。否则先查跳步和时钟。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dx-find-2" title="2 / 4　只向前追一个接口"><img src="assets/diagrams/dx-find-2.svg" width="464" height="366" alt="两次送进普通 SGD 的梯度长度分别是 5 和 0.05。" /></figure>
<p><strong>只向前追一个接口</strong>这一步没有优化器历史。交进来的量已经差了 100 倍，先不用责怪更新公式。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dx-find-3" title="3 / 4　裁剪出口看起来相同"><img src="assets/diagrams/dx-find-3.svg" width="464" height="366" alt="两次刚裁完都是 5，但只有故障一侧随后又除以 100。" /></figure>
<p><strong>裁剪出口看起来相同</strong>数字一样并不表示单位一样。再把入口和累积结束时的记录调出来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dx-find-4" title="4 / 4　找到最早的不同"><img src="assets/diagrams/dx-find-4.svg" width="464" height="366" alt="两边累积完都是 1000，送入裁剪前只有对照组降到 10。" /></figure>
<p><strong>找到最早的不同</strong>故障组先裁后还原。只交换这两步，再用同一输入、参数和倍数复算，位移回到 0.5。</p>
</div>
</div>
</form>

面对另一批题，先把输入与计分写在纸上，再沿着数值产生的方向查。每次仅改一项，保留前后对照。

| 第一处对不上 | 下一步只检查什么 |
| --- | --- |
| 目标、轴或分母 | 手写一个前缀和答案，数有效位置；空集合不求均值 |
| 普通输入或参数已有坏值 | 退回数据、参数加载或上一次更新 |
| 前向中间量先异常 | 缩到一个算子，查定义域、允许集合与实际计算精度 |
| 前向全正常，反向才坏 | 分清空槽和数值，查局部奇点，必要时用异常检测或平滑点差分 |
| 梯度存在且有限但尺度错 | 对照逐题目标、累积进度、缩放单位和裁剪入口 |
| 交给优化器的梯度一致，位移却不同 | 核对学习率、矩状态、衰减和计步；见[优化器状态对照](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-resume) |

故障记录至少能还原：哪批、哪次尝试与实际更新、哪些目标计分、微批进度、张量角色及形状、数据类型和设备、缩放与裁剪阶段、是否跳过、更新前后参数。只留下「第 100 步炸了」，连这一步是否真的更新过都不知道。

## 11. 换一个条件，再判断一次

<details>
<summary>损失有限，梯度却为 inf，能排除定义域问题吗？</summary>

不能。平方根在零处值有限，右侧斜率无界。也要向前查被筛掉的非法中间量：只看最终损失，分不清这两种起因。

</details>

<details>
<summary>一层的梯度范数是另一层的十倍，要先裁这一层吗？</summary>

不一定。相同 RMS 下，元素数多一百倍，总范数就大十倍。先统一缩放和裁剪口径，比较逐元素尺度、非有限与零值比例、参数大小和实际位移。按层单独裁还会改变整体方向。

</details>

<details>
<summary>两批各有 1、3 个有效目标，均值梯度分量是 8、0，合并是多少？</summary>

逐题平均得 $(1\times8+3\times0)/4=2$。逐批平分得到 4，给第一题的权重翻了倍。若第二批全是填充，不能先给它造一个平均值。

</details>

<details>
<summary>每份微批的贡献都裁到最多 5，累加结果一定不超过 5 吗？</summary>

不保证。$(6,0)$ 与 $(0,8)$ 分开裁再加，范数是 $\sqrt{50}$。若限制一次更新的输入，应正确加权，合并后再裁。[回到蓝色圆弧](#/c/stanford-cs336-2026/lec/ext01?v=notes&section=dx-clip)

</details>

<details>
<summary>GradScaler 跳过一步，下一次 scale 降了，就能宣布故障解除吗？</summary>

不能。它只阻止了那次不合格的更新。检查后续能否恢复、坏值首次出现在哪里，以及跳过时调度有没有被错误推进。scale 不是训练质量指标。

</details>

## 来源与使用范围

- 编者专题，无独立课堂。文中时间按 2026 年 Stanford Online 英文字幕对应的站内译稿分段取整，定位讲述而非换页。Percy Liang，[第 2 讲 recording](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=88) 的精度、保留梯度和累积；Tatsunori Hashimoto，[第 3 讲讲义](https://cs336.stanford.edu/lectures/lecture_03.pdf#page=52) 第 52–56 页。因果掩码与目标移位另见 Vaswani 等 2017 年 *Attention Is All You Need*，[v7 §3.1、§3.2.3](https://arxiv.org/pdf/1706.03762v7#page=3) 及[第 3 讲资料](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=read-mask)。
- PyTorch 贡献者，2.9 文档：[Numerical accuracy](https://docs.pytorch.org/docs/2.9/notes/numerical_accuracy.html) 的批量归约和极值；[Autograd mechanics](https://docs.pytorch.org/docs/2.9/notes/autograd.html) 的计算图、不可微点、除零与梯度模式；[is_leaf](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.is_leaf.html)、[backward](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.backward.html)、[autograd.grad](https://docs.pytorch.org/docs/2.9/generated/torch.autograd.grad.html)、[zero_grad](https://docs.pytorch.org/docs/2.9/generated/torch.optim.Optimizer.zero_grad.html)、[clip_grad_norm_](https://docs.pytorch.org/docs/2.9/generated/torch.nn.utils.clip_grad_norm_.html) 的参数与返回语义。
- PyTorch 贡献者，[AMP examples](https://docs.pytorch.org/docs/2.9/notes/amp_examples.html) 的单优化器示例、Gradient clipping、Gradient accumulation；[anomaly_mode.py，v2.9.0](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/autograd/anomaly_mode.py) 的回溯、`check_nan` 和开销。[上游 BSD 式许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)不外推至文档站第三方材料。2.9 文档不是课程环境的版本声明。
- CS336 Staff，[Assignment 1 (basics): Building a Transformer LM](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，Spring 2026，v26.0.3，§4.1、§4.5 及 AI 工具政策。[MIT](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/LICENSE)仅及第一方软件与配套文档。八题、空段和两个 CPU 片段是独立教学例，课程任务回到 [A1 指导](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)。
