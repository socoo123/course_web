---
source: Jordan Hoffmann 等 · Training Compute-Optimal Large Language Models · arXiv:2203.15556v1 · 2022-03-29
license: 独立中文精读、评论和图解。未确认公众全文翻译许可，不复刊原图。作者与权利说明见页底。
status: 主读 §§3.1–3.4、4.1、4.2.1–2、5、附录 B/F；另读前置章节和附录 A、C、D、E。不是整篇译本或实验复现。
---

# Chinchilla 精读：把钱花在参数上，还是花在训练长度上？

**十亿参数读二百亿个 token，二十亿参数读一百亿个 token。两张训练账单看起来一样。只准开一张，你选哪张？**

Hoffmann 等人的 Chinchilla 研究把这个问题问得很具体：先锁住训练运算量，比较各自训练结束时的语言建模损失。论文给出三种取证办法。先猜一次：如果手上只有“模型越大，训练损失越低”这句话，够不够选？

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

<form class="rag-reel" id="same-bill" tabindex="-1" aria-labelledby="same-bill-title">
<div class="rag-toolbar">
<strong id="same-bill-title">两张账单相同，为什么还挑不出赢家？</strong>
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
<figure class="diagram" id="same-bill-full" title="两张账单相同，为什么还挑不出赢家？"><img src="assets/papers/same-bill.svg" width="480" height="440" alt="蓝色底边数模型大小，绿色侧边数读取量。每块代表约 3 × 10¹⁹ 次运算。这里的 B 表示十亿，不是批量。" /></figure>
<p><strong>四块钱可以排成不同形状</strong>蓝色底边数模型大小，绿色侧边数读取量。每块代表约 3 × 10¹⁹ 次运算。这里的 B 表示十亿，不是批量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="same-bill-1" title="1 / 4　第一张，1B 配 20B"><img src="assets/papers/same-bill-1.svg" width="480" height="440" alt="参数一栏占两格，数据一栏也占两格。总共四格，约 1.2 × 10²⁰ FLOPs。" /></figure>
<p><strong>第一张，1B 配 20B</strong>参数一栏占两格，数据一栏也占两格。总共四格，约 1.2 × 10²⁰ FLOPs。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="same-bill-2" title="2 / 4　第二张，2B 配 10B"><img src="assets/papers/same-bill-2.svg" width="480" height="440" alt="参数加倍，只能读一半。把同样四块重排成一排，运算账没变，读过的文本少了。" /></figure>
<p><strong>第二张，2B 配 10B</strong>参数加倍，只能读一半。把同样四块重排成一排，运算账没变，读过的文本少了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="same-bill-3" title="3 / 4　如果偷偷固定 20B"><img src="assets/papers/same-bill-3.svg" width="480" height="440" alt="两行都保留，模型又扩大一倍，变成八块。即使这次大模型表现更好，也没有回答原题。" /></figure>
<p><strong>如果偷偷固定 20B</strong>两行都保留，模型又扩大一倍，变成八块。即使这次大模型表现更好，也没有回答原题。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="same-bill-4" title="4 / 4　再放进一个更小的候选"><img src="assets/papers/same-bill-4.svg" width="480" height="440" alt="0.5B 可读 40B，同样四块。三个配置都能付账，还要量训练终点的损失才有排名。" /></figure>
<p><strong>再放进一个更小的候选</strong>0.5B 可读 40B，同样四块。三个配置都能付账，还要量训练终点的损失才有排名。</p>
</div>
</div>
</form>

**还不够。** 固定数据时模型做大有什么用，与固定算力时模型做大有什么用，差别在于后者得交还一部分训练机会。这里的格子沿用[笔记的乘法](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=budget-cut)，但换了单位：横向一格 0.5B 参数，纵向一格 10B token。后面的小实验是编者造的算术题，不是从论文图上抄出的实验点。

<details>
<summary>读式 (1)：为什么不是在固定模型上一直练到损失不再下降？</summary>

用 $N$ 表示参数数目，$D$ 是训练过程中实际消费的 token 数，$F(N,D)$ 是按某种口径估出的训练 FLOPs，预算是 $C$。论文问的是

$$
(N_*,D_*)=\mathop{\arg\min}_{N,D:\,F(N,D)=C} L(N,D).
$$

在稠密模型的粗估里 $F\approx6ND$。上面的两张账单均为 $6\times 10^9\times 2\times10^{10}=1.2\times10^{20}$。预算绑定了两个选择；单独把某个模型练到再也学不动，可能早就超支。论文与 Kaplan 在不必把每个大模型练到极限这一点上并非针锋相对，分歧在如何把增量预算分给两边。

目标是结束时的预训练损失。第 2 页脚注 2 说明，作者在相对全语料不足一遍的假设下，把平滑训练损失当作测试损失的无偏估计。这是研究采用的评估前提，不宜外推到有重复、分布漂移或反复选模型的环境。训练时间、后续微调和服务费用不在式 (1) 的约束里。

</details>

## 1. 只读二十步的训练，能从百步训练上剪下来吗？

先别急着拟合。假设两趟训练模型、样本顺序和初始状态都一样，一趟原计划只练 20 步，一趟打算练 100 步。把两趟都停在第 20 步。**此时它们的学习率相等吗？**

<form class="rag-reel" id="schedule-cut" tabindex="-1" aria-labelledby="schedule-cut-title">
<div class="rag-toolbar">
<strong id="schedule-cut-title">同一条截止线，截到两种学习率</strong>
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
<figure class="diagram" id="schedule-cut-full" title="同一条截止线，截到两种学习率"><img src="assets/papers/schedule-cut.svg" width="480" height="440" alt="横轴是更新步数，纵轴是学习率占峰值的比例。只画从峰值开始的余弦衰减，不画预热。蓝线到 20 步结束，橙线计划走 100 步。" /></figure>
<p><strong>短训练已经收尾，长训练才走了五分之一</strong>横轴是更新步数，纵轴是学习率占峰值的比例。只画从峰值开始的余弦衰减，不画预热。蓝线到 20 步结束，橙线计划走 100 步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="schedule-cut-1" title="1 / 4　从同一处起跑"><img src="assets/papers/schedule-cut-1.svg" width="480" height="440" alt="起点都是峰值的 100%。短线要在 20 步内降到 10%，长线仍有 100 步可用。" /></figure>
<p><strong>从同一处起跑</strong>起点都是峰值的 100%。短线要在 20 步内降到 10%，长线仍有 100 步可用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="schedule-cut-2" title="2 / 4　走到第 10 步"><img src="assets/papers/schedule-cut-2.svg" width="480" height="440" alt="蓝线已经走完半程，学习率是峰值的 55%。橙线只走了十分之一，还有约 97.8%。" /></figure>
<p><strong>走到第 10 步</strong>蓝线已经走完半程，学习率是峰值的 55%。橙线只走了十分之一，还有约 97.8%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="schedule-cut-3" title="3 / 4　两趟都停在 20 步"><img src="assets/papers/schedule-cut-3.svg" width="480" height="440" alt="蓝线到了 10%，橙线仍约 91.4%。两者读过同量数据，但经历的更新并不相同。" /></figure>
<p><strong>两趟都停在 20 步</strong>蓝线到了 10%，橙线仍约 91.4%。两者读过同量数据，但经历的更新并不相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="schedule-cut-4" title="4 / 4　让长训练按计划走完"><img src="assets/papers/schedule-cut-4.svg" width="480" height="440" alt="直到第 100 步，橙线才到 10%。若拿刚才的橙点当短训练终点，少掉的正是那段收尾。" /></figure>
<p><strong>让长训练按计划走完</strong>直到第 100 步，橙线才到 10%。若拿刚才的橙点当短训练终点，少掉的正是那段收尾。</p>
</div>
</div>
</form>

短训练已经把步子放小，长训练还在大步走。**看过同样多的文本，不等于做过同样的优化。** 如果把长训练早期偏高的损失直接记到短训练名下，就会低估少量数据能训练出的效果。论文 §2 具体讨论了按 130B token 安排调度、却从很早的中途点读成绩的情形。

附录 B 的图 A1 做了两种目标训练长度，各试 1、1.1、1.25、1.5、2、5 倍周期。左列看学习率，中列看训练损失，右列看 C4 损失。作者报告周期比目标长出超过约 25% 时，结束表现有明显损失。常用设置是衰减到峰值的十分之一。脚注 9 说，降到零和降到十分之一差距很小，后者略好，只降到五分之一则较差。**这是这批实验的观察，不是所有优化器的禁区。**

<details>
<summary>手算蓝橙两条线，也分清衰减没走完和预热太长</summary>

为方便隔离变量，用以下自拟余弦衰减，$H$ 为从峰值起计划的步数，$0\le t\le H$：

$$
\eta(t)/\eta_{\max}=0.55+0.45\cos(\pi t/H).
$$

代 $H=20,100$。在 $t=10$ 分别为 0.55 和约 0.9780，在 $t=20$ 分别为 0.10 和约 0.9141。图只从调度算出步长，没有声称能从步长直接算出损失差。真实的损失方向看图 A1 的另两列。

上面讲的是衰减时域过长。另一种不公平是把长训练的预热步数原样搬给短训练：若都预热 10 步，20 步训练的一半在预热，100 步训练只有十分之一。后面这一类解释见[课堂 67:53–70:29](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p51)，不是把后续论文说成附录 B 做过的实验。

