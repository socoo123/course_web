---
source: MIT 6.824 Spring 2021 L18 SUNDR；完整英文字幕、指定论文至 §3.3.2、2021 讲义／FAQ，与既有 2026 讲义对照
license: 自主中文笔记和推导；论文未确认全文译权，视频独立 CC Attribution 标签未注明版本，2021 课程自有文字 CC BY 3.0 US。
status: 例子区分文件内容、操作版本与观察历史。范围至 2004 论文 §3.3.2；并发部分仅局部对照。2021 课堂两次屏幕中断与分组缺口保留在译稿中。
---

# SUNDR：只读了一次文件，为什么也要签名？

A 改了填表说明，把“金额（元）”改成“金额（分）”。B 读到新说明，才把样表里的 6 改成 600。两次修改都已完成，C 去下载。**旧说明和新样表分别出自本人，还能把它们一起发给用户吗？**

这是自拟的串行发布例。先别管网络怎样传输，按 A、B 的顺序，每做一步就把目录抄一遍。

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

<form class="rag-reel" id="revision-pairs" tabindex="-1" aria-labelledby="revision-pairs-title">
<div class="rag-toolbar">
<strong id="revision-pairs-title">两份真文件能否组成一份从未发布过的目录？</strong>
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
<figure class="diagram" id="revision-pairs-full" title="全图 · 缺少的那一行"><img src="assets/diagrams/revision-pairs.svg" width="456" height="406" alt="顺序经过 00、10 和 11，红色 01 不在其中。" /></figure>
<p><strong>缺少的那一行</strong>说明 0 配样表 1，会把 600 分读成 600 元。两份都能找到原作者，却从来没有一起出现在这条串行历史中。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="revision-pairs-1" title="1 / 4　把旧版记成 0"><img src="assets/diagrams/revision-pairs-1.svg" width="456" height="406" alt="两份内容都是零版。" /></figure>
<p><strong>把旧版记成 0</strong>初始说明写元，样表填 6。先记下一对内容版本。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="revision-pairs-2" title="2 / 4　只更新说明"><img src="assets/diagrams/revision-pairs-2.svg" width="456" height="406" alt="说明为一，样表仍为零。" /></figure>
<p><strong>只更新说明</strong>A 先改单位。即使这时的组合不适合发布，历史里仍确实有过它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="revision-pairs-3" title="3 / 4　再更新样表"><img src="assets/diagrams/revision-pairs-3.svg" width="456" height="406" alt="说明和样表现在都是一版。" /></figure>
<p><strong>再更新样表</strong>B 看过说明 1 后才写出样表 1。两份新版对应的是 600 分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="revision-pairs-4" title="4 / 4　逐行去找"><img src="assets/diagrams/revision-pairs-4.svg" width="456" height="406" alt="红色 01 与三条真实状态逐行对照。" /></figure>
<p><strong>逐行去找</strong>找不到说明 0 配样表 1。文件各自的来源和这一对的出处，是两个问题。</p>
</div>
</div>
</form>

这张表也揭示了一道边界：`(1,0)` 确实出现过，**出现过不代表业务上适合发布**。若要求两份文件一起切换，还需要发布或快照机制。课堂用的是 [Zoobar 的两个文件 · 14:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t0840)。

## 1. 三个层次，分别需要什么证据

设远端返回一个文件。至少要区分三个问题：

| 问题 | 所需证据 | 单独不能保证 |
|---|---|---|
| 这串字节有没有被换掉？ | 已可信的哈希或合法签名 | 它是当前最新版 |
| 谁有权把它放在这个位置？ | 可信身份、文件身份／目录关系、授权规则 | 它与其他文件版本相容 |
| 这次观察能否与此前历史相容？ | 记住自己的进度，验证跨用户历史承诺 | 所有用户一定看见同一最新状态 |

SUNDR 主要补的是第三层，同时依赖前两层。它不让一个恶意服务器自动变成诚实服务器，而是缩小它能**不被发现地欺骗诚实客户端**的方式。

在 [签名与版本 · 24:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t1440) 处先问：证据证明的是这一份文件，还是它与同目录其他文件的先后关系？

## 2. 从最小反例推出“读也是状态变化”

回到 C 的下载：如果说明和样表是分两次取的，服务器返回的历史每次都能自圆其说，检查目录中的单个版本组合还管用吗？

