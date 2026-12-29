---
title: 集合通信：算对了四个和，为什么还会交错人？
lectureId: ext07
source: 编者专题 · NVIDIA NCCL 2.32.3 集合语义、Sylvain Jeaugey 的 NCCL 2.4 双树文章、PyTorch 2.9 distributed、ZeRO v3 §7
license: 原创讲解、算例和分步图；文档与论文归各自作者，非全文翻译。
status: 纸面调度与 CPU 小数例，不是 NCCL 执行记录或硬件实测。关联课堂按当季英文字幕定位，未核音。
---

# 集合通信：算对了四个和，为什么还会交错人？

**第一张卡应该用 28 更新参数，拿到的却是 32。** 其他三张卡依次拿到 36、40、28。四个和一个没少。你会检查加法，还是先问「第一张卡本来该拿哪一列」？

把四张卡看作同一组里的四名参与者，组内编号叫 **rank**，简写 R0 到 R3。每人都有同一组位置 A、B、C、D 的四笔贡献。暂时一块只有一个整数，竖着加，先别求平均。

| 谁给的 | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| R0 | 1 | 2 | 3 | 4 |
| R1 | 5 | 6 | 7 | 8 |
| R2 | 9 | 10 | 11 | 12 |
| R3 | 13 | 14 | 15 | 16 |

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

<form class="rag-reel" id="cc-owner" tabindex="-1" aria-labelledby="cc-owner-title">
<div class="rag-toolbar">
<strong id="cc-owner-title">算好四个和后，R0 究竟该有几个数？</strong>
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
<figure class="diagram" id="cc-owner-full" title="同一张表，两种交付"><img src="assets/diagrams/cc-owner.svg" width="480" height="390" alt="四行输入按列得到 28、32、36、40，分给四人或每人拿齐。" /></figure>
<p><strong>同一张表，两种交付</strong>拿笔遮住最后一行，验算 A。再想想：如果 R0 只负责更新 A，它还需要抄下 B、C、D 吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-owner-1" title="1 / 4　横着读是一个人的输入"><img src="assets/diagrams/cc-owner-1.svg" width="480" height="390" alt="四人各交四项，A 列依次为 1、5、9、13。" /></figure>
<p><strong>横着读是一个人的输入</strong>位置决定能不能相加。1 和 2 虽在同一张卡上，却属于两个不同的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-owner-2" title="2 / 4　竖着读才是一次求和"><img src="assets/diagrams/cc-owner-2.svg" width="480" height="390" alt="四列分别合成 28、32、36、40。" /></figure>
<p><strong>竖着读才是一次求和</strong>A 收齐的是 1、5、9、13，和为 28。到这里只规定了数值，还没有决定把结果送到哪儿。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-owner-3" title="3 / 4　一人领一段"><img src="assets/diagrams/cc-owner-3.svg" width="480" height="390" alt="结果落在对角线上，R0 到 R3 依次只拿 A、B、C、D。" /></figure>
<p><strong>一人领一段</strong>如果各人只更新自己的部分，R0 领 28 就够了。空格表示不要求交付，不是那些位置的梯度为零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-owner-4" title="4 / 4　一人领全套"><img src="assets/diagrams/cc-owner-4.svg" width="480" height="390" alt="四行输出都是 28、32、36、40。" /></figure>
<p><strong>一人领全套</strong>若下一步每个人都要用全部结果，就按块号填满空格。每个数已有四份贡献，只需复制。</p>
</div>
</div>
</form>

第一种交付叫 **Reduce-scatter**，先归约，再将结果分片交给指定的人。第二种叫 **All-reduce**，人人都要完整的归约结果。从第一种变到第二种，只差 **All-gather**：每人拿出自己那一段，按组内顺序拼给所有人。这里的「先」「再」说的是结果关系，并不要求某处先存过一整行和。

[第 7 讲 13:43–16:48：四个和该放在哪](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=reduce-scatter)用的是另一张表。若这些数来自训练，还要先决定谁占多少权重；[有效词元数不同，为什么不能直接平均](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)。下文只搬已经约定好的贡献。

<details>
<summary>把六种集合操作放回同一份输入与输出契约</summary>

组里有 $p$ 个 rank，完整向量有 $n$ 个元素，默认 $n$ 能整除为 $p$ 块。每个元素占 $b$ 字节，完整大小 $M=nb$ 字节。rank 是通信组里约定的次序，不是显卡插槽号。根节点是指定的参与者；具体接口若区分全局编号和组内编号，要看参数定义。

| 动作 | 输入 | 谁拿什么 | 做归约吗 |
| --- | --- | --- | --- |
| Reduce | 每人一整行 | 只有根拿到一整行和 | 是 |
| Broadcast | 根的一整行 | 所有人拿到根的原值 | 否 |
| All-reduce | 每人一整行 | 所有人拿到整行和 | 是 |
| Reduce-scatter | 每人一整行 | 每人只拿归它的和，共 $n/p$ 个元素 | 是 |
| All-gather | 每人交一段 | 所有人拿到按 rank 排好的完整行 | 否 |
| All-to-all | 每人按目的地切段 | 每人接收发给自己的段，按发件人排 | 否 |

设 $x_r[j]$ 是 R$r$ 的第 $j$ 项，sum 的答案为 $y[j]=\sum_{r=0}^{p-1} x_r[j]$。在相同分块、归约算子与相容布局下，有两种分解：

$$
\begin{aligned}
\mathrm{AllReduce}&=\mathrm{AllGather}\circ\mathrm{ReduceScatter}\\
&=\mathrm{Broadcast}\circ\mathrm{Reduce}.
\end{aligned}
$$

从右往左读。第二行用同一个根。等价的是数学结果，不承诺库调用哪两个公开接口，也不承诺换了浮点加法顺序还能逐位相等。若两阶段中间先更新参数、再收集**新参数**，收回的就不是那行梯度了。[第 8 讲 02:39–03:58](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=collective)与 [ZeRO §7 的替换](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=replace)正好能对照。

</details>

## 1. A 从谁手里出发，三跳之后才归 R0？

把座位接成单向环：R0 → R1 → R2 → R3 → R0。每一轮，每个人向下一位送一块，同时从上一位收一块。**一轮只能向前走一站**，这一轮刚收到的部分和要到下一轮才转得出去。

先试最自然的办法：R0 从 A 开始，R1 从 B 开始，依此类推。盯住 A，每过一站就把当地那一列加进去。

