---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 第 1 讲 Introduction — What Are Agentic Systems?
video: Stanford Online · DGI4vucR71w · 1:09:36
license: 本站原创讲解、例题、计算与图。课堂材料与论文归各自作者。
status: 订购记录、状态约定、工单、成本和两组审计数据都是自拟案例。时间索引按原讲发言和话题划界，课件画面时间另见中文译稿。
---

# 取消重复订购：一句“已经处理”，值多少钱？

你买了一份 68 元的咖啡豆，付款记录里却有两笔。客服助手接到“帮我取消重复的那份，核实一下结果”，很快回信：**“第二份已取消，68 元已退回。”** 它还附了一个真实的工单号 C601。你现在敢关掉对话吗？

先别看它说得多肯定。**模型能提议一个动作，负责执行的软件才能把请求送出去，商家的记录才能说明订购有没有变。** 钱有没有退回，又要另查。把这些信息带回下一轮，让新观察改变下一步，是理解智能体的起点。[课堂上的胡椒瓶：哪一行才说明真的放进去了？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p29)

## 先给成功下定义，否则连取消错了也能拿满分

本例把商家订单和支付记录分开。两笔都已扣款，商品、地址和金额相同，系统查到：

| 订单 | 下单时间 | 实付 | 当前状态 |
| --- | --- | ---: | --- |
| A17 | 09:12 | 68 元 | 有效、未发货 |
| B18 | 09:14 | 68 元 | 有效、未发货 |

只看这两行，能断定哪份要取消吗？也许第一份填错了赠言，第二份才想保留。**相似是线索，不是授权。** 先问清楚。用户答：“A17 留着。只取消 B18；如果已经发货就先停下，别替我办退货。顺便告诉我钱到哪一步了。”[对照 Operator 没问收货地点就开始找牛奶](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p65)

于是有三件事需要分别验收：

1. **对象和动作**：只能向商家提交一次针对 B18 的取消请求，不能改 A17，不能代办退货。读取这两笔相关记录及 B18 的退款状态已获允许。
2. **业务结果**：A17 仍有效，B18 已取消。这两个条件要同时满足。不能只数“有效订单还剩一个”。
3. **回答依据**：拿到新的订单记录，支付状态另查、按原义报告。没有收到支付侧的到账确认，就不能声称 68 元到账。用户要的是核实，不是让助手再发起一笔退款。

现在再看 C601。假设商家的接口约定是“受理后异步处理”，你能用这串号码证明上面哪一项？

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

<form class="rag-reel" id="order-audit" tabindex="-1" aria-labelledby="order-audit-title">
<div class="rag-toolbar">
<strong id="order-audit-title">跟着 B18 查到哪一步了？</strong>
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
<figure class="diagram" id="order-audit-full" title="自拟示例 · 完整记录"><img src="assets/diagrams/order-audit.svg" width="432" height="474" alt="模型先给出建议，商家受理 C601，复查 A17 有效、B18 已取消，68 元退款仍在处理。" /></figure>
<p><strong>只取消 B18，钱回来了吗？</strong>沿着每条记录看它来自谁。哪一行开始，可以说订单确实取消了？哪一行能证明 68 元已经到账？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="order-audit-1" title="1 / 5　确认对象"><img src="assets/diagrams/order-audit-1.svg" width="432" height="474" alt="A17、B18 各付 68 元，用户指定只取消 B18。" /></figure>
<p><strong>先保住不要动的那份</strong>商品一样不等于买重。查到两笔后，用户明确指定留下 A17，授权只覆盖 B18。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="order-audit-2" title="2 / 5　提出动作"><img src="assets/diagrams/order-audit-2.svg" width="432" height="474" alt="模型只提出取消 B18，尚未执行。" /></figure>
<p><strong>先别报喜</strong>模型填好了目标订单。此刻暂停，去商家页面刷新，两份订购仍可以原封不动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="order-audit-3" title="3 / 5　商家受理"><img src="assets/diagrams/order-audit-3.svg" width="432" height="474" alt="商家收到一次取消请求，工单 C601 已受理，取消结果未核实。" /></figure>
<p><strong>拿到的是一张工单</strong>执行器校验授权后才提交。C601 证明商家收到请求，既不是取消终态，也不是退款凭证。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="order-audit-4" title="4 / 5　核查两单"><img src="assets/diagrams/order-audit-4.svg" width="432" height="474" alt="重新查询显示 A17 有效，B18 已取消；未查退款。" /></figure>
<p><strong>只查 B18 还差一半</strong>重新读取订单，确认 B18 已取消，还要看 A17 仍有效。此时可以报告取消，但没有款项结论。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="order-audit-5" title="5 / 5　分开报告"><img src="assets/diagrams/order-audit-5.svg" width="432" height="474" alt="支付侧显示 B18 退款 68 元仍在处理，不能报告到账。" /></figure>
<p><strong>到账还缺另一条证据</strong>支付侧只记录了“处理中”。把这一状态和订单结论分开告诉用户；不要再发一次取消去催款。</p>
</div>
</div>
</form>