假设旧历史是 P，真实历史已经扩展为 `P → A → B`。只读客户端 C 第一次收到 P，下一次收到完整历史。两次签名都正确，历史也只增长；若 C 从未签署自己看到的 P，服务器没有留下“当时把 C 放在旧世界”的共同证据。

让 C 的读产生签名记录 r 后，服务器就面对两条历史：

<form class="rag-reel" id="read-receipt" tabindex="-1" aria-labelledby="read-receipt-title">
<div class="rag-toolbar">
<strong id="read-receipt-title">给第一次读留张收据，下一次能接到哪里？</strong>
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
<figure class="diagram" id="read-receipt-full" title="全图 · 两个紧接 P 的承诺"><img src="assets/diagrams/read-receipt.svg" width="456" height="406" alt="共同 P 后分出 A、B 与 C 的读 r，不能跨接。" /></figure>
<p><strong>两个紧接 P 的承诺</strong>上支的 A 和下支的 r 都承诺自己紧接 P。两者不能在一条串行历史里同时保持这个位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-receipt-1" title="1 / 4　读没有留下操作"><img src="assets/diagrams/read-receipt-1.svg" width="456" height="406" alt="上支的 P、A、B 可以解释为从 P 延展。" /></figure>
<p><strong>读没有留下操作</strong>如果 C 不签，P 能自然延伸为 P、A、B。单看两次下载结果，C 不能知道修改早就发生过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-receipt-2" title="2 / 4　C 只看见 P 就签了 r"><img src="assets/diagrams/read-receipt-2.svg" width="456" height="406" alt="下支在 P 后添加紫色读记录 r。" /></figure>
<p><strong>C 只看见 P 就签了 r</strong>记录 r 说明 C 做这次 fetch 时看到的是 P，不是 P、A、B。文件块没有变化。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-receipt-3" title="3 / 4　先查自己的最后一项"><img src="assets/diagrams/read-receipt-3.svg" width="456" height="406" alt="上支与下支之间画叉，指出缺少自己的 r。" /></figure>
<p><strong>先查自己的最后一项</strong>直接给 C 上支，r 就消失了。C 保留的本地进度使这种接法无法通过。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-receipt-4" title="4 / 4　再查前缀位置"><img src="assets/diagrams/read-receipt-4.svg" width="456" height="406" alt="括号把都紧接 P 的 A 与 r 圈在一起。" /></figure>
<p><strong>再查前缀位置</strong>两份承诺各自固定了 P 后的第一项。改变任何一方的位置，原来签过的前缀就不再相符。</p>
</div>
</div>
</form>

两条记录的限制不同：本地进度要求 **r 还在**，签过的前缀要求 **r 还在原来的位置**。重看讨论可从 [分组题 · 42:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t2520) 跳到 [只读客户端 · 49:18](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t2958)，再对照 [把 fetch 记下来 · 63:22](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t3802)。

- C 承诺的：`P → r`。
- 其他人承诺的：`P → A → B`。

要让 C 下次看见 B，就必须保留 r。r 放到 A 前面，会改变 A 的前缀；r 放到 B 后面，会改变 r 自己的前缀；放在中间又改变后续签名。没有诚实用户私钥，不能完成这种拼接。

这解释了一个容易反直觉的事实：**读文件无需修改文件块，却必须推进观察者的历史承诺。** 串行 SUNDR 中，即使 i-handle 不变，本人的版本号仍加一。

对照 [old 和 new 两个绿字 · 53:46](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s3226) 与 [补写在 A 左侧的 prefix · 65:17](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s3917)。如果第一次读时只见左边的前缀，C 的签名能否出现在画布上两次修改之后？

也解释了本地持久状态的必要性：若 C 忘记 r，下一次就没有锚点要求服务器保留它。签名私钥不能替代“我已经见过什么”的记忆。

## 3. 三个不变量，把密码学和分布式语义接上

### 3.1 授权不变量：合法签名者必须也有写权限

“某个密钥签了它”不等于“该密钥有权修改此文件”。从根公钥、用户／组定义到目录、inode 身份，都必须有可信关联。

因此恶意用户可以破坏自己被授权写的内容，不能伪造别人的权限。SUNDR 不判断源码逻辑是否善意，只限制谁能令哪些修改被接受。

