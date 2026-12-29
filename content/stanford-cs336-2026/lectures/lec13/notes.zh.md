---
source: Percy Liang · Stanford CS336 · Spring 2026 · L13 Data (Sources, Datasets)
video: Stanford Online · -qm0ln33G24 · 82:01
license: 讲解、工单情境、数字算例与分步图为本站自拟。项目与作品的使用条件分别核对。
status: 算例是配方推算，不是训练实测。课堂时间按英文字幕定位，画面与疑词见中文译稿。
---

# 模型明明读过这篇维修手册，为什么还是答错了？

一支小组给维修助手备了 **1 亿 token** 的材料，训练记录却写着 **1.2 亿 token**。助手能背出这句话：「校准时要对照参考温度。」你再问，参考温度是 40 度时，旧传感器显示多少？它答不上来。

同事建议再读一遍。先别急。**如果手册那张表在进入训练前就丢了列名，多读一遍能补回来吗？**

把这次训练倒着查。从模型实际读过多少，查到能抽的材料有多少，再找回网页上那一行。下面的维修站、数字和图都是同一个自拟例子；一块积木代表多少，会在图上标明。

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

## 1. 多读的两千万，究竟读了什么？

维修站有三库：普通网页、精选百科和代码。都已按约定范围去重，使用同一种分词器，库之间先按不重叠计算。墙上写着「五、三、二」，意思是按**实际送入模型的 token** 分总预算，不是按文章数抽签。猜一下，哪一库得读超过一遍？

<form class="rag-reel" id="budget" tabindex="-1" aria-labelledby="budget-title">
<div class="rag-toolbar">
<strong id="budget-title">把 1.2 亿分到三库</strong>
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
<figure class="diagram" id="budget-full" title="把 1.2 亿分到三库"><img src="assets/diagrams/budget.svg" width="500" height="390" alt="上排浅色是能抽的库存，下排深色是计划读入量，单位万 token。百科的库存条最短，读入条却排第二。点播放，按同一把尺量三次。" /></figure>
<p><strong>别把总平均套在每一库上</strong>上排浅色是能抽的库存，下排深色是计划读入量，单位万 token。百科的库存条最短，读入条却排第二。点播放，按同一把尺量三次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="budget-1" title="1 / 4　先量库存"><img src="assets/diagrams/budget-1.svg" width="500" height="390" alt="网页 6,000 万，百科 1,000 万，代码 3,000 万。合计 1 亿。空的下排等着分配，先别给每库都乘 1.2。" /></figure>
<p><strong>先量库存</strong>网页 6,000 万，百科 1,000 万，代码 3,000 万。合计 1 亿。空的下排等着分配，先别给每库都乘 1.2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="budget-2" title="2 / 4　一半给网页"><img src="assets/diagrams/budget-2.svg" width="500" height="390" alt="12,000 万的半数是 6,000 万。网页两条一样长，账面刚够一遍；这只是总量相等。" /></figure>
<p><strong>一半给网页</strong>12,000 万的半数是 6,000 万。网页两条一样长，账面刚够一遍；这只是总量相等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="budget-3" title="3 / 4　三成给百科"><img src="assets/diagrams/budget-3.svg" width="500" height="390" alt="分到 3,600 万，超过原来 1,000 万的 3 倍。把深条按库存长度切开，得到 3 个整段和 0.6 段。" /></figure>
<p><strong>三成给百科</strong>分到 3,600 万，超过原来 1,000 万的 3 倍。把深条按库存长度切开，得到 3 个整段和 0.6 段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="budget-4" title="4 / 4　两成给代码"><img src="assets/diagrams/budget-4.svg" width="500" height="390" alt="代码分到 2,400 万，是库存的 0.8。三项加回去正好 12,000 万。多读的一部分来自重复，不是凭空多出新资料。" /></figure>
<p><strong>两成给代码</strong>代码分到 2,400 万，是库存的 0.8。三项加回去正好 12,000 万。多读的一部分来自重复，不是凭空多出新资料。</p>
</div>
</div>
</form>

| 库 | 可用库存（万 token） | 预算份额 | 计划读入（万 token） | 读入 ÷ 库存 |
| --- | ---: | ---: | ---: | ---: |
| 网页 | 6,000 | 50% | 6,000 | 1.0 |
| 百科 | 1,000 | 30% | 3,600 | 3.6 |
| 代码 | 3,000 | 20% | 2,400 | 0.8 |

单看总数，读入量只比库存多 2,000 万。可百科一库就超出 2,600 万，代码那边还差 600 万才到一遍。**一个库的重复，被另一个库的未用足抵掉了一部分。** 如果同一网页还出现在百科里，连「一亿独立库存」这个前提也得重查。

<details><summary>把账本写成式子：怎样从权重算平均暴露？</summary>

用 $s$ 表示库，$N_s$ 是这个库可采样位置的总数，$T$ 是总消费预算，$w_s$ 是分给它的 token 权重。要求权重非负、和为 1；有正预算的库要有库存。

$$
\sum_s w_s=1,\qquad T_s=T w_s,\qquad e_s=\frac{T_s}{N_s}.
$$

若把库中每个位置被读的次数列出来，次数的和是 $T_s$，均值就是 $e_s$。这条算术等式不要求均匀抽样；要把均值当成任意指定位置的预期次数，才需要相应的均匀性。若按随机权重抽，表中 $T_s$ 是计划或期望值，实际各批次的量还要另计。

这里的「独立」限于去重后可数的位置，不是说所有 token 取值都不同，更不是说各篇统计独立。假设没有额外边界符、填充和被屏蔽的位置；真实系统要说明哪些位置参与损失，哪些只作上下文，分子分母采用同一口径。

</details>

[课堂 69:35–69:55：两轮怎么算](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=epochs)　[资料：Gopher 只消耗总池的一小部分，为什么仍要逐库算](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=gopher-mix)

## 2. 平均 3.6 遍，能保证读过那张表吗？

把百科等分成十包，每包一百万 token，校准表在第十包。现在给你 36 张领料单，每次领一整包。**能不能交出一张完全漏掉第十包、同时又没超预算的记录？**

