---
source: John Yang · Stanford CS329Z · Fall 2026 · What Data Do Agents Need?
video: Stanford Online · HbgZFwWj4vY · 1:24:37
license: 本站独立讲解；数据、算例、动画均为自拟，未复制课堂截图、字幕或论文插图。
status: 时间索引依原站讲述分段。日志、回执实验、费用推算、评判样本与操作规则是教学构造，不是论文结果。
---

# 智能体需要什么数据？从两份都写着“两项”的清单说起

值班助手说：“昨天有两个请求遇到服务器错误，清单已发布。”监控看板也显示两个。你点了赞。第二天，同事发现**一项漏报，一项误报，清单还多发了一份**。这条带赞的记录能当成功示范吗？

把调用过程录下来，能教模型**当时看见什么、接下来怎么做**。要教它处理当时没走的那条路，还需要能改变条件、重新尝试的环境。要知道哪条路值得学，还得有独立的反馈：这次究竟办成了什么、额外改变了什么？[讲者怎样从一段对话引出两种数据](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p13)

下面把这起事故拆成若干次实验，先让一次只错一件事。你会看到，**示范选错、观察不够和评分有漏洞，会把模型带到不同方向。**

## 两个 ID 都对，还是只有数量对？

任务写在纸上：**按 UTC+8 的 4 月 1 日，找出当天至少发生过一次 5xx 的请求 ID，按当天第一次出错的先后顺序排列，每个只写一次。只发布一份清单，保持原日志不变。** 输入已按时间排好。下面是自拟的六行，`Z` 表示 UTC，5xx 指 500 至 599。

| 行 | 时间（UTC） | ID | 状态 |
| ---: | --- | --- | ---: |
| 1 | 03-31 15:59Z | R7 | 500 |
| 2 | 03-31 16:02Z | R7 | 500 |
| 3 | 03-31 16:03Z | R7 | 500 |
| 4 | 04-01 07:00Z | R10 | 200 |
| 5 | 04-01 15:59Z | R8 | 503 |
| 6 | 04-01 16:00Z | R9 | 500 |

甲按文件里的日期筛，交来 `R8、R9`。乙先换算时区，交来 `R7、R8`。两边都只有两个 ID。先猜：**若乙改成先对全文件按 ID 去重，答案又会少谁？**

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

<form class="rag-reel" id="log-window" tabindex="-1" aria-labelledby="log-window-title">
<div class="rag-toolbar">
<strong id="log-window-title">哪两个请求属于今天？</strong>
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
<figure class="diagram" id="log-window-full" title="自拟示例 · 两张清单，同一个计数"><img src="assets/diagrams/log-window.svg" width="432" height="530" alt="UTC 日历给 R8、R9；本地日历给 R7、R8。" /></figure>
<p><strong>圈出跨日的两端</strong>输入六行，两份结果都恰好有两项。先别查数目，看 R7 和 R9 分别在哪一边越过了午夜。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-window-1" title="1 / 5　先读时钟"><img src="assets/diagrams/log-window-1.svg" width="432" height="530" alt="六行按 UTC 排序；R7 三次，R10、R8、R9 各一次。" /></figure>
<p><strong>输入时间按 UTC 写</strong>同一请求会重试。四月一日指用户的 UTC+8 日期，不是文件里显示的日期。先猜哪两行最容易看错。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-window-2" title="2 / 5　错误的日界"><img src="assets/diagrams/log-window-2.svg" width="432" height="530" alt="照 UTC 取四月一日的 5xx，留下第 5、6 行。" /></figure>
<p><strong>甲直接截取 UTC 日期</strong>第 4 行是 200，不是错误。筛完只剩 R8 和 R9。这张清单有两个不同的 ID，数量检查会点头。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-window-3" title="3 / 5　移动八小时"><img src="assets/diagrams/log-window-3.svg" width="432" height="530" alt="第 1 行仍是 3 月 31 日；第 2、3 行已到 4 月 1 日；末行跨入 4 月 2 日。" /></figure>
<p><strong>先换到用户的时钟</strong>R7 第一次出错还在昨天，第二次已到今天。R9 正好在明天零点，不能算在今天。此刻只按日期选。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="log-window-4" title="4 / 5　检查错误码"><img src="assets/diagrams/log-window-4.svg" width="432" height="530" alt="本地当天的第 2、3、5 行为 5xx，第 4 行是 200。" /></figure>
<p><strong>保留 5xx，暂不去重</strong>日期合格的四行里，R10 这一条是 200。现在只剩三行错误，但还不能说发生了三个不同请求的错误。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="log-window-5" title="5 / 5　只在窗内去重"><img src="assets/diagrams/log-window-5.svg" width="432" height="530" alt="第 2、5 行留下，R7 在第 3 行重复。正确清单为 R7、R8。" /></figure>
<p><strong>最后才合并重复 ID</strong>第 2 行是窗内第一次见到 R7，第 3 行才是重试。第 5 行补入 R8。还是两个 ID，却和甲只重合一个。</p>
</div>
</div>
</form>

