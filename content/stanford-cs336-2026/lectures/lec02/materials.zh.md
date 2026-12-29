---
title: 输出对了，梯度为什么还能错？从 einops 到 PyTorch 的保存与重算规则
source: Alex Rogozhnikov 与 einops 贡献者 · einops 0.8.2；PyTorch 贡献者 · PyTorch 2.15 文档
license: 编者选读、独立算例与图解。原文、版本、使用范围与许可见页底。
status: 课外 API 阅读，不是课程指定论文或整篇译文。图中数值为构造例，非框架内存或性能测量。
---

# 输出对了，梯度为什么还能错？

**两次计算都返回 9。第一次对输入求导得到 6，第二次却给了 10。哪一次能信？**

有个小函数，先给输入加一个偏移，再平方。输入 2，偏移 1，结果确实是 9。为了少占内存，第二次没有把加完的 3 一直留到求导，而是准备到时候再算。只改了这个选择，答案就一定不会变吗？[先看重放时的一格偏移](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=replay-drift)。

读框架文档时，有三个问题比记函数名有用：**哪一个数到了哪个位置？哪些值必须留到反向？重建时能不能得到原来的数？** 下面是编者选读的接口规则，图和反例另行构造，不是课程额外布置的阅读任务。

## 1. 六个数一个没丢，为什么第二个位置错了？

把一条记录里的两组传感器读数排成两行。上排甲是 **1、2、3**，下排乙是 **4、5、6**。每一列是同一个时刻。现在要把两组读数合进一行，交给后面一个假设“前三个数来自甲”的程序。

**先猜**：第二个位置应该是 2 还是 4？如果只检查“有六个数、总和等于 21”，能发现填错了吗？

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

<form class="rag-reel" id="pack-order" tabindex="-1" aria-labelledby="pack-order-title">
<div class="rag-toolbar">
<strong id="pack-order-title">合成一轴，括号里谁走得快？</strong>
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
<figure class="diagram" id="pack-order-full" title="合成一轴，括号里谁走得快？"><img src="assets/diagrams/pack-order.svg" width="456" height="422" alt="甲为 1、2、3，乙为 4、5、6。按组再按时刻排成 1、2、3、4、5、6，按时刻再按组排成 1、4、2、5、3、6。" /></figure>
<p><strong>同一张表，沿两条路读</strong>蓝绿色读数来自甲，紫色来自乙。箭头只改变读取次序。两条输出带的长度相同，第二格的来路不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pack-order-1" title="1 / 4　锁定第一个格子"><img src="assets/diagrams/pack-order-1.svg" width="456" height="422" alt="上方甲的 1 被圈出，两条输出带的第一格都收到 1。" /></figure>
<p><strong>起点相同不能区分两条路</strong>不论按组还是按时间，第一项都是甲在第一时刻的 1。把目光放到第二个位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pack-order-2" title="2 / 4　让时刻先变"><img src="assets/diagrams/pack-order-2.svg" width="456" height="422" alt="路径从 1 横向走向 2、3，第一条带的前三格读入甲的整行。" /></figure>
<p><strong>沿甲这一行向右</strong>括号里把时刻放在右边。甲还没读完，时刻就先从第一格走到第二格，带走 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pack-order-3" title="3 / 4　让组号先变"><img src="assets/diagrams/pack-order-3.svg" width="456" height="422" alt="第二条路径从 1 竖直走向 4，下方输出带的第二项变成紫色 4。" /></figure>
<p><strong>从甲这行下到乙</strong>把组名改放在括号右边。时刻还没变，就先读到乙的 4。现在前两项来自同一时刻。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pack-order-4" title="4 / 4　按原约定拆回"><img src="assets/diagrams/pack-order-4.svg" width="456" height="422" alt="两种完整排列并列；按每组三项切开交错排列，错误的 4 和 3 分别落到对方组里。" /></figure>
<p><strong>尺寸对，组别已经串了</strong>第二条带仍按每组三个拆开。拿回来的甲变成 1、4、2，乙变成 5、3、6。每一行都混进了别人。</p>
</div>
</div>
</form>

**文档规则。** `einops.rearrange` 合并轴时使用 C 顺序，括号里最右边的下标变化最快。`group time -> (group time)` 读完甲再读乙；`group time -> (time group)` 在同一时刻先读甲再读乙。两者都合法。错误是编码和解码各自用了不同的约定。

如果把六个输入全部改成 1，连逐项比较都找不出差别。测试布局时，优先让每个位置带上独特的编号，再检查**指定位置**的值。只做“拆开再拼回去”也可能被两次相反的错误骗过。

<details><summary>用除法和余数，直接找到第 2、4 项来自哪里</summary>

组号 g、时间 t 都从 0 开始。两组、每组三项。先组后时，位置 $i=3g+t$，解码是 $g=\lfloor i/3\rfloor,\ t=i\bmod3$；先时后组则是 $i=2t+g$，解码改成 $t=\lfloor i/2\rfloor,\ g=i\bmod2$。

看第二项即 $i=1$。前者是甲第二项 2，后者是乙第一项 4。看第四项即 $i=3$，前者是乙第一项 4，后者是乙第二项 5。拆分时得给出其中一个因子，例如已知 `group=2`。如果轴长改成 7，就不能靠重新排列得到两组等长读数。

`rearrange` 接受换轴和组合；`einops.einsum` 0.8.2 的模式不是任意重排语言，要求有明确的 `->`，不接受在模式里直接写这种复合轴或空括号单例轴。要把复合轴拆开再收缩，先重排再相乘。

</details>

### 两张卡的结果，为什么悄悄变成一张？

给甲乙各一个两项向量。分别用各自的两把尺量它：甲的读数是 (1, 2)，两把尺只挑第一项、第二项；乙的读数是 (3, 4)，两把尺分别取两项的和、差。按卡分开算，应该得到甲 **(1, 2)**、乙 **(7, −1)**。

<form class="rag-reel" id="reduce-batch" tabindex="-1" aria-labelledby="reduce-batch-title">
<div class="rag-toolbar">
<strong id="reduce-batch-title">输出漏写 card，谁跟谁加到了一起？</strong>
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
<figure class="diagram" id="reduce-batch-full" title="输出漏写 card，谁跟谁加到了一起？"><img src="assets/diagrams/reduce-batch.svg" width="456" height="422" alt="按卡保留是两行 1、2 和 7、负 1。收掉卡号求和得到 8、1，改成最大值得到 7、2。" /></figure>
<p><strong>同列相加，还是同列选大？</strong>上方是各卡两把尺量出的数；保留卡号、删掉卡号、明确取最大值，会给出三种答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reduce-batch-1" title="1 / 4　先算甲"><img src="assets/diagrams/reduce-batch-1.svg" width="456" height="422" alt="甲行两个输出格点亮，读数为 1 和 2，乙行暂未写入。" /></figure>
<p><strong>两把尺各自只挑一项</strong>甲的第一把尺是 1、0，第二把是 0、1。分别做点积，在甲这一行写下 1 和 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reduce-batch-2" title="2 / 4　再算乙"><img src="assets/diagrams/reduce-batch-2.svg" width="456" height="422" alt="乙行写入 7 和负 1，甲行仍为 1 和 2。" /></figure>
<p><strong>名字相同，按自己的卡号找尺</strong>乙用 1、1 得 7，用 1、−1 得 −1。到这里若输出仍有卡号，答案就是两行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reduce-batch-3" title="3 / 4　擦掉输出里的卡号"><img src="assets/diagrams/reduce-batch-3.svg" width="456" height="422" alt="两组箭头按列汇入求和栏，第一列变为 8，第二列变为 1。" /></figure>
<p><strong>两行汇入一行</strong>保留尺号，不再区分甲乙。第一列是 1 加 7，第二列是 2 加负 1，于是出现了原来没有的 8 和 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reduce-batch-4" title="4 / 4　改成沿卡号选最大"><img src="assets/diagrams/reduce-batch-4.svg" width="456" height="422" alt="最大值路径分别选中乙的 7 和甲的 2，组成新的一行 7、2。" /></figure>
<p><strong>没有哪张卡交出过这对数</strong>第一列是乙的 7 胜出，第二列是甲的 2 胜出。即便都只输出一行，这和求和也不是一件事。</p>
</div>
</div>
</form>

