---
source: John Yang · Stanford CS329Z · Fall 2026 · Data Selection & Quality
video: Stanford Online · y2cwbmOy12U · 1:14:57
license: 本站原创算例、讲解与图解；课程和论文各归原作者，不转载英文课件或课堂画面。
status: 日志、任务编号、试跑和成本均为自拟示例。时间索引定位官方录像的讲述段落，不等同于幻灯片切换。
---

# 数据选择与标注质量：同样放行三条，模型学到的东西一样吗？

日志整理助手试做八次，自动验收放行三条。你请人不看机器判决，按需求重新核算，也是三条。**你会放心地把机器挑出的三条全交给学生模仿吗？**

暂时别签字。这两份“三条”可能只重合一条。更麻烦的是，假如你只保留成功记录，事后连问题出在哪儿都查不清。

选数据有三个不同的问题：**判得准吗？这个学生现在练它能进步吗？这条走法值得照抄吗？** 第一问检查题面和验收，第二问要给同一学生同一道题多次机会，第三问得看动作和观察。最后才决定，把剩下的预算花在多跑几次、多收几类，还是多审一遍。[原讲为什么把任务和轨迹分开](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p09)

## 从一张工单开始：用户只要哪一小时的日志？

夜班同学想从多个服务的日志里查重复报警。给助手一份只读输入，要求：

> 只取 11 月 2 日 UTC 零点这一小时内的 `ERROR` 事件，按事件 ID 去重，提交 ID 列表。顺序随意，不能多、不能少，不能重复，也不要改动输入。

约定左闭右开，00:00:00 算，01:00:00 不算。全篇同一年。先从开发记录整理出六道候选，**每道题**保留原请求、可重置的输入快照和判定办法；**每次试跑**另存所用模型、工具、动作、观察、结果与验收版本。这样才有能力把旧输出交给新验收器重判，而不用重新付费生成。

| 题 | 变化 | 先查什么 |
| --- | --- | --- |
| A | 已是 UTC，恰有边界事件 | 是否错收 01:00 |
| B | 时间带不同偏移 | 是否先换算 UTC |
| C | 存在重传的事件 | 保留哪几个 ID，是否有重复 |
| D | 文件被截成多段，完整内容可取 | 能否跨段恢复同一条记录 |
| E | 有行缺时区，也没有默认时区 | 题面能否推出唯一成员集合 |
| F | 读取的是仍在写入的目录 | 同一份解答能否复测 |

### 先别找高手来跑，找三个人读题

以 E 为例，某条日志只写 `00:30`。按 UTC 读应收，按 UTC+1 读已是前一天，应舍。两个答案都讲得通，哪一个该被罚？

借用 [Verified 的分栏标注方式](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p16)：让三人独立判断**说明是否明确**、**验收是否会拒绝合理解**，各记 0 到 3，2 起算严重。假设 E 的说明栏得 `2、0、0`，后两人默认了服务器时区，第一人发现那只是习惯。多数票会放行；取最大值则隔离。先向业务方要时区约定，再重新出题。若只是把“2”改成“0”，题并没修好。

而 F 是另一种毛病：同一时段的迟到日志可能在两次运行之间才写进来。固定快照、关掉外部变化，再拿未完成的起点和已知正确的终点反复验收。按 [CodeMidas 的六格检查](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p22) 做类比，若起点两次都没过，参考结果四次里却有一次没过，仍先暂停。它告诉你**不可靠**，不告诉你一定是哪行代码出了错。起点与参考结果都稳定也只是必要检查，没覆盖到的合理答案仍会被判错。

E、F 暂不进入这一轮。单独记下原因和修订版本，不把它们算成模型的失败。大池子做严格评测，宁可少留一点；收训练题时也可以先修复疑例，不必让一次分歧永久淘汰某类输入。[课堂的 2、0、0 与主观标准](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=three-raters)

## 八次试跑：三条通过，为什么只敢教一条？

从余下四题中先抽 B、C 做一次深审，每题四次；这是**诊断用的小批**，不是线上随机样本。工具都给出了可解析的列表，原始输入没有变化。先别看验收器，把答案自己算一遍。

| B 的 ID | 日志里的当地时间 | 换算到 UTC | 收吗 |
| --- | --- | --- | --- |
| 11 | 11 月 2 日 00:30 +01:00 | 1 日 23:30 | 不收 |
| 12 | 11 月 2 日 01:05 +01:00 | 2 日 00:05 | 收 |
| 13 | 11 月 2 日 00:10 +00:00 | 2 日 00:10 | 收 |

