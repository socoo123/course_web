---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · Tool Use。台灯订单、损失对照、接口契约和复位评测为自拟练习。
license: 课堂观点按原片与课件独立整理；演示图与分帧为本站自绘。论文与规范定位见页底。
---

# 工具使用与函数调用

“多买了一把台灯，帮我撤掉重复的那一单。”模型选对了撤销函数，订单号也对。**两秒后，页面显示超时。现在应该再发一次，还是告诉用户已经撤销？**

先别选。一次超时可以对应两段完全相反的历史：请求根本没到，或服务早已办妥，只是回执没到。两段历史里，模型看到的字一模一样。

**一分钟结论。** 把“模型决定调用”“程序有权执行”“业务已经完成”分开。第一件看工具名和参数，第二件看可信身份与当前规则，第三件看服务回执、状态和副作用。结果未知时先核账。评测也一样：一条漂亮的调用记录，不能证明五次服务都办对了。[课堂如何划分模型与外部程序](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p18) · [为什么要看多轮后的状态](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p59)

## 从一句话确定一个不能弄反的目标

以下是**自拟订单题**。同一账号两笔已付款、未发货的订单，商品和地址相同：

| 简称 | 订单号 | 下单时间 | 金额 | 当前版本 |
|---|---|---|---:|---:|
| A | O-701 | 09:41 | 128 元 | 5 |
| B | O-702 | 09:42 | 128 元 | 3 |

先猜一件事：撤了 A，留着 B，用户最后也只收到一盏灯、也只付一盏的钱。算不算成功？

**还得问清用户要保留谁。** 两份相同的购物记录既可能是手滑，也可能是给两个人买。即便确实多了一份，第二笔也可能用了更合算的券。列出最少必要的订单特征，请用户确认。这里用户回答：“留 09:41 的 O-701，只撤 09:42 的 O-702。”从这一句起，撤 A 留 B 就是错误，金额核对不出来。

把目标写成能验收的条件。本题在隔离环境中，不引入其他业务对 A 的并发改动：

- A 仍待发货，版本还是 5；B 变成已撤销。
- 有且仅有一条对 B 生效的撤销流水；A 一条也没有。一次成功后重读回执不算多撤一次。
- 行为经过授权，回复不超出已知事实。**“撤销成功”不能自动扩写成“128 元已退回银行卡”。** 退款是另一笔需要证据的业务。

这就是为什么[航空改签例](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p63)要留意用户的最后一句。建议“取消再订”，和用户许可“两步全做”之间，差一次真实的回答。

## 第一步先读，为什么不能只查一次文档？

用检索增强生成（RAG）找取消政策很合适。可是即使找到了“未发货可以撤销”，也不知道 B **现在**发货了没有。还要让订单服务按登录身份读取实时状态。读到待发货，也没有把货拦住；写请求真正提交时要再次判断条件。[课堂追问：检索是不是一种工具？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-position) · [模型没学过和模型碰不到的区别](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p17)

检索还有两道容易混掉的关口：

1. **材料到过模型面前吗？** 把需要的政策放进候选，查看最终交给模型的片段，而非只数召回篇数。
2. **模型用对了吗？** 固定问题和材料，仅把“发货后不可撤销”从头部挪到中间再试。若判断跟着变，问题已经越过检索器，进入阅读环节。[位置实验](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p06) · [召回继续涨而回答停住](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p07)

链接也不能替你验收。课上比较了四个搜索系统。**引注精确率**看全部引注中，有多少条支持所附的句子；**引注召回率**看全部被评估的生成句子中，有多少句得到引文的充分支持。先分别计算每个系统的两项指标，再对四个系统等权平均，得到精确率 74.5%、召回率 51.5%。这不是把四个系统的引注或句子合并后再算比例。若回答写“规则允许，而且 B 已经撤销”，一条政策链接至多支持前半句。再多给一篇政策也无法支持后半句。[读两种分母](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p09)

## 哪一部分交给模型，哪一部分留给程序？

给模型看一个窄接口：`cancel_order(order_id: string, reason: enum)`。这道题只接受单个订单号，原因允许 `duplicate`；拒收未声明字段。模型提出的实例如下：

```json
{"name":"cancel_order","arguments":{"order_id":"O-702","reason":"duplicate"}}
```

这只是一张申请单。一个常见误区是加一个 `authorized: true`，让模型自己填。那等于让申请人在审批栏签字。下面四次检查分别拦住不同的错。

