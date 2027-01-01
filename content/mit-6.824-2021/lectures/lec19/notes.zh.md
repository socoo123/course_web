---
source: MIT 6.824 Spring 2021 L19；完整英文字幕、讲义/FAQ、Bitcoin 2008 白皮书与 Nielsen 2013 文章的 UBC 替代快照
license: 自主中文学习笔记；课程自有文字 CC BY 3.0 US。视频独立 CC Attribution 标签版本未明，两份阅读全文翻译许可未确认。
status: 聚焦状态转换、传播与有效历史选择。微例为编者构造，不是网络实测。按 2008 白皮书、2013 Nielsen 文章的 UBC 快照和 2021 课堂区分历史口径；未核音或检查现代客户端。
---

# Bitcoin：签名都对，哪一笔付款算数？

你的钱包里只有一个能用的输出，值 12 聪。给甲付 7 聪，手续费 1 聪。**要把剩下的 4 聪留给下次用，应该继续引用刚才那笔 12，还是换一个编号？**

先把钱包的余额显示遮住，画一张只有两列的表：输出编号、还能不能花。再给同一段历史接上两个不同后继，看看哪几行会变。这里用小整数说明账本规则，忽略转发策略和最小经济金额，不是实际付款建议。

## 1. 先把三个判断拆开

Bitcoin 中最容易混淆的三个问题是：

1. **授权：** 这次花费是否满足旧输出规定的条件？
2. **有效性：** 在给定历史下，这个输出仍未花费，金额等约束是否满足？
3. **历史选择：** 网络出现多个分别有效的分支时，暂时采用哪一个？

签名主要服务于第一项。状态转换检查服务于第二项。PoW 与累计工作量选择规则服务于第三项。三者组合才构成支付账本；任何一项都不能替代另两项。

一个人可以用自己的真实密钥给两笔冲突支付都签名；这不是伪造。攻击者也可以做出工作量很高但内部交易无效的链；这不要求正常全节点接受它。

