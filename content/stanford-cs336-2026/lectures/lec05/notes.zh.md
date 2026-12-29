---
source: Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · 第 5 讲 GPU 与 TPU
video: Stanford Online · izZba4UA7iY · 78:39
license: 小矩阵、资源假设和分步图为编者自拟；课堂和技术文献归原作者。
status: 以计算和访存模型解释现象，非硬件实测。讲述时间按英文字幕定位，与预览画面时间分开。
---

# GPU 与 TPU：一列新分数，为什么让整批人多等一轮？

**把输出从 256 列改成 257 列，工作量只多约 0.39%。为什么最后一个数可能要等到第二轮才交出来？**

想象一层小网络，给一批 256 个词元分别打分。每个词元有 32 个特征，先算 256 个输出分数。换一个任务，再加一个分数。旧的那些乘法一道也没改。

先把这批数据认清楚。输入表 **X** 有 256 行、32 列；权重表 **W** 有 32 行、256 列。两表相乘，得到分数表 **C**。拿 X 的一行和 W 的一列，把对齐的数乘起来再加，就填了一格。我们会一直追着左上角那格走。先用 32 位浮点数，每个占 4 字节，按行挨着放。数字、机器和分工都是自拟的，方便拆开看哪一步发生了变化。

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

## 1. 先把工作分了，人就都到齐了吗？

假定每个工作组包下一片 **128 行 × 128 列**的输出。把 256 × 256 对半切两刀，得到四块，按阅读顺序叫 A、B、C、D。这里的字母是任务编号，不是另外四张矩阵。每块由 256 条线程合作完成，每人平均要照看 64 格。负责一块的这队线程，叫**线程块**（block）；一次启动这个计算程序，也就是一个 kernel，提交的所有块合起来叫 **grid**。

机器上暂且只有两个能接活的地方，叫 **SM**，每个能同时安置两块。猜一猜：编号排第一的 A，一定会比 B 先开始吗？B 里面有人等数据，会把和它同住的一整块也挡住吗？

<form class="rag-reel" id="work-map" tabindex="-1" aria-labelledby="work-map-title">
<div class="rag-toolbar">
<strong id="work-map-title">四块工作怎样住进两个 SM？</strong>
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
<figure class="diagram" id="work-map-full" title="四块工作怎样住进两个 SM？"><img src="assets/diagrams/work-map.svg" width="480" height="432" alt="上面四个方块是要算的输出，下面是机器能接纳的四个位置。字母标任务身份，左右标一种可能的去处。一个块里还有八组可以调度的线程。" /></figure>
<p><strong>先分清编号和位置</strong>上面四个方块是要算的输出，下面是机器能接纳的四个位置。字母标任务身份，左右标一种可能的去处。一个块里还有八组可以调度的线程。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="work-map-1" title="1 / 4　任务有了，还没上机"><img src="assets/diagrams/work-map-1.svg" width="480" height="432" alt="同一份程序发出四个块。总共 1,024 条逻辑线程，不能由这个数推断机器里有 1,024 个独占的运算器。" /></figure>
<p><strong>任务有了，还没上机</strong>同一份程序发出四个块。总共 1,024 条逻辑线程，不能由这个数推断机器里有 1,024 个独占的运算器。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="work-map-2" title="2 / 4　B 和 D 可以住在一起"><img src="assets/diagrams/work-map-2.svg" width="480" height="432" alt="一种合法的安排：B、D 进左边，A、C 进右边。每块都完整落在一个 SM 上，块号并没有规定物理位置。" /></figure>
<p><strong>B 和 D 可以住在一起</strong>一种合法的安排：B、D 进左边，A、C 进右边。每块都完整落在一个 SM 上，块号并没有规定物理位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="work-map-3" title="3 / 4　B 的第 0 组在等"><img src="assets/diagrams/work-map-3.svg" width="480" height="432" alt="橙色小格还占着位置，只是下一条指令要等数据。左边可以改选 D 的第 0 组。它没有替 B 拿到数据。" /></figure>
<p><strong>B 的第 0 组在等</strong>橙色小格还占着位置，只是下一条指令要等数据。左边可以改选 D 的第 0 组。它没有替 B 拿到数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="work-map-4" title="4 / 4　等到数据，B 继续"><img src="assets/diagrams/work-map-4.svg" width="480" height="432" alt="B 的第 0 组重新具备执行条件，这次选它。切换的是发指令的对象，不需要把整个块赶出去再搬回来。" /></figure>
<p><strong>等到数据，B 继续</strong>B 的第 0 组重新具备执行条件，这次选它。切换的是发指令的对象，不需要把整个块赶出去再搬回来。</p>
</div>
</div>
</form>

这里每一小组是一个 **warp**，按块内的线性编号，每 32 条线程一组。组里的位置叫 **lane**。一个块有 256 ÷ 32 = 8 个 warp。**线程是逻辑身份，块划定合作范围，warp 是发指令的分组，SM 才是硬件。** 同时驻留，意思是有地方放这些线程的状态；并不表示这一拍全在做乘法。

这也解释了为什么 GPU 适合吞吐很大的工作。一次依赖性取数的**延迟**还在，换另一组做事，可以少让运算器干等。可如果大家都在读，已经用满每秒能送到的字节数，也就是**带宽**，再叫更多人来排队就没用了。显存**容量**充足只保证装得下，不能替你解决前两件事。

<details>
<summary>谁能跟谁交换数据？从一条线程的寄存器追到主机</summary>

<figure class="diagram" id="scope-map" title="逻辑任务和存储可见性"><img src="assets/hardware-map.svg" width="600" height="570" alt="一个 SM 能容纳多个普通块；每块管理自己的共享区，线程有私有寄存器，L2 服务多个 SM。" /></figure>

- 寄存器通常在 SM 上，对单线程私有。CUDA 的 `local memory` 也是线程私有，名字只说作用域，实际由设备内存支持。编译器放不下寄存器中的临时量时，可能发生溢出和额外读写。
- 同一块的线程可以把数据放在一片共同管理的高速工作区，叫**共享存储**。L1 缓存则由硬件管理。两者可以共用片上物理资源，并不意味着程序能随意指定一个值必须留在 L1。
- 多个 SM 共用 L2 缓存，更远处通常是 HBM 等设备内存；再到主机还得经过设备互连。跨块有共同可见的全局地址，不等于写入有先后保证。若 A 忙等 B，而 B 还没被调度，程序可能永远等不到结果。
- 这里说普通块。计算能力 9.0 起可显式组成线程块集群（cluster），再按专门的同步与存活规则使用分布式共享存储；同住一个 SM 本身不授予跨块访问权。

</details>

课堂 [09:01–17:18，线程、块与 warp 的追问](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p11)；资料[同样 64 条线程，换一种排法会怎样](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=warp-map)。

## 2. 把时间停住：这一拍，32 个人各读哪儿？

回到 X。第一行正好 32 个数。第一种分法，同组的 32 条线程每人取一列，装好这一整行。第二种分法，每人包一行，各自准备顺着行往后读，第一拍都读各自行的第一个数。**每个人都打算顺着读，为什么凑起来反而更费？**

把内存想成有固定格线的长纸带。按这里采用的 CUDA 模型，一个格段 32 字节，能放 8 个 FP32 数。只要这次请求碰到一段，就要把那一段算进来。假设起点正好对齐，先不算其他指令能否用上顺带取回的部分。