### 3.2 自身连续性不变量：新承诺必须保留自己的旧承诺

客户端不能被随意回滚，也不能主动跳过自己已经签署的分支。实现中要带着最后操作信息换机器；多个设备共享身份时，也必须遵守这一单用户序列假设。

这与 Raft 保留已提交前缀的直觉相似，但信任模型不同：Raft 的日志成员按协议行动，SUNDR 的存储端可能故意伪造整个视图，因此客户端持有的密码学锚点不可省略。

### 3.3 共同前缀不变量：不能共享后续承诺，却各自承诺相反过去

在串行协议中，如果两个诚实用户签过不兼容历史，服务器不能让它们接受共同的后续历史而不暴露问题。这是 fork consistency 的“不能无痕合拢”。

它没有承诺“永远不会分叉”，也没有承诺“每次分叉立即报警”。服务器若永久隔离两边，双方可能一直不知道对方最近做过什么。

把 [下行只有一格 · 70:19](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s4219) 和 [下行多出 B1、B2 · 71:46](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s4306) 并排想：第一幅还可能只是晚同步了一阵，第二幅的共同前缀在哪里结束？

## 4. 版本向量是检查证据，不是合并指令

现在把文件内容版次放到一边，改数**操作**。下面这对数取自论文 Figure 4；两个分量依次对应 A、B：

$$
x=(3,1),\qquad y=(2,2).
$$

逐分量比较时，$x\not\le y$ 且 $y\not\le x$。x 对 A 更近，y 对 B 更近；没有一个是另一个的兼容后继。

<form class="rag-reel" id="vector-order" tabindex="-1" aria-labelledby="vector-order-title">
<div class="rag-toolbar">
<strong id="vector-order-title">往右和往上都算前进，为什么到不了同一份承诺？</strong>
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
<figure class="diagram" id="vector-order-full" title="全图 · 上界不等于合法后继"><img src="assets/diagrams/vector-order.svg" width="456" height="406" alt="坐标平面标出共同点、右侧 x 和上方 y，右上界区域不表示已签历史。" /></figure>
<p><strong>上界不等于合法后继</strong>从共同点出发，x、y 各自增长一个分量。右上区域里的点可作为数字上界，却不能让 x 和 y 彼此有序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vector-order-1" title="1 / 3　先固定横轴"><img src="assets/diagrams/vector-order-1.svg" width="456" height="406" alt="从二一向右到三一。" /></figure>
<p><strong>先固定横轴</strong>A 从 2 走到 3，B 仍是 1。两份向量可以排成先后。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vector-order-2" title="2 / 3　再从原点位向上走"><img src="assets/diagrams/vector-order-2.svg" width="456" height="406" alt="另一支从二一向上到二二。" /></figure>
<p><strong>再从原点位向上走</strong>B 从 1 到 2，A 仍为 2。y 比 x 高，却在它左边。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vector-order-3" title="3 / 3　圈出共同的数值上界"><img src="assets/diagrams/vector-order-3.svg" width="456" height="406" alt="右上角涂色，最小上界三二未签。" /></figure>
<p><strong>圈出共同的数值上界</strong>即使新点大于等于两者，旧的两项仍不可比，整个集合仍排不成一列。</p>
</div>
</div>
</form>

把 y 改成 `(3,2)` 就不同了：原来的 x 可以排在它之前。但若旧 y 已存在，**再加一个** `(3,2)` 不会消除 x 与旧 y 的冲突。对照 [版本向量串起用户树 · 79:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t4740)。

一个常见错误是：“取逐分量最大值 `(3,2)`，不就统一了吗？”这里的向量不是无签名统计数字。每项绑定用户的 i-handle 和签名，客户端签新结构之前要验证旧结构与自己的新结构能一起排序。任意取 max 只是造了一个数字，并没有获得合法的历史承诺。

另一个错误是只检查服务端返回的 VSL 有没有最大值。客户端还要按各 principal 的已认证最新项构造自己的 z，把 **z 也纳入全序检查**。否则可能放过“B 声称见过 A1，却只给客户端 A0”的组合。具体公式和反例见课程资料 §5.2。

## 5. 哈希树压缩的是内容，版本结构压缩的是观察关系

把原始大日志替换成当前状态，要同时保住两种信息：

