---
title: 线性代数与张量形状：甲店晚班的十杯茶
lectureId: bridge01
kind: 编者先修桥接；非 Stanford 官方讲次
before: lec02
source: Stanford CS336 Spring 2026 · L02 讲义；PyTorch 贡献者 · v2.9.0 API 文档
sourceVersion: lectures de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e；assignment1-basics a158843b20107949f1a8d7df1b05cd33b9166712
license: 茶店情境、算例与图为编者自拟；文档与讲义的署名和许可见页底。
status: L02 前的独立练习，讨论逻辑形状，不是作业环境或模型实测。
---

# 线性代数与张量形状：甲店晚班的十杯茶

甲店晚班卖了 3 杯堂食、7 杯外带。报表却写着 **50 杯**。你查了两次：两家店、每天两班、每班两项结果，程序给出的尺寸确实是 `(2, 2, 2)`。那 50 是哪儿来的？

每班的原始记录有三栏，顺序是 **堂食、备盖、外带**。一杯外带用一个盖。报表第一项算总杯数，第二项算备好的盖子还剩几个，负数表示要补。

| 原始记录 | 早班 | 晚班 |
| --- | --- | --- |
| 甲店 | 1，2，4 | 3，5，7 |
| 乙店 | 10，20，40 | 30，50，70 |

先用手指按住甲店晚班。程序从 0 编号，先选店再选班，就是 `[0,1]`。**把店和班的次序交换，仍然读 `[0,1]`，手指会落在哪张记录上？**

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

<form class="rag-reel" id="shop-axis" tabindex="-1" aria-labelledby="shop-axis-title">
<div class="rag-toolbar">
<strong id="shop-axis-title">两个 2 换个次序，哪一班被换走了？</strong>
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
<figure class="diagram" id="shop-axis-full" title="全图 · 地址一样，读到的班次不同"><img src="assets/diagrams/shop-axis.svg" width="456" height="406" alt="先店后班的 0、1 对应甲晚，先班后店则对应乙早。两班分别卖十杯、五十杯。" /></figure>
<p><strong>看编号，也看编号上方的名字</strong>同样写 0、1，第二种读法把第 0 班的第 1 家店取了出来。播放时找找，甲晚要往哪里搬。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shop-axis-1" title="1 / 4　先取甲店，再取晚班"><img src="assets/diagrams/shop-axis-1.svg" width="456" height="406" alt="行表示店，列表示班，右上角甲晚是三、五、七，合计十杯，差两个盖。" /></figure>
<p><strong>读一张小票</strong>第 0 行是甲，第 1 列是晚。三项中的 3 和 7 加起来是 10；5 个盖配 7 杯外带，差 2 个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shop-axis-2" title="2 / 4　整张记录换位置"><img src="assets/diagrams/shop-axis-2.svg" width="456" height="406" alt="转置交换两个非对角格，甲晚从右上去左下，乙早反向移动，甲早和乙晚不动。" /></figure>
<p><strong>交换前两根轴</strong>换的是整张小票，不是把堂食和外带对调。甲早与乙晚的两个编号相同，留在对角线上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shop-axis-3" title="3 / 4　照旧拿右上角"><img src="assets/diagrams/shop-axis-3.svg" width="456" height="406" alt="行改成班，列改成店。仍取 0、1 命中乙早，十加四十得五十，二十减四十得负二十。" /></figure>
<p><strong>50 也有一张真实的小票</strong>新表第 0 行是早，第 1 列是乙。加减法一点没错，错的是把这份结果交给甲晚。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shop-axis-4" title="4 / 4　在新表找回甲晚"><img src="assets/diagrams/shop-axis-4.svg" width="456" height="406" alt="先班后店时沿第 1 行、第 0 列找到甲晚，重新得到十杯、余盖负二。" /></figure>
<p><strong>名字跟着记录走</strong>现在要先找晚班 1，再找甲店 0。若下游约好先店后班，应在交付前把轴换回去，而不是只改这一处取数。</p>
</div>
</div>
</form>

## 1. 一个数要几张标签？

读出那个 **7**，先要说清哪家店、哪个班，还要说清哪一栏。这三个可以分别改变的方向叫三根**轴**。把同样格式的记录按这些方向排好，就是这里的三维**张量** `X`。`X[0,1]` 取一整行 `[3,5,7]`，`X[0,1,2]` 才取到 7。

| 轴有多长 | 茶店里代表什么 | 换成一批句子 | 用哪个下标找 |
| --- | --- | --- | --- |
| B = 2 | 店数 | 批次里的样本数 | b |
| T = 2 | 每店的班次数 | 每条序列的位置数 | t |
| D = 3 | 原记录的栏数 | 每个位置的输入特征数 | d |
| K = 2 | 报表的栏数 | 每个位置的输出特征数 | k |

于是 `X` 的形状是 `[B,T,D]`，报表 `Y` 的形状是 `[B,T,K]`。**大写写长度，小写找一格。** 先写名字再填数字，才能看出 `[T,B,K]` 交给期待 `[B,T,K]` 的人为什么会出错。

