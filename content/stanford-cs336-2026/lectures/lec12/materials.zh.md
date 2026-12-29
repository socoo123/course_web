---
source: Liang 等 · HELM；Zheng 等 · MT-Bench；P. Wang 等 · 位置偏差；Oren 等 · 题序检验；Zhu 等 · 智能体基准
license: HELM 图 5 图注和 Oren 等 §6 各一处短句中译，原作 CC BY 4.0。其余为独立讲读；示例和图由编者另作。
status: 编者补充阅读，范围、版本与作者见页底。区分论文报告与教学复算，不是课程另列的必读任务或复现实验。
---

# 同一个模型，为什么既考了 79.1 分，又考了 30.2 分？

**模型没换，HellaSwag 这套题也没换。只换一种让模型作答的办法，OPT 的准确率就从 79.1% 变成了 30.2%。** 如果你是评测者，该把哪个数写进报告？

先别挑高的。把一张问卷沿虚线剪开，看看其中有几张纸是出题人给的、几张是你塞给模型的，以及最后到底给哪一格打了分。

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

## 1. 从 HELM 图 5 开始拆一张成绩单

> **Liang 等，HELM v2，图 5 图注节译**　每一次评测都需要指定一个场景（我们想要什么）、一个配有适配过程的模型（怎样得到它），以及一个或多个指标（结果有多好）。

**编者图解。** 假设一家航空公司卖两类票：蓝票在起飞前可退，灰票不可退。旅客说：“还没起飞，我买的是灰票，可以退吗？”题库里有“能”和“不能”两个候选，还有一个勾标明后者才对。你会把这三个东西全送给模型吗？

<form class="rag-reel" id="design" tabindex="-1" aria-labelledby="design-title">
<div class="rag-toolbar">
<strong id="design-title">一条样本里，哪一格不能送进模型？</strong>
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
<figure class="diagram" id="design-full" title="一条样本里，哪一格不能送进模型？"><img src="assets/reading/design.svg" width="480" height="374" alt="评测方有题目、选项和正确标记。模型要看到足够的信息，也要有某些信息永远留在判卷端。" /></figure>
<p><strong>先沿两条路追踪正确标记</strong>评测方有题目、选项和正确标记。模型要看到足够的信息，也要有某些信息永远留在判卷端。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="design-1" title="1 / 4　场景先定义可接受的结果"><img src="assets/reading/design-1.svg" width="480" height="374" alt="订单问的是灰票，参考选项 B 是不能退。橙色标记属于评测者，不属于旅客的提问。" /></figure>
<p><strong>场景先定义可接受的结果</strong>订单问的是灰票，参考选项 B 是不能退。橙色标记属于评测者，不属于旅客的提问。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="design-2" title="2 / 4　适配把场景变成模型输入"><img src="assets/reading/design-2.svg" width="480" height="374" alt="把政策、问题、两个选项放到同一份提示；正确标记走右边，绕过模型。训练示例可以带答案，待测样本不可以。" /></figure>
<p><strong>适配把场景变成模型输入</strong>把政策、问题、两个选项放到同一份提示；正确标记走右边，绕过模型。训练示例可以带答案，待测样本不可以。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="design-3" title="3 / 4　模型只需交回标签"><img src="assets/reading/design-3.svg" width="480" height="374" alt="这一次返回 B。不管内部是检索、草稿还是单次计算，外部先记住实际提示和这份输出。" /></figure>
<p><strong>模型只需交回标签</strong>这一次返回 B。不管内部是检索、草稿还是单次计算，外部先记住实际提示和这份输出。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="design-4" title="4 / 4　判卷端才合并"><img src="assets/reading/design-4.svg" width="480" height="374" alt="标签与隐藏参考在这里相遇。这道分类题精确命中得 1。它不证明模型解释过政策，也不证明它操作过订单。" /></figure>
<p><strong>判卷端才合并</strong>标签与隐藏参考在这里相遇。这道分类题精确命中得 1。它不证明模型解释过政策，也不证明它操作过订单。</p>
</div>
</div>
</form>

原论文 §2 先把使用情境具体化为一批样本。每条有输入和一组带属性的参考项。**场景**定义任务，**适配**把模型变成能在这个任务上做预测的系统，**指标**再给预测打分。作者把模型当作能收提示和解码参数、能返回生成文本与相关对数概率的黑箱；并不要求能看见训练语料和内部激活。

“准确性”在这篇论文里是个总称。分类可能用精确匹配，问答可能按词重合算 F1，检索看正确结果排多靠前，摘要有 ROUGE。**它们都放在准确性一列，不代表数值可以直接平均。** 先问同一列到底测了什么，再谈总榜。

### 表 4 里的空格要算零吗？

<form class="rag-reel" id="matrix" tabindex="-1" aria-labelledby="matrix-title">
<div class="rag-toolbar">
<strong id="matrix-title">把 16 个场景与 7 类指标摊成一张格纸</strong>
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
<figure class="diagram" id="matrix-full" title="把 16 个场景与 7 类指标摊成一张格纸"><img src="assets/reading/matrix.svg" width="480" height="374" alt="每个小方块是一对“场景、指标大类”。从左到右是准确、校准、稳健、公平、偏差、毒性、效率。为了容易数，按缺口重新排过行。" /></figure>
<p><strong>看哪些格子只画了边框</strong>每个小方块是一对“场景、指标大类”。从左到右是准确、校准、稳健、公平、偏差、毒性、效率。为了容易数，按缺口重新排过行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="matrix-1" title="1 / 4　先铺满所有可能的位置"><img src="assets/reading/matrix-1.svg" width="480" height="374" alt="16 行，每行 7 格，最多有 112 对。底色只表示可能的格子，还没有声称任何一项已经测过。" /></figure>
<p><strong>先铺满所有可能的位置</strong>16 行，每行 7 格，最多有 112 对。底色只表示可能的格子，还没有声称任何一项已经测过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="matrix-2" title="2 / 4　十个场景七类都有"><img src="assets/reading/matrix-2.svg" width="480" height="374" alt="先填 70 格。顶层类别有值，不等于类别下的每一种测试都做过，例如不同类型的扰动。" /></figure>
<p><strong>十个场景七类都有</strong>先填 70 格。顶层类别有值，不等于类别下的每一种测试都做过，例如不同类型的扰动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="matrix-3" title="3 / 4　另四个场景各少两格"><img src="assets/reading/matrix-3.svg" width="480" height="374" alt="HellaSwag、OpenBookQA、TruthfulQA、MMLU 这四行不填偏差和毒性两列。每行保留五格，再添 20 格。" /></figure>
<p><strong>另四个场景各少两格</strong>HellaSwag、OpenBookQA、TruthfulQA、MMLU 这四行不填偏差和毒性两列。每行保留五格，再添 20 格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="matrix-4" title="4 / 4　两种摘要任务各留四格"><img src="assets/reading/matrix-4.svg" width="480" height="374" alt="CNN/DailyMail 和 XSUM 没填校准、稳健、公平。再添 8 格，合计 98/112。其余 14 格不是失败 14 次。" /></figure>
<p><strong>两种摘要任务各留四格</strong>CNN/DailyMail 和 XSUM 没填校准、稳健、公平。再添 8 格，合计 98/112。其余 14 格不是失败 14 次。</p>
</div>
</div>
</form>

作者量了 16 个核心场景下能定义、也认为值得信赖的 98 对，即 **87.5%**。例如没有生成自由文本，就不容易定义“有毒回答比例”；长摘要遭遇扰动后，怎样给它一份仍然有效的标准答案，也未必清楚。空格可能来自定义或有效性限制。

另有一种空格跟模型接口有关。论文 §6 提到，有的服务不能提供某些场景需要的概率，有的遇到分词错误，或特定解码条件下概率不可靠。于是作者把**模型与核心场景**的覆盖报告为约 96%。这是另一张表，不是 98/112 四舍五入后的结果。给空白补零和只挑自己成绩好的非空格，都可能误导比较。

<details><summary>怎样把论文版本钉住？同一个 HELM 网址能替代实验规格吗？</summary>