**文档规则。** `einsum` 用名字匹配下标，右侧没有的轴求和。`reduce` 用模式说沿什么轴收拢，再单独指定求和、最大值等规则。在这个例子里，`card` 同时出现在两个输入中并不足以保护它；右边也得写。

<details><summary>对应哪三种模式？为什么 (8, 1) 暂时不报错？</summary>

输入 `x` 是两张卡各两个数，`w` 是每张卡各两把尺，每把尺有两个系数。下列是接口表达式，假设这两个张量已经按上面的顺序给定。

| 问题 | 模式或操作 | 结果 |
| --- | --- | --- |
| 每张卡每把尺的读数 | `einsum(x, w, 'card d, card rule d -> card rule')` | 两行，两列 |
| 各把尺跨卡求和 | `einsum(x, w, 'card d, card rule d -> rule')` | 一行，两个数 |
| 每把尺跨卡取最大 | 对首行操作得到的表 `scores` 用 `reduce(scores, 'card rule -> rule', 'max')` | 一行，两个数 |

第二项是完全有意义的求和，不是语法错误。若把这一对数又加到每张卡的两列特征上，广播甚至会把形状恢复成两行。可以只修改乙的一个输入，检查甲的结果是否变化；目标是逐卡独立时，甲不应受影响。

</details>

## 2. 顺序换了，数据真的搬家了吗？

刚才讨论的是读出的次序。再问一个不同的问题：把原来 2 × 3 的读数表转置成 3 × 2，会立刻多占六个数的存储吗？**如果改转置结果的一格，原表也变，说明什么？**

<form class="rag-reel" id="view-store" tabindex="-1" aria-labelledby="view-store-title">
<div class="rag-toolbar">
<strong id="view-store-title">两种读法共享一排数，哪一步才出现第二排？</strong>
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
<figure class="diagram" id="view-store-full" title="两种读法共享一排数，哪一步才出现第二排？"><img src="assets/diagrams/view-store.svg" width="456" height="422" alt="原表转置后第一行访问地址 0 和 3。独立连续副本顺序为 1、4、2、5、3、6。把转置表第二行第一项改为 9，只改动原存储地址 1。" /></figure>
<p><strong>先看地址，再看数值</strong>上方六格始终是原存储，下方一排是按转置次序另存的副本。中间的连线告诉你，转置表第一行从原来哪两格取数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="view-store-1" title="1 / 4　顺序读原表"><img src="assets/diagrams/view-store-1.svg" width="456" height="422" alt="一排六格存有 1 到 6，浅色分隔在第三格之后，下面没有第二份存储。" /></figure>
<p><strong>每行往后跨三格</strong>第一行从地址 0 开始，下一行从地址 3 开始。同一行向右走只跨一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="view-store-2" title="2 / 4　只换两条步幅"><img src="assets/diagrams/view-store-2.svg" width="456" height="422" alt="转置表逐行的地址变成 0、3，1、4，2、5。连线仍回到上方那一排数。" /></figure>
<p><strong>转置表一行读到 1 和 4</strong>转置后，同一行向右要跨三格，换到下一行只跨一格。底下还没有副本，只有解释地址的方法变了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="view-store-3" title="3 / 4　需要连续的物理次序"><img src="assets/diagrams/view-store-3.svg" width="456" height="422" alt="出现一排连续副本，存储顺序为 1、4、2、5、3、6，原排仍在。" /></figure>
<p><strong>这时才多出第二排</strong>对这张不连续的转置表调用 contiguous。新存储按 1、4、2、5、3、6 排好，第一行的两个数现在真的相邻了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="view-store-4" title="4 / 4　从视图写回 9"><img src="assets/diagrams/view-store-4.svg" width="456" height="422" alt="视图的第二行第一格和原存储地址 1 同时变为 9，下方独立副本的第三格保持 2。" /></figure>
<p><strong>看原来的 2 在哪边消失</strong>转置表第二行第一项连着原地址 1。写入 9 后，原表也变成 9，独立副本里那项仍是 2。</p>
</div>
</div>
</form>

**PyTorch 的 Tensor Views 说明**：视图共享底层存储。转置可能只改变形状和步幅，不搬元素；`contiguous()` 在已经满足所需连续布局时可以直接返回自身。`reshape()`、`flatten()` 则可能是视图，也可能是新张量，调用者不能押注其中一种。einops 的 `rearrange` 也只承诺**能**返回视图时这样做。

图中是没有参与求导的张量。把这个实验照搬进训练，用一次原地写覆盖了反向还要读的值，可能触发版本检查。反过来，保留一个小切片也可能让整块大存储不能回收。**看得见几项、分配了几份、还活着多久，要分别检查。**

<details><summary>为什么这个转置不能直接用一个固定步长拉平成一维？</summary>

忽略起始偏移，原表位置 $i,j$ 的地址是 $3i+j$。交换两个轴以后是 $i+3j$。按新的行顺序遍历，得到地址 0、3、1、4、2、5；相邻地址的差是 3、−2、3、−2、3。单一的一维步幅无法表达这个序列。因此在这组尺寸、这个顺序下，直接要求 `.view(-1)` 不满足视图条件，把它先变为连续存储才可按该顺序展平。不能从这个例子推出所有换轴都要复制。