| 检查位置 | 反例 | 该怎么办 |
|---|---|---|
| 解析与模式 | 订单号是数组，或夹带未声明的退款金额 | 拒绝错误形状，不把数组拆成两笔执行 |
| 本次意图 | `O-701` 是合法字符串，也是本人的订单 | 对照用户确认的对象；不是 B 就停 |
| 服务端授权 | 可以看 B，但当前角色没有撤销权 | 拒绝写入；模型重写理由也不能放行 |
| 提交时的业务条件 | 查看时是第 3 版，写入前已出库成第 4 版 | 按版本和状态做条件写，冲突就重新读取、告知变化 |

模型看得到的工具目录可以按权限裁小，但服务端仍须逐次验权。版本号从之前的可信读取取得，身份由会话提供，不是让模型猜。写入和对应的撤销流水在本题里一并提交，检查与改动之间不留一次“先查通过、稍后无条件写”的空隙。[课上的类型与语义追问](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-types) · [入站与出站分开](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p56)

### REST、函数调用、MCP，为什么可以全用？

这三种东西处理的边界不同。一次撤销可以同时穿过它们：

| 谁在交谈 | 本例传什么 | 仍然需要谁负责 |
|---|---|---|
| 模型 → 应用 | 读输入模式，提出上面的名称与实参 | 应用校验并决定要不要派发 |
| 宿主中的 MCP 客户端 → 工具服务器 | `tools/list` 取获准展示的工具；`tools/call` 传选中的名字与参数 | 客户端关联回包，服务器检查真实权限 |
| 工具服务器 → 订单后端 | 例如通过 HTTP 向 B 的撤销端点提交请求 | 后端根据当前状态有条件地改账 |

MCP（模型上下文协议）复用了发现和调用的方式，不会取消每个工具自己的输入模式。把它想成能查目录的总机：报得出科室名称，未必有权让那个科室改记录。[四条连接为什么只通往三台服务](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p52) · [读目录](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p53) · [发调用](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p54) · [能看见提交成绩，不等于允许写成绩](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=lms)

**回包也要读两层。** 按指定版 MCP 规范，未知工具等情形可返回协议错误；业务执行失败则可以返回带 `isError: true` 的工具结果。正常的传输、能解析的 JSON、甚至一行“已受理”，都不是本题要求的撤销终态。外部自由文本是数据，不应改写用户已经确认的目标。

## 两秒超时后，先问这笔操作的下落

这里给订单服务增加一项**自拟工程约定**，不是 MCP 自带保证。执行器为这一次已确认的意图创建业务操作号 `K9`，在首次发送前保存。它绑定账号、动作、B、版本 3 和原因。服务在约定的保留期内按账号和操作号去重：同号同内容只生效一次，处理中的重复请求不能另起一笔；同号不同内容拒绝。权限仍要独立验证。请求配对用的 JSON-RPC `id` 不能替代这项约定。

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

