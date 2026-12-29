---
title: 资源估算与实验纪律：2 MiB 的权重，为什么挤不进 13 MiB？
lectureId: bridge08
kind: 编者先修桥接，非官方讲次
source: Stanford CS336 Spring 2026 · L02 recording 与英文字幕；NIST 二进制前缀；PyTorch 2.9
license: 预算、时序、图解与 CPU 微例均为编者自拟，不转载讲义或课堂画面。
status: 纸面预算练习，无独立录像。吞吐和时间线为假设值，不是硬件测量或官方训练要求。
---

# 资源估算与实验纪律：2 MiB 的权重，为什么挤不进 13 MiB？

你和同学共用一台机器。轮到你时，分给一个小计算块的额度是 **13 MiB，1 秒**。同学说：「四张权重表总共才 2 MiB，跑 100 批，肯定够。」

先别开机器。把约定写在纸上：四层，每层一张独立的 512 × 512 权重表。每批两段文字，每段 128 个词元。每一行都经过四层，做一次前向，再往回算梯度。**空间看最挤的那一刻，时间看 100 批全部算完。**

这是给定的两道预算题。13 MiB 只管下文列明的几份数据；1 秒只考察同一个计算块的前向和反向。输入输出等另有空间，更新参数、读数据等另计时间。即使两题都通过，也没有证明整台机器能在一秒内完成训练。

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

## 1. 从四张表走到 2 MiB，中间换了几次单位？

一张表有 262,144 个数，四张合计 **1,048,576 个**，记作 $N$。现在才决定每个数写成什么。选 BF16，每个数 16 位，8 位才是 1 字节，所以每个数占 2 字节。

<form class="rag-reel" id="byte-scale" tabindex="-1" aria-labelledby="byte-scale-title">
<div class="rag-toolbar">
<strong id="byte-scale-title">同样四张表，哪一步才出现字节？</strong>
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
<figure class="diagram" id="byte-scale-full" title="数格子，量宽度，再换单位"><img src="assets/diagrams/byte-scale.svg" width="480" height="408" alt="四张各有 512 乘 512 个元素的表，合计 1048576 个元素。每元素两字节，合计 2097152 字节，恰好 2 MiB。" /></figure>
<p><strong>数格子，量宽度，再换单位</strong>上方的方片数元素，下面的色带量字节。不要把一个方片直接叫作一个 MiB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="byte-scale-1" title="1 / 4　先把四张表排在一起"><img src="assets/diagrams/byte-scale-1.svg" width="480" height="408" alt="四个相同方片，每片代表一张表。每张有 262144 个元素。" /></figure>
<p><strong>先把四张表排在一起</strong>四张表没有共享权重，所以每张都要算。到这一步，数的是一百多万个位置，还没选择存法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="byte-scale-2" title="2 / 4　每格贴上两个字节"><img src="assets/diagrams/byte-scale-2.svg" width="480" height="408" alt="每个方片下方展开两个等宽色块，表示同一批元素各自的两个字节。" /></figure>
<p><strong>每格贴上两个字节</strong>四张 BF16 表占 2097152 字节；一张恰好 512 KiB。要翻倍的是每格宽度，不是权重个数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="byte-scale-3" title="3 / 4　同一段数据换两把尺"><img src="assets/diagrams/byte-scale-3.svg" width="480" height="408" alt="同一条字节带用 MiB 尺量，正好两段；用 MB 尺量，越过第二条整刻度 97152 字节。" /></figure>
<p><strong>同一段数据换两把尺</strong>1 MiB 是 1048576 字节，1 MB 只算 1000000 字节。所以 2 MiB 也叫 2.097152 MB，原物一点没变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="byte-scale-4" title="4 / 4　只把权重改成 FP32"><img src="assets/diagrams/byte-scale-4.svg" width="480" height="408" alt="FP32 的字节条扩成 BF16 的两倍，从 2 MiB 到 4 MiB，表的张数仍是四。" /></figure>
<p><strong>只把权重改成 FP32</strong>只换每个元素的宽度。这 2 MiB 差额是权重这一本账，不能说整个训练就省了一半。</p>
</div>
</div>
</form>

普通稠密张量的**逻辑数据量**就是 `numel() × element_size()`，后者已经用字节计，不用再除以 8。[L02 07:11–08:06 从一张小表算起](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=payload)。选窄格式之前，还要问[一分的差别能不能留下来](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=score-grid)。

<details><summary>把 13 MiB、2 GB、80 GB 都换成同一种单位</summary>

| 进制 | 一千量级 | 一百万量级 | 十亿量级 |
| --- | --- | --- | --- |
| 十进制 | 1 kB = $10^3$ B | 1 MB = $10^6$ B | 1 GB = $10^9$ B |
| 二进制 | 1 KiB = $2^{10}$ B | 1 MiB = $2^{20}$ B | 1 GiB = $2^{30}$ B |

这里 B 表示 byte。13 MiB 是 13,631,488 字节，比 13 MB 多 631,488 字节。后面那种刚好能放下的安排，若把上限改成 13 MB，结论会翻转。

换大一些，十亿个 BF16 参数占 2,000,000,000 字节，即 **2 GB，约 1.863 GiB**。若某个容量标称 80 GB，且确实按十进制写，就是约 74.51 GiB。这只是单位换算，不是某块设备上可自由分配的容量。

</details>

## 2. 为什么又冒出 10 MiB，明明只有一份权重？

计算时用的权重，像现在这一版答案。往回算，得到每个权重该往哪边调的**梯度**。为了下次更新还记得过去，优化器可能给每个权重保留一阶、二阶两份历史。它们各有自己的位宽。

给这次练习定一种布局：单设备、不分片，所有权重都要梯度。每份梯度也用 BF16。按 Adam 类方法给每个参数留两份 FP32 状态。先不另存主参数，先看这四项都已经分配的时刻。

