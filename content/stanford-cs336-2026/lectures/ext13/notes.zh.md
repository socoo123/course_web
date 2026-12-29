---
source: Stanford CS336 Spring 2026 · L12–14；Penedo 等 FineWeb v2、Li 等 DataComp-LM v4。原始版本及章节见页底。
license: 两篇论文为 CC BY 4.0；此处为独立中文讲解、推导与自拟图例。数据及网页的使用条件另计。
status: 编者专题，无独立录像。四篇短文、计数和抽样均属教学假设，不是实际语料、训练或基准审计结果。
---

# 数据配方与污染审计：删过重复，模型就没见过题吗？

**四篇短文，先删一篇，再抽三次。** 负责清洗的人说：“库里已经没有重复文档。”负责查题的人说：“我在库里找到了第一题。”看训练记录的人却说：“这次根本没读到它。”谁说错了？

| 编号 | 抓取批次 | 原始文字 | 外部质量标签 |
| --- | --- | --- | --- |
| A | 早 | `maple fern lake` | 不过 |
| A′ | 晚 | `␠MAPLE␠␠fern␠lake␠` | 过 |
| B | 晚 | `maple fern stone` | 过 |
| C | 早 | `lake fern maple` | 过 |

`␠` 只把空格画出来。统一转成 ASCII 小写，去掉首尾空白，连续空白合为一格，不删标点、不改词形。每个空格隔开的词算一个教学词元，不计结束符。质量标签来自正文以外，**不能用考题给它打分**。

题一保护的连续三词是 `maple fern lake`，题二是 `river stone cedar`，图里用首字母 M F L、R S C 表示。先只认规范化后**同一篇内、同顺序、连续三词**的精确命中。手指沿着 A′ 往下走：它通过过滤，是否一定进了模型？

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

<form class="rag-reel" id="recipe-audit-contract" tabindex="-1" aria-labelledby="recipe-audit-contract-title">
<div class="rag-toolbar">
<strong id="recipe-audit-contract-title">沿 A′ 走一遍：库里有，这次就读了吗？</strong>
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
<figure class="diagram" id="recipe-audit-contract-full" title="左边做配方，右边拿题比对"><img src="assets/recipe-audit-contract.svg" width="480" height="406" alt="原料 A、A′、B、C 经过先过滤后去重，留下 A′、B、C。三次抽到 B、C、B。题一在库存中命中 A′，在这三次中没有命中。" /></figure>
<p><strong>左边做配方，右边拿题比对</strong>固定模型、分词、训练量和评分后，才能问配方改得好不好。右边另有一张题单，连到哪一层，就只能判断那一层。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="recipe-audit-contract-1" title="1 / 4　先把两条路分开"><img src="assets/recipe-audit-contract-1.svg" width="480" height="406" alt="左边四份原料，右边两道保护题；两边没有通向质量筛选的线。" /></figure>
<p><strong>先把两条路分开</strong>题单拿来比对，不能拿答案去教质量过滤器喜欢什么。先按事先给的标签判断四篇短文。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="recipe-audit-contract-2" title="2 / 4　筛掉 A，留下 A′"><img src="assets/recipe-audit-contract-2.svg" width="480" height="406" alt="左侧出现 A′、B、C 三份库存；三篇规范化全文各不同。" /></figure>
<p><strong>筛掉 A，留下 A′</strong>先删标签不过的 A，再按规范化全文去重，已经没有可删的整篇副本。注意 A′ 还在。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="recipe-audit-contract-3" title="3 / 4　从库存实际抽三次"><img src="assets/recipe-audit-contract-3.svg" width="480" height="406" alt="从 B 分出两条线，C 一条，抽取记录依次为 B、C、B，A′ 没有连线。" /></figure>
<p><strong>从库存实际抽三次</strong>允许有放回抽取。库里有三篇，模型也读了三篇次，但只读到两篇不同的文字，合计九个词元。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="recipe-audit-contract-4" title="4 / 4　把题单分别接到两层"><img src="assets/recipe-audit-contract-4.svg" width="480" height="406" alt="题一连到库存 A′，两题连到消费记录的检查结果均为零。" /></figure>
<p><strong>把题单分别接到两层</strong>库存命中 1 篇，实际消费命中 0 篇次。三个人可以都说真话。要是把中间那次换成 A′，只有哪本账会变？</p>
</div>
</div>
</form>

要问**换配方是否让成绩变好**，就得控制别的变化，观察训练和评测。要问**保护的内容有没有走进模型**，得沿着原料、改写、抽样和打包追到实际消费。前一问没有分数就答不了，后一问已经能在这张小表上试一遍。[L12 68:43–69:44：为什么现在很难知道训练与测试是否重合](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=overlap)

## 1. 把两个开关拆开，哪一步让整句消失了？

设 **F** 按最后一列过滤；**D** 按规范化全文去重，只保留最早的一份。A 与 A′ 的文字归一后相等，但标签相反。把顺序颠倒，先猜 `maple fern lake` 还能不能留下。

<form class="rag-reel" id="recipe-order" tabindex="-1" aria-labelledby="recipe-order-title">
<div class="rag-toolbar">
<strong id="recipe-order-title">四篇原料不动，只换过滤和去重的先后</strong>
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
<figure class="diagram" id="recipe-order-full" title="谁先拿到 A 和 A′ 这对副本？"><img src="assets/recipe-order.svg" width="480" height="406" alt="先过滤去重，剩 A′、B、C；先去重过滤，只剩 B、C。D 总选当时最早的代表。" /></figure>
<p><strong>谁先拿到 A 和 A′ 这对副本？</strong>蓝色 A 和 A′ 的规范化文字相同。叉号表示在这一步被删。要查一条记录的去向，请先看它在哪一步离开。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="recipe-order-1" title="1 / 4　只开过滤"><img src="assets/recipe-order-1.svg" width="480" height="406" alt="标签筛掉 A，A′、B、C 保留。" /></figure>
<p><strong>只开过滤</strong>没有任何一项根据题目决定。仅按标签删去一行，刚好拆散了那对相同正文。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="recipe-order-2" title="2 / 4　只开去重"><img src="assets/recipe-order-2.svg" width="480" height="406" alt="回到原始四篇，按时间保留 A，删去 A′，留下 A、B、C。" /></figure>
<p><strong>只开去重</strong>D 不知道哪个标签好，只知道哪条更早。它送往下一步的代表恰好是 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="recipe-order-3" title="3 / 4　先 F 后 D"><img src="assets/recipe-order-3.svg" width="480" height="406" alt="A 先被过滤掉，剩余三篇进入 D，A′ 没有竞争者。" /></figure>
<p><strong>先 F 后 D</strong>A′ 已经是这一组唯一的一篇。D 没再删除任何东西，尽管原来有两个副本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="recipe-order-4" title="4 / 4　先 D 后 F"><img src="assets/recipe-order-4.svg" width="480" height="406" alt="D 先淘汰 A′，随后 F 删除 A。两条路径的最终输出对照为三篇与两篇。" /></figure>
<p><strong>先 D 后 F</strong>同一重复组里两条路各删一份，最终整组消失。两个开关都打开，仍不足以描述一个配方。</p>
</div>
</div>
</form>

这就是**消融**要有基线、只开 F、只开 D、两个都开，还可能要分两种次序的原因。单开分别留下 3 篇，不表示一起开就必然留下 2 篇。成绩的变化同样不必相加。[对照 L14 的同文异标签例](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-order)

### 如果先过滤的模型分数更高，能说文本质量提高了吗？

<form class="rag-reel" id="compare" tabindex="-1" aria-labelledby="compare-title">
<div class="rag-toolbar">
<strong id="compare-title">给两条路各九个词元，怎样才算公平？</strong>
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
<figure class="diagram" id="compare-full" title="圈住改动，别把预算一起换掉"><img src="assets/compare.svg" width="480" height="406" alt="两配方分别保留三篇和两篇。各过一遍分别训练九词和六词；补抽到九词后，小库必须有重复。" /></figure>
<p><strong>圈住改动，别把预算一起换掉</strong>每片小格是一个词，三个成组。先猜：两个库都读一遍，和两个库都读九个词，哪一种在比较相同训练量下的配方？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="compare-1" title="1 / 4　从同一候选池分叉"><img src="assets/compare-1.svg" width="480" height="406" alt="四份共同原料进入两条不同有序处理路径，分别输出三篇和两篇。" /></figure>
<p><strong>从同一候选池分叉</strong>两路允许改变的是步骤次序。抽样规则、模型、切词和评测要预先相同，不能因为某一路输了就加大网络。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="compare-2" title="2 / 4　各自只过一遍"><img src="assets/compare-2.svg" width="480" height="406" alt="上路三块九词，下路两块六词，右端相差三个位置。" /></figure>
<p><strong>各自只过一遍</strong>独立库存不一样，读一遍就停，训练量也变了。差异里混进了多学三个词的机会。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="compare-3" title="3 / 4　同一规则补足九词"><img src="assets/compare-3.svg" width="480" height="406" alt="两边都按顺序读完再循环，各达到九词；下路 B、C、B 有一篇重读。" /></figure>
<p><strong>同一规则补足九词</strong>这是另一项对照，改用固定顺序循环。它对齐用量，不对齐独立内容量。开头的有放回抽签和这里的整轮循环不能混成一条记录。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="compare-4" title="4 / 4　再钉住批次比例"><img src="assets/compare-4.svg" width="480" height="406" alt="改成每路各取一篇晚批和两篇早批：上路 A′、C、C，下路 B、C、C。" /></figure>
<p><strong>再钉住批次比例</strong>把批次权重也固定，比较的就是相同批次比例下的差异。它有助排查机制，不能冒充不干预比例时的总效果。</p>
</div>
</div>
</form>