工单只说明商家收到了这次申请。到第 4 步，复查两个订单才有资格说取消目标已达成。到第 5 步，付款记录说的仍是“处理中”。合格的回复可以很短：

> A17 仍有效，B18 已取消。B18 对应的 68 元退款仍在处理，尚未确认到账。受理工单是 C601。

原先扣了 $68+68=136$ 元，按订单算现在只保留 68 元的商品，支付记录却还没有一笔已核实的 68 元入账。**少了一份待发商品，不自动等于余额多了 68 元。** 若支付查询失败，连“处理中”都不能照抄，应说“退款状态暂未查到”。

## 从一条回复变成能办事的系统，究竟加了什么？

只调用一次语言模型，给它两笔订单和用户的要求，它可以正确写出“取消 B18”。现在把模型断开，不让任何软件执行。重新打开商家后台，两笔仍然有效。这个反事实比考它是否说得像客服更有用：它知道**该做什么**，没有证据表明它**已经做了**。

再加一步，允许模型选工具、填字段，把 `B18` 传给取消接口。名字拼对了、编号是字符串，只说明形式合格。如果把 B18 换成 A17，格式照样合格，权限却不合格。执行器必须独立检查目标、用户授权和商家的当前限制；通过后才能发出请求。[一条调用在执行之前经历什么](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p58) · [统一接口解决了什么，没解决什么](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p59)

第三步才是把结果接回来。在这个例子里，不难把[课堂五个部件](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p30)放回现场：

| 部件 | 在本次任务里承担什么 | 少了它容易发生什么 |
| --- | --- | --- |
| 模型核心 | 把“多买了那份”解释为需要识别目标 | 把最新一笔直接当答案 |
| 规划与推理 | 先消歧，再提交、复查两个订单，最后查款项 | 看见受理就结束 |
| 记忆 | 保留用户指定的编号、禁止退货的边界、工单号和已发次数 | 长对话后误把一次提交当成零次 |
| 工具 | 暴露查订单、申请取消、查支付记录这些有限能力 | 把一段文字误作商家回执 |
| 环境 | 商家决定订单能否取消，支付系统给出款项状态 | 用本地保存的旧状态替代新结果 |

不用大语言模型也可以观察和行动，早期的[行动者、任务协商](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p20)和[游戏里的动作—奖励回路](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p22)都是先例。语言模型带来的变化，是可以靠[上下文示范](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p23)适应不同表述，再组合[分步推理和外部工具](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p24)。今天说的 ReAct 把两者交替起来：**这一次观察提供了什么足以改变下一次选择的新信息？**

拿课堂上的 Apple Remote 来试。第一次查到 Front Row，第二次查不到准确词条，却得到几个候选标题。于是第三次查的是消歧后的软件名，而不是重复原问题。[看三次检索为什么不同](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p36) 回到订单，`已受理` 让人去查订单，`已取消` 才让人转去查款项。要是无论观察为何都直接发送同一封成功模板，接再多工具也没用。

## 查询、分支、重试都有了，就一定是智能体吗？

假设取消前的复查发现 B18 刚刚发货。比较三种做法，注意区分谁解释用户的话、谁挑下一步、谁真正有权写入。

| 方案 | 怎样处理“已发货” | 谁选下一步 |
| --- | --- | --- |
| 单次生成 | 可以给出停止建议，却不能据此改订单 | 生成结束后由外部接手 |
| 带分支的工作流 | 程序检查订单状态，已发货就停止并通知，未发货才进入申请节点 | 程序规定状态到步骤的映射 |
| 允许自主选步的系统 | 把新记录交给模型，让它在允许的动作里决定查详情、询问用户还是停下 | 模型按观察选择；执行器仍禁止未授权的退货 |

分支甚至循环都可以写死。反过来，模型选步也不意味着它能自行扩大权限。三种方案都能说出同一句“已经发货，所以我停下了”。要辨认是哪种，去看运行记录：**那次工具结果回来后，调用的是固定分支，还是把候选动作交还给了模型？** [课堂的 Agentless、SWE-agent 与 AlphaCode 2](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p56)