先看 [拿铁店如何查授权 · 10:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t0600)，再看 [两杯拿铁 · 13:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t0780)，最后问 [SUNDR 能否选出一个收款人 · 20:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t1200)。真实输入输出结构见[课程资料 §10–11](#/c/mit-6.824-2021/lec/lec19?v=materials)。

## 2. 核心状态不是“每个人有多少余额”，而是哪些输出尚可花费

用 $U$ 表示当前已验证分支的 UTXO 集合。一个条目可简写为：

$$
(txid,index)\mapsto(value,spendCondition).
$$

普通交易 $T$ 消费若干旧输出，建立若干新输出。把它看作状态机操作，至少有以下必要条件：

- 每个输入引用在 $U$ 中存在，且同一交易内不能重复消费同一个引用。
- 每个输入满足对应的花费条件；不是简单相信“发送者名字”字段。
- 普通交易输出总额不超过输入总额，差额是手续费。
- 按块内次序验证时，先前交易已消费的输出不能被后来交易再次消费。

通过后，概念上的状态转换是：

$$
U'=(U\setminus Inputs(T))\cup Outputs(T).
$$

这是编者用集合表达的学习模型，不是完整验证器规格；coinbase、脚本限制和历史实现细节还有额外规则。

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

<form class="rag-reel" id="numbered-change" tabindex="-1" aria-labelledby="numbered-change-title">
<div class="rag-toolbar">
<strong id="numbered-change-title">余额还有 4，为什么旧编号已经不能花？</strong>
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
<figure class="diagram" id="numbered-change-full" title="全图 · 换成新的输出编号"><img src="assets/diagrams/numbered-change.svg" width="456" height="406" alt="旧输出十二移除，两个新输出为七和四，差额一为手续费。" /></figure>
<p><strong>换成新的输出编号</strong>旧引用 P:0 被整项删除。新交易 T 产生 T:0 和 T:1；付款人此后能用的是 T:1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="numbered-change-1" title="1 / 4　核对旧状态"><img src="assets/diagrams/numbered-change-1.svg" width="456" height="406" alt="原集合有一个 P 的第零项，金额十二。" /></figure>
<p><strong>核对旧状态</strong>这里的 P:0 是交易 P 的第 0 个输出，冒号后不是金额。先核对它存在并满足花费条件。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="numbered-change-2" title="2 / 4　把找零写进交易"><img src="assets/diagrams/numbered-change-2.svg" width="456" height="406" alt="T 产生第零项七和第一项四。" /></figure>
<p><strong>把找零写进交易</strong>T 把 7 分给收款人，另列 4 归还付款人。两个收款条件、两个输出编号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="numbered-change-3" title="3 / 4　划掉旧引用"><img src="assets/diagrams/numbered-change-3.svg" width="456" height="406" alt="十二被移除，差额一以虚线标出。" /></figure>
<p><strong>划掉旧引用</strong>剩余差额 1 是普通交易手续费，并不是第三笔可花的新输出。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="numbered-change-4" title="4 / 4　再付一笔时"><img src="assets/diagrams/numbered-change-4.svg" width="456" height="406" alt="虚框圈起交易的两个新输出。" /></figure>
<p><strong>再付一笔时</strong>如果付款人要继续花自己那 4，下一笔要引用 T:1。全网状态还包括甲控制的 T:0。</p>
</div>
</div>
</form>

把找零一行删掉试试：`12 − 7 = 5` 全是差额，旧编号不会自动“缩成 4”。课堂 [简化交易 · 06:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t0360) 暂时只画一条所有权关系，真实输入输出见阅读页 §10–11。

### 两条不变量

**单次消费：** 在一条有效历史中，一个输出至多被消费一次。

**普通交易金额守恒：** 输入总额 = 新输出总额 + 非负手续费。

前者不是说两个冲突交易不可能被签出、传播，甚至暂时分别进入不同分支；它限定的是一条已验证历史。后者也不是说系统没有新币发行，发行有独立的特殊规则。

## 3. 选择有效历史，不是投票决定无效状态也算有效

收到两条候选历史后，分两步判断：

1. 先按本节点接受的规则验证交易和区块，排除无效分支。
2. 只在剩下的有效分支中比较累计工作量。

“工作量最多”之前隐含着“我按接受的规则验证过”。若把两步交换，最强算力者就成了能修改任意余额的绝对管理员，那不是白皮书讨论的保障。

<form class="rag-reel" id="select-and-apply" tabindex="-1" aria-labelledby="select-and-apply-title">
<div class="rag-toolbar">
<strong id="select-and-apply-title">同样能从 P:0 出发，两个后继能一起保留吗？</strong>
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
<figure class="diagram" id="select-and-apply-full" title="全图 · 在有效分支间改选"><img src="assets/diagrams/select-and-apply.svg" width="456" height="406" alt="给甲的一块与给乙的两块竞争，下支成为选中历史。" /></figure>
<p><strong>在有效分支间改选</strong>两条支路都从尚未花费的 P:0 出发。下支后来多一个等难度后继，节点切换到它，重新得到这一支的状态。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="select-and-apply-1" title="1 / 4　先看到给甲的一块"><img src="assets/diagrams/select-and-apply-1.svg" width="456" height="406" alt="单支从 P 的零号输出延到给甲的交易。" /></figure>
<p><strong>先看到给甲的一块</strong>甲这笔按共同父状态有效。当前视图移除 P:0，承认甲的新输出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="select-and-apply-2" title="2 / 4　再看到另一个后继"><img src="assets/diagrams/select-and-apply-2.svg" width="456" height="406" alt="甲与乙两支同为一个单位增量。" /></figure>
<p><strong>再看到另一个后继</strong>给乙也要从共同父状态开始验证，不能拿已经执行甲的状态去判它作为兄弟块是否有效。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="select-and-apply-3" title="3 / 4　比较有效后缀"><img src="assets/diagrams/select-and-apply-3.svg" width="456" height="406" alt="给乙的一支又有一个后继。" /></figure>
<p><strong>比较有效后缀</strong>公共前缀贡献相同，这里只算分歧之后的增量。下支是 2，上支是 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="select-and-apply-4" title="4 / 4　按新历史更新状态"><img src="assets/diagrams/select-and-apply-4.svg" width="456" height="406" alt="上支被撤回，下支占用原引用。" /></figure>
<p><strong>按新历史更新状态</strong>从共同父状态改走下支。此时给甲的付款已经冲突，不能再把它附在后面。</p>
</div>
</div>
</form>

这也解释了为什么 [同父的两个有效后继 · 50:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t3000) 要先退回共同父状态比较。**验证一个兄弟块**和**在当前链头再追加一块**，用的输入集合不同。

| 行为 | 大量算力能否直接赋予这种能力 |
|---|---|
| 给别人的输出伪造有效签名 | 不能，除非密码学或密钥保护前提另外失败 |
| 让同一有效链同时接受两次消费同一输出 | 正常验证者会拒绝 |
| 用替代历史撤销攻击者自己的付款 | 可以尝试；成功概率取决于算力、深度、通信等条件 |
| 故意不把某些交易放入自己挖的块 | 可以；优势算力可进一步影响包含与活性 |
| 只用更多注册身份获得更多出块权重 | 不行，身份本身不增加哈希尝试能力 |

因此“51% 攻击”不能缩成“超过一半就能随便花任何人的钱”。反过来，“攻击者不到一半”也不是一张零风险保险：它仍可能幸运地重组浅层历史，或利用收款者被隔离等额外条件。

<form class="rag-reel" id="pool-not-log" tabindex="-1" aria-labelledby="pool-not-log-title">
<div class="rag-toolbar">
<strong id="pool-not-log-title">节点手里的交易池不同，还能接上同一个区块吗？</strong>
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
<figure class="diagram" id="pool-not-log-full" title="全图 · 验证不要求事先见过每笔交易"><img src="assets/diagrams/pool-not-log.svg" width="456" height="406" alt="甲池变空，乙只余 c，甲乙都接受 a、b。" /></figure>
<p><strong>验证不要求事先见过每笔交易</strong>甲把 a、b 放入块。乙即使只等着 b、c，也能按共同父状态验证整个块，随后还可保留 c。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pool-not-log-1" title="1 / 3　各自听到不同消息"><img src="assets/diagrams/pool-not-log-1.svg" width="456" height="406" alt="甲池有 a b，乙池有 b c。" /></figure>
<p><strong>各自听到不同消息</strong>假定 a、b、c 互不冲突，甲乙有同一链头，尚未打包的交易却只重合一项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pool-not-log-2" title="2 / 3　甲提出一个块"><img src="assets/diagrams/pool-not-log-2.svg" width="456" height="406" alt="甲从池里取出 a 和 b 形成候选。" /></figure>
<p><strong>甲提出一个块</strong>收到候选块时，乙应按规则查交易、前驱和工作量；不能以自己的池里没有 a 为由拒收。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pool-not-log-3" title="3 / 3　双方更新本地池"><img src="assets/diagrams/pool-not-log-3.svg" width="456" height="406" alt="乙接受新块并保留 c，甲池为空。" /></figure>
<p><strong>双方更新本地池</strong>若块验证通过且进入所选分支，两边移走已处理的交易。c 仍可等下一块。</p>
</div>
</div>
</form>

对照 [矿工的本地交易池 · 43:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t2580) 与 [需要先同意候选集合吗 · 58:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t3480)。共同的有效性规则并不要求先建立一个全网同步的待办队列。

## 4. 工作量证明是一场随机竞赛

设候选哈希均匀分布在 $2^b$ 种结果中，有效目标为不大于 $T$。单次成功概率约为

$$
\alpha=\frac{T+1}{2^b}.
$$

若全网每秒做 $R$ 次独立尝试，固定条件下平均等待时间约为

$$
E[W]\approx\frac1{R\alpha}.
$$

这组编者模型解释了三个容易误会的点：

1. 提交有效解，只证明找到一个稀有结果，不能证明提交者亲自做满了某个固定工作时长。
2. 十分钟是全网平均目标，不是每个矿工的必需耗时，也不是每个块的最大等待时间。
3. 多造账号不增加 $R$；增加真实算力才会。协议难度周期性调节，算力骤变后仍可能暂时偏离目标。

矿池把不稳定中奖收入分摊给成员，改变收益方差和协作结构，不会把随机谜题变成轮流发奖。专业设备、传播速度与集中化又会影响“每个人完全对称”的简化假设。

### 为什么不能把间隔任意缩短

若新块扩散需时间 $d$，平均出块间隔是 $\tau$，粗略 Poisson 模型下，在传播窗口又出现一个块的概率为

$$
1-e^{-d/\tau}.
$$

它是说明趋势的编者推导，不是对真实网络拓扑的安全证明：$d/\tau$ 越大，竞争分支越容易出现。只强调“更快确认”，却不处理传播和分叉，就漏掉了主要代价。课堂十倍余量是直觉，不是协议给网络延迟的硬上界。

<form class="rag-reel" id="transit-ratio" tabindex="-1" aria-labelledby="transit-ratio-title">
<div class="rag-toolbar">
<strong id="transit-ratio-title">传播都用六秒，平均间隔缩短十倍会怎样？</strong>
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
<figure class="diagram" id="transit-ratio-full" title="全图 · 看两个时长的比值"><img src="assets/diagrams/transit-ratio.svg" width="456" height="406" alt="三根按同尺度绘制的条形对应约百分之一、四点八八和九点五二。" /></figure>
<p><strong>看两个时长的比值</strong>平均间隔从 600 秒降到 60 秒，在这段 6 秒内再出块的模型概率从约 1.00% 上升到 9.52%。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="transit-ratio-1" title="1 / 3　先统一秒数"><img src="assets/diagrams/transit-ratio-1.svg" width="456" height="406" alt="六秒占六百秒的百分之一。" /></figure>
<p><strong>先统一秒数</strong>把十分钟换成 600 秒。比例是 0.01，代入指数式得到约 1.00%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="transit-ratio-2" title="2 / 3　改成两分钟"><img src="assets/diagrams/transit-ratio-2.svg" width="456" height="406" alt="平均间隔一百二十秒时约百分之四点八八。" /></figure>
<p><strong>改成两分钟</strong>比例升到 0.05，模型概率约 4.88%。网络传播并未自动快五倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="transit-ratio-3" title="3 / 3　改成一分钟"><img src="assets/diagrams/transit-ratio-3.svg" width="456" height="406" alt="平均间隔六十秒时约百分之九点五二。" /></figure>
<p><strong>改成一分钟</strong>比例是 0.1，得到约 9.52%。这不是实际分叉率：还要知道新块由谁产生、它看见了什么。</p>
</div>
</div>
</form>

放大 [板书上的 txn/s · 69:45](#/c/mit-6.824-2021/lec/lec19?v=draft&section=s4185)，用 [吞吐量讨论 · 68:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t4080) 的单位算一遍：假设每块可装 4,000 笔，一块平均 600 秒，得到的是约 6.7 笔/秒。不要把“每块能装几笔”和“处理器每秒验几笔”当成同一个数。

## 5. 深度增加的是置信度，不是产生一个永不撤销的提交点

在同一规则下，短暂分叉可以出现。节点根据看到的有效工作量切换链头，相应的 UTXO 状态也要跟着新历史改变；不是把两边交易简单求并集。

若两边花费同一输出，合并它们恰好违反单次消费。获胜分支之外的交易要重新判断：没有冲突的可以继续等待，有冲突的必须放弃。

留意 [只有两个 B7 的图 · 50:45](#/c/mit-6.824-2021/lec/lec19?v=draft&section=s3045) 和 [出现 B8 之后 · 52:15](#/c/mit-6.824-2021/lec/lec19?v=draft&section=s3135)：原图的箭头是“引用谁”，从新块指向旧块；前面的自绘图则按历史生长方向从左往右读。两种画法要找到同一个分歧点 B6。

白皮书的简单模型表明，已知落后 $z$ 块、攻击者比例 $q<p$ 时，最终追平概率为 $(q/p)^z$。但收款者通常不知道私链进度，所以论文另有 Poisson 加权计算，见[课程资料 §6](#/c/mit-6.824-2021/lec/lec19?v=materials)。不要混用这两个公式，也不要把“六次确认”从假设里单独拿出来。

### 反例：两边都等了六个块，仍不能保证两笔付款都安全

假设网络被长期分区，两个区域各自接到同一输出的不同花费，并在自己的分支上继续挖矿。两家店都等到本地可见的多个后继，然后交付商品。

网络恢复后，两条链未必都能保留，某家店依赖的付款可能消失。等待深度无法替代“能看到竞争历史、诚实算力整体有机会协作”的通信前提。这正是课堂网络分区问题的核心。

<form class="rag-reel" id="local-depth" tabindex="-1" aria-labelledby="local-depth-title">
<div class="rag-toolbar">
<strong id="local-depth-title">两区都等到三次确认，为什么仍然不能把两条账本相加？</strong>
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
<figure class="diagram" id="local-depth-full" title="全图 · 本地深度不能替代通信"><img src="assets/diagrams/local-depth.svg" width="456" height="406" alt="上方三个块，下方四个块，各自的付款互相冲突。" /></figure>
<p><strong>本地深度不能替代通信</strong>甲乙两区各自看到一笔花费同一输出的交易，且都曾达到三次确认。连通后若乙支有效工作量领先，甲支付款仍可能消失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="local-depth-1" title="1 / 3　只看甲区"><img src="assets/diagrams/local-depth-1.svg" width="456" height="406" alt="甲区付款及两个后继。" /></figure>
<p><strong>只看甲区</strong>本例按包含付款块的方式计数。付款块加两个后继，在当地是三次确认。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="local-depth-2" title="2 / 3　乙区同样数到三"><img src="assets/diagrams/local-depth-2.svg" width="456" height="406" alt="上下各有三个块，中间标出通信中断。" /></figure>
<p><strong>乙区同样数到三</strong>通信未恢复，两边无法比较。观察到自己的三块，并不能排除另一支也在增长。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="local-depth-3" title="3 / 3　通信恢复"><img src="assets/diagrams/local-depth-3.svg" width="456" height="406" alt="乙支达到四次，甲的付款离开选中分支。" /></figure>
<p><strong>通信恢复</strong>如果乙支又多一个同难度有效块，两边可据累计工作量改选。现实中已经交付的东西并不会自动退回。</p>
</div>
</div>
</form>

回到 [长期分区的问题 · 32:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t1920) 与 [拿铁和车的等待策略 · 55:00](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t3300)。深度是在某些通信和算力前提下的风险信号，不是一张独立的提交证书。

## 6. 信任并没有消失，而是换了位置

| 前提 | 一旦失效会怎样 |
|---|---|
| 签名、哈希等密码学原语可靠 | 授权、内容绑定与工作量假设可能失效 |
| 私钥没有被他人取得 | 攻击者可签出在链上完全有效的花费 |
| 接受共同有效性规则且实现正确 | 软件缺陷或规则分歧可能导致不同状态判断 |
| 诚实方有足够算力优势 | 较深历史的回滚风险才可能快速降低 |
| 消息能够传播，收款者没有长期被隔离 | 本地“最长链”才有机会反映更广网络的竞争 |
| 有足够激励支持网络运行 | 活性和抗攻击成本才能持续，而非仅有纸面规则 |

没有可信银行，不等于没有假设。普通全节点可独立检查交易；SPV 只看区块头与包含路径，则另有对网络和工作量的依赖。托管钱包还把密钥控制交给服务商，不能把它与自己验证、自持密钥混成相同信任模型。

### 普通分叉与规则分裂

同一验证规则下，两个候选后继可以用工作量竞争收敛。两组参与者若对什么块有效有根本分歧，旧节点可能始终拒绝新节点的链；更高工作量不会自动说服它接受自己认为非法的格式。

软分叉、硬分叉属于规则兼容性问题；“两个矿工同时出块”属于共同规则下的竞争问题。课堂升级段较简略，不能据此把所有分叉都归结为“等最长的就行”。

## 7. 与前序课程连接：同名的日志，不同的保证

- **Raft：** [L5](#/c/mit-6.824-2021/lec/lec05?v=notes)在已知配置和非拜占庭模型下讨论多数派、提交和故障恢复。Bitcoin 处理开放身份与恶意参与者，链深度不等于 Raft 的已提交索引。
- **SUNDR：** 分叉一致性限制不可信服务器如何欺骗客户端；Bitcoin 额外引入公开传播、工作量与历史选择。不能把“检测/约束分叉”和“在分叉中形成共同历史”看成同一保证。
- **事务：** [L13](#/c/mit-6.824-2021/lec/lec13?v=notes)的 2PC 协调固定事务参与者。Nielsen 提出的“等一阵没有反对就付钱”没有补齐成员、投票和故障条件，不是同一协议。
- **快照：** 压缩掉已消费输出的旧内容，与保留足够当前状态有关；仅有 Merkle 包含证明又是另一种能力。像学习日志快照一样，要说清恢复起点、状态来源与谁还保存历史，而非只问文件能否删掉。

讲义还列出 selfish mining、peer 发现、隔离与重新加入问题。Selfish mining 仅在课程资料 §3 说明其提示边界；发现与时间戳验证没有本讲可恢复的完整协议，不把题目列表当作课堂已经讲解。Merkle/SPV、隐私和多输入输出由课程资料 §4–5、§10–11 补足。

本讲不改变实验接口。实验仍固定 MIT 6.5840 Spring 2026、提交 `513cac0aef010750fc74688da8a395974a83cf7a`；课堂里的 2021 Lab 3/4、币的交易格式和 PoW 都不新增为现有实验要求，未运行实验。

## 8. 自测：先指出缺少哪个前提

### 题 1：两笔支付都通过签名验证，为什么还可能只能接受一笔？

<details><summary>答案</summary>

它们可能引用同一个旧输出。所有者可以正确签两次名，但一条有效历史只允许消费一次。签名解决授权，不解决冲突历史选择。

</details>

### 题 2：攻击者控制 90% 算力，能把没有密钥的别人的余额转给自己吗？

<details><summary>答案</summary>

在密码学和正常验证规则仍成立时，不能直接伪造授权。它能影响有效历史排序、回滚自己的支付和阻碍包含，但高 PoW 不让无效签名变有效。

</details>

### 题 3：一个新区块解只试了一次就找到，别人应该拒绝吗？

<details><summary>答案</summary>

不应该仅因它幸运而拒绝。验证的是解满足目标与区块有效性，不是实际 CPU 用时。一个有效解没有附带“至少试过多少次”的证明。

</details>

### 题 4：付款已经有 Merkle 路径，能证明它不会双花吗？

<details><summary>答案</summary>

不能。路径证明包含于某个根；还需要验证该分支的交易状态，并判断所选历史的稳定程度。只保存头链的 SPV 还有额外网络信任边界。

</details>

### 题 5：为什么不能把两个分支的有效交易合并后继续？

<details><summary>答案</summary>

分别有效不代表合并有效，两边可能消费同一输出。必须选择历史并按顺序重验；只有对新历史仍合法的待处理交易才可再纳入。

</details>

### 题 6：十个前导零平均要试 $2^{10}$ 次还是 $16^{10}$ 次？

<details><summary>答案</summary>

先问零的单位。十个二进制位是前者；十个十六进制数字是后者。Nielsen 示例是十六进制，不能直接套白皮书二进制位数公式而不换单位。

</details>

### 题 7：用 0.2 BTC 输出付 0.15，若只有一笔 0.15 输出，剩余会自动留在原输出吗？

<details><summary>答案</summary>

不会。旧输出整体被消耗；按普通交易模型，未分配给新输出的差额成为手续费。要找零，必须显式创建返回自己的输出，并考虑实际手续费。

</details>

### 题 8：所有节点都看到旧链有十块、新链有十一块，就一定选新链吗？

<details><summary>答案</summary>

先验证两条链是否符合共同规则，再比较累计工作量，不能只数块。若新链包含无效交易或不被本节点认可的规则，块数更多也无效。

</details>

### 题 9：为什么“六确认安全概率为某固定值”不是完整句子？

<details><summary>答案</summary>

至少缺攻击者算力比例、攻击模型、等待/差距计数方式和通信条件。某个连续中奖序列的概率也不是所有追赶方式的总成功概率。

</details>

### 题 10：压缩节点能检查当前交易，所以原始历史可以从全网永久删掉吗？

<details><summary>答案</summary>

不能由此前提出这个结论。当前状态验证与陌生节点从头重建是不同任务；哈希承诺不能恢复已丢失的数据。需要说明历史获取来源，或明确另一个可信状态起点。

</details>

## 迁移题：找零也会跟着消失吗？

甲支包含开头那笔 T；你又签了下一笔 S，引用找零 T:1。乙支没有 T，而是花掉 P:0 付给另一人。节点切到乙支后，能把 S 单独放回候选集合等待吗？

<details><summary>展开推演</summary>

不能把 S 当成可直接打包的普通交易。新历史里没有 T:1，重验 S 时连输入都找不到。T 本身也与乙支冲突，不能靠先补 T 来解决。若上支另有一笔交易使用完全独立、仍可用的输入，则应分开重验，不必连它一起判定无效。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–16:00 | [两杯拿铁为什么不能共用同一笔钱？](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t0000) |
| 16:00–34:00 | [谁来决定冲突交易的先后？](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t0960) |
| 34:00–50:00 | [一个候选区块怎样进入共同历史？](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t2040) |
| 50:00–60:00 | [两个后继都有效时怎样等确认？](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t3000) |
| 60:00–76:00 | [矿工激励、出块间隔与传输成本](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t3600) |
| 76:00–82:44 | [课后追问：成员资格和验证边界](#/c/mit-6.824-2021/lec/lec19?v=draft&section=t4560) |

## 引用与来源

- 全部课堂例子、软件崩溃停顿、课后 PoS/实验/压缩问答及 ASR 疑点见[中文译稿](#/c/mit-6.824-2021/lec/lec19?v=draft)。本页状态集合、概率量纲推导、反例与自测为自主提炼，不冒充额外课堂发言。
- Satoshi Nakamoto，[Bitcoin: A Peer-to-Peer Electronic Cash System](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin.pdf)，2008，§1–12；Michael Nielsen，How the Bitcoin protocol actually works，2013，原站不可访问，已读 [UBC 十页 PDF 快照](https://www.cs.ubc.ca/~bestchai/teaching/cs538b_2014w2/how-bitcoin-actually-works.pdf)中的完整文章。两者授权、替代快照页码、图式与旧数字差异见[课程资料](#/c/mit-6.824-2021/lec/lec19?v=materials)。
- MIT 6.824 [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-bitcoin.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin-faq.txt)全文已读，课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。不把网站许可套给论文，不把 2013/2021 价格、奖励、链大小或矿池份额写成今日状态。
- 小额交易、候选池和传播窗口为教学例；等难度图只比较共同前缀之后的增量。未核音、未运行实验或检查现代实现。
