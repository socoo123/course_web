---
title: 分片训练与恢复：第 7 号位置重启后归谁？
lectureId: ext08
source: 编者专题 · Rajbhandari 等 ZeRO v3；PyTorch 2.9 的 FSDP2、Distributed Checkpoint 与 Reproducibility
license: 自主讲解和原创状态图，非论文或框架文档译本。
status: 用小数组推演状态迁移与恢复条件，不是分布式保存、故障恢复或逐位重放的实测。关联讲述按 2026 年英文字幕定位，未核音。
---

# 分片训练与恢复：第 7 号位置重启后归谁？

**四张卡训练，停机后只剩三张。** 旧的 R0、R1、R2 三份文件都能打开，能不能各读回同名文件，接着做第 1001 步？

先找一个数。把一层的权重 `layer.weight` 简写成 W，它有 12 个位置，从 0 数到 11。原来四人各管三个。位置 7 在 R2 的中间；改成三人各管四个，**它要去 R1 的最右边**。若只读回同名文件，不但这格会走错，还会漏掉旧 R3 的最后三格。

但先别急着搬。上一轮前向时，四个人明明都读到了位置 7。为什么它还需要一个特定的人保管？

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

<form class="rag-reel" id="sh-owner" tabindex="-1" aria-labelledby="sh-owner-title">
<div class="rag-toolbar">
<strong id="sh-owner-title">四个人都见过 W[7]，谁能改它？</strong>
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
<figure class="diagram" id="sh-owner-full" title="先找位置，再看持有人"><img src="assets/diagrams/sh-owner.svg" width="480" height="390" alt="旧 R2 管位置 6、7、8；新 R1 管 4、5、6、7，位置 7 从中间移到末尾。" /></figure>
<p><strong>先找位置，再看持有人</strong>图里的数字是全局位置，不是权重值。沿着 7 往下看，左右分界变了，位置本身没有变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-owner-1" title="1 / 4　认清十二个地址"><img src="assets/diagrams/sh-owner-1.svg" width="480" height="390" alt="四段边界为 0、3、6、9、12，第 7 号位置在第三段。" /></figure>
<p><strong>认清十二个地址</strong>在旧布局，R2 管区间 [6,9)。左端 6 算在内，右端 9 归下一位。因此 7 是 R2 本地编号 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-owner-2" title="2 / 4　临时把同一层交给四人"><img src="assets/diagrams/sh-owner-2.svg" width="480" height="390" alt="四份临时整层参数都包含位置 7，四行在第 7 号位置对齐。" /></figure>
<p><strong>临时把同一层交给四人</strong>为了算各自的数据，每个人都需要这一层。四个人临时都能读 W[7]，不代表有了四个独立的更新权。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-owner-3" title="3 / 4　用完，撤走整层副本"><img src="assets/diagrams/sh-owner-3.svg" width="480" height="390" alt="四行临时副本撤去，只剩各自的三格，7 仍在 R2。" /></figure>
<p><strong>用完，撤走整层副本</strong>用完一份副本，不会让这个位置从模型里消失。R2 手里的那一片还在，它的优化器历史也在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-owner-4" title="4 / 4　把同一地址的历史放到一起"><img src="assets/diagrams/sh-owner-4.svg" width="480" height="390" alt="R2 的 W、第一矩和第二矩各有 6、7、8 三个对应位置，三行的 7 对齐。" /></figure>
<p><strong>把同一地址的历史放到一起</strong>一个数要和它自己的历史一起更新。把 W[7] 配给位置 8 的历史，即使数组长度一样也会算错。</p>
</div>
</div>
</form>

## 1. 从第 999 步走到第 1000 步

把时间拨回故障前。第 999 次有效更新已经完成，W[7] 是 **18**。要再走一步，先从每人手里借齐这一层的参数。一路只盯三件东西：平常就在本地的一片、临时凑齐的一层，以及前向留给反向使用的中间结果。

先预测一下：前向后立刻释放整层副本，**省下的空间要用哪一次通信换回来**？

<form class="rag-reel" id="sh-live" tabindex="-1" aria-labelledby="sh-live-title">
<div class="rag-toolbar">
<strong id="sh-live-title">在 R2 上看，完整参数出现几次？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-5" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-5" />继续</label><label><input type="radio" name="seek" value="hold-6" />下一步</label></div>
<div class="rag-keys" style="--at:25s"><label><input type="radio" name="seek" value="hold-5" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="sh-live-full" title="把计算和保存接在一条线上"><img src="assets/shard-snapshot-lifecycle.svg" width="480" height="390" alt="本地分片常驻，前向和反向各借一次整层；更新后在同一边界保护快照，再写出并按协议发布。" /></figure>
<p><strong>把计算和保存接在一条线上</strong>上半张看谁同时活着，下半张看哪一版能保存。先播放到第三步：蓝色小片还在，但整层已经不在了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-live-1" title="1 / 6　平时只管三格"><img src="assets/diagrams/sh-live-1.svg" width="480" height="390" alt="R2 的持久片是位置 6 至 8，位置 7 的值是 18。" /></figure>
<p><strong>平时只管三格</strong>权重和对应的优化器历史有长期的保管人。R2 只有三格，不能拿它们冒充整个十二格的层。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-live-2" title="2 / 6　前向前借齐"><img src="assets/diagrams/sh-live-2.svg" width="480" height="390" alt="四段拼成十二格临时整层，本地三格仍保留。" /></figure>
<p><strong>前向前借齐</strong>All-gather 把四位所有者的片拼好。用整层算本地样本，产生反向要用的激活。这里把整层另画一行，表示另有存储。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-live-3" title="3 / 6　前向用完就还"><img src="assets/diagrams/sh-live-3.svg" width="480" height="390" alt="完整十二格退出，R2 的三格和反向要用的激活仍在。" /></figure>
<p><strong>前向用完就还</strong>释放这份临时存储本身不要求再发一次消息。省的是它从前向结束到反向开始之间占的空间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-live-4" title="4 / 6　反向前再借一次"><img src="assets/diagrams/sh-live-4.svg" width="480" height="390" alt="整层再次出现，旧激活和整层参数一起参与反向。" /></figure>
<p><strong>反向前再借一次</strong>还没走到更新，借回来的 W[7] 仍是 18。若前向后一直保留完整参数，这次就不必再取。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sh-live-5" title="5 / 6　把梯度送到更新者"><img src="assets/diagrams/sh-live-5.svg" width="480" height="390" alt="四位参与者对位置 7 的贡献为 3、7、11、15，经归约落到 R2。" /></figure>
<p><strong>把梯度送到更新者</strong>本地贡献不只为自己的三格计算。每块都交回对应所有者；最后一次使用结束的整层参数和梯度临时空间便可释放。</p>
</div>
<div class="rag-step" style="--at:25s">
<figure class="diagram" id="sh-live-6" title="6 / 6　只更新本地分片"><img src="assets/diagrams/sh-live-6.svg" width="480" height="390" alt="R2 收到平均梯度 9，更新后 W[7] 是 17，下一次收集将使用新版。" /></figure>
<p><strong>只更新本地分片</strong>各人只改自己的一段。等相关更新和依赖都完成，才有共同的第 1000 步边界。不能把某一张卡先算完当作全组都已完成。</p>
</div>
</div>
</form>

