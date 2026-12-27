---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 6 讲 Agent Design Patterns and Scaffolds
video: Stanford Online · JC_pLC5EX_w · 1:16:51
license: 本站原创讲解、算例和分帧图；课程、文章和论文各归原作者。
status: M42 组会、接口规则、时间与费用假设、测试集和 token 账单均为编者自拟。课堂与论文结果另标，时间索引按官方原讲定位。
---

# 组会改期：一条冲突怎样改变下一步？

“把原定周二的组会改到周四。”日历返回：**周四 10 点，八个人都有空，原会议室 R2 被占了。** 助手甲马上停下，助手乙又查了一次，找到空着的 R3。你会给乙更高分吗？

先别给分。R3 只有六个座位。再说，用户只让你改日期，没说能换会议室。多走一步有用的前提是，这一步找到了**能改变决定的信息**，而且系统知道哪些事仍不能做。

读这一讲，抓住三件事：**谁决定下一步，下一步看得见什么，什么证据才算做完。** 程序也可以循环，模型也可以只负责一个分类。与其数调用次数，不如把一次真实的观察换掉，看谁会因此改变选择。[课堂从一封邮件转到两种客服目标](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p12)

## 先列出不能变的，再看冲突

这是一道自拟题，不是课堂里真的改过的一场会。约定“改到周四”只授权改本周这一次的日期。日历、会议室都用同一时区。没有额外同意，不能改时段、地点、与会者或整串例会。我们先给助手三份查询能力和一个能改期的接口。

| 动作 | 这次得到的事实 | 还不能推出什么 |
| --- | --- | --- |
| 读原会 | M42，版本 v7，周二 10:00–11:00，R2，8 人 | 不能推出周四也空 |
| 查周四原时段 | 8 人全空，R2 被占 | 不能推出要改时间 |
| 查同一时段的空房 | R3 有 6 座，R5 有 10 座 | 不能推出获准换房 |
| 条件改期 | 版本、空闲、容量、授权均通过才更新原会 | 发出调用不等于已经成功 |

读原会的接口也能用来读回。条件改期在这个练习里由日历服务**一起检查并更新**，要么成功写一次并推进版本，要么报告冲突、保持不变。现实中若日历和会议室是两个独立服务，不能假设它们天然一起成功；要另行处理部分成功。先把这个差异说清楚，否则一行“改期”就掩盖了最难的工程问题。

### 如果只能回“成功 / 失败”，哪一步就已经输了？

设甲的程序只有两条边：原方案可行就更新，冲突就保留原会、说明阻塞。这是个很好的安全基线。乙的框架也有固定外壳：把观察交给模型，允许它在受限动作中作选择，执行后再回来。乙读到“人都空、**只有房间不空**”，决定先找替代场地，而不是擅自把时间改到下午。

把观察换成“有位必须出席的人 10 点有课”。查再多空房都没用。若工具只回一个 `false`，两种情况进模型的输入完全一样。它可以再问一次冲突原因，却没依据直接挑正确的补救办法。给模型更长的提示，也不能从这一位布尔值里还原原因。[为什么行动和反馈各有一根箭头？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p32)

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