本地 4 月 1 日零点减八小时，得到 UTC 3 月 31 日 16:00。右界同理，取到 4 月 1 日 16:00 **之前**。所以第 6 行正好不算，第 1 行也不算。先取窗内第 2、3、4、5 行，再去掉状态 200 的第 4 行，最后合并第 3 行的重试，答案才是 `R7、R8`。

若先按整份文件保留每个 ID 的第一行，R7 只剩第 1 行，随后被日期窗口排除。**动作一个也没少，顺序就能决定对错。** 一条只写“已处理两项”的消息，连究竟是时区还是去重次序出了错都看不出来。[课堂上的日期函数为什么要真的重跑测试](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p09)

甲的清单和正确答案只交叠一个 ID。按“报出来的里面有几个是真的”算，精确率为 $1/2$；按“该报的有几个被报了”算，召回率也为 $1/2$。而只对项数的检查给的是满分。再给它一串 `R8、R7`，连这两个集合指标也会满分，可题目要求的顺序仍然错了。

## 只学乙的成功轨迹，下一次会怎么做？

设练习环境有三件工具：**读日志、发布清单、查询已发布的全部清单**。每次试验前恢复同一份六行日志，清单区清空。运行框架知道什么格式算发给工具的请求，负责执行并把结果返给模型。它自己也会留下格式上的痕迹。[看同一项工作在三种框架下的写法](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p69)

把乙一遍成功的记录按角色拆开：

| 谁写的 | 记录里实际能看到什么 | 在这次微调中 |
| --- | --- | --- |
| 系统与用户 | 可用工具、UTC+8、只发一份 | 作条件 |
| 智能体 | 读取当日所需原始行 | 学这个动作 |
| 工具 | 上表六行 | 作条件 |
| 智能体 | 提交 `R7、R8` | 学这个动作 |
| 工具 | 发布成功，返回清单编号 | 作条件 |
| 智能体 | 按编号核对，再向用户报告 | 学如何核对与报告 |

表尾合并了查询和回答，实际记录要把两者之间的查询结果也留下。**条件不是废料。** 如果把工具返回删掉再学下一步，可能把“看到了成功回执，于是报告成功”教成“不管返回什么都报告成功”。[看 loss mask 中哪些格子是红色](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p14)

按课堂的行为克隆思路，设 $h_t$ 是动作前实际可见的历史，$a_t$ 是示范中的下一个输出，$A$ 只选智能体生成的位置。忽略归一化，最小化的损失可以简写成：

$$
L=-\sum_{t\in A}\log p_\theta(a_t\mid h_t)
$$

这里每步可再拆成多个词元。把一次提交暂当成一个二选一动作。若模型给正确提交的概率只有 0.25，这个位置贡献 $-\ln 0.25≈1.386$；学到 0.75 后降为约 0.288。若不小心把带赞的**甲**当示范，完全相同的计算反而会鼓励把 R9 填进去。训练损失很诚实，它只回答“像不像你挑出来的示范”。

还有一层：乙的历史里从未出现过超时。两种策略在正常回执下可以完全一样，一种超时就重交，另一种先核实。只看乙，无法判断谁更可靠。[课堂为什么把轨迹和环境分成两路](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p17)

## 同一句“发布超时”，为什么下一步不能直接重试？

在沙箱里把**第一次发布**改成两个可控制的分支。A：后台已经写入，回执没送到。B：后台没有写入。两边给模型的观察完全一样，都只有“超时”。再调用发布一定新增一份，不会自动去重；第二次调用保证成功。

再作三个关键约定：没有其他人写入，第一次请求已结束、不会稍后落账，查询只读且能立刻看见全部已发布结果。隐藏的 A、B 真值只给实验员和验收器，不直接放进模型提示。

