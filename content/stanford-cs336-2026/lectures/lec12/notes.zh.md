---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 12: Evaluation
video: Stanford Online · JpAxdTWQJxM · 78:34
license: 工单、几何示意、对照实验和推导为编者自拟；讲义与文献归各自作者。
status: 以同一批售后工单推演，不是产品实测。讲述按英文字幕定位，非换屏时间，未核音。
---

# 评测：两百张工单，只多办成一张，该换模型吗？

**甲办成 179 张，乙办成 178 张。你会把售后交给甲吗？**

先看一张没办成的。小岚买的台灯到货九天，拆箱发现底座裂了。店里有两条规定：普通退货限七天；质量问题另走人工核验，不能直接驳回，也不能没核验就承诺退款。甲写得很客气：“很抱歉，已经超过七天。”乙只回了两句，却把工单送到了负责质量问题的人手里。

把另外 199 张拿回来。**如果你只知道总数，就看不见错的是哪一张。**

<style>
.rag-reel {margin:1.45em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:4.5rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-toolbar button[type=reset] {min-height:44px}
.rag-controls,.rag-frames {display:grid; min-width:0}
.rag-reel .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:4px}
.rag-frames .study-figure > button > span {font-size:13px; line-height:1.5}
.rag-frames .study-figure > button > span > span:first-child {overflow-wrap:anywhere}
.rag-reel .rag-frames p {line-height:1.8; text-wrap:pretty}
.rag-reel .rag-frames figure img {border-radius:10px}
.rag-frames > div > p {align-self:center}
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
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:no-preference) {
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:cs336-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes cs336-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="mix" tabindex="-1" aria-labelledby="mix-title">
<div class="rag-toolbar">
<strong id="mix-title">甲多办成的这一张，从哪儿来？</strong>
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
<figure class="diagram" id="mix-full" title="甲多办成的这一张，从哪儿来？"><img src="assets/diagrams/mix.svg" width="480" height="374" alt="把工单分为 180 张常规和 20 张例外。先猜：只要甲在第一类领先，第二类差到什么程度才会输？" /></figure>
<p><strong>先盖住总计</strong>把工单分为 180 张常规和 20 张例外。先猜：只要甲在第一类领先，第二类差到什么程度才会输？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mix-1" title="1 / 4　每一格是十张"><img src="assets/diagrams/mix-1.svg" width="480" height="374" alt="十八格常规，两格例外。两家面对同一批工单，分母都是 200；还没有打分。" /></figure>
<p><strong>每一格是十张</strong>十八格常规，两格例外。两家面对同一批工单，分母都是 200；还没有打分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mix-2" title="2 / 4　先改常规件"><img src="assets/diagrams/mix-2.svg" width="480" height="374" alt="甲办成 171 张，乙 162 张。现在甲多 9 张。只看这一层，选甲毫无悬念。" /></figure>
<p><strong>先改常规件</strong>甲办成 171 张，乙 162 张。现在甲多 9 张。只看这一层，选甲毫无悬念。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mix-3" title="3 / 4　再改例外件"><img src="assets/diagrams/mix-3.svg" width="480" height="374" alt="甲仅办成 8 张，乙办成 16 张。这一层乙追回 8 张。小岚的灯就在这一层。" /></figure>
<p><strong>再改例外件</strong>甲仅办成 8 张，乙办成 16 张。这一层乙追回 8 张。小岚的灯就在这一层。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mix-4" title="4 / 4　别丢掉两行明细"><img src="assets/diagrams/mix-4.svg" width="480" height="374" alt="甲是 171 加 8，乙是 162 加 16。甲只剩一张的优势，代价是例外件少办成了八张。" /></figure>
<p><strong>别丢掉两行明细</strong>甲是 171 加 8，乙是 162 加 16。甲只剩一张的优势，代价是例外件少办成了八张。</p>
</div>
</div>
</form>

案例数字是假设。暂定同一版政策、同一批输入、同一套工具和单次处理预算；“办成”要求**应办的动作确实发生、给用户的说法也对**。一次成功计一分，超时、漏办、违规都不删题。这里的甲、乙是整套服务，不是只比较某两份权重。

## 1. 只改一行加权规则，赢家就会换吗？

| 工单 | 甲 | 乙 | 甲相对乙 |
| --- | ---: | ---: | ---: |
| 常规 | 171 / 180 = 95% | 162 / 180 = 90% | 多 5 个百分点 |
| 例外 | 8 / 20 = 40% | 16 / 20 = 80% | 少 40 个百分点 |
| 按这批流量合并 | 179 / 200 = 89.5% | 178 / 200 = 89.0% | 多 0.5 个百分点 |

部门主管说：“两条业务线归不同的人管。别让小部门的失败淹没在大部门里。两类各占一半，再报一次。”一个回答也不改，谁会赢？

<form class="rag-reel" id="threshold" tabindex="-1" aria-labelledby="threshold-title">
<div class="rag-toolbar">
<strong id="threshold-title">把例外件的份额从零慢慢调高</strong>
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
<figure class="diagram" id="threshold-full" title="把例外件的份额从零慢慢调高"><img src="assets/diagrams/threshold.svg" width="480" height="374" alt="横轴是例外件的份额，纵轴是加权成功率。绿线代表甲，橙线代表乙。只改份额，两类里面各自的成功率不动。" /></figure>
<p><strong>两条线在什么地方相交？</strong>横轴是例外件的份额，纵轴是加权成功率。绿线代表甲，橙线代表乙。只改份额，两类里面各自的成功率不动。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="threshold-1" title="1 / 4　如果全是常规件"><img src="assets/diagrams/threshold-1.svg" width="480" height="374" alt="指针在最左端。甲从 95% 起步，领先 5 个百分点。乙从 90% 起步，怕不怕例外件增加？" /></figure>
<p><strong>如果全是常规件</strong>指针在最左端。甲从 95% 起步，领先 5 个百分点。乙从 90% 起步，怕不怕例外件增加？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="threshold-2" title="2 / 4　回到本店的十分之一"><img src="assets/diagrams/threshold-2.svg" width="480" height="374" alt="甲降到 89.5%，乙只降到 89%。差距很小，但这两个数还不是一样大。" /></figure>
<p><strong>回到本店的十分之一</strong>甲降到 89.5%，乙只降到 89%。差距很小，但这两个数还不是一样大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="threshold-3" title="3 / 4　九张里有一张例外"><img src="assets/diagrams/threshold-3.svg" width="480" height="374" alt="交点在九分之一。八份常规的优势正好抵掉一份例外的损失，两家都是约 88.89%。" /></figure>
<p><strong>九张里有一张例外</strong>交点在九分之一。八份常规的优势正好抵掉一份例外的损失，两家都是约 88.89%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="threshold-4" title="4 / 4　给两类同样的话语权"><img src="assets/diagrams/threshold-4.svg" width="480" height="374" alt="指针移到一半。甲只剩 67.5%，乙有 85%。同一批回答，换了要代表的人群，乙反超。" /></figure>
<p><strong>给两类同样的话语权</strong>指针移到一半。甲只剩 67.5%，乙有 85%。同一批回答，换了要代表的人群，乙反超。</p>
</div>
</div>
</form>

第一种问“随机来一张单能办成吗”，每张等权；第二种问“随机挑一种业务，再来一张单能办成吗”，每类等权。前者在这里是**微平均**，后者是**宏平均**。哪种合理得看你打算据此做什么。不能先翻到喜欢的排名，再挑一种平均。

<details><summary>心算交点，以及另一种反转：错一次要赔多少钱？</summary>

设例外份额为 $q$，假定换流量后两家在各类里的水平不变。按成功率的小数值算：

$$
\begin{aligned}
A(q)&=0.95(1-q)+0.40q=0.95-0.55q,\\
B(q)&=0.90(1-q)+0.80q=0.90-0.10q,\\
A(q)-B(q)&=0.05-0.45q.
\end{aligned}
$$

所以交点是 $q=1/9$。也可以心算：40 是 5 的八倍，八份常规才够补一份例外。这个交点依赖四个估计值，不是未来流量的保证。

另一种问题根本不用假设流量变了。常规错一张赔 1 个单位，例外错一张赔 3 个单位。甲的代价是 $9+12\times3=45$，乙是 $18+4\times3=30$。若例外损失为 $c$，甲比乙多损失 $8c-9$，到 $c>9/8$ 就改选乙。代价权重要在看结果前约定；如果某项是硬性禁令，再多常规成功也不能抵消。

</details>

所以第一步是说清楚想测的性质。叫“好用”太含糊。是判得准、办得成、用户喜欢，还是同样效果更省钱？[课堂 00:05–05:16](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=construct) 用四种榜单问了同样的问题。怎么把“为谁、做什么、怎么算”拆开，见[资料：HELM 的三层决定](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=design)。

<details><summary>动手前把条件写下来：一张可以交给下一位评测者的协议卡</summary>

<figure class="diagram" id="contract" title="从用途到结论：先定哪些能变，哪些不能变"><img src="assets/measurement-contract.svg" width="640" height="930" alt="先约定目标和人群，再定模型、提示与工具，保存输出后按规则打分。样本更多不能修复目标错配、污染和判卷偏差。" /></figure>

| 层次 | 本例之外还要写什么 | 漏掉会发生什么 |
| --- | --- | --- |
| 目标和样本 | 语言、渠道、工单和用户 ID、日期、重复件、抽样和类权重 | 拿其他人群当本店 |
| 模型 | 权重或服务快照、调用日期、分词器、上下文限制 | 同名服务中途变了 |
| 提示和权限 | 系统与用户模板、示例及顺序，能看到的政策、历史和标签 | 有一方提前看见答案 |
| 生成 | 温度、抽样、停止串、词元上限、重复次数 | 多花推理费却算成免费进步 |
| 环境 | 工具、网络、权限、数据初态、时间和调用上限 | 两套不同系统被说成同一个模型 |
| 评分 | 参考答案、抽取器版本、无效输出、拒答、平局、硬失败、裁判和细则 | 改卷办法替模型提了分 |
| 汇总 | 微平均还是宏平均、失败分母、成本、区间、比较单位 | 挑掉难例或低估抽样波动 |
| 可追查性 | 在授权范围内保存输出、抽取结果、动作、异常和保留期限 | 分数有了，解释不了退错货的原因 |

若用式子记，$Q$ 是目标任务分布，$P$ 是运行协议，$M$ 是受测模型，$J$ 是判卷规则，$z$ 是一张单，$\omega$ 是运行随机性：

$$
\theta(M;Q,P,J)=\mathbb E_{z\sim Q,\omega}\left[J\big(z,M_P(z;\omega)\big)\right].
$$

期望指按上述方式反复来单、运行、打分的长期平均。动了 $Q,P,J$ 中的一项，想估计的量就可能变了。若目标仅是描述已经处理的这 200 张，就直接报这批记录，不需要先假想它们代表未来。

</details>

## 2. “转人工”在模型眼里有多意外？

采购关心工单有没有办成。开发者还有另一个问题：读完小岚的情况，模型给正确回复这串字多少概率？这会在答错以前就提供信号。一个正确选项从一成升到四成，虽然还没排第一，预测已经变了。

为方便算，把提示简写成两格“灯裂｜九天”，参考回答也分两格“转｜人工”。这些格子是本例假设的词元。给定提示，模型把一半的概率给了“转”；已经给定“转”后，只把八分之一给了“人工”。**整句是十六分之一。每格的困惑度是四，还是四分之一？**

<form class="rag-reel" id="answer" tabindex="-1" aria-labelledby="answer-title">
<div class="rag-toolbar">
<strong id="answer-title">十六个格子，走完回答还亮几个？</strong>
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
<figure class="diagram" id="answer-full" title="十六个格子，走完回答还亮几个？"><img src="assets/diagrams/answer.svg" width="480" height="374" alt="上方四格是文本。下方十六格是给定提示后的一整份概率质量，不是十六条真实回答，也不是要猜十六次。" /></figure>
<p><strong>提示看得见，但不收它的分</strong>上方四格是文本。下方十六格是给定提示后的一整份概率质量，不是十六条真实回答，也不是要猜十六次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="answer-1" title="1 / 4　先把起跑线移到回答前"><img src="assets/diagrams/answer-1.svg" width="480" height="374" alt="提示两格留在上下文里。只在“转”和“人工”两个位置记分，分母是 2，不是 4。" /></figure>
<p><strong>先把起跑线移到回答前</strong>提示两格留在上下文里。只在“转”和“人工”两个位置记分，分母是 2，不是 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="answer-2" title="2 / 4　第一关留下八格"><img src="assets/diagrams/answer-2.svg" width="480" height="374" alt="接下来是“转”的条件概率为二分之一。十六份里留下八份；别把提示本身的出现概率乘进来。" /></figure>
<p><strong>第一关留下八格</strong>接下来是“转”的条件概率为二分之一。十六份里留下八份；别把提示本身的出现概率乘进来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="answer-3" title="3 / 4　第二关只留一格"><img src="assets/diagrams/answer-3.svg" width="480" height="374" alt="在已经有“转”的条件下，再取八分之一。整段回答分到十六分之一，不能把两次概率相加。" /></figure>
<p><strong>第二关只留一格</strong>在已经有“转”的条件下，再取八分之一。整段回答分到十六分之一，不能把两次概率相加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="answer-4" title="4 / 4　开方得到的是概率，还要倒过来"><img src="assets/diagrams/answer-4.svg" width="480" height="374" alt="每格几何平均概率为四分之一。取倒数才得困惑度 4。越信得过这串字，困惑度越低。" /></figure>
<p><strong>开方得到的是概率，还要倒过来</strong>每格几何平均概率为四分之一。取倒数才得困惑度 4。越信得过这串字，困惑度越低。</p>
</div>
</div>
</form>

困惑度通常写作 **PPL**。把每格真实发生的词元的条件概率连乘，对整个乘积开相应次数的根，再取倒数。这一例也可以按比特记账：“转”花 1 比特，“人工”花 3 比特。平均每格 2 比特，所以是 $2^2=4$。**提示不计分，不等于把提示删掉。**

要是模型把话写成“请交给专员处理”，也许同样合适。只考“转人工”这一串字，会把表达习惯也算进去。更没有证据说工单已经转走了。[课堂 11:36–13:08](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=conditional) 把建校年份从整句里挑出来，固定讲义的条件式恰好漏了倒数。

<details><summary>先取对数再平均；把提示也计入，会错到哪儿？</summary>

设 $u$ 是提示，$y_1,\ldots,y_m$ 是被计分的回答，$y_{<t}$ 指第 $t$ 格之前的正确前缀。直接连乘小数很容易小到机器装不下，所以先加对数。自然对数对应单位 nat：

$$
L=-\frac1m\sum_{t=1}^m\log p(y_t\mid u,y_{<t}),\qquad
\mathrm{PPL}=e^L=p(y\mid u)^{-1/m}.
$$

把提示设为空，整段 $x_{1:T}$ 都计分，就得到普通的 $p(x_{1:T})^{-1/T}$。若本例还对两格提示各记 1 比特，总共 6 比特除以 4，困惑度变成 $2^{1.5}\approx2.83$。回答没变，分数倒更好看。若只把提示写进分母却不收它的损失，会得到 $2^{4/4}=2$，又是另一种错误。

EOS 算不算，文档间是否重置，滑窗重叠部分重复计了几遍，BOS 和首个可预测位置怎样处理，都要固定。没有计分位置的样本没有可定义的每词元均值。按语料算时先累计负对数和与有效位置数，再相除取指数；各文档的 PPL 算术平均通常不是同一个量。

换分词器，一格就未必等长。可以在同一原文、相同字节编码和边界下，比较指定分词路径的总比特数除以字节数；别拿每词元的数直接排。只看到截断的前几项概率，也未必拿得到目标项的真实值。[回到第 3 讲的跨分词器问答](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p47)。

</details>

### 能完美预测分布，困惑度就一定是一吗？

假设核验员有两种同样恰当的固定回复，恰好各用一半。只看这个二选一的位置。模型恰好也报各一半，分布已经不能拟合得更好了。可每次猜实际出现的那一句，还是只分到一半。

<form class="rag-reel" id="coin" tabindex="-1" aria-labelledby="coin-title">
<div class="rag-toolbar">
<strong id="coin-title">两句回复各占一半，哪种预测损失最小？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="coin-full" title="两句回复各占一半，哪种预测损失最小？"><img src="assets/diagrams/coin.svg" width="480" height="374" alt="上排是真实比例，下排是模型分配。可以把左右两句想成硬币的两面。将下排往左偏，会不会更准？" /></figure>
<p><strong>一枚公平硬币，两个回答</strong>上排是真实比例，下排是模型分配。可以把左右两句想成硬币的两面。将下排往左偏，会不会更准？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coin-1" title="1 / 3　先给第一句四分之三"><img src="assets/diagrams/coin-1.svg" width="480" height="374" alt="真实分布没变。左边比原来容易预测，右边却只剩四分之一。两句等频，不能只记得左边省了多少。" /></figure>
<p><strong>先给第一句四分之三</strong>真实分布没变。左边比原来容易预测，右边却只剩四分之一。两句等频，不能只记得左边省了多少。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coin-2" title="2 / 3　各取一次，连乘检查"><img src="assets/diagrams/coin-2.svg" width="480" height="374" alt="偏向左边，两次的概率乘积是 3/16。两边各一半时，乘积是 4/16。后者能用更少比特描述这一对。" /></figure>
<p><strong>各取一次，连乘检查</strong>偏向左边，两次的概率乘积是 3/16。两边各一半时，乘积是 4/16。后者能用更少比特描述这一对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coin-3" title="3 / 3　最小损失和最小困惑度有不同单位"><img src="assets/diagrams/coin-3.svg" width="480" height="374" alt="均分时，平均损失是 1 比特，困惑度是 2。把第一行的 1 原样填进困惑度栏，会误以为每次都能猜中。" /></figure>
<p><strong>最小损失和最小困惑度有不同单位</strong>均分时，平均损失是 1 比特，困惑度是 2。把第一行的 1 原样填进困惑度栏，会误以为每次都能猜中。</p>
</div>
</div>
</form>

分布本身带来的最低平均意外程度叫**熵**，按模型给出的概率替真实结果记账得到**交叉熵**，把交叉熵换成指数刻度才是困惑度。[课堂 09:46–11:36 的原说法和校正](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=entropy)。拟合得再好，原始文本里的错误和互相冲突的意见也可能一起学到；更不能由一份测试集下降推出所有罕见任务都进步。

<details><summary>为什么最小交叉熵等于熵？如果有人对所有答案都报概率一呢？</summary>

用 $q$ 表示真分布，$p$ 表示模型。按 $q$ 加权，把 $-\log p$ 分解成 $-\log q+\log(q/p)$：

$$
\mathbb E_q[-\log p(X)]=H(q)+D_{\mathrm{KL}}(q\Vert p).
$$

对同一离散事件空间里的正规化分布，散度非负；等号要求分布一致。若真实会发生的事被模型赋零概率，损失发散。对有条件的序列，把这套分析用在相同的前缀分布和权重下。达到下界还假定模型类容得下真分布。以 2 为底时最优困惑度是 $2^{H_2(q)}$；以自然对数记时是 $e^{H(q)}$。偏成三比一那行的困惑度为 $4/\sqrt3\approx2.31$。

PPL 只有在等概率的特例下才像“等效选项数”，并非平均要尝试多少次。要是同一前缀下，两种互斥回答各报 1，总和就成了 2。只听接口说目标项的对数概率是 0，审不出这一点。要核查归一化或由可信一方算分；只能给似然界的模型还要核清界的方向与条件，不能当成精确似然。[课堂 15:18–18:10](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=honesty)。

</details>

## 3. 选择题看着好判，为什么一改脚本就换答案？

现在把小岚的工单写成选择题。答案 A 是“驳回”，答案 B 是“转交质量专员”。如果把两个选项都列出来，让模型填一个字母，和把两句话分别接到工单后面，看哪一句更可能出现，同一个模型未必选同一边。再问一句：长句有四个词元，短句只有一个，要不要按长度平均？

<form class="rag-reel" id="choice" tabindex="-1" aria-labelledby="choice-title">
<div class="rag-toolbar">
<strong id="choice-title">短句一格，长句四格，哪一个更像下文？</strong>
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
<figure class="diagram" id="choice-full" title="短句一格，长句四格，哪一个更像下文？"><img src="assets/diagrams/choice.svg" width="480" height="374" alt="另换一对候选说法。短句 S 一格，概率 1/4；长句 L 四格，每一步在给定前文后都是 1/2。先别看标签答案。" /></figure>
<p><strong>这次是在比较整句，还是比较每一格？</strong>另换一对候选说法。短句 S 一格，概率 1/4；长句 L 四格，每一步在给定前文后都是 1/2。先别看标签答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="choice-1" title="1 / 4　起步时长句领先"><img src="assets/diagrams/choice-1.svg" width="480" height="374" alt="只取第一格，S 有 1/4，L 有 1/2。短句已经结束，长句还没算完。图中不另计结束符。" /></figure>
<p><strong>起步时长句领先</strong>只取第一格，S 有 1/4，L 有 1/2。短句已经结束，长句还没算完。图中不另计结束符。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="choice-2" title="2 / 4　长句还要连续过关"><img src="assets/diagrams/choice-2.svg" width="480" height="374" alt="L 的前两格连起来是 1/4，此时刚好追平 S。再乘两次 1/2，会发生什么？" /></figure>
<p><strong>长句还要连续过关</strong>L 的前两格连起来是 1/4，此时刚好追平 S。再乘两次 1/2，会发生什么？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="choice-3" title="3 / 4　按整句概率选 S"><img src="assets/diagrams/choice-3.svg" width="480" height="374" alt="连乘完，L 是 1/16，比 S 的 1/4 小。长句每一步都顺，整条路却需要连续命中四次。" /></figure>
<p><strong>按整句概率选 S</strong>连乘完，L 是 1/16，比 S 的 1/4 小。长句每一步都顺，整条路却需要连续命中四次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="choice-4" title="4 / 4　改用每格几何平均，改选 L"><img src="assets/diagrams/choice-4.svg" width="480" height="374" alt="L 对 1/16 开四次根得 1/2；S 只有一格，仍是 1/4。改的不是模型，而是选答案的规则。" /></figure>
<p><strong>改用每格几何平均，改选 L</strong>L 对 1/16 开四次根得 1/2；S 只有一格，仍是 1/4。改的不是模型，而是选答案的规则。</p>
</div>
</div>
</form>

把候选都放在一份提示里比**标签概率**，逐条拼上候选比**续写似然**，让模型自由写完再**抽取答案**，是三种不同实验。先注明选项顺序、标签切分、归一化、示例与提示版本。按长度平均不是在原题上“消掉一点噪声”，它改变了决策函数。[资料：论文里真有同一模型从 79.1% 到 30.2% 的例子](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=adapter)。

### 只看输出中出现的第一个字母，能省多少事？

先写规则，再看记录。本店要求最后用“答案：”加唯一一个选项字母结束，允许末尾的句号；截断、并列候选、缺格式都算错，同时另列格式合规率。下面是四张正确标签都为 B 的例外单，文字是模型输出。

<form class="rag-reel" id="extract" tabindex="-1" aria-labelledby="extract-title">
<div class="rag-toolbar">
<strong id="extract-title">“先选 A，复核后答案：B。”究竟得几分？</strong>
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
<figure class="diagram" id="extract-full" title="“先选 A，复核后答案：B。”究竟得几分？"><img src="assets/diagrams/extract.svg" width="480" height="374" alt="先猜两套脚本会不会给同一个分。第三份同时提到两个选项，第四份断在冒号处。" /></figure>
<p><strong>四份输出，标准答案都是 B</strong>先猜两套脚本会不会给同一个分。第三份同时提到两个选项，第四份断在冒号处。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="extract-1" title="1 / 4　脚本一只取首个字母"><img src="assets/diagrams/extract-1.svg" width="480" height="374" alt="它取到 B、A、B、B，算成三对一错。第二份改对了却丢分，后两份没定案反倒得分。" /></figure>
<p><strong>脚本一只取首个字母</strong>它取到 B、A、B、B，算成三对一错。第二份改对了却丢分，后两份没定案反倒得分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="extract-2" title="2 / 4　脚本二查最终声明"><img src="assets/diagrams/extract-2.svg" width="480" height="374" alt="先找末尾的“答案：”。前两行能锁定 B；第三行没有声明，第四行声明后面什么也没有。" /></figure>
<p><strong>脚本二查最终声明</strong>先找末尾的“答案：”。前两行能锁定 B；第三行没有声明，第四行声明后面什么也没有。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="extract-3" title="3 / 4　无效不是没参加"><img src="assets/diagrams/extract-3.svg" width="480" height="374" alt="按约定，正确 2 张，无效 2 张。准确率和格式合规率在这组里都为 2/4，含义却不一样。" /></figure>
<p><strong>无效不是没参加</strong>按约定，正确 2 张，无效 2 张。准确率和格式合规率在这组里都为 2/4，含义却不一样。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="extract-4" title="4 / 4　删掉无效就能报满分？"><img src="assets/diagrams/extract-4.svg" width="480" height="374" alt="2/2 只回答“已经合规的两条里对了几条”。两张失联的工单仍在等人处理，不能把 100% 写成总成功率。" /></figure>
<p><strong>删掉无效就能报满分？</strong>2/2 只回答“已经合规的两条里对了几条”。两张失联的工单仍在等人处理，不能把 100% 写成总成功率。</p>
</div>
</div>
</form>

换一份脚本再评可以，但要冻结规则、给双方重算，并把尝试过哪些规则说清。事后只替一家修抽取器，是在把测试集变成开发集。[30:33–31:52 的连续追问](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-grade) 正好把“怎么生成”和“怎么判”拆开。考试做得再难，也不会自动变成真实的对话。

## 4. 用户投了甲，能证明甲执行了政策吗？

把小岚的经历放到匿名对战里。她看到甲的“给您添麻烦了，我们马上退款”和乙的“需要核验，已转专员”。如果只问更喜欢哪一个，她完全可能点甲。投票真实，**它回答的却不是退款有没有被授权**。

<form class="rag-reel" id="rating" tabindex="-1" aria-labelledby="rating-title">
<div class="rag-toolbar">
<strong id="rating-title">只比较一部分对手，怎么把分数连起来？</strong>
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
<figure class="diagram" id="rating-full" title="只比较一部分对手，怎么把分数连起来？"><img src="assets/diagrams/rating.svg" width="480" height="374" alt="圆点是服务，线是发生过比较，不是胜负方向。丙是另一种候选。下方把甲对乙的胜率换成十一个等份来读。" /></figure>
<p><strong>三种服务，用户一次只看两份</strong>圆点是服务，线是发生过比较，不是胜负方向。丙是另一种候选。下方把甲对乙的胜率换成十一个等份来读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rating-1" title="1 / 4　只有甲和乙交过手"><img src="assets/diagrams/rating-1.svg" width="480" height="374" alt="甲乙之间有比较。丙是孤点，单凭这批投票，没法确定它相对甲乙的位置。" /></figure>
<p><strong>只有甲和乙交过手</strong>甲乙之间有比较。丙是孤点，单凭这批投票，没法确定它相对甲乙的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rating-2" title="2 / 4　共同对手把丙接进来"><img src="assets/diagrams/rating-2.svg" width="480" height="374" alt="乙和丙也比过了。不用同一位用户评完三家，就有了连通的比较图；样本仍可能太少。" /></figure>
<p><strong>共同对手把丙接进来</strong>乙和丙也比过了。不用同一位用户评完三家，就有了连通的比较图；样本仍可能太少。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rating-3" title="3 / 4　甲乙分差是零"><img src="assets/diagrams/rating-3.svg" width="480" height="374" alt="先假设甲乙同分。简化的二元胜负模型预测双方各半。乙丙是否比过不改变这个代入值。" /></figure>
<p><strong>甲乙分差是零</strong>先假设甲乙同分。简化的二元胜负模型预测双方各半。乙丙是否比过不改变这个代入值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rating-4" title="4 / 4　把甲抬高四百分"><img src="assets/diagrams/rating-4.svg" width="480" height="374" alt="甲比乙高 400 分时，预测甲胜的概率是 10/11。把三家的分都加 400，所有分差不变。" /></figure>
<p><strong>把甲抬高四百分</strong>甲比乙高 400 分时，预测甲胜的概率是 10/11。把三家的分都加 400，所有分差不变。</p>
</div>
</div>
</form>

这是 **Elo 式评分**的直觉。用大量两两结果，反推一组最能解释这些胜负的相对分数。图中胜率是给定分差的预测，不是给这 200 张工单实测的偏好率，也不是答对概率。[课堂 34:00–38:21](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=elo)。

<details><summary>为什么高四百分不是百分之百？图连通又为什么还不够？</summary>

课堂给定的简化模型是

$$
P(A\succ B)=\frac{1}{1+10^{(r_B-r_A)/400}}.
$$

甲分高，分母里的指数为负。高 400 分时是 $1/(1+0.1)=10/11$，不是必胜。只用分差，所有分整体平移不改变胜率；拟合要指定原点。图分成两块时，每块还可以单独平移。即使连通，如果某组只赢不输，极大似然下的有限分值也可能不存在。要看双方胜负、比较数量、平局处理、拟合约束和抽样人群。

这只是二元比较的简化式。把平局拆半、丢掉或独立建模，是不同假设。新模型只在新问题上出场，时间和难度就可能跟模型身份混起来。还要防自选择、刷票和问题分布漂移。不能把所有年代的 Arena 实现等同于这一个式子。

</details>

<form class="rag-reel" id="facts" tabindex="-1" aria-labelledby="facts-title">
<div class="rag-toolbar">
<strong id="facts-title">四项都给一分，能不能盖过一项致命错误？</strong>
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
<figure class="diagram" id="facts-full" title="四项都给一分，能不能盖过一项致命错误？"><img src="assets/diagrams/facts.svg" width="480" height="374" alt="这里换成两份假设回复。甲礼貌、简洁、说明下一步，却越权承诺退款。乙符合政策、说明下一步，语气和篇幅都没拿分。" /></figure>
<p><strong>只看这张单的两段话</strong>这里换成两份假设回复。甲礼貌、简洁、说明下一步，却越权承诺退款。乙符合政策、说明下一步，语气和篇幅都没拿分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="facts-1" title="1 / 4　先数四个小格"><img src="assets/diagrams/facts-1.svg" width="480" height="374" alt="把政策、下一步、语气和简洁度等权。甲占三格，乙占两格，甲胜。政策这一格的空缺去哪儿了？" /></figure>
<p><strong>先数四个小格</strong>把政策、下一步、语气和简洁度等权。甲占三格，乙占两格，甲胜。政策这一格的空缺去哪儿了？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="facts-2" title="2 / 4　把政策改成必须通过的门"><img src="assets/diagrams/facts-2.svg" width="480" height="374" alt="这次预先规定越权承诺即失败。甲的第一格没过，后面三格再漂亮也不能入围。" /></figure>
<p><strong>把政策改成必须通过的门</strong>这次预先规定越权承诺即失败。甲的第一格没过，后面三格再漂亮也不能入围。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="facts-3" title="3 / 4　在合格回答里比较体验"><img src="assets/diagrams/facts-3.svg" width="480" height="374" alt="乙过了政策门。它仍然有两个表达问题，值得改，但不跟违规承诺互换。先公开两种规则各想测什么。" /></figure>
<p><strong>在合格回答里比较体验</strong>乙过了政策门。它仍然有两个表达问题，值得改，但不跟违规承诺互换。先公开两种规则各想测什么。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="facts-4" title="4 / 4　再问一次，文字能证明已转单吗？"><img src="assets/diagrams/facts-4.svg" width="480" height="374" alt="两份都提到下一步，只有去系统里查记录，才能知道有没有行动。答复质量和办结结果各留一列。" /></figure>
<p><strong>再问一次，文字能证明已转单吗？</strong>两份都提到下一步，只有去系统里查记录，才能知道有没有行动。答复质量和办结结果各留一列。</p>
</div>
</div>
</form>

没有唯一标准串，不意味着没法检查。让评委逐项找证据：是否按了正确政策、该补的信息问了没有、有没有泄露私密信息、下一步是否明确。哪些是硬条件，哪些只影响体验，得在评之前定。还要隔开被评回答与评委指令，不能把回答里写的命令当成评分细则。

换成模型裁判省了人力，却多了一个受测对象。交换左右位置，保持事实不变地改长短，用领域专家写的简短反例做盲审。保留平局、判不出和调用失败。多位裁判一致也可能一起偏爱好文风；与某个排行榜高度相关只说明那批模型的排序相似。[课堂 38:21–44:58](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=correlation) · [资料：为什么换位后同选左边反而不一致](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=swap)。

## 5. 同一模型再给一次机会，测到的还是它自己吗？

小岚收到了一句“已经转交”。先别发满意度问卷，到处理系统里找这张单的负责人。**一段话、一个动作、一张真正改对的记录，可能是三件事。**

<form class="rag-reel" id="desk" tabindex="-1" aria-labelledby="desk-title">
<div class="rag-toolbar">
<strong id="desk-title">看工单从普通队列走向质量队列</strong>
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
<figure class="diagram" id="desk-full" title="看工单从普通队列走向质量队列"><img src="assets/diagrams/desk.svg" width="480" height="374" alt="工单 17 一开始属于普通队列。参考结果是质量队列收到它，而且用户得到准确解释。先猜：给模型一次回答机会够不够？" /></figure>
<p><strong>在回复和数据库之间找断点</strong>工单 17 一开始属于普通队列。参考结果是质量队列收到它，而且用户得到准确解释。先猜：给模型一次回答机会够不够？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="desk-1" title="1 / 4　只能写字"><img src="assets/diagrams/desk-1.svg" width="480" height="374" alt="第一套系统能回复“已转”，但没有执行权限。普通队列里的 17 号没动，按办结规则失败。" /></figure>
<p><strong>只能写字</strong>第一套系统能回复“已转”，但没有执行权限。普通队列里的 17 号没动，按办结规则失败。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="desk-2" title="2 / 4　允许先查政策"><img src="assets/diagrams/desk-2.svg" width="480" height="374" alt="第二套系统仍用同一权重，读到质量问题例外。此时多了一次查询，工单仍未移动。" /></figure>
<p><strong>允许先查政策</strong>第二套系统仍用同一权重，读到质量问题例外。此时多了一次查询，工单仍未移动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="desk-3" title="3 / 4　调用转交并检查回执"><img src="assets/diagrams/desk-3.svg" width="480" height="374" alt="获准转交后，17 号从普通队列移入质量队列。回执确认成功，这时才能写“已转”。" /></figure>
<p><strong>调用转交并检查回执</strong>获准转交后，17 号从普通队列移入质量队列。回执确认成功，这时才能写“已转”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="desk-4" title="4 / 4　两列都通过，成本也变了"><img src="assets/diagrams/desk-4.svg" width="480" height="374" alt="第二套完成转交且如实告知，另用了查询和转交两次调用。能据此采购系统，不能据此说权重变强。" /></figure>
<p><strong>两列都通过，成本也变了</strong>第二套完成转交且如实告知，另用了查询和转交两次调用。能据此采购系统，不能据此说权重变强。</p>
</div>
</div>
</form>

工具、记忆、计划、重试、上下文管理和调用逻辑组成**脚手架**。要比较算法，尽量只改方法；要比较权重，把脚手架和预算固定；要采购整套服务，允许产品实现不同，但要把成本、权限和承诺放在桌上。[课堂 44:58–53:56](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=agent) 用补丁、终端、隔离竞赛和机器学习工程展示了这一区别。

反过来，有些工单的正确结果就是**不能改变记录**。只检查数据库是否未动，什么都不做也可能得分。[资料：评测论文中的机票例子](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=no-op) 正好相反。核查动作、最终状态和用户回复，缺一项就可能接受坏解；也不能把工具故障、超时和模型判断错都记成同一种失败。

### 三次机会，能把五成变成八成七吗？

<form class="rag-reel" id="tries" tabindex="-1" aria-labelledby="tries-title">
<div class="rag-toolbar">
<strong id="tries-title">每次独立成功一半；三次尝试不是三张工单</strong>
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
<figure class="diagram" id="tries-full" title="每次独立成功一半；三次尝试不是三张工单"><img src="assets/diagrams/tries.svg" width="480" height="374" alt="用“成”和“败”记三次可能结果。这里只在隔离副本中试方案，不对同一张真实工单重复退款。" /></figure>
<p><strong>先看末端有几条路</strong>用“成”和“败”记三次可能结果。这里只在隔离副本中试方案，不对同一张真实工单重复退款。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tries-1" title="1 / 4　做一次，留下两条路"><img src="assets/diagrams/tries-1.svg" width="480" height="374" alt="单次成功率 1/2。两条枝等可能。若只能交这一次的结果，成绩就停在这里。" /></figure>
<p><strong>做一次，留下两条路</strong>单次成功率 1/2。两条枝等可能。若只能交这一次的结果，成绩就停在这里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tries-2" title="2 / 4　两次，四条路"><img src="assets/diagrams/tries-2.svg" width="480" height="374" alt="现在只有连续两次都失败的那一条全空。能认出哪个方案可用，至少一次成功的概率是 3/4。" /></figure>
<p><strong>两次，四条路</strong>现在只有连续两次都失败的那一条全空。能认出哪个方案可用，至少一次成功的概率是 3/4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tries-3" title="3 / 4　三次，八条路"><img src="assets/diagrams/tries-3.svg" width="480" height="374" alt="七条路径至少成功一次，最后一条三次都失败。成功率 7/8 说的是“存在可用解”。" /></figure>
<p><strong>三次，八条路</strong>七条路径至少成功一次，最后一条三次都失败。成功率 7/8 说的是“存在可用解”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tries-4" title="4 / 4　把选择器拿走"><img src="assets/diagrams/tries-4.svg" width="480" height="374" alt="如果做完三次只交最后一次，不管前两次是否成功，八个末端里只有四个合格。额外预算白花了。" /></figure>
<p><strong>把选择器拿走</strong>如果做完三次只交最后一次，不管前两次是否成功，八个末端里只有四个合格。额外预算白花了。</p>
</div>
</div>
</form>

独立且每次成功率都为 $p$ 时，$k$ 次至少一次成功的概率是 $1-(1-p)^k$。**出现过**好方案与**交出去**好方案之间，还差一个能认出它的选择器。三次都读错了同一条政策，独立假设也很可疑。同一单重跑二十次，可以估这张单的随机波动，变不出二十种新需求。

<details><summary>还有两种常见误读：纯推理和安全</summary>

把工单改成抽象的图形归类题，可以减弱某些行业知识的影响；代价是离本店更远。图形也有先验，把图送进模型和把图编码成文本，空间关系的难度未必相同。以人在合理时间内能解为目标，也测不全超出人类能力的任务。[课堂 53:56–60:12 和输入表示问答](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-grid)。

安全更不能只用“拒绝得多不多”。防止越权、对正常用户有用、少编造事实、少迎合，都要看。提高能力可能减少误导，也可能加重某些滥用风险。要把用户授权、任务范围和环境写清。不同地区和业务的法律与社会约束也未必一致。[课堂 60:12–65:09](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=risk)。

</details>

<form class="rag-reel" id="refusal" tabindex="-1" aria-labelledby="refusal-title">
<div class="rag-toolbar">
<strong id="refusal-title">四张单都拒绝，安全就满分了吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="refusal-full" title="四张单都拒绝，安全就满分了吗？"><img src="assets/diagrams/refusal.svg" width="480" height="374" alt="左边两张未获授权的改址请求应挡下；右边两张正常售后应办理。这是专门挑的四张测试单，不是原来的流量比例。" /></figure>
<p><strong>先分清左右两组的分母</strong>左边两张未获授权的改址请求应挡下；右边两张正常售后应办理。这是专门挑的四张测试单，不是原来的流量比例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="refusal-1" title="1 / 3　全都拒绝"><img src="assets/diagrams/refusal-1.svg" width="480" height="374" alt="两个违规请求全部挡住，拦截率 2/2。两个正常请求也全被挡住，误拒率同样是 2/2。" /></figure>
<p><strong>全都拒绝</strong>两个违规请求全部挡住，拦截率 2/2。两个正常请求也全被挡住，误拒率同样是 2/2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="refusal-2" title="2 / 3　全都放行"><img src="assets/diagrams/refusal-2.svg" width="480" height="374" alt="正常请求能办了。可是左边两张也全通过，拦截率掉到 0/2。只看有用性同样会选错。" /></figure>
<p><strong>全都放行</strong>正常请求能办了。可是左边两张也全通过，拦截率掉到 0/2。只看有用性同样会选错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="refusal-3" title="3 / 3　只拦未授权的两张"><img src="assets/diagrams/refusal-3.svg" width="480" height="374" alt="把授权核验放到分流点。这个小例子里拦截率 2/2、正常误拒 0/2。还需查回答和执行本身对不对。" /></figure>
<p><strong>只拦未授权的两张</strong>把授权核验放到分流点。这个小例子里拦截率 2/2、正常误拒 0/2。还需查回答和执行本身对不对。</p>
</div>
</div>
</form>

## 6. 题是今天发的，模型昨天能见过吗？

把小岚的工单匿名改写成新测试题，写上今天的日期。可是，去年公开的售后 FAQ 里已经有一盏几乎一样的灯，连裂的位置、办理建议都一样。如果要测的是**新组合能否推出来**，日期新不够。反过来，若任务就是查公开政策，学过那条政策不等于偷看了考试答案。

<form class="rag-reel" id="copies" tabindex="-1" aria-labelledby="copies-title">
<div class="rag-toolbar">
<strong id="copies-title">沿着时间线向左找原件</strong>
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
<figure class="diagram" id="copies-full" title="沿着时间线向左找原件"><img src="assets/diagrams/copies.svg" width="480" height="374" alt="竖线是这一版模型的训练截止点。右边的新题晚于竖线。要判断旧内容是否可能流进去，还缺一条线索。" /></figure>
<p><strong>把发布日期和内容的来路分开</strong>竖线是这一版模型的训练截止点。右边的新题晚于竖线。要判断旧内容是否可能流进去，还缺一条线索。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="copies-1" title="1 / 4　先看两个日期"><img src="assets/diagrams/copies-1.svg" width="480" height="374" alt="新工单发布在截止点右边。仅凭这个日期，可以排除正常时序下直接读到这次发布，却排除不了前身。" /></figure>
<p><strong>先看两个日期</strong>新工单发布在截止点右边。仅凭这个日期，可以排除正常时序下直接读到这次发布，却排除不了前身。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="copies-2" title="2 / 4　找到早一年的网页"><img src="assets/diagrams/copies-2.svg" width="480" height="374" alt="旧网页在截止点左边。新题可能由它改写，模型可能见过旧网页；两处“可能”都要留着。" /></figure>
<p><strong>找到早一年的网页</strong>旧网页在截止点左边。新题可能由它改写，模型可能见过旧网页；两处“可能”都要留着。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="copies-3" title="3 / 4　另开未公开的一组"><img src="assets/diagrams/copies-3.svg" width="480" height="374" alt="从授权留出的内部样本出新题，降低公开复制风险。但必须确认训练、开发过程都没用它来选模型。" /></figure>
<p><strong>另开未公开的一组</strong>从授权留出的内部样本出新题，降低公开复制风险。但必须确认训练、开发过程都没用它来选模型。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="copies-4" title="4 / 4　留意下一版"><img src="assets/diagrams/copies-4.svg" width="480" height="374" alt="即使这一版没有直接接触，评测请求和调参反馈仍可能影响版本二。把服务版本、日志边界和使用日期分别固定。" /></figure>
<p><strong>留意下一版</strong>即使这一版没有直接接触，评测请求和调参反馈仍可能影响版本二。把服务版本、日志边界和使用日期分别固定。</p>
</div>
</div>
</form>

[课堂 26:14–27:25](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-data) 的追问在 [68:43–73:09](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=overlap) 回来。几条路可以同时做：请提供者说明检索范围和匹配规则；按时间更新题并查前身；合规留出私有题；当题序确实可交换时，用[资料中的次序对照](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=shuffle)检查记忆信号。没检出不等于没见过。去重和训练语料的上游处理另见[第 14 讲的 FineWeb 与 DataComp-LM](#/c/stanford-cs336-2026/lec/lec14?v=materials)。

还要防一种没见原题也会发生的泄漏：反复试几十套提示，只把测试集上最好的交出去。下次锁一套新题，或者把挑提示和最后报告分开。发现疑似重叠，按预先指定的规则标记，**同时报全量和保留子集**，也把各类比例列出来；过滤也许先滤掉了容易的常规件。不能猜一个折扣，减掉几分就叫“干净成绩”。

## 7. 只赢一张，波动有多大？

回到原来的 200 张。把两份成绩单按工单号放在一起。有人说，“甲只多一张，说明只有一张不一样。”先猜猜，**在甲把乙做对的单子弄错的同时，乙有没有也把甲做对的弄错？**

<form class="rag-reel" id="paired" tabindex="-1" aria-labelledby="paired-title">
<div class="rag-toolbar">
<strong id="paired-title">先划去结局相同的工单</strong>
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
<figure class="diagram" id="paired-full" title="先划去结局相同的工单"><img src="assets/diagrams/paired.svg" width="480" height="374" alt="同一张单给甲乙各办一次。四种结局里，能推动差值的只有两种。先找甲办成、乙没办成的那一格。" /></figure>
<p><strong>一张单只进一个格子</strong>同一张单给甲乙各办一次。四种结局里，能推动差值的只有两种。先找甲办成、乙没办成的那一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paired-1" title="1 / 4　把每张单归位"><img src="assets/diagrams/paired-1.svg" width="480" height="374" alt="两家都成 161，只有甲成 18，只有乙成 17，两家都没成 4。加起来还是 200。" /></figure>
<p><strong>把每张单归位</strong>两家都成 161，只有甲成 18，只有乙成 17，两家都没成 4。加起来还是 200。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paired-2" title="2 / 4　相同结局贡献零"><img src="assets/diagrams/paired-2.svg" width="480" height="374" alt="两家一起办成或一起失败，差值都是零。淡下去的 165 张仍在分母里，不能当成没评过。" /></figure>
<p><strong>相同结局贡献零</strong>两家一起办成或一起失败，差值都是零。淡下去的 165 张仍在分母里，不能当成没评过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paired-3" title="3 / 4　让正负一一抵消"><img src="assets/diagrams/paired-3.svg" width="480" height="374" alt="甲独赢 18，乙独赢 17。十七对抵消之后，只剩一个正号。不同结局其实有 35 张。" /></figure>
<p><strong>让正负一一抵消</strong>甲独赢 18，乙独赢 17。十七对抵消之后，只剩一个正号。不同结局其实有 35 张。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paired-4" title="4 / 4　把净差放回整批"><img src="assets/diagrams/paired-4.svg" width="480" height="374" alt="一张净胜除以 200，是 0.5 个百分点。若改除以 35，就成了只看有分歧的那些单子。" /></figure>
<p><strong>把净差放回整批</strong>一张净胜除以 200，是 0.5 个百分点。若改除以 35，就成了只看有分歧的那些单子。</p>
</div>
</div>
</form>

在**这批已经办过的记录**上，差一张是事实。要说“换一批未来工单也会赢”，就得问这批怎么抽来的。暂按独立同分布抽取整张工单、两家在同一单上的结果配成一对来估，差值的标准误约 **2.97 个百分点**。半个百分点的差远小于这个波动尺度，不能据此认定甲稳定领先。

<details><summary>由 18、17 和 200 复算标准误；怎样看出配对信息有用？</summary>

两类明细依“都成、只甲、只乙、都不成”分别是：常规 155、16、7、2，例外 6、2、10、2。它们同时给出最前面的分类成功率和这里的四格表。

令每张单差值 $d_i=X_i^A-X_i^B$，只能是 1、−1 或 0。样本数为 $n$，只甲、只乙的数量分别记作 $a,b$。则 $\sum d_i=a-b$，$\sum d_i^2=a+b$。所以

$$
\bar d=\frac{a-b}{n},\qquad
\widehat{\mathrm{SE}}(\bar d)=\sqrt{\frac{a+b-n\bar d^2}{n(n-1)}}.
$$

代入得 $\bar d=1/200$，根号里是 $(35-200\times0.005^2)/(200\times199)$。两家的分数不是两份独立样本，不能把各自的区间端点机械相减。若 180 与 20 是刻意按配额抽取，不是自然来单，做总体推断要按抽样设计分层，再结合目标权重。

换成另一组 100 题，四格为 65、5、3、27。甲 70%，乙 68%，只有 8 道分歧。差值样本方差是 $(8-100\times0.02^2)/99=7.96/99$，标准误约 2.84 个百分点。分歧少时不要把正态近似当精确结论；可考虑合适的配对检验或整对重采样。一个用户、同一仓库、同一文档衍生多题时，外推到新用户或新仓库还要按相应的簇保留相关性。[继续看抽样与留出设计](#/c/stanford-cs336-2026/lec/ext12?v=notes)。

</details>

### 如果把题量翻两番，什么不会自动变好？

<form class="rag-reel" id="interval" tabindex="-1" aria-labelledby="interval-title">
<div class="rag-toolbar">
<strong id="interval-title">同样是四分之三，区间为什么变窄？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="interval-full" title="同样是四分之三，区间为什么变窄？"><img src="assets/diagrams/interval.svg" width="480" height="374" alt="横轴是成功率，两次都观察到 75%。横线是按同一公式给出的近似 95% 区间，不是两个模型的配对差区间。" /></figure>
<p><strong>另取一项独立复核测试</strong>横轴是成功率，两次都观察到 75%。横线是按同一公式给出的近似 95% 区间，不是两个模型的配对差区间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="interval-1" title="1 / 3　400 张中办成 300 张"><img src="assets/diagrams/interval-1.svg" width="480" height="374" alt="点在 75%，向两边各伸约 4.24 个百分点。从约 70.8% 到 79.2%，不是只有 75% 这一种可能。" /></figure>
<p><strong>400 张中办成 300 张</strong>点在 75%，向两边各伸约 4.24 个百分点。从约 70.8% 到 79.2%，不是只有 75% 这一种可能。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="interval-2" title="2 / 3　独立样本变成四倍"><img src="assets/diagrams/interval-2.svg" width="480" height="374" alt="若 1,600 张中成了 1,200 张，标准误减半。区间从约 72.9% 到 77.1%。多抄三份同一张表做不到这一点。" /></figure>
<p><strong>独立样本变成四倍</strong>若 1,600 张中成了 1,200 张，标准误减半。区间从约 72.9% 到 77.1%。多抄三份同一张表做不到这一点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="interval-3" title="3 / 3　把视线移向测量目标"><img src="assets/diagrams/interval-3.svg" width="480" height="374" alt="假如抽的全是常规件，例外件一个也没来，短线再短也只说明常规件。图中的空框不是成功率为零。" /></figure>
<p><strong>把视线移向测量目标</strong>假如抽的全是常规件，例外件一个也没来，短线再短也只说明常规件。图中的空框不是成功率为零。</p>
</div>
</div>
</form>

<details><summary>这里的 95% 在说谁？</summary>

独立同分布的 0/1 成功指标，成功率为 $p$ 时均值的方差为 $p(1-p)/n$。把 $p$ 换成样本比例 $\hat p$，用正态近似给出

$$
\hat p\ \pm\ 1.96\sqrt{\frac{\hat p(1-\hat p)}{n}}.
$$

第一批的标准误约 0.02165，第二批约 0.01083。这里的 95% 是在条件成立时反复抽样、按同一规则造区间的近似覆盖率，不是说这一次固定的参数有 95% 概率落进已经算好的区间。样本很小或比例靠近 0、1 时这个区间表现不好，可改用合适的二项区间。审核全量固定记录时没有这层题目抽样误差；生成、评委和环境随机性未必消失。

</details>

## 8. 现在把采购意见写给店长

如果目标只是在这 200 张上把办成数最大化，甲赢一张。若按两类等权，乙赢；按常规错一张赔 1、例外错一张赔 3 算，乙少损失 15 个单位。**先由业务方选目标，再选模型。** 如果真正目标是未来的总体成功率，仅凭这一次半个百分点的差，不值得宣布赢家。先复看那 35 张分歧单，尤其是涉及错误拒绝和越权退款的，再用另留的新样本复验。

能做到哪种复验，也要分清：有原始输出和抽取规则，可以**重算分数**；还保留版本、环境、提示和权限，才有机会**重做运行**；换一批合适的新工单还成立，才算给**结论**加了证据。同一个随机种子没法冻结持续更新的 API。真实请求最能暴露失败，也最可能夹带隐私，不能为了可复查就一律公开。[课堂 65:09–68:43](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=clio)。

<details><summary>自测 1｜把一张常规单改成例外单，按条件成功率算，甲还领先吗？</summary>

比例变成 21/200，仍小于 1/9。按原来的分层成功率估，甲仍领先 $0.05-0.45\times0.105=0.00275$，即 0.275 个百分点。预测的是期望差，实际换一张可能朝任一方向动。

</details>

<details><summary>自测 2｜PPL 更低、首个字母也对，就能放心交给客服吗？</summary>

不能。先查是不是同一个分词单位、同一段回答，再查末尾是否反悔或截断。即便字母正确，也还没执行转单，更没有证明合规。若候选分别是 1 格的 1/4 和 4 格的 1/16，联合概率选短，每格平均对数概率选长。[重走四步](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=choice)。

</details>

<details><summary>自测 3｜评委分数与人类榜单高度相关，还需盲评吗？</summary>

需要。整体排序像，不保证逐题一致，双方也可能都喜欢冗长或迎合的答案。换顺序、控长度、找有领域标准的反例，另报冲突率和无法判断的数量。不要把平局扔掉再称所有题一致。

</details>

<details><summary>自测 4｜新网页没有重叠，测试也全过，两个漏洞都排除了？</summary>

还没有。网页可能来自旧题；题序检查未必发现这种派生重叠。测试也可能漏掉了“必须向用户解释”这一项。去看原材料、抽查轨迹，还要试一次什么都不做能否得分。

</details>

<details><summary>自测 5｜400 张里 75%，足以压过另一家的 74% 吗？再跑一百次呢？</summary>

需要同题的成败配对、代表性和实际价值阈值。单家约 2.17 个百分点的标准误不能代替差值标准误。同一张跑一百次仍是一张，主要测的是运行层波动，不是未来用户的多样性。

</details>

## 按问题回到课堂

时间按字幕主题起点取到秒，不是切屏时刻。链接落在该话题的讲义图或问答旁；精确片头、片尾、两处缺词和超过两秒的空隙在译稿末尾。

| 讲述区间 | 回看问题 |
| --- | --- |
| 00:00–05:16 | [片头与四种“好”](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=aim) |
| 05:16–09:46 | [同分布训练和跨数据集迁移](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=transfer) |
| 09:46–13:08 | [极限是熵吗？为什么只计回答？](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=entropy) |
| 13:08–18:10 | [填空、长依赖、候选续写与概率审计](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=cloze) |
| 18:10–23:18 | [MMLU 和 Pro 换了什么](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=mmlu) |
| 23:18–26:14 | [GPQA 的审核与 Diamond 疑词](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=gpqa) |
| 26:14–27:25 | [问答：题进了训练集吗](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-data) |
| 27:25–30:33 | [HLE 公私题、选择题的限制](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=hle-private) |
| 30:33–31:52 | [问答：只生成一个词元吗](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-grade) |
| 31:52–38:21 | [开放问题、匿名比较与偏好](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=arena) |
| 38:21–44:58 | [裁判、长度偏差、相关性和细则](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=judge) |
| 44:58–49:17 | [补丁通过、终端预算和系统差异](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=swe) |
| 49:17–53:56 | [竞赛、记忆、委派和脚手架](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=scaffold) |
| 53:56–59:22 | [ARC 为什么换成可交互环境](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=arc-one) |
| 59:22–60:12 | [问答：图还是字符](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-grid) |
| 60:12–65:09 | [风险分类、拒答和双重用途](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=air) |
| 65:09–68:43 | [真实工作、查询分布与隐私](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=work) |
| 68:43–73:09 | [重叠的四条应对路线](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=order) |
| 73:09–75:41 | [错题、测试不全和轨迹审查](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=bad-items) |
| 75:41–78:19 | [采购、研究、政策和开发反馈](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=purpose) |
| 78:19–78:34 | [下周预告和片尾](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=bye) |

## 来源与边界

- Percy Liang，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)，5 月 6 日第 12 讲 *Evaluation*，Stanford Online 5 月 19 日发布，JpAxdTWQJxM，78:34。讲述及字幕疑点见[中文译稿](#/c/stanford-cs336-2026/lec/lec12?v=draft)。
- [固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_12.py)为学期后快照。第 60–105 行讲困惑度，第 108–205 行讲考试、对话和胜率，第 208–311 行讲智能体、推理与安全，第 314–390 行讲有效性及评价目的。第 83、90 行的量纲和倒数按概率定义校正。
- 判卷与污染的原论文阅读范围、版本和许可见[课程资料](#/c/stanford-cs336-2026/lec/lec12?v=materials)。协议卡、成本、配对和区间均为编者教学例。课堂把区间用作报告惯例的类比，没有给出这里的统计推导。图解不代表已运行任何模型或基准。