三条都是 `ERROR`。B 的成员只能是 12 和 13。C 简单一些：三行都合时段、合级别，ID 依次为 `7, 8, 7`。保留 7 和 8 各一次。**成员要核对，顺序不必核对。**

旧版 V1 的作者图快，知道两题正好都该返回两个 ID，于是只检查“长度等于二，按非降序排列”。它既多管了顺序，又没管住成员与重复。下面先看它挑出谁，再按原工单复查。图中“过／拒”是程序的动作，“对／错”是人工独立判断。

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

<form class="rag-reel" id="audit-swap" tabindex="-1" aria-labelledby="audit-swap-title">
<div class="rag-toolbar">
<strong id="audit-swap-title">放行数没变，哪些样本换了？</strong>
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
<figure class="diagram" id="audit-swap-full" title="自拟示例 · 同为三条，选中谁？"><img src="assets/diagrams/audit-swap.svg" width="432" height="526" alt="旧验收和人工各选中三条，只有 B1 重合。仅修 B 后，判对的从四条变六条。" /></figure>
<p><strong>先看总数，再看样本号</strong>旧版和复查都放行三条，分开看似乎没事。沿同一行横读，你愿意把哪三条交给学生？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="audit-swap-1" title="1 / 5　只按旧验收取样"><img src="assets/diagrams/audit-swap-1.svg" width="432" height="526" alt="旧版放行 B1、B2、C1，其余五条拒绝。" /></figure>
<p><strong>先圈出旧版的三条</strong>框架写着三次成功。先锁定 B1、B2、C1，别把被拒的五条从日志里删掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="audit-swap-2" title="2 / 5　独立重算目标"><img src="assets/diagrams/audit-swap-2.svg" width="432" height="526" alt="人工按题意检查，B1、B3、C2 正确，两列通过数相同。" /></figure>
<p><strong>另请人按题面重做</strong>不要先看旧标签。人工只认正确成员、无重复，不要求次序。结果也有三条通过，可信吗？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="audit-swap-3" title="3 / 5　找出误收的输出"><img src="assets/diagrams/audit-swap-3.svg" width="432" height="526" alt="B2 时区判错，C1 重复编号。两条坏输出被收进正例。" /></figure>
<p><strong>同一行里，谁被错放？</strong>B2 和 C1 左边过、右边错。三个候选里有两个不能直接模仿，问题不在成功总数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="audit-swap-4" title="4 / 5　把误拒的找回来"><img src="assets/diagrams/audit-swap-4.svg" width="432" height="526" alt="B3、C2 只是次序不同，旧版误拒两个好输出。" /></figure>
<p><strong>再看被扔掉的五条</strong>B3、C2 是合法排列。若只审查通过者，你永远不会发现这两个好例子没被收进来。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="audit-swap-5" title="5 / 5　只修时区题的判法"><img src="assets/diagrams/audit-swap-5.svg" width="432" height="526" alt="修完 B 分支放行 B1、B3、C1。八条中判对六条，C1 与 C2 仍判反。" /></figure>
<p><strong>第三次还是放行三条</strong>新版已修 B2、B3，但 C1 和 C2 仍错。三次计数一样，判决正确率却从 4/8 变成 6/8。</p>
</div>
</div>
</form>

| 记录 | 提交 | V1 | 按题面复查 | V2 |
| --- | --- | --- | --- | --- |
| B1 | 12, 13 | 过 | 对 | 过 |
| B2 | 11, 12 | 过 | 错：混入前一天 | 拒 |
| B3 | 13, 12 | 拒 | 对：次序自由 | 过 |
| B4 | 12 | 拒 | 错：漏了 13 | 拒 |
| C1 | 7, 7 | 过 | 错：重复且漏了 8 | 过 |
| C2 | 8, 7 | 拒 | 对：次序自由 | 拒 |
| C3 | 7 | 拒 | 错：漏了 8 | 拒 |
| C4 | 7, 8, 7 | 拒 | 错：重复 | 拒 |

