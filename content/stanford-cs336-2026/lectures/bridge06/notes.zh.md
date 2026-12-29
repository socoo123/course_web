---
source: Stanford CS336 Spring 2026 · A1 Basics v26.0.3；PyTorch 2.9 文档
license: 编者自拟短句、概率、分步图与微例。作业文档、软件及各自许可见页底。
status: L03 前的编者先修。示例是手算和独立 CPU 机制实验，不是作业实现、训练结果或模型测评。
---

# 自回归模型训练闭环：猜错了，下一格喂什么？

给出「春」，让模型续写「春雨落」。它把一半概率给了「风」，只给「雨」四分之一。**下一次该给它看「春风」，还是「春雨」？**

如果在给原文打分，答案是「春雨」。如果让它自己写，而且刚才选了「风」，答案就是「春风」。先弄清这个分岔，才知道训练时哪些字要挡住，验证时该数哪几题，续写时该读哪一格。

## 1. 先配对，再把答案挡住

把短句写成五格 `始 春 雨 落 终`。一格当作一个词元（token），「始」给第一题一个起点，「终」表示结束。这是便于手算的切法，不假设真正的分词器按单字切，也不要求给作业新增特殊符号。**位置从 0 开始数。**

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

<form class="rag-reel" id="next-slip" tabindex="-1" aria-labelledby="next-slip-title">
<div class="rag-toolbar">
<strong id="next-slip-title">「春」能读自己，那它该猜谁？</strong>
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
<figure class="diagram" id="next-slip-full" title="一行只回答一个问题"><img src="assets/diagrams/next-slip.svg" width="464" height="414" alt="四行分别用始、始春、始春雨、始春雨落预测春、雨、落、终。" /></figure>
<p><strong>先用手遮住右边</strong>每行蓝格是可以读的真实前缀，绿格是待预测的下一项。若把最右边的答案也放进蓝格里，会发生什么？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="next-slip-1" title="1 / 4　先试一次原样照抄"><img src="assets/diagrams/next-slip-1.svg" width="464" height="414" alt="输入和错误目标都是始春雨落。每一列都可以直接复制自己的输入。" /></figure>
<p><strong>挡住右边仍然能抄</strong>输入和目标都截掉了尾巴。第二列上面写春，下面也要答春。就算只读自己，这道题也太容易了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="next-slip-2" title="2 / 4　让下一格成为目标"><img src="assets/diagrams/next-slip-2.svg" width="464" height="414" alt="输入取始春雨落，目标取春雨落终。斜线把右邻的值放到本列下方，结尾只作目标。" /></figure>
<p><strong>最后的「终」也用上了</strong>目标从原串的第二项开始。把每个后继和它前面那一格配成对，四个输入仍然各答一题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="next-slip-3" title="3 / 4　把读题范围停在春"><img src="assets/diagrams/next-slip-3.svg" width="464" height="414" alt="第二列用始和春预测雨。雨在输入的第三列，当前不能读。" /></figure>
<p><strong>第二列可以读到哪里？</strong>目标纸条写着雨，只供计分。输入里也有雨，但在右边，不能让这一列提前看到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="next-slip-4" title="4 / 4　把四份前缀同时摊开"><img src="assets/diagrams/next-slip-4.svg" width="464" height="414" alt="四行各比上一行多读一格；每一行都以自己的右邻为目标。" /></figure>
<p><strong>下一行接的是真实的雨</strong>即便模型刚才更想填风，下一行仍用原文的雨去猜落。四行都已备好，不用等它先猜完一行。</p>
</div>
</div>
</form>

这次错开一格叫 **shift**。从同一条原串里，输入去掉最后一格，目标去掉第一格。对齐以后，模型在本列读到的是现在，计分时对照的是**下一格**。无需再把内部表示挪一遍。若调用的接口已经替你错开，手工再错一次就会跨过真正的后继。

| 位置 | 当前输入 | 可以读取的前缀 | 计分时对照 |
| --- | --- | --- | --- |
| 0 | 始 | 始 | 春 |
| 1 | 春 | 始 春 | 雨 |
| 2 | 雨 | 始 春 雨 | 落 |
| 3 | 落 | 始 春 雨 落 | 终 |

即使上一题猜错，下一题仍按**真实历史**出题，这叫 **teacher forcing**。四行的输入在开始之前就都知道，所以一次前向可以并行算出四行预测。并行不表示各行相互独立：猜「落」的那一行比猜「雨」的那一行多读了一个真实词元。

如果只有 `春 雨 落`，不另给起点，就只能出「春猜雨、春雨猜落」两道题。想给「春」本身打分，需要为它另定起始上下文，不能只改分母。

<details>
<summary>对照张量：哪个轴错开，哪个轴选答案？</summary>

原串长 $T+1$，记作 $z_0,\ldots,z_T$。把 $z_t$ 放在输入第 $t$ 格，把 $z_{t+1}$ 放在目标第 $t$ 格，其中 $0\le t<T$。这里 $T=4$。有 $B$ 条样本、词表里有 $V$ 个候选时：

- 输入和目标都是形状 `[B, T]` 的整数编号表。错开的是**时间轴**。
- 这里把模型交给损失函数的浮点分数叫 **logits**，形状 `[B, T, V]`。固定样本和位置后，还有一整排候选分数。沿词表轴做 softmax 才得到概率。
- 例如从 `始 春` 预测 `雨`，要在第 1 号位置的那排概率里取出「雨」的概率，不是取第 2 号位置，更不是把词表里的分数平均。

A1 §3 从概率分布描述任务，§4.1 和 §6 说明如何使用 logits。词表放在哪个轴要看接口，例如 PyTorch 的 `CrossEntropyLoss` 多维批输入约定类别轴在第 1 号维，不能把 `[B, T, V]` 不加区分地交进去。此处只是读接口，作业要求自行实现的部分仍以原说明为准。

</details>

## 2. 目标错开了，未来还会漏进来吗？

会。「春」要猜的「雨」就放在整张输入表的右边。若允许这一格看右边，答案一样可以传回来。**因果限制**规定：只能读取当前位置和它左边的输入。「春」能读自己，并不等于它能读到答案。

试一个比检查三角形更直接的办法：**只改未来，不改前缀**。把 `始 春 雨 落` 换成 `始 春 雪 落`。站在「春」那里，两次应该得到同一排预测。先用四个数模拟一条读取路径，看哪个地方会露馅。