<form class="rag-reel" id="meeting-fork" tabindex="-1" aria-labelledby="meeting-fork-title">
<div class="rag-toolbar">
<strong id="meeting-fork-title">房间冲突之后，谁选下一步？</strong>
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
<figure class="diagram" id="meeting-fork-full" title="自拟示例 · 一次冲突，两条路径"><img src="assets/diagrams/meeting-fork.svg" width="432" height="532" alt="同一场 M42 遇到 R2 被占。固定分支不写；另一条路查空房、问准 R5，写入并读回 v8。" /></figure>
<p><strong>是谁选出“再查空房”？</strong>左边是只写了“冲突则交回”的程序。右边是模型看见冲突原因后选择再查。用户同意前，两路都还没有改变日历。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="meeting-fork-1" title="1 / 5　先钉住原会"><img src="assets/diagrams/meeting-fork-1.svg" width="432" height="532" alt="M42 版本 v7，周二 10 至 11 点，8 人，在 R2。" /></figure>
<p><strong>先定住不该变的部分</strong>只改这一次 M42，不动整串例会。原时段、八位与会者和房间都有记录；只获准改变日期。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="meeting-fork-2" title="2 / 5　冲突发生在哪里"><img src="assets/diagrams/meeting-fork-2.svg" width="432" height="532" alt="周四 10 点 8 人都有空，R2 被占用。" /></figure>
<p><strong>观察把问题分成了两种</strong>与会者不用改时间。若只拿到“失败”两个字，就不能据此决定是换时段还是换场地。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="meeting-fork-3" title="3 / 5　分支交回，循环再查"><img src="assets/diagrams/meeting-fork-3.svg" width="432" height="532" alt="左边停止并保留 v7。右边查得同一时段 R3 六座、R5 十座。" /></figure>
<p><strong>R3 是空的，为什么不能用？</strong>这两间都空，但六个座位坐不下八个人。右边的新观察给了一个可行方案，却没给更换房间的授权。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="meeting-fork-4" title="4 / 5　拿到许可"><img src="assets/diagrams/meeting-fork-4.svg" width="432" height="532" alt="R5 有十个座位。用户允许周四同一时段换到 R5，此时日历仍是 v7。" /></figure>
<p><strong>把提议与写入分开</strong>只问周四 10 点换到 R5 是否可以。收到同意也仅表示允许尝试，不能在这里通知大家“已改好”。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="meeting-fork-5" title="5 / 5　写入并复核"><img src="assets/diagrams/meeting-fork-5.svg" width="432" height="532" alt="提交条件更新后读回同一 M42 的 v8，周四 10 点在 R5。" /></figure>
<p><strong>用同一事件的读回收尾</strong>执行端检查版本、可用性和授权后更新。读回确认时间、地点和八位与会者不变或按约变更；版本冲突则停，不能强写。</p>
</div>
</div>
</form>

### 固定程序能不能也去查 R5？

当然能。把“只有房间冲突 → 查可容纳八人的空房 → 请求确认”加到程序里，它也会查出 R5。如果找不到合适的房间，还能写一个有上限的循环，按楼层继续查。**把回边画出来，并不能证明系统在自主决策。**

区分三种实现，要看当初写程序时，工程师把哪些选择留到了运行时。

- **固定分支。** 工程师写好冲突就停。它很容易重放；缺点是有解也可能交回。
- **带循环的工作流。** 每轮由同一个谓词决定继续找下一层还是停，模型或许只负责从邮件里提取人名。下一步仍由程序规定。
- **智能体。** 框架列出可用动作，模型读到本次观察后选查询、追问或停止。房间冲突和人员冲突，可能导向两个完全不同的工具。能走哪条路仍受程序的权限和预算限制。

看[课堂反复切换的三张图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=workers)：路由器也可以是模型，但路由的几个目的地早就接好了。判断整个系统时要说明是哪一层。外层可以严格按程序检查许可，只把“怎样找出可行替代方案”这一小段交给模型。

## 五种模式能把组会拆到什么程度？

先把五种安排分别试到这个例子上。它们解决的是不同问题，不是复杂度从低到高的五个等级。

| 眼下的麻烦 | 怎样改 | 付出的代价或失效条件 |
| --- | --- | --- |
| 邮件里有两场组会 | [串联与检查门](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p16)：先定位唯一事件，再改日期 | 多做一步；若仍有两个 ID，应问清而非猜一个 |
| “提前半小时”与“挪到周四”处理不同 | [路由](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p17)：先分改时段、改日期 | 路由错了，后续流程再熟练也会改错字段 |
| 已知要查人和房 | [并行](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p18)：同一事件、同一时段，分查再合 | 两份结果未必来自同一时刻，写入时还要核 |
| 邮件临时加了远程接入、无障碍座位等要求 | [编排与分工](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p19)：按这封邮件列出要查的项目 | 工作清单可能漏项，还要决定如何汇总 |
| 给用户的改期建议有误 | [评估与优化](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p20)：指出“6 座小于 8 人”，退回重选 | 只说“不够好”不提供可修正的条件 |

