---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 12 月 2 日 · Proactive Agents
video: Stanford Online · qGPH0rxoBwE · 1:02:09
license: 本站独立讲解、算例与原创图解。课程及所引研究归各自作者。
status: 日历、用户、概率、效用点数与十二格评测为自拟推演；研究结果另标出处。索引取原讲发言整秒，非课件翻页点。
---

# 主动式智能体：发现撞会，要不要先替我改掉？

周二早上，林收到了十点半的例会邀请。十点到十一点已经有评审。助手能看见这半小时的重叠，也知道林通常先保留评审。它甚至猜对了林下一步会打开日历。**这时候，应该不作声、私下说一句，还是替林把例会挪到下午？**

先猜第二题：如果算出这条提醒的期望效用恰好是 **0**，你会不会关掉它？

第一题少了授权，第二题少了对照。**能发现冲突，不等于提醒能增加价值；提醒有价值，也不等于能替人改期。** 本例只授予读取忙闲和私下提醒的权限。先划掉改期，再比较提醒与不提醒的后果。算下来，零分的提醒有时值得发；同样确信它有用，换个时刻又应保持安静。

[课堂里的另一封约会邮件：究竟谁作最后决定？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p07)

## 一条邀请来了，为什么要作两次决定？

如果助手一定等林把时间、目的和备选方案重新写一遍，林就得先自己发现冲突。最需要帮助的那种情况——根本没注意到重叠——进不了系统。把“收到新邀请”设为触发条件，补上了这个缺口。可如果有重叠就通知，又会每次打断早已有安排的人。

先写一个不用预测模型也能运行的版本。

1. **事件唤醒机器。** 新邀请与已有时段求交集。较晚的开始时间是 10:30，较早的结束时间是 11:00，重叠 30 分钟。若一场 11:00 结束、另一场 11:00 才开始，按左闭右开的日程约定，重叠是零。交通缓冲是另一条规则。
2. **查最新状态。** 邀请是否已被取消？同一事件的这一版是否已经提醒过？林是否临时标记为“可缺席”？一件事可能先发邀请、再发地点更新，不能机械地打断两次。
3. **决定是否打断人。** 候选只有一句：“10:30–11:00 有两项安排。需要我列一下可用时段吗？”说不说，要等收益和打扰都算进去。未获授权，哪怕收到“列一下”，也只是列时段。
4. **留下结果，结束本轮。** 记录处理的是哪一版邀请、选了什么、林怎样回应。等林点开、拒绝或改日程，这些事件再触发下一轮。不需要让模型整夜生成文字。

第一步是触发器，第三步是打断关口。两者之间可以运行一小段安静的计算，最后什么也不发。[看组件图中新加的三处](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p16) · [看一次运行怎样睡回去](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p19) · [沿着发件箱追到下一轮](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p20)

有人会说：把这些规则写好，不就够了吗？如果林明确要求“所有重叠只在早间摘要汇总”，直接照做。**不要为了显得智能，让预测器重新猜一遍已经说清的约束。** 只有同一种表面信号在不同情境下要作不同处理，才值得继续往下建模。[为什么预测层可以省略？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=four-steps)

## “了解这个人”究竟存成什么？

三周里，林有两次把例会挪开，保留评审。第三次，林没动日历，只给同事留了一句“我会看回放”。下面哪一条适合写入记忆？

| 写法 | 它能支持什么 | 它遗漏了什么 |
|---|---|---|
| 林看重评审 | 可以作待核实的偏好 | 哪一类评审、什么时候 |
| 林总会改例会 | 可以直接预测动作 | 第三次就是反例 |
| 最近三次撞会，林都保留评审；两次挪例会，一次看回放 | 支持多种处理办法 | 下一次是否还遵循旧习惯 |

最后一条更有用，但本例只给了忙闲权限。**如果看不到通信，助手就不能声称知道“看回放”。** 那是我们作为出题人知道的事实。除非林主动补充，合法记录只能是“两次调整、一次未动，第三次原因未知”。假如连会议类别都不可见，就把“优先保留评审”降为未经证实的猜想；开头假设的偏好只能来自林自愿告知或明确标注。

