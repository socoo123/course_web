---
title: 四张笔迹卡，为什么分两批才放得下？
source: Percy Liang · Stanford CS336 · Spring 2026 · 第 2 讲 PyTorch、einops 与资源核算
video: Stanford Online · kuYAsz7zspQ · 77:25
license: 笔迹卡、阈值、分步图和推导为编者自拟。授课与框架文档各归原作者。
status: 数字为指定假设下的纸面估算与小例推算，不是显存实测或训练报告。讲述时间按英文字幕定位。
---

# 四张笔迹卡，为什么分两批才放得下？

**权重只有 384 字节。我给训练留了 2,400 字节，怎么连四张小卡都放不下？**

把四个人写字时的笔压、速度等读数排成四行，每行八个数。一张卡过三道关，每道先乘一张 8 × 8 的权重表，再把负数改成零，最后仍是八个数。三张表不共用，不加偏置。我们要拿同一批四张卡，算完梯度再调整一次权重。

先算一道**纸面容量题**。每个权重和它的梯度各占 2 字节，Adam 另给每个权重留两份各 4 字节的历史。每层另留一份输出，每个数 2 字节。给这几项合计 2,400 字节，暂不计别的开销。你会先换掉优化器，还是先把一次过关的卡减半？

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

<form class="rag-reel" id="memory-limit" tabindex="-1" aria-labelledby="memory-limit-title">
<div class="rag-toolbar">
<strong id="memory-limit-title">四张卡进来以前，谁已经占了 2,304 字节？</strong>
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
<figure class="diagram" id="memory-limit-full" title="四张卡进来以前，谁已经占了 2,304 字节？"><img src="assets/diagrams/memory-limit.svg" width="456" height="422" alt="权重与梯度各 384 字节，Adam 历史 1536 字节。剩余 96 字节可留两张卡的三层结果，四张要超出 96 字节。" /></figure>
<p><strong>盯住最后的 96 字节</strong>第一条是三类训练状态，下面把剩下的空间放大。试着让四张卡一起进入，再看哪些格子能分两次用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="memory-limit-1" title="1 / 5　先放参数"><img src="assets/diagrams/memory-limit-1.svg" width="456" height="422" alt="蓝绿色权重段占了 384 字节，右边仍留 2016 字节。" /></figure>
<p><strong>三张表共 192 个数</strong>每张表有 64 个数，三张各存一份。现在只放权重，刚用了 384 字节，的确很宽裕。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="memory-limit-2" title="2 / 5　再放梯度"><img src="assets/diagrams/memory-limit-2.svg" width="456" height="422" alt="紫色梯度段紧接在权重后，两段合计 768 字节。" /></figure>
<p><strong>每个权重也要接收改动信号</strong>梯度告诉你微调哪个权重会怎样影响损失。给 192 个梯度再留 384 字节，现在共 768。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="memory-limit-3" title="3 / 5　加入 Adam 的两份历史"><img src="assets/diagrams/memory-limit-3.svg" width="456" height="422" alt="橙色两段各占 768 字节，状态合计 2304 字节。末端的 96 字节留给中间结果。" /></figure>
<p><strong>比权重更贵的是跨步记忆</strong>两份历史各有 192 个数，每个数 4 字节。加上这 1,536 字节，预算只剩 96。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="memory-limit-4" title="4 / 5　一次跑四行"><img src="assets/diagrams/memory-limit-4.svg" width="456" height="422" alt="放大区内每卡 48 字节。第一、二张填满 96 字节，第三、四张越过界线。" /></figure>
<p><strong>第四行进来以前就满了</strong>每张卡在三层各留 8 个两字节的数，共 48 字节。四张需要 192，超过余量 96。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="memory-limit-5" title="5 / 5　同一块地方用两轮"><img src="assets/diagrams/memory-limit-5.svg" width="456" height="422" alt="第一和第二轮各放两张卡，复用同一段 96 字节；总预算恰好够用。" /></figure>
<p><strong>只把正在处理的行减半</strong>先算完前两张并把它们的梯度加进同一份缓冲区，再换后两张。四张都算，权重只改一次。</p>
</div>
</div>
</form>

**够不够，取决于同一时刻要留什么。** 三张权重表只有 192 个数。训练时还要给每个数准备改动信号（梯度），以及跨更新步骤保留的历史（优化器状态）。哪怕一次只来一张卡，这些位置照样要留。

下文固定这四张卡。先问计算有没有写对，再问它为什么会贵，最后做选择：少存几行、少留几层，还是干脆改变训练状态？

## 1. 把一行八个数变成另一行八个数

先放大第一张权重表的左上角。输入卡甲的前 3 个读数是 **1、2、0**，卡乙是 **0、1、3**，其余读数都取 0。暂时只看前两个输出，第一列权重是 **1、2、0**，第二列是 **−1、0、1**。后五项因为输入为零，对这两个输出没有贡献。

**甲的第一个输出会是 3 还是 5？** 只加输入会得到 3，权重那一列还没派上用场。

<form class="rag-reel" id="one-cell" tabindex="-1" aria-labelledby="one-cell-title">
<div class="rag-toolbar">
<strong id="one-cell-title">把三对数送进同一个格子</strong>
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
<figure class="diagram" id="one-cell-full" title="把三对数送进同一个格子"><img src="assets/diagrams/one-cell.svg" width="456" height="422" alt="甲第一行与权重第一列做点积，贡献为 1、4、0；两行两列的结果为 5、负 1、2、3。" /></figure>
<p><strong>一行碰一列，只写一格</strong>蓝绿色是按卡读的输入，紫色是按列读的权重。先别看结果表的其余位置，找出左上角那个 5 从哪儿来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-cell-1" title="1 / 4　取第一对"><img src="assets/diagrams/one-cell-1.svg" width="456" height="422" alt="第一对 1 乘 1，高亮第一项，累计值为 1。" /></figure>
<p><strong>第一项先放 1</strong>甲的第一个读数是 1，第一列对应的权重也是 1。乘积 1 写入甲的第一个输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-cell-2" title="2 / 4　再取第二对"><img src="assets/diagrams/one-cell-2.svg" width="456" height="422" alt="第二对 2 乘 2，累计值从 1 增至 5。" /></figure>
<p><strong>同一格再加 4</strong>甲的第二个读数是 2，权重也是 2。这一对不是贡献 2，而是贡献 4。累计从 1 变为 5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-cell-3" title="3 / 4　第三对不改值"><img src="assets/diagrams/one-cell-3.svg" width="456" height="422" alt="第三对数都为零，累计 1 加 4 加 0 仍是 5。" /></figure>
<p><strong>零贡献也占一个位置</strong>这一对是 0 乘 0，累计仍是 5。实际稠密乘法通常不会因为刚好有零，就跳过这些位置。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="one-cell-4" title="4 / 4　换一列，再换一行"><img src="assets/diagrams/one-cell-4.svg" width="456" height="422" alt="两行输入与两列权重组合，四个输出分别为甲 5 和负 1、乙 2 和 3。" /></figure>
<p><strong>第二个输出允许是负数</strong>这里展示的是线性变换刚结束的值。负一要等下一步 ReLU 才变成零；拿这个小表验算梯度时先不加 ReLU。</p>
</div>
</div>
</form>