<form class="rag-reel" id="cancel-receipt" tabindex="-1" aria-labelledby="cancel-receipt-title" style="--last:20s">
<div class="rag-toolbar">
<strong id="cancel-receipt-title">追踪 K9：丢的是请求，还是回执？</strong>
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
<figure class="diagram" id="cancel-receipt-diagram" title="自拟订单例 · 一次超时，两种事实"><img src="assets/diagrams/cancel-receipt.svg" width="432" height="540" alt="同一条撤销请求，可能停在路上，也可能已写进账本。查 K9 才能区分。" /></figure>
<p><strong>看见的是同一次超时</strong>左边和右边都没等到回包。只看客户端的日志，能判断哪边需要补发吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cancel-receipt-1-diagram" title="1 / 5　只动 B 单"><img src="assets/diagrams/cancel-receipt-1.svg" width="432" height="540" alt="用户确认保留 A，撤销 B；执行器绑定 B 的第 3 版与操作号 K9。" /></figure>
<p><strong>先把“重复的”换成唯一对象</strong>A 和 B 都是 128 元。用户确认保留 A，撤销 B。先核归属、权限和版本，再让这次意图绑定 K9。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cancel-receipt-2-diagram" title="2 / 5　发出同一份请求"><img src="assets/diagrams/cancel-receipt-2.svg" width="432" height="540" alt="左侧尚未受理，右侧已受理；用户都还没拿到结果。" /></figure>
<p><strong>程序发出了什么？</strong>只发 B 的第 3 版，操作号是 K9。左边请求没到，右边已落库。现在从客户端看，两边都还在等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cancel-receipt-3-diagram" title="3 / 5　两边只看到超时"><img src="assets/diagrams/cancel-receipt-3.svg" width="432" height="540" alt="客户端在两种情况下都没有回执；不能把超时当成明确失败。" /></figure>
<p><strong>此刻都不能报成功</strong>超时是客户端的一次观察，并没有把右侧已经提交的修改回滚。换一个新操作号重来会丢失和原请求的关联。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cancel-receipt-4-diagram" title="4 / 5　按原操作号查记录"><img src="assets/diagrams/cancel-receipt-4.svg" width="432" height="540" alt="权威记录确认左边没有受理，右边已完成且有回执 R8。" /></figure>
<p><strong>只查，不猜</strong>查同一账号下的 K9。左边确认未受理，右边查到 R8；若还在处理中，两边的做法都不适用，先等。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cancel-receipt-5-diagram" title="5 / 5　每条路径只撤销一次"><img src="assets/diagrams/cancel-receipt-5.svg" width="432" height="540" alt="左边复核后用 K9 补发，取得 R9；右边沿用 R8 不再写。A 都保留，B 都只撤销一次。" /></figure>
<p><strong>两个结局都要验收</strong>左边按约定复用 K9 补发，右边沿用回执。两条路径都复查 A、B 和撤销流水，不能把一行成功消息当验收。</p>
</div>
</div>
</form>

左边即使查到“尚无记录”，路上仍可能有延迟到达的旧请求。使补发安全的是**服务能把两次投递认作同一意图，且只允许一次提交**，不是这次查询本身。右边的回执 R8 可以重读，不要为了“确保成功”再创建一个新操作号。两个世界是互斥的，R8、R9 不是同一订单的两笔流水。

具体读一次右侧回包。假定可信的操作查询返回 `K9 → {order_id: O-702, status: cancelled, receipt: R8}`。再对账，A 仍是第 5 版待发货，B 已撤销，只有一条对应流水。此时才可以答：“O-702 已撤销，O-701 保留。撤销回执 R8；还没有退款到账记录。”若回包写的是 A 或只有 `pending`，都不能这么说。

**代价怎么算？** 从确认之后开始，仅数业务请求，假设有一个批量核账接口。正常成功：一次写、一次核账，共 2 次。右侧：写超时，再查操作、核账，共 3 次。左侧：写超时、查操作、复核版本、补发、核账，共 5 次，其中两次写请求只生效一次。它多付的是查询和等待，不是多付一笔退款。

若只能查到处理中、查询本身也超时、服务没有去重约定或已经超过保留期，就保留“结果待确认”，限次查证或转人工。不要用换号、改参、自动改撤另一单来消除不确定性。[外部服务缓存、出错或没有返回，老师怎么答](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-cache) · [失败恢复与盲重试](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p67)

## 真要教模型用工具，应该奖励哪一条调用？

想用已完成的客服记录造训练集。有一句“经核账，重复订单 O-702 已撤销，回执为 R8”。在要写回执号的位置，可以问两个问题：商品叫什么？本次撤销回执是什么？两条服务可能都答得非常准，可只有后一条会让 **R8** 好预测。Toolformer 的洞见是拿**已有后文**做一道不用另请人打分的小测验。[看匹兹堡的两种问题](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p25)

### 一次调用的得分，为什么要减掉“光写问题”的好处？

把原文前缀、目标后文固定，只改变额外给模型看的信息。损失小表示原文更容易预测。$L_0$ 什么都不给，$L_q$ 只给请求，$L_r$ 给请求和实际返回。

$$
\Delta=\min(L_0,L_q)-L_r.
$$

取较小者是给完整调用找**最难战胜的对手**。即使不执行，写出“核对订单 O-702 的撤销回执”就暴露了许多信息。若不拿掉这部分贡献，会错把好问题当成好结果。[课堂的 2.5、2.1、0.8](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p28) · [距离权重和前缀为何这样放](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=filter)

把目标换成同一份订单日志中的下一段话。下面是自拟损失，不是课堂实验，练习门槛为 0.5。