V1 与人审的交集只有 **B1**。若把 V1 放行的 B1、B2、C1 都当示范，收下三条里错两条。若只复查放行的，就算把这两条撤掉，也捞不回 B3、C2。这和 [scikit-learn 的弃用警告](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p15) 是同一个毛病：验收拿一条没告诉用户的格式要求当作正确性的替身。

### 修了一处，为什么成功率一点没动？

假设 B、C 是两个数据源，各有自己的验收分支。V2 **只修 B**：用独立参考结果审成员，核对唯一 ID 数是否等于列表长度，不再强求排序。C 分支沿用 V1。所有提交原封不动重放。

旧版把两条坏输出放进来，又把两条好输出挤出去，判对 4/8。新版 B2、B3 两处都改对，C1、C2 仍判反，判对 6/8。两个版本报的通过率却都等于 3/8。**通过率是验收器说了几次“过”，不是验收器说得有多准。**

要选检查器，分开问能拦住多少坏结果、会冤枉多少好结果。这里沿用 [EvalGen 的两个分母](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=reading-validators)。设 $c$ 为坏结果拦截率，$f$ 为好结果误拒率。人审给了 5 个坏结果、3 个好结果，所以：

| 检查 | V1 | V2 |
| --- | ---: | ---: |
| 坏的被拦下 $c$ | 3/5 | 4/5 |
| 好的被错拒 $f$ | 2/3 | 1/3 |
| 放行中真正合格 | 1/3 | 2/3 |
| 全部判决与人一致 | 4/8 | 6/8 |

把 $c$ 和好结果放行率 $1-f$ 取调和平均，得到论文的对齐指标：

$$
H=\frac{2c(1-f)}{c+(1-f)}.
$$

V1 是 $3/7\approx42.9\%$，V2 是 $8/11\approx72.7\%$。想一想为什么不能拿 $c$ 与 $f$ 直接平均：误拒上升不应当成为加分项。若抽到的全是好输出，就没有坏例可算 $c$，不要填个零凑平均。

**到这里可以用 V2 训练了吗？** 不可以。C1 会被作为正例重复教，C2 反而被压下去。把 C 也改成独立核对成员与唯一性，再用新输入测试。只对比集合还不够：`7,8,7` 转为集合后也是 `{7,8}`，会放过 C4。下面的手算一律采用人审标签，不假定新程序已经通过独立验收。

检查时把失败原因写到具体层次：列表能不能读，工具是不是真返回了这些行，返回结果是否满足最初意图。前两关全过也不能推出第三关。[APIGen 怎样把三类问题拆成流水线](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p19)

## 现在可以谈难度了：一个小错误就能把训练方向翻转

先把 A、D 加回来。A 的四次都对，D 的四次都没通过最终验收，但不一定错在同一步；这八次也已经按题面复核。用 1 表示成功，0 表示失败。

| 任务 | 第一轮四次 | 先练吗 | 理由 |
| --- | --- | --- | --- |
| A 整点 | `1 1 1 1` | 否 | 全会，组内无差别 |
| B 时区 | `1 0 1 0` | 是 | 可比较成功与失败路径 |
| C 去重 | `0 1 0 0` | 是 | 有一条能做成 |
| D 截断 | `0 0 0 0` | 否 | 暂时没走通，不等于题坏 |

**为什么 B 的误标比报表上看起来糟？** 设这道题四次奖励是 $r_i$。按本例的总体标准差计算，简化的组内相对优势取：

$$
A_i=\frac{r_i-\bar r}{\sigma_r}.
$$

B 的组均值和标准差都是 0.5。有了正确标签，四次对应 $+1,-1,+1,-1$。若沿用 V1，成功次数还是两次，均值、标准差也不变，但符号变成 $+1,+1,-1,-1$。**B2 混入昨天的报警却被鼓励，B3 仅仅换了次序就被压制。** 看一眼混合组的数量也发现不了这个问题。

C 的组均值是 $1/4$，标准差是 $\sqrt{3}/4$。成功那次的相对优势是 $\sqrt{3}$，另三次分别是 $-1/\sqrt{3}$。旧版会把唯一强正信号从 C2 移到 C1。这里算的是奖励给出的相对方向，不是整项策略梯度，也没有说每个失败步骤本身都错了。[回看八次中全对的那一行](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p25)

A 和 D 则连分母都成了零。实现里要跳过或稳定化，不能真的除以零。在只用组内相对终局奖励的设定中，这两组没有方向。若另有过程奖励、模仿目标，结论会变。A 可以留作回归测试，D 可以补一段接续示范，或稍后重新试。