<form class="rag-reel" id="lane-read" tabindex="-1" aria-labelledby="lane-read-title">
<div class="rag-toolbar">
<strong id="lane-read-title">同样要 32 个数，覆盖几段？</strong>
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
<figure class="diagram" id="lane-read-full" title="同样要 32 个数，覆盖几段？"><img src="assets/diagrams/lane-read.svg" width="480" height="432" alt="每颗小方点表示需要的一个数。一个大框可放八个数。上面四段能装满一行；按列拿时，却是每隔四段才要一个数。" /></figure>
<p><strong>只数这条加载指令</strong>每颗小方点表示需要的一个数。一个大框可放八个数。上面四段能装满一行；按列拿时，却是每隔四段才要一个数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lane-read-1" title="1 / 4　一人一列，刚好排满"><img src="assets/diagrams/lane-read-1.svg" width="480" height="432" alt="元素编号 0 到 31 连在一起。四段各用八个，交给这一组的是 128 字节，正好全有用。" /></figure>
<p><strong>一人一列，刚好排满</strong>元素编号 0 到 31 连在一起。四段各用八个，交给这一组的是 128 字节，正好全有用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lane-read-2" title="2 / 4　一人一行，隔得太远"><img src="assets/diagrams/lane-read-2.svg" width="480" height="432" alt="同时需要 0、32、64 一直到 992。它们分属 32 段，各只取一个数。段载荷共 1,024 字节，仍只用 128 字节。" /></figure>
<p><strong>一人一行，隔得太远</strong>同时需要 0、32、64 一直到 992。它们分属 32 段，各只取一个数。段载荷共 1,024 字节，仍只用 128 字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lane-read-3" title="3 / 4　仍然连续，整体右移一格"><img src="assets/diagrams/lane-read-3.svg" width="480" height="432" alt="现在要编号 1 到 32。第一段只用七个，末段只用一个。四个段装不下这次请求，得覆盖五段。" /></figure>
<p><strong>仍然连续，整体右移一格</strong>现在要编号 1 到 32。第一段只用七个，末段只用一个。四个段装不下这次请求，得覆盖五段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lane-read-4" title="4 / 4　把编号倒过来呢？"><img src="assets/diagrams/lane-read-4.svg" width="480" height="432" alt="线程 0 拿 31，线程 31 拿 0。虽然次序反了，覆盖的仍是最初四段。按段数看，和第一步一样好。" /></figure>
<p><strong>把编号倒过来呢？</strong>线程 0 拿 31，线程 31 拿 0。虽然次序反了，覆盖的仍是最初四段。按段数看，和第一步一样好。</p>
</div>
</div>
</form>

机器会把同一个 warp 一条指令上的请求归并，尽量少发事务，这就是**合并访存**。重点是这批地址落在多少个段上，不是每个人以后走得顺不顺。第二种分法的段载荷利用率只有 128 ÷ 1,024 = **12.5%**。这不等于实测时间会变成八倍：有缓存，还有其他线程组，先前搬进来的数可能会再用。

<details>
<summary>不画纸带，怎样从地址算出 4、32、5、4？</summary>

按计算能力 6.0 及以上设备、每条活动线程一次读一个对齐的 4 字节字来数。基地址按 32 字节对齐。令 $i$ 是线程在组里的编号，从 0 到 31；$a_i$ 是它要的元素编号。段号就是 $\lfloor a_i/8\rfloor$，只数不同的段号。

- $a_i=i$：段号 0、1、2、3。
- $a_i=32i$：段号 0、4、8，一直到 124，共 32 个。
- $a_i=i+1$：段号从 0 到 4。这里跨过第一行末尾，下一行也在数组内。
- $a_i=31-i$：段号从 3 回到 0，没有新增一段。

第一次连续读的 128 字节由四个 32 字节段服务，不能由此推断显存内一切传输都固定为 128 字节。多条指令、非对齐宽向量或非活动线程，都应按实际发出的访问另数。

</details>

课堂 [52:52–57:51，为什么行列说着说着倒过来了](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p39)；资料[两个相邻 warp 都多读了一段，合计多几段](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=sector-overlap)。

## 3. 已经放到了近处，为什么还排队？

把 X 的一片按行取进来，大家接下来偏要沿着一列用。远处已经读得很整齐了，换到共享存储是不是就不用想了？

这次把工作区想成 32 个可以同时接单的窗口，叫 **bank**。每个 32 位字依次轮到下一个窗口，排完 32 个又从 0 开始。取第 0 列时，一行恰好长 32 个字，第 0 行来找窗口 0，第 1 行绕了一圈也找 0，第 2 行又找 0。它们要的还是**不同的字**，一个窗口得分开处理。

<form class="rag-reel" id="bank-route" tabindex="-1" aria-labelledby="bank-route-title">
<div class="rag-toolbar">
<strong id="bank-route-title">同一列为什么都挤向 0 号窗口？</strong>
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
<figure class="diagram" id="bank-route-full" title="同一列为什么都挤向 0 号窗口？"><img src="assets/diagrams/bank-route.svg" width="480" height="432" alt="上半部看前四行，下半部看全部 32 个窗口。行距恰好一圈，起点重叠；每行多留一格，下一行就能向前错开一个窗口。" /></figure>
<p><strong>把每一行的起点标出来</strong>上半部看前四行，下半部看全部 32 个窗口。行距恰好一圈，起点重叠；每行多留一格，下一行就能向前错开一个窗口。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bank-route-1" title="1 / 4　每行占 32 个字"><img src="assets/diagrams/bank-route-1.svg" width="480" height="432" alt="四个行首的字编号是 0、32、64、96。全组的 32 个不同字都去同一个 bank，需要分批服务。" /></figure>
<p><strong>每行占 32 个字</strong>四个行首的字编号是 0、32、64、96。全组的 32 个不同字都去同一个 bank，需要分批服务。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bank-route-2" title="2 / 4　末尾空一个，不存新特征"><img src="assets/diagrams/bank-route-2.svg" width="480" height="432" alt="行距改成 33。头四个编号变成 0、33、66、99，依次去 0、1、2、3 号。整列均匀铺到 32 个 bank。" /></figure>
<p><strong>末尾空一个，不存新特征</strong>行距改成 33。头四个编号变成 0、33、66、99，依次去 0、1、2、3 号。整列均匀铺到 32 个 bank。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bank-route-3" title="3 / 4　空两个就更好吗？"><img src="assets/diagrams/bank-route-3.svg" width="480" height="432" alt="行距 34 时每行前进两个窗口。走到第 16 行又回到 0 号，只有偶数窗口在接单，每个接两个不同字。" /></figure>
<p><strong>空两个就更好吗？</strong>行距 34 时每行前进两个窗口。走到第 16 行又回到 0 号，只有偶数窗口在接单，每个接两个不同字。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bank-route-4" title="4 / 4　全员只要同一份数"><img src="assets/diagrams/bank-route-4.svg" width="480" height="432" alt="这次不再沿列走，32 条线程都读同一地址 0。只需把一个字广播出去，不是 32 个不同的字排队。" /></figure>
<p><strong>全员只要同一份数</strong>这次不再沿列走，32 条线程都读同一地址 0。只需把一个字广播出去，不是 32 个不同的字排队。</p>
</div>
</div>
</form>

这里改变的是**片上工作区的行距**，不是特征数。模型仍只有 32 个输入特征，X 在全局存储里也不必跟着改。反过来，若直接把全局 X 改成每行 33 个数，下一行的起点还可能像上一节那样跨段。一个改动，放在两个地方，效果正好相反。

<details>
<summary>为什么加一有效，加二无效？广播能用在写操作上吗？</summary>