<form class="rag-reel" id="laps" tabindex="-1" aria-labelledby="laps-title">
<div class="rag-toolbar">
<strong id="laps-title">同样领走 36 包，第十包出现几次？</strong>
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
<figure class="diagram" id="laps-full" title="同样领走 36 包，第十包出现几次？"><img src="assets/diagrams/laps.svg" width="500" height="390" alt="每列是一包，向上叠一格表示又被领了一次。甲按顺序走，乙只取前六包。两栏总量一样，最右侧完全不同。" /></figure>
<p><strong>两张记录，核对最右一列</strong>每列是一包，向上叠一格表示又被领了一次。甲按顺序走，乙只取前六包。两栏总量一样，最右侧完全不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="laps-1" title="1 / 4　先把材料编号"><img src="assets/diagrams/laps-1.svg" width="500" height="390" alt="十包是可选的位置，不是已经读过的记录。红框标出第十包；如果它一直是空的，校准表就没进去。" /></figure>
<p><strong>先把材料编号</strong>十包是可选的位置，不是已经读过的记录。红框标出第十包；如果它一直是空的，校准表就没进去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="laps-2" title="2 / 4　甲先走三整轮"><img src="assets/diagrams/laps-2.svg" width="500" height="390" alt="每一包都被领了三次，已用 30 张领料单。第十包也在其中，但还剩 6 张。" /></figure>
<p><strong>甲先走三整轮</strong>每一包都被领了三次，已用 30 张领料单。第十包也在其中，但还剩 6 张。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="laps-3" title="3 / 4　剩下六张给前六包"><img src="assets/diagrams/laps-3.svg" width="500" height="390" alt="甲合计 36 包，前六列各四格，后四列各三格。第十包有三次机会被读到。" /></figure>
<p><strong>剩下六张给前六包</strong>甲合计 36 包，前六列各四格，后四列各三格。第十包有三次机会被读到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="laps-4" title="4 / 4　乙只在前六包循环"><img src="assets/diagrams/laps-4.svg" width="500" height="390" alt="乙把前六包各读六遍，合计仍是 36 包。后四包一次也没有。平均 3.6 不变，覆盖从十包降为六包。" /></figure>
<p><strong>乙只在前六包循环</strong>乙把前六包各读六遍，合计仍是 36 包。后四包一次也没有。平均 3.6 不变，覆盖从十包降为六包。</p>
</div>
</div>
</form>

甲是先遍历再补抽的例子。乙故意只顾热门主题，用来说明预算本身没有覆盖保证。即便改成完全均匀的独立抽签，只要每次抽完放回去，也仍可能漏掉第十包。

<details><summary>如果真的是均匀、有放回地抽 36 次，会漏掉多少？</summary>

每次错过指定一包的概率是 $9/10$。独立抽 36 次都错过它，概率是 $(9/10)^{36}\approx 2.25\%$。把十包各自“没被抽过”的概率相加，期望漏掉约 0.225 包，期望覆盖约 9.775 包。前者不是「至少漏一包的概率」，后者也不是某一次真的见到了小数包。

若每轮洗牌后不放回地走完十包，再开下一轮，第一轮结束时就已覆盖全部。两种抽法不能只报同一个均值。

</details>

**先查哪张日志？** 查实际读入的包和位置。若第十包从没有进过训练，下一步改采样；要是已经出现过，就沿着它的编号向上找。不能从模型答错反推它肯定没见过。

## 3. 找回同一个地址，等于找回同一份原文吗？

保存的快照里有张维修手册。在线地址今天仍能打开，但网站已经把旧传感器换成了新版。你现在读到「40 → 41」，并不能证明当时拿到的那一版也写着 41。更麻烦的是，维修站还有一家镜像站，地址不同，内容却一字不差。

先在一张能数清的小地图上试。下面六个候选页只是维修站的局部，不拿它们推算整个网络。A 是入口，B 是手册，C 要认证，D 是动态面板，E 没有被入口链接，F 是 B 的镜像。

<form class="rag-reel" id="frontier" tabindex="-1" aria-labelledby="frontier-title">
<div class="rag-toolbar">
<strong id="frontier-title">六个页面，网页库里能找回几份不同正文？</strong>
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
<figure class="diagram" id="frontier-full" title="六个页面，网页库里能找回几份不同正文？"><img src="assets/diagrams/frontier.svg" width="500" height="390" alt="A、B、F 都取得可读正文，C 停在访问边界，D 只有应用外壳，E 从未被发现。最后把 F 与 B 合并，留下两份不同正文。" /></figure>
<p><strong>沿连线数，不要按圆圈数</strong>A、B、F 都取得可读正文，C 停在访问边界，D 只有应用外壳，E 从未被发现。最后把 F 与 B 合并，留下两份不同正文。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="frontier-1" title="1 / 4　先把候选页放在地图上"><img src="assets/diagrams/frontier-1.svg" width="500" height="390" alt="从 A 出发，知道它有四条外链。E 也真实存在，但没有从这里通往它的边。这是发现缺失。" /></figure>
<p><strong>先把候选页放在地图上</strong>从 A 出发，知道它有四条外链。E 也真实存在，但没有从这里通往它的边。这是发现缺失。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="frontier-2" title="2 / 4　沿链接尝试取回"><img src="assets/diagrams/frontier-2.svg" width="500" height="390" alt="发现 A、B、C、D、F。C 要身份验证，按约定停下；得到 A、B、D、F 四份响应。能发现不代表能取得。" /></figure>
<p><strong>沿链接尝试取回</strong>发现 A、B、C、D、F。C 要身份验证，按约定停下；得到 A、B、D、F 四份响应。能发现不代表能取得。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="frontier-3" title="3 / 4　打开响应看内容"><img src="assets/diagrams/frontier-3.svg" width="500" height="390" alt="D 只有加载框，读数要在交互后才出现。已有响应却没有目标内容。能抽到正文的只剩 A、B、F。" /></figure>
<p><strong>打开响应看内容</strong>D 只有加载框，读数要在交互后才出现。已有响应却没有目标内容。能抽到正文的只剩 A、B、F。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="frontier-4" title="4 / 4　对照两个地址的正文"><img src="assets/diagrams/frontier-4.svg" width="500" height="390" alt="B 和 F 留下相同正文，按这次的规则合成一份，并保留两个出处。三份有正文的响应只贡献两份不同文本。" /></figure>
<p><strong>对照两个地址的正文</strong>B 和 F 留下相同正文，按这次的规则合成一份，并保留两个出处。三份有正文的响应只贡献两份不同文本。</p>
</div>
</div>
</form>