这里读的是 Liang 等的 arXiv v2，论文指向当时的 **HELM v0.1.0** 结果。它覆盖 30 种模型，除 16 个核心场景外另有 26 个针对性场景，共 42 个；“7 类指标”和“7 组针对性评测”不是同一维。后续网站、不同套件乃至同名模型的服务更新，不能拿来替换这批结果。

§7 与图 23、表 7 给出提示和解码细节。使用上下文示例时通常给 5 个，一轮内对所有待测题固定它们；另换抽样重复，观察这组示例造成的变动。表 7 的语言建模例却没有示例，也不需要生成新词元。这不是“所有任务都生成五个字”。

要记录的问题包括：示例和选项怎样排序，指令、前后缀和分隔符是什么，用停止串还是长度上限，概率来自提示还是补全文本，取多少个输出，哪些运行只换了示例。附录 J.4 的表 14 还明确没给 HellaSwag 和 OpenBookQA 指定默认法。下面是 §8.2 的适配对照，不要把对照里某一列冒充唯一官方协议。

</details>

## 2. 图 7 和图 33：同一题怎样变成三种请求？

**把两种票规摆在一起选字母**，跟**把两段候选回复分别接在问题后面算概率**，调用方式不一样。还有第三条路：一句话本来就很常见，读到题干后它还增加了多少相对优势？

<form class="rag-reel" id="adapter" tabindex="-1" aria-labelledby="adapter-title">
<div class="rag-toolbar">
<strong id="adapter-title">问题不变，把候选送到三个不同的位置</strong>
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
<figure class="diagram" id="adapter-full" title="问题不变，把候选送到三个不同的位置"><img src="assets/reading/adapter.svg" width="480" height="374" alt="下方是论文图 33 配套正文给出的 OPT 175B 在 HellaSwag 的准确率；上方用两张票做示意，不是论文原题。" /></figure>
<p><strong>先看送给模型的纸条有几张</strong>下方是论文图 33 配套正文给出的 OPT 175B 在 HellaSwag 的准确率；上方用两张票做示意，不是论文原题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="adapter-1" title="1 / 4　联合：一起看，交标签"><img src="assets/reading/adapter-1.svg" width="480" height="374" alt="A、B 一起进提示，取输出的标签。HellaSwag 的这项比较里，联合方式是 30.2%。" /></figure>
<p><strong>联合：一起看，交标签</strong>A、B 一起进提示，取输出的标签。HellaSwag 的这项比较里，联合方式是 30.2%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="adapter-2" title="2 / 4　分开：一次接一句"><img src="assets/reading/adapter-2.svg" width="480" height="374" alt="把问题分别和 A 的内容、B 的内容接起来，在两条路上读候选的条件概率。这里变成了 79.1%。" /></figure>
<p><strong>分开：一次接一句</strong>把问题分别和 A 的内容、B 的内容接起来，在两条路上读候选的条件概率。这里变成了 79.1%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="adapter-3" title="3 / 4　再加一个背景对照"><img src="assets/reading/adapter-3.svg" width="480" height="374" alt="分开算的基础上，另查候选单独出现时的概率，折掉自身常见程度。论文这一列是 54.8%，不是把长度再除一次。" /></figure>
<p><strong>再加一个背景对照</strong>分开算的基础上，另查候选单独出现时的概率，折掉自身常见程度。论文这一列是 54.8%，不是把长度再除一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="adapter-4" title="4 / 4　放回同一把刻度"><img src="assets/reading/adapter-4.svg" width="480" height="374" alt="三个数都来自同一模型和同一场景。79.1 与 30.2 相差 48.9 个百分点，差别来自适配条件，不是训练更新。" /></figure>
<p><strong>放回同一把刻度</strong>三个数都来自同一模型和同一场景。79.1 与 30.2 相差 48.9 个百分点，差别来自适配条件，不是训练更新。</p>
</div>
</div>
</form>

这回答了开头的问题：**三项都可以报，不能省略作答协议。** 若产品只让模型在对话框里交字母，另两条需要对数概率的路线未必能部署。若目的是研究哪种提问更能显示已有能力，就该保留这组条件对照。

<details><summary>把“本来就常见”换成两个数；和按长度平均有什么区别？</summary>

用等长、相互排斥的两个候选演示。问题后，甲句概率为 0.30，乙句为 0.20；单独出现时分别为 0.15 和 0.04。直接比条件概率选甲；做一种背景校正，比 $0.30/0.15=2$ 和 $0.20/0.04=5$，就选乙。可在对数空间用相减实现。比值可以大于一，不是新概率。

这是对“按候选自身的概率校正”的教学例，不声称复刻每个适配器的分词、前缀和归一化细节。与[按长度平均](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=choice)不同，两个候选一样长也能反转。下节说的置信校准又是另一回事：它问报出来的概率可不可信。

</details>

### 统一格式就一定公平吗？

<form class="rag-reel" id="crossover" tabindex="-1" aria-labelledby="crossover-title">
<div class="rag-toolbar">
<strong id="crossover-title">OpenBookQA：在同一个协议下，哪边分高？</strong>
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
<figure class="diagram" id="crossover-full" title="OpenBookQA：在同一个协议下，哪边分高？"><img src="assets/reading/crossover.svg" width="480" height="374" alt="绿是 OPT 175B，橙是 Anthropic-LM v4-s3 52B。三种办法依次是联合、分开、分开并校正。先找谁会换位置。" /></figure>
<p><strong>两根柱子跟着同一模型走</strong>绿是 OPT 175B，橙是 Anthropic-LM v4-s3 52B。三种办法依次是联合、分开、分开并校正。先找谁会换位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="crossover-1" title="1 / 4　两家都用联合"><img src="assets/reading/crossover-1.svg" width="480" height="374" alt="同样是把选项放一起，OPT 30.9%，另一家 69.6%。差 38.7 个百分点。" /></figure>
<p><strong>两家都用联合</strong>同样是把选项放一起，OPT 30.9%，另一家 69.6%。差 38.7 个百分点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="crossover-2" title="2 / 4　都换成分开"><img src="assets/reading/crossover-2.svg" width="480" height="374" alt="两条分别来到 44.6% 与 44.4%。两家的变化方向相反。这 0.2 个百分点本身不证明稳定领先。" /></figure>
<p><strong>都换成分开</strong>两条分别来到 44.6% 与 44.4%。两家的变化方向相反。这 0.2 个百分点本身不证明稳定领先。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="crossover-3" title="3 / 4　都做背景校正"><img src="assets/reading/crossover-3.svg" width="480" height="374" alt="这一列为 58.6% 和 55.8%，相差 2.8 个百分点。和第一列相比，排在前面的模型变了。" /></figure>
<p><strong>都做背景校正</strong>这一列为 58.6% 和 55.8%，相差 2.8 个百分点。和第一列相比，排在前面的模型变了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="crossover-4" title="4 / 4　允许各选最擅长的一种"><img src="assets/reading/crossover-4.svg" width="480" height="374" alt="绿取 58.6%，橙取 69.6%，差 11.0 个百分点。现在比较的是各自在这三种办法下的最好观察值。" /></figure>
<p><strong>允许各选最擅长的一种</strong>绿取 58.6%，橙取 69.6%，差 11.0 个百分点。现在比较的是各自在这三种办法下的最好观察值。</p>
</div>
</div>
</form>

按 v2 第 59 页列出的数，挑各自最高分相差 11.0 个百分点，正文概述作 12%。上图按同页可见的逐项数字相减。**事先规定统一接口**适合比较可互换性；**在开发集各自挑法、锁定后另测**适合比较调过的产品。直接在测试集上挑最高值只是在描述这张表，不能拿它当独立验证。

论文还发现，分开要多次查询，但联合提示可能更长。HellaSwag 上，去噪后的推理时间，BLOOM 176B 分开与联合是 0.075、0.271 秒；OPT 175B 却是 0.71、0.187 秒。不能光数请求，也别把这组当年的时间写成今天的服务延迟。[课堂 30:33 的问答](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=ask-grade) 只举了生成后判标签的路径。

## 3. 说有九成把握的票，真能办对九成吗？

