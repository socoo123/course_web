---
source: Tri Dao 等，FlashAttention（2205.14135v2）；Tri Dao，FlashAttention-2（2307.08691v1）；PyTorch 2.9 数值说明。
license: 四键算例、推导和图解为本站原创。论文归原作者，未确认公开全文翻译许可。
status: 编者专题，无独立课堂。手算一个头的前反向；不含内核实现、作业解答或性能测量。
---

# FlashAttention 的数学推导：只见半行，怎么分完八份？

**同一行，前两个位置读回 0，后两个读回 3.6。合在一起，是 1.8 吗？**

假设一次查询只看四个位置。每个位置有一把用来打分的键，还带着一个能取走的值。为方便心算，把分数取指数后的相对分量叫作「份数」。一份就拿一次这个值，最后除以总份数。

| 位置 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: |
| 份数 | 1 | 2 | 4 | 1 |
| 值 | 2 | −1 | 3 | 6 |
| 分块 | A | A | B | B |

一次只能看到两列。A 读完就要腾出地方给 B。试着只记住 A 的答案，再想想：**它是由多少份凑出来的？**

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

<form class="rag-reel" id="fa-votes" tabindex="-1" aria-labelledby="fa-votes-title">
<div class="rag-toolbar">
<strong id="fa-votes-title">两个块一样宽，为什么不能各占一半？</strong>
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
<figure class="diagram" id="fa-votes-full" title="四列共八份"><img src="assets/fa-votes.svg" width="480" height="376" alt="A 有三份，B 有五份。按块各半得到 9/5；按三比五分得到 9/4。" /></figure>
<p><strong>四列共八份</strong>上排每个小格是一份。下排把同一根带子分给两个块，分界应该落在第几格后面？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-votes-1" title="1 / 4　A 的三份正好抵消"><img src="assets/fa-votes-1.svg" width="480" height="376" alt="第一列的一份 2 与第二列的两份负 1 抵消，A 的局部均值是零。" /></figure>
<p><strong>A 的三份正好抵消</strong>取一次 2，再取两次 −1。值加起来是 0，但三份都得计入分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-votes-2" title="2 / 4　B 带来了五份"><img src="assets/fa-votes-2.svg" width="480" height="376" alt="第三列四份共 12，第四列一份是 6。B 的局部均值是 18/5。" /></figure>
<p><strong>B 带来了五份</strong>这一次拿回 18，除以 5 得 3.6。到这里，两次局部计算都没错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-votes-3" title="3 / 4　把分界放在正中间"><img src="assets/fa-votes-3.svg" width="480" height="376" alt="把两个块各分四格，B 只占一半，算出 9/5。" /></figure>
<p><strong>把分界放在正中间</strong>平均两个局部答案，相当于强行把 B 的一份拨给 A。直接把两个答案相加也不行，权重和成了 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-votes-4" title="4 / 4　把第四格还给 B"><img src="assets/fa-votes-4.svg" width="480" height="376" alt="分界左移一格，A 占 3/8，B 占 5/8，读回 9/4。" /></figure>
<p><strong>把第四格还给 B</strong>A 没给分子添数，给分母添了 3。总值 18 除以总份数 8，是 2.25。</p>
</div>
</div>
</form>

丢掉的是**每个块在整行里占的份额**。A 的答案虽然为零，删掉整个 A 却会让输出从 2.25 跳到 3.6。反过来，如果把 B 的所有份数再乘 2，局部答案一个都不变，整行却会变成 $36/13$。光看两个均值，根本分不清这两种输入。

[专题 4 的资源账本](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=tile-tour)解释为什么不愿把整张分数表写回显存。这里就盯住这四列，问一个更具体的问题：当原来的份数大到根本写不下来，怎样保证每次换块都不丢账？

## 1. 先让最重的一列只算一份

上表对应的四个分数是 $\log 1,\log 2,\log 4,\log 1$，这里的对数以 $e$ 为底。真实计算中不会先取出可能溢出的指数再相除。把每个分数减去这一块的最大分数，再取指数，就相当于**把块里最大的一项定为 1**。其余项照比例缩小。

A 把原来的 2 份当作 1，B 把原来的 4 份当作 1。两块各自都能算，但这两个「1」不是同一把尺。先猜：改用 B 的尺，A 的两根柱子要伸长还是缩短？

<form class="rag-reel" id="fa-scale" tabindex="-1" aria-labelledby="fa-scale-title">
<div class="rag-toolbar">
<strong id="fa-scale-title">最大值从 log 2 变成 log 4，哪两样要一起缩小？</strong>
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
<figure class="diagram" id="fa-scale-full" title="把 A 和 B 换到同一把尺"><img src="assets/softmax-common-scale.svg" width="480" height="376" alt="共同最大分数是 log 4。A 的分母从 3/2 缩到 3/4，两项乘值后的贡献也减半。合并得到分母 2、分子 9/2、输出 9/4。" /></figure>
<p><strong>把 A 和 B 换到同一把尺</strong>上排量份数，下排量每列的份数乘值。下排向下的柱子记负数。看 A 的两项如何同时收短，尽管它们的和一直是零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-scale-1" title="1 / 4　A 用 2 作单位"><img src="assets/fa-scale-1.svg" width="480" height="376" alt="A 的两列份数为 1/2 和 1，乘值后为 1 和负 1。" /></figure>
<p><strong>A 用 2 作单位</strong>最大分数是 log 2。分母是 1/2 加 1，即 3/2；分子是 1 减 1，即 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-scale-2" title="2 / 4　B 用 4 作单位"><img src="assets/fa-scale-2.svg" width="480" height="376" alt="B 的两列份数为 1 和 1/4，乘值后为 3 和 3/2。" /></figure>
<p><strong>B 用 4 作单位</strong>B 记下分母 5/4 和分子 9/2。两边最高的柱子一样高，但 A 的 1 只相当于 B 的一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-scale-3" title="3 / 4　把 A 的两排都减半"><img src="assets/fa-scale-3.svg" width="480" height="376" alt="A 的份数缩为 1/4、1/2，乘值后的两项缩为 1/2、负 1/2。B 不动。" /></figure>
<p><strong>把 A 的两排都减半</strong>A 原来的 3/2 变成 3/4。两项乘值后的贡献也减半。要缩的是这两项，不是把局部平均值再除以 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-scale-4" title="4 / 4　先合计，最后只除一次"><img src="assets/fa-scale-4.svg" width="480" height="376" alt="上排四列并成 3/4 加 5/4，下排并成 0 加 9/2，输出 9/4。" /></figure>
<p><strong>先合计，最后只除一次</strong>整行用同一个单位计量。分母是 2，分子是 9/2。一起缩小后再相除，和原来的 18 除以 8 相同。</p>
</div>
</div>
</form>

把读过的部分压成三项记录。第一项说明**拿什么作单位**，另两项必须在这个单位下同时成立：

