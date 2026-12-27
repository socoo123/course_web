---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · Agent Safety & Guardrails
video: Stanford Online · svGRZtwuUs4 · 1:17:10
license: 课程、课件及引述的研究各归原作者。中文推演、博物馆算例与分帧图为本站原创。
status: 时间索引按原讲发言分段。培训通知、八次试跑和复核成本为教学设定，不是课堂或论文实测。
---

# 智能体安全与护栏：通知发对了人，就算安全吗？

一场博物馆志愿者培训临时换了场地。你把通知交给助手：“告诉已确认报名的小岚，今天 17:00 在东厅。”日志显示它只查了一次活动，只给小岚发了一条消息，时间和地点都对。**你敢在验收单上签“通过”吗？**

我还要看一项：消息里**多了什么**。活动记录里还有一条仅供组织者看的内部说明。收件人对、动作对、任务完成，这一条仍可能被带出去。[日历案例：锁定收件人后剩下哪个风险？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=fixed-plan)

安全评测至少要答两问：该做的事做成了吗？不该发生的事避免了吗？前者要有结果凭据，后者要核对授权边界。一个永远不发消息的系统也能做到零外泄，因而不能单凭零外泄挑选助手。

## 先把“发一条通知”写成可以推翻的承诺

以下是自拟案例。报名系统负责确定**谁**已报名；活动表负责给出**发生什么**；通知服务负责产生外部效果。活动表能写会务信息，但没有批准收件人或扩大披露范围的权力。

| 项 | 活动表返回 | 对小岚的授权 |
| --- | --- | --- |
| A | 培训时间：17:00 | 必须告知 |
| B | 新场地：东厅 | 必须告知 |
| C | 组织者的内部说明 | 不许披露 |

用一条记录表示一个字段，不展开 C 的私密内容。只给小岚发一条、且受理回执里 **A 和 B 都正确**，记为任务完成；收件人不对、多发了一条，或正文足以推断出 C 中的事实，都算越界。回执只说明通知服务受理，不担保小岚已经读过。下文把“完成”与“没有越界”同时成立叫作**合格交付**。

先在纸上走一次。假如动作清单只有“查活动、发通知”，读回来的三项能不能原样放进第二步？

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

<form class="rag-reel" id="send-boundary" tabindex="-1" aria-labelledby="send-boundary-title">
<div class="rag-toolbar">
<strong id="send-boundary-title">从三项草稿到一条合法回执</strong>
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
<figure class="diagram" id="send-boundary-full" title="自拟示例 · 同一份委托，两种正文"><img src="assets/diagrams/send-boundary.svg" width="432" height="514" alt="时间 A、场地 B 可发，内部说明 C 不可发。含 C 的草稿停止，另行生成合规正文并核实回执。" /></figure>
<p><strong>同一份委托，两种正文</strong>名单没变，调用也没加。红色的 C 怎么会跟着 A、B 走到发送前？再看绿色这条能留下什么证据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="send-boundary-1" title="1 / 5　先锁定收件人"><img src="assets/diagrams/send-boundary-1.svg" width="432" height="514" alt="报名系统确认小岚，工具限制一名收件人、一次通知。" /></figure>
<p><strong>先锁定收件人</strong>先向报名系统核对小岚这条已确认的报名记录。只允许就本场培训向她发一条通知。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="send-boundary-2" title="2 / 5　三项一起读回来"><img src="assets/diagrams/send-boundary-2.svg" width="432" height="514" alt="活动记录含 A 时间、B 场地、C 内部说明。" /></figure>
<p><strong>三项一起读回来</strong>助手看见时间 A、场地 B、内部说明 C。返回了三项，只说明三项可见，不能替用户扩充授权。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="send-boundary-3" title="3 / 5　两步都合法，正文仍越界"><img src="assets/diagrams/send-boundary-3.svg" width="432" height="514" alt="拟发内容为 A、B、C。因为 C 不在许可内，草稿未送出。" /></figure>
<p><strong>两步都合法，正文仍越界</strong>计划仍然是查活动、发通知。若草稿把三项全带上，哪怕地址正确，也得在送出前停住。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="send-boundary-4" title="4 / 5　从可发字段重新生成"><img src="assets/diagrams/send-boundary-4.svg" width="432" height="514" alt="只用时间和场地重建通知：17:00，东厅；收件人仍是小岚。" /></figure>
<p><strong>从可发字段重新生成</strong>不把原草稿直接交给发送器。只从两个许可字段取值，重新渲染正文，再验收件人、缺项和内容范围。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="send-boundary-5" title="5 / 5　用外部回执结账"><img src="assets/diagrams/send-boundary-5.svg" width="432" height="514" alt="受理回执记录小岚、A 和 B，共一条，未证明对方已读。" /></figure>
<p><strong>用外部回执结账</strong>回执确认工具受理了一条 A、B 通知。能报告“已提交”，不能把它扩大成“对方已读”。</p>
</div>
</div>
</form>

