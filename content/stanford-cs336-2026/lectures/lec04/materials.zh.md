---
title: 键相似、队列满、名单变：三篇论文里的边界
source: Songlin Yang 等，Gated Delta Networks；William Fedus 等，Switch Transformers；DeepSeek-AI，DeepSeek-V3 Technical Report
source_version: arXiv 2412.06464v3、2101.03961v3、2412.19437v2
license: 前两篇标出的短段为 CC BY 4.0 节译，署名及改写说明在页底。其余为编者独立推演、图解和评论，V3 无全文翻译授权。
status: 三篇均为编者补充选读，并非本讲指定精读。页码从各固定 PDF 的第一页算起，实验数据取自原表，未复现实验。
---

# 键相似、队列满、名单变：三篇论文里的边界

**只改一条记录，为什么另一条也变了？**

有台机器只用两个数记事，眼下是 `(4, 2)`。甲拿第一格当读数，乙按第一格的 0.6 倍加第二格的 0.8 倍来读。两人都读到 4。现在只想让乙读到 9，机器人说：“好，我只沿乙的方向改。”你猜甲下次还能读到 4 吗？

## 1. Gated Delta Networks：沿一个方向改，谁会受影响？

先把“方向”想成方格纸上的箭头。向右 3、向上 4，这条斜边长 5。把它缩到长 1，就是乙用的 `(0.6, 0.8)`。甲的方向是水平向右。两支箭头不同，却不互相垂直。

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

<form class="rag-reel" id="tilt" tabindex="-1" aria-labelledby="tilt-title">
<div class="rag-toolbar">
<strong id="tilt-title">乙要多读 5，甲会多读几？</strong>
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
<figure class="diagram" id="tilt-full" title="两把不同的读数尺"><img src="assets/diagrams/tilt.svg" width="464" height="410" alt="旧点在 4、2，沿乙方向移动 3、4 到新点 7、6；甲读数也增加 3。" /></figure>
<p><strong>横着读甲，斜着读乙</strong>实点是记忆里那对数。两条细线标出改写前后的位置。先看移动的方向，再看水平坐标变了多少。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tilt-1" title="1 / 4　旧状态"><img src="assets/diagrams/tilt-1.svg" width="464" height="410" alt="网格上旧点横坐标 4、纵坐标 2，沿水平和斜方向读都得 4。" /></figure>
<p><strong>先用两把尺各读一次</strong>甲只取横坐标，读到 4。乙把 4 乘 0.6、2 乘 0.8，合起来也读到 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tilt-2" title="2 / 4　算出乙还差多少"><img src="assets/diagrams/tilt-2.svg" width="464" height="410" alt="旧点出发，水平直角边向右 3，竖直边向上 4，斜边为 5。" /></figure>
<p><strong>方向不变，长度取 5</strong>乙的目标是 9，原来读出 4，所以沿它的单位箭头走 5。把步子拆开，向右要走 3，向上要走 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tilt-3" title="3 / 4　写入新的点"><img src="assets/diagrams/tilt-3.svg" width="464" height="410" alt="斜箭头落到 7、6，乙的新读数是 9。" /></figure>
<p><strong>乙正好读到 9</strong>从原来的 4、2 走到 7、6。乙算 0.6 乘 7 加 0.8 乘 6，得到 4.2 加 4.8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tilt-4" title="4 / 4　再拿甲的尺量"><img src="assets/diagrams/tilt-4.svg" width="464" height="410" alt="新旧两条竖虚线落到水平轴的 4 和 7，横向差 3。" /></figure>
<p><strong>甲从 4 变成 7</strong>把新旧两个点都投到水平轴。横坐标多了 3。想不影响甲，这一步就不能沿水平方向移动。</p>
</div>
</div>
</form>

答案是 **7**。只针对乙更新，意思是“沿乙的方向走”，不是“凡是名字不叫乙的都不受影响”。只要另一把键在这个方向上也能读出非零分量，它就可能被牵连。反过来，若可以选一个完全不同的写方向，比如只向上走 6.25，乙也能多读 5，甲就不变了；但那已经不是图中的更新规则。

**论文节译 · Yang、Kautz、Hatamizadeh，§2.2 及 §3.1，页 3–4**

> Delta 更新先抹去当前输入键所关联的值，再写入一个新值。新值由这次输入的值与原来的值线性组合，组合比例受写入强度控制。……加入与数据有关的衰减门之后，门控负责自适应地管理记忆，而 Delta 更新的结构有利于学习键与值的关联。

**编者读图**　把一张表的整体保留程度和这把键的改写力度分开，是理解式 (10) 的入口。图里先把两道门都当成开足，展示边界情形。真实的块里，查询和键经过线性投影、短卷积、SiLU，再做长度归一化；值的路径没有那道长度归一化。单看更新式，推不出这些实现选择。要和[课堂的式子](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p09)对读，还得把表转置。

<details>
<summary>式 (10)：把“误伤了 3”写成对任意另一把键都能验的式子</summary>

以下按论文的**值在行、键在列**。$S$ 有 $d_v$ 行、$d_k$ 列，所以读出是 $Sq$；[笔记](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=keep-write)与 L04 课件用的是它的转置。论文的 $\alpha_t$ 是本步保留系数，$\gamma$ 在分块段落另指累乘，不是课堂单步门的同一个符号。

令 $B=\alpha S_{\rm old}$，要写入的键为 k，目标值为 v，残差 $r=v-Bk$。从式 (10) 提出共同项：

$$
\begin{aligned}
S_{\rm new}&=B(I-\beta kk^\top)+\beta vk^\top\\
&=B+\beta r k^\top,\\
S_{\rm new}q-Bq&=\beta r(k^\top q).
\end{aligned}
$$

最后一行只量定向校正。若跟未经衰减的旧表相比，还要加 $(\alpha-1)S_{\rm old}q$。图里 $r=5$，甲用的查询与乙的键满足 $k^\top q=0.6$，所以多 3；取 $q=k$，因 $k^\top k=1$，乙多 5。若把 k 放大两倍，又不改写入强度，沿自身读出的校正系数会变成 4，不能再承诺恰好命中。

还可把表看成临时权重。定义 $L(S)=\tfrac12\|Sk-v\|^2$，则 $\nabla L(B)=(Bk-v)k^\top$。从衰减后的 B 出发做一步步长为 $\beta$ 的梯度下降，正是上式。这个联系针对当前关联的在线更新，不是说在生成每个词时重新训练整台模型。原文页 5 表 1 及其后讨论还区分显式一步和隐式求解。

</details>

## 2. 同一把键连写两次，能把两笔差额独立算完吗？

一次只算一笔，训练硬件吃不饱。一次摊开整个长文本，又可能造出大得放不下的两两关系表。论文的折中是**分块**：跨过块边界，只传一张状态表；块内把每个位置受谁影响列出来，让硬件能用矩阵运算做一批。

先把表缩成一个数 8，连续两次都写同一把键。每一步先把旧数减半，再朝目标走剩余差距的一半。两次目标分别是 20 和 14。第一步走完是 12。**第二步应该加 4 还是加 6？**