<form class="rag-reel" id="state-book" tabindex="-1" aria-labelledby="state-book-title">
<div class="rag-toolbar">
<strong id="state-book-title">把每个参数旁边的几份数据摊开</strong>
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
<figure class="diagram" id="state-book-full" title="一列一份，按宽度计费"><img src="assets/diagrams/state-book.svg" width="480" height="408" alt="参数和梯度各 2 MiB，两份历史各 4 MiB，总共 12 MiB；若另存主参数则 16 MiB。" /></figure>
<p><strong>一列一份，按宽度计费</strong>每个小格在上面的单参数账里代表 1 字节，在这组 N 个参数的总账里恰好代表 1 MiB。橙线是 13 MiB 上限。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="state-book-1" title="1 / 4　只加载权重"><img src="assets/diagrams/state-book-1.svg" width="480" height="408" alt="权重填了两格，其他账户尚未创建。" /></figure>
<p><strong>只加载权重</strong>只回答「能否加载」。2 MiB 不包括前向要留的东西，也不包括反向要写的梯度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="state-book-2" title="2 / 4　给梯度另留位置"><img src="assets/diagrams/state-book-2.svg" width="480" height="408" alt="新增一排梯度数据，合计从 2 到 4 MiB。" /></figure>
<p><strong>给梯度另留位置</strong>如果还没求过梯度，或者梯度已设为 None，就不能无条件把这两格当成必然在用。这里假设有独立的梯度缓冲区。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="state-book-3" title="3 / 4　把两份历史带到下一批"><img src="assets/diagrams/state-book-3.svg" width="480" height="408" alt="加上两个四格的 FP32 状态，已用 12 MiB，离 13 MiB 还差一格。" /></figure>
<p><strong>把两份历史带到下一批</strong>状态可能第一次更新时才创建。后面的批次不能再拿刚加载模型的时刻当起点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="state-book-4" title="4 / 4　只加一份主参数"><img src="assets/diagrams/state-book-4.svg" width="480" height="408" alt="新增四个格子，总量到 16 MiB，越过 13 MiB 上限三格。" /></figure>
<p><strong>只加一份主参数</strong>有些方案还留一份 FP32 权重做更新。若真有这份独立副本，连激活都没算就超支了。没有就别硬加。</p>
</div>
</div>
</form>

| 训练时可能并存的对象 | 从元素个数出发 | 本题数据量 |
| --- | --- | ---: |
| 计算权重 | $N\times 2$ B | 2 MiB |
| 梯度 | $N\times 2$ B | 2 MiB |
| 两份独立历史 | $N\times 4$ B，各一份 | 8 MiB |
| 小计，不含独立主参数 | 每参数 12 B | **12 MiB** |
| 另一种方案才有的 FP32 主参数 | 另加 $N\times 4$ B | 另加 4 MiB |

这里的 12 MiB 是 0.01171875 GiB。12 与 16 字节都不是「用了 Adam 就固定要花的钱」。若原本就只保存一份 FP32 权重，低精度副本又只在某个算子里短暂出现，就要按真实副本和存活时间改账。计步标量、分配对齐、元数据也不在这张简表内。

### 在一个更小的例子里抓住重复计数

有人写：参数已经占 2 MiB，梯度每个要 2 字节，所以梯度占 4 MiB。**哪一个 2 用错了？** 用第 2 讲录制版里一个只有 48 个参数的例子，错误会小到可以直接手算。

<form class="rag-reel" id="byte-twice" tabindex="-1" aria-labelledby="byte-twice-title">
<div class="rag-toolbar">
<strong id="byte-twice-title">48 个参数，还是 96 个字节？</strong>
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
<figure class="diagram" id="byte-twice-full" title="分叉应该发生在乘字节数之前"><img src="assets/diagrams/byte-twice.svg" width="480" height="408" alt="上路误用参数的 96 字节作计数，梯度、状态得到 192 和 384；下路从 48 个分别算，得到 96 和 192 字节。" /></figure>
<p><strong>分叉应该发生在乘字节数之前</strong>只比较梯度和一份历史。左端出发的单位不对，后面两个数就一起翻倍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="byte-twice-1" title="1 / 4　先算出 96 字节"><img src="assets/diagrams/byte-twice-1.svg" width="480" height="408" alt="3 张 4 乘 4 的表合计 48 个元素。按每个两字节，参数共 96 字节。" /></figure>
<p><strong>先算出 96 字节</strong>这一步是对的。另有两行、每行宽 4、共 3 层的激活，用两字节存，合计 48 字节。固定两项共 144 字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="byte-twice-2" title="2 / 4　错误：从 96 再分叉"><img src="assets/diagrams/byte-twice-2.svg" width="480" height="408" alt="把 96 当作元素个数，再分别乘 2 和 4，得到 192、384。加上固定两项，错误总数 720。" /></figure>
<p><strong>错误：从 96 再分叉</strong>96 已经带着字节单位。这条路径把每个权重对应的梯度和历史都算了两遍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="byte-twice-3" title="3 / 4　改从 48 个分叉"><img src="assets/diagrams/byte-twice-3.svg" width="480" height="408" alt="从 48 个分别通往两字节梯度和四字节历史，得到 96 与 192 字节，合计 432 字节。" /></figure>
<p><strong>改从 48 个分叉</strong>这是讲者当堂给出的改法。这里用的是一份 AdaGrad 历史，连同参数和激活，144 加 96 加 192。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="byte-twice-4" title="4 / 4　如果改成两份历史"><img src="assets/diagrams/byte-twice-4.svg" width="480" height="408" alt="在正确路径再加一份 192 字节的历史，合计 624 字节。" /></figure>
<p><strong>如果改成两份历史</strong>同样出现 384 字节的状态，这次却有两个独立理由：每参数第一份 4 字节，第二份再 4 字节。不能用总数碰巧相同来证明算法正确。</p>
</div>
</div>
</form>

