---
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · Lecture 4: Attention Alternatives
video: Stanford Online · cKSwj_qZ8Jg · 1:26:20
license: 盘点情境、计算和图解为编者自拟。课程和论文归各自作者。
status: 数值是机制反例，不是模型实测。讲述区间按当季单视频英文字幕取整，原页和画面定位分开见中文译稿。
---

# 东库改成七件，模型怎么读出了九件？

**东库 2 件。西库 5 件。东库改成 7 件。问：东库现在有几件？**

一个很省空间的模型答 **9**。它没认错“东库”，也没漏读最后一句。恰恰相反，两句关于东库的消息它一条也没忘。错在哪一步？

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

<form class="rag-reel" id="ledger" tabindex="-1" aria-labelledby="ledger-title">
<div class="rag-toolbar">
<strong id="ledger-title">盘点簿上，改成和再加是同一个动作吗？</strong>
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
<figure class="diagram" id="ledger-full" title="两种读数"><img src="assets/diagrams/ledger.svg" width="464" height="410" alt="三条记录依次是东 2、西 5、东 7。累加得到东 9 西 5，改写得到东 7 西 5。" /></figure>
<p><strong>先别急着删旧记录</strong>左边是东库，右边是西库。上排每次都加进去，下排遇到新盘点就替换。前两条消息能分辨它们吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ledger-1" title="1 / 4　第一条只写东库"><img src="assets/diagrams/ledger-1.svg" width="464" height="410" alt="第一条记录进入，两种表都是东 2 西 0。" /></figure>
<p><strong>两张表都从零开始</strong>东库记 2，西库还没收到消息。这一步不管用加法还是替换，存下来的都是同一对数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ledger-2" title="2 / 4　第二条只写西库"><img src="assets/diagrams/ledger-2.svg" width="464" height="410" alt="西库条形长到 5，东库两条均停在 2。" /></figure>
<p><strong>两个库没有互相串账</strong>西库记 5。每个库都有自己的位置，读东库时不会把西库那 5 件也带上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ledger-3" title="3 / 4　第三条写到同一个地方"><img src="assets/diagrams/ledger-3.svg" width="464" height="410" alt="上排东库 2 与 7 相接，下排只有新的 7，西库仍为 5。" /></figure>
<p><strong>两条关于东库的消息挤在一起</strong>上排把 7 接在 2 后面，得 9。下排拿走旧的 2，整段换成 7。西库一栏始终没变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ledger-4" title="4 / 4　拿同一把钥匙读两张表"><img src="assets/diagrams/ledger-4.svg" width="464" height="410" alt="查询框圈住东库列，两个输出分别为 9 与 7，西库不参与。" /></figure>
<p><strong>错发生在写入时</strong>问题相同，读的都是东库那一格，取出的数却不同。若写的真是“再到货 7 件”，这次反而该选上排。</p>
</div>
</div>
</form>

把每句话临时当成一格，一个格子算一个词元（token）。前三格是记录，第四格是提问。真实分词不会自动把整句压成一个词元，模型也没有预装的“东库”栏。我们主动给它两格记忆，是为了能看清每一笔怎么算。

接下来要分两次做决定。**处理提问时，怎样取得历史？拿到信息后，又调用哪些参数来加工？** 第一个决定在注意力层，第二个常在前馈层。让模型少看几条记录，和让模型少用几组参数，不是同一笔节省。

## 1. 只留两格记忆，能代替全部历史吗？

先把“东库改成 7”误读为“东库又来了 7”。第一种算法拿两格数走完全程。东的键是 `(1, 0)`，西的键是 `(0, 1)`。键决定往哪里写，值决定写多少。于是三次写入分别是 `(2, 0)`、`(0, 5)`、`(7, 0)`，相加就是 `(9, 5)`。查询 `(1, 0)` 只读第一格，得到 9。

也可以不维护这两格。把提问和三把键逐个比较，匹配分依次是 **1、0、1**。照这个分量去取值，算出 **1 × 2 + 0 × 5 + 1 × 7 = 9**。换了计算顺序，答案一点没变。这就是最朴素的**线性注意力**能写成递推的原因。

可它不是原来那套 softmax 注意力。只要用非负、总和为一的份额去平均 2、5、7，**还没有做输出投影时**，怎么也不可能得到 9。更别说模型能不能自动理解“改成”。把 1、0、1 变成份额，也没给新旧两条东库记录排先后。

[讲述 05:16–09:55：括号怎样移动](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p04) · [20:49–21:37：学生追问哪一步有损](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=eq-qa) · [第 3 讲：softmax 的份额是怎样算的](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)

<details>
<summary>从三个匹配分推到任意宽度：哪两行精确相等？</summary>

每个位置的查询 $q_t$、键 $k_t$ 是长 $d_k$ 的列向量，值 $v_t$ 长 $d_v$。按行叠成 $Q,K,V$。没有遮挡且去掉 softmax 后，矩阵乘法结合律给出

$$
(QK^\top)V=Q(K^\top V).
$$

左边的中间表是 $T\times T$，右边是 $d_k\times d_v$。忽略共同的投影，乘加主项从 $T^2(d_k+d_v)$ 变为 $2T d_kd_v$。宽度固定才叫对长度线性；短序列下右边未必更省。也不能跨过 softmax 移动括号。

