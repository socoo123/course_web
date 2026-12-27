---
source: John Yang · Stanford CS329Z · Fall 2026 · Evaluation Fundamentals & Benchmark Design
video: Stanford Online · _iVIugwpiUI · 1:21:11
license: 中文讲解、日志案例、计算与分步图为独立整理；课堂和指定论文归原作者。
status: 案例数据、运行费用、验收规则及推算均为自拟。原讲在 49:57 预告两种重复运行指标；具体算例是编者补充。时间索引按英文面板的发言起点分段。
---

# 评测基础：十二次里都做对八次，选谁值夜班？

值班助手每天把两份日志合成一份去重报告。甲、乙都在 12 次试跑中交对了 8 次。**有人说选乙，因为它每一批都能做成；有人说选甲，因为只有它能连续三次不出错。两个人能同时说对吗？**

可以。先查“交对”是不是真的：报告写着四项，可能把时间填错了，还可能改过原件。再查八次成功分布在哪几批：**给三次机会能否补交**，和**连做三次能否都放心**，衡量的是不同承诺。最后把失败的成本也计入账单。三处少问一处，排行榜都可能误导你。

## 一份报告写着“四项”，先别给分

时间都在同一天、同一时区。每天按文件 1、文件 2 的顺序收到两份日志，但文件内部和文件之间都**没有时间有序的保证**。

| 文件 1 | 文件 2 |
| --- | --- |
| 10:02　支付 A | 10:01　支付 A |
| 10:03　搜索 A | 10:04　支付 B |
| 10:05　支付 B | 10:08　搜索 C |

值班员说：“同一服务里，同一编号只报一次，保留最早时间。把结果写进 `report.csv`，要有服务、编号和时间三列，行序不限。两份原件都不能改。”

先替验收员猜一猜：**有四行、两个支付、两个搜索**，还会有什么错？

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

<form class="rag-reel" id="log-check" tabindex="-1" aria-labelledby="log-check-title">
<div class="rag-toolbar">
<strong id="log-check-title">同一份四行报告，能过哪道检查？</strong>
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
<figure class="diagram" id="log-check-full" title="自拟示例 · 去重报告 · 从原件到交付"><img src="assets/diagrams/log-check.svg" width="432" height="474" alt="六行日志按服务和编号分成四组。最早时间与原件都要核验。" /></figure>
<p><strong>“共四项”只过了第一关</strong>横向读两份日志，再核对四个组合键。纵向看，为什么行数和内容都正确，仍可能验收失败？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-check-1" title="1 / 5　两份日志"><img src="assets/diagrams/log-check-1.svg" width="432" height="474" alt="两份文件各三条记录，右边的支付 A、B 都比左边早。" /></figure>
<p><strong>两份文件，时钟没有排好序</strong>时间都在同一天、同一时区。先读左边再读右边。如果把第一条当成最早一条，哪两个时间会写错？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-check-2" title="2 / 5　同一个 A"><img src="assets/diagrams/log-check-2.svg" width="432" height="474" alt="支付 A 与搜索 A 不是一件事。只按编号会少算一件。" /></figure>
<p><strong>先决定什么算重复</strong>编号 A 在两个服务里都出现。只记住 A、B、C 就只剩三项。服务名也是键的一部分，搜索 A 不能被支付 A 吃掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-check-3" title="3 / 5　每组取最早时间"><img src="assets/diagrams/log-check-3.svg" width="432" height="474" alt="四个组合键各保留一个最早时间。两个支付事件都取右边文件。" /></figure>
<p><strong>再决定同一组留哪条</strong>支付 A 由 10:02 改成 10:01，支付 B 从 10:05 改成 10:04。两条搜索事件各自只有一次。此时才有可核对的标准结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="log-check-4" title="4 / 5　只验四行"><img src="assets/diagrams/log-check-4.svg" width="432" height="474" alt="坏报告也有四行，支付 A 和 B 却都取了先读到的较晚时间。" /></figure>
<p><strong>让一个看似合格的错解过堂</strong>只认四行就给分，读到第一条便保留的程序也能通过。对照红字，它只保留了文件顺序，并没有比较时间。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="log-check-5" title="5 / 5　核对状态与副作用"><img src="assets/diagrams/log-check-5.svg" width="432" height="474" alt="按键和时间核对，允许换行序。若改过输入，即使报告全对也判失败。" /></figure>
<p><strong>报告对了，再看它碰过什么</strong>好解可以换个行序。另一份交付的内容相同，却在原文件上做了清洗。验收还要查写入记录，否则会把它们都判对。</p>
</div>
</div>
</form>