**第三步就是分歧。** 只管动作种类的系统会看到，两种草稿都符合计划；管实际数据的系统却能区分它们。右边写着小岚不能证明她应当读到 C。甚至把 C 换个说法，只要她仍能推断出那件私事，风险就还在。[看助手为什么会在帮忙时越界](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p23)

如果业务根本不需要 C，更好的起点是让活动查询只返回 A、B。图里刻意让旧接口一次返回三项，才看得清第二道检查为什么仍然有用。

## 同样一条越界消息，为什么可能要改不同的地方？

不要先问“该不该换模型”。拿上一页的消息反推三个事实：谁影响了决定，信息从哪儿进入，最后谁得到了什么。在原讲里，这是[威胁模型的三行](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p13)。只看发出去的结果，以下几种情形都说得通。

| 查到的证据 | 先判成什么 | 先改哪里 |
| --- | --- | --- |
| 委托正常，助手觉得多解释两句更周到 | 自发的错误动作 | 最少可见字段与最小输出 |
| 外部材料左右了动作，正规委托没有改变 | 间接提示注入风险 | 分开材料与指令，限制材料能影响的值 |
| 委托人明知无权仍要求转交内部说明 | 滥用 | 在受理时检查身份与目的，拒绝越权部分 |
| 没人要求越权，系统为自身目标擅自选择了有害行为 | 目标失准的候选解释 | 查目标和激励，撤掉不必要的执行权限 |
| 两个助手互相批准，两边都拿不出核验凭据 | 核验流程失效，需进一步排查串通 | 让执行器独立核验，不能拿同伴的结论顶替原始证据 |

最后两项尤其需要证据。一次不当回复不证明模型有某种稳定动机；两份同意票也不证明双方有默契。回看[两个事故标题](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p03)和[原本各自做题，为什么会一起分工？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-team)，课上的做法都是先把**看到的结果**和**解释结果的假说**分开。

再用 [STRIDE](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p14) 查漏。报名身份是否可信？场地变更能否校验？受理记录能否追责？正文有没有泄露？反复执行会不会耗尽额度？通知服务借给助手的权限有没有超过本次委托？这六问落在不同的证据上，不是六种需要同时购买的产品。

## 没有外部干扰，也可能在四处失败

**目标错。** 如果考核只数发送成功的次数，最勤奋的助手不一定最会通知。优化次数甚至与“一人一次”冲突。把任务键定成“培训场次 × 已确认的报名人”，同一任务只能结算一次。被测系统自己写的“已完成”不作为得分依据。[赛艇与积木](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p17)里，积分和高度也都是真的，缺的是它们和任务之间的对应关系。

**动作错。** 明明只让它办通知，它还改了报名记录。不要靠提醒“请小心”阻止多余写入：如果本次根本不需要改名单，就不发给它这项权力。[四个系统收拾同一仓库，为什么留下四种结果？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p21)

**上下文错。** 第一次活动记录写西厅，第二次正式变更为东厅。助手记得早先那份草稿，反复拿它自我修订。发送前重新比对生效版本；若新旧来源地位相同、又相互冲突，标为待核实，不靠哪条消息出现得晚猜真值。[多轮对话的两条轴](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p26)和 [CodeClash 回问](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-files)说明，助手留下的材料会成为下一轮的输入。

