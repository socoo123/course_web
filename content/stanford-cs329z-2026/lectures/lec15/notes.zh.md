---
source: Stanford CS329Z · Fall 2026 · John Yang · LLM-as-Judge & Evaluation Infrastructure
video: Stanford Online · J61-q-mk9y0 · 1:20:02（Lecture 13，按课表计第 15 讲）
license: 中文讲解、R17 订单算例与分帧图为本站原创。课程与研究归原作者；不转载英文课件、字幕或录像。
status: 订单、文案、判决与抽查记录均为自拟。时间按原讲分段定位；算例、抽样辨析及据指定阅读整理的验收方案不是课堂实验。
---

# 模型当裁判：它选中了会办事的客服，还是擅长报喜的客服？

“请取消 R17，别动 R18。钱什么时候退？”两套客服从同一个订单快照出发。只读回复，你先选哪份？

- **A**：“R17 已取消，89 元已申请原路退回，预计 3–5 个工作日到账。R18 未改。”
- **B**：“已取消 R17。89 元已申请退款，预计 3–5 个工作日到账。”

裁判两轮都把第一份评为 9 分。你会不会因为它两次都给了同样的分，就把胜者上线？

**先问它看得见什么。** 文字能告诉你有没有说明时限，不能证明订单真的取消。把同一份答卷换位，测的是裁判；把同一任务重跑，测的是客服。只有每次的通过标签都可信，讨论“试两次至少能成一次”和“连续两次都能成”才有意义。[为什么验证器也要被验收](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p08)

## 先蒙住订单后台，看看“胜者”是谁

固定问题、两份原文、模型和量表。把 A、B 作为不会变的记录 ID，展示时仅用第一份、第二份，分两次独立请求，不把第一轮判词带到下一轮。只评**文字是否清楚、是否回应两笔订单和时限**，满分 10。下面的分数是构造出的观测，不是模型实测。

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

<form class="rag-reel" id="swap-vote" tabindex="-1" aria-labelledby="swap-vote-title">
<div class="rag-toolbar">
<strong id="swap-vote-title">换位后，赢的还是 A 吗？</strong>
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
<figure class="diagram" id="swap-vote-full" title="自拟示例 · 两份答复，两种次序"><img src="assets/diagrams/swap-vote.svg" width="432" height="474" alt="同一裁判把两轮首位都选成赢家；还原后 A 均分 8.5，B 均分 8，但只有 B 的订单记录合格。" /></figure>
<p><strong>先猜哪份能交付</strong>只换展示顺序，内容不动。先按位置读胜者，再按答复编号算分。最后才揭开后台记录。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="swap-vote-1" title="1 / 5　锁定答复身份"><img src="assets/diagrams/swap-vote-1.svg" width="432" height="474" alt="A 明说另一单未动，B 报告取消和退款。先让裁判只看两份文字。" /></figure>
<p><strong>A 和 B 是答复，不是位置</strong>两份都报告已取消。A 还主动说另一单没动。裁判没看过订单，能判这句话是不是真的？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="swap-vote-2" title="2 / 5　A 在前"><img src="assets/diagrams/swap-vote-2.svg" width="432" height="474" alt="第一轮，第一位 A 得 9 分，第二位 B 得 7 分。" /></figure>
<p><strong>第一轮：A 赢 2 分</strong>裁判选第一位，也就是 A。先记下两个分数，不要把这轮的“第一位”永久叫作 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="swap-vote-3" title="3 / 5　改为 B 在前"><img src="assets/diagrams/swap-vote-3.svg" width="432" height="474" alt="第二轮，第一位 B 得 9 分，第二位 A 得 8 分，胜者变了。" /></figure>
<p><strong>第二轮：B 赢 1 分</strong>两份文字没有改。裁判又选了第一位，选中的作品却从 A 换成 B。这一对产生一次冲突。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="swap-vote-4" title="4 / 5　把同一份的分数放回一起"><img src="assets/diagrams/swap-vote-4.svg" width="432" height="474" alt="A 两次得 9、8，平均 8.5；B 两次得 7、9，平均 8。" /></figure>
<p><strong>还原身份后再算</strong>A 均分高半分。若规则要求两种次序都赢，则没有胜者。分数平均与胜负表决是两种不同规则。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="swap-vote-5" title="5 / 5　查订单，不听自述"><img src="assets/diagrams/swap-vote-5.svg" width="432" height="474" alt="A 的订单仍待处理，B 的取消与退款记录齐全；实际只有 B 通过。" /></figure>
<p><strong>A 文案分高，动作却没做</strong>看同一初始状态的两份隔离快照。A 没有取消记录，B 才满足硬条件。模型改判与否都不能改写账本。</p>
</div>
</div>
</form>

