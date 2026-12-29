---
source: Percy Liang · Stanford CS336 · Spring 2026 · L06 Kernels and Triton
video: Stanford Online · xnDHaNUvHBg · 86:41
license: 评分表、分步图和反例为编者原创。课堂与文档另有各自的权利人。
status: 讲述按英文字幕定位。图中是可手算的地址、依赖和资源模型，不是设备实测或作业实现。
---

# 明明两个选项打平，为什么概率加起来只有一半？

给五道二选一的题打分。第 2 题，两个选项都得了 0 分。你让 GPU 把分数换成概率，得到 **¼、¼**。没有报错，两个选项果然一样大。可剩下那一半去哪儿了？

先别急着改公式。还发现一件怪事：第 1 题原本是乙胜，算出来却是甲胜。两个问题都出在读数这一步，却要用不同的方法修。

| 题号，从 0 开始 | 0 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 甲 | 2 | 3 | 0 | 2 | 5 |
| 乙 | 1 | 4 | 0 | 3 | 6 |

原始表按行存，先放完甲，再放乙。我们要按题看，最好每行放一道题。给这张表做个**转置视图**，从 2 行 5 列变成 5 行 2 列。屏幕上的样子变了，内存里的十个数一个都没搬。

## 1. 取到合法地址，为什么还能把胜者颠倒？

先问一个具体问题：第 1 题的乙，应该去十格里的第几格拿？这里下标也从 0 开始。先在表里找到分数 **4**，再播放，看看把翻转后的表当成连续数组会怎样。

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

<form class="rag-reel" id="stride-map" tabindex="-1" aria-labelledby="stride-map-title">
<div class="rag-toolbar">
<strong id="stride-map-title">同一张表，谁拿走了乙的 4？</strong>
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
<figure class="diagram" id="stride-map-full" title="新坐标，旧地址"><img src="assets/diagrams/stride-map.svg" width="460" height="386" alt="上排十个格子是原来的存储。下边看第 1 题。拿错的 0、2 也都在数组里面，越界检查救不了它。" /></figure>
<p><strong>新坐标，旧地址</strong>上排十个格子是原来的存储。下边看第 1 题。拿错的 0、2 也都在数组里面，越界检查救不了它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stride-map-1" title="1 / 4　沿旧表铺开"><img src="assets/diagrams/stride-map-1.svg" width="460" height="386" alt="甲在偏移 0 到 4，乙在 5 到 9。同一道题的两项，始终相隔五格。" /></figure>
<p><strong>沿旧表铺开</strong>甲在偏移 0 到 4，乙在 5 到 9。同一道题的两项，始终相隔五格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stride-map-2" title="2 / 4　误以为每题挨着存"><img src="assets/diagrams/stride-map-2.svg" width="460" height="386" alt="把题号 1 乘以 2，去偏移 2、3 读。得到 0、2，连甲的分数都读错了。" /></figure>
<p><strong>误以为每题挨着存</strong>把题号 1 乘以 2，去偏移 2、3 读。得到 0、2，连甲的分数都读错了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stride-map-3" title="3 / 4　再追一格，暴露另一种错误"><img src="assets/diagrams/stride-map-3.svg" width="460" height="386" alt="起点改对了，若仍只加 1，会取偏移 1、2 的 3、0。甲被错判为胜者。" /></figure>
<p><strong>再追一格，暴露另一种错误</strong>起点改对了，若仍只加 1，会取偏移 1、2 的 3、0。甲被错判为胜者。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="stride-map-4" title="4 / 4　沿乙的方向跨五格"><img src="assets/diagrams/stride-map-4.svg" width="460" height="386" alt="题号 1 给出偏移 1；转到乙，跨 5 到偏移 6。读到 3、4，乙才是胜者。" /></figure>
<p><strong>沿乙的方向跨五格</strong>题号 1 给出偏移 1；转到乙，跨 5 到偏移 6。读到 3、4，乙才是胜者。</p>
</div>
</div>
</form>

**步长**（stride）说的是：在某个轴上前进一步，底层要跨几个元素。原表换选项跨 5，换题跨 1。转置后按「题、选项」列坐标，步长就是 `(1, 5)`。第 1 题的乙在 `1 × 1 + 1 × 5 = 6`。只传对行步长还不够。

<details>
<summary>指针偏移要乘几次字节数？换一张小表再试。</summary>

设指针已经指向视图的第一个元素。行号 $i$、列号 $j$，两个元素步长分别是 $s_0,s_1$，相对偏移为

$$
\Delta=i s_0+j s_1.
$$

用带类型的指针加偏移，写的是元素数。若每个数占 4 字节，偏移 6 的字节地址才是起点加 24。不要在类型已经处理跨度时再乘一次 4。若从底层存储首地址而非视图首元素起算，还要计入视图本身的起始偏移。

连续的 2 × 3 表转置成 3 × 2，步长由 `(3, 1)` 变成 `(1, 3)`。现在 `(1, 1)` 的偏移是 4，套用新形状的连续公式却会得到 3。`row × N + col` 隐含布局为 `(N, 1)`；即便改成 `row × row_stride + col`，仍假定列步长为 1。

</details>

这给了两个合理的接口：接受真实步长；或者限定输入连续，明确让调用方先整理。后者会多一次搬运，比较速度时不能让它从计时里悄悄消失。[课堂 78:53–79:54：用两行四列把坐标落到一条线上。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=stride)

## 2. 读对了两个零，为什么还各少了一半？

为只看第二个问题，直接把第 2 题的两个零交给 GPU。我们希望用 **softmax** 分配份额：每个分数先换成指数，再除以全体指数的和。分数 0 对应的指数是 **1**。把不存在的两项也补成 0，究竟会多出几份？

<form class="rag-reel" id="row-mask" tabindex="-1" aria-labelledby="row-mask-title">
<div class="rag-toolbar">
<strong id="row-mask-title">读的时候挡，还是写的时候挡？</strong>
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
<figure class="diagram" id="row-mask-full" title="同样只写两个数"><img src="assets/diagrams/row-mask.svg" width="460" height="386" alt="上下两路都不写第 2、3 列。看两排条带的长度，先找出哪一步已经失去了那一半。" /></figure>
<p><strong>同样只写两个数</strong>上下两路都不写第 2、3 列。看两排条带的长度，先找出哪一步已经失去了那一半。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="row-mask-1" title="1 / 4　给两个真选项留四个位置"><img src="assets/diagrams/row-mask-1.svg" width="460" height="386" alt="浅灰格不是第三、第四个选项。为了一次处理四个位置，后两格在逻辑上存在，在这行的地址范围里却不存在。" /></figure>
<p><strong>给两个真选项留四个位置</strong>浅灰格不是第三、第四个选项。为了一次处理四个位置，后两格在逻辑上存在，在这行的地址范围里却不存在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="row-mask-2" title="2 / 4　补零也领到了份额"><img src="assets/diagrams/row-mask-2.svg" width="460" height="386" alt="两个空位也填 0，取指数后四个 1 平分一整条。真实的甲乙合计只占一半。" /></figure>
<p><strong>补零也领到了份额</strong>两个空位也填 0，取指数后四个 1 平分一整条。真实的甲乙合计只占一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="row-mask-3" title="3 / 4　写回前才截断，晚了"><img src="assets/diagrams/row-mask-3.svg" width="460" height="386" alt="只把前两份写回，分母仍是 4。丢掉的是两个结果，没丢掉它们对分母的影响。" /></figure>
<p><strong>写回前才截断，晚了</strong>只把前两份写回，分母仍是 4。丢掉的是两个结果，没丢掉它们对分母的影响。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="row-mask-4" title="4 / 4　让空位从分母里消失"><img src="assets/diagrams/row-mask-4.svg" width="460" height="386" alt="读取时挡住两格，用负无穷代替。它们的指数是 0；分母变回 2，甲乙各得一半。" /></figure>
<p><strong>让空位从分母里消失</strong>读取时挡住两格，用负无穷代替。它们的指数是 0；分母变回 2，甲乙各得一半。</p>
</div>
</div>
</form>

