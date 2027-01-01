---
source: Castro 与 Liskov，Practical Byzantine Fault Tolerance（OSDI 1999）全文；MIT 6.5840 2026 L21 讲义、Derek Leung 幻灯片与 FAQ 的书面对照
license: 自主中文精读和分步图。课程自有文字按 CC BY 3.0 US 署名，论文与嘉宾课件归各自权利人。
status: 分读 1999 论文 14 页、MIT 文字讲义与 FAQ、2026 课表所列 23 页课件。保留教学简化、原型缺口与性能分母。
---

# PBFT 1999 精读：证据如何穿过换主、压缩与优化

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
</style>

**把一条日志删掉，下一任怎么知道不能再用它的位置？** 查论文时不要只翻到正常路径的箭头图。先找它可以用什么替代旧证据，再查落后副本从哪里拿到真正的数据。

§1–8 读 [Castro 与 Liskov 的论文](https://pdos.csail.mit.edu/6.824/papers/castro-practicalbft.pdf)，§9 辨别文字讲义与 FAQ 的简化。另附 Derek Leung 所讲的 2026 课件，可直达[封面 · 第 1 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p01)、[模型假设 · 第 11 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p11)、[法定集合 · 第 15 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p15)、[恢复证明 · 第 18 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p18)或[快路径 · 第 21 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p21)。

## 1. 先给论文建立一张阅读地图

读 PBFT 时，容易只记住三个消息名，却忽略协议为什么能一直运行。论文把几项不同工作放在一起：

| 原文范围（PDF 页码） | 要解决的工作 | 本站位置 |
|---|---|---|
| §1–3，1–3 页 | 威胁模型、服务目标、异步安全与弱同步活性、故障下界 | 课程笔记 §1–3、§8 |
| §4.1–4.2，3–5 页 | 请求身份、正常排序和三种状态谓词 | 课程笔记 §4–5；本页 §2.1 |
| §4.3–4.5，5–7 页 | 检查点、换主及正确性提纲 | 本页 §2–3；课程笔记 §6–8 |
| §4.6，7 页 | 应用非确定性 | 本页 §5 |
| §5，7–8 页 | 大回复、推测执行、只读路径、认证优化 | 本页 §4 |
| §6，9–10 页 | 复制库、BFS、检查点实现与增量摘要 | 本页 §6 |
| §7，10–13 页 | 微基准与 Andrew 工作负载 | 本页 §7 |
| §8–9、致谢和文献表，13–14 页 | 同时代工作的区别、结论与未完成方向 | 本页 §8 |

PBFT 的普通路径与两类交集证明在[课程笔记](#/c/mit-6.824-2021/lec/update-bft?v=notes)完整展开。本页重点读论文额外承担的恢复、实现和性能责任，最后对照教学文字中的简化。

## 2. 消息不是一串名字，而是一份可检查的证明

### 2.1 正常路径中容易漏掉的字段

论文先用数字签名描述算法，以便每一份转交的证据都能独立验证；实际 MAC 优化另见 §4.4。

| 消息 | 核心字段 | 字段承担的责任 |
|---|---|---|
| REQUEST | 操作 o、客户端时间戳 t、客户端 c | 请求身份、认证和去重 |
| PRE-PREPARE | view v、序号 n、摘要 d；主节点认证 | 证明主节点曾把此请求分配到此位置 |
| PREPARE / COMMIT | v、n、d、发送副本 i；i 的认证 | 统计不同身份的匹配消息，而不是只统计包数 |
| REPLY | v、t、c、i、结果 r；i 的认证 | 客户端确认请求及结果，同时学习当前 view |

PRE-PREPARE 的认证消息本体只含摘要，发送时可把请求正文 m 一起附上。故“请求跟着提议发来”和“换主证据不必携带整份请求”并不矛盾。数据传播与排序证据分离后，少了请求正文的副本仍必须补取并核对摘要。

备份接受提议要检查：请求和主节点认证有效；请求摘要吻合；view 是当前 view；同一个 `(v,n)` 没接受过不同摘要；n 在水位窗口内。PREPARE、COMMIT 也要检查认证、view 和序号。消息可乱序到达，收到了某些投票不代表自己已经满足完整 prepared 谓词。

客户端时间戳用于对**该客户端自己的请求**排序，不是要求全体客户端拥有同步物理时钟。论文基本描述假设一个客户端等上一请求完成再发下一请求。副本保存最后回复：已处理的请求可重发结果，旧时间戳不再执行。这份客户端进度不能在恢复时被无意忘掉，否则恢复应用数据却重新执行一次付款仍会出错。

### 2.2 VIEW-CHANGE 究竟报告什么（§4.4，第 5–6 页）

把消息结构记为 `VIEW-CHANGE(v+1, s, C, P, i)`：

- s：本副本最后一个稳定检查点的序号。
- C：证明 s 的 $2f+1$ 份匹配 CHECKPOINT 消息。
- P：所有高于 s、在本副本处 prepared 的请求的证据集合。每项包括有效 PRE-PREPARE 与 $2f$ 份匹配备份 PREPARE，不携带大请求正文。
- i：报告者身份；整份报告经认证。

它报告的不是“我听说的最大序号”，也不是无证据的“我已经执行了 x”。坏副本即使谎称很新，仍不能凭自己一个签名伪造正确成员的准备证据。

触发换主的副本停止接收旧路径的普通消息，但继续处理 checkpoint、view-change、new-view。超时只触发一次恢复尝试，不直接证明原主节点恶意。

### 2.3 新主如何构造可验证的后缀

新主收到其他副本的 $2f$ 份有效 VIEW-CHANGE，加上自己的报告，形成集合 V，共 $2f+1$ 份。然后：

1. 在 V 中找到最新的、有证书的稳定检查点序号 `min-s`。
2. 找出 V 的准备证据中最高的请求序号 `max-s`。
3. 对检查点之后、直到 `max-s` 的每个位置建立新 view 的提议。已有准备证据的，选 V 中**该位置最高旧 view**对应的请求；没有准备证据的，放入特殊 null 请求。
4. 用 `NEW-VIEW(v+1,V,O)` 传播报告集合及新提议集合 O。

这里“最高”有两种不同量：先找**序号**确定需要恢复多长的后缀，再对每一位置按**旧 view 号**选值。不能把最高 view 当成最新检查点序号，也不能只保留 V 中单个“最长日志”。

备份验 NEW-VIEW 时，要验证新主身份和签名、V 的报告及其内嵌证明，并自行执行同样的选择过程核对 O。成功后对 O 中提议发送 PREPARE，在新 view 重新走正常协议。证据不足的乱填值会被正确备份拒绝。

若缺实际请求或检查点状态，就向其他副本取回。NEW-VIEW 证明了“应该继承什么”，不代表所有数据已在本地。若某请求已被执行，重新经过协议也不能再次产生副作用。

### 2.4 正确性论证的两条路径（§4.5.1，第 6–7 页）

已本地提交请求的准备证据会与下一 view 的报告集合相交；跨多次换主继续继承，不能只证明相邻两任恰好没冲突就结束。论文说明两种延续方式：

- 请求仍在检查点后缀中：保留序号、选值证据，在新 view 重做协议。
- 新的稳定检查点已经覆盖它：检查点承诺其执行后的状态，水位又阻止重新为旧位置接纳请求。

因此旧消息可以删，旧约束不能删。完整形式化证明由论文指向另一份技术报告；这里读到的是 OSDI 论文中的证明提纲，未把外链报告计为已读。

## 3. 从稳定检查点恢复，而不是信任一台“最新服务器”

### 3.1 检查点证书与水位（§4.3，第 5 页）

普通检查点是“我执行到 s 后的状态”。稳定检查点还带有 $2f+1$ 个不同副本对 `(s,d)` 的认证消息。证书至少包含 $f+1$ 个正确副本的认可，才能支持垃圾回收和换主。

本地保留的逻辑状态包括最后一个稳定检查点、尚未稳定的检查点和当前状态。有了更新的稳定证书，才能丢弃其覆盖范围内的 PRE-PREPARE、PREPARE、COMMIT 及更早检查点信息。

低水位 h 取稳定检查点序号，高水位 $H=h+k$。论文用每 100 个请求做检查点、k 取 200 作为说明；实验实际用 128 和 256，二者不能混写为唯一协议常数。k 应足够容纳正在处理的后缀，否则协议会在检查点稳定之前耗尽窗口。

### 3.2 状态转移与局部补齐（§4.4、§6.1）

落后节点可向检查点证书中的签署者取状态；其中至少 $f+1$ 个正确，因此在通信条件允许时能取得该状态或更新的认证检查点。一个错误发送者不能仅凭“我有最新数据”获得信任，接收者要把内容与认证摘要相连。

论文建议把状态分成多个部分，为每部分记住最后修改它的请求序号；追赶时只传落后的部分。这是避免发送全状态的思路，正文没有给出一个可直接照抄的完整分块验证、故障重启恢复实现。

普通丢包也不必每次触发换主。§6.1 描述接收者驱动的 NACK：落后备份请求补发，回复可同时含稳定检查点的一部分和缺失协议消息；主节点长时间未见进展时也重发提议。换主中报告会持续重发，直到收到匹配 NEW-VIEW 或转向更高 view。

这些是**协议设计**描述。原论文复制库当时尚未实现换主和重传，不能把此段当作论文已经测过故障恢复性能的证据。

## 4. 四个优化，四组不能混淆的接受条件

### 4.1 让大结果只发一次（§5.1，第 7–8 页）

客户端指定一个副本返回完整结果，其他副本只回结果摘要。客户端用足够的匹配认证回复核验完整结果。指定副本不答或答错时，客户端重试并要求所有副本发完整结果。

减少的是大报文重复传输，不是把正确性全部委托给指定副本。一个数据副本加上其他成员的独立认证摘要，承担了不同职责。

### 4.2 推测执行省下一次等待，不省提交义务

普通路径有 request、pre-prepare、prepare、commit、reply 五次单向消息延迟。推测优化在 prepared 后提前执行并回 tentative reply，将关键路径降为四次，但有严格前提：所有较小序号都已执行，而且已知它们 committed。

客户端接受推测结果要收齐 $2f+1$ 份匹配 tentative reply，不能用普通路径的 $f+1$。这样至少 $f+1$ 个正确副本已 prepared，支撑该请求最终提交。收不齐则重发请求，等待 $f+1$ 份非推测回复。

一个只在少数副本上推测执行的请求，可能在换主时被 null 请求取代。这时相关副本须退回新 view 的稳定检查点或自己的最近检查点中较新的那个状态，再恢复后续处理。推测状态可以回退；已满足协议接受条件的客户端结果不能因此任意撤销。

### 4.3 只读请求不写日志，也不能随便读

只读快路径把请求广播给所有副本，副本验证请求认证、访问权限以及操作确实只读，然后在本地推测状态上求值。但要等这份状态包含的请求全部提交后，才发出回复，避免向客户端暴露未提交效果。

客户端需要 $2f+1$ 份相同结果。并发写可能使各副本观察到不同状态，收不齐不代表有人恶意；计时器到期后把读请求退回普通读写排序路径。

这是以快路径条件换取少一轮共识排序，不是“读不会修改状态，所以任何副本都可保证线性一致”。原 BFS 中 `read` 和 `lookup` 更新访问时间，严格语义下并非只读；应用操作名不能替代真实状态变化分析。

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

<form class="rag-reel" id="bft-replies" tabindex="-1" aria-labelledby="bft-replies-title">
<div class="rag-toolbar">
<strong id="bft-replies-title">四副本系统中，两张相同的答复何时才够？</strong>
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
<figure class="diagram" id="bft-replies-full" title="全图 · 先识别路径"><img src="assets/diagrams/bft-replies.svg" width="456" height="406" alt="三行回执分别点亮两名、三名和三名成员" /></figure>
<p><strong>先识别路径</strong>每行单独代表一次操作。不同身份、同一请求、结果匹配且认证有效的回复才可计数。普通两份，推测三份，只读快路径三份。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-replies-1" title="1 / 3　普通回复"><img src="assets/diagrams/bft-replies-1.svg" width="456" height="406" alt="普通一行 A、B 点亮，满足两份" /></figure>
<p><strong>普通回复</strong>两份中至少一人正确。它只有在本地提交并按序执行之后才发普通回复。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-replies-2" title="2 / 3　推测结果"><img src="assets/diagrams/bft-replies-2.svg" width="456" height="406" alt="第二行 A B C 三份齐，条件为推测执行" /></figure>
<p><strong>推测结果</strong>因为发得早，客户端改等三份，此时至少两名正确成员已准备。凑不齐不能把两份推测当作两份普通成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-replies-3" title="3 / 3　只读快路径"><img src="assets/diagrams/bft-replies-3.svg" width="456" height="406" alt="第三行也需三份，副本等待相关提交后再发出" /></figure>
<p><strong>只读快路径</strong>不经普通排序时也收三份。若并发写使返回值不同而凑不齐，应在超时后退回普通路径。</p>
</div>
</div>
</form>

### 4.4 MAC 向量不是可随便转交的签名（§5.2，第 8 页）

论文简化算法对消息逐一签名，实际优化仅对 VIEW-CHANGE 和 NEW-VIEW 使用数字签名；其他消息主要用 MAC。每个节点（包括活跃客户端）与每个副本共享会话密钥，多接收者消息带一个 authenticator，即按接收副本排列的 MAC 向量。单接收者回复只需一个 MAC。

重要差别在于：拿到 A 与 B 共享密钥的人可以检查两者之间的 MAC，但第三方不能仅凭它证明一定是 A 写的，因为 B 也知道该密钥。因此不能把 §4 的所有签名字符机械替换为 MAC，就认为换主证据仍一样可验证。论文明确说需要利用协议不变量改动算法，并把完整细节留给另一份技术报告；FAQ 又指向博士论文。本专题没有阅读全文外链文档。

论文实现采用 MD5 派生摘要、截断 MAC 和当时 RSA 参数，性能比较也来自当时机器；这些是历史实现选择，不作为今天新实现的密码学参数建议。这里只提炼“正常路径认证成本可以显著低于逐条公钥签名”这一工程结论。

## 5. 所有人同意一个错误时间，也不等于应用正确

状态机复制要求同一状态、同一操作产生同一结果。若每个副本各读自己的时钟作为文件修改时间，即使操作顺序一致，结果和检查点摘要仍可能分歧。

§4.6 的第一种办法是让主节点把非确定性选择与请求绑定，共同排序。它能阻止主节点给不同副本不同选择，却不能阻止主节点给所有人同一个不合法选择。因而副本还要基于应用状态，确定性地检查该选择或进行规范化处理。

有些规格需要副本共同提供输入：主节点收集 $2f+1$ 份认证值，把这个集合与请求一起排序，各副本在同一集合上用同一函数求值，例如中位数。中位数是聚合思路，不是无前提地证明结果等于真实物理时间。论文只在时钟已经足够同步等条件下讨论跳过这额外阶段的机会。

BFS 的具体实现中，主节点提出 `time-last-modified`、`time-last-accessed`，副本选择“主节点提值”与“此前已选最大值加一”中的较大者。这个规则确定性地保证内部单调性；不能把它夸大为严格认证外部世界的正确时间。

## 6. BFS 原型：哪些职责放在库，哪些放在服务

### 6.1 Figure 2 的边界（§6.1–6.2，第 9 页）

客户端的普通应用仍走内核 NFS 客户端，用户态 relay 把 NFS 请求交给复制库的 `invoke`。副本侧是复制库加用户态 NFS V2 服务 `snfsd`；复制库决定有序执行，服务负责实际文件系统状态。图中不是“每台机器直接启动一份未经改动的内核 NFS 服务”。

复制库通过 upcall 请求服务执行操作、创建／删除检查点、获取摘要及取回／安装状态。因此协议证明并不自动代替应用层正确性：服务必须提供相同初始状态、确定性执行、正确快照以及恢复接口。

论文使用 UDP 点对点与 IP multicast，本来就允许丢失、重复、乱序。安全判断建立在消息字段、认证、状态和证据上，不依赖网络恰好按发送顺序投递。

**实现完成度是独立问题：** §6.1 明确写当时复制库未实现 view changes 或 retransmissions；计时器处理已实现，性能实验只测 normal case。论文包含协议与证明提纲，不等于论文原型已经覆盖所有故障路径。

### 6.2 快照的成本如何摊薄（§6.3–6.4，第 10 页）

`snfsd` 把文件系统状态放在固定大小的内存映射文件里，借操作系统回写磁盘；文件系统使用 8KB 块，而检查点写时复制按 512 字节块管理，两种粒度不同。

创建检查点时为所有小块设置 copy-on-write 位，记录序号和摘要。某块第一次被后续操作改写时，先把旧内容和块编号存入检查点记录，再写新值并清位。因此多个逻辑时刻的状态不必复制整个文件系统。

读取某个检查点里的块时，先查该检查点的旧块记录，再查后续检查点；都没有则使用当前状态里的块。这依赖“第一次改写保存旧值”的约定，而不是随便从多个时间的块拼接。

<form class="rag-reel" id="bft-oldblock" tabindex="-1" aria-labelledby="bft-oldblock-title">
<div class="rag-toolbar">
<strong id="bft-oldblock-title">检查点 S 没保存块 b，能直接读当前值吗？</strong>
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
<figure class="diagram" id="bft-oldblock-full" title="全图 · 顺着时间向后找旧值"><img src="assets/diagrams/bft-oldblock.svg" width="456" height="406" alt="S 的记录为空，T 保留旧值甲，当前值乙；查找从 S 到 T" /></figure>
<p><strong>顺着时间向后找旧值</strong>假设 S、T 两份检查点记录都还保留，块 b 在 T 之后才第一次被改。读取 S 应先查 S，再查 T，找到甲就停。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-oldblock-1" title="1 / 4　创建 S"><img src="assets/diagrams/bft-oldblock-1.svg" width="456" height="406" alt="S 记录空，当前块是甲" /></figure>
<p><strong>创建 S</strong>当前 b 是甲。写时复制只建立跟踪信息，没有立即把每个块完整另存一份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-oldblock-2" title="2 / 4　创建 T"><img src="assets/diagrams/bft-oldblock-2.svg" width="456" height="406" alt="S 和 T 都空，当前值仍是甲" /></figure>
<p><strong>创建 T</strong>直到第二次检查点 b 都没改，所以两份检查点记录都不含它的旧副本。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-oldblock-3" title="3 / 4　写入乙"><img src="assets/diagrams/bft-oldblock-3.svg" width="456" height="406" alt="T 增加甲的旧块记录，当前块变乙" /></figure>
<p><strong>写入乙</strong>当前检查点 T 后的第一次修改要先为 T 留存甲。之后 b 才可被改为乙。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bft-oldblock-4" title="4 / 4　读回 S"><img src="assets/diagrams/bft-oldblock-4.svg" width="456" height="406" alt="绿色箭头从 S 指向 T，取出甲而非当前的乙" /></figure>
<p><strong>读回 S</strong>S 没有旧值说明从 S 到 T 之间没改这块。沿后续记录查到 T 的甲，这才是 S 所属的值。</p>
</div>
</div>
</form>

增量摘要采用 AdHash 思路：分别对“块编号 + 块值”哈希，再模一个大整数求和。发生修改时从旧总摘要减旧块贡献、加新块贡献。绑定块编号使内容换位置也影响承诺。正文给出机制，但完整密码学论证在外链文献，不能仅因求和方便就假设任意加法哈希都安全。

原型以复制提供写入稳定性，磁盘异步回写。这依赖原论文故障模型和足够正确副本仍保有状态，不意味着所有副本同时断电丢失内存后仍然可以恢复。后者不在该正常运行测量所证明的范围。

## 7. “只慢 3%”究竟比较了什么

### 7.1 实验配置与微基准（§7.1–7.2，第 10–11 页）

原文配置为一个客户端、两个 relay 进程、四个副本；133MHz Alpha 工作站、128MB 内存、Digital Unix 4.0、隔离的 10Mbit/s 交换网络。检查点间隔为 128 请求，水位窗口为 256。所有结果来自无换主的正常路径。

Table 1 对不做应用工作的 null 操作测时，参数／结果大小以 KB 表示；每组测 10,000 次，做三轮并报中位数。几个关键对照（单位 ms）：

| 参数／结果 | 复制读写 | 复制只读 | 不复制 |
|---|---:|---:|---:|
| 0/0 | 3.35 | 1.62 | 0.82 |
| 4/0 | 14.19 | 6.98 | 4.62 |
| 0/4 | 8.01 | 5.94 | 4.66 |

0/0 读写约增加 309%，显然不是 3%。这是协议开销最显眼的场景：应用不工作、对照服务保障较弱，固定通信与认证成本占比很高。只读快路径减少轮数；大结果只发一次的优化，使 0/4 与 4/0 的额外代价也不同。

对 Rampart 的数量级比较不是完全同机器复测：原文引用对方数字，再按机器 SPECint92 比例保守折算。其结论须连同估算方法看，不升级为今日实现之间的直接 benchmark。

### 7.2 Andrew 工作负载的两个分母（第 12 页，Tables 2–3）

Andrew 包含建目录、复制源码树、检查文件状态、读取数据和编译链接五阶段。原文每配置跑十轮，报告平均时间。整个工作负载有很多客户端本地计算，协议开销因而被摊薄。

| 配置 | 总时长（秒） | 解释 |
|---|---:|---|
| BFS-strict | 64.48 | 保留严格访问时间语义的复制服务 |
| BFS，read-only lookup | 61.07 | 把 lookup 改成只读，放宽原语义以多用快路径 |
| BFS-nr | 51.07 | 相同基础服务去掉复制／检查点；回复前不保证磁盘写稳，未提供相同 NFS V2 语义 |
| NFS-std | 62.52 | Digital Unix 标准 NFS V2，通过磁盘写入保证相关操作稳定性 |

所以两句都可能正确：BFS-strict 比 BFS-nr 慢约 26%，同时比 NFS-std 慢约 3%。前者更接近同实现添加复制的成本，后者说明最终服务在该工作负载上接近已有商用实现，但还包含不同写稳方式带来的差异。

<form class="rag-reel" id="bft-andrew" tabindex="-1" aria-labelledby="bft-andrew-title">
<div class="rag-toolbar">
<strong id="bft-andrew-title">同一份 64.48 秒的成绩，怎么一会儿慢 26%，一会儿慢 3%？</strong>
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
<figure class="diagram" id="bft-andrew-full" title="全图 · 先挑对照组"><img src="assets/diagrams/bft-andrew.svg" width="456" height="406" alt="严格复制六十四点四八秒，去复制五十一点零七秒，标准 NFS 六十二点五二秒" /></figure>
<p><strong>先挑对照组</strong>按原表总时长作图，三条长度从同一零点起算。严格复制分别比去复制版多 13.41 秒、比标准 NFS 多 1.96 秒。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-andrew-1" title="1 / 3　先取分子"><img src="assets/diagrams/bft-andrew-1.svg" width="456" height="406" alt="第一条为严格复制服务用时 64.48 秒" /></figure>
<p><strong>先取分子</strong>每项都是整个 Andrew 负载的报告时间，不是一次调用的延迟。先标出严格语义的 BFS。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-andrew-2" title="2 / 3　对比去复制版"><img src="assets/diagrams/bft-andrew-2.svg" width="456" height="406" alt="较短条为 BFS-nr，用时 51.07 秒" /></figure>
<p><strong>对比去复制版</strong>差值 13.41 除以 51.07，约为 26.3%。基础服务接近，却没有等价的写稳保证。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-andrew-3" title="3 / 3　对比标准 NFS"><img src="assets/diagrams/bft-andrew-3.svg" width="456" height="406" alt="标准 NFS 的 62.52 秒接近第一条，差 1.96 秒" /></figure>
<p><strong>对比标准 NFS</strong>此时差值变成 1.96，分母改成 62.52，约为 3.1%。这是工作负载和服务实现的比较，不是协议固定开销。</p>
</div>
</div>
</form>

read-only lookup 版本比 NFS-std 快约 2%，也要带上语义变化，不能当作“同语义 BFT 天生更快”。论文并未由这些实验测得恶意主节点攻击、广域网、大集群或持续恢复时的性能。

## 8. 原论文完成的贡献与留下的边界

§8 把系统与 Paxos／Viewstamped Replication、异步 Byzantine agreement、Rampart／SecureRing、Phalanx 区分。重要对照是：PBFT 换主只换提议者，不需要为进展把被超时怀疑的成员逐出集合。若把诚实慢节点错删，原有“坏节点不到三分之一”的比例可能失效。

论文还强调通用状态机可执行跨多个变量的任意确定性操作；不能把单变量读写库或仅有共识核心的协议视为已经提供相同服务接口。这里仅讨论论文给出的区别，没有另行阅读全文被比较系统。

结尾承认无法遮蔽所有副本共有的软件错误，并把 witness、减少完整状态副本数列为未来工作。FAQ 指向 proactive recovery 和 BASE，用以讨论长期攻击与异构实现，但这些外链不是 1999 本文已经实现的功能。

特别要区分两种“恢复”：正确但落后的副本补齐检查点／日志，与一个已经被攻陷的副本经可信清理重新加入不是同一过程。论文摘要的 simultaneous faults 不能被读成“攻击者可轮流攻陷无限台，只要每瞬间少于 f 台即可”。FAQ 对本文描述采取生命周期内不超过 f 个坏节点的边界，移动攻击者与主动恢复需要额外机制。

## 9. 教学材料对照：哪些短句不能直接当规格

把 [MIT 文字讲义](https://pdos.csail.mit.edu/6.824/notes/l-bft.txt)当成一串逐步改错的草图读：成绩从 A 改为 B，先让所有人答一致才通过，再试三取二、四取三，最后引入主节点排序和跨视图承诺。全等可能被一人堵死；三取二可能读旧值；四取三虽然不轻易接受旧值，却可能两边各得两票。解决最后一个问题靠排序与恢复，不是无限提高票数。

[课程 FAQ](https://pdos.csail.mit.edu/6.824/papers/bft-faq.txt)另问了乱序、回复门槛、指定主节点、认证优化和故障预算。对照下表时分清「中间方案」「助记简写」和原文定义。

| 教学文字位置 | 容易产生的理解 | 按原论文与适用范围校正 |
|---|---|---|
| 讲义第 1 行 | 这是 2026 原始新讲义 | 内部仍为“2024 Lecture 22”；2026 课表链接它，不等于文件标题已更新 |
| 讲义 47–50 行、幻灯片 11／13 页 | 论文要求所有客户端诚实 | 论文 §3 明确允许任意数量恶意客户端，保证正确客户端所见一致；访问控制另负责限制其权限 |
| 幻灯片 12 页 `Verify ok` 的简写 | 验签通过就证明发送者诚实 | 只有在验证某个正确节点的可信公钥、密钥未泄露时，才限制攻击者不能伪造它；坏节点自己的签名同样可通过 |
| 讲义 176–188、288–295 行 | 所有副本都发 PREPARE，收 $2f+1$ 份才 prepared | 论文 §4.2 是一个主节点 PRE-PREPARE 加 $2f$ 个不同备份 PREPARE；COMMIT 才收 $2f+1$ 份 |
| 讲义最初让客户端发给所有副本 | 每次普通请求必须全广播 | 论文 §4.1 正常先发主节点，超时后才广播；只读快路径另当别论 |
| 讲义简化换主列表 | 看到任意旧准备项就全保留 | 论文按位置选择最高旧 view 的有效准备证据，并有稳定检查点／空洞规则 |
| FAQ 84–93 行 | 本地提交意味着此前已有 $2f+1$ 个正确副本提交 | 不成立。$2f+1$ 个 COMMIT 发送者中至少 $f+1$ 个正确且 prepared，这才是跨 view 交集论证所需 |
| FAQ 对三分之一界限的简答 | 一切协议／所有同步模型都不可能越过此界 | 下界必须连同 PBFT 的通信模型及安全、活性目标；换成 fork consistency 已是另一种目标 |

幻灯片第 15 页明确说单客户端演进受 Baudet／Danezis／Sonnino 2020 启发；第 17 页只有“Recovery example”提示，没有实际展开例子。没有视频或板书记录，不能用后来协议或自编对话补成 Derek Leung 的课堂实录。

同样，幻灯片“每个 view 是新日志”是教学类比，不能理解为重置已完成历史；其 Bitcoin 吞吐与延迟量级、讲义和 FAQ 中 Stellar／Hyperledger／Algorand 等产品提及只属资料背景。本专题没有以这些短句建立现代产品状态或替换 1999 PBFT。

## 课件对读 · 2026 L21 从故障模型到整本日志

以下按 [MIT 课件 PDF](https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf) 的物理顺序逐页读。点图可放大，页码直达官网相应页。短标题页只说明它提出的问题；解释中的推演和论文校注不是现场发言。

### 1–8 · 从分叉、支付回到线性一致的状态机

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="2026 课件 · 第 1 页 · 这份课件的第 21 讲是哪一年？"><img src="assets/slides/mit-update-bft-p01.webp" width="1920" height="1440" alt="2026 课件 · 第 1 页：标题写 6.5840、Byzantine Fault Tolerance、Lecture 21" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">2026 课件 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">这份课件的第 21 讲是哪一年？</h4>
<p>标题为 MIT 6.5840 的第 21 讲，主题是拜占庭容错。讲师 Derek Leung 据 2026 年课表。另一个文字讲义文件内仍写 2024 年第 22 讲，指定论文则发表于 1999 年。三种编号不可互换。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="2026 课件 · 第 2 页 · 先把上一周的两种保证分开"><img src="assets/slides/mit-update-bft-p02.webp" width="1920" height="1440" alt="2026 课件 · 第 2 页：上一周主题下并列 SUNDR 与 Bitcoin 的课号" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">2026 课件 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">先把上一周的两种保证分开</h4>
<p>课件回顾第 19 讲 SUNDR 的分叉一致性与第 20 讲 Bitcoin 的去中心化支付。这两讲在本站 2021 主课对应第 18、19 讲。前者限制分叉后如何相遇，后者处理开放参与下怎样收敛。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="2026 课件 · 第 3 页 · 开放参与的难点"><img src="assets/slides/mit-update-bft-p03.webp" width="1920" height="1440" alt="2026 课件 · 第 3 页：支付一行下出现开放系统能否复制状态的提问" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">2026 课件 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">开放参与的难点</h4>
<p>页面淡化 SUNDR，把问题收窄到「在开放系统中能否复制状态」。参与身份不由一张预先固定的成员表给出；不能直接照搬按机器个数计票的规则。页上的赞语不是对某个不可能性定理的反例。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="2026 课件 · 第 4 页 · 能收敛，不等于给出确定完成点"><img src="assets/slides/mit-update-bft-p04.webp" width="1920" height="1440" alt="2026 课件 · 第 4 页：下方红字标支付吞吐、六块等待与线性一致性的限制" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">2026 课件 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">能收敛，不等于给出确定完成点</h4>
<p>红字列出约每分钟一千笔、六块深度约一小时，并指出没有线性一致保证。这是这一页的量级对照，不是实时网络统计；等更多确认与一旦完成就必然保留是两种承诺。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="2026 课件 · 第 5 页 · 换一个目标：像一台正确机器那样执行"><img src="assets/slides/mit-update-bft-p05.webp" width="1920" height="1440" alt="2026 课件 · 第 5 页：Raft 的线性一致与等待恢复，下面保留上页红字" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">2026 课件 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">换一个目标：像一台正确机器那样执行</h4>
<p>上半页换成 Raft。网络不通时可以先等，仍希望已经对外完成的操作不被以后推翻。底部红字是上一页的对照项，并非给 Raft 标了支付吞吐。中间新增问题：若副本会偏离协议怎么办？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="2026 课件 · 第 6 页 · 故障不再只表示停止工作"><img src="assets/slides/mit-update-bft-p06.webp" width="1920" height="1440" alt="2026 课件 · 第 6 页：中央问题强调 malicious，下方给出 Byzantine 及出处" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">2026 课件 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">故障不再只表示停止工作</h4>
<p>问题中恶意副本被加下划线，旁注引出 Byzantine 和 Lamport、Shostak、Pease 1982。一个副本可以继续答复，却对同一序号给不同对象不同内容；普通超时检测看不出全部偏差。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="2026 课件 · 第 7 页 · 1999 年的 Practical BFT"><img src="assets/slides/mit-update-bft-p07.webp" width="1920" height="1440" alt="2026 课件 · 第 7 页：上方新增 PBFT 论文作者年份及对后续协议的影响" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">2026 课件 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">1999 年的 Practical BFT</h4>
<p>标题换成 Castro 与 Liskov 的论文。它把拜占庭模型带进通用状态机复制，并影响后续账本协议。与开放账本有历史联系，不等于原 PBFT 就解决了开放成员资格。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="2026 课件 · 第 8 页 · 讲者的三段经历"><img src="assets/slides/mit-update-bft-p08.webp" width="1920" height="1440" alt="2026 课件 · 第 8 页：课程项目、Algorand 工作与博士阶段形式化验证三项经历" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">2026 课件 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">讲者的三段经历</h4>
<p>从课程项目中实现 PBFT，到公司里的 BFT 协议，再到用形式化验证研究实现正确性。这里是讲者自述；不能据此把 1999 原型写成已形式化验证，也不能把公司实现当成原论文副本。</p>
</div>
</div>
</div>
</section>

### 9–13 · 认证能替我们作什么判断？

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="2026 课件 · 第 9 页 · 先用熟悉的 Raft 词汇定位"><img src="assets/slides/mit-update-bft-p09.webp" width="1920" height="1440" alt="2026 课件 · 第 9 页：标题强调 PBFT 处理更强故障，列出主节点、视图和超时" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">2026 课件 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">先用熟悉的 Raft 词汇定位</h4>
<p>两者都在复制状态机。leader 可类比 primary，任期可类比 view，也都有超时。但现在主节点可能向各人给出不同的条目，任期和超时的名字相近不代表继承规则也相同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="2026 课件 · 第 10 页 · 再补上三项额外要求"><img src="assets/slides/mit-update-bft-p10.webp" width="1920" height="1440" alt="2026 课件 · 第 10 页：下半页增加真实性、正确成员数量、领导公平性三条" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">2026 课件 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">再补上三项额外要求</h4>
<p>课件增列消息真实性、更多正确节点、主导权轮换的公平性。分别对应能辨认发送者、法定集合必有正确交点，以及持续遇到故障主节点时仍有机会换到正确主节点。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="2026 课件 · 第 11 页 · 把安全前提与进展前提拆开"><img src="assets/slides/mit-update-bft-p11.webp" width="1920" height="1440" alt="2026 课件 · 第 11 页：假设分为网络和节点两组，含客户端诚实的简记" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">2026 课件 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">把安全前提与进展前提拆开</h4>
<p>消息可重排，延迟会妨碍进展；至多 f 个副本偏离协议，正确成员的认证受保护。「客户端诚实」是教学简化。论文 §3 允许任意数量故障客户端，保证正确客户端所见的服务行为，应用仍须做访问控制。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="2026 课件 · 第 12 页 · 能认出发言者，不保证发言为真"><img src="assets/slides/mit-update-bft-p12.webp" width="1920" height="1440" alt="2026 课件 · 第 12 页：接口与两条性质分列，末行从 Verify ok 推出来源的简写需限定" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">2026 课件 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">能认出发言者，不保证发言为真</h4>
<p>三行列生成密钥、签名、验证的接口。底部 Verify ok 的简写须连同「所验的是正确节点对应的可信公钥」来读。若用的是故障成员自己的公钥，它的两份冲突说法也完全可能各自通过验证。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="2026 课件 · 第 13 页 · 回头问：这些假设现实吗？"><img src="assets/slides/mit-update-bft-p13.webp" width="1920" height="1440" alt="2026 课件 · 第 13 页：假设清单右上角出现红色 Realistic 提问" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">2026 课件 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">回头问：这些假设现实吗？</h4>
<p>和第 11 页相同的清单上多了红色追问。若四台机器依赖同一份错误状态或同一个会共同失效的实现，部署四份不自动等于至多一份会错。成员、故障相关性和通信条件要单独论证。</p>
</div>
</div>
</div>
</section>

### 14–18 · 从一个客户端推到多方排序

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="2026 课件 · 第 14 页 · 先只留一个客户端"><img src="assets/slides/mit-update-bft-p14.webp" width="1920" height="1440" alt="2026 课件 · 第 14 页：构造 PBFT 的题页只给出从一个客户端开始" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">2026 课件 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">先只留一个客户端</h4>
<p>只有一个客户端且一次发一条请求，就能先搁置并发排序，专看「下一次读是否会忘掉前一次写」。文字讲义用成绩文件举例；笔记另用 0 和 1 演算，不冒充这张题页的板书。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="2026 课件 · 第 15 页 · 三分之一界限到底从哪里来？"><img src="assets/slides/mit-update-bft-p15.webp" width="1920" height="1440" alt="2026 课件 · 第 15 页：单客户端页列 N、法定集合下限和不依赖故障副本的上限" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">2026 课件 · 第 15 页</a></div></header>
<div>
<h4 id="p15-title">三分之一界限到底从哪里来？</h4>
<p>按最小配置 N = 3f + 1，取 2f + 1 人。两集合至少交于 f + 1 人，其中至少一人正确；同时即使 f 人沉默也能凑齐。仅说每组都有诚实多数还不够，得证明交集中有正确者且它不双重背书。</p>
<p>页下注明单客户端推演受 Baudet、Danezis、Sonnino 2020 启发。若额外加副本却不调整门槛，交集要重新算。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="2026 课件 · 第 16 页 · 多位客户端并发，谁定先后？"><img src="assets/slides/mit-update-bft-p16.webp" width="1920" height="1440" alt="2026 课件 · 第 16 页：两个短句先提出需要主节点，再问主节点故障怎么办" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">2026 课件 · 第 16 页</a></div></header>
<div>
<h4 id="p16-title">多位客户端并发，谁定先后？</h4>
<p>若两个正确副本先后接收写 1 与写 2 的顺序相反，各自忠实执行也可能得出不同结果。主节点为请求分配候选序号。这里写 elect 是在提出选主问题；PBFT 的具体规则是按 view 轮转。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="2026 课件 · 第 17 页 · 为什么恢复会让协议变贵？"><img src="assets/slides/mit-update-bft-p17.webp" width="1920" height="1440" alt="2026 课件 · 第 17 页：Faulty primaries 之下只有代价说明和恢复例提示" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">2026 课件 · 第 17 页</a></div></header>
<div>
<h4 id="p17-title">为什么恢复会让协议变贵？</h4>
<p>这一页只提示故障主节点与 Recovery example，没有给出消息轨迹。可以带着自己的问题读论文：只有 A 一人收齐证据，下一任完全没等 A 就建好新视图，会怎样？这是导读问题，不是现场例子的补录。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="2026 课件 · 第 18 页 · 恢复报告要附上能独立检查的证据"><img src="assets/slides/mit-update-bft-p18.webp" width="1920" height="1440" alt="2026 课件 · 第 18 页：两行分别提出 prepare 互发和为恢复信息附上凭据" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">2026 课件 · 第 18 页</a></div></header>
<div>
<h4 id="p18-title">恢复报告要附上能独立检查的证据</h4>
<p>新增全互发的 prepare 轮；恢复消息不能只是「我记得做过」，需要附可核验的证据。对照论文 §4.2：主节点发 PRE-PREPARE，备份发 PREPARE。这里的全互发是通信形态的简写，不是让主节点再发一张 PREPARE。</p>
</div>
</div>
</div>
</section>

### 19–23 · 换主、检查点与优化分别保留什么？

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="2026 课件 · 第 19 页 · 给正确主节点一个足够长的机会"><img src="assets/slides/mit-update-bft-p19.webp" width="1920" height="1440" alt="2026 课件 · 第 19 页：对照 Raft 后引出主节点轮换和指数增长的换主超时" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">2026 课件 · 第 19 页</a></div></header>
<div>
<h4 id="p19-title">给正确主节点一个足够长的机会</h4>
<p>既要继承足够新的信息，又不能让同一个故障主节点一直占位。主节点随 view 轮转，换主报告彼此传递，等待时间逐步增加。超时只触发恢复，不能证明原主有错，更不授权抹去历史。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="2026 课件 · 第 20 页 · 从一个位置扩展为整本日志"><img src="assets/slides/mit-update-bft-p20.webp" width="1920" height="1440" alt="2026 课件 · 第 20 页：同页列出流水线、水位、检查点、提交互发和客户端回复门槛" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">2026 课件 · 第 20 页</a></div></header>
<div>
<h4 id="p20-title">从一个位置扩展为整本日志</h4>
<p>主节点能流水分配多个请求；水位限制可接纳的序号，检查点压缩已完成前缀。「每个 view 一份新日志」不可读成历史清零。COMMIT 也是副本间互发，普通客户端只等 f + 1 份匹配回复，是因为其中至少一份来自已按协议执行的正确副本。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="2026 课件 · 第 21 页 · 每一种优化都要带接受条件"><img src="assets/slides/mit-update-bft-p21.webp" width="1920" height="1440" alt="2026 课件 · 第 21 页：五项优化依次为摘要、推测、只读、认证和网络补发" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">2026 课件 · 第 21 页</a></div></header>
<div>
<h4 id="p21-title">每一种优化都要带接受条件</h4>
<p>摘要节省大值的传输；推测回复和只读路径换用更严格的回复数；MAC 改变证据如何验证；NACK 用于补缺。把它们分别对回论文 §5、§6.1。列在优化页不等于当年原型已实现全部恢复路径。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="2026 课件 · 第 22 页 · 不仅复制状态，还得复制足以恢复的证据"><img src="assets/slides/mit-update-bft-p22.webp" width="1920" height="1440" alt="2026 课件 · 第 22 页：总结页突出保留提交证据及限制单个节点影响" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">2026 课件 · 第 22 页</a></div></header>
<div>
<h4 id="p22-title">不仅复制状态，还得复制足以恢复的证据</h4>
<p>重点是别丢失约束未来选择的提交依据。检查点能替代旧消息，前提是有可验证的状态承诺。身份认证只是前提之一；限制单个成员的决定权才让一份错误陈述不能左右全局。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="2026 课件 · 第 23 页 · 最后一个问题留给读者"><img src="assets/slides/mit-update-bft-p23.webp" width="1920" height="1440" alt="2026 课件 · 第 23 页：结论页底部新增 Questions，无具体问答文字" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">2026 课件 · 第 23 页</a></div></header>
<div>
<h4 id="p23-title">最后一个问题留给读者</h4>
<p>上页总结原样保留，底部只增加 Questions。自测：本地执行过的请求在换主材料中找不到逐条 PREPARE，必然是错误吗？若已由更高的稳定检查点覆盖，就不必再带旧消息；若两处都没依据，才需要追查。此题为编者所拟。</p>
</div>
</div>
</div>
</section>

### 迁移题：只读查询更新了访问时间，能直接使用只读快路径吗？

<details><summary>展开推演</summary>

先看服务的可观察语义。若后续请求能读到这次更新时间，查询已经改变状态，不能只凭名字叫 read 就走快路径。要么交给普通有序执行，要么明确改变语义、让读取不再更新那个字段。比较论文的两份成绩时也必须说明这项差别。

</details>

## 引用与来源

- **论文**：Miguel Castro、Barbara Liskov，[Practical Byzantine Fault Tolerance](https://pdos.csail.mit.edu/6.824/papers/castro-practicalbft.pdf)，Third Symposium on Operating Systems Design and Implementation，1999。完整 14 页，摘要、§1–9、致谢和 37 条文献条目已读；两幅图、三张表、公式及消息排版均实际查看。论文引用的证明、MAC 技术报告及其他文献正文未读。
- **课程书面材料**：MIT 6.5840 [2026 L21（Derek Leung）](https://pdos.csail.mit.edu/6.824/schedule.html)；[讲义](https://pdos.csail.mit.edu/6.824/notes/l-bft.txt)全文 342 行；[幻灯片](https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf)全 23 页；[FAQ](https://pdos.csail.mit.edu/6.824/papers/bft-faq.txt)全文 206 行。讲义／FAQ 未独立署个人作者，归属 MIT 课程；幻灯片讲师据课表归属 Derek Leung，不将其内容归为 Castro／Liskov 原文。
- **许可与改写**：MIT 课程主页链接 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，用于课程自有文字的署名与改写。嘉宾课件原页与外部论文不套用课程网站许可。表格是围绕所读实验数据的学习整理。
- **快照**：2026 年 5 月 7 日课表的课件第 1 页为 Lecture 21；所链讲义仍保留 2024 年第 22 讲字样。文件部署日期不代替作品内部日期。
- 没有视频、时间轴或课堂问答可恢复。本页未运行复制库、BFS、协议模型、密码学实现或课程实验；论文实验结果与本次静态阅读明确分开。