<form class="rag-reel" id="cc-offset" tabindex="-1" aria-labelledby="cc-offset-title">
<div class="rag-toolbar">
<strong id="cc-offset-title">一样的 28，为什么不能直接按座位拼回去？</strong>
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
<figure class="diagram" id="cc-offset-full" title="先看错位的走法"><img src="assets/ring-two-phases.svg" width="480" height="390" alt="A 从 R0 经 R1、R2 到 R3，部分和为 1、6、15、28；再经 R0、R1、R2 复制 28。" /></figure>
<p><strong>先看错位的走法</strong>上排每站都要加，下排只传完成值。若只想让每个人最后集齐四块，可以按块名写回；若三轮就交货，先看 A 停到哪儿。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-offset-1" title="1 / 4　从本号出发"><img src="assets/diagrams/cc-offset-1.svg" width="480" height="390" alt="A 的 1 在 R0，另三块分别从 R1、R2、R3 出发。" /></figure>
<p><strong>从本号出发</strong>A 已经有 R0 这一份。剩下三个加数在 R1、R2、R3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-offset-2" title="2 / 4　第三跳停在上一位"><img src="assets/diagrams/cc-offset-2.svg" width="480" height="390" alt="A 的部分和按 1、6、15、28 走到 R3。" /></figure>
<p><strong>第三跳停在上一位</strong>经过 5、9、13 三次相加，结果正确。但最后的 28 在 R3，不在要求的 R0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-offset-3" title="3 / 4　错位不止 A"><img src="assets/diagrams/cc-offset-3.svg" width="480" height="390" alt="R0 到 R3 依次拿 B32、C36、D40、A28，若按座位拼，第一项是 32。" /></figure>
<p><strong>错位不止 A</strong>这就是开头那次错交。没有哪一列漏算；把内部座位误当成公开的块号，才把 32 写进了 A。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-offset-4" title="4 / 4　从目标的下一位出发"><img src="assets/diagrams/cc-offset-4.svg" width="480" height="390" alt="改从 R1 出发，A 依次为 5、14、27、28，停在 R0。四位起手改成 D、A、B、C。" /></figure>
<p><strong>从目标的下一位出发</strong>反过来从终点倒推三站。A 先拿 R1 的 5，最后加 R0 的 1。换的是调度起点，不必再花一轮搬结果。</p>
</div>
</div>
</form>

这两种环都能用于内部计算。若停在第一段就要交给调用者，等块接口规定 R0 必须拿第 0 块。若内部继续转发，能按块号写回最终位置，也可以保留前一种偏移。**块号说的是数据，座位说的是现在谁拿着它。** [按编号拼接的接口例](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=collect-order)

## 2. 四块一起动，为什么三轮就够？

现在固定用修正后的排法。每张卡都还留有自己的原始贡献。图上一行记录这一轮结束后，各座位**要在下一轮送出的那一块**，不是显存里所有东西。先猜：第二轮结束，R3 该把多少送给 R0？

<form class="rag-reel" id="cc-reduce" tabindex="-1" aria-labelledby="cc-reduce-title">
<div class="rag-toolbar">
<strong id="cc-reduce-title">每列跟一张卡，每个字母跟一块数据</strong>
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
<figure class="diagram" id="cc-reduce-full" title="四个部分和同时向右走"><img src="assets/diagrams/cc-reduce.svg" width="480" height="390" alt="四列是 R0 到 R3，起手 D4、A5、B10、C15，第三轮后为 A28、B32、C36、D40。" /></figure>
<p><strong>四个部分和同时向右走</strong>读一个字母，要斜向右下找；出了最右列就回到最左列。先沿 A 读，再任选另一种颜色重算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-reduce-1" title="1 / 4　起手：先取本地的一份"><img src="assets/diagrams/cc-reduce-1.svg" width="480" height="390" alt="R0 取 D4，R1 取 A5，R2 取 B10，R3 取 C15。" /></figure>
<p><strong>起手：先取本地的一份</strong>每块只有一份贡献。不要拿刚刚算好的整行总数来发；这四个数都是原表里的单项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-reduce-2" title="2 / 4　第一轮：收到哪列，就加哪列"><img src="assets/diagrams/cc-reduce-2.svg" width="480" height="390" alt="四人手里成为 C18、D12、A14、B24。" /></figure>
<p><strong>第一轮：收到哪列，就加哪列</strong>R2 接到 A5，加自己 A 列的 9 得 14。与此同时，R0 从环尾接到 C15，加 3 得 18。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-reduce-3" title="3 / 4　第二轮：每块已有三份"><img src="assets/diagrams/cc-reduce-3.svg" width="480" height="390" alt="四人手里成为 B26、C25、D24、A27。" /></figure>
<p><strong>第二轮：每块已有三份</strong>R3 接住 14，再加 13 得 27。R1 拿到 C18，加的必须是 7，不能拿同一行的 A5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-reduce-4" title="4 / 4　第三轮：和回到所有者"><img src="assets/diagrams/cc-reduce-4.svg" width="480" height="390" alt="四人分别得到 A28、B32、C36、D40。" /></figure>
<p><strong>第三轮：和回到所有者</strong>R0 收到 A27，加 1 得 28。C25 到 R2 加 11 得 36。现在四人各有一个完整的和，可以在这里停。</p>
</div>
</div>
</form>

检验的方法不是看 28 够不够大。给 A 的每份贡献写上人名：R1 → R2 → R3 → R0。四个人**各出现一次**。再多绕一站还加，R1 的 5 就会重复，28 变成 33。漏掉最后一站则只剩 27。沿任一块检查贡献者集合，能查出正负数恰好抵消时肉眼看不出的错。

<details>
<summary>推广到任意人数：第 k 轮该发哪块？</summary>

块下标从 0 起；取模保证环尾接回环头。第 $k$ 轮从 1 数到 $p-1$。R$r$ 在归约段发送编号 $(r-k)\bmod p$，收到编号 $(r-k-1)\bmod p$，加上本地同编号的贡献。第一轮 R0 送的是第 3 块 D；第三轮末 R0 收到第 0 块 A。

每块从自己最终所有者的下一位出发。经过 $k$ 跳有 $k+1$ 个互不重复的贡献者。最后一跳才到所有者，此时正好 $p$ 份。各条边同时忙，所以不能再把轮数乘以块数。

</details>

### 和已经齐了，最后三轮在忙什么？

现在把目标改成每人都要 `[28, 32, 36, 40]`。R0 接到的第一块来自 R3。它应该放到第一个空格，还是放进 D？