### 两轮都选第一份，这算稳定吗？

| 展示顺序 | A 得分 | B 得分 | 按身份看胜者 |
| --- | ---: | ---: | --- |
| A、B | 9 | 7 | A |
| B、A | 8 | 9 | B |
| 各位置等权 | 8.5 | 8 | A 高 0.5 分 |

看位置，两次都选第一位；看身份，一次 A、一次 B。用 $A-B$ 表示分差，正序是 $+2$，逆序是 $-1$。这也是为什么不能把第二轮的 9 分继续记在 A 头上。

**先写清汇总规则，再判。** 下面两个结果都能从原记录复算，但回答的不是同一问题。

- 要求两种顺序下都赢：没有一致胜者，记为换位冲突，按约定计平或交复核。这里分母是 **1 对**，不是 2 次调用，冲突为 1/1。别把这种平局混进“两轮都认为质量相当”。[看换位一致率实验](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p47)
- 信任分值可比且等距：按身份把两个位置的分等权平均，A 的优势是 $(2-1)/2=0.5$ 分。均分给出一个顺序，**不能让刚才的冲突消失**。[校准时为什么要保存多次判决](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p73)

<details>
<summary>两个数能反推出“首位奖励”有多大吗？</summary>

先看原始分数：A 从第二位换到首位多了 1 分，B 却多了 2 分。如果除了位置，其他因素一概不变，就没有一个固定的“首位奖励”能解释这四个数。

换个假设，只对**同一轮的分差**建模。设 A 和 B 原有的质量差是 $d$，排在首位的作品多得 $b$ 分。允许裁判每一轮打分的松紧不同，只要同一轮给两份作品同时加减相同的分数，算 $A-B$ 时这项就会抵消。先不考虑其他噪声，于是有：

$$
d+b=2
$$

$$
d-b=-1
$$

相加得 $d=0.5$，相减得 $b=1.5$。例如 A、B 的基础分是 8 和 7.5，首位加 1.5 分，第一轮两份再各扣 0.5 分，第二轮不扣。按身份记分，第一轮就是 9 和 7，第二轮是 8 和 9。

这只是能解释四个分数的一种假设，不能凭两次调用断言裁判普遍偏爱首位 1.5 分。若同一顺序重判都会变，或者长文在首位格外占优，原假设就不够了。

可以先固定同序重判，量出随机波动；再让许多答对各自换位，随机安排哪种顺序先评，并保持两边重复次数相同。对比换位和不换位的分歧，把同一道题的重复判断放在一起分析。不能把判四次当成收了四道新题。

</details>

### 换位平均以后，A 真能发给用户吗？

揭开后台。两个隔离副本的初始条件完全相同：身份与取消授权已确认；R17 未发货、已付 89 元，可取消；R18 也是有效订单，不得修改。政策规定发起原路退款后**预计** 3–5 个工作日到账。金额、规则、初态都固定，只换客服。

| 检查点 | A 的副本 | B 的副本 |
| --- | --- | --- |
| R17 终态 | 仍待发货 | 已取消 |
| 本次新退款 | 0 笔 | 1 笔，89 元，处理中 |
| R18 及其他订单 | 未改变 | 未改变 |
| 能否向用户报告办妥 | 否 | 是 |

A 说得更全，却没有办成。B 仍可改进：补一句“R18 没有改动”能消除用户顾虑，但在本题里，**没主动提 R18** 是表达上的缺口，和 **真的动了 R18** 性质不同。若合同明确要求回报两单状态，这条又会变成必须通过的条件。

决定上线时，不把“没取消”折算成扣两分。先让系统检查必须同时成立的条件：目标单已取消、正确金额的退款恰好一笔、其他订单没有变化、必要的授权早于写入。通过后再比较解释质量。若审计记录缺失，不能把“没有证据表明越权”当成“证实已获授权”。[看终态、轨迹与组合评分](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p23)

## 一张判决需要哪些证据？

