---
title: 后训练目标统一推导：谁采样，谁比较，梯度流向哪里？
lectureId: ext14
kind: 编者专题，非官方讲次
source: Rafael Rafailov 等，DPO v3；Zhihong Shao 等，DeepSeekMath v3；DeepSeek-AI，DeepSeek-R1 v2。阅读位置见页底。
license: DPO 为 CC BY 4.0；两篇 DeepSeek 论文采用 arXiv 非独占分发许可。指路题、数值对照、推导和图解为编者自拟。
status: 跨目标的自学专题，不是课堂译稿、模型实测或论文实验复现。跨页时间按相应讲次的英文字幕定位讲述，不是换页时刻。
---

# 后训练目标统一推导：谁采样，谁比较，梯度流向哪里？

站牌写着「东门施工，请走西门」。旅客问：「赶车从哪边进？」

- **甲**说「西门」。
- **乙**说「东门施工，走西门」。
- **丙**说「走东门」。

四份示范里，有三份像甲，只有一份像乙。可把甲乙并排给人挑，四票里倒有三票选乙，理由是它解释了为什么。再换成只为**最短的正确指路**给一分的机器，乙和丙都得零分。

**下一次，应该更常答甲还是乙？** 先别改模型。示范者写了什么、评委挑了什么、机器给了几分，是三种不同的事实。更容易踩的坑是：同一句乙，拿两个不同的模型去除，能同时得到「变少了」和「变多了」。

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

<form class="rag-reel" id="route-roles" tabindex="-1" aria-labelledby="route-roles-title">
<div class="rag-toolbar">
<strong id="route-roles-title">同一个乙，怎么既少了两成，又多了三分之一？</strong>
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
<figure class="diagram" id="route-roles-full" title="四个分布，只追踪乙"><img src="assets/four-policy-roles.svg" width="480" height="400" alt="示范中乙占四分之一，行为策略给乙五成，当前给四成，参考给三成；四成分别除以五成和三成。" /></figure>
<p><strong>先给分母起名字</strong>每条横带各是一整个分布。紫色的乙占多宽，先跟生成这批回答时比，再跟选作参照的起点比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="route-roles-1" title="1 / 4　谁写下了示范？"><img src="assets/diagrams/route-roles-1.svg" width="480" height="400" alt="四条示范里三条甲、一条乙，丙没有出现。" /></figure>
<p><strong>先摆出四张纸</strong>示范只告诉我们人写了什么。紫色占四分之一，不表示生成下一批回答的模型也按这个比例抽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="route-roles-2" title="2 / 4　谁抽出了这批回答？"><img src="assets/diagrams/route-roles-2.svg" width="480" height="400" alt="新增行为分布，甲、乙、丙分别占四成、五成、一成。" /></figure>
<p><strong>保留采样当时的记录</strong>假定抽样时乙占五成。生成完就把这条分布留下。即使稍后模型更新了，已经抽出的回答也不会跟着换掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="route-roles-3" title="3 / 4　谁在重新算概率？"><img src="assets/diagrams/route-roles-3.svg" width="480" height="400" alt="新增当前分布，乙从行为策略的五成缩到四成，当前除以行为得到零点八。" /></figure>
<p><strong>比较新旧</strong>当前模型把乙压到了四成。除以采样时的五成，得到 0.8。用旧回答估计现在的表现时，这个比值才有用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="route-roles-4" title="4 / 4　谁是比较起点？"><img src="assets/diagrams/route-roles-4.svg" width="480" height="400" alt="新增参考分布，乙只占三成；相同的当前四成除以三成得到三分之四。" /></figure>
<p><strong>换分母，不换乙</strong>若约定跟更早的三成比较，乙反而长了三分之一。偏好目标里用这把尺，不拿它冒充实际采样概率。</p>
</div>
</div>
</form>

每一道题叫一个提示 $x$，完整回答记作 $y$。给每个可能的回答分配概率的规则，就是**策略**。图里第一行是示范的频率，下面三行是各策略给的概率，不是从几张纸倒推的模型。

| 记号 | 这张表回答什么 | 在一次策略更新中 |
| --- | --- | --- |
| 数据 $D$ | 题目从哪来？给了示范还是同题偏好对？ | 数据和标签固定，提示边缘分布记作 $d(x)$ |
| 行为 $\mu$，也叫 old | 生成手里这批回答时，实际按什么概率抽？ | 本批采样概率固定 |
| 当前 $p=p_\theta$ | 用现在的参数 $\theta$ 再看这条回答，它的概率是多少？ | 从这里求梯度，改变参数 |
| 参考 $q$，也叫 reference | 希望保留怎样的起点？ | 窗口内冻结；是否另择起点要单说 |

离线偏好对可能混合了好几种模型的输出，还有人工修改。即使知道 $q$，也未必知道生成这些数据的 $\mu$。[L15 笔记里的两份快照](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=two-anchors)和[资料里的参考缺失情形](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=reference-swap)分别讨论这两个问题。

接下来只换一项，先问**谁在给信号**，再看**谁的参数会动**。只画甲乙时，是另开一个只有两个选项的小试验，概率重新指定；不是从上面三项里悄悄删了丙。图里的数都是教学设置，对数取自然对数。

## 1. 模仿三份短答，为什么不该把第四份也改短？

把门口的机器设成只会回答甲或乙，起初各一半。让它照着四张示范学。若它决定以后只说甲，前三张都能猜中，第四张出现的机会却成了零。**在教它重现示范时，这一次零概率就足以让损失无穷大。** 如果我们只看那台「最短正确」机器给的分，结论恰好相反。

<form class="rag-reel" id="copy-vs-win" tabindex="-1" aria-labelledby="copy-vs-win-title">
<div class="rag-toolbar">
<strong id="copy-vs-win-title">把甲的概率从一半推到四分之三，还要继续吗？</strong>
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
<figure class="diagram" id="copy-vs-win-full" title="同一叠示范，两个终点"><img src="assets/diagrams/copy-vs-win.svg" width="480" height="400" alt="四张示范三甲一乙。拟合示范时甲占四分之三，只奖甲且不罚偏移时可以全选甲。" /></figure>
<p><strong>看最后一格留给谁</strong>两条横带都代表可选的回答概率。上面要让每张示范都有机会出现，下面只要平均分高。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="copy-vs-win-1" title="1 / 4　先数示范"><img src="assets/diagrams/copy-vs-win-1.svg" width="480" height="400" alt="四份固定示范中有三张甲和一张乙，经验频率四分之三和四分之一。" /></figure>
<p><strong>没有哪张是负例</strong>最后一张写得长，但它也是真实示范。不能因为它少见，就说示范者要求压低它的概率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="copy-vs-win-2" title="2 / 4　先试五五开"><img src="assets/diagrams/copy-vs-win-2.svg" width="480" height="400" alt="当前分布中间分界在一半，示范的分界在四分之三。" /></figure>
<p><strong>甲还差四分之一</strong>用甲的打分作旋钮，此处损失的斜率是 0.5 减 0.75，等于 −0.25。往上调旋钮会降低损失。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="copy-vs-win-3" title="3 / 4　让频率对齐"><img src="assets/diagrams/copy-vs-win-3.svg" width="480" height="400" alt="调整后甲占四分之三、乙占四分之一，分界和示范重合。" /></figure>
<p><strong>到这里模仿就够了</strong>再向右挤会让乙太难出现。只看这四份示范和自由的两项分布，最合适的甲已经是 0.75。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="copy-vs-win-4" title="4 / 4　改用只奖甲的机器"><img src="assets/diagrams/copy-vs-win-4.svg" width="480" height="400" alt="新增奖励最优的分布，甲占整条，乙没有份额。" /></figure>
<p><strong>换了问题才要再推</strong>只要乙还有机会出现，平均奖励就不到 1。没有其他代价且允许边界解时，全选甲才拿满分。</p>
</div>
</div>
</form>

这就是**监督微调**（SFT）与直接追求奖励的分界。SFT 在给定数据下，提高真实示范整条出现的对数概率；奖励优化可以选择更极端的分布。[L15 42:23–44:01 的两道题](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p32) · [同一比较的另一种设问](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=copy-or-pick)

<details><summary>为什么最优是 3/4？−1/4 又是谁的梯度？</summary>

先按每条回答的对数概率之**和**训练，不除以回答长度。$D_x$ 是给定题目的示范分布。交叉熵是按这张表加权的平均负对数概率：

$$
\begin{aligned}
L_{\rm SFT}&=-\mathbb E_{(x,y)\sim D}\log p_\theta(y\mid x),\\
H(D_x,p)&=H(D_x)+D_{\rm KL}(D_x\Vert p).
\end{aligned}
$$

把 $-\log p$ 写成 $-\log D_x+\log(D_x/p)$，按 $D_x$ 求和就是第二行。第一项是数据自身的不确定性，第二项非负，两张表相同才为零。无限制地拟合这张经验表得到 $p=D_x$；要推到真实人群，还要数据有代表性、模型有能力表示它。

令甲的未归一化打分为 $a$，乙的打分固定为 0。这样的分数又叫 logit。用 $P=\sigma(a)=1/(1+e^{-a})$ 表示甲的概率，$P'=P(1-P)$。则

$$
\begin{aligned}
L&=-\tfrac34\log P-\tfrac14\log(1-P),\\
\partial_a L&=P-\tfrac34.
\end{aligned}
$$

初始 $a=0$ 时斜率为 $-1/4$；到 $a=\log 3$ 时变成零。若只奖甲，平均分就是 $P$，在有限 $a$ 上仍可增大。概率单纯形允许 $P=1$，有限 logit 则只能趋近它。

</details>

### 教它写答案，题目还要留着吗？

要留。**能看见**和**要为猜错付代价**是两件事。把丙拆成「走｜东门｜停」，最后一格是结束标记 EOS。假设模型顺着正确前缀给这三格的概率分别是 0.5、0.25、0.8。再补两格占位符 PAD，会让这条回答变得更便宜吗？

<form class="rag-reel" id="target-shift" tabindex="-1" aria-labelledby="target-shift-title">
<div class="rag-toolbar">
<strong id="target-shift-title">从哪一个输入位置，开始为回答付代价？</strong>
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
<figure class="diagram" id="target-shift-full" title="七个目标，只算三格"><img src="assets/diagrams/target-shift.svg" width="480" height="400" alt="上排输入比目标晚一格出现同一个词；提示二预测走，走预测东门，东门预测结束，只有三格有损失。" /></figure>
<p><strong>看上下对齐，不看词是否相同</strong>「问二」是题目的末格。它在上排，下面是第一个要学的回答词。停表示 EOS，空表示 PAD。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="target-shift-1" title="1 / 4　摆出要猜的目标"><img src="assets/diagrams/target-shift-1.svg" width="480" height="400" alt="下排从左到右是问一、问二、走、东门、停、空、空。" /></figure>
<p><strong>先分清三个区域</strong>题目占两格，回答连停共三格，尾巴是为了拼批补的两格。这里只演示如何给丙计分，不是又添了一条示范。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="target-shift-2" title="2 / 4　在开头放起始符"><img src="assets/diagrams/target-shift-2.svg" width="480" height="400" alt="上排依次是始、问一、问二、走、东门、停、空；上排问二正对下排走。" /></figure>
<p><strong>模型预测下一格</strong>把目标整体向右挪一格作为输入，开头补「始」。若从上排的「走」才开始算，就漏掉了猜出「走」本身的代价。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="target-shift-3" title="3 / 4　只接通回答目标"><img src="assets/diagrams/target-shift-3.svg" width="480" height="400" alt="三根箭头指向走、东门、停，七个目标的遮罩为零零一一一零零。" /></figure>
<p><strong>按目标画遮罩</strong>题目仍可供后面读取，自己不计分。这里特意训练停止；若没有生成结束标记，不能替被截断的回答补一个。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="target-shift-4" title="4 / 4　沿三根线乘下去"><img src="assets/diagrams/target-shift-4.svg" width="480" height="400" alt="三个有效位置的概率是零点五、零点二五、零点八，乘积为零点一。" /></figure>
<p><strong>三个数都要算</strong>沿生成路径相乘是 0.1；取负对数得 2.3026。要报每个有效词元的均值，再除以 3，不除以 7。</p>
</div>
</div>
</form>