| 记号 | 它回答什么？ | 读完 A | 读完 A 和 B |
| --- | --- | ---: | ---: |
| $m$ | 已见的最大分数 | $\log 2$ | $\log 4$ |
| $\ell$ | 减去 $m$ 后，指数的和 | $3/2$ | $2$ |
| $u$ | 同一批指数分别乘值，再求和 | $0$ | $9/2$ |

这就是**不变量**：读完任意一批合法的键，三项都应和把这些键一次摊开来算的一样。$u$ 是还没除过的分子。若每个值有 64 个数，就保留 64 个分子，共用同一个分母。取结果时才算 $o=u/\ell$。

<details>
<summary>从一个查询的定义出发，推导任意两块的合并式</summary>

固定查询向量 $q$，键为 $k_j$，两者各有 $d_k$ 个分量。值向量 $v_j$ 有 $d_v$ 个分量。$b_j$ 是有限偏置，$\tau$ 是固定缩放。令 $\mathcal J$ 为非空的合法键集合，先假设合法分数和值有限、无 dropout。

$$
s_j=\tau q^\mathsf{T} k_j+b_j,\qquad \tau=1/\sqrt{d_k},\qquad
p_j=\frac{e^{s_j}}{\sum_{t\in\mathcal J}e^{s_t}},\qquad
o=\sum_{j\in\mathcal J}p_jv_j.
$$

对任一非空子集 $A$，保留的量是

$$
m_A=\max_{j\in A}s_j,\quad
\ell_A=\sum_{j\in A}e^{s_j-m_A},\quad
u_A=\sum_{j\in A}e^{s_j-m_A}v_j.
$$

对两个互不相交的非空集合 $A,B$，取 $m=\max(m_A,m_B)$。想把 A 中任意一项换到新尺度，只需拆开指数：

$$
e^{s_j-m}=e^{m_A-m}e^{s_j-m_A}.
$$

前一个因子不依赖 $j$，所以可以提到两个求和号外。B 同理。记 $\alpha=e^{m_A-m}$、$\beta=e^{m_B-m}$。在实数下两者都在 $(0,1]$，且至少一个是 1。

$$
\begin{aligned}
\ell&=\alpha\ell_A+\beta\ell_B,\\
u&=\alpha u_A+\beta u_B,\\
o&=\frac{u}{\ell}=\frac{\alpha\ell_Ao_A+\beta\ell_Bo_B}{\alpha\ell_A+\beta\ell_B}.
\end{aligned}
$$

最后一个等号把 $u_A=\ell_A o_A$ 代回去。若存的是旧平均值，必须先恢复它的权重；若存的是未归一化分子，就不用每块都除一次。若新块已经直接减去合并后的最大值，算出的新贡献已在共同尺度，别再乘一次 $\beta$。

</details>

[第 6 讲译稿 58:39–61:19](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-cost)中，一整行的稳定 softmax 可以留在一个块内完成。[同段的逐行图](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=soft-flow)解释了行与行之间为什么不用交换分母。现在这行要分几次读，才需要上面的合并规则。

## 2. 结果对了，怎么知道自己没把乘法写反？

刚才 A 的分子恰好为零。乘 $1/2$、乘 2、干脆忘乘，最后都是零。**保留这四个分数，把所有值改成 1。** 不管概率怎样分，读回来的只能是 1。试问：这次如果只给分母换尺，会出什么错？

<form class="rag-reel" id="fa-constant" tabindex="-1" aria-labelledby="fa-constant-title">
<div class="rag-toolbar">
<strong id="fa-constant-title">只看两根长条是否等长，就能抓住哪种错误？</strong>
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
<figure class="diagram" id="fa-constant-full" title="全 1 是一把校验尺"><img src="assets/fa-constant.svg" width="480" height="376" alt="值全为 1，正确时分子与分母都是 2。旧分子漏缩放得到 11/8，缩放取倒数得到 17/8。" /></figure>
<p><strong>全 1 是一把校验尺</strong>上面是应有的 2，下面对照三种分子。蓝段是 A，绿段是 B。哪一段不该比自己的分母更长？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-constant-1" title="1 / 5　先只读 A"><img src="assets/fa-constant-1.svg" width="480" height="376" alt="分母和分子各是 3/2，两条等长。" /></figure>
<p><strong>先只读 A</strong>每一份都乘 1。只要单位相同，分子就应该始终等于分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-constant-2" title="2 / 5　两条同时减半"><img src="assets/fa-constant-2.svg" width="480" height="376" alt="新最大值为 log 4，A 的分子与分母都从 3/2 变为 3/4。" /></figure>
<p><strong>两条同时减半</strong>单位变大，A 的两根蓝条一起收短。即使暂时只看 A，两条的比值也没有变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-constant-3" title="3 / 5　再接上 B 的五个四分之一"><img src="assets/fa-constant-3.svg" width="480" height="376" alt="两行都加上 B 的 5/4，分子与分母同为 2。" /></figure>
<p><strong>再接上 B 的五个四分之一</strong>两根绿段等长。合计后还是 1，这才是恒定输入应有的结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-constant-4" title="4 / 5　漏掉分子上的乘法"><img src="assets/fa-constant-4.svg" width="480" height="376" alt="分母仍是 2，A 的分子错留在 3/2，得到 11/8。" /></figure>
<p><strong>漏掉分子上的乘法</strong>只给分母换尺，分子合计成 3/2 加 5/4，即 11/4。连 1 都还原不出来。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="fa-constant-5" title="5 / 5　把一半写成两倍"><img src="assets/fa-constant-5.svg" width="480" height="376" alt="分母仍是 2，A 的分子错增到 3，输出为 17/8。" /></figure>
<p><strong>把一半写成两倍</strong>旧分子若误乘倒数，反而长到 3。加上 5/4 再除以 2，得 17/8。错误比漏乘还大。</p>
</div>
</div>
</form>

这是读 FlashAttention-2 首版时能直接用的检查。第 6 页两块展开和算法 1 第 10 行把旧分子前的换算因子取了逆。最大值上升，旧份数只会缩小；按字面代入就会落到图里的最后一种错法。**这是原文公式的勘误，不是对作者代码的判断。** [对照 L06 资料：延后的是除法，不是换尺](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=late-scale)。

### 换一种切法，答案还会一样吗？

把值换回 $2,-1,3,6$。这次每次只来一列。第 3 列把最大值更新到 $\log 4$，第 4 列比它小得多。**最后一列还有权改前面的尺吗？**

