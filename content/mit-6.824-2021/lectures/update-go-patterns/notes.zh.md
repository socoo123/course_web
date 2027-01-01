---
source: Russ Cox，Patterns and Hints for Concurrency in Go，MIT 6.5840 Spring 2026；对照 MIT 6.824 Spring 2021 的 78 页幻灯片与 L10 正文
license: 自主中文笔记、推演与图解。两版课件归 Russ Cox 等原权利人，课程网站许可不自动适用于嘉宾课件。
status: 对读 2026 课件 73 页与 2021 课件 78 页。下文按代码静态推演，算例为自拟，未运行 Go 或课程实验；CACM 指定文章仅链接。
---

# Go patterns：从旧模式中看清新的同步示例

两台服务器各领了最后一个任务。你关上 `work`，让调度者调用一次 `runtime.Gosched()`。现在能把结果交给下一阶段了吗？

先从接收者看：关闭能告诉它以后没有新任务。再从发送者看：**哪条消息反过来证明最后一次 `call` 已返回？** 若一条也找不到，调度者可能在工作完成前往下走。先看两版对照，再沿任务、事件、回复各追一次。

## 1. 先保留四个模式，再定位变化

并发程序最值得解释的仍是三件事：**状态归谁管理，哪一次通信证明了什么，每个执行流怎样结束。** 2026 版仍使用发布／订阅、工作调度、复制服务客户端、协议复用器这四个模式。它没有把旧模式替换成另一套并发框架。