限定为 32 个 bank、每线程一次访问一个 32 位字的同一条 warp 指令。设共享区每行物理长度为 $s$ 个字，起始 bank 为 $b$，固定第 $j$ 列。第 $i$ 行对应

$$
\operatorname{bank}(i,j)=(b+is+j)\bmod 32.
$$

若 32 个地址不同，令 $g=\gcd(s,32)$，走 $32/g$ 步就回到原 bank，一共会用 $32/g$ 个 bank，每个接 $g$ 个字。32、33、34 分别得到 32 路、无冲突、2 路。改变起点只会转一圈窗口编号。更宽访问要看如何拆指令和事务，不能机械套用。

同一字的并发**读**能广播。多个线程抢写同一位置，即使没有多字冲突，也不能靠广播语义决定最后是谁的值；有写入依赖时还需要明确同步或原子操作。

</details>

这是对课堂[共享存储与缓存问答](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=hardware-qa)的编者延伸。资料里看[一次矩阵转置如何把全局跨步换成片上冲突](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=shared-turn)。

## 4. 搬来两小片，能填几格分数？

从这批数据里把左上角放大。X 的前两行开头分别是 **1、2、3、4** 和 **3、4、2、1**，这两行其余 28 项取零。W 的前两列，前四项分别是 **2、1、−1、2** 和 **−1、3、1、0**。其他行列不影响眼前这四格。程序仍按稠密矩阵做计算，不假定它能跳过零。

先只搬前两个特征。左上角的分数是 1 × 2 + 2 × 1 = **4**。第一个数 1 在隔壁那一格还要用到吗？下一批数据来了，是把 4 改掉，还是在上面继续加？

<form class="rag-reel" id="tile-sum" tabindex="-1" aria-labelledby="tile-sum-title">
<div class="rag-toolbar">
<strong id="tile-sum-title">跟住同一块输出，左右两份输入一起移动</strong>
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
<figure class="diagram" id="tile-sum-full" title="跟住同一块输出，左右两份输入一起移动"><img src="assets/diagrams/tile-sum.svg" width="480" height="432" alt="橙框是当前参与的特征，蓝绿色方格是累积中的分数。这里只画前四个特征，后面 28 个零不再改变左上四格。" /></figure>
<p><strong>左上角会先后出现两个数</strong>橙框是当前参与的特征，蓝绿色方格是累积中的分数。这里只画前四个特征，后面 28 个零不再改变左上四格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tile-sum-1" title="1 / 4　先拿特征 0 和 1"><img src="assets/diagrams/tile-sum-1.svg" width="480" height="432" alt="X 的前两列碰上 W 的前两行。读进来八个数，够给四个输出各做两次乘加。先别写出结果。" /></figure>
<p><strong>先拿特征 0 和 1</strong>X 的前两列碰上 W 的前两行。读进来八个数，够给四个输出各做两次乘加。先别写出结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tile-sum-2" title="2 / 4　同一个 1，给两格用"><img src="assets/diagrams/tile-sum-2.svg" width="480" height="432" alt="左上是 2 加 2 得 4。右上是负 1 加 6 得 5。第一行的 1 和 2 都各用了两遍，下面一行同理。" /></figure>
<p><strong>同一个 1，给两格用</strong>左上是 2 加 2 得 4。右上是负 1 加 6 得 5。第一行的 1 和 2 都各用了两遍，下面一行同理。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tile-sum-3" title="3 / 4　换两片，留下刚才的和"><img src="assets/diagrams/tile-sum-3.svg" width="480" height="432" alt="橙框移到特征 2 和 3。左上要再加负 3 加 8，也就是 5；右上再加 3。下排分别再加 0 和 2。" /></figure>
<p><strong>换两片，留下刚才的和</strong>橙框移到特征 2 和 3。左上要再加负 3 加 8，也就是 5；右上再加 3。下排分别再加 0 和 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tile-sum-4" title="4 / 4　四格一起交回"><img src="assets/diagrams/tile-sum-4.svg" width="480" height="432" alt="左上 4 加 5 得 9，右上 5 加 3 得 8；下面是 10 和 11。一个输入块换掉了，输出对应的位置从没换过。" /></figure>
<p><strong>四格一起交回</strong>左上 4 加 5 得 9，右上 5 加 3 得 8；下面是 10 和 11。一个输入块换掉了，输出对应的位置从没换过。</p>
</div>
</div>
</form>

把这两种切法分开：沿着输出的行列切，得到的是**不同答案**，可以由不同块各自完成；沿着 32 个输入特征切，得到的是**同一份答案的不同贡献**，还得相加。把贡献当答案写出去，第二段就可能盖掉第一段。

这就是分块复用。图中用 2 × 2 便于看清。回到 128 × 128 的输出块，一块要 X 的 128 行和 W 的 128 列。把它们分批或一次搬到近处，理想情况下，X 里的每个数可供这一块的 128 个输出列使用，W 里的每个数可供 128 个输出行使用。**少的是重复远读，正常的乘加一次没减。**

<details>
<summary>在这批 256 × 32 与 32 × 256 的数据上，从头数有用运算和请求字节</summary>

每格做 32 次乘加，每次按 2 FLOP 计。以下只算矩阵乘，输出全新，不读旧 C。全局读写按各实现的逻辑请求累计，暂不计段浪费、缓存合并、额外临时区和指令开销。

| 怎么安排 | 两份输入合计读多少 | 输出写多少 |
| --- | ---: | ---: |
| 每格独自读两条向量 | 256 × 256 × 64 × 4 = 16,777,216 B | 262,144 B |
| 每个 128 × 128 块各取一次所需输入 | 4 × 2 × 128 × 32 × 4 = 131,072 B | 262,144 B |
| 理想化地整层只读一次 X、W | 2 × 256 × 32 × 4 = 65,536 B | 262,144 B |

中间一行，多块之间仍有重复：同一半 X 给左右两块，同一半 W 给上下两块。只看输入，请求量少到第一行的 1/128；把输出写回也加上，就不能说总量也少到 1/128。实际过 HBM 的字节另算，L2 可能已经帮两块共享了输入。

设方阵边长为 $N$，输出小方块边长为 $T$，输入每数占 $b$ 字节，缩并轴一次取 $k$ 个特征。一个阶段读两个矩形：

$$
F_{\rm stage}=2T^2k,\qquad Q_{\rm in}=2bTk,\qquad F_{\rm stage}/Q_{\rm in}=T/b.
$$

末项暂不计输出写回。若 $T$ 整除 $N$，没有块间复用，每个输入在全局读 $N/T$ 次，不是 $N$ 次。这是简单单级模型；多级分块、不同累加精度、沿缩并轴跨块拆分后的归并都要补账。

</details>

读译稿 [57:51–62:32，分块、库函数和跨设备追问](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p41)。看资料[为什么光把第二张表放进共享区，就得换一道同步](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=handoff)。

## 5. 多买一倍算力，哪一笔时间不动？

这次只算刚才的矩阵乘，别把后处理混进来。工作量是 **4,194,304 FLOP**。假设所选计算模式每秒最多做 16 万亿次浮点运算，HBM 每秒最多传 1 万亿字节。再假设这次恰好有 393,216 字节经过 HBM，对应上表中间一行的读写量。真实机器要测这个数，不能只看代码认定它。

光算术约要 262 纳秒，光搬数据约要 393 纳秒。两件事即使能完美重叠，也得等较慢的那件结束。现在有三个独立选择：算术翻倍、让输入完全复用、带宽翻倍。先猜哪个能把下界压到 300 纳秒以内。