<form class="rag-reel" id="cc-gather" tabindex="-1" aria-labelledby="cc-gather-title">
<div class="rag-toolbar">
<strong id="cc-gather-title">到达顺序和写入顺序是两回事</strong>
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
<figure class="diagram" id="cc-gather-full" title="一张卡怎样收齐四块"><img src="assets/diagrams/cc-gather.svg" width="480" height="390" alt="R0 留下 A28，依次收到 D40、C36、B32；按块号输出 28、32、36、40。" /></figure>
<p><strong>一张卡怎样收齐四块</strong>图里的列固定为 A、B、C、D。观察 R0 的空格从哪边填起，再看其他三行为什么也照样填满。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-gather-1" title="1 / 4　从对角线开始"><img src="assets/diagrams/cc-gather-1.svg" width="480" height="390" alt="四行各只有自己的一个完成块，A28、B32、C36、D40。" /></figure>
<p><strong>从对角线开始</strong>颜色只表示块的身份，不表示还差几次加法。R0 已有 A，接下来把它交给 R1，自己保留一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-gather-2" title="2 / 4　第四轮：先收到最后一块"><img src="assets/diagrams/cc-gather-2.svg" width="480" height="390" alt="R0 收 D40，R1 收 A28，R2 收 B32，R3 收 C36。" /></figure>
<p><strong>第四轮：先收到最后一块</strong>R0 必须把 40 放在 D 这一格。要是按到达次序紧挨 A 写，B 那格就被占错了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-gather-3" title="3 / 4　第五轮：转发上轮收到的块"><img src="assets/diagrams/cc-gather-3.svg" width="480" height="390" alt="R0 再收 C36，R1 收 D40，R2 收 A28，R3 收 B32。" /></figure>
<p><strong>第五轮：转发上轮收到的块</strong>R0 发走的是刚收到的 D40，而不是再次发 A28。这样 R1 也能填上最后一列。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-gather-4" title="4 / 4　第六轮：每张卡补完一格"><img src="assets/diagrams/cc-gather-4.svg" width="480" height="390" alt="R0 最后收 B32，R1 收 C36，R2 收 D40，R3 收 A28。" /></figure>
<p><strong>第六轮：每张卡补完一格</strong>每轮多一块，三轮恰好补满。每个座位上 A 都是 28，转发的三跳没有再加任何本地贡献。</p>
</div>
</div>
</form>

归约段每轮让一块多带一份贡献；收集段每轮让每个人多持有一块。后者第 $k$ 轮，R$r$ 送编号 $(r-k+1)\bmod p$，收编号 $(r-k)\bmod p$。两段各 $p-1$ 轮，总计 $2(p-1)$ 轮。这是一个单向、每轮一块的教学调度，不是说库一定只用一个环或一条通道。

## 3. 192、384、768 MiB，哪张账单写错了？

保留刚才的六轮，把每个数字放大成一块 **32 MiB** 的数组。现在完整一行是 128 MiB，块里每个位置重复同一种运算。第一段的完整**输入**和第二段的完整**输出**才都是 128 MiB；第二段开始时每人手里只有 32 MiB。

<form class="rag-reel" id="cc-count" tabindex="-1" aria-labelledby="cc-count-title">
<div class="rag-toolbar">
<strong id="cc-count-title">同一轮发送，在几本账上出现？</strong>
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
<figure class="diagram" id="cc-count-full" title="先圈人，再圈方向"><img src="assets/diagrams/cc-count.svg" width="480" height="390" alt="同一条 32 MiB 消息只算一笔发送；单人六轮发 192、收 192，全组发 768 MiB。" /></figure>
<p><strong>先圈人，再圈方向</strong>图上每个小格都是一次 32 MiB 传输。先用手指圈住一个发送端；换一个圈，数字就变了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-count-1" title="1 / 4　只数归约段的 R0"><img src="assets/diagrams/cc-count-1.svg" width="480" height="390" alt="R0 连发三块，每块 32 MiB，合计 96 MiB。" /></figure>
<p><strong>只数归约段的 R0</strong>R0 发出 D4 所在的块、C18 所在的块、B26 所在的块。部分和变大不会让数组多占几格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-count-2" title="2 / 4　补上收集段"><img src="assets/diagrams/cc-count-2.svg" width="480" height="390" alt="再加三块，六次发送一共 192 MiB。" /></figure>
<p><strong>补上收集段</strong>第四到六轮又发三块。这就是四卡环里单卡发送量，是完整输入的 1.5 倍，不是 2 倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-count-3" title="3 / 4　把同一人的接收也记上"><img src="assets/diagrams/cc-count-3.svg" width="480" height="390" alt="R0 再收到六块，单人收发合计 384 MiB。" /></figure>
<p><strong>把同一人的接收也记上</strong>每轮还有一块进来。384 是两个方向的字节相加；它不表示全双工链路要串行搬两趟。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-count-4" title="4 / 4　换成四个人，只数发送"><img src="assets/diagrams/cc-count-4.svg" width="480" height="390" alt="四人各发六块，共二十四块，即 768 MiB。" /></figure>
<p><strong>换成四个人，只数发送</strong>每个小格在另一端都有一条接收记录。若把全组的收和发都相加，就是 1536 MiB，不能叫作不重复的载荷。</p>
</div>
</div>
</form>

| 理想均匀环 | 单人发 | 单人收 | 单人收发合计 | 全组发送 |
| --- | ---: | ---: | ---: | ---: |
| 归约分片 | 96 MiB | 96 MiB | 192 MiB | 384 MiB |
| 拼回整行 | 96 MiB | 96 MiB | 192 MiB | 384 MiB |
| 两段合计 | 192 MiB | 192 MiB | 384 MiB | 768 MiB |

<details>
<summary>为什么有的讲义写成两份模型大小？</summary>

完整张量有 $M$ 字节。每一段，单人发和收各是 $(p-1)M/p$，全组发 $(p-1)M$。两段合计：

$$
\begin{aligned}
V_{\text{单人发}}=V_{\text{单人收}}&=2(p-1)M/p,\\
V_{\text{单人双向}}&=4(p-1)M/p,\\
V_{\text{全组发}}=V_{\text{全组收}}&=2(p-1)M.
\end{aligned}
$$

人很多时，单人发接近 $2M$，单人双向接近 $4M$。这里那个 2 计的是**两个阶段**，不是把收和发加起来。假设分块均匀、两段元素宽度相同，不计协议头、补齐、重传和控制消息。$1\,\mathrm{MiB}=2^{20}$ 字节。

