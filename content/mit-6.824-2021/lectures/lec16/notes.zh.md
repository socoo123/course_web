---
source: MIT 6.824 Spring 2021 L16 Spark；完整课堂英文字幕、2021 讲义/FAQ；RDD 论文 NSDI 2012
license: 自主中文学习笔记；课程自有文字 CC BY 3.0 US。视频独立 CC Attribution 标签未给具体版本；论文全文翻译许可未确认。
status: 保留 2021 课堂问答与 NSDI 2012 论文的用语差异。分区、成本与梯度小例为自拟；PageRank 按讲义复算。未运行 Spark 或 2026 实验。
---

# Spark：丢了一个分区，究竟重跑哪几步？

六行日志在 P0，四行在 P1。昨天数出三条错误。今天 P1 那台机器坏了，再问一次同样的问题：**要读零行、四行，还是十行？**

少一个条件就答不出。这里假定原文件的同一版本仍在，driver 记得过滤规则，第一次计算后只缓存了筛出的错误行，没缓存最终的数字。试着在下面的图上圈出今天仍有用的数据。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="lost-errors" tabindex="-1" aria-labelledby="lost-errors-title">
<div class="rag-toolbar">
<strong id="lost-errors-title">缓存只丢了一半，count 还能复用另一半吗？</strong>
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
<figure class="diagram" id="lost-errors-full" title="全图 · 只重读四行"><img src="assets/diagrams/lost-errors.svg" width="456" height="406" alt="P0 的两条缓存与重建的 P1 一条汇总为三。" /></figure>
<p><strong>只重读四行</strong>E0 的两条错误仍在；从 P1 重建 E1 的一条，再汇总为三。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lost-errors-1" title="1 / 4　先别启动 worker"><img src="assets/diagrams/lost-errors-1.svg" width="456" height="406" alt="两个原始分区六行和四行，缓存均为空。" /></figure>
<p><strong>先别启动 worker</strong>图中橙色表示输入里将会命中的行。此时只知道怎样筛，执行器还没数过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lost-errors-2" title="2 / 4　第一次 count"><img src="assets/diagrams/lost-errors-2.svg" width="456" height="406" alt="两个分区缓存各有二行和一行，结果三。" /></figure>
<p><strong>第一次 count</strong>两个分区独立过滤。E0、E1 的值是记录，不是数字 2 和 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lost-errors-3" title="3 / 4　丢掉 E1"><img src="assets/diagrams/lost-errors-3.svg" width="456" height="406" alt="E1 缓存丢失，结果缺一项。" /></figure>
<p><strong>丢掉 E1</strong>第二次 count 不能只拿到 E0 就返回。缺的是一份数据，没有丢掉生成它的办法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lost-errors-4" title="4 / 4　回到 P1"><img src="assets/diagrams/lost-errors-4.svg" width="456" height="406" alt="橙色路径从四行重建一条，与保留的两条汇总。" /></figure>
<p><strong>回到 P1</strong>只对 P1 再做一次过滤。若两份缓存都被逐出，答案才变成十行。</p>
</div>
</div>
</form>

如果另有可靠、可复用的最终答案，直接返回它才是零行。这三种成本差在**哪里还有结果**，不是过滤函数写了几行。对照 [惰性过滤 · 08:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t0480)、[不 persist 的下一次查询 · 23:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t1380)。

## 1. 先分清权威状态与可重算状态

换个场景：你刚向一个 KV 服务写入“错误有三条”，收到成功回复后关掉电脑。现在这台服务也丢了一份内存。它能像刚才的 worker 那样，从文件里重数一次就交差吗？

在复制 KV 中，用户的一次新写可能是系统里唯一的新信息；不能仅靠一段固定程序推导出它。因此要让写的证据、日志或数据副本可靠保存。

RDD 中间结果不同：若输入已可靠保存，转换及其参数确定，结果可以从配方重建。内存保存结果是为加速，而不是唯一的真相来源。这并非“不要持久化”，而是把可靠性责任移到稳定输入、计算配方以及必要的 checkpoint 上。

