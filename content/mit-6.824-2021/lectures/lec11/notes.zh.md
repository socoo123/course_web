---
source: MIT 6.824 Spring 2021 L11 Chain Replication；完整英文字幕、2004 论文、2021 讲义与既有 2026 讲义对照
license: 自主中文学习笔记及推导；课程自有 2021 文本 CC BY 3.0 US，论文未验证全文译权，视频独立 CC Attribution 标签未注明版本。
status: 提炼完整字幕与论文精读；译稿附 2021 原片定格与读图说明；未核音。原讲的分组缺口、Raft 读、分区与 Go 锁口头简化见中文译稿校注。历史案例接口不替换固定 2026 实验 API，未运行实验测试。
---

# 链复制：写到第二台，能报成功了吗？

`x` 原来是 0。你把它改成 1，三台服务器里，前两台都已经改好。现在让客户端看见“保存成功”，它紧接着刷新页面，仍然看见 **0**。没有宕机，没有丢包，也没有第二个写者。哪一步不该发生？

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
.reading :not(pre) > code {overflow-wrap:anywhere}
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

<form class="rag-reel" id="tail-visible" tabindex="-1" aria-labelledby="tail-visible-title">
<div class="rag-toolbar">
<strong id="tail-visible-title">把“写成功”移到第二台之后，会读到几？</strong>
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
<figure class="diagram" id="tail-visible-full" title="全图 · 读写要在同一处排队"><img src="assets/diagrams/tail-visible.svg" width="456" height="406" alt="三台副本最终都为 1；邻居确认早于尾部生效。" /></figure>
<p><strong>读写要在同一处排队</strong>S1 定写序，S3 插入读并回复。若 S1 收到邻居的本地确认就报成功，读仍可落在尾部更新之前。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-visible-1" title="1 / 4　写进入头部"><img src="assets/diagrams/tail-visible-1.svg" width="456" height="406" alt="S1 为 1，S2 和 S3 为 0。" /></figure>
<p><strong>写进入头部</strong>先只让 S1 处理。此时从 S3 读到 0 没有错：写还在进行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-visible-2" title="2 / 4　停在第二台"><img src="assets/diagrams/tail-visible-2.svg" width="456" height="406" alt="S1、S2 都为 1，S3 仍为 0，收条由 S2 返向 S1。" /></figure>
<p><strong>停在第二台</strong>假想 S2 可以回一张本地收条。它只知道自己收到了，绝不等于论文里从尾部反向传播的 ACK。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-visible-3" title="3 / 4　试走错误分支"><img src="assets/diagrams/tail-visible-3.svg" width="456" height="406" alt="尚未到 S3 的更新与向客户端提前确认导致读旧值。" /></figure>
<p><strong>试走错误分支</strong>若客户端已拿到成功，之后才开始的读不能排在写前面。可读被送到 S3，恰恰得到 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-visible-4" title="4 / 4　回到分岔点重走"><img src="assets/diagrams/tail-visible-4.svg" width="456" height="406" alt="S3 应用 1 后再确认；三台均为 1。" /></figure>
<p><strong>回到分岔点重走</strong>取消那次提前回复。等 S3 应用了修改才报成功，这时再开始的读得到 1。</p>
</div>
</div>
</form>

在[正常路径 · 34:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t2040)找出回答读的那台机器，再听[分组题返场 · 49:07](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t2947)。上例是假设三台各存一个数的改写；它同时击中“头一收请求就答”和“第二台刚收到就答”两种方案。

并排看同一页板书的[蓝色正常路线](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s2270)和[绿色提前回复](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s2996)：新增的斜箭头为什么危险？它让刚拿到成功的 C1 立刻去问进度最慢的 S3。

## 1. 换人时检查两件事

一是**历史**：下一任是否继承了客户已经看见的写？二是**权限**：下一任开始工作后，上一任还能不能给出相反答案？复制可以解决第一件事，配置服务选出新成员也只是第二件事的开始。[两种复制架构 · 25:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t1500)把这个分工讲得很清楚：小配置可以走共识，大对象的数据路径可以另行设计。

开头的 ZooKeeper 补讲其实演示了另一半风险。设前任的工作是生成一份配置，还没写完它的会话就过期了。锁能交给别人，谁处理半份文件？