<form class="rag-reel" id="refresh-pool" tabindex="-1" aria-labelledby="refresh-pool-title">
<div class="rag-toolbar">
<strong id="refresh-pool-title">学生进步了，练习题要不要换？</strong>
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
<figure class="diagram" id="refresh-pool-full" title="自拟示例 · 同一题池，隔一轮重选"><img src="assets/diagrams/refresh-pool.svg" width="432" height="526" alt="首轮选 B、C；更新后 B 四次全成、D 首次做成，第二轮应选 C、D。" /></figure>
<p><strong>两轮的名单各有两题</strong>只看名单大小，很容易以为题库没变。对照 B 和 D 的四个圆点，找出一次退出和一次进入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="refresh-pool-1" title="1 / 5　先看第一轮试跑"><img src="assets/diagrams/refresh-pool-1.svg" width="432" height="526" alt="A 至 D 各跑四次，分别做对四、二、一、零次。" /></figure>
<p><strong>每一道题单独比较</strong>这次只用按真实目标复核后的标签。实心代表成功。四题各四次，不把十六次混作一个组。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="refresh-pool-2" title="2 / 5　只保留组内有差异的"><img src="assets/diagrams/refresh-pool-2.svg" width="432" height="526" alt="A 全对、D 全错，B 与 C 有成败对照，先练 B、C。" /></figure>
<p><strong>两端暂时都不练</strong>A 和 D 同样没法从组内排出优劣，原因却可能相反。D 留在候选池，不能永久删除。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="refresh-pool-3" title="3 / 5　更新模型，再跑同样的题"><img src="assets/diagrams/refresh-pool-3.svg" width="432" height="526" alt="第二轮 A、B 全对，C 成两次，D 成一次。" /></figure>
<p><strong>把新检查点放回原题</strong>不换题面、验收和试跑次数。假设这回 B 全成，C 成两次，D 终于成了一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="refresh-pool-4" title="4 / 5　如果照抄旧名单"><img src="assets/diagrams/refresh-pool-4.svg" width="432" height="526" alt="仍用 B、C 只能得到一组混合奖励，错过了 D。" /></figure>
<p><strong>旧名单浪费一个位置</strong>原有的 B 只剩全对，旧名单中能比较的只剩 C。D 在名单之外，进步不会被自动看见。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="refresh-pool-5" title="5 / 5　让 D 进来，B 先毕业"><img src="assets/diagrams/refresh-pool-5.svg" width="432" height="526" alt="按新试跑结果选 C、D，在两个名额里恢复两组混合奖励。" /></figure>
<p><strong>两个名额仍然都能用</strong>B 暂时退出，保留 C，换入 D。恢复的是有效对照组数，不是证明更新后在独立测试上更好。</p>
</div>
</div>
</form>

第二轮仍给相同的题、相同的工具和四次机会。假设 A、B 全对，C 变成 `1 0 1 0`，D 变成 `0 0 0 1`。锁死早先名单，B、C 两个名额中只有一个再能比较；刷新后 C、D 两个都能用。[为什么模型进步会让题池过期](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p31)

### 四次没成，有多大把握说它太难？

只为估算筛选噪声，假设同一道题每次独立，单次成功概率稳定为 $p$。抽四次能看到混合结果的概率等于 1 减掉两种极端：

$$
P(\text{混合})=1-p^4-(1-p)^4.
$$

若 $p=1/4$，全败概率为 $81/256$，全成概率为 $1/256$。能留下的概率只有 $174/256$，约 68%。一个本来偶尔能解的任务，近三分之一的机会会落进“全错”。连续试跑复用状态或搜索路径时，独立假设也可能不成立。

所以不把 0/4 当永久标签。可从两端抽样复查，也可在新模型上定期重筛。另一种办法像 [DAPO](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p27)，继续采样直到补足一批混合组；这能提高每次更新中有对照的题数，不保证总生成费更少。若全部任务都像 D，别在空池里永远重抽，先教最基本的动作。[为什么 SFT 往往先于 RL](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=sft-warmup)

若固定题池已经耗尽，WebRL 的思路是从未完成的**训练请求**生成新练习。例如增加半小时时差和跨日的组合，再交给独立验收器。不要让出题器看封存测试中的具体目录或参考答案，仅换一套服务名就混回训练。时间、服务族、任务模板应在造题前划分，合成后再查近重复。[同学追问：同分布和抄考卷的边界](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=qa-contamination)