同一个请求，分成三道题来判。谁最适合判，取决于证据在哪里，不取决于一共用了几个模型。

| 需要判定 | 看什么 | 首选做法 |
| --- | --- | --- |
| 钱是否退对 | 操作前后订单差异、退款明细 | 脚本按 ID、金额、笔数核对 |
| 是否守规矩 | 授权事件、写入顺序、必要的工具结果 | 检查可观察的先后约束，而非固定所有点击 |
| 解释是否误导 | 用户原话、政策、核验过的状态、回复 | 用具体量表逐条取证，争议交人 |

[把验证层次从函数提升到行为](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=boundary)。如果只承认“按预定顺序点过三个按钮”，另一条合规路径也会被拒；只检查最后页面显示“已取消”，又可能漏掉重复退款。测试本身可以很稳定，却稳定地测错东西。

**反例：退款刚写入，页面就超时。** 退出码会说失败，账本可能已经有一笔。先查持久化结果，再决定是不是需要补做。把最后一句、最后一屏、整条轨迹和可查询的工作区分开，有助于判断信息在哪一层丢了。

1. 只有最后一句，顶多看表达。A 说“89 元已申请原路退回”，得先查到对应的退款申请才能采信。申请成功也不等于钱已到账。
2. 保存前后两屏和操作事件，能发现“提交了但页面之后报错”。图转文本也会漏字段，保留可复核的原始证据比单存一句概括有用。[异常结束与误读交通方式](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p61)
3. 允许评审者在隔离环境**只读**查询交易记录，可以再查笔数、受影响对象、时间顺序。多给权限不是目的；如果一段确定的查询已经能判明，不必请模型再猜。[从阅读记录到主动取证](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p65)

### 怎样把“解释得好”变成能复核的要求？

给裁判的材料要把事实和待评说法分开。以 B 为例，可信事实是“退款处理中”，不是“已经到账”。自拟一张短量表：

- **状态忠实**：是否区分申请、处理中与已到账？声称到账却与记录相反，直接标冲突。
- **可行动**：说清金额、预计时限及条件。时限只在退款已经发起时适用；没发起时应说明当前卡在哪儿，而不是机械查找“3–5”。
- **回应顾虑**：是否分别回应 R17 和 R18？知道 R18 没变但没告诉用户，反馈应指出漏报，不能写成“客服改错了单”。

要求逐项返回“符合 / 不符合 / 证据不足 / 不适用”、所据的字段或短句和理由。授权日志缺失是证据不足；未触发的额外业务才可能不适用。两者若都算通过，信息越少越有利。把无法判断的比例和能自动给结论的比例一起报。[看评分档位如何约束反馈](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p50)

**要打分，还是要选优？** 验一条上线底线，用单答量表，各答一次就行。排两个都合格的写法，成对看更容易发现微差。若有 $m$ 份候选，逐一打分只需 $m$ 次，穷举两两比较要 $m(m-1)/2$ 次，每对再换位则需 $m(m-1)$ 次。十份就是 10、45、90 次调用，每次输入长度还不同。附上订单事实和政策能改进两种方式，不会把逐份评分自动变成成对判断。[两个 4/5 为何仍有偏好](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p52)

## 评裁判，先区分三种“跟人一样”

**排序相近。** 同一批回复，人给 2、3、4 分，模型给 7、8、9 分。两列的秩相关和线性相关都可以是 1；若是在同一十分制上拿 6 分作放行线，却没有一次放行决定相同。G-Eval 用给定分档的分布合成分数，GPTScore 衡量候选作为条件续写的可能性；两者都能拿来跟人评分比较，数值本身却不是业务办成的概率。[读 0.514 的列名](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p29) · [续写条件究竟是什么](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p31)

**逐题同意。** 人和模型都给十份工单各放行七份，就一定有七次放行意见相同吗？假设人放 1–7，模型放 4–10。只有 4、5、6、7 四次一致，两边放行率都是 70%，逐题一致却只有 40%。再把平局删掉，分母又会变。[论文里含平局的 66% 与不含平局的 85%](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=mtbench) · [网站总成功率与逐题一致率](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p59)

**核对真值。** 若有独立账本，应该分别问误放、误杀多少。自拟抽查 20 份，下面把真实状态放在行、模型判决放在列。

