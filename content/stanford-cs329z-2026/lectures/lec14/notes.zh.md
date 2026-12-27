---
source: Stanford CS329Z · Fall 2026 · Diyi Yang 主持、Andrew Ng 访谈；Bastani 等的实验另据论文表 1 核对
video: Stanford Online · aDHf1r6ZZRA · 1:10:50
license: 讲解、候补案例和图解为本站原创。访谈、研究成果与项目说明各归原作者。
status: 候补名单是编者自拟的纸上推演，不是嘉宾项目或产品实测。下文的课堂发言均为观点译述，时间按官方录像定位。
---

# 炉边访谈：吴恩达｜这一行，能不能免审？

工作坊只剩一个名额。甲先收到邀请，乙在等。通知写着“确认截止时间 10:00”。编程智能体把判断条件从 `t < D` 改成 `t ≤ D`，另一个智能体看过两个测试，表示同意。**你会批准它直接发通知吗？** 如果只让它在本地算一份名单，你会改主意吗？

这场访谈里，吴恩达说自己早就不再逐行看生成的代码，主持人杨老师却要保留严谨的审查。到最后，吴老师也举出了自己会请人看的例子。理解分歧的关键是把三件事分开：**程序按什么规则算，谁有权选这条规则，算错了会动到什么。** 几行代码、几个评审者，都不能替你回答这三个问题。[听两人怎样从“不看”谈到“有些得看”](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=stakes)

## 第一轮：两个测试全对，究竟排除了什么？

先把例子收窄。邀请只给甲；甲的确认有效就保留名额，无效就把邀请转给乙。`D` 是当天 10:00:00，`t` 暂时指服务器收到确认的时刻，两个值用同一时钟，精确到秒。暂不考虑重发、并发和时区。现有两条测试：

- 09:59:59 收到，保留给甲。
- 10:00:01 收到，转邀乙。

只差一个等号，实际改变的是什么？试着先找一个能让两套程序给出不同答案的输入，再往下看。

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

<form class="rag-reel" id="deadline-decision" tabindex="-1" aria-labelledby="deadline-title">
<div class="rag-toolbar">
<strong id="deadline-title">十点整的名额归谁？</strong>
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
<figure class="diagram" id="deadline-full" title="自拟案例 · 确认时间与放行条件"><img src="assets/diagrams/deadline.svg" width="432" height="496" alt="两侧样例都一致。十点整的名额归谁，取决于负责人选的规则；何时可以对外发送，还要另作决定。" /></figure>
<p><strong>过了两题，还差哪一句话？</strong>两题都通过，十点整却有两份名单。先找出哪个时刻能区分规则，再决定能不能通知乙。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="deadline-1" title="1 / 5　比较两端"><img src="assets/diagrams/deadline-1.svg" width="432" height="496" alt="两套规则都保留早一秒的甲，晚一秒都转邀乙。十点整还没测。" /></figure>
<p><strong>先算早一秒和晚一秒</strong>提前一秒，都留给甲；晚一秒，都转邀乙。两版都是 2/2。继续加早到、晚到的例子能分出胜负吗？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="deadline-2" title="2 / 5　补上零点"><img src="assets/diagrams/deadline-2.svg" width="432" height="496" alt="十点整，严格小于为假，原规则邀乙。小于或等于为真，新规则留甲。" /></figure>
<p><strong>用一个输入拆开两套规则</strong>就测 10:00:00。原规则认为甲来晚了，新规则认为甲赶上了。程序的行为可以算出来，哪一边该赢呢？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="deadline-3" title="3 / 5　选择承诺"><img src="assets/diagrams/deadline-3.svg" width="432" height="496" alt="要求早于十点，旧规则三题全对；允许十点整，新规则三题全对。" /></figure>
<p><strong>只换标准，不换程序</strong>负责人若承诺早于十点，旧版 3/3；若承诺十点整也行，新版 3/3。模型再投一票，能替谁作出承诺？</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="deadline-4" title="4 / 5　核对时刻"><img src="assets/diagrams/deadline-4.svg" width="432" height="496" alt="约定按收到时间判断，包含十点整。09:59:59 收到应留甲，若误取 10:00:01 的写入时间就会邀乙。" /></figure>
<p><strong>同一次确认，有两个时间</strong>现在约定按收到时间、含十点整。请求早一秒到、晚一秒写入。取错字段，再正确的比较符也救不了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="deadline-5" title="5 / 5　限制动作"><img src="assets/diagrams/deadline-5.svg" width="432" height="496" alt="隔离预览可以试算重来。正式外发影响真实名额，需要先核对名单及授权。" /></figure>
<p><strong>同一份计算，分开批准</strong>本地只看合成名单，算错能重来。若下一步就通知真人，先检查数据和名单差异，再由负责人决定是否外发。</p>
</div>
</div>
</form>

