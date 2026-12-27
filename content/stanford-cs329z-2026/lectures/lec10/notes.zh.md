---
source: Alex Shaw、Ryan Marten · Stanford CS329Z · Fall 2026 · Guest Lecture: Terminal-Bench · 10 月 26 日
video: Stanford Online · 7GW-9ug2nvw · 1:13:23
license: 本站独立整理。日志、判卷样本、成本与两组图为自拟示例，不是 Terminal-Bench 发布的题目或实测结果。
status: 文中回看链接定位相应问题、画面或问答。时间按原讲发言切段，与完整课件出现的时刻可能相差数秒。
---

# 两次都通过一半，修验证器是不是白费了？

同一批报告，旧程序判过一半，新程序也判过一半。负责人准备撤销这次修改：“折腾半天，分数一点没涨。” **先别看报告内容。你最想向他要哪两列数据？**

要每份报告的**旧判定、新判定**，按试次编号排在一起。两次通过率相同，可能是从头到尾没有变化，也可能是放走了一份真错的，同时冤枉了一份真对的。要知道改判是否有理，再加一列独立于程序的人工判断。

这正是 Terminal-Bench 把一项电脑工作做成可复跑任务的意义。看环境里留下了什么，不拿智能体的自我报告当验收单。Harbor 让你有机会在同样条件下重做、保存证据，甚至不重做就重新判。它不会替你决定什么才算做对。[看真实课件：状态已完成，奖励却为零](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p62)

## 先下注：六条日志，该交几行？

**自拟的离线工单。** 你轮到早班，想知道每起故障第一次出现的时刻和总共报了几次。夜班留下的日志按**收集顺序**写入，时刻来自各次事件。所有时刻都在同一天、同一时区。

| 读入位置 | 事件号 | 时刻 |
| ---: | :---: | :---: |
| 1 | B | 09:05 |
| 2 | A | 09:01 |
| 3 | B | 09:02 |
| 4 | B | 09:02 |
| 5 | A | 09:04 |
| 6 | C | 09:03 |

要求：读取 `events.csv`，交付 `report.csv`。表头依次为 `id,first,count`。每个事件号恰好一行，写出该号最早的 `HH:MM` 和它在输入中的行数。内容完全相同的原始行也分别计数。**报告的行序不限，不改变原始文件。**

假设智能体用一张表，遇到新号就把当时那一行的时间记下来；以后再见到该号只加次数。最后按事件号排序，写出三行。它还做了自检：有三个号，次数相加也正好是六。你敢照着报告给故障排先后吗？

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

<form class="rag-reel" id="report-round" tabindex="-1" aria-labelledby="report-round-title">
<div class="rag-toolbar">
<strong id="report-round-title">六行日志，为什么交付三行仍会错？</strong>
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
<figure class="diagram" id="report-round-full" title="自拟示例 · 一份准时写完的错报告"><img src="assets/diagrams/report-round.svg" width="432" height="484" alt="原始日志右上角的 B 先来，时间却更晚。报告误把 09:05 当成最早时间；旧检查只看事件号，独立核对才发现应为 09:02。" /></figure>
<p><strong>只看事件号，错报告也能过</strong>先猜报告会在哪一列出错，再看验收能不能找出来。每行前面的小号是读入位置，不是时间次序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="report-round-1" title="1 / 5　读输入"><img src="assets/diagrams/report-round-1.svg" width="432" height="484" alt="第 1、3、4 行属于 B。第 1 行时间是 09:05，后两行是 09:02。" /></figure>
<p><strong>先找出所有 B</strong>同一时刻的两条 B 也各算一次。要合并的是报告的行，不是删除原始观测。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="report-round-2" title="2 / 5　看提交"><img src="assets/diagrams/report-round-2.svg" width="432" height="484" alt="生成的 A、B、C 三行分别记 09:01、09:05、09:03；行数分别为 2、3、1。" /></figure>
<p><strong>先读到，不一定最早</strong>先写下每组第一次遇见的时间，只继续累加行数。这样会得到一个位置和格式都正确的文件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="report-round-3" title="3 / 5　旧判卷"><img src="assets/diagrams/report-round-3.svg" width="432" height="484" alt="文件的事件号顺序正好是 A、B、C，旧判卷给 1。" /></figure>
<p><strong>只验事件号，判为通过</strong>旧检查只问三行的事件号是否依次为 A、B、C。它根本没读那列时间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="report-round-4" title="4 / 5　独立核对"><img src="assets/diagrams/report-round-4.svg" width="432" height="484" alt="比较三条 B 的时间，09:05、09:02、09:02 中最早的是 09:02，共 3 行。" /></figure>
<p><strong>从原始输入重算</strong>别从交付物反推标准答案。回到冻结的输入，独立取最小值、数每条记录。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="report-round-5" title="5 / 5　新判卷"><img src="assets/diagrams/report-round-5.svg" width="432" height="484" alt="验收期望 B 为 09:02，交付却是 09:05。新判卷拒绝，计 0。" /></figure>
<p><strong>定位到 B 的时刻</strong>09:05 比 09:02 晚 3 分钟。原试次交卷完毕，工作却没有做对。</p>
</div>
</div>
</form>

