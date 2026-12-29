---
source: Tatsunori Hashimoto · Stanford CS336 Spring 2026 · 第 9 讲 Scaling Laws
video: Stanford Online · Q15rhEWZPQ4 · 77:57
license: 独立学习笔记，图解、反例与推导为编者自拟。课堂与论文归原作者。
status: 讲述位置按英文字幕，未核音。数值实验均为方便手算的假设，不是模型实测、论文复现或作业数据。
---

# 一小时训练，为什么大一倍的模型输了？

**我把模型从一亿参数加到两亿，验证损失从 3 降到了 2.75。下次只给一小时，你签字让大模型上吗？**

先别签。上次两个模型都读了五亿个 token，也就是五亿个分词后的单位。为了让大模型读到同样的位置，我悄悄多花了一倍运算。现在把这笔钱拿走，谁会赢？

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

<form class="rag-reel" id="budget-cut" tabindex="-1" aria-labelledby="budget-cut-title">
<div class="rag-toolbar">
<strong id="budget-cut-title">同样四格算力，能铺多宽、走多远？</strong>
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
<figure class="diagram" id="budget-cut-full" title="同样四格算力，能铺多宽、走多远？"><img src="assets/diagrams/budget-cut.svg" width="480" height="440" alt="横向一格代表 5,000 万参数，纵向一格代表 2.5 亿个 token。数方格看开销，不要只看底边。" /></figure>
<p><strong>四格的三种摆法</strong>横向一格代表 5,000 万参数，纵向一格代表 2.5 亿个 token。数方格看开销，不要只看底边。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="budget-cut-1" title="1 / 4　先用四格练中模型"><img src="assets/diagrams/budget-cut-1.svg" width="480" height="440" alt="两格宽，读两格高。一亿参数读五亿个 token，损失是 3。" /></figure>
<p><strong>先用四格练中模型</strong>两格宽，读两格高。一亿参数读五亿个 token，损失是 3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="budget-cut-2" title="2 / 4　让大模型也读两格"><img src="assets/diagrams/budget-cut-2.svg" width="480" height="440" alt="宽度占了四格，还要读两格高。损失降到 2.75，可第二排四格已经超支。" /></figure>
<p><strong>让大模型也读两格</strong>宽度占了四格，还要读两格高。损失降到 2.75，可第二排四格已经超支。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="budget-cut-3" title="3 / 4　抽掉多给的一排"><img src="assets/diagrams/budget-cut-3.svg" width="480" height="440" alt="大模型只够读 2.5 亿个 token。容量更足，却练得短，损失回升到 3.25。" /></figure>
<p><strong>抽掉多给的一排</strong>大模型只够读 2.5 亿个 token。容量更足，却练得短，损失回升到 3.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="budget-cut-4" title="4 / 4　把四格竖起来"><img src="assets/diagrams/budget-cut-4.svg" width="480" height="440" alt="小模型能读十亿个 token，损失也只有 3.25。这一轮，中模型赢在两个方向都没走极端。" /></figure>
<p><strong>把四格竖起来</strong>小模型能读十亿个 token，损失也只有 3.25。这一轮，中模型赢在两个方向都没走极端。</p>
</div>
</div>
</form>

**同数据量和同算力，给了相反的建议。** 还没回答“一小时”，先把这三个模型记住。后面我们会换一条限制，看看冠军会不会再换。

## 1. 如果算力可以买四格，为什么不都买成参数？

把参数想成可以调的旋钮。旋钮少，读再多也难表达复杂的关系；每个位置都要动用很多旋钮，读同样多的文本就贵。这里用一个稠密模型的粗估：每个参数每读一个 token，算六次浮点运算。把参数总数记作 $N$，实际读过的 token 数记作 $D$，训练计算量记作 $C$，就有 $C\approx6ND$。

一格是 $6\times 5\times10^7\times 2.5\times10^8$，即 $7.5\times10^{16}$ 次浮点运算。四格共 $3\times10^{17}$ FLOPs。横向几格记作 $n$，纵向几格记作 $d$，四格预算就是 $nd=4$。这里的格宽代表参数总量，**不是**某一层向量的宽度。

| 候选 | 参数量 | 实际读取 | 方格 | 假定验证损失 |
| --- | ---: | ---: | ---: | ---: |
| 小 | 5,000 万 | 10 亿 | 1 × 4 | 3.25 |
| 中 | 1 亿 | 5 亿 | 2 × 2 | 3.00 |
| 大 | 2 亿 | 2.5 亿 | 4 × 1 | 3.25 |
| 大，多给一排 | 2 亿 | 5 亿 | 4 × 2 | 2.75 |

<details>
<summary>把四个损失都算出来：两边各填一个分数</summary>

设想有一条容易算的规则：再怎么练也得付 2 分，模型有限多付 $1/n$，数据和优化步数有限再付 $1/d$。损失越低越好。

$$
L(n,d)=2+\frac1n+\frac1d.
$$

于是小、中、大是 $2+1+1/4$、$2+1/2+1/2$、$2+1/4+1$。给大模型额外的那一排，会把最后一项从 1 降到 $1/2$。在四格内把 $d$ 换成 $4/n$，剩下 $1/n+n/4$，它在 $n=2$ 处最小。这里之所以刚好是正方形，是**格子的单位和两个误差项特意对称**，不是说真实训练应该选一样多的参数和 token。

这个例子检验了两个极限。固定模型，把文本加到无限，损失仍有 $2+1/n$；固定文本，模型做到无限大，仍有 $2+1/d$。两端都合理，不能由此推出中间一定能相加，实际还要查有没有交互项。

</details>

“给资源，猜损失”是**预测**；“给预算，找组合”是**分配**；“在小模型上选出的方案，放大后还赢不赢”是**迁移**。三者不能靠同一次比较回答。[课堂 56:40–60:11：把两个方向分别推到极限](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p43) · [资料：怎样检查谷底两边有没有数据](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=slice-bowl)

### 倒计时走到 3,600 秒时

有人说已经找到了损失最低的四格配置。给你两台等价的训练环境，假设小模型每秒实际做 $10^{14}$ 次运算，中模型只能做到 $6\times10^{13}$ 次。**四格一样多，谁能按时交付？**

