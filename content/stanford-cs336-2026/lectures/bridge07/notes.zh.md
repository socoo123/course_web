---
title: 浮点数与数值稳定性：分数都装得下，第一名怎么没了？
lectureId: bridge07
kind: 编者先修桥接，非官方讲次
source: Stanford CS336 Spring 2026 · L02 recording；RISC-V BF16 1.0；NVIDIA 浮点白皮书；PyTorch 2.9
license: 自拟问题、推导和图解。课程、规范和文档归原作者，未转载课堂素材。
status: 编者先修，无独立录像。格点按最近偶数舍入推算；设备行为与格式边界分开看。
---

# 浮点数与数值稳定性：分数都装得下，第一名怎么没了？

**天上飘着____。** 只留三个候选词：云 1000 分，雪 1001 分，烟 999 分。按分数选，当然是雪。现在想省一半空间，把三个分数从每个 4 字节改成每个 2 字节。再读出来，雪还领先吗？

试两种都占 2 字节的存法。一个保住了名次，另一个读回 **1000、1000、1000**。没有报错，没有无穷大，甚至每个分数的误差都不超过千分之二。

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

<form class="rag-reel" id="score-grid" tabindex="-1" aria-labelledby="score-grid-title">
<div class="rag-toolbar">
<strong id="score-grid-title">给三个词打分，差一分能留下来吗？</strong>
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
<figure class="diagram" id="score-grid-full" title="三支箭头挤到一个点"><img src="assets/diagrams/score-grid.svg" width="480" height="408" alt="上排 FP16 还分得开 999、1000、1001。下排 BF16 只能就近写到 1000，三项打平。" /></figure>
<p><strong>三支箭头挤到一个点</strong>看空心圈原来在哪里，实心点最后落在哪里。两把尺一样长，能落笔的地方却不一样。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-grid-1" title="1 / 5　先在纸上标原分"><img src="assets/diagrams/score-grid-1.svg" width="480" height="408" alt="云、雪、烟依次标在 1000、1001、999，三条竖线只表示目标位置。" /></figure>
<p><strong>先在纸上标原分</strong>先别算概率。只问有没有三个不同的位置。原来的 FP32 能精确存住这三个整数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-grid-2" title="2 / 5　FP16 还分得清"><img src="assets/diagrams/score-grid-2.svg" width="480" height="408" alt="在 996 到 1004 之间，FP16 每隔半分有一个格点。三个圈都踩在刻度上。" /></figure>
<p><strong>FP16 还分得清</strong>把每个数写到最近的格点。半分一格，一分就隔两格。雪仍比云高两格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-grid-3" title="3 / 5　BF16 把两边往中间拉"><img src="assets/diagrams/score-grid-3.svg" width="480" height="408" alt="同一段换成 BF16，格点是 996、1000、1004。雪左移一分，烟右移一分，云不动。" /></figure>
<p><strong>BF16 把两边往中间拉</strong>对 1001 来说，离 1000 只有一分，离 1004 有三分。对 999 反过来。都选中间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-grid-4" title="4 / 5　再加密刻度，找不回原分"><img src="assets/diagrams/score-grid-4.svg" width="480" height="408" alt="读回的三个点已经在 1000 同一列。转成 FP32 后，三个点仍然对齐。" /></figure>
<p><strong>再加密刻度，找不回原分</strong>把这三个数转回 FP32。哪怕现在能分清很小的差别，也不知道原来哪个词多一分。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="score-grid-5" title="5 / 5　重来，先减去共同的 1000"><img src="assets/diagrams/score-grid-5.svg" width="480" height="408" alt="重新从原分出发，先算差值。云为 0、雪为 1、烟为负 1，三个值转 BF16 后仍不同。" /></figure>
<p><strong>重来，先减去共同的 1000</strong>这次先在 FP32 里做减法。只想比高低、分概率时，不必把那一大段共同分数存回去。</p>
</div>
</div>
</form>

**能放进范围，只排除了太大这一种麻烦。** 计算机只能保存某些离散的数，像尺上能落笔的刻度，以下叫**格点**。写入时选一个格点，叫**舍入**。这里用离得最近的点，恰在中间另有规则。上图最后一步从原分重算，绝不是从平局反推出名次。

## 1. 同样十六位，为什么格子能差八倍？

浮点数给每个数配一把会换挡的尺。**符号**决定正负，**指数**决定现在量的是哪一档，**小数位**决定这一档还可以切多细。多给指数几位，能走得更远；总位数不变，就只好少切几刀。

先猜：把 FP16 的三位小数挪给指数，能保存的最大数变大了，1000 附近相邻两格会靠近还是分开？