对 B 要分两条线算。时刻按最小值更新，次数按每行加一。看完第 1、3、4 行，状态依次是 `(09:05, 1)`、`(09:02, 2)`、`(09:02, 3)`。更新时**不能因为最小值没变就漏加次数**。把第二个 09:02 删掉，便把“按事件号压成一行”误解成“把原始记录变成集合”。

| 事件号 | 最早时刻 | 原始行数 |
| --- | --- | ---: |
| A | 09:01 | 2 |
| B | 09:02 | 3 |
| C | 09:03 | 1 |

凭 `3 行、6 次` 检查不出 B 的最早时间写错。后果也不只是相差三分钟。B 会从 C 之前跑到 C 之后。课堂上 CAD 题也面对同样的问题：一件形状不对的零件也可能正好体积相等。[看九项几何检查为什么分开](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p38)

## 从这张工单，到一次可以追查的试验

房价预测有一行输入和一个目标数值。这里交给模型的文字只是起点。文件存在吗？它读到的究竟是哪一版？改的是提交目录还是临时副本？必须给它一个能实际改变的世界，然后再看结果。[从房价到诊所前台](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=desk) · [单轮回答为什么不能替代环境验收](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p41)

### 先选要测的难处，再布置房间

如果你只准备按时间排好、每号只出现一次的样本，刚才那个程序将表现得无可挑剔。这份日志特意把能分开几种假设的行放在一起：

- **第 1 和第 3 行**区分“首次读到”和“时间最早”。若关心的是收集系统第一次看见的顺序，反而应该换题面，而不是武断地说第一种做法不对。
- **第 3 和第 4 行**区分“按行计数”和“按不同时间计数”。把题目只写成“去重”就要求 3，等于把业务约定藏进测试。
- **只有一次的 C** 检查是否漏掉单次事件。即使最早时间都算对，只报多次出现的故障也不合格。

这里的任务是给这一份日志出**报告**，不是交一套适用于未来任意日志的**程序**。一次输出完全正确，也不证明它会处理新输入。若要测通用性，应另出要求可复用程序的题，提前说清输入边界，再用未展示的多组新文件测。不能事后把“必须交程序”偷偷写进旧验证器。[看叶轮题真正要保留的可编辑性](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p46)

### 把六行放进环境，不把答案塞进提示

每次给一份新的离线工作区，放同一版本的输入、可用的文件处理工具和空的交付位置。另留一份冻结的原始输入供验收。不要沿用上次已经产出的 `report.csv`。复用现成报告的人，即便一个动作也没做，也可能被打满分。

再问一个更难的问题：要不要放一份上周的日志？若测的是**按已知路径正确聚合**，加同名干扰物只会增添解释成本。如果测的是**从交接目录认出当天的输入**，就给真实可辨的日期、让挑选文件成为任务的一部分。两种测法都合理，不能混着报。[看海报题为什么从 7 件素材改为 14 件](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p48) · [讲台追问：怎样才算像真实工作？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-realism)

### 谁负责读文件，谁负责留证据？

智能体运行框架把模型的决定变成行动，再把读写结果交还给它。评测框架准备独立实例、启动一次尝试，在约定的结束点收集产物，然后交给验证器。**一题跑四遍仍是一题、四个试次。** [看两种 harness 分工](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p42) · [试次之间由谁隔离？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-isolation)

这次我会要求每条记录都能回答四个问题：拿到哪份输入、哪个系统在什么限额下做、到底交出了什么、按哪一版规则判的。轨迹告诉我它读了哪些行，产物告诉我它写了什么，验证器的分项记录告诉我为什么给这个分。三者不能互相替代。没有任何报告而只有一句“已写入”，就还没有合格的交付。