把时刻改写成“比截止时刻晚几秒”。负数表示早到。两边都减掉同一个 `D`，原规则就成了“差值小于 0”，新规则则是“差值小于或等于 0”。**两边不同，当且仅当差值是 0。**

| 收到确认 | 相差 | 原规则 `<` | 新规则 `≤` |
| --- | ---: | --- | --- |
| 09:59:59 | −1 秒 | 留甲 | 留甲 |
| 10:00:00 | 0 秒 | 邀乙 | 留甲 |
| 10:00:01 | +1 秒 | 邀乙 | 邀乙 |

只看原来的两题，两个版本都是 2/2。即使再加一百个不等于 10:00:00 的时刻，也分不出它们。让第二个模型复核这两题，如果它没有找到另一条要求，就只是多了一份对同一件事的确认。

现在考虑两个**互斥的约定**，任选一个作评判标准：

- **必须早于十点收到。** 加入中间那一题，原规则 3/3，新规则 2/3。
- **十点整这一秒也有效。** 同样三题，原规则 2/3，新规则 3/3。

一次输入都不用换，只换评判标准，输赢就反过来了。这些分数是把上表逐格数出来的，不是线上成功率。现在你知道该问谁了：**请负责发放名额的人明确向报名者作了什么承诺。** 如果先让写代码的模型给自己的测试填答案，恰好可能把最重要的分歧抹掉。

这也解释了吴老师为什么从训练谈到人类判断。有一个可靠的判定器，可以反复试、自动批改、收集标签；该先做哪个功能、该向用户作什么承诺，通常没有现成的判定器。选定一份承诺后，其中一部分又可以变成精确可测的任务。**不要按职业给任务贴标签。** 同一个工程师在这十分钟里，既做了可核验的计算，也碰到了需要人负责的决定。[自动反馈为什么有用](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=jagged) · [为什么奖励也可能带偏方向](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=judgment)

## 第二轮：选定了 `≤`，怎么还会把甲排除？

假设负责人现在明确了两件事：按服务器**收到请求**的时刻算；十点整也接受。第三条测试有标准答案了，可以把它加入回归集。可是有人给你这样一张自拟记录：

| 环节 | 同一份确认的时间 |
| --- | --- |
| 服务器收到请求 | 09:59:59 |
| 确认写入数据库 | 10:00:01 |

按收到时间算，差值是 −1，应该留甲。若程序读的是写入时间，差值成了 +1，**即使用 `≤` 也会转邀乙**。数据库里的时间并没记错，错在用它代表了另一件事。仅给比较函数补 0 秒那一题，不经过取时间的环节，仍然看不见这个错误。

吴老师举的是[发票的处理过程](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=invoice)。人会做这件事，调试时就能追问，机器从哪一步开始跟人的正确做法不同。拿到一份错误名单也可以这样查：