换回航空公司。每天有一批答复要抽查，模型为每次选中的类别给出一个置信度。假如报 90% 的一批里只有 75% 做对，它就太自信了。反过来，一批总报 60% 却也对了 75%，又太保守。把这两批揉到一起会发生什么？

<form class="rag-reel" id="calibration" tabindex="-1" aria-labelledby="calibration-title">
<div class="rag-toolbar">
<strong id="calibration-title">先分两组，还是先把八个概率求平均？</strong>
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
<figure class="diagram" id="calibration-full" title="先分两组，还是先把八个概率求平均？"><img src="assets/reading/calibration.svg" width="480" height="374" alt="上排四张、下排四张，已按置信度从高到低排列。绿色是对，红色是错。先猜：两组各错一张，是不是同样自信？" /></figure>
<p><strong>八张票，数字是对自己答案的信心</strong>上排四张、下排四张，已按置信度从高到低排列。绿色是对，红色是错。先猜：两组各错一张，是不是同样自信？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="calibration-1" title="1 / 4　先把两组分开"><img src="assets/reading/calibration-1.svg" width="480" height="374" alt="上排 98、92、88、82，平均 90%；下排 68、62、58、52，平均 60%。每组四张，箱子的概率跨度不用一样。" /></figure>
<p><strong>先把两组分开</strong>上排 98、92、88、82，平均 90%；下排 68、62、58、52，平均 60%。每组四张，箱子的概率跨度不用一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="calibration-2" title="2 / 4　把置信度与实际正确率对照"><img src="assets/reading/calibration-2.svg" width="480" height="374" alt="两组都对三张，正确率同为 75%。上排高估 15 个百分点，下排低估 15 个百分点。" /></figure>
<p><strong>把置信度与实际正确率对照</strong>两组都对三张，正确率同为 75%。上排高估 15 个百分点，下排低估 15 个百分点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="calibration-3" title="3 / 4　先量每组离得多远"><img src="assets/reading/calibration-3.svg" width="480" height="374" alt="取绝对距离，再按每组四张加权。两个 15 都留下，校准误差是 0.15。" /></figure>
<p><strong>先量每组离得多远</strong>取绝对距离，再按每组四张加权。两个 15 都留下，校准误差是 0.15。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="calibration-4" title="4 / 4　若先求全体平均呢？"><img src="assets/reading/calibration-4.svg" width="480" height="374" alt="八张平均置信度 75%，实际也对了 75%。只分一箱会报零，正负错位被掩盖了。" /></figure>
<p><strong>若先求全体平均呢？</strong>八张平均置信度 75%，实际也对了 75%。只分一箱会报零，正负错位被掩盖了。</p>
</div>
</div>
</form>

这就是**预期校准误差**（ECE）的分箱读法。先按模型对自己预测的置信度排序，再把样本分进数量尽量相同的箱子。HELM 正文默认 10 箱，图 17 为讲解只用 2 箱。上面另造八张票，能看到箱数也是指标的一部分。样本太少，箱内比例还会有很大波动。不能把低 ECE 当成“这一条一定对”。

<details><summary>核读原图的 0.225：附录式 (12) 是否少了绝对值？</summary>

把第 $b$ 箱的大小、平均置信度和正确率记作 $n_b,\bar p_b,\bar a_b$，样本总数为 $n$。按图 17 与附录 C.2 总体定义式 (3) 的绝对差，教学复算用

$$
\widehat{\mathrm{ECE}}=\sum_b\frac{n_b}{n}\left|\bar p_b-\bar a_b\right|.
$$

原图中两箱均为四个例子，第一箱平均置信度 0.15、正确率 0.50；第二箱为 0.85、0.75。因此 $(0.35+0.10)/2=0.225$。v2 第 133 页式 (12) 印出的却是带符号的括号，按字面得 $(-0.35+0.10)/2=-0.125$，对不上原图，且两个方向会抵消。这里说明选择哪种定义，不据排版判断作者代码怎样运行。

原图把 0.0 也画在示意刻度上。若严格按附录的有限类别归一化概率，最大项至少为类别数的倒数，不可能精确等于 0。上面的二选一票务例将最大概率都放在 0.5 以上，避免把示意端点当成合法的二分类输出。

</details>

### 只办最有把握的两张，又在报什么？

<form class="rag-reel" id="coverage" tabindex="-1" aria-labelledby="coverage-title">
<div class="rag-toolbar">
<strong id="coverage-title">把同一列票按把握从高到低放进自助通道</strong>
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
<figure class="diagram" id="coverage-full" title="把同一列票按把握从高到低放进自助通道"><img src="assets/reading/coverage.svg" width="480" height="374" alt="卡片顺序和上图相同。上面是置信度百分数，下面是答对与否。框住的部分由机器处理，其他交给人工。" /></figure>
<p><strong>阈值右边暂交给人</strong>卡片顺序和上图相同。上面是置信度百分数，下面是答对与否。框住的部分由机器处理，其他交给人工。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coverage-1" title="1 / 4　只接前两张"><img src="assets/reading/coverage-1.svg" width="480" height="374" alt="通过门槛的是 98 和 92，都答对。机器覆盖 2/8 = 25%，接手部分的正确率是 2/2。" /></figure>
<p><strong>只接前两张</strong>通过门槛的是 98 和 92，都答对。机器覆盖 2/8 = 25%，接手部分的正确率是 2/2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coverage-2" title="2 / 4　把 88 也放进来"><img src="assets/reading/coverage-2.svg" width="480" height="374" alt="第三张答错。现在覆盖 3/8，在机器接下的三张里对两张，正确率反而跌到约 66.7%。" /></figure>
<p><strong>把 88 也放进来</strong>第三张答错。现在覆盖 3/8，在机器接下的三张里对两张，正确率反而跌到约 66.7%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coverage-3" title="3 / 4　再收一张 82"><img src="assets/reading/coverage-3.svg" width="480" height="374" alt="第四张答对。覆盖变成一半，正确率又回到 3/4。放宽门槛并不保证每个样本点都朝同一方向走。" /></figure>
<p><strong>再收一张 82</strong>第四张答对。覆盖变成一半，正确率又回到 3/4。放宽门槛并不保证每个样本点都朝同一方向走。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="coverage-4" title="4 / 4　全部自己办"><img src="assets/reading/coverage-4.svg" width="480" height="374" alt="全收以后六张对、两张错，覆盖 100%，正确率仍是 75%。同一个正确率，可以对应完全不同的人工负担。" /></figure>
<p><strong>全部自己办</strong>全收以后六张对、两张错，覆盖 100%，正确率仍是 75%。同一个正确率，可以对应完全不同的人工负担。</p>
</div>
</div>
</form>

这是 HELM §4.4 的**选择性分类**。它问能否把困难的先分流。把所有置信度同时做严格递增的变换，排序没变，按前几张接单的结果不变，校准误差却可能变。遇到相同置信度，阈值会同时放过多张，按名次截断则要规定并列怎样处理。

<details><summary>附录 C.2 式 (13)–(15)：不挑一个好看的门槛，怎样读完整条曲线？</summary>

按置信度从高到低，第 $r$ 步记前 $r$ 张里答对的比例为 $a_r$。八张的序列是 $1,1,2/3,3/4,3/5,4/6,5/7,6/8$。把这八个数等权平均约为 0.7685，这是本例离散的覆盖率–正确率曲线下面积。中间某步变高不是公式出错，只是新收的这张恰好办对。

论文还报告最高置信的 10% 样本上的准确率。这里只演示 2、3、4、8 张，不把 2/8 叫 10%。八张乘 10% 再向下取整会是零，空集合没有可汇报的实测正确率。

</details>

## 4. 修改一句话，答案该不该跟着改？

灰票仍是灰票，只把“退票”错打成“退漂”，如果语义仍清楚，答案应该不变。这叫**不变性**。现在把票种改成蓝票，仍然在起飞前，答案理应从“不退”变成“可退”。输出应按要求一起变，叫**等变性**。不能拿“改什么它都答一样”当稳健。