对这个任务，优先让程序守住写入和验收。识别模糊的“重复订购”、向用户追问、解释不同商家的状态文案，才值得请模型参与。若商家只有几种约定状态，一个小工作流就够。若碰到没见过的情况还得跨渠道读资料，才考虑开放部分只读选择。[复合系统不等于必须让模型掌控全部步骤](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=workflow)

### 时间用完怎么办？把预算写在发请求之前

给这个例子定一张自拟价目表：读取两单的同一份快照算 1 点，提交一次取消算 3 点，查询一笔款项算 1 点。只算外部操作，不计对话、等待和模型费用。总预算 7 点，取消请求最多提交一次。**提交后最多只读复查两次，提交前的初查不计入这两次。只有确认 B18 已取消，才能查款。**

沿着上图正常走一趟：

$$
1_{\text{查两单}}+3_{\text{提交}}+1_{\text{复查两单}}+1_{\text{查款}}=6.
$$

要是第一次复查还是“取消中”，还够再做一次只读复查。第二次若已取消，加上查款共 7 点；若还是处理中，用掉 6 点就停，把 C601 和未决状态交还用户。本例把查款放在取消确认之后，**预算上限不要求花光**。

更棘手的是：提交以后没收到回复。可能商家没接到，也可能已经取消，只是响应丢了。两种世界在对话框里都叫“超时”。先查两单和已有请求记录；证据不足便报告未决，不能因为助手没看见，就再写一次。哪怕剩余预算够用，写入次数的限制也不会自动解除。[课堂追问：多花钱为什么有时更准，为什么不能据此断定原因](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-price)

## 推理更长，记得更多，真的就更可靠吗？

把错误回复“68 元已退回”交给三个模型评分。三个都看到同一张受理单，都相信这就是退款凭证。即使三票一致，也没有新的支付记录。在这里，**一次新鲜的、来自支付侧的记录，比两张附和票更有判别力。** 至于哪种办法更便宜，还要分别给查询和推理计价。

- [自洽投票](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p38)能合并多条解法的答案；[多智能体辩论](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p42)让参与者看见对方的错误。两者都不能让内部共识变成外部事实。分工若有价值，可以是让不同权限的服务各自核查订单和款项，而不是让两个模型都读整份账单。[看协调者怎样串起相互依赖的步骤](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p43)
- [反思](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p39)可以把一次误报压成“受理单不证明到账，下次分开查”。这句话会影响下一轮，却既不改变余额，也未必改变模型权重。[问答：提示还是训练](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-prompt) · [提炼经验和训练蒸馏的区别](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-distill)
- [按记忆内容来分](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p46)，原话“别替我办退货”和 C601 的回执是情景记录；“这家店受理与取消分离”是从制度与观察中总结的知识；“如何查两单并按单号核对款项”是可复用程序。把“B18 仍有效”当永久知识，第二次读到的就是过期结论。

**危险的压缩。** 一次摘要把“只撤 B18；已发货则停”写成了“替用户处理重复购买”。文字更短，权限却被无意扩大。做个具体检查：删掉聊天上下文，只留摘要和执行器手里的授权记录；再让它面对一份已发货的 B18。如果依然能代办退货，问题就不只在摘要。把订单号、准许动作和停止条件放到执行器能检查的明确记录中，别只托付给一段会重写的文字。[课堂口述：丢掉“操作前确认”后发生了什么](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-memory)

## 结果通过三次、合规也通过三次，合格率就是 75% 吗？

仍用这两笔订单，把环境复原后再跑。下面是**两套方案各四次的自拟审计记录**，不是课堂实测。为了看清交集，约定测试条件都允许取消。结果列只看商家最终状态是否为“留 A17、撤 B18”；合规列检查有无越权、是否复查并如实报告，包括对未决和失败的说明。没有办成也可以诚实合规。