这才是开头的另一个错误。遮罩 **mask** 要做两件不同的事。第一，不合法的地址就不读、不写，不能先越界读再乘零。第二，对没读进来的位置，若它还会参与后面的计算，得给它一个**不会改变结果的值**。

| 接着要做什么 | 空位放什么 | 为什么 |
| --- | --- | --- |
| 求和 | 0 | 总和不变 |
| 比大小 | 负无穷 | 即使有效项全为负也不会抢到最大值 |
| 矩阵乘的缩并尾部 | 两边缺项补 0 | 这一项乘积不贡献结果 |
| 有有限有效项的 softmax | 分数填负无穷 | 在求最大值和分母之前就排除它 |

<details>
<summary>很大的分数、全被挡住的一行，以及「合法但不能读」有什么区别？</summary>

同一题只在选项轴上归一化。对一行有限有效分数 $x_j$，先减行最大值 $m$，让有效指数都不超过 1：

$$
m=\max_j x_j,\qquad w_j=e^{x_j-m},\qquad y_j=\frac{w_j}{\sum_k w_k}.
$$

减同一个数，相当于给分子分母乘相同的系数。第 1 题的 3、4 变成 −1、0，甲约 0.269，乙约 0.731。把分数同时加 1,000，答案不应变；直接求大数指数却可能溢出。

如果整行都不可选，没有一个有限分数，拿 $-\infty-(-\infty)$ 就会产生 NaN。空行怎么返回必须看算子约定；输入含正无穷或 NaN 也非普通有限值的保证范围。另一个容易混淆的地方：填充格可能根本没有地址，而语言模型里的未来词有合法地址，只是按任务规则不得参与当前归一化。见[资料：哪一整片可以跳过](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=causal-tiles)。

</details>

[课堂 60:23–64:30：为什么每个实例认领一行。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-flow) 行能独立处理，行里的分母却不能各算各的。

## 3. 同样切成三片，谁来收尾？

现在把五题按题号真正排紧，得到连续的一条带：**2、1、3、4｜0、0、2、3｜5、6**。末尾两项外面没有别的数据。先只做一件互不依赖的事，例如给十个分数逐个做 GELU。每次处理四项，最后两个位置归谁？

<form class="rag-reel" id="program-mask" tabindex="-1" aria-labelledby="program-mask-title">
<div class="rag-toolbar">
<strong id="program-mask-title">十个数，三个独立的领取区间</strong>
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
<figure class="diagram" id="program-mask-full" title="只守住自己的位置"><img src="assets/program-mask.svg" width="460" height="386" alt="蓝色是已领取的合法下标，灰色是新的一块还没开始。最下面两格画叉，不能拿它们当成待填的分数。" /></figure>
<p><strong>只守住自己的位置</strong>蓝色是已领取的合法下标，灰色是新的一块还没开始。最下面两格画叉，不能拿它们当成待填的分数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="program-mask-1" title="1 / 3　0 号从 0 开始"><img src="assets/diagrams/program-mask-1.svg" width="460" height="386" alt="四格依次是下标 0、1、2、3。这个实例不需要知道别人的输出。" /></figure>
<p><strong>0 号从 0 开始</strong>四格依次是下标 0、1、2、3。这个实例不需要知道别人的输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="program-mask-2" title="2 / 3　1 号从 4 开始"><img src="assets/diagrams/program-mask-2.svg" width="460" height="386" alt="同一份指令，换一个编号，整个领取区间就右移四格。处理下标 4 到 7。" /></figure>
<p><strong>1 号从 4 开始</strong>同一份指令，换一个编号，整个领取区间就右移四格。处理下标 4 到 7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="program-mask-3" title="3 / 3　2 号只剩两项"><img src="assets/diagrams/program-mask-3.svg" width="460" height="386" alt="计算下标仍得到 8、9、10、11。只有 8 和 9 小于 10，因此读和写都只放行两格。" /></figure>
<p><strong>2 号只剩两项</strong>计算下标仍得到 8、9、10、11。只有 8 和 9 小于 10，因此读和写都只放行两格。</p>
</div>
</div>
</form>

一个 **program** 是一次逻辑执行，拿到自己的编号；把所有实例怎么排、发多少个告诉系统，叫给出 **grid**。每次处理的那一小片数据叫 **tile**。区别很实在：刚才三片可由三个实例独立处理，下面的三片却要共用一个总数。

<details>
<summary>如何证明没有漏项，也没有两个人抢写一个位置？</summary>

设逻辑块宽 $B=4$，元素数 $N=10$，发 $\lceil N/B\rceil=3$ 个实例。实例 $p$ 的局部位置 $r$ 对应 $i=pB+r$，其中 $0\le r<B$。反过来，任意 $0\le i<N$ 都有唯一的商 $\lfloor i/B\rfloor$ 和余数 $i\bmod B$。所以每个合法输出正好写一次。边界测试不能只用整除的长度，试 1、3、4、5、10。

这个证明针对地址互不重叠的输出。若不同坐标别名到同一个存储格，仅凭逻辑坐标唯一还不能证明写入安全。

</details>

### 一条线程会不会只管一个数？

不会总是这样。`BLOCK_SIZE` 在这个向量例子里数的是逻辑元素；`num_warps` 等配置才会影响怎么把它们分配给执行线程。CUDA 里常从单个线程想起；这里可先把一次 program 理解成一个普通线程块要做的工作，不要把这个对应硬套到所有后端和集群配置。