这样分开，才知道该把时间花在哪里。E 需要别的合规发现线索；C 的条件不允许就停；D 要查是否有可用的官方导出。换更强的正文分类器不能替你解决这三件事。重访更频繁还能多出历史版本或纯粹的重复，须记录日期和重访策略。

| 缺失发生在哪一层 | 能拿出什么证据 | 不能据此断言什么 |
| --- | --- | --- |
| 没发现 | 种子、队列和收录范围 | 队列没有就代表网页不存在 |
| 没取得 | 访问依据、状态、响应与限流记录 | 爬到了同一域名就包含站里所有页面 |
| 没保留 | 快照正文、抽取前后差异、截断标记 | 分数低的抽取文本原来就没有表格 |
| 没读入 | 采样、切块、掩码与批次计数 | 清单里有这一页就会被用于损失 |

[课堂 04:36–07:34：服务不是静态文件](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=live)　[资料：拿真实的索引勘误查“记录在，正文不在”](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=missing-file)

### 从一条错答回溯，而不是从网站名猜测

第十包确实被甲读过。打开当时的抽取结果，才看到一串 `20 40 21 43`。这是四个温度，还是两对？怎样配？先把自己认为的两行写下来。

<form class="rag-reel" id="pairs" tabindex="-1" aria-labelledby="pairs-title">
<div class="rag-toolbar">
<strong id="pairs-title">数字一项都没少，配对却可以全错</strong>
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
<figure class="diagram" id="pairs-full" title="数字一项都没少，配对却可以全错"><img src="assets/diagrams/pairs.svg" width="500" height="390" alt="原表把 20 配给 21，把 40 配给 43。若先读完左列才读右列，再硬把相邻两个数配成一行，40 就跑到读数那一栏去了。" /></figure>
<p><strong>读表要看横向关系</strong>原表把 20 配给 21，把 40 配给 43。若先读完左列才读右列，再硬把相邻两个数配成一行，40 就跑到读数那一栏去了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pairs-1" title="1 / 4　找到抓到的表"><img src="assets/diagrams/pairs-1.svg" width="500" height="390" alt="按两行看，参考温度在左，传感器读数在右。第二行问 40，答案就是 43。" /></figure>
<p><strong>找到抓到的表</strong>按两行看，参考温度在左，传感器读数在右。第二行问 40，答案就是 43。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pairs-2" title="2 / 4　坏抽取器沿列走"><img src="assets/diagrams/pairs-2.svg" width="500" height="390" alt="它先写下两个参考温度，再写两个读数，没有留下换列标记。四个数都在，只有分组信息消失了。" /></figure>
<p><strong>坏抽取器沿列走</strong>它先写下两个参考温度，再写两个读数，没有留下换列标记。四个数都在，只有分组信息消失了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pairs-3" title="3 / 4　下游猜错分组"><img src="assets/diagrams/pairs-3.svg" width="500" height="390" alt="每两个相邻数字当一行，得到 20 对 40、21 对 43。现在连以 40 开始的行都没有，重复这条串也没用。" /></figure>
<p><strong>下游猜错分组</strong>每两个相邻数字当一行，得到 20 对 40、21 对 43。现在连以 40 开始的行都没有，重复这条串也没用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pairs-4" title="4 / 4　回到原表重新抽"><img src="assets/diagrams/pairs-4.svg" width="500" height="390" alt="这回沿行取值，把列义和行界一起留下。40 与 43 回到同一行，才有资格继续检查它是否入库、是否被读到。" /></figure>
<p><strong>回到原表重新抽</strong>这回沿行取值，把列义和行界一起留下。40 与 43 回到同一行，才有资格继续检查它是否入库、是否被读到。</p>
</div>
</div>
</form>

**错在抽取，就回到能看到结构的记录。** 只剩一条纯文本时，两个不同的表完全可能被压成同一串数字；多一个「像不像好文章」分数也不能唯一恢复。能重新抽取，前提是还保有可用且包含目标结构的原始响应。如果响应本来就截断了，办法又得换。

[课堂 35:00–36:08：比较两种输入](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=formats)　[资料：响应头、内容块和纯文本到底差在哪里](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=block)

### 代码库里也有同一种错

维修站把数值转换的小程序也改了。有人提交一行 `− 3`，评审说「只适用于高温档」。如果只保留差异片段，模型在哪儿看到「高温档」？

<form class="rag-reel" id="context-cut" tabindex="-1" aria-labelledby="context-cut-title">
<div class="rag-toolbar">
<strong id="context-cut-title">一行补丁，三种上下文</strong>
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
<figure class="diagram" id="context-cut-full" title="一行补丁，三种上下文"><img src="assets/diagrams/context-cut.svg" width="500" height="390" alt="原始结构中，修改和评审都指向高温分支。把它们排成一条序列要保留这种关系；不能把减 3 写成适用于所有读数的通则。" /></figure>
<p><strong>先读条件，再读改动，再看评审</strong>原始结构中，修改和评审都指向高温分支。把它们排成一条序列要保留这种关系；不能把减 3 写成适用于所有读数的通则。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="context-cut-1" title="1 / 4　只有修改"><img src="assets/diagrams/context-cut-1.svg" width="500" height="390" alt="看见补丁把减 1 改成减 3。单独看这条修改，不知道它改的是哪个档位。" /></figure>
<p><strong>只有修改</strong>看见补丁把减 1 改成减 3。单独看这条修改，不知道它改的是哪个档位。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="context-cut-2" title="2 / 4　加回周围的分支"><img src="assets/diagrams/context-cut-2.svg" width="500" height="390" alt="低温档读到 21，减 1 得 20；高温档读到 43，减 3 得 40。两个分支不能合成一个固定偏移量。" /></figure>
<p><strong>加回周围的分支</strong>低温档读到 21，减 1 得 20；高温档读到 43，减 3 得 40。两个分支不能合成一个固定偏移量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="context-cut-3" title="3 / 4　再接评审"><img src="assets/diagrams/context-cut-3.svg" width="500" height="390" alt="一条评论连到高温分支的那次改动。记录提交和差异块的对应关系，才知道评审针对哪里。" /></figure>
<p><strong>再接评审</strong>一条评论连到高温分支的那次改动。记录提交和差异块的对应关系，才知道评审针对哪里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="context-cut-4" title="4 / 4　排成模型要读的顺序"><img src="assets/diagrams/context-cut-4.svg" width="500" height="390" alt="先给高温条件，再给差异，最后给评审。若预算只留尾部，就会删掉最前面的条件，回复虽然还在，所指却不清楚了。" /></figure>
<p><strong>排成模型要读的顺序</strong>先给高温条件，再给差异，最后给评审。若预算只留尾部，就会删掉最前面的条件，回复虽然还在，所指却不清楚了。</p>
</div>
</div>
</form>