<form class="rag-reel" id="time-floor" tabindex="-1" aria-labelledby="time-floor-title">
<div class="rag-toolbar">
<strong id="time-floor-title">两只秒表，等最后停下的那只</strong>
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
<figure class="diagram" id="time-floor-full" title="两只秒表，等最后停下的那只"><img src="assets/diagrams/time-floor.svg" width="480" height="432" alt="紫条是计算，绿条是搬运。两条从同一刻起跑。竖线放在较远的终点，标的是理想下界，不是计时结果。" /></figure>
<p><strong>每次都从原方案出发</strong>紫条是计算，绿条是搬运。两条从同一刻起跑。竖线放在较远的终点，标的是理想下界，不是计时结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="time-floor-1" title="1 / 4　原来卡在搬运"><img src="assets/diagrams/time-floor-1.svg" width="480" height="432" alt="计算约 262 纳秒，传输约 393 纳秒。先停的那只表救不了最后的等待。" /></figure>
<p><strong>原来卡在搬运</strong>计算约 262 纳秒，传输约 393 纳秒。先停的那只表救不了最后的等待。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="time-floor-2" title="2 / 4　只把算力翻倍"><img src="assets/diagrams/time-floor-2.svg" width="480" height="432" alt="计算缩到约 131 纳秒，数据还得走 393 纳秒。较长的条纹丝不动。" /></figure>
<p><strong>只把算力翻倍</strong>计算缩到约 131 纳秒，数据还得走 393 纳秒。较长的条纹丝不动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="time-floor-3" title="3 / 4　只消除重复输入"><img src="assets/diagrams/time-floor-3.svg" width="480" height="432" alt="假定整层的 X、W 各读一次，写出全部 C。总量还有 327,680 字节，搬运约 328 纳秒。光输出就有 262,144 字节。" /></figure>
<p><strong>只消除重复输入</strong>假定整层的 X、W 各读一次，写出全部 C。总量还有 327,680 字节，搬运约 328 纳秒。光输出就有 262,144 字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="time-floor-4" title="4 / 4　只把带宽翻倍"><img src="assets/diagrams/time-floor-4.svg" width="480" height="432" alt="还是原来的字节量，传输约 197 纳秒。现在由约 262 纳秒的计算决定下界，不是 197 纳秒。" /></figure>
<p><strong>只把带宽翻倍</strong>还是原来的字节量，传输约 197 纳秒。现在由约 262 纳秒的计算决定下界，不是 197 纳秒。</p>
</div>
</div>
</form>

怎样不看秒表也能先判断？把运算量除以这一级搬动的字节，得到**算术强度**。本例平均每字节约做 10.67 FLOP，而这台假想机器要 16 FLOP/字节才有机会喂满运算器。让 X、W 各读一次也才到 12.8。**当大头已经是输出，继续只省输入，就有省不到的地方。**

<details>
<summary>把两只秒表画成屋顶线，再换一次单位复算</summary>

<figure class="diagram" id="roof-sketch" title="强度、带宽斜线与计算屋顶"><img src="assets/roofline.svg" width="600" height="500" alt="理想吞吐的斜段由带宽和强度决定，平段由计算峰值决定。改变复用向右走，仅提高峰值不改变左侧斜段。" /></figure>

用 $F$ 表示有用工作量，$Q_h$ 是跨过第 $h$ 层边界的字节，$C_{\rm peak}$ 是匹配当前数据类型、稠密或稀疏模式及指令的峰值，$\beta_h$ 是同层带宽。不要把 HBM 字节搭配共享存储带宽。

$$
I_h=F/Q_h,\qquad I_h^*=C_{\rm peak}/\beta_h.
$$

$$
t\geq\max(F/C_{\rm peak}, Q_h/\beta_h),\qquad P\leq\min(C_{\rm peak},\beta_h I_h).
$$

这是最乐观的重叠下界。真的小矩阵还有启动、转换、同步、流水线填充、边缘浪费等成本。即使 HBM 没卡住，还可能卡在片上带宽或一串有依赖的指令上。

另取便于换算的十进制例子：1 GFLOP、20 MB，计算峰值 100 TFLOP/s，带宽 1 TB/s。强度 50 FLOP/字节，转折点 100。计算要 10 微秒，传输要 20 微秒。把传输减到 5 MB，下界变成 10 微秒而不是 5 微秒。若只是原来的计算峰值翻倍，下界仍是 20 微秒。

</details>

把没有用的乘法再做十遍，会让一个看上去漂亮的比值变大，却不会让答案更早到手。逐元素操作即使留在斜坡上，也可能已经把带宽用得很好。课堂 [30:09–32:57，屋顶线的横轴](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p21)；资料[为什么有个点明明在屋顶右边，却只做到 14.1 TOPS](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=counter-gap)。

## 6. 现在加一列：先看每块里面，再看最后一轮

当 W 增加一列，X 不动，每个词元要多交一个分数。每行前 256 个分数照旧，新增的第 257 个能挤进旧块里吗？

<form class="rag-reel" id="edge-fill" tabindex="-1" aria-labelledby="edge-fill-title">
<div class="rag-toolbar">
<strong id="edge-fill-title">多一个位置，还是多一排任务？</strong>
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
<figure class="diagram" id="edge-fill-full" title="多一个位置，还是多一排任务？"><img src="assets/diagrams/edge-fill.svg" width="480" height="432" alt="每个大框能覆盖 128 × 128 格。深色是有效输出，细橙线只表示一行或一列，为了看清刻意加粗。空白不能当成真实数据访问。" /></figure>
<p><strong>灰框是派出去的地盘</strong>每个大框能覆盖 128 × 128 格。深色是有效输出，细橙线只表示一行或一列，为了看清刻意加粗。空白不能当成真实数据访问。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="edge-fill-1" title="1 / 4　原来四块正好"><img src="assets/diagrams/edge-fill-1.svg" width="480" height="432" alt="256 行、256 列，各切成两份。四块都能把分到的地方用满。" /></figure>
<p><strong>原来四块正好</strong>256 行、256 列，各切成两份。四块都能把分到的地方用满。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="edge-fill-2" title="2 / 4　只多一列，增加两块"><img src="assets/diagrams/edge-fill-2.svg" width="480" height="432" alt="右边多了两块细边。每块只有 128 个有效输出，剩下 127 列都要挡住。实际新增的只有 256 格。" /></figure>
<p><strong>只多一列，增加两块</strong>右边多了两块细边。每块只有 128 个有效输出，剩下 127 列都要挡住。实际新增的只有 256 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="edge-fill-3" title="3 / 4　再添一行，变成九块"><img src="assets/diagrams/edge-fill-3.svg" width="480" height="432" alt="两维都成了 257。底下又需要三块。现在共有四块完整、四条细边，还有一个角。" /></figure>
<p><strong>再添一行，变成九块</strong>两维都成了 257。底下又需要三块。现在共有四块完整、四条细边，还有一个角。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="edge-fill-4" title="4 / 4　单看右下角"><img src="assets/diagrams/edge-fill-4.svg" width="480" height="432" alt="最后一个块的位置和其他块一样大，却只有一个有效分数。越界检查能保住正确性，不会自动取消这次派工。" /></figure>
<p><strong>单看右下角</strong>最后一个块的位置和其他块一样大，却只有一个有效分数。越界检查能保住正确性，不会自动取消这次派工。</p>
</div>
</div>
</form>

第一种取整，叫**块内浪费**，也就是 tile quantization。只增加一列，数学上多做 1/256，约 0.39%，但要从四块变成六块。若每块按完整形状计算，分配的算术就多了 50%。若能专门处理尾块，实际代价可能不同。