[第 7 讲 48:30–51:40 的带宽分子](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=bytes)是按算法折算的量，不是网卡读数。[ZeRO §7 的通信账](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=traffic)用参数个数 $\Psi$ 讨论每个进程的数量级，$2\Psi$ 和 $3\Psi$ 不是全网字节。把梯度和参数分别乘自己的元素字节数，再按有限人数、单向或双向的口径换算。

</details>

逻辑发送还不是物理路程。若一块 32 MiB 连过三条链路，发送端只注入 32 MiB，各链路累计却是 **96 MiB·跳**。只统计跨机器的量还要剔除机内传输；显存里读原值、写部分和、搬临时缓冲的字节又是另一笔账。

## 4. 换成树，怎样用六轮带上八个人？

让原来每个人把自己的贡献拆给两个人，仍要求出同一行和。只跟踪 C：原来的 3、7、11、15 分别拆成 `1+2`、`3+4`、`5+6`、`7+8`。现在有八个 rank，按新编号 R0 到 R7 排。**目标仍是 C = 36。**

这一回不切传输块，沿树边一次发送完整一行 $M$。每轮每人至多与一位伙伴通信，上一轮的结果要等到下一轮才继续传，不做流水。图上节点里的小数值只代表那行的 C 项。猜一下：第三轮结束，谁还不知道 36？

<form class="rag-reel" id="cc-tree" tabindex="-1" aria-labelledby="cc-tree-title">
<div class="rag-toolbar">
<strong id="cc-tree-title">四对、两对、一对，再把结果沿原边送回</strong>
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
<figure class="diagram" id="cc-tree-full" title="七条边走两个方向"><img src="assets/diagrams/cc-tree.svg" width="480" height="390" alt="八个叶端输入为 1 至 8，三轮并到 R0 得 36，三轮反向广播。" /></figure>
<p><strong>七条边走两个方向</strong>沿竖列认座位。上行每次把两群贡献合成一群；下行传的是同一个完成值。播放时只保留下一轮还要用的值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-tree-1" title="1 / 6　第一轮：四对并成四份"><img src="assets/diagrams/cc-tree-1.svg" width="480" height="390" alt="R1 到 R0、R3 到 R2、R5 到 R4、R7 到 R6，接收方得到 3、7、11、15。" /></figure>
<p><strong>第一轮：四对并成四份</strong>1 加 2 变 3，其余三对同时做。现在恰好回到了原表 C 列的四个数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-tree-2" title="2 / 6　第二轮：每份代表四个人"><img src="assets/diagrams/cc-tree-2.svg" width="480" height="390" alt="R2 给 R0 送 7，R6 给 R4 送 15，留下 10 和 26。" /></figure>
<p><strong>第二轮：每份代表四个人</strong>R0 只要接一条消息，就拿到了 R2、R3 两个人的贡献。R4 那边同理。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-tree-3" title="3 / 6　第三轮：先交给根"><img src="assets/diagrams/cc-tree-3.svg" width="480" height="390" alt="R4 把 26 交给 R0，只有 R0 得到 36。" /></figure>
<p><strong>第三轮：先交给根</strong>此时结束就是一次以 R0 为根的 Reduce。其他七个人都没有拿到规定的最终结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-tree-4" title="4 / 6　第四轮：反向展开第一条边"><img src="assets/diagrams/cc-tree-4.svg" width="480" height="390" alt="R0 把 36 复制给 R4，两个位置有完整结果。" /></figure>
<p><strong>第四轮：反向展开第一条边</strong>不再把 26 加回来。R4 成了可以继续分发的第二个起点。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cc-tree-5" title="5 / 6　第五轮：两条边同时发"><img src="assets/diagrams/cc-tree-5.svg" width="480" height="390" alt="R0 发给 R2，R4 发给 R6，四人已有 36。" /></figure>
<p><strong>第五轮：两条边同时发</strong>R0 不必亲自给每个人送一遍。R4 替右半边完成一次转发。</p>
</div>
<div class="rag-step" style="--at:25s">
<figure class="diagram" id="cc-tree-6" title="6 / 6　第六轮：给相邻伙伴补齐"><img src="assets/diagrams/cc-tree-6.svg" width="480" height="390" alt="R0、R2、R4、R6 各向右发 36，八人全部拿齐。" /></figure>
<p><strong>第六轮：给相邻伙伴补齐</strong>最后这一拍四条边同动。七条边各走过一次归约和一次广播，所以总共有十四次整行发送。</p>
</div>
</div>
</form>

同样八人，环要 14 轮；这棵树只要 6 轮。不过环每次只发八分之一行，树每次要发整行。先别判胜负：把两种走法都按每人发了多少画出来。

<form class="rag-reel" id="cc-load" tabindex="-1" aria-labelledby="cc-load-title">
<div class="rag-toolbar">
<strong id="cc-load-title">全组都发 14 份，最忙的人也一样吗？</strong>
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
<figure class="diagram" id="cc-load-full" title="根和末梢不是一样忙"><img src="assets/diagrams/cc-load.svg" width="480" height="390" alt="八人树各发 3、1、2、1、3、1、2、1 份，环每人发 1.75 份。" /></figure>
<p><strong>根和末梢不是一样忙</strong>一份就是完整向量 M。横条只数发送；竖线标出均匀环每人的 1.75 份。先找最长的两条。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-load-1" title="1 / 4　根先收三份"><img src="assets/diagrams/cc-load-1.svg" width="480" height="390" alt="R0 从 R1、R2、R4 收三整行；三个到达时刻分开。" /></figure>
<p><strong>根先收三份</strong>此刻只看归约的接收端。三条消息不能并作一轮：后一条携带的贡献还要在下层先凑齐。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-load-2" title="2 / 4　原路回去又发三份"><img src="assets/diagrams/cc-load-2.svg" width="480" height="390" alt="R0 先后发给 R4、R2、R1；R1 只在上行发过一次。" /></figure>
<p><strong>原路回去又发三份</strong>R0 发三份也收三份，末端 R1 发一份也收一份。R4 上行发一份，下行发两份，也是热点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-load-3" title="3 / 4　把八个发送端相加"><img src="assets/diagrams/cc-load-3.svg" width="480" height="390" alt="树的八条发送量之和是 14 份，R0 和 R4 各占 3 份。" /></figure>
<p><strong>把八个发送端相加</strong>不要用平均值代表最忙端点。根并非唯一忙的人，连接较多子树的 R4 同样要花力气。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-load-4" title="4 / 4　把同样的量均摊到环"><img src="assets/diagrams/cc-load-4.svg" width="480" height="390" alt="八条柱都变成 1.75 份，总量仍为 14 份。" /></figure>
<p><strong>把同样的量均摊到环</strong>环上每人发十四个八分之一行。现在工作均衡，但启动次数比这棵整向量树多。</p>
</div>
</div>
</form>

