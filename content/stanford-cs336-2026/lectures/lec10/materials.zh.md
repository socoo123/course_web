---
title: PagedAttention：指定核心章节完整中译与读图注
source: Efficient Memory Management for Large Language Model Serving with PagedAttention；§3/3.1、§§4.1–4.5、§§6.1–6.3、§§7.1–7.2
source_version: arXiv 2309.06180v1，2023-09-12
license: CC BY 4.0授权范围内的选定核心章节完整翻译；全部作者、原链接、修改说明与第三方边界见页底。
status: 选定章节完整中译，含相关图注、脚注和表 1。编者示例与原测量分列；非整篇全译，未复现实验。
---

# PagedAttention：把 KV 状态的逻辑顺序与物理位置分开

显存只够再放**一个块**。两份回答已经共用一段六个词的提示，现在一份要接“东”，一份要接“西”。一块装四格。你会让谁先写？如果先写错地方，就算马上把内容复制一遍，另一份回答也已经被改了。

可以先动手试[共享尾块的两次写入](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=cow)，再追问[谁退出时可以把哪一块还回去](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=refs)。最重要的区分是：**一个词在句子里排第几，和它的键值放在显存哪一块，是两件事。**

下文保留 Kwon 等人论文第 1 版的选定章节完整译文，节号沿用原文。译文里的“我们”是论文作者。“编者图解”、折叠解题和编者注是另外加的读法与算例，不是作者的实验。课堂引用了论文，必读与选读范围由本站编者安排。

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

## §3 大语言模型服务中的内存挑战

虽然细粒度批处理减少了计算浪费，使请求能以更灵活的方式组成批次，但可以同时组成批次的请求数量仍受 GPU 显存容量限制，尤其受用于保存 KV cache 的空间限制。换言之，服务系统的吞吐受到内存约束。要突破这一约束，内存管理必须解决以下挑战。

**庞大的 KV cache。** KV cache 的大小随着请求数量迅速增长。例如，对130亿参数的 OPT 模型，一个 token 的 KV cache 需要800 KB，其计算为：2（key与value向量）×5120（隐藏状态大小）×40（层数）×2（FP16字节数）。由于 OPT 能生成最长2048 token 的序列，一个请求的 KV cache 最多可占1.6 GB。同期 GPU 的显存容量为数十 GB；即便把所有可用显存都分给 KV cache，也只能容纳几十个请求。内存管理效率低下还会进一步减小 batch size，见原图2。此外，按当时的发展趋势，GPU 计算速度的增长快于内存容量的增长。例如，从 NVIDIA A100 到 H100，FLOPS 增加超过2倍，但最大显存容量仍为80 GB。因此，我们认为内存会成为越来越显著的瓶颈。

**复杂的解码算法。** LLM 服务提供多种解码算法供用户选择，不同算法对内存管理复杂度有不同影响。例如，用户可能希望从一个输入 prompt 得到多个随机样本；这在程序建议中很常见。prompt 部分的 KV cache 在我们的实验（§6.3）中占总 KV cache 内存的12%，可以共享以减少内存用量。另一方面，自回归生成阶段的 KV cache 应保持不共享，因为各样本结果不同，并且依赖上下文与位置。KV cache 可共享的程度取决于所用解码算法。在 beam search 等更复杂算法中，不同 beam 可以共享更大部分的 KV cache，内存节省最高达55%（见§6.3），并且共享模式会随解码过程演化。

**对未知输入和输出长度的调度。** LLM 服务请求的输入、输出长度各不相同，内存管理系统因而必须适应各种 prompt 长度。而且，当请求的输出在解码过程中变长时，其 KV cache 所需的内存也随之增长，可能耗尽接纳新请求或继续现有生成所需的可用内存。系统必须做出调度决定，例如删除某些请求的 KV cache，或者把它们换出 GPU 显存。

> **编者注：容量与带宽是不同约束。** 本节讨论可容纳请求数时，重点是显存容量；单请求 decode 读权重/读KV慢，还涉及带宽。论文“当时的GPU”判断不应改写成2026年全部硬件的现状。上面的乘积精确为819,200 bytes，即800 KiB；2048 token 为1.5625 GiB。原文采用约800 KB/1.6 GB的写法，本译文保留原数字并在此澄清单位。

**编者图解 · 一个位置究竟占多大？** 先从上面的 OPT-13B 算一笔裸载荷，再去看表 1。不要先把整张卡的容量都交给缓存。

<form class="rag-reel" id="payload" tabindex="-1" aria-labelledby="payload-title">
<div class="rag-toolbar">
<strong id="payload-title">从一对向量乘到一条序列</strong>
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
<figure class="diagram" id="payload-full" title="从一对向量乘到一条序列"><img src="assets/papers/payload.svg" width="480" height="400" alt="沿横向把键和值配对，再沿纵向数层。最后才乘序列长度。方框示意份数，字节用二进制单位重算。" /></figure>
<p><strong>一个位置不止一行数</strong>沿横向把键和值配对，再沿纵向数层。最后才乘序列长度。方框示意份数，字节用二进制单位重算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="payload-1" title="1 / 3　先在一层把两份都算上"><img src="assets/papers/payload-1.svg" width="480" height="400" alt="一层的键有 5,120 个数，值也有 5,120 个。每个数 2 字节，每份 10 KiB，两份共 20 KiB。" /></figure>
<p><strong>先在一层把两份都算上</strong>一层的键有 5,120 个数，值也有 5,120 个。每个数 2 字节，每份 10 KiB，两份共 20 KiB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="payload-2" title="2 / 3　再给四十层留位"><img src="assets/papers/payload-2.svg" width="480" height="400" alt="每层都有这对记录。40 份 20 KiB 就是 800 KiB。这还只对应序列里的一个位置。" /></figure>
<p><strong>再给四十层留位</strong>每层都有这对记录。40 份 20 KiB 就是 800 KiB。这还只对应序列里的一个位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="payload-3" title="3 / 3　把序列延伸到上限"><img src="assets/papers/payload-3.svg" width="480" height="400" alt="同样大小的状态重复 2,048 次，正好是 1,600 MiB，也就是 1.5625 GiB。短回答没有理由一到就独占这么大一片。" /></figure>
<p><strong>把序列延伸到上限</strong>同样大小的状态重复 2,048 次，正好是 1,600 MiB，也就是 1.5625 GiB。短回答没有理由一到就独占这么大一片。</p>
</div>
</div>
</form>

### §3.1 现有系统的内存管理

由于当时深度学习框架中的大多数算子要求张量存放于连续内存，已有 LLM 服务系统也把一个请求各位置的 KV cache 存成连续张量。LLM 的输出长度不可预测，因此它们按请求可能达到的最大序列长度静态分配一整块内存，而不考虑实际输入长度或最终输出长度。

原图3展示了两个请求：请求A可能达到的最大序列长度为2048，请求B为512。这种预分配连续大块的方案有三种主要浪费来源：为未来 token 预留的槽位；按可能达到的最大序列长度过量分配造成的内部碎片；以及 buddy allocator 等内存分配器产生的外部碎片。外部碎片永远不会用来存储生成的 token，这在服务请求之前便已知道。内部碎片也不会被使用，但只有在请求采样结束后才能确定。两者都是纯粹的内存浪费。预留内存虽然最终会被使用，却在请求的整个生命周期中一直被占住；尤其当预留空间很大时，它会挤占本可用于处理其他请求的空间。原图2展示了我们实验中的平均浪费比例：以前系统的实际有效内存利用率可能低至20.4%。

尽管内存压缩整理（compaction）曾被提出作为碎片问题的潜在解法，但 KV cache 规模很大，在性能敏感的 LLM 服务系统中执行整理并不现实。即使做了整理，已有内存管理系统为每个请求预分配的大块空间，仍然妨碍利用解码算法特有的内存共享机会。

**原图3图注译文**：现有系统中的 KV cache 内存管理。存在预留、内部碎片和外部碎片三种内存浪费，妨碍其他请求装入内存。每个内存槽中的 token 表示它的 KV cache。注意：同一个 token 处于不同位置时，KV cache 也可能不同。

**编者图解 · 十格没写，四格的新请求却排不进去。** 假设总共 16 格，A 和 B 各获连续 6 格，各写了 3 格。剩下两段各 2 格。你现在能判断哪几格属于内部碎片吗？

<form class="rag-reel" id="holes" tabindex="-1" aria-labelledby="holes-title">
<div class="rag-toolbar">
<strong id="holes-title">预留、内部碎片、外部碎片</strong>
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
<figure class="diagram" id="holes-full" title="预留、内部碎片、外部碎片"><img src="assets/papers/holes.svg" width="480" height="400" alt="上下是同一片 16 格空间的两个时刻。A 最终用 4 格，B 最终用 5 格。只在知道终点以后，才能把当初留给它们的空位分成两类。" /></figure>
<p><strong>从结束那一刻回头看</strong>上下是同一片 16 格空间的两个时刻。A 最终用 4 格，B 最终用 5 格。只在知道终点以后，才能把当初留给它们的空位分成两类。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="holes-1" title="1 / 4　先把两片圈给已有请求"><img src="assets/papers/holes-1.svg" width="480" height="400" alt="A、B 各写 3 格，各自后面还有 3 格没用，却已经不许别人进来。此刻不知道其中几格最终会写到。" /></figure>
<p><strong>先把两片圈给已有请求</strong>A、B 各写 3 格，各自后面还有 3 格没用，却已经不许别人进来。此刻不知道其中几格最终会写到。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="holes-2" title="2 / 4　新来的 C 要四格连在一起"><img src="assets/papers/holes-2.svg" width="480" height="400" alt="没归属的格子只有中间 2 格和末尾 2 格。合计够，最长连续段只有 2，不能交给要连续 4 格的 C。" /></figure>
<p><strong>新来的 C 要四格连在一起</strong>没归属的格子只有中间 2 格和末尾 2 格。合计够，最长连续段只有 2，不能交给要连续 4 格的 C。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="holes-3" title="3 / 4　等 A、B 确定结束位置"><img src="assets/papers/holes-3.svg" width="480" height="400" alt="A 又用 1 格，B 又用 2 格。这 3 格是当初的有效预留。两段内部还各剩 2 格、1 格，合计 3 格始终没有用。图示为归还前的快照。" /></figure>
<p><strong>等 A、B 确定结束位置</strong>A 又用 1 格，B 又用 2 格。这 3 格是当初的有效预留。两段内部还各剩 2 格、1 格，合计 3 格始终没有用。图示为归还前的快照。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="holes-4" title="4 / 4　换成每块两格的规则"><img src="assets/papers/holes-4.svg" width="480" height="400" alt="只改变 C 对地址的要求。让它的前两格进中间，后两格进末尾，靠块表串起来。不必把 A 和 B 整段搬走。" /></figure>
<p><strong>换成每块两格的规则</strong>只改变 C 对地址的要求。让它的前两格进中间，后两格进末尾，靠块表串起来。不必把 A 和 B 整段搬走。</p>
</div>
</div>
</form>

<details>
<summary>什么时候刚才的四格也救不了 C？</summary>