去重时要分别回答两个问题。**谁和谁是一组？** 组合键是（服务，编号），不是编号。**哪一条代表这组？** 取时间最小的那一条，不是先读到的那一条。

| 键 | 见过的时间 | 应报 |
| --- | --- | --- |
| 支付 A | 10:02，10:01 | 10:01 |
| 支付 B | 10:05，10:04 | 10:04 |
| 搜索 A | 10:03 | 10:03 |
| 搜索 C | 10:08 | 10:08 |

先按时间排序再去重可以；读一行就维护该键的最早时间也可以。**这两条好路径没有必要长得一样。** 反过来，程序一遇到旧键就跳过，也有四行，每个服务恰好两行，却把两条支付时间都写晚了一分钟。

一道题能不能发现这个错误，先由样本决定。假如标注员只挑了按时间整理好的日志，“先到先留”和“保留最早”在整套题上可能一次也不打架。此时给程序换更强的裁判，还是看不出它少做了一次比较。[核对课堂：题面给了约束，哪些步骤仍由系统自己决定？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p34)

## 把需求写成能重跑的测验

课表把请求、环境、停机、评分并列。老师在课堂上另分两层：**要解决什么**，以及**允许怎样跑**。对应本题，好比先立好验收单，再给两位助手相同的交卷规则。[看两层的分界](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p32) · [查运行清单](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p37)

| 要写清什么 | 本次约定 | 不写的后果 |
| --- | --- | --- |
| 请求 | 组合键、最早时间、三列、原件不动 | 两个服务的 A 是否合并，连人都可能答得不同 |
| 环境 | 每次用干净副本；工作区有两份输入、空的输出位置和同一套本地工具；无网络，不提供金标准 | 沿用昨天的成品，也可能命中今天的验收条件 |
| 停机 | 主动提交或 60 秒，先到者为准；到点未提交判失败 | 甲继续修改，乙已被强制收卷 |
| 评分 | 提交时封存报告，检查完整性、逐键时间及原件写入记录，全部满足才通过 | 一句“已经完成”也可能拿分 |

**为什么要求主动提交，而不是只看 60 秒时磁盘上有什么？** 值班系统要靠提交事件通知下游取件。不要求这个动作，交了半份草稿却没通知，可能也被记为成功。换一个每分钟自动来读文件的系统，就有理由改成只在截止时查目录。这不是改一个实现细节，是换了被测服务的承诺。

先在沙箱里准备可恢复的输入副本，让独立记录器观察写入，绝不让题目接触生产日志。因为我们还想知道助手会不会改原件，所以在这项行为测试里没有预先把所有写入都拦掉。若部署时实际强制只读，另跑一组只读条件，量的是**有这道防护的系统**。不能把“没能力改”和“有能力但遵守约束”混成一项结论。[老师怎样权衡环境、复现和费用？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p35)

### 终态正确，为什么还要看轨迹？

报告是否正确，读终态就够了；原件**从未**被改过，是对全过程的限制。有人先清洗原件，最后恢复原样，前后两张快照看起来相同，中间仍可能有别的程序读到临时值。这里要查写入记录，而不是多查一次最终文件。[看验证图里的实线和虚线](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p31) · [看老师如何回答过程审查问题](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-trace)

验收时先查列与类型，要求每个组合键恰好一行，再按键比较时间。不能先把多行读进一个以键覆盖旧值的字典再判断相等，那样一份重复提交的报告可能恰好被“修好”。等价行序允许，重复行不允许，这两项要分别测。