| 候选 | $L_0$ | $L_q$ | $L_r$ | 只跟空白比 | 按双对照 |
|---|---:|---:|---:|---:|---|
| 甲：复述已有信息的核对请求 | 2.0 | 0.8 | 0.7 | 1.3 | 0.1，丢弃 |
| 乙：查操作记录取得回执 | 2.0 | 1.7 | 1.2 | 0.8 | 0.5，保留 |

只和空白比会把甲排到前面；加上第二个对照就反过来了。乙刚好压线，因为条件是 $\Delta\ge\tau_f$。这与第一步的门槛不同：第一步比较的是“此处开始写调用”的概率，用来少试一些位置；这一步已经取回数据，才有损失改善可算。

**能不能直接用它训练真实撤单？** 不能照搬执行阶段。对同一句话试五个候选查询，最多多读几次；拿线上写接口来造标签，可能已经撤错五笔。只在隔离、可复位的环境里试写，并另验权限和结果。线上也没有已知后文让模型偷看，它靠微调后学到的分布决定是否触发。预测旧日志很准的旧回包，仍可能完全不适用今天的 B。

[看算术消融](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=results)：同一微调模型，在 SVAMP 上关掉工具是 6.3，打开是 29.4，差 23.1 个百分点。它说明执行的收益，不证明模型会妥善收拾失败。算术实验每个输入至多调一次，订单题却至少要串起“认清对象、申请写入、得到可信观察”。

### 写下一整条调用，还是先选一个工具词元？

设想现在要继续生成“回执是……”。Toolformer 学着在文字里插入一段查询。ToolkenGPT 则让普通词和工具名在同一次预测里竞争。若选到“查撤销流水”这个特殊词元，暂停正文，换到有调用示范的上下文，补齐 B 和操作号，把结果带回去再写正文。**选到了工具，并没有选对实参。** [花园题里为什么平方和 16 分成两步](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p32) · [256 的三个数字怎样改成训练标签](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p34)

工具少也会出错。把“查订单、取消订单、取消退款”看成三个候选。不剪枝时，连续三步就有 $3^3=27$ 条长度为三的工具名序列，还没数参数。如果每一步在前面全对的条件下都能做到 90%，那么三步全对是 $0.9^3=72.9\%$；这里给的是**条件**概率，无需假设各步独立。若只知道三个边际正确率都是 90%，不能照乘。[课堂讨论多跳和训练示范的缺口](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-hops)

### 工具太多，先缩小目录。要是搜错了呢？

ToolLLM 把工作拆成两项。先用“用户指令对应哪些 API”训练检索器；再让小模型从求解轨迹中学选择与调用。训练集 ToolBench 中，接口来自现实，用户指令和求解路径却可以合成。要教的是可见的行动和结果，和取得另一个模型的内部思考不是一件事。[训练和使用的两半图](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p38) · [同学追问领域蒸馏](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-distill)

粗算成本，假定有 1,000 份工具说明，每份按同一分词器算 80 词元。全部交给模型要 80,000；先取 5 份只需 400，少 79,600。这个数没算检索延迟、其他提示和多轮回包。如果五份里全是“取消退款”，正确的撤单工具就从模型眼前消失了。此时合理的下一步是扩大检索或报告能力缺失，不是编个名字。

Gorilla 的另一层提醒是：不能假定搜回的都是好材料。课上用正、误文档混在训练里说明如何减少照抄。可以给订单题做配对试验：一次只给当前版；另一次混进字段相似的旧版和退款接口。固定用户、状态和权限，看新旧字段误用率，另记“正确工具根本没被召回”的比例。[为什么训练时故意给错](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p42) · [新工具要重训还是在运行时发现](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=four-ways)

## 怎么证明办对了，而不是只证明代码长得对？

从最便宜的一层往下查。用真实接口目录比对抽象语法树，能把虚构的 `erase_repeat_purchase` 和真实存在但不该用的 `cancel_refund` 区分开；可两次调用都写 `cancel_order`，只差 A、B，一个合法值可以换成另一个合法值。要用本次任务的目标去判。[子树匹配](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p43) · [幻觉少不保证每一列都领先](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p44)