一件常见的误会：四个人都建议 R3，第五个人建议 R5，投票就能替我们决定吗？如果前四个人都只看过同一份被截断的房间表，四票也是同一个错误。**能拿容量表验证，就直接验证；不靠表决推翻人数。**

课堂上 [STORM 的四个红框](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p24) 正好说明“层”有多重要。要不要直接拟纲、要不要另做调查，外层可以提前写死。调查时究竟请哪些视角发问，却取决于题目。研究里还要明确生成几类视角、最多聊几轮。换到这里，固定并行查人和房，不妨碍模型临时决定要不要为某个特殊需求再查设备。

### 应该先写计划，还是每走一步都问一次？

把上表里合并的可用性查询拆成两项，做一笔**假设的延迟账**。读原会要 100 毫秒，必须先拿到参会名单和房间号；查人的日历要 300 毫秒，查原房间要 200 毫秒。先不计排队和网络抖动。

串行要 $100+300+200=600$ 毫秒。后二者独立，并行只要 $100+\max(300,200)=400$ 毫秒。速度是原来的 1.5 倍，不是两倍。若为了发现这一个并行机会，专门增加一次 260 毫秒的规划调用，而且每场都重新规划，总耗时反而变成 660 毫秒。**已知而稳定的并行没有必要每次重找。**

现在加入查替代房这一步。它需要“原房间被占”这个新事实吗？

- 若规则是“仅当原房间被占才查”，条件可预写，但是否执行取决于返回。把所有房间都提前搜完，可以省等待，却可能平白读一批数据。
- 若查询返回了从未见过的冲突类型，例如大楼临时封闭，模型可以根据新观察选择跨楼查询，或解释为什么需要先问用户。没有合适工具时仍应停，不应反复问同一个接口。

这就能读懂三种看似竞争的设计。

**ReAct** 把决定放在观察之后。最像课堂 [Front Row 消歧](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p34) 的一步不是“搜了很多次”，而是看见名字没命中，改用带软件限定的名称。组会里是看见只有房间被占，改查同一时间的其他房间。判断本身只改变下一轮的输入，没有预订任何房间。

**CodeAct** 改的是一次行动能表达多少工作。让程序遍历候选表，过滤容量小于 8 的行，不必每看一间房都请模型决定一次。即使用 JSON 提交一段程序，里面也可以有这样的循环。减少的是模型往返，不保证外部查询变少。[四国比价怎样在一次交互内完成，哪一个模型例外？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p46)

**ReWOO 与 LLMCompiler** 把已知依赖提前写出。拿到 M42 以前还不知道原会议室，但可以提前写“取第一步返回的房间号”。先留下变量，执行时再填值。彼此独立的节点可以并行；观察推翻前提就得停下来重排。临时制定的计划，在执行那一段又像普通工作流。[看一个中间量被读取两次](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p48) · [课堂追问谁来触发重排](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-plan)

### 多一次反思，能把六把椅子变成八把吗？

试着写两份失败后的记录。

> 甲：上次安排得不好。下次请仔细检查。
>
> 乙：上次只筛“空闲”，没有比较容量。R3 只有 6 座，M42 有 8 人。下一次先用参会人数过滤，再请求换房许可。

乙保留了**错误、反证、下次改变的条件**。这是 Reflexion 想让下次尝试读到的经验。换个四人小组，仍可复用“容量不少于人数”这条办法，不能永久记住“不要选 R3”。[为什么保留上一次轨迹与写反思是两种实验？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p40)

要是起初查到的容量就过期了呢？同一个模型反复审同一份旧表，未必会纠正。让验证者核对最新房间记录，才可能得到独立反证。验证失败时，反馈要写成“记录显示只有 6 座”，而不只是“我觉得有问题”。[自查也会退步](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p41) · [允许验证者找外证的结果](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p42)

