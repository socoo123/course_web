---
title: 同一对张量，四种去向 · 集合通信与 DDP 文档精读
source: PyTorch Contributors · Distributed communication package、DistributedDataParallel、CUDA Stream；NVIDIA · NCCL User Guide
source_version: PyTorch 2.9；NCCL 2.32.3
license: 独立中文讲解和自拟图例，非文档译本。原文及商标归各自权利人。
status: 编者补充阅读，非另行指定的必读论文。只讨论所列版本的接口语义和手算，不是实际集群测量。
---

# 同一对张量，四种去向

通信前，两张卡各有四个数。通信后，第一张卡上是 `[1, 2, 10, 20]`。同事说：“没问题，四个数都在，求和成功了。”

先找 **30**。它不在这张卡上。是被加成了 33，跟原样的 3 一起去了别处，还是根本不该离开原位？只看长度判不出来。我们把同一份输入反复放回桌上，每次只换一个操作。

| 组内位置 | 第 0 格 | 第 1 格 | 第 2 格 | 第 3 格 |
| --- | ---: | ---: | ---: | ---: |
| R0，青色 | 1 | 2 | 3 | 4 |
| R1，橙色 | 10 | 20 | 30 | 40 |

下文的格子都是同类型的浮点数，省去小数点。看张量时，**青色、橙色跟着贡献的来处走**，紫色是算出的共同结果。先读图里的去向，再读名字。箭头表示哪份数据依赖哪一份，不是硬件实际发包顺序。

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

## 1. 先问：同一列的两个数要不要变成一个？

假如四格分别是四个参数的梯度贡献，3 和 30 都在说第 2 个参数。把它们拼在一起不会自动变成这个参数的总梯度。两边又都要更新完整模型，算出来的 33 就得两边都有。

<form class="rag-reel" id="sum-shared" tabindex="-1" aria-labelledby="sum-shared-title">
<div class="rag-toolbar">
<strong id="sum-shared-title">同一列相加，再把结果给两边</strong>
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
<figure class="diagram" id="sum-shared-full" title="同一列相加，再把结果给两边"><img src="assets/reading/sum-shared.svg" width="480" height="374" alt="先把上面两行当作输入快照。下方两行表示操作结束后各人原位置上的内容。每列独立计算，第三格的目标是 33。" /></figure>
<p><strong>跟着第三格的 30</strong>先把上面两行当作输入快照。下方两行表示操作结束后各人原位置上的内容。每列独立计算，第三格的目标是 33。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sum-shared-1" title="1 / 4　第 0 列先试一次"><img src="assets/reading/sum-shared-1.svg" width="480" height="374" alt="只把 1 和 10 放到同一列里相加，得到 11，不要把 R0 的 1、2、3、4 横着加起来。" /></figure>
<p><strong>第 0 列先试一次</strong>只把 1 和 10 放到同一列里相加，得到 11，不要把 R0 的 1、2、3、4 横着加起来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sum-shared-2" title="2 / 4　轮到第 2 列"><img src="assets/reading/sum-shared-2.svg" width="480" height="374" alt="3 和 30 指向同一个坐标，它们变成 33。其余两列同理得到 22、44。画在中间的和是解释用的，不要求另分配一个张量。" /></figure>
<p><strong>轮到第 2 列</strong>3 和 30 指向同一个坐标，它们变成 33。其余两列同理得到 22、44。画在中间的和是解释用的，不要求另分配一个张量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sum-shared-3" title="3 / 4　两边写回同一行"><img src="assets/reading/sum-shared-3.svg" width="480" height="374" alt="两边的原位置都被写成 11、22、33、44。R0 不再保有原来的 3，R1 也不能从当前位置读回 30。" /></figure>
<p><strong>两边写回同一行</strong>两边的原位置都被写成 11、22、33、44。R0 不再保有原来的 3，R1 也不能从当前位置读回 30。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sum-shared-4" title="4 / 4　如果要两人均值"><img src="assets/reading/sum-shared-4.svg" width="480" height="374" alt="再把合计除以 2，第三格才会是 16.5。图中这一步是另一种目标，默认 SUM 不会自行多做它。" /></figure>
<p><strong>如果要两人均值</strong>再把合计除以 2，第三格才会是 16.5。图中这一步是另一种目标，默认 SUM 不会自行多做它。</p>
</div>
</div>
</form>

这就是 **all-reduce**。在 PyTorch 2.9 的 `all_reduce` 条目里，有两个词尤其值钱：默认运算是 SUM，张量是 *in-place*，即**原地改写**。所以要对照前后，写下输入快照；再取一次同一个对象，不能看到“旧的我”。参与者拿到相同归约值，不等于另一趟、另一种归约顺序的浮点结果也与它逐位一致。

NCCL 的 AllReduce 条目从每个 rank 的发送、接收缓冲说起；这是底层接口的表达方式。不能反过来推断上层 `all_reduce` 还会返回一份新张量。异步模式返回的也不是那四个数，而是追踪工作的句柄。

<details><summary>SUM、AVG 和默认 DDP 为什么不能共用一句“它会帮我平均”？</summary>

- 对这两个等长浮点张量，逐元素 SUM 是 `[11,22,33,44]`。若想给每个进程同样的权重，组均值是 `[5.5,11,16.5,22]`。指定 MAX 则是 `[10,20,30,40]`，并没有发生加法。
- PyTorch 2.9 的 `ReduceOp` 条目规定 AVG 先按组大小缩放再求和，限定 NCCL 后端且 NCCL 至少 2.10。不要把它当所有后端的通用选项。精确算术下它与先求和再除等价，低精度下次序可能影响舍入。
- 默认 DDP 的梯度同步实现组均值，这是封装的语义，不等于它必须调用 AVG。自定义通信钩子拿到的梯度桶没有预先除组大小；若要复现同样均值，缩放责任转给钩子。见[两种分母](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=ddp-scale)。

</details>

## 2. 如果每张卡以后只管一半，何必都留四格？

还是把两张输入纸条放回桌上，仍要求按列相加。改一条约定：第 0、1 格以后归 R0，第 2、3 格归 R1。先猜，R0 可以不交出 3 和 4 吗？

