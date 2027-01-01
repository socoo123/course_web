---
source: Russ Cox，Patterns and Hints for Concurrency in Go，MIT 6.824 Spring 2021；2021 幻灯片与 L10 英文自动字幕
license: 本页自主学习笔记；小例子与分步示意图为自拟，2021 年原页对照在中文译稿。视频许可见译稿。
status: 完整读取 3145 条字幕及 2021 幻灯片；按主题提炼，原课代码、实际回翻和课后问答见译稿；图中沿用机制而非可运行的课件源码。
---

# L10：用并发让程序更容易解释

**一个工人，两个任务。没有宕机、没有丢包，工人做完第一项以后，程序就停住了。**

先别给 channel 加缓冲。各问一句：调度者下一行要做什么？工人下一行呢？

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

<form class="rag-reel" id="work-deadlock" tabindex="-1" aria-labelledby="work-deadlock-title">
<div class="rag-toolbar">
<strong id="work-deadlock-title">工人明明做完了第一项，第二项为什么发不出去？</strong>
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
<figure class="diagram" id="work-deadlock-full" title="全图 · 先看双方的下一句"><img src="assets/diagrams/work-deadlock.svg" width="456" height="406" alt="调度者在交付乙，工人在报告甲，两个发送都缺少接收者。" /></figure>
<p><strong>先看双方的下一句</strong>一个调度者，一个工人，只有甲、乙两项工作。work 派活，done 报完工。两条通道都没有缓冲。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="work-deadlock-1" title="1 / 4　第一次交接"><img src="assets/diagrams/work-deadlock-1.svg" width="456" height="406" alt="甲沿 work 从调度者交给工人。" /></figure>
<p><strong>第一次交接</strong>调度者发送甲，工人在 work 上接收。此刻这次交接成功，只表示任务交到了工人手上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="work-deadlock-2" title="2 / 4　调度者继续派发"><img src="assets/diagrams/work-deadlock-2.svg" width="456" height="406" alt="乙的发送路径中断，工人已经完成甲。" /></figure>
<p><strong>调度者继续派发</strong>它打算把甲乙都发完再收报告。第二次发送需要工人再次回到接收处。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="work-deadlock-3" title="3 / 4　工人先报完工"><img src="assets/diagrams/work-deadlock-3.svg" width="456" height="406" alt="第二条虚线从工人返回，等调度者接收甲的报告。" /></figure>
<p><strong>工人先报完工</strong>它打算报完甲再领乙。done 没有缓存槽，此时也没人来收。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="work-deadlock-4" title="4 / 4　双方都在等对方先读"><img src="assets/diagrams/work-deadlock-4.svg" width="456" height="406" alt="下方双向依赖箭头构成等待环。" /></figure>
<p><strong>双方都在等对方先读</strong>只要没有别的执行流接收，两个发送就都过不去。无论调度多少次，这两行都不是对方需要的接收操作。</p>
</div>
</div>
</form>

这组自拟小例子把课堂调度器压到只剩两个发送点。到第 2 节，我们只改谁负责接收，通道依旧不加缓冲。整讲都可以用同一种办法读：**找出状态由谁保管，通信靠谁继续，工作凭什么结束。**

## 1. 把“现在处于哪里”放在哪里

并发设计的一种核心选择是：**状态放在数据中，还是放在控制流中？**

例如，一个解析器需要知道自己正等待开引号、普通字符，还是转义后的字符。可以用 `state` 变量加 `switch` 表达，也可以用嵌套循环和函数调用表达；后一种情况下，程序计数器和调用栈本身就在记录状态。