<form class="rag-reel" id="bit-split" tabindex="-1" aria-labelledby="bit-split-title">
<div class="rag-toolbar">
<strong id="bit-split-title">十六位该分给范围，还是分给刻度？</strong>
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
<figure class="diagram" id="bit-split-full" title="同一位宽，交换三格"><img src="assets/diagrams/bit-split.svg" width="480" height="408" alt="每格一位。FP16 是 1、5、10，BF16 是 1、8、7，FP32 是 1、8、23；下面比较它们在 1000 处的向上一步。" /></figure>
<p><strong>同一位宽，交换三格</strong>灰格管符号，蓝格管指数，绿格管细分。先比前两排的分界，再看哪两排的蓝格一样多。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bit-split-1" title="1 / 3　FP16 把十位留给细分"><img src="assets/diagrams/bit-split-1.svg" width="480" height="408" alt="十个小数位把一档切成 1024 等份；从 1000 到 1004 画出八个半分间隔。" /></figure>
<p><strong>FP16 把十位留给细分</strong>1000 落在从 512 到 1024 的一档里。整档宽 512，分成 1024 份，一份就是 0.5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bit-split-2" title="2 / 3　BF16 把三位换给指数"><img src="assets/diagrams/bit-split-2.svg" width="480" height="408" alt="指数从五位展到八位，小数剩七位。相同的四分跨度只剩一格。" /></figure>
<p><strong>BF16 把三位换给指数</strong>这一档仍宽 512，但只能分 128 份。每份 4 分。同样一条线，八个小台阶并成一个。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bit-split-3" title="3 / 3　FP32 同时保留范围和细分"><img src="assets/diagrams/bit-split-3.svg" width="480" height="408" alt="FP32 比 BF16 多十六个小数位。下方单独放大从 1000 起的四个间隔，每格为 1 除以 16384。" /></figure>
<p><strong>FP32 同时保留范围和细分</strong>八位指数没有再增加。多出的位都用来细分。下方换了放大倍数，否则根本看不清相邻两点。代价是每数又要 4 字节。</p>
</div>
</div>
</form>

把一个正格点与它的**下一个更大有限数**之间的距离，记作这里的 **1 ULP**，即末位走一步。边界要讲方向：FP16 从 1024 向左一步是 0.5，向右一步却是 1。`torch.finfo(...).eps` 只量 **1 向右**的这一步，不能拿它当作所有数都适用的绝对误差。

| 格式 | 符号 / 指数 / 小数位 | 正规数有效位 | 1 处的 `eps` | 1000 处向上一步 |
| --- | --- | ---: | ---: | ---: |
| FP16 | 1 / 5 / 10 | 11 | $2^{-10}$ | 0.5 |
| BF16 | 1 / 8 / 7 | 8 | $2^{-7}$ | 4 |
| FP32 | 1 / 8 / 23 | 24 | $2^{-23}$ | $1/16384$ |

<details><summary>有效位为什么多一位？换个数，怎样自己算出 ULP？</summary>

二进制科学记数法把非零数的绝对值写成一串以 1 开头的数字乘以 2 的幂。例如 $1000=(1.111101)_2\times 2^9$。这个开头的 1 对正规数总是一样，所以不必另存。设符号位为 $s$，小数域共 $f$ 位，把这串位读成整数 $j$。实际指数 $e$ 等于指数域整数减去偏置，FP16 的偏置是 15，另两种是 127。

$$
 x=(-1)^s(1+j\,2^{-f})\,2^e,\qquad 0\le j<2^f.
$$

只看正正规数。在 $[2^e,2^{e+1})$ 这一档，$j$ 每加 1，值就增加 $2^{e-f}$。末格到下一档起点也走同样一步，最大有限数则没有更大的有限邻居。对 1000，取 $e=9$，三个格式依次得到 $2^{-1},2^2,2^{-14}$。FP32 在这一档有 $2^{23}$ 个间隔。

在相邻有限格点之间，就近舍入一次，绝对误差至多是**包住原数的间隔的一半**。这不是整串运算的误差上界，也不覆盖溢出。在本页的分数里，烟从 999 变成 1000，相对误差约 0.10%，可它和云的分差从 1 变成 0，分差损失了 100%。

</details>

## 2. 正好卡在中点，为什么有时往上，有时往下？

把云的分数换成 2048，再给它加 1。FP16 在这里开始每两分才有一格。2049 离两端一样近，该交给谁？

<form class="rag-reel" id="halfway" tabindex="-1" aria-labelledby="halfway-title">
<div class="rag-toolbar">
<strong id="halfway-title">在 2048 左右各加一分</strong>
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
<figure class="diagram" id="halfway-full" title="两次平手，方向相反"><img src="assets/diagrams/halfway.svg" width="480" height="408" alt="FP16 的 2049 回到 2048，2051 走到 2052。两端取舍取决于格点编号末位，不是分数的十进制奇偶。" /></figure>
<p><strong>两次平手，方向相反</strong>这一档每两分一格。把分数除以 2，2048、2050、2052 的格号分别是 1024、1025、1026。看落在哪个偶数格号上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="halfway-1" title="1 / 4　左边走一分，正好到站"><img src="assets/diagrams/halfway-1.svg" width="480" height="408" alt="从 2047 加一到 2048，落在格点上，无须取舍。" /></figure>
<p><strong>左边走一分，正好到站</strong>2048 是换挡处。量左边，格点是 2046、2047、2048；量右边，格点是 2048、2050、2052。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="halfway-2" title="2 / 4　从 2048 出发，加完又回来"><img src="assets/diagrams/halfway-2.svg" width="480" height="408" alt="从 2048 加 1，目标 2049 在格号 1024 和 1025 中间，回到 1024 号格。" /></figure>
<p><strong>从 2048 出发，加完又回来</strong>中点取偶数尾位，选格号 1024。结果还是 2048。这种小量被吞掉的现象叫吸收。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="halfway-3" title="3 / 4　从 2050 出发，前进两分"><img src="assets/diagrams/halfway-3.svg" width="480" height="408" alt="目标 2051 在格号 1025 和 1026 中间，改向右舍到 2052。" /></figure>
<p><strong>从 2050 出发，前进两分</strong>2050 和 2052 本身都是偶数。要看保留下来的二进制有效数字最低位，右端才是偶格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="halfway-4" title="4 / 4　同样加两次，改写回时机"><img src="assets/diagrams/halfway-4.svg" width="480" height="408" alt="两次单独加 1 都回到 2048。先把 1 和 1 合起来，再加 2，落在 2050。" /></figure>
<p><strong>同样加两次，改写回时机</strong>每一步都写回 FP16，上一次丢掉的半格不会攒起来。把两笔增量先合成一整格，这一次就能前进。</p>
</div>
</div>
</form>

