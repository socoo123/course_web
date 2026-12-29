---
source: Tri Dao 等 · FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness · arXiv:2205.14135v2；Tri Dao · FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning · arXiv:2307.08691v1
license: 按问题组织的自主精读、推导和编者图解，非论文译文。两篇均为 arXiv 非独占分发许可，未确认公众全文翻译权。
status: 核心范围、选读证明、固定版本勘误与实验条件见各节及页底。四键例子为自拟；性能数字取作者实验，未复测。
---

# 两片各算一次，合起来怎么就错了？

两个小组分别读半行数据，左组说答案是 **4**，右组说答案是 **8**。两组各看了两个位置。你把两个答案平均，得到 **6**。可把四个位置摆在一起算，答案是 **7**。

这道题就是 FlashAttention 最先得过的关。GPU 近处放不下整张表，必须分片读。**读完一片能不能忘掉它，取决于留下什么。** 第二篇 FlashAttention-2 接着问：留下来的东西该交给谁，能让更多人同时开工，又少传几次中间结果？

## 1. 四个位置，一个也没有少看

只看一个查询。它用自己的 **Q** 和四个键 **K** 打分，再按分配到的份额取回对应的值 **V**。先不设遮罩和随机丢弃。为方便口算，下表直接给出「分数取过指数后有几份」，不是说原始分数就是 1、1、4、2。

| 键的位置 | 0 | 1 | 2 | 3 |
| --- | ---: | ---: | ---: | ---: |
| 分数 | 0 | 0 | $\log 4$ | $\log 2$ |
| 份数 | 1 | 1 | 4 | 2 |
| 对应的值 | 2 | 6 | 10 | 4 |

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

<form class="rag-reel" id="unequal-votes" tabindex="-1" aria-labelledby="unequal-votes-title">
<div class="rag-toolbar">
<strong id="unequal-votes-title">两片同样长，权重也各占一半吗？</strong>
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
<figure class="diagram" id="unequal-votes-full" title="按位置平分，还是按份数合并？"><img src="assets/papers/unequal-votes.svg" width="460" height="386" alt="每枚小方格代表一份，数字是这一份带回的值。两组都读两个位置，右组却拿到六份。看底下的权重条怎样改变答案。" /></figure>
<p><strong>按位置平分，还是按份数合并？</strong>每枚小方格代表一份，数字是这一份带回的值。两组都读两个位置，右组却拿到六份。看底下的权重条怎样改变答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unequal-votes-1" title="1 / 4　左边读完"><img src="assets/papers/unequal-votes-1.svg" width="460" height="386" alt="2 和 6 各占一份，一共两份，带回 8。组内平均为 4。" /></figure>
<p><strong>左边读完</strong>2 和 6 各占一份，一共两份，带回 8。组内平均为 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unequal-votes-2" title="2 / 4　右边读完"><img src="assets/papers/unequal-votes-2.svg" width="460" height="386" alt="四份 10 加两份 4，带回 48。右边六份，组内平均为 8。" /></figure>
<p><strong>右边读完</strong>四份 10 加两份 4，带回 48。右边六份，组内平均为 8。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unequal-votes-3" title="3 / 4　把两个组当成同样重"><img src="assets/papers/unequal-votes-3.svg" width="460" height="386" alt="各给半条，得到 4 和 8 的简单平均 6。两份和六份的差别就这样丢掉了。" /></figure>
<p><strong>把两个组当成同样重</strong>各给半条，得到 4 和 8 的简单平均 6。两份和六份的差别就这样丢掉了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="unequal-votes-4" title="4 / 4　把两份和六份放回去"><img src="assets/papers/unequal-votes-4.svg" width="460" height="386" alt="左边只占四分之一，右边占四分之三。合起来是 8 加 48，再除以 8，答案是 7。" /></figure>
<p><strong>把两份和六份放回去</strong>左边只占四分之一，右边占四分之三。合起来是 8 加 48，再除以 8，答案是 7。</p>
</div>
</div>
</form>

有两种东西特别容易混：**分母**是这一片有几份，**分子**是用这些份数一共取回多少值。忘记分母，单有局部平均就无法恢复全行。若 V 每项有一排数，分子也有一排，而同一行仍然只用一个分母。

<details>
<summary>将四个位置还原成论文里的矩阵。「精确」保证了什么？</summary>

按行存词元，先省略 batch 和 head。序列长 $N$，头宽 $d$，取 $Q,K,V\in\mathbb R^{N\times d}$。缩放系数 $\tau=1/\sqrt d$，允许位置的加性遮罩 $A_{ij}=0$，禁止位置为 $-\infty$。不含 dropout 时：

$$
S=\tau QK^\top+A,\qquad P=\operatorname{softmax}_{\rm row}(S),\qquad O=PV.
$$

四键例可以取 $d=1$，查询是 1，键就是表中分数。$P=(1,1,4,2)/8$，所以 $O=7$。两篇为简化有时省掉缩放和遮罩，FA1 的 B.3–B.4 明确给出了完整形式。实际任务若含它们，不能照简式把它们删掉。

精确指不靠低秩、稀疏或核近似换掉原目标。一次乘加计两次浮点运算，打分和取值两次稠密矩阵乘各约 $2N^2d$ FLOPs，前向主项仍约 $4N^2d$。因果版本可省上三角，主项近似减半，仍是二次。反向为少搬数据还会多做一次矩阵乘。FA1 §3.3 的块稀疏扩展改变了连接集合，不可把它的复杂度拿来描述稠密精确版。

浮点加法顺序、累加精度、指数近似和 Tensor Core 路径会引入差异；目标相同不保证逐位相同。有随机丢弃时还得对齐同一份随机选择。

</details>

## 2. 哪些东西不必离开芯片？

把四个查询各自对四个键的分数摊开，就是一张 4 × 4 表。每加一个词，不仅多一行查询，还多一列可读的键。FA1 §2 用两层存储说明代价：**HBM** 大、相对远，**SRAM** 快、每个计算单元附近能用的量很小。算出一张表、把它写远、再让下一步原样搬回来，可能比就近多算一些还贵。

<form class="rag-reel" id="hbm-path" tabindex="-1" aria-labelledby="hbm-path-title">
<div class="rag-toolbar">
<strong id="hbm-path-title">让分数和概率各走一个来回</strong>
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
<figure class="diagram" id="hbm-path-full" title="两张表，四次跨界"><img src="assets/papers/hbm-path.svg" width="460" height="386" alt="左边是大显存，右边是片上工作区。每张 4 × 4 表跨过去算搬 16 项。只计这两张中间表，不计输入、输出和行统计量。" /></figure>
<p><strong>两张表，四次跨界</strong>左边是大显存，右边是片上工作区。每张 4 × 4 表跨过去算搬 16 项。只计这两张中间表，不计输入、输出和行统计量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="hbm-path-1" title="1 / 4　第一趟，送出分数 S"><img src="assets/papers/hbm-path-1.svg" width="460" height="386" alt="把每一对查询和键的分数保存到显存。第一次写整表，搬 16 项。" /></figure>
<p><strong>第一趟，送出分数 S</strong>把每一对查询和键的分数保存到显存。第一次写整表，搬 16 项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="hbm-path-2" title="2 / 4　第二趟，读回来归一化"><img src="assets/papers/hbm-path-2.svg" width="460" height="386" alt="另一个操作把同一张 S 读回，按行变成概率 P。累计搬了 32 项。" /></figure>
<p><strong>第二趟，读回来归一化</strong>另一个操作把同一张 S 读回，按行变成概率 P。累计搬了 32 项。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="hbm-path-3" title="3 / 4　第三、四趟，轮到概率 P"><img src="assets/papers/hbm-path-3.svg" width="460" height="386" alt="概率表也要先写出，再给乘 V 的操作读回。再搬 32 项，两张中间表共搬 64 项。" /></figure>
<p><strong>第三、四趟，轮到概率 P</strong>概率表也要先写出，再给乘 V 的操作读回。再搬 32 项，两张中间表共搬 64 项。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="hbm-path-4" title="4 / 4　换成片内接力"><img src="assets/papers/hbm-path-4.svg" width="460" height="386" alt="小片的分数在近处变成权重，立刻去更新行状态。没有整张 S 或 P 在边界两边往返；输入和最终结果仍然要搬。" /></figure>
<p><strong>换成片内接力</strong>小片的分数在近处变成权重，立刻去更新行状态。没有整张 S 或 P 在边界两边往返；输入和最终结果仍然要搬。</p>
</div>
</div>
</form>

这就是 FA1 的 Algorithm 0 与 Algorithm 1 的分水岭。融合省下的是中间表的远行，不是计算本身。进一步的麻烦在训练：若前向结束还得把整张 P 存着给反向用，省到一半又得掏钱。下面先解决行分母，再解决反向。

<details>
<summary>论文当时的硬件与「线性存储」的边界</summary>