<form class="rag-reel" id="fa-cut" tabindex="-1" aria-labelledby="fa-cut-title">
<div class="rag-toolbar">
<strong id="fa-cut-title">一列一列地读，哪一步会让结果偏到 2.5？</strong>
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
<figure class="diagram" id="fa-cut-full" title="每个位置只能计一次"><img src="assets/fa-cut.svg" width="480" height="376" alt="按 1、2、3、4 依次加入，最大份数先到 2 再到 4，分母依次为 1、3/2、7/4、2。多算第 3 列会得到 5/2。" /></figure>
<p><strong>每个位置只能计一次</strong>看上面每一份占多长，再对照下面的累计记录。移动分界没有问题，重复读入同一个位置才会改答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-cut-1" title="1 / 5　第一列建立记录"><img src="assets/fa-cut-1.svg" width="480" height="376" alt="第一列单独占一份，分母 1，分子 2。" /></figure>
<p><strong>第一列建立记录</strong>没见过有效位置时没有参照物。第一列的分数是 0，就以它为起点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-cut-2" title="2 / 5　第二列改了单位"><img src="assets/fa-cut-2.svg" width="480" height="376" alt="旧的一份减半，第二列占一份。分母 3/2，分子 0。" /></figure>
<p><strong>第二列改了单位</strong>原来的 2 缩成 1，新来的值是 −1，两者抵消。和两列一起算 A 一样。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-cut-3" title="3 / 5　第三列再换一次尺"><img src="assets/fa-cut-3.svg" width="480" height="376" alt="前两列缩到 1/4 和 1/2，新添一份 3，分母 7/4，分子 3。" /></figure>
<p><strong>第三列再换一次尺</strong>旧分母从 3/2 变成 3/4，再加 1。此时停下，输出是 12/7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-cut-4" title="4 / 5　第四列只添四分之一"><img src="assets/fa-cut-4.svg" width="480" height="376" alt="第 4 列增加 1/4 份和 3/2 的分子，得到 9/4。" /></figure>
<p><strong>第四列只添四分之一</strong>新分数没超过最大值，旧三列原样保留。把 6 乘 1/4 再加进分子。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="fa-cut-5" title="5 / 5　让两块重叠一列试试"><img src="assets/fa-cut-5.svg" width="480" height="376" alt="额外并入一次第 3 列，分母变 3，分子变 15/2，输出变 5/2。" /></figure>
<p><strong>让两块重叠一列试试</strong>分成 1 到 3 和 3 到 4，第三列在两边都出现。两边各自没算错，却已经不是原来那四列了。</p>
</div>
</div>
</form>

为什么能换遍历顺序？每个单列都满足定义；若两份记录各自正确，换尺再相加得到的恰好是两块并集的记录。反复合并，只要**所有合法位置不重不漏**，在精确实数下就与分块、次序无关。把四个分数同加 1000，最大值也加 1000，差值、分母、分子和输出都不变。浮点加法不满足严格结合律，低位不一定相同。

## 3. 同时读两行，谁该换尺？

给四个值各添一列 1，变成 $(2,1),(-1,1),(3,1),(6,1)$。这样第一列保留原题，第二列随时检查有没有漏乘。再添一个查询，让两行对同一批键打出不同的份数：

| 查询 | A：位置 1、2 | B：位置 3、4 |
| --- | --- | --- |
| 甲 | 1、2 | 4、1 |
| 乙 | 4、1 | 1、2 |

甲的最大项后到，乙的最大项先到。若看到 B 出现了 4，就把**两行的旧记录**都除以 2，哪一行会算错？

<form class="rag-reel" id="fa-rows" tabindex="-1" aria-labelledby="fa-rows-title">
<div class="rag-toolbar">
<strong id="fa-rows-title">同一个矩形块里，换算因子往哪边传？</strong>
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
<figure class="diagram" id="fa-rows-full" title="每行一把尺，两个分子一起换"><img src="assets/fa-rows.svg" width="480" height="376" alt="甲只缩 A，乙只缩 B；两行总分母都为 2，分子分别是 (9/2, 2) 和 (11/2, 2)。" /></figure>
<p><strong>每行一把尺，两个分子一起换</strong>每排左边是 A 和 B 的贡献，右边两个格子是两个输出坐标。两个 1 是校验信号，不是巧合。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-rows-1" title="1 / 4　先在 A 内逐行找峰值"><img src="assets/fa-rows-1.svg" width="480" height="376" alt="甲的最大份数是 2，乙是 4；在 A 内各自的分母是 3/2 与 5/4。" /></figure>
<p><strong>先在 A 内逐行找峰值</strong>只沿着一行看，不跨到另一行找最大值。乙的第一列独占一整份，第二列只有 1/4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-rows-2" title="2 / 4　B 的峰值正好颠倒"><img src="assets/fa-rows-2.svg" width="480" height="376" alt="甲在 B 见到 4，乙在 B 见到 2。甲需要缩小旧 A，乙需要缩小局部 B。" /></figure>
<p><strong>B 的峰值正好颠倒</strong>每个块都先按自己的最大项作单位。两行最后都要用 4，但要收短的不是同一侧。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-rows-3" title="3 / 4　每一行只缩一边"><img src="assets/fa-rows-3.svg" width="480" height="376" alt="甲把 A 从 3/2 缩到 3/4，乙把 B 从 3/2 缩到 3/4，其余两段均为 5/4。" /></figure>
<p><strong>每一行只缩一边</strong>同一行的换算乘到分母，也乘到两个分子。甲的第二个分子和乙的第二个分子最终都是 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-rows-4" title="4 / 4　沿各自的行做除法"><img src="assets/fa-rows-4.svg" width="480" height="376" alt="两行各自除以 2，输出为 (9/4, 1) 和 (11/4, 1)。" /></figure>
<p><strong>沿各自的行做除法</strong>乙的第一项可以直接算：4 份 2、1 份 −1、1 份 3、2 份 6，合计 22 除以 8。别把两个分母加成 4。</p>
</div>
</div>
</form>

<details>
<summary>展开乙的两个分子，看行广播到底广播了什么</summary>

乙的 A 在自己的尺度上用 $(1,1/4)$，分母 $5/4$，分子 $(7/4,5/4)$。B 在自己的尺度上用 $(1/2,1)$，分母 $3/2$，分子 $(15/2,3/2)$。改用共同尺度后，B 的分母和两个分子全都减半。合起来是

$$
\ell=5/4+3/4=2,\qquad U=(7/4+15/4,5/4+3/4)=(11/2,2).
$$

一次取 $R$ 行查询、$C$ 个键，分数小表形状为 $R\times C$。沿键求最大值与和，得到两个长度为 $R$ 的向量；分子表 $U$ 是 $R\times d_v$。旧记录的因子 $\alpha_i$ 乘第 $i$ 行的 $\ell_i$，也同时乘该行每个 $U_{i,a}$。代码中相当于把因子视作一列，再沿特征方向广播，最后 $O_{i,a}=U_{i,a}/\ell_i$。若 $R=d_v$，把因子错放成一排也可能形状合法。

</details>

### 全表只用一个最大值，数学上就错了吗？

另试两行分数：$(1000,1001)$ 和 $(-1000,-999)$。它们相邻两项只差 1，应该给第二项同样多的份额。用全表最大值 1001 去减，会先在哪一行出问题？