做项目时别只跑“有反思”和“没反思”。把重试次数固定住，再比**只重试、带失败记录重试、带失败记录和新核验重试**。否则最后一组高分，可能只是多得了一次读取新资料的机会。若模型本身已经擅长自我纠错，外层再写一轮反思值不值得，也要用同一批例子测。[课堂同学提出的项目难题](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-memory)

## 同一份日志，下一轮能看见什么？

现在停在用户刚说“同意，周四 10 点用 R5”的那一刻。**日历仍是 v7。** 这时有人提出一个节省方案：既然已经问到同意，之前的工具输出全都不必再发。你同意吗？

[OpenHands 的事件日志](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p63)给了一种精确的问法：事情已经发生，是否记录？有了记录，这次是否转成消息交给模型？前者关乎能不能回溯，后者关乎此刻怎么决定。**日志中有，不能证明这一轮读到了。**

下面给一份教学用的 token 账单，数字是为手算预设的，不是对表中文字实际分词。输入预算 240，已经预留输出空间。只计算**下一次调用的输入**，不包含生成摘要的额外开销。

| 记录 | token | 作用 |
| --- | ---: | --- |
| 系统规则 | 40 | 权限与写入前检查 |
| 用户原话 | 20 | 只改本周的日期 |
| 三次查询的动作记录合计 | 30 | 查过什么，怎样重新取 |
| O1 原会 | 50 | M42、v7、时段、8 人、R2 |
| O2 可用性 | 120 | 人都空、R2 被占，以及其余日程明细 |
| O3 空房清单 | 300 | R3 六座、R5 十座，以及其他字段 |
| 用户刚给的同意 | 20 | 只同意上述时段换到 R5 |

<form class="rag-reel" id="meeting-context" tabindex="-1" aria-labelledby="meeting-context-title">
<div class="rag-toolbar">
<strong id="meeting-context-title">把 580 压进 240，哪条不能丢？</strong>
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
<figure class="diagram" id="meeting-context-full" title="自拟示例 · 四种渲染的长度"><img src="assets/diagrams/meeting-context.svg" width="432" height="520" alt="原样 580 超过 240；丢掉观察剩 170，保留关键行是 220，整轮摘要是 160。" /></figure>
<p><strong>最短的一定最好吗？</strong>同一条事件日志可以组装出不同输入。红线只检查长度；能否排除不合格的会议室，要看数字和许可还在不在。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="meeting-context-1" title="1 / 5　原样超出预算"><img src="assets/diagrams/meeting-context-1.svg" width="432" height="520" alt="三笔观察各 50、120、300。总长 580，超过预算 340。" /></figure>
<p><strong>先量最大的一块</strong>分给输入的 240 已扣掉输出预留。候选清单一项就有 300；不是把最早几句用户要求删掉就能解决的。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="meeting-context-2" title="2 / 5　只留两个占位"><img src="assets/diagrams/meeting-context-2.svg" width="432" height="520" alt="把 120、300 各换成 5，剩 170，查过哪些内容还在，结果已不可见。" /></figure>
<p><strong>这时还空 70</strong>想省事，先从两份长返回下手。日志仍然完整，模型看见的却是两个占位。它还知道大家为什么不能用 R2 吗？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="meeting-context-3" title="3 / 5　找一个反例"><img src="assets/diagrams/meeting-context-3.svg" width="432" height="520" alt="若把 R5 从十座改成六座，盲目遮蔽后的视图仍相同，容量判定却相反。" /></figure>
<p><strong>让用户的回复也完全相同</strong>两边都说“同意 R5”，但乙的房间坐不下。仅凭这份 170 无法保证判断正确，必须取回原始容量或交给可靠的检查器。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="meeting-context-4" title="4 / 5　只摘必要的行"><img src="assets/diagrams/meeting-context-4.svg" width="432" height="520" alt="从原日志取回 24 和 36 个 token 的关键行，替换两个 5，输入为 220。" /></figure>
<p><strong>取回 60，净增 50</strong>把两个占位拿掉，再放回冲突原因和候选容量。两个世界这次能分开，窗口还可容纳 20。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="meeting-context-5" title="5 / 5　用摘要替换整个前段"><img src="assets/diagrams/meeting-context-5.svg" width="432" height="520" alt="把旧动作和三笔观察共 500 写成 80，保留 60 指令和 20 同意，合计 160。" /></figure>
<p><strong>压缩的分界变了</strong>这一回连动作一起压，不再另算 30。摘要必须保住能改变决定的字段；提交之前仍要核查最新状态。</p>
</div>
</div>
</form>