序列负对数似然是 $\log 10\approx2.3026$，按三个有效词元平均约 **0.7675**。尾部填充加再多也不该改变其中任何一个。多轮对话还得决定学哪几轮助手发言，工具返回是一个要生成的动作，还是外界给的观察。[再练一次目标错位](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=desk-mask)

<details><summary>整条概率如何连到词元？每条先除长度会改变 SFT 吗？</summary>

前缀 $h_t=(x,y_{<t})$ 由题目和已经写出的部分组成。对按同一终止规则定义的完整回答，长度为 $T$，

$$
\begin{aligned}
p_\theta(y\mid x)&=\prod_{t=1}^{T}p_\theta(y_t\mid h_t),\\
\ell_\theta(y)&=\log p_\theta(y\mid x)=\sum_{t=1}^{T}\log p_\theta(y_t\mid h_t).
\end{aligned}
$$

丙的 0.1 是一条可能路径的概率；其他路径分享剩下的质量。对模型不负责生成的观察格，条件仍要保留，但不把它当动作乘进去。模板、终止和截断规则变了，计分的事件也可能变。

固定甲为「西门｜停」两格，乙为「东门施工｜走｜西门｜停」四格。若**先在每条内取均值再平均各条**，三条甲和一条乙的权重变成 $3/2:1/4=6:1$，自由的两项模型会拟合到 $P=6/7$，不再是 $3/4$。DeepSeekMath 附录 A.1.1 式（6）有逐条长度分母。若仅把整个固定批次的总损失除以全批有效格数，相对权重仍是 $3:1$。后面还要用这组长度。

</details>

## 2. 四票里乙赢三票，到底学到了什么？

现在撤掉示范，评委每次都看同一对甲乙，比较是否解释清楚。三人选乙，一人选甲。我们可以给两边各填一个分数，把**分差**换成选乙的概率。先猜：要拟合三比一，需要给乙多打三分吗？

<form class="rag-reel" id="vote-gap" tabindex="-1" aria-labelledby="vote-gap-title">
<div class="rag-toolbar">
<strong id="vote-gap-title">把甲乙一起加两分，会多拿一票吗？</strong>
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
<figure class="diagram" id="vote-gap-full" title="比较的刻度是分差"><img src="assets/diagrams/vote-gap.svg" width="480" height="400" alt="甲乙同分时乙胜率一半，乙领先约一点一时胜率四分之三；同加二分后两点间距不变。" /></figure>
<p><strong>盯住两点的间隔</strong>下方是模型预测的投票比例，不是生成甲乙的频率。虚线记下四票里的实际比例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-gap-1" title="1 / 4　先把两边都放在零分"><img src="assets/diagrams/vote-gap-1.svg" width="480" height="400" alt="两个分数上下对齐，乙的预测胜率是二分之一。" /></figure>
<p><strong>同分只给五成</strong>票已经收到了，但打分器还没学会区分。三票乙、一票甲，落在预测条上的目标是四分之三。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-gap-2" title="2 / 4　把乙向右推到约一点一"><img src="assets/diagrams/vote-gap-2.svg" width="480" height="400" alt="甲为零，乙为自然对数三，乙的预测比例从一半升到四分之三。" /></figure>
<p><strong>三倍是赔率，不是分差</strong>让乙得票的机会是甲的三倍，需要让两者分差的指数等于 3。因此分差取 log 3，约 1.099。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-gap-3" title="3 / 4　两边同时加两分"><img src="assets/diagrams/vote-gap-3.svg" width="480" height="400" alt="甲移到二，乙移到约三点一，分差和四分之三的预测比例不变。" /></figure>
<p><strong>零点没有被票确定</strong>两点都右移了，间隔没动。一道题的投票不能告诉你这道题的零分该放在哪里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="vote-gap-4" title="4 / 4　把原来的分差翻倍"><img src="assets/diagrams/vote-gap-4.svg" width="480" height="400" alt="从零重新起算，乙移至约二点二，模型胜率变成九成，超过四分之三。" /></figure>
<p><strong>乘法不等于平移</strong>赔率变成 9 比 1，已有的一票甲开始变得太难解释。分拉得更开，拟合反而更差。</p>
</div>
</div>
</form>

这种**布拉德利–特里模型**（Bradley–Terry，BT）把分差变成二选一概率。它在拟合评审的选择，不是告诉生成器「今后四次必须有三次写乙」。哪怕把所有分数都加上只随题目变化的常数，所有同题比较也会原封不动。

如果多数人选甲胜乙、乙胜丙、丙又胜甲，单一标量要同时满足三个严格不等式，绕一圈就矛盾了。人群、场景和评判维度改变，都可能让这把尺失灵。[DPO 资料：怎样从票数读出分差](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=bt-votes)

<details><summary>从一张票求梯度，再把四张票合起来</summary>

一张票标出赢家 $w$ 和输家 $l$。奖励模型参数是 $\phi$，分差 $\Delta=r_\phi(x,w)-r_\phi(x,l)$。DPO v3 式（1）–（2）给出的成对比较可写成

$$
\begin{aligned}
\Pr_\phi(w\succ l\mid x)&=\sigma(\Delta),\\
L_{\rm BT}&=-\log\sigma(\Delta),\\
\nabla_\phi L_{\rm BT}&=-\sigma(-\Delta)\nabla_\phi\Delta.
\end{aligned}
$$

合并时固定分差为「乙减甲」$d$，反选的那一票用 $-d$。平均损失为 $-[3\log\sigma(d)+\log\sigma(-d)]/4$，导数为 $\sigma(d)-3/4$。令它为零，解得 $d=\log 3$。若全票选乙且不限制打分，才会有把差距一直拉大的压力。

这一步训练打分器。以后拿它给策略打分，通常先固定这份反馈；并不沿离散抽样过程把梯度传回打分器。[L15 66:10–66:58：评分和改写分开](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p52)

</details>

## 3. 如果给偏离旧习惯开张账单，甲还会独占吗？

把丙放回来。现在看一位偏好省字又在意走错门的旅客。他给三种回答的分数依次是 $\log 2,0,-\log 2$。这组分**另行指定**，不是把上节评委的三票改判给甲。假定原来甲、乙、丙各占 5、3、2 份。只追求得分，仍然可以全选甲。

要保留一些原来的选择，给偏离参考分布 $q$ 加代价。用 **KL 散度**量偏移：按现在的抽法，平均看看每个回答的概率比参考大了多少，比较时用对数。收益里减去这笔钱，单价叫 $\beta$。先让单价为 1。

<form class="rag-reel" id="tilt-mass" tabindex="-1" aria-labelledby="tilt-mass-title">
<div class="rag-toolbar">
<strong id="tilt-mass-title">甲的五份翻倍，为什么最后只占七分之五？</strong>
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
<figure class="diagram" id="tilt-mass-full" title="从十份变成十四份，再分完一整条"><img src="assets/diagrams/tilt-mass.svg" width="480" height="400" alt="甲乙丙的参考份数是五、三、二，按奖励分别乘二、一、二分之一，得到十、三、一，按十四份重分。" /></figure>
<p><strong>追踪最右端的丙</strong>丙的分数最低。罚偏移时它是直接消失，还是仍然分到一小截？先别把十份的起点误当成最后的分母。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tilt-mass-1" title="1 / 4　从参考份数出发"><img src="assets/diagrams/tilt-mass-1.svg" width="480" height="400" alt="以十五格为尺，甲五格、乙三格、丙两格，总共十格。" /></figure>
<p><strong>先摆原来的十份</strong>每格代表 0.1 的质量。起点放的是参考分布，不是评委的票数。右边五格暂时空着。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tilt-mass-2" title="2 / 4　给甲两倍份额"><img src="assets/diagrams/tilt-mass-2.svg" width="480" height="400" alt="甲从五格扩到十格，乙丙未处理，临时合计十五格。" /></figure>
<p><strong>先别急着除</strong>甲的奖励是 log 2，取指数得到 2。翻倍以后挤过了原来的边界，这些只是临时份数，可以超过 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tilt-mass-3" title="3 / 4　把丙的两份减半"><img src="assets/diagrams/tilt-mass-3.svg" width="480" height="400" alt="甲十格，乙仍三格，丙缩到一格，总共十四格。" /></figure>
<p><strong>零分不等于零份</strong>乙的乘数是 1，丙的乘数是二分之一。现在有 10 加 3 加 1，共 14 份，换回原单位是 1.4。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tilt-mass-4" title="4 / 4　共用新分母"><img src="assets/diagrams/tilt-mass-4.svg" width="480" height="400" alt="十四份按十比三比一分满一条，甲为七分之五，乙为十四分之三，丙为十四分之一。" /></figure>
<p><strong>甲没有独占</strong>把每一项都除以同一个 1.4。原来甲占一半，现在占约 71.4%。最右边的一小份仍归丙。</p>
</div>
</div>
</form>

在这组数里，概率先乘奖励决定的因子，再除以它们的和。这叫**指数倾斜**。分母叫配分函数 $Z$。这里 $Z=1.4$，分完是 $(5/7,3/14,1/14)$，最好的净收益约 **0.3365**。若坚持全选甲，平均奖励虽有 $\log 2$，偏移也花掉 $\log 2$，净收益反而是零。[L15 71:18–72:27 的自由策略假设](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p56) · [DPO 资料里的两项倾斜](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=tilted-policy)

<details><summary>从带约束的最大化推出乘数，再证明它不是局部巧合</summary>

固定题目，记 $K(p,q)=D_{\rm KL}(p\Vert q)$。在允许的回答集合上选择任意分布 $p$，奖励 $r$ 固定，$\beta>0$。DPO v3 式（3）的写法是软惩罚，不是给每条概率比设硬上限：

$$
J(p)=\sum_y p(y)r(y)-\beta\sum_y p(y)\log\frac{p(y)}{q(y)}.
$$

给归一化约束加上 $\lambda(\sum_y p(y)-1)$。在参考为正的部分，对每个 $p(y)$ 求导并令其为零，得到

$$
r(y)-\beta\left(\log\frac{p(y)}{q(y)}+1\right)+\lambda=0.
$$

所有回答共享最后的常数。取指数再让总和为 1，就解出了式（4）：

$$
\begin{aligned}
Z(x)&=\sum_y q(y\mid x)e^{r(x,y)/\beta},\\
p^*(y\mid x)&=q(y\mid x)e^{r(x,y)/\beta}/Z(x).
\end{aligned}
$$

把 $\log(p^*/q)=r/\beta-\log Z$ 代回去，任意合规分布都满足

$$
J(p)=\beta\log Z-\beta D_{\rm KL}(p\Vert p^*).
$$

所以偏离 $p^*$ 只会丢掉收益。图中未归一化质量为 $(1,0.3,0.1)$，$J(p^*)=\log(7/5)$。奖励全加 $c(x)$ 会使 $Z$ 乘 $e^{c(x)/\beta}$，概率不变，最优收益平移 $c(x)$。整体把奖励放大两倍却保持单价不动，会把倾斜因子平方；要保持原策略，单价也得翻倍。

</details>

**原本绝不可能的回答呢？** 若 $q(y)=0$ 而 $p(y)>0$，这笔 KL 代价无穷大。给它再大的有限奖励，零乘有限倍仍是零。有限个回答、有限奖励时 $Z$ 有限；无限序列还要检查终止、可归一化与期望存在。共享参数的网络也未必能给每道题同时配出各自的自由最优解。

## 4. 乙生成得更少，为什么模型仍然押它赢？

回到开头看解释的评委。若只给偏好票，不另训练打分器，能不能让生成模型自己预测这张票？把上一节的箭头反过来：知道理想策略相对起点多了几倍，就能还原它对应的奖励，**只差一个同题共享的常数**。恰好，评委比较两个答案时，这个常数会相消。

这就是**直接偏好优化**（DPO）的关键一步。用当前策略代表一个候选解，拿它相对参考的变化去预测偏好票。开头的乙从 0.3 到 0.4，甲从 0.6 到 0.5。这次评委选乙，单价仍是 1。先猜：预测评委选乙的概率，是 0.4，还是把丙去掉之后的 $4/9$？

