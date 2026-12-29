---
title: Attention 的资源账本：省掉两张表，为什么还有这么多乘法？
lectureId: ext04
kind: 编者专题，非官方讲次
source: Dao 等，FlashAttention（2205.14135v2）；Dao，FlashAttention-2（2307.08691v1）；PyTorch 2.9 文档；Stanford CS336 Spring 2026
license: 独立推导、自拟账例和原创图，不转载论文原图或翻译原文。
status: 数字按给定形状、精度与存活条件计算，不是 GPU 测量或作业实现。跨讲时间按已整理的字幕分段定位。
---

# Attention 的资源账本：省掉两张表，为什么还有这么多乘法？

一层注意力的输入和输出合起来只有 **16 MiB**。把中间结果也留下，一度要 **528 MiB**。同事让你删掉其中两张大表，接着问：「这样能不能把乘法也省掉九成？」

先别估速度。拿同一批数据，看那 512 MiB 究竟装了什么：两条记录，每条 2048 个词元，每个词元发出 8 个查询头，每头有 64 个数。先让每个头独享一份键和值，也就是普通多头注意力（MHA）。下文始终算**这一层、这一批**，特别标出的单头放大图除外。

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

<form class="rag-reel" id="ledger-shapes" tabindex="-1" aria-labelledby="ledger-shapes-title">
<div class="rag-toolbar">
<strong id="ledger-shapes-title">每头只有 64 个数，哪一步会排出 2048 列？</strong>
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
<figure class="diagram" id="ledger-shapes-full" title="两种宽度"><img src="assets/attention-ledger.svg" width="468" height="414" alt="单样本单头的查询有 2048 行，和 2048 个键配对。分数经逐行归一化再乘 V，输出每行 64 个数。" /></figure>
<p><strong>先看一头</strong>一个小方格表示一批配对，图中把 2048 分作四段。窄条表示每行只有 64 个分量，不按宽度比例画。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ledger-shapes-1" title="1 / 4　把查询和键对起来"><img src="assets/attention-ledger-1.svg" width="468" height="414" alt="Q 的第一段与 K 的第一段交叉。每一对各拿出 64 个数做点积，产生一个分数。" /></figure>
<p><strong>一对产生一个数</strong>左边取一条查询，上方取一把键。做完点积，还要去比同一行上的其他键。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ledger-shapes-2" title="2 / 4　铺满分数表"><img src="assets/attention-ledger-2.svg" width="468" height="414" alt="四段查询与四段键交叉成 16 块，合计 2048 乘 2048 个分数。" /></figure>
<p><strong>两个长度轴相乘</strong>横着数键，竖着数查询。这是一个样本的一个头；两条记录各有八头，所以这样的表要再乘 16。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ledger-shapes-3" title="3 / 4　一行分数换成一行概率"><img src="assets/attention-ledger-3.svg" width="468" height="414" alt="分数转成概率，每行沿 2048 列归一化，仍是同形的方表。" /></figure>
<p><strong>和为一，不是只剩一个数</strong>每条横线代表这一段内的权重。每个查询行都有一整份分配方案，不同行不共用分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ledger-shapes-4" title="4 / 4　按概率读值"><img src="assets/attention-ledger-4.svg" width="468" height="414" alt="概率表乘 2048 行、每行 64 个数的 V，输出 O 为 2048 行、每行 64 个数。" /></figure>
<p><strong>把 2048 个键的贡献加回去</strong>一行概率去混合所有值，留下 64 个分量。刚才那张巨大的表并不是最后要交出去的结果。</p>
</div>
</div>
</form>

## 1. 四份窄表，怎么长出两张方表？

拿一行查询 Q 去比所有键 K，得到一行分数 A。沿这一行做 softmax，把分数换成和为 1 的概率 P。按这些概率混合各行的值 V，得到输出 O。**比较时，每个键给一个分；取值时，再把整行变回 64 个数。** O 还没有经过最后的输出投影。

这批数据有 $2\times8=16$ 张单头分数表。Q、K、V、O 各按 BF16 存，每个数 2 字节。为了看清最贵的一项，特意假设分解计算把 A、P **分别完整存成 FP32**，每个数 4 字节。既不是由 BF16 自动推出来的，也不代表某个框架必然如此。

| 对象 | 全批元素数 | 独立存一份的载荷 |
| --- | ---: | ---: |
| Q、K、V、O 各一份 | $16\times2048\times64=2{,}097{,}152$ | 各 4 MiB，合计 16 MiB |
| 分数 A | $16\times2048^2=67{,}108{,}864$ | 256 MiB |
| 概率 P | 与 A 同形 | 256 MiB |
| 每个查询行一个 FP32 归一化记录（LSE） | $16\times2048=32{,}768$ | 128 KiB，即 0.125 MiB |

最后一行是**另一种保存方案**会用到的量，不并入开头的六份小计。1 MiB 是 $2^{20}$ 字节，1 KiB 是 $2^{10}$ 字节。想核对一个点积怎样填进表里，见 [L02：一个输出格](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=one-cell)。

<details>
<summary>换一组尺寸怎么套？包括不同键值头数、非方形输入与字节宽度</summary>

批量为 $B$，查询和键值头数为 $H_q,H_{kv}$，查询与键的长度分别为 $S_q,S_k$，每头的查询和键同宽 $d_k$，值宽 $d_v$。$b_X$ 是张量 $X$ 每元素的字节数。每行元素数连同头数都要一起乘。逻辑轴次序如下，不要求物理连续。

| 张量 | 形状 | 独立物化的字节数 |
| --- | --- | --- |
| Q | $(B,H_q,S_q,d_k)$ | $BH_qS_qd_kb_Q$ |
| K | $(B,H_{kv},S_k,d_k)$ | $BH_{kv}S_kd_kb_K$ |
| V | $(B,H_{kv},S_k,d_v)$ | $BH_{kv}S_kd_vb_V$ |
| O | $(B,H_q,S_q,d_v)$ | $BH_qS_qd_vb_O$ |
| A 或 P | $(B,H_q,S_q,S_k)$ | $BH_qS_qS_kb_A$ 或 $BH_qS_qS_kb_P$ |
| LSE | $(B,H_q,S_q)$ | $BH_qS_qb_{\mathrm{LSE}}$ |

查询头 $h$ 读取第 $g(h)$ 个键值头。省略批下标，不用 dropout，有效行至少有一个可见键。$M_{ij}$ 在可见处为 0，在被遮处为负无穷。

