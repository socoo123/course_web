---
source: Stanford CS336 · Spring 2026 · L09、L11；编者补充 NIST/SEMATECH 统计手册 §4.1.4.2、§5.2.4
license: 自拟小表、推导和图解；课堂、论文及手册归各自作者。非论文译本。
status: 编者专题，无独立录像。数值只为比较统计设计，不是 A3 数据、拟合结果或训练测量。
---

# 缩放实验的统计设计：下一笔钱花在哪个点？

你有 **16 格试验费**。花 1 格时，验证损失是 4；花 4 格时，损失是 3。损失越小越好。团队准备另拨 64 格做一次大训练，但已有方案的损失是 2。新方案值得换吗？

两位同学画的曲线都**精确穿过这两个点**。甲说换了更差，乙说换了更好。用完手里的 16 格就要提建议：**再做四次 4 格，还是做一次 16 格？** 先选，再沿着图上的点往右读。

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

<form class="rag-reel" id="fork" tabindex="-1" aria-labelledby="fork-title">
<div class="rag-toolbar">
<strong id="fork-title">两条线都猜对了过去，谁敢接下 64 格？</strong>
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
<figure class="diagram" id="fork-full" title="先看横轴，每一步都乘四"><img src="assets/fork.svg" width="480" height="406" alt="两条曲线过同样两点，16 格预测 2.50 和 2.25；到 64 格，分居损失 2 的上下。" /></figure>
<p><strong>先看横轴，每一步都乘四</strong>横轴是一次训练的相对计算预算，纵轴是损失。黑点才是已有读数。蓝线是甲，橙色虚线是乙；两人的答案在哪一档第一次足以改变换不换的决定？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fork-1" title="1 / 4　先摆两个观测"><img src="assets/fork-1.svg" width="480" height="406" alt="1 格损失 4，4 格损失 3，右边两档空着。" /></figure>
<p><strong>先摆两个观测</strong>从 1 到 4，损失降了 1。若按相同降幅一直减，会到 2、1。可谁保证下一步还能降这么多？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fork-2" title="2 / 4　甲让降幅每次减半"><img src="assets/fork-2.svg" width="480" height="406" alt="蓝线经过两点，到 16 格为 2.5，到 64 格为 2.25。" /></figure>
<p><strong>甲让降幅每次减半</strong>先降 1，再降 0.5，再降 0.25。甲说即使花到 64 格，也比不过手上的 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fork-3" title="3 / 4　乙让总损失每次乘四分之三"><img src="assets/fork-3.svg" width="480" height="406" alt="橙线在 4 格与蓝线重合，在 16 格降到 2.25，在 64 格降到 1.6875。" /></figure>
<p><strong>乙让总损失每次乘四分之三</strong>从 4 到 3，也可以解释成只剩原来的四分之三。再乘两次，到 64 格就低于 2。旧数据没有投出决定票。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fork-4" title="4 / 4　把钱放到两线分开的地方"><img src="assets/fork-4.svg" width="480" height="406" alt="16 格处画出两个空心预测点，差 0.25；4 格处两预测仍重合。" /></figure>
<p><strong>把钱放到两线分开的地方</strong>在 4 格重复可以估计波动，却看不出哪条均值线更准。若波动远小于 0.25、问题是分辨这两条线，我选 16 格。若噪声还没摸清，可能得先补重复。</p>
</div>
</div>
</form>

这里的 $x$ 是相对计算预算。假定每档都按**同一套预先写好的规则**选模型和数据，得到一个终点。下面暂把两次读数当作准确的均值锚点，只为暴露形状上的歧义。真实的一次训练未必能给出均值。

| 一次花费 $x$ | 已知读数 | 甲：只把高出 2 的部分减半 | 乙：总量乘 0.75 |
| ---: | ---: | ---: | ---: |
| 1 | 4 | 4 | 4 |
| 4 | 3 | 3 | 3 |
| 16 | 未揭开 | 2.50 | 2.25 |
| 64 | 决策目标 | 2.25 | 1.6875 |

## 1. 把两点钉住，为什么右端还能动？

甲认为有 **2 点怎么也消不掉**，乙认为没有这一层。把消不掉的部分叫下限 $c$。先扣掉它，再算第二个读数还剩第一个的几成。只要以后每走一档都保留这个比例，就能画出另一条同样穿过旧点的曲线。

<form class="rag-reel" id="floor-dial" tabindex="-1" aria-labelledby="floor-dial-title">
<div class="rag-toolbar">
<strong id="floor-dial-title">只拨动下限，不挪动两枚黑钉</strong>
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
<figure class="diagram" id="floor-dial-full" title="看右端扫过哪些位置"><img src="assets/floor-dial.svg" width="480" height="406" alt="下限取 0、1、2、2.5，64 格处预测依次约为 1.688、1.889、2.25、2.556。" /></figure>
<p><strong>看右端扫过哪些位置</strong>灰色水平短线标下限。每次把下限向上提，重新算剩余部分的比例。问自己：两点全对究竟排除了哪一种下限？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="floor-dial-1" title="1 / 4　下限为零"><img src="assets/floor-dial-1.svg" width="480" height="406" alt="旧点为 4、3，余量也为 4、3；末端为 1.6875。" /></figure>
<p><strong>下限为零</strong>从 4 留下 3，保留率 3/4。这是乙。沿曲线再走两档，末端落在旧方案的 2 以下。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="floor-dial-2" title="2 / 4　扣掉一层"><img src="assets/floor-dial-2.svg" width="480" height="406" alt="下限升到 1，余量从 3 变成 2；末端约 1.889。" /></figure>
<p><strong>扣掉一层</strong>现在只把高出 1 的部分乘 2/3。下降的比例更大，但最后要把那一层加回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="floor-dial-3" title="3 / 4　再扣掉一层"><img src="assets/floor-dial-3.svg" width="480" height="406" alt="下限升到 2，余量从 2 变成 1；末端为 2.25。" /></figure>
<p><strong>再扣掉一层</strong>余量每步减半。这是甲；右端翻过 2，旧点却一个也没挪。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="floor-dial-4" title="4 / 4　下限改成 2.5"><img src="assets/floor-dial-4.svg" width="480" height="406" alt="下限为 2.5，余量从 1.5 变成 0.5；末端约 2.556。" /></figure>
<p><strong>下限改成 2.5</strong>衰减更陡，最后总量反而更高。若只凭哪张双对数图看起来直来选下限，相当于把这个选择藏了起来。</p>
</div>
</div>
</form>