FA1 §2.1、FA2 §2.1 用 A100 举例：HBM 约 40–80 GB、带宽约 1.5–2.0 TB/s；每个 SM 的片上 SRAM 约 192 KB，全卡 108 个 SM，文中将 SRAM 带宽估在约 19 TB/s。这是作者讨论的简化层级，不是说每个线程块独占所有片上容量，也没有逐层模拟 L2。它与课堂 B200 修订表不是一份规格。

FA1 Theorem 1 的 $O(N)$ 是输入输出之外为每行保存常数个统计量等**额外存储**，不是整个算法只花 $O(N)$ 字节。Q、K、V、O 各有 $Nd$ 项，片上小块、寄存器和反向梯度还要各算各的。累计搬了多少和某一刻同时占多少更不能混用。完整容量比较见[注意力资源专题](#/c/stanford-cs336-2026/lec/ext04?v=notes)。

</details>

## 3. 新来的最大值，能让旧的一份变成四分之一份

不能真的直接给所有大分数取指数。普通稳定 softmax 先减去全行最大值，可处理第一片时，谁知道后面会不会有更大的数？解决办法是**先用到目前为止的最大值当刻度**。有新的最高分，就把旧账换算到新刻度。

先给三个随身量起名字：$m$ 是目前最高分，$\ell$ 是在当前刻度下的份数，$U$ 是按这套份数带回的总值。注意大写 U，不是已经除完的输出。指数有个方便的性质：分数统一减去 $\log 4$，每一份就缩为原来的四分之一。

<form class="rag-reel" id="running-mass" tabindex="-1" aria-labelledby="running-mass-title">
<div class="rag-toolbar">
<strong id="running-mass-title">读完就放下，只留下三个量</strong>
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
<figure class="diagram" id="running-mass-full" title="旧账和新账必须用同一把尺"><img src="assets/papers/running-mass.svg" width="460" height="386" alt="蓝色来自左片，橙色来自右片。旧的两份折成半份，新的贡献是一份半。带回的值也跟着换尺，最后用 14 除以 2。" /></figure>
<p><strong>旧账和新账必须用同一把尺</strong>蓝色来自左片，橙色来自右片。旧的两份折成半份，新的贡献是一份半。带回的值也跟着换尺，最后用 14 除以 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="running-mass-1" title="1 / 4　放下左片"><img src="assets/papers/running-mass-1.svg" width="460" height="386" alt="最高分为 0，两个权重都是 1。留下 m = 0、份数 2、总值 8。两个原始分数可以离开工作区。" /></figure>
<p><strong>放下左片</strong>最高分为 0，两个权重都是 1。留下 m = 0、份数 2、总值 8。两个原始分数可以离开工作区。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="running-mass-2" title="2 / 4　新的最高分到了"><img src="assets/papers/running-mass-2.svg" width="460" height="386" alt="右片最高分为 ln 4。把左片的份数 2 和总值 8 同时除以 4，变成 ½ 和 2。两者的比值还是 4。" /></figure>
<p><strong>新的最高分到了</strong>右片最高分为 ln 4。把左片的份数 2 和总值 8 同时除以 4，变成 ½ 和 2。两者的比值还是 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="running-mass-3" title="3 / 4　加上右片"><img src="assets/papers/running-mass-3.svg" width="460" height="386" alt="在新刻度下，右片的权重是 1 和 ½，份数共 1½，总值是 10 加 2。并入旧账，份数变成 2，总值变成 14。" /></figure>
<p><strong>加上右片</strong>在新刻度下，右片的权重是 1 和 ½，份数共 1½，总值是 10 加 2。并入旧账，份数变成 2，总值变成 14。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="running-mass-4" title="4 / 4　收尾只做一次除法"><img src="assets/papers/running-mass-4.svg" width="460" height="386" alt="14 除以 2 得 7。上面份数条中蓝色占四分之一；下面总值条中蓝色只占 2/14。份额与取回的值不是一回事。" /></figure>
<p><strong>收尾只做一次除法</strong>14 除以 2 得 7。上面份数条中蓝色占四分之一；下面总值条中蓝色只占 2/14。份额与取回的值不是一回事。</p>
</div>
</div>
</form>

### 给公式做一次方向检查

新刻度由更大的数决定，旧项的指数应当变小。**若分母正确，只把旧分子的缩放写反，会得到多少？** 不用背伪代码，只要想一下：不带 dropout，四个值都在 2 到 10 之间，按概率加权还能跑到区间外吗？

<form class="rag-reel" id="move-peak" tabindex="-1" aria-labelledby="move-peak-title">
<div class="rag-toolbar">
<strong id="move-peak-title">乘四分之一，还是乘四？</strong>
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
<figure class="diagram" id="move-peak-full" title="同一个旧分子，走向两个结果"><img src="assets/papers/move-peak.svg" width="460" height="386" alt="两行都沿用正确的新分母 2。蓝色旧贡献本应缩小。若反而放大为 32，加上右边的 12，输出将超过四个值中最大的 10。" /></figure>
<p><strong>同一个旧分子，走向两个结果</strong>两行都沿用正确的新分母 2。蓝色旧贡献本应缩小。若反而放大为 32，加上右边的 12，输出将超过四个值中最大的 10。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="move-peak-1" title="1 / 4　从同一笔 8 出发"><img src="assets/papers/move-peak-1.svg" width="460" height="386" alt="上下两条蓝段一样长。新最大值比旧最大值多 ln 4，正确的乘数应不超过 1。" /></figure>
<p><strong>从同一笔 8 出发</strong>上下两条蓝段一样长。新最大值比旧最大值多 ln 4，正确的乘数应不超过 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="move-peak-2" title="2 / 4　只改缩放方向"><img src="assets/papers/move-peak-2.svg" width="460" height="386" alt="上面乘 ¼ 变成 2；下面取逆，乘 4 变成 32。盯住长条，不要被指数上的负号绕晕。" /></figure>
<p><strong>只改缩放方向</strong>上面乘 ¼ 变成 2；下面取逆，乘 4 变成 32。盯住长条，不要被指数上的负号绕晕。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="move-peak-3" title="3 / 4　给两条都添上右片的 12"><img src="assets/papers/move-peak-3.svg" width="460" height="386" alt="右边这 12 已经是新单位。上面得到 14，下面却到 44。它们都还没有除分母。" /></figure>
<p><strong>给两条都添上右片的 12</strong>右边这 12 已经是新单位。上面得到 14，下面却到 44。它们都还没有除分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="move-peak-4" title="4 / 4　放回同一条数轴"><img src="assets/papers/move-peak-4.svg" width="460" height="386" alt="除以 2，上面落在 7，下面到 22。红点已经冲出 2 到 10 的合法区间。" /></figure>
<p><strong>放回同一条数轴</strong>除以 2，上面落在 7，下面到 22。红点已经冲出 2 到 10 的合法区间。</p>
</div>
</div>
</form>

这正是读 FA2 固定 v1 第 6 页时值得停下来的地方。两块推导和 Algorithm 1 第 10 步中，旧总值前的指数对角阵外面多印了逆号。按定义应当直接乘旧刻度到新刻度的换算因子。这个反例只检验印刷公式，不能据此断言作者实现写错了。

<details>
<summary>每一个更新项从哪里来？如果新片的最大值反而小呢？</summary>

固定查询行，已见键集合为 $J$，新块为 $B$。省掉行下标，$s_j$ 是缩放并遮罩后的分数。已有至少一个有限分数时：

$$
m=\max_{j\in J}s_j,\quad \ell=\sum_{j\in J}e^{s_j-m},\quad U=\sum_{j\in J}e^{s_j-m}V_j.
$$

新最高分为 $m'=\max(m,\max_{j\in B}s_j)$。每个旧权重都满足 $e^{s_j-m'}=e^{s_j-m}e^{m-m'}$，因而整笔旧账乘一次 $\alpha=e^{m-m'}$ 就够了：

$$
\begin{aligned}
\ell'&=\alpha\ell+\sum_{j\in B}e^{s_j-m'},\\
U'&=\alpha U+\sum_{j\in B}e^{s_j-m'}V_j,\\
O'&=U'/\ell'.
\end{aligned}
$$

只有 $U$ 是向量，$m,\ell$ 是标量。有限实数下 $0<\alpha\le1$。倒过来先读右片，已有 $m=\log4,\ell=1.5,U=12$，左片的最高分只有 0，旧账乘 1。新来的左片按共同刻度给出 0.5 和 2，结果仍是 14 除以 2。若新块先减自己的局部最大值，就也要把新块从它自己的刻度换回来。

