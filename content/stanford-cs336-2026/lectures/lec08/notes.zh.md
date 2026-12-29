---
source: Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · Lecture 8: Parallelism
video: Stanford Online · 6-cXp-aOmdg · 80:10
license: 训练任务、算例与分步图为编者自拟。课堂、论文和图表的权利归原作者。
status: 以固定模型和批量比较几种拆法。容量与时长都是条件算例，不是实测；讲述位置据英文字幕。
---

# 并行训练：第 26 GB 是什么时候挤进来的？

**每张卡有 25 GB 可用，平分后的训练状态每张才 16 GB。为什么一打开「提前取下一层」，反而装不下了？**

你要训练一个有 80 亿个参数的模型。先给你 8 张卡，每卡的可用额度就这么多。模型必须完整跑完，每次更新仍要用 64 条序列，每条 2,048 个位置。有人提议把东西平均分，有人提议让每张卡只算一段。先别投票，看看第一种方案究竟在哪个时刻出了问题。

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

<form class="rag-reel" id="window" tabindex="-1" aria-labelledby="window-title">
<div class="rag-toolbar">
<strong id="window-title">把八张卡中的一张停在前向中间</strong>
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
<figure class="diagram" id="window-full" title="同一张卡的五种占用状态"><img src="assets/fsdp-parameter-window.svg" width="472" height="416" alt="同一张卡先后算得 16、24、25、26 GB。预取时越过 25 GB；改为先释放再取回到 25 GB。" /></figure>
<p><strong>先猜哪一行越线</strong>蓝色是一直保留的状态片，灰色是激活和工作区，绿色、紫色分别是当前和下一单元的完整权重。虚线是 25 GB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="window-1" title="1 / 5　平摊以后"><img src="assets/diagrams/window-1.svg" width="472" height="416" alt="蓝色状态片占 16 GB，距 25 GB 额度还差 9 GB。" /></figure>
<p><strong>只数模型状态，确实只有 16 GB</strong>80 亿个参数，每个位置需要 16 字节训练状态。128 GB 分给 8 张卡，每张 16 GB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="window-2" title="2 / 5　回到运行现场"><img src="assets/diagrams/window-2.svg" width="472" height="416" alt="蓝色 16 GB 之后加灰色激活 6 GB 和工作区 2 GB，合计 24 GB。" /></figure>
<p><strong>眼下只剩 1 GB</strong>在我们截取的这个窗口，还有 6 GB 要留给反向的激活、2 GB 工作区。先别把余量许给两个人。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="window-3" title="3 / 5　拼齐正在算的单元"><img src="assets/diagrams/window-3.svg" width="472" height="416" alt="在 24 GB 后追加绿色 1 GB 当前参数，合计 25 GB，触及上限。" /></figure>
<p><strong>刚好碰到上限</strong>这一单元有 5 亿个参数，计算权重每个 2 字节。完整缓冲另占 1 GB；原来那一片还在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="window-4" title="4 / 5　预取下一单元"><img src="assets/diagrams/window-4.svg" width="472" height="416" alt="保留绿色缓冲，紫色 1 GB 加到右端超过 25 GB 线，合计 26 GB。" /></figure>
<p><strong>第 26 GB 出现了</strong>下一单元也有 5 亿个参数。想让它提前到，得在当前单元还没退场时给它腾位置。紫块越线整整 1 GB。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="window-5" title="5 / 5　改成用完再取"><img src="assets/diagrams/window-5.svg" width="472" height="416" alt="绿色完整缓冲退出，下一单元的紫块占同一格，合计又是 25 GB。蓝色分片始终保留。" /></figure>
<p><strong>省下 1 GB，也失去一段重叠</strong>假如先让当前单元所有读者用完，再把它的整块缓冲释放或复用，下一单元单独进来，只占到 25 GB。下一步能马上算吗？</p>
</div>
</div>
</form>

这张图只证明一件事：**能不能装下，要看同一时刻还活着哪些东西。** 最后一步也只是不再超出这个窗口的纸面额度，没给碎片、其他临时量和反向峰值留任何余地。

## 1. 我只保管八分之一，为什么一整层还得我算？

把不同的句子分给不同卡，让每张卡都从头到尾读自己的句子，这叫**数据并行**（DP）。卡上的工作进程在通信组内有个编号，叫 **rank**。下文按一张卡一个进程来画。普通 DP 的每个人都要走完整模型，最省事的做法是每人把全套状态存一份。可单份已经 128 GB，多加七张卡只会多出七份。

换个约定。每人负责保管一片，也只负责更新那一片；到了要算某一层的时候，大家相互借齐那层其余部分。**保管谁的参数**和**替哪些样本算这一层**是两件事。这里用的是全分片数据并行（FSDP）的一种排法：

- 前向前，把当前单元的权重片收齐，叫 **all-gather**，下文简写 AG。完成计算后还掉完整缓冲，不删长期的本地片。
- 反向时再收齐权重，读出保存的激活或重算它，求出本地样本对所有相关参数的贡献。
- 对齐同一个参数，把各人的贡献合并，再把不同区段分给负责更新的人，叫 **reduce-scatter**，简写 RS。通信与相关计算用完临时量后才可释放。

普通 DP 分的是样本。ZeRO 第一步再分优化器状态，第二步让梯度边产生边归约，第三步连参数也不必长期复制。这里借用了第三步的思路，**并没有把第 0 层指定给 0 号卡、第 1 层指定给 1 号卡。** 那是稍后才讨论的流水线。

[课堂 20:26–22:44 · 两行执行图](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p25) · [26:13–27:55 · 为什么每张卡都算完整模型](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fsdp-qa) · [资料 · 逐片看参数怎样取回和放掉](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=gather)

<details><summary>为什么是 16 字节？为什么课堂容量表却用 12？怎样才不重复计算存储？</summary>

本例用计算权重 2、梯度 2、主权重 4、两个矩各 4 字节的混合精度 Adam。按十进制，1 GB 是十亿字节。第 28 页换了假设，两个矩改为各 2 字节，所以是 12；它给出的八卡 53.33B 只数三类模型状态，没扣当前单元等。看[译稿 27:55–28:54](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p28)和[资料 · 一格参数到底有几笔账](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=ledger)。

图中假设梯度槽已分配，完整权重缓冲与常驻片不共享存储，比较的几个瞬间中其他占用固定。令 $u$ 表示时刻，只计仍需存在的不同底层存储：

$$
\begin{aligned}
M(u)={}& M_{\rm shards}(u)+M_{\rm active}(u)\\
 &+M_{\rm saved}(u)+M_{\rm work}(u),\\
M_{\rm peak}={}&\max_u M(u).
\end{aligned}
$$

四项分别是长期状态片、完整单元和通信中的临时量、留下的激活、其余工作区。不能把互为视图的张量加两次，也不能把不同时间的四个最大值相加就当实测峰值。反向早期，激活还没放完，梯度临时量已开始出现，总峰值未必在前向。分配器保留不等于仍活跃，实际可满足的分配还受碎片影响。见[课堂 44:56–46:45](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p44)。

能把单元变小吗？本例若将两份同时存在的完整权重各缩至 0.5 GB，合计又是 25 GB。但更多单元意味着更多启动、更短的计算段，且不一定每一层都能如此切。还可以换成前后向之间保留某些权重，少取一次，却会延长驻留。具体要看框架的重新分片策略与共享参数用法，不是所有 FSDP 都固定两次 AG 加一次 RS。

</details>

## 2. 只差 1 GB，为什么不干脆关掉预取？

因为别人把权重送来需要时间。下一单元要等两个条件：**前一单元的输出到了，自己的权重也到了**。只满足一个，计算就不能开始。先猜：收集要 3 毫秒，正在算的单元能独立算 5 毫秒。提前取省几毫秒？如果这一单元只算 1 毫秒呢？

