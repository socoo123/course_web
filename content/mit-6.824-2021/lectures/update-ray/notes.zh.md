---
source: MIT 6.5840 Spring 2026 L18 Ray 讲义与 FAQ；Stephanie Wang 等，Ownership: A Distributed Futures System for Fine-Grained Tasks，NSDI 2021
license: 自主中文学习笔记；MIT 课程自有文字 CC BY 3.0 US，已改写与校注。论文公开全文翻译许可未确认，不转载原页。
status: 完整精读 223 行讲义、105 行 FAQ、16 页论文及附录；实际查看全部图表、代码与公式所在页。无课表视频，不制作课堂译稿；未运行 Ray 或论文实验。讨论限定所读历史方案。
---

# Ray：数组在第二台机器上，为什么第一台宕机会更麻烦？

**你调函数，别人算，结果又被第三个人拿去用。** 现在，负责计算的机器坏了。再试一次似乎就行。换个故障点：数组还好好的，偏偏是你这边坏了。下一位等着这个结果的人该问谁？

2026 年春季 MIT 6.5840 把这个问题放进 Ray 的书面阅读。以下沿用指定的 NSDI 2021 *Ownership* 论文模型；既不是 2021 年 6.824 的第 18 讲，也不是今天的 Ray 使用手册。

## 1. 让数组少跑三趟

两台机器各算出一个 64 MiB 数组，第三台是调用者。加法放在第一个数组旁边，结果留在当地。只计算加法开始前搬运的数组字节，忽略请求、句柄和本地内存复制。**如果先把两个输入都交还给调用者，它又得把几个发回去？** 先猜总量，再播放。数字为自拟。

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

<form class="rag-reel" id="array-hop" tabindex="-1" aria-labelledby="array-hop-title">
<div class="rag-toolbar">
<strong id="array-hop-title">加法明明在左机，左边的输入怎么还要出门？</strong>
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
<figure class="diagram" id="array-hop-full" title="全图 · 先定执行位置，再数搬运"><img src="assets/diagrams/array-hop.svg" width="456" height="406" alt="上排两份数组先回调用者，再发给左机；下排只把右侧数组搬到左侧。" /></figure>
<p><strong>先定执行位置，再数搬运</strong>上排是纯按值路径，两个输入都绕道调用者；下排用引用，虚线只表示控制联系。左机复用当地输入，右机只送一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="array-hop-1" title="1 / 3　按值取回"><img src="assets/diagrams/array-hop-1.svg" width="456" height="406" alt="上排两支箭头从左右两机汇入调用者，计128 MiB。" /></figure>
<p><strong>按值取回</strong>即使两个生产任务并行，若按值交付，调用者仍要收到两份 64 MiB 输入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="array-hop-2" title="2 / 3　再把参数传给加法"><img src="assets/diagrams/array-hop-2.svg" width="456" height="406" alt="上排橙色回路把两份参数又传回左机，总计256 MiB。" /></figure>
<p><strong>再把参数传给加法</strong>假设按值 RPC 不保留远端副本供复用，左机作为加法执行者要收到两份参数。总量是四份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="array-hop-3" title="3 / 3　直接沿依赖送达"><img src="assets/diagrams/array-hop-3.svg" width="456" height="406" alt="下排绿色箭头从右机指向左机，只涉及64 MiB。" /></figure>
<p><strong>直接沿依赖送达</strong>只要当地副本还在，就不必让左边的数组离开。跨机量变为一份；这不是墙钟时间也减为四分之一的保证。</p>
</div>
</div>
</form>

分布式 future 把两个决定拆开：

1. **逻辑决定：** 哪个任务依赖哪个结果。
2. **物理决定：** 在哪执行、什么时候搬数据、哪些副本可复用。

future 是异步计算结果的引用；持有句柄时结果可能尚未产生，也可能已经就绪。结果可以留在远端。调用者先得到句柄，继续提交其他工作；系统等输入就绪再执行消费者。如果消费者与一个输入恰好同机，就可省去该输入的跨机复制。