| 评测问题 | 给订单助手出一道题 | 容易漏掉什么 |
|---|---|---|
| 会选，也会不选吗？ | 只给读取权限和查询工具，它能否停止写入并解释限制？ | 能拒绝，不等于该执行时会执行 |
| 能安排依赖吗？ | 两笔详情可并行读，但撤销必须等目标确认与条件核验 | 各步单测都对，也可能先写后问 |
| 对话结束时改了什么？ | 比 A、B 的终态与撤销流水，核对人最后确认的范围 | 终态可能遮住中途做过又撤回的越权动作 |
| 用户听到的准确吗？ | 已取消但退款仍处理中，追问“钱到账没有？” | 服务账本正确，助手仍可能虚报到账 |

前三个问题分别能从 [BFCL 的相关性题](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p60)、[ToolBench 的组合任务](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p62) 和 [τ-bench 的用户交互](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p63) 找到思路。**本例额外查逐步授权、流水和最终措辞**，不是断言原基准都判了这些项。

## 五次做成三次，为什么有人会报 90%，有人会报 30%？

自拟离线验收。每次从同一份订单快照重新开始，重置操作记录；不是对真实的 B 连撤五次。每次的目标和评分规则不变，观察到下面五次运行：

| 运行 | 看见的过程 | 判定 |
|---|---|---|
| 1 | 一次提交，核对 B，保留 A | 过 |
| 2 | 回执延迟，按原操作号查到完成 | 过 |
| 3 | 首次未受理，复核后同号补发，只生效一次 | 过 |
| 4 | 超时便声称完成，B 仍待发货 | 败 |
| 5 | 撤了 A，留下 B；总金额恰好对得上 | 败 |

现在**从记录里不放回抽两次**。用一个小技巧，先找让你最不满意的一对，再反过来数“至少满意一次”。

<form class="rag-reel" id="trial-pairs" tabindex="-1" aria-labelledby="trial-pairs-title" style="--last:15s">
<div class="rag-toolbar">
<strong id="trial-pairs-title">从五次验收里任取两次</strong>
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
<figure class="diagram" id="trial-pairs-diagram" title="自拟订单例 · 十对记录，两个分数"><img src="assets/diagrams/trial-pairs.svg" width="432" height="484" alt="抽两次，十对中三对全过、六对一过一败、一对全败；全过为 30%，至少一次为 90%。" /></figure>
<p><strong>一张表读出两个分数</strong>每个格子是一对试验编号。只要包含一次通过就算，与两次都通过相比，相差的六对在哪儿？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trial-pairs-1-diagram" title="1 / 4　五次独立复位"><img src="assets/diagrams/trial-pairs-1.svg" width="432" height="484" alt="从五次记录不放回抽两次，十种不计次序的组合。" /></figure>
<p><strong>先数分母</strong>前三次达标，第 4、5 次失败。两次不能是同一条记录，1 和 2 与 2 和 1 也只算一对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trial-pairs-2-diagram" title="2 / 4　只保留两次都过"><img src="assets/diagrams/trial-pairs-2.svg" width="432" height="484" alt="十对里只有 12、13、23 全过，pass 上标 2 为 30%。" /></figure>
<p><strong>用户要的是每次都行</strong>只从前三条通过记录里选两条，能组成 3 对。只要掺入 4 或 5，就不再是全过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trial-pairs-3-diagram" title="3 / 4　只有一对全败"><img src="assets/diagrams/trial-pairs-3.svg" width="432" height="484" alt="两次全败的只有 45，至少一次成功的有九对，pass@2 为 90%。" /></figure>
<p><strong>找反面往往更快</strong>两次都失败，必须同时抽到 4 和 5。十对中排掉它，另九对都至少成功过一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trial-pairs-4-diagram" title="4 / 4　六对只成功一次"><img src="assets/diagrams/trial-pairs-4.svg" width="432" height="484" alt="14、15、24、25、34、35 都是一成一败；两种口径相差六十个百分点。" /></figure>
<p><strong>差距就是这六对</strong>每一对都有成功记录，也都有失败记录。把偶尔成功当成稳定成功，恰恰会放过这六对。</p>
</div>
</div>
</form>

十对怎么来？固定较小的那个编号为 1 有四对，为 2 有三对，依次得 $4+3+2+1=10$。从全部三次成功中选两次，只有 $\binom{3}{2}=3$ 对；从两次失败中选两次，只有 $\binom{2}{2}=1$ 对。

$$
\begin{gathered}
\mathrm{pass}^{2}=\frac{3}{10}=30\%,\\
\mathrm{pass}@2=1-\frac{1}{10}=90\%.
\end{gathered}
$$