<details>
<summary>二项树、成对交换、递归减半和双树，为什么不能共用一个式子？</summary>

设 $p=2^q$。上面的二项树有 $p-1$ 条边，归约与广播各一次，全组发送 $2(p-1)M$。每层都传整行，关键路径是 $2q$ 轮。它不同于下面几种排法。

| 调度 | 每轮送什么 | 八人时每人发送多少 |
| --- | --- | --- |
| 递归倍增，全归约 | 向伙伴交换整个部分和；每轮代表人数翻倍 | 3 轮，$3M$ |
| 递归减半再倍增 | 先交换并归约对方负责的一半，保留范围逐轮减半；得到自己的块后反向扩张 | 前段 $M/2+M/4+M/8$，后段倒序，共 $1.75M$ |
| 本例整向量树 | 一路送到根，再沿原边广播 | 6 轮，因位置而异，发 $M$ 到 $3M$ |

NCCL 2.4 的双二叉树让两棵树各处理半份数据，尽量把一棵树的内部节点安排成另一棵的叶子，不让同一人同时扛两边的转发。它可配合分块流水；动机是兼顾对数级延迟与负载，不是把上面单树的轮数除二。历史机器上的性能曲线不能代入今天的设备。

</details>

### 只有六个人，能不能删掉两个座位？

<form class="rag-reel" id="cc-six" tabindex="-1" aria-labelledby="cc-six-title">
<div class="rag-toolbar">
<strong id="cc-six-title">R4 找不到 R6 时，该不该把 R4 也删掉？</strong>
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
<figure class="diagram" id="cc-six-full" title="不满的树也能归约"><img src="assets/diagrams/cc-six.svg" width="480" height="390" alt="只用 R0 至 R5，三轮向根汇合，右侧最后两份走 R4 到 R0。" /></figure>
<p><strong>不满的树也能归约</strong>把贡献换成每人一票，最后应该有六票。虚座位只用来说明错误，不能真的发消息。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-six-1" title="1 / 4　第一轮：三个真实伙伴"><img src="assets/diagrams/cc-six-1.svg" width="480" height="390" alt="R1、R3、R5 分别发给左邻，R0、R2、R4 各持两票。" /></figure>
<p><strong>第一轮：三个真实伙伴</strong>按相邻两人配对，六个人全都参与了。此时没有必要凑到八人。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-six-2" title="2 / 4　第二轮：跳过不存在的边"><img src="assets/diagrams/cc-six-2.svg" width="480" height="390" alt="R2 发给 R0，R4 等待。照搬异或 2 会让 R4 找到不存在的 R6。" /></figure>
<p><strong>第二轮：跳过不存在的边</strong>R0 有四票。R4 手里的两票没有丢，也不能把它们寄到空的第 6 号座位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-six-3" title="3 / 4　第三轮：把剩余两票交给根"><img src="assets/diagrams/cc-six-3.svg" width="480" height="390" alt="R4 的两票加入 R0 的四票，总数为六。" /></figure>
<p><strong>第三轮：把剩余两票交给根</strong>树可以不满，重要的是每份贡献有且只有一条上行路径。三轮实际发了五条消息。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-six-4" title="4 / 4　广播只走真实边"><img src="assets/diagrams/cc-six-4.svg" width="480" height="390" alt="先从 R0 到 R4，再到 R2，最后三对并行，六处各有六票。" /></figure>
<p><strong>广播只走真实边</strong>归约的真实边反向各走一次，仍是三轮。空座位从头到尾都没有出现过一票。</p>
</div>
</div>
</form>

环对任意 $p\ge2$ 都能排；能不能**等分数据**是另一个条件。树也可以不满。要小心的是无修改的二进制异或配对和每轮严格平分：常假设人数是 2 的幂。不能拿 $\log_2 6$ 当轮数，更不能寻址 R6、R7。可以先合并部分参与者、处理不等大的子群或另选调度，代价要重算。

## 5. 六轮和十四轮，谁先结束？

每次起步都要花时间，搬的东西越多又要花越久。给这两笔时间分别上色。仍是八个人，假设每轮启动要 **5 微秒**，单方向有效带宽是 **20 GB/s**，也就是每微秒搬 **20,000 字节**。假定各边同速、没有争用、收发可以并行，暂不计本地加法和显存访问。

<form class="rag-reel" id="cc-time" tabindex="-1" aria-labelledby="cc-time-title">
<div class="rag-toolbar">
<strong id="cc-time-title">把 4 KiB 放大到 1 MiB，赢家会换吗？</strong>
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
<figure class="diagram" id="cc-time-full" title="两种消息，同一把时间尺"><img src="assets/diagrams/cc-time.svg" width="480" height="390" alt="横轴均到 360 微秒。4 KiB 时环约 70、树约 31；1 MiB 时环约 162、树约 345。" /></figure>
<p><strong>两种消息，同一把时间尺</strong>蓝段是启动时间，橙段是搬数据的时间。所有行都用同一把尺，不要只数有几轮。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-time-1" title="1 / 4　只算起步"><img src="assets/diagrams/cc-time-1.svg" width="480" height="390" alt="十四轮花 70 微秒，六轮花 30 微秒。" /></figure>
<p><strong>只算起步</strong>先让消息趋近于零。环还没搬东西，在这个模型里就比树多用了 40 微秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-time-2" title="2 / 4　装入 4 KiB"><img src="assets/diagrams/cc-time-2.svg" width="480" height="390" alt="环多约 0.36 微秒，树多约 1.23 微秒，小消息树快。" /></figure>
<p><strong>装入 4 KiB</strong>完整向量 4096 字节。上方几乎看不见橙段；下方把这笔时间单独放大，差额仍不到一微秒，抵不过多起步八次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-time-3" title="3 / 4　把环的消息放大"><img src="assets/diagrams/cc-time-3.svg" width="480" height="390" alt="1 MiB 时环加 91.75 微秒，合计 161.75 微秒。" /></figure>
<p><strong>把环的消息放大</strong>十四轮每轮只送八分之一行。先别改树，算算树那六个整行需要多长的橙段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-time-4" title="4 / 4　也把树的消息放大"><img src="assets/diagrams/cc-time-4.svg" width="480" height="390" alt="1 MiB 时树加 314.57 微秒，合计 344.57 微秒。" /></figure>
<p><strong>也把树的消息放大</strong>省下 40 微秒启动，却多出约 223 微秒传输。比较的是两种明确的教学排法，不是库一定会选哪一种。</p>
</div>
</div>
</form>