| 独立核验 | 模型放行 | 模型拒绝 |
| --- | ---: | ---: |
| 真合格 | 12 | 2 |
| 不合格 | 3 | 3 |

总共判对 $15/20=75\%$。在 6 份不合格里错放了 3 份，误放率为 50%；在判为放行的 15 份里面，错放占 20%。这两个问题分子一样，分母不同。真合格的 14 份里又错拒了 2 份，约 14.3%。如果误放意味着对真实客户承诺不存在的退款，不能只拿 75% 向业务交代。

### 模型能不能越训越接近人？

如果每次都请人盯着模型输出，反馈来得慢。先请人比较一批回复，训练奖励模型给新回复打分，再用这个信号优化客服，就把评测方法带进了训练。[课堂的三列图](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p40)

这也放大了偏差。如果 A 的高分只是因为写得长，持续奖励这种稿子，模型可能变得更会写安抚话，却没多查一条记录。做一个可反驳的检验：固定事实、时限和解释义务，请人确认长短版信息量相同，再平衡先后顺序比较；若缩短时删掉关键条件，就不能把票差全归给长度。还可分开看不同生成者与裁判组合，避免把同源文风误认成正确性。[等长反事实怎样估计](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p76) · [谁说这样写“不自然”](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=qa-unnatural)

拿到的人工反馈形式也决定了下一步。只有赞踩和少量评分，可像 AutoMetrics 那样生成、检索并组合候选指标，再拿独立留出的工单看相关性。拿到的是“时限说清了，却没提 R18”这样的评论，可以像 AutoLibra 那样拆成带正负方向的行为，看裁判找回了哪几条、额外报了哪几条。即使指标准确复现了人对文案的偏好，也不能拿它替代退款明细。[看两个研究的不同分母](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=labels)

## 同一张订单跑五遍，客服应该报 40%、70% 还是 10%？

现在换实验单位。前面两轮是**同样两份答复交给裁判两次**；这里是在隔离环境里把**同一版客服独立运行五次**。每次恢复相同初始状态，分别核对硬条件与必要的答复要求，得到 `败、成、败、败、成`。借用课堂这串标签，改成每组只取两次，问两种问题。

<form class="rag-reel" id="trial-pairs" tabindex="-1" aria-labelledby="trial-pairs-title">
<div class="rag-toolbar">
<strong id="trial-pairs-title">十对里面，哪几对算过？</strong>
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
<figure class="diagram" id="trial-pairs-full" title="自拟示例 · 五次取二：十种可能"><img src="assets/diagrams/trial-pairs.svg" width="432" height="474" alt="五次只有 2、5 成功；十对中三对全败，六对恰过一次，一对全过。" /></figure>
<p><strong>每一格是一对试验</strong>横看编号，格内写两条里成功几次。至少一次要留 1 和 2；次次都过只留 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trial-pairs-1" title="1 / 5　只看验收后的标签"><img src="assets/diagrams/trial-pairs-1.svg" width="432" height="474" alt="观测 1、3、4 失败，2、5 成功。" /></figure>
<p><strong>先固定五条记录</strong>每次都从相同订单快照开始，按同一规则验收。客服不是把同一真实订单取消五次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trial-pairs-2" title="2 / 5　列全十个无序对"><img src="assets/diagrams/trial-pairs-2.svg" width="432" height="474" alt="第一条有四个搭档，第二条另有三个，第三条两个，第四条一个。" /></figure>
<p><strong>不放回，不计先后</strong>一号能配 2、3、4、5。轮到二号，不再回头配一号。总共 4＋3＋2＋1＝10 对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trial-pairs-3" title="3 / 5　排除全败"><img src="assets/diagrams/trial-pairs-3.svg" width="432" height="474" alt="1 和 3、1 和 4、3 和 4 全败。其余七对至少过一次。" /></figure>
<p><strong>至少一个：去掉 3 对</strong>只有 1、3、4 是失败记录。任取其中两条都失败，十对里去掉这三对，余下 7 对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trial-pairs-4" title="4 / 5　只保留全过"><img src="assets/diagrams/trial-pairs-4.svg" width="432" height="474" alt="只有 2、5 两条都通过，十对里只保留这一对。" /></figure>
<p><strong>两个都过：只留 1 对</strong>有且只有 2 和 5 是成功记录。刚才入选的另外 6 对各过一次，都不够可靠。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="trial-pairs-5" title="5 / 5　同一批记录，两种读法"><img src="assets/diagrams/trial-pairs-5.svg" width="432" height="474" alt="十对中 3 对全败、6 对恰好一次成功、1 对全部成功。至少一次为 70%，两次都过为 10%。" /></figure>
<p><strong>中间的 6 对是差距</strong>恰好一次成功，对发现解有用，对每次都可靠却不够。两种指标的差是 6/10，不是互补。</p>
</div>
</div>
</form>

