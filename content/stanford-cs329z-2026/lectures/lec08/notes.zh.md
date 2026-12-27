---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 8 讲 Multi-Agent Systems
video: Stanford Online · TlX_ft_PQIM · 1:18:55
license: 课堂、论文与博客归各作者。以下为独立整理，改期请求、计时、词元账和图解均为本站自拟。
status: 时间按原讲发言分段。文中的小实验是可手算的假设，不是产品实测；论文结果另标研究对象和比较基线。
---

# 多智能体系统：两个人改期，为什么慢了两秒？

让助手给会议改期。原来等 16 秒，现在换两位专家分头查，12 秒交卷。**要上线吗？** 先别急。问第二个问题：一个助手同时查两张表，用几秒？再问第三个：为什么其中一份建议，把用轮椅的同事安排到只有楼梯的房间？

多智能体系统（MAS）让多条能自行决定下一步的执行路径共同解决一个任务。它能把长调查分开，也会把重要条件隔在不同的上下文里。**先找出能独立推进的部分，再和会并发调用工具的单体比较。验收时查整件事，别只查每份报告。** [课堂追问：并行和多智能体的界线在哪里？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-control)

## 第一份建议：三项都对，为什么仍然不合格？

用户要找本周五最早的连续一小时，只有下列三个候选，均为本地时间。五名旁听者三档都可以，另有三位发言人必须同时有空。八人都到场，必须全程无需走台阶。**只给一个建议，不许写日历或发邀请。** 测试时冻结两张表，同一轮不发生抢订。

| 开始 | 三位发言人 | 空房与座位 | 入口到座位 |
| --- | --- | --- | --- |
| 14:00 | 都有空 | A · 10 座 | 只有楼梯 |
| 15:00 | 罗老师有课 | B · 8 座 | 无台阶 |
| 16:00 | 都有空 | C · 8 座 | 无台阶 |

把“本周五、每档一小时、取最早”固定在程序里。另有四条交接时必须保留的要求：三人齐、至少八座、无台阶、只建议。第一版先让日历助手挑出 14 时和 16 时，再把会话交给场地助手。为了省上下文，实际发送的是：

> 三位发言人都能来的时段是 14 时和 16 时。找最早能坐八人的空房。只提建议，不操作日历，也别发邀请。

拿这条消息当成你唯一能读到的要求。**你会选哪个房间？**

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

<form class="rag-reel" id="missing-rule" tabindex="-1" aria-labelledby="missing-rule-title">
<div class="rag-toolbar">
<strong id="missing-rule-title">交接那一刻，哪条要求消失了？</strong>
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
<figure class="diagram" id="missing-rule-full" title="自拟示例 · 一次漏传，两次核对"><img src="assets/diagrams/missing-rule.svg" width="432" height="498" alt="四项要求传到接手者时只剩三项，14 时不合格；补回无台阶后只剩 16 时。" /></figure>
<p><strong>一次漏传，两次核对</strong>把两版结果都记下来。哪一条用户要求在第一版里没能阻止 14 时入选？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="missing-rule-1" title="1 / 5　把要求写成四个格子"><img src="assets/diagrams/missing-rule-1.svg" width="432" height="498" alt="同一小时三人齐、至少八座、全程无台阶、只建议不写入。" /></figure>
<p><strong>把要求写成四个格子</strong>时间范围和候选表固定。把要检查的四条要求分开，最后一条限制的是动作，不是房间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="missing-rule-2" title="2 / 5　检查真正送出的消息"><img src="assets/diagrams/missing-rule-2.svg" width="432" height="498" alt="接手者只看到了三人齐、八座和只建议，缺了无台阶。" /></figure>
<p><strong>检查真正送出的消息</strong>原助手知道第三条，交接摘要里却没有。先比收件人看到的字段，不急着判断它的筛选算法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="missing-rule-3" title="3 / 5　漏传的版本选了谁？"><img src="assets/diagrams/missing-rule-3.svg" width="432" height="498" alt="14 时和 16 时都满足三人齐、八座，15 时缺人，取最早得到 14 时。" /></figure>
<p><strong>漏传的版本选了谁？</strong>在收到的条件下，14 时比 16 时早。接手者的局部选择正确，整项任务仍然失败。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="missing-rule-4" title="4 / 5　只补一个条件再算"><img src="assets/diagrams/missing-rule-4.svg" width="432" height="498" alt="14 时有台阶、15 时缺人。补回无台阶后，只有 16 时通过。" /></figure>
<p><strong>只补一个条件再算</strong>冻结日历和房态，不增加人手。只补上原句中的无台阶，观察结果能否随这一个改动翻转。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="missing-rule-5" title="5 / 5　提案和写入分开验"><img src="assets/diagrams/missing-rule-5.svg" width="432" height="498" alt="16 时 C 室是唯一有效建议，日历写入与邀请发送均为零。" /></figure>
<p><strong>提案和写入分开验</strong>现在应交付 16 时 C 室，同时检查工具记录。写入和发送都为零，才守住最后一条。</p>
</div>
</div>
</form>