这叫**舍入到最近值，中点取偶**（RNE）。它不是永远舍去小数，也不是每次平手都往上。BF16 更早碰到同一件事：从 256 到 258 已经隔 2，257 舍回 256。[第 2 讲资料里的四次小增量](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=unit-lost)还展示了另一个情形：每次连半格都不够。

## 3. 靠近零时，最后几格在哪里？

如果有个候选词只分到千万分之一再少一点，写成 FP16 一定会变零吗？先分清两个门槛：**不能再换更小的指数**，和**连最后一格也够不着**。

<form class="rag-reel" id="near-zero" tabindex="-1" aria-labelledby="near-zero-title">
<div class="rag-toolbar">
<strong id="near-zero-title">放大 FP16 从零出发的第一段路</strong>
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
<figure class="diagram" id="near-zero-full" title="最小正规数前面还有路"><img src="assets/diagrams/near-zero.svg" width="480" height="408" alt="令 q 为 2 的负 24 次方。零与最小正规数 1024q 之间有 1023 个正次正规数。放大零附近可见半格线。" /></figure>
<p><strong>最小正规数前面还有路</strong>上图看整段，下图放大开头。q 是最后这把尺的一格。点播放，先把最小正规数对半分，再一直放大到零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="near-zero-1" title="1 / 5　指数不能再减了"><img src="assets/diagrams/near-zero-1.svg" width="480" height="408" alt="最小正规数在 1024q，等于 2 的负 14 次方；右端实心点落在这里。" /></figure>
<p><strong>指数不能再减了</strong>在 FP16 中，这一档的起点就是 finfo.tiny。它不是最小非零数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="near-zero-2" title="2 / 5　对半分，还能留下来"><img src="assets/diagrams/near-zero-2.svg" width="480" height="408" alt="从 1024q 退到 512q，数值是 2 的负 15 次方，仍精确非零。" /></figure>
<p><strong>对半分，还能留下来</strong>不再要求开头是 1。小数位还能挑出 512 个小格，只是越靠近零，能用的有效位越少。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="near-zero-3" title="3 / 5　缩到最后一个正格点"><img src="assets/diagrams/near-zero-3.svg" width="480" height="408" alt="局部尺放大到 0、q、2q。q 是最小正格点，往左相邻的数就是零。" /></figure>
<p><strong>缩到最后一个正格点</strong>现在只剩最后一格。取 q 的一半正好平手，零的格号是偶数，按本页规则选零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="near-zero-4" title="4 / 5　试放入 0.00000001"><img src="assets/diagrams/near-zero-4.svg" width="480" height="408" alt="输入约为 0.168q，落在半格线左侧，箭头指向零。" /></figure>
<p><strong>试放入 0.00000001</strong>它比半格还小。即使设备保留所有次正规数，按最近值写成 FP16 也只能得到零。换成 BF16 可以留下非零近似。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="near-zero-5" title="5 / 5　换一个条件：算子把小数冲零"><img src="assets/diagrams/near-zero-5.svg" width="480" height="408" alt="同一个可表示的 q 走两条路：保留次正规数时留在 q，冲零时移到零。" /></figure>
<p><strong>换一个条件：算子把小数冲零</strong>这里重新输入完整的一格，不是刚才的 0.168 格。格式中有这个点，不等于某条设备指令一定保留它。</p>
</div>
</div>
</form>

这些零与最小正规数之间的格点叫**次正规数**（subnormal，也称次正常数）。它们用固定步距把最小一档接到零，叫**渐进下溢**。代价是越接近零，相同步距占原数的比例越大。`tiny` 和 `smallest_normal` 指最小正正规数；`finfo.min` 则是最负的有限数，在这三种格式里等于 `-max`。

| 格式 | 最大有限正数 | 最小正正规数 | 最小正次正规数（保留时） |
| --- | ---: | ---: | ---: |
| FP16 | 65504 | $2^{-14}$ | $2^{-24}$ |
| BF16 | 约 $3.39\times10^{38}$ | $2^{-126}$ | $2^{-133}$ |
| FP32 | 约 $3.40\times10^{38}$ | $2^{-126}$ | $2^{-149}$ |