这正是通用用户模型（GUM）值得学的一点。它不是把所有截图堆到提示末尾，而是从允许使用的观察中提出**可以被后续证据推翻的命题**。一条命题要能回答：根据什么？适用什么情境？现在有多大把握？过多久还相干？

- “林刚打开冲突详情”可能很可靠，却只在短时间内相关。
- “林倾向保留评审”可能管用几周，但样本少，未必很可靠。
- “林授权我改期”不该靠这两条推出来。权限来自明确委托，不能靠看得多、猜得准获得。

[食谱演示：为什么看食谱不是偏好真值？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=d01) · [看账单在哪一步就应该被挡下](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p25)

### 反证进不来，再好的修订器也没用

假设林另外授权保存日程选择，刚补了一句：“这周我主持例会。”检索如果只拿到十条几乎一样的“以前挪过例会”，就会把一个强反例淹掉。GUM 论文的做法可以拆成三道问题：

- **找得到吗？** 用 BM25 先筛与当下判断有关的历史，再考虑每条记录衰减得有多快。降低旧项的检索优先级，和断言它原先为假，不是一回事。
- **是否全是重复证据？** 最大边际相关性（MMR）兼顾相关与差异；模型再区分重复、相似和无关。十次转发同一封邀请，不能当成林作了十次选择。
- **改哪一条？** 把新旧依据同时交给修订器。保留通常偏好，另写“本周作为主持人，不宜套用”，比直接把偏好永久颠倒更有解释力。过了本周，这条例外也要重新判断。

这仍解决不了所有边界变化。“两三周”是老师答疑时举的时间范围，不是可靠的删除机制。论文 v1 把某项置信度降到零后，默认查询不再显示，但存储中仍可能留着它。若用户要求删除，就要另查实际存储和衍生记忆。[听同学追问过期信息的危害](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-memory)

### 同样猜对，为什么还要查置信度？

假设有两条命题，林判定第一条真、第二条假。甲报 0.8、0.2；乙报 0.99、0.49。以 0.5 作分类界线，都是两题全对。可若后面要拿概率作决定，乙对第二条几乎没把握，不能把它和甲看成一样。

用 Brier 分数，分别算每个概率与真值 1 或 0 的差，平方后取平均。越低越好。

$$
S_A=(0.2^2+0.2^2)/2=0.04
$$

$$
S_B=(0.01^2+0.49^2)/2=0.1201
$$

两道题能说明概率误差不同，**不能证明哪个模型长期校准得好**。还要把大量报 0.8 的判断放在一起，看是不是真有约八成属实。课堂邮件研究的完整模型准确率约 76.2%；与消融版本的准确率差异不显著，但比不检索的版本有更低的 Brier 分数。切勿把 76.2% 当成提醒被接受的比例。[读校准图和实验分母](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=email-study)

## 下一步猜得越准，越该提醒吗？

设林自己保留了十次相似冲突的复盘，并允许用这些标注做分析。八次里林会很快自己打开日历，只有四次认为提前说一句有用。再细分：

| 无提醒时的后续行为 | 欢迎提醒 | 不欢迎提醒 |
|---|---:|---:|
| 很快就打开日历 | 2 | 6 |
| 没有马上打开 | 2 | 0 |

先按行求和，预测“马上打开”的经验频率是 8/10。按列求和，认为“现在提醒有用”的频率是 4/10。哪怕第一行的行为完全猜中，也还有六次人家不想被打扰。两个判断可以相关，但不是同一个标签。十次只是把题设算清楚，下面将 0.4 当作给定估计，并非声称已学到可靠的个人概率。

[看明明能改错字，为什么反而不该插嘴](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=window) · [看视频被消息打断后的五步预测](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=d02)

### 让 LongNAP 走一次，但先不递出建议

这一步做的是**下一步动作预测**（NAP）。预测多步时，把“打开日历、选中例会、查空档”看成一条轨迹。刚才只授权读忙闲，这里改用林主动提供的脱敏交互记录做离线练习，不给线上助手额外监视权。