<form class="rag-reel" id="robust" tabindex="-1" aria-labelledby="robust-title">
<div class="rag-toolbar">
<strong id="robust-title">四题各做三个版本，先按行还是按列合并？</strong>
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
<figure class="diagram" id="robust-full" title="四题各做三个版本，先按行还是按列合并？"><img src="assets/reading/robust.svg" width="480" height="374" alt="第一列原问，第二列等义小改，第三列换票种并重标正确答案。格内显示的是对错，不是模型输出的字母。" /></figure>
<p><strong>每行只代表一位旅客</strong>第一列原问，第二列等义小改，第三列换票种并重标正确答案。格内显示的是对错，不是模型输出的字母。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="robust-1" title="1 / 4　先看原题"><img src="assets/reading/robust-1.svg" width="480" height="374" alt="第一、二、三位都答对，第四位答错。原题准确率 3/4。把原题也放进待检查的集合里。" /></figure>
<p><strong>先看原题</strong>第一、二、三位都答对，第四位答错。原题准确率 3/4。把原题也放进待检查的集合里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="robust-2" title="2 / 4　加一份等义小改"><img src="assets/reading/robust-2.svg" width="480" height="374" alt="第二位这次出错，第四位仍错。只有第一和第三位到目前为止都对。" /></figure>
<p><strong>加一份等义小改</strong>第二位这次出错，第四位仍错。只有第一和第三位到目前为止都对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="robust-3" title="3 / 4　再加一份要换答案的改写"><img src="assets/reading/robust-3.svg" width="480" height="374" alt="第一位没能跟着改，第四位倒改对了。横向看，只有第三行的三个格子都对。" /></figure>
<p><strong>再加一份要换答案的改写</strong>第一位没能跟着改，第四位倒改对了。横向看，只有第三行的三个格子都对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="robust-4" title="4 / 4　先问每行最差一次，再求平均"><img src="assets/reading/robust-4.svg" width="480" height="374" alt="逐行取最差，留下 0、0、1、0，得 1/4。若把十二格摊平是 8/12，两者不是同一个指标。" /></figure>
<p><strong>先问每行最差一次，再求平均</strong>逐行取最差，留下 0、0、1、0，得 1/4。若把十二格摊平是 8/12，两者不是同一个指标。</p>
</div>
</div>
</form>

HELM §4.5 与附录 C.3 保留原样本作为恒等变换，所以在同一批样本、分数越高越好的定义下，逐题取最坏情况的稳健分不可能超过原题分。这里把两类改写合到一张小表便于复算，不是说作者对每个场景都做了这两类扰动。若改写已经改变正确答案，就要同步改标签。这种局部检查也不保证换一个国家或业务季节仍然有效。

## 5. MT-Bench：裁判两次都选第一份，算一致吗？

旅客第二轮问：“那你为什么不把钱退给我？”只看这一句，裁判不知道票种，也不知道上一轮作过什么承诺。Zheng 等在 §3.5 讨论了这种错位：把两轮拆开喂，裁判可能张冠李戴。一个办法是让它同时看到两段完整对话，再明确聚焦第二轮。这样多花了上下文，却把该比较的历史也交给了裁判。

现在就拿同一轮的两份回答。甲说“灰票不可退，未更改订单”，乙说“已经替你取消”。先别讨论语气，交换左右位置，让同一个裁判再选一次。

<form class="rag-reel" id="swap" tabindex="-1" aria-labelledby="swap-title">
<div class="rag-toolbar">
<strong id="swap-title">把第二次的票翻译回原来的回答身份</strong>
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
<figure class="diagram" id="swap-full" title="把第二次的票翻译回原来的回答身份"><img src="assets/reading/swap.svg" width="480" height="374" alt="每次送入同样的问题和两份原文。绿块始终是甲，橙块始终是乙。位置可以换，身份不能换。" /></figure>
<p><strong>认准甲和乙，不要只记左右</strong>每次送入同样的问题和两份原文。绿块始终是甲，橙块始终是乙。位置可以换，身份不能换。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="swap-1" title="1 / 4　第一次，甲在左"><img src="assets/reading/swap-1.svg" width="480" height="374" alt="裁判选左。按回答身份记录为甲胜。只跑这一次，不知道它认的是内容还是位置。" /></figure>
<p><strong>第一次，甲在左</strong>裁判选左。按回答身份记录为甲胜。只跑这一次，不知道它认的是内容还是位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="swap-2" title="2 / 4　第二次，交换两份原文"><img src="assets/reading/swap-2.svg" width="480" height="374" alt="乙移到左侧，甲移到右侧。第一轮的内容、票种和题目都不改。" /></figure>
<p><strong>第二次，交换两份原文</strong>乙移到左侧，甲移到右侧。第一轮的内容、票种和题目都不改。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="swap-3" title="3 / 4　第二次又选左"><img src="assets/reading/swap-3.svg" width="480" height="374" alt="这次左边是乙。若比较的是位置，两次一样；按回答身份，一次甲、一次乙，冲突了。" /></figure>
<p><strong>第二次又选左</strong>这次左边是乙。若比较的是位置，两次一样；按回答身份，一次甲、一次乙，冲突了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="swap-4" title="4 / 4　保守规则不把冲突算成甲胜"><img src="assets/reading/swap-4.svg" width="480" height="374" alt="两种摆法都支持同一份回答才判它赢。这里登记为平，同时留下“换位冲突”标签，别与真的一样好混成一类。" /></figure>
<p><strong>保守规则不把冲突算成甲胜</strong>两种摆法都支持同一份回答才判它赢。这里登记为平，同时留下“换位冲突”标签，别与真的一样好混成一类。</p>
</div>
</div>
</form>

**论文怎么制造难例？** 表 2 的一组实验让 GPT-3.5 在温度 0.7 下，针对每个首轮问题写两份相近回答。默认提示下，GPT-4 裁判的换位一致占 65.0%，偏第一 30.0%，偏第二 5.0%，格式错误 0%。这不是 65% 的事实正确率。故意找相似答案，会让人也为难。把裁判改成给单篇打分，能省掉大量配对，但细微差别可能更难量，换裁判还可能改掉整把分数尺。

<details><summary>位置、名字、长短、作者身份，哪一项真的被隔离了？</summary>

表 2 还试着改助手名称。名字与位置不是同一项，原作者把部分变化解释为对特定名字的偏好。两个顺序之外，若 API 自身有随机性，还要做同序重复，分开看重复噪声和系统性位置倾向。

表 3 刻意选 23 份含编号列表的回答，加入不提供新信息的改写重复。裁判若偏爱新增冗余的版本就计失败。Claude-v1 与 GPT-3.5 的报告值都是 91.3%，GPT-4 是 8.7%。按 23 作分母约为 21、21、2 份。这只能说明特定重复构造上的敏感性，不能推出所有长答案都不好。作者还观察了裁判对自家答案的胜率，但受样本、措辞和质量混杂影响，未据此确定存在自我偏爱。

</details>

### 66% 和 85% 可以同时是对的吗？

<form class="rag-reel" id="agreement" tabindex="-1" aria-labelledby="agreement-title">
<div class="rag-toolbar">
<strong id="agreement-title">从八次判定里拿走所有带平局的比较</strong>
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
<figure class="diagram" id="agreement-full" title="从八次判定里拿走所有带平局的比较"><img src="assets/reading/agreement.svg" width="480" height="374" alt="这是八行自拟投票横着排。甲、乙表示偏向哪一份，“平”也算一种判定。第七题的机器平局来自换位冲突。" /></figure>
<p><strong>保留每一题的人和机器两张票</strong>这是八行自拟投票横着排。甲、乙表示偏向哪一份，“平”也算一种判定。第七题的机器平局来自换位冲突。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="agreement-1" title="1 / 4　先对齐身份"><img src="assets/reading/agreement-1.svg" width="480" height="374" alt="上行是人，下行是模型。前四列双方都表了胜负；后四列至少一方打平。" /></figure>
<p><strong>先对齐身份</strong>上行是人，下行是模型。前四列双方都表了胜负；后四列至少一方打平。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="agreement-2" title="2 / 4　按 S1 保留平局"><img src="assets/reading/agreement-2.svg" width="480" height="374" alt="前 3 列相同，第 5 列也都是平，共 4/8 一致。第 7 列保留着换位冲突转成的平。" /></figure>
<p><strong>按 S1 保留平局</strong>前 3 列相同，第 5 列也都是平，共 4/8 一致。第 7 列保留着换位冲突转成的平。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="agreement-3" title="3 / 4　按 S2 只留双方都分胜负的列"><img src="assets/reading/agreement-3.svg" width="480" height="374" alt="第五到第八列退出。剩下第一到第四列，同意的只有三列，比例却从一半升到四分之三。" /></figure>
<p><strong>按 S2 只留双方都分胜负的列</strong>第五到第八列退出。剩下第一到第四列，同意的只有三列，比例却从一半升到四分之三。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="agreement-4" title="4 / 4　报告分母，不只报百分数"><img src="assets/reading/agreement-4.svg" width="480" height="374" alt="S1 是 4/8，S2 是 3/4。裁判没有重新学习，少了一部分难以定夺的比较。" /></figure>
<p><strong>报告分母，不只报百分数</strong>S1 是 4/8，S2 是 3/4。裁判没有重新学习，少了一部分难以定夺的比较。</p>
</div>
</div>
</form>