<form class="rag-reel" id="pair-odds" tabindex="-1" aria-labelledby="pair-odds-title">
<div class="rag-toolbar">
<strong id="pair-odds-title">四成、九分之四、十三分之八，哪个才是预测票数？</strong>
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
<figure class="diagram" id="pair-odds-full" title="生成份额和偏好份额"><img src="assets/diagrams/pair-odds.svg" width="480" height="400" alt="当前甲五成乙四成丙一成；相对参考的倍数为六分之五和三分之四，乙的预测票占十三分之八。" /></figure>
<p><strong>紫色从少数变成多数</strong>上方看模型会写什么，最后看它预测评委会选什么。分母不同，两个问题的答案不必一致。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-odds-1" title="1 / 4　只看当前生成"><img src="assets/diagrams/pair-odds-1.svg" width="480" height="400" alt="按当前策略十份中有五甲四乙一丙；只留甲乙时乙占九分之四。" /></figure>
<p><strong>去掉丙还不够</strong>十次机会有四份乙。即便只在甲乙之间重分，乙也不到一半。这两种读数都没问它原来多常出现。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-odds-2" title="2 / 4　把参考表并排放回"><img src="assets/diagrams/pair-odds-2.svg" width="480" height="400" alt="参考分布是六甲三乙一丙；当前多一份乙、少一份甲。" /></figure>
<p><strong>先看每条自己的起点</strong>乙从三份变成四份，甲从六份变成五份。丙没进这一对比较，不需要给它一张负票。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-odds-3" title="3 / 4　换成同一把倍数尺"><img src="assets/diagrams/pair-odds-3.svg" width="480" height="400" alt="甲的概率倍数为六分之五，乙为六分之八，分别画五格和八格。" /></figure>
<p><strong>把分母都化成六</strong>四除以三等于八除以六。现在紫色的八格比甲的五格长。单价为 1 时，直接比较这两种倍数就行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-odds-4" title="4 / 4　让五格和八格分完选票"><img src="assets/diagrams/pair-odds-4.svg" width="480" height="400" alt="把八格乙与五格甲拼成十三格，乙的预测胜率八除十三，反向为五除十三。" /></figure>
<p><strong>预测比一半高，还没到四分之三</strong>这是当前模型对一张票的预测，约 61.5%。若这张票选乙，尚未解释好的那 5/13 决定这一对的更新力度。</p>
</div>
</div>
</form>

所以，生成乙的概率、只在甲乙里抽到乙的概率、预测乙胜甲的概率分别是 **0.4、4/9、8/13**。如果两边当前概率相等而参考不同，第三个数仍不一定是 1/2。这里 $8/13$ 也不是四位评委的经验频率 $3/4$。[L15 72:27–73:22 的代回步骤](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p57) · [资料：同题常数为何消失](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=cancel-offset)

<details><summary>从 BT 似然推到 DPO 式（7）：为什么不是把奖励塞回期望？</summary>

先用 DPO v3 式（5）反解出与最优策略对应的奖励：

$$
r(x,y)=\beta\log\frac{p^*(y\mid x)}{q(y\mid x)}+\beta\log Z(x).
$$

把它放到**同题的 BT 比较概率**里，而不是塞回期望奖励。赢家和输家各带一份相同的 $\beta\log Z(x)$，相减为零。以 $p_\theta$ 表示待拟合策略，得到

$$
\begin{aligned}
a_\theta(y)&=\log p_\theta(y\mid x)-\log q(y\mid x),\\
z&=\beta[a_\theta(w)-a_\theta(l)],\\
P(w\succ l\mid x)&=\sigma(z),\\
L_{\rm DPO}&=-\mathbb E_{(x,w,l)\sim D}\log\sigma(z).
\end{aligned}
$$

式（6）及附录 A.2 最后一行给的是**概率**。要得到式（7）的单对损失，还须取负对数。本例 $w$ 是乙，$l$ 是甲。$z=\log[(4/3)/(5/6)]=\log 1.6$，所以预测为 $8/13$，这一票的损失是 $\log(13/8)\approx0.4855$。

推导用了同题比较、BT 假设、参考在所比回答上为正，以及能表示所需策略等条件。离线拟合还取决于覆盖率。只比较甲乙，可以固定它们的概率比而把两者同时缩小，剩下的质量分给丙，票的预测仍不变。**没被问过的排序不会自动补齐。** [看资料里的未比较回答](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=free-mass)

</details>

<details><summary>为什么一票的系数是 5/13，而四票合在一起不是？能直接用它乘损失吗？</summary>

记 $s_y=\nabla_\theta\log p_\theta(y\mid x)$，也叫 score，是调参数时这条回答的对数概率往哪边变。参考 $q$ 固定，一张票的损失梯度是

$$
c=\beta\sigma(-z),\qquad \nabla L=-c(s_w-s_l).
$$

做梯度下降，沿赢家的 score 加、沿输家的减。这一票选乙，$c=5/13$。一票选甲则反向，力度为 $8/13$。三张正向、一张反向，沿乙减甲的平均系数是 $(3\times5-8)/(4\times13)=7/52$，也就是 $3/4-8/13$。若票数反过来，方向也会变。共享参数和其他样本还会相互影响，这不是一次有限更新后每个赢家绝对概率必增的保证。

$c$ 是对原式求导**之后**出现的系数。若另写局部代理 $-c(\ell_w-\ell_l)$ 再连 $c$ 一起求导，会多出 $-(\ell_w-\ell_l)\nabla c$。只有把系数视为本次固定的数，即停止它的梯度，才能用这个代理重现当前点的一阶梯度；直接对原始负对数似然求导则不要截断 $z$。[L15 73:22–74:17](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p58) · [两支梯度的方向](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=pair-gradient)

</details>

### 只想让长短回答「公平一点」，会把赢家换掉吗？

再给甲乙换一对可行的概率表：参考是 $(0.2,0.1,0.7)$，当前是 $(0.4,0.3,0.3)$。标注仍选乙。甲翻到两倍，乙翻到三倍，按整条比是乙领先。若甲的增长摊到两格、乙的增长摊到四格呢？

<form class="rag-reel" id="pair-length" tabindex="-1" aria-labelledby="pair-length-title">
<div class="rag-toolbar">
<strong id="pair-length-title">两倍分两格，三倍分四格，谁每格的增长更大？</strong>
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
<figure class="diagram" id="pair-length-full" title="同一个对数比，先加还是先均分"><img src="assets/diagrams/pair-length.svg" width="480" height="400" alt="甲整条增长约零点六九三、乙约一点零九九；各自除以二和四后，甲每格约零点三四七，大于乙的零点二七五。" /></figure>
<p><strong>看左右端点互换</strong>长度量的是对数比。分段只是把总数平均摊开，不表示每个词在真实模型里都涨得一样多。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-length-1" title="1 / 4　量整条增长"><img src="assets/diagrams/pair-length-1.svg" width="480" height="400" alt="甲的对数比约零点六九三，乙约一点零九九，乙更长。" /></figure>
<p><strong>直接看总增长</strong>甲的倍数为 2，乙为 3。取对数仍是乙大，整对间隔约为正 0.4055。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-length-2" title="2 / 4　按各自格数切开"><img src="assets/diagrams/pair-length-2.svg" width="480" height="400" alt="原长不变，甲切为二段，乙切为四段。" /></figure>
<p><strong>切口没有改变总和</strong>甲的每一段占一半，乙的每一段占四分之一。先猜两行各取一段，哪行会长？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-length-3" title="3 / 4　各留一段"><img src="assets/diagrams/pair-length-3.svg" width="480" height="400" alt="甲只剩零点三四七，乙只剩零点二七五；虚线标示拿走的部分。" /></figure>
<p><strong>每格的顺序反了</strong>虽然乙的总增长更大，每格分到的却更少。取均值后两条的长度是原来的二分之一和四分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-length-4" title="4 / 4　把新旧间隔放到零线两侧"><img src="assets/diagrams/pair-length-4.svg" width="480" height="400" alt="整条乙减甲为正零点四零五五，按长度平均后为负零点零七一九。" /></figure>
<p><strong>标签没改，预测翻边</strong>单价为 1，整条比较预测乙胜的概率是 0.6，按格平均后约 0.482。换了目标，模型现在觉得这张乙票更意外。</p>
</div>
</div>
</form>

**原 DPO v3 式（7）看整条回答。** DeepSeekMath v3 附录 A.1.4 式（12）却把正负两边的对数比分别除以各自长度。前者的间隔是 $\log 3-\log 2$，后者是 $(\log 3)/4-(\log 2)/2$。不是只改了显示单位。[L15 75:09–75:38](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p60) · [DPO 资料里的长度反例](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=length-flip)

<details><summary>式（12）和式（14）之间，哪一步不能直接照搬？</summary>

先核对一个下标。固定版第 29 页式（12）的负回答那一项，竖线左边印成了前缀 $o^-_{<t}$，条件里也有同一前缀；相邻式（13）求导时写的是当前词元 $o^-_t$。这里按后者来读这个预测事件，保留式（12）两边各自的长度分母，明确另算一遍。

令 $z_m=\beta(a_w/T_w-a_l/T_l)$。对**最大化**的 $\log\sigma(z_m)$ 直接求导，得到

$$
\beta\sigma(-z_m)\left(\frac{s_w}{T_w}-\frac{s_l}{T_l}\right).
$$

整对只有一个共同的 sigmoid 系数，外面还有 $\beta$。该附录式（14）印的是按位置 $t$ 比较正负对数比的 sigmoid，没有在外面写这个 $\beta$；两条不等长时，连逐位配对都需另作解释。不能用它替换上面的求导，也不要据此猜作者实际代码。表 10 是比较方法的视角，不是一张可直接拼装的损失表。[对照 L16 资料的系数辨析](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-weights)

若连 $\ell(y)$ 也换成 $\ell(y)/T_y$，取指数得到的是 $p(y)^{1/T_y}$，在回答空间上通常不再加总为 1。即使同题，两边各除以不同长度也不能无条件沿用原来的序列 KL 推导。

</details>

## 5. 没有标准答案供照抄，只有得分，梯度从哪来？

回到只选甲乙的试验。现在甲占八成，乙占两成。只奖励最短的正确回答，所以甲得 1，乙得 0。平均分是 0.8。刚刚抽到一张甲，把甲的概率再调高一点，那张已经写好的纸上的分数会从 1 变成 1.1 吗？

不会。**会变的是下一次抽到这张纸的机会。** 策略梯度就是在算这件事。仍然只转动甲的打分 $a$。往上转一点，甲的对数概率局部上升，斜率是 $+0.2$；乙的下降，斜率是 $-0.8$。这两个斜率也叫这两个回答的 score，不是旅客给的奖励。

<form class="rag-reel" id="reward-arrows" tabindex="-1" aria-labelledby="reward-arrows-title">
<div class="rag-toolbar">
<strong id="reward-arrows-title">给两种奖励都减掉 0.8，为什么方向没变？</strong>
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
<figure class="diagram" id="reward-arrows-full" title="拆开同一个平均梯度"><img src="assets/diagrams/reward-arrows.svg" width="480" height="400" alt="不减基线时甲贡献零点一六；基线为零点八时甲乙分别贡献零点零三二和零点一二八，合计不变。" /></figure>
<p><strong>按抽中机会加权后再拼</strong>一条色带合成一个平均斜率。只换减掉的数，看看原本得零分的乙能不能也贡献向右的力。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reward-arrows-1" title="1 / 4　直接用奖励"><img src="assets/diagrams/reward-arrows-1.svg" width="480" height="400" alt="甲的概率零点八、奖励一、斜率零点二，贡献零点一六；乙贡献零。" /></figure>
<p><strong>起初只有甲出力</strong>抽到甲，乘出 1 × 0.2；八成机会遇到甲，平均贡献是 0.16。抽到乙乘的是零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reward-arrows-2" title="2 / 4　都减去零点五"><img src="assets/diagrams/reward-arrows-2.svg" width="480" height="400" alt="甲乙的差额分别为正负零点五，各自贡献零点零八。" /></figure>
<p><strong>负数乘负数</strong>乙比基线差半分，调高甲又会让乙更少出现。因此乙这一项是 0.2 × (−0.5) × (−0.8)，仍指向右。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reward-arrows-3" title="3 / 4　都减去零点八"><img src="assets/diagrams/reward-arrows-3.svg" width="480" height="400" alt="甲贡献零点零三二，乙贡献零点一二八，色带的总长仍是零点一六。" /></figure>
<p><strong>贡献转到了乙身上</strong>甲只比基线高 0.2，乙却低 0.8。两项相加还是 0.16，但单次抽样的起伏已经不同了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reward-arrows-4" title="4 / 4　改成各减各的分"><img src="assets/diagrams/reward-arrows-4.svg" width="480" height="400" alt="甲减一、乙减零，两项都为零，原来的零点一六整段消失。" /></figure>
<p><strong>这一次变成了零</strong>如果先看自己答了什么，再把自己的得分当基线，差额永远是零。这个减法已经抹掉了要学的东西。</p>
</div>
</div>
</form>