<details>
<summary>带单位复算，并求这两个模型恰好一样快的点</summary>

每轮启动成本 $\alpha$ 用秒，单向带宽 $B$ 用字节每秒，$M$ 用字节。一次传 $m$ 字节耗时约 $\alpha+m/B$。整向量树假定 $p=2^q$，不做流水：

$$
\begin{aligned}
T_{\rm ring}&\approx 2(p-1)(\alpha+M/(pB)),\\
T_{\rm tree}&\approx 2q(\alpha+M/B).
\end{aligned}
$$

八人时直接用微秒和字节：环是 $70+1.75M/20000$，树是 $30+6M/20000$。取 $1\,\mathrm{KiB}=1024$ 字节、$1\,\mathrm{GB}=10^9$ 字节。

| 完整向量 | 环，微秒 | 树，微秒 |
| --- | ---: | ---: |
| 4 KiB | 70.3584 | 31.2288 |
| 1 MiB | 161.7504 | 344.5728 |

两者相等要求 $40=(6-1.75)M/20000$，连续近似得到 $M\approx188235$ 字节，约 184 KiB。这里只求交点，不保证这个字节数正好符合分块和对齐要求。若设备给出的是比特率，先换算成字节率；双向峰值也不能直接当单向带宽。半双工、共享网卡、多个通道、算术和内存成本都可能改变结论，更不能拿这个点去预测双树、交换机内归约或特定 GPU。

</details>

## 6. 过机房里的慢链路，为什么可以少搬？

把八人放进两台机器，左边 R0–R3，右边 R4–R7。每台只有一张对外网卡，机内比机间快。完整向量仍取 128 MiB。若沿编号连环，越过机器边界的只有 R3 → R4 和 R7 → R0。猜猜两台机器**各向外发**多少。

<form class="rag-reel" id="cc-fabric" tabindex="-1" aria-labelledby="cc-fabric-title">
<div class="rag-toolbar">
<strong id="cc-fabric-title">从每人发送改数每台机器的出口</strong>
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
<figure class="diagram" id="cc-fabric-full" title="同样的答案，出口两种走法"><img src="assets/diagrams/cc-fabric.svg" width="480" height="390" alt="连续排号单环每台外发 224 MiB；先在机内分片，四组交换时每台外发 128 MiB。" /></figure>
<p><strong>同样的答案，出口两种走法</strong>看穿过中线的箭头。上下两种排法都要让八个人拿到同一行和，差别是何时让本机的贡献先合并。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-fabric-1" title="1 / 4　先沿一条大环走"><img src="assets/diagrams/cc-fabric-1.svg" width="480" height="390" alt="八卡环每轮每条边 16 MiB，十四轮后两条跨机边各 224 MiB。" /></figure>
<p><strong>先沿一条大环走</strong>左边只有 R3 往右发，右边只有 R7 往左发。不能把八个人的全部发送量都算成网卡流量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-fabric-2" title="2 / 4　先在各自机器内合并"><img src="assets/diagrams/cc-fabric-2.svg" width="480" height="390" alt="每台机器做四人归约分片，机内每人留一个 32 MiB 的局部和。" /></figure>
<p><strong>先在各自机器内合并</strong>从头换排法。C 在左边是 1+2+3+4=10，右边是 5+6+7+8=26。此刻还没有一个人知道全局的 C。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-fabric-3" title="3 / 4　同号块跨机互换一次"><img src="assets/diagrams/cc-fabric-3.svg" width="480" height="390" alt="四对各向对面发 32 MiB，C 两边都从 10 和 26 算出 36。" /></figure>
<p><strong>同号块跨机互换一次</strong>每台外发 4×32=128 MiB，也收到 128 MiB。四对伙伴共用一张网卡，并没有凭空多出四倍带宽。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-fabric-4" title="4 / 4　各自在机内拼回整行"><img src="assets/diagrams/cc-fabric-4.svg" width="480" height="390" alt="全局 A、B、C、D 在两台机器里分别复制，八人都拿到四块。" /></figure>
<p><strong>各自在机内拼回整行</strong>最后一段不再越过中线。少的是慢链路的负担，代价是多安排机内阶段和启动；还不能断言整步更快。</p>
</div>
</div>
</form>

这组数假定二人间直接交换整片再各自相加。大环每台向外发 $14\times16=224$ MiB，分层排法每台只发 128 MiB，少了 96 MiB。若问两台合计，按发送算分别是 448 和 256 MiB。实际还得看 GPU 到网卡的路径、PCIe 根、NVLink 或 NVSwitch 范围、交换网络超售、通道映射和其他作业争用。逻辑树也不等于布线的树。[第 8 讲 04:22–06:56：邻居网格与树形互联](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=topology)

## 7. 轮数和字节都算对，还会在哪里失手？

### 十个位置不能均分给四个人

换一行十个位置，编号 0 到 9。若只给每人两个槽，最后两个数到哪里去了？下图 A 到 D 的四种颜色沿用为四个收件位置。

<form class="rag-reel" id="cc-tail" tabindex="-1" aria-labelledby="cc-tail-title">
<div class="rag-toolbar">
<strong id="cc-tail-title">让位置 9 留下，让补的两项退出</strong>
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
<figure class="diagram" id="cc-tail-full" title="四段等长，只有十项有效"><img src="assets/diagrams/cc-tail.svg" width="480" height="390" alt="十个真实位置后添两个零，切成四组三项，回收后只保留原十项。" /></figure>
<p><strong>四段等长，只有十项有效</strong>先画出真实边界，再决定接口能否接收这样的形状。图里写的是位置号，填充值另标为零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-tail-1" title="1 / 4　向下取整丢了尾巴"><img src="assets/diagrams/cc-tail-1.svg" width="480" height="390" alt="四段各两项只覆盖位置 0 至 7，8 和 9 没有去处。" /></figure>
<p><strong>向下取整丢了尾巴</strong>一旦漏掉真实位置，以后再怎么拼接也找不回它们。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-tail-2" title="2 / 4　每人输入都补齐"><img src="assets/diagrams/cc-tail-2.svg" width="480" height="390" alt="在每份完整输入后面添加两个 sum 的中性值，长度变成 12。" /></figure>
<p><strong>每人输入都补齐</strong>这里求和，才可以补零。换成取最大值，面对全负数就不能照抄这个中性值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-tail-3" title="3 / 4　分成相同大小的四段"><img src="assets/diagrams/cc-tail-3.svg" width="480" height="390" alt="R0、R1、R2 各三项，R3 收位置 9 和两个填充槽。" /></figure>
<p><strong>分成相同大小的四段</strong>每人接收三项。R3 只有一项是真数据，不能把两个填充槽当成额外的参数或训练样本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-tail-4" title="4 / 4　按原长度剪回"><img src="assets/diagrams/cc-tail-4.svg" width="480" height="390" alt="重新拼接后只取前十项，8、9 仍在，补位退出。" /></figure>
<p><strong>按原长度剪回</strong>记住原始长度和切法。若不再拼回去，持有最后一片的人也必须知道本片的有效范围。</p>
</div>
</div>
</form>