<form class="rag-reel" id="fa-range" tabindex="-1" aria-labelledby="fa-range-title">
<div class="rag-toolbar">
<strong id="fa-range-title">一把共同的尺，和一个共同的分母，有何不同？</strong>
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
<figure class="diagram" id="fa-range-full" title="相差 2000 的两行"><img src="assets/fa-range.svg" width="480" height="376" alt="各行分别移到负 1 和 0，第二项各占约 73%。用全表最大值会让乙的指数在有限精度下都下溢。" /></figure>
<p><strong>相差 2000 的两行</strong>看一对刻度的间距，再看整对离零点有多远。两行相隔很远，不妨碍各自求相同的比例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-range-1" title="1 / 4　两对刻度相距很远"><img src="assets/fa-range-1.svg" width="480" height="376" alt="甲的分数是 1000 和 1001，乙是负 1000 和负 999。两对内部间隔都是 1。" /></figure>
<p><strong>两对刻度相距很远</strong>断轴省掉中间一长段。两行的相对偏好相同，绝对分数却差了 2000。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-range-2" title="2 / 4　把全表最高点推到零"><img src="assets/fa-range-2.svg" width="480" height="376" alt="同减 1001，甲为负 1 和 0，乙为负 2001 和负 2000。" /></figure>
<p><strong>把全表最高点推到零</strong>在精确实数下，只要乙还除以自己的分母，乙的两项仍然有正确的比例。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-range-3" title="3 / 4　先丢掉了乙的两个指数"><img src="assets/fa-range-3.svg" width="480" height="376" alt="有限精度示例中，甲的两项指数约为 0.368 和 1，乙两项都舍到 0。" /></figure>
<p><strong>先丢掉了乙的两个指数</strong>例如用普通双精度算，乙的两项都下溢，已经只能做 0 除以 0。问题发生在相除之前。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-range-4" title="4 / 4　分开把峰值推到零"><img src="assets/fa-range-4.svg" width="480" height="376" alt="每行分别移到负 1 和 0，两行都有 0.368 和 1 两根条。" /></figure>
<p><strong>分开把峰值推到零</strong>各用各的分母，第二项占 1 除以约 1.368。若连分母都合用，每行总和只剩一半，连数学问题都变了。</p>
</div>
</div>
</form>

**跨行共用参照点**可能造成数值问题；**跨行合用分母**则不再是逐行 softmax。想分清舍入和下溢，回到[数值先修：先减最大值](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=shift-max)。

<details>
<summary>稳定公式仍然救不了什么？换用以 2 为底的指数呢？</summary>

有限分数减去行最大值后非正，求指数不会向上溢出。但点积 $QK^\mathsf{T}$ 可能已经溢出或损失精度；已有 NaN 或正无穷时，减最大值也未必有意义。小权重可能下溢，新贡献可能被累加舍入吞掉。不要从输入精度推断分母、分子累加器的精度；改变矩阵乘模式、归约树和块顺序也可能改变低位。

若用 $2^x$，须利用 $e^x=2^{x\log_2 e}$。自然对数下把 $\log 4$ 减去 $\log 8$ 得 $-\log 2$，以 $e$ 为底取指数得 $1/2$。换到二进制刻度就是 $2-3=-1$，再算 $2^{-1}$。只改指数函数不改分数和保存的对数单位，算出来的是另一组概率。

</details>

## 4. 这次没读到东西，和整行都不能读一样吗？

把原来四列放到一段有历史缓存的序列里，全局位置是 **5、6、7、8**。只送来位置 **6、7** 的两个查询。沿用同一组分数和值，设每个查询可读自己和过去。先数数第一个查询能读几列。直接画这张小表的下三角，会漏掉谁？

<form class="rag-reel" id="fa-position" tabindex="-1" aria-labelledby="fa-position-title">
<div class="rag-toolbar">
<strong id="fa-position-title">从局部行号回到整段里的位置</strong>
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
<figure class="diagram" id="fa-position-full" title="先限位置，再算份额"><img src="assets/fa-position.svg" width="480" height="376" alt="查询 6 读 5、6，查询 7 再读 7。正确结果是 0 与 12/7；先分再删会让第二行只剩 7/8。" /></figure>
<p><strong>先限位置，再算份额</strong>叉号挡住未来。上排的整个 B 都被挡住，下排在 B 里还能读一个。分母要按各行留下的列重数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-position-1" title="1 / 4　错把局部左上角当起点"><img src="assets/fa-position-1.svg" width="480" height="376" alt="局部下三角只给两行留下 1、2 列，漏掉各自所在的位置。" /></figure>
<p><strong>错把局部左上角当起点</strong>行从 6 起，列却从 5 起。这个三角形把每行的自己都挡住了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-position-2" title="2 / 4　按全局位置移动边界"><img src="assets/fa-position-2.svg" width="480" height="376" alt="边界右移一格。第一行允许 5、6，第二行允许 5、6、7。" /></figure>
<p><strong>按全局位置移动边界</strong>最右允许列由查询的位置决定。两行共享同一片 B，不代表 B 对两行都有效。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-position-3" title="3 / 4　试试分完再删"><img src="assets/fa-position-3.svg" width="480" height="376" alt="先按八份归一化再把未来清零，查询 6 留下 3/8，查询 7 留下 7/8。" /></figure>
<p><strong>试试分完再删</strong>第 7 位的分子是 12，可分母仍是 8，错误输出 1.5。第 6 位碰巧还是 0，所以还要看行和。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-position-4" title="4 / 4　只让合法列分完整条"><img src="assets/fa-position-4.svg" width="480" height="376" alt="两行各自填满一条，份额分别为 1 比 2 和 1 比 2 比 4。" /></figure>
<p><strong>只让合法列分完整条</strong>第 6 位取 0 除以 3，第 7 位取 12 除以 7。被挡住的分数既不能抬高最大值，也不能挤占分母。</p>
</div>
</div>
</form>

对齐同一段的绝对位置后，写成 $j\le i$，$i$ 是查询位置，$j$ 是键位置。**整块最早的键都比最晚的查询晚**，才全跳过；最晚的键也不晚于最早的查询，则因果条件全放行。中间的块逐格判断。还要另查填充、序列归属和物理尾块的有效范围。见 [L06 资料：矩形块与 FA2 v1 第 6 页方向勘误](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=causal-tiles)。

[第 6 讲译稿 66:48–68:21](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=row-tiles)的演示是**分片求和**，最后两路不再增加。别把求和用的零挪到分数上：分数 0 取指数给出一整份。无效位置必须退出候选集合。