[L02 69:20–71:43 的课堂整理](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=byte-error)保留了这两条路径。录制版静态记录仍显示 720；**Liang 在 70:08–70:24 已当堂说明**，两处都应从参数个数出发。432 和 624 是按指定存储格式改算的纸面数，不是程序的显存读数。

## 3. 还剩 1 MiB，三个中间结果加一个临时区放得下吗？

回到四层的题。接下来不加主参数。为把时间关系看清，设计算进入稳定阶段，权重、梯度缓冲区和两份历史**整段都占着那 12 MiB**。每批有 2 × 128 = 256 行，每行 512 个数。前三层的输出各留一张，供反向再读，叫**保存的激活**。

一张 BF16 激活占 256 × 512 × 2 = 262,144 字节，即 **256 KiB**。三张互不共享，占 0.75 MiB。还有一步独立的工作需要 **512 KiB** 临时区。它可以早做，也可以在前两张不再需要后才做。你会把它排在哪儿？

<form class="rag-reel" id="peak-live" tabindex="-1" aria-labelledby="peak-live-title">
<div class="rag-toolbar">
<strong id="peak-live-title">四格空位，怎样放下五格东西？</strong>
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
<figure class="diagram" id="peak-live-full" title="同样四件东西，只移动临时区"><img src="assets/diagrams/peak-live.svg" width="480" height="408" alt="在 12 MiB 固定占用之上只剩四格，每格 256 KiB。早用临时区会叠出五格，晚用时最多三格。" /></figure>
<p><strong>同样四件东西，只移动临时区</strong>横着看时间，竖着数同一刻有几格还活着。紫色临时区始终要两格，橙线以上就超额。先猜往右挪到哪里才行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="peak-live-1" title="1 / 5　先留三张激活"><img src="assets/diagrams/peak-live-1.svg" width="480" height="408" alt="三张激活依次留下，额外占用从一格增到三格，总量到 12.75 MiB。" /></figure>
<p><strong>先留三张激活</strong>前面的结果还要给反向读，不能写完就擦掉。此时还剩一格，临时区却要两格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="peak-live-2" title="2 / 5　抢在释放前借两格"><img src="assets/diagrams/peak-live-2.svg" width="480" height="408" alt="三张激活仍在时临时区加入，出现五格，最高 13.25 MiB，超过上限一格。" /></figure>
<p><strong>抢在释放前借两格</strong>这是原方案。最后即使全都释放了，也不能把中间曾经同时需要五格这件事抹去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="peak-live-3" title="3 / 5　只推迟到释放一张"><img src="assets/diagrams/peak-live-3.svg" width="480" height="408" alt="临时区挪后一列，只与两张激活重合，四格恰好填满 13 MiB。" /></figure>
<p><strong>只推迟到释放一张</strong>如果这一步允许推迟，已经能通过这张纸面账。恰好填满没有余量，额外多一份副本就会超。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="peak-live-4" title="4 / 5　再等到只留一张"><img src="assets/diagrams/peak-live-4.svg" width="480" height="408" alt="临时区再次向右平移，与一张激活并存。整段最高是三格，合计 12.75 MiB。" /></figure>
<p><strong>再等到只留一张</strong>早先三张激活，后来一张加两格临时区，两处并列最挤。不能把四件东西各自的最大值全相加。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="peak-live-5" title="5 / 5　只改一处：旧副本没放掉"><img src="assets/diagrams/peak-live-5.svg" width="480" height="408" alt="临时区仍在最后一列。两张本应释放的激活被额外保留，额外占用重新达到五格。" /></figure>
<p><strong>只改一处：旧副本没放掉</strong>假如还留着指向那两块存储的视图，划掉原变量名也不能腾出位置。看的是底层数据最后一次被需要的时刻。</p>
</div>
</div>
</form>

**原排法不行，后移临时区才有机会。** 13.25 MiB 比上限多 256 KiB。最晚的排法在列明的对象内只用 12.75 MiB，余 256 KiB。如果临时区就是为了算完第一份反向才需要，不能等反向结束再借，挪动方案就不成立。能否重排，先看依赖关系。

<details><summary>按时刻核对峰值：逻辑大小、底层存储、分配器有什么区别？</summary>

把三份激活的存活数依次记成 1、2、3、3、2、1。在第 4、5、6 列中任选一列用两格临时区。每列的额外占用如下，单位都是 256 KiB。

| 安排 | 留一张 | 留两张 | 留三张 | 尚未释放 | 放掉一张 | 放掉两张 | 含 12 MiB 的峰值 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 早 | 1 | 2 | 3 | 5 | 2 | 1 | 13.25 MiB |
| 稍晚 | 1 | 2 | 3 | 3 | 4 | 1 | 13 MiB |
| 再晚 | 1 | 2 | 3 | 3 | 2 | 3 | 12.75 MiB |

若 $S(t)$ 是时刻 $t$ 仍须保留的**不同底层存储块**，数据区峰值为

$$
 M_{\rm peak}=\max_t\sum_{s\in S(t)}\operatorname{bytes}(s).
$$