<form class="rag-reel" id="future-test" tabindex="-1" aria-labelledby="future-test-title">
<div class="rag-toolbar">
<strong id="future-test-title">只把后面的「雨」换成「雪」</strong>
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
<figure class="diagram" id="future-test-full" title="前面的结果该动吗？"><img src="assets/diagrams/future-test.svg" width="464" height="414" alt="春处的前缀均值一直是 1；错误地取全句均值，雨换成雪时就从 3 变为 4。" /></figure>
<p><strong>用同一把尺比两次</strong>每条横线都是站在春这一格得到的读数。变的是它右边的一个字，哪种读法泄漏了未来？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="future-test-1" title="1 / 4　先只接通前两格"><img src="assets/diagrams/future-test-1.svg" width="464" height="414" alt="四个数为 0、2、4、6。分界线左边 0 和 2 接入，均值为 1。" /></figure>
<p><strong>把读数简化成平均</strong>给每个字一个数，只为看清信息从哪里来。分界线右边的两根柱子不参加计算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="future-test-2" title="2 / 4　把雨的 4 换成雪的 8"><img src="assets/diagrams/future-test-2.svg" width="464" height="414" alt="右边第三根柱从 4 长到 8，前两格仍是 0 和 2，输出仍为 1。" /></figure>
<p><strong>输入动了，结果没动</strong>现在问的还是春后面会是什么。只要没有从未来接线，后面的变化就不会改变这里的读数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="future-test-3" title="3 / 4　故意接通右半边"><img src="assets/diagrams/future-test-3.svg" width="464" height="414" alt="拿走分界线，把 8 和 6 也接入，平均为 4。" /></figure>
<p><strong>多接了两根线</strong>假设还有一条路先把整段取平均。0、2、8、6 一起算，右边的信息就进来了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="future-test-4" title="4 / 4　保持错误接线，换回雨"><img src="assets/diagrams/future-test-4.svg" width="464" height="414" alt="第三根柱缩回 4，四格均值从 4 降为 3，春处结果随未来改变。" /></figure>
<p><strong>这次抓到了泄漏</strong>仍用全句平均，只把雪换回雨。前缀一字未动，读数却从 4 变成 3。只检查答案对齐发现不了这条路。</p>
</div>
</div>
</form>

上例用平均值代替一条信息通路，不是说语言模型拿字的编号求平均。它提示了一个容易漏查的地方：即使每层注意力都挡住了未来，若另有一步沿整条时间轴求统计量，再送回每一格，泄漏仍然可能发生。

实际检查时固定参数、评估模式、位置和随机条件，只替换第 $k$ 格及其后的输入。对普通因果模型，应逐行比较所有 $t<k$ 的整排输出，在约定数值容差内保持一致；第 $k$ 格起允许改变。**不要比较改过答案的损失。** 即使预测分布相同，拿它给「雨」与「雪」打分，代价也可能不同。一组输入通过检查，不等于所有路径都已证明安全。

<details>
<summary>怎样读掩码矩阵？把允许与禁止写反会怎样？</summary>

行 $t$ 是提问的位置，列 $s$ 是被读的位置。用 1 记允许、0 记禁止，四行分别能读 1、2、3、4 格：

$$
\begin{bmatrix}
1&0&0&0\\
1&1&0&0\\
1&1&1&0\\
1&1&1&1
\end{bmatrix}.
$$

若把掩码**加到分数上**，数字含义又不一样：允许处加 0，禁止处加负无穷，让不许读的格子不参与归一化。A1 §3.4.4 的布尔掩码中 `True` 是允许；换 API 先查含义，不能照搬。

若把对角线也挡住，第一行没有可读的键，普通 softmax 的分母会是零。每个参与计算的有效查询要有合法的读法。无效填充行应排除或按具体算子约定处理，不能指望最后乘 0 修复已经出现的非数值。[看一次先分配、再遮挡的反例](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)。

</details>

## 3. 可以读，不一定要计分

现在把任务改成**给定提示，只评价续写**。甲给「春」，原文是「春雨落」；乙给「风」，原文只有「风」。把乙的短句在右边补齐，空位写「垫」。两行都占四个输入位置。先猜：应该除以 8、7，还是 4？

<form class="rag-reel" id="score-mask" tabindex="-1" aria-labelledby="score-mask-title">
<div class="rag-toolbar">
<strong id="score-mask-title">读过七格，只算四道题，少算了吗？</strong>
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
<figure class="diagram" id="score-mask-full" title="读过的格子与要计分的格子"><img src="assets/diagrams/score-mask.svg" width="464" height="414" alt="甲输入始春雨落，目标只计雨落终；乙输入始风终垫，目标只计终。蓝色输入共七格，绿色目标共四格。" /></figure>
<p><strong>两种标记要分开数</strong>蓝色是真实输入，绿色是要计分的目标。每个叉只取消这一道题，不表示上面那个字要从历史里消失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-mask-1" title="1 / 4　先给整句打分"><img src="assets/diagrams/score-mask-1.svg" width="464" height="414" alt="甲有四个真实输入和四个后继目标，四条箭头都计分。" /></figure>
<p><strong>从没有提示的情况开始</strong>先让模型从始猜到终。四个位置都给出了真实答案，可以收四笔代价。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-mask-2" title="2 / 4　改成给定春再续写"><img src="assets/diagrams/score-mask-2.svg" width="464" height="414" alt="去掉预测春这一题，输入的春仍用于预测雨。甲还剩雨、落、终三题。" /></figure>
<p><strong>提示仍是有用的输入</strong>春已经给了读者，就不考从始猜春。但始和春仍是下一题的上下文。不要把输入上的春一起删掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-mask-3" title="3 / 4　换一条短句"><img src="assets/diagrams/score-mask-3.svg" width="464" height="414" alt="乙的四个输入是始、风、终、垫。去掉提示风和两个填充目标，只计从风到终的一题。" /></figure>
<p><strong>输入有效，目标未必有效</strong>风也是提示。终是真实输入，但它后面的格子是填充，不出题。最后一个输入本身也是填充。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-mask-4" title="4 / 4　把两次计数放在一起"><img src="assets/diagrams/score-mask-4.svg" width="464" height="414" alt="两行占八个输入槽。甲读四计三，乙读三计一，合计读七计四。" /></figure>
<p><strong>数箭头，不数表格面积</strong>计分分母是三加一。即使硬件把八个槽都算过了，也不能因此分摊到八题上。</p>
</div>
</div>
</form>

区别在于两张表问的不是同一个问题：