<form class="rag-reel" id="fa-empty" tabindex="-1" aria-labelledby="fa-empty-title">
<div class="rag-toolbar">
<strong id="fa-empty-title">一块全遮时保留什么？整行全遮时返回什么？</strong>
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
<figure class="diagram" id="fa-empty-full" title="没有新贡献，不一定没有旧贡献"><img src="assets/fa-empty.svg" width="480" height="376" alt="查询 6 在 A 已有三份，B 全空仍可输出零。查询 5 若只许看严格过去，则四列全空，普通 softmax 无定义。" /></figure>
<p><strong>没有新贡献，不一定没有旧贡献</strong>比较两排的分母。上一排输出恰好是 0；下一排没有可以相除的分母，不能据此也填 0。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-empty-1" title="1 / 4　先来一个空块"><img src="assets/fa-empty-1.svg" width="480" height="376" alt="查询 6 先读位置 7、8，它们都在未来，状态仍为空。" /></figure>
<p><strong>先来一个空块</strong>把 B 提前读。没有合法列就不更新，不要对两个负无穷做减法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-empty-2" title="2 / 4　再来有效的 A"><img src="assets/fa-empty-2.svg" width="480" height="376" alt="查询 6 又读到位置 5、6，建立三份，最大分数为 log 2，缩放后分母为 3/2。" /></figure>
<p><strong>再来有效的 A</strong>第一次读到合法列才建立记录。交换 A、B 的顺序，空块都不会改动已有结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-empty-3" title="3 / 4　换成严格过去"><img src="assets/fa-empty-3.svg" width="480" height="376" alt="查询 5 只允许比 5 更早的列，四列全部被挡，分母为零。" /></figure>
<p><strong>换成严格过去</strong>这里假设只有这四列可选。严格过去不含自己，整行没有普通 softmax 答案。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-empty-4" title="4 / 4　用四个相同的有限数代替禁止"><img src="assets/fa-empty-4.svg" width="480" height="376" alt="四个相同的有限分数减最大值后都是 0，每列占 1/4，读回 5/2。" /></figure>
<p><strong>用四个相同的有限数代替禁止</strong>即使填的是极小的有限数，四个相同数仍打成平手。均匀读取四个禁止位置，和什么都不读正相反。</p>
</div>
</div>
</form>

空块是合并的恒等元。用 $m=-\infty,\ell=0,u=0$ 表示「还没见过有效键」时，必须区分空状态与普通记录，不能代入 $-\infty-(-\infty)$。整行都空时，普通归一化的分母是 0；是否报错、返回零或产生 NaN，要看具体接口与后端，下面的导数不覆盖这种情况。

## 5. 四列概率都没留，怎样单独找回第 3 列？

回到开头，四列都合法。已读完的行留下输出 $O=9/4$，再把最大分数和分母压成一个数：$L=m+\log\ell=\log 4+\log 2=\log 8$。它叫 **logsumexp**，简称 LSE，就是整行总份数的对数。

现在只重新读到 B。第 3 列的份数为 4。它在 B 中占 $4/5$，在整行里却只占 $1/2$。反向要用哪一个？

<form class="rag-reel" id="fa-replay" tabindex="-1" aria-labelledby="fa-replay-title">
<div class="rag-toolbar">
<strong id="fa-replay-title">只重算右半行，还能看见左半行的影响吗？</strong>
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
<figure class="diagram" id="fa-replay-full" title="一行只用一个归一化常数"><img src="assets/fa-replay.svg" width="480" height="376" alt="重算分数后，B 用整行的 log 8 恢复 4/8、1/8，A 也用它恢复 1/8、2/8。" /></figure>
<p><strong>一行只用一个归一化常数</strong>灰色空位表示还没重算，不表示那几列被遮住。观察 B 的右端是否应当顶满整根带子。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-replay-1" title="1 / 4　留下两项，放掉概率表"><img src="assets/fa-replay-1.svg" width="480" height="376" alt="留下 O 为 9/4 和 L 为 log 8。四列概率不常驻，键和查询可供重算。" /></figure>
<p><strong>留下两项，放掉概率表</strong>O 稍后用于求导。L 告诉每个新算出的分数，该拿哪一个整行总数去除。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-replay-2" title="2 / 4　错误地只问 B"><img src="assets/fa-replay-2.svg" width="480" height="376" alt="只在 B 内归一化，4/5 和 1/5 占满整根带子，A 没有余地。" /></figure>
<p><strong>错误地只问 B</strong>这个局部答案在 B 内没有错，但它把本来该留给 A 的三份也分走了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-replay-3" title="3 / 4　让 B 回到整行"><img src="assets/fa-replay-3.svg" width="480" height="376" alt="减去已存的 log 8，第三列占 4/8，第四列占 1/8，左侧空出 3/8。" /></figure>
<p><strong>让 B 回到整行</strong>用第三列的 log 4 减去 log 8，取指数得 1/2。只算 B，也知道它总共只占 5/8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-replay-4" title="4 / 4　换回 A，用同一个 L"><img src="assets/fa-replay-4.svg" width="480" height="376" alt="A 占 1/8 和 2/8，B 占 4/8 和 1/8，拼起来正好为 1。" /></figure>
<p><strong>换回 A，用同一个 L</strong>这里只是把结果并排验算。实际可用完一块就释放它，没必要为求梯度重新存整张表。</p>
</div>
</div>
</form>

合法位置用 $P_{ij}=\exp(S_{ij}-L_i)$，禁用位置为零。**只有 L 不能恢复分数**：还得能从相同的 Q、K、缩放、偏置、位置和遮罩重新算出那一格。若调用者明确要求拿走完整概率表，[那笔输出空间仍得算](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=return-bill)。

<details>
<summary>对照两篇论文：同一个字母 L 可能代表什么？</summary>

第一篇 FlashAttention 的 v2 是同一篇的修订号，不是 FlashAttention-2。初代算法保留逐行 $m,\ell$；其附录 B.1 的简化推导省去减最大值，式 (1) 里 $L$ 是**指数和**，本例就是 8。第二篇的算法 1 第 13 行保留的是**指数和的对数**，本例是 $\log 8$。只有后一种能直接从分数里减掉。

LSE 替代的是留给反向的归一化统计，不意味着前向累计中无需换尺。对照 [L06 资料：从输出和行统计重建局部概率](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=rebuild-p) 与[专题 4 的重算开销](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=remat-cost)。

</details>

## 6. 第 1 列的值是正的，为什么提高它的分数反而有害？

让下一层传回一个数 **2**：输出每上升一点，损失局部会上升约两倍那么多。把它记作上游梯度 $G=2$。下文 $dX$ 表示损失对 $X$ 的梯度。

先分清两种提问。**只给第 1 列额外添一点概率**，不管行和，它的值是 2，所以损失的变化率是 4。**只提高第 1 列的分数**，它必须从全行抢份额。它的值 2 比当前平均 2.25 还低，抢得越多，平均反而越低。