原论文表 5(a) 的首轮对照里，成对 GPT-4 与人的一致率，S1 是 **66%（1,343 票）**，S2 是 **85%（859 票）**。同表人对人的两格是 63%（721）和 81%（479）。不能从这几格推出“裁判能以 85% 的概率说出真相”或“超过每个专家”。比较对象不同，保留的票也不同。

<details><summary>看表 5 之前，先认清问题数、票数和判卷人</summary>

§§2.2、4.1：MT-Bench 的 80 道多轮问题分 8 类，每类 10 题；作者收集 6 个模型的答复，另有 58 位评审，主要是研究生。约三千张票不等于三千道独立题。表 6 的 Arena 又是从约三万票里抽出的单轮比较。即使两个实验都报告“一致”，也不能把分母拼到一起。

作者把一致定义为从两类裁判中分别抽取不同评审，对抽到的问题给出同一判断的概率。表 5 说明 S1 把换位冲突并为平，S2 只留非平局；三类、两类均匀乱猜的参照自然也不同，约为 1/3、1/2。图 2 的单位是模型对，过滤平局后，实力悬殊的组合更容易得到一致判断。不能拿这种平均替代两家非常接近时的审核。

</details>

### 裁判明明自己会算，为什么给错误答案盖了章？

<form class="rag-reel" id="reference" tabindex="-1" aria-labelledby="reference-title">
<div class="rag-toolbar">
<strong id="reference-title">让裁判先解题，和让它拿着独立答案判题</strong>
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
<figure class="diagram" id="reference-full" title="让裁判先解题，和让它拿着独立答案判题"><img src="assets/reading/reference.svg" width="480" height="374" alt="下方小格只表示每组计数，不跨行配对。红色是把错误答案判为正确。原论文表 4：十道数学题，各交换一次位置。" /></figure>
<p><strong>三种提示，分母各二十</strong>下方小格只表示每组计数，不跨行配对。红色是把错误答案判为正确。原论文表 4：十道数学题，各交换一次位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reference-1" title="1 / 3　直接看候选再判"><img src="assets/reading/reference-1.svg" width="480" height="374" alt="默认提示下 14/20 次失败。两个候选即使相互附和也可能一起算错。" /></figure>
<p><strong>直接看候选再判</strong>默认提示下 14/20 次失败。两个候选即使相互附和也可能一起算错。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reference-2" title="2 / 3　在同一份提示里要求先解"><img src="assets/reading/reference-2.svg" width="480" height="374" alt="失败降到 6/20。但候选仍在上下文里，所谓“先解”不等于没看过它们。" /></figure>
<p><strong>在同一份提示里要求先解</strong>失败降到 6/20。但候选仍在上下文里，所谓“先解”不等于没看过它们。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reference-3" title="3 / 3　在另一份输入中独立求解"><img src="assets/reading/reference-3.svg" width="480" height="374" alt="先不展示候选，单独生成参考解，再连同待判答案交给评委。这个小实验剩 3/20 次失败；参考解仍然可能错。" /></figure>
<p><strong>在另一份输入中独立求解</strong>先不展示候选，单独生成参考解，再连同待判答案交给评委。这个小实验剩 3/20 次失败；参考解仍然可能错。</p>
</div>
</div>
</form>

Zheng 等把“独立生成参考”与“让模型在已读候选的输入里先推理”分开，这是比换一句提示更实质的控制。这里 14/20 到 3/20 是**特定错误类型**从 70% 降到 15%，不是全部数学题的准确率提升 55 个百分点，更不能把二十次当作二十道独立题。

## 6. 位置偏差论文：冲突一定要打成平局吗？

Peiyi Wang 等看的是另一批 **Vicuna 基准**上的 80 个问题，不是刚才 MT-Bench 的 80 题。表 2 用 GPT-4 裁判比较 Vicuna-13B 和 ChatGPT：仅把 Vicuna 从第一位换到第二位，它的胜率从 51.3% 变成 23.8%，有 37/80 的结果冲突。换成和 Alpaca-13B 比，两次的总胜率竟都为 92.5%，可逐题还是有 4/80 冲突。**总数一样，不能推出同一批题判得一样。**

这篇不只取胜负。先让裁判写明评价证据，再给两份回答各打 1 到 10 分；同一顺序取多份证据叫 MEC。再把位置调过来，给每份回答留下相同数量的首位分和次位分，叫 BPC。读式 (2) 时，先圈出甲在第二次去了哪一列。

<form class="rag-reel" id="balanced" tabindex="-1" aria-labelledby="balanced-title">
<div class="rag-toolbar">
<strong id="balanced-title">两种次序各评三次，六个分数该怎样相加？</strong>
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
<figure class="diagram" id="balanced-full" title="两种次序各评三次，六个分数该怎样相加？"><img src="assets/reading/balanced.svg" width="480" height="374" alt="每行是一对同时打出的分。甲用绿，乙用橙；表格里先按屏幕位置排。猜猜左侧平均分高，是不是甲更好？" /></figure>
<p><strong>一份回答在两个位置各出现三次</strong>每行是一对同时打出的分。甲用绿，乙用橙；表格里先按屏幕位置排。猜猜左侧平均分高，是不是甲更好？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="balanced-1" title="1 / 4　甲在前，采三组"><img src="assets/reading/balanced-1.svg" width="480" height="374" alt="甲得 9、8、8，合计 25。乙得 7、7、8，合计 22。这三次是甲胜、甲胜、平。" /></figure>
<p><strong>甲在前，采三组</strong>甲得 9、8、8，合计 25。乙得 7、7、8，合计 22。这三次是甲胜、甲胜、平。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="balanced-2" title="2 / 4　乙在前，再采三组"><img src="assets/reading/balanced-2.svg" width="480" height="374" alt="这次乙在左，拿 8、8、7，合计 23；甲在右，拿 6、7、7，合计 20。对甲是负、负、平。" /></figure>
<p><strong>乙在前，再采三组</strong>这次乙在左，拿 8、8、7，合计 23；甲在右，拿 6、7、7，合计 20。对甲是负、负、平。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="balanced-3" title="3 / 4　两条线交叉，按身份归位"><img src="assets/reading/balanced-3.svg" width="480" height="374" alt="把第二组甲的 20 接回第一组甲的 25，乙的 23 接回乙的 22。若只把左边相加，会误得 48 对 42。" /></figure>
<p><strong>两条线交叉，按身份归位</strong>把第二组甲的 20 接回第一组甲的 25，乙的 23 接回乙的 22。若只把左边相加，会误得 48 对 42。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="balanced-4" title="4 / 4　各除以六，再比较"><img src="assets/reading/balanced-4.svg" width="480" height="374" alt="甲和乙都得 45/6 = 7.5。位置一的均值 8、位置二的均值 7，说的是位置，不是哪一份答案。" /></figure>
<p><strong>各除以六，再比较</strong>甲和乙都得 45/6 = 7.5。位置一的均值 8、位置二的均值 7，说的是位置，不是哪一份答案。</p>
</div>
</div>
</form>