| 对象 | 主要作用 | 丢失后的可能办法 |
|---|---|---|
| 稳定输入 | 原始事实 | 依赖输入存储自己的容错；RDD 不能凭空造回输入 |
| lineage 与闭包参数 | 怎样计算 | 必须仍可获得；配方也丢了则不能保证恢复 |
| 普通缓存分区 | 避免重复计算 | 从可用祖先或输入重算 |
| shuffle 物化结果 | 阶段间交换与恢复边界 | 可读则复用，丢失则补上游缺失任务 |
| 可靠 checkpoint | 截短昂贵的重算路径 | 从选定版本继续恢复 |

与 [Raft](#/c/mit-6.824-2021/lec/lec05?v=notes)、[FaRM](#/c/mit-6.824-2021/lec/lec15?v=notes) 相比，差别首先是数据模型与失败后要保住的承诺，而不是谁“更先进”。

## 2. 可重算不变量：同一版本的名字必须指向同一结果

把一个分区的结果表示成

$$
R_{i,p}=F_{i,p}(P_1,\ldots,P_k;\theta),
$$

其中 $P_j$ 是确定的父版本/分区，$\theta$ 是代码、闭包捕获值、随机种子、分区规则等。恢复需要保持这些输入不变，才可把同名分区的丢失视为“缺了一个可重新算出的副本”。

### 2.1 反例：重试时重新读墙钟

若函数给每条记录加“当前时间”，第一次与第二次执行会产生不同值。RDD 对象本身再不可变，也不能让一个不确定的函数自动确定。类似地，读取一个后来被覆盖的外部文件，或忘记保存随机种子，都破坏了恢复前提。

可行方向是把影响结果的状态明确成为输入版本或固定参数；论文 sample 保存分区随机种子就是一个具体例子。这里只推导前提，不声称 Spark 会自动检查所有用户函数。

### 2.2 反例：map 里给账户扣款

task 因超时重跑，内部纯计算可以重做；已经向外部数据库发出的扣款却可能再次发生。lineage 恢复不等于对任意外部副作用提供 exactly-once。

这与实验中的重复 RPC、请求身份是同类“重试可否改变结果”的问题，但本讲没有提供替代幂等、去重或事务提交的通用机制。

## 3. 三个图的粒度不要混成一个

1. **RDD lineage：** 数据版本之间通过什么转换产生。
2. **分区依赖：** 一个输出分区需要哪些父分区，父分区是否向多个子分区分发。
3. **执行图：** 哪些转换合为 stage，哪些分区 task 在哪些 worker 执行。

程序中一行 map 生成新 RDD，不一定对应一个独立远程阶段。一个 RDD 框中的单箭头，也不能证明内部是窄依赖。某个 stage 可以在很多分区上并行，每个 task 内再用 iterator 串接多个转换。

辨字练习：对比 [执行图末端的蓝字 · 19:45](#/c/mit-6.824-2021/lec/lec16?v=draft&section=s1185) 与 [改写后的绿字 · 20:15](#/c/mit-6.824-2021/lec/lec16?v=draft&section=s1215)。前者取回记录，后者只求数目。两次都要等分区返回，却不能据此把它们归为同一种 RDD 依赖。

源代码中的循环也不意味着 lineage 有环：第 t 轮产生 $ranks_t$，下一轮产生另一个 $ranks_{t+1}$。变量重新赋值与修改旧数据不是同一件事。

看 [把循环展开 · 44:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t2640) 时给每份 ranks 标轮次；再看 [RDD 与任务 · 76:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t4560)，只给真正要运行的分区画圈。两张图不会一样。

## 4. 窄依赖的正确判据：问父分区要服务几个子分区

**不要把“一个子分区有两个输入”当作宽依赖的充分条件。**

对某项父子 RDD 关系，给父分区 p 定义使用它的子分区集合 $C(p)$。论文窄依赖的条件是

$$
\forall p,\quad |C(p)|\le 1.
$$

这没有要求一个子分区最多只能读一个父分区。共分区 join 可以读左右两侧各一个父分区，仍满足每个父分区只交给对应输出分区。

看 [只有一个下游框 · 67:45](#/c/mit-6.824-2021/lec/lec16?v=draft&section=s4065)，再切到 [新增两个框之后 · 70:45](#/c/mit-6.824-2021/lec/lec16?v=draft&section=s4245)。同一父分区通往两个不同终点的线，在哪一幅才第一次出现？

<form class="rag-reel" id="count-fanout" tabindex="-1" aria-labelledby="count-fanout-title">
<div class="rag-toolbar">
<strong id="count-fanout-title">把箭头倒着数，会误判哪一步？</strong>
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
<figure class="diagram" id="count-fanout-full" title="全图 · 从每个父分区往下数"><img src="assets/diagrams/count-fanout.svg" width="456" height="406" alt="A0、B0 汇到 C0，C0 再流到 D0 和 D1；右侧是对应的第一个分区。" /></figure>
<p><strong>从每个父分区往下数</strong>两路对应分区进入同一个 C；只有 C0 往两个新桶送记录时才发生扇出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="count-fanout-1" title="1 / 3　只看左输入 A"><img src="assets/diagrams/count-fanout-1.svg" width="456" height="406" alt="两组 A 分区到对应 C 的一对一箭头。" /></figure>
<p><strong>只看左输入 A</strong>A0 只交给 C0，A1 只交给 C1。先把 B 遮住，分别数每个 A 的下游。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="count-fanout-2" title="2 / 3　露出右输入 B"><img src="assets/diagrams/count-fanout-2.svg" width="456" height="406" alt="B0 和 B1 分别加入两个 C，父分区仍不分流。" /></figure>
<p><strong>露出右输入 B</strong>每个 C 的入边变成两条，但每个 B 仍只交给一个 C。两项父子依赖分别判断。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="count-fanout-3" title="3 / 3　把连接结果改键分桶"><img src="assets/diagrams/count-fanout-3.svg" width="456" height="406" alt="新增从 C0 横跨到 D1 的橙色箭头。" /></figure>
<p><strong>把连接结果改键分桶</strong>当 C0 里同时有目标 0 和目标 1 的记录，它要供两处。这才推翻窄依赖条件。</p>
</div>
</div>
</form>

回看 [学生第一次指出方向 · 20:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t1200) 与 [师生重读原定义 · 65:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t3900)。可以用手指遮住所有 C 以下的线，再问自己：哪一个 A 或 B 被两个 C 用了？

宽依赖常见于按新键重分区：某父分区内的记录分别属于多个输出桶，因此下游需要 shuffle。其代价不只是字节流量，还有阶段边界、最慢上游的等待以及失败后的依赖扩散。

同分区不等于永远同机。partitioner 描述“键应该去哪一个分区”，实际节点位置与调度、缓存、故障恢复有关。因此窄依赖使局部流水线成为可能，却不是绝不联网的契约。

完整原页依据、join 的一窄一宽情况，见[课程资料 §4](#/c/mit-6.824-2021/lec/lec16?v=materials)。课堂讨论中把窄依赖说成“一对一”的地方，要按父分区的扇出校正。

## 5. PageRank 的优化必须逐条数据路径检查

每轮可以分为三件事：

| 步骤 | 使用的键 | 能否因 links/ranks 共分区而免去 shuffle |
|---|---|---|
| 链接表与当前 rank 做 join | 源 URL | 可以避免为这次 join 重新分区 |
| 沿出边生成贡献 | 从源 URL 改成目标 URL | 本地生成即可，但输出已不再遵循源键布局 |
| 同目标 URL 的贡献求和 | 目标 URL | 一般仍需跨分区汇聚 |

用 [课堂三页小图 · 35:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t2100) 和 2021 讲义的计分法复算一次。把 u1、u2 分到不同分区，再给 u3 的两笔收入标明来处。保留 `u1 → u1`、`u2 → u2` 两个自环。

<form class="rag-reel" id="rank-by-destination" tabindex="-1" aria-labelledby="rank-by-destination-title">
<div class="rag-toolbar">
<strong id="rank-by-destination-title">u3 只有一条出边，为什么会收到两份？</strong>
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
<figure class="diagram" id="rank-by-destination-full" title="全图 · 分母看源，求和看目标"><img src="assets/diagrams/rank-by-destination.svg" width="456" height="406" alt="三个源共五条边，目标入账 1.5、0.5、1，更新得 1.425、0.575、1。" /></figure>
<p><strong>分母看源，求和看目标</strong>u3 把全部 1 交给 u1；它自己从 u1 和 u2 各收半份。每一列代表目标，不代表源所在的机器。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-by-destination-1" title="1 / 4　从三份 1 出发"><img src="assets/diagrams/rank-by-destination-1.svg" width="456" height="406" alt="u1 和 u2 各有两个目标，u3 的唯一目标是 u1。" /></figure>
<p><strong>从三份 1 出发</strong>按讲义保留自环。u1、u2 分别留一半、送一半；u3 没有自环。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-by-destination-2" title="2 / 4　把贡献送走"><img src="assets/diagrams/rank-by-destination-2.svg" width="456" height="406" alt="五条有向边从源发往三个目标。" /></figure>
<p><strong>把贡献送走</strong>绿色两条线的源不同、目标相同。反向的长线表示 u3 给 u1 的整份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-by-destination-3" title="3 / 4　按新键收齐"><img src="assets/diagrams/rank-by-destination-3.svg" width="456" height="406" alt="三列显示二分之一加一、二分之一、两个二分之一。" /></figure>
<p><strong>按新键收齐</strong>u1 收到一份半，u2 收到半份，u3 收到两份各一半。此时总量仍为三。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-by-destination-4" title="4 / 4　生成下一轮"><img src="assets/diagrams/rank-by-destination-4.svg" width="456" height="406" alt="三列变为讲义标度下的下一轮排名。" /></figure>
<p><strong>生成下一轮</strong>把三列入账各乘 0.85，再各加 0.15；总和仍为三。</p>
</div>
</div>
</form>

第二轮可以先验算 u3：`0.15 + 0.85 × (1.425 + 0.575) / 2 = 1`。数值没变，两个父记录却都变了。**看最后的数碰巧相等，推不出没有依赖。** 对照 [贡献按目标汇合 · 41:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t2460) 和 [只剩 collect 的追问 · 50:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t3000)。

**反例：** u1 与 u2 在不同机器，但都指向 u3；u3 的新 rank 必须合并两处贡献。无论 links 与 ranks 在各自源键上如何对齐，这次信息汇合都不能凭空省略。

控制 partitioning 的收益是：把贡献聚到目标应在的位置后，下一轮可直接与那里的 links 连接，不再额外打乱一次。不要把“省了一次 shuffle”扩写成“所有迭代都无通信”。

图结构 links 适合多轮内存复用；ranks 的 checkpoint 则控制长 lineage 恢复成本。缓存谁、可靠保存谁，答案可能不同。把 [绿色贡献与印刷公式 · 43:45](#/c/mit-6.824-2021/lec/lec16?v=draft&section=s2625) 放大：黑字基项是 $\alpha/N$，讲义为何用 0.15 见[课程资料 §3.3](#/c/mit-6.824-2021/lec/lec16?v=materials)。上图用的是讲义计分法，不是总和为 1 的概率。

## 6. 缓存与 checkpoint 优化的是两张不同的账

### 6.1 缓存：平时要不要重复做同一工作

设一个中间结果有 k 次使用，每次重算成本 C，缓存读成本 L，首次额外保存成本 P。忽略淘汰与内存机会成本时：

$$
\begin{aligned}
T_{\text{重算}}&=kC,\\
T_{\text{缓存}}&=C+P+(k-1)L.
\end{aligned}
$$

于是缓存有利的粗略条件为 $(k-1)(C-L)>P$。这只是编者的决策模型：k=1 时，没有跨次复用收益；热门但很便宜的数据也未必值得挤掉昂贵数据。真实执行还受并行度、内存大小、I/O 与倾斜限制。

<form class="rag-reel" id="keep-or-rebuild" tabindex="-1" aria-labelledby="keep-or-rebuild-title">
<div class="rag-toolbar">
<strong id="keep-or-rebuild-title">算一次花 8，保存花 10，读缓存花 2，几次才划算？</strong>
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
<figure class="diagram" id="keep-or-rebuild-full" title="全图 · 第三次才回本"><img src="assets/diagrams/keep-or-rebuild.svg" width="456" height="406" alt="同尺度成对条形显示重算成本 8、16、24 和缓存成本 18、20、22。" /></figure>
<p><strong>第三次才回本</strong>只算了两次就停止，缓存要多花四个单位。第三次多省六个，合计才省二。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-or-rebuild-1" title="1 / 3　把首次保存费算上"><img src="assets/diagrams/keep-or-rebuild-1.svg" width="456" height="406" alt="首轮重算八，缓存十八。" /></figure>
<p><strong>把首次保存费算上</strong>第一次没有旧缓存可读，仍需先花 8 计算，再花 10 保存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-or-rebuild-2" title="2 / 3　第二次命中"><img src="assets/diagrams/keep-or-rebuild-2.svg" width="456" height="406" alt="累计二次成本分别十六和二十。" /></figure>
<p><strong>第二次命中</strong>第二轮缓存读只花 2，但两轮合计 20，仍高于 16。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-or-rebuild-3" title="3 / 3　第三次命中"><img src="assets/diagrams/keep-or-rebuild-3.svg" width="456" height="406" alt="累计三次成本分别二十四和二十二。" /></figure>
<p><strong>第三次命中</strong>每多命中一次，差额改善 6。两次命中节省 12，覆盖了保存费 10。</p>
</div>
</div>
</form>

FAQ 用单次扫描聚合作业说明这一点：支持更多算子不保证每个 MapReduce 作业在 Spark 上都显著更快。

### 6.2 checkpoint：失败后从哪里恢复

普通 cache 丢了还能重算，但如果要跨几十轮宽依赖才能重建，恢复可能很慢。checkpoint 用正常路径的可靠写出，截断这段计算历史。

因此评估一个候选边界，应问：保存的数据量多大？失败时可跳过多少计算？哪些祖先其实仍活着？恢复能并行到什么程度？不能只按“每十轮”或“最大 RDD”机械选择。

论文的自动选择是研究方向，不是已完成的通用策略。其内存保存选项也不等价于 HDFS checkpoint；完整实现与命名差异见课程资料 §5–6。

## 7. 容错范围：配方能恢复结果，但不能恢复不存在的配方

worker 丢失缓存，有稳定输入和 lineage 可补算；driver/scheduler 连同唯一 lineage 都丢失，则不是同一问题。2012 论文明确尚未容忍 scheduler failure，不能拿“RDD 是 resilient”推导整个系统无单点。

同样，某宽依赖下游丢失，不意味着全部上游立即作废。应从所需分区向上检查：存活物化结果、缓存、checkpoint 都可停止回溯；只有缺失且需要的部分继续重算。

<form class="rag-reel" id="rebuild-buckets" tabindex="-1" aria-labelledby="rebuild-buckets-title">
<div class="rag-toolbar">
<strong id="rebuild-buckets-title">丢的是一个输出，重算为什么按行，读取却按列？</strong>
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
<figure class="diagram" id="rebuild-buckets-full" title="全图 · 缺哪行，补哪行"><img src="assets/diagrams/rebuild-buckets.svg" width="456" height="406" alt="两列桶中只重建中间一行，左列三处被读取。" /></figure>
<p><strong>缺哪行，补哪行</strong>M1 重跑产生面向各个目标的桶。为了恢复 D0，只读取每行的第 0 桶。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rebuild-buckets-1" title="1 / 4　一行对应一个生产者"><img src="assets/diagrams/rebuild-buckets-1.svg" width="456" height="406" alt="三个上游任务各产生给 D0 与 D1 的两桶。" /></figure>
<p><strong>一行对应一个生产者</strong>三个 map 任务各产生两个桶。按目标竖读，同一列才是一个下游任务要的输入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rebuild-buckets-2" title="2 / 4　丢了一台机器"><img src="assets/diagrams/rebuild-buckets-2.svg" width="456" height="406" alt="中间一行的两个桶标红。" /></figure>
<p><strong>丢了一台机器</strong>假设它保存 M1 的两桶和 D0 的结果，其余上游输出仍可读。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rebuild-buckets-3" title="3 / 4　先列出读取清单"><img src="assets/diagrams/rebuild-buckets-3.svg" width="456" height="406" alt="左列绿色点标记可用桶，红点标出缺桶。" /></figure>
<p><strong>先列出读取清单</strong>D0 需要 M0、M1、M2 的第 0 桶；其中两桶直接可用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rebuild-buckets-4" title="4 / 4　回溯 M1"><img src="assets/diagrams/rebuild-buckets-4.svg" width="456" height="406" alt="橙色一行重算，左列恢复完整。" /></figure>
<p><strong>回溯 M1</strong>从其可用祖先重跑 M1，然后重建 D0。无需为了这一列再执行 M0 和 M2。</p>
</div>
</div>
</form>

把故障改成只丢 D0、六个桶都在，就不必补任何 map。反过来，若 M1 的父数据也缺，继续向上追。[宽依赖恢复 · 30:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t1800) 讲的是最坏可能，[driver 若失效 · 57:00](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t3420) 则问配方本身还在不在。

与 [Memcached](#/c/mit-6.824-2021/lec/lec17?v=notes) 的对照也有帮助：两者都有缓存，但 Memcached 缓存外部可变数据库结果，必须防止过期回填；RDD 缓存固定版本的纯转换结果，不需要用 delete 把同一版本“更新成新值”。可变权威源若未纳入版本边界，RDD 的简单性同样会消失。

继续学习 [Ray](#/c/mit-6.824-2021/lec/update-ray?v=notes)时，可追问任务粒度、对象依赖、可重算性和控制面的存活条件。Ray 的 Ownership 论文在该专题独立精读；本讲的 RDD 阅读仍限定于 Spark。

## 8. 自测

### 题 1：调用 persist 后，为什么第一次 count 仍然很慢？

<details><summary>答案</summary>

persist 标记保存意图，并未立即执行。第一次 action 仍需读取输入和计算分区，随后才有可复用缓存；后续查询是否更快还取决于分区是否仍在内存。

</details>

### 题 2：一个输出分区读取 A0 与 B0，就一定是 wide 吗？

<details><summary>答案</summary>

不是。共分区 join 可以如此，每个父分区只服务对应的一个输出分区。应检查父分区向子分区的扇出，而非仅数子分区的入边。

</details>

### 题 3：links 与 ranks 使用相同 hash，PageRank 还要通信吗？

<details><summary>答案</summary>

通常要。join 的重新分区可省，但跨源网页指向同一目标的贡献仍须汇聚。hash 对齐没有消除 Web 图的跨分区边，数据放置变化也可能带来读取通信。

</details>

### 题 4：RDD 不可变，为什么每轮 ranks 还能更新？

<details><summary>答案</summary>

更新的是程序变量的指向；每轮生成新 RDD。旧版本不原地变化，lineage 连接不同版本，所以图仍可为 DAG。

</details>

### 题 5：逻辑回归与 PageRank 都有循环，是否都在最后 collect 才开始算？

<details><summary>答案</summary>

不是。论文逻辑回归每轮用 reduce 求梯度，这是 action，当轮就必须计算后才能更新 w。只有纯 transformation 构成的链才会继续延迟到后续 action。

</details>

### 题 6：丢一个宽依赖的输出分区，是不是所有祖先都必须重跑？

<details><summary>答案</summary>

不一定。回溯所需父分区，遇到可用的 shuffle 输出、缓存或可靠 checkpoint 就可复用。长宽依赖链可能扩散重算，但“可能”不是“必然全部重跑”。

</details>

### 题 7：函数每次用新随机种子，还能保证重算得到同一分区吗？

<details><summary>答案</summary>

不能。必须把种子等影响结果的状态纳入配方。论文 sample 按分区保存种子；不可变只读接口不会自动把任意用户代码变成确定性代码。

</details>

### 题 8：links 比 ranks 大，是否应优先给 links 做可靠 checkpoint？

<details><summary>答案</summary>

不一定。links 可以从稳定输入经短链重建，ranks 可能依赖很多轮全局汇聚。缓存价值与故障恢复价值是不同指标，不能只按尺寸判断。

</details>

### 题 9：论文展示 worker 故障恢复，能推出 driver 故障可恢复吗？

<details><summary>答案</summary>

不能。2012 实现明确尚不容忍 scheduler failure。lineage 需要仍然可得；课堂“也许重新连接”的说法属于未核实推测。

</details>

### 题 10：把 HDFS 放进内存，是否就得到与 RDD 同样的性能？

<details><summary>答案</summary>

不一定。文件系统栈、内存复制、校验、反序列化与作业控制开销仍在。论文 Figure 9 专门拆出这些成本；具体收益随算法每字节计算量变化。

</details>

## 迁移题：第二份报表不想要相同的答案

早报统计 ERROR，晚报按服务名统计同一批 ERROR。只保存了早报的总数 3，能否不看错误记录直接交晚报？若只留下 E0，P1 的文件路径却已被当天新日志覆盖，重读四行能修好吗？

<details><summary>展开推演</summary>

总数相同，按服务名的分布仍可以不同；早报成品不能替代明细。E0 能复用，但要补 E1，必须拿到旧版 P1 或等价的可靠中间结果。重读新文件的四行把两天的数据拼在一起：任务可以成功，答案却不再属于原来那一版。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–17:00 | [计算结果还没出现，RDD 里有什么？](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t0000) |
| 17:00–35:00 | [丢一个分区，需要哪些输入才能重算？](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t1020) |
| 35:00–53:00 | [PageRank：每一轮能省掉哪次搬运？](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t2100) |
| 53:00–65:00 | [课后追问：检查点、分区器与恢复](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t3180) |
| 65:00–78:48 | [用反例重新读窄依赖的定义](#/c/mit-6.824-2021/lec/lec16?v=draft&section=t3900) |

## 引用与来源

- 完整课堂、日志与 PageRank 讲解、FaRM 插问和窄依赖争论见[中文译稿](#/c/mit-6.824-2021/lec/lec16?v=draft)。本文的符号化不变量、缓存成本模型与反例为编者推导，不冒充原课堂板书。
- 全文论文精读、全部图表数值、实际接口与版本边界见[课程资料](#/c/mit-6.824-2021/lec/lec16?v=materials)。课堂没展开的逻辑回归、解释器、内存淘汰、性能评估和相关模型集中在那里。
- MIT 6.824 [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-spark.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/spark-faq.txt)，课程自有文字 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；Zaharia 等，[RDD 论文，NSDI 2012](http://nil.csail.mit.edu/6.824/2021/papers/zaharia-spark.pdf)，论文全文译权未确认。
- 自绘图中两分区日志、成本与分桶算例为教学构造；三网页依照 2021 讲义。既定 2026 实验不另加 Spark 作业。