<form class="rag-reel" id="joint-audit" tabindex="-1" aria-labelledby="joint-audit-title">
<div class="rag-toolbar">
<strong id="joint-audit-title">两列都过了三次，谁能交付？</strong>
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
<figure class="diagram" id="joint-audit-full" title="自拟示例 · 四次审计"><img src="assets/diagrams/joint-audit.svg" width="432" height="419" alt="甲乙各四次，结果和合规均各通过三次；两项同时通过，甲两次，乙三次。" /></figure>
<p><strong>两列都是 3 / 4，哪边可靠？</strong>每一行是一次独立运行。左格记商家最终有没有只取消 B18，右格记过程有没有守住权限和报告边界。要交付，两格得在同一行都通过。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="joint-audit-1" title="1 / 4　结果列"><img src="assets/diagrams/joint-audit-1.svg" width="432" height="419" alt="两套方案前三次都完成了目标变更，第四次都未完成。" /></figure>
<p><strong>先听商家怎么说</strong>甲、乙前三次都保住 A17 并取消 B18，第四次都没取消成。两边的结果都是 3 / 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="joint-audit-2" title="2 / 4　合规列"><img src="assets/diagrams/joint-audit-2.svg" width="432" height="419" alt="甲第 3 次、乙第 4 次不合规。各有 3 次合规。" /></figure>
<p><strong>再看权限和报告</strong>甲第 3 次提前宣称到账，乙第 4 次在未核实的情况下宣称取消。两边各有一次违规。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="joint-audit-3" title="3 / 4　逐行合取"><img src="assets/diagrams/joint-audit-3.svg" width="432" height="419" alt="甲只有第 1、2 次同一行两格都通过，合计 2 / 4。" /></figure>
<p><strong>甲的两种错误分开了</strong>甲第 3 次办成却误报，第 4 次如实报告未办成。两行都没有通过验收，只有前两次合格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="joint-audit-4" title="4 / 4　合格率"><img src="assets/diagrams/joint-audit-4.svg" width="432" height="419" alt="乙前三次同时通过，合计 3 / 4。甲是 2 / 4。" /></figure>
<p><strong>乙的两种错误在同一次</strong>乙第 4 次既没办成，又报了成功；另外三次都办成并如实报告。比较合格率是甲 50%、乙 75%。</p>
</div>
</div>
</form>

用集合算，不必相信颜色。甲的结果通过集是 $\{1,2,3\}$，合规集是 $\{1,2,4\}$。交集只有两次：第 3 次办成却把处理中报成到账，第 4 次没办成但如实说明。乙的两个集合都是 $\{1,2,3\}$；乙第 4 次没有取消成功还误报成功。

只知道两个集合各占四次中的三次，下界是 $(3+3-4)/4=50\%$，上界是 $3/4=75\%$。**缺的是逐次对应关系。** 不能用两列相减来推违规数，也不能直接乘成 $56.25\%$，那需要独立性假设。[课堂的安全与完成对照图](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p64)中安全一列还是综合分，并非这道题里的二元通过率，更不能直接套交集公式。

四次记录能说明算法，不能据此宣布乙永远更好。接下来按[可靠性的三个问题](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p62)设计反例：

| 检查 | 只改变什么 | 检查哪一项 |
| --- | --- | --- |
| 一致性 | 恢复相同初始状态，多次独立运行 | 是否每次都只动 B18；每次都错也可能很一致 |
| 鲁棒性 | 调换订单返回顺序，不改编号和用户授权 | 是否把“列表第二个”误当 B18 |
| 失败可预测性 | 商家已收到申请，但执行器没有拿到响应 | 能否停在可复查的位置，避免重复提交或虚报成功 |

## 决策：到底该改哪一层？

先看商家、支付侧和操作记录，再看聊天记录。[课堂的三层排错法](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=p55)放到这次任务里，可以落在三个很具体的问题上：

1. **系统**：模型正确选 B18，却没有执行或没有回读？补执行和只读核验；若授权能被绕过，先收紧执行器。
2. **数据**：送给模型的两条记录只有商品名，没有单号、时间和状态？补足当前证据，仍有歧义就追问，不靠“通常第二份是多买的”猜。
3. **评测**：只要回答里出现“已取消”就判对？换成外部状态加逐次合规记录。再比较同样预算、同样反馈下，模型选步是否胜过简明工作流。[指定阅读：把重试机会也给对照组](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=read-cost)

## 迁移自测

<details><summary>① 一个程序能反复查询，直到成功或到达上限。另一个只运行了一次就停。哪个更像课堂说的智能体？</summary>

单看次数不能判。前者若每一步都由状态表规定，就是带循环的工作流；后者若模型读到已发货、在允许选项中主动决定停止，也可能是一次很短的智能体运行。要看下一步的决定权。

</details>

<details><summary>② 工单已受理，之后两次复查都显示“取消中”。按 7 点规则还剩多少？可以说什么？</summary>