</details>

## 2. 方法一：一把竖尺拦住所有训练，谁在最下面？

看论文图 2 左边的一束轨迹。横向走，表示某个模型越练越久；**竖着切**，才是问“到这笔计算为止，哪次训练表现最好”。每选中一次，除了分数，还要抄下那个点的模型大小和已读 token 数。

下面先练习读图。小、中、大三个模型分别占 1、2、4 格宽。预算只有一格时，大模型连一整格高的文本都读不起。数据量允许取小数格。你预计预算从 1 增到 16 的过程中，获胜的颜色会不会变？

<form class="rag-reel" id="trace-min" tabindex="-1" aria-labelledby="trace-min-title">
<div class="rag-toolbar">
<strong id="trace-min-title">移动预算尺，沿着不同模型的最低点走</strong>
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
<figure class="diagram" id="trace-min-full" title="移动预算尺，沿着不同模型的最低点走"><img src="assets/papers/trace-min.svg" width="480" height="440" alt="三条线对应固定模型大小，点是自拟的损失读数。下面的深色折线只连接三个预算位置的获胜点；不是第四次训练。" /></figure>
<p><strong>下包络会换主人</strong>三条线对应固定模型大小，点是自拟的损失读数。下面的深色折线只连接三个预算位置的获胜点；不是第四次训练。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-min-1" title="1 / 4　只给一格计算"><img src="assets/papers/trace-min-1.svg" width="480" height="440" alt="竖尺放在 1，小、中、大分别是 4、4.5、6.25。小模型最省，每个参数有机会读到更多文本。" /></figure>
<p><strong>只给一格计算</strong>竖尺放在 1，小、中、大分别是 4、4.5、6.25。小模型最省，每个参数有机会读到更多文本。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-min-2" title="2 / 4　把尺移到四格"><img src="assets/papers/trace-min-2.svg" width="480" height="440" alt="同一位置比较，三项变成 3.25、3、3.25。中模型接棒，记下参数 1B，读取 20B。" /></figure>
<p><strong>把尺移到四格</strong>同一位置比较，三项变成 3.25、3、3.25。中模型接棒，记下参数 1B，读取 20B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-min-3" title="3 / 4　再移到十六格"><img src="assets/papers/trace-min-3.svg" width="480" height="440" alt="小、中、大约为 3.06、2.625、2.5。大模型这次获胜，参数 2B，读取 40B。" /></figure>
<p><strong>再移到十六格</strong>小、中、大约为 3.06、2.625、2.5。大模型这次获胜，参数 2B，读取 40B。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-min-4" title="4 / 4　只留下胜者，再读身份"><img src="assets/papers/trace-min-4.svg" width="480" height="440" alt="预算从 1 到 4 再到 16，获胜模型宽度是 1、2、4，读过的数据高度也是 1、2、4。另拿这两串数拟合增长速度。" /></figure>
<p><strong>只留下胜者，再读身份</strong>预算从 1 到 4 再到 16，获胜模型宽度是 1、2、4，读过的数据高度也是 1、2、4。另拿这两串数拟合增长速度。</p>
</div>
</div>
</form>

**原文 §3.1 与附录 D.1**　作者不是只给每个模型练一条最长曲线。约 70M 到 10B 量级的各个规模，每档有四个训练时域，最长与最短相差 16 倍。先用 10 步窗口做高斯平滑，再把每次运行插值成计算量到训练损失的曲线；在对数等距的 1,500 个计算量位置上选最低者。最后分别对预算和获胜的 $N,D$ 拟合幂律。

第 5 页脚注 4 很关键：被选中的点都落在**各自训练的最后 15%**。这是从多条曲线筛出来的经验结果，不是说论文一开始只许查最后 15%。调度越接近目标终点，中途点才越有机会公平参赛。图 2 对 Gopher 预算的投影约为 **67B、1.5T**，不是又练了一次精确的 67B 模型。

<details>
<summary>复算三条线；为什么不能把 1,500 次取点写成 1,500 次独立训练？</summary>

图中 $n=N/(0.5\text{B})$、$d=D/(10\text{B})$，一格计算 $C_0=3\times10^{19}$ FLOPs。用 $c=C/C_0=nd$。给每个模型的示例读数来自 $2+1/n+n/c$。为了练习取下沿，假设这些位置已按适合的时域取得可比读数；连线只是引导读图，不模拟优化器过程。

| 模型宽度 | 一格预算 | 四格预算 | 十六格预算 |
| --- | ---: | ---: | ---: |
| 1 | 4 | 3.25 | 3.0625 |
| 2 | 4.5 | 3 | 2.625 |
| 4 | 6.25 | 3.25 | 2.5 |

取每列最低的那一行，$d=c/n$。最右下角 $2+1/4+4/16=2.5$。图只求了三处离散最低点，不能把跨越换手点的直线当作整段真实包络。曲线没跑到的地方没有参赛资格；若漏掉中模型，四格处会误以为最低只有 3.25。

论文用到的最小、最大模型峰值学习率分别是 $2\times10^{-4}$、$1.25\times10^{-4}$。相邻插值点可能来自同一条轨迹，甚至共享同一批平滑窗口。反复读取它不会产生独立重复。把所有位置当独立样本，会低估这种相关性带来的不确定性。

</details>

[课堂 63:17–64:28：从下沿拿走哪两个数](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p47)

## 3. 方法二：横轴换成参数，为什么会出现弯底？

这次**每个点都是一次完整训练的终点**，不是同一次训练走过的三个时刻。选定四格算力，参数越多，能读的越少，每趟按自己的终点安排余弦周期。你会选 0.5B、1B 还是 2B？

<form class="rag-reel" id="slice-bowl" tabindex="-1" aria-labelledby="slice-bowl-title">
<div class="rag-toolbar">
<strong id="slice-bowl-title">在同一预算内，往右多买参数，交还数据</strong>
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
<figure class="diagram" id="slice-bowl-full" title="在同一预算内，往右多买参数，交还数据"><img src="assets/papers/slice-bowl.svg" width="480" height="440" alt="横轴是模型大小。蓝线的三个终点各花四格，绿线上的三个终点各花十六格。不同颜色不可直接在同一档里争第一。" /></figure>
<p><strong>看清两侧，才知道中间是低谷</strong>横轴是模型大小。蓝线的三个终点各花四格，绿线上的三个终点各花十六格。不同颜色不可直接在同一档里争第一。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slice-bowl-1" title="1 / 4　最小模型，0.5B"><img src="assets/papers/slice-bowl-1.svg" width="480" height="440" alt="四格全铺成长条，读 40B。模型容量有限，损失 3.25。" /></figure>
<p><strong>最小模型，0.5B</strong>四格全铺成长条，读 40B。模型容量有限，损失 3.25。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slice-bowl-2" title="2 / 4　中模型，1B"><img src="assets/papers/slice-bowl-2.svg" width="480" height="440" alt="仍花四格，可读 20B。损失降到 3。若在这里收工，只知道它赢了左边，还没看见谷底右坡。" /></figure>
<p><strong>中模型，1B</strong>仍花四格，可读 20B。损失降到 3。若在这里收工，只知道它赢了左边，还没看见谷底右坡。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slice-bowl-3" title="3 / 4　大模型，2B"><img src="assets/papers/slice-bowl-3.svg" width="480" height="440" alt="同一笔钱只够读 10B，损失回到 3.25。现在知道中间点左右各有一个更差的候选。" /></figure>
<p><strong>大模型，2B</strong>同一笔钱只够读 10B，损失回到 3.25。现在知道中间点左右各有一个更差的候选。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slice-bowl-4" title="4 / 4　另开十六格的试验"><img src="assets/papers/slice-bowl-4.svg" width="480" height="440" alt="用 1B、2B、4B 重做，损失是 2.625、2.5、2.625。新预算的最低点已从 1B 移到 2B。" /></figure>
<p><strong>另开十六格的试验</strong>用 1B、2B、4B 重做，损失是 2.625、2.5、2.625。新预算的最低点已从 1B 移到 2B。</p>
</div>
</div>
</form>

**原文 §3.2**　图 3 左图有九档计算量，从 $6\times10^{18}$ 到 $3\times10^{21}$ FLOPs，模型最大到 16B。每档让规模覆盖低谷两侧，用平滑后的最终损失对参数量画剖面，拟合抛物线找谷底，再用各档谷底位置拟合资源增长关系。Gopher 预算处约 **63B、1.4T**。第一种方法主要在问“轨迹走到这里时谁好”，第二种直接设计一批“正好在这里结束”的训练。

### 谷底在两个点之间，能不能把它当成某次训练？

故意把四格档最左边那次的损失改成 3.50，其余两次仍是 3.00 和 3.25。这是另一组模拟观测，用来区分两种估计器。**训练过的最好点，必须等于拟合曲线的最低点吗？**