<form class="rag-reel" id="keep-half" tabindex="-1" aria-labelledby="keep-half-title">
<div class="rag-toolbar">
<strong id="keep-half-title">算每一列的和，但每个人只保留一段</strong>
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
<figure class="diagram" id="keep-half-full" title="算每一列的和，但每个人只保留一段"><img src="assets/reading/keep-half.svg" width="480" height="374" alt="竖虚线把四列分成两半。上面每一行都跨过切口，下面每个人只拿两格。" /></figure>
<p><strong>紫色结果按位置分家</strong>竖虚线把四列分成两半。上面每一行都跨过切口，下面每个人只拿两格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-half-1" title="1 / 4　先划定所有者"><img src="assets/reading/keep-half-1.svg" width="480" height="374" alt="R0 管左半，R1 管右半。这是结果的归属，还没有允许谁提前删输入。" /></figure>
<p><strong>先划定所有者</strong>R0 管左半，R1 管右半。这是结果的归属，还没有允许谁提前删输入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-half-2" title="2 / 4　把左半的贡献送齐"><img src="assets/reading/keep-half-2.svg" width="480" height="374" alt="左边不只有 1 和 2，还需要 R1 的 10、20。合成 11、22，放到 R0 的两格输出。" /></figure>
<p><strong>把左半的贡献送齐</strong>左边不只有 1 和 2，还需要 R1 的 10、20。合成 11、22，放到 R0 的两格输出。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-half-3" title="3 / 4　再补右半"><img src="assets/reading/keep-half-3.svg" width="480" height="374" alt="R1 也需要 R0 的 3、4。30 和 3 得 33，40 和 4 得 44。右半输出现在完整。" /></figure>
<p><strong>再补右半</strong>R1 也需要 R0 的 3、4。30 和 3 得 33，40 和 4 得 44。右半输出现在完整。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-half-4" title="4 / 4　每人只留下两格结果"><img src="assets/reading/keep-half-4.svg" width="480" height="374" alt="R0 的输出长度是 2，R1 也是 2。两片拼起来就是完整的列和。只拿自己的输入片会丢掉另一人的贡献。" /></figure>
<p><strong>每人只留下两格结果</strong>R0 的输出长度是 2，R1 也是 2。两片拼起来就是完整的列和。只拿自己的输入片会丢掉另一人的贡献。</p>
</div>
</div>
</form>

这是 **reduce-scatter**。第一部分是归约，第二部分才是分配结果。输出只占原宽一半，**不代表归约前只需提供半宽的贡献**。这也解释了为什么同样填一个元素数量，控制的是输入还是输出会改变[带宽计算的分子](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=byte-scale)。

<details><summary>从两个不同层次的文档里找出正确的 2 和 4</summary>

PyTorch `reduce_scatter_tensor` 要求各人输出等大；输入的元素总数是单人输出元素数乘组大小。图中单人输出两格，单人输入四格。输入可以沿第一维拼成一个长度 4 的向量，也可以沿第一维叠成两行、每行两格。约定的是第几段归谁，不是把输入矩阵沿任意一条轴做本地求和。

NCCL 的 ReduceScatter 按 rank 把归约结果分成等大块。nccl-tests 对这个操作用 $S=\text{recvcount}\times\text{元素字节数}\times R$ 表示完整输入。这里若每格 4 字节，`recvcount` 是 2，组大小 $R=2$，$S$ 就是 16 字节，不是 8 字节。别把“单人只收两格”误读成“他只贡献两格”。

</details>

### 一张卡又要整排了，能不能再做一次求和？

现在 R0 和 R1 分别拿着 `[11,22]`、`[33,44]`。这两段占用的是**不同的全局坐标**。各自在本地都叫“第一个”的 11 和 33，其实不该相加。

<form class="rag-reel" id="collect-order" tabindex="-1" aria-labelledby="collect-order-title">
<div class="rag-toolbar">
<strong id="collect-order-title">把两段已经算好的结果按编号放好</strong>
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
<figure class="diagram" id="collect-order-full" title="把两段已经算好的结果按编号放好"><img src="assets/reading/collect-order.svg" width="480" height="374" alt="每行最后两格来自 R1 的两格。编号规定目的槽位，不能拿“谁先到”决定拼接顺序。" /></figure>
<p><strong>观察 33 的新位置</strong>每行最后两格来自 R1 的两格。编号规定目的槽位，不能拿“谁先到”决定拼接顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="collect-order-1" title="1 / 4　只拿每人保管的两格"><img src="assets/reading/collect-order-1.svg" width="480" height="374" alt="现在要收齐的是两个不同的片段。把 R1 的本地第 0 格 33 标出来，它原来是全局第 2 格。" /></figure>
<p><strong>只拿每人保管的两格</strong>现在要收齐的是两个不同的片段。把 R1 的本地第 0 格 33 标出来，它原来是全局第 2 格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="collect-order-2" title="2 / 4　让 R1 的片段先到"><img src="assets/reading/collect-order-2.svg" width="480" height="374" alt="即使 R1 先准备好，它也只能填每行后两格。左边虚线格仍在等 R0，不能把右片挪到左边。" /></figure>
<p><strong>让 R1 的片段先到</strong>即使 R1 先准备好，它也只能填每行后两格。左边虚线格仍在等 R0，不能把右片挪到左边。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="collect-order-3" title="3 / 4　用 R0 填前两格"><img src="assets/reading/collect-order-3.svg" width="480" height="374" alt="11、22 入位，每人都拿回了 11、22、33、44。30 已在上一个操作里贡献给 33，这里没有再加一次。" /></figure>
<p><strong>用 R0 填前两格</strong>11、22 入位，每人都拿回了 11、22、33、44。30 已在上一个操作里贡献给 33，这里没有再加一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="collect-order-4" title="4 / 4　试一次错误的归约"><img src="assets/reading/collect-order-4.svg" width="480" height="374" alt="两片再按本地位置求和，只会得到 44、66 两个数。看起来仍然两边一致，长度和坐标却全错了。" /></figure>
<p><strong>试一次错误的归约</strong>两片再按本地位置求和，只会得到 44、66 两个数。看起来仍然两边一致，长度和坐标却全错了。</p>
</div>
</div>
</form>

这是 **all-gather** 的工作：收集各人的片，按组内 rank 排好，再让每个人都有完整结果。拼接直接作用于开头的原始两行会得到八格 `[1,2,3,4,10,20,30,40]`，并不是上图的四格。**要先说明给它的输入。**

把这一步接在 SUM reduce-scatter 后面，结果与同输入的 SUM all-reduce 相同。NCCL 还列出另一种分解：先 reduce 到根，再向大家 broadcast。三种路径的最终数学值和持有者相同，不保证中间存储、浮点加法次序、通信时机或耗时相同。

## 3. 行列都对，为什么下一层还是接错了？

R0 的四个数不变，不过现在分给甲、乙两个词元，每个词元占一行两列。R1 也按甲、乙排列，掌握另一半特征。下一层需要每个词元一行、每行四个特征。猜猜直接把 R0 的矩阵放在 R1 上面会发生什么。