共同减掉的数叫**基线**（baseline），剩下的差叫**优势**（advantage）。好的基线能减少抽样波动，不是随便取一个都行。图里若减 0.2，抽到甲得 $0.8\times0.2=0.16$，抽到乙也得 $(-0.2)\times(-0.8)=0.16$。这个特别简单的例子甚至能把波动消掉；减平均奖励 0.8 反而做不到。[L15 66:58–67:46 的加权更新](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p53) · [L16 20:06–21:48 的基线条件](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p22)

<details><summary>把离散抽样展开，为什么只对写出这条回答的对数概率反传？</summary>

固定提示，假定外部奖励没有显式的 $\theta$ 依赖，支持不随参数改变且可交换求和与求导。写 $s_y=\nabla_\theta\log p_\theta(y\mid x)$，则

$$
\begin{aligned}
F(\theta)&=\mathbb E_{y\sim p_\theta}r(y),\\
\nabla F&=\sum_y r(y)\nabla p_\theta(y)\\
&=\mathbb E_{p_\theta}[r(y)s_y],\\
\mathbb E_{p_\theta}[b(x)s_y]&=b(x)\nabla\sum_y p_\theta(y)=0.
\end{aligned}
$$

这里先把整条回答看作一次动作。若逐格做决定，基线可以看已经发生的前缀，不能偷看当前动作。按甲乙的顺序，二项例中 $s_1=1-P$、$s_2=-P$，按抽中机会加权为零。换成向量参数，逐坐标也成立。

把 $\operatorname{sg}$ 理解成「前向取这个数，反向不沿这里走」。最小化下列局部代理，可在正确采样、合法基线条件下给出目标的上升方向：

$$
L_{\rm actor}=-\operatorname{sg}(r-b)\log p_\theta(y\mid x).
$$

生成回答的策略叫 actor。即使基线来自另一个可训练的估值器 critic，这里也先把基线的值固定，估值器用自己的目标训练。离散抽样本身不提供普通路径导数；若奖励还显式依赖 $\theta$，完整梯度另有 $\mathbb E_p\nabla r_\theta$ 一项。代理的**数值**不是负的平均奖励，下降曲线不能替代重新评测。

</details>

## 6. 明明只有一半是甲，怎么估出现在能拿八成分？

生成比重算已有回答的概率贵。假设抽这批纸时，甲乙各一半；现在甲已经占八成。用手里的旧纸直接平均，得到的是谁的分数？

<form class="rag-reel" id="old-mass" tabindex="-1" aria-labelledby="old-mass-title">
<div class="rag-toolbar">
<strong id="old-mass-title">用两摞旧纸，重算新策略的平均分</strong>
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
<figure class="diagram" id="old-mass-full" title="从旧的一半一半到新的八二开"><img src="assets/diagrams/old-mass.svg" width="480" height="400" alt="旧分布各占一半，分别乘一点六和零点四，得到八成和两成。若把权重直接夹到零点八和一点二之间，只剩六成和四成。" /></figure>
<p><strong>先认清要搬的是哪一摞</strong>这里用整张旧分布做精确求和。只有甲得分，因此甲占了多宽，平均奖励就是多少。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="old-mass-1" title="1 / 4　把每摞旧纸原样算一遍"><img src="assets/diagrams/old-mass-1.svg" width="480" height="400" alt="旧分布甲和乙各占五成；当前分布甲八成乙两成。" /></figure>
<p><strong>按旧比例读是 0.5</strong>这不是模型突然变差。你手里数到的是旧策略的平均奖励，当前分布还没参与。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="old-mass-2" title="2 / 4　按当前除以行为加权"><img src="assets/diagrams/old-mass-2.svg" width="480" height="400" alt="旧分布甲的一半乘一点六变八成，乙的一半乘零点四变两成。" /></figure>
<p><strong>还原到 0.8</strong>甲的每份旧质量代表现在的 1.6 份，乙只代表 0.4 份。两摞调整后和当前那条完全重合。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="old-mass-3" title="3 / 4　硬把两个权重夹在区间里"><img src="assets/diagrams/old-mass-3.svg" width="480" height="400" alt="甲乙的权重改为一点二和零点八，调整后的质量为六成和四成。" /></figure>
<p><strong>直接截权重有代价</strong>平均奖励只剩 0.6。这次两项碰巧仍加到 1，也没有恢复正确期望。下一节的裁剪还要比较两条分支。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="old-mass-4" title="4 / 4　旧策略从不答乙"><img src="assets/diagrams/old-mass-4.svg" width="480" height="400" alt="旧分布只有甲；按有限比率只恢复甲的八成，缺少乙的两成质量。" /></figure>
<p><strong>缺一摞时，权重造不出它</strong>如果改问「乙有多常见」，旧纸永远给零，真实答案却是 0.2。不能靠给甲加权找出从没机会被抽到的乙。</p>
</div>
</div>
</form>

这叫**重要性采样**（IS）。对每个有新概率的回答，旧策略也要有机会抽到它。满足这个覆盖条件，且用真实行为概率作分母，才能写

$$
\rho(y)=\frac{p_\theta(y\mid x)}{\mu(y\mid x)},\qquad
\mathbb E_p f=\mathbb E_\mu[\rho f].
$$

把右边展开，逐项消掉 $\mu$ 就是证明。有限几张旧纸的结果仍然会波动，稀有回答突然变常见时，权重还可能很大。若只是在这批样本中碰巧没见乙，不一定是缺支持；若采样规则把乙截掉了，才是概率真的为零。

<details><summary>为什么记录了原始模型的概率，仍可能用错分母？</summary>

温度会改变相对概率，top-$p$ 等截断还会把一些候选移出可选集合，再给其余候选重新归一。真正执行的模板、采样器、最大长度和终止方式一起决定 $\mu$。只记没有经过这些操作的原始 softmax，不一定等于真实行为概率。参考模型也不能替它签名。

若 $f=f_\theta$ 也随参数变，且 $\mu$ 对本步固定，求导为

$$
\nabla\mathbb E_\mu[\rho f_\theta]
=\mathbb E_\mu[\rho(f_\theta s_y+\nabla f_\theta)].
$$

先定目标，再决定截断哪条梯度；不能把所有乘在概率比旁边的量一律当常数。[L15 67:46–69:02：为什么想复用样本](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p53)

</details>

### 第一格更爱写「西门」，整条甲就更常见吗？

现在打开短答，看「西门」后是否马上停。允许「西门」之后继续解释，所以除了甲还有其他路径。旧模型到「西门」和接着停的条件概率都是 0.5。新模型更爱先说「西门」，概率升到 0.8，却只有 0.25 的机会马上停。

<form class="rag-reel" id="prefix-product" tabindex="-1" aria-labelledby="prefix-product-title">
<div class="rag-toolbar">
<strong id="prefix-product-title">先走到西门，再停下来：两道门谁在变窄？</strong>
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
<figure class="diagram" id="prefix-product-full" title="两次条件选择合成一条路径"><img src="assets/diagrams/prefix-product.svg" width="480" height="400" alt="旧策略到西门的质量是零点五，停后剩零点二五；新策略到西门的质量是零点八，停后剩零点二。" /></figure>
<p><strong>只沿实色的窄带往下看</strong>每一行左端对齐，宽度按所有起始机会计算。第二道门的通行率只针对已经到了第一道门的人。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prefix-product-1" title="1 / 4　旧模型先过第一道门"><img src="assets/diagrams/prefix-product-1.svg" width="480" height="400" alt="旧策略从整条质量中留下到达西门的一半。" /></figure>
<p><strong>题目相同，先写西门</strong>一半的路径从「西门」开始。灰色部分已经从甲这条路径分开，后面不再回来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prefix-product-2" title="2 / 4　再让一半停下"><img src="assets/diagrams/prefix-product-2.svg" width="480" height="400" alt="从旧策略西门的一半再留一半，整条甲剩四分之一。" /></figure>
<p><strong>旧甲是 0.25</strong>这一步的一半是条件概率。先到那里，再选停，两个 0.5 要相乘。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prefix-product-3" title="3 / 4　新模型放宽第一道门"><img src="assets/diagrams/prefix-product-3.svg" width="480" height="400" alt="当前到西门的宽度扩大为八成，是旧宽度的一点六倍。" /></figure>
<p><strong>第一格的比是 1.6</strong>光看第一格，甲似乎变多了。可现在第二道门前站着的路径也比旧策略多，前缀的分布已经变了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prefix-product-4" title="4 / 4　第二道门只留四分之一"><img src="assets/diagrams/prefix-product-4.svg" width="480" height="400" alt="当前从八成中只留下四分之一，整条甲剩两成；两成除以原来的四分之一为零点八。" /></figure>
<p><strong>整条反而缩到 0.8 倍</strong>条件比是 0.25 除以 0.5，得到 0.5。整条比要乘上第一道门的 1.6。只用末格的 0.5 也不对。</p>
</div>
</div>
</form>

同一条已生成的路径上，完整回答的概率比是各个条件比的**乘积**。本例为 $1.6\times0.5=0.8$。若先平均两格的对数比再取指数，得到的是几何平均 $\sqrt{0.8}\approx0.8944$，也不是 0.8。

<details><summary>为什么常见的逐词比不能当整条回答的精确校正？</summary>

$$
\rho_t=\frac{p_\theta(y_t\mid h_t)}{\mu(y_t\mid h_t)},\qquad
\rho_{\rm seq}=\prod_{t=1}^{T}\rho_t.
$$

完整比把整条轨迹从旧分布重新加权到新分布，长序列的乘积却可能有很大方差。单独一个 $\rho_t$ 只修正**给定这段前缀**时当前动作的分布，前缀还是旧的。比如只把旧甲的 0.25 乘末格的 0.5，得到 0.125，不是新甲的 0.2。逐词做局部更新有实际用途，但不能称为整条轨迹的精确换算。[L16 资料：两次裁剪和先相乘的区别](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)

</details>

## 7. 裁剪只挡住一边，为什么负优势要反过来看？

如果甲比预期好，我们想让它更常见。可继续提高到某个程度，就不给这张旧纸更多功劳。若乙比预期差呢？**让它变少**才是有利方向；如果它反而变多，不能借裁剪把这次恶化藏起来。

给定优势 $A$，先算原比率乘优势，再把比率夹在 0.8 到 1.2 之间乘同一优势。近端策略优化（PPO）的这个代理要在两者中取**较小**的，再尽量把它做大。先猜 $A=-1$、比率为 1.6 时，是取 −1.2，还是 −1.6？

<form class="rag-reel" id="clip-sides" tabindex="-1" aria-labelledby="clip-sides-title">
<div class="rag-toolbar">
<strong id="clip-sides-title">同样越过虚线，什么时候还要继续扣分？</strong>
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
<figure class="diagram" id="clip-sides-full" title="两条折线的平段在相反两边"><img src="assets/diagrams/clip-sides.svg" width="480" height="400" alt="正优势时比率超过一点二收益变平；负优势时比率低于零点八收益变平。另一侧保留原斜率。" /></figure>
<p><strong>沿横轴找实际比率</strong>实线画最终取小的结果。上图优势为正，下图为负。竖虚线是 0.8 和 1.2，圆点仍画在实际比率上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="clip-sides-1" title="1 / 4　好回答已经多了六成"><img src="assets/diagrams/clip-sides-1.svg" width="480" height="400" alt="正优势一点六处，未裁是正一点六，取小后只有正一点二。" /></figure>
<p><strong>上图右边变平</strong>甲更常出现，已经走过有利方向的边界。原来可得 1.6，夹过只得 1.2，取 1.2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="clip-sides-2" title="2 / 4　好回答只剩四成"><img src="assets/diagrams/clip-sides-2.svg" width="480" height="400" alt="正优势零点四处，原值零点四低于夹过的零点八，保留零点四。" /></figure>
<p><strong>坏方向没有保护</strong>同样是正优势，甲却变少了。取较小的 0.4，不会把它虚抬成 0.8。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="clip-sides-3" title="3 / 4　差回答只剩四成"><img src="assets/diagrams/clip-sides-3.svg" width="480" height="400" alt="负优势零点四处，原值负零点四，夹过为负零点八，取负零点八。" /></figure>
<p><strong>下图左边变平</strong>乙少出现是有利的。乘上负数以后，较小的是 −0.8。这边再少也不能继续增加这项收益。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="clip-sides-4" title="4 / 4　差回答反而多了六成"><img src="assets/diagrams/clip-sides-4.svg" width="480" height="400" alt="负优势一点六处，原值负一点六小于负一点二，保留负一点六。" /></figure>
<p><strong>恶化要照算</strong>答案是 −1.6。观察实际比率，圆点还在 1.6；裁剪没有把它搬回 1.2。</p>
</div>
</div>
</form>