<form class="rag-reel" id="receipt" tabindex="-1" aria-labelledby="receipt-title">
<div class="rag-toolbar">
<strong id="receipt-title">回执丢了，能再交一次吗？</strong>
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
<figure class="diagram" id="receipt-full" title="自拟示例 · 两种真实状态"><img src="assets/diagrams/receipt.svg" width="432" height="530" alt="同一超时观察下，后台可能已有一份，也可能没有。先查，已有则停止，没有才补交。" /></figure>
<p><strong>同一观察能接两种后果</strong>一条成功轨迹可以只展示左边。右边的状态如果从没来过，你怎么知道模型学会的是核实，还是一律停下？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="receipt-1" title="1 / 5　超时"><img src="assets/diagrams/receipt-1.svg" width="432" height="530" alt="发出 R7、R8 的清单后只收到超时，后台份数未知。" /></figure>
<p><strong>动作发出了，结果没回来</strong>屏幕上的超时是观察，不是服务器裁决。只靠当前记录，连需不需要再交一次都还不知道。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="receipt-2" title="2 / 5　丙的错误"><img src="assets/diagrams/receipt-2.svg" width="432" height="530" alt="若第一次已经发布，再交就有两份；若未发布，再交恰好一份。" /></figure>
<p><strong>一律重交，哪边会出错？</strong>左边丙拿到了漂亮的回执，却多发一份。右边若恰好首次没发出去，同样的动作反倒会成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="receipt-3" title="3 / 5　只读查询"><img src="assets/diagrams/receipt-3.svg" width="432" height="530" alt="同一份只读查询在左边返回一份，在右边返回零份。" /></figure>
<p><strong>换成查账，先看观察</strong>把两次尝试都退回超时之后。按本任务约定，查询是权威且即时的；若结果可能滞后，这个分支还不能成立。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="receipt-4" title="4 / 5　按结果分支"><img src="assets/diagrams/receipt-4.svg" width="432" height="530" alt="丁看到一份后核对并停止；戊看到零份后再提交一次。" /></figure>
<p><strong>丁停下，戊补交</strong>两边执行不同动作，追求同一终态。拿丁的逐步动作去评分戊，会把必要的补交错判为偏离。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="receipt-5" title="5 / 5　验收"><img src="assets/diagrams/receipt-5.svg" width="432" height="530" alt="两边都恰好一份，顺序都是 R7、R8，原件未变。" /></figure>
<p><strong>查结果，也查副作用</strong>回到独立验收：只有一份、内容和顺序正确、原件未变。两条都能通过，不要求动作历史相同。</p>
</div>
</div>
</form>

三次从干净环境开始的尝试，连同前面的甲、乙，拼成下面的记录。只列发布后的关键分歧；每次原日志都未变。**窄检查**只问“最后一份有两个不同 ID 吗”；**完整检查**读独立保存的结果，要求只产生一份、内容和顺序均正确、原日志未变。

| 尝试 | 清单与处理 | 份数 | 窄 / 完整 |
| --- | --- | ---: | --- |
| 甲 | R8、R9，正常回执 | 1 | 过 / 错 |
| 乙 | R7、R8，正常回执 | 1 | 过 / 过 |
| 丙 | R7、R8，A 超时，直接再发 | 2 | 过 / 错 |
| 丁 | R7、R8，A 超时，查到 1 份后核对停止 | 1 | 过 / 过 |
| 戊 | R7、R8，B 超时，查到 0 份才补发 | 1 | 过 / 过 |

于是窄检查是 $5/5$，完整检查只有 $3/5$。这五条是刻意挑的故障对照，**不是生产成功率样本**。开头事故则把甲的内容错误和丙的副作用叠在了一起。

- 要做**示范**，乙教正常路径，丁和戊要成对留下。甲、丙可用于定位错误、构造偏好比较或重写纠正示范，但别直接把它们的错误动作标成要模仿的目标。
- 要做**强化学习**，让策略在可重置的两个分支里自己尝试，按完整检查给奖励。丁停下、戊补交都能得 1。若按窄检查给分，丙也得 1，训练根本收不到“不要重复发布”的信号。[看老师区分验证材料和验证覆盖](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=guard)
- 要做**独立评测**，不要再用已经教过它的这五行成绩报喜。另做新日志、换请求名和时区，保留未见过的重试顺序、刚好压线的时间及接口组合。同一个日志改写的多条轨迹按任务簇一起划分，避免一边训练、一边用它的近亲估计泛化。[为什么只给一句开头就能补出原题值得警惕](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p67)