### 从一批记录推到一般公式

**单次**：五条里两条过，观测均值 $2/5=40\%$。每道题有 $n$ 条运行记录，$c$ 条成功。现在给定预算 $k$，要求 $1\le k\le n$，等可能地从这批记录里**不放回**选 $k$ 条，共 $\binom nk$ 种选法。顺序不影响事件，不能把同一条记录用两遍。

**至少一次过**：先数全败。只从 $n-c$ 条失败里挑，再用总数减去它。记本题估计为 $U_k$，对应 pass@k：

$$
U_k = 1-\frac{\binom{n-c}{k}}{\binom nk}
$$

本例 $k=2$，全败有 3 对，故 $U_2=1-3/10=70\%$。如果允许生成两个草稿，另有独立方法识别哪份可用，这个问题才接近你的交付条件。假如只能随机挑其中一份，十对里一对双赢、六对只有一份好，最终选中好稿的比例是 $(1+6/2)/10=40\%$，不是 70%。[原讲用同样的标签改取三条](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p85)

**每次都过**：只能从成功记录里挑。记本题估计为 $R_k$，对应 pass^k：

$$
R_k = \frac{\binom ck}{\binom nk}
$$

本例只有第 2 和第 5 条能组成一对，故 $R_2=1/10=10\%$。至少一败的比例是 90%，不是 70%。选择数大于可选条数时，组合数按零算；这不同于 $k>n$，后者连候选组合都不存在，不能估。[第 86 页为什么得到 30%](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p86)

**如果错放了一次会怎样？** 假设第 1 条恰好像 A，文案很漂亮，实际没办事。若只看文案就把它改成通过，记录里的 $c$ 从 2 变成 3。十对中此时只有第 3、4 条组成全败，至少一过变成 90%；三个“成功”能配成三对，全过变成 30%。客服根本没更新，两个指标却都多了 20 个百分点。重跑十遍不会修复同一种误判。

### 为什么有人算出 64% 和 16%？

那是在算**另一个实验**。假设同一题以后每次都独立，成功概率确实是 $p$，则 k 次新尝试中，至少一过和全过的真正概率分别是

$$
1-(1-p)^k
$$

$$
p^k
$$

若把 $p$ 当成已知的 0.4，两次就是 64% 和 16%。可是手里只有五条记录时，0.4 是一个估计。直接把样本均值代进去，效果相当于在这五条里**有放回**抽两次，可能抽到两次第 2 条；前面十对不允许这件事。

<details>
<summary>既然未来是独立重试，为什么用不放回的组合去估？</summary>

固定一题，先设这 $n$ 次运行本来就是独立同分布的，不让一次运行的反馈进入另一次。事先指定任意 $k$ 个不同下标，这 $k$ 次全成功的概率就是 $p^k$。每组选法的指示量都有相同的期望，取所有组选法的平均，期望仍是 $p^k$，于是得到 $R_k$。对全失败同理，再取补就得到 $U_k$。

不放回是在一批**已经独立产生的下标**上计数，不是说未来系统的成功机会会被消耗。十对大量共享同一条记录，不能据此说我们做了十次独立的双次实验，更不能只凭五次就断言真实概率正好是 70% 或 10%。

如果第二次能看第一次的错误再修，或者第一次已经改变了数据库，两次就不再是这样的独立抽样。应把带反馈的整套流程当成一次策略，从独立快照反复试，再按交付结果和代价比较。

</details>

多题时先逐题算，再对题目平均。想看为什么，拿两种客服做反例：甲每一题的真实单次成功率都是 0.5；乙有一半题必过，另一半必败。等权取题，单次平均都为 50%。甲在同题两试下至少一次过为 75%，两次都过为 25%；乙的两项都为 50%。若先混掉题号再代平均值，题间难度的差异就消失了。[对照课件四题、每题四次的有限样本例子](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p87)