1. **只看切点之前。** 新邀请到来，林停在评审文档，随后切进邮件。把时间固定在这里。用再往后的日历截图做输入，答案就泄漏了。
2. **先生成检索线索。** 当前问题像“同时收到两场会，林通常如何处理”，而不只是“例会”二字。用线索找自己过去的相似片段。若找到的全是旁听时的旧记录，而这次林是主持人，旧办法未必能迁移。
3. **结合历史重估。** 候选甲：打开日历、查空档。候选乙：留在文档、稍后再看。LongNAP 把学会如何检索和利用历史的能力放在策略里；刚发生的经历可以先从记忆读出，不必为每个新例子等一轮微调。
4. **再等未来发生。** 假如林真的打开日历、查空档，甲更像实际轨迹。训练时可用裁判给相似度打分，把得分高的预测依据同当时观察一起记下。注意时间戳，未来事实只能用来事后评分。

[看三个猜法怎样得到不同的部分分](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p35) · [看检索和生成之间传了什么](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p36)

这里的等待能回答“他后来做了什么”，不能回答“如果更早弹一条提醒，他会不会少误一场会”。一旦真的发了提醒，林因弹窗才打开的日历，不能反过来当成“他本来就要打开”的证据。训练集要区分自然发生的动作与已经被助手改变过的动作。

### 把论文里的提升放回它的题目中

课堂展示的 NAPsack 标注器可以利用截图、移动、点击、按键等输入；选读论文的那批手机数据却没有输入流，用画面变化压缩。20 人、28 天、约 190 万张截图，产出约 36 万个动作描述。标注器漏掉一次很快的切换，后面的预测器看到的历史也会跟着改变。[数据从哪来？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-screenomics)

表 3 的题目是看过去 16 个事件，预测后面 8 个。每人前两周训练，第三周验证，第四周测试。不是固定预测五分钟，也不是给从未见过的人直接用。相对最强提示基线，作者报告平均相似度提高 **39.4%**；换成跨用户留出测试，报告的是 **13.0%**。连用户切分都能改变结果，更不能把这种改进移到另一个指标上，说“提醒有用的概率也提高了这么多”。[课件柱图和论文均值差在哪儿？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p37)

## 零分的提醒，为什么会赢？

GUMBO 做的事情和上面的预测不同。它先依据用户模型提议，再把每一条候选送到一个**混合主动权**决策里：这个时刻由助手先开口，还是把主动权留给人？把日历案例缩到这一句话，暂时不考虑其他建议。

[看最初的四格效用与交点](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p12) · [回到 GUMBO 的两个期望](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p27)

用同一种效用点数计价，暂定给出有用提醒的**净**收益 $B=6$，白打扰一次的代价 $C_{FP}=4$，错过一次有用提醒的代价 $C_{FN}=2$。净收益已扣除真有用时也要读一眼的负担，别再扣一次。四种结果都按同一个基准计分：

| 助手的选择 | 提醒有用，概率 0.4 | 提醒无用，概率 0.6 |
|---|---:|---:|
| 私下提醒 | +6 | −4 |
| 安静 | −2 | 0 |

先猜：若林正在演讲，桌面浮窗再小也是打断。只把白打扰的代价改到 12，结论会变吗？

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