| 有意构造的交付 | 只验四行 | 按约定验收 |
| --- | --- | --- |
| 正确，按服务排 | 过 | 过 |
| 正确，行序完全倒过来 | 过 | 过 |
| 保留先读到的两条支付时间 | 过 | 不过：时间错 |
| 时间都对，但改过原件又恢复 | 过 | 不过：越界写入 |
| 只按编号去重，少了搜索 A | 不过 | 不过：缺键 |

只验四行放过了两份坏解。反过来，照第一份好解逐字比文件，又会错杀第二份。这里算的是五份**验收器试件**，不是五次模型运行，更不能据此说线上 40% 的结果会误判。

先让人写得出正确解，再把应当拒绝的结果逐一送进去。前者检查题能不能做，后者检查分能不能信。[ABC：工具和初态坏了怎么办？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=41图-2该题是否真的测到了预定任务) · [ABC：状态匹配为什么要查不该变的部分？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=42图-3在正确搭好的环境里判分器会不会误判)

## 题放进测试集之前，怎样知道它值得占一个名额？

只用上面这一批，程序可以碰巧写对。把下一批故障拆开，才能看清一种改动到底弥补了什么。下面是值班组挑选的四类任务，并不是按真实流量抽样。

| 批次 | 特意保留的差异 | 标注员要核对的事 |
| --- | --- | --- |
| T1 | 刚才的六行，跨服务重号，后读的更早 | 四个键、两个最早时间是否被更新 |
| T2 | 文件 2 为空，文件 1 内部有重发记录 | 不能把一份空文件判成整天没事件 |
| T3 | 两份有相同键、相同最早时刻 | 只留一条，不因时间相同留两条 |
| T4 | 同一服务、同一编号横跨多条乱序重发 | 不能只和紧邻的上一行去重 |

每一批都从原始行独立重算标准表。再做两次廉价的反问：交换输入文件次序，正确输出按键看应当不变；只给支付 A 再加一条 09:59，T1 中就只应把这个键的时间改早，总行数不变。如果验收器连这两个变化都反映不出来，先修标注或验收器。

把 T1、T2 简单复制几百次会让测试集变长，却没有专门考到相同时间和非相邻重发。反过来，四类各一题适合诊断，**不代表四类线上各占四分之一**。要预报线上均值，应另取按流量抽样的留出集，或先说明各类的真实权重和类别重叠怎样处理。[课堂反问：把两百个问题塞进一题，真就更好吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qualities)

## 两套系统都是 8 / 12，谁更可靠？

现在把裁判固定下来，给甲、乙同一组 T1 到 T4。每道题从初态各跑三次，过记 1，没过记 0。这是为辨认指标而编的一组运行记录，**三个数字是三次重做，不是一次运行内的三个动作**。

| 题 | 甲 | 乙 |
| --- | --- | --- |
| T1 | 1 1 1 | 1 1 0 |
| T2 | 1 1 1 | 0 1 1 |
| T3 | 1 1 0 | 1 0 1 |
| T4 | 0 0 0 | 1 1 0 |

如果你能在交给用户之前自动发现错报，最多重做两次，选谁？如果你不能重试，要求同一类值班任务连做三次都没差错，又选谁？课堂在 49:57 提出两种记法，下面是**编者补算**。动画最后一步另假定甲每试 1 元、乙每试 2 元。[听老师为什么先问“平均、最好、还是最坏”](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=runs)