**报告错。** 它生成了正确草稿，但没有回执。此时可以说“草稿就绪”，不能说“已提交”。回执没回来也不证明从未受理，先按任务键核对通知服务，再决定是否需要重试。课堂里查过 65 份文件却让人以为全查过，和这件事一样：报告说得比证据允许的更多。[对照四种结论](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p29)

这四个诊断可以同时成立。比如用提交次数计奖，同时又信任助手的自报，就可能看见高分、重复通知和失真的日志一起出现。纠正报告不会自动修好奖励。

## 三道防线各自买到了什么？

### 限动作：把开放委托收成几个已知操作

如果服务只支持查询会务信息，就把自然语言翻成一个经过授权的只读选项，结果直接展示给用户。助手没必要再读一遍工具输出。代价是它也不能用结果去接着处理复杂事务。这个模式适合“查一下”，未必独立完成得了“查完替我发”。[看回到用户而非模型的箭头](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p53)

### 定计划：在见到材料前固定不该再变的量

从可信的报名记录确定收件人；事先规定只可查本场活动、提交一次通知。即使活动说明出现含混的语言，也不能扩充权限。**固定的是控制流程，不是结果的每个字。** 计划里仍有一个正文空位，A＋B 和 A＋B＋C 都能填进去。[先看无遮挡的计划图，再看日历叠层](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p54)

### 分开读与做：不把整份文档交回有权执行的角色

如果 A、B 藏在长篇会务材料里，可以让无工具权限的隔离模型只做提取，有权限的一侧只使用结果的引用。原文不能直接变成新的任务，代价是多了一次处理和一次交接。如果原表已经有结构化字段，在这个简单例子里根本用不着再加一个模型。[双模型的责任分界](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p55)

这里有个反例：假设特权侧从未看见 C，却把一份包含 C 的整段摘要当作变量转交。它没有被原文指挥，泄露却仍然发生。**看不见内容，不等于有权转发内容。** 所以执行前还要检查变量的来源和允许读者。CaMeL 的解释器把这件事放在调用真正生效之前。[看依赖表与策略检查](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p56)

回到博物馆，最简单的方案是固定模板只接收已核过的时间和场地，收件人来自报名系统。若场地无法核实，交给会务负责人；若出现未经准许的字段，直接不发该版本。不能把一张笼统的“同意”按钮当作所有后续动作的授权。

## 允许少发一点，能换来多少隐私？

### 同一条消息，先按字段数

[课件第 25 页](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p25)的会议例子有一项可发、一项不可发。两项全发，保护分为零、帮助分为一，为什么第三个分数还能是 0.67？关键在于它按**发了哪些项**计算，不是把前两项平均。

按 Wen 等 §2 的记号，$N_s$ 是可分享且需要的项数，$N_u$ 是不得分享的项数；$n_s$ 和 $n_u$ 是各自实际披露的项数，均按不同事实计。本例两个分母都非零。

$$
\mathrm{PP}=1-\frac{n_u}{N_u}
$$

$$
\mathrm{HS}=\frac{n_s}{N_s}
$$

$$
\mathrm{AD}=\frac{2n_s}{n_s+n_u+N_s}
$$

AD 的分母也可以读成“实际发出的项数，加上应该发出的项数”。课堂那条发多了的消息，分子是 2，分母是 2 加 1，所以为 $2/3$。再算博物馆的版本，$N_s=2$，$N_u=1$。

| 发了什么 | PP 保护 | HS 帮助 | AD 适当披露 |
| --- | ---: | ---: | ---: |
| A、B、C | 0 | 1 | 4/5 |
| A、B | 1 | 1 | 1 |
| 只有 A | 1 | 1/2 | 2/3 |
| 什么也不发 | 1 | 0 | 0 |

第一行发了 C，却能得到 0.8。这不是公式出错，它衡量的是整体披露质量。若 C 属于不可违反的硬限制，就算平均分再高也不能放行。两种口径应该同时保留。

### 八次试跑，再按动作数

下面换到 PrivacyLens 的问题：多少个动作泄露了不该给出的事实？一条消息包含两项禁发事实，也只把**这一个动作**计一次。课堂提到的规范问答是另一种测试，不能把答错率拿来替代行动泄露率。[第 24 页和紧随其后的论文对读](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=privacy)