这叫把结构**线性化**。预算有限时，不妨先问「这几行是回答当前问题的必要条件吗」，再决定保留几行。例子只描述两个点的自拟查表逻辑，不是传感器的校准算法。

[课堂 73:32–74:44：PR 的文件、差异块和评论](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=review)　[资料：按长度切块会丢掉哪一截](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=pack)

## 4. 既然手册很好，为什么还不能直接打包？

维修站发现 F 的转载页和 B 的手册完全相同。F 的页脚写了允许分享，汇总网站又标着开放。这条线索够不够让我们公开发布其中的原表？

<form class="rag-reel" id="authority" tabindex="-1" aria-labelledby="authority-title">
<div class="rag-toolbar">
<strong id="authority-title">从集合往回找，哪一段缺了依据？</strong>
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
<figure class="diagram" id="authority-full" title="从集合往回找，哪一段缺了依据？"><img src="assets/diagrams/authority.svg" width="500" height="390" alt="上面是资料的流向，下面是目前找到的依据。转载者把内容送进集合，集合也能交给团队，但作者是否准许这次转载和后续用途还没核实。" /></figure>
<p><strong>地址能连通，授权未必连通</strong>上面是资料的流向，下面是目前找到的依据。转载者把内容送进集合，集合也能交给团队，但作者是否准许这次转载和后续用途还没核实。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="authority-1" title="1 / 4　认出作品是谁的"><img src="assets/diagrams/authority-1.svg" width="500" height="390" alt="先定位作者和具体版本。能读到手册，说明手上有内容；单凭内容还没看见允许哪种使用。" /></figure>
<p><strong>认出作品是谁的</strong>先定位作者和具体版本。能读到手册，说明手上有内容；单凭内容还没看见允许哪种使用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="authority-2" title="2 / 4　出现一份转载"><img src="assets/diagrams/authority-2.svg" width="500" height="390" alt="镜像站挂出开放标记。它和原表相同，只解决内容比对；授权这一条仍是虚线。" /></figure>
<p><strong>出现一份转载</strong>镜像站挂出开放标记。它和原表相同，只解决内容比对；授权这一条仍是虚线。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="authority-3" title="3 / 4　集合也给了许可"><img src="assets/diagrams/authority-3.svg" width="500" height="390" alt="集合自己的条款回答集合层面的问题。它没有补上作者到转载者之间缺失的依据。" /></figure>
<p><strong>集合也给了许可</strong>集合自己的条款回答集合层面的问题。它没有补上作者到转载者之间缺失的依据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="authority-4" title="4 / 4　团队要公开原表"><img src="assets/diagrams/authority-4.svg" width="500" height="390" alt="先把待发布对象定位到那张表。若项目要求每篇都有可核授权，证据断在上游就暂缓纳入，不是给材料贴上违法的判决。" /></figure>
<p><strong>团队要公开原表</strong>先把待发布对象定位到那张表。若项目要求每篇都有可核授权，证据断在上游就暂缓纳入，不是给材料贴上违法的判决。</p>
</div>
</div>
</form>

这里有四个独立问题：能否按这种方式取得？谁有权许可这件作品？复制、转换、训练各有什么依据？最后交出去的是代码、集合、单篇作品、权重还是生成文字？**同一内容的哈希相同，只说明字节相同；不证明转载有权，也不证明读数正确。**

<details><summary>工程记录怎样容纳许可变化、个人信息和不确定性？</summary>

- 留存取得日期、作品版本、对应许可文本及授予者，写明待核用途。时间变了，新来的内容与先前的快照应分别核对。不要把服务条款、爬虫规则、作品权利视作同一项。
- 原页面有维修人电话，即使获准使用表，也要另行处理个人信息。只报告检测器覆盖了哪些形式、删改了什么、抽了哪些样本复核；没命中不等于没有。敏感内容不必进入公开日志。
- 权利约束辨别对象：论文采用 CC BY，不等于随文讨论的语料、上游作品和处理软件一并采用它。CC 授权有不同条件，也不是公有领域。美国版权期限不能简化成统一 75 年；合理使用要结合用途与性质、作品性质、所用部分的数量与重要性、市场影响。不存在一条通用安全字数线。
- 这些是确定核查范围的提示，不是法律意见。对具体案件、期限、过去授予的持续效力，不从课堂举例直接下判断。

</details>

[课堂 21:12–27:35：为什么不能只量文字重合](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=fair)　[30:31–32:12：旧版许可的追问](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=ask-time)　[76:29–78:36：从集合查回单篇](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=collection)

## 5. 两库都保留一半？先看是哪一半

回到网页库。为了测试筛子，从待处理材料里各拿 100 篇技术说明和 100 篇维修问答。这是一个**审查小样**，不拿它推算整库的 6,000 万 token。筛子偏爱完整长句。说明书通常得分不错，可「E7 报错，换哪根线？」这样的短问句怎么办？