$$
\begin{aligned}
A_{hij} &= q_{hi}^{\mathsf T}k_{g(h)j}/\sqrt{d_k}+M_{ij},\\
P_{hij} &= \operatorname{softmax}_{j}(A_{hij}),\\
o_{hi} &= \sum_j P_{hij}v_{g(h)j}.
\end{aligned}
$$

归一化沿键轴，不是沿查询头轴。共享键值改变 $g(h)$，不把分数表第一维的批量或第二维的查询头数一起缩小。

</details>

### 长度翻倍，哪一项乘四？

把长方形摊开看：如果只把键和值加长，查询数还没变，分数表会先往哪个方向长？

<form class="rag-reel" id="length-bill" tabindex="-1" aria-labelledby="length-bill-title">
<div class="rag-toolbar">
<strong id="length-bill-title">只加长键，再加长查询，六份能涨到多大？</strong>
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
<figure class="diagram" id="length-bill-full" title="4096 格的六份载荷"><img src="assets/length-bill.svg" width="468" height="414" alt="4096 行和 4096 列时，输入输出 32 MiB，两张 FP32 方表 2048 MiB，合计 2080 MiB。" /></figure>
<p><strong>看右列的全批载荷</strong>左边只画每张分数表的形状，小格边长代表 1024 个位置。底条按总量画，刻线标出原来 528 MiB 的位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-bill-1" title="1 / 4　回到 2048 的方表"><img src="assets/length-bill-1.svg" width="468" height="414" alt="2048 乘 2048，Q 和 O 共 8，K 和 V 共 8，A、P 各 256 MiB。" /></figure>
<p><strong>从同样长的两条轴开始</strong>两张 FP32 表共 512 MiB。所有步骤里底条满格都是 2080 MiB，方便比较。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-bill-2" title="2 / 4　键轴加倍"><img src="assets/length-bill-2.svg" width="468" height="414" alt="2048 乘 4096。Q 和 O 共 8，K 和 V 共 16，A、P 各 512 MiB，总计 1048 MiB。" /></figure>
<p><strong>表向右伸</strong>每个查询要比较两倍的键，查询本身没增加。A、P 各乘二，行级归一化记录的数量没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-bill-3" title="3 / 4　查询轴也加倍"><img src="assets/length-bill-3.svg" width="468" height="414" alt="4096 乘 4096，六份共 2080 MiB。" /></figure>
<p><strong>现在表才长成大正方形</strong>行数也加倍。相对第一步，方表面积变成四倍，四份窄表却各自只加倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-bill-4" title="4 / 4　形状不再变，只改存储精度"><img src="assets/length-bill-4.svg" width="468" height="414" alt="4096 乘 4096，两张表都改为 BF16，各 512 MiB，六份共 1056 MiB。" /></figure>
<p><strong>看总量条缩到哪里</strong>元素数一项没少，但每个分数和概率从四字节改为两字节。总量不恰好减半，因为四份窄表没变。</p>
</div>
</div>
</form>

只加长键轴到 4096 是为了拆开两条轴的假想对照。真正把整段自注意从 2048 加到 4096 时，Q、K、V、O 合计从 16 到 32 MiB，A、P 各从 256 MiB 到 **1 GiB**，六份全留合计 **2080 MiB**。LSE 只看查询行数，另从 128 到 256 KiB。若在原来的 2048 长度下把 A、P 也存成 BF16，则六份合计 272 MiB；换精度还得单独检查误差。

## 2. 加起来是 528 MiB，运行时一定占这么多吗？

看一个刻意保留旧结果的前向：已有 Q、K、V，接着分配 A，softmax 另写 P，算 O 时还有人握着 A 的引用。暂时不算参数、残差、其他层或临时工作区。猜猜哪一步第一次超过 512 MiB？

<form class="rag-reel" id="live-peak" tabindex="-1" aria-labelledby="live-peak-title">
<div class="rag-toolbar">
<strong id="live-peak-title">六份结果都没释放，何时首次超过 512 MiB？</strong>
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
<figure class="diagram" id="live-peak-full" title="沿时间数存活的对象"><img src="assets/live-peak.svg" width="468" height="414" alt="QKV 合计 12，A 和 P 各 256，O 为 4。各阶段在场总量 12、268、524、528 MiB。" /></figure>
<p><strong>横向看寿命，纵向加字节</strong>每个圆点表示这一份仍然活着。条的长度是经历了几个阶段，不是它占的字节数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="live-peak-1" title="1 / 4　起点只有三份输入"><img src="assets/live-peak-1.svg" width="468" height="414" alt="已有 QKV，共 12 MiB。" /></figure>
<p><strong>先放三份输入</strong>暂时忽略其他层和工作区。三张 BF16 窄表各占 4 MiB，属于这次计算的起点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="live-peak-2" title="2 / 4　打分写入 A"><img src="assets/live-peak-2.svg" width="468" height="414" alt="打分时原输入仍在，另有 256 MiB 的分数，共 268 MiB。" /></figure>
<p><strong>第一张大表出现</strong>这里假定仍保留 Q、K、V，刚产生的 A 另占一份独立存储。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="live-peak-3" title="3 / 4　归一化另写 P"><img src="assets/live-peak-3.svg" width="468" height="414" alt="输入、A、P 同时在场共 524 MiB，还没分配 O。" /></figure>
<p><strong>已经越线</strong>如果读着 A 写另一张 P，两张完整表此时会重叠。即使下一步马上释放 A，也抹不掉这一刻。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="live-peak-4" title="4 / 4　写入最终输出"><img src="assets/live-peak-4.svg" width="468" height="414" alt="A 仍被保留，最后加一份 4 MiB 的 O，合计 528 MiB。" /></figure>
<p><strong>最后这一步只多四</strong>这条假设路径保留了 A。如果在分配 O 前释放 A，最后一列就少 256 MiB，峰值会留在上一列。</p>
</div>
</div>
</form>

如果在 P 写完后马上释放 A，再分配 O，最后只剩 $12+256+4=272$ MiB。**这条路径的峰值却是 524 MiB**：前一步 A、P 同时在场。若可以原地覆盖或分块融合，连那次重叠也可能消失。别把结束时的占用、所有名字的和、运行中的最大值当成一个数。

<details>
<summary>实查显存时，除了六个名字还要核对什么？</summary>