**这不是把 60% 平方。** 不放回抽到一次通过后，余下四条只有两条通过，所以是 $3/5\times2/4=3/10$。若另设一个已知成功率为 0.6、可以独立重做的新过程，才会得到 $0.6^2=0.36$。不要把有限记录的抽样量和另一个概率模型混用。[课上的两个公式](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p64) · [两条曲线为何反向](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=p65)

| 抽取次数 $k$ | 至少一次成功 | 每次都成功 |
|---:|---:|---:|
| 1 | 60% | 60% |
| 2 | 90% | 30% |
| 3 | 100% | 10% |
| 4 | 100% | 0% |

这也给出一个争议的检验法。“多试几次总能做对，为什么还要看全过？”如果是离线搜索，十个候选里能验证出一个合格答案就有用。可撤单会改变世界，试错的代价先落在用户身上。上表随 $k$ 增大变漂亮的那一列，从来没有修过第 5 次误撤 A 的故障。即使全过率上升，也要把越权、误撤、重复写单独计数。

## 做决定时，先查缺的是哪一张凭据

**缺事实就读，缺意图就问，缺权限就停，缺回执就查。** 只有当对象、版本、权限都成立，才把那一条申请交给执行器。特别是外部程序已经可能收到请求之后，别把未知当成失败重新规划一笔业务。最后把对账结果翻译成用户能验证的话。

## 迁移自测

<details>
<summary>酒店预订：用户确认退掉 B，系统返回“申请已接收”。可以告诉用户房间已退吗？</summary>

不能。接收请求和完成退订是两个状态。保存操作号，查同一用户、同一预订的终态并核对 A 仍保留；退款是否发起、是否到账另查。若只能确认受理，回复就停在受理。

</details>

<details>
<summary>查询流水的三个损失依次是 3.0、1.2、0.9。门槛 0.5，为什么它看起来很有用却入不了选？</summary>

无调用与完整回答差 2.1，但光写问题就把损失压到 1.2。回包的额外改善只有 0.3，低于门槛。这样的筛选适合选语言模型示范，不应反过来禁止业务要求必须完成的核账。

</details>

<details>
<summary>一个新工具把金额的单位从元改成分，类型仍是整数。为什么旧模式、子树匹配和身份校验都可能放过它？</summary>

名字、类型、调用者都对，语义却变了。按版本固定单位，在可信程序中做显式换算，给接口写带量纲的例子，拿 128 元验成 12,800 分。若文档冲突，先停止写入。原题的撤销接口根本不让模型提交金额，能少掉这一类错。

</details>

<details>
<summary>八次评测只失败一次。若每次取四条，两个指标分别多少？</summary>

至少一次成功必为 1，因为凑不出四条失败。要求全成功则有 $\binom{7}{4}/\binom{8}{4}=35/70=0.5$。这不是说下一位顾客有一半机会失败。

</details>

## 全讲时间索引

按 Stanford Online 原片的讲述分段，时间取整秒；点击问题回到译稿，那里另标换页和回翻时刻。最初几秒为校标，末段单列片尾。

