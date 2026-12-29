---
source: 编者专题 · Stanford CS336 Spring 2026 第 4、8 讲延伸；Megatron Core MoE、PyTorch 2.9 与 NCCL 2.32.3 文档
license: 词元、路由表、反例和图解均为自拟，文档与论文归原作者。
status: 无独立课堂。图中的负载、字节和时间格是算例，不是训练或设备实测。课堂链接按对应讲次的英文字幕定位讲述，不代表翻页时刻。
---

# MoE 系统：两个「要」，哪一个被退了回来？

**小满要茶，阿青要水。** 两个「要」都交给了 0 号和 2 号专家。算完以后，2 号把两份结果一起交回来。只看字面，你知道哪一份该放回「小满」后面吗？

再添一个麻烦：0 号只能接四份活。全班四位专家一共有十六个位置，正好够八个字各去两处。**两个「要」还能都拿到两份结果吗？**

## 1. 给每次分派写一个回邮地址

暂把八个字各当一个词元，不计标点。两张卡各由一个进程管理，组内编号叫 **rank**，简记 R0、R1。R0 拿前四个字，放专家 e0、e1；R1 拿后四个字，放 e2、e3。每个专家是一套有自己参数的前馈网络。字只是便于认位置的标签，寄出去的是该位置此时的一行隐藏向量。

路由器给每个位置选两位不同的专家，叫 **top-2**。格内用 a、b 标记两次分派，数字指原位置。先别限制容量。沿横向数每个字去几处，再竖着找最忙的一位。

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

<form class="rag-reel" id="moe-edges" tabindex="-1" aria-labelledby="moe-edges-title">
<div class="rag-toolbar">
<strong id="moe-edges-title">每行都选两位，每列也会一样长吗？</strong>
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
<figure class="diagram" id="moe-edges-full" title="两个「要」分居两卡"><img src="assets/moe-edges.svg" width="480" height="406" alt="八个位置各发两条边，四列计数为 7、4、3、2。" /></figure>
<p><strong>两个「要」分居两卡</strong>t2 和 t6 都写作「要」，连选中的专家也一样。先指一下各自的起点，再数 e0 一列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-edges-1" title="1 / 4　先认字的位置"><img src="assets/moe-edges-1.svg" width="480" height="406" alt="前四格在 R0，后四格在 R1，t2 与 t6 不同。" /></figure>
<p><strong>先认字的位置</strong>从 t0 数到 t7。两行「要」的前文不同，进入这一层的向量也可以不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-edges-2" title="2 / 4　只看小满这半句"><img src="assets/moe-edges-2.svg" width="480" height="406" alt="t0、t1 选 0 和 1，t2、t3 选 0 和 2。" /></figure>
<p><strong>只看小满这半句</strong>R0 上四个位置一共交出八份活。e0 已得四份，另外四份由 e1、e2 平分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-edges-3" title="3 / 4　加上阿青这半句"><img src="assets/moe-edges-3.svg" width="480" height="406" alt="t4 去 0 和 3，t5 去 0 和 1，t6 去 0 和 2，t7 去 1 和 3。" /></figure>
<p><strong>加上阿青这半句</strong>第二个「要」也去 e0 和 e2。两句话加起来，只有「水」不找 e0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-edges-4" title="4 / 4　把每一列堆起来"><img src="assets/moe-edges-4.svg" width="480" height="406" alt="按专家计数得到 7、4、3、2，共十六条边。" /></figure>
<p><strong>把每一列堆起来</strong>每个位置都选两次，只管住了一行。e0 比均分的四份多三份，e3 却只收到两份。</p>
</div>
</div>
</form>

每一次「某位置去找某专家」叫一条**分派边**。给每个位置的两条边分别编为 a、b，`2b` 就是 t2 找 e2 的那一次；`6b` 也去 e2，却要回到 t6。这里的 a、b 只标记路由槽位，不表示权重大小。下表也用于后面的通信计算。

| 原位置 | 起点 | a 去 | b 去 | 要跨卡的边 |
| --- | --- | --- | --- | --- |
| t0 小 | R0 | e0 | e1 | 无 |
| t1 满 | R0 | e0 | e1 | 无 |
| t2 要 | R0 | e0 | e2 | 2b |
| t3 茶 | R0 | e0 | e2 | 3b |
| t4 阿 | R1 | e0 | e3 | 4a |
| t5 青 | R1 | e0 | e1 | 5a、5b |
| t6 要 | R1 | e0 | e2 | 6a |
| t7 水 | R1 | e1 | e3 | 7a |

<details><summary>为什么有 16 条边，却没必要准备八乘四份向量？</summary>

在同一个路由域里，$T$ 指有效词元数，不算补齐的文本位置。隐藏宽度为 $h$，专家共 $E$ 位，各选 $k$ 位。输入 $X$ 是 $[T,h]$，专家号 $I$ 和门权重 $G$ 各是 $[T,k]$。要调度的是 $Tk$ 个 $(t,j)$，不是 $TE$ 个。可以只打包已选中的边，不必物化 $[T,E,h]$。同一位置的两份向量也不是两条新的训练样本。

$\sum_e n_e=Tk$，其中 $n_e$ 数的是截断前抵达专家 $e$ 的候选边。$n_e/T$ 问「多少词元找过它」，加起来是 2；$n_e/(Tk)$ 问「它分到了全部工作的几成」，加起来才是 1。最大负载除以均值是 $7/(16/4)=1.75$。用这些数解释某个均衡损失前，还要核对它数的是入选、实际执行还是软概率。

</details>

[第 4 讲笔记：一共存多少参数，每次动用多少](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=experts) · [译稿 64:14–66:00：为什么还要看软概率](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p40) · [资料 §6：分派数与概率份额](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=balance)

## 2. 已经送到正确的卡，怎么还要再排一次？

分派时先让同一个目的地的向量挨在一起，便于成段发送。可一张卡上有两位专家，先后到达的两段里可能都夹着两位的活。**装车时按卡分，计算时按专家分。** 跟着 `2b` 走，它会经过两次不同的排队。