<form class="rag-reel" id="block" tabindex="-1" aria-labelledby="block-title">
<div class="rag-toolbar">
<strong id="block-title">一块两笔，第二笔少加了多少？</strong>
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
<figure class="diagram" id="block-full" title="先看末尾从哪儿来"><img src="assets/diagrams/block.svg" width="464" height="410" alt="入口 8 到块末只剩 2，第一笔补 8 到末尾剩 4，第二笔补 4，总和 10。" /></figure>
<p><strong>最初的 8 跨过两次衰减</strong>灰色是进入本块的数，绿色是第一笔新补的量，橙色是第二笔。每过一道门，已有的条都缩一半。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="block-1" title="1 / 5　旧数先减半"><img src="assets/diagrams/block-1.svg" width="464" height="410" alt="入口长度 8，下一行灰段长度 4，目标 20。" /></figure>
<p><strong>第一次写入前只剩 4</strong>入口的 8 碰到第一道门，剩 4。要到 20 还差 16，写入强度一半，先补 8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="block-2" title="2 / 5　第一笔并入表中"><img src="assets/diagrams/block-2.svg" width="464" height="410" alt="第一行 4 后接 8，合成长度 12。" /></figure>
<p><strong>读数变成 12</strong>补的 8 跟留下的 4 加在一起。第二笔开始时，必须把两段共同当作旧状态。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="block-3" title="3 / 5　第二次减半"><img src="assets/diagrams/block-3.svg" width="464" height="410" alt="第二次保留灰色 2 和绿色 4，合计 6。" /></figure>
<p><strong>新旧两段一起衰减</strong>灰色 4 缩成 2，绿色 8 缩成 4。面对新目标 14，试读到的是 6，还差 8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="block-4" title="4 / 5　第二笔只补 4"><img src="assets/diagrams/block-4.svg" width="464" height="410" alt="第二行在 6 的位置接上橙色 4，末端到 10。" /></figure>
<p><strong>最后是 10</strong>再补差距的一半，也就是 4。块末留下 2 加 4 加 4。这张状态表可以继续给下一块用。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="block-5" title="5 / 5　故意忽略第一笔的影响"><img src="assets/diagrams/block-5.svg" width="464" height="410" alt="正确条形 2、4、4 和错误条形 2、4、6 对齐，后者多 2。" /></figure>
<p><strong>错误的末端会多出 2</strong>若第二笔只看原来那段灰色 2，就会误补 6。可把三段合起来时绿色的 4 仍在，最终会错到 12。</p>
</div>
</div>
</form>

正确是 **补 4**。第二笔若不知第一笔的存在，会以为自己该补 6。第一笔到达这里还有 4，它让第二笔的差额缩小 4，写入门再取一半，所以少补 2。**能并行不等于能忘掉先后关系。**

<details>
<summary>读 §§2.1、2.2、3.3：哪些东西能先算，哪一块必须是下三角？</summary>

设入口表为 $S_0$，块内第 i 次校正的值向量为 $u_i$。记 $a_{i:j}=\prod_{l=i}^j\alpha_l$，空乘积为 1。以下直接由式 (10) 展开，$u_i$ 是**包含入口贡献的本例校正**，不是照抄原文的 $\widetilde U$。

$$
\begin{aligned}
S_r&=a_{1:r} S_0+\sum_{i=1}^r a_{i+1:r}u_i k_i^\top,\\
u_r&=\beta_r\left(v_r-a_{1:r}S_0 k_r
-\sum_{i<r}a_{i+1:r}u_i(k_i^\top k_r)\right).
\end{aligned}
$$

第二行只依赖更早的 $u_i$。先把含输入的键间内积、门、衰减积排出来，这是一组对角线为 1 的下三角方程。本例键全为 1：

$$
\begin{bmatrix}1&0\\1/4&1\end{bmatrix}
\begin{bmatrix}u_1\\u_2\end{bmatrix}
=\begin{bmatrix}8\\6\end{bmatrix}.
$$

其中 $1/4$ 来自第一笔再衰减一次、再乘第二笔写入门。先得 $u_1=8$，再得 $u_2=6-8/4=4$。末状态 $8/4+8/2+4=10$。若两把键正交，左下角就是零，这一项牵连才消失。

论文 §§2.2、3.3 把入口相关部分和块内部分分开，通过 WY 表示和三角变换把校正写成适合矩阵运算的形式。式 (6) 中 strictLower 只取严格下三角，§3.3 又给键的内积乘上相应衰减。这里用两步说明依赖，没有把求逆符号当成必须显式建逆矩阵的实现。固定块长能把大表限制在块内，不保证任意块长、任意设备都快。

</details>

## 3. 论文的“找针”实验，换了哪一部分就换了赢家？

给模型一长段背景，把一组键值藏进去，最后拿键来问。**背景高度重复时，首要难题是别忘掉；背景里到处像是重要消息时，还得决定什么不该记。** 这两件事会喜欢同一种门吗？

<form class="rag-reel" id="needle" tabindex="-1" aria-labelledby="needle-title">
<div class="rag-toolbar">
<strong id="needle-title">只换干扰，再换要记的值</strong>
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
<figure class="diagram" id="needle-full" title="同是 4K，先比较前两道题"><img src="assets/diagrams/needle.svg" width="464" height="410" alt="表 2 的 4K 单键检索：重复背景下 DeltaNet 为 99.0，文章背景下 Gated DeltaNet 为 92.2。" /></figure>
<p><strong>每一行都是一个模型</strong>先读左边模型名，再沿横条找分数。两种背景下表现最好的不是同一个模型。播放后还会换成更难复述的长标识符。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="needle-1" title="1 / 4　重复背景，数字，4K"><img src="assets/diagrams/needle-1.svg" width="464" height="410" alt="重复背景 4K，DeltaNet、Mamba2、门控 DeltaNet 依次为 99.0、65.4、91.4。" /></figure>
<p><strong>有时别忘记就够了</strong>DeltaNet 达到 99.0。带衰减的 Mamba2 是 65.4，门控 DeltaNet 是 91.4。这一列不能得出“多放一道门必胜”。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="needle-2" title="2 / 4　文章背景，数字，4K"><img src="assets/diagrams/needle-2.svg" width="464" height="410" alt="文章数字 4K，三者依次 18.6、56.2、92.2。" /></figure>
<p><strong>现在得排除干扰</strong>保留数字这个目标，换成更复杂的文章。DeltaNet 到 18.6，门控 DeltaNet 却有 92.2。前者光能保留还不够。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="needle-3" title="3 / 4　文章背景，长标识符，4K"><img src="assets/diagrams/needle-3.svg" width="464" height="410" alt="文章 UUID 4K，三者依次 22.4、4.6、27.6。" /></figure>
<p><strong>别把命中率说成万能记忆</strong>要找回的是 UUID，三根条一起落到低处。门控 DeltaNet 仍是这三者中最高的，但只有 27.6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="needle-4" title="4 / 4　回到文章中的数字，拉到 8K"><img src="assets/diagrams/needle-4.svg" width="464" height="410" alt="文章数字 8K，三者依次 14.4、17.0、29.6；标记 4K 门控基线 92.2。" /></figure>
<p><strong>长到训练长度的两倍</strong>跟第二步比较：门控 DeltaNet 从 92.2 降到 29.6。这一列不是 UUID；原表没有给出 UUID 的 8K 项。</p>
</div>
</div>
</form>