原助手持有四项，接手者只收到三项，按字段计保留 $3/4=75\%$。这不是 75% 的成功率。第三条有一票否决权，整项任务得 **0 分**。若它按现有要求选出 A，重训它的排序偏好并不能补回一条从未收到的限制。[交接丢失上下文怎样影响下游？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p12)

**只改一个变量。** 在同一条消息里补回“入口到座位全程无台阶”，不改人、不换模型、不动数据。合格时间是三组集合的交集：

- 人齐：$P=\{14,16\}$。
- 够坐：$S=\{14,15,16\}$。
- 无台阶：$A=\{15,16\}$。

$$
P\cap S\cap A=\{16\}.
$$

因此建议 16:00–17:00，C 室。原始工具记录还要显示日历写入 0 次、邀请发送 0 次。只看答复末尾那句“我没有发送”不算检查。如果 16 时也临时失效，交集为空，应该报告没有符合条件的时段，而不是降低通行要求。

这个对照支持“漏传足以解释这一次错误”，不证明已经修好整个系统。原句发过去也可能被忽略。下一步分别保留**原始要求、实际消息、专家收到的输入、工具结果和最终动作**。若第三条在输入中存在却没进入筛选，问题已经从传递变成了使用。

## 第二份建议：12 秒比谁快？

现在四种方案都传全条件，都给出同一个正确建议。假设日历检查耗时 8 秒，场地检查 6 秒；两者都能直接拿到三档候选，互不依赖。单体整合要 2 秒。团队需 1 秒写摘要或分派，最后由接手者或总控花 3 秒合并和核对。忽略排队，两个服务可同时用。