<form class="rag-reel" id="moe-pack" tabindex="-1" aria-labelledby="moe-pack-title">
<div class="rag-toolbar">
<strong id="moe-pack-title">从源卡出发，找回 2b 和 6b</strong>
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
<figure class="diagram" id="moe-pack-full" title="四条队列，十六个身份"><img src="assets/moe-pack.svg" width="480" height="406" alt="按目的卡交换后，R1 收到 2b、3b、4b、6b、7b；按专家聚拢时 6b 移到 4b 前面。" /></figure>
<p><strong>四条队列，十六个身份</strong>色块标专家，格里的数字和字母标回邮地址。问自己：收到五行时，e2 能直接拿前三行吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-pack-1" title="1 / 4　一行一个起点"><img src="assets/moe-pack-1.svg" width="480" height="406" alt="两张卡各从四个字展开为八条边。" /></figure>
<p><strong>一行一个起点</strong>相邻的 2a 和 2b 来自同一个字。它们去的专家分居两卡，不能一起留在 R0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-pack-2" title="2 / 4　同一目的地排成一段"><img src="assets/moe-pack-2.svg" width="480" height="406" alt="R0 按目的地切成 6 和 2，R1 切成 5 和 3。" /></figure>
<p><strong>同一目的地排成一段</strong>每行先排给 R0 的，再排给 R1 的。2b 和 3b 成了 R0 的最后一段。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-pack-3" title="3 / 4　同一来源挨在一起"><img src="assets/moe-pack-3.svg" width="480" height="406" alt="R0 拼成 6 加 5 行，R1 拼成 2 加 3 行。" /></figure>
<p><strong>同一来源挨在一起</strong>各自收齐来自两张卡的段。R1 的第三格是 4b，属于 e3；e2 还得要第四格的 6b。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-pack-4" title="4 / 4　换成专家要的队形"><img src="assets/moe-pack-4.svg" width="480" height="406" alt="R0 分成 e0 的 7 条与 e1 的 4 条，R1 分成 e2 的 3 条与 e3 的 2 条。" /></figure>
<p><strong>换成专家要的队形</strong>把 6b 排到 4b 前面。这才可以把 e2 的三行一起交给同一套权重。回程逆着解开分组、交换和打包，不按到达顺序填原句。</p>
</div>
</div>
</form>

从路由到送达叫 **dispatch**。若某位实际接下 $m_e$ 条边，它收到 $[m_e,h]$，交回同形的结果。回程要能逆转刚才的排列，最后按位置加权求和，叫 **combine**。实现可以用紧凑的反向索引，不一定在网络上逐条发送明文标签。但来源、原位置、槽位、专家、权重和各段长度的对应关系必须可恢复。

## 3. 两份结果只占一行，哪一步该乘权重？

把 t2 的向量缩成两个数。假设 e0 交回 $(2,4)$，e2 交回 $(-1,3)$，两份的门权重分别是 0.75 和 0.25。如果远端先回来了，能把第一份到件乘 0.75 吗？

<form class="rag-reel" id="moe-dispatch-combine" tabindex="-1" aria-labelledby="moe-dispatch-combine-title">
<div class="rag-toolbar">
<strong id="moe-dispatch-combine-title">谁先到，谁就占四分之三吗？</strong>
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
<figure class="diagram" id="moe-dispatch-combine-full" title="两条边汇回同一个位置"><img src="assets/moe-dispatch-combine.svg" width="480" height="406" alt="2a 乘 0.75 得 (1.5, 3)，2b 乘 0.25 得 (−0.25, 0.75)，和为 (1.25, 3.75)。" /></figure>
<p><strong>两条边汇回同一个位置</strong>沿两条路往下读。蓝路留在 R0，绿路去 R1 再返回。先遮住下面的答案，算第一列的正负号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-dispatch-combine-1" title="1 / 4　同一行分出两路"><img src="assets/moe-dispatch-combine-1.svg" width="480" height="406" alt="t2 的两个槽分别指向 R0 上的 e0 和 R1 上的 e2。" /></figure>
<p><strong>同一行分出两路</strong>两位都拿原向量。先把权重留在能按边号找回的地方。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-dispatch-combine-2" title="2 / 4　先收到小份"><img src="assets/moe-dispatch-combine-2.svg" width="480" height="406" alt="2b 先带回 (−1, 3)，它对应的权重只有 0.25。" /></figure>
<p><strong>先收到小份</strong>2b 身上的 b 决定它去哪格。即便它先到，也不能占用 2a 的权重。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-dispatch-combine-3" title="3 / 4　再收到大份"><img src="assets/moe-dispatch-combine-3.svg" width="480" height="406" alt="2a 交回 (2, 4)，两条边按各自门值缩放。" /></figure>
<p><strong>再收到大份</strong>现在分别乘一次。第一列的两笔是 1.5 与负 0.25，不能先拼接成两行就算完。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-dispatch-combine-4" title="4 / 4　沿原位置相加"><img src="assets/moe-dispatch-combine-4.svg" width="480" height="406" alt="两笔贡献合成 t2 的一行 (1.25, 3.75)。" /></figure>
<p><strong>沿原位置相加</strong>第二列是 3 加 0.75。结果只写 t2；另一个「要」的两条边会在 t6 合并。</p>
</div>
</div>
</form>

交换两份权重，会算成 $(-0.25,3.25)$；只拿 e0，会算成 $(2,4)$。把合并值写给 t6，连输出形状都不会报警。**每个位置一行，只证明行数对了。**

<details><summary>门值能不能出发前乘一次，回程再乘一次？</summary>

令 $a_{tj}$ 为 0 或 1，表示槽 $j$ 是否保留；$Z_{tj}=f_{I_{tj}}(X_t)$ 是相应专家的输出。本例在专家输出上用一次原门值，丢边后不重新归一化：

$$
Y_t=\sum_{j=1}^k a_{tj} G_{tj} Z_{tj}.
$$

这里只算路由专家的贡献，残差、共享专家和归一化另算。即使专家恰好线性，重复乘门值也会变成 $G^2$，本例错成 $(1.0625,2.4375)$。一般的非线性专家连 $f(Gx)=Gf(x)$ 都未必成立。例如 $f(x)=x^2$、$x=2$、$G=0.5$，先乘得到 1，后乘得到 2。若把乘法移到别处，必须证明与所用模型定义等价。

</details>

### 第二个「要」也回来了，怎么发现两行串了？

设 t6 的输入是 $(3,8)$。它的 e0 和 e2 结果分别为 $(6,8)$、$(-3,6)$，门值为 0.65、0.35。两处「要」都拿到了两行，能不能用同一个字把它们认回来？先只盯住 R1 的五个返回值。