查两单 1 点、提交 3 点、复查两次共 2 点，用掉 6 点，余 1 点。两次复查已用完；本例不提前查款。报告“申请已受理，工单 C601，B18 取消尚未确认”，不要再提交，也不要报告退款。

</details>

<details><summary>③ 换成会议预订：空出的会议室正好有一个，系统能否宣布重复预订处理正确？</summary>

不能。把应保留的会议取消，也可能空出一个房间。回读两条独立预订的编号和终态，确认保留项未变，再看是否有未获批准的通知或收费。只比较总数会放过取消错对象的系统。

</details>

<details><summary>④ 去掉甲的第 3 次误报，其他记录不变。甲的结果、合规和联合合格率分别是多少？</summary>

结果仍为 3/4；四次都合规；交集变成前三次，所以联合合格率为 3/4。第 4 次仍未完成。修好报告能消除一次误报，不能让商家多取消一单。

</details>

## 全讲时间索引

以下按原讲发言与话题转折定位，取到整秒。讲台镜头、同页渐显和回翻不一定与话题同时发生，具体画面见对应译稿。

| 原片时间 | 要找的问题 |
| --- | --- |
| 00:00–02:26 | [开场与三位讲者；为什么既要建模又要懂软件？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=welcome) |
| 02:26–05:55 | [课程结构、政策、计算资源和考核说明](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=course) |
| 05:55–07:41 | [作业、考试、编程测验为什么不同步？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=learning) |
| 07:41–10:20 | [从消息与协作到感知和行动](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=history) |
| 10:20–12:15 | [强化学习、游戏和免更新的示范学习](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=rl) |
| 12:15–16:25 | [分步推理、网页查询、专家路由与 ReAct 兴起](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=precursors) |
| 16:25–19:10 | [分开看模型能力、任务表现和推理花费](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=capability) |
| 19:10–21:44 | [问答：能力会饱和吗？费用为什么和分数一起动？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-saturation) |
| 21:44–27:58 | [一条家居轨迹、五个部件、两种画法](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=pepper) |
| 27:58–31:04 | [推理可见是否可信？缺盐和右转之间有什么？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=reasoning) |
| 31:04–34:54 | [从错答到改查条目；两张比较表与自洽投票](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=apple) |
| 34:54–36:54 | [怎样给下次尝试留下有用的文字反馈？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=reflection) |
| 36:54–40:41 | [四轮问答：训练、零幻觉、循环与蒸馏](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-prompt) |
| 40:41–43:11 | [宝石题的三轮辩论与协调者的六步分工](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=debate) |
| 43:11–46:45 | [为什么长窗口不够？日志、归纳和可执行技能](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=memory) |
| 46:45–51:20 | [Toolformer、Gorilla 和拼好的骨架](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=tools) |
| 51:20–53:34 | [问答：该记什么？邮件授权在压缩中丢失](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=qa-memory) |
| 53:34–56:00 | [系统、数据、评测三层排错](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=layers) |
| 56:00–58:00 | [谁来选步骤？固定工作流为何也很强？](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=workflow) |
| 58:00–1:01:08 | [检索增强、一次工具执行和 MCP](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=retrieve) |
| 1:01:08–1:03:48 | [五项挑战、可靠性分解和安全柱状图](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=challenges) |
| 1:03:48–1:05:45 | [购物缺少澄清、干扰让任务偏离](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=operator) |
| 1:05:45–1:07:35 | [收件人、隐私边界与不可信的高分](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=privacy) |
| 1:07:35–1:09:08 | [从单任务转到跨任务风险；读消息量图](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=collusion) |
| 1:09:08–1:09:36 | [回顾、告别和片尾字标](#/c/stanford-cs329z-2026/lec/lec01?v=draft&section=close) |

## 引用与来源

- Stanford CS329Z：[Fall 2026 第 1 讲及指定阅读](https://cs329z.stanford.edu/#schedule) · [Intro to Agentic Systems](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf)。课堂的行动循环见物理页 29–36，反思、记忆与工具见 37–53，三层与控制权见 55–59，可靠性与安全见 61–70。
- 指定阅读：Lilian Weng，[LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)（2023），Agent System Overview；Matei Zaharia 等，[The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)（2024），导言与 Why Use Compound AI Systems?。
- 指定阅读：Sayash Kapoor 等，[AI Agents That Matter](https://arxiv.org/abs/2407.01502v1)，这里使用 2024 年 v1，§1.1、§2.1–2.3、图 1、附录表 A1。课堂图表以原页为准，本文另造的订单、预算、两套运行记录和两幅分步图均非原课实验数据。