- **可见性掩码**问「回答这一题时，可以读哪些输入？」要挡未来，排除填充键，还可能需要限制跨篇读取。
- **损失掩码**问「这道题要不要算进总分和题数？」已经给出的提示不计分，后续回答却需要读提示。一个输入本身是真字，也不保证它后面还有真实目标。

乙的「终」就是后一种情况：它作为「风」的后继被计分一次；轮到「终」自己当输入时，右边只有填充，不再出题。两行合计 **8 个输入槽、7 个真实输入、4 个计分目标**。给填充目标设忽略标记不会自动改变前向读取范围；反过来，挡住一个输入也不会自动取消一道题。

### 把两篇挤进一行，写个「终」就能隔开吗？

去掉填充，拼成 `始 春 雨 落 终 始 风 终`。现在有 8 个原始词元，可组成 7 对相邻输入和后继。甲的「终」在乙的开头左边。只要规则还是「能读左边」，乙就能读甲。

<form class="rag-reel" id="doc-fence" tabindex="-1" aria-labelledby="doc-fence-title">
<div class="rag-toolbar">
<strong id="doc-fence-title">拼在一起的两篇，写了「终」就隔开了吗？</strong>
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
<figure class="diagram" id="doc-fence-full" title="两篇各自读自己的前缀"><img src="assets/diagrams/doc-fence.svg" width="464" height="414" alt="点表示允许读取；左下十格打叉，后篇两行不再读前篇五格。最右只计雨、落、终、终四题。" /></figure>
<p><strong>先看方阵，再看最右一列</strong>每行是一个提问位置，上方是可供读取的输入。左下能不能读，和右侧要不要计分，是两条规则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="doc-fence-1" title="1 / 4　只加结束符和因果限制"><img src="assets/diagrams/doc-fence-1.svg" width="464" height="414" alt="后篇的始与风都能读前篇五格，左下共十个橙点。前篇的终还要预测后篇的始。" /></figure>
<p><strong>都在左边，仍然可读</strong>只挡未来时，前一篇在后一篇左边。两行各有五条跨篇连接，而且从终猜始也被算成一题。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="doc-fence-2" title="2 / 4　只取消跨篇那道题"><img src="assets/diagrams/doc-fence-2.svg" width="464" height="414" alt="最右第 5 行的点变成叉，七个目标减为六个。左下十个橙点不变。" /></figure>
<p><strong>删掉一题，没删掉十条路</strong>取消从甲的终猜乙的始。此时乙仍能利用甲的内容，光改计分规则没有隔离上下文。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="doc-fence-3" title="3 / 4　再关掉跨篇读取"><img src="assets/diagrams/doc-fence-3.svg" width="464" height="414" alt="左下十个点全部改为叉，乙只读自己的两格形成的小三角。两篇内部共六个目标。" /></figure>
<p><strong>现在各读各的</strong>让乙只读同一篇里不晚于自己的输入。乙的始只能读自己，风只能读本篇的始和风。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="doc-fence-4" title="4 / 4　最后免去两道提示题"><img src="assets/diagrams/doc-fence-4.svg" width="464" height="414" alt="最右两处从始猜提示的点改为叉，剩下雨、落、终、终。方阵仍分为两块。" /></figure>
<p><strong>和分开排版时对账</strong>沿用刚才的续写任务，不再考春和风。最后四道题与分成两行时相同，方阵却不能只靠这四个标记来规定。</p>
</div>
</div>
</form>

如果要求独立成篇，需要同时处理**跨界预测**与**跨界读取**。前者只有「甲的终猜乙的始」一道题；后者有乙的两个输入位置各看甲的五格，共 10 条可读连接。删掉那一道题，十条连接并不会消失。

这里要求的只是隔开内容、对齐计分集合。若要和分开运行的数值逐项对照，还要匹配位置编号等约定。允许连续跨篇也是一种建模选择，训练和验证必须讲清自己的口径。A1 §5.1 介绍的是从连续词元流中取固定长度片段，不必为凑齐长度加填充；不要把上面的提示免分、补齐或独立成篇当成它的额外要求。

## 4. 窗口装不下整句，哪里最容易错一格？

暂时换回**整句计分**，连「春」也考。每次只能放两个输入，需要从原串取三个连续词元，才能给两格都配上后继。每次右移一格，同一个位置可能考到两遍。这里约定每个原始目标只按第一次覆盖计分。

<form class="rag-reel" id="cut-pair" tabindex="-1" aria-labelledby="cut-pair-title">
<div class="rag-toolbar">
<strong id="cut-pair-title">窗口每次挪一格，哪几个目标被算了两次？</strong>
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
<figure class="diagram" id="cut-pair-full" title="按原串位置去重"><img src="assets/diagrams/cut-pair.svg" width="464" height="414" alt="三个窗口分别覆盖春雨、雨落、落终。划去重复出现的雨和落，同一原始位置只计一次。" /></figure>
<p><strong>先认原来的位置号</strong>这里单独试整句计分，不免提示题。窗口装两个输入，向右每次滑一格。若每个出现过的目标都计分，会多算谁？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cut-pair-1" title="1 / 4　从前三格构造两道题"><img src="assets/diagrams/cut-pair-1.svg" width="464" height="414" alt="位置 0 至 2 为始春雨，用始和春预测春和雨，两项都计。" /></figure>
<p><strong>要两道题，先拿三格</strong>把始、春做输入，春、雨当后继。两道题都第一次出现，全部计入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cut-pair-2" title="2 / 4　向右滑一格"><img src="assets/diagrams/cut-pair-2.svg" width="464" height="414" alt="位置 1 至 3 为春雨落，目标雨被重复覆盖，新增的目标是落。" /></figure>
<p><strong>重复的是同一个雨</strong>此处用春、雨作输入。雨在上一窗已经计过，按首次覆盖计分，这一窗只给落计分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cut-pair-3" title="3 / 4　再滑一格到句末"><img src="assets/diagrams/cut-pair-3.svg" width="464" height="414" alt="位置 2 至 4 为雨落终，输入是雨落，目标是落终。落重复，只给终计分。" /></figure>
<p><strong>让终排在输入外面</strong>最后一题给出雨、落，要求预测终。早先的始、春已不在窗口内，这和偷看未来是两回事。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cut-pair-4" title="4 / 4　把输入也截成最后两格"><img src="assets/diagrams/cut-pair-4.svg" width="464" height="414" alt="错误地将输入改成落终，目标仍是落终。最后一题直接看到结束符本身。" /></figure>
<p><strong>同样两列，题目变成抄写</strong>若误把原串末两格当输入，又保留末两格当目标，最后一列就能照抄终。缩短窗口不必然泄漏，错位才是问题。</p>
</div>
</div>
</form>