<form class="rag-reel" id="moe-return" tabindex="-1" aria-labelledby="moe-return-title">
<div class="rag-toolbar">
<strong id="moe-return-title">2b 和 6b 都写着「要」，靠什么分开？</strong>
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
<figure class="diagram" id="moe-return-full" title="两份结果各回原位"><img src="assets/moe-return.svg" width="480" height="406" alt="R1 的五条结果先恢复来源顺序，再分回两卡。t2 得 (1.25, 3.75)，t6 得 (2.85, 7.3)。" /></figure>
<p><strong>两份结果各回原位</strong>先在上排找到 6b，它不跟 2b 一起过桥。最下面两行是分别合并后的答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-return-1" title="1 / 4　先按专家取结果"><img src="assets/moe-return-1.svg" width="480" height="406" alt="e2 交出 2b、3b、6b，e3 交出 4b、7b。" /></figure>
<p><strong>先按专家取结果</strong>两份「要」的结果现在都在 e2 手里。第三格 6b 原本属于 R1，不是第三份要交给 R0 的东西。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-return-2" title="2 / 4　撤去专家内排列"><img src="assets/moe-return-2.svg" width="480" height="406" alt="五条恢复为 2b、3b、4b、6b、7b，前两条回 R0，后三条留 R1。" /></figure>
<p><strong>撤去专家内排列</strong>2b 跟 3b 回到 R0。R1 自己留下 6b，等另外一张卡送回 6a。最后还要依据原位置和槽位入格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-return-3" title="3 / 4　故意交换两份「要」"><img src="assets/moe-return-3.svg" width="480" height="406" alt="若把 6b 错给 t2、2b 错给 t6，结果变为 (0.75, 4.5) 和 (3.55, 6.25)。" /></figure>
<p><strong>故意交换两份「要」</strong>假设回邮地址写反，位置上的门值却没换。两个输出的形状、数量都正确，数值全错。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-return-4" title="4 / 4　沿地址各归各位"><img src="assets/moe-return-4.svg" width="480" height="406" alt="2b 回 t2，6b 回 t6，得到 (1.25, 3.75) 和 (2.85, 7.3)。" /></figure>
<p><strong>沿地址各归各位</strong>还原后两行不相同。t6 第一列是 0.65 乘 6，减去 0.35 乘 3，等于 2.85。用各不相同的结果才容易抓出这类错位。</p>
</div>
</div>
</form>

## 4. 总共十六个名额，为什么空三格还丢三份？

现在才给每位专家发四张入场券，按原位置从小到大取前四条。先猜 t2、t6 哪一个会丢掉 e0 的贡献。记住，e3 即使有空，用的也不是 e0 的参数。

<form class="rag-reel" id="moe-cap" tabindex="-1" aria-labelledby="moe-cap-title">
<div class="rag-toolbar">
<strong id="moe-cap-title">把容量线从 4 推到 5，再推到 7</strong>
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
<figure class="diagram" id="moe-cap-full" title="空位不能换专家"><img src="assets/moe-cap.svg" width="480" height="406" alt="e0 排七条，其余三位排四、三、二条。容量四时 e0 拒绝 t4 至 t6，e2 和 e3 还空三格。" /></figure>
<p><strong>空位不能换专家</strong>格内数字是原位置。竖线右边的叉是没做的分派，线内的空格是补到定长才有的空位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-cap-1" title="1 / 4　先看没有上限的队列"><img src="assets/moe-cap-1.svg" width="480" height="406" alt="四行共 16 条；e0 的 7 条里包括 t2 与 t6。" /></figure>
<p><strong>先看没有上限的队列</strong>每个位置都到了两处。若支持变长计算，可以保留长短不同的四行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-cap-2" title="2 / 4　各留四格"><img src="assets/moe-cap-2.svg" width="480" height="406" alt="e0 划掉 4、5、6，保留总数 13，补齐空格 3。" /></figure>
<p><strong>各留四格</strong>t2 排第三，保住两份。t6 排第七，只能拿 e2 那一份。另两位共空三格也帮不上 e0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-cap-3" title="3 / 4　各留五格"><img src="assets/moe-cap-3.svg" width="480" height="406" alt="e0 多接 t4，保留 14，丢 2；定长时空 6。" /></figure>
<p><strong>各留五格</strong>加四个名额只多做了一份有用的计算。原本刚好坐满的 e1 也多出一格空位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-cap-4" title="4 / 4　各留七格"><img src="assets/moe-cap-4.svg" width="480" height="406" alt="全部 16 条都保留，定长 28 格，空 12。" /></figure>
<p><strong>各留七格</strong>不丢分派了，但若统一补到七格，仍有十二个空格。不要把不丢边读成不填充。</p>
</div>
</div>
</form>

| 容量系数 | 每位上限 | 真正执行 | 拒绝 | 都补齐后的槽数 | 其中空槽 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 4 | 13 | 3 | 16 | 3 |
| 1.25 | 5 | 14 | 2 | 20 | 6 |
| 1.75 | 7 | 16 | 0 | 28 | 12 |

**容量**限制每位能接多少；**丢弃**决定哪些计算消失；**填充**让数组按某个形状或倍数对齐，空格必须不影响有效结果。**不丢边**（dropless）仍可有对齐填充、通信和热点。均衡损失是在训练中鼓励分布改变，不保证这个微批里没人越线。

<details><summary>容量公式的分母是谁？三个「丢弃率」怎么分？</summary>

只在这八个有效词元组成的同一路由域内，令容量系数为 $c$，用下式做独立截断，不改派：

$$
C=\left\lceil c\frac{Tk}{E}\right\rceil,\quad m_e=\min(n_e,C),\quad D=\sum_e(n_e-C)_+,\quad P=EC-\sum_e m_e.
$$

$D$ 是没做的边数，$P$ 是全部补到上限时的空格数。$P-D=EC-Tk$，所以第一行两者碰巧相等。库若用本地微批而非整个组、把填充位置也算进来，或另设最小值、对齐倍数，不能照抄这个 $C$。

容量四、按位置取时，丢边率是 $3/16$，至少少一份的词元占 $3/8$，一份也没拿到的占 $0/8$。若某位置的两条边都被拒绝，本例路由分支为零；原位置仍在，残差和共享分支照各自定义运行。

</details>

## 5. 不改 t2 的门值，能让它也丢掉大份吗？

换一条规则：同样四个位置，e0 先收分高的。给 t0 到 t6 的 e0 边依次打 96、91、75、90、83、71、65 分，满分 100。t2 的 75 分仍对应 0.75。先找排第四的是谁。

<form class="rag-reel" id="moe-keep" tabindex="-1" aria-labelledby="moe-keep-title">
<div class="rag-toolbar">
<strong id="moe-keep-title">同样拒绝三条，谁的答案变了？</strong>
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
<figure class="diagram" id="moe-keep-full" title="换一位入场者"><img src="assets/moe-keep.svg" width="480" height="406" alt="按位置取 0、1、2、3，按分数取 0、1、3、4。t2 只剩 e2。" /></figure>
<p><strong>换一位入场者</strong>两种规则处理同样的七张票。看 2 和 4 在分界两侧怎样换位，而不是只看总共划掉几张。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-keep-1" title="1 / 4　先按位置进门"><img src="assets/moe-keep-1.svg" width="480" height="406" alt="t2 占第三格，t4 在门外。" /></figure>
<p><strong>先按位置进门</strong>只按位置排，75 分比 83 分更早进门。此时 t2 的两份都还在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-keep-2" title="2 / 4　改按分数进门"><img src="assets/moe-keep-2.svg" width="480" height="406" alt="高到低为 96、91、90、83、75、71、65，75 分变成第五。" /></figure>
<p><strong>改按分数进门</strong>t4 得到第四个名额。e0 虽然仍执行四条，t2 已经失去 2a。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-keep-3" title="3 / 4　保持原权重"><img src="assets/moe-keep-3.svg" width="480" height="406" alt="2a 被划去，2b 乘 0.25 后仅为 (−0.25, 0.75)。" /></figure>
<p><strong>保持原权重</strong>只剩小份。按本例的约定，它仍占原来的四分之一，不把空出的份额补上。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-keep-4" title="4 / 4　换成重新归一化"><img src="assets/moe-keep-4.svg" width="480" height="406" alt="若改约定，唯一幸存的 2b 从四分之一扩为一整份，得到 (−1, 3)。" /></figure>
<p><strong>换成重新归一化</strong>只改剩余权重就把两列都放大四倍。这是另一个模型约定，不是免费加速。</p>
</div>
</div>
</form>