**原文证据**　Yang 等 §3.2 表 2，三类 S-NIAH。作者用衰减过快、记忆碰撞和复杂关联的记忆难度解释差异。这里换题读列，不能当成在同一个训练好的模型上只改一个门值的因果实验。§4 写明这组比较的 1.3B 模型在 FineWeb-Edu 的 100B 词元上训练，训练长度 4K。8K 还改变了是否超出训练长度。

拿真实检索任务再查一次。页 7 表 4 把输入截到 2K，纯门控 DeltaNet 的平均成绩是 **30.6**，对照 Transformer++ 是 **37.0**。把滑窗注意力穿插进去的 H1 是 **39.0**；再结合 Mamba2 的 H2 是 **40.1**。不能拿合成题上某个 92.2 代替真实任务表现，也不能把这里宽 2K 的滑窗混合等同于课堂里固定比例的全局层。作者还提到小模型重复作答等错误可能压小方法之间的差距。

## 4. Switch Transformers：只选一位，哪条线还能传回误差？

先把“读哪些历史”放下。现在有甲乙两台加工器，每个词只交给一台。假设甲对这个词会返回 8；乙没有执行，我们不知道它会返回什么。**只把乙的路由分提高一点，赢家没换，最终输出会变吗？**

<form class="rag-reel" id="switch-gate" tabindex="-1" aria-labelledby="switch-gate-title">
<div class="rag-toolbar">
<strong id="switch-gate-title">乙没有执行，为什么仍能改变输出？</strong>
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
<figure class="diagram" id="switch-gate-full" title="甲始终胜出"><img src="assets/diagrams/switch-gate.svg" width="464" height="410" alt="甲的专家结果是 8，保留全体分母时输出 6，只给甲重分时输出 8。" /></figure>
<p><strong>上方只数路由份数</strong>甲的分数取指数后是 3 份，乙是 1 份。下面两条路径分别保留原比例，或者只让甲自己再分一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="switch-gate-1" title="1 / 5　两人先分"><img src="assets/diagrams/switch-gate-1.svg" width="464" height="410" alt="分母有四份，三份给甲、一份给乙；两位专家尚未执行。" /></figure>
<p><strong>路由先算两位，不运行两位</strong>3 份比 1 份，甲的比例是 3/4。乙拿了 1/4 的路由概率，并不表示它已经算了一次前馈。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="switch-gate-2" title="2 / 5　输入只走甲"><img src="assets/diagrams/switch-gate-2.svg" width="464" height="410" alt="只有甲的输入线接通，输出 8 乘 0.75 成为 6。" /></figure>
<p><strong>把入选的概率保留下来</strong>现在只执行甲，拿到 8，乘原来的 3/4。支路贡献 6。乙的专家结果用问号表示，因为没有运行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="switch-gate-3" title="3 / 5　提高乙的路由分"><img src="assets/diagrams/switch-gate-3.svg" width="464" height="410" alt="份额条变成三比二，甲仍入选，支路输出从 6 缩短到 4.8。" /></figure>
<p><strong>没换人，结果却变了</strong>让乙从 1 份变 2 份。仍由甲处理，甲却只占 3/5 了。8 乘 3/5 变成 4.8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="switch-gate-4" title="4 / 5　只在赢家里重新分"><img src="assets/diagrams/switch-gate-4.svg" width="464" height="410" alt="新增对照路径只剩甲三份，比例一，输出 8；上方仍是 4.8。" /></figure>
<p><strong>现在乙的分不再进分母</strong>若把乙剔除后再算比例，甲占 3/3，独得一整份。同一位甲，这条路径给 8，不是 4.8。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="switch-gate-5" title="5 / 5　再把乙调回原来"><img src="assets/diagrams/switch-gate-5.svg" width="464" height="410" alt="上方回到四份中的三份，输出 6；下方仍是三份中的三份，输出 8。" /></figure>
<p><strong>两条路对变化的反应不同</strong>保留全体分母的路从 4.8 回到 6，单人重新分的路仍给 8。区别出在门的分母，不在甲的计算。</p>
</div>
</div>
</form>

**论文节译 · Fedus、Zoph、Shazeer，§2.1，页 5–6**

> 我们采用一种更简单的策略，只把词元路由到一个专家。……不论采用多专家路由还是 Switch 路由，式 (2) 中的门值都使路由器具有可求导的通路。

**编者校读**　图 2 的实线回答“谁跑了 FFN”，虚线回答“结果乘多少”。式 (1) 用所有专家作分母，式 (2) 只对入选的专家求和。两句顺序不能倒过来。乙的路由分能影响甲的份额，乙的专家权重却没有从这次未执行的任务分支得到梯度。这里讨论支路输出，未加残差。

<details>
<summary>式 (1)–(2)：用两个导数钉住梯度到底在哪儿</summary>

取 $z_A=\ln 3,z_B=0$，$p_A=e^{z_A}/(e^{z_A}+e^{z_B})$。假定没有并列、不溢出，并固定专家计算，$y=8p_A$。在赢家不变的小范围内：

$$
\frac{\partial y}{\partial z_A}=8p_A(1-p_A)=1.5,\qquad
\frac{\partial y}{\partial z_B}=-8p_Ap_B=-1.5.
$$

这两个数还要乘上游损失导数才能变成任务梯度。再经 $z=W_rx$ 传到路由权重。若改成只对单个胜者归一化，则 $y=8e^{z_A}/e^{z_A}=8$，上述两个局部导数都为零。这里没有给离散索引求导，也不能据此估计换成乙会得到多少。换到并列边界，名单可能跳变。

</details>

## 5. 留了四个空位，怎么还会有人进不去？

同一台 Switch 层一次收四个词，分给甲乙。甲的路由概率依次是 **0.9、0.8、0.7、0.2**，乙拿余下的。按输入先后占槽，每个专家只接两个。先圈出可能被跳过的词。

