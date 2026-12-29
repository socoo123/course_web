---
source: 编者选读 · NVIDIA CUDA、矩阵乘法与低精度技术文档；Jouppi 等、Google Cloud、Austin 等的 TPU 资料
license: 独立中文导读与原创图解，非原文译本。Google Cloud 两句节译单独标明，按 CC BY 4.0 署名。
status: 阅读范围和版本见页底。原作者报告的测量与本页推算分开列出，未复现实验；不是本讲指定必读清单。
---

# 哪个数能预测时间？从 CUDA 的地址读到 TPU 的计数器

一组线程读 32 个相邻的数。让起点向右错开一个数，覆盖的地址段从四个变成五个。**速度就会剩下原来的五分之四吗？** NVIDIA 在一块 V100 上报告的结果却接近九成。多出来的那一段到哪儿去了？

要找答案，先把“同一组”“同一段”“同一次读”这三件事分开。后面还会遇到另一个反例：一块专为矩阵乘设计的芯片，运算强度已经很高，为什么离峰值还那么远？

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

## 1. 同样 64 条线程，改个形状，分支为什么不同？

拿一支笔给线程编号。一个块摆成 **32 列、2 行**。从左到右写 0 到 31，换行接着写 32 到 63。CUDA 编程指南把线程的横坐标叫 `threadIdx.x`，它先变化；纵坐标 `threadIdx.y` 再变化。每凑齐 32 个连续编号，就有一个 warp。

现在让偶数行执行甲操作、奇数行执行乙操作。两组人都要分两次走吗？再保持 64 个人不变，换成 16 列、4 行呢？

<form class="rag-reel" id="warp-map" tabindex="-1" aria-labelledby="warp-map-title">
<div class="rag-toolbar">
<strong id="warp-map-title">决定是否分路的，是一行还是一个 warp？</strong>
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
<figure class="diagram" id="warp-map-full" title="决定是否分路的，是一行还是一个 warp？"><img src="assets/papers/warp-map.svg" width="480" height="432" alt="每个细格是一条线程，粗框圈起一组 32 条。绿格走甲，紫格走乙。条件始终是行号的奇偶，只改变块的形状或当前发出的指令。" /></figure>
<p><strong>先找粗边框，再看行号</strong>每个细格是一条线程，粗框圈起一组 32 条。绿格走甲，紫格走乙。条件始终是行号的奇偶，只改变块的形状或当前发出的指令。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="warp-map-1" title="1 / 4　每行刚好是一组"><img src="assets/papers/warp-map-1.svg" width="480" height="432" alt="横向有 32 个位置。第 0 组全在第 0 行走甲，第 1 组全在第 1 行走乙。整块做两种事，但组内没有分歧。" /></figure>
<p><strong>每行刚好是一组</strong>横向有 32 个位置。第 0 组全在第 0 行走甲，第 1 组全在第 1 行走乙。整块做两种事，但组内没有分歧。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="warp-map-2" title="2 / 4　改为每行 16 个位置"><img src="assets/papers/warp-map-2.svg" width="480" height="432" alt="第 0 组跨了前两行，第 1 组跨了后两行。两组都各有 16 个要走甲，还有 16 个要走乙。" /></figure>
<p><strong>改为每行 16 个位置</strong>第 0 组跨了前两行，第 1 组跨了后两行。两组都各有 16 个要走甲，还有 16 个要走乙。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="warp-map-3" title="3 / 4　轮到甲的指令"><img src="assets/papers/warp-map-3.svg" width="480" height="432" alt="亮起第 0、2 行。每组都有 16 个位置能更新自己的结果，另 16 个位置不参与。空下来的格子不能借给另一组。" /></figure>
<p><strong>轮到甲的指令</strong>亮起第 0、2 行。每组都有 16 个位置能更新自己的结果，另 16 个位置不参与。空下来的格子不能借给另一组。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="warp-map-4" title="4 / 4　再看乙的指令"><img src="assets/papers/warp-map-4.svg" width="480" height="432" alt="第 1、3 行才是这次写结果的人。两条路径都走完，每个人的结果各写一次。图中先甲后乙只是一种示意顺序。" /></figure>
<p><strong>再看乙的指令</strong>第 1、3 行才是这次写结果的人。两条路径都走完，每个人的结果各写一次。图中先甲后乙只是一种示意顺序。</p>
</div>
</div>
</form>

**原文要点。**《Programming Model》§1.2.2.2 图 7 讲同一 warp 中的分歧；《Writing SIMT Kernels》§2.3.2 给出 x、y、z 的线性顺序。两条路径都有活动线程，才有这里的分路代价。上述换形状的小实验是编者推演，不能拿路径数给真实程序报耗时。

<details>
<summary>把图还原成索引：为什么同样一段 if，也可能没有跳转？</summary>

固定块的三个边长为 $D_x,D_y,D_z$，块内坐标为 $(x,y,z)$。按文档的线性化次序，编号 $t=x+D_x(y+D_yz)$。所在 warp 为 $\lfloor t/32\rfloor$，lane 为 $t\bmod32$。例如 $(0,1,0)$ 在两种摆法中分别是 32 和 16；一个是新组的开头，一个还在第 0 组中间。

《Best Practices》§§13.1–13.2 区分了分路和谓词执行。短条件可能被编译器改成附有真假条件的指令。关闭谓词的线程不会为该指令求地址、读操作数或写结果。这跟在普通表达式里先越界读、再乘零完全不同。

Volta 起有独立线程调度。文档的 SIMT 示意不是无须同步的承诺；同伴要消费你刚写下的数据时，需要满足正确的同步规则。另一方面，块内只有 33 条线程也合法，最后一个 warp 只有一条有效线程；这种先天不满和后来才选了不同路径不是同一件事。

</details>

回看课堂 [15:21–15:48 的追问](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p11)、[32:57–34:53 的两条分支](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p23)。

## 2. 每条线程都用 37 个寄存器，换大块为何反而少住人？

《Best Practices》§11.1.1 给了一个可以拿纸笔拆的配置：计算能力 7.0，每个 SM 有 65,536 个 32 位寄存器，最多 64 个活动 warp。现在一个线程要用 37 个。直接用 65,536 除以 37，为什么算不出实际能放下几块？

第一道取整在 warp 内。文档这个例子按每组 256 个寄存器为一份发放。32 × 37 = 1,184，需要五份，实际占 1,280 个。第二道在块边界：不能只把一个完整块的前三个 warp 塞进剩余空间，让其他伙伴在外面排队。

<form class="rag-reel" id="warp-budget" tabindex="-1" aria-labelledby="warp-budget-title">
<div class="rag-toolbar">
<strong id="warp-budget-title">把 37 个寄存器换算成可驻留的完整块</strong>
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
<figure class="diagram" id="warp-budget-full" title="把 37 个寄存器换算成可驻留的完整块"><img src="assets/papers/warp-budget.svg" width="480" height="432" alt="上面数每组领走的寄存器，下面把活动 warp 放回 64 格。细边框表示哪些组必须作为一个块一起进入。用不完的零头不能跨块拼接。" /></figure>
<p><strong>沿着两条边界取整</strong>上面数每组领走的寄存器，下面把活动 warp 放回 64 格。细边框表示哪些组必须作为一个块一起进入。用不完的零头不能跨块拼接。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="warp-budget-1" title="1 / 4　先给一个 warp 发配额"><img src="assets/papers/warp-budget-1.svg" width="480" height="432" alt="32 人共需 1,184 个寄存器。四份只能发 1,024 个，第五份也要领。每组为此占了 1,280 个，零头 96 个。" /></figure>
<p><strong>先给一个 warp 发配额</strong>32 人共需 1,184 个寄存器。四份只能发 1,024 个，第五份也要领。每组为此占了 1,280 个，零头 96 个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="warp-budget-2" title="2 / 4　每块 128 条线程"><img src="assets/papers/warp-budget-2.svg" width="480" height="432" alt="四组打包，一块占 5,120 个寄存器。按这笔预算能接 12 块，活动组为 48 个，占 64 个位置的 75%。" /></figure>
<p><strong>每块 128 条线程</strong>四组打包，一块占 5,120 个寄存器。按这笔预算能接 12 块，活动组为 48 个，占 64 个位置的 75%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="warp-budget-3" title="3 / 4　改成每块 320 条线程"><img src="assets/papers/warp-budget-3.svg" width="480" height="432" alt="十组打包，一块占 12,800 个寄存器。只按全 SM 总量相除会得到 5 块。先把它当成宽松上界。" /></figure>
<p><strong>改成每块 320 条线程</strong>十组打包，一块占 12,800 个寄存器。只按全 SM 总量相除会得到 5 块。先把它当成宽松上界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="warp-budget-4" title="4 / 4　原文的设备只接了四块"><img src="assets/papers/warp-budget-4.svg" width="480" height="432" alt="文档给出 40 个活动 warp，也就是 40/64。刚才的总量除法没有保证第 5 块真能被排进来，不能把 50 组当成实际值。" /></figure>
<p><strong>原文的设备只接了四块</strong>文档给出 40 个活动 warp，也就是 40/64。刚才的总量除法没有保证第 5 块真能被排进来，不能把 50 组当成实际值。</p>
</div>
</div>
</form>

