---
source: MIT 6.824 Spring 2021 L2，Frans Kaashoek；l-rpc.txt、crawler.go、kv.go、condvar.tar.gz 与英文自动字幕
license: 课程网站 CC BY 3.0 US；本页为中文改写与编者推导，课堂代码保留原始归档。
status: 按 2021 原片、字幕、讲义和代码整理。交错、消息次序为纸上推演，非程序实测。
---

# L2：第五张赞成票到了，谁还没下班？

十个 goroutine 各去问一张票。前五个都投赞成，调用者打印了胜利消息。把这段代码从一次性程序搬进全天运行的服务器，每分钟选一次，过一小时，**最多有多少发送者还卡在原地**？

先假定每次都是前五票全赞成、每个请求最终都有结果。写下你的答案；换掉一种通知方式，答案就会变。另一个线索藏在[终端的胜利消息与两条竞争报告](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s1516)里：甚至「够票」本身也需要证明。

## 1. 一次请求有三种不同的“完成”

开始实验前，把“这事做完了吗”拆开来问：

1. **本地控制流是否完成？** 启动 goroutine 的函数可以先返回，工作仍在后台。
2. **远端状态是否改变？** RPC 没收到回复，不代表服务器没执行。
3. **调用者是否知道结果？** 服务器完成写入、回复却丢失时，真实结果和客户端知识不同。

本讲的共同方法是：先明确共享状态、完成条件和通信约定，再选择 mutex、channel 或 RPC。语法不会自动提供这些约定。