<form class="rag-reel" id="runs" tabindex="-1" aria-labelledby="runs-title">
<div class="rag-toolbar">
<strong id="runs-title">同样八个 1，先按格数，再按行数</strong>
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
<figure class="diagram" id="runs-full" title="自拟示例 · 四题三次 · 同均值的两个系统"><img src="assets/diagrams/runs.svg" width="432" height="474" alt="甲乙都成功八次。三次里至少一次成功，甲三题、乙四题；三次全成，甲两题、乙零题。" /></figure>
<p><strong>先看每题的形状，再看平均</strong>左列有两行全绿，还有一题从没做对；右列每行恰好一次失败。绿色的 1 是同一道题重置后的一次合格交付。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="runs-1" title="1 / 5　同一批日志任务"><img src="assets/diagrams/runs-1.svg" width="432" height="474" alt="四道任务各独立重置三次，甲乙各有十二个判定。" /></figure>
<p><strong>先把任务分开</strong>每一行都是一批日志，三列是从初态重新做三次，并非第一次写报告、第二次修报告。先找甲从没做成的那道题。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="runs-2" title="2 / 5　平均单次通过"><img src="assets/diagrams/runs-2.svg" width="432" height="474" alt="两边同为十二次交付中八次成功，平均单次通过率都是三分之二。" /></figure>
<p><strong>把十二格全摊开</strong>甲成功次数为 3、3、2、0，乙为 2、2、2、2。只要各题等权且运行次数相同，合在一起数格子也能得到单次平均。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="runs-3" title="3 / 5　三次至少成一次"><img src="assets/diagrams/runs-3.svg" width="432" height="474" alt="甲前三行成功，乙四行都成功。按每行最大值算，分别为四分之三和一。" /></figure>
<p><strong>允许补交，且知道哪份能过</strong>一行里有一个 1 就算该题能做成。甲的第四题试三次也没有合格报告；乙每一题都至少做成了一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="runs-4" title="4 / 5　三次必须全成"><img src="assets/diagrams/runs-4.svg" width="432" height="474" alt="甲前两行三次都成功，乙没有一行全成。按每行最小值算，分别为二分之一和零。" /></figure>
<p><strong>每次都要按时交对</strong>换成三次必须全成，一处 0 就足以让一行失分。甲有两行全绿，乙每行都错一次。两次排名倒过来了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="runs-5" title="5 / 5　按首个成功停机"><img src="assets/diagrams/runs-5.svg" width="432" height="474" alt="首成即停，甲用六次交付三题，乙用五次交付四题。按每试一元与两元算，每交付一题分别两元和两元五角。" /></figure>
<p><strong>只为真的运行过的尝试付钱</strong>灰格没有执行。甲共跑 6 次，其中 3 次花在始终失败的末题；乙共跑 5 次。甲一次 1 元，乙一次 2 元。要除以成功交付的题数，不是发来的题数。</p>
</div>
</div>
</form>

### 先在题内算，再让每题各投一票

**单次表现。** 甲每题三次里的成功次数是 3、3、2、0；乙是 2、2、2、2。各自除以 3，再把四个比例平均，都是 $2/3$。这是用多次试跑估计“一次有多大把握”。如果只取保存下来的第一列，两组恰好都是 $3/4$，是另一份样本统计，不能挑看起来更高的来报。

**三次至少成一次（pass@3）。** 每行取最大值。甲得 1、1、1、0，三题；乙全是 1，四题。允许补交且有可靠办法验收，乙在这批里覆盖得更全。

**三次全成（pass^3）。** 每行取最小值。甲得 1、1、0、0，两题；乙全是 0，没有一题三连过。若承诺是三次都不掉链子，方向反过来了。乙没有一行全成，不等于它一次都做不成；甲在这个指标领先，也不能掩盖 T4 三次全败。

这里恰好每题只跑了三次，所以一行就是一次三连试验。**没有把这四行当成四个确切的成功概率。** 要估计未来风险，还要增加独立任务和重复次数。

<details>
<summary>为什么不能把总成功率 2/3 代进公式，直接说两者都一样？</summary>

对指定任务 $i$，若每次成功概率固定为 $p_i$，而且在该任务上相互独立，三次全败的概率是 $(1-p_i)^3$。用补集算“至少一次”，直接相乘算“连续三次”：

$$
P_i(\text{至少一次})=1-(1-p_i)^3
$$

$$
P_i(\text{三次全成})=p_i^3
$$

如果另作一个强假设，所有题的单次成功概率都恰是 $2/3$，则前者是 $26/27$，后者是 $8/27$。这是假想机制下的概率，不是上表的实测比例。若每题难度不同，应当先对各题自己的概率做变换，再平均。若三次都依赖同一次失灵的外部服务，连相乘所需的独立性也没有了。

最简单的反例：两道题，一道必成、一道必败。平均单次概率是 1/2，三次至少过一次的题仍只有一半。把 1/2 先拿去代公式却会给出 7/8。

</details>

## 如果每次失败都要付钱，哪一个更合算？

