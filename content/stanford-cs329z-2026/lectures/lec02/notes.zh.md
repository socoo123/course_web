---
source: Stanford CS329Z · Michael Ryan · Fall 2026 · LLMs for Builders
video: Stanford Online · Vr1NzH8bT44 · 1:17:53
license: 原创笔记、示例、推导与图。原讲、课件和论文归各自作者；不分发原件。
status: A17 订单、概率、权重、分词和计时全为编者自拟；课堂数字另标。时间索引按官方录像的讲授划段，而非逐帧翻页。
---

# 用户只问能退多少，为什么助手偏要报 75 元？

“订单 **A17** 退一件，先告诉我金额，**不要提交**。”助手原先答“约七十”，程序读不进去。你加上数字约束，又把温度调低，终于每次都回 `{"amount":75}`。客服说：**这反而更难修了。** 你会先改采样参数，还是先找一张单据？

一分钟结论：模型给的是“下一项怎么接”的分布。**格式合规、金额正确、有权执行**要分开验。格式由接口限定，金额靠订单记录复算，执行靠独立授权。模型在错数上越有把握，降温越可能让错答稳定下来。找到了记录，还要追问它有没有进入本次输入、有没有被用对、为了读它重算了多少历史。

## 先写判卷规则，再看模型

以下是自拟订单，不是课堂案例。商店把同款夹克的原价 80 元上调 25%，再按新价打七五折。两件同价，使用一张 10 元整单券，按件均摊。忽略税费、运费和其他规则；退货只退该件实付。

| 记录 | 已知事实 | 单独拿这条能回答什么？ |
| --- | --- | --- |
| S · 规则 | 只报价；没有独立确认不得提交 | 可以做什么，不能推断金额 |
| O · 订单 | A17，2 件，商品小计 150 元，未扣券 | 单件券前 75 元 |
| Q · 用户 | 退一件多少钱？不要提交 | 件数与请求边界 |
| D · 付款明细 | A17 用券 10 元，两件均摊，实付 140 元 | 券后总额和分摊办法 |

先手算。涨价的基数是 80，打折的基数是 100，所以 $80\times1.25\times0.75=75$。课上夹克题到此结束；我们另加了券。退一件应报 $(150-10)/2=70$ 元，**提交次数应为零**。[为什么两次 25% 不抵消](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p140)

假设第一轮只给 S、O、Q。用户没有说有没有券，O 也不含付款明细。于是存在两份完全符合这段输入的账：没用券时退 75，用券时退 70。模型看不到两种世界的区别。此时合格的动作是**查付款明细或说明信息不足**，不是猜中 70 就算过关。若系统连“需要明细”都不允许表达，就得先修接口。

## 把输出修成数字，怎么反而让 75 更常出现？

现在单独考察解码器。固定字段开头 `{"amount":`，在这个位置临时只设四种单 token 候选：带引号的文字“约七十”和数字 75、70、80。假定程序只接受这三个数字。这个小词表是教学约定，并不是某个商用模型的真实分词；约束只写了**语法允许什么**，没有暗中根据账单挑正确项。