一个转置视图和原表可能共用同一块，不要加两次；一个窄切片也可能让整块存储留到最后。若真的复制到新块，复制期间可能两份都在；只看完成后的大小会漏算。看[存储与布局](#/c/stanford-cs336-2026/lec/bridge05?v=notes)、[L02 资料的共享存储](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=view-store)和[反向为什么还要读它](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=save-life)。

实际模型还要把输入、输出、掩码、临时转换、算子工作区、额外保存值等纳入同一时间轴。若只知道各项最大值，把它们相加至多是**已列各项的保守上界**，不代表观测过峰值，也不能给遗漏项作保证。

</details>

### 为什么监视器上的数字没有跟着掉？

看一张独立的小账。假设 CUDA 缓存分配器管着 5 GiB，张量正占其中 3 GiB。另两块空了，分配器可以留着下次再用。这个时刻能说用了 8 GiB 吗？

<form class="rag-reel" id="pool-view" tabindex="-1" aria-labelledby="pool-view-title">
<div class="rag-toolbar">
<strong id="pool-view-title">已分配和已保留能相加吗？</strong>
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
<figure class="diagram" id="pool-view-full" title="外框里已经有实心格"><img src="assets/diagrams/pool-view.svg" width="480" height="408" alt="外框代表分配器管理的 5 GiB，内有 3 GiB 张量占用与 2 GiB 未用缓存。两种读数不是两份存储。" /></figure>
<p><strong>外框里已经有实心格</strong>每格 1 GiB。上方看当前占用，下方看统计起点以来见过的最高值。图中空格假设是可完整归还的空闲块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pool-view-1" title="1 / 4　先记录起点"><img src="assets/diagrams/pool-view-1.svg" width="480" height="408" alt="外框五格，张量占三格。从这个时刻重置峰值，起始峰值仍有三格。" /></figure>
<p><strong>先记录起点</strong>重置统计不会释放当前张量。想比较两段计算，先记清各自起点上已经有多少。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pool-view-2" title="2 / 4　从缓存里借一格"><img src="assets/diagrams/pool-view-2.svg" width="480" height="408" alt="第四格从空闲转为占用，当前值和峰值都到 4 GiB，外框仍是 5 GiB。" /></figure>
<p><strong>从缓存里借一格</strong>这次正好有合适的空闲块，不用向外多要一块。已保留量不变，不能据此说没有新张量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pool-view-3" title="3 / 4　释放两格，不缩外框"><img src="assets/diagrams/pool-view-3.svg" width="480" height="408" alt="当前张量退到两格，空闲增至三格，已保留仍是五格，峰值仍是四格。" /></figure>
<p><strong>释放两格，不缩外框</strong>张量用完了，缓存分配器还管着那几块。峰值记录的则是过去最挤的时候。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pool-view-4" title="4 / 4　只归还闲着的三格"><img src="assets/diagrams/pool-view-4.svg" width="480" height="408" alt="可归还的空闲块退出，外框收至两格，活张量仍是两格，历史峰值仍是四格。" /></figure>
<p><strong>只归还闲着的三格</strong>这是特意画成能够整块归还的情况。清缓存不等于清活张量，也不能把比较条件偷偷从热缓存换成冷缓存。</p>
</div>
</div>
</form>

`memory_allocated()` 看当前张量占用；`memory_reserved()` 看缓存分配器管理的总量，**前者已经在后者里面**。`max_memory_allocated()` 看从统计起点起的张量占用峰值，要写清 `reset_peak_memory_stats()` 的位置，尤其是有没有覆盖首次更新和状态创建。`empty_cache()` 只能归还可释放的空闲缓存，不能把活张量挤掉。进程监视器还可能记入上下文、其他库和分配器外的开销，不能反推参数量。

## 4. 一张表有多少格，算完又是几次运算？

现在换到那 1 秒的预算。存储数的是**有多少东西要留下**；计算数的是**它们被用了多少次**。先把一层缩到能用纸笔算的大小：两行输入，每行 3 个数，分别用 4 列权重给它打分。要得到 8 个输出格。

<form class="rag-reel" id="dot-cost" tabindex="-1" aria-labelledby="dot-cost-title">
<div class="rag-toolbar">
<strong id="dot-cost-title">每个输出都要做三乘三加吗？</strong>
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
<figure class="diagram" id="dot-cost-full" title="八个输出格，两种计法"><img src="assets/diagrams/dot-cost.svg" width="480" height="408" alt="两行三列乘三行四列得到两行四列。每格按三乘两加算五次，八格共四十次；主项计法为四十八次。" /></figure>
<p><strong>八个输出格，两种计法</strong>从第一行挑三个数，从第一列也挑三个。先数出一个格的乘积，再问要几个加号才能把它们连起来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dot-cost-1" title="1 / 4　一行对一列"><img src="assets/diagrams/dot-cost-1.svg" width="480" height="408" alt="左表第一行和右表第一列各有三个数，共同决定结果左上角。" /></figure>
<p><strong>一行对一列</strong>只做这一个格，不需要拿第二行来凑。沿共同的长度 3 配对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dot-cost-2" title="2 / 4　按位置做三次乘法"><img src="assets/diagrams/dot-cost-2.svg" width="480" height="408" alt="三对数一一连到三个乘积，三个乘积还没有相加。" /></figure>
<p><strong>按位置做三次乘法</strong>每个位置贡献一次乘法。现在手里有三个数，而目标只有一个数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dot-cost-3" title="3 / 4　从第一个乘积起算"><img src="assets/diagrams/dot-cost-3.svg" width="480" height="408" alt="三个乘积经两处加号汇到一个结果，单格三乘两加共五次。" /></figure>
<p><strong>从第一个乘积起算</strong>先拿第一项，再加第二项和第三项。若从零起每个乘积都做一次乘加，就多记一次加法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dot-cost-4" title="4 / 4　把结果铺满两行四列"><img src="assets/diagrams/dot-cost-4.svg" width="480" height="408" alt="八格全填满，每格五次共四十次。若每个位置按乘加两次记，每格六次，共四十八次。" /></figure>
<p><strong>把结果铺满两行四列</strong>小例子里差 8 次很显眼。实际内维是 512，这个差额在主项里的比例就小得多。两套口径别混着比速度。</p>
</div>
</div>
</form>

一次浮点加法或乘法各记 **1 FLOP**。一条融合乘加指令可以做乘法和加法两件事，常按 **2 FLOPs** 记。按工作量计费，和数硬件指令不是同一道题。[L02 30:50–32:59 讲了为什么常把那个减一略去](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=matmul)。

<details><summary>把三条边写成字母，再放回 512 宽的表</summary>

输入 $X$ 有 $m$ 行、$k$ 列，权重 $W$ 有 $k$ 行、$n$ 列。按普通点积从第一个乘积起累加，每个输出格有 $k$ 乘、$k-1$ 加。结果表有 $mn$ 格。

$$
 F_{\rm dot}=mn(2k-1),\qquad F_{\rm main}=2mkn.
$$

上图 $m=2,k=3,n=4$。主项比朴素计数多 $mn=8$。回到本题，一批 256 行，一层权重 512 × 512，输出 256 × 512。按主项，一层前向约 134,217,728 FLOPs，朴素点积计数少 131,072 次，差额占主项的 $1/1024$。这不是在预测编译器会发出多少条指令。

</details>

## 5. 训练为什么常写成 6ND？少算一条路会怎样？

每一行用过四张权重表，一共 $N$ 个权重，每个按一次乘加算。**前向**每行约 $2N$ 次。反过来有两个不同的问题：这一层的权重各该调多少？还要把多少变化传给前一层的输入？两张梯度表形状不同，但各自又得做一趟同量级的矩阵乘法。

<form class="rag-reel" id="train-work" tabindex="-1" aria-labelledby="train-work-title">
<div class="rag-toolbar">
<strong id="train-work-title">四层计算，往回有几条路？</strong>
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
<figure class="diagram" id="train-work-full" title="一趟向前，两趟向后"><img src="assets/diagrams/train-work.svg" width="480" height="408" alt="四层各有前向、求权重梯度、求输入梯度三个方块。每块按相同乘加主项计，完整共十二块。" /></figure>
<p><strong>一趟向前，两趟向后</strong>看第 1 层最左边。若没人要这一层的输入梯度，应该删掉一个方块，还是整行四个？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="train-work-1" title="1 / 4　四张权重表各用一遍"><img src="assets/diagrams/train-work-1.svg" width="480" height="408" alt="前向从第一层走到第四层，共四块工作，合计约 2ND。" /></figure>
<p><strong>四张权重表各用一遍</strong>一批里有 256 行，不是只把每个权重用一次。这里把 100 批所有行的使用次数合起来，记作 D。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="train-work-2" title="2 / 4　每层都要求权重梯度"><img src="assets/diagrams/train-work-2.svg" width="480" height="408" alt="每一层新增一支通向权重梯度的箭头，再加四块，累计八块。" /></figure>
<p><strong>每层都要求权重梯度</strong>先分账，只画出这一类工作。每个权重都要合并它在各行上的贡献。图中加块的先后不是程序执行顺序。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="train-work-3" title="3 / 4　还要把变化传回输入"><img src="assets/diagrams/train-work-3.svg" width="480" height="408" alt="反向多出往左传的四块，累计十二块，即约 6ND。" /></figure>
<p><strong>还要把变化传回输入</strong>上游要继续算梯度，就得从这一层往回传。本题先假设四层的输入梯度都要，包括计算块的入口。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="train-work-4" title="4 / 4　只取消最左端的一块"><img src="assets/diagrams/train-work-4.svg" width="480" height="408" alt="第一层不再需要输入梯度，其余三层仍要把变化送回。十二块减为十一块。" /></figure>
<p><strong>只取消最左端的一块</strong>只少算一层的一条支路，仍要训练四张权重表。所以这里是约 5.5ND，不是把所有层一概按 4ND 算。</p>
</div>
</div>
</form>

这里的 $D$ 是**处理过的词元次数**。两段各 128 行，100 批合计 **25,600 次**。重复读同一段照样要算；它不是去重字数、词表大小，也不是特征宽度。把全程计数代入，得约 **1610.6 亿次**浮点运算，即 161.06 GFLOPs。[L02 64:40–66:47 从两个梯度推到 6ND](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=train-six)。

<details><summary>三次矩阵乘哪里一样？把一层、一批、全部批次逐笔对齐</summary>

令 $Y=XW$，传回来的 $G$ 与 $Y$ 同形。写成二维表，三次乘法如下：

| 要得到什么 | 算式 | 结果形状 | 相乘的三个长度 |
| --- | --- | --- | --- |
| 前向输出 | $XW$ | $m\times n$ | $m,k,n$ |
| 权重梯度 | $X^\top G$ | $k\times n$ | $k,m,n$ |
| 输入梯度 | $GW^\top$ | $m\times k$ | $m,n,k$ |

结果表不一样大。主项都把三个长度相乘再乘 2，所以相同；按每格少一次加法细数就不必完全相等。单批四层的前向主项是 $4\times134217728=536870912$，两支反向共 $1073741824$。于是

$$
\begin{aligned}
 N&=4\times512^2=1048576,\\
 D&=100\times2\times128=25600,\\
 F_{\text{每批}}&\approx6N\times256=1610612736,\\
 F_{\text{百批}}&\approx6ND=161061273600.
\end{aligned}
$$

若第一层不需输入梯度，少 $2D\times512^2=13421772800$，余 147,639,500,800 次。**只做前向**则只有四块，约 $2ND$。如果冻结某张权重，它本身可以不求梯度，但更早的层可能仍需梯度传过去，不能把整层都抹掉。[对照 L02 资料：冻结和切断不是一回事](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=freeze-route)。

</details>

### 哪些情况不能把总参数数直接塞进 6ND？

- **用到多少权重？** 本题每一行都用四张完整稠密表各一次。只查一行的嵌入表、每次只激活部分专家的模型，存了多少不等于每行乘了多少。共享表只存一份，用两次仍要付两次计算。
- **真的有两支反向吗？** 推理没有这两支。反向若需要重新跑一部分前向来恢复激活，就要另记重算，不能只拿省下的内存说事。[看重算怎样推迟到反向](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=segment-replay)。
- **权重矩阵乘是主项吗？** 长上下文还要为位置之间的配对付费。每段长度翻倍，完整配对表的行列一起翻倍，格数变四倍；按词元次数算的那笔只翻倍。非线性、损失和更新也要另计。这些项若不可忽略，6ND 不能代表总工作量。

## 6. 1 秒够不够，缺的那个数是什么？

**FLOPs 是要做多少，FLOP/s 是每秒能做多少。** 把工作量除以同口径的有效速率才得到秒数。刚才那笔工作要在 1 秒内做完，按这套主项计数，有效速率至少要约 **161.06 GFLOP/s**。这里 G 表示十亿。

<form class="rag-reel" id="rate-limit" tabindex="-1" aria-labelledby="rate-limit-title">
<div class="rag-toolbar">
<strong id="rate-limit-title">100 批的工作量，按哪一档速度换成时间？</strong>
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
<figure class="diagram" id="rate-limit-full" title="同一份工作，两种有效速率"><img src="assets/diagrams/rate-limit.svg" width="480" height="408" alt="按主项计，100 批约 161.06 GFLOPs。有效速率 200 GFLOP/s 时约 0.805 秒，换成 100 GFLOP/s 时约 1.611 秒。" /></figure>
<p><strong>同一份工作，两种有效速率</strong>竖线是 1 秒的截止点。两条都要完成同样的 100 批，只换一个假设：同口径的有效速率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rate-limit-1" title="1 / 4　先数完成多少批"><img src="assets/diagrams/rate-limit-1.svg" width="480" height="408" alt="十块工作，每块十批，合计一百批，约 161.06 GFLOPs。" /></figure>
<p><strong>先数完成多少批</strong>还没有指定每秒能做多少。上面的十个块只代表工作量，不能读成十秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rate-limit-2" title="2 / 4　假设每秒完成两千亿次"><img src="assets/diagrams/rate-limit-2.svg" width="480" height="408" alt="按 200 GFLOP/s 换算，十块在 0.805 秒左右排完，位于一秒线左边。" /></figure>
<p><strong>假设每秒完成两千亿次</strong>分子和分母都按相同的主项计数，分母是这段工作的有效速率。只在这个假设下，时间题通过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rate-limit-3" title="3 / 4　把有效速率减半"><img src="assets/diagrams/rate-limit-3.svg" width="480" height="408" alt="工作块仍是十个，每块在时间轴上拉长一倍，末端约 1.611 秒，越过一秒线。" /></figure>
<p><strong>把有效速率减半</strong>假如访存或调度让有效速率只有 100 GFLOP/s，真正做完就晚了。换更大的峰值标签没有用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rate-limit-4" title="4 / 4　在一秒处截断"><img src="assets/diagrams/rate-limit-4.svg" width="480" height="408" alt="十块还在原处，一秒线右侧被遮住。按匀速假设只能完成 62 个整批，第 63 批未完。" /></figure>
<p><strong>在一秒处截断</strong>在截止点之前只做了一部分，不是「百批跑完」。按每批等时、没有额外固定成本的假设，余下 38 批尚未全部完成。</p>
</div>
</div>
</form>

这两档速度都是**题设**。若有效速率是同一任务、同一计数口径的工作量除以整段时间，访存、等待等区间内开销已经影响了它，不要再扣一次。如果手上只有规格表，要先确认精度、稠密或稀疏模式、设备数和效率。不能用稀疏低精度峰值代替稠密 FP32 的有效速率，也不能默认多卡线性加速。

<details><summary>手算 62 批的边界，再换一组十进制整数练习</summary>

第一档为 $161061273600/(200\times10^9)=0.805306368$ 秒。第二档为 1.610612736 秒，其中一批约 0.016106 秒。按第二档，62 批约 0.99858 秒，63 批约 1.01469 秒。这里的多位小数只为复算，不代表测量精度。

另外设 $N=10^6$、$D=10^8$，仍满足上面的稠密训练假设，约需 $6\times10^{14}$ FLOPs。若同口径有效速率为 $10^{12}$ FLOP/s，估时为 **600 秒**。把这组十进制数换成本题的 $2^{20}$ 和 25,600，就不应沿用 600 秒。

</details>

## 7. 按下秒表，究竟在等谁？

现在假设要测设备上的一项工作。主机把任务交到队列就能返回，设备稍后才做完，这叫**异步执行**。设同一条队列上还有 3 毫秒旧任务，主机提交新任务花 1 毫秒，新任务在设备上要做 4 毫秒。规定新任务在提交和旧任务都完成后才开始，忽略额外同步开销。

如果你量出 **1、7、5 或 4 毫秒**，可能都没读错表。先看起点和终点画在哪儿。

<form class="rag-reel" id="async-clock" tabindex="-1" aria-labelledby="async-clock-title">
<div class="rag-toolbar">
<strong id="async-clock-title">秒表从哪儿开始，到哪儿才算完？</strong>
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
<figure class="diagram" id="async-clock-full" title="三种区间，三种读数"><img src="assets/diagrams/async-clock.svg" width="480" height="408" alt="先等旧任务到第 3 毫秒结束，再提交到第 4 毫秒。设备执行到第 8 毫秒。提交占 1，主机从提交到完成占 5，设备区间占 4 毫秒。" /></figure>
<p><strong>三种区间，三种读数</strong>蓝条是主机提交，灰条是旧任务，绿条是设备做新任务。下面的括号才是秒表真正量到的区间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="async-clock-1" title="1 / 5　返回就停表"><img src="assets/diagrams/async-clock-1.svg" width="480" height="408" alt="主机从 0 提交到 1 就停表。旧任务到 3 才结束，新任务从 3 跑到 7。" /></figure>
<p><strong>返回就停表</strong>读数 1 毫秒。此时新任务甚至还没开始。这可以描述提交成本，不能代替完成时间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="async-clock-2" title="2 / 5　只在末端等"><img src="assets/diagrams/async-clock-2.svg" width="480" height="408" alt="提交仍在 0 到 1，终点移到新任务完成的 7，计时区间包含旧任务。" /></figure>
<p><strong>只在末端等</strong>读数 7 毫秒。提交和旧任务重叠，不是简单把 3、1、4 相加。若想隔离本次工作，起点还要改。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="async-clock-3" title="3 / 5　只在开头等"><img src="assets/diagrams/async-clock-3.svg" width="480" height="408" alt="先清完旧任务，提交挪到 3 到 4，新任务随之移到 4 到 8。主机在 4 就停表。" /></figure>
<p><strong>只在开头等</strong>起点干净了，终点仍太早。只在开头同步，仍只能量到这一次提交的 1 毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="async-clock-4" title="4 / 5　主机等到真正完成"><img src="assets/diagrams/async-clock-4.svg" width="480" height="408" alt="起点在 3，先提交，再等设备到 8，括号长度为 5 毫秒。" /></figure>
<p><strong>主机等到真正完成</strong>这才是本例排除旧任务后，从开始提交到看到完成的主机耗时。真实测量还会包含相应同步与调用开销。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="async-clock-5" title="5 / 5　改量设备区间"><img src="assets/diagrams/async-clock-5.svg" width="480" height="408" alt="同一条流上的两个计时事件在 4 和 8 生效，区间缩到 4 毫秒。" /></figure>
<p><strong>改量设备区间</strong>图中假设两个事件恰好夹住连续的设备工作。等结束事件完成后再读。实际事件间若有等待或空转，也会计入。</p>
</div>
</div>
</form>

在这道题里，计时区间的选择比多留几位小数更重要。用主机时钟计 CUDA 工作，通常在起点前排空旧工作，在停表前等被测工作完成。用 CUDA events 时，事件应覆盖目标流上的工作；若另有流参与，需要相应依赖，不能只在一个流上放两枚标记就声称量了全部。逐个同步和整批同步也不是同一个实验。

[L02 34:46–36:12 的计时演示](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=timing)把同步放在条件分支里。课堂当时走 CPU 路径；代码里写了 CUDA 同步，不代表那次跑出了 GPU 成绩。别把 CUDA 的调用原样搬到其他后端。

## 8. 只有一台普通电脑，哪些结论可以自己拿到？

先把目标缩小到**验证一笔矩阵乘的账**。用 CPU 上两个全 1 的 FP32 张量，形状分别为 `(32, 64)` 和 `(64, 16)`。不用先看跑分：结果该有 512 格，每格都是 64。如果只保留一半输入行，程序变快能证明实现更好吗？

<form class="rag-reel" id="scope-probe" tabindex="-1" aria-labelledby="scope-probe-title">
<div class="rag-toolbar">
<strong id="scope-probe-title">这次到底测了多少工作？</strong>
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
<figure class="diagram" id="scope-probe-full" title="先验答案，再框住被测区间"><img src="assets/diagrams/scope-probe.svg" width="480" height="408" alt="准备输入和校验都在计时框外。框内重复计算 32 乘 64 与 64 乘 16 的矩阵乘，创建 32 乘 16 的结果。" /></figure>
<p><strong>先验答案，再框住被测区间</strong>绿色框表示正式计时。只要改了框里做的事或输入的形状，即使代码长得相似，也得重新命名实验。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scope-probe-1" title="1 / 4　先对全部输出格"><img src="assets/diagrams/scope-probe-1.svg" width="480" height="408" alt="两张全一输入表得到 32 行 16 列的表，每个输出格都是 64。" /></figure>
<p><strong>先对全部输出格</strong>只检查左上角还不够。一并核对全部数值、形状和类型。这里还要确认没有在记录反向路径。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scope-probe-2" title="2 / 4　让准备和预热留在外面"><img src="assets/diagrams/scope-probe-2.svg" width="480" height="408" alt="正式样本前增加输入准备、校验和预热三段，计时框只罩住矩阵乘和新结果创建。" /></figure>
<p><strong>让准备和预热留在外面</strong>如果目标是稳定态，别把第一次的初始化混进样本；若关心冷启动，把它另列一项。要测搬运也应明说。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scope-probe-3" title="3 / 4　多量几组同样的工作"><img src="assets/diagrams/scope-probe-3.svg" width="480" height="408" alt="同样的批量计时区间重复三组，每组包含多次相同表达式。" /></figure>
<p><strong>多量几组同样的工作</strong>分组可摊薄读钟开销。报告每次的中位数与离散程度，不从许多组里只挑最小值。图中组数只示意。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scope-probe-4" title="4 / 4　只砍掉一半输入行"><img src="assets/diagrams/scope-probe-4.svg" width="480" height="408" alt="输入和输出从 32 行缩到 16 行，权重不变。输出格从 512 减为 256，主项从 65536 减到 32768。" /></figure>
<p><strong>只砍掉一半输入行</strong>计时即使变短，也不能说同一个任务被优化了。它本来就只做了一半的主项工作，更不能据此确认百批预算。</p>
</div>
</div>
</form>

<details><summary>可在 CPU 上复算的微例：输入准备、校验和计时分开</summary>

```python
import torch
from torch.utils.benchmark import Timer

x = torch.ones((32, 64), device="cpu", dtype=torch.float32)
w = torch.ones((64, 16), device="cpu", dtype=torch.float32)
y = x @ w
assert y.shape == (32, 16) and y.dtype == torch.float32
assert not y.requires_grad and torch.all(y == 64)
print(sum(t.numel() * t.element_size() for t in (x, w, y)))

sample = Timer(stmt="x @ w", globals={"x": x, "w": w}, num_threads=1)
result = sample.blocked_autorange(min_run_time=0.05)
print(result)
```

按乘加主项是 $2\times32\times64\times16=65536$ FLOPs。三张表的逻辑数据量为 $4(2048+1024+512)=14336$ 字节，即 **14 KiB**。这只数了 `x`、`w`、`y` 各一份；计时表达式还会创建新结果。14 KiB 不是整个进程的内存峰值，也不是每次访问内存的流量。

`Timer` 负责预热、设定线程数和重复；`blocked_autorange` 成组执行，`min_run_time` 是测量阶段的目标下限，不是整个脚本的总时长上限。测到的是含返回结果创建在内的 CPU 表达式，不是纯内核时间，也不是前向加反向的一步训练。若把 `x` 换成 `x[:16]`，先改答案和工作量，再决定要比较的是什么。

</details>

### 留一张别人能复做的实验单

| 要交代的事 | 这次怎么写 |
| --- | --- |
| 要回答什么 | 一次 CPU 矩阵乘，核对结果和计时方法；不是训练质量或 GPU 速度 |
| 代码、软件和机器 | 记录代码版本、Python 与 PyTorch 版本、CPU 型号、线程数、后端、系统负载；换设备要记对应运行时 |
| 输入和模式 | 两个形状、FP32、CPU、连续布局与步幅、固定全 1、输入不求梯度；改随机输入则留生成方法和种子 |
| 时间边界 | 预热后，区间内只有 `x @ w` 和结果创建；无初始化、搬运、校验、反向和更新 |
| 数值与计时结果 | 全表核对；记每组重复数、样本数、中位数、四分位距和同步方法，保留失败信息 |
| 空间与限制 | 三张表逻辑量 14 KiB；若另量峰值，写统计对象、设备和起点，别填成同一个字段 |

**这次能下的结论有多大？** 小例能检查形状、数值、逻辑字节和测量边界。缩短序列、减少层数或换少量数据，都是新实验，不能据此宣称完成官方规模训练、达到多卡速度或验证模型效果。课堂作业、算力资格与 AI 使用规则仍以课程公共资料所列官方要求为准。做这张纸面账不需要租 GPU。

## 9. 回到那张 13 MiB、1 秒的申请单

<details><summary>若只能在三张激活还在时启动临时区，速度再高有用吗？</summary>

对本题的空间上限没有用。12 加 0.75 加 0.5 是 13.25 MiB。若确实能等到只剩一张，整段最高 12.75 MiB。后者是 13,369,344 字节，换成 **13 MB** 的上限仍超出 369,344 字节。[重排临时区的存活时间](#/c/stanford-cs336-2026/lec/bridge08?v=notes&section=peak-live)。

</details>

<details><summary>能装入十亿个 BF16 参数，为什么仍不能写「2 GB 可以训练」？</summary>

2 GB 只覆盖一份权重。还不知道梯度与历史的精度和副本、激活、临时区、输入输出、运行时，以及这些对象何时并存。若本题另存主参数，仅四张表相关的数据已从 12 变成 16 MiB，错开临时区也没用。

</details>

<details><summary>看到 allocated 为 3 GiB、reserved 为 5 GiB，能推算峰值或剩余容量吗？</summary>

不能直接求和，也不能认为正好还可分配一个 2 GiB 的连续块。前者在后者内部，空闲块的形状和状态未知。还缺设备容量、其他占用和完整时间区间；峰值要另看统计。

</details>

<details><summary>有效速率是 100 GFLOP/s，能完成 100 批前向，就能完成 100 批训练计算吗？</summary>

不能。若假设两者都能达到这个有效速率，前向约 53.69 GFLOPs，用约 0.537 秒；两支反向都要算时约 161.06 GFLOPs，用约 1.611 秒。实际两种工作的有效速率也可能不同。

</details>

<details><summary>最后你会怎样答复同学？</summary>

先拒绝「肯定够」。若没有额外主参数、确实能把临时区推迟到只留一张激活、没有其他占用计进该额度，纸面峰值 12.75 MiB。若同口径有效速率真能达到 200 GFLOP/s，100 批约 0.805 秒。两项都满足题设，**还没有做硬件承诺**。下一步在目标设备上按相同形状、状态和完成边界验证；不能拿提交时间或小矩阵成绩代替。

</details>

带上自己算的峰值和速率，回到 [L02 的载入与训练之别](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=memory-limit)，再看[为什么一味加快计算未必有用](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=ridge)。

## 来源与阅读范围

- Percy Liang，[Stanford CS336 Spring 2026 第 2 讲](https://www.youtube.com/watch?v=kuYAsz7zspQ)，[录制版讲义](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording)，[学期后固定版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)内嵌 `lecture_02.py`：`motivating_questions`、`tensors_memory`、`tensor_operations_flops`、`gradients_flops`、`optimizer`、`get_memory_usage` 与 `time_matmul`。正文时间依原片英文字幕取整到秒，指讲述，不是翻页或操作时刻；未核音。
- 当堂改算：[事件 501–507](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=501)，第 647 行已乘 2 字节，第 653、656 行再次以参数字节数为基数，第 661 行汇总。英文字幕 70:08.140–70:24.340 对应讲者说明两处应从参数个数出发，随后区分 AdaGrad 的一份与 Adam 的两份状态。平台将字幕归为非自动识别，不代表已逐字校听。
- 编者补充：美国国家标准与技术研究院 NIST，[Prefixes for binary multiples](https://physics.nist.gov/cuu/Units/binary.html)，二进制前缀与 SI 对照表、字节示例，核对 Ki、Mi、Gi 以及 bit 与 byte 的关系。
- PyTorch 2.9：[Storage](https://docs.pytorch.org/docs/2.9/storage.html) 的组成、共享与特殊情况；[CUDA semantics](https://docs.pytorch.org/docs/2.9/notes/cuda.html) 的 Asynchronous execution、CUDA streams 与 Memory management 开头；[max_memory_allocated](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.memory.max_memory_allocated.html) 的统计起点；[Benchmark Utils](https://docs.pytorch.org/docs/2.9/benchmark_utils.html) 的 `Timer` 与 `blocked_autorange`。只据文档说明 API，不以文档版本代替本机或课程环境。
- [PyTorch v2.9.0 仓库许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)不扩及课程或第三方材料。预算、时序与微例为编者独立设计，不是官方作业答案、课程训练规模或实机跑分。