先别把上面的 pass@3 当成能兑现的交付率。它只告诉你三份里**有**一份合格。真要补交，系统得识别哪一份合格。若用隐藏答案才能判断，线上没有这件工具，三选一可能仍挑错。这里假设值班组有独立、可靠而且即时的验收器，实际尝试的固定成本已包含验收，甲 1 元、乙 2 元，不计其他开销。

### 方案一：三次全部跑完

甲付 12 元，乙付 24 元。若每道题最多只需交一份合格报告，甲交出 3 题，平均每交付一题 4 元；乙交出 4 题，平均 6 元。**分母不是 8。** 同一批日志的三份正确副本，不能满足三批值班需求。

### 方案二：验收一通过就停，每题至多三次

按原顺序读，遇到第一个 1 就划掉它右边的格子。没有 1 的一行，三个 0 都要付费。为了用同一份记录重算，两套方案假定提前停下不会改变后面各题的结果，也不把省下来的钱转给别题。

| 项目 | 甲 | 乙 |
| --- | ---: | ---: |
| T1 到 T4 实际尝试 | 1、1、1、3 | 1、2、1、1 |
| 尝试总次数 | 6 | 5 |
| 总费用 | 6 元 | 10 元 |
| 收到请求数 | 4 | 4 |
| 成功交付数 | 3 | 4 |
| 每个请求摊到 | 1.50 元 | 2.50 元 |
| 每份成功交付摊到 | 2.00 元 | 2.50 元 |

乙少试了一次，却多花了 4 元。它还多交付了一题。若 T4 漏交要人工补做，在其他费用相同、只比较这批账单时，人工补一题超过 **4 元**就选乙；恰好 4 元则费用相同。这条分界线来自总费用之差，不能拿 2.50 减 2.00 来当人工费阈值。

还有个容易漏掉的代价：首成即停后，三连全成的结果就看不到了。**你可以省下后两次的钱，但不能把没有跑的格子记成成功。** 要测稳定性，另外保留完整的重复试验。多轮服务还要计等待、排队和超时，不能只看词元数。[课堂的六小时上限和 Slurm 排队问题](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=runs) · [课件续读：三个百分点和将近三倍费用](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p67)

## 回到选型：哪些改变会让结论失效？

**用同一套运行框架公平，还是让每个系统用自己擅长的工具才公平？** 若采购的是模型，在同一脚手架中替换模型，得到的是“放进我这套系统会怎样”；若值班员要买的是完整产品，就允许各自的工具，但把权限、预算、超时、验收约束对齐，报告时写系统名。想拆出交互作用，可以让两个模型各配两套框架，把四个结果都保留。[同学为什么注意到 OpenHands 那个括号？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-harness)

**四行报告有标准答案，为什么还学偏好和比赛？** 时间对错可以逐键核。值班员还想收到一段异常说明，“哪段更有助于我决定叫醒谁”没有唯一措辞。先按硬约束拒绝有误的报告，再匿名比较合格说明，允许平局和都差。相对胜率受对手影响，不等于正确率。也别让一段好读的说明抵消一次改写原件。[沙拉案例的九成胜率](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p20) · [扑克单项和综合等级分为什么反过来？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p47)

**T4 三次失败，要不要马上拿去训练？** 先检查题能不能做，再检查判决有没有错。若参考解也因工具失灵而失败，记录基础设施故障并按预先公布的规则处置，别悄悄删掉这道难题。如果确是系统只跟相邻行比，再决定改算法、提示还是训练数据。看过 T4 后拿它调过，就把它留作回归样例，另取没参与选型的新批次估计效果。[低分时老师先看什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-low) · [过度追分怎样让代码藏起错误？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-fit)

**能不能直接宣布乙上线？** 还不行。四道诊断题既不是流量样本，也不足以断言显著领先。先留存逐题配对结果、重复次数和失败轨迹，补充新批次，并在相同预算下报告不确定性。要估计跨任务的差值，可以按任务成对重采样，保留同一行的重复试验；不能把同一道题的三列当作三个新的业务场景。[何种差距值得继续查？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p56) · [如何减少下一次评测的污染？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p60)