NCCL 的等块 ReduceScatter 不能直接表达任意长的最后一段。PyTorch 2.9 的 `reduce_scatter_tensor` 要求各方输出同尺寸，输入元素数是输出的组大小倍；`all_gather_into_tensor` 要求各方输入等尺寸。列表版 `all_gather` 文档允许不等尺寸，要预备匹配的输出列表，并确认所选后端支持。支持某个不等长接口，不等于所有操作都可以随意少发。

### 总长度都是四行，也能收错

All-to-all 不做加法。发件人先按目的地分段，收件人按发件人排列。缩成三人，每行数据宽度、类型一致，只数第 0 维有几行。下面的发件表每行加起来是 4，每列加起来也是 4。R1 能直接拿自己的发件单当收件单吗？

<form class="rag-reel" id="cc-split" tabindex="-1" aria-labelledby="cc-split-title">
<div class="rag-toolbar">
<strong id="cc-split-title">读发件单要横看，读收件单要竖看</strong>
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
<figure class="diagram" id="cc-split-full" title="R1 发 2、1、1，收 3、1、0"><img src="assets/diagrams/cc-split.svg" width="480" height="390" alt="三行发件数为 1、3、0 和 2、1、1 以及 1、0、3。中列是 R1 应收的数量。" /></figure>
<p><strong>R1 发 2、1、1，收 3、1、0</strong>总行数都没变。先拿一支笔圈住 R0 发往 R1 的那个 3，找到接收端必须给它留的三个位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-split-1" title="1 / 4　先看 R1 发到哪里"><img src="assets/diagrams/cc-split-1.svg" width="480" height="390" alt="发件表中间一行是 2、1、1，按目的地拆成三段。" /></figure>
<p><strong>先看 R1 发到哪里</strong>R1 给 R0 两行，自己留一行，给 R2 一行。这张单只决定发送，不能约束别人回几行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-split-2" title="2 / 4　沿着中列找来件"><img src="assets/diagrams/cc-split-2.svg" width="480" height="390" alt="R0 给 R1 三行，R1 给自己一行，R2 给 R1 零行。" /></figure>
<p><strong>沿着中列找来件</strong>收件单必须是 3、1、0。零行也占一个来源的位置，不能把后面的来源向前错一格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-split-3" title="3 / 4　照抄行，容量够但边界错"><img src="assets/diagrams/cc-split-3.svg" width="480" height="390" alt="错误收法按 2、1、1 划四格，第一段少一格，最后一段多一格。" /></figure>
<p><strong>照抄行，容量够但边界错</strong>这不是换顺序后还能用的结果。签名已经不相容，实际可能报错、挂起或损坏数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-split-4" title="4 / 4　按列留位置"><img src="assets/diagrams/cc-split-4.svg" width="480" height="390" alt="来自 R0 的三行紧挨着，R1 自己的一行在最后，R2 占零格。" /></figure>
<p><strong>按列留位置</strong>逐对检查：从 i 发给 j 的数量，必须等于 j 为 i 预留的数量。行和列都等于四还不足以证明这一点。</p>
</div>
</div>
</form>

这里用的是 PyTorch `all_to_all_single` 的显式分段语义，不是把 NCCL 等长 AlltoAll 改成可变长。省略分段时，第 0 维要能等分；显式指定时，同一对端的数量、元素类型与行内布局要相容。[第 7 讲 16:48–19:44：为什么专家会收到不等量的数据](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=transpose) · [对照接口的收件单](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-ledger)

### 每个人都调用两次，为什么加成了 29 和 31？

回到最初四张卡。只把 A、B 拆成两次等大的全归约，R1 把顺序颠倒。其他人都没变。第一轮的 5 变成了什么？

<form class="rag-reel" id="cc-order" tabindex="-1" aria-labelledby="cc-order-title">
<div class="rag-toolbar">
<strong id="cc-order-title">通信按调用位置会合，不认识变量名</strong>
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
<figure class="diagram" id="cc-order-full" title="把 R1 的两张票交换"><img src="assets/diagrams/cc-order.svg" width="480" height="390" alt="正确顺序得到 A28、B32。R1 反序时两次分别得到 29、31。" /></figure>
<p><strong>把 R1 的两张票交换</strong>两次结果加起来仍是 60，只验总和查不出这次错误。看每笔贡献进了哪一个槽。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-order-1" title="1 / 4　都先交 A"><img src="assets/diagrams/cc-order-1.svg" width="480" height="390" alt="四人的第一槽是 1、5、9、13，第二槽是 2、6、10、14。" /></figure>
<p><strong>都先交 A</strong>相同组、相同顺序，每列都有一致的身份。两次归约本应分别得到 28 和 32。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-order-2" title="2 / 4　只有 R1 把 B 提到前面"><img src="assets/diagrams/cc-order-2.svg" width="480" height="390" alt="R1 两条连线交叉，6 去第一槽，5 去第二槽。" /></figure>
<p><strong>只有 R1 把 B 提到前面</strong>张量大小、类型和操作完全相同。通信层并不能从这些信息知道程序员叫它 A 还是 B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-order-3" title="3 / 4　第一槽多了一点"><img src="assets/diagrams/cc-order-3.svg" width="480" height="390" alt="第一槽的 1、6、9、13 合成 29。" /></figure>
<p><strong>第一槽多了一点</strong>其他三人以为拿到的是 A，R1 却以为这是 B。每个人甚至可能都看到了同一个 29。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-order-4" title="4 / 4　第二槽正好少了一点"><img src="assets/diagrams/cc-order-4.svg" width="480" height="390" alt="第二槽的 2、5、10、14 合成 31；两槽相加仍是 60。" /></figure>
<p><strong>第二槽正好少了一点</strong>不要只查总和。用按位置可核的小整数和一致的调用记录，才能发现这类静默错配。</p>
</div>
</div>
</form>