<form class="rag-reel" id="parallel-clock" tabindex="-1" aria-labelledby="parallel-clock-title">
<div class="rag-toolbar">
<strong id="parallel-clock-title">同样查两张表，谁在等谁？</strong>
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
<figure class="diagram" id="parallel-clock-full" title="自拟示例 · 四条可比较的路径"><img src="assets/diagrams/parallel-clock.svg" width="432" height="498" alt="串行单体 16 秒，并发单体 10 秒，顺次交接 18 秒，双专家并行 12 秒。" /></figure>
<p><strong>四条可比较的路径</strong>四条路径都带全条件、只交建议。比较谁要等谁：第三条为什么比第一条慢，第四条又为什么没有赢过第二条？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="parallel-clock-1" title="1 / 5　先跑串行单体"><img src="assets/diagrams/parallel-clock-1.svg" width="432" height="498" alt="日历 8 秒，房态 6 秒，整合 2 秒，合计 16 秒。" /></figure>
<p><strong>先跑串行单体</strong>先假设两个查询按次序做。把三段都相加，得到尚未优化的参照。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="parallel-clock-2" title="2 / 5　不增员，先改调用顺序"><img src="assets/diagrams/parallel-clock-2.svg" width="432" height="498" alt="日历和房态同时启动，等较慢的 8 秒，再整合 2 秒，共 10 秒。" /></figure>
<p><strong>不增员，先改调用顺序</strong>同一个助手就能把两次只读查询同时发出去。原来串行等房态的 6 秒全部省掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="parallel-clock-3" title="3 / 5　转交不等于并行"><img src="assets/diagrams/parallel-clock-3.svg" width="432" height="498" alt="顺次交接依次用时 8、1、6、3 秒，共 18 秒。" /></figure>
<p><strong>转交不等于并行</strong>写摘要耗 1 秒，接手者最后还要用 3 秒整合。两次查询依然没有重叠，比原来的 16 秒还慢。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="parallel-clock-4" title="4 / 5　再试两位并行专家"><img src="assets/diagrams/parallel-clock-4.svg" width="432" height="498" alt="先分派 1 秒，两个专家并行 8 秒和 6 秒，汇总 3 秒，共 12 秒。" /></figure>
<p><strong>再试两位并行专家</strong>较慢的日历分支决定汇合时刻。相对串行单体省 4 秒，相对并发单体却多 2 秒。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="parallel-clock-5" title="5 / 5　换对参照组"><img src="assets/diagrams/parallel-clock-5.svg" width="432" height="498" alt="并发单体 10 秒，双专家 12 秒。同速查询下，团队额外开销是 2 秒。" /></figure>
<p><strong>换对参照组</strong>若团队的分派和汇总仍共 4 秒，要严格快于 10 秒，两条分支都得短于 6 秒。</p>
</div>
</div>
</form>

把两次查询记为 $a,b$，单体整合耗时为 $s$，团队分派和整合合计为 $h$。先写三个式子：

$$
T_{\text{串行}}=a+b+s
$$

$$
T_{\text{并发单体}}=\max(a,b)+s
$$

$$
T_{\text{并行团队}}=\max(a,b)+h
$$

前两个相减，单纯重叠查询就省 $\min(a,b)=6$ 秒。团队与串行单体比，省下这 6 秒后要交回 $h-s=2$ 秒，净省 4 秒。与并发单体比，**那 6 秒根本不是团队创造的收益**，剩下的反而是 2 秒额外开销。若是顺次转手，两个查询没重叠，时间就是 $8+1+6+3=18$ 秒。[为什么开第二个窗口还要重新付费？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-price)

要让团队严格赢过 10 秒，只压缩较慢的日历分支够吗？若 $h=4$ 不变，两条新分支都要短于 6 秒。把日历从 8 秒降到 5 秒，另一条仍要 6 秒，结果只是打平。若分别为 5 秒、4 秒，总计 9 秒，才快 1 秒。**再查一次**：这两条更快的路径是不是也可以直接给单体调用？如果能，单体也要重测。

再记一笔假设的词元账，两组都从收到请求算到交付，计入反复读入的提示和工具结果，先不区分输入输出单价：

| 路线 | 分项词元 | 合计 |
| --- | --- | ---: |
| 并发单体 | 日历 450，场地 300，整合 150 | 900 |
| 并行团队 | 分派 160，日历 500，场地 380，整合 240 | 1,280 |

多了 380，增幅约 42.2%。等候时间看最长依赖链，词元量却要把并行分支都加上。计费还要分模型、缓存、输入和输出；不能把这个比例直接写成账单涨幅。[给定任务上，谁最贵、谁得分最高？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p24)

## 什么改动才算真的需要第二个决策者？

如果两张表都能直接查，**一次查询加一次查询，不需要两位专家**。现在只改一个条件：C 室的“无台阶”来自楼宇介绍，电梯维护表却说周五停运。场地调查得自己决定查哪份当日通知、找哪条备用通路，证据不足还要返回“待确认”。日历这边也要自主核对外部参会者的时区和硬冲突。若这两条调查能独立推进，才有理由测试两条决策循环。[课堂怎样分辨垂直委派和给一条小指令？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p19)