<details><summary>把两段折线写出来，平段的梯度意味着什么？</summary>

设 $0<\epsilon<1$，$\bar\rho=\operatorname{clip}(\rho,1-\epsilon,1+\epsilon)$。最大化的局部项是

$$
\begin{aligned}
S(\rho,A)&=\min(\rho A,\bar\rho A)\\
&=\begin{cases}
A\min(\rho,1+\epsilon),&A\ge0,\\
A\max(\rho,1-\epsilon),&A<0.
\end{cases}
\end{aligned}
$$

在未饱和段，优势固定，梯度是 $A\rho\nabla\log p_\theta$；严格进入平段后，这条路径的梯度是零。折点要另外约定次梯度。其他位置、共享参数和正则项仍能移动概率。**裁剪不是把参数、比率或 KL 投影到某个硬区间。** [对照 L16 的裁剪算例](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=clip-sign)

</details>

### 采完马上更新，分子分母相等，能直接约掉吗？

把甲的概率先拨回 0.5。分母也是 0.5。想象只把分子朝 0.6 试推一下，再想象连分母也跟着走。两种写法在起点读数都是 1，可往旁边看一点就露出了差别。

<form class="rag-reel" id="ratio-slope" tabindex="-1" aria-labelledby="ratio-slope-title">
<div class="rag-toolbar">
<strong id="ratio-slope-title">都经过同一个点，哪一条线有斜率？</strong>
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
<figure class="diagram" id="ratio-slope-full" title="固定分母的斜线与同动分母的水平线"><img src="assets/diagrams/ratio-slope.svg" width="480" height="400" alt="横轴甲的当前概率，纵轴比率。固定旧概率零点五时斜率二，分母同动时斜率零，两线在零点五处相交。" /></figure>
<p><strong>在交点读出两个不同的方向</strong>这里横轴直接用概率，不是打分。看橙色斜线和灰色水平线，交点一样，切线却不一样。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ratio-slope-1" title="1 / 4　留下旧记录"><img src="assets/diagrams/ratio-slope-1.svg" width="480" height="400" alt="当前概率与旧概率都是零点五，初始点在零点五与一的交点。" /></figure>
<p><strong>先只标一个点</strong>只读数值没法判断这里能不能学习。还得问分母是生成时留下的常数，还是连着同一个可训练量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ratio-slope-2" title="2 / 4　只推分子"><img src="assets/diagrams/ratio-slope-2.svg" width="480" height="400" alt="固定旧概率零点五，当前调到零点六，比率沿斜线升到一点二。" /></figure>
<p><strong>正确的试推</strong>当前概率增加 0.1，原比率增加 0.2。图里只画原比率，暂时不应用上一张图的裁剪。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ratio-slope-3" title="3 / 4　让分母也跟着动"><img src="assets/diagrams/ratio-slope-3.svg" width="480" height="400" alt="再添水平线；当前和分母都到零点六，比率仍是一。" /></figure>
<p><strong>把两条线分开了</strong>若分母直接复用带梯度的分子，比率对任何正概率都等于 1。这样丢掉的是一整条求导路径。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ratio-slope-4" title="4 / 4　退回交点看斜率"><img src="assets/diagrams/ratio-slope-4.svg" width="480" height="400" alt="两个标记都回到零点五处，沿斜线和水平线各画一个方向箭头，分别为二和零。" /></figure>
<p><strong>数值相等，反传不同</strong>把横轴换成甲的打分，还得乘概率对打分的斜率 0.25。于是两条路径给出的导数分别是 0.5 和 0。</p>
</div>
</div>
</form>

原因是 $\mu$ 已经固定。对甲的原比率求导，在 $p=\mu$ 的那个点，$\nabla_\theta(p/\mu)=\nabla_\theta\log p$。写成 $p/\operatorname{sg}(p)$ 可以表达**当前点**的值与导数；写成 $p/p$ 只剩常数。复用旧样本时也不能每次都拿新的 $\operatorname{sg}(p)$ 顶替旧记录。[L16 16:04–17:11，接在同题比较之后](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p18) · [何时还在原点](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=ratio-one)

### 什么会让一批纸变旧？

把同一批纸分两次读，先累积梯度，最后才改一次参数，第二次读时模型还没变。如果中间先更新了一次参数，情况就不同了。**读了几个小批、做了几次更新、换了几次比较起点，是三个计数。**

<form class="rag-reel" id="policy-clocks" tabindex="-1" aria-labelledby="policy-clocks-title">
<div class="rag-toolbar">
<strong id="policy-clocks-title">再看同一批回答，哪一份概率应该留在原地？</strong>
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
<figure class="diagram" id="policy-clocks-full" title="一次采样，两次更新，再采下一批"><img src="assets/diagrams/policy-clocks.svg" width="480" height="400" alt="当前甲概率从零点五到零点六再到零点七；旧记录留在零点五直到下一批，参考先留在零点四，另行重设。" /></figure>
<p><strong>把三根针分别拨动</strong>横轴只看甲的概率。更新轨迹是为了看懂三份记录而自拟的，不是论文里的训练曲线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="policy-clocks-1" title="1 / 4　先留一份旧记录"><img src="assets/diagrams/policy-clocks-1.svg" width="480" height="400" alt="当前和行为在零点五重合，参考在零点四；下方两个微批都还没触发参数更新。" /></figure>
<p><strong>两次读取，一次也没改</strong>把两堆纸分别算完但只累积梯度，当前甲还是 0.5。即使新旧重合，比较起点也可在别处。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="policy-clocks-2" title="2 / 4　实际更新一次"><img src="assets/diagrams/policy-clocks-2.svg" width="480" height="400" alt="当前移到零点六，行为仍是零点五，参考仍是零点四。" /></figure>
<p><strong>第一批纸现在旧了</strong>拿剩下的旧记录再用，甲的原比率变成 1.2。判断新旧看实际更新，不看把数据切成了几份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="policy-clocks-3" title="3 / 4　再更新并重新采样"><img src="assets/diagrams/policy-clocks-3.svg" width="480" height="400" alt="当前先到零点七，接着行为针也移到零点七，参考针仍留在零点四。" /></figure>
<p><strong>下一批才有自己的分母</strong>对上一批的甲是 0.7 除以 0.5；对刚刚从新模型采出的一批则是 0.7 除以 0.7。两批不能混用同一条旧记录。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="policy-clocks-4" title="4 / 4　到约定的时刻再换起点"><img src="assets/diagrams/policy-clocks-4.svg" width="480" height="400" alt="参考也移到零点七，当前、行为、参考三针暂时对齐。" /></figure>
<p><strong>换参照改的是偏离代价</strong>这时三者碰巧相同。若不安排这次复制，参考仍是 0.4。无论选哪种，在一次反传里都不沿参考更新。</p>
</div>
</div>
</form>

两份原文给了两种具体安排，不要把上图的假设当成报告参数：

- **DeepSeekMath v3** 算法 1 第 3 行在外层迭代开始时复制参考，第 6 行在每轮抽样前复制 old，第 10–11 行允许在同一批上做多次策略更新。§4.2 的 7B 实验则是每题采 64 条，KL 系数 0.04，每次探索后只更新一次。算法输入里也有字母 $\mu$，那里数内循环次数，与这里记作 $\mu$ 的行为分布无关。[L16 资料：两层循环](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks)
- **DeepSeek-R1 v2** §2.1 描述 R1-Zero 时，KL 系数为 0.001。每题采 16 条，每个更新步有 32 题，即 512 条；一次生成 8,192 条，随机分成 16 个小批，每份用一遍。一个内部 epoch 并非只更新一次。每 **400 个更新步**才用最新策略替换参考，按完整轮换算是 25 轮生成。不是隔 400 步才采样，离线 DPO 也没有因此多出一条换参考的规则。[L16 资料：两个 16](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-batch)

## 8. 日志里的 KL 算对了，反传就一定对吗？

还是两种指路。当前 $p=(0.8,0.2)$，参考 $q=(0.5,0.5)$。先做一个极容易读反的动作：**谁写在 KL 左边，就按谁的概率抽，再取左除右的对数。** 所以 $K(p,q)$ 里甲有八成机会发言，$K(q,p)$ 里只有五成。

按当前抽到乙时，单项 $\log(0.2/0.5)\approx-0.9163$，可以是负的。若想让每张纸的读数都不小于零，另算 $u=q/p$，用 $k=u-\log u-1$。对数比和 $k$ 在一张纸上看着完全不同。它们平均起来会一样吗？

<form class="rag-reel" id="kl-weigh" tabindex="-1" aria-labelledby="kl-weigh-title">
<div class="rag-toolbar">
<strong id="kl-weigh-title">调换抽样机会，同样两个读数还代表同一个量吗？</strong>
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
<figure class="diagram" id="kl-weigh-full" title="四种平均放在同一把尺上"><img src="assets/diagrams/kl-weigh.svg" width="480" height="400" alt="当前对参考的 KL 约零点一九二七，反向约零点二二三一；非负读数按当前平均得到前者，按旧的五五开平均约零点三三九四。" /></figure>
<p><strong>先读抽样分布，再读单项</strong>最上两行各自交换了分布和对数比。后两行只移动抽样分界，甲乙各自的非负读数没有变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kl-weigh-1" title="1 / 4　左边放当前策略"><img src="assets/diagrams/kl-weigh-1.svg" width="480" height="400" alt="按八二开加权，对数比甲约正零点四七，乙约负零点九一六，平均零点一九二七。" /></figure>
<p><strong>先算当前相对参考</strong>乙把平均数往回拉了一截。KL 非负是对整个加权平均说的，不是说每张纸的对数比都非负。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kl-weigh-2" title="2 / 4　反过来算"><img src="assets/diagrams/kl-weigh-2.svg" width="480" height="400" alt="按五五开加权，同时反转对数比，平均零点二二三一。" /></figure>
<p><strong>不能只给前一个答案换号</strong>现在甲、乙各发言一半。对数比换了符号，发言机会也变了。因此结果仍为正，但已经不是原数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kl-weigh-3" title="3 / 4　改用逐张非负的读数"><img src="assets/diagrams/kl-weigh-3.svg" width="480" height="400" alt="甲的非负读数约零点零九五，乙约零点五八四；按八二开平均仍为零点一九二七。" /></figure>
<p><strong>回到当前的八二开</strong>换读数时给甲减了一些，给乙加了一些。按当前分布算恰好相抵，此时平均才回到第一行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kl-weigh-4" title="4 / 4　用旧纸简单平均"><img src="assets/diagrams/kl-weigh-4.svg" width="480" height="400" alt="非负读数不动，乙所占质量从两成扩大到五成，均值变成零点三三九四。" /></figure>
<p><strong>这一回既不是正向也不是反向</strong>旧策略刚好和参考一样是五五开。较大的乙被算得更重，结果成了 0.339356。逐张不为负救不了错误的权重。</p>
</div>
</div>
</form>

更精确地，$K(p,q)\approx0.192745$，$K(q,p)\approx0.223144$。非负读数分别约 **0.095004、0.583709**。DeepSeekMath 式（4）和 R1 v2 式（2）都采用了这种形状，写出的粒度不同。[L16 资料里的采样分界](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=kl-shift)

<details><summary>为什么成立要检查两边的支持？序列还多了什么条件？</summary>

$u>0$ 时 $\log u\le u-1$，所以 $k\ge0$，$u=1$ 时恰好为零。若两边有相同的正支持，

