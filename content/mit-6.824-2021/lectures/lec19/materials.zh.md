---
source: Satoshi Nakamoto，Bitcoin: A Peer-to-Peer Electronic Cash System（2008）；Michael Nielsen，How the Bitcoin protocol actually works（2013-12-06），UBC 课程保存的第三方 PDF 快照；MIT 6.824 Spring 2021 讲义与 FAQ
license: 两份指定阅读的全文翻译授权均未确认；本文为自主中文精读，不是全文翻译，不公开转载原图。课程网站 CC BY 3.0 US 只用于课程自有讲义与 FAQ。
status: 白皮书 PDF 1–9 页全文、全部图示/公式/数值列表已核验；Nielsen 原站及两个 HTTPS 变体均 404，改读 UBC 十页 PDF 中完整文章正文、作者问题与脚注，核验其中全部六幅图和公式，不含评论区。讲义 286 行、FAQ 340 行全文已读；未读它们链接的其他论文、源码及现代协议文档。
---

# Bitcoin 阅读：账本共识、交易验证与概率安全

## 1. 两份阅读分别补上什么

白皮书把数字签名、公开广播、哈希链、工作量证明与经济激励组成一个方案。它的主要论点是：**在诚实参与者占优势算力等前提下，攻击者改写已经形成的支付历史会越来越困难。** 它不是完整软件规格，也没有把所有网络攻击、经济策略与升级问题都证明完毕。

Nielsen 的文章先逐步构造教学货币 Infocoin，再分析一输入一输出、多输入多输出的实际交易表示。它尤其适合解释课堂省略的两个问题：不依靠银行发号，怎样给可花费对象命名；支付金额不等于已有输出金额时，找零怎么表示。

| 阅读位置 | 要抓住的问题 |
|---|---|
| 白皮书 §1–5，PDF 1–4 页 | 为什么有签名还要公共历史，为什么历史选择按工作量而非身份计票 |
| 白皮书 §6–10，PDF 4–6 页 | 激励、数据压缩、SPV、多输入输出与隐私分别承担什么职责 |
| 白皮书 §11–12，PDF 6–8 页 | 攻击成功概率究竟在什么模型下计算 |
| Nielsen 前半篇，替代 PDF 1–7 页 | 从签名意图、序号、中心银行到开放网络，每一步修复哪个反例 |
| Nielsen 后半篇，替代 PDF 7–10 页 | 交易字段、输出引用、找零、手续费和作者明确留下的疑问 |

拿一笔收款去找三处证据：白皮书 §5 问“这个块能不能接”，§8 问“交易有没有被包含”，Nielsen 后半篇再问“下一笔究竟引用哪一项”。把三个问题都写成“已确认”会丢掉最重要的条件。

## 2. 白皮书 §1–5：有效性与历史选择是两道门

### 2.1 签名保护授权，公共历史排除相互冲突的授权

**PDF 第 1–2 页，§1–3；所有权链图与时间戳链图。**

签名链回答“某次所有权转移是否由前一所有者授权”。但前一所有者可以给两个不同收款人都签名，故收款者还要知道有没有冲突支付。中心铸币机构能够维护唯一历史，但这重新引入全体用户必须信任的中介。

原文所谓最早的交易有效，应结合后面的共同历史理解：不是任何人凭自己墙钟上最早收到的消息就能决定全球顺序。目标是参与者对同一个账本顺序达成一致，然后按该顺序验证输入是否已花费。

第 2 页第一幅图中，“前一所有者的私钥签名”和“前一交易中的公钥验证”连接相邻交易；这与下一幅图把一个批次的哈希链接进后续哈希，是不同层次的关系。前者证明授权，后者让后来的承诺绑定更早内容。**单有哈希链接只能让改动可检测，不能告诉新来的节点应该相信哪条自行生成的哈希链。**

### 2.2 PoW 把创建身份与获得历史选择权分开

**PDF 第 3 页，§4；带 Prev Hash、Nonce、交易的两个区块示意。**

一 IP 一票会让控制许多地址的人虚增选票；PoW 要求提出区块的人找到满足目标的哈希。换一个身份本身不带来更多尝试次数，投入更多实际算力才提高成功概率。

白皮书用前导零位数说明难度。若要求至少 $n$ 个二进制零，假设哈希输出近似均匀，则一次成功概率为 $2^{-n}$，平均需要 $2^n$ 次独立尝试。验证一个候选结果却只需少量固定工作。**昂贵的是寻找满足约束的候选，不是验证支付签名本身必须耗费十分钟。**

