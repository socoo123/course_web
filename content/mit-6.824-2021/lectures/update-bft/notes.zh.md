---
source: MIT 6.5840 Spring 2026 L21（Derek Leung）书面材料；Castro 与 Liskov，Practical Byzantine Fault Tolerance，OSDI 1999
license: 自主中文笔记与推演图；MIT 课程自有讲义和 FAQ 按 CC BY 3.0 US 署名，嘉宾课件与论文归各自权利人。
status: 据 1999 论文、课表链接的讲义、FAQ 与 2026 L21 的 23 页 PDF 对读。下文小例为编者推演，非现场记录或原型实测。
---

# BFT：让恶意副本也无法改写已经完成的历史

四台副本里可能有一台会说谎。两份相同的回复，你敢据此告诉客户「已经存好了」吗？如果这是两台机器各看一眼本地变量的答复，不敢；如果这是 PBFT **普通路径**的回复，满足协议条件就敢。

差别藏在回复之前。先拿一笔写入做反例，再追到第 8 号位置换主，看看下一任能不能绕开所有见证人。课件的[副本法定集合 · 第 15 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p15)与[客户端回复 · 第 20 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p20)其实在数两种不同的证据。

## 1. 多复制几份，究竟多相信了什么

假设四台服务器共同维护账户余额。其中一台会故意说谎：向不同对象报告不同请求顺序，给过期读签名，承诺后反悔，甚至与客户端串通。其余服务器仍须像同一台正确状态机那样执行操作。

PBFT 的目标是：在故障预算内，正确客户端观察到的服务具有线性一致性；在附加通信条件满足后，请求最终得到处理。关键不是让坏节点认错，而是使它无法单独决定一个被正确节点接受的结果，也无法让已经完成的请求在换主后消失。

先把三种已有思路分开：