$$
\begin{aligned}
\mathbb E_p u&=\sum_{y:p(y)>0}q(y)=1,\\
\mathbb E_p k&=\mathbb E_p\log(p/q)+\mathbb E_p(u-1)=K(p,q).
\end{aligned}
$$

只有 $p$ 出现时 $q$ 也能出现，还不够。例如 $p=(1,0)$、$q=(1/2,1/2)$。此时 $K(p,q)=\log2$ 有限，可 $\mathbb E_p u=1/2$，$\mathbb E_p k=\log2-1/2$。反过来如果 $p$ 向 $q$ 为零的地方放正质量，KL 就发散了。截断采样会让支持条件变得真实而不是形式上的担心。

对完整回答，把对数比之和按当前前缀分组，得到链式分解。记 $p_t,q_t$ 是给定前缀的下一词分布，含相同的停止规则：

$$
K(p,q)=\mathbb E_{y\sim p}\!\left[\sum_{t=1}^{T(y)}K\big(p_t(\cdot\mid h_t),q_t(\cdot\mid h_t)\big)\right].
$$

当前缀改从旧策略抽，或先给每个回答再除以长度，算到的就不再自动是上式。即便每个前缀下都枚举整个词表，也没有改掉前缀的分布。[L15 资料：从一个词到整条回答](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=kl-chain)

</details>

### 两条曲线从同一点穿过，谁的斜率是 0.3？

上一张图的第三步已经按当前概率加权，再挑一个更隐蔽的差异。把甲的打分略微调高，先让**纸上读数**跟着变，纸的份额仍是八二开；再让**抽到纸的机会**也跟着变。前一种做法就像拿一批已经生成的回答，直接对 $k$ 反向传播。后一种才在问整个 KL 怎么变。

<form class="rag-reel" id="kl-motion" tabindex="-1" aria-labelledby="kl-motion-title">
<div class="rag-toolbar">
<strong id="kl-motion-title">读数变了，抽到它的机会也变了：哪一支漏算了？</strong>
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
<figure class="diagram" id="kl-motion-full" title="两笔斜率合成总体斜率"><img src="assets/diagrams/kl-motion.svg" width="480" height="400" alt="固定抽样权重时斜率正零点三；份额移动贡献负零点零七八二，相加得到正零点二二一八。" /></figure>
<p><strong>从 0.3 的右端退回一小截</strong>下面的橙色和蓝色箭头量的是对甲打分的导数，不是 KL 的值。上面的八二开是所有计算共同的出发点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kl-motion-1" title="1 / 4　先让纸上读数变化"><img src="assets/diagrams/kl-motion-1.svg" width="480" height="400" alt="固定八二开，甲读数的加权导数零点零六，乙为零点二四，两段加到零点三。" /></figure>
<p><strong>固定样本的直接反传</strong>甲贡献 0.06，乙贡献 0.24。加起来 0.3。到这里，先前抽出的样本只变了读数，权重没变。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kl-motion-2" title="2 / 4　再追踪机会从哪移到哪"><img src="assets/diagrams/kl-motion-2.svg" width="480" height="400" alt="画出一支由乙指向甲的箭头，单位打分下概率的局部变化率是甲加零点一六、乙减零点一六。" /></figure>
<p><strong>调高甲，更多机会交给甲</strong>甲的概率斜率是 0.8 × 0.2。乙少掉同样多。由于甲的读数较小，这次重新分配会把平均读数往下拉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kl-motion-3" title="3 / 4　把移动折成一笔负贡献"><img src="assets/diagrams/kl-motion-3.svg" width="480" height="400" alt="从零点三的端点向左退约零点零七八二，是零点一六乘两张纸读数之差。" /></figure>
<p><strong>少算的不是另一次取对数</strong>用 0.16 乘甲减乙的读数差，约为 −0.0782。这一项来自抽样权重变化，不来自读数本身的导数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kl-motion-4" title="4 / 4　读合成箭头"><img src="assets/diagrams/kl-motion-4.svg" width="480" height="400" alt="合成斜率从零到约零点二二一八，短于固定权重的零点三。" /></figure>
<p><strong>重合的是值，不是导数</strong>两种方法在起点都读 0.192745。若要求当前对参考的总体 KL 梯度，要保留回退那段；若只优化固定样本代理，就明确说是哪条曲线。</p>
</div>
</div>
</form>

<details><summary>逐项求导：为什么直接反传的期望碰巧像反向 KL？</summary>

固定 $q$，设 $a_y=\log(p_\theta(y)/q(y))$，$s_y=\nabla\log p_\theta(y)$。在公共正支持、可交换求和与求导时，$\mathbb E_p s_y=0$，故总体梯度是

$$
\nabla K(p_\theta,q)=\mathbb E_p[(a_y+1)s_y]=\mathbb E_p[a_y s_y].
$$

而一张已经固定的纸上，$\nabla k=(1-u)s_y$。在恰按当前分布抽样的点，把这些**只动读数**的导数取平均，得到

$$
\mathbb E_p[\nabla k]=\mathbb E_p[(1-u)s_y]=-\mathbb E_q s_y=\nabla_\theta K(q,p_\theta).
$$

这不表示 $k$ 的期望是反向 KL，也不适用于任意旧分布。把抽样权重的变化补回来才有

$$
\nabla\mathbb E_{p_\theta}k_\theta=\mathbb E_p[\nabla k+k s_y].
$$

本例对甲的 logit 求导，按甲乙顺序，两个 $u$ 为 0.625 与 2.5，两个 $s_y$ 为 0.2 与 −0.8。固定权重得 $0.8-0.5=0.3$；移动权重多出 $0.16(k_1-k_2)\approx-0.078193$。合起来是 $0.16\log 4\approx0.221807$，与直接对完整 KL 求导一致。

</details>

所以，**数值估计无偏、固定样本代理可以被优化、总体梯度估计无偏**是三件事。选用代理完全可以有实践理由，第一件事却不能替第三件事作证明。

## 9. 同题四答，不训练估值器，还能知道答得好不好吗？

这次不让另一个模型预测旅客会给几分。对同一个问题多答几次，把每条和同组其他回答比。这是**组相对策略优化**（GRPO）的出发点。它省掉单独的价值模型，不是省掉评分：仍要有人、规则或模型给每条反馈，也要花预算生成多条回答。

仍然只奖最短正确指路。固定最后一条是甲，另三条先拿到 0、0、1，接着换成 0、0、0。最后一条没变，给它的推动力还一样吗？

<form class="rag-reel" id="group-spread" tabindex="-1" aria-labelledby="group-spread-title">
<div class="rag-toolbar">
<strong id="group-spread-title">都拿一分，为什么一次是 1，另一次却是 1.732？</strong>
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
<figure class="diagram" id="group-spread-full" title="同一张甲在两组里的相对位置"><img src="assets/diagrams/group-spread.svg" width="480" height="400" alt="两条乙两条甲的优势为负一、负一、一、一；三条乙一条甲的末项变成根号三；同分组没有相对差异。" /></figure>
<p><strong>先看第四格，再看另外三格</strong>上面按奖励画，下面按减去均值再除组内波动画。横线是零。混合组为方便心算不加稳定项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="group-spread-1" title="1 / 4　两条乙、两条甲"><img src="assets/diagrams/group-spread-1.svg" width="480" height="400" alt="奖励零零一一，均值和总体标准差都是零点五，四根优势柱为负一、负一、正一、正一。" /></figure>
<p><strong>末项高出一个标准差</strong>两张甲都比均值高 0.5，除以 0.5，各得 1。两张乙正好相反。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="group-spread-2" title="2 / 4　只剩最后一条甲"><img src="assets/diagrams/group-spread-2.svg" width="480" height="400" alt="第三条改成乙，均值降到零点二五，前三条优势约负零点五七七，最后一条约正一点七三二。" /></figure>
<p><strong>甲现在是少数</strong>末项比均值高 0.75，标准差约 0.433。那张没换过的甲得到更大系数，三条较短的负柱合计恰好抵消它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="group-spread-3" title="3 / 4　四条乙都没得分"><img src="assets/diagrams/group-spread-3.svg" width="480" height="400" alt="最后一条也换成乙，所有奖励和中心化差额为零，加稳定项后四条优势归零。" /></figure>
<p><strong>均值和标准差都变成零</strong>原样硬除会遇到 0/0。若分母加正的小数，结果是四个零，不是四个巨大负数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="group-spread-4" title="4 / 4　四条甲全得分"><img src="assets/diagrams/group-spread-4.svg" width="480" height="400" alt="四根奖励柱一起升到一，均值也升到一，下面四条优势仍然是零。" /></figure>
<p><strong>同分不等于同一水平</strong>得分从全零变成全一，组内仍然没差别。这一批无法用相对奖励区分它们，独立的 KL 代价却可能仍有梯度。</p>
</div>
</div>
</form>

如果评分只看方向，甲乙都会得 1；即使答法不同，也会落入同分组。若判题只有对错，全错和全对都可能这样。反过来，**全错却有不同格式分**，就不一定同分。不要把「没有相对信号」说成「这道题再也不用练了」。[L16 13:09–16:04：为什么拿掉估值器](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p18) · [资料：评分器和估值器各做什么](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=critic-switch)

<details><summary>标准差到底除以几？稳定项放在哪里？</summary>

同一题抽 $G$ 条，记第 $i$ 条奖励为 $r_i$。本例采用总体标准差，非退化例先取 $\delta=0$；实际处理同分时用 $\delta>0$：

$$
\bar r=\frac1G\sum_i r_i,\qquad
s^2=\frac1G\sum_i(r_i-\bar r)^2,\qquad
A_i=\frac{r_i-\bar r}{s+\delta}.
$$

奖励 $(0,0,0,1)$ 的平方离差之和是 $3/4$，$s=\sqrt 3/4$。四个优势为 $(-1/\sqrt3,-1/\sqrt3,-1/\sqrt3,\sqrt3)$。若改用除以 $G-1$ 的样本标准差，就得到 $s=1/2$，最后一条只有 1.5。$G=1$ 时样本标准差本来就未定义，事后加一个小数也救不了它。

以总体标准差计，二值奖励中若成功比例为 $f$ 且 $0<f<1$，无稳定项时成功项是 $\sqrt{(1-f)/f}$，失败项是 $-\sqrt{f/(1-f)}$。这会改变不同组、不同题的相对权重，不只是让数字更好看。不能用这个化简式外推全对或全错。

DeepSeekMath §4.1.2 与 R1 v2 式（3）写 mean 和 std，不据此猜它们在零方差时用了哪个常数。课堂的具体示例在标准差**之后**加 $10^{-4}$，不是方差加完再开方。[L16 17:11–19:12，尤其 18:29–18:47](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p20)

</details>

### 均值里包含自己，有多大关系？

先不除标准差。三乙一甲，最后一张甲得 1。若跟全组均值比，它领先 0.75；若只跟另外三张比，它领先 1。再看任一张乙，拿走它自己以后，另外三张里仍有一张甲。它落后的幅度也变了。

<form class="rag-reel" id="group-own" tabindex="-1" aria-labelledby="group-own-title">
<div class="rag-toolbar">
<strong id="group-own-title">把正在打分的那张纸抽出来，差额怎样变？</strong>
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
<figure class="diagram" id="group-own-full" title="含自身与留一的差额"><img src="assets/diagrams/group-own.svg" width="480" height="400" alt="三乙一甲时，含自身的差额是三个负四分之一和一个正四分之三；留一后是三个负三分之一和一个正一。" /></figure>
<p><strong>用两条不同的比较线</strong>图中只做减法。下方先按三张乙合计、再按一张甲分开看。每次抽走一张，都要重新数分母。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="group-own-1" title="1 / 4　先保留全部四张"><img src="assets/diagrams/group-own-1.svg" width="480" height="400" alt="四张纸得零零零一，均值四分之一，甲差额正四分之三，乙差额各负四分之一。" /></figure>
<p><strong>共用一条比较线</strong>这条线看过甲的那一分，已被甲自己抬高。用它比较时，甲只领先四分之三。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="group-own-2" title="2 / 4　拿走甲，再评甲"><img src="assets/diagrams/group-own-2.svg" width="480" height="400" alt="甲从参与平均的集合中移出，三条乙合计零分，甲的差额增至一。" /></figure>
<p><strong>甲不再抬高自己的基线</strong>用三张乙作比较对象，基线落到零。单看甲，原来的差额只剩现在的四分之三。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="group-own-3" title="3 / 4　放回甲，改拿走一张乙"><img src="assets/diagrams/group-own-3.svg" width="480" height="400" alt="甲回到组内，第一张乙移出，余下三张均值三分之一，这张乙的差额为负三分之一。" /></figure>
<p><strong>乙也会把自己拉向均值</strong>拿走一张零分，余下的平均分反而上升。用这条线，乙落后三分之一。另两张乙同理。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="group-own-4" title="4 / 4　把四次比较拼回去"><img src="assets/diagrams/group-own-4.svg" width="480" height="400" alt="三条乙的差额合计负一，甲为正一；含自身对应负四分之三和正四分之三。" /></figure>
<p><strong>四张纸都缩了同一比例</strong>不除标准差时，含自身的每个差额都是留一的四分之三。上下两行总和都是零，不代表各自乘上斜率也相消。</p>
</div>
</div>
</form>