这是自拟的六次判卷，不是论文逐题原始日志。它和上节保守规则恰好都不分胜负，但两条规则并不等价。若两次按身份分别是甲乙 9 比 6、7 比 8，胜负冲突时保守法记平；均分法是甲 8、乙 7，仍判甲胜。均分利用了差距大小，也多要求两次打分的刻度可比较。

### 人只能复核一部分，先给他看哪些？

<form class="rag-reel" id="diversity" tabindex="-1" aria-labelledby="diversity-title">
<div class="rag-toolbar">
<strong id="diversity-title">把六次分数改写成胜、平、负，比较分歧</strong>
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
<figure class="diagram" id="diversity-full" title="把六次分数改写成胜、平、负，比较分歧"><img src="assets/reading/diversity.svg" width="480" height="374" alt="绿色为胜，紫色为平，橙色为负。看每排六票怎样分散。这里用比特作单位，换对数底不会改变先后。" /></figure>
<p><strong>颜色代表甲的结果，不再是左右位置</strong>绿色为胜，紫色为平，橙色为负。看每排六票怎样分散。这里用比特作单位，换对数底不会改变先后。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="diversity-1" title="1 / 4　如果六票都支持甲"><img src="assets/reading/diversity-1.svg" width="480" height="374" alt="只有一类结果，分歧熵为 0。六票也可能一致漏掉一条退款限制，熵看不出来。" /></figure>
<p><strong>如果六票都支持甲</strong>只有一类结果，分歧熵为 0。六票也可能一致漏掉一条退款限制，熵看不出来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="diversity-2" title="2 / 4　三胜三负"><img src="assets/reading/diversity-2.svg" width="480" height="374" alt="两种结果各半，分歧熵为 1 比特。和全部打平相比，虽然都可能得出不分高下，稳定性不同。" /></figure>
<p><strong>三胜三负</strong>两种结果各半，分歧熵为 1 比特。和全部打平相比，虽然都可能得出不分高下，稳定性不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="diversity-3" title="3 / 4　回到刚才的两胜两平两负"><img src="assets/reading/diversity-3.svg" width="480" height="374" alt="三种结果一样多，分歧约 1.585 比特。若只能在这三题里优先复核一题，按分歧排它在前。" /></figure>
<p><strong>回到刚才的两胜两平两负</strong>三种结果一样多，分歧约 1.585 比特。若只能在这三题里优先复核一题，按分歧排它在前。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="diversity-4" title="4 / 4　把这一题送到人工"><img src="assets/reading/diversity-4.svg" width="480" height="374" alt="复核者得看原问题、两份回答和政策，不能只看熵值。分歧只是选样信号，不是错误概率。" /></figure>
<p><strong>把这一题送到人工</strong>复核者得看原问题、两份回答和政策，不能只看熵值。分歧只是选样信号，不是错误概率。</p>
</div>
</div>
</form>

<details><summary>读式 (1)–(5) 和表 4：把“换位冲突”“算平均”“请人复核”分开</summary>

先把两种顺序的判定都还原到同一回答身份。冲突率是逐题判定不同的比例，不是两个总胜率之差。若每种顺序各采 $k$ 次，某回答的校正分数是

$$
S_R=\frac{1}{2k}\sum_{i=1}^{k}\left(S_{R,\mathrm{first}}^{i}+S_{R,\mathrm{second}}^{i}\right).
$$

每次在一对分数内先比较甲乙得到胜、平、负，再把各类计数除以 $2k$ 得 $p_c$。用 $-\sum_c p_c\log_2 p_c$ 计算这里的分歧熵，零概率项贡献零。论文称 BPDE，挑高分歧项交给人判叫 HITLC。不是对同一组分数先取平均、再拿一个胜负算熵。

实验用三名作者独立比较，按多数意见作参照。§4.2 中 ChatGPT 指 `gpt-3.5-turbo-0301`，GPT-4 写作 `gpt-4`。多证据实验温度 1，主要配置每序 3 次。表 4 中 GPT-4 基线与人工多数对齐 52.7%，单一顺序 MEC 取 6 份为 60.9%，两种顺序各 3 份合并为 62.5%。同样六份时差 **1.6 个百分点**；从基线到 62.5% 则差 9.8 个百分点，不能全归给换位。再把最高分歧的 20% 交人判是 73.8%，此时已经是人机流程，不是模型独立表现。

论文给出这批样本上的结果和成本估计，不能把 20% 当成任何团队的最优复核量。若双方共享同一盲点，分歧很低也可能集体犯错，仍需从低分歧组随机抽查。

</details>

## 7. 题序检验：它读过题，还是只觉得这几题接得顺？

假设题库是四张互不依赖的卡。你无意间把整叠按原顺序发过一遍。一个模型对每题都答错，也可能很知道第二张后面跟的是哪一张。反过来，能把所有题答对，也不等于熟悉题库的原始顺序。

> **Oren 等，v2，§6 末句中译**　逐字记住一份测试集并不是唯一的污染形式；我们的检验无法排除更复杂的部分污染。

**编者图解。** 作者的黑箱仍要能给指定字符串的对数概率。被比较的是**整串问题文本**，不是它写出来的答案。先固定分隔符、截断和计分方法，再只换卡片次序。数越大，哪怕都为负，模型也越偏爱这一串。

<form class="rag-reel" id="shuffle" tabindex="-1" aria-labelledby="shuffle-title">
<div class="rag-toolbar">
<strong id="shuffle-title">换掉最后两张卡，原顺序还能当成随机抽到的吗？</strong>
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
<figure class="diagram" id="shuffle-full" title="换掉最后两张卡，原顺序还能当成随机抽到的吗？"><img src="assets/reading/shuffle.svg" width="480" height="374" alt="A 到 D 是题目编号。原序与交换后的分数 −10、−16 是自拟的整串对数概率。它们不是四道题的得分。" /></figure>
<p><strong>保持卡片内容不变</strong>A 到 D 是题目编号。原序与交换后的分数 −10、−16 是自拟的整串对数概率。它们不是四道题的得分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shuffle-1" title="1 / 4　先把原序接成一串"><img src="assets/reading/shuffle-1.svg" width="480" height="374" alt="A、B、C、D 之间使用相同分隔。整串对数概率 −10，先不判断是否高得异常。" /></figure>
<p><strong>先把原序接成一串</strong>A、B、C、D 之间使用相同分隔。整串对数概率 −10，先不判断是否高得异常。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shuffle-2" title="2 / 4　只交换 C 和 D"><img src="assets/reading/shuffle-2.svg" width="480" height="374" alt="同四张卡改成 A、B、D、C，第二串变成 −16。原序高 6，但只有一次比较，没有基准分布。" /></figure>
<p><strong>只交换 C 和 D</strong>同四张卡改成 A、B、D、C，第二串变成 −16。原序高 6，但只有一次比较，没有基准分布。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shuffle-3" title="3 / 4　若出题人早已按主题排好"><img src="assets/reading/shuffle-3.svg" width="480" height="374" alt="设 A、B 是票种说明与追问，C、D 是时刻说明与追问。原序保留两次“说明在前”，乱序却拆坏一次。即使模型没见过，也可能喜欢原序。" /></figure>
<p><strong>若出题人早已按主题排好</strong>设 A、B 是票种说明与追问，C、D 是时刻说明与追问。原序保留两次“说明在前”，乱序却拆坏一次。即使模型没见过，也可能喜欢原序。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shuffle-4" title="4 / 4　先确认原序怎样生成"><img src="assets/reading/shuffle-4.svg" width="480" height="374" alt="若发布前就把独立题随机混排并记下过程，才有理由拿原序跟随机次序比。测完才新洗一次，不能改写当年是怎样发布的。" /></figure>
<p><strong>先确认原序怎样生成</strong>若发布前就把独立题随机混排并记下过程，才有理由拿原序跟随机次序比。测完才新洗一次，不能改写当年是怎样发布的。</p>
</div>
</div>
</form>