<form class="rag-reel" id="feature-axis" tabindex="-1" aria-labelledby="feature-axis-title">
<div class="rag-toolbar">
<strong id="feature-axis-title">四行两列，能直接改名叫两行四列吗？</strong>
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
<figure class="diagram" id="feature-axis-full" title="四行两列，能直接改名叫两行四列吗？"><img src="assets/reading/feature-axis.svg" width="480" height="374" alt="甲在青色纸条上有 1、2，在橙色纸条上有 10、20。它们在两块里都是第一行。" /></figure>
<p><strong>跟住甲的两个半行</strong>甲在青色纸条上有 1、2，在橙色纸条上有 10、20。它们在两块里都是第一行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="feature-axis-1" title="1 / 4　两张卡各算两列"><img src="assets/reading/feature-axis-1.svg" width="480" height="374" alt="每张卡都有甲、乙，但只有自己的一半特征。它们不是两张卡各算一个词元。" /></figure>
<p><strong>两张卡各算两列</strong>每张卡都有甲、乙，但只有自己的一半特征。它们不是两张卡各算一个词元。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="feature-axis-2" title="2 / 4　沿第一维接成长条"><img src="assets/reading/feature-axis-2.svg" width="480" height="374" alt="源顺序排成青甲、青乙、橙甲、橙乙，一共四行两列。收集没有错，下一层要的排列却还没出现。" /></figure>
<p><strong>沿第一维接成长条</strong>源顺序排成青甲、青乙、橙甲、橙乙，一共四行两列。收集没有错，下一层要的排列却还没出现。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="feature-axis-3" title="3 / 4　只改形状，甲乙串行了"><img src="assets/reading/feature-axis-3.svg" width="480" height="374" alt="把连续的前四个数直接当作甲，就会把乙的 3、4 当作甲的后半段。行数列数看似都对。" /></figure>
<p><strong>只改形状，甲乙串行了</strong>把连续的前四个数直接当作甲，就会把乙的 3、4 当作甲的后半段。行数列数看似都对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="feature-axis-4" title="4 / 4　先按词元对齐，再横接"><img src="assets/reading/feature-axis-4.svg" width="480" height="374" alt="把两张卡的甲拼成 1、2、10、20，把乙拼成 3、4、30、40。现在同一行的两半才在说同一个词元。" /></figure>
<p><strong>先按词元对齐，再横接</strong>把两张卡的甲拼成 1、2、10、20，把乙拼成 3、4、30、40。现在同一行的两半才在说同一个词元。</p>
</div>
</div>
</form>

在 PyTorch 2.9 文档里，`all_gather_into_tensor` 的单人输入必须等大，输出可按**第一维**拼接，或者多出一个组维度来堆叠。堆叠后的三个轴本来是「来源、词元、本地特征」。想要「词元、来源、本地特征」，先排好轴再合并后两项。形状重解释本身不会完成这个置换。

另一个 `all_gather` 接口接收的是输出列表，文档允许事先按各来源的实际尺寸留位，包括不等大小；具体后端和环境仍须支持。拿到列表之后才决定拼哪条轴。对照[原讲 65:23–67:08](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=slots)，那里把接收空间和实际内容区分开来。

## 4. 开头那排数到底是怎么来的？

回到一人四个数，这回它们是要送的四条记录。前两条去 R0，后两条去 R1。**位置表示收件人，不表示可以相加的坐标。** 还记得开头那个 30 吗？这次它既不变成 33，也没消失。

<form class="rag-reel" id="split-cross" tabindex="-1" aria-labelledby="split-cross-title">
<div class="rag-toolbar">
<strong id="split-cross-title">每人寄两封，每人收两封</strong>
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
<figure class="diagram" id="split-cross-full" title="每人寄两封，每人收两封"><img src="assets/reading/split-cross.svg" width="480" height="374" alt="R0 的 1、2 和 R1 的 30、40 都是寄给自己的。只需把另外两包送到对面。看下方输出，收件后仍按发件人排。" /></figure>
<p><strong>先找本来就寄给自己的包</strong>R0 的 1、2 和 R1 的 30、40 都是寄给自己的。只需把另外两包送到对面。看下方输出，收件后仍按发件人排。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-cross-1" title="1 / 4　沿中线把每行装成两包"><img src="assets/reading/split-cross-1.svg" width="480" height="374" alt="不论哪一行，左包的收件人都是 R0，右包都是 R1。一包两个数，先不要拆开。" /></figure>
<p><strong>沿中线把每行装成两包</strong>不论哪一行，左包的收件人都是 R0，右包都是 R1。一包两个数，先不要拆开。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-cross-2" title="2 / 4　留住本地包"><img src="assets/reading/split-cross-2.svg" width="480" height="374" alt="上行左包落到 R0 的第一个位置；下行右包落到 R1 的第二个位置。30 还在橙色右包里。" /></figure>
<p><strong>留住本地包</strong>上行左包落到 R0 的第一个位置；下行右包落到 R1 的第二个位置。30 还在橙色右包里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-cross-3" title="3 / 4　把青色右包寄下去"><img src="assets/reading/split-cross-3.svg" width="480" height="374" alt="R1 还缺来自 R0 的一包。青色的 3、4 填到 R1 前面，不是去和 30、40 分别相加。" /></figure>
<p><strong>把青色右包寄下去</strong>R1 还缺来自 R0 的一包。青色的 3、4 填到 R1 前面，不是去和 30、40 分别相加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="split-cross-4" title="4 / 4　橙色左包补上空位"><img src="assets/reading/split-cross-4.svg" width="480" height="374" alt="R0 后面添上 10、20。收完以后，R0 正是开头那行，R1 则是 3、4、30、40。每个数只出现一次。" /></figure>
<p><strong>橙色左包补上空位</strong>R0 后面添上 10、20。收完以后，R0 正是开头那行，R1 则是 3、4、30、40。每个数只出现一次。</p>
</div>
</div>
</form>

答案是 **all-to-all**。它把一个“发送者 × 接收者”的包表换成“接收者 × 发送者”。包内两数保持原顺序，转置的是包的坐标，不是把所有标量随意倒过来。刚才按特征横接时，甲也恰好是 `[1,2,10,20]`；那里**每张卡都保留甲和乙**，这里 R0 只得到发给自己的那一行。不能只看一行的值就认定是哪种操作。

### 包有长有短，知道自己的发件单就够吗？

假设路由器临时把 R0 手里的 3 也改寄给 R0。于是 R0 的发件长度从 `[2,2]` 变成 `[3,1]`。R1 没改，还是 `[2,2]`。预测一下，最后两张卡的接收区各要留几格？

<form class="rag-reel" id="split-ledger" tabindex="-1" aria-labelledby="split-ledger-title">
<div class="rag-toolbar">
<strong id="split-ledger-title">按行看发件单，按列读收件单</strong>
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
<figure class="diagram" id="split-ledger-full" title="按行看发件单，按列读收件单"><img src="assets/reading/split-ledger.svg" width="480" height="374" alt="表中每个数字是记录条数。R0 一共收五条，R1 只收三条。先在表里找到两人之间的那一笔，再看接收位置。" /></figure>
<p><strong>总数还是八，位置却不再四四分</strong>表中每个数字是记录条数。R0 一共收五条，R1 只收三条。先在表里找到两人之间的那一笔，再看接收位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-ledger-1" title="1 / 4　改动上行的切口"><img src="assets/reading/split-ledger-1.svg" width="480" height="374" alt="R0 从左包三条、右包一条来发。R1 的两包各两条。每行加起来都还是四条。" /></figure>
<p><strong>改动上行的切口</strong>R0 从左包三条、右包一条来发。R1 的两包各两条。每行加起来都还是四条。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-ledger-2" title="2 / 4　沿第一列往下读"><img src="assets/reading/split-ledger-2.svg" width="480" height="374" alt="发给 R0 的两包分别有 3 条和 2 条。接收区先装 1、2、3，再装 10、20。这里要五格。" /></figure>
<p><strong>沿第一列往下读</strong>发给 R0 的两包分别有 3 条和 2 条。接收区先装 1、2、3，再装 10、20。这里要五格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-ledger-3" title="3 / 4　再沿第二列往下读"><img src="assets/reading/split-ledger-3.svg" width="480" height="374" alt="发给 R1 的两包长度是 1 和 2。先放来自 R0 的 4，再放自己的 30、40，三格就够了。" /></figure>
<p><strong>再沿第二列往下读</strong>发给 R1 的两包长度是 1 和 2。先放来自 R0 的 4，再放自己的 30、40，三格就够了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="split-ledger-4" title="4 / 4　反例：双方都只分配四格"><img src="assets/reading/split-ledger-4.svg" width="480" height="374" alt="上行最后的 20 没了合法位置，下行却多出一格。错误在调用前就能查出，不能把图当作库保证会截断或补零。" /></figure>
<p><strong>反例：双方都只分配四格</strong>上行最后的 20 没了合法位置，下行却多出一格。错误在调用前就能查出，不能把图当作库保证会截断或补零。</p>
</div>
</div>
</form>