BF16 和 FP32 的**正规指数范围相同**，两端的最小非零值和最大有限值却不都一样。[L02 08:06–11:01 的小数演示](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=underflow)里，$10^{-8}$ 存成 FP16 得 0；[换 BF16](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=bf16) 读回约 $1.00117\times10^{-8}$，不是精确等于输入。

<details><summary>怎样从位宽推边界？得到次正规数就一定触发下溢异常吗？</summary>

这三种编码的指数全 1 留给无穷和 NaN。指数全 0 时，前导位从 1 改为 0，沿用最小正规指数。小数域也全 0 时是带符号的零。令 $e_{\min},e_{\max}$ 表示普通指数两端，FP16 为 −14 和 15，BF16、FP32 都为 −126 和 127。

$$
\begin{aligned}
q&=2^{e_{\min}-f},& x_{\rm sub}&=j q,\\
\mathrm{tiny}&=2^{e_{\min}},& \mathrm{max}&=(2-2^{-f})2^{e_{\max}}.
\end{aligned}
$$

正次正规数对应 $1\le j<2^f$。FP16 的 $q\approx5.96046\times10^{-8}$，半格约 $2.98023\times10^{-8}$。在另一头，$(2-2^{-10})2^{15}=65504$。这最后一档步距是 32。略高于最大值也可能舍回末格，例如 65505；不能用「比 65504 大一点就一定是无穷」代替舍入规则。

**结果的类别与异常标志不是一回事。** 例如 $2^{-15}$ 在上述 FP16 编码里精确可存。按默认异常处理，置下溢标志还要同时满足微小与不精确；如何检测微小要看具体规范。RISC-V BF16 1.0 所列指令支持次正规数，不能推广为所有处理器的承诺。反例是 PyTorch 2.9 文档列出的 AMD Instinct MI200 部分 FP16/BF16 矩阵指令会把次正规输入与输出冲零，实际调用还要看使用的内核。

</details>

## 4. 把共同分数减回去，为什么还是差一分？

回到云和雪。原来只差 1。若它们已经写成同一个 1000，再相减得到 0，**减法对手里的两个数算得完全正确**。问题在于相近的两项相减时，前面许多相同的位抵消了，剩下的小差值恰好最依赖先前丢掉的位。这叫**消去**。若输入没有误差，消去本身不一定造成损失。

只换括号试一遍。雪先拿共同的 2048 分，再加 1，最后减回共同分；每次加法都把结果写回 FP16。你希望最后剩多少？

<form class="rag-reel" id="cancel" tabindex="-1" aria-labelledby="cancel-title">
<div class="rag-toolbar">
<strong id="cancel-title">还是 2048、1、−2048，先合哪两项？</strong>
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
<figure class="diagram" id="cancel-full" title="上路剩 0，下路剩 1"><img src="assets/diagrams/cancel.svg" width="480" height="408" alt="相同的三个加数，先合前两项得到 2048，再加负 2048 得零；先合后两项得负 2047，最后得一。" /></figure>
<p><strong>上路剩 0，下路剩 1</strong>沿两棵树找第一对汇合的线。中间结果存过一次，括号就不再只是排版。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cancel-1" title="1 / 4　先把一分加在大数上"><img src="assets/diagrams/cancel-1.svg" width="480" height="408" alt="前两个输入合到上路中间结点。2049 存成 FP16 只剩 2048。" /></figure>
<p><strong>先把一分加在大数上</strong>这里先发生的是吸收。第三个数还没进来，答案所依赖的那一分已经丢了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cancel-2" title="2 / 4　再抵掉共同分"><img src="assets/diagrams/cancel-2.svg" width="480" height="408" alt="上路的 2048 与负 2048 汇合，得到 0。" /></figure>
<p><strong>再抵掉共同分</strong>相反的两项抵消。最后这个零完全精确，却不是原题的答案。固定随机种子不会把那一分变回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cancel-3" title="3 / 4　重新分组，先算后两项"><img src="assets/diagrams/cancel-3.svg" width="480" height="408" alt="下路先合 1 和负 2048，得到可精确表示的负 2047。" /></figure>
<p><strong>重新分组，先算后两项</strong>这一次，靠近零的方向还有一步一格的刻度。它确实能留下那一分的作用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cancel-4" title="4 / 4　把第一项接回来"><img src="assets/diagrams/cancel-4.svg" width="480" height="408" alt="下路将 2048 和负 2047 相加得到 1，和上路的 0 并列。" /></figure>
<p><strong>把第一项接回来</strong>同样发生了消去，这次两个操作数都没有先丢位。换顺序在这一例有效，不代表总是从右往左更好。</p>
</div>
</div>
</form>

**浮点加法一般不满足结合律。** 并行求和时，先在哪些块内求和、再怎样合并块，会改变这棵树。先检查输入、形状、归约轴、计算与输出类型，再按问题的尺度选容差。接近零的差值要看绝对误差，不能光看相对值；要求排名不变时，还得直接看分差和排序。