三窗的目标分别是 `春 雨`、`雨 落`、`落 终`。一共出现六次，去掉同一位置重复出现的「雨」和「落」，只计四次。**按位置去重，不按字面去重。** 不同位置恰好写了相同的字，仍然是不同的题。

最后一窗还有两种很不一样的错误：

- **历史变短。** 用 `雨 落` 猜「终」，没有偷看，但比用 `始 春 雨 落` 少看两格，条件概率可能不同。改变窗口或重复位置的选择规则，评价就可能改变。
- **答案泄漏。** 从原串直接截最后两格 `落 终` 作输入，目标却仍是 `落 终`。此时即便遮住未来，当前位置也已经拿到了答案。

划分训练与验证数据时，也要先确定独立的数据边界，再在各自内部切窗。若先造大量重叠窗口、再随机拆给训练和验证，验证目标可能早已在训练样本里出现。那是数据划分造成的泄漏，因果掩码管不到。

## 5. 怎样把长短不同的两句合成一个分数？

回到免提示的续写任务。假设模型给甲的「雨、落、终」分别分了 `1/4、1/2、1/2`，给乙的「终」只分了 `1/16`。**真正的后继得到的概率越小，这道题的代价越高。** 这里把概率每减半增加的代价画成一小块。

<form class="rag-reel" id="nll-count" tabindex="-1" aria-labelledby="nll-count-title">
<div class="rag-toolbar">
<strong id="nll-count-title">同样花了四份代价，两行就该各占一半吗？</strong>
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
<figure class="diagram" id="nll-count-full" title="把八小块摊给四道题"><img src="assets/diagrams/nll-count.svg" width="464" height="414" alt="甲的三题分别花 2、1、1 份，乙的一题花 4 份；总共 8 份除以 4 等于 2 份。每份为自然对数 ln 2。" /></figure>
<p><strong>谁最难猜？</strong>左边是真实目标和它得到的概率。概率每减半，右边多一块。乙只有一道题，却有和甲整行一样多的块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="nll-count-1" title="1 / 4　先数甲的三道题"><img src="assets/diagrams/nll-count-1.svg" width="464" height="414" alt="雨的概率是四分之一，落和终各为二分之一，三道题共 4 份。" /></figure>
<p><strong>先数概率减半几次</strong>从 1 降到四分之一要减半两次。后两题各减半一次，甲合计四份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="nll-count-2" title="2 / 4　加入乙的一道题"><img src="assets/diagrams/nll-count-2.svg" width="464" height="414" alt="乙的结束符概率为十六分之一，单独占四块。两行共八块。" /></figure>
<p><strong>别把两个终混为一题</strong>这次终跟在另一条前缀后面，概率只有十六分之一。它占四份，但仍然只是一道题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="nll-count-3" title="3 / 4　错误地把两行等权"><img src="assets/diagrams/nll-count-3.svg" width="464" height="414" alt="甲平均三分之四份，乙平均四份；两行等权会得到每题三分之八份。" /></figure>
<p><strong>短句的一题权重太大</strong>若先求行平均，再平分给两行，乙的一道题就占了一半。甲的每题却只分到六分之一的权重。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="nll-count-4" title="4 / 4　先合并，再除"><img src="assets/diagrams/nll-count-4.svg" width="464" height="414" alt="把八份代价排到一起，每两块括成一组，共四组。平均每题两份。" /></figure>
<p><strong>每个目标权重相同</strong>累加的是代价总和与目标个数。八除以四得到两份，也就是两倍 ln 2；取指数得到困惑度 4。</p>
</div>
</div>
</form>

甲三题一共 4 块，乙一题也花 4 块。四题共 8 块，平均每题 2 块。一块是自然对数 `ln 2`，所以平均负对数似然（NLL）约为 **1.3863**，困惑度（PPL）是 **4**。[为什么概率减半，代价就多一块？](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=surprise)

若先求两行均值，再把它们各算一半，乙那一道题就比甲的任一道题重三倍。要让每道题等权，**跨行、跨批都合并代价总和与实际题数，最后再除**。单批没有目标就不增加分子或分母；整套验证数据都没有计分目标，均值未定义，不是零。

<details>
<summary>复算一次 NLL、PPL，以及两种错误的分母</summary>

把计分位置的集合叫作 $\mathcal I$。$p_i$ 表示在该处真实前缀下，模型给真实后继的概率。这里使用等权的硬目标，没有类别权重或标签平滑。把整套数据的代价和题数记为 $S,N$：

$$
S=\sum_{i\in\mathcal I}-\ln p_i,\quad N=|\mathcal I|,\quad
L=S/N,\quad \mathrm{PPL}=\exp(L),\quad N>0.
$$

甲三题的代价是 $\ln 4+\ln 2+\ln 2=4\ln 2$，乙为 $\ln 16=4\ln 2$。所以 $L=8\ln 2/4=\ln 4$。也可以直接相乘：四个概率之积为 $1/256$，取倒数的四次方根仍是 4。

- 两行等权会得到 $(4/3+4)\ln 2/2=(8/3)\ln 2$，约 1.8484。
- 只把未计分项的代价置零，再错除以全部 8 个槽，会得到 $\ln 2$，困惑度虚降到 2。

当每行有效目标数完全一致时，等权平均各行均值才与按题数平均等价。若改用类别加权等其他目标，分母也应按该目标定义重算。`ignore_index` 是针对类别索引目标的规则，不适用于任意软标签。

</details>

## 6. 取了两次数据，为什么可能只更新一次？

把甲、乙当作依次拿到的两个小批次，叫**微批**。这里用它们说明训练计数，不把验证样本拿来调参。约定两次取样合成一个有效批次，期间保持同一版参数。第一只钟数数据读到哪里，第二只钟数成功完成的优化器更新。