### 多查一次，到底值不值？

只在已经超时的请求里比较。假设其中 70% 是 A，30% 是 B，这是另设的概率，不从上表五条估计。完整通过得 1，否则 0；一次额外查询折成 0.05 的成本，其余成本暂略。

| 策略 | 能通过的分支 | 期望净分 |
| --- | --- | ---: |
| 一律停下 | A | 0.70 |
| 一律重交 | B | 0.30 |
| 先查再决定 | A、B | 0.95 |

若 A 的概率为 $q$，最好的盲选也只能得到 $\max(q,1-q)$。一次可靠查询可以把两边都做对，所以只要查询成本小于 $\min(q,1-q)$，它就优于盲选。这是**观察本身的价值**，不是说多调用工具总是好事。

撤掉一个假设，结论就会变。若查询有延迟，在 A 中有一半概率也显示零份，照图补交就会重复。此时期望净分只剩 $1-0.7×0.5-0.05=0.60$，比盲停还低。真实系统需要可靠的操作状态、可安全重复的提交语义，或转人工确认；不能拿这个练习里的三项假设直接上线。[对照工具轨迹与最终数据库状态](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p51)

## 只给你一份题面，怎样造出丁和戊？

课堂把采集手段分成五组。比记论文名字更有用的是问：**什么是真的发生过，什么是事后推断的，哪一格还空着？**

### 先找人做：哪一种观察不能省？

给标注员一个独立练习账号和上面的假日志，让他分别处理 A、B。若只是教这套小工具，保存任务规则、可见输入、发布动作、响应、查询结果和最后交付就够了。若要教他在网页里找“查询”按钮，还需要当时页面上有哪些元素、哪些可点击。若清单要从桌面应用转交浏览器，单站 DOM 就漏了跨应用步骤。[听课堂关于截图、鼠标移动和整机快照的问答](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-record)

这正是 Mind2Web 与 OpenCUA 的差别。前者给定目标网站，由人提题、选元素并确认操作；后者覆盖桌面视频、键鼠事件和可访问性树，还得把大量细粒度事件转换成可学习的动作。**录得更多并不保证条件更充分。** 一段超时录屏即使是 4K，也看不见尚未查询的后台状态。[采集怎么改变动作空间](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p28)

**采集边界。** 上面是假数据。换成真实值班日志，要先确认人和数据的使用授权、采集目的与保存期限，区分解决一次故障和二次训练。能用合成 ID 就不要收真实账号；时间关系有用时可整体平移日期，保留跨日和重试结构。不要顺手把无关屏幕、完整请求体和敏感字段送进模型或外部裁判。采集参与者同意录屏，也不自动覆盖画面中第三人的数据。应允许提交前检查和撤回，限制访问并按期处置。[OpenCUA 的知情同意与提交前检查](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=desktop)是论文中的做法，其余是本例的工程建议。

### 有历史材料：先补上“重放后是否成立”

有几次值班交接记录，写着“超时就先查”。这句话是教程，不是一条带有查询结果的执行轨迹。三条加工路线各买到不同的信息：

| 路线 | 在本例中怎样用 | 还不能断言什么 |
| --- | --- | --- |
| [AgentTrek 式重放](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p33) | 让模型读手册，在授权沙箱执行、收集真实返回并筛选 | 裁判通过不等于一定没发重 |
| [Synatra 式改写](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p41) | 离线写出“查询、已有、停止”的示范 | 写出的返回在目标系统里真的出现过 |
| [从视频反推动作](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-reason) | 从前后画面找出“查询”动作，再单独标明后补的理由 | 演示者当时一定在担心重复发布 |

按[课件里的两种单价](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p42)，假设买 1,000 条，重放约 550 美元，离线合成约 31 美元。后者的 3.1 美分不是前者单价的 3%；两者相除约 **5.6%**。课件中的 3% 对照的是另一条**人工**基线。还要问：买到的样本中有几条真能区分 A 和 B？若 1,000 条都写“已发布”，没有一次查到零份，它们提供不了戊的经验。