**一个地址，一串贡献。** “甲、第一列”这两个坐标定下写到哪里；沿输入特征换位置，相乘以后都加到那里。把位置的名字写下来，就是 `einsum`。写清楚哪条轴要留下，往往比死记哪张表转置好用。

图只截了两行、三项输入、两项输出。回到完整的一层，行数是 4，输入和输出宽度都是 8。**两条轴碰巧一样长，不表示可以互换。** 故意把第一列和第一行拿反，甲用 `[1, −1, 0]` 代替 `[1, 2, 0]`（设第一行第三项为 0），第一个输出会从 5 变成 −1；矩阵的尺寸仍然过关。

[译稿 18:03–22:50｜从负下标改成轴名](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=transpose) · [资料 §1｜让六个不同编号暴露并轴错误](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=pack-order)

<details><summary>把一格写成式子：为什么没有在输出里写 input？</summary>

用 B、D、K 表示有多少行、每行多少个输入、要写多少个输出。小表取 2、3、2，完整一层取 4、8、8。小写的 $b,d,k$ 各选一个具体位置。$X$ 是输入，$W$ 是权重，$Y$ 是还没把负数改成零的输出。

$$
X\in\mathbb R^{B\times D},\quad W\in\mathbb R^{D\times K},\quad Y_{bk}=\sum_{d=1}^D X_{bd}W_{dk}.
$$

`einops.einsum` 的模式可写成 `card input, input output -> card output`。结果中不再列出 `input`，因为它的各项已经加在一起。小表乙的第二格是 $0\times(-1)+1\times0+3\times1=3$。

再加一条轴。若两组特征 $Q:(B,S,D)$、$R:(B,T,D)$ 里每张卡都有多个位置，要在同一卡内两两比较，模式是 `card left dim, card right dim -> card left right`：

$$
A_{bst}=\sum_d Q_{bsd}R_{btd},\qquad A:(B,S,T).
$$