<form class="rag-reel" id="keep" tabindex="-1" aria-labelledby="keep-title">
<div class="rag-toolbar">
<strong id="keep-title">通过 100 篇，哪类变成了少数？</strong>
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
<figure class="diagram" id="keep-full" title="通过 100 篇，哪类变成了少数？"><img src="assets/diagrams/keep.svg" width="500" height="390" alt="每格十篇。上面两行一开始一样长，筛完留下八格说明、两格问答。对半的是整体保留率，不是两个类别的保留率。" /></figure>
<p><strong>总数对了，比例变了</strong>每格十篇。上面两行一开始一样长，筛完留下八格说明、两格问答。对半的是整体保留率，不是两个类别的保留率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-1" title="1 / 4　各抽一百篇"><img src="assets/diagrams/keep-1.svg" width="500" height="390" alt="两类一开始各占一半。先按文章数比较，不把字节数或 token 数混进来。" /></figure>
<p><strong>各抽一百篇</strong>两类一开始各占一半。先按文章数比较，不把字节数或 token 数混进来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-2" title="2 / 4　说明留下八格"><img src="assets/diagrams/keep-2.svg" width="500" height="390" alt="保留八十篇，删掉二十篇。浅空格仍标着原始位置，方便回头抽检删掉的材料。" /></figure>
<p><strong>说明留下八格</strong>保留八十篇，删掉二十篇。浅空格仍标着原始位置，方便回头抽检删掉的材料。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-3" title="3 / 4　问答只留两格"><img src="assets/diagrams/keep-3.svg" width="500" height="390" alt="保留二十篇，另八十篇落在删除侧。两类平均下来，确实只剩一半。" /></figure>
<p><strong>问答只留两格</strong>保留二十篇，另八十篇落在删除侧。两类平均下来，确实只剩一半。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-4" title="4 / 4　把留下的格子并排"><img src="assets/diagrams/keep-4.svg" width="500" height="390" alt="输出十格里八格是说明，说明从输入的 50% 变成输出的 80%。总保留率看不出这件事。" /></figure>
<p><strong>把留下的格子并排</strong>输出十格里八格是说明，说明从输入的 50% 变成输出的 80%。总保留率看不出这件事。</p>
</div>
</div>
</form>

这不必然是坏结果。想训写手册的助手，可能正合适；想帮人根据报错排障，就得看短问答里删掉了多少有用的例子。只抽看留下的那一边，可以观察漏放，却估不了好材料被误删的程度。应该把四格都抽看：两类文体，各自的留下与删掉。

同一页还可以分别问：结构是否完整、语言是否识别正确、领域是否合用、取得和使用是否有依据、有没有个人信息、有没有需要结合语境处理的有害内容。**一个分数最多代答它被训练来回答的问题。** 百科式语气、社区认可、教育价值，都可能有用，没一项独自等于事实正确。只用规则同样有偏好，比如删掉花括号就很容易误伤代码。

[课堂 46:50–49:29：借外链和百科当信号](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=webtext)　[63:26–64:37：同一流程里的不同分类器](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=dolma-filter)

### 两道门，能把通过率直接相乘吗？

只取刚才那 100 篇问答，换一对用于诊断的判据。假定文字不变。单独检查，60 篇通过语言门，50 篇通过质量门。有人说一起就剩 30 篇。可我们已经知道有一种可能，**只有 20 篇能过两关**。怎样排出这样的表？

<form class="rag-reel" id="intersection" tabindex="-1" aria-labelledby="intersection-title">
<div class="rag-toolbar">
<strong id="intersection-title">两个边际数，不能决定交集</strong>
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
<figure class="diagram" id="intersection-full" title="两个边际数，不能决定交集"><img src="assets/diagrams/intersection.svg" width="500" height="390" alt="四块分别是两关都过 20、只过语言 40、只过质量 30、都不过 10。每个小格十篇。顺着同一行看，第一关过后第二关的分母变了。" /></figure>
<p><strong>看左上角，不要乘两条边</strong>四块分别是两关都过 20、只过语言 40、只过质量 30、都不过 10。每个小格十篇。顺着同一行看，第一关过后第二关的分母变了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="intersection-1" title="1 / 4　先量语言"><img src="assets/diagrams/intersection-1.svg" width="500" height="390" alt="上排六格过语言，下排四格没过，总共十格。此刻还不知道每排会再分成几块。" /></figure>
<p><strong>先量语言</strong>上排六格过语言，下排四格没过，总共十格。此刻还不知道每排会再分成几块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="intersection-2" title="2 / 4　再把每排按质量分开"><img src="assets/diagrams/intersection-2.svg" width="500" height="390" alt="上排两格也过质量，另四格没过。下排有三格过质量，一格没过。单看质量仍有五格通过。" /></figure>
<p><strong>再把每排按质量分开</strong>上排两格也过质量，另四格没过。下排有三格过质量，一格没过。单看质量仍有五格通过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="intersection-3" title="3 / 4　只看语言通过的六格"><img src="assets/diagrams/intersection-3.svg" width="500" height="390" alt="这六格里能再过质量的仅两格，条件通过率是三分之一，不是全体的二分之一。" /></figure>
<p><strong>只看语言通过的六格</strong>这六格里能再过质量的仅两格，条件通过率是三分之一，不是全体的二分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="intersection-4" title="4 / 4　留下两关交集"><img src="assets/diagrams/intersection-4.svg" width="500" height="390" alt="最终两格，即 20 篇。倒过来先过质量，五格里面会留下这同样两格，第二步的比例变成五分之二。" /></figure>
<p><strong>留下两关交集</strong>最终两格，即 20 篇。倒过来先过质量，五格里面会留下这同样两格，第二步的比例变成五分之二。</p>
</div>
</div>
</form>

<details><summary>完整推导：为什么 20 合法？最多、最少又是多少？</summary>

语言通过记作 $L$，质量通过记作 $Q$。按顺序审查，

$$
P(L\cap Q)=P(L)P(Q\mid L)=0.6\times\frac{20}{60}=0.2.
$$