<details><summary>升到 FP32 就永远可以任意换括号吗？</summary>

令 $a=2^{24}=16777216$。FP32 此处向上一步恰好是 2。下面每个加号都就近舍入到 FP32：

$$
\begin{aligned}
 (a+1)+(-a)&=a+(-a)=0,\\
 a+(1-a)&=16777216-16777215=1.
\end{aligned}
$$

分开算乘积再加，还可能和融合乘加不同：前者通常经历两次舍入，后者把精确乘加结果舍入一次。即使每个基本操作各自都符合舍入约定，也不能由此保证不同求和树、不同设备或不同版本逐位相等。

</details>

## 5. 分数没丢，怎么一算概率又坏了？

这次从 **FP32 原分**重新出发。想让三个词分完一整份概率，常用的办法叫 **softmax**：先把每个分数换成正的份数，再除以总份数。换算规则是取指数，分数每高 1，份数就乘约 2.718。

1001 只比 1000 大一点，但它们各自的指数大得连 FP32 也存不下。既然只在乎比值，为什么不让第一名只拿 **1 份**，其余的都比它少？

<form class="rag-reel" id="shift-max" tabindex="-1" aria-labelledby="shift-max-title">
<div class="rag-toolbar">
<strong id="shift-max-title">把雪的分数当零点，再分一整份</strong>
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
<figure class="diagram" id="shift-max-full" title="看分差，不看共同高度"><img src="assets/diagrams/shift-max.svg" width="480" height="408" alt="原分 1000、1001、999 减去 1001 后为负 1、0、负 2。三份指数归一后，雪拿到约 66.52%。" /></figure>
<p><strong>看分差，不看共同高度</strong>三种颜色始终代表云、雪、烟。看下方整条色带，面积最大的那块属于谁？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shift-max-1" title="1 / 5　直接取指数，三项都越界"><img src="assets/diagrams/shift-max-1.svg" width="480" height="408" alt="三个原分直接取指数，FP32 结果都为正无穷；无穷除以无穷得 NaN。" /></figure>
<p><strong>直接取指数，三项都越界</strong>分数能存，最终的概率也不大。偏偏中间先要存三笔巨大的份数，这里就坏了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shift-max-2" title="2 / 5　退回原分，整行减 1001"><img src="assets/diagrams/shift-max-2.svg" width="480" height="408" alt="三个标记一起移动。相对雪，云低一分，烟低两分，位置顺序不变。" /></figure>
<p><strong>退回原分，整行减 1001</strong>先减掉最大的有限分数。现在没有正数，而且至少有一个零。每个分差都和原来一样。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shift-max-3" title="3 / 5　把最高分换成一份"><img src="assets/diagrams/shift-max-3.svg" width="480" height="408" alt="指数条从同一个零点出发，云约 0.368 份，雪 1 份，烟约 0.135 份。" /></figure>
<p><strong>把最高分换成一份</strong>指数不会超过 1，而且至少有一项等于 1。三项相加约 1.503215，终于得到了能用的分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shift-max-4" title="4 / 5　按总数把色带分完"><img src="assets/diagrams/shift-max-4.svg" width="480" height="408" alt="把三条除以同一个总数，合成一条，云、雪、烟约占 24.47%、66.52%、9.00%。" /></figure>
<p><strong>按总数把色带分完</strong>雪不是拿走全部。它的 1 份除以约 1.503215，才是约 0.665241 的概率。图上百分比各自取整到小数点后两位。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="shift-max-5" title="5 / 5　只换成已经打平的输入"><img src="assets/diagrams/shift-max-5.svg" width="480" height="408" alt="三个 1000 减去行最大值后都为 0，指数条同长，各占三分之一。" /></figure>
<p><strong>只换成已经打平的输入</strong>计算方法没错，送进来的已经是另一道题。连一开始的分差也被舍没了，平移不能替你恢复它。</p>
</div>
</div>
</form>

实数里，整行减同一个数，所有份数都除以同一个正数，比例就没变。**平移保分差，缩放会改分差**：如果把所有分数除以 1000，高一分只剩高 0.001，概率就会靠近平分。两种操作不要混用。

<details><summary>逐项复算概率和 logsumexp，为什么一个不用加回来，另一个要？</summary>

对非空的有限实数行，令 $m=\max_j x_j$，$S$ 表示平移后的指数和。$j$ 遍历同一行的所有候选。最大项贡献 1，所以在精确算术中 $1\le S\le n$，$n$ 是候选数。

$$
\begin{aligned}
 S&=\sum_j e^{x_j-m},\\
 p_i&=\frac{e^{x_i}}{\sum_j e^{x_j}}=\frac{e^{x_i-m}}{S},\\
 \operatorname{LSE}(x)&=\log\sum_j e^{x_j}=m+\log S.
\end{aligned}
$$

这里的对数是自然对数。比值能约掉 $e^m$，原始总份数的对数却必须算回这笔 $m$。取 $m=1001$，按云、雪、烟的顺序：

$$
\begin{aligned}
 S&=e^{-1}+1+e^{-2}\approx1.503215,\\
 p&\approx(0.244728,\ 0.665241,\ 0.090031),\\
 \operatorname{LSE}(x)&\approx1001.407606.