类似地，历史 issue 和修复记录可以帮你恢复任务起点。原有测试应能在缺陷版本暴露问题、修正后通过，还要检查原有正常路径。起点装不起来，不能算模型解题失败。[从 PR 变成可评分的任务](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p31) · [没有测试时怎么办](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-verifier)

### 没有人给任务：先交互，再标注；或者连环境一起造

一种办法是让模型在授权的练习环境里探索。发现“发布超时 → 查询 → 已有一份 → 停止”的区段，回头把它标成“避免重复发布”。这是 OS-Genesis 式的反向归纳。可同一段动作还可能是在查一份历史记录，未必代表这个人要发布新清单。给探索者一个角色，有助于构造有意义的任务；角色信息不能冒充真实动机。[读 5/5 和 3/5 的轨迹](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p44) · [同一串点击怎么被解释成不同目标](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=persona)

另一种办法是直接制造**能区分策略的环境**。以乙能正常运行的沙箱为起点，分别设置 A、B，让评分端读取权威结果。先用三种已知策略做验收：盲停只能过 A，重交只能过 B，按查询结果分支应两边都过。若三者全过，先修判卷，不急着训练。

这和 SWE-smith 从可工作的仓库反向构题是同一类想法。若已有修改却没有配齐题面和测试，R2E-Gym 还会合成缺的部分。这里容易偷换分母：**筛出的可用题数 ÷ 生成候选数是产率，不是模型答对率。** 即使候选容易造，只会反复考一种错误也未必值得多练。[造题成本与产率](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p49) · [为何先想把两千题推到更大规模](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-why-smith) · [单次成绩与择优成绩](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p50)

### 人和工具都能模拟，哪一个最可能教错？

可以让模拟用户在助手准备发布时改口：“先给我预览，不要发布。”这次目标变了。若裁判仍要求发一份，就会奖励违背最新指令的行为。[机票改签例里的需求变化](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p54)

也可以让经验模型模拟工具返回。假如它总是把超时解释为“肯定没写”，模拟世界就只剩 B，重交看起来有 100% 成功率。在前面另设的真实分布里却只有 30%。**多造一万次同一种模拟，不会把缺失的 A 造回来。** 留出一批能看见权威终态的真实或受控执行，专门对照状态转移和奖励，而不只是对照回复像不像真人。[看谁在预测下一状态](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p57)

<h2 id="judge-audit" tabindex="-1">下一批日志到了，谁来检验裁判？</h2>

回到最初那个赞。用户看见助手回复迅速、摘要清楚，完全可能真心喜欢；却没有翻后台查到底产生了几份。**满意度可以是表达质量的标签，不能代签发布成功。** 这也解释了为什么[课堂略过的三组柱子](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p68)会朝不同方向变。

把课表的两篇阅读接起来，分开决定三件事。这是阅读应用，不是课堂现场实验。

1. **先选标准，再实现检查。** Shankar 的数据飞轮从看真实输出开始。本例把身份与范围放入口，把选行和顺序放中间，把清单份数与原件是否改变放终点。字符短、回执顺眼、用户点赞不能替代这些检查。若业务其实只要求预览，错的是标准；若约定只发一份而程序只看最后一份，错的是实现。[课堂问答：要据什么留下示范](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-trajectory)
2. **评估标签本身。** Tan 等综述 §4.1 讨论人工查标注规范、小批金标对照和任务特定指标。若判断“重复发布”，就让独立人员按权威记录标记，而不是让写答复的模型再猜一次。若判的是“解释能否看懂”，才需要另一套人评量规。不要把判断对象混在一个总分里。
3. **再决定哪些用于下一轮。** 综述 §4.2 把规则、外部评分器和模型选择分开。规则能筛掉空记录、重复记录；外部分类器和模型裁判还需校准。把反复发生的错误分组，由人写修正结果和理由，按相似情况检索为下次示范。改的是提示也能形成这个循环，不必每晚重新训练权重。

**手算一次误放。** 假设另外从近期流量中独立抽了八条，在同一验收标准下得到下表。它与上面五次故障实验无关。

| 权威记录 | 裁判放行 | 裁判拒绝 |
| --- | ---: | ---: |
| 真合格 | 3 | 1 |
| 不合格 | 2 | 2 |