<form class="rag-reel" id="vertex" tabindex="-1" aria-labelledby="vertex-title">
<div class="rag-toolbar">
<strong id="vertex-title">一个实心点，一个空心点</strong>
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
<figure class="diagram" id="vertex-full" title="一个实心点，一个空心点"><img src="assets/papers/vertex.svg" width="480" height="440" alt="横轴按模型每次翻倍等距排。实心点是三个模拟终点；空心圈是局部曲线估的最低点，不是多跑了一次。" /></figure>
<p><strong>两种答案都要写清来历</strong>横轴按模型每次翻倍等距排。实心点是三个模拟终点；空心圈是局部曲线估的最低点，不是多跑了一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vertex-1" title="1 / 4　只看到两个点"><img src="assets/papers/vertex-1.svg" width="480" height="440" alt="从 0.5B 到 1B，损失由 3.50 降到 3。最低值在右边界，右边究竟升不升还不知道。" /></figure>
<p><strong>只看到两个点</strong>从 0.5B 到 1B，损失由 3.50 降到 3。最低值在右边界，右边究竟升不升还不知道。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vertex-2" title="2 / 4　补上右侧的 2B"><img src="assets/papers/vertex-2.svg" width="480" height="440" alt="新增损失 3.25，开始上升。三个实测候选中，最低的仍是 1B，对应 3.00。" /></figure>
<p><strong>补上右侧的 2B</strong>新增损失 3.25，开始上升。三个实测候选中，最低的仍是 1B，对应 3.00。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vertex-3" title="3 / 4　拟合一条局部抛物线"><img src="assets/papers/vertex-3.svg" width="480" height="440" alt="横轴每格代表翻倍。因为右边只高 0.25，左边却高 0.50，曲线最低处略偏向右。" /></figure>
<p><strong>拟合一条局部抛物线</strong>横轴每格代表翻倍。因为右边只高 0.25，左边却高 0.50，曲线最低处略偏向右。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="vertex-4" title="4 / 4　读出估计，而不是伪造新实验"><img src="assets/papers/vertex-4.svg" width="480" height="440" alt="空心圈约在 1.12B、2.990。1B 是试过的冠军，1.12B 是建议下一次去试的位置。" /></figure>
<p><strong>读出估计，而不是伪造新实验</strong>空心圈约在 1.12B、2.990。1B 是试过的冠军，1.12B 是建议下一次去试的位置。</p>
</div>
</div>
</form>

<details>
<summary>复算空心圈，并检查三个常见失败条件</summary>

这里只为了方便手算，**编者自选**坐标 $x=\log_2(N/10^9)$，三个点就在 $-1,0,1$。用这三点解得

$$
q(x)=3+\tfrac38x^2-\tfrac18x.
$$

顶点横坐标为 $1/6$，所以 $N=2^{1/6}\times10^9\approx1.1225\text{B}$，$q=3-1/96\approx2.9896$，同预算下 $D\approx17.82\text{B}$。原文说明了逐档拟合抛物线；本例的坐标和三个分数不声称就是作者逐行使用的实现。

如果二次项不为正、顶点落在扫描区间外，或两个候选的差别还小于重复运行的波动，先补点或报告一段相近区域。不要把边界最低、拟合最低、真实全局最优写成同一件事。

</details>