两边都有 `card`，右边却漏掉它，就额外把各张卡的贡献加到一起了。[在资料里试着故意漏写一次](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=reduce-batch)。被保留的前导轴也可统一写 `...`，但仍需满足广播条件。基础规则见[轴与广播](#/c/stanford-cs336-2026/lec/bridge01?v=notes)。

</details>

<details><summary>三个名字容易混：einsum、reduce、rearrange 分别改变什么？</summary>

| 想做的事 | 工具 | 结果里值得检查的地方 |
| --- | --- | --- |
| 把两组数按同名坐标相乘、沿指定轴求和 | `einsum` | 用什么作下标，沿哪些轴收拢 |
| 把每张卡八个读数取平均或最大值 | `reduce` | 被收拢的轴，以及用的归约规则 |
| 把八个数按两组四项展开，再换一种顺序排回一行 | `rearrange` | 拆分因子、括号次序、底层数据要不要复制 |

只给乘积 8，推不出是 2 组 4 项还是 4 组 2 项，得多给一个长度。`(head feature)` 和 `(feature head)` 也不是两种拼写而已。命名本身不是加速承诺。[译稿 22:50–27:27｜求和会更快吗？并轴有几种顺序？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=reduce)

</details>

## 2. 一格权重收到了谁的意见？

现在只拿刚才的 **2 × 3 与 3 × 2 小表**做一次独立检查。目标很简单，让四个输出靠近零。把它们各自平方、加起来，再除以二，作为这次的损失。5、−1、2、3 给出 **19.5**。分数越大，偏离目标越远。

梯度回答的是：一个数往上拨一点，损失最初往哪个方向变、变得有多快？对刚才这个损失，四个输出各自收到的信号恰好就是 5、−1、2、3 本身。把这张信号表叫 G。

要改第一列里第二个权重，甲说：“我用这个权重时，输入是 2，出口的信号是 5。”乙说：“我的输入是 1，出口的信号是 2。” **该听谁的？**

<form class="rag-reel" id="three-paths" tabindex="-1" aria-labelledby="three-paths-title">
<div class="rag-toolbar">
<strong id="three-paths-title">同一层，正着算一次，倒着走两路</strong>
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
<figure class="diagram" id="three-paths-full" title="同一层，正着算一次，倒着走两路"><img src="assets/diagrams/three-paths.svg" width="456" height="422" alt="用同一对小矩阵，正向第一格是 5，反传到甲的第一项是 6，第一列第二个权重的梯度为 12。" /></figure>
<p><strong>三个答案写在三张不同的表里</strong>先看要填哪个格子。算输出要沿特征收拢；传回一个输入要收齐各出口；改一个权重要收齐各张卡。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-paths-1" title="1 / 3　先到出口"><img src="assets/diagrams/three-paths-1.svg" width="456" height="422" alt="正向箭头指向输出；甲的三个乘积 1、4、0 加为 5。" /></figure>
<p><strong>甲的第一格是 5</strong>这一趟往右走，读甲这一行和第一列权重，三对输入特征合成一个输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-paths-2" title="2 / 3　退回输入"><img src="assets/diagrams/three-paths-2.svg" width="456" height="422" alt="反向箭头指向甲的第一项。两个出口各贡献 5 和 1，输入梯度为 6。" /></figure>
<p><strong>哪个出口受甲的第一项影响？</strong>两个出口都受影响。拿出口信号 5、−1，分别乘这项输入连向两个出口的权重 1、−1。得到 5 加 1，等于 6。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-paths-3" title="3 / 3　转向共享的权重"><img src="assets/diagrams/three-paths-3.svg" width="456" height="422" alt="箭头从两个样本汇到同一格权重。第一列第二项收到 10 加 2，权重梯度为 12。" /></figure>
<p><strong>两张卡都要算</strong>这条权重只连第一个出口，但两张卡都用过它。甲贡献 2 乘 5，乙贡献 1 乘 2。两份相加是 12。</p>
</div>
</div>
</form>

答案是 **10 + 2 = 12**。这里的损失是两张卡的损失之和；改成每卡平均，答案还要除以二。再看反传到甲自己的第一项，乙不该掺进来，反而是甲的两个出口都要算上，结果是 **6**。用哪条轴求和，取决于你正在问谁。

**这就是反向常有两趟矩阵乘法的理由。** 算权重的梯度，得拿出正向用过的输入；把梯度传回输入，得用正向的权重。反传还没走到，随手把输入改了或者丢了，第一趟就没法照原样算。框架会为此留一些值，也可以稍后重建。[资料 §3｜亲眼看见哪一个值要等到反向](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=save-life)

<details><summary>把 6 和 12 推成一般式：转置号为什么一左一右？</summary>

令 $G_{bk}=\partial\mathcal L/\partial Y_{bk}$。本例 $\mathcal L=\tfrac12\sum_{b,k}Y_{bk}^2$，所以 $G=Y$。换成别的目标，甚至只是在中间插入 ReLU，传回来的 G 都可能不同。以下两式对给定的 G 仍然成立。

$$
\begin{aligned}
\frac{\partial\mathcal L}{\partial X_{bd}}
 &=\sum_k G_{bk} W_{dk}, &\nabla_X\mathcal L&=GW^\top,\\
\frac{\partial\mathcal L}{\partial W_{dk}}
 &=\sum_b X_{bd} G_{bk}, &\nabla_W\mathcal L&=X^\top G.
\end{aligned}
$$

第一行要把 K 条路收拢，得到 B × D；第二行要把 B 张卡收拢，得到 D × K。也可以先写 $dY=dX\,W+X\,dW$，把 $\sum_{bk}G_{bk}\,dY_{bk}$ 中乘同一个微小改变量的项收在一起。只有这一层两个输入都要梯度时，才都需要算。

<figure class="diagram" id="contractions" title="三趟收缩的形状速查"><img src="assets/linear-layer-ledger.svg" width="720" height="630" alt="前向沿 D 相加，输入梯度沿 K 相加，参数梯度沿 B 相加；三趟按乘加约定各为 2BDK。" /></figure>

[译稿 60:16–64:40｜先留中间梯度，再核对两次收缩](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=retain) · [链式法则](#/c/stanford-cs336-2026/lec/bridge03?v=notes)

</details>

<details><summary>动手复算：不训练模型，只用 CPU 检查两张小表</summary>

这段独立微例不要加 ReLU，也不要改成平均损失。`detach` 只用来取数作对照，不借它改写保存值。先预测 `x.grad[0, 0]` 和 `w.grad[1, 0]`。

```python
import torch

x = torch.tensor([[1., 2., 0.], [0., 1., 3.]], dtype=torch.float64,
                 requires_grad=True)
w = torch.tensor([[1., -1.], [2., 0.], [0., 1.]], dtype=torch.float64,
                 requires_grad=True)
y = x @ w
loss = y.square().sum() / 2
loss.backward()

g = y.detach()
assert torch.allclose(x.grad, g @ w.detach().T)
assert torch.allclose(w.grad, x.detach().T @ g)
print(y.detach().tolist())
print(x.grad.tolist())
print(w.grad.tolist())
```

预期从上到下是：

```text
[[5, -1], [2, 3]]
[[6, 10, -1], [-1, 4, 3]]
[[5, -1], [12, 1], [6, 9]]
```

若把权重里值为 2 的那一格改成 $2+\delta$，两张卡第一个出口分别变成 $5+2\delta$ 和 $2+\delta$。新损失减旧损失是 $12\delta+2.5\delta^2$，验出了 12。这个例子检验梯度和形状，不检验显存、吞吐或收敛。

</details>

## 3. 从一格的工作量算到整次训练

回到**完整四张卡、每张八项、连续三层**。每层的输出有 4 × 8 = 32 格，一格做 8 次乘法。若先把结果格清零，每次乘完就加进去，可以按 8 次乘、8 次加记工作量。一趟就是 32 × 8 × 2 = **512 次**。工程上常把一次乘加计为两次浮点操作（FLOPs），即使硬件能用一条融合指令执行。

| 要算什么 | 一层 | 三层 |
| --- | ---: | ---: |
| 正向，用输入得到输出 | 512 | 1,536 |
| 反向，收集权重的梯度 | 512 | 1,536 |
| 反向，把信号传给输入 | 512 | 1,536 |
| 假设三趟都做 | 1,536 | 4,608 |

**马上挑个错。** 笔迹卡上的原始读数又不用学，第一层有必要算出“应该怎么改笔压”吗？不用。若输入没请求梯度，就少一趟 512，三层矩阵运算的主项变为 **4,096**。中间层依然要把信号往回传，否则第一张权重表就收不到意见。

三趟各有一次乘、一次加，于是有了常说的 **6 × 处理的行数 × 参与这类运算的权重数**。一次训练步只数这一批，全程才数所有处理过的 token。一次乘加的 2 和 bf16 每个数占的 2 字节，碰巧相同而已。

[译稿 30:50–34:46｜为什么可以先数三元组](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=matmul) · [译稿 64:40–66:47｜系数 6 到哪里不够用](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=train-six)

<details><summary>按最少加法数，512 还对吗？什么时候不能套 6TP？</summary>

长度 D 的点积，若从第一个乘积起算，只有 $D-1$ 次加法。三次普通矩阵乘的标量计数分别是

$$
\begin{aligned}
F_Y &=BK(2D-1),\\
F_{\nabla X} &=BD(2K-1),\\
F_{\nabla W} &=DK(2B-1).
\end{aligned}
$$

代入 4、8、8，分别是 480、480、448。不能说三者逐次标量操作完全一样。若统一按每对乘加记两次，主项各为 $2BDK$。令这张表的参数个数 $P=DK$，一层三趟合成 $6BP$。许多层的每个权重都在每行参与一次同类乘法时，P 可合并；把所有步的行数累到 T，才有 $F_{\rm train}\approx6TP$。

- 查表、共享权重、条件激活的专家、冻结参数都会改变“每个权重每行参与几次”。冻结一层不一定能省掉穿过它的反向信号。
- ReLU、归一化、损失、优化器更新没在表里。它们占的 FLOPs 少，未必花的时间就少。
- 长序列有位置两两交互，开销随长度出现平方项；[下一讲用八个位置数一遍](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)。为省内存额外重算的前向，也不能假装不存在。

</details>

## 4. 为什么分两批省空间，却可能拖慢速度？

给权重表拍张照片，每张卡都可以对着它算。四张卡并排处理，拿出一份表就能连用四次；如果分开做，下一轮表可能得再搬一次。**同一份数据“要留多大地方”和“来回搬过几趟”不是同一个数。**

仍看一层 8 × 8 的矩阵乘，假设每次调用都从显存各读一遍输入和权重，写一遍输出，都是 bf16，不算缓存命中、额外工作区与 ReLU。四张卡做的乘加总量不变。你能猜出拆两次时多搬的是哪一块吗？

<form class="rag-reel" id="batch-reuse" tabindex="-1" aria-labelledby="batch-reuse-title">
<div class="rag-toolbar">
<strong id="batch-reuse-title">四张卡的 512 次工作，能换几种搬法？</strong>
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
<figure class="diagram" id="batch-reuse-full" title="四张卡的 512 次工作，能换几种搬法？"><img src="assets/diagrams/batch-reuse.svg" width="456" height="422" alt="四张一轮、每轮两张、每轮一张的总流量分别是 256、384、640 字节。每种都做约 512 次运算。" /></figure>
<p><strong>每来一轮就要搬一次紫色表</strong>每张卡读入 16 字节，写出 16 字节；表本身有 128 字节。比较三种排法，蓝绿色的总长度没有变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-reuse-1" title="1 / 3　四张一起处理"><img src="assets/diagrams/batch-reuse-1.svg" width="456" height="422" alt="四张卡共用一份紫色表，单次读写合计 256 字节。" /></figure>
<p><strong>读一次表，够四张用</strong>输入一共 64 字节，输出也是 64。再搬一张 128 字节的权重表，共 256。平均每搬一个字节做两次运算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-reuse-2" title="2 / 3　两张一轮"><img src="assets/diagrams/batch-reuse-2.svg" width="456" height="422" alt="四张分成两轮，各有一段 128 字节的权重，合计 384 字节。" /></figure>
<p><strong>同样四张，表多搬一遍</strong>每轮是输入 32、权重 128、输出 32。一共两轮，变成 384 字节。平均一个字节只做约 1.33 次运算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-reuse-3" title="3 / 3　每次一张"><img src="assets/diagrams/batch-reuse-3.svg" width="456" height="422" alt="四轮各自取一张权重表，四个 160 字节的块合计 640 字节。" /></figure>
<p><strong>输入输出没省，表搬四次</strong>一张要 16 加 128 加 16，共 160 字节。四次就是 640。每字节平均只剩 0.8 次运算。</p>
</div>
</div>
</form>

把“做了多少次”除以“跨指定边界读写了多少字节”，就是这次工作的**算术强度**。高强度意味着每次搬运能支持更多有用计算。低批量逐 token 解码常接近一次做一行，训练或整段预填能同时做许多行。**不是推理这个名字决定了瓶颈，而是当下能一起算多少、哪些数能复用。**

上面的 384 字节是**一层分两次做前向矩阵乘的流量**。开头的 384 字节是**三层权重合计的容量**。恰好同数，测量对象不同。若权重第二次已在缓存里，跨显存边界的流量就可能比图上少。

[译稿 40:27–45:53｜读入、计算和写回怎样重叠](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=memory) · [译稿 51:22–54:49｜分行做和整批做的差别](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=decode)

<details><summary>把笔迹卡的读写账换成一般矩形，再和五个典型操作比较</summary>

一次调用处理 B 行。读 X 共 BD 项，读 W 共 DK 项，写 Y 共 BK 项。按 bf16 每项两字节，一层矩阵乘法的理想读写与乘加强度是

$$
Q=2(BD+DK+BK),\qquad I\approx\frac{2BDK}{Q}.
$$

固定 D、K，只加行数也不会无限提升强度。约掉 B 可得 $I\approx DK/(D+K+DK/B)$。这里 D 和 K 都是 8，即使有无穷多行，这一模型的强度也只趋近 4；不能把玩具矩阵塞到大卡上就指望跑满。

下面改用长度 n 的向量或 n 阶方阵，点积从第一项开始加，输入读一次，结果写一次。独立 ReLU 与 GELU 算的是粗略操作数，不承诺比较和特殊函数有矩阵乘法的峰值。

| 一次独立操作 | 操作数 | 字节 | 操作数 / 字节 |
| --- | ---: | ---: | ---: |
| ReLU | $n$ 次比较 | $4n$ | $1/4$ |
| GELU | 粗计 $20n$ | $4n$ | 约 5 |
| 向量点积 | $2n-1$ | $4n+2$ | 约 0.5 |
| 行向量乘方阵 | $n(2n-1)$ | $2n^2+4n$ | 约 1 |
| 两方阵相乘 | $n^2(2n-1)$ | $6n^2$ | 约 $n/3$ |

ReLU 若改存 fp32，独立读写就是 $8n$ 字节，按比较计的强度变为 $1/8$。若融合进前一层，读写边界本身就变了，不能照加一笔。相同的理想读写量也不证明 GELU 和 ReLU 在实机上等时。

</details>

## 5. 更快的计算单元，能让这四行跑得更快吗？

设一台机器在搬 1 字节的时间里，最多能完成约 **295 次**矩阵算术。我们的四张卡一起上，也只给它安排了 **2 次**。在这个简化模型里，计算单元再快，数据没到还是得等。

怎样才能越过这条界线？只加卡数还不够，试着把输入行数、宽度和输出宽度一起放大，变成两个大方阵相乘。用课堂的 H100 稠密 bf16 口径，观察 **同一台机器、同一种乘法**是怎么从斜坡走到平顶的。

<form class="rag-reel" id="ridge" tabindex="-1" aria-labelledby="ridge-title">
<div class="rag-toolbar">
<strong id="ridge-title">矩阵边长翻倍，吞吐上界也会一直翻倍吗？</strong>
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
<figure class="diagram" id="ridge-full" title="矩阵边长翻倍，吞吐上界也会一直翻倍吗？"><img src="assets/diagrams/ridge.svg" width="456" height="422" alt="256、512、1024 阶矩阵的强度依次约 85、171、341。H100 拐点约 295，第三个点才落在平台上。" /></figure>
<p><strong>横着选算法，竖着读上限</strong>纵轴单位是每秒万亿次。斜坡的高度由带宽决定，平顶由算力决定。横轴不是边长，是每字节能做的运算数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ridge-1" title="1 / 3　从 256 阶起步"><img src="assets/diagrams/ridge-1.svg" width="456" height="422" alt="蓝绿色点停在斜坡左部，横坐标约 85，纵坐标约 285。" /></figure>
<p><strong>强度约 85，还在等数据</strong>三个方阵各搬一遍，做 256² 个点积。强度约 85.17，按每秒 3.35 万亿字节折算，上限约每秒 285 万亿次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ridge-2" title="2 / 3　一起放大到 512 阶"><img src="assets/diagrams/ridge-2.svg" width="456" height="422" alt="第二点沿斜坡向右上移到强度 170.5、速率 571 附近。" /></figure>
<p><strong>带宽没变，能多算一些</strong>矩阵边长翻倍，每次读到的数可以被更多位置用到。强度升到 170.5，吞吐上限约 571，仍未触顶。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ridge-3" title="3 / 3　再放大到 1024 阶"><img src="assets/diagrams/ridge-3.svg" width="456" height="422" alt="第三点越过 295 的竖线，落在 989.5 的水平平台上，斜坡延长线在平台上方。" /></figure>
<p><strong>越过拐点后要换一条上限</strong>强度约 341。光按带宽推能上千，但这台机器每秒最多约 989.5 万亿次，不能再沿斜线向上。</p>
</div>
</div>
</form>

这条折线叫**屋顶线**（roofline）。它说的是“再理想也到不了更高”，不保证实际能站在屋顶上。小矩阵、额外读写、调度、同步、不同运算单元都会让真实结果更低。吞吐率上升也不代表任务更早结束：大方阵做的总工作量也变了。

[译稿 45:53–48:15｜为什么 ReLU 是四分之一](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=quarter) · [译稿 55:50–57:04｜把同一算法换到另一条带宽线上](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=roof)

<details><summary>用两只秒表推一遍：为什么取较大值，为什么图里是较小值？</summary>

记总工作量为 F，读写字节为 Q，算力峰值为 C，显存带宽为 $\beta$。计算至少要 $F/C$ 秒，读写至少要 $Q/\beta$ 秒。即使两者完全重叠，完成时间也不能比两者中较长的还短。令算术强度 $I=F/Q$：

$$
t\ge\max\left(\frac F C,\frac Q\beta\right)
\quad\Longrightarrow\quad
\frac Ft\le\min(C,\beta I).
$$

左边是耗时的下界；取倒数以后，右边是吞吐的上界。把两条限制相等的位置解出来，拐点 $I_*=C/\beta$。代入 $989.5/3.35\approx295.37$。图中方阵强度按 $(2n-1)/6$ 算，第一个严格越过它的整数边长是 887。这个理论交点绝不是实际 GPU 选择矩阵尺寸的建议。

如果只有带宽翻倍，拐点会左移到约 147.69。512 阶那一点可以碰到原平台，1,024 阶那一点的上限不变。若只把算力翻倍，斜坡本身不会升高。

</details>

### 真要计时，哪一刻才算结束？

把程序的“返回了”和设备的“做完了”分开。想象先前有个任务还要忙两毫秒，提交新任务用一毫秒，设备真正执行新任务要四毫秒。**只给调用前后各打一次时间戳，会读到几？**

<form class="rag-reel" id="clock" tabindex="-1" aria-labelledby="clock-title">
<div class="rag-toolbar">
<strong id="clock-title">同一个四毫秒的设备任务，表上怎么能是 1、6、5？</strong>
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
<figure class="diagram" id="clock-full" title="同一个四毫秒的设备任务，表上怎么能是 1、6、5？"><img src="assets/diagrams/clock.svg" width="456" height="422" alt="无等待只测到提交 1 毫秒；只在末尾等连旧活算入共 6 毫秒；前后都等测到提交加执行 5 毫秒。" /></figure>
<p><strong>看橙色计时区间盖住了谁</strong>这里是自拟的主机墙钟时序。提交可以与旧任务重叠，新任务必须等提交和旧任务都完成。三条横轴都从零开始。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="clock-1" title="1 / 3　只量调用"><img src="assets/diagrams/clock-1.svg" width="456" height="422" alt="计时覆盖 0 至 1 毫秒，新任务真正执行在 2 至 6 毫秒。" /></figure>
<p><strong>一毫秒后主机就回来了</strong>0 到 1 毫秒提交任务，设备还在忙旧工作。若在返回处停表，甚至没覆盖新任务开始的时刻。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="clock-2" title="2 / 3　只在最后等"><img src="assets/diagrams/clock-2.svg" width="456" height="422" alt="计时覆盖 0 至 6 毫秒，旧任务余下两毫秒也落在计时窗内。" /></figure>
<p><strong>这次把前一项也算进来了</strong>提交结束了，还得等旧任务到第 2 毫秒才结束，再执行四毫秒。停表在 6，读数混进了排队。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="clock-3" title="3 / 3　前后都等"><img src="assets/diagrams/clock-3.svg" width="456" height="422" alt="先等到旧任务结束，计时窗由 2 至 7 毫秒，含一毫秒提交和四毫秒执行。" /></figure>
<p><strong>这段墙钟包含了提交成本</strong>先等到第 2 毫秒才开始计时。2 到 3 提交，3 到 7 执行，最后等它完成才停。读数 5，不是纯设备执行的 4。</p>
</div>
</div>
</form>

这解释了一个常见假象：多加了一行同步，怎么反而“变慢”了？可能原先只量了发任务的时间。上图刻意隔离一次调用；研究流水执行的平均吞吐时，往往应在整段重复工作外计时，不要在每一小步都插入新的等待。[译稿 34:46–36:12｜五次计时的两端](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=timing) · [估算与测量](#/c/stanford-cs336-2026/lec/bridge08?v=notes)

<details><summary>从每秒算到天数：为什么开场两次“打五折”不是重复扣减？</summary>

**工作量**用 FLOPs，**速率**用 FLOP/s。先从规格里挑对用于稠密计算的峰值：此处带稀疏条件的 1,979 TFLOP/s 除以二，得到每张卡 989.5 TFLOP/s。已经写明稠密峰值的数字不能再除一次。第二步再估计实际训练能用到稠密峰值的多少，这才是模型浮点运算利用率（MFU）。

令 $N$ 为卡数，$t$ 为整个计时段的墙钟秒数。按声明的模型逻辑工作量计算：

$$
\mathrm{MFU}=\frac{F_{\rm model}}{tNC},\qquad
 t\approx\frac{6TP}{NC\,\mathrm{MFU}}.
$$

[开场的题目](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=days)：700 亿参数、15 万亿 token、1,024 张 H100，假定 MFU 为 0.5。约 $6.3\times10^{24}$ 次，除以每天 $4.37723136\times10^{22}$ 次，得到 **143.93 天**。换成八张 H100，完全按峰值跑[一周](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=week)，则是 $4.7875968\times10^{21}$ 次，还没打第二个折。

统计整步时间时，通信和停顿能把 MFU 拉低。重算多付的硬件工作别塞进分子冒充有用模型计算。一个矩阵内核的效率也不是整次训练的利用率。若实际时间里另有评估、存档、故障恢复，还要说明是否计入；这里不是排期承诺。

</details>

## 6. 怎样分两轮，才和原来更新同一次？

开头的题现在只剩一个陷阱。前两张卡一跑完就改参数，后两张卡用的已经不是同一份表。那叫做了两次更新，不是把一次更新拆小。

沿用小表里那个共享权重。甲乙的两份贡献是 10 和 2。让丙、丁在这个局部检查里用与乙相同的输入，各自也贡献 2。**这次目标换成四张卡的平均损失**，先预测整批梯度。再试试把第一张单独算，另三张一组，两个平均数直接对半分，会不会一样？

<form class="rag-reel" id="micro-split" tabindex="-1" aria-labelledby="micro-split-title">
<div class="rag-toolbar">
<strong id="micro-split-title">算完一轮清掉什么，留下什么？</strong>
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
<figure class="diagram" id="micro-split-full" title="算完一轮清掉什么，留下什么？"><img src="assets/diagrams/micro-split.svg" width="456" height="422" alt="甲乙贡献合计 12，丙丁再加 4，累计 16 后除以 4 得 4。若按一张和三张分组再平分组均值，错得 6。" /></figure>
<p><strong>留的是累计贡献，不是上一轮的激活</strong>四张卡共用一张不变的权重表。上方看当前哪两行在工作，下方看同一格梯度累计了多少。最后要除以四张卡。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="micro-split-1" title="1 / 5　先处理甲乙"><img src="assets/diagrams/micro-split-1.svg" width="456" height="422" alt="甲、乙在用两个激活槽，累计条得到 10 和 2 两段，权重未更新。" /></figure>
<p><strong>第一轮只反传，先不更新</strong>两张卡各留三层结果，共 96 字节。反传后，目标权重的梯度缓冲里积了 10 加 2，等于 12。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="micro-split-2" title="2 / 5　释放第一轮激活"><img src="assets/diagrams/micro-split-2.svg" width="456" height="422" alt="两格激活槽变空，梯度条仍停在 12，表示跨微批保留。" /></figure>
<p><strong>不能把 12 也清掉</strong>第一轮反传已经用过的中间值可以让位。缓冲里的 12 还要等下一轮，参数也保持不变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="micro-split-3" title="3 / 5　换丙丁进来"><img src="assets/diagrams/micro-split-3.svg" width="456" height="422" alt="丙丁复用两格，梯度条从 12 延到 16，末端各增加 2。" /></figure>
<p><strong>再添两份 2</strong>用刚才那两个槽，不另开新槽。丙丁反传再贡献 4，累计值变成 16。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="micro-split-4" title="4 / 5　凑齐四张再更新"><img src="assets/diagrams/micro-split-4.svg" width="456" height="422" alt="梯度 16 经除以四得到 4，指向一次更新，两个激活槽都已释放。" /></figure>
<p><strong>整批平均是 4</strong>累计 16 除以总卡数 4，拿平均值更新一次。随后清掉梯度，下一次更新再从头积。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="micro-split-5" title="5 / 5　不等长的反例"><img src="assets/diagrams/micro-split-5.svg" width="456" height="422" alt="错误把一张卡和三张卡的组均值各占一半，得到 6。正确四份中第一组只占一份，得到 4。" /></figure>
<p><strong>两组不一定各占一半</strong>只验算权重，暂时放宽容量。第一组只有甲，均值 10；其余三张均值 2。直接对半是 6。应按一比三分，得到 4。</p>
</div>
</div>
</form>

这叫**梯度累积**。按当前题设，2 加 2 的分法刚好满足 2,400 字节。最后的 1 加 3 只是用来暴露平均数错误：三张一轮还要 144 字节，超过这道题的 96 字节余量。想在同一预算下试不等长，可以改成 1 加 1 加 2。

[译稿 72:10–73:20｜微批减少的是激活，不是整批计算](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=accumulate) · [资料 §8｜同一批里换了缩放倍数，为什么除不回来？](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=mix-scales)

<details><summary>如果每个微批的损失已经取过平均，该按多少加回去？</summary>

记第 j 份有 $n_j$ 个有效样本，该份平均损失为 $\bar{\mathcal L}_j$，整批有效总数 $N=\sum_j n_j$。参数始终不变，每个样本的目标可独立相加时，整批平均的梯度是

$$
\nabla\bar{\mathcal L}=\sum_j\frac{n_j}{N}\nabla\bar{\mathcal L}_j.
$$

若按有效 token 计平均，权重用未被屏蔽的目标 token 数，不是句子条数。全部等长才能直接给每份乘相同的 $1/m$。有效数为零的那份不取均值；整批都无有效目标时，没有一个可以拿来做这次平均的分母。

这不是说两个程序逐位相同。批内统计、跨样本损失、随机掩码和加法顺序都可能让结果不同。梯度裁剪这样的非线性操作也应按目标的更新粒度安排，不能擅自在每一小份上先截断。

</details>

## 7. 如果不拆卡片，改成少留几层呢？

还记得那 96 字节吗？一层四张卡要 4 × 8 × 2 = 64 字节。只留一个边界，眼下看起来够了。可是反传到一半，还要挤出地方**重新得到中间那一层**。只算正向结束时有多满，可能恰好漏掉最挤的一刻。

把三道关分别叫 1、2、3，输出叫 h₁、h₂、h₃。做一次有意简化的实验：第一关之后留 h₁，第二关的结果不长期保存。假设第三关反向时需要 h₂，重做第二关期间又不覆盖 h₁。现在，四张卡还能放下吗？

<form class="rag-reel" id="keep-block" tabindex="-1" aria-labelledby="keep-block-title">
<div class="rag-toolbar">
<strong id="keep-block-title">正向只留一份，不等于反向只要一份</strong>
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
<figure class="diagram" id="keep-block-full" title="正向只留一份，不等于反向只要一份"><img src="assets/diagrams/keep-block.svg" width="456" height="422" alt="前向只长期留 h₁，占 64 字节；反向需要重建 h₂ 时两者同时占 128 字节，超过 96 字节。" /></figure>
<p><strong>只追踪 h₁、h₂ 这两份内部值</strong>每份都是四行八列，64 字节。为给这种办法最大的机会，输入、出口和工作区先不计。即使这样，重算时仍能超过 96 字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-block-1" title="1 / 4　选一个边界"><img src="assets/diagrams/keep-block-1.svg" width="456" height="422" alt="三层链上仅 h₁ 长期保留，h₂ 虚线，容量条为 64 字节。" /></figure>
<p><strong>让 h₁ 等着反向回来</strong>第三关用过 h₂ 后就不继续保留它。现在只数两份内部值，h₁ 还占 64 字节，预算内。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-block-2" title="2 / 4　反向走到第三关"><img src="assets/diagrams/keep-block-2.svg" width="456" height="422" alt="反传箭头回指第三关，缺少的输入 h₂ 被圈出，h₁ 还没有释放。" /></figure>
<p><strong>只知道出口还不够</strong>要算第三张权重表的梯度，必须找回它的输入 h₂。最近留下的不是它，而是左边一关的 h₁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-block-3" title="3 / 4　再跑第二关"><img src="assets/diagrams/keep-block-3.svg" width="456" height="422" alt="从 h₁ 向 h₂ 出现重建箭头，两段各 64 字节，第二段超出界线 32 字节。" /></figure>
<p><strong>最挤的一刻出现在重建时</strong>从 h₁ 算出 h₂。在这套不覆盖输入的安排下，两份一共 128 字节，超过可用空间 32 字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-block-4" title="4 / 4　用完再释放"><img src="assets/diagrams/keep-block-4.svg" width="456" height="422" alt="重建的一段释放后条形缩短到 64，峰值标记仍留在 128。" /></figure>
<p><strong>后面变空，救不了刚才的超支</strong>算完需要 h₂ 的部分，才能让它让位。即使现在又回到 64，峰值仍是 128。</p>
</div>
</div>
</form>

这就是**激活检查点**在做的交换：保留少数边界，用额外的前向工作换中间结果的存活时间。图里只数两份内部值就已超支，没说所有实现都得同时放这两份。换切分、复用缓冲、拆微批，都可能改变峰值。

还有一个容易重复扣减的地方：开头按每层**一份**值估算。课堂说可能“省一半”的图，起点是假设每层在 ReLU 前后**各留一份**。不能把后者的减半直接套在前者上。

[译稿 73:20–76:16｜从 h₂ 再算 g₃](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=checkpoint) · [资料 §5｜把三关扩到九关，逐段重建](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=segment-replay)

<details><summary>每隔几层留一次？“根号 L”到底数的是什么？</summary>

考虑 L 层的简单链，每层保存量与前向成本相近。每 k 层保留一个边界，反向到一段时完整重建一次，在段内暂存所需结果，算完就释放。边界约 $L/k$ 份，段内最多约 k 份，峰值层数为

$$
O(L/k+k).
$$

取 $k\approx\sqrt L$ 可以让两项同量级。**一个段**重建 $O(k)$ 次层运算，**所有段**加起来额外做 $O(L)$ 次层运算，而不是全网只做 $O(\sqrt L)$ 次。若每求一层的梯度就从输入重新跑到它前面，又不保存任何可复用的内部结果，则额外代价可能变成 $0+1+\cdots+(L-1)$，即平方量级。各层大小悬殊、存在跳连、框架提前停止重算时，这个等长链估计都得再改。

</details>

## 8. 真拿这张预算表做决定，先改哪一行？

| 只改变这一件事 | 开头那张纸面账 | 能否通过 2,400 字节这道题？ |
| --- | ---: | --- |
| 四张同时过，原配置 | 2,304 + 192 = 2,496 | 差 96 |
| 每轮两张，累计后更新 | 2,304 + 96 = 2,400 | 刚好，仍用 Adam |
| 每轮一张，累计后更新 | 2,304 + 48 = 2,352 | 能，但单次乘法更小 |
| 四张同时过，改成只留一份 fp32 平方和的 AdaGrad | 1,536 + 192 = 1,728 | 能，更新规则也改了 |
| 原来就存 fp32 参数和梯度，仍留两份 fp32 历史 | 3,072，尚未计激活 | 连一张都无解 |

要保留原来训练的目标和更新次数，先试两张一轮。要是可用空间连固定状态都装不下，继续切微批就没有意义。要是内存够、时间不够，反而应该回头看能不能扩大单次矩阵，提高复用。

**不要拿 2,400 当成真机能跑的保证。** 这道题有意把几类状态和激活同时预留。实际还要看每个张量何时产生、何时释放、和谁共享存储、分配器保留量、工作区与设备上的其他占用。尤其要找第一次更新前后，优化器状态有没有刚刚建起来。

<details><summary>用一张式子换精度、换优化器、换机器</summary>

参数数目 $P=LD^2$，一次处理 b 行。若每层只留一份激活，令参数、梯度、所有历史合计和激活每个数的字节分别为 $s_w,s_g,s_o,s_a$，预留量为

$$
M=P(s_w+s_g+s_o)+bLDs_a.
$$

开头取 2、2、8、2。若另有 fp32 主权重副本，再加 $4P$；若原参数就是更新用的 fp32 那份，不要重复加。`autocast` 是按算子选择精度，不是这样的存储清单。[资料 §7｜哪个数真的变成了半精度？](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=amp-route)

单个普通稠密张量的逻辑载荷是 `numel() × element_size()`，多个张量可能指向同一块底层存储。反过来，很小的切片也可能让整块大存储一直留着。[资料 §2｜转置、复制与存储](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=view-store) · [共享存储与步幅](#/c/stanford-cs336-2026/lec/bridge05?v=notes)

[译稿 69:20–71:43｜为什么梯度不能拿参数字节数再乘二](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=byte-error)。把这套 12 字节的假设放大，八张各 80 GB 的卡，理想均分时固定状态最多约 $640\times10^9/12=53.33\times10^9$ 个参数。每张卡都复制完整状态时，单卡上界只有约 66.7 亿个参数，二者都还没给激活留位置。

</details>

## 9. 把纸盖住，再改一个条件

<details><summary>预算只剩 2,300 字节，每轮一张能不能过？</summary>

不能。固定状态已经要 2,304 字节。先查参数、梯度和历史的精度与放置，别再指望缩小激活解决问题。[重新放进两份历史](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=memory-limit)

</details>

<details><summary>把每轮 4 张改成 1 张，哪些量缩到四分之一？总工作也少到四分之一吗？</summary>

每轮按层留的激活从 192 降到 48，单轮前向也只剩原来的四分之一。要做四轮才能更新，四张卡的总逻辑工作量并没有因此减少。权重、参数梯度和优化器历史不跟着缩小。按图中读写边界，单层总流量反而从 256 增到 640 字节。

</details>

<details><summary>四张卡如果分成 1、1、2 三份，正确的梯度是多少？</summary>

三份平均各是 10、2、2。按卡数分配份额，$10/4+2/4+2/2=4$。直接把三个平均再平均得到 $14/3$，错了。每份都单独更新一次也不等价，因为后面用到的权重会变。

</details>

<details><summary>把图中 5、−1、2、3 先过 ReLU，再按平方和的一半算损失，哪个答案会变？</summary>

负一被压到零，损失从 19.5 变成 19。甲的第二个出口不再回传那一份，第一项输入的梯度从 6 变成 5。第一列第二个权重仍由第一个出口接收 10 和 2，共 12。这也是为什么不能只验一格就判整张表都对。

</details>

<details><summary>把 bf16 换成 fp32，三层的 4,608 次主项要翻倍吗？</summary>

不变，乘加的下标组合没有变。换掉的载荷字节翻倍，运算峰值也可能改变；若两份历史原本就是 fp32，它们不翻倍。[看为什么同是 16 位也会丢掉不同的数](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=unit-lost)。

</details>

<details><summary>MFU 很低，是不是梯度写错了？三份张量名字是否就占三份空间？</summary>

两件事都需要独立证据。先拿小表检查值和梯度，再查峰值口径、同步、读写和等待。名字能指向同一存储，令牌数相同的不同实现也能有不同临时峰值。没有性能比值可以替代正确性检查。

</details>

<details><summary>九层每三层留一次，额外只做三层吗？</summary>

不是。若三段各完整重跑一次，就是九层。三是单段的长度。重算还必须复现正确的前向，不能只看输出形状。[换一次全局偏移试试](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=replay-drift)。

</details>

## 按问题回到课堂

每一行的时间是讲述范围。点问题到附近的 recording 图与译注；图下另标的预览时间不代表讲述起止。

| 讲述 | 从哪一个问题回看 |
| --- | --- |
| 00:05–01:01 | [Marin 训练与预测差多少？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=marin) |
| 01:01–04:43 | [训练天数和容量上界为什么要分开算？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=capacity) |
| 04:43–08:06 | [一个张量怎么算字节？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=payload) |
| 08:06–13:07 | [哪种十六位格式装不下极小数？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=underflow) |
| 13:07–17:00 | [fp8、块缩放和一位推理的区别](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=block) |
| 17:00–18:03 | [GPU 代码为何没有在课堂执行？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=device) |
| 18:03–22:50 | [不同位置怎样只在同一批内相乘？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=batch) |
| 22:50–24:03 | [归约是否自带加速？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=reduce) |
| 24:03–27:27 | [拆头、变换与并轴次序](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=split) |
| 27:27–30:50 | [每秒和总量怎么换算？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=units) |
| 30:50–34:46 | [用的是哪种矩阵乘法计数？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=matmul) |
| 34:46–40:27 | [为何实际值和峰值差这么多？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=mfu) |
| 40:27–45:53 | [搬运与计算哪一项更久？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=overlap) |
| 45:53–49:46 | [ReLU 与 GELU 都在等什么？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=gelu) |
| 49:46–51:22 | [矩阵乘向量有没有跨过界线？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=matvec) |
| 51:22–54:49 | [方阵为什么有机会跑满？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=square) |
| 54:49–57:04 | [加速器配比提问与屋顶线](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=roof) |
| 57:04–60:16 | [带 ReLU 的块和单点回归](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=network) |
| 60:16–66:47 | [同一层两份梯度留下什么轴？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=back-input) |
| 66:47–69:20 | [AdaGrad 留下的量是什么？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=history) |
| 69:20–72:10 | [状态字节如何修正？为什么跳过训练循环？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=byte-error) |
| 72:10–73:20 | [何时才清掉梯度？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=accumulate) |
| 73:20–76:16 | [反向缺的激活从哪里补？](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=remat) |
| 76:16–77:21 | [按步计数的最后一处更正](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=summary) |

## 来源与阅读边界

- Percy Liang，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)第 2 讲，2026-04-01；[官方录像版编程讲义](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording)，[固定快照](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)内嵌源码。H100 数值沿用课堂指定口径，不是新硬件报价或跑分。时间按 Stanford Online 本片英文字幕取近似整秒；00:00–00:05 和 77:21–77:25 为首尾无字幕区，精确空隙和预览说明在[中文译稿](#/c/stanford-cs336-2026/lec/lec02?v=draft)。
- 四张笔迹卡、容量上限、梯度局部试验与计时窗口均为编者举例。框架分工和版本见[课程资料](#/c/stanford-cs336-2026/lec/lec02?v=materials)：einops 0.8.2 与 PyTorch 2.15 文档是编者选读，并非据此推定课堂环境。浮点基础可回看[浮点数、误差与稳定性](#/c/stanford-cs336-2026/lec/bridge07?v=notes)，优化器历史见[优化器专题](#/c/stanford-cs336-2026/lec/ext02?v=notes)。
- 这些账目只能作小规模检查；完整模型的实现与计算边界按 [A1 实验指导](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)和当季要求判断。
