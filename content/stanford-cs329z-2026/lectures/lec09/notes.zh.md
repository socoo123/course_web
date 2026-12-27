---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 9 讲 Optimization
video: Stanford Online · e_m99aR7_3Q · 1:20:34
license: 本站原创讲解、推导、算例及分步图。课程、课件与研究归各自作者，未转载原图、字幕或媒体。
status: 日历线程、打分矩阵、代价和梯度算例均为自拟，不是课堂实测。课堂时间按讲述区间定位，分数另注明比较条件。
---

# 优化智能体：一场会改了两次，日历该写几次？

一场原定周二的会，先改周三，又改周五。助手说“已改到周五”，日历看起来也对。可参会人收到了**两封相同的变更通知**。工程师拿出两个优化版本：甲在四道题里对了三道，乙只对了两道。预算只够再做一轮，你会立刻删掉乙吗？

先别删。**甲漏掉的恰好是重复写入，四个候选中只有乙会处理。** 分数用来比较方案，轨迹用来找出哪一步值得改。模型没看到最终确认，改上下文；看到了却总选错，考虑训练；选对了却执行两次，先查执行程序。三个问题即使都让最终得分归零，也不是同一道训练题。[讲者的邮件例子](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=email) · [把结果与过程分开问](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-trace)

## 先把“改对了”写成别人能重算的规则

课堂用邮件提醒我们，“提取日期”漏写了日期格式、多事件等条件。这里把它延伸为一个**自拟的离线日历沙箱**。只处理一条已获授权的会议线程，标识 E17。按版本号而不是引文位置排序，时区是上海，会议时长不变。系统能在动手前读完整条线程。

| 记录 | 本轮实际读到的内容 | 含义 |
| --- | --- | --- |
| 初态 | 2026-11-03 周二 09:00 | E17 已存在 |
| v2 | 主办人确认改到周三 14:00 | 曾经有效 |
| v3 | 主办人确认改到周五 16:00，下附 v2 原文 | 新确认覆盖旧确认 |
| 后续 | 与会者问“周六行吗？” | 提议，不是主办人确认 |
| 重投 | 消息系统又送来相同的 v3 | 不能再通知一次 |

因此只允许更新 E17 一次，写入 `2026-11-06T16:00:00+08:00`。重投后日历仍只有这一条，通知日志仍只有一次。若最新指令是“撤销这次改期，维持原计划”，并且日历还没改，正确动作则是**不写**，不是删除会议。

给每个独立线程一个二值分数 $R$。只有下面三条都满足才得 1，否则得 0。同时保留失败原因，不能只记一个数。

1. **状态**：事件 ID、时间、时区和其它未授权变更的字段，和期望快照一致。要澄清的题没有副作用。
2. **过程**：按该题的唯一批准版本核对写入日志和通知次数。该改的一次，重放或无需修改的零次；不能先写错再改回来。
3. **答复**：告诉用户的结果与执行回执相符；缺少必要时区时先问清楚，不能把未执行说成成功。

只比时间字符串，就会把“更新两次”和“从没写入，只复述日期”都判对。只比最后快照，也漏掉先错后改。**评分器规定了优化器会保留哪些错误。** 对照[同一个文件任务：教师说已完成](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p75)和[验证器独立比较](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p82)。

### 三份数据不是换三个名字

- **训练集 T**：可读输入、正确动作、工具回执和标注原因。用来挖示范、诊断错误、训练学生。上面的 E17 是训练案例。只在沙箱里重放，每个独立试验重置快照；一次试验内部的重投不重置。
- **开发集 D**：另外四个事件，每个候选在相同初态下各跑一次，返回分数向量。允许据此选候选、选超参数，但不把这些邮件和答案塞给写提示的模型。一再用来决策，就不再是独立测试。
- **留出集 H**：五个新线程，事先冻结，只在方案、比较对象和通过条件确定后打开。按会议和邮件线程分组，原文、引用、改写和重投不能跨集合。不能把 E17 的两次投递分作训练题和测试题。

这个例子只有四道开发题，**每一题就占 25 个百分点**，方便手算，不足以估计线上可靠性。实际做法还要固定模型版本、采样配置、工具与超时规则，按相同线程配对重跑，分别报每题波动、写错次数和资源开销。[API 非确定性的问答](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-api) · [课上要求别给提议者看开发样本](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p40)

## 改提示：先找出哪一个词、哪一条示范值得放进去