这是同一个到达时刻的反事实比较，不是把运行中的旧分配器原地换掉。如果块固定为四格，两段两格的洞并不是两块空闲的四格页。分页要求在切池时就把物理块的大小和边界定好，它不会把任意零头合成一个块。

</details>

## §4.1 PagedAttention

为解决§3中的内存挑战，我们提出 PagedAttention：一种受到操作系统经典分页思想启发的注意力算法。与传统注意力算法不同，PagedAttention 允许把逻辑上连续的 key 和 value 存在物理上不连续的内存空间。具体地，PagedAttention 将每个序列的 KV cache 分为 KV blocks；每个块包含固定数量 token 的 key 和 value 向量，这个数量称为 KV block size，记为 $B$。

**原脚注1译文**：在 Transformer 中，每个 token 都有跨层、跨层内注意力头的一组 key/value 向量。可以把所有 key/value 向量放在一个 KV block 中统一管理；也可以让不同头、不同层的 key/value 各有独立块，并用不同块表管理。两种设计没有性能差异，我们为便于实现选择第二种。

**编者图解 · 两块各做一次 softmax 再加，行吗？** 假设每块只有一个有效位置。打分后得到的指数份数为 1 和 3，位置里带回的值是 0 和 4。先猜最后读到 3 还是 4。

<form class="rag-reel" id="normalizer" tabindex="-1" aria-labelledby="normalizer-title">
<div class="rag-toolbar">
<strong id="normalizer-title">能分块拿值，不能分块各发一整份权重</strong>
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
<figure class="diagram" id="normalizer-full" title="能分块拿值，不能分块各发一整份权重"><img src="assets/papers/normalizer.svg" width="480" height="400" alt="左块带回 0，右块带回 4。下方每格代表四分之一，右块拿三格。播放到最后，看看两块分别归一化会给出多少总权重。" /></figure>
<p><strong>两个地址，一个分母</strong>左块带回 0，右块带回 4。下方每格代表四分之一，右块拿三格。播放到最后，看看两块分别归一化会给出多少总权重。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="normalizer-1" title="1 / 4　只收到第一块"><img src="assets/papers/normalizer-1.svg" width="480" height="400" alt="先记分母贡献 1，加权值贡献 1 乘 0，等于 0。还有另一块没读，不能把当前份额当成最终权重。" /></figure>
<p><strong>只收到第一块</strong>先记分母贡献 1，加权值贡献 1 乘 0，等于 0。还有另一块没读，不能把当前份额当成最终权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="normalizer-2" title="2 / 4　第二块的贡献也来了"><img src="assets/papers/normalizer-2.svg" width="480" height="400" alt="右块再给分母 3，给分子 3 乘 4，等于 12。合起来共有 4 份，带回的加权总数是 12。" /></figure>
<p><strong>第二块的贡献也来了</strong>右块再给分母 3，给分子 3 乘 4，等于 12。合起来共有 4 份，带回的加权总数是 12。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="normalizer-3" title="3 / 4　只除一次"><img src="assets/papers/normalizer-3.svg" width="480" height="400" alt="12 除以 4 得到 3。两块各自的权重分别为四分之一和四分之三。尾块没填的格子连分母都不能进。" /></figure>
<p><strong>只除一次</strong>12 除以 4 得到 3。两块各自的权重分别为四分之一和四分之三。尾块没填的格子连分母都不能进。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="normalizer-4" title="4 / 4　反过来，每块各除一次"><img src="assets/papers/normalizer-4.svg" width="480" height="400" alt="两个块各有一个位置，各自得一整份，权重之和成了 2。把各块输出直接相加得到 4。这不是同一个注意力。" /></figure>
<p><strong>反过来，每块各除一次</strong>两个块各有一个位置，各自得一整份，权重之和成了 2。把各块输出直接相加得到 4。这不是同一个注意力。</p>
</div>
</div>
</form>

把上例的两个位置**并进同一块**，分数仍为 0 和 ln 3。应该先取指数再相加，得到 1 加 3 等于 4。若照原版式 (4) 的印刷位置，先把两个分数加起来再取指数，分母反而变成 3。仅仅换块大小，不该改变答案。

<details>
<summary>译文 · 分块形式与式 (4)，含编者对分母和遮挡的校读</summary>

记第 $j$ 个 key 块与 value 块分别为：

$$
\begin{aligned}
K_j&=(k_{(j-1)B+1},\ldots,k_{jB}),\\
V_j&=(v_{(j-1)B+1},\ldots,v_{jB}).
\end{aligned}
$$

注意力计算可以改写为分块形式。$A_{ij}$ 是第 $j$ 个 KV 块上注意力权重的行向量：

$$
A_{ij}=(a_{i,(j-1)B+1},\ldots,a_{i,jB}).
$$

> **式(4)校读说明——不静默修正原版。** v1 p.5 的分母印为对各块的 $\exp(q_i^\top K_t\mathbf1/\sqrt d)$ 求和，即把块内求和放进了指数；这一般不等于 softmax 的归一化分母。我们已对照原PDF p.3式(3)，以下用其一致的数学含义重排式(4)：先对每个位置取指数，再把所有有效位置相加。原文引导句也误指“Eq.4”，这里按其意指的常规注意力计算理解。此处为明确标记的编者数学校正，不是声称原版无误。

$$
\begin{aligned}
s_{ij}&=q_i^\top K_j/\sqrt d,\\
Z_i&=\sum_{t=1}^{\lceil i/B\rceil}
       \exp(s_{it})\mathbf1,\\
A_{ij}&=\exp(s_{ij})/Z_i,\\
o_i&=\sum_{j=1}^{\lceil i/B\rceil}V_jA_{ij}^{\top}.
\end{aligned}
$$

这里指数逐元素计算，$\mathbf1$ 用于块内求和；最后一块未填充位置与因果上不可见位置不参与归一化，等价于把对应 score 设为 $-\infty$。以上补全的 mask 说明也是编者注。

</details>

在注意力计算期间，PagedAttention kernel 分别定位并读取各个 KV block。原图5给出一个例子：key/value 分散在三个块中，这三个块在物理内存中并不连续。每次，kernel 将查询 token “forth”的查询向量 $q_i$ 与一个块中的 key 向量 $K_j$ 相乘，例如块0对应 “Four score and seven”，计算注意力权重 $A_{ij}$；之后再将 $A_{ij}$ 与该块中的 value 向量 $V_j$ 相乘，得到最终注意力输出 $o_i$。

总之，PagedAttention 允许 KV block 存在不连续的物理内存里，从而使 vLLM 能进行更灵活的分页内存管理。

**原图5图注译文**：PagedAttention 算法示意，其中注意力的 key/value 向量存储为内存中不连续的块。

## §4.2 KV Cache 管理器

vLLM 内存管理器的核心思想类似于操作系统的虚拟内存。操作系统把内存划分为固定大小的页，并把用户程序的逻辑页映射到物理页。连续的逻辑页可以对应不连续的物理内存页，让用户程序像访问连续内存一样进行访问。而且，物理内存空间无需提前全部预留，操作系统可以按需动态分配物理页。vLLM 使用虚拟内存背后的思想管理 LLM 服务中的 KV cache。在 PagedAttention 的支持下，我们把 KV cache 组织成固定大小的 KV blocks，就像虚拟内存中的页。

一个请求的 KV cache 表示为一系列逻辑 KV blocks；随着新 token 及其 KV cache 生成，这些块从左向右填充。最后一个 KV block 尚未填充的位置预留给未来生成。GPU worker 上的 block engine 分配一片连续的 GPU DRAM，并把它划分成物理 KV blocks。CPU RAM 也这样组织，以支持交换，见§4.5。KV block 管理器还维护每个请求的块表，记录逻辑与物理 KV blocks 的映射。每个块表项记录一个逻辑块对应的物理块，以及已填充位置的数量。分离逻辑和物理 KV blocks，使 vLLM 能动态扩展 KV cache 内存，而不必提前为全部位置预留空间，从而消除现有系统中的大部分内存浪费，见原图2。

**原图6图注译文**：vLLM中的块表地址转换。

> **编者注**：这是在应用层使用块表实现的间接寻址，不是在断言 GPU 每个 token 都触发操作系统缺页异常。物理块池本身可以连续；单个序列所用的块不必彼此相邻。

**编者图解 · 按地址找回第六格。** 下面把块从 0 编号，词的位置从 1 开始报，块内偏移也从 0 开始。四格一块，两行表项分别是“P4，已填 4”和“P9，已填 2”。P 表示物理块。不要把 P4 误解为“第四个词”。

<form class="rag-reel" id="address" tabindex="-1" aria-labelledby="address-title">
<div class="rag-toolbar">
<strong id="address-title">第六格在 P4 后面的哪一块？</strong>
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
<figure class="diagram" id="address-full" title="第六格在 P4 后面的哪一块？"><img src="assets/papers/address.svg" width="480" height="400" alt="上排按句子顺序排，下面的池里只画三个相关的物理块。虚线格没有有效内容。第 6 格在第二个逻辑块，不一定在相邻地址。" /></figure>
<p><strong>按逻辑编号走，不沿物理地址猜</strong>上排按句子顺序排，下面的池里只画三个相关的物理块。虚线格没有有效内容。第 6 格在第二个逻辑块，不一定在相邻地址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="address-1" title="1 / 3　把位置换成块号和偏移"><img src="assets/papers/address-1.svg" width="480" height="400" alt="前四格属于逻辑块 0。第 6 格在逻辑块 1，块内偏移 1，也就是那块的第二格。" /></figure>
<p><strong>把位置换成块号和偏移</strong>前四格属于逻辑块 0。第 6 格在逻辑块 1，块内偏移 1，也就是那块的第二格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="address-2" title="2 / 3　只看第二条表项"><img src="assets/papers/address-2.svg" width="480" height="400" alt="表告诉我们，逻辑块 1 去 P9 找，已经填了 2 格。不要从 P4 直接走到 P5。" /></figure>
<p><strong>只看第二条表项</strong>表告诉我们，逻辑块 1 去 P9 找，已经填了 2 格。不要从 P4 直接走到 P5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="address-3" title="3 / 3　在 P9 找到第二格"><img src="assets/papers/address-3.svg" width="480" height="400" alt="偏移 1 小于已填数 2，可以读。再试第 7 格：偏移 2 不小于 2，虽然内存地址存在，目前却没有这份历史。" /></figure>
<p><strong>在 P9 找到第二格</strong>偏移 1 小于已填数 2，可以读。再试第 7 格：偏移 2 不小于 2，虽然内存地址存在，目前却没有这份历史。</p>
</div>
</div>
</form>

<details>
<summary>自己写一次寻址式；为什么同一个编号在两块卡上不一定存同一组数？</summary>

第 $u$ 个位置从 1 数，块长 $m$。做 $u-1$ 除以 $m$ 的整数除法，商是逻辑块号，余数是偏移。查自己的表拿到物理编号和已填数，再检查偏移小于已填数。表本身也得有这一项。论文式 (4) 的数学下标从 1 开始，原图 6 的块号从 0 开始。

选读 §4.6 的张量并行例中，调度器下发同样的块表，各 worker 却只存自己那部分注意力头的状态。编号相同便于协调，不能据此推断每张卡各存了完整的 KV 副本。