<form class="rag-reel" id="hour-cut" tabindex="-1" aria-labelledby="hour-cut-title">
<div class="rag-toolbar">
<strong id="hour-cut-title">让一小时的截止线穿过两条训练进度</strong>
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
<figure class="diagram" id="hour-cut-full" title="让一小时的截止线穿过两条训练进度"><img src="assets/diagrams/hour-cut.svg" width="480" height="440" alt="每条横带是一趟四格训练。竖线标出截止时间；浅色是尚未完成的部分。" /></figure>
<p><strong>同一把秒表</strong>每条横带是一趟四格训练。竖线标出截止时间；浅色是尚未完成的部分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="hour-cut-1" title="1 / 4　1,500 秒"><img src="assets/diagrams/hour-cut-1.svg" width="480" height="440" alt="小模型完成一半，中模型完成三成。方格计的是工作量，秒表计的是实际耗时。" /></figure>
<p><strong>1,500 秒</strong>小模型完成一半，中模型完成三成。方格计的是工作量，秒表计的是实际耗时。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="hour-cut-2" title="2 / 4　3,000 秒"><img src="assets/diagrams/hour-cut-2.svg" width="480" height="440" alt="小模型交卷；中模型完成六成。只有前一条拿到了四格训练的终点成绩。" /></figure>
<p><strong>3,000 秒</strong>小模型交卷；中模型完成六成。只有前一条拿到了四格训练的终点成绩。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="hour-cut-3" title="3 / 4　3,600 秒"><img src="assets/diagrams/hour-cut-3.svg" width="480" height="440" alt="小模型已完成，中模型走到 72%。不能把它本来要在第 5,000 秒取得的 3 分填在这里。" /></figure>
<p><strong>3,600 秒</strong>小模型已完成，中模型走到 72%。不能把它本来要在第 5,000 秒取得的 3 分填在这里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="hour-cut-4" title="4 / 4　5,000 秒"><img src="assets/diagrams/hour-cut-4.svg" width="480" height="440" alt="中模型这才到终点，已经迟了 1,400 秒。若必须准时，就要另测为一小时设计的短训练。" /></figure>
<p><strong>5,000 秒</strong>中模型这才到终点，已经迟了 1,400 秒。若必须准时，就要另测为一小时设计的短训练。</p>
</div>
</div>
</form>

这里暂不计编译、保存等额外开销，直接用总量除以实际吞吐，得到 3,000 秒和 5,000 秒。**已确认能完成的只有小模型，不等于已经证明小模型在一小时内最优。** 大模型的吞吐还没测；中模型若只跑 3,600 秒，需要重设训练终点再评估，截一张中途快照并不公平。[资料：为什么第 20 步并不等于一趟 20 步训练](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=schedule-cut)

<details>
<summary>自己记一行实验，要把哪些单位一起留下？</summary>

| 字段 | 不写清就可能换掉的问题 |
| --- | --- |
| $N$，参数量 | 总量、非嵌入量还是每个 token 激活的量？输入输出绑权时唯一权重数怎么算？ |
| $D$，训练 token 总量 | 分词器、序列长、重复和填充怎样算？$U$ 是去重后的量，不一定等于 $D$。 |
| $C$，FLOPs | 一次乘加算几次？计哪些算子？有没有重算、优化器开销？ |
| $T$，墙钟时间 | 计时从哪里到哪里？编译、输入、通信、保存和失败重启算不算？ |
| $B$，每次更新的有效批量 | 序列还是 token？跨设备和梯度累积后合起来是多少？ |
| $L$，平均损失 | 训练还是独立留出分布？按什么单位平均，用什么对数？谁用它调过参数？ |

$$
T\approx C/R_{\text{eff}}+T_{\text{extra}}.
$$