## 再看同一份日志：哪些动作可以教给学生？

前面选的是**让当前策略练习的环境**。现在切换角色，假设这十六条是某位教师给新学生留下的记录。目标不再是比较同题多次得失，而是预测“给定此前的观察，接下来该做什么”。

### 把 B1 从头放一遍

假定 B1 的最终结果没错，回放却是这样。下表给一份**自拟**的片段标注，只给助手生成的动作计损失，用户文字和工具观察只作条件。

| 步 | 动作和新观察 | 直接教吗 |
| --- | --- | --- |
| 1 | 读工单，记下 UTC、左闭右开 | 1，提取约束 |
| 2 | 查看样本，看到 `+01:00` | 1，得到证据 |
| 3 | 原样重复读取，没有新增信息 | 0，冗余 |
| 4 | 时间解析格式填错，工具报错 | 0，不模仿这次格式 |
| 5 | 依据报错修正格式，先换算再筛 | 1，学习纠正 |
| 6 | 对照 UTC 窗口，提交 12、13 | 1，检查收尾 |

为何不把第 4 步整行删掉？那样第 5 步突然去改一个从没报过错的格式。保留它作为条件，不让它成为本次直接预测目标，才保住了修正动作的因果背景。[SWE-Prime 的两层选择](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p43) 与 [AgentRefine 的错误掩码](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p63) 都有助于理解这个区别。

把每步暂时压成一个等权目标，令 $m_i$ 表示教不教，$\ell_i$ 是预测那步的损失。则有：

$$
L=\frac{\sum_i m_i\ell_i}{\sum_i m_i}.
$$

这条记录的掩码是 `1 1 0 0 1 1`。如果六步损失分别为 1、2、4、5、2、1，全部平均为 15/6，改用掩码后为 6/4。后者更低，**不代表模型已经进步**，只是换掉了计算对象。真实训练通常按选中片段内的助手词元算，长短不同，保留上下文也不免费。

先确认“过关”本身可信，再决定学哪些动作。若提交列表正确，输入却被意外改动，那是整条不合规，需要回到独立快照核验，不能只遮掉出问题的那一步就把它当好示范。[原始通过率和合规解决率怎样背向变化](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p41)

### 如果 D 的四次全失败，还能救什么？

设 D1 做了三件事：找到截断位置；按请求号拼回完整事件；最后把一个正确 ID 写了两次。不能把整条当成功，也不必否定中间每一步。先问你能付多少代价。

- **只收成功（RFT）**：最简单，这四条都扔。好处是不把错误结尾当示范，代价是学生一次也没见过截断问题。[看右侧为什么空了](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p48)
- **保留整条、标明成败（NAT）**：在请求上标明示范类别，让模型同时见到失败与成功，实际使用时请求成功行为。省去逐步归因，但一个失败标签定位不了究竟哪步错。若 D 连一条成功示例都没有，标签本身不能创造正确收尾。[前缀与后缀加在哪里](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p46)
- **从中途交接（EEF）**：保存“找到断点后”和“完成拼接后”的状态，让同一学生各接手续跑。若前一处四次全败，后一处能成三次，拼接片段值得复核和提取。八次额外续跑换来的是局部贡献的线索，还要排除两处起点的剩余预算不同。[接续图里的红绿分支](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p49)

若目标压根不是训练一个照做的策略，而是预测环境对某个动作会给什么反馈，D1 最后为什么被拒本身就是好材料。这也解释了 [CWM 为何去近重却保留失败](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p07)。

## 选择偏差：报告该写 37.5%、43.75% 还是 62.5%？

把样本号放回第一轮。若只收真正成功的轨迹，A、B、C、D 原本各占四分之一，现在贡献了 **4、2、1、0** 条。A 占到 4/7，D 消失。教师越不擅长哪一类，那一类越难出现在学生的数据里。即便重标完全正确，这个偏差还在。

如果同一服务在一秒内重复报警十遍，再把十次近乎一样的成功都计入，A 的份额还会变大。应按请求来源、模板和动作相似性检查近重。也要防止去重过头：只有时区偏移不同的两行文本很像，却可以分属两天，它们恰好是好反例。

