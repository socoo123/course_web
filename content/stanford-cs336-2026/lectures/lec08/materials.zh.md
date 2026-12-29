---
title: ZeRO 精读 · 分掉副本，别分丢贡献
source: Samyam Rajbhandari、Jeff Rasley、Olatunji Ruwase、Yuxiong He · ZeRO: Memory Optimizations Toward Training Trillion Parameter Models · arXiv:1910.02054v3，2020-05-13
license: 固定版为 arXiv 非独占分发许可。这里是独立精读、推导和编者自绘算例，不是论文译文。
status: 核心 §§3、4.1、5、7，另读 ZeRO-R 与实施评测等选段。未作全文翻译或实验复现。
---

# ZeRO：分掉副本，别分丢贡献

**B 归 1 号卡更新。那 0 号卡能不能连 B 的梯度也不算？**

假设它真的跳过了。1 号卡看到自己的样本给 B 的梯度是 4，于是按 4 改。可是 0 号卡的样本会给出 2。两边样本等重，正确的平均数应该是 3。明明只想少存一份数据，怎么把这次训练也改了？

Rajbhandari 等人的 ZeRO 把三个决定分开：**谁贡献，谁保管，谁此刻需要读。** 先跟着下面四个参数在两张卡上走一圈，再看论文里「少存八倍」「通信量不变」「能放万亿参数」各需要什么条件。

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

## 1. 一个 B，为什么需要 16 字节？

取两个先后执行的单元。第一单元有 A、B，第二单元有 C、D。计算用权重分别是 10、20、30、40。现在只看 B。前向要读 20，更新时还得知道这次该往哪里改、过去怎么改过。它们各自有存放的位置。

<form class="rag-reel" id="ledger" tabindex="-1" aria-labelledby="ledger-title">
<div class="rag-toolbar">
<strong id="ledger-title">把 B 的四笔额外开销一格格放回去</strong>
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
<figure class="diagram" id="ledger-full" title="一个位置，五个同形字段"><img src="assets/diagrams/ledger.svg" width="472" height="416" alt="B 的 FP16 权重与梯度各两字节，FP32 主权重和一阶、二阶矩各四字节，共十六字节。" /></figure>
<p><strong>计算值只占两小格</strong>沿这一行数格子。紫色三笔是论文说的优化器状态：主权重与两个矩，不只有最后两份历史。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ledger-1" title="1 / 4　只放计算用权重"><img src="assets/diagrams/ledger-1.svg" width="472" height="416" alt="第一条蓝带占两个字节，只有计算权重，累计 2 字节。" /></figure>
<p><strong>20 只需要 2 字节</strong>这里是在列存储清单，不是追踪某一库的分配次序。计算读到的低精度参数占两格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ledger-2" title="2 / 4　留出梯度的位置"><img src="assets/diagrams/ledger-2.svg" width="472" height="416" alt="计算权重后有两格橙色梯度，累计 4 字节。" /></figure>
<p><strong>2 加 2，共 4 字节</strong>梯度和参数同形，但一个是这步的导数，一个是被改的数。二者不是同一份数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ledger-3" title="3 / 4　放进高精度主权重"><img src="assets/diagrams/ledger-3.svg" width="472" height="416" alt="新增四格紫色主权重，累计 8 字节。" /></figure>
<p><strong>再加 4，共 8 字节</strong>小的更新累积在 FP32 主权重上。计算用副本和它可能数值相近，却是两份不同的存储。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ledger-4" title="4 / 4　把两份历史补齐"><img src="assets/diagrams/ledger-4.svg" width="472" height="416" alt="主权重之后两段各四格，两矩合计八字节，优化器部分十二字节，全部十六字节。" /></figure>
<p><strong>最后两笔各占 4 字节</strong>Adam 还要跟踪一阶矩和二阶矩。主权重、两个矩共 12 字节，加上开头的 4，合计 16。</p>
</div>
</div>
</form>

**原文的约定**（§3.1，物理页 7–8）。$\Psi$ 是参数**个数**。计算权重和梯度各用 FP16；主权重、Adam 的一阶矩与二阶矩各用 FP32。作者把后三项合称为优化器状态，系数 $K=12$。于是四个参数每份训练状态要 64 字节。论文举的 1.5B 模型，单存低精度权重是 3 GB，列齐这些状态就到 24 GB。

**不是所有 Adam 都是 16。** 先检查实际保存的张量：有没有另存主权重，梯度是否用 FP32，两个矩是否同精度。自动混合精度选的计算类型，并不能替你回答这些问题。下文 GB 按十亿字节，模型规模后的 B 表示十亿个参数。

<details><summary>给三类存储命名，避免稍后把「存」和「传」混成一件事</summary>

用 $b_p,b_g,b_o$ 表示每个参数对应的计算权重、梯度和优化器状态各占多少**存储字节**。论文这一版取 $(2,2,12)$，普通数据并行每张卡的模型状态为

$$
M_{\rm DP}=\Psi(b_p+b_g+b_o).
$$

若有独立主权重，已经计入 $b_o$，不要又加到 $b_p$。稍后另用 $s_p,s_g$ 表示网络上传一个权重或梯度元素的字节数。哪怕梯度先按两字节存，通信前也可以转换为四字节；转换缓冲还可能增加瞬时占用。

</details>

还有一笔不在这五个字段里。§3.2 分三类讨论：反向要读的激活、展平或归约时额外占用的临时缓冲、不同寿命的分配交错留下的空洞。1.5B 个数若一次展成 FP32，还会有一块 6 GB 的临时量。**能存下 24 GB 的状态，不等于能在 24 GB 上训练。** 先把状态冗余解决掉，再回来处理这三笔。

[课堂 13:28–15:05 · 16 字节](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p17) · [27:55–28:54 · 为什么另一张表用 12 字节](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p28)

## 2. 同样四个参数，哪一行先从两份变一份？

两张卡各运行一个进程，编号 R0、R1，以下也叫 rank。R0 读第一份数据，R1 读第二份。把 A、C 指派给 R0 更新，把 B、D 指派给 R1。这样每个单元都有一半参数归对方。先不管数据怎样送过去，只问：**跨单元需要保留的槽位，哪些可以不再两边都占？**