<form class="rag-reel" id="overlap" tabindex="-1" aria-labelledby="overlap-title">
<div class="rag-toolbar">
<strong id="overlap-title">同一笔 3 毫秒的通信，可见的等待有多长？</strong>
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
<figure class="diagram" id="overlap-full" title="同一时间轴上的两种安排"><img src="assets/diagrams/overlap.svg" width="472" height="416" alt="横轴每格 1 毫秒，串行 5 加 3 到 8，重叠取较晚者到 5。" /></figure>
<p><strong>看下一单元的起跑线</strong>按同一刻度，纵向比较。先算 5 毫秒再取，要到第 8 毫秒；能同时做，就能在第 5 毫秒接上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="overlap-1" title="1 / 4　先算再取"><img src="assets/diagrams/overlap-1.svg" width="472" height="416" alt="计算占 0 到 5，收集占 5 到 8，输入就绪后有 3 毫秒等待。" /></figure>
<p><strong>这一回要等满 3 毫秒</strong>先从 0 算到 5。没有多余缓冲，当前单元放掉后才开始收下一份。第 8 毫秒才齐。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="overlap-2" title="2 / 4　允许预取"><img src="assets/diagrams/overlap-2.svg" width="472" height="416" alt="通信移到 0 到 3，当前计算仍从 0 到 5，下一单元最早从 5 开始。" /></figure>
<p><strong>权重先到，还要等输入</strong>现在假定多出了完整缓冲。第 0 毫秒就开始收，第 3 毫秒收到。此时当前计算还有 2 毫秒，不能早开工。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="overlap-3" title="3 / 4　让本地工作变少"><img src="assets/diagrams/overlap-3.svg" width="472" height="416" alt="计算缩到 1 毫秒，收集仍从 0 到 3，等权重的窗口是 1 到 3。" /></figure>
<p><strong>输入先到，改成等权重</strong>这次计算只做 1 毫秒，收集仍做 3 毫秒。输入到了，绿色条已结束，紫色条还剩两格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="overlap-4" title="4 / 4　回看被省掉的部分"><img src="assets/diagrams/overlap-4.svg" width="472" height="416" alt="短计算的串行终点 4 与重叠终点 3 相差 1，通信暴露 2 毫秒。" /></figure>
<p><strong>3 毫秒只遮住了 1 毫秒</strong>短计算若不预取，算完再收要到第 4 毫秒。现在第 3 毫秒能开工，只提前 1 毫秒，仍等了 2 毫秒。</p>
</div>
</div>
</form>

所以「把通信藏起来」不是让网络少送了一份数据。你用同时容纳两份权重的空间，买了一段提前量。若真的卡在 25 GB，图里的第二种排法还没资格参加速度比较。

<details><summary>把两条依赖写成一个式子，顺便找出乐观之处</summary>

设当前计算能独立进行 $c$ 毫秒，下一单元收集要 $a$ 毫秒，都从 0 启动。下一单元最早在 $\max(c,a)$ 开始，而不是 $c+a$。输入已经准备好以后还得等 $\max(0,a-c)$，相对串行节省 $\min(a,c)$。这是局部窗口，不是整个训练步。