- 数独立底层存储。视图或广播不一定复制；若显式展开共享键值、复制为连续布局，要加新副本及其存活区间。因果条件可以用下标判断，也可以物化掩码，后者另算。
- 分别查输入、分数、输出、归约和累加器的精度。缓冲区可能复用；片上寄存器和共享内存不能再当成同等大小的显存分配。
- 训练还要看反向保存集合、重算策略、参数、梯度、优化器、其他层激活、运行时及库工作区。这一层的六份载荷不是全进程下界。
- PyTorch 的 `memory_allocated()` 统计张量占用，`memory_reserved()` 统计缓存分配器管理的内存；对应峰值看 `max_memory_allocated()` 和 `max_memory_reserved()`。未用缓存可能仍在设备工具里显示占用。先对齐统计区间与基线，见 [先修 8：字节与峰值](#/c/stanford-cs336-2026/lec/bridge08?v=notes)。

</details>

### 两张表只占 512 MiB，为什么光来回搬就有 1 GiB？

把视线从「此刻留下什么」移到「累计越过哪条边界」。这里仅数 A 和 P，假设每次完整读写都经过显卡的高带宽显存（HBM）和片上计算区之间的边界，且每项各读写一次。

<form class="rag-reel" id="hbm-cross" tabindex="-1" aria-labelledby="hbm-cross-title">
<div class="rag-toolbar">
<strong id="hbm-cross-title">每份只读写一次，合计要过几次边界？</strong>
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
<figure class="diagram" id="hbm-cross-full" title="A 与 P 各走一个来回"><img src="assets/hbm-cross.svg" width="468" height="414" alt="片上向 HBM 写出 A，取回 A，再写出 P，取回 P。四次各 256 MiB。" /></figure>
<p><strong>只数穿过虚线的箭头</strong>橙色是分数，紫色是概率。箭头指向显存就是写出，指回片上就是读入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="hbm-cross-1" title="1 / 4　写分数"><img src="assets/hbm-cross-1.svg" width="468" height="414" alt="算完分数向 HBM 写 A，累计 256 MiB。" /></figure>
<p><strong>第一次向右</strong>每个分数先写到显存。这里不数打分过程本身读取的 Q 和 K。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="hbm-cross-2" title="2 / 4　读分数"><img src="assets/hbm-cross-2.svg" width="468" height="414" alt="为归一化读回 A，累计 512 MiB。" /></figure>
<p><strong>同一份数据又走一次</strong>下一步必须知道每个分数，才能算出该行的概率。此处把整个 softmax 当成一步。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="hbm-cross-3" title="3 / 4　写概率"><img src="assets/hbm-cross-3.svg" width="468" height="414" alt="从片上向 HBM 写 P，累计 768 MiB。" /></figure>
<p><strong>换了一张表</strong>刚得到的概率仍有同样多的格子。按本例的 FP32 存储，再写 256 MiB。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="hbm-cross-4" title="4 / 4　读概率"><img src="assets/hbm-cross-4.svg" width="468" height="414" alt="为乘 V 取回 P，累计 1024 MiB。" /></figure>
<p><strong>第四次过线</strong>不必四张表同时存在，也能累计搬完 1 GiB。融合要避免的正是这些完整中间表的往返。</p>
</div>
</div>
</form>

两张表各出去一次、进来一次：$2M_A+2M_P=1024$ MiB。这个数不含 Q、K、V、O 的搬运。真实 HBM 流量还受缓存命中、重复读取、事务粒度和融合影响。**容量看同一时刻，流量沿时间累加，延迟要真的计时。**

对照 [L06 58:39–61:19：单行 softmax 为什么值得融合](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-cost) 与 [L06 资料：两张表的往返](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=hbm-path)。课堂数的是拆开一个 softmax 的读写；这里把它当作一步，边界不同，次数不能直接抄。

## 3. 把上三角遮住，乘法就少一半吗？

一对查询和键，宽 64 的点积约算 128 次浮点运算；读值时，这个概率还要给 64 路输出各做一次乘加，再算 128 次。用一次乘法加一次加法记 2 FLOPs，每对合计约 **256 FLOPs**。先只看这两次矩阵乘的主项。

完整计算有 67,108,864 对，共 **17,179,869,184 FLOPs**，约 17.18 GFLOPs。没有秒数，不能写成 GFLOP/s。现在加上因果限制：每行只能读自己和更早的位置。先把每个轴分成 4 段，每段 512 格，预测哪些方块能整块跳过。

<form class="rag-reel" id="causal-work" tabindex="-1" aria-labelledby="causal-work-title">
<div class="rag-toolbar">
<strong id="causal-work-title">看不见、跳过整块、只算有效对，哪一步省了乘法？</strong>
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
<figure class="diagram" id="causal-work-full" title="方块上的三角形"><img src="assets/causal-work.svg" width="468" height="414" alt="每头 2048 行，从第一行的 1 对到末行的 2048 对，含对角线共 2098176 对。" /></figure>
<p><strong>蓝线上的自己也能读</strong>每个方块代表 512 行和 512 列。图形用三角形简写逐格台阶，右边是单头计数，底部是全批主项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="causal-work-1" title="1 / 4　整张表都算"><img src="assets/causal-work-1.svg" width="468" height="414" alt="4 乘 4 共 16 块，全部计入，每头 4194304 对。" /></figure>
<p><strong>先数整张表</strong>查询从上到下，键从左到右。这一步先按完整方阵求值，暂时没做因果遮挡。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="causal-work-2" title="2 / 4　算完再遮"><img src="assets/causal-work-2.svg" width="468" height="414" alt="右上六块和四个对角块的未来部分被遮挡，但乘加计数没少。" /></figure>
<p><strong>红色也已经付过钱</strong>无效项不参与最终读取。若两次矩阵乘都按完整形状执行，写成负无穷或零并不会收回计算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="causal-work-3" title="3 / 4　跳过整块未来"><img src="assets/causal-work-3.svg" width="468" height="414" alt="六个上三角块留空。四个对角块仍算完整，计入十块。" /></figure>
<p><strong>先去掉六整块</strong>另六个较早的块全有用。贴着对角线的四块各含两类位置，若整块算完再遮，仍有红色的浪费。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="causal-work-4" title="4 / 4　只计逐格允许的配对"><img src="assets/causal-work-4.svg" width="468" height="414" alt="进一步去掉四个对角块内的未来位置，含对角线共 2098176 对。" /></figure>
<p><strong>最后是理想有效量</strong>红色余量也去掉，才得到每行 1 到 2048 的和。真实内核未必能跳过每一个无用位置。</p>
</div>
</div>
</form>

| 同一条因果规则，三种计量 | 每个样本每头实际纳入估算的对数 | 全批两次矩阵乘主项 |
| --- | ---: | ---: |
| 完整求值再遮挡 | $2048^2=4{,}194{,}304$ | 约 17.180 GFLOPs |
| 只跳过纯未来块，对角块照算整块 | $10\times512^2=2{,}621{,}440$ | 约 10.737 GFLOPs |
| 理想地只算允许的每一对 | $2048\times2049/2=2{,}098{,}176$ | 约 8.594 GFLOPs |

对角线也能读，所以是 $S(S+1)/2$，不是恰好 $S^2/2$。表中的 512 是方便画出差别的分组，不是内核参数建议。分块取整、填充和硬件指令还可能带来额外工作。报告吞吐要先选定分子是有效配对、块内求值还是实发指令。对照 [L06 资料：因果边界与原文方向勘误](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=causal-tiles)。

<details>
<summary>两个头宽不同，前向 FLOPs 怎样算？</summary>

矩形稠密前向中，打分用 $d_k$，取值用 $d_v$：

$$
\begin{aligned}
F_{QK^{\mathsf T}}&\approx 2BH_q S_q S_k d_k,\\
F_{PV}&\approx 2BH_q S_q S_k d_v,\\
F_{\mathrm{core}}&\approx 2BH_q S_q S_k(d_k+d_v).
\end{aligned}
$$

若所有头都跳过同样的无效对，可把 $S_qS_k$ 换成每头实际处理的对数；不同则分头加。比较、求指数、求和、除法、缩放和掩码都要另计。不能拿矩阵乘峰值直接除这些非矩阵运算的次数来预测时间。

</details>

### 回到账单开头：谁造出了 Q、K、V？

模型宽度取 $D=8\times64=512$。把每个输入变成 Q、K、V 各要一次投影，拼起八个头之后还要一次输出投影。现在才把四次投影算进来。它们和刚才的两次配对矩阵乘，哪边更贵？

<form class="rag-reel" id="projection-cost" tabindex="-1" aria-labelledby="projection-cost-title">
<div class="rag-toolbar">
<strong id="projection-cost-title">把四次投影放回来，哪一笔是另一笔的两倍？</strong>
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
<figure class="diagram" id="projection-cost-full" title="每次投影与两次核心乘法"><img src="assets/projection-cost.svg" width="468" height="414" alt="普通多头的四次投影各约 2.147 GFLOPs，打分和取值各约 8.590 GFLOPs。" /></figure>
<p><strong>横条按乘加主项同比例画</strong>先不跳过任何因果块。上四行把词元变成需要的宽度，下两行是跨位置配对的成本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="projection-cost-1" title="1 / 4　产生三份输入"><img src="assets/projection-cost-1.svg" width="468" height="414" alt="Q、K、V 三次投影各占一格，共约 6.44 GFLOPs。" /></figure>
<p><strong>先造三张窄表</strong>每个输入宽 512，投影后仍是 8 头乘 64 维。三条等长的蓝条对应三套不同的权重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="projection-cost-2" title="2 / 4　计入输出投影"><img src="assets/projection-cost-2.svg" width="468" height="414" alt="再加入第四条等宽投影，四个蓝格合计约 8.59 GFLOPs。" /></figure>
<p><strong>末尾还有一层线性变换</strong>拼起八个头后，再从宽 512 映到宽 512。这里按类别加总，不是说输出投影先于读取执行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="projection-cost-3" title="3 / 4　加上完整核心"><img src="assets/projection-cost-3.svg" width="468" height="414" alt="打分和取值各占四格，合计八格；四次投影共四格。" /></figure>
<p><strong>下面八格，上面四格</strong>打分一次就与四次投影的总量相当。再加上取值，完整核心约是四个投影的两倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="projection-cost-4" title="4 / 4　把键值改成两组"><img src="assets/projection-cost-4.svg" width="468" height="414" alt="只有造 K、造 V 的两条蓝条缩为四分之一；下方紫条不变。" /></figure>
<p><strong>别把所有条一起缩短</strong>查询仍有八个头。只有两次投影的输出宽度从 512 改到 128，四次投影小计从四格减到两格半。</p>
</div>
</div>
</form>

原来的 MHA，四次投影约 **8.59 GFLOPs**，完整稠密核心约 **17.18 GFLOPs**，合起来约 **25.77 GFLOPs**。这还不是整个 Transformer 层：FFN、位置变换、残差等都没加。只用参数量乘词元数，容易漏掉没有新增权重、却随两条序列轴一起增长的配对工作。见 [L03 74:09–77:00：整段输入与投影](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p58)。

<details>
<summary>为什么这一例恰好是两倍？改成两组键值呢？</summary>

在同长自注意、无偏置 MHA、每头同宽 $d$ 且 $D=H_qd$ 时，每个投影是 $D\times D$，每次约 $2BSD^2$ FLOPs。因此

$$
F_{\mathrm{proj}}\approx8BSD^2,\qquad
F_{\mathrm{core}}\approx4BS^2D,\qquad
\frac{F_{\mathrm{core}}}{F_{\mathrm{proj}}}\approx\frac{S}{2D}.
$$

把 $S=2048,D=512$ 代入，得到 2。允许因果跳过时分子变小，不能沿用这个比值。若查询仍为 8 头，键值只分 2 组（GQA），K、V 投影各从输出宽 512 缩为 128，Q 与输出投影仍为 512。

$$
F_{\mathrm{proj,GQA}}\approx 2BSD(D+128+128+D).
$$

本例约 5.37 GFLOPs，是原投影的 $5/8$，不是 $1/4$。稠密核心不变，总计约 22.55 GFLOPs。这些公式只算当前声明的矩阵乘。

</details>

## 4. 只续一个词，还要一张 2048 行的表吗？

预填充（prefill）时，提示里的位置都已知，可以一起建立缓存。解码（decode）时只送来一个新位置。为了和前面用同一把尺，比较**一次预填 2048 格**和**已有 2047 格、这步补齐第 2048 格**。后者的键长 $T=2048$ 包括当前输入自己，不是再追加到 2048 后面。

<form class="rag-reel" id="decode-line" tabindex="-1" aria-labelledby="decode-line-title">
<div class="rag-toolbar">
<strong id="decode-line-title">已有 2047 格，再补一格，要算三角形的哪一行？</strong>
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
<figure class="diagram" id="decode-line-full" title="末行和整段的工作量"><img src="assets/decode-line.svg" width="468" height="414" alt="因果整段有 2098176 对，最后一行只有 2048 对。末行加粗示意。" /></figure>
<p><strong>只画一张因果表</strong>三角形是所有允许的配对，紫色是放大的末行。横向看它要读多少键，纵向看有多少次提问。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="decode-line-1" title="1 / 4　整段预填"><img src="assets/decode-line-1.svg" width="468" height="414" alt="2048 行查询都已知，因果有效区覆盖整个下三角。" /></figure>
<p><strong>整段都送进来</strong>提示里的输入已经齐了，能把许多行一起算。每一行仍只能读到自己为止。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="decode-line-2" title="2 / 4　单独抽出末行"><img src="assets/decode-line-2.svg" width="468" height="414" alt="末行从第一列延伸至第 2048 列，上面的旧行淡出。" /></figure>
<p><strong>最后一行最长</strong>最后一个查询读 2048 个键。这个数算的是一行的长度，不是整段处理的总量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="decode-line-3" title="3 / 4　换成有缓存的单步"><img src="assets/decode-line-3.svg" width="468" height="414" alt="旧缓存有 2047 格，加上当前输入的一格，只有一行新查询读取 2048 格。" /></figure>
<p><strong>不用重做旧行</strong>现在换一条路径到达同一位置。旧的 K、V 能复用；这次只补一格，仍要读它允许访问的全部键。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="decode-line-4" title="4 / 4　从空历史累计"><img src="assets/decode-line-4.svg" width="468" height="414" alt="每步横向读一行，长度从 1 增至 2048，合计 2098176 对。" /></figure>
<p><strong>把所有单步叠起来</strong>如果从头逐格算，曾经是新行的每一行都得付一次钱。图里只抽画了几条横向箭头。</p>
</div>
</div>
</form>

单步只有 $2\times8\times1\times2048=32{,}768$ 对，若单独存一份 FP32 分数行，全批共 **128 KiB**。核心约 8.39 MFLOPs，当步四个 MHA 投影另约 4.19 MFLOPs。这里的 128 KiB 和整段每行一个 LSE 碰巧一样大，前者沿**键**数，后者沿**查询**数，用途完全不同。

从空历史逐步处理至 $T$，每次读全前缀，单头累计仍为 $1+2+\cdots+T=T(T+1)/2$ 对。若已有 $P_0$ 格提示，再送 $G$ 个新输入，新增配对是 $GP_0+G(G+1)/2$，不含预填。**抽到词元不是把它写进缓存。** 要等它作为输入通过这一层，才有对应的 K、V。见 [L10 23:10–24:19：采样和入缓存](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=prefill)、[L10 笔记：一行和整段](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=pairs)。

### 把键值头从 8 改成 2，省掉的到底是哪六份？

每个历史位置要存键和值各一条向量。查询只在当下提问，**缓存的不是上一轮的概率表**。固定两条记录、每条 2048 格、每头 K 和 V 各 64 个 BF16 数，一组键值正好占 1 MiB。把八个查询头分成两组，先猜是查询变少了，还是它们指向的存储变少了？

<form class="rag-reel" id="group-store" tabindex="-1" aria-labelledby="group-store-title">
<div class="rag-toolbar">
<strong id="group-store-title">只留两组 KV，八个问题是怎样连过去的？</strong>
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
<figure class="diagram" id="group-store-full" title="查询头指向键值组"><img src="assets/group-store.svg" width="468" height="414" alt="Q0 到 Q3 读组 0，Q4 到 Q7 读组 1。每组键值全批 1 MiB。" /></figure>
<p><strong>由线的终点数存储</strong>左边固定八个查询头。沿绿线找它读哪组 K、V；几条线汇到一起，不代表它们问了同一个问题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="group-store-1" title="1 / 4　普通多头"><img src="assets/group-store-1.svg" width="468" height="414" alt="八条查询分别读八组独立键值，各一 MiB。" /></figure>
<p><strong>一头一组</strong>每组有两条记录、2048 个位置，每位置有两条 64 维向量。八组正好占 8 MiB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="group-store-2" title="2 / 4　改成四组"><img src="assets/group-store-2.svg" width="468" height="414" alt="每两个查询头读同一组键值，物理保存四组，共 4 MiB。" /></figure>
<p><strong>先让相邻两头共用</strong>Q0 和 Q1 都去找组 0，各自仍要和其中的 2048 个键比较。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="group-store-3" title="3 / 4　改成两组"><img src="assets/group-store-3.svg" width="468" height="414" alt="四个查询头读同一组，物理保存两组，共 2 MiB。" /></figure>
<p><strong>查询一个没删</strong>组数是原来的四分之一。每个样本仍有八行单步问题，不是两行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="group-store-4" title="4 / 4　显式展开的反例"><img src="assets/group-store-4.svg" width="468" height="414" alt="两组原件之外，另分配八份各一 MiB 的临时副本，合计 10 MiB。" /></figure>
<p><strong>可能省了缓存，却多了临时量</strong>紫线是复制，不是多了一批查询。若把两组展开到八头再算，原件和副本同时存活，记得两边都计入。</p>
</div>
</div>
</form>

| 方案 | 每组服务的查询头数 | 每层缓存载荷 | 这一步全批配对 |
| --- | ---: | ---: | ---: |
| MHA，8 个键值头 | 1 | 8 MiB | 32,768 |
| GQA，2 个键值头 | 4 | 2 MiB | 32,768 |
| MQA，1 个键值头 | 8 | 1 MiB | 32,768 |

各查询仍有自己的分数和权重。少存四分之三的键值，不等于少搬四分之三的实际字节，更不能推出延迟也除以四；要看共享数据能否复用。GQA 还改变了模型的参数化，不像把同一算式分块那样承诺输出不变。

<details>
<summary>从一层扩到整网，怎样避开重复计费？</summary>

K、V 每个数同为 $b$ 字节时，一层有效载荷为

$$
M_{\mathrm{KV}}=BH_{kv}T(d_k+d_v)b.
$$

这里一次给两条记录各追加一个位置，MHA 多 $2\times8\times128\times2=4096$ 字节，双组 GQA 多 1024 字节。各层配置相同才直接乘层数 $L$。分页、未用容量、对齐、页表和量化比例因子另计。如果缓存直接复用已有 K、V 的存储，不再重复加一份；如果先把 2 个头显式展开成 8 个头的独立副本，原件和副本同在时，仅键值就可能有 $2+8=10$ MiB。

</details>

对照 [L03 81:07–83:17：分组共享](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p62)、[L10 笔记：缓存头数](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=kv-heads)。换成每个位置保存更短的表示或把历史合成一份状态，是另外两类改变，参看 [L04：历史如何保留](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=ledger) 和 [L04 资料：潜在表示](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=latent)。

## 5. 不把大表写回去，后一块怎么知道前一块占几份？

回到 2048 格、八头 MHA 的整段稠密计算。**FlashAttention** 的办法是把分数和概率分成小块，在片上算完就消费掉。固定一个头的 64 行查询，沿键方向每次读 64 列，扫完 32 个小块。图中每一步合并展示连续 8 块，不是说它们同时驻留。

<form class="rag-reel" id="tile-tour" tabindex="-1" aria-labelledby="tile-tour-title">
<div class="rag-toolbar">
<strong id="tile-tour-title">32 个小块都要算，为什么不用排成一张大表？</strong>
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
<figure class="diagram" id="tile-tour-full" title="同一条查询带分四段显示"><img src="assets/tile-tour.svg" width="468" height="414" alt="固定 64 行，沿 2048 列读取 32 个 64 列块。每段八块，已读标记不是驻留副本。" /></figure>
<p><strong>四行画的是同一次横扫</strong>绿点标记经过的块，不是保存的分数。每块算完就更新每行的小计，把分数片留给下一块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tile-tour-1" title="1 / 4　第一段八块"><img src="assets/tile-tour-1.svg" width="468" height="414" alt="同一组查询先处理键列 0 到 511，一次一个 64 列块。" /></figure>
<p><strong>先读前 512 列</strong>在一块里打分、算相对份数、取值。分数片约 16 KiB，只是工作集的一项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tile-tour-2" title="2 / 4　第二段八块"><img src="assets/tile-tour-2.svg" width="468" height="414" alt="继续读 512 到 1023 列，累计扫过 16 块。" /></figure>
<p><strong>同一批查询继续问</strong>每行不能忘掉前 512 列的贡献，但不需要保留它们每一格的分数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tile-tour-3" title="3 / 4　第三段八块"><img src="assets/tile-tour-3.svg" width="468" height="414" alt="再读 1024 到 1535 列，累计扫过 24 块。" /></figure>
<p><strong>新的最大值可能更大</strong>小计仍由原来的 64 行持有。若新块改变了归一化的尺度，旧小计也要先换尺。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tile-tour-4" title="4 / 4　最后一段八块"><img src="assets/tile-tour-4.svg" width="468" height="414" alt="读 1536 到 2047 列，累计 32 块，完成这一带的 64 行输出。" /></figure>
<p><strong>这一带已经读完</strong>所有键都参与了，才把每行结果归一化。换一条查询带，仍可能再读这批键和值。</p>
</div>
</div>
</form>

一块 $64\times64$ 的 FP32 分数是 **16 KiB**，一个头整张分数表是 **16 MiB**。小块可以复用同一片空间。这只比较分数，不是说整个内核只用 16 KiB：还要放输入片、累加器和归一化状态。一个头有 32 条这样的查询带，换查询带时可能重读 K、V。整表不落 HBM，不代表输入永远只读一遍。

### 试一个会把答案算成 3.5 的错误办法

从这 64 行中挑一行，再挑 V 的一个输出分量。2048 个键按顺序分成四段，每段 512 个。为方便心算，段内所有键的分数和这个值分量都相同。取指数后，每个键的份数依次是 **1、1、2、4**，相应的值是 **8、4、0、2**。

四段各自算平均，再把四个平均等权合并，就会得到 $(8+4+0+2)/4=3.5$。可最后一段的票数是第一段的四倍。播放前，先猜正确答案该往 2 靠近，还是往 8 靠近？

<form class="rag-reel" id="tile-mass" tabindex="-1" aria-labelledby="tile-mass-title">
<div class="rag-toolbar">
<strong id="tile-mass-title">四段同样长，就该各占四分之一吗？</strong>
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
<figure class="diagram" id="tile-mass-full" title="约去共同的 512，再算份额"><img src="assets/tile-mass.svg" width="468" height="414" alt="四段的份数为 1、1、2、4，值为 8、4、0、2，贡献为 8、4、0、8，最终 20 除 8 得 2.5。" /></figure>
<p><strong>别单独平均蓝色这一列</strong>绿块是份数，不是块长。把每个蓝色的值乘上本段份数，累加右边紫色的贡献，再除以总份数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tile-mass-1" title="1 / 4　第一段"><img src="assets/tile-mass-1.svg" width="468" height="414" alt="第一段每个键一份，值 8，约去共同长度后贡献 8，当前平均为 8。" /></figure>
<p><strong>先记一份八</strong>为了口算，每段的份数和贡献都约去了 512。后面仍用同一把尺。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tile-mass-2" title="2 / 4　第二段"><img src="assets/tile-mass-2.svg" width="468" height="414" alt="第二段增加一份值 4，累计 12 除 2 等于 6。" /></figure>
<p><strong>这里恰好可以等权</strong>两段各一份。只看前两段，平均数再平均没有出错，但下一段就不一样了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tile-mass-3" title="3 / 4　第三段"><img src="assets/tile-mass-3.svg" width="468" height="414" alt="第三段有两份，值 0，累计分子不变为 12，分母增加到 4，平均变为 3。" /></figure>
<p><strong>值为零也要分票</strong>两份都投给零，分母仍要增加 2。不能因为值是零就连这一段的权重也跳过。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tile-mass-4" title="4 / 4　第四段"><img src="assets/tile-mass-4.svg" width="468" height="414" alt="增加四份值 2，累计贡献 20，总份数 8，最终平均 2.5。" /></figure>
<p><strong>最后一段占了一半</strong>它带来的贡献是 4 乘 2，恰好与第一段一样大。最终更靠近 2，而不是等权平均的 3.5。</p>
</div>
</div>
</form>

四段长度相等，分子分母都可约去 512。分子是 $8+4+0+8=20$，分母是 $1+1+2+4=8$，输出 **2.5**。保存的是跨块仍能合并的量，不是四个已经失去权重的平均数。

<details>
<summary>真实分数很大时，怎样换一把共同的尺再相加？</summary>

一行中保留当前最大分数 $m$、相对它的指数和 $\ell$、同尺度的加权值和 $u$。未遮挡的第一块先建立三个量。新最大值为 $m'$，旧部分的 $\ell$ 和 $u$ 都乘 $e^{m-m'}$，再加新块以 $m'$ 为基准的贡献。最后返回 $u/\ell$。完全被遮的块不增加贡献；一整行都没有有效键时必须另定行为，不能直接做零除。