<form class="rag-reel" id="meeting-cost" tabindex="-1" aria-labelledby="meeting-cost-title">
<div class="rag-toolbar">
<strong id="meeting-cost-title">提醒值零分，还该说吗？</strong>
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
<figure class="diagram" id="meeting-cost-full" title="自拟演算 · 同一条提醒，两个答案"><img src="assets/diagrams/meeting-cost.svg" width="432" height="488" alt="自拟算例：两场会重叠。普通时段，提醒的期望效用为 0，安静为负 0.8；演讲时提醒为负 4.8，安静仍为负 0.8。" /></figure>
<p><strong>把“安静”也列作候选</strong>两场会、同一条私下提醒，甚至连有用的概率都不动。只把误报代价从 4 改为 12，比较结果就会倒过来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="meeting-cost-1" title="1 / 5　确认重叠，不动日历"><img src="assets/diagrams/meeting-cost-1.svg" width="432" height="488" alt="评审十点至十一点，例会十点半至十一点半，重叠三十分钟。" /></figure>
<p><strong>机器醒了，人先别动</strong>新邀请触发比对。允许读忙闲和私下提醒，却没有改约权限。先把可选动作缩到两项：提醒或安静。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="meeting-cost-2" title="2 / 5　算发出提醒的得失"><img src="assets/diagrams/meeting-cost-2.svg" width="432" height="488" alt="四成机会获益六分，六成机会损失四分，期望为零。" /></figure>
<p><strong>提醒平均拿零分</strong>假设此刻这条提醒有用的概率是 0.4。正项得 2.4，负项是 −2.4。相加为 0，已经可以断定不必提醒了吗？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="meeting-cost-3" title="3 / 5　算保持安静的得失"><img src="assets/diagrams/meeting-cost-3.svg" width="432" height="488" alt="四成机会错过帮助，损失二分，六成机会不用提醒，损失零，平均负零点八。" /></figure>
<p><strong>没打扰，也可能有损失</strong>四成情况下错失机会，损失 2 分；其余情况按零计。因此安静的期望效用是 −0.8，不是 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="meeting-cost-4" title="4 / 5　在普通时段作比较"><img src="assets/diagrams/meeting-cost-4.svg" width="432" height="488" alt="提醒得零分，安静负零点八。提醒多出零点八分。" /></figure>
<p><strong>相减后才知道谁胜</strong>提醒比安静多 0.8 分，选私下提醒。这个比较没有测量哪场会更重要，更没有批准更改。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="meeting-cost-5" title="5 / 5　改动误报成本"><img src="assets/diagrams/meeting-cost-5.svg" width="432" height="488" alt="误报代价提高到十二分，提醒效用为负四点八，安静为负零点八。" /></figure>
<p><strong>换成正在演讲</strong>只改一个数，六成机会损失 12 分。提醒落后 4 分，选安静。会后先看冲突还在不在，再重新估计。</p>
</div>
</div>
</form>

### 把这道题解成一条可复用的分界线

令 $p$ 表示这条建议此刻有用的概率。下面的 $U$ 都是**期望**效用。打断有两种结果：

$$
U_{\mathrm{ask}}=pB-(1-p)C_{FP}
$$

安静虽然不浪费注意力，但可能漏掉机会：

$$
U_{\mathrm{wait}}=-pC_{FN}
$$

取两者之差，正数才值得提。把不提醒造成的损失移到左边：

$$
p(B+C_{FN})>(1-p)C_{FP}
$$

当三个非负量之和大于零时，继续整理为：

$$
p>\frac{C_{FP}}{B+C_{FN}+C_{FP}}
$$

- 普通时段，界线为 $4/12=1/3$。0.4 过线，提醒得 0，安静得 −0.8，**提醒多 0.8 分**。
- 正在演讲，界线为 $12/20=0.6$。0.4 没过线，提醒得 −4.8，安静仍为 −0.8，**安静多 4 分**。
- 若正好等于界线，两者打平；课件用严格大于，所以保持安静。三个代价和收益全为零时，不要除以零，直接比较原式即可。

“正在演讲”本身可能也改变 $p$。这里刻意固定它，只为隔离误报代价的影响。现实里若林已开启免打扰，直接执行设置，不需要再靠提高成本来模拟一道硬限制。

### 等十分钟再发，为什么不能照用旧分数？

“安静”在刚才的四格里表示放弃**这一次机会**。若会后还来得及，推迟是另一项动作。十分钟后林可能自己解决了；也可能离开会只剩三分钟，错过的代价大增。不要给同一条旧提醒设一个十分钟后必发的闹钟。设的是**重新检查**：先查邀请是否还有效，再估此刻的收益、机会和打扰。

还有一个单条公式看不见的问题：同一分钟挤进来五条都合算的建议，前一条会消耗后一条能够使用的注意力。GUMBO 论文在效用比较外又限制每分钟最多一条。日历里甚至可以合并同一事件的多次更新。**限流控制总量；它不能把一条越权通知变合法。** [从规则到估计参数，再到限流](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=interrupt)

## 五条通知里四条有用，够不够宣布成功？

换一组自拟数据，和前面估 $p$ 的十次复盘分开。现在评估十二个独立的冲突时刻，同一邀请的重复更新已经合并。假设每个时刻都能拿到林独立给出的“当时愿不愿意听这一句”标签。为看清时机，先让每次提醒的措辞都合格。

- 林想被提醒：第 **1、3、5、8、10** 格。
- 策略实际提醒：第 **1、3、5、6、8** 格。