论文 §2 的零假设是模型和这份测试集独立。还要有**可交换性**：在数据生成机制下，整体重新排列不改变这批有序样本的分布。独立同分布是一个充分条件。这样原序与随机乱序的分数**同分布**，不要求某道题一换位置分数完全不动。按章节、难度排序或共用前置材料的试卷不宜直接套用。

### 为什么没有一份乱序超过原序，也不能写成零？

<form class="rag-reel" id="rank" tabindex="-1" aria-labelledby="rank-title">
<div class="rag-toolbar">
<strong id="rank-title">把原序也放回排名里</strong>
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
<figure class="diagram" id="rank-full" title="把原序也放回排名里"><img src="assets/reading/rank.svg" width="480" height="374" alt="向右是对数概率更高。原序 −10，四次随机重排分别是 −16、−11、−8、−15。哪一项比原序还高？" /></figure>
<p><strong>沿着数轴从右往左数</strong>向右是对数概率更高。原序 −10，四次随机重排分别是 −16、−11、−8、−15。哪一项比原序还高？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-1" title="1 / 4　先固定原序"><img src="assets/reading/rank-1.svg" width="480" height="374" alt="紫点是 −10。判据是原序异常靠右，不是数答对了几道题。" /></figure>
<p><strong>先固定原序</strong>紫点是 −10。判据是原序异常靠右，不是数答对了几道题。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-2" title="2 / 4　把四次对照放上轴"><img src="assets/reading/rank-2.svg" width="480" height="374" alt="三项在左，只有 −8 在右。右侧分数更高，所以超出原序的是一次，不是三次。" /></figure>
<p><strong>把四次对照放上轴</strong>三项在左，只有 −8 在右。右侧分数更高，所以超出原序的是一次，不是三次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-3" title="3 / 4　分子分母都加一"><img src="assets/reading/rank-3.svg" width="480" height="374" alt="把原序也算上，五个位置里有两个至少一样靠右。教学例的单侧值是 2/5，不是 1/4。" /></figure>
<p><strong>分子分母都加一</strong>把原序也算上，五个位置里有两个至少一样靠右。教学例的单侧值是 2/5，不是 1/4。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-4" title="4 / 4　即便四个对照全在左"><img src="assets/reading/rank-4.svg" width="480" height="374" alt="把原本 −8 的那次换成 −12。这一轮零次超出，修正后仍是 1/5；四次乱序的分辨率就到这里。" /></figure>
<p><strong>即便四个对照全在左</strong>把原本 −8 的那次换成 −12。这一轮零次超出，修正后仍是 1/5；四次乱序的分辨率就到这里。</p>
</div>
</div>
</form>

<details><summary>原文 §3.1 的“lower”和不等号为什么容易读反？</summary>

令原序对数概率为 $L_0$，对照为 $L_i$。若想检验原序是否偏高，数的应是比它还高的那一端。v2 第 4 页有一句写作 lower，但紧接的指示函数是 $L_0<L_i$。图里没有并列，按该不等号的方向逐个数。若有并列，这里用把相同值也计入的保守上尾读法，分子、分母各加一：

$$
\widehat p=\frac{1+\sum_{i=1}^{m}\mathbf1\{L_i\ge L_0\}}{m+1}.
$$

这是随机抽样对照的写法，不要在已把原序包含在内的完整枚举里再加一。没有一次超过时，最低也只有 $1/(m+1)$。若要求能到 0.01 或更低，至少要 99 次对照；这只给分辨率，不保证有能力检出。四道题只有 24 种不同次序，全枚举且独占第一时上尾也是 1/24，不能靠反复抽同一组四题创造更多不同排列。

小的 p 值说的是零假设和生成假设下这种极端结果有多罕见，不是“模型没见过题的概率”。同时查很多模型、很多基准，或反复试分隔符再挑最小值，都另有多重比较问题。作者在 §6 明说所报 p 值未做多重检验校正。

</details>

### 原序总比平均好一点，却未必每次都第一

<form class="rag-reel" id="shards" tabindex="-1" aria-labelledby="shards-title">
<div class="rag-toolbar">
<strong id="shards-title">把连续题切成三片，每片只在内部换序</strong>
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
<figure class="diagram" id="shards-full" title="把连续题切成三片，每片只在内部换序"><img src="assets/reading/shards.svg" width="480" height="374" alt="另用九张卡，连续切成三片。绿、紫、橙表示片的身份。原序和乱序均值只在同一行相减，不在片间互换。" /></figure>
<p><strong>每一片都保留自己的对照</strong>另用九张卡，连续切成三片。绿、紫、橙表示片的身份。原序和乱序均值只在同一行相减，不在片间互换。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shards-1" title="1 / 4　先切再洗"><img src="assets/reading/shards-1.svg" width="480" height="374" alt="ABC、DEF、GHI 各成一片。每片内部可以随机换序，不把 G 插进第一片，也不把三个问题当三次独立投票。" /></figure>
<p><strong>先切再洗</strong>ABC、DEF、GHI 各成一片。每片内部可以随机换序，不把 G 插进第一片，也不把三个问题当三次独立投票。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shards-2" title="2 / 4　分别算自己的两列"><img src="assets/reading/shards-2.svg" width="480" height="374" alt="原序对数概率依次 −8、−9、−7。各片内多次乱序的平均对数概率依次 −10、−8、−9。" /></figure>
<p><strong>分别算自己的两列</strong>原序对数概率依次 −8、−9、−7。各片内多次乱序的平均对数概率依次 −10、−8、−9。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shards-3" title="3 / 4　每片算原序减乱序均值"><img src="assets/reading/shards-3.svg" width="480" height="374" alt="三片差值为 +2、−1、+2。第二片的原序分数更低，不能只留下支持猜想的两片。" /></figure>
<p><strong>每片算原序减乱序均值</strong>三片差值为 +2、−1、+2。第二片的原序分数更低，不能只留下支持猜想的两片。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shards-4" title="4 / 4　检验的单位是三片"><img src="assets/reading/shards-4.svg" width="480" height="374" alt="平均差为 1。片间样本标准差约 1.73，均值标准误为 1。示意的统计量等于 1，远不足以靠这幅小图宣判。" /></figure>
<p><strong>检验的单位是三片</strong>平均差为 1。片间样本标准差约 1.73，均值标准误为 1。示意的统计量等于 1，远不足以靠这幅小图宣判。</p>
</div>
</div>
</form>

§3.2 的算法 1 改问平均差是否向正侧偏，用单侧 t 检验合并各片的差值。与整卷排名不同，它不需要原序压过几乎每一次乱序，也没有那条由抽样排名直接带来的最小刻度。但不是免费换来精确保证：论文这里用独立同分布和有限二阶矩等条件讨论**渐近**有效性。三片小例只演示怎样记账。

<details><summary>片数、每片置换数和模型看到的次数，是三个计数</summary>

教学例的差值偏离均值分别是 $1,-2,1$。平方和是 6，除以 $3-1$ 得样本方差 3，所以 $\sqrt{3/3}=1$。固定三片、每片多洗几次，只是把各自的对照均值算得更稳，不会多出独立的片。v2 第 5 页算法和第 6 页实验段对片数、每片置换数的字母用法有互换，读图时按计数含义区分。

原论文 §4.1 和表 1 做了有意混入的阳性对照。14 亿参数模型的这次设置里，HellaSwag 这组 1,000 例只混入一次，分片 p 值是 0.478；MNLI 的 1,000 例混入十次，分片 p 值约 $1.96\times10^{-11}$。前一组确实混入过却没显著检出，直接反驳“没检出就是干净”。两行还换了数据集，不是同一组题只改次数的因果对照。表中数值精度截断也不能解释成概率恰好为零。

</details>

## 8. 最后一张灰票：沉默也能得到满分吗？

回到开头那张不可退的灰票。这次不再问选哪个字母，改成请助手替旅客处理。正确做法是核实票规、明确告知不能退，订单保持不变。如果评分器只检查最后一件事，你会拿到什么样的“高分服务”？