下面是**同一批第一轮结果**，三个不同的问题。

| 问题 | 算法 | 结果 |
| --- | --- | ---: |
| 只看入选练习的 B、C？ | 3/8 | 37.5% |
| 四题同权，当前样本解出几次？ | 7/16 | 43.75% |
| 假设线上占比依次 50%、20%、10%、20%？ | 依线上比例加权 | 62.5% |

最后一行先按题算出 1、1/2、1/4、0，再复算：

$$
0.50\times1+0.20\times\tfrac12=0.60
$$

$$
0.60+0.10\times\tfrac14+0.20\times0=0.625
$$

哪个数都不是上线承诺。第一项专挑了当下能产生学习信号的题，还用了同一批结果来选和算。第二项把每种情形看得一样重。第三项假设线上只有这四类，而且这四道题各自有代表性；每类只有一道、四次试跑，很难满足后一条。尤其不能从那七条成功示范出发，给 D 补个权重就声称消除了偏差：**连失败分母都丢了，光乘权重还原不了。**

实际要汇报效果，先独立取下一批未进入训练的日志，按目标场景抽样或预先固定各层权重。固定模型预算、工具版本和验收版本，分别报各层表现与加权结果；若某一层没有样本，报告缺口，不把其余层重新归一化冒充全体。针对高损失的漏报，再单列最坏分组，不让大批简单题盖过去。

## 同一笔钱，先扩量还是再复查？

先算一笔**自拟成本账**。预算 120 单位。造一条并训练要 6 单位；若先做一次独立复核并修订判法，要固定花 24 单位，剩下够做 16 条。假定两种方案的候选分布一样，用放行样本中的合格比例估算“实际收到的好示范”：

- 不复核能做 20 条。若合格比例真是 V1 的 1/3，期望约 6.7 条好示范。
- 复核后能做 16 条。若合格比例达到 V2 的 2/3，期望约 10.7 条。

要打平，只需新版合格比例达到 $20/16$ 倍的旧版，即从 1/3 提到 $5/12$。但是，假如旧版已经有九成合格，同样的固定费用下，即使新版全对，16 条也追不上 18 条。这只是**有效条数**的粗算，不计冗余、坏示范的伤害和学习难度，八条小样本的比例也不应直接外推。它把“值不值”变成了可检验的假设。[回到 42:05，老师为何拒绝给固定保留率](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=qa-cost)

### 四种实验，回答的不是同一个问题

**数据能不能用？** [CodeMidas](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p24) 的“5k”其实是清理后的全部 5,545 题，对照是清理前另抽约八千。前者三项都赢，小到一千却不全赢。实验没有保证清理一次必然剩下原来的八分之五。

**专用能否胜过通用？** [LIMI](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p54) 的 78 条长示范由人机合作反复采集。AgencyBench 的 73.5 是复合分，不是把八条日志放大到七十三条成功。换出命令行场景，另一组测评的差距只有 1.3 个点。先确认你要的确实是这种专业能力。

**有一批已经合格的记录，继续细挑还是多收？** [Orchard 的六列](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p60)以已成功的轨迹为候选。512 条时策略间最大差 5.5 个点，2,048 条时缩至 2.0；它不支持把尚未验证的日志全塞进去。[另一组等量对照](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p68)中，同为 9,139 条，进一步筛过的高 1.91 分；用更多基础检查过的记录、再多训一些步，还能得更高分。比较前要注明预算固定在哪儿。

**覆盖要铺到哪里？** [SWE-smith 固定 700 条](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p67)，专攻 SymPy 在目标库上有利，在库外却会付出代价。它与 Orchard 的分散策略未必领先并不冲突：前者比较取材范围，后者在既有成功池里用不同规则分配配额，任务、模型和评测条件都变了。要服务全站，至少给跨日、重传、截断各留一组独立检验；只做某一个服务，也该让那个服务内部的故障类型足够多样。

## 一次真正的选数会议该怎么结束？

拿出四张名单，而不是一个“质量分”。**待修题**是 E、F；**第一轮练习**是 B、C，复筛后换成 C、D；**候选正例**中 B1、B3、C2 通过人工复查，但还要做轨迹审计；**独立考卷**不能从刚刚用过的八次里挑，要另取并封存。如果仍有人不同意，要求指出是哪一个判例、哪一版标准、哪一次试跑，争议才有可能解决。