| 系统 | 谁参与决定历史 | 对恶意行为的主要保证 |
|---|---|---|
| [SUNDR，2021 L18](#/c/mit-6.824-2021/lec/lec18?v=notes) | 用户签署观察历史，不信任存储服务器 | 分叉不能无痕合拢；并不保证所有诚实用户始终看到同一历史 |
| [Bitcoin，2021 L19](#/c/mit-6.824-2021/lec/lec19?v=notes) | 开放参与，按工作量而非身份个数加权 | 在算力与通信假设下，确认加深降低回滚风险；不是确定性提交 |
| PBFT | 已知、固定且可认证的副本集合 | 至多 $f$ 个恶意副本时，保持同一已提交操作顺序；无需等待工作量竞争消除分叉 |

对照[两门先修主题 · 第 2 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p02)与[复制状态机的目标 · 第 5 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p05)，注意课件用的是 2026 课号，表中链接则指向 2021 主课。

PBFT 没有提供开放成员准入或抗女巫注册机制。不能让任何人任意生成公钥就成为一个等权副本，然后仍沿用原来的 $f$。它也不保证保密：一个有权执行操作的坏副本就可能泄露明文状态。

## 2. 认证只证明谁说过，不证明说得对

模型采用 $N=3f+1$ 个副本，最多 $f$ 个故障。攻击者可协调这些副本，知道它们的密钥，观察、延迟、重排消息；不能伪造正确节点的认证，也不能制造协议依赖的哈希碰撞。副本从相同初始状态出发，按相同输入执行确定性状态转换。

设坏主节点 P 分别签署：

- 对 A：位置 8 放 `Put(x,1)`。
- 对 B：位置 8 放 `Put(x,2)`。

[认证的两行简写 · 第 12 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p12)需要加限定：两个签名都可以真实有效。签名约束的是“P 说过这件事”，而非“P 只说过这一件事”。还需要收集多方证据，并规定正确副本不为冲突的同一位置背书。

论文 §3 允许任意数量的恶意客户端，保护正确客户端所观察到的一致执行。访问控制仍由服务实现：有写权限的坏客户端可以写垃圾，却不应让两个正确副本对这次写产生矛盾历史。讲义及幻灯片把客户端诚实作为教学简化，不能反过来缩小论文的结论。

同样，认证不能解决共同软件缺陷。如果所有副本执行同一错误转换，或者攻击者能用同一漏洞攻破超过 $f$ 台，复制数量并不会自动恢复前提。多样化实现、密钥与管理域是维持故障预算的工程条件，不是协议能证明的事实。

## 3. 从一个最小反例推导 $3f+1$

### 3.1 为什么三台取两台还不够

取 $f=1$，三台为坏节点 Z 和正确节点 A、B。尝试用“两份一致回复”完成操作：

1. 初值是 0。
2. 写 1 到达 Z、A，两者回复成功；B 没收到。
3. 写完成之后，读到达 Z、B。Z 撒谎说 0，B 真实回答 0。
4. 客户端收齐两份 0，接受旧值。

两组多数派 `{Z,A}` 与 `{Z,B}` 有交集，但交集只有坏节点 Z。它既能承认新写，也能陪旧副本说谎。**普通多数交集不等于诚实交集。** 这是对朴素副本投票方案的反例，不是说完整 PBFT 可以这样回复。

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

<form class="rag-reel" id="bft-intersection" tabindex="-1" aria-labelledby="bft-intersection-title">
<div class="rag-toolbar">
<strong id="bft-intersection-title">两个多数都存在，写 1 之后为什么还能读出 0？</strong>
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
<figure class="diagram" id="bft-intersection-full" title="全图 · 先看四取三"><img src="assets/diagrams/bft-intersection.svg" width="456" height="406" alt="四人中写集合 A、Z、B 与读集合 Z、B、C 相交于 Z 和正确 B" /></figure>
<p><strong>先看四取三</strong>全图给出修正后的最小交集例子。回放先看三取二的失败：两组各有一个正确成员，却不是同一个人。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-intersection-1" title="1 / 4　朴素方案：写入"><img src="assets/diagrams/bft-intersection-1.svg" width="456" height="406" alt="第一行 A 和 Z 确认写一，B 未见" /></figure>
<p><strong>朴素方案：写入</strong>初值为 0。故障 Z 和正确 A 收到写 1，二者都答成功，正确 B 尚未见过这次写。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-intersection-2" title="2 / 4　朴素方案：再读"><img src="assets/diagrams/bft-intersection-2.svg" width="456" height="406" alt="第二行 Z 和 B 都答零，A 未参与" /></figure>
<p><strong>朴素方案：再读</strong>等写已对外完成才再读。B 诚实地给出旧值，Z 也说 0。两份相同的回复让客户端接受了过期结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-intersection-3" title="3 / 4　谁见过两次？"><img src="assets/diagrams/bft-intersection-3.svg" width="456" height="406" alt="虚线仅圈中故障成员 Z" /></figure>
<p><strong>谁见过两次？</strong>框住两行都参与的人，只有 Z。它不必遵守之前的说法，集合有交点还不够。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bft-intersection-4" title="4 / 4　换成四取三的集合"><img src="assets/diagrams/bft-intersection-4.svg" width="456" height="406" alt="两个三人集合交在 Z 和 B 两列，至少 B 正确" /></figure>
<p><strong>换成四取三的集合</strong>加入正确 C，改看成员是否在场。两组各取三名，交集最少两名，其中至少一名正确。这是副本证据的条件，不能代替执行协议。</p>
</div>
</div>
</form>

### 3.2 同时满足安全性和进展

设证据需要 $q$ 个不同副本。要让两个证据集合必含共同正确成员，需要

$$
2q-N>f.
$$

又不能等坏节点一定回复，所以

$$
q\le N-f.
$$

两条件合起来要求 $N>3f$。采用最小配置 $N=3f+1$ 时，取 $q=2f+1$：

$$
\begin{aligned}
|Q_1\cap Q_2|&\ge 2(2f+1)-(3f+1)\\
&=f+1.
\end{aligned}
$$

其中最多 $f$ 个会说谎，因此至少一个正确。注意限定：这是原协议模型下安全性与活性、法定集合要求的推导，不是对任意同步模型、任意一致性目标的万能不可能性定理。若把 $N$ 加大却不调整 $q$，也不能继续直接套这条交集结论。

试着把 N 从 4 加到 5，却仍取 3 人。交集下界从 2 掉到 1，恰好可能只有坏节点。[单客户端的门槛 · 第 15 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p15)要与最小配置一起读。

**集合本身不会保存历史。** 正确成员还必须记住已认证的消息、遵守不冲突规则，并把必要证据带入下一个 view。下面三个阶段就是让集合交集真正有用的协议。

## 4. 正常路径：提议、形成证据、让证据足够分散

用 $m$ 表示请求，$v$ 表示 view，$n$ 表示操作序号，$d=D(m)$ 表示请求摘要。主节点由 $p=v\bmod N$ 确定。

| 阶段 | 主要动作 | 新获得的保证 |
|---|---|---|
| REQUEST | 客户端先发给主节点；超时才向所有副本重发 | 正确备份能够发现请求被主节点搁置 |
| PRE-PREPARE | 主节点提议 `(v,n,d)` 并传播请求 | 给操作一个候选位置；仍不能信任主节点的单方决定 |
| PREPARE | 备份验证提议后向其他副本发送匹配的准备消息 | 在同一 view、同一位置，不会有两个冲突请求都在正确副本处 prepared |
| COMMIT | 本地 prepared 后向其他副本发送提交消息 | 让足够多正确副本各自持有准备证据，供换主继承 |
| 执行与回复 | 本地提交且所有较小序号已执行后执行；各副本直接回复客户端 | 回复来自有序执行，不由主节点代所有副本宣称成功 |

### 4.1 三个谓词不能混用

论文 §4.2 的精确定义是：

- **`prepared(m,v,n,i)`**：副本 i 已记录请求 m、主节点的匹配 PRE-PREPARE，以及来自 **$2f$ 个不同备份**的匹配 PREPARE。若 i 是备份，自己的 PREPARE 可计入。这里是“主节点提议 + $2f$ 备份”，不是“主节点也发 PREPARE，再额外收 $2f+1$ 份 PREPARE”。
- **`committed(m,v,n)`**：至少 $f+1$ 个正确副本分别满足 prepared。它是全局事实，单个副本通常不能直接观察谁正确。
- **`committed-local(m,v,n,i)`**：i 自己 prepared，并收到 $2f+1$ 个不同副本的匹配 COMMIT，可包含自己的。

正确节点只在 prepared 后发送 COMMIT，因此

$$
\begin{gathered}
\text{committed-local}(m,v,n,i)\\
\Longrightarrow\quad \text{committed}(m,v,n)
\end{gathered}
$$

对正确 i 成立：$2f+1$ 个提交发送者中至少 $f+1$ 个正确，各自已经 prepared。

反方向不能直接用。即使全局已有 $f+1$ 个正确节点 prepared，也可能没人收齐 COMMIT，因此没有任何一个节点本地提交。**发送 COMMIT 不等于已经 committed-local；本地提交也不等于此刻全体都已执行。**

[准备轮 · 第 18 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p18)和[提交轮 · 第 20 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p20)之间省略了不少细节。下面用论文的口径，只数 A 能亲眼检查的消息。

<form class="rag-reel" id="bft-local" tabindex="-1" aria-labelledby="bft-local-title">
<div class="rag-toolbar">
<strong id="bft-local-title">三张 COMMIT 已经摆在 A 面前，什么时候才允许回复？</strong>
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
<figure class="diagram" id="bft-local-full" title="全图 · 把三道门分开"><img src="assets/diagrams/bft-local.svg" width="456" height="406" alt="请求加主提议、A 和 B 的准备、A B P 的提交以及完整执行前缀" /></figure>
<p><strong>把三道门分开</strong>例取 f 为 1。A 先有请求和主提议，再收两份备份准备，随后三份提交，最后等较小序号执行完。每行里的身份都不能重复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-local-1" title="1 / 4　主提议不是多数"><img src="assets/diagrams/bft-local-1.svg" width="456" height="406" alt="准备栏只有 A，其余证据未齐" /></figure>
<p><strong>主提议不是多数</strong>A 收到请求 x 和主 P 的提议，核验后发自己的 PREPARE。只有 A 一张备份票，还不能说自己 prepared。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-local-2" title="2 / 4　准备证据齐了"><img src="assets/diagrams/bft-local-2.svg" width="456" height="406" alt="A、B 两张备份准备票齐，标为已准备" /></figure>
<p><strong>准备证据齐了</strong>同一视图、同一序号、同一摘要，备份 B 的 PREPARE 也到达。A 达到 prepared，才发送 COMMIT。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-local-3" title="3 / 4　本地提交不等于执行"><img src="assets/diagrams/bft-local-3.svg" width="456" height="406" alt="三张提交票已到，橙色栏仍缺位置七" /></figure>
<p><strong>本地提交不等于执行</strong>设 A、B、P 三份匹配 COMMIT 都已到。即使 P 可能有错，A 已满足本地提交；若第 7 项尚未执行，第 8 项仍须等。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bft-local-4" title="4 / 4　按序回复"><img src="assets/diagrams/bft-local-4.svg" width="456" height="406" alt="前缀补齐，绿色栏改为执行第八项并回复" /></figure>
<p><strong>按序回复</strong>第 7 项执行后，A 才执行 x，并向客户端返回普通结果。客户端还须凑齐两名不同副本的相同回复。</p>
</div>
</div>
</form>

### 4.2 为什么客户端只等 $f+1$ 份正常回复

这 $f+1$ 份来自不同副本、通过认证、对应同一请求并给出相同结果，至少包含一份正确回复。正确副本回复之前已经本地提交并按序执行；复制协议已替客户端承担一致性证明。

所以它不是 §3 失败方案的简单重演：在那里正确节点可以在局部旧状态上直接回答；这里正确节点必须通过完整协议。这一门槛只针对**正常、非推测回复**。推测回复和只读快路径另有 $2f+1$ 条件，见[课程资料 §4](#/c/mit-6.824-2021/lec/update-bft?v=materials)。

## 5. 为什么 prepared 后还要再等一轮

取 $f=1$，四副本为坏主节点 P、正确 A、B、C。同一个旧 view 中：

1. P 把位置 n 的请求 x 发给 A、B。
2. A、B 都发 PREPARE；网络只让 A 收到形成完整证据所需的消息。A 已 prepared；B 只有自己的一票，C 没看到 x。
3. 假如改协议，允许 A 在 prepared 后就执行并返回普通成功，P 再配合回复，客户端可收齐 $f+1=2$ 份成功。
4. 换主集合却可能是 `{P,B,C}`。P 隐瞒，B、C 都没有 x 的完整准备证据。新主看不出 A 已经对外完成 x，可能在 n 放入其他请求。

“至少多人发过准备消息”与“至少多人收齐了准备证据”是不同事实。A 的一份完整证据可能被下一次换主集合绕开；B 发过 PREPARE，也不等于 B 已 prepared。

[恢复提示 · 第 17 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p17)没有给出具体轨迹。上例是为隔离这一步而自拟的反例；图中先故意删掉 COMMIT，再从同一起点恢复这一轮。

<form class="rag-reel" id="bft-holders" tabindex="-1" aria-labelledby="bft-holders-title">
<div class="rag-toolbar">
<strong id="bft-holders-title">发过票和拿到证书，换主时差在哪里？</strong>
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
<figure class="diagram" id="bft-holders-full" title="全图 · 让证据分散到足够多人"><img src="assets/diagrams/bft-holders.svg" width="456" height="406" alt="新视图收 P、B、C 三份报告，B 带入准备证明" /></figure>
<p><strong>让证据分散到足够多人</strong>取故障主 P 在换主时不提供旧证据。若 A、B 两名正确副本各有完整证明，即使报告集合没有 A，也必有一个正确持有者。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-holders-1" title="1 / 4　只有一个持有者"><img src="assets/diagrams/bft-holders-1.svg" width="456" height="406" alt="只有 A 一栏标为持有，B 和 C 均没有整套证明" /></figure>
<p><strong>只有一个持有者</strong>先看去掉提交轮的错误改版。A 收到 A、B 的准备票，B 却没收到 A 的票。发过自己的票不等于手里有整套证明。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-holders-2" title="2 / 4　恰好错过 A"><img src="assets/diagrams/bft-holders-2.svg" width="456" height="406" alt="A 不在报告集合里，三份报告没有完整证明" /></figure>
<p><strong>恰好错过 A</strong>若此时就给普通成功，故障 P 也答成功，客户端会以为完成。新主等到 P、B、C 就够了，三份报告却可能都没带上 x。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-holders-3" title="3 / 4　回到有提交轮的版本"><img src="assets/diagrams/bft-holders-3.svg" width="456" height="406" alt="A 和 B 都亮为持有，B 的报告变为绿色" /></figure>
<p><strong>回到有提交轮的版本</strong>设 A 收齐 P、A、B 三份 COMMIT，P 是唯一故障者。A、B 两个正确发送者都只能在各自 prepared 之后发出。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bft-holders-4" title="4 / 4　不能再绕开所有人"><img src="assets/diagrams/bft-holders-4.svg" width="456" height="406" alt="三名报告者中 B 携带了 x 的证据" /></figure>
<p><strong>不能再绕开所有人</strong>若没有更新的检查点覆盖这个位置，B 的报告必须带上证据。即使换成别的三人集合，也不可能同时绕开 A、B。</p>
</div>
</div>
</form>

加入 COMMIT 后，如果 A 真正本地提交，至少 $f+1$ 个正确副本各自持有准备证据。记它们为集合 C，新 view 的 $2f+1$ 个报告者为 V，则

$$
\begin{aligned}
|C\cap V|&\ge |C|+|V|-N\\
&\ge(f+1)+(2f+1)-(3f+1)\\
&=1.
\end{aligned}
$$

C 全是正确节点，因此这个交点一定正确，必会报告已有证据。COMMIT 买到的是**未来换主无法绕开的知识分布**，并非让所有人同时知道所有人都知道。

## 6. 换主时，换的是提议者，不是历史

正确备份等待请求过久，可以发 VIEW-CHANGE。报告携带稳定检查点证明，以及检查点之后本地 prepared 的请求证据。新主收集 $2f+1$ 份有效报告，建立 NEW-VIEW，其他副本自己检查，而不是只验新主签名就相信。

必须保留三条不变量：

1. **历史继承**：已经本地提交的请求，要么通过准备证据被带入新 view，要么已经被覆盖到一个有证明的检查点中。
2. **选值可验证**：同一位置有多份有效准备证据时，按所收集合中最高旧 view 的证据选值；没有证据的必要空位才补 no-op。新主不能任意偏好自己的日志。
3. **新 view 也需正常协议**：重提议保留请求原序号，在新 view 中重新 prepare/commit；不是收到 NEW-VIEW 就把全部条目直接执行。已执行的客户端请求通过去重信息避免重复副作用。

例如较高位置已有证据、较低位置没有，就要填补中间空洞，否则按序执行会永久卡住。no-op 是占据一个序号但不改变应用状态的操作，不是把已提交请求任意删掉的许可证。准确的报告字段与选择范围见[课程资料 §2](#/c/mit-6.824-2021/lec/update-bft?v=materials)。

<form class="rag-reel" id="bft-suffix" tabindex="-1" aria-labelledby="bft-suffix-title">
<div class="rag-toolbar">
<strong id="bft-suffix-title">位置 10 有证明，位置 9 什么也没有，能跳过去吗？</strong>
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
<figure class="diagram" id="bft-suffix-full" title="全图 · 先定区间，再逐格选值"><img src="assets/diagrams/bft-suffix.svg" width="456" height="406" alt="检查点七之后重提议八为 x、九为空操作、十为 y" /></figure>
<p><strong>先定区间，再逐格选值</strong>自拟三份报告合并出的证据摘要。7 以前已被检查点覆盖，8 选较高视图的证明，9 以空操作补齐，10 延续 y。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-suffix-1" title="1 / 4　定后缀范围"><img src="assets/diagrams/bft-suffix-1.svg" width="456" height="406" alt="上排列出前缀七及位置八和十的证明，中间九空缺" /></figure>
<p><strong>定后缀范围</strong>最新有证书的检查点是 7，最高有准备证据的序号是 10。先列出 8、9、10 三个待填位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-suffix-2" title="2 / 4　再看旧视图号"><img src="assets/diagrams/bft-suffix-2.svg" width="456" height="406" alt="八号列新添视图二的 x，证据被选中" /></figure>
<p><strong>再看旧视图号</strong>8 的证明有来自视图 1 和 2 的两份，本例都支持 x。选视图 2 的有效证明，比较的是同一位置，不能拿 10 覆盖 8。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-suffix-3" title="3 / 4　无证据才填空"><img src="assets/diagrams/bft-suffix-3.svg" width="456" height="406" alt="下排形成 x、空操作、y 三格，九号为橙色" /></figure>
<p><strong>无证据才填空</strong>9 是必要空洞。用空操作占住序号但不改变应用状态；10 仍对应 y，不能把 y 向前挪一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bft-suffix-4" title="4 / 4　由其他副本复算"><img src="assets/diagrams/bft-suffix-4.svg" width="456" height="406" alt="横箭头从第八格指向第十格，表示重新按序推进" /></figure>
<p><strong>由其他副本复算</strong>NEW-VIEW 附报告与提议集合。备份独立核对后还要再走准备、提交，按序执行，跳过已经执行过的请求副作用。</p>
</div>
</div>
</form>

与 Raft 的类比止于“任期、主节点、超时、继承”。PBFT 新主轮转指定，不靠候选人自己宣称日志最新赢得信任；view change 也不自动改变成员集合。根据超时随意删除“慢节点”，可能反而提高坏节点在剩余集合中的占比。

## 7. 检查点：把旧证据换成较短的新证据

日志不能无限保留，但也不能因为“我执行完了”就独自清空。

执行到检查点序号 s 后，副本发布 `(s, 状态摘要)`。收齐 $2f+1$ 个不同副本对同一 s、同一摘要的认证消息，得到稳定检查点证明，才可删除被它覆盖的协议日志。

这保留两项能力：

- **继承已提交前缀**：换主时，不再传前缀的每个 PREPARE，而是提交检查点证书。
- **恢复实际状态**：落后节点向持有该检查点的副本获取内容，按认证摘要验证，然后恢复后续请求。哈希本身不包含可还原的数据，随便下载一份状态也不够。

低水位跟随稳定检查点，高水位限制还能接受的序号范围。坏主若给一个极大的序号，不能因此让所有副本无限分配日志空间。检查点、状态转移和去重信息必须共同支持恢复；论文具体实现与其未实现部分见[课程资料 §3、§6](#/c/mit-6.824-2021/lec/update-bft?v=materials)。

<form class="rag-reel" id="bft-window" tabindex="-1" aria-labelledby="bft-window-title">
<div class="rag-toolbar">
<strong id="bft-window-title">第 8 项执行完了，为什么还不能马上删掉旧日志？</strong>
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
<figure class="diagram" id="bft-window-full" title="全图 · 有证书才换表示"><img src="assets/diagrams/bft-window.svg" width="456" height="406" alt="同一组序号对照，绿色窗口右移两格" /></figure>
<p><strong>有证书才换表示</strong>缩小窗口作例，低水位取最近的稳定检查点。旧表示被证明到 8 的新证书替代后，范围才从 7–10 前移到 9–12。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bft-window-1" title="1 / 3　执行不代表稳定"><img src="assets/diagrams/bft-window-1.svg" width="456" height="406" alt="最初绿色覆盖位置七到十" /></figure>
<p><strong>执行不代表稳定</strong>旧检查点是 6，窗口大小为 4，绿色四格可接纳。即使 A 已执行到 8，A 自己的一份声明仍不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bft-window-2" title="2 / 3　把相同状态绑定到序号"><img src="assets/diagrams/bft-window-2.svg" width="456" height="406" alt="中间出现三名成员对八号的证书" /></figure>
<p><strong>把相同状态绑定到序号</strong>新检查点收到 A、B、C 三名不同成员对位置 8 和同一摘要的有效确认。不能混入另一个位置或状态的消息。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bft-window-3" title="3 / 3　旧证据压缩，后缀留下"><img src="assets/diagrams/bft-window-3.svg" width="456" height="406" alt="新绿色范围九至十二，七八改成已覆盖的旧位置" /></figure>
<p><strong>旧证据压缩，后缀留下</strong>低水位升到 8，高水位随之到 12。9、10 仍在窗口内，旧前缀由证书承担，恢复实际状态还要获取可核对的数据。</p>
</div>
</div>
</form>

## 8. 安全无需及时网络，进展需要

网络分区或任意延迟不能把不充分的证据变充分，因而不会仅因超时就允许两个冲突结果同时提交。但协议可能停止完成新请求。

[轮转与超时 · 第 19 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p19)把两件事放在一起：该轮到谁，与这一任能否获得足够长的通信时间。

恢复进展要让足够多正确副本在同一 view 中停留足够久，并遇到一个正确主节点：

- $p=v\bmod N$ 轮转；在固定故障预算下，连续坏主节点不超过 f 个。
- 单个坏节点喊“换主”不能不断拖走所有人。论文用 $f+1$ 份更高 view 的有效报告帮助滞后副本跟上，用 $2f+1$ 份报告建立新 view。
- 换主等待采用递增超时，使正确副本最终有机会完成通信，而不是一直在不同 view 中擦肩而过。
- 正确节点要继续重传；攻击者不能无限期压制它们。论文以 $delay(t)$ 不会无限期比 t 增长更快表述弱同步前提，并在活性论证中让超时指数增长。

“每条消息最终都会到”这一句话不能替代整个活性论证，更不能许诺一个固定完成时限。新主正确也不意味着网络尚未恢复时立刻有进展。

## 9. 成本从哪里来

PBFT 用更多副本、认证计算和多轮副本间通信换取更强故障容忍。PREPARE、COMMIT 的全互发使正常路径消息量为 $O(N^2)$；这里把一次组播展开成逻辑接收关系计数。实际时延还受关键路径、报文大小、密码学成本与批处理影响，不能只数箭头。

| 设计选择 | 收益 | 代价或边界 |
|---|---|---|
| 固定成员与 $3f+1$ 副本 | 可定义认证身份和可证明的诚实交集 | 需外部维持准入与故障预算，不是开放账本协议 |
| 提议摘要与独立数据传播 | 证明较小，减少反复传大请求 | 缺少请求正文的副本仍须取回数据并验证摘要 |
| 稳定检查点 | 有界日志与落后恢复 | 需要状态复制、摘要计算及检查点证书 |
| MAC 优化 | 降低正常路径密码学开销 | 第三方不能直接像验签那样核验转交证据，协议需配套调整 |
| 批处理、流水线、快路径 | 摊薄固定开销 | 增加等待或回退条件，不能直接删去安全门槛 |

[优化列表 · 第 21 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p21)不是可以随意叠加的开关。先按[三种回复门槛](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=bft-replies)分清可以拿什么换速度，再看[两种性能分母](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=bft-andrew)。

“实用”也要读实验的分母：原论文的 3% 是特定 Andrew 工作负载相对 Digital Unix NFS 的总时长差，不能理解为所有请求只有 3% 协议开销。见[课程资料 §7](#/c/mit-6.824-2021/lec/update-bft?v=materials)。

## 10. 自测：指出缺失的证据

### 题 1：主节点给同一位置签了两个值，密码学失效了吗？

<details><summary>答案</summary>

未必。它可用自己的密钥真实签两次。认证防止冒充正确成员，协议的法定集合与不冲突规则负责阻止两个值都被正确副本接受为已准备／已提交。

</details>

### 题 2：四副本容忍一个故障，两个三人集合最少共享几人？

<details><summary>答案</summary>

至少两人，其中至少一人正确。必须同时检查成员身份不重复、消息认证、view／序号／摘要匹配；三张消息不一定是三名不同副本的有效证据。

</details>

### 题 3：A 收到三份 COMMIT，但自己没有 PRE-PREPARE，可以执行吗？

<details><summary>答案</summary>

不能。committed-local 还要求 A 本地 prepared，包含请求、匹配的主节点提议和准备消息。即便本地提交，较小序号还没执行完也要等。

</details>

### 题 4：至少两个正确副本发过 PREPARE，是否保证下一任主节点必能拿到准备证书？

<details><summary>答案</summary>

不能。“发出自己的 PREPARE”不等于“自己收齐形成 prepared 的证据”。COMMIT 要求发送者先 prepared，正是用来保证足够多正确成员分别持有完整证据。

</details>

### 题 5：新主提供了有效 NEW-VIEW 签名，备份可以跳过检查内嵌报告吗？

<details><summary>答案</summary>

不能，新主也可能恶意。备份必须验证足够数量的 VIEW-CHANGE 及其中证据，并独立重算新 view 的提议集合；否则一个合法签名就能掩盖丢弃旧请求。

</details>

### 题 6：两份正常成功回复与两份推测成功回复能用同一门槛吗？

<details><summary>答案</summary>

不能。$f=1$ 时两份非推测回复至少有一个正确副本已经本地提交。推测执行可能在换主时回退，客户端要收三份匹配推测回复，不能沿用两份门槛。

</details>

### 题 7：从一台服务器下载检查点并核对它自己给的哈希，够了吗？

<details><summary>答案</summary>

不够。恶意服务器可同时提供伪造状态和匹配哈希。摘要须绑定到有效的稳定检查点证书，状态内容也须匹配该摘要。

</details>

### 题 8：一直换主却无冲突提交，是否证明 PBFT 已失效？

<details><summary>答案</summary>

需区分安全与活性。可能安全仍成立，活性所需通信、超时或正确副本聚集条件未满足。若在承诺的条件满足后仍永久无进展，才是相应活性问题；不能用安全证明替代进展证明。

</details>

### 迁移题：改成 7 台、最多 2 台故障，分别要收多少？

<details><summary>展开推演</summary>

正常路径中 prepared 要有请求、主节点提议与 4 名不同备份的匹配 PREPARE。本地提交还要有 5 名不同成员的匹配 COMMIT；其中至少 3 名正确且各自 prepared。新视图的 5 名报告者不能避开这 3 人，因为 $3+5-7=1$。普通客户端只要 3 份匹配结果；若是推测回复，应等 5 份。

</details>

## 引用与来源

- Miguel Castro、Barbara Liskov，[Practical Byzantine Fault Tolerance](https://pdos.csail.mit.edu/6.824/papers/castro-practicalbft.pdf)，OSDI 1999，全文 PDF 1–14 页；本页主要据 §2–4.5 推导，精确书面细节与实现评测见[课程资料](#/c/mit-6.824-2021/lec/update-bft?v=materials)。所有反例、自测与表格为编者自主整理，不是课堂发言记录。
- MIT 6.5840 [2026 L21 课表](https://pdos.csail.mit.edu/6.824/schedule.html)列 Derek Leung；[23 页幻灯片](https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf)第 1 页写 Lecture 21。[文字讲义](https://pdos.csail.mit.edu/6.824/notes/l-bft.txt)仍题为“6.5840 2024 Lecture 22”；二者按 2026 实际链接使用，未抹去内部版本差异。
- MIT 课程自有讲义及 [FAQ](https://pdos.csail.mit.edu/6.824/papers/bft-faq.txt)沿课程主页 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名；本页做了改写、技术校注与新推导。嘉宾幻灯片与 Castro／Liskov 论文的独立全文翻译授权未确认，不把网站许可自动覆盖给它们。
- 课表没有提供录像。这里不把第 17 页的提问扩充成现场记录，也不把论文外链的完整证明、后续协议或原型实验当作已经复现的材料。