首个单元可能无事可供覆盖；多个通信操作会排队，计算和通信也可能争用内存带宽或计算资源。异步接口只让提前发起成为可能。要查占用和时间线，见[性能分析方法](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

</details>

[课堂 22:44–24:57 · 对照计算流和通信流](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p26) · [资料 · 同样字节为什么不是同样时间](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=traffic)

## 3. 再给你一些卡，为什么有的卡没句子可读？

仍旧一次更新 64 条序列。我们决定每个数据副本一趟读 2 条，这一小份叫**微批次**。每个副本分几趟读完，最后才更新一次，叫梯度累积。现在只比较工作量，先假定各候选都另有办法装下模型。

<form class="rag-reel" id="budget" tabindex="-1" aria-labelledby="budget-title">
<div class="rag-toolbar">
<strong id="budget-title">64 条序列，够分给多少个副本？</strong>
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
<figure class="diagram" id="budget-full" title="把同一批数据折成几排"><img src="assets/diagrams/budget.svg" width="472" height="416" alt="32 个二序列微批次，四个副本各八趟，八个各四趟，十六个各两趟，三十二个各一趟。" /></figure>
<p><strong>总共只有 32 格</strong>每一小格就是一趟两条。每行是一个独立读数据的副本，不是单个矩阵分片。增加行数，行就得缩短。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="budget-1" title="1 / 4　四个副本"><img src="assets/diagrams/budget-1.svg" width="472" height="416" alt="四行八列共 32 格，每个数据副本分到 16 条序列。" /></figure>
<p><strong>每人要跑八趟</strong>每行八格，合计 4 乘 8 等于 32 格。每格两条，总共 64 条。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="budget-2" title="2 / 4　八个副本"><img src="assets/diagrams/budget-2.svg" width="472" height="416" alt="八行四列共 32 格，每行 4 个二序列微批次。" /></figure>
<p><strong>开头的八张卡，每人四趟</strong>同样 32 格，改成八行四列。一次更新前，每人读 8 条，共 16,384 个位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="budget-3" title="3 / 4　十六个副本"><img src="assets/diagrams/budget-3.svg" width="472" height="416" alt="十六行两列，每副本四条序列，每次更新前 8,192 个位置。" /></figure>
<p><strong>每人两趟，不是每趟减半</strong>仍然两条一起进矩阵乘。缩短的是一次更新之前能连着跑的趟数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="budget-4" title="4 / 4　三十二个副本"><img src="assets/diagrams/budget-4.svg" width="472" height="416" alt="三十二个副本各一格，虚线空位是分不到第 33 格的新副本。" /></figure>
<p><strong>维持一趟两条，已经分到底</strong>每行只剩一格。再添一个副本，就需要第 33 格；要么改微批次，要么改变批量或分工。</p>
</div>
</div>
</form>

这里用掉的资源叫 **batch 预算**。不是把 64 改成 128 就完事了。把更多样本塞进同一步，和用同样的样本多走几步，得到的模型未必一样。超过某个区域，继续加大 batch 的收益会递减。见[课堂 28:54–30:11](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=critical)。

<details><summary>用每次同步前的本地词元数，估算通信会不会先变成瓶颈</summary>

数据并行度记 $D$，每趟每副本有 $b$ 条，累积 $m$ 趟，每条长 $S$。无填充差异时，$B=Dbm$ 条序列、$BS$ 个位置。每个副本每次更新处理 $bmS$ 个位置。若只有一趟，固定全局 batch 增加 $D$，只能缩小 $b$ 或改别的条件。

单看一个有 $P$ 个参数的稠密线性层，普通 DP 每次只在累积末尾同步一次，记两次同步间每副本处理的位置数为 $T_r$。矩阵乘主项前向、求输入梯度、求权重梯度各约 $2T_rP$ 次浮点运算。线上梯度每元素 $q_g$ 字节，带宽模型按每个 rank **发送**算，有

$$
\begin{aligned}
F&\simeq6T_rP,\\
Q&\simeq2\frac{D-1}{D}q_gP,\\
F/Q&\simeq\frac{3T_rD}{q_g(D-1)}.
\end{aligned}
$$

参数数约掉了。取 $D=8$、$q_g=2$，四趟同步一次，$T_r=16{,}384$，约 28,087 FLOP/字节；若每趟都同步，分子只能放 4,096 个位置，约 7,022 FLOP/字节。比值高不等于已经跑得快；还要结合每秒能算多少、能传多少。全分片的参数可能每趟都要取，不能把这个普通 DP 的四倍摊薄照搬过去。

梯度是求和还是平均、变长样本怎样加权，回到[上一讲](#/c/stanford-cs336-2026/lec/lec07?v=notes)。通信分母看[资料的每卡发送量](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=wire)。

</details>

## 4. 同一批句子，改让四张卡接力呢？

把层按深度分成四段，一张卡只算自己的那段。这才是**流水线并行**（PP）。顺着句子走，段和段之间交的是上一段算出的特征，叫激活。反着走，交的是损失对这份特征的梯度。权重没有跟着句子旅行。

如果一个数据副本拿到八个微批次，第一段交出第一份，就可以动第二份。先猜最后一段第几拍接到第一份？第八份又在第几拍离开？

<form class="rag-reel" id="pipeline" tabindex="-1" aria-labelledby="pipeline-title">
<div class="rag-toolbar">
<strong id="pipeline-title">八份工作穿过四段，为什么用了十一拍？</strong>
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
<figure class="diagram" id="pipeline-full" title="四行沿对角线接力"><img src="assets/diagrams/pipeline.svg" width="472" height="416" alt="四段各做八份，非空带依次右移一格，第四段从第 4 拍做到第 11 拍。" /></figure>
<p><strong>先找同一个编号</strong>每行是一段，格中数字是微批次。第 1 份向右下走，后面七份依次跟上。空白是还不能算或已经算完的时段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pipeline-1" title="1 / 5　只递一份"><img src="assets/diagrams/pipeline-1.svg" width="472" height="416" alt="一份工作占四个对角格，四段各忙一拍，其余三拍空闲。" /></figure>
<p><strong>四张卡一次只忙一张</strong>整批不再拆时，四段依次处理一份工作。只看这四拍，每段只有一拍在做前向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pipeline-2" title="2 / 5　把第二份跟上"><img src="assets/diagrams/pipeline-2.svg" width="472" height="416" alt="第二拍，第一段做 2、第二段做 1，第三和第四段尚无输入。" /></figure>
<p><strong>第二拍已经有两张卡在忙</strong>改成八个微批次。第一份进入第二段，第一段同时处理第二份。编号说明算的是哪份数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pipeline-3" title="3 / 5　第四拍"><img src="assets/diagrams/pipeline-3.svg" width="472" height="416" alt="第四列自上而下是 4、3、2、1，流水线刚填满。" /></figure>
<p><strong>四段第一次全忙</strong>第四段终于见到第一份。第一段此刻在处理第四份。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pipeline-4" title="4 / 5　第八拍"><img src="assets/diagrams/pipeline-4.svg" width="472" height="416" alt="第八拍第一段已到 8，第四段才到 5，尚需三拍才能交完。" /></figure>
<p><strong>第一段把最后一份交出去了</strong>这一列的四个编号是 8、7、6、5。最后一份还有三段要走，第一段却没新输入了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="pipeline-5" title="5 / 5　第十一拍"><img src="assets/diagrams/pipeline-5.svg" width="472" height="416" alt="四段共经历十一拍。每行八个有色格、三个空格，利用率为 8/11。" /></figure>
<p><strong>每段忙八拍，空三拍</strong>空闲对有用是 3 除以 8。空闲占总时间却是 3 除以 11。把这两个数混起来，连利用率都会算错。</p>
</div>
</div>
</form>

等一条流水线填满、再等它排空，留下的空档叫**气泡**。这个例子里，空闲对有用是 37.5%，空闲占总时间约 27.3%，理想利用率约 72.7%。增加的是微批的**份数**，不是非得把每份做大。总量固定时切得过碎，单次矩阵乘又可能太小。

<details><summary>把反向算进去，再算一次边界要送多少数据</summary>

设 $p$ 个阶段等速，先完成所有前向再反向，忽略通信和更新，单段每份前、反向各需 $t_f,t_b$。前向有 $m$ 份工作和 $p-1$ 拍填充排空；反向倒着来一次。

$$
\begin{aligned}
T_{\rm step}&=(m+p-1)(t_f+t_b),\\
U&=m/(m+p-1),\\
T_{\rm idle}/T_{\rm work}&=(p-1)/m,\\
T_{\rm idle}/T_{\rm step}&=(p-1)/(m+p-1).
\end{aligned}
$$

只有一份时，四级理想利用率 25%；八份时升到 8/11。阶段不均衡、更新、通信和改排程都会改变实耗。

取这批句子的宽度 $h=4096$，每个数 $q=2$ 字节。一个未分片的逻辑边界，每微批前向传 $qbSh=2\times2\times2048\times4096$ 字节，即 32 MiB；反向同样精度再传 32 MiB，合计 64 MiB，八份合计 512 MiB。这里 1 MiB 是 $2^{20}$ 字节，别和开头的十进制 GB 混算。没有乘上阶段内部的层数。若 TP 组复制或拆分边界，要按真正发消息的 rank 重新数。

PP 只在边界点对点交接，适合尝试放在较慢链路上；不代表激活永远小于参数。超长序列、大微批都会让这笔账变重。

</details>

[课堂 31:49–34:13 · 空白格的分母](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p34) · [35:23–36:35 · 为什么边界通信可能便宜](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=pp-qa)

## 5. 前一段到底在等哪一个梯度？

把第 2 段里一个运算缩到只剩一次乘法：输入 2，权重 3，输出 6。现在从后一段传来一个 4，表示损失对输出的导数。你有两件事要算。**如果只能先交一件，应该交 12，还是交 8？**

<form class="rag-reel" id="chain" tabindex="-1" aria-labelledby="chain-title">
<div class="rag-toolbar">
<strong id="chain-title">能先放行上一段，再算自己的权重梯度吗？</strong>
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
<figure class="diagram" id="chain-full" title="一个上游梯度，两个目的地"><img src="assets/diagrams/chain.svg" width="472" height="416" alt="上游 4 乘权重 3 得输入梯度 12，乘输入 2 得权重梯度 8。前者向上一段，后者进更新。" /></figure>
<p><strong>一条支路通向别人，一条支路通向本地更新</strong>左支的 12 才是上一段要等的信号；右支的 8 给本段更新。先做左支，右支才有机会挪到空档。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chain-1" title="1 / 4　向前算完"><img src="assets/diagrams/chain-1.svg" width="472" height="416" alt="输入 2 和权重 3 连到输出 6，反向两处待填。" /></figure>
<p><strong>留好输入，暂时没有 4</strong>输入 2 乘权重 3 得到 6。输出已经向后送走。不能因为当前前向结束，就丢掉之后算权重梯度所需的输入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chain-2" title="2 / 4　上游梯度到了"><img src="assets/diagrams/chain-2.svg" width="472" height="416" alt="上游梯度 4 进入分叉，输入与权重仍在，两条支路均待算。" /></figure>
<p><strong>同一个 4 有两处用法</strong>4 不是输出值。它告诉这一段，输出变化一点会怎样影响损失。两条导数支路现在都有条件计算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chain-3" title="3 / 4　先做 B"><img src="assets/diagrams/chain-3.svg" width="472" height="416" alt="左支得到 12 并发给上一段，右支仍空，输入 2 继续保留。" /></figure>
<p><strong>交给上一段的是 12</strong>4 乘 3 得到输入梯度。把 12 送回去，上一段就不用继续等。本地还欠一次运算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="chain-4" title="4 / 4　空档里做 W"><img src="assets/diagrams/chain-4.svg" width="472" height="416" alt="右支补出 8，左支 12 已送出，权重梯度在更新前到齐。" /></figure>
<p><strong>交给更新的是 8</strong>4 乘 2 得到权重梯度，才能计入这次更新。若第三步就释放了输入，除非愿意重算，否则补不出来。</p>
</div>
</div>
</form>

这就是所谓零气泡调度里可以挪动的那部分。优先做 B，让前一段开始反向；W 在本地找空档。它不保证每条线都能填平，推迟 W 还可能延长输入的寿命。另一种做法是在一台设备上交错安排多段层，前向和反向穿插，代价可能是多过几次设备边界。

<details><summary>换成矩阵，两个方向还成立吗？</summary>

写 $Y=XW$，上游梯度是 $G$。交回上一段的是 $GW^{\mathsf T}$，本地参数需要的是 $X^{\mathsf T}G$。后一支需要的 $X,G$ 都不能早丢；它还必须赶在依赖它的归约、裁剪和更新之前完成。矩阵求导可回到[第 2 讲](#/c/stanford-cs336-2026/lec/lec02?v=notes)。

</details>

[课堂 36:35–39:28 · 交错与拆反向](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=zero-bubble)

## 6. 不按层接力，同一层让几张卡一起算呢？

还是这批句子，挑出其中一个词元，把它的 4,096 个特征缩成两个，写成 `[1, 2]`。先把两个输入分别投到两个中间位置，再投回两个输出。试试看，中间结果一定得拼成一整排才能往下走吗？

<form class="rag-reel" id="tensor" tabindex="-1" aria-labelledby="tensor-title">
<div class="rag-toolbar">
<strong id="tensor-title">为什么两个分支交回的是和，而不是拼接？</strong>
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
<figure class="diagram" id="tensor-full" title="上投影分列，下投影配行"><img src="assets/diagrams/tensor.svg" width="472" height="416" alt="同一输入经过两个局部分支，得到向量 [1,3] 与 [4,8]，逐坐标求和为 [5,11]。" /></figure>
<p><strong>盯着输出的第一个位置</strong>两卡各产出两个数。第一张交回 1 和 3，第二张交回 4 和 8。相同位置相加，两个输出是 5 和 11。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tensor-1" title="1 / 5　复制输入，拆开列"><img src="assets/diagrams/tensor-1.svg" width="472" height="416" alt="共同输入 [1,2] 向下分叉，对应两列 [1,0] 和 [0,1]。" /></figure>
<p><strong>两个分支都读得到 1 和 2</strong>把上投影的两列分别交给两卡。第一列只取第一个特征，第二列只取第二个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tensor-2" title="2 / 5　各算自己的中间值"><img src="assets/diagrams/tensor-2.svg" width="472" height="416" alt="左支得 1，右支得 2；两个绿色中间位置仍分别在本地。" /></figure>
<p><strong>一个得到 1，一个得到 2</strong>这里用最简单的 ReLU，负值变零，正值不变。单看各自的数就能做，无须先向邻居请示。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tensor-3" title="3 / 5　让每个数乘配对的一行"><img src="assets/diagrams/tensor-3.svg" width="472" height="416" alt="左支部分和 [1,3]，右支 [4,8]；没有把两个中间值先拼起来。" /></figure>
<p><strong>得到两份部分和</strong>左边用 1 乘 [1,3]，右边用 2 乘 [2,4]。注意两边都对两个最终位置有贡献。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tensor-4" title="4 / 5　合并输出"><img src="assets/diagrams/tensor-4.svg" width="472" height="416" alt="两条向下箭头将 [1,3] 与 [4,8] 合为 [5,11]。" /></figure>
<p><strong>同一格对齐再加</strong>第一格是 1 加 4，第二格是 3 加 8。若拼成四格，形状和数值都错了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="tensor-5" title="5 / 5　把导数送回入口"><img src="assets/diagrams/tensor-5.svg" width="472" height="416" alt="反向箭头从 [1,1] 分给两支，局部输入梯度 [4,0] 和 [0,6] 在共同入口相加。" /></figure>
<p><strong>反向要在另一端合并</strong>若损失就是两个输出的和，每支都读到上游 [1,1]。左支给输入 [4,0]，右支给 [0,6]，入口合成 [4,6]。</p>
</div>
</div>
</form>

这叫**张量并行**（TP）。上投影按输出列分，下投影就按同一维度的行分。省的是中间那次收集。前提是中间的非线性可以在各片上独立完成。如果换成「用所有中间坐标的平均值去中心化」，两边各自算自己的均值，会把 1 和 2 都变成 0，正确结果却是 −0.5 和 0.5。

<details><summary>把例子推广到实际形状，并核对每块 192 MiB 从何而来</summary>

令 $M=bS$ 为本次位置数，$h$ 为宽度，$f$ 为中间维，$T$ 为 TP 度。按右乘约定，$X$ 有 $M$ 行、$h$ 列。第 $r$ 张卡拿上投影的 $f/T$ 列和下投影配对的 $f/T$ 行：

$$
\begin{aligned}
A_r&:(h,f/T),\quad B_r:(f/T,h),\\
H_r&=\phi(XA_r),\quad H_r:(M,f/T),\\
Z_r&=H_r B_r,\quad Z=\sum_r Z_r.
\end{aligned}
$$

每个 $Z_r$ 都有 $M$ 行、$h$ 列。前向入口复制、出口求和，反向出口让各支得到同一份上游梯度、入口合并贡献。这里是同一个逻辑损失；若在每张卡又独立定义一份相同损失再求和，梯度会放大。注意力中可按头给 Q、K、V 投影分列，输出投影配行；小的归一化和路由器参数可能复制。

普通块若前向、反向各有两次激活大小的全归约，按均匀环形算法、每个 rank 的发送量计：

$$
Q_{\rm TP}=4\times2\frac{T-1}{T}\,qMh.
$$

取 $T=4$，本批一次微批的 $qMh$ 是 32 MiB。所以每次归约发送 48 MiB，四次合计 192 MiB。是**一个块、一次前后向、每个参与者只算发出**。不是全网收发总和，也不能拿它直接除以上一节的一个流水边界就比较整网。换成 SP 等布局，集合操作的组织会变。

</details>

TP 不用先灌满一条长流水线，但每个块都要等同伴，卡越多，局部矩阵越小。优先试在低延迟、高带宽的域内。规则网格擅长可预测的邻接交换，灵活交换网络更能适应路由的变化；硬件代际也会变。八路只是课堂那套机箱的经验界线。见[课堂 04:22–08:44 · 网络](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=topology)、[40:08–41:33 · 前后向](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p40)、[44:03–44:56 · 口径](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p43)。

## 7. 矩阵都切成四片了，为什么还有一整份激活？

先从两条序列中抽一条，单看一层、一个 rank。设有 32 个注意力头。把反向需要保存的东西分三堆：**普通 TP 没切掉的输入和归一化等**、**随矩阵分开的部分**、**随位置对增长的注意力中间量**。猜一下：只重算第三堆，和只拆掉第一堆里的重复，哪种在这里省得更多？

<form class="rag-reel" id="activation" tabindex="-1" aria-labelledby="activation-title">
<div class="rag-toolbar">
<strong id="activation-title">同一层的五种存法：哪一块还在？</strong>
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
<figure class="diagram" id="activation-full" title="五行用同一把尺"><img src="assets/diagrams/activation.svg" width="472" height="416" alt="同一条序列每层依次为不切 912、仅 TP 288、TP 加 SP 228、TP 加重算 128、三者合用 68 MiB。" /></figure>
<p><strong>不要只看最后一行</strong>灰色是 TP 留下的复制项，绿色跟矩阵分，紫色是注意力二次项。第三、四行都是从第二行单独改一个条件。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="activation-1" title="1 / 5　先把三堆全放下"><img src="assets/diagrams/activation-1.svg" width="472" height="416" alt="基线一行，灰色 80 MiB，绿色 192 MiB，紫色 640 MiB，共 912 MiB。" /></figure>
<p><strong>80 加 192 加 640</strong>长度 2,048，宽度 4,096。注意力那堆在这里比前两堆合起来还大。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="activation-2" title="2 / 5　只做四路 TP"><img src="assets/diagrams/activation-2.svg" width="472" height="416" alt="新增 TP 行，由 80、48、160 三段组成，共 288 MiB。" /></figure>
<p><strong>第一堆仍是 80</strong>第二、三堆各除以四，变成 48 和 160。第一堆没动，总数 288，比整条除以四多出 60。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="activation-3" title="3 / 5　沿位置分掉重复"><img src="assets/diagrams/activation-3.svg" width="472" height="416" alt="新增 TP 加 SP 行，由 20、48、160 组成，共 228 MiB。" /></figure>
<p><strong>80 变成 20</strong>序列并行只改第一堆，节省 60 MiB。现在三堆都已除以四，合计 228。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="activation-4" title="4 / 5　换一条路，只重算注意力"><img src="assets/diagrams/activation-4.svg" width="472" height="416" alt="新增 TP 加选择性重算行，灰色恢复为 80，绿色仍为 48，紫色消失，共 128 MiB。" /></figure>
<p><strong>从第二行出发，拿掉 160</strong>不加序列并行，改成不保留平方规模中间量。80 加 48 得 128。在这个例子里，这一招省得更多。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="activation-5" title="5 / 5　两招合用"><img src="assets/diagrams/activation-5.svg" width="472" height="416" alt="最后一行只有灰色 20 与绿色 48，共 68 MiB。对比最初 912，二次保存量已消除。" /></figure>
<p><strong>20 加 48，剩下 68</strong>两项改动作用在不同的块上。此时能说的只是这套保存策略的估计，不能说重算别的东西也无法再降。</p>
</div>
</div>
</form>

52 分钟附近，同学就问到了关键处：能不能连 MLP 也再算一回？可以，不过那是用额外的大矩阵乘去换保存量。图上消失的紫色指不必长期保存那一批中间结果，不是注意力从此没有计算开销。

<details><summary>复算五行：34、10、24、5 各乘什么？</summary>

取第 46–49 页特定 Transformer 的字节约定，并非所有现代架构通用。此处只算 **一条序列**，令 $b=1$，$a=32$ 个头，$T=4$。$Sbh=8{,}388{,}608$。按课件保存方案分成三项：

$$
\begin{aligned}
R&=10Sbh=80\ \mathrm{MiB},\\
L&=24Sbh=192\ \mathrm{MiB},\\
A&=5abS^2=640\ \mathrm{MiB}.
\end{aligned}
$$

$R$ 由归一化、dropout 和边界输入等构成，系数按本页是 4、2、4；$L$ 是矩阵分片相关的线性项，不给某一个算子独占。合并就是 $Sbh(34+5aS/h)$ 字节，**不要再整体乘 2**。五行依次是

$$
\begin{aligned}
R+L+A&=912,\\
R+(L+A)/T&=288,\\
(R+L+A)/T&=228,\\
R+L/T&=128,\\
(R+L)/T&=68.
\end{aligned}
$$

右侧单位均为 MiB。只看线性项，则不切、TP、TP 加 SP 依次为 272、128、68 MiB。恢复本例两条序列，最后一行变成 136 MiB；不能再直接认作开头 6 GB 那个整段窗口。还要清点在途微批、保留的层数、重算和工作区。改用 RMSNorm、门控 MLP、GQA 或不同注意力内核，先看实际留了什么，再决定能否沿用这些系数。

</details>

[课堂 46:45–49:21 · 三堆怎么来的](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p47) · [50:58–53:20 · 第 49 页及重算追问](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=rows) · [第 6 讲资料](#/c/stanford-cs336-2026/lec/lec06?v=materials) · [注意力资源账本](#/c/stanford-cs336-2026/lec/ext04?v=notes)

## 8. 都叫「把序列切开」，切的是同一件事吗？

**序列并行**（SP）先解决上一节留下的 80 MiB。四个位置分给两张卡，前两个位置给甲，后两个给乙。每个位置的所有特征仍在一起，这样对一个位置做归一化，才不用向另一张卡问它的均值。

<form class="rag-reel" id="sequence" tabindex="-1" aria-labelledby="sequence-title">
<div class="rag-toolbar">
<strong id="sequence-title">四个位置怎样穿过一次 TP 区域？</strong>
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
<figure class="diagram" id="sequence-full" title="位置片与局部贡献交替"><img src="assets/diagrams/sequence.svg" width="472" height="416" alt="两张卡从各有两行，到各有四行，再产生对四行的局部贡献；相加后各拿两行。" /></figure>
<p><strong>看哪条边界要拼，哪条要加</strong>绿色代表前两个位置，紫色代表后两个。浅色小格在两边都出现时，先辨认它是完整输入，还是等待相加的贡献。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sequence-1" title="1 / 4　归一化各做各的"><img src="assets/diagrams/sequence-1.svg" width="472" height="416" alt="甲卡只有绿色第 1、2 行，乙卡只有紫色第 3、4 行，每行均有两个特征。" /></figure>
<p><strong>每个位置的两个特征都在</strong>左边存位置 1、2，右边存 3、4。若沿特征硬拆，每人只见半个位置，直接归一化就错了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sequence-2" title="2 / 4　进入 TP 区前"><img src="assets/diagrams/sequence-2.svg" width="472" height="416" alt="两卡之间双向收集，甲乙都拥有四行完整输入。" /></figure>
<p><strong>先把位置收齐</strong>两边互发缺的两行。此时每边都有四个位置，才能对所有位置算自己那片矩阵。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sequence-3" title="3 / 4　分别做局部投影"><img src="assets/diagrams/sequence-3.svg" width="472" height="416" alt="甲卡四行的两列均为 1；乙卡四行每列依次为 1、3、5、7，尚未归约。" /></figure>
<p><strong>四行都有，但每行都只是一份贡献</strong>举个能心算的投影：甲用每行第二个数减第一个数，乙取每行第一个数。两边都把自己的数写到两个输出坐标。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sequence-4" title="4 / 4　退出 TP 区"><img src="assets/diagrams/sequence-4.svg" width="472" height="416" alt="甲持有值为 2、4 的两行，乙持有值为 6、8 的两行；每个位置保留两个完整坐标。" /></figure>
<p><strong>按位置归约并分回去</strong>同格相加得到 2、4、6、8。前两行只给甲，后两行只给乙。进入下一段轻量操作时，不再长期复制四行。</p>
</div>
</div>
</form>

这里「能独立做」指不同位置之间，不指同一位置的特征彼此独立。进入 TP 区前做 AG，出来做 RS，反向经过相同边界时两者对调。SP 经常复用 TP 这组卡，并不另外创造样本。

现在换个问题。把同样四个位置留在各自的卡上，**连注意力本身也要分着算**，第三个位置还能看见第一、二个吗？这才碰到**上下文并行**（CP）的难点。

<form class="rag-reel" id="context" tabindex="-1" aria-labelledby="context-title">
<div class="rag-toolbar">
<strong id="context-title">第三个位置，究竟该读回 6、4.5 还是 4？</strong>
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
<figure class="diagram" id="context-full" title="同样的四行，读法不同"><img src="assets/diagrams/context.svg" width="472" height="416" alt="位置 3 合法值是 2、4、6，平均为 4。只看本地得 6，等分两卡均值则错得 4.5。" /></figure>
<p><strong>先选出合法的三份</strong>取上一图每行的一个坐标作值。假设合法位置打分相同。第三个位置能读 1、2、3，不能偷看 4。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="context-1" title="1 / 4　只看本地"><img src="assets/diagrams/context-1.svg" width="472" height="416" alt="乙卡的查询只能在本地用位置 3，位置 4 的值 8 被遮挡，本地和 6、份数 1。" /></figure>
<p><strong>读到 6，还缺两份历史</strong>第三个位置在乙。乙手里只有 6 和 8，8 是未来，不能读。直接在本地结束只会拿到 6。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="context-2" title="2 / 4　让旧位置过来"><img src="assets/diagrams/context-2.svg" width="472" height="416" alt="左侧位置 1、2 的键值经过箭头到乙，远端和 6、份数 2，本地和 6、份数 1。" /></figure>
<p><strong>查询还留在乙</strong>甲的键和值送到乙。第三个位置现在能读到 2 和 4，两份相加也是 6，但这边有两份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="context-3" title="3 / 4　错把两张卡当两票"><img src="assets/diagrams/context-3.svg" width="472" height="416" alt="两张卡的局部均值 3 和 6 各占一半，给出错误结果 4.5。" /></figure>
<p><strong>两边均值不能平分</strong>甲算出的均值是 3，乙的是 6。各取一半得到 4.5，等于把第三个位置的权重放大了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="context-4" title="4 / 4　合并分子与分母"><img src="assets/diagrams/context-4.svg" width="472" height="416" alt="合并远端两份和本地一份，2、4、6 三个值各占三分之一，输出 4。" /></figure>
<p><strong>应该按三个位置来分</strong>两边的和加起来是 12，份数是 2 加 1。12 除以 3 才是 4。未来那个 8 始终不能进来。</p>
</div>
</div>
</form>

这是等分数时的反例，不是环形注意力的完整算法。分数不等时，要在同一数值尺度上合并带权分子与归一化量。沿环送键值块只是一种办法。课堂只用它定位长上下文问题。见[49:21–50:58 · SP 布局](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p48)、[61:00–61:53 · CP](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p54)、[资料 · 为什么激活检查点还要认组](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=checkpoint)。

## 9. 如果每个位置只去一个专家呢？

把这四个位置送入一个假想的混合专家层。不是让两卡各算半个矩阵，而是各放一个完整前馈网络。为方便验算，甲的专家只做加一，乙的只做乘二。路由器把第 1、3、4 个位置交给甲，第 2 个交给乙。**按专家算完直接接在一起，能得到原句序吗？**

<form class="rag-reel" id="route" tabindex="-1" aria-labelledby="route-title">
<div class="rag-toolbar">
<strong id="route-title">词元按专家排队，结果按原句序归还</strong>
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
<figure class="diagram" id="route-full" title="两个专家分别处理三份和一份"><img src="assets/diagrams/route.svg" width="472" height="416" alt="位置 1、3、4 送甲加一，位置 2 送乙乘二。返回后各位置依次为 3、8、7、9。" /></figure>
<p><strong>盯住原来的位置编号</strong>输入 2、4、6、8。甲收到 2、6、8，乙收到 4。算完按原位置散回，答案是 3、8、7、9。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="route-1" title="1 / 4　决定目的地"><img src="assets/diagrams/route-1.svg" width="472" height="416" alt="四个位置各标出目的专家：甲、乙、甲、甲，仍按原句顺序摆放。" /></figure>
<p><strong>每个位置只派给一位专家</strong>甲卡原有位置 1、2，乙卡有 3、4。第 1 个位置不用动，其余三个要跨卡。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="route-2" title="2 / 4　分发"><img src="assets/diagrams/route-2.svg" width="472" height="416" alt="分发箭头指向两张卡，甲队列为 1、3、4，乙队列只有 2。" /></figure>
<p><strong>甲的队伍变长了</strong>甲把位置 2 交给乙；乙把位置 3 和 4 交给甲。现在甲有三份活，乙只有一份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="route-3" title="3 / 4　各做一次专家变换"><img src="assets/diagrams/route-3.svg" width="472" height="416" alt="甲的三份输出为 3、7、9，乙的输出为 8，仍带原始编号。" /></figure>
<p><strong>按专家顺序读，会拿错结果</strong>甲分别算出 3、7、9，乙算出 8。若就这么接起来，第二个位置会错拿到 7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="route-4" title="4 / 4　送回原位"><img src="assets/diagrams/route-4.svg" width="472" height="416" alt="两个返回方向与分发相反，甲卡按位置拿到 3、8，乙卡拿到 7、9。" /></figure>
<p><strong>第 2 个位置重新回到甲卡</strong>把 8 送还甲卡的第 2 格，把 7、9 送还乙卡。输出才恢复原句顺序。</p>
</div>
</div>
</form>

这是**专家并行**（EP）。选择专家由路由器负责，EP 决定专家放在哪里、激活怎样分发和收回。专家矩阵没切小，不代表 GPU 就很忙：也许每位专家只接到几个词元，也许这次大家都涌向甲。若每个词元选多位专家，还要按原位置归并多份加权输出。见[第 4 讲](#/c/stanford-cs336-2026/lec/lec04?v=notes)、[课堂 53:20–57:59](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=experts)和[专家通信专题](#/c/stanford-cs336-2026/lec/ext09?v=notes)。

## 10. 现在有 32 张卡，13 号该跟谁说话？

回到 80 亿参数、每次更新 64 条序列的任务。新机器共有 32 张卡，每组四张卡之间很快。试一个候选：四个数据副本，每个副本分前后两段，每段四卡切矩阵。编号从 0 起。给定 13 号，先在图上找它，再猜它找谁合并当前层的部分和，找谁拿上一段的激活，找谁同步同一块权重的梯度。

<form class="rag-reel" id="grid" tabindex="-1" aria-labelledby="grid-title">
<div class="rag-toolbar">
<strong id="grid-title">13 号卡有三组不同的同伴</strong>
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
<figure class="diagram" id="grid-full" title="同一张卡，参加三种通信"><img src="assets/diagrams/grid.svg" width="472" height="416" alt="13 号的 TP 组是 12 到 15，流水搭档是 9，同一参数的 DP 组是 5、13、21、29。" /></figure>
<p><strong>先按行，再按列读</strong>每行八张卡是一份模型，分左右两段。13 号在第二行的后段，段内编号是 1。三种连线一次只改变一个坐标。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grid-1" title="1 / 5　给 13 号定位"><img src="assets/diagrams/grid-1.svg" width="472" height="416" alt="四行八列列出 0 至 31，13 号处在第二行右半边第二列。" /></figure>
<p><strong>先固定是哪份模型、哪一段</strong>从 0 开始，13 号在副本 1、阶段 1、张量片 1。三个 1 的意思不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grid-2" title="2 / 5　同一层合作"><img src="assets/diagrams/grid-2.svg" width="472" height="416" alt="第二行后半的四张卡 12、13、14、15 被横向连成 TP 组。" /></figure>
<p><strong>找同段的另外三张</strong>固定副本和阶段，变化张量片编号。12、13、14、15 合并这次计算的部分和。SP 也可以用这四张。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grid-3" title="3 / 5　上一段传来输入"><img src="assets/diagrams/grid-3.svg" width="472" height="416" alt="第二行前段 9 号到后段 13 号有一条向右的交接箭头。" /></figure>
<p><strong>回到同一行的前半边</strong>若边界按相同片号配对，前段的 9 号把对应的激活交给后段 13 号，反向沿原路返回。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grid-4" title="4 / 5　谁算过同一块权重？"><img src="assets/diagrams/grid-4.svg" width="472" height="416" alt="第六列的 5、13、21、29 纵向连成数据并行组。" /></figure>
<p><strong>这次沿列找</strong>固定阶段和张量片，四个数据副本中同一位置是 5、13、21、29。普通 DP 在这四张间同步，按此轴全分片也在这组内取片。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="grid-5" title="5 / 5　退远看样本"><img src="assets/diagrams/grid-5.svg" width="472" height="416" alt="每行八张卡收成一个数据副本，四份各 16 条，合计 64 条。" /></figure>
<p><strong>一行八卡只读一份数据</strong>一行每趟 2 条，累积 8 趟共 16 条。四行一共 64 条，不是 32 张卡各自读 16 条。</p>
</div>
</div>
</form>

<details><summary>把 32 卡、64 条序列和八卡起步方案算在同一张纸上</summary>

独立的三条轴记作 $(d,p,t)$，编号 $r=8d+4p+t$。设备数 $4\times2\times4=32$，有效 batch 是 $4\times2\times8=64$，共 131,072 个位置。若得到 512 条，就把同一句子在八张合作卡上数了八次。

假设权重恰好由两段、每段四片均分，没有任何复制的小模块，则一张卡管十亿参数，按本例状态口径是 16 GB。若再沿四路数据轴把这些状态均分，理想状态片是 4 GB。数字与八卡起步时相同或更小，含义却不同：原先 16 GB 换来的是全模型的临时取回，现在 16 GB 对应本段本片的计算。新排法还要重算临时量、通信、激活和排程。两级八份的理想利用率是 8/9，而不是前面的 8/11。

</details>

再做一个变体。让模型里的前馈层换成八位专家。有人说：「再乘八，我们需要 256 张卡。」错在哪儿？同样的设备，走到不同的层，可以换一套分组。

<form class="rag-reel" id="fold" tabindex="-1" aria-labelledby="fold-title">
<div class="rag-toolbar">
<strong id="fold-title">让同一批 16 张卡换一种组法</strong>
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
<figure class="diagram" id="fold-full" title="四行四列，换成两套专家"><img src="assets/diagrams/fold.svg" width="472" height="416" alt="后段的 16 张卡在注意力侧是四组四张，在专家侧变成两组八张，13 和 29 均持有专家 5。" /></figure>
<p><strong>只取流水线后段的卡</strong>注意力按四个数据副本、每份四路 TP 排。专家层改成两套专家副本，每套八位专家。每位专家内部不再切。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fold-1" title="1 / 4　保留后段"><img src="assets/diagrams/fold-1.svg" width="472" height="416" alt="保留四行，每行四张后段卡。13 号在第二行第二格。" /></figure>
<p><strong>拿掉前段，不改变编号</strong>只看 4 到 7、12 到 15、20 到 23、28 到 31。13 号还在原来的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fold-2" title="2 / 4　注意力的分组"><img src="assets/diagrams/fold-2.svg" width="472" height="416" alt="四条横框各含四张卡，四行的第二列是 5、13、21、29。" /></figure>
<p><strong>每行四张卡算同一份输入</strong>四个数据副本分别切四份注意力；从 13 号看，同一份参数的伙伴仍然在同一列。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fold-3" title="3 / 4　专家层改组"><img src="assets/diagrams/fold-3.svg" width="472" height="416" alt="四条横框合成两个大框，每框八张，专家编号各从 0 到 7。" /></figure>
<p><strong>把相邻两行合为一套</strong>上两行共八卡，一张放一个专家，编号 0 到 7。下两行再放同样八位。13 号放的是专家 5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fold-4" title="4 / 4　谁还保存专家 5？"><img src="assets/diagrams/fold-4.svg" width="472" height="416" alt="13 号与 29 号的专家 5 被连起，5 号与 21 号的专家 1 排除在这次同步外。" /></figure>
<p><strong>13 号这次只找 29 号</strong>同一个专家在另一套里的位置对应 29 号。5 和 21 现在放专家 1，不能和它们平均专家 5 的梯度。</p>
</div>
</div>
</form>

这只是一个可复算的编组，并不声称所有库都允许随处改组。改变布局需要重排、分发和正确的梯度归约。在这种编组里，注意力是 TP 4、DP 4，专家是专家内部 TP 1、EP 8、专家数据副本 2。**两种乘积都等于 16，不能把它们再相乘。** 在另一类设计里，规定只许在已有 DP 组内放专家，EP 就不能超过那个组的大小，可以等于组大小。限制来自组定义。

[课堂 57:59–61:00 · 为什么注意力和专家想要不同的 TP](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p53) · [66:05–68:44 · 如何选组合](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=recipe)

## 11. 真要选一套配置，先淘汰哪些？

1. **先守住训练目标。** 不让多出来的卡偷偷改变全局 batch 和每次更新的样本权重。若样本已分到底，再加速就得让更多卡合作读同一份。
2. **把过不了峰值的方案划掉。** 起步方案只算常驻是 16 GB，开预取就到 26 GB。减少预取深度、减小单元、分激活或重算，是几种不同的让步。没有重新算过反向，就还不能说能跑。
3. **给通信挑地方。** 每个块都要等同伴，先试高速域；只在阶段边界交接，才有机会跨慢链路。再比较矩阵切小、路由失衡、流水气泡和参数等待。没有链路速度和真实形状，就不能断言 32 卡候选一定最快。
4. **改变阶段时重新分配。** 课堂的 Llama 3 405B 例子，主体和长上下文阶段都是 16,384 张卡。TP 8、PP 16 不动；CP 从 1 到 16，DP 从 128 降到 8。没有多出一张卡。表中的 Stage 3 是训练阶段，不是 ZeRO-3。

不要把历史 A100 实验、模型作者的分阶段报告和某个库的推荐配方当成同一级证据。重算可能让更大的微批次成为可能，也可能只增加时间。读图时先看横轴和实验固定了什么。见[课堂 69:37–72:34 · 扩展实验](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=sweep)、[74:51–75:54 · 长上下文](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=p66)、[77:04–79:21 · 推荐配方](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=mixtral)。

## 12. 换一个条件，先自己判一次

1. 仍是 25 GB。当前完整单元 1 GB，下一单元只有 0.5 GB，能直接预取吗？
2. 收集改成 4 毫秒，本地有 2 毫秒独立计算。能省多少，仍等多少？
3. 两级流水线，四个微批次。空闲对有用、空闲占总时间各是多少？如果只把每份变大呢？
4. TP 支路算出 `[1,3]`、`[4,8]`，能用全收集直接交给原来的下一层吗？
5. 位置 3 只在本地读到 6，加入远端后读到 4。若位置 4 从 8 改成 800，哪一个答案变？
6. 图中的 13 号卡在注意力层和专家层都跟 5 号卡同步全部参数，错在哪里？
7. 32 张卡的方案若把微批次从两条改成一条，又要保持 64 条一次更新，累积几趟？TP 和 SP 会让这个数再变吗？
8. 一个表写「第三级，CP 16」，另一个表写「每卡状态约除以 DP 度」。两个「级」是同一个意思吗？

<details><summary>对答案：把结论旁边的条件也说出来</summary>

1. 不能。24 GB 底座加 1 和 0.5 是 25.5 GB。除非改变其他占用或共享存储，否则仍超额。
2. 理想并发把串行的 6 毫秒压到 4，省 2；输入到达以后还等 2。
3. 1/4 与 1/5。理想均衡时只把各份同比放大，拍数不变，比例也不变。
4. 不能直接交。按输出坐标相加才得 `[5,11]`；全收集只把两份都拿到，并未相加。
5. 都不变。位置 4 在未来，正确与否不能只靠这个测试判断；还得检查是否遗漏了合法的过去。
6. 注意力层 5 和 13 是同片的不同数据副本，专家层分别是专家 1 与 5。后者只能让 13 和 29 同步这位专家。
7. 每副本 16 趟。TP、同组的 SP 都没有新增独立数据副本；每趟 FSDP 的取参开销却可能被重复更多次。
8. 不是。要看训练进程中的阶段，还是 ZeRO 消除状态副本的阶段；CP 和 ZeRO 还能同时使用。

</details>

## 按问题回到课堂

<details><summary>展开全片分段表 · 00:00–80:10</summary>

时间按英文字幕的段首起点四舍五入到秒，链接落在讲述处，不是精确换页。首尾、超过两秒的内部空隙和不可辨的整条字幕时间另列在译稿末尾。

| 讲述时间 | 回到课堂 |
| --- | --- |
| 00:00–00:05 | 首条字幕之前 |
| 00:05–01:18 | [训练一个大模型，为什么会同时用四种并行？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=intro) |
| 01:18–02:39 | [单卡有两道不同的上限](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=limits) |
| 02:39–03:58 | [今天怎样给通信记账？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=collective) |
| 03:58–04:22 | [为什么偏挑这一种分解？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=split-qa) |
| 04:22–06:56 | [如果只跟邻居说话，还需要一棵大树吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=topology) |
| 06:56–08:44 | [从稠密矩阵到临时决定目的地的词元](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=workload) |
| 08:44–10:35 | [既然连得快好，何不把所有设备都连起来？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=power) |
| 10:35–12:00 | [计算单位变成数据中心之后](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=axes) |
| 12:00–13:28 | [把一个 batch 分掉以后，哪些东西还留在原地？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=naive) |
| 13:28–15:05 | [单个参数背后还跟着四个位置](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=five) |
| 15:05–16:49 | [从 120 GB 到约 1.9 GB，要拿什么去换？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=shard) |
| 16:49–19:15 | [第一步：只指定谁改哪一段](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-one) |
| 19:15–20:26 | [第二步：梯度没必要同时全到齐](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-two) |
| 20:26–21:14 | [进到这一层才把它拼起来](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-three) |
| 21:14–22:44 | [跟着两张卡做一次前向和反向](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fsdp) |
| 22:44–24:57 | [趁 GPU 还在算，能不能先把下一层拿过来？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=overlap) |
| 24:57–26:13 | [多一遍参数收集意味着什么？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=count) |
| 26:13–27:25 | [反向要等下一张卡把梯度传回来吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fsdp-qa) |
| 27:25–27:55 | [每层都通信，怎么没有再乘层数？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=layers-qa) |
| 27:55–28:54 | [八张 80 GB 的卡，表里写能放多少？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=capacity) |
| 28:54–30:11 | [不能永远靠加大 batch](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=critical) |
| 30:11–30:41 | [还有什么没跟着卡数一起缩小？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=stage-fix) |
| 30:41–31:49 | [同样分参数，这次飞来飞去的是激活](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=models) |
| 31:49–33:06 | [四张卡为什么只忙一张？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=one-batch) |
| 33:06–34:13 | [让下一份输入追上来](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=pipe) |
| 34:13–35:23 | [这么难写的流水线，为什么不干脆放弃？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=links) |
| 35:23–36:35 | [同样八级，为什么两条线差那么多？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=pp-qa) |
| 36:35–37:13 | [能不能让反向插进前向的空档？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=interleave) |
| 37:13–39:28 | [先把别人等着的梯度送走](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=zero-bubble) |
| 39:28–40:08 | [一次矩阵乘法能分成两次小的吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=width) |
| 40:08–41:33 | [两个矩阵怎么切，才能把中间一步留在卡上？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=pair) |
| 41:33–42:22 | [行切和列切，在一个 Transformer 块里怎么配对？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=column) |
| 42:22–44:03 | [张量并行为什么挑网络？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fast) |
| 44:03–44:56 | [没有流水线气泡，就一定更好吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=tp-pp) |
| 44:56–46:45 | [显存的最高点随计算移动](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=dynamic) |
| 46:45–47:53 | [每层的激活跟哪些数一起长？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=square) |
| 47:53–49:21 | [切了一千份矩阵，为什么还有一项原封不动？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=leftover) |
| 49:21–50:58 | [不沿特征切，换成每人留几个位置](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=sp) |
| 50:58–52:15 | [表里最后两行只差哪一次切分？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=rows) |
| 52:15–53:20 | [既然注意力能重算，MLP 为什么不能？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=recompute-qa) |
| 53:20–55:44 | [按整个专家分，还是把每个专家的矩阵切细？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=experts) |
| 55:44–57:59 | [为什么要专门写一套发词元的库？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=dispatch) |
| 57:59–59:22 | [八个数据副本之外，还要再找八张卡吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=nesting) |
| 59:22–61:00 | [注意力想多切，专家反而想少切](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=fold-why) |
| 61:00–61:53 | [长序列拆开后，远处的键和值怎么过来？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=cp) |
| 61:53–63:20 | [把所有方法放在一张表里看](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=tradeoffs) |
| 63:20–63:59 | [做了 MoE，流水线和 FSDP 还用得上吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=moe-qa) |
| 63:59–66:05 | [把每层计算时间除以通信时间](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=ratio) |
| 66:05–67:09 | [三维、四维，落到机器上怎么摆？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=recipe) |
| 67:09–68:05 | [倒着读一遍工程指南](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=guidelines) |
| 68:05–68:44 | [序列并行要不要另算一维？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=sp-qa) |
| 68:44–69:37 | [假如同一组层要反复经过呢？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=loop-qa) |
| 69:37–70:47 | [模型从十几亿长到万亿，哪个维度先停？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=sweep) |
| 70:47–71:20 | [卡多了，单卡的产出能不能稳住？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=scale) |
| 71:20–71:52 | [固定 64 张卡，宽度和深度应该各分几份？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=sweep-tp) |
| 71:52–72:34 | [多算一次，反而能多处理几条序列？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=extra-work) |
| 72:34–73:24 | [一种方法能用到多大规模？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=olmo) |
| 73:24–74:24 | [从稠密模型的 TP 到跨八台机器的 EP](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=deepseek) |
| 74:24–74:51 | [同一类组合，换一个模型再看一次](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=yi) |
| 74:51–75:54 | [同一批卡，为什么长上下文阶段少了那么多数据副本？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=llama) |
| 75:54–76:25 | [跑得快还不够，机器会出故障](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=faults) |
| 76:25–77:04 | [换到 TPU 上，非做流水线不可吗？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=gemma) |
| 77:04–77:54 | [不同层完全可以有不同的组](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=mixtral) |
| 77:54–78:04 | [长上下文加专家，哪两项可以同时很大？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=nemotron) |
| 78:04–78:50 | [写着同一个 TP 度，为什么表现还会不一样？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=qwen) |
| 78:50–79:21 | [把表格遮去型号，还看得出什么规律？](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=patterns) |
| 79:21–80:05 | [把快链路、慢链路和 batch 一起安排](#/c/stanford-cs336-2026/lec/lec08?v=draft&section=end) |
| 80:05–80:10 | 最后一条字幕之后 |

</details>

## 来源与延伸阅读

- Tatsunori Hashimoto，Stanford CS336 Spring 2026，[Lecture 8: Parallelism](https://www.youtube.com/watch?v=6-cXp-aOmdg)，4 月 22 日课程，Stanford Online 于 4 月 28 日发布。[学校讲义](https://cs336.stanford.edu/lectures/lecture_08.pdf)共 73 页；[固定快照](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_08.pdf)晚于学期。第 25–28 页对应执行和容量，第 34、38、40–43 页对应流水与张量，第 44–55 页对应激活和不同分组。公式沿用课堂特定假设，示意图、队列、时长和数值任务均为自拟，并非任一训练库的测量。
- Samyam Rajbhandari 等，2020，[ZeRO v3](https://arxiv.org/abs/1910.02054v3)，§§3、5、7；见[课程资料 · 真实通信安排与纸面口径](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=replace)。A2 只要求针对性查阅第一阶段的比较，见[实验指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。
- [集合通信专题](#/c/stanford-cs336-2026/lec/ext07?v=notes)讲环与树的逐轮动作；[分片训练与恢复专题](#/c/stanford-cs336-2026/lec/ext08?v=notes)讲状态落盘、故障和重排。这里的「释放」指临时副本不再使用，不意味着丢弃唯一的持久训练状态。