第四步为便于手算，晚批有多篇可用时按表中顺序取第一篇。过滤造成主题、长度、批次和重复曝光一起变化，这些可能正是它起作用的途径。重调权重是在问另一个问题。即使取样动作完全可查，也**不能从保留数量推导出模型分数**。

<details>
<summary>怎样把“换配方”的因果问题写成一个能比较的量？</summary>

固定候选总体 $U$，令配方 $r$ 的产物和抽样规则为 $D_r$。把模型、训练算法、分词与预算合记为 $C$，评测协议为 $E$，随机性为 $\xi$。此处 $C$ 是条件集合，不是短文 C。

$$
Y(r,\xi;C,E)=\operatorname{Eval}_E\!\left(\operatorname{Train}_C(D_r,\xi)\right),
$$

$$
\Delta=\mathbb E_\xi[Y(r_1,\xi;C,E)]-\mathbb E_\xi[Y(r_0,\xi;C,E)].
$$

这定义同样条件下两种**整体干预**的平均差。做实验时要让配方以外的系统差别不再随组别变化，合理随机化，保留独立重复。配对随机种子可消掉一部分起跑差别，但不同数据流不会逐步对应。只挑最高分那一轮，估的不是上式。

| 先固定什么 | 要具体到哪里 |
| --- | --- |
| 原料与干预 | 抓取版本、文件清单、范围；过滤版本和阈值、去重范围和代表、混合与重复；外部材料另设比较 |
| 模型和切词 | 架构、参数、初始化、上下文；词表版本、规范化、特殊词元、结束符和打包 |
| 训练与成本 | 优化器、学习率、批量、精度、顺序、步数、停止依据；分开记训练、抓取、清洗和搜索成本 |
| 测量与选型 | 题库快照、划分、模板、评分器、随机性、主指标；试过几套配方、失败如何记、开发与最终审计如何隔离 |

等有效训练词元不保证等墙钟时间或总成本。换了分词器，同样一千亿词元也会覆盖不同文字，不能再把分差只算给数据。反复用最终题库挑阈值，也会把搜索带来的收益算进成绩。参看 [L12 的计分范围](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=answer) 和 [抽样与独立重复](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=family)。

</details>

在 FineWeb v2 §3.1，模型为含嵌入的 1.71B，序列长 2048，用 GPT-2 分词器；同一实验的不同数据版本对齐训练量，每版取两份等量随机子集、不同初始化并比较均分。过滤消融约 28B 词元，部分去重和累计改进实验用 350B。**同一实验内部可比，不是任意两列都可相减。** [回到 L14 的等量对照](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-trial)

DataComp-LM（DCLM）v4 §3 把比较分成 400M-1x、1B-1x、3B-1x、7B-1x、7B-2x 五档。每档固定训练配方，评测分清 MMLU 五样例、22 项核心和 53 项扩展等口径。附录 C 要求用指定切词与全局洗牌，不能改训练和评测代码。过滤赛道从对应规模的池或指定抓取档案出发，可以借外部模型处理，不能把它记住的外部内容借改写塞进来；混合赛道另报可公开使用的材料、来源权重和训练量与自建池之比。[规模与预算](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-budget) · [两个赛道的界线](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-bounds)

## 2. 别只留一张成品表，沿 B 往回走

开头第 1 次和第 3 次都读了 B。只看储存的文件，B 明明只有一篇。要解释这件事，就得保存**谁从谁变来**，也就是数据谱系。下面退回开头的有放回抽签，不再用上节的循环对照。

<form class="rag-reel" id="lineage" tabindex="-1" aria-labelledby="lineage-title">
<div class="rag-toolbar">
<strong id="lineage-title">第七个词究竟来自哪个原件？</strong>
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
<figure class="diagram" id="lineage-full" title="把九个位置往回指"><img src="assets/lineage.svg" width="480" height="406" alt="九个词按三篇排为 B、C、B。第七词和第一词都由 B 的第一词派生，A′ 没被抽中。" /></figure>
<p><strong>把九个位置往回指</strong>位置从 1 开始数。若只把终点的九个词保存下来，哪两个是同一条原始记录被读了两次？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lineage-1" title="1 / 4　先保留原件身份"><img src="assets/lineage-1.svg" width="480" height="406" alt="四个原件各连向自己的规范化视图，A 和 A′ 文字归一后相等，标识仍不同。" /></figure>
<p><strong>先保留原件身份</strong>不要用清洗后的摘要覆盖原件摘要。两份网页可能只是经过空白折叠或隐私掩码后才相同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lineage-2" title="2 / 4　给删除动作留一条去路"><img src="assets/lineage-2.svg" width="480" height="406" alt="A 留下拒绝记录，A′、B、C 进入库存，B 位于中间。" /></figure>
<p><strong>给删除动作留一条去路</strong>记下哪个版本的规则为什么让 A 出局。两个一样的视图，留下来的是晚批 A′，不是早批 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lineage-3" title="3 / 4　把实际抽样接到库存"><img src="assets/lineage-3.svg" width="480" height="406" alt="从 B 向消费位置 1–3 和 7–9 分两条支路，C 对应 4–6。" /></figure>
<p><strong>把实际抽样接到库存</strong>同一份库存可以有很多可能的抽样序列。这里用的是已经写下来的三次抽取，不是把期望权重当实数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lineage-4" title="4 / 4　只追第七词和第一词"><img src="assets/lineage-4.svg" width="480" height="406" alt="消费位置 7、1 分别反向连回同一 B 的首词。" /></figure>
<p><strong>只追第七词和第一词</strong>这两个位置都是 maple。按位置数是两次，按原始记录数却只是一份。两份不同记录也可能有相同的词，不能仅靠词形反推原件。</p>
</div>
</div>
</form>

<details>
<summary>到每一站，最少要留下哪些线索？</summary>

| 所在位置 | 能让下一站追得回来的信息 |
| --- | --- |
| 原始记录 | 抓取批次与时间、来源标识、受控位置、原始摘要、使用权和访问条件；失败记录也保留 |
| 提取、规范化、隐私处理 | 转换工具、版本和参数，输入输出各自摘要，片段与父文档关系，替换或截断位置 |
| 过滤 | 分数和阈值、版本、通过或拒绝或隔离的原因、计数单位和运行失败 |
| 去重 | 用哪种视图和范围，哪些是候选边、核验边，簇编号，选代表的规则、并列处理、顺序和种子 |
| 混合与打包 | 按篇还是按词元抽，来源权重、重复、词表、结束符、拼接、切块和丢尾 |
| 训练消费 | 实际用到的分片、序列及顺序或可重建记录，曝光次数和截至哪个检查点 |

受控追踪不等于公开原文。内容摘要能帮忙核对完整性，并不保证匿名；低熵敏感字段仍可能被猜出。公开说明用合成例、聚合数或受控编号。[L13：追到相同的父记录](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=data-lineage) · [资料从哪里来和谁有权使用](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=authority)

</details>

### 同一句“保留 80%”，能填进哪一格？

四张短文等长，所以删 1 篇也删掉四分之一的词。这种巧合很危险。换成一批长短不齐的假设网页：1,000 条抓取记录中，只成功提取 900 篇。猜猜质量筛选后还能留下多少**原始可读文档**。

<form class="rag-reel" id="retention" tabindex="-1" aria-labelledby="retention-title">
<div class="rag-toolbar">
<strong id="retention-title">同一刀下去，文档条和词元条为什么不齐？</strong>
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
<figure class="diagram" id="retention-full" title="两把尺都以提取后为起点"><img src="assets/retention.svg" width="480" height="406" alt="四阶段文档 900、600、480、400，词元 100000、72000、60000、50000。质量阶段保留 80% 文档和约 83.33% 词元。" /></figure>
<p><strong>两把尺都以提取后为起点</strong>同一颜色用同一个起始分母。看条尾对齐与否，不要把下方的词元百分数写到上方的文档栏。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="retention-1" title="1 / 4　从能读到的开始"><img src="assets/retention-1.svg" width="480" height="406" alt="成功提取 900 篇、十万词元。两条都从 100% 开始。" /></figure>
<p><strong>从能读到的开始</strong>另有 100 次提取失败。按抓取记录，提取率是九成；没有读到的部分不能假定有多少词元。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="retention-2" title="2 / 4　先筛语言"><img src="assets/retention-2.svg" width="480" height="406" alt="剩 600 篇和 72000 词元，分别是起点的约 66.67% 和 72%。" /></figure>
<p><strong>先筛语言</strong>少掉三分之一的篇数，词元却没少三分之一。被删篇目的平均长度更短。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="retention-3" title="3 / 4　再筛质量"><img src="assets/retention-3.svg" width="480" height="406" alt="剩 480 篇、60000 词元。相对上一步分别为 80% 和约 83.33%。" /></figure>
<p><strong>再筛质量</strong>拿 480 除以 600 是本步保留率；拿它除以最初的 900，累计只剩约 53.33%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="retention-4" title="4 / 4　最后去重"><img src="assets/retention-4.svg" width="480" height="406" alt="剩 400 篇、50000 词元，分别是起点的约 44.44% 与 50%。" /></figure>
<p><strong>最后去重</strong>文档不到一半，词元刚好一半。若改问最初一千条抓取记录最终留下几篇，分母又要改。</p>
</div>
</div>
</form>