PyTorch 2.9 的 `all_to_all_single` 支持显式给出不等的输入段和输出段，按第 0 维计，文档标为实验性接口。这与 NCCL 2.32.3 Collective Operations 中 `AlltoAll` 条目直接描述的**每对各 N 项**要分开读，不应据上层例子断言一次底层等长调用自己推断出路由。

<details><summary>收件单的两个数字为什么必须是另一张表的一列？</summary>

令 $s_{ij}$ 表示来源 $i$ 发给目的地 $j$ 的记录条数。在本例中

$$
S=\begin{bmatrix}3&1\\2&2\end{bmatrix},\quad
S^\top=\begin{bmatrix}3&2\\1&2\end{bmatrix}.
$$

第 $i$ 位的输入切分是 $S$ 的第 $i$ 行。第 $j$ 位的输出切分按来源列出，即 $S$ 的第 $j$ 列。于是每一对都应有 $\text{inSplits}_i[j]=\text{outSplits}_j[i]$，同时核对每条记录的后续尺寸和类型。若每条是宽 16 的向量，R0 接收的五条会占 80 个标量，但段长仍写 3 和 2，不是 48 和 32。

即使各地总长度都没错，段长也可能错。R0 若按 `[2,3]` 预留五条，它对 R1 预留了三条，R1 实际只发两条。应用必须先得到匹配的收发约定。通信负责搬，不替模型决定去哪个专家、也不保证两张卡计算同样久。[何时会出现这种路由？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=experts)

</details>

## 5. 说“发给 1”，这个 1 到底是哪一个？

图里一直用组内的 R0、R1。如果整项任务中参加这一小组的是全局进程 2 和 5，组内的位置 1 对应的是全局 5。把 1 当全局编号，就根本没指到组内的人。

<form class="rag-reel" id="root-rank" tabindex="-1" aria-labelledby="root-rank-title">
<div class="rag-toolbar">
<strong id="root-rank-title">保持两个人不变，把根设在右边</strong>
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
<figure class="diagram" id="root-rank-full" title="保持两个人不变，把根设在右边"><img src="assets/reading/root-rank.svg" width="480" height="374" alt="青色仍是组内 R0，橙色是组内 R1。示例用后者作根。只看最下面哪边有结果，就能区别 reduce 和 all-reduce。" /></figure>
<p><strong>看清两套号码</strong>青色仍是组内 R0，橙色是组内 R1。示例用后者作根。只看最下面哪边有结果，就能区别 reduce 和 all-reduce。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="root-rank-1" title="1 / 4　先从全局找到组内"><img src="assets/reading/root-rank-1.svg" width="480" height="374" alt="六个全局编号里，只把 2、5 放入小组。后面的根指向全局 5，不是全局 1。" /></figure>
<p><strong>先从全局找到组内</strong>六个全局编号里，只把 2、5 放入小组。后面的根指向全局 5，不是全局 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="root-rank-2" title="2 / 4　根发同一份，叫广播"><img src="assets/reading/root-rank-2.svg" width="480" height="374" alt="R1 把 10、20、30、40 完整给两边。左边的旧值不是第二份贡献，不参与求和。" /></figure>
<p><strong>根发同一份，叫广播</strong>R1 把 10、20、30、40 完整给两边。左边的旧值不是第二份贡献，不参与求和。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="root-rank-3" title="3 / 4　重放输入，改为向根收集"><img src="assets/reading/root-rank-3.svg" width="480" height="374" alt="两边拿回最初的四格。把青色行和橙色行按组内顺序送往根，只有右边收齐两行。谁当根并不改变来源顺序。" /></figure>
<p><strong>重放输入，改为向根收集</strong>两边拿回最初的四格。把青色行和橙色行按组内顺序送往根，只有右边收齐两行。谁当根并不改变来源顺序。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="root-rank-4" title="4 / 4　再重放，改为向根归约"><img src="assets/reading/root-rank-4.svg" width="480" height="374" alt="同一个根，这次只收四个列和。左边不是结果的接收者，不能拿它的操作后内存当作有效合计。" /></figure>
<p><strong>再重放，改为向根归约</strong>同一个根，这次只收四个列和。左边不是结果的接收者，不能拿它的操作后内存当作有效合计。</p>
</div>
</div>
</form>

NCCL 说的 root 是通信器内的 rank，不是设备号。PyTorch 2.9 的 `broadcast` 区分 `src` 和 `group_src`，`reduce` 区分 `dst` 和 `group_dst`；前一类即使传了子组仍用全局编号，后一类用组内编号。在上图要向右归约，指定全局目标 5 **或**组内目标 1，不能同时给两个目标。反过来，把根手里的列表一人分一片叫 scatter，不是把每片都发给大家。

<details><summary>哪些人要同时出现？什么情况下“没轮到我”反而会卡住同伴？</summary>

默认使用全体进程组成的组。建子组和在子组内通信是两件事：按 `new_group` 默认的 `use_local_synchronization=False`，主组各进程要按相同顺序参与建组，包括不加入该子组的人；建好以后，小组的集合通信只要求它的成员匹配。局部同步选项有不同参与约定，不能把两种设置混用。

按 PyTorch 2.9 针对多 NCCL 组的说明，要让跨 rank 的执行顺序一致，多线程发起时也要显式安排顺序；在一个组发出异步工作后，按该页的要求用对应工作句柄建立等待，再切到另一个组。设置相同的地址和端口只解决找到彼此，并不能使不匹配的集合调用变成匹配。

</details>

## 6. 从一行数到一轮 DDP，谁改变了除数？

这一次把原来两行当作**两份局部平均梯度**。DDP 指 PyTorch 的 `DistributedDataParallel` 模型封装。它同步模型副本的梯度，不会自动把一份输入切给两人。若两人都读了同样的数据，它仍然可能给你完全一致、但重复取样的一步。