<form class="rag-reel" id="update-ticks" tabindex="-1" aria-labelledby="update-ticks-title">
<div class="rag-toolbar">
<strong id="update-ticks-title">读完两个微批，参数已经改了两次吗？</strong>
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
<figure class="diagram" id="update-ticks-full" title="数据前进，更新可能停住"><img src="assets/diagrams/update-ticks.svg" width="464" height="414" alt="依次取甲乙两次，四个微批共 14 个真实输入、8 个目标。第一对完成更新，第二对因异常跳过，只有 1 次成功。" /></figure>
<p><strong>两只钟走得不一样快</strong>方格是输入，叉掉填充；圆点是目标。下面每一格能装一对微批。把同样的两行再读一遍，更新数一定翻倍吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="update-ticks-1" title="1 / 4　只取甲"><img src="assets/diagrams/update-ticks-1.svg" width="464" height="414" alt="甲贡献四个真实输入和三个目标。第一个有效批次只积累了一半微批，更新数是零。" /></figure>
<p><strong>取了一次，还没改参数</strong>先清掉上一批的梯度，再处理甲。甲的三道题贡献梯度，先留着，等乙到来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="update-ticks-2" title="2 / 4　再取乙"><img src="assets/diagrams/update-ticks-2.svg" width="464" height="414" alt="两个微批共八个槽位，七个真实输入，四个目标。下方显示已凑齐，但还没有更新。" /></figure>
<p><strong>凑齐不等于已经更新</strong>乙又贡献一道题。两次反向都针对同一版参数；别在乙开始前把甲的贡献清掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="update-ticks-3" title="3 / 4　完成一次更新"><img src="assets/diagrams/update-ticks-3.svg" width="464" height="414" alt="输入、目标计数不变，下方第一格成为一次已完成的参数更新。" /></figure>
<p><strong>这时更新钟才走一格</strong>按四题的共同分母合并，完成必要的检查和处理。参数和优化器状态推进一次，取样次数不变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="update-ticks-4" title="4 / 4　第二次尝试失败"><img src="assets/diagrams/update-ticks-4.svg" width="464" height="414" alt="再读甲、乙，实输入和计分目标翻倍；第二对的梯度非有限，跳过一次，更新数仍为一。" /></figure>
<p><strong>读过的数据不倒退</strong>假设第二对遇到非有限梯度，动态缩放器跳过优化器更新。数据确实读了两遍，但成功更新仍只有一次。</p>
</div>
</div>
</form>

处理甲、乙各一次，取样钟走了两格。两次前向和反向算的是**同一版参数**上的贡献。甲占三题，乙占一题；若已各自取过平均，合并时权重应为四分之三、四分之一，而不是各半。只有在整批汇合、检查并真正执行更新后，更新钟才走一格。

训练日志至少要让人能分清：**处理了几个微批、算过多少输入槽与真实词元、多少目标计分、完成多少次更新**。重复读也算一次处理，不等于又有一份新语料。学习率是按已读词元还是按成功更新推进，要事先规定；不能从一列叫 `step` 的数猜出来。

<details>
<summary>从清梯度到保存，中间有哪些状态不能混？</summary>