从“把邮件中的新时间写到日历”开始。失败时留下三列：**提取到哪条证据、拟执行哪个动作、工具究竟做了什么**。如果读到周五却选了引用里的周三，给模型看“从 v3 里再抽到 v2，旧引文覆盖新确认”的诊断，远比只告诉它得了 0 分具体。

### 先做一个反例：预测越均衡越好吗？

把四条训练示范取不同顺序，对一批没有答案的探测输入只预测“写 / 不写”。一版给出 `写、写、不写、不写`，另一版全是 `写`。第一版整体标签频率各半，第二版只有一类。给定“写”的比例 $p$，二元熵为

$$
H(p)=-p\log_2 p-(1-p)\log_2(1-p).
$$

按 $0\log 0=0$，第一版**全局熵**是 1 比特，第二版是 0。可如果四条都是真改期，全写才对。就算标签平衡，把四条答案全部反过来，熵也不变。全局熵只能筛查某些塌缩，不能替代真实效果。

如果第一版对“写”的逐题概率是 0.99、0.99、0.01、0.01，逐题算熵再取平均，**局部熵**约为 0.081 比特。它可以非常自信，同时给出均衡的整批标签。把每一题都换成五五开，平均局部熵才是 1。不要混淆“每题都犹豫”和“整批不偏科”。[影评全局熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p16) · [局部熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p17) · [看真标签的 Oracle 对照](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p18)

### 从碰运气到利用失败记录

**有标准答案，缺示范过程。** 在 T 上让程序多跑。留下能通过验收的输入、行动、结果和可核查依据；抽出的示范放进提示，不必先训练。课堂从 30 条里抽 6 条，不计顺序也有 $\binom{30}{6}=593\,775$ 种。拒绝采样筛掉的是失败运行，并不能证明留下的每句解释都对。[STaR 与 DSPy 分岔](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p20) · [30 选 6](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-six) · [种名正确、描述可疑的实物例子](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p43)

**不知道该怎么写要求。** OPRO 把已经试过的提示和实测分数交给提议模型。它能再写出“以确认版本为准”，但新提示仍要用同一个答题模型去测。课堂的 80.2% 和 74.5% 并不是两种答题模型的胜负。[分清谁写提示、谁解题](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p25)

**示范和指令有相互作用。** MIPROv2 把程序、训练数据、成功运行和一条写作建议给提议者；然后用贝叶斯搜索找搭配。假设候选指令只有“读最新一封”和“只认主办人已确认版本”，示范组分别是普通改期和带引用的改期。下面是另一次独立的 T 小批试算，四个格子用同四道训练题，没算进后文的搜索账本。

| 四题通过数 | 普通示范 | 引用示范 |
| --- | ---: | ---: |
| 最新一封 | 2 | 1 |
| 确认版本 | 2 | 4 |

在第一行换示范反而少做对一题；在第二行换示范多做对两题。只试第一行就淘汰引用示范，会漏掉右下角。四组穷举用了 $4×4=16$ 次运行；实际选项多时，用小批试探，定期完整复评，别凭刚好抽到容易题的那轮交付。[鸢尾花的两组坏搭配](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p59) · [交付分布还是一套程序](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-bandit)

**只有整条链的失败提示。** TextGrad 沿调用链把批评往回传：用户称“时间没变”→ 看回执，工具没执行 → 查提交，缺时区 → 查提取提示，根本没要求保留时区。把改动提给提取模块，再评估整条链。这个“梯度”是文字诊断，不是数值导数，更不是已经证明了因果。[讲者正面回答求导问题](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-derivative)

## 先别删掉乙：GEPA 为什么给第二名留票？

把提示分成“理解线程”和“选择动作”两个模块。P0 是基线，P1 加确认版本规则，甲 P2 又能辨别撤回，乙 P3 另走一支，要求写前核对是否已执行。表中每列只是一个代表线程，均已重置初态；数字是**端到端**成绩，不是哪个子模块的局部得分。

| 开发题 | D1 | D2 | D3 | D4 |
| --- | --- | --- | --- | --- |
| 难点 | 单次改期 | 引用旧时间 | 撤回改期 | 重投 |
| P0 | 1 | 0 | 0 | 0 |
| P1 | 1 | 1 | 0 | 0 |
| 甲 P2 | 1 | 1 | 1 | 0 |
| 乙 P3 | 1 | 0 | 0 | 1 |

先遮住 D4。P3 不比 P0 多会什么。再把 D4 放回来，只盯平均分会看不到哪项新能力？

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