**和 A3 的区别**　2026 年 A3 §2.1 要做手册给出的合成数据练习，建议每档直接取训练损失最低的已观察运行；论文做的是曲线谷底估计。§3 真实探索改为时间约束下的验证损失。作业建议了解 Kaplan、Hoffmann 等人的方法，并未指定通读整篇或某套论文节号。[课堂 64:28–65:47](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p48) · [A3 指导](#/c/stanford-cs336-2026/lab/a3-scaling?v=guide)

## 4. 方法三：如果把同一批点放回二维表？

前两种办法都会把一大堆实验压成少数胜者。方法三换个问题：**连输掉的点也用上，能不能估出一整张损失面？** 行给模型大小，列给数据量。先挡住中间一格，用其余点猜它是多少。

<form class="rag-reel" id="joint-grid" tabindex="-1" aria-labelledby="joint-grid-title">
<div class="rag-toolbar">
<strong id="joint-grid-title">先补中间一格，再沿同预算的斜线找最小值</strong>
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
<figure class="diagram" id="joint-grid-full" title="先补中间一格，再沿同预算的斜线找最小值"><img src="assets/papers/joint-grid.svg" width="480" height="440" alt="下移是模型加倍，右移是数据加倍，格中数字是损失。斜向相邻的一步把一个量加倍、另一个减半。" /></figure>
<p><strong>九格表里有三格花了同样的钱</strong>下移是模型加倍，右移是数据加倍，格中数字是损失。斜向相邻的一步把一个量加倍、另一个减半。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="joint-grid-1" title="1 / 4　先比较同一列"><img src="assets/papers/joint-grid-1.svg" width="480" height="440" alt="在第一列，模型从 1 格宽增到 2 格宽，损失从 4 降到 3.5；从 2 到 4 再少 0.25。" /></figure>
<p><strong>先比较同一列</strong>在第一列，模型从 1 格宽增到 2 格宽，损失从 4 降到 3.5；从 2 到 4 再少 0.25。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="joint-grid-2" title="2 / 4　换到同一行"><img src="assets/papers/joint-grid-2.svg" width="480" height="440" alt="第一行把数据从 1 格加到 2 格，也少 0.5；再翻倍少 0.25。假如两个影响相加，中心该比左上角低多少？" /></figure>
<p><strong>换到同一行</strong>第一行把数据从 1 格加到 2 格，也少 0.5；再翻倍少 0.25。假如两个影响相加，中心该比左上角低多少？</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="joint-grid-3" title="3 / 4　揭开中间一格"><img src="assets/papers/joint-grid-3.svg" width="480" height="440" alt="从 4 扣掉两次 0.5，得到 3。按同样规律补齐整面后，仍要让没参与估计的测量检查这个数。" /></figure>
<p><strong>揭开中间一格</strong>从 4 扣掉两次 0.5，得到 3。按同样规律补齐整面后，仍要让没参与估计的测量检查这个数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="joint-grid-4" title="4 / 4　沿四格预算走"><img src="assets/papers/joint-grid-4.svg" width="480" height="440" alt="右上、正中、左下的乘积都是 4，读数为 3.25、3、3.25。最低点是中央；右下角 2.5 更低，却要花十六格。" /></figure>
<p><strong>沿四格预算走</strong>右上、正中、左下的乘积都是 4，读数为 3.25、3、3.25。最低点是中央；右下角 2.5 更低，却要花十六格。</p>
</div>
</div>
</form>

在小表里，只看相邻几格就猜到了中心。这是因为我们**先假定两种影响能分开相加**。如果扩大模型只有在数据足够多时才有收益，那么同一列测到的改善挪到别列就变了。拿没用来拟合的一整行或一整档预算来检验，比只看表内拟合误差更能发现这种问题。

**原文 §3.3 式 (2)**　作者使用方法一和二实验的全部**终点**，不是 1,500 个下包络插值点。模型把损失写成三项：

$$
\widehat L(N,D)=E+\frac{A}{N^\alpha}+\frac{B}{D^\beta}.
$$

$E$ 是理想预测仍躲不开的部分。$A/N^\alpha$ 是只能用有限大小模型多付的部分。$B/D^\beta$ 则把有限样本和有限次优化造成的不足一起近似了。这里 $B$ 是一项系数，不是批次，也不是表示十亿的单位。两种指数是误差改善的快慢，**还不是**论文表 2 里的预算分配指数。

<form class="rag-reel" id="risk-bars" tabindex="-1" aria-labelledby="risk-bars-title">
<div class="rag-toolbar">
<strong id="risk-bars-title">把四格实验的损失，拆成三笔不同的代价</strong>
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
<figure class="diagram" id="risk-bars-full" title="把四格实验的损失，拆成三笔不同的代价"><img src="assets/papers/risk-bars.svg" width="480" height="440" alt="灰色是理想地板，蓝色是模型限制，绿色是有限数据与优化。用整数格子里的倒数作示例，不用论文的拟合系数。" /></figure>
<p><strong>总量相等，原因可以完全相反</strong>灰色是理想地板，蓝色是模型限制，绿色是有限数据与优化。用整数格子里的倒数作示例，不用论文的拟合系数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="risk-bars-1" title="1 / 4　先画无法消掉的 2"><img src="assets/papers/risk-bars-1.svg" width="480" height="440" alt="最理想的预测也面对不确定性。这一截不是把小模型练久一点就能拿掉的。" /></figure>
<p><strong>先画无法消掉的 2</strong>最理想的预测也面对不确定性。这一截不是把小模型练久一点就能拿掉的。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="risk-bars-2" title="2 / 4　小模型读得远"><img src="assets/papers/risk-bars-2.svg" width="480" height="440" alt="一格宽、四格高。模型项 1，有限训练项 0.25。两项加到底座上，得到 3.25。" /></figure>
<p><strong>小模型读得远</strong>一格宽、四格高。模型项 1，有限训练项 0.25。两项加到底座上，得到 3.25。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="risk-bars-3" title="3 / 4　大模型读得短"><img src="assets/papers/risk-bars-3.svg" width="480" height="440" alt="四格宽、一格高。模型项缩到 0.25，有限训练项涨到 1，合计仍是 3.25。" /></figure>
<p><strong>大模型读得短</strong>四格宽、一格高。模型项缩到 0.25，有限训练项涨到 1，合计仍是 3.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="risk-bars-4" title="4 / 4　两边各退一步"><img src="assets/papers/risk-bars-4.svg" width="480" height="440" alt="改为两格宽、两格高，蓝绿各占 0.5，合计 3。相等只因为示例两边对称。" /></figure>
<p><strong>两边各退一步</strong>改为两格宽、两格高，蓝绿各占 0.5，合计 3。相等只因为示例两边对称。</p>
</div>
</div>
</form>

<details>
<summary>附录 D.2：哪些是精确的加减，哪些只是对幂次的猜测？</summary>

令 $R(f)$ 为同一数据分布上预测下一 token 的期望负对数似然。$f^*$ 表示不受模型类限制的最佳预测，$f_N$ 是在给定参数规模的模型类内使总体风险最低的预测，$\bar f_{N,D}$ 是在有限数据上实际做完一遍更新的结果。加上再减去两项，得到

$$
\begin{aligned}
R(\bar f_{N,D})={}&R(f^*)\\
&+[R(f_N)-R(f^*)]\\
&+[R(\bar f_{N,D})-R(f_N)].
\end{aligned}
$$

第一项是 Bayes 风险，论文把它联系到给定上下文下的文本熵；一个有限区间拟出的截距并不是对自然语言真实熵的独立测量。第二项是函数类的逼近差距。第三项不同于把经验风险真正最小化后的差距：实际训练只走有限步，既受样本也受优化影响。**这个恒等式并没有证明第三项只依赖数据量，更没有推出两个互不影响的固定幂次。**

附录援引两层网络逼近、随机一阶优化的平方根量级直觉作为动机。v1 式 (6)、(8) 附近把风险印作正的期望对数概率却又做最小化，与文字所说交叉熵不符；这里按负对数似然读。式 (10) 报 $E=1.69$、$A=406.4$、$B=410.7$、$\alpha=0.34$、$\beta=0.28$。直接代时用参数和 token 的**个数**，把十亿作 1 却不换系数，会改变模型。

</details>

### 拟合差了一点，为什么不能一律把差平方？

一趟损失 2 的训练预测高 0.02，另一趟损失 4 的也预测高 0.02。绝对差一样，前者相对偏了 1%，后者偏了 0.5%。论文先比较预测和观测的**对数损失**，再给很偏的点换一种罚法。误差很小时像平方；误差很大时，不再按平方加重。

<form class="rag-reel" id="huber-turn" tabindex="-1" aria-labelledby="huber-turn-title">
<div class="rag-toolbar">
<strong id="huber-turn-title">偏到阈值外，哪一条惩罚曲线改走直线？</strong>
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
<figure class="diagram" id="huber-turn-full" title="偏到阈值外，哪一条惩罚曲线改走直线？"><img src="assets/papers/huber-turn.svg" width="480" height="440" alt="横轴是对数残差绝对值除以阈值。纵轴是惩罚除以阈值的平方。蓝色是半平方，橙色是 Huber，阈值内两线重合。" /></figure>
<p><strong>把偏差换算为阈值的倍数</strong>横轴是对数残差绝对值除以阈值。纵轴是惩罚除以阈值的平方。蓝色是半平方，橙色是 Huber，阈值内两线重合。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="huber-turn-1" title="1 / 4　偏半个阈值"><img src="assets/papers/huber-turn-1.svg" width="480" height="440" alt="两种罚法都是 0.125。偏差小，曲线还在共同的弯底上。" /></figure>
<p><strong>偏半个阈值</strong>两种罚法都是 0.125。偏差小，曲线还在共同的弯底上。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="huber-turn-2" title="2 / 4　刚好一个阈值"><img src="assets/papers/huber-turn-2.svg" width="480" height="440" alt="两种惩罚都是 0.5，切线也一样。再往右，橙线不再越来越陡。" /></figure>
<p><strong>刚好一个阈值</strong>两种惩罚都是 0.5，切线也一样。再往右，橙线不再越来越陡。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="huber-turn-3" title="3 / 4　偏四个阈值"><img src="assets/papers/huber-turn-3.svg" width="480" height="440" alt="蓝线走到 8，橙线只到 3.5。偏得远的点仍有作用，影响不再随距离无止境增加。" /></figure>
<p><strong>偏四个阈值</strong>蓝线走到 8，橙线只到 3.5。偏得远的点仍有作用，影响不再随距离无止境增加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="huber-turn-4" title="4 / 4　再往外走一个阈值"><img src="assets/papers/huber-turn-4.svg" width="480" height="440" alt="从 4 到 5，橙线只多 1，蓝线却从 8 涨到 12.5。阈值改变，哪些实验进入直线段也会变。" /></figure>
<p><strong>再往外走一个阈值</strong>从 4 到 5，橙线只多 1，蓝线却从 8 涨到 12.5。阈值改变，哪些实验进入直线段也会变。</p>
</div>
</div>
</form>

<details>
<summary>式 (3)、(11)：残差、阈值、初始网格和稳定计算</summary>

对第 $i$ 次运行，$r_i=\log\widehat L(N_i,D_i)-\log L_i$。最小化各次 $H_\delta(r_i)$ 之和，其中

$$
H_\delta(r)=\begin{cases}
r^2/2,& |r|\le\delta,\\
\delta(|r|-\delta/2),& |r|>\delta.
\end{cases}
$$

取 $\delta=10^{-3}$。令 $u=|r|/\delta$，除以 $\delta^2$ 后，两段分别为 $u^2/2$ 与 $u-1/2$。超过阈值，导数绝对值封顶，损失值本身不会封顶。原文采用 L-BFGS、多初值择优，不能保证全局最优。

设 $a_0=\log A,b_0=\log B,e_0=\log E$。把 $a_0-\alpha\log N$、$b_0-\beta\log D$、$e_0$ 做 log-sum-exp，得到预测损失的对数，而不是把三项的对数直接相加。两个指数的初始值各从 0 到 2，间隔 0.5；$e_0$ 从 −1 到 1，间隔 0.5；$a_0,b_0$ 各从 0 到 25，间隔 5。完整笛卡尔积是 $5\times5\times5\times6\times6=4{,}500$ 种**初值**，不代表又训练了 4,500 个语言模型。

附录 D.2 报告较大阈值会过分贴合低计算区间，使更大留出实验的预测变差；在该研究中继续减小阈值影响不大。§3.4 说低预算点残差往往较大，因此这一目标实际更偏重高预算区间。它不是显式地按 FLOPs 加权，若残差结构改变，偏重方向也能变。

</details>

[课堂 65:47–66:53 的联合拟合](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p49)把目标作了简写；2026 课堂还谈了[后来的重拟合](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p53)。下面仍按 2022 年固定 v1 读，不替换其中的系数。

## 5. 最低点是两段误差一样长的地方吗？

看前面的蓝绿条，最容易猜错的是这一条：两边各占一半时最好。刚才碰巧是这样。现在换一个模型，参数翻四倍，蓝条缩为四分之一；数据翻四倍，绿条却只缩为一半。**若两条一样长，下一点算力投在哪边回报更大？**

<form class="rag-reel" id="marginal" tabindex="-1" aria-labelledby="marginal-title">
<div class="rag-toolbar">
<strong id="marginal-title">平衡变化速度，不是平分两条误差</strong>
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
<figure class="diagram" id="marginal-full" title="平衡变化速度，不是平分两条误差"><img src="assets/papers/marginal.svg" width="480" height="440" alt="同一笔预算，模型扩大多少倍，数据就要缩到它的倒数。蓝条随参数成反比，绿条随数据的平方根成反比。" /></figure>
<p><strong>把地板先移开</strong>同一笔预算，模型扩大多少倍，数据就要缩到它的倒数。蓝条随参数成反比，绿条随数据的平方根成反比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="marginal-1" title="1 / 4　多花在数据上"><img src="assets/papers/marginal-1.svg" width="480" height="440" alt="参数乘四分之一，数据乘四。蓝条 4，绿条 1，合计 5；为了继续压绿条，蓝条付得太多。" /></figure>
<p><strong>多花在数据上</strong>参数乘四分之一，数据乘四。蓝条 4，绿条 1，合计 5；为了继续压绿条，蓝条付得太多。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="marginal-2" title="2 / 4　移回基准点"><img src="assets/papers/marginal-2.svg" width="480" height="440" alt="参数和数据的倍率都回到 1。蓝条 1，绿条 2，总共 3。两段并不一样长。" /></figure>
<p><strong>移回基准点</strong>参数和数据的倍率都回到 1。蓝条 1，绿条 2，总共 3。两段并不一样长。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="marginal-3" title="3 / 4　再往模型那边挪"><img src="assets/papers/marginal-3.svg" width="480" height="440" alt="参数乘四，数据只剩四分之一。蓝条缩到 0.25，绿条增到 4，合计 4.25。" /></figure>
<p><strong>再往模型那边挪</strong>参数乘四，数据只剩四分之一。蓝条缩到 0.25，绿条增到 4，合计 4.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="marginal-4" title="4 / 4　回到低点看边际"><img src="assets/papers/marginal-4.svg" width="480" height="440" alt="基准点上，蓝条乘指数 1 得 1；绿条乘指数 0.5 也得 1。小幅挪动时两边得失才刚好抵消。" /></figure>
<p><strong>回到低点看边际</strong>基准点上，蓝条乘指数 1 得 1；绿条乘指数 0.5 也得 1。小幅挪动时两边得失才刚好抵消。</p>
</div>
</div>
</form>

这张图把两个误差项写成 $1/z$ 和 $2\sqrt z$，$z$ 是相对基准的参数倍率，数据倍率是 $1/z$。在基准点多买一点参数，节省的蓝色和额外付出的绿色一样多；离开基准，回报就不再相等。论文式 (4) 给的正是这种边际平衡。

<details>
<summary>从损失式推到预算指数：为什么参数的指数上面写着数据的 β？</summary>

以下推导假定 $A,B,\alpha,\beta$ 为正，$N,D$ 可连续调整，$C\approx6ND$，暂不加独特数据、内存或最长训练时间限制。把 $D$ 换成 $C/(6N)$，令 $M=AN^{-\alpha}$、$P=BD^{-\beta}$。沿固定预算对 $\log N$ 求导：

$$
\begin{aligned}
\widehat L&=E+AN^{-\alpha}+B(6N/C)^\beta,\\
\frac{d\widehat L}{d\log N}&=-\alpha M+\beta P,\\
\frac{d^2\widehat L}{d(\log N)^2}&=\alpha^2 M+\beta^2P>0.
\end{aligned}
$$

故在这个模型里，唯一内点最低处满足 $\alpha M=\beta P$。只有指数相同，才要求 $M=P$。把含 $N$ 的项放到同一侧，得到 $N^{\alpha+\beta}=\frac{\alpha A}{\beta B}(C/6)^\beta$。于是

$$
\begin{aligned}
G&=\left(\frac{\alpha A}{\beta B}\right)^{1/(\alpha+\beta)},\\
a&=\frac{\beta}{\alpha+\beta},\qquad b=\frac{\alpha}{\alpha+\beta},\\
N_*&=G(C/6)^a,\qquad D_*=G^{-1}(C/6)^b.
\end{aligned}
$$

参数对预算的指数里出现 $\beta$，是因为消去数据后，预算通过数据项进了式子。$a+b=1$ 来自这个乘积约束，不应给任意独立回归硬加这一条。$E$ 求导时没了，但拟合时它决定了还有多少误差可分，换地板能连带改变指数。见[笔记：同三个点换三种地板](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=floor-slope)。

用式 (10) 显示的两位小数直接算，$0.28/(0.34+0.28)\approx0.452$，另一项约 0.548。表 2 的报告值却是 0.46、0.54。不要拿已经截短的系数冒充高精度参数，也不要声称仅凭这几位就重现了表 2。

</details>

### 三种方法接近，为什么不能都简写成二十？

| v1 表 2 的方法 | 参数指数 $a$ | token 指数 $b$ | Gopher 预算附近的参数投影 | 最容易丢的条件 |
| --- | ---: | ---: | ---: | --- |
| 训练轨迹下包络 | 0.50 | 0.50 | 67B | 时域、插值和参赛的模型 |
| 等计算剖面 | 0.49 | 0.51 | 63B | 谷底两侧的覆盖和插值方式 |
| 统一损失面 | 0.46 | 0.54 | 40B | 面的形状、残差与地板 |

前两种给相似的增长速度，第三种偏向更小的模型。按第一个估计，预算变成四倍，参数和读取量各变两倍。**各变两倍，不是各用掉一半 FLOPs。** 约 20 来自已知训练点和关系的系数，并非从 0.50 一个数字推出的。

<form class="rag-reel" id="budget-power" tabindex="-1" aria-labelledby="budget-power-title">
<div class="rag-toolbar">
<strong id="budget-power-title">只差 0.08，预算放大后会差多少？</strong>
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
<figure class="diagram" id="budget-power-full" title="只差 0.08，预算放大后会差多少？"><img src="assets/papers/budget-power.svg" width="480" height="440" alt="为隔离指数差，假设三种方法起点全是每参数 20 个 token，只比较增长速度，不用原论文各自的截距。" /></figure>
<p><strong>让三条线从同一处出发</strong>为隔离指数差，假设三种方法起点全是每参数 20 个 token，只比较增长速度，不用原论文各自的截距。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="budget-power-1" title="1 / 4　先看原预算"><img src="assets/papers/budget-power-1.svg" width="480" height="440" alt="三个点都从 20 开始。比值怎么变要看数据指数减参数指数，依次为 0、0.02、0.08。" /></figure>
<p><strong>先看原预算</strong>三个点都从 20 开始。比值怎么变要看数据指数减参数指数，依次为 0、0.02、0.08。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="budget-power-2" title="2 / 4　预算乘十"><img src="assets/papers/budget-power-2.svg" width="480" height="440" alt="三条线分别到 20、约 20.94、约 24.05。第二种也不是严格水平。" /></figure>
<p><strong>预算乘十</strong>三条线分别到 20、约 20.94、约 24.05。第二种也不是严格水平。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="budget-power-3" title="3 / 4　预算乘一百"><img src="assets/papers/budget-power-3.svg" width="480" height="440" alt="第一种仍是 20，第二种约 21.93，第三种约 28.91。相近的指数不再给出相同的配方。" /></figure>
<p><strong>预算乘一百</strong>第一种仍是 20，第二种约 21.93，第三种约 28.91。相近的指数不再给出相同的配方。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="budget-power-4" title="4 / 4　预算乘一万"><img src="assets/papers/budget-power-4.svg" width="480" height="440" alt="三条线到 20、约 24.05、约 41.79。把三法都改写成固定二十，会抹掉这种差别。" /></figure>
<p><strong>预算乘一万</strong>三条线到 20、约 24.05、约 41.79。把三法都改写成固定二十，会抹掉这种差别。</p>
</div>
</div>
</form>

<details>
<summary>查表 2 的括号，为什么不叫 95% 置信区间？</summary>

由 $D_*/N_*\propto C^{b-a}$，若把基准预算放大 $r$ 倍，比值乘 $r^{b-a}$。图上第三种最后一点是 $20\times10000^{0.08}\approx41.79$。旧 Kaplan 的报告指数是 0.73、0.27，同样记法给比值指数 −0.46，连方向都不同。[课堂 60:31–60:46 的符号改口](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p45)

表 2 说对 80% 数据做 100 次重采样，列出第 10 与 90 百分位，不是 95% 置信区间，更不涵盖未来分布变化。第三种括号给出的分别是 0.454–0.455 和 0.542–0.543，不能把它们和正文 0.46、0.54 无说明地拼成工整误差条。三法也不是三次独立验证：第三法复用了前两类实验，三者都受共同数据和训练配方影响。

</details>

## 6. 附录 F：同样是八个 token，分两段为什么算得少？

假设模型只有两层、两个头。每个头宽 2，合起来宽 4，前馈层宽 8，词表里 8 个候选。先取 4 个 token 为一段。**输入和输出都连到词表，是不是只收一次钱？**

<form class="rag-reel" id="ledger-flops" tabindex="-1" aria-labelledby="ledger-flops-title">
<div class="rag-toolbar">
<strong id="ledger-flops-title">沿着一段四个位置，把每一笔加到前向总数</strong>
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
<figure class="diagram" id="ledger-flops-full" title="沿着一段四个位置，把每一笔加到前向总数"><img src="assets/papers/ledger-flops.svg" width="480" height="440" alt="按附录 F 的账本，一段前向共 3,264 次浮点运算。上排从输入走到输出，下排拆开一层。这里一次乘加记两次运算。" /></figure>
<p><strong>两端各一次，中间整层算两次</strong>按附录 F 的账本，一段前向共 3,264 次浮点运算。上排从输入走到输出，下排拆开一层。这里一次乘加记两次运算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ledger-flops-1" title="1 / 4　输入先记 256"><img src="assets/papers/ledger-flops-1.svg" width="480" height="440" alt="四个位置、八个候选、四维宽度。按论文口径是 2 乘 4 乘 8 乘 4。真实查表实现不一定真做这些乘法。" /></figure>
<p><strong>输入先记 256</strong>四个位置、八个候选、四维宽度。按论文口径是 2 乘 4 乘 8 乘 4。真实查表实现不一定真做这些乘法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ledger-flops-2" title="2 / 4　第一层先记注意力"><img src="assets/papers/ledger-flops-2.svg" width="480" height="440" alt="投影 384，打分 128，归一化 96，按权重取值 128，合头输出 128。合起来 864，连同输入已有 1,120。" /></figure>
<p><strong>第一层先记注意力</strong>投影 384，打分 128，归一化 96，按权重取值 128，合头输出 128。合起来 864，连同输入已有 1,120。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ledger-flops-3" title="3 / 4　加上第一层前馈"><img src="assets/papers/ledger-flops-3.svg" width="480" height="440" alt="两次宽度变换各 256，共 512。一个完整层是 1,376，连输入累计 1,632。" /></figure>
<p><strong>加上第一层前馈</strong>两次宽度变换各 256，共 512。一个完整层是 1,376，连输入累计 1,632。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ledger-flops-4" title="4 / 4　再走一层，别漏词表输出"><img src="assets/papers/ledger-flops-4.svg" width="480" height="440" alt="第二层再加 1,376，最后给词表打分再算 256。一段前向合计 3,264，输入和输出不能合并为一次运算。" /></figure>
<p><strong>再走一层，别漏词表输出</strong>第二层再加 1,376，最后给词表打分再算 256。一段前向合计 3,264，输入和输出不能合并为一次运算。</p>
</div>
</div>
</form>

**论文约定**　嵌入计入总参数，也计入 FLOPs；前向和反向合起来按前向的三倍估。这里的“算两次词表”讲的是**执行操作**，不是声称共享权重应按两份独立参数统计。输入可以直接查表，而输出往往要给整个词表打分。这也解释为什么“去掉输入嵌入”不能自动推出“末层计算也不要”。

<details>
<summary>附录 F 原账逐项核对：每个平方和乘数从哪里来？</summary>

设序列长 $s$、词表大小 $V$、隐藏宽度 $h$、单头宽度 $k$、头数 $H$、前馈宽度 $f$、层数 $\ell$。图例取 $s=4,V=8,h=4,k=2,H=2,f=8,\ell=2$。

| 每段前向项 | 论文口径的运算数 | 本例 |
| --- | --- | ---: |
| 输入嵌入 | $2sVh$ | 256 |
| 每层 Q、K、V 投影 | $6sh(kH)$ | 384 |
| 查询与键打分 | $2s^2(kH)$ | 128 |
| softmax | $3Hs^2$ | 96 |
| 权重乘值 | $2s^2(kH)$ | 128 |
| 合头后输出投影 | $2s(kH)h$ | 128 |
| 前馈层来回两次变换 | $4shf$ | 512 |
| 最后词表得分 | $2shV$ | 256 |

令 $F_{\mathrm{attn}}$ 为第 2 至 6 行之和。先把单层算完，再乘层数，最后数总段数：

$$
\begin{aligned}
F_{\mathrm{fwd}}&=2sVh+\ell(F_{\mathrm{attn}}+4shf)+2shV,\\
C&\approx3(D/s)F_{\mathrm{fwd}}.
\end{aligned}
$$

序列内所有查询与键配对才出现 $s^2$。v1 把注意力权重乘值的项写作 “Softmax @ query reductions”，这里按实际的 $PV$ 运算说明，保留原文的运算数。公式按完整方阵记，不能由它推断某个因果内核是否跳过遮住的半边。重算、优化器、内存流量和设备间通信也要另记。

</details>

### 保持总量八个不变，把每段长度翻一倍

<form class="rag-reel" id="long-seq" tabindex="-1" aria-labelledby="long-seq-title">
<div class="rag-toolbar">
<strong id="long-seq-title">两个小方阵，拼不出一个大方阵</strong>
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
<figure class="diagram" id="long-seq-full" title="两个小方阵，拼不出一个大方阵"><img src="assets/papers/long-seq.svg" width="480" height="440" alt="方格数是一头一层内的查询与键配对数，按完整方阵估算。深色保留原配对，橙色是合并后新出现的跨段配对。" /></figure>
<p><strong>两种分段各有八个 token</strong>方格数是一头一层内的查询与键配对数，按完整方阵估算。深色保留原配对，橙色是合并后新出现的跨段配对。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="long-seq-1" title="1 / 4　先把八个分成两段"><img src="assets/papers/long-seq-1.svg" width="480" height="440" alt="前四个和后四个分别计算，只有对角上的两个小方阵。每个 16 格，共 32 格。" /></figure>
<p><strong>先把八个分成两段</strong>前四个和后四个分别计算，只有对角上的两个小方阵。每个 16 格，共 32 格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="long-seq-2" title="2 / 4　把两段合成一段"><img src="assets/papers/long-seq-2.svg" width="480" height="440" alt="现在每个位置都和八个位置配对。两块空白各补 16 格，变成 64 格。" /></figure>
<p><strong>把两段合成一段</strong>现在每个位置都和八个位置配对。两块空白各补 16 格，变成 64 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="long-seq-3" title="3 / 4　分开看线性和平方项"><img src="assets/papers/long-seq-3.svg" width="480" height="440" alt="总 token 数固定，逐位置的前向仍是 5,120。打分、归一化和取值从 1,408 变成 2,816。" /></figure>
<p><strong>分开看线性和平方项</strong>总 token 数固定，逐位置的前向仍是 5,120。打分、归一化和取值从 1,408 变成 2,816。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="long-seq-4" title="4 / 4　最后乘三"><img src="assets/papers/long-seq-4.svg" width="480" height="440" alt="两段短序列训练共 19,584，一段长序列共 23,808。把八个 token 乘同一个参数数目，看不见这 4,224 的差额。" /></figure>
<p><strong>最后乘三</strong>两段短序列训练共 19,584，一段长序列共 23,808。把八个 token 乘同一个参数数目，看不见这 4,224 的差额。</p>
</div>
</div>
</form>

在这个小模型里，若两端不绑权，只数表和各投影矩阵，有 $2\times8\times4+2(4\times4^2+2\times4\times8)=320$ 个参数。粗算 $6ND=15{,}360$，两种分段相同；细账却不同。这不是在说长上下文只有成本没有收益，分段改变了可用条件信息。图只隔离了记账差异。

<details>
<summary>从每个格子复算 4,224，再核表 A4 的尺度</summary>

每段每层与 $s^2$ 有关的三项合计 $(4kH+3H)s^2=22s^2$。两段短序列共 $2\times2\times22\times16=1{,}408$，一段长序列是 $2\times22\times64=2{,}816$。两者前向分别为 $6{,}528$ 和 $7{,}936$；按前反向合计乘三，差额 $3\times1{,}408=4{,}224$。

小模型被特意选得很窄，好让平方项看得见。v1 表 A4 是另一组条件：73M 至 6.8B 的六个模型，细算与 $6ND$ 比值约 0.99–1.10。论文认为这点偏差不改变其分析，不能把这个范围当任意架构、长度或实现的误差保证。

图 2 和表 3 标的 Gopher 基准是 $5.76\times10^{23}$ FLOPs；附录 F 末句另报更细算法给 $6.3\times10^{23}$。取整后的 70B 和 1.4T 直接乘六则是 $5.88\times10^{23}$。三个数字的角色不同，不能相互替换到最后一位。[回到资源记账专题](#/c/stanford-cs336-2026/lec/ext04?v=notes)

</details>

## 7. 大训练证实了什么，没证实什么？

**预测是一个区域，不是一根针。** 三种方法在 Gopher 的预算附近给出约 40B–70B 的候选，方法三靠近小的一端。作者考虑可用数据和计算效率，最终选了大的一端，训练 **70B 参数、1.4T token** 的 Chinchilla。这里 1T 等于 1,000B。

<form class="rag-reel" id="size-change" tabindex="-1" aria-labelledby="size-change-title">
<div class="rag-toolbar">
<strong id="size-change-title">把 Gopher 换成 Chinchilla，究竟改了几件事？</strong>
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
<figure class="diagram" id="size-change-full" title="把 Gopher 换成 Chinchilla，究竟改了几件事？"><img src="assets/papers/size-change.svg" width="480" height="440" alt="参数和 token 的单位不同，分别按各自的最大值定长度。条长只在同一栏比较。下面的开关提醒你还有别的变化。" /></figure>
<p><strong>蓝条对蓝条，绿条对绿条</strong>参数和 token 的单位不同，分别按各自的最大值定长度。条长只在同一栏比较。下面的开关提醒你还有别的变化。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="size-change-1" title="1 / 4　先摆上 Gopher"><img src="assets/papers/size-change-1.svg" width="480" height="440" alt="表 1 给 280B 参数和 300B token。训练计算已经很大，但分到每个参数的 token 约 1.07 个。" /></figure>
<p><strong>先摆上 Gopher</strong>表 1 给 280B 参数和 300B token。训练计算已经很大，但分到每个参数的 token 约 1.07 个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="size-change-2" title="2 / 4　模型缩到四分之一"><img src="assets/papers/size-change-2.svg" width="480" height="440" alt="换成 70B，参数条缩成四分之一。若只按乘积守恒，起点 300B 对应的读取量会变成 1,200B。" /></figure>
<p><strong>模型缩到四分之一</strong>换成 70B，参数条缩成四分之一。若只按乘积守恒，起点 300B 对应的读取量会变成 1,200B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="size-change-3" title="3 / 4　再看真正选择的训练长度"><img src="assets/papers/size-change-3.svg" width="480" height="440" alt="表 1 给 Chinchilla 的实际量级是 1,400B，不是 1,200B。除以 70B 得 20。别把概括的四倍当原始表值的精确比值。" /></figure>
<p><strong>再看真正选择的训练长度</strong>表 1 给 Chinchilla 的实际量级是 1,400B，不是 1,200B。除以 70B 得 20。别把概括的四倍当原始表值的精确比值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="size-change-4" title="4 / 4　打开另外三处改动"><img src="assets/papers/size-change-4.svg" width="480" height="440" alt="子集混合、优化器、分词规范也变了。能说这套组合有效，不能把所有提升都单独记在多读文本上。" /></figure>
<p><strong>打开另外三处改动</strong>子集混合、优化器、分词规范也变了。能说这套组合有效，不能把所有提升都单独记在多读文本上。</p>
</div>
</div>
</form>

论文把它设计成相同训练计算的比较，摘要说约四倍数据。用表 1 展示的取整数算，$1{,}400/300\approx4.67$；**设计目标、概括倍数与取整表值**分开读。不能把图里的 1,200B 反算值写成论文实际训练量。

<details>
<summary>§4.1 与表 4：哪些条件也变了？为什么不能只看早期领先者？</summary>

- 同为 MassiveText，但为更长训练改了子集分布。附录 A 表 A1 例如把 Books 的比例由 27% 调到 30%，MassiveWeb 由 48% 调到 45%。
- 从 Adam 改用 AdamW。脚注 8 提醒，同类实验里 AdamW 大约走过余弦周期的 80% 才超过 Adam；太早裁决会错过后段。
- SentencePiece 不再做 NFKC 归一化。词表中 94.15% 的 token 和 Gopher 一致，作者特别提到数学与化学表示。前反向用 bfloat16，分布式优化器状态保留 float32 权重副本。
- 都是 80 层、每头键值维数 128、前馈宽度为隐藏宽度四倍。Gopher 128 头、宽 16,384，峰值学习率 $4\times10^{-5}$，每批 3M 到 6M token；Chinchilla 64 头、宽 8,192，峰值 $10^{-4}$，每批 1.5M 到 3M。两者都在训练中途把批量翻倍。所述实验用 TPUv3/TPUv4、JAX 和 Haiku。

因此“重新分配后得到一个更小、表现更好的模型”有这次实验支持；“只变 token 数就必然拿到全部提升”没有这样被识别。

</details>

### 语言建模和答题，各自赢在哪里？

**§4.2.1**　图 5 画的是比 Gopher 少了多少 bits per byte，即每字节需要的比特数少了多少，所以柱子为正意味着改善。The Pile 所列子集相对 Gopher 都改善；换成 Jurassic-1 作对照，数学与 Ubuntu IRC 是例外。WikiText-103 困惑度从 7.75 降至 7.16。按字节计量有助于比较不同分词器，但不能替你排除污染。作者特别提醒，读得更多也可能让训练和测试相交的机会增加，放大语言建模上的优势。

**§4.2.2**　MMLU 是 57 种考试式任务。每题给五个示范，表 6 看的是 5-shot 平均准确率。平均更高，是否代表可以放心替换掉每一科的模型？

<form class="rag-reel" id="mmlu-split" tabindex="-1" aria-labelledby="mmlu-split-title">
<div class="rag-toolbar">
<strong id="mmlu-split-title">提高 7.6 个百分点，还有几科退步？</strong>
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
<figure class="diagram" id="mmlu-split-full" title="提高 7.6 个百分点，还有几科退步？"><img src="assets/papers/mmlu-split.svg" width="480" height="440" alt="57 格按变化方向重排，不按原论文顺序。上方的两条线是平均准确率，下面的格数不能直接换成均分。" /></figure>
<p><strong>每一格是一项任务，不是一道试题</strong>57 格按变化方向重排，不按原论文顺序。上方的两条线是平均准确率，下面的格数不能直接换成均分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mmlu-split-1" title="1 / 4　只看均分"><img src="assets/papers/mmlu-split-1.svg" width="480" height="440" alt="表 6 中 Gopher 是 60.0%，Chinchilla 是 67.6%。先减得到 7.6 个百分点，不能说每科都提高这么多。" /></figure>
<p><strong>只看均分</strong>表 6 中 Gopher 是 60.0%，Chinchilla 是 67.6%。先减得到 7.6 个百分点，不能说每科都提高这么多。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mmlu-split-2" title="2 / 4　数出绿色格子"><img src="assets/papers/mmlu-split-2.svg" width="480" height="440" alt="51 项成绩提高。这里每项只记方向，不管多答对了几道题。" /></figure>
<p><strong>数出绿色格子</strong>51 项成绩提高。这里每项只记方向，不管多答对了几道题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mmlu-split-3" title="3 / 4　再找持平的两项"><img src="assets/papers/mmlu-split-3.svg" width="480" height="440" alt="两个灰格是成绩不变。57 减 51 再减 2，还有四个位置没有解释。" /></figure>
<p><strong>再找持平的两项</strong>两个灰格是成绩不变。57 减 51 再减 2，还有四个位置没有解释。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mmlu-split-4" title="4 / 4　四个橙格是回退"><img src="assets/papers/mmlu-split-4.svg" width="480" height="440" alt="大学数学、计量经济学、道德情境和形式逻辑表现下降。若你的任务正在这里，均分不能替你决定。" /></figure>
<p><strong>四个橙格是回退</strong>大学数学、计量经济学、道德情境和形式逻辑表现下降。若你的任务正在这里，均分不能替你决定。</p>
</div>
</div>
</form>

**版本差异要保留。** v1 摘要写 67.5%，§4.2.2 和表 6 写 67.6%。按表 6 与 Gopher 相比是 7.6 **个百分点**，相对增幅约 12.7%。高中政府与政治、国际法、社会学、美国外交政策四项超过 90%。平均分超过表中对 2023 年 6 月的预测 63.4%，不等于超过人类专家参考均值 89.8%。[对照课堂的上下游反例](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p41)

## 8. 有四百多次训练，为什么仍不敢一直往外推？

四百多次是研究跨规模时用的训练。§5 的限定很具体：能直接比较的那一档大训练，只有 Chinchilla 和 Gopher，缺少填满中间尺度的额外大实验。**曲线两端只要稍有弯曲，把左边的斜率延长就会偏。**

<form class="rag-reel" id="frontier-bend" tabindex="-1" aria-labelledby="frontier-bend-title">
<div class="rag-toolbar">
<strong id="frontier-bend-title">遮住最大的两档，先写预测，再揭开答案</strong>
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
<figure class="diagram" id="frontier-bend-full" title="遮住最大的两档，先写预测，再揭开答案"><img src="assets/papers/frontier-bend.svg" width="480" height="440" alt="自拟检验：横轴预算每格乘四，纵轴是最优参数量的相对倍数，按对数排。灰色虚线表示前段的延长，不是论文观测。" /></figure>
<p><strong>两段近似直线，不是同一条直线</strong>自拟检验：横轴预算每格乘四，纵轴是最优参数量的相对倍数，按对数排。灰色虚线表示前段的延长，不是论文观测。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="frontier-bend-1" title="1 / 4　拟合前三档"><img src="assets/papers/frontier-bend-1.svg" width="480" height="440" alt="预算 1、4、16，最好模型大小依次是 1、2、4。按这三个点，每次预算乘四，模型就翻倍。" /></figure>
<p><strong>拟合前三档</strong>预算 1、4、16，最好模型大小依次是 1、2、4。按这三个点，每次预算乘四，模型就翻倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="frontier-bend-2" title="2 / 4　先封存预测"><img src="assets/papers/frontier-bend-2.svg" width="480" height="440" alt="直接延伸，在预算 64、256 处会猜 8、16。先别把它们涂成测量点。" /></figure>
<p><strong>先封存预测</strong>直接延伸，在预算 64、256 处会猜 8、16。先别把它们涂成测量点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="frontier-bend-3" title="3 / 4　揭开留出的两档"><img src="assets/papers/frontier-bend-3.svg" width="480" height="440" alt="实际假定读数却是 6、9。两次都在预测下方，最后一档从猜 16 变为只需 9。" /></figure>
<p><strong>揭开留出的两档</strong>实际假定读数却是 6、9。两次都在预测下方，最后一档从猜 16 变为只需 9。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="frontier-bend-4" title="4 / 4　把后段另连起来"><img src="assets/papers/frontier-bend-4.svg" width="480" height="440" alt="后面三点是 4、6、9，每次只乘 1.5。它们自己也排得很直。换一段数据，最佳斜率已经变了。" /></figure>
<p><strong>把后段另连起来</strong>后面三点是 4、6、9，每次只乘 1.5。它们自己也排得很直。换一段数据，最佳斜率已经变了。</p>
</div>
</div>
</form>

**原文的两种图不要混读。** 附录 E 图 A5 是最低训练损失对 FLOPs 的包络，按前、中、后各三分之一分别拟合。§§3.4、5 还谈到高预算处最优参数量在对数坐标中有些向下弯。这提示从小模型一路外推可能把适宜规模估得过大。上图借第二种纵轴做反例，**不是**把 A5 的纵轴改名。主分析没有据此拟合一个万能的曲率修正式。

<details>
<summary>有没有小一点的对照？换语料和重复语料各验证到哪里？</summary>

附录 D.4 在 $10^{21}$ FLOPs 做了一次正面对照。方法一预测 2.86B，按 Kaplan 预测 4.68B；实际练的是 2.80B 与 4.74B。两边保持相同深宽比，批量 0.5M token，峰值学习率 $1.5\times10^{-4}$，下降十倍。图 A4 左边按已读序列排，右边按实际计算排。较小模型每个序列便宜，同计算能读更多，最后表现更好。一个补充实验不代表整个外推区间都被验证过。

附录 C 的图 A2、表 A2 分别在 C4 和 GitHub 代码上用四档等计算曲线，分词器与主实验相同。参数、数据指数分别约为 0.50/0.50 和 0.53/0.47。这为两种额外语料提供了对照，不是对新任务、不同比例和多轮重复的普遍保证。

§5 说分析用的训练量小于整份语料一遍。**全库不足一遍，不表示每个子集都没重读。** 表 A1 对 1.4T 训练给出的 MassiveWeb 约 1.24 遍、Wikipedia 约 3.40 遍。抽样权重不均，两个分母不同。数据耗尽后不能把每一轮都计作等量新信息。[笔记的十六格失效例](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=forecast-fail)

§5 也强调，扩大语料的收益很可能取决于质量。还要查训练与评测重叠、隐私、有害文本与偏见。频率即使持平，数量也可能变大。作者报告部分测量较 Gopher 有改善，不等于消除了问题。

</details>

<details>
<summary>审读大预算表格：175B 那一行为什么不能直接拿来报预算？</summary>

v1 §3.4 正文给 175B 约 $4.41\times10^{24}$ FLOPs、超过 4.2T token；同页表 3 的方法一对应行是 $3.85\times10^{24}$、3.7T。按 $6ND$ 粗估，3.7T 对应 $3.885\times10^{24}$，与 4.2T 那一组不是同一个数字。280B 处正文也说 6.8T，表 3 列 5.9T。引用时须标位置，不能把不同段落拼成同一行。

附录 D.3 表 A3 的方法三给 175B 同时列 12.0T 和 $1.26\times10^{24}$。粗算 $6\times175\times10^9\times12\times10^{12}=1.26\times10^{25}$，相差一个数量级。这里只指出不一致，不把推算当成作者的正式更正，也不用这一行替新模型定预算。

</details>

## 9. 训练里已经赢了，还值得把模型再缩小吗？

原文说 Chinchilla 相比 Gopher 占用更小、推理和微调也更便宜。这个比较很重要，却没有回答另一个问题：**如果从一开始就把将来每次请求的开支算进去，会不会选第三个模型？**

下面是独立延伸。假设大、小两种方案都过了同一质量、显存和延迟门槛。大模型一次训练花 100，每次服务 0.005；小模型多练一会儿，初始花 130，每次服务只花 0.002。都按同一成本单位记，其他研发开支相同。

<form class="rag-reel" id="lifetime" tabindex="-1" aria-labelledby="lifetime-title">
<div class="rag-toolbar">
<strong id="lifetime-title">把未来的请求也加上，哪条账单先越过另一条？</strong>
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
<figure class="diagram" id="lifetime-full" title="把未来的请求也加上，哪条账单先越过另一条？"><img src="assets/paper-budget-objectives.svg" width="480" height="440" alt="横轴为已服务的请求数，纵轴为累计成本。蓝线代表大模型，绿线代表小模型。先满足相同质量与延迟，才谈省钱。" /></figure>
<p><strong>一条起步低，一条涨得慢</strong>横轴为已服务的请求数，纵轴为累计成本。蓝线代表大模型，绿线代表小模型。先满足相同质量与延迟，才谈省钱。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lifetime-1" title="1 / 4　刚完成训练"><img src="assets/papers/lifetime-1.svg" width="480" height="440" alt="还没有请求，大模型花 100，小模型花 130。若只用一次，额外投入很难收回。" /></figure>
<p><strong>刚完成训练</strong>还没有请求，大模型花 100，小模型花 130。若只用一次，额外投入很难收回。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lifetime-2" title="2 / 4　服务五千次"><img src="assets/papers/lifetime-2.svg" width="480" height="440" alt="大模型加 25，累计 125；小模型加 10，累计 140。起初的 30 已收回一半。" /></figure>
<p><strong>服务五千次</strong>大模型加 25，累计 125；小模型加 10，累计 140。起初的 30 已收回一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lifetime-3" title="3 / 4　服务一万次"><img src="assets/papers/lifetime-3.svg" width="480" height="440" alt="两条线在 150 相交。这时只打平，还不能说小模型已经省了钱。" /></figure>
<p><strong>服务一万次</strong>两条线在 150 相交。这时只打平，还不能说小模型已经省了钱。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lifetime-4" title="4 / 4　服务两万次"><img src="assets/papers/lifetime-4.svg" width="480" height="440" alt="大模型累计 200，小模型 170。额外训练换来的服务节省已经超过 30 的先期差额。" /></figure>
<p><strong>服务两万次</strong>大模型累计 200，小模型 170。额外训练换来的服务节省已经超过 30 的先期差额。</p>
</div>
</div>
</form>

<details>
<summary>把请求量换成真实账本之前，还要问什么？</summary>

$$
K_{\mathrm{life}}=K_{\mathrm{train}}+K_{\mathrm{research}}+Q\,k_{\mathrm{serve}}.
$$

若其他开支相同，差额取小减大，是 $30-0.003Q$。要小于零，须 $Q>10{,}000$。若小模型达不到门槛，它一开始就不在候选里；若每次并不更便宜，也没有靠增加请求量回本这回事。

把 FLOPs、GPU 小时、费用相加没有意义。要换成同一单位，说明请求长度分布、上下文和缓存命中、并发与批量、硬件利用率及响应时间要求。预填和逐 token 解码成本不同，参数少也不保证每种服务指标都等比例变好。[第 10 讲推理](#/c/stanford-cs336-2026/lec/lec10?v=notes) · [服务专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)

</details>

“过训练”在这里是超过**只计训练**的某个经验配比，不表示验证损失反弹。研究结论的价值在于教你怎样实测和比较取舍，不在于让所有训练都遵守同一个比值。[课堂 74:21–76:02](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p54)

## 10. 带着四个反例回读

<details>
<summary>同样预算，最大的点最低。可直接报它为最优吗？</summary>

可以报“已试候选中最低”。还没有包住低谷，不能排除谷底在更大的一侧。检查终止状态和噪声，再添一个更大、读得更少但独立完成调度的点。

</details>

<details>
<summary>式 (4) 没有地板 E，为什么不先删掉它再拟合？</summary>

求导时，其他参数已经给定，常数项消失。拟合时，地板会改变可解释的剩余误差，进而改变指数与系数。先删掉它相当于另加一个零地板假设。

</details>

<details>
<summary>70B 读 1.4T 得到二十。为什么不把它推广到十倍预算？</summary>

这是一个已训练点，不是对整个区间的识别。即使三法都认为应比旧配方多读数据，预算指数、曲率、数据可用量和计数口径仍有差异。更别把部署成本混进只为训练求的最优点。

</details>

<details>
<summary>小模型推理更便宜，能证明训练最优和部署最优是一回事吗？</summary>

相对旧模型两个目标都改善，不表示它在含请求成本的目标下也赢过所有第三方案。先筛掉达不到质量和延迟的候选，再比较余下各自的总成本线。

</details>

## 来源、署名与阅读范围

- **原作**　Jordan Hoffmann、Sebastian Borgeaud、Arthur Mensch、Elena Buchatskaya、Trevor Cai、Eliza Rutherford、Diego de Las Casas、Lisa Anne Hendricks、Johannes Welbl、Aidan Clark、Tom Hennigan、Eric Noland、Katie Millican、George van den Driessche、Bogdan Damoc、Aurelia Guy、Simon Osindero、Karen Simonyan、Erich Elsen、Jack W. Rae、Oriol Vinyals、Laurent Sifre。Hoffmann、Borgeaud、Mensch、Sifre 标为共同贡献。[Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556v1)，arXiv:2203.15556v1，2022-03-29。[原版 PDF](https://arxiv.org/pdf/2203.15556v1) 页脚另标 © 2023 DeepMind. All rights reserved，不据此改动版本日期。
- **编者建议主读**　按 PDF 物理页：[§§3.1–3.4，图 2–4、表 2–3](https://arxiv.org/pdf/2203.15556v1#page=5)（第 5–8 页）；[§4.1、§§4.2.1–2](https://arxiv.org/pdf/2203.15556v1#page=9)（第 9–11 页及第 12 页图 6）；[§5](https://arxiv.org/pdf/2203.15556v1#page=15)（第 15–16 页）；[附录 B 与图 A1](https://arxiv.org/pdf/2203.15556v1#page=22)（第 22–23 页）；[附录 F 与表 A4](https://arxiv.org/pdf/2203.15556v1#page=27)（第 27–28 页）。
- **延伸核读**　摘要、引言、§2 和 §3 引入（第 1–4 页），附录 A、C 的分布和跨语料对照（第 22–24 页），[附录 D.1–D.4、E](https://arxiv.org/pdf/2203.15556v1#page=24)（第 24–28 页）。不把其余下游任务、全部附录或模型卡列作完整精读。小表、调度、额外成本、斜率反例和图解为编者构造，不是原论文训练结果。
- **课程关系**　[Spring 2026 A3 v26.0.5](https://github.com/stanford-cs336/assignment3-scaling/blob/03e9372992e913061b9e78b5cfcb62ad8a87de35/cs336_assignment3_scaling.pdf) 第 2–3 页 §2.1 和第 8 页的建议，区分必做的练习与建议熟悉的方法。本页的主读节号是编者选择。另见[第 11 讲](#/c/stanford-cs336-2026/lec/lec11?v=notes)、[实验设计专题](#/c/stanford-cs336-2026/lec/ext12?v=notes)和[本讲笔记](#/c/stanford-cs336-2026/lec/lec09?v=notes)。
- **许可**　固定版标注 [arXiv 非排他分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，授予 arXiv 分发权，未确认授予公众整篇翻译权。本页按独立问题重新组织，作有限事实摘述、推导和评论，不复刊论文图表，不是全文译本。