这里 $R_{\text{eff}}$ 是计入主段时间的实际有效吞吐，不是设备峰值。已经摊进吞吐的通信不能再算一遍。模型形状、内存、并行和批次都会改写它。$6ND$ 是特定稠密矩阵前反向的近似，注意力、词表投影等偏差见[资料附录 F 拆账](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=ledger-flops)与[资源专题](#/c/stanford-cs336-2026/lec/ext04?v=notes)。

</details>

## 2. 数据加到四倍，为什么总损失没减半？

先把预算问题放下，单独校准一条数据曲线。假定模型还够用，训练和评估办法不变。把最初那份数据当成 1 份，随后给 4 份、16 份。得到的损失依次是 **6、4、3**。有人说收益越来越差；另一个人却说，每次都消掉一半。谁对？

<form class="rag-reel" id="floor-slope" tabindex="-1" aria-labelledby="floor-slope-title">
<div class="rag-toolbar">
<strong id="floor-slope-title">同样三个点，试着换掉你扣除的地板</strong>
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
<figure class="diagram" id="floor-slope-full" title="同样三个点，试着换掉你扣除的地板"><img src="assets/loss-floor-and-range.svg" width="480" height="440" alt="横轴每一格是数据乘四，纵轴按倍数排。蓝色是总损失，绿色是扣去 2 的余量。虚线那一步还没测。" /></figure>
<p><strong>看总量，也看还能消掉多少</strong>横轴每一格是数据乘四，纵轴按倍数排。蓝色是总损失，绿色是扣去 2 的余量。虚线那一步还没测。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="floor-slope-1" title="1 / 4　先不扣任何数"><img src="assets/diagrams/floor-slope-1.svg" width="480" height="440" alt="从 6 到 4，再从 4 到 3。相邻两次分别剩下三分之二和四分之三，在双对数图上后段更平。" /></figure>
<p><strong>先不扣任何数</strong>从 6 到 4，再从 4 到 3。相邻两次分别剩下三分之二和四分之三，在双对数图上后段更平。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="floor-slope-2" title="2 / 4　每个点都扣掉 2"><img src="assets/diagrams/floor-slope-2.svg" width="480" height="440" alt="余量是 4、2、1。现在同样的水平间距都对应减半，三个绿点排成直线。" /></figure>
<p><strong>每个点都扣掉 2</strong>余量是 4、2、1。现在同样的水平间距都对应减半，三个绿点排成直线。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="floor-slope-3" title="3 / 4　若多扣了 0.5"><img src="assets/diagrams/floor-slope-3.svg" width="480" height="440" alt="余量变成 3.5、1.5、0.5。最后一段只剩三分之一，线反而更陡了。原来的测量一个也没变。" /></figure>
<p><strong>若多扣了 0.5</strong>余量变成 3.5、1.5、0.5。最后一段只剩三分之一，线反而更陡了。原来的测量一个也没变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="floor-slope-4" title="4 / 4　拿下一档来检验"><img src="assets/diagrams/floor-slope-4.svg" width="480" height="440" alt="若下一点是 2.5，扣 2 后还有 0.5，扣 2.5 后却只剩零。零没有对数，不能把它画成对数轴的底点。" /></figure>
<p><strong>拿下一档来检验</strong>若下一点是 2.5，扣 2 后还有 0.5，扣 2.5 后却只剩零。零没有对数，不能把它画成对数轴的底点。</p>
</div>
</div>
</form>

**两个人各说了一种量。** 总损失里有一块暂时去不掉的 2。把它叫作损失地板；离地板的高度叫**超额损失**。上面的自拟规律是 $L(x)=2+4/\sqrt{x}$，其中 $x$ 是相对数据量，不是四格算例里的 $d$。每多四倍数据，余量确实减半，总量却不会。

如果横轴每往右一格都是资源乘同一个倍数，纵轴每往下一格也都是误差除同一个倍数，直线就表示幂律。**靠近正地板时，总量变平不一定是规律坏了。** 反过来，减一个“看起来最直”的数字也不等于找到了真实地板。它可能混进数据本身的不确定性、模型能力上限、训练配方的限制。看[课堂 13:33–15:45 的三个区域](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p14)与[20:24–21:35 的容量追问](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=capacity-qa)。

<details>
<summary>斜率如何从负二分之一变得接近零？错估地板会怎样？</summary>

把数据量记成 $x$，真实地板为 $E$，固定 $A>0,\alpha>0$。总损失 $L=E+Ax^{-\alpha}$。只有先扣对地板，才严格满足

$$
\log(L-E)=\log A-\alpha\log x.
$$

若实际扣的是 $e$，对 $\log x$ 求导，在 $L>e$ 时得到

$$
\frac{d\log(L-e)}{d\log x}=-\alpha\frac{L-E}{L-e}.
$$

没有扣，取 $e=0$。例中三处的局部斜率依次为 $-1/3,-1/4,-1/6$；扣对了，斜率恒为 $-1/2$。扣多了，分母变小，斜率绝对值反而放大。图里两点连线显示的是区间平均变化，不要拿切线斜率当整段斜率。

只拿最后两个总量 4、3，按固定比例 0.75 延长一档，会猜出 2.25。先减 2 再按比例延长，猜出 $2+0.5=2.5$。两条预测都经过手上的两个点。要区分它们，最有用的是把更大的一档暂时藏起来，等拟合以后再揭开。

</details>

## 3. 为什么平均数收敛得快，学一整片函数慢得多？

假设传感器每次读数都带独立噪声，标准差为 3。读 100 次取平均，再把读数增到 400 次。一个同事说误差变成四分之一，一个说变成二分之一。**先问他报的是平方，还是原来的单位。**

<form class="rag-reel" id="mean-rate" tabindex="-1" aria-labelledby="mean-rate-title">
<div class="rag-toolbar">
<strong id="mean-rate-title">同一批读数，两种误差单位</strong>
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
<figure class="diagram" id="mean-rate-full" title="同一批读数，两种误差单位"><img src="assets/diagrams/mean-rate.svg" width="480" height="440" alt="每个小点代表一次独立读数。取平均时，全体只估同一个未知数。下方两条进度各用初值作 100%。" /></figure>
<p><strong>一个大方阵里装四批读数</strong>每个小点代表一次独立读数。取平均时，全体只估同一个未知数。下方两条进度各用初值作 100%。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mean-rate-1" title="1 / 3　先收 100 个点"><img src="assets/diagrams/mean-rate-1.svg" width="480" height="440" alt="方差为 9，样本均值的均方误差是 9 除以 100，等于 0.09。开根号得到 0.30。" /></figure>
<p><strong>先收 100 个点</strong>方差为 9，样本均值的均方误差是 9 除以 100，等于 0.09。开根号得到 0.30。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mean-rate-2" title="2 / 3　再加三批"><img src="assets/diagrams/mean-rate-2.svg" width="480" height="440" alt="同一未知数现在由四百个点一起估。均方误差是 9 除以 400，只剩初值的四分之一。" /></figure>
<p><strong>再加三批</strong>同一未知数现在由四百个点一起估。均方误差是 9 除以 400，只剩初值的四分之一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mean-rate-3" title="3 / 3　换回读数的单位"><img src="assets/diagrams/mean-rate-3.svg" width="480" height="440" alt="把 0.0225 开方得到 0.15。橙条是原来的一半，绿条仍是四分之一；没有人又采了一遍数据。" /></figure>
<p><strong>换回读数的单位</strong>把 0.0225 开方得到 0.15。橙条是原来的一半，绿条仍是四分之一；没有人又采了一遍数据。</p>
</div>
</div>
</form>

<details>
<summary>从独立性推出均方误差，哪里用到了高斯假设？</summary>

设 $X_i$ 独立同分布，均值为 $\mu$，有限方差为 $\sigma^2$；$m$ 是读数个数。样本均值 $\widehat\mu=\sum_i X_i/m$ 无偏。不同样本的协方差为零，因此

$$
\begin{aligned}
\mathbb E(\widehat\mu-\mu)^2
&=\operatorname{Var}(\widehat\mu)\\
&=\frac{m\sigma^2}{m^2}=\frac{\sigma^2}{m},\\
\mathrm{RMSE}&=\frac{\sigma}{\sqrt m}.
\end{aligned}
$$

并不要求正态。若把同一批 100 条原样复制四遍，均值一动不动，协方差项不能删；两种误差都没有按图缩小。[课堂 15:45–18:15 的均值与神经网络斜率](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p17)

</details>

现在任务变了。不是问一间屋子的平均温度，而是要画出每个位置的温度。把房间切成方格，每格内取均值。格子大，窗边和暖气片附近混在一起；格子小，每格分不到几个点。**样本多了，得拿一部分去提高分辨率。**

<form class="rag-reel" id="local-bins" tabindex="-1" aria-labelledby="local-bins-title">
<div class="rag-toolbar">
<strong id="local-bins-title">从 16 个点到 256 个点，为什么每格只多了四倍？</strong>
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
<figure class="diagram" id="local-bins-full" title="从 16 个点到 256 个点，为什么每格只多了四倍？"><img src="assets/diagrams/local-bins.svg" width="480" height="440" alt="左边是 16 点、4 格，右边是 256 点、16 格。为看清平均分配，图中把点排匀；随机采样不会格格相同。" /></figure>
<p><strong>整片空间，不是一个数</strong>左边是 16 点、4 格，右边是 256 点、16 格。为看清平均分配，图中把点排匀；随机采样不会格格相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="local-bins-1" title="1 / 4　先估四个局部均值"><img src="assets/diagrams/local-bins-1.svg" width="480" height="440" alt="每边分两段，16 个点分到四格，平均每格 4 个。盯住左上角的小块。" /></figure>
<p><strong>先估四个局部均值</strong>每边分两段，16 个点分到四格，平均每格 4 个。盯住左上角的小块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="local-bins-2" title="2 / 4　保持格数，多采十六倍"><img src="assets/diagrams/local-bins-2.svg" width="480" height="440" alt="256 个点还只分四格，左上格有 64 个点。噪声能压得很低，但半间屋子宽的格子仍把不同位置混在一起。" /></figure>
<p><strong>保持格数，多采十六倍</strong>256 个点还只分四格，左上格有 64 个点。噪声能压得很低，但半间屋子宽的格子仍把不同位置混在一起。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="local-bins-3" title="3 / 4　横竖再各切一刀"><img src="assets/diagrams/local-bins-3.svg" width="480" height="440" alt="每边四段，左上旧格拆成四个新格。全屋共 16 格，每个新格平均分到 16 个点。" /></figure>
<p><strong>横竖再各切一刀</strong>每边四段，左上旧格拆成四个新格。全屋共 16 格，每个新格平均分到 16 个点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="local-bins-4" title="4 / 4　只比较涂色的一格"><img src="assets/diagrams/local-bins-4.svg" width="480" height="440" alt="样本总量是原来的十六倍，每格从 4 到 16。若噪声方差为 1，均值里的噪声方差从四分之一降到十六分之一。" /></figure>
<p><strong>只比较涂色的一格</strong>样本总量是原来的十六倍，每格从 4 到 16。若噪声方差为 1，均值里的噪声方差从四分之一降到十六分之一。</p>
</div>
</div>
</form>

[课堂 18:15–20:24](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p19) 用这个例子解释：灵活的函数估计，改善速度可能与维数有关。把神经网络曲线的斜率看成数据内在维数的线索，可以启发猜想；把它倒过来直接报一个维数，不可靠。

<details>
<summary>有条件的推导：为什么二维能对上，一般维度却不是一律取倒数？</summary>

这里用 $m$ 表示样本数，$p$ 表示空间维数，免得和前面的数据格数混在一起。设输入在单位立方体均匀分布，观测是回归函数加独立零均值噪声，噪声方差有限。假定函数满足 Lipschitz 条件，意思是位置差得少，函数值的差有一个常数乘距离的上限。用边长 $h$ 的小箱内样本均值估计函数，考虑积分均方误差。

同一箱内函数变化为 $O(h)$，平方偏差为 $O(h^2)$。每箱平均有 $mh^p$ 个点，足够多时，均值的方差项为 $O(1/(mh^p))$。在有界区域、函数有界且给空箱指定有界预测时，空箱贡献还受 $(1-h^p)^m$ 控制。忽略常数并平衡前两项，得到

$$
h\asymp m^{-1/(p+2)},\qquad
\mathrm{MSE}=O\!\left(m^{-2/(p+2)}\right).
$$

二维时 $h\asymp m^{-1/4}$，箱数与每箱预期样本数都是 $\sqrt m$，与第 19 页根号相符。换到四维，上界给的是 $m^{-1/3}$，不是课堂启发式的 $m^{-1/4}$。这只是所列条件和估计器下的上界，不断言每个函数都恰好这么慢，也没有证明最优下界。平滑度、估计器和误差定义变了，速率就可能变。

</details>

## 4. 十亿个 token，是十亿个新 token 吗？

回到一小时。小模型能读十亿个 token。假设手里有八份各 1.25 亿个 token 的材料，其中前四份是筛得最严的一批。中模型读五亿个，优质材料够它读一遍。小模型呢？

<form class="rag-reel" id="finite-text" tabindex="-1" aria-labelledby="finite-text-title">
<div class="rag-toolbar">
<strong id="finite-text-title">小模型读满八格，有两种完全不同的办法</strong>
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
<figure class="diagram" id="finite-text-full" title="小模型读满八格，有两种完全不同的办法"><img src="assets/diagrams/finite-text.svg" width="480" height="440" alt="字母表示不同材料。蓝色是精选文本，绿色是放宽筛选后加入的文本，橙色表示重读；字母相同就是同一份。" /></figure>
<p><strong>八个位置都要付钱</strong>字母表示不同材料。蓝色是精选文本，绿色是放宽筛选后加入的文本，橙色表示重读；字母相同就是同一份。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="finite-text-1" title="1 / 4　先填前四格"><img src="assets/diagrams/finite-text-1.svg" width="480" height="440" alt="精选的 A 到 D 合起来五亿个 token，正好是中模型的定额。小模型还剩四个位置。" /></figure>
<p><strong>先填前四格</strong>精选的 A 到 D 合起来五亿个 token，正好是中模型的定额。小模型还剩四个位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="finite-text-2" title="2 / 4　坚持只要精选的"><img src="assets/diagrams/finite-text-2.svg" width="480" height="440" alt="把 A 到 D 再排一遍。实际读十亿个，独特文本只有五亿个，后四格没有变出新样本。" /></figure>
<p><strong>坚持只要精选的</strong>把 A 到 D 再排一遍。实际读十亿个，独特文本只有五亿个，后四格没有变出新样本。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="finite-text-3" title="3 / 4　改用更宽的筛子"><img src="assets/diagrams/finite-text-3.svg" width="480" height="440" alt="后四格换成 E 到 H。总读取量没变，覆盖翻倍，但新的四份质量与分布未必相同。" /></figure>
<p><strong>改用更宽的筛子</strong>后四格换成 E 到 H。总读取量没变，覆盖翻倍，但新的四份质量与分布未必相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="finite-text-4" title="4 / 4　把差别留在实验里"><img src="assets/diagrams/finite-text-4.svg" width="480" height="440" alt="对齐两条八格带看后半段：一边增加重复，一边改变来源。必须靠留出评估比较两者，不能从格数直接排出好坏。" /></figure>
<p><strong>把差别留在实验里</strong>对齐两条八格带看后半段：一边增加重复，一边改变来源。必须靠留出评估比较两者，不能从格数直接排出好坏。</p>
</div>
</div>
</form>

$D$ 数的是付过计算的钱，$U$ 数的是不重复的材料。实际语料里，不重复的文字也未必统计独立。新同分布样本、旧语料再读一遍、添加质量不同的资料、重新加权来源，是四种干预。原来的曲线只测了第一种，就不能一口气替另外三种报数。

课堂提到特定研究中常规配方读到约四轮还很有用；也演示了算力不受限时继续多读可能变差。前者相对的是同量新数据，后者固定了起始语料。都不是“任何文本都能放心重复四遍”。[课堂 25:20–28:28：重复、正则化、集成和过滤](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p24)

### 小试验选中的混合比例会一直领先吗？

在同一批新闻和百科里换比例。假定用同一个地板衡量，下面只画剩余误差。甲在起点是 4，乙是 8。**如果只做最小的实验，该选谁？若要放大六十四倍呢？**

<form class="rag-reel" id="mix-flip" tabindex="-1" aria-labelledby="mix-flip-title">
<div class="rag-toolbar">
<strong id="mix-flip-title">两条线都在改善，为什么名次反了？</strong>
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
<figure class="diagram" id="mix-flip-full" title="两条线都在改善，为什么名次反了？"><img src="assets/diagrams/mix-flip.svg" width="480" height="440" alt="每往右一格，训练规模乘四。纵轴按倍数排，数字越小越好。灰虚线是乙和甲同速时的假设。" /></figure>
<p><strong>小实验只看得见左端</strong>每往右一格，训练规模乘四。纵轴按倍数排，数字越小越好。灰虚线是乙和甲同速时的假设。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mix-flip-1" title="1 / 4　第一档，甲只剩乙的一半"><img src="assets/diagrams/mix-flip-1.svg" width="480" height="440" alt="起点甲 4，乙 8。只看这一列，直接选甲是合理的基线。" /></figure>
<p><strong>第一档，甲只剩乙的一半</strong>起点甲 4，乙 8。只看这一列，直接选甲是合理的基线。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mix-flip-2" title="2 / 4　若两边下降得一样快"><img src="assets/diagrams/mix-flip-2.svg" width="480" height="440" alt="每次都除以根号二，乙一直是甲的两倍。平行的两条线不需要靠复杂拟合来判次序。" /></figure>
<p><strong>若两边下降得一样快</strong>每次都除以根号二，乙一直是甲的两倍。平行的两条线不需要靠复杂拟合来判次序。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mix-flip-3" title="3 / 4　让乙每次减半"><img src="assets/diagrams/mix-flip-3.svg" width="480" height="440" alt="在十六倍处，甲从 4 降到 2，乙从 8 降到 2。两个配比追平，原来的优势用完了。" /></figure>
<p><strong>让乙每次减半</strong>在十六倍处，甲从 4 降到 2，乙从 8 降到 2。两个配比追平，原来的优势用完了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mix-flip-4" title="4 / 4　到六十四倍再看"><img src="assets/diagrams/mix-flip-4.svg" width="480" height="440" alt="甲约 1.41，乙是 1。若小试验只比较第一档，就会错过这次反转。" /></figure>
<p><strong>到六十四倍再看</strong>甲约 1.41，乙是 1。若小试验只比较第一档，就会错过这次反转。</p>
</div>
</div>
</form>

这个自拟反例中，甲是 $4x^{-1/4}$，乙由原先设想的 $8x^{-1/4}$ 改成了 $8x^{-1/2}$。**截距**反映起点高低，**斜率**决定差距怎样随规模改变。两个配方都比自己过去好，却能交换排名。同样的检查也适用于架构、优化器；前提是不要只给其中一个调了十次学习率，另一个只用默认值。

[课堂 22:28–25:20：新闻、百科和直接选小模型冠军](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p22) · [31:37–35:38：架构与优化器](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p30)

## 5. 明明一条训练也没重跑，横轴怎么缩了？

再做一次记账实验。两台模型的主体分别有 1,000 万、9,000 万参数，各有 1,000 万词表相关参数。只算主体，看起来扩大九倍；全算上，却只扩大五倍。**同样两个损失点，横向距离缩小，连线自然变陡。**

<form class="rag-reel" id="count-shift" tabindex="-1" aria-labelledby="count-shift-title">
<div class="rag-toolbar">
<strong id="count-shift-title">横轴上，减掉同一个数不等于移动同一段</strong>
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
<figure class="diagram" id="count-shift-full" title="横轴上，减掉同一个数不等于移动同一段"><img src="assets/diagrams/count-shift.svg" width="480" height="440" alt="每格一千万。蓝格是主体，橙格是词表。下方的数轴是对数刻度，两端分别是一格与十格。" /></figure>
<p><strong>先认两种参数</strong>每格一千万。蓝格是主体，橙格是词表。下方的数轴是对数刻度，两端分别是一格与十格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="count-shift-1" title="1 / 3　按唯一权重总数放点"><img src="assets/diagrams/count-shift-1.svg" width="480" height="440" alt="小模型两格，大模型十格。把它们放到对数轴上，距离代表五倍。" /></figure>
<p><strong>按唯一权重总数放点</strong>小模型两格，大模型十格。把它们放到对数轴上，距离代表五倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="count-shift-2" title="2 / 3　只数主体"><img src="assets/diagrams/count-shift-2.svg" width="480" height="440" alt="两边各拿走一格。小模型从 2 变 1，大模型从 10 变 9。左边那颗点退得更远。" /></figure>
<p><strong>只数主体</strong>两边各拿走一格。小模型从 2 变 1，大模型从 10 变 9。左边那颗点退得更远。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="count-shift-3" title="3 / 3　把两个距离叠在一起"><img src="assets/diagrams/count-shift-3.svg" width="480" height="440" alt="旧距离是五倍，新距离是九倍。相同的纵向变化被摊到更长的横向距离，斜率绝对值就变小。" /></figure>
<p><strong>把两个距离叠在一起</strong>旧距离是五倍，新距离是九倍。相同的纵向变化被摊到更长的横向距离，斜率绝对值就变小。</p>
</div>
</div>
</form>

参数数还不是运算量。输入嵌入常是查表，输出词表投影要给很多候选打分；即使共享同一张权重表，两次使用的计算也不相同。[课堂 37:34–39:01 的两种轴](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p35)和[67:53–70:29 的末层计算与预热](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p51)要放在一起读。

### 同样每次开两扇门，门后可以有多少种本领？

<form class="rag-reel" id="expert-doors" tabindex="-1" aria-labelledby="expert-doors-title">
<div class="rag-toolbar">
<strong id="expert-doors-title">同一时间只选两位专家</strong>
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
<figure class="diagram" id="expert-doors-full" title="同一时间只选两位专家"><img src="assets/diagrams/expert-doors.svg" width="480" height="440" alt="方框表示同样大小的专家，实线表示这次实际访问；下排每一列记录一种输入。这里暂时不计共享层。" /></figure>
<p><strong>按 token 追踪，不按整台模型猜</strong>方框表示同样大小的专家，实线表示这次实际访问；下排每一列记录一种输入。这里暂时不计共享层。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="expert-doors-1" title="1 / 4　只有两位专家"><img src="assets/diagrams/expert-doors-1.svg" width="480" height="440" alt="输入甲经过专家 1 和 2。两个都要存，两个都参与这次计算。" /></figure>
<p><strong>只有两位专家</strong>输入甲经过专家 1 和 2。两个都要存，两个都参与这次计算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="expert-doors-2" title="2 / 4　专家库扩大到四位"><img src="assets/diagrams/expert-doors-2.svg" width="480" height="440" alt="输入甲仍然走 1 和 2。多出来的 3 和 4 占存储，这次却没有执行它们。" /></figure>
<p><strong>专家库扩大到四位</strong>输入甲仍然走 1 和 2。多出来的 3 和 4 占存储，这次却没有执行它们。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="expert-doors-3" title="3 / 4　换成另一种输入"><img src="assets/diagrams/expert-doors-3.svg" width="480" height="440" alt="输入乙改走 3 和 4。每次仍只激活两个，两次合起来却动用了四种不同的权重。" /></figure>
<p><strong>换成另一种输入</strong>输入乙改走 3 和 4。每次仍只激活两个，两次合起来却动用了四种不同的权重。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="expert-doors-4" title="4 / 4　若都挤到同两位"><img src="assets/diagrams/expert-doors-4.svg" width="480" height="440" alt="把乙也改送 1 和 2，另两位闲置。激活数没变，工作量分布却失衡了。" /></figure>
<p><strong>若都挤到同两位</strong>把乙也改送 1 和 2，另两位闲置。激活数没变，工作量分布却失衡了。</p>
</div>
</div>
</form>

这就是混合专家模型里总参数与激活参数要分开报的原因。总量关系到可容纳的功能和存储，每次激活的量更接近部分计算；路由、负载、跨卡通信又会影响秒表。增加未被**当前** token 选中的专家可能帮助别的 token，不保证一定改善。参看[课堂 39:01–41:03 的三张图](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p36)。

## 6. 把每步样本数加四倍，真的能赶上那一个小时？

一亿参数的中模型晚了 1,400 秒。给它更多并行空间是个好想法。可如果每一步合并更多样本，究竟能少走多少步？先换一把公平的尺：**都要达到同一个目标损失**，不要一个只练了半程就停。

一批只有几个样本，估出的梯度方向很晃；多塞样本，方向稳定，原来要走好几步的进展可能一步就有了。继续加，总有一天本地的下坡方向已经估得很准。即使再准，它也不一定直接指向山谷最低处。[课堂 41:03–44:11：两束方向](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p37)

<form class="rag-reel" id="batch-knee" tabindex="-1" aria-labelledby="batch-knee-title">
<div class="rag-toolbar">
<strong id="batch-knee-title">同时盯住步数和样本数，哪一头在变贵？</strong>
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
<figure class="diagram" id="batch-knee-full" title="同时盯住步数和样本数，哪一头在变贵？"><img src="assets/diagrams/batch-knee.svg" width="480" height="440" alt="蓝柱是更新步数除以 100，绿柱是总样本数除以一万。灰线表示各自只能逼近的 1 倍，不能把两根柱的原数直接相加。" /></figure>
<p><strong>两条柱各有自己的单位</strong>蓝柱是更新步数除以 100，绿柱是总样本数除以一万。灰线表示各自只能逼近的 1 倍，不能把两根柱的原数直接相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-knee-1" title="1 / 4　每步 25 个"><img src="assets/diagrams/batch-knee-1.svg" width="480" height="440" alt="500 步读 12,500 个样本。样本很省，步数却是极限的五倍。" /></figure>
<p><strong>每步 25 个</strong>500 步读 12,500 个样本。样本很省，步数却是极限的五倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-knee-2" title="2 / 4　每步 100 个"><img src="assets/diagrams/batch-knee-2.svg" width="480" height="440" alt="200 步读 20,000 个样本。两项各是自己极限的两倍，正好是这条经验曲线的临界批次。" /></figure>
<p><strong>每步 100 个</strong>200 步读 20,000 个样本。两项各是自己极限的两倍，正好是这条经验曲线的临界批次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-knee-3" title="3 / 4　每步 400 个"><img src="assets/diagrams/batch-knee-3.svg" width="480" height="440" alt="125 步读 50,000 个样本。步数只比刚才少 75，花掉的样本却多了三万。" /></figure>
<p><strong>每步 400 个</strong>125 步读 50,000 个样本。步数只比刚才少 75，花掉的样本却多了三万。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-knee-4" title="4 / 4　同样再扩大四倍"><img src="assets/diagrams/batch-knee-4.svg" width="480" height="440" alt="从 25 到 100 少走 300 步，从 100 到 400 只省 75 步。要不要再加，得把每一步花几秒也乘进去。" /></figure>
<p><strong>同样再扩大四倍</strong>从 25 到 100 少走 300 步，从 100 到 400 只省 75 步。要不要再加，得把每一步花几秒也乘进去。</p>
</div>
</div>
</form>

**临界批次是折中点，不是最快点。** 这里设最低步数 100、最少样本 10,000，都是从曲线两端拟合的极限。它们不属于同一次训练。若批量 100 时每步 10 秒，批量 400 时每步 18 秒，后者虽只走 125 步，却要 2,250 秒，反而比前者的 2,000 秒慢。这组数用于单独说明批量效应，不能当成中模型已经测出的新吞吐。

<details>
<summary>由课件第 38 页推出三组数字，再问更低目标怎样影响批量</summary>

每步 $B$ 个样本，达到目标需要 $S$ 步，总样本数 $E=BS$。采用课堂经验关系

$$
\left(\frac S{S_{\min}}-1\right)
\left(\frac E{E_{\min}}-1\right)=1.
$$

这是特定条件下的经验拟合，不是优化算法的一般定理。代入 $E=BS$，去掉无意义的零步解，得到

$$
\begin{aligned}
S&=S_{\min}+E_{\min}/B,\\
E&=E_{\min}+B S_{\min},\\
B_{\mathrm{crit}}&=E_{\min}/S_{\min}.
\end{aligned}
$$

平衡两项的相对代价就得到最后一行。把 25、100、400 代入前两行即可复算。若每个样本成本近似固定，实际算力相对省样本极限的倍数也是 $1+B/B_{\mathrm{crit}}$。批量越大，不是每一份额外运算都能换来等比例的进展。

临界批次有时也用梯度噪声尺度来估，粗看梯度协方差的迹和平均梯度范数平方的比值，不把两者当恒等式。目标越低，能否辨认细微改进越要紧，临界批量可能变大。第 39 页画的是特定数据上的经验负幂趋势，不能从那张图给所有目标指定同一个批量。它跟分箱估计的偏差—方差分解是不同问题。

</details>

[课堂 44:11–48:25：固定目标后扫批次](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p38)

### 另一个会动的数：一步走多远

<form class="rag-reel" id="lr-drift" tabindex="-1" aria-labelledby="lr-drift-title">
<div class="rag-toolbar">
<strong id="lr-drift-title">最好的学习率总往左走，要追它还是把轴换掉？</strong>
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
<figure class="diagram" id="lr-drift-full" title="最好的学习率总往左走，要追它还是把轴换掉？"><img src="assets/diagrams/lr-drift.svg" width="480" height="440" alt="假设只加宽不加深，合适的内部步长随宽度翻倍而减半。上轴数实际倍率，下轴数可调的外部旋钮。" /></figure>
<p><strong>每个圆点是一种宽度的最佳位置</strong>假设只加宽不加深，合适的内部步长随宽度翻倍而减半。上轴数实际倍率，下轴数可调的外部旋钮。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lr-drift-1" title="1 / 4　宽度 128"><img src="assets/diagrams/lr-drift-1.svg" width="480" height="440" alt="用万分之一作单位，合适的内部步长是 4，旋钮也设在 4。" /></figure>
<p><strong>宽度 128</strong>用万分之一作单位，合适的内部步长是 4，旋钮也设在 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lr-drift-2" title="2 / 4　宽度 256"><img src="assets/diagrams/lr-drift-2.svg" width="480" height="440" alt="内部最佳点从 4 移到 2。原样搬用旧步长，已经是所需的两倍。" /></figure>
<p><strong>宽度 256</strong>内部最佳点从 4 移到 2。原样搬用旧步长，已经是所需的两倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lr-drift-3" title="3 / 4　宽度 512"><img src="assets/diagrams/lr-drift-3.svg" width="480" height="440" alt="内部最佳点再移到 1。如果移动规律可靠，可以直接预报下一档。" /></figure>
<p><strong>宽度 512</strong>内部最佳点再移到 1。如果移动规律可靠，可以直接预报下一档。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lr-drift-4" title="4 / 4　把变化移进模型内部"><img src="assets/diagrams/lr-drift-4.svg" width="480" height="440" alt="让三档内部倍率分别乘 1、二分之一、四分之一。外部都可设 4，里面实际仍分别走 4、2、1。" /></figure>
<p><strong>把变化移进模型内部</strong>让三档内部倍率分别乘 1、二分之一、四分之一。外部都可设 4，里面实际仍分别走 4、2、1。</p>
</div>
</div>
</form>

第一种办法是量出好学习率随宽度如何漂移，再去预测。第二种是改变参数化，争取让好用的外部设置比较稳定。图是自拟的缩放旋钮，**不是 μP 的实现公式**。真正的 μP 需要区分参数类型、初始化、优化器步长以及输出尺度。批量一变，学习率往往也要重看。否则你以为在比较模型容量，其实是在惩罚没调好的一方。[课堂 48:25–50:55](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p40) · [第 11 讲](#/c/stanford-cs336-2026/lec/lec11?v=notes)

## 7. 如果四格跑完了、损失也预测准了，为什么还会选错？

假设现在解决了截止时间问题。把三台模型交给实际用户之前，留十道独立问题。**损失 3.00 的中模型，会不会反而比损失 3.25 的小模型少答对两道？**

<form class="rag-reel" id="score-shift" tabindex="-1" aria-labelledby="score-shift-title">
<div class="rag-toolbar">
<strong id="score-shift-title">换掉评分规则，冠军换人了</strong>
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
<figure class="diagram" id="score-shift-full" title="换掉评分规则，冠军换人了"><img src="assets/diagrams/score-shift.svg" width="480" height="440" alt="上半部比较验证损失，越短越好；下半部每格是一道任务，填满表示答对。两类成绩没有相加。" /></figure>
<p><strong>同一对模型，看两套分数</strong>上半部比较验证损失，越短越好；下半部每格是一道任务，填满表示答对。两类成绩没有相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-shift-1" title="1 / 4　先按预训练损失挑"><img src="assets/diagrams/score-shift-1.svg" width="480" height="440" alt="小模型 3.25，中模型 3.00。两边的分词器、语料与评估单位相同，中模型在这里领先。" /></figure>
<p><strong>先按预训练损失挑</strong>小模型 3.25，中模型 3.00。两边的分词器、语料与评估单位相同，中模型在这里领先。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-shift-2" title="2 / 4　揭开前五道题"><img src="assets/diagrams/score-shift-2.svg" width="480" height="440" alt="小模型对四道，中模型也对四道。损失差没告诉我们哪题会错。" /></figure>
<p><strong>揭开前五道题</strong>小模型对四道，中模型也对四道。损失差没告诉我们哪题会错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-shift-3" title="3 / 4　再揭开后五道"><img src="assets/diagrams/score-shift-3.svg" width="480" height="440" alt="小模型再对四道，中模型只对两道。合计 8 比 6，这次的任务冠军换成了小模型。" /></figure>
<p><strong>再揭开后五道</strong>小模型再对四道，中模型只对两道。合计 8 比 6，这次的任务冠军换成了小模型。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-shift-4" title="4 / 4　让两题的结果改变"><img src="assets/diagrams/score-shift-4.svg" width="480" height="440" alt="若中模型在另两道也答对，总分就追平。十题太少，别把一次翻转说成稳定规律。" /></figure>
<p><strong>让两题的结果改变</strong>若中模型在另两道也答对，总分就追平。十题太少，别把一次翻转说成稳定规律。</p>
</div>
</div>
</form>

同一分词器、按 token 取自然对数交叉熵时，困惑度是 $\exp(L)$，所以在这两个上游指标间换算不改变次序。换分词器，每个 token 代表的文本长度可能不同，要先统一计量。换成下游答题，连目标都换了。一个系统给正确答案的概率从 0.1 提到 0.4，即使损失显著改善，它仍可能选错；另一个从 0.49 到 0.51 则可能刚好改变二选一的决定。

[课堂 50:55–52:36 的实际反例](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p41) · [53:43–56:40 的三轮问答](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=variance-qa) · [资料：57 个任务的均分如何掩盖回退](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=mmlu-split)

<details>
<summary>验证集很大，还需要重复训练吗？</summary>

大留出集主要减少的是在固定模型下，抽一批评估样本会有多大波动。换训练种子、顺序或超参数搜索预算，模型本身也会变。沿同一次训练存十个检查点，还共享了前面的所有更新，不能视作十次独立运行。

课堂谈到有些近似单遍的预训练图每个点只跑一次，训练损失与验证损失相近。这不是统计保证。重复语料、分布偏移、评估污染或持续据此调参都会破坏这个解释。实际选型时先把最可能改变决策的两组放到相同数据、配对的评测上；对接近的候选重复训练，另留目标规模附近的整档预算检验趋势。别把用来挑模型的数据再当最终独立测试。[实验设计专题](#/c/stanford-cs336-2026/lec/ext12?v=notes)

</details>

## 8. 给你十六格，原来的答案还对吗？

现在从四格放大到十六格。照第一节的规则，最优点应该从两格宽、两格高，走到四格宽、四格高。可这次你只剩下五亿个不重复的优质 token，正好够读两格高。先做一个极端的压力测试：**重读照收费，但从第三格起不再减少损失**。你要四格宽，还是八格宽？

<form class="rag-reel" id="forecast-fail" tabindex="-1" aria-labelledby="forecast-fail-title">
<div class="rag-toolbar">
<strong id="forecast-fail-title">同一条四格规律，在十六格处失手</strong>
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
<figure class="diagram" id="forecast-fail-full" title="同一条四格规律，在十六格处失手"><img src="assets/diagrams/forecast-fail.svg" width="480" height="440" alt="横轴是参数的格数，候选都花十六格算力。蓝色是原预测，橙色是限制生效后的另一种结果。" /></figure>
<p><strong>先在纸上选，最后再揭开限制</strong>横轴是参数的格数，候选都花十六格算力。蓝色是原预测，橙色是限制生效后的另一种结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="forecast-fail-1" title="1 / 4　用原来的规则"><img src="assets/diagrams/forecast-fail-1.svg" width="480" height="440" alt="两格宽、四格宽、八格宽，分别能读八格、四格、两格高。原预测是 2.625、2.5、2.625。" /></figure>
<p><strong>用原来的规则</strong>两格宽、四格宽、八格宽，分别能读八格、四格、两格高。原预测是 2.625、2.5、2.625。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="forecast-fail-2" title="2 / 4　标出只能读两格的新数据"><img src="assets/diagrams/forecast-fail-2.svg" width="480" height="440" alt="前两个模型都超过了不重复额度；八格宽的模型刚好没有重复。付过的钱退不回来。" /></figure>
<p><strong>标出只能读两格的新数据</strong>前两个模型都超过了不重复额度；八格宽的模型刚好没有重复。付过的钱退不回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="forecast-fail-3" title="3 / 4　只让新数据贡献收益"><img src="assets/diagrams/forecast-fail-3.svg" width="480" height="440" alt="可用数据高度都成了 2。重新计分后，两格宽的变成 3，四格宽变成 2.75，八格宽仍是 2.625。" /></figure>
<p><strong>只让新数据贡献收益</strong>可用数据高度都成了 2。重新计分后，两格宽的变成 3，四格宽变成 2.75，八格宽仍是 2.625。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="forecast-fail-4" title="4 / 4　更大预算换了冠军"><img src="assets/diagrams/forecast-fail-4.svg" width="480" height="440" alt="原来选中间，现在选最右。不是旧算术错了，而是那条数据曲线从没见过这种重复条件。" /></figure>
<p><strong>更大预算换了冠军</strong>原来选中间，现在选最右。不是旧算术错了，而是那条数据曲线从没见过这种重复条件。</p>
</div>
</div>
</form>

<details>
<summary>算完三项，能断言还该继续增大模型吗？</summary>

原模型 $L=2+1/n+1/d$，现在把最后一项改成 $1/\min(d,2)$，预算仍是 $nd=16$。当 $n\le8$，有效数据项恒为 $1/2$，增大 $n$ 只会降低模型项。过了 8，不再重复，损失变成 $2+1/n+n/16$，在 $n>8$ 严格上升。再试 $n=16,d=1$，会得到 3.0625。因此在**这条人为设置的饱和规则**下最优是 8，而不是无限大。真实的重读可能仍有正收益，也可能带来过拟合，要用重复条件下的实验替换这个极端假设。

如果只看最右点获胜而没有这条明确的公式，不能说找到了谷底。最好再测右侧一点，看曲线是否回升。见[资料：只采到下坡怎么办](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=vertex)。

</details>

一个可执行的外推检查是，先藏起最大的一档。只用较小档估计，预测藏起来的**整组候选**，看误差是否在短训练、大模型或特定配方一侧系统偏大。若两位候选的差距小于这种偏差，优先补做能区分它们的实验，而不是多报两位小数。局部直线不证明远处仍直，见[课堂 28:28–30:16 的刻度问答](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p27)与[资料的分段外推反例](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=frontier-bend)。

### 回到开头：现在签不签？

如果目标是四格计算下最低的验证损失，并允许把它练完，选中模型。如果一小时是死线，目前只确认小模型能交付，还要测中模型的短调度和大模型吞吐。如果目标是十道任务，先扩评估，再决定是否信那两题的差距。能做到的损失给理论最小损失的是一个可行上界；外推数字连已经做到都算不上。

还有一张账单是在训练结束后才开始走的。某个小模型若要多花 30 个成本单位练到同等质量、延迟也过关，但每次请求能省 0.003，服务超过一万次就回本。这里的“过训练”是相对只看训练成本的配比，不等于验证损失开始反弹。[资料：逐步增加请求量，看两条总成本线交叉](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=lifetime) · [课堂 74:21–76:02](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p54) · [第 10 讲推理](#/c/stanford-cs336-2026/lec/lec10?v=notes) · [服务专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)

## 9. 独立判断：哪一句能写进实验结论？

<details>
<summary>“算力翻倍，参数和 token 都翻倍。”错在哪个乘法？</summary>

在 $6ND$ 口径下，两个量各翻倍会用到四倍算力。即使最优指数各约一半，算力翻倍也只是两边各乘约 $\sqrt2$。把“约二十个 token 每参数”推广到所有规模还额外假设了比值和计数口径稳定。[资料：预算指数与误差指数](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=marginal)

</details>

<details>
<summary>“总损失线快平了，新文本没有价值。”还缺哪一步？</summary>

先试合理的地板范围，比较剩余误差和加入新文本的实际边际收益，再看同样成本能否换来别处更大的改善。别专挑那个让图最直的下限；用留出的更大档检验。

</details>

<details>
<summary>“样本翻四倍，均方误差一定只剩四分之一。”如果是同一本书读四遍呢？</summary>

只有独立同分布、方差固定、估的是同一个均值时才有这个计算，均方根误差则剩一半。复制同一批样本不会改变样本平均。训练神经网络再读一次还可以多做优化步，和复制样本求均值也不是一件事。

</details>

<details>
<summary>“两个优化器的 N 和 D 相同，所以比较公平。”为什么不够？</summary>

还缺调参机会、学习率与批量、预热与衰减时域、数值精度、评估协议、实际运算和计时口径。固定同一个学习率可能恰好只适合一方。若比较的是一小时内的结果，还得让双方都按一小时设计训练终点。

</details>

<details>
<summary>“临界批次最省步也最省样本。”试用 25、100、400 反驳。</summary>

25 只花 12,500 个样本，比临界点的 20,000 少；400 只走 125 步，比临界点的 200 步少。临界点平衡的是相对各自极限多花的部分。换一个目标损失，极限和临界点都要重新估。

</details>

<details>
<summary>“三种方法都支持少做参数，等于三次独立验证。”哪里数重了？</summary>

联合拟合复用了另外两类实验的终点；下包络在不同计算位置还可能由同一条训练轨迹获胜。三法接近是对建模假设的有用检查，不等于三批独立证据。[转到 Chinchilla 原版精读](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=joint-grid)。

</details>

## 按问题回到课堂

区间按英文字幕内容分组，首尾向下取整到秒；链接指向邻近课件或问答。预览时间只证明见过画面，不是转场时间。片头 00:00–00:06、片尾 77:53–77:57 没有字幕，77:50–77:53 为掌声标记。

| 讲述时间 | 回看问题 |
| --- | --- |
| 00:06–04:04 | [缩放、推理、再缩放：先看一万张卡](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p01) |
| 04:04–11:22 | [泛化界和学习曲线预测的对象有何不同？](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p06) |
| 11:22–15:45 | [三种资源轴和两头转平的损失](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p13) |
| 15:45–20:24 | [均值斜率、二维分箱与内在维数](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p17) |
| 20:24–21:35 | [模型比数据大，是在比较整数吗？](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=capacity-qa) |
| 21:35–25:20 | [选择混合比例：直接拿小模型第一名行不行？](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p21) |
| 25:20–28:28 | [重复、算力充足与放宽筛选](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p24) |
| 28:28–30:16 | [刻度看似等差，为什么说是对数轴？](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p27) |
| 30:16–35:38 | [LSTM、Transformer、SGD 与 Adam](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p28) |
| 35:38–41:03 | [深宽取舍、词表、专家容量](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p33) |
| 41:03–48:25 | [批量、步数与样本数的折中](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p37) |
| 48:25–50:55 | [追踪学习率最低点或把它对齐](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p40) |
| 50:55–53:43 | [困惑度领先而任务落后](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p41) |
| 53:43–56:40 | [方差、直接拟合任务与损失口径](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=variance-qa) |
| 56:40–62:21 | [联合缩放、Kaplan 与当堂改口](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p43) |
| 62:21–66:53 | [下包络、等计算剖面、联合拟合](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p46) |
| 66:53–72:17 | [参数计数、预热、批次与小尺度的弯曲](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p50) |
| 72:17–74:21 | [课堂怎样解释后来的重拟合？](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p53) |
| 74:21–76:02 | [训练最优与推理开支](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p54) |
| 76:02–77:50 | [扩散模型、MoE 与等计算实验](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p55) |

## 来源与延伸阅读

- Tatsunori Hashimoto，[斯坦福 CS336 Spring 2026 课表](https://cs336.stanford.edu/)，第 9 讲 *Scaling Laws*，4 月 27 日；[学校讲义](https://cs336.stanford.edu/lectures/lecture_09.pdf)与[固定版](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_09.pdf)。均值与分箱见第 17–20 页，数据干预见第 21–27 页，结构、批次和迁移见第 30–42 页，联合曲线和部署见第 43–55 页。讲述依据 Stanford Online 本讲英文字幕，疑词与空隙见[中文译稿](#/c/stanford-cs336-2026/lec/lec09?v=draft)。
- Jordan Hoffmann 等，2022，*Training Compute-Optimal Large Language Models*，arXiv:2203.15556v1。三种估计、末层运算与实验条件集中在[本讲课程资料](#/c/stanford-cs336-2026/lec/lec09?v=materials)，未把后来的重拟合写回 v1。配比、温度测量、损失地板、批次、分箱、十题和计时例均为自拟。四格模型不是对论文系数的缩放。
- [Spring 2026 A3 v26.0.5](https://github.com/stanford-cs336/assignment3-scaling/blob/03e9372992e913061b9e78b5cfcb62ad8a87de35/cs336_assignment3_scaling.pdf)，§2.1 与 §3：前一项是合成数据的固定 FLOPs 练习；后一项按时间约束比较验证损失。作业协议见[A3 指导](#/c/stanford-cs336-2026/lab/a3-scaling?v=guide)。