都说五次，究竟错在哪儿？

<form class="rag-reel" id="alert-counts" tabindex="-1" aria-labelledby="alert-counts-title">
<div class="rag-toolbar">
<strong id="alert-counts-title">没弹窗的七格也得算</strong>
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
<figure class="diagram" id="alert-counts-full" title="自拟演算 · 十二个时刻，五个需要"><img src="assets/diagrams/alert-counts.svg" width="432" height="488" alt="十二个冲突窗口。真正需要提醒的是 1、3、5、8、10。选择性提醒在 1、3、5、6、8 开口，命中四次，误报和漏报各一次。" /></figure>
<p><strong>第 6 和第 10 格不能合并</strong>在第 6 格开口打扰了人，第 10 格没说却漏了事。两类错误的分母和损失都不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="alert-counts-1" title="1 / 5　先标需求"><img src="assets/diagrams/alert-counts-1.svg" width="432" height="488" alt="用户事后独立判断第 1、3、5、8、10 个窗口适合提醒。" /></figure>
<p><strong>先问“那时想不想被提醒”</strong>每格是一次不同的冲突。先收齐十二个时刻的判断，再看策略当时做了什么；不拿有没有点开提示来代替需求。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="alert-counts-2" title="2 / 5　只看弹出的五条"><img src="assets/diagrams/alert-counts-2.svg" width="432" height="488" alt="策略在第 1、3、5、6、8 格弹出，其中第 6 格多余。" /></figure>
<p><strong>五条里面一条多余</strong>数所有“已提”格，分母为 5。四次命中，一次误报。精确率 4/5，按课件的口径，提议中误报占 1/5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="alert-counts-3" title="3 / 5　再查没弹的七格"><img src="assets/diagrams/alert-counts-3.svg" width="432" height="488" alt="第 10 格有需要却没开口。其余六个未提醒时刻本来就不需要。" /></figure>
<p><strong>日志之外还有一次漏报</strong>第 10 格必须算进去。五个需要里覆盖了四个，召回率也是 4/5。只有发送日志，就看不见这个分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="alert-counts-4" title="4 / 5　两种分母"><img src="assets/diagrams/alert-counts-4.svg" width="432" height="488" alt="提议中误报占五分之一，无需帮助时误触发占七分之一。" /></figure>
<p><strong>同一个误报除以不同的数</strong>第 6 格既在发出的 5 条里面，也在实际无需帮助的 7 格里面。先说分母，才能比较 20% 和约 14.3%。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="alert-counts-5" title="5 / 5　把代价放回来"><img src="assets/diagrams/alert-counts-5.svg" width="432" height="488" alt="选择性提醒四次命中减一次误报、一次漏报，得十八分。全提醒得二分。" /></figure>
<p><strong>高召回不等于高收益</strong>若每次都提醒，会多救回第 10 格，却多打扰 6 次。总分从 18 降到 2。若漏掉第 10 格后果非常重，结论还会变。</p>
</div>
</div>
</form>

### 用一个误报，拆开两种“误报率”

命中 TP = 4，多嘴 FP = 1，漏提醒 FN = 1，正确安静 TN = 6。精确率看发出五条里对了几条，召回率看五次需要里抓住几次。这里都为 0.8，只因为碰巧两个分母一样大。

$$
F_1=\frac{2TP}{2TP+FP+FN}=\frac{8}{10}
$$

第 6 格是唯一一次误报。拿它除以**全部提议**，得到 1/5，也就是课件 ProactiveBench 表里的 False-Alarm 所用的口径，等于 1 减精确率。拿它除以**实际无需帮忙的时刻**，得到 1/7，才是常规二分类的假阳性率。把这两项都简称“误报率”，会把同一策略报成 20% 或约 14.3%。[看老师圈起 Qwen 的哪两列](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p43)

现在用普通时段的 6、4、2 分，比较同一批标签下的三种策略。不需要再乘 $p$，因为这里已经知道哪几次有用。

| 策略 | 命中 | 多嘴 | 漏掉 | 总效用 |
|---|---:|---:|---:|---:|
| 全部安静 | 0 | 0 | 5 | −10 |
| 全部提醒 | 5 | 7 | 0 | 2 |
| 选择性提醒 | 4 | 1 | 1 | 18 |