<form class="rag-reel" id="fa-center" tabindex="-1" aria-labelledby="fa-center-title">
<div class="rag-toolbar">
<strong id="fa-center-title">把基准线从 0 移到 4.5，哪一列会改变方向？</strong>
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
<figure class="diagram" id="fa-center-full" title="先和整行比较，再按份额缩放"><img src="assets/fa-center.svg" width="480" height="376" alt="四项 dP 为 4、负 2、6、12。减去 9/2 再乘概率，dS 为负 1/16、负 13/8、3/4、15/16。" /></figure>
<p><strong>先和整行比较，再按份额缩放</strong>上面看每列的变化率，下面看它相对整行是赚还是亏。零点左边是负，右边是正。第一列很接近基准，但在左侧。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-center-1" title="1 / 4　暂时允许单独加概率"><img src="assets/fa-center-1.svg" width="480" height="376" alt="从 0 量起，四列的 dP 是 4、负 2、6、12。" /></figure>
<p><strong>暂时允许单独加概率</strong>把每个值乘上游梯度 2，就得到概率这一路的梯度 dP。它还没有考虑其他列被挤走的代价。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-center-2" title="2 / 4　用整行的平均作基准"><img src="assets/fa-center-2.svg" width="480" height="376" alt="基准移到 D 等于 9/2，第一列的 4 落在基准左侧。" /></figure>
<p><strong>用整行的平均作基准</strong>把 dP 按原来的概率加权，得到 4.5。也可以直接用上游的 2 乘输出 2.25，不用先凑齐整行 dP。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-center-3" title="3 / 4　扣掉被挤走的贡献"><img src="assets/fa-center-3.svg" width="480" height="376" alt="四个端点相对基准的距离是负 1/2、负 13/2、3/2、15/2。" /></figure>
<p><strong>扣掉被挤走的贡献</strong>每根线改从基准画到自己的端点。第 1 列的 4 比 4.5 少半个单位，方向反过来了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-center-4" title="4 / 4　乘回各自的概率"><img src="assets/fa-center-4.svg" width="480" height="376" alt="四根线分别缩为原长的 1/8、1/4、1/2、1/8，dS 的和为零。" /></figure>
<p><strong>乘回各自的概率</strong>第一列的 −1/2 再乘 1/8，得到 −1/16。第四列的差距最大，却只拿八分之一，不能只按值的大小排梯度。</p>
</div>
</div>
</form>

这条基准线记作 $D$。在这个例子里 $D=GO=9/2$。算分数梯度只需 **$dS_j=P_j(dP_j-D)$**。直接改值而不改概率，又是另外一路：$dV_j=P_jG$。

| 位置 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: |
| 概率 $P$ | $1/8$ | $1/4$ | $1/2$ | $1/8$ |
| 概率梯度 $dP$ | $4$ | $-2$ | $6$ | $12$ |
| 分数梯度 $dS$ | $-1/16$ | $-13/8$ | $3/4$ | $15/16$ |
| 值梯度 $dV$ | $1/4$ | $1/2$ | $1$ | $1/4$ |

两道核对题：$D$ 也应该等于 $(4-4+24+12)/8=9/2$；四个 $dS$ 写成十六分之一后，分子相加是 $-1-26+12+15=0$。整行分数同加常数不改输出，所以沿这个方向的导数必须是零。

<details>
<summary>不用保存大雅可比矩阵，怎样从链式法则得到 D？</summary>

单头、逐位置按行排列。$Q,K$ 的形状分别是 $S_q\times d_k$、$S_k\times d_k$，$V$ 是 $S_k\times d_v$，$O,G$ 都是 $S_q\times d_v$。由 $O=PV$，

$$
dV=P^\mathsf{T}G,\qquad dP=GV^\mathsf{T}.
$$

$dV$ 与 $V$ 同形，$dP$ 与 $P$ 一样是 $S_q\times S_k$。固定一行，把 $p_j=e^{s_j}/\sum_r e^{s_r}$ 对 $s_t$ 求导。分子在 $j=t$ 时变，分母每次都变：

$$
\frac{\partial p_j}{\partial s_t}=p_j(\mathbf 1_{j=t}-p_t),\qquad
d s_t=\sum_j d p_j\frac{\partial p_j}{\partial s_t}=p_t\Big(d p_t-\sum_j p_j d p_j\Big).
$$

把行号 $i$ 放回来。尖括号表示两个向量对应分量相乘再加总。每列共享同一份 $G_i$，可以把它提到求和外：

$$
\begin{aligned}
D_i&=\sum_j P_{ij}dP_{ij}=\sum_j P_{ij}\langle G_i,V_j\rangle\\
&=\left\langle G_i,\sum_jP_{ij}V_j\right\rangle=\langle G_i,O_i\rangle,\\
dS_{ij}&=P_{ij}(dP_{ij}-D_i).
\end{aligned}
$$

$D$ 每个查询一个数，不是每个特征一个数。于是能先用 $O,G$ 得到整行基准，再按块把重算的 $P$ 和局部 $dP$ 变成 $dS$。对照 [L06 资料：一列变化怎样影响全行](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=gradient-row)。

</details>

## 7. 梯度往回走，应该沿行加还是沿列加？

一行分数都是**同一个查询**与四把不同的键配出来的。因此四列改动都会回到同一个查询；反过来，一把键若被多行使用，就得收下多行传来的贡献。先回忆第 2 讲的[矩阵乘里的一格](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=one-cell)和[反向的两条路](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=three-paths)。

为让原题能一直算到输入，补一组具体向量。查询 $q=(2,0,0,0)$，键的第一列依次是原来四个分数，第二列是 $1,0,1,0$，其余为零。键宽 4，故 $\tau=1/2$。点积先乘 2 再乘一半，分数正好还原。**查询的第二个数明明是 0，它的梯度也一定是 0 吗？**

<form class="rag-reel" id="fa-pull" tabindex="-1" aria-labelledby="fa-pull-title">
<div class="rag-toolbar">
<strong id="fa-pull-title">把四列的梯度送回 Q、K、V</strong>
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
<figure class="diagram" id="fa-pull-full" title="四路回到一个查询"><img src="assets/fa-pull.svg" width="480" height="376" alt="dV 为 1/4、1/2、1、1/4；各键首坐标梯度等于相应 dS；查询前两个梯度是负 log 2 除以 16 和 11/32。" /></figure>
<p><strong>四路回到一个查询</strong>同一列向下走，找到一把键和一个值。四列向中间汇合，才是同一个查询的梯度。看哪条路径用到了缩放因子。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-pull-1" title="1 / 4　直接改值，不经过打分"><img src="assets/fa-pull-1.svg" width="480" height="376" alt="四个概率各乘 2，分别传到四个值，得到 1/4、1/2、1、1/4。" /></figure>
<p><strong>直接改值，不经过打分</strong>G 经由加权和直接到 V。这条路不经过点积，不再乘 1/2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-pull-2" title="2 / 4　改键，沿自己的列返回"><img src="assets/fa-pull-2.svg" width="480" height="376" alt="四项 dS 各乘查询首坐标 2 和缩放 1/2，回到各自的键。" /></figure>
<p><strong>改键，沿自己的列返回</strong>每把键有四个坐标。只给第一个小格送去那一列的 dS，其余三个坐标因为对应的查询分量是 0，都收到零。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-pull-3" title="3 / 4　改查询，第一坐标收两份"><img src="assets/fa-pull-3.svg" width="480" height="376" alt="只有键 2、3 的首坐标非零。两条边汇到查询第一坐标，得到负 log 2 除以 16。" /></figure>
<p><strong>改查询，第一坐标收两份</strong>第二把键带 log 2，第三把带两倍的 log 2。两项相加后再乘 1/2，负的一项刚好略大。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-pull-4" title="4 / 4　改看第二坐标，换两条边"><img src="assets/fa-pull-4.svg" width="480" height="376" alt="只有键 1、3 的第二坐标为 1。相应 dS 相加再乘 1/2 得 11/32。" /></figure>
<p><strong>改看第二坐标，换两条边</strong>求这一项看的是键的第二坐标，不是查询当前的第二坐标。即使查询在这里写着 0，改动它仍会影响分数。</p>
</div>
</div>
</form>