文档还区分基本索引和高级索引：基本切片通常返回视图，高级索引取值返回副本；通过索引**赋值**又是原地操作。进一步看[存储、视图与布局](#/c/stanford-cs336-2026/lec/bridge05?v=notes)。

</details>

## 3. 反向已经经过这里，为什么梯度栏还是空的？

拿一个只有两步的计算。输入 x 是 2，先平方得到 a = 4，再平方得到损失 16。为了清楚，两步都取 `pow(2)`，没有复制第一步的结果去做别的事。**哪几个数必须等到反向？哪一个最后会留下梯度？**

<form class="rag-reel" id="save-life" tabindex="-1" aria-labelledby="save-life-title">
<div class="rag-toolbar">
<strong id="save-life-title">保存过的值、经过的梯度、留下的梯度</strong>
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
<figure class="diagram" id="save-life-full" title="保存过的值、经过的梯度、留下的梯度"><img src="assets/diagrams/save-life.svg" width="456" height="422" alt="x 为 2，平方得到 a 为 4，损失为 16；反向经 a 的信号是 8，叶子 x 的梯度为 32。默认 a 的梯度栏不保留。" /></figure>
<p><strong>沿上排向右算，沿下排向左退</strong>一次平方反传时，需要原来的输入。把正向保存的位置和反向留下梯度的位置分开，看看 4、8、32 各是谁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="save-life-1" title="1 / 5　第一次平方"><img src="assets/diagrams/save-life-1.svg" width="456" height="422" alt="正向箭头由 x 等于 2 到 a 等于 4，保存区亮起 x，损失和梯度区尚空。" /></figure>
<p><strong>先为将来的乘 2x 留下 x</strong>2 的平方是 4。求导要用当初的 2；框架需要能再读到它，但不等于为它复制了一块同样大的存储。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="save-life-2" title="2 / 5　第二次平方"><img src="assets/diagrams/save-life-2.svg" width="456" height="422" alt="损失 16 出现，正向保存区标出 x 和 a，起始反传信号为 1。" /></figure>
<p><strong>第二个平方还要留住 4</strong>损失变成 16。反向从这里出发时，要用第二个平方收到的输入 a，所以保存区现在有两项。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="save-life-3" title="3 / 5　先退最右一段"><img src="assets/diagrams/save-life-3.svg" width="456" height="422" alt="反向从 16 向 4 移动，信号是 8；保存区的 a 退出，只剩 x。" /></figure>
<p><strong>8 只是路过 a 的信号</strong>反向从 1 开始，乘 2 再乘保存的 4，得到 8。第二个平方用完 a 后，可以解除对这份保存值的需要。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="save-life-4" title="4 / 5　再退第一段"><img src="assets/diagrams/save-life-4.svg" width="456" height="422" alt="反传到 x 后显示 32，保存区两项都已使用，a.grad 为空，x.grad 是 32。" /></figure>
<p><strong>叶子收到 32</strong>把 8 乘 2 再乘最初的 2。得到 32，累进 x 的梯度栏。a 没有默认保留那份 8。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="save-life-5" title="5 / 5　再建一张图"><img src="assets/diagrams/save-life-5.svg" width="456" height="422" alt="新一轮的 32 追加到旧的 32，梯度区显示 64；这不是在旧图上再跑一遍。" /></figure>
<p><strong>忘清梯度，第二轮怎么变成 64？</strong>保持 x 为 2，重新前向再反向。新一轮又贡献 32，如果没有清上一轮，叶子栏里现在是 64。</p>
</div>
</div>
</form>

**文档把三件事分开了。** 正向会建立计算记录，其中一些操作要为求导保存值。反向沿着这次实际执行的路径传递梯度。最后，默认把梯度累到需要它的叶子张量上。中间值 a 已经接收并向前传了 8，却没有义务把 8 记在自己的 `.grad` 栏里。

`a.retain_grad()` 是要它记账；`backward(retain_graph=True)` 是让这张图还可供后续使用。两者解决的问题不同。图里“用完”指求导依赖解除，不保证 Python 变量已消失、缓存归还给系统或显存读数马上下降。

<details><summary>对照 Autograd mechanics：对象、存储、保存值不是一一对应</summary>

每次正向按实际执行的操作重建图，非叶张量可通过 `grad_fn` 找到对应的反向入口。平方可以保存原输入，因为导数要用 $2x$；指数可以利用输出，因为 $e^x$ 的导数就是 $e^x$。文档以两者解释：保存后再取出的张量可能是原对象，也可能是另一个共享存储的对象。用于调试的 `_saved…` 属性不是稳定接口。

上例 $a=x^2,\ L=a^2$。给损失一个起始梯度 1，得到 $\partial L/\partial a=2a=8$，再得 $\partial L/\partial x=8\cdot2x=32$。改成向量输出且含多个元素，不能直接省略传给 `backward` 的上游梯度；可以先明确要优化的标量损失，也可以传形状、类型匹配的向量。它决定对哪些输出怎样加权。

一次普通反向结束后，不能假设原来保存的中间值还在。梯度累积通常每个微批新做正向、各走自己的图，跨图保留的是叶子梯度，不是把所有图一直留到最后。[对照笔记里的四张卡](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=micro-split)。

</details>

### 一张权重表不学了，还要替别人传信吗？

输入 x = 2，先乘可学习的 p = 3，再乘 q = 4，把输出 24 当作标量目标。只想更新 p，不想动 q。**把 q 冻住，和在算第二次乘法时关掉求导，是一回事吗？**

<form class="rag-reel" id="freeze-route" tabindex="-1" aria-labelledby="freeze-route-title">
<div class="rag-toolbar">
<strong id="freeze-route-title">不给 q 写梯度，不等于拆掉通往 p 的路</strong>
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
<figure class="diagram" id="freeze-route-full" title="不给 q 写梯度，不等于拆掉通往 p 的路"><img src="assets/diagrams/freeze-route.svg" width="456" height="422" alt="冻结 q 时，梯度仍穿过乘 4 这一步到达 p，值为 8；把整个第二步放进 no_grad 时，结果 24 不能沿此路回传。" /></figure>
<p><strong>两条路算出的输出都是 24</strong>第一行只冻结 q，第二行整段关闭记录。先看结果，再沿箭头反向找 p。灰色叉表示这次没有那条梯度路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="freeze-route-1" title="1 / 4　先做两次乘法"><img src="assets/diagrams/freeze-route-1.svg" width="456" height="422" alt="正向的 2、6、24 与两个乘法节点依次点亮，两条试验路径数值相同。" /></figure>
<p><strong>哪一步用到了常数 4？</strong>输入 2 先乘 3 得到 6，再乘 4 得到 24。即使把 4 当作常量，改变 6 仍会影响最后的输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="freeze-route-2" title="2 / 4　只冻结 q"><img src="assets/diagrams/freeze-route-2.svg" width="456" height="422" alt="上方反向箭头穿过乘 4 的节点回到 6。q 的梯度栏关闭，通路仍在。" /></figure>
<p><strong>不填自己的栏，仍能传 4</strong>q 不需要梯度，但左边的 6 需要。第二步仍被记录；从 24 回来，传给中间量的信号是 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="freeze-route-3" title="3 / 4　让 p 收到更新信号"><img src="assets/diagrams/freeze-route-3.svg" width="456" height="422" alt="上排梯度继续向 p，记下 8；q 仍没有梯度。" /></figure>
<p><strong>输入 2 还要再乘进去</strong>第一步里，p 每增加一点，6 就增加它的两倍。反传给 p 的贡献是 4 乘 2，得到 8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="freeze-route-4" title="4 / 4　关掉整个第二步的记录"><img src="assets/diagrams/freeze-route-4.svg" width="456" height="422" alt="下排仍有输出 24，第二个乘法下方的反传路线被叉号截断，没有通向 p 的梯度。" /></figure>
<p><strong>数值还对，路径却断了</strong>下排在 no_grad 里算出 24。这次没有通过第二步回去的记录，不能再指望靠这个结果训练 p。</p>
</div>
</div>
</form>

在默认梯度模式中，只要另一输入还需要求导，这次可微乘法就有理由被记录。冻结参数和关闭整段记录不能互相替换。另一个常见混淆是 `model.eval()`：它改变 Dropout、BatchNorm 等模块的行为，**不是**关闭自动求导的开关。

<details><summary>no_grad、inference_mode、eval 什么时候不能互换？</summary>

- `no_grad` 内的常规运算不记录反向路径，产出的数仍可用作后来有梯度运算的输入，但不能靠它自动恢复中间那段历史。示例的最后一个 24 若没有其他路径，直接要求它反向会报错，不是返回一个可靠的零导数。
- `inference_mode` 更进一步省去部分跟踪开销，里面产生的张量不能当作一般训练张量，尤其不能指望后续需要为反向保存它们的操作都能正常工作。
- `eval()` 与上述模式独立。评估时既想使用评估行为，又不需要求导，分别做这两种选择。若要研究输入敏感性，可能正要在评估行为下保留梯度。

</details>

## 4. 损失还是 4，为什么反向出现 NaN？

两项输入 6 和 8，分母是 0 和 2。只关心分母非零的项。先全部相除、再扔掉第一项，和先选出合法位置、再相除，最后都拿到 4。不看梯度，实在看不出差别。

<form class="rag-reel" id="mask-before" tabindex="-1" aria-labelledby="mask-before-title">
<div class="rag-toolbar">
<strong id="mask-before-title">丢掉坏答案，能不能顺手丢掉坏运算？</strong>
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
<figure class="diagram" id="mask-before-full" title="丢掉坏答案，能不能顺手丢掉坏运算？"><img src="assets/diagrams/mask-before.svg" width="456" height="422" alt="先除后选，前向损失 4，反传第一项可能是 NaN。先选后除，不让零分母进入运算，输入梯度为 0 和 0.5。" /></figure>
<p><strong>看除号在哪一侧</strong>两条路都让第二项 8 除以 2。上面还做过一次 6 除以 0，下面在除号前就筛掉了这一项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mask-before-1" title="1 / 4　两项一起除"><img src="assets/diagrams/mask-before-1.svg" width="456" height="422" alt="上排两个除法节点都生效，分别得到正无穷与 4。" /></figure>
<p><strong>第一项先产生无穷大</strong>在上排，6 除以 0 和 8 除以 2 都进了图。后者给出 4，前者得到正无穷。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mask-before-2" title="2 / 4　只把 4 交给损失"><img src="assets/diagrams/mask-before-2.svg" width="456" height="422" alt="无穷大在输出处被挡住，标量损失是 4，反向给两项的信号为 0 和 1。" /></figure>
<p><strong>输出的筛子放得太晚</strong>去掉无穷大后，前向确实只剩 4。给被丢弃的结果传回 0，并不等于从图里删除了前面的除法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mask-before-3" title="3 / 4　反传穿过原来的除号"><img src="assets/diagrams/mask-before-3.svg" width="456" height="422" alt="上排逆向信号穿过除法，第一项出现 NaN，另一项得到 0.5。" /></figure>
<p><strong>零梯度又撞上零分母</strong>对分子求导，局部要把传来的信号除以原分母。第一项遇到 0 除以 0，第二项是 1 除以 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mask-before-4" title="4 / 4　让筛子走到前面"><img src="assets/diagrams/mask-before-4.svg" width="456" height="422" alt="下排零分母在除法之前被排除，合法项得到 4，反传按原位置填回 0、0.5。" /></figure>
<p><strong>一开始就不做非法运算</strong>先取有效的分子、分母，只算 8 除以 2。反传把第二项的 0.5 放回去，第一项没有参与，贡献为 0。</p>
</div>
</div>
</form>

**文档里的要点是别让非法除法进入求导图。** 在已经做完除法之后再挑输出，救不了那条已经记录的求导路径。同理，若先求完整的商，再把它当作 `where` 的一个已求值参数，也不是先筛后算。

<details><summary>这是把除以零的导数定义为零吗？</summary>

不是。保留集合 $J=\{i:d_i\ne0\}$，分母固定，只对输入 x 求导。我们实际想要的目标是 $L=\sum_{i\in J}x_i/d_i$。未被选中的坐标根本不在这个和里，贡献为零；对选中的坐标，偏导是 $1/d_i$。这里没有给 $6/0$ 定义导数。若分母和筛选条件本身依赖训练参数，边界的可微性还需另行分析。

</details>

## 5. 只存每第三层，倒着走时从哪里重新出发？

回到开头的疑问。先把重算看清楚，再故意让它出错。设有九道顺序相连的工序，输入编号 0，经过第一道得到 1，依次到 9。**数字是位置，不是张量里的值。** 每三道包成一段，正向只长期保留各段入口，最后的输出另交给损失。

要给第八道求导，最近的可用入口是 6。应该从 6 倒着退到 5，还是从 6 **向前再做**第七、八道？

<form class="rag-reel" id="segment-replay" tabindex="-1" aria-labelledby="segment-replay-title">
<div class="rag-toolbar">
<strong id="segment-replay-title">重建往右，反传往左</strong>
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
<figure class="diagram" id="segment-replay-full" title="重建往右，反传往左"><img src="assets/diagrams/segment-replay.svg" width="456" height="422" alt="九层分三段，留 0、3、6，输出为 9。先从 6 向右重建并反传，再从 3、0 依次重建和释放。" /></figure>
<p><strong>三处入口，三次局部重建</strong>蓝绿色格是入口，橙色格是临时重建的值，紫色箭头是梯度回传。三个小段从右向左依次处理，不是三段同时堆在内存里。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="segment-replay-1" title="1 / 5　正向穿过九层"><img src="assets/diagrams/segment-replay-1.svg" width="456" height="422" alt="最上方正向从 0 到 9，入口 0、3、6 实心，段内位置为空心。" /></figure>
<p><strong>存的是各段的出发点</strong>把 0、3、6 留住，9 交给外部损失。1、2、4、5、7、8 这些段内值不长期保存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="segment-replay-2" title="2 / 5　先补最右一段"><img src="assets/diagrams/segment-replay-2.svg" width="456" height="422" alt="右段的 7、8 由空心变成橙色，箭头从 6 往右，其他段保持未重建。" /></figure>
<p><strong>从 6 重新得到 7、8</strong>求第九道的梯度需要它的输入 8。我们从 6 往右算出缺的值；图中假设只需补这两个内部值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="segment-replay-3" title="3 / 5　反传后让位"><img src="assets/diagrams/segment-replay-3.svg" width="456" height="422" alt="紫色箭头由 9 退回 6，橙色临时格消失，6 收到梯度。" /></figure>
<p><strong>信号回到 6，旧临时值退场</strong>右段倒着算完，7、8 就不再占这段临时空间。6 的梯度要继续送给中间一段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="segment-replay-4" title="4 / 5　移到中段"><img src="assets/diagrams/segment-replay-4.svg" width="456" height="422" alt="中间两格 4、5 变成橙色，补算箭头向右，反传箭头从 6 指向 3。" /></figure>
<p><strong>同一段临时空间，换成 4、5</strong>从 3 往右补 4、5，再把 6 的信号沿这一段往左传。右边的 7、8 不必随它一起留着。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="segment-replay-5" title="5 / 5　最后处理第一段"><img src="assets/diagrams/segment-replay-5.svg" width="456" height="422" alt="左段由 0 重建临时位置 1、2，再从 3 回传，右侧两段退出，累计补过六个内部值。" /></figure>
<p><strong>从 0 补到 2，再退回起点</strong>只剩最后一段要处理。每段临时补两格，三段合计补六格；同时额外亮着的只有两格。</p>
</div>
</div>
</form>

**这是一个有明确假设的保存计划。** 图中每道的反向只需要该道输入和已经传来的信号；最后一道的输出不用重建。单段补两格，三段一共补六格。如果选择每段完整地再做三道，额外工作就是九道。两种算法都不是“全网只重算三次”。

**PyTorch 2.15 的接口区别很具体。** `checkpoint(function, …)` 保留传进来的张量，反向需要时重新调用这段函数。非重入版本通常可以在补齐所需值时停下，重入版本会重做整段。上图讲的是**三个段都单独包住**的计划。若改用 `checkpoint_sequential`，文档明确写了**最后一段不按这种方式做检查点**。不能不改图就套到这个辅助函数上。

<details><summary>为什么保存量能降到根号层数，却还要额外做线性数量的工作？</summary>

把示例中的 9 换成 L，段长为 k，先取整数整除。每段入口共 $L/k$ 份，同时重建最多约 k 份，按等尺寸链估计有 $O(L/k+k)$ 份。若只重建内部输入，跨段的额外层调用次数为 $(L/k)(k-1)$；若每段完整回放一次，则是 $(L/k)k=L$。图中前者为 6、后者为 9。换成每层都从 0 重新求输入，不复用任何内部值，九层要额外做 $8+7+\cdots+1+0=36$ 道。

这里没有算权重、参数梯度、优化器、每段实际临时工作区、跳连和外部还持有的张量。真实峰值是沿时间轴找同一时刻的存活集合；在不同时间出现的最大值不能直接相加。[笔记 §7｜只算正向末尾会漏掉哪个峰值？](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=keep-block)

</details>

<details><summary>选接口时，use_reentrant、early_stop、retain_graph 分别管什么？</summary>

| 问题 | `use_reentrant=False` | `use_reentrant=True` |
| --- | --- | --- |
| 正向有没有记录内部求导图？ | 有，仍可避免长期留住部分中间张量 | 首遍在无梯度模式下运行 |
| 补够需要的值能停吗？ | 默认可提前停，`early_stop` 能调节 | 回放整个函数 |
| 求导方式 | 可用 `torch.autograd.grad` 等 | 仅支持不指定 `inputs` 的 `torch.autograd.backward` 形式 |
| 对输入输出的要求 | 没有右栏的额外要求 | 至少一个输入和一个输出需要梯度；嵌套结构与分离张量有额外限制 |

按该版文档，显式写 `use_reentrant`，推荐非重入版本。不要把“不需要右栏的额外条件”理解成可以对任何完全没有梯度路径的计算自动求导。`retain_graph` 是反向以后是否保留图，不是选择哪些层重算的开关。这里讨论的 checkpoint 也不是把整次训练状态保存到硬盘、下次断点续训。

</details>

## 6. 重放时只改一个偏移，为什么原来的损失骗过了检查？

输入 2 不变，程序第一步读取一个可变的偏移 c，第二步做平方。第一次执行时 c 是 1，**损失 9 已经交给后面的代码**。在反向开始前，别处把 c 改成了 3。重放时才重新去读它，会发生什么？

<form class="rag-reel" id="replay-drift" tabindex="-1" aria-labelledby="replay-drift-title">
<div class="rag-toolbar">
<strong id="replay-drift-title">保存了输入 2，没保存外面的那一个数</strong>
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
<figure class="diagram" id="replay-drift-full" title="保存了输入 2，没保存外面的那一个数"><img src="assets/diagrams/replay-drift.svg" width="456" height="422" alt="原前向是 2 加 1 得 3，平方得 9。按原偏移回放，梯度为 6；若读到偏移 3，重建成 5，可能错算为 10。" /></figure>
<p><strong>结果框始终是第一次的 9</strong>平方的导数要乘两倍的原输入。重建的是 3 还是 5，决定回来的梯度是 6 还是 10。两份中间值形状和类型可以完全相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="replay-drift-1" title="1 / 4　正向读到偏移 1"><img src="assets/diagrams/replay-drift-1.svg" width="456" height="422" alt="上排输入 2 与偏移 1 汇入中间节点 3，输出 9 已固定。" /></figure>
<p><strong>这一轮的问题已经确定</strong>输入 2 加 1，得到 3；平方得到 9。出口给了下游，内部的 3 没有一直保留。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="replay-drift-2" title="2 / 4　第一次重建保持偏移"><img src="assets/diagrams/replay-drift-2.svg" width="456" height="422" alt="中排绿色复算由 2 经加 1 到 3，反传箭头给出 6。" /></figure>
<p><strong>对照组拿回 3</strong>入口还是 2，读取同一个偏移 1。重新得到 3，倒着乘 2，正确梯度是 6。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="replay-drift-3" title="3 / 4　外面的值被改写"><img src="assets/diagrams/replay-drift-3.svg" width="456" height="422" alt="下排的偏移卡从 1 变成橙色的 3，出口仍为原有的 9，重建的中间格仍为空。" /></figure>
<p><strong>输入没变，函数读到的环境变了</strong>另一个试验中，偏移在正向结束后变成 3。它并不是这次保存的入口张量，恢复入口 2 并不能恢复旧偏移。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="replay-drift-4" title="4 / 4　重建成了另一个中间值"><img src="assets/diagrams/replay-drift-4.svg" width="456" height="422" alt="下排由 2 与 3 得 5，反向红色路径得到 10，与中排的 6 相差 4。原输出并没有被改写成 25。" /></figure>
<p><strong>同形状，也能错四个单位</strong>重放拿到 2 加 3，也就是 5。若用它反传，回来的就是 10。这对应另一个函数，不是那次交出 9 的函数。</p>
</div>
</div>
</form>

开头两次看到的 9 都是真的。**第一次求导时需要问“当时加完是多少”，不是“现在再加会是多少”。** 对固定 c，输入的导数是两倍的中间值，只有 6 对这次前向负责。最直接的修复是让重算依赖的偏移也来自本次固定的输入或不可变快照，不要每次临时读取可能变化的全局量。

这是对官方警告的构造例，不承诺所有版本必定静默返回 10。文档说明重算和首遍不一致时，可能报错，也可能给出错误梯度。非重入版默认的 `determinism_check` 对照形状、数据类型和设备，**不逐元素比较值**。3 和 5 完全可能通过这三项检查。

<details><summary>换成随机丢弃、跨设备或日志副作用，保存输入还够吗？</summary>

Dropout 需要面对同一份随机选择。文档说明默认会保存并恢复随机数生成器状态，代价是额外工作；覆盖 CPU 和推断出的一类其他设备，不保证所有设备、外部随机库、函数内部临时迁移到的新设备都一致。`preserve_rng_state=False` 允许在一般执行下放弃这类复现，文档还特别指出 `torch.compile` 下该开关不生效，仍保留随机状态。

写全局计数器、修改缓存、重复记日志也可能受回放影响。非重入提前停止使“每一行肯定正好执行两次”也不可靠。可把副作用放到包裹区外，固定输入、参数、随机条件，用不做检查点的结果分别比对**前向和需要的每一支梯度**。只比最后的损失正是开头失败的检查。

</details>

## 7. 自动混合精度，究竟把哪一个数改窄了？

给一个很小的矩阵乘法两边各放一个数 300。原始数存成 fp32，两者都能被 fp16 精确表示。**如果这一步的输出要写成 fp16，下一步改回 fp32，还能拿到 90,000 吗？**

<form class="rag-reel" id="amp-route" tabindex="-1" aria-labelledby="amp-route-title">
<div class="rag-toolbar">
<strong id="amp-route-title">两个输入都没问题，乘出来却越界了</strong>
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
<figure class="diagram" id="amp-route-full" title="两个输入都没问题，乘出来却越界了"><img src="assets/diagrams/amp-route.svg" width="456" height="422" alt="两个 300 相乘等于 90000，超出 fp16 最大有限值 65504。上路回转 fp32 仍是无穷，下路直接用 fp32 算得 90000。" /></figure>
<p><strong>看发生舍入的出口</strong>上面是会经过 fp16 输出的路径，下面把敏感的乘法本身保留在 fp32。两条路拿的原数据相同，差别不在优化器。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="amp-route-1" title="1 / 4　原存储不动"><img src="assets/diagrams/amp-route-1.svg" width="456" height="422" alt="上方两份 fp32 存储各为 300，另有两条指向临时 fp16 输入的连线。" /></figure>
<p><strong>进入自动选精度的区域</strong>两份原始张量都是 fp32。允许矩阵乘选低精度，不等于把原始参数表永久改写成半精度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="amp-route-2" title="2 / 4　在窄出口交货"><img src="assets/diagrams/amp-route-2.svg" width="456" height="422" alt="两条临时输入合到乘法，出口越过 65504 的界线，fp16 结果为正无穷。" /></figure>
<p><strong>问题出在要写下乘积时</strong>即使内部乘积足够精确，90,000 也装不进这个 fp16 结果。常规舍入会得到正无穷。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="amp-route-3" title="3 / 4　下游再扩大"><img src="assets/diagrams/amp-route-3.svg" width="456" height="422" alt="上路新增 fp32 输出框，读到的仍为正无穷，原始两个输入保持不动。" /></figure>
<p><strong>更宽的盒子里还是无穷</strong>把已经存成无穷的结果交给 fp32 运算，并不能猜回刚才的有限数。原来两份 300 却还在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="amp-route-4" title="4 / 4　从原始输入重做敏感运算"><img src="assets/diagrams/amp-route-4.svg" width="456" height="422" alt="下方出现绕开窄出口的通路，使用原始 fp32 输入重做乘法，产生 90000。" /></figure>
<p><strong>要在越界之前改变精度</strong>从两份原始的 300 出发，让这次乘法直接产生 fp32 结果，90,000 仍是有限数。</p>
</div>
</div>
</form>

**文档规则。** `torch.autocast` 给区域中的合格算子选择运行精度。按 PyTorch 2.15 的 CUDA 默认 fp16 表，`mm`、`matmul`、`linear` 在可转到低精度的一组，`exp`、`sum`、`softmax`、`mse_loss` 等在可转到 fp32 的一组。选择的是操作，不是把模型上所有长期存储、所有算术和内部累加都指定成同一个类型。

这个反例故意让数在**前向**就变坏，等到后面再缩放损失通常已经太晚。要检查第一个越界的结果在哪里，必要时让那个局部用足够的精度，并把从低精度区域来的输入显式转成需要的类型。若输入本身早已损坏，还要回到更早的一步。

<details><summary>读选算子表时，先排除哪些不适用的调用？</summary>

- 常规用法是在前向和损失计算外包 `autocast`，离开它再调用反向。反向使用与相应前向关联的精度，不能把“在区域外反向”理解为所有反向量都自动变成 fp32。文档不建议为此事先把整个模型和输入手动转半精度。
- 看设备，再看是否合格。CUDA 默认低精度通常为 fp16，CPU 默认通常为 bf16，算子清单还分设备。非浮点、float64、原地版本、显式 `out=` 或 `dtype=` 等不会按普通合格操作的方式自动改类型。未列出的操作也可能接到上游已经改过类型的输入。不能把 `@` 的规则套在所有逐元素乘法上。
- 有些操作按输入中较宽的类型执行，另一些操作本身就有类型提升。图里只假设 **1 × 1 矩阵乘法的结果写入 fp16**，没有把矩阵单元内部累加精度说死。它是表示范围推演，不是 CUDA 实测。
- 本页按普通执行讨论；若涉及编译的反向或多个线程，还需看对应上下文。自动选精度的状态与线程有关，文档对 `torch.compile` 的反向上下文假设也另有警告。

**再对照一个接口。** `torch.nn.functional.gelu` 的默认 `approximate='none'` 表示 $x\Phi(x)$，其中 $\Phi$ 是标准正态分布函数。显式选 `tanh` 才指文档中的双曲正切近似。不能把某段注释里的近似展开式当成默认调用实际执行的指令清单。[译稿里的逐元素成本例子](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=gelu)

</details>

### 没有上溢、没有下溢，四次更新怎么还是零效果？

另一种故障不会显示无穷或 NaN。让一个数从 1 开始，每次加 $1/512$，反复四次。精确答案是 $1+1/128$。假如**每一步都把新值写回 bf16**，你猜它什么时候会变大？

<form class="rag-reel" id="unit-lost" tabindex="-1" aria-labelledby="unit-lost-title">
<div class="rag-toolbar">
<strong id="unit-lost-title">刻度之间的四小步，能不能凑成一大步？</strong>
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
<figure class="diagram" id="unit-lost-full" title="刻度之间的四小步，能不能凑成一大步？"><img src="assets/diagrams/unit-lost.svg" width="456" height="422" alt="在 1 的右侧，bf16 相邻数间隔 1/128。每次只加 1/512 就写回会反复舍回 1，先累计四次则到下一刻度。" /></figure>
<p><strong>右边那条刻度离 1 有四个小步</strong>上路每次都写回 bf16；下路先把增量留在 fp32。实点表示已保存的值，空心点表示写回前想要到的位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unit-lost-1" title="1 / 4　第一次加"><img src="assets/diagrams/unit-lost-1.svg" width="456" height="422" alt="上路的空心点移到四分之一处，实点回到起点；下路实点到四分之一。" /></figure>
<p><strong>只走了四分之一格</strong>想写的是 1 加 1/512。离左端更近，上路回到 1；下路有更细的刻度，保住这一步。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unit-lost-2" title="2 / 4　第二次加"><img src="assets/diagrams/unit-lost-2.svg" width="456" height="422" alt="上路保存点仍是 1，下路已经积到 1 加 2/512。" /></figure>
<p><strong>两条路的起点已不一样</strong>上路又是从 1 出发，再次只到四分之一。下路从上一次的四分之一继续，到了半格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unit-lost-3" title="3 / 4　第三次加"><img src="assets/diagrams/unit-lost-3.svg" width="456" height="422" alt="上排实点仍在左端；下排移动到四分之三处。" /></figure>
<p><strong>不是再等一次就能救回来</strong>上路每次都忘掉刚动的一小步。下路已经走了四分之三，还没有转换回 bf16。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="unit-lost-4" title="4 / 4　第四次加"><img src="assets/diagrams/unit-lost-4.svg" width="456" height="422" alt="下排实点到达右边下一个可表示刻度 1.0078125，上排留在 1。" /></figure>
<p><strong>先累计的那一份到站了</strong>下路恰好到 1 加 1/128，现在转成 bf16 也保得住。上路四次保存的值全都是 1。</p>
</div>
</div>
</form>

图里所有数都在普通范围内，损失的是**分辨率**。这解释了为何长时间累积的历史统计常愿意多占字节。不是所有 bf16 加法都会失败，也不是只要听见“混合精度”就能推断这些状态的实际存储格式。

<details><summary>为什么专看 1 的右边？把 bf16 换成 fp16 还会这样吗？</summary>

在 $[1,2)$，bf16 的小数域为 7 位，步距 $2^{-7}$；这个增量为 $2^{-9}$，比半个步距还小。每次按最近可表示值舍入，若起点仍为 1，终点就仍为 1。这里没有正好一半的歧义。1 左侧属于另一档，不能把右侧的步距原封不动向左套用。

同一范围内，fp16 的小数域为 10 位，增量相当于两个步距，这四步能走完。但它的指数位少，换成上面的 90,000 就出现范围问题。格式没有简单的“谁永远更好”。[浮点表示与误差](#/c/stanford-cs336-2026/lec/bridge07?v=notes)

</details>

## 8. 缩放必须抢在什么时候，又该在哪一步撤销？

现在换一种故障。假设反向途中本该传过一个 $2^{-26}$ 的小梯度。它比 fp16 的最小正非零值 $2^{-24}$ 的一半还小。若按最近值舍入，它会直接变成零。**先乘再存，和存完再乘，结果相同吗？**

<form class="rag-reel" id="loss-scale" tabindex="-1" aria-labelledby="loss-scale-title">
<div class="rag-toolbar">
<strong id="loss-scale-title">把一条过小的梯度送过窄门</strong>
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
<figure class="diagram" id="loss-scale-full" title="把一条过小的梯度送过窄门"><img src="assets/diagrams/loss-scale.svg" width="456" height="422" alt="2 的负 26 次方直接转 fp16 为零，先乘 4096 可变为 2 的负 14 次方；在 fp32 除回可恢复。32 同样放大则超出范围。" /></figure>
<p><strong>缩放要先于丢失，撤销要晚于窄门</strong>上路直接存得到零；中路先放大再通过，最后在宽精度里除回去。底下一路提醒：放得太大又会溢出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="loss-scale-1" title="1 / 4　先存再乘"><img src="assets/diagrams/loss-scale-1.svg" width="456" height="422" alt="上方小数输入在 fp16 门内变成 0，右边放大后的值仍为 0。" /></figure>
<p><strong>把零放大还是零</strong>未经缩放的这份梯度过窄门时已经舍入为零。再乘 4,096 也找不回来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="loss-scale-2" title="2 / 4　在反向开始前缩放损失"><img src="assets/diagrams/loss-scale-2.svg" width="456" height="422" alt="中排出现乘 4096 的通路，窄门内保存值为二的负十四次方。" /></figure>
<p><strong>让梯度一产生就更大</strong>把损失乘 4,096，相同因子随链式法则传过来。这份梯度变成 2 的负 14 次方，刚好可以正常表示。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="loss-scale-3" title="3 / 4　进入宽精度后再撤销"><img src="assets/diagrams/loss-scale-3.svg" width="456" height="422" alt="中排越过窄门后出现除以 4096，fp32 梯度区恢复二的负二十六次方。" /></figure>
<p><strong>更新之前，除掉同一倍数</strong>到了 fp32 的梯度缓冲，再除以 4,096，就得到原来的 2 的负 26 次方。若仍写回 fp16 就会再次丢失。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="loss-scale-4" title="4 / 4　换一个大梯度试试"><img src="assets/diagrams/loss-scale-4.svg" width="456" height="422" alt="底排 32 放大后越过 65504，产生非有限值，更新通道被截断。" /></figure>
<p><strong>过大的倍数也会闯祸</strong>把 32 乘同一个倍数，得到 131,072，超过 fp16 的范围。出现非有限梯度时，常规缩放器会跳过这次有问题的更新。</p>
</div>
</div>
</form>

**`autocast` 和 `GradScaler` 是两个机制。** 前者处理哪些算子用哪些精度，后者让反向信号能穿过低精度运算，更新前撤销缩放。这里假设梯度进了宽精度缓冲；真实反向路径如果早已在别处溢出，放大也未必能救。动态缩放倍数不保证永远大于 1。

### 两个微批如果各用各的倍数，最后除哪一个？

拿[笔记的四张卡](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=micro-split)做一次交叉检查。前两张贡献 12，后两张贡献 4。目标是四张的平均，这次先把每份总贡献除以整批的 4，得到 **3 和 1**。应该更新的梯度就是 4。这里所有计算都能精确表示，专门检查步骤顺序。

<form class="rag-reel" id="mix-scales" tabindex="-1" aria-labelledby="mix-scales-title">
<div class="rag-toolbar">
<strong id="mix-scales-title">同一格里放了两种单位，最后一步就来不及了</strong>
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
<figure class="diagram" id="mix-scales-full" title="同一格里放了两种单位，最后一步就来不及了"><img src="assets/diagrams/mix-scales.svg" width="456" height="422" alt="两份贡献为 3 和 1。同乘 8 得 24 加 8，除 8 得 4；中途换倍数得到 24 加 4，除 4 错得 7。裁剪必须在撤销缩放后。" /></figure>
<p><strong>正确路径是一把尺，从头量到尾</strong>先对照一直乘 8 和中途换成 4 的两条路。第三行再试一次过早裁剪。实心小段的宽度对应同一行里的贡献大小。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mix-scales-1" title="1 / 5　第一份贡献先放大"><img src="assets/diagrams/mix-scales-1.svg" width="456" height="422" alt="第一条和第二条缓冲都先加入相同的 24，右边仍有待填的空间。" /></figure>
<p><strong>24 还不是可以直接更新的值</strong>第一份原本贡献 3，乘 8 以后在缓冲区留下 24。记住它的单位，下一份必须用同一把尺。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mix-scales-2" title="2 / 5　第二份沿用 8"><img src="assets/diagrams/mix-scales-2.svg" width="456" height="422" alt="上排在长度 24 的段后加一段 8，总量到 32。" /></figure>
<p><strong>两份现在可以相加了</strong>第二份原本贡献 1，也乘 8，得到 8。24 加 8 变成 32，此刻才凑齐整批。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mix-scales-3" title="3 / 5　整批只撤销一次"><img src="assets/diagrams/mix-scales-3.svg" width="456" height="422" alt="第一排从 32 指向撤销后的 4，第二排还在等待另一份。" /></figure>
<p><strong>除回 8，才是平均梯度</strong>把 32 除以 8，拿回 4。需要按未缩放梯度做裁剪或检查数值时，用这个量。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mix-scales-4" title="4 / 5　中途把倍数换成 4"><img src="assets/diagrams/mix-scales-4.svg" width="456" height="422" alt="第二排把长度 4 的短块添到 24 后，总量 28，错误除以 4 得到 7。" /></figure>
<p><strong>24 和 4 不是同一种单位</strong>只改第二份，收到 4。合成的 28 除以最后一个倍数得到 7，除以前一个倍数则得到 3.5，都不是 4。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="mix-scales-5" title="5 / 5　把裁剪也放对地方"><img src="assets/diagrams/mix-scales-5.svg" width="456" height="422" alt="下排分岔：32 先除后截为 2，先截后除为 0.25。两路次序不同。" /></figure>
<p><strong>阈值 2 针对哪个空间？</strong>以单个正数截到 2 为例，先撤销缩放再截，4 变成 2。若把 32 先截到 2，再除以 8，就只剩 0.25。</p>
</div>
</div>
</form>

**从官方示例读出一条顺序约束。** 先按目标给微批损失正确加权；本次有效批内保持同一个缩放倍数，累积结束前不要提前撤掉它。需要裁剪时，先对这个优化器解除缩放，再裁剪，再尝试更新。最后调节下一批的倍数，清掉这一批的梯度。不是每个微批都更新缩放器一次。

<details><summary>为什么不能只用最后的总数倒推？GradScaler 会不会替我再除一遍？</summary>

假设真实贡献为 u、v，缓冲里只有 $8u+4v$。$(u,v)=(3,1)$ 与 $(2,3)$ 都给 28，但真实和分别是 4 和 5。只留下总数就丢掉了解这道题所需的信息。前一份如果已经撤销缩放再加后一份放大值，情形也一样。

同一优化器在一次 `step` 之间只应显式 `unscale_` 一次，而且要等它负责的梯度全都累完。若已这样做，`scaler.step(optimizer)` 知道不能再除一遍；若没有显式解除，它会在更新之前处理。常规路径还检查非有限梯度，必要时跳过更新。`scaler.update()` 是为下一轮调整，不该在一个有效批的两份贡献之间调用。图中 8 与 4 是为了演算选的数，不是默认值。

</details>

## 9. 三个小实验，挑一个最早出错的位置

<details><summary>1．转置后改一格，为什么原表和某个副本给出不同答案？</summary>

沿存储地址追一次。视图与原表共用那一格，之前另做的连续副本已经拿走当时的值。若只关心结果次序，先查并轴；若关心一起变化，查共享存储。不能仅凭两个值相等认定它们指向同一块存储。

</details>

<details><summary>2．重放后形状、设备、类型、损失都对，梯度还值得查吗？</summary>

值得。第 6 节两个中间值都是标量，却分别为 3 和 5。即使输出仍显示 9，求导也可能走到不同的 6 或 10。先固定偏移、掩码与其他外部状态，比较同一次前向所对应的梯度。[重放偏移实验](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=replay-drift)

</details>

<details><summary>3．梯度已经非有限，最先调低缩放倍数就够了吗？</summary>

先查前向：非法除法和半精度窄出口都可能早于反向缩放发生。再查反向有没有小值丢失或大值溢出，最后才检查累积、解除缩放和裁剪的顺序。三个层次的错误需要不同的修复。

</details>

## 来源、版本与许可

**编者补充阅读。** 本讲课表列的是编程讲义，以下不是额外的官方指定精读，也不是其他讲次论文的第二个归属页。接口按下列版本核对；文档版本不推定为 4 月 1 日课堂安装版本。图中的传感器、偏移、平方链、舍入刻度和缩放数字为自拟对照，不是文档截图或实测数据。

| 想核对的规则 | 原作者与原文位置 |
| --- | --- |
| §1 合并顺序、轴名与归约 | Alex Rogozhnikov 与 einops 贡献者，[rearrange](https://einops.rocks/api/rearrange/) 的 C-order 和返回值、[einsum](https://einops.rocks/api/einsum/) 的模式限制与下标例、[reduce](https://einops.rocks/api/reduce/) 的归约例。另对照 [v0.8.2 固定源码](https://github.com/arogozhnikov/einops/blob/v0.8.2/einops/einops.py#L796-L939)的模式处理和后端调用。 |
| §2 转置与副本 | PyTorch 贡献者，2.15 [Tensor Views](https://docs.pytorch.org/docs/2.15/tensor_view.html)，特别是转置示例、索引说明和末尾三类例外。 |
| §3–4 保存、梯度、除零 | [Autograd mechanics](https://docs.pytorch.org/docs/2.15/notes/autograd.html)：How autograd encodes the history、Saved tensors、[Division by Zero](https://docs.pytorch.org/docs/2.15/notes/autograd.html#division-by-zero-in-autograd)、Locally disabling gradient computation、In-place operations 与版本检查；另读 [Tensor.backward](https://docs.pytorch.org/docs/2.15/generated/torch.Tensor.backward.html) 与 [Tensor.retain_grad](https://docs.pytorch.org/docs/2.15/generated/torch.Tensor.retain_grad.html)。 |
| §5–6 分段、提前停止和随机状态 | [torch.utils.checkpoint](https://docs.pytorch.org/docs/2.15/checkpoint.html)，开头的随机状态说明、`checkpoint` 两种实现与参数、`checkpoint_sequential` 的最后一段例外。没有把示意保存计划当作框架逐算子的实际分配记录。 |
| §7–8 混合精度和缩放 | [torch.amp](https://docs.pytorch.org/docs/2.15/amp.html) 的 Autocasting、Gradient Scaling、Op Eligibility、CUDA 算子分类与 CPU 低精度入口；[GELU 接口](https://docs.pytorch.org/docs/2.15/generated/torch.nn.functional.gelu.html)；[Automatic Mixed Precision examples](https://docs.pytorch.org/docs/2.15/notes/amp_examples.html#gradient-accumulation) 从典型训练到解除缩放、裁剪和梯度累积。未把某一设备的清单套到所有后端。 |

阅读日期 2026-12-29。[einops v0.8.2 许可](https://github.com/arogozhnikov/einops/blob/v0.8.2/LICENSE)为 MIT，版权归 Alex Rogozhnikov；[PyTorch v2.15.0 仓库许可](https://github.com/pytorch/pytorch/blob/v2.15.0/LICENSE)列多个贡献方与三项再分发条件。这里只解释接口与独立推演，不以软件仓库许可推定所有网页、课程或关联图片都可转载。有关位宽的课内例子见[第 2 讲译稿](#/c/stanford-cs336-2026/lec/lec02?v=draft&section=bf16)，资源估算回到[笔迹卡的容量题](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=memory-limit)。