还有第二种取整。两台 SM 各容两块，总共四个位置。原来一轮就能结束，现在六块要排成四块加两块。**第二轮虽然只做两块，也得等它交完。** 这就回答了开头的问题。若每块耗时不同或内核重新选了形状，并不一定真的多等一整轮。

把这个解释带回课堂那张图。输出不再是刚才的 256 行，而是边长 1792 的方阵，每块管 256 × 128 个输出。设备换成例子里的 A100，108 个 SM，假定这个内核每个 SM 同时只能放一个块。只把边长改成 1793，会剩下几个块？

<form class="rag-reel" id="tail-wave" tabindex="-1" aria-labelledby="tail-wave-title">
<div class="rag-toolbar">
<strong id="tail-wave-title">98 块和 120 块之间隔着什么？</strong>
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
<figure class="diagram" id="tail-wave-full" title="98 块和 120 块之间隔着什么？"><img src="assets/diagrams/tail-wave.svg" width="480" height="432" alt="上方是输出的块数，下方每组 108 个位置，画成九行、每行十二格。左边看原尺寸的第一轮，右边只看放大后多出来的末轮。实际调度无需在两轮之间排队点名。" /></figure>
<p><strong>把两个取整分开读</strong>上方是输出的块数，下方每组 108 个位置，画成九行、每行十二格。左边看原尺寸的第一轮，右边只看放大后多出来的末轮。实际调度无需在两轮之间排队点名。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-wave-1" title="1 / 4　7 乘 14，第一轮就装完"><img src="assets/diagrams/tail-wave-1.svg" width="480" height="432" alt="1792 能同时被这两种块边长整除，7 排、14 列，共 98 块。还有十个位置空着。" /></figure>
<p><strong>7 乘 14，第一轮就装完</strong>1792 能同时被这两种块边长整除，7 排、14 列，共 98 块。还有十个位置空着。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-wave-2" title="2 / 4　8 乘 15，排不进去了"><img src="assets/diagrams/tail-wave-2.svg" width="480" height="432" alt="边长变为 1793，两个方向都要进一。120 块先放下 108 块，还有 12 块没有位置。" /></figure>
<p><strong>8 乘 15，排不进去了</strong>边长变为 1793，两个方向都要进一。120 块先放下 108 块，还有 12 块没有位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-wave-3" title="3 / 4　最后十二块拖住交付"><img src="assets/diagrams/tail-wave-3.svg" width="480" height="432" alt="第一批交完，最后 12 块才有位置。末轮只用了 12/108，等长工作模型中仍须给它们一份完整时间。" /></figure>
<p><strong>最后十二块拖住交付</strong>第一批交完，最后 12 块才有位置。末轮只用了 12/108，等长工作模型中仍须给它们一份完整时间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-wave-4" title="4 / 4　换一个资源条件"><img src="assets/diagrams/tail-wave-4.svg" width="480" height="432" alt="如果同一个 SM 容得下两块，两组位置可以同时使用。120 块都能驻留，轮数又变成一。并不保证共驻时每块还一样快。" /></figure>
<p><strong>换一个资源条件</strong>如果同一个 SM 容得下两块，两组位置可以同时使用。120 块都能驻留，轮数又变成一。并不保证共驻时每块还一样快。</p>
</div>
</div>
</form>

这种收尾的空闲叫**尾波**，来自 wave quantization。它看的是整台机器还能同时接多少块，不是每块里填了多少格。不同的低谷可能都来自取整，刻度却不一样。资料里用[两个相似的锯齿](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=two-cliffs)练习分辨。

<details>
<summary>三个形状、两个比例和一条波数公式</summary>

输出 $M\times N$，固定每块 $B_M\times B_N$，先不沿缩并轴拆成多个独立任务。需要的块数和有用位置比例是

$$
G=\left\lceil\frac{M}{B_M}\right\rceil\left\lceil\frac{N}{B_N}\right\rceil,
\qquad \eta=\frac{MN}{G B_M B_N}.
$$

块形状为 128 × 128 时，256 × 256、256 × 257、257 × 257 对应 4、6、9 块，比例依次是 100%、约 66.93%、约 44.79%。这是覆盖的格数比例，不是测到的计算单元利用率。

若有 $S$ 个 SM，每个最多同时接 $r$ 个同类块，各块时长相同、资源相同，近似波数是 $\lceil G/(Sr)\rceil$。课堂的 120 块例子，末波填了 12/108；把两波合在一起看是 120/216。真实调度按资源释放继续补块，不要求所有 SM 在同一时刻换班。

</details>

## 7. 给共享区补一列，局部更快，整批一定更快吗？

把第 3 节的建议拿回这台小机器。假设每个 SM 可供块分配的共享存储是 **64 KiB**。为了看清阈值，暂且让寄存器、线程数等条件都允许至少两块。每块一次放齐 32 个特征：X 的 128 × 32 和 W 的 32 × 128 正好各 16 KiB，部分和另外放在寄存器里。全局输入和输出形状都没变。

<form class="rag-reel" id="pad-cost" tabindex="-1" aria-labelledby="pad-cost-title">
<div class="rag-toolbar">
<strong id="pad-cost-title">多用 512 字节，少住一整块？</strong>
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
<figure class="diagram" id="pad-cost-full" title="多用 512 字节，少住一整块？"><img src="assets/diagrams/pad-cost.svg" width="480" height="432" alt="每条长框可放 64 KiB。蓝绿色是 X，紫色是 W，橙色是 X 每行留出的一个空字。看第二块的右端会不会越线。" /></figure>
<p><strong>每个 SM 只有一排预算</strong>每条长框可放 64 KiB。蓝绿色是 X，紫色是 W，橙色是 X 每行留出的一个空字。看第二块的右端会不会越线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pad-cost-1" title="1 / 4　一块要 32 KiB"><img src="assets/diagrams/pad-cost-1.svg" width="480" height="432" alt="一块输入占 16 KiB，另一块权重也占 16 KiB。用掉一半，旁边还空着一半。" /></figure>
<p><strong>一块要 32 KiB</strong>一块输入占 16 KiB，另一块权重也占 16 KiB。用掉一半，旁边还空着一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pad-cost-2" title="2 / 4　两块刚好挤满"><img src="assets/diagrams/pad-cost-2.svg" width="480" height="432" alt="原来每个 SM 能同时放两块。两台 SM 合起来的四个位置，刚好安置原来四块输出。" /></figure>
<p><strong>两块刚好挤满</strong>原来每个 SM 能同时放两块。两台 SM 合起来的四个位置，刚好安置原来四块输出。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pad-cost-3" title="3 / 4　每行多留 4 字节"><img src="assets/diagrams/pad-cost-3.svg" width="480" height="432" alt="128 行一共多用 512 字节。一块需要 33,280 字节，两块要 66,560 字节，比上限多 1,024 字节。第二块进不去。" /></figure>
<p><strong>每行多留 4 字节</strong>128 行一共多用 512 字节。一块需要 33,280 字节，两块要 66,560 字节，比上限多 1,024 字节。第二块进不去。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pad-cost-4" title="4 / 4　原来四块也要排两轮"><img src="assets/diagrams/pad-cost-4.svg" width="480" height="432" alt="两个 SM 现在合计只能同时安置两块。列访问不再挤一个 bank，却可能多一个尾部等待。究竟哪版快，还得测。" /></figure>
<p><strong>原来四块也要排两轮</strong>两个 SM 现在合计只能同时安置两块。列访问不再挤一个 bank，却可能多一个尾部等待。究竟哪版快，还得测。</p>
</div>
</div>
</form>