原文把“最长链”同时解释为投入最大工作量的链。在固定难度示意图里，区块数可以代替工作量比较；跨不同难度时，不应把“最多块”当作完整选择规则。也不能让攻击者自己降低难度、堆出大量廉价块，再宣称它赢了。

### 2.3 六步网络流程有一个经常被漏掉的检查

**PDF 第 3–4 页，§5。**

论文流程是广播交易、收集候选、寻找 PoW、广播成功块、验证块、在接受的块后继续工作。第五步明确要求其中交易有效而且未被花费。于是处理顺序应理解为：

1. 检查区块与其中交易是否满足共同规则。
2. 在可接受的历史之间比较工作量。
3. 按所选分支的状态继续验证和扩展。

攻击者即使有很多算力，也不能靠一个 PoW 正确、但包含伪造签名或同一输出两次花费的块，迫使正常验证者接受非法状态。多数算力主要威胁的是**有效历史之间的选择**：撤销自己的旧支付、在替代历史中重新花费，以及阻碍交易进入获胜历史。

同时出现两个有效后继时，论文让节点先沿最早收到的一支工作，同时保留另一支；之后某支工作量领先，节点切换。洪泛是尽力而为的，节点发现缺前驱时可以索取。这里没有提供任意长网络分区下的确定性终局保证，也没有要求所有节点先同意完全相同的候选交易集合。

## 3. 白皮书 §6：激励是一项经济假设，不是有效性规则的替代品

**PDF 第 4 页。**

特殊的首笔交易按规则给矿工产生新币；普通交易的输入额大于输出额时，差额作为手续费。新币补贴与手续费共同解释参与者为什么可能愿意为出块投入资源。课堂“从预留资金池领钱”的说法只是比喻，原文没有一个供矿工提取的普通储备账户。

白皮书认为，具有很多算力的逐利者或许宁愿诚实获得奖励，而不是攻击系统、损害自己持有资产的价值。应把它读为动机论证，而不是已经证明的经济最优策略定理。攻击者可能有币价以外的利益，矿池也可能采用影响收益分配的策略。

讲义另列 selfish mining，提醒读者矿池的收益动机和全网及时传播的目标不一定相同。讲义给出的约三分之一阈值是简略提示，没有展开网络优势、策略、参与者响应等条件。本讲没有读相应研究全文，不能据这行提示推导“低于一半即可任意伪造支付”，也不把三分之一写成普遍攻击阈值。

新币发行也解释了 FAQ 对“为什么不直接使用美元”的回答：系统可以按自己的规则发行激励；若账本记录的是外部美元，还需要银行转账、现金或可信兑付机构完成结算。**共同账本不自动控制账本外的资产。**

## 4. 白皮书 §7–9：压缩、包含证明与 UTXO 是三个层次

### 4.1 Merkle 树允许删内容而保持承诺

**PDF 第 4 页，§7；裁剪前后 Merkle 树。**

区块头只承诺交易 Merkle 根，树叶对应交易哈希。图中完整树含 Tx0–Tx3；裁剪 Tx0–Tx2 的具体内容后，仍保留足以把 Tx3 链到根的兄弟哈希。删除已经不再需要的具体交易内容，不必改变根，也就不必修改后继块引用的区块头。

这并不是说“哈希能恢复已经删除的数据”。保留一个子树哈希，只保留了对原内容的承诺，不能从它反推出所有交易。需要完整历史的后来者仍依赖有人保存、提供原始区块数据。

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