这里很值得停一下。文档给的第二个结果是 **4 块，约 63%**。只把 256 的配额取整代进去，五块需要 64,000 个，确实没有超过 65,536。**总量够是必要条件，不是充分条件。** 本节提供的总数不能单独推出为何恰好是四块，不能虚构第五块少了多少寄存器。针对某个核，还要用目标设备的实际分配限制和占用计算工具。

<details>
<summary>资料中的 occupancy，和“全卡正忙”差了哪几步？</summary>

占用率是每个 SM 的活动 warp 数除以该 SM 能支持的最大活动 warp 数。40/64 是 62.5%，原文按整数百分比写 63%。这不表示每拍有 62.5% 的乘加器在做有用计算。一个已经驻留的 warp 可以处于等待状态，一个被选中的 warp 也可能只有几个活动 lane。

《Writing SIMT Kernels》§2.3.7 列出每个 SM 和每个块的限制：寄存器、共享区、线程、块等，不能只查一项。实际可用编译器给出的寄存器数、Nsight Compute 占用计算器或 `cudaOccupancyMaxActiveBlocksPerMultiprocessor` 核对。人为压低寄存器数可能导致溢出，§2.3.3.3–4 提醒这会引入设备内存读写。反过来，有足够的独立指令可做时，追求更高占用也未必再加速。

</details>

回到笔记，换成更容易独立复算的[共享存储卡在 64 KiB 上限](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=pad-cost)的例子。

## 3. 多读的那段，隔壁已经付过钱了吗？

现在来解开篇那道题。取《Best Practices》§10.2.1 的条件：计算能力至少 6.0，32 条线程每人读一个 4 字节字，基址对齐。画两个相邻 warp，一个管 0–31，另一个管 32–63。两个 warp 都偏移一个字，谁能捡到前面顺带取回的东西？

<form class="rag-reel" id="sector-overlap" tabindex="-1" aria-labelledby="sector-overlap-title">
<div class="rag-toolbar">
<strong id="sector-overlap-title">两次五段的请求，为什么只覆盖九段？</strong>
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
<figure class="diagram" id="sector-overlap-full" title="两次五段的请求，为什么只覆盖九段？"><img src="assets/papers/sector-overlap.svg" width="480" height="432" alt="甲组在上，乙组在下。每个小格是一个 4 字节字，八格组成一段。橙框圈出的重合处在并集里只算一段，但两条指令仍各发自己的请求。" /></figure>
<p><strong>给每个段编号</strong>甲组在上，乙组在下。每个小格是一个 4 字节字，八格组成一段。橙框圈出的重合处在并集里只算一段，但两条指令仍各发自己的请求。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sector-overlap-1" title="1 / 5　不偏移，四段加四段"><img src="assets/papers/sector-overlap-1.svg" width="480" height="432" alt="甲覆盖 0 至 3 号段，乙覆盖 4 至 7 号段。两个集合没有交集；两次请求合计八段，也恰好只有八个不同段。" /></figure>
<p><strong>不偏移，四段加四段</strong>甲覆盖 0 至 3 号段，乙覆盖 4 至 7 号段。两个集合没有交集；两次请求合计八段，也恰好只有八个不同段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sector-overlap-2" title="2 / 5　甲先向右挪一个字"><img src="assets/papers/sector-overlap-2.svg" width="480" height="432" alt="甲改读 1 到 32 号字。最后一个字属于 4 号段，于是多触及一段。它只用到这一段的第一个字。" /></figure>
<p><strong>甲先向右挪一个字</strong>甲改读 1 到 32 号字。最后一个字属于 4 号段，于是多触及一段。它只用到这一段的第一个字。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sector-overlap-3" title="3 / 5　乙同样向右挪"><img src="assets/papers/sector-overlap-3.svg" width="480" height="432" alt="乙读 33 到 64 号字，覆盖 4 至 8 号段。它起手就要 4 号段剩下的七个字，最后一个字进入新段。" /></figure>
<p><strong>乙同样向右挪</strong>乙读 33 到 64 号字，覆盖 4 至 8 号段。它起手就要 4 号段剩下的七个字，最后一个字进入新段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sector-overlap-4" title="4 / 5　把两张请求单叠起来"><img src="assets/papers/sector-overlap-4.svg" width="480" height="432" alt="两条指令分别覆盖五段，相加是十次段请求；若问两组碰过几个不同段，则是九个。段 4 只在并集里合并一次。" /></figure>
<p><strong>把两张请求单叠起来</strong>两条指令分别覆盖五段，相加是十次段请求；若问两组碰过几个不同段，则是九个。段 4 只在并集里合并一次。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sector-overlap-5" title="5 / 5　换成隔一个取一个"><img src="assets/papers/sector-overlap-5.svg" width="480" height="432" alt="只看一组，读 0、2、4 到 62。现在八段每段都只用一半。相邻线程按同样步长继续，并不会自动把每段的空位补上。" /></figure>
<p><strong>换成隔一个取一个</strong>只看一组，读 0、2、4 到 62。现在八段每段都只用一半。相邻线程按同样步长继续，并不会自动把每段的空位补上。</p>
</div>
</div>
</form>

**原文测量。**§10.2.1.3 图 5 的 `offsetCopy` 在 Tesla V100 上，对齐或偏移为 8 个字的倍数时，报告约 790 GB/s。错位时，如果只按单个 warp 的四段对五段，可能会猜剩 80%；图中实测约为对齐时的 90%。作者指出相邻 warp 能复用邻居已经取到的缓存行。换成跨步访问，图 6–7 显示损失会明显得多。

**编者辨析。** 上图只数了两个 warp 的读，没有模拟缓存替换、写回和复制内核。8/9 接近 90% 是巧合，不是对图 5 的拟合。上面有十次请求、九个不同段，也不能断定实际必定发生九次 HBM 读取。

<details>
<summary>如何把读写量、请求段和 HBM 计数放在同一张实验单上？</summary>

1. 先记程序要求的有效数据。以原文 §9.2.2 的 2,048 × 2,048 个 FP32 数整表复制为例，读写合计 $2048^2\times4\times2=33{,}554{,}432$ 字节，即 32 MiB。若按十进制 GB/s 报有效带宽，要除以 $10^9$，再除以耗时秒数。
2. 在每一次 warp 访存上数实际覆盖的段。未用的字也占段。比如上图最后一组，128 B 有用请求对应 256 B 段载荷。
3. 再查设备内存的读、写吞吐。段请求不等于 HBM 流量。缓存可能消化重复，其他开销也可能增加实际传输。原文 §9.2.3 用 Visual Profiler 的指标名区分 requested、global 和 DRAM 口径，读新工具的指标时先对齐定义。

扩展到 $w$ 个连续 warp，各向右偏一个字。按各指令相加共有 $5w$ 次段请求，所覆盖的段号是 0 到 $4w$，共 $4w+1$ 个。两者之差 $w-1$ 就是相邻交界的重复项。缓存能不能留住，则是另一个问题。

</details>

## 4. 同一份共享区，为什么换了个输入就得换一道同步？