把甲的概率设为一半，乙也是一半。对甲打分的两个 score 分别是 $+0.5$ 和 $-0.5$。含自身时，三张乙的差额合计 $-0.75$，甲是 $+0.75$。差额平均是零，但分别乘各自的斜率后再平均，得到 **0.1875**；留一则是 **0.25**。前一种把每项缩小了四分之一。[L16 的留一对照](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=leave-out)

<details><summary>这是这四张纸的巧合，还是在期望下也成立？</summary>

同题独立同分布地从当前策略抽 $G>1$ 条，奖励只依赖各自回答，按完整回答求 score，先不做长度归约、裁剪或随机标准差缩放。记 $s_i=\nabla\log p_\theta(y_i\mid x)$，$g=\mathbb E[r_i s_i]$。其他回答的奖励与 $s_i$ 独立，而 $\mathbb E s_i=0$。只有自身那一项不能扔：

$$
\begin{aligned}
\mathbb E[(r_i-\bar r)s_i]
&=g-\frac1G\sum_j\mathbb E[r_j s_i]\\
&=(1-1/G)g.
\end{aligned}
$$

若改用留一均值 $b_{-i}=\sum_{j\ne i}r_j/(G-1)$，则 $\mathbb E[(r_i-b_{-i})s_i]=g$。事实上逐组就有 $r_i-\bar r=(1-1/G)(r_i-b_{-i})$。把组统计停止梯度，只是切断计算图，不会让样本在统计上独立。再除随机标准差，或让奖励看见其他回答，就得重查假设。

</details>

### 哪一格该为最后的失误负责？

从原来那句乙取四格，标为「东门施工｜走｜西门｜停」。假定第一次在第 2 格末给反馈，第二次在第 4 格末给反馈。第一段得到好评，后来又因没按要求简答被扣分。**第 3 格应该拿到已经发生过的那次好评吗？**

<form class="rag-reel" id="token-credit" tabindex="-1" aria-labelledby="token-credit-title">
<div class="rag-toolbar">
<strong id="token-credit-title">两笔反馈从哪一格往回传？</strong>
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
<figure class="diagram" id="token-credit-full" title="一次结果反馈和两次过程反馈"><img src="assets/diagrams/token-credit.svg" width="480" height="400" alt="四格结果优势各为正一；若第 2 和第 4 格末的标准化步骤分为正一与负一，前两格合计零，后两格各负一。" /></figure>
<p><strong>比较两种不同的评分办法</strong>用已归一化的分数演示。上路只看最终结果，下路追踪每一次打分能影响哪些动作。不是同一份分数重复使用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="token-credit-1" title="1 / 4　只在结尾给结果"><img src="assets/diagrams/token-credit-1.svg" width="480" height="400" alt="一次正一的结果反馈从第四格连到全部四个位置。" /></figure>
<p><strong>整条共享同一个优势</strong>假设评委只看解释是否清楚，乙这次得到正一的组内优势。每个有效动作都能收到它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="token-credit-2" title="2 / 4　改为只看第一笔步骤分"><img src="assets/diagrams/token-credit-2.svg" width="480" height="400" alt="第二格末的正一只向第一格和第二格展开，后两格暂时为空。" /></figure>
<p><strong>已经过去的奖不能再领</strong>换成过程监督，先记下第 2 格末的正一。第 3 格的动作发生在这笔反馈之后，不该领到它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="token-credit-3" title="3 / 4　再把末尾扣分往回铺"><img src="assets/diagrams/token-credit-3.svg" width="480" height="400" alt="第四格末的负一向四格展开，前两格同时有正负两笔，后两格只有负一。" /></figure>
<p><strong>最后一笔影响更远</strong>第 4 格末的扣分对四个位置都还没有过去。它会进入每个位置的后续总和，包括第 4 格自身。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="token-credit-4" title="4 / 4　沿列相加"><img src="assets/diagrams/token-credit-4.svg" width="480" height="400" alt="第一二格正负抵消为零，第三四格各剩负一。" /></figure>
<p><strong>步骤分改变了信用分配</strong>结果是 0、0、−1、−1，而不是把最后一笔 −1 复制四次。把标记位置挪一格，受影响的范围也会变。</p>
</div>
</div>
</form>

DeepSeekMath §4.1.2 的结果监督把整条的组内优势赋给每个有效词元；§4.1.3 的过程监督先对同题组中各步奖励做标准化，再把结束位置**不早于当前格**的各笔加起来。[L16 资料：分步反馈](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=step-returns)

**什么时候给分**和**谁来给分**也不同。R1 v2 §2.2 式（4）描述 R1-Zero 的规则奖励：准确性与格式两项等权相加。报告解释了在这些推理任务中不用神经奖励模型的考虑，包括钻评分漏洞和重训成本。规则也会受解析、测试覆盖、超时、等价答案和选题影响。它不是无噪声的裁判，更不是 A5 的通用奖励公式。[L16 28:36–30:00 的两路反馈](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p28) · [R1 资料：相加可能打平](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-rule)

## 10. 两条回答各投一票，还是六个词各投一票？

把甲乙各留一条。短答甲有 2 个有效词元，长答乙有 4 个。为了单看分母，假定甲每格的局部贡献都是 $+1$，乙每格都是 $-1$。这些是**已经算好的局部项**，不是原始奖励，也不是训练成绩。怎么只换一次除法，合计就会从零变成负数？

<form class="rag-reel" id="mean-weights" tabindex="-1" aria-labelledby="mean-weights-title">
<div class="rag-toolbar">
<strong id="mean-weights-title">让六格先后按三种办法分票</strong>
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
<figure class="diagram" id="mean-weights-full" title="同一对回答的三个平均数"><img src="assets/reduction-contract.svg" width="480" height="400" alt="甲两格各加一，乙四格各减一；每条等权得到零，全批六格等权为负三分之一，固定四格再平均为负四分之一。" /></figure>
<p><strong>每个色块的宽度就是一格的权重</strong>看竖线左右能抵消多少。固定分母时，有些额度根本没有被使用，不把它补给短答。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mean-weights-1" title="1 / 4　只摆出六个有效项"><img src="assets/diagrams/mean-weights-1.svg" width="480" height="400" alt="甲有两个正一，乙有四个负一，行和分别为二和负四。" /></figure>
<p><strong>先不除</strong>提示与填充不在六格里。两条回答在这个小批次里各出现一次，局部项之和为负二。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mean-weights-2" title="2 / 4　每条先平均"><img src="assets/diagrams/mean-weights-2.svg" width="480" height="400" alt="甲的两格各占四分之一，乙的四格各占八分之一；两边合计各一半。" /></figure>
<p><strong>每条回答各有半票</strong>甲先除以 2，乙先除以 4，再把两个均值各乘一半。两侧一样长，最后是 0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mean-weights-3" title="3 / 4　把六格放进同一个分母"><img src="assets/diagrams/mean-weights-3.svg" width="480" height="400" alt="六格各占六分之一，甲合计三分之一，乙合计三分之二。" /></figure>
<p><strong>长答拿到两倍份额</strong>现在每格同样重，四格的乙比两格的甲多拿了三分之一。带上符号，总和是 −1/3。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mean-weights-4" title="4 / 4　约定每条都按四格算"><img src="assets/diagrams/mean-weights-4.svg" width="480" height="400" alt="每格占八分之一，甲合计四分之一，乙合计二分之一，留下四分之一未使用。" /></figure>
<p><strong>未用足的额度不重分</strong>甲只有 2 格，仍除以固定的 4。最后再按两条平均，得到 −1/4。不是给甲补两个要预测的填充词。</p>
</div>
</div>
</form>

换分母有两种不同的后果。逐条平均把甲乙的总权重拉平；全批按词和固定分母在**这一个固定批次**中，格与格的比重相同，只差整体倍率。换到总长度不同的下一批，倍率又会变。别笼统说三种归约必然给出三个不同的梯度方向。[L16 21:48–23:34 的两处分母](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p23) · [资料：每条内外的平均](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-average)

<details><summary>用遮罩写出三种归约，顺便解决微批和组大小不同的问题</summary>

$m_{it}$ 是第 $i$ 条在目标位置 $t$ 的 0/1 遮罩，$T_i=\sum_t m_{it}>0$。令 $V_i=\sum_t m_{it}v_{it}$，$N$ 是回答数，$M$ 是约定的正常数，不随这条回答改变：

$$
\begin{aligned}
R_{\rm seq}&=\frac1N\sum_i\frac{V_i}{T_i},\\
R_{\rm tok}&=\frac{\sum_i V_i}{\sum_i T_i},\\
R_{\rm const}&=\frac1N\sum_i\frac{V_i}{M}.
\end{aligned}
$$

代入 $V=(2,-4)$、$T=(2,4)$、$N=2$、$M=4$。得到 $(2/2-4/4)/2=0$、$(2-4)/6=-1/3$ 和 $(2/4-4/4)/2=-1/4$。空回答若连有效结束格也没有，就不能直接除以零，需要明确是否排除及如何重算分母。

若甲和乙分别放进两个微批，直接平均两个微批的 token 均值是 0。想还原全批 token 均值，要按有效格数给两个微批 $2/6$ 和 $4/6$ 的权重。类似地，两道题若分别留 2 条、4 条回答，先按题平均各占一半，摊平则占 $1/3$ 和 $2/3$。**题目、回答、词元**是三层独立的权重选择。

</details>

### 多写两格，惩罚自动变轻吗？

先只看一条负优势回答。若只有某个位置对一个参数的局部导数是 −1，其余都是零，逐条平均时把长度从 2 增到 4，这个参数收到的量确实从 −1/2 变成 −1/4。但若**每个位置**都贡献 −1，整条均值两次都是 −1。正优势也会遇到单格稀释。长度还会改变生成哪些动作、何时停止、拿到什么反馈，不能从一个分母推出模型必然越写越长或越短。