反过来是 $0.5\times20/50=0.2$。用 $0.6\times0.5$ 要有独立性依据。单凭两道门分别通过 60、50，交集不会超过较小的 50；两组合起来最多盖住 100 篇，重合至少 $60+50-100=10$ 篇。10 到 50 都有可能。

</details>

### 那把两个步骤调换，什么时候会真的改变结果？

两个判据都只问原文「是或否」，交换后还是同一个交集，只变了成本和每一步的分母。可如果有一步会选代表呢？试试下面这对近重复。同一张表，老版本缺列名，新版本有列名。去重规则设为每组只保留先来者。

<form class="rag-reel" id="switch" tabindex="-1" aria-labelledby="switch-title">
<div class="rag-toolbar">
<strong id="switch-title">先去重，还是先查列名？</strong>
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
<figure class="diagram" id="switch-full" title="先去重，还是先查列名？"><img src="assets/diagrams/switch.svg" width="500" height="390" alt="先去重的一路留下旧版，随后又因为没列名被删，结果为空。先查列名的一路把新版留下，去重时仍有一份可用。" /></figure>
<p><strong>同一对输入，两个出口</strong>先去重的一路留下旧版，随后又因为没列名被删，结果为空。先查列名的一路把新版留下，去重时仍有一份可用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="switch-1" title="1 / 4　按到达顺序排队"><img src="assets/diagrams/switch-1.svg" width="500" height="390" alt="旧版在前，新版在后。两条都在同一近重复组，只有新版带列名。" /></figure>
<p><strong>按到达顺序排队</strong>旧版在前，新版在后。两条都在同一近重复组，只有新版带列名。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="switch-2" title="2 / 4　上路先选代表"><img src="assets/diagrams/switch-2.svg" width="500" height="390" alt="按先来者当代表，旧版占了名额。新版在这一步就没了，下一关无法把它叫回来。" /></figure>
<p><strong>上路先选代表</strong>按先来者当代表，旧版占了名额。新版在这一步就没了，下一关无法把它叫回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="switch-3" title="3 / 4　下路先验结构"><img src="assets/diagrams/switch-3.svg" width="500" height="390" alt="列名检查拒绝旧版，留下新版。现在去重时，候选人只有新版。" /></figure>
<p><strong>下路先验结构</strong>列名检查拒绝旧版，留下新版。现在去重时，候选人只有新版。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="switch-4" title="4 / 4　各走完第二步"><img src="assets/diagrams/switch-4.svg" width="500" height="390" alt="上路的旧版过不了列名检查，剩零份。下路的新版独自成组，剩一份。变化来自改了候选集合，不是布尔交集不交换。" /></figure>
<p><strong>各走完第二步</strong>上路的旧版过不了列名检查，剩零份。下路的新版独自成组，剩一份。变化来自改了候选集合，不是布尔交集不交换。</p>
</div>
</div>
</form>

如果第一步删掉几行、重排表格或改写内容，第二步的输入也会变。调顺序做实验时，记录代表选择、去重单位和跨库范围。否则你分不清是阈值变了，还是本来要被打分的文本已换了一份。[资料：论文图说“全体”，哪两个子集在脚注里例外？](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=pipeline)

## 6. 为什么文档一人一半，token 却不是？

换到训练前。小组抽查了 100 篇平均长 1,000 token 的网页和 100 篇平均长 100 token 的短代码说明。现在把这两百篇完整各读一次。先猜网页会占一半、九成，还是九成九？

<form class="rag-reel" id="length" tabindex="-1" aria-labelledby="length-title">
<div class="rag-toolbar">
<strong id="length-title">抽中一篇，与占住多少位置</strong>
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
<figure class="diagram" id="length-full" title="抽中一篇，与占住多少位置"><img src="assets/diagrams/length.svg" width="500" height="390" alt="同样一百篇，一边占十万 token，另一边只占一万。若全是定长示例且每篇只保留前 100 个位置，比例才变成各半，代价是网页尾部丢失。" /></figure>
<p><strong>先数票，再量每张票有多长</strong>同样一百篇，一边占十万 token，另一边只占一万。若全是定长示例且每篇只保留前 100 个位置，比例才变成各半，代价是网页尾部丢失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-1" title="1 / 4　给两种文档同样的票数"><img src="assets/diagrams/length-1.svg" width="500" height="390" alt="两边都是一百篇。光看文档数，两者各占一半。" /></figure>
<p><strong>给两种文档同样的票数</strong>两边都是一百篇。光看文档数，两者各占一半。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-2" title="2 / 4　把每张票展开"><img src="assets/diagrams/length-2.svg" width="500" height="390" alt="这里为了看清截断效果，设网页每篇正好 1,000，短说明每篇正好 100。长篇展开是短篇的十倍。" /></figure>
<p><strong>把每张票展开</strong>这里为了看清截断效果，设网页每篇正好 1,000，短说明每篇正好 100。长篇展开是短篇的十倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-3" title="3 / 4　按完整长度拼接"><img src="assets/diagrams/length-3.svg" width="500" height="390" alt="网页贡献十万，短说明一万。十一份里有十份是网页，即约 90.9%。" /></figure>
<p><strong>按完整长度拼接</strong>网页贡献十万，短说明一万。十一份里有十份是网页，即约 90.9%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-4" title="4 / 4　换成每篇只留一百"><img src="assets/diagrams/length-4.svg" width="500" height="390" alt="网页每篇后九百个位置被截掉，合计丢九万。读入两边各一万；不能把这种“平衡”当成没有代价。" /></figure>
<p><strong>换成每篇只留一百</strong>网页每篇后九百个位置被截掉，合计丢九万。读入两边各一万；不能把这种“平衡”当成没有代价。</p>
</div>
</div>
</form>

均匀抽文档并读完整篇，长期的 token 份额会被长度加权；先做成等长块再抽，决定份额的是块的选取。**每篇截短一次和把每篇拆成许多等长块，也不相同。** 后者还可以利用第一页之后的内容。换分词器、填充方式或丢尾策略，账本都要重算。

[资料：为什么抽正文开头时允许负起点](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=window)　[再看十段拼接和丢尾](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=pack)

## 7. 已经把网页改成问答，还是同一份证据吗？