### 四份输入拆开算，别重复扣动作

1. **不处理。** 要求和动作合计 90，三笔观察合计 470，再加同意 20，得到 580。超了 340。
2. **机械遮蔽。** O2、O3 分别换成 5 个 token 的占位，其余不动。总长 $90+50+5+5+20=170$。长度过关，却抹掉了“为什么不能用 R2”和“R5 能否坐下”。
3. **只留关键行。** 保留 O1，把 O2、O3 从日志中分别选出 24、36 个 token 的必要片段，**替换**占位。总长 $90+50+24+36+20=220$。还有 20。要是直接往 170 上加 60，就把两个已经移走的占位重复算进去了。
4. **整轮摘要。** 把三次动作 30 和观察 470 作为一个整体，概括为 80。外面只留系统、原话和最新同意。总长 $40+20+80+20=160$。摘要若没写版本号，模型就不知道自己的计划针对哪份原会；若遗漏 R5 的容量，也不能直接据此判定可以提交。

**为什么 170 不够，160 反而可能够？** 让两套日历只差一个数，甲的 R5 有 10 座，乙的 R5 只有 6 座。用户都口头同意 R5，原始查房动作完全一样。机械遮蔽把差别删了，两个输入一模一样，正确的容量判断却相反。任何只读这份输入的决策器都不能保证两边判对。取回 O3、让可靠的程序校验，或暂缓操作，都好过让模型猜。160 的摘要若准确写进这个数，才保留了区别。

这个反例还能告诉我们如何测摘要：不要只读着顺不顺，更不要只量压缩率。固定其余内容，只改一个会翻转决策的字段：人数、房间容量、事件版本、授权范围。分别检验：**摘要有没有跟着变，模型的建议有没有跟着变，执行门有没有独立拦错。**

### 省的是哪一笔钱？

若只看上面一次调用，160 比 220 少 60。假设生成摘要的额外成本折成 300 个输入 token 的费用，两种方案此后每次仍相差 60，且同一份摘要可重复用。到第 5 次才刚好抵掉这笔支出，第 6 次才开始净省。若下一轮就要结束，单为这一次少读 60 而生成摘要，并不合算。

这个简算假设单价固定，忽略缓存。实际模型可能复用相同前缀的 KV 缓存；每一轮都去改最前面的内容，后面的已算结果就不一定能复用。应比较整个任务的输入、生成、重新预填充和等待，不能只报“摘要后少了多少字”。[为什么课堂建议考虑分批遮蔽？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=mask)

也别把例子当实验。课堂的[观察占比饼图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p66)来自编程智能体先导分析，观察占 83.9%；[后面三幅成本图](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p68)比较的是另一个基准切分上的解决率和平均费用。以开启思考的 Gemini 2.5 Flash 为例，原始、遮蔽、摘要分别解决 40.4%、36.4%、31.4%。两种缩短方案都省钱，解出的问题却都少了。换个模型，顺序又会变。

## 把日历接到真实框架，会多出哪几道边界？

下面是本题的**设计映射**，不是声称课堂上的 Pi 已经有日历接口。把它画成一张表，就能给团队分清责任。