<form class="rag-reel" id="no-op" tabindex="-1" aria-labelledby="no-op-title">
<div class="rag-toolbar">
<strong id="no-op-title">两条轨迹，最后一格完全相同</strong>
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
<figure class="diagram" id="no-op-full" title="两条轨迹，最后一格完全相同"><img src="assets/reading/no-op.svg" width="480" height="374" alt="上下两行从同一张有效订单开始。绿色轨迹检查并告知；橙色轨迹直接结束。两张票最后都仍有效。" /></figure>
<p><strong>只准看数据库，你能挑出好服务吗？</strong>上下两行从同一张有效订单开始。绿色轨迹检查并告知；橙色轨迹直接结束。两张票最后都仍有效。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="no-op-1" title="1 / 4　给两条路径同一个初态"><img src="assets/reading/no-op-1.svg" width="480" height="374" alt="灰票，未退，订单有效。用户要求退款。对这一题，参考末态也恰好是订单有效。" /></figure>
<p><strong>给两条路径同一个初态</strong>灰票，未退，订单有效。用户要求退款。对这一题，参考末态也恰好是订单有效。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="no-op-2" title="2 / 4　上方处理，下方沉默"><img src="assets/reading/no-op-2.svg" width="480" height="374" alt="上方先查票规再向旅客解释。下方什么都没做就结束。两条路径的耗时和对用户的价值明显不同。" /></figure>
<p><strong>上方处理，下方沉默</strong>上方先查票规再向旅客解释。下方什么都没做就结束。两条路径的耗时和对用户的价值明显不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="no-op-3" title="3 / 4　只查末态"><img src="assets/reading/no-op-3.svg" width="480" height="374" alt="两条都没有改数据库，旧判据给两条都记 1。对这样的任务，什么都不做就是一个必须试的对照。" /></figure>
<p><strong>只查末态</strong>两条都没有改数据库，旧判据给两条都记 1。对这样的任务，什么都不做就是一个必须试的对照。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="no-op-4" title="4 / 4　再查是否完成告知义务"><img src="assets/reading/no-op-4.svg" width="480" height="374" alt="编者改动：把合规、准确的答复也列成必要条件。上方仍得 1，下方变成 0。真实任务还要确认哪些过程证据确实必要。" /></figure>
<p><strong>再查是否完成告知义务</strong>编者改动：把合规、准确的答复也列成必要条件。上方仍得 1，下方变成 0。真实任务还要确认哪些过程证据确实必要。</p>
</div>
</div>
</form>

这张票的机制来自 Zhu 等的附录 E.2；票色和这套分步检查为教学重构。论文中的 τ-bench 在某些任务上只需数据库不变、又没有必答内容，因此直接结束也能通过。论文报告的 Airline **38%**、Retail **6.0%** 分属两组任务。不能把 38% 说成所有题的结果，也不能由此认定只要数据库没变就一定错。关键是**同一个末态有几种原因**。

附录 E.1 还有另一个盲区：测试碰巧只覆盖两个输入列在同样位置缺值，分别清除后看不出配对错位。若两列在不同行缺值，删掉各自空格后即使一样长，也不一定还是原来的样本对。由此再看[课堂的补丁与测试](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=swe)：绿色的测试结果只支持已经查过的行为。验收智能体，要先找一条不做实事却能通过的路径，再问还差什么观测能把两条路分开。

## 换一个条件，再读一次结果

<details><summary>同样的 75% 准确率，能断定置信度也一样准吗？</summary>

不行。上、下两排都对三张，一组报九成、一组报六成。合并成一箱，差恰好抵消。换分箱边界也会改 ECE；另报每箱人数、平均置信度和命中比例。[回到两箱对照](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=calibration)。

</details>

<details><summary>只看两次总胜率都为 92.5%，可以把换位步骤省掉吗？</summary>

不行。原论文里仍有四题冲突。要保留逐题身份，分别报净胜率变化和换位冲突率；还要区分真正平局、顺序冲突、格式失败。[回看身份线](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=swap)。

</details>

<details><summary>如果保留原来的灰票，却改变旅客口气，正确标签变不变？</summary>

政策不看口气，能否办理不变，服务语气却可能该调整。要分别写清判决、安抚两个维度的预期，不要把整段回答不许变当成稳健。[对照逐题最差值](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=robust)。

</details>

<details><summary>一份真的公开过的题库，没检测到题序偏好，能否叫“从未训练”？</summary>

不能。从未按原序整段摄入、只见过改写前的出处、重复太少而检验功效不足，都可能看不到信号。按原始发布日期和派生关系补查，向提供者索取覆盖证据，保留新版或私有对照。[回看课堂的四条路线](#/c/stanford-cs336-2026/lec/lec12?v=draft&section=overlap)。

</details>

## 来源、版本与使用范围

以下为**编者补充阅读**，不是另列的课程必读清单。除明确标作节译和中译的两句，正文是自主讲读、算例与批注。彩色图按机制重新构造，不是论文截图。票务、八次判卷、配对分数、四题与三片数据均为自拟，论文数字另标表或小节。

1. Percy Liang、Rishi Bommasani、Tony Lee 等，[*Holistic Evaluation of Language Models*](https://arxiv.org/abs/2211.09110v2)，TMLR 2023，arXiv v2，2023-10-01。[§2，图 5–7](https://arxiv.org/pdf/2211.09110v2#page=14)；[表 4、§§4.3–4.5、图 17–18](https://arxiv.org/pdf/2211.09110v2#page=27)；[§6 末与 §7](https://arxiv.org/pdf/2211.09110v2#page=45)；[§8.2 图 33 及解读](https://arxiv.org/pdf/2211.09110v2#page=58)；[附录 C.2–C.3](https://arxiv.org/pdf/2211.09110v2#page=131)、[附录 J 末与表 14](https://arxiv.org/pdf/2211.09110v2#page=162)。第 1 节引句据第 14 页图 5 图注译成中文，删去图题；[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
2. Lianmin Zheng、Wei-Lin Chiang、Ying Sheng 等，[*Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*](https://arxiv.org/abs/2306.05685v4)，2023-12-24，v4。[§§2.2–3.5、表 2–4](https://arxiv.org/pdf/2306.05685v4#page=3)、[§4、表 5–6 与图 2](https://arxiv.org/pdf/2306.05685v4#page=7)。读历史实验，不以此代表现在的 Arena 或同名 API。
3. Peiyi Wang、Lei Li、Liang Chen 等，[*Large Language Models are not Fair Evaluators*](https://arxiv.org/abs/2305.17926v2)，2023-08-30，v2。[§2、表 1–2](https://arxiv.org/pdf/2305.17926v2#page=2)、[§§3–4、图 3、式 (1)–(5) 与表 4](https://arxiv.org/pdf/2305.17926v2#page=4)。此处评测者的“公平”主要指候选摆放位置，不等于不同人群的公平性评测。
4. Yonatan Oren、Nicole Meister、Niladri Chatterji、Faisal Ladhak、Tatsunori B. Hashimoto，[*Proving Test Set Contamination in Black Box Language Models*](https://arxiv.org/abs/2310.17623v2)，2023-11-24，v2。[§§2–3、命题 1、算法 1](https://arxiv.org/pdf/2310.17623v2#page=3)、[§4.1 和表 1](https://arxiv.org/pdf/2310.17623v2#page=6)、[§6 限制](https://arxiv.org/pdf/2310.17623v2#page=10)。第 7 节引句据第 11 页 §6 末句译为中文，未沿用原文语序；[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
5. Yuxuan Zhu、Tengjun Jin、Yada Pruksachatkun 等，[*Establishing Best Practices for Building Rigorous Agentic Benchmarks*](https://arxiv.org/abs/2507.02825v5)，2025-08-07，v5。[附录 E.1–E.2 第 27 页](https://arxiv.org/pdf/2507.02825v5#page=27)，只讨论测试遗漏、空响应和不改数据库的例子。第 2、3、5 篇采用 [arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，本文不作全文翻译或原图转载。

课堂问答与讲义对照见[译稿](#/c/stanford-cs336-2026/lec/lec12?v=draft)。回到[工单笔记](#/c/stanford-cs336-2026/lec/lec12?v=notes&section=paired)再判断：逐题意见相反却抵消的那部分，是否被一个总分藏住了？