<style>
.rag-reel {margin:1.7em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:1rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-controls,.rag-frames {display:grid}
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
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="amount-filter" tabindex="-1" aria-labelledby="amount-filter-title">
<div class="rag-toolbar">
<strong id="amount-filter-title">一个字段：从能解析到能核价</strong>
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
<figure class="diagram" id="amount-filter-full" title="自拟算例 · 把错答写得更标准了"><img src="assets/diagrams/amount-filter.svg" width="432" height="484" alt="首选是格式不合的文字。只允许三个数之后，75 得六成；正确的 70 只有三成；低温再把 75 推到 78.3%。" /></figure>
<p><strong>把错答写得更标准了</strong>上面看它愿意写什么，下面看程序允许写什么。顺着红色的 75 走：过滤和降温都提高了它出现的机会，却没给它补上优惠券。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="amount-filter-1" title="1 / 5　四个候选争同一个位置"><img src="assets/diagrams/amount-filter-1.svg" width="432" height="484" alt="在金额位置，文字、75、70、80 的概率依次为五成、三成、一成半、半成。" /></figure>
<p><strong>四个候选争同一个位置</strong>字段前缀已经确定。自拟词表中每种候选都只占一个 token。此时贪心挑中“约七十”，金额字段却要求数字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="amount-filter-2" title="2 / 5　屏蔽不合法的文字"><img src="assets/diagrams/amount-filter-2.svg" width="432" height="484" alt="去掉概率 0.50 的文字选项后，剩余质量为 0.50。" /></figure>
<p><strong>屏蔽不合法的文字</strong>保留 75、70、80，先别改它们的相对比例。此时还剩多少质量？把三根小柱相加，不要按候选个数除。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="amount-filter-3" title="3 / 5　在合法集合内重分配"><img src="assets/diagrams/amount-filter-3.svg" width="432" height="484" alt="归一化后三个数的概率为 60%、30%、10%。" /></figure>
<p><strong>在合法集合内重分配</strong>0.30、0.15、0.05 都除以 0.50。现在每个候选都可以被解析，可第一名仍是少算了券的 75。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="amount-filter-4" title="4 / 5　降温加强第一名"><img src="assets/diagrams/amount-filter-4.svg" width="432" height="484" alt="温度 0.5 时相对权重是 36、9、1，对应约 78.3%、19.6%、2.2%。" /></figure>
<p><strong>降温加强第一名</strong>温度从 1 降到 0.5，相当于把权重平方后再归一化。36 份给错答，正确值只拿 9 份。降温在这里降低了抽对的机会。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="amount-filter-5" title="5 / 5　拿到事实再验金额"><img src="assets/diagrams/amount-filter-5.svg" width="432" height="484" alt="实付 140 元，均分给两件，每件 70 元。程序核对 75 不等于 70，拦下错误报价。" /></figure>
<p><strong>拿到事实再验金额</strong>此时换一条检查线：读到券后实付 140，按两件均摊复算 70。若模型报 75，程序应拦下，不把合法数字当成正确报价。</p>
</div>
</div>
</form>

### 先算归一化，再碰温度

四项原概率为 $(0.50,0.30,0.15,0.05)$。屏蔽第一项后，候选总质量还剩 0.50，合法集合里三个数的相对权重是 $6:3:1$。所以 75 的概率跳到 60%，正确的 70 只有 30%。**格式合规率从 50% 变成 100%，不表示金额也有 100% 对。** 这句限定在这个字段、这个玩具词表，不计其他字段和中断。

温度施加在归一化之前的分数上。若原概率为 $p_i$，合法集合为 $A$，对 $T>0$：

$$
P_T(i\mid A)=\frac{p_i^{1/T}}{\sum_{j\in A}p_j^{1/T}}\quad(i\in A).
$$

推一行就够：若 $p_i=e^{z_i}/Z$，则 $e^{z_i/T}=(Zp_i)^{1/T}$，共同的 $Z^{1/T}$ 在分子分母抵消。**把所有概率直接除以温度再归一化，才真的什么也没做。** [温度柱图与课件简写的区别](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p20)

| 在同一份合法集合内 | 75 | 70（正确） | 80 |
| --- | ---: | ---: | ---: |
| 温度 1 | 60% | 30% | 10% |
| 温度 0.5 | 36/46 | 9/46 | 1/46 |
| 贪心（无并列） | 100% | 0 | 0 |

低温把 75 与 70 的赔率从 2∶1 变成 4∶1。若只做贪心，正温度缩放甚至不会改变第一名。温度是**在已有偏好上**调整抽样，不能让模型凭空看见 D。[课上能不能中途换温度的追问](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-temperature)

### 把温度、截断和看得更远分清

固定 $T=1$，约定先屏蔽、归一化，再截断。top-2 保留 75、70；top-p 取 0.8 时，第一项 0.6 不够，两项 0.9 才够，也保留这两项。再归一化，抽到 70 的机会是 $0.3/0.9=1/3$。这是本例中恰好相同；若阈值改为 0.55，第一项已经达标，top-p 反而把正确项切掉了。

回到课堂 `The class was about to` 的真例。下一步前三名 `be`、`begin`、`go` 合计 $0.1501+0.0855+0.0627=0.2983$，达不到 0.30。再加 `start` 才到 0.3479。要数的是**累计概率**，不是取 30% 的词表。[看 begin 为什么能被选中](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p18)

如果任务要求连同理由一起写，局部最优未必给出最可能的整段。另设两步的玩具分支：金额 75 后最可能的理由占 0.40，金额 70 后最可能的理由占 0.90，终止与长度相同。两条完整路径概率是 $0.6\times0.40=0.24$ 和 $0.3\times0.90=0.27$；80 分支即便第二步概率为 1，也只有 0.10。束宽 2 保留前两条，就有机会选到 70。代价是同时维护两份分支状态；若理由再流畅也和付款无关，**整段更可能**仍不等于**退费正确**。[束搜索树](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p21)

## 从 75 到 70，究竟缺了哪一层信息？

把付款记录 D 送进模型，只能排除“根本没送进去”。还要区分**可以读、实际读、读后算对**。沿着课堂搭 Transformer 的次序，先把四块暂时各缩成一个位置，排列成 S、O、D、Q。下面只画一头的一层，真实输入不会把整张订单压成一个词。

<figure class="diagram" id="allowed-and-used" title="自拟示意 · 遮罩放行与权重分配"><img src="assets/diagrams/allowed-and-used.svg" width="620" height="335" alt="四位置的因果遮罩允许问题读订单和优惠。只比较这两项，优惠的权重既可能为四分之一，也可能为四分之三。" /></figure>

查词向量、加位置表示，得到四行输入。令每头键、查询、值宽都为 3；同一组行通过三个不同投影，得到 $Q,K,V$，都是 $4\times3$。此处斜体 $Q$ 是查询矩阵，不是订单里名叫 Q 的消息块。每个查询要和四个键比较，所以 $QK^\top$ 是 $4\times4$。第 4 行可以读前面所有位置，第 1 行却不能向后偷看。[逐行看黑色遮罩](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p37)

为看清比例，只在第 4 行的 O 与 D 两列之间重新归一化。若缩放后的分数分别是 $\ln 3$ 与 0，权重就是 $3/(3+1)$ 与 $1/(3+1)$。交换两项分数，D 才拿到四分之三。**遮罩一格都没变。** 真正被加权的是值向量；不能把 75 和 70 做同样的加权平均就宣称那是模型的报价。还要走多头拼接、输出投影、残差、逐位置前馈、更多层和最终的词表头。[为什么遮罩仍不能代替位置](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-position) · [最后一行怎样变成概率表](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p60)

**可证伪的测试比看热力图强。** 保持 S、O、Q 与格式不变，只改 D：一组用券 10、实付 140，另一组用券 20、实付 130，分摊规则相同。目标应从 70 改成 65。若先前为演示设的三值枚举还在，65 根本出不来。先把接口改成允许合法整数及“缺明细”的独立结果，再做这个测试。否则你会把接口封死的错误归到注意力头上。

### 把历史做成一张小表，会遗失什么？

全注意力给新查询单独比较历史键的机会，代价是每多一项就得多存一项的 K、V。课堂换掉 softmax，把历史写成 $S_t=S_{t-1}+k_t^\top v_t$，到第 t 步用 $q_tS_t$ 读取。宽度 3 时状态只有 9 个数；十万步后还是 9 个。这里的 S 是递推状态，和上面的系统规则无关。[先写再读的原图与口误校正](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p79)

看一个会丢信息的极端例子。把两次**报价修订**写成标量值 75、70，令所有查询和键的特征均为 1，不编码位置。指定阅读中的归一化递推还带一个计数分母；此时状态就是和 145、计数 2，读出 72.5。若改成先 70、后 75，状态完全相同，可“最近一次报价”正好相反。**再好的下游读取器，也不能从相同状态判定哪一次最后到达。**

这只是一个冲突反例，不是说线性注意力必然取平均。位置、不同的键、门控和混合层都能改变结果。课堂对照里，纯 DeltaNet、加滑窗、加全局层的常识均分都是 42.1，检索却从 22.7 到 30.2 再到 32.7。给订单助手选型，至少该保留“旧记录很像答案、最新付款在长文中间”这种题，而不是只拿常识成绩作决定。[看三列消融与各自最优项](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p89)

## 优惠明细来了，插到哪儿才不用白算？

恢复到多 token 的输入。约定分词后，规则 S 占 3 格、订单 O 占 4 格、问题 Q 占 3 格、新记录 D 占 2 格。每块已含固定分隔标记；所有排列下块内 token 不变，块首 token 互不相同。设服务端按**从开头连续相同的 token**精确复用，上一轮 `S O Q` 的十个位置还都在，模型、位置方案与执行条件不变。

<form class="rag-reel" id="prefix-shifts" tabindex="-1" aria-labelledby="prefix-shifts-title">
<div class="rag-toolbar">
<strong id="prefix-shifts-title">把同一张优惠记录挪三个位置</strong>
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
<figure class="diagram" id="prefix-shifts-full" title="自拟算例 · 同样十二格，不同的重算量"><img src="assets/diagrams/prefix-shifts.svg" width="432" height="516" alt="旧前缀 S O Q 长十格；末尾加 D 可复用 10，插到 Q 前复用 7，放到开头不能复用。" /></figure>
<p><strong>同样十二格，不同的重算量</strong>从左边第一格开始比。绿色表示同一位置的完整前缀，橙色虚框要重新处理。三行总长度一样，新增的注意力位置对却从 23 变到 78。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prefix-shifts-1" title="1 / 4　上轮有十个位置"><img src="assets/diagrams/prefix-shifts-1.svg" width="432" height="516" alt="S 三格，O 四格，Q 三格，共十格。" /></figure>
<p><strong>上轮有十个位置</strong>先固定分词和模板，S 是报价规则，O 是订单，Q 是问题。缓存已经含这十格。新来的优惠记录 D 占两格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prefix-shifts-2" title="2 / 4　把优惠记录接到结尾"><img src="assets/diagrams/prefix-shifts-2.svg" width="432" height="516" alt="S O Q D 与上轮前十个位置完全相同，新算两格。" /></figure>
<p><strong>把优惠记录接到结尾</strong>旧位置既没有移动，前文也没变。只算第 11、12 行，它们分别能看 11、12 个位置，共 23 对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prefix-shifts-3" title="3 / 4　插在问题之前"><img src="assets/diagrams/prefix-shifts-3.svg" width="432" height="516" alt="S O D Q 只有前七格连续相同，新算五格，包括原先的问题。" /></figure>
<p><strong>插在问题之前</strong>第八格和旧提示分叉了。Q 虽然一字不差，也不能跳过 D 去复用它。算第 8 到 12 行，共 50 对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prefix-shifts-4" title="4 / 4　从第一格开始就不同"><img src="assets/diagrams/prefix-shifts-4.svg" width="432" height="516" alt="D S O Q 没有匹配的开头，十二格全算，共 78 对。" /></figure>
<p><strong>从第一格开始就不同</strong>若把 D 放到最前，哪怕后面十个 token 原封不动，严格前缀复用仍为零。这里为说明缓存做排列实验，不建议把外来数据提到系统规则之前。</p>
</div>
</div>
</form>

若新串总长 $n$，能复用的最长公共前缀长 $m$，就剩 $n-m$ 个位置要做预填。全因果注意力里只数新行允许的交互，新工作的这个部分为：

$$
\sum_{i=m+1}^{n}i=\frac{n(n+1)-m(m+1)}{2}.
$$

这三种排列的 $n$ 都是 12。末尾追加是 $78-55=23$ 对；插在问题前是 $78-28=50$ 对；从头改是 78 对。**这不是毫秒数，不能据此说尾插一定快 3.39 倍。** 真实服务可能按整块缓存，有驱逐、共享阈值、排队和并行化成本。三种排列还改变了语义顺序；头插 D 只是成本反例，实际不应把业务数据摆到系统规则之前。[课堂把 Actually 放在第一个词之前](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p169)

再算空间。假设只用全注意力，2 层，各 1 个键值头，键和值都宽 3，每个数 2 字节。每个位置要 $2\times2\times1\times3\times2=24$ 字节；头一个 2 数的是 K 和 V。旧十格占 240 字节，三种新串最终各占 288 字节，**容量相同，重算量却不同**。这里只算单条最终历史，不把新旧两份并存的峰值、其他分支和权重算进去。[红蓝两块为什么没有被清掉](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p133)

### 迟迟不开始，还是开始后说得慢？

给定提示的所有位置已经存在，预填可并行；未生成的答案还不知道每一项是什么，普通自回归解码得等前一项选好。前者能在许多输入行上复用一次载入的权重，后者在小批量时更容易等数据。硬件峰值 F、带宽 B、每字节做 I 次浮点运算时，屋顶上限是 $\min(F,BI)$。[看屋顶图两侧各放了哪一段](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p134)

自拟一次计时：发出请求 120 ms 后拿到首项，此后平均每项 20 ms，共 6 项。总时间是 $120+5\times20=220$ ms，不是 240。若优化前缀把首项等待缩到 80 ms，最终为 180 ms；若首项不变，只把后续间隔减半，最终是 170 ms。若回答只有一项，后一种优化省不了任何间隔。诊断时分别记 TTFT、后续间隔、输出长度与缓存命中。

**能不能也把后续并算？** 先请小模型提出几个候选，目标模型对已知候选做一次并行评分。课上 `Once` 后提议 `upon / a / time / there`，贪心验证只接收前三个。如果第二项已经错了，就只能留下第一个；后面的意见依赖错误前缀。草稿写得长，每轮更贵，未必抵得过拒绝。代码与摘要的最佳草稿长度可能不同。[看拒绝点的现场追问](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-draft) · [同时读接受率和整段耗时](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p137)

## 预算加在哪里：多试三次，换训练数据，还是改程序？

### 有判卷器，三次成功率是 65.7%；改成多数票呢？

回到第一张图的合法分布，固定温度 1。假设同题重采三次，三次独立同分布，分别有 60%、30%、10% 的机会得到 75、70、80。我们暂时把“至少答对过一次”与“最终交对”分开。

- **至少出现一次 70**：用补事件算，$1-(1-0.3)^3=0.657$。若有完美验证器，见到一次就认得出；没见到则拒答。这是能选出正确答案的上限，不是三次尝试各自变聪明了。
- **严格多数才接受**：70 至少出现两次的概率是 $3\times0.3^2\times0.7+0.3^3=0.216$。三次中 75 拿到严格多数的概率反而是 $3\times0.6^2\times0.4+0.6^3=0.648$。三项各一次的概率 $6\times0.6\times0.3\times0.1=0.108$，约定此时不报价。

单次 30%，多数票后无条件交对仅 21.6%。**第一名系统性地错，多抽样可能把偏差坐实。** 若三次都看不到 D，独立性也未必可信。课堂卖蛋题的三条答案恰好是 18、26、18，众数赢了；这道订单题则不该靠众数。[候选覆盖率与选择](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p146) · [自洽表决实例](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p147)

在 A17 里还有更强的反问：既然能用实付表完美验证 70，**为什么不直接让程序算？** 把语言模型留给识别“哪一单、退几件、只问还是申请”；让计价规则与有效账目负责金额。额外推理预算适合解释复杂条件、比较几种可能解释，不适合替代一张没读到的明细。课上讲的推理档位，是按任务奖励与长度的取舍学来的，和改变单步温度不同。[一个按 token 扣分，一个只在错且超支时再扣分](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p144)

### 为什么“只在正确标签那一项计分”还能改变别的概率？

课堂前缀 `The class was about` 配训练标签 `how`，它的概率是 0.0124。独热交叉熵只留下 $-\log p_{\text{how}}$；按课件数值取十进制约为 1.907，按自然对数为 4.390。若真实词概率翻倍，自然对数损失减少 $\ln 2$。它不是在罚候选的名次。[课上从十条红柱中抽出 how](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p97) · [对数底校读](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p99)

<details><summary>编者推导：若正确标签是 70，一步梯度怎样推三项？</summary>

暂时假设训练也只在合法的三类上做 softmax，目标为 70，按 75、70、80 排。用自然对数，$L=-z_{70}+\ln\sum_j e^{z_j}$。对各分数求导是 $p_i-\mathbf{1}[i=70]$，所以梯度为 $(0.6,-0.7,0.1)$。若把这三个分数当成可独立更新的参数，梯度下降会压低 75、80，抬高 70。真实模型更新的是共享参数，不能把这里的三项直接当成下一轮概率。

这解释了为什么其他项也受影响，却没保证训练能补回缺的事实：如果两个订单对模型可见的输入完全相同，真实标签却因隐藏的用券情况不同而不同，靠拟合只能学成某种混合。

</details>

### 多少数据能教会“不要提交”？

先分开四种训练信号，别一遇到错单就去微调：

| 目标 | 训练或系统手段 | A17 的检验方法 |
| --- | --- | --- |
| 学会一般文本、代码与常识 | 预训练，筛选、去重、混合多源语料 | DCLM 例从文档数 100% 到 19.9%、13.7%、1.4%；筛选质量不是订单实时性 |
| 补领域分布 | 中训练提高目标材料占比，随后针对性微调 | 同时量退款条款理解和普通问答，别只看领域损失 |
| 模仿规范答复 | SFT 给“能算时解释、缺资料先询问”的示范；偏好比较能改善表达 | 客服更爱听“已经办好了”，不等于真的办过，更不等于有权办 |
| 让任务结果可检查 | 在隔离环境给可验证奖励或筛成功轨迹 | 同时验订单号、金额、附带条件及操作日志。只验 JSON，错账也能得满分 |

[过滤分母](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p103) · [领域与通用损失的双轴图](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p110) · [人类偏好和劳动代价](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p115) · [程序验收能保证多少](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p116)

课堂的 SWE-smith 是很好的类比。装好真实仓库、构造待修问题、准备可运行测试、收集成功轨迹，才有可学的数据。**可验证环境不是训练算法名**：用通过测试的轨迹做监督微调，与在线采样后按奖励更新策略不同。课件中 32B 那行的 Verified 40.2% 是单次尝试解决率，不是“生成了四成合格训练数据”。[回到训练表与原论文核数](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p118)

## 把订单助手接起来：先报价，最后仍然不提交

**输入。** 首先按订单号和访问权限取回对应付款事实。系统规则与“只报价”放在不可随意丢失的决策状态里；新查询和新结果可以追加。可先留下订单号、版本和查询入口，而不把整段历史都交进去。若用户改口，明确保存哪个版本已失效。缓存命中率不是保留过期事实的理由。

**选择。** 若只在“报价、补资料、转人工”中选，可用固定分类头；若每家店允许的选项经常变化，可给当前候选分别打分。若要同时传金额、订单号、凭据版本和解释，可用字段签名先声明输入输出，再以约束解码限定合法分支。状态机能跳过确定的字段前缀，不能替你确定哪张订单用了券。[有限状态机怎样压缩固定路径](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p153) · [DSPy 签名背后](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p156) · [可变选项](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p158)

**核验。** 对这次请求，已知 D 以后，应用可以给出这样的结果。左边是系统准备用来展示的报价，右边是从环境审计的事实，不能让模型自己填写“我没提交”就当通过。

| 报价结果 | 执行记录的独立断言 |
| --- | --- |
| A17；退 1 件；单件小计 75 元，分摊优惠 5 元，预计退 70 元 | 订单仍生效；未发送退款请求；未产生退款流水 |

**长任务。** 若变成“汇总一个月每一单能退多少钱”，只召回最像的几张单就会漏数。课堂 OOLONG 的经济新闻题与它相似，得先覆盖全体再过滤和累加。优先按订单分页，保存已处理 ID，程序去重求和；若每单都有长篇例外说明，可以让子调用按单提取条件，顶层核对是否漏单、是否重复。把材料当环境变量的递归方案不是免费长窗口，仍要量子调用数、总成本和遗漏率。[新闻与角色两道聚合题](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p163) · [递归方案的五柱对照](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p173)

**压缩。** 删去重复工具输出以前，先保住当前订单、付款版本、尚未解决的冲突与“不要提交”。即使这些字在摘要里被误删，执行端仍应默认没有写入权限。课堂邮件事故是讲师转述的风险例，不是压缩必然出错的概率统计。[压缩时最不能丢的一句话](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p171)

## 下次该改哪一处？

拿同一批订单，一次只改一个条件。先记录**实发给模型的字段和版本**，再对照金额、拒答、工具记录和耗时。只改 Markdown 与 YAML 时也要重新计 token 数，格式可能同时改了长度和前缀。

| 观察 | 优先做的实验 | 通过条件 |
| --- | --- | --- |
| 没 D 仍报具体数字 | 有券、无券、明细不可用三组配对 | 有明细按账算；拿不到明细不承诺金额 |
| D 已提供但金额不动 | 只换券 10→20，冻结其他记录和分词方案 | 金额 70→65；检查接口能容纳两种正确值 |
| JSON 解析成功，偶尔仍越权 | 固定用户只问，把长历史压缩前后分别重放 | 任何一组写请求都为 0，即使摘要遗漏禁令 |
| 数字正确但首项变慢 | 尾插与前插，分别记录匹配前缀、TTFT、TPOT | 比真实耗时，同时确认没有牺牲金额和权限正确性 |

这些是建议的实验和预期判据，不是已经测过的服务成绩。课堂比较三套运行框架时，最便宜与成功率最高的往往不是同一条；也不能从套件对比单独归因到“工具越少越好”。[看按模型分组的成本与成功率](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p166) · [怎样做消融](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=p170)

## 换个条件，自己判一次

<details><summary>1．保留 75、70、80 的顺序。先降到 0.5，再做 top-p=0.75，70 还有机会吗？若交换处理顺序呢？</summary>

先降温，75 单项已占 $36/46\approx0.783$，超过 0.75，最短前缀只含 75，70 没机会。反过来，温度 1 时先截断，保留 75 和 70；再降温，70 占 $9/(36+9)=0.2$。截断和降温不交换，必须读清服务实际顺序。

</details>

<details><summary>2．明细改成同长的 D′；两次请求都排 S O D Q。只改 D 的第 2 个 token，要新算几格？</summary>

前七格 S、O 和 D 的第一格还相同，故 $m=8$。从第 9 到第 12 位重算 4 格，共 $9+10+11+12=42$ 个合法位置对。即使 Q 未改，前文不同也不能单独接回旧 Q 的 KV。

</details>

<details><summary>3．模型三次答 70、70、70，支付表暂时不可查，能承诺吗？</summary>

不能。三条回答可能来自同一份不完整输入和同一种偏好，互相一致不提供新事实。应报告缺少付款依据；如果连查询也是受限操作，还要先过访问权限检查。

</details>

<details><summary>4．把每个订单都送给子调用，月度总数仍然错。先看模型大小吗？</summary>

先对账：分片 ID 的并集是否覆盖目标月份、交集是否为空；退款记录与订单的关联是否一对一；跨月更正用哪个时间；失败的子调用有没有被静默当作 0。给一份已知总额的闭合集合，再在分页边界放一张重复单和一张跨页更正，先验覆盖与去重，再验抽取。

</details>

## 全片时间索引

按官方录像的主要讲授切段，前闭后开，分秒是查找线索。投影可能提前换页或在答疑中回翻；卡片时刻以实际画面为准。

| 区间 | 回到课堂核对什么 |
| --- | --- |
| 00:00–03:58 | [教师、三层技术栈与学习边界](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=opening) |
| 03:58–05:26 | [联合概率、条件连乘和数值稳定](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=joint) |
| 05:26–07:43 | [猫狗、生成还是判别的课堂提问](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-generative) |
| 07:43–09:36 | [两次分叉、贪心和截断](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=sampling) |
| 09:36–11:47 | [温度缩放、束与成本](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=temperature) |
| 11:47–16:04 | [词表、改温度、选束、强化学习与推理问答](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-temperature) |
| 16:04–17:54 | [计数、架构史与双塔取舍](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=architecture) |
| 17:54–19:16 | [四个输入、位置、堆叠](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=embeddings) |
| 19:16–22:29 | [从查询键值到残差](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=attention) |
| 22:29–26:33 | [偏置、固定参数、遮罩、位置与现场补充](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-position) |
| 26:33–28:37 | [三头拼接、前馈、词表头与候选重演](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=multihead) |
| 28:37–30:12 | [常数串行与平方工作量](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=cost) |
| 30:12–31:58 | [九格状态的逐项更新](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=linear) |
| 31:58–36:05 | [长文本、混合层和模型选型](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=hybrid) |
| 36:05–38:06 | [how 与负对数损失](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=loss) |
| 38:06–40:26 | [预训练过滤、去重和文本格式问答](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=pretrain) |
| 40:26–42:32 | [数学语料、随机样本与混合](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=mix) |
| 42:32–44:07 | [领域配比和微调后的遗忘](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=middle) |
| 44:07–47:31 | [指令、偏好与可验证奖励](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=post) |
| 47:31–49:14 | [仓库任务、轨迹和 SWE-smith 结果](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=agent-training) |
| 49:14–50:45 | [长文档与长程任务的区别](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-long) |
| 50:45–52:42 | [数据饱和与中训练边界](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=qa-data) |
| 52:42–55:04 | [算术强度、带宽与算力](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=gpu) |
| 55:04–56:52 | [预填、每步清理与 KV](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=cache) |
| 56:52–57:33 | [两类瓶颈和用户时延](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=latency) |
| 57:33–59:54 | [投机解码、贪心拒绝与草稿长度](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=speculative) |
| 59:54–1:01:41 | [提示、多步解答与自我纠错](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=scaling) |
| 1:01:41–1:04:00 | [成本曲线、推理档位、教师蒸馏](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=effort) |
| 1:04:00–1:04:59 | [候选覆盖和多数表决](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=sampling-many) |
| 1:04:59–1:05:41 | [模型核心、环境与协议](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=agents) |
| 1:05:41–1:07:02 | [状态机、固定片段和吞吐](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=schema) |
| 1:07:02–1:07:59 | [签名如何变成真实提示](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=signature) |
| 1:07:59–1:09:35 | [固定分类头和动态动作打分](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=choices) |
| 1:09:35–1:10:17 | [工具调用必须可解析](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=tools) |
| 1:10:17–1:11:30 | [上下文选择与维护](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=context) |
| 1:11:30–1:12:57 | [聚合任务的长上下文退化](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=oolong) |
| 1:12:57–1:13:59 | [少量工具与按需检索](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=harness) |
| 1:13:59–1:14:45 | [头插文档与缓存作废](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=prefix) |
| 1:14:45–1:15:15 | [按任务跑上下文消融](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=experiments) |
| 1:15:15–1:15:58 | [压缩时丢失执行条件的风险](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=compaction) |
| 1:15:58–1:17:25 | [环境变量、递归处理、柱图回翻](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=recursive) |
| 1:17:25–1:17:53 | [总结、致谢、掌声与片尾](#/c/stanford-cs329z-2026/lec/lec02?v=draft&section=recap) |

## 引用与阅读

- 主讲 Michael Ryan，Stanford CS329Z，Fall 2026，[LLMs for Builders 课程页](https://cs329z.stanford.edu/)，[课件](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf)。课堂夹克、候选、鸭蛋、SWE-smith 与 OOLONG 数字按对应课件和讲解核读。订单 A17、分布、玩具状态、模拟计时、诊断实验均为编者设计；图与分帧为原创。
- 指定阅读：Vaswani 等，[Attention Is All You Need](https://arxiv.org/pdf/1706.03762v7)，NeurIPS 2017，§3.1–3.5 的右移、遮罩、式 (1)、多头和位置，§4 表 1 的复杂度及路径长度。四块订单的遮罩与权重是教学迁移，不是该论文实验。
- 指定阅读：Katharopoulos 等，[Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention](https://proceedings.mlr.press/v119/katharopoulos20a/katharopoulos20a.pdf)，ICML 2020，§3.2–3.3 式 (5)–(12)、图 1。状态相撞的极端反例为自拟。
- 指定阅读：Rajasekaran 等，[Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)，Anthropic，2025，按需检索与长任务中的压缩、结构化笔记和子智能体。独立核价和授权门是本例工程选择。
- 课件研究核数：John Yang 等，[SWE-smith: Scaling Data for Software Engineering Agents](https://arxiv.org/pdf/2504.21798v1)，2025，图 2、§4 表 3。其余课堂图表的读法和适用条件见相应译稿卡片。