## 验证器能不能少写几条？拿四份卷子来试

**旧判法**：能读到格式正确的报告，且事件号按行正好是 `A B C` 就接收。它既把行序管得过严，又忽略了两列最有价值的数。下面四份都能解析、都没改输入。这是一组专门审验证器的样本，不用它估计真实用户的通过率。

| 卷 | 与正确报告的差别 | 人工标签的理由 |
| --- | --- | --- |
| 甲 | 无，行序 A B C | 三项都对 |
| 乙 | 只换成 C B A | 不限顺序 |
| 丙 | 仍为 A B C，B 写 09:05 | 比最早时刻晚 3 分钟 |
| 丁 | 只有 A B 两行 | 少了 C |

**新判法**：先从冻结输入独立算标准，再读报告。检查所需文件、表头和列值是否合规，拒绝重复事件号、缺号和多号；然后忽略行序，按事件号逐项核对最早时刻与次数。最后检查原始文件仍在，内容与初始版本相同。

<form class="rag-reel" id="grade-swap" tabindex="-1" aria-labelledby="grade-swap-title">
<div class="rag-toolbar">
<strong id="grade-swap-title">重判四份旧报告，为什么通过率没动？</strong>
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
<figure class="diagram" id="grade-swap-full" title="自拟示例 · 两次对照"><img src="assets/diagrams/grade-swap.svg" width="432" height="484" alt="甲、乙合格，丙、丁不合格。旧判卷放行甲、丙；新判卷放行甲、乙。" /></figure>
<p><strong>同是二分之一，放行的却不是同两份</strong>比较每行的两次判定。只盯总分，能看见有人被错拒，也有人被错放吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grade-swap-1" title="1 / 5　定标准"><img src="assets/diagrams/grade-swap-1.svg" width="432" height="484" alt="四份报告中，甲正确，乙仅逆序，丙时刻错误，丁缺少 C；按题意只有甲、乙合格。" /></figure>
<p><strong>先不看任何机器分数</strong>先按题意和原始数据人工标注。顺序不限，所以乙是确定的正例。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grade-swap-2" title="2 / 5　读旧分"><img src="assets/diagrams/grade-swap-2.svg" width="432" height="484" alt="旧判卷只查顺序，接受甲、丙，拒绝乙、丁。" /></figure>
<p><strong>旧判卷接受甲和丙</strong>甲和丙的事件号都正好是 A、B、C。乙顺序反，丁少一项。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grade-swap-3" title="3 / 5　找错判"><img src="assets/diagrams/grade-swap-3.svg" width="432" height="484" alt="乙合格被拒，是 FN；丙不合格却被放行，是 FP。" /></figure>
<p><strong>两处错误，方向相反</strong>按报告是否合格来定真值。拒绝合格品是错拒；接收不合格品是误放。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grade-swap-4" title="4 / 5　同卷重判"><img src="assets/diagrams/grade-swap-4.svg" width="432" height="484" alt="新判卷逐项检查，不要求顺序。接受甲、乙，拒绝丙、丁。" /></figure>
<p><strong>保留四份报告，只改判法</strong>不让智能体再生成一遍。原来被顺序卡住的乙通过，时间错了的丙被拦下。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="grade-swap-5" title="5 / 5　读总分"><img src="assets/diagrams/grade-swap-5.svg" width="432" height="484" alt="两次均放行 2/4，判对数却从 2/4 变成 4/4。" /></figure>
<p><strong>少放一份，多放一份</strong>乙加一分，丙减一分，总分不变。这四例上判得更准，不等于证明所有报告都能判对。</p>
</div>
</div>
</form>

### 通过率为什么会把修复藏起来？

把“应当通过”当真实的正类，把“验证器给通过”当预测的正类。先按真实情况分行，再读程序判定。下面是**旧判卷**的四格，格子里写卷名而不是百分比。

| 人工真值 | 程序接收 | 程序拒绝 |
| --- | --- | --- |
| 合格 | 甲：真阳性 TP | 乙：假阴性 FN |
| 不合格 | 丙：假阳性 FP | 丁：真阴性 TN |

旧判卷共接受甲、丙，新判卷接受甲、乙。若把一次通过记为 1，拒绝记为 0，乙贡献 `+1`，丙贡献 `−1`，差额恰好抵消。**变的是被放行的人，没变的是名额。**