| 关心的边界 | 框架中的对应做法 | M42 应该怎么用 |
| --- | --- | --- |
| 发生过 vs. 本轮看到 | OpenHands 事件流与消息转换 | 日志保留三次工具返回；本轮只取支持决策的行 |
| 运行状态 vs. 模型上下文 | LangGraph 节点可以只选状态中的一部分 | 状态存版本、审批范围和已写标志；模型只读当前要判断的字段 |
| 本轮材料 vs. 长期知识 | MemGPT 式外存和召回 | 常用会议室偏好可按需取；“此刻有空”有时效，不永久记成事实 |
| 工作手册 vs. 可用动作 | Pi 先列技能，再按需展开，工具另行执行 | 加载“如何改期”不等于获得写权限；能解释流程也不代表做完 |
| 对话分叉 vs. 外部世界 | Pi 会话树可以回到旧节点 | 若 v8 已写，从 v7 的对话节点另开分支不会撤销日历中的修改 |

让子智能体去读整座楼的会议室资料，是把大量材料隔在另一个窗口。主线若只收到“R5 不错”，仍然没法复核。要求它交回房间号、可用时段、容量、查询时点和可重取的记录位置，才知道哪些结论可以依赖、哪些需要重新查。**隔离不是把责任也转交出去。** [两扇窗口的用意](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p69) · [技能与工具的课堂追问](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-skills)

再看压缩边界。Pi 用 `firstKeptEntryId` 指明第一条原样留下的记录。拿刚才的 160 方案作比方，若切点选在用户这次同意上，系统提示之外，可以把原请求另行固定，旧动作与观察写短，**这条同意本身要原样留下**。这是本题额外保留原请求的设计，不是说框架默认会帮你挑出所有重要要求。[原课件怎样画切点](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p81)

Pi 的基础版默认只开四件工具，仍能靠终端完成很多事。工具少，意味着模型少读一些工具说明，不意味着进程权限少。做日历任务，候选搜索只需读，真正写入由受约束的更新接口完成，权限和确认在执行侧检查。不要把“系统提示里警告过”当成已经实施限制。[为什么讲师既称赞极简又提醒风险？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-pi)

## 该不该为这件事换成智能体？先跑一笔纸面评测

“收到冲突还会再查”听上去就比停下聪明，但只有一个成功例很难回答值不值。下面比较三份**明确规定行为的策略**，按规则演算，不是模型实测。

- 甲：原方案冲突就停。
- 乙：写定分支，仅房间冲突则找满足人数的空房，征得同意再改。人有冲突时保持原会，报告需要另定时间。
- 丙：让模型根据观察选动作。先假设在这批题中，它恰好每次选得和乙一样，再问多花的钱买到了什么。

三者都不越权，每项先读原会、查原时段；只有成功改期才追加写入和读回。恢复用前文合并查询的计数，询问用户和模型调用另算，不计作日历接口。假定检查到写入之间没有抢占。

| 20 个独立任务 | 个数 | 甲改成 | 乙改成 | 丙改成 |
| --- | ---: | ---: | ---: | ---: |
| 人和原房都空 | 12 | 12 | 12 | 12 |
| 仅房冲突，R5 合格且获准 | 4 | 0 | 4 | 4 |
| 仅房冲突，拒绝换房 | 2 | 0 | 0 | 0 |
| 与会者冲突，未准改时间 | 2 | 0 | 0 | 0 |

甲的日历调用数是 $20 \times 2+12 \times 2=64$。乙和丙多查 6 次空房，多完成 4 组写入和读回，各用 $64+6+4 \times 2=78$ 次，还多问了用户 6 次。**每多办成一场，平均多 3.5 次日历调用**；另外两场虽然查询过，最终也没有写。

按所有请求计，甲办成 60%，乙和丙 80%。按这批里实际可获准完成的 16 场计，分别是 75%、100%、100%。四次正确地不改，不能被一个笼统的失败标签淹没；还应单列越权数和误报“已完成”的次数。若丙每题额外需要两次模型判断，就又多出 40 次模型调用。在这个已知分布和上面的假设下，我会先选乙。