<form class="rag-reel" id="watch-next" tabindex="-1" aria-labelledby="watch-next-title">
<div class="rag-toolbar">
<strong id="watch-next-title">队列里有 7、9、10，10 号该监听谁？</strong>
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
<figure class="diagram" id="watch-next-full" title="全图 · 排队和恢复各管一件事"><img src="assets/diagrams/watch-next.svg" width="456" height="406" alt="已删除的 7 号只写了成员表；9 号得锁，10 号仍在等。" /></figure>
<p><strong>排队和恢复各管一件事</strong>10 等 9，9 等 7。7 的临时节点消失只会让下一位有机会接手，不能自动补齐外部文件。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="watch-next-1" title="1 / 4　按现存节点排序"><img src="assets/diagrams/watch-next-1.svg" width="456" height="406" alt="目录里保留 7、9、10，成员表已写，路由与 ready 缺失。" /></figure>
<p><strong>按现存节点排序</strong>假设 8 已离开。每位竞争者成功创建自己的顺序临时节点，最小者 7 开始写配置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="watch-next-2" title="2 / 4　只监听前一位"><img src="assets/diagrams/watch-next-2.svg" width="456" height="406" alt="10 指向 9，9 越过空号指向 7。" /></figure>
<p><strong>只监听前一位</strong>9 不是等 8 出现，而是对 7 做带 watch 的 exists。若安装时已不存在，立即重查队列。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="watch-next-3" title="3 / 4　会话失效"><img src="assets/diagrams/watch-next-3.svg" width="456" height="406" alt="7 号划去，尚未完成的配置仍保留。" /></figure>
<p><strong>会话失效</strong>7 的临时节点删除，通知 9。成员表在另一个存储系统，删除节点不会把它撤销。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="watch-next-4" title="4 / 4　再检查后接手"><img src="assets/diagrams/watch-next-4.svg" width="456" height="406" alt="9 获锁，10 等待，外部只留下成员表。" /></figure>
<p><strong>再检查后接手</strong>9 确认自己最小才开始工作；还要识别未完成的版本、限制旧写者，准备好后再发布。</p>
</div>
</div>
</form>

对照[所有人等同一个节点 · 06:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t0360)和[排队锁伪代码 · 12:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t0720)。若只是减少可重做任务的重复计算，[软锁 · 20:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t1200)可以够用；若在发布持久结果，[临界区只做了一半 · 18:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t1080)才是关键反例。

## 2. 不变量 A：后面的历史是前面的前缀

考虑一条稳定链：

| 节点 | 已应用历史 | 对外角色 |
|---|---|---|
| S1 | `[a,b,c,d]` | head，接收新写 |
| S2 | `[a,b,c]` | 中间副本 |
| S3 | `[a,b]` | tail，回答读和更新完成 |

这里“副本相同”不是说任何瞬间每个内存字节都相同，而是所有副本按同一个更新顺序前进，落后的只缺后缀。

$$
Hist[tail]\preceq\cdots\preceq Hist[head].
$$

可靠 FIFO 加上先应用后转发，建立这一关系。head 决定非确定性操作的结果，再复制该结果；不能让各副本各自运行一次非确定性选择。

### 2.1 为什么从 tail 读

S3 已看到 b，意味着 S1、S2 也已经看到 b。在 fail-stop 模型下，只要仍有可继承的存活副本，就不会因为某一台失败让 b 彻底消失。

若从 S1 读到 d，d 可能尚未离开 S1；S1 随后失败，其他节点完全不知道 d。客户端已经观察到的值就可能消失。**“更靠前，所以更最新”不等于“适合立即对外读”。**

### 2.2 线性化点不是收到请求，也不是发出了复制消息

稳定配置中，可以把写在 tail 应用的时刻作为线性化点，读则在 tail 读取状态的时刻线性化。tail 串行组织这些事件，写回复出现在对应应用之后。

因此若 W 已完成，R 才开始，R 到达 tail 时不能跑回 W 之前；若二者重叠，则可以按照 tail 的实际处理次序排列。

