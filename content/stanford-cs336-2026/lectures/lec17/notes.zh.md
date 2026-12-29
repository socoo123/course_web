---
source: Stanford CS336 · Spring 2026 · Percy Liang · Lecture 17 · Alignment - Multimodality
video: Stanford Online · 26FtD08ZpOU · 77:39
license: 电影票、数值示范、分步图均为编者原创。课堂、论文及其数据归各自权利人，版本与许可见页底。
status: 时间按英文字幕定位，未核音。算例演示机制，不是模型跑分；论文记录和自拟数值分列。
---

# 会认电影票，为什么还会把人带错排？

你和朋友各有一张电影票。票种、开场时间、影厅全一样。你的是 **J7**，朋友的是 **I7**。模型看了两张照片，都能答出“这是今晚八点的电影票”。你问“哪张是我的？”，它也很有把握地选了第一张。

先别问模型有多大。两张图进入模型之前，都被裁成了正方形。**如果交换两张票，模型有没有机会改变答案？**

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

<form class="rag-reel" id="ticket-edge" tabindex="-1" aria-labelledby="ticket-edge-title">
<div class="rag-toolbar">
<strong id="ticket-edge-title">那一小钩还在输入里吗？</strong>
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
<figure class="diagram" id="ticket-edge-full" title="那一小钩还在输入里吗？"><img src="assets/diagrams/ticket-edge.svg" width="500" height="390" alt="中央都是 2 厅、20:00，只有右侧票根不同。先猜，保住中间一半，是让问题更难，还是让它无解？" /></figure>
<p><strong>把两张票并排看</strong>中央都是 2 厅、20:00，只有右侧票根不同。先猜，保住中间一半，是让问题更难，还是让它无解？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ticket-edge-1" title="1 / 4　只差票根"><img src="assets/diagrams/ticket-edge-1.svg" width="500" height="390" alt="甲票是 J7，乙票是 I7。两图宽 448、高 224。其他像素相同，座号全部在横向 360 到 416 之间。" /></figure>
<p><strong>只差票根</strong>甲票是 J7，乙票是 I7。两图宽 448、高 224。其他像素相同，座号全部在横向 360 到 416 之间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ticket-edge-2" title="2 / 4　把裁框放到中央"><img src="assets/diagrams/ticket-edge-2.svg" width="500" height="390" alt="短边已经是 224。居中保留宽 224 的窗口，左右各去掉 112。右边界只有 336，够不到座号。" /></figure>
<p><strong>把裁框放到中央</strong>短边已经是 224。居中保留宽 224 的窗口，左右各去掉 112。右边界只有 336，够不到座号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ticket-edge-3" title="3 / 4　交换也看不出来"><img src="assets/diagrams/ticket-edge-3.svg" width="500" height="390" alt="两张裁后的图片逐像素相同。即使后面的编码器没有任何损失，也不能从这些像素恢复谁是 J7。" /></figure>
<p><strong>交换也看不出来</strong>两张裁后的图片逐像素相同。即使后面的编码器没有任何损失，也不能从这些像素恢复谁是 J7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ticket-edge-4" title="4 / 4　把右半张也送进去"><img src="assets/diagrams/ticket-edge-4.svg" width="500" height="390" alt="保留整体缩略图，再单独读右半张。窗口从 224 到 448，两种座号终于有机会被分开。看得到还不保证读得对。" /></figure>
<p><strong>把右半张也送进去</strong>保留整体缩略图，再单独读右半张。窗口从 224 到 448，两种座号终于有机会被分开。看得到还不保证读得对。</p>
</div>
</div>
</form>

假定没有文件名、先后次序等暗示，票随机摆放。只给两份一模一样的裁剪结果，任何只靠它们选一张的办法，平均最多猜对一半。**信息没进来，和信息进来了却没用上，是两种错。** 第一个问题应改裁剪；第二个才轮到表示和训练。

[课堂 09:36–10:55：为什么原先敢裁中心](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=crop) · [37:05–39:36：整页和局部两条路](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=paper-tiles)

## 1. 一张票，在模型里算一个东西还是很多个？

看一眼就能说“电影票”，不代表记住右端每一笔。视觉模型也有两种读法：

- **拿整图去找配文**：给整张图一个向量，也就是一排可以拿来比较的数。两张票很相像，表示接近可能正合需要。
- **拿局部去回答座号**：先保留一张网格，每个位置一排数，再让问题决定去哪里读。把整图向量复印几十份，恢复不出原来的位置差异。

原始图块是像素。用边长 14 的块切 RGB 图片，每块有 14 × 14 × 3 = 588 个颜色分量。把每块换成相同宽度的一排数，加上它所在位置，再让各块相互读信息，就是视觉 Transformer 的起点。**视觉词元**（visual token）指序列中的一个位置，不必先给它分配一个文字词表编号。

<form class="rag-reel" id="grid-merge" tabindex="-1" aria-labelledby="grid-merge-title">
<div class="rag-toolbar">
<strong id="grid-merge-title">一张 224 方图，最后怎么数出 66？</strong>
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
<figure class="diagram" id="grid-merge-full" title="一张 224 方图，最后怎么数出 66？"><img src="assets/diagrams/grid-merge.svg" width="500" height="390" alt="对同一张已经保住票根的方图，切块后数、合并后数、加上首尾标记再数，得到三个不同答案。" /></figure>
<p><strong>三种计数单位</strong>对同一张已经保住票根的方图，切块后数、合并后数、加上首尾标记再数，得到三个不同答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grid-merge-1" title="1 / 4　先把尺子摆对"><img src="assets/diagrams/grid-merge-1.svg" width="500" height="390" alt="边长 224，沿一边每 14 个像素切一次，共 16 个间隔。此时只数了一条边。" /></figure>
<p><strong>先把尺子摆对</strong>边长 224，沿一边每 14 个像素切一次，共 16 个间隔。此时只数了一条边。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grid-merge-2" title="2 / 4　再切另一边"><img src="assets/diagrams/grid-merge-2.svg" width="500" height="390" alt="16 行、16 列，一共 256 个图块。框起来的四格是相邻的 2 × 2，而不是同一行里连续四格。" /></figure>
<p><strong>再切另一边</strong>16 行、16 列，一共 256 个图块。框起来的四格是相邻的 2 × 2，而不是同一行里连续四格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grid-merge-3" title="3 / 4　小方块合并"><img src="assets/diagrams/grid-merge-3.svg" width="500" height="390" alt="每个 2 × 2 邻域输出一个位置，横竖各减半。8 × 8 是 64 个内容位置。" /></figure>
<p><strong>小方块合并</strong>每个 2 × 2 邻域输出一个位置，横竖各减半。8 × 8 是 64 个内容位置。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grid-merge-4" title="4 / 4　把整图的两个端点补上"><img src="assets/diagrams/grid-merge-4.svg" width="500" height="390" alt="按 Qwen2-VL 的这个例子，整张图只加一次开始、一次结束。1 + 64 + 1 = 66。边界不携带新像素。" /></figure>
<p><strong>把整图的两个端点补上</strong>按 Qwen2-VL 的这个例子，整张图只加一次开始、一次结束。1 + 64 + 1 = 66。边界不携带新像素。</p>
</div>
</div>
</form>

这里替你把课堂略过的一步补上了。Qwen2-VL 报告 §2.1 明写两个视觉边界标记。**64 是内容，66 是带边界的一段。** 换成 336 × 336 而仍每 14 像素切一块，未合并网格是 24 × 24 = 576，比 256 多到 2.25 倍。不要把某个报告的合并与加标记规则套给所有 ViT。

[课堂 12:36–16:24：块和位置问题](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=patches) · [50:13–50:59：讲义上的 66](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=merge) · [资料：哪一种塔用平均查询](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=tower-readout)

## 2. CLIP 会在两张票和两段话之间做什么选择？

现在右侧读得到了。把甲跟“J7 座的票”放成一对，把乙跟“I7 座的票”放成另一对。训练时不让模型先写一句话，只让它认出拍档。

图像和文字分别编码，各自投影到共同宽度，再把向量缩到单位长度。两方向越接近，点积越大。乘一个正尺度得到**分数**，再取指数得到能分配的**份数**。下面直接给出份数，别再对图里的 4、1、2、3 取指数。