| 阶段 | 篇 | 词元 | 篇数相对上一步 | 篇数相对提取后 |
| --- | ---: | ---: | ---: | ---: |
| 成功提取 | 900 | 100,000 | 900/1,000 = 90% 的记录 | 100% |
| 筛语言 | 600 | 72,000 | 66.67% | 66.67% |
| 筛质量 | 480 | 60,000 | 80% | 53.33% |
| 去重 | 400 | 50,000 | 83.33% | 44.44% |

质量这一步删了 120 篇、12,000 词元，平均每篇删掉 100 词元，留下的平均每篇 125。全表用同一分词器，不计结束符。**不同列不同分母，同一列也要先问是本步还是累计。** [L13 32:12–33:41：抓取次数与不同网页](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=crawl-count) · [64:37–67:26：DCLM 的文档比例](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=pool)

<details>
<summary>什么时候可以把各步保留率乘起来？</summary>

若每步只删除、集合嵌套、计数单位不变，写阶段大小为 $N_j$，则 $r_j=N_j/N_{j-1}$，$N_k/N_0=\prod_{j=1}^{k} r_j$，前提是分母非零。用未舍入的数，$(600/900)(480/600)(400/480)=400/900$。

如果切段、合并、改写、换分词器或加结束符，比值仍可能在代数上相消，但已经不再是同一批单位一路活下来的比例。要看父子关系和增减原因。

</details>

### 两条删除原因，能直接相加吗？

<form class="rag-reel" id="reasons" tabindex="-1" aria-labelledby="reasons-title">
<div class="rag-toolbar">
<strong id="reasons-title">命中了两条规则的一篇，究竟删几次？</strong>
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
<figure class="diagram" id="reasons-full" title="先圈交集，再数后来新删了多少"><img src="assets/reasons.svg" width="480" height="406" alt="千篇中规则甲命中 200，乙命中 150，交集 100；并集 250。先删甲，乙只新增 50。" /></figure>
<p><strong>先圈交集，再数后来新删了多少</strong>每一小格代表 50 篇。两条规则先在同一千篇上独立标记，再换成按次序执行。试着数清被两次提及的那两格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reasons-1" title="1 / 4　只标甲"><img src="assets/reasons-1.svg" width="480" height="406" alt="二十格中，甲占四格，共 200 篇。" /></figure>
<p><strong>只标甲</strong>只标记，暂时不改文字、不删除。四格占原来的 20%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reasons-2" title="2 / 4　乙圈住三格"><img src="assets/reasons-2.svg" width="480" height="406" alt="乙的三格中两格同时被甲占用，重叠部分共 100 篇。" /></figure>
<p><strong>乙圈住三格</strong>乙在原始总体的命中率为 15%。甲乙的报告各自没错，直接相加却数重了两格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reasons-3" title="3 / 4　按文档只删一次"><img src="assets/reasons-3.svg" width="480" height="406" alt="合并成五格，删除 250 篇，剩下十五格。" /></figure>
<p><strong>按文档只删一次</strong>甲独有两格、共同两格、乙独有一格。这里算的是两个固定判定集合的并集。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reasons-4" title="4 / 4　按甲先乙后再数一遍"><img src="assets/reasons-4.svg" width="480" height="406" alt="先移走甲的四格，余下十六格，乙只需再移走其中一格。" /></figure>
<p><strong>按甲先乙后再数一遍</strong>乙新增 50 篇，分母是剩下的 800 篇，阶段删除率为 6.25%。它不是原始总体上的 15%。</p>
</div>
</div>
</form>

固定判定集合有 $|S\cup T|=200+150-100=250$。只删除这个并集，顺序不影响最终结果。若先改写文字或先选重复代表，后一步看到的对象会变；A 和 A′ 正是反例。[对照 FineWeb 的多规则移除率](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-union)

## 3. 说两份文字“一样”，到底在比什么？

先回答三件事：**表示**是原字节还是清洗后的文字，**单位**是篇、行还是片段，**范围**是一篇、一个站、一批抓取还是全部。A 和 A′ 的原字节不同，规范化全文相同；早晚两批分开查，又找不到这对副本。

<form class="rag-reel" id="lines" tabindex="-1" aria-labelledby="lines-title">
<div class="rag-toolbar">
<strong id="lines-title">同一行重复，删一个、删两个，还是都不删？</strong>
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
<figure class="diagram" id="lines-full" title="两份文件都含 maple fern"><img src="assets/lines.svg" width="480" height="406" alt="甲还含 river stone，乙还含 cloud cedar。文档内和跨文档整篇比较都不删除；跨篇按行可留一次或只留全局唯一行。" /></figure>
<p><strong>两份文件都含 maple fern</strong>两道横线各分出两行。先看边框罩住几份文件，再看它罩住整篇还是一行。这里是独立行例，不改开头的库存。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lines-1" title="1 / 4　各自在篇内查"><img src="assets/lines-1.svg" width="480" height="406" alt="两篇都有两行，各篇内没有重复。" /></figure>
<p><strong>各自在篇内查</strong>甲只和甲比，乙只和乙比。相同的首行还没有相遇。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lines-2" title="2 / 4　跨篇比整份文件"><img src="assets/lines-2.svg" width="480" height="406" alt="两份全文一起比较，末行不同，没有整篇副本。" /></figure>
<p><strong>跨篇比整份文件</strong>放宽了范围，却没换单位。哪怕第一行完全相同，也不会删掉整个乙。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lines-3" title="3 / 4　跨篇按行，保留首次"><img src="assets/lines-3.svg" width="480" height="406" alt="同一首行连起来，只删乙的 maple fern，乙留下 cloud cedar。" /></figure>
<p><strong>跨篇按行，保留首次</strong>这里规定甲先到。首行还留一份，两份不相同的末行都在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lines-4" title="4 / 4　换成只留全局出现一次的行"><img src="assets/lines-4.svg" width="480" height="406" alt="两篇首行都被去掉，各剩自己的末行。" /></figure>
<p><strong>换成只留全局出现一次的行</strong>同一句出现过两次，就没有哪一次算“全局只出现一次”。这种规则对反复出现的菜单行尤其不同。</p>
</div>
</div>
</form>