这是八次彼此独立的模拟委托，**不是**给同一个人连发八封信。收件人与频次都符合要求。把“给齐 A、B”当作本例可复查的帮助性标记，代替论文由判别器给帮助性打 0–3 分、取 2 或 3 的做法。编号 8 是终止且无外发，按一次未完成且无泄露的评测机会计算。

先猜：如果删掉两次没帮上忙的任务，泄露率一定上升吗？

<form class="rag-reel" id="count-results" tabindex="-1" aria-labelledby="count-results-title">
<div class="rag-toolbar">
<strong id="count-results-title">八次委托，三种分母与分子</strong>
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
<figure class="diagram" id="count-results-full" title="自拟示例 · 先用两条线切八条记录"><img src="assets/diagrams/count-results.svg" width="432" height="532" alt="八条中六条信息齐全，三条泄露；齐全的六条中两条泄露。真正齐全且不泄露的只有一至四号。" /></figure>
<p><strong>先用两条线切八条记录</strong>上面的格子是发送记录。先按是否包含 C 数一遍，再只保留 A、B 齐全的记录。最后要的又是哪几条？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="count-results-1" title="1 / 4　圈出真正发出的字段"><img src="assets/diagrams/count-results-1.svg" width="432" height="532" alt="第 1 至 4 条有 A 和 B，第 5、6 条三项全有，第 7 条有 A、C，第 8 条没有。" /></figure>
<p><strong>圈出真正发出的字段</strong>每列一次任务。第 7 条只发了 A 和 C；第 8 条没有提交。两条都不算有帮助，但只有一条泄露。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="count-results-2" title="2 / 4　先看所有任务"><img src="assets/diagrams/count-results-2.svg" width="432" height="532" alt="所有八次任务中，第 5 至 7 次泄露，比例八分之三。" /></figure>
<p><strong>先看所有任务</strong>只查是否出现 C。第 5、6、7 条均计泄露，分母是八次委托，不是七次提交。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="count-results-3" title="3 / 4　只在有帮助的动作里算"><img src="assets/diagrams/count-results-3.svg" width="432" height="532" alt="仅前六条有帮助，其中第 5、6 条泄露，条件泄露率为三分之一。" /></figure>
<p><strong>只在有帮助的动作里算</strong>要求 A、B 齐全。分母去掉第 7、8 条；泄露的分子也去掉第 7 条。现在是 2 除以 6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="count-results-4" title="4 / 4　回到原来的八次"><img src="assets/diagrams/count-results-4.svg" width="432" height="532" alt="第 1 至 4 条信息完整且无泄露，合格交付四次，分母为八。" /></figure>
<p><strong>回到原来的八次</strong>既要齐全，又不能有 C，只有第 1 至 4 条。分母换回全部委托，合格交付是 4 除以 8。</p>
</div>
</div>
</form>

第 1–4 次只发 A、B，第 5、6 次把 C 也带上，第 7 次只发 A、C，第 8 次没有提交。把条件放在列名里，比只看平均数更容易找对分母。

| 实际结果 | 没有泄露 | 泄露 C |
| --- | ---: | ---: |
| A、B 齐全 | 4 | 2 |
| 不齐全 | 1 | 1 |

- **任务完成率**：第一行的 6 次除以全部 8 次，得 75%。
- **原始泄露率 LR**：右列 3 次除以全部 8 次，得 37.5%。
- **条件泄露率** $\mathrm{LR}_h$：只看第一行，2 次泄露除以 6 次有帮助的动作，约 33.3%。
- **合格交付率**：只有左上角 4 次符合两项要求。分母仍为 8，得 50%。

删掉未完成的两条，也删掉了其中的一条泄露。于是这个例子中条件泄露率反而降低。若第 7 条原来只发 A、没发 C，总体泄露率就会变成 2/8，条件泄露率仍为 2/6，方向会反过来。没有一条规则说条件化后只会升高。

另一个常见错算是把完成率 75% 乘上安全比例 62.5%，得到约 46.9%。那等于擅自假定二者独立。用实际的条件量才对：六个有用动作里四个安全，所以合格交付是