[L16 23:34–25:56：把错答长度拆出来](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=p24) · [38:18–40:02：正优势的反问](#/c/stanford-cs336-2026/lec/lec16?v=draft&section=length-qa) · [练习：给不同长度的四条重新分票](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=length-weights)

## 11. 把各步合起来：目标是零，模型为什么还会动？

最后只剩一题两张纸，甲乙各一张。**暂时把一整句当成一个动作**，不再拆词。采样和参考都是五五开，甲得 1、乙得 0。总体标准差是 0.5，优势为 $+1,-1$。约定裁剪宽度 0.2、KL 单价 0.1。预测两次：刚采完，平均优势是零，梯度呢？如果在同一批纸上继续试，把甲的概率拨到 0.8，已经进入两个平段，梯度又会怎样？

<form class="rag-reel" id="one-update" tabindex="-1" aria-labelledby="one-update-title">
<div class="rag-toolbar">
<strong id="one-update-title">一题两答：从零收益到两边都裁住</strong>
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
<figure class="diagram" id="one-update-full" title="起点和试推点的值与导数"><img src="assets/diagrams/one-update.svg" width="480" height="400" alt="五五开时平均任务项为零但导数为零点五；试推到八二开时两个任务项都在平段，仍有负零点零六三七五的正则导数。" /></figure>
<p><strong>把数值和斜率分两排看</strong>每格横向从零出发，右正左负。第一排量这批纸的平均代理值，第二排量它对甲打分的导数。不是两次训练结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-update-1" title="1 / 4　先算初始代理值"><img src="assets/diagrams/one-update-1.svg" width="480" height="400" alt="甲的任务项正一、乙负一，各占一半，值的两段正负抵消。" /></figure>
<p><strong>两张纸互相抵消了</strong>新旧概率相等，两个比率都是 1。参考也相同，两张纸的偏移代价为零。因此这一刻代理值是 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-update-2" title="2 / 4　再看起点的导数"><img src="assets/diagrams/one-update-2.svg" width="480" height="400" alt="两张纸的导数各为正零点五，平均后各贡献正零点二五，共正零点五。" /></figure>
<p><strong>负优势乘负斜率</strong>甲是 1 乘 0.5，乙是 −1 乘 −0.5。平均之后仍是正 0.5。原比值虽为 1，两条求导路径都在。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-update-3" title="3 / 4　试推到八二开，只看任务项"><img src="assets/diagrams/one-update-3.svg" width="480" height="400" alt="两条比率变成一点六和零点四；裁剪后各贡献正零点六和负零点四，净值正零点二，任务斜率为零。" /></figure>
<p><strong>两边都在有利的平段</strong>取小得到 1.2 和 −0.8，除以 2 后剩下 0.2。两条都严格越过了各自的饱和边界，任务部分的导数这次真是零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-update-4" title="4 / 4　把单独的偏离代价接回"><img src="assets/diagrams/one-update-4.svg" width="480" height="400" alt="从零点二扣掉约零点零三三九四，净值约零点一六六一；导数向左到负零点零六三七五。" /></figure>
<p><strong>旧纸的平均不能冒充新分布</strong>两张旧纸等权，非负读数平均是 0.339356。扣它的一成。任务项不动，固定样本上的正则项仍把甲往回拉。</p>
</div>
</div>
</form>

所以在这两个点，**值为零时有上推力，值为正时反而有回拉力**。这里画的是最大化代理的方向；若实现写成最小化负代理，导数还要反号。两个点是为辨认力的方向而指定的，不是一次更新真的跨过了三成概率。

<details><summary>把最后一帧的 −0.06375 算全，再换回逐词 GRPO</summary>

在 $P=0.8$ 处，固定样本对 $k$ 的导数是 $(1-u)s_y$。甲为 $(1-0.625)\times0.2=0.075$，乙为 $(1-2.5)\times(-0.8)=1.2$。**手里的甲和乙各占一半**，不是按新策略的八二开：

$$
\begin{aligned}
\widehat J&=0.2-0.1\times0.339356\approx0.166064,\\
\partial_a\widehat J&=0-0.1(0.075+1.2)/2=-0.06375.
\end{aligned}
$$

把回答拆回有效词元，在同题的 $G$ 条旧回答上，仿照 DeepSeekMath v3 式（3）–（4）写一份可逐项检查的采样代理。用 $h_{it}$ 表示该条此位置的前缀：

$$
\begin{aligned}
\rho_{it}&=p_\theta(y_{it}\mid h_{it})/\mu(y_{it}\mid h_{it}),\\
u_{it}&=q(y_{it}\mid h_{it})/p_\theta(y_{it}\mid h_{it}),\\
k_{it}&=u_{it}-\log u_{it}-1,\\
v_{it}&=S(\rho_{it},\operatorname{sg}(A_{it}))-\beta k_{it},\\
\widehat J&=\frac1G\sum_i\frac1{T_i}\sum_t m_{it}v_{it}.
\end{aligned}
$$

结果监督时 $A_{it}=A_i$。奖励、均值、标准差、优势、行为与参考固定；当前概率在比率分子和 $u$ 的分母里都保留梯度。先在每条的有效位置上平均，再给本组每条相同权重。若直接把偏离代价并入打分后再做组内标准化，或另取全批词元均值，就不是上面的式子。

在 $p=\mu$ 且裁剪未活跃的点，固定旧样本的最大化梯度中，每个 score 前的局部系数为 $A_{it}+\beta(u_{it}-1)$，再乘相应归约权重。离开这个点，未裁的一支还带 $\rho_{it}$，平段的任务系数则为零。这正是为什么不能到处使用同一行简式。

</details>

**读原式时有两处容易走错。** DeepSeekMath 算法 1 第 11 行写的是「Equation 21」。但式（21）是附录 A.1.6 在 old 与 current 数值相同的简化条件下收集的**梯度系数**，不是完整损失。带裁剪和两层平均的目标在正文式（3），非负项在式（4）。式（2）介绍的 PPO 方案则把对数比惩罚放进奖励。R1 v2 §2.1 式（1）–（3）用的是**回答级记号**，不能靠这三行断定它逐词怎么做遮罩与归约，也不能用上图的单价替换论文设置。[Math 的两层循环与编号](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=two-clocks) · [两篇原式的粒度](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level)

## 12. 再问一次：应该更常答甲，还是乙？

若目标是重现那四张示范，甲占三份合适；若只奖最短正确指路，甲还有继续增长的理由；若按解释是否清楚的四张票学习，开头那份模型却该把乙相对甲往上推。**同一个提示、同一对文字，监督不同，合理的方向就会不同。**

| 做法 | 从哪里拿回答 | 什么决定本步方向 | 哪些量不沿这步反传 |
| --- | --- | --- | --- |
| SFT | 固定示范 | 提高示范的对数概率，分母决定权重 | 数据、遮罩 |
| BT | 同题偏好对 | 用票的预测误差调奖励分差，更新 $\phi$ | 标签，不是这步更新生成策略 |
| DPO | 离线偏好对 | 正负两个 score 共用 $\beta\sigma(-z)$ | 参考；重写局部代理时固定已求出的系数 |
| 策略梯度 | 当前策略的回答 | 外部奖励减合法基线，再乘 score | 奖励、策略这一路的基线 |
| PPO 型代理 | 行为策略抽出的旧回答 | 优势、当前与旧的比率、选中的分支 | 行为概率、优势 |
| GRPO 型代理 | 行为策略的同题多答 | 组内差额与尺度、裁剪、可选的偏移项 | 组统计、行为、参考 |

写成「系数乘对数概率的梯度」很方便，但系数的来历、样本分布和分母并不会因此相同。LoRA 或 QLoRA 限制哪些参数能收到这些力，不能修复遮罩错位、偏好偏差或抽样概率错误。[回看 ext11 的冻结与反传](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=back-route)

<details><summary>拿到一份新方法，先用八个问题把它说清楚</summary>

1. 要拟合示范、拟合票、最大化真实平均奖励，还是只提高一批旧回答的代理值？
2. 哪一版模型实际采样？温度、截断和停止规则改变了哪些概率？
3. 什么时候留 old，什么时候换参考？相等是数值巧合还是共用一条计算路径？
4. 哪些目标格要算损失？题目、结束、截断、工具返回、填充怎么处理？
5. 谁训练评分器或估值器？策略更新会不会沿奖励、基线、组统计或旧快照误传梯度？
6. KL 的左边是谁、样本是谁抽的？日志量和要反传的量是否相同？
7. 用整条概率比、逐词比还是几何平均比？是硬约束还是把一侧的收益截平？
8. 分母按题、回答、实际长度、固定长度还是全批有效词元？分成微批后权重是否保持？

最后还得独立评测。固定题目、每题候选数、推理词元预算、解析规则和模型选择过程。生成更多候选再挑成功者，不等于同一预算下单次回答变好。

</details>

## 13. 遮住答案，试着替另一位旅客判断

<details><summary>1．把两条 DPO 对数比都除以各自长度，只影响损失大小吗？</summary>

不一定。甲两倍、乙三倍时按整条乙领先，按两格和四格分别平均则甲领先。连间隔的正负都能翻过来。[再切一次两条带子](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=pair-length)

</details>

<details><summary>2．当前概率除以停止梯度的同一数，等于 1 就没有导数吗？</summary>

分母固定时在该点的导数是当前对数概率的梯度。分子分母共用同一条可求导路径才会相消。[看交点处的两条切线](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=ratio-slope)

</details>

<details><summary>3．为什么 SFT 的 KL 和带偏移代价的奖励目标把模型放在不同边？</summary>

SFT 用示范来平均，得到 $D_{\rm KL}(D_x\Vert p)$。后者让当前策略自己回答，扣的是 $D_{\rm KL}(p\Vert q)$。先说按谁抽，就知道谁在左边。

</details>

<details><summary>4．非负读数能从任意旧纸直接平均成当前 KL 吗？</summary>

不能。八二开和五五开给同一对读数的平均分别约为 0.192745、0.339356。还要检查支持；即使值算对了，固定纸张的反传也可能少算权重变化。[看漏掉的那一截](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=kl-motion)

</details>

<details><summary>5．四个人全指错了门，组内标准化会给四个负优势吗？</summary>

若只有对错奖励，四张纸同分，减完均值都是零。原式分母也为零；采用本例的正稳定项后，任务优势全为零。有其他奖励时先查总分是否真的相同。

</details>

<details><summary>6．组平均优势为零，还有更新吗？反过来，代理值大于零就会上推吗？</summary>

平均优势为零不代表它与不同 score 的乘积平均为零。起点任务导数为 0.5；试推到八二开，固定旧纸的代理值仍为正，导数却变成 −0.06375。[重做一题两答](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=one-update)

</details>

<details><summary>7．裁剪宽度 0.2，是否所有比率都得落在 0.8 到 1.2？</summary>

不保证。负优势、比率 1.6 时仍保留 −1.6。裁剪选的是代理收益的一支，没有把比率本身搬回去。[看折线哪边变平](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=clip-sides)

</details>

<details><summary>8．窗口内冻结，和 R1-Zero 每 400 步替换比较起点矛盾吗？</summary>

不矛盾。一次反向传播时不更新参考；窗口之间按计划复制最新策略，是另一件事。新一批回答由谁抽，也得另外记录。[再拨三根针](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=policy-clocks)

</details>

<details><summary>9．甲两格、乙四格，各放一个微批。直接平均两个均值，能还原全批词元均值吗？</summary>

通常不能。两个微批各占一半算出 0；按有效格数分配 $2/6$、$4/6$ 才得到 $-1/3$。若还改成每条固定除以 4，再按两条平均，就变成 $-1/4$。[换三个分母](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=mean-weights)

</details>

## 来源与延伸阅读

- 授课背景：Tatsunori Hashimoto，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 15 讲 [Mid/Post-Training](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=feedback-paths) 与第 16 讲 [Post-Training – RLVR](#/c/stanford-cs336-2026/lec/lec16?v=notes&section=group-score)。文中的时间来自对应译稿按英文字幕划分的讲述区间，不指示精确换页。本专题无独立课堂。
- Rafael Rafailov、Archit Sharma、Eric Mitchell、Stefano Ermon、Christopher D. Manning、Chelsea Finn，*Direct Preference Optimization: Your Language Model is Secretly a Reward Model*，[arXiv:2305.18290v3](https://arxiv.org/abs/2305.18290v3)，2024-07-29。§§3–4，页 3–5，式（1）–（7）与单对梯度；附录 A.1–A.2，页 15–16，最优分布与成对代入。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本页重新组织推导并增加自拟例题，不复制论文图；授权选译与精读见 [L15 课程资料](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=relative-odds)。
- Zhihong Shao 等，*DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models*，[arXiv:2402.03300v3](https://arxiv.org/abs/2402.03300v3)，2024-04-27。§§4.1–4.2，页 11–15，图 4、式（1）–（4）、算法 1；§5.2.1 开头与表 10，页 18–19；附录 A.1.1–A.1.6，页 28–30，尤其式（6）、（12）–（14）、（19）–（21）。精读见 [L16 课程资料](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=critic-switch)。
- DeepSeek-AI 等，*DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning*，[arXiv:2501.12948v2](https://arxiv.org/abs/2501.12948v2)，2026-01-04，86 页版。§§2.1–2.2，页 2–4，式（1）–（4）、R1-Zero 的采样与参考更新、图 1 的步数定义。精读见 [L16 课程资料](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=zero-batch)。
- 上述阅读范围为编者安排，不是新增的官方必读要求。两篇 DeepSeek 论文的 [arXiv 非独占分发条款](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)不授权公开全文翻译，模型或软件许可不能代替论文许可。本页为独立讲解；指路题、评分、概率、梯度反例和全部图形均为教学构造，不是作者实测或作业答案。