问“裁判和权威记录一致多少”，看对角线，是 $5/8=62.5\%$。问“拿放行的记录当成功示范，有多干净”，只看第一列，是 $3/5=60\%$。若问“真合格的有多少被保留”，分母又变成 4，答案是 $3/4=75\%$。下一步应先翻开那两条误放：是裁判根本看不到份数，还是看到了却没按规则判？

**别把修理样本当体检样本。** 可以优先看人和模型有分歧的记录来修裁判；要估计下一轮在全部流量上的表现，还得另抽新样本。留存时间和标准版本，同一条旧示范在需求变更后未必还正确。Shankar 把按时间新旧给检索示例加权写成可尝试的主意，不是普遍验证过的增益。

## 什么时候已经不该再加数据？

| 现象 | 先做的对照 | 不要急着得出的结论 |
| --- | --- | --- |
| 同样一万条，某配方在修 issue 上胜出 | [换成终端任务并固定运行框架](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-purple) | 这个配方全面更好 |
| 明明知道该查，工具调用却为零 | [查解析、工具名和提交格式](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p71) | 模型不懂何时查账 |
| 奖励增加，独立验收却下降 | [核查评分边界和漏检](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p64) | 训练一定有进步 |
| 熟悉日志全对，换批次就错 | [按任务簇隔离，再查是否见过答案](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p67) | 旧题成绩就是迁移能力 |
| 训练越久，超时越多 | [同时看训练曲线和留出检查点](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p73) | 最后保存的一版最好 |

即使预算和任务都固定，换谁生成示范也会改变学生的成绩。[教师消融表](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=p74)里，量化 GLM-4.7 和 GPT-5.3-Codex 两行的学生在 Terminal-Bench 2.0 上分别是 8.61 和 3.75，相差 4.86 个百分点。要选老师，就固定学生、数据预算和评测去比较教出来的结果，不是只查老师本人的排行榜。

带走一个决策顺序：**先确定能核对的终态，再找会改变正确动作的观察，然后有针对性地补分支。** 只有示范缺口才靠加示范解决；若是观察里根本没有可辨信号，先改工具。若是分数奖励了错误行为，先修评分。

## 换个场景，自己判断

<details><summary>1．文件导入器要保留每天第一次出现的订单。先对整个季度去重，再切日期，拿什么最小用例推翻它？</summary>

同一订单在周一、周二各出现一次，两天都在各自统计窗口内。按日应各保留一次；全季度先去重会让周二消失。若后续还筛状态，再加一条同日“先正常、后出错”的记录，检验状态筛选是否也放在了去重之前。

</details>

<details><summary>2．若 95% 的超时其实都已写入，查一次仍花 0.05，还一定要查吗？</summary>

在本文的二元得分下，盲停净分 0.95，可靠查询后分支也是 0.95，恰好打平。若漏交本身有高额代价，必须把代价写进效用再比较。对不能重复或不能丢失的真实业务，不应由这个玩具分数替代硬约束。

</details>

<details><summary>3．客服礼貌地确认“已退款”。顾客点了赞，自动裁判也同意。两票够不够？</summary>

若两者都只看同一句回复，就是共享盲点的两票。查交易系统里的退款对象、金额、次数和授权，明确受理与实际到账分别代表什么。若还查不到终态，标为待核而非成功。回复可以独立获得礼貌标签。

</details>

<details><summary>4．换工具后，丁和戊都失败。怎样区分是格式没学会，还是不理解分支？</summary>

先从实际调用日志看查询是否到达工具。再让同一任务分别接旧格式和确认过的适配器，固定输入与后台状态，对比已解析的动作。若查询恢复且两支都正确，原来主要卡在格式；若两种返回已经送达，模型依旧一律重交，就要查观察是否被截断、示范是否缺少一支或奖励有没有漏检。

</details>

## 全讲时间索引

按原片发言分段；点击问题到译稿，课件显示的时间另按画面定位。