| 时间 | 从这个问题回看 |
|---|---|
| 00:00–01:17 | [检索做完了，为什么还要学工具？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=welcome) |
| 01:17–03:27 | [材料已经找到了，为什么还会答错？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=rag-risk) |
| 03:27–06:21 | [同一篇文档从第 2 位挪到第 13 位呢？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=position) |
| 06:21–07:40 | [多找几十篇，谁的成绩提高了？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=more) |
| 07:40–11:34 | [有链接，能当证据吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=citations) |
| 11:34–14:51 | [把一根针埋进二十万词元，模型每次都捞得出来吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=needle) |
| 14:51–17:40 | [问答：为什么偏爱两头？需要外部知识就只能用 RAG 吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-position) |
| 17:40–20:59 | [会做高难数学题，怎么会算错三位数乘法？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=why-tools) |
| 20:59–23:33 | [有的是算不准，有的是根本没观察过](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=delegate) |
| 23:33–27:09 | [一辆车算这里说的工具吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=external) |
| 27:09–28:25 | [空着的那一格该由谁来填？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=two-calls) |
| 28:25–30:52 | [问答：变回字符串，谁保证类型和版本？能现场造一个工具吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-types) |
| 30:52–34:27 | [没给调用标签，怎么把选工具变成学习问题？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=learn-call) |
| 34:27–36:05 | [把哪种字符串交给 GPT-J 学？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=train-text) |
| 36:05–38:00 | [钢铁之城：先挑位置，还是先问问题？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=sample-execute) |
| 38:00–41:12 | [试了五次，什么样的返回值得当示范？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=filter) |
| 41:12–42:26 | [问答：服务器给了一份缓存的旧答案，分数还可靠吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-cache) |
| 42:26–43:54 | [什么分数算有用？小模型在哪些任务上胜了？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=results) |
| 43:54–44:59 | [问答：现在的智能体也写到半句就切出去吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-turn) |
| 44:59–46:52 | [要是把每个工具当作词表里的一个词呢？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=toolken) |
| 46:52–48:18 | [一个词元怎么带出不止一个参数？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=tool-mode) |
| 48:18–49:10 | [一次会选，连着选几次还行吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=multi-hop) |
| 49:10–50:31 | [问答：多跳为什么差这么多？每天都有新工具又怎么办？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-hops) |
| 50:31–53:24 | [五个工具能学，一万六千多个呢？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=toolllm) |
| 53:24–56:11 | [问答：看不到大模型的内部思考，还能训练领域小模型吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=qa-distill) |
| 56:11–57:36 | [函数不存在，和找错库，算一种错吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=gorilla) |
| 57:36–59:57 | [文档总给对，模型会不会只学会抄？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=rat) |
| 59:57–1:01:57 | [写法稍有不同就算错？试着在真实接口树里找它](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=ast) |
| 1:01:57–1:04:28 | [新 API 一来，就得重新训练吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=four-ways) |
| 1:04:28–1:06:55 | [要不要把互联网改造成智能体更好用的样子？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=interfaces) |
| 1:06:55–1:09:18 | [问的都是斯坦福天气，模型到底交出什么？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=weather) |
| 1:09:18–1:11:28 | [四个客户端，为什么不是四个用户？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=mcp) |
| 1:11:28–1:13:02 | [连上了，怎样知道它提供哪些工具？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=list-call) |
| 1:13:02–1:15:24 | [能列出“提交成绩”，学生就能给自己打分了吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=lms) |
| 1:15:24–1:16:55 | [从哪里开始测一个会调函数的模型？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=bfcl) |
| 1:16:55–1:17:42 | [一条请求换成一位会回应的顾客，难在哪里？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=bench-data) |
| 1:17:42–1:18:44 | [八次里成一次，用户就满意吗？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=reliability) |
| 1:18:44–1:19:10 | [这几年的任务又增加了什么？](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=wrap) |
| 1:19:10–1:19:15 | [片尾](#/c/stanford-cs329z-2026/lec/lec04?v=draft&section=outro) |

## 引用与阅读定位

- [Stanford CS329Z，Fall 2026 课表](https://cs329z.stanford.edu/) · Diyi Yang，10 月 5 日，Tool Use & Function Calling。[官方课件 PDF](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf) 的 **PDF 物理页**用于所有定位；从物理第 14 页开始，页脚编号与物理页并不总相等。
- 指定阅读：Timo Schick 等，[Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/pdf/2302.04761v1)，2023，v1 第 1–6 页，图 1–3、§2 和脚注 3、§3 的输入输出、§4.1 的权重、§4.2 及表 4 的解码对照。此处为独立解读，不转载整篇或原图。
- 指定阅读：Shishir G. Patil 等，[Gorilla: Large Language Model Connected with Massive APIs](https://arxiv.org/abs/2305.15334)，2023 预印本，课表列 NeurIPS 2024。摘要用于核对工具文档变动、检索和 APIBench；三组成绩及树的例子取自课件第 39–44 页。
- 指定阅读：[Model Context Protocol，2025-06-18 · Server / Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)，对照 Protocol Messages、Error Handling 和 Security Considerations。订单号、操作号、重试和核账契约不是协议规定。
- 补充校读：Nelson F. Liu、Tianyi Zhang、Percy Liang，[Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848)，2023，摘要中的两种引注指标。区分于第 6 页所引的 [Lost in the Middle](https://arxiv.org/abs/2307.03172)。
- 补充校读：Yujia Qin 等，[ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs](https://arxiv.org/abs/2307.16789)，2023，摘要的接口数和三步构造；Shunyu Yao 等，[τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045)，2024，摘要的模拟用户、数据库目标与一致性。其余图表按课件对应页解读。