《Best Practices》§10.2.3.2 的小实验把内积长度固定为 32。A 有 M 行、32 列，B 有 32 行、N 列，M、N 都是 32 的倍数。一个 32 × 32 的线程块算 C 的一个 32 × 32 输出块，每个 warp 负责一行。

先只盯着 C 的第 0 行。内积进行到第 1 项时，整组人要同一个 A[0,1]，却要 B 第 1 行的不同列。若按行分工装入共享区，**谁写了这两个地方？**

<form class="rag-reel" id="handoff" tabindex="-1" aria-labelledby="handoff-title">
<div class="rag-toolbar">
<strong id="handoff-title">第 0 组能不能只等自己？</strong>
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
<figure class="diagram" id="handoff-full" title="第 0 组能不能只等自己？"><img src="assets/papers/handoff.svg" width="480" height="432" alt="只展开前两组和它们负责的两行。每组真实有 32 个位置。绿色表示已经放好，橙色空位表示还不能读。图中的问号是风险，不是固定读到零。" /></figure>
<p><strong>看箭头有没有跨组</strong>只展开前两组和它们负责的两行。每组真实有 32 个位置。绿色表示已经放好，橙色空位表示还不能读。图中的问号是风险，不是固定读到零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="handoff-1" title="1 / 4　先只暂存 A"><img src="assets/papers/handoff-1.svg" width="480" height="432" alt="第 0 组一起装好 A 的第 0 行。等组内写入可见后，同伴能把 A[0,1] 读给这一整组。其他组不会来读它。" /></figure>
<p><strong>先只暂存 A</strong>第 0 组一起装好 A 的第 0 行。等组内写入可见后，同伴能把 A[0,1] 读给这一整组。其他组不会来读它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="handoff-2" title="2 / 4　把 B 也改成同样分工"><img src="assets/papers/handoff-2.svg" width="480" height="432" alt="第 0 组已经装好 B 的第 0 行。可算第二项还要 B 的第 1 行，那一行来自第 1 组。只等本组，无法保证它到位。" /></figure>
<p><strong>把 B 也改成同样分工</strong>第 0 组已经装好 B 的第 0 行。可算第二项还要 B 的第 1 行，那一行来自第 1 组。只等本组，无法保证它到位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="handoff-3" title="3 / 4　让块内所有组都到齐"><img src="assets/papers/handoff-3.svg" width="480" height="432" alt="第 1 组放下自己的 B 行。图中只画两组，实际要等整个线程块完成这一轮装载，再越过块级屏障。" /></figure>
<p><strong>让块内所有组都到齐</strong>第 1 组放下自己的 B 行。图中只画两组，实际要等整个线程块完成这一轮装载，再越过块级屏障。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="handoff-4" title="4 / 4　同一行，反复供不同组使用"><img src="assets/papers/handoff-4.svg" width="480" height="432" alt="现在第 0 组能取 B 第 1 行，第 1 组也能取它。B 行不必为每个输出行都重新从全局取一遍。" /></figure>
<p><strong>同一行，反复供不同组使用</strong>现在第 0 组能取 B 第 1 行，第 1 组也能取它。B 行不必为每个输出行都重新从全局取一遍。</p>
</div>
</div>
</form>

这里只缓存 A 的版本，写入者和后续读取者局限于同一个 warp，原文用 `__syncwarp()`。A、B 都缓存后，B 在不同 warp 间传递，示例换成 `__syncthreads()`。同步范围由**数据从谁手里交给谁**决定，不是看变量是否带有 `shared` 这个词。

**原文表 2，Tesla V100 上的有效带宽：** 直接实现 119.9 GB/s，只暂存 A 为 144.4 GB/s，再暂存 B 为 195.5 GB/s。早在直接实现里，B 的一行就读得相当连续了。最后一次提升的重要原因是**不再重复加载**，不是把本来已经相邻的地址变得更相邻。

<details>
<summary>同一个数被 32 条线程使用，只需一次段请求，怎么还会浪费？</summary>

原始 A 的访问中，同一 warp 都要一个 4 字节字。单条指令只需一个段，但该段八个字当下只用一个。其余七个在后续循环才有机会用到，期间缓存行可能被别的工作挤走。让本组先一起读下一整行，再在共享区按项广播，就把“以后也许还能命中缓存”换成了明确的复用安排。

如果内积不止 32 项，还要不断装新片。在复用同一片缓冲区之前，必须确保旧片的最后一个使用者也读完；只在新片装好后同步，不能解决有人提前覆盖旧片的问题。尾部需要边界保护时，把有效的读写包在条件里，不要让一部分仍在工作的线程绕开别人必须等到的块级屏障。

</details>

## 5. 把 B 换成 A 的转置，刚才的办法还够吗？

现在 C 的每个数是 A 两行的点积。第 0 行第 3 列，就拿 A 第 0 行和第 3 行相乘再相加。一个 warp 仍负责 32 个输出列。所有线程同时需要“各自那一行的第 0 个数”，相邻线程的全局地址又隔了 32 个字。

这正是 §10.2.3.3 改成 $C=AA^\top$ 的用意。别先背“加一列”，先看清原本的瓶颈到底转移到了哪一笔操作上。

<form class="rag-reel" id="shared-turn" tabindex="-1" aria-labelledby="shared-turn-title">
<div class="rag-toolbar">
<strong id="shared-turn-title">沿行搬进来，转个方向放下去</strong>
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
<figure class="diagram" id="shared-turn-full" title="沿行搬进来，转个方向放下去"><img src="assets/papers/shared-turn.svg" width="480" height="432" alt="每张表只展开四行四列。全局 A 每行 32 个字。下面是共享转置片，数字来自同一个 4 × 4 局部窗口，边上的提示按完整 warp 计数。" /></figure>
<p><strong>追着四个有编号的数</strong>每张表只展开四行四列。全局 A 每行 32 个字。下面是共享转置片，数字来自同一个 4 × 4 局部窗口，边上的提示按完整 warp 计数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shared-turn-1" title="1 / 5　直接下去读一列"><img src="assets/papers/shared-turn-1.svg" width="480" height="432" alt="四条示例线程取 0、32、64、96。完整的 32 条线程触达 32 个全局段，许多跟来的字此时没用。" /></figure>
<p><strong>直接下去读一列</strong>四条示例线程取 0、32、64、96。完整的 32 条线程触达 32 个全局段，许多跟来的字此时没用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shared-turn-2" title="2 / 5　先改成一起读一行"><img src="assets/papers/shared-turn-2.svg" width="480" height="432" alt="取 0、1、2、3，其余线程接着拿到 31，完整一行只用四个对齐段。为了稍后按列取，要把这一行转着放。" /></figure>
<p><strong>先改成一起读一行</strong>取 0、1、2、3，其余线程接着拿到 31，完整一行只用四个对齐段。为了稍后按列取，要把这一行转着放。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shared-turn-3" title="3 / 5　麻烦发生在放下的瞬间"><img src="assets/papers/shared-turn-3.svg" width="480" height="432" alt="写入共享转置片的第 0 列。行距 32，数据 0、1、2、3 现在要写入字位置 0、32、64、96，全部找同一个 bank。" /></figure>
<p><strong>麻烦发生在放下的瞬间</strong>写入共享转置片的第 0 列。行距 32，数据 0、1、2、3 现在要写入字位置 0、32、64、96，全部找同一个 bank。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shared-turn-4" title="4 / 5　只改共享区的行距"><img src="assets/papers/shared-turn-4.svg" width="480" height="432" alt="让共享片每行占 33 个字。左边那列数据没有变，目的字位置变成 0、33、66、99，整组能分开写。" /></figure>
<p><strong>只改共享区的行距</strong>让共享片每行占 33 个字。左边那列数据没有变，目的字位置变成 0、33、66、99，整组能分开写。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="shared-turn-5" title="5 / 5　再沿共享片的一行取"><img src="assets/papers/shared-turn-5.svg" width="480" height="432" alt="装好所有行并同步。共享片首行依次拿出 0、32、64、96，正是起初要的那一列。现在读取步长为一，数据次序也对了。" /></figure>
<p><strong>再沿共享片的一行取</strong>装好所有行并同步。共享片首行依次拿出 0、32、64、96，正是起初要的那一列。现在读取步长为一，数据次序也对了。</p>
</div>
</div>
</form>