<details>
<summary>逐项复算 dQ、dK，再用非方形检查转置和缩放</summary>

写 $s=(0,\log 2,2\log 2,0)$，$h=(1,0,1,0)$，$k_j=(s_j,h_j,0,0)$。本例偏置为零。$dS$ 对应的是**已经缩放过**的分数，回到点积时要乘 $\tau$ 一次。

$$
\begin{aligned}
dq_1&=\tfrac12\left(-\tfrac{13}{8}\log 2+\tfrac34\cdot 2\log 2\right)=-\tfrac{\log 2}{16},\\
dq_2&=\tfrac12\left(-\tfrac1{16}+\tfrac34\right)=\tfrac{11}{32},\\
dq_3&=dq_4=0,\qquad dk_j=\tfrac12 dS_j q=(dS_j,0,0,0).
\end{aligned}
$$

这里 $dq_a$ 指这个查询的第 $a$ 个坐标梯度，$dk_j$ 指第 $j$ 把键的整个向量梯度。把多行叠在一起，对 $S=\tau QK^\mathsf{T}+b$ 有

$$
\begin{aligned}
dQ_i&=\tau\sum_jdS_{ij}K_j,& dQ&=\tau\,dS\,K,\\
dK_j&=\tau\sum_i dS_{ij}Q_i,& dK&=\tau\,dS^\mathsf{T}Q,\\
dV_j&=\sum_i P_{ij}G_i,& dV&=P^\mathsf{T}G.
\end{aligned}
$$

取两行查询、四把键、三个键特征。$dS^\mathsf{T}$ 是 $4\times2$，右乘 $2\times3$ 的 Q，才得到 $4\times3$ 的 $dK$。把顺序写反根本乘不起来；全是方阵时却可能躲过形状检查。FA2 v1 第 3 页的次序应按第 7 页算法 2 第 16 行来读；同算法第 4 行的 $D$ 维度应按查询行数读。缩放以本题和初代附录 B.3 为准，不照抄 FA2 第 3 页脚注的 $1/d$。

固定遮罩本身不可导，被遮位置对输入没有贡献。若有限偏置可训练，每个合法位置给偏置的贡献就是 $dS_{ij}$，共享位置再按广播轴相加。输入若还经过别的变换，应继续按该变换传回。

</details>

### 同一把键被读了两次，后一笔能覆盖前一笔吗？

把上面的查询复制成两个查询头，参数取相同数值，但两头共享同一组 K、V。第一个头仍传回 2，第二个改传回 −1。只看第 3 列。第二个头的贡献方向相反，大小是第一个的一半。先算算它们会不会抵消干净。

<form class="rag-reel" id="fa-share" tabindex="-1" aria-labelledby="fa-share-title">
<div class="rag-toolbar">
<strong id="fa-share-title">两个查询头共享第 3 列，梯度写在哪里？</strong>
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
<figure class="diagram" id="fa-share-full" title="两头读同一处，两笔都算"><img src="assets/fa-share.svg" width="480" height="376" alt="键 3 首坐标的两份梯度为 3/4 和负 3/8，值 3 的两份梯度为 1 和负 1/2。合计为 3/8 与 1/2。" /></figure>
<p><strong>两头读同一处，两笔都算</strong>上方是两个不同的查询头。下方只有一个 K 和一个 V 的存放位置。看两头的正负贡献最后怎样合在一起。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-share-1" title="1 / 4　只接第一头"><img src="assets/fa-share-1.svg" width="480" height="376" alt="上游为 2 的头给第三把键的首坐标 3/4，给第三个值 1。" /></figure>
<p><strong>只接第一头</strong>这就是上一幅图的第 3 列。只有这一头，直接写进去没有问题。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-share-2" title="2 / 4　再接第二头"><img src="assets/fa-share-2.svg" width="480" height="376" alt="上游为负 1 的头加入，向同一对位置给出负 3/8 和负 1/2。" /></figure>
<p><strong>再接第二头</strong>两头查询取值相同，所以概率不变。梯度对上游是线性的，第二笔正好是第一笔的负一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-share-3" title="3 / 4　错误地只留最后一笔"><img src="assets/fa-share-3.svg" width="480" height="376" alt="第一头两条路径被截断，只剩负 3/8 和负 1/2。" /></figure>
<p><strong>错误地只留最后一笔</strong>若两个头各写一遍，后面那次覆盖前面，连最终方向都会错。哪一个最后写也不是数学定义的一部分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-share-4" title="4 / 4　两处分别相加"><img src="assets/fa-share-4.svg" width="480" height="376" alt="两头各自汇入共享的键和值，结果为 3/8 和 1/2。" /></figure>
<p><strong>两处分别相加</strong>共享同一项的贡献必须加起来。两份 Q 没有共享，不能顺手也把查询梯度合成一份。</p>
</div>
</div>
</form>

同一头内，$dQ$ 沿键累加，$dK,dV$ 沿查询累加；分组查询注意力（GQA）还要对共享同一组键值的查询头求和。谁先算、在哪里汇合、怎样避免并发覆盖，是实现选择。[L06 资料用写地址区分了这几条路径](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=paper-attention-ownership)。

## 8. 第 2 列被随机丢掉，为什么它的分数还有梯度？

回到一个头和 $G=2$。这一次先正常分完，再做 **dropout**：每列保留概率为一半，恰好保留第 1、3 列，保留下来的权重乘 2。与因果遮罩不同，丢掉的两列**参加过**分母计算。