<form class="rag-reel" id="path-to-root" tabindex="-1" aria-labelledby="path-to-root-title">
<div class="rag-toolbar">
<strong id="path-to-root-title">保留 Tx3 后，还要知道哪两项才能核对根？</strong>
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
<figure class="diagram" id="path-to-root-full" title="全图 · 两份兄弟信息足够核对这条路径"><img src="assets/diagrams/path-to-root.svg" width="456" height="406" alt="四叶树的右下路径，兄弟信息为 H2 和 H01。" /></figure>
<p><strong>两份兄弟信息足够核对这条路径</strong>给定 Tx3 得到 H3，先和 H2 配对得到 H23，再与 H01 配对。可核对包含关系，不能还原已删的交易正文。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="path-to-root-1" title="1 / 3　先看完整的四个位置"><img src="assets/diagrams/path-to-root-1.svg" width="456" height="406" alt="四个叶子逐对合并，顶端是区块头中的根。" /></figure>
<p><strong>先看完整的四个位置</strong>H0 至 H3 分别表示四笔交易的摘要。标号 01 和 23 表示相应的两个子树。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="path-to-root-2" title="2 / 3　缩起左半棵树"><img src="assets/diagrams/path-to-root-2.svg" width="456" height="406" alt="左子树缩为 H01，右边提供 H2。" /></figure>
<p><strong>缩起左半棵树</strong>要核对右边的 Tx3，可只保留左边的 H01，不必再展开 Tx0、Tx1。右边还要有 H2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="path-to-root-3" title="3 / 3　向上核对"><img src="assets/diagrams/path-to-root-3.svg" width="456" height="406" alt="绿色路径从 H3 经 H23 到 Merkle 根。" /></figure>
<p><strong>向上核对</strong>先算出右支，再按左右顺序与左支合到根。前提是知道要拿哪个区块头作比较。</p>
</div>
</div>
</form>

页底按平均每小时 6 块、每个区块头 80 字节估算：

$$
\begin{aligned}
\text{每年块数}&=6\times24\times365=52{,}560,\\
\text{每年字节数}&=80\times52{,}560\\
&=4{,}204{,}800.
\end{aligned}
$$

因此约 4.2 MB/年是**区块头**的增长，不是完整区块链。FAQ 也明确区分这两者；其中“完整链 60+ GB”属于旧快照数字，不作为今天的链大小。

### 4.2 SPV 证明包含，不单独证明所有交易状态正确

**PDF 第 5 页，§8；区块头链与 Tx3 的 Merkle 路径。**

简化支付验证客户端保存工作量最大的区块头链，再取得付款交易到某个 Merkle 根的路径。它能够核对“这笔交易包含在这个承诺里”，并观察后面叠加了多少工作量。

但它没有因此独立执行所有交易，也不能仅从一条包含路径证明输入在全部相关历史中合法、未花费。白皮书明确说，简化方法更依赖诚实网络，遭受优势攻击者控制时较脆弱；频繁收款的商家可能更适合运行自己的验证节点。

原文还设想接收无效块警报、再下载相关数据确认的办法。这是一段设计建议，不能当成已经核实的现代客户端通用实现。

### 4.3 多输入输出消除“每分钱一个独立交易”的负担

**PDF 第 5 页，§9；输入输出合并图。**

一笔付款可以合并多个较小输出，也可以拆成支付和找零。论文说“通常”有一个付款输出和一个找零输出，是典型用途说明，不是输出数至多两个的协议限制。

对当前已验证状态，可以维护未花费交易输出集合（UTXO），而非每次付款都扫描全链。它与“只保留区块头”的 SPV 不同：UTXO 是已经执行交易后得到的当前状态；区块头是承诺与工作量证据。

由此区分三个问题：

| 问题 | 需要的证据或状态 |
|---|---|
| 这笔交易是否在某个块里 | 交易内容、Merkle 路径、受信任程度明确的头链 |
| 这个输入当前能否合法花费 | 已验证的当前可花费状态与授权条件 |
| 一个从零开始的节点如何独立重建这个状态 | 足够的历史交易数据及其逐块验证，或另行声明的状态信任起点 |

课堂最后的问答在这些层次间切换，字幕指代不明确；不能把它改写成“所有节点每笔交易都从头重放”，也不能反过来宣称“任何陌生节点只拿一个 UTXO 快照就无需额外信任”。

## 5. 白皮书 §10：公开可审计并不等于现实身份匿名

**PDF 第 6 页；传统隐私模型与新隐私模型对比图。**

传统中介靠限制谁能看见交易来保护隐私；论文方案公开交易，试图在公钥与现实身份之间保留隔离。图中“身份”和“交易”之间的隔断才是隐私假设所在，不是交易账本本身保密。

作者建议换新密钥，降低不同交易的直接关联。但也承认多输入交易会暴露资金之间的关系；一旦某个公钥与现实身份绑定，历史记录就可能被串联起来。这里是原文的常见所有权模型，不进一步把所有多输入交易都解释为现实中同一个人。

Nielsen 结尾强调同样的方向：永久公开的交易图支持追溯分析。其对具体机构是否已经识别用户、未来能识别多少人的说法是作者 2013 年的预测，不是本次已经核实的调查结论。可以从材料得到“化名不等于不可关联”，不能据此得出人人一定已实名化。