如果 t4 换成一个不找 e0 的字，75 分就能重新入围。**哪怕采样温度不变，同批的其他位置也可能改变输出。** 固定版 Megatron 文档列出 `position` 与 `probs`，上图只用明确的教学顺序演示差别，不假定某个后端的同分裁决或跨卡排序算法。

[第 4 讲译稿 75:08–76:36：同批竞争](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p47) · [资料 §5：Switch 的容量反例](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=slots) · [第 4 讲笔记：谁该换队](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=dispatch)

## 6. 两张卡各发八条，为什么不能各收八条？

回到开头的原路由，**从这里起默认十六条全做**。把刚才的包表压成四个数：行指原卡，列指专家卡。左上角的 6 包括「小、满」各两条，以及「要、茶」各一条。本地边也进表，但不穿过卡间链路。

<form class="rag-reel" id="moe-split" tabindex="-1" aria-labelledby="moe-split-title">
<div class="rag-toolbar">
<strong id="moe-split-title">发件人读行，收件人读哪一列？</strong>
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
<figure class="diagram" id="moe-split-full" title="四格写清一次交换"><img src="assets/moe-split.svg" width="480" height="406" alt="去程两行是 6、2 和 5、3；回程两行是 6、5 和 2、3。" /></figure>
<p><strong>四格写清一次交换</strong>先按行读，再沿第一列往下。两卡分别发给 R0 多少？若它只准备八行，会差多少？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-split-1" title="1 / 4　填 R0 的发件单"><img src="assets/moe-split-1.svg" width="480" height="406" alt="R0 本地 6 条，远端 2 条。" /></figure>
<p><strong>填 R0 的发件单</strong>只有 2b 和 3b 去 R1。R0 给两个目的地的段长依次是 6、2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-split-2" title="2 / 4　再填 R1 的发件单"><img src="assets/moe-split-2.svg" width="480" height="406" alt="R1 寄给 R0 五条，自己留三条。" /></figure>
<p><strong>再填 R1 的发件单</strong>4a、5a、5b、6a、7a 去 R0。别把来自「青」的两份算成一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-split-3" title="3 / 4　按列接起来"><img src="assets/moe-split-3.svg" width="480" height="406" alt="R0 从两端收 6 和 5，R1 收 2 和 3，分别合成 11 与 5。" /></figure>
<p><strong>按列接起来</strong>两张卡总共都发八行，接收区却相差六行。只核总数会漏掉这件事。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-split-4" title="4 / 4　回程交换行列"><img src="assets/moe-split-4.svg" width="480" height="406" alt="退回每条结果时，R0 发 6 和 5；R1 发 2 和 3。" /></figure>
<p><strong>回程交换行列</strong>先把专家内排列解开，再按原发送者退回。现在两列都是八，恢复到词元还差逆打包和加权合并。</p>
</div>
</div>
</form>

| 卡 | 去程发送，按目的卡排 | 去程接收，按来源卡排 | 回程发送 | 回程接收 |
| --- | --- | --- | --- | --- |
| R0 | `[6,2]` | `[6,5]` | `[6,5]` | `[6,2]` |
| R1 | `[5,3]` | `[2,3]` | `[2,3]` | `[5,3]` |

<details><summary>把 R0 接收单改成 [5,6]，总长仍是 11，哪里错？</summary>

$Q=\begin{bmatrix}6&2\\5&3\end{bmatrix}$，其中 $q_{sd}$ 是从 $s$ 给 $d$ 的条数。每对都要满足 $\mathrm{send}_{s\to d}=\mathrm{recv}_{d\leftarrow s}=q_{sd}$。R0 自己那段明明长 6，错单只给 5；从 R1 来的 5 条反而留了 6 格。回程逐边退回时才把矩阵换成 $Q^\top$，不是照抄原发送单。

PyTorch 2.9 的实验性 `all_to_all_single` 用 `input_split_sizes` 和 `output_split_sizes` 描述第 0 维各段；某侧省略或给空列表，才要求那一侧等分。NCCL 2.32.3 文档里的 `AlltoAll` 是每对等长的 N 项，不会自行推断这张变长表。跨 rank 的 all-gather 也得搬远端数据，并非不用通信。各方还需遵守组内顺序与流间依赖。

</details>