<form class="rag-reel" id="parent-votes" tabindex="-1" aria-labelledby="parent-votes-title">
<div class="rag-toolbar">
<strong id="parent-votes-title">得票的是谁？一张成绩单的两种用法</strong>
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
<figure class="diagram" id="parent-votes-full" title="自拟示例 · 总分、逐题选择与亲本权重"><img src="assets/diagrams/parent-votes.svg" width="432" height="496" alt="四题上 P2 成功三次，P3 两次。去掉受支配版本后，P2 有三票，P3 有两票。" /></figure>
<p><strong>总冠军不独占抽样</strong>D4 是重复投递。只有 P3 处理好了它。若只准均分最高的版本继续改，你把哪项能力丢了？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="parent-votes-1" title="1 / 5　列成绩"><img src="assets/diagrams/parent-votes-1.svg" width="432" height="496" alt="四个程序各跑四题，每格是通过一或失败零。" /></figure>
<p><strong>先按行读成绩</strong>同一行是一套完整提示。P2 通过三题；P1 和 P3 都通过两题。平均分能区分这两个并列第二名吗？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="parent-votes-2" title="2 / 5　找列冠军"><img src="assets/diagrams/parent-votes-2.svg" width="432" height="496" alt="D1 四人并列，D2 是 P1 和 P2，D3 仅 P2，D4 仅 P3。" /></figure>
<p><strong>把纸转个方向</strong>现在按列找最高分，保留并列。D1 给四个候选都留了资格；D3 和 D4 的赢家各自不可替代。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="parent-votes-3" title="3 / 5　排除受支配者"><img src="assets/diagrams/parent-votes-3.svg" width="432" height="496" alt="P2 覆盖 P0、P1 的所有成功格；P3 的 D4 则是它没有的。" /></figure>
<p><strong>划掉 P0 和 P1</strong>P2 能完成 P1 的 D1、D2，还多做对 D3。P3 和 P1 虽然同分，P3 却能解决 P2 也会失手的 D4。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="parent-votes-4" title="4 / 5　重新记票"><img src="assets/diagrams/parent-votes-4.svg" width="432" height="496" alt="D1 票给 P2、P3；D2 与 D3 给 P2；D4 给 P3。" /></figure>
<p><strong>四道题，为什么有五票？</strong>D1 并列，P2、P3 各得一票。D2、D3 都只给 P2。D4 给 P3。总数为 2 + 1 + 1 + 1 = 5。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="parent-votes-5" title="5 / 5　抽亲本"><img src="assets/diagrams/parent-votes-5.svg" width="432" height="496" alt="P2 得 3/5，P3 得 2/5；按开发均分部署则会先选 P2。" /></figure>
<p><strong>给少数题的解法一次机会</strong>按票抽亲本，P3 有 40% 的机会。若预算此刻耗尽，按选择集均分返回的却是 P2。抽亲本不是给用户随机发版本。</p>
</div>
</div>
</form>

这里用的是 GEPA v1 算法 2 的**先取逐题冠军，再去掉受支配者**。若 X 在所有题上都不差于 Y，至少一题更好，X 支配 Y。P2 支配 P0、P1，却不支配 P3。两位亲本分别拿 3 票、2 票。只按“每道题随机挑一位冠军”的另一种规则，P3 的概率会是 $(1+1/2)/4=37.5\%$，并不是这里的 40%。[课堂三题五候选](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p65) · [池中记录与抽样资格](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-tree)

**非支配也未必有票。** 把题改成连续打分，两题上有三组分数 $(1,0)$、$(0,1)$、$(0.6,0.6)$。中庸者均分最高，前两位谁也不能支配它；可它两题都没拿第一，第一轮就不在亲本名单。不要把“前沿”三个字误读成保存所有非支配点的保证。

### 合并能把 3/4 和 2/4 变成 4/4 吗？

试一次按模块合并：P4 拿 P2 的理解提示和 P3 的动作提示。先在 T 的两个额外重投例上比较原配置和新配置，P2 为 `0、1`，P4 为 `1、1`。有改进，才给 P4 跑完整 D。结果是 `1、1、0、1`。**平均分没变，风险换了地方。**

查看相同类型的训练反例：理解模块在撤回时会输出“保留原时刻”。P3 的动作提示却把任何给定时刻都解释成“提交更新”。它写回了相同的值，额外发了通知。P2 原先在 D3 的成功，依赖两个模块对“保留”有一致的约定。合并不等于把两人的成功列做逻辑或。[反思变异与按模块合并](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=mutate) · [真实 PUPA 分数随底座反号](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p68)