<form class="rag-reel" id="quote-state" tabindex="-1" aria-labelledby="quote-state-title">
<div class="rag-toolbar">
<strong id="quote-state-title">相邻两个双引号，哪个才会把字符串关上？</strong>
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
<figure class="diagram" id="quote-state-full" title="全图 · 读五格，不用两颗 CPU"><img src="assets/diagrams/quote-state.svg" width="456" height="406" alt="五个字符中，第三和第四格组成一个转义对。" /></figure>
<p><strong>读五格，不用两颗 CPU</strong>五个字符依次是引号、a、反斜杠、引号、引号。先把第四格盖住，试着说出处理它的规则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="quote-state-1" title="1 / 5　先看边界"><img src="assets/diagrams/quote-state-1.svg" width="456" height="406" alt="第一格高亮，下方进入读正文状态。" /></figure>
<p><strong>先看边界</strong>读到第一个双引号，允许进入正文；不满足就可以立即报告输入有误。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="quote-state-2" title="2 / 5　读过普通字符"><img src="assets/diagrams/quote-state-2.svg" width="456" height="406" alt="光标移动到 a，状态不变。" /></figure>
<p><strong>读过普通字符</strong>a 既不是反斜杠也不是引号，读完后仍在正文里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="quote-state-3" title="3 / 5　反斜杠改写下一步"><img src="assets/diagrams/quote-state-3.svg" width="456" height="406" alt="第三格反斜杠高亮，状态转到单独消费一格。" /></figure>
<p><strong>反斜杠改写下一步</strong>这里的简化模型不校验转义种类。它只要求把紧接着的一格作为内容读掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="quote-state-4" title="4 / 5　引号也只是内容"><img src="assets/diagrams/quote-state-4.svg" width="456" height="406" alt="第四格是双引号，但执行位置从转义回到正文。" /></figure>
<p><strong>引号也只是内容</strong>这次读字符的动作位于转义分支内，根本不执行闭引号判断。读完才回到正文循环。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="quote-state-5" title="5 / 5　这一次才结束"><img src="assets/diagrams/quote-state-5.svg" width="456" height="406" alt="第五格引号引出成功终态。" /></figure>
<p><strong>这一次才结束</strong>第五格在正文循环里被读取，双引号这时才表示结束。同一输入字符的意义取决于处理位置。</p>
</div>
</div>
</form>

[看课件第 6 页的 switch](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p06)，再看 [第 15 页两侧的箭头](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p15)。若要试写，先修正循环体的变量遮蔽。

若外部接口每次只送来一个字符，普通函数返回后无法保留执行位置。独立 goroutine 可以把顺序解析过程留在自己的栈上，让外部接口通过 channel 送字符、收状态。这样得到并发结构，并不代表解析字符能在多个核上并行加速。

<form class="rag-reel" id="last-char" tabindex="-1" aria-labelledby="last-char-title">
<div class="rag-toolbar">
<strong id="last-char-title">解析器成功返回，为什么调用方还在等？</strong>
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
<figure class="diagram" id="last-char-full" title="全图 · 沿两条不同方向的线读"><img src="assets/diagrams/last-char.svg" width="456" height="406" alt="调用者向右送字符，解析器必须向左答状态，最后一条结果不能缺失。" /></figure>
<p><strong>沿两条不同方向的线读</strong>返回一个布尔值，与通过 channel 报告成功是两件事。把最后一个字符代入，就能找到原图省掉的操作。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-char-1" title="1 / 4　先索取输入"><img src="assets/diagrams/last-char-1.svg" width="456" height="406" alt="解析器向调用者送出需要输入的通知。" /></figure>
<p><strong>先索取输入</strong>解析器调用 readChar，先报告需要更多输入，再等待。调用者现在知道应该供给一个字符。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-char-2" title="2 / 4　送入闭引号"><img src="assets/diagrams/last-char-2.svg" width="456" height="406" alt="字符走向右边，读者等待答复。" /></figure>
<p><strong>送入闭引号</strong>这次确实读到了末尾。调用者发送成功，接着在状态通道接收，想知道解析结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-char-3" title="3 / 4　只返回，不发消息"><img src="assets/diagrams/last-char-3.svg" width="456" height="406" alt="解析器已结束，通向等待者的虚线被截断。" /></figure>
<p><strong>只返回，不发消息</strong>如果顺序函数直接结束，不会再请求字符，也没人把成功发送回去。接收者将一直等。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="last-char-4" title="4 / 4　让终点也是一次交接"><img src="assets/diagrams/last-char-4.svg" width="456" height="406" alt="成功状态沿反向通道交给等待者。" /></figure>
<p><strong>让终点也是一次交接</strong>解析器外围要转交成功或失败，调用者也必须取走这条状态。若输入端提前离开，还得单独约定关闭或取消。</p>
</div>
</div>
</form>