| 主题 | 2021 PDF | 2026 PDF | 阅读位置 |
|---|---|---|---|
| 状态放进控制流，goroutine 保存解析进度 | 4–20 | [3–19](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p03) | [L10 笔记 §1](#/c/mit-6.824-2021/lec/lec10?v=notes)；本页 §4 说明修订 |
| 发布／订阅、慢消费者、队列排空 | 21–36 | [20–35](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p20) | [L10 笔记 §4–5](#/c/mit-6.824-2021/lec/lec10?v=notes)；本页 §4 核对排空条件 |
| 调度与资源上界、动态 worker、重试 | 37–62 | [36–58](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p36) | [L10 笔记 §2–3](#/c/mit-6.824-2021/lec/lec10?v=notes)；本页 §2–3 展开改动 |
| 多副本尝试与结果缓冲 | 63–69 | [59–65](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p59) | [L10 笔记 §3、§7](#/c/mit-6.824-2021/lec/lec10?v=notes)；本页 §5 核对 timer 标注 |
| 用 tag 匹配请求与回复 | 70–75 | [66–71](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p66) | [L10 笔记 §6](#/c/mit-6.824-2021/lec/lec10?v=notes)；本页 §6 说明片段边界 |

表内页码均为 PDF 的物理页码。2021 第 1–2 页是重复标题，第 78 页为 `BLANK CODE`；页数减少不等于删掉了一个模式。

## 2. 真正新增的反例：让出 CPU 不等于同步

2026 第 44–47 页增加了一段完整的错误示范与修正。它在“一台服务器一个 worker”的版本中，让所有 worker 共享整数 `done`：

- 每个 worker 读完 `work`、结束任务循环后执行一次 `done++`。
- 调度者发完任务、关闭 `work`，然后重复检查 `done < len(servers)`。
- 等待循环中调用 `runtime.Gosched()`，让其他 goroutine 有机会运行。

把[轮询版 · 第 44 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p44)中的 `done` 圈出来。先查[读与写 · 第 45 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p45)，再查[两次写 · 第 46 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p46)，即使结果碰巧正确，这两处也要分别解释。

### 为什么关闭 `work` 还不够？

关闭任务输入表示**以后没有新任务**。worker 还可能正在执行最后一次 `call`，尚未走到计数语句。关闭事件并不是 worker 向调度者发出的“我已完成”确认。

`Gosched` 同样只涉及调度，不会把无锁的共享整数变成受保护状态。这里有两类冲突，幻灯片分别给出了 race detector 报告：

| 页面 | 冲突 | 缺少的保证 |
|---|---|---|
| 45 | worker 写 `done`，调度者读 `done` | 读写之间的同步关系 |
| 46 | 两个 worker 同时更新 `done` | 增量更新的互斥或原子性 |

最小反例是两个 worker 都完成了，却不能保证计数体现两个完成事件；自增丢更新的具体交错见 [L2 笔记 §2](#/c/mit-6.824-2021/lec/lec02?v=notes)。即使碰巧得到正确计数，无同步读取仍不能因为“已经让别人运行过”而被证明正确。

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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="go-done-race" tabindex="-1" aria-labelledby="go-done-race-title">
<div class="rag-toolbar">
<strong id="go-done-race-title">两个 worker 都离开循环，done 一定等于 2 吗？</strong>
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
<figure class="diagram" id="go-done-race-full" title="全图 · 重叠的更新"><img src="assets/diagrams/go-done-race.svg" width="456" height="406" alt="甲乙各读零，各写一，最后共享值仅为一" /></figure>
<p><strong>重叠的更新</strong>把自增拆成读、算、写，便能画出一种丢更新的交错。这不是预测带竞争程序只会出现这一种结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-done-race-1" title="1 / 4　甲先读"><img src="assets/diagrams/go-done-race-1.svg" width="456" height="406" alt="甲从中间的共享整数读取零" /></figure>
<p><strong>甲先读</strong>甲刚处理完最后一个任务，读到零。先让它停在写回之前。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-done-race-2" title="2 / 4　乙也读"><img src="assets/diagrams/go-done-race-2.svg" width="456" height="406" alt="两条读取箭头指向不同 worker，值均为零" /></figure>
<p><strong>乙也读</strong>甲尚未写回，乙也读到零。两人手里各有一份旧值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-done-race-3" title="3 / 4　甲写回"><img src="assets/diagrams/go-done-race-3.svg" width="456" height="406" alt="甲向中间写回一" /></figure>
<p><strong>甲写回</strong>甲把自己的计算结果写回。此时乙的局部计算不会自动变成二。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="go-done-race-4" title="4 / 4　乙覆盖"><img src="assets/diagrams/go-done-race-4.svg" width="456" height="406" alt="乙也写入一，完成两个任务循环却只留下一个增量" /></figure>
<p><strong>乙覆盖</strong>乙再写一。即使此后调度者一直让出 CPU，也没有第三个 worker 补这次计数。</p>
</div>
</div>
</form>

### 修正的重点是确认协议

[一人一次确认 · 第 47 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p47)把整数改成 channel：每个 worker 在任务循环之后发送一次完成消息，调度者接收与固定服务器数相同的消息数。这个正确版本的基本结构在 2021 第 51 页已经存在；2026 新增的是到达它之前的共享计数反例，以及两个冲突的区分。

设固定 worker 数为 $N$，调度者已收到 $k$ 条完成消息。需要维护的不变量是：

> $k$ 等于已经被调度者确认完成任务循环的 worker 数；每个 worker 恰好贡献一次确认。

由此逐步推理：

1. 一个 worker 的所有 `call` 返回后，它才离开任务循环并发送确认。
2. 调度者接收到这条确认，才能依赖该 worker 在发送之前完成的工作。
3. 收齐 $N$ 条，说明所有固定 worker 都已完成任务循环；不再通过轮询共享计数猜测完成。

这证明的是工作到达了约定的完成点，不必声称接收消息的瞬间，发送者连函数返回和运行时收尾都已结束。

### 为什么没有重新引入旧死锁？

这里的确认位于 **worker 整个任务循环之后**。worker 在输入关闭前仍能继续接任务，调度者可以先发完再统一收确认。

一旦改成“每完成一个任务就发确认”，情况就不同了：worker 可能先卡在 `done` 上，调度者又卡在发送下一个任务上。把[移动发送点 · 第 49 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p49)和[互等的两份栈 · 第 50 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p50)放在一起看。**消息类型仍叫 `bool`，消息的计数单位却已经从 worker 变成 task。**

<form class="rag-reel" id="go-work-cycle" tabindex="-1" aria-labelledby="go-work-cycle-title">
<div class="rag-toolbar">
<strong id="go-work-cycle-title">为什么把 done 挪进循环，两个任务就能卡住？</strong>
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
<figure class="diagram" id="go-work-cycle-full" title="全图 · 两次发送碰头"><img src="assets/diagrams/go-work-cycle.svg" width="456" height="406" alt="任务零交接后两端都要发送，改版先收确认再派一" /></figure>
<p><strong>两次发送碰头</strong>红色是原方案的死锁；绿线起改看另一版程序，调度者同时允许接收完成消息。不是指死锁能自行恢复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-work-cycle-1" title="1 / 4　刚派完第一单"><img src="assets/diagrams/go-work-cycle-1.svg" width="456" height="406" alt="蓝线从调度者到 worker 交出零号任务" /></figure>
<p><strong>刚派完第一单</strong>调度者发 0，唯一的 worker 接走。此时还有 1 没派，调度者按原计划只想继续发。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-work-cycle-2" title="2 / 4　下一句都要发"><img src="assets/diagrams/go-work-cycle-2.svg" width="456" height="406" alt="任务一的发送与零号完成的发送相互阻塞" /></figure>
<p><strong>下一句都要发</strong>worker 做完 0，必须先报完才会再接。调度者必须发完 1 才会收。两条通道此刻都没有接收者。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-work-cycle-3" title="3 / 4　重排等待顺序"><img src="assets/diagrams/go-work-cycle-3.svg" width="456" height="406" alt="改版绿色箭头先从 worker 回到调度者" /></figure>
<p><strong>重排等待顺序</strong>从同一个起点改写：调度者 select 在发送和收确认之间选择。先接走完成 0，并把计数变为 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="go-work-cycle-4" title="4 / 4　再派剩下的"><img src="assets/diagrams/go-work-cycle-4.svg" width="456" height="406" alt="任务一接着向右发送，最后还欠一个确认" /></figure>
<p><strong>再派剩下的</strong>worker 现在可以接 1。派完关闭输入，补收一条确认，已在派发中收到的那条不能重复计数。</p>
</div>
</div>
</form>

三种改动分别切断了哪条等待？[同时收发 · 第 51 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p51)让调度者有机会先接；[单独派发 · 第 52 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p52)让另一条执行流随时可接；[为整批留空间 · 第 53 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p53)消除了派发阶段对即时接收的要求。若任务还可能失败，必须再问一遍「谁会发送」：[推迟关闭 · 第 56 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p56)之后，最后一次发送可能来自 worker，而不再来自初次派发者。

### channel 与锁的权衡

该修正把“完成事件”和等待点直接对应起来，省去共享计数及忙等。若完成状态本来就是一组需要统一保护的数据，使用锁及合适的等待机制也很自然，见 [L2 笔记 §3](#/c/mit-6.824-2021/lec/lec02?v=notes)。2026 第 73 页同时保留了“清楚时用 mutex”和“组合 goroutine、channel、mutex”的建议；新加入的通信提示不是禁用共享内存的规则。

## 3. 删除的是旧循环变量演示，不是全部竞争

2021 第 41–46 页用闭包捕获循环变量展示竞争，再演变出参数传值与 `task := task`。2026 第 39–43 页改用 `for task := range numTask`，不再重复那组修正；第 64 页的副本索引循环也改成 `for id := range c.servers`，没有旧版的 `id := id`。

对照[新版循环 · 第 39 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p39)和[先领后启动 · 第 41 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p41)。这与 Go 1.22 的两个实际变化相符：循环声明的变量逐迭代独立，以及允许对整数使用 `range`。具体语言版本边界已有 [L10 笔记 §7](#/c/mit-6.824-2021/lec/lec10?v=notes)，不能反过来把 2021 课堂写成当时已经具有这些语义。

关键是**循环声明**：按 Go 1.22 或更新语言版本编译的包中，`for task := range numTask` 每轮得到不同的变量，整数上界为 3 时值为 0、1、2。若先在外声明 `task`，再写 `for task = range numTask`，仍是在给同一个变量赋值。不要只看机器装了哪一版工具链；还要看包采用的语言版本（通常看模块的 `go` 指令）。

但任务编号的绑定和其他共享对象的同步，是不同问题：

- 独立的 `task` 不会使所有 worker 共享的 `done` 自动安全。
- 闭包仍可捕获共同的 map、指针或外部变量；每轮编号独立不代表它们也被复制。
- 先创建大量 goroutine 再等服务器，仍可能形成庞大的等待队列。2026 第 41 页依旧把“领取空闲服务器”移到启动 goroutine 之前。

因此新版顺序很有意义：语言移除了一个常见的意外共享来源，调度器仍要证明资源上界与完成协议。

## 4. 三处修订：代码现在更接近原本的意图

### 4.1 解析循环更新的是外层变量

2021 第 13–15 页的简化循环，外层声明了 `c`，循环内却用 `c := readChar()` 遮蔽它。2026 第 12–14 页改成 `c = read()`，让退出条件实际观察到新读入的字符。

在[三处状态的落点 · 第 14 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p14)上试着喂入四个字符：开引号、反斜杠、引号、引号。第三个字符被内层读取消费，第四个才改变外层 `c` 并结束循环。状态到控制流的推导仍见 L10；改函数名 `readChar` → `read`、`readString` → `parse` 本身不改变并发机制。

### 4.2 解析器明确发出了终止状态

2021 第 17 页只画出了“需要更多输入”的握手，没有画出终止状态发送；[2021 L10 中文译稿](#/c/mit-6.824-2021/lec/lec10?v=draft)已经记录了当时的口头补充。[两条通道的握手 · 第 16 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p16)把解析方法展开：错误起始字符发 `SyntaxError` 后返回，读到完整引号字符串发 `Done` 后结束。

这使最后一次 `Write` 等待的状态回复有了明确发送者。不过它仍依赖调用者遵守交互协议：中途不再供给输入，或收到终止状态后继续写入，都需要额外约定。新增的终止分支不等于已经具有取消、EOF 和重复调用的完整 API。

### 4.3 队列排空由“且”改回“或”

2021 第 34 页的继续条件是 `in != nil && len(q) > 0`；2026 第 33 页实际写为 `in != nil || len(q) > 0`。

新版同时容许“输入还开放、队列暂空”和“输入已关闭、队列仍有积压”两种必要状态。旧版第一种状态会立即退出，第二种状态会丢下未发送事件。完整的 nil channel 与排空协议见 [L10 笔记 §5](#/c/mit-6.824-2021/lec/lec10?v=notes)，这里仅确认新版已经修正该条件。

把[空队列禁发 · 第 32 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p32)、[关闭后排空 · 第 33 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p33)、[取消订阅 · 第 35 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p35)连起来读：只有主循环能确定以后不再往入口放事件，只有 helper 知道已经清空。下面是没有丢弃策略、最终仍有人读输出的一次执行。

<form class="rag-reel" id="go-drain" tabindex="-1" aria-labelledby="go-drain-title">
<div class="rag-toolbar">
<strong id="go-drain-title">取消后能立刻关闭订阅者的输出吗？</strong>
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
<figure class="diagram" id="go-drain-full" title="全图 · 两个结束时刻"><img src="assets/diagrams/go-drain.svg" width="456" height="406" alt="入口禁用、交付 A、交付 B，最后关闭订阅输出" /></figure>
<p><strong>两个结束时刻</strong>取消先停止进入新事件，已经接下的 A、B 要按序送完。从上往下看，输入被禁用时队列还有两件，最后一件离队时才能关闭输出。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-drain-1" title="1 / 4　收下两件"><img src="assets/diagrams/go-drain-1.svg" width="456" height="406" alt="入口开放，A 在队首，B 在队尾" /></figure>
<p><strong>收下两件</strong>主循环已将 A、B 交给 helper。订阅者尚未就绪，队首为 A。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-drain-2" title="2 / 4　取消到达"><img src="assets/diagrams/go-drain-2.svg" width="456" height="406" alt="左端入口禁用，右端仍可发送 A" /></figure>
<p><strong>取消到达</strong>helper 观察到输入已经关闭，置 in 为 nil。只有接收分支被禁用，队列仍有两件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-drain-3" title="3 / 4　只送走第一件"><img src="assets/diagrams/go-drain-3.svg" width="456" height="406" alt="队首已换成 B，输出保持打开" /></figure>
<p><strong>只送走第一件</strong>订阅者接走 A，B 成为队首。若此时它不再读，helper 仍会阻塞。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="go-drain-4" title="4 / 4　最后一件离队"><img src="assets/diagrams/go-drain-4.svg" width="456" height="406" alt="空队列配合 nil 输入触发输出关闭" /></figure>
<p><strong>最后一件离队</strong>B 被接走，两个继续条件同时为假。此时关闭 out 才不会截断已发布事件。</p>
</div>
</div>
</form>

## 5. timer 提示的删除线有明确范围

[被划去的建议 · 第 63 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p63)把旧提示“Stop 不再需要的 timer”划掉，并标注 `fixed in Go 1.23`；第 73 页的总结也删除了这一条。**同页代码仍保留 `defer t.Stop()`**，后续多副本示例也未将它删去。

结合已核对的官方 timer 说明，这个变更针对不再被引用的 timer/ticker 的回收问题，不是说停止定时器从此毫无用途。在引入这组变化的 Go 1.23 实现中，默认开关看主程序所在模块的 `go` 指令是否至少为 1.23；`GODEBUG=asynctimerchan=1` 可选旧行为，`=0` 可选新行为。新语义也改变了 timer 通道在 Stop、Reset 后交付旧值的保证；这与业务请求是否完成是两回事。

更重要的是，三种“结束”没有合并：timer 可回收、Call 已返回、底层 RPC goroutine 已退出。新版仍保留有界结果缓冲，因为晚到的 RPC 结果需要有地方发送；timer 的实现变化不会替调用者取消这些 RPC。

[错开尝试 · 第 64 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p64)中，最后一行仍可能无限等。把下一组数当作手推的时刻，不当作网络实测。

<form class="rag-reel" id="go-late" tabindex="-1" aria-labelledby="go-late-title">
<div class="rag-toolbar">
<strong id="go-late-title">最后启动的丙先回来，另外两人发给谁？</strong>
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
<figure class="diagram" id="go-late-full" title="全图 · 返回不是取消"><img src="assets/diagrams/go-late.svg" width="456" height="406" alt="三条耗时线丙最短，乙甲的迟到结果占两个槽" /></figure>
<p><strong>返回不是取消</strong>设甲、乙、丙在 0、1、2 秒启动，各只发送一次。丙赢，乙甲晚到，容量 3 的结果箱足够，不要求调用者回来清空。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-late-1" title="1 / 4　先试甲"><img src="assets/diagrams/go-late-1.svg" width="456" height="406" alt="甲从零开始，尚未结束" /></figure>
<p><strong>先试甲</strong>甲独自运行。到第一次计时器到期还没有结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-late-2" title="2 / 4　再试乙"><img src="assets/diagrams/go-late-2.svg" width="456" height="406" alt="一秒时乙加入，两次调用重叠" /></figure>
<p><strong>再试乙</strong>第二次尝试与第一次重叠。定时器管下一次追加的间隔，不负责停止上一次工作。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-late-3" title="3 / 4　取走丙"><img src="assets/diagrams/go-late-3.svg" width="456" height="406" alt="丙在两秒后先到，结果被立即接收" /></figure>
<p><strong>取走丙</strong>两秒时再试丙，丙最先返回。虚线标出调用者离开的时刻，通道并没有被关闭。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="go-late-4" title="4 / 4　留下收尾空间"><img src="assets/diagrams/go-late-4.svg" width="456" height="406" alt="乙和甲的结果留在缓冲，还剩一个空槽" /></figure>
<p><strong>留下收尾空间</strong>乙、甲仍可各发送一次后退出。缓冲只解决已经产生的结果没有接收者，不会让卡在底层的 RPC 返回。</p>
</div>
</div>
</form>

## 6. 修订过的幻灯片仍不是可直接运行的程序

2026 第 70 页的回复处理已经将旧 `Tag` 改为接口声明中的 `ReadTag`，但第 71 页并排代码仍写 `Tag`。第 68–69 页的 pending map 通道方向类型与初始化也未统一，且展示的 `Init` 没有初始化 `send`。

其他可见残留包括第 15 页 `q` receiver 内的 `r.state`、第 16 页 `quoter` 与 `quoteReader` 混用，以及第 49 页发送 `task` 时循环头却没有绑定该变量。它们说明应按协议和不变量理解改写过程，不能把分步展示的片段拼起来就当作已验证库。把[初始化 · 第 68 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p68)、[回复路径 · 第 70 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p70)和[登记路径 · 第 71 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p71)分开读，尤其注意初始化、标识和收发的先后。

复用器的核心证明没有改变：先登记 pending 再发送请求，查找与删除 pending 在同一临界区完成；完整解释仍在 [L10 笔记 §6](#/c/mit-6.824-2021/lec/lec10?v=notes)。

<form class="rag-reel" id="go-tags" tabindex="-1" aria-labelledby="go-tags-title">
<div class="rag-toolbar">
<strong id="go-tags-title">发送顺序是 7、9，为什么不能交给第一个等待者？</strong>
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
<figure class="diagram" id="go-tags-full" title="全图 · 靠身份配对"><img src="assets/diagrams/go-tags.svg" width="456" height="406" alt="接收者按 9 到乙、7 到甲的顺序分发并清空待回复表" /></figure>
<p><strong>靠身份配对</strong>两条回复顺序反过来，接收循环仍能各交还给原调用者。表项一经取走即删除。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-tags-1" title="1 / 3　先写两张回执"><img src="assets/diagrams/go-tags-1.svg" width="456" height="406" alt="待回复表包含七到甲、九到乙" /></figure>
<p><strong>先写两张回执</strong>甲登记 7，乙登记 9。各自先留好收件通道，再允许对应请求出门。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-tags-2" title="2 / 3　后发先回"><img src="assets/diagrams/go-tags-2.svg" width="456" height="406" alt="右侧九号表项消失，乙收到九号回复" /></figure>
<p><strong>后发先回</strong>9 先到，锁内取出乙的通道并删 9，锁外交付。甲仍挂在表里，不能误收。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-tags-3" title="3 / 3　取走最后一项"><img src="assets/diagrams/go-tags-3.svg" width="456" height="406" alt="左右两项已清，甲收到七号回复" /></figure>
<p><strong>取走最后一项</strong>7 到达时只剩甲。若同一标识的旧回复能在未来重复到达，还得另定复用与去重规则。</p>
</div>
</div>
</form>

## 7. 自测：从一条改动推出它没有承诺的事

### 关闭任务 channel 后，为什么仍需要完成确认？

<details><summary>展开答案</summary>

关闭表示不会再增加任务；worker 可能尚在处理最后一个任务。完成确认必须发生在其工作结束之后，调度者收到确认才有依据继续。关闭方向与完成确认方向相反。

</details>

### 2026 固定 worker 版本收齐 $N$ 条消息，能否直接移用于动态 worker 版本？

<details><summary>展开答案</summary>

不能原样套用。动态加入时总 worker 数可能未知，幻灯片因此改数任务完成数；发送位置也从任务循环外移到循环内。计数单位与通信依赖都改变，必须重新检查是否会在派完任务前形成互等。

</details>

### `task` 已逐轮独立，为何第 45–46 页仍能出现竞争？

<details><summary>展开答案</summary>

因为那里冲突的是所有执行流共同访问的 `done`。循环变量的新绑定不提供对其他共享对象的同步。让出 CPU 同样不会建立所需的确认关系。

</details>

### 新版补了 `Done`，能否保证解析 goroutine 永不泄漏？

<details><summary>展开答案</summary>

不能。正常完成路径有回复，不代表调用者中途消失时等待输入的路径也会结束。仍须解释输入耗尽、取消和终止后的调用规则。

</details>

### 迁移到任务调度实验：远端已经写出结果，却丢了回包怎么办？

<details><summary>展开推演</summary>

本地仍只持有一个任务编号，失败后重派也没有打破队列容量证明。但远端可能已经执行过，重派带来的第二次执行不能靠 `done` 去重。要让外部效果可重复或按任务身份只发布一次；再区分「收到一份成功」和「晚到的旧执行没有覆盖新结果」。

</details>

## 引用与来源

- Russ Cox，[*Patterns and Hints for Concurrency in Go*，2026 PDF](https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf)，完整读取物理页 1–73；新增竞争示例为 44–47 页，解析修订为 12–16 页，helper 修订为 33 页，timer 为 63 页。书面资料收录全部 73 页原图与中文译注。
- Russ Cox，[2021 PDF](https://swtch.com/mit-6824-go-2021.pdf)，完整读取 1–78 页，对照既有 [L10 笔记与译稿](#/c/mit-6.824-2021/lec/lec10?v=notes)。2021 译稿对应当年录像，2026 仅按书面课件对照。
- [2026 课表 L5](https://pdos.csail.mit.edu/6.824/schedule.html)对应 2 月 19 日。复用的 PDF 内部标为 Spring 2026，创建日期为 2 月 20 日、HTTP Last-Modified 为 2 月 22 日；这是课后可获取快照，不声称与当天投影逐字一致。
- [Go 1.22 Release Notes：Changes to the language](https://go.dev/doc/go1.22#language)、[Go 1.23 Timer Channel Changes](https://go.dev/wiki/Go123Timer)，定点复核旧有快照，仅用于语言版本与 timer 边界。
- 课外 FAQ 的书面设计讨论见[本专题课程资料](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials)。指定 CACM 文章的原入口、尝试过的出版社新入口和 DOI PDF 入口均为 HTTP 403；文章未据搜索摘要补写，许可亦未由课程网站推断。