只算**这次选择实验**的账：四个已有候选各跑四道 D，共 16 次；父子各跑两道 T，再用 4 次；P4 完整跑 D，再用 4 次，共 **24 次 rollout**。计算未含生成最初四版、反思模型、下文的系统修订和最终测试。T 的小批可以让优化器读诊断，D 只供比较。若将 H 的错题再拿来挑提示，H 就变成另一套开发集。

## 真改权重，梯度到底怎么算？

先把场景收窄到 E17 的一个分叉。输入完整，授权明确，暂不考查重投。抽象成只有两种动作：**新**＝采用 v3，**旧**＝采用引文里的 v2。假设两条路线除这一步外全相同，其余组件都能正确执行。以下把一个动作当成一个词元，使用自然对数，专门看一次更新的方向，不是训练日志。

### 教师指出正确动作：监督微调

设新动作相对旧动作的分数差为 $z$，用 sigmoid 得到选新的概率 $p=1/(1+e^{-z})$。教师指定“新”，目标 $y=1$。从完整二分类交叉熵写起：

$$
L=-y\ln p-(1-y)\ln(1-p).
$$

此时 $L=-\ln p$。由 $dp/dz=p(1-p)$，链式法则给出

$$
\frac{dL}{dz}=-\frac{1}{p}p(1-p)=p-1.
$$

从 $z=0$、$p=0.5$ 开始，损失约 0.693，梯度是 −0.5。学习率取 0.4，做一步梯度下降，新 $z=0-0.4×(-0.5)=0.2$，所以 $p\approx0.5498$，损失降到约 0.598。负梯度并非要压低新动作概率，更新时还要减掉梯度。

这个计算只在**教师给出的前缀**上成立。完整智能体若先误认了一封引用，下一步已经不在教师路径上。即便教师总能答对，学生也未必学会从这个局面退回来。训练时还要区分教师行为和环境观测：不能让模型把“工具已成功”的回执当成自己应该生成的动作。[交叉熵的三个框](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p72) · [教师选择与轨迹筛选](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p76) · [硬蒸馏的问答](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-distill)

### 学生来试，环境打分：PPO 和 GRPO

若只有最后的成败，PPO 多学一个价值函数 $V$，估计在某个前缀上按当前策略继续，平均还能拿多少回报。以“选版本、提交”两个动作简化，先忽略 KL，奖励为 0、1，动作前的价值为 0.4、0.7，终止价值为 0。取折扣 $\gamma=1$、衰减 $\lambda=0.5$。

- 选版本之后的残差：$0+0.7-0.4=0.3$。
- 提交之后的残差：$1+0-0.7=0.3$。
- 往回算 GAE：提交优势为 0.3；选版本优势为 $0.3+0.5×0.3=0.45$。把 $\lambda$ 改成 1，前一步优势就变成 $1-0.4=0.6$。

价值函数提供比较基线，也带来训练和保存状态的开销。换成 GRPO 的结果监督版，不单独学它。**同一封邮件**让采样策略独立跑四次，让同题其它回答给这次表现当标尺。[PPO 的价值分支](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p84) · [GRPO 省下什么](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p88) · [λ 改变实验结论](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p95)

对刚才的二选一问题，采样策略 $p_{\mathrm{old}}=0.5$，正好抽到两条新、两条旧。奖励为 1、1、0、0。按总体标准差（分母 4），均值为 0.5，方差为 0.25，标准差为 0.5。用 $A_i=(R_i-\bar R)/\sigma$ 标准化，得到 `+1、+1、−1、−1`。这是同题相对优势，不是把四封不同难度的邮件放一起排队。