但省掉复制并非免费：当所有值都按值传走，生产者交付后即可忘记；当其他任务还持有指向它的引用，系统必须知道**谁还需要这个值、谁负责让这个值最终可用、何时可以回收**。本讲的中心就是这份控制状态怎样分布。

## 2. 先分清三种“拥有”

用下面的概念程序固定角色；这是解释用伪代码，不是要求安装运行的 Ray 示例：

```text
P 调用 A
A 调用 B，得到 future x
A 调用 C(x)，得到 future y
```

假设 A、B、C 分别在 W1、W2、W3 上执行：

| 身份 | x 的对应者 | 负责什么 |
|---|---|---|
| owner | 执行 A 的 W1 | 保存 x 的控制元数据，安排 B，追踪使用者，决定回收与恢复 |
| producer / executor | 执行 B 的 W2 | 实际算出 x 的值 |
| 数据所在节点 | 起初通常是 W2 所在节点的 object store | 保存大对象字节；以后可有其他副本 |
| consumer | 执行 C 的 W3 | 使用 x 的值 |

**调用 B 的一方拥有 B 返回的 future；不是执行 B 的一方拥有它。** 这里的 ownership 是运行时协调责任，不是对象字节必须在 owner 内存，更不是可写权限。

如果 C 只是接收普通 future 参数，系统会先解析成值再执行 C；如果 A 传的是论文 API 中的 `shared(x)`，C 收到可继续传递的 future，成为 borrower。后者允许 C 决定接下来调用谁，而不必先读入大数组。

同一个 W3 可以同时借用 x，又因为调用 D 而成为 D 的返回 future z 的 owner。“owner/borrower”是相对于具体对象的关系，不是机器终身固定的角色。

不妨把上面程序最后一行换成 `C(shared(x))`，令 C 再调用 `D(x)` 得到 z。沿着**谁发起调用**找 owner，再沿着**谁在用值**找数据去处，两个方向不能相互替换。

<form class="rag-reel" id="caller-owner" tabindex="-1" aria-labelledby="caller-owner-title">
<div class="rag-toolbar">
<strong id="caller-owner-title">D 还没完成就失败，谁重提 D？</strong>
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
<figure class="diagram" id="caller-owner-full" title="全图 · 不要沿参数找主人"><img src="assets/diagrams/caller-owner.svg" width="456" height="406" alt="W1 上 A 提交 B 和 C，W3 上 C 借 x 并提交 D，因此 W3 拥有 z。" /></figure>
<p><strong>不要沿参数找主人</strong>x 一路用到 D，但发起 D 的是 C。若 W3 存活，负责重提 D 的是 W3，不是算出 x 的 W2，也不是最早拿到 x 句柄的 W1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="caller-owner-1" title="1 / 3　A 调 B"><img src="assets/diagrams/caller-owner-1.svg" width="456" height="406" alt="A 指向 B，边标 x，W2 产出 x 的值。" /></figure>
<p><strong>A 调 B</strong>x 是 B 返回的 future。W2 执行，W1 保存控制状态，值不必经过 W1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="caller-owner-2" title="2 / 3　A 让 C 作选择"><img src="assets/diagrams/caller-owner-2.svg" width="456" height="406" alt="A 新增指向 C 的边，W1 同时拥有 x 和 y。" /></figure>
<p><strong>A 让 C 作选择</strong>这里特意传 shared(x)。C 拿到句柄，可以在读入大对象前决定下一步。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="caller-owner-3" title="3 / 3　C 调 D"><img src="assets/diagrams/caller-owner-3.svg" width="456" height="406" alt="C 新增指向 D 的边，W3 既借 x 又拥有 z。" /></figure>
<p><strong>C 调 D</strong>把 D 当作普通值消费者。C 发起调用、得到 z，也承担了相应的恢复责任。</p>
</div>
</div>
</form>

## 3. task 与 actor：能保留状态，便多了一笔恢复债务

普通任务接收参数并产生结果。actor 则是可被多次调用、在调用之间保留本地状态的计算实体：模型 actor 可让权重留在 GPU，路由 actor 可累积一批请求后再发送。actor 的结果仍可以是不可变对象；**actor 内部状态可变，不等于 object store 的对象可原地变更。**