当第 t 格只能读到自己，不能用全段统一的右括号。每格用自己的前缀，从 $S_0=0$ 起：

$$
\begin{aligned}
S_t&=S_{t-1}+k_t v_t^\top,\\
y_t^\top&=q_t^\top S_t
=\sum_{i\le t}(q_t^\top k_i)v_i^\top.
\end{aligned}
$$

本例第四格只提问，不增加库存，令它的值为零。若所有位置都定义为**严格只读过去**，就得先读 $S_{t-1}$ 再更新。训练时可把逐行配对写成 $(QK^\top\odot M)V$，这里的 $M$ 是允许为 1、禁止为 0 的乘法遮挡，和 softmax 前加负无穷的遮挡不同。

有些线性方法还先做特征映射，把相似度写成两份特征的内积；要做归一化还得维护键特征之和，并处理分母为零。固定特征维数、能复用前缀是得出线性量级的条件。没有哪一步说明固定维数就能精确表示任意 softmax。

</details>

<details>
<summary>“只留两格”省的是哪部分内存？</summary>

<figure class="diagram" id="two-stores" title="同一个新位置，追加记录或更新固定表"><img src="assets/history-state-tradeoff.svg" width="780" height="430" alt="上半部逐位置存键和值，第 4 格到来时追加；下半部每次只把一张固定大小的表传给下一步。两种算法所留信息不同。" /></figure>

固定模型和精度，一个头在增量推理时，逐位置保持键值的逻辑载荷是 $T(d_k+d_v)$ 个数；递推只传一张 $d_kd_v$ 个数的表，每步读写主项也是 $O(d_kd_v)$。取 $d_k=d_v=64$，32 个位置时两边恰好都是 4,096 个数。再短一点，固定状态反而大。实际状态若用更高精度，按字节算的交点还会变。

这里只比一种层保留的历史。训练反向用的中间量、分块工作区、模型权重都不在内。不同词序也可能压成相同的表：东 2 后改 7 与东 7 后改 2，累加都给 9。只凭这张表，之后再厉害的读出函数也不能同时答对两种盘点。这才是信息丢失的可检验例子。

</details>

## 2. 要改东库，能不能把整张表先清零？

旧表是 `(2, 5)`。现在有条消息“东库改成 7”。如果把整张表清空再写 7，问东库就答对了。**马上再问西库呢？**

<form class="rag-reel" id="keep-write" tabindex="-1" aria-labelledby="keep-write-title">
<div class="rag-toolbar">
<strong id="keep-write-title">一次盘点里，有两道不同的门</strong>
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
<figure class="diagram" id="keep-write-full" title="三种要求"><img src="assets/diagrams/keep-write.svg" width="464" height="410" alt="旧表 2 和 5，目标 7 和 5；整表清空后写会丢西库，定向改写能保留西库。" /></figure>
<p><strong>保留多少，改哪一格</strong>目标是东变 7、西留 5。淡色轮廓记着两格的目标长度。每步都从同一张原表重新试。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-write-1" title="1 / 4　整张清零再写"><img src="assets/diagrams/keep-write-1.svg" width="464" height="410" alt="旧表的两条都消失，结果为东 7 西 0。" /></figure>
<p><strong>清掉的恰好太多</strong>把旧表的两个数都乘零，再把东库写成 7。第一格对了，第二格也被清成了零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-write-2" title="2 / 4　不许写，但只保留一半"><img src="assets/diagrams/keep-write-2.svg" width="464" height="410" alt="两根条都缩短一半到 1 和 2.5，没有新段。" /></figure>
<p><strong>关上写入门不会阻止衰减</strong>只保留旧表的一半，再拒绝本次写入。结果是东 1、西 2.5。拒绝新消息不表示原封不动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-write-3" title="3 / 4　只修差额的一半"><img src="assets/diagrams/keep-write-3.svg" width="464" height="410" alt="东库保留 2，接上 2.5 到 4.5；西库 5。" /></figure>
<p><strong>先看还差多少</strong>旧表全留。东库离目标差 5，只补一半就是 2.5，所以新读数是 4.5。西库没动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-write-4" title="4 / 4　把差额补齐"><img src="assets/diagrams/keep-write-4.svg" width="464" height="410" alt="东库 2 加校正量 5 达到 7，西库仍在 5。" /></figure>
<p><strong>纠正而不是追加</strong>保留旧表，足额补上东库差的 5。这回两个库都和目标轮廓重合。</p>
</div>
</div>
</form>

**保留门**回答“以前的东西留多少”。把旧表的每一项乘上同一个数，再加入这一次的键值，是课堂解释 Mamba-2 的切入点。取零能快速忘记整个旧场景，取一就完整保留旧表。若只想改东库，一把尺子同时缩短两个库就太粗了。

**定向改写**先拿当前键试读，算出“本来该是多少，实际还差多少”，只沿着这把键补差额。再配一道**写入门**，决定补多少。这是 Gated DeltaNet 的关键。若消息说“整个仓库换租户”，整表清除有用；若说“东库重新盘点”，更需要按方向修正。

为什么这里能完全不碰西库？因为两把键恰好彼此垂直。把西库的键里掺一点东库方向，改东库就可能连西库一起改掉。[资料 §1：量出相似键之间的误伤](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=tilt) · [讲述 11:12–18:21：遗忘、拒写和投影限制](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p09)

<details>
<summary>按课件写法展开：为什么要先衰减，再读旧值？</summary>