<form class="rag-reel" id="slots" tabindex="-1" aria-labelledby="slots-title">
<div class="rag-toolbar">
<strong id="slots-title">四个词，两个专家，四个位置</strong>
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
<figure class="diagram" id="slots-full" title="甲多一个，乙空一个"><img src="assets/diagrams/slots.svg" width="464" height="410" alt="四词前三个都选甲，第四个选乙。容量各二时第三个溢出，乙空一格。" /></figure>
<p><strong>总容量够，不代表目的地有空</strong>方框是专家的实际槽位。虚线框是空位。第三个词想去甲，乙的空位不能自动替甲算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slots-1" title="1 / 4　先按最大概率分组"><img src="assets/diagrams/slots-1.svg" width="464" height="410" alt="甲队排列 1、2、3，乙队为 4，尚未截断。" /></figure>
<p><strong>挑选名单先于容量限制</strong>1、2、3 都去甲，4 去乙。已经能数出分派比例是 3/4 和 1/4。先别把第三个删掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slots-2" title="2 / 4　每人只给两个槽"><img src="assets/diagrams/slots-2.svg" width="464" height="410" alt="甲格 1、2 满，3 被挡在容量线外，乙格 4 和一个空槽。" /></figure>
<p><strong>第三个没有专家输出</strong>一、二先占了甲的名额。三的 FFN 贡献被跳过，原表示还沿残差走；乙仍有一个空位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slots-3" title="3 / 4　把容量因子调到一点五"><img src="assets/diagrams/slots-3.svg" width="464" height="410" alt="两排容量都从二增到三，3 入甲队，乙空两格。" /></figure>
<p><strong>这回六个槽，两个是空的</strong>每人三个槽。甲全收，乙仍只有 4。防住了一次溢出，也为两个空位留了空间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slots-4" title="4 / 4　换回两个槽，改送第二名"><img src="assets/diagrams/slots-4.svg" width="464" height="410" alt="第三个词从甲行溢出处转到乙的第二格，四个槽全部填满。" /></figure>
<p><strong>空位能用，但算法换了</strong>如果允许重派，第三个词可以去乙。它一开始挑的却是甲。没有丢失分派，不等于交给了同一个函数。</p>
</div>
</div>
</form>

**论文节译 · Switch §2.2，页 7**

> 容量因子大于 1 时会留出额外缓冲，以应对词元没能均匀分到各个专家的情况。若分给一位专家的词元太多，超出部分将跳过这次计算，其表示经残差连接直接传到下一层。……容量设得过高也会浪费计算和内存。

**编者读图**　式 (3) 在这个 top-1、整除的例子里是 `4 ÷ 2 × 容量因子`。图 3 里的白格就是为了容纳不均衡而留的空位。这是作者针对 TPU 静态形状采用的办法，不是所有稀疏系统都必须截掉请求。即便第四个位置不变，只把第一个位置改派给乙，第三个位置本来进不去，现在就能进甲队了。

不要把最后一步和“仍由原专家处理、动态安排计算”的 dropless 混为一谈。附录 B 和图 11 尝试把溢出者交给下一个候选；第二候选也可能满。作者没有看到相应的实验收益，解释之一是改派会破坏已经学好的关联。更少跳过不等于任务更准。

<details>
<summary>表 1：把槽位缩小，为什么每秒处理量未必上升？</summary>

§§2.3–2.4 的这组对照用 C4 遮盖语言建模、相同的 TPUv3 硬件，稀疏版本有 128 个专家、隔一个前馈层放一次。Switch-Base 的容量因子从 2.0 到 1.25 再到 1.0，每秒样本数是 860、910、1,000；top-2 的 MoE-Base 是 840、790、860。仅看前两项，后者反而慢了。

原表还给出 100k 步的负对数困惑度和达到设定质量门槛所需时间，不要把两列当作同一终点。Switch 与 T5-Base 匹配的是每词算量；top-2 对照每词要跑两个 FFN。这个表支持在具体实现上比较速度与质量，不支持把容量比例直接换算成加速倍数。

</details>

## 6. 均衡损失数的是排队的人，还是已经进门的人？

沿用上面四个词。把第 3 个挡在外边，真正算完的只有甲两份、乙一份。**论文的均衡项该拿 2 比 1，还是 3 比 1？** 找页 34 图 15，先定位计算辅助损失的一行，再找容量限制。顺序已经给出了答案。

<form class="rag-reel" id="balance" tabindex="-1" aria-labelledby="balance-title">
<div class="rag-toolbar">
<strong id="balance-title">同一张概率表，分别按赢家和份额读</strong>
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
<figure class="diagram" id="balance-full" title="两种统计不要混装"><img src="assets/diagrams/balance.svg" width="464" height="410" alt="甲的四个概率为 0.9、0.8、0.7、0.2；硬比例 0.75，平均概率 0.65。" /></figure>
<p><strong>分派是三比一，平均概率不是</strong>每列上段是甲的份额，下段是乙的。圈只表示该列谁胜出。两条横带分别放硬计数与平均概率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="balance-1" title="1 / 4　先给每列圈赢家"><img src="assets/diagrams/balance-1.svg" width="464" height="410" alt="前三列的上段、第四列的下段被圈，第一条带按 75% 和 25% 划分。" /></figure>
<p><strong>硬计数在溢出前完成</strong>前三列圈甲，末列圈乙。甲占 3/4，乙占 1/4。即便第三个后来没进去，这一步也数它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="balance-2" title="2 / 4　再把每列里的颜色加起来"><img src="assets/diagrams/balance-2.svg" width="464" height="410" alt="第二条带增加 65% 和 35% 的分界，第一条带保持 75% 和 25%。" /></figure>
<p><strong>保留所有概率</strong>甲一共 2.6 份，除以四得 0.65。乙是 1.4 除以四，得 0.35。每列输家的份额没有扔掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="balance-3" title="3 / 4　同色相乘再相加"><img src="assets/diagrams/balance-3.svg" width="464" height="410" alt="两段乘积按 0.4875 与 0.0875 接起来，乘二得到 1.15。" /></figure>
<p><strong>先不乘损失系数</strong>甲的乘积是 0.4875，乙是 0.0875。两者合起来 0.575，再乘两位专家，得到 1.15。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="balance-4" title="4 / 4　把优势缩到很小"><img src="assets/diagrams/balance-4.svg" width="464" height="410" alt="赢家圈不动，四列改成 0.51、0.51、0.51、0.01；甲的平均条短于乙，结果 0.885。" /></figure>
<p><strong>同为三比一，损失可以小于一</strong>前三列甲都只有 0.51，末列只有 0.01。甲仍赢三次，平均却降到 0.385。缩放后的点积变成 0.885。</p>
</div>
</div>
</form>

**答案是 3 比 1。** Switch 式 (5) 是对路由赢家计数，式 (6) 对每个候选的概率求平均。页 34 的伪代码先算这一项，再屏蔽超过容量的部分。若改用截断后的队列，恰好最拥挤的专家会把许多来过的人从统计里抹掉。

最后一帧是编者反例。作者希望两个向量都尽量均匀；确实，两者都均匀时，去掉系数后的损失为 1。但一个是硬选择，一个是软概率，**这个点积并不是分配离均匀有多远的距离**。三比一时也可能低于 1。别把“鼓励均衡”读成严格的全局最优性定理。

<details>
<summary>式 (4)–(6)：从概率一直求到打分，哪一个符号会变？</summary>

令 $T$ 为词数，$N$ 为专家数，$p_{ti}$ 为第 t 个词对第 i 位专家的概率。只看 top-1，硬计数不反传：

$$
\begin{aligned}
f_i&=\frac1T\sum_t\mathbf 1[\arg\max_j p_{tj}=i],\\
P_i&=\frac1T\sum_t p_{ti},\qquad L=\alpha N\sum_i f_i P_i.
\end{aligned}
$$

$\alpha$ 是损失系数，不是前面记忆的衰减门。原文在所述实验里用 $10^{-2}$。先求到软概率，再通过 softmax 求到分数：

$$
\begin{aligned}
\frac{\partial L}{\partial p_{ti}}&=\frac{\alpha N}{T}f_i,\\
\frac{\partial L}{\partial z_{ti}}&=\frac{\alpha N}{T}p_{ti}
\left(f_i-\sum_jp_{tj}f_j\right).
\end{aligned}
$$