<form class="rag-reel" id="ownership" tabindex="-1" aria-labelledby="ownership-title">
<div class="rag-toolbar">
<strong id="ownership-title">从两套完整账本，到每个位置只留一套</strong>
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
<figure class="diagram" id="ownership-full" title="两卡最后各留哪两列？"><img src="assets/diagrams/ownership.svg" width="472" height="416" alt="两张卡的权重、梯度、优化器各有四列。全分片时 R0 只常驻 A、C，R1 只常驻 B、D。" /></figure>
<p><strong>A、C 找 R0；B、D 找 R1</strong>蓝、橙、紫分别是计算权重、梯度槽、优化器状态。格子表示一个参数的位置，不按字节比例画。空框表示不用长期留，不表示永远不读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ownership-1" title="1 / 4　普通数据并行"><img src="assets/diagrams/ownership-1.svg" width="472" height="416" alt="R0、R1 的三行四列全部有色，每卡权重 8、梯度 8、优化器 48，合计 64 字节。" /></figure>
<p><strong>每张卡 64 字节</strong>四个位置，每个 16 字节。两卡都留全套；归约完成后每人都能更新四个位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ownership-2" title="2 / 4　第一阶段，只分紫色"><img src="assets/diagrams/ownership-2.svg" width="472" height="416" alt="两卡的紫色各剩两列，计算权重和梯度仍齐全，8 加 8 加 24 等于 40 字节。" /></figure>
<p><strong>每张卡 40 字节</strong>R0 不再为 B、D 留主权重和矩。R1 做相反的事。两卡仍有完整的计算权重和梯度槽。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ownership-3" title="3 / 4　第二阶段，再分橙色"><img src="assets/diagrams/ownership-3.svg" width="472" height="416" alt="橙、紫两行只保留各自负责的两列。每卡 8 加 4 加 24 等于 36 字节。" /></figure>
<p><strong>每张卡 36 字节</strong>最终归约结果只给更新者。要真正得到这笔节省，还得边算边送，不能等所有临时梯度都到齐才动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ownership-4" title="4 / 4　第三阶段，蓝色也分"><img src="assets/diagrams/ownership-4.svg" width="472" height="416" alt="三行都只保留各自两列，每卡 4 加 4 加 24 等于 32 字节，两卡合计 64。" /></figure>
<p><strong>每张卡 32 字节</strong>R0 长期只留 A、C 三类状态，R1 只留 B、D。现在算第一单元时，R0 缺 B，R1 缺 A。</p>
</div>
</div>
</form>

这是 §§4.1、5.1–5.4 要解决的矛盾。数据并行保留了整块矩阵乘，本地计算不必越切越细，代价是各存一整套。作者注意到，**整个训练过程需要，不等于每张卡时时刻刻都需要**。三步是累积的，论文写作 $P_{os}$、$P_{os+g}$、$P_{os+g+p}$，依次把更新历史、归约后的梯度、计算权重也纳入分片。

图里在数**可容纳的模型状态**，不是说每个槽在每个瞬间都已写入，更不是运行时峰值。第二步缺一个及时释放的动作，第三步缺一个临时补齐的动作。接下来把这两件事补上。

## 3. 0 号不更新 B，为什么它的 2 还得送出去？

第一阶段，先让每人有地方放完整的本地梯度。用四个小整数代表两份等权数据各自产生的梯度：

| 贡献者 | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| R0 | 1 | 2 | 3 | 4 |
| R1 | 3 | 4 | 5 | 6 |

先不看答案，划掉 R0 不负责的两列、R1 不负责的两列。划掉的四个数，是该删除，还是该**送到另一边再删除**？

<form class="rag-reel" id="reduce" tabindex="-1" aria-labelledby="reduce-title">
<div class="rag-toolbar">
<strong id="reduce-title">让每份梯度抵达真正需要它的人</strong>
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
<figure class="diagram" id="reduce-full" title="分配更新权，不删任何贡献"><img src="assets/diagrams/reduce.svg" width="472" height="416" alt="两卡贡献按列平均为 2、3、4、5。按示例更新得 8、17、26、35，再让两卡读到相同结果。" /></figure>
<p><strong>最后两边都要读到 17</strong>图中先按列取平均，再只在负责的卡上改数。为让版本变化一眼可算，更新暂用旧值减平均梯度，不拿这条规则模拟 Adam。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reduce-1" title="1 / 5　两张卡都算四列"><img src="assets/diagrams/reduce-1.svg" width="472" height="416" alt="R0 的 A 至 D 为 1、2、3、4，R1 为 3、4、5、6。" /></figure>
<p><strong>B 收到的两份数不同</strong>R0 算到 2，R1 算到 4。先让它们都存在。列名相同，说明它们是同一位置的不同贡献。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reduce-2" title="2 / 5　把对方缺的送过去"><img src="assets/diagrams/reduce-2.svg" width="472" height="416" alt="A、C 列箭头向 R0，B、D 列箭头向 R1；B 收到的是 2，不是 3。" /></figure>
<p><strong>有两组相反方向的传输</strong>R0 把 B、D 的 2、4 送给 R1；R1 把 A、C 的 3、5 送给 R0。本地那份也要参与相加。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reduce-3" title="3 / 5　归约后分给更新者"><img src="assets/diagrams/reduce-3.svg" width="472" height="416" alt="按列平均后，R0 的 A、C 分别是 2、4；R1 的 B、D 分别是 3、5。" /></figure>
<p><strong>R0 拿 2、4，R1 拿 3、5</strong>两边样本等重。B 的两份贡献相加得 6，除以 2 才是要用的 3。R0 不必再得到这个完整结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reduce-4" title="4 / 5　各改自己的一段"><img src="assets/diagrams/reduce-4.svg" width="472" height="416" alt="更新后 R0 产生 A 为 8、C 为 26，R1 产生 B 为 17、D 为 35，空格表示尚未收到新版本。" /></figure>
<p><strong>新值还没传给同伴</strong>R0 得到 10 减 2、30 减 4。R1 得到 20 减 3、40 减 5。谁也不要用旧的另一半开始下一步。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="reduce-5" title="5 / 5　收齐这一版的参数"><img src="assets/diagrams/reduce-5.svg" width="472" height="416" alt="新参数从各自更新者向对方补齐，两行都是 8、17、26、35。" /></figure>
<p><strong>两卡下一步又能各读各的样本</strong>把新权重拼齐，两人都看到 8、17、26、35。注意反方向回去的是 B 的新值 17，不是 B 的平均梯度 3。</p>
</div>
</div>
</form>

**编者算例与论文的分界。** 这里故意用步长 1 的简单更新展示传什么、哪个版本能读；不是把 Adam 的公式改成减法。若按论文的 Adam，拥有者还要更新本地对应的主权重和两个矩，再生成计算副本。前两节的字节数始终按论文的 Adam 状态清单。归约可以先求和再按目标缩放，不能把求和原语误解成自动完成所有归一化；样本权重不等时也不能一律除以卡数。

§5.1 明确给出更新职责和步末收集参数。上面采用的是一种让归约结果仅到更新者的排法，可与[课堂 16:49–19:15](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p20)对照。论文 §7.2.1 具体展开的通信推导是**已分梯度**的版本。第一阶段只分优化器这件事本身，不能唯一确定同步图。

## 4. 从 40 到 36，省下的两个槽是什么时候消失的？

如果把四列梯度全部算完才发送，哪怕最后只剩两列，刚才仍同时占过四列。用「最后只剩多少」冒充「中途最多多少」，问题就在这里。第二阶段的关键是改变寿命，不是把四列算式删成两列。