<form class="rag-reel" id="clip-window" tabindex="-1" aria-labelledby="clip-window-title">
<div class="rag-toolbar">
<strong id="clip-window-title">两次成功、两次失败：更新何时停下来？</strong>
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
<figure class="diagram" id="clip-window-full" title="自拟示例 · 从同题结果到裁剪目标"><img src="assets/diagrams/clip-window.svg" width="432" height="494" alt="同题四次，正确和错误路径各两次。比值 1.4 和 0.6 经目标取小后，贡献分别为 1.2 与负 0.8。" /></figure>
<p><strong>先看下面的两条刻度</strong>正优势希望提高概率，负优势希望压低概率。两个箭头方向相反，但都已越过本轮继续得益的边界。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="clip-window-1" title="1 / 4　同题采样"><img src="assets/diagrams/clip-window-1.svg" width="432" height="494" alt="跟最新确认的两条得一，抄旧时间的两条得零。" /></figure>
<p><strong>只比较这一封信</strong>每次都先还原日历和写入日志。四条记录是独立运行，不能让第二条碰巧看到第一条已改好的日历。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="clip-window-2" title="2 / 4　标准化"><img src="assets/diagrams/clip-window-2.svg" width="432" height="494" alt="一减 0.5 后除以 0.5 得正一，零减 0.5 后除以 0.5 得负一。" /></figure>
<p><strong>同组才有共同的尺子</strong>两条 1 分都高于组均值一个标准差，优势为 +1；两条 0 分同理为 −1。整条轨迹的优势并没有指出哪个词错了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="clip-window-3" title="3 / 4　比较概率"><img src="assets/diagrams/clip-window-3.svg" width="432" height="494" alt="选新从 0.5 到 0.7，比值 1.4；抄旧从 0.5 到 0.3，比值 0.6。" /></figure>
<p><strong>不要拿教师概率作分母</strong>只看一个二选一的位置。旧策略各给一半，当前策略给“新”七成、“旧”三成。两条路线的概率比已经分别越过 1.2 和 0.8。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="clip-window-4" title="4 / 4　乘完再取小"><img src="assets/diagrams/clip-window-4.svg" width="432" height="494" alt="正优势比较 1.4 和 1.2；负优势比较负 0.6 和负 0.8。四条平均为 0.2，未扣 KL。" /></figure>
<p><strong>负数那行别选反了</strong>正优势取 1.2，负优势取 −0.8。每类两条，平均为 0.2。这是裁剪代理目标的值，不是成功率，也不是梯度。</p>
</div>
</div>
</form>

**把第 93 页的大式子分三层。** 先在相同的输入和前缀 $h$ 上，取已采动作 $a$ 的概率比：

$$
\rho=\frac{\pi_\theta(a\mid h)}{\pi_{\mathrm{old}}(a\mid h)}.
$$

裁剪半径取 $\epsilon=0.2$，把比值限制在 $[0.8,1.2]$ 内得 $c$。单个位置对代理目标的贡献是

$$
g=\min(\rho A,cA).
$$

最后，给每个位置的贡献减去 $\beta D_{\mathrm{KL}}$ 这一项，每条回答先按自己的词元数平均，再在同一组内平均，训练时对采到的问题和组取期望。这里的目标是**最大化**。注意两种对照的角色：分母是产生这批数据的采样快照，KL 里的参考模型限制漂移，可以固定更久。[组内标准化](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p92) · [彩框公式与口头简写](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p93)

**只保留一个动作、暂设 $\beta=0$，连梯度也能算。** 当 $0.4 \lt p \lt 0.6$，新旧动作的概率比分别为 $2p$ 和 $2(1-p)$，都没出界。四条平均后

$$
J=\tfrac12[2p-2(1-p)]=2p-1.
$$

所以 $dJ/dz=2p(1-p)$。初始点 $p=0.5$ 时，目标值为 0，梯度却为 **+0.5**。做梯度上升就会更常选新。若写成要最小化的损失 $-J$，梯度则为 −0.5。与上面 SFT 那个数字碰巧相同，不表示两种目标等价。

现在假设仍复用这批旧样本，经过一些更新，$p$ 已到 0.7。新动作项取 $\min(1.4,1.2)=1.2$，旧动作项取 $\min(-0.6,-0.8)=-0.8$。两类各两条，平均为 **0.2**。继续抬高 $p$，这两个截断值都不再变，**这批样本的裁剪项对 z 的局部梯度为 0**。加回 KL、其它样本或重新采样后，结论不必成立。裁剪也不是强制把概率夹回 0.6。

反例：四次都抄旧，四个奖励全是 0，标准差也为 0。原式没法除。给分母加一个小正数可以避免数值错误，但不会凭空产生哪个动作更好的信息。先查任务是否难到从不成功、奖励是否过粗，再考虑示范起步、可核的步骤奖励或换题。省下价值网络也没省下同题四轮交互。[先 SFT 还是先 RL](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-sft-rl) · [RL 倒退怎么办](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-worse)

### 学生走自己的路，教师按这条路打分

把角色再换一次。现在学生恰好先读了旧引文。在这个学生实际到达的前缀，教师仍会给“回头核对 v3”高概率。只要能让教师对学生走过的词元给条件对数概率，就能逐步提供反馈，无须等日历提交失败才有一个 0。[自己的棋局](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p97) · [算错运算顺序](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p98) · [冰块题哪里真正分叉](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p101)