默认构造时 `init_sync=True`，会核对参数形状并同步初始参数和缓冲。常规训练步里同步的是梯度，各人用自己的优化器更新，不是每次都让根广播一份更新后的参数。默认的 `broadcast_buffers=True` 又会在前向开始时同步模块缓冲，例如某些运行统计量。**初始化参数、每步梯度、模块缓冲、优化器历史是四件东西。**

<form class="rag-reel" id="ddp-scale" tabindex="-1" aria-labelledby="ddp-scale-title">
<div class="rag-toolbar">
<strong id="ddp-scale-title">第一格有三个看似合理的答案</strong>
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
<figure class="diagram" id="ddp-scale-full" title="第一格有三个看似合理的答案"><img src="assets/reading/ddp-scale.svg" width="480" height="374" alt="先试同权进程，再让 R0 的均值代表两个词元、R1 的均值代表六个。注意 11、5.5、7.75 各自在回答什么。" /></figure>
<p><strong>只跟第一格的 1 和 10</strong>先试同权进程，再让 R0 的均值代表两个词元、R1 的均值代表六个。注意 11、5.5、7.75 各自在回答什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ddp-scale-1" title="1 / 4　只求和"><img src="assets/reading/ddp-scale-1.svg" width="480" height="374" alt="第一格贡献 1 和 10。原始 SUM 得 11，两边相同。这里还没有任何除数。" /></figure>
<p><strong>只求和</strong>第一格贡献 1 和 10。原始 SUM 得 11，两边相同。这里还没有任何除数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ddp-scale-2" title="2 / 4　让每个进程等权"><img src="assets/reading/ddp-scale-2.svg" width="480" height="374" alt="默认 DDP 取进程均值，第一格变成 5.5。若再手动除以两人，就会错误地缩成 2.75。" /></figure>
<p><strong>让每个进程等权</strong>默认 DDP 取进程均值，第一格变成 5.5。若再手动除以两人，就会错误地缩成 2.75。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ddp-scale-3" title="3 / 4　让每个有效词元等权"><img src="assets/reading/ddp-scale-3.svg" width="480" height="374" alt="数圆点：左边的 1 代表两个，右边的 10 代表六个。恢复两份总和 2、60，除以 8，得到 7.75。" /></figure>
<p><strong>让每个有效词元等权</strong>数圆点：左边的 1 代表两个，右边的 10 代表六个。恢复两份总和 2、60，除以 8，得到 7.75。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ddp-scale-4" title="4 / 4　保留封装的平均该怎么办？"><img src="assets/reading/ddp-scale-4.svg" width="480" height="374" alt="小条中线是 1。给两份局部均值分别乘 0.5 和 1.5，变成 0.5 和 15。再让默认的组均值做最后一步，也能得到 7.75。" /></figure>
<p><strong>保留封装的平均该怎么办？</strong>小条中线是 1。给两份局部均值分别乘 0.5 和 1.5，变成 0.5 和 15。再让默认的组均值做最后一步，也能得到 7.75。</p>
</div>
</div>
</form>

这个算例假设两人每步都在、没有替换默认梯度通信方式，且损失是可相加的词元贡献。第二种结果是 `[5.5,11,16.5,22]`，第三种结果则为 `[7.75,15.5,23.25,31]`。**通信库不会看损失的掩码。** 需要的是全局有效位置数，不能从填充后的形状推出来。

<details><summary>把文档的“局部求和时小了 M 倍”与图中的加权放进同一条式子</summary>

设 $R$ 个进程都参加这一步，局部未归一化的损失总和是 $L_r$，有效计数为 $n_r$，全批有效计数 $N=\sum_r n_r>0$。默认 DDP 给各进程的梯度乘相同的 $1/R$ 再合并，按数学效果写作

$$
\frac1R\sum_r \nabla\!\left(\frac{R}{N}L_r\right)=\frac1N\sum_r\nabla L_r.
$$

若手里已经是局部均值损失 $L_r/n_r$，在 $n_r>0$ 时，等价的系数就是 $R n_r/N$。两个 rank 分别得 $2\times2/8=0.5$ 和 $2\times6/8=1.5$。若某一侧只有掩码，不要先算未定义的空均值。[回到带参数的一次更新](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)。

文档给的另一道题，单进程目标直接是**所有损失之和**。各进程也交局部和，默认 DDP 却把梯度平均了，于是相对全局和少了 $R$ 倍。这与图里想得到全局**均值**不矛盾。不要靠随意改学习率掩盖目标差别，特别是有梯度裁剪或自适应状态时。

</details>

## 7. 总得等梯度，为什么不等到最后一起发？

把两行梯度各装成两个包。后两格叫 **B**，前两格叫 **A**。假定反向时先算出 B。收集到一批就能发走的这样一个包，通常叫**桶**。PyTorch 的 DDP 设计说明用它解释怎样把归约藏在余下的计算下面。

<form class="rag-reel" id="bucket-clock" tabindex="-1" aria-labelledby="bucket-clock-title">
<div class="rag-toolbar">
<strong id="bucket-clock-title">最后一桶为什么总露在外面？</strong>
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
<figure class="diagram" id="bucket-clock-full" title="最后一桶为什么总露在外面？"><img src="assets/reading/bucket-clock.svg" width="480" height="374" alt="这里青色跟着桶 B，橙色跟着桶 A。反向共 6 拍，每桶通信 3 拍。假设只有一条通信通道，通信与反向各自满速。先等齐再发要 12 拍，能不能更早？" /></figure>
<p><strong>比两条时间线的右端</strong>这里青色跟着桶 B，橙色跟着桶 A。反向共 6 拍，每桶通信 3 拍。假设只有一条通信通道，通信与反向各自满速。先等齐再发要 12 拍，能不能更早？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bucket-clock-1" title="1 / 4　第 2 拍，后两格都就绪"><img src="assets/reading/bucket-clock-1.svg" width="480" height="374" alt="B 对应 R0 的 3、4 和 R1 的 30、40。这个桶已完整；A 还要算四拍。" /></figure>
<p><strong>第 2 拍，后两格都就绪</strong>B 对应 R0 的 3、4 和 R1 的 30、40。这个桶已完整；A 还要算四拍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bucket-clock-2" title="2 / 4　先把 B 发走"><img src="assets/reading/bucket-clock-2.svg" width="480" height="374" alt="B 在 2 到 5 通信，A 的反向从 2 算到 6。两项没有互相等待，三拍通信恰好被遮住。" /></figure>
<p><strong>先把 B 发走</strong>B 在 2 到 5 通信，A 的反向从 2 算到 6。两项没有互相等待，三拍通信恰好被遮住。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bucket-clock-3" title="3 / 4　A 到 6 才凑齐"><img src="assets/reading/bucket-clock-3.svg" width="480" height="374" alt="通信通道从 5 到 6 闲了一拍。A 少一格也不能当完整结果发；R0、R1 对应位置都要贡献。" /></figure>
<p><strong>A 到 6 才凑齐</strong>通信通道从 5 到 6 闲了一拍。A 少一格也不能当完整结果发；R0、R1 对应位置都要贡献。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bucket-clock-4" title="4 / 4　最后一桶在 9 结束"><img src="assets/reading/bucket-clock-4.svg" width="480" height="374" alt="A 从 6 到 9 的三拍没有后续反向可遮。总长由 12 变 9，不能因为写了异步就说通信时间全免了。" /></figure>
<p><strong>最后一桶在 9 结束</strong>A 从 6 到 9 的三拍没有后续反向可遮。总长由 12 变 9，不能因为写了异步就说通信时间全免了。</p>
</div>
</div>
</form>