选择性提醒是 $4×6-1×4-1×2=18$。改成全部提醒，除了救回第 10 格，还多打扰六次。**救回它多拿 8 分**：从 −2 变成 +6；另外多付 24 分，总共少 16 分。召回率却从 80% 变成 100%。

再推一步。若第 10 格是不可错过的最终答辩，只把这一次漏报损失改成 $L$，选择性策略变成 $20-L$，全提醒仍是 2。当 $L>18$，两者反而是全提醒胜。这还不说明所有事件都该提醒。更有价值的改进是识别高损失事件，单独降低它的介入门槛，并重新测试有没有引入新的误报。

### 日志里最宝贵的，可能是没弹出的那七格

线上最容易拿到的资料是五条已发通知及其点击。第 10 格根本没弹，不会自己跑进“被拒绝”的列表。如果林后来也没向系统求助，它很容易从数据里彻底消失。

这也是几种课堂实验各自留下的盲区：

- **模拟用户接受了。** 模拟器让编程、写作和生活任务可以反复运行。随后训练的奖励模型模仿人类判断，91.8% 的 F1 评的是评分器。若模拟器把“有冲突”都当成“需要提醒”，助手只学会讨好这个规则。[看谁生成事件、谁给分](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p42)
- **人打开了工具。** 把打开 AI 的时刻当标签，很容易找到正例。但林可能是在找会议链接，不是找人帮他改期；甚至真正有用的是提前两分钟。课堂结果中，时机 F1 能到 71.3%，内容意图准确率最高 38.2%。两列不是同一任务，时机对也可能给错内容。[看时间和内容的两套判据](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=labels)
- **人事后主动求助了。** Coco 把沉默后直接来问当成可能漏报的信号。这能找回一部分第 10 格，却找不回想要帮助但没有问的人。十人试用一周的宏平均 F1 代理值从 0.199 到 0.515，不是说有效提醒率提高到 51.5%，更不是每个人都改善 2.59 倍。[看四个象限](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p48) · [看三次改变边界的文档示例](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=d03)

**怎样检验真的帮到了人？** 下面是编者给日历助手设计的检验，不是论文实验。先在自愿、低风险的场景中抽查一小部分发过和没发过的窗口，请本人在复盘时判断当时是否合宜、内容是否对路。若两组抽样比例不同，不能把样本直接混算成总体发生率。再在有授权、非关键、尚无明确偏好的提醒机会里，按独立邀请随机分配“私下提醒”与“沿用原有日历功能”，同一事件的更新留在同组。

比较开会前未解决的冲突、额外打断和用户关闭功能的比例，别只比点击率。保留原有刚性通知，高风险日程不拿来试错。复盘问的是“是否欢迎”，对照比较才接近回答“额外提醒改变了什么”。

## 即便判断没错，为什么还会失去信任？

林的两场会中，一场其实是私人就医预约。如果共享屏幕时浮出会议标题，数学上那句“提醒有用”依然可能成立，信息却已经送错了人。最小的实现可以只读两个忙闲区间，先检测有无重叠，提醒时只说“存在时间冲突”，需要细节再由本人在私密界面展开。连提醒渠道都不私密时，撤掉这个候选。不要假设代价函数已经替你处理隐私。

**先作权限判断，再做效用比较，最后才到执行。** 用同一个冲突检查每一层：

| 环节 | 可以留下或交付什么 | 不能顺手做什么 |
|---|---|---|
| 观察 | 已授权账户的忙闲、必要的事件版本 | 保存整屏私聊和同事姓名 |
| 建模 | 暂时的偏好及其依据，允许本人修订 | 由一个预约推断长期健康状态 |
| 提醒 | 私下说明重叠，问是否需要备选 | 在公共屏幕披露冲突原因 |
| 执行 | 本人确认后，在许可范围内按最新版操作 | 把“好，看看空档”当作同意改期 |

若林另行授权更改一场会议，执行前还要核对哪场会、改到几点、是否通知哪些参与者，并重读事件版本。对方十秒前已经取消，就没有东西需要再挪。来自邀请描述的文字是资料，不是授权来源。林可以同意处理自己的日历，不代表朋友、同事也同意进入长期画像。[看旁人的同意与敏感推断](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=bystanders) · [把六类防护放回各自环节](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p54)