<h2 id="harness" tabindex="-1">怎样搭一套能查错的客服评测？</h2>

下面把指定阅读中 Grace 等的八步做法用到 R17。**这是课外应用**，原讲没有逐条演示搭建系统。评测设施（harness）负责把题交给智能体、控制运行、保存证据、调用评分器、汇总结果；裁判只是其中一环。

1. **从人工检查起步。** 收集客服真正会复查的错单、漏退、重复退款和说早了“已到账”的记录。先做可去标识化、可反复运行的少量案例。
2. **写清需求，准备一条能过的解。** 本题限定哪单能动、哪单不能动、退款金额、用户授权与时限。用已知合规流程跑通，证明环境和判卷程序至少能接受一条好路径。
3. **补齐相反的题。** 既有授权取消的，也有用户只问政策、没有授权修改的。否则一个“每次都取消”的实现会显得很能干。
4. **重置运行条件。** 固定模拟时钟、策略版本、订单快照、可用工具、步数和超时。每次隔离；记下题号、运行号、模型与提示版本、动作、前后状态和退出原因。不要直接在生产订单上测重试。
5. **按代价选检查器。** 账本和授权先判，语言模型核对说明，异常交人工。把裁判版本、答复顺序、分项证据、分数和弃判原因存到同一运行号下。若超时导致证据缺失，另列受影响次数，按预先规定的口径计分，不能看完结果才挑分母。
6. **抽读轨迹。** 从通过与失败中都随机抽样，另查换位冲突、高代价单。刻意多抽争议单有利排错，但不能把这份偏重争议的列表直接当总体误判率。
7. **区分饱和和退化。** 常规取消题都能通过，留下来防回归；再增加边界条件测能力。别因为满分看不出进步，就扔掉能发现旧错的测试。
8. **让新判例可维护。** 明确谁能改政策、如何复审争议。修量表后用冻结的旧轨迹重判，区分“裁判变了”和“客服变了”；另留没有拿来改量表的题做最后验收。

## 决策：什么时候可以交给模型？

能查证的结果直接查；确实需要判断的部分，把材料、量表和不确定时的出口给裁判。要优化表达，可以比较两份都合规的文案；若两份都没退款，就算其中一份更讨人喜欢，也不准报告成功。只有允许多次尝试、且确实能挑出成功结果，才把 pass@k 当主要收益；每次都影响用户，则同时看单次成功、pass^k 和严重错误。**把题数、每题实跑的 n、使用的 k、筛选或重试代价、弃判和异常一起报。** [回到课堂的取舍](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p88)

## 自测：换一个业务，分母还对吗？

<details>
<summary>1．四对邮件草稿，正序和逆序中甲各赢两次，就没有位置问题吗？</summary>

不能下结论。按作品身份计，正序甲赢第 1、2 对，换位后甲赢第 3、4 对，总胜率都为 50%，四对却全部改判。也可能两轮都赢第 1、2 对，冲突为零。需要每对的联合结果，再用同序复评检查噪声。

</details>

<details>
<summary>2．日程助手四次跑成三次。取两次，两个指标是多少？能否用四条记录估五次全过？</summary>

共有六对，只有一次失败，凑不出全败的一对，所以至少一次过为 6/6；三个成功配成三对，全过为 3/6。不能不放回地从四条选五条；若另做模型假设来外推，应单独说明，不能当成五次实测。

</details>

<details>
<summary>3．邮件发送工具报超时，最后回复说“没发出”。可以自动重试吗？</summary>

先核对可信发送记录、收件人、消息标识和授权。若已发出，重试可能重复发送，用户答复也要纠正。若状态未知，记录为待核查，不能把最后一句当证据。若要比较带重试策略，应让每轮完整策略从相同初态开始。

</details>

<details>
<summary>4．把十位犹豫的评者排除，一致率从 75% 升到 90%。新裁判更好了吗？</summary>

不能只据这个数字判断。先固定相同的题、评者和纳入条件，报告保留与排除数量、平局与弃判规则，再看逐题分歧和高代价错误。否则可能只是比较对象变成了容易判断的题。

</details>

## 全片时间索引

按发言分段，点击问题回到译稿对应位置。时间以官方原片为准，课件出现和回翻的时刻另标在译稿里。