这证明的是有效配置内的正常路径。换 tail 时，还必须保留旧 tail 的可见历史并撤销其旧服务权，不能只说“每台机器本地都按顺序”就结束证明。

## 3. 不变量 B：补发责任不能在安全之前消失

`Sent[i]` 记录 i 已转发、但尚未确认到达 tail 的更新。一个节点本地应用过 c，不代表它已经可以删除重传 c 的记录。

对前方节点 i 和后方节点 j，论文给出：

$$
Hist[i]=Hist[j]\oplus Sent[i],\qquad i\le j.
$$

这里 $\oplus$ 是按统一更新次序合并，**消除相同请求的重叠**，不是把两个数组直接拼起来。ACK 反向沿链传播，才使 Sent 项可以回收。

现在把历史换成课堂的更新编号，让三台分别停在 3、2、1。每次只让一台停止，**每一行都从原图重新出发**。不妨遮住另外两行，先写出自己允许丢掉的更新。

<form class="rag-reel" id="fail-one" tabindex="-1" aria-labelledby="fail-one-title">
<div class="rag-toolbar">
<strong id="fail-one-title">同一组 3／2／1，停哪台可以少一条？</strong>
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
<figure class="diagram" id="fail-one-full" title="全图 · 先保住 1，再处理 2 和 3"><img src="assets/diagrams/fail-one.svg" width="456" height="406" alt="三台各有前三、前二、第一条更新；失去头、中、尾对应三种接管方式。" /></figure>
<p><strong>先保住 1，再处理 2 和 3</strong>在 fail-stop 假设下由配置服务改链。三行是独立实验；编号表示顺序，不是票数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fail-one-1" title="1 / 3　只停头部"><img src="assets/diagrams/fail-one-1.svg" width="456" height="406" alt="S1 被划掉，存活者保有 1 和 2。" /></figure>
<p><strong>只停头部</strong>设 3 尚未送达 S2 且不会再送达。S2 接任，2 仍须继续传；客户端没得到 3 的成功。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fail-one-2" title="2 / 3　只停中间"><img src="assets/diagrams/fail-one-2.svg" width="456" height="406" alt="S2 停止，S1 拥有 1 至 3，S3 缺 2 与 3。" /></figure>
<p><strong>只停中间</strong>若 2、3 已从 S1 发出但没到 S3，S1 仍有补发责任。新链要先补两条，不能从下一个新请求直接开始。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fail-one-3" title="3 / 3　只停尾部"><img src="assets/diagrams/fail-one-3.svg" width="456" height="406" alt="S3 停止，新尾 S2 以 1、2 提供读取。" /></figure>
<p><strong>只停尾部</strong>S2 保有 1，也已经应用了 2。它接任后可以把 2 纳入可见历史；3 仍要继续转发。</p>
</div>
</div>
</form>

回看同一例的三个分支：[失去头部 · 51:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3060)、[绕开中间副本 · 55:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3300)、[尾部接任 · 57:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3420)。若把停机改成“对方不回我”，还得过下一节的权限检查。

[三列故障并排的原图](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s5416)最适合检验这个前提：纸上给 S3 画一个叉只需一笔，分区时谁保证旧客户端也承认这个叉？

### 3.1 tail 失败：为何历史可以增加，却不能减少

设旧 tail 历史 `[a,b]`，其前驱历史 `[a,b,c]`。前驱接任后，a、b 都还在，c 可以从未完成状态变成完成状态。未获回复的 c 生效是允许的；把 b 忘掉却不允许。

所以客户端对“超时”必须保留结果不确定性，不能直接重做一个非幂等操作并假设没有副作用。完整接口边界见课程资料 §1。

### 3.2 中间节点失败：为何接上线还不够

设 `S1=[a,b,c,d]`，故障的 `S2=[a,b,c]`，`S3=[a,b]`。若 S1 绕过 S2 后直接把新写 e 发给 S3，后者可能出现 `[a,b,e]`，这不再是 S1 历史的前缀。

正确责任链是：S3 报告进度 b；S1 从 Sent 找出 c、d；先发送 c、d，再接后续 e。c 不可能被安全地从 S1 的 Sent 删除，因为它尚未经过 S3，自然还没有 tail ACK。