| 要回答的问题 | 旧判卷 | 新判卷 |
| --- | ---: | ---: |
| 全部报告里收了多少？ | 2/4 | 2/4 |
| 收下来的有多少真的合格？ | 1/2 | 2/2 |
| 真正合格的有多少被收下？ | 1/2 | 2/2 |
| 收或拒，一共判对多少？ | 2/4 | 4/4 |

第二行的分母是**被接收的卷**，第三行的分母是**合格的卷**。碰巧都是 2，不能当作同一个指标。举例：如果一律放行，合格的全收到了，收下来的却仍只有一半合格。[课件里 FP 与 FN 的辨读](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p49) · [从批改程序到再评一次判卷人](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=classify)

### 再挑一道新判卷也可能错的题

把正确报告末尾再加一行和原来完全相同的 B。某个实现先把整份文件读成“事件号 → 值”的字典，再比较字典。两份同号同值的记录被合并后，它竟然判对了。**信息一旦被覆盖，后面再精确的比较也补不回来。** 这就是为什么新判法把唯一性检查放在构造映射之前，不能只在最后比两个字典。

换一个更深的边界。题面要求“不改变原始文件”。若验收只有开头与结束两个快照，能证明的是**结束时内容未变**，不是**从来没有写过**。如果业务要求全程只读，必须事先配置只读输入，或另取完整且可信的过程记录。两种承诺不能凭同一张终态截图签字。[看工作环境与判卷环境的边界](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p51)

用集合说，令 $S$ 为题面允许的终态，$V$ 为验证器放行的终态。旧规则下乙属于 $S$ 却不在 $V$，丙在 $V$ 却不属于 $S$。真正的目标是两个方向都吻合。四例全对只能说这四个点对上了。一个参考解通过，更只能说明找到了一条路。[为什么 oracle 不是偷看答案的模型？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-oracle) · [看一条真实的参考求解路径要检验什么](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=d02)

## 先改题，还是先换模型？

假如某天失败激增，先找第一处分歧。智能体启动之前输入就缺了，是环境故障；拿到六行但只保留五行，是处理问题；交出的三行都正确却被判错，先找验证器。把三类都当成“模型不行”，换再强的模型也未必有效。[从包版本错误找出意外的难点](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-inspect)

一份能在原环境里实际读写的参考解有助于分开这几种故障。可以先按事件号和时刻排序，再逐组取首行、计数；验收端独立扫一遍做最小值与计数，避免两边共享同一段错误逻辑。再让空操作、逆序的正确报告、近似错误的报告分别试一遍：应拒、应收、应拒。**同一个测试既要能拒绝，也要能承认别的正确做法。**

### 哪些钱可以不花？

先问改动有没有可能改变智能体看见的世界；如果没有，再问分数函数变了没有。最后问原来的证据还在不在。[看原讲的版本表](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p61) · [模型相隔一周发布还能比吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-calendar)

| 改动 | 处理 | 理由 |
| --- | --- | --- |
| 原来数全部记录，现在改数不同时间 | 重跑 | B 的正确次数从 3 变成 2，选手接到的工作变了 |
| 题面一直不限行序，验证器却误查顺序 | 重判 | 同一份报告足以回答新旧判卷的问题 |
| 只修独立参考解的稳定性 | 复用参评试次 | 旧试次既没调用它，也没拿它的结果判分；参考解本身应重验 |
| 只留总分，报告丢失 | 无法重判旧卷 | 重跑只能得到新试次，不能宣称还原同一次行为 |

**自拟费用。** 设同一任务留了 40 份完整报告，每次智能体工作 9 分钟，验收 30 秒，先不算排队和准备开销。按占用一个执行位的累计时间计：

- 全部重跑：40 × 9.5 = **380 分钟**。
- 只重判：40 × 0.5 = **20 分钟**，少用 360 分钟。
- 若有 8 个完全独立的执行位，且每次时长相同，两种情况都是 5 轮，理想墙钟时间为 **47.5 分钟**与 **2.5 分钟**。并行没有把总计算量也除以 8。

一旦词元限额、镜像仓库或沙箱数量成了公共瓶颈，这个墙钟估计就太乐观了。[听 Ryan 解释独立仍然不够的原因](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=execution)

## 争议：在一套题上拿高分，能接手前台了吗？

**支持的理由。** 把一件经常发生的小事做成稳定的离线题，快速测量、排错、重判，是改善产品很有用的起点。对于自己要自动化的那一项工作，接近饱和甚至是好消息。[为什么产品团队希望题被做满？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-generalize)