这是 [第 17 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p17) 省略的部分。[课堂回翻 11:00–13:00](#/c/mit-6.824-2021/lec/lec10?v=draft&section=t0660) 时，Russ 正是从这里谈到退出。

但控制流也可能使状态难以检查和修改。Raft 的角色、任期和日志可能因另一条消息立刻改变；把这些关键状态集中成数据，配合明确的锁边界，往往比将其隐含在多个长寿命执行流里更易推理。课堂比较见[课件第 31 页与 Raft 的比较](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p31)。

选择依据不是“Go 应当只用 channel”，而是读代码的人能否解释：当前有哪些事实，谁能改变它们，改变时会影响哪些等待者。

## 2. 为通信画一张很小的账表

每个 channel 至少要能填出这张表：

| 项目 | 要回答的问题 |
|---|---|
| 消息含义 | 是任务、结果、许可，还是停止通知？ |
| 发送者与接收者 | 谁保证对端仍有机会运行？ |
| 数量约束 | 总共最多发送几次？接收者可能提前退出吗？ |
| 关闭责任 | 谁能证明再也没有合法发送者？ |
| 阻塞用途 | 是有意施加背压，还是意外等待？ |

例如“完成消息”不只是一个布尔值，它还承担解除发送者阻塞的责任。主协程如果坚持派完全部任务才接收完成通知，而 worker 坚持通知完成后才接新任务，就形成循环等待。

<form class="rag-reel" id="two-roles" tabindex="-1" aria-labelledby="two-roles-title">
<div class="rag-toolbar">
<strong id="two-roles-title">不加缓冲，把发任务的循环单独拿出去</strong>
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
<figure class="diagram" id="two-roles-full" title="全图 · 同一个工人，没有增加算力"><img src="assets/diagrams/two-roles.svg" width="456" height="406" alt="工人左右分别有派发者和回收者，共有四次交接。" /></figure>
<p><strong>同一个工人，没有增加算力</strong>把原来调度者的职责分给派发者和回收者。两者不再必须先完成全部发送，才能开始任何接收。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-roles-1" title="1 / 4　派发者交出甲"><img src="assets/diagrams/two-roles-1.svg" width="456" height="406" alt="甲到达工人，左边等待下一次交接。" /></figure>
<p><strong>派发者交出甲</strong>它仍会在交乙时等工人，但这次接收完成通知的另有其人。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-roles-2" title="2 / 4　右边接走回报"><img src="assets/diagrams/two-roles-2.svg" width="456" height="406" alt="工人把甲的完成通知交给右边的回收者。" /></figure>
<p><strong>右边接走回报</strong>工人报完甲，终于能回到 work 的接收处。原来横在这里的先后约束被拆掉了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-roles-3" title="3 / 4　乙可以交接"><img src="assets/diagrams/two-roles-3.svg" width="456" height="406" alt="乙交给工人，派发输入随即关闭。" /></figure>
<p><strong>乙可以交接</strong>工人拿到乙。当前例子无重试，只有初始派发者向 work 发送，现在它可以关掉 work。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-roles-4" title="4 / 4　收尾也要能走完"><img src="assets/diagrams/two-roles-4.svg" width="456" height="406" alt="右边收到乙的回报，两个任务都完成。" /></figure>
<p><strong>收尾也要能走完</strong>工人做完乙，再交第二封报告。回收者数到二，工人之后读到输入关闭，也能离开。</p>
</div>
</div>
</form>

课堂调度器给出三类修正：用 `select` 同时推进两个方向、用独立 goroutine 分开派发与回收，或在任务数确知时提供足够缓冲。见[死锁栈](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p54)、[三种解法的起点](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p55)和[重试改写](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p59)；不要把课堂 channel 调度器当成 2026 MapReduce 的可直接提交实现。

## 3. 缓冲容量必须来自推导

“加个很大的 buffer 就好了”把错误隐藏在负载大小里。更可靠的是写出容量依据。

### 有上界的结果缓冲

若一次请求最多向 $N$ 台服务器各发一个尝试，每个尝试最多发送一个结果，调用者只取第一个结果就返回，那么容量 $N$ 足以让其他**已经完成**的发送者交付结果并退出。容量来自发送次数的上界，而不是猜测。

<form class="rag-reel" id="three-replies" tabindex="-1" aria-labelledby="three-replies-title">
<div class="rag-toolbar">
<strong id="three-replies-title">只等一个回复，为什么给三次发送留位置？</strong>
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
<figure class="diagram" id="three-replies-full" title="全图 · 计时器只增加候选者"><img src="assets/diagrams/three-replies.svg" width="456" height="406" alt="三个副本可以分别交回一个结果，调用者只拿乙的结果。" /></figure>
<p><strong>计时器只增加候选者</strong>同一请求先试甲，一秒没回再试乙，还没回再试丙。图中乙最早答，甲次之，丙最后。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-replies-1" title="1 / 4　先等甲"><img src="assets/diagrams/three-replies-1.svg" width="456" height="406" alt="只有甲被发起，三个槽仍为空。" /></figure>
<p><strong>先等甲</strong>让甲的调用在后台等，前台才有机会同时看计时器。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-replies-2" title="2 / 4　超时不是取消"><img src="assets/diagrams/three-replies-2.svg" width="456" height="406" alt="甲乙两个调用都在等待，丙还没启动。" /></figure>
<p><strong>超时不是取消</strong>一秒过去，甲仍在执行；乙也开始尝试。不能再按一个潜在发送者估算。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-replies-3" title="3 / 4　等到三次都已发出"><img src="assets/diagrams/three-replies-3.svg" width="456" height="406" alt="三个候选结果排成乙、甲、丙的次序。" /></figure>
<p><strong>等到三次都已发出</strong>假设调用方这时暂未接收，乙、甲、丙依次完成。容量三足以让三次发送都成功，哪怕读者还没运行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="three-replies-4" title="4 / 4　调用者带走乙就返回"><img src="assets/diagrams/three-replies-4.svg" width="456" height="406" alt="乙被取走，两个未使用的结果留在缓冲中。" /></figure>
<p><strong>调用者带走乙就返回</strong>甲和丙的发送不再需要等待接收者。三是容易验证的充分上界，不是证明了所有调度下的最小值。</p>
</div>
</div>
</form>

这也是 [第 68 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p68) 用服务器数作容量的理由。若允许对同一服务器无限次重试，就破坏了上界。

这只解决“结果发不出去”的泄漏。如果底层 RPC 本身永远不返回，结果 channel 再大也不能终止它；需要底层的 deadline 或协作取消。课堂模型在副本选择上做了简化，见中文译稿 43:00–49:00。

### 背压与资源上界

任务数为 $M$，服务器数为 $N$，且 $M\gg N$。先开 $M$ 个 goroutine 再等待空闲服务器，会有大量执行流只在排队。先取得空闲服务器再开 goroutine，或给每台服务器一个常驻 worker，可把同时处理任务的执行流限制在约 $N$ 个。

这不是“goroutine 昂贵所以不要用”，而是不要用执行栈代替一个本可很小的队列。

<form class="rag-reel" id="stacks" tabindex="-1" aria-labelledby="stacks-title">
<div class="rag-toolbar">
<strong id="stacks-title">一共八项工作、两台机器，等候队伍在哪里？</strong>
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
<figure class="diagram" id="stacks-full" title="全图 · 橙色表示占着执行栈等待"><img src="assets/diagrams/stacks.svg" width="456" height="406" alt="上排八个栈，下排只为正在工作的两格安排栈。" /></figure>
<p><strong>橙色表示占着执行栈等待</strong>两种做法同时都只能让两台机器忙。格子是八个任务，格子上的短线表示已经给它安排了执行流。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="stacks-1" title="1 / 3　先开八个"><img src="assets/diagrams/stacks-1.svg" width="456" height="406" alt="上排两格青色、六格橙色，八项都占栈。" /></figure>
<p><strong>先开八个</strong>两份拿到机器名，六份停在取票点。增加的是并发等待数量，不是能同时执行的远端任务数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="stacks-2" title="2 / 3　先等机器名"><img src="assets/diagrams/stacks-2.svg" width="456" height="406" alt="下排只有两格有栈，余下六项是虚线框。" /></figure>
<p><strong>先等机器名</strong>下排的派发循环拿不到第三张票就停下，余下六项还只是待办，不必每项配一个执行栈。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="stacks-3" title="3 / 3　一号完成以后"><img src="assets/diagrams/stacks-3.svg" width="456" height="406" alt="一号结束，第三格接手，下面仍只有两项正在执行。" /></figure>
<p><strong>一号完成以后</strong>它把票放回 idle，第三项拿到票开始执行。图中只画任务侧的执行流，不统计调度者本身。</p>
</div>
</div>
</form>

两种写法只有一行位置改变。对照 [第 47 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p47) 与 [第 48 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p48)。

## 4. 慢消费者问题不因换成 channel 而消失

发布／订阅系统的事件产生速度若长期大于消费速度，只有几类选择：

- 让生产者慢下来，形成背压；
- 丢弃或合并部分事件，并明确相应语义；
- 积累未消费事件，付出内存、磁盘与恢复成本。

给每位订阅者一个 helper，可以避免一个慢订阅者直接阻塞其他人。但如果 helper 使用无界队列，代价只是从“发送者阻塞”转成“队列增长”，并没有解决容量不足。

若事件到达率为 $\lambda$、处理率为 $\mu$，持续时间为 $t$，在稳定超载且不丢事件的简化模型下，积压约增长为 $(\lambda-\mu)t$。这一编者估算说明：独立 goroutine 解决职责耦合，不能改变生产量大于消费量的算术事实。

<form class="rag-reel" id="queue-pressure" tabindex="-1" aria-labelledby="queue-pressure-title">
<div class="rag-toolbar">
<strong id="queue-pressure-title">容量为 8 的队列能挡住几轮过载？</strong>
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
<figure class="diagram" id="queue-pressure-full" title="全图 · 把一个订阅者单独拿出来"><img src="assets/diagrams/queue-pressure.svg" width="456" height="406" alt="每一轮的净需求是三、六、九、十二，竖线标在八格后。" /></figure>
<p><strong>把一个订阅者单独拿出来</strong>按每秒末的净积压算：一秒进五条，消费者带走两条。图上每格一条，橙色是容量外的需求，不是成功写进缓冲的条目。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="queue-pressure-1" title="1 / 4　第一秒"><img src="assets/diagrams/queue-pressure-1.svg" width="456" height="406" alt="第一行三格积压。" /></figure>
<p><strong>第一秒</strong>空队列开始，收发都按给定速率发生。五减二等于三，容量暂时够用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="queue-pressure-2" title="2 / 4　第二秒"><img src="assets/diagrams/queue-pressure-2.svg" width="456" height="406" alt="第二行出现六个蓝格。" /></figure>
<p><strong>第二秒</strong>又多三条，已有六条待发。这里只算净量，瞬时突发会更早碰到上限。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="queue-pressure-3" title="3 / 4　第三秒"><img src="assets/diagrams/queue-pressure-3.svg" width="456" height="406" alt="第三行第九格超过容量八。" /></figure>
<p><strong>第三秒</strong>如果仍不减速又不丢，这时需要九格，至少有一条不能放在原缓冲里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="queue-pressure-4" title="4 / 4　第四秒"><img src="assets/diagrams/queue-pressure-4.svg" width="456" height="406" alt="第四行有四格越过容量线。" /></figure>
<p><strong>第四秒</strong>需要十二格。把容量改大只把问题推迟，长期承诺要明确是背压、舍弃、合并，还是转移到别的存储。</p>
</div>
</div>
</form>

[原课三种取舍](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p27)里，只有在语义允许时才能用舍弃或合并来代替交付。

课堂还区分了两种完成：`Cancel` 被服务器处理，不一定表示积压事件全部送达；订阅输出 channel 关闭，才表示不会再有事件。API 应清楚说明调用者观察哪个事件作为终点。

## 5. `nil`、关闭、空队列是三种不同状态

在 `select` 中，nil channel 的通信分支不会就绪。可以用它临时禁用一个分支：没有待发数据时把输出 channel 设为 nil，有数据时才启用它。

但发送表达式会在进入 `select` 时求值；不能以为 `case out <- q[0]` 只有被选中才访问 `q[0]`。空队列会先越界。应先决定“是否发送”和“发送什么”。

输入关闭后，还要送完队列里的内容，因此 helper 的继续条件是：

$$
\text{输入仍可能到来} \;\lor\; \text{队列仍有积压}.
$$

两者都不成立时才能关闭输出并退出。2021 PDF 第 34 页写成了 `&&`，与这一目标不符；译稿单独标记此笔误，不能照抄。收到已关闭输入的 `ok=false` 后禁用该输入，也避免它持续就绪而产生忙循环。

<form class="rag-reel" id="drain-queue" tabindex="-1" aria-labelledby="drain-queue-title">
<div class="rag-toolbar">
<strong id="drain-queue-title">取消后还欠三条事件：helper 能在哪一步退出？</strong>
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
<figure class="diagram" id="drain-queue-full" title="全图 · 先看关的是哪一端"><img src="assets/diagrams/drain-queue.svg" width="456" height="406" alt="输入已结束，甲送达，乙丙仍在队列里，输出还开着。" /></figure>
<p><strong>先看关的是哪一端</strong>输入关闭只代表以后不再向这位订阅者分配新事件。输出关闭才是“之前已承诺的事件都已经交付”的信号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="drain-queue-1" title="1 / 5　刚建立订阅"><img src="assets/diagrams/drain-queue-1.svg" width="456" height="406" alt="无积压、有输入，继续等待。" /></figure>
<p><strong>刚建立订阅</strong>队列空，但输入开放，要能等新事件。若条件写成“且”，这一关就过不去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="drain-queue-2" title="2 / 5　积攒三条"><img src="assets/diagrams/drain-queue-2.svg" width="456" height="406" alt="甲乙丙在待送队列里，尚无人接收。" /></figure>
<p><strong>积攒三条</strong>订阅者暂时没收，helper 依次把甲乙丙入队。两种方向现在都可能有进展。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="drain-queue-3" title="3 / 5　收到输入结束"><img src="assets/diagrams/drain-queue-3.svg" width="456" height="406" alt="输入被划断，三条积压仍在。" /></figure>
<p><strong>收到输入结束</strong>把输入变量置为 nil，停止从已关闭通道反复读零值。输出端仍有三条义务。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="drain-queue-4" title="4 / 5　交出甲"><img src="assets/diagrams/drain-queue-4.svg" width="456" height="406" alt="甲移到已收行，上方留下乙和丙。" /></figure>
<p><strong>交出甲</strong>队首变成乙。最后两条也要有人接，取消方若从此不再读，发送者无法保证按约退出。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="drain-queue-5" title="5 / 5　交完乙和丙"><img src="assets/diagrams/drain-queue-5.svg" width="456" height="406" alt="待送一行全空，已收顺序为甲乙丙，输出关闭。" /></figure>
<p><strong>交完乙和丙</strong>此时输入已停且队列为空，才关闭输出。退出条件用“且”，继续条件取反就得到“或”。</p>
</div>
</div>
</form>

把第一步和第三步分别带回 [第 34 页原条件](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p34)，任一步就能构成反例。

## 6. 锁应保护哪个不变量

“锁住 pending map”只说明数据结构，仍没有说明正确性。

协议复用器希望保证：每个尚未完成的请求有唯一 tag；每个 tag 对应至多一个等待者；一个回复至多被交给该等待者一次。因此接收循环的“查找等待者”与“删除 pending 项”必须作为一个原子决策，不能中间解锁。

<form class="rag-reel" id="match-by-tag" tabindex="-1" aria-labelledby="match-by-tag-title">
<div class="rag-toolbar">
<strong id="match-by-tag-title">先发 7 再发 9，反过来收到怎么办？</strong>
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
<figure class="diagram" id="match-by-tag-full" title="全图 · 两个请求，两扇门"><img src="assets/diagrams/match-by-tag.svg" width="456" height="406" alt="答复 9 和 7 沿不同路径交给各自的调用者。" /></figure>
<p><strong>两个请求，两扇门</strong>通道负责把结果交给人，tag 负责找到该交给谁。没有规定先登记者必须先拿到答复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="match-by-tag-1" title="1 / 4　安装 7"><img src="assets/diagrams/match-by-tag-1.svg" width="456" height="406" alt="左侧请求七登记，另一项为空。" /></figure>
<p><strong>安装 7</strong>新建的等待通道和编号 7 先组成一项登记。完成这一步，发送循环才可以把请求发走。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="match-by-tag-2" title="2 / 4　再登记 9"><img src="assets/diagrams/match-by-tag-2.svg" width="456" height="406" alt="表里同时有七和九。" /></figure>
<p><strong>再登记 9</strong>两份请求在途，接收循环只管读取下一份实际抵达的回复。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="match-by-tag-3" title="3 / 4　读到 9 的回复"><img src="assets/diagrams/match-by-tag-3.svg" width="456" height="406" alt="九的格子清空，答复只沿右侧回到九。" /></figure>
<p><strong>读到 9 的回复</strong>以 9 查表，取出并删除它对应的通道，随后解锁并交付。7 的记录必须仍在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="match-by-tag-4" title="4 / 4　再读到 7"><img src="assets/diagrams/match-by-tag-4.svg" width="456" height="406" alt="七和九都已送达，等待表清空。" /></figure>
<p><strong>再读到 7</strong>同样的动作完成另一条调用。表里再次为空，两个调用者都没有偷走对方的回复。</p>
</div>
</div>
</form>

若中间允许取消逻辑插入，就可能同时有人认为自己拿到了完成责任。将 map 的单次读写分别加锁虽然消除了数据竞争，却仍破坏协议。

<form class="rag-reel" id="claim-once" tabindex="-1" aria-labelledby="claim-once-title">
<div class="rag-toolbar">
<strong id="claim-once-title">同一把锁拿两次，能否替代一次完整的认领？</strong>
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
<figure class="diagram" id="claim-once-full" title="全图 · 假设允许取消一条待答请求"><img src="assets/diagrams/claim-once.svg" width="456" height="406" alt="两条路径共用编号七的同一条记录。" /></figure>
<p><strong>假设允许取消一条待答请求</strong>这是把课堂的锁问题具体化的反例。答复和取消都想成为结束 7 号请求的人，二者只能有一方取得处置权。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="claim-once-1" title="1 / 4　错误做法：锁内取，锁外留着"><img src="assets/diagrams/claim-once-1.svg" width="456" height="406" alt="答复方已经取到通道，表项仍然保留。" /></figure>
<p><strong>错误做法：锁内取，锁外留着</strong>接收者查出 7 的通道后解锁，却没有删除记录。所有 map 访问都可以有锁，错误仍然存在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="claim-once-2" title="2 / 4　取消也进来了"><img src="assets/diagrams/claim-once-2.svg" width="456" height="406" alt="两条路径都声称能完成请求，发生逻辑冲突。" /></figure>
<p><strong>取消也进来了</strong>取消者取得锁后仍查到了这项，认为自己可以结束它。此时两方都带走了同一份权利。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="claim-once-3" title="3 / 4　改动临界区的边界"><img src="assets/diagrams/claim-once-3.svg" width="456" height="406" alt="一个青色边框圈住取出并删除，记录消失。" /></figure>
<p><strong>改动临界区的边界</strong>从同样的初态重来。让先得到锁的答复者把查找和删除做完，再释放锁。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="claim-once-4" title="4 / 4　再次到达的取消"><img src="assets/diagrams/claim-once-4.svg" width="456" height="406" alt="取消侧查无此项，只有答复路径拥有处置权。" /></figure>
<p><strong>再次到达的取消</strong>这次它能查到的只有空项。具体 API 可以报告已经完成，不能再把它当成可认领的工作。</p>
</div>
</div>
</form>

也应先登记 pending 再发送请求，否则足够快的回复可能在登记前到达。发送回复到等待者的 channel 可以在释放 map 锁后进行，让慢调用者不拖住共享状态。

这就是课堂末尾那句话的含义：**取得锁时，可以依赖它保护的不变量；释放锁前，必须恢复这些不变量。** 关于可重入锁的讨论见[课堂追问 70:00–73:00](#/c/mit-6.824-2021/lec/lec10?v=draft&section=t4200)；完整复用器走读见[第 71–75 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p71)。

## 7. 旧课堂与新工具链分开理解

2021 课堂讲了循环变量捕获、timer 回收与尚未发布的泛型。阅读时保留历史语境，同时注意：

- **循环变量**：Go 1.22 语言语义下，循环头用 `:=` 声明的变量按迭代独立；2026 固定实验模块声明 `go 1.22`。外部已有变量再用 `=` 更新仍是共享变量，闭包捕获其他可变对象也仍可能竞争。显式传参仍是表达数据交接的清晰方法。
- **timer**：Go 1.23 引入新的 timer channel 实现，未引用且未停止的 timer 可以被回收；默认启用与主模块 `go` 版本相关，并受 `GODEBUG=asynctimerchan` 影响。本实验模块固定 `go 1.22`，不要只看本机 Go 可执行文件版本就推断其 timer 行为。
- **泛型与库**：课堂谈的是当时的提案和期望，不把其中关于未来 `slices.Map` 等设想写成当前标准库 API。

<form class="rag-reel" id="for-scope" tabindex="-1" aria-labelledby="for-scope-title">
<div class="rag-toolbar">
<strong id="for-scope-title">同一段循环，为什么一次读到 2、2，一次读到 0、1？</strong>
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
<figure class="diagram" id="for-scope-full" title="全图 · 先消除调度的偶然性"><img src="assets/diagrams/for-scope.svg" width="456" height="406" alt="旧规则下两个闭包的箭头都指向同一个变量。" /></figure>
<p><strong>先消除调度的偶然性</strong>循环从 0 到小于 2。两个闭包都等到主循环结束后才通过同一个同步信号放行，按创建轮次列答案，不按打印顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="for-scope-1" title="1 / 4　先看旧版的第二轮"><img src="assets/diagrams/for-scope-1.svg" width="456" height="406" alt="第零轮和第一轮指向同一份值为一的变量。" /></figure>
<p><strong>先看旧版的第二轮</strong>两个闭包已经创建，旧语义下捕获的是同一个计数器。现在它等于 1，闭包都还没读取。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="for-scope-2" title="2 / 4　循环结束才放行"><img src="assets/diagrams/for-scope-2.svg" width="456" height="406" alt="旧语义下两个读者都读到二。" /></figure>
<p><strong>循环结束才放行</strong>计数器最终已经自增到 2。若大家只读这一份，结果就是 2 和 2。这次有同步，仍能拿错逻辑值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="for-scope-3" title="3 / 4　在创建时传入参数"><img src="assets/diagrams/for-scope-3.svg" width="456" height="406" alt="两个闭包分别指向自己的参数零和一。" /></figure>
<p><strong>在创建时传入参数</strong>启动每个 goroutine 时先复制实参，函数体也得使用这个参数。晚些才读，依旧分别看到 0 和 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="for-scope-4" title="4 / 4　再看新语义的短声明"><img src="assets/diagrams/for-scope-4.svg" width="456" height="406" alt="各轮短声明的变量分别为零和一，不再共享。" /></figure>
<p><strong>再看新语义的短声明</strong>如果循环头是新声明，Go 1.22 为每轮建立独立变量，读到的也是各自的值。用外层变量再赋值不享受这个变化。</p>
</div>
</div>
</form>

对照 [2021 的竞争报告](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p41) 和 [2026 课件里的共享计数器](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p44)。前者和循环变量语义相关，后者在循环外共享，不能靠升级语言解决。

这里仅对影响学习的两项工具链变化做有来源的校注；2026 幻灯片相对本讲的差异与新增指定阅读，见 [Go patterns 增补](#/c/mit-6.824-2021/lec/update-go-patterns?v=notes)。

## 8. 自测

### 把开头的工人改成每做完一项就发 done，给 done 一个槽，能安全派几项？

<details><summary>先把任务从两项加到三项</summary>

仍假设 work 没有缓冲、工人只有一位、每项顺利完成、调度者派完才收。两项时，甲的通知能先放进槽，工人得以接乙；调度者送出乙就开始接收，能依次取完两份。三项时，甲把槽占了，工人报乙时就会停住，调度者却在发丙。给一个槽只把等待环推迟了一项。

同样的模型下，若共有 $M \geq 1$ 项，允许派完才收，则容量 $M-1$ 足以把先前的完成报告都装下。改变工人数、缓冲方向或调用方能否提前退出，要重新推导。此处推的是 **done**，不是课件 [第 57 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p57) 的 **work**。

</details>

### 给所有 channel 加容量 100，是否就能避免死锁？

<details><summary>展开答案</summary>

不能。发送数超过容量、消费者提前退出或两条通信依赖形成环时，问题仍在。容量需要基于确切上界，或者作为有意的背压策略，并说明满时会怎样。

</details>

### helper 输入已关闭但还有三条积压，可以立即关闭输出吗？

<details><summary>展开答案</summary>

若 API 承诺取消前已发布的事件仍要送达，就不能。必须禁用输入，继续发送积压，清空后才关闭输出。若订阅者从此不再接收，helper 仍可能卡住，所以调用者也必须遵守取消后的排空约定。

</details>

### 谁可以关闭 channel？

<details><summary>展开答案</summary>

不是按“谁创建”机械判断，而是由能保证此后无发送的一方负责。接收者若要取消，应通过另外的协议通知发送者，不能随意关闭仍可能被发送的 channel。

</details>

### race detector 能发现两个已分别加锁的决策不原子吗？

<details><summary>展开答案</summary>

通常不能。它检查冲突内存访问的同步关系，不检查应用不变量。需要像 pending 的查找与删除那样，在正确的逻辑粒度上推理。

</details>

## 9. 按问题回看课堂

| 卡在这里 | 直接去看 |
|---|---|
| 表、栈和控制流该怎样选？ | [序言](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p04) · [泄漏栈](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p20) |
| 谁拥有订阅表，谁能关闭输出？ | [订阅约定](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p22) · [把工作交给 helper](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p36) |
| 数服务器还是数任务？ | [固定成员](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p51) · [允许新服务器加入](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p53) |
| 收到一份回复后，别的执行流怎么办？ | [多副本调用](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p68) · [timer 追问](#/c/mit-6.824-2021/lec/lec10?v=draft&section=t2820) |
| 调用者很多，怎么知道一份回复该给谁？ | [接收方取表](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p74) · [调用侧登记](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p75) |
| 为什么选择这样的语言设计？ | [预先收集的问题](#/c/mit-6.824-2021/lec/lec10?v=draft&section=t3120) · [课后交流](#/c/mit-6.824-2021/lec/lec10?v=draft&section=t5040) |

## 引用与来源

- Russ Cox，*Patterns and Hints for Concurrency in Go*，[2021 PDF](https://swtch.com/mit-6824-go-2021.pdf)，完整阅读 78 页（含末尾空白代码页）；第 15、34 页另对照 PDF 页面检查笔误。未采用其他年份示例包。
- *Lecture 10: Guest Lecture on Go: Russ Cox*，ID `IdCbMO0Ey9I`，95:27，全部英文自动字幕；详见[中文译稿](#/c/mit-6.824-2021/lec/lec10?v=draft)与 `sources/P2-REVIEW.txt`。
- [Go 1.22 Release Notes：Changes to the language](https://go.dev/doc/go1.22)、[Go 1.23 Timer Channel Changes](https://go.dev/wiki/Go123Timer)，仅用于标注新旧语义边界。
- 调试工具与实验环境共用入口见[公共资料](#/c/mit-6.824-2021)；后续衔接 [Lab 2](#/c/mit-6.824-2021/lab/kvsrv?v=guide)。