</details>

## §4.3 使用 PagedAttention 与 vLLM 解码

接下来沿原图6的例子，说明 vLLM 在单个输入序列的解码中如何执行 PagedAttention 并管理内存。

1. 与操作系统虚拟内存一样，vLLM 无需一开始就为可能生成的最大序列长度预留内存，只预留容纳 prompt 计算所产生 KV cache 必需的块。在这个例子里，prompt 有7个 token，所以 vLLM 把前两个逻辑块0、1分别映射到物理块7、1。在 prefill 步，vLLM 用常规 self-attention 算法，例如原文引用的 FlashAttention，生成 prompt 的 KV cache 和第一个输出 token。然后，前4个 token 的 KV cache 存入逻辑块0，后3个存入逻辑块1；剩下的1个槽位预留给后续自回归生成。
2. 在第一次自回归解码步，vLLM 对物理块7和1执行 PagedAttention，生成新 token。由于最后一个逻辑块还剩一个槽位，新产生的 KV cache 存在这里，同时更新块表中的已填充数量。
3. 在第二次解码步，最后一个逻辑块已经填满，vLLM 把新产生的 KV cache 存入新逻辑块；为它分配一个新物理块3，并将映射存入块表。

**编者图解 · 沿用原图 6 的编号，自己排一遍。** 这里换成原论文的七格提示。第一个输出记作甲，第二个记作乙。预填刚结束，甲已经在屏幕上。它的 KV 在哪格？

<form class="rag-reel" id="extend" tabindex="-1" aria-labelledby="extend-title">
<div class="rag-toolbar">
<strong id="extend-title">从第七格走到第九格</strong>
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
<figure class="diagram" id="extend-full" title="从第七格走到第九格"><img src="assets/papers/extend.svg" width="480" height="400" alt="逻辑块依次去 P7、P1、P3。物理行按编号排列，不按句子顺序排列。图中每个字代表对应输入的 KV，不是刚抽到的下一词。" /></figure>
<p><strong>新分配之前先看尾块</strong>逻辑块依次去 P7、P1、P3。物理行按编号排列，不按句子顺序排列。图中每个字代表对应输入的 KV，不是刚抽到的下一词。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="extend-1" title="1 / 4　提示进两块"><img src="assets/papers/extend-1.svg" width="480" height="400" alt="前 4 格进 P7，后 3 格进 P1。甲是预填刚选出的输出，还没有自己的 KV，P1 尾部仍空一格。" /></figure>
<p><strong>提示进两块</strong>前 4 格进 P7，后 3 格进 P1。甲是预填刚选出的输出，还没有自己的 KV，P1 尾部仍空一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="extend-2" title="2 / 4　把甲当输入"><img src="assets/papers/extend-2.svg" width="480" height="400" alt="先前的尾块有空间。甲的 KV 写入 P1 的第四格，已填数从 3 变 4。现在得到乙，不必为这次写入申请第三块。" /></figure>
<p><strong>把甲当输入</strong>先前的尾块有空间。甲的 KV 写入 P1 的第四格，已填数从 3 变 4。现在得到乙，不必为这次写入申请第三块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="extend-3" title="3 / 4　为下一次输入做准备"><img src="assets/papers/extend-3.svg" width="480" height="400" alt="要处理乙，原来两块已经满。先领 P3，把新的逻辑块 2 映射过去。表中有这一行时，仍可以是已填 0。" /></figure>
<p><strong>为下一次输入做准备</strong>要处理乙，原来两块已经满。先领 P3，把新的逻辑块 2 映射过去。表中有这一行时，仍可以是已填 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="extend-4" title="4 / 4　让乙占用新块首格"><img src="assets/papers/extend-4.svg" width="480" height="400" alt="乙的 KV 进 P3，已填数变 1。沿表查找仍是 7、1、3，整条已有 9 个有效位置，剩余三格只在尾块。" /></figure>
<p><strong>让乙占用新块首格</strong>乙的 KV 进 P3，已填数变 1。沿表查找仍是 7、1、3，整条已有 9 个有效位置，剩余三格只在尾块。</p>
</div>
</div>
</form>

从全局看，每次解码迭代，vLLM 首先选择一组候选序列组成 batch，详见§4.5，并为新需要的逻辑块分配物理块。然后，把当前迭代的所有输入 token 拼接成一个序列送入 LLM：prompt 阶段请求送入所有 prompt token，generation 阶段请求送入最新的 token。LLM 计算过程中，vLLM 用 PagedAttention kernel 访问以逻辑 KV blocks 形式存储的历史 KV cache，并把新产生的 KV cache 保存到物理 KV blocks。

一个 KV block 存储多个 token，即块大小大于1，可以让 PagedAttention kernel 并行处理更多位置的 KV cache，从而提高硬件利用率、降低延迟。但更大的块也会增加内存碎片；§7.2研究块大小的影响。

随着更多 token 及其 KV cache 生成，vLLM 动态地给逻辑块分配新的物理块。由于所有块从左向右填充，并且只有前面的块都填满才分配新物理块，vLLM 将一个请求的所有这类内存浪费限制在一个块内，因此可以有效利用全部内存，如原图2所示。这样便能让更多请求装入内存组成 batch，提高吞吐。请求生成结束后，其 KV blocks 可以被释放，用于存储其他请求的 KV cache。

原图7展示 vLLM 同时为两个序列管理内存的例子。两个序列的逻辑块映射到 GPU workers 上 block engine 所预留空间中的不同物理块。两个序列各自相邻的逻辑块，在物理 GPU 内存中都不必连续；物理块空间因此可以被两个序列有效利用。

**原图7图注译文**：在 vLLM 中同时存储两个请求的 KV cache。

> **编者注：别把输出 token 与它自己的 KV 写入错位。** prefill 算出 prompt 的 KV，并采样第一个输出；下一次 decode 以这个已采样 token 为输入，写入它的 KV，同时采样再下一个输出。原例的“生成新 token / 新 KV”属于同次迭代，但不表示新采样 token 已被再次前向。

**编者图解 · 结束后，谁能用空出来的块？** 把图 7 的两个请求分别记作黄 A、绿 B。没有共享引用时，释放 A 不要求搬动 B。

<form class="rag-reel" id="return-block" tabindex="-1" aria-labelledby="return-block-title">
<div class="rag-toolbar">
<strong id="return-block-title">回收不等于把邻居挤紧</strong>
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
<figure class="diagram" id="return-block-full" title="回收不等于把邻居挤紧"><img src="assets/papers/return-block.svg" width="480" height="400" alt="A 顺序用 7、1、3，B 顺序用 5、2。下面按物理号排，省略本例无关的行。块内的小格表示已缓存位置。" /></figure>
<p><strong>只找归还的三个编号</strong>A 顺序用 7、1、3，B 顺序用 5、2。下面按物理号排，省略本例无关的行。块内的小格表示已缓存位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="return-block-1" title="1 / 3　两条请求共池"><img src="assets/papers/return-block-1.svg" width="480" height="400" alt="A 有 9 个位置，B 有 6 个。它们在池中穿插，但没有一个块被两条请求同时引用。" /></figure>
<p><strong>两条请求共池</strong>A 有 9 个位置，B 有 6 个。它们在池中穿插，但没有一个块被两条请求同时引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="return-block-2" title="2 / 3　A 结束"><img src="assets/papers/return-block-2.svg" width="480" height="400" alt="撤掉 A 的三条表项。7、1、3 都没有其他引用，可以归还。B 的 5 和 2 没有换地方。" /></figure>
<p><strong>A 结束</strong>撤掉 A 的三条表项。7、1、3 都没有其他引用，可以归还。B 的 5 和 2 没有换地方。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="return-block-3" title="3 / 3　新请求 C 进来"><img src="assets/papers/return-block-3.svg" width="480" height="400" alt="C 有五个位置，取回收的 3、7 两块，按 4 加 1 填入。1 还空着。回收表示可以重用，不要求先把池子排紧。" /></figure>
<p><strong>新请求 C 进来</strong>C 有五个位置，取回收的 3、7 两块，按 4 加 1 填入。1 还空着。回收表示可以重用，不要求先把池子排紧。</p>
</div>
</div>
</form>

## §4.4 其他解码场景的应用

§4.3展示 PagedAttention 与 vLLM 如何处理贪心解码和采样等基本算法：输入一个用户 prompt，生成一个输出序列。但在很多成功的 LLM 应用中，服务必须支持更复杂的解码场景；它们具有复杂的访问模式，也提供更多内存共享机会。本节展示 vLLM 对这些场景的普适性。

### 并行采样

在基于 LLM 的程序助手中，模型针对一个输入 prompt 生成多个采样输出，用户可以从候选中选择喜欢的结果。此前我们隐含假定一个请求只生成一个序列；在论文余下部分，我们采用更一般的情形，即一个请求生成多个序列。在并行采样中，一个请求的多个样本共享同一个输入 prompt，因此也能共享 prompt 的 KV cache。借助 PagedAttention 与分页内存管理，vLLM 可以很容易地实现这种共享，节省内存。

**编者图解 · 两次抽样是否需要两次预填？** 回到六个词的共同提示。先只看从一条序列变成两条序列，暂时不写新的 KV。

<form class="rag-reel" id="samples" tabindex="-1" aria-labelledby="samples-title">
<div class="rag-toolbar">
<strong id="samples-title">分出两条序列，先不复制内容</strong>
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
<figure class="diagram" id="samples-full" title="分出两条序列，先不复制内容"><img src="assets/papers/samples.svg" width="480" height="400" alt="蓝色 A 和橙色 B 是同一个请求下的两条样本。下方绿色块存提示，角标 r 是有几条表项正在引用这块。" /></figure>
<p><strong>两张表共用两个块</strong>蓝色 A 和橙色 B 是同一个请求下的两条样本。下方绿色块存提示，角标 r 是有几条表项正在引用这块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="samples-1" title="1 / 3　只做一次预填"><img src="assets/papers/samples-1.svg" width="480" height="400" alt="A 的表指向 P4、P9，一块填满，另一块填了两格。两块各有一个引用。" /></figure>
<p><strong>只做一次预填</strong>A 的表指向 P4、P9，一块填满，另一块填了两格。两块各有一个引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="samples-2" title="2 / 3　分出第二张表"><img src="assets/papers/samples-2.svg" width="480" height="400" alt="B 也指向 P4、P9。两块的 r 都从 1 升到 2。逻辑上有两份六格历史，物理上仍只存六格有效内容。" /></figure>
<p><strong>分出第二张表</strong>B 也指向 P4、P9。两块的 r 都从 1 升到 2。逻辑上有两份六格历史，物理上仍只存六格有效内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="samples-3" title="3 / 3　分别抽到东和西"><img src="assets/papers/samples-3.svg" width="480" height="400" alt="两个样本可以从同一提示末端分布独立抽样。东和西还在待处理区，不是历史。若下一轮都要写 P9 的第三格，必有冲突。" /></figure>
<p><strong>分别抽到东和西</strong>两个样本可以从同一提示末端分布独立抽样。东和西还在待处理区，不是历史。若下一轮都要写 P9 的第三格，必有冲突。</p>
</div>
</div>
</form>