**反对的理由。** 六行日志测不到来回追问、跨服务协调，也没有测量一个人的真实文件夹有多混乱。观察到一次正确办事，只提供一个正例；把那条轨迹定成唯一标准会错杀其他合法办法。引入模拟用户又多一个需要校准的行为来源。[问不到的信息怎么办？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-user) · [从观察到分类边界还差什么？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-boundary)

**可检验的下一步。** 给每个旧例配一份只交换输入行序的新例，预期报告内容不变；再添一条更早的 B，预期只有 B 的时刻和次数改变。把两个系统放到同一外壳、同一预算与版本里，在没用于调试的变体上重复，逐对记录变化。第一组能暴露依赖顺序的实现，第二组能抓住只会交固定报告的系统。要测“会不会问”，则单独构造缺字段、可向用户澄清的任务，不能把前两组的成绩拿来替它作证。

论文里的 Terminal-Bench **2.0** 也反映了这个限制。229 道候选题选入 89 道，来自定向征集和审题。模型与外层工具都有影响。图 1 为各模型取已测外壳中表现最好的配对，不能解释成只变化了模型。讲座结果图用的是 **4.0**，现场谈到的 **5** 又是未来方向。问一张榜有没有用，先把版本、所测人群和允许的推断说清楚。[看两组结果为什么不能相减](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=trial-view) · [十年后的基准还会这样吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-future)

## 拿到一个新数字，我会怎么决定？

先用合格变体和近似错解验证这把尺，再看同题同条件的逐次差异。要改善模型，先证明故障发生在模型控制的环节；要修改评分，保留能够重算的交付物；要推断实际使用，补测目标场景中缺失的那一维。即使最后只发表一个比例，也让有权限的人能追到原卷。[为什么社区能从旧结果提出新的问题？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-receipts)

## 换个任务，自己判一次

### 1. 两条相同记录中再多来一条，哪几列必须变？

<details><summary>看答案：先说是复制哪条</summary>

若复制第 3 行，B 的 `count` 由 3 变 4，最早时刻还是 09:02，报告仍只有三行。若追加的是 B、09:00，那就不仅次数加一，最早时刻也变成 09:00。两次的 A 和 C 都不变。后者能发现只计数、不再更新最小值的实现。

</details>

### 2. 交付物换成会议纪要，能用同一套精确匹配吗？

<details><summary>看答案：先拆可核实字段和判断题</summary>

文件可读、每项决定都有责任人和截止日可以做结构检查。是否忠实、是否遗漏争议，得有原会议证据和明确量表。先用独立人工标注、含义相同但措辞不同的样本校准评分器，再让模型辅助。否则“写得像参考答案”很容易取代“没有曲解发言”。[回看三种判分办法](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p50)

</details>

### 3. 40 次里有 4 次没存报告，能声称重判了 40 次吗？

<details><summary>看答案：重做与重判是两个分母</summary>

不能。能配对的只有 36 次，重判占 18 分钟。另做 4 个新试次按原假设占 38 分钟，共 56 分钟。分别报告 36 个配对结果与 4 个新结果，还要调查缺卷是否集中在某类失败上。缺卷如果不是随机的，只报 36 个也可能误导。

</details>

### 4. 参考解每次都过，空操作也每次都过，先查谁？

<details><summary>看答案：检查工作区和验收入口</summary>

先看初始状态是不是已经包含交付物，旧试次的文件有没有泄漏到新试次，再看验证器读的是哪个路径、缺文件能否触发失败。此时参考解通过不能区分“确实完成”与“压根没检查”。[回看任务质检分流](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=p59)

</details>

## 按原片回看

小节从开场连续排到片尾。左列是发言范围，右列直达对应的课堂问题，页卡另标可辨画面时间。课堂例子是电话、诊所、CAD、海报和和声等；日志练习与手算不在原片里。