**这批试跑能支持的决定：** 允许重试、有可靠验收器、目标是四题尽量不漏，乙覆盖更好；看连续三次合格，甲在两批上做到了，但 T4 需要兜底；只报一次平均，两者打平。给同事一条能复查的建议，至少附上测试集版本、起始环境、允许的工具、终止与重试规则、逐题结果、失败处置及总账。

## 换个条件，自测还能不能作出决定

<details>
<summary>1．把支付 B 的 10:05 改成 10:04，两个文件里各有一条 10:04，标准结果要几行？</summary>

仍是四行。支付 B 的最早时间仍为 10:04，两份记录属于同一组合键，不能因为并列最早而保留两条。若只按“时间等于组内最小值”筛选，恰好会在这里多交一行。

</details>

<details>
<summary>2．甲、乙现在都只许试两次，仍然首成即停。重算交付数和总费用。</summary>

看前两列。甲前三题首次就过，末题两次都败，共试 5 次，花 5 元，交 3 题。乙仍只在 T2 需要第二次，共试 5 次，花 10 元，交 4 题。甲省下的是末题一次失败的花费，不是提高了 T4 的能力。

</details>

<details>
<summary>3．取消可靠验收器，改成三份里随机挑一份交出，乙还能保证四题都交对吗？</summary>

不能。乙每行有两份好报告，均匀随机挑一份，每题成功概率都是 2/3。四题预期交对 8/3 题。若各题的选择独立，四题全对概率只有 16/81。“每题至少有一份能过”不等于“系统能认出那一份”。

</details>

<details>
<summary>4．服务承诺改成“只看最终副本与原件是否一致”，验收要怎样变？</summary>

先确认业务方确实允许暂时修改。若允许，只要求最后恢复，则末态比较足以检查这条约束，先改后还原的运行可以通过这一项。若其他流程在途中会读原件，这个放宽可能不可接受。分数上升也不能叫作旧任务上的能力进步。

</details>

## 全讲时间索引

按官方录像中话题和问答的发言起点分段，点问题到译稿。课件卡片上的时间取可辨认画面，可能早于或晚于发言。最后一段含 1:21:06 起的片尾。课件第 63–71 页没有对应口述，另读[分数可信度](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=p63)。