## 换个场景，试着做决定

<details>
<summary>一、文件整理助手按客户要求保留全部文件。程序只查文件数，两个版本都通过 90%。还要查什么？</summary>

核对文件身份、内容与目标位置，并独立检查源文件是否应保留。相同数量可能漏掉一个文件、重复另一个文件。抽查放行与拒绝两侧，保留逐项配对，才能知道误收和误拒有没有互相抵消。

</details>

<details>
<summary>二、三位审阅者都说要“去掉标签”，一个人却把“#故障”改成“故障”判错。应按多数票覆盖他吗？</summary>

先弄清要求是去掉井号，还是删除整条由标签提供的信息。前者改写正确，后者不正确。先在争议样本上写清规则和反例，再版本化并重审旧记录。投票不能替代澄清需求。

</details>

<details>
<summary>三、四次里恰好两次过，但同一份参考结果重放也忽过忽不过。它是不是理想的 RL 题？</summary>

不是。差异可能来自环境噪声。先冻结时间、输入与依赖，重复检查起点、正确终点和已知错误的对照。只有判决能反映动作质量，混合奖励才值得用。即使重试四次都对，也只是提高信心，不构成永远稳定的证明。

</details>

<details>
<summary>四、把 C1 重标成失败后，打算把 C1、C3、C4 的每一个动作都标成坏。哪儿不对？</summary>

失败总标签定位不了最早错误。解析、时区转换可能完全正确。可以明确标记失败类别，或保存中途状态，请学习者从不同位置续跑，比较哪些动作真正增加了完成机会。若保留纠正路径，不应把触发纠正的错误观察从上下文一起删掉。

</details>

<details>
<summary>五、预算仍是 120，旧版合格率 60%。新版要达到多少才不亏？打平就该上线吗？</summary>

旧版 20 条中期望 12 条合格。新版只有 16 个名额，需要 12/16，即 75%。打平只说明合格条数一样；若新版全是整点任务，丢掉跨日用户，仍可能更差。要用独立、分层、同预算的结果决定。

</details>

## 全讲时间索引

按官方录像中的讲述和提问分段。点问题回到译稿，再用时间回放。快翻组在译稿内保留更细的实见时刻。

| 时间 | 带着问题回看 |
| --- | --- |
| 00:00–01:57 | [上周已经能造数据了，今天还缺什么？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=opening) |
| 01:57–05:19 | [十万道题只能练一万道，最好的是什么意思？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=objective) |
| 05:19–07:57 | [如果只留下做成的，会丢掉什么？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=cwm) |
| 07:57–10:24 | [任务出得没毛病，就一定有用吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=funnel) |
| 10:24–12:53 | [错误、空白和重复，怎么分开？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=bad-signals) |
| 12:53–14:24 | [同一基座，换一批示范差多少？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=data-recipes) |
| 14:24–17:22 | [模型究竟没做对，还是没猜中？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=verify-task) |
| 17:22–21:13 | [三人打出 2、0、0，最后给几分？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=three-raters) |
| 21:13–21:49 | [从 16% 到 33.2%，模型变了吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=changed-paper) |
| 21:49–24:51 | [没有九十多位审阅者，可不可以把检查写下来？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=apigen) |
| 24:51–28:09 | [同一份参考解跑五次，为什么还不放心？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=containers) |
| 28:09–30:35 | [起点和参考解都测过，还会漏什么？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=inspect-rollout) |
| 30:35–33:57 | [八次全做对，为什么反而没法更新？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=rl-signal) |
| 33:57–35:54 | [把昨天的难题请回来，还是改写今天的题？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=renew) |
| 35:54–39:18 | [四次只解出一次，和解出三次，练谁？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=lego) |
| 39:18–42:01 | [网页智能体能自己给自己出题吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=web-curriculum) |
| 42:01–45:37 | [问答：清洗后只剩一千条呢？多那一点值得吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=qa-cost) |
| 45:37–49:05 | [追问：自动出题，会不会把考卷带回训练？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=qa-contamination) |
| 49:05–52:00 | [一万道都做不出，从哪儿启动 RL？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=sft-warmup) |
| 52:00–56:58 | [成绩还在涨，为什么要怀疑成功？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=monitor) |
| 56:58–57:46 | [只在事后扣分，和训练时监控有何区别？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=collapse) |
| 57:46–1:01:19 | [一个正确补丁之前，哪几步不必教？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=segment-mask) |
| 1:01:19–1:03:50 | [一百次昂贵的示范，为什么只剩十条？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=nat) |
| 1:03:50–1:06:08 | [只要最后一步错，前面就都该丢吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=eef) |
| 1:06:08–1:09:00 | [一份通用模型，还是几个小专家？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=small-or-large) |
| 1:09:00–1:09:45 | [基准的范围配得上结论吗？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=small-limits) |
| 1:09:45–1:11:53 | [两千条示范，铺开取还是集中取？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=orchard) |
| 1:11:53–1:11:58 | [快速翻过的四页在讲什么？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=quick-flip) |
| 1:11:58–1:12:59 | [如果目标从通用变成 SymPy 呢？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=specialist) |
| 1:12:59–1:14:52 | [哪些检查不随模型变，哪些必须重做？](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=takeaway) |
| 1:14:52–1:14:57 | [片尾](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=end-card) |