[第 7 讲资料：逐对核 split](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-ledger) · [集合通信专题](#/c/stanford-cs336-2026/lec/ext07?v=notes)

## 7. 七条远端边一定发七行向量吗？

把去程的两张清单摊开。R0 发 `2b、3b`，R1 发 `4a、5a、5b、6a、7a`。**同一张卡上的两位专家都要「青」**。如果只要求它们拿到相同输入，路上非得运两遍吗？

<form class="rag-reel" id="moe-wire" tabindex="-1" aria-labelledby="moe-wire-title">
<div class="rag-toolbar">
<strong id="moe-wire-title">跨卡的是边，还是打包后的向量？</strong>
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
<figure class="diagram" id="moe-wire-full" title="同一对端上的两个收件人"><img src="assets/moe-wire.svg" width="480" height="406" alt="逐边发 7 行；对 5a、5b 合送输入为 6 行；改成按位置限四并事先筛选则为 4 行。" /></figure>
<p><strong>同一对端上的两个收件人</strong>三种做法都从原表独立出发。合送相同输入和删掉一份计算，哪一种还能保持十六条结果？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-wire-1" title="1 / 4　一边一份"><img src="assets/moe-wire-1.svg" width="480" height="406" alt="R0 发两行，R1 发五行，远端共七行。" /></figure>
<p><strong>一边一份</strong>先用最直接的实现。即便 5a 和 5b 携带同一行输入，也各发一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-wire-2" title="2 / 4　同目的卡合送"><img src="assets/moe-wire-2.svg" width="480" height="406" alt="5a、5b 合成一行 t5，R0 收到后再交给两位专家。" /></figure>
<p><strong>同目的卡合送</strong>现在去程六行，专家仍要做十六次。两位算出的结果可以不同，不能把其中一份直接扔掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-wire-3" title="3 / 4　另试先拒绝再发"><img src="assets/moe-wire-3.svg" width="480" height="406" alt="回到逐边模式，按位置限四，4a、5a、6a 先被筛掉，跨卡只发四行。" /></figure>
<p><strong>另试先拒绝再发</strong>若发车前确实能决定全域名次，R1 只需寄 5b 和 7a。代价是全班总共只做十三份。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-wire-4" title="4 / 4　再试先发再拒绝"><img src="assets/moe-wire-4.svg" width="480" height="406" alt="同一容量决策移到收件后，仍发七行，其中三行抵达后被拒。" /></figure>
<p><strong>再试先发再拒绝</strong>保留集合相同，去程却没省。要看清丢弃发生在通信的哪一侧，再谈它能省多少流量。</p>
</div>
</div>
</form>

合送要求同一输入、同一远端和可恢复的分派信息。若还想省回程，须另设计可证明等价的局部合并，交代权重和梯度如何处理。限制候选节点、压缩向量、传填充行也会改写流量；它们对模型的影响并不相同。[第 4 讲译稿 73:55–75:08：缩窄需要搬的向量](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p46)

## 8. 梯度回去时，为什么一行又分成两行？

先把那两条都保留的边找回来。假设损失对 t2 合并结果的梯度是 $(1,-2)$。第二个坐标变大一点，损失反而下降。哪条路应该拿到其中四分之三？

<form class="rag-reel" id="moe-back" tabindex="-1" aria-labelledby="moe-back-title">
<div class="rag-toolbar">
<strong id="moe-back-title">沿着 2a、2b 反走一遍</strong>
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
<figure class="diagram" id="moe-back-full" title="先分给输出，再收回输入"><img src="assets/moe-back.svg" width="480" height="406" alt="上游梯度 (1, −2) 按门值拆开；经两位专家分别传回 (1.5, −1.5) 与 (−0.25, −0.375)。" /></figure>
<p><strong>先分给输出，再收回输入</strong>把门值暂时看成常数。先猜两边传回来的输入梯度要拼起来，还是逐列相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-back-1" title="1 / 4　从 t2 的一行出发"><img src="assets/moe-back-1.svg" width="480" height="406" alt="合并结果有一行梯度 (1, −2)。" /></figure>
<p><strong>从 t2 的一行出发</strong>这里收到的是对合并结果的梯度，不是专家直接看到的梯度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-back-2" title="2 / 4　按原门值分流"><img src="assets/moe-back-2.svg" width="480" height="406" alt="2a 拿 (0.75, −1.5)，2b 拿 (0.25, −0.5)。" /></figure>
<p><strong>按原门值分流</strong>合并的反向沿原分派方向走，2b 得跨到 R1。每条路按原来影响输出的比例接收梯度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-back-3" title="3 / 4　各自经过专家"><img src="assets/moe-back-3.svg" width="480" height="406" alt="e0 的两列分别乘 2、1，e2 分别乘 −1、0.75。" /></figure>
<p><strong>各自经过专家</strong>两位专家的函数不同。通过它们以后，蓝路第一列变成 1.5，绿路第一列变成负 0.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-back-4" title="4 / 4　送回同一个输入"><img src="assets/moe-back-4.svg" width="480" height="406" alt="两路输入梯度相加得到 (1.25, −1.875)。" /></figure>
<p><strong>送回同一个输入</strong>两位都用过同一行输入，所以贡献相加。这里还没把门值随输入变化的路径算进去。</p>
</div>
</div>
</form>

<details><summary>两位专家的函数是什么？为什么门值还有一份梯度？</summary>

为使前后向用同一个例子，取 $X_{t2}=(1,4)$，$f_0(u,v)=(2u,v)$，$f_2(u,v)=(-u,0.75v)$，正好输出上面的两对数。固定入选集合与保留掩码，记 $g_t=\partial\mathcal L/\partial Y_t$。对每条保留边，专家输出梯度是 $G_{tj}g_t$；对输入的专家路径贡献是相应雅可比的转置乘这个向量。

$$
\frac{\partial\mathcal L}{\partial G_{tj}}=a_{tj}\langle g_t,Z_{tj}\rangle.
$$

两门值分别得到 $2-8=-6$、$-1-6=-7$。若它们由输入算出，还要沿门值的连续计算路径反传；若门值相互归一化，不能把这两个数直接当作两个路由分数的梯度。离散的 top-k 名单并未因此变成可微函数。[第 4 讲资料 §4：没执行的专家和门值梯度](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=switch-gate)

</details>

## 9. 28 KiB、56 KiB，哪一个才是通信量？

现在把两维换成 $h=1024$，每个元素占 2 字节。一行是 2,048 字节，即 **2 KiB**。采用不丢边、不去重、不压缩、不传填充的逐边模型，往返同宽，梯度也同宽同精度。每一程跨卡的七行合计 14 KiB。先只在发送端记账。

<form class="rag-reel" id="moe-traffic" tabindex="-1" aria-labelledby="moe-traffic-title">
<div class="rag-toolbar">
<strong id="moe-traffic-title">四程各有两支方向相反的箭头</strong>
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
<figure class="diagram" id="moe-traffic-full" title="同一份数据只在发出时记一次"><img src="assets/moe-traffic.svg" width="480" height="406" alt="前向去回各 14 KiB，反向去回再各 14 KiB。全体只计发送依次累计 14、28、42、56 KiB。" /></figure>
<p><strong>同一份数据只在发出时记一次</strong>上行箭头从 R0 往 R1，下行相反。箭头旁是向量份数，不是字节。每一份再乘 2 KiB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-traffic-1" title="1 / 4　前向分派"><img src="assets/moe-traffic-1.svg" width="480" height="406" alt="向右 2 份，向左 5 份，累计 14 KiB。" /></figure>
<p><strong>前向分派</strong>对角线的九条本地边不穿链路。R0 发 4 KiB，R1 发 10 KiB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-traffic-2" title="2 / 4　前向回程"><img src="assets/moe-traffic-2.svg" width="480" height="406" alt="向右 5 份，向左 2 份，累计 28 KiB。" /></figure>
<p><strong>前向回程</strong>专家输出退回原卡，两边对调。前向两程合起来，每卡恰好发送 14 KiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-traffic-3" title="3 / 4　合并的反向"><img src="assets/moe-traffic-3.svg" width="480" height="406" alt="输出梯度向右 2 份，向左 5 份，累计 42 KiB。" /></figure>
<p><strong>合并的反向</strong>回程的反向沿分派方向，把各边的输出梯度送去计算专家反向。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-traffic-4" title="4 / 4　分派的反向"><img src="assets/moe-traffic-4.svg" width="480" height="406" alt="输入梯度向右 5 份，向左 2 份，累计 56 KiB。" /></figure>
<p><strong>分派的反向</strong>最后把每条边的输入梯度送回来。这个 56 只计四程发送，不是前向同时计两端的那个 56。</p>
</div>
</div>
</form>

| 范围 | 全体发送 | 全体接收 | 两端数值相加 |
| --- | ---: | ---: | ---: |
| 仅前向分派 | 14 KiB | 14 KiB | 28 KiB |
| 前向两程 | 28 KiB | 28 KiB | 56 KiB |
| 激活及其梯度四程 | 56 KiB | 56 KiB | 112 KiB |

同一条消息发一次、收一次。把两端都记下不会让链路凭空多跑一次。双卡案例前向每卡发送量相等，不能推广为多卡都相等。

<details><summary>换精度、换组大小，怎样改公式？</summary>

远端边数 $R=\sum_{s\ne d}q_{sd}$。激活和激活梯度每元素各占 $b$ 和 $b_g$ 字节。前向全体发送 $2Rhb$，前向两端计数 $4Rhb$；四程全体发送 $2Rh(b+b_g)$。本例若梯度改用 4 字节，四程发送就变成 $28+56=84$ KiB。

若各专家均匀放在 $p_{\rm EP}$ 个成员上，每条边对目的成员无位置偏好，则远端边数的期望为 $Tk(1-1/p_{\rm EP})$。两卡给出 8，实际这次是 7。分组路由、拓扑偏好、共享专家都会影响口径。

以上不含门值、计数、索引、协议与对齐开销，不计卡内搬运、物理多跳、重算、专家内张量通信、参数副本同步以及共享骨干的通信。不能当成整个训练步的网络字节。

</details>

## 10. 移动两位专家，究竟省了什么？

若两卡并行，每张卡一拍做一条边，等两卡都做完才能过关，原放法要 11 拍。平均只有 8 条，慢卡却不能把 e0 的活交给另一张卡上的 e3。现在交换 e1 与 e3 的位置，不改任何一个词的选择。**算得更齐，路上也一定更省吗？**

<form class="rag-reel" id="moe-place" tabindex="-1" aria-labelledby="moe-place-title">
<div class="rag-toolbar">
<strong id="moe-place-title">两卡各放两位，谁先收工？</strong>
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
<figure class="diagram" id="moe-place-full" title="少等两拍，多寄两行"><img src="assets/moe-place.svg" width="480" height="406" alt="原来两卡做 11、5 份，远端 7 条；互换 e1 与 e3 后做 9、7 份，远端 9 条。" /></figure>
<p><strong>少等两拍，多寄两行</strong>格内写专家号，横向数工作量。再比较右侧的跨卡行数：最长一排缩短了，跨卡行数却增加了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-place-1" title="1 / 4　先放 e0 与 e1"><img src="assets/moe-place-1.svg" width="480" height="406" alt="R0 拿 7 加 4 份，R1 拿 3 加 2 份。" /></figure>
<p><strong>先放 e0 与 e1</strong>同样是两套专家参数，R0 的工作却多六条。十六份工作要等到第十一拍才全部结束。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-place-2" title="2 / 4　把等待也画出来"><img src="assets/moe-place-2.svg" width="480" height="406" alt="R1 从第六拍起空等六拍；去程远端 2 加 5 条。" /></figure>
<p><strong>把等待也画出来</strong>按一拍一份计算，两卡共二十二个工作格，只有十六格有效。去程跨卡七行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-place-3" title="3 / 4　交换 e1 与 e3"><img src="assets/moe-place-3.svg" width="480" height="406" alt="R0 改拿 7 加 2 份，R1 拿 4 加 3 份。" /></figure>
<p><strong>交换 e1 与 e3</strong>e0 的队伍没缩短，但搭档轻了。现在只等九拍，另一张卡空两拍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-place-4" title="4 / 4　重新数跨卡边"><img src="assets/moe-place-4.svg" width="480" height="406" alt="新矩阵两行是 4、4 和 5、3，远端共 9 条。" /></figure>
<p><strong>重新数跨卡边</strong>前半句的「小、满」各多寄一份给 e1。后半句远端合计仍是五，去程从 14 升到 18 KiB。</p>
</div>
</div>
</form>

这个等速模型给出的工作格占比从 $16/(2\times11)\approx72.7\%$ 提高到 $16/(2\times9)\approx88.9\%$。它不是 GPU 实测利用率。迁移还涉及参数、优化器状态和后续数据变化。一次分布看起来更好，不能保证整个训练更快。

有时连每位专家的总量都没变，链路却完全不同。让 R0 的四个字全选 e0、e1，R1 全选 e2、e3，四位各四份，跨卡为零；两边改选对面的两位，四位仍各四份，跨卡变成十六条。多节点时还要把同节点和跨节点的路径分开数。

[第 4 讲译稿 66:00–67:12：按设备重新分组](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p41) · [第 8 讲笔记：按专家排队，按原位归还](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=route)

## 11. 平均每位四份，为什么每一步都得等？

恢复原放置。第一批是刚才的 $(7,4,3,2)$，第二批换成 $(1,4,5,6)$。两批加起来，每位恰好八份。若每批都有一道同步线，两批一共要 16 拍还是 22 拍？

<form class="rag-reel" id="moe-waves" tabindex="-1" aria-labelledby="moe-waves-title">
<div class="rag-toolbar">
<strong id="moe-waves-title">把平均数摊回两次同步</strong>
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
<figure class="diagram" id="moe-waves-full" title="两张卡轮流拖尾"><img src="assets/moe-waves.svg" width="480" height="406" alt="第一批 R0 做 11 条，第二批 R1 做 11 条；每批另一张卡只做 5 条。同步终点是 11 和 22。" /></figure>
<p><strong>两张卡轮流拖尾</strong>横向每格一拍。盯着两条同步线，不要把下一批的工作提前塞到上一批的空格里。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-waves-1" title="1 / 4　先把两批合起来"><img src="assets/moe-waves-1.svg" width="480" height="406" alt="四位各八条，两卡各十六条。" /></figure>
<p><strong>先把两批合起来</strong>若能随便把两批混在一起，光看总量，会以为十六拍就够了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-waves-2" title="2 / 4　切出第一批"><img src="assets/moe-waves-2.svg" width="480" height="406" alt="第一批两卡负载 11 比 5，终点在第 11 拍。" /></figure>
<p><strong>切出第一批</strong>R1 先做完，却不能越过这一批的同步点。空出的六拍不能自动借给下一批。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-waves-3" title="3 / 4　第二批换一张卡慢"><img src="assets/moe-waves-3.svg" width="480" height="406" alt="第二批两卡负载 5 比 11，终点移到第 22 拍。" /></figure>
<p><strong>第二批换一张卡慢</strong>这次是 R0 等六拍。两张卡的总工作没有差异，等待却各发生了一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-waves-4" title="4 / 4　对齐两种预测"><img src="assets/moe-waves-4.svg" width="480" height="406" alt="逐批取最大值共 22 拍，比先加后取最大值多 6 拍。" /></figure>
<p><strong>对齐两种预测</strong>每张卡都做十六拍、等六拍。要预测关键路径，应先问哪些工作必须在同一批内收齐。</p>
</div>
</div>
</form>

<details><summary>第二批真的能由八个 top-2 选择组成吗？</summary>

按位置依次选 `02、12、13、13、13、23、23、23`，每对数字是两个专家号。逐列数是 1、4、5、6。原放置下两卡分别做 5、11 条。若批次能重叠，或有计算与通信重叠，必须按真实依赖重画时间线，不能照搬这里的硬同步假设。

</details>

[第 4 讲资料 §8：全批与局部失衡](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=batch) · [计时专题：把等待算在哪一段](#/c/stanford-cs336-2026/lec/ext06?v=notes)

### 十六份乘法，也可能占二十格

再换一个限制：每位专家的乘法按四行一块处理，尾块也占一整块。只数有用的十六行，能推出一共要几块吗？

<form class="rag-reel" id="moe-tiles" tabindex="-1" aria-labelledby="moe-tiles-title">
<div class="rag-toolbar">
<strong id="moe-tiles-title">把同一批分给四套不同的矩阵</strong>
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
<figure class="diagram" id="moe-tiles-full" title="一块装四行，五块才装完"><img src="assets/moe-tiles.svg" width="480" height="406" alt="7、4、3、2 行分别占 2、1、1、1 个四行块，共 20 个槽，4 个为空。" /></figure>
<p><strong>一块装四行，五块才装完</strong>每个方格是一行输入，粗缝隔开两个块。先看 e0 的第七行落在哪一块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-tiles-1" title="1 / 4　只画有效行"><img src="assets/moe-tiles-1.svg" width="480" height="406" alt="四位分别有 7、4、3、2 行，有效共 16。" /></figure>
<p><strong>只画有效行</strong>相同颜色的行使用同一套权重。各行形状看起来接近，却不能把别人的行拿来填本专家的矩阵。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-tiles-2" title="2 / 4　切成四行小块"><img src="assets/moe-tiles-2.svg" width="480" height="406" alt="e0 要两块，另三位各一块。" /></figure>
<p><strong>切成四行小块</strong>四个专家的边界把最后几行拆散了。需要五块，不是十六除以四得到的四块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-tiles-3" title="3 / 4　补齐每个尾块"><img src="assets/moe-tiles-3.svg" width="480" height="406" alt="四位分别补 1、0、1、2 行，合计 4 行。" /></figure>
<p><strong>补齐每个尾块</strong>每位只补到四的倍数，仍与统一补到容量七不同。十六条有效边一条也没有丢。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-tiles-4" title="4 / 4　另看均衡路由"><img src="assets/moe-tiles-4.svg" width="480" height="406" alt="改为各四条时，四个完整块恰好装下 16 行。" /></figure>
<p><strong>另看均衡路由</strong>这是另一张路由表，不是把原来的边换个顺序。即便有效乘法一样多，分块形状也会不同。</p>
</div>
</div>
</form>

<details><summary>普通 FFN 与门控 FFN 的乘法主项怎么数？</summary>

专家 $e$ 有 $m_e$ 条真边。输入宽 $h$，中间宽 $f$，一次乘加算 2 FLOPs。普通两次投影的前向主项约 $4m_ehf$，三投影门控版本约 $6m_ehf$。不含激活、路由、反向、通信；实际执行若连空行也算，就应另列物理槽数。许多小矩阵还受启动、访存和分块利用率影响。

分组矩阵乘（Grouped GEMM）能一起安排多个不同形状的乘法，并不把不同专家的权重变成一套，也不保证任意形状都跑满。[第 4 讲译稿 72:42–73:55：组织小乘法](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p45) · [第 6 讲笔记：最后一波工作](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=wave-tail)

</details>

## 12. 八张卡上都写着「本地第一个专家」，能一起归约吗？

把机房扩成八张卡、八位逻辑专家。先只看一个 MoE 层。第一排 R0–R3 各管两位，第二排 R4–R7 复制第一排的参数，处理另一批数据。沿用 t2 找 e0 和 e2 的选择：它会去找谁？e0 的梯度又该找谁？

<form class="rag-reel" id="moe-groups" tabindex="-1" aria-labelledby="moe-groups-title">
<div class="rag-toolbar">
<strong id="moe-groups-title">传向量的邻居，和合梯度的邻居</strong>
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
<figure class="diagram" id="moe-groups-full" title="横着找专家，竖着找副本"><img src="assets/moe-groups.svg" width="480" height="406" alt="两排各四张卡，R0 与 R1 分别有 e0 和 e2；R4 拿的是 e0、e1 的副本。" /></figure>
<p><strong>横着找专家，竖着找副本</strong>方格写的是全局专家编号。先找 R0 的第一个专家，再找第二排里和它参数身份相同的那一位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-groups-1" title="1 / 4　先按专家放置"><img src="assets/moe-groups-1.svg" width="480" height="406" alt="第一排依次放 01、23、45、67 四对专家。" /></figure>
<p><strong>先按专家放置</strong>四张卡分摊八套不同参数。每张卡都能把自己的第一位叫作本地 0，但那不是全局编号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-groups-2" title="2 / 4　让 t2 跑两条路"><img src="assets/moe-groups-2.svg" width="480" height="406" alt="第一排 t2 去 R0 的 e0、R1 的 e2。" /></figure>
<p><strong>让 t2 跑两条路</strong>这里按专家分发激活。两张卡各处理一个不同函数，算完按同一词元汇回。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-groups-3" title="3 / 4　第二排接另一批"><img src="assets/moe-groups-3.svg" width="480" height="406" alt="R4 到 R7 复制第一排对应的专家。" /></figure>
<p><strong>第二排接另一批</strong>R4 的 e0 用另一批数据得到自己的梯度。它没有帮第一排的 t2 再算一遍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-groups-4" title="4 / 4　只连同一参数"><img src="assets/moe-groups-4.svg" width="480" height="406" alt="R0 与 R4 的 e0 成对，R1 与 R5 的 e2 成对。" /></figure>
<p><strong>只连同一参数</strong>同一列的同一位才是副本。横着把 R0 的 e0 与 R1 的 e2 相加，会混掉两套参数。</p>
</div>
</div>
</form>

- **专家并行**（EP）分配不同专家。上一图每排是一个大小为 4 的组，去回搬的是被选中的激活和相应梯度。
- **专家数据并行**（EDP）复制同一逻辑专家。两排形成大小为 2 的副本关系，在对应参数上归约不同数据贡献或同步分片状态。
- **专家内张量并行**（ETP）把一位专家自己的矩阵再拆开。上图 ETP 为 1。若把它调到 2，两张卡共同算的是一个函数，不是两位专家投票。

<form class="rag-reel" id="moe-shard" tabindex="-1" aria-labelledby="moe-shard-title">
<div class="rag-toolbar">
<strong id="moe-shard-title">同样八张卡，改成两张合做一位</strong>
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
<figure class="diagram" id="moe-shard-full" title="同一个参数的切片也要对号"><img src="assets/moe-shard.svg" width="480" height="406" alt="每排两组，每组两卡。e0 的左右切片由 R0、R1 合作；R4、R5 分别复制它们。" /></figure>
<p><strong>同一个参数的切片也要对号</strong>改成每排两组，每组负责四位专家。下方放大 e0：哪两片要合输出，哪两片才合参数梯度？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="moe-shard-1" title="1 / 4　先给一位专家分列"><img src="assets/moe-shard-1.svg" width="480" height="406" alt="e0 的中间四列分别交给 R0 和 R1。" /></figure>
<p><strong>先给一位专家分列</strong>输入投影按中间维分列。两卡拿同一行输入，各自算出两列。这里的左右不是两个路由槽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="moe-shard-2" title="2 / 4　按同一维拆回投影"><img src="assets/moe-shard-2.svg" width="480" height="406" alt="R0 用回投影前两行，R1 用后两行。" /></figure>
<p><strong>按同一维拆回投影</strong>各自经过逐元素激活，再用自己对应的权重行算一份部分结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="moe-shard-3" title="3 / 4　把部分结果加起来"><img src="assets/moe-shard-3.svg" width="480" height="406" alt="同一标量的两个部分为 3 与 −1，相加得到 2。" /></figure>
<p><strong>把部分结果加起来</strong>这是为算完一个专家而做的通信。拼成两格、或按两位专家再乘一次门值，都不对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="moe-shard-4" title="4 / 4　另找同一片的副本"><img src="assets/moe-shard-4.svg" width="480" height="406" alt="R0 的左片与 R4 左片配对；R1 右片与 R5 右片配对。" /></figure>
<p><strong>另找同一片的副本</strong>复制组仍有两排。归约参数梯度要同时对上专家号和切片号，不能把一张矩阵的左右两片当成副本。</p>
</div>
</div>
</form>

图里的 3 和负 1 可以这样复算：设激活后的四个中间分量是 $(1,2,3,4)$，回投影某列是 $(1,1,1,-1)$。左片算 $1+2=3$，右片算 $3-4=-1$，合起来才是这一列的 2。

第一个布局是 $4\times1\times2=8$，第二个是 $2\times2\times2=8$，顺序都是 EP、ETP、EDP。增加 EP 可能降低每卡专家参数量，却增加远端分派；增加 ETP 能切开大矩阵，却可能让局部乘法太小。稠密注意力、路由器和共享专家不必沿用同一布局，不能拿全模型参数量直接除以 EP。

固定文档里的 **parallel folding** 允许分别描述注意力的 TP、CP、DP 和专家层的 ETP、EP、EDP；流水线维度另计。不能把某一布局的「EP 不得大于 DP」当成普遍定律。布局转换和检查点还要看版本与参数身份。[第 8 讲译稿 53:20–55:44：切专家还是切矩阵](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p50) · [第 8 讲笔记：切换布局](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=fold) · [分片训练与恢复](#/c/stanford-cs336-2026/lec/ext08?v=notes)

## 13. 换一张分派表，先查哪几处？

试着让某位专家一个词也收不到，再让 t5 的两条边去同一张远端卡。用彼此不同的专家输出检查：每条保留边恰好执行一次，拒绝的边不贡献，填充行不混入，每个原位置最终只有一行。比较单卡和多卡时，先固定路由、保留集合、权重约定和数值容差。若容量竞争已经改变，先问两边还在算同一个函数吗？

排查拖尾要逐批看每位专家的计数、空专家、最大值与均值、每卡的真实乘法与填充、每对收发量和节点出口。把路由、打包、通信、专家计算、逆排列和等待放到同一条时间线上。若为了提速改变了路由或提高了丢弃率，比较还须带上有效词元、保留分派、完整步时与任务质量，不能只报一个快了的内核。

<details><summary>1. 四列比例加起来是 2，是不是一定重复计数了？</summary>

不一定。若分母是 8 个词元，每个词元选两位，比例相加是 2。若分母是 16 条边，才应当相加为 1。

</details>

<details><summary>2. 有 16 个名额为什么会丢 3 条？两个「要」谁被拒？</summary>

e0 收到 7 条但只接 4 条，别处的空位不能替它做事。按原位置先拒的是 t4、t5、t6 的 e0 边；按图中的分数则拒 t2、t5、t6 的 e0 边。两个「要」都仍保留 e2。

</details>

<details><summary>3. 不丢边是不是也不填充、不跨卡、不拖尾？</summary>

都不是。原表全做仍有七条远端边，计算负载 11 比 5，按四行对齐还得补四行。

</details>

<details><summary>4. 已按正确的 split 收到八行，直接拼回四个字行吗？</summary>

不行。先恢复原位置和槽位，把各专家的输出与各自门值对应，乘一次并按原位置相加。交换 t2 与 t6 的某一份也可以保持形状不变。

</details>

<details><summary>5. 两卡各放两位，参数等大，计算一定各占一半吗？</summary>

原放置是 11 对 5。换搭档变成 9 对 7，但去程多两行。若每条边成本不同，还要看具体矩阵形状和内核。

</details>

<details><summary>6. 为何不能把所有卡的本地 0 号专家直接做 all-reduce？</summary>

本地序号不是参数身份。第一种八卡布局中 R0 的 e0 匹配 R4 的 e0，不匹配 R1 的 e2；第二种布局还要对上同一切片。通信正常结束也不能证明参数匹配正确。

</details>

## 来源与版本

- Tatsunori Hashimoto，Stanford CS336 Spring 2026，[第 4 讲](#/c/stanford-cs336-2026/lec/lec04?v=notes)与[第 8 讲](#/c/stanford-cs336-2026/lec/lec08?v=notes)。对照第 4 讲第 40–47 页的均衡、通信和丢弃，第 8 讲第 50–51 页的 EP 与 TP。Switch Transformers 和 DeepSeek-V3 的阅读与适用范围见[第 4 讲资料](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=balance)。
- NVIDIA，[Megatron Core MoE](https://github.com/NVIDIA/Megatron-LM/blob/05c4a8ba04e2d3422f56ffdda7ff2059da431e18/megatron/core/transformer/moe/README.md)，固定于 2026-11-14，晚于学期。选读 Router and Load Balancing、Token Dispatching、MoE Parallel Folding、MoE Arguments Reference。用于机制与参数名，不是课堂版本或 A2 依赖。分派表对 allgather 同时写了汇集到每卡和无需跨卡移动；不能据此把远端收集算作免费。
- PyTorch，[Distributed communication package 2.9](https://docs.pytorch.org/docs/2.9/distributed.html#torch.distributed.all_to_all_single)，文内源码指向 v2.9.1；选读 Groups、同步与异步语义及不等长 split。NVIDIA，[NCCL 2.32.3 Collective Operations](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html)，对照 AllGather 与等长 AlltoAll。
- 文档是编者补充。八字路由、门值、容量顺序、矩阵、拍数及八卡位置均为独立教学例，不代表某后端的实现、默认策略或性能。课程与实验边界见[公共资料](#/c/stanford-cs336-2026)和[A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。