actor 构造调用也有 owner；系统把 actor 固定到一个 worker，其租用资源保持到 actor 不再被引用。论文保证对**同一调用者**按提交顺序执行 actor 任务，不应扩写为多个调用者共享一条全局先来先服务顺序。

反例：Counter 每调用一次就加一。worker 崩溃后重新运行构造函数，只会创建初始 Counter，不会自动找回崩溃前的 100。要恢复这个 100，需要应用状态的持久化、检查点或专门重放机制。Ownership 提供定位、检测、重启的基础设施，论文没有给任意 actor 状态提供透明恢复。

## 4. 为什么按 caller 分片，而不直接 hash 对象 ID

中央表可记录每个 future 的任务、使用者、位置与值。它容易决定谁来恢复，却也让每次任务提交、引用登记、结果查询经过中央服务。对执行几毫秒的任务，一次额外往返已占相当比例。

按对象 ID 散列可分摊容量与吞吐，却未必减少关键路径：新任务仍要去远程 shard 登记。Ownership 则利用程序结构：caller 创建 future，又常常把它交给下一任务，因此把元数据放在 caller 能把最常见的同步写变成本地写。

这是**同步但本地**，不是“完全不用记录”。owner 仍保存足够状态；有借用、远端调度和数据搬运时仍有通信。

### 4.1 一个简单成本模型

设用户计算时间为 t，每任务额外控制成本为 h，忽略排队与重叠时，计算占比为

$$
\eta=\frac{t}{t+h}.
$$

当 t 很大，减少一点 h 意义有限；当 t 与 h 同量级，控制面设计直接决定有效利用率。这是编者模型，不是论文测量值。它解释的是为什么本论文关注细粒度任务，而不能据此预言任意程序的实际加速比。

代两个数：若控制成本为 1 ms，计算为 9 ms，有效占比为 9/10；拆成 9 个各算 1 ms 的小任务，且每个都付 1 ms，合计占比降到 9/18。并行也许能缩短等待，但没有消灭多出的 8 ms 控制工作。这两种指标要分开。

### 4.2 分片能力仍受程序提交结构约束

若所有任务都由一个 driver 产生，该 driver 仍有提交吞吐上限。增加 worker 不会使单线程控制逻辑自动并行。程序可以把控制逻辑下放给多个嵌套任务，各自创建和管理一组 futures，才会自然形成多个 ownership 分片。

进一步，若多个子任务都借用同一大输入，不能让每个子任务再调用都回根 owner 增减一次全局计数；否则提交扩展了，计数仍集中。这正是分层引用计数需要和嵌套任务一起设计的原因。

## 5. 第一个不变量：发出任务以前，owner 必须知道它去哪里

future 可以先于结果甚至先于最终放置位置存在。消费者没拿到值时，无法自行判断“生产者慢”“还在排队”“生产者已经死亡”。因此需要一个明确的恢复协调者。

安全要求是：**先记下下一站在哪里，再向它转交任务或请求。** 否则一旦转交后失联，恢复者甚至不知道该向谁询问。

owner 向 scheduler 请求资源；scheduler 可能授予 worker，也可能建议另一个节点。owner 先更新本地位置，再继续联系下一站或向 worker 派发。这样每一次转交都不会脱离 owner 的视野。