这些推导比背“中间失败就重传”更重要：它们同时解释**为什么有东西可传、传哪一段、为什么要先传这段**。Figure 3 的四步控制流程见课程资料 §3.3。

## 4. 不变量 C：同一个对象只能有一个有效读历史入口

构造一个只靠配置编号仍出错的场景：

1. 旧配置 e 是 `A → B → C`，C 是 tail，客户端 X 缓存 e。
2. C 与配置管理器分区，但仍能与 X 通信。
3. 管理器发布 e+1，改为 `A → B`，B 接任 tail。
4. 新客户端 Y 写入新值，B 已回复成功。
5. X 随后按旧配置向 C 读；C 和 X 都只知道 e，仍返回旧值。

<form class="rag-reel" id="isolated-tail" tabindex="-1" aria-labelledby="isolated-tail-title">
<div class="rag-toolbar">
<strong id="isolated-tail-title">管理器从未选出两个新尾，为什么仍会读旧？</strong>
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
<figure class="diagram" id="isolated-tail-full" title="全图 · 新旧双方都能通过本地检查"><img src="assets/diagrams/isolated-tail.svg" width="456" height="406" alt="新配置 B 回复写 1，右侧 X 与 C 仍按 e 读取 0。" /></figure>
<p><strong>新旧双方都能通过本地检查</strong>分区只切断右侧与管理器的联系，旧尾仍可达。若它继续答读，左边已经完成的写就会被漏掉。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="isolated-tail-1" title="1 / 4　切开配置传播"><img src="assets/diagrams/isolated-tail-1.svg" width="456" height="406" alt="两侧均只知道 e。" /></figure>
<p><strong>切开配置传播</strong>B、C 起初都有 x=0。C 和读者 X 留在右边，彼此通信正常。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="isolated-tail-2" title="2 / 4　公布新尾"><img src="assets/diagrams/isolated-tail-2.svg" width="456" height="406" alt="管理器和 B 前进一版，C 保持旧角色。" /></figure>
<p><strong>公布新尾</strong>主控在 e+1 中选 B；C 没收到通知，不会自动知道自己已经出局。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="isolated-tail-3" title="3 / 4　让写先完成"><img src="assets/diagrams/isolated-tail-3.svg" width="456" height="406" alt="新尾为 1，旧尾为 0。" /></figure>
<p><strong>让写先完成</strong>Y 在新链写 1，B 回复成功。没有其他覆盖写。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="isolated-tail-4" title="4 / 4　再让 X 读"><img src="assets/diagrams/isolated-tail-4.svg" width="456" height="406" alt="右侧旧读者与旧尾按相同旧编号通信并读到 0。" /></figure>
<p><strong>再让 X 读</strong>X 发 e，C 比较本地 e，一致，于是返回 0。要阻止的是这个动作本身。</p>
</div>
</div>
</form>

[旧读者与旧尾同时失联 · 89:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t5340)这段问答没有在现场解决反例。

请求带配置编号，并不能让完全不知道 e+1 的 C 突然拒绝它。系统需要额外保障旧 C 已停止回答，例如等待旧读租约过期再开放新 tail，或通过权威校验控制读取入口。

**原论文的 fail-stop 模型、实际系统的超时怀疑、任意网络分区不是一回事。** 用 Paxos／Raft 复制配置服务，保证配置决定不分叉；仍要把决定落实为数据服务器的排他服务权。

2026 讲义确实新增了 tail 租约说明，但没有给出完整租约实现；详细对照见课程资料 §7。不能因此宣称“超时摘链”在任意分区下已经证明安全。

## 5. 链的全员证据与 Raft 的多数证据

| 问题 | 链复制 | Raft |
|---|---|---|
| 正常写何时获得足够证据 | 到达 tail，意味着此前经过当前链全体成员 | 满足任期等规则后获得多数复制证据 |
| 少数副本暂时慢 | 链中任意节点慢都可能堵住写 | leader 和多数仍能推进时不必等慢少数 |
| 发生永久失败 | 依赖配置服务安全删成员、继续复制 | 在仍有多数的条件下可继续；失去多数则停 |
| head／leader 发送压力 | 向下一个节点发，负载逐跳分散 | 典型 leader 向所有 follower 发 |
| 读的权限证明 | 必须是有效 tail | 必须证明当前 leader 身份和已提交应用进度，或使用正确租约等优化 |