goroutine 是 Go 运行时调度的执行流，不等于“一条独占 CPU 的操作系统线程”。它能在网络等待时让其他工作推进，也可能被调度到不同 CPU 核心并行执行。**并发是组织方式，并行是执行方式。** 更深入的结构设计见 [L10 笔记](#/c/mit-6.824-2021/lec/lec10?v=notes)。

[板书的四条波浪线](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s0558)共用地址空间，各自却要记得暂停在哪里。等待网络的时间可以重叠，即使机器只有一个核。书面讲义给了反向实现：把每个请求暂停到哪一步显式放进表，单线程事件循环只处理已就绪的请求。仍能重叠 I/O，但这一个循环本身不能在多个核上同时跑；还得由你维护那张状态表。

## 2. 锁保护的是一个不可拆开的判断

两个执行流都执行 `n++`，不代表最终增加 2。若都先读到 0，再各自写回 1，就丢失了一次更新。即使某次运行输出 2，也不能证明没有数据竞争。

爬虫的重复抓取问题更能揭示锁的范围：

| 时刻 | A | B |
|---|---|---|
| 1 | 读到 URL 尚未领取 | |
| 2 | | 读到 URL 尚未领取 |
| 3 | 标记已领取，开始抓取 | |
| 4 | | 标记已领取，也开始抓取 |

只分别保护一次读和一次写，仍可能出现这个交错。需要原子化的是**检查并领取**，而不只是 map 的单次访问。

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

<form class="rag-reel" id="claim-once" tabindex="-1" aria-labelledby="claim-once-title">
<div class="rag-toolbar">
<strong id="claim-once-title">没有数据竞争，为什么还抓了两次？</strong>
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
<figure class="diagram" id="claim-once-full" title="全图 · 比较两列。"><img src="assets/diagrams/claim-once.svg" width="456" height="406" alt="并排的两种持锁区间，左边两次抓取，右边一次。" /></figure>
<p><strong>比较两列。</strong>每次读写都持锁。左边把判断结果带出锁外，另一人也能拿到同一张许可。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="claim-once-1" title="1 / 3　先看甲。"><img src="assets/diagrams/claim-once-1.svg" width="456" height="406" alt="甲读到未领取，分别处于拆开和连续两种锁范围。" /></figure>
<p><strong>先看甲。</strong>它读到没有记录。左边到此开锁，右边仍在临界区内。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="claim-once-2" title="2 / 3　让乙赶来。"><img src="assets/diagrams/claim-once-2.svg" width="456" height="406" alt="甲与乙先后各读到无；完整临界区已完成登记。" /></figure>
<p><strong>让乙赶来。</strong>左边乙也成功读到无记录；右边甲先登记，乙此时还不能检查。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="claim-once-3" title="3 / 3　再看返回。"><img src="assets/diagrams/claim-once-3.svg" width="456" height="406" alt="分离的两个临界区产生两次 Fetch，连续临界区只产生一次。" /></figure>
<p><strong>再看返回。</strong>左边乙依赖旧判断，仍要抓取。右边乙只能看到已领取，不会发出第二次请求。</p>
</div>
</div>
</form>

可以将不变量写成：每个 URL 最多有一个执行流从“未领取”改为“已领取”。检查与更新必须使用同一把锁；`Fetch` 这样的慢操作移到锁外，否则一个网络等待会阻塞其他 URL 的领取。完整课堂走读见[原片：already 是在哪一步读出的](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s2806)。

另一个易混淆点：代码字段叫 `fetched`，但它在实际 `Fetch` **之前**变成 true，表达的是“已经尝试／领取”，不是“抓取成功”。失败后不再重试是这个教学爬虫的选择，不能直接当成生产爬虫的完成状态机。

## 3. 互斥解决安全，等待解决推进

投票示例维护 `count`（赞成数）和 `finished`（已返回数）。实验性目标是“收够 5 票，或者 10 个请求全部返回”。这里的 5 是示例阈值，**不是十节点 Raft 的严格多数**。

从这个停止条件反推等待谓词：

$$
\text{等待}\iff \mathtt{count}<5 \land \mathtt{finished}\ne10.
$$

锁让读取两个计数与修改两个计数互不交错，却不会让等待者自动休眠。用一个循环不停加锁、检查、解锁，会忙等；加固定 `Sleep` 则在额外延迟与唤醒开销之间折中。

条件变量把这两个问题接起来：

- **状态才是真相**：是否能继续由上述谓词决定。
- `Wait` 需要在持锁时调用；它将释放关联锁与进入等待协调起来，返回前重新取得锁。
- 更新者在锁保护下改变状态，并通知等待者重新检查。
- `Wait` 放在 `for` 中，因为一次通知可能只意味着又收到一票，离目标还很远；其他等待者也可能先改变状态。

`Broadcast` 不保存“已经达成目标”的事实，也不等待接收者来接通知。若目标早已达成，新来的等待者应通过检查状态直接继续。反过来，**先无锁检查、再单独去睡**可能错过检查与入睡之间的通知。

<form class="rag-reel" id="vote-cond" tabindex="-1" aria-labelledby="vote-cond-title">
<div class="rag-toolbar">
<strong id="vote-cond-title">第七票把等待者叫醒，要不要走？</strong>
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
<figure class="diagram" id="vote-cond-full" title="全图 · 用两列跟踪同一把锁。"><img src="assets/diagrams/vote-cond.svg" width="456" height="406" alt="投票者更新两次，等待者在四比七处继续等，在五比八处退出。" /></figure>
<p><strong>用两列跟踪同一把锁。</strong>六票里四张赞成。依次再来反对、赞成各一张。为了看清过程，假设两次更新之间等待者抢回了锁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-cond-1" title="1 / 3　把锁让出来。"><img src="assets/diagrams/vote-cond-1.svg" width="456" height="406" alt="四张赞成、六张返回；等待者解锁。" /></figure>
<p><strong>把锁让出来。</strong>持锁检查后，用 Wait 交出锁并等待。若抓着锁等，谁也没法写入第七票。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-cond-2" title="2 / 3　第七票反对。"><img src="assets/diagrams/vote-cond-2.svg" width="456" height="406" alt="总数增至七，赞成数仍是四。" /></figure>
<p><strong>第七票反对。</strong>投票者写入、广播、退出临界区；等待者重新得到锁，再次判断为真。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-cond-3" title="3 / 3　第八票赞成。"><img src="assets/diagrams/vote-cond-3.svg" width="456" height="406" alt="总数八、赞成五，等待者可以继续。" /></figure>
<p><strong>第八票赞成。</strong>同样一次广播，结果却不同。这一回是计数让循环停下。</p>
</div>
</div>
</form>

[条件变量代码](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s2145)中读写都靠同一把 `mu`。若等待者还没来得及重新拿锁，第八票就已写入，它可能一次醒来就通过检查。这也说明，广播次数不能用来恢复票数。

从[第一版的循环](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t1260)到[第五版的接收条件](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s2330)，课堂对比了五种写法。归档中的 `vote-count-6.go` 收完全部十个结果，避免第 5 版提前停止接收造成的发送者滞留，但会放弃“够票便提前返回”的响应速度；课堂没有逐行讲解第 6 版。

## 4. 用所有权消除共享，不是用 channel 掩盖共享

channel 版爬虫让 coordinator 独占 `fetched` 和计数 `n`。worker 只抓取网页、送回链接列表。于是 map 不需要锁，因为只有一个执行流访问它。

推理 `n` 时，不要只说它是“goroutine 数”。更精确地说，它是**尚未消费的结果份数**：

- 起始 `n=1` 对应装有初始 URL 的种子消息；
- 每派出一个新 worker，`n` 加一；
- 每消费一份结果，`n` 减一；
- 失败 worker 也必须发送一份空结果，否则计数永远无法归零。

当一份结果中的新链接都已处理，且 `n=0`，才没有未来工作会从已派出的任务中产生。这里对完成的证明依赖“每个 worker 恰好回报一次”，不是依赖“channel 眼下为空”。

多个 worker 可以同时 `Fetch`，即使 coordinator 每次只接一份结果。串行化短小的调度决策，不等于串行化昂贵的网络抓取。

把[课堂 worker 的错误分支](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s3077)代入 `crawler.go` 的实际链接表。根指向 `pkg` 和 `cmd`；`pkg` 又指回根、指向 `cmd`、`fmt` 与 `os`。后两页只指回根和 `pkg`，而 `cmd` 根本没有内容。每次消费完整列表，计算 **新 n = 旧 n + 新领取数 − 1**。下面特意让 `pkg` 先于 `cmd` 回来，看看第二条指向 `cmd` 的边是否增加计数。

<form class="rag-reel" id="crawl-balance" tabindex="-1" aria-labelledby="crawl-balance-title">
<div class="rag-toolbar">
<strong id="crawl-balance-title">根只有两条链，为什么 n 能到 3？</strong>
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
<figure class="diagram" id="crawl-balance-full" title="全图 · 种子也占一个名额。"><img src="assets/diagrams/crawl-balance.svg" width="456" height="406" alt="六行余额依次是一、二、三、二、一、零。" /></figure>
<p><strong>种子也占一个名额。</strong>按列读：收到谁的结果、派了谁、还欠多少份结果。假定网络操作最终返回，包含错误返回。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="crawl-balance-1" title="1 / 5　起步。"><img src="assets/diagrams/crawl-balance-1.svg" width="456" height="406" alt="消费种子，派出根页，余额一。" /></figure>
<p><strong>起步。</strong>种子这份消息带来一个新 URL，消费一份，又产生一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="crawl-balance-2" title="2 / 5　分叉。"><img src="assets/diagrams/crawl-balance-2.svg" width="456" height="406" alt="消费根页，余额二。" /></figure>
<p><strong>分叉。</strong>根页回报两个新地址，派出 pkg 和 cmd。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="crawl-balance-3" title="3 / 5　去掉重复。"><img src="assets/diagrams/crawl-balance-3.svg" width="456" height="406" alt="pkg 的四条链只派出 fmt 和 os，余额三。" /></figure>
<p><strong>去掉重复。</strong>根与 cmd 都已领取；pkg 虽给了四个地址，却只产生两份新工作。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="crawl-balance-4" title="4 / 5　空列表也算回报。"><img src="assets/diagrams/crawl-balance-4.svg" width="456" height="406" alt="失败的 cmd 发回空列表，余额从三变二。" /></figure>
<p><strong>空列表也算回报。</strong>cmd 缺失，新增为零，余额仍要扣一。若直接返回不发消息，这里会永远多一。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="crawl-balance-5" title="5 / 5　环闭合。"><img src="assets/diagrams/crawl-balance-5.svg" width="456" height="406" alt="两份只含重复链接的回报使余额依次减到一和零。" /></figure>
<p><strong>环闭合。</strong>fmt 与 os 只带来旧地址，不再分派，余额最终归零。</p>
</div>
</div>
</form>

channel 自身可以安全地被多个 goroutine 使用，**发送的对象却不因此自动变成深拷贝**。若传递 slice，双方仍可能指向同一个底层数组。安全的交接需要发送前写完、发送后不再并发修改等所有权约定。回到[原片：种子启动](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s2929)与[一个 channel 为何仍能并发](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t3060)。

## 5. 为每个 goroutine 写下退出理由

投票 channel 版在收够 5 票后停止接收；剩余发送者可能永远卡住。`main` 结束会让整个进程退出，掩盖这个泄漏；把相同代码搬进长寿命服务器，问题就暴露了。

<form class="rag-reel" id="vote-exit" tabindex="-1" aria-labelledby="vote-exit-title">
<div class="rag-toolbar">
<strong id="vote-exit-title">第六个发送者在等谁？</strong>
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
<figure class="diagram" id="vote-exit-full" title="全图 · 十次发送的去向。"><img src="assets/diagrams/vote-exit.svg" width="456" height="406" alt="前五个交接成功，后五个发送阻塞；第六版收完十份。" /></figure>
<p><strong>十次发送的去向。</strong>上半是无缓冲、提前返回的第五版，下面是收齐结果的第六版。编号是抵达顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-exit-1" title="1 / 3　前四次交接。"><img src="assets/diagrams/vote-exit-1.svg" width="456" height="406" alt="四次交接后，接收者继续等待。" /></figure>
<p><strong>前四次交接。</strong>每一次都同时有发送者与接收者。小格记录接收历史，不是通道内的缓冲区。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-exit-2" title="2 / 3　第五次交接。"><img src="assets/diagrams/vote-exit-2.svg" width="456" height="406" alt="五张赞成票之后，剩下五次发送没有接收者。" /></figure>
<p><strong>第五次交接。</strong>循环退出，后五人即使已经拿到投票，也找不到接收者。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-exit-3" title="3 / 3　改用另一份退出合同。"><img src="assets/diagrams/vote-exit-3.svg" width="456" height="406" alt="十个编号全部被取走，接收者等到最后一票。" /></figure>
<p><strong>改用另一份退出合同。</strong>第六版固定接收十次。要尽早返回，也可以在此有限模型下为每次调用提供足够的独立缓冲。</p>
</div>
</div>
</form>

开头一小时做 60 轮。每轮最多剩 5 个，因此会积下 **300 个**发送者。若改成每轮独立的容量 5 缓冲，调用者最少取走 5 票，剩余最多 5 票，恰放得下；若另有超时允许零票提前走，这个容量证明立刻失效。这里假定每名发送者最多发一次，且无人提前关闭通道。

对每个后台工作问三件事：

1. 正常情况由谁接收它的最后一个结果？
2. 调用者提前返回时，它还能否结束？
3. 哪个事件宣布以后不会再发送／接收？

WaitGroup 适合等待一批工作的结束，但要在启动工作前登记 `Add`，并在所有返回路径配对 `Done`。它不保护工作内部的数据。条件变量、结果缓冲、继续排空结果或协作取消各解决不同约束，不能只靠“再开一个 goroutine”修复退出问题。

## 6. RPC 像函数调用，失败语义却不同

调用路径是：客户端封装参数 → RPC 库编码 → 网络 → 服务端分派 → handler → 回复编码 → 客户端解码。2021 `kv.go` 使用 `net/rpc`、TCP `:1234` 和 `KV.Get`／`KV.Put`；2026 Lab 2 的测试 RPC 接口、方法名和 Put 参数均不同。

至少区分两层结果：

- **传输层**：是否收到可用回复；
- **服务层**：收到的回复表示成功、键不存在，还是版本不匹配。

例如，收到了 `ErrNoKey` 仍是一次成功完成传输的 RPC。没有收到回复则可能是请求丢了、处理尚未完成、服务器执行后崩溃，或回复丢了。

<form class="rag-reel" id="kv-trip" tabindex="-1" aria-labelledby="kv-trip-title">
<div class="rag-toolbar">
<strong id="kv-trip-title">删去 main 里的 Put，第一条 Get 返回什么？</strong>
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
<figure class="diagram" id="kv-trip-full" title="全图 · 读一个不存在的键。"><img src="assets/diagrams/kv-trip.svg" width="456" height="406" alt="服务回复 ErrNoKey，调用错误为 nil。" /></figure>
<p><strong>读一个不存在的键。</strong>假设连接正常、表初始为空。调用本身成功，服务没有找到 subject；教学封装只取回空串。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-trip-1" title="1 / 3　先看入参。"><img src="assets/diagrams/kv-trip-1.svg" width="456" height="406" alt="客户端准备了值为 subject 的键。" /></figure>
<p><strong>先看入参。</strong>GetArgs 含 Key。传给 Call 的两个地址属于调用者，不是对远端内存的引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-trip-2" title="2 / 3　查找目标。"><img src="assets/diagrams/kv-trip-2.svg" width="456" height="406" alt="服务端分派 Get，锁内查找键。" /></figure>
<p><strong>查找目标。</strong>服务端从 KV.Get 找到注册对象及方法。并发请求共享同一个 map，因此在锁内查询。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-trip-3" title="3 / 3　读两个返回通道。"><img src="assets/diagrams/kv-trip-3.svg" width="456" height="406" alt="Get 返回 nil，回复结构内的 Err 字段等于 ErrNoKey。" /></figure>
<p><strong>读两个返回通道。</strong>handler 返回 nil，同时把 ErrNoKey 和空字符串填进回复。库交还控制权时，应用还需要检查 reply.Err。</p>
</div>
</div>
</form>

亲自对照[客户端请求常量和返回值](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s3558)、[两个 handler](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s3768)。把调用改成 `get("another")` 还不够，教学封装仍发 `subject`；即使键名改对了，若只返回 `reply.Value`，那么「键存在，值恰好为空串」与「键不存在」仍会混成一种观察。`Call` 自身的错误还可能来自编码、分派或方法返回的错误，不能把它一律解释为丢包。

| 语义 | 能承诺什么 | 不能推出什么 |
|---|---|---|
| 至少一次 | 在服务最终可达等推进条件下，持续重试可使操作执行 | 效果只发生一次 |
| 至多一次 | 某个逻辑操作的效果不超过一次 | 操作必定执行；调用者必定知道结果 |
| 恰好一次效果 | 重试、重复抑制与故障恢复共同维护一个效果 | 永久分区时仍保证及时返回；普通 RPC 库天然具备此性质 |

[板书把 RPC ≈ PC 改成了不等号](#/c/mit-6.824-2021/lec/lec02?v=draft&section=s4009)。下面故意改用讲义里的**应用重试**模型：两次尝试可走不同连接，服务器不去重，非同一 TCP 字节流乱序。写固定值一次和连续写两次似乎没有区别。若中间隔着另一笔写呢？

<form class="rag-reel" id="put-late" tabindex="-1" aria-labelledby="put-late-title">
<div class="rag-toolbar">
<strong id="put-late-title">两条 Put 都报成功，最终值一定是 20 吗？</strong>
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
<figure class="diagram" id="put-late-full" title="全图 · 从上向下追红线。"><img src="assets/diagrams/put-late.svg" width="456" height="406" alt="重发 A 写十、B 写二十、延迟的原 A 又写十。" /></figure>
<p><strong>从上向下追红线。</strong>原始 A 在路上耽搁，客户端先从重发的 A 得到成功，随后才发 B。图中只画到最后一次状态改变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="put-late-1" title="1 / 3　先成功的是重发。"><img src="assets/diagrams/put-late-1.svg" width="456" height="406" alt="服务第一次写入十并返回成功。" /></figure>
<p><strong>先成功的是重发。</strong>假设原 A 在较慢的连接中，客户端超时另发，重新发出的 A 抵达并写入 10。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="put-late-2" title="2 / 3　再发 B。"><img src="assets/diagrams/put-late-2.svg" width="456" height="406" alt="新请求 B 成功，服务端为二十。" /></figure>
<p><strong>再发 B。</strong>B 不是重试，写 20 并返回；两次逻辑调用在客户端并不重叠。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="put-late-3" title="3 / 3　原 A 才抵达。"><img src="assets/diagrams/put-late-3.svg" width="456" height="406" alt="延迟的红线抵达，值又变成十。" /></figure>
<p><strong>原 A 才抵达。</strong>若没有操作身份，服务器照做，20 被旧值覆盖。给同一次重试换新编号也会犯同样的错。</p>
</div>
</div>
</form>

把重发与原 A 绑定到同一 `(客户端, 序号)`。正在执行时先登记 pending；重复者等原结果或暂不处理，不能两边同时越过“尚未见过”。完成后重给旧答复。客户端若按序确认了一个连续前缀，服务器可以回收回复内容，但仍要挡住该前缀的迟到请求。若写入能跨崩溃幸存，判重依据也得随效果一起恢复。普通 `net/rpc` 不会自动替应用重发。

2021 讲义进一步讨论 XID、缓存回复、回收去重信息、正在执行的重复请求以及崩溃后的去重状态；课堂 63:00–67:07 只做概述，不能把这些内容说成逐项讲过。上述是通用机制，**本路线 Lab 2 不要求引入按客户端增长的去重表**，它用键版本约束写入，并通过 `ErrMaybe` 暴露不确定性。

进入 [Lab 2 指导](#/c/mit-6.824-2021/lab/kvsrv?v=guide)前，先读[线性一致性笔记](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)：RPC 的交付次数与服务的外部一致性规格是两个层次。

## 7. 自测

### 同一个锁分别保护“检查”和“写入”，为什么仍会重复领取？

<details><summary>展开答案</summary>

两段临界区之间释放了锁，另一个执行流可以插入并同样读到“未领取”。需要让检查与改变状态组成一个不可分割的事务式决策。没有数据竞争不代表没有逻辑竞争。

</details>

### `Wait` 被唤醒后能否直接宣布收到足够票数？

<details><summary>展开答案</summary>

不能。通知只说明值得重新检查。应在重新持有同一把锁时再次检查计数谓词，不能把通知次数当成票数。

</details>

### 一次 RPC 超时以后，可以向用户报告“写入失败，状态未变”吗？

<details><summary>展开答案</summary>

不能。服务器可能已修改状态，只是回复丢失。必须遵守上层 API 对不确定结果的约定；2026 Lab 2 还有明确的重发后 `ErrVersion` → `ErrMaybe` 规则。

</details>

### race detector 没报错，是否就证明程序正确？

<details><summary>展开答案</summary>

不是。它检查实际执行中缺乏同步的冲突访问；没有覆盖的路径、死锁、重复逻辑任务或错误的停止条件仍可能存在。默认保留 `-race`，同时用不变量推理。

</details>

### 迁移：十票改为严格多数，收了八票才有三票赞成，还等吗？

<details><summary>展开推理</summary>

严格多数至少六票；最多再加两票，只到五。若目标只是决定胜负，可立刻判负。原式只在全部返回后判负，并非最早判负的公式。若改成提前返回，再算发送者的退出条件：最早五张全反对就已不可能赢，仍可能剩五次发送。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–13:00 | [为什么用 Go 组织并发？](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t0000) |
| 13:00–21:00 | [两次加一，怎么只加上一次？](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t0780) |
| 21:00–41:00 | [收集投票：何时能停止等待？](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t1260) |
| 41:00–52:00 | [爬虫：谁来认领一个网址？](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t2460) |
| 52:00–67:07 | [RPC 隐藏了通信，能隐藏失败吗？](#/c/mit-6.824-2021/lec/lec02?v=draft&section=t3120) |

## 引用与来源

- MIT 6.824 Spring 2021，Frans Kaashoek，L2 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-rpc.txt)、[crawler.go](http://nil.csail.mit.edu/6.824/2021/notes/crawler.go)、[kv.go](http://nil.csail.mit.edu/6.824/2021/notes/kv.go)、[condvar.tar.gz](http://nil.csail.mit.edu/6.824/2021/notes/condvar.tar.gz)。全部读取，未执行代码。
- 视频 *Lecture 2: RPC and Threads*，ID `oZR76REwSyA`，英文自动字幕全部 1898 条；视频采样、时间与校订边界见本讲译稿。图解为编者重绘。
- [2021 课程首页](http://nil.csail.mit.edu/6.824/2021/)标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；正文重新组织并增加推导。
- Go Tour 与并发工具入口集中在[公共资料](#/c/mit-6.824-2021)。本讲不另将课堂提纲和代码复刻为课程资料。