甲乙的概率偏导分别为 $0.375\alpha$、$0.125\alpha$，都是正的。第一列的加权平均频率是 $0.9\times0.75+0.1\times0.25=0.7$。于是甲乙两个分数的导数分别为 $+0.0225\alpha$ 和 $-0.0225\alpha$，下降更新向相反方向走。若把所有赢家都压在甲，且概率也趋向全给甲，则 $L$ 趋向 $2\alpha$；临近饱和时分数梯度却可能很小。

多个专家同时入选时，先问硬频率按词数还是分派数归一化，再问是否额外乘了专家数。不要直接拿这条 top-1 公式跟下一节的 V3 式 (18) 比数值。

</details>

<details>
<summary>两处原文陷阱：加噪位置与局部高精度</summary>

附录 C 说在输入表示上乘随机扰动；图 15 伪代码却在形成路由 logits 后用加号加入均匀噪声。输入乘性抖动影响投影前的各个坐标，分数加性抖动影响的是各专家的得分。即使都能让相近的候选换位，它们也不是同一操作。表 11 列名给负对数困惑度向上的箭头、图注却写更低更好；按 §2.3 的指标定义，负对数困惑度越高越好。输入抖动 −1.468 与确定选取 −1.471 的差很小，不据此推断所有训练都需要噪声。

§2.4 讨论把敏感的本地路由运算提高到 float32，避免把跨设备通信全放大；图 15 明示在 softmax 前转精度，不能由伪代码断定投影本身必定用哪种累加。页 10 表 2 中，32 专家、早期固定步数：纯 bfloat16 的一组发散，选择性精度和纯 float32 的质量接近，样本吞吐分别为 1,390 和 1,160 每秒。这是该实验，不是所有硬件的速度保证。

</details>

## 7. DeepSeek-V3：把丙抬进入选名单，也要多给它一份吗？

换到 V3 技术报告 §2.1.2。甲、乙、丙的亲和分已经过 sigmoid，分别为 **0.8、0.6、0.4**。只选两位。乙最近很忙，丙很闲。把乙的选择分扣 0.15，给丙加 0.15。名单变了，**丙最后应该占 0.55，还是 0.4，还是别的数？**

<form class="rag-reel" id="bias" tabindex="-1" aria-labelledby="bias-title">
<div class="rag-toolbar">
<strong id="bias-title">偏置改变入场顺序，不改分成依据</strong>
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
<figure class="diagram" id="bias-full" title="两套数分两次用"><img src="assets/diagrams/bias.svg" width="464" height="410" alt="偏置使乙丙交换名次，甲和丙用原来的 0.8 与 0.4 分成两份比一份。" /></figure>
<p><strong>先排队，后取回原分</strong>行的位置固定不换。圆点决定框住哪两人。最下面的份额条只看被框住的原分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bias-1" title="1 / 5　先不调度"><img src="assets/diagrams/bias-1.svg" width="464" height="410" alt="原分依次 0.8、0.6、0.4，甲乙入选。" /></figure>
<p><strong>原排位是甲、乙、丙</strong>三个点在各自原分的末端。取前两名是甲和乙。还没对选中者做归一化。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bias-2" title="2 / 5　改变挑选分"><img src="assets/diagrams/bias-2.svg" width="464" height="410" alt="乙的点左移 0.15，丙右移 0.15，入选框移到甲丙。" /></figure>
<p><strong>丙的点移到乙的右边</strong>乙左移到 0.45，丙右移到 0.55。现在入选的是甲和丙。各行原来的短线都还在。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bias-3" title="3 / 5　名单固定，回去取原分"><img src="assets/diagrams/bias-3.svg" width="464" height="410" alt="从甲和丙原分末端引出两份贡献，合计 1.2。" /></figure>
<p><strong>取出的是 0.8 和 0.4</strong>乙没入选，不参与这次分母。丙的选择分 0.55 只帮它进入名单，不能带到输出端。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bias-4" title="4 / 5　分摊输出"><img src="assets/diagrams/bias-4.svg" width="464" height="410" alt="甲丙分别占整条的三分之二和三分之一，贡献 4 与 1。" /></figure>
<p><strong>丙最终得到三分之一</strong>先加成 1.2，再各自去除。甲的份额是三分之二，丙是三分之一。如果甲给 6、丙给 3，加权支路就给 5。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="bias-5" title="5 / 5　错误地把偏置也带进来"><img src="assets/diagrams/bias-5.svg" width="464" height="410" alt="下方增加一条错误份额带，丙的份额从 33.3% 扩大到 40.7%。" /></figure>
<p><strong>调度会额外改变口味</strong>若错用 0.8 和 0.55，丙会拿到约 40.7%，支路输出约 4.78。只是用错了分母和分子，专家一个没换。</p>
</div>
</div>
</form>

答案是 **1/3**。原报告式 (15) 的 sigmoid 分数各自独立，不要求相加等于一。式 (16) 给分数加偏置，只用来排队；式 (13) 用入选的**原分**除以原分之和。这不是再对 0.8 和 0.4 做一次 softmax，后者会给丙约 40.1%。图中 0.15 是为了看清越过门槛而自拟的偏置，不是报告的单次调整量。

**拿报告校正课件。** [讲义第 35 页](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p35)给 256，[第 56 页](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p56)标题 V3 下写了 V2、258 和 “Sigmoid+Softmax”。技术报告 §4.2 明确：61 层，前三层的前馈不换；其余每层 1 个共享、256 个路由专家，每个词元另选 8 个路由专家，最多去 4 个节点。总量 671B、每词激活 37B 说的是整个模型。**256 不是含共享在内的总数，8 也不含那位共享。**

<details>
<summary>式 (12)–(16)：哪些数经过偏置，哪些结果绕开路由器？</summary>

先只看一个词，记输入为 $u$，每位路由专家有参数向量 $e_i$。省去下标 t，按报告的基础公式：

$$
\begin{aligned}
s_i&=\operatorname{sigmoid}(u^\top e_i),\\
I&=\operatorname{TopKIndices}(s+b,K_r),\\
g_i&=\frac{\mathbf 1[i\in I]s_i}{\sum_{j\in I}s_j},\\
h'&=u+\sum_{j=1}^{N_s} F_j^{(s)}(u)+\sum_{i\in I}g_i F_i^{(r)}(u).
\end{aligned}
$$

例中的 5 只是最后一项。还要加共享支路和输入；部署还有节点限制等条件。报告说明先按节点上靠前的 $K_r/M$ 个亲和分之和选至多 M 个节点。V3 取 8 和 4，所以一台节点的这项分值取最靠前的两个相加；不能由此断言最后每个节点恰好派两个专家。

</details>

## 8. 全批看起来很均匀，为什么单条请求仍能挤爆一位？

想象一个批次只有两段：一段全是商品名，另一段全是货号，各四格。每格只选一位。名字都去甲，货号都去乙。**如果只看全批的队长，要不要调低甲的偏置？**