\end{aligned}
$$

即便能精确保存每个指数项，特别长的行仍有归约误差或总和过大的风险。极端的有限正负数相减也可能超过目标格式的范围。这个变换避免的是**正指数太大**这一类失败，不保证每个中间量都精确可存。

</details>

### 如果只想知道「烟」的对数概率呢？

只把烟从 999 改成 **881**，让它落后 120 分。平移后的指数约为 $7.67\times10^{-53}$。这个正数远小于 FP32 的最小正格点。现在有两条路：先得到概率再取对数，或一直留在对数尺度上算。猜哪一条会给出负无穷？

<form class="rag-reel" id="log-tail" tabindex="-1" aria-labelledby="log-tail-title">
<div class="rag-toolbar">
<strong id="log-tail-title">别让一个极小的概率先落到零</strong>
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
<figure class="diagram" id="log-tail-full" title="同一分差，两种出口"><img src="assets/diagrams/log-tail.svg" width="480" height="408" alt="先存 FP32 概率再取对数，烟得到负无穷；直接从负 120 扣去对数总份数，约得负 120.3133。" /></figure>
<p><strong>同一分差，两种出口</strong>上路先得把极小的份数存下来。下路只需保存分差和一笔不大的修正。两条路在实数上等价。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-tail-1" title="1 / 4　只有烟离第一名很远"><img src="assets/diagrams/log-tail-1.svg" width="480" height="408" alt="平移后云为负 1，雪为 0，烟远在负 120。" /></figure>
<p><strong>只有烟离第一名很远</strong>云和雪仍能托住总份数。烟这条支路的困难与分母是不是零无关。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-tail-2" title="2 / 4　上路：先落到零"><img src="assets/diagrams/log-tail-2.svg" width="480" height="408" alt="烟的指数比 FP32 最小正数还小，存成零。再除以正常的总和，概率仍为零。" /></figure>
<p><strong>上路：先落到零</strong>即使用了稳定的 softmax，也未必能把极小的概率保存在输出里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-tail-3" title="3 / 4　再取对数，已经太迟"><img src="assets/diagrams/log-tail-3.svg" width="480" height="408" alt="上路把零送入对数，得到负无穷。" /></figure>
<p><strong>再取对数，已经太迟</strong>不是烟在数学上绝无可能，是那份正概率在这个格式里已经变成了零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="log-tail-4" title="4 / 4　下路：保留分差，直接相减"><img src="assets/diagrams/log-tail-4.svg" width="480" height="408" alt="下路把负 120 减去约 0.3133，得到有限的负 120.3133。" /></figure>
<p><strong>下路：保留分差，直接相减</strong>直接算 log_softmax。烟对分母的贡献就算小到忽略，也不必把它自己的分差先改写成零概率。</p>
</div>
</div>
</form>

另有一类问题和位宽无关。若允许的词都有有限分数，禁止的词用 `-inf` 排除，可以只在允许的集合上分。**全行都禁掉**时没有第一名，`-inf` 减 `-inf` 是 NaN，原式又是零除以零。要按任务约定跳过或处理无效行，不能硬改成三等分。输入已有 `+inf` 或 NaN，也不能套有限输入的证明。`torch.isfinite` 能找出非有限值，找不出开头那个全都有限的平局。

<details><summary>拿三个候选在 CPU 上试：哪一次换类型太晚？</summary>

```python
import torch
import torch.nn.functional as F

x = torch.tensor([1000., 1001., 999.], dtype=torch.float32, device="cpu")
b = x.to(torch.bfloat16)
print(b.float())                              # 1000, 1000, 1000
print(F.softmax(b, dim=0, dtype=torch.float32))  # 接到的已经是平局
print(F.softmax(x, dim=0, dtype=torch.float32))  # 雪约 0.665241
print(torch.logsumexp(x, dim=0))              # 约 1001.4076

tail = torch.tensor([1000., 1001., 881.], dtype=torch.float32, device="cpu")
print(F.softmax(tail, dim=0).log()[-1])       # -inf
print(F.log_softmax(tail, dim=0)[-1])         # 约 -120.3133
```

`dim=0` 是这三个候选所在的轴。`softmax` 的 `dtype` 让输入先按该类型处理；`torch.logsumexp` 在这里没有 `dtype` 参数，要升精度就先转输入。两者都只能处理还留在输入里的信息。

</details>

## 6. 每组都能存，为什么平均分变成了无穷？

有 160 行都给云打了 1000 分。先按每 40 行一组，交来四张小计，**每张都是 40000**，都能用 FP16 精确保存。要算每组的平均小计，答案还是 40000。问题是，求平均的程序会不会先把总数写回 FP16？