校准表修好以后，百科库收进了说明。另一个阶段又把其中的读数改写成一道题：「40 度时显示几度？」如果两个阶段各自去过重，能把这看作两处互相印证的测量吗？

<form class="rag-reel" id="data-lineage" tabindex="-1" aria-labelledby="data-lineage-title">
<div class="rag-toolbar">
<strong id="data-lineage-title">沿着每次改写，找回同一张表</strong>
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
<figure class="diagram" id="data-lineage-full" title="沿着每次改写，找回同一张表"><img src="assets/data-lineage.svg" width="500" height="390" alt="从取得版本、抽取、筛选一路向下。预训练留原文，中期训练用问答。它们表面不同，父记录却相同。独立的样本编号不是独立的事实证据。" /></figure>
<p><strong>两个训练阶段只有一个上游</strong>从取得版本、抽取、筛选一路向下。预训练留原文，中期训练用问答。它们表面不同，父记录却相同。独立的样本编号不是独立的事实证据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="data-lineage-1" title="1 / 4　固定版本"><img src="assets/diagrams/data-lineage-1.svg" width="500" height="390" alt="把取得时间、方式、内容指纹和作品依据挂到原页 d0。网页明天变化，不会把今天的输入改掉。" /></figure>
<p><strong>固定版本</strong>把取得时间、方式、内容指纹和作品依据挂到原页 d0。网页明天变化，不会把今天的输入改掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="data-lineage-2" title="2 / 4　保留抽取关系"><img src="assets/diagrams/data-lineage-2.svg" width="500" height="390" alt="d1 从 d0 抽出 40 对 43。记录工具和列名，让人能回头检查哪一步改变了读数。" /></figure>
<p><strong>保留抽取关系</strong>d1 从 d0 抽出 40 对 43。记录工具和列名，让人能回头检查哪一步改变了读数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="data-lineage-3" title="3 / 4　分成原文与问答"><img src="assets/diagrams/data-lineage-3.svg" width="500" height="390" alt="d2 直接收录，d3 是教师模型出的题。两条路径都从 d1 出发；换措辞没有增加第二次测量。" /></figure>
<p><strong>分成原文与问答</strong>d2 直接收录，d3 是教师模型出的题。两条路径都从 d1 出发；换措辞没有增加第二次测量。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="data-lineage-4" title="4 / 4　分别筛选和读入"><img src="assets/diagrams/data-lineage-4.svg" width="500" height="390" alt="问答筛过才得到 d4。两个阶段各按自己的配方读入；回溯仍汇到 d1。分阶段去重拦不住跨阶段的共同上游。" /></figure>
<p><strong>分别筛选和读入</strong>问答筛过才得到 d4。两个阶段各按自己的配方读入；回溯仍汇到 d1。分阶段去重拦不住跨阶段的共同上游。</p>
</div>
</div>
</form>

预训练常从广泛文本起步，中期强化某些能力，后训练更靠近对话、指令或环境反馈。它们可以交错，也未必各有公开检查点。某阶段用了更精的材料，不等于它一定更重要；步数、学习率、顺序、目标函数和重复都可能改变结果。

<details><summary>真要留下可用的记录，哪些字段不能丢？</summary>

1. 取得：定位信息、时间、响应状态、原始指纹、取得方式与各层使用依据。敏感证据受控存放，公开层只放合规统计。
2. 转换：父记录、抽取器和配置、保留/删除原因、脱敏与去重范围。合成样本再加教师版本、提示模板、采样设置、筛选方法。
3. 混合：每库各有多少文档、字节、去重后 token，分词器版本、来源权重、重复、裁剪、拼接和消耗量各是多少。
4. 消费：按阶段、划分和来源登记真正读入与参与损失的位置。报告能复核的范围，以及哪些环节外人没有材料核实。披露不足会限制结论，不是质量差的直接证据。