<form class="rag-reel" id="ticket-pairs" tabindex="-1" aria-labelledby="ticket-pairs-title">
<div class="rag-toolbar">
<strong id="ticket-pairs-title">同一格为什么既占八成，又只占三分之二？</strong>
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
<figure class="diagram" id="ticket-pairs-full" title="同一格为什么既占八成，又只占三分之二？"><img src="assets/diagrams/ticket-pairs.svg" width="500" height="390" alt="每行固定一张票选配文，每列固定一句配文选票。左上角始终是 4 份，邻居却随问题而变。" /></figure>
<p><strong>先指出谁在竞争</strong>每行固定一张票选配文，每列固定一句配文选票。左上角始终是 4 份，邻居却随问题而变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ticket-pairs-1" title="1 / 4　只有一对时"><img src="assets/diagrams/ticket-pairs-1.svg" width="500" height="390" alt="甲只遇到 J7 这句话。四份全归唯一选项，不管分数好坏，两个方向都是满分。" /></figure>
<p><strong>只有一对时</strong>甲只遇到 J7 这句话。四份全归唯一选项，不管分数好坏，两个方向都是满分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ticket-pairs-2" title="2 / 4　加入第二对"><img src="assets/diagrams/ticket-pairs-2.svg" width="500" height="390" alt="横排是图，竖列是配文。甲对两句是 4、1，乙是 2、3。配好的两格在对角线上。" /></figure>
<p><strong>加入第二对</strong>横排是图，竖列是配文。甲对两句是 4、1，乙是 2、3。配好的两格在对角线上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ticket-pairs-3" title="3 / 4　固定一张票"><img src="assets/diagrams/ticket-pairs-3.svg" width="500" height="390" alt="在甲这一行，J7 占 4 ÷ 5 = 80%。乙那一行的目标是 I7，占 3 ÷ 5 = 60%。" /></figure>
<p><strong>固定一张票</strong>在甲这一行，J7 占 4 ÷ 5 = 80%。乙那一行的目标是 I7，占 3 ÷ 5 = 60%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ticket-pairs-4" title="4 / 4　固定一句话"><img src="assets/diagrams/ticket-pairs-4.svg" width="500" height="390" alt="J7 这列有甲的 4 份、乙的 2 份，甲占 4 ÷ 6。I7 这列乙占 3 ÷ 4。不是把上一步的概率转置一下。" /></figure>
<p><strong>固定一句话</strong>J7 这列有甲的 4 份、乙的 2 份，甲占 4 ÷ 6。I7 这列乙占 3 ÷ 4。不是把上一步的概率转置一下。</p>
</div>
</div>
</form>

这就是 CLIP 的双向训练。一批有 N 对，形成 N² 个分数，做 **2N 道选择题**。哪怕甲和第一段话的相似度一动不动，加入乙也能改变甲的训练信号。单独训练两次“一张图加一句话”，跟合起来训练一次，不等价。

<details><summary>把四道题合成一个损失，为什么不是把四个概率直接平均？</summary>

设 $u_i$ 是第 i 张图的单位向量，$v_j$ 是第 j 段文字的单位向量。温度 $\tau$ 为正，分数与份数分别是 $s_{ij}=u_i^\top v_j/\tau$、$a_{ij}=\exp(s_{ij})$。本例给的是

$$
A=\begin{bmatrix}4&1\\2&3\end{bmatrix}.
$$

每道题记真实选项概率的负对数，概率很低时罚得格外重。用自然对数，四题等权：

$$
\mathcal L=-\tfrac14\log\left(\tfrac45\cdot\tfrac35\cdot\tfrac46\cdot\tfrac34\right)
=-\tfrac14\log(0.24)\approx0.356779.
$$

N = 1 时分子分母相同，损失无论怎样都为 0，对唯一分数的梯度也为 0。N = 10 已有负例，效果未必理想，却没有这个恒等式。想看双向梯度从哪儿来，读[资料的行列交叉](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=joint-pressure)。

</details>

再把两张票的配文都改成“今晚八点的电影票”。两段都没错，但数据仍只把原来的拍档标为正例。这叫**假负例**。若文本编码结果完全相同，图找字就只能打平。真实网页上的替代文字还可能根本没写座号。多收图片不保证多收到了区分座号的监督。

图像增强告诉模型“这张票变亮一点仍是同一张票”，语言却有机会把照片不同的两张票归入同一概念。反过来，若你把恰好需要辨认的票根剪掉，还强求表示不变，模型可能学会忽略关键笔画。

[课堂 05:53–08:15：矩阵与投影](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=clip-matrix) · [10:55–12:36：增强问答](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=augment) · [18:43–21:24：狗的描述与预测整句](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=dogs)

## 3. 加一句没错的描述，为什么反而选错了？

训练好以后，可以用文字临时造一个分类器：先把候选说明各编码一次，缓存起来，来一张图就比较一轮。没有用这批票的标注去拟合新分类头，这里叫**零样本分类**。不等于预训练从没遇到过电影票。

<form class="rag-reel" id="candidate" tabindex="-1" aria-labelledby="candidate-title">
<div class="rag-toolbar">
<strong id="candidate-title">甲的 J7 得分没变，怎么就不再是第一？</strong>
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
<figure class="diagram" id="candidate-full" title="甲的 J7 得分没变，怎么就不再是第一？"><img src="assets/diagrams/candidate.svg" width="500" height="390" alt="现在提问的是“座号是什么”。第三个选项描述整张票，虽然也成立，却没有回答座号。" /></figure>
<p><strong>试着改一次选项</strong>现在提问的是“座号是什么”。第三个选项描述整张票，虽然也成立，却没有回答座号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="candidate-1" title="1 / 4　先摆上两种座号"><img src="assets/diagrams/candidate-1.svg" width="500" height="390" alt="甲给 J7 四份，给 I7 一份。两项比较时，J7 是第一名。" /></figure>
<p><strong>先摆上两种座号</strong>甲给 J7 四份，给 I7 一份。两项比较时，J7 是第一名。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="candidate-2" title="2 / 4　换成同一把百分尺"><img src="assets/diagrams/candidate-2.svg" width="500" height="390" alt="五份平分整条带，每份两成。J7 占 80%，这个数以两个选项为条件。" /></figure>
<p><strong>换成同一把百分尺</strong>五份平分整条带，每份两成。J7 占 80%，这个数以两个选项为条件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="candidate-3" title="3 / 4　加入一个更宽的类别"><img src="assets/diagrams/candidate-3.svg" width="500" height="390" alt="“电影票”拿到五份。原来的四份和一份都没变，候选总量从五变成了十。" /></figure>
<p><strong>加入一个更宽的类别</strong>“电影票”拿到五份。原来的四份和一份都没变，候选总量从五变成了十。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="candidate-4" title="4 / 4　再用百分尺"><img src="assets/diagrams/candidate-4.svg" width="500" height="390" alt="三个选项依次是 40%、10%、50%。J7 的原分数没变，只因出题范围变了，排名和占比都变了。" /></figure>
<p><strong>再用百分尺</strong>三个选项依次是 40%、10%、50%。J7 的原分数没变，只因出题范围变了，排名和占比都变了。</p>
</div>
</div>
</form>

这时应该修问题，而不是要求模型对 J7 “更自信”。只给 J7 和 I7，即便送来的是空白纸，二选一也会给个结果。加入“看不清”这个类别也不自动完成拒答校准，仍要拿真有遮挡的票检验。

[课堂 17:18–18:43：零样本回翻](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=zero-shot) · [资料：提示先合向量还是先合概率](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=prompt-mean) · [选读：改一个标签怎样改变错误](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=label-risk)

## 4. 不让一行加起来等于 1，还要交换负例吗？

把甲和 J7 放到设备一，把乙和 I7 放到设备二。改成每一格独立回答“配还是不配”，这就是 SigLIP 的关键变化。**可以分开算一格，不等于只算对角格。**