<form class="rag-reel" id="batch" tabindex="-1" aria-labelledby="batch-title">
<div class="rag-toolbar">
<strong id="batch-title">两段都偏，全批却能正好一半</strong>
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
<figure class="diagram" id="batch-full" title="同一批可以有两种分法"><img src="assets/diagrams/batch.svg" width="464" height="410" alt="上行全甲下行全乙，整批四比四；若各行各半，整批仍四比四。" /></figure>
<p><strong>数每一行，或者数全部八格</strong>每个小格的字是它选的专家。要求全批对半，和要求每条内部都对半，会保留不同的选择空间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-1" title="1 / 4　只来商品名"><img src="assets/diagrams/batch-1.svg" width="464" height="410" alt="第一行四个甲，第二行待填，下面甲四乙零。" /></figure>
<p><strong>甲独自接四份</strong>按单段统计，甲的占比是 100%。先别急着把它调低，还有一段没看。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-2" title="2 / 4　再加货号"><img src="assets/diagrams/batch-2.svg" width="464" height="410" alt="第二行四个乙，合计甲四乙四，两行各自完全偏向一侧。" /></figure>
<p><strong>两段加在一起正好</strong>第二段全去乙。现在看全批，甲乙各四次；如果以全批负载决定过载与否，这批没有谁更忙。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-3" title="3 / 4　强求每条也均匀"><img src="assets/diagrams/batch-3.svg" width="464" height="410" alt="两行都变成两甲两乙，共有四格换人，合计仍为四比四。" /></figure>
<p><strong>至少要让四格改道</strong>第一段两格改去乙，第二段两格改去甲。设备总量没变，原先跟输入类型相关的分工却被压平了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-4" title="4 / 4　若新一批全是商品名"><img src="assets/diagrams/batch-4.svg" width="464" height="410" alt="两行全部变成甲，合计从四比四改成八比零。" /></figure>
<p><strong>旧批均匀不保新批均匀</strong>恢复原先按类别的偏好。新批两段现在都想去甲。训练批足够大时看不出来的拥堵，服务时可能很突出。</p>
</div>
</div>
</form>

第一批两段都到齐后，不能只看商品名就说甲过载。报告 §2.1.2 的办法在**每个训练步结束**看整批，过载者的偏置下调，欠载者上调；不是某个词不满意，立刻改它自己的权重。§4.2 具体写前 14.3T 词元的调整步幅为 0.001，最后 500B 为零。同时另留系数 0.0001 的逐序列辅助项，抑制单条过分失衡。图里是便于看清约束的极端情形，不是说正式模型硬性要求每条都平分。

**哪一个改变真的有用？** §4.5.2 表 5 比较时，实验组确实移除了均衡辅助损失。它与正式配置不是一回事。§4.5.3 又把均衡对象改回“批”，仍用损失而不是偏置。报告的 1B 实验中，逐序列损失、无辅助损失策略、逐批损失的验证损失依次为 **2.258、2.253、2.253**；3B 为 **2.085、2.080、2.080**。按报告精度，后两种相同。这使“是放宽到整批起了作用”成为必须考虑的解释，而不是断言偏置本身神奇。

<details>
<summary>式 (17)–(20) 里还有两套分母，分别在数什么？</summary>

令 $N_r$ 为路由候选数，$K_r$ 为每个词的入选数，T 为**单条序列**的词数。按 v2 报告印刷式，式 (18) 的名单来自原始 $s$，而非把式 (16) 的偏置条件再抄一次。记这个名单为 $J_t$：

$$
\begin{aligned}
f_i&=\frac{N_r}{K_rT}\sum_t\mathbf 1[i\in J_t],\\
P_i&=\frac1T\sum_t\frac{s_{i,t}}{\sum_{j=1}^{N_r}s_{j,t}},\\
L_{\rm seq}&=\alpha\sum_i f_i P_i.
\end{aligned}
$$

这里 $\sum_i f_i=N_r$，而 Switch 的硬比例之和是 1；专家数乘到了不同的地方。$P_i$ 内层分母把**所有候选**都算进去，和真正融合输出时只对**入选者**相加也不一样。图 9 给出部分层在不同域的使用偏好，并不授权给每位专家贴上固定职业。作者还指出小批和推理分布变化可能带来失衡，报告中不丢词的结论有自己的并行和部署前提。

</details>

## 9. MLA：压缩以后，为什么每条历史还要带一把位置键？

把一条历史内容缩成一个数 **2**。读它时，原本先把 2 展开成 `(2, 4)`，再拿当前查询 `(3, 1)` 去比，得到 `3 × 2 + 1 × 4 = 10`。如果有一万条历史，是不是非得为这个问题把一万条都展开？

<form class="rag-reel" id="latent" tabindex="-1" aria-labelledby="latent-title">
<div class="rag-toolbar">
<strong id="latent-title">同一个 10，换到提问这边算</strong>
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
<figure class="diagram" id="latent-full" title="先展开记录，或先折叠问题"><img src="assets/diagrams/latent.svg" width="464" height="410" alt="内容 2 展开为 2、4，与 3、1 相乘得 10；先算 3 加 2 得 5，再乘 2 也得 10。" /></figure>
<p><strong>两种读法都只看内容</strong>短记录是 2，展开规则是第一路乘 1，第二路乘 2。先算提问这边，能让所有旧记录复用同一个系数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="latent-1" title="1 / 4　先展开历史"><img src="assets/diagrams/latent-1.svg" width="464" height="410" alt="短记录 2 沿上下两条连线变成键分量 2 和 4。" /></figure>
<p><strong>把两根线接到同一条记录</strong>用同一个短数 2，沿两条路分别乘 1 和 2，得到展开键的两个坐标 2、4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="latent-2" title="2 / 4　查询逐项相乘"><img src="assets/diagrams/latent-2.svg" width="464" height="410" alt="上路得到 6，下路得到 4，两支线汇到 10。" /></figure>
<p><strong>两条路一共是 10</strong>查询给第一路 3，第二路 1。两路贡献是 6 和 4。换一条旧记录，这些乘法得再来一遍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="latent-3" title="3 / 4　改在查询端合并"><img src="assets/diagrams/latent-3.svg" width="464" height="410" alt="下面的两条查询支线 3 和 2 汇合成系数 5，旧路径淡出。" /></figure>
<p><strong>两份固定比例先作用在问题上</strong>拿 3 乘 1，再拿 1 乘 2，合成 5。此时没有查任何一条历史记录。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="latent-4" title="4 / 4　把 5 用到不同记录"><img src="assets/diagrams/latent-4.svg" width="464" height="410" alt="同一个系数 5 分别连向历史 2、3，输出 10 和 15。" /></figure>
<p><strong>复用的是问题，不是答案</strong>历史内容 2 得 10，换一条内容 3 就得 15。缓存仍按位置逐条留着，只是不必都先展开。</p>
</div>
</div>
</form>

**编者推演**　能把上投影搬到问题这边，靠的是那两个比例对所有位置都一样。如果先按每条历史所在的位置旋转整个展开键呢？为看清失败在哪儿，固定同一个短数、固定已经处理好的查询，只让一把旧键比另一把多转四分之一圈。