这是一种全分片数据并行的排法。ZeRO 的出发点是**各段不是每时每刻都要齐备**。论文用按需广播各片解释如何把一次收集分散到各层；图里按一组参数的 All-gather 画，表达的是同一个需求，不声称实现相同。按层借一次，每层只借自己的大小，不是每层都借全模型。

[第 8 讲 16:49–20:26：分开更新责任和梯度驻留](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-one) · [20:26–22:44：整层怎样借来再还](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-three) · [ZeRO §§5、7 的分片与生命周期](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=gather)

<details>
<summary>把这条时间线对回 PyTorch 2.9 的 FSDP2 契约</summary>

`fully_shard` 通常把参数沿第 0 维逐参数分片，用 DTensor 表示。按子模块自下向上分组，一次收集一组，反向把相应梯度做 Reduce-scatter。优化器应基于分片后的参数建立并更新。调用路径还要能触发相应钩子，不能跳开它们却期待自动收集。

这里显式取 `reshard_after_forward=True`。若为 `False`，前向后仍保留未分片参数，省去反向前那次收集。2.9 的 `None` 对非根模块通常选前者，对根模块选后者；还可在满足整除等要求时选用更小的分片组。前向后重新登记本地片、释放未分片存储，与梯度的归约分片是两件事。释放不意味着分配器必然立刻把内存还给设备。

第一次收集得等上一步更新写完。下一层参数可以预取，但通信、计算与释放的顺序要跟着真实依赖走。[课堂 21:14–24:57 的双卡走读和预取](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fsdp) · [预取能遮住几毫秒](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=overlap)

</details>

### W[7] 怎么从 18 走到了 17？