1. 先找承诺。若负责人也说不清十点算不算，暂停对外执行。这里没有可供评测的唯一答案。
2. 再对时刻。对照接收记录和程序实际取值。它若取了写入时间，先修字段选择，再给完整流程补上跨过截止点的延迟样例。
3. 最后看比较和执行。如果程序已经选甲，通知却发给了乙，别再改等号。检查候选名单如何交给发送环节，以及发送前读到的是哪一版名单。

这条排查顺序是编者对访谈建议的应用。人的旧操作也会错，所以“跟人不同”只是找到了值得查的地方，不能拿它代替核对承诺。

### 一开始就该有完整回归集吗？

假如还在比较两种报名方案，先在隔离环境里算出两份名单，让负责人看清十点整那个人会怎样，比给每个草案都配一套发布流程更快。等到要把它接上真实名单，刚才说清楚的承诺、边界输入、延迟写入、收件人就该成为可重复检查的条件。后面每次改动，既要修眼前的错误，也得知道有没有把以前做对的改坏。[四个原型与后期回归](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=prototype)

试错也有成本。课堂上吴老师发现某个外部 API 比文档预期更早限流。若我们的通知服务也受配额限制，先拿不触达用户的测试环境核实它如何报告失败，再决定怎样改流程。不能从他的一次经历推出我们的服务一定会限流，更不能把“先试”理解成先给真用户发一轮。[先隔离，再看实际失败](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=sandbox)

## 第三轮：同一个补丁，为什么会作出两种放行决定？

两位对谈者各自担心一种损失。吴老师担心每一行都得等人看，生成速度提上去了，交付速度却上不去。杨老师担心程序功能照常运转，难以预料的隐私、架构和维护问题却在无人察觉时积累。两者可以同时发生。[提出不逐行审的理由](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=code-review) · [一个写、另一个审的反例](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=review-objection)

现在把刚才的 `≤` 固定下来，不许再换代码，只换运行环境。

| 问题 | 隔离预览 | 正式发送 |
| --- | --- | --- |
| 能碰什么？ | 合成记录，只输出候选名单 | 真实名额和收件人 |
| 出错后怎样？ | 丢掉结果重算 | 乙可能已经收到邀请并安排好行程 |
| 这次允许什么？ | 可以先跑，比较两套名单 | 先核规则、数据和名单差异，再由负责人批准外发 |

**在左边允许试算，不是在右边批准部署。** 一个诚实的反问是：既然有沙箱，还要人审什么？因为沙箱回答的是“程序最远能碰到哪里”，无法回答“在允许范围里，把名额给了谁”。反过来，请人看过一遍，也不能代替限制工具权限。课堂上的工作目录限制只覆盖那个原型。吴老师随后也谈到了自己团队的生产事故。[工作目录的边界](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=bounded-tools) · [真实失误与比较证据的缺口](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=production)

把补丁缩到一行当然便于读，可这恰好也是反例：用一行就能改变名额归属。若只能请人花很短的时间，交给他看的可以是一条已确认的承诺、一个反例、两份名单的差异，以及接下来**谁会收到什么**。如果补丁还改了取时间、授权或发送流程，就得把那些改动一起纳入。简短能降低审查成本，不能充当正确性的凭证。[主持人提议把可审查性当成目标](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=small-patch)

### 什么证据会让我改变主意？

要验证“第二个智能体可以替掉这道人工审查”，先限定在**规则已经明确**的一类改动里。把同一批脱敏改动分别交给人和审查智能体，双方都拿同一份需求和上下文，不看彼此结论。事前保留一些有已知后果的变体：等号弄反、取错时刻、名单对而通知错。再混入正确的改动，避免全拒绝也能得高分。

把“漏掉会改变名额的错误”和“拦住原本正确的改动”分开数，分别除以真实有错和真实无错的数量；另记审核等待时间和人力。若两边都漏掉同一种严重问题，先修共同缺失的证据，再谈换人。若自动审查只在无外发、可重算的任务上达到了事先商定的要求，就只在这类任务上减少逐行检查。**这个比较尚未做过**，访谈也没有给出哪种审查方法胜出的对照实验。