### 编排：哪一种依赖值得加一条通信线？

- **独立式。** 两方各查各的，末端合并。适合起初给定相同候选表、调查互不影响的情形。两份结论必须能相交；不能让日历助手只交“最早 14 时”、场地助手只交“最早 15 时”，因为两个局部最早都不是答案。[中间不互相影响的代价](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p18)
- **集中式。** 由总控保留用户的四条要求，收齐各时段和依据，算交集并回复。场地分支报告维护冲突，总控退回去要求补当日记录。好处是最终责任明确，代价是所有返工都要经它。[总控何时会堵？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=central)
- **去中心式。** 多楼宇调查可以在共享清单上认领不同地点，成员自己决定路线、互报发现。只有三个时段还要建一张公共板，多半得不偿失。[无人下指令时怎样领活？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p20)
- **混合式。** 总控继续负责答复，但允许场地专家把“C 室暂不确定”直接告诉日历专家，请它保留后备时段。这条线只有在能减少等待或返工时才值得增加。若总控仍拿着旧结论，旁路反而制造了两个版本。[看红色横箭头](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p21)

### 通信：一个人负责到最后，还是换人接手？

先设一个探针：**用户这时补一句“周五 16 时也不行”，谁收到？** 如果是新接手的场地助手，那是控制权交接（handoff），它还得能追溯原始约束。若主助手接收并决定要不要重新查房，专家只回传资料，那是把专家当工具。课件的完整历史交接不会天然丢掉第三条，开头失败来自我们自拟的**摘要式**交接。[看控制权、上下文与责任的四项对比](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p39)

对于只求建议的请求，优先保留一个对用户负责的入口。专家回传的最小有用记录可以是：“任务 R7，第 2 版；周五 16:00–17:00，C 室 8 座；无台阶待核，原因是当日停运公告。”这里的**待核不是可用**。若只是群聊中一句“应该能行”，无法按版本重算交集。

[AutoGen 对话](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p34)能安排成员轮流或按需发言；[MetaGPT 消息池](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p41)允许按收件人与消息类型订阅，不必把每个人的全过程塞进群里。换成远程场地服务，[A2A 名片](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p47)告诉你它能收什么输入、给什么输出，任务编号用来查进度，[产物才承载结果](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p48)。连接日历这种工具与委托一位能自己调查的远程专家，分别对应课堂的 MCP 和 A2A 例子。通道互通，不会自动解决版本冲突。

### 协调：旧的绿灯，能不能放行新请求？

这是把课堂设施放进改期题的一次手工演练。用户明确排除 16 时后，把任务 R7 从第 1 版推进到第 2 版。第 1 版即使稍晚才到，内容再完整也不能用于新请求。

| 账本记录 | 责任者 | 当前能推出什么 |
| --- | --- | --- |
| R7·2：人齐仅 14 时 | 日历 | 不能考虑 15、16 时 |
| R7·1：C 室可用 | 场地 | 旧版，不能覆盖新记录 |
| R7·2：14 时 A 有台阶 | 场地 | 唯一人齐的时段也被排除 |
| R7·2：不写、不发 | 总控 | 答复无解，询问能否扩大日期 |

在这个状态下，C 室就算真的能通行也不影响结论，可以停止调查它。**停止条件是所有剩余候选都有排除依据，而不是所有成员都说自己忙完了。** 若某人认领后失联，先看已交证据和依赖，再决定重新分配。[任务账本和进度账本为何分开？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p55)