原图8给出两个输出的并行解码例子。由于两个输出共享同一个 prompt，prompt 阶段只需为一份 prompt 状态预留空间；两个序列的 prompt 逻辑块映射到相同物理块：两者的逻辑块0和1分别映射到物理块7和1。一个物理块可以被多个逻辑块映射，因此我们给每个物理块引入引用计数。在本例中，物理块7与1的引用计数均为2。

进入生成阶段后，两个输出采样到不同 token，需要各自存放 KV cache。对于需要由多个序列修改的物理块，vLLM 实现块粒度的写时复制（copy-on-write），类似操作系统虚拟内存中的写时复制，例如进程 fork。具体地，在原图8中，当样本A1需要写入最后一个逻辑块1时，vLLM 发现对应物理块1的引用计数大于1，便分配一个新物理块3，通知 block engine 从物理块1复制已有信息，并把原物理块1的引用计数减至1。之后，样本A2写入物理块1时，引用计数已经为1，因此A2直接把新生成的 KV cache 写入物理块1。

总之，vLLM 使多个输出样本可以共享存储 prompt KV cache 的大部分空间，只有最后一个逻辑块需要由写时复制机制处理。在多个样本间共享物理块可以大幅减少内存使用，输入 prompt 很长时尤其如此。

**原图8图注译文**：并行采样示例。

**编者图解 · 只剩一块可领，够不够？** 仍取自拟的 P4、P9 和空闲 P2。图中东、西代表两条样本各自追加的 KV。这里的编号与上面译文原图 8 不同。

<form class="rag-reel" id="cow" tabindex="-1" aria-labelledby="cow-title">
<div class="rag-toolbar">
<strong id="cow-title">共享尾块的第三格应该给谁？</strong>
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
<figure class="diagram" id="cow-full" title="共享尾块的第三格应该给谁？"><img src="assets/paper-shared-tail.svg" width="480" height="400" alt="两条样本最初都用 P4 和 P9。最终 P4 仍有两个引用，A 的尾块是 P2，B 的尾块是 P9。对照第二格，复制必须把原有的 5、6 一起保留。" /></figure>
<p><strong>复制发生在写入之前</strong>两条样本最初都用 P4 和 P9。最终 P4 仍有两个引用，A 的尾块是 P2，B 的尾块是 P9。对照第二格，复制必须把原有的 5、6 一起保留。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cow-1" title="1 / 4　别直接写进共享格"><img src="assets/papers/cow-1.svg" width="480" height="400" alt="A 要追加东，B 要追加西，两根箭头都指向 P9。它的引用数是 2，不能就地给 A 写。P2 还空着。" /></figure>
<p><strong>别直接写进共享格</strong>A 要追加东，B 要追加西，两根箭头都指向 P9。它的引用数是 2，不能就地给 A 写。P2 还空着。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cow-2" title="2 / 4　先复制，再改 A 的表"><img src="assets/papers/cow-2.svg" width="480" height="400" alt="领出 P2，复制 P9 的旧内容。A 的尾项改指 P2，P9 的引用数降到 1。两块都是 5、6 加两个空格，尚未写东或西。" /></figure>
<p><strong>先复制，再改 A 的表</strong>领出 P2，复制 P9 的旧内容。A 的尾项改指 P2，P9 的引用数降到 1。两块都是 5、6 加两个空格，尚未写东或西。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cow-3" title="3 / 4　现在 A 可以写东"><img src="assets/papers/cow-3.svg" width="480" height="400" alt="A 独占 P2，第三格写入东。B 读到的 P9 里仍只有 5、6。P4 从头到尾都没复制。" /></figure>
<p><strong>现在 A 可以写东</strong>A 独占 P2，第三格写入东。B 读到的 P9 里仍只有 5、6。P4 从头到尾都没复制。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cow-4" title="4 / 4　最后 B 就地写西"><img src="assets/papers/cow-4.svg" width="480" height="400" alt="P9 已只归 B，第三格直接写西，不用再领块。现在占用 3 块，不共享时才是 4 块。开头剩一块的条件刚好够。" /></figure>
<p><strong>最后 B 就地写西</strong>P9 已只归 B，第三格直接写西，不用再领块。现在占用 3 块，不共享时才是 4 块。开头剩一块的条件刚好够。</p>
</div>
</div>
</form>

<details>
<summary>如果是三个分支都想写，或者共享部分刚好填满呢？</summary>

三条表都指向同一个半满尾块，三个分支需要各自改写，且没有额外驻留引用时，前两条写之前各复制一次，最后一条可在原块写。若尾块本来就是满的，追加发生在新块，根本不用复制旧的完整块。若另有服务持久保留该前缀，引用计数要连那一份一起数。

</details>

<form class="rag-reel" id="refs" tabindex="-1" aria-labelledby="refs-title">
<div class="rag-toolbar">
<strong id="refs-title">A 先退出，会把 B 的前四格删掉吗？</strong>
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
<figure class="diagram" id="refs-full" title="A 先退出，会把 B 的前四格删掉吗？"><img src="assets/papers/refs.svg" width="480" height="400" alt="从刚才写完的状态继续。只看 P4、P9 和 P2。撤一条表，沿着它原来的两条边各减一次，归零才回池。" /></figure>
<p><strong>看块号旁边还剩几个引用</strong>从刚才写完的状态继续。只看 P4、P9 和 P2。撤一条表，沿着它原来的两条边各减一次，归零才回池。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="refs-1" title="1 / 3　先记下活跃引用"><img src="assets/papers/refs-1.svg" width="480" height="400" alt="A 指向 4、2，B 指向 4、9。P4 有两个引用，两个尾块各有一个。三块都不能交给别人。" /></figure>
<p><strong>先记下活跃引用</strong>A 指向 4、2，B 指向 4、9。P4 有两个引用，两个尾块各有一个。三块都不能交给别人。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="refs-2" title="2 / 3　A 结束，只能还 P2"><img src="assets/papers/refs-2.svg" width="480" height="400" alt="A 的两条边一起撤掉。P4 从 2 变 1，必须留给 B。P2 从 1 到 0，先归还这一块。P9 的引用数没变。" /></figure>
<p><strong>A 结束，只能还 P2</strong>A 的两条边一起撤掉。P4 从 2 变 1，必须留给 B。P2 从 1 到 0，先归还这一块。P9 的引用数没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="refs-3" title="3 / 3　B 也结束"><img src="assets/papers/refs-3.svg" width="480" height="400" alt="P4 和 P9 同时降到 0。这时三个编号全都可重用，没有因 A 先退出而误删 B 的提示。" /></figure>
<p><strong>B 也结束</strong>P4 和 P9 同时降到 0。这时三个编号全都可重用，没有因 A 先退出而误删 B 的提示。</p>
</div>
</div>
</form>

### Beam search

在机器翻译等 LLM 任务中，用户希望模型给出最合适的前 $k$ 个翻译。Beam search 广泛用于解码模型认为最可能的输出序列，因为它缓解了完整遍历样本空间的计算复杂度。算法依赖 beam width 参数 $k$，它决定每一步保留多少个最佳候选。解码时，beam search 对 beam 中每个候选序列考虑所有可能的 token，用 LLM 计算各自概率，并从 $k\cdot|V|$ 个候选中保留概率最高的 $k$ 个序列；$|V|$ 为词表大小。

与并行解码不同，beam search 不仅能共享起始 prompt 块，还能在不同候选之间共享其他块，且共享模式随着解码推进不断变化，类似操作系统多次 fork 形成的进程树。原图9展示 beam width 为4时 vLLM 如何管理 KV blocks。图中虚线所示迭代之前，每个候选已使用4个填满的逻辑块。所有候选共享第一个块0，即 prompt；候选3从第二块起与其他候选分叉；候选0–2共享前三个块，在第四块分叉。

接下来，概率最高的4个候选全部来自之前的候选1和2。由于原候选0和3不再属于最佳候选，它们的逻辑块被释放，对应物理块引用计数下降。vLLM 释放所有引用计数降至0的物理块，即块2、4、5、8；然后分配新的物理块9–12，以保存新候选的新 KV cache。此时，全部候选共享块0、1、3；候选0和1还共享块6，候选2和3还共享块7。

此前的 LLM 服务系统需要频繁在 beam 候选间复制 KV cache。例如在原图9的虚线之后，候选3若要继续生成，就需要复制原候选2的很大一部分 KV cache。vLLM 通过共享物理块显著减少了这种频繁复制的开销。在 vLLM 中，不同 beam 候选的大部分块都可以共享；只有新生成 token 落入旧的共享块时，才像并行解码一样进行写时复制。这只涉及复制一个块的数据。

**原图9图注译文**：Beam search 示例。

**编者图解 · 同一个请求，下一轮的四个候选可以只来自两个父候选。** 用数字路径复算原图 9。每一行是一个候选，格里的数字是物理块号，不是词元编号。重复出现的同号只算一份实体。

<form class="rag-reel" id="tree" tabindex="-1" aria-labelledby="tree-title">
<div class="rag-toolbar">
<strong id="tree-title">四选四，为什么还能还掉四块？</strong>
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
<figure class="diagram" id="tree-full" title="四选四，为什么还能还掉四块？"><img src="assets/papers/tree.svg" width="480" height="400" alt="比较旧路径和新路径。四条新路径的前三格都是 0、1、3，第四格两条走 6、两条走 7；第五格才各自分开。" /></figure>
<p><strong>两对后代各共用一段过去</strong>比较旧路径和新路径。四条新路径的前三格都是 0、1、3，第四格两条走 6、两条走 7；第五格才各自分开。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tree-1" title="1 / 4　旧的四条路径"><img src="assets/papers/tree-1.svg" width="480" height="400" alt="0 号块有四个引用。候选 0、1、2 都用 1 和 3；候选 3 从第二块就走了别的路。16 个逻辑块只有 9 个不同编号。" /></figure>
<p><strong>旧的四条路径</strong>0 号块有四个引用。候选 0、1、2 都用 1 和 3；候选 3 从第二块就走了别的路。16 个逻辑块只有 9 个不同编号。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tree-2" title="2 / 4　只留下两个父候选"><img src="assets/papers/tree-2.svg" width="480" height="400" alt="旧候选 0 和 3 出局。5 不再被用到，2、4、8 也不再被用到，四块能释放。0、1、3 仍有两条路径在用。" /></figure>
<p><strong>只留下两个父候选</strong>旧候选 0 和 3 出局。5 不再被用到，2、4、8 也不再被用到，四块能释放。0、1、3 仍有两条路径在用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tree-3" title="3 / 4　各自再分两条"><img src="assets/papers/tree-3.svg" width="480" height="400" alt="复制的是留下的两条路径的映射。0、1、3 各有 4 个引用，6 和 7 各有 2 个。此刻只有 5 个不同编号。" /></figure>
<p><strong>各自再分两条</strong>复制的是留下的两条路径的映射。0、1、3 各有 4 个引用，6 和 7 各有 2 个。此刻只有 5 个不同编号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tree-4" title="4 / 4　旧尾都满，另领四块"><img src="assets/papers/tree-4.svg" width="480" height="400" alt="为新位置分配 9、10、11、12。最后 20 个逻辑块指向 9 个物理块。注意这只是图中一个时刻，不是整条实验轨迹的平均节省率。" /></figure>
<p><strong>旧尾都满，另领四块</strong>为新位置分配 9、10、11、12。最后 20 个逻辑块指向 9 个物理块。注意这只是图中一个时刻，不是整条实验轨迹的平均节省率。</p>
</div>
</div>
</form>