## 少写手工代码以后，怎样练出看错的本事？

这正是杨老师追问的矛盾。人要靠反复做事形成判断，可我们又想把大量练习交给机器。吴老师批评的是为完成工作而设计的通用聊天方式，杨老师强调的是有动力的人可以不断追问、换语言、看图。两人对“动力够不够”仍有分歧。[有益的阻力](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=friction) · [后半场两人再谈自学](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=motivation)

### 17% 到底怎么算？

[课堂提到的宾大研究](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=offloading)值得回到论文读。下面是编者核对，不是两位老师现场展示的表格。Bastani 等在土耳其一所高中按班随机分组。复习课的练习阶段，对照组可以用书和笔记；另两组可以使用基于 GPT-4 的普通聊天界面（GPT Base）或加入教师提供的解法、常见错误和提示、要求引导而非直接给答案的界面（GPT Tutor）。随后大家都闭卷、关电脑，独立做概念相近的题。

论文表 1 的分数已归一到 0 至 1。表中后两列是各组相对对照组的**回归估计差值**，不是组均分。

| 环节 | 对照均值 | Base 差值 | Tutor 差值 |
| --- | ---: | ---: | ---: |
| 有资料的练习 | 0.284 | +0.137 | +0.361 |
| 独立考试 | 0.321 | −0.054 | −0.004 |

- 练习时，Base 相对提高 `0.137 ÷ 0.284 ≈ 48%`。Tutor 的同口径结果约为 127%。
- 关掉工具后，Base 的差值折合百分制少 **5.4 分**。用考试对照均值作分母，`0.054 ÷ 0.321 ≈ 16.8%`，这才是访谈里说的约 17%。它不是少考 17 分，也不是同一批学生从练习到考试少了 17%。
- 独立考试中，Tutor 相对对照组的差异没有达到统计显著。可以说普通界面下看到的负面结果在这里大为减弱，不能说已经证明 Tutor 提升了独立考试成绩，更不能说两种条件完全等效。

实验测的是特定课堂里练习后的独立表现。不能从这里算出一个成年人今后每年会损失多少能力；也不能把整套 Tutor 设计的结果归给其中一句提示词。吴老师担心的长期累积、孩子愿意给小猫换装而反复练打字，分别是推测和家庭经历。[看他怎么区分完成任务与学会](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=learn-design) · [孩子愿意练习的例子](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-children)

### 把这个区别用回审查训练

如果目的是今天把名单算出来，可以让工具先列出发生变化的记录。如果目的是培养下次能独立审查的人，先让学习者写下一个能区分两条规则的输入，并说出什么证据能决定谁对。卡住时可以只给提示：“两边相差的那个等号在什么时刻起作用？”最后关掉助手，换成下方的退票题。交出名单和独立找到新反例，要分别观察。

这里还有一个不容易自动化的环节。负责人也许记得，上周有位报名者因为页面只显示到分钟而误会了截止时间。那次谈话没写进需求，模型从再长的上下文里也找不回来。想让团队以后不必靠偶然想起，就得有人把承诺、反例和决定记下来，交给维护文案、实现和审核的不同人。人人会用模型，不等于这些信息会跟着工作交接。[客户的一个表情](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=context) · [AI 原生团队的协作难题](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=workflows)

## 这场争论还有哪些事，不能拿眼下的结果下结论？

把目光从这一行代码移开，访谈后半场反复碰到同一个问题：手里的证据，跟你关心的结论之间还差哪一步？

**大学能出好论文，是否就不缺资源？** 杨老师关心的是，长时间运行一组智能体，能不能观察到短演示里看不到的风险。吴老师用大学仍有出色论文解释自己的乐观，又担心经费长期削减会伤到研究制度。能找到一个成功项目，只说明有人能做成；没有经费而没能开始的项目，根本不会出现在论文列表里。[看双方各自选了什么证据](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=academic)

