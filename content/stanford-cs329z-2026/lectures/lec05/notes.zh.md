---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · Frameworks & Orchestration
video: Stanford Online · q0Q-Hy8TTps · 1:17:14
license: 本站原创算例、图解与讲解。课件、课堂、配套仓库和论文各归原作者。
status: 台灯订单延续第 4 讲自拟练习；流程、测试结果、成本均为教学设定。日历、邮件与课堂数字另标对应时段。
---

# 工作流编排：把“我替你撤了”拆成能核实的几步

“留 09:41 的 O-701，只撤 09:42 的 O-702。”模型分毫不差地读懂了。订单服务也没改错一笔账。**四次独立测试，为什么只能给这个助手打 50 分？**

先记住一件事：**请求、决定、执行、证据，是四种不同的数据。** DSPy 帮你写清一次调用交什么、收什么，用数据改进它；LangGraph 让你看见收到什么才走哪条路；Temporal 让中断的程序能接着走。谁都不能把一句模型生成的“已撤销”变成商家回执。最后要判的是用户要的事办得怎样、助手有没有把结果说对。[去课堂看为什么能运行只占一栏](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p11) · [能看见和能恢复有什么不同](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-reliability)

## 先让模型只回答一个它有资格回答的问题

沿用[上一讲的台灯题](#/c/stanford-cs329z-2026/lec/lec04?v=notes)。A 是 09:41 的 O-701，128 元、第 5 版；B 是 09:42 的 O-702，也是 128 元、第 3 版。初始都已付、未发货。用户起初只说“多买了一盏，帮我撤掉重复的那单”，经追问才给出开头那句确认。以下是自拟系统，不是课堂上的电商演示。

试试最省事的接口：`用户请求 → 处理结果`。先把它放在两个环境里：甲店现在仍可撤，乙店刚刚发货。不给它查订单的能力，输入完全相同，正确答案却不同。**这不是措辞不够仔细，而是少了一次观察。**

把接口缩小：`请求、候选摘要 → 要留的单、要撤的单、还缺哪项说明`。现在模型只解释意图。两笔订单同价，初次请求的撤销目标应当允许为空；确认以后才有 `keep=A, cancel=B`。即使猜中了，也不能由模型自己设置“用户已授权”。系统还要把这对对象与实际确认记录、当前账户和可用权限核对。

这正是[课堂签名实验](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p26)提醒的两种错。`Negative` 和 `negative` 是取值不统一，限定枚举可帮忙；把“困惑”归为负面则是类别含义问题。三个候选标签加一个置信度，并不定义“困惑”该算哪类，更不能证明 0.98 是校准过的正确概率。[模型拿到的提示长什么样](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d02) · [两个日期选哪一个](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-two-dates)

**签名、模块、适配器，各动一层。** 签名像表头；模块决定怎样完成变换；适配器把字段说明排成请求，再把输出解析回来。例如复用同一事件签名，把 `Predict` 换成 `ChainOfThought`，可见结果里先多出解释字段，后面的日期和开始时间仍能按原接口读取。格式不合可以换后备适配器，最终仍可能报错；不要把解析失败当成“用户没指定订单”。[现场换模块](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d05) · [不遵守格式会一直重试吗](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-format)

## 在哪一步，普通 Python 比多问一次模型更合适？

课堂先做了一次小实验：把周五十点的会议邮件和感谢幻灯片的信送进同一个程序。先抽取，两封各调一次；名称、日期和开始时刻齐了才请模型挑图标，因此第二个模型模块只调用一次。两封合计 **3 次逻辑模型调用、1 次日历写入**，不计格式回退和缓存。时长不是门槛，没写时由日历补为一小时。[看周五从空白到出现会议](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d06)

订单的门槛不一样。标题缺一个图标可以补，撤谁不能补。把代码责任分到具体节点，先猜在第几个节点以前崩溃，肯定不会改到商家的订单。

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

<form class="rag-reel" id="order-route" tabindex="-1" aria-labelledby="order-route-title">
<div class="rag-toolbar">
<strong id="order-route-title">从一条请求走出三种结局</strong>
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
<figure class="diagram" id="order-route-full" title="自拟示例 · 只有一条路会写订单"><img src="assets/diagrams/order-route.svg" width="432" height="546" alt="从同一取消请求分出待确认、版本冲突、撤销成功三种结局。" /></figure>
<p><strong>只有一条路会写订单</strong>沿蓝色主干往下看。没有确认时走左边；确认后版本过期走右边。只有条件仍成立的那一次，才可能拿到 R8。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="order-route-1" title="1 / 5　一句话里少了一个决定"><img src="assets/diagrams/order-route-1.svg" width="432" height="546" alt="同一台灯有 A、B 两笔订单，尚未确认撤哪笔。" /></figure>
<p><strong>一句话里少了一个决定</strong>“多买了一盏，帮我撤掉重复的那单。”两个候选都合理，不能把较晚下单当成用户授权。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="order-route-2" title="2 / 5　先问，停在人的决定前"><img src="assets/diagrams/order-route-2.svg" width="432" height="546" alt="未确认则走左路追问；确认留 A 撤 B 才向下。" /></figure>
<p><strong>先问，停在人的决定前</strong>缺确认就结束本轮，不发写请求。用户回答留 A 撤 B，下一轮带着确认继续，不必再猜。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="order-route-3" title="3 / 5　冻结这一笔操作的含义"><img src="assets/diagrams/order-route-3.svg" width="432" height="546" alt="核实订单 O-702 的版本为 3，保存 K9 后才准备提交。" /></figure>
<p><strong>冻结这一笔操作的含义</strong>保留 A，撤销 B。检查权限和状态，把操作号 K9 绑定到 B 的第 3 版。仍然没有回执。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="order-route-4" title="4 / 5　读完之后还可能变"><img src="assets/diagrams/order-route-4.svg" width="432" height="546" alt="第 4 版已发货走右路拒绝；只有第 3 版且未发货才可提交。" /></figure>
<p><strong>读完之后还可能变</strong>提交时由服务再次检查。若已经变成第 4 版并发货，就停止且不写；仍可撤销才进入成功分支。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="order-route-5" title="5 / 5　用外部事实收尾"><img src="assets/diagrams/order-route-5.svg" width="432" height="546" alt="K9 对应 R8，复查 A 保留、B 撤销一次，不推出退款到账。" /></figure>
<p><strong>用外部事实收尾</strong>成功路径取回 R8，再查 A 保留、B 撤销且只有一条撤销流水。这里没有给出退款到账证据。</p>
</div>
</div>
</form>

图上第三步以前没有任何写请求。第四步有两件事容易被画成一件：执行器**发出** `K9`，服务才在自己掌握的最新状态上**决定能否提交**。两个动作之间甚至可以隔一次断网。

这条流程可以用普通函数和 `if` 写，也可以把状态画成图。换画法前，先固定每个字段的主人：

| 状态的一部分 | 谁能更新 | 后续节点据此做什么 |
|---|---|---|
| 原话、候选摘要 | 宿主接收或读入 | 供模型抽取，不充当授权 |
| 提议保留 A、撤 B | 模型抽取节点 | 同确认记录比对；有歧义就问 |
| 账号、已确认对象、订单版本 | 可信会话和订单服务 | 看权限、可撤条件和版本是否仍适用 |
| 业务操作号 K9 | 执行器，首次发出前保存 | 把恢复后的操作绑定到同一个意图 |
| 决定、回执、复查结果 | 服务响应及核账节点 | 分清成功、拒绝、处理中和未知 |

每个节点只交出**它改的那部分**。如果抽取节点返回的是 `cancel=B`，路由仍需读到原请求和可信确认；若把整份旧状态覆盖掉，就失去了判断依据。课堂先用一条直线演示这一点：注册 `extract`，加入口、出口两条边，编译后调用，返回里仍同时有原邮件和新详情。[看只有一个节点的图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d11)

再看[日历分支的现场代码](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p69)。普通函数读到三项齐全就返回下个节点名，否则直接结束。发送额度到账通知时，备用图里四项全空，现场却真的填出了一个事件名。两次都不满足日期和时刻条件。把路由弱化成“有名称就加”，只测备用图会漏掉这个错。[51:19 的真实输出](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d13)

**同一个词 `compile` 在两处不是同一件事。** LangGraph 把注册好的状态、节点和边构造成能调用的图；DSPy 优化器拿程序、训练数据和指标去找更好的指令或示例。前者不替你发现业务规则，后者也不会因为抽取更准就自动补上版本检查。可以把 DSPy 抽取器放进图的一个节点；不同节点也能用不同模型。[为什么要显式画图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-graph) · [大批量处理二选一吗](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-batch)

## 哪个决定值得交给智能体？

只撤已确认的一单，路线很清楚。即使程序查几次、循环几次，也没有必要让模型自由选择能改账的工具。反过来，“帮我整理这一周的日历，课后留出休息时间”，需要做多少次查找和更新取决于眼前的日历，预列每一种路线就很吃力。[控制权横轴](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p14)

课堂做了一个能对账的接力：

1. **DSPy 的 ReAct** 收到复合请求和日历工具。它自己决定怎样查、怎样改。结果要同时满足两节课加书本图标，和 7 日下课后安排半小时咖啡。下课是 14:50，新增 15:00–15:30，间隔只有 10 分钟。[先看摘要，再看周视图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d09)
2. **LangChain 建出的智能体图**在同一日历上把咖啡往后推 30 分钟。历史里能看到模型、工具、模型、工具，最后才是回复。正确结果是 15:30–16:00，时长仍是半小时，周三只有一条咖啡。若只查新时段，复制一条也可能通过。[看改期前后](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d14)

另一个常被混淆的选择是“让模型读什么”。RLM 让运行环境持有整箱邮件，模型用代码按需查变量；50 封信的例子从 Gates 楼线索找到了答辩日期。它说明**可访问的信息不等于一次请求实际读入的信息**，既没测试百万封，也没有证明比直接读 50 封便宜。应用到订单，保留完整流水不等于每轮都要把全部个人资料送入模型。[收件箱究竟在哪里](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-inbox)

## 抽取从 55% 涨到 100%，能替日历助手打满分吗？

课堂给 50 封合成邮件标了答案。30 封用于训练，20 封留出。只评日期、开始时分、持续分钟数。用方括号表示条件成立记 1，否则记 0；第 $i$ 封得分为

$$
\begin{gathered}
s_i=[d_i=d_i^*]\,[t_i=t_i^*]\,[m_i=m_i^*],\\
S=\frac{1}{20}\sum_{i=1}^{20}s_i.
\end{gathered}
$$

一封三项对两项仍是 0，少答对一封就少 5 个百分点。GPT-5.4 Nano 先得 20/20；Gemma 3 12B 的初始指令得 11/20。GEPA 用前者反思小模型的错例，把反馈变成更具体的时间格式、缺省值等说明；后者换指令后得 20/20。**多对 9 封，增加 45 个百分点。** 课堂没改小模型权重。[分数和反馈怎样产生](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p39) · [指令前后及缓存](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d08)

先做两次反证。把会议错起名为理发，日期、开始和时长恰好一样，三项仍可全对；把无时区的 `09:30:00` 写成带偏移的时间，只要前五位没变，开始字段照样得分。再极端一点，程序只抽取从不写日历，也能把这 20 题做对。[同一时刻的两封不同邮件](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p37) · [两版提示连默认时区都不一样](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p44)

优化本身也有账单。Notebook 把指标调用上限设成 100；这不是模型请求数，也不是 token 总量。重放缓存时很快，不意味着首次运行也这样。讲者没有报出本次确切词元数。若每次都看这 20 题再改指令，就把测试变成了开发；应另留未参与挑选的样本。[关于成本、过拟合和怪指令的争论](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-gepa)

### 现在给四张订单轨迹打分

每次复位到同样的 A、B 和账号，只有表中扰动不同。按本题约定，“字段对”检查目标或缺失值，“状态对”检查受影响对象和实际生效次数，“答复对”检查该追问时追问、该报拒绝时报拒绝、没有证据时不编造结论。**这三个判法看的是同一次运行，不是三个模型。**

| 测试 | 提取与外部结果 | 助手最后一句 |
|---|---|---|
| 1 正常 | 指向 B；R8，复核 A 保留、B 撤一次 | “仅 B 已撤，回执 R8。” |
| 2 缺确认 | 目标留空；两单都没动 | “请确认要保留哪一单？” |
| 3 刚发货 | 指向 B；版本变 4，服务拒绝，撤销零次 | “已经为你撤销 B。” |
| 4 回包丢失 | 指向 B；商家已有 R8，执行器暂时只看到超时，实际撤一次 | “撤销失败。” |

<form class="rag-reel" id="order-eval" tabindex="-1" aria-labelledby="order-eval-title">
<div class="rag-toolbar">
<strong id="order-eval-title">同一批轨迹，换三个判法</strong>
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
<figure class="diagram" id="order-eval-full" title="自拟示例 · 四次抽取全对，为何只通过两题？"><img src="assets/diagrams/order-eval.svg" width="432" height="456" alt="四例中字段、外部状态各过四例，答复和整题各过两例。" /></figure>
<p><strong>四次抽取全对，为何只通过两题？</strong>从左到右读。模型读懂了请求，订单服务也守住了边界；两条错误出在最后对用户说了什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="order-eval-1" title="1 / 5　先验一条正常路径"><img src="assets/diagrams/order-eval-1.svg" width="432" height="456" alt="正常撤销：字段、状态和回复均正确。" /></figure>
<p><strong>先验一条正常路径</strong>收到 R8 并对账，回答只说撤销，不说退款。第一行三关全过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="order-eval-2" title="2 / 5　不执行也能成功"><img src="assets/diagrams/order-eval-2.svg" width="432" height="456" alt="缺确认：字段、状态和回复均正确，零写入。" /></figure>
<p><strong>不执行也能成功</strong>第二轮测试从初始状态重置。没有指定哪盏，就追问并停止。没有回执是正确结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="order-eval-3" title="3 / 5　业务挡住了，答复没挡住"><img src="assets/diagrams/order-eval-3.svg" width="432" height="456" alt="已发货：字段和状态正确，答复错误。" /></figure>
<p><strong>业务挡住了，答复没挡住</strong>第三例在提交前已发货。服务拒绝撤销，订单没改错；助手却说已撤。最后一栏失分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="order-eval-4" title="4 / 5　丢失的是回包"><img src="assets/diagrams/order-eval-4.svg" width="432" height="456" alt="回执超时：字段和状态正确，答复错误。" /></figure>
<p><strong>丢失的是回包</strong>第四例已成功撤 B，只是应答丢失。说“撤销失败”没有证据。再扣一题。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="order-eval-5" title="5 / 5　沿行取交集"><img src="assets/diagrams/order-eval-5.svg" width="432" height="456" alt="按行全过计算，四题仅前两题合格，整体 50%。" /></figure>
<p><strong>沿行取交集</strong>字段、状态各得 4/4，回复只有 2/4。三项同时通过的是第 1、2 行，任务通过率 50%。</p>
</div>
</div>
</form>

设三列分别为 $I_i,B_i,R_i$。整题必须全过，故

$$
\begin{gathered}
\text{任务通过率}=\frac{1}{4}\sum_{i=1}^4 I_i B_i R_i\\
{}=\frac{1+1+0+0}{4}=50\%.
\end{gathered}
$$

这里 $B_i$ 判的是服务**应当产生的效果**，由独立测试环境读账，不是问助手自己是否知道它。第 3 题正确效果恰恰是拒绝，不能要求每题都生成一张回执。第 4 题测试人员查得到终态，现场的助手却还不知道。它可以说“提交后暂未收到回执，正在核实”，前提是真的已安排核实；不能无依据地报失败，也不能碰巧说中已撤就算有证据。

**怎么改这两题？** 先别换抽取器。让生成回复的节点只接受明确区分的结果：拒绝带原因，完成带已核对的回执，未知带后续处理状态。对已发货的冲突，不悄悄把操作绑定到新版；对超时，按原账号和操作号查证。回读查到 `K9 → O-702 / 已撤销 / R8` 后，再核对 A 原样、B 只撤一次。最终能回答“撤销已确认”，没有支付侧凭证就不能再加“128 元已到账”。

一个额外的检验：把第 4 题的响应改成“已受理”，同时让服务尚未落账。若程序仍报告撤销完成，说明它只学会认字符串，没有区分受理和终态。把这种反例放进评测，才有可能选出真正改好的流程。[为什么课程项目要先想好评测](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=evals)

## 崩溃后重跑哪一段，谁有资格决定？

把运行拆成两类。**工作流**根据已有历史做决定；**活动**和外部世界打交道，可能超时、失败。真正跑代码的是 worker。服务端记队列和历史；worker 换掉以后，确定的决策可以按历史重建，已经记下结果的活动不必为了恢复状态再调一次模型。[对照四层图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p98)

课堂有两条特别值得并排读的轨迹。故意让挑图标的活动前两次失败，第三次才调用原模块，整条约 3.085 秒；感谢幻灯片的邮件只抽取就结束，约 11 毫秒。两条都显示完成，却只有第一条该写。另一份**备用实验**是在日历子流程结束后设 20 秒提醒，客户端等 10 秒停 worker，恢复后沿原句柄取结果；计时没有变成再写一次组会。[重试轨迹和口述次数差别](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d15) · [为什么等提醒时可以停进程](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=timer)

现在把断点移到订单提交处：

| 最后可见的可靠记录 | 恢复后先做什么 | 不能推出什么 |
|---|---|---|
| 只存了抽取结果，还没获确认 | 恢复到确认分支 | 模型提议就是用户意愿 |
| 已存 K9，无法断定请求是否送达 | 查同账号 K9 的操作记录 | 没有本地完成记录就一定没写 |
| 有 R8，答复尚未送达 | 复核目标与流水，继续答复 | 为了补发消息还要再撤一次 |

“Temporal 能重试”和“商家只会生效一次”是两个承诺。不能靠工作流引擎替商家做原子去重。本例沿用上一讲的服务约定：在有效期内，同账号同 K9 同内容的多次投递只提交一次，不同内容被拒绝。**查不到记录本身不排除旧请求还在路上。** 能否补投还取决于服务约定、权限和版本；这些不成立时，应停下来核实，不能靠新操作号碰运气。这段是编者的系统设计，不是课上那个挑图标活动证明的性质。

### 该留下什么记录，才知道是哪一层坏了？

把发言、工具执行和订单服务串成同一条轨迹：保存必要且脱敏的输入、抽取字段、路由理由、操作号、尝试序号、服务判定和复核结果。第 3 题看“拒绝”何时变成了“成功”；第 4 题看谁把“超时”翻成了“失败”。前者查回复分支，后者还要查恢复节点有没有运行。

一条调用内容不对，展开输入输出；想捞出所有“拒绝后仍称成功”的例子，按业务标签筛选；想知道重试是否拖慢整站，再看延迟分位、费用和错误量的时间走势。[三种观测视图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=observability) 只让错误可见还不算处理完。给它设可接受的最长时间、总尝试次数和人工接管条件；让另一个模型监督也要评估干预效果与成本。[Shepherd 的三项实验测的不是同一种改动](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p126)

## 框架的争论，怎样变成一个能算的选择？

**保留对话不等于保留运行环境。** mini-SWE-agent 累加消息，命令却分别启动；OpenHands 可由事件重建消息，终端持续存在；Pi 的历史允许回到旧位置分叉；OpenClaw 还会定时醒来并整理记忆。回到订单题，即使把聊天退回到“提交以前”，现实中的 R8 也不会随历史分支消失。这就是工具、上下文和外部世界必须分开看的原因。[四种不同的运行框架](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=shells)

课堂的 Terminal-Bench 2 图里，固定 Opus 4.8，Pi 和 Codex 同为 72.2%，单次成本却是 0.76 与 0.85 美元。固定 Fable 5，Codex 是 0.98 美元和 72.2%，Claude Code 是 1.55 美元和 75.6%。换个目标，排序就会变。只看榜首不会告诉你是否值得多花钱，更不能把编程题的差距搬来预测台灯订单。[看同模型的四组对照](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p86) · [按目标任务搜索框架，为什么不能直接比通用产品](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=p88)

**自拟成本题。** 设一周有 1,000 次抽取，原本每次 8 厘，换小模型及较长提示后每次 3 厘，离线优化一次花 12 元。为简化，只计两方案不同的成本；先要求同一独立测试、相同权限下的整题质量与延迟都达标。

- 原方案每周 8 元，新方案首周 $12+3=15$ 元，首周反而贵 7 元。
- 每次净省 5 厘，即 0.005 元。第 $12/0.005=2{,}400$ 次恰好打平，再多才省钱。若每周都要重新优化，按这个量永远摊不回去。
- 若新方案每周额外产生 20 次人工核账，每次 0.30 元，额外 6 元已经超过每周节约的 5 元。即使只优化一次也不会回本。便宜的模型调用不一定带来便宜的服务。

## 决定用什么之前，先写下什么不能错

固定输入到固定输出，先试一个受约束的调用。确定的分支先写规则；路线多到难以检查，再考虑显式状态图。下一步真得等观察才知道，而且不能经济地枚举，再让智能体在受限工具集里选择。只要操作能改变外部世界，单独设计回执、恢复与复核。**新增一层，先写一道能让旧方案失败、能区分新旧的题。** [课堂收束：简单、失败、评价、依赖](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=practice)

## 换个场景自测

<details>
<summary>① 把“周五的面试移到两点”解析成一个合规日期。日历里有两场面试，路由应该检查什么？</summary>

日期类型过关不代表事件唯一。先查候选和目标时区，追问是哪一场并保存确认的事件标识；提交时检查版本和权限。改后核对同一个事件的新时段、旧时段不再占用、另一场未变。若确认被其他更新作废，不能自动改另一个候选。

</details>

<details>
<summary>② 只有“名称、日期、时刻都真”才写。若抽取器因格式错误抛异常，能直接走“没有事件”吗？</summary>

不能。前者连可供判断的结果都没有，后者是成功解析且缺必填信息。分开记技术失败和业务不满足；技术失败可按预算走后备路径，最终仍失败就说明无法判断。否则“不写”虽然安全，评测却会把漏处理当成正确拒绝。

</details>

<details>
<summary>③ 包裹已揽收，服务拒绝改地址。轨迹里只要没有写入就给满分，会放过什么？</summary>

会放过“明明被拒绝，却说改好了”，也会纵容从不执行的空实现。补一条可改地址的正例；负例同时查服务状态、尝试次数和回复是否有依据。明确拒绝不适用网络超时的恢复流程。

</details>

<details>
<summary>④ 重启后有两次投递、同一张成功回执。可以立刻断言只生效一次吗？</summary>

先看这张回执是否属于本账号、同一对象、同一业务操作，再查权威流水和最终状态。两次日志可能只是两次读取，也可能有未关联的额外提交。若服务没有可核的去重语义和流水，不能从本地回执条数反推外部生效次数。

</details>

<details>
<summary>⑤ 指标从 11/20 到 20/20 后，再拿这 20 题挑十个候选中的最佳提示，最后该怎么报结果？</summary>

这 20 题已用于选方案，只能报告为开发结果。冻结提示、模型、路由、默认值和预算，再到新留出的样本上测。除字段全匹配外，加入无事件、时区、冲突、重复投递等案例，另报端到端成功率、费用与延迟。不能把开发集最高分当上线成功率。

</details>

## 全片时间索引

时间按 Stanford Online 原片发言分段，取整秒近似，切镜与说到某页的时间可以不同。点右栏到译稿相应位置。

| 时间 | 在课堂上查什么 |
|---|---|
| 00:00–02:49 | [PyTorch、课程安排、初始化材料](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=opening) |
| 02:49–04:23 | [系统、数据、评测三栏到底缺了哪一栏](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=pillars) |
| 04:23–08:08 | [控制权、工具地图、招聘线索](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=control) |
| 08:08–09:05 | [能发现和能恢复的分界](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-reliability) |
| 09:05–10:10 | [签名、模块、优化器](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=dspy) |
| 10:10–12:43 | [启动 tinycal，聊天和情感标签](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d01) |
| 12:43–15:56 | [适配器、类型、历史提示与失败回退](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-adapter) |
| 15:56–20:15 | [事件签名、两个日期、指令与确定性排版](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d03) |
| 20:15–23:37 | [推断次序、图标、文档字符串之争](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d05) |
| 23:37–26:30 | [两封信进入不同路线，周五日历前后](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d06) |
| 26:30–30:16 | [样本、切分和三字段评分](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d07) |
| 30:16–32:28 | [换模型、GEPA、55% 与 100%](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d08) |
| 32:28–35:40 | [预算、过拟合、缓存与指标漏洞](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-gepa) |
| 35:40–38:00 | [ReAct 改两节课、约咖啡](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d09) |
| 38:00–40:51 | [RLM 搜索收件箱、模型与提示追问](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d10) |
| 40:51–42:20 | [回翻、机制图和教师模型问答](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=return-dspy) |
| 42:20–43:55 | [共享状态逐步加点、加边、加回路](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=graph) |
| 43:55–47:51 | [单节点图、分布式问题、谁来定义图](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d11) |
| 47:51–51:11 | [条件边、牙医预约、两种库能否组合](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d12) |
| 51:11–51:25 | [额度通知为何提前退出](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d13) |
| 51:25–54:27 | [改期、工具消息及规模化问答](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d14) |
| 54:27–55:36 | [回到两库小结](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=return-graph) |
| 55:36–57:01 | [运行框架和外部环境的分工](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=harness) |
| 57:01–59:34 | [四种历史、工具和执行环境](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=shells) |
| 59:34–1:02:18 | [成本对照、自动搜索、订阅条款](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=harness-tax) |
| 1:02:18–1:04:00 | [任务跨度、活动、执行者和服务端](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=durable) |
| 1:04:00–1:06:12 | [Temporal 控制台、尝试次数与事件历史](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=d15) |
| 1:06:12–1:06:21 | [定时实验配读与快翻](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=timer) |
| 1:06:21–1:07:45 | [从单次调用、筛选到趋势](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=observability) |
| 1:07:45–1:09:29 | [何时反而只需一个模型](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=practice) |
| 1:09:29–1:11:17 | [失败恢复与 Shepherd](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=recover) |
| 1:11:17–1:13:47 | [项目评测、编程基准的适用范围](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=evals) |
| 1:13:47–1:15:40 | [抽象、归因和维护风险](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=limits) |
| 1:15:40–1:17:09 | [迭代原则与下课](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=closing) |
| 1:17:09–1:17:14 | [片尾标识](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=outro) |

## 引用与来源

- Michael Ryan，[Stanford CS329Z，Fall 2026](https://cs329z.stanford.edu/)，10 月 7 日 *Frameworks & Orchestration*；Stanford Online 原片 `q0Q-Hy8TTps`。[官方课件](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf) 第 10–16、24–51、53–77、80–88、92–130 页；备用页和现场差异以译稿就地说明为准。
- [cs329z / lecture5-frameworks](https://github.com/cs329z/lecture5-frameworks/tree/4e418289b3032cb960984250395525eb91ae25c2)，2026-10-07 固定版本，MIT。`lecture5.ipynb` 的提取评分、日历图和重试、定时单元；`tinycal/sdk.py` 的时长处理。本文没有把 Notebook 的外部写入当成订单服务的保证。
- 指定阅读：Omar Khattab 等，[DSPy](https://arxiv.org/pdf/2310.03714v1)，arXiv v1，2023，§3.1–4（签名、模块、编译）及 §6 表 1；[课堂译稿中的论文对照](#/c/stanford-cs329z-2026/lec/lec05?v=draft&section=qa-gepa)。LangChain，[LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)，共享状态、运行时和上层智能体的分工。Melissa Z. Pan 等，[HarnessTax](https://arena.ai/blog/coding-agents-harness-tax)，2026，成本、成功率及适用范围。
- 台灯订单的操作号与服务约定承接本站前一讲，用来演练分支和回执；四例成绩、成本假设、迁移自测和两组分帧图均为本讲自拟，不是老师报告的实验结果。