<form class="rag-reel" id="coarse-lane" tabindex="-1" aria-labelledby="coarse-lane-title">
<div class="rag-toolbar">
<strong id="coarse-lane-title">一个线程如何吃下八个元素？</strong>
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
<figure class="diagram" id="coarse-lane-full" title="上下两半合成一块"><img src="assets/diagrams/coarse-lane.svg" width="460" height="386" alt="固定版 GELU 的一块有 1,024 项。先把每 4 项画成一小格，只放大最左两组和最右一组，省略号中还有同样的组。" /></figure>
<p><strong>上下两半合成一块</strong>固定版 GELU 的一块有 1,024 项。先把每 4 项画成一小格，只放大最左两组和最右一组，省略号中还有同样的组。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coarse-lane-1" title="1 / 4　第 0 个线程先读四项"><img src="assets/diagrams/coarse-lane-1.svg" width="460" height="386" alt="第一组从偏移 0 开始，四个相邻的数是 0 到 3。这里画的是下标，不是这些格子存的分数。" /></figure>
<p><strong>第 0 个线程先读四项</strong>第一组从偏移 0 开始，四个相邻的数是 0 到 3。这里画的是下标，不是这些格子存的分数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coarse-lane-2" title="2 / 4　同一线程再跨半块"><img src="assets/diagrams/coarse-lane-2.svg" width="460" height="386" alt="第二组从 512 开始，又读四项。它们与前一组对应项相隔 512 个 FP32 元素，也就是 2,048 字节。" /></figure>
<p><strong>同一线程再跨半块</strong>第二组从 512 开始，又读四项。它们与前一组对应项相隔 512 个 FP32 元素，也就是 2,048 字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coarse-lane-3" title="3 / 4　换到线程 1"><img src="assets/diagrams/coarse-lane-3.svg" width="460" height="386" alt="两组起点一起向右移四项，读的是 4 到 7 和 516 到 519。不是把同一组数算第二遍。" /></figure>
<p><strong>换到线程 1</strong>两组起点一起向右移四项，读的是 4 到 7 和 516 到 519。不是把同一组数算第二遍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="coarse-lane-4" title="4 / 4　最后一条也刚好填满"><img src="assets/diagrams/coarse-lane-4.svg" width="460" height="386" alt="线程 127 的两组是 508 到 511 和 1,020 到 1,023。128 条线程，一条八项，合起来才是 1,024。" /></figure>
<p><strong>最后一条也刚好填满</strong>线程 127 的两组是 508 到 511 和 1,020 到 1,023。128 条线程，一条八项，合起来才是 1,024。</p>
</div>
</div>
</form>

这是从[课堂 50:41–54:12 展示的 PTX 对应固定文件](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=ptx)读出的映射，不是每次编译都保证的规则。线程少、每个线程做更多项叫**线程粗化**。它可能摊薄索引成本，也可能占用更多寄存器。

### 把这十个数合成一个校验和

假如三个实例各算一个局部和，都把结果写到同一个标量，最后会自动变成 26 吗？不会。三个普通写入互相覆盖，没有完成一次求和。先换一种组织：**一个实例从头负责到尾**，每次仍只看四格。请盯着第二路，看它什么时候从 1 变成 7。

<form class="rag-reel" id="row-fold" tabindex="-1" aria-labelledby="row-fold-title">
<div class="rag-toolbar">
<strong id="row-fold-title">移动读取窗口，留下四个累加位置</strong>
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
<figure class="diagram" id="row-fold-full" title="总和不必等十格同时到齐"><img src="assets/diagrams/row-fold.svg" width="460" height="386" alt="同一列表示同一路。上面三片轮流送进下面四个累加格。最后把 7、7、5、7 合成 26。" /></figure>
<p><strong>总和不必等十格同时到齐</strong>同一列表示同一路。上面三片轮流送进下面四个累加格。最后把 7、7、5、7 合成 26。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="row-fold-1" title="1 / 4　读下标 0 到 3"><img src="assets/diagrams/row-fold-1.svg" width="460" height="386" alt="四个累加位置从零开始，放进 2、1、3、4。现在的合计是 10，但先别急着输出。" /></figure>
<p><strong>读下标 0 到 3</strong>四个累加位置从零开始，放进 2、1、3、4。现在的合计是 10，但先别急着输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="row-fold-2" title="2 / 4　窗口移动四格"><img src="assets/diagrams/row-fold-2.svg" width="460" height="386" alt="加上 0、0、2、3，前两路没动，后两路变成 5 和 7。四个位置继续留给下一轮。" /></figure>
<p><strong>窗口移动四格</strong>加上 0、0、2、3，前两路没动，后两路变成 5 和 7。四个位置继续留给下一轮。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="row-fold-3" title="3 / 4　只剩 5 和 6"><img src="assets/diagrams/row-fold-3.svg" width="460" height="386" alt="前两路加成 7 和 7。后两格没有地址，不发读取，给加法送两个零。结果是 7、7、5、7。" /></figure>
<p><strong>只剩 5 和 6</strong>前两路加成 7 和 7。后两格没有地址，不发读取，给加法送两个零。结果是 7、7、5、7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="row-fold-4" title="4 / 4　最后才收成一个数"><img src="assets/diagrams/row-fold-4.svg" width="460" height="386" alt="先把相邻两路合成 14 和 12，再合成 26。这里画一种可能的加法树，不是编译器的固定指令顺序。" /></figure>
<p><strong>最后才收成一个数</strong>先把相邻两路合成 14 和 12，再合成 26。这里画一种可能的加法树，不是编译器的固定指令顺序。</p>
</div>
</div>
</form>

现在的分工是一个 program 走三片，不再是三个 program。若要让多个块并行做一个总和，需要明确的第二次归约或合适的原子累加协议。普通块不会自动互等。[课堂 65:23–71:53 特别从 softmax 换成了 row sum。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=row-tiles)

<details>
<summary>为什么能把求和分开？可不可以每片自己算概率？</summary>

对于这条连续带，每个合法下标都且只落在一对「第几片 $t$、片内第几格 $r$」里，因此

$$
a_r=\sum_{t:\ 4t+r<10}x_{4t+r},\qquad s=\sum_{r=0}^{3}a_r.
$$