**开放权重能继续发展，是否就能解决所有团队的采用问题？** 吴老师看好不同难度的任务容纳不同模型，也表达了对监管的担忧。这些是他的市场和政策判断。即使每个人今天就能拿到同一模型，工作坊团队仍得有人定义截止承诺、维护回归样例、处理申诉。拿到工具的时间可以很接近，学会协作的时间却未必。[现场问开放权重](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-open) · [线上问知识差距](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-gap)

**有用户反馈，公共知识就会自动更新吗？** 一名学生担心模型既写代码又解释什么叫正确。吴老师指出测试和真实使用能提供外部反馈，杨老师补上了另一层问题：谁还会去公共社区补写、核实和修订？收到一封申诉可以帮你修掉这次名单；下一组人只有看见更正后的规则和例子，才不必再从同一封申诉中学习。两人讨论的其实是两个环节。[学生的问题和编译器类比](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-feedback) · [主持人补充社区的角色](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=communities)

## 决定之前，把分歧写成可以检查的句子

- **试算还是执行？** 未定政策可以在隔离环境里并排推算，不能让一个默认值替负责人向外作承诺。
- **改了哪一个决定？** 找出能让新旧版本分道扬镳的最小输入，沿着数据到动作检查它。需要人审的地方，往往是代码之外那句还没说清的话。
- **交付还是学习？** 今天答对与明天能独立识别错误，要用不同的任务来验。前者可以让工具多做，后者要给人留下作判断和得到反馈的机会。

## 迁移自测

### 1．退票费什么时候开始收？

规则写着“距开场不足 24 小时收手续费”。两份实现分别在剩余时间 `< 24` 和 `≤ 24` 时收费。已有用例是 23 小时、25 小时。哪一题值得加？如果表单在开场前 24 小时零 1 秒提交、2 秒后才入库呢？

<details><summary>先确定等号，再确定时钟</summary>

补一条恰好 24 小时的输入。按“不足”二字，它不该收费，选严格小于。提前 24 小时零 1 秒提交，按提交算不收费；两秒后距开场是 23 小时 59 分 59 秒，按入库算则收费。必须再问规则以哪个事件为准。只把比较符写对还不够。

</details>

### 2．两个审查者都选对了，可以让它们自动发退款吗？

<details><summary>说明审查证据能延伸到哪一步</summary>

如果两者只核对了计费条件，能支持的是这条条件的判断。退款发给谁、金额如何取整、重复请求会不会重复支付、谁有权批准，仍是不同的问题。先用不动真账的方式核对明细；不能把“条件正确”升级成“可以自动转账”。

</details>

### 3．练习成绩提高 127%，能向学校承诺独立考试也会提高吗？

<details><summary>换掉工具后，要换看哪一列？</summary>

不能。127% 来自 Tutor 的练习差值 0.361 除以练习对照均值 0.284。要看独立考试，表中相应的估计差是 −0.004，跟对照组的差异不显著。若要证明长期掌握，还要安排延迟、无辅助且能检验迁移的新题。

</details>

### 4．自动审查抓住了所有错误，为什么还不能说它更好？

<details><summary>试一个极端策略</summary>

不看改动一概退回，也能做到零漏检。还得看正确改动被拦了多少、造成多少等待，以及测试里有没有真正担心的高后果错误。没有正确样本，连误拦率的分母都不存在。

</details>

## 全讲时间索引

按官方录像的发言顺序整理，取整秒方便回听。章节标记有时早于第一句提问，同一条字幕也可能包含两人的接话；这里按谈话转折分段，不按机位切换分段。