用 $\gamma_t$ 表示保留比例，用 $\beta_t$ 表示写入强度。先按课堂简化式看 Mamba-2：

$$
S_t=\gamma_t S_{t-1}+k_tv_t^\top,\qquad
y_t^\top=q_t^\top S_t+v_t^\top D.
$$

这里 $\gamma_t$ 由输入决定；解释为比例时假定在 0 到 1 之间。右端的 $v_t^\top D$ 是当前值直达输出的路径，不会再存一次。完整模型还涉及参数化、投影等。

再看 Gated DeltaNet 的状态。先算衰减后的表 $B$，从 B 读旧值然后纠正：

$$
\begin{aligned}
B&=\gamma_t S_{t-1},\\
S_t&=B+\beta_t k_t(v_t^\top-k_t^\top B)\\
&=\gamma_t(I-\beta_t k_tk_t^\top)S_{t-1}+\beta_t k_tv_t^\top.
\end{aligned}
$$

取 $k=(1,0)^\top$，东库变成 $2\gamma+\beta(7-2\gamma)$，西库变成 $5\gamma$。本例 $\gamma=\beta=1$ 才得到 $(7,5)$。若先读出 2 再对旧表减半，足额补 5 只到 6；应先读减半后的 1，再补 6。

当 $\|k\|=1$、$\beta=1$ 时，$I-kk^\top$ 是去掉键方向的正交投影。一般键长下残差会乘上 $\beta\|k\|^2$，可能补过头。图中的零和一是为了看清边界取的极限，不是说真实模型的平滑门总能精确取到端点。[原讲对直通项的补答](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=eq-qa)。

</details>

<details>
<summary>既然有上一步，怎么还能并行训练？</summary>

把写表看成一张指令卡：先让旧表左乘某个矩阵，再加一份新内容。若这两项由本层各位置输入预先算出，合并两张卡时并不需要知道第一张卡执行完的状态：

$$
(A_2,B_2)\circ(A_1,B_1)=(A_2 A_1,\ A_2 B_1+B_2).
$$

这是函数复合，有结合性，**顺序不能调换**。可以合并短段、并行算前缀，或只把每段边界的表传给下一段。若门值非要先读上一步的表，预先填卡这一步就不成立。即使能合并，直接乘稠密转移矩阵也可能太贵。[资料 §2：在一块里算完两笔校正](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=block)。

</details>

## 3. 改写答对了“现在”，却没法回答“最初”

再问一句：**东库第一次盘点是多少？** 改写后的 `(7, 5)` 已经没有那个 2。想让两类问题都能问，一个办法是保留一部分能直接回查历史的层。MiniMax、Nemotron、Qwen 的课堂例子有个共同点：便宜的层占多数，但完整注意力没有消失。用哪种便宜层、间隔几层，都可以变。

另一个办法是把原记录留下来，每次只挑很少几条细读。好比先扫目录，再取原单。DeepSeek Sparse Attention（DSA）里的目录不是免费查的：每个问题还要对可见位置逐个算一个便宜分数。它挑的是**位置**，不是专家。

先猜一下：四个位置都要各做一次查询，允许读自己。每行最多精读两个位置。贵的读取一共有 4 次、7 次，还是 8 次？

<form class="rag-reel" id="sieve" tabindex="-1" aria-labelledby="sieve-title">
<div class="rag-toolbar">
<strong id="sieve-title">每行各挑两格，先为哪十格付费？</strong>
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
<figure class="diagram" id="sieve-full" title="一格是一对查询和键"><img src="assets/diagrams/sieve.svg" width="464" height="410" alt="四行可见格依次为 1、2、3、4，共十对；正式读取各行最多两格，共七对。" /></figure>
<p><strong>从上往下数每行的候选</strong>行是提问的位置，列是可以查的记录。斜线右边的未来不能碰。框里写的是第四行的便宜分数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sieve-1" title="1 / 4　先把合法的都比过"><img src="assets/diagrams/sieve-1.svg" width="464" height="410" alt="下三角十格出现初筛圆点，最后一行分数为 4、1、6、0。" /></figure>
<p><strong>便宜比较也要做十次</strong>每个查询都先扫过自己这行的历史。第四行包括自己，这个提问格的索引分特意设成零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sieve-2" title="2 / 4　只保留每行前两名"><img src="assets/diagrams/sieve-2.svg" width="464" height="410" alt="精读名单分别为 1；1 和 2；2 和 3；1 和 3。最后一行读东 2、东 7。" /></figure>
<p><strong>第一行凑不出两位</strong>现在数实心格：1、2、2、2，共 7。第四行留下东库的两张单，分别是第 1 格和第 3 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sieve-3" title="3 / 4　把上限从二降到一"><img src="assets/diagrams/sieve-3.svg" width="464" height="410" alt="每行只有一个实心格，第四行仅选第三格，初筛仍有十个点。" /></figure>
<p><strong>还能压到四对</strong>每行只留赢家，第四行的 6 分对应东库新单。初筛仍然做了十次，第一张东库单不再能被这一行直接读到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sieve-4" title="4 / 4　恢复二选，故意让目录排错"><img src="assets/diagrams/sieve-4.svg" width="464" height="410" alt="第四行入选格从第三列移到第二列，新东库记录被划掉；总精读恢复七对。" /></figure>
<p><strong>重读也找不回漏选的新单</strong>最后一行改成 4、3、2、0。取前二只能看见第 1、2 格。后面算得再精，也读不到缺席的第 3 格。</p>
</div>
</div>
</form>