不能从“链最后剩一个副本还能恢复”得出“链无条件比 Raft 可用”：链另有配置服务，配置服务可能失去多数；故障检测和重配置期间也可能停顿。

也不能从“链 head 每写只发一次”得出“写延迟更低”：一条写要逐级流过，而 Raft／primary-backup 可以并行发送。吞吐瓶颈与单请求延迟不是同一个指标。

## 6. 扩链与迁移共有的三个时刻

把扩链抽象成三个独立事件：

1. **拿到基线：** 新节点已有一个明确历史位置上的状态。
2. **补齐交接前缀：** 新节点应用到旧角色停止服务时确定的边界。
3. **获得服务权：** 旧角色不再以旧权限回答，新角色才对外开放。

它们可以部分重叠，但不能混为同一事件。大部分数据提前复制，是为了缩短等待；不是取消后两项。

<form class="rag-reel" id="handoff-line" tabindex="-1" aria-labelledby="handoff-line-title">
<div class="rag-toolbar">
<strong id="handoff-line-title">更新一直来，追到哪一条才准读？</strong>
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
<figure class="diagram" id="handoff-line-full" title="全图 · 固定一个有限边界"><img src="assets/diagrams/handoff-line.svg" width="456" height="406" alt="S2 和 S3 都已到 110，快照以外十格代表 101 至 110。" /></figure>
<p><strong>固定一个有限边界</strong>旧尾停止答读时已经应用到 110。新尾必须跨过这条线，111 可以随后进入正常复制序列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="handoff-line-1" title="1 / 4　从 100 开始"><img src="assets/diagrams/handoff-line-1.svg" width="456" height="406" alt="两行都含基线，增量格为空。" /></figure>
<p><strong>从 100 开始</strong>复制一个包含前 100 次更新的基线。每个小格代表接下来的一条，不代表相同字节量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="handoff-line-2" title="2 / 4　停在 110"><img src="assets/diagrams/handoff-line-2.svg" width="456" height="406" alt="S2 十格已满，S3 没有增量。" /></figure>
<p><strong>停在 110</strong>基线传送期间，S2 又处理了十条。交接时让旧尾停止答读，记下 110。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="handoff-line-3" title="3 / 4　还差四条"><img src="assets/diagrams/handoff-line-3.svg" width="456" height="406" alt="S3 填了六格，剩下四格为空。" /></figure>
<p><strong>还差四条</strong>假设 S3 只补到 106。若最后一次成功写是 110，现在开放可能让读者回到过去。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="handoff-line-4" title="4 / 4　到线才开门"><img src="assets/diagrams/handoff-line-4.svg" width="456" height="406" alt="两行十格全满，服务权可以交给 S3。" /></figure>
<p><strong>到线才开门</strong>按序安装剩下的四条，接续同一条 FIFO 流。没有必要等整个系统不再产生新写。</p>
</div>
</div>
</form>