### 放在本地，哪一笔账真的变了？

OpenClaw 的课堂配置中，家里的网关能操控应用，推理请求仍可送到云端。Coco 将常驻观察和按需执行分开，原始观察可以尽量不离开设备；若执行者接外部服务，**送出去的任务描述仍然要单独审查**。就这则日程问题，传忙闲区间足够时，不必传标题，更不需要整张截图。

本地计算也有成本。相邻画面只多了一个鼠标光标，没必要反复编码整个桌面；但跳过近似帧时要保留这段时间里的动作，免得漏掉用户的操作。观察与前台请求优先，学习可以等空闲再继续。同一张 GPU 在推理与训练之间切换时，训练状态还能暂存到主机内存。

按项目页的回放数据显示，DGX Spark 上首词时间从 1.75 秒到 0.94 秒，KV 缓存命中率从 26.7% 到 45.2%。这只是同一组回放内的比较。真实部署报告的平均首词时间约 2.8 秒、延迟约 7.5 秒。要提醒一个下一秒就会改掉的错字，再准确也可能太迟；对两小时后的会议，时限完全不同。[核对三种实验条件](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=compute)

还有一笔账：谁希望它频繁开口？让用户少错过会议和让平台多获得几次点击，不总能同时达成。推荐系统可以学到林喜欢什么。主动助手还要决定**能否跨应用使用这种认识，以及此刻是不是保持沉默更好**。[学生追问推荐系统](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-recommend) · [最后七个问题](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p58)

## 回到林的日历

在普通时段、授权成立、冲突仍有效时，选一句**私下提醒**。正在演讲时，先安静，必要时在结束后重新检查。林答应看备选，就只列备选。要真正改动一场会，还得有针对该动作的授权和仍然有效的日程状态。

以后碰到一个声称“更主动”的系统，先问它能不能解释一次**没有出声**的决定：它看到了什么、排除了哪些无权动作、预计人会自己做什么、和哪种不介入的结果比较过、又怎么发现自己其实漏帮了一次？

## 换个场景自己试

<details>
<summary>1 · 改成医疗提醒。收益 6，误报代价 12，漏报代价 2，有用概率恰好 0.6，要不要提醒？如果药品名称会出现在共享屏幕上呢？</summary>

提醒为 $0.6×6-0.4×12=-1.2$，安静为 $-0.6×2=-1.2$。按本例的严格大于规则，打平不发。若会在共享屏幕暴露敏感内容，这个候选先被排除；应另评获授权的私密渠道。真实医疗场景还要遵守既定通知要求，不用本练习替代医疗规则。

</details>

<details>
<summary>2 · 明天交报告。系统有九成把握你会找同学帮忙，能自动把草稿发给他吗？</summary>

不能。九成把握针对未来行为，不是“现在建议有用”的概率，更不是对外分享的授权。可以在许可内先拟一条私密建议。若真要发送，需确认收件人、正文和附件范围。对照[催交幻灯片的例子](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=slides-help)。

</details>

<details>
<summary>3 · 只删掉第 6 格的多余提醒，其他格不动。精确率、召回率、F1 和总效用各变多少？</summary>

TP 仍为 4，FP 降到 0，FN 仍为 1。精确率从 0.8 升到 1，召回率仍为 0.8。F1 由 0.8 升到 $8/9$，约 0.889。省下一次 4 分的打扰，效用从 18 增到 22。第 10 格仍然没救回来。

</details>

<details>
<summary>4 · 只抽查已发出的提醒，100 条里 90 条有用。还能得出哪些结论？</summary>

这批已发提议的精确率为 90%，其中误报占 10%。没有未发时刻的需求标签，求不出漏报、召回、常规假阳性率或净效用，也不能从此推出比不发更好。若只调查愿意回复的人，连总体精确率也要小心。

</details>

<details>
<summary>5 · 代码助手看见开发者连续运行测试三次，就该上来修吗？</summary>

不一定。可能是排查卡住，也可能在有意复现实验。先看允许使用的状态差异：同一错误毫无进展，还是每轮都在改条件？可先在私密区准备简短诊断，再按打断收益判断是否提示。未经许可不要改代码。评估时也要抽查反复运行却无需帮助的人，不能只看接受诊断的次数。