### 共享前缀

通常，LLM 用户会提供一段较长的任务描述，包括指令和输入/输出示例，也称为 system prompt。任务描述与实际任务输入拼接，构成请求的 prompt；LLM 根据整个 prompt 生成输出。原图10给出一个例子。此外，还可以通过 prompt engineering 进一步调整共享前缀，提高下游任务准确率。

对于此类应用，许多用户 prompt 共享一个前缀。因此，服务提供者可以事先存储前缀的 KV cache，减少在前缀上重复的计算。在 vLLM 中，只需为服务提供者预先定义的一组共享前缀保留一组物理块，就能方便实现这一点，类似操作系统在不同进程间处理共享库。带有该共享前缀的用户输入 prompt 可以直接把逻辑块映射到已缓存的物理块，最后一个块标记为写时复制。prompt 阶段便只需计算用户的任务输入部分。

**原图10图注译文**：机器翻译中的共享 prompt 示例。示例取自原文参考文献[5]。

> **第三方素材说明**：原图10明确说明例句取自另一作品。本页不复刊该图、不复制其中整组英法示例；上述图注与机制正文的翻译完整保留出处提示。论文的 CC BY 许可不自动授予第三方示例、模型、数据集或商标的全部权利。

**编者图解 · 最后是同一个字，就能共享吗？** 用“东门开放”和“西门开放”试试看。这里每字一格，假设模型、参数、位置和计算规则相同。

<form class="rag-reel" id="match" tabindex="-1" aria-labelledby="match-title">
<div class="rag-toolbar">
<strong id="match-title">共用一段开头，还是只碰巧末尾相同？</strong>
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
<figure class="diagram" id="match-full" title="共用一段开头，还是只碰巧末尾相同？"><img src="assets/papers/match.svg" width="480" height="400" alt="已有记录是“东门开放”。新问题若从同样四个字开始，可以沿用它；若开头换成西，就算后面三个字相同也不能这样认领。" /></figure>
<p><strong>比较从第一个字开始的路径</strong>已有记录是“东门开放”。新问题若从同样四个字开始，可以沿用它；若开头换成西，就算后面三个字相同也不能这样认领。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="match-1" title="1 / 3　把公共开头留下"><img src="assets/papers/match-1.svg" width="480" height="400" alt="服务保留“东门开放”的四格 KV。这个固定前缀对应一个完整块，后面还有输入才需要继续算。" /></figure>
<p><strong>把公共开头留下</strong>服务保留“东门开放”的四格 KV。这个固定前缀对应一个完整块，后面还有输入才需要继续算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="match-2" title="2 / 3　前缀命中，接着提问"><img src="assets/papers/match-2.svg" width="480" height="400" alt="第二条从“东门开放”开始，接“吗”。四格直接映射到原块，自己的“吗”要读前缀并另算，答案并没有被缓存。" /></figure>
<p><strong>前缀命中，接着提问</strong>第二条从“东门开放”开始，接“吗”。四格直接映射到原块，自己的“吗”要读前缀并另算，答案并没有被缓存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="match-3" title="3 / 3　第一格就不同"><img src="assets/papers/match-3.svg" width="480" height="400" alt="换成“西门开放吗”。后三个相同字都可能读过不同的方向。只凭相同字面认领原块，会把东门的状态错给西门。" /></figure>
<p><strong>第一格就不同</strong>换成“西门开放吗”。后三个相同字都可能读过不同的方向。只凭相同字面认领原块，会把东门的状态错给西门。</p>
</div>
</div>
</form>

### 混合解码方式

前述解码方式表现出不同的内存共享和访问模式。但 vLLM 能同时处理具有不同解码偏好的请求，而已有系统无法高效做到这一点。原因在于，vLLM 通过一个把逻辑块转换为物理块的共同映射层，隐藏不同序列之间复杂的内存共享关系。LLM 及其执行 kernel 只看到每个序列的一串物理块ID，无需处理序列之间的共享模式。与已有系统相比，这种方式增加了对不同采样需求请求进行批处理的机会，最终提高系统总体吞吐。

## §4.5 调度与抢占

当请求流量超过系统容量时，vLLM 必须优先处理一部分请求。在 vLLM 中，我们对所有请求采用先来先服务（FCFS）策略，以确保公平并防止饥饿。需要抢占请求时，vLLM 保证最早到达的请求先得到服务，最新到达的请求最先被抢占。

LLM 服务面临一个特殊挑战：输入 prompt 长度差异很大，而输出长度事先未知，取决于输入 prompt 和模型。随着请求数量及输出增长，vLLM 可能耗尽用于存储新 KV cache 的 GPU 物理块。此时，vLLM 要回答两个经典问题：第一，应驱逐哪些块？第二，如果以后还需要这些块，应如何恢复？

通常，驱逐策略会用启发式方法预测哪个块最晚才会再次访问，并驱逐它。但在我们的场景中，已知一个序列的所有块会一起被访问，所以采用全有或全无的驱逐策略：要么驱逐一个序列的全部块，要么一个也不驱逐。另外，同一请求中的多个序列，例如一个 beam search 请求的多个候选，作为一个序列组进行成组调度（gang scheduling）。由于这些序列可能共享内存，同一组中的序列始终一起被抢占或重新调度。对于如何恢复被驱逐块的第二个问题，我们考虑两种技术。

**交换**（swapping）。 这是多数虚拟内存实现采用的经典技术：把被驱逐的页复制到磁盘上的交换空间。在我们的场景中，被驱逐的块复制到 CPU 内存。如原图4所示，除了 GPU block allocator，vLLM 还包括 CPU block allocator，用于管理交换到 CPU RAM 的物理块。

当没有空闲物理块可供新 token 使用时，vLLM 选择一组序列驱逐，并把它们的 KV cache 传到 CPU。一旦抢占序列并驱逐其块，vLLM 就停止接纳新请求，直到所有被抢占的序列完成。某个请求完成后，它的块会被释放；被抢占序列的块便可以换回，继续处理。注意，在这个设计下，交换到 CPU RAM 的块数不会超过 GPU RAM 中的物理块总数，因此 CPU RAM 中的交换空间上界是 GPU 上分配给 KV cache 的内存大小。

**编者图解 · 把最近来的整组换出去。** 假设池中只有五个 GPU 块。先到的 A 占两块，后到的 B 有两个分支，共用一块、各有一个尾块。两组之间没有共享。再来一个 C，先在外面等。

<form class="rag-reel" id="evict" tabindex="-1" aria-labelledby="evict-title">
<div class="rag-toolbar">
<strong id="evict-title">要给 A 腾一块，为什么把 B 的三块都搬走？</strong>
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
<figure class="diagram" id="evict-full" title="要给 A 腾一块，为什么把 B 的三块都搬走？"><img src="assets/papers/evict.svg" width="480" height="400" alt="同色字母追踪同一份内容。B 的两条路径都用共块，另外各有一个独占尾块。它们按一组换出，换回可以换物理号。" /></figure>
<p><strong>上面是显存，下面是主存</strong>同色字母追踪同一份内容。B 的两条路径都用共块，另外各有一个独占尾块。它们按一组换出，换回可以换物理号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="evict-1" title="1 / 5　A 的尾块写满，池子也满"><img src="assets/papers/evict-1.svg" width="480" height="400" alt="A 占 1、2；B 的共块在 3，两个尾在 4 和 5。没有空块。B 后到，按这一版的顺序先抢占 B。" /></figure>
<p><strong>A 的尾块写满，池子也满</strong>A 占 1、2；B 的共块在 3，两个尾在 4 和 5。没有空块。B 后到，按这一版的顺序先抢占 B。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="evict-2" title="2 / 5　整组转到 CPU"><img src="assets/papers/evict-2.svg" width="480" height="400" alt="把 B 的三份不同内容送到主存，保留两个分支的映射关系。复制完成再让出 GPU 的 3、4、5。不是只抽走一个马上又要读的块。" /></figure>
<p><strong>整组转到 CPU</strong>把 B 的三份不同内容送到主存，保留两个分支的映射关系。复制完成再让出 GPU 的 3、4、5。不是只抽走一个马上又要读的块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="evict-3" title="3 / 5　让 A 继续"><img src="assets/papers/evict-3.svg" width="480" height="400" alt="A 取 GPU 块 3 继续写。即使池里已有空位，C 也不抢到 B 前面。这一版在被抢占者完成前暂停新准入。" /></figure>
<p><strong>让 A 继续</strong>A 取 GPU 块 3 继续写。即使池里已有空位，C 也不抢到 B 前面。这一版在被抢占者完成前暂停新准入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="evict-4" title="4 / 5　A 完成，B 一起换回"><img src="assets/papers/evict-4.svg" width="480" height="400" alt="A 的三个块都归还。B 的共块回到 GPU 的 2，两个尾回到 4、1。更新映射，两条路径分别是 2、4 和 2、1。C 仍等着。" /></figure>
<p><strong>A 完成，B 一起换回</strong>A 的三个块都归还。B 的共块回到 GPU 的 2，两个尾回到 4、1。更新映射，两条路径分别是 2、4 和 2、1。C 仍等着。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="evict-5" title="5 / 5　B 完成后才接 C"><img src="assets/papers/evict-5.svg" width="480" height="400" alt="B 的两条路径结束，归还共块和两个尾。轮到 C 用空块。这里按照论文第 1 版的调度策略，不是对所有服务实现的要求。" /></figure>
<p><strong>B 完成后才接 C</strong>B 的两条路径结束，归还共块和两个尾。轮到 C 用空块。这里按照论文第 1 版的调度策略，不是对所有服务实现的要求。</p>
</div>
</div>
</form>

**重计算**（recomputation）。 这种方式在被抢占序列重新得到调度时，直接重算它的 KV cache。注意，重计算的延迟可能显著低于最初生成这些内容的延迟，因为可以把解码阶段已经生成的 token 与原用户 prompt 拼成一个新 prompt；所有位置的 KV cache 都可在一次 prompt 阶段迭代中生成。

交换和重计算的性能，取决于 CPU RAM 与 GPU 显存之间的带宽以及 GPU 的计算能力。论文§7.3进一步比较两者的速度。

> **编者注**：以上是固定v1的调度描述，不是对任意版本vLLM的现行行为保证。重算已知 token 的 KV 不等于重新随机采样文本；“全有或全无”也不是把任意一个物理页当作独立调度请求。

**编者图解 · 如果没有把 KV 送去主存呢？** 换一条单序列请求。收到的提示是“走哪”，已采样“东、门”，其中最后一枚“门”还没当过下一轮输入。被抢占时，旧 KV 可以丢，词元顺序和续写所需的请求状态不能丢。