这里的关键不是改了数学上的 A，而是把一次全局跨步读变成一次**连续读加片上重排**。重排本身也有成本，尤其是落笔时的 bank 冲突。额外那一列只存在于共享区；A 仍然是原来的矩阵。

**原文表 3，仍是 Tesla V100 的有效带宽：** 直接按跨步取数为 12.8 GB/s；改成连续取数、转着写共享区为 140.2 GB/s；再消除共享写入冲突为 199.4 GB/s。对比的是三种完整实现，并不表示单独一个冲突要固定等这么多纳秒。

<details>
<summary>把两本指南放在一起读：转置到底发生在读入还是写出？</summary>

《Writing SIMT Kernels》§2.3.4.2.1–2 的矩阵转置例与《Best Practices》这里的点积问题不完全一样。前者要把转置写到全局输出，后者只需给点积准备一份片上转置。还要看具体索引宏：前者的 C++ 例用列主序宏寻址全局矩阵，普通二维共享数组的最后一个下标仍变化最快。

上图统一用后者的行主序 A。把源局部行列记为 $r,c$，值编号为 $32r+c$，写入共享片的 $(c,r)$。共享片的字偏移为 $sc+r$，其中 $s$ 是行距。对固定 $r$、变化的 $c$，取模 32 后，$s=32$ 全落同一处，$s=33$ 每人不同。最后固定转置后的行，沿着列取，步长回到 1。书中的图 17–18 正适合验证这个地址计算。读同一个字能广播，写 32 个不同字不能靠广播解围。

</details>

换一个行距回[笔记试算 34](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=bank-route)。

## 6. 两次几乎相同的掉速，浪费是在块内还是机器上？

《Matrix Multiplication Background User’s Guide》§3 做了一件聪明的事：把内核的输出块固定成 **256 × 128**，内积长度 K 固定为 4,096，先扫列数 N，再让行数 M 变一回。这样才能把减少块内空白和减少排队分开看。实际库可能重新选更窄的块，因此这是一组有控制条件的实验。

<form class="rag-reel" id="two-cliffs" tabindex="-1" aria-labelledby="two-cliffs-title">
<div class="rag-toolbar">
<strong id="two-cliffs-title">只加八列，哪一处空了？</strong>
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
<figure class="diagram" id="two-cliffs-full" title="只加八列，哪一处空了？"><img src="assets/papers/two-cliffs.svg" width="480" height="432" alt="上半部看新增块内部填了多少列，下半部看一轮有几个块。左侧实验 M 为 27,648，右侧 M 为 2,304；两边都按每轮 108 块来计。" /></figure>
<p><strong>先认横轴，再找空白</strong>上半部看新增块内部填了多少列，下半部看一轮有几个块。左侧实验 M 为 27,648，右侧 M 为 2,304；两边都按每轮 108 块来计。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-cliffs-1" title="1 / 5　第一组先放 128 列"><img src="assets/papers/two-cliffs-1.svg" width="480" height="432" alt="27,648 行可以分成 108 排。每排一个完整块，总共 108 块，正好占满一轮。" /></figure>
<p><strong>第一组先放 128 列</strong>27,648 行可以分成 108 排。每排一个完整块，总共 108 块，正好占满一轮。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-cliffs-2" title="2 / 5　列数从 128 到 136"><img src="assets/papers/two-cliffs-2.svg" width="480" height="432" alt="每排得多一个块，第二块只用 8 列，利用 6.25%。总共 216 块，第二轮也有 108 块。空在块内，不是没有任务。" /></figure>
<p><strong>列数从 128 到 136</strong>每排得多一个块，第二块只用 8 列，利用 6.25%。总共 216 块，第二轮也有 108 块。空在块内，不是没有任务。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-cliffs-3" title="3 / 5　继续加到 256 列"><img src="assets/papers/two-cliffs-3.svg" width="480" height="432" alt="块数仍是 216，每个新增块都被填满了。格数有用得多，图 7 里这段的耗时却大致持平。" /></figure>
<p><strong>继续加到 256 列</strong>块数仍是 216，每个新增块都被填满了。格数有用得多，图 7 里这段的耗时却大致持平。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-cliffs-4" title="4 / 5　第二组从 1,536 列出发"><img src="assets/papers/two-cliffs-4.svg" width="480" height="432" alt="行数改小，只有 9 排。每排放 12 块，一共还是 108 块。每个位置都饱满。" /></figure>
<p><strong>第二组从 1,536 列出发</strong>行数改小，只有 9 排。每排放 12 块，一共还是 108 块。每个位置都饱满。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="two-cliffs-5" title="5 / 5　再加八列到 1,544"><img src="assets/papers/two-cliffs-5.svg" width="480" height="432" alt="每排变成 13 块，共 117 块。新增块也有内部空白，更糟的是第二轮只有 9 个块，另外 99 个位置闲着。" /></figure>
<p><strong>再加八列到 1,544</strong>每排变成 13 块，共 117 块。新增块也有内部空白，更糟的是第二轮只有 9 个块，另外 99 个位置闲着。</p>
</div>
</div>
</form>

原文图 7、8 的平台是 A100-SXM4-80GB，CUDA 11.2、cuBLAS 11.4。第二组里每 SM 只容一个这种块，末轮的活跃位置占 9/108，约 **8.33%**。报告中 1,536 到 1,544 附近吞吐近乎减半、耗时近乎加倍。别把“块内只用 6.25%”和“最后一轮只占 8.33%”相乘去预测整段用时：一个数的是某个边缘块的列，另一个数的是某一轮有任务的 SM。

<details>
<summary>能用 Tensor Core、适合某个形状和碰巧选中某个核，是一个条件吗？</summary>

不是。原文 §2.2 表 1 区分库版本与元素类型。在它讨论的 FP16 情形，cuBLAS 11.0 以前、cuDNN 7.6.3 以前，对齐可能是启用 Tensor Core 路径的条件；更新的这些库允许更多形状，但合适的对齐仍能改善效率。文档用 16 字节即 8 个 FP16 元素作常见起点，并给出 A100 上 128 字节即 64 个 FP16 元素的建议。实际先关注在内存里变化最快的维度，不能拿这些数替代具体内核要求。

§2.3 还指出，更大的输出块常能多复用，却会减少可并行的块数。沿 K 分步让同一个块累加，和把 K 拆给多个块独立做再归并不同；后者会多出归并成本。选择形状要比较完整耗时，不是单看能不能整除。课堂的[方阵 1792 到 1793](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p48)与这份指南固定 M、K 的实验不是同一组曲线。

</details>

## 7. 同一个 224，为什么要编码两次？

想象一张 32 × 32 的输入。左上角是 224，右边紧挨着 448，下一行同一列有 896，其他位置都取 224。**按行和按列给它分组，左上角还是同一个数吗？** 实数当然没变。可是在一组数共用缩放因子的表示里，储存的数值可以变。

按 NVIDIA Transformer Engine 的 MXFP8 文档，默认 E4M3 载荷的最大有限值是 448。这里用正数示例。每组 32 个连续数，拿其中最大的绝对值除以 448，选择不小于这个比值的最小 2 的幂作缩放。用 E8M0 保管这个比例，读回时拿载荷乘以它。