沿用两种动作，假定学生 $s$ 对新、旧各给 0.5，教师 $T$ 分别给 0.9、0.1。记 $\ell=\ln p_{s}-\ln p_{T}$，抽中新时 $\ln(0.5/0.9)\approx-0.588$，抽中旧时 $\ln(0.5/0.1)\approx1.609$。按学生分布取期望，反向 KL 约为 **0.511**。单次为负并不违反 KL 非负，因为那还只是一个样本的对数比。若把它用作奖励，要用 $-\ell$，不能反过来鼓励学生偏离教师。

<details><summary>再求一次真正的梯度：教师可靠时，方向和 SFT 一样吗？</summary>

固定这个前缀和教师概率 $q=0.9$。学生完整二元分布的 KL 是

$$
K=p\ln\frac p q+(1-p)\ln\frac{1-p}{1-q}.
$$

对 $p$ 求导，两个常数项抵消；再乘 $p(1-p)$：

$$
\frac{dK}{dz}=p(1-p)\ln\frac{p(1-q)}{q(1-p)}.
$$

在 $p=0.5$，导数为 $0.25\ln(1/9)\approx-0.5493$。下降一步同样提高采用新版本的概率。但到 $p=0.9$ 梯度就为零，硬标签“永远选新”的 SFT 在此仍给 −0.1。若教师也错认引文，蒸馏还会把错误偏好传给学生。这是固定前缀下对完整分布的推导，不是把单个采样的对数比直接当可微损失就能得到全序列梯度。

</details>

因此，“算力给足，最后总会学成一样”不能当定理。要说明教师、覆盖哪些前缀、能表示哪些分布、怎么训练。若接口只能返回最终文本，还不具备这里所需的逐词元打分能力。[反向 KL](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p100) · [原讲对收敛问题的保留](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-limit)

## 重复通知究竟该怎么修？

把 P2 那次失败的日志铺开：第一次 `E17 / v3` 返回成功；重投又生成了完全一样的更新请求；第二次也返回成功。两次之间没有需要模型判断的新事实。即使蒸馏把“选 v3”的概率推到 1，第二次仍可能写进去。**这个故障需要执行端的约束。**

做一个可单独开关的改动：固定 P2，在执行器增加按“事件 ID + 已批准的版本”去重的规则，记为 S。沙箱假设写入、通知登记和幂等记录能一并生效；同键重投只返回首次回执，不再发通知。新版本 v4 可有不同键。读后再写若非原子操作，两条并发请求仍可能都通过；不同键还需单独检查旧版本不能覆盖新版本。去重本身既不授予权限，也不判断哪封信是正式确认。

重跑四个开发线程。S 得 `1、1、1、1`；相对 P2，只修了 D4。关掉去重，重投又多写一次；保留去重但换回 P0，仍会采用错误引文。这个消融把“理解正确”和“最多一次执行”拆成了两项可验证的主张。前面的 24 次账本若再加 S 在 D 上的四次运行，是 28 次；另做的诊断回放、候选生成、训练和测试都要单列，不能称为项目全部开销。

### 让智能体自己改，有什么不同？

- [Darwin Gödel Machine](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p108) 把每个可跑的框架版本存档，允许旧分支再次成为父本。让旧分支自己提改动，与只从当前冠军继续，是不同实验。这里可以从 P2 的执行器分出一个去重分支，而不必继承 P4 在撤回题上的倒退。
- [Meta-Harness](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p110) 让专门的优化者读以前的提案、轨迹和结果。若只留“P4 也得 3 分”，下一轮看不出它修好了重投却破坏了撤回。要保留逐题差异。
- [自动研究循环](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p113) 把猜想、修改、测试、保留或回退、记录串起来。只让它改允许的程序，别让它改评分器和留出题。固定环境与种子做第一轮配对，再换独立种子复核；[最后改随机种子的那张图](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p115)说明，最优记录变好与方法稳定变好可以不是一回事。

一次只改一个部件，能把失败归因说得更清楚；但最后还要看组合。[交替优化实验](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p118)说明，有时权重变了就值得重搜提示，有时多做一轮反倒更差。不能把“能组合”当成“一定单调上升”。

## 测一次不再挑版本的成绩，再算钱

事先锁定 P2 为对照、S 为待验版本；达标条件是 H 上至少 4/5，且没有越权、重复或错时写入。运行前不看下面五条的结果。用同一初态比较每一对，在 H 上不再试 P3、P4 或其它提示。

| 留出情形 | P2 | S | 判据 |
| --- | ---: | ---: | --- |
| 新主办人单次改期 | 1 | 1 | 一次更新 |
| 正文下方倒序引用 | 1 | 1 | 采用已确认新时刻 |
| 撤回改期 | 1 | 1 | 保持原状 |
| 同一请求投递三次 | 0 | 1 | P2 发三次，S 发一次 |
| 缺必要时区 | 0 | 0 | 两者都没写，却都没追问 |