<form class="rag-reel" id="lifetime" tabindex="-1" aria-labelledby="lifetime-title">
<div class="rag-toolbar">
<strong id="lifetime-title">反向从 C、D 开始，每出一段就归约一段</strong>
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
<figure class="diagram" id="lifetime-full" title="数每张卡同时活着几格"><img src="assets/diagrams/lifetime.svg" width="472" height="416" alt="两卡逐段算梯度，活动槽数依次 2、1、3、2。没有一刻必须保留四个本地贡献。" /></figure>
<p><strong>先算第二单元，再算第一单元</strong>描边空槽不占本例临时存储。最忙时每人有一个已经归好的结果和两个刚算出的贡献，最后只剩两个结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lifetime-1" title="1 / 4　先出来的是 C、D"><img src="assets/diagrams/lifetime-1.svg" width="472" height="416" alt="两行只有 C、D 两列有色，各有两个橙色临时量。" /></figure>
<p><strong>每卡两个临时贡献</strong>R0 对 C、D 贡献 3、4，R1 贡献 5、6。A、B 还没有进入反向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lifetime-2" title="2 / 4　第一轮归约结束"><img src="assets/diagrams/lifetime-2.svg" width="472" height="416" alt="C 列只在 R0 有 4，D 列只在 R1 有 5。每行只有一个已归约的格子。" /></figure>
<p><strong>各留一个结果</strong>C 的平均是 4，留在 R0；D 的平均是 5，留在 R1。通信完成，无人再读的临时量才可以回收。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lifetime-3" title="3 / 4　再算 A、B"><img src="assets/diagrams/lifetime-3.svg" width="472" height="416" alt="R0 保持 C 为 4 并新增 A、B 的 1、2，R1 保持 D 为 5 并新增 3、4；每行三格。" /></figure>
<p><strong>这一拍每卡是三格，不是两格</strong>已经完成的 C 或 D 还在等更新。新来的两份本地贡献要与它共存，峰值就出现在这里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lifetime-4" title="4 / 4　第二轮也归好"><img src="assets/diagrams/lifetime-4.svg" width="472" height="416" alt="R0 的结果为 A 等于 2、C 等于 4，R1 为 B 等于 3、D 等于 5，每行两格。" /></figure>
<p><strong>现在才是两格</strong>R0 留 A、C，R1 留 B、D。最后的平均梯度和上一节完全相同，峰值却不等于最终持有量。</p>
</div>
</div>
</form>

这组图按可原地覆盖的独立小格计，不加别的收发区。每人最多同时占三格，FP16 是 6 字节，最后的模型状态里只留两格、4 字节。若改成先把四个本地贡献都攒起来，梯度就至少需要 8 字节。真实系统还可能单列归约缓冲或保留多批未同步的量。

§5.2 用桶把属于同一更新者的梯度凑到一起归约，减少小消息，也给通信和计算重叠创造机会。桶太大，等待和暂存都变多；太小，启动次数变多。这里是论文实现的讨论，不是给作业增加另一项实现要求。

## 5. 第三阶段：没有常驻的 B，怎么在两次计算中都读到 20？

现在把整份计算权重也撤走。R0 只常驻 A＝10、C＝30，R1 只常驻 B＝20、D＝40。先猜：R0 做第一个单元的反向时，应取到 20，还是刚才更新例里的 17？

<form class="rag-reel" id="gather" tabindex="-1" aria-labelledby="gather-title">
<div class="rag-toolbar">
<strong id="gather-title">从前向取回到反向释放，一次只借一个单元</strong>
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
<figure class="diagram" id="gather-full" title="跟踪旧 B 和新 B"><img src="assets/paper-zero-residency.svg" width="472" height="416" alt="长期分片为 R0 的 A、C 和 R1 的 B、D。临时完整权重按 AB、CD、CD、AB 取回，最后才更新分片。" /></figure>
<p><strong>同一轮计算始终读旧版本</strong>上方两张卡分开保管四个参数，中间从左到右是临时取回的顺序，下方才是更新后的分片。播放时留意橙色的梯度结果何时到齐。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gather-1" title="1 / 5　前向第一单元"><img src="assets/diagrams/gather-1.svg" width="472" height="416" alt="R0 与 R1 的临时槽均为 A10、B20，常驻 A10、C30 和 B20、D40 不变。" /></figure>
<p><strong>R0 借 B，R1 借 A</strong>两卡分别持有不同的样本，却都需要 10 和 20。临时槽拼齐 A、B。前向用完放掉这一份，不能把上面的唯一长期片删掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gather-2" title="2 / 5　前向第二单元"><img src="assets/diagrams/gather-2.svg" width="472" height="416" alt="两卡临时完整单元从 A、B 换成 C30、D40，长期归属不变，前向指向输出端。" /></figure>
<p><strong>A、B 退出，换 C、D</strong>两卡都要 30 和 40。上一单元的完整缓冲已可复用；需要留给反向的激活另存，不在图内。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gather-3" title="3 / 5　反向先回第二单元"><img src="assets/diagrams/gather-3.svg" width="472" height="416" alt="反向从 C、D 开始，两张卡的梯度片各新增一个结果 C4 或 D5，临时权重用完即退。" /></figure>
<p><strong>重新取 C、D，把梯度送回主人</strong>本例规定前向后都释放，因此这里又要收一次。两卡各算本地贡献，归约后 R0 留 C 的 4，R1 留 D 的 5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gather-4" title="4 / 5　反向再回第一单元"><img src="assets/diagrams/gather-4.svg" width="472" height="416" alt="两卡临时单元恢复 A10、B20，梯度结果变为 R0 的 A2、C4 与 R1 的 B3、D5。" /></figure>
<p><strong>B 仍然是 20</strong>A、B 按旧版本再取一次。算完并归约，A 的 2 找到 R0，B 的 3 找到 R1。不能把还没完成这一轮的参数先换成新版本。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="gather-5" title="5 / 5　释放并更新"><img src="assets/diagrams/gather-5.svg" width="472" height="416" alt="两卡临时槽空，长期分片分别为 A8、C26 和 B17、D35，不在步末额外拼成一整份。" /></figure>
<p><strong>到这里 B 才变成 17</strong>等最后的读者和通信结束，完整缓冲退场。沿用示例更新，R0 只改 A 和 C，R1 只改 B 和 D。下一步再按需取回。</p>
</div>
</div>
</form>

**原文 §5.3 与 §7.2.2 的连接。** 参数按所有者保存。作者用负责该片的进程在需要时广播来解释，把本来在步末一次性完成的收集铺到前向沿途；用完可丢掉临时副本。反向顺序相反，再取一次。不是每到一层都把**全模型**传一遍。四个参数的例子，每趟先取两个再取两个，总长还是四，不是四乘二。

**和 FSDP 的边界。** 上图是两卡、每单元都重新分片的教学执行图。把某一单元各自拥有的片用 AG 拼齐，能表达同一种取用关系；这不等于 v3 按任何今天的 PyTorch 接口实现或评测了 FSDP。若最后一个单元的前向刚结束就要反向，留住 C、D 可以少一次取回，但它们在间隔中占着位置。提前取下一单元又可能让两份完整参数同住。见[笔记 · 多出来的第 26 GB](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=window)和[课堂 68:44–69:37 · 权重复用的追问](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=loop-qa)。

## 6. 两张卡看懂了，再算八张：为什么第一步还不到四倍？

把 A、B、C、D 看成等长的四个区段，总共 20 亿个参数。这次分给八个进程，每个区段再等分。字节约定不变。先只数一张卡承担的模型状态，不含临时完整单元。