<form class="rag-reel" id="scale-axis" tabindex="-1" aria-labelledby="scale-axis-title">
<div class="rag-toolbar">
<strong id="scale-axis-title">左上角的值不动，把邻居从一行换成一列</strong>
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
<figure class="diagram" id="scale-axis-full" title="左上角的值不动，把邻居从一行换成一列"><img src="assets/papers/scale-axis.svg" width="480" height="432" alt="只展开左上三行三列。横带和竖带分别延伸到第 32 个数，其余值全是 224。注意下方拆开的两个量：载荷和缩放。" /></figure>
<p><strong>橙框标的是同一位置</strong>只展开左上三行三列。横带和竖带分别延伸到第 32 个数，其余值全是 224。注意下方拆开的两个量：载荷和缩放。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-axis-1" title="1 / 4　先读横向的一组"><img src="assets/papers/scale-axis-1.svg" width="480" height="432" alt="这一行最大的是 448，除以 448 得 1。左上角因此存 224，读回是 224 乘 1。" /></figure>
<p><strong>先读横向的一组</strong>这一行最大的是 448，除以 448 得 1。左上角因此存 224，读回是 224 乘 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-axis-2" title="2 / 4　现在需要纵向分组"><img src="assets/papers/scale-axis-2.svg" width="480" height="432" alt="换一批邻居，最大的是下面的 896，所以这一列的缩放要用 2。左上角的原始值仍是 224。" /></figure>
<p><strong>现在需要纵向分组</strong>换一批邻居，最大的是下面的 896，所以这一列的缩放要用 2。左上角的原始值仍是 224。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-axis-3" title="3 / 4　只挪旧载荷，换上新刻度"><img src="assets/papers/scale-axis-3.svg" width="480" height="432" alt="若错把横向存的 224 配给纵向的 2，解码就得到 448。换两个下标，没有解决谁和谁共用刻度的问题。" /></figure>
<p><strong>只挪旧载荷，换上新刻度</strong>若错把横向存的 224 配给纵向的 2，解码就得到 448。换两个下标，没有解决谁和谁共用刻度的问题。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-axis-4" title="4 / 4　从原数按新方向再量化"><img src="assets/papers/scale-axis-4.svg" width="480" height="432" alt="纵向应该存 112，乘 2 仍是 224。图中两个方向都能恰好表示它，实际舍入后还可能有不同误差。" /></figure>
<p><strong>从原数按新方向再量化</strong>纵向应该存 112，乘 2 仍是 224。图中两个方向都能恰好表示它，实际舍入后还可能有不同误差。</p>
</div>
</div>
</form>

这里用的数都刻意选到可精确表示的位置。真正的反例在于：一个方向的低精度结果可能已经丢掉信息，未必还能从它恢复另一个方向应有的舍入结果。文档的 *Handling transposes* 要求从高精度输入分别量化。Blackwell 能接受多种矩阵乘布局，所以**不必显式转置物理矩阵**和**两种量化不能互换**可以同时成立。

<details>
<summary>一张这样的表占多少？真的每次都要存两份吗？</summary>

不计布局填充、对齐与原始高精度副本。1,024 个 8 位载荷占 1,024 字节，32 组各有一个 8 位比例，再加 32 字节，共 1,056 字节。若两个方向同时保留，合计 2,112 字节。原来的 1,024 个 BF16 只占 2,048 字节。双方向打包的容量不一定更小，矩阵乘路径仍可能有吞吐好处。

这是完整 32 元素组的逻辑账。文档还区分末组补零、比例张量的布局填充以及 GEMM 本身的形状要求。具体是否两份共存、何时释放，要看计算图；不要把课堂[40:35–42:47 的双路径图](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p28)升级成所有 FP8 张量的硬性存储规则。

</details>

## 8. 同样四位，小数旁边放一个大数会发生什么？

先记一件事：E2M1 说的是四位**载荷**。不计正负号，可以选 0、0.5、1、1.5、2、3、4、6。怎样给这些档位配刻度，才决定了一组数能保住多少细节。

**原文对照。** Alvarez 等的技术文表 1 区分 MXFP4 和 NVFP4。前者每 32 个数共用一个 2 的幂；后者的一维微块每 16 个数共用一个 E4M3 刻度，再配全张量的 FP32 比例。[课堂第 29 页](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p29)的名称和底部参数没有对上。这里按格式分别计算。

**编者实验。** 造一个只有 32 个数的张量。前 16 个里有十五个 1.5、一个 9，后 16 个里有十五个 1.5、一个 2,688。采用一维 NVFP4 的缩放公式、最近值舍入，不做额外变换。大数怎么摆，会影响哪个 1.5 活下来？

<form class="rag-reel" id="four-bit" tabindex="-1" aria-labelledby="four-bit-title">
<div class="rag-toolbar">
<strong id="four-bit-title">两个 1.5，谁会被舍成零？</strong>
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
<figure class="diagram" id="four-bit-full" title="两个 1.5，谁会被舍成零？"><img src="assets/papers/four-bit.svg" width="480" height="432" alt="上下两行各有 16 个数。浅色小格都是 1.5，行尾分别是 9 和 2,688。下面的刻度条按各自比例解码，不能横着比较格子宽度。" /></figure>
<p><strong>先找每组最大的那个数</strong>上下两行各有 16 个数。浅色小格都是 1.5，行尾分别是 9 和 2,688。下面的刻度条按各自比例解码，不能横着比较格子宽度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="four-bit-1" title="1 / 4　先做整张表的比例"><img src="assets/papers/four-bit-1.svg" width="480" height="432" alt="张量最大值 2,688 正好是 448 乘 6，所以总比例是 1。两组共用它，还要分别选局部刻度。" /></figure>
<p><strong>先做整张表的比例</strong>张量最大值 2,688 正好是 448 乘 6，所以总比例是 1。两组共用它，还要分别选局部刻度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="four-bit-2" title="2 / 4　第一组能把 1.5 表示准"><img src="assets/papers/four-bit-2.svg" width="480" height="432" alt="组内最大值 9，局部刻度是 9 除以 6，等于 1.5。小数存成载荷 1，大数存 6，读回来恰好是 1.5 和 9。" /></figure>
<p><strong>第一组能把 1.5 表示准</strong>组内最大值 9，局部刻度是 9 除以 6，等于 1.5。小数存成载荷 1，大数存 6，读回来恰好是 1.5 和 9。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="four-bit-3" title="3 / 4　第二组付出什么代价？"><img src="assets/papers/four-bit-3.svg" width="480" height="432" alt="最大值 2,688 让局部刻度变成 448。最小正载荷 0.5 解码成 224。离 1.5 最近的档已经是 0，十五个小数全挤到零。" /></figure>
<p><strong>第二组付出什么代价？</strong>最大值 2,688 让局部刻度变成 448。最小正载荷 0.5 解码成 224。离 1.5 最近的档已经是 0，十五个小数全挤到零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="four-bit-4" title="4 / 4　改成整个 32 个数一组"><img src="assets/papers/four-bit-4.svg" width="480" height="432" alt="若用不溢出的 2 的幂刻度，至少得取 512。最小正档变成 256，两行的小数和 9 都舍到零。这是一次选尺实验，不是厂商精度测量。" /></figure>
<p><strong>改成整个 32 个数一组</strong>若用不溢出的 2 的幂刻度，至少得取 512。最小正档变成 256，两行的小数和 9 都舍到零。这是一次选尺实验，不是厂商精度测量。</p>
</div>
</div>
</form>

相同的四位，改变了跟谁共用刻度，小数就可能保住。也别反过来认为 NVFP4 一定保得住小数：第二行就是反例。把那个大数换个位置，受牵连的是跟它分在一起的那十几个数。

<details>
<summary>从两级公式复算，并把比例也装进行李箱</summary>

设全张量最大绝对值为 $a$，第 $g$ 组最大绝对值为 $a_g$，都非零。一维示例按 Transformer Engine 文档的 *Data Format* 取

$$
s_{\rm global}=\frac{a}{448\times 6},\qquad s_g=\operatorname{E4M3}\!\left(\frac{a_g}{6s_{\rm global}}\right).
$$

把 $x/(s_gs_{\rm global})$ 舍入到 E2M1 得到 $q$，重建 $\hat x=q\,s_gs_{\rm global}$。这里的 1.5 和 448 都能作为 E4M3 的精确刻度。最后一步换为整组 512 的对照，2,688 ÷ 512 = 5.25，最近的载荷是 6，会重建成 3,072；缩放防止超过最大档，不保证重建绝对值不变。

按逻辑载荷、不计填充，32 个四位数本身是 16 字节。配一个 8 位幂次比例的 MXFP4 是 17 字节；一维 NVFP4 的两个微块比例加上整张表的一个 FP32，共 16 + 2 + 4 = **22 字节**。若有许多组，全局的 4 字节只记一次。不要把它每 32 个数收一次。

</details>

<details>
<summary>为什么训练文档里又会看见 16 × 16？</summary>