这是**不可辨识**：即使读数无限精确，现有设计也不能唯一确定答案。若有更多点但都挤在一小段，曲线只差一点点，噪声就足以掩盖差别，叫**弱辨识**。再多做几轮数值迭代也造不出缺失的区分信息。[L09 14:31–15:45：接近下限时，双对数图为什么会弯](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p15) · [换掉扣除的下限](#/c/stanford-cs336-2026/lec/lec09?v=notes&section=floor-slope)

<details>
<summary>手算整族曲线，顺便检查参数为什么互相补偿</summary>

设 $x>0$，$f(x)=c+a x^{-\alpha}$，$a,\alpha>0$。为使损失下限非负且低于第二个读数，取 $0\le c<3$。第一点规定 $a=4-c$，第二点规定每乘四的保留率

$$
q=4^{-\alpha}=\frac{3-c}{4-c},\qquad
\alpha=-\frac{\log q}{\log 4}.
$$

所以 $f(4^j)=c+(4-c)q^j$。甲是 $2+2x^{-1/2}$，乙是 $4x^{-\gamma}$，其中 $\gamma=\log(4/3)/\log 4$。代入 $j=3$，乙算得 $4(3/4)^3=1.6875$。任取允许的 $c$ 都有配套的 $a,\alpha$；两条线只是其中两条。

把三个参数各拨动一点，预测的变化率依次为

$$
\frac{\partial f}{\partial c}=1,\qquad
\frac{\partial f}{\partial a}=x^{-\alpha},\qquad
\frac{\partial f}{\partial\alpha}=-a x^{-\alpha}\log x.
$$

每个观测点给一行变化率。只有两行时不够区分三个方向；在 $x=1$ 处，指数那一项甚至为零。范围很窄时，列也可能近似成比例。检查不同初值、微扰、合理下限与边界约束下的参数和**目标预测**各动多少。固定下限可以减少自由度，但必须说出依据。

</details>

## 2. 就算能再做一次，究竟要预测哪个数？

你问“16 格能做到多少”，对方交来三次中最好的一次。这可能刚好颠倒胜负。另取两种配方做一次纸上对照，均在 16 格收尾。下图的三次是**独立重复**，不是开头那笔预算真的花了六次。

<form class="rag-reel" id="target" tabindex="-1" aria-labelledby="target-title">
<div class="rag-toolbar">
<strong id="target-title">同一张小表，为什么会有两个冠军？</strong>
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
<figure class="diagram" id="target-full" title="先挑一个你愿意承诺的数字"><img src="assets/target.svg" width="480" height="406" alt="配方 P 的三个损失为 2.42、2.50、2.58，Q 为 2.45、2.46、2.47。取最小选 P，取平均选 Q。" /></figure>
<p><strong>先挑一个你愿意承诺的数字</strong>横轴向右损失变高。每种配方各有三次机会。你能把这次最小的那个数，当成下一次照做就能拿到的数吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="target-1" title="1 / 4　只看 P"><img src="assets/target-1.svg" width="480" height="406" alt="P 的三个点最左为 2.42，最右为 2.58。" /></figure>
<p><strong>只看 P</strong>三次的跨度是 0.16。只报最左边的点，会藏掉哪两次？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="target-2" title="2 / 4　再放上 Q"><img src="assets/target-2.svg" width="480" height="406" alt="Q 的三个点只从 2.45 到 2.47，落在 P 的跨度内。" /></figure>
<p><strong>再放上 Q</strong>Q 的最低值没有 P 低，但三次靠得更紧。这里的跨度仅描述这三次，不足以证明总体更稳。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="target-3" title="3 / 4　每行只留最低点"><img src="assets/target-3.svg" width="480" height="406" alt="P 选 2.42，Q 选 2.45，P 低 0.03。" /></figure>
<p><strong>每行只留最低点</strong>若真有三次机会并能挑赢家，这个规则值得研究。不过一次三选一的成绩，还不是反复进行三选一的期望。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="target-4" title="4 / 4　把每行三个点一起平均"><img src="assets/target-4.svg" width="480" height="406" alt="两行点分别收拢到 2.50 与 2.46；均值差 0.04，Q 低。" /></figure>
<p><strong>把每行三个点一起平均</strong>若只准备照配方重做一次，关心平均终点，Q 的样本均值占优。三次够不够排除偶然差异是另一个问题。</p>
</div>
</div>
</form>

要估的量叫**估计对象**。回到 64 格，我们要的是固定配方、固定评估协议下，对初始化和数据顺序取平均的终点损失。要是问题变了，取数也要变：

| 真正的限制 | 比什么 | 不要拿什么顶替 |
| --- | --- | --- |
| 每方都允许调参 | 同等搜索预算和选择规则下，选出方案在独立数据上的表现 | 网格中偶然最低的开发集读数，或无限搜索的理想值 |
| 到点就停机 | 包含约定开销的同一实际时长终点 | 相同浮点运算量 |
| 语料有限 | 独立文本量与重复方式都写清后的结果 | 每次都有新文本的曲线 |
| 要长期提供服务 | 质量、延迟、服务量和总成本 | 单看训练损失 |

[L09 53:43–54:43：重复几次、取平均还是极值](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=variance-qa) · [L11 17:09–19:33：网格上的最低点](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p20)

<details>
<summary>在揭开 16 格之前，把什么写在试验单上？</summary>

1. 目标文本分布、验证集版本、切词器、评估窗口、损失单位；同一个词元平均损失不能随手换成另一个切词器的读数。
2. 模型计总参数、激活参数还是扣除嵌入的参数；浮点运算如何计；终止按时间、计算量、词元还是首次达到目标。
3. 独立数据量、顺序、混合、重复和去重；预热、稳定、衰减各占多少，在哪一段读终点。
4. 谁能搜哪些超参数、预算怎么算、哪些分支共享检查点、谁独立重来、失败和缺测如何处理。
5. 哪些点用于拟合、选择和最后审计；从最大已见预算到目标还差几倍；允许多大误差，怎样的结果会叫停。看过答案后改规则，就另开探索阶段。

</details>

### 一条主干分出三个终点，算几次？

预热、稳定、衰减的安排简称 **WSD**。从同一个稳定段分头降速可以省钱，但开始那段走得顺不顺也会一起继承。**数独立起点，不数表中行数。**

<form class="rag-reel" id="family" tabindex="-1" aria-labelledby="family-title">
<div class="rag-toolbar">
<strong id="family-title">把训练轨迹从留出线两边收回来</strong>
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
<figure class="diagram" id="family-full" title="沿一条线追到最左端"><img src="assets/family.svg" width="480" height="406" alt="两次独立起跑各有三个收尾。逐点拆分会让同一主干同时出现在拟合与检验中，整家族留出可避免。" /></figure>
<p><strong>沿一条线追到最左端</strong>每条横线是一段共享训练，分叉是不同收尾。你如果只看到六个终点，能把它们当作六次独立重来吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="family-1" title="1 / 4　先从一次起跑分叉"><img src="assets/family-1.svg" width="480" height="406" alt="同一蓝色主干到三个终点；只有一个起点。" /></figure>
<p><strong>先从一次起跑分叉</strong>多跑两次收尾，没换最初的初始化。用这三个结果比较收尾有用，估算换主干的风险却不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="family-2" title="2 / 4　再从头来一次"><img src="assets/family-2.svg" width="480" height="406" alt="增加第二条独立绿色主干，又得到三个终点。" /></figure>
<p><strong>再从头来一次</strong>现在有六个读数、两个家族。要比较两种收尾，可先在每一家里相减，再看两家的差是否一致。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="family-3" title="3 / 4　错把末枝单独留出"><img src="assets/family-3.svg" width="480" height="406" alt="两条主干各有一条末枝进入橙框，其余兄弟仍在拟合侧。" /></figure>
<p><strong>错把末枝单独留出</strong>框里虽然是没拿去拟合的点，模型已从同源点见过那次起跑的影响。它们不能模拟一条全新的训练轨迹。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="family-4" title="4 / 4　改为留出整条主干"><img src="assets/family-4.svg" width="480" height="406" alt="橙框包住第二条主干和全部三个收尾，第一家族完整留在外面。" /></figure>
<p><strong>改为留出整条主干</strong>预测新家族时，连公共前缀也要隔开。只有两个家族，能演示隔离，却仍不足以精确估计家族间波动。</p>
</div>
</div>
</form>

<details>
<summary>为什么把相关点当独立点通常会过分乐观？</summary>

第 $r$ 个训练家族第 $k$ 个终点写成 $Y_{r,k}=f(x_{r,k};\theta)+u_r+\varepsilon_{r,k}$。$x$ 包含规模、数据和配方，$u_r$ 是同一次起跑带来的偏移，$\varepsilon$ 是剩余波动。这是记账用的加性模型，不要求一切误差都正态。

只为看平均效果，令每家有 $m$ 个同条件读数，共 $R$ 家；各家独立，家族效应和个别误差相互独立，方差分别为 $\tau^2,\sigma^2$。总平均的方差为 $\tau^2/R+\sigma^2/(Rm)$。增加同一家里的读数只压低后一项。若不同收尾的均值本来不同，先明确要比较的量，不能直接混平均。

</details>

[L11 11:09–12:48：稳定段怎样复用](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p14) · [同一主干内先配对](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=paired-runs)

## 3. 16 格用来辨曲线，能顺便分清模型和数据吗？

把每张账单拆开。令 $N$ 是相对模型大小，$D$ 是相对训练词元量，简化成 $x=ND$，常数吸收到单位里。沿着 $(1,1)\to(2,2)\to(4,4)$，预算正好是 1、4、16。每一步两者一起翻倍。即使新测的点完美支持甲，**还是不知道固定模型、多给数据会怎样**。

<form class="rag-reel" id="design-and-holdout" tabindex="-1" aria-labelledby="design-and-holdout-title">
<div class="rag-toolbar">
<strong id="design-and-holdout-title">把下一枚点放到对角线外</strong>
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
<figure class="diagram" id="design-and-holdout-full" title="先找能竖着比较的两个点"><img src="assets/design-and-holdout.svg" width="480" height="406" alt="横纵轴每格翻倍，实心点沿固定比例，空心点改变比例；连线表示共享轨迹，右端整档隔开。" /></figure>
<p><strong>先找能竖着比较的两个点</strong>沿对角线能问“照旧一起放大怎样”，竖着才是模型不变只加数据。橙色区留给更大模型，分组的原则在两种方向都一样。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="design-and-holdout-1" title="1 / 4　只沿固定比例走"><img src="assets/design-and-holdout-1.svg" width="480" height="406" alt="模型和数据同取 1、2、4，三个点都在上升对角线上。" /></figure>
<p><strong>只沿固定比例走</strong>模型翻倍，数据也翻倍。沿这条线再放一百个点，也没有一对能只比较数据量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="design-and-holdout-2" title="2 / 4　固定模型，增加数据"><img src="assets/design-and-holdout-2.svg" width="480" height="406" alt="在模型为 2 处，从数据 2 竖直到 4，增加空心点。" /></figure>
<p><strong>固定模型，增加数据</strong>新增的账单是 2 乘 4，花 8 格。这是另一种设计示范，不是额外塞进开头的单次 16 格方案。若复用主干，两点要按家族处理。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="design-and-holdout-3" title="3 / 4　再切一条等预算线"><img src="assets/design-and-holdout-3.svg" width="480" height="406" alt="从模型 2、数据 4 连到模型 4、数据 2，两端同为 8 格。" /></figure>
<p><strong>再切一条等预算线</strong>在一张账单上比较两种花法很有用，但只走这条下降线，一个量变大，另一个必变小，仍没有独立变化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="design-and-holdout-4" title="4 / 4　给更大的一档留整列"><img src="assets/design-and-holdout-4.svg" width="480" height="406" alt="模型 8 的整列被隔开，左侧保留路径内外点和一组相连读数。" /></figure>
<p><strong>给更大的一档留整列</strong>先用左边的组合学习，再去预测没见过的模型大小。若题目是更大计算预算，就要按乘积划界，而不只是按模型大小。</p>
</div>
</div>
</form>

<details>
<summary>把点抄成设计矩阵：怎样一眼看出少了一个方向？</summary>

在局部用 $b_0+b_N\log_2 N+b_D\log_2 D$ 描述均值。每个点给常数、模型、数据三列各一项。左边是前三点，右边加了 $(2,4)$：

$$
\begin{pmatrix}1&0&0\\1&1&1\\1&2&2\end{pmatrix}
\longrightarrow
\begin{pmatrix}1&0&0\\1&1&1\\1&2&2\\1&1&2\end{pmatrix}.
$$

左边后两列相同，秩为 2；给 $b_N$ 加一、给 $b_D$ 减一，预测不变。右边秩为 3，新增行能分开这两种变化；这不保证线性近似就对，也不保证噪声小。

更一般地，固定 $D/N=r$ 时，$\log D=\log r+\log N$。只沿同一计算预算 $C\propto ND$ 走时，$\log D=\text{常数}-\log N$。两种设计单独用都共线。混合多个预算和多种比例，才有机会回答两个方向的问题。

</details>

先用相隔几倍的点找形状，低谷附近加密比较候选，给难分胜负的候选补独立重复，留边界检验走远的风险。四种用途不能互相顶替。对照 [L11 45:00–47:23 的两条轴](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p40)。Chinchilla 的三种读法分别看 L09 资料的[轨迹下沿](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=trace-min)、[同预算切片](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=slice-bowl)和[联合曲面](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=joint-grid)。

### 如果小训练总在周一，大训练总在周五呢？

<form class="rag-reel" id="bridge" tabindex="-1" aria-labelledby="bridge-title">
<div class="rag-toolbar">
<strong id="bridge-title">少了哪一个格子，就把版本差当成了规模差？</strong>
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
<figure class="diagram" id="bridge-full" title="先沿斜线比，再沿横线比"><img src="assets/bridge.svg" width="480" height="406" alt="旧环境下 4 格与 16 格为 3.00、2.50，新环境为 3.10、2.60。同环境降 0.50，斜比只降 0.40。" /></figure>
<p><strong>先沿斜线比，再沿横线比</strong>这是另一张假设对照表。行表示日期和环境的组合，列才是规模。你要比较规模，应该沿哪个方向读？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bridge-1" title="1 / 4　周一只做小训练"><img src="assets/bridge-1.svg" width="480" height="406" alt="旧环境仅测 4 格，损失 3.00。" /></figure>
<p><strong>周一只做小训练</strong>只知道一个格子，不能知道扩大预算能省多少损失。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bridge-2" title="2 / 4　周五环境也换了"><img src="assets/bridge-2.svg" width="480" height="406" alt="新环境只测 16 格，损失 2.60。斜向差为负 0.40。" /></figure>
<p><strong>周五环境也换了</strong>两个格子一减，日期、环境和规模一起变了。先别把这 0.40 全算到规模头上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bridge-3" title="3 / 4　把小训练带过周五"><img src="assets/bridge-3.svg" width="480" height="406" alt="补入新环境 4 格读数 3.10。同一规模跨环境增加 0.10。" /></figure>
<p><strong>把小训练带过周五</strong>有了桥接配置，周五内就能对比 3.10 和 2.60。降幅其实是 0.50。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bridge-4" title="4 / 4　让两行都齐全"><img src="assets/bridge-4.svg" width="480" height="406" alt="旧环境补入 16 格读数 2.50。两行均向右下降 0.50。" /></figure>
<p><strong>让两行都齐全</strong>这组数里两行降幅相同。只补一个桥接点时，不能断定环境对大小模型的影响相同；还需交叉对照。</p>
</div>
</div>
</form>

在同一硬件、软件、精度和数据版本里分块，能交错就交错，能随机安排就别总按从小到大排。调度有限制时记下日期和变动，留一组共同配置。这个对照能暴露环境差异，不能再凭它断言是哪个内核造成的。

## 4. 先定输赢的尺子，再看新点

假如两个预测分别为 2 和 4，读数都比预测高 0.1。你觉得错得一样多吗？若按损失单位付代价，确实一样。若承诺“相对误差不超过 3%”，第一个失败，第二个通过。这里相对误差用**预测值**作分母。

<form class="rag-reel" id="error-ruler" tabindex="-1" aria-labelledby="error-ruler-title">
<div class="rag-toolbar">
<strong id="error-ruler-title">同样多错 0.1，为什么一项罚了近四倍？</strong>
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
<figure class="diagram" id="error-ruler-full" title="先比长度，再比面积"><img src="assets/error-ruler.svg" width="480" height="406" alt="两行绝对偏差都为 0.1，相对偏差为 5% 和 2.5%，对数残差平方之比约 3.90。" /></figure>
<p><strong>先比长度，再比面积</strong>每步只比较同一帧的两行。改用另一把尺时，刻度一起换。方块的边长是偏差，面积才是平方代价。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="error-ruler-1" title="1 / 4　原尺度一样长"><img src="assets/error-ruler-1.svg" width="480" height="406" alt="2 到 2.1 与 4 到 4.1 的绝对差都为 0.1。" /></figure>
<p><strong>原尺度一样长</strong>两条线同长，平方也都是 0.01。不给额外权重，这两项对原尺度平方和贡献相等。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="error-ruler-2" title="2 / 4　除以各自预测值"><img src="assets/error-ruler-2.svg" width="480" height="406" alt="两条线变成 0.05 与 0.025，第一条长一倍。" /></figure>
<p><strong>除以各自预测值</strong>0.1 对 2 是 5%，对 4 是 2.5%。原来的等长，换成比例就不相等了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="error-ruler-3" title="3 / 4　把比例换成对数差"><img src="assets/error-ruler-3.svg" width="480" height="406" alt="自然对数差分别约 0.04879 与 0.02469。橙色刻度留在原相对偏差的位置。" /></figure>
<p><strong>把比例换成对数差</strong>先算观测除以预测，再取自然对数。两条线都比刚才的比例稍短；橙色刻度帮你对齐差别。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="error-ruler-4" title="4 / 4　让偏差各自长成正方形"><img src="assets/error-ruler-4.svg" width="480" height="406" alt="边长按对数差缩放，两块面积约为 0.002380 和 0.000610。" /></figure>
<p><strong>让偏差各自长成正方形</strong>第一条边约为另一条的 1.98 倍，面积比约 3.90。选择拟合目标时，也就选了更不愿意犯哪类错。</p>
</div>
</div>
</form>

<details>
<summary>原尺度、对数尺度和扣下限后的对数分别在罚什么？</summary>

原尺度最小化 $\sum_i (y_i-f_i)^2$。对数尺度要求两者为正，最小化 $\sum_i(\log y_i-\log f_i)^2$。当 $|y_i-f_i|\ll f_i$ 时，

$$
\log y_i-\log f_i=\log\left(1+\frac{y_i-f_i}{f_i}\right)\approx\frac{y_i-f_i}{f_i}.
$$

若改成 $\log(y-c)$，必须有 $y>c$，对 $c$ 的导数是 $-1/(y-c)$，临近下限时微小改动就被放大。预测项同样要在定义域内。要估原尺度均值时也不能想当然地把平均对数直接取指数。

若各点精度不同，有方差依据时可考虑加权；一次训练不能可靠给出该配置的方差。鲁棒损失能限制极端值的影响，不能识别数据损坏、真实失稳或新机制。对照 [L09 资料里的鲁棒惩罚](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=huber-turn)。

</details>

### 揭开 16 格：假设读数是 2.45

先锁住甲乙。规定这次只检查两条**固定预测**：偏离实际终点超过 0.10 就记一次失败。试着先在纸上给它们打分。若谁也没过，不自动选较近的那一个。

<form class="rag-reel" id="refit" tabindex="-1" aria-labelledby="refit-title">
<div class="rag-toolbar">
<strong id="refit-title">读数没变，怎么从“错了 0.05”变成“完全正确”？</strong>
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
<figure class="diagram" id="refit-full" title="虚线旁的点，是考题还是例题？"><img src="assets/refit.svg" width="480" height="406" alt="16 格读数 2.45，甲误差负 0.05，乙为正 0.20。让第三条线通过这个点后，它对该点的残差变零。" /></figure>
<p><strong>虚线旁的点，是考题还是例题？</strong>纵轴只放大 16 格附近。绿色横线是新读数，浅色带为上下各 0.10。对照左边的两次事先预测和右边的事后结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="refit-1" title="1 / 4　预测先落笔"><img src="assets/refit-1.svg" width="480" height="406" alt="16 格甲预测 2.50，乙预测 2.25，还没放入新读数。" /></figure>
<p><strong>预测先落笔</strong>两者相差 0.25。此时改哪条线都得说明理由，不能等看过答案再声称早就如此预测。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="refit-2" title="2 / 4　把考题揭开"><img src="assets/refit-2.svg" width="480" height="406" alt="加入 2.45 的实测假设与 2.35 到 2.55 的容差带。" /></figure>
<p><strong>把考题揭开</strong>甲落在带内，乙落在带外。这个门槛只是事先约定的判分规则，不是显著性检验。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="refit-3" title="3 / 4　从预测画到读数"><img src="assets/refit-3.svg" width="480" height="406" alt="甲向下 0.05，乙向上 0.20。" /></figure>
<p><strong>从预测画到读数</strong>按读数减预测，甲是负，乙是正。平方后为 0.0025 和 0.04。甲这一次更准，不等于它的下限已被证实。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="refit-4" title="4 / 4　拿考题重新定下限"><img src="assets/refit-4.svg" width="480" height="406" alt="右边新增一个正好落在 2.45 的紫点，连接到作为输入的绿色读数。" /></figure>
<p><strong>拿考题重新定下限</strong>用 2.45 反算下限，第三条线就能命中全部三点。它还没有交过一份独立答卷。64 格继续封存。</p>
</div>
</div>
</form>

<details>
<summary>不靠求解器，怎样让第三条线也完全正确？</summary>

沿用前两点约束，$f(16)=c+(3-c)^2/(4-c)=2+1/(4-c)$。给它填入 2.45，就得到 $c=16/9$，保留率 $q=0.55$。再走一步是 $2.45-0.55\times(3-2.45)=2.1475$。三点零残差只是用三个数定了三个参数，不能拿来估计独立预测误差。

这是插值演示，**不是说含噪点都应当强行穿过**。真实非线性最小二乘一般需要迭代。用不同合理初值、合适的参数尺度和约束比较最终目标值、边界解与外推；数值上可能不收敛，也可能停在局部极小。求解成功、参数可辨、预测可靠是三道不同的关。

</details>

### 残差该按什么顺序摆？

**残差是读数减预测**，正号表示实际损失比预测高。对未参与拟合的点，更准确的名字是预测误差。把下面六个偏差当作另一组诊断样本，横坐标换两次，先别给曲线加新项。

<form class="rag-reel" id="residual" tabindex="-1" aria-labelledby="residual-title">
<div class="rag-toolbar">
<strong id="residual-title">同六个偏差，谁把点分成了两层？</strong>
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
<figure class="diagram" id="residual-full" title="先看零线两边，再看同一列"><img src="assets/residual.svg" width="480" height="406" alt="三个预算下旧版偏差为 −0.04、−0.02、0，新版为 0.06、0.08、0.10。每档新旧差都是 0.10。" /></figure>
<p><strong>先看零线两边，再看同一列</strong>零线以上表示低估了损失。观察同一对点向左、向右移动，判断变化与规模有关，还是与版本有关。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="residual-1" title="1 / 4　先按预算堆在一起"><img src="assets/residual-1.svg" width="480" height="406" alt="预算 1、4、16 的每一列都有上下两个点。" /></figure>
<p><strong>先按预算堆在一起</strong>往右两排都略高。只看大预算那一对，很容易想再给曲线添一个弯。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="residual-2" title="2 / 4　按实际先后排开"><img src="assets/residual-2.svg" width="480" height="406" alt="六点按先旧后三新排成一行，在第 3 和第 4 次之间有跳变。" /></figure>
<p><strong>按实际先后排开</strong>每版内部都按 1、4、16 的顺序。第 4 次重新从小预算起步，偏差却比第 3 次还高。先检查那天改了什么。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="residual-3" title="3 / 4　给同一版本连线"><img src="assets/residual-3.svg" width="480" height="406" alt="先后三点分别连成两条短线，版本交界处画出断口。" /></figure>
<p><strong>给同一版本连线</strong>同一版本内每一档升 0.02。中间跨版本的一跳不能简单外推成时间趋势，因为预算也重置了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="residual-4" title="4 / 4　回到同档做差"><img src="assets/residual-4.svg" width="480" height="406" alt="两版回到同一预算列，三条竖线都跨 0.10。" /></figure>
<p><strong>回到同档做差</strong>两种效应可以同时存在。先核对评估版本，再看同版内那点上升在新规模上是否重现。六点本身不能定因果。</p>
</div>
</div>
</form>

| 另把残差对着什么画 | 先找什么 | 接着查什么 |
| --- | --- | --- |
| 对数计算量、数据参数比 | 大端持续为正、某一比例反复偏离 | 曲率、容量和交互、计数漂移、失稳 |
| 预测损失 | 散布开成漏斗 | 方差随水平变化，权重或变换是否合适 |
| 执行顺序、硬件和版本 | 跳变、渐变 | 数据、内核或评估协议切换 |
| 家族、是否已衰减 | 一家总偏向同侧，稳定段与收尾分成两排 | 组内相关、把不同阶段当成相同终点 |

共同趋势很强时，$R^2$ 很高也可能错在最贵的地方。没看出结构不等于结构不存在；小样本的直方图尤其容易误导。正态性只是一些区间算法的假设。先查记录，再让新增项在没见过的规模证明价值。发散没有可比终点，另报失败和代价，别删掉或硬填一个正常损失。[L11 47:23–49:21：直线尽头的叉](#/c/stanford-cs336-2026/lec/lec11?v=draft&section=p41)

## 5. 用哪一类陌生点考它？

拿 4 格当考题，允许见过 1 和 16 格，和只看 1、4 格去猜 16 格，难度不同。再把数据配方全换掉，又是另一张试卷。图中每个小块代表一个**完整的独立训练家族**，不拆分支。

<form class="rag-reel" id="split" tabindex="-1" aria-labelledby="split-title">
<div class="rag-toolbar">
<strong id="split-title">同一张表，移动遮挡板就换了问题</strong>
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
<figure class="diagram" id="split-full" title="先决定哪一边是未来"><img src="assets/split.svg" width="480" height="406" alt="四列是预算。前两行分别留中间一格和下一档，后两行合看，留出整条新配方。" /></figure>
<p><strong>先决定哪一边是未来</strong>浅蓝是拟合，橙格是拿来考的，灰格不用。特别看 16 格：一旦用它选过下限，它还能再当独立考题吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-1" title="1 / 4　把中间一格遮住"><img src="assets/split-1.svg" width="480" height="406" alt="旧配方遮住 4，拟合能看 1 和 16。" /></figure>
<p><strong>把中间一格遮住</strong>这是附近插值的一例。随机留出独立组时，若左右都有近邻，表现好不能证明右边界以外也好。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-2" title="2 / 4　把遮挡板移到右边"><img src="assets/split-2.svg" width="480" height="406" alt="只给旧配方的 1 和 4，检验 16。" /></figure>
<p><strong>把遮挡板移到右边</strong>这才像第一次跨尺度预测。甲和乙原来的判分用的是这次切法。误差还要和跨了几倍一起报。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-3" title="3 / 4　再向前走一档"><img src="assets/split-3.svg" width="480" height="406" alt="旧配方的 16 纳入开发，新的考题移到 64。" /></figure>
<p><strong>再向前走一档</strong>16 格帮我们选了线，身份已经变了。要再审计，就拿更远的未见档；图示是留出计划，并未得到 64 格读数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="split-4" title="4 / 4　保持预算，整行换配方"><img src="assets/split-4.svg" width="480" height="406" alt="1、4、16 三列里，旧配方用于拟合，新配方统一留出。" /></figure>
<p><strong>保持预算，整行换配方</strong>若换混合比例或调度以后失败，首先说明原条件下的规律不能直接搬过去。不能据此宣布所有幂律都错了。</p>
</div>
</div>
</form>

要隔离“换配方”和“走更远”，别只在新配方上跑最大一档。还要防另一种混用：A3 的公开合成数据和正式训练接口返回的读数不属于同一总体，不能拼成一张验证表。[L09 59:21–60:11：只看左下角](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p44) · [70:29–70:54：外推跟着配方走](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=recipe-warning)

## 6. “我很有把握”是对平均曲线，还是对下一次训练？

假设有人在甲的 16 格预测 2.50 旁边写了“上下约 0.02”。你能用它保证下一次训练会落在 2.48 到 2.52 之间吗？先问这四个问题：

- **评估抽样**：换一批文档，平均损失动多少？相邻词元有联系，不能拿词元总数当独立样本数。
- **训练随机性**：换初始化、数据顺序和随机算子，换一条轨迹会动多少？
- **估计误差**：只拿有限几组训练来定参数，平均曲线的位置有多不稳？
- **结构和分布**：换个同样解释旧点的下限，改配方，或换部署人群，连要估的那条线会不会都变了？

<form class="rag-reel" id="mean-next" tabindex="-1" aria-labelledby="mean-next-title">
<div class="rag-toolbar">
<strong id="mean-next-title">把“平均线的位置”和“下一次读数”分开画</strong>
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
<figure class="diagram" id="mean-next-full" title="一根窄线不能回答三个问题"><img src="assets/mean-next.svg" width="480" height="406" alt="甲的均值和单次预测的正态近似半宽分别为 0.0196 和 0.0438；乙的中心在 2.25，不在这两条线里。" /></figure>
<p><strong>一根窄线不能回答三个问题</strong>这里重新站在揭开 16 格以前。只用假设的标准差说明区别，没从两个旧点估计波动。横轴一直是损失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mean-next-1" title="1 / 4　只估平均曲线"><img src="assets/mean-next-1.svg" width="480" height="406" alt="中心为 2.50，均值标准差 0.01，对应半宽 0.0196。" /></figure>
<p><strong>只估平均曲线</strong>假定甲的形状正确。反复换一批拟合用的独立训练，估出的均值会在真均值附近波动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mean-next-2" title="2 / 4　新训练自己还会动"><img src="assets/mean-next-2.svg" width="480" height="406" alt="另画出以同一中心示意的新训练噪声，标准差 0.02，单计半宽 0.0392。" /></figure>
<p><strong>新训练自己还会动</strong>即使有人直接告诉你真均值，下一次读数也不会钉在上面。第二行先单独画这部分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mean-next-3" title="3 / 4　合并两份独立误差"><img src="assets/mean-next-3.svg" width="480" height="406" alt="第三条合成半宽约 0.0438，比前两条都宽。" /></figure>
<p><strong>合并两份独立误差</strong>独立时先加方差再开方，不把两段长度直接相加。这个场景里，单次读数比平均曲线更难预测。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mean-next-4" title="4 / 4　再把乙的中心放进来"><img src="assets/mean-next-4.svg" width="480" height="406" alt="在左侧加入 2.25，与甲中心相差 0.25，超出甲的单次预测带。" /></figure>
<p><strong>再把乙的中心放进来</strong>换一个允许的形状，中心就移出去了。甲的误差条没有自动替你计算“根本不该选甲”的风险。</p>
</div>
</div>
</form>

<details>
<summary>为什么半宽是 0.0438？何时不能这样加？</summary>

固定输入，设 $Y_{\rm new}=f+\varepsilon_{\rm new}$，新噪声与均值估计 $\widehat f$ 独立、均值为零。形状正确，估计偏差可忽略时，

$$
\operatorname{Var}(Y_{\rm new}-\widehat f)
=\operatorname{Var}(\widehat f)+\sigma_{\rm new}^2.
$$

这里 $\sqrt{0.01^2+0.02^2}\approx0.02236$。仅为演示，按已知标准差、误差近似正态取 1.96 倍，得双侧约 95% 的半宽 $0.0438$，而均值一项是 $0.0196$。共享训练前缀或评估文本时可能要计协方差；偏差、选模和未知结构误差也不在这道加法里。非线性回归软件给的区间通常只是近似。

</details>

### 想用已有试验估波动，该把谁放回抽签袋？

每个家族跑两种收尾 P、Q。要估计“看完平均损失再选一种”的波动，就得让**选择也参与重来**。先猜下表里如果抽到两次甲家，赢家会不会变。这里甲家、乙家、丙家只给独立起跑编号，与开头两条曲线无关。

<form class="rag-reel" id="resample" tabindex="-1" aria-labelledby="resample-title">
<div class="rag-toolbar">
<strong id="resample-title">整行抽签，别把配对的两个结果拆散</strong>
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
<figure class="diagram" id="resample-full" title="三张签，每张带着两个数"><img src="assets/resample.svg" width="480" height="406" alt="三家 P、Q 均值 2.50、2.49。重抽甲甲乙时 P 占优，丙丙乙时 Q 占优。" /></figure>
<p><strong>三张签，每张带着两个数</strong>颜色代表起跑家族，抽到某一家就把两列一起抄过来。允许同一张签多次出现。观察哪一列平均值更小。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="resample-1" title="1 / 4　先在原表里选一次"><img src="assets/resample-1.svg" width="480" height="406" alt="按甲乙丙各一行，P 平均 2.50，Q 平均 2.49。" /></figure>
<p><strong>先在原表里选一次</strong>两列只差 0.01。如果后面一律宣布 Q 获胜，就跳过了选择本身带来的波动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="resample-2" title="2 / 4　抽到甲、甲、乙"><img src="assets/resample-2.svg" width="480" height="406" alt="两条箭头从甲分出，乙占第三行，丙缺席。两列均值约 2.433 和 2.457。" /></figure>
<p><strong>抽到甲、甲、乙</strong>甲家的 P 比 Q 低 0.05。它出现两次，这轮选 P。第二个甲只是重用记录，并非新增一次独立训练。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="resample-3" title="3 / 4　另一次抽到丙、丙、乙"><img src="assets/resample-3.svg" width="480" height="406" alt="两条箭头改从丙分出，均值约 2.567 和 2.523。" /></figure>
<p><strong>另一次抽到丙、丙、乙</strong>现在换成丙家出现两次。赢家又成了 Q。每次重抽要重做与原流程一致的筛选和拟合。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="resample-4" title="4 / 4　把两次选择放到数轴上"><img src="assets/resample-4.svg" width="480" height="406" alt="两次 P 减 Q 的差约为 −0.0233、正 0.0433，分处零线两边。" /></figure>
<p><strong>把两次选择放到数轴上</strong>这里只展示两次可能的结果，不能把它们各占一次说成胜率各半。独立家族太少，重采样也很不稳。</p>
</div>
</div>
</form>

这叫自助重采样（bootstrap）。若有独立性可辩护的验证文档或文本块，就按文档或块抽；比较模型时保留配对，同一硬件或数据版本的分块也要按设计保留。它不能抽出从没见过的失稳机制，更不能替代换下限、换函数和换留出方式。

### 指数只差 0.03，真值得争吗？

<form class="rag-reel" id="distance" tabindex="-1" aria-labelledby="distance-title">
<div class="rag-toolbar">
<strong id="distance-title">把同一个指数误差送到更远处</strong>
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
<figure class="diagram" id="distance-full" title="从同一枚起点向两边张开"><img src="assets/distance.svg" width="480" height="406" alt="超额损失的两个预测倍率从 1 分开，到外推千倍时为 0.813 和 1.230。" /></figure>
<p><strong>从同一枚起点向两边张开</strong>只看高出下限的部分。以原预测为 1，蓝线把指数调大 0.03，橙线调小 0.03；横轴每一步都乘十。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="distance-1" title="1 / 4　在起点对齐"><img src="assets/distance-1.svg" width="480" height="406" alt="相对规模 1 时，两个倍率都为 1。" /></figure>
<p><strong>在起点对齐</strong>约定在这一个点校准系数。只看这里，指数差多少也读不出来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="distance-2" title="2 / 4　向外走十倍"><img src="assets/distance-2.svg" width="480" height="406" alt="相对规模 10 时，倍率约为 0.933 和 1.072。" /></figure>
<p><strong>向外走十倍</strong>指数更大，余量衰减更快，所以蓝点在下面。上下偏离并不严格对称。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="distance-3" title="3 / 4　再走十倍"><img src="assets/distance-3.svg" width="480" height="406" alt="相对规模 100 时，倍率约为 0.871 和 1.148。" /></figure>
<p><strong>再走十倍</strong>相同的指数差继续乘上去。上一档看起来很小的分歧，已经明显张开。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="distance-4" title="4 / 4　到起点的一千倍"><img src="assets/distance-4.svg" width="480" height="406" alt="相对规模 1000 时，上下倍率约为 1.230 和 0.813。" /></figure>
<p><strong>到起点的一千倍</strong>这里说的是余量，不是总损失。若原预测为 2 加 0.1，把余量乘 1.230，总量只从 2.1 到 2.123。</p>
</div>
</div>
</form>

<details>
<summary>为什么要同时写外推倍数、原损失与超额损失？</summary>

固定下限和起点，超额项按 $r^{-\alpha}$ 变化，其中 $r$ 是相对规模。指数改变 $\Delta\alpha$ 后，新旧超额项之比为 $r^{-\Delta\alpha}=\exp(-\Delta\alpha\log r)$。1000 倍时 $1000^{\pm0.03}\approx1.230,0.813$。若连下限也变，就连“超额”所减的数都不同了。

</details>

[L09 72:17–74:21：指数的小差别会走到哪里](#/c/stanford-cs336-2026/lec/lec09?v=draft&section=p53) · [不同预算下把指数差放大](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=budget-power)

## 7. 找错最低点，要付多大代价？

在同一张 64 格账单内，改用稍大模型、稍少数据。假如最低点的位置很不稳，是否非得再测一批？先说能容忍损失多升一点。**后悔值**就是所选方案比该情景下可选的最佳方案多付的代价，越小越好。

<form class="rag-reel" id="valley" tabindex="-1" aria-labelledby="valley-title">
<div class="rag-toolbar">
<strong id="valley-title">同样走偏一格，代价为什么差四倍？</strong>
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
<figure class="diagram" id="valley-full" title="把允许多付的 0.04 画成一条线"><img src="assets/valley.svg" width="480" height="406" alt="平谷允许离中心 2 格，尖谷只允许 1 格。偏离 1.5 格的方案在平谷内、在尖谷外。" /></figure>
<p><strong>把允许多付的 0.04 画成一条线</strong>横轴是对数模型规模相对最佳点的位置，纵轴只画多出的损失。找两条曲线和横线的交点，不必先知道最低损失是多少。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="valley-1" title="1 / 4　从平谷底沿右侧走"><img src="assets/valley-1.svg" width="480" height="406" alt="平谷向右一格，多付 0.01。" /></figure>
<p><strong>从平谷底沿右侧走</strong>这条曲线的代价是偏移量平方乘 0.01。向右一格、向左一格一样贵。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="valley-2" title="2 / 4　让容差线横切平谷"><img src="assets/valley-2.svg" width="480" height="406" alt="加上 0.04 的水平线，与平谷交于负 2 和正 2。" /></figure>
<p><strong>让容差线横切平谷</strong>把可接受的横段标出来。极小点没钉得很准，旁边却有许多便宜、稳定的候选。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="valley-3" title="3 / 4　换成四倍的曲率系数"><img src="assets/valley-3.svg" width="480" height="406" alt="尖谷在负 1 和正 1 已达到 0.04，近优横段减半。" /></figure>
<p><strong>换成四倍的曲率系数</strong>同一条容差线，现在只够往两边各走一格。最好先补能分辨谷底附近候选的试验。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="valley-4" title="4 / 4　把同一个候选放上去"><img src="assets/valley-4.svg" width="480" height="406" alt="偏移 1.5 格时，两条曲线上分别多付 0.0225、0.09。" /></figure>
<p><strong>把同一个候选放上去</strong>若这台模型更容易部署，平谷里可以接受，尖谷里就要重新权衡。最低点挪了多少不等于实际损失升了多少。</p>
</div>
</div>
</form>

<details>
<summary>近优区间和后悔上界，需要什么前提？</summary>

若局部 $L(z)=L_*+a(z-z_*)^2$、$a>0$，允许多付 $\delta\ge0$，则 $|z-z_*|\le\sqrt{\delta/a}$。图中 $\delta=0.04$，$a$ 分别为 0.01、0.04。只在这个局部近似有效的范围内使用它。

更一般地，若**所有可选方案**的预测代价和真实代价都相差至多 $\varepsilon$，按预测选最小的 $\hat z$，真实最优是 $z_*$，则

$$
L(\hat z)\le\widehat L(\hat z)+\varepsilon
\le\widehat L(z_*)+\varepsilon\le L(z_*)+2\varepsilon.
$$

所以后悔至多 $2\varepsilon$。只知道平均误差小，或者只在被选中的点有区间，都不够。两项预测差**大于** $2\varepsilon$ 时，这个统一误差界才足以保证严格顺序不反转。

</details>

<form class="rag-reel" id="guard" tabindex="-1" aria-labelledby="guard-title">
<div class="rag-toolbar">
<strong id="guard-title">两份误差同时朝坏方向走，胜负还能反转吗？</strong>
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
<figure class="diagram" id="guard-full" title="让两端各走 0.04"><img src="assets/guard.svg" width="480" height="406" alt="两个代价预测 2.00 和 2.06，分别误差不超过 0.04 时，真实顺序可能反转；第二项移至 2.10 后区间分开。" /></figure>
<p><strong>让两端各走 0.04</strong>横轴是总费用折成的损失，越左越好。这个小例假定两项都真的有硬误差界，不把回归标准误当保证。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="guard-1" title="1 / 4　先照预测选左边"><img src="assets/guard-1.svg" width="480" height="406" alt="蓝点为 2.00，橙点为 2.06，相差 0.06。" /></figure>
<p><strong>先照预测选左边</strong>两者相差比单项上限 0.04 还大。只看这一句，似乎蓝色稳赢。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="guard-2" title="2 / 4　两端都留出误差"><img src="assets/guard-2.svg" width="480" height="406" alt="两段可能范围是 1.96 到 2.04、2.02 到 2.10，中间重叠 0.02。" /></figure>
<p><strong>两端都留出误差</strong>别只让一个点动。两者一起朝对方走，差距最多缩小 0.08。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="guard-3" title="3 / 4　让两个点走到相反端点"><img src="assets/guard-3.svg" width="480" height="406" alt="蓝点走到 2.04，橙点走到 2.02，顺序反转。" /></figure>
<p><strong>让两个点走到相反端点</strong>选蓝色会后悔 0.02，恰是这一对在给定误差范围内能反转的最大差额。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="guard-4" title="4 / 4　把橙色预测推到 2.10"><img src="assets/guard-4.svg" width="480" height="406" alt="蓝色可能范围仍到 2.04，橙色最左只到 2.06，留下 0.02 空隙。" /></figure>
<p><strong>把橙色预测推到 2.10</strong>预测差成了 0.10，大于 0.08，顺序才得到保证。若恰好相差 0.08，仍可能打平。</p>
</div>
</div>
</form>

### 回到开场：换，还是不换？

若信任 16 格这次判分，甲过、乙不过，甲预测 64 格仍要 2.25，按质量就不换。若你担心这一次读数含噪，**暂时仍把甲、乙都列为可能情景**，又不愿编一个胜率，可以比较两种决定各自最坏会后悔多少。下面只比较这两种情景，不把它们当作所有可能的真相。

<form class="rag-reel" id="regret" tabindex="-1" aria-labelledby="regret-title">
<div class="rag-toolbar">
<strong id="regret-title">把每种情景里更便宜的那个扣掉</strong>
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
<figure class="diagram" id="regret-full" title="看的是选错多付多少，不是总损失"><img src="assets/regret.svg" width="480" height="406" alt="不计额外代价，换的最大后悔为 0.25，留为 0.3125。若换要多付 0.05，二者变成 0.30 和 0.2625。" /></figure>
<p><strong>看的是选错多付多少，不是总损失</strong>每行先找出该情景里的最佳行动，再从另一项减掉它。短竖线代表零，多出来的长度才是后悔。旧方案固定为 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="regret-1" title="1 / 4　如果甲对"><img src="assets/regret-1.svg" width="480" height="406" alt="甲情景下，换为 2.25，留为 2，换多付 0.25，留不后悔。" /></figure>
<p><strong>如果甲对</strong>甲的世界里留最好。把 2 从两项都减掉，换这一列就留下一段 0.25。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="regret-2" title="2 / 4　如果乙对"><img src="assets/regret-2.svg" width="480" height="406" alt="新增乙这一行，换为 1.6875，留为 2，留多付 0.3125。" /></figure>
<p><strong>如果乙对</strong>乙的世界里换最好。这次要扣掉的是 1.6875，不是沿用上一行的 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="regret-3" title="3 / 4　竖着找每列最长的一段"><img src="assets/regret-3.svg" width="480" height="406" alt="两列最大后悔分别为 0.25 和 0.3125，前者较小。" /></figure>
<p><strong>竖着找每列最长的一段</strong>若目标是让最坏的后悔尽量小，而且额外费用暂不计，就选换。这既不是平均损失最小，也不是说乙更可信。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="regret-4" title="4 / 4　让换方案每次多付 0.05"><img src="assets/regret-4.svg" width="480" height="406" alt="甲行换的后悔加长到 0.30，乙行留的后悔缩短到 0.2625。" /></figure>
<p><strong>让换方案每次多付 0.05</strong>新方案在两个情景里都变贵。它落后时差距变大，领先时优势缩小。比较最长的一段，现在选留。</p>
</div>
</div>
</form>

<details>
<summary>额外代价加到多少，最坏后悔的选择恰好反转？</summary>

把新方案多出来的训练和服务成本按事先同意的兑换率折成损失 $t\ge0$，旧方案代价仍是 2。换的最大后悔为 $0.25+t$，留的为 $\max(0,0.3125-t)$。令两者相同得 $t=0.03125$，此时都为 0.28125；低于它选换，高于它选留。若没有可信兑换率，分别列服务量、延迟硬限制和总成本，不把它们强塞进损失。

这里的情景分析不是 95% 置信区间。关心最坏**总损失**、最坏**后悔**或有概率权重的**期望损失**，可能作出不同决定。若把其他下限也列入，最坏情景还得重算。

</details>

所以开场的 **16 格买到的是一次辨别机会，不是 64 格的保证**。问题是两条固定均值曲线谁更准、能分辨 0.25 时，花在 16 格；要先估 4 格处重跑的波动，就选重复；要区分模型和数据，就得离开原路径。若允许的所有情景本来就导向同一行动，没必要为指数的最后一位花钱。[L11：网格最低点和可接受范围](#/c/stanford-cs336-2026/lec/lec11?v=notes&section=grid-valley) · [L09：把服务开销加在后面](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=lifetime)

<details>
<summary>把建议写给下一位决策者：哪些证据不能省？</summary>

- **观测**：每次训练的配置、日期、资源口径、数据版本、调度终点、家族关系、实际读数、失败和花费。不要只留冠军。
- **建模**：估计对象、候选形状、误差尺度、权重、约束、初值、排除点与理由。标记异常和决定删除是两件事。
- **预测**：已见范围、目标距离、残差按哪些轴检查过、整家族和整档留出的表现、换下限有多敏感、哪些不确定性没算。
- **决策**：近优集合、部署条件、能让排序反转的误差和价格。分清纸上预测、新点验证和已执行的正式训练。

最后试着反驳自己：去掉最大一档预测得回来吗？换下限呢？同家族隔开以后呢？比例和衰减阶段有没有集中的偏差？给基线相同调参资源、把等计算改成等时长，选择还一样吗？

</details>

## 8. 合上答案，重新安排那笔钱

<details>
<summary>固定数据参数比做了一百个点，能分开估两个方向吗？</summary>

不能。增加的是同一路径的密度，不是一个新的方向。固定一个量改变另一个，或者把结论限制为原路径。[在图上补一枚空心点](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=design-and-holdout)。

</details>

<details>
<summary>旧点残差都为零，能任选甲乙来预测吗？16 格用过后呢？</summary>

不能。到 64 格，一个是 2.25，另一个是 1.6875。若用 16 格选线或改下限，该点不再是新模型的独立检验。[重放那次改判](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=refit)。

</details>

<details>
<summary>一百个 WSD 收尾随机分两堆，足以检验新训练吗？</summary>

若只有少数共享主干，不够。先按家族隔开，再按问题留出规模档或配方。配对比较用共享前缀有利，估新起点风险却要另有独立家族。

</details>

<details>
<summary>验证词元增加十倍，所有误差都会缩到原来的约三成吗？</summary>

只有相应独立同分布、有限方差等条件成立，样本均值标准误才随样本数按平方根缩小。相邻词元往往相关；换初始化的波动、下限的歧义和分布漂移都不会自动消失。

</details>

<details>
<summary>残差弯了，第一步是加一个平方项吗？</summary>

先查计数、版本、调度终点和共享关系。排除混淆后，再看新项能否改善真正关心的留出预测。看见弯曲不等于知道哪一个因子使它弯。

</details>

<details>
<summary>最低点变来变去就没法选吗？能只看 0.04 的单项误差吗？</summary>

先看近优范围和选错代价。平谷里可能有许多可行配置；两项各能错 0.04 时，预测差 0.06 仍可能翻转。再看成本是否会越过自己的决策边界。[两种情景下各多付多少](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=regret)。

</details>

## 来源与阅读范围

- Tatsunori Hashimoto，Stanford CS336 Spring 2026，[L09 Scaling Laws](https://www.youtube.com/watch?v=Q15rhEWZPQ4) 与 [L11 Scaling Laws](https://www.youtube.com/watch?v=vTfEyOyzV9E)。课堂链接按英文字幕中的讲述主题取整到秒，并非幻灯片切换时间；L09 53:51.940 起的提问末尾有听辨缺口，见原讲译稿。未核音。Chinchilla 三种方法的论文导读在 [L09 课程资料](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=trace-min)。
- NIST/SEMATECH，*e-Handbook of Statistical Methods*，[§4.1.4.2 Nonlinear Least Squares Regression](https://www.itl.nist.gov/div898/handbook/pmd/section1/pmd142.htm)：非线性最小二乘、渐近形状、初值和局部极小、离群点与近似区间；[§5.2.4 Are the model residuals well-behaved?](https://www.itl.nist.gov/div898/handbook/pri/section2/pri24.htm)：残差分布、执行次序、拟合值和因子水平。该节开头用预测减观测，这里反过来；上下方向随之对调。两节为编者补充，采用 2026-11-15 留存的网页正文，不复制原图或翻译整页。
- 两条曲线、所有小表、截断规则、重采样和后悔推导均为教学例。没有使用作业观测、训练接口或模型测量，也不把假设情景当作论文结论。