先核对参与的进程组、组内编号，再核操作顺序、归约类型、元素数、数据类型和布局。有一人走条件分支跳过一次，别人可能一直等；形状恰好相同则未必报错。多线程发起或并用多个 NCCL 进程组，还要保证各进程间的执行次序一致，并按框架要求同步。[同槽错配的另一例](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=slot-order)

### 已经返回，能不能把原缓冲区拿去改？

<form class="rag-reel" id="cc-ready" tabindex="-1" aria-labelledby="cc-ready-title">
<div class="rag-toolbar">
<strong id="cc-ready-title">归约要走四拍，三拍计算能遮住几拍？</strong>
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
<figure class="diagram" id="cc-ready-full" title="沿依赖读时间轴"><img src="assets/diagrams/cc-ready.svg" width="480" height="390" alt="生产占 0 到 2，通信占 2 到 6，独立计算占 2 到 5，使用结果从 6 开始。" /></figure>
<p><strong>沿依赖读时间轴</strong>刻度是自拟的时间单位。试着把用结果的那一小段左移一格，看它会撞上谁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cc-ready-1" title="1 / 4　先把输入写完"><img src="assets/diagrams/cc-ready-1.svg" width="480" height="390" alt="生产占前两拍，通信起点接在第 2 拍之后。" /></figure>
<p><strong>先把输入写完</strong>生产还没完成，通信就不能安全读取。跨流时要有明确依赖，而不是指望谁碰巧先跑完。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cc-ready-2" title="2 / 4　发起后就读，撞上写回"><img src="assets/diagrams/cc-ready-2.svg" width="480" height="390" alt="通信从 2 到 6，若在 3 就使用，读写区间相交。" /></figure>
<p><strong>发起后就读，撞上写回</strong>主机拿到异步句柄，不代表设备已写完。过早复用、覆盖或释放这块存储也一样危险。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cc-ready-3" title="3 / 4　换成无关的计算"><img src="assets/diagrams/cc-ready-3.svg" width="480" height="390" alt="独立计算从 2 到 5，通信仍到 6。" /></figure>
<p><strong>换成无关的计算</strong>这三拍没有碰通信缓冲，可以并排放。若两者争用算力或带宽，真实结束时间还可能后移。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cc-ready-4" title="4 / 4　最后一拍仍要等"><img src="assets/diagrams/cc-ready-4.svg" width="480" height="390" alt="第 5 到 6 拍有一拍等待，使用结果移到 6 之后。" /></figure>
<p><strong>最后一拍仍要等</strong>在这张理想时间线上，重叠遮住三拍，没有抹掉最后一拍。把依赖放在真正消费之前。</p>
</div>
</div>
</form>

PyTorch 2.9 对 CUDA 集合的 `Work.wait()` 描述是给当前活动流建立等待关系，不是让 CPU 等到所有 GPU 空闲。在别的流消费还要把依赖传过去。CPU 集合的等待语义不同。单独测通信、测完整训练步、看两条流的时间线，回答的也不是同一个问题。[谁在等谁](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=wait-edge) · [性能分析专题](#/c/stanford-cs336-2026/lec/ext06?v=notes)

## 8. 合上图，换一组条件

<details>
<summary>六个人，完整输入每人 120 MiB，等块环每人发多少？</summary>

每块 20 MiB；每段五轮，各发 100 MiB。两段每人发 200 MiB、收 200 MiB，双向合计 400 MiB。全组只数发送是 1200 MiB。无需凑成八个人。

</details>

<details>
<summary>树与环全组都发送 14 份，能推出时间相同吗？</summary>

不能。六轮整行和十四轮小块的关键路径不同，根和末梢也不等忙。还要考虑启动、流水、端点、慢链路和争用。

</details>

<details>
<summary>R2 只有 C36，A、B、D 是不是丢了？</summary>

它们分别在 R0、R1、R3。若 R2 只负责更新 C，就不必收齐整行梯度；若人人都要整行，才补上收集段。[下一篇：谁更新 C 对应的那一段参数](#/c/stanford-cs336-2026/lec/ext08?v=notes&section=sh-owner)

</details>

<details>
<summary>两个人调用同尺寸归约，一个先 A 后 B，另一个反过来，会按变量名配对吗？</summary>

不会。用原表前两人单独成组，正确应得 6、8；反序会把 1 和 6、2 和 5 配成 7、7。挂不挂起不是正确性的判据。

</details>

<details>
<summary>从环换成树，结果末位不同，是否一定是错传？</summary>

不是。浮点加法有舍入，改括号可能改低位。先用可精确表示的小整数查每个位置和所有权，再按误差约定对照浮点结果。同一次成功的全归约各参与者应拿到同一个结果；换算法的两次运行不保证逐位相同。

</details>

## 来源、版本与范围

- NVIDIA，[Collective Operations](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html)，页题为 NCCL 2.32.3 的快照。按集合定义、组内顺序和等块约束解读；不是课程依赖版本声明。
- Sylvain Jeaugey，[Massively Scale Your Deep Learning Training with NCCL 2.4](https://developer.nvidia.com/blog/massively-scale-deep-learning-training-nccl-2-4/)，2019-02-04，Double binary trees、Performance at scale、Effect on DL training。双树和分层环的设计动机来自原文，八人单树、出口示例和性能数字为自拟。
- PyTorch Contributors，[Distributed communication package](https://docs.pytorch.org/docs/2.9/distributed.html)，2.9 文档，源码链接指向 v2.9.1。选读 Groups、同步与异步集合、`all_reduce`、两种收集、`reduce_scatter_tensor`、`all_to_all_single` 与不等长示例。版本与后端不可互相代替。
- Samyam Rajbhandari、Jeff Rasley、Olatunji Ruwase、Yuxiong He，[ZeRO: Memory Optimizations Toward Training Trillion Parameter Models](https://arxiv.org/abs/1910.02054v3)，v3，2020-05-13，§§5、7。仅对照所有权和通信口径，详见[第 8 讲论文精读](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=wire)。arXiv 非独占分发许可不等同于公开翻译许可。
- [Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，Percy Liang 第 7 讲、Tatsunori Hashimoto 第 8 讲。时间指英文字幕对应的讲述段，不是换页时刻。本专题无独立课堂。图、整数表和时间模型均为编者推演，非硬件测量或库内部轨迹。课程的概念与接口辅助边界见 [A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)和[公共资料](#/c/stanford-cs336-2026)。