这份 NVIDIA 推理技术文用一维 16 值微块解释格式。固定版 Transformer Engine 的 *2D weight scaling* 则说，它的 NVFP4 训练配方默认给权重用 16 × 16 共用一个局部比例的二维分组，激活和梯度用一维。这样安排权重，是为了让两个方向的量化数值能相容。该版本还单独说明梯度的随机舍入。图中小张量不是这个训练过程，不能把最近值舍入的单次误差当成随机舍入的期望，也不能从推理案例推出任意模型都能稳定地训练。

</details>

## 9. TPU 上，进了矩阵乘法器就再也不用取数据了吗？

**Google Cloud 文档节译 · “TPU chip”**

> 一个 TPU 芯片包含一个或多个 TensorCore。TensorCore 的个数取决于 TPU 芯片的版本。

**编者读图。** 把一个 TensorCore 再打开，才会看到一个或多个矩阵乘单元 MXU，以及向量和标量单元。向量单元适合做激活、逐元素运算，标量部分管控制和地址。Austin 等的书把一条现代数据路径拆成 HBM、片上向量存储 VMEM、矩阵或向量运算，再从片上写回。所谓阵列内避免来回访存，不等于权重和激活不用送进来。

换回 Jouppi 等 2017 年的原始论文。研究对象是从 2015 年投入数据中心推理的早期 TPU，不是上面文档里的新型号。找第 3 页图 1，先不要看算力数字。**两份乘法输入从同一个地方来吗？**

<form class="rag-reel" id="v1-journey" tabindex="-1" aria-labelledby="v1-journey-title">
<div class="rag-toolbar">
<strong id="v1-journey-title">第一代 TPU 的两条输入通路</strong>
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
<figure class="diagram" id="v1-journey-full" title="第一代 TPU 的两条输入通路"><img src="assets/papers/v1-journey.svg" width="480" height="432" alt="跟着两种颜色汇到矩阵单元。输出先到累加器，再经过激活单元回到统一缓冲。单独画的权重存储不是现代 TPU 的 HBM 示意。" /></figure>
<p><strong>左边送激活，右边送权重</strong>跟着两种颜色汇到矩阵单元。输出先到累加器，再经过激活单元回到统一缓冲。单独画的权重存储不是现代 TPU 的 HBM 示意。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="v1-journey-1" title="1 / 4　主机把输入放进来"><img src="assets/papers/v1-journey-1.svg" width="480" height="432" alt="主机通过设备通路把输入送入片上的统一缓冲区 UB。它有 24 MiB，也能保存中间结果。这个输入还不是权重。" /></figure>
<p><strong>主机把输入放进来</strong>主机通过设备通路把输入送入片上的统一缓冲区 UB。它有 24 MiB，也能保存中间结果。这个输入还不是权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="v1-journey-2" title="2 / 4　另一路准备权重"><img src="assets/papers/v1-journey-2.svg" width="480" height="432" alt="权重从片外的 8 GiB 权重存储进入片上先进先出队列。队列能容四片权重；能先发起请求，不表示数据已经就位。" /></figure>
<p><strong>另一路准备权重</strong>权重从片外的 8 GiB 权重存储进入片上先进先出队列。队列能容四片权重；能先发起请求，不表示数据已经就位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="v1-journey-3" title="3 / 4　两路都到，开始乘加"><img src="assets/papers/v1-journey-3.svg" width="480" height="432" alt="256 × 256 的乘加阵列使用权重片和激活。8 位整数相乘，乘积进入 32 位累加器。任一路没准备好，阵列都可能等。" /></figure>
<p><strong>两路都到，开始乘加</strong>256 × 256 的乘加阵列使用权重片和激活。8 位整数相乘，乘积进入 32 位累加器。任一路没准备好，阵列都可能等。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="v1-journey-4" title="4 / 4　非线性结果回到 UB"><img src="assets/papers/v1-journey-4.svg" width="480" height="432" alt="累加器交给激活单元，处理后的结果送回 UB。下一层可以从那里继续读，不必每一层都先交还主机。" /></figure>
<p><strong>非线性结果回到 UB</strong>累加器交给激活单元，处理后的结果送回 UB。下一层可以从那里继续读，不必每一层都先交还主机。</p>
</div>
</div>
</form>

论文把一次矩阵操作写成 B × 256 的输入乘 256 × 256 的固定权重，输出 B × 256。只要重用这一片权重，B 行可以接着往里送。下一片权重和下一批输入能否提前准备好，往往比“有没有乘法器”更值得问。

<details>
<summary>沿着原文图 1、图 4 核对容量和版本</summary>

第一代阵列有 $256^2=65{,}536$ 个 8 位整数乘加位置。每片 8 位权重正好 65,536 字节，即 64 KiB。论文 §2 区分矩阵单元自身的两片权重缓冲和前面四片深的权重 FIFO。4 MiB 累加区对应 $4096\times256\times4$ 字节；24 MiB 的 UB 加上它，才是摘要说的 28 MiB。不是 28 MiB 都能任意拿来放权重。

第一代这幅图没有在教现代 TPU 的 CUDA 式编程。Google Cloud 的新文档则把 v5p 等代的 128 × 128、v6e 和 TPU7x 的 256 × 256 阵列分开说明，列出 BF16 输入、FP32 累加等路径。即使两代都写 256 × 256，也不能把早期整数峰值、后来的浮点吞吐和课堂第 14 页的 v5p 单元数量拼成一块芯片的规格。

</details>

## 10. 四个乘加位置，怎样让同一份输入走过两列？

把[笔记里的第一对特征](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=tile-sum)拿来做一场缩小实验。两行输入先取 (1, 2) 与 (3, 4)，叫甲和乙。把权重预先放进四个运算格，第一排是 2、−1，第二排是 1、3。左列算第一个输出，右列算第二个。

每过一拍，输入往**右**传一格，已经得到的部分和往**下**传一格。第二个特征故意晚一拍到。先猜：如果 1 和 2 一齐到最左列，下面的格子拿得到上面算出的 2 吗？

<form class="rag-reel" id="pulse-array" tabindex="-1" aria-labelledby="pulse-array-title">
<div class="rag-toolbar">
<strong id="pulse-array-title">跟一拍，算一拍：4、5、10、9 怎样依次出来？</strong>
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
<figure class="diagram" id="pulse-array-full" title="跟一拍，算一拍：4、5、10、9 怎样依次出来？"><img src="assets/papers/pulse-array.svg" width="480" height="432" alt="深色数字是格子里不动的权重。甲为绿色，乙为紫色。全图以甲为例看传递方向。播放时，每格算当前这一拍，箭头指向下一拍的接收者。这里只算前两个特征。" /></figure>
<p><strong>固定权重，移动输入和部分和</strong>深色数字是格子里不动的权重。甲为绿色，乙为紫色。全图以甲为例看传递方向。播放时，每格算当前这一拍，箭头指向下一拍的接收者。这里只算前两个特征。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pulse-array-1" title="1 / 5　先摆权重，留出错位"><img src="assets/papers/pulse-array-1.svg" width="480" height="432" alt="左上格先等甲的 1，左下格要晚一拍才接甲的 2。乙整行再落后一拍，这样同一列的贡献才能在下方碰头。" /></figure>
<p><strong>先摆权重，留出错位</strong>左上格先等甲的 1，左下格要晚一拍才接甲的 2。乙整行再落后一拍，这样同一列的贡献才能在下方碰头。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pulse-array-2" title="2 / 5　第 1 拍，先算左上"><img src="assets/papers/pulse-array-2.svg" width="480" height="432" alt="甲的 1 乘 2 得 2。下一拍，输入 1 向右走，部分和 2 向下走。下面还没有完整答案。" /></figure>
<p><strong>第 1 拍，先算左上</strong>甲的 1 乘 2 得 2。下一拍，输入 1 向右走，部分和 2 向下走。下面还没有完整答案。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pulse-array-3" title="3 / 5　第 2 拍，第一个输出到达"><img src="assets/papers/pulse-array-3.svg" width="480" height="432" alt="左下算 2 加 2 乘 1，得到甲的 4。右上用甲的 1 得负 1，左上已接乙的 3 得 6。" /></figure>
<p><strong>第 2 拍，第一个输出到达</strong>左下算 2 加 2 乘 1，得到甲的 4。右上用甲的 1 得负 1，左上已接乙的 3 得 6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pulse-array-4" title="4 / 5　第 3 拍，两行同时交一格"><img src="assets/papers/pulse-array-4.svg" width="480" height="432" alt="右下算负 1 加 2 乘 3，得到甲的 5。左下算 6 加 4 乘 1，得到乙的 10。右上同时做出乙的负 3。" /></figure>
<p><strong>第 3 拍，两行同时交一格</strong>右下算负 1 加 2 乘 3，得到甲的 5。左下算 6 加 4 乘 1，得到乙的 10。右上同时做出乙的负 3。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="pulse-array-5" title="5 / 5　第 4 拍，排空最后一格"><img src="assets/papers/pulse-array-5.svg" width="480" height="432" alt="右下收到负 3 和乙的 4，结果是负 3 加 4 乘 3，等于 9。两行分别是 4、5 与 10、9，和按行点积一致。" /></figure>
<p><strong>第 4 拍，排空最后一格</strong>右下收到负 3 和乙的 4，结果是负 3 加 4 乘 3，等于 9。两行分别是 4、5 与 10、9，和按行点积一致。</p>
</div>
</div>
</form>