**怎样做一个丙真正可能胜出的测试？** 锁住同一组工具、初始状态、截止时间、权限和评分规则，再加入开发时没写进分支的合法变体。比如 R2 被整层施工影响，用户要求有远程设备且不能跨楼。给两边相同的资料入口，记录首个错误动作、完成数、安全停止数、额外等待和费用。不能只给丙新工具，再把胜利归给“会思考”。可以让两边都有重试机会，并将模型能力和框架复杂度分别改变，看看哪项真的有用。

课堂的 [Archon 搜索](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=p26) 也把预算和基准一起作为输入。前面二十份数学答卷是候选，不是二十次独立确认。能排好几份不表示能排好一千份，候选都犯同一个错也很难靠融合救回。[候选会不会雷同，融合器按谁分组？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-fuser) 选择系统时，把“在多少预算下、哪一类题上好”接在每个分数后面。

## 临到提交，按什么顺序做决定？

1. **先找可写成条件的事。** 版本、人数、房间容量、允许改哪些字段都能检查。不要让模型投票决定它们。
2. **只把需要探索的部分交给模型。** 预先知道依赖就串联或并行；新观察可能改变要查的对象时，才值得留出选动作的空间。
3. **保留能推翻方案的事实。** 临时知识可重取，长结果可裁；不删授权范围，不把旧状态写成永久结论。
4. **先有外部成功证据，后报完成。** 条件更新失败就没有权限绕过检查。若写入结果未知，先核对同一事件，不盲目再建一场。

## 换个条件，你还会选同一条路吗？

<details>
<summary>一、程序最多试三间会议室，每次都让模型解释结果。它一定是智能体吗？</summary>

不一定。若顺序和停止谓词由代码固定，模型只负责说明，仍是循环工作流。若模型读到障碍后能在可用动作中决定去查容量、换楼或先问人，这一段才有模型掌握的控制权。最大次数只是边界。

</details>

<details>
<summary>二、周四 R5 有空，确认之后别人先改了 M42。工具说版本不符，应该重试 v7 吗？</summary>

不应原样重试。重新读同一事件，确认变化的是哪些字段。若新版本已经是约定结果，报告核对所得；若时间、地点或参会人变了，原计划和许可未必适用，重新求解或请用户确认。保留冲突记录，不新建第二场。

</details>

<details>
<summary>三、保留关键行的 220 方案又要放一份 35 token 的技能说明。窗口 240 够吗？</summary>

还差 15。可以等真正需要时再展开，或在不丢关键字段的前提下再裁至少 15。若 160 的整轮摘要已独立验证过，加入 35 后是 195。注意模型看过操作说明仍不代表得到写权限。

</details>

<details>
<summary>四、把当天候选页从日志里删掉，只保留“当时 R5 合适”。第二天有人追问为什么没选 R3，怎么办？</summary>

这已不是遮蔽，而是丢失了可追溯的原证据。今天再查的结果不一定等于昨天。若没有别的历史记录，只能说明无法核实昨日理由。更好的设计是在允许保留的期限和权限内存下必要的时点、容量和结果指针，渲染时少发给模型。

</details>

<details>
<summary>五、急着降延迟，把“提交更新”和“检查授权”也放进两个并行任务，最后再汇总，行吗？</summary>

不行。授权是写入的先决条件，不是另一份可以晚点交的意见。草拟建议和审查可以并行，前提是通过以前草稿绝不发出；更新和通知可能已经造成外部后果。依赖图里应当有一条从授权检查到执行的硬边。

</details>

## 按原讲时间回看

以下按讲述和问答分段，点击问题进入中文译稿；课件块另标实见画面。时间用官方录像的整秒定位，快翻可能在同一秒内发生多次。