<form class="rag-reel" id="sum-width" tabindex="-1" aria-labelledby="sum-width-title">
<div class="rag-toolbar">
<strong id="sum-width-title">四张小计交给谁来加？</strong>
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
<figure class="diagram" id="sum-width-full" title="给总数留够位置"><img src="assets/diagrams/sum-width.svg" width="480" height="408" alt="四张 40000 的小计合计 160000。FP16 写回总数会越过上限；改存 FP32 后可除以 4 得 40000。" /></figure>
<p><strong>给总数留够位置</strong>橙线只表示 FP16 的最大有限值。先找哪笔中间结果跨过它，再看程序要求把哪一笔写回去。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sum-width-1" title="1 / 5　第一张能单独保存"><img src="assets/diagrams/sum-width-1.svg" width="480" height="408" alt="刻度从零到 160000，第一段长 40000，在 65504 左侧。" /></figure>
<p><strong>第一张能单独保存</strong>40000 确实是一个 FP16 格点。第一张没出问题，不能保证下一张也能直接加上去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sum-width-2" title="2 / 5　两张合并，试写 FP16"><img src="assets/diagrams/sum-width-2.svg" width="480" height="408" alt="第二段接到 80000，越过 65504。此时若写成 FP16，结果为正无穷。" /></figure>
<p><strong>两张合并，试写 FP16</strong>这是刻意要求中途写回的反例。即使乘二的输入是有限数，输出也可能上溢。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sum-width-3" title="3 / 5　事后转宽，仍是无穷"><img src="assets/diagrams/sum-width-3.svg" width="480" height="408" alt="已经写下的正无穷转到 FP32 仍为正无穷，后续加有限数、除以四都无法还原。" /></figure>
<p><strong>事后转宽，仍是无穷</strong>换一张更大的纸，只能抄到现在这个无穷。它和从原始四张小计重算不同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sum-width-4" title="4 / 5　从四张原单重算"><img src="assets/diagrams/sum-width-4.svg" width="480" height="408" alt="四个等长段连到 160000，改用 FP32 求和并保留总数。" /></figure>
<p><strong>从四张原单重算</strong>这次总数不用穿过 FP16 的出口。即使内部曾经算对，最后若仍强制写回 FP16，总数也会越界。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sum-width-5" title="5 / 5　平均以后再缩回去"><img src="assets/diagrams/sum-width-5.svg" width="480" height="408" alt="总长压成四分之一，得到 40000，落回 FP16 可表示范围。" /></figure>
<p><strong>平均以后再缩回去</strong>平均小计是 40000。若问每一行的平均分，还要再除以 40，或者一开始就用总数除以 160。</p>
</div>
</div>
</form>

说「用了半精度」至少要追问三件事：**输入存成什么，中间用什么精度累加，输出写成什么**？窄输入可以配宽累加器，宽累加器也可能接着一个窄输出。不同算子和设备未必相同。例如某些矩阵乘可以在中间做低精度归约，不能从输入标签推断所有内部步骤。

<details><summary>对照 sum、mean：哪两句代码并不等价？</summary>

```python
import torch

z = torch.full((4,), 40000., dtype=torch.float16, device="cpu")
s = z.sum()
print(s, s.float())                        # inf, inf
print(z.sum(dtype=torch.float32))          # 160000
print(z.mean(dtype=torch.float32))         # 40000
print(s / z.numel(), z.mean())             # 分开看两条路径
```

`sum` 和 `mean` 指定 `dtype=torch.float32` 的契约是先按 FP32 处理输入、返回 FP32。上面的 `s` 要把结果写回 FP16，单这一点就足以解释无穷，**不能反推内部必定逐项做 FP16 加法**。`z.mean()` 不必先交出一个 FP16 总数，所以不能由 `s / 4` 溢出推断它也一定溢出。

</details>

还有一种错，改成更宽的数也修不了。换八行数据，前两行的平均分是 1，后六行是 3。把两张均分单直接平均，能代表八行吗？

<form class="rag-reel" id="count-mean" tabindex="-1" aria-labelledby="count-mean-title">
<div class="rag-toolbar">
<strong id="count-mean-title">平均分背后有几行？</strong>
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
<figure class="diagram" id="count-mean-full" title="两组等权，不等于八行等权"><img src="assets/diagrams/count-mean.svg" width="480" height="408" alt="前组两行均值为 1，后组六行均值为 3。两组等权得 2，按行数加权得 2.5。" /></figure>
<p><strong>两组等权，不等于八行等权</strong>把条带看成总投票权。前组到底该拿二分之一，还是四分之一？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="count-mean-1" title="1 / 3　先数每组有几行"><img src="assets/diagrams/count-mean-1.svg" width="480" height="408" alt="前组两个格，后组六个格。两组分别报出 1 和 3 两个平均值。" /></figure>
<p><strong>先数每组有几行</strong>为方便数格，设同组每行恰好同分。只报两个平均值，没有告诉你它们各自代表几行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="count-mean-2" title="2 / 3　只看两张均分单"><img src="assets/diagrams/count-mean-2.svg" width="480" height="408" alt="八格折成两张等宽的单，两个平均值各占一半，得到 2。" /></figure>
<p><strong>只看两张均分单</strong>这相当于让前组每行分到四分之一权重，后组每行却只分到十二分之一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="count-mean-3" title="3 / 3　把行数带回来"><img src="assets/diagrams/count-mean-3.svg" width="480" height="408" alt="总权重重新分成八格，前组占两格，后组占六格。总分 20 除以 8 得 2.5。" /></figure>
<p><strong>把行数带回来</strong>先用平均分乘行数恢复两组总分 2 和 18，再除以总行数 8。错在分母的题，换 FP32 也没有用。</p>
</div>
</div>
</form>