1. **内容承诺**：i-handle 经哈希树认证该用户／组拥有的数据。
2. **历史承诺**：签名版本向量说明这份状态形成时已看见哪些其他操作。

只做第一项，就回到“多个真实文件被恶意混搭”；只做第二项而不绑定内容，服务器又可以对同一计数返回任意字节。

<form class="rag-reel" id="owner-path" tabindex="-1" aria-labelledby="owner-path-title">
<div class="rag-toolbar">
<strong id="owner-path-title">改一个块，树上哪些地方必须跟着变？</strong>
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
<figure class="diagram" id="owner-path-full" title="全图 · 只改一条祖先路径"><img src="assets/diagrams/owner-path.svg" width="456" height="406" alt="绿色路径从 X 的块零到用户根，灰色路径未变。" /></figure>
<p><strong>只改一条祖先路径</strong>X 的块 0、inode 与表中对应路径更新，得到新根；仍可以复用 X 的块 1 和 Y 的旧信息。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="owner-path-1" title="1 / 4　先找文件的两个块"><img src="assets/diagrams/owner-path-1.svg" width="456" height="406" alt="两个数据块指向 X，X 与 Y 共用用户根。" /></figure>
<p><strong>先找文件的两个块</strong>图中两个底层块都属于 X。Y 是同一拥有者的另一文件，数据块未画。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="owner-path-2" title="2 / 4　写入块 0 的新内容"><img src="assets/diagrams/owner-path-2.svg" width="456" height="406" alt="只有底层块零变为绿色。" /></figure>
<p><strong>写入块 0 的新内容</strong>块 1 没动。此时旧的 inode 还不能代表新文件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="owner-path-3" title="3 / 4　更新 inode X"><img src="assets/diagrams/owner-path-3.svg" width="456" height="406" alt="绿色到达 X 的 inode，Y 保持灰色。" /></figure>
<p><strong>更新 inode X</strong>它记入块 0 的新引用，保留块 1 的原引用。Y 的 inode 不用动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="owner-path-4" title="4 / 4　沿表更新到根"><img src="assets/diagrams/owner-path-4.svg" width="456" height="406" alt="绿色沿左支到达新根，未更改文件继续复用。" /></figure>
<p><strong>沿表更新到根</strong>沿 i-table 把 X 的变化传到新 i-handle。随后还要把根同观察历史一起认证。</p>
</div>
</div>
</form>

可以倒着读 [按拥有者分树 · 77:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t4620) 与 [叶子究竟是什么 · 86:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t5160) 的问答。图中箭头表示更新影响向上走；读取验证则从已认证的根往下查。

按拥有者分树也不是普通性能分片而已。它把可签署的状态范围与写权限对齐，避免把所有用户的任意写权集中到一个共同私钥。组文件通过额外间接层解决共享权限，不能把“每用户一棵树”理解成禁止协作。