1. 确定本批的输入、后继和计分口径。清的是上一有效批次遗留的梯度，不是模型权重或优化器记忆。PyTorch 中梯度为 `None` 与梯度张量为全零也可能对应不同的更新行为。
2. 前向产生候选分数，以同一有效目标分母合并损失贡献。反向贡献可以累积；中途再清梯度，甲的贡献就丢了。[区分求导与更新](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-share)。
3. 若启用动态损失缩放，同一个有效批次内保持缩放因子一致。整批累积完成后再去缩放、检查，必要时裁剪。缩放器遇到非有限梯度可能跳过本次优化器更新，但取样已经发生。细节见[稳定计算与梯度诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)。
4. 成功更新时，参数与相应的优化器状态一起推进。按约定的时钟记录学习率、日志、评估与保存点。动量与调度机制另看[优化器与训练动态](#/c/stanford-cs336-2026/lec/ext02?v=notes)。

</details>

## 7. 验证仍然喂真字，那和训练区别在哪儿？

再看给「春」的那排预测。为了把三种用法放到一起比较，先假定它们拿到完全相同的分数。模型把「风」排第一，原文却是「雨」。这次按照哪条路线走？

<form class="rag-reel" id="teacher-fork" tabindex="-1" aria-labelledby="teacher-fork-title">
<div class="rag-toolbar">
<strong id="teacher-fork-title">模型最想选风，下一题却让它读雨？</strong>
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
<figure class="diagram" id="teacher-fork-full" title="真实历史和自己写的历史"><img src="assets/diagrams/teacher-fork.svg" width="464" height="414" alt="始春后，雨的概率为四分之一，风的概率为二分之一。按真值计分接雨，若自由选择风，后续问题改变。" /></figure>
<p><strong>先看分叉点</strong>两条路线都从始、春出发。看下一次读到的字：是在给原文打分，还是在写自己的新句子？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="teacher-fork-1" title="1 / 4　先读同一份预测"><img src="assets/diagrams/teacher-fork-1.svg" width="464" height="414" alt="模型给雨四分之一、给风二分之一、其余六项总共四分之一。" /></figure>
<p><strong>最高分不是真实后继</strong>原文是春雨落。模型却把最多的概率给了风。现在要把哪个字交给下一个位置？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="teacher-fork-2" title="2 / 4　训练读原文"><img src="assets/diagrams/teacher-fork-2.svg" width="464" height="414" alt="训练按雨计分，接着使用真实前缀始春雨猜落，代价参与梯度累积。" /></figure>
<p><strong>不等模型猜对才继续</strong>预测雨这一题产生代价。下一题读的仍是始、春、雨，梯度贡献随有效批次一起用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="teacher-fork-3" title="3 / 4　验证也读原文"><img src="assets/diagrams/teacher-fork-3.svg" width="464" height="414" alt="验证同样按雨计分，继而用真实前缀猜落，只记录代价，不推进参数。" /></figure>
<p><strong>把更新这一支断掉</strong>换成保留数据，仍然让模型回答真实的后继。评价的是它分给原文多少概率，不是生成样文是否逐字相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="teacher-fork-4" title="4 / 4　续写接自己的选择"><img src="assets/diagrams/teacher-fork-4.svg" width="464" height="414" alt="续写选择风后，下一轮读始春风，不再把原文的雨送回输入。" /></figure>
<p><strong>一旦写了风，就分道了</strong>若选概率最高的风，下一轮必须接着春风写。此时不能把给春雨之后算好的分数当作春风之后的分数。</p>
</div>
</div>
</form>

**训练**用真实前缀算代价，让它影响参数。**验证**在保留数据上也用真实前缀算代价，但不更新参数。**自由续写**则把模型选出的字接回去；写了「风」，就得重新问「春风」之后是什么，不能沿用「春雨」之后那排预测。

一段流畅的样文不能代替验证 NLL。比较验证成绩时要固定词表与分词器、数据划分、上下文长度、重叠窗口和边界计分方式。验证集可以用于选模型；反复根据测试集改超参数，测试集就不再是独立的最终检验。

### 切成评估模式，还会记录梯度吗？

把三个 1 送过一个丢弃层（Dropout），再乘 2。只为让现象完全确定，故意把训练时的丢弃概率设为 1。先预测：`eval()` 和 `no_grad()` 哪一个能把三个 0 变成三个 2？

<form class="rag-reel" id="eval-switch" tabindex="-1" aria-labelledby="eval-switch-title">
<div class="rag-toolbar">
<strong id="eval-switch-title">验证时关掉了什么？用三个 1 做实验</strong>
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
<figure class="diagram" id="eval-switch-full" title="两个开关，四种结果"><img src="assets/diagrams/eval-switch.svg" width="464" height="414" alt="丢弃概率为 1 时训练模式输出三个 0，评估模式乘 2 后输出三个 2。关闭梯度记录会移除新操作的反向路径。" /></figure>
<p><strong>看横行的值和竖列的箭头</strong>把丢弃概率故意设成 1，后面再乘 2。这样数值不靠运气，反向路径的有无也能单独看见。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="eval-switch-1" title="1 / 4　训练模式，记录梯度"><img src="assets/diagrams/eval-switch-1.svg" width="464" height="414" alt="三个 1 全被丢弃，乘 2 后仍是三个 0。右边有一条反向路径。" /></figure>
<p><strong>输出是零，仍有图</strong>乘 2 这一步仍被记录。反向路径存在不等于传回的梯度非零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="eval-switch-2" title="2 / 4　只切换到评估模式"><img src="assets/diagrams/eval-switch-2.svg" width="464" height="414" alt="评估模式不再随机丢弃。三个 1 乘 2，得到三个 2，反向路径仍在。" /></figure>
<p><strong>数值变了，求导没关</strong>评估模式下丢弃层原样放行。只调用 eval，后面的乘法仍能进入求导图。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="eval-switch-3" title="3 / 4　评估模式再关梯度"><img src="assets/diagrams/eval-switch-3.svg" width="464" height="414" alt="乘 2 后还是三个 2，右侧不再有反向箭头。" /></figure>
<p><strong>同样的值，不再建图</strong>这次把新运算放到 no_grad 中。变的是是否记录新运算，不是输入本身的求导标记。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="eval-switch-4" title="4 / 4　关梯度但切回训练模式"><img src="assets/diagrams/eval-switch-4.svg" width="464" height="414" alt="训练模式仍丢弃三个 1，乘 2 后为三个 0。右边也没有反向路径。" /></figure>
<p><strong>关梯度替代不了评估模式</strong>即使不求导，训练模式的丢弃行为仍在。验证完成后恢复训练时，也要让求导重新生效。</p>
</div>
</div>
</form>

`eval()` 改变依赖训练模式的模块行为，例如让丢弃层原样放行。`no_grad()` 控制新运算是否被记录到反向图。两者互不代替。普通验证往往两者都用；回去训练时要恢复训练状态和正常求导。

<details>
<summary>独立 CPU 微例：把两个开关的四种组合跑一遍</summary>

```python
import torch
layer = torch.nn.Dropout(p=1.0)
x = torch.ones(3, requires_grad=True)
layer.train()
a = layer(x) * 2
layer.eval()
b = layer(x) * 2
with torch.no_grad():
    c = layer(x) * 2
    layer.train()
    d = layer(x) * 2
for y in (a, b, c, d):
    print(y.tolist(), y.requires_grad)
```

依次是全 0、全 2、全 2、全 0；新结果的求导标记为 `True、True、False、False`。这里刻意乘 2 创造一次新运算：评估时丢弃层可能直接返回输入。禁用记录不会追溯改掉输入自己的 `requires_grad`。

`inference_mode()` 对在其中产生、之后又要参与自动微分的张量有更严格的限制，不能无条件替换所有 `no_grad()`。上面只检验开关，不是建议模型使用这种丢弃率，也不是作业模块实现。

</details>

## 8. 检查点读回来了，为什么下一步对不上？

回到甲、乙刚完成第一次成功更新的时刻，先不走刚才跳过更新的分支。假设权重是 10，优化器另有一个记忆数 2。下一批丙给出 3。用一个手算规则检查保存点：**旧记忆减半，加上本批给的数，再把新记忆从权重里减掉。** 这不是 AdamW 公式。

<form class="rag-reel" id="resume-mark" tabindex="-1" aria-labelledby="resume-mark-title">
<div class="rag-toolbar">
<strong id="resume-mark-title">从同一个 10 出发，下一步为什么一个到 6，一个到 7？</strong>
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
<figure class="diagram" id="resume-mark-full" title="恢复哪一个时刻？"><img src="assets/diagrams/resume-mark.svg" width="464" height="414" alt="甲乙更新后权重 10、旧记忆 2，下一批丙贡献 3。漏掉记忆会到 7，完整恢复会到 6。" /></figure>
<p><strong>把保存点画成一条竖线</strong>简化规则：旧记忆减半再加本批给的数，权重减去新记忆。只恢复权重，下一步会落在哪里？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="resume-mark-1" title="1 / 4　在甲和乙之间停下"><img src="assets/diagrams/resume-mark-1.svg" width="464" height="414" alt="竖线停在甲后面。甲的反向贡献还没有用于更新，若丢弃就无法从乙精确续上。" /></figure>
<p><strong>半批不是一个整步</strong>如果只能在这里停，不能只记下一批是乙。已经攒下的梯度和进度也得留下，或者退回整批起点重做。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="resume-mark-2" title="2 / 4　等甲乙合完再停"><img src="assets/diagrams/resume-mark-2.svg" width="464" height="414" alt="竖线移到乙后面。权重 10、记忆 2、一次更新已完成，接下来是贡献 3 的丙。" /></figure>
<p><strong>给状态一个共同边界</strong>取上一组第一次成功更新后这一刻。把参数、优化器记忆和已完成的更新数配成一套，并记清下次取丙。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="resume-mark-3" title="3 / 4　漏掉记忆做一次反例"><img src="assets/diagrams/resume-mark-3.svg" width="464" height="414" alt="恢复权重 10，却把记忆置为 0；丙贡献 3，新记忆 3，权重减到 7。" /></figure>
<p><strong>文件能读，不等于接得上</strong>仍取丙，但旧记忆从零开始。新记忆是 0 的一半加 3，应该减去的量少了 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="resume-mark-4" title="4 / 4　把同一时刻的记忆装回"><img src="assets/diagrams/resume-mark-4.svg" width="464" height="414" alt="将旧记忆 2 减半得到 1，再加 3 得 4。权重 10 减 4 后为 6，与连续计算一致。" /></figure>
<p><strong>和不停机的下一步对照</strong>同一份权重、同一个丙，这次也恢复了旧记忆。新记忆为 4，下一步得到的 6 才与不中断时相同。</p>
</div>
</div>
</form>

两个分支都装回了 10。只装权重，记忆从 0 开始，所以减掉 3，得到 **7**；把记忆 2 也装回，减掉的是 4，得到 **6**。这说明「装回同一份权重」不足以推出「下一步相同」。

| 希望恢复什么 | 应一起核对什么 |
| --- | --- |
| 重新验证或生成 | 模型状态、结构配置、分词器和特殊符号约定；同样大小的词表可能把「雨」编成不同号码 |
| 继续优化 | 再加优化器状态、已完成的迭代编号，以及恢复学习率进度所需的信息 |
| 尽量接续原轨迹 | 再核对数据游标或采样器、各随机数源的状态，启用时还要看缩放器等状态 |

A1 §5.2 的基本保存项是**模型、优化器、迭代编号**。表里更严格的轨迹要求是编者补充。即使状态很全，也不承诺跨平台、跨设备或跨版本逐位复现。

<details>
<summary>怎样验证恢复？为什么留在内存里的字典不一定是快照？</summary>

最容易核对的边界是：整批更新与相关状态推进都已完成，下一批还没开始。若停在甲乙之间，还需处理尚未应用的梯度、累计到第几批、分母和相关缩放状态；也可以从更早且状态完整的边界重做。不要从乙继续却漏掉甲。

恢复后先查模型与分词器身份、已完成更新数、下一次学习率和数据位置，再在同一批输入、同一随机条件下，对照「不中断」与「恢复后」的下一步结果，声明比较容差。只比较恢复前后权重，发现不了图里漏掉的记忆。

PyTorch 的 `state_dict()` 返回浅拷贝，里面仍引用参数和持久缓冲区。在内存里只留一个字典名字，再继续原地更新，未必留住旧值。对照[快照的两条关系](#/c/stanford-cs336-2026/lec/bridge05?v=notes&section=grad-lines)。只加载可信来源的检查点；扩展名并不保证反序列化安全。

</details>

## 9. 真要续写，先改概率，还是先取最后一列？

先找**最后一个有效输入位置**。如果把 `始 春` 补成 `始 春 垫 垫`，数组末列不是提示词末尾。取错了行，后面换什么采样策略都救不回来。

<form class="rag-reel" id="last-live" tabindex="-1" aria-labelledby="last-live-title">
<div class="rag-toolbar">
<strong id="last-live-title">要给「春」续写，该取哪一列？</strong>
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
<figure class="diagram" id="last-live-full" title="当前末尾随续写向右走"><img src="assets/diagrams/last-live.svg" width="464" height="414" alt="右侧填充时先取春所在的第 1 号位置，选到风；接入风后再取第 2 号位置，选到终。" /></figure>
<p><strong>先找最后一个真输入</strong>上排的风要写到哪里？写完以后，下次该用哪一格的分数？先指位置，再看箭头。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-live-1" title="1 / 4　误拿物理末列"><img src="assets/diagrams/last-live-1.svg" width="464" height="414" alt="第 3 号位置是填充，不能把这一行输出当作始春后的预测。" /></figure>
<p><strong>最后一列可能是空位</strong>提示右边补了两格。叉表示不采用该行分数，不是说模型必定给出零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-live-2" title="2 / 4　改读春对应的分数"><img src="assets/diagrams/last-live-2.svg" width="464" height="414" alt="有效末尾在第 1 号位置春，选择风。小柱只表示一排候选分数。" /></figure>
<p><strong>先读春，再选风</strong>按有效位置找到春。这里只画出各行分数的所在位置，沿用前面的例子，第一轮选到风。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-live-3" title="3 / 4　把风写回输入"><img src="assets/diagrams/last-live-3.svg" width="464" height="414" alt="风填入第 2 号位置，这里变成有效末尾。从它的分数中选到结束符。" /></figure>
<p><strong>问题已经换成春风之后</strong>新词不是只给人看的输出。把它接回输入，下一轮读到的是始、春、风。假设这次选到终。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="last-live-4" title="4 / 4　遇到结束符就停"><img src="assets/diagrams/last-live-4.svg" width="464" height="414" alt="第 3 号位置接入结束符，停止线截住后续读取。共生成风、终两个词元。" /></figure>
<p><strong>停止也要有约定</strong>这里把结束符算入生成数。如果最多只许生成一个词元，写完风就该停，不必等终。</p>
</div>
</div>
</form>

第一次读「春」的分数，选中「风」就把它接到有效历史后面。第二次读「风」的分数，假设选到了「终」，到此停止。换成最多只生成一个词元，第一轮后就应停。缓存可以让旧前缀少算一些，却不能让模型在「风」还没选出时就知道该接着哪个字写。

### 取对了行，再决定怎样选

仍用「春」后面的这排概率：**风占一半，雨占四分之一，其余六项平分剩下的四分之一**。贪心选择（greedy）直接取最高分的「风」。若想随机采样，但不想从整个长尾里抽，可以先按概率从大到小累加，刚达到阈值就停。这个规则叫 **top-p**。

<form class="rag-reel" id="decode-odds" tabindex="-1" aria-labelledby="decode-odds-title">
<div class="rag-toolbar">
<strong id="decode-odds-title">验证时的四分之一，为什么不能换成三分之一？</strong>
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
<figure class="diagram" id="decode-odds-full" title="截取候选会重分概率"><img src="assets/diagrams/decode-odds.svg" width="464" height="414" alt="原始分布给风 50%、雨 25%、其余合计 25%。只留前两项并归一化，雨变为三分之一。" /></figure>
<p><strong>原始分布和采样分布分开看</strong>两条色带都长一整份。删去长尾再分，雨的份额变大了；模型本身并没有重新训练。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="decode-odds-1" title="1 / 4　先看未加工的概率"><img src="assets/diagrams/decode-odds-1.svg" width="464" height="414" alt="词表中风占一半，雨占四分之一，另外六项共四分之一，下面的小格只表示候选个数。" /></figure>
<p><strong>验证用这一行</strong>真实目标是雨，按原来分给它的四分之一计分。即使打算换一种写法，也不要改动这笔验证记录。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="decode-odds-2" title="2 / 4　把阈值定为 70%"><img src="assets/diagrams/decode-odds-2.svg" width="464" height="414" alt="按概率从大到小累加，风只有 50%，加入雨后到 75%，第一次越过 70% 的线。" /></figure>
<p><strong>跨过线的那个也要留</strong>原始分布下，只取风不够。把雨也留下，两项刚好是越过阈值所需的最短一段。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="decode-odds-3" title="3 / 4　只在保留项之间重分"><img src="assets/diagrams/decode-odds-3.svg" width="464" height="414" alt="删去其余六项，将风与雨的概率按 2 比 1 重新分配，变成三分之二和三分之一。" /></figure>
<p><strong>用剩下的总量作分母</strong>雨的四分之一除以留下来的四分之三，得到三分之一。这是写样文时的概率，不是新的验证成绩。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="decode-odds-4" title="4 / 4　改一个条件：先降温"><img src="assets/diagrams/decode-odds-4.svg" width="464" height="414" alt="温度改成 0.5 后，截取前风约占 77.4%、雨约占 19.4%、其他合计约 3.2%。此时风已经越过 70%。" /></figure>
<p><strong>同一个阈值，集合变了</strong>从原始分数重新出发。先降温，风一项就够了。若再用同样的七成阈值截取，雨会被排除在采样之外。</p>
</div>
</div>
</form>

当阈值为 0.70，风独占的 0.50 还不够，加上雨达到 0.75。只在两项中抽，雨的概率就成了三分之一。若先降低温度使概率更集中，同样的阈值甚至可能只留下风。**这些都是写样文时的选择，不能拿来篡改原始验证分布。**

<details>
<summary>温度为 0.5 时，为什么风一项就够？</summary>

正温度 $\tau$ 将原分数除以 $\tau$ 后再做 softmax。这相当于把原概率取 $1/\tau$ 次幂再归一化。这里 $\tau=0.5$，也就是先平方。六项各为 $1/24$，所以风、雨、其余合计的三组份额是

$$
(1/2)^2:(1/4)^2:6(1/24)^2=24:6:1.
$$

风变为 $24/31\approx77.4\%$，雨为 $6/31\approx19.4\%$，其余合计约 3.2%。再做七成截取，只剩风，采样分布里的雨概率变成零。若拿这个零去评价真实答案「雨」，会把原本有限的代价错报成无穷。温度 0 不能直接代入除法；直接取最大值是另一条解码规则。

</details>

生成历史超过上下文上限时也要声明如何截断。只保留最近两格，`始 春 风` 就只剩 `春 风` 可读，不能假定与读完整句完全等价。比较样文要固定提示、解码参数、随机条件和停止规则；一个种子给出的一条样文不能代表整个分布。

## 10. 自测：只改一个条件

<details>
<summary>目标完全正确，只把未来的「雨」换成「雪」。前面哪一项必须不变？</summary>

在参数、模式和随机条件相同时，位于「春」的那排预测分数应保持不变。若同时换了对照答案，代价不必相同。若只换输入就改变早先的预测，回到[未来扰动实验](#/c/stanford-cs336-2026/lec/bridge06?v=notes&section=future-test)找跨位置的信息通路。

</details>

<details>
<summary>短句乙被整行免分，甲仍按原口径，验证分母变成多少？</summary>

只剩甲的三道题。代价和为四份，平均每题三分之四份。如果连甲也免分，分母为零，没有可报告的均值。

</details>

<details>
<summary>关掉梯度，参数没更新，但同一输入的验证结果仍可能随机变化，先查什么？</summary>

检查是否仍在训练模式，例如普通随机丢弃层是否还会丢输入。禁用梯度记录和切换模块行为是独立的。之后再查随机数源、数据与其他非确定性因素。

</details>

<details>
<summary>恢复了权重和记忆，但下一批给的是 1 而不是 3，下一步到哪里？</summary>

旧记忆 2 减半再加 1 得 2，权重从 10 到 8，不是 6。恢复时漏掉数据位置或随机状态，也能让续训分岔。自由生成即使权重相同，换提示、分词器、采样规则或随机状态也可能分岔。

</details>

要看真正的训练要求和 AI 使用边界，回到 [A1 指导](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)。要把「春」这一格怎样读取前缀看得更细，可以接着读 [L03 的一次注意力读取](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)。

## 来源与阅读范围

- CS336 Staff，[CS336 Assignment 1 (basics): Building a Transformer LM](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，Spring 2026，v26.0.3。§1 使用限制与 AI 政策；§3 开头和 §3.4.4–3.4.5 掩码段；§4.1 式 (16)–(18)、§4.5；§5.1 数据片段、§5.2–5.3 保存与训练；§6 解码式 (21)–(24) 和任务开头。提示免分、跨篇隔离、滑窗去重与手算记忆规则均为编者对照例，不是新增作业要求。
- PyTorch Contributors，2.9 文档：[Autograd mechanics](https://docs.pytorch.org/docs/2.9/notes/autograd.html) 中的默认、禁用梯度、推理及评估模式；[Dropout](https://docs.pytorch.org/docs/2.9/generated/torch.nn.Dropout.html) 的训练和评估行为；[Optimizer.zero_grad](https://docs.pytorch.org/docs/2.9/generated/torch.optim.Optimizer.zero_grad.html) 的清梯度语义；[AMP examples](https://docs.pytorch.org/docs/2.9/notes/amp_examples.html) 中的非有限梯度、裁剪和累积边界。开关微例只用 PyTorch 2.5.1 CPU。
- 同版 [CrossEntropyLoss](https://docs.pytorch.org/docs/2.9/generated/torch.nn.CrossEntropyLoss.html) 的类别轴、类别索引、忽略标记和加权分母；[Module.state_dict](https://docs.pytorch.org/docs/2.9/generated/torch.nn.Module.html#torch.nn.Module.state_dict) 的浅拷贝说明；[torch.load](https://docs.pytorch.org/docs/2.9/generated/torch.load.html) 的安全警告；[Reproducibility](https://docs.pytorch.org/docs/2.9/notes/randomness.html) 的平台、版本和随机数源限制。
- Stanford University © 2025，[A1 MIT 许可](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/LICENSE)；PyTorch 上游 [v2.9.0 软件许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)为 BSD 三条款式。均不延伸至第三方数据、图片或服务。本文为自主讲解，不提供作业代码。