## 6. 白皮书 §11–12：把两种“追上概率”分清

### 6.1 已知攻击者落后 z 块时

**PDF 第 6 页，分段公式。**

在简化模型里，诚实方下一次出块的概率是 $p$，攻击者为 $q$，且 $p+q=1$。若当前已知攻击者落后 $z$ 块，设最终追平概率为 $Q_z$：

$$
Q_z=\begin{cases}
1,&p\le q,\\
(q/p)^z,&p>q.
\end{cases}
$$

推理对象是一个随机游走：诚实方出块使差距加一，攻击方出块使差距减一。$p>q$ 时，差距总体有增大的趋势，但幸运追上的概率仍非零。$p\le q$ 时的 1 是允许无限持续尝试下的最终追平概率，不是说某笔付款在某个固定时限内必被攻破。

### 6.2 收款者等待期间，不知道攻击者秘密挖了多少块

**PDF 第 7 页，Poisson 近似、求和式与 C 实现。**

现实收款者通常只看到公开链增长，并不知道私链长度。论文于是按诚实出块经历平均期望时间作近似，用

$$
\lambda=z\frac qp
$$

描述这段等待期间攻击者挖出的期望块数。对每个可能的攻击进度 $k$，以 Poisson 概率加权“此时还能否追上”的概率：

$$
P(z,q)=\sum_{k=0}^{\infty}\frac{\lambda^k e^{-\lambda}}{k!}
\begin{cases}
(q/p)^{z-k},&k\le z,\\
1,&k>z.
\end{cases}
$$

在 $q<p$ 的讨论中，它等价于论文便于计算的有限和：

$$
P(z,q)=1-\sum_{k=0}^{z}\frac{\lambda^k e^{-\lambda}}{k!}
\left[1-(q/p)^{z-k}\right].
$$

这不是上一节 $(q/p)^z$ 的简单复述。上一节已知**当前差距**；这里对等待期间攻击者未知进度取了加权。把收款者看见的块数直接代入第一式而忽略秘密挖矿，会得到另一个问题的答案。

### 6.3 数值必须连着模型读

**PDF 第 8 页，三组未编号数值列表。**

原文给出 $q=0.1,z=6$ 时 $P\approx0.0002428$，而 $q=0.3,z=5$ 时 $P\approx0.1773523$。要让模型概率小于 0.001，列出的 $z$ 从 $q=0.1$ 的 5 增长到 $q=0.3$ 的 24、$q=0.4$ 的 89、$q=0.45$ 的 340。

因此不能只记“六次确认总是安全”。攻击者比例、网络传播、收款者是否被隔离、攻击开始时已有的秘密进度都会影响推理。论文为了分析设定了收款者临付款才给出新公钥的情景，并采用诚实区块用时取期望值的近似；它不是覆盖一切攻击策略的安全证明。

原文正文把 $z$ 描述为付款块之后追加的块数；Nielsen 的“六次确认”则明确是付款块加五个后继。不要在介绍数值时悄悄把不同计数约定当成同一个变量。本页直接保留论文的 $z$，不替它推导通用商家等待规则。

<form class="rag-reel" id="confirmation-index" tabindex="-1" aria-labelledby="confirmation-index-title">
<div class="rag-toolbar">
<strong id="confirmation-index-title">图上画六个块，为什么会数出五？</strong>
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
<figure class="diagram" id="confirmation-index-full" title="全图 · 一个从付款块起算，一个只数后继"><img src="assets/diagrams/confirmation-index.svg" width="456" height="406" alt="六个块中第一块标付款，后五个编序号一至五。" /></figure>
<p><strong>一个从付款块起算，一个只数后继</strong>同一前缀里，付款块加五个后继，是 Nielsen 所说的六次确认。只数付款后的追加块则是五。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="confirmation-index-1" title="1 / 3　先定零点"><img src="assets/diagrams/confirmation-index-1.svg" width="456" height="406" alt="一块对应一次确认、零个后继。" /></figure>
<p><strong>先定零点</strong>付款刚入块，按包含它的口径已有一次确认；按后继口径还没有。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="confirmation-index-2" title="2 / 3　两种口径同时前进"><img src="assets/diagrams/confirmation-index-2.svg" width="456" height="406" alt="三块对应三次确认、两个后继。" /></figure>
<p><strong>两种口径同时前进</strong>再添两个块，两数各加二，差距仍是一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="confirmation-index-3" title="3 / 3　把阅读中的说法放回图上"><img src="assets/diagrams/confirmation-index-3.svg" width="456" height="406" alt="六次确认对应五个后继。" /></figure>
<p><strong>把阅读中的说法放回图上</strong>数到六次确认时，先指出付款块在哪里，再给其后区块编号。计数本身没有提供绝对终局。</p>
</div>
</div>
</form>