<form class="rag-reel" id="rebuild" tabindex="-1" aria-labelledby="rebuild-title">
<div class="rag-toolbar">
<strong id="rebuild-title">重新计算状态，不重新抽取已交付的词</strong>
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
<figure class="diagram" id="rebuild-full" title="重新计算状态，不重新抽取已交付的词"><img src="assets/papers/rebuild.svg" width="480" height="400" alt="上面把已有 KV 往返搬一次，下面保留词元记录重算。两条路都得把“门”用作输入，才能从同一个前缀继续。" /></figure>
<p><strong>同一份已知输入，两种恢复法</strong>上面把已有 KV 往返搬一次，下面保留词元记录重算。两条路都得把“门”用作输入，才能从同一个前缀继续。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rebuild-1" title="1 / 4　记下停止点"><img src="assets/papers/rebuild-1.svg" width="480" height="400" alt="已知“走哪东门”四个词。缓存只做到了“东”，下一步本该输入“门”。先分清文本长度和已缓存长度。" /></figure>
<p><strong>记下停止点</strong>已知“走哪东门”四个词。缓存只做到了“东”，下一步本该输入“门”。先分清文本长度和已缓存长度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rebuild-2" title="2 / 4　换出，或者舍弃"><img src="assets/papers/rebuild-2.svg" width="480" height="400" alt="走交换这条路，把前三格 KV 送到 CPU。若选择重算，就放弃这三格，只保留词元记录和继续生成必需的状态。两条路都能释放显存。" /></figure>
<p><strong>换出，或者舍弃</strong>走交换这条路，把前三格 KV 送到 CPU。若选择重算，就放弃这三格，只保留词元记录和继续生成必需的状态。两条路都能释放显存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rebuild-3" title="3 / 4　轮到它恢复"><img src="assets/papers/rebuild-3.svg" width="480" height="400" alt="上面把三格搬回，再处理“门”。下面把“走哪东门”全当已知提示并行预填。不能从“走哪”重新随机生成东或西。" /></figure>
<p><strong>轮到它恢复</strong>上面把三格搬回，再处理“门”。下面把“走哪东门”全当已知提示并行预填。不能从“走哪”重新随机生成东或西。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rebuild-4" title="4 / 4　到达同一个前缀"><img src="assets/papers/rebuild-4.svg" width="480" height="400" alt="两边现在都有四格 KV，可以为下一词算分。恢复路径不同，所依据的前缀相同；这不是逐比特结果承诺。" /></figure>
<p><strong>到达同一个前缀</strong>两边现在都有四格 KV，可以为下一词算分。恢复路径不同，所依据的前缀相同；这不是逐比特结果承诺。</p>
</div>
</div>
</form>

<details>
<summary>选读 §7.3：是不是只要有主存就该交换？</summary>

原图 19a 把换入、换出和两者合计分开。小块可能分成许多次小传输，有效 PCIe 带宽低；重算则要花算力。图 19b 另看 OPT-13B、相同到达率下的 ShareGPT 轨迹，块长 16–64 时两种策略的端到端结果相近。不能从单块的传输时间推出所有负载上的最佳策略。此段是选读说明，不是 §7.3 译文。

</details>

## §6.1 实验设置

**模型与服务器配置。** 我们使用13B、66B、175B参数的 OPT，以及13B参数的 LLaMA 进行评估。13B和66B是当时排行榜中常见的规模，175B是著名GPT-3模型的规模。所有实验均使用 Google Cloud Platform 上带 NVIDIA A100 GPU 的 A2 实例。模型规模与服务器细节列于原表1。

**原表1中译：模型规模与服务器配置。** 原表位于PDF p.9，虽在§6.1正文之前排版，但属于理解本节所用实验配置的必要内容。

| 项目 | 13B | 66B | 175B |
|---|---:|---:|---:|
| GPU | 1×A100 | 4×A100 | 8×A100-80GB |
| 总GPU显存 | 40 GB | 160 GB | 640 GB |
| 参数占用 | 26 GB | 132 GB | 346 GB |
| KV cache可用内存 | 12 GB | 21 GB | 264 GB |
| 最大KV槽位数 | 15.7K | 9.7K | 60.1K |

**工作负载。** 我们基于 ShareGPT 和 Alpaca 数据集合成工作负载；其中包含真实 LLM 服务的输入与输出文本。ShareGPT 收集了用户分享的 ChatGPT 对话。Alpaca 是采用 self-instruct 方式、由 GPT-3.5 生成的指令数据集。我们对数据集进行 tokenization，使用其输入与输出长度合成客户端请求。如原图11所示，ShareGPT 的平均输入 prompt 长度为 Alpaca 的8.4倍，平均输出长度为5.8倍，方差也更大。由于这些数据集没有时间戳，我们以不同请求率的泊松过程生成请求到达时间。

**原图11图注译文与必要读图值**：ShareGPT与Alpaca数据集的输入、输出长度分布。图中标出的均值分别为：ShareGPT输入161.31、输出337.99 token；Alpaca输入19.31、输出58.45 token。

**基线一：FasterTransformer。** FasterTransformer 是为降低延迟而高度优化的分布式推理引擎。由于它本身没有调度器，我们实现了自定义调度器，使用类似 Triton 等现有服务系统的动态批处理机制。具体地，根据 GPU 显存容量，为每项实验把最大 batch size $B$ 设得尽可能大。调度器取至多 $B$ 个最早到达的请求，将整个 batch 发给 FasterTransformer 处理。

**基线二：Orca。** Orca 是当时面向吞吐优化的先进 LLM 服务系统。由于 Orca 不能公开获取使用，我们自行实现了一个版本。我们假设 Orca 用 buddy allocation 算法确定 KV cache 存放的内存地址，并按为请求输出过量预留的程度，实现三个版本：

- **Orca**（Oracle）：假设系统预先知道请求最终实际生成的输出长度。这展示了 Orca 的性能上界，在实践中不可实现。
- **Orca**（Pow2）：假设为输出过量预留的空间至多是实际长度的2倍。例如实际输出25个 token，就为输出预留32个位置。
- **Orca**（Max）：假设系统始终预留到模型的最大序列长度，即2048 token。

**编者图解 · “事先知道长度”消除了哪些浪费？** 设输入 7 词，最后会再输出 25 词。先只数各策略在开始时为**输出**留的名额，不把输入重复加进去。

<form class="rag-reel" id="reserve" tabindex="-1" aria-labelledby="reserve-title">
<div class="rag-toolbar">
<strong id="reserve-title">即使猜中 25，为什么还会占住别人能用的位置？</strong>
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
<figure class="diagram" id="reserve-full" title="即使猜中 25，为什么还会占住别人能用的位置？"><img src="assets/papers/reserve.svg" width="480" height="400" alt="上限 2,048 指整个序列；扣掉 7 个输入才是剩下的 2,041。大跨度用断口标明。小格逐个数，未计分配器再取整的开销。" /></figure>
<p><strong>先按是否预知长度分三行</strong>上限 2,048 指整个序列；扣掉 7 个输入才是剩下的 2,041。大跨度用断口标明。小格逐个数，未计分配器再取整的开销。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reserve-1" title="1 / 3　给 Oracle 看答案"><img src="assets/papers/reserve-1.svg" width="480" height="400" alt="预知最终有 25 个输出，于是为未来 25 个位置留空间。虽然都将用到，但一开始尚未写入，也无法借给别人。" /></figure>
<p><strong>给 Oracle 看答案</strong>预知最终有 25 个输出，于是为未来 25 个位置留空间。虽然都将用到，但一开始尚未写入，也无法借给别人。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reserve-2" title="2 / 3　把预留改到 32"><img src="assets/papers/reserve-2.svg" width="480" height="400" alt="Pow2 示例用 32 个输出名额。相对于事后已知的 25 个，多 7 个。这里比较的是预留假设，不是预测器给出的置信区间。" /></figure>
<p><strong>把预留改到 32</strong>Pow2 示例用 32 个输出名额。相对于事后已知的 25 个，多 7 个。这里比较的是预留假设，不是预测器给出的置信区间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reserve-3" title="3 / 3　预留到模型上限"><img src="assets/papers/reserve-3.svg" width="480" height="400" alt="Max 把整条序列留到 2,048。扣掉输入 7，给输出留了 2,041 个名额，其中 2,016 个最终不需要。不是再给 2,048 个输出。" /></figure>
<p><strong>预留到模型上限</strong>Max 把整条序列留到 2,048。扣掉输入 7，给输出留了 2,041 个名额，其中 2,016 个最终不需要。不是再给 2,048 个输出。</p>
</div>
</div>
</form>

**关键指标。** 我们关注服务吞吐。具体地，对具有不同请求率的工作负载测量系统的归一化延迟，沿用 Orca 的定义：先将每个请求的端到端延迟除以该请求的输出长度，再对所有请求取平均。高吞吐服务系统应该在较高请求率下仍保持低归一化延迟。多数实验采用1小时的 trace；OPT-175B 因成本限制，例外地采用15分钟 trace。

<details>
<summary>编者注 · 归一化延迟的算式和比较条件</summary>

> **编者注：比较对象与指标不可偷换。** 这里的 Orca 是本论文作者重实现并附带上述分配/预知假设的基线，不是原 Orca 作者公开系统的直接实测；Pow2也是有利的长度预留假设，不是已经提供了一种可部署的预测器。设请求 $r$ 的端到端时间为 $T_r$、输出长度为 $O_r$，指标是：
>
> $$
> \overline t_{\rm norm}
> =\frac1R\sum_{r=1}^{R}\frac{T_r}{O_r}.
> $$
>
> 它不是 $\sum_rT_r/\sum_rO_r$，不是TTFT，也不是去除排队/prefill后的TPOT，更不是P95/P99尾延迟。横轴是输入请求率；队列稳定时才能把可维持的请求率理解为服务吞吐能力，不能把过载时的到达率直接当完成吞吐。图中“相近延迟”的倍数也不是所有负载下单请求生成速度的倍数。

</details>

**编者图解 · 一条长，一条短，先平均还是先相除？** 甲收到四个词，总共等了 460 毫秒；乙只收到一个词，等了 300 毫秒。用手挡住最后一行，先猜乙在平均数里占一半还是五分之一。

<form class="rag-reel" id="metric" tabindex="-1" aria-labelledby="metric-title">
<div class="rag-toolbar">
<strong id="metric-title">同两条记录，207.5 和 152 都能算出来</strong>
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
<figure class="diagram" id="metric-full" title="同两条记录，207.5 和 152 都能算出来"><img src="assets/papers/metric.svg" width="480" height="400" alt="上面是两个完整响应的时长，下方比较每请求一票和每个输出词一票。分成等份只是做除法，不是在模拟真实到达时刻。" /></figure>
<p><strong>先认清谁是一票</strong>上面是两个完整响应的时长，下方比较每请求一票和每个输出词一票。分成等份只是做除法，不是在模拟真实到达时刻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="metric-1" title="1 / 3　甲分成四份，乙只有一份"><img src="assets/papers/metric-1.svg" width="480" height="400" alt="甲的 460 毫秒除以 4，得到每词 115 毫秒。乙的 300 除以 1，还是 300。两边都含首词之前的等待。" /></figure>
<p><strong>甲分成四份，乙只有一份</strong>甲的 460 毫秒除以 4，得到每词 115 毫秒。乙的 300 除以 1，还是 300。两边都含首词之前的等待。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="metric-2" title="2 / 3　每条请求一票"><img src="assets/papers/metric-2.svg" width="480" height="400" alt="让 115 和 300 各占一半，得到 207.5 毫秒每词。这才是本节定义的平均归一化延迟。" /></figure>
<p><strong>每条请求一票</strong>让 115 和 300 各占一半，得到 207.5 毫秒每词。这才是本节定义的平均归一化延迟。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="metric-3" title="3 / 3　若按词数给票"><img src="assets/papers/metric-3.svg" width="480" height="400" alt="甲的 115 投四票，乙的 300 只投一票。760 除以 5 得 152。短而慢的请求影响变小了，不是论文用的平均。" /></figure>
<p><strong>若按词数给票</strong>甲的 115 投四票，乙的 300 只投一票。760 除以 5 得 152。短而慢的请求影响变小了，不是论文用的平均。</p>
</div>
</div>
</form>