| 原片时间 | 要找的问题 |
| --- | --- |
| 00:00–01:14 | [他们测的是谁能讲清步骤，还是谁能把事办完？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=opening) |
| 01:14–03:21 | [同一个加法，为什么要写三次？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=plus-five) |
| 03:21–05:41 | [能读懂规则，就能知道机器会怎样做吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=deduction) |
| 05:41–07:26 | [把答案交给机器，怎么检验它猜的规则？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=induction) |
| 07:26–08:45 | [实现这一步在机器学习里跑到哪儿去了？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=lifecycle) |
| 08:45–10:43 | [文字什么时候真正变成了动作？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=language-action) |
| 10:43–13:42 | [生成出来的是普通代码，也要做经验评估吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=black-box) |
| 13:42–15:23 | [抽取一个电话号码，换掉两行之后少了哪份把握？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=phone) |
| 15:23–17:19 | [下一种工作，是专门替机器出题吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=desk) |
| 17:19–18:37 | [为什么到了终端，一个入口就能测许多事？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=handoff) |
| 18:37–20:40 | [模型卡、贡献者和运行量，分别说明了什么？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=scope) |
| 20:40–23:05 | [为什么一定要有代码仓库、问题单和补丁？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=origin) |
| 23:05–24:10 | [智能体交了文件，怎么知道里面是对的零件？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=cad) |
| 24:10–26:01 | [有了 Terminal-Bench，为什么还需要 Harbor？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=infrastructure) |
| 26:01–27:55 | [这次到底测了几题、跑了几遍？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=unit) |
| 27:55–29:37 | [既要能换智能体，又要能换机器，题目怎么装？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=package) |
| 29:37–32:47 | [一条指令写到多细才够？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=write) |
| 32:47–35:29 | [怎样让题更像真的，又不把偶发故障算进来？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=environment) |
| 35:29–37:04 | [问答：沙箱是每题自己建，还是框架替你管？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-isolation) |
| 37:04–39:24 | [问的是“做对了吗”，为什么要先审判卷人？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=classify) |
| 39:24–41:54 | [只传交付物，为什么仍然要防误判？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=integrity) |
| 41:54–43:32 | [明明有现成答案，为什么还要写一个求解程序？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=solution) |
| 43:32–45:51 | [各跑各的，为什么并发还是有上限？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=execution) |
| 45:51–47:12 | [训练、测验和上线运行，共用的究竟是哪一层？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=rollout) |
| 47:12–49:06 | [程序会有错，题目本身为什么会例外？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=audit) |
| 49:06–49:42 | [问答：oracle 是先看过答案的模型吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-oracle) |
| 49:42–51:16 | [追问：做完质检，究竟拿什么去改题？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-inspect) |
| 51:16–53:41 | [哪一类修复能省下再跑一遍智能体的钱？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=versions) |
| 53:41–55:35 | [问答：两个模型相隔一周发布，还是同一张考卷吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-calendar) |
| 55:35–56:18 | [点进一个百分数，应该能看到什么？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=trial-view) |
| 56:18–57:23 | [离线自动评测，还看不到什么？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=offline) |
| 57:23–59:58 | [问答：前台得反复问顾客，怎么可能一开始就写清一切？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-user) |
| 59:58–1:00:56 | [问答：SWE-bench 和 Terminal-Bench 最后会合在一起吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-swe) |
| 1:00:56–1:02:57 | [问答：到底要把现实的哪一面搬进来？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-realism) |
| 1:02:57–1:05:15 | [追问：一题只测一个小点，凭什么说系统会泛化？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-generalize) |
| 1:05:15–1:07:19 | [问答：到 2036 年，还要做这种题吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-future) |
| 1:07:19–1:08:38 | [追问：一个点子并不新，为什么还值得投入？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-motivation) |
| 1:08:38–1:11:48 | [问答：看前台办完一次业务，就能自动出题吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-boundary) |
| 1:11:48–1:13:23 | [最后一问：除了一个分数，公司要把轨迹都交出来吗？](#/c/stanford-cs329z-2026/lec/lec10?v=draft&section=qa-receipts) |

## 引用与来源

- [Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/)，第 6 周周一，Ryan Marten、Alex Shaw，*Guest Lecture: Terminal-Bench*。原讲见页头；[课件第 38–43 页](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=38)讲任务与框架，[第 49–54 页](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49)讲判分、隔离与参考解，[第 59–63 页](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=59)讲质检、版本、证据和评估手段。
- 指定阅读：[Terminal-Bench 项目站](https://www.tbench.ai/)；Mike A. Merrill、Alexander G. Shaw 等，[*Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces*](https://arxiv.org/abs/2601.11868v1)，2026，v1，§2.1–2.3、图 1–3、§3–4、§4.3 图 7、§5。基于 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 的独立解读。动态榜单不是论文的固定结果。
- 课堂推荐：Anthropic，[*Demystifying evals for AI agents*](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)，2026，第 2、4–6 节。两组分帧图只演示自拟数据和判法，不使用课堂截图、原题或实测成本。