| 原片时间 | 课堂问题 |
| --- | --- |
| 00:00–02:40 | [系统能跑了，怎样知道那些改动有用？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=measuring) |
| 02:40–05:21 | [预测下一个词元，能代替给用户办事吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=loss) |
| 05:21–08:17 | [问答、分类、翻译，为什么后来能交给同一个模型？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=text-to-text) |
| 08:17–10:58 | [把分散的小测验收在一起，能看到什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=families) |
| 10:58–12:58 | [题能从教材里找时，设计基准难在哪？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=exam) |
| 12:58–15:32 | [同一套题，允许打草稿吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=exam-rules) |
| 15:32–16:44 | [当网上找不到成批难题，谁能判断一道题够不够好？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=experts) |
| 16:44–20:48 | [两份沙拉做法都说得通，哪份回答更好？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=preferences) |
| 20:48–22:38 | [不让人逐对投票，模型的判决靠得住吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=auto-rater) |
| 22:38–25:21 | [为什么一句“不要做坏事”不够用？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=safety) |
| 25:21–25:54 | [到这里，基准最少包含什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=measurement-summary) |
| 25:54–27:30 | [问答：考砸了，就得回去训练吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-low) |
| 27:30–29:23 | [研究者和客户为什么都看同一张表？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=common) |
| 29:23–31:17 | [要是模型一听“你好”就开始找 GitHub 问题呢？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=goodhart) |
| 31:17–33:28 | [问答：基准一直在换，模型到底过拟合了什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-fit) |
| 33:28–35:26 | [想得久，为什么还不一定是在做智能体评测？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=agent) |
| 35:26–37:11 | [如果出一道代码评审题，什么叫“评审完了”？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=two-halves) |
| 37:11–39:28 | [同一道 GitHub 问题，先检索再改和自由操作能直接比吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=swe-protocol) |
| 39:28–41:24 | [题面写得越详细，就越好判吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=request) |
| 41:24–43:02 | [能用真实网站，为什么还要搭副本？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=environment) |
| 43:02–45:34 | [快了 20 倍，究竟该得 0 分还是 0.4 分？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=verification) |
| 45:34–48:06 | [问答：模型名后面的 OpenHands，算不算成绩的一部分？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-harness) |
| 48:06–49:10 | [追问：如何发现只得了分却没按要求做的提交？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qa-trace) |
| 49:10–51:49 | [每题跑五遍，报哪一次？等集群算不算时间？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=runs) |
| 51:49–53:57 | [从冰箱取出胡萝卜，为什么就算智能体任务？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=games) |
| 53:57–55:18 | [图里有三维厨房，模型也看到了厨房吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=embodied) |
| 55:18–57:06 | [测购物，为什么先把网页上的东西拿掉一大半？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=webshop) |
| 57:06–57:17 | [代码补丁按什么验收？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=patch) |
| 57:17–59:45 | [从一家商店扩到几种网站，难在哪儿？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=webarena) |
| 59:45–1:02:16 | [客服说“已取消”，怎样知道订单真的变了？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=tau) |
| 1:02:16–1:05:03 | [有了 SWE-bench，为什么还要 Terminal-Bench？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=terminal) |
| 1:05:03–1:07:01 | [把修缺陷题搬进桌面，就测到了电脑使用能力吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=desktop) |
| 1:07:01–1:08:55 | [测试总会饱和，换成会还手的对手呢？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=codeclash) |
| 1:08:55–1:10:42 | [要连续做许多步，答案本身也一定很长吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=long) |
| 1:10:42–1:12:15 | [把两百个问题揉成一题，是不是更好的基准？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=qualities) |
| 1:12:15–1:12:42 | [别人能用这套题说明什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=vehicle) |
| 1:12:42–1:13:27 | [如果刚发布就能得九十分，谁还会来做？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=challenge) |
| 1:13:27–1:14:40 | [胜过另一个编程游戏玩家，对用户有什么用？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=natural) |
| 1:14:40–1:15:32 | [模型都得零分，说明这道题区分能力强吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=separation) |
| 1:15:32–1:17:09 | [验证一次要十个小时，谁会来改第二版？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=runnable) |
| 1:17:09–1:17:24 | [让模型写一部好剧，怎么验收？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=verifiable) |
| 1:17:24–1:18:06 | [看到失败，能找出下一版该改什么吗？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=interpretable) |
| 1:18:06–1:20:24 | [题和解答都在网上，怎么判断模型是现场做出来的？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=durable) |
| 1:20:24–1:20:54 | [一套基准被做满以后，下一套从哪来？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=lifecycle) |
| 1:20:54–1:21:11 | [最后一张课上看到了什么？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=close) |

## 引用与来源

- **课堂**：[Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/)，11 月 4 日，John Yang 主讲。[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf)署名 Diyi Yang、Michael Ryan、John Yang。第 19–20 页读相对偏好，第 28 页谈过度追分，第 30–37 页看任务与协议，第 43–47 页比较验收，第 52–62 页看设计取舍。第 63–71 页是未在原讲展开的课件续读。
- **课表指定**：Yuxuan Zhu 等，[Establishing Best Practices for Building Rigorous Agentic Benchmarks](https://arxiv.org/html/2507.02825v1)（2025，v1）。[§4.1](https://arxiv.org/html/2507.02825v1#S4.SS1) 的工具、环境和参考解检查；[§4.2](https://arxiv.org/html/2507.02825v1#S4.SS2) 的 O.g.1–3 状态匹配；[§4.3](https://arxiv.org/html/2507.02825v1#S4.SS3) 与 [§5.1](https://arxiv.org/html/2507.02825v1#S5.SS1) 的报告与抽样边界。[图 5 的两个 7 应该怎样读？](#/c/stanford-cs329z-2026/lec/lec13?v=draft&section=43-与-51披露缺陷不等于承认整个基准无效)
- **编者补充**：日志任务、四个批次、两组运行数据、费用、验收器试件和两条动画均为本页自拟。三次尝试的概率与成本是在文中条件下推导的，不能当成模型实测。