再回到[小林那只时钟](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=ticket-clock)：同一条 460 毫秒的记录，若只看出字后的三个间隔，平均约 53.33 毫秒。乙只有一个词，连这个量都没有。

## §6.2 基础采样

我们在三种模型、两个数据集上评估 vLLM 的基础采样性能，即每个请求采样一个输出。原图12第一行给出 ShareGPT 上的结果。曲线表明：请求率提高时，延迟最初缓慢增加，随后突然爆发。这是因为，当请求率超过系统容量，队列长度会不断增长，因而请求延迟也不断增长。

在 ShareGPT 上，保持相近延迟时，vLLM 可支持的请求率比 Orca（Oracle）高1.7–2.7倍，比 Orca（Max）高2.7–8倍。原因是 PagedAttention 能高效管理内存，让 vLLM 比 Orca 同时批处理更多请求。例如原图13a显示，在 OPT-13B 上，vLLM 同时处理的请求数为 Orca（Oracle）的2.2倍、Orca（Max）的4.3倍。与 FasterTransformer 相比，vLLM 可支持最高22倍的请求率，因为 FasterTransformer 没有使用细粒度调度，而且其内存管理像 Orca（Max）一样低效。

原图12第二行和原图13b给出 Alpaca 上的结果，趋势与 ShareGPT 类似。一个例外是图12f：vLLM 相对 Orca（Oracle）和 Orca（Pow2）的优势不那么明显。这是因为 OPT-175B 的模型/服务器配置（表1）留有较大的 KV cache 显存空间，而 Alpaca 的序列较短。此时，即使内存管理效率不高，Orca（Oracle）与 Orca（Pow2）也能批处理大量请求。因此，系统性能转而受计算限制，而非内存限制。

**原图12图注译文**：OPT模型在ShareGPT和Alpaca数据集上的单序列生成。六个子图分别比较13B/单GPU、66B/4 GPU、175B/8 GPU，纵轴为归一化延迟（秒/token），横轴为请求率（请求/秒）。

**原图13图注译文**：在ShareGPT（2请求/秒）与Alpaca（30请求/秒）trace上服务OPT-13B时，batch中请求数的平均值。图中数值转录如下，属于原论文测量，不是本课程重跑结果：

| 工作负载 | Orca Max | Orca Pow2 | Orca Oracle | vLLM |
|---|---:|---:|---:|---:|
| ShareGPT | 7.00 | 9.81 | 13.62 | 30.42 |
| Alpaca | 7.00 | 43.24 | 72.75 | 132.44 |

**编者图解 · 横轴写到达率，不能拿它当完成率。** 自拟一个每秒最多处理 3 条的队列。每秒开始时同到 4 条，每秒末最多完成 3 条，没有丢弃。不要把这组整数读作论文的泊松实验。

<form class="rag-reel" id="load" tabindex="-1" aria-labelledby="load-title">
<div class="rag-toolbar">
<strong id="load-title">把右边突然升高的曲线变成一支排队的人群</strong>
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
<figure class="diagram" id="load-full" title="把右边突然升高的曲线变成一支排队的人群"><img src="assets/papers/load.svg" width="480" height="400" alt="每一行是一秒。蓝格表示已处理，橙格表示还没处理。上限固定，新增请求先排在旧请求后面。" /></figure>
<p><strong>相同的三扇服务窗口</strong>每一行是一秒。蓝格表示已处理，橙格表示还没处理。上限固定，新增请求先排在旧请求后面。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="load-1" title="1 / 3　第一秒末"><img src="assets/papers/load-1.svg" width="480" height="400" alt="来了 4 条，最多做完 3 条，剩 1 条。在这秒观察，已经不能把每秒来 4 条写成完成 4 条。" /></figure>
<p><strong>第一秒末</strong>来了 4 条，最多做完 3 条，剩 1 条。在这秒观察，已经不能把每秒来 4 条写成完成 4 条。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="load-2" title="2 / 3　第二秒末"><img src="assets/papers/load-2.svg" width="480" height="400" alt="旧的 1 条加新来的 4 条，排到 5 条。做完 3 条，还剩 2 条。服务能力没变，等候却在增加。" /></figure>
<p><strong>第二秒末</strong>旧的 1 条加新来的 4 条，排到 5 条。做完 3 条，还剩 2 条。服务能力没变，等候却在增加。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="load-3" title="3 / 3　第三秒末"><img src="assets/papers/load-3.svg" width="480" height="400" alt="又来 4 条。累计 12 条到达，9 条完成，队尾还有 3 条。越往后来的请求越可能先花时间等，归一化延迟也会被推高。" /></figure>
<p><strong>第三秒末</strong>又来 4 条。累计 12 条到达，9 条完成，队尾还有 3 条。越往后来的请求越可能先花时间等，归一化延迟也会被推高。</p>
</div>
</div>
</form>

<details>
<summary>原图 13 能不能直接读出 2.2 倍的输出速度？</summary>

不能。ShareGPT 那组，30.42 除以 13.62 约为 2.23；除以 7.00 约为 4.35。分子分母都是 OPT-13B **平均同批请求数**。原图 12 比可承受的请求率，要另外选相近的纵轴延迟水平、同一模型、同一负载再沿横轴比较。即使同时放得下更多请求，计算饱和以后，曲线也不一定再向右移多少。

</details>

## §6.3 并行采样与 Beam search

我们使用并行采样和 beam search 两种常见方法，评估 PagedAttention 中内存共享的效果。在并行采样中，一个请求中的所有并行序列可以共享 prompt 的 KV cache。原图14第一行显示：需要采样的序列数越多，vLLM 相比 Orca 基线的提升越大。

类似地，原图14第二行显示不同 beam width 的 beam search 结果。由于 beam search 允许更多共享，vLLM 表现出更大的性能收益。在 OPT-13B 与 Alpaca 上，相对 Orca（Oracle），vLLM 的改进从基础采样的1.3倍，增加到 beam width 为6时的2.3倍。

原图15展示内存节省量，其定义为：通过共享节省的块数，除以不共享时的总块数。在并行采样中，内存节省为6.1%–9.8%；在 beam search 中为37.6%–55.2%。对 ShareGPT 做相同实验时，并行采样节省16.2%–30.5%，beam search 节省44.3%–66.3%。

**原图14图注译文**：OPT-13B在Alpaca上的并行生成与beam search。第一行并行输出数为2、4、6；第二行beam width为2、4、6。各图比较Orca的三种版本与vLLM的请求率–归一化延迟关系。

**原图15图注译文**：在Alpaca trace上服务OPT-13B时，通过共享KV块获得的平均内存节省。图中并行采样2/4/6输出对应6.09%/8.53%/9.79%；beam width 2/4/6对应37.56%/53.13%/55.16%。

> **编者注**：这里的分母是“不共享时所需的KV块”，不是包含模型权重在内的整卡显存。吞吐增益也不是仅由这一比例直接乘出来的，还受碎片、batch、调度与计算饱和影响。

**编者图解 · 省一块，是省三分之一还是四分之一？** 再拿六格前缀的两个分支，切回没有共享的假想系统。首块 4 格，尾块 2 格起步，写完各自的第 7 格时，所需逻辑块数仍是四。

<form class="rag-reel" id="share-ratio" tabindex="-1" aria-labelledby="share-ratio-title">
<div class="rag-toolbar">
<strong id="share-ratio-title">始终拿不共享时需要的块数作分母</strong>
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
<figure class="diagram" id="share-ratio-full" title="始终拿不共享时需要的块数作分母"><img src="assets/papers/share-ratio.svg" width="480" height="400" alt="上面始终按 A、B 各两块计价。下面只把真正存在的物理副本数一遍。分母不会因为副本变少而跟着缩。" /></figure>
<p><strong>固定两条逻辑路径</strong>上面始终按 A、B 各两块计价。下面只把真正存在的物理副本数一遍。分母不会因为副本变少而跟着缩。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="share-ratio-1" title="1 / 3　基线有四块"><img src="assets/papers/share-ratio-1.svg" width="480" height="400" alt="如果完全不共享，A 要两块，B 也要两块。用四块作比较起点，模型本身不在这个分母里。" /></figure>
<p><strong>基线有四块</strong>如果完全不共享，A 要两块，B 也要两块。用四块作比较起点，模型本身不在这个分母里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="share-ratio-2" title="2 / 3　刚分出两份样本"><img src="assets/papers/share-ratio-2.svg" width="480" height="400" alt="两行都指向 P4、P9，只要两块。比四块少两块，节省 50%。" /></figure>
<p><strong>刚分出两份样本</strong>两行都指向 P4、P9，只要两块。比四块少两块，节省 50%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="share-ratio-3" title="3 / 3　分别写入后"><img src="assets/papers/share-ratio-3.svg" width="480" height="400" alt="P4 共用，P2 和 P9 各自独占。少一块，节省 1 除以 4，也就是 25%，不是 1 除以 3。图 15 报的是跨样本的实验统计。" /></figure>
<p><strong>分别写入后</strong>P4 共用，P2 和 P9 各自独占。少一块，节省 1 除以 4，也就是 25%，不是 1 除以 3。图 15 报的是跨样本的实验统计。</p>
</div>
</div>
</form>

## §7.1 Kernel 微基准

PagedAttention 中动态的块映射，会影响涉及已存 KV cache 的 GPU 操作性能，即块读写和 attention。与已有系统相比，我们的 GPU kernels（原§5）多出访问块表、执行额外分支和处理变长序列的开销。如原图18a所示，相比高度优化的 FasterTransformer 实现，这使 attention kernel 延迟高20%–26%。

我们认为这一开销较小，因为它只影响 attention 算子，不影响模型中 Linear 等其他算子。尽管存在该开销，PagedAttention 仍让 vLLM 在端到端性能上显著优于 FasterTransformer，见§6。

**编者图解 · 注意力慢两成，系统还可能服务更多人吗？** 以下是假设，不是图 18 的实测。每轮除注意力外的工作用 90 个时间单位，注意力由 10 增到 12；为了单独看批量的影响，先假设在这个区间改变人数不增加其他时间。