## 7. 换个条件，看你会把哪一步提前

<details><summary>只要同样省一半存储，就选范围更宽的 BF16 吗？</summary>

看必须保住什么。1000 左右相差 1 的三项分数，FP16 分得开，BF16 可能全合并；$10^{-8}$ 在 BF16 非零，换到 FP16 却归零。已经有精确原分、只需保留相对差别时，还可在窄化前先减共同分。若要还原绝对分数，就得另存偏移并考虑相加时的舍入。

</details>

<details><summary>2049 和 2051 同是奇数，为什么写入 FP16 后相差 4？</summary>

在这一档两分一格，平手选保留位末尾为零的格号。2049 去 1024 号格即 2048，2051 去 1026 号格即 2052。[再看两个相反方向的中点](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=halfway)。

</details>

<details><summary>比 FP16 的 tiny 小，读到零就能断定设备冲零了吗？</summary>

不能。先与最小次正规数的一半比较，$10^{-8}$ 即便不冲零也会舍到零。要区分两种解释，可以用确实可精确表示的次正规数，再区分输入转换、哪条运算指令以及写回结果。

</details>

<details><summary>概率都是有限数，和也接近 1，足以说明算对了吗？</summary>

不够。开头的三等分就满足两条。拿原始高精度分差做对照，检查最高分候选、归约轴、屏蔽位置和有效行数。先算概率再取对数也可能让极小的尾项变成负无穷。[重看尾项的两条路](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=log-tail)。

</details>

<details><summary>只改变求和顺序，结果不同；能靠放宽容差通过吗？</summary>

先确认求的是同一批数、同一个目标。合法的重排也能让低位有差异，必要时用更高精度的小例核算；漏行或错把不同大小的组等权，不能用舍入解释。若首次偏差已把雪和云的先后抹掉，即使看上去不到千分之二，也不是这项任务能接受的误差。

</details>

同一组数字，保存、计算、输出可以各选精度。接着看 [L02 11:01–13:07 的混合精度取舍](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=mixed)与[课程资料里的算子选择](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=amp-route)。想知道多留一份 FP32 要花多少空间，去[资源账本](#/c/stanford-cs336-2026/lec/bridge08?v=notes)。已经在排查训练中哪一步先出错，再读[稳定计算与梯度诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)。

## 来源与阅读范围

- Percy Liang，[Stanford CS336 Spring 2026 第 2 讲](https://www.youtube.com/watch?v=kuYAsz7zspQ)，[录制版讲义](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording)的 `tensors_memory`，[事件 70](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=70) 与[事件 79](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=79)。[固定版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)为学期后快照。文中时间是 L02 英文字幕的讲述区间，取整到秒，不是操作或换画面的时刻，未核音。
- 编者补充：RISC-V International，[The RISC-V Instruction Set Manual，20260120 版，BF16 扩展 1.0](https://docs.riscv.org/reference/isa/v20260120/unpriv/bfloat16.html)，§24.1.3 表 1–3、Subnormal Numbers、Underflow 及 §24.1.4.1。按表 2 的位宽推算格点与端点。FP16 指 binary16；BF16 不是 IEEE 754 的标准交换格式。指令行为只在相应规范范围内成立。
- Nathan Whitehead、Alex Fit-Florea，[Floating Point and IEEE 754 Compliance for NVIDIA GPUs](https://docs.nvidia.com/cuda/floating-point/index.html)，CUDA 文档 13.5，§§2.1–2.3、3、4.2、4.4、5.3–5.4。用于理解舍入、消去、融合乘加和归约次序，不用其历史硬件例子推断当前设备。
- PyTorch 2.9：[Type Info](https://docs.pytorch.org/docs/2.9/type_info.html) 的 `finfo`；[Numerical accuracy](https://docs.pytorch.org/docs/2.9/notes/numerical_accuracy.html) 的非结合性、极端值、低精度 GEMM 与 MI200；[sum](https://docs.pytorch.org/docs/2.9/generated/torch.sum.html)、[mean](https://docs.pytorch.org/docs/2.9/generated/torch.mean.html)、[softmax](https://docs.pytorch.org/docs/2.9/generated/torch.nn.functional.softmax.html)、[log_softmax](https://docs.pytorch.org/docs/2.9/generated/torch.nn.functional.log_softmax.html)、[logsumexp](https://docs.pytorch.org/docs/2.9/generated/torch.logsumexp.html) 的参数和运算语义。文档版本不代表课程或本机运行版本。
- 补充对照：Wikipedia contributors，[Bfloat16 floating-point format，修订 1384316605](https://en.wikipedia.org/w/index.php?title=Bfloat16_floating-point_format&oldid=1384316605)，仅对照位分配；条目采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。[PyTorch v2.9.0 许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)不扩及课堂或第三方素材。以上为自主讲解和自绘算例，非课堂译稿、指定论文或训练配方。