这里故意让原方案正好卡在上限。**不能拿一种局部收益直接宣判整段程序更快**。真实的驻留量还受寄存器分配粒度、活动 warp 上限、每块限制和其他暂存区影响。单独一块都装不下时，问题是这个配置不能启动，不是排到下一轮就可以。

那能不能把每次搬进来的特征数从 32 减到 16？能省共享空间，但要分更多阶段、增加交接和同步；实际访问 bank 的方式也要重算。库会按形状和设备挑实现，有时还会用实测搜索。课堂 [62:32–69:20，边缘、填充与尾波](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p43)；资料[占用率为什么不能直接当速度](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=warp-budget)。

<details>
<summary>词表也能随便补位置吗？这和 shared 加一列一样吗？</summary>

给共享区补列，只改内部行距。在 [65:11–66:16 的 nanoGPT 例子](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p45)里，50,257 补到 50,304，是让底层矩阵多出 47 个位置，可能换到另一种内核。若真把多出的 logit 都交给 softmax，哪怕设成 0，每个也会给分母多加 1。应只在原类别上归一化和采样，或明确排除多余位置。比较时还得算上裁切、转换和多占的空间。

有边界的 warp 里，一部分线程有活，另一部分没有。如果同组的线程选择不同路径，就可能分路执行。编译器有时改用谓词，所有线程也可能恰好选同一路。不要为了消灭 `if` 就删除保护无效地址的判断。对照[32:57–34:53 的时间图](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p23)。

</details>

## 8. 分数刚算好，值得送出去再取回来吗？

假设下一步要把每个分数减 10，再把负数改成零，即 ReLU。左上角四格是 9、8、10、11，最后只剩一格非零。先假定 C 已经写好了，**只比后面两个逐元素操作**。若中间那张表没人要，能少搬多少？

<form class="rag-reel" id="fuse-pass" tabindex="-1" aria-labelledby="fuse-pass-title">
<div class="rag-toolbar">
<strong id="fuse-pass-title">只要阈值后的结果，谁还要中间表？</strong>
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
<figure class="diagram" id="fuse-pass-full" title="只要阈值后的结果，谁还要中间表？"><img src="assets/diagrams/fuse-pass.svg" width="480" height="432" alt="每个方框是一小片四个 FP32 数，共 16 字节。两次分开做，中间表要先出去再回来；合在一起，原分数进、结果出。" /></figure>
<p><strong>看过边界的四个方向</strong>每个方框是一小片四个 FP32 数，共 16 字节。两次分开做，中间表要先出去再回来；合在一起，原分数进、结果出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fuse-pass-1" title="1 / 4　先从远处取 C"><img src="assets/diagrams/fuse-pass-1.svg" width="480" height="432" alt="读回 9、8、10、11，减 10 后是负 1、负 2、0、1。现在它们还在运算旁边。" /></figure>
<p><strong>先从远处取 C</strong>读回 9、8、10、11，减 10 后是负 1、负 2、0、1。现在它们还在运算旁边。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fuse-pass-2" title="2 / 4　单独结束第一道工序"><img src="assets/diagrams/fuse-pass-2.svg" width="480" height="432" alt="把这四个差值写到全局中间表。到这里已经读了 16 字节、写了 16 字节，最终输出还没产生。" /></figure>
<p><strong>单独结束第一道工序</strong>把这四个差值写到全局中间表。到这里已经读了 16 字节、写了 16 字节，最终输出还没产生。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fuse-pass-3" title="3 / 4　第二个核重新取差值"><img src="assets/diagrams/fuse-pass-3.svg" width="480" height="432" alt="再读 16 字节，负数归零，写出 0、0、0、1。四次过界一共 64 字节。" /></figure>
<p><strong>第二个核重新取差值</strong>再读 16 字节，负数归零，写出 0、0、0、1。四次过界一共 64 字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fuse-pass-4" title="4 / 4　让差值直接留在手边"><img src="assets/diagrams/fuse-pass-4.svg" width="480" height="432" alt="改成一次读 C，就地减 10 并取最大值，直接写结果。两次过界共 32 字节，答案不变。" /></figure>
<p><strong>让差值直接留在手边</strong>改成一次读 C，就地减 10 并取最大值，直接写结果。两次过界共 32 字节，答案不变。</p>
</div>
</div>
</form>

这是**融合**。每个元素的逻辑全局读写由 16 字节减为 8 字节。整张 256 × 256 的表，分别是 1 MiB 和 512 KiB。不会据此承诺时间减半：中间值可能命中 L2，省的也可能主要是一次启动；把太多工作塞进一个核，还会挤占寄存器。若另一路确实需要那张差值表，就不能假装它不存在。

训练时再问一遍：**现在不需要这张表，反向会不会需要？** 假设反向要判断刚才哪些差值为正。可以保存结果，可以只保存一个掩码；若 C 本来就得保留，也可以等反向再比较一次。这个选择叫重算。它省不省，要把重做的代价和为此必须保留、读回的输入一并算进去。

<form class="rag-reel" id="remake" tabindex="-1" aria-labelledby="remake-title">
<div class="rag-toolbar">
<strong id="remake-title">反向等的是一份表，还是重新做一次？</strong>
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
<figure class="diagram" id="remake-full" title="反向等的是一份表，还是重新做一次？"><img src="assets/diagrams/remake.svg" width="480" height="432" alt="假设扣除额外输入后，净省 20 MB 搬运。下面的时间是假想的大批量边际算例，横轴相同；不把四个数夸成 20 MB。" /></figure>
<p><strong>只比较会变化的那部分</strong>假设扣除额外输入后，净省 20 MB 搬运。下面的时间是假想的大批量边际算例，横轴相同；不把四个数夸成 20 MB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remake-1" title="1 / 4　保存时要付两趟运费"><img src="assets/diagrams/remake-1.svg" width="480" height="432" alt="写出和读回各 10 MB，带宽按每秒 1 TB。两笔不重叠，合计要 20 微秒。" /></figure>
<p><strong>保存时要付两趟运费</strong>写出和读回各 10 MB，带宽按每秒 1 TB。两笔不重叠，合计要 20 微秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remake-2" title="2 / 4　重做半个 GFLOP"><img src="assets/diagrams/remake-2.svg" width="480" height="432" alt="可用算力每秒 50 TFLOP，重做只需 10 微秒。两笔传输不再需要，这一部分少花 10 微秒。" /></figure>
<p><strong>重做半个 GFLOP</strong>可用算力每秒 50 TFLOP，重做只需 10 微秒。两笔传输不再需要，这一部分少花 10 微秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remake-3" title="3 / 4　若要重做两个 GFLOP"><img src="assets/diagrams/remake-3.svg" width="480" height="432" alt="算术条长到 40 微秒。即使 20 微秒的运输全省下来，这次也要多花 20 微秒。" /></figure>
<p><strong>若要重做两个 GFLOP</strong>算术条长到 40 微秒。即使 20 微秒的运输全省下来，这次也要多花 20 微秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remake-4" title="4 / 4　若原来能把运输藏起来"><img src="assets/diagrams/remake-4.svg" width="480" height="432" alt="另一段独立工作持续 30 微秒。原先的 20 微秒可以与它重叠；若重算必须在其后做，10 微秒现在反倒加到了终点上。" /></figure>
<p><strong>若原来能把运输藏起来</strong>另一段独立工作持续 30 微秒。原先的 20 微秒可以与它重叠；若重算必须在其后做，10 微秒现在反倒加到了终点上。</p>
</div>
</div>
</form>