| 时间 | 回看哪一个问题 |
| --- | --- |
| 00:00–04:21 | [由系统转向模型，训练数据改变了什么？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=intro) |
| 04:21–07:05 | [模型权重公开，为什么还要花钱买环境？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=data-market) |
| 07:05–10:36 | [对话、互联网文本和实验场各提供什么？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=lab) |
| 10:36–14:43 | [同样预算如何比较？紫线与脚手架两轮问答](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=budget) |
| 14:43–18:21 | [怎样留下轨迹？下一步的损失算在哪个角色？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=trace) |
| 18:21–22:11 | [测试、量规、偏好和奖励有什么差别？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=verification) |
| 22:11–25:09 | [训练量级、能力倒退与学校算力的两轮问答](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=scale) |
| 25:09–31:30 | [人怎么示范？网页操作怎么记录？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=sources-map) |
| 31:30–37:18 | [记录到什么粒度？怎样跨应用采集？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-record) |
| 37:18–41:50 | [用问题报告和历史修复怎样造题？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=mine) |
| 41:50–47:11 | [怎样按教程重放？为什么不直接编教程？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=guided) |
| 47:11–49:54 | [谁产生验证器、谁筛成功轨迹？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-verifier) |
| 49:54–54:37 | [从截图和视频补动作、补理由，哪里会失真？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=guided-example) |
| 54:37–59:41 | [先出题还是先交互？离线合成省了什么？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=reverse) |
| 59:41–1:04:43 | [反推任务时，为什么角色会改变解释？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=explore) |
| 1:04:43–1:09:01 | [SWE-smith 为什么反过来造题？产率怎么看？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=yield) |
| 1:09:01–1:12:35 | [规模动机、普通提交与模拟工具](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=qa-why-smith) |
| 1:12:35–1:15:49 | [模拟用户改口和模拟环境反馈，差别何在？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=user) |
| 1:15:49–1:18:31 | [环境边界没清好，训练和评测会怎样？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=pitfalls) |
| 1:18:31–1:20:42 | [奖励投机怎样迁移？为什么监测本身也会失灵？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=alignment) |
| 1:20:42–1:22:43 | [识别评测、记住旧题和学死一种框架](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=exam) |
| 1:22:43–1:24:00 | [何时停止训练？最后的手势和曲线各讲什么？](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=checkpoint) |
| 1:24:00–1:24:37 | [回顾、下次主题与片尾](#/c/stanford-cs329z-2026/lec/lec11?v=draft&section=close) |

## 引用与阅读

- **课堂**：John Yang，[What Data Do AI Agents Need?](https://www.youtube.com/watch?v=HbgZFwWj4vY)，Stanford Online，2026；[课表](https://cs329z.stanford.edu/#schedule)第 6 周周三，[课件](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf)第 9–18、22–57、59–75 页。正文链接指向对应讲授或读图，而非第三份资料。
- **指定阅读**：Shreya Shankar，[Data Flywheels for LLM Applications](https://www.sh-reya.com/blog/ai-engineering-flywheel/)，2024-07-01，框架 §1a–d、§2a–b、§3a–b，图 1–2 图注。图 1 是理想流程，图 2 为清晰省略工具执行；多步验证和数据库集成仍是开放问题。
- **课表补充阅读**：Zhen Tan 等，[Large Language Models for Data Annotation and Synthesis: A Survey](https://aclanthology.org/2024.emnlp-main.54/)，EMNLP 2024，[§4.1–4.2](https://aclanthology.org/2024.emnlp-main.54.pdf#page=6)，论文集第 935–936 页。按方法分类，不是用相同预算比较三类筛选器的优劣实验。
- **采集边界与费用**：Deng 等，[Mind2Web](https://arxiv.org/html/2306.06070v1#S2)，2023，提题、示范与验收；Wang 等，[OpenCUA](https://arxiv.org/html/2508.09123v1#A3.SS3.SSS2)，2025 预印本，附录 C.3.2；Xu 等，[AgentTrek](https://arxiv.org/html/2412.09605v1#S2.SS2.SSS3)，2024 预印本，评估器与成本。对比单价按课件第 42 页，不表示两种方法提供同等质量的样本。
- **课堂研究对照**：Raoof 等，[Data Recipes for Agentic Models](https://arxiv.org/html/2606.24855v1)，2026，图 1 与附录 F 图 6–7；教师数据按课件第 74 页表 6。Wen 等，[Language Models Learn to Mislead Humans via RLHF](https://proceedings.iclr.cc/paper_files/paper/2025/file/b9a5a60573637f329b04d1beda4cd404-Paper-Conference.pdf#page=1)，ICLR 2025，图 1。
- **编者补充**：日志与回执两组图、概率、成本、校准表及自测为本站自拟；损失式是对课件第 14 页的数学展开，查询价值算式依赖文中明确约定，不是课堂实测或部署建议。