**错位是为了对齐。** 同一行的两个输入若在最左列同时抵达，下面的 2 已经开始算了，上面的部分和却要再过一拍才到。这里需要的是来自同一行、同一输出列的东西在同一时刻相遇。输入向右复用，部分和向下接力，这种有节奏的邻格传递叫**脉动阵列**。

<details>
<summary>为什么四拍做了八次乘加，却只有一半位置有用？</summary>

不计预装权重，四拍各有 1、3、3、1 个有效格，共 8 次乘加。四个位置跑四拍，满打满算能容 16 次。第一拍还在填，最后一拍在排空。如果继续喂入更多行，前后两个空档可以摊薄。在这个固定两列、两项内积、权重不换的玩具模型里，$B$ 行共 $B+2$ 拍，有效比例为 $4B/[4(B+2)]$。代入 2 是 1/2，代入 6 是 3/4。它不是某代 TPU 指令的精确时序。

把后两个特征也算进去，按笔记的 X 和 W，甲还要加 (5, 3)，乙还要加 (0, 2)，完整四格才是 (9, 8)、(10, 11)。这里的四拍不能代替整层 32 项内积。

</details>

## 11. 为什么论文屋顶线的横轴只给权重记账？

Jouppi 等 §4 给第一代 TPU 画屋顶线时，做了两个特定改动：纵轴数**整数操作**，横轴按**从权重存储取来的每字节**能做多少操作计。不是所有输入输出的字节总和，更不是笔记里假设的 HBM 浮点口径。图 5 把转折点标在约 1,350 操作/权重字节。

假定取一次 64 KiB 的权重片不再换，配给 B 行输入。每行恰好做 65,536 次乘加。乘和加各记一次，每一行就能给这份权重贡献每字节两次整数操作。**只看这笔账，要多少行才到图上的转折点？**

<form class="rag-reel" id="weight-intensity" tabindex="-1" aria-labelledby="weight-intensity-title">
<div class="rag-toolbar">
<strong id="weight-intensity-title">权重只读一片，让输入多走几行</strong>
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
<figure class="diagram" id="weight-intensity-full" title="权重只读一片，让输入多走几行"><img src="assets/papers/weight-intensity.svg" width="480" height="432" alt="固定一片 64 KiB 权重。绿条按每个权重字节换回的整数操作数画，竖线是论文图 5 的近似转折点。没有把送进来的激活算成免费。" /></figure>
<p><strong>权重片没变，换的是复用次数</strong>固定一片 64 KiB 权重。绿条按每个权重字节换回的整数操作数画，竖线是论文图 5 的近似转折点。没有把送进来的激活算成免费。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="weight-intensity-1" title="1 / 4　先送 32 行"><img src="assets/papers/weight-intensity-1.svg" width="480" height="432" alt="这一片权重给 32 行使用，一字节对应 64 次整数操作。离 1,350 还有很远。" /></figure>
<p><strong>先送 32 行</strong>这一片权重给 32 行使用，一字节对应 64 次整数操作。离 1,350 还有很远。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="weight-intensity-2" title="2 / 4　同一片连用 256 行"><img src="assets/papers/weight-intensity-2.svg" width="480" height="432" alt="每字节能换回 512 次操作。只数权重，这时仍然在转折点左侧。增加行数没有改变这片权重的大小。" /></figure>
<p><strong>同一片连用 256 行</strong>每字节能换回 512 次操作。只数权重，这时仍然在转折点左侧。增加行数没有改变这片权重的大小。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="weight-intensity-3" title="3 / 4　如果能用到 675 行"><img src="assets/papers/weight-intensity-3.svg" width="480" height="432" alt="两倍行数刚好是 1,350。触到的是这个分母下的门槛，不保证阵列每一拍都装满，也没算延迟要求。" /></figure>
<p><strong>如果能用到 675 行</strong>两倍行数刚好是 1,350。触到的是这个分母下的门槛，不保证阵列每一拍都装满，也没算延迟要求。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="weight-intensity-4" title="4 / 4　把这片权重取了两次"><img src="assets/papers/weight-intensity-4.svg" width="480" height="432" alt="仍处理 675 行，却从片外把相同权重重新取了一遍。分母翻倍，每字节变成 675 次操作，又退回斜坡。" /></figure>
<p><strong>把这片权重取了两次</strong>仍处理 675 行，却从片外把相同权重重新取了一遍。分母翻倍，每字节变成 675 次操作，又退回斜坡。</p>
</div>
</div>
</form>

**编者推演。** 675 是这道理想题的答案，不是论文推荐的批大小。行可能来自多种复用，真实服务也不能为凑齐这么多请求就无限延后交付。如果重新把激活与写回也计入分母，想比较的带宽和屋顶必须一起换。回看[笔记的两只秒表](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=time-floor)。

## 12. 在屋顶右侧，怎么还会比另一项慢六倍？

第 6 页图 5 最值得读的是两个卷积应用。CNN0 达到 86.0 TOPS，CNN1 只有 14.1 TOPS。两者运算强度都很高。要是只看屋顶线，发现“算力是更低的那条上界”就停笔，恰好错过了这张图最有用的地方。

把第 7 页表 3 的 CNN1 那一列读成时间条。第一遍，找阵列什么时候在做矩阵运算。第二遍，只在亮着的那段里看，有多少乘加位置真的装着有用的权重。

<form class="rag-reel" id="counter-gap" tabindex="-1" aria-labelledby="counter-gap-title">
<div class="rag-toolbar">
<strong id="counter-gap-title">一根条能不能把表 3 的九行都加进去？</strong>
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
<figure class="diagram" id="counter-gap-full" title="一根条能不能把表 3 的九行都加进去？"><img src="assets/papers/counter-gap.svg" width="480" height="432" alt="上条是对总周期的划分。第二条把活动部分拆成有用与未用的乘加份额。下方的生产吞吐是另一种测量，不是把上条乘上峰值。" /></figure>
<p><strong>外层数周期，内层看有用位置</strong>上条是对总周期的划分。第二条把活动部分拆成有用与未用的乘加份额。下方的生产吞吐是另一种测量，不是把上条乘上峰值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="counter-gap-1" title="1 / 4　先把矩阵活动的部分划出来"><img src="assets/papers/counter-gap-1.svg" width="480" height="432" alt="CNN1 有 46.2% 的周期在做矩阵运算。其余 53.8% 还没解释，不能说它们全在等显存。" /></figure>
<p><strong>先把矩阵活动的部分划出来</strong>CNN1 有 46.2% 的周期在做矩阵运算。其余 53.8% 还没解释，不能说它们全在等显存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="counter-gap-2" title="2 / 4　把外层时间补齐"><img src="assets/papers/counter-gap-2.svg" width="480" height="432" alt="等待权重 28.1%，移入权重 7.0%，非矩阵 18.7%。连同活动的 46.2%，这四项合计 100%。" /></figure>
<p><strong>把外层时间补齐</strong>等待权重 28.1%，移入权重 7.0%，非矩阵 18.7%。连同活动的 46.2%，这四项合计 100%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="counter-gap-3" title="3 / 4　只在亮着的部分再切一刀"><img src="assets/papers/counter-gap-3.svg" width="480" height="432" alt="表中有用乘加占总峰值口径的 22.5%，未用为 23.7%。合起来才是 46.2%。不是再给总时间加两段。" /></figure>
<p><strong>只在亮着的部分再切一刀</strong>表中有用乘加占总峰值口径的 22.5%，未用为 23.7%。合起来才是 46.2%。不是再给总时间加两段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="counter-gap-4" title="4 / 4　对照最后一行的生产吞吐"><img src="assets/papers/counter-gap-4.svg" width="480" height="432" alt="CNN0 是 86.0 TOPS，CNN1 是 14.1 TOPS。计数器指出空档和没用满的格子，但 92 乘 22.5% 并不是表中生产吞吐。" /></figure>
<p><strong>对照最后一行的生产吞吐</strong>CNN0 是 86.0 TOPS，CNN1 是 14.1 TOPS。计数器指出空档和没用满的格子，但 92 乘 22.5% 并不是表中生产吞吐。</p>
</div>
</div>
</form>