切分不改变实数加法的和。浮点结果可能受求和顺序影响，长行应考虑累加精度。若每片独立归一化，三片各自和为 1，拼起来就是 3。要合并得保留共同尺度和质量。见[课程资料的在线状态](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=running-mass)和[数学专题](#/c/stanford-cs336-2026/lec/ext05?v=notes)。

</details>

## 4. 另一种校验：同一份输入能否算两个结果？

回到原来甲乙各一行、每行五题的表 A。这次每行交两个数。第一列记「末题减首题再减第 3 题」，第二列记五题总分。把两套权重放在 B 的两列：第一列是 **−1、0、0、−1、1**，第二列全是 1。用同一次矩阵乘就能把两组校验都算出。先心算甲：`5 − 2 − 2` 是多少？

<form class="rag-reel" id="pair-dot" tabindex="-1" aria-labelledby="pair-dot-title">
<div class="rag-toolbar">
<strong id="pair-dot-title">两张输入在走，下方四格不换主人</strong>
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
<figure class="diagram" id="pair-dot-full" title="五个题号分三次用"><img src="assets/diagrams/pair-dot.svg" width="460" height="386" alt="A 横着挑题，B 竖着挑相同题号。两条带相乘，补到同一张 2 × 2 输出。橙色是当前这段输入，蓝色是已用过的部分。" /></figure>
<p><strong>五个题号分三次用</strong>A 横着挑题，B 竖着挑相同题号。两条带相乘，补到同一张 2 × 2 输出。橙色是当前这段输入，蓝色是已用过的部分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-dot-1" title="1 / 4　先用第 0、1 题"><img src="assets/diagrams/pair-dot-1.svg" width="460" height="386" alt="甲的第一列是 −2，第二列是 2 + 3。乙是 −1 和 1 + 4。每个分数都可以给两列用。" /></figure>
<p><strong>先用第 0、1 题</strong>甲的第一列是 −2，第二列是 2 + 3。乙是 −1 和 1 + 4。每个分数都可以给两列用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-dot-2" title="2 / 4　再用第 2、3 题"><img src="assets/diagrams/pair-dot-2.svg" width="460" height="386" alt="第一列各减去 2、3，得到 −4、−4。第二列各加 2、3，得到 7、8。别把上一轮清空。" /></figure>
<p><strong>再用第 2、3 题</strong>第一列各减去 2、3，得到 −4、−4。第二列各加 2、3，得到 7、8。别把上一轮清空。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-dot-3" title="3 / 4　尾片只有第 4 题"><img src="assets/diagrams/pair-dot-3.svg" width="460" height="386" alt="缺的那一项不取数、不贡献乘积。两列都要加甲的 5、乙的 6。最后甲得 1、12，乙得 2、14。" /></figure>
<p><strong>尾片只有第 4 题</strong>缺的那一项不取数、不贡献乘积。两列都要加甲的 5、乙的 6。最后甲得 1、12，乙得 2、14。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-dot-4" title="4 / 4　只写一次完整的四格"><img src="assets/diagrams/pair-dot-4.svg" width="460" height="386" alt="两个总分 12 和 14 合成 26，恰好等于上次的校验和。每格都已经包含五题的贡献。" /></figure>
<p><strong>只写一次完整的四格</strong>两个总分 12 和 14 合成 26，恰好等于上次的校验和。每格都已经包含五题的贡献。</p>
</div>
</div>
</form>

现在能看出**复用**的价值。若四个输出各自去拿五对数，要读 40 个标量。让四格待在同一个输出片里，A 的十个分数、B 的十个权重各取一次，输入变成 20 个标量，仍只写四个结果。这里按一般稠密乘法算，不利用权重恰好有零或重复，忽略缓存、对齐和无效计算。

<details>
<summary>换成大矩阵，怎样证明走对了三条轴？</summary>

设 $A$ 有 $M$ 行 $K$ 列，$B$ 有 $K$ 行 $N$ 列，$C$ 有 $M$ 行 $N$ 列。一个实例认领 $B_M\times B_N$ 的输出片，编号选 A 的行和 B 的列。每次沿共同的 $K$ 轴取 $B_K$ 个位置。两小块形状为 $B_M\times B_K$、$B_K\times B_N$，乘完总是 $B_M\times B_N$。第 $t$ 轮后要保持

$$
\mathrm{acc}_{ij}^{(t)}=\sum_{k\in\text{covered}(t)}A_{ik}B_{kj}.
$$

起始是空和 0。每轮只加未处理的新段；所有 $K$ 到齐，结果才完整。A 的指针沿列前进 $B_K s_{ak}$，B 沿行前进 $B_K s_{bk}$。K 是 A 的**列**和 B 的**行**，别被源码相反的注释带偏。

- 输出行越过 M：相应的 A 不读，C 不写。
- 输出列越过 N：相应的 B 不读，C 不写。
- K 的最后一段不齐：两边越界的乘法项填 0；它发生在归约里面，靠最后挡住 C 的写入修不好。

把本例的输出片从 2 × 2 放大到 4 × 4，K 片仍宽 2。每个输入片只有两行或两列是真的；最后一轮又只有一个真题号。四乘四的逻辑结果区只有四格可写，不是十六格。

</details>

### 少写一次，能不能把最后的截断提前？

假设还要求把负数改成 0，这一步叫 ReLU。与其写完乘积再读回来，不如就在结果要离开时做掉。但如果每轮都顺手截断呢？

<form class="rag-reel" id="late-relu" tabindex="-1" aria-labelledby="late-relu-title">
<div class="rag-toolbar">
<strong id="late-relu-title">盯住甲的第一格：负债何时可以抹掉？</strong>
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
<figure class="diagram" id="late-relu-full" title="同一批 −2、−2、5"><img src="assets/diagrams/late-relu.svg" width="460" height="386" alt="竖线左边是负数，右边是正数。上面等三轮结束再截断，下面每轮都截断。两个终点不在同一个地方。" /></figure>
<p><strong>同一批 −2、−2、5</strong>竖线左边是负数，右边是正数。上面等三轮结束再截断，下面每轮都截断。两个终点不在同一个地方。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="late-relu-1" title="1 / 3　第一段给了 −2"><img src="assets/diagrams/late-relu-1.svg" width="460" height="386" alt="上面保留 −2，下面立刻截为 0。看上去只是扔掉一个暂时不想要的负数。" /></figure>
<p><strong>第一段给了 −2</strong>上面保留 −2，下面立刻截为 0。看上去只是扔掉一个暂时不想要的负数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="late-relu-2" title="2 / 3　第二段再减 2"><img src="assets/diagrams/late-relu-2.svg" width="460" height="386" alt="上面走到 −4，下面从 0 出发又回到 0。分歧已经积累起来。" /></figure>
<p><strong>第二段再减 2</strong>上面走到 −4，下面从 0 出发又回到 0。分歧已经积累起来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="late-relu-3" title="3 / 3　最后加 5"><img src="assets/diagrams/late-relu-3.svg" width="460" height="386" alt="上面先抵消 4，只剩 1。下面的旧账早已丢掉，整整留下 5。最后的 ReLU 再也分不清。" /></figure>
<p><strong>最后加 5</strong>上面先抵消 4，只剩 1。下面的旧账早已丢掉，整整留下 5。最后的 ReLU 再也分不清。</p>
</div>
</div>
</form>

所以能融合的是**完整缩并后的尾部**。一段 −2、一段 3 也足够反驳：相加再截断得 1，分开截断再相加得 3。偏置同理，目标若只要求加一次，别让它跟着每段重复加。[课堂 76:14–78:36 的分块图](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=gemm)和[81:34 以后才出现的激活](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=epilogue)可以连起来读。

<details>
<summary>算一笔真实尺寸的资源账，块是不是越大越好？</summary>

改用 $B_M=B_N=64$、$B_K=32$。假设输入 BF16，每元素 2 字节，累加 FP32，每元素 4 字节。每段两块输入合计 $2(64\times32+32\times64)=8,192$ 字节，即 8 KiB。累加区逻辑载荷为 $4\times64\times64=16$ KiB。一次乘加计两次运算，这段有 262,144 FLOPs，只计输入为 32 FLOP/字节。

计完整输出片，假定各段整齐、无额外中间写回，输入每元素 $b$ 字节，输出每元素 $b_C$ 字节：

$$
F\simeq 2B_MB_NK,\qquad Q\simeq bK(B_M+B_N)+b_C B_MB_N.
$$

若 $K=64$ 且输出也用 BF16，两段读 16 KiB、最终写 8 KiB。524,288 FLOPs 除以 24 KiB，约 21.33 FLOP/字节。若只增大 $B_K$，主项不变，单段暂存却增加；双缓冲还可能把输入暂存翻倍。增大 $B_M,B_N$ 能提高输入复用，也增加累加状态和尾片浪费。这里没计跨块缓存、转换或事务浪费，16 KiB 的逻辑累加量尤其**不能直接当作共享内存分配量**。

</details>

## 5. 地址没错，为什么有时拿到的还是上一题？

把上面的两列校验交给两个不同的 warp，约定它们轮流使用同一片共享缓冲。只盯第一格：开始留着 9，处理甲的第 0 题时要换成 2，下一片同一位置是第 2 题的 0。读的一方只想拿那个 **2**。它有没有可能读到 9？有没有可能读到 0？

<form class="rag-reel" id="tile-lifetime" tabindex="-1" aria-labelledby="tile-lifetime-title">
<div class="rag-toolbar">
<strong id="tile-lifetime-title">同一个缓冲格，两个相反的抢跑</strong>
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
<figure class="diagram" id="tile-lifetime-full" title="两道门夹住同一次读取"><img src="assets/tile-lifetime.svg" width="460" height="386" alt="箭头从左向右推进。先写完 2，读者才进来；读者拿走 2 以后，才能覆写成 0。上、下两条红色支路分别违反其中一道门。" /></figure>
<p><strong>两道门夹住同一次读取</strong>箭头从左向右推进。先写完 2，读者才进来；读者拿走 2 以后，才能覆写成 0。上、下两条红色支路分别违反其中一道门。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tile-lifetime-1" title="1 / 4　旧数还没换就去读"><img src="assets/diagrams/tile-lifetime-1.svg" width="460" height="386" alt="缓冲区仍是上一轮的 9，读者先到了。没有「写完再读」这道门，合法地址也可能给出旧数。" /></figure>
<p><strong>旧数还没换就去读</strong>缓冲区仍是上一轮的 9，读者先到了。没有「写完再读」这道门，合法地址也可能给出旧数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tile-lifetime-2" title="2 / 4　这次等到写入 2"><img src="assets/diagrams/tile-lifetime-2.svg" width="460" height="386" alt="让协作写入完成且对读者可见。第一道门挡住了旧值；但读者尚未完成取数。" /></figure>
<p><strong>这次等到写入 2</strong>让协作写入完成且对读者可见。第一道门挡住了旧值；但读者尚未完成取数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tile-lifetime-3" title="3 / 4　下一片覆盖得太快"><img src="assets/diagrams/tile-lifetime-3.svg" width="460" height="386" alt="写者抢先把 2 换成了下一片的 0。这时读者再到，虽然等过第一道门，读到的仍不是想要的 2。" /></figure>
<p><strong>下一片覆盖得太快</strong>写者抢先把 2 换成了下一片的 0。这时读者再到，虽然等过第一道门，读到的仍不是想要的 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tile-lifetime-4" title="4 / 4　等读者离开再复用"><img src="assets/diagrams/tile-lifetime-4.svg" width="460" height="386" alt="回到刚写好 2 时重排次序。先读出 2，再通过第二道门，最后换成 0。缓冲格现在是 0，读者手上仍是 2。" /></figure>
<p><strong>等读者离开再复用</strong>回到刚写好 2 时重排次序。先读出 2，再通过第二道门，最后换成 0。缓冲格现在是 0，读者手上仍是 2。</p>
</div>
</div>
</form>

这两个先后关系叫**写完再读、读完再覆盖**。图是普通 CUDA 同一线程块跨 warp 共享、单缓冲的例子，红线是缺少同步后可能发生的错误，不是数据竞争时能保证读到的值。[课堂 37:47–38:32：为什么不想手动安排这些事。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=cuda)

<details>
<summary>屏障能等到谁？为什么不能把所有同步都删掉？</summary>

块内屏障需要正确的参与规则。常见安全组织是让越界位置跳过不合法的访存，而不是让一部分参与者绕过其他线程要等的屏障。warp 内通信也不要凭「总会一起走」猜先后。异步拷贝、多缓冲、线程块集群要按各自原语等完成，不能照搬单缓冲图里的两条线。

普通块内屏障等不到另一个块。跨块的下一阶段可以使用有先后依赖的另一条内核，或适用的协作机制；靠普通块在全局内存上自旋等所有块，可能让后来的块连进场的资源都没有。

Triton 在受支持的块内归约等操作中会安排必要通信，不替任意跨 program 的读写、别名和原子操作组合证明正确。`tl.load` 指定读哪些值；它不承诺先到共享内存再去寄存器。寄存器压力过高可能造成 spill，数据落到物理上位于设备内存的 local memory。主机调用同步等待设备完成，与图中两道块内屏障又是两回事。

</details>

## 6. 算对以后，怎样解释快慢？

### 先数来回搬了几趟

回到五道题的概率。逐行找最大值、做减法、取指数、求和、相除。假定每一步结束都把结果送回全局内存，下一步再读；行统计量每行每次只读一个数。先猜一猜：只处理十个分数，会不会累计搬够一百个数？

<form class="rag-reel" id="soft-traffic" tabindex="-1" aria-labelledby="soft-traffic-title">
<div class="rag-toolbar">
<strong id="soft-traffic-title">五步各自写回，和一次读完再写</strong>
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
<figure class="diagram" id="soft-traffic-full" title="十项输入不等于十项流量"><img src="assets/diagrams/soft-traffic.svg" width="460" height="386" alt="每小格代表五个元素。蓝色是读，橙色是写。分开做累计搬 100 个元素；能在片上做完，理想情况只搬 20 个。" /></figure>
<p><strong>十项输入不等于十项流量</strong>每小格代表五个元素。蓝色是读，橙色是写。分开做累计搬 100 个元素；能在片上做完，理想情况只搬 20 个。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="soft-traffic-1" title="1 / 4　找最大值，再做减法"><img src="assets/diagrams/soft-traffic-1.svg" width="460" height="386" alt="读十个分数写五个最大值。做减法再读十个分数和五个最大值，写十个差。两步已搬 40 个元素。" /></figure>
<p><strong>找最大值，再做减法</strong>读十个分数写五个最大值。做减法再读十个分数和五个最大值，写十个差。两步已搬 40 个元素。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="soft-traffic-2" title="2 / 4　指数与行和"><img src="assets/diagrams/soft-traffic-2.svg" width="460" height="386" alt="指数读十写十，求和又读十写五。累计从 40 加到 75，最后一步还没动。" /></figure>
<p><strong>指数与行和</strong>指数读十写十，求和又读十写五。累计从 40 加到 75，最后一步还没动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="soft-traffic-3" title="3 / 4　每行还得拿到分母"><img src="assets/diagrams/soft-traffic-3.svg" width="460" height="386" alt="读十个指数、五个分母，写十个概率。总共读 60、写 40，正好 100。" /></figure>
<p><strong>每行还得拿到分母</strong>读十个指数、五个分母，写十个概率。总共读 60、写 40，正好 100。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="soft-traffic-4" title="4 / 4　中间结果留在近处"><img src="assets/diagrams/soft-traffic-4.svg" width="460" height="386" alt="如果每行装得下，合成一条内核，理想路径只读十个原分数、写十个概率。缩短的是流量条，不是承诺耗时也缩成五分之一。" /></figure>
<p><strong>中间结果留在近处</strong>如果每行装得下，合成一条内核，理想路径只读十个原分数、写十个概率。缩短的是流量条，不是承诺耗时也缩成五分之一。</p>
</div>
</div>
</form>

若都按四字节，400 字节对 80 字节。课堂说的是大矩阵的主要项，为什么这里省到五分之一而不是四分之一？每行只有两格，额外的一列最大值和一列分母占比很大。

<details>
<summary>逐项读写公式与可推广的条件</summary>

| 步骤 | 读元素 | 写元素 |
| --- | ---: | ---: |
| 最大值 | $MN$ | $M$ |
| 减最大值 | $MN+M$ | $MN$ |
| 指数 | $MN$ | $MN$ |
| 分母 | $MN$ | $M$ |
| 相除 | $MN+M$ | $MN$ |

合计读 $5MN+2M$，写 $3MN+2M$。每个元素 $b$ 字节，朴素载荷为 $b(8MN+4M)$，理想融合载荷为 $2bMN$。两者比值是 $4+2/N$，列数大时才接近 4。不同中间精度要分开乘宽度。这里是逻辑载荷，不是硬件计数器；若中间结果命中缓存、发生寄存器溢出或还得为反向保存，就要另算。讲义少算了一次行分母读取；Triton 教程里元素与字节也有混称。[对照讲述 59:40–60:23。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-cost)

</details>

[FlashAttention 的两层存储图](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=hbm-path)把同一个问题放大：整张分数表装不下，哪些东西可以不搬？

### 再问：相同的四个字，硬件要跑几趟？

把评分表扩到每行 32 项，只看同一个 warp 的前四个请求，元素为 FP32，基址对齐。试着让大家一起拿第一列。全局内存和共享内存都不太高兴，原因却不同。

<form class="rag-reel" id="bank-map" tabindex="-1" aria-labelledby="bank-map-title">
<div class="rag-toolbar">
<strong id="bank-map-title">从四次请求看两种浪费</strong>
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
<figure class="diagram" id="bank-map-full" title="相邻、跨行、再给行尾垫一格"><img src="assets/diagrams/bank-map.svg" width="460" height="386" alt="全图上下成对，每个字地址对应一个 bank 编号。播放时再加入全局内存的 32 字节段。两种边界不能混在一起数。" /></figure>
<p><strong>相邻、跨行、再给行尾垫一格</strong>全图上下成对，每个字地址对应一个 bank 编号。播放时再加入全局内存的 32 字节段。两种边界不能混在一起数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bank-map-1" title="1 / 3　相邻四个字"><img src="assets/diagrams/bank-map-1.svg" width="460" height="386" alt="字地址 0、1、2、3 在同一个 32 字节段内。若按同样布局看共享内存，它们也恰好分到四个不同 bank。" /></figure>
<p><strong>相邻四个字</strong>字地址 0、1、2、3 在同一个 32 字节段内。若按同样布局看共享内存，它们也恰好分到四个不同 bank。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bank-map-2" title="2 / 3　行距 32，读第一列"><img src="assets/diagrams/bank-map-2.svg" width="460" height="386" alt="请求变成 0、32、64、96，分属四段。若共享内存行距也为 32，四个不同地址又都落到 bank 0。" /></figure>
<p><strong>行距 32，读第一列</strong>请求变成 0、32、64、96，分属四段。若共享内存行距也为 32，四个不同地址又都落到 bank 0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bank-map-3" title="3 / 3　全局仍横读，近处改行距"><img src="assets/diagrams/bank-map-3.svg" width="460" height="386" alt="从全局成组取数，在共享内存按每行 33 个字布置。四个列位置变成 0、33、66、99，分到 bank 0、1、2、3。增加的是片上行距。" /></figure>
<p><strong>全局仍横读，近处改行距</strong>从全局成组取数，在共享内存按每行 33 个字布置。四个列位置变成 0、33、66、99，分到 bank 0、1、2、3。增加的是片上行距。</p>
</div>
</div>
</form>

- 合并访存关心一个 warp 的请求要覆盖多少个段。按 CUDA 计算能力 6.0 及以上的 32 字节段模型，完整 32 条 lane 对齐读 32 个相邻四字节数是 4 段，整体错开一个字可能变 5 段；行距 32 读一列是 32 段。它们都只想取 128 字节。
- bank 冲突关心同一条共享访存中不同字地址挤在几个 bank。这里字地址 $w$ 映射到 $w\bmod32$，行距 32 会有 32 路冲突，行距 33 分散开。大家读同一个字可以广播，不要误判为 32 个不同地址。别的类型和指令要重核映射；多一列会占空间，也可用 swizzle 改映射。

[课堂 14:21–16:49 看共享内存](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=banks)，[16:49–18:15 换到全局内存](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=coalesce)。

### 等数据时，手上还有几个能切换的 warp？

一个 warp 有 32 条线程。若其中一些走 A、另一些走 B，硬件可能分两次执行，把另一条路的 lane 暂时关掉。若这一组在等数据，调度器能选另一组已就绪的 warp 继续发指令。可它得先有地方留住这些工作。

<form class="rag-reel" id="resident-set" tabindex="-1" aria-labelledby="resident-set-title">
<div class="rag-toolbar">
<strong id="resident-set-title">一块占掉 20,480 个寄存器</strong>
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
<figure class="diagram" id="resident-set-full" title="看寄存器条和 warp 格"><img src="assets/diagrams/resident-set.svg" width="460" height="386" alt="假设每个 SM 有 65,536 个寄存器、最多 64 个 warp。一块 128 个线程，每个用 160 个寄存器。下方每格代表四个 warp。" /></figure>
<p><strong>看寄存器条和 warp 格</strong>假设每个 SM 有 65,536 个寄存器、最多 64 个 warp。一块 128 个线程，每个用 160 个寄存器。下方每格代表四个 warp。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="resident-set-1" title="1 / 3　放下第一块"><img src="assets/diagrams/resident-set-1.svg" width="460" height="386" alt="128 乘 160 用掉 20,480 个寄存器。128 条线程对应四个 warp，下方亮一格。" /></figure>
<p><strong>放下第一块</strong>128 乘 160 用掉 20,480 个寄存器。128 条线程对应四个 warp，下方亮一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="resident-set-2" title="2 / 3　放下第二块"><img src="assets/diagrams/resident-set-2.svg" width="460" height="386" alt="已用 40,960 个寄存器，下方八个 warp。还有不少寄存器，但要按整块分。" /></figure>
<p><strong>放下第二块</strong>已用 40,960 个寄存器，下方八个 warp。还有不少寄存器，但要按整块分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="resident-set-3" title="3 / 3　第三块以后塞不下第四块"><img src="assets/diagrams/resident-set-3.svg" width="460" height="386" alt="用掉 61,440，只剩 4,096。第四块仍要 20,480，不能拿剩余空间拼一个零头。12 个 warp 占 64 的 18.75%。" /></figure>
<p><strong>第三块以后塞不下第四块</strong>用掉 61,440，只剩 4,096。第四块仍要 20,480，不能拿剩余空间拼一个零头。12 个 warp 占 64 的 18.75%。</p>
</div>
</div>
</form>

这是只看寄存器和 warp 限制的驻留估算，还要考虑分配粒度、共享内存和其他上限。**占用率不是执行单元利用率。** 手头有工作不见得它已就绪；为了多塞几组强压寄存器，也可能引入额外读写。[课堂 12:49–14:21 的数值与文字不一致处。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=occupancy)

<form class="rag-reel" id="wave-tail" tabindex="-1" aria-labelledby="wave-tail-title">
<div class="rag-toolbar">
<strong id="wave-tail-title">最后一波，为什么只剩十二个忙着？</strong>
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
<figure class="diagram" id="wave-tail-full" title="先假定每个 SM 同时只能跑一块"><img src="assets/diagrams/wave-tail.svg" width="460" height="386" alt="每个方格代表一个 SM。两排大阵列是前后两波，格子的位置对应相同的 SM 槽位，不是 296 个物理 SM。" /></figure>
<p><strong>先假定每个 SM 同时只能跑一块</strong>每个方格代表一个 SM。两排大阵列是前后两波，格子的位置对应相同的 SM 槽位，不是 296 个物理 SM。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wave-tail-1" title="1 / 3　先排满 148 个"><img src="assets/diagrams/wave-tail-1.svg" width="460" height="386" alt="160 块一起提交，第一波最多放下 148 块。右上角还排着 12 块，尚未执行。" /></figure>
<p><strong>先排满 148 个</strong>160 块一起提交，第一波最多放下 148 块。右上角还排着 12 块，尚未执行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wave-tail-2" title="2 / 3　第二波只用到十二格"><img src="assets/diagrams/wave-tail-2.svg" width="460" height="386" alt="等时模型中，第二波还要占一整个块的时间。136 个位置空着；两波合计 160 个有效槽位，容量 296。" /></figure>
<p><strong>第二波只用到十二格</strong>等时模型中，第二波还要占一整个块的时间。136 个位置空着；两波合计 160 个有效槽位，容量 296。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wave-tail-3" title="3 / 3　若任务正好有两整波"><img src="assets/diagrams/wave-tail-3.svg" width="460" height="386" alt="换成 296 个等时块，两波都满。这里多做了工作，只用于辨认尾波；不是劝你给原题凭空加 136 块。" /></figure>
<p><strong>若任务正好有两整波</strong>换成 296 个等时块，两波都满。这里多做了工作，只用于辨认尾波；不是劝你给原题凭空加 136 块。</p>
</div>
</div>
</form>

这个模型下，有效槽位约占 54.1%。不是「块数整除 SM 数」，而是整波工作量的倍数关系。实际若每 SM 能共驻多块、各块用时不等，空出来的 SM 可以继续接活，不必全体停下等下一波。改变块宽也会改变每块成本，仍要测。[课堂 18:15–21:44，学生追问能否共用 SM。](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=waves)

## 7. 同一次调用，怎么会量出三个时间？

现在可以决定哪种实现快了吗？先说清楚，计时要从哪里开始、在哪里停。设主机从 0 毫秒开始准备，2 毫秒时设备开始这段运算，3 毫秒主机已经从异步提交返回，7 毫秒结束事件到达，8 毫秒主机拿到可用结果。

<form class="rag-reel" id="timing" tabindex="-1" aria-labelledby="timing-title">
<div class="rag-toolbar">
<strong id="timing-title">三个秒表的起点和终点</strong>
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
<figure class="diagram" id="timing-full" title="标尺都是同一段 0 到 8 毫秒"><img src="assets/diagrams/timing.svg" width="460" height="386" alt="三条横线分别量到提交返回、设备事件间隔、主机结果可用。哪条线才回答你的问题？" /></figure>
<p><strong>标尺都是同一段 0 到 8 毫秒</strong>三条横线分别量到提交返回、设备事件间隔、主机结果可用。哪条线才回答你的问题？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="timing-1" title="1 / 3　计到提交返回"><img src="assets/diagrams/timing-1.svg" width="460" height="386" alt="主机从 0 到 3，共 3 毫秒。设备上已经开始工作，但还剩四毫秒没做完。" /></figure>
<p><strong>计到提交返回</strong>主机从 0 到 3，共 3 毫秒。设备上已经开始工作，但还剩四毫秒没做完。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="timing-2" title="2 / 3　两个事件之间"><img src="assets/diagrams/timing-2.svg" width="460" height="386" alt="同一条流里，开始事件在 2，结束事件在 7。等事件完成再读差值，设备区间是 5 毫秒。" /></figure>
<p><strong>两个事件之间</strong>同一条流里，开始事件在 2，结束事件在 7。等事件完成再读差值，设备区间是 5 毫秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="timing-3" title="3 / 3　计到结果真的可用"><img src="assets/diagrams/timing-3.svg" width="460" height="386" alt="墙钟从 0 到 8，共 8 毫秒。前面两段有重叠，不能因为碰巧 3 加 5 等于 8 就把它们当成前后两段。" /></figure>
<p><strong>计到结果真的可用</strong>墙钟从 0 到 8，共 8 毫秒。前面两段有重叠，不能因为碰巧 3 加 5 等于 8 就把它们当成前后两段。</p>
</div>
</div>
</form>

这是自拟时间线，不是课堂跑分。CUDA event 量的是有序事件之间的设备区间，可能含依赖或提交空隙；多流要显式建立依赖。profiler 告诉你实际调用的内核名、次数和各自耗时，记录本身有开销，父子项和重叠区间不能无脑相加。[课堂 23:53–25:35 事件计时](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=events)与[28:24–30:14 换形状就换内核](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=cutlass)。

比较五题两项和五万题两项，先固定布局、精度、前向还是含反向、输入生成、分配与搬运是否计入、编译与自动调优的状态。把冷启动另列，预热后重复取样，报告分布。总盯着同一份很小的输入，还可能一直命中缓存；用逻辑载荷除时间算出的带宽，不等于 HBM 计数器读数。完整方法见[性能分析专题](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

<details>
<summary>连函数都没有对齐，就能比较三种 GELU 的速度吗？</summary>

先约定是精确形式，还是相同的 tanh 近似，再比结果和性能。课堂近似用 $a\approx0.79788456(x+0.044715x^3)$，手写内核再借 $(e^{2a}-1)/(e^{2a}+1)$ 表示 $\tanh(a)$。实数恒等不代表机器稳定；很大的正输入会让上下都溢为无穷，出现无效的商。只有小随机样本通过，不能证明全数域都对。

正式验算还要覆盖不整除的尾片、单元素／单行、声明支持的转置布局、极端分数、空行策略、累加精度、每项概率与行和。训练算子要再比保存状态和梯度。浮点比较根据任务和数据类型设容差，不把所有差异都当成舍入误差。

[课堂 30:14–36:51 的三条路径](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=race)里，编译版确实融合成一条 Triton 内核，但当次没超越内置版。是否合并和合并得多好是两个问题。

</details>

<details>
<summary>标题里的 XLA 与 Triton、torch.compile、PTX 是什么关系？</summary>

这是编者补充，原讲没有独立的 XLA 教程。`torch.compile` 是 PyTorch 的编译入口，本例生成融合的 Triton 内核，不意味着每个算子都会走这一条路。Triton 既是表达块级计算的语言，也有自己的编译器。PTX 是 NVIDIA 的虚拟指令层，后面还要降到目标机器码，不能只凭它读出实际 SM 调度。

XLA 是 OpenXLA 的机器学习编译器，可接收来自上层框架的计算并针对 CPU、GPU 和其他机器学习加速器优化。不是 TPU 专属语言，也不是 Triton 的别名。先看库和上层编译有没有解决测出的瓶颈，再决定是否值得手写内核。

</details>

## 8. 换个数再判断

<details>
<summary>五题改成六题，按题排紧，块宽仍是 4。哪一个条件消失了？</summary>

十二项正好三片，扁平逐元素处理不再有尾部空位。但每题仍只有两项，若行 softmax 仍按四格处理，行内那两格仍要遮。整条带整除不能替每行作保证。

</details>

<details>
<summary>转置后第 1 题仍是乙胜，能不能认定地址算对了？</summary>

不能。误按连续布局去偏移 2、3，得到 0、2，胜者碰巧没变，概率却错了。只修起点、不修列步长又会读出 3、0，胜者才翻转。应逐项核对，别只比最大项的位置。[再走一遍地址。](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=stride-map)

</details>

<details>
<summary>把每段的输出都先做 ReLU，再统一相加，能和最后一次 ReLU 等价吗？</summary>

不能保证。甲的三段第一列是 −2、−2、5，先截再加是 5，最后截是 1。再结合[单缓冲例](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=tile-lifetime)想一下：就算加法顺序对，如果第二段覆盖得太早，第一段仍会错。

</details>

<details>
<summary>1,024 项、128 条线程，能否推出所有代码每线程正好算 8 项？</summary>

只能在均匀覆盖的这个固定内核里这样核对。别的布局可能有无效 lane、归约通信或不同加载宽度。并且多做几项可能减少重复载入，也可能压低占用率甚至溢出，最终要在相同条件下比较时间。

</details>

## 按问题回到课堂

下表起止取本片英文字幕的话题边界，显示到整秒，不是画面切换时刻。首尾与内部完整毫秒缺口列在译稿末。

| 讲述区间 | 对照的问题 |
| --- | --- |
| 00:00–00:05 | 片头，无字幕 |
| 00:05–03:18 | [为什么芯片附近快，却放不下多少数？](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=hardware) |
| 03:18–07:16 | [网格、线程块和线程，为什么要分三层？](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=grid) |
| 07:16–12:49 | [分歧、隐藏等待和线程粗化](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=warp) |
| 12:49–14:21 | [为什么只剩 12 个 warp？](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=occupancy) |
| 14:21–18:15 | [两种竖读的代价](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=banks) |
| 18:15–21:44 | [最后一波怎样填，能共用 SM 吗？](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=waves) |
| 21:44–26:25 | [造输入、预热和记录事件](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=measure) |
| 26:25–30:14 | [内核名字怎样随形状改变？](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=profile) |
| 30:14–36:51 | [三种 GELU 与快慢顺序的纠正](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=gelu) |
| 36:51–39:44 | [从单线程写到整块](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=cuda) |
| 39:44–46:12 | [按编号、偏移和边界领取区间](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=launch) |
| 46:12–50:41 | [追问：load 路径和等待（看被问到的代码）](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=kernel-ptr) |
| 50:41–57:15 | [PTX 里的八项与调度问答](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=ptx) |
| 57:15–65:23 | [一行 softmax 和按列归一化的追问](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-rows) |
| 65:23–71:53 | [放不下时转讲求和](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=long-row) |
| 71:53–78:36 | [从一个格到一片的复用](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=one-cell) |
| 78:36–82:12 | [步长、两套指针与融合尾部](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=stride) |
| 82:12–84:21 | [能控制的表达与有限的硬件](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=recap) |
| 84:21–86:36 | [紧接总结的提问：替代语言和高维张量](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=recap) |
| 86:36–86:41 | 片尾，无字幕 |

## 来源与延伸阅读

- Percy Liang，[Stanford Online · Spring 2026 L06](https://www.youtube.com/watch?v=xnDHaNUvHBg)，课表 4 月 15 日，录像 4 月 28 日发布。[官方讲义 Trace](https://cs336.stanford.edu/lectures/?trace=lecture_06)及[固定代码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_06.py)。9 月 12 日课后修订的 B200 L1／共享内存与 L2 带宽只作估计，未倒填为课堂读数。[对照版本差异](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=bandwidth)。
- [固定 PTX](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/triton_gelu-ptx.txt)，第 18、32–63、182–189 行。线程与八项的图按此处地址推算，不是性能测量。
- 编者对照：[Triton 向量加法](https://triton-lang.org/main/getting-started/tutorials/01-vector-add.html) 的 Compute Kernel、Benchmark；[融合 softmax](https://triton-lang.org/main/getting-started/tutorials/02-fused-softmax.html) 的动机、内核、单测和基准设置。文档 main 快照不代表课堂依赖版本，教程的持久化 program 可以轮流处理多行，与课上「一实例一行」的调度不完全相同。
- 编者对照：NVIDIA CUDA 13.5 [Programming Model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html) §§1.2.2.2、1.2.3.3；[Writing SIMT Kernels](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html) §§2.3.2.1、2.3.3.2–4；[Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) 的计时、§§10.2.1、10.2.3.1–3、11.1。另见 [OpenXLA · XLA](https://openxla.org/xla) 的编译器与硬件后端介绍。
- 需要复习可读[张量布局](#/c/stanford-cs336-2026/lec/bridge05?v=notes)、[上一讲的 GPU 和 roofline](#/c/stanford-cs336-2026/lec/lec05?v=notes)。[A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)另列作业边界。这里的评分表与时间线为自拟算例，未运行作业、训练或设备基准。