<details>
<summary>读代码时，rank、负下标和长度为 1 的轴怎样区分？</summary>

这里的 rank 是张量的轴数，不是矩阵中线性无关行的最大数目。一个标量张量形状为 `()`，一个向量是 `(D,)`，显式的一列是 `(D,1)`，分别有零、一、两根轴。长度为 1 的轴仍占一个位置。

对 `[B,T,D]`，`dim=0` 是店，`dim=1` 和 `dim=-2` 都是班，`dim=-1` 是输入栏。换成 `[T,B,D]` 后，`-2` 指店了。`transpose(0,1)` 明确交换两根轴；`reshape` 按原来的逻辑元素顺序重新分组，不负责交换这两个下标。这里两根轴等长，直接改成同样的形状，甲晚根本不会移动。至于是否共享存储，另看[内存语义](#/c/stanford-cs336-2026/lec/bridge05?v=notes)。

</details>

## 2. 三项输入怎样变成两项结果？

只看甲晚 `[3,5,7]`。要算总杯数，就拿堂食和外带，跳过备盖。把「要」记成 1、「不要」记成 0。算余盖时还需要一个 −1，表示外带每多一杯就少一个盖。把两条规则竖着并排写成一张**权重矩阵** `W`：

| 输入的哪一项 | 总杯数 k = 0 | 余盖 k = 1 |
| --- | ---: | ---: |
| 堂食 | 1 | 0 |
| 备盖 | 0 | 1 |
| 外带 | 1 | −1 |

**先猜：同一个 7，两次分别给结果添了多少？** 图里为了逐项对齐，把选中的一列横过来放在原记录下面。

<form class="rag-reel" id="cup-dot" tabindex="-1" aria-labelledby="cup-dot-title">
<div class="rag-toolbar">
<strong id="cup-dot-title">盯住一个输出格，三对数往哪里去？</strong>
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
<figure class="diagram" id="cup-dot-full" title="全图 · 同一排输入，两列不同的权重"><img src="assets/diagrams/cup-dot.svg" width="456" height="406" alt="甲晚三、五、七分别乘第一列得到三、零、七，乘第二列得到零、五、负七。加总得十和负二。" /></figure>
<p><strong>一列管一个问题</strong>同一个输入可以被两列用到。先沿总杯数这一列走，每次只做同一栏的乘法，别把两个输出混起来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cup-dot-1" title="1 / 4　选总杯数这一列"><img src="assets/diagrams/cup-dot-1.svg" width="456" height="406" alt="堂食三、备盖五、外带七，下方依次摆上总杯数的三个权重一、零、一。" /></figure>
<p><strong>先选好输出的地址</strong>店是甲，班是晚，输出选总杯数。这三个选择在接下来的三次乘法里都不动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cup-dot-2" title="2 / 4　把前两对送往同一格"><img src="assets/diagrams/cup-dot-2.svg" width="456" height="406" alt="第一对三乘一得三，第二对五乘零得零，两条线汇入总杯格，暂得三。" /></figure>
<p><strong>备盖也有对应位置</strong>第二项的权重是 0，不是把 5 挪去乘下一个 1。现在只收到 3，还没算外带。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cup-dot-3" title="3 / 4　接上最后一对"><img src="assets/diagrams/cup-dot-3.svg" width="456" height="406" alt="第三对七乘一得七，三条线汇入总杯格，三加零加七得十。" /></figure>
<p><strong>一个数代替三项贡献</strong>三次乘法、一次汇总，写入的只是总杯数这一个格。换到另一项输出，还得回去读原记录。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cup-dot-4" title="4 / 4　换余盖这一列"><img src="assets/diagrams/cup-dot-4.svg" width="456" height="406" alt="三、五、七改配零、一、负一，三个乘积零、五、负七汇入余盖格，得负二。" /></figure>
<p><strong>7 这回贡献负数</strong>总杯数的 10 留在原处。余盖从 5 个备盖里扣掉 7 个，第二格写 −2。</p>
</div>
</div>
</form>

一排数和另一排数按位相乘再相加，叫**内积**。矩阵乘法 `X @ W` 为每张小票和每列规则各做一次内积。输入栏 `d` 有三种取值，最后都汇入同一个格，这叫**收缩**。店、班和输出栏仍能分别选，所以结果有 2 × 2 × 2 个数。`X * W` 是逐元素乘法，不替你做这个汇总；本例末轴 3 对 2，连逐项对齐也做不到。

| 报表 `[总杯数, 余盖]` | 早班 | 晚班 |
| --- | --- | --- |
| 甲店 | `[5,−2]` | `[10,−2]` |
| 乙店 | `[50,−20]` | `[100,−20]` |

**四张小票用同一张表，不是把四张小票加在一起。** 把「小票」换成词元向量，就是同一个线性映射逐位置作用。想看这些乘法怎样变成计算量，接着读 [L02 笔记的一格输出](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=one-cell)。

<details>
<summary>从单个元素推到矩阵、批次和向量的形状表</summary>

把一张小票写成 $[u,v,w]$，两项输出就是 $[u+w,v-w]$。若先把许多小票摞成 $M$ 行、每行 $D$ 栏的矩阵 $A$，那么 $A$ 的一行配 $W$ 的一列。拆回店和班两个编号，求和范围仍只有输入栏：

$$
\begin{aligned}
(AW)_{mk}&=\sum_{d=0}^{D-1} A_{md}W_{dk},\\
Y_{btk}&=\sum_{d=0}^{D-1} X_{btd}W_{dk},\\
Y_{0,1,0}&=3\times1+5\times0+7\times1=10.
\end{aligned}
$$

| PyTorch `matmul` 或 `@` 的两边 | 输出 | 解释 |
| --- | --- | --- |
| `(D,) @ (D,)` | `()` | 一次内积，得标量 |
| `(M,D) @ (D,)` | `(M,)` | 每行读同一向量 |
| `(D,) @ (D,K)` | `(K,)` | 一行配 K 列 |
| `(M,D) @ (D,K)` | `(M,K)` | 每行配每列 |
| `(B,M,D) @ (B,D,K)` | `(B,M,K)` | 第 b 份输入只用第 b 张表 |
| `(B,M,D) @ (D,K)` | `(B,M,K)` | 各份共用一张表 |

双方至少二维时，末两轴按矩阵乘法处理，中间相接的 D 要相等；更靠前的轴才按广播规则对齐。一维在左时临时补成一行，在右时临时补成一列，再删掉临时的轴。内积的两端都是一维，结果就没有轴。

容易误读的是 `(B,D) @ (B,D,K)`。左侧已经是矩阵，第一根 B 被看成行数；右侧另有 B 张表。结果为 `(B,B,K)`，每张表都算了全部行。若要逐店一对一，用 `bd,bdk->bk` 指明对应关系，或在左侧保留一根长度为 1 的行轴再乘，得到 `(B,1,K)`。

</details>

## 3. 每家店一个系数，为什么两家都只改了第二栏？

把报表当作两组测试数据。甲店原样保留，乙店所有数乘 2。有人直接写 `Y * scale`，其中 `scale` 的值为 `[1,2]`、形状为 `(2,)`。算之前先想：**甲店晚班的余盖应该变吗？**

<form class="rag-reel" id="scale-axis" tabindex="-1" aria-labelledby="scale-axis-title">
<div class="rag-toolbar">
<strong id="scale-axis-title">让 1 和 2 沿着列走，还是沿着店走？</strong>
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
<figure class="diagram" id="scale-axis-full" title="全图 · 只看晚班，两种乘法的形状相同"><img src="assets/diagrams/scale-axis.svg" width="456" height="406" alt="甲晚十、负二和乙晚一百、负二十。按栏乘得到十、负四和一百、负四十；按店乘得到十、负二和二百、负四十。" /></figure>
<p><strong>别只查右下角</strong>两种写法都会把乙晚的 −20 变成 −40。看甲晚的第二栏，或者乙晚的第一栏，才能分清。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-axis-1" title="1 / 4　先拿三栏的原记录试"><img src="assets/diagrams/scale-axis-1.svg" width="456" height="406" alt="两个系数从右与三个输入栏对齐，长度二与三不相容。" /></figure>
<p><strong>在输入上反而容易发现</strong>X 有三栏。长度 2 不是 1，也不是 3，不能直接对上。程序不会因为恰有两家店就自动改对齐方向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-axis-2" title="2 / 4　换成只有两栏的报表"><img src="assets/diagrams/scale-axis-2.svg" width="456" height="406" alt="输出的末轴长度变成二，一和二从上方分别接到总杯数、余盖两列。" /></figure>
<p><strong>报错消失了</strong>换成 Y，最后一轴的 2 正好能接上。小向量被当作只有两栏的一排，没有店号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-axis-3" title="3 / 4　顺着两列用到底"><img src="assets/diagrams/scale-axis-3.svg" width="456" height="406" alt="两列向下延展。两家店的第一栏都乘一，第二栏都乘二，甲晚余盖成了负四。" /></figure>
<p><strong>系数被所有店共用</strong>甲晚变成 10、−4；乙晚变成 100、−40。两家都只改了第二栏，早班也会如此。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-axis-4" title="4 / 4　把系数移到店轴"><img src="assets/diagrams/scale-axis-4.svg" width="456" height="406" alt="两个系数移到行首，横向覆盖同店两栏。甲晚仍为十、负二，乙晚变为二百、负四十。" /></figure>
<p><strong>明确留下店号</strong>改成两店、一个班位、一个栏位。每店的数横跨两栏，也能在早晚两班复用。</p>
</div>
</div>
</form>

这种**用一份数去配许多格**的规则叫广播。逐元素运算支持广播时，从最右边开始对齐，缺的轴在左边补 1。只考虑各轴长度为正的情形：对应长度要么相等，要么有一个是 1；结果取两者中较大的长度。长度 1 表示沿这个方向反复读同一份，不要求先复制成一大张表。

- `(2,)` 对 `Y` 相当于 `(1,1,2)`，按输出栏选系数。
- `scale[:,None,None]` 是 `(2,1,1)`，才是按店选系数。中间那个 1 让早晚共用，末尾的 1 让两栏共用。
- 若要按早晚选，就写 `(1,2,1)`。**长度同为 2，区别全在两个 1 放在哪里。**

<details>
<summary>换成不相等的尺寸 (2,3,4)，再练一次从右对齐</summary>

对两条句子、每条三个位置、每个位置四个特征，输出想保持 `(2,3,4)`：

| 哪些格共用一个数 | 小张量形状 | 补齐后三根轴 |
| --- | --- | --- |
| 同一特征 | `(4,)` | `(1,1,4)` |
| 同一样本 | `(2,1,1)` | `(2,1,1)` |
| 同一位置 | `(3,1)` | `(1,3,1)` |

直接拿 `(2,)` 或 `(3,)` 都会撞上末轴的 4。上面说的是普通非原地运算。原地更新不能要求被写入的那一方靠广播变大。

</details>

### 两张小票减两个目标，怎么多出两份误差？

换两张试算小票。预测杯数写成一列 `[[10],[20]]`，实际杯数写成一维 `[1,2]`。目标是第一张减 1，第二张减 2。有人说：「平均误差是 13.5，算对了。」**有没有可能均值对，配对却错了？**

<form class="rag-reel" id="pair-grid" tabindex="-1" aria-labelledby="pair-grid-title">
<div class="rag-toolbar">
<strong id="pair-grid-title">一对一，还是每张都和两张比？</strong>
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
<figure class="diagram" id="pair-grid-full" title="全图 · 四个差里只有两个属于同一张小票"><img src="assets/diagrams/pair-grid.svg" width="456" height="406" alt="十、二十各减一、二得到九、八、十九、十八。按票号应只保留九与十八。" /></figure>
<p><strong>沿行和列各找一次票号</strong>横排的目标额外开出一根轴。红色两格各用了别人的目标。播放后把这排数立起来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-grid-1" title="1 / 4　两个方向各有两项"><img src="assets/diagrams/pair-grid-1.svg" width="456" height="406" alt="预测是一列，目标从右对齐成一排。空表共有两行两列。" /></figure>
<p><strong>先数结果有几格</strong>预测的形状是两行一列；目标按一行两列对齐。每一边都能沿长度为 1 的方向展开。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-grid-2" title="2 / 4　第一张也减了第二个目标"><img src="assets/diagrams/pair-grid-2.svg" width="456" height="406" alt="第一行的十同时减一和二，写下九和八。" /></figure>
<p><strong>右上格多出来了</strong>9 属于第一张；8 是第一张的预测减去第二张的实际值，不是任何一张的真实误差。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-grid-3" title="3 / 4　第二张又减了第一个目标"><img src="assets/diagrams/pair-grid-3.svg" width="456" height="406" alt="第二行写下十九和十八。四项普通平均为十三点五。" /></figure>
<p><strong>错配不一定改变均值</strong>8 比 9 少 1，19 又比 18 多 1。四项加起来 54，除以 4，仍是 13.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-grid-4" title="4 / 4　把目标竖起来"><img src="assets/diagrams/pair-grid-4.svg" width="456" height="406" alt="两个目标变成与预测同形的列，只剩九和十八，平均仍为十三点五。" /></figure>
<p><strong>一张票只占一行</strong>让目标变成两行一列。同一行相减，不再多出一根独立的目标轴。两项之和是 27。</p>
</div>
</div>
</form>

`(2,1) - (2,)` 实际按 `(2,1) - (1,2)` 计算，得到 `(2,2)`，叫**笛卡尔积**式的两两比较。改为 `prediction - target[:,None]`，两边都是 `(2,1)`。若业务本来就要求逐项对应，先确认形状一致，再确认两边的行序相同。

为什么连均值都能蒙混过去？把所有组合都算上，每份预测和每份实际值恰好都用了两次。平均后还是「平均预测减平均实际」。但先平方再平均，正确的两项给 **202.5**，错配的四项给 **207.5**。最后只检查有没有一个正常的数字，发现不了多算了什么。

## 4. 把哪几格加起来，谁还能单独查？

四张原记录重新摊开。这回不算报表，只练习给数字分组。想查甲店一天有多少杯外带，应该把甲店的三个栏位横着加，还是把同一栏早晚两数竖着加？

<form class="rag-reel" id="sum-axis" tabindex="-1" aria-labelledby="sum-axis-title">
<div class="rag-toolbar">
<strong id="sum-axis-title">同样十二个数，换一个汇总方向</strong>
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
<figure class="diagram" id="sum-axis-full" title="全图 · 一张小票的合计与一家店的分栏合计"><img src="assets/diagrams/sum-axis.svg" width="456" height="406" alt="沿栏合计得到甲店七、十五和乙店七十、一百五十。沿班合计得到甲店四、七、十一和乙店四十、七十、一百一十。" /></figure>
<p><strong>沿着消失的轴加</strong>横着合并后还分早晚，竖着合并后还分堂食、备盖、外带。只有后者能直接查甲店一天的外带数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sum-axis-1" title="1 / 4　把每行三栏收成一格"><img src="assets/diagrams/sum-axis-1.svg" width="456" height="406" alt="甲早一加二加四为七，甲晚为十五；乙早七十，乙晚一百五十。" /></figure>
<p><strong>店和班都保留</strong>每一行出一个数，共四个。15 把备盖也算进去了，这是为练求和，不是晚班卖了 15 杯。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sum-axis-2" title="2 / 4　同店的早晚两行相加"><img src="assets/diagrams/sum-axis-2.svg" width="456" height="406" alt="每店的两行按列相加。甲店得到四、七、十一，乙店得到四十、七十、一百一十。" /></figure>
<p><strong>不再分早晚</strong>甲店的外带栏是 4 加 7，得到 11。还分店、还分栏，但已经不能从 11 单独读出晚班卖了多少。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sum-axis-3" title="3 / 4　同班的两家店相加"><img src="assets/diagrams/sum-axis-3.svg" width="456" height="406" alt="按早晚分组，甲乙同栏相加，早班十一、二十二、四十四，晚班三十三、五十五、七十七。" /></figure>
<p><strong>不再分甲乙</strong>这次把乙早搬到甲早旁边。输出也是两行三列，第一行却回答两店早班合计，不再回答甲店全天。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sum-axis-4" title="4 / 4　所有数字汇成一个"><img src="assets/diagrams/sum-axis-4.svg" width="456" height="406" alt="四行的和七、十五、七十、一百五十继续流向同一个数二百四十二。" /></figure>
<p><strong>连地址也收掉</strong>所有店、班、栏都加在一起。242 只是这张数表的总和，不是有实际意义的销量。</p>
</div>
</div>
</form>

把若干格汇成一个数叫**归约**。`sum` 求和，`mean` 求平均。`dim` 指定沿谁汇总，而不是要留下谁。问「甲店全天外带」时，店号、栏号要留，早晚要合，所以用 `X.sum(dim=1)`，取结果的 `[0,2]`。

| 选哪根轴归约 | 结果还能怎样查 | 本例形状 |
| --- | --- | --- |
| `X.sum(dim=-1)` | 哪家店、哪个班 | `(2,2)` |
| `X.sum(dim=1)` | 哪家店、哪一栏 | `(2,3)` |
| `X.sum(dim=0)` | 哪个班、哪一栏 | `(2,3)` |
| `X.sum()` | 一个总数 | `()` |
| `X.sum(dim=-1, keepdim=True)` | 每家每班只剩一个栏位 | `(2,2,1)` |

### 只剩一个数，为什么还要留一根轴？

假设要把一行数都减去**本行的平均数**，让结果加起来为零。这是一次纯数值练习。甲晚的 `[3,5,7]` 平均是 5，各减 5 变成 `[−2,0,2]`。此时按栏求出的四个均值若只排成 `(2,2)`，拿去减原表会碰上末轴 3，直接报错。

故意把外带栏删掉，只留前两栏，记为 `Z`。末轴也长 2 了。甲晚 `[3,5]` 应该都减 4。**去掉报错就能得到 `[−1,1]` 吗？**

<form class="rag-reel" id="keep-slot" tabindex="-1" aria-labelledby="keep-slot-title">
<div class="rag-toolbar">
<strong id="keep-slot-title">平均数该从哪一行送回来？</strong>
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
<figure class="diagram" id="keep-slot-full" title="全图 · 同一张均值表，减回去的位置不同"><img src="assets/diagrams/keep-slot.svg" width="456" height="406" alt="甲晚三、五应各减四。丢掉末轴后实际减去乙早十五和乙晚四十，得负十二、负三十五。保留末轴后得到负一、一。" /></figure>
<p><strong>只追踪甲晚这一行</strong>一个均值要给同一行用两次。若把四个均值误当成按班、按栏排列，两个数甚至会各减一个不同的均值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-slot-1" title="1 / 4　每一行各算一次平均"><img src="assets/diagrams/keep-slot-1.svg" width="456" height="406" alt="四行分别是 一与二、三与五、十与二十、三十与五十，均值依次一点五、四、十五、四十。" /></figure>
<p><strong>先算均值，没有分歧</strong>现在只用两栏，每行除以 2。甲晚的 4 来自 3 和 5；乙店两班分别是 15 和 40。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-slot-2" title="2 / 4　删掉末尾的 1"><img src="assets/diagrams/keep-slot-2.svg" width="456" height="406" alt="两行两列的均值表按右端对齐到了班、栏，晚班选中第二行十五和四十。" /></figure>
<p><strong>两根轴一起错位</strong>原来两行是甲乙，现在被当成早晚；原来两列是早晚，现在被当成两栏。甲晚索引里的晚，选到了原先的乙店。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-slot-3" title="3 / 4　把错位的数送回去"><img src="assets/diagrams/keep-slot-3.svg" width="456" height="406" alt="甲晚三减十五得负十二，五减四十得负三十五，结果和为负四十七。" /></figure>
<p><strong>试试该为零的和</strong>所得两数加起来是 −47，立刻暴露问题。光看形状，结果仍是两店、两班、两栏。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-slot-4" title="4 / 4　保留长度为 1 的末轴"><img src="assets/diagrams/keep-slot-4.svg" width="456" height="406" alt="甲晚的均值四从一个栏位分给三和五，得到负一和一，和为零。" /></figure>
<p><strong>只沿最后一轴展开</strong>保留栏位后，店号和班号仍选中甲晚。两个数都减 4，结果才互相抵消。</p>
</div>
</div>
</form>

`keepdim=True` 保留的是**轴的位置**，不是那根轴上的全部旧数值。均值表写成 `[B,T,1]`，减回去时只沿末轴展开。`keepdim=False` 得到 `[B,T]`，广播却把它看成 `[1,B,T]`，这两个名字就对到了原表的班和栏上。

<details>
<summary>在 PyTorch 中，平均还有哪两个条件？</summary>

对这里的小整数，先转浮点再求均值，例如 `Z = X[..., :2].float()`，再看 `Z.mean(dim=-1, keepdim=True)`。`torch.mean` 要使用浮点或复数类型，不能把下方整数微例中的 `x` 直接当作浮点张量。

平均还要选分母。若甲店某班没有营业，用零把表补齐，不等于观察到该班卖了零杯。想算「每个营业班平均销量」，就只累计有效班次、除以有效班次数。若一个也没有，平均未定义。误把填充格算进分母的后果，见[给实际目标计分](#/c/stanford-cs336-2026/lec/bridge02?v=notes)。

</details>

## 5. 把要保留的名字写到箭头右边

`torch.einsum("btd,dk->btk", X, W)` 把前面的乘法写成一行：小票按店、班、输入栏排列，规则按输入栏、输出栏排列。**先读右边**，要留店、班、输出栏；再读左边，只有输入栏 `d` 没留下，按它配对相乘并求和。

试着改一个地方：删掉右边的 `b`，或者让 `k` 跑到 `t` 前面。哪种会把两家店真的加在一起？哪种连形状都不变？

<form class="rag-reel" id="out-axes" tabindex="-1" aria-labelledby="out-axes-title">
<div class="rag-toolbar">
<strong id="out-axes-title">少写一个字母，和换两个字母，有什么不同？</strong>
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
<figure class="diagram" id="out-axes-full" title="全图 · 保留、换位、合并三种去向"><img src="assets/diagrams/out-axes.svg" width="456" height="406" alt="甲店按班再按栏为五、负二与十、负二，按栏再按班为五、十与负二、负二。漏写店号后早班汇为五十五、负二十二。" /></figure>
<p><strong>跟着甲晚的 10 走</strong>换序后 10 还单独存在。丢了店号，10 就会和乙晚的 100 加在一起。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="out-axes-1" title="1 / 4　先定一格的下标"><img src="assets/diagrams/out-axes-1.svg" width="456" height="406" alt="固定甲晚的总杯格，三项贡献三、零、七落入店零班一栏零，得到十。" /></figure>
<p><strong>右边给出地址</strong>输出写 b、t、k，先固定为 0、1、0。d 不在右边，所以三份乘积都交到这一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="out-axes-2" title="2 / 4　把同样的规则用到每一格"><img src="assets/diagrams/out-axes-2.svg" width="456" height="406" alt="两店各有早晚两行、每行两栏。甲晚的十在甲表左下。" /></figure>
<p><strong>有八个独立的地址</strong>保留三个字母，每个都能取 0 或 1。两张小表分开，行是班，列是报表栏。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="out-axes-3" title="3 / 4　只换右侧的顺序"><img src="assets/diagrams/out-axes-3.svg" width="456" height="406" alt="输出改为店、栏、班。表内十和负二交换位置；同一地址零、一、零现在是甲早的余盖负二。" /></figure>
<p><strong>数没少，地址变了</strong>甲晚总杯数移到 0、0、1。若仍把 0、1、0 当成甲晚总杯数，就会读到 −2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="out-axes-4" title="4 / 4　从原式删去店号"><img src="assets/diagrams/out-axes-4.svg" width="456" height="406" alt="两个早班总数五与五十合成五十五，两个晚班十与一百合成一百一十。两班余盖都为负二十二。" /></figure>
<p><strong>这回真的少了一根轴</strong>从原来的 b、t、k 改为 t、k。店号和输入栏都要加掉，只剩早晚两行，不能再按店取数。</p>
</div>
</div>
</form>

| PyTorch 的显式写法 | 输出的轴 | 你在做什么 |
| --- | --- | --- |
| `btd,dk->btk` | `[B,T,K]` | 各位置共用同一张权重表 |
| `btd->bt` | `[B,T]` | 按输入栏求和 |
| `btd->bd` | `[B,D]` | 按班求和 |
| `btd,bsd->bts` | `[B,T,S]` | 同一店里，第一组每行和第二组每行都算内积 |

最后一行里，`b` 在两份输入里都出现，**但它在输出里，所以不求和**。`t` 和 `s` 用不同字母，两组位置可以自由配对。拿 `X` 自己和自己比，甲早与甲晚的内积是 1 × 3 + 2 × 5 + 4 × 7 = **41**；乙店对应值是 **4100**，因为两边都大了十倍。若两组都写 `t` 且输出写 `bt`，就只比同一班次，连 41 那一格都没有了。

[对照 L02 译稿 19:18–20:52 的内积](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=einsum)与[20:52–22:50 的批内配对](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=batch)。那里用 `einops.einsum`，可以写完整轴名，模式串放在操作数后面；这里用 `torch.einsum` 的字符串接口，单个字母标一根轴，模式串放在前面。两者不要混写。

<details>
<summary>不写箭头会怎样？同一个输入里出现两次 i 呢？</summary>

省略输出时，PyTorch 会按字母顺序排出在输入里仅出现一次的下标。没有省略号时，`btd,dk` 因而得到 `bkt`，并不是想要的 `btk`。若有省略号，隐式输出先放省略号代表的轴。需要一眼看清对应关系时，显式写右侧更稳妥。

同名轴跨输入要能广播；若只允许样本一一匹配，还要自己检查店数和顺序。同一个输入内重复字母则要求两轴等长，先取对角线。比如对甲店的两行两列报表，`ii->i` 取 `[5,−2]`，`ii->` 把这两项再加成 3。参看 [L02 资料中故意删掉批次名的对照](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=reduce-batch)。

</details>

## 6. 不知道整张答案，怎样抓到拿错小票的程序？

让甲店晚班多接一杯外带，原表里只把 `X[0,1,2]` 从 7 改成 8。先别重算全表。沿着权重矩阵的外带那一行看，**哪两个数必定变化？哪六个一定不变？**

<form class="rag-reel" id="spot-delta" tabindex="-1" aria-labelledby="spot-delta-title">
<div class="rag-toolbar">
<strong id="spot-delta-title">用一杯外带追踪整条路径</strong>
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
<figure class="diagram" id="spot-delta-full" title="全图 · 同一次改动，落在两个不同地址"><img src="assets/diagrams/spot-delta.svg" width="456" height="406" alt="甲晚多一杯外带，两个输出增量为正一、负一。按店班写到零、一；错轴后按班店写到一、零。" /></figure>
<p><strong>对照变化的位置</strong>下方小表只画新值减旧值。即便两份结果里的改变量完全相同，出现的位置仍能揭出错轴。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spot-delta-1" title="1 / 4　只改一张小票的最后一项"><img src="assets/diagrams/spot-delta-1.svg" width="456" height="406" alt="甲晚的外带从七变八，其余输入不变。" /></figure>
<p><strong>先控制变化范围</strong>不是把四张小票都重做一遍。只有一个输入变了，找它能走到的输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spot-delta-2" title="2 / 4　从同一项分出两条路"><img src="assets/diagrams/spot-delta-2.svg" width="456" height="406" alt="多出的一杯乘上外带对应的两个权重一与负一，得到正一和负一。" /></figure>
<p><strong>方向由规则决定</strong>只改了第三项，前两项的贡献原样抵消。外带多一杯，总杯数加 1，余盖减 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spot-delta-3" title="3 / 4　把这对变化写给甲晚"><img src="assets/diagrams/spot-delta-3.svg" width="456" height="406" alt="变动写进右上角零、一。甲晚十、负二变成十一、负三，其他六项增量为零。" /></figure>
<p><strong>再查另外六个数</strong>共用一套规则，并不意味着别的店也要变化。只该有一个班的两个输出发生改变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spot-delta-4" title="4 / 4　在错轴程序里重做一次"><img src="assets/diagrams/spot-delta-4.svg" width="456" height="406" alt="交换前两轴后，增量出现在左下角一、零，右上角零、一仍然是乙早的五十和负二十。" /></figure>
<p><strong>再看开头那个 50</strong>改了甲晚，原程序显示的 50 却没动。变化跑到了另一个地址，先查店与班的顺序，不必先怀疑乘法。</p>
</div>
</div>
</form>

做形状测试时，先试 `B=2,T=3,D=5` 这种长度不同的输入，交换前两轴立刻会露馅。再试本页两个 2 相邻、数值不对称的表，手算一个非对角位置，最后只动一项检查影响范围。要是输入全为 1，交换前两轴后连数值也会一样；只查左上角，甲早又恰好不动。

<details>
<summary>已有 PyTorch 时：独立核对整数小票、归约和错配</summary>

小写 `x`、`w` 就是上面的原表和权重表。预期输出是逐行手算的结果，不是再调用一遍矩阵乘法得来的。两种乘法若共用了错序的输入，它们完全可能彼此一致。

```python
import torch

x = torch.tensor([[[1, 2, 4], [3, 5, 7]],
                  [[10, 20, 40], [30, 50, 70]]])
w = torch.tensor([[1, 0], [0, 1], [1, -1]])
expected = torch.tensor([[[5, -2], [10, -2]],
                         [[50, -20], [100, -20]]])
y = x @ w
assert torch.equal(y, expected)
assert torch.equal(torch.einsum("btd,dk->btk", x, w), expected)
assert torch.equal(x.sum(dim=-1), torch.tensor([[7, 15], [70, 150]]))
assert x.sum(dim=-1, keepdim=True).shape == (2, 2, 1)
wrong = x.transpose(0, 1) @ w
assert wrong.shape == y.shape
assert not torch.equal(wrong, y)
prediction = torch.tensor([[10], [20]])
target = torch.tensor([1, 2])
assert (prediction - target).shape == (2, 2)
assert torch.equal(prediction - target[:, None], torch.tensor([[9], [18]]))
print(y[0, 1].tolist(), wrong[0, 1].tolist())
```

应该看到 `[10, -2] [50, -20]`。这里用小整数，专看取数是否正确。**文档版本、独立示例的运行环境、课程实验依赖是三件事。** 接口说明对照 PyTorch 2.9.0；这段小例有 Python 3.11.8、PyTorch 2.5.1 CPU 的运行记录。固定版 A1 则要求 Python 3.12 或 3.13，锁定 PyTorch 2.11.0。做实验按作业自己的环境走。

</details>

## 7. 换一组尺寸，先说一格是什么意思

<details>
<summary>输入 (2,3,4)，权重 (4,5)。输出有几个数？每个数由几项合成？</summary>

输出 `(2,3,5)`，有 30 个数。每个数固定样本、位置和输出栏，把四个输入特征和权重列逐项相乘后求和。[再看一列如何汇入一格](#/c/stanford-cs336-2026/lec/bridge01?v=notes&section=cup-dot)。

</details>

<details>
<summary>给三个位置各加一个数，可以直接把 (3,) 加到 (2,3,4) 上吗？</summary>

不行。3 会先遇到 4。用 `(3,1)` 或 `(1,3,1)`，让位置对位置，同一个位置的四个特征共用一个数。[移动系数的位置](#/c/stanford-cs336-2026/lec/bridge01?v=notes&section=scale-axis)。

</details>

<details>
<summary>若换成 btd,dk-&gt;tk，第一行的两个数是什么？</summary>

第一行现在指早班。总杯数 5 + 50 = 55，余盖 −2 − 20 = −22。整个结果是两班、两栏的 `(2,2)`，已没有店轴。[回看合并过程](#/c/stanford-cs336-2026/lec/bridge01?v=notes&section=out-axes)。

</details>

<details>
<summary>既然输出都是 (2,2,2)，按八个数的总和验收够不够？</summary>

不够。转置只是换位置，连整体求和都不会改变。拿非均匀数据确认甲晚的一个格，再用[只改一个输入的试验](#/c/stanford-cs336-2026/lec/bridge01?v=notes&section=spot-delta)确认影响落点。如果连测试输入也在换轴下对称，需要先换输入。

</details>

回到 [L02：张量与资源核算](#/c/stanford-cs336-2026/lec/lec02?v=notes)，先写出一格要乘哪些数，再数一共多少格。若把逐样本配对错做成了两两配对，连后面的计算量都要多算一根轴。

## 来源与延伸阅读

- Stanford CS336，Spring 2026，L02 固定讲义 [Tensors](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_02.py#L89-L110) 与 [einops 的动机、收缩、归约和重排](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_02.py#L214-L276)。这是学期后的 handout，不是 recording 版；正文链接的讲述时间取自 L02 中文译稿的字幕分段，并非本页有录像。
- PyTorch 贡献者，编者补充阅读，固定 v2.9.0：[矩阵乘法及向量、批次示例](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L7575-L7657)、[广播说明](https://github.com/pytorch/pytorch/blob/v2.9.0/docs/source/notes/broadcasting.rst)、[按轴求和](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L10829-L10884)、[均值与输入类型](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L6874-L6914)、[keepdim](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L112-L115)。广播示例限普通正尺寸张量。
- 同版 PyTorch：[einsum 方程、显式输出与对角线](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/functional.py#L176-L222)、[reshape](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L9474-L9499)、[transpose](https://github.com/pytorch/pytorch/blob/v2.9.0/torch/_torch_docs.py#L11487-L11524)。第一方源码及文档见 [BSD 三条款许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)。讲义未核实全文翻译授权，以上均为自主讲解。
- CS336 Staff，Spring 2026 A1 的 [Python 与框架版本约束](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/pyproject.toml#L6-L17) 和 [torch 锁定项](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/uv.lock#L913-L914)，仅用于区分课程环境与补充文档。