放大 [用户表和 inode 上的绿圈 · 79:16](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s4756)，从数据块一路往左读。再换到 [A、B 各自的版本结构 · 81:50](#/c/mit-6.824-2021/lec/lec18?v=draft&section=s4910)：第一幅求出的根，在第二幅只是签名覆盖的一部分。

## 6. 用四个边界阻止过度推论

### 6.1 完整性不等于新鲜度

旧值可能有正确签名、正确哈希和相容向量。只要没有违背客户端已有锚点，服务器仍可能沿旧分支继续隐瞒别人。要确认更广泛的新鲜度，需要可信在线参与者或服务器之外的通信。

### 6.2 发现分叉不等于自动解决分叉

两个人交换不兼容的签名记录，可以揭示问题；但保留哪边、怎样挽救另一边的合法工作、如何恢复应用状态，是额外机制。SUNDR 没有自动给两边排出一个新全局账本。

这也是与后续 Bitcoin 的重要分界：同样出现“fork”一词，不表示机制、信任假设和恢复语义相同。

### 6.3 多次读不自动组成事务

如果两个写确实在两次读之间发生，读取跨过更新边界可能完全合法。课堂反例是在更新早已完成后，服务器先隐藏再企图无痕接回。不要把阻止该攻击扩大成任意文件集合的原子部署保证；需要一致快照时仍须应用或文件系统提供相应接口。

### 6.4 串行正确不等于并发正确

Serialized SUNDR 仍让一个操作等待上一个操作。直接撤销锁，诚实并发也会产生不可比较向量，不能一律判为恶意。

2021 讲义比录像末尾多提了 update certificates。课程资料 §6 解释它为何必要并标出局部已读边界；指定阅读止于 §3.3.2，不把并发方案、性能和实现算作已通读。

## 7. 时间戳盒子到底买到了什么

可信盒子不是给每个数据包贴一个日期那么简单。它作为独立、诚实的用户持续签署新的历史，使看到其近期操作的客户端拥有一个共同参照。

<form class="rag-reel" id="witness-time" tabindex="-1" aria-labelledby="witness-time-title">
<div class="rag-toolbar">
<strong id="witness-time-title">五秒一次更新，乙十秒没看到新的，能断言什么？</strong>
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
<figure class="diagram" id="witness-time-full" title="全图 · 缺少近期证据"><img src="assets/diagrams/witness-time.svg" width="456" height="406" alt="盒子在零、五、十、十五秒更新，甲见到十，乙只见到五。" /></figure>
<p><strong>缺少近期证据</strong>到第 15 秒，甲最近看到 10，乙只到 5。两人共同见过 5，却不能只凭这一点断言之后仍同步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="witness-time-1" title="1 / 3　找到共同参照"><img src="assets/diagrams/witness-time-1.svg" width="456" height="406" alt="两条接收线都记录了第五秒更新。" /></figure>
<p><strong>找到共同参照</strong>这里把时间简化成同一时钟。甲、乙都看到了盒子第 5 秒的那次已签操作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="witness-time-2" title="2 / 3　甲又见到一项"><img src="assets/diagrams/witness-time-2.svg" width="456" height="406" alt="十秒更新只到甲。" /></figure>
<p><strong>甲又见到一项</strong>甲见到第 10 秒的更新，只能直接约束它自己的观察；不能替乙作证。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="witness-time-3" title="3 / 3　第 15 秒检查乙"><img src="assets/diagrams/witness-time-3.svg" width="456" height="406" alt="乙最后一项仍为五，证据已旧十秒。" /></figure>
<p><strong>第 15 秒检查乙</strong>乙手中证据的年龄是 15 减 5。是否暂停取决于接受策略，超时本身不能说明原因。</p>
</div>
</div>
</form>

比较 [交换历史 · 73:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t4380)、[时间戳盒子 · 75:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t4500) 和 [为什么盒子本身要可信 · 89:00](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t5340)。一次是主动比较两份承诺，一次是双方分别检查同一位见证者的近期活动。

- 有近期更新：可以约束与盒子及其他观察者的历史关系和分叉窗口。
- 只有很旧的更新时间：不能证明现在还在同一视图。
- 完全没有新更新：可能是分叉、拒绝服务、网络问题或盒子故障。

所以它增加的是可验证的新鲜度信息及信任前提，不能保证原恶意服务器必须回答。若在缺失更新时暂停，就用可用性换取保守一致性。

## 8. 自测

### 题 1：给每个文件签上文件名和版本号，为什么还不够？

<details><summary>答案</summary>

能减少换名和部分回放问题，但客户端还不知道各文件版本的依赖关系，也不知道它没有见过的更高版本是否存在。攻击者可能混搭合法签名的旧新文件。还需关联历史与本地锚点，不能靠独立版本号推断全局最新。

</details>

### 题 2：纯读操作的 i-handle 不变，自己的版本号能不变吗？

<details><summary>答案</summary>

不能。读产生新的观察承诺；不推进用户版本、不保留这次承诺，就可能让服务器先给旧前缀、后给新历史而没有留下冲突证据。文件内容未变与协议状态未变是不同概念。

</details>

### 题 3：A 的向量 `(4,2)`、B 的向量 `(4,3)` 不同，是否已经证明分叉？

<details><summary>答案</summary>

没有。前者逐分量不大于后者，可能只是正常较早观察。还要检查签名、各自本地锚点和完整版本集合。不可比较才是这个串行协议的关键冲突形状，而“不同”不是。

</details>

### 题 4：所有返回块都通过哈希检查，能证明没读到旧目录吗？

<details><summary>答案</summary>

不能。攻击者可返回一整棵自洽旧树。要验证根来自合法拥有者并与版本历史和本地锚点一致。即使这些都通过，也仍可能处在被永久隔离的分支，而非全局最新视图。

</details>

### 题 5：客户端丢了本地状态，从服务器下载自己的最新签名结构，能安全恢复吗？

<details><summary>答案</summary>

仅靠恶意服务器不能知道它给的是否真是自己的最后操作。它可能提供旧的合法结构。因此论文要求迁移设备时保留最后操作信息，或使用额外可信恢复渠道。签名不可伪造不代表旧签名不可重放。

</details>

### 题 6：发现不兼容向量后，取 max 并重新签名可否修复？

<details><summary>答案</summary>

这违反正常协议的兼容性检查，并可能替服务器掩盖分叉。若要人工恢复，需要明确离开旧协议历史、处理两边数据和重新建立信任；不是正常操作中的无痕自动合并。

</details>

### 题 7：timestamp box 五秒更新一次，六秒没看到就证明攻击了吗？

<details><summary>答案</summary>

没有唯一证明。盒子可能停机，网络可能延迟，服务器也可能拒绝服务。系统可以在缺少足够近期证据时停止接受结果，但不能把超时唯一归因于分叉。

</details>

### 题 8：把 Raft 服务器的每条消息都签名，就能应对这里的拜占庭模型吗？

<details><summary>答案</summary>

不能。签名只能证明谁签了哪条消息；恶意参与者仍可对不同对象签署矛盾消息、违反状态转移或隐瞒数据。Raft 的故障模型与 SUNDR 的证明责任不同，密码学认证不能自动把 crash-fault 协议升级为 Byzantine-fault 协议。

</details>

## 9. 与已有课程连接

[L12 Frangipani](#/c/mit-6.824-2021/lec/lec12?v=notes)把文件系统逻辑放在客户端，SUNDR 延续这种结构，却改变了对底层存储的信任。[L11 链复制](#/c/mit-6.824-2021/lec/lec11?v=notes)强调“数据继承”和“谁有权回答”要分别证明；这里进一步要求回答者即使恶意，也不能伪造客户端已承诺的过去。

[L13 事务](#/c/mit-6.824-2021/lec/lec13?v=notes)讨论一起提交、一起可见；SUNDR 的文件版本相容性不自动替代它。本路线 2026 实验仍用既定 Go 接口与固定提交，不把论文 RPC 当实验实现要求。

## 迁移题：两次读都诚实，样表还会错吗？

改回正常顺序：C 先取走“元”的说明并签 r；随后 A 改成“分”，B 把 6 改成 600；C 最后取样表。C 拿到的两份文件仍配错了。哪一项检查应该失败？

<details><summary>展开推演</summary>

没有一项必然失败。`P → r → A → B → C 读样表` 是一条合法串行历史，每个人都保留了自己的位置。开头的表在问某一时刻的一对文件，这里却跨了两个时刻。要交付一份一致的材料，可以把两文件放进同一不可变发布版本，让两次取件都指向该版本。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–21:00 | [服务器不再可信，客户端还能确认什么？](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t0000) |
| 21:00–38:00 | [一个文件真实，不等于整段历史完整](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t1260) |
| 38:00–63:22 | [为什么一次读也要在历史里留痕？](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t2280) |
| 63:22–77:00 | [分开以后，还能不留痕迹地合并吗？](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t3802) |
| 77:00–83:40 | [用树和版本向量表示一段历史](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t4620) |
| 83:40–91:04 | [课后追问：验证、旧状态与外部见证](#/c/mit-6.824-2021/lec/lec18?v=draft&section=t5020) |

## 引用与来源

- 真实课堂顺序、Zoobar 例子、全部可辨认问答和技术校注见[中文译稿](#/c/mit-6.824-2021/lec/lec18?v=draft)。本页反例和自测为编者提炼，不冒充课堂原话。
- [课程资料](#/c/mit-6.824-2021/lec/lec18?v=materials)给出论文页码、Figures 1–5、精确 VSL 公式、组结构、2021 与 2026 真实差异。2021 `until Section 3.4` 和 2026 `through the end of Section 3.3.2` 分别保留，两者落实到 §3.4 标题前。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-sundr.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/sundr-faq.txt)、[SUNDR 2004 论文](http://nil.csail.mit.edu/6.824/2021/papers/li-sundr.pdf)。填表发布和见证者时间线为自拟，版本向量与树形结构按论文解释。未读外链形式证明，未运行原型或实验。