| 原讲时间 | 跳到中文译稿 |
| --- | --- |
| 00:00–00:31 | [开场与提问方式](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=welcome) |
| 00:31–02:46 | [团队为何会给出相近的建议](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=teams) |
| 02:46–04:54 | [快速原型、黄金样例和回归](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=prototype) |
| 04:54–06:49 | [运行框架下的不确定性](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=harness) |
| 06:49–08:57 | [工具、沙箱与限流](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=sandbox) |
| 08:57–11:59 | [机器学习的优雅与调试](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=elegance) |
| 11:59–14:23 | [从发票到证明新定理](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=invoice) |
| 14:23–17:16 | [求职焦虑与可核验反馈](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=jagged) |
| 17:16–19:06 | [架构、招聘与判断类任务](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=judgment) |
| 19:06–20:29 | [基准成绩的泛化边界](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=benchmarks) |
| 20:29–22:28 | [主持人：怎样保留练习机会](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=friction) |
| 22:28–24:32 | [认知卸载和闭卷考试](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=offloading) |
| 24:32–25:47 | [STEM 的正确答案传统](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=stem) |
| 25:47–27:41 | [办成事与一对一学习](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=learn-design) |
| 27:41–28:35 | [人怎样跟上生成速度](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=oversight) |
| 28:35–30:11 | [还要不要写、要不要审](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=code-review) |
| 30:11–31:47 | [工作目录里的硬限制](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=bounded-tools) |
| 31:47–32:50 | [人写的软件也会出错](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=human-bugs) |
| 32:50–35:42 | [主持人反例与假设保证](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=review-objection) |
| 35:42–37:03 | [生产事故与审查能力](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=production) |
| 37:03–39:34 | [架构选择需要哪些背景](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=architecture) |
| 39:34–41:32 | [火箭、风险和人审成本](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=stakes) |
| 41:32–43:38 | [短补丁与 token 激励](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=small-patch) |
| 43:38–47:08 | [大学研究资源与长期担忧](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=academic) |
| 47:08–49:43 | [提问交接、开放权重与监管](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-open) |
| 49:43–52:55 | [线上提问：知识差距会持续吗](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-gap) |
| 52:55–54:34 | [个体技能与团队协作](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=workflows) |
| 54:34–57:49 | [两人再谈动力和自学](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=motivation) |
| 57:49–1:01:13 | [放弃学习的风险与科学家建议](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-science) |
| 1:01:13–1:04:14 | [学生追问：编译器类比和外部反馈](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-feedback) |
| 1:04:14–1:05:07 | [客户的表情与上下文优势](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=context) |
| 1:05:07–1:07:48 | [社区维护、交付质量与专业判断](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=communities) |
| 1:07:48–1:09:44 | [家长提问：猫咪装扮和打字练习](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=qa-children) |
| 1:09:44–1:10:44 | [禁用、一对一教学与致谢](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=learning-future) |
| 1:10:44–1:10:50 | [掌声、片尾标识](#/c/stanford-cs329z-2026/lec/lec14?v=draft&section=applause) |

## 引用与来源

- [Stanford CS329Z · Fall 2026 课表](https://cs329z.stanford.edu/#schedule)，第 8 周，11 月 9 日，*Fireside Chat with Andrew Ng*。主持 Diyi Yang，嘉宾 Andrew Ng。该行只列录像，没有幻灯片或指定阅读。
- Stanford Online，*Andrew Ng on Building AI Agents | Stanford CS329Z Fireside Chat with Andrew Ng & Diyi Yang*，2026 年 11 月 27 日发布，英文原讲 1:10:50。录像及字幕权利归原权利人，未见授予本讲公开转载许可。
- **编者核对课堂提及的研究**：Hamsa Bastani、Osbert Bastani、Alp Sungu、Haosen Ge、Özge Kabakcı、Rei Mariman（2025），[*Generative AI without guardrails can harm learning: Evidence from high school mathematics*](https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/)，PNAS 122(26)，Experimental Design、Main Results [表 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/table/t01/)。[同年勘误](https://pmc.ncbi.nlm.nih.gov/articles/PMC12403119/)更正作者单位。原文按 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) 发布，本站仅讨论研究设计和数据。访谈没有报出论文题名。
- **项目名称核对**：[LearnVector · About us](https://learnvector.ai/about)，创办人与一对一个性化学习的目标；项目自述不作为成效证据。