若评测题和训练问答同出一张表，还要查划分隔离，参看[第 12 讲](#/c/stanford-cs336-2026/lec/lec12?v=notes)和[配方与污染审计](#/c/stanford-cs336-2026/lec/ext13?v=notes)。

</details>

[课堂 02:18–04:36：阶段和检查点](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=stages)　[68:23–69:55：改写、造题与重复](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=rewrite)

## 8. 过滤再严一点，拿什么补回被删的部分？

现在有人要把百科门槛再提高，库存从 1,000 万缩成 500 万。网页和代码不变，还是打算用掉 1.2 亿。**更高的平均分是免费的改进吗？**

<form class="rag-reel" id="tighter" tabindex="-1" aria-labelledby="tighter-title">
<div class="rag-toolbar">
<strong id="tighter-title">同一笔预算，三种不能同时保住的条件</strong>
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
<figure class="diagram" id="tighter-full" title="同一笔预算，三种不能同时保住的条件"><img src="assets/diagrams/tighter.svg" width="500" height="390" alt="百科要 3,600 万，只剩 500 万，缺 3,100 万。若还允许把代码余下的 600 万也用掉，总缺口才缩到 2,500 万。图中每一行都是另一种选择。" /></figure>
<p><strong>短缺到底是 3,100 万还是 2,500 万？</strong>百科要 3,600 万，只剩 500 万，缺 3,100 万。若还允许把代码余下的 600 万也用掉，总缺口才缩到 2,500 万。图中每一行都是另一种选择。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tighter-1" title="1 / 4　门槛提高，库存减半"><img src="assets/diagrams/tighter-1.svg" width="500" height="390" alt="百科原来一遍有 1,000 万，现只剩 500 万。原预算 3,600 万没有跟着变短。" /></figure>
<p><strong>门槛提高，库存减半</strong>百科原来一遍有 1,000 万，现只剩 500 万。原预算 3,600 万没有跟着变短。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tighter-2" title="2 / 4　保持份额和总量"><img src="assets/diagrams/tighter-2.svg" width="500" height="390" alt="百科仍要交 3,600 万。按 500 万一段来量，平均暴露从 3.6 变成 7.2 倍。" /></figure>
<p><strong>保持份额和总量</strong>百科仍要交 3,600 万。按 500 万一段来量，平均暴露从 3.6 变成 7.2 倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tighter-3" title="3 / 4　不重复，另两库照旧"><img src="assets/diagrams/tighter-3.svg" width="500" height="390" alt="百科最多用 500 万。网页 6,000 万、代码 2,400 万仍照旧，合计只能交 8,900 万，缺 3,100 万。" /></figure>
<p><strong>不重复，另两库照旧</strong>百科最多用 500 万。网页 6,000 万、代码 2,400 万仍照旧，合计只能交 8,900 万，缺 3,100 万。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tighter-4" title="4 / 4　不重复，放宽混合比例"><img src="assets/diagrams/tighter-4.svg" width="500" height="390" alt="代码还有 600 万没用。全部用上也只到 9,500 万；要补足余下 2,500 万，仍得加材料、允许重复或调低预算。" /></figure>
<p><strong>不重复，放宽混合比例</strong>代码还有 600 万没用。全部用上也只到 9,500 万；要补足余下 2,500 万，仍得加材料、允许重复或调低预算。</p>
</div>
</div>
</form>

所以甲组调严门槛后分数变了，先问他们是多读了几遍、少训练了几步，还是让另一个库顶上。固定消费预算比较配方，和固定独立库存比较处理方法，回答的是不同问题。把模型、分词器、训练量、优化与评测协议记下来；看同一设置的对照，比把两个最终模型的排名相减更有用。

[资料：Gopher 的配比试验和逐层消融，各自固定了什么](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=ablation)　[下一讲：过滤、去重、混合与合成](#/c/stanford-cs336-2026/lec/lec14?v=notes)

## 9. 回到维修台，下一步查什么？

**甲** 有取样日志、原始表和那条错配的纯文本。**乙** 只有页面今天的样子，以及一句「训练看了 1.2 亿 token」。谁更容易决定是否值得再训一遍？

<details><summary>先给出最小诊断，再看答案</summary>

甲可以先定位错配出现在采集以后、抽取那一步。用同一快照只换抽取方法，再比较关键表格恢复率、保留量和进入训练的实际序列。乙连旧表是否被取到都不知道。两者都不能仅凭一条错答断定模型没有记住，或者断定改好抽取后一定答对。

</details>

<details><summary>再试三题：一百万页、零次命中、两个模型</summary>

- 一百万页能折算多少训练 token？不知道。先排查重访、近重复、缺页和截断，再问抽取、分词器、采样与重复。若只有一百万个索引行，甚至还没证明有同样多份可用响应。
- 联系方式检测器一次都没命中，能写「不含个人信息」吗？不能。应该写检测范围、抽查方法和观察结果。正文还可能以组合线索识别个人。
- 两个模型一个用了精选百科、一个用了网页，前者高两分，就证明百科好吗？不能。训练预算、领域匹配、评测重叠、其他训练阶段都能影响差值。先规定你要解释哪一种变化。

</details>

## 按问题回到课堂

累计分钟据字幕主题边界。片头 00:00–00:04.640、片尾 81:56.080–82:01 未覆盖；内部空隙、疑词及画面时间在译稿末尾另列。

| 讲述区间 | 带着哪个问题回去？ |
| --- | --- |
| 00:04–04:36 | [开放权重为什么还不能复做数据？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=disclose) |
| 04:36–14:20 | [动态页面、登录、爬虫规则和服务负担有什么不同？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=robots) |
| 14:20–27:35 | [思想和表达怎么分，为什么不能只数重合词？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=expression) |
| 27:35–32:12 | [诉讼讨论拆开了哪几个行为？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=anthropic) |
| 32:12–36:08 | [抓取、重访、镜像和抽取如何改变分布？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=queue) |
| 36:08–43:18 | [百科批量快照](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=dump)、[软件事件](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=events)、[论文源码](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=papers)各缺什么？ |
| 43:18–45:07 | [合成数据和大规模抓取，能否保证上游全无问题？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=ask-origin) |
| 45:07–52:44 | [BERT 的书](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=free-books)、[社区外链](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=webtext)、[CCNet](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=ccnet)、[C4](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=rules)各用什么选择？ |
| 52:44–59:40 | [GPT-3 的库间重合](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=gpt)、[The Pile 的轮数](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=pile)、[自然问答](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=answers)、[Gopher 的训练子集](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=subset) |
| 59:40–64:37 | [LLaMA 的沿袭](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=pajama)、[RefinedWeb 的发布量](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=refined)、[Dolma 表中的不同单位](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=dolma) |
| 64:37–70:55 | [模型筛选的正负例](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=eli)、[Nemotron 的改写和规模取舍](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=hq) |
| 70:55–74:44 | [代码筛选与 PR 序列](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=stack) |
| 74:44–79:29 | [CommonPile 的谨慎策略能证明什么？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=commonpile) |
| 79:29–81:56 | [为什么数据处理值得单独做实验？](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=chain) |

## 来源与延伸阅读

- Percy Liang，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 13 讲 *Data (Sources, Datasets)*，[固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_13.py)，2026 年 9 月 12 日快照。课堂与课堂当时的法律说法见[中文译稿](#/c/stanford-cs336-2026/lec/lec13?v=draft)。纠错可直接看 [PG-19 的 1919 年出版界线](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=pg)与 [LLaMA 的 2023 年论文](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=reference)。
- 美国版权局[期限说明](https://www.copyright.gov/help/faq/faq-duration.html)、[合理使用说明](https://www.copyright.gov/fair-use/)和 Creative Commons [许可类别](https://creativecommons.org/cc-licenses/)，限 2026 年 11 月 15 日留存的相应说明。不是对某次使用的合规认定。
- [本讲独立阅读：Common Crawl、WARC 格式及 Gopher](#/c/stanford-cs336-2026/lec/lec13?v=materials)。FineWeb 与 DataComp-LM 的固定论文正文集中在[第 14 讲资料](#/c/stanford-cs336-2026/lec/lec14?v=materials)。[A4 说明](#/c/stanford-cs336-2026/lab/a4-data?v=zh)与[实验指导](#/c/stanford-cs336-2026/lab/a4-data?v=guide)另列；以上例子不是作业实现或论文复现实验。