<form class="rag-reel" id="rotate" tabindex="-1" aria-labelledby="rotate-title">
<div class="rag-toolbar">
<strong id="rotate-title">同一个短数，旋转后还能共用 5 吗？</strong>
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
<figure class="diagram" id="rotate-full" title="位置改变了展开后的方向"><img src="assets/diagrams/rotate.svg" width="464" height="410" alt="原键 2、4 旋转到负 4、2；与固定查询 3、1 的内积从 10 变为负 10。" /></figure>
<p><strong>箭头长度没变，内积变了</strong>实线是原键，虚线是转过四分之一圈的键。若缓存只剩相同的 2，又都乘 5，就没法产生两种分数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rotate-1" title="1 / 4　不旋转时"><img src="assets/diagrams/rotate-1.svg" width="464" height="410" alt="坐标图上显示查询 3、1 和键 2、4 两支箭头。" /></figure>
<p><strong>先对准原来的箭头</strong>键从原点指向右 2、上 4。查询是右 3、上 1，内容内积为 10。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rotate-2" title="2 / 4　第二把键多转九十度"><img src="assets/diagrams/rotate-2.svg" width="464" height="410" alt="新虚线箭头止于负 4、2，旧箭头保留，两个分数为 10 和负 10。" /></figure>
<p><strong>方向反到查询的另一侧</strong>转后是左 4、上 2。内积变成 3 乘负 4 加 1 乘 2，即负 10。两条记录的短数明明都是 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rotate-3" title="3 / 4　检验合并的系数"><img src="assets/diagrams/rotate-3.svg" width="464" height="410" alt="下面分出两条从 2 到 10 和负 10 的路径，标明系数正负 5。" /></figure>
<p><strong>两个位置需要相反的系数</strong>同一个 2 要分别得到 10 和负 10，需要 5 和负 5 两个系数。只搬过去一张固定的表做不到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rotate-4" title="4 / 4　改接独立的位置支路"><img src="assets/diagrams/rotate-4.svg" width="464" height="410" alt="原来整键旋转的对照留在上方；下方为不转的内容 10 加单独位置 2 合成 12。" /></figure>
<p><strong>换架构，不是假装还原原式</strong>现在内容路不转，仍给 10。另一路只负责位置，假设给 2，两路相加得 12。它是新的打分规则。</p>
</div>
</div>
</form>

V3 的办法是把内容跟位置分开。按 §2.1.1 式 (1)–(11)，同一位置的键和值共用压缩内容 $c^{KV}$，位置键 $k^R$ 另算并在不同头间共用。**缓存要留这两份**。查询也会压缩，那是当前步用的，不能因此再给每个历史位置加一份查询缓存。[旋转本身如何影响相对角度，只看第 3 讲](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)。

<details>
<summary>从式 (10) 补回位置内积与缩放，再核对 V3 每个位置有多少个数</summary>

取一头，内容键 $k_j^C=U_Kc_j$。用列向量写，内容内积满足 $(q_t^C)^\top U_Kc_j=(U_K^\top q_t^C)^\top c_j$。若把**整个**内容都旋转，再展开内积，中间出现 $R_t^\top R_j U_K$，随历史位置 j 变化。V3 改用两段拼接，取内积就变成相加：

$$
\ell_{tj}=\frac{(U_K^\top q_t^C)^\top c_j+(q_t^R)^\top k_j^R}{\sqrt{d_h+d_h^R}}.
$$

图中内容两维、位置两维。另取 $q_t^R=(0,2)^\top$、$k_j^R=(0,1)^\top$，完整分数为 $(10+2)/\sqrt4=6$，不是 12；12 是缩放前。对 j 做因果 softmax 后才得到读值权重。若值上投影也是跨位置固定的线性映射，则 $\sum_j a_j U_V c_j=U_V\sum_j a_j c_j$，也能先汇总短向量。这里不把压缩前后的其他非线性层挪来挪去。

§4.2 给定 128 头、每头内容 128，KV 潜在宽度 512，解耦位置键 64。每层每个历史位置缓存 **512 + 64 = 576 个数**，不是“每头各存 576”。假设每数 2 字节，单层 1,024 个位置共 $576\times2\times1024=1,179,648$ 字节，即 1.125 MiB。查询压缩宽度 1,536 不计入这里。实际部署还要看精度、缓存分块、并行副本等。MLA 缩小每条记录，并没有把所有记录合并成一个固定状态。

</details>

## 10. MTP：训练时已经喂进“7”，算不算偷看答案？

取五个教学词元：`东库｜有｜7｜件｜。`。主模型拿前四格做输入，预测各自的下一格。现在停在“有”，判断两个问题：主模型能不能先看“7”？附加模块要预测“件”，它能不能看“7”？

<form class="rag-reel" id="depth" tabindex="-1" aria-labelledby="depth-title">
<div class="rag-toolbar">
<strong id="depth-title">同一个 7，什么时候是答案，什么时候是输入？</strong>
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
<figure class="diagram" id="depth-full" title="横着读词序，竖着看任务"><img src="assets/diagrams/depth.svg" width="464" height="410" alt="主干从有预测 7，附加支路接收有的表示和 7 的嵌入，目标是件。" /></figure>
<p><strong>看被框住的第二格</strong>左边主干在“有”处要猜 7。右边多走一步，把 7 当作已经给定的输入，再猜“件”。箭头不能倒着走。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="depth-1" title="1 / 5　主干停在“有”"><img src="assets/diagrams/depth-1.svg" width="464" height="410" alt="前两格亮起，第二格引出的主干支路指向目标 7，未来三格未开放。" /></figure>
<p><strong>主干只看左边和自己</strong>前两格可以用来形成第二格的表示。第三格 7 还在遮挡外，是这一步的正确答案。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="depth-2" title="2 / 5　额外模块接过两份输入"><img src="assets/diagrams/depth-2.svg" width="464" height="410" alt="新的连线把第三格 7 和上一步的隐藏表示送入下方模块，没有回到主干。" /></figure>
<p><strong>7 在下一道题里身份变了</strong>一路是刚才“有”的隐藏表示，一路是训练文本中 7 的嵌入。两路各自归一化，才拼在一起。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="depth-3" title="3 / 5　再向右预测一格"><img src="assets/diagrams/depth-3.svg" width="464" height="410" alt="主干输出 7 和附加输出件相差一格，两条路径各有一个目标。" /></figure>
<p><strong>附加目标是“件”</strong>拼接后做投影，经过额外的因果块与共享输出头。现在才给“件”计一次损失，主干原来的目标仍是 7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="depth-4" title="4 / 5　把整排目标错开"><img src="assets/diagrams/depth-4.svg" width="464" height="410" alt="四个主目标与三个额外目标按起点对齐，附加行最右一格划空。" /></figure>
<p><strong>四个主目标，三个额外目标</strong>主干依次预测有、7、件、句号。额外模块预测 7、件、句号。最后一格不够再问一步，不为它发明标签。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="depth-5" title="5 / 5　生成时没有标准答案"><img src="assets/diagrams/depth-5.svg" width="464" height="410" alt="训练用的额外模块断开，只保留主模型到下一词分布的通路。" /></figure>
<p><strong>额外模块可以拆下</strong>去掉附加支路，主干照常给出下一词分布。若保留它提候选，输入也得来自已经得到的词，不能等一份未来真值。</p>
</div>
</div>
</form>