<form class="rag-reel" id="scale" tabindex="-1" aria-labelledby="scale-title">
<div class="rag-toolbar">
<strong id="scale-title">32 GB 是怎样一步步变成 4 GB 的？</strong>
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
<figure class="diagram" id="scale-full" title="把能分与不能分的部分分色"><img src="assets/diagrams/scale.svg" width="472" height="416" alt="普通 DP、第一、第二、第三阶段分别为 32、11、7.5、4 GB，每条按同一尺度绘制。" /></figure>
<p><strong>不要把整条同时除以八</strong>蓝色权重、橙色梯度、紫色更新状态。每一步只缩短新加入分片的那一段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-1" title="1 / 4　普通数据并行"><img src="assets/diagrams/scale-1.svg" width="472" height="416" alt="普通 DP 横条是 4、4、24 GB，共 32 GB。" /></figure>
<p><strong>4 加 4 加 24</strong>权重 4 GB，梯度 4 GB，优化器状态 24 GB。八个人各自留这样一份，并不会自动省空间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-2" title="2 / 4　只分更新状态"><img src="assets/diagrams/scale-2.svg" width="472" height="416" alt="第二条蓝橙不动，紫色从 24 缩到 3，每卡 11 GB。" /></figure>
<p><strong>4 加 4 加 3</strong>24 除以 8 得到 3。总数是 11，不是 8。四倍是卡数趋向很大时的上限。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-3" title="3 / 4　继续分梯度"><img src="assets/diagrams/scale-3.svg" width="472" height="416" alt="第三条梯度缩到 0.5，另有 4 和 3，每卡 7.5 GB。" /></figure>
<p><strong>4 加 0.5 加 3</strong>把梯度的 4 也除以 8，省下 3.5 GB。完整的计算权重仍要 4 GB。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-4" title="4 / 4　连权重也分"><img src="assets/diagrams/scale-4.svg" width="472" height="416" alt="第四条三个分量都是普通 DP 的八分之一，总计 4 GB。" /></figure>
<p><strong>0.5 加 0.5 加 3</strong>长期状态这时才整体除以 8。只有这一项降到 4 GB，图外仍有刚才的临时借用。</p>
</div>
</div>
</form>

<details><summary>独立推一遍 §5 的公式，用单卡和无限多卡抓错</summary>

记 $n=N_d$ 为数据并行组的大小，假设均分，不计对齐、填充与元数据。每个位置没有分片的字段照抄，分片的字段才除以 $n$：

$$
\begin{aligned}
M_{os}/\Psi &= b_p+b_g+b_o/n\\
 &=4+12/n,\\
M_{os+g}/\Psi &= b_p+(b_g+b_o)/n\\
 &=2+14/n,\\
M_{os+g+p}/\Psi &=(b_p+b_g+b_o)/n\\
 &=16/n.
\end{aligned}
$$

$n=8$ 时各是 5.5、3.75、2 字节/参数。$n=1$ 时三式都必须回到 16。$n$ 很大时，前两式仍分别留下 4、2 字节/参数，所以相对 16 才有最多 4 倍、8 倍的极限。八卡第一阶段实际是 $32/11\approx2.91$ 倍。第三式理想上随 $1/n$ 缩小，不能据此令激活、工作区也趋于零。

把论文表 1 的 7.5B、64 路代回去，三项依次为 31.40625、16.640625、1.875 GB。对应[课堂第 18 页](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p18)的约 31.4、16.6、1.9。1T、1,024 路的第三项是 15.625 GB；这是表内状态容量的推算，不是一次万亿参数训练记录。

</details>

## 7. 「通信量不变」到底拿什么换掉了什么？

记住 B 的三个数：R0 贡献 2，R1 贡献 4，等权平均是 3，新参数是 17。普通 DP 想让两边各自更新，R0 必须知道 3。分片后 R0 不改 B，它下一次真正要读的是什么？

<form class="rag-reel" id="replace" tabindex="-1" aria-labelledby="replace-title">
<div class="rag-toolbar">
<strong id="replace-title">把全归约的后半段换成新权重</strong>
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
<figure class="diagram" id="replace-full" title="同一个起点，两种正确的终点"><img src="assets/diagrams/replace.svg" width="472" height="416" alt="从 R0 的 2 和 R1 的 4 得到 3；两条正确路径各有一次回传，错误的叠加路径回传两次。" /></figure>
<p><strong>换回程的货，不是加一趟车</strong>普通 DP 把平均梯度 3 送回去，双方各改成 17。分片版由 R1 先改成 17，送回的是新参数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="replace-1" title="1 / 4　先把贡献汇到 R1"><img src="assets/diagrams/replace-1.svg" width="472" height="416" alt="上方 R0 发送 2 给 R1，R1 用 2 与 4 求平均得到 3，尚无回传。" /></figure>
<p><strong>两条路线的前半段相同</strong>R0 的 2 离开本地，R1 还有自己的 4。合并并按两份等权数据缩放，R1 得到 3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="replace-2" title="2 / 4　普通 DP 的回程"><img src="assets/diagrams/replace-2.svg" width="472" height="416" alt="普通 DP 一行向左返回橙色梯度 3，R0、R1 各能完成 20 减 3。" /></figure>
<p><strong>把 3 发给 R0</strong>两边都要更新 B，因此两边都拿归约后的梯度。各自从旧值 20 算出 17。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="replace-3" title="3 / 4　分片版本的回程"><img src="assets/diagrams/replace-3.svg" width="472" height="416" alt="增加分片行，从 R1 只向左传一次蓝色新参数 17，没有再回传梯度。" /></figure>
<p><strong>让 17 代替 3</strong>R1 自己完成更新，再把新的 B 发给 R0。若两种元素等宽，这条回程和上面一样长。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="replace-4" title="4 / 4　一个看似无害的错误"><img src="assets/diagrams/replace-4.svg" width="472" height="416" alt="第三行同时有两支向左箭头，分别携带梯度 3 和参数 17，回程比前两行多一次。" /></figure>
<p><strong>先送 3，又送 17</strong>若先完整做了梯度全归约，之后又收齐新参数，回程就多出一份。只看状态怎么分，发现不了这次额外传输。</p>
</div>
</div>
</form>

§7.1 把普通 all-reduce 写成梯度 RS 加梯度 AG。§7.2.1 的 $P_{os+g}$ 保留第一步，让负责人更新，再收集更新后的**参数**。若两种东西一样宽，总载荷就没变。这里不能把「两个原语能组成全归约」错读成「中间插了更新后仍然算出了全梯度」；更新后传的是另一种对象。

§7 开头把优化器和梯度分片都概括在不增加通信量的做法中，§5.1 讲第一阶段的状态如何放和步末如何取回参数。两者合起来读，需要一种只把所需归约结果交给更新者的排法。**分配了完整的梯度槽**，不表示**一定向所有人发回了所有梯度**。相反，真的先做完整全归约再追加参数同步，就不满足同通信量的论证。