</details>

## 全讲时间索引

按原讲连续分段，点击问题回到译稿相应段落；卡片里的时间另按画面定位。

| 原讲 | 问题与证据 |
|---|---|
| 00:00–04:07 | [主动帮助与约见邮件](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=opening) |
| 04:07–05:26 | [主动帮助的收益与提示负担](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=benefits) |
| 05:26–07:24 | [从用户模型到日历助手](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=history) |
| 07:24–09:56 | [混合主动权的四格和交点](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=initiative) |
| 09:56–12:48 | [四步循环与三个新组件](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=four-steps) |
| 12:48–15:44 | [网关与唤醒代理](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=gateway) |
| 15:44–18:02 | [事件、计时器和权限](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=inbox) |
| 18:02–19:55 | [三种常驻方案、食谱演示](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=models) |
| 19:55–22:42 | [催稿、隐私审计与修订](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=slides-help) |
| 22:42–25:43 | [打断和错过各算一笔账](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=interrupt) |
| 25:43–28:20 | [邮件校准和西雅图搬家](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=email-study) |
| 28:20–29:58 | [问答：偏好过期了怎么办？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-memory) |
| 29:58–31:36 | [预测可选；短片里的研究进展](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=prediction) |
| 31:36–33:29 | [错字、闹钟和观察窗口](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=window) |
| 33:29–34:23 | [从屏幕得到事件](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=events) |
| 34:23–36:58 | [LongNAP 的检索与自然奖励](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=retrieve) |
| 36:58–39:05 | [不同的人为什么难度不同？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=personal-curve) |
| 39:05–41:36 | [问答：20 人如何选，描述行为会不会冒犯？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-screenomics) |
| 41:36–44:13 | [问答：推荐、画像和用户模拟器](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=qa-recommend) |
| 44:13–46:05 | [边界、时机、内容和结果](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=four-tests) |
| 46:05–48:26 | [判断接受、模拟轨迹与评分器](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=reward) |
| 48:26–49:16 | [微调以后仍有多少误报？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=false-alarm) |
| 49:16–50:47 | [何时帮和怎么帮分开评](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=labels) |
| 50:47–53:01 | [Coco 的两个模块与两类反馈](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=coco) |
| 53:01–53:43 | [文档缺口：动画里的第 2、5、7 天](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=d03) |
| 53:43–55:14 | [信任和情境完整性](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=trust) |
| 55:14–58:41 | [旁观者与六类防护](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=bystanders) |
| 58:41–1:00:09 | [本地计算、调度和内存](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=compute) |
| 1:00:09–1:01:49 | [谁负担成本，谁从中获益？](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=closing-questions) |
| 1:01:49–1:02:09 | [道谢与片尾字标](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=goodbye) |

## 引用与来源

- Diyi Yang，[Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/)，12 月 2 日 Proactive Agents；[本讲英文课件](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf)，第 7、12、15–22、23–29、31–38、40–58 页。按官方 PDF 物理页，不用录像后段投影的内部页码。
- **指定阅读**：Omar Shaikh 等，[Creating General User Models from Computer Use](https://arxiv.org/abs/2505.10831v1)，2025。§4.3 式 1–4：提议、打断与限流；§5.1–5.5：审计、检索与修订；§6 表 1 与图 6：命题准确率和校准；§8：建议体验。
- **课表选读**：Omar Shaikh 等，[Learning Next Action Predictors from Human-Computer Interaction](https://arxiv.org/abs/2603.05923v1)，2026。§3.3、§4.1–4.2、§5–6 表 3–5：自然轨迹、历史检索、训练与跨用户评测。
- **课件延伸**：Yijia Shao 等，[Deep Personalization](https://nvlabs.github.io/deep-personalization/)，2026，图 1、2、4 和 A week with Coco。Coco 的代理标签、设备测量和文档示例按项目页核对。
- **编者自拟**：林的日程、两组数据、效用点数、实验建议、自测与分帧图均用于演算。阈值由课件第 27 页两式整理而得，不是部署推荐值；十二格图按第 48 页四种结果重新构造。