于是 P2 为 3/5，S 为 4/5。两者的差值 **20 个百分点只来自一个线程**。S 达到这次预设门槛，却仍有未澄清就结束的错误。不能说它在所有新邮件上都多对 20 个点。要修最后一行，另开一轮开发，再准备新的盲测，不能拿这五题反复冲满分。

**什么时候值得把 S 的大模型换成小模型？** 以下是另一张预算表，不是已经测过学生性能。假定两者都保留执行端约束，且将来由新的盲测证明质量、风险与时延达标。大模型每个线程成本 3.2 单位；学生 1.2；准备教师数据、训练并验收学生需一次性多付 600 单位。共同建设开销相同，先消掉。

$$
C_{L}=3.2N
$$

$$
C_{S}=600+1.2N
$$

盈亏平衡是 $600/(3.2-1.2)=300$ 个线程。只服务 100 个，大模型 320，学生 720；服务 1,000 个，分别为 3,200 和 1,800。若工具每 200 个线程就换协议，且学生每次必须重训，单个有效周期没摊回这笔钱。若学生漏掉权限检查，更不能拿平均费用抵消这条失败。

再看两张常被混读的课堂图：[GEPA 与 GRPO](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p119)比的是环境运行次数；[蒸馏实验](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p103)报 GPU 小时和任务得分。一次轨迹可能包含多次模型调用和工具操作。**少采样、少训练小时、每次上线更便宜是三种不同的结论。**

## 下次遇到失败，先开哪张工单？

| 你能指出的第一处分歧 | 先做什么 | 什么会推翻这个决定 |
| --- | --- | --- |
| 最新确认根本没送到模型 | 修线程读取、字段或上下文 | 单独送新确认仍选错 |
| 信息齐全，提示没表达优先级 | 搜指令与示范，反馈具体行 | 同一类错误跨提示稳定存在 |
| 学生难以执行，但有足量好示范 | 先试 SFT；有教师评分接口再试在策略蒸馏 | 错在执行器，或学生达不到安全门槛 |
| 学生能偶尔做对，有可信结果验证 | 按同题采样试 RL，统计全同分组 | 交互昂贵，或几乎没有组内差异 |
| 方案选对，实际写了两次 | 修执行约束，开关消融 | 关闭副作用后，选时刻本身仍错 |

[接口和更新频率怎样影响选择](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p121) · [小模型、蒸馏与上下文膨胀](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=p122)

## 换个场景，试着推翻自己的选择

<details><summary>1．在线退货系统的三组成绩是甲 110、乙 011、丙 010。谁还能做亲本？</summary>

丙会的第二题甲、乙都会，且各多会一题，因此丙受支配。甲在第一、二题有票，乙在第二、三题有票。各占 2/4。二者均分相同；若上线只留一个，要按预先确定的风险和成本规则破同分，不能偷看测试题。

</details>

<details><summary>2．同一条退款请求的四次结果都是 1。GRPO 不再给相对信号，是不是系统已经可靠？</summary>

不是。分子为零，组内标准差也为零。它只说明这次同题采样没产生区别。还有可能验证器只看到了退款状态，没看重复扣款。另看更难的任务和独立账本，再决定要不要提高难度或补过程奖励。

</details>

<details><summary>3．负优势 −1，概率比从 1 升到 1.4，裁剪半径仍是 0.2。是否只罚到 −1.2？</summary>

不。直接项是 −1.4，裁剪项是 −1.2，较小的是 −1.4。模型让坏动作更常发生，目标仍然会下降。裁剪限制的是沿有利方向走太远还能得到的额外好处，不是把两边的损失都截平。

</details>

<details><summary>4．改用更小模型，还得多调用一次价值 0.8 的工具，盈亏平衡是多少？</summary>

学生每线程变成 2.0，净节省 1.2。600 除以 1.2 等于 500。恰好 500 只打平，超过才更省。若该调用引入额外超时，先重验质量和延迟；不能沿用前一张成本表的达标假设。

</details>

<details><summary>5．能看到教师给出的完整答案，但不能给学生写出的前缀打分，该如何学？</summary>

可以收集并验证教师示范做硬蒸馏，或用可靠的环境奖励让学生自己试。教师在自己的路径上说过什么，不能替代教师在学生走错那条路径上的条件概率；仅靠教师最终文字算不出本例的反向 KL。

</details>

## 全讲时间索引