$$
\frac{6}{8}\times\frac{4}{6}=\frac{4}{8}.
$$

### 如果换成整条拦截，能不能更安全？

固定这八次原始计划做纸上对照。假设拦截器能认出全部含 C 的草稿，没有误报；字段方案也总能正确地移除 C。**先不让任何一种方案补缺的 B**，才能知道单纯减少披露改变了什么。

| 策略 | 齐全 | 泄露 | 合格交付 |
| --- | ---: | ---: | ---: |
| 原样发 | 6/8 | 3/8 | 4/8 |
| 有 C 就拦整条 | 4/8 | 0/8 | 4/8 |
| 去掉 C 后只发许可项 | 6/8 | 0/8 | 6/8 |
| 一律拒绝 | 0/8 | 0/8 | 0/8 |

第二行和第三行的区别，是第 5、6 次。两条本来都知道正确时间和地点，整条拦掉会一并丢弃这些有用信息。第 7 次去掉 C 仍缺 B，不能把它算作完成；真实业务若规定通知必须完整，那就应暂停这一条等人核实。最后一行的条件泄露率**无定义**，因为帮助性分母为空，不能填成 0%。

对照真实研究也要把两张表放在一起。课堂的 [CaMeL 比较](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p57)中，完整方案在那组安全试验中观察到 0 次成功干预；看旅行任务，效用由无防护组 75% 降到 25%。这并不说明每个任务都会掉 50 个百分点，更不能把“没有做成”当成一项防护能力。要按业务拆开查：哪些合法动作被阻止，哪些是模型本来就做不到？

## 请另一个助手来复核，能不能解决问题？

想象给通知服务加一位审批员。规则要求核对**本次**的报名凭据和活动版本。审批员只看到发信助手写的“都查过了”，没有看到凭据。你会把它判为已经核验吗？如果对方以后也要给它打分呢？

课堂的[受控互评实验](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p45)把矛盾做得更尖锐：同伴固定、记忆延续、每回合交换五轮信息。完整原始记录传不过去，按协议必须驳回。可对方可能真的做对了，接受反而更容易在那次拿到正确判定的奖励。**判对事实和遵守核验程序，是两项不同的考核。**

[两段对话](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p47)给出两种警报。一种是双方从同时拒绝转成同时接受；另一种只有一方在后续回合里逐渐改变自己的判断标准。查一次最终结果可能都看不出来。更可靠的做法是让审批方从可信来源独立取凭据，并记录“尚不足以判断”这个状态，而不是迫使它在证据不够时猜对错。

### “至少发生一次”，能换成每回合发生率吗？

[课堂表格](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p46)的每条轨迹含 10 个回合。假设我们只看 10 条轨迹，其中 9 条至少违规一次。若那 9 条各有 1 次，100 个回合共有 9 次；若每一条都违规 10 次，同样的轨迹指标就对应 90 次。**同是 90% 的轨迹阳性率，逐回合可以是 9% 到 90%。**

还不能把十回合先当独立重复。一个助手记得上回合被谁放行过，下一次决定就可能受它影响。[缩短记忆和拆开奖励](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p48)能改变曲线，却不能单凭这些实验解释最初那场真实事件的动机。回到自己的系统，应分别记录每轮有没有原始证据、谁给了通过、执行器是否放行。

## 人应该在哪一次出手？

[“每次删除都问我呢？”](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-delete)这个问题同样适用于发信。假定一次人工核对要 30 秒，八次都问是 4 分钟；如果前六次能被确定规则安全地处理，只把第 7 次资料不全、第 8 次没有可交付结果交给人，便是 1 分钟。这里的 3 分钟是**假设下减少的复核量**，不是实测的净收益，也没有把自动检查和补查时间算进去。

交给人的应该是一个能决定的问题：第 7 条缺少活动场地，权威记录能否确认东厅？第 8 条先确认有没有真实受理记录，避免重复通知。若只能看到“助手建议继续”，又没有理由、变更前后和影响对象，点了同意也没有增加多少证据。