把 A、B、C、D 当成四段，每段三格。位置 7 是 C 的中间一格。沿用[上一章的 C 列](#/c/stanford-cs336-2026/lec/ext07?v=notes&section=cc-reduce)，四个人在这一格的局部平均梯度分别是 3、7、11、15。这里每个人处理的有效样本一样多、每个样本等权。只用 R2 自己的 11 会怎样？

<form class="rag-reel" id="sh-update" tabindex="-1" aria-labelledby="sh-update-title">
<div class="rag-toolbar">
<strong id="sh-update-title">R2 拿到的是 11、36，还是 9？</strong>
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
<figure class="diagram" id="sh-update-full" title="同一格里的三种数"><img src="assets/diagrams/sh-update.svg" width="480" height="390" alt="四份贡献合为 36，平均为 9，第一矩从 7 到 8，第二矩从 65 到 73，权重从 18 到 17。" /></figure>
<p><strong>同一格里的三种数</strong>36 是总和，9 是交给优化器的数，17 是更新后的权重。把它们标在不同的行，才知道该保存哪一个。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-update-1" title="1 / 4　四份贡献都要算"><img src="assets/diagrams/sh-update-1.svg" width="480" height="390" alt="对全局位置 7，R0、R1、R2、R3 分别给出 3、7、11、15。" /></figure>
<p><strong>四份贡献都要算</strong>R2 的 11 是其中一份。所有者的意思是最后由它更新，不是只让它的数据参与计算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-update-2" title="2 / 4　先合并，再按目标缩放"><img src="assets/diagrams/sh-update-2.svg" width="480" height="390" alt="四份之和为 36，等权平均为 9，结果归 R2。" /></figure>
<p><strong>先合并，再按目标缩放</strong>若只拿 11，第一矩会算成 9 而不是 8。若通信已经给出平均，则不能再除一次 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-update-3" title="3 / 4　把历史也推进一步"><img src="assets/diagrams/sh-update-3.svg" width="480" height="390" alt="把 7 与 9 平均得 8，把 65 与 81 平均得 73。" /></figure>
<p><strong>把历史也推进一步</strong>让两种历史各保留一半旧值。第二格接收的是梯度的平方 81，不是 9，也不是更新后的第一矩的平方。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-update-4" title="4 / 4　一起落在新边界上"><img src="assets/diagrams/sh-update-4.svg" width="480" height="390" alt="取折合系数八分之一，第一矩 8 对应改动 1，W 从 18 变成 17。" /></figure>
<p><strong>一起落在新边界上</strong>现在把 17、8、73 记在同一个位置 7 下。稍后三人重启时，这三个值要一起去新的所有者。</p>
</div>
</div>
</form>

<details>
<summary>这一步的缩放和更新约定，哪些不是 Adam 的默认值？</summary>

只为让数字可口算，取两个衰减因子都为 $1/2$，不加权重衰减。设 $g$ 是有效平均梯度，$m,v$ 是未做偏差校正的一阶、二阶原始矩。已知这一格的旧状态和本次更新中乘在新 $m$ 上的**折合系数**，例子算的是：

$$
\begin{aligned}
g&=(3+7+11+15)/4=9,\\
m'&=(7+9)/2=8,\\
v'&=(65+9^2)/2=73,\\
W'&=18-\tfrac18\times8=17.
\end{aligned}
$$

最后的 $1/8$ 是把这一步该位置的学习率、偏差校正、含二阶矩的分母等合到一起后**给定**的乘数，不是全局学习率，也不是以后各步不变的常数。完整更新见[一阶矩和二阶矩](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-moments)与[校正后怎样算一步](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-step)。全分片不规定优化器必须选哪组系数。

</details>

## 2. 本地片才 2 GiB，为什么给 6 GiB 还不够？

把刚才的十二格换回大模型，数一数前向中间同时活着的东西。假设持久训练状态总共 8 GiB，平均分四份。当前组的完整参数另占 1 GiB，激活占 3 GiB，已经预取的下一组占 0.5 GiB，独立临时缓冲再占 0.25 GiB。每一项都是独立存储。

**如果取消预取，这一刻就能塞回 6 GiB 吗？**

<form class="rag-reel" id="sh-peak" tabindex="-1" aria-labelledby="sh-peak-title">
<div class="rag-toolbar">
<strong id="sh-peak-title">先画预算线，再把同一时刻的对象放上去</strong>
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
<figure class="diagram" id="sh-peak-full" title="不是每项都能除以四"><img src="assets/diagrams/sh-peak.svg" width="480" height="390" alt="持久片 2、整组 1、激活 3、预取 0.5、缓冲 0.25，共 6.75 GiB。撤掉预取仍有 6.25。" /></figure>
<p><strong>不是每项都能除以四</strong>虚线是 6 GiB。盯着每条色带的右端，哪一步第一次越界？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-peak-1" title="1 / 5　先算长期保留的部分"><img src="assets/diagrams/sh-peak-1.svg" width="480" height="390" alt="总共 8 GiB 分成四片，本地 2 GiB。" /></figure>
<p><strong>先算长期保留的部分</strong>分片确实省了空间。问题在于，下一次算子执行时还会有什么一起留在这里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-peak-2" title="2 / 5　装入整组和激活"><img src="assets/diagrams/sh-peak-2.svg" width="480" height="390" alt="2 加 1 加 3 已经到 6 GiB，刚好碰到预算线。" /></figure>
<p><strong>装入整组和激活</strong>激活不会因为权重切成四片就自动缩成四分之一。现在已经没有余量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-peak-3" title="3 / 5　下一组提前抵达"><img src="assets/diagrams/sh-peak-3.svg" width="480" height="390" alt="预取再加 0.5，右端到 6.5 GiB。" /></figure>
<p><strong>下一组提前抵达</strong>提早取回有机会减少等待，却把两个组的存活区间叠在了一起。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-peak-4" title="4 / 5　再给通信留独立空间"><img src="assets/diagrams/sh-peak-4.svg" width="480" height="390" alt="独立缓冲再占 0.25，达到 6.75 GiB。" /></figure>
<p><strong>再给通信留独立空间</strong>这只是一个同时存活的时刻。即使不计其他开销，整步峰值也不会低于它。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sh-peak-5" title="5 / 5　只撤掉预取，仍然超出"><img src="assets/diagrams/sh-peak-5.svg" width="480" height="390" alt="少去 0.5，保留 0.25 缓冲，右端落在 6.25 GiB。" /></figure>
<p><strong>只撤掉预取，仍然超出</strong>可能多等了一次，问题仍没解决。接着要看能否减小分组、缩短激活寿命或安排真实的存储复用。</p>
</div>
</div>
</form>

<details>
<summary>怎样算整步的峰值，而不是把五个各自的最大值相加？</summary>

按同一时刻、实际不重叠的存储来数。$S$ 是本地长期状态，$U(t)$ 是当前和预取的临时完整参数，$A(t)$ 是激活，$C(t)$ 包括临时梯度及通信、计算缓冲，$R(t)$ 是尚未计入的分配器额外占用等。这里的 $t$ 是步内时刻。

$$
\begin{aligned}
M(t)&=S+U(t)+A(t)+C(t)+R(t),\\
M_{\rm peak}&=\max_t M(t).
\end{aligned}
$$

$1\,\mathrm{GiB}=2^{30}$ 字节。若完整参数和分片真的复用同一段存储，就不能重复计费；若另开缓冲，不能当作免费。取消预取后还要重新检查其他时刻。总空闲量够，也可能找不到需要的连续空间。[ZeRO 的临时缓冲与碎片](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=buffers)

分组太大，临时整组太大；太小，通信启动多，有效带宽可能变差。预取太远会同时保留多个组。梯度累积时推迟同步可能让完整梯度多留一阵；激活重算可以少留激活，却要多算，有时还要重新取参数。重算用的激活检查点和重启用的训练检查点目的不同。[课堂 22:44–24:57](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=overlap) · [A2 自己的精度和调度要求](#/c/stanford-cs336-2026/lab/a2-systems?v=zh)

</details>

## 3. 这四份文件属于同一个时刻吗？

回到 W[7]。若权重是新值 17，历史却还是 7、65，这三项各自都能读，形状也对。可刚算完的明明是 **17、8、73**。把四个人最新的文件放在一起，也可能遇到完全相同的错。

约定检查点编号是**已完成的有效参数更新次数**。本次选择第 1000 次更新及相应的调度推进已完成、下一批尚未用于训练的间隙。这里的同一时刻是逻辑边界，不要求所有机器在同一个物理瞬间写完。

<form class="rag-reel" id="sh-fence" tabindex="-1" aria-labelledby="sh-fence-title">
<div class="rag-toolbar">
<strong id="sh-fence-title">在哪里切一刀，才不会把两步拼在一起？</strong>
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
<figure class="diagram" id="sh-fence-full" title="对齐的是版本，不是落盘时间"><img src="assets/diagrams/sh-fence.svg" width="480" height="390" alt="四个 rank 都要取第 1000 版；位置 7 的权重和两份历史必须同时为 17、8、73。" /></figure>
<p><strong>对齐的是版本，不是落盘时间</strong>先沿竖线检查四位保管人，再把其中一格打开，看看权重和两份历史是否也同时过了线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-fence-1" title="1 / 4　一人还没完成"><img src="assets/diagrams/sh-fence-1.svg" width="480" height="390" alt="R0、R1、R3 到达 1000，R2 仍在 999。" /></figure>
<p><strong>一人还没完成</strong>如果现在各取最新，第三段仍是旧值。即使每份都能打开，全局也不是第 1000 步的结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-fence-2" title="2 / 4　还有一种混代藏在本地"><img src="assets/diagrams/sh-fence-2.svg" width="480" height="390" alt="R2 的权重已经是 17，第一矩和第二矩还在旧值 7、65。" /></figure>
<p><strong>还有一种混代藏在本地</strong>只等到权重写完不够。优化器、设备上的归约和更新都得满足这次取快照的依赖。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-fence-3" title="3 / 4　同一位置的三项都推进"><img src="assets/diagrams/sh-fence-3.svg" width="480" height="390" alt="位置 7 成为 17、8、73，四段可以对齐在同一版。" /></figure>
<p><strong>同一位置的三项都推进</strong>还要让学习率进度、数据和随机流指向同一个继续点。没有这些，下一次训练仍可能换了起跑线。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-fence-4" title="4 / 4　把下一步的入口一起固定"><img src="assets/diagrams/sh-fence-4.svg" width="480" height="390" alt="四片同属 1000，下一位置 1024，R3 的示例随机流已抽三次，下一步为 1001。" /></figure>
<p><strong>把下一步的入口一起固定</strong>在保护好这份状态以前，不允许后来的训练改写它。这里的保护是隔离快照，不是关闭求导。图里的两支指针，稍后会分别拿来找数据和抽签。</p>
</div>
</div>
</form>

用一张清单描述这一刀。只保留能推理的权重，不一定能做下一次相同的更新。[先修：同一个权重，为什么下一步走向不同](#/c/stanford-cs336-2026/lec/bridge06?v=notes&section=resume-mark)

| 要对齐的状态 | 要能回答的问题 |
| --- | --- |
| 模型 $W_t$ | 参数和模型缓冲是否完整？结构与分词器是否仍给同一编号相同含义？ |
| 优化器 $O_t$ | 每格历史、参数组、步数、需要的高精度主权重还配得上吗？ |
| 训练进度 $H_t$ | 下一学习率、调度器、精度缩放器和跳步逻辑从哪继续？ |
| 数据 $D_t$ | 用的是哪版数据、哪种打乱与打包状态？下一份未消费的数据在哪？ |
| 随机状态 $R_t$ | 哪些随机流已用到哪里，分别归哪个进程、设备或工作线程？ |
| 布局和版本 $G_t$ | 哪个逻辑参数、什么形状与类型、哪些区间、何种训练配置和存储格式？ |

可以把它们合记为 $\mathcal C_t=(W_t,O_t,H_t,D_t,R_t,G_t)$。这是应用要解释的状态，不是框架自动从权重猜出来的内容。数据读过几批、优化器尝试过几次、参数真正更新几次，在溢出跳步时可能是不同的数。[三种进度怎样分开](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-clock)

### 已经算了半步，能不能只存一个步号？

<form class="rag-reel" id="sh-micro" tabindex="-1" aria-labelledby="sh-micro-title">
<div class="rag-toolbar">
<strong id="sh-micro-title">四个微批只做完两个，重启时还欠什么？</strong>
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
<figure class="diagram" id="sh-micro-full" title="半步里已经有了算过的量"><img src="assets/diagrams/sh-micro.svg" width="480" height="390" alt="四个等权微批依次贡献 1、5、9、13。中间断点需要保留和 6 及计数 2，完整平均是 7。" /></figure>
<p><strong>半步里已经有了算过的量</strong>另取一个四微批的小反例。先想想，丢掉前两个梯度，只把最后两个跑完，平均数会变成多少？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-micro-1" title="1 / 4　头两个已经消费"><img src="assets/diagrams/sh-micro-1.svg" width="480" height="390" alt="前两个数合计 6，累计分母为 2，下一项是 9。" /></figure>
<p><strong>头两个已经消费</strong>有效更新数还没加一，数据却已经往前走了两格。步号里找不到这个 6。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-micro-2" title="2 / 4　只留下步号和剩下的两项"><img src="assets/diagrams/sh-micro-2.svg" width="480" height="390" alt="丢掉 1、5 的贡献，只平均 9 和 13，得到 11。" /></figure>
<p><strong>只留下步号和剩下的两项</strong>程序能继续向前走，但这次优化已经换了目标。把分母硬改成 4 也只能得到 5.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-micro-3" title="3 / 4　把累计量带过断点"><img src="assets/diagrams/sh-micro-3.svg" width="480" height="390" alt="保存和 6、计数 2，继续加 9、13，和为 28，共四份。" /></figure>
<p><strong>把累计量带过断点</strong>还要保留当前微步、缩放状态、消费位置和随机流，明确哪些通信已经完成。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-micro-4" title="4 / 4　到真正的步间边界再保存"><img src="assets/diagrams/sh-micro-4.svg" width="480" height="390" alt="四份均值为 7，做完更新后不再欠前半步的累积量。" /></figure>
<p><strong>到真正的步间边界再保存</strong>没有可靠的步内恢复协议，就选更新间隙保存。若回退到更早的整步，必须从那一整步的数据和随机状态重新开始。</p>
</div>
</div>
</form>

## 4. 从什么时候起，训练可以继续写？

假设第 1000 步的保存已经发起。后台先复制 W[7] = 17，训练随即做完第 1001 步，改写了同一格历史。如果后台现在才读取历史，磁盘上将出现一份谁都没有真正训练过的模型。**把活张量的引用交给后台线程，不等于复制了一份状态。**

<form class="rag-reel" id="sh-copy" tabindex="-1" aria-labelledby="sh-copy-title">
<div class="rag-toolbar">
<strong id="sh-copy-title">副本稳定、写出成功、可以恢复，是同一个事件吗？</strong>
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
<figure class="diagram" id="sh-copy-full" title="两条时间线，三道界线"><img src="assets/diagrams/sh-copy.svg" width="480" height="390" alt="先将第 1000 版复制成不受训练修改影响的副本，训练可推进；后台写出成功后，另按存储协议发布。" /></figure>
<p><strong>两条时间线，三道界线</strong>蓝色是还会改的活状态，绿色是隔离后的快照。先找出允许改写原件的最早位置，再找允许读新代的位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-copy-1" title="1 / 5　只交出引用"><img src="assets/diagrams/sh-copy-1.svg" width="480" height="390" alt="后台指针仍指向训练正在用的第 1000 版，尚无独立副本。" /></figure>
<p><strong>只交出引用</strong>调用返回只说明这次调用按其契约走到了返回点。若自定义复制还在进行，就不能把原状态改掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-copy-2" title="2 / 5　过早改写会把两版混在一起"><img src="assets/diagrams/sh-copy-2.svg" width="480" height="390" alt="先复制旧权重，活历史随训练推进到 1001，后台再读就混代。" /></figure>
<p><strong>过早改写会把两版混在一起</strong>这是错误分支。即使最后所有写操作都成功，这一代也没有一致边界。回到同一步重新考虑保护次序。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-copy-3" title="3 / 5　等到副本真正独立"><img src="assets/diagrams/sh-copy-3.svg" width="480" height="390" alt="第 1000 版的权重、历史和应用状态全部复制完成，和活状态分开。" /></figure>
<p><strong>等到副本真正独立</strong>这叫暂存完成，也就是 staging 安全点。任何后续训练写入都不再改变待保存的副本。此刻还没有写完检查点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-copy-4" title="4 / 5　训练推进，后台仍写旧版"><img src="assets/diagrams/sh-copy-4.svg" width="480" height="390" alt="活状态已经到 1001，独立副本仍是 1000，写出进行中。" /></figure>
<p><strong>训练推进，后台仍写旧版</strong>允许重叠的是互不破坏的两件事。暂存占主机内存，复制占互连，后台写还在用存储带宽。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sh-copy-5" title="5 / 5　拿到写出结果，再按约定发布"><img src="assets/diagrams/sh-copy-5.svg" width="480" height="390" alt="保存成功后检查本代全部必要内容，满足应用和存储要求才把 1000 列为可恢复。" /></figure>
<p><strong>拿到写出结果，再按约定发布</strong>最终保存也可能失败。即使成功，应用怎么让读者看见这一代、在何种故障下仍可靠，都要另有依据。</p>
</div>
</div>
</form>

<details>
<summary>PyTorch 2.9 DCP 的两个完成点，到底能证明什么？</summary>

分布式检查点工具 DCP 的 `AsyncStager` 要求产生不受后续训练修改影响的表示。复制可以同步完成，也可以由调用者在自定义的安全点同步。走异步暂存时，必须在**任何相关原状态可能被改写之前**满足相应的同步条件；这可能早于下一次参数更新，例如前向就会改模型缓冲。不能指望只挡住优化器就能保护所有状态。

这版文档同时列出 `AsyncSaveResponse` 的 `staging_completion`、`upload_completion`，以及 `async_save` 返回最终 Future 的说明与例子。要按具体版本和调用路径处理返回对象，不假定所有调用都给两个独立句柄。前者所指的本地复制完成不推出后者成功。检查最终结果、传播失败，最后一次保存后按接口要求收尾并关闭所用的暂存资源。限制在途快照数量，否则主机内存和输出队列会叠加。

</details>

### 如果还差一片没写成，能拿上一代的同一片来补吗？

<form class="rag-reel" id="sh-publish" tabindex="-1" aria-labelledby="sh-publish-title">
<div class="rag-toolbar">
<strong id="sh-publish-title">看起来最新的一行，不一定是可恢复的一行</strong>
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
<figure class="diagram" id="sh-publish-full" title="先筛完整代，再选最近的"><img src="assets/diagrams/sh-publish.svg" width="480" height="390" alt="999、1000 都已完成，1001 缺第三片。选择兼容且已发布的 1000，不从相邻行借一格。" /></figure>
<p><strong>先筛完整代，再选最近的</strong>一行是一代，四格表示四片逻辑内容，不保证磁盘上恰有四个物理文件。最右一格是应用记录。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-publish-1" title="1 / 4　旧代先留着"><img src="assets/diagrams/sh-publish-1.svg" width="480" height="390" alt="999 已经发布，1000 只写好前两片。" /></figure>
<p><strong>旧代先留着</strong>保护好一份内存副本，还不能删掉唯一可靠的旧代。此时重启只能退到完整旧代。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-publish-2" title="2 / 4　四片齐也要检查其余条件"><img src="assets/diagrams/sh-publish-2.svg" width="480" height="390" alt="1000 的四片已到，元数据或发布仍未完成。" /></figure>
<p><strong>四片齐也要检查其余条件</strong>确认所需写入结果、布局说明、应用状态与存储条件。所有人都走到屏障，不等于数据已经可靠落盘。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-publish-3" title="3 / 4　正式纳入可恢复集合"><img src="assets/diagrams/sh-publish-3.svg" width="480" height="390" alt="1000 通过检查并发布，成为当前可选的最近一代。" /></figure>
<p><strong>正式纳入可恢复集合</strong>如果系统允许，写到独立代，再按约定发布可见记录。这个发布动作是示例协议，不是 DCP 对所有存储的承诺。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-publish-4" title="4 / 4　下一代中途失败"><img src="assets/diagrams/sh-publish-4.svg" width="480" height="390" alt="1001 缺 R2 的片，读者退回已完成的 1000，不拼装 1001。" /></figure>
<p><strong>下一代中途失败</strong>失败要能被报告。把 1000 的 R2 片挪上去会混代；本例从 1000 恢复，就要重新执行没有保存下来的工作。</p>
</div>
</div>
</form>

约定相同的更新号、检查点代号和参加者，等归约与设备依赖满足，保护同一版，再写出各自内容。检查齐全并且在所选故障模型下满足存储要求，才发布本代。**屏障只协调参与者**，不能替文件刷盘、跨文件原子提交或保证副本能熬过某类故障。对象存储、共享文件系统和本地盘的发布与保留条件不能混用。

## 5. 第 1000 版在四人手里，怎样读到三人手里？

现在真要重启了。三人都从已发布、可信且相容的第 1000 版恢复。为了一眼看出读错位置，给十二个权重填入这一版的值：`10, 11, …, 21`。位置号从零起，所以 W[7] 仍然是 **17**。

先区分三件事：`layer.weight` 说明这是什么；`[4,8)` 说明这次要其中哪一段；旧 R1 的文件只说明曾经把哪部分存在哪里。

<form class="rag-reel" id="sh-target" tabindex="-1" aria-labelledby="sh-target-title">
<div class="rag-toolbar">
<strong id="sh-target-title">同名文件，为什么装不满新的 R1？</strong>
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
<figure class="diagram" id="sh-target-full" title="文件名不能当地址"><img src="assets/diagrams/sh-target.svg" width="480" height="390" alt="旧 R1 只有位置 3、4、5；新 R1 要 4、5、6、7，需要从旧 R1 和旧 R2 分别读取两格。" /></figure>
<p><strong>文件名不能当地址</strong>先画新 R1 的四个槽，再去旧布局找对应内容。哪一个旧值要跳过？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-target-1" title="1 / 4　错把旧 R1 全部塞进来"><img src="assets/diagrams/sh-target-1.svg" width="480" height="390" alt="旧 R1 的值 13、14、15 只有三个，第一个还是不需要的 13。" /></figure>
<p><strong>错把旧 R1 全部塞进来</strong>13 对应位置 3，已经改归新 R0。硬塞到新 R1 的开头会错位，并且还少一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-target-2" title="2 / 4　先把目标建出来"><img src="assets/diagrams/sh-target-2.svg" width="480" height="390" alt="新 R1 按全局形状和布局为位置 4、5、6、7 留出四格。" /></figure>
<p><strong>先把目标建出来</strong>同名参数、类型和语义相容才继续。先有目标存储和分片描述，才知道该去哪里找重叠区间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-target-3" title="3 / 4　只读有交集的部分"><img src="assets/diagrams/sh-target-3.svg" width="480" height="390" alt="旧 R1 给出 14、15，旧 R2 给出 16、17，按全局位置填入四格。" /></figure>
<p><strong>只读有交集的部分</strong>不必为了这四个数，先在新 R1 物化全部十二个数。图只说逻辑需求，不保证存储恰好读四个数那么多字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-target-4" title="4 / 4　把读回的状态应用到对象"><img src="assets/diagrams/sh-target-4.svg" width="480" height="390" alt="新 R1 的状态字典含 14、15、16、17，应用后对应模型也持有这四格。" /></figure>
<p><strong>把读回的状态应用到对象</strong>把字典填好与让模型、优化器、调度器真的使用它，是两个需要分别确认的动作。</p>
</div>
</div>
</form>

<details>
<summary>对应 DCP 的原位加载、规范参数名与接口限制</summary>

1. 先选完整、相容且可信的一代，核对结构、分词器、数据和训练配置，建立新进程组、目标设备布局、模型与优化器。DCP 能按目标布局在加载时重分片，不代表能转换任意自定义对象和压缩格式。
2. 各参与者传给 `load` 的字典键集合要一致，缺键或不匹配可能报错甚至挂起。相同的键对应同一逻辑张量，但每人实际持有的局部区间可以不同。目标张量需要预先分配在目标设备上。
3. 分布式 `get_state_dict` 使用**规范参数全名**（canonical FQN），按未并行化时的模型层次识别参数与缓冲，并把优化器持有的临时参数 ID 换回逻辑名。名字相同仍要核对全局形状、数据类型、参数分组与语义。`set_state_dict` 对分片表示和优化器键有要求，应在反向之前或优化器完成更新之后调用。
4. 传入受支持的 Stateful 对象时，DCP 按协议调用相应的状态导出和应用方法。传入原始字典时，要把结果按对应接口装回根模块和优化器，不能跳过加载后处理与非张量状态。恢复调度、数据与随机状态，避免初始化在恢复后额外消耗目标随机流。
5. 2.9 文档不保证不同 PyTorch 版本之间保存的状态字典向后兼容，部分接口仍是实验性的。固定格式、应用结构和软件版本，再验证目标组合。只加载可信检查点，尤其不要忽视非张量对象的反序列化风险。

</details>

### 整个 4 → 3 的搬运，要读几段？

沿着同一条 0 到 12 的尺子，上方每隔三格切一下，下方每隔四格切一下。先猜：旧 R2 那三格里，**8 到底跟 7 走，还是跟 9 走**？

<form class="rag-reel" id="sh-reshard" tabindex="-1" aria-labelledby="sh-reshard-title">
<div class="rag-toolbar">
<strong id="sh-reshard-title">切口在 3、6、9，目标在 4、8，沿哪些位置搬？</strong>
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
<figure class="diagram" id="sh-reshard-full" title="上下两把尺，共六段交集"><img src="assets/diagrams/sh-reshard.svg" width="480" height="390" alt="旧四段每段三格，新三段每段四格。六段长度依次是 3、1、2、2、1、3。" /></figure>
<p><strong>上下两把尺，共六段交集</strong>一列始终是同一个全局位置。中间的小段由两套切口一起决定，向下读就知道它去了谁家。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-reshard-1" title="1 / 5　先认旧片和新片"><img src="assets/diagrams/sh-reshard-1.svg" width="480" height="390" alt="旧片边界 0、3、6、9、12；新片边界 0、4、8、12。" /></figure>
<p><strong>先认旧片和新片</strong>只换所有者，不换数组位置。每个目标格都必须填一次，不能多也不能少。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-reshard-2" title="2 / 5　新 R0：三加一"><img src="assets/diagrams/sh-reshard-2.svg" width="480" height="390" alt="旧 R0 给 [0,3)，旧 R1 给 [3,4)，得到 10、11、12、13。" /></figure>
<p><strong>新 R0：三加一</strong>第一处旧边界是 3，新 R0 却要读到 4 之前。最后一格正是同名文件里没有的 13。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-reshard-3" title="3 / 5　新 R1：二加二"><img src="assets/diagrams/sh-reshard-3.svg" width="480" height="390" alt="旧 R1 给 [4,6)，旧 R2 给 [6,8)，得到 14、15、16、17。" /></figure>
<p><strong>新 R1：二加二</strong>沿 7 往下，17 在新 R1 的最后一格。沿 8 往下，它不在这一片里，因为右端不包含 8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-reshard-4" title="4 / 5　新 R2：一加三"><img src="assets/diagrams/sh-reshard-4.svg" width="480" height="390" alt="旧 R2 给 [8,9)，旧 R3 给 [9,12)，得到 18、19、20、21。" /></figure>
<p><strong>新 R2：一加三</strong>18 从旧 R2 来。即使现在没有 R3 这个进程，也必须能读到它原先负责的那三格。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="sh-reshard-5" title="5 / 5　逐列验收，不只验总数"><img src="assets/diagrams/sh-reshard-5.svg" width="480" height="390" alt="十二个位置各覆盖一次；位置 7 归新 R1，位置 8 归新 R2，旧 R2 被切开。" /></figure>
<p><strong>逐列验收，不只验总数</strong>六段长度合起来是 12。再逐列检查身份和值，才能排除漏一格又重复另一格的假通过。</p>
</div>
</div>
</form>

| 新所有者和目标区间 | 从旧布局取哪些全局位置 | 得到的权重 |
| --- | --- | --- |
| R0 `[0,4)` | 旧 R0 `[0,3)` + 旧 R1 `[3,4)` | 10，11，12，13 |
| R1 `[4,8)` | 旧 R1 `[4,6)` + 旧 R2 `[6,8)` | 14，15，16，17 |
| R2 `[8,12)` | 旧 R2 `[8,9)` + 旧 R3 `[9,12)` | 18，19，20，21 |

<details>
<summary>交集怎么算？两端都是局部数组时从哪里起读？</summary>

旧片是 $[a,b)$，目标是 $[c,d)$。交集的起止为 $u=\max(a,c)$、$v=\min(b,d)$。只有 $u<v$ 才要搬，长度为 $v-u$，从旧片偏移 $u-a$ 读，写到新片偏移 $u-c$。

例如旧 R2 的 $[6,9)$ 和新 R1 的 $[4,8)$ 重叠 $[6,8)$。从旧片偏移 0 读 2 格，写进新片偏移 2、3。旧 R2 的偏移 2 即全局位置 8，另送到新 R2 的偏移 0。注意这里是**六个逻辑交集**，不是对物理文件数、读请求数或框架规划器的承诺。

</details>

### 有一行不能切成三份

<form class="rag-reel" id="sh-moments" tabindex="-1" aria-labelledby="sh-moments-title">
<div class="rag-toolbar">
<strong id="sh-moments-title">搬走 17，哪两格历史要跟着它？</strong>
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
<figure class="diagram" id="sh-moments-full" title="按参数位置搬，按状态类型恢复"><img src="assets/diagrams/sh-moments.svg" width="480" height="390" alt="位置 7 的三项是 17、8、73，新 R1 同时接住它们。标量步数 1000 不做区间分割。" /></figure>
<p><strong>按参数位置搬，按状态类型恢复</strong>把新 R1 的四列放大。若给 17 配上前一列的历史，张量形状还会报错吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-moments-1" title="1 / 4　先放权重"><img src="assets/diagrams/sh-moments-1.svg" width="480" height="390" alt="新 R1 的位置 4、5、6、7 对应 14、15、16、17。" /></figure>
<p><strong>先放权重</strong>前两格来自旧 R1，后两格来自旧 R2。下面两行的切口也要跟着同一组逻辑位置走。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-moments-2" title="2 / 4　再放一阶历史"><img src="assets/diagrams/sh-moments-2.svg" width="480" height="390" alt="四格第一矩依次为 5、6、7、8，17 对应 8。" /></figure>
<p><strong>再放一阶历史</strong>优化器内部对象的编号可能在重建后改变。按逻辑参数名和全局位置配对，不要按新对象创建顺序猜。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-moments-3" title="3 / 4　补齐二阶历史"><img src="assets/diagrams/sh-moments-3.svg" width="480" height="390" alt="第二矩依次为 34、45、58、73，最后一列为 17、8、73。" /></figure>
<p><strong>补齐二阶历史</strong>这三项合在一起才是我们追踪的第 7 号位置。给它错接 58，下一次分母就可能变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-moments-4" title="4 / 4　单独恢复标量"><img src="assets/diagrams/sh-moments-4.svg" width="480" height="390" alt="本例参数的标量步数恢复为 1000，不是切成三个分数。" /></figure>
<p><strong>单独恢复标量</strong>逐元素的历史按对应区间切。标量、参数组超参数、调度进度按各自定义恢复，不能套用同一把尺。</p>
</div>
</div>
</form>

为了逐格查错，给这份教学快照的位置 $j$ 填上 $W[j]=10+j$、$m[j]=1+j$、$v[j]=(1+j)^2+9$，与上面算过的 7 号位置相符。其他格用的是便于辨认的样例值，不是一次真实训练的输出。步数在这个例子里是整项；不同优化器的状态结构要分别解释。

## 6. 十二个位置都对，下一批就对了吗？

假定当前数据段从第 985 次更新开始使用，每次有效更新消费 64 个样本，期间没有跳步。第 1000 次更新结束，正好用完 $16\times64=1024$ 个。数据管线却早已替下一次训练读了 32 个。**恢复是从 1024 还是从 1056 开始？**

<form class="rag-reel" id="sh-cursor" tabindex="-1" aria-labelledby="sh-cursor-title">
<div class="rag-toolbar">
<strong id="sh-cursor-title">已经读进队列，不等于已经用来更新</strong>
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
<figure class="diagram" id="sh-cursor-full" title="两支指针相差 32 个位置"><img src="assets/diagrams/sh-cursor.svg" width="480" height="390" alt="训练使用到 1024 之前，预取到 1056 之前；下一批应从 1024 开始。" /></figure>
<p><strong>两支指针相差 32 个位置</strong>只画位置 960 到 1088 之间的窗口。蓝色已经用过，橙色只是暂时放在队列里。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-cursor-1" title="1 / 4　先走完第 1000 次更新"><img src="assets/diagrams/sh-cursor-1.svg" width="480" height="390" alt="区间 960 到 1024 已消费，下一位置是 1024。" /></figure>
<p><strong>先走完第 1000 次更新</strong>这里和参数切片一样，区间不含右端。最后一条已用样本是 1023。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-cursor-2" title="2 / 4　预取指针走得更快"><img src="assets/diagrams/sh-cursor-2.svg" width="480" height="390" alt="数据管线又取了 1024 至 1055，队列有 32 条，下一次读取从 1056 开始。" /></figure>
<p><strong>预取指针走得更快</strong>两支指针都是真的，只是回答不同的问题。参数还没有从这 32 条样本里学到东西。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-cursor-3" title="3 / 4　把读指针当成消费指针"><img src="assets/diagrams/sh-cursor-3.svg" width="480" height="390" alt="若在 1056 开始训练，未使用的 32 条会被跳过。" /></figure>
<p><strong>把读指针当成消费指针</strong>这是一个可能不会报错的数据缺口。模型、优化器、步数都能对上，样本却换了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-cursor-4" title="4 / 4　重建从 1024 开始的下一批"><img src="assets/diagrams/sh-cursor-4.svg" width="480" height="390" alt="下一批应覆盖 [1024,1088)，其中前 32 条曾经预取过。" /></figure>
<p><strong>重建从 1024 开始的下一批</strong>可以恢复队列，或者从消费边界重建它。如果预取时做了随机变换，仅有这个整数还不一定能重建相同内容。</p>
</div>
</div>
</form>

打乱缓冲、打包剩下的词元、过滤进度、混合数据源比例、工作线程队列、远程流偏移都可能影响下一批。数据版本或分词器改变时，同一个整数可能已经不是同一份内容。只承诺恢复后继续按某个分布采样，就不能说样本顺序得到了重放。

### 三个人仍然各拿八条，会少掉谁？

<form class="rag-reel" id="sh-batch" tabindex="-1" aria-labelledby="sh-batch-title">
<div class="rag-toolbar">
<strong id="sh-batch-title">保住全局批量，还要保住每个样本的份量</strong>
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
<figure class="diagram" id="sh-batch-full" title="从四人均分到三人不均分"><img src="assets/diagrams/sh-batch.svg" width="480" height="390" alt="原来四人各 16 共 64；直接少一个人只剩 48；按 22、21、21 重新分配才又是 64。" /></figure>
<p><strong>从四人均分到三人不均分</strong>一人原本每微批 8 条、累积两次。若局部设置不动，下一次更新的边界会停在什么位置？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-batch-1" title="1 / 4　原来四人各十六条"><img src="assets/diagrams/sh-batch-1.svg" width="480" height="390" alt="四张卡每人两段各八条，全局合计 64 条。" /></figure>
<p><strong>原来四人各十六条</strong>样本等权时，四个局部均值直接平均没有问题，因为每人代表的样本数一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-batch-2" title="2 / 4　少一人，配置不变"><img src="assets/diagrams/sh-batch-2.svg" width="480" height="390" alt="三人各十六条，共 48，若从 1024 连续取样，只覆盖到 1072 之前。" /></figure>
<p><strong>少一人，配置不变</strong>这里先连续取够一个全局批次再分给各人。下一步的消费边界提前了 16 条，批量和数据进度都变了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-batch-3" title="3 / 4　按余数重新分配"><img src="assets/diagrams/sh-batch-3.svg" width="480" height="390" alt="把 64 条按三人轮转，R0 得 22，R1、R2 各得 21。" /></figure>
<p><strong>按余数重新分配</strong>这是一种数学分配，需要能处理不等数量且通信次序相容的训练安排，并非框架会自动替你这么分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-batch-4" title="4 / 4　给每个样本等权"><img src="assets/diagrams/sh-batch-4.svg" width="480" height="390" alt="若只有 R0 的样本值为 1，逐样本平均为 22 除以 64，直接平均三个局部均值却是三分之一。" /></figure>
<p><strong>给每个样本等权</strong>要按各自的有效数量加权。三张卡不必同权；要对齐的是每一条有效样本的权重。</p>
</div>
</div>
</form>

等长且无额外剔除时，全局批量是 $B_{\rm global}=p\,B_{\rm local}\,a$，其中 $a$ 为累积次数。原来 $4\times8\times2=64$，现在 $3\times8\times2=48$。64 不是 3 的倍数，不能指望三个相同的整数份额加起来等于 64。若用掩码补齐，分母要排除无效项；按词元计损失则要按有效词元数加权。[对照不同分母的例子](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)

### 同样的种子，为什么 1027 号样本换了掩码？

假设本批从 1024 开始按批内次序轮转。1027 是第 4 条，旧四人时归 R3，换三人后归 R0。把每个人的随机流想成一卷依次读数的纸条。每人按收到的样本顺序，给每条样本抽一次，抽到小于 5 的数就保留这一格，否则遮掉。注意：**R0 在拿到 1027 之前，还得先替 1024 抽一次。**

<form class="rag-reel" id="sh-rng" tabindex="-1" aria-labelledby="sh-rng-title">
<div class="rag-toolbar">
<strong id="sh-rng-title">恢复的是随机流的起点，还是已经读到的地方？</strong>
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
<figure class="diagram" id="sh-rng-full" title="一条样本换了抽签人"><img src="assets/diagrams/sh-rng.svg" width="480" height="390" alt="R3 已用掉 4、1、8，下一张是 3；R0 接下来的两张是 6、8。位置 1027 由旧 R3 改归新 R0。" /></figure>
<p><strong>一条样本换了抽签人</strong>这两卷数字是手写示意，不是某个生成器的实测输出。先想想，重设初始种子与恢复当前位置有什么区别？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-rng-1" title="1 / 4　原来已经抽过三次"><img src="assets/diagrams/sh-rng-1.svg" width="480" height="390" alt="R3 的前三张 4、1、8 已经使用，接下来应抽 3。" /></figure>
<p><strong>原来已经抽过三次</strong>同样的种子只是让纸条从同一个起点展开。恢复时要知道下一张是哪张，不能只知道第一张。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-rng-2" title="2 / 4　误把重新播种当作恢复"><img src="assets/diagrams/sh-rng-2.svg" width="480" height="390" alt="从头开始得到 4，不是第 4 张的 3。" /></figure>
<p><strong>误把重新播种当作恢复</strong>这一次恰好都小于 5，掩码看起来没变。但随机流已经错位，不能只看一次掩码就宣称重放成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-rng-3" title="3 / 4　沿旧分配继续"><img src="assets/diagrams/sh-rng-3.svg" width="480" height="390" alt="四人轮转时 1027 给 R3，取它的下一张 3，这格保留。" /></figure>
<p><strong>沿旧分配继续</strong>同一环境下还得把这个样本分给同一卷纸条，并且保证在它之前消耗的张数相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-rng-4" title="4 / 4　换三人，样本去了 R0"><img src="assets/diagrams/sh-rng-4.svg" width="480" height="390" alt="R0 先为 1024 抽走 6，再为 1027 抽到 8，这格被遮掉。" /></figure>
<p><strong>换三人，样本去了 R0</strong>即使新 R0 精确恢复了旧 R0 的流，第一张 6 已给 1024 用掉，1027 轮到第二张 8。恢复了进程的状态，不代表恢复了每个样本的随机路径。</p>
</div>
</div>
</form>

实际要按使用情况盘点 Python、NumPy 全局与独立生成器、PyTorch CPU 与各设备、数据加载工作进程及框架自己的随机流。不能把 R0 状态广播成所有人的状态，更不能只写下 `seed + rank`。给随机性绑定稳定的样本和操作身份是一种设计方向，但还须处理重复抽样、层次、调用次序等，不是自动保证。

## 7. 哪一种「恢复成功」经得住比较？

把 17、8、73 搬对，把样本和随机流也对齐，是否一定能算出逐位一样的下一步？先看同一项求和，只改变括号。这里每做一次加法就舍入到二进制 32 位浮点数，使用舍入到最近值。

<form class="rag-reel" id="sh-replay" tabindex="-1" aria-labelledby="sh-replay-title">
<div class="rag-toolbar">
<strong id="sh-replay-title">连输入都完全一样，改一下求和次序会怎样？</strong>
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
<figure class="diagram" id="sh-replay-full" title="同三项，两条加法路径"><img src="assets/diagrams/sh-replay.svg" width="480" height="390" alt="一亿、负一亿和一在两种括号次序下分别得到 1 和 0。" /></figure>
<p><strong>同三项，两条加法路径</strong>输入和实数意义下的答案都相同。沿每条路经过两个加法节点，看看 1 在哪条路上消失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sh-replay-1" title="1 / 4　先让两个大数抵消"><img src="assets/diagrams/sh-replay-1.svg" width="480" height="390" alt="一亿加负一亿先得到零，右边还保留着 1。" /></figure>
<p><strong>先让两个大数抵消</strong>两个大数都能精确表示。先把它们相加，零也恰好能表示。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sh-replay-2" title="2 / 4　再加小数值"><img src="assets/diagrams/sh-replay-2.svg" width="480" height="390" alt="零再加一，这条路径最后得到 1。" /></figure>
<p><strong>再加小数值</strong>这里只比较加法顺序，权重、样本和随机数都没动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sh-replay-3" title="3 / 4　换括号，先把 1 加给负一亿"><img src="assets/diagrams/sh-replay-3.svg" width="480" height="390" alt="负一亿附近相邻浮点数相差 8，加一后舍入回负一亿。" /></figure>
<p><strong>换括号，先把 1 加给负一亿</strong>位置和输入都正确，但离可表示的下一个数还很远。这一次舍入已经把 1 抹掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sh-replay-4" title="4 / 4　最后再和正一亿相加"><img src="assets/diagrams/sh-replay-4.svg" width="480" height="390" alt="一亿加舍入后的负一亿得到 0；上一条路径为 1。" /></figure>
<p><strong>最后再和正一亿相加</strong>改变参与人数或归约路线可能改变这种分组。只看张量能加载，不能推出之后的计算逐位相同。</p>
</div>
</div>
</form>

这不是说换卡必然算错，而是要先说清在检验哪一种目标。

| 可以声明的目标 | 拿什么和不中断的路径对照 | 仍不能推出什么 |
| --- | --- | --- |
| 状态可加载 | 可信且完整的同一代；全局张量每个位置及其历史、形状、类型和参数组都对应 | 下一批相同 |
| 语义续训 | 上一项加上训练配方、下一学习率、全局批量和权重、数据进度、随机流策略 | 浮点轨迹逐位相同 |
| 精确重放 | 固定软件、布局、设备、数值和随机机制，从同一入口对照下一批、下一步和多步结果 | 任意版本、平台或人数都能重放 |

PyTorch 的加载时重分片主要解决第一行。它不替应用决定下一批，也不承诺跨版本、跨平台或 CPU 与 GPU 的逐位一致性。若验收只比带容差的数值，就报告数值一致的范围，不把它改称逐位相同。

<details>
<summary>设计一个能推翻错误恢复声明的小对照</summary>

- **结构**：列出该代必需的逻辑名、布局、值和配置，故意想象少一片或混进旧历史，检查标准能否发现它。
- **状态**：用上面的 4 → 3 逐格比 W、第一矩、第二矩和标量。不能拿不同布局下单个文件的摘要相等作判据。
- **边界**：核对第 1000 次有效更新、下一学习率、未消费样本起点 1024、微批与累计分母，不把尝试次数当完成次数。
- **轨迹**：在同一环境、同一布局下，比较不断开的路径与保存后重建、加载的路径。先比输入和随机选择，再比下一次更新及多步状态，事先说明逐位还是容差。
- **故障**：新一代不完整时，应该报告失败并选完整、相容的上一代。不允许从两代各凑几片。
- **弹性**：人数改变时，分开报告布局、全局批量和数据策略、随机流归属与轨迹差异。这套对照是验证设计，不是一次已经跑过的集群故障实验。

</details>

## 8. 不看图再回答一次

<details>
<summary>持久状态每卡 2 GiB，去掉 0.5 GiB 预取就够用 6 GiB 了吗？</summary>

仍有 2 + 1 + 3 + 0.25 = 6.25 GiB。还没计额外存储，别的时刻也可能更高。该算的是同一时刻的实际存活量。

</details>

<details>
<summary>四份文件都能打开，W[7] 也是 17，为什么仍能拒绝这次恢复？</summary>

若同时读到的是 7、65 而不是 8、73，权重与历史不同步。还要检查四片是否属于同一代、是否覆盖全局状态、必需的元数据及发布条件是否齐全。

</details>

<details>
<summary>暂存完成，能删除上一代唯一可靠的检查点吗？</summary>

不能。暂存只隔离后续训练修改，后台写出仍可能失败。即使保存成功，还须按存储和故障模型检查发布及保留条件。

</details>

<details>
<summary>四人变三人，位置 7 的 17、8、73 最终在哪？可以承诺精确重放吗？</summary>

在新 R1 的本地偏移 3。位置 8 已经属于新 R2。三项都正确只证明这个位置的状态接上了；还要核查其余状态、数据划分、随机流和数值路径。

</details>

<details>
<summary>只存步号 1000 和初始种子，能恢复下一批与 dropout 吗？</summary>

不能由这两项推出。步号不告诉你 1024 与 1056 哪个是消费边界，也不包含随机流消耗的位置、预取队列和变换状态。即便这些状态齐全，非确定性算子仍可能使结果改变。

</details>

## 来源、版本与范围

- Samyam Rajbhandari、Jeff Rasley、Olatunji Ruwase、Yuxiong He，[ZeRO: Memory Optimizations Toward Training Trillion Parameter Models](https://arxiv.org/abs/1910.02054v3)，v3，2020-05-13，§§3–5、6.2、7。这里区分分片、临时工作集与通信，阶段公式和实验边界见[第 8 讲材料](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=ownership)。arXiv 的非独占分发许可不等同于全文翻译许可。
- PyTorch Contributors，[FSDP2 fully_shard](https://docs.pytorch.org/docs/2.9/distributed.fsdp.fully_shard.html)，2.9 文档，源码链接 v2.9.1。选读用户契约、按组收集、`reshard_after_forward`、前后向预取、更新事件和梯度同步。课堂对照：[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，Tatsunori Hashimoto 第 8 讲，[24:57–26:13 通信小结](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=count)。课堂讲述时间据英文字幕，不当作换页时刻。
- PyTorch Contributors，[Distributed Checkpoint](https://docs.pytorch.org/docs/2.9/distributed.checkpoint.html)，2.9 文档，选读概述、`save`、`async_save`、`AsyncSaveResponse`、`load`、`AsyncStager` 与分布式状态字典。完整代发布、回退与保留是示例中的应用约定，不是对底层存储的保证。
- PyTorch Contributors，[Reproducibility](https://docs.pytorch.org/docs/2.9/notes/randomness.html)，2.9 文档，页面更新于 2024-11-26，随机源、非确定性算法与 DataLoader。手写随机纸条、数值和故障情境为教学例，未执行文档中的训练程序。框架文档是编者补充，不指定课程依赖或作业实现。课程边界见 [A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)及[公共资料](#/c/stanford-cs336-2026)。