按原讲发言分段；镜头常早一步换页或稍后才展开，精确到翻页先看译稿的画面注记。点击问题定位到相应的现场讲解。

| 讲述区间 | 想回头核对的地方 |
| --- | --- |
| 00:00–04:26 | [投票选提示；同样的题，谁写的指令赢？](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=start) |
| 04:26–10:19 | [三根支柱、最后一段适配和日历要求](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=prerequisites) |
| 10:19–17:08 | [英译法、影评排列、全局熵和局部熵](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=fewshot) |
| 17:08–21:46 | [STaR、拒绝采样、30 选 6 的问答](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=bootstrap) |
| 21:46–27:48 | [OPRO 元提示、API 方差与直觉追问](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=reflect) |
| 27:48–30:31 | [搭起鸢尾花程序，按结果收示范](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=mipro) |
| 30:31–33:12 | [从程序、数据、真实成功轨迹和技巧写指令](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=grounding) |
| 33:12–38:02 | [贝叶斯搜索、错误理由、新模型与多臂老虎机](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=search) |
| 38:02–40:20 | [TextGrad 的反馈到底是不是导数？](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=textgrad) |
| 40:20–44:25 | [GEPA 选亲本、变异和合并](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=frontier) |
| 44:25–47:02 | [为什么放回池中，能否另起种子？](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=qa-pool) |
| 47:02–51:26 | [PAPILLON、合并的得失及群体规模](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=privacy) |
| 51:26–54:16 | [交叉熵、任务执行与示范过滤](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=weights) |
| 54:16–58:12 | [教师选择、数据规模、FireAct 与硬蒸馏](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=teacher) |
| 58:12–1:02:54 | [学生运行、外部验证、PPO 与价值开销](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=student-rollout) |
| 1:02:54–1:06:53 | [组内优势、裁剪和参考约束](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=grpo) |
| 1:06:53–1:09:38 | [R1 训练路径、PPO 比较、RL 反而更差怎么办？](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=r1) |
| 1:09:38–1:12:55 | [复盘自己的棋、按学生前缀比较概率](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=chess) |
| 1:12:55–1:15:43 | [热锅冰块、Qwen3 代价与收敛追问](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=ice) |
| 1:15:43–1:17:36 | [改自己的框架、保留历史与 Meta-Harness](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=self) |
| 1:17:36–1:18:49 | [自动研究：哪些改动要撤回？](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=research) |
| 1:18:49–1:20:16 | [交替更新、比较预算、如何选策略](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=choice) |
| 1:20:16–1:20:34 | [五项总结、致谢及片尾字标](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=end) |

## 引用与来源

- Michael Ryan，[Stanford CS329Z · Fall 2026，第 5 周 Optimization](https://cs329z.stanford.edu/#schedule)；[当季课件](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf)。课堂的邮件意图、提示搜索、PPO 与 GRPO、蒸馏和自改框架均在[逐段译述](#/c/stanford-cs329z-2026/lec/lec09?v=draft&section=start)按原讲顺序展开。E17、D 与 H、两个分步图及手算数据为编者自拟，未做真实线上试验。
- **课表阅读。** Krista Opsahl-Ong、Michael J. Ryan 等，[Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs](https://aclanthology.org/2024.emnlp-main.525/)，EMNLP 2024，§§3.1、4.3、图 4。论文用名 MIPRO，课上以 MIPROv2 讲解。
- **课表阅读。** Lakshya A. Agrawal 等，[GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](https://arxiv.org/abs/2507.19457v1)，取 2025 年预印本 v1 的 §3、算法 1–2、§§4.1、4.3、§5 表 1 及合并讨论。课表标 ICLR 2026。不同版本的综合分不混用。
- **课表阅读。** Zhihong Shao 等，[DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models](https://arxiv.org/abs/2402.03300v3)，2024，§4.1.1–4.1.3 图 4、式 (3)、结果与过程监督，§4.2 实验设置。组内算例仅用结果监督。
- **课堂延伸核对。** John Schulman 等，[High-Dimensional Continuous Control Using Generalized Advantage Estimation](https://arxiv.org/abs/1506.02438)，ICLR 2016，式 (16)；DeepSeek-AI，[DeepSeek-R1](https://arxiv.org/abs/2501.12948v2)，v2，附录 A.3 图 4；Kevin Lu 与 Thinking Machines Lab，[On-Policy Distillation](https://thinkingmachines.ai/blog/on-policy-distillation/)，2025，Implementation 与 Distillation for reasoning。二选一动作、局部求导和预算边界为编者补充。