从[交接时的追问 · 62:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3720)转到[100 与 110 的回答 · 79:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t4740)。[原板书右下角](#/c/mit-6.824-2021/lec/lec11?v=draft&section=s4849)先列 100 与 101、102、103，110 是随后讲述给出的交接点；106 是为推演插入的停顿。

这与 Lab 5 的分片迁移很相似：传完一份状态不等于新组已经可以服务；冻结、安装和服务权切换必须协调。具体实验仍采用固定提交 `513cac0aef010750fc74688da8a395974a83cf7a` 的 2026 API，不能把论文的 tail 通知替换成实验 `Freeze/Install/Delete` 之外的历史接口。

## 7. 两种“更多并行”解决不同问题

**请求并行：** 把对象分到多条链，各物理服务器在不同链承担不同角色，利用原来空闲的中间节点。单个热点对象还是只有一个有效 tail；把尾部轮换并不自动消除热点。

<form class="rag-reel" id="tails-per-volume" tabindex="-1" aria-labelledby="tails-per-volume-title">
<div class="rag-toolbar">
<strong id="tails-per-volume-title">三台机器都能答读，是否允许同一键随便读？</strong>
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
<figure class="diagram" id="tails-per-volume-full" title="全图 · 分的是对象，不是一个对象的顺序"><img src="assets/diagrams/tails-per-volume.svg" width="456" height="406" alt="三条链头尾轮换，甲乙丙的尾分别是 S3、S1、S2。" /></figure>
<p><strong>分的是对象，不是一个对象的顺序</strong>每行有且仅有一个读入口。只有当请求分散到不同对象组时，三台才可能同时发挥读能力。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tails-per-volume-1" title="1 / 3　先放甲"><img src="assets/diagrams/tails-per-volume-1.svg" width="456" height="406" alt="第一行 S1 到 S2 到 S3。" /></figure>
<p><strong>先放甲</strong>甲的写进 S1，读到 S3；后两台不能都回答同一个对象的读。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tails-per-volume-2" title="2 / 3　再放乙"><img src="assets/diagrams/tails-per-volume-2.svg" width="456" height="406" alt="第二行 S2 到 S3 到 S1。" /></figure>
<p><strong>再放乙</strong>让甲的头承担乙的尾。读乙不能因为 S3 是甲的尾就也去 S3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tails-per-volume-3" title="3 / 3　第三条链用上 S2"><img src="assets/diagrams/tails-per-volume-3.svg" width="456" height="406" alt="第三行 S3 到 S1 到 S2。" /></figure>
<p><strong>第三条链用上 S2</strong>若甲乙丙各占三分之一，尾部负载可以均摊。若全读甲，仍是 S3 在忙。</p>
</div>
</div>
</form>

[三条链轮换 · 68:00](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t4080)讨论的是分散请求。[两个对象的追问 · 85:30](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t5130)则改变了问题：两次分开的线性一致写不等于一次原子转账。

**修复并行：** 把失败机器承载的数据拆成多个小分片，分派到多个源／目标同时复制，缩短低冗余窗口。随机放置有利于这一点，却也增加某些少量故障集合恰好覆盖某个分片全部副本的机会。

论文 Figure 7 的重点是二者权衡：随机放置但不开放更多修复并行度，可能比环形放置更差；收益来自缩短恢复窗口，不是来自“随机”这个词本身。具体模拟条件与 MTBU 定义见课程资料 §6。

## 8. 自测：用最小反例检查自己的理解

### 题 1：head 已收到第二台 ACK，能回复写成功吗？

<details><summary>答案</summary>

对长度至少三的链不能直接这样做。tail 可能尚未应用；客户端收到成功再去 tail 读，会得到旧值。决定因素是当前有效 tail 的应用进度，而非任意一台邻居收到了消息。若第二台本来就是 tail，则已经是正常的两节点链路径。

</details>

### 题 2：Sent 中有 `[b,c]`，新后继已有 `[a,b]`，应该怎么补？

<details><summary>答案</summary>

根据后继的可靠进度与序号只补 c，再发送后续新更新。b 可能只是 ACK 没回来，并不意味着应该再次执行。尤其 b 是递增或条件更新时，盲目重做会改变业务结果。

</details>

### 题 3：所有更新都经过 TCP，还需要请求身份和重试语义吗？

<details><summary>答案</summary>

需要。TCP 的连接内字节顺序不能识别客户端因丢回复而发来的第二次业务请求，也不能自动处理跨重连／跨配置的重放。传输顺序、复制补发和业务去重各有不同边界。

</details>

### 题 4：CAS 超时后重试返回“条件失败”，能证明第一次没有执行吗？

<details><summary>答案</summary>

不能。第一次可能已成功改变版本，只是回复丢失，重试因此条件失败；也可能是其他写先改变了版本。仅靠当前条件失败通常无法辨别历史。要按接口规定报告结果不确定，或使用足够的请求身份／结果信息。不能把论文的 update 成功传输与业务条件成立混为一谈。

</details>

### 题 5：配置服务用 Raft，新配置一定唯一，是否足以保证旧 tail 不返回旧值？

<details><summary>答案</summary>

不足。被隔离的旧 tail 和旧客户端可能都不知道新配置。还要有旧角色停止、权限校验或受正确时间假设约束的租约等机制。配置决定唯一与对外执行权唯一是两个证明责任。

</details>

### 题 6：两个对象分别线性一致，是否仍需全局日志才能称线性一致？

<details><summary>答案</summary>

对只涉及单对象的操作，不需要；线性一致性可以组合。若要求一个操作同时原子修改两个对象，或一次读得到两对象一致快照，那就改变了接口，需要额外事务／快照机制。不要用“每个对象分别正确”来声称已经实现跨对象转账。

</details>

### 题 7：ZooKeeper 删除失效会话的锁节点，临界区会自动回滚吗？

<details><summary>答案</summary>

不会。前任写出的其他文件、远端请求或部分业务更新可能仍在；新任还需恢复、幂等发布或适当的 fencing。soft lock 适合允许重复执行的工作，只减少通常路径的重复劳动。进程内 mutex 同样不是外部持久状态的事务回滚机制。

</details>

### 题 8：故障后写吞吐反而上升，是不是说明应少配副本？

<details><summary>答案</summary>

论文模拟中可能因为链临时缩短，单次写处理量下降，但容错余量也下降。选择副本数要同时考虑失败概率、恢复速度和延迟／吞吐目标，不能把降冗余带来的暂时加速当免费收益。

</details>

## 9. 换成分片迁移，哪一条还不能放行？

[第 5 讲的 Raft](#/c/mit-6.824-2021/lec/lec05?v=notes)训练的是如何保住已提交前缀；本讲用链的结构简化了数据恢复，却把成员决定交给别处。[L9 ZooKeeper](#/c/mit-6.824-2021/lec/lec09?v=materials)解释怎样构造协调原语，本讲开头则把其锁失效边界补得更清楚。

[分片迁移桥接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes)强调服务权转移；本讲旧 tail 反例是同一类检查思路。需要跨对象原子性时，再回到 [L13 事务](#/c/mit-6.824-2021/lec/lec13?v=notes)与 [L14 Spanner](#/c/mit-6.824-2021/lec/lec14?v=notes)，而不是把“tail 已完成”扩大成全局事务保证。

### 迁移题：新组已拿到 110，旧组还读得出 110，可以同时开放吗？

<details><summary>先写出一个三步历史，再看分析</summary>

不能仅凭数值相同就开放。让新组先接管，再成功写 111，最后让仍缓存旧路由的客户端向旧组读。若旧组还答 110，数据复制完全正确也没用。要保住交接边界前的状态，并使旧组在新写可见前停止以旧权限服务。实际迁移还要带上接口要求的版本及重试信息；110 只是这里的教学序号。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–25:00 | [接着上讲：锁的排队与失效](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t0000) |
| 25:00–34:00 | [把成员配置与实际数据分开](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t1500) |
| 34:00–51:00 | [写从头进，为什么要到尾才答复？](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t2040) |
| 51:00–65:00 | [头、中间与尾节点分别怎样替换？](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3060) |
| 65:00–77:00 | [与 Raft 比较成本和并行度](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t3900) |
| 77:00–94:19 | [课后追问：怎样确信旧尾巴已经停下？](#/c/mit-6.824-2021/lec/lec11?v=draft&section=t4620) |

## 引用与来源

- 课堂完整顺序、开场 ZooKeeper 补讲、分组缺口及所有可辨认问答见[中文译稿](#/c/mit-6.824-2021/lec/lec11?v=draft)。本文的字母历史、旧 tail 反例和自测为编者提炼，不声称是课堂原话。
- 论文 Hist／Sent 定义、Figure 3 故障恢复、全套图表及 2026 实际增补见[课程资料](#/c/mit-6.824-2021/lec/lec11?v=materials)。其中前缀方向、跨对象可组合性、Raft 只读与 Go 锁均对现场简化另作校注。
- [2021 官方讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-cr.txt)、van Renesse 与 Schneider 的 [OSDI 2004 论文](http://nil.csail.mit.edu/6.824/2021/papers/cr-osdi04.pdf)。2021 课表无 L11 FAQ；2026 讲义与论文只作已获取快照对照，不新增重复 Update。
- 来源快照、SHA-256、实际阅读及可复现脚本：`sources/p6-lec11/`。图解为本站重绘；练习没有代替实验测试。