浅的特征维度让阵列装不满，这是作者给的一个解释。全网总体强度虽高，里面个别全连接层取权重的压力却很大；§4 提到其中四层的强度只有 32。**整网平均值会把阶段之间的差别抹掉。** 这一点也适用于 GPU：看整层强度之前，先问慢在了哪个阶段。

<details>
<summary>原文说“约 35%”，表里怎么只有 28.1%？能不能把 RAW 等待再加进去？</summary>

§4 的文字把权重到位这件事合起来说。表 3 第 4、5 行分别是等待和移入，28.1% + 7.0% = 35.1%。表注明确只让第 1、4、5、6 行合为 100%。第 2、3 行在活动部分里再分，22.5 ÷ 46.2 约为 48.7%，即活动时也只有约一半乘加位置有用。

第 7、8 行是可能的停顿原因，包括先写后读依赖和输入数据等待，并非可独立相加的时间段。运行有重叠，作者没有用它们精确解释剩余时间。最后一行来自生产代码的吞吐，前几行来自性能计数器，表下说明两者并不完全一致，且不含主机开销。故 92 × 22.5% = 20.7 TOPS 与 14.1 不同，不能据此去修改原表。

</details>

## 把一条结论换个条件再试

<details>
<summary>甲、乙两组都改成逆序读原来各自的 32 个字，错位一定消失吗？</summary>

不会。反转 lane 到地址的对应，若地址集合不变，覆盖的段也不变。错位后单组还是五段；互换次序改不了第一个地址的位置。回看[请求单的交集](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=sector-overlap)。

</details>

<details>
<summary>全局加载已经合并，为什么看上去一样的矩阵乘仍可能差很多？</summary>

先查同一整行是否被不同组重复取；再查写入共享片的方向是否把不同字挤到同一个 bank；还要核对边缘块和末轮。表 2 和表 3 刻意改变了不同环节，不能从有效带宽的一个数字反推唯一原因。

</details>

<details>
<summary>想把两个方向的 MXFP8 合成一份，直接转置缩放表行不行？</summary>

不够。原分组包含的是一行的 32 个数，新分组包含的是一列的 32 个数。每组的最大值可能来自不同成员，连需要的比例都不一定相同；即使先前的比例能挪到新位置，也恢复不了已舍掉的信息。

</details>

<details>
<summary>同样一片权重再用一倍行数，服务吞吐一定也翻倍吗？</summary>

不一定。每个权重字节能换来的操作数有机会翻倍，但可能已经碰到计算屋顶，也可能卡在别的搬运、依赖或交付时限。第 12 节的两项卷积就是只看强度不够的例子。

</details>

## 来源、版本与阅读范围

以下是本讲的编者选读，不是把课上提及的每篇材料改列为必读。图与算例均为本站重绘或独立推演；特别注明的 V100、A100 和第一代 TPU 数字来自各自原文，不能跨设备横比。没有把这些文档版本当作课堂运行环境。

### CUDA 与矩阵乘法

- NVIDIA，[CUDA Programming Guide 13.5 · Programming Model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html#gpu-hardware-model)，§1.2.2 的硬件模型、§1.2.2.1–2（图 3–7，含集群和 SIMT）、§1.2.3.3 的片上存储与缓存。核对块独立性、同 SM 驻留和共享区作用域。
- NVIDIA，[Writing SIMT Kernels](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html#thread-hierarchy)，同一 13.5 版，§2.3.1–2 编号与同步、§2.3.3.2–4 和 §2.3.3.8 的共享区、寄存器、local 与集群说明、[§2.3.4.2.1–2](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html#shared-memory-bank-conflicts) 转置和 bank，图 17–18；§2.3.7 启动与资源上限。选读机制和索引，未将整章代码译入。
- NVIDIA，[CUDA C++ Best Practices Guide 13.5](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)，§9.2.2–3 的带宽定义；[§10.2.1](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#coalesced-access-to-global-memory) 图 3–7；[§10.2.3.1–3](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#shared-memory-and-memory-banks) 图 11–12、表 2–3；[§11.1–11.1.1](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#occupancy) 的 37 寄存器例；§§13.1–13.2 分歧与谓词。在线入口可能更新，本文的版本号指实际阅读的快照。
- NVIDIA，[Matrix Multiplication Background User’s Guide](https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html#tile-quant)，页面标注 2023-02-01，§§2.1–2.3、§§3.1–3.2，表 1、图 6–8 所附实验条件。本文对照的是正文与图注，重新画了不同的计数图。

### 低精度格式

- Eduardo Alvarez、Omri Almog、Eric Chung、Simon Layton、Dusan Stosic、Ronny Krashinsky、Kyle Aubrey，NVIDIA，2025-06-24，[Introducing NVFP4 for Efficient and Accurate Low-Precision Inference](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/)。读表 1、*What is NVFP4?*、缩放精度和微块压缩两节。以正文定义为准，不把厂商推理结果当训练结论。
- NVIDIA Transformer Engine，固定提交 `e50b4f7`：[MXFP8](https://github.com/NVIDIA/TransformerEngine/blob/e50b4f7448c693ae035034ca144f4168144d2f9b/docs/features/low_precision_training/mxfp8/mxfp8.rst) 的 *Data Format*、*Handling transposes*；[NVFP4](https://github.com/NVIDIA/TransformerEngine/blob/e50b4f7448c693ae035034ca144f4168144d2f9b/docs/features/low_precision_training/nvfp4/nvfp4.rst) 的 *Data Format*、二维权重缩放及 *Stochastic Rounding*。这是该库配方的说明，不是所有实现通用的训练规范。

### TPU 与性能计数

- Norman P. Jouppi、Cliff Young、Nishant Patil、David Patterson 等，Google，2017，[In-Datacenter Performance Analysis of a Tensor Processing Unit](https://arxiv.org/pdf/1704.04760v1)，固定 arXiv:1704.04760v1。读摘要、§2 第 2–4 页的架构、指令和阵列数据流，图 1、4；§4 第 5–7 页的屋顶线、图 5、表 3 及表注。聚焦当时的数据中心推理，不是新一代训练设备评测。未据论文分发权限推定全文翻译授权。
- Google Cloud，[TPU architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm#chips)，页面标注更新于 2026-12-17。读 *How a TPU works* 和 *TPU chip*。第 9 节引文仅将 *TPU chip* 开头两句从英语译为中文，保留 TensorCore 名称；其余为独立导读。该页除另注内容外采用 [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)，代码许可另计，未转载图片或示例代码。
- Jacob Austin、Sholto Douglas、Roy Frostig 等，Google DeepMind，[How To Scale Your Model · Part 2: How to Think About TPUs](https://jax-ml.github.io/scaling-book/tpus/)，页首署 2025-02-04，在线内容会更新。读 *What Is a TPU?* 的部件、数据路径与流水说明、附录 A 的标量单元及[附录 B](https://jax-ml.github.io/scaling-book/tpus/#appendix-b-how-does-a-systolic-array-work)的阵列方向与填充过程。四拍图是另造的小阵列，不是书中的动图或硬件实拍。