结论 §12 再次依赖诚实算力优势，强调节点通过扩展有效块表达接受。其“无需信任”应理解为不依赖单一可信结算机构；密码学、验证规则、算力分布与通信条件仍然是前提。

## 7. Nielsen：用 Infocoin 一步步找出缺失的条件

**替代 PDF 第 1–3 页，从引言至 Proof-of-work 开头。**

Nielsen 的方法是先允许设计有缺陷，再问每次修复究竟解决什么：

| 教学版本 | 已解决 | 尚未解决 |
|---|---|---|
| Alice 签署给 Bob 一枚币的声明 | 声明的授权与意图 | 同一声明收到十次究竟是十次支付还是重传 |
| 为币加序号 | 区分不同可花费对象 | 序号从哪里来，谁维护归属 |
| 银行发号并验证归属 | 统一的状态与花费检查 | 必须信任单一机构 |
| 所有人各存账本并广播接受 | 多方可见交易 | 同时向 Bob、Charlie 支付时，各自局部视图可都通过 |
| “足够多人”宣布有效 | 试图避免仅凭一个收款者判断 | 不知道成员全集，攻击者可创造十亿个身份 |
| 工作量竞争与统一分叉规则 | 权重不再来自名字个数 | 仍需验证规则、通信与算力假设，并分析概率风险 |

序号和签名分别处理对象标识、授权，不能替代去重后的状态转换。网络广播降低信息不对称，但不保证所有收款者同一时刻看见相同消息；“等十分钟没人反对”更不能自动证明不存在冲突。

作者开头说明这些 Infocoin 版本都是教学中间态。不能把“每个人发一条我同意的广播”误当 Bitcoin 的实际投票协议。最后的真实输出引用才消除中心发序号的需要，见 §10。

## 8. Nielsen：哈希算例与分叉图的正确读法

**替代 PDF 第 3–6 页，Proof-of-work。**

### 8.1 十个十六进制零，不是十个二进制零

作者用字符串 `Hello, world!` 拼接 nonce 演示哈希尝试：nonce 为 0、1 时不满足所示目标，4250 的结果以 `0000c3af…` 开头，能满足要求四个十六进制前导零的示意题。

第 4 页实际公式是 $16^{10}\approx10^{12}$：要求十个**十六进制数字**为零，平均约需这么多次尝试。它和白皮书的 $2^n$ 并不矛盾，单位不同，一个十六进制数字对应四位二进制。页面还明确用目标数给出比整数零位数更细的难度控制。

替代 PDF 的布局文本无法提取这些内嵌数学图片，因此已查看实际页面。少数孤立变量位置在 PDF 页面本身留白，例如第 4 页“给交易队列取名”后的符号缺失；这里不靠猜测声称恢复原站所有数学排版，算例中的可见式子和数值则已经核对。

### 8.2 图里六次确认是风险策略，不是协议拒收门槛

第 5 页三幅图依次展示单链、A/B 两个候选后继、B 再延长一块。箭头指向前驱；矿工不需要撤销所有更早共同前缀，只要围绕竞争后缀切换。被抛弃分支上的交易若仍有效，可以继续等待进入新链；原文“最终都会被验证”的概括不适用于与获胜链冲突的双花。

第 6 页图展示 Alice 在已确认付款之前另起一支，试图把资金付回自己。正文举出算力为 1% 的人连续赢六次的特定事件，概率为 $1/100^6=10^{-12}$。这只是一个特定中奖序列的概率，**不是全部成功攻击策略的总概率**；不能拿它替代白皮书的加权计算。

文章把付款块加五个后继称作六次确认，并用“交易此时才算确认”的口吻叙述。用于学习时要保留策略性质：零确认、一次确认、六次确认可以描述不同风险水平，不是只有第六块到达才突然产生一项全网的确定性提交。

## 9. Nielsen 的“给作者的问题”并非已解决协议

**替代 PDF 第 6–7 页，Problems for the author，三项全文。**