这幅图故意给出两种极端排法。实际桶由多少个参数组成、哪一项最后就绪、链路和计算会不会争资源，都影响结果。桶大，能摊薄启动成本，却可能被最后一个迟到的梯度拖住；桶小，可能发得早，调用却更多。`bucket_cap_mb` 这项在 2.9 文档里按 MiB 解释。这里的两桶是自拟安排，不是承诺每一版都把某几层固定装进同一桶。

设计说明里，反向传播的钩子在相应参数梯度就绪时通知负责归约的组件。要启用这套配合，各副本须有同样的参数注册顺序和相匹配的布局。包完模型又偷偷增删参数，原先挂好的关系就不再对应。[原讲末段为什么说数据并行也能重叠？](#/c/stanford-cs336-2026/lec/lec07?v=draft&section=other)

### 两边都调用两次 SUM，为什么还可能把梯度加串？

假设双方约定第一个桶是 B，第二个桶是 A。忽然某次 R1 本地先算好了 A。如果谁先好就先发，能靠包里的数字判断它是谁吗？

<form class="rag-reel" id="slot-order" tabindex="-1" aria-labelledby="slot-order-title">
<div class="rag-toolbar">
<strong id="slot-order-title">同长度的错序，可能连报错都没有</strong>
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
<figure class="diagram" id="slot-order-full" title="同长度的错序，可能连报错都没有"><img src="assets/reading/slot-order.svg" width="480" height="374" alt="这里把通信简化为同组、同类型、同长度的两次 SUM。字母是我们给桶起的名字，不是库替我们核对的参数名。" /></figure>
<p><strong>上面看两条提交队列，下面看对位结果</strong>这里把通信简化为同组、同类型、同长度的两次 SUM。字母是我们给桶起的名字，不是库替我们核对的参数名。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slot-order-1" title="1 / 4　先摆正确次序"><img src="assets/reading/slot-order-1.svg" width="480" height="374" alt="两边第一个位置都是 B。R0 交 3、4，R1 交 30、40。第二个位置才是 A。" /></figure>
<p><strong>先摆正确次序</strong>两边第一个位置都是 B。R0 交 3、4，R1 交 30、40。第二个位置才是 A。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slot-order-2" title="2 / 4　按槽位相加"><img src="assets/reading/slot-order-2.svg" width="480" height="374" alt="先得到 B 的 33、44，再得到 A 的 11、22。默认 DDP 还会做均值，这里先只追求和，以便看出错配。" /></figure>
<p><strong>按槽位相加</strong>先得到 B 的 33、44，再得到 A 的 11、22。默认 DDP 还会做均值，这里先只追求和，以便看出错配。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slot-order-3" title="3 / 4　只把 R1 的两包换位"><img src="assets/reading/slot-order-3.svg" width="480" height="374" alt="R1 把 A 抢先送了出去。第一个位置现在竖着对到 B 和 A。两边仍然各有两个数，形状检查不一定能发现。" /></figure>
<p><strong>只把 R1 的两包换位</strong>R1 把 A 抢先送了出去。第一个位置现在竖着对到 B 和 A。两边仍然各有两个数，形状检查不一定能发现。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slot-order-4" title="4 / 4　通信结束也可能是错的"><img src="assets/reading/slot-order-4.svg" width="480" height="374" alt="按槽位配对时，先得到 3＋10、4＋20，即 13、24；再得到 1＋30、2＋40，即 31、42。给错误的和除以二也修不好。" /></figure>
<p><strong>通信结束也可能是错的</strong>按槽位配对时，先得到 3＋10、4＋20，即 13、24；再得到 1＋30、2＋40，即 31、42。给错误的和除以二也修不好。</p>
</div>
</div>
</form>

**就绪顺序可以不同，实际发起顺序必须匹配。** 设计说明用统一的桶索引顺序来约束各进程。NCCL 的 Group Operation Ordering Semantics 也给出同一批调用交换次序的反例。这里画的是同规格、但语义错位时可能出现的结果；换成操作名、计数或数据类型不匹配，可能报错、挂起或损坏数据，不能期待总能得到一行可分析的数字。补一个屏障也不会把 A 改名成 B。

<details><summary>某块梯度不是迟到，而是这次根本不会产生呢？</summary>

若一次前向只走了部分分支，某些参数的梯度在这次反向不会出现。设计说明里，启用 `find_unused_parameters` 后会分析有关的计算图，预先标记无需等待的参数，避免把不存在的贡献当成迟到。分析也有开销；这不意味着任意 rank 都能自行跳过一个集合操作。这里借用设计说明的原理，不把它基于早期版本写下的所有实现细节视为 2.9 的固定承诺。

</details>

## 8. 等待要画到哪条线上？

回到第一幅的 SUM。R0 的第 0 格初始是 1，正确归约结果是 11。现在想在另一条 CUDA 流上把这格加 100。正确答案是 **111**。如果主机已经拿到通信句柄，凭什么还不能立即让另一条流去写？

<form class="rag-reel" id="wait-edge" tabindex="-1" aria-labelledby="wait-edge-title">
<div class="rag-toolbar">
<strong id="wait-edge-title">一次写回，两条可能的读写路径</strong>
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
<figure class="diagram" id="wait-edge-full" title="一次写回，两条可能的读写路径"><img src="assets/reading/wait-edge.svg" width="480" height="374" alt="时间向右。紫色表示归约写回，青色代表当前流 A，橙色代表另一条流 B。虚线问号表示缺少约束，不代表一种可依赖的执行顺序。" /></figure>
<p><strong>先找“加 100”之前的箭头</strong>时间向右。紫色表示归约写回，青色代表当前流 A，橙色代表另一条流 B。虚线问号表示缺少约束，不代表一种可依赖的执行顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wait-edge-1" title="1 / 4　发起只把工作排进队列"><img src="assets/reading/wait-edge-1.svg" width="480" height="374" alt="主机拿到句柄后可以提交无关工作。通信还要读旧值、写回 11；句柄不是计算好的 11。" /></figure>
<p><strong>发起只把工作排进队列</strong>主机拿到句柄后可以提交无关工作。通信还要读旧值、写回 11；句柄不是计算好的 11。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wait-edge-2" title="2 / 4　错误分支：B 抢写"><img src="assets/reading/wait-edge-2.svg" width="480" height="374" alt="若 B 不等这次写回就去改同一格，它的写入可能被后到的归约覆盖。这里标成冲突，不把某个错误值当作保证。" /></figure>
<p><strong>错误分支：B 抢写</strong>若 B 不等这次写回就去改同一格，它的写入可能被后到的归约覆盖。这里标成冲突，不把某个错误值当作保证。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wait-edge-3" title="3 / 4　让当前流 A 等这次工作"><img src="assets/reading/wait-edge-3.svg" width="480" height="374" alt="在 A 为当前流时等句柄，A 的后续使用有序了。独立的 B 还没有从 A 接到这条依赖边。" /></figure>
<p><strong>让当前流 A 等这次工作</strong>在 A 为当前流时等句柄，A 的后续使用有序了。独立的 B 还没有从 A 接到这条依赖边。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wait-edge-4" title="4 / 4　再让 B 等 A 已提交的部分"><img src="assets/reading/wait-edge-4.svg" width="480" height="374" alt="先在 A 建立等待，再在 B 排入对 A 的等待，最后在 B 提交加法。现在写回 11 在前，加 100 在后，得到 111。" /></figure>
<p><strong>再让 B 等 A 已提交的部分</strong>先在 A 建立等待，再在 B 排入对 A 的等待，最后在 B 提交加法。现在写回 11 在前，加 100 在后，得到 111。</p>
</div>
</div>
</form>

要按层次读这几本手册：

- NVIDIA 的 CUDA Stream Semantics 说，普通独立 NCCL 调用与传入的流关联，成功返回通常表示操作已排队，设备随后异步执行。分组调用等情形还要遵守各自的提交语义。
- PyTorch 2.9 的**同步集合调用**默认 `async_op=False`。在 CPU 场景，返回后可照常使用输出；对 CUDA，同一流的后续使用有相应顺序保证，并不意味着主机已经等到整个设备空闲。跨流仍然要接依赖。
- **异步集合调用**返回 `Work`。按该版本 CUDA 集合通信的常规语义，`wait()` 约束当前活动流的后续工作，不要把它等同于主机同步整个设备。CPU 集合通信的等待则会阻塞进程直到操作完成。超时、阻塞等待配置和错误路径要按所用后端另读。

<details><summary>把等待放反、放早、放迟，各有什么后果？</summary>

`B.wait_stream(A)` 让 B **之后**提交的工作，等待调用当时已经提交到 A 的那些工作。把字母交换就成了 A 等 B；把它放在 A 等通信之前，截到的 A 还没包括所需依赖；把它放在 B 的加法后面，也不会倒回去重新排列已经发出的加法。图示是一条足够的顺序，不是唯一接法。

对 CUDA 集合操作，2.9 分布式文档给 `is_completed()` 的判据涉及成功入队和默认流上的使用保证，不是“任意流、任意读者都已完工”。分配器能否复用内存、应用能否覆盖发送缓冲，还要看最后一次读写。点对点的 `isend` 条目明确警告：请求完成前修改发送张量的行为未定义。不能只在 Python 里换个变量名就认为原内存已经无人使用。

</details>

### 进程、设备和一条流，谁在等谁？

<form class="rag-reel" id="three-waits" tabindex="-1" aria-labelledby="three-waits-title">
<div class="rag-toolbar">
<strong id="three-waits-title">三种等待没有谁能包办另外两种</strong>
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
<figure class="diagram" id="three-waits-full" title="三种等待没有谁能包办另外两种"><img src="assets/reading/three-waits.svg" width="480" height="374" alt="上面两条是进程，下方是同一设备上的通信与无关计算。这是依赖图，横向距离不按实测时间。各步分别问一种等待，不是让你依次调用三种接口。" /></figure>
<p><strong>沿三条不相同的边读</strong>上面两条是进程，下方是同一设备上的通信与无关计算。这是依赖图，横向距离不按实测时间。各步分别问一种等待，不是让你依次调用三种接口。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-waits-1" title="1 / 4　只问同伴到了没有"><img src="assets/reading/three-waits-1.svg" width="480" height="374" alt="R0 先到组内屏障，R1 后到，只有两者都进入才能放行。它没有替我们逐项列出设备上其他工作的进度。" /></figure>
<p><strong>只问同伴到了没有</strong>R0 先到组内屏障，R1 后到，只有两者都进入才能放行。它没有替我们逐项列出设备上其他工作的进度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-waits-2" title="2 / 4　只问这份结果在当前流能否使用"><img src="assets/reading/three-waits-2.svg" width="480" height="374" alt="通信完成指向后续消费者。那一格可用了，不必让完全无关的计算先做完，也不代表同伴已经执行到下一行。" /></figure>
<p><strong>只问这份结果在当前流能否使用</strong>通信完成指向后续消费者。那一格可用了，不必让完全无关的计算先做完，也不代表同伴已经执行到下一行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-waits-3" title="3 / 4　只问当前设备是否清空"><img src="assets/reading/three-waits-3.svg" width="480" height="374" alt="设备同步要等该设备上所有流先前的工作。假设无关的一条更长，主机就要多等一段；它仍只是在等这台设备。" /></figure>
<p><strong>只问当前设备是否清空</strong>设备同步要等该设备上所有流先前的工作。假设无关的一条更长，主机就要多等一段；它仍只是在等这台设备。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="three-waits-4" title="4 / 4　换一个问题，等的边也得换"><img src="assets/reading/three-waits-4.svg" width="480" height="374" alt="先等这份输出再去消费，量整机工作才把无关流也算上。若把组内屏障放进计时区间，还会量到同伴的拖尾。" /></figure>
<p><strong>换一个问题，等的边也得换</strong>先等这份输出再去消费，量整机工作才把无关流也算上。若把组内屏障放进计时区间，还会量到同伴的拖尾。</p>
</div>
</div>
</form>

在 PyTorch 2.9 中，`barrier` 的默认形式协调调用组里的进程。`ProcessGroupNCCL` 用一元素 all-reduce 实现屏障，并会阻塞 CPU 线程直至**该屏障通信**完成。由此不能推出另一张设备上的任务、当前设备所有无关流也都完成。`torch.cuda.synchronize(device)` 则等待所指定设备上所有流的 kernel，不传设备时使用当前设备。它不会替另一进程参加集合通信。

想测端到端的一步，可以有意把同步等待算进去；若问题是单条通信花多久，就不要在结论里把等待其他无关工作和进程到齐的时间也叫成链路时间。[用两只起点不同的表检查读数](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=tail-time)。

## 9. 一边没有下一批，另一边还要通信怎么办？

有效词元数不同，和执行的训练轮数不同，是两回事。一条样本全是填充时，进程还在；数据迭代器已经结束时，下一轮连走进通信的机会都没有。

<form class="rag-reel" id="last-input" tabindex="-1" aria-labelledby="last-input-title">
<div class="rag-toolbar">
<strong id="last-input-title">最后一个灰格为什么不能直接跳过？</strong>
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
<figure class="diagram" id="last-input-full" title="最后一个灰格为什么不能直接跳过？"><img src="assets/reading/last-input.svg" width="480" height="374" alt="这次只画有没有参加。R0 有两批，R1 有三批。前两轮匹配，第三轮有一方缺席。" /></figure>
<p><strong>从左往右对齐三轮</strong>这次只画有没有参加。R0 有两批，R1 有三批。前两轮匹配，第三轮有一方缺席。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-input-1" title="1 / 4　先走两个完整回合"><img src="assets/reading/last-input-1.svg" width="480" height="374" alt="每一轮两边都进入相应的梯度同步。即使词元计数不同，只要通信约定匹配，操作仍有对应方。" /></figure>
<p><strong>先走两个完整回合</strong>每一轮两边都进入相应的梯度同步。即使词元计数不同，只要通信约定匹配，操作仍有对应方。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-input-2" title="2 / 4　第三轮只剩 R1"><img src="assets/reading/last-input-2.svg" width="480" height="374" alt="R0 已经结束，不会自动贡献一个零张量。R1 的第三次操作缺一位，不是单纯把最后的除数改成 1 就行。" /></figure>
<p><strong>第三轮只剩 R1</strong>R0 已经结束，不会自动贡献一个零张量。R1 的第三次操作缺一位，不是单纯把最后的除数改成 1 就行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-input-3" title="3 / 4　让已结束者配合 DDP 的通信"><img src="assets/reading/last-input-3.svg" width="480" height="374" alt="使用适用的 join 语义时，已结束的一边匹配 DDP 还会发起的通信。虚线格表示配合通信，不是偷偷又读了一批样本。" /></figure>
<p><strong>让已结束者配合 DDP 的通信</strong>使用适用的 join 语义时，已结束的一边匹配 DDP 还会发起的通信。虚线格表示配合通信，不是偷偷又读了一批样本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="last-input-4" title="4 / 4　再决定最后一份的权重"><img src="assets/reading/last-input-4.svg" width="480" height="374" alt="假定只剩 R1 给出第一格梯度 10。按初始两人除得 5，按仍活跃的一人除得 10。这两个目标不是同一回事。" /></figure>
<p><strong>再决定最后一份的权重</strong>假定只剩 R1 给出第一格梯度 10。按初始两人除得 5，按仍活跃的一人除得 10。这两个目标不是同一回事。</p>
</div>
</div>
</form>

`join()` 文档明确区分这两个除数，`divide_by_initial_world_size` 默认取初始组大小。它为剩下的 DDP 前后向配合通信，最后同步模型；**额外手写的计数归约**、SyncBatchNorm 等通信不在它自动配合的范围内。文档要求这类场景启用提前终止报错，让所有人一起停下处理。不要假设每个人的优化器历史也因此一并恢复。

<details><summary>只是想攒几份梯度再发，应该怎样理解 no_sync？</summary>

`no_sync()` 处理的是同一步内暂缓 DDP 梯度同步，局部贡献继续累积。前向和对应的反向要一起落在该上下文中；退出后第一次正常前向、反向会同步此前累积的梯度。它没有说“从此这一位退出整个训练”，也不替你选损失权重。若小批次有效计数不等，每个小批先归一化再等权相加，还是有[分母错误](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=token-vote)。

</details>

## 10. 合上文档，换一个格子验算

<details><summary>只把 R1 的 30 改成 300，四种通信里谁的哪一格会变？</summary>

从最初两条四格输入分别重做，位置从 0 数。SUM all-reduce：两边第 2 格都从 33 变成 303。SUM reduce-scatter：只有 R1 本地第 0 格变成 303。直接 all-gather 两条原始行：每边第 6 格都从 30 变成 300。等分 all-to-all：只有 R1 本地第 2 格从 30 变成 300。若 all-gather 接在 reduce-scatter 后，则回到第一种结果。

</details>

<details><summary>两边的输出长度、类型、求和次数都一样，最值得多记录哪一项？</summary>

记录进程组和单调的调用序号，并对照每个位置代表的参数、桶或片段。相同长度和类型只能排除一部分错配。对照[两个同规格桶的错序](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=slot-order)，再看每个 API 的根、归约方式、切分约定和消费流。

</details>

## 来源与阅读范围

以下为编者选读的原厂文档，不是另一份课堂讲义或官方另列的指定论文。图中两行数字、非均分收件单、时间线与错序反例均为自拟。版本用于限定这里的解释，不代表课堂机器或作业环境安装的版本。

| 作者、文档及版本 | 具体阅读位置 | 回看 |
| --- | --- | --- |
| PyTorch Contributors，[Distributed communication package · 2.9](https://docs.pytorch.org/docs/2.9/distributed.html) | Initialization、Groups、`isend`、Synchronous and asynchronous collective operations、`broadcast`、`reduce`、`gather`、`scatter`、`all_reduce`、`all_gather`、`all_gather_into_tensor`、`reduce_scatter_tensor`、`all_to_all_single`、`barrier`、`Work`、`ReduceOp` | [段长](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-ledger)、[流依赖](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=wait-edge) |
| PyTorch Contributors，[DistributedDataParallel · 2.9](https://docs.pytorch.org/docs/2.9/generated/torch.nn.parallel.DistributedDataParallel.html) | 类说明、初始化与参数顺序警告、缓冲与桶、`no_sync`、`register_comm_hook`、`join` | [默认平均](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=ddp-scale)、[不等轮数](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=last-input) |
| PyTorch Contributors，[Distributed Data Parallel · Internal Design](https://docs.pytorch.org/docs/2.9/notes/ddp.html#internal-design) | 2024-01-25 更新，设计说明明确以 v1.4 时的实现为基础；这里用来理解归约器、钩子和桶顺序，不据此断言当前实现的所有优化 | [桶的时间线](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=bucket-clock) |
| PyTorch Contributors，[Stream · 2.9](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.Stream.html)、[torch.cuda.synchronize · 2.9](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.synchronize.html) | `wait_stream`、`wait_event`、流与设备的同步范围 | [三种等待](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=three-waits) |
| NVIDIA，[NCCL User Guide · Collective Operations](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html) | 2.32.3 页面；八种操作、计数、类型、根与 rank 顺序。官方滚动页可能更新 | [合并](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=sum-shared)、[交换](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-cross)、[根](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=root-rank) |
| NVIDIA，[CUDA Stream Semantics](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/streams.html)、[Group Calls · Group Operation Ordering Semantics](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/groups.html#group-operation-ordering-semantics) | 2.32.3 页面；普通入队与分组中多流依赖、跨设备发起次序及错序示例 | [发起次序](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=slot-order) |
| NVIDIA，[Performance reported by NCCL tests](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md#reducescatter) | Bus bandwidth 的 ReduceScatter 和 AllGather 中完整数组大小的定义；量纲和带宽比较集中在笔记 | [计量口径](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=byte-scale) |

原文权利归各自作者；本页为独立中文讲解，并非逐节翻译或性能复现。只讨论通信语义，环与树的传输算法见[集合通信专题](#/c/stanford-cs336-2026/lec/ext07?v=notes)，ZeRO 论文精读见[第 8 讲资料](#/c/stanford-cs336-2026/lec/lec08?v=materials)。