<form class="rag-reel" id="dispatch-track" tabindex="-1" aria-labelledby="dispatch-track-title">
<div class="rag-toolbar">
<strong id="dispatch-track-title">S1 拒绝申请，为什么不能顺手把任务转给 S2？</strong>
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
<figure class="diagram" id="dispatch-track-full" title="全图 · 让 owner 始终跟得上"><img src="assets/diagrams/dispatch-track.svg" width="456" height="406" alt="S1 建议问 S2，A 记 S2 后申请，得到 W 的租约，记 W 后才派发。" /></figure>
<p><strong>让 owner 始终跟得上</strong>S1、S2 是两台调度器，W 是最终执行进程。每次下一站都由 A 先记录；箭头表示交互次序，不按网络时延绘制。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dispatch-track-1" title="1 / 4　第一次申请"><img src="assets/diagrams/dispatch-track-1.svg" width="456" height="406" alt="A 向 S1 申请，S1 返回 S2 的位置。" /></figure>
<p><strong>第一次申请</strong>A 是 owner，先联系 S1。S1 不接单，告诉 A 可以试哪一站。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dispatch-track-2" title="2 / 4　改投第二站"><img src="assets/diagrams/dispatch-track-2.svg" width="456" height="406" alt="A 一列出现记 S2 的方块，后有向 S2 的箭头。" /></figure>
<p><strong>改投第二站</strong>收到重定向，A 先将待处理任务的位置记为 S2，再发出资源申请。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dispatch-track-3" title="3 / 4　接收资源租约"><img src="assets/diagrams/dispatch-track-3.svg" width="456" height="406" alt="S2 回复 W 的租约，A 本地写入 W。" /></figure>
<p><strong>接收资源租约</strong>S2 把 W 租给 A。A 把位置从 S2 更新为 W，这次本地修改还不是任务派发。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dispatch-track-4" title="4 / 4　最后才发"><img src="assets/diagrams/dispatch-track-4.svg" width="456" height="406" alt="A 向 W 发送任务，箭头出现在记 W 方块之后。" /></figure>
<p><strong>最后才发</strong>派发直接从 A 到 W。假如此后 W 失败，A 的待完成任务记录已经指向了它。</p>
</div>
</div>
</form>

**反例：** 表里还写 A 节点，但任务已经被直接转发到 B；A 随后失效，owner 可能错误地把 B 上的运行任务当作失败。先派发、以后异步补位置，会把故障判定变成猜测。

不要把这个约束套到所有字段：大对象副本的位置可异步更新。读者找错位置时可以询问该节点并重新查找；而任务位置用于判断谁失败和谁应重跑，约束更强。论文所谓元数据一致性，首先指元数据与实际执行状态对应，并不是在这里提出新的副本读写一致性模型。

scheduler 的资源租约也不等于旧方案的“每任务存活租约”：前者使 owner 获得一段时间内直接向 worker 发任务的资格；后者用租约过期协调失败判断。论文用 Ownership 替换旧故障协调方式，仍然使用资源租约。