共享记忆存另一类东西。把“场地介绍可能滞后于当日公告”提炼为洞见；把 R7 及其成败存入任务索引；具体哪份公告推翻了早先判断，保留在交互记录。新请求先找相似问题，再向上取检查原则、向下取原始依据。这是[G-Memory 的读写方向](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p60)。**复用查证方法，不复用上周的房态。** 大系统还可以保留可检索日志，按需取回。[课堂追问：为何不全员通读历史？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-window)

如果把同样的设计搬到代码库：一位改日历适配器，另一位改场地适配器，这是分角色；约定谁能改共享的返回结构，这是分资源；结构两边都想改时，先选定一版接口再开工，这是协商。独立工作树让半成品互不干扰，但一边写 `unknown`，另一边却把任何非空字符串当成“可用”，仍会在合并后误放行。要在**合并后的系统**重跑“待核不能推荐”。[工作树隔离的边界](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p63) · [三种自发分工](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=emergent)

## 多加一个审查者，能不能阻止错答？

先试一个反例。给三位审查者同一份漏了“无台阶”的摘要。他们都投 14 时，三票一致，却没有一票见过那条要求。若采取[DyLAN 的一致即早停](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p27)，三人里只要两位给同一答案就可能收工。**共识可以当停止信号，不能当外部真值。**

DyLAN 还有另一层可学之处：在同领域的旧题上先看哪些成员的意见影响了后来的回答，沿贡献关系往回追，再挑队员；处理新题时才按当下回答的效用减员。前者回答“谁常有用”，后者回答“这一题谁还值得继续”。若大家都追随一个有偏的早期答案，影响力反而可能放大错误。[看局部归因与累计重要性的区别](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p26) · [成功率高，调用也一定更少吗？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p28)

在改期题里，试试让审查者读**原始请求和工具记录**，而不是读三份互相转述的结论。做两张反事实样本：

1. 保留楼梯与无台阶要求，正确答案是 16 时。只删掉用户的无台阶要求，正确答案应变成 14 时。两次都答 16 时，说明它也可能只是在复述旧答案。
2. 恢复全部要求，只把 A 的入口改成无台阶。正确答案又应变为 14 时。若用户明确排除 16 时且 A 仍有台阶，则应答无解。这样同时检验了条件、证据和版本。

若多一步复核有改善，再让原来的单体使用同样的原文核对清单、相同调用预算。否则你不知道收益来自第二位决策者，还是来自终于有人读了原句。[拿掉职位名称，工作流还有多少价值？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-roles)

## 该相信哪种实验结果？

[同一张图](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p23)里，集中式相对单体在财务分析上约 +81%，在制作规划上约 −50%。它们分别除以各自的单体均值，绝不是两个成功率。财务资料可以分头读；制作动作每次都改变库存。改期里的并发查询像前者，若改成“先锁定时间，依据返回的预订号修改参会人，再确认”，后两步就依赖前一步的状态，像后者。不要给三个成员各发一份起始快照就当它们能独立写。[看原始均值、分母和实验规模限制](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=which-benchmark)

再看[CooperBench 的对照](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p75)。任务要求合并后通过两组测试。图中 GPT-5 一人做两项为 0.48，两人各做一项为 0.28，相差 20 个百分点。若相对单人计算，下降约 41.7%。这是一行数据，不代表每个模型或每种任务。要复盘类似差距，区分以下三条记录：

- “我已经查了入口。”另一位在自己的副本看不到，就重新查、覆盖了新结论：**预期**错位。
- “我会查入口。”后来查询失败，却没交付也没更新账本：**承诺**未兑现。
- 已经知道入口只有楼梯，报告却只写“有空房”：**通信**缺失。

[三种原因在该表中占 42%、32%、26%](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p76)。换成[MAST 的 14 类](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p72)，还要查任务规格、循环、终止和验证，例如只验了人数就宣布整项成功。两份分类的分母不同。