2026 年 A2 §6 第 38 页的比较题，要求针对性查阅的正是第一阶段。回看自己的程序时，先逐项列出实际发的消息和活着的槽位，再对照第 5.1 节和第 7 节。其余阶段、ZeRO-R 及评测属于这里的编者阅读安排，不是整篇必交。见[实验指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。

## 8. 还是两卡四个参数，第三步为什么有时多一半，有时一样多？

论文把一次 RS 或 AG 近似记作 $\Psi$ 个元素。先别代字节。两卡各有 A、B、C、D 中的两项，收齐四项时，自己的两项还要给自己再发一遍吗？当然不用。**一次操作每卡只发两个元素**，也接收两个。下面只统计发出，不加接收。

<form class="rag-reel" id="wire" tabindex="-1" aria-labelledby="wire-title">
<div class="rag-toolbar">
<strong id="wire-title">改一个精度，1.5 倍就消失了</strong>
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
<figure class="diagram" id="wire-full" title="等宽和不等宽，上下对照"><img src="assets/diagrams/wire.svg" width="472" height="416" alt="两字节梯度时 DP 发 8、第二阶段发 8、第三阶段发 12 字节；梯度改四字节后分别为 16、12、16。" /></figure>
<p><strong>看橙块变长时哪一行变得更长</strong>橙块是梯度，蓝块是参数。每块表示一次覆盖四个参数的操作中该卡发出的两个元素，宽度按字节计。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wire-1" title="1 / 5　先算普通 DP"><img src="assets/diagrams/wire-1.svg" width="472" height="416" alt="DP 的两段梯度各 4 字节，总发送为 8 字节。" /></figure>
<p><strong>两个橙块，一共 8 字节</strong>一轮梯度 RS，每卡发两个两字节元素；一轮梯度 AG 再发两个。合计 4 加 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wire-2" title="2 / 5　把回程换成新参数"><img src="assets/diagrams/wire-2.svg" width="472" height="416" alt="新增阶段二 4 字节梯度加 4 字节参数，与普通 DP 同为 8 字节。" /></figure>
<p><strong>一个橙块，一个蓝块</strong>第二阶段仍发两份，每份都是两个两字节元素。信息变了，字节没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wire-3" title="3 / 5　全分片，正反各取一次"><img src="assets/diagrams/wire-3.svg" width="472" height="416" alt="第三行一段橙、两段蓝各 4 字节，合计 12 字节，是 DP 的 1.5 倍。" /></figure>
<p><strong>增加的是一份参数</strong>前向取参 4，反向取参 4，梯度归约 4。合计 12，除以 8 是 1.5。图按操作种类排，不是时间轴。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wire-4" title="4 / 5　只改线上梯度精度"><img src="assets/diagrams/wire-4.svg" width="472" height="416" alt="三个方案的橙段各加倍，蓝段不动；DP 16，阶段二 12，阶段三 16 字节。" /></figure>
<p><strong>橙块每份从 4 变成 8</strong>参数仍是两字节，梯度改成四字节。DP 有两份梯度，第二和第三阶段各只有一份梯度。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="wire-5" title="5 / 5　比较相同的终点"><img src="assets/diagrams/wire-5.svg" width="472" height="416" alt="两条线在 16 字节处对齐，阶段二终点是 12；四字节线上梯度使第三阶段与 DP 等量。" /></figure>
<p><strong>两条 16 字节，操作数却不同</strong>DP 是 8 加 8，第三阶段是 8 加 4 加 4。总字节相同不保证耗时相同。第二阶段在这个假设下反而少传 4 字节。</p>
</div>
</div>
</form>

<details><summary>把论文的 2Ψ 和 3Ψ 换成有限组、单方向的字节公式</summary>

按均匀环形算法，一次 RS 或 AG 有 $n-1$ 轮，每轮每人发送 $\Psi/n$ 个元素。因此每次是 $\rho\Psi$，其中 $\rho=(n-1)/n$。这里忽略填充、协议头、转发路径和启动时间。论文用大消息带宽模型，近似把 $\rho$ 取成 1；其 $2\Psi$ 没有再将收和发相加一遍。具体算法见[集合通信专题](#/c/stanford-cs336-2026/lec/ext07?v=notes)。

每次更新只走一趟前后向，所有权重在前向后重新分片，线上梯度和参数每元素分别为 $s_g,s_p$ 字节。每个 rank 的单向发送量：

$$
\begin{aligned}
C_{\rm DP}&=\rho\Psi(2s_g),\\
C_{os+g}&=\rho\Psi(s_g+s_p),\\
C_{os+g+p}&=\rho\Psi(s_g+2s_p).
\end{aligned}
$$

第一阶段只有采用相同的归约结果去向和参数分发安排时，才能借用第二行。若全归约后再加一次全收集，则是 $\rho\Psi(2s_g+s_p)$。全分片相对 DP 的载荷比是 $1/2+s_p/s_g$，所以等宽时为 1.5，梯度恰好两倍宽时为 1。组内只有一人时各式为零，不能拿两个零相除去定义倍数。

把单元逐个取回，每趟所涉的参数个数是各单元大小相加。只有确实多取了几遍，才再乘遍数。重复调用、跨前后向持有、梯度累积、重新计算或预取取消，都可能让假设改变。图上的两个蓝块合计了整趟的多个小消息，不等于程序里只有两个 API 调用。

</details>

## 9. 7 GB、14 GB、56 GB，谁算错了？

把第 6 节的 20 亿参数、八张卡拿回来，先让线上两种元素都为 2 字节。每份 RS 或 AG 的每卡发送量是 $7/8\times2$ 十亿个元素，再乘两字节，即 3.5 GB。

<form class="rag-reel" id="traffic" tabindex="-1" aria-labelledby="traffic-title">
<div class="rag-toolbar">
<strong id="traffic-title">先圈定计数的人和方向，再报总数</strong>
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
<figure class="diagram" id="traffic-full" title="把同一笔传输看三遍"><img src="assets/diagrams/traffic.svg" width="472" height="416" alt="环上八卡，每卡发送 7 GB、另接收 7 GB；所有发送端合计 56 GB。第三阶段对应 10.5、21、84 GB。" /></figure>
<p><strong>一条边有发端和收端</strong>普通 DP 一人发 7 GB，这人两向合计 14 GB，八个人只数发端共 56 GB。三句话的主语不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="traffic-1" title="1 / 4　只站在 R0 的出口"><img src="assets/diagrams/traffic-1.svg" width="472" height="416" alt="八卡环中只亮 R0 指向 R1 的一条边，普通 DP 每卡发送 7 GB。" /></figure>
<p><strong>每卡发 7 GB</strong>两遍各 3.5 GB。现在只圈出 R0 发向下一站的边，不要再乘八。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="traffic-2" title="2 / 4　再把 R0 的入口算进来"><img src="assets/diagrams/traffic-2.svg" width="472" height="416" alt="同时亮 R7 到 R0 的入边和 R0 到 R1 的出边，各 7 GB，R0 端点总量 14 GB。" /></figure>
<p><strong>R0 的收加发是 14 GB</strong>有另一笔 7 GB 进来。两向计数有意义，但它不能再叫 R0 的发送量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="traffic-3" title="3 / 4　把观察点换到全组"><img src="assets/diagrams/traffic-3.svg" width="472" height="416" alt="全环八条定向边亮起，每条边按发端累计 7 GB，全组发送量 56 GB。" /></figure>
<p><strong>八个出口合计 56 GB</strong>每份传输只在发端数一次。若把八张卡的收发全加起来，会得到 112 GB 的端点总量，同一跳被数了两遍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="traffic-4" title="4 / 4　再换成全分片调度"><img src="assets/diagrams/traffic-4.svg" width="472" height="416" alt="八条定向边每条累计 10.5 GB，八卡只数发送为 84 GB，单卡两向合计 21 GB。" /></figure>
<p><strong>每卡 10.5，全组 84 GB</strong>同样八张卡，三遍各 3.5 GB。单卡收加发是 21 GB。全组只计发端就是 84，不是 168。</p>
</div>
</div>
</form>

这是所选环形算法中的逻辑传输，没算交换机内每一跳，更不是秒数。还缺三个问题：**发几次，链路有多快，下一步是否正在等它？**

<form class="rag-reel" id="latency" tabindex="-1" aria-labelledby="latency-title">
<div class="rag-toolbar">
<strong id="latency-title">同样 7 GB，拆成十四条消息会怎样？</strong>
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
<figure class="diagram" id="latency-full" title="一条长消息和十四条短消息"><img src="assets/diagrams/latency.svg" width="472" height="416" alt="7 GB 的数据段共 70 毫秒，一条总计 70.1，十四条总计 71.4 毫秒。放大窗单独比较启动开销。" /></figure>
<p><strong>每一小段开头都要再启动</strong>假定有效速率固定为每秒 100 GB，每条先花 0.1 毫秒，不重叠。绿色是传的数据，橙色只比较启动时间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="latency-1" title="1 / 4　只看数据"><img src="assets/diagrams/latency-1.svg" width="472" height="416" alt="十四块绿色数据各传 5 毫秒，合计 70 毫秒。" /></figure>
<p><strong>7 GB 除以每秒 100 GB</strong>纯传输时间是 70 毫秒。先画出 14 块各 0.5 GB 的内容，不含任何启动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="latency-2" title="2 / 4　合成一条才发送"><img src="assets/diagrams/latency-2.svg" width="472" height="416" alt="一条完整数据带只有一个橙色起点，放大栏显示启动共 0.1 毫秒。" /></figure>
<p><strong>一个开头，只付一次启动</strong>整份先启动 0.1 毫秒，再连续传 70 毫秒。合计 70.1 毫秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="latency-3" title="3 / 4　逐块分别发送"><img src="assets/diagrams/latency-3.svg" width="472" height="416" alt="十四段各多一个橙色起点，放大栏共有十四格，串行总计 71.4 毫秒。" /></figure>
<p><strong>十四个开头</strong>每块都是 5 毫秒传输加 0.1 毫秒启动。数据总量没变，启动费合计 1.4 毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="latency-4" title="4 / 4　把两条启动账对齐"><img src="assets/diagrams/latency-4.svg" width="472" height="416" alt="放大后的启动栏对齐首格，额外的十三格用括线标出，差值是 1.3 毫秒。" /></figure>
<p><strong>差 13 次启动，即 1.3 毫秒</strong>这个假设下早分块更慢；若能在上一层计算时就发第一块，结论还要重看依赖。不能从纸面字节独断快慢。</p>
</div>
</div>
</form>

图里的时长是编者假设，不是论文测试。合并有启动优势，却可能要等最后一块备好，还需要更大的临时区。实际性能取决于可用带宽、拓扑、消息大小、负载不均和能否与计算重叠。看[笔记 · 同一笔通信究竟要等多久](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=overlap)。

## 10. ZeRO-R：能拼在一起的激活，必须先是同一份

**编者选读 · §§4.2、6.1、8。** ZeRO-DP 解决模型状态；ZeRO-R 解决其余内存，不是第四阶段。这里的检查点是一段前向保存的输入，供反向时重算中间量，不是宕机后从磁盘恢复训练的那个文件。

设有一份激活 `[2, 4, 6, 8]`。两个人能不能各留一半，用时再拼？先别看卡号，先问他们原来读的是不是同一个样本。

<form class="rag-reel" id="checkpoint" tabindex="-1" aria-labelledby="checkpoint-title">
<div class="rag-toolbar">
<strong id="checkpoint-title">同样是两卡各留一半，为什么一组拼错了？</strong>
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
<figure class="diagram" id="checkpoint-full" title="同一份和两份不同的输入"><img src="assets/diagrams/checkpoint.svg" width="472" height="416" alt="模型并行组从同一输入恢复 2、4、6、8；两个独立数据副本错拼出 2、4、60、80。" /></figure>
<p><strong>只有真副本能这样去重</strong>上面两张模型并行卡原本都存同一份输入。下面换成两份样本，不同颜色的半截拼起来就成了一条不存在的记录。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="checkpoint-1" title="1 / 5　一层输入送给两个矩阵分片"><img src="assets/diagrams/checkpoint-1.svg" width="472" height="416" alt="同一样本的四个位置完整复制在两张模型并行卡上。" /></figure>
<p><strong>两份内容逐位相同</strong>模型并行的两张卡各算一部分矩阵，原本都需要完整的输入。现在两行都是 2、4、6、8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="checkpoint-2" title="2 / 5　前向完成，留下检查点"><img src="assets/diagrams/checkpoint-2.svg" width="472" height="416" alt="第一行仅前两格有色，第二行仅后两格有色，每卡暂存量减半。" /></figure>
<p><strong>两卡各保留两个位置</strong>第一张只保留 2、4，第二张只保留 6、8。原样本的四格一格都没有丢。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="checkpoint-3" title="3 / 5　反向需要重算"><img src="assets/diagrams/checkpoint-3.svg" width="472" height="416" alt="两支相反方向的箭头把缺的两半补齐，最终两行相同。" /></figure>
<p><strong>全收集补齐每个缺口</strong>互换保存的半截。两卡都能得到原先的 2、4、6、8，才可以重算前向中间结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="checkpoint-4" title="4 / 5　把前提换成数据并行"><img src="assets/diagrams/checkpoint-4.svg" width="472" height="416" alt="第一行蓝色样本、第二行紫色样本，二者数值相差十倍。" /></figure>
<p><strong>看似同形，其实样本不同</strong>第一份输入仍是 2、4、6、8，第二份是 20、40、60、80。位置编号相同并不保证内容相同。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="checkpoint-5" title="5 / 5　错误地照搬刚才的分片"><img src="assets/diagrams/checkpoint-5.svg" width="472" height="416" alt="错拼的蓝紫混合行是 2、4、60、80，与任何原行都不一致。" /></figure>
<p><strong>拼出来的不是任何一份输入</strong>保留第一份的开头和第二份的末尾，得到 2、4、60、80。原样本的另外两半已经丢了。</p>
</div>
</div>
</form>

原文的 $P_a$ 针对模型并行组里**原来重复的激活检查点**。按组划分，反向需要时才收集。论文 §6.1 的 100B 示例取 batch 32、长度 1,024、16 路模型并行；每层存一份输入检查点，作者估算每卡约 33 GB，分掉后约 2 GB。不是把所有不同样本的激活都除以 16。

### 额外通信为什么在该例中不到一成？

<form class="rag-reel" id="checkpoint-cost" tabindex="-1" aria-labelledby="checkpoint-cost-title">
<div class="rag-toolbar">
<strong id="checkpoint-cost-title">多一次收集，分母是 6 还是 12？</strong>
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
<figure class="diagram" id="checkpoint-cost-full" title="一轮归约等于两格"><img src="assets/diagrams/checkpoint-cost.svg" width="472" height="416" alt="前向、重算、反向各四格，新增一次检查点 AG 占一格；增量除以原量为 1/12。" /></figure>
<p><strong>拿旧方案的一整轮工作作分母</strong>每格是一次同等大小的收集或归约分散。三个阶段原本各做两次全归约，一共十二格。新收集只加一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="checkpoint-cost-1" title="1 / 4　先数前向"><img src="assets/diagrams/checkpoint-cost-1.svg" width="472" height="416" alt="前向行有两对相连的格子，共四份传输。" /></figure>
<p><strong>两次全归约，四格</strong>每次拆成归约分散加全收集。此处每格的基准相同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="checkpoint-cost-2" title="2 / 4　别忘了重新做的前向"><img src="assets/diagrams/checkpoint-cost-2.svg" width="472" height="416" alt="重算行增加四份，累计八份。" /></figure>
<p><strong>再用四格</strong>比较的基线已经在做激活重算，所以这一行原来就有，不能记成新分片造成的额外负担。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="checkpoint-cost-3" title="3 / 4　反向还要两次全归约"><img src="assets/diagrams/checkpoint-cost-3.svg" width="472" height="416" alt="反向行再加四份，原有三行十二份传输。" /></figure>
<p><strong>旧账到十二格为止</strong>三行都是两次全归约，一共六次。每次两份，不是六份数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="checkpoint-cost-4" title="4 / 4　只给新读回的检查点记账"><img src="assets/diagrams/checkpoint-cost-4.svg" width="472" height="416" alt="重算前插入一格检查点 AG，原十二格保留，新增比例 1/12。" /></figure>
<p><strong>额外一格除以原有十二格</strong>新总量是十三格，增量相对于原量是 1 除以 12，约 8.3%。若问新总量里它占几成，才除以 13。</p>
</div>
</div>
</form>

<details><summary>什么条件一变，「不到 10%」就不一定成立？</summary>

§8 用的是特定 Megatron-LM 风格的 MP 与激活重算组合。令一份消息含 $bSh$ 个元素，前向、重算、反向合计六次 all-reduce；若都按同组同宽环形传输计，原有发送量为 $12\rho bShq$ 字节，新增一次 AG 为 $\rho bShq$。原文部分简写省了 batch，算总字节要补上。若本来只有四次同尺寸全归约，仍增加一次收集，额外就是 $1/8=12.5\%$。消息精度、保存频率与通信域变化都会改比值。

另一个分母陷阱：「更大 batch 让 DP 通信变少」。处理同样多样本、每步同步一次，64 条样本按每步 8 条要同步 8 次，改成每步 16 条只同步 4 次；**每步**的梯度长度并没有减半，而且更新次数、优化行为也变了。

</details>

## 11. 空格明明够，为什么申请三格还会失败？

**编者选读 · §§6.2–6.3。** 一个临时缓冲要连续的三个位置。假设总共八格，留下的四格恰好把四个空位隔开。请你在图上找出能塞进三格的地方。

<form class="rag-reel" id="buffers" tabindex="-1" aria-labelledby="buffers-title">
<div class="rag-toolbar">
<strong id="buffers-title">一共空四格，不等于有连续四格</strong>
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
<figure class="diagram" id="buffers-full" title="看最长的连续空位"><img src="assets/diagrams/buffers.svg" width="472" height="416" alt="相同四格长期量，间隔摆放时最多空一格，集中摆放后连续空四格，能放下三格缓冲。" /></figure>
<p><strong>上面申请失败，下面可以</strong>蓝格要长期保留，浅灰格能够再用。把寿命相近的东西放到一起，没有多造空间，却改变了这次申请能否成功。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="buffers-1" title="1 / 4　长短寿命交错"><img src="assets/diagrams/buffers-1.svg" width="472" height="416" alt="八格地址交错放置四个长寿命对象和四个临时对象。" /></figure>
<p><strong>八格都被占用</strong>按地址从左往右，蓝色的四份要留给反向，橙色的四份只是当前计算的中间量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="buffers-2" title="2 / 4　临时量退场"><img src="assets/diagrams/buffers-2.svg" width="472" height="416" alt="橙色四格释放后蓝格相互隔开，四个单格空洞都短于三格请求。" /></figure>
<p><strong>共空四格，最大连续空位只有一格</strong>需要三格的新缓冲不能把分离的小洞直接拼起来。总空闲量足够，申请仍失败。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="buffers-3" title="3 / 4　换一种分配习惯"><img src="assets/diagrams/buffers-3.svg" width="472" height="416" alt="四个蓝格集中在地址 1 到 4，尾部出现一段四格的连续空闲区。" /></figure>
<p><strong>给长寿命量预留连续区</strong>让四份长寿命量按顺序进入预留区，短寿命量退出后，右边整段都可用。不假设移动没有复制成本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="buffers-4" title="4 / 4　控制临时缓冲的上限"><img src="assets/diagrams/buffers-4.svg" width="472" height="416" alt="右侧四格空区中前三格用于固定缓冲，最后一格空闲；下方七份数据分成三、三、一。" /></figure>
<p><strong>三格申请成功，还剩一格</strong>若要处理七格数据，可以让同一个三格缓冲分三轮装入 3、3、1，而不是再申请一块七格的大区。</p>
</div>
</div>
</form>

论文的 $M_D$ 会给较长寿命的检查点和参数梯度预留连续空间，在产生时归拢。$C_B$ 处理的是另一个问题：融合操作希望消息足够大，但不值得让一块临时区跟模型无限长大。原文举例，30 亿元素的单个 FP32 融合区就要 12 GB。固定一个足够高效的块大小，能限制临时区峰值；块数、复制和启动成本要另算。

还有 $P_{a+cpu}$：把已经分片的检查点再卸载到 CPU。写出去一次，用时取回来一次。GPU 空间省了，链路上的工作没有消失。下一节看一个确实变慢的例子。

## 12. 能放万亿参数，和实际测过万亿参数，差了什么？

读评测时先把手指放在列标题上。§5 的表 1 算的是**每卡模型状态**。第 13 页表 2 左侧是理论上限，右侧是**第一阶段**的实测模型规模。第一行 64 张卡、不再做模型并行，第一阶段左边 7.6B、右边 6.2B；128B 在左边另一列，是第三阶段的容量推算。不能跨两列把它写成实测。

再看 §10。作者给这个实现起名 ZeRO-100B，明说评测的是 **$P_{os+g}$ 配合 ZeRO-R 的子集**。表 3 把五种组合编号为 C1 到 C5。这儿的 C3 不是 ZeRO 第三阶段，五行都没有参数分片 $P_p$。

<form class="rag-reel" id="results" tabindex="-1" aria-labelledby="results-title">
<div class="rag-toolbar">
<strong id="results-title">给五种配置逐个贴标签，别把 C3 读成第三阶段</strong>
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
<figure class="diagram" id="results-full" title="先定住比较条件，再换一项"><img src="assets/diagrams/results.svg" width="472" height="416" alt="图 6 固定批量比较 C1 约 40B、C2 约 60B、C3 约 50B、C4 约 140B、C5 约 150B。五组都没有参数分片。" /></figure>
<p><strong>沿着 C1、C2、C4、C5 看</strong>按论文图 6 的量级和第 10.5 节解释重绘。横条是固定 batch 16、模型并行 16 路时支持的模型规模，不是每秒处理的词元。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="results-1" title="1 / 5　先固定 C1"><img src="assets/diagrams/results-1.svg" width="472" height="416" alt="第一条到 40B，启用优化器分片、固定缓冲与碎片管理。" /></figure>
<p><strong>只分优化器，也管缓冲与碎片</strong>C1 是第一阶段加固定缓冲、碎片处理。固定批量下，模型规模约到 40B。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="results-2" title="2 / 5　在 C1 上加检查点分片"><img src="assets/diagrams/results-2.svg" width="472" height="416" alt="第二条约 60B，和 C1 相比增加分片激活检查点。" /></figure>
<p><strong>C2 到约 60B</strong>这一跳改在激活。没有新分梯度，更没有把模型权重也分掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="results-3" title="3 / 5　换条路，从 C1 分梯度"><img src="assets/diagrams/results-3.svg" width="472" height="416" alt="C3 从 C1 分支，约 50B，只有优化器和梯度分片，另有公共的缓冲和碎片处理。" /></figure>
<p><strong>C3 是另一条分支</strong>C3 有梯度分片，却没有 C2 的激活检查点分片。图上约 50B。不能根据编号假定 1 到 5 是逐项累加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="results-4" title="4 / 5　把两项合起来"><img src="assets/diagrams/results-4.svg" width="472" height="416" alt="C4 同时包含 C2 的激活分片与 C3 的梯度分片，条形到约 140B。" /></figure>
<p><strong>比较 C2 和 C4，才只改变梯度</strong>保留检查点分片，给 C2 加上梯度分片，图 6 到约 140B。这里还没有参数分片。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="results-5" title="5 / 5　继续把检查点卸载"><img src="assets/diagrams/results-5.svg" width="472" height="416" alt="C5 在 C4 上增加 CPU 卸载，固定批量规模约到 150B。吞吐与最大可运行规模必须分图比较。" /></figure>
<p><strong>C5 到约 150B，能放大不等于能加速</strong>图 6 固定批量的上限又增加了。另看图 8：60B 的吞吐反而下降，170B 的那组则要靠卸载才能运行。</p>
</div>
</div>
</form>

**图 6、7、8 问的是三个问题。** 图 6 固定批量看最大模型；图 7 看 PyTorch 缓存的最大内存，不等于活跃张量相加；图 8 比各配置能做到的最好吞吐。图 6 的 150B 与图 8 的 170B 属于不同条件。§10.5 指出，60B 从 C4 到 C5 额外的主机往返反而拖慢了速度；170B 的例子中，不卸载却放不下。要先问省出的容量能换来什么。

<details><summary>原实验的硬件、基线、规模与可外推范围</summary>

§10.1 是 25 台 DGX-2、共 400 张 V100，报告节点间带宽 800 Gbps。无 MP 时对比 PyTorch DDP，有 MP 时对比 2019 年 9 月的 Megatron-LM。§10.2 报告可运行至 170B，8B 至 100B 范围平均聚合吞吐约 15 PFLOP/s，部分比较中最高约十倍加速。它们不是分别对所有模型都成立的保证，更不是今天换一套机器仍有相同比例。

§10.3 解释增加设备时，状态片变小，单卡可能反而能放更大的 batch，提高算术强度；§10.4 另有不使用 MP 的实验，不能混进前面的 MP 曲线。§10.6 单独报告了 17B Turing-NLG 的端到端训练。模型能跑几步、大模型吞吐、完成端到端训练，是不同层次的结论。§9 仍把万亿参数训练所需的计算资源当成难题。标题里「走向万亿」说的是潜力，不是已经完成。

</details>

## 13. 合上图，换一组条件再判断

1. 先把四个完整的局部梯度都攒着，最后只留两格。能把反向的峰值写成两格吗？
2. 只分优化器，但仍完整归约所有梯度，之后又收集新参数。两卡四参数、线上都为两字节，每卡发多少？
3. 仍按第三阶段做，但把第二单元的完整 C、D 留到紧随其后的反向。两卡四参数、等宽两字节，少发多少？
4. 八卡 20 亿参数，若线上梯度四字节、参数两字节，普通 DP 和第三阶段各发多少？所有卡合计呢？
5. 哪一种情况下可以沿模型并行卡分一份激活检查点？不同样本能这么拼吗？
6. 看到表 2 的 128B、表 3 的 C3，能否说作者在这组硬件上测了第三阶段的 128B 模型？

<details><summary>核对数值、分母和证据</summary>

1. 不能，已经同时占过四格。及时归约的图里甚至也有三格同时活着的时刻。
2. 每卡发送 4 加 4 加 4，共 12 字节。普通 DP 发 8；这多出的一份来自追加参数收集。
3. 每卡少收集另一个人的一个参数，也少发送自己的一个参数。只计发送少 2 字节，从 12 到 10；代价是 C、D 的完整单元活得更久。
4. 每卡都是 14 GB；八个发端合计都是 112 GB。第二阶段按替换回程的调度则每卡发 10.5 GB。
5. 必须原本就有内容和语义一致的副本，能在重算前还原每个位置。不同的 DP 样本不能只凭形状相同就拼接。
6. 不能。128B 是该行理论列的全状态分片容量；右侧实测只标第一阶段。C3 是配置编号，分优化器与梯度，仍未分参数。

</details>

## 原文、署名与许可

**论文**　Samyam Rajbhandari、Jeff Rasley、Olatunji Ruwase、Yuxiong He，*ZeRO: Memory Optimizations Toward Training Trillion Parameter Models*，[arXiv:1910.02054v3](https://arxiv.org/abs/1910.02054v3)，2020 年 5 月 13 日修订。版本史标记撤回的是 v1。下表页数从[固定 PDF](https://arxiv.org/pdf/1910.02054v3)封面起按物理页计。

| 阅读问题 | 对照原文 | 性质 |
| --- | --- | --- |
| 混合精度和剩余存储 | [§§3.1–3.2，页 7–8](https://arxiv.org/pdf/1910.02054v3#page=7) | 编者核心 |
| 计算粒度与状态寿命 | [§4.1，页 9](https://arxiv.org/pdf/1910.02054v3#page=9) | 编者核心 |
| 三阶段模型状态与容量 | [§§5.1–5.4、表 1，页 10–11](https://arxiv.org/pdf/1910.02054v3#page=10) | 第一阶段与 A2 的定向比较有关，其余编者核心 |
| 梯度与参数的通信顺序 | [§§7.1–7.2.2，页 13–14](https://arxiv.org/pdf/1910.02054v3#page=13) | 编者核心 |
| 重算检查点、临时区与碎片 | [§4.2，页 9–10](https://arxiv.org/pdf/1910.02054v3#page=9)、[§§6.1–6.3，页 12–13](https://arxiv.org/pdf/1910.02054v3#page=12)、[§8，页 14–15](https://arxiv.org/pdf/1910.02054v3#page=14) | 编者选读 |
| 理论上限与实测对象 | [表 2，页 13](https://arxiv.org/pdf/1910.02054v3#page=13)、[§9 至 §10 导言与图 6–8，页 15–16](https://arxiv.org/pdf/1910.02054v3#page=15)、[§§10.1–10.2、10.5、表 3，页 17–19](https://arxiv.org/pdf/1910.02054v3#page=17) | 编者选读；兼看 §§10.3、10.4、10.6、11 的结论边界 |

**课程定位**　[Spring 2026 A2，v26.1.3](https://github.com/stanford-cs336/assignment2-systems/blob/ca8bc81a59b70516f7ebb2da4808daade877c736/cs336_assignment2_systems.pdf)，§6 页 37–38，优化器状态分片核算第 (c) 问与页 48 书目第 5 项。只有针对第一阶段的内存和通信比较是该题明确要求，不代表整篇必读。并行组合回到[讲次笔记](#/c/stanford-cs336-2026/lec/lec08?v=notes&section=grid)，保存与恢复见[分片训练与恢复](#/c/stanford-cs336-2026/lec/ext08?v=notes)。

**权利与范围**　固定版标明 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，未核实向公众授予全文翻译权。以上为按问题组织的独立讲解、评论及自绘图，不是逐段译文。四个参数、两卡小数值、八卡核算及时间示例均为编者构造；实验结论按原文注明条件。指定核心与上述选段之外，不作全篇、附录或所有曲线逐点审校声明。