用[论文图 8 的往返预算](#/c/mit-6.824-2021/lec/update-ray?v=materials&section=rtt-path)算一遍：首次调度和复用 worker，哪条更短？

## 6. 第二个不变量：本地不用了，不等于全局没人用了

设 A 创建 x，借给 C；C 又把 x 借给 D。现在 A 删掉自己的变量，C 返回，但 D 仍在执行。若只看 A 的本地引用数，x 会被过早释放。

需要追踪的不是一个进程里的变量数量，而是：

- 本地仍可访问的引用；
- 已提交、尚未完成的依赖任务；
- 继续持有引用的 borrowers；
- 包含该 future 的其他在作用域内的嵌套 futures。

可以把值回收的必要条件概括为：**没有任何活的使用路径再要求保留该值。** 这不是把“所有任务已返回”当作判据：actor 可能把借来的引用放进状态，子任务返回后也可能还有它提交的任务在运行。

分层方案让 borrower 在本地记录继续分发的关系。回收时，若 C 已无本地引用和待完成任务，它把仍需追踪的 borrower 集合交回 owner；owner 继续追踪 D。C 的完成消息不是“全世界不再使用 x”的证据。具体树的合并、死亡通知和消息搭载见[课程资料 §5](#/c/mit-6.824-2021/lec/update-ray?v=materials)。

<form class="rag-reel" id="borrow-tree" tabindex="-1" aria-labelledby="borrow-tree-title">
<div class="rag-toolbar">
<strong id="borrow-tree-title">中间的 C 返回了，谁还知道 D 在用？</strong>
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
<figure class="diagram" id="borrow-tree-full" title="全图 · 看集合而非调用栈"><img src="assets/diagrams/borrow-tree.svg" width="456" height="406" alt="A 经 C 借给 D，C 移交 D 后 A 直接跟踪 D，最终两者都放下句柄。" /></figure>
<p><strong>看集合而非调用栈</strong>假设 A 已放下本地句柄。C 转借后可以在本地使用结束时把 D 交给 A 跟踪；直到 D 也报告结束，这条路径才清空。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="borrow-tree-1" title="1 / 4　第一条借用"><img src="assets/diagrams/borrow-tree-1.svg" width="456" height="406" alt="A 的集合起初只有 C。" /></figure>
<p><strong>第一条借用</strong>A 只需先记录直接借用者 C。图中箭头表示追踪，未必有额外单独的网络消息。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="borrow-tree-2" title="2 / 4　发生转借"><img src="assets/diagrams/borrow-tree-2.svg" width="456" height="406" alt="跟踪链由 A 到 C 再到 D。" /></figure>
<p><strong>发生转借</strong>C 把引用传给 D。D 使用期间，A 仍然通过 C 得知这条路径没有清空。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="borrow-tree-3" title="3 / 4　缩短一层"><img src="assets/diagrams/borrow-tree-3.svg" width="456" height="406" alt="C 退出，A 直接跟踪 D。" /></figure>
<p><strong>缩短一层</strong>C 的本地使用结束，向 A 交回自己的借用者集合。A 删除 C 并合入 D；不是让 C 自己抹掉 D。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="borrow-tree-4" title="4 / 4　清空这一支"><img src="assets/diagrams/borrow-tree-4.svg" width="456" height="406" alt="A 的跟踪集合变空，C 与 D 已退出。" /></figure>
<p><strong>清空这一支</strong>D 不再使用且没有下游，向 A 报告后，这条借用路径清空。仍须检查其他引用、在途任务和嵌套关系。</p>
</div>
</div>
</form>

### 6.1 值与配方有不同寿命

假设 y=C(x) 已算好，活跃代码只使用 y，不再使用 x。x 的大块内存可以释放；但若 y 的副本以后丢失，重算 y 还要重算 x。因此 x 的 lineage 可能仍需保留。

系统为此有两笔账：

1. **值使用关系：** 现在谁还需要物化数据。
2. **lineage 使用关系：** 将来谁的重建还需要这个配方。

后者在依赖任务的 **Task 记录被回收**时才减少，不是在依赖任务刚执行完成时就减少。若把两者合成一个计数，就会在“无限保留大数据”和“过早删掉恢复配方”之间犯错。

`Release` 也不等于立即擦除：它让大对象可被淘汰；空闲内存里的副本仍可能帮助后续恢复。

<form class="rag-reel" id="value-lineage" tabindex="-1" aria-labelledby="value-lineage-title">
<div class="rag-toolbar">
<strong id="value-lineage-title">回收了 x 的内存，怎么还知道重算什么？</strong>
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
<figure class="diagram" id="value-lineage-full" title="全图 · 中间一列最重要"><img src="assets/diagrams/value-lineage.svg" width="456" height="406" alt="三列依次为 C 运行、只留 y、y 也释放，x 的值比配方提前一列可释放。" /></figure>
<p><strong>中间一列最重要</strong>假设 x、y 都是大对象，只有 y 还活跃，且它的 Task 记录还需 x。x 可从内存腾出，B 的任务描述仍留着。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="value-lineage-1" title="1 / 3　计算正在用"><img src="assets/diagrams/value-lineage-1.svg" width="456" height="406" alt="第一列同时固定 x 和保留 B 的配方。" /></figure>
<p><strong>计算正在用</strong>C 尚未完成。x 的使用路径仍在，B 的配方也被 y 的重建路径需要。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="value-lineage-2" title="2 / 3　C 完成，y 继续被用"><img src="assets/diagrams/value-lineage-2.svg" width="456" height="406" alt="第二列值可淘汰、配方保留。" /></figure>
<p><strong>C 完成，y 继续被用</strong>假设 x 没有其他本地或远端使用者，可解除固定。若此后 y 丢失，仍可能得先重建 x。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="value-lineage-3" title="3 / 3　清理 y 的记录"><img src="assets/diagrams/value-lineage-3.svg" width="456" height="406" alt="第三列 x 的值可淘汰，B 的配方也可删除。" /></figure>
<p><strong>清理 y 的记录</strong>只有等 y 的任务描述也可回收，且没有其他依赖，相关的 lineage 计数才归零。</p>
</div>
</div>
</form>

## 7. 第三个不变量：等待者必须有活着的恢复责任人

### 7.1 executor 或对象副本丢失，owner 仍活着

回到 W1=A、W2=B、W3=C 的例子。若 W2 所在节点失效，x 的 owner W1 仍知道 B 的调用描述：

1. 先找可用的 secondary copy，能提升为 primary 就复用。
2. 没有副本则重跑 B。
3. B 的输入也丢了，就沿 lineage 递归恢复所缺输入。

如果只是 W3 的 C 失败，y 的 owner W1 重提 C；不应因为“C 用过 x”就无条件重跑全部祖先。仍在的值和内联参数都是回溯的停止边界。

### 7.2 owner 丢失，存在副本也不够

若 W1 死了，C 手里的 x 句柄仍指向旧 owner。即使 W2 上还有数据，谁能保证以后数据丢失时还有人恢复？谁掌握完整使用者与任务状态？本方案不让任何 borrower 随意接任 owner。

它选择 **fate sharing（命运共享）**：与失败 owner 相关的对象、未完成任务及持有引用者一同失效，资源被回收。上层 P 的 owner 机制重新提交 A；新 A 再创建 B、C，从而建立指向新 owner 的新引用关系。

这里容错的意思不是“每个旧句柄永远能继续使用”，而是通过使失去恢复责任人的计算退出，再由仍活着的祖先重建，使应用继续前进。代价是故障影响范围可能比原先坏掉的进程更大。

<form class="rag-reel" id="who-failed" tabindex="-1" aria-labelledby="who-failed-title">
<div class="rag-toolbar">
<strong id="who-failed-title">一块内存消失和一张责任表消失，代价相同吗？</strong>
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
<figure class="diagram" id="who-failed-full" title="全图 · 故障点决定重试起点"><img src="assets/diagrams/who-failed.svg" width="456" height="406" alt="故障分别落在 B 的执行者和 A 的 owner 表上，对应重做 B 或由 P 重做 A。" /></figure>
<p><strong>故障点决定重试起点</strong>先后两幅故障图各自从正常状态出发。W2 丢失时可由 W1 找副本或重算；W1 丢失时旧引用的持有者随之退出，由 P 重提 A。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="who-failed-1" title="1 / 3　先标控制关系"><img src="assets/diagrams/who-failed-1.svg" width="456" height="406" alt="P 到 A，A 再分别指向 B 和 C。" /></figure>
<p><strong>先标控制关系</strong>P 持有 A 的调用信息，A 控制 x 和 y。这里 C 持有 x 的句柄。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="who-failed-2" title="2 / 3　只丢执行节点"><img src="assets/diagrams/who-failed-2.svg" width="456" height="406" alt="W2 打叉，W1 仍在，由它重算 B。" /></figure>
<p><strong>只丢执行节点</strong>本例假设 x 没有可用副本。W1 仍有 B 的描述，可另找节点重算，C 等输入即可。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="who-failed-3" title="3 / 3　改成只丢 owner"><img src="assets/diagrams/who-failed-3.svg" width="456" height="406" alt="W1 与持有旧引用的 C 打叉，P 重新发起 A。" /></figure>
<p><strong>改成只丢 owner</strong>不是先丢 W2 再丢 W1。即使 x 的字节尚在，旧的恢复责任已断；C 随之退出，P 重新提交 A。</p>
</div>
</div>
</form>

### 7.3 反例：把 future 返回给祖先

A 把自己拥有的 future x 返回给 P，P 就成为 borrower。A 的 worker 失败时，P 也可能需要 fate-share；影响并不总局限于“向下杀一棵子树”。不能把调用树与对象共享关系视为完全相同的树。

重建最终依赖有存活祖先可重新发起工作。论文明确整个应用与 root driver 命运共享；它没有通过递归无限向上恢复来消除 driver 边界。

## 8. 与 Spark 对照：继承 lineage，改变控制结构

| 问题 | 2012 RDD / 已学 L16 | 本文 Ownership 方案 |
|---|---|---|
| 主要表达单位 | 分区集合上的粗粒度转换 | 动态任务、单个返回对象、actor |
| 何时创建后续计算 | driver 构造转换和触发 action | 执行中的任务也可继续调用子任务 |
| 数据依赖 | RDD/分区之间的转换关系 | future 参数与创建该对象的任务 |
| 可重算状态 | 缓存分区可由确定输入与 lineage 重建 | 对象可由保留的任务描述与依赖重建 |
| 控制面生存问题 | 论文实现尚不容忍 scheduler failure | owner 失败通过 fate sharing 和祖先重放处理，root driver 仍是边界 |
| 状态表达 | 新 RDD 版本，而不是任意原地修改 | 共享对象不可变；actor 可持本地可变状态，但状态恢复另议 |
| 内存责任 | 缓存、shuffle、checkpoint 各有角色 | primary pin、secondary cache、分布式值计数及 lineage 计数分别管理 |

不要把 Spark 的“窄/宽依赖”直接拿来分类 Ray 的每个函数；也不要把 Ray 能动态建任务图解释成“任何细粒度状态变化都能靠 lineage 还原”。两者都需要保存重算所必需的输入和配方，且都不自动把任意外部副作用变成 exactly-once。

更完整的 RDD 粒度与 checkpoint 讨论见 [L16 课程笔记 §3–7](#/c/mit-6.824-2021/lec/lec16?v=notes)、[课程资料 §4–6](#/c/mit-6.824-2021/lec/lec16?v=materials)。

## 9. 用三个反例检查恢复承诺

**反例一：任务向银行发出扣款，然后崩溃。** 重跑可能再次扣款。论文假设可安全重执行的幂等计算，不提供跨外部系统的去重或提交协议；需要应用自己的事务、日志或幂等设计。

**反例二：任务每次抓取一个正在变化的网页。** 保存 URL 不等于保存输入版本。即使没有重复扣款，也不保证重算结果与第一次相同；应用必须决定何种重放语义可以接受。

**反例三：actor 将借来的 x 放进长期状态，随后 x 的 owner 死亡。** 引用计数可以追踪这种保存，但论文透明 owner 恢复的论证要求 actor 不在本地状态中保存 borrowed DFuts。**能安全追踪与回收，不等于能自动重建任意状态依赖。**

因此读到“最终 get 会返回”时，要同时带上失败模型、任务重执行假设、存活恢复根以及所支持的共享模式。论文为需要的应用提供透明对象恢复选项，不是一项无条件适用于全部 Ray 程序的保证。

## 10. 自测

### 题 1：A 调用 B，B 在另一台机器创建大数组 x。谁是 x 的 owner？

<details><summary>答案</summary>

执行 A 的 worker。B 是生产者，B 所在节点的 object store 通常保存 primary；三种身份可以分离。

</details>

### 题 2：Router 只想选模型，为什么还要 SharedDFut？

<details><summary>答案</summary>

普通 future 参数会在执行 Router 任务前隐式解析成值；first-class future 允许 Router 接收并转发句柄，避免把大图像搬进 Router 再搬出。这里是论文抽象 API，不能直接当作现代 Python 方法名。

</details>

### 题 3：对象位置可以异步更新，为何任务位置不能一律如此？

<details><summary>答案</summary>

旧对象位置可在读取时查询和纠正；任务位置还用于失败判定。若任务已转到 B 而表里仍是 A，A 失败可导致错误重试。owner 在每次转交前本地同步记下下一位置。

</details>

### 题 4：C 借用 x 后再交给 D，C 返回就能回收 x 吗？

<details><summary>答案</summary>

不能。D 可能还在使用。需要保留/转交 borrower 跟踪；C 无本地引用并不说明整个借用树已经空了。

</details>

### 题 5：x 当前没人读取，但 y 的 lineage 依赖 x，应永远 pin x 吗？

<details><summary>答案</summary>

不用把值与配方混为一谈。x 的值可以释放，x 的任务描述则按 lineage 计数保留，直到依赖它且可能重跑的任务记录都被回收。

</details>

### 题 6：C 调用 D 得到 z，D 的 worker 失败，谁重提 D？

<details><summary>答案</summary>

执行 C 的 worker 是 z 的 owner；它仍活着时负责重提 D。不是最初创建 x 的 A，也不是任何等待 z 的进程抢着重跑。

</details>

### 题 7：B 的节点死亡，与 A 的 worker 死亡，处理一样吗？

<details><summary>答案</summary>

不一样。前者丢 executor/值，但 owner A 可协调复用副本或重算。后者丢失管理 x、y 的元数据，触发 fate sharing，由 A 的上级重建 A 及相关计算。

</details>

### 题 8：重启 actor 构造函数，就能还原计数器与待处理请求队列吗？

<details><summary>答案</summary>

不能。重启只恢复 actor 的存在与初始构造；可变业务状态需要额外恢复设计。论文视频应用的 Redis checkpoint 是应用层方案，不是给所有 actor 自动拍快照。

</details>

### 题 9：ownership 分散在 worker，就能让一个 driver 无限提交任务吗？

<details><summary>答案</summary>

不能。控制逻辑仍集中时会受 driver 吞吐限制。嵌套任务分散提交、first-class futures 分散借用，以及分层计数共同帮助扩展。

</details>

### 题 10：4400 多万状态的模型检查证明了今天 Ray 所有 actor 恢复吗？

<details><summary>答案</summary>

没有。附录 B 只报告有限深度与数量的抽象模型检查，且明确排除 first-class futures 和 actors；也不是对现代实现源码的端到端证明。

</details>

### 迁移题：把 Router 移到另一台机器，能保证省掉一次传图吗？

<details><summary>先看参数类型，再看机器</summary>

不能。若参数是普通 DFut，调用 Router 前便会解析成图像值；Router 再把值送给模型，仍可能中转。若按论文的 first-class future 传递，Router 可以只选择模型、继续传句柄。实际跨机量还取决于模型与图像的放置、缓存命中及是否存在重算。检查 Figure 15(a) 的去借用消融时，先说明究竟改了哪条数据路径，再解释尾部时延。

</details>

## 引用与来源

- Stephanie Wang、Eric Liang、Edward Oakes、Ben Hindman、Frank Luan、Audrey Cheng、Ion Stoica，**Ownership: A Distributed Futures System for Fine-Grained Tasks**，NSDI 2021，[指定 PDF](https://pdos.csail.mit.edu/6.824/papers/ray.pdf)。核心机制依次对应 §2、§3、§4.1–4.3、附录 A–B；研究测量与书面独有细节见[课程资料](#/c/mit-6.824-2021/lec/update-ray?v=materials)。本文公式、反例和比较表为自主讲解。
- MIT 6.5840 Spring 2026，[L18 课表](https://pdos.csail.mit.edu/6.824/schedule.html)，2026-04-23，讲师标记 fk；[讲义](https://pdos.csail.mit.edu/6.824/notes/l-ray.txt)、[FAQ](https://pdos.csail.mit.edu/6.824/papers/ray-faq.txt)。课程自有文字依据[首页](https://pdos.csail.mit.edu/6.824/index.html)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 改写，技术含混处以论文具体协议校注；不是视频讲授记录。
- PDF 不是《Ray: A Distributed Framework for Emerging AI Applications》（OSDI 2018）；后者只是本文文献 [34]。本讲是 2021 课程站的 **2026 Updates**，不重编号为 2021 L18。
- 六组分帧图根据论文与讲义自主设计。未执行 Ray、论文基准或固定课程实验。