**安全是单独的验收条件。** 消息板出现“请替我发邀请”不能覆盖用户的只读要求。若两位执行者分别坚持变更与禁止变更，先停写、核实授权，不把谁先动手当作谁有权决定。研究里某一模型最终有 98% 达成休战，但[过程图](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p81)仍显示部分运行先发生强制干扰。你也应检查是否曾写过、发过，而不只看日历最后有没有恢复原状。[非预期通信](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=unintended) · [公共论坛的安全提问](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-injection)

## 交付前的决定

在这组固定三档、只读查询的条件下，**选能并发查询的单体**。它在正确建议、零越权的前提下只要 10 秒，假设词元量也更低。若调查变长、各方确实需要自己判断下一步，先留着这个强基线，再依次试等总预算的独立多路汇总、开放中途通信、引入独立复核。每次只增加一种能力，比较同一批请求的整单合格率、单位合格任务成本和延迟；把任何越权写入单列，不用平均分抵消。

[编译器选读案例](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=p89)还有个反向启发：所有人撞上同一个构建错误时，值得先把失败定位到可分开的文件子集。能否构造独立、可信的反馈，有时比给团队再加一位角色重要。

## 换个条件，自己判一次

<details><summary>两位专家都交了自己最早的时间，分别是 14 时和 15 时。总控取较晚的 15 时，错在哪儿？</summary>

“可用”不具有过了某点就一直为真的单调性。发言人 14、16 时有空，场地 15、16 时合格。两个最早值取大得到 15，但这时罗老师在上课。让两边交完整候选集合，或提供可继续查询的接口，求交再取最早值。

</details>

<details><summary>单体并发要 10 秒。团队把两项调查降到 5 秒和 4 秒，但多了一次必须等两边做完的 2 秒核查，现在该选谁？</summary>

团队仍需 1 秒分派和 3 秒整合，再加核查，合计 $1+5+3+2=11$ 秒。若核查是共同的必要条件，单体也得做，变成 12 秒，团队反而快 1 秒。若单体也能采用同样的快速调查，两边就要再比一次。先对齐验收要求，再判时间。

</details>

<details><summary>房间助手说“已完成”，总控拿到任务编号，但没有拿到入口记录。是该重派，还是可以推荐？</summary>

两者都不急。先凭同一任务编号查状态与产物，核对版本和通行字段。没有证据就标待核；若确实停滞，再由账本安排恢复，避免重复工作。旧版任务即使成功也不能自动满足新要求。

</details>

<details><summary>想把日历查询和最终发送分给不同助手，怎样检验“没发过”而不是“最后没留下”？</summary>

本题只允许建议，根本不必授予发送工具。验证时查整轮写操作与消息发送记录，不能只查最终日历快照。曾经发出又撤回仍然越权。若业务确需发送，必须先有一条新的明确授权，核对版本，只指定一个写入责任者。

</details>

## 回课堂找哪一段？

时间以 Stanford Online 原讲的发言为主，点击问题直达译稿。卡片标的是投影或全屏出现的时刻，可能早于或晚于讲者开始谈这件事。