空状态概念上是 $(-\infty,0,0)$。还没读到有限键时，不能直接执行两个负无穷相减。应跳过全无效块，或用等价的空状态规则。整行都没有有效键如何输出，得由接口定义。初等推导与更多边界见[数学专题](#/c/stanford-cs336-2026/lec/ext05?v=notes)。

</details>

## 4. 第二篇为什么推迟除法，却不能推迟换尺？

FA1 Algorithm 1 每轮留下一份**已经归一化的输出** O。下一轮还想加，就得先知道这份平均是几份换来的。FA2 §3.1.1 则让 U 直接留在片上，最后才去除。这两种方法都能算出 7。

<form class="rag-reel" id="late-scale" tabindex="-1" aria-labelledby="late-scale-title">
<div class="rag-toolbar">
<strong id="late-scale-title">第一代保存平均，第二代保存总数</strong>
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
<figure class="diagram" id="late-scale-full" title="比较两条路的除号"><img src="assets/papers/late-scale.svg" width="460" height="386" alt="上路第一轮就把 8 除以 2，下路让 8 原样留下。第二轮两条路都要把旧贡献换成 2，不能推迟这一步。" /></figure>
<p><strong>比较两条路的除号</strong>上路第一轮就把 8 除以 2，下路让 8 原样留下。第二轮两条路都要把旧贡献换成 2，不能推迟这一步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="late-scale-1" title="1 / 4　第一轮各自保存"><img src="assets/papers/late-scale-1.svg" width="460" height="386" alt="上面保存平均 4 和份数 2；下面保存总值 8 和份数 2。共同的最高分是 0。" /></figure>
<p><strong>第一轮各自保存</strong>上面保存平均 4 和份数 2；下面保存总值 8 和份数 2。共同的最高分是 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="late-scale-2" title="2 / 4　把上路均值还原成总值"><img src="assets/papers/late-scale-2.svg" width="460" height="386" alt="上路用 4 乘回旧份数 2。下路已经有 8，不再需要这次还原。" /></figure>
<p><strong>把上路均值还原成总值</strong>上路用 4 乘回旧份数 2。下路已经有 8，不再需要这次还原。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="late-scale-3" title="3 / 4　一起换尺，一起合并"><img src="assets/papers/late-scale-3.svg" width="460" height="386" alt="两路旧总值都乘 ¼ 得到 2，再合入右片的 12。新分母同样为 2。" /></figure>
<p><strong>一起换尺，一起合并</strong>两路旧总值都乘 ¼ 得到 2，再合入右片的 12。新分母同样为 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="late-scale-4" title="4 / 4　一行到此才结束"><img src="assets/papers/late-scale-4.svg" width="460" height="386" alt="两路最后都是 7。第一代保留 m、ℓ；第二代给反向留一个 L = ln 8。推迟的是按分母归一化，不是按最大值修正。" /></figure>
<p><strong>一行到此才结束</strong>两路最后都是 7。第一代保留 m、ℓ；第二代给反向留一个 L = ln 8。推迟的是按分母归一化，不是按最大值修正。</p>
</div>
</div>
</form>

这样做省下的不一定是很多 FLOPs，却可能是较贵的工作。FA2 引用 A100 理论峰值：低精度矩阵乘每秒 312 万亿次，普通 FP32 运算约 19.5 万亿次，吞吐相差 16 倍。不能把它读成每条除法、指数或标量指令的实测延迟刚好是另一条的 16 倍。

<details>
<summary>已经除过的旧 O 到底乘什么？L 又是什么？</summary>

旧的 $O=U/\ell$。合并时，它对新输出的贡献为 $\alpha\ell O/\ell'$，所以旧平均的系数是 $\alpha\ell/\ell'$。新块的分子也要除以同一个 $\ell'$。FA2 固定版 pp.4–5 对两块的展开有漏掉公共分母、旧项逆号和缺失尺度修正的问题；直接由 $U=\ell O$ 可以逐项还原。所谓 un-scaled 是还没除以分母，不是放弃换尺。

最后保存 $L=m+\log\ell=\log\sum_j e^{s_j}$。这里 $\log4+\log2=\log8$。因而反向不必分别读取每行的 $m$ 与 $\ell$。这是每行两个统计数变一个，不是说训练只需保存一个标量，其他输入和输出都可释放。

</details>

## 5. 哪些能跳过，哪些只是不让它参与取值？

### 因果遮罩：在归一化之前取消资格

改看六个位置，每两个位置组成一片。行是当前提问者，列是可以回看的键。位置从 0 开始，能看自己和过去。先猜：行 2、3 对列 4、5，要不要做四次比较再盖住？

<form class="rag-reel" id="causal-tiles" tabindex="-1" aria-labelledby="causal-tiles-title">
<div class="rag-toolbar">
<strong id="causal-tiles-title">沿着对角线分三类片</strong>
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
<figure class="diagram" id="causal-tiles-full" title="整片都是叉，就不必先算分数"><img src="assets/papers/causal-tiles.svg" width="460" height="386" alt="六行六列，粗线每两格分片。蓝色是整片允许，绿色是边界片内允许的格子，灰色是不允许的未来位置。" /></figure>
<p><strong>整片都是叉，就不必先算分数</strong>六行六列，粗线每两格分片。蓝色是整片允许，绿色是边界片内允许的格子，灰色是不允许的未来位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="causal-tiles-1" title="1 / 4　先看中间这两行"><img src="assets/papers/causal-tiles-1.svg" width="460" height="386" alt="行 2 和 3 对着六个键。三块里，一块全在过去，一块跨边界，还有一块全是未来。" /></figure>
<p><strong>先看中间这两行</strong>行 2 和 3 对着六个键。三块里，一块全在过去，一块跨边界，还有一块全是未来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="causal-tiles-2" title="2 / 4　最右一片整个跳过"><img src="assets/papers/causal-tiles-2.svg" width="460" height="386" alt="键 4、5 比两行都晚，四格全不参与。最左的键 0、1 对两行都合法，可以整块算。" /></figure>
<p><strong>最右一片整个跳过</strong>键 4、5 比两行都晚，四格全不参与。最左的键 0、1 对两行都合法，可以整块算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="causal-tiles-3" title="3 / 4　中间一片逐格判"><img src="assets/papers/causal-tiles-3.svg" width="460" height="386" alt="行 2 能看 2，不能看 3；行 3 两个都能看。四格保留三格。两行一共能用七个位置对。" /></figure>
<p><strong>中间一片逐格判</strong>行 2 能看 2，不能看 3；行 3 两个都能看。四格保留三格。两行一共能用七个位置对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="causal-tiles-4" title="4 / 4　推至整张表"><img src="assets/papers/causal-tiles-4.svg" width="460" height="386" alt="下方三片各有四格，三片对角各留三格。共 12 加 9，等于 21 个合法位置对。" /></figure>
<p><strong>推至整张表</strong>下方三片各有四格，三片对角各留三格。共 12 加 9，等于 21 个合法位置对。</p>
</div>
</div>
</form>

因此按「键列号不大于查询行号」判断。FA2 v1 p.6 因果说明第 2 点把免遮罩块的方向写反了。对于任意矩形块，最小键号大于最大查询号就**全跳过**；最大键号不大于最小查询号才**全放行**。其余逐格检查。方块对齐时每个行块只有一个边界块；非方块或错位时未必如此。比如行 2–4 会同时切过列 2–3 与 4–5 两块的边界。

### Dropout：已经分完的份额不再重分

回到四键。训练中随机丢弃概率设为一半。假定这次碰巧只保留位置 0、2，存活者乘 2。注意，下面改的是分给 V 的权重，不是计算分母的资格。

<form class="rag-reel" id="drop-mask" tabindex="-1" aria-labelledby="drop-mask-title">
<div class="rag-toolbar">
<strong id="drop-mask-title">拿掉两项之后，分母还剩几份？</strong>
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
<figure class="diagram" id="drop-mask-full" title="分母仍用最初八份"><img src="assets/papers/drop-mask.svg" width="460" height="386" alt="上面是分母的八格，下面是送给 V 的十格。下排不需要再排成和为 1 的概率分布。两条带都用一格一份的刻度。" /></figure>
<p><strong>分母仍用最初八份</strong>上面是分母的八格，下面是送给 V 的十格。下排不需要再排成和为 1 的概率分布。两条带都用一格一份的刻度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="drop-mask-1" title="1 / 4　先把八份分好"><img src="assets/papers/drop-mask-1.svg" width="460" height="386" alt="四个位置原来分别拿到 1、1、4、2 份，分母记为 8。" /></figure>
<p><strong>先把八份分好</strong>四个位置原来分别拿到 1、1、4、2 份，分母记为 8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="drop-mask-2" title="2 / 4　只留下第 0、2 项"><img src="assets/papers/drop-mask-2.svg" width="460" height="386" alt="拿掉位置 1 和 3，留下 1 份和 4 份。上方分母并没有跟着少掉三份。" /></figure>
<p><strong>只留下第 0、2 项</strong>拿掉位置 1 和 3，留下 1 份和 4 份。上方分母并没有跟着少掉三份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="drop-mask-3" title="3 / 4　幸存的各自翻倍"><img src="assets/papers/drop-mask-3.svg" width="460" height="386" alt="留下两份 2、八份 10，分子是 4 加 80。除以原分母 8，得到 10.5。" /></figure>
<p><strong>幸存的各自翻倍</strong>留下两份 2、八份 10，分子是 4 加 80。除以原分母 8，得到 10.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="drop-mask-4" title="4 / 4　若按十份重分，就改了目标"><img src="assets/papers/drop-mask-4.svg" width="460" height="386" alt="把下排的 10 当成分母会算出 8.4。这里 10.5 可以超过最大值 10，因为随机缩放后不再是普通凸组合。" /></figure>
<p><strong>若按十份重分，就改了目标</strong>把下排的 10 当成分母会算出 8.4。这里 10.5 可以超过最大值 10，因为随机缩放后不再是普通凸组合。</p>
</div>
</div>
</form>

FA1 B.3 把同样的随机因子作用到**未归一化**权重上，再去乘 V，也能得到这个结果，因为分子是线性的。分母不能跟着改。反向必须对同一位置重现同一个随机选择，B.4 为此保存随机数发生器状态，不能临时再抽一次。

## 6. 不保存概率表，反向从哪里取数？

恢复原来不丢弃的四个位置。假如最终损失对这个输出的梯度是 **8**，意思是输出微增一点时，损失在局部大约变它的八倍。先问一个比较直观的问题：把第 2 项的值 10 往上推一点，损失会对它有多敏感？

<form class="rag-reel" id="rebuild-p" tabindex="-1" aria-labelledby="rebuild-p-title">
<div class="rag-toolbar">
<strong id="rebuild-p-title">只有一行的 L，也能重新找回每一份</strong>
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
<figure class="diagram" id="rebuild-p-full" title="从分数和 L 恢复，按片取用"><img src="assets/papers/rebuild-p.svg" width="460" height="386" alt="前向交给下一阶段的是输出 7 和 L = ln 8。反向以原来的 Q、K 重做当前小片打分，不必从远处读一整张概率表。" /></figure>
<p><strong>从分数和 L 恢复，按片取用</strong>前向交给下一阶段的是输出 7 和 L = ln 8。反向以原来的 Q、K 重做当前小片打分，不必从远处读一整张概率表。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rebuild-p-1" title="1 / 4　先取左片的两个分数"><img src="assets/papers/rebuild-p-1.svg" width="460" height="386" alt="两项都是 0，分别减去 ln 8 再取指数，得到 ⅛、⅛。不是在左片里各分一半。" /></figure>
<p><strong>先取左片的两个分数</strong>两项都是 0，分别减去 ln 8 再取指数，得到 ⅛、⅛。不是在左片里各分一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rebuild-p-2" title="2 / 4　这两份直接给值梯度"><img src="assets/papers/rebuild-p-2.svg" width="460" height="386" alt="各乘上游的 8，得到 1、1。左片的概率用完就能放下，留下需要写回的梯度。" /></figure>
<p><strong>这两份直接给值梯度</strong>各乘上游的 8，得到 1、1。左片的概率用完就能放下，留下需要写回的梯度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rebuild-p-3" title="3 / 4　右片再用同一个 L"><img src="assets/papers/rebuild-p-3.svg" width="460" height="386" alt="ln 4 和 ln 2 分别减去 ln 8 再取指数，变成 ½、¼。没有重新做一遍局部 softmax。" /></figure>
<p><strong>右片再用同一个 L</strong>ln 4 和 ln 2 分别减去 ln 8 再取指数，变成 ½、¼。没有重新做一遍局部 softmax。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rebuild-p-4" title="4 / 4　补齐四个值的梯度"><img src="assets/papers/rebuild-p-4.svg" width="460" height="386" alt="右片各乘 8 得 4、2。四个值梯度是 1、1、4、2；编号为 2 的键分走一半，答案就是 4。" /></figure>
<p><strong>补齐四个值的梯度</strong>右片各乘 8 得 4、2。四个值梯度是 1、1、4、2；编号为 2 的键分走一半，答案就是 4。</p>
</div>
</div>
</form>

注意这只是**一个查询行的贡献**。其他行也会读同样的 V，还要把它们的贡献加进来。前向多留下每行一个 L，反向多重算一次局部打分，这就是拿算术换搬运。并非重算永远比保存便宜。

### 改一个分数，会挤掉别人多少份额？

给一个位置提高分数，归一化会让它从别人手里挪走份额。它带回的值比现有平均 7 高，提高它的分数就会把输出拉高；比 7 低则相反。**先判断四个梯度各自的正负，再往下算。**

<form class="rag-reel" id="gradient-row" tabindex="-1" aria-labelledby="gradient-row-title">
<div class="rag-toolbar">
<strong id="gradient-row-title">用短短一个数，省掉整行的再次归约</strong>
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
<figure class="diagram" id="gradient-row-full" title="比较每项的值与均值 7"><img src="assets/papers/gradient-row.svg" width="460" height="386" alt="四列一直对应位置 0、1、2、3。只有第三列的值 10 大于 7，最后只有它的分数梯度为正。" /></figure>
<p><strong>比较每项的值与均值 7</strong>四列一直对应位置 0、1、2、3。只有第三列的值 10 大于 7，最后只有它的分数梯度为正。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gradient-row-1" title="1 / 4　若直接改概率"><img src="assets/papers/gradient-row-1.svg" width="460" height="386" alt="各项的值乘上游梯度 8，得到 16、48、80、32。这还没算分数变化引起的相互挤占。" /></figure>
<p><strong>若直接改概率</strong>各项的值乘上游梯度 8，得到 16、48、80、32。这还没算分数变化引起的相互挤占。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gradient-row-2" title="2 / 4　求大家共用的基准"><img src="assets/papers/gradient-row-2.svg" width="460" height="386" alt="用份额加权，这四个数贡献 2、6、40、8，合计 56。也可以直接拿已经保存的 7 乘 8，得到同一个 D。" /></figure>
<p><strong>求大家共用的基准</strong>用份额加权，这四个数贡献 2、6、40、8，合计 56。也可以直接拿已经保存的 7 乘 8，得到同一个 D。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gradient-row-3" title="3 / 4　先减去 56"><img src="assets/papers/gradient-row-3.svg" width="460" height="386" alt="四路相对变化为 −40、−8、24、−24。先比较方向，别把分数梯度和刚才的值梯度混在一起。" /></figure>
<p><strong>先减去 56</strong>四路相对变化为 −40、−8、24、−24。先比较方向，别把分数梯度和刚才的值梯度混在一起。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gradient-row-4" title="4 / 4　再各乘自己的概率"><img src="assets/papers/gradient-row-4.svg" width="460" height="386" alt="得到 −5、−1、12、−6。正的 12 恰好抵消其余三项；给所有分数同加一个数不改变输出。" /></figure>
<p><strong>再各乘自己的概率</strong>得到 −5、−1、12、−6。正的 12 恰好抵消其余三项；给所有分数同加一个数不改变输出。</p>
</div>
</div>
</form>

于是 FA1 B.4 和 FA2 §3.1.2 都能绕过一次对整行概率及其梯度的归约。算那个 56 的短路只要已知输出和上游梯度。若每个值有 $d$ 个分量，就是对两个长 $d$ 的向量点乘，而不必再扫 $N$ 个键。

<details>
<summary>从 P 到 Q、K、V 的完整依赖，转置和缩放放在哪里？</summary>

记 $G=\partial\mathcal L/\partial O$，下文 $dX$ 表示损失对 $X$ 的梯度。先不带 dropout，有

$$
\begin{aligned}
P_{ij}&=e^{S_{ij}-L_i}, & dV&=P^\top G,\\
dP&=GV^\top, & D_i&=\sum_j P_{ij}dP_{ij}=G_i\cdot O_i,\\
dS_{ij}&=P_{ij}(dP_{ij}-D_i).
\end{aligned}
$$

等式的关键是把和式换个次序：$\sum_jP_{ij}(G_i\cdot V_j)=G_i\cdot\sum_jP_{ij}V_j$。对已经缩放的分数求完梯度，再沿两条输入边把缩放乘回来：

$$
dQ=\tau\,dS K,\qquad dK=\tau\,(dS)^\top Q.
$$

四键例只看查询 1 这一行的反传，$d=1$、$\tau=1$，所以对四个键的贡献也是 $(-5,-1,12,-6)$，对查询的贡献是 $12\log4-6\log2=18\log2$。按形状检查，$(dS)^\top$ 是 $N\times N$，右乘 $N\times d$ 的 Q 才得到键梯度。FA2 v1 p.3 的式子把顺序印成 $Q(dS)^\top$；p.7 Algorithm 2 第 4 步把 $D$ 写成 $d$ 维，按每行一个数应为 $N$ 维。第 16 步的键梯度次序与这里一致。

有 dropout 时令 $Z$ 的项为 0 或 $1/(1-p)$。$O=(P\odot Z)V$，故 $dV=(P\odot Z)^\top G$，$dP=(GV^\top)\odot Z$；仍有 $D_i=G_i\cdot O_i$。按上一节的随机选择，$D=8\times10.5=84$，不是原来的 56。重算也须恢复相同的缩放、输入和遮罩。

</details>

### 谁能独占一个写地址？

<form class="rag-reel" id="paper-attention-ownership" tabindex="-1" aria-labelledby="paper-attention-ownership-title">
<div class="rag-toolbar">
<strong id="paper-attention-ownership-title">前向按行，后向按列，争用出在哪里？</strong>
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
<figure class="diagram" id="paper-attention-ownership-full" title="把同一张表横切或竖切"><img src="assets/paper-attention-ownership.svg" width="460" height="386" alt="左边按查询行分工，各自产生输出。右边按键列分工，各自有键和值的梯度，却都能碰到同一行的查询梯度。" /></figure>
<p><strong>把同一张表横切或竖切</strong>左边按查询行分工，各自产生输出。右边按键列分工，各自有键和值的梯度，却都能碰到同一行的查询梯度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paper-attention-ownership-1" title="1 / 4　前向，各写自己的输出"><img src="assets/papers/paper-attention-ownership-1.svg" width="460" height="386" alt="上下两组都读左右两片键值。读同一份不会互相覆盖，输出的行地址也分开。" /></figure>
<p><strong>前向，各写自己的输出</strong>上下两组都读左右两片键值。读同一份不会互相覆盖，输出的行地址也分开。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paper-attention-ownership-2" title="2 / 4　后向，换成左右认领"><img src="assets/papers/paper-attention-ownership-2.svg" width="460" height="386" alt="每组对自己的键列扫完所有查询，所以本组负责的 dK、dV 可以单独写出。但每一行 dQ 都有两份贡献。" /></figure>
<p><strong>后向，换成左右认领</strong>每组对自己的键列扫完所有查询，所以本组负责的 dK、dV 可以单独写出。但每一行 dQ 都有两份贡献。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paper-attention-ownership-3" title="3 / 4　两个普通写会丢掉一份"><img src="assets/papers/paper-attention-ownership-3.svg" width="460" height="386" alt="另取一个梯度格演示。若两组都先读到旧值 0，各自加 3、5，后写的 5 盖掉了先写的 3。正确结果应是 8。" /></figure>
<p><strong>两个普通写会丢掉一份</strong>另取一个梯度格演示。若两组都先读到旧值 0，各自加 3、5，后写的 5 盖掉了先写的 3。正确结果应是 8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paper-attention-ownership-4" title="4 / 4　让两笔加法都算进去"><img src="assets/papers/paper-attention-ownership-4.svg" width="460" height="386" alt="论文用原子加协调同一地址的更新。图取一种可能的先后，先加 3 再加 5，最终是 8，不是 5。" /></figure>
<p><strong>让两笔加法都算进去</strong>论文用原子加协调同一地址的更新。图取一种可能的先后，先加 3 再加 5，最终是 8，不是 5。</p>
</div>
</div>
</form>

这里的 3 和 5 只为演示两个写者，不是上一行四键的梯度。FA2 §3.2 给每个键列块安排线程块，并用原子加更新共享的 $dQ$。若多头或分组查询共用一套 K/V，还要跨相应查询头归并 $dK,dV$；不能把单头内的独占结论搬过去。

**别混入作业的另一个版本。** 固定 2026 A2 要求的后向使用 PyTorch 和 `torch.compile`；§4.2.3 的 Triton 后向是选做，分别为 $dQ$ 与 $dK,dV$ 重建 P，用重复计算换掉跨块原子累加。这里讲的是论文的划分，作业边界见 [A2 指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。

## 7. 一块数据留在近处时，谁得来回跑？

把输入分成上、下两片查询和左、右两片键值。四个交叉位置都要算。先猜：把键值留在近处和把查询留在近处，会让显存上的哪一条路变忙？

<form class="rag-reel" id="kv-outer" tabindex="-1" aria-labelledby="kv-outer-title">
<div class="rag-toolbar">
<strong id="kv-outer-title">FA1：先固定一片 K/V，扫过所有 Q</strong>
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
<figure class="diagram" id="kv-outer-full" title="沿列走，行状态要搬出去"><img src="assets/papers/kv-outer.svg" width="460" height="386" alt="左侧四格是查询片与键片的相遇位置。右侧上边是 HBM，下边是工作区。每处理一个交叉格，都要把该行的 O、m、ℓ 送回去。" /></figure>
<p><strong>沿列走，行状态要搬出去</strong>左侧四格是查询片与键片的相遇位置。右侧上边是 HBM，下边是工作区。每处理一个交叉格，都要把该行的 O、m、ℓ 送回去。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-outer-1" title="1 / 4　把左片留住，先读上行"><img src="assets/papers/kv-outer-1.svg" width="460" height="386" alt="载入左片键值，再拿上片查询和它的初始状态。处理左上角，将上行部分结果送回显存。" /></figure>
<p><strong>把左片留住，先读上行</strong>载入左片键值，再拿上片查询和它的初始状态。处理左上角，将上行部分结果送回显存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-outer-2" title="2 / 4　左片不动，换下行"><img src="assets/papers/kv-outer-2.svg" width="460" height="386" alt="同一片键值服务下片查询。左列两格算完，两行都各有一份暂时的输出。" /></figure>
<p><strong>左片不动，换下行</strong>同一片键值服务下片查询。左列两格算完，两行都各有一份暂时的输出。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-outer-3" title="3 / 4　换到右片，重访上行"><img src="assets/papers/kv-outer-3.svg" width="460" height="386" alt="重新取上片查询和上一次存下的行状态，合入右片贡献。上行完成，可以写最终结果。" /></figure>
<p><strong>换到右片，重访上行</strong>重新取上片查询和上一次存下的行状态，合入右片贡献。上行完成，可以写最终结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-outer-4" title="4 / 4　右片继续服务下行"><img src="assets/papers/kv-outer-4.svg" width="460" height="386" alt="下片查询也要重新取来合并。两个键值片各加载一次，两片查询却各访问两次。" /></figure>
<p><strong>右片继续服务下行</strong>下片查询也要重新取来合并。两个键值片各加载一次，两片查询却各访问两次。</p>
</div>
</div>
</form>

<form class="rag-reel" id="q-outer" tabindex="-1" aria-labelledby="q-outer-title">
<div class="rag-toolbar">
<strong id="q-outer-title">FA2：先固定一片 Q，扫过所有 K/V</strong>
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
<figure class="diagram" id="q-outer-full" title="沿行走，留下未除的总值"><img src="assets/papers/q-outer.svg" width="460" height="386" alt="格子的位置完全没变。行状态随本行留在片上，不必每碰一片键就写出。代价是下一行还要访问相同的键值片。" /></figure>
<p><strong>沿行走，留下未除的总值</strong>格子的位置完全没变。行状态随本行留在片上，不必每碰一片键就写出。代价是下一行还要访问相同的键值片。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="q-outer-1" title="1 / 4　上行与左片相遇"><img src="assets/papers/q-outer-1.svg" width="460" height="386" alt="取上片查询，建立本地状态，读左片键值。算完先不写回，等待下一片。" /></figure>
<p><strong>上行与左片相遇</strong>取上片查询，建立本地状态，读左片键值。算完先不写回，等待下一片。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="q-outer-2" title="2 / 4　同一行接着读右片"><img src="assets/papers/q-outer-2.svg" width="460" height="386" alt="上行已见全部键，可以做最终除法并写出 O、L。上行不需要下行的任何中间结果。" /></figure>
<p><strong>同一行接着读右片</strong>上行已见全部键，可以做最终除法并写出 O、L。上行不需要下行的任何中间结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="q-outer-3" title="3 / 4　换到下行，重新取左片"><img src="assets/papers/q-outer-3.svg" width="460" height="386" alt="载入下片查询，另起一份行状态。又要读左片键值；图中按逻辑请求计，不断言一定错过缓存。" /></figure>
<p><strong>换到下行，重新取左片</strong>载入下片查询，另起一份行状态。又要读左片键值；图中按逻辑请求计，不断言一定错过缓存。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="q-outer-4" title="4 / 4　下行也只在结束时写"><img src="assets/papers/q-outer-4.svg" width="460" height="386" alt="右片再次来到近处，下行完成。两片查询各取一次，两片键值各用两次，最终写两组 O、L。" /></figure>
<p><strong>下行也只在结束时写</strong>右片再次来到近处，下行完成。两片查询各取一次，两片键值各用两次，最终写两组 O、L。</p>
</div>
</div>
</form>

第一张图读 FA1 §3.1 Algorithm 1；第二张读 FA2 §3.1.1 Algorithm 1。图按顺序演示是为方便数数，第二张的两行实际上可以并行。FA2 §3.2 还特别把交换循环顺序和沿序列并行的早期 Triton 实现归功于 Phil Tillet。

<details>
<summary>沿图点数：两行块、两列块时，一共跨界多少项？</summary>

这是刻意缩小的遍历演示，任选每片 2 个位置，$N=4,d=1$。不把这个片宽当作定理给的最优选块。假设按伪代码逐次搬，所有数据同宽，不算缓存、重复加载消除和全局初始化。

- FA1：K、V 一共读 8 项。四个交叉格各读 Q、O、$m,\ell$ 各 2 项，写 O、$m,\ell$ 各 2 项，共 $8+4(8+6)=64$ 项。若连最初的 O、$m,\ell$ 置初值也逐项写进 HBM，另加 12 项。
- FA2：两片 Q 合计 4 项，两遍 K、V 共 16 项，写最终 O 和 L 各 4 项，共 $4+16+8=28$ 项。
- 最初的标准办法若 Q、K、V 各读一次，O 写一次，输入输出 16 项，加上 S、P 的两进两出 64 项，合计 80 项。前面图里的 64 只指中间表，恰好与这里 FA1 不计初始化的总量相同，组成完全不同。

这几笔账便于追踪先后，不是三种真实内核的流量比，更不能用它承诺同样倍数的加速。

</details>

## 8. IO 定理有没有说长度翻倍，搬运只翻倍？

把显存和片上之间的输入输出叫 IO。FA1 Theorem 2 的关键是：每放进一片 K/V，就要把所有 Q 再过一遍。片上容量 $M$ 越大，一次装的键越多，遍数就越少。**但固定同一块硬件，只把序列拉长，会同时增加每遍的长度和要走的遍数。**

<form class="rag-reel" id="io-scale" tabindex="-1" aria-labelledby="io-scale-title">
<div class="rag-toolbar">
<strong id="io-scale-title">数一数 Q 这条路上经过多少个元素</strong>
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
<figure class="diagram" id="io-scale-full" title="先只数一种流量"><img src="assets/papers/io-scale.svg" width="460" height="386" alt="长条长度代表读 Q 的总项数。头宽一直是 8，M 按标量位置计，蓝段一段是一遍。加长输入和加大片上容量不是同一件事。" /></figure>
<p><strong>先只数一种流量</strong>长条长度代表读 Q 的总项数。头宽一直是 8，M 按标量位置计，蓝段一段是一遍。加长输入和加大片上容量不是同一件事。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="io-scale-1" title="1 / 3　128 个位置"><img src="assets/papers/io-scale-1.svg" width="460" height="386" alt="M = 256，每片装 8 个键，共 16 片。每遍 Q 有 1,024 项，16 遍合计 16,384 项。" /></figure>
<p><strong>128 个位置</strong>M = 256，每片装 8 个键，共 16 片。每遍 Q 有 1,024 项，16 遍合计 16,384 项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="io-scale-2" title="2 / 3　长度改成 256"><img src="assets/papers/io-scale-2.svg" width="460" height="386" alt="不加容量，键片仍宽 8，要走 32 遍。每遍 Q 也翻倍到 2,048 项。总量变成 65,536，正好四倍。" /></figure>
<p><strong>长度改成 256</strong>不加容量，键片仍宽 8，要走 32 遍。每遍 Q 也翻倍到 2,048 项。总量变成 65,536，正好四倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="io-scale-3" title="3 / 3　现在才把 M 也加倍"><img src="assets/papers/io-scale-3.svg" width="460" height="386" alt="M = 512，键片可容 16 个位置。还是 256 个位置，只要 16 遍，读 Q 降到 32,768 项，不是 2,048 项。" /></figure>
<p><strong>现在才把 M 也加倍</strong>M = 512，键片可容 16 个位置。还是 256 个位置，只要 16 遍，读 Q 降到 32,768 项，不是 2,048 项。</p>
</div>
</div>
</form>

<details>
<summary>从遍数推到定理，为什么不能直接用 KB 除？</summary>

作者的两层模型限定 $d\le M\le Nd$。$M$ 表示快速存储能容纳的**标量数**，不是直接拿硬件标称的 KB 数。以同宽标量举例，16 KiB 能放 8,192 个两字节数，却仅能放 4,096 个四字节数；混合精度、并存状态还要逐块算。

FA1 Algorithm 1 取 $B_c=\lceil M/(4d)\rceil$，$B_r=\min(B_c,d)$。键片数 $T_c=\lceil N/B_c\rceil=\Theta(Nd/M)$。每一遍主项为 $\Theta(Nd)$，故对论文指定算法有

$$
\begin{aligned}
\operatorname{IO}_{\rm standard}&=\Theta(Nd+N^2),\\
\operatorname{IO}_{\rm FA1}&=\Theta(NdT_c)=\Theta(N^2d^2/M).
\end{aligned}
$$

Theorem 5 对后向得到相同阶：K、V 各读一次，$dK,dV$ 各写一次，但 Q、O、上游梯度要多次访问，$dQ$ 也反复读写。常数与前向不同。上图只显式数 Q 的一项，不是所有访问。

当 $N\gg d$ 且 $M\gg d^2$，对比标准物化的平方项很有利。固定 $M,d$ 只增 $N$，这个表达式对 $N$ **仍然二次**。原文提到次二次的措辞和 A2 关于避免平方表的直观说明，不能外推为固定资源时所有累计 IO 都严格次二次。定理也不是实机所有缓存、寄存器和矩阵乘路径的逐笔模型。

</details>

### 下界里最容易漏的是「所有」

Proposition 3 排除这样一个精确算法：它能在 **所有** $M\in[d,Nd]$ 上都把 HBM 访问降到 $o(N^2d^2/M)$。把容量旋钮推到 $M$ 与 $Nd$ 同阶，右边要求的就是比 $Nd$ 还低一个渐近量级；可光是输入输出就过不了这道门。找到这个区间就足以否定「处处都更好」。

这不是逐个固定容量都证明了最强下界。作者在附录 C 的证明和正文讨论把更细的参数化下界另列为问题。也不是说常数、真实延迟和线程分工已无改进余地。第二篇就在改后几项。

### 多算一点，确实少等了吗？

<form class="rag-reel" id="measured-io" tabindex="-1" aria-labelledby="measured-io-title">
<div class="rag-toolbar">
<strong id="measured-io-title">FA1 图 2 左栏：同一个 A100 实验</strong>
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
<figure class="diagram" id="measured-io-full" title="三个量各自看比值"><img src="assets/papers/measured-io.svg" width="460" height="386" alt="每行按标准实现等于 1 对齐，不跨行混比单位。上面算得更多，中间搬得更少，下面耗时才是最后的结果。" /></figure>
<p><strong>三个量各自看比值</strong>每行按标准实现等于 1 对齐，不跨行混比单位。上面算得更多，中间搬得更少，下面耗时才是最后的结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="measured-io-1" title="1 / 3　先看运算"><img src="assets/papers/measured-io-1.svg" width="460" height="386" alt="前向加后向从 66.6 增到 75.2 GFLOPs。重算没有白送，工作量约多 13%。" /></figure>
<p><strong>先看运算</strong>前向加后向从 66.6 增到 75.2 GFLOPs。重算没有白送，工作量约多 13%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="measured-io-2" title="2 / 3　再看累计读写"><img src="assets/papers/measured-io-2.svg" width="460" height="386" alt="从 40.3 GB 降到 4.4 GB，只剩约 11%。这是累计传输，不是峰值显存占用。" /></figure>
<p><strong>再看累计读写</strong>从 40.3 GB 降到 4.4 GB，只剩约 11%。这是累计传输，不是峰值显存占用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="measured-io-3" title="3 / 3　最后看时间"><img src="assets/papers/measured-io-3.svg" width="460" height="386" alt="41.7 毫秒变成 7.3 毫秒，约快 5.71 倍。流量之比约 9.16，和时间之比并不相同。" /></figure>
<p><strong>最后看时间</strong>41.7 毫秒变成 7.3 毫秒，约快 5.71 倍。流量之比约 9.16，和时间之比并不相同。</p>
</div>
</div>
</form>

这是作者在 A100 上对 GPT-2 medium 注意力的前向加后向，长度 1,024、头宽 64、16 头、batch 64。图 2 中栏另测**前向**，块继续增大后，即使还能少搬，时间也渐渐不再同幅下降。算术、片上资源等会接手成为限制，太大的块甚至放不下。不能把「这组实验主要受 IO 限制」说成「注意力在任何形状下都受 IO 限制」。

## 9. 第二篇把工作拆了两次

### 线程块之间：一个头不必只派一个块

FA2 §3.2 描述的第一代实现主要沿 batch 和头并行。序列越长，常常越放不下大 batch。一个头里明明有很多工作，却可能只发了少量线程块。第二代把互相独立的查询行块也分出去。先看一个只有八个槽位的玩具机器。

<form class="rag-reel" id="query-grid" tabindex="-1" aria-labelledby="query-grid-title">
<div class="rag-toolbar">
<strong id="query-grid-title">两个头，八个可调度的位置</strong>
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
<figure class="diagram" id="query-grid-full" title="同一批工作，换谁领取"><img src="assets/papers/query-grid.svg" width="460" height="386" alt="每头八行，每两行一组。原来一头一块，后来每一组查询行都能独立派一块。颜色区分两头，不表示速度。" /></figure>
<p><strong>同一批工作，换谁领取</strong>每头八行，每两行一组。原来一头一块，后来每一组查询行都能独立派一块。颜色区分两头，不表示速度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="query-grid-1" title="1 / 3　只有两个领取者"><img src="assets/papers/query-grid-1.svg" width="460" height="386" alt="一条序列、两个头，两个块各自要走完四组行。机器有八个位置，六个还空着。" /></figure>
<p><strong>只有两个领取者</strong>一条序列、两个头，两个块各自要走完四组行。机器有八个位置，六个还空着。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="query-grid-2" title="2 / 3　沿查询行拆开"><img src="assets/papers/query-grid-2.svg" width="460" height="386" alt="每头切成四个行块，各自只有两行输出，不需要跟相邻行分摊分母。可派的工作从两个变成八个。" /></figure>
<p><strong>沿查询行拆开</strong>每头切成四个行块，各自只有两行输出，不需要跟相邻行分摊分母。可派的工作从两个变成八个。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="query-grid-3" title="3 / 3　八个位置都能领到任务"><img src="assets/papers/query-grid-3.svg" width="460" height="386" alt="若资源允许，八个块能同时开始。每一块仍要读需要的全部键值片，不能只读与自己同号的键片。" /></figure>
<p><strong>八个位置都能领到任务</strong>若资源允许，八个块能同时开始。每一块仍要读需要的全部键值片，不能只读与自己同号的键片。</p>
</div>
</div>
</form>

一般写成 $BH$ 变为 $BH\lceil N/B_r\rceil$ 个可调度块，$B$ 是批量，$H$ 是头数。工作块够不够多、每个 SM 能同时留多少 warp、留下的 warp 此刻能不能发指令，分别是三个问题。可用工作变多不等于时间必然等比减少。[对照笔记里的驻留上限。](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=resident-set)

### 同一线程块里：还需要把部分和交给隔壁吗？

再往里一层。一次只看两个 warp，论文图 3 画的是四个。用刚才的四个键，第一行查询不变，第二行查询取 0，因此第二行四项打分相同，取值结果是 $(2+6+10+4)/4=5.5$。先想想：两个 warp 分别拿两**列**，和分别拿一**行**，哪个需要把自己的结果交给别人？

<form class="rag-reel" id="warp-split" tabindex="-1" aria-labelledby="warp-split-title">
<div class="rag-toolbar">
<strong id="warp-split-title">分键列，还是分查询行？</strong>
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
<figure class="diagram" id="warp-split-full" title="相同四格，换一次切法"><img src="assets/papers/warp-split.svg" width="460" height="386" alt="左边沿键切，每行有两个人要合并；右边沿查询切，每人一次交出一整行。颜色代表两个 warp 的工作归属。" /></figure>
<p><strong>相同四格，换一次切法</strong>左边沿键切，每行有两个人要合并；右边沿查询切，每人一次交出一整行。颜色代表两个 warp 的工作归属。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="warp-split-1" title="1 / 4　沿键切，两个都碰两行"><img src="assets/papers/warp-split-1.svg" width="460" height="386" alt="第一组拿位置 0、1，第二组拿位置 2、3。两组都只完成了每一行的一部分。" /></figure>
<p><strong>沿键切，两个都碰两行</strong>第一组拿位置 0、1，第二组拿位置 2、3。两组都只完成了每一行的一部分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="warp-split-2" title="2 / 4　把部分结果送到一起"><img src="assets/papers/warp-split-2.svg" width="460" height="386" alt="只看第一行，左组交出总值 8、份数 2，右组交出 48、6。按共同刻度合并，才能得到 7。第二行也得合并。" /></figure>
<p><strong>把部分结果送到一起</strong>只看第一行，左组交出总值 8、份数 2，右组交出 48、6。按共同刻度合并，才能得到 7。第二行也得合并。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="warp-split-3" title="3 / 4　改成沿查询切"><img src="assets/papers/warp-split-3.svg" width="460" height="386" alt="第一组拿上行全部键，第二组拿下行全部键。两组都能用到 K/V，不再各握半份同一行的输出。" /></figure>
<p><strong>改成沿查询切</strong>第一组拿上行全部键，第二组拿下行全部键。两组都能用到 K/V，不再各握半份同一行的输出。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="warp-split-4" title="4 / 4　各自交出一行"><img src="assets/papers/warp-split-4.svg" width="460" height="386" alt="第一组算出 7，第二组算出 5.5。无需为了合并同一格的部分和再绕一次共享内存。" /></figure>
<p><strong>各自交出一行</strong>第一组算出 7，第二组算出 5.5。无需为了合并同一格的部分和再绕一次共享内存。</p>
</div>
</div>
</form>

第一种叫 split-K，原实现要写共享内存、同步、再合并。第二种叫 split-Q，省的是这个**跨 warp 的部分和合并**，不表示整个内核从不协同载入、从不碰共享内存、没有同步。后向依赖更复杂，论文也明确保留同步。上图用未换尺的份数展示合并的数学需要，不声称硬件传递的恰好是这两个标量。

块越大，某些片上读写可能越少，寄存器和共享内存需求却可能增大，直至溢出或根本无法启动。FA2 §3.3 当时在两个方向各试 64 或 128，按头宽、设备手调。不要当成 B200 或任意维度的最优配置。看 CUDA 块内依赖可回到[笔记的两个抢跑反例](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=tile-lifetime)。

## 10. 看到 230 和 225，能不能直接比较？

**不能。** 一个是注意力内核的报告吞吐，另一个是整模型训练按模型 FLOPs 计算的吞吐。还得先看同一张图沿横轴改变了什么。

<form class="rag-reel" id="token-budget" tabindex="-1" aria-labelledby="token-budget-title">
<div class="rag-toolbar">
<strong id="token-budget-title">总词元数不变，注意力工作量会不变吗？</strong>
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
<figure class="diagram" id="token-budget-full" title="同样 16,384 格，重新分成序列"><img src="assets/papers/token-budget.svg" width="460" height="386" alt="上面的等宽长条按批内序列切段，下面是稠密前向的相对运算量。头宽和头数固定。用 512 长度那组作一倍。" /></figure>
<p><strong>同样 16,384 格，重新分成序列</strong>上面的等宽长条按批内序列切段，下面是稠密前向的相对运算量。头宽和头数固定。用 512 长度那组作一倍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="token-budget-1" title="1 / 4　32 条，每条 512"><img src="assets/papers/token-budget-1.svg" width="460" height="386" alt="每个位置面对 512 个键。总词元 16,384，先把这批工作量记作 1。" /></figure>
<p><strong>32 条，每条 512</strong>每个位置面对 512 个键。总词元 16,384，先把这批工作量记作 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="token-budget-2" title="2 / 4　8 条，每条 2,048"><img src="assets/papers/token-budget-2.svg" width="460" height="386" alt="批量变成四分之一，但每个词面对的键变成四倍。整批注意力主项是原来的四倍。" /></figure>
<p><strong>8 条，每条 2,048</strong>批量变成四分之一，但每个词面对的键变成四倍。整批注意力主项是原来的四倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="token-budget-3" title="3 / 4　2 条，每条 8,192"><img src="assets/papers/token-budget-3.svg" width="460" height="386" alt="总词元不变，单个位置要看的键又翻四倍。稠密前向主项达到起点的 16 倍。" /></figure>
<p><strong>2 条，每条 8,192</strong>总词元不变，单个位置要看的键又翻四倍。稠密前向主项达到起点的 16 倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="token-budget-4" title="4 / 4　还要问是否因果"><img src="assets/papers/token-budget-4.svg" width="460" height="386" alt="同样是两条 8,192，按论文微基准口径把因果主项约减半，是起点稠密前向的八倍。不要把这条约定套到整模型那一栏。" /></figure>
<p><strong>还要问是否因果</strong>同样是两条 8,192，按论文微基准口径把因果主项约减半，是起点稠密前向的八倍。不要把这条约定套到整模型那一栏。</p>
</div>
</div>
</form>

FA2 §4.1 是单张 A100 80 GB SXM4，序列从 512 到 16k，总词元固定 16k，隐藏宽度 2,048，头宽 64 或 128，分别测有无因果遮罩。图 4、5、6 依次是前后向合计、前向、后向。图 7 已换成 H100；作者关于再利用新硬件指令的额外加速属于设想，不能算进已经得到的结果。

<details>
<summary>分母是时间，分子用的哪种 FLOPs？</summary>

对于注意力微基准，论文写的是每条序列的 $4N^2dH$。补上批量，整批为 $4BHN^2d$。固定 $BN$ 和 $Hd$ 时，整批主项与长度成正比，单条仍然是二次。微基准把因果主项约除以 2，后向按五次主要矩阵乘对前向两次，取前向的 2.5 倍，里面包括反向重算。

§4.2 的训练实验则是八张 A100 80 GB SXM、1.3B 和 2.7B 的 GPT 风格模型、2k 或 8k 上下文。每序列模型计算量按

$$
F_{\rm model}=6N\Psi+12n_{\rm layer}hN^2
$$

估算，$\Psi$ 是参数量，$n_{\rm layer}$ 是层数，$h$ 是模型隐藏宽度。为与文献口径一致，作者**没有**把第二项随因果遮罩减半。模型 FLOPs 利用率 MFU 以这套分子计，不是把硬件执行过的每一条指令相加。

</details>

<form class="rag-reel" id="speed-base" tabindex="-1" aria-labelledby="speed-base-title">
<div class="rag-toolbar">
<strong id="speed-base-title">同一个 225，换一个比较对象</strong>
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
<figure class="diagram" id="speed-base-full" title="固定在表 1 的同一行"><img src="assets/papers/speed-base.svg" width="460" height="386" alt="2.7B、8k，全是每张 A100 的模型吞吐。只换分母，得到两种加速比。它们回答的是两个不同的问题。" /></figure>
<p><strong>固定在表 1 的同一行</strong>2.7B、8k，全是每张 A100 的模型吞吐。只换分母，得到两种加速比。它们回答的是两个不同的问题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="speed-base-1" title="1 / 3　先看没有 FA 的基线"><img src="assets/papers/speed-base-1.svg" width="460" height="386" alt="同一条件下，基线每秒每卡约 80 万亿次，第二代为 225。225 除以 80 约为 2.81。" /></figure>
<p><strong>先看没有 FA 的基线</strong>同一条件下，基线每秒每卡约 80 万亿次，第二代为 225。225 除以 80 约为 2.81。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="speed-base-2" title="2 / 3　换成相对第一代"><img src="assets/papers/speed-base-2.svg" width="460" height="386" alt="第一代同一格为 175。改用这个分母，225 除以 175 约为 1.29，不能仍然说是 2.81 倍。" /></figure>
<p><strong>换成相对第一代</strong>第一代同一格为 175。改用这个分母，225 除以 175 约为 1.29，不能仍然说是 2.81 倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="speed-base-3" title="3 / 3　如果照原文的自比较"><img src="assets/papers/speed-base-3.svg" width="460" height="386" alt="把第二代同时放到分子和分母，只能得 1。这个算术检查揭示了第 11 页那处名字的笔误。" /></figure>
<p><strong>如果照原文的自比较</strong>把第二代同时放到分子和分母，只能得 1。这个算术检查揭示了第 11 页那处名字的笔误。</p>
</div>
</div>
</form>

**原文勘误。** 固定 v1 §4.2 p.11 印的是「compared to FlashAttention-2」，按字面成了自己比自己快 1.3 倍。对照同文 §4 导语和 p.12 表 1，合理解读为相对第一代。1.3B、8k 行还有 220 对 72，约 3.06，所以也不能把正文概括的 2.8 倍当作表中每一行的严格上界。

作者报告的注意力内核约 230 TFLOP/s 是接近 73% 峰值的量级，整模型最高约 225 TFLOP/s/GPU、72% MFU。它们不是对本机、B200、任意解码器或短序列推理的保证。怎样采集可比证据，见[性能分析专题](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

## 11. 反过来读，哪些数应该不变？

<details>
<summary>把右边的 10 改成 18，最大值、分母、L 和结果各会怎样？</summary>

换的是 V，不是分数。最高分仍为 $\log4$，缩放后分母仍是 2，$L=\log8$。第三列原来占一半，值增加 8，输出增加 4，从 7 到 11。若上游仍为 8，D 就从 56 变成 88。重新看[反向重建](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=rebuild-p)。

</details>

<details>
<summary>先来一片全遮罩的键，再来四个正常键，能先算一个局部均值等着吗？</summary>

不能给空集合定义一个普通 softmax 均值。跳过无效片或保留等价空状态，等真实键来到后再更新，结果仍为 7。若一整行都为空，要先规定接口语义。反过来若首片合法、后片全空，后片也不该改变已有状态。

</details>

<details>
<summary>不把 P 存进显存，是否就消掉了二次计算？把序列加倍又如何？</summary>

每个合法的查询和键仍要相遇。稠密前向主项约变四倍，固定 M、d 时 FA1 的累计 IO 主项也变四倍；保存的行统计量只翻倍。Proposition 3 排除全容量区间统一的渐近改进，不是逐点最优。[回到 Q 的遍数。](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=io-scale)

</details>

<details>
<summary>前向各块独立，为什么反向不能照抄？换成更大的块一定更快吗？</summary>

不同查询行拥有不同输出，但按键列拆开的后向会更新同一个查询梯度格。要安全合并，或改变划分并承担别的代价。块变大可能减少加载，也可能使可调度块变少、寄存器溢出。回看[读写所有权](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=paper-attention-ownership)。

</details>

## 来源、原文定位与勘误索引

**两篇论文只有这一处精读正文。** 固定 2026 版 A2 §4.2.2 p.23 强烈推荐先看原始 FlashAttention，p.24 推荐对照两篇理解直觉。FA2 实现属于作业任务，不能据此说官方要求通读两篇。下列核心节与选读范围是编者安排，页码从固定 PDF 第一张物理页起算。

| 本页问题 | 论文原文 |
| --- | --- |
| 四键取值与远行 | FA1 §§2.1–2.2，pp.3–4，Algorithm 0；FA2 §2.1 p.2 |
| 合并质量、换尺、推迟除法 | FA1 §3.1 pp.4–5，Algorithm 1、Theorem 1；FA2 §3.1.1 pp.5–6，Algorithm 1 |
| 遮罩、dropout、反向重算 | FA1 B.3–B.4 pp.19–21，Algorithms 2–4、Theorem 5；FA2 §3.1.2 p.7，Algorithm 2 |
| 搬运与下界 | FA1 §3.2 pp.5–6，Theorem 2、Proposition 3、图 2；选读附录 C p.24 两段证明 |
| 在线式的背景与修正 | FA2 选读 §§2.2–2.3 pp.3–5；p.3 梯度次序、脚注缩放，pp.4–5 公共分母与旧项系数，p.6 更新逆号、因果方向，p.7 的 D 维度 |
| 线程块与 warp | FA2 §§3.2–3.3 pp.7–9，图 2、3 |
| 速度数字与比较对象 | FA2 §§4.1–4.2 pp.10–11，图 4–7 分布在 pp.10–13，表 1 在 p.12；p.11 自比较勘误。选读 §5 pp.11–12 |

- **FA1**：Tri Dao、Daniel Y. Fu、Stefano Ermon、Atri Rudra、Christopher Ré，*FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness*，[arXiv:2205.14135v2](https://arxiv.org/abs/2205.14135v2)，2022-06-23，[固定 PDF](https://arxiv.org/pdf/2205.14135v2)题头另印 June 24。另读摘要、引言；附录 C 选读 Proposition 3、Theorem 5 的证明。未把其他附录、全部基准和实验列作完整精读。
- **FA2**：Tri Dao，*FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning*，[arXiv:2307.08691v1](https://arxiv.org/abs/2307.08691v1)，2023-07-17，[固定 PDF](https://arxiv.org/pdf/2307.08691v1)题头另印 July 18。另读摘要、引言、背景和讨论。图 4–7 用于核对口径与代表性结果，不是全图逐点审计。p.3 脚注 2 印的是 $1/d$，标准缩放按 FA1 B.3 和固定 A2 式 (4) 用 $1/\sqrt d$。印刷勘误不延伸成对实现的判定。
- **课程**：[Spring 2026 A2 v26.1.3](https://github.com/stanford-cs336/assignment2-systems/blob/ca8bc81a59b70516f7ebb2da4808daade877c736/cs336_assignment2_systems.pdf)，§4.2.2 pp.23–24 的推荐、式 (4)–(19) 和 pp.27–28 的任务边界；§4.2.3 选做。论文算法与作业要求分列，不提供可提交代码。
- **许可**：两篇固定版本均指向 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，许可对象是 arXiv，不等于向公众授予完整翻译权。此处用自拟例子、独立推导和自绘示意解释，未搬用论文图表。作业与代码许可不转移给论文。作者实验与编者算例分开，未复现设备基准。