<form class="rag-reel" id="kernel" tabindex="-1" aria-labelledby="kernel-title">
<div class="rag-toolbar">
<strong id="kernel-title">把单核、整轮、每轮人数分开</strong>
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
<figure class="diagram" id="kernel-full" title="把单核、整轮、每轮人数分开"><img src="assets/papers/kernel.svg" width="480" height="400" alt="紫条是其他工作，橙条是注意力。点数表示这轮交付几个词。比较读表开销和腾出的空间，别让分母悄悄换掉。" /></figure>
<p><strong>先比较同样两个人，再改变人数</strong>紫条是其他工作，橙条是注意力。点数表示这轮交付几个词。比较读表开销和腾出的空间，别让分母悄悄换掉。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kernel-1" title="1 / 3　原来一轮一百"><img src="assets/papers/kernel-1.svg" width="480" height="400" alt="90 加 10 等于 100，交付两个词，吞吐为每时间单位 0.020 个。这里的十只是注意力时间。" /></figure>
<p><strong>原来一轮一百</strong>90 加 10 等于 100，交付两个词，吞吐为每时间单位 0.020 个。这里的十只是注意力时间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kernel-2" title="2 / 3　只加查表开销"><img src="assets/papers/kernel-2.svg" width="480" height="400" alt="核从 10 到 12，慢两成；整轮从 100 到 102，慢 2%。若仍只能交付两个词，吞吐还略低。" /></figure>
<p><strong>只加查表开销</strong>核从 10 到 12，慢两成；整轮从 100 到 102，慢 2%。若仍只能交付两个词，吞吐还略低。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kernel-3" title="3 / 3　多装两个人"><img src="assets/papers/kernel-3.svg" width="480" height="400" alt="若节省显存后同一轮可交付四个词，且仍是 102 个时间单位，吞吐约 0.0392，尽管个人等得略久。如果根本没有额外请求，这个收益不会出现。" /></figure>
<p><strong>多装两个人</strong>若节省显存后同一轮可交付四个词，且仍是 102 个时间单位，吞吐约 0.0392，尽管个人等得略久。如果根本没有额外请求，这个收益不会出现。</p>
</div>
</div>
</form>

## §7.2 块大小的影响

块大小的选择会显著影响 vLLM 性能。如果块太小，vLLM 可能无法充分利用 GPU 并行性来读取和处理 KV cache；如果块太大，内部碎片会增加，共享的可能性会下降。

原图18b使用固定请求率、基础采样的 ShareGPT 与 Alpaca trace，评估不同块大小的 vLLM 性能。在 ShareGPT trace 中，块大小16到128具有最佳性能。在 Alpaca trace 中，16和32表现较好；更大的块会显著损害性能，因为序列可能比块还短。实践中，我们发现块大小16已足够大，能有效利用 GPU，同时又足够小，可在多数工作负载中避免严重内部碎片。因此，vLLM 将默认块大小设为16。

**原图18图注译文**：消融实验。(a) Attention kernels 的延迟；(b) 不同块大小下的端到端延迟。图18a横轴为context length，纵轴为微秒，分别比较batch size 8与32时的vLLM/FasterTransformer；18b横轴为block size，纵轴为归一化延迟（秒/token）。

> **编者注**：16是这篇固定版本、所测硬件与工作负载下的选择，不是所有平台永远最优的页大小。也不能把“kernel慢20%–26%”改写成“全模型慢20%–26%”；反过来，系统吞吐更好也不能声称该kernel本身更快。

**编者图解 · 只看总空格数，能选出最快的块长吗？** 拿同一份九格历史，换四种分块方式。下面的一格仍然指一份 KV，边界越多，需要处理的块也越多。

<form class="rag-reel" id="block-size" tabindex="-1" aria-labelledby="block-size-title">
<div class="rag-toolbar">
<strong id="block-size-title">九个词怎么切？</strong>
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
<figure class="diagram" id="block-size-full" title="九个词怎么切？"><img src="assets/papers/block-size.svg" width="480" height="400" alt="每行都保存 9 个位置。块数和空槽数向不同方向变化。这个小例子只核算形状，没有测设备速度。" /></figure>
<p><strong>看尾部的空位，也数块边界</strong>每行都保存 9 个位置。块数和空槽数向不同方向变化。这个小例子只核算形状，没有测设备速度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="block-size-1" title="1 / 4　每块一格"><img src="assets/papers/block-size-1.svg" width="480" height="400" alt="一共要寻址 9 块，没有尾部空格。但每块内部只有一格可并行处理，映射也要处理 9 项。" /></figure>
<p><strong>每块一格</strong>一共要寻址 9 块，没有尾部空格。但每块内部只有一格可并行处理，映射也要处理 9 项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="block-size-2" title="2 / 4　每块四格"><img src="assets/papers/block-size-2.svg" width="480" height="400" alt="9 个位置用 3 块，第三块只用 1 格。多占 3 格，换来更少的表项。前两块都是完整块。" /></figure>
<p><strong>每块四格</strong>9 个位置用 3 块，第三块只用 1 格。多占 3 格，换来更少的表项。前两块都是完整块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="block-size-3" title="3 / 4　每块八格"><img src="assets/papers/block-size-3.svg" width="480" height="400" alt="表项减到 2 个，第一块完整，第二块空 7 格。若此时分支，首块可原样共用。" /></figure>
<p><strong>每块八格</strong>表项减到 2 个，第一块完整，第二块空 7 格。若此时分支，首块可原样共用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="block-size-4" title="4 / 4　每块十六格"><img src="assets/papers/block-size-4.svg" width="480" height="400" alt="仅一块也空 7 格，空位一样多，却没有一块填满。两条分支若在这里各自续写，就不能再保留一个共用的完整首块。" /></figure>
<p><strong>每块十六格</strong>仅一块也空 7 格，空位一样多，却没有一块填满。两条分支若在这里各自续写，就不能再保留一个共用的完整首块。</p>
</div>
</div>
</form>

## 编者读后检查：三个不变量，比记一个加速倍数更有用

以下为独立教学补充，不属于原论文翻译。

### 1. 分块不能改变 softmax 的归一化范围

无论物理块如何排列，所有有效历史位置必须共享同一个归一化分母。自拟两块各一个位置，score分别为0与 $\log3$，value分别为0与4：全局权重为 $1/4,3/4$，输出为3。如果每块各做一次softmax再把输出相加，就会得到4，计算对象已经改变。

### 2. 共享的是相同前缀状态，不是相同字面 token

同一个词处于不同上下文/位置，其KV一般不同，不能仅凭 token ID 合并。共享尾块写入前必须保证独占，或执行写时复制；释放序列只是减少引用计数，只有计数归零才能回收物理块。以每块4个token为例，两条有6-token共同前缀的分支最初共享2块；分叉写入共享尾块后，完整首块仍共享，尾块各一份，总计3块，而不是4份完整副本。

### 3. 把算子速度、系统吞吐与用户延迟分开

更高显存利用率 → 更多可并行请求 → 权重读取更好摊销，是一种可能的收益链；一旦计算已经饱和，继续增加可容纳请求数不一定增加吞吐。用户还可能关心首token、后续token间隔与长尾等待；本论文的平均归一化延迟不能替它们给出服务承诺。

<details>
<summary>自测 · 页尾空槽、已知长度与平均延迟怎样骗人？</summary>

**自测与答案**：

- **每个请求尾部至多浪费一块，是否系统显存完全无浪费？** 不是。它约束的是这套增量KV分配中的尾块碎片，权重、临时激活、块表、预留池与调度状态仍需空间。
- **知道最终输出长度为何还不够？** 即便Oracle消除长度估计误差，整个未来区间仍可能提前预留，且连续分配仍有外部碎片；分页按需增长解决的是另一个维度。
- **请求数较多但输出长短差异很大，平均秒/token能否说明P99很好？** 不能，均值会掩盖尾部，且按请求归一化与按token加权不是同一个统计量。

</details>

## 版本、署名、许可与完整覆盖说明

**原作全名**：*Efficient Memory Management for Large Language Model Serving with PagedAttention*。

**全体作者**：Woosuk Kwon、Zhuohan Li、Siyuan Zhuang、Ying Sheng、Lianmin Zheng、Cody Hao Yu、Joseph E. Gonzalez、Hao Zhang、Ion Stoica。Kwon与Li为原文标注的共同贡献作者。原文机构为UC Berkeley、Stanford University、Independent Researcher与UC San Diego；这不表示任何机构认可本译文。

**固定版本**：[arXiv:2309.06180v1](https://arxiv.org/abs/2309.06180v1)，2023-09-12；[固定PDF](https://arxiv.org/pdf/2309.06180v1)。原文会议标识为SOSP ’23，2023-10-23–26，Koblenz, Germany；[DOI](https://doi.org/10.1145/3600006.3613165)。© 2023 Copyright held by the owner/author(s)。固定arXiv版本明确链接[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，本页依据该许可翻译；原PDF首页另有个人/课堂复制告示，第三方组件版权须尊重。本页不把那条有限复制告示误当作翻译授权来源。

**改动说明**：中文翻译与排版；按选定范围组织，保留原节号；原论文图像不复刊，翻译相关图注并保留图号，必要数值改排为文字/表格；表1完整转录；长公式为手机阅读分行；式(4)的分母问题与因果/尾块mask另作显式校读说明；“编者注”、原创图与末尾自测为新增内容。正文译文及本页编者贡献按CC BY 4.0提供，不施加与其冲突的附加限制。本译文不是论文作者或Stanford官方译文，不暗示背书；按许可按现状提供，不作准确性或适用性保证，具体免责以许可条款为准。

译文中的“我们”指论文作者；“编者注”是本页新增评论。课堂内容见[L10笔记](#/c/stanford-cs336-2026/lec/lec10?v=notes)，独立服务算例见[推理服务专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)。

**完整翻译的精确范围**：§3及§3.1（PDF pp.4–5，含跨页末段）、§§4.1–4.5（pp.5–8，含脚注1及相应图注）、§§6.1–6.3（pp.10–11）、§§7.1–7.2（p.12）。本固定PDF中§7.2在p.12已结束，p.13始于§7.3，不把后者算作已译核心。上述“完整”指这些选定节的全部正文，不是整篇论文全译。

**额外实际阅读与使用**：§2.1–2.2用于式(3)核对和prefill/decode解释；§4导言用于架构定位；§4.6与§5.1–5.2已读作实现背景，但不作为本页翻译范围；表1、图11用于§6.1实验配置。§7.3、§8及§9的部分内容亦已阅作边界核查，不据此声称翻译了这些节。§6.4–6.5可在原文选读，本页不扩写其实验结论。

**第三方边界**：不复制原图10借自参考文献[5]的整组示例，不发布论文PDF、数据集、模型权重、logo或代码镜像。CC BY只涵盖权利人有权许可的材料，不自动扩展至原文引用的第三方素材、ShareGPT/Alpaca数据内容、OPT/LLaMA模型、软件商标或服务条款。

**图解与读数**：新增的进站例、块表、概率格和排队时序为编者绘制与计算。采用论文原编号、原数值时在图旁注明；原研究的实验读数不代表其他硬件或当前软件版本。讲义引文见[本讲 Trace 406](https://cs336.stanford.edu/lectures/?trace=lecture_10&step=406)。