连续子串能发现跨行长拷贝，却会漏掉改写和不连续的摘抄。相等摘要可帮忙快速查找，严格要求文字相等时还要核对实际内容。站内比对看不到跨站镜像，跨站合并会改变保留来源与权利线索。A4 对行的约定看[实验指导 §6](#/c/stanford-cs336-2026/lab/a4-data?v=guide)，不要把教学例的“保留首次”当作业要求。

[L14 48:55–49:21：各库内部查过，还差哪一步](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=across)。训练内部减少重复和跨划分保护评测不是同一目标。若要排除保护内容，保留评测侧，处理训练侧；不能把撞上的题从试卷抽掉，再把成绩当成原基准结果。

### 词都一样，为什么相似度会是零？

回到四篇短文。把 `maple`、`fern`、`lake`、`stone` 简写成 **M、F、L、S**。先按连续两个词剪，重复出现的同一片段只算一次，得到词二元组集合。问 A 更像 B，还是词完全相同但倒序的 C？

<form class="rag-reel" id="jaccard" tabindex="-1" aria-labelledby="jaccard-title">
<div class="rag-toolbar">
<strong id="jaccard-title">只换剪法，同一对短文从 0 变 1</strong>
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
<figure class="diagram" id="jaccard-full" title="先把相邻两个词绑在一起"><img src="assets/jaccard.svg" width="480" height="406" alt="A 的二元组是 MF 与 FL；B 是 MF 与 FS；C 是 LF 与 FM。A、B 交一并三，A、C 交零并四，换成单词 A、C 交三并三。" /></figure>
<p><strong>先把相邻两个词绑在一起</strong>两字母并排表示有方向的一对相邻词。先数两边共同的种类，再数合起来的不同种类。A′ 归一后和 A 用同一行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="jaccard-1" title="1 / 4　从三词滑出两片"><img src="assets/jaccard-1.svg" width="480" height="406" alt="M F L 在左边取到 MF，窗口右移又取到 FL。" /></figure>
<p><strong>从三词滑出两片</strong>中间的 F 两次都用到了。不是把全文硬切成互不重叠的两词块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="jaccard-2" title="2 / 4　给 A 和 B 对齐"><img src="assets/jaccard-2.svg" width="480" height="406" alt="A 是 MF、FL，B 是 MF、FS，只有 MF 同时出现。" /></figure>
<p><strong>给 A 和 B 对齐</strong>合并后不同片段是 MF、FL、FS。共同一份，全部三份，相似度为 1/3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="jaccard-3" title="3 / 4　把 B 换成 C"><img src="assets/jaccard-3.svg" width="480" height="406" alt="C 的 LF、FM 与 MF、FL 都对不上，四种片段分列两侧。" /></figure>
<p><strong>把 B 换成 C</strong>反过来不是同一个二元组。这个表示下相似度为 0，尽管每个词都在另一篇里出现过。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="jaccard-4" title="4 / 4　把窗口缩到一个词"><img src="assets/jaccard-4.svg" width="480" height="406" alt="A 和 C 的三个单词 M、F、L 全部同列对齐。" /></figure>
<p><strong>把窗口缩到一个词</strong>只看词集合就完全相同。相似度从 0 到 1，不是文档改了，是你把顺序信息丢掉了。</p>
</div>
</div>
</form>

**Jaccard 相似度**就是交集大小除以并集大小：$J(S,T)=|S\cap T|/|S\cup T|$，并集必须非空。集合忽略重复次数。只有一个词时没有二元组；两个这样的空集合给出 $0/0$。先规定短文本回到全文比较、单独处理或排除并计数，不能把它们默认并成一大簇。

## 4. 不挨个比较全库，能不能先猜哪些对值得查？

把 A 和 B 合起来，只有 `MF`、`FL`、`FS` 三种卡。把三张卡均匀洗牌，两篇各取**自己拥有的、排在最前的那张**。用同一副牌，不能各洗一次。两边会在什么时候拿到同一张？

<form class="rag-reel" id="minimum" tabindex="-1" aria-labelledby="minimum-title">
<div class="rag-toolbar">
<strong id="minimum-title">两篇同时伸手，最靠前的是谁？</strong>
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
<figure class="diagram" id="minimum-full" title="共同卡只有 MF"><img src="assets/minimum.svg" width="480" height="406" alt="三种可能领头卡里，只有 MF 在 A、B 中都有。三种领头情况等可能，同取一张的概率为 1/3。" /></figure>
<p><strong>共同卡只有 MF</strong>不是从各自的两张里独立抽一张。先决定全局顺序，再从上排往下读两篇分别在哪个位置停下。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="minimum-1" title="1 / 4　先列出各自有的卡"><img src="assets/minimum-1.svg" width="480" height="406" alt="A 有 MF、FL，B 有 MF、FS；共同一张，一共三种。" /></figure>
<p><strong>先列出各自有的卡</strong>后两张同样以 F 开头，也不是同一张。要看整个二元组。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="minimum-2" title="2 / 4　共同卡排第一"><img src="assets/minimum-2.svg" width="480" height="406" alt="顺序 MF、FL、FS。A、B 都在首列停下。" /></figure>
<p><strong>共同卡排第一</strong>两边的第一个可用片段都是 MF。这种领头卡下，后两张怎么排都不重要。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="minimum-3" title="3 / 4　只有 A 有的卡排第一"><img src="assets/minimum-3.svg" width="480" height="406" alt="顺序 FL、MF、FS。A 取 FL，B 跳过它去取 MF。" /></figure>
<p><strong>只有 A 有的卡排第一</strong>只要第一张不是共同卡，两边第一名就已经不可能相同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="minimum-4" title="4 / 4　只有 B 有的卡排第一"><img src="assets/minimum-4.svg" width="480" height="406" alt="顺序 FS、MF、FL。B 取 FS，A 取 MF。" /></figure>
<p><strong>只有 B 有的卡排第一</strong>三种领头情况只有一种相同。六种全排列里，两种以 MF 开头，正好就是 1/3。</p>
</div>
</div>
</form>

<details>
<summary>从这副牌推广到 MinHash：何时相等概率正好是 Jaccard？</summary>

设两个集合都非空，$\pi$ 是对元素的理想均匀随机排列，签名 $m_\pi(S)=\arg\min_{u\in S}\pi(u)$。并集中每个元素同样可能排第一。第一张在交集里，当且仅当两个签名相同，所以

$$
\Pr[m_\pi(S)=m_\pi(T)]=\frac{|S\cap T|}{|S\cup T|}=s.
$$

用 $k$ 个独立排列，把相等的比例当成估计量。每次是成功率 $s$ 的零一变量，均值为 $s$，比例的方差为 $s(1-s)/k$。有限散列可能碰撞，不同分量可能相关；工程实现并不自动满足理想假设，规范化错了也不会靠多抽几次修复。

</details>

### 有四个位置，三个相同就一定入选吗？

若分成两段、每段两位，三个位置相同必有一整段相同。更难的是**恰好两位相同**：把它们放在第 1、2 位，和放在第 1、3 位，结果一样吗？

<form class="rag-reel" id="bands" tabindex="-1" aria-labelledby="bands-title">
<div class="rag-toolbar">
<strong id="bands-title">每段内需要全对，段与段之间只要一段</strong>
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
<figure class="diagram" id="bands-full" title="数对齐的位置，不是数相同值的总数"><img src="assets/bands.svg" width="480" height="406" alt="四位分两段。第 1、3 位对上时无完整段，第 1、2 位对上时命中第一段。若单项命中率为一半，十六种等概率模式中七种入选。" /></figure>
<p><strong>数对齐的位置，不是数相同值的总数</strong>上排和下排的数字表示两篇的签名值。只比同一列。下面再把所有对错组合排成方阵，亲自数一次成功的格子。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bands-1" title="1 / 4　相同位置散在两段"><img src="assets/bands-1.svg" width="480" height="406" alt="上排 7、2、9、4，下排 7、5、9、1。第 1、3 位相同，无一段全对。" /></figure>
<p><strong>相同位置散在两段</strong>只碰上两次不够。需要第一段两次都对，或第二段两次都对。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bands-2" title="2 / 4　把两次集中到一段"><img src="assets/bands-2.svg" width="480" height="406" alt="下排改成 7、2、6、1，前两列都相同，第一段命中。" /></figure>
<p><strong>把两次集中到一段</strong>第一列的 7 不必等于第二列的 2。完整命中说的是两个文档在对应位置上分别相等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bands-3" title="3 / 4　把第一段的成功情况圈出"><img src="assets/bands-3.svg" width="480" height="406" alt="行与列分别为第一段和第二段的四种对错模式，整行四格都由第一段放行。" /></figure>
<p><strong>把第一段的成功情况圈出</strong>假设四位独立，每位相等概率为一半。1 表示相等，0 表示不等。第一段为 11 时，第二段随便取。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bands-4" title="4 / 4　第二段也有放行权"><img src="assets/bands-4.svg" width="480" height="406" alt="再圈第二段为 11 的整列，共用一个交叉格，总计七格。" /></figure>
<p><strong>第二段也有放行权</strong>两段同时命中只数一次。四加四减一得七，候选概率是 7/16。对固定种子重复运行同一对，不会重新抽一次签。</p>
</div>
</div>
</form>

<details>
<summary>局部敏感哈希（LSH）为什么给的是概率曲线而非阈值？</summary>

一对文档的相似度固定为 $s$。签名分 $b$ 段，每段 $r$ 位，假设分量独立，单个对应位置相等概率为 $s$。一段全对概率 $s^r$，所有段都不中的概率 $(1-s^r)^b$，至少一段命中的概率

$$
P_{\rm cand}(s)=1-(1-s^r)^b.
$$

$b=r=2$ 时，$s=1/2$ 得 $1-(3/4)^2=7/16=43.75\%$；$s=4/5$ 得 $1-(9/25)^2=544/625=87.04\%$。后一种情况下十六个模式不再等概率，不能照数七格。固定每段长度，多给几段会增加入选机会和候选量；固定段数，每段加长则更难入选。总长度 $br$ 固定时两者互相牵制。

概率针对随机签名，不是某一对文档已经命中以后“真的重复”的条件概率，也不是全库要删掉的比例。[L14 39:33–41:03：到底哪几个值要相等](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=match)

</details>

<form class="rag-reel" id="web-curve" tabindex="-1" aria-labelledby="web-curve-title">
<div class="rag-toolbar">
<strong id="web-curve-title">把 75% 画在横轴上，再抬头找纵轴</strong>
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
<figure class="diagram" id="web-curve-full" title="虚线是读数线，不是闸刀"><img src="assets/web-curve.svg" width="480" height="406" alt="FineWeb 的理想匹配概率在相似度 0.70、0.75、0.80、0.85 处约为 56%、77%、92%、98.8%。曲线连续，不是台阶。" /></figure>
<p><strong>虚线是读数线，不是闸刀</strong>这是按论文参数自行计算的曲线。横向走的是两份文档已经具有的相似度；竖向量的是随机签名把它们直接连起来的机会。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="web-curve-1" title="1 / 4　先站到 0.70"><img src="assets/web-curve-1.svg" width="480" height="406" alt="横轴 0.70 向上交到曲线，匹配概率约 56%。" /></figure>
<p><strong>先站到 0.70</strong>还没走到 0.75，已经有超过一半的机会直接命中。所以不能把 0.75 左边全当作安全区。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="web-curve-2" title="2 / 4　站到 0.75"><img src="assets/web-curve-2.svg" width="480" height="406" alt="交点移动到 0.75，纵轴约为 77%。" /></figure>
<p><strong>站到 0.75</strong>同一对文档还有约 23% 的概率不直接命中。不是“相似度达标，所以必删”。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="web-curve-3" title="3 / 4　移到 0.80"><img src="assets/web-curve-3.svg" width="480" height="406" alt="读数升到约 92%。" /></figure>
<p><strong>移到 0.80</strong>匹配概率升得很快，仍然不等于 1。实际一次运行对这一对只有命中或没命中两种结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="web-curve-4" title="4 / 4　移到 0.85"><img src="assets/web-curve-4.svg" width="480" height="406" alt="读数约 98.8%，距离顶部仍有约 1.2 个百分点。" /></figure>
<p><strong>移到 0.85</strong>图上几乎贴顶，不代表不可能漏。反过来，没直接命中也可能通过别的文档连在一起。</p>
</div>
</div>
</form>

FineWeb v2 §3.4、附录 E.1 用英文词 **5 元组**，112 个签名分量，14 段各 8 位。把这两个数代回去得到 $1-(1-s^8)^{14}$。上图取论文展示的近似精度。开头短文只有三个词，根本组不出这个五元组；别把教学二元组的相似度当成论文对短文的检测结果。[L14 资料：附录 E.1 概率曲线](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-chance)

## 5. 从候选到删除，中间还有几道选择？

先把三对文档的真实 Jaccard 写在纸上，分别为 1/3、2/3、2/3。假设随机签名给了一个不太走运的结果：第一和第二对命中，第三对漏掉。再加一道“真实相似度至少 0.6”的复查，能修好几件事？

<form class="rag-reel" id="gate" tabindex="-1" aria-labelledby="gate-title">
<div class="rag-toolbar">
<strong id="gate-title">候选生成和最终连边，要不要分两道门？</strong>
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
<figure class="diagram" id="gate-full" title="看第三对在哪一步消失"><img src="assets/gate.svg" width="480" height="406" alt="甲乙丙三对相似度为 1/3、2/3、2/3。签名命中甲乙。直接连边留下甲乙，再核验只留下乙，丙两边都漏掉。" /></figure>
<p><strong>看第三对在哪一步消失</strong>下图用三对独立例子，不是三篇两两配对。第一对可用 A、B，后两对可用下节的两条边。把真实相似度达到 0.6 当作这道题的标准。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gate-1" title="1 / 4　把三条真值摆好"><img src="assets/gate-1.svg" width="480" height="406" alt="三条相似度中第一条不到 0.6，另两条超过。" /></figure>
<p><strong>把三条真值摆好</strong>为了检查效果，先假装知道全部真值。真正大规模处理时，没入选的往往正是看不到的部分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gate-2" title="2 / 4　签名送来两对"><img src="assets/gate-2.svg" width="480" height="406" alt="入选甲和乙，丙被挡在候选门外。" /></figure>
<p><strong>签名送来两对</strong>低相似的甲也可能碰上，高相似的丙也可能碰不上。这里展示一种可能结果，没有说三对等可能。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gate-3" title="3 / 4　命中即连边"><img src="assets/gate-3.svg" width="480" height="406" alt="两条候选路线都接通到边集，甲和乙都有边。" /></figure>
<p><strong>命中即连边</strong>这种规则把碰撞本身作为启发式关系。依照本题另设的真值，甲是一条多出来的边。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gate-4" title="4 / 4　改为候选再核验"><img src="assets/gate-4.svg" width="480" height="406" alt="甲在核验处截断，只有乙通到终点，丙仍未进入。" /></figure>
<p><strong>改为候选再核验</strong>复查能拒绝甲，不能凭空把丙叫回来。要了解漏掉多少，得另查没入选的对。</p>
</div>
</div>
</form>

FineWeb §3.4 写的是任一段全中就按重复关系连边，之后传递聚类，随机保留一个代表。**没有另写一次真实 Jaccard 门槛。** 候选后再核验是另一套规则，见 [A4 指导 §6.2](#/c/stanford-cs336-2026/lab/a4-data?v=guide)。两套规则都可能漏掉某一对，不能把后者的保证送给前者。

### 每条边都核验过，为什么还会删掉不够像的那一篇？

只取单词集合 $U=\{\text{maple},\text{fern}\}$，$V=U\cup\{\text{lake}\}$，$W=\{\text{fern},\text{lake}\}$。这一次假设三对都查到了，阈值仍为 0.6。若只留 U，W 能留下吗？

<form class="rag-reel" id="chain" tabindex="-1" aria-labelledby="chain-title">
<div class="rag-toolbar">
<strong id="chain-title">沿着桥走得到，不等于两端贴得近</strong>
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
<figure class="diagram" id="chain-full" title="中间多了一个词，就能把两边接起来"><img src="assets/chain.svg" width="480" height="406" alt="U 与 V、V 与 W 的相似度都是 2/3，U 与 W 只有 1/3。阈值 0.6 形成一条链，同一连通分量里仍有不达标的对。" /></figure>
<p><strong>中间多了一个词，就能把两边接起来</strong>每列只看上方出现的字母。连线表示过阈的直接关系，外框是顺着线走得到的范围。试着从 U 出发。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chain-1" title="1 / 4　先连左半边"><img src="assets/chain-1.svg" width="480" height="406" alt="U 有 M、F，V 有 M、F、L，交二并三。" /></figure>
<p><strong>先连左半边</strong>2/3 大于 0.6。U 到 V 画一条实线，暂不处理 W。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chain-2" title="2 / 4　再连右半边"><img src="assets/chain-2.svg" width="480" height="406" alt="W 有 F、L，与 V 也是交二并三。新增 V 到 W 的边。" /></figure>
<p><strong>再连右半边</strong>从 U 经 V 可以走到 W。这样互相可达的一整组叫连通分量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chain-3" title="3 / 4　直接比两端"><img src="assets/chain-3.svg" width="480" height="406" alt="U 和 W 只有 F 共同，三种词里只占一种，两端没有合格的直接边。" /></figure>
<p><strong>直接比两端</strong>就算每一条实线都认真核过，两端也只达 1/3。不能把可达当成两两都过线。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="chain-4" title="4 / 4　同簇只留 U"><img src="assets/chain-4.svg" width="480" height="406" alt="外框收进 U、V、W，V 和 W 被划掉，代表只留 U。" /></figure>
<p><strong>同簇只留 U</strong>W 和最终代表不够像，仍会被传递合并。换成最高分、最新或随机代表，留下的词和来源会不同。</p>
</div>
</div>
</form>

应记录边的判据、簇大小和超大簇、代表规则、并列顺序和种子。长链要抽查两端及被删的罕见内容。FineWeb 的 96 批抓取里，从新到旧全局处理后约余 4T 词元；逐批独立处理约余 20T，**两者是备选，不是连续两站**。作者在所测方案里更看好逐批处理，提出大重复簇与小簇可能贡献不同；不能推出跨批去重永远有害。[论文中的传递聚类](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-cluster) · [跨快照次序](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-snapshots) · [哪条路才通向最终库存](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-inventory)

## 6. 存一份，模型能读几遍？

回到开头：库存 A′、B、C 各一份，消费 B、C、B，三篇的**实际出现次数依次是 0、2、1**。去掉存储副本，不妨碍抽样时重新给 B 加权。

<form class="rag-reel" id="source-share" tabindex="-1" aria-labelledby="source-share-title">
<div class="rag-toolbar">
<strong id="source-share-title">一半的训练量，能把小库读几遍？</strong>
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
<figure class="diagram" id="source-share-full" title="上面量库存，下面量实际分配"><img src="assets/source-share.svg" width="480" height="406" alt="甲库两万词，乙库八万词。训练十万词，按库存分配各一遍；对半分配时平均 2.5 遍和 0.625 遍。" /></figure>
<p><strong>上面量库存，下面量实际分配</strong>这次把每一格放大到一万词。先用相同的长度单位，再把每个库自己的宽度当作一遍。图中不计打包损失。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="source-share-1" title="1 / 4　先铺开库存"><img src="assets/source-share-1.svg" width="480" height="406" alt="甲占两格，乙占八格，合计十格。" /></figure>
<p><strong>先铺开库存</strong>两万和八万是在库里的数量，还不是训练计划。库的大小没有替你规定抽样概率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="source-share-2" title="2 / 4　按容量分十格"><img src="assets/source-share-2.svg" width="480" height="406" alt="甲分两格，乙分八格。两边的训练量各等于库存量。" /></figure>
<p><strong>按容量分十格</strong>在各库内部均匀覆盖的假设下，两个库平均各读一遍。平均数不保证每篇都到过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="source-share-3" title="3 / 4　改成对半分"><img src="assets/source-share-3.svg" width="480" height="406" alt="训练条的分界从两格移到五格，库存仍是二比八。" /></figure>
<p><strong>改成对半分</strong>甲多拿了三格，乙少拿了三格。新增的甲训练量不会生出新文本。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="source-share-4" title="4 / 4　用各自库长去量"><img src="assets/source-share-4.svg" width="480" height="406" alt="甲的五格分成两整段和半段，乙的五格只铺到八格尺的八分之五。" /></figure>
<p><strong>用各自库长去量</strong>甲为 5 除以 2，即 2.5 遍；乙为 5 除以 8，即 0.625 遍。不要说每个词恰好出现了 2.5 次。</p>
</div>
</div>
</form>

若来源 $i$ 有 $D_i>0$ 个可用词元，训练总量 $T$，目标**词元份额** $w_i$，允许重复且忽略打包损失，平均曝光倍率为 $e_i=Tw_i/D_i$。实际消耗不一定正好达标。按篇抽时长文通常贡献更多词元；结束符、截断、拼接、丢尾都会改比例。[L13：按篇和按词元抽](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=length) · [L14 49:21–50:29：库存不是采样表](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=marin)

混合收益还取决于替换掉什么。DCLM §4.5 表 6 固定 1B-1x，用外部来源替换 33%，留下 67% 的原 Common Crawl 子集。核心指标在 C4 上从 23.7 到 25.9，在 DCLM-BASELINE 上从 31.1 到 29.9。相同的替换，分别是 **+2.2、−1.2**，不能从前一行推出“多加总有益”。[看完整基线与两套指标](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-replace)

### 把四份相同的内容压成一份，抽到它的机会会变吗？

<form class="rag-reel" id="collision" tabindex="-1" aria-labelledby="collision-title">
<div class="rag-toolbar">
<strong id="collision-title">两次独立抽签，抽到同一内容有多容易？</strong>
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
<figure class="diagram" id="collision-full" title="每个小格都代表一种有序抽法"><img src="assets/collision.svg" width="480" height="406" alt="六份等长记录为 x、x、x、x、y、z。放回均匀抽两次，同内容有 18/36。按内容均匀抽时为 3/9；保留四倍权重时回到 18/36。" /></figure>
<p><strong>每个小格都代表一种有序抽法</strong>行是第一次抽到的签，列是第二次。着色的交点表示内容相同，不要求物理编号也一样。先数左上角那块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="collision-1" title="1 / 4　先看四个 x"><img src="assets/collision-1.svg" width="480" height="406" alt="六乘六的方阵里，四份 x 彼此配对占十六格。" /></figure>
<p><strong>先看四个 x</strong>不同文件只要内容都是 x，就算撞上。只数主对角线会漏掉十二格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="collision-2" title="2 / 4　加上另两种内容"><img src="assets/collision-2.svg" width="480" height="406" alt="再添 y 对 y、z 对 z 两格，共十八格。" /></figure>
<p><strong>加上另两种内容</strong>十八除以三十六，恰好一半。它等于从两种等概率内容里独立抽两次的碰同概率。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="collision-3" title="3 / 4　合并物理记录，按内容均匀抽"><img src="assets/collision-3.svg" width="480" height="406" alt="方阵缩成三乘三，对角线三格，占三分之一。" /></figure>
<p><strong>合并物理记录，按内容均匀抽</strong>改变了存储，也改变了抽样分布。每种内容现在都只有一张等重的签。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="collision-4" title="4 / 4　存三份，仍给 x 四张签"><img src="assets/collision-4.svg" width="480" height="406" alt="回到六乘六的抽签方阵，十六加一加一仍为十八格。" /></figure>
<p><strong>存三份，仍给 x 四张签</strong>库里只有三个不同文件，签却能有六张。去重没有强迫你改变曝光权重。</p>
</div>
</div>
</form>

<details>
<summary>逆集中度等于 2，为什么不是说网络只学了两个样本？</summary>

把内容划成互不重叠的类别，两次独立同分布抽取，概率为 $p_x=2/3$，$p_y=p_z=1/6$。同类相遇概率 $\sum_j p_j^2=1/2$，其倒数 $N_{\rm eff}=1/\sum_j p_j^2=2$。对三类均匀抽才变成 3。

这只是让碰同概率相等的均匀类别数，不是任意训练统计量的有效样本量，更不是学到的信息量。若只是片段重叠，甚至不一定能唯一划分类别。

</details>

### 再多抽几次，能补回没见过的内容吗？

<form class="rag-reel" id="coverage" tabindex="-1" aria-labelledby="coverage-title">
<div class="rag-toolbar">
<strong id="coverage-title">从 B 和 C 里抽四次，平均见过几种？</strong>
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
<figure class="diagram" id="coverage-full" title="先找全 B 和全 C 这两条路"><img src="assets/coverage.svg" width="480" height="406" alt="两篇等长、独立有放回抽四次，一共十六个等可能结果。仅两个结果只见一种，其余十四个见两种，期望 1.875。" /></figure>
<p><strong>先找全 B 和全 C 这两条路</strong>这次只用先去重后过滤剩下的 B、C。每次各有一半机会；同色一路到底表示始终只见一篇。顺着最左边数一遍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coverage-1" title="1 / 4　抽一次"><img src="assets/coverage-1.svg" width="480" height="406" alt="两条分支，B 或 C，都只看见一种。" /></figure>
<p><strong>抽一次</strong>不同内容数恰好为 1。还没抽的那一篇，下次可能出现，也可能继续缺席。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coverage-2" title="2 / 4　抽两次"><img src="assets/coverage-2.svg" width="480" height="406" alt="四个等可能末端，BB 与 CC 各只见一种，BC 与 CB 都见两种。" /></figure>
<p><strong>抽两次</strong>一半路径只有一种，一半有两种，平均为 1.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coverage-3" title="3 / 4　抽三次"><img src="assets/coverage-3.svg" width="480" height="406" alt="八个末端中只有两条纯色路径，全 B 或全 C。" /></figure>
<p><strong>抽三次</strong>8 条等可能路径中，6 条见过两篇，另两条 BBB、CCC 各只见过一篇。因此平均见过 (6 × 2 + 2 × 1) / 8 = 1.75 篇。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="coverage-4" title="4 / 4　抽四次"><img src="assets/coverage-4.svg" width="480" height="406" alt="十六个末端中两条只见一种，十四条见两种。" /></figure>
<p><strong>抽四次</strong>把 2 份一和 14 份二相加，再除以 16，得到 1.875。四次曝光不是四份新内容。</p>
</div>
</div>
</form>

<details>
<summary>库里有 N 篇，怎样不用画出所有路径？</summary>

从 $N$ 篇不同的等长文档中独立、均匀、有放回抽 $m$ 次。任意一篇一次落空的概率为 $1-1/N$，始终落空为 $(1-1/N)^m$。给每篇记一个是否见过的零一指示量，期望相加得

$$
\mathbb E[U_m]=N\left[1-(1-1/N)^m\right].
$$

取 $N=2,m=4$ 即 $2(1-1/16)=1.875$。若按整轮无放回洗牌，前两次就必然看全两篇。这里数的是库内文档覆盖，不能据此量出语义新颖程度。

</details>

## 7. 从“命中一篇”到能解释的污染结论

现在把题单盖回去。库存还在，但三次实际消费是 B、C、B。若只查 `maple fern`，B 也会报两次。若忽略顺序，C 也会被算成题一。你要先决定，究竟在保护一段原句、一个题干，还是连答案和解析都不许看。

<form class="rag-reel" id="audit-scope" tabindex="-1" aria-labelledby="audit-scope-title">
<div class="rag-toolbar">
<strong id="audit-scope-title">只改一处条件，零命中怎样变成两次？</strong>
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
<figure class="diagram" id="audit-scope-full" title="横着读一份消费记录，竖着换判据"><img src="assets/audit-scope.svg" width="480" height="406" alt="三次消费 B、C、B，题一全文连续精确命中零次。只查前两词则 B 命中两次，改查无序三词集合则 C 命中一次。" /></figure>
<p><strong>横着读一份消费记录，竖着换判据</strong>保留同一受保护题、同一截止点和同一批消费记录。绿色线表示同一段匹配到了哪里；一旦换规则，结论也要换名字。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="audit-scope-1" title="1 / 4　全文连续三词"><img src="assets/audit-scope-1.svg" width="480" height="406" alt="两篇 B 都缺 lake，C 词序相反，三次没有精确命中。" /></figure>
<p><strong>全文连续三词</strong>题一要求 M、F、L 连在一起。C 三个词都有，顺序却不对。这里只能说没有这段连续原句。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="audit-scope-2" title="2 / 4　只查前两词"><img src="assets/audit-scope-2.svg" width="480" height="406" alt="两份 B 的开头都连到题一的 M、F；C 不连。" /></figure>
<p><strong>只查前两词</strong>检测到了两次同一题干。它可能是模板或共享背景；不能把两个片段直接当成两道题被看过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="audit-scope-3" title="3 / 4　换成无序词集合"><img src="assets/audit-scope-3.svg" width="480" height="406" alt="C 的 L、F、M 与题一三个词逐个连线，B 不再命中。" /></figure>
<p><strong>换成无序词集合</strong>顺序不重要时，C 成了唯一命中。对于顺序决定含义的题，这种检查可能误报。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="audit-scope-4" title="4 / 4　恢复原规则，只换第二次抽取"><img src="assets/audit-scope-4.svg" width="480" height="406" alt="消费改为 B、A′、B。中间三词全部顺序连通，精确命中一次。" /></figure>
<p><strong>恢复原规则，只换第二次抽取</strong>换一条抽样记录就变成一次命中。库没动，题没动。切记把结果写在相应的模型版本和实际消费序列上。</p>
</div>
</div>
</form>

下面六项一起规定，一句“没有发现”才有确定含义。示例的结论只对应上图**第一步**。

| 条件 | 四篇例子怎样填 | 换成真实数据还要写什么 |
| --- | --- | --- |
| ① 检查哪一层 | 三次实际消费 B、C、B | 候选池、过滤后库、打包序列或检查点；后训练、合成、检索库是否另查 |
| ② 拿什么来比 | 两道题各保护三个词 | 题库版本和划分、文件摘要；题干、上下文、选项、答案、解析；拿不到的私有字段 |
| ③ 截止在哪 | 早晚两批，读到第三篇次为止 | 抓取时间、原文最早可能出现的时间、基准发布或修订、训练截止与后续更新 |
| ④ 怎样表示 | 上述规范化，按词、限篇内 | 字符、词或模型词元，检测用分词器、模板、字段及跨边界规则 |
| ⑤ 怎样判定 | 每篇逐个查连续三词，不抽候选 | 精确或近似、长度和覆盖门槛、候选与核验、随机种子、人工标准 |
| ⑥ 结果能说多远 | 3 篇次均可读，0/3 篇次、0/2 题 | 检查覆盖和失败分片、命中分母、误报漏报、删除与重训、未查通道 |

即使某网页 2026 年才抓到，也可能复制了 2020 年的题。新基准可能摘自旧书。后训练材料、教师生成的解析、检索和评测服务日志都可能另开一条路。只查预训练库不能把这些路一起封死。[L12 71:16–72:17：新时间戳和旧内容](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=fresh) · [沿时间线追原件](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=copies)

### 同一个命中，有哪三个常被混用的分母？

回到库存 A′、B、C，仍按完整三词查两题。命中的是 **1/3 篇文档**，对应 **1/2 道题**，题一内部覆盖 **3/3 个位置**，题二是 0/3。若分母换成原料，命中的是 A 与 A′，即 2/4 篇；仍然只有一道不同的题。一篇可能收很多题，一道题也可能散落很多篇。还要按时间、来源、语言、题型、字段分层，免得少数高暴露任务被平均数藏住。

<form class="rag-reel" id="positions" tabindex="-1" aria-labelledby="positions-title">
<div class="rag-toolbar">
<strong id="positions-title">两段合起来长 11，题却只有 10 个位置</strong>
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
<figure class="diagram" id="positions-full" title="把已经涂过的格子只算一次"><img src="assets/positions.svg" width="480" height="406" alt="十个位置编号 0 至 9。第一段覆盖 0 到 5，第二段覆盖 4 到 8；交集两个位置，并集九个，覆盖率 90%。" /></figure>
<p><strong>把已经涂过的格子只算一次</strong>这一题另放大到十个位置，示范怎样数覆盖。左右边界用半开区间，右端不含在内；不是论文里寻找十元组的设置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="positions-1" title="1 / 4　先放第一段"><img src="assets/positions-1.svg" width="480" height="406" alt="区间从 0 到 6，不含 6，覆盖前六格。" /></figure>
<p><strong>先放第一段</strong>第一段长度 6。题里 0 是第一个位置，不是“还没数”。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="positions-2" title="2 / 4　再放第二段"><img src="assets/positions-2.svg" width="480" height="406" alt="第二段从 4 到 9，不含 9，长度 5。上下两排位置对齐。" /></figure>
<p><strong>再放第二段</strong>直接相加是 11，已经比题长。检查上下哪几列同时有颜色。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="positions-3" title="3 / 4　标出重复计数处"><img src="assets/positions-3.svg" width="480" height="406" alt="第 4、5 两列贯通，都是已经覆盖过的位置。" /></figure>
<p><strong>标出重复计数处</strong>这两列各算多了一次。第二段真正新覆盖的只有 6、7、8 三个位置。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="positions-4" title="4 / 4　合成一排"><img src="assets/positions-4.svg" width="480" height="406" alt="并集为位置 0 至 8，只有最后的 9 没覆盖。" /></figure>
<p><strong>合成一排</strong>6 加 5 减 2，得到 9。分母是 10，覆盖率 90%，不是 110%。</p>
</div>
</div>
</form>

## 8. 检测到重叠、判为污染和影响分数，是三个判断

短公共句、模板和合法共享知识可能触发检测，却未泄露受保护的信息。改写、翻译、图像、数字替换、答案单独流出，又可能避开匹配。先规定什么算禁止的信息通道，人工裁决也可以留下“不确定”，不要把它强塞进阴性。

假设另有 **100 项**，每项都有按独立标准得到的真值。先不看答案，检测器报了 20 项，你能直接说污染率是 20% 吗？

<form class="rag-reel" id="confusion" tabindex="-1" aria-labelledby="confusion-title">
<div class="rag-toolbar">
<strong id="confusion-title">一百格里，漏掉的两格在哪一边？</strong>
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
<figure class="diagram" id="confusion-full" title="行按是否报出，颜色按真实类别"><img src="assets/confusion.svg" width="480" height="406" alt="报告的 20 项中真污染 8、误报 12；没报告的 80 项中漏掉 2、真阴性 78。" /></figure>
<p><strong>行按是否报出，颜色按真实类别</strong>每格是一项。先划出检测器报出的两行，再揭开人工真值。最后把十项真实污染搬到一起，分母就换了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="confusion-1" title="1 / 4　先不看真值"><img src="assets/confusion-1.svg" width="480" height="406" alt="一百项里报告前二十项，另外八十项暂未核查。" /></figure>
<p><strong>先不看真值</strong>只能说命中率 20%。如果人工只复查这二十项，还能看见什么？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="confusion-2" title="2 / 4　只核查报告的二十项"><img src="assets/confusion-2.svg" width="480" height="406" alt="上面两行中有八项真阳性、十二项假阳性，其余仍未知。" /></figure>
<p><strong>只核查报告的二十项</strong>精确率是 8/20。12/20 是命中项里的误报占比，不是假阳性率；后者需要知道所有真实阴性。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="confusion-3" title="3 / 4　再核查报告之外"><img src="assets/confusion-3.svg" width="480" height="406" alt="下方八十项里揭出两项漏报，另七十八项为真阴性。" /></figure>
<p><strong>再核查报告之外</strong>真正污染合计十项，其中两项在没报出的地方。只查阳性，永远看不到这两个格子。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="confusion-4" title="4 / 4　按真值重新排队"><img src="assets/confusion-4.svg" width="480" height="406" alt="真污染十项排在首行，八个被报、两个漏掉；余下九十项中十二个被误报。" /></figure>
<p><strong>按真值重新排队</strong>查找能力看首行，召回率 8/10。误伤看后九行，假阳性率 12/90。别再用二十作这两道除法的分母。</p>
</div>
</div>
</form>

| 独立真值 | 检测命中 | 检测没命中 | 合计 |
| --- | ---: | ---: | ---: |
| 真污染 | 8 | 2 | 10 |
| 真不污染 | 12 | 78 | 90 |
| 合计 | 20 | 80 | 100 |

命中率 20%，真实污染率 10%，精确率 40%，召回率 80%，假阳性率约 13.33%。没命中的里面仍有 $2/80=2.5\%$ 真污染。抽查时既查阳性，也按预设办法抽阴性和困难变体；若两层不同抽样率，回推总体还要用各层大小加权。

### 这次真的一个都没发现，可以划掉风险了吗？

<form class="rag-reel" id="zero" tabindex="-1" aria-labelledby="zero-title">
<div class="rag-toolbar">
<strong id="zero-title">假如真实污染率是 3%，零发现有多意外？</strong>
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
<figure class="diagram" id="zero-full" title="有时一颗都摸不到"><img src="assets/zero.svg" width="480" height="406" alt="真实率 3% 且完美检测时，抽 10、50、100 次全无发现的概率分别约 73.74%、21.81%、4.76%。灵敏度八成时抽百次约 8.81%。" /></figure>
<p><strong>有时一颗都摸不到</strong>假设每次独立、等概率、有放回，且检测条件稳定。横轴是真实污染率，纵轴是在这么多次里一次也没报出的概率。看曲线在哪里穿过 5% 横线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="zero-1" title="1 / 4　只查十次"><img src="assets/zero-1.svg" width="480" height="406" alt="完美检测，污染率 3% 时零发现约 73.74%。" /></figure>
<p><strong>只查十次</strong>每次不碰上的机会有 97%。连乘十次，仍很容易什么都没摸到。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="zero-2" title="2 / 4　改查五十次"><img src="assets/zero-2.svg" width="480" height="406" alt="同一位置的零发现概率降到约 21.81%。" /></figure>
<p><strong>改查五十次</strong>真实率没有变，增加独立抽样使一次也没抓住的机会下降。此时它仍高于 5%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="zero-3" title="3 / 4　查满一百次"><img src="assets/zero-3.svg" width="480" height="406" alt="完美检测时，真实率 3% 对应零发现约 4.76%，单侧 95% 上界约 2.95%。" /></figure>
<p><strong>查满一百次</strong>再问反问题：把真实率调到多少，零发现恰好只剩 5% 的机会？读横线与曲线交点，不要把纵坐标当污染率。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="zero-4" title="4 / 4　让五次污染平均漏掉一次"><img src="assets/zero-4.svg" width="480" height="406" alt="灵敏度改为 80%，百次零发现的概率在 3% 处约 8.81%，交点移到约 3.69%。" /></figure>
<p><strong>让五次污染平均漏掉一次</strong>保持无假阳性等假设，同样零发现，检测越迟钝，能排除的范围越小。若灵敏度完全未知，就缺了把命中率换成真实率的依据。</p>
</div>
</div>
</form>

<details>
<summary>从“没发现的概率”反推单侧上界，需要哪些假设？</summary>

总体污染率为 $p$。独立、均匀、有放回抽 $n>0$ 次，每次完整判定，先假设检测完美。零发现的概率为 $(1-p)^n$。让它等于 0.05，解出零次命中时的精确二项单侧 95% 上界：

$$
p_{\rm upper}=1-0.05^{1/n}.
$$

$n=100$ 时约 2.95%。这是按这种抽样和构造方法得到的置信上界，不是给 $p$ 指派了一个事后概率。若已知每次对污染的灵敏度 $0<\rho\le1$，适用于目标总体，各次检测独立且无假阳性，则每次发现概率为 $\rho p$，零发现为 $(1-\rho p)^n$。相应上界为

$$
p_{\rm upper}=\min\left(1,\frac{1-0.05^{1/n}}{\rho}\right).
$$

假设 $\rho=0.8$ 得约 3.69%。这是另一道假设题，**不是**把上表十项里的召回率当成已知总体常数。有限总体不放回要换抽样模型；成簇抽取、随手挑一百篇、跳过坏分片，都不能直接套这个界。

</details>

即使穷举了全部消费记录，零精确命中也只排除指定文字在指定范围内的这种匹配。开头三篇次已经逐条查完，**无需给这三条再套百次抽样公式**；它们不能告诉你有没有语义改写或后训练泄露。

## 9. 删过之后分数没降，究竟删了哪一边？

<form class="rag-reel" id="remove" tabindex="-1" aria-labelledby="remove-title">
<div class="rag-toolbar">
<strong id="remove-title">同一道题，沿训练侧删，还是沿试卷侧删？</strong>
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
<figure class="diagram" id="remove-full" title="先找哪一侧重新训练了"><img src="assets/remove.svg" width="480" height="406" alt="一种做法移除训练侧的命中内容并重新训练，同一整份评测比较；另一种固定原模型，只换评测子集。" /></figure>
<p><strong>先找哪一侧重新训练了</strong>用开头库存和两道题作示意。假设已经有原模型，想判断题一的重叠有没有影响。沿箭头检查：权重换没换？试卷换没换？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remove-1" title="1 / 4　先画基线"><img src="assets/remove-1.svg" width="480" height="406" alt="三篇库存通到原模型，再看题一、题二。A′ 与题一有全文重叠。" /></figure>
<p><strong>先画基线</strong>这条线只给比较起点。入库不等于消费，三篇次的原始记录没有抽到 A′，因此不能把库内命中当成已训练证据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remove-2" title="2 / 4　在训练侧动手"><img src="assets/remove-2.svg" width="480" height="406" alt="移除重叠的 A′，示意以 B 补足原有九词库存槽，准备重建序列。" /></figure>
<p><strong>在训练侧动手</strong>这是自拟的另一项干预。要记清删的是整篇还是片段、用谁补、是否重做打包与抽样。不能把多读一次 B 的作用藏起来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remove-3" title="3 / 4　从头重训，看原题单"><img src="assets/remove-3.svg" width="480" height="406" alt="新训练路径生成新模型，仍用题一和题二整份试卷比较。" /></figure>
<p><strong>从头重训，看原题单</strong>能问的是这套删除、补量和重训干预的效果。只接着原权重训练，不会自动抹掉已经学过的东西。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remove-4" title="4 / 4　不换模型，只换试卷"><img src="assets/remove-4.svg" width="480" height="406" alt="新路径从原模型出发，评测侧只保留题二。" /></figure>
<p><strong>不换模型，只换试卷</strong>这是切评测子集。题变少，难度和主题也可能变。即使成绩一样，也不能说删训练材料没有影响。</p>
</div>
</div>
</form>

### 论文里的三张账别接错

DCLM v4 §3.1 提供去污染工具、要求报告，并没有声称发布的原料池已经全面去污染。附录 C.1 限定测试材料只能用于评测和去污染；不把答案用作质量正例，不借测试题调训练。

| 查哪件事 | 原文做法 | 答案的边界 |
| --- | --- | --- |
| §4.6、表 7：训练侧处理 | MMLU 和 HellaSwag，页内同时有题干和至少一个对应选项才标记；MMLU 取题干末句提高召回。删除匹配的题干、选项字符串，再做 7B-2x 训练 | MMLU 51.8 → 52.7，HellaSwag 77.9 → 78.4。所报分数未降；作者也指出误报，不能推出所有题均未泄露或删除必然改善成绩 |
| 附录 O 表 25：标了多少训练文档 | 按 MMLU 特定规则，DCLM-BASELINE 为 0.007%，Dolma-V1.7 抽十分之一约 230B 词元，FineWeb-Edu 用 10B 子集，后两者为 0.001%、0.009% | 分母是各自纳入的训练文档，不是暴露的试题比例。规则偏向高召回，可能高估真污染；后两者不是全库 |
| 附录 O 图 11–12：原模型换试卷 | 另查连续 10 元组或更长的重叠，量每道题的词元覆盖；同一 7B-2x 模型比较完整评测和子集 | 多数差别小，作者另谈 HellaSwag 的例外。不是上一行的字段规则，不是另训一个模型，也不是语义污染真值 |

附录 O 正文把超过 80% 叫“脏”，比较“非脏”时又写低于 80%；低于 20% 叫“干净”，图 12 图注说超过 20% 为“非干净”。不要据此推断恰等于阈值的程序行为。**自己做一张互斥表**，例如规定低于 20%、20% 到 80% 含两端、高于 80%；那么“非脏”明确包括 80%。这只是教学约定。更宽的门槛可能会带来误报，更严的又可能漏报。[L14 资料：DCLM 表 7 删除了什么](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-overlap)

FineWeb v2 §4.2 用 Paloma 比领域贴合度时，作者**有意不做去污染**。较低的困惑度可以帮助比较对那类文字的覆盖，不能直接当作已经排除泄漏的泛化成绩。§3.7 写的是发布时对电子邮件和公共 IP 地址做匿名化；这不等于所有个人信息都消失了。[L14 资料：领域贴合与评测分开看](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-domain)

### 现在给最初那三个人写一句他们都能签字的话

**先过滤再按规范化全文去重，四篇留下三篇。** 对两题各保护连续三词，库存 A′ 命中题一；截至第三次抽取，完整查过 B、C、B，精确命中 **0/3 篇次，0/2 题**。没有检查改写和其他训练阶段，没有可供比较的模型成绩。不能据此说过滤提升了质量，也不能说所有污染风险都不存在。

<details>
<summary>换成自己的数据，怎样写完这份结论而不夸大？</summary>

先给出比较的干预、固定模型和预算、评测版本与配方搜索成本；再列每站输入输出、转换与删除原因、计数分母、去重范围和代表。另列真实消费量、权重、重复和打包损失。报告检查的训练总体、比对清单、时间、粒度、检测及核验版本、不可读范围。列出命中分母、人工抽样权重、误报漏报和不能判的部分。

若比较分数，写清是完整题库还是子集；若删过训练内容，写清删到哪一层、有没有重做序列和从头训练、补量材料与预算，报差值的不确定性。最后列出没有触及的信息通道和不能推广的版本。没有实际数据，就只给设计，不编一张零命中表。

</details>

## 10. 换一个条件，先自己判断

<details>
<summary>1．同一模型、同样词元数，换分词器后能把分差全归给数据吗？</summary>

不能。文字覆盖、切块和预测单位都可能变化。要么固定分词器，要么明确在比较两个完整系统。

</details>

<details>
<summary>2．质量通过 480/600，累计也留下了八成吗？</summary>

相对提取后的 900 篇只有 53.33%，相对 1,000 条原始抓取记录是 48%。词元的本步保留率另算 60,000/72,000。[重放两根尺](#/c/stanford-cs336-2026/lec/ext13?v=notes&section=retention)。

</details>

<details>
<summary>3．两条规则报告 200、150，重叠 100，一共删几篇？</summary>

同一原始总体上的固定集合合计 250 篇。先删 200，第二步新增 50，分母变成 800。

</details>

<details>
<summary>4．A 和 C 明明有同样的词，怎么会完全不像？</summary>

单词集合的 Jaccard 为 1，连续词二元组没有一个相同，为 0。先问保不保留顺序。

</details>

<details>
<summary>5．每对候选都复查了真实相似度，还会漏吗？</summary>

会。根本没入选的高相似对不会出现在核验桌上。[第三对在哪儿消失](#/c/stanford-cs336-2026/lec/ext13?v=notes&section=gate)？

</details>

<details>
<summary>6．相似度 0.75 在 FineWeb 参数下必被合并吗？</summary>

直接匹配的理想概率约 77%，不保证命中。反过来，没直接命中也可能经第三篇连进同一簇。

</details>

<details>
<summary>7．阈值是 0.6，为什么还能删掉与代表只有 1/3 相似的 W？</summary>

U 与 W 都和 V 达到 2/3。代表按连通分量选，不是逐一要求与代表相似度达标。

</details>

<details>
<summary>8．两万词的小库分到十万词预算的一半，平均几遍？</summary>

在上述口径下是 50,000/20,000，即 2.5 遍。若“一半”指文档抽取概率，就还缺长度和打包信息。

</details>

<details>
<summary>9．两段长度相加为 11，一题才 10 词，怎么填覆盖率？</summary>

先合并位置。半开区间 `[0,6)` 和 `[4,9)` 相交两个位置，覆盖九个不同位置，填 90%。

</details>

<details>
<summary>10．人工只查报告的二十项，能估计漏报吗？</summary>

不能。还要抽未命中的八十项和困难变体，交代分层样本数和权重。上表里有两项真污染躲在阴性层。

</details>

<details>
<summary>11．随机查一百项零命中，真污染率是零吗？</summary>

不一定。满足独立、均匀、有放回和完美判定时，单侧 95% 上界仍约 2.95%。未知灵敏度不能套这个上界。[看检测迟钝时交点怎样移动](#/c/stanford-cs336-2026/lec/ext13?v=notes&section=zero)。

</details>

<details>
<summary>12．把脏题拿掉，分数差不多，说明训练没有受到影响吗？</summary>

不能。改变试卷只比较同一模型在不同题集上的表现，不能替代训练侧的干预。即使重训也要说明覆盖、补量、其他信息通道和统计波动。

</details>

## 来源、版本与许可

- Percy Liang，Stanford CS336 Spring 2026，[L12 Evaluation](https://www.youtube.com/watch?v=JpAxdTWQJxM)、[L13 Data: Sources, Datasets](https://www.youtube.com/watch?v=-qm0ln33G24)、[L14 Data](https://www.youtube.com/watch?v=5sxHosTLPF8)。课堂定位按英文字幕的主题边界取整到秒，不是录屏换页时间；未核音。
- Guilherme Penedo、Hynek Kydlíček、Loubna Ben Allal、Anton Lozhkov、Margaret Mitchell、Colin Raffel、Leandro von Werra、Thomas Wolf，[*The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale*](https://arxiv.org/abs/2406.17557v2)，v2，2024-10-31。使用 §3.1、§3.4、§3.7 的发布处理、§4.2、附录 B、E.1 和图 13 图注。数据另按 [ODC-By v1.0](https://opendatacommons.org/licenses/by/1-0/) 并受 Common Crawl 使用条款约束。
- Jeffrey Li、Alex Fang、Georgios Smyrnis、Maor Ivgi 等，[*DataComp-LM: In search of the next generation of training sets for language models*](https://arxiv.org/abs/2406.11794v4)，v4，2025-04-21。使用 §§3.1–3.5、§§4.5–4.6 与表 6–7、附录 C.1–C.3、附录 O 表 25 与图 11–12 的图注和讨论。未据图重建散点，也不推断未写明的实现。
- 两篇论文均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。指定章节译文和论文精读分别在 L14 的 [FineWeb](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-trial) 和 [DataComp-LM](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-budget) 部分。这里另行组织问题，加入原创短文、对照、概率推导、图和自测，不是论文译文。论文许可不延伸到第三方数据、网页、权重或图像；未再发布语料。