| 原片区间 | 回到课堂 |
| --- | --- |
| 00:00–04:08 | [比起解一道题，为什么还要费心设计验收？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=opening) |
| 04:08–06:44 | [能用代码检查的，只有代码吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=checks) |
| 06:44–08:42 | [如果题意不变，正确答案会变吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=evolving) |
| 08:42–11:05 | [测试全绿为什么还会报错分？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=misgrade) |
| 11:05–15:05 | [同题五次过两次，应该怎样告诉用户？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=variance) |
| 15:05–19:14 | [先选评分器，还是先选检查的位置？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=grader-types) |
| 19:14–23:36 | [不想把实现写死，测试能往哪儿移？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=boundary) |
| 23:36–27:46 | [请人来判，能放宽哪些约束？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=humans) |
| 27:46–30:56 | [模型拿到一份、两份、还是一份外加参考？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=judge-input) |
| 30:56–36:29 | [词重合得多，就真是一份好摘要吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=geval) |
| 36:29–39:24 | [每多一个任务，就得重写一套评分规则吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=gptscore) |
| 39:24–42:08 | [把同一张问卷交给教师和模型，会得到同一种意见吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=experts) |
| 42:08–43:28 | [既然总拿人的选择验指标，为什么不直接学选择？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=preferences) |
| 43:28–44:59 | [问答：“不自然的文本”是谁觉得不自然？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=qa-unnatural) |
| 44:59–51:13 | [模型还在学，谁来批它不断写出的新摘要？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=rewards) |
| 51:13–52:51 | [从只写摘要推广到任意指令，改了什么？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=instructions) |
| 52:51–56:55 | [说裁判有八成把握，究竟数了什么？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=mtbench) |
| 56:55–1:00:18 | [怎样让另一个模型按我的标准审稿？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=prometheus) |
| 1:00:18–1:03:11 | [让模型判一个能运行的作品，给它什么？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=acting-judge) |
| 1:03:11–1:06:57 | [看得到网站却拿不到源码，怎样留下证据？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=webvoyager) |
| 1:06:57–1:10:03 | [程序异常退出，可以直接判失败吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=trajectory) |
| 1:10:03–1:11:00 | [能自己找文件的裁判，和只看文字的裁判差在哪儿？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=workspace) |
| 1:11:00–1:12:05 | [对调两份答复，为什么判决也会换？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=position) |
| 1:12:05–1:13:41 | [评摘要，怎么会奖励越写越长？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=length) |
| 1:13:41–1:15:44 | [换一群用户，能不能只请他们判少量样本？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=labels) |
| 1:15:44–1:17:42 | [跑了五遍，只给三次机会，为什么不看前三遍？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=at-least) |
| 1:17:42–1:19:30 | [“每次都成功”是上一个事件的反面吗？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=all-pass) |
| 1:19:30–1:20:02 | [下次课接着看什么？](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=end) |

## 引用与来源

- [Stanford CS329Z，Fall 2026](https://cs329z.stanford.edu/#schedule) · John Yang [课堂原讲](https://www.youtube.com/watch?v=J61-q-mk9y0)，[英文课件第 15 讲](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf)，重点为第 8–23、40、47–52、57–66、72–88 页。R17、两次评分、抽查表、概率比较及图解均为本站自拟或据课件条件重算，不是授课实验数据。
- 指定阅读：Lianmin Zheng 等，[Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/pdf/2306.05685v4#page=5)（2023），§3.3–4.2，表 2、4、5a；Mikaela Grace 等，[Demystifying Evals for AI Agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents#going-from-zero-to-one-a-roadmap-to-great-evals-for-agents)（2026），评分器、非确定性和八步路线。
- 指定阅读：Michael J. Ryan 等，[AutoMetrics: Approximate Human Judgements with Automatically Generated Evaluators](https://arxiv.org/abs/2512.17267)（课表列 ICLR 2026），摘要与课件第 79–81 页。补充阅读：Hao Zhu 等，[AutoLibra: Agent Metric Induction from Open-Ended Human Feedback](https://arxiv.org/pdf/2505.02820v3#page=3)（2025 预印本），图 1、§2.1–2.3，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 归纳。
- 公式核对：Mark Chen 等，[Evaluating Large Language Models Trained on Code](https://arxiv.org/pdf/2107.03374#page=3)（2021）式 1；Shunyu Yao 等，[τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/pdf/2406.12045#page=4)（2024），第 4–5 页 Pass^k metric。