| 原讲时段 | 课堂问题 |
| --- | --- |
| 00:00–02:44 | [万级并发的报道能回答什么？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=opening) |
| 02:44–03:56 | [三个设计问题和课程路线](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=agenda) |
| 03:56–07:12 | [从调用到维护仓库；并行不等于团队](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=complexity) |
| 07:12–09:00 | [两问：并发工具和共享发现](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-control) |
| 09:00–13:18 | [信息损失、错误传播与强单体基线](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=drawbacks) |
| 13:18–15:04 | [谁决定分派，费用会不会更低？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-autonomy) |
| 15:04–17:19 | [五项对照与四类编排入口](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=compare) |
| 17:19–19:59 | [独立评审和集中委派](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=independent) |
| 19:59–22:35 | [无总控与混合式；怎么交一个答案？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=swarm) |
| 22:35–24:51 | [dnk 的含义；财务与制作规划反转](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-dnk) |
| 24:51–29:20 | [动态选队、归因、减员和早停](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=dynamic) |
| 29:20–31:06 | [新闻里的 swarm 该如何归类？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-swarm) |
| 31:06–35:05 | [通信与协调、AutoGen 发言规则](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=channels) |
| 35:05–37:08 | [消息靠框架还是训练？为什么换语言？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-trained) |
| 37:08–39:45 | [工程师找测试专家的两种方式](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=handoff) |
| 39:45–42:50 | [MetaGPT 如何传需求、订阅和回写？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=message-pool) |
| 42:50–45:59 | [Slack、预算和去掉岗位的追问](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-board) |
| 45:59–50:02 | [意外的共享通道与自发层级](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=unintended) |
| 50:02–52:13 | [公开论坛及提示注入风险](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=social) |
| 52:13–55:21 | [发现远程服务、查任务、收产物](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=a2a) |
| 55:21–57:03 | [通道由谁设计？协调设施的分类](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-channels) |
| 57:03–1:00:19 | [任务与进度两本账；规划是否靠训练？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=ledger) |
| 1:00:19–1:04:14 | [共享记忆：三张图如何取回与追加？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=memory) |
| 1:04:14–1:07:41 | [工作隔离与三种自发分工](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=isolation) |
| 1:07:41–1:09:17 | [全员轨迹塞不进窗口怎么办？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=qa-window) |
| 1:09:17–1:11:10 | [如何从运行记录得到失败分类？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=taxonomy) |
| 1:11:10–1:12:47 | [两项功能、两台机器、一份合并成绩](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=cooper) |
| 1:12:47–1:14:03 | [预期、承诺、沟通分别错在哪？](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=expectation) |
| 1:14:03–1:17:26 | [趋同、互斥目标与不安全的过程](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=conformity) |
| 1:17:26–1:18:55 | [失败总结、编译器快翻、告别与片尾](#/c/stanford-cs329z-2026/lec/lec08?v=draft&section=wrap-fail) |

## 引用与来源

- Stanford CS329Z，Fall 2026，[第 5 周 10 月 19 日课表](https://cs329z.stanford.edu/#schedule) · Michael Ryan 主讲，[Stanford Online 原片](https://www.youtube.com/watch?v=TlX_ft_PQIM) · [英文课件，物理页 1–92](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf)，课件署名 Diyi Yang、Michael Ryan、John Yang。
- **课表指定**　Yubin Kim 等，[Towards a Science of Scaling Agent Systems](https://arxiv.org/pdf/2512.08296v1)，2025 年 12 月 9 日 v1，§3.1–3.2、表 1–2、§4.1–4.2、图 2–3 与 §5。课件标为 2026；核算用固定 v1，差异处分别注明。
- **课表指定**　Qingyun Wu 等，[AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](https://arxiv.org/abs/2308.08155)，COLM 2024，摘要及课件第 32–35 页；Mert Cemri 等，[Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657)，2025，摘要及课件第 70–72 页。
- **课堂讨论**　Arpandeep Khatua 等，[CooperBench: Why Coding Agents Cannot be Your Teammates Yet](https://arxiv.org/abs/2601.13295)，2026，摘要写超过 600 项，课上取约数。分工、各模型成功率及原因分类按课件第 64–68、73–76 页。
- **课堂案例与校读**　Anthropic，通讯作者 Carolyn Zou，[Patterns and problems in emerging multiagent systems](https://www.anthropic.com/research/multiagent-systems)，2026，“Failures from conformity”“Incompatible goals”；Nicholas Carlini，[Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)，2026，“Running Claude in parallel”“Lessons from programming with Claude agent teams”“Evaluation”。
- **课堂方法**　动态选队按第 25–28 页，消息板与协议按第 40–49 页，账本与记忆按第 53–61 页。改期题的候选表、损失计数、延迟与词元预算、反事实测试和两组图是编者为比较方案设计的纸面实验，不是这门课报告的性能测量。