本例按段观察，最大指数从 1 变到 2，再变到 4。每变一次，旧的分子、分母一起减半。约去共同的 512 后，四步的 $(\ell,u)$ 分别为 $(1,8)$、$(2,12)$、$(2,6)$、$(2,5)$。末步用 $5/2$，与不换尺的 $20/8$ 一样。恢复实际 512 倍后的行记录是

$$
\mathrm{LSE}=m+\log\ell=\log 4+\log(2\times512)=\log4096.
$$

给定一项原分数 $a$，可用 $e^{a-\mathrm{LSE}}$ 恢复其概率。只存 LSE 不够，还要能从 Q、K 和相同的缩放、掩码重算分数。见 [L06 资料：更换最大值](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=move-peak)、[重建概率](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=rebuild-p) 与 [专题 5：逐行不变量](#/c/stanford-cs336-2026/lec/ext05?v=notes)。

</details>

**别把修订号读成第二篇论文。** `2205.14135v2` 是初代 FlashAttention 的第二个稿本，算法示意固定 K/V 块扫 Q，保留逐行最大值与指数和；`2307.08691v1` 才是另一篇 FlashAttention-2 的首版，前向可让不同查询块各扫 K/V，末尾统一归一化，为反向存每行一个 LSE。上面的巡回图按后一种方向画。两篇的对照与原式勘误见 [L06 资料：初代循环](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=kv-outer)、[第二篇的循环](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=q-outer) 和 [归一化时机](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=late-scale)。

## 6. 反向多做一次矩阵乘，为什么仍有机会更快？

假如为了反向不再保存整张 P，就要在片上重新算出局部的分数和概率。换个角度问：少搬一张表，多做多少乘加？仍按全批、完整稠密、只计注意力核心，不把投影混进来。

<form class="rag-reel" id="remat-cost" tabindex="-1" aria-labelledby="remat-cost-title">
<div class="rag-toolbar">
<strong id="remat-cost-title">不留完整的 P，反向多了哪次乘法？</strong>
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
<figure class="diagram" id="remat-cost-full" title="两次前向、四次反向、一次重算"><img src="assets/remat-cost.svg" width="468" height="414" alt="本例七次同规模矩阵乘，前向二次、反向四次，重建分数再加一次。" /></figure>
<p><strong>按成本归类，不是执行顺序</strong>底条一格代表一次矩阵乘主项。橙色的一格表示反向中要重新打分，不是把整个前向再跑一遍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remat-cost-1" title="1 / 4　先看前向"><img src="assets/remat-cost-1.svg" width="468" height="414" alt="打分和按概率读值共两次大矩阵乘，约 17.18 GFLOPs。" /></figure>
<p><strong>从两次算起</strong>打分用查询和键的宽度，取值用值的宽度。本例两者都是 64，所以格子一样宽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remat-cost-2" title="2 / 4　从输出退回概率和值"><img src="assets/remat-cost-2.svg" width="468" height="414" alt="普通反向通过输出梯度先求值的梯度与概率的梯度，暂时合计四次大矩阵乘。" /></figure>
<p><strong>先沿读值这一步往回</strong>已知输出怎样影响损失，分别问每个值、每个概率该分到多少梯度。到这里的主项小计约 34.36 GFLOPs。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remat-cost-3" title="3 / 4　继续回到查询和键"><img src="assets/remat-cost-3.svg" width="468" height="414" alt="通过归一化反传后，再求查询和键的梯度，普通前后向共六次大矩阵乘。" /></figure>
<p><strong>普通反向的四次列齐</strong>分数的梯度要传回 Q 和 K，各需一次矩阵乘。别忘了两行绿色之间还有未计入的 softmax 反传。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remat-cost-4" title="4 / 4　换成不保存完整概率的路径"><img src="assets/remat-cost-4.svg" width="468" height="414" alt="重新计算一次分数，七次主要乘法合计约 60.13 GFLOPs。" /></figure>
<p><strong>重新打分，再恢复概率</strong>借每行归一化记录重建局部概率。和六次的路径相比，额外代价还有逐项运算，不全在这条色带上。</p>
</div>
</div>
</form>

<details>
<summary>把普通反向的四次矩阵乘和额外的一次重算列全</summary>

设输出梯度是 $G$，各输入都要求梯度。对每个头，普通反向的矩阵乘主项来自 $P^{\mathsf T}G$、$GV^{\mathsf T}$、$dA\,K$ 和 $dA^{\mathsf T}Q$。其中 $dA$ 经过 softmax 反传；若按缩放后的分数定义 $A$，向 Q、K 传回时还需乘缩放系数。分组共享时相同键值头的梯度还要汇总。

$$
\begin{aligned}
F_{\mathrm{bwd}}&\approx4BH_q S_q S_k(d_k+d_v),\\
F_{\mathrm{extra}}&\approx2BH_q S_q S_k d_k.
\end{aligned}
$$

第二式是重算一次 $QK^{\mathsf T}$，还没算恢复概率的指数等操作。令 $d_k=d_v=d$，把 $BH_qS_qS_kd$ 提出来，前向、普通前后向合计、再多重算一次的前后向合计，系数依次是 4、12、14。本例约 17.18、51.54、60.13 GFLOPs。不是任意内核固定的指令数。若启用 dropout，还要在反向复现同一份丢弃决定。

</details>

如果少掉的慢存储往返比额外计算更花时间，总耗时就有机会下降。要说**快了多少**，还得固定硬件、形状、精度、因果条件、训练或推理模式、计时边界，实测预热后的时间和内存。对照 [L06 笔记：片上驻留](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=tile-lifetime) 与 [专题 6：GPU 性能分析](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

### 如果调用方偏要拿走完整概率表呢？

<form class="rag-reel" id="return-bill" tabindex="-1" aria-labelledby="return-bill-title">
<div class="rag-toolbar">
<strong id="return-bill-title">返回全部权重，能不能继续只报 16.125 MiB？</strong>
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
<figure class="diagram" id="return-bill-full" title="接口改变，输出重新变大"><img src="assets/return-bill.svg" width="468" height="414" alt="四份输入输出共 16 MiB，行归一化记录 0.125 MiB，若另返回十六张单头概率表共增 256 MiB。" /></figure>
<p><strong>紫色不是临时工作区</strong>假设调用方要拿走完整的 FP32 概率表。即便计算途中消除了大中间量，交付时这份数据也得有地方放。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="return-bill-1" title="1 / 4　只列四份窄表"><img src="assets/return-bill-1.svg" width="468" height="414" alt="蓝色四份 BF16 窄表各为 4 MiB，共 16 MiB。" /></figure>
<p><strong>从最初的 16 开始</strong>先列出这次计算的输入与输出。下方短横线标出待讨论的选项，并没有实际分配。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="return-bill-2" title="2 / 4　另存一份行记录"><img src="assets/return-bill-2.svg" width="468" height="414" alt="每个样本每头留一列 LSE，共 128 KiB，合计 16.125 MiB。" /></figure>
<p><strong>不是再放一张方表</strong>绿色每条是一个样本的一头，共 2048 个 FP32 数。全部十六条合起来只占 0.125 MiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="return-bill-3" title="3 / 4　先只要求一个头的概率"><img src="assets/return-bill-3.svg" width="468" height="414" alt="额外返回样本甲一个头的 FP32 概率，增加 16 MiB，合计 32.125 MiB。" /></figure>
<p><strong>一张方表就抵四份窄表</strong>这一个头的 2048 行、2048 列，按每项四字节算，已经要再加 16 MiB。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="return-bill-4" title="4 / 4　改成两条记录的全部头"><img src="assets/return-bill-4.svg" width="468" height="414" alt="十六张概率表共 256 MiB，连同四份窄表和行记录一共 272.125 MiB。" /></figure>
<p><strong>请求的输出也要付钱</strong>假定十六张稠密结果都要同时交付。若只要 O 就没有这一项；若还要 P，就得按输出接口另列。</p>
</div>
</div>
</form>

假如只列 Q、K、V、O 和一份 FP32 LSE，得到 **16.125 MiB**。这是选中几项的载荷，不是整个训练进程的峰值。若接口另要所有头、所有行的稠密 FP32 权重，返回值本身就占 256 MiB，不能靠换内核让它消失。

因此开头的问题有了答案：分块可以避免整张 A、P 作为中间量往返 HBM，不会自动删除全局配对，不会替你免去推理缓存，也不保证每种形状都更快。这里的精确是指不靠稀疏、低秩等近似改变目标；浮点归约顺序仍会改变末位。

## 7. 合上账本再答一次

<details>
<summary>1. 为什么序列翻倍，KV 一般乘二，分数表却可能乘四？</summary>

缓存只沿历史轴长。整段自注意的查询轴和键轴一起翻倍才会乘四；单步解码只有一行查询，键长翻倍只乘二。

</details>

<details>
<summary>2. 输入是 BF16，可以直接报分数表 128 MiB 吗？</summary>

先确认真的分配了整张表，再确认存储精度。2048 格的本例中，BF16 是 128 MiB，FP32 是 256 MiB，融合路径可能没有完整分配。

</details>

<details>
<summary>3. 上三角都写成负无穷，乘加会不会自动减半？</summary>

不会。先算后遮的主项没有减少。整块跳过能省一部分，对角块可能仍有浪费；要逐对跳过才达到理想三角计数。

</details>

<details>
<summary>4. 为什么多做重算仍可能更快？</summary>

矩阵乘工作和访存不是同一种成本。少搬数据可能胜过多做计算，具体差额要在相同口径下测量。

</details>

<details>
<summary>5. 八个查询头只共用两组键值，哪一项能按四分之一算？</summary>

在其余条件相同、不显式复制时，缓存载荷和 K、V 投影输出各缩到四分之一。四次投影总算量是原来的八分之五，查询头数与稠密核心配对数不变。

</details>

<details>
<summary>6. 融合后辅助存储按长度线性增长，能说整个训练只占线性内存吗？</summary>

不能。要指明变量与边界。其他层、反向保存、参数和优化器、工作区、接口要求的整张权重都可能改变总账。即使只看本层，时间和存储也不是同一条增长曲线。

</details>

## 来源、版本与边界

- Tri Dao、Daniel Y. Fu、Stefano Ermon、Atri Rudra、Christopher Ré，[FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness，2205.14135v2](https://arxiv.org/pdf/2205.14135v2)，2022。核对 §2.2、§3.1 算法 1 与定理 1、§3.2 定理 2 及其循环解释、附录 B.1–B.2 和 B.3–B.4 选段，限于物化、分块、搬运和重算。
- Tri Dao，[FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning，2307.08691v1](https://arxiv.org/pdf/2307.08691v1)，2023。核对 §2.2–2.3、§3.1 前向与因果段、反向开头与 MQA/GQA 段、§3.2 并行划分。缩放、因果方向与换尺按定义推演，不照录有歧义的印式。两篇均为 arXiv 非独占分发许可，未视为公众翻译授权；唯一论文精读与勘误见 [L06 资料](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=hbm-path)。
- PyTorch 团队，[CUDA semantics · Memory management](https://docs.pytorch.org/docs/2.9/notes/cuda.html#memory-management) 与 [Numerical accuracy](https://docs.pytorch.org/docs/2.9/notes/numerical_accuracy.html)，2.9 版，核对分配与预留、浮点次序和批处理差异。文档版号不是课程环境声明。
- Stanford CS336 Spring 2026：Tatsunori Hashimoto [L03 预填与解码](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p58)，Percy Liang [L06 融合](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-cost) 与 [L10 缓存](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=prefill)。时间取各讲译稿的字幕分段。这里的规模、图、算例与条件比较为编者自拟，不是设备测量或论文实验复现。A2 推荐阅读不等于强制通读，作业界限见 [A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide) 与 [公共资料及 AI 政策](#/c/stanford-cs336-2026)。