<form class="rag-reel" id="remote-pairs" tabindex="-1" aria-labelledby="remote-pairs-title">
<div class="rag-toolbar">
<strong id="remote-pairs-title">把图片留在原处，只交换两段文字</strong>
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
<figure class="diagram" id="remote-pairs-full" title="把图片留在原处，只交换两段文字"><img src="assets/diagrams/remote-pairs.svg" width="500" height="390" alt="两张图，两段话。绿色格是原配对，橙色格是交叉配对。先遮住两台设备之间的连线，想想哪两格永远算不到。" /></figure>
<p><strong>给四个组合都记账</strong>两张图，两段话。绿色格是原配对，橙色格是交叉配对。先遮住两台设备之间的连线，想想哪两格永远算不到。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remote-pairs-1" title="1 / 4　各拿一对"><img src="assets/diagrams/remote-pairs-1.svg" width="500" height="390" alt="设备一有甲、J7；设备二有乙、I7。下方四个待算位置按设备分成两列，每台只保留自己的那张图。" /></figure>
<p><strong>各拿一对</strong>设备一有甲、J7；设备二有乙、I7。下方四个待算位置按设备分成两列，每台只保留自己的那张图。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remote-pairs-2" title="2 / 4　先算本地正例"><img src="assets/diagrams/remote-pairs-2.svg" width="500" height="390" alt="甲对 J7、乙对 I7，两个对角格各记一次。总损失里已经有两个正例，却还没有一个负例。" /></figure>
<p><strong>先算本地正例</strong>甲对 J7、乙对 I7，两个对角格各记一次。总损失里已经有两个正例，却还没有一个负例。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remote-pairs-3" title="3 / 4　交换文字表示"><img src="assets/diagrams/remote-pairs-3.svg" width="500" height="390" alt="甲和乙都留在原地，J7 和 I7 的表示跨过去。已经算完的对角格不重算。" /></figure>
<p><strong>交换文字表示</strong>甲和乙都留在原地，J7 和 I7 的表示跨过去。已经算完的对角格不重算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remote-pairs-4" title="4 / 4　补齐远端负例"><img src="assets/diagrams/remote-pairs-4.svg" width="500" height="390" alt="甲对 I7、乙对 J7 现在都能计算。累计四格再按原始配对数归一化，和只保留两格不是同一目标。" /></figure>
<p><strong>补齐远端负例</strong>甲对 I7、乙对 J7 现在都能计算。累计四格再按原始配对数归一化，和只保留两格不是同一目标。</p>
</div>
</div>
</form>

CLIP 的行列分母牵动整批；SigLIP 在每格做带符号的二分类。后者可以把新到的块算完就加到和里，不必一次存整张分数表。要复现全体配对，跨设备特征及相应梯度仍得流动；算过的格数也没有从 N² 神奇地变成 N。

<details><summary>沿用 4、1、2、3 四份，删去两个负例会少算多少？</summary>

为便于比较，假定 SigLIP 的最终分数恰好也是那四个份数的自然对数；现实里它另有可学尺度和偏置。设 $y$ 对正例取 $+1$，负例取 $-1$。按论文算法 1 的符号写：