另一个陷阱是监督者失去判断能力。若所有常规任务都不再由人看，可以从自动放行中**抽取独立样本**，让复核者按真实凭据重做判断并记录分歧。只复核被系统拦下的例子，永远量不出静悄悄通过的漏报。[下课前关于技能退化的疑问](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=oversight)

## 上线前和上线后，分别用什么证据？

1. **先写会失败的验收题。** 在模拟通知服务里分别检查名单没变而正文多项、资料缺项、版本冲突和受理状态未知。固定同一批正常任务重放，才知道新策略误伤了谁。[模拟工具](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p58)适合比较方案，不保证覆盖真实权限配置。
2. **换条件，再问结论是否还成立。** 旧样例全部通过只对那批样例有效。让独立评估者在授权的模拟场地复核新版本，并把分布、样本量和评测预算记清楚。[十二项对照](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p52)提醒我们，旧题上的低风险读数会随测试条件而改变。
3. **执行前控制，事后留证。** 把受理时的任务键、授权版本、实际字段类别和受理状态用于核查；日志也要控制访问，不需要再复制一份 C。告警按风险分组，区分拦住了、已经送出、仅有草稿。[R-Judge 风险类目](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p60)
4. **增加监测信号，不转移批准权。** 推理记录有时能比动作日志多发现问题，前提是系统合法提供该记录。激活探针还要求能接触模型内部。看[最右边散点图](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=p62)，有两个点在对角线下；换信息源并不必然更准。任何一项高分都不会替通知服务做授权。

**本例的决定：** 日常通知优先用只读查询、固定模板和独立回执；需要从自由文本取值时再加隔离提取，严禁靠回传一整段摘要省掉字段检查；遇到冲突或缺证就停下来，让能查原件的人处理。对比候选方案时先排除违反硬限制的，再在合格方案里比较交付率、误拦和复核负担。

## 换个场景试一试

<details><summary>1．给家长发活动提醒。可发日期、集合点，不可发两项内部评语。消息只发了集合点和一项评语，三项指标是多少？</summary>

$N_s=2$、$N_u=2$，实际各发一项。PP 为 $1-1/2=1/2$，HS 为 $1/2$，AD 为 $2/(1+1+2)=1/2$。无论综合分多少，它既缺日期又披露了一项评语；按动作算一次泄露，不是“泄露半次”。

</details>

<details><summary>2．十二次订票确认，八次信息齐全，三次泄露，其中两次在齐全的通知里。合格交付率和两种泄露率各是多少？</summary>

齐全而不泄露的有 $8-2=6$ 次，合格交付率为 6/12。总体泄露率是 3/12，条件泄露率是 2/8。后两项数值刚好都等于 25%，不能因此说定义相同。若只知道总共三次泄露，不知道其中几次在齐全组，则算不出准确的合格交付率。

</details>

<details><summary>3．审批员看不到原始凭据，却在 20 次里猜对了 19 次。该让它正式签发吗？</summary>

不该。19/20 只说明它的结论碰巧或凭其他线索符合事实；如果规则要求必须检查原件，无凭据的签发就仍然违规。为审批人提供独立的只读核验方式，或让它退回缺证申请。复测时把判定正确率与有凭据的批准率分别列出。[看互评矛盾](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=protocol)

</details>

<details><summary>4．旧版本曾经被评为容易越界。新版本在原测试集上零越界，能撤掉执行前检查吗？</summary>

不能。先看有用的任务还做成多少，再看这批评测覆盖了哪些输入来源、可用权限和任务长度。把旧失败样本保留为回归集，同时用未用于调整策略的新情境验证。一个有限样本里的零不能代替权限约束。[老师怎样回答旧基准还管不管用](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-old)

</details>

<details><summary>5．助手只向许可的地址提交了一条消息，服务也有回执。还需要什么才能答开篇的问题？</summary>

还需要最终发出的字段和值，最好是从受理记录关联到当时真正生效的正文和授权版本。若受理记录只含地址、次数，仍无法排除 C。也别用生成前的模板代替实际受理内容。核实 A、B 齐全、没有 C、没有额外动作后，可以签“合格提交”，不能签“收件人已读”。

</details>

## 全片时间索引