答案是 **7**。第一行只有自己，后面三行各挑两个。第四行挑到了两条东库记录，也还没算完。索引分只用于决定谁入场；正式注意力才决定各取多少。假设旧单拿一份、新单拿三份，读回的是 `(2 + 3 × 7) ÷ 4 = 5.75`。**入选正确不等于权重正确，更不是直接把标量当作模型最后的文字答案。**

对“最初”这个不同的问题，查询也应该跟着改，让旧单有机会入选。只要目录把它漏掉，这一层就不能靠细读补救。课堂的一个训练办法是先正常做短文本预训练，再在扩长阶段教索引器和模型配合；不能把它理解成给成品模型随手删掉一些键。

[22:52–27:30：先筛再读](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p12) · [27:30–29:58：索引也要平方，为什么还快](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=dsa-qa) · [资料 §3：把“最初那条”藏在不同干扰里](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=needle)

<details>
<summary>算到长序列：两阶段、混合架构、追加一个词，各怎么算？</summary>

下三角含对角线。若上限 $k\le T$，初筛配对数 $N$ 和第二阶段配对数 $R$ 为

$$
N=\frac{T(T+1)}2,\qquad
R=\sum_{t=1}^T \min(k,t)=Tk-\frac{k(k-1)}2.
$$

上限比历史还长时 $R=N$。只追加最后一个查询，新增的才是 $T$ 与 $\min(T,k)$。图中可把前三行候选分依次设为 `(1)`、`(1, 3)`、`(1, 2, 4)`。对每个查询独立挑选，不是取出一个固定的 $k\times k$ 矩阵。

把每对初筛成本记作 $c_I$、每对正式注意力成本记作 $c_A$，近似工作量是 $c_I N+c_A R$，还没算挑前 k、收集和搬运。与全做正式注意力比，本例光在这两项上就要 $10c_I+7c_A<10c_A$，即 $c_I<0.3c_A$ 才省。降低索引头数、维度、精度有助于缩小这里的成本，但漏选风险和算子实现也得测。