<details>
<summary>重算的临界点是什么？节省容量是否也算收益？</summary>

只看不可重叠的增量，新增算术 $\Delta F$，净省传输 $\Delta Q$，用有效吞吐而非随手拿到的峰值，忽略额外启动：

$$
\Delta t\approx\frac{\Delta F}{C_{\rm eff}}-\frac{\Delta Q}{\beta_{\rm eff}}.
$$

算例的临界点是 1 GFLOP。若复制本来就能藏在别的计算后面，不能把所有的传输时间从总时间里减掉，要重画依赖路径。即使变慢，少存激活也可能使原本放不下的批次装得下。随机算子还要保证能恢复必要状态；重新抽一张掩码可能已经换了计算。

</details>

课堂 [47:43–50:13，五个逐元素操作](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p32)和 [50:13–52:52，八笔交接怎样改成五笔](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p35)。[第 6 讲的 FlashAttention 精读](#/c/stanford-cs336-2026/lec/lec06?v=materials)把融合、分块和反向重算放在同一个算法里检验。

## 9. 输入砍掉一半位数，为什么总量只少一成？

这次**只数一次放下 X、W、C 的逻辑载荷**。把两份输入从 FP32 换成 BF16，累加仍用 FP32，结果也存 FP32。按你的直觉，少掉的那一半在哪里？

<form class="rag-reel" id="pack-bits" tabindex="-1" aria-labelledby="pack-bits-title">
<div class="rag-toolbar">
<strong id="pack-bits-title">谁还在用四字节？</strong>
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
<figure class="diagram" id="pack-bits-full" title="谁还在用四字节？"><img src="assets/diagrams/pack-bits.svg" width="480" height="432" alt="X 和 W 各有 8,192 个数，C 却有 65,536 个数。长条按实际字节比例画，短的是两份输入，最长的是输出。" /></figure>
<p><strong>先看三张表各有多大</strong>X 和 W 各有 8,192 个数，C 却有 65,536 个数。长条按实际字节比例画，短的是两份输入，最长的是输出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pack-bits-1" title="1 / 4　全部用 FP32"><img src="assets/diagrams/pack-bits-1.svg" width="480" height="432" alt="输入各 32 KiB，输出 256 KiB，总量 320 KiB。即使结果很小，每个位置也照样占四字节。" /></figure>
<p><strong>全部用 FP32</strong>输入各 32 KiB，输出 256 KiB，总量 320 KiB。即使结果很小，每个位置也照样占四字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pack-bits-2" title="2 / 4　只缩短两份输入"><img src="assets/diagrams/pack-bits-2.svg" width="480" height="432" alt="X 和 W 变为各 16 KiB。C 仍是 256 KiB，合起来 288 KiB。只省 32 KiB，也就是一成。" /></figure>
<p><strong>只缩短两份输入</strong>X 和 W 变为各 16 KiB。C 仍是 256 KiB，合起来 288 KiB。只省 32 KiB，也就是一成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pack-bits-3" title="3 / 4　连输出也改成 BF16"><img src="assets/diagrams/pack-bits-3.svg" width="480" height="432" alt="写回的 C 现在占 128 KiB，总量才到 160 KiB。写出格式变短，不要求部分和也用同样的精度。" /></figure>
<p><strong>连输出也改成 BF16</strong>写回的 C 现在占 128 KiB，总量才到 160 KiB。写出格式变短，不要求部分和也用同样的精度。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pack-bits-4" title="4 / 4　另存一份高精度权重呢？"><img src="assets/diagrams/pack-bits-4.svg" width="480" height="432" alt="在上一步之外再留一份 FP32 的 W，占 32 KiB。总量回到 192 KiB，仍未计算优化器、梯度或格式转换的临时区。" /></figure>
<p><strong>另存一份高精度权重呢？</strong>在上一步之外再留一份 FP32 的 W，占 32 KiB。总量回到 192 KiB，仍未计算优化器、梯度或格式转换的临时区。</p>
</div>
</div>
</form>

哪种精度能承受，和数据经过哪里有关。矩阵乘的输入可以短一些，累加却要把许多小数加进已有的和里，过早舍入可能吞掉贡献。指数、归一化、梯度和主权重副本又有自己的要求。**容量、跨层字节、计算峰值、数值误差要分别记**，不能用一个“位宽减半”回答四个问题。

位数继续降，还要给一组数据配一把尺子，叫**缩放因子**。按行每 32 个数用同一把尺子，按列分组时，同一个数的邻居已经换了。直接把旧载荷转个方向，未必是按新方向量化的结果。再缩到四位，16 个数共享 E4M3 的说法指向一维 NVFP4，而非课件写的 MXFP4。看[两种方向的量化](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=scale-axis)和[四位格式的两级刻度](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=four-bit)。

<details>
<summary>把带宽和精度混起来，最容易算反哪个比值？</summary>

若完整读写一次 FP32 的 ReLU 输出，每个元素读 4 字节、写 4 字节，按一次比较计，得到 8 字节/操作。它的倒数 1/8 操作/字节才是这里的强度。FP16 对应 4 字节/操作和 1/4 操作/字节。按条件原地写负数是另一份账，不能仍固定算一次完整写入。普通比较也不享受矩阵乘加峰值。见[36:11–36:16 的当堂纠正](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p25)。

</details>

## 10. 换成 TPU，这批数还得走哪些路？

把 CUDA 名字都盖住。要做的仍是读 X 和 W、算局部乘积、把部分和合起来、做阈值处理、再交结果。哪一步能靠矩阵乘法器完成，哪一步要交给别的部件？

<form class="rag-reel" id="chip-path" tabindex="-1" aria-labelledby="chip-path-title">
<div class="rag-toolbar">
<strong id="chip-path-title">左上角的 9 在哪一步变成 0？</strong>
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
<figure class="diagram" id="chip-path-full" title="左上角的 9 在哪一步变成 0？"><img src="assets/diagrams/chip-path.svg" width="480" height="432" alt="以现代 TPU 的一种分工作示意。上沿是大容量 HBM，中间是片上向量存储 VMEM，下面分矩阵单元和向量单元。省略寄存器和传输重叠。" /></figure>
<p><strong>这次追数据，不数线程</strong>以现代 TPU 的一种分工作示意。上沿是大容量 HBM，中间是片上向量存储 VMEM，下面分矩阵单元和向量单元。省略寄存器和传输重叠。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chip-path-1" title="1 / 4　把需要的输入送进来"><img src="assets/diagrams/chip-path-1.svg" width="480" height="432" alt="从 HBM 分批拿到 X 和 W 的片段。把将要参与运算的数据放近一些，和 GPU 上追求复用的理由一样。" /></figure>
<p><strong>把需要的输入送进来</strong>从 HBM 分批拿到 X 和 W 的片段。把将要参与运算的数据放近一些，和 GPU 上追求复用的理由一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chip-path-2" title="2 / 4　矩阵单元做乘加"><img src="assets/diagrams/chip-path-2.svg" width="480" height="432" alt="MXU 用这些数形成左上角的分数 9。一次取来的输入可以参与多个输出，不是每做一次乘法都去 HBM 走一趟。" /></figure>
<p><strong>矩阵单元做乘加</strong>MXU 用这些数形成左上角的分数 9。一次取来的输入可以参与多个输出，不是每做一次乘法都去 HBM 走一趟。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chip-path-3" title="3 / 4　向量单元管逐元素处理"><img src="assets/diagrams/chip-path-3.svg" width="480" height="432" alt="把 9 减 10 得负 1，再截成 0。这两步不是矩阵乘。示意中让它们在近处完成，不把中间表送回 HBM。" /></figure>
<p><strong>向量单元管逐元素处理</strong>把 9 减 10 得负 1，再截成 0。这两步不是矩阵乘。示意中让它们在近处完成，不把中间表送回 HBM。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="chip-path-4" title="4 / 4　交回最终分数"><img src="assets/diagrams/chip-path-4.svg" width="480" height="432" alt="把这次要保留的结果 0 写出。整条路省掉了 C 的中途落地；实际能否这样安排还取决于编译、形状和工作区容量。" /></figure>
<p><strong>交回最终分数</strong>把这次要保留的结果 0 写出。整条路省掉了 C 的中途落地；实际能否这样安排还取决于编译、形状和工作区容量。</p>
</div>
</div>
</form>

TPU 上叫 TensorCore 的是较大一级的处理器，里面有矩阵单元 MXU、向量单元和标量控制。NVIDIA 说 Tensor Core，指的是专做矩阵运算的单元。课堂把“少而大的矩阵单元”和“多而小的矩阵单元”放在一起比，是在解释为什么偏爱的形状不同。不能把 warp 等于 32、每块的同步规则、芯片互连方式或一次实验停在批大小 64 的经历整套搬过去。

课堂 [17:18–22:41，同名的两个层级](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p14)。沿着[二维阵列的四拍](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=pulse-array)，还可以在另一种机器上重算前面出现过的 4 和 5。

## 11. 如果低谷真在眼前，先做哪组对照？

先固定输入值、答案、数据类型、后端和设备，记录矩阵形状、实际行距和所选内核。用预热和正确同步的计时比较重复运行，再看相关计数。别拿单次异步提交的用时当执行时间。下面每行只改变一个解释，其他能固定的条件尽量固定。

| 看到什么 | 先动什么 | 哪条证据能推翻猜想 |
| --- | --- | --- |
| 读同一片 X 特别慢 | 保持计算不变，重排同一指令的地址 | 已经只碰必要的段，瓶颈可能在片上或依赖上 |
| 改为共享区后仍慢 | 保持全局布局，调整片上行距 | 冲突少了，驻留量却也掉了，不能只看冲突数 |
| 256 列变 257 列掉速 | 分别核对每块覆盖范围、同时可驻留块数 | 库换了内核，原先固定 128 的推断就不能直接沿用 |
| 精度减半没快多少 | 分开统计输入、输出、转换和主副本 | 耗时主要在输出或其他操作，不在短了的输入上 |

<details>
<summary>自测 1：只加一列，仍有四个位置。若新内核每块只算 64 列，还是六块吗？</summary>

不是。行方向仍两排，列方向需要五组，共 10 块。若每个位置仍一次接一块、耗时相近，要三轮。小块或许能多驻留、单块也可能更快，不能只数轮数就判输赢。

</details>

<details>
<summary>自测 2：让一条线程顺序读完自己的一行，为什么可能用不满带宽？</summary>

要看同一指令上它的邻居在读什么。若别人也各包一行，第一拍就会拿 32 个相隔 128 字节的字。下一拍可能命中已有缓存，但第一拍的段利用率仍低。回看[四种取法](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=lane-read)。

</details>

<details>
<summary>自测 3：同一 warp 的人都读 X 的同一个数，一定有 32 路冲突吗？</summary>

先问在哪一层。全局内存看覆盖了几个段；共享存储里若是同一个 32 位字的读，可广播。要 32 路冲突，得是同一 bank 的 32 个不同字。回看[第 4 步](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=bank-route)。

</details>

<details>
<summary>自测 4：要是刚才的 120 块里每块都很小，课堂那段尾波还一定存在吗？</summary>

如果每个 SM 能同时放两个，108 个 SM 的 216 个位置足以容纳它们。还得看每组实际执行时间和资源竞争。能一起驻留不等于能同一拍执行完。

</details>

<details>
<summary>自测 5：跨块的归一化，能跟矩阵乘的部分和一样直接相加吗？</summary>

不能。每块单独把权重归一到总和 1，三块合起来就是 3。必须共享分母的口径，还要在使用稳定指数时对齐最大值。见[第 6 讲课程资料](#/c/stanford-cs336-2026/lec/lec06?v=materials)。

</details>

## 带着问题回到课堂

每段按英文字幕起点截到秒，点问题跳到附近的讲义页或问答。预览时间只表示看到该页的一次抽样。片头 00:00–00:05、片尾 78:34–78:39 不含字幕；课内超过两秒的空隙和不可辨词的精确时段见译稿末表。

| 讲述时间 | 课堂问题 |
| --- | --- |
| 00:05–04:15 | [从方阵吞吐谜题到课外练习](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p02) |
| 04:15–07:31 | [提频为什么让位给并行？](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p06) |
| 07:31–13:27 | [CPU、SM、片上存储与延迟](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p09) |
| 13:27–17:18 | [线程如何结组，谁能交换数据？](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p11) |
| 17:18–22:41 | [GPU 与 TPU 的同名部件](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p13) |
| 22:41–30:09 | [从着色器到专用矩阵单元，硬件问答](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p17) |
| 30:09–32:57 | [两种屋顶和六个选择](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p21) |
| 32:57–34:53 | [分支下谁在等待？](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p23) |
| 34:53–37:51 | [ReLU 的单位纠正与混合精度](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p25) |
| 37:51–42:47 | [MXFP8 的刻度和转置](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p27) |
| 42:47–47:43 | [首尾层、四位格式、缩放与稀疏问答](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p29) |
| 47:43–50:13 | [工厂比喻与算子融合](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p31) |
| 50:13–52:52 | [反向的激活从哪里拿？](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p35) |
| 52:52–57:51 | [成段读取、T 形追问和矩阵行列](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p37) |
| 57:51–62:32 | [分块、局部复用和跨卡类比](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p40) |
| 62:32–66:16 | [边界块、行距、词表与自动选核](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p43) |
| 66:16–69:20 | [颜色分层与尾波](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p47) |
| 69:20–71:52 | [SRAM、整除与晶圆级硬件问答](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p49) |
| 71:52–77:16 | [把前面的办法用到注意力上](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p50) |
| 77:16–78:34 | [别只记住 32 的倍数，结课与掌声](#/c/stanford-cs336-2026/lec/lec05?v=draft&section=p55) |

## 来源与延伸阅读

- Tatsunori Hashimoto，Stanford CS336 Spring 2026，[课程第 5 讲](https://cs336.stanford.edu/)，[固定课件](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_05.pdf)第 8–19、20–29、30–49、50–55 页。讲者当场修正和型号分歧见[逐段中文译稿](#/c/stanford-cs336-2026/lec/lec05?v=draft)。
- 编者补充：[本讲资料页](#/c/stanford-cs336-2026/lec/lec05?v=materials)逐节核对 NVIDIA CUDA 13.5 的编程模型与最佳实践、矩阵乘法指南、低精度格式资料，以及 Google 的 TPU 架构文档与第一代 TPU 论文；不是把这些版本指定成课堂软件环境。
- 前置：[第 2 讲的参数和训练资源](#/c/stanford-cs336-2026/lec/lec02?v=notes)、[计量与计时约定](#/c/stanford-cs336-2026/lec/bridge08?v=notes)。进阶：[第 6 讲的核与多级分块](#/c/stanford-cs336-2026/lec/lec06?v=notes)、[系统作业指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。这里不以算例代替作业或设备实测。