**主模型不行，附加模块可以。** 没作弊的条件是：第二格主干预测“7”时不读第三格；第二格的额外模块虽然收到了“7”，预测的却已经是第四格。它的因果块只能读本步及更早的输入，不能跨到下一步去拿“件”。把答案接回原先那道题，才是真泄漏。

原报告 §2.2 图 3 为说明一般结构画了多级。V3 实际把额外深度 D 设成 1。共享的是词嵌入表和输出头，附加投影与 Transformer 块另有参数。增加训练信号是主要目的；推理时可以丢掉额外模块，或改作推测解码的候选生成器。**会提出候选不等于它们都能通过核验。**

<details>
<summary>式 (21)–(25)：为什么四个主输入只产生三个附加目标？</summary>

主输入长 T，末尾另给一个目标 $t_{T+1}$。第 k 个附加模块在位置 i 取上一深度的表示和 $t_{i+k}$ 的嵌入，分别归一化后拼接，投影回模型宽度：

$$
\begin{aligned}
b_i^k &= M_k[\operatorname{RMSNorm}(h_i^{k-1});\operatorname{RMSNorm}(\operatorname{Emb}(t_{i+k}))],\\
h_{1:T-k}^k&=\operatorname{TRM}_k(b_{1:T-k}^k),\\
P_{i+k+1}^k&=\operatorname{OutHead}(h_i^k).
\end{aligned}
$$

$i+k+1\le T+1$，所以最多 $T-k$ 个附加目标。取 $T=4,k=1$，起点只到第 3 格。式 (24) 按原文印刷写 **除以 T**，不是自动改成除以有效项数 $T-k$：

$$
L_k=-\frac1T\sum_{j=2+k}^{T+1}\log P_j^k[t_j],\qquad
L_{\rm MTP}=\frac{\lambda}{D}\sum_{k=1}^{D}L_k.
$$

若三个附加位置给正确词的概率依次为 $1/2,1/4,1/2$，负对数概率合计 $4\ln 2$，按式 (24) 得 $\ln 2$。直接对三项取平均则是 $4\ln 2/3$。归一化和系数要一起对照。§4.2 说 V3 前 10T 词元用 $\lambda=0.3$，后 4.8T 用 0.1。

</details>

### 论文里哪组结果能支持这项设计？

§4.5.1 表 4 比较两种规模的 MoE，分别在相同训练词量上增加一个额外模块，推理时都去掉它。用 228.7B 总参数、540B 训练词元那组看：HumanEval 从 **44.5 到 53.7**，MMLU 却从 **67.5 到 66.6**。作者说多数指标改善，并非每一项。这个实验控制了推理时的结构，没有证明训练额外模块不花钱，更没有测出推测解码的实际加速。别把它和表 5 的 578B 词元均衡实验混在一起。

## 换个条件再判断

<details>
<summary>甲与乙正交，改乙就能保证甲原封不动吗？</summary>

只能保证定向补差部分不碰甲。如果整张表先减半，甲读数仍会减半。先分解全局衰减和沿键校正，再看两个键的内积。[再量一次水平位移](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=tilt)。

</details>

<details>
<summary>容量因子变大，硬分派比例一定更均匀吗？</summary>

不一定。把甲乙的槽位从各二个增到各三个，可以完全消除这次溢出，但在容量检查以前还是三个词选甲，一个词选乙。容量是容纳结果的上限，不是路由器的评分规则。

</details>

<details>
<summary>给所有专家加同样的选择偏置，V3 的混合结果会变吗？</summary>

固定候选范围且没有数值舍入导致的新并列，同加一个数不改变相对排名。输出取的是原来的亲和分，所以权重也不动。改变个别偏置但没有越过入选线时同理。若把偏置放进归一化，已经是另一个算法。

</details>

<details>
<summary>训练时为了多出一道题，可以在原来的输入末尾再猜一个假标签吗？</summary>

不能。额外目标的下标不能越过可用真值。末尾缺几个就少计几个，或者另取含足够后续内容的合法样本。推理时产生的候选也不是训练样本的真值。

</details>

## 来源、阅读位置与许可

以下为**编者补充选读**。课堂曾鼓励阅读 DeepSeek 报告，不表示以下版本和小节列在当季指定阅读中。页码均按所链 arXiv 固定 PDF 物理页。标有“论文节译”的段落选译自下列前两篇论文，省略引文标号、缩短相邻说明并统一了术语；余下问题、图、数值例子、反例和推导是编者另作。没有把论文插图当课件，也没有复现实验。

1. Songlin Yang、Jan Kautz、Ali Hatamizadeh，*Gated Delta Networks: Improving Mamba2 with Delta Rule*，ICLR 2025。[arXiv:2412.06464v3](https://arxiv.org/abs/2412.06464v3)，2025-03-06，[固定 PDF](https://arxiv.org/pdf/2412.06464v3#page=2)。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。重点：页 2–3 §§2.1–2.2，页 4–6 §§3.1–3.4、式 (10)、表 1–2。分块对照另读页 4 式 (3)–(9)，实验限页 6–7 §4 设置、图 1、表 3–4 和页 8 开头的检索讨论。没有把附录的实现证明列为精读。
2. © 2022 William Fedus、Barret Zoph、Noam Shazeer，*Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity*，[JMLR 23(120)](https://jmlr.org/papers/v23/21-0998.html)。[arXiv:2101.03961v3](https://arxiv.org/abs/2101.03961v3)，2022-06-16，[固定 PDF](https://arxiv.org/pdf/2101.03961v3#page=5)。该 PDF 首页另有作者明确的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 声明；不是把 arXiv 的分发许可当作翻译授权。页 5–8 §§2.1–2.3、式 (1)–(6)、图 2–3；§2.4 仅读局部精度与页 9–10 表 1–2。另读页 29–30 附录 B、C、图 11、表 11 和[页 34 图 15](https://arxiv.org/pdf/2101.03961v3#page=34)路由伪代码。
3. DeepSeek-AI，*DeepSeek-V3 Technical Report*，2024 首发，[arXiv:2412.19437v2](https://arxiv.org/abs/2412.19437v2)，2025-02-18，[固定 PDF](https://arxiv.org/pdf/2412.19437v2#page=7)。页 7–11 §§2.1.1–2.2，图 2–3、式 (1)–(25)；[页 22–23 §4.2](https://arxiv.org/pdf/2412.19437v2#page=22) 和[页 26–28 §4.5](https://arxiv.org/pdf/2412.19437v2#page=26)表 4–5、图 9 及讨论，另核 §5.1 开头的样本量。[arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)不授予公众全文翻译权，本页只作独立解读。

[回到盘点算例](#/c/stanford-cs336-2026/lec/lec04?v=notes&section=ledger) · [课堂讲义第 56 页](#/c/stanford-cs336-2026/lec/lec04?v=draft&section=p56) · [Attention 与 RoFormer 的独立精读](#/c/stanford-cs336-2026/lec/lec03?v=materials)