$$
s=\exp(t')u^\top v+b,\qquad \ell=\log(1+\exp(-ys)).
$$

正例份数为 $a$，代价是 $\log(1+1/a)$；负例则是 $\log(1+a)$。按论文伪代码，所有格的和除以原配对数 2：

| 哪一步 | 加进来的项 | 对总损失的贡献 |
| --- | --- | ---: |
| 本地两格 | $[\log(5/4)+\log(4/3)]/2$ | 0.255413 |
| 交换后两格 | $[\log 2+\log 3]/2$ | 0.895880 |
| 全部 | $\log(10)/2$ | 1.151293 |

不要拿它同上节的 0.356779 比大小来决定哪一个模型好。两套题的计分办法不同。删负例还改变正负比例，除非把抽样和校正权重讲清，不能保证只是方差变大。原论文对小批的实验与百万级实验也不是同一个配置。

</details>

[课堂 22:37–24:54：正负号与采样问答](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=sig-code) · [26:24–28:37：三卡各四对的轮换](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=ring) · [课堂对比的实验边界](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=small-batch)

## 5. 要它回答“第几排”，只会打分不够

如果每次都得把所有可能回答预先写进选项，遇到“请把两张票的座号按顺序抄给我”就很笨重了。换一种接法：**留下视觉塔里的网格，接到已经会写字的语言模型上。**

<form class="rag-reel" id="carry" tabindex="-1" aria-labelledby="carry-title">
<div class="rag-toolbar">
<strong id="carry-title">两块图像特征怎样跟问题坐到一起？</strong>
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
<figure class="diagram" id="carry-full" title="两块图像特征怎样跟问题坐到一起？"><img src="assets/diagrams/carry.svg" width="500" height="390" alt="把右端两个局部简写为两行数。连到语言模型，目的是帮助它写 J7，不是强迫第一块直接等于字母 J。" /></figure>
<p><strong>输入是数，答案才是字</strong>把右端两个局部简写为两行数。连到语言模型，目的是帮助它写 J7，不是强迫第一块直接等于字母 J。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="carry-1" title="1 / 4　保留两个位置"><img src="assets/diagrams/carry-1.svg" width="500" height="390" alt="示范网格只留两格，每格两个分量。上格写成 (1, 0)，下格写成 (0, 2)。它们不是词编号。" /></figure>
<p><strong>保留两个位置</strong>示范网格只留两格，每格两个分量。上格写成 (1, 0)，下格写成 (0, 2)。它们不是词编号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="carry-2" title="2 / 4　同一把尺改宽度"><img src="assets/diagrams/carry-2.svg" width="500" height="390" alt="两格都使用同一条规则，把 (a, b) 换成 (a, b, a−b)。变的是每行的宽度，位置仍是两个。" /></figure>
<p><strong>同一把尺改宽度</strong>两格都使用同一条规则，把 (a, b) 换成 (a, b, a−b)。变的是每行的宽度，位置仍是两个。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="carry-3" title="3 / 4　接上文字条件"><img src="assets/diagrams/carry-3.svg" width="500" height="390" alt="两行视觉向量后接问题的两格文字嵌入，四个位置现在一样宽。没有为图像反查最近的单词。" /></figure>
<p><strong>接上文字条件</strong>两行视觉向量后接问题的两格文字嵌入，四个位置现在一样宽。没有为图像反查最近的单词。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="carry-4" title="4 / 4　轮到模型写字"><img src="assets/diagrams/carry-4.svg" width="500" height="390" alt="从问题末端预测 J，已有 J 再预测 7，然后停止。这里假设 J 和 7 各占一格，视觉位置不是待抄的目标。" /></figure>
<p><strong>轮到模型写字</strong>从问题末端预测 J，已有 J 再预测 7，然后停止。这里假设 J 和 7 各占一格，视觉位置不是待抄的目标。</p>
</div>
</div>
</form>

这道接缝叫**投影器**。随便一组权重也能把宽度凑对，但它送出的信号未必有用。初代 LLaVA 的办法是先固定已有的视觉塔和语言模型，只让投影器学；再让投影器与语言模型一起学怎样照问题作答。第二步仍固定视觉塔。

先学的目标是现成图像描述，后面聊天分支换成合成指令；前者不是在优化 CLIP 的双向匹配。教师只看图注和框，若里面从没写过 J 和 I 的差别，别指望合成答案可靠地替你补出座号。[核对数据与两阶段](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=train-forks)

<form class="rag-reel" id="freeze-path" tabindex="-1" aria-labelledby="freeze-path-title">
<div class="rag-toolbar">
<strong id="freeze-path-title">固定了语言模型，错误怎么还能传回去？</strong>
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
<figure class="diagram" id="freeze-path-full" title="固定了语言模型，错误怎么还能传回去？"><img src="assets/diagrams/freeze-path.svg" width="500" height="390" alt="把复杂系统缩成三个数。输入 2，投影乘子从 0.50 改成 0.56，固定读出始终乘 3。目标是 4。它不是实际的座号模型。" /></figure>
<p><strong>别把冻结画成断路</strong>把复杂系统缩成三个数。输入 2，投影乘子从 0.50 改成 0.56，固定读出始终乘 3。目标是 4。它不是实际的座号模型。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="freeze-path-1" title="1 / 4　先送入一个局部信号"><img src="assets/diagrams/freeze-path-1.svg" width="500" height="390" alt="视觉值 2 到达投影器。这里仅允许中间的 w 变化，读出端的 3 不更新。" /></figure>
<p><strong>先送入一个局部信号</strong>视觉值 2 到达投影器。这里仅允许中间的 w 变化，读出端的 3 不更新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="freeze-path-2" title="2 / 4　正向算到答案"><img src="assets/diagrams/freeze-path-2.svg" width="500" height="390" alt="2 乘 0.5 得 1，再乘 3 得 3。与目标 4 相比少了 1。" /></figure>
<p><strong>正向算到答案</strong>2 乘 0.5 得 1，再乘 3 得 3。与目标 4 相比少了 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="freeze-path-3" title="3 / 4　把差值往回传"><img src="assets/diagrams/freeze-path-3.svg" width="500" height="390" alt="用半个平方误差。输出导数是 −1，穿过固定的乘 3 变成 −3，再乘输入 2，得到对 w 的导数 −6。" /></figure>
<p><strong>把差值往回传</strong>用半个平方误差。输出导数是 −1，穿过固定的乘 3 变成 −3，再乘输入 2，得到对 w 的导数 −6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="freeze-path-4" title="4 / 4　只改中间的数"><img src="assets/diagrams/freeze-path-4.svg" width="500" height="390" alt="学习率 0.01，w 从 0.50 到 0.56。再走一遍，读数从 3 到 3.36，固定的乘 3 没有动。" /></figure>
<p><strong>只改中间的数</strong>学习率 0.01，w 从 0.50 到 0.56。再走一遍，读数从 3 到 3.36，固定的乘 3 没有动。</p>
</div>
</div>
</form>

<details><summary>冻结参数、保留计算图和更新参数，各管什么？</summary>

设固定的视觉值是 $z$，语言模型简化成固定读出乘子 $c$。损失 $L=(cwz-4)^2/2$。代入 $z=2,c=3,w=0.5$，有

$$
\frac{\partial L}{\partial w}=(cwz-4)cz=-6,\qquad w'=0.5-0.01(-6)=0.56.
$$

更新前后损失为 0.5 和 0.2048。读出乘子可以不存参数梯度，但其输入导数必须在。若把从投影到损失之间的运算整体放到不记录梯度的区域，w 就收不到信号。相反，完全固定且位于 w 上游的视觉塔，在不求像素梯度时可以只提供特征值。真实模型的回答损失是自回归交叉熵，平方误差只是用来把链式法则放大给你看。

[继续推张量和梯度](#/c/stanford-cs336-2026/lec/ext15?v=notes) · [资料：助手回答在哪一格计分](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=answer-shift)

</details>

[课堂 28:37–35:25：从 CLIP 到视觉助手](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=connector) · [63:00–64:00：预训练过才有这个固定接口](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=align-ask)

## 6. 它真的读票了吗？先做三次小改动

先让模型只看一张甲票，问“座号？”答 J7。这个结果既符合看图，也符合碰巧猜中。要排除后者，一次只改一样东西。

<form class="rag-reel" id="swap-test" tabindex="-1" aria-labelledby="swap-test-title">
<div class="rag-toolbar">
<strong id="swap-test-title">先想好应该怎样变，再换输入</strong>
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
<figure class="diagram" id="swap-test-full" title="先想好应该怎样变，再换输入"><img src="assets/diagrams/swap-test.svg" width="500" height="390" alt="比较座号、问题和可见区域。图里写的是我们希望观察到的反应，不是某个模型已经给出的答案。" /></figure>
<p><strong>把“答对一次”拆成三道对照</strong>比较座号、问题和可见区域。图里写的是我们希望观察到的反应，不是某个模型已经给出的答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="swap-test-1" title="1 / 4　立一条基准"><img src="assets/diagrams/swap-test-1.svg" width="500" height="390" alt="甲票右端是 J7，二号厅。先问座号，正确回答是 J7。只有这项，尚不能证明模型依赖图片。" /></figure>
<p><strong>立一条基准</strong>甲票右端是 J7，二号厅。先问座号，正确回答是 J7。只有这项，尚不能证明模型依赖图片。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="swap-test-2" title="2 / 4　只换右端"><img src="assets/diagrams/swap-test-2.svg" width="500" height="390" alt="换乙，问题不动。放大看，左下的小钩消失了，正确回答应变成 I7。若模型坚持说 J7，先检查视觉线索有没有传到回答端。" /></figure>
<p><strong>只换右端</strong>换乙，问题不动。放大看，左下的小钩消失了，正确回答应变成 I7。若模型坚持说 J7，先检查视觉线索有没有传到回答端。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="swap-test-3" title="3 / 4　只换问题"><img src="assets/diagrams/swap-test-3.svg" width="500" height="390" alt="仍给乙，把问题换成“几号厅”。答案应改成 2；继续抄 I7，说明会读字不等于听指令。" /></figure>
<p><strong>只换问题</strong>仍给乙，把问题换成“几号厅”。答案应改成 2；继续抄 I7，说明会读字不等于听指令。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="swap-test-4" title="4 / 4　让正确答案不可见"><img src="assets/diagrams/swap-test-4.svg" width="500" height="390" alt="回到第 2 步的问法，另开一次对话，只把乙票根遮住。若不提供别的线索，合适的反应是说明看不清，不能把一次猜中当作看见了。" /></figure>
<p><strong>让正确答案不可见</strong>回到第 2 步的问法，另开一次对话，只把乙票根遮住。若不提供别的线索，合适的反应是说明看不清，不能把一次猜中当作看见了。</p>
</div>
</div>
</form>

会按问题改变输出，仍不等于完成了偏好或安全对齐。图文谁跟谁配、视觉信号怎么接进已有语言模型、什么回答值得偏好，是三个不同目标。[第 15 讲](#/c/stanford-cs336-2026/lec/lec15?v=notes)、[第 16 讲](#/c/stanford-cs336-2026/lec/lec16?v=notes)与[后训练补充](#/c/stanford-cs336-2026/lec/ext14?v=notes)另谈后者。

<form class="rag-reel" id="two-cards" tabindex="-1" aria-labelledby="two-cards-title">
<div class="rag-toolbar">
<strong id="two-cards-title">再给一张价目表，读对两张图就够吗？</strong>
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
<figure class="diagram" id="two-cards-full" title="再给一张价目表，读对两张图就够吗？"><img src="assets/diagrams/two-cards.svg" width="500" height="390" alt="给两张同排的票计价。第一幅图告诉你排号与张数，第二幅图才给单价。两步识别都对，也可能在最后算错。" /></figure>
<p><strong>把取数和计算分开</strong>给两张同排的票计价。第一幅图告诉你排号与张数，第二幅图才给单价。两步识别都对，也可能在最后算错。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-cards-1" title="1 / 4　从票面读条件"><img src="assets/diagrams/two-cards-1.svg" width="500" height="390" alt="另买两张 J 排的票，先只给购票单。能读到 J 和 2 张，单价却还没有出现。" /></figure>
<p><strong>从票面读条件</strong>另买两张 J 排的票，先只给购票单。能读到 J 和 2 张，单价却还没有出现。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-cards-2" title="2 / 4　加入价目表"><img src="assets/diagrams/two-cards-2.svg" width="500" height="390" alt="第二张图里 I 排 59 元，J 排 63 元。先定位 J 所在的行，不要因为 I 排在上面就拿走 59。" /></figure>
<p><strong>加入价目表</strong>第二张图里 I 排 59 元，J 排 63 元。先定位 J 所在的行，不要因为 I 排在上面就拿走 59。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-cards-3" title="3 / 4　把关联键带过来"><img src="assets/diagrams/two-cards-3.svg" width="500" height="390" alt="从购票单的 J 连到价目表的 J，读出 63。到这里检验的是跨图取数，尚未检验乘法。" /></figure>
<p><strong>把关联键带过来</strong>从购票单的 J 连到价目表的 J，读出 63。到这里检验的是跨图取数，尚未检验乘法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-cards-4" title="4 / 4　单独验算"><img src="assets/diagrams/two-cards-4.svg" width="500" height="390" alt="两张各 63 元，合计 126 元。读成 I 排会得到 118 元；取数对但乘错，也会交出错误总价。" /></figure>
<p><strong>单独验算</strong>两张各 63 元，合计 126 元。读成 I 排会得到 118 元；取数对但乘错，也会交出错误总价。</p>
</div>
</div>
</form>

这正是看演示时容易放过的错误。课堂那道扇形保险题，模型从两张图取到了角度、半径、单价，给出了像样的解题步骤，结果却算错了。[回到 43:30–44:09 自己查算](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=sector)。几个成功例子也不能替代独立测试集；还要逐项查是否真的出现了新组合、是否同训练数据重叠。

## 7. 读得细和读得多，怎么分同一笔预算？

有票根要看，刚才用了全景加局部。现在再加一张表、一个验票视频。能不能每一帧都照单张大图的规格读？

<form class="rag-reel" id="tile-cost" tabindex="-1" aria-labelledby="tile-cost-title">
<div class="rag-toolbar">
<strong id="tile-cost-title">同样一笔上下文，给一张图还是三十二帧？</strong>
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
<figure class="diagram" id="tile-cost-full" title="同样一笔上下文，给一张图还是三十二帧？"><img src="assets/diagrams/tile-cost.svg" width="500" height="390" alt="下面用 OneVision 论文图 3 的分配示例。三种输入都在数千位置量级，具体上限并不相同。" /></figure>
<p><strong>比较视觉内容的长度</strong>下面用 OneVision 论文图 3 的分配示例。三种输入都在数千位置量级，具体上限并不相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tile-cost-1" title="1 / 4　单图保细节"><img src="assets/diagrams/tile-cost-1.svg" width="500" height="390" alt="一幅全景加最多九块，每份 729 个位置。十份共 7,290。若这张票只分两块，加全景则是 2,187。" /></figure>
<p><strong>单图保细节</strong>一幅全景加最多九块，每份 729 个位置。十份共 7,290。若这张票只分两块，加全景则是 2,187。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tile-cost-2" title="2 / 4　多图保数量"><img src="assets/diagrams/tile-cost-2.svg" width="500" height="390" alt="十二张各给 729，不再为每一张都配九份局部。共 8,748 个位置。" /></figure>
<p><strong>多图保数量</strong>十二张各给 729，不再为每一张都配九份局部。共 8,748 个位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tile-cost-3" title="3 / 4　视频先看不压的代价"><img src="assets/diagrams/tile-cost-3.svg" width="500" height="390" alt="如果三十二帧也都给 729，单视觉部分就要 23,328。这个假设是为了比较，不是论文配置。" /></figure>
<p><strong>视频先看不压的代价</strong>如果三十二帧也都给 729，单视觉部分就要 23,328。这个假设是为了比较，不是论文配置。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tile-cost-4" title="4 / 4　再降每帧的代价"><img src="assets/diagrams/tile-cost-4.svg" width="500" height="390" alt="每帧变成 196，三十二帧只需 6,272。长度省下了，右端一小钩是否仍能分清要另测。" /></figure>
<p><strong>再降每帧的代价</strong>每帧变成 196，三十二帧只需 6,272。长度省下了，右端一小钩是否仍能分清要另测。</p>
</div>
</div>
</form>

与中心裁剪相比，分块允许模型观察票根。超过预算后再插值，也可能损失笔画。不同阶段的数据和可训练模块同样重要：OneVision 先只训投影器，接下来全模型学习知识和指令。**不要把初代 LLaVA 的冻结表抄给下一代。**

先算需要看多少格，再问这些格子彼此比较多少次。把纸横过来写上所有位置，在左边再写一遍，每个交点代表一次可能的比较。

<form class="rag-reel" id="length-cost" tabindex="-1" aria-labelledby="length-cost-title">
<div class="rag-toolbar">
<strong id="length-cost-title">帧数乘四，注意力的方格数也只乘四吗？</strong>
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
<figure class="diagram" id="length-cost-full" title="帧数乘四，注意力的方格数也只乘四吗？"><img src="assets/diagrams/length-cost.svg" width="500" height="390" alt="另设小例：文字固定 512 格，每帧已经压成 64 格，不另计边界。横、纵轴用同一把尺。面积只代理稠密注意力分数表大小。" /></figure>
<p><strong>把文字和视频合在一条轴上</strong>另设小例：文字固定 512 格，每帧已经压成 64 格，不另计边界。横、纵轴用同一把尺。面积只代理稠密注意力分数表大小。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-cost-1" title="1 / 4　先放文字"><img src="assets/diagrams/length-cost-1.svg" width="500" height="390" alt="前缀只有 512 个文字位置。深蓝方形的边长就是这一段长度。" /></figure>
<p><strong>先放文字</strong>前缀只有 512 个文字位置。深蓝方形的边长就是这一段长度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-cost-2" title="2 / 4　放入八帧"><img src="assets/diagrams/length-cost-2.svg" width="500" height="390" alt="八帧又是 512 格，总长 1,024。除了视频和视频，还多了两块文字与视频之间的交叉区域。" /></figure>
<p><strong>放入八帧</strong>八帧又是 512 格，总长 1,024。除了视频和视频，还多了两块文字与视频之间的交叉区域。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-cost-3" title="3 / 4　换成三十二帧"><img src="assets/diagrams/length-cost-3.svg" width="500" height="390" alt="视频变成 2,048 格，加上原来的 512，长度为 2,560。每条边是上一步的 2.5 倍。" /></figure>
<p><strong>换成三十二帧</strong>视频变成 2,048 格，加上原来的 512，长度为 2,560。每条边是上一步的 2.5 倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-cost-4" title="4 / 4　把旧方形叠回来"><img src="assets/diagrams/length-cost-4.svg" width="500" height="390" alt="1,024 的边长在 2,560 中只占四成。新旧分数格数量之比是 2.5 的平方，等于 6.25。" /></figure>
<p><strong>把旧方形叠回来</strong>1,024 的边长在 2,560 中只占四成。新旧分数格数量之比是 2.5 的平方，等于 6.25。</p>
</div>
</div>
</form>

<details><summary>6.25 是延迟倍数吗？为什么图里还画了上三角？</summary>

本例 $L=512+64F$，F 是帧数。两张完整方表有 $1024^2=1,048,576$ 和 $2560^2=6,553,600$ 格。它们是几何比较，不表示解码器能偷看未来。若只数含对角的因果有效位置，用 $L(L+1)/2$，比值约 6.246。分块内核也未必真的把整张表写到显存里。

视频输入还要读文件、解码、抽帧、打包。假定每批准备花 6 毫秒，计算花 10 毫秒，连续三批完全串行是 48 毫秒；理想双缓冲能在计算时准备下一批，总共 6 + 3 × 10 = 36 毫秒。加载慢过计算时，吞吐会被加载限制。以上都不是 GPU 实测。[课堂 60:41–61:56 的系统问题](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=loading)

</details>

[课堂 35:25–41:11：单图、多图和视频](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=one-budget) · [41:11–46:01：任务策划与阶段](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=one-train)

## 8. “两秒后扫的是哪张票？”需要三种位置

先别看片子里的人物，只看右下角的验票窗。时间不变，把窗从左上挪到右下，是行列变了。窗不动，验票员抽走甲、换上乙，是时间变了。把它们排成一长行后，只说“往后两格”，可能碰上换行，也可能碰上换帧。

<form class="rag-reel" id="time-address" tabindex="-1" aria-labelledby="time-address-title">
<div class="rag-toolbar">
<strong id="time-address-title">同一个验票窗，怎样把“右下”和“下一帧”分开？</strong>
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
<figure class="diagram" id="time-address-full" title="同一个验票窗，怎样把“右下”和“下一帧”分开？"><img src="assets/diagrams/time-address.svg" width="500" height="390" alt="每帧用 2 × 2 表示。括号里依次是帧、行、列，均从 0 数。两次抽样相隔三秒，不要拿帧号当秒数。" /></figure>
<p><strong>地址和秒数分工</strong>每帧用 2 × 2 表示。括号里依次是帧、行、列，均从 0 数。两次抽样相隔三秒，不要拿帧号当秒数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="time-address-1" title="1 / 4　先定一处"><img src="assets/diagrams/time-address-1.svg" width="500" height="390" alt="零秒时从左上开始，坐标是 (0, 0, 0)。图块地址还没有告诉你每帧相隔多久。" /></figure>
<p><strong>先定一处</strong>零秒时从左上开始，坐标是 (0, 0, 0)。图块地址还没有告诉你每帧相隔多久。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="time-address-2" title="2 / 4　在同一帧移动"><img src="assets/diagrams/time-address-2.svg" width="500" height="390" alt="移到右下角，行列都加一，时间仍为 0。验票窗里这时是 J7。" /></figure>
<p><strong>在同一帧移动</strong>移到右下角，行列都加一，时间仍为 0。验票窗里这时是 J7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="time-address-3" title="3 / 4　去下一帧的同一格"><img src="assets/diagrams/time-address-3.svg" width="500" height="390" alt="保持右下角，只把帧号加一。新地址是 (1, 1, 1)，票面换成 I7。" /></figure>
<p><strong>去下一帧的同一格</strong>保持右下角，只把帧号加一。新地址是 (1, 1, 1)，票面换成 I7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="time-address-4" title="4 / 4　再给一把时间尺"><img src="assets/diagrams/time-address-4.svg" width="500" height="390" alt="把 0 秒、3 秒写在两组画面前。现在问“两秒后看到什么”，后一组才满足条件，读出 I7。" /></figure>
<p><strong>再给一把时间尺</strong>把 0 秒、3 秒写在两组画面前。现在问“两秒后看到什么”，后一组才满足条件，读出 I7。</p>
</div>
</div>
</form>

Qwen2-VL 的 M-RoPE 把时间、行和列分给不同的旋转分量。坐标参与计算注意力，内容仍决定哪些位置相关。位置并不会直接替你认出 I7。

<form class="rag-reel" id="axis-weave" tabindex="-1" aria-labelledby="axis-weave-title">
<div class="rag-toolbar">
<strong id="axis-weave-title">把十二档转速分给三根轴</strong>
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
<figure class="diagram" id="axis-weave-full" title="把十二档转速分给三根轴"><img src="assets/diagrams/axis-weave.svg" width="500" height="390" alt="示范用十二个旋转平面，从慢到快排开。每个平面仍只跟一根轴；交错并没有替图片增加位置。" /></figure>
<p><strong>先看每根轴能拿到哪些速度</strong>示范用十二个旋转平面，从慢到快排开。每个平面仍只跟一根轴；交错并没有替图片增加位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="axis-weave-1" title="1 / 4　先分三段"><img src="assets/diagrams/axis-weave-1.svg" width="500" height="390" alt="前四档交给时，中四档交给行，末四档交给列。这是刻意简化的次序，不是模型逐维参数表。" /></figure>
<p><strong>先分三段</strong>前四档交给时，中四档交给行，末四档交给列。这是刻意简化的次序，不是模型逐维参数表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="axis-weave-2" title="2 / 4　只追踪时间轴"><img src="assets/diagrams/axis-weave-2.svg" width="500" height="390" alt="时间全挤在前一段，后面的快档一档也没拿到。轴上位置改变时，它只能用自己拿到的频率旋转。" /></figure>
<p><strong>只追踪时间轴</strong>时间全挤在前一段，后面的快档一档也没拿到。轴上位置改变时，它只能用自己拿到的频率旋转。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="axis-weave-3" title="3 / 4　让时间跨过去"><img src="assets/diagrams/axis-weave-3.svg" width="500" height="390" alt="保留四个时间平面，改拿第 1、4、7、10 档。跨度变大，数量没变。" /></figure>
<p><strong>让时间跨过去</strong>保留四个时间平面，改拿第 1、4、7、10 档。跨度变大，数量没变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="axis-weave-4" title="4 / 4　补进行和列"><img src="assets/diagrams/axis-weave-4.svg" width="500" height="390" alt="行拿 2、5、8、11，列拿 3、6、9、12。三根轴都接触到慢档和快档，仍然只用十二个平面。" /></figure>
<p><strong>补进行和列</strong>行拿 2、5、8、11，列拿 3、6、9、12。三根轴都接触到慢档和快档，仍然只用十二个平面。</p>
</div>
</div>
</form>

Qwen3-VL 一边交错分配频率，一边在视频块前写出文字时间戳。前者改变位置几何，后者给问题一个可直接指称的时间；后者需要额外上下文。换抽样率时，不能把旧帧号原样当时间戳。

[课堂 49:16–52:50：动态网格和三轴](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=three-axes) · [54:00–56:05：频带与显式时间](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=interleave) · [回到第 3 讲的相对旋转](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)

## 9. 视觉信息必须从第一层排队走到底吗？

如果每次都给原始网格留出同样长的一串位置，细节多的时候很贵。可以让少量查询从许多位置里读，也可以让视觉特征从不同深度分别送过去。改哪一项，会缩短入口？

<form class="rag-reel" id="deep-route" tabindex="-1" aria-labelledby="deep-route-title">
<div class="rag-toolbar">
<strong id="deep-route-title">沿着三张接线图追一次票根</strong>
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
<figure class="diagram" id="deep-route-full" title="沿着三张接线图追一次票根"><img src="assets/diagrams/deep-route.svg" width="500" height="390" alt="先看入口留多少格，再看途中有没有新的视觉信号。示意用四格、两问、三层，旁边的正文给出实际型号。" /></figure>
<p><strong>同样能进语言模型，走法不同</strong>先看入口留多少格，再看途中有没有新的视觉信号。示意用四格、两问、三层，旁边的正文给出实际型号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="deep-route-1" title="1 / 4　线性投影"><img src="assets/diagrams/deep-route-1.svg" width="500" height="390" alt="四个位置逐一换宽度，仍留下四格。把一个线性层换成逐位置的两层网络，也不自动缩短序列。" /></figure>
<p><strong>线性投影</strong>四个位置逐一换宽度，仍留下四格。把一个线性层换成逐位置的两层网络，也不自动缩短序列。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="deep-route-2" title="2 / 4　改成用查询读"><img src="assets/diagrams/deep-route-2.svg" width="500" height="390" alt="两个查询分别从四个位置取信息，输出只有两格。数的是查询，不是源图里只有两格。" /></figure>
<p><strong>改成用查询读</strong>两个查询分别从四个位置取信息，输出只有两格。数的是查询，不是源图里只有两格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="deep-route-3" title="3 / 4　改看多层融合"><img src="assets/diagrams/deep-route-3.svg" width="500" height="390" alt="换一套架构，保留三个深度的视觉特征。先看最浅一条旁路：它在语言模型第一层的相应位置相加。" /></figure>
<p><strong>改看多层融合</strong>换一套架构，保留三个深度的视觉特征。先看最浅一条旁路：它在语言模型第一层的相应位置相加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="deep-route-4" title="4 / 4　接通其余两条旁路"><img src="assets/diagrams/deep-route-4.svg" width="500" height="390" alt="更深两组分别注入第二、第三层。相加处已有视觉位置，并不因为多接两条线就把提示词再复制两遍。" /></figure>
<p><strong>接通其余两条旁路</strong>更深两组分别注入第二、第三层。相加处已有视觉位置，并不因为多接两条线就把提示词再复制两遍。</p>
</div>
</div>
</form>

初代 Qwen-VL 的查询数是 256。训练安排也不同：先固定语言端，训练视觉端与适配器；再全参；之后固定视觉端做指令微调。Qwen2-VL 换回随分辨率变化的位置数，Qwen3-VL 还让视觉塔中间结果进入前三层。把它们一律简写成“加一个小连接器”，就看不出哪一步可能成为细字的瓶颈。

[课堂 46:01–49:16：固定读出和冻结顺序](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=queries) · [56:46–59:21：深层注入和训练](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=deep-stack) · [64:00–66:13：投影器的 M 和语言模型的 B](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=units-ask)

## 10. 视频长八倍，为什么可能只算两格损失？

假设长视频和单图的回答都是 J、7，只给这两个位置计分。视频要占更多上下文，但这里两条回答各给两项损失。**占了多少输入位置，不等于拿了多少监督权重。** 现在把视频问题换成“逐步描述进场过程”，假设目标变成八格。

<form class="rag-reel" id="loss-weight" tabindex="-1" aria-labelledby="loss-weight-title">
<div class="rag-toolbar">
<strong id="loss-weight-title">相同两条样本，哪种分母让视频占八成？</strong>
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
<figure class="diagram" id="loss-weight-full" title="相同两条样本，哪种分母让视频占八成？"><img src="assets/diagrams/loss-weight.svg" width="500" height="390" alt="单图回答两格，视频回答八格。图中只画目标，不把视觉条件偷算成答案。下面比较三种自拟计分规则。" /></figure>
<p><strong>先圈出真正计分的目标</strong>单图回答两格，视频回答八格。图中只画目标，不把视觉条件偷算成答案。下面比较三种自拟计分规则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="loss-weight-1" title="1 / 4　每个目标同价"><img src="assets/diagrams/loss-weight-1.svg" width="500" height="390" alt="共十格，单图两格、视频八格。按全部目标平均，视频占 80%。" /></figure>
<p><strong>每个目标同价</strong>共十格，单图两格、视频八格。按全部目标平均，视频占 80%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="loss-weight-2" title="2 / 4　每条样本同价"><img src="assets/diagrams/loss-weight-2.svg" width="500" height="390" alt="分别把两格和八格各自平均，再给每条一半。现在是 50% 对 50%，视频的每格便宜了。" /></figure>
<p><strong>每条样本同价</strong>分别把两格和八格各自平均，再给每条一半。现在是 50% 对 50%，视频的每格便宜了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="loss-weight-3" title="3 / 4　试一个折中"><img src="assets/diagrams/loss-weight-3.svg" width="500" height="390" alt="把各自的目标损失和除以目标数的平方根，再按总权重归一。两条总权重是根号 2 比根号 8，即 1 比 2。" /></figure>
<p><strong>试一个折中</strong>把各自的目标损失和除以目标数的平方根，再按总权重归一。两条总权重是根号 2 比根号 8，即 1 比 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="loss-weight-4" title="4 / 4　把视频回答也改回两格"><img src="assets/diagrams/loss-weight-4.svg" width="500" height="390" alt="两条各有两个目标，三种规则的样本总权重都回到一半。视频输入并没有因此变短。" /></figure>
<p><strong>把视频回答也改回两格</strong>两条各有两个目标，三种规则的样本总权重都回到一半。视频输入并没有因此变短。</p>
</div>
</div>
</form>

第三种只是把一种可能的“平方根”写清，不声称复现 Qwen3 的分母。换采样比例还会改变每种样本出现的次数，未必等于改每次出现时的权重。对长视频，得同时交代抽帧、长度、目标掩码和混合比例。

[课堂 54:59–56:46：讲者不确定的归一化细节](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=timestamps) · [61:56–63:00：数据混合问答](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=weight-ask)

## 11. 让模型画出原票，多出的工作在哪儿？

“找出座号并给出框坐标”仍可以只输出几个文字和数字。显示程序拿着坐标画一个框，不等于语言模型画出了那张票。若要它生成图像，一条路是另外接一个图像生成模块。另一条路是把图像也变成可以预测的编号。

<form class="rag-reel" id="codebook" tabindex="-1" aria-labelledby="codebook-title">
<div class="rag-toolbar">
<strong id="codebook-title">两种笔画，为什么量化后都变成了同一个？</strong>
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
<figure class="diagram" id="codebook-full" title="两种笔画，为什么量化后都变成了同一个？"><img src="assets/diagrams/codebook.svg" width="500" height="390" alt="把 I 和 J 的局部差别缩成一维，分别取 0.46 和 0.54。全图用 0.40、0.60 把它们分开。如果中间只给一个 0.50 呢？这些数不是对真实字母的测量。" /></figure>
<p><strong>在原值和码本中间画线</strong>把 I 和 J 的局部差别缩成一维，分别取 0.46 和 0.54。全图用 0.40、0.60 把它们分开。如果中间只给一个 0.50 呢？这些数不是对真实字母的测量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="codebook-1" title="1 / 4　先保留连续值"><img src="assets/diagrams/codebook-1.svg" width="500" height="390" alt="两点隔着 0.08，还有办法区分。下面三个码本原型分别是 0、0.50、1。" /></figure>
<p><strong>先保留连续值</strong>两点隔着 0.08，还有办法区分。下面三个码本原型分别是 0、0.50、1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="codebook-2" title="2 / 4　各找最近的原型"><img src="assets/diagrams/codebook-2.svg" width="500" height="390" alt="两个点离中间原型都只有 0.04，都走向编号 1。外面的两个原型没有接到这两次输入。" /></figure>
<p><strong>各找最近的原型</strong>两个点离中间原型都只有 0.04，都走向编号 1。外面的两个原型没有接到这两次输入。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="codebook-3" title="3 / 4　只把编号交出去"><img src="assets/diagrams/codebook-3.svg" width="500" height="390" alt="两次都只剩 1。固定解码器若只看这个编号，两次都会拿回 0.50，不能判断原来在左还是右。" /></figure>
<p><strong>只把编号交出去</strong>两次都只剩 1。固定解码器若只看这个编号，两次都会拿回 0.50，不能判断原来在左还是右。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="codebook-4" title="4 / 4　换一套原型再编码"><img src="assets/diagrams/codebook-4.svg" width="500" height="390" alt="把中间换成 0.40、0.60，重看原始两点。最近的码终于分开了。仅重解旧编号做不到这件事。" /></figure>
<p><strong>换一套原型再编码</strong>把中间换成 0.40、0.60，重看原始两点。最近的码终于分开了。仅重解旧编号做不到这件事。</p>
</div>
</div>
</form>

Chameleon 先把一张 512 × 512 的图压成 1,024 个位置，每格选自 8,192 个视觉码。这样图文都能做下一项预测，但要先学会把图变成码、把码解成图。**码可以重用**，8,192 不是画一张图必须续写的长度。用固定宽度存原始编号，每个索引需 13 位，一张图共 13,312 位，即 1,664 字节；这不包括码本、模型、边界与封装，也不是图像文件大小。

[课堂 59:21–60:41：输入视频仍输出文字](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=video-ask) · [67:18–72:09：图文交替和码本](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=mixed)

<form class="rag-reel" id="z-drift" tabindex="-1" aria-labelledby="z-drift-title">
<div class="rag-toolbar">
<strong id="z-drift-title">概率一点没变，为什么还要管分数？</strong>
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
<figure class="diagram" id="z-drift-full" title="概率一点没变，为什么还要管分数？"><img src="assets/diagrams/z-drift.svg" width="500" height="390" alt="只设两个同样可能的码。它们永远各占一半，但指数和的对数会移动。图上用同一条横轴比较。" /></figure>
<p><strong>把整排分数一起抬高</strong>只设两个同样可能的码。它们永远各占一半，但指数和的对数会移动。图上用同一条横轴比较。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="z-drift-1" title="1 / 4　从平局开始"><img src="assets/diagrams/z-drift-1.svg" width="500" height="390" alt="两个分数都是 0，各有一半概率。指数和为 2，对数约 0.69。" /></figure>
<p><strong>从平局开始</strong>两个分数都是 0，各有一半概率。指数和为 2，对数约 0.69。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="z-drift-2" title="2 / 4　两个分数都加 5"><img src="assets/diagrams/z-drift-2.svg" width="500" height="390" alt="两根分数条一起长到 5。概率仍是对半，但对数归一化常数变成约 5.69。" /></figure>
<p><strong>两个分数都加 5</strong>两根分数条一起长到 5。概率仍是对半，但对数归一化常数变成约 5.69。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="z-drift-3" title="3 / 4　把这个量也计入代价"><img src="assets/diagrams/z-drift-3.svg" width="500" height="390" alt="在同一把尺上比较平方：约 0.48 对 32.41。共同漂移现在能被额外代价看见。" /></figure>
<p><strong>把这个量也计入代价</strong>在同一把尺上比较平方：约 0.48 对 32.41。共同漂移现在能被额外代价看见。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="z-drift-4" title="4 / 4　把公共偏移减回去"><img src="assets/diagrams/z-drift-4.svg" width="500" height="390" alt="两根分数回到 0，概率不变，额外项回到小值。这是平移演示，不是一次真实优化器更新。" /></figure>
<p><strong>把公共偏移减回去</strong>两根分数回到 0，概率不变，额外项回到小值。这是平移演示，不是一次真实优化器更新。</p>
</div>
</div>
</form>

预测下一个词与猜下一小块蓝色的深浅，可能有很不同的不确定性。统一编号没有统一统计性质。Chameleon 报告的稳定性问题里，**QK 归一化**管注意力内部的查询和键，**z-loss**管最后输出的对数归一化常数。两者作用点不同，不能互相代替。

<details><summary>只是计算时减掉最大分数，能消除训练中的漂移吗？</summary>

不行。为防指数溢出而减最大值，计算对数归一化常数时仍得把它加回来。若两个分数同为 c，$\log Z=c+\log 2$。平局的交叉熵始终为 $\log 2$；报告在输出端另加 $10^{-5}(\log Z)^2$。图中画的是乘系数以前的平方，不是总损失。这里没有证明某类模态必然造成失稳，实际还要看优化器、归一化与训练配置。

</details>

[课堂 72:09–74:43：失稳与 OCR 取舍](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=drift) · [74:43–77:34：理解与生成、讲者推测](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=speculation)

## 12. 换一句要求，沿着箭头找最后一个受监督的位置

<form class="rag-reel" id="objective-boundaries" tabindex="-1" aria-labelledby="objective-boundaries-title">
<div class="rag-toolbar">
<strong id="objective-boundaries-title">“匹配它”“读出它”“画出它”各走哪条路？</strong>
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
<figure class="diagram" id="objective-boundaries-full" title="“匹配它”“读出它”“画出它”各走哪条路？"><img src="assets/objective-boundaries.svg" width="500" height="390" alt="同一张票可以出三种题。先看答案要填在哪儿，再选表示。图中的三行是三种系统，不是一个模型的三个必经步骤。" /></figure>
<p><strong>从出口往回走</strong>同一张票可以出三种题。先看答案要填在哪儿，再选表示。图中的三行是三种系统，不是一个模型的三个必经步骤。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="objective-boundaries-1" title="1 / 4　只问配不配"><img src="assets/diagrams/objective-boundaries-1.svg" width="500" height="390" alt="整图向量和整句向量进入配对表，训练比较对角配对。它能打分，还没有一个逐字回答的出口。" /></figure>
<p><strong>只问配不配</strong>整图向量和整句向量进入配对表，训练比较对角配对。它能打分，还没有一个逐字回答的出口。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="objective-boundaries-2" title="2 / 4　改成问座号"><img src="assets/diagrams/objective-boundaries-2.svg" width="500" height="390" alt="网格经投影成为条件，语言模型把 J、7 和停止逐项写出来。计分位置移到了回答端。" /></figure>
<p><strong>改成问座号</strong>网格经投影成为条件，语言模型把 J、7 和停止逐项写出来。计分位置移到了回答端。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="objective-boundaries-3" title="3 / 4　再改成生成图像"><img src="assets/diagrams/objective-boundaries-3.svg" width="500" height="390" alt="换用离散生成路线，把视觉码也放进可预测序列。此时拿到的是编号，不是票的像素。" /></figure>
<p><strong>再改成生成图像</strong>换用离散生成路线，把视觉码也放进可预测序列。此时拿到的是编号，不是票的像素。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="objective-boundaries-4" title="4 / 4　经过图像解码器"><img src="assets/diagrams/objective-boundaries-4.svg" width="500" height="390" alt="编号查码本，再重建成图。最后这一步不在最初的配对任务里。若码已合并，解码也不能保证找回票根。" /></figure>
<p><strong>经过图像解码器</strong>编号查码本，再重建成图。最后这一步不在最初的配对任务里。若码已合并，解码也不能保证找回票根。</p>
</div>
</div>
</form>

<details><summary>甲和乙都配同一句“电影票”。把温度调低一百倍，能把 J 排找回来吗？</summary>

若两句对应的向量相同，分数仍相同。调低温度可以扩大已有差距，不能凭空制造新信息。先让文字监督真的区分 J 和 I，再确认图像没有裁掉票根。

</details>

<details><summary>票根在，任务也对，为什么一换对话模板就开始答非所问？</summary>

检查视觉占位符展开后的长度，再查用户、助手和停止符的目标掩码是否一同平移。题目是条件，不等于也要把每个问题词预测一遍。只查输出维度发现不了一格错位。[用十个位置做定位练习](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=answer-shift)

</details>

<details><summary>把两张票顺序调换，模型仍答“第一张”。可以证明它完全没看图吗？</summary>

一次对照不够。可能看了片名却没读座号，也可能约定了错误的图像顺序。先交换单张票上的关键字，再交换两图排列，最后遮住票根，分开查局部读取、顺序和回答先验。

</details>

<details><summary>把 32 帧剪成 8 帧，长上下文问题解决了，识别就会更好吗？</summary>

不一定。若换票的动作只在被丢弃的帧里发生，模型根本看不到。可以给出事件时长和采样间隔，先查目标事件是否落入输入，再谈压缩效果。

</details>

<details><summary>看见一张画得很像的电影票，够证明模型读懂了所有小字吗？</summary>

不够。可以分别检查票种、排号、具体字体和可扫码性。不同任务能容忍的信息损失不一样；接口对齐也不能保证事实、安全或偏好上的可靠性。

</details>

## 按问题回到课堂

时间按英文字幕主题起点向下取整，分段是讲述导航，不是翻页或切镜。00:00–00:05 与 77:34.060–77:39 没有字幕；内部空隙和问答缺词在译稿末节逐项列出。

| 讲述区间 | 可以带回去的问题 |
| --- | --- |
| [00:05–04:17](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=opening) | 原定计划为什么改了？全模态有哪两个方向？ |
| [04:17–10:55](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=web-pairs) | 图文监督在哪一层取代了类别标签？ |
| [10:55–16:24](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=augment) | 图像增强、图块位置各管什么？ |
| [16:24–22:37](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=text-end) | 文本塔如何支持零样本，假负例从哪来？ |
| [22:37–28:37](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=binary) | 换单格损失后还要传哪些东西？ |
| [28:37–35:25](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=vicuna) | 谁得到图注和框，谁真正得到图片？ |
| [35:25–46:01](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=one-system) | 读细节与读长视频怎样分预算？ |
| [46:01–49:16](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=qwen-stages) | 三个训练阶段分别冻住谁？ |
| [49:16–52:50](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=native) | 视觉网格怎样变成可变长度？ |
| [52:50–59:21](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=q3-map) | 时间、频率和多个接入层分别解决什么？ |
| [59:21–63:00](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=video-ask) | 为什么能看视频却不能画视频？加载和权重怎么想？ |
| [63:00–67:18](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=align-ask) | 对齐到谁，67B 和 72M 各数什么？ |
| [67:18–74:43](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=outlet) | 编码、续写和重建有什么分工？ |
| [74:43–77:34](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=omni) | 哪些只是对闭源模型的推测？有没有正式作业？ |

## 来源与延伸阅读

- Stanford CS336，Spring 2026，Percy Liang，[第 17 讲原站](https://www.youtube.com/watch?v=26FtD08ZpOU)与[固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_17.py)。题名沿用课表，开头改讲多模态，不另补一讲 RLHF。电影票、份数与算例均是编者自拟；扇形与保险单价出自课堂所示 OneVision 案例。
- Radford 等，[CLIP v1](https://arxiv.org/abs/2103.00020v1)，§§2、3.1.2、3.1.4、6 及选读；Haotian Liu、Chunyuan Li、Qingyang Wu、Yong Jae Lee，[Visual Instruction Tuning v2](https://arxiv.org/abs/2304.08485v2)，§§3、4、5.2，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本页是非官方讲解和另拟图例；两篇的指定范围、逐项署名与改动在[课程资料](#/c/stanford-cs336-2026/lec/lec17?v=materials)。WIT、照片、权重的权利不随论文转移。
- 课堂相关补读：Zhai 等，[SigLIP v4](https://arxiv.org/pdf/2303.15343v4#page=3)，算法 1、图 1–2、§§3.2–3.3、4.2、4.8；Li 等，[LLaVA-OneVision v3](https://arxiv.org/pdf/2408.03326v3#page=4)，§§3.1–3.2、图 2–3、训练表。论文用的是各自的配置，不是这里自拟的每帧 64 格。
- Bai 等，[Qwen-VL v3](https://arxiv.org/pdf/2308.12966v3#page=3)，§2.1 与训练阶段；Wang 等，[Qwen2-VL v2](https://arxiv.org/pdf/2409.12191v2#page=4)，§§2.1–2.2；Qwen Team，[Qwen3-VL v2](https://arxiv.org/pdf/2511.21631v2#page=3)，引言、§§2.1–2.3；Chameleon Team，[Chameleon v2](https://arxiv.org/pdf/2405.09818v2#page=4)，§§2.1–2.3 与优化段。仅相应问题的编者补读，不是新增的官方作业或必读清单。