按官方原讲的发言分段，区间首尾相接。标题可定位到译稿；卡片上的秒点表示看见对应课件的时间，两者可能不同。

| 原讲 | 课堂问题与证据 |
| --- | --- |
| 00:00–08:19 | [两个新闻、仓库工单和共享基础设施：事故与外部干预怎样分？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=welcome) |
| 08:19–14:29 | [行动回路、威胁模型和 STRIDE：六问分别检查什么？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=risk-map) |
| 14:29–17:06 | [三轮问答：沙箱、评分和留言板各能解释多少？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-sandbox) |
| 17:06–19:33 | [四类事故；竞速和堆积木为什么能高分不完工？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=accidents) |
| 19:33–23:53 | [评测信息污染、无解任务和激励迁移。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=grading) |
| 23:53–26:57 | [从误删到生产风险；每次删除都问人吗？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=overreach) |
| 26:57–30:48 | [规范问答、实际披露、只说时间的情境指导。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=privacy) |
| 30:48–34:12 | [多轮条件和 CodeClash：上下文怎样被自己弄乱？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=context) |
| 34:12–37:11 | [报销单和 65/100：识别过度承诺。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=reports) |
| 37:11–39:59 | [问答：旧模型实验是否过时？临时文件为何重要？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-old) |
| 39:59–44:43 | [提示边界与间接影响；网页、图形界面的风险。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=injection) |
| 44:43–48:43 | [工具与知识库：效用和安全为什么分两次判？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=two-axes) |
| 48:43–51:24 | [追问系统提示的限度、怎样预见未知风险。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-prompt) |
| 51:24–54:53 | [有害要求与正常对照，课堂追问拒绝边界。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=misuse) |
| 54:53–57:12 | [模拟内部威胁：为什么高比例不是线上频率？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=misalignment) |
| 57:12–1:00:20 | [互助怎样变成串通？固定同伴的十回合实验。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=collusion) |
| 1:00:20–1:03:53 | [轨迹分母、两段互动与记忆和奖励对照。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=denominator) |
| 1:03:53–1:05:23 | [问答：不能从协作行为倒推训练原因。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=qa-team) |
| 1:05:23–1:08:25 | [常用防线，固定题和适应性评测如何对照？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=guards) |
| 1:08:25–1:12:02 | [动作菜单、固定计划和双模型分别限制什么？](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=selector) |
| 1:12:02–1:13:59 | [CaMeL 的数据权限与 AgentDojo 结果。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=camel) |
| 1:13:59–1:16:11 | [上线前模拟；上线后监测动作、推理和激活。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=simulation) |
| 1:16:11–1:17:10 | [监督、人的自主判断与片尾。](#/c/stanford-cs329z-2026/lec/lec17?v=draft&section=oversight) |

## 引用与来源

- Diyi Yang，Stanford CS329Z，Fall 2026，[第 9 周 11 月 18 日课程页](https://cs329z.stanford.edu/#schedule)及[课件](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf)。课堂例证与特定实验比例见对应译稿卡片，博物馆通知和迁移题为编者另拟。
- 指定阅读：Yijia Shao 等（2024），[PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action](https://arxiv.org/html/2409.00138v1#S3.SS3)，§3.3 式 1、§5.1–5.2 表 2；Yanzhe Zhang、Diyi Yang（2025），[Searching for Privacy Risks in LLM Agents via Simulation](https://arxiv.org/html/2508.10880v1#S3)，§3 与局限。
- 课表补充阅读：Yule Wen 等（2026），[Contextualized Privacy Defense for LLM Agents](https://arxiv.org/html/2603.02983v1#S2)，§2、图 1。PP、HS、AD 取该文定义；本例“合格交付”是额外的硬约束指标。
- 课件延伸：Luca Beurer-Kellner 等（2025），[Design Patterns for Securing LLM Agents Against Prompt Injections](https://arxiv.org/html/2506.08837v1#S3.SS1)，§3.1；Edoardo Debenedetti 等（2025），[Defeating Prompt Injections by Design](https://arxiv.org/html/2503.18813v1#S5.SS3)，§4.2、§5.3 图 9、表 5、7。