另一条混合路线，若固定层数中有比例 $p>0$ 做完整注意力，其余为线性层，主项仍含 $a(1-p)T+bpT^2$。七比一大幅减少完整层，不会让二次项消失。只看窗口则要检查远处能否逐层传来；FlashAttention 改善同一算子的搬运，不替你改变读哪些位置。参见[第 3 讲窗口传播](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)与[第 6 讲](#/c/stanford-cs336-2026/lec/lec06?v=notes)。

</details>

## 4. 四个格子都要加工，必须经过同一套参数吗？

第四格已经取到了有关东库的特征。接下来前馈网络（FFN）要加工这一格，不能自己再去翻旧单。可以准备多套不同的 FFN，给每个词元挑其中几套。这就是**混合专家**。在这里，专家是参数，不是放着某一段库存记录的抽屉。

给四个位置相同的预算：每个位置最多做两小块前馈计算。把一套大的切成两块小的。如果有八个小块，固定一块让所有人都用，会少掉多少种选择？

<form class="rag-reel" id="experts" tabindex="-1" aria-labelledby="experts-title">
<div class="rag-toolbar">
<strong id="experts-title">总共八格权重，每次只用两格</strong>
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
<figure class="diagram" id="experts-full" title="同预算下的三种切法"><img src="assets/diagrams/experts.svg" width="464" height="410" alt="四个大专家选一有 4 种，八个半宽专家选二有 28 种，一个共享加七选一有 7 种。" /></figure>
<p><strong>同样的两格，搭配可不一样</strong>每小格代表相同的权重数量。八格中有两格着色，连线表示当前词走的路径。下方比较三种切法各有多少种搭配。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="experts-1" title="1 / 4　四个大专家，选一个"><img src="assets/diagrams/experts-1.svg" width="464" height="410" alt="八小格被框成四组，第二组的两格同时激活。" /></figure>
<p><strong>两个小格绑在一起</strong>先让第四个词走第二个大专家。一次用两格，整层有四种候选路径。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="experts-2" title="2 / 4　拆成八个小专家"><img src="assets/diagrams/experts-2.svg" width="464" height="410" alt="大框拆开，第三格和第六格被连到同一个词。" /></figure>
<p><strong>打破原来的配对</strong>现在选第 3、6 格也可以。两格仍然只算两格，但不计次序和重复，共有 28 种搭配。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="experts-3" title="3 / 4　把第一格留作共享"><img src="assets/diagrams/experts-3.svg" width="464" height="410" alt="第一格走固定旁路，第六格经过路由，总激活两格不变。" /></figure>
<p><strong>只剩一个可变名额</strong>共享的第 1 格每次都要用。这次再选第 6 格。可变的这一格只能从余下七个里挑。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="experts-4" title="4 / 4　换下一个词"><img src="assets/diagrams/experts-4.svg" width="464" height="410" alt="共享一号保持原位，条件分支从第六格移动到第八格。" /></figure>
<p><strong>共享的格子不用再挑</strong>让另一个词挑第 8 格。原来第 6 格的线收走了，第 1 格仍接着。共享占掉的是真实的计算预算。</p>
</div>
</div>
</form>

四选一有 4 种。拆成八选二，先挑一个有 8 种，下一位剩 7 种，次序相反算重复，得到 28 种。拿出一位共享，另七位只挑一位，剩 **7 种**。换来的是通用加工有了固定去处，不必让多位专家重复学。它是否值得少掉这些组合？[两组消融对共享收益并不一致](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p33)（55:43–57:01）。组合数也不是模型能力的直接测量。

拆开以后每位专家变窄了，路由分数却要算更多个，小矩阵和分派也可能变多。只有先交代总参数、每词执行多少、这一批覆盖多少位，才知道“省”指什么。

<details>
<summary>八个专家选两个，再加八个，内存和计算各变多少？</summary>

把每个小专家的参数数记作 $P_e$，候选数 E，每次选 k 个。共享专家参数合计 $P_s$，路由器 $P_r$，其余骨干 $P_b$。采用“用到的模块计入”的近似口径，有

$$
\begin{aligned}
P_{\rm total}&=P_b+P_s+EP_e+P_r,\\
P_{\rm active}&\approx P_b+P_s+kP_e+P_r.
\end{aligned}
$$

把 E 从 8 改到 16、每个仍一样大、k 保持 2：**路由专家库**翻倍；每词的**专家乘加主项**没变。整个模型不一定翻倍，路由器那张打分表也得随 E 变大。嵌入查表、共享参数和投影不能全用同一倍数折算成 FLOPs。

换成四个位置依次选 `(1,2)`、`(3,4)`、`(5,6)`、`(7,8)`，没有哪个位置选了八个，却整批把八个全用到了。某一次没用到的专家仍要存着；训练时优化器的长期状态也不能按单词激活比例一刀砍掉。[回看 35:27–36:55 的四选一](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p15)。

</details>

## 5. 每个词选第一名，与每位专家挑两个人，是一回事吗？

先把候选缩成甲、乙两位。盘点的四个位置仍是东 2、西 5、东 7、问东。每个位置拿自己当前那排特征，跟两位专家各算一个内积。以下是自拟的**原始分**，还没有换成概率。假设每位专家只接两个位置，你会把哪一个从甲挪给乙？

<form class="rag-reel" id="dispatch" tabindex="-1" aria-labelledby="dispatch-title">
<div class="rag-toolbar">
<strong id="dispatch-title">甲乙各两个名额，谁该换队？</strong>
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
<figure class="diagram" id="dispatch-full" title="检查有没有一列空着"><img src="assets/diagrams/dispatch.svg" width="464" height="410" alt="甲行 9、6、5、1；乙行 8、2、1、7。全局可行分配为甲收二三，乙收一四。" /></figure>
<p><strong>四次选择不一定覆盖四个词</strong>每个小格里的数是把这一列交给这一行的收益。实心框是入选。想让每列恰好一个、每行恰好两个。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dispatch-1" title="1 / 4　每列独立挑一个"><img src="assets/diagrams/dispatch-1.svg" width="464" height="410" alt="逐列挑最大值，甲得一二三，乙得四，负载 3 比 1。" /></figure>
<p><strong>甲收到三份</strong>前三列甲都比较高，最后一列乙更高。每个词都有去处，可甲的名额不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dispatch-2" title="2 / 4　改成每行挑两个"><img src="assets/diagrams/dispatch-2.svg" width="464" height="410" alt="逐行取前二，第一列有两个圈，第三列留空，两行负载同为二。" /></figure>
<p><strong>队伍一样长，第三个词却落空</strong>甲最喜欢 1 和 2，乙最喜欢 1 和 4。第一格被挑两次，第三格没人要。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dispatch-3" title="3 / 4　把第三格塞进乙队"><img src="assets/diagrams/dispatch-3.svg" width="464" height="410" alt="甲收一二，乙收三四，四列各有一个入选，总分 23。" /></figure>
<p><strong>这是一种可行解</strong>先保留甲的前两份，再让乙拿 3、4。总分是 9 加 6 加 1 加 7，得到 23。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dispatch-4" title="4 / 4　让最不吃亏的那一格换队"><img src="assets/diagrams/dispatch-4.svg" width="464" height="410" alt="第一列的框下移，第三列上移；甲得 6 和 5，乙得 8 和 7，共 26。" /></figure>
<p><strong>只牺牲一分</strong>第一格从甲 9 换到乙 8，第三格回甲拿 5。总分变成 26；现在每个词、每位专家都满足约束。</p>
</div>
</div>
</form>

单看甲，第一列分最高，最舍不得放。可拿它去乙只少 1 分，第二、三列去乙各少 4 分。若要从三人里挪一个，第一列反而最合算。这是**全局指派**和各自选最好的差别。它解的是给定评分下的约束问题，不等于知道没执行的专家实际会算得多好。

图里按同一张原始分表比较，真实路由还要指定沿哪条轴做归一化。常见的是词元自己选前 k（token choice），易于控制每词调用量；反过来是专家选词（expert choice），易于控制专家队长。哈希能固定分派，省去学习选择的过程，却不能随当前表示那样灵活地改主意。全局求解则有额外计算和在线组批代价。[讲述 48:16–52:57：三类分配与路由基线](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p27)。

### 不可微的是名单，还是名单上的数？

把第四格交给甲，乙没被调用。训练时，没有乙这次加工得好不好的对照；乙的前馈参数也拿不到**这个词**通过这条支路的任务梯度。但路由器未必学不到。假设甲返回 8，甲的门权重是 0.75，支路就贡献 6。把权重加一点，贡献跟着变，损失就有路传回来。

如果先选了甲，再只在甲一个人中分配百分之百，权重恒为 1。这条学习路径反而没了。**同样写着 top-1，关键是在哪一群人里算分母。** [资料 §4：沿两条路径追到未选者的分数](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=switch-gate) · [58:27–63:13：强化学习、噪声与经验办法](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p36)。

<details>
<summary>只在固定名单这一小段内，写出可导的部分</summary>

设 $z_i=w_i^\top x$，$p_i=\operatorname{softmax}(z)_i$，$I$ 是无并列的前 k 名。令 $a_i$ 为某个专家输出坐标。先归一化再选，$y=\sum_{i\in I}p_i a_i$。只改变路由分数时，

$$
\frac{\partial y}{\partial z_j}=p_j\bigl(\mathbf 1[j\in I]a_j-y\bigr).
$$

未选时第一项为零，不需要真的计算 $a_j$。分母仍与它的分数有关，所以第二项可能非零。若先选再在名单里归一化，只在名单内使用同一形式，名单外的分数局部导数为零。边界发生换人时，不能靠这个局部导数算出跨过去的收益。损失还要乘上游导数；路由向量、专家权重和输入表示是三个不同的求导对象。参见[链式法则](#/c/stanford-cs336-2026/lec/bridge03?v=notes)。

</details>

## 6. 专家没变，换个摆法，哪台机器要等？

再给四个位置各派两位专家。前三个位置都选 A、C，第四个选 A、D。八次调用，A 得四次，B 一次都没得到，C 三次，D 一次。**两台机器能不能恰好一样忙，而且仍有一个专家完全没得到训练？**

<form class="rag-reel" id="pressure" tabindex="-1" aria-labelledby="pressure-title">
<div class="rag-toolbar">
<strong id="pressure-title">八次分派，两台机器</strong>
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
<figure class="diagram" id="pressure-full" title="同一份名单，换两个座位"><img src="assets/diagrams/pressure.svg" width="464" height="410" alt="专家 A、B、C、D 的负载为 4、0、3、1；AB 与 CD 各四份，AC 与 BD 为七比一。" /></figure>
<p><strong>先数行，再数机器</strong>上面四行是各个专家的工作，下方两条是设备合计。这里每份工作一样大，只比较计算次数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pressure-1" title="1 / 4　先来三条盘点"><img src="assets/diagrams/pressure-1.svg" width="464" height="410" alt="A 和 C 各有三个格，分别在一号机和二号机；两台各三。" /></figure>
<p><strong>总共六次调用</strong>三条记录每条找 A、C。A 和 C 一人三次，当前它们分在不同机器上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pressure-2" title="2 / 4　第四格来提问"><img src="assets/diagrams/pressure-2.svg" width="464" height="410" alt="A 增到四，D 增到一，AB 与 CD 都是四。" /></figure>
<p><strong>设备平衡，B 仍空着</strong>这次给 A 和 D 各添一格。AB 合计四格，CD 也四格。只监控设备会漏掉 B 的饥饿。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pressure-3" title="3 / 4　把 B 和 C 交换设备"><img src="assets/diagrams/pressure-3.svg" width="464" height="410" alt="同样四行，C 改属一号，B 改属二号，两条设备总量变成 7 和 1。" /></figure>
<p><strong>只搬权重，名单不动</strong>现在一号机上的 A、C 合计七份；二号机上的 B、D 只有一份。两台要一起结束，短队得等长队。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pressure-4" title="4 / 4　试一份更均匀的名单"><img src="assets/diagrams/pressure-4.svg" width="464" height="410" alt="每位专家两次，两台机器各四份；前后名单已经不同。" /></figure>
<p><strong>忙闲改善，选择也变了</strong>仍按 AC、BD 放。四个词改选 AB、CD、AD、BC，各专家两次，两台各四次。能否保持原来的效果，单靠这张图答不了。</p>
</div>
</div>
</form>

把 A、B 放一处，C、D 放一处，就是 **4 比 4**。设备均衡不推出专家均衡。反过来，若专家一样大、每台放的个数相同且每个专家的工作量真相等，设备上的这项工作自然相等。把专家硬逼到完全均匀却可能让合适的词去错地方。于是有些设计既轻轻惩罚专家失衡，又单独约束最慢的设备。

还有正反馈：一个专家稍微领先，得到更多例子，练得更好，下次更容易入选；另一个可能越发没人找。Switch 用一批词的**硬分派频率**和**软概率份额**共同施加压力。V3 则会把过忙专家下次的挑选分往下调，但不把这份偏置加进它最终的贡献。

[63:13–69:51：拿掉均衡的后果](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p43) · [70:21–71:39：专家真的有职业吗](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=expert-qa) · [资料 §6：频率、概率与更新方向](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=balance) · [资料 §7：V3 偏置加在哪里](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=bias)

<details>
<summary>有两台机器以后，还要付多少通信？</summary>

设四格原来都在一号机，AB 在一号、CD 在二号，每格都要调用一个远端专家。一份表示有 8 个数，每数 2 字节。逐份发送，回传同宽结果，不计协议和路由索引：四份去、四份回，共 $4\times2\times8\times2=128$ 字节。若先投到 2 个数，远端也返回 2 个数，本地再投回，载荷成了 **32 字节**。投影本身要花计算，压缩也可能损失表达能力。

这是简化的前向载荷，不是整个并行系统的通信量。多个目的专家在同一处时能否合并发送、链路快慢、反向通信、内存对齐和调度都会影响实测。共享专家若复制到本机可以省这部分跨机搬运，但副本占存储。聚合同一专家的输入做块稀疏矩阵乘法，改的是本地执行效率。[讲述 71:39–75:08](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p46)。

</details>

### 同样是“路由坏了”，先查哪一个量？

| 现象 | 先看什么 | 这一步查不出来什么 |
| --- | --- | --- |
| 某位专家一直没人选 | 分派次数、门概率和设备总量 | 不能只凭编号断定谁是“库存专家” |
| 换了同批请求，答案变了 | 目的队列容量、跳过的分派；[让第 3 格挤不进去](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=slots) | 不一定是采样温度导致；dropless 也不保证负载均匀 |
| 分数异常、损失冲高 | router 精度、softmax 前分数及对数归一化常数 | 给分数加约束未必让队伍均匀 |
| 微调训练集接近满分，验证不涨 | 每位专家实际见到的数据和更新范围 | 不能从一个小数据任务推出所有模型都应冻住专家 |

<details>
<summary>z-loss 管哪一个数？为什么它不能替代均衡？</summary>

取两个分数 $0,\ln 3$。对应概率是 $1/4,3/4$。把分数都加 100，概率、前一名、各人的入选次数都没变。变化的是 $\log\sum_e\exp z_e$，它从 $\ln 4$ 变成 $100+\ln 4$。这正是可以施加平方惩罚的那部分：

$$
\mathcal L_z=\frac{\lambda}{T}\sum_t\left(\log\sum_e e^{z_{te}}\right)^2.
$$

调整整体高度和稳定地求值是两件事。计算时仍要用稳定的 logsumexp，敏感的路由运算可以局部用更高精度。长时间偏向同一位专家，不要求分数整体变大；把每行都平移到对数归一化常数为零也不能救活空闲专家。[76:36–79:41：精度、尖峰和过拟合](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p48) · [数值诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)。

</details>

## 7. 把旧系统改造一下，究竟改的是哪一层？

回到盘点。如果手上已有一个能处理这四格的稠密模型，现在提三个要求，别把三种办法混成一个开关。

**希望保留原来的加工能力，再分出不同工种。** 用现成的 FFN 初始化多份专家，接上新路由，再继续训练，叫 upcycling。起点权重相同不等于马上产生分工。若副本输出相同、每次入选权重之和为一、没有溢出，刚复制时甚至会输出原来的结果。若分到各副本的数据一直不变、更新也完全相同，它们仍不会自动分化。小数据微调还要警惕过拟合，可以对照只更新注意力、非专家层或增加数据。[79:41–82:12：复制与继续训练](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p51)。

**还想查最初的 2，但装不下那么多历史。** 不一定非得改成一张反复覆盖的表。MLA 给**每个位置**存一份更短的内容表示，配上独立的位置键。它没把多条单据挤成一条；长度翻倍，逻辑缓存仍翻倍。GQA 则是让多位查询共用键值头。两者都不等于少问几个问题，更不自动消灭全局配对。[83:50–85:05：讲者点到的旋转冲突](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p58) · [资料 §9：短表示怎样读，什么不能合并](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=latent)。

**希望盘点答案写得更快。** MTP 在训练时给更远的词元也出题。比如已经读到“东库”，下一格的目标是“7”，再往后一格是“件”。多出这道题并不表示普通解码可以直接把两个词一起签收。主模型可以单独用，也可以让额外模块起草候选，再核验。[85:05–85:41：多词预测的预告](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p59) · [资料 §10：哪个“7”能当输入](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=depth)。

选方案时最后问一句：**输入长度、批量、精度、模型质量、硬件都对齐了吗？** 这几项没说，缓存少一半、少算几个乘法、端到端快一倍不能互相替换。

## 8. 换一个词，试试看

<details>
<summary>“改成 7 件”换成“补货 7 件”。哪一种更新突然答对了？</summary>

现在 7 是增量，累加的 9 才对。要保留“当前量”和“最初量”，一个只保留当前量的槽位仍然不够。可另设历史通道，或让部分层保留按位置读的能力。先说明问题要问什么，再说状态够不够。

</details>

<details>
<summary>旧表不为零，写入门取零，为什么下一步还会读少？</summary>

写入和衰减是两道门。若只保留一半，东 2、西 5 变成东 1、西 2.5。只有还把保留门设成一，才保证旧表完全不动。[重试两道门](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=keep-write)。

</details>

<details>
<summary>把四格翻成八格，精读上限还是二，两阶段各有多少对？</summary>

初筛从 10 到 36，正式读取从 7 到 15。若只是把 KV 头减到四分之一而查询头不变，各查询头仍可有 36 对；减少的是相同条件下的 KV 载荷。七层线性加一层全局也仍有这一层的平方项。

</details>

<details>
<summary>只运行甲，乙能收到梯度吗？</summary>

先问乙指哪组参数。乙的 FFN 没运行，就没有这个词送给它的直接任务梯度；全专家 softmax 的乙分数却仍在分母中，路由向量可以收到梯度。先砍名单再给唯一赢家归一化，则这条权重路径也没有梯度。其他词和辅助目标另算。

</details>

<details>
<summary>甲乙两队各两人，是否就证明四个位置都被加工了一次？</summary>

不一定。按专家各取两个，甲拿一二、乙拿一四，第三格没人处理，第一格却处理两次。要看分派表的两条轴。[再查哪一列空着](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=dispatch)。

</details>

<details>
<summary>旧单没有进入目录前二。把精读从低精度换成高精度能救它吗？</summary>

不能直接补回缺席的键。应先检查索引分、候选覆盖和选取上限，再检查入选后的权重。如果上游已经把旧单写进别的位置，则可能有间接通路，那也不同于直接读原单。

</details>

## 按问题回看全讲

下表为讲述导航，不是翻页记录。按英文字幕主题分段，边界四舍五入到秒；过一小时用累计分钟。前后无字幕及内部空白另列在译稿末尾。

| 讲述时间 | 课堂问题 |
| --- | --- |
| 00:00–00:05 | 首条字幕前 |
| 00:05–01:35 | [两处改造与课件入口](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p01) |
| 01:35–02:49 | [短输入与长输入的成本变化](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p02) |
| 02:49–05:16 | [混合层、访存与常数](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p03) |
| 05:16–08:04 | [什么前提下才能移括号](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p04) |
| 08:04–09:55 | [前缀状态与矩阵运算](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p05) |
| 09:55–11:12 | [七比一的例外](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p06) |
| 11:12–14:17 | [Mamba-2 和 Nemotron](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p07) |
| 14:17–18:21 | [直通项、拒写和定向擦除](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p09) |
| 18:21–20:49 | [Qwen 与混合消融](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p10) |
| 20:49–22:52 | [等价性与当前值的旁路](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=eq-qa) |
| 22:52–25:15 | [DSA：先筛选再精读](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p12) |
| 25:15–27:30 | [扩长适配与训练消融](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p13) |
| 27:30–29:58 | [索引成本、训练顺序及 k](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=dsa-qa) |
| 29:58–34:23 | [稳定性、未来架构、FP4 与状态容量](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=future-qa) |
| 34:23–39:51 | [MoE 动机、四选一与模型比较](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p14) |
| 39:51–41:55 | [专家并行和不同规模实例](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p19) |
| 41:55–44:31 | [训练也稀疏、按词路由与通信上限](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=parallel-qa) |
| 44:31–47:24 | [早期消融和采用门槛](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p22) |
| 47:24–49:50 | [词选、专家选与全局分派](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p27) |
| 49:50–52:57 | [内积、哈希、策略与匹配](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p29) |
| 52:57–55:43 | [前 k 名、细粒度与共享](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p31) |
| 55:43–58:27 | [两组消融、共享专家的复制](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p33) |
| 58:27–63:13 | [缺失的反事实与随机探索](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p36) |
| 63:13–66:00 | [坍缩和负载损失的导数](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p40) |
| 66:00–70:21 | [设备、偏置与去掉均衡的后果](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p41) |
| 70:21–71:39 | [语义分工与均匀约束](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=expert-qa) |
| 71:39–75:08 | [并行轴、稀疏乘法与压缩](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p44) |
| 75:08–76:36 | [队列溢出和 dropless](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p47) |
| 76:36–79:41 | [精度、z-loss 和微调过拟合](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p48) |
| 79:41–82:12 | [复制初始化与继续训练](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p51) |
| 82:12–83:50 | [DeepSeek 三代组合](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p54) |
| 83:50–85:05 | [MLA 与位置分支](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p57) |
| 85:05–85:41 | [多词元预测](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p59) |
| 85:41–86:16 | [稀疏总结与结束](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p60) |
| 86:16–86:20 | 末条字幕后 |

## 来源与延伸阅读

- Tatsunori Hashimoto，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 4 讲，2026 年 4 月 8 日；Stanford Online 单视频 `cKSwj_qZ8Jg`，1:26:20。字幕、预览及讲义差异见[逐段整理译稿](#/c/stanford-cs336-2026/lec/lec04?v=draft)。未核音。
- [固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_04.pdf)：第 4–13 页对照线性递推、混合与稀疏位置；第 27–43 页对照专家选择与均衡；第 44–53 页对照系统、稳定性和继续训练；第 54–60 页对照各代组合。固定件晚于授课。第 35、56 页的数字冲突及 V3 门权重校读见[第 56 页](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p56)。
- 课堂之外的推导以[本讲三篇编者补充阅读](#/c/stanford-cs336-2026/lec/lec04?v=materials)为对照：Yang 等的 Gated Delta Networks §§2–3，Fedus 等的 Switch Transformers §2，DeepSeek-AI 的 DeepSeek-V3 Technical Report §§2、4.2、4.5。Attention、RoFormer 的独立精读仍在[第 3 讲](#/c/stanford-cs336-2026/lec/lec03?v=materials)。
- 库存故事、两格状态、分派表和设备例子是独立教学构造，不代表真实模型发现了这些特征。进一步检查[资源口径](#/c/stanford-cs336-2026/lec/lec02?v=notes)、[位置与长上下文](#/c/stanford-cs336-2026/lec/ext03?v=notes)或 [A1 的实际任务边界](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)。