<form class="rag-reel" id="fa-drop" tabindex="-1" aria-labelledby="fa-drop-title">
<div class="rag-toolbar">
<strong id="fa-drop-title">恢复概率还不够，能把丢弃决定也重放出来吗？</strong>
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
<figure class="diagram" id="fa-drop-full" title="先分八份，再丢再放大"><img src="assets/fa-drop.svg" width="480" height="376" alt="保留第 1、3 列后，有效权重为 1/4、0、1、0。输出 7/2。第 2 列的值梯度为零，分数梯度为负 7/4。" /></figure>
<p><strong>先分八份，再丢再放大</strong>上面是分配时的八份，下面是实际送去乘值的十个八分之一。被挡住的两列没有把份额再分给别人。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fa-drop-1" title="1 / 5　先照常做 softmax"><img src="assets/fa-drop-1.svg" width="480" height="376" alt="原概率为 1/8、2/8、4/8、1/8，四列都参与分母。" /></figure>
<p><strong>先照常做 softmax</strong>这一步和没有 dropout 完全一样。被随机丢掉的列还不是禁止读取的列。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fa-drop-2" title="2 / 5　丢掉第二和第四列"><img src="assets/fa-drop-2.svg" width="480" height="376" alt="第 2、4 列暂时清零，留下 1/8 和 4/8。" /></figure>
<p><strong>丢掉第二和第四列</strong>叉号是这一次抽中的丢弃位置。保留下来的两项共五份，下一步按保留概率补偿，不是除以五。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fa-drop-3" title="3 / 5　保留的两列各放大两倍"><img src="assets/fa-drop-3.svg" width="480" height="376" alt="第 1 列变成 2/8，第 3 列变成 8/8，合计 10/8。输出 7/2。" /></figure>
<p><strong>保留的两列各放大两倍</strong>权重和可以超过 1。用 1/4 乘 2，另加 1 乘 3。这次输出不是普通的凸组合。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fa-drop-4" title="4 / 5　反向若换了一组位置"><img src="assets/fa-drop-4.svg" width="480" height="376" alt="若改留第 2、4 列，有效权重变成 0、4/8、0、2/8，得到另一输出 1。" /></figure>
<p><strong>反向若换了一组位置</strong>即使 L 没变，新抽的一组也不对应实际前向。它会把值梯度送到完全不同的两列。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="fa-drop-5" title="5 / 5　按原决定把梯度送回来"><img src="assets/fa-drop-5.svg" width="480" height="376" alt="恢复第 1、3 列；第 2、4 列没有值梯度，却仍有负的分数梯度。" /></figure>
<p><strong>按原决定把梯度送回来</strong>原输出乘 2 给出基准 7。第二列的概率梯度为 0，减去 7 后仍要乘它丢弃前的概率 1/4。</p>
</div>
</div>
</form>

<details>
<summary>把固定丢弃样本也算一遍：哪些式子要变，哪些不变？</summary>

用 $R$ 表示这次抽样的逐元素乘数。保留概率 $r>0$，留下来乘 $1/r$，丢掉乘 0。令 $P'=P\odot R$，$O=P'V$。对丢弃前的 $P$ 求导时，乘数要再用到一次：

$$
dV=(P')^\mathsf{T}G,\qquad dP=(GV^\mathsf{T})\odot R,\qquad
D_i=\sum_j P_{ij}dP_{ij}=\langle G_i,O_i\rangle.
$$

$D$ 的点积写法没变，但必须用这次实际输出。softmax 这一步仍然用丢弃前的 $P$。代入 $R=(2,0,2,0)$：

$$
\begin{aligned}
P'&=(1/4,0,1,0),& O&=7/2,\\
dP&=(8,0,12,0),&D&=7,\\
dS&=(1/8,-7/4,5/2,-7/8),&dV&=(1/2,0,2,0).
\end{aligned}
$$

比如第 2 列的值没有被读，改变它不会影响这次输出；提高它的分数却会挤走第 1、3 列的权重。所以 $dV_2=0$ 而 $dS_2=-7/4$。这时 $dS$ 仍应加成零。若错用另一份乘数 $(0,2,0,2)$ 而保留原输出，$\sum_jP_jdP_j$ 变成 2，和原来的 $GO=7$ 不符。

反向可以保留丢弃决定，也可用能精确重放它的随机数状态。只说「种子相同」不够，偏移、消耗顺序和元素到随机数的映射都要对上。[对照 L06 资料里的遮罩和 dropout](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=drop-mask)。

</details>

## 9. 合上公式，试着拆穿六个错误答案

<details>
<summary>最大分数上升 log 4，旧分子乘 4，旧分母除以 4？</summary>

两个都乘 $e^{-\log 4}=1/4$。只改其中一项，拿全 1 的值马上能发现问题。[回看两根等长的条](#/c/stanford-cs336-2026/lec/ext05?v=notes&section=fa-constant)。

</details>

<details>
<summary>两块列数一样，保存两个局部均值就够了？</summary>

不够。B 的份数从 5 翻到 10，局部均值仍是 3.6，整行答案却从 $18/8$ 变成 $36/13$。还要保留共同尺度下的权重。

</details>

<details>
<summary>忘了 Q、K 和位置，只存最终 LSE，就能找回概率？</summary>

LSE 只给分母。互换第 1、3 列的分数不改变 LSE，却把它们的概率对调。还要能按同样约定重建每个分数；有 dropout 时还得另行恢复本次丢弃决定。

</details>

<details>
<summary>这一块全被遮住，照常减一次最大值就好？</summary>

全为负无穷时会出现未定义的相减。空块不动已有记录；若扫完整行也没有合法键，先问调用方约定，不能套普通公式。[回看先读空块](#/c/stanford-cs336-2026/lec/ext05?v=notes&section=fa-empty)。

</details>

<details>
<summary>每行 dS 的和都是零，是否就能放过整个反向？</summary>

不能。漏乘点积缩放不会改变此前的 $dS$，却会弄错 $dQ,dK$。还应检查形状不相等的输入、遮罩边界、共享头的累加，以及与独立整行计算的差别。

</details>

<details>
<summary>在线合并和重算都推对了，就能断言 GPU 版本更快？</summary>

代数没有检查地址、尾块、并发写入、同步或存储精度。即使这些都对，也还得看省下的读写与新增的重算谁更花时间。转到[专题 6：提交结束和计算完成之间](#/c/stanford-cs336-2026/lec/ext06?v=notes&section=trace-clock)。

</details>

## 来源与阅读定位

- Tri Dao、Daniel Y. Fu、Stefano Ermon、Atri Rudra、Christopher Ré，[*FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness*](https://arxiv.org/pdf/2205.14135v2)，arXiv:2205.14135v2，2022。§§2.2、3.1，附录 B.1–B.2，B.3 的缩放、遮罩、丢弃定义，B.4 的两条重算观察及算法 4。初代保留的行统计见[L06 资料](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=running-mass)。
- Tri Dao，[*FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning*](https://arxiv.org/pdf/2307.08691v1)，arXiv:2307.08691v1，2023。§§2.2–2.3、3.1.1–3.1.2，含算法 1–2、因果与 MQA/GQA 段。第 3–7 页的符号按行定义校读，原式与推导的区别见[L06 资料：两种保存方式](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=late-scale)。两篇均在 L06 精读；A2 推荐阅读，具体小节由编者选取。
- PyTorch Contributors，[Numerical accuracy，2.9](https://docs.pytorch.org/docs/2.9/notes/numerical_accuracy.html)：开头、批处理与切片、极值及线性代数非有限值说明；不据此推断某个注意力后端的全遮行为。
- Percy Liang，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 6 讲。上文两处区间是原讲英文字幕的主题定位，取整到秒，不是本专题的时间轴或换页时刻。四键例、额外向量、反例和图解为自拟。[公共资料与作业政策](#/c/stanford-cs336-2026)。