第一项提出：收款者广播询问，等十分钟没有人提出双花证据，就接受；能否用这种所谓 two-phase commit 替代 PoW？这里作者是在记录疑问，不是在提供一套通过证明的替代协议。没有可信成员列表、明确投票者及可用性约束，没收到反对不代表无人反对；网络分区可让两边都超时接受。这也不是[事务课](#/c/mit-6.824-2021/lec/lec13?v=notes)中固定参与者协调提交的标准 2PC。

第二项讨论减小出块时间方差是否反而方便攻击者让两个分支保持同样长，再在适当时机改变帮助哪一边。作者明确说需要更完整分析。原文在 Bob/Charles 等角色名上有转换，本文只提炼“利用传播时间与出块节奏维持分叉”的问题，不给未证明的成功概率。

第三项问所有矿工若都从相同 nonce 开始顺序搜索，会不会让某个另起搜索区间的人占优。作者据此提醒，矿工之间的对称性不能无条件假定。注意，真实不同候选块的哈希输入可以不同；不能把这段问题清单变成“把 nonce 起点调大就能保证赚更多”的技巧或已核实漏洞。

这些疑问使阅读的边界更清楚：一篇可读性很好的解释文章，仍然不是完整安全分析。

## 10. Nielsen：不靠“币的序号”，怎样指明上一笔的输出？

### 10.1 钱包图展示密钥管理，不是网络把余额寄存在程序里

**替代 PDF 第 7 页，Bitcoin，两幅 MultiBit 钱包截图。**

第一幅显示 0.06555555 BTC 余额与两次收款，第二幅显示收款地址界面。约 70 美元只是作者截图当日的换算，不是本文的报价。钱包帮助用户管理密钥、地址和交易；真正可验证的资金关系在公共交易记录里。

文章把地址概括为公钥的哈希。这个说法服务于它举出的历史支付形式，不是覆盖所有脚本类型的地址规范。下述 `scriptPubKey` 中的十六进制公钥哈希，也不等于用户界面显示的完整地址编码。

### 10.2 一输入一输出：224 字节与 0.319 BTC 是不同量

**替代 PDF 第 7–8 页，第一份反序列化交易示例，原文行 1–14。**

这不是网络上的原样 JSON，而是作者明确说经过反序列化、加行号、截短哈希与公钥的展示。主要字段可以这样读：

| 展示字段 | 它告诉你什么 |
|---|---|
| `hash: 7c4025…` | 示例交易标识；不是可拿截断字符串实际查验的完整 ID |
| `ver: 1` | 此交易格式的版本信息，不代表当时整套 Bitcoin 协议只有一个“版本 1” |
| `vin_sz: 1`、`vout_sz: 1` | 输入输出数量 |
| `lock_time: 0` | 示例未用该字段设置未来生效限制，不等于即时获得不可逆共识 |
| `size: 224` | 展示交易的字节大小，不是支付金额 |
| `prev_out: {hash: 2007ae…, n: 0}` | 花费前一交易的第 0 个输出 |
| `scriptSig` | 示例中提供签名及公钥的解锁数据 |
| 输出 `value: 0.31900000` | 新输出的金额 |
| `scriptPubKey` | 输出的花费条件；此例是含公钥哈希的脚本形式 |

最关键的对象标识是 `(前一交易哈希, 输出编号)`，不只是一个“币号”，也不只是交易哈希：同一交易可以产生多个可分别花费的输出。

输入本身不重复填写它有多少钱，而是引用前一输出的金额和授权条件。消费时要花掉所指输出的整体，再通过新输出分配付款、找零；不能把同一旧输出的一部分留下来、以后还用同一个引用接着花。

文章解释交易引用最终追溯到 coinbase 或创世块，但明确省略创世块的特殊处理。本页不从“创世输出写了 50”推导它像普通输出一样可花费；也不把这段教学文本当作创世状态实现说明。

### 10.3 签名覆盖范围与交易可塑性有未展开的细节

作者指出实际签名并非简单签下展示中的所有字节，某些部分可改变，并承认没有深入该问题。课堂“整个交易都被签名”因而应看作简化授权模型。

这篇 2013 文章不能独立证明今日所有签名模式、交易标识和可塑性规则。本页仅用它说明“签名验证有精确序列化和覆盖规则”，不自行补入未读的现代升级细节，也不把其对金额/收款方不能变化的概括推广到任意签名模式。

## 11. Nielsen：合并、找零与手续费守恒

**替代 PDF 第 8–9 页，Transactions with multiple inputs and outputs。**

第二个示例展示三个输入、两个输出，大小 552 字节。输入分别引用 `3beabc…` 的输出 0、`fdae9b…` 的输出 0、`20c86b…` 的输出 1；两笔输出金额分别为 0.01068000 和 4.00000000 BTC。

<form class="rag-reel" id="unknown-fee" tabindex="-1" aria-labelledby="unknown-fee-title">
<div class="rag-toolbar">
<strong id="unknown-fee-title">Nielsen 的 552 字节示例，手续费究竟是多少？</strong>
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
<figure class="diagram" id="unknown-fee-full" title="全图 · 差在看不见的输入金额"><img src="assets/diagrams/unknown-fee.svg" width="456" height="406" alt="三条截短旧引用汇到交易 T，两项输出合计 4.01068000 BTC。" /></figure>
<p><strong>差在看不见的输入金额</strong>可见输出相加为 4.01068000 BTC。左边给的是旧引用而非金额，缺前序输出，就不能报出手续费。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unknown-fee-1" title="1 / 3　先读冒号后面的数字"><img src="assets/diagrams/unknown-fee-1.svg" width="456" height="406" alt="三个输入引用的输出编号分别是零、零、一。" /></figure>
<p><strong>先读冒号后面的数字</strong>0、0、1 是分别引用哪一项的编号。金额在被引用的旧输出里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unknown-fee-2" title="2 / 3　把明确写出的金额相加"><img src="assets/diagrams/unknown-fee-2.svg" width="456" height="406" alt="新建两输出金额为 0.01068000 和 4.00000000。" /></figure>
<p><strong>把明确写出的金额相加</strong>只对右侧两列金额求和，单位 BTC；字节数没有参与这笔加法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unknown-fee-3" title="3 / 3　检查还缺什么"><img src="assets/diagrams/unknown-fee-3.svg" width="456" height="406" alt="未知输入总额减已知输出和，差额仍未知。" /></figure>
<p><strong>检查还缺什么</strong>手续费是输入总额减去输出总额。原文截短的标识不能用来补出未知输入值。</p>
</div>
</div>
</form>

金额来自被引用的前序输出，所以仅凭这份截短展示，不能计算输入总额，也不能编造该交易的具体手续费。普通有效交易满足：

$$
\sum v_{\text{input}}=\sum v_{\text{output}}+fee,\qquad fee\ge0.
$$

coinbase 按规则引入补贴和领取手续费，必须单独处理，不能让普通交易用“矿工奖励”作借口凭空增加金额。

原文找零例子是用 0.2 BTC 的旧输出付款 0.15，另建一个付回自己的 0.05 输出。这个示例忽略手续费；若要付手续费，找零应相应减少。找零不是商家事后还款，而是付款人在同一交易里显式构造的新输出。

把金额守恒与单次花费结合起来，才得到支付状态转换的基本约束：既不允许两个输入重复指向同一个当前输出，也不允许本来不存在的资金靠多写一个数字进入账本。

## 12. 结尾、FAQ 与历史数据的边界

**Nielsen 第 9–10 页结论、脚注；白皮书第 9 页八项文献；2021 讲义与 FAQ 全文。**

Nielsen 结尾除隐私外，还讨论为什么他更关心可编程交易带来的新协作形式，而非投机；明确省略 Merkle 树细节、网络加入退出、拒绝服务以及完整脚本系统，建议读者再读。最后脚注把数字货币是否构成言论列为法律问题，并声明作者不具有相应专业判断。它们是文章的范围说明或观点，不是本讲额外验证过的法律、经济结论。

FAQ 补充了 ASIC 为什么比普通 CPU 擅长 SHA-256、手续费如何影响选择、联网钱包与私钥失窃风险、密钥丢失后的不可恢复性，以及价格由交易参与者买卖决定等问题。量子计算、其他币种、矿池新闻、费用图、用途与监管理由多以外链、推测或“当时”状态呈现；本次未读这些外链，不将 FAQ 的猜测升级成现代事实。

| 来源里的数值或表述 | 应怎样标注 |
|---|---|
| Nielsen：补贴 25 BTC | 2013-12-06 文章语境 |
| 2021 路径 FAQ：补贴 12.5 BTC | 仍留旧数字的条目，不能由 URL 年份推断已经更新 |
| 2021 讲义与课堂：补贴 6.25 BTC | 2021 课堂语境；三者不能合成“当前补贴” |
| FAQ：完整区块链 60+ GB | 旧量级，不与头链 4.2 MB/年混淆 |
| 讲义：CPU 签名检查约 4000 tps | 一种计算瓶颈量级，不是块容量/十分钟约束下的链上实测吞吐 |
| 原文及课堂：“多数” | PoW 讨论中是算力权重，不是注册账户或 peer 数 |
| 六次确认、一小时 | 常见等待直觉；不覆盖任意分区、隔离或攻击算力假设 |

讲义中未在课堂充分展开的隐私、Merkle/SPV、金额组合和旧链重写，已在上文对应小节补足；peer 发现、隔离攻击和具体时间戳验证规则仅有问题提示，没有完整协议可供恢复。不能把课堂没回答的问题填成已核实实现。

## 迁移题：一条收款路径能回答哪几问？

一位读者拿到交易 T、它到区块头的包含路径，以及五个后继的头。假设头链和路径都按预期核对通过，能断言这笔钱现在仍可花吗？能否由这份材料重建所有交易？

<details><summary>展开推演</summary>

它能说明 T 与给定头中承诺的交易集合相符，且按 Nielsen 的计法有六次确认。后继里也许早就花掉 T 的输出了；为判断当前能否花费，需要该分支上经过验证的状态和具体授权条件。头与路径也不包含其他交易正文，不能代替从头重建所需的历史。

</details>

## 引用与来源

- Satoshi Nakamoto，**Bitcoin: A Peer-to-Peer Electronic Cash System**，2008；[2021 指定 PDF](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin.pdf)。完整阅读 9 页，包括摘要、§1–12、八项文献条目；没有继续阅读文献所指全文。实际查看 PDF 2–8 页：共七组未编号图示，§7 存储公式、§11 全部概率式、C 代码与三组数值列表均核验。PDF 元数据创建时间 2009-03-24、服务器 Last-Modified 2021-01-22，二者都不是论文发表年份。
- Michael Nielsen，**How the Bitcoin protocol actually works**，2013-12-06。[课表原链接](http://www.michaelnielsen.org/ddi/how-the-bitcoin-protocol-actually-works)及 HTTPS 的 www/裸域名变体本次均返回 404；重试后仍跳转至返回 404 的 HTTPS 裸域名。使用 [UBC 教学 PDF 快照](https://www.cs.ubc.ca/~bestchai/teaching/cs538b_2014w2/how-bitcoin-actually-works.pdf)，Last-Modified 2015-03-27 23:48:21 GMT，PDF 创建时间为同日 23:44:01 UTC。
- UBC PDF 是 fivefilters 合并导出，不是仅含本文章的原站打印页：元数据标题 `PDF Newspaper`，首页第一标题是 **How the backpropagation algorithm works**，随后还有 **Reinventing Explanation**；Bitcoin 文章从第 1 页左栏下部起，到第 10 页左栏结尾及右栏脚注结束，之后是另一则神经网络公告。已按双栏顺序阅读全文与作者问题、脚注，并看全部十页；没有把旁边文章或不存在的评论区算入 Bitcoin 阅读。六幅图为第 5 页三幅链图、第 6 页攻击分叉图、第 7 页两幅钱包图；所有可见公式已看，少数变量在该替代 PDF 自身缺失。无法确认它与原站最后版本逐字一致。
- 两份阅读分别检查所得 PDF 全文与页面，均未找到明确全文翻译许可；第三方教学托管不构成作者授权证据。本文自主改写和分析，不把课程站许可套用到外部作品，也不转载其页面或截图。
- MIT 6.824 [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-bitcoin.txt) 286 行、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin-faq.txt) 340 行，全文已读。二者 Last-Modified 均为 2021-05-11 19:27:39 GMT；讲义标题明确 `6.824 2021 Lecture 19`，FAQ 无年份且保留 12.5 BTC 等旧内容。日期同课日不证明文件与开课时完全相同。课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。
- 包含路径和确认计数按两份阅读的不同约定重绘；交易金额按 Nielsen 的展示精度保留。课堂顺序见[中文译稿](#/c/mit-6.824-2021/lec/lec19?v=draft)，机制提炼与自测见[课程笔记](#/c/mit-6.824-2021/lec/lec19?v=notes)。没有核验现代线上网络、完整客户端实现或运行实验。