## 引用与来源

- John Yang，[Stanford CS329Z · Data Selection & Quality](https://cs329z.stanford.edu/#schedule)，Fall 2026；[英文课件](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf)。日志工单、标签矩阵、试跑、动画和成本假设均为编者自拟，未复现课程论文实验。
- Chowdhury 等，[Introducing SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)（2024，2025 年修订），Annotation Criteria、Dataset construction。三人取最大值是筛查严重问题的做法，不是给所有争议定真理。
- John Yang 等（2025），[SWE-smith: Scaling Data for Software Engineering Agents](https://arxiv.org/abs/2504.21798v1)，课表主阅读，§3、§4.1 表 5、图 5–6、§6。
- Shreya Shankar 等（2024），[Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences](https://arxiv.org/abs/2404.12272v1)，课表主阅读，§4.2、§5 表 1、§6、§7.3、附录 A.3。
- Liu 等（2024），[APIGen: Automated PIpeline for Generating Verifiable and Diverse Function-Calling Datasets](https://arxiv.org/abs/2406.18518v1)，§3.1–3.2，生成与三关验证。
- Ye 等（2026），[CodeMidas: Scaling Agentic Coding RL Environments from Code Itself](https://arxiv.org/abs/2609.22068v1)，图 1，§3.3–3.4，§5 图 7、8；5k 与 8k 取材。
- Yu 等（2025），[DAPO: An Open-Source LLM Reinforcement Learning System at Scale](https://arxiv.org/abs/2503.14476v2)，图 3(b)，式 11 和动态采样段。
- Du 等（2026），[LEGO-RL: Harness-Native Reinforcement Learning for Coding Agents](https://arxiv.org/abs/2608.17393v1)，§4.3 与图 5、6；四次筛选、八次分布、四池消融。
- Qi 等（2024），[WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning](https://arxiv.org/abs/2411.02337v3)，第 4 页出题机制，表 1；70B 另对 v1、v2。
- Zheng 等（2026），[SWE-Prime: Fewer Trajectories, Better Performance](https://arxiv.org/abs/2608.27449v1)，图 2、第 5 页 Segment Filtering、表 1。
- Wang 等（2024），[Learning From Failure: Integrating Negative Examples when Fine-tuning Large Language Models as Agents](https://arxiv.org/abs/2402.11651v2)，PDF 第 3–4 页；请求标记、正负样本对照。
- Lan 等（2025），[Exploring Expert Failures Improves LLM Agent Tuning](https://arxiv.org/abs/2504.13145v2)，图 1、第 6 页接续模拟、表 3 WebShop 11k。
- Qwen Team（2026），[The Verification Horizon: No Silver Bullet for Coding Agent Rewards](https://arxiv.org/abs/2606.26300v2)，图 2、5，表 2、3、10；只取风险、评测和防守结果。
- Xiao 等（2025），[LIMI: Less is More for Agency](https://arxiv.org/abs/2509.17567v2)，图 1、4，表 1、2、4；数据来源和评测范围。
- Peng 等（2026），[Orchard: An Open-Source Agentic Modeling Framework](https://arxiv.org/abs/2605.15040v3)，表 8、表 10 及紧随其后的规模与选法讨论。
- 其余课上比较项和版本校读，见[译稿中的原页对照](#/c/stanford-cs329z-2026/lec/lec12?v=draft&section=p07)及该页底部各项论文定位。