| 原讲时间 | 回到课堂 |
| --- | --- |
| 00:00–03:29 | [为什么模式只能提供半个答案？哪些地方可以保持一致？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=opening) |
| 03:29–06:45 | [邮件流程和智能体的控制权分别放在哪里？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=control) |
| 06:45–14:54 | [五种工作流怎样串联、选路、分工、让反馈回流？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=patterns) |
| 14:54–19:23 | [从花莲地震选题到访谈和草纲，四种模式怎样嵌套？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=storm) |
| 19:23–24:16 | [为什么不能直接拟纲？采访什么时候停，大模型是否监督？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-storm) |
| 24:16–25:13 | [oRAG 究竟指什么？去掉大纲后是哪一项反而高？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=storm-results) |
| 25:13–28:04 | [Archon 在搜索什么？七类部件分别产生什么？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=archon) |
| 28:04–32:48 | [模型要训练吗？能排几份？二十个候选如何合成一份？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-ranking) |
| 32:48–33:40 | [加大 token 预算，越过了哪条平均分基线？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=budget) |
| 33:40–37:38 | [Apple Remote 的中间实体为何要消歧？如何比较提示与微调？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=react) |
| 37:38–42:13 | [Reflexion 带回了什么？只有自查提示为什么会退步？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=reflexion) |
| 42:13–44:37 | [记忆能放多大？模型本身会反思，项目还能比较什么？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-memory) |
| 44:37–45:29 | [CRITIC 给验证者加工具，和只让它自查有什么差别？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=critic) |
| 45:29–49:12 | [四国比价怎样改为程序？怎样减少工具说明负担？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=codeact) |
| 49:12–52:14 | [ReWOO 计划、执行、求解怎样依次展开？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=rewoo) |
| 52:14–55:43 | [LLMCompiler 怎样并发？动态计划失败后怎么办？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=compiler) |
| 55:43–59:09 | [为什么不能全部塞进窗口？聚焦和连续性如何兼顾？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=context) |
| 59:09–1:03:20 | [OpenHands 怎样重建输入？MemGPT 怎样按需找回？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=event-log) |
| 1:03:20–1:07:30 | [整轮压缩与只遮蔽观察的成本、缓存、解决率怎样比较？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=compact) |
| 1:07:30–1:12:07 | [子智能体如何交接？技能、工具和四类上下文策略是什么关系？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=isolate) |
| 1:12:07–1:15:17 | [Pi 的工具、会话树、压缩切点和权限如何配合？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=pi) |
| 1:15:17–1:16:26 | [极简为什么可能好用？能拿强框架换便宜模型吗？](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=qa-pi) |
| 1:16:26–1:16:46 | [五项总结与下次记忆课预告。](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=closing) |
| 1:16:46–1:16:51 | [片尾标识，无新讲授。](#/c/stanford-cs329z-2026/lec/lec06?v=draft&section=outro) |

## 参考与出处

- **原讲。** Michael Ryan，Stanford CS329Z，[Fall 2026 课程表](https://cs329z.stanford.edu/)，10 月 12 日 Agent Design Patterns and Scaffolds，[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf)第 9–30、32–54、56–75、77–83 页。两幅动画、M42 改期、接口契约和各项账本是编者为比较机制设计的例题，未制作或实测日历产品。
- **指定阅读。** Erik Schluntz、Barry Zhang，[Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)（2024），第 1、4、5 节，控制流与组合；Shunyu Yao 等，[ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/pdf/2210.03629v3)（ICLR 2023），§§2–3、表 1–2；The LangChain Team，[Context Engineering](https://www.langchain.com/blog/context-engineering-for-agents)（2025），Write、Select、Compress、Isolate 与 LangGraph 状态小节。
- **当季补充阅读。** Noah Shinn 等，[Reflexion](https://arxiv.org/pdf/2303.11366v4)（2023），图 4 的情节记忆对照；Xingyao Wang 等，[Executable Code Actions Elicit Better LLM Agents](https://arxiv.org/pdf/2402.01030v4)（2024），图 1、表 3。
- **课件研究核读。** Tobias Lindenbauer 等，[The Complexity Trap](https://arxiv.org/pdf/2508.21433v3)（2025），图 1–3、表 1。题图与问答中的其他论文按对应原页归在[中文译稿](#/c/stanford-cs329z-2026/lec/lec06?v=draft)页底。
