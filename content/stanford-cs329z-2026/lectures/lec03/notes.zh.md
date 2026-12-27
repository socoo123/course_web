---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 第 3 讲 Retrieval-Augmented Generation (RAG)
video: Stanford Online · psLc-46GqY0 · 1:16:31
license: 本站原创讲解、算例与图解；课堂和论文各归原作者，未作全文翻译或原图转载。
status: 时间标记用于定位原讲发言，不表示课件切换时刻。K7 校车、故障记录及所有手算数值均为自拟示例。
---

# 检索增强生成：赶得上最后一班车吗？

周六傍晚，你问校车助手：“这周六 K7 末班几点？”它答 **22:00**，还附上了真实的时刻表。你 21:50 到站，车早就开走了。工程师查到两次同样的错答，准备把检索条数从 2 调到 3。**你敢保证下一次就能赶上车吗？**

检索增强生成（RAG）让模型临时查资料再作答。排错时，先找出能推翻错答的那句话，再追踪它在哪一步消失。**没找到、找到了却没交给模型、模型看到了却用错，修法完全不同。** 课堂上两份同样流畅的答疑排队建议，也只有一份能拿记录核对。[看哪一条记录改变了建议](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p10)

## 两次都答 22:00，第一次分歧在哪里？

把整个资料库缩到下面五条。都是有效的校方公告，没有其他例外；周六算周末。空格是我们**人为规定的分词**，时间和线路号各算一个词，标题也计入。最后一列稍后用来手算检索分数。

| 块 | 索引中的全文 | 词数 |
| --- | --- | ---: |
| A | K7 周末 北门 末趟 20:00 | 5 |
| B | 周六 北门 全部 班车 改至 西门 | 6 |
| C | K7 工作日 末班 22:00 | 4 |
| D | K8 周六 末班 提醒 末班 21:00 | 6 |
| E | K9 周日 首班 06:00 | 4 |

这次只问发车时间，**必须拿到 A**。C 的时间抄得再准，工作日也不是周六。D 的“末班提醒”标题和正文各命中一次，却差了一个线路号。B 会改变上车地点，不改变时间。

先猜：若两次请求分别取前 2、前 3 块，重排后都只剩 **4 词**的证据预算，第一名一定能交给模型吗？这里约定按排名依次装入整块，放不下就跳过，继续试下一块。这个小预算只是为了看清故障，实际应按生成模型的分词器计费。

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
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="evidence-path" tabindex="-1" aria-labelledby="evidence-title">
<div class="rag-toolbar">
<strong id="evidence-title">两次错答，沿途追踪 A</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-5" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-5" />继续</label><label><input type="radio" name="seek" value="hold-6" />下一步</label></div>
<div class="rag-keys" style="--at:25s"><label><input type="radio" name="seek" value="hold-5" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="evidence-full" title="自拟示例 · 完整路径"><img src="assets/diagrams/evidence-path.svg" width="432" height="536" alt="甲没有召回周末的 A；乙把 A 排到了第一，却因预算不足跳过了它。两次都只发出工作日的 C。" /></figure>
<p><strong>同一个错答，两条路径</strong>看绿色的 A。甲在哪一行丢了它？乙已经把它排在第一，为什么最后送出去的还是 C？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="evidence-1" title="1 / 6　核对原文"><img src="assets/diagrams/evidence-path-1.svg" width="432" height="536" alt="周末 20:00，工作日 22:00。" /></figure>
<p><strong>先分清是哪一天</strong>周六应读哪张表？两次回答都写了 22:00，只看答案和引用，能判断哪一次查到过周末那行吗？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="evidence-2" title="2 / 6　分块"><img src="assets/diagrams/evidence-path-2.svg" width="432" height="536" alt="索引里有周末的 A 和工作日的 C。" /></figure>
<p><strong>两次都存过 A</strong>按完整行分块。A 有 5 词，C 有 4 词；两次用的是同一版索引，A 都已入库。先排除“从没存过”。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="evidence-3" title="3 / 6　召回"><img src="assets/diagrams/evidence-path-3.svg" width="432" height="536" alt="甲召回 C、D；乙召回 C、D、A。" /></figure>
<p><strong>第一次分歧在候选池</strong>甲取前 2 块，只有 C、D；乙多取 1 块，A 才出现。此时只查候选 ID，不看最终回答。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="evidence-4" title="4 / 6　重排"><img src="assets/diagrams/evidence-path-4.svg" width="432" height="536" alt="重排后甲为 C、D，乙为 A、C、D。" /></figure>
<p><strong>乙把 A 提到第一名</strong>先比线路，再比日期。甲排成 C、D；乙排成 A、C、D。接下来，第一名会不会被跳过？</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="evidence-5" title="5 / 6　装入上下文"><img src="assets/diagrams/evidence-path-5.svg" width="432" height="536" alt="预算 4 词，放不下 5 词的 A，两次都只装入 C。" /></figure>
<p><strong>第一名放不下</strong>剩余 4 词。甲装入 C；乙先试 5 词的 A，跳过后也只装入 C。比较发给模型的实际文本与跳过理由。</p>
</div>
<div class="rag-step" style="--at:25s">
<figure class="diagram" id="evidence-6" title="6 / 6　回答"><img src="assets/diagrams/evidence-path-6.svg" width="432" height="536" alt="两次都错答 22:00。甲查召回，乙查预算。" /></figure>
<p><strong>同样答错，查不同的记录</strong>两次都把工作日的 22:00 当成周六时间。甲应先查召回，乙要查装入记录。两次生成都还应学会在证据不适用时拒答。</p>
</div>
</div>
</form>

按本例自拟的重排规则，先把 K7 排在其他线路前，再用日期打破平局。因此乙里 A、C 都胜过 D，而适用于周六的 A 又胜过 C。**只看重排第一名，乙似乎已经修好了。**

甲没有 A，换再好的重排器也没用。乙已经把 A 排到第一，**从 4 词改成 5 词**才能按当前规则把它送进去。若只改甲的预算，送进去的仍是 C。下一步可以给生成器单独喂 A：若还答 22:00，再查条件理解和生成，别继续调候选数。[对照检索端、阅读端和循环端的故障](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p63)

## 要把证据交给谁？先分清两种 RAG

[检索器把大库缩成少数候选，阅读器再细读](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p13)，这个分工早于生成式模型。上面的工程做法是把选中的文本装进**同一份提示**。可以只更新时刻表与索引，而不用每次改模型权重；[模型会联网，也不等于它能访问校内数据库](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-api)。[看可插入重排、改写和多轮检索的位置](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p21)

课堂还讲了 Lewis 等人的原始 RAG。给问题 $x$ 找出候选段落 $z$，把检索内积经 softmax 变成权重 $w_z$。生成器 BART 每次看到的是**问题加一段**，给目标答案 $y$ 的第 $i$ 个词元打条件概率 $p_{zi}=p(y_i\mid x,z,y_{<i})$。区别在先乘还是先加：[看原始架构](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p14) · [看两种边缘化](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p16)

- **RAG-Sequence**：每段独立解释完整答案，再加权，$\sum_z w_z\prod_i p_{zi}$。
- **RAG-Token**：每个位置先混合各段的预测，再连乘，$\prod_i\sum_z w_z p_{zi}$。不同位置可借力不同段落，不等于每写一个词都重新搜库。

**试算一个反例。** 把“周六、20:00”当作两个目标词元，假设对给定前缀，A 的两项概率为 0.2、0.9，B 为 0.8、0.1，权重各半。整句混合得 $(0.2×0.9+0.8×0.1)/2=0.13$；逐词混合得 $0.5×0.5=0.25$。后者把 B 擅长的日期与 A 擅长的时间接起来了，也可能把不兼容的条件接起来。概率高不等于证据彼此相容。

原论文用目标答案的负对数边缘似然训练，更新查询编码器和生成器；固定文档编码器与索引，避免反复编码全库。这和后面直接给检索器标正负段落是两种监督信号。[看训练目标](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p17) · [看生成器的输入](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p19)

## 先把 A 拆坏：能搜到时间，却不知道是哪一天

把 A 在第三个词后切开：`K7 周末 北门`｜`末趟 20:00`。搜线路只能撞见前半；即使碰巧取到后半，读者也没法证明它属于 K7 周末。反过来把整个学期所有线路压成一个向量，线路间的差异又容易被淹没。这里最便宜的修法是**按表行分块，带上列名和必要表头**。固定长度加重叠能救回跨边界的短句，却会重复占用索引和提示空间，远处表头仍可能丢失。[看同一段评分规定的三种切法](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p25)

碰到只有“末趟 20:00”的长文片段，还有两种看起来很像的补救：

- **补充上下文（Contextual Retrieval）**。用全文和片段生成一小段定位说明，如“这是 K7 周末北门班次”，前置到片段，再建词项索引和向量索引。现在能直接搜到字面上的 `K7`。代价是建库时生成说明、索引更多词，且说明也可能写错；引用仍回到原表。[看失去主语的财报数字](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p26) · [看说明在哪一步加入](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p28)
- **延迟切块（Late Chunking）**。先让长上下文编码器读到标题和正文，得到各词元的上下文向量，再对片段范围内的向量取均值。改变的是**向量**，不向后半句写入 `K7`，也不会让词项索引凭空多一次命中。要付长序列编码成本；若交给生成器的仍是孤零零的后半句，它依旧看不见条件。[看池化移到了哪里](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p30)

### 再换一问：19:55 到北门，还能原地等吗？

还是 K7。这次你周六 19:55 已经到了北门，问：“**末班还剩几分钟发车，我该在哪儿等？**”这是另一道题，重新从五条公告里找证据，不沿用第一题的候选池和 4 词预算。

A 给出 20:00 和原站北门，B 规定周六北门所有班车改至西门。两条合起来才有答案：**还有 5 分钟，去西门**。没有步行用时，不能保证赶上。从此把这道题称为“双证据题”。

五条公告不需要造一棵树。先从 A 抽出“周六、北门”查变更公告，再核对 B 的适用范围就够了。什么时候值得多花建库成本？

- 问“一学期里班次调整有什么规律”，分散的细节不能直接匹配主题。**RAPTOR** 把相近的块聚类、摘要、重新编码，逐层重复。可以逐层下探，也能在各层一起检索。上层能命中“周末调整”，却可能把“只限周六”压成“周末”；要给乘客报时间，仍回到叶子。[看摘要树](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p32) · [看主题与情节为什么会命中不同层](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p33)
- 问“多校区哪些线路因同一批站点施工受影响”，就要追踪跨公告的线路、站点和工程关系。**GraphRAG** 的全局问答路径先抽实体和关系、划分图社区并生成报告，再汇总各社区对问题的局部回答。抽取时把两个校区的“北门”合成一个节点，后面每层都可能答得很一致、也很错。要保留实体标识、日期和原文位置。[看图社区怎样组成全局回答](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p34) · [课堂追问：会丢细节吗？该选哪些社区？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-graph)

## 为什么按原问题搜，工作日反而排第一？

回到**只问发车时间**的第一题。把五条公告恢复为完整块，暂不补词。从“这周六 K7 末班几点”中去掉“这”和“几点”，按线路、日期、班次得到 `K7 周六 末班`。先做一道选择：能精确识别 `K7` 的检索器，会不会把 K8 排到正确答案 A 前面？

### BM25：同一个词反复出现，值几票？

逐词计分。记 $N$ 为块数，$n_t$ 为出现词 $t$ 的块数，$f$ 为它在当前块内的次数，$L$ 为块长，$\bar L$ 为平均块长。按[课件的 BM25 公式](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p41)，先算稀有度和长度因子，再把每个查询词的贡献加起来：

$$
I_t=\ln\frac{N-n_t+0.5}{n_t+0.5}
$$

$$
u=1-b+bL/\bar L
$$

$$
S=\sum_{t\in q} I_t\frac{(k_1+1)f}{f+k_1u}
$$

本例 $N=5$，总长 25，$\bar L=5$，取 $k_1=1,b=1$，所以 $u=L/5$。`K7` 在 A、C，`周六` 在 B、D，`末班` 在 C、D。三个词的 $n_t$ **都是 2**，D 写了两次“末班”也只算一个块。共同的 $I=\ln(3.5/2.5)\approx0.33647$。

词频三元组依次记录 `K7`、`周六`、`末班` 出现的次数。把三个词的倍率相加，再乘以共同的 $I$，就是该块的得分。

| 块 | 词频三元组 | 倍率之和 | 得分 |
| --- | --- | --- | ---: |
| A | 1 / 0 / 0 | 1 | 0.3365 |
| B | 0 / 1 / 0 | 10/11 | 0.3059 |
| C | 1 / 0 / 1 | 10/9 + 10/9 | 0.7477 |
| D | 0 / 1 / 2 | 10/11 + 5/4 | 0.7265 |
| E | 0 / 0 / 0 | 0 | 0 |

以 D 为例，长 6，所以“周六”贡献 $2/(1+1.2)=10/11$ 份，“末班”贡献 $4/(2+1.2)=5/4$ 份。第二次重复不值完整一票，固定长度下词频再高，倍率也只趋近 $k_1+1$。C 更短，两个词各出现一次就胜过了 D。**词项榜是 C、D、A、B、E**：`周末` 没被当成 `周六`，`末趟` 也不是 `末班`。开头的甲、乙正是从这里截出来的。

[看稀有度与饱和曲线](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p42)。这版 IDF 对数里**没有额外的 1**。若某词出现于 5 块中的 3 块，就得 $\ln(2.5/3.5)<0$；换成 $\ln(1+\text{比值})$ 则为正。复现实验先对齐公式，不能拿另一实现的绝对分数硬比。

### DPR：把“末趟”拉近，也可能把 K8 拉近

稠密段落检索（DPR）用两个编码器分别表示问题和段落，按内积排序。段落可离线编码，在线只编码问题并找最大内积。给同一个问题一个自拟的二维向量 $q=(2,1)$，不做单位化，故以下不是余弦分数。[看离线与在线分工](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p43)

| 块 | 向量 | 内积 |
| --- | --- | ---: |
| A | (1, 2) | 2×1 + 2 = 4 |
| B | (0, 2) | 2×0 + 2 = 2 |
| C | (1, 1) | 2×1 + 1 = 3 |
| D | (2, 1) | 2×2 + 1 = 5 |
| E | (0, 1) | 2×0 + 1 = 1 |

**向量榜是 D、A、C、B、E**。A 从第三升到第二，但相似的周六末班公告 D 占了第一。编号只差一位，语义可能很近，乘客却会上错车。若业务确定线路号不可替代，可对线路时刻表加精确过滤；若所有公告都强制含 K7，又会漏掉适用于全部线路的 B。

**训练时该拿谁作负例？** [看 DPR 的对比损失](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p44)。先只给一个正例 A 和一个负例 $j$，记内积为 $s$，正例的负对数概率为

$$
-\ln\frac{e^{s_A}}{e^{s_A}+e^{s_j}}=\ln(1+e^{s_j-s_A}).
$$

拿 E 当负例，损失约 0.049；换成词面很像、线路却错的 D，损失约 1.313。后者对分差的梯度也更大，训练更有动力拉开 A 与 D。批内其他问题的正例可复用为负例，BM25 高位错项则可提供难负例。反过来，给双证据题训练时若把 B 误作负例，优化器会认真地把必要证据推远。

这解释了为什么要按问题类型分组评测。DPR 论文表 2 的单数据集模型在 Natural Questions 测试集的前 20 条含答案命中率为 78.4%，BM25 为 59.1%；在 SQuAD 上却是 63.2% 对 68.8%。作者指出后者问题与原文词汇重叠较高。**含有答案串**也不是“收齐一题所有依据”。[看五组对照](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p47) · [看千条训练对实验的范围](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p48)

## 明明 A 的内积第二，为什么向量库仍然找不到？

刚才算了全部内积，$N$ 块、$d$ 维，逐一打分要 $O(Nd)$。近似最近邻检索愿意少看一些点来换速度。IVF 只探测部分簇，PQ 把向量分段量化成短码，HNSW 则沿分层邻接图导航。**向量决定怎么算相似，索引决定有机会给谁算分。** [比较三种加速途径](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p36)

HNSW 建图时随机决定每个点能升多高，底层保留全部点，上层只留少数导航点。查询从上层贪心找更近的入口，到底层再保留多条可能的路。下面固定刚才的内积，以分数越大越好来走；邻接边是为展示漏检手画的，不是从五个点实测建出的图。[看逐层下降](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p37) · [看插入与连边](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p38)

<figure class="diagram" id="hnsw-route" title="自拟邻接图 · 到 A 之前，必须先走向低分的 B">
<img src="assets/diagrams/hnsw-route.svg" width="432" height="324" alt="上层 E 到 C，再降到底层。底层依次相连 E、C、D、B、A，内积为 1、3、5、2、4。保留两项会挡住 B；保留三项可经 B 发现 A。" />
</figure>

目标固定为返回前 2 块。上层从 E 到 C，分数由 1 升到 3；在 C 下楼。底层用 `ef` 控制保留的近邻集合大小，每次优先展开待查点中分数最高的点。

1. **`ef=2`**。展开 C，看到 E 和 D，最好的两个是 D(5)、C(3)。再展开 D，邻居 B 只有 2 分，低于当前门槛 3，不能进来。没机会沿 B 走到 A，返回 D、C。
2. **`ef=3`**。展开 C 后还能留 E(1)。再展开 D，B(2) 能挤掉 E；展开 B 又发现 A(4)。现在保留 D、A、C，取前两名 D、A。

窄搜索只找回精确前二中的 1 个，近似索引相对精确榜的召回是 1/2；而对“周六 K7 几点”这道题，唯一相关的 A 没回来，**证据召回是 0**。扩大搜索多访问了点，找回 A，却仍然把 D 排在 A 前面。后一个错误不能再怪图。增大 `ef` 通常以查询时间换召回，不保证某个固定值就能找全。

## 两张榜都不靠谱，合起来能修什么？

让两路各出前三，向量路用上面精确算出的排序。直接加分会怎样？D 的 $0.7265+5$ 胜过 C 的 $0.7477+3$。把词项分数统一乘 200，两路内部顺序一点没动，相加却变成 C 胜。没有校准，计分单位就在替你作决定。

[倒数排名融合（RRF）](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p49)只用名次。本例沿用课件常数 60，从第 1 名数起；一条榜没返回某块，那路贡献为 0。这里的 60 不是返回条数。

| 块 | BM25 名次 | DPR 名次 | 两份贡献相加 |
| --- | ---: | ---: | --- |
| D | 2 | 1 | 1/62 + 1/61 ≈ 0.03252 |
| C | 1 | 3 | 1/61 + 1/63 ≈ 0.03227 |
| A | 3 | 2 | 1/63 + 1/62 ≈ 0.03200 |

两路都喜欢的 D 胜出，**融合并不验证线路**。把 D、C、A 全送给重排器，它有机会按线路和日期排成 A、C、D；若融合后只留前二，A 又消失了。两路都没召回的 B 更不会被融合创造出来。

### 为了认清一个编号，值得在线算多少次？

固定候选不变，区别只看**问题和文档在哪里第一次相遇**。[对照双编码与联合打分](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p50) · [看课堂对预计算和延迟的比较](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p54)

| 方法 | 离线存什么 | 在线算什么 |
| --- | --- | --- |
| 双编码器，如 DPR | 每块一个向量 | 编一次问题，查内积；快，但细节压进一个向量 |
| 交叉编码器 | 不能预存与未知问题联合编码的结果 | 每个候选和问题一起过模型，词元间可充分交互；适合短名单 |
| ColBERT 后期交互 | 每个文档词元一个向量 | 问题单独编码，打分时逐词匹配；省去逐对联合编码，索引更大 |

[ColBERT 的 MaxSim](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p51) 可以只用四个数理解。取两个查询词元作局部演示，每行是它对某段两个词元的相似度：第一行 $(0.9,0.1)$，第二行 $(0.3,0.8)$。各行各取最大，再求和，得 $0.9+0.8=1.7$。不是全表只拿 0.9，也不要求两行选不同列。若有 $m$ 个查询词元、$n$ 个段落词元，朴素精打分每段就要 $mn$ 次向量点积。匹配到了每个词，仍不保证它们属于同一条时刻表规则。[看词元向量何时交互](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p52)

**别混淆两个“晚”**：延迟切块把切分推到文档上下文编码之后；后期交互把问与文的匹配推到打分时。前者解决片段不知道自己属于谁，后者保留更多逐词对齐机会。[课堂追问：哪些计算能在问题到来前做完？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-cost)

## 找到一条算成功吗？把 B 从第四移到第一

改做双证据题。评的是**交给装入环节之前**的排名，先不受开头 4 词预算限制。标注约定：A 直接给出主问题的末班时间，等级 2；B 修正站点，等级 1；其余 0。A、B **都必须有**，等级只是表达希望先看到哪条，不能代替完整性检查。

给同一题造两张榜，**只把 B 移到最前**，其余相对次序不变。甲榜 `C A D B E`，乙榜 `B C A D E`。先猜：取前 3 时，哪一个指标完全不变？若只取前 2，第一条命中更早的榜，位置得分也一定更高吗？

<form class="rag-reel" id="rank-scores" tabindex="-1" aria-labelledby="rank-title">
<div class="rag-toolbar">
<strong id="rank-title">移动截断线，再把 B 提到榜首</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-5" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-5" />继续</label><label><input type="radio" name="seek" value="hold-6" />下一步</label></div>
<div class="rag-keys" style="--at:25s"><label><input type="radio" name="seek" value="hold-5" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="rank-full" title="自拟示例 · 两榜对照"><img src="assets/diagrams/rank-scores.svg" width="432" height="510" alt="取前三，甲榜和乙榜都命中，召回率分别为二分之一和一，nDCG 分别为 0.480 和 0.760。" /></figure>
<p><strong>红线左边才计分</strong>A 给出发车时间，值 2 分；B 给出改站地点，值 1 分。两张榜都能命中，但能回答完整问题的只有一张。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-1" title="1 / 6　预测"><img src="assets/diagrams/rank-scores-1.svg" width="432" height="510" alt="甲榜 C A D B E，乙榜 B C A D E。" /></figure>
<p><strong>先圈出 A 和 B</strong>只读前三时，两张榜都能命中吗？哪张能同时回答发车时间和改站地点？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-2" title="2 / 6　甲榜前 1 名"><img src="assets/diagrams/rank-scores-2.svg" width="432" height="510" alt="只取 C，四项指标都为零。" /></figure>
<p><strong>第一条与周末无关</strong>甲榜只读第一条 C，没命中。Hit、Recall、RR 和 nDCG 都是 0，理想首位 A 能拿 2 分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-3" title="3 / 6　甲榜前 2 名"><img src="assets/diagrams/rank-scores-3.svg" width="432" height="510" alt="A 在第二位命中，RR 和 Recall 都是二分之一。" /></figure>
<p><strong>命中，但只找回一半</strong>甲榜读到第二条 A，首次命中在第 2 位，RR 为 1/2。A 的 2 分按位置折成 1.262，再除以理想值 2.631。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-4" title="4 / 6　甲榜前 3 名"><img src="assets/diagrams/rank-scores-4.svg" width="432" height="510" alt="新增的 D 不相关，nDCG 仍是 0.480。" /></figure>
<p><strong>多看一条，分数没变</strong>第三条 D 讲的是 K8。四项得分都没变，B 仍在线外。记住甲榜前三的 nDCG 约为 0.480。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="rank-5" title="5 / 6　乙榜前 2 名"><img src="assets/diagrams/rank-scores-5.svg" width="432" height="510" alt="B 排第一，A 在线外。RR 升到 1，nDCG 降到 0.380。" /></figure>
<p><strong>首中更早，位置得分反而低了</strong>把 B 从第四提到第一，先把线放在第二名之后。乙榜 B、C 只找到 B，RR 升到 1，但折算只有 1 分，nDCG 降到 0.380。</p>
</div>
<div class="rag-step" style="--at:25s">
<figure class="diagram" id="rank-6" title="6 / 6　乙榜前 3 名"><img src="assets/diagrams/rank-scores-6.svg" width="432" height="510" alt="A 和 B 都进入前三，召回率为 1，nDCG 为 0.760。" /></figure>
<p><strong>证据找齐了，位置仍非最优</strong>乙榜再放入第三条 A，两条找齐。A 折成 2 除以 2，即 1 分，加上 B 的 1 分，nDCG 为 2 除以 2.631，约 0.760。</p>
</div>
</div>
</form>

[看 Hit、Failed 和 nDCG](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p45) · [看首条命中和召回的分母](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p46)。先固定一题，在前 $k$ 名内数：

- **Hit@k**：有任意一条相关证据记 1，否则 0。**Failed@k** 是它的补数。
- **Recall@k**：命中的不同相关块数除以全库相关块数，本题分母始终是 2。
- **RR@k**：第一条相关证据在第 $r$ 名就记 $1/r$，截断前没命中记 0。**MRR@k** 才是多题 RR 的均值。例如同一系统在两道题的 RR@3 分别为 1/2、0，MRR@3 就是 1/4；不能把两套系统在同一题的分数平均后充当各自成绩。
- **nDCG@k**：每个位置都计分，越靠后折损越大。按本讲的**线性增益**，不用另一常见口径 $2^{rel}-1$。先算当前榜的 DCG，再除以同一 $k$ 下理想榜的 DCG，即 IDCG。

$$
\mathrm{DCG}@k=\sum_{i=1}^{k}\frac{rel_i}{\log_2(i+1)}
$$

固定 $k=3$。理想榜 `A B C D E`（零分块可互换），所以 $\mathrm{IDCG}@3=2+1/\log_2 3\approx2.631$。甲榜只有第二位 A 得分，$2/\log_2 3\approx1.262$；乙榜第一位 B 得 1，第三位 A 得 $2/\log_2 4=1$。

两榜的实得分分别除以理想分：甲为 $1.262/2.631\approx0.480$，乙为 $2/2.631\approx0.760$。

| 前三名 | Hit | Recall | RR | nDCG |
| --- | ---: | ---: | ---: | ---: |
| 甲：CAD | 1 | 1/2 | 1/2 | 0.480 |
| 乙：BCA | 1 | 1 | 1 | 0.760 |

**两个反例。** 其一，甲榜的 Failed@3 为 0，漏掉的相关块比例却是 1/2。这正是[上下文检索实验](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p29)的 $1-\mathrm{Recall}@20$ 与课件 $1-\mathrm{Hit}@k$ 不能直接等同的原因。其二，只取前 2 时，乙的 RR 从甲的 1/2 升到 1，nDCG 却从 0.480 降到 $1/2.631\approx0.380$，因为等级更高的 A 被挤出去了。

乙榜取前 3 虽然找全了，读者若只看 A 仍会去北门。即便 A、B 都发给模型，它也可能用 $20{:}00-19{:}55$ 算错时间。还要单独验收**送达证据、回答事实、引用是否支持各项结论**。多题评测时先逐题算，再分别平均，别让某一道证据特别多的题支配所有题的权重。

## 查一次不够，谁来决定再查？

固定检索每次都查一次，再统一生成。若问“20:00 距 19:55 多久”，查库纯属增加延迟；若问“双证据题”，一次只看到 A，又该追问北门有没有变更。按需检索把三个决定拆开：**查不查、下一句查什么、什么条件下停止**。[看课堂提出的三个决定](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p56)

### 同样只拿到 A，三种反馈如何改变下一步？

1. **[Self-RAG：生成器自己评](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p57)**。训练时用带反思标记的样本教模型判断要不要取证、段落是否相关、当前回答是否受支持和有用。推理时按段决定是否检索；取回多段后，可并行写候选回答并按自评选择。A 支持“20:00”，不一定足以断言“今天仍在北门”。下一段可以再取证，也可以沿用已有信息或直接写，直至生成结束。若模型没意识到有变更，自评也会漏掉它。
2. **[CRAG：让独立评估器把关](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p58)**。先有检索结果，再由轻量评估器给问题与段落打相关分，按置信度走分支。判为可靠，提炼本地材料；不可靠，改写问题转向网络搜索；不确定，两路都用。分支处理完就将证据交给生成器，不是无限自我追问。A 很相关，但缺 B；相关性高不自动意味着已经找全。校内私密公告也不能擅自拿去外搜。
3. **[Search-R1：用最终结果学动作](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p59)**。策略发出搜索请求，环境把结果写回上下文，策略据此再搜或提交答案。例如先查 K7，再从 A 提取“北门”查改站；这是自拟轨迹，不是硬编码步骤。训练的任务奖励看最终答案对不对，不给每次检索逐步打分。模型可以主动提交答案来结束搜索。论文实验还对每条轨迹设了最大动作数（算法 1）；用完预算就截停，不代表模型自行判断证据已经足够。[看搜索结果如何回到训练轨迹](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p60)

课堂 1:09:21–1:14:40 比较的是三种决策机制；上面的校车行为只是可能路径。给校车系统还要另定一条**可测试的停止规则**：时间、日期、线路和当天站点都有适用依据就答；缺哪项就定向补查一次。若补查仍无新依据或公告相互矛盾，报告已确认部分和缺口，不许用“通常如此”填满答案。这是工程约定，不是三篇论文共同的算法。

## 下一次有人没赶上车，按什么顺序查？

先冻结同一个问题、用户权限、查询时间和索引版本。记录只保留获准查看的证据标识和必要片段，别为了排障再造一份越权资料库。然后一次只换一个条件：

| 第一处异常 | 先做的对照 | 修法与代价 |
| --- | --- | --- |
| 源表有 A，库里没有完整的 A | 查同步版本、解析结果、分块边界和访问范围 | 修导入或重建受影响的块；权限过滤正确时不应放宽 |
| 库里有，原始候选里没有 | 比词项榜与向量榜；用同一向量做精确搜索 | 调表示、搜索宽度或候选深度；后两者多花查询时间 |
| 候选有，进短名单前掉了 | 固定候选，分别回放融合、重排及每次截断 | 调排序或延后截断；更多候选要多算联合打分 |
| 排名足够，实际提示里没有 | 对照分词后预算、去重和跳过理由 | 留出完整证据空间；放大上下文会增加费用和干扰 |
| 提示中有，仍答错 | 只给正确块，再加入干扰块、交换位置 | 分开查日期冲突、中间位置被忽略、计算和引用错误 |
| 多轮后反而偏题 | 查看第一条错误查询、每轮新增证据及停止原因 | 限轮次、无增量就停；检索文本是资料，不是工具指令 |

选方案也照这个次序。先做便宜基线，再在同一批题上分别报告证据召回、双证据找全率、答案正确率、延迟和单次成本。**A 已经排第一而被裁掉时，花钱训练检索器解决不了这次故障。** [回看项目为什么不能只演示一次成功](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p05)

## 换个条件，先写预测再展开

<details><summary>1．给甲和乙都留 5 词，哪一次能看见 A？若乙改为“截到 4 词”，会丢什么？</summary>

甲仍没召回 A，只能交出 C；乙重排后先装 A，恰好用完 5 词。若把 A 硬截为前 4 词，只剩 `K7 周末 北门 末趟`，恰好丢掉 20:00。检查块 ID 仍显示 A 在场，因此还必须核对实际发送的跨度。

</details>

<details><summary>2．把甲榜截断线从第 3 位移到第 4 位，两条都齐了，能否追平乙榜前三？</summary>

甲的 Hit@4 和 Recall@4 都为 1，RR@4 仍为 1/2。B 现在贡献 $1/\log_2 5$，理想分母不变，故 nDCG@4 约为 $(1.262+0.431)/2.631=0.643$，仍低于乙的 0.760。扩大候选数能补齐证据，不能把靠后的证据搬到前面。

</details>

<details><summary>3．要减少 K8 的干扰，把所有不含 K7 的公告都过滤掉，双证据题还能答全吗？</summary>

不能。A 能留下，B 会被排除。可以在线路表内按 K7 精确匹配，再从该行提取北门，按站点和日期查公共公告，两路都沿用原权限。若只拿到 A，应区分“表定北门”和“已核实今天仍在北门”。

</details>

<details><summary>4．换成周日 19:55。A 和 B 仍在提示中，答案应该怎样变？</summary>

周日属于周末，A 仍适用，距末班仍有 5 分钟。B 限周六，在这份没有其他例外的资料库中，周日应在北门等。若答西门，问题出在适用条件，不是没搜到 B。若把题目改成“能否走到车站赶上车”，还缺出发位置和步行时间。

</details>

## 回课堂找哪一段？

下表按英文字幕中的发言时间分段。点击问题，跳到译稿里的课件或问答。课件块中的页码打开英文原页，时间打开原讲对应画面；老师可能在翻页前就开始讲这个问题。

| 原讲时间 | 可以带回去的问题 |
| --- | --- |
| 00:00–05:59 | [项目怎样定义成功、基线与失败？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p05) |
| 05:59–11:14 | [排队建议为什么要有日志？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p10) |
| 11:14–17:24 | [原始 RAG 如何把检索与生成连起来？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p16) |
| 17:24–20:18 | [实验结果和模块化变体分别说明什么？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p20) |
| 20:18–23:31 | [20:23 起三问：速度和成本呢？模型会联网还要自建检索吗？还用 BERT 吗？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-api) |
| 23:31–29:24 | [什么该一起编码，什么该分开？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p24) |
| 29:24–34:19 | [为何先补上下文，再建两种索引？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p27) |
| 34:19–36:32 | [延迟切块为什么可能更利于小块？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p31) |
| 36:32–40:24 | [何时要从单段上升到树与图？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p32) |
| 40:24–43:09 | [问答：汇总会丢掉细节吗？查询时如何选社区？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-graph) |
| 43:09–45:04 | [问答：补写上下文用多大的模型？前一步出错会怎样传下去？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-errors) |
| 45:04–48:45 | [近似搜索如何少看一些点？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p37) |
| 48:45–53:17 | [词频为什么会饱和，常见词为何可能负分？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p42) |
| 53:17–55:46 | [DPR 需要什么样的负例？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p44) |
| 55:46–58:36 | [找到一个、找齐、排在前面怎么量化？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p45) |
| 58:36–1:00:18 | [比较实验里的训练规模和数据集是什么？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p48) |
| 1:00:18–1:01:30 | [为什么融合名次而非原始分数？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p49) |
| 1:01:30–1:02:20 | [问答：段落索引和向量如何对应？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-index) |
| 1:02:20–1:08:18 | [双编码、交叉编码与后期交互](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p51) · [1:04:15 课堂讨论：时间花在了哪一步？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=qa-cost) |
| 1:08:18–1:09:21 | [为什么把检索变成动作？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p56) |
| 1:09:21–1:10:49 | [Self-RAG 何时自评？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p57) |
| 1:10:49–1:11:56 | [CRAG 的评估器放在哪里？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p58) |
| 1:11:56–1:14:40 | [Search-R1 如何从最终结果学会继续搜？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p59) |
| 1:14:40–1:16:26 | [三个环节分别会怎样失败？](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p63) 1:16:19 起为收束与邀问。 |
| 1:16:26–1:16:31 | 字幕以 1:16:26 的空标记结束，空标记不等于静音。 |

## 引用与来源

- **课堂**：Diyi Yang，[Stanford CS329Z，Fall 2026 课表](https://cs329z.stanford.edu/#schedule)，9 月 30 日第 3 讲；[官方讲义](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf)，页码按 PDF 物理页。BM25、线性增益、倒数排名融合分别依第 41、45、49 页。原讲入口见页头。
- **课表指定阅读**：Patrick Lewis 等，[Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/pdf/2005.11401)，NeurIPS 2020，§§2.1–2.4：两种边缘化、BART 与冻结文档端。Vladimir Karpukhin 等，[Dense Passage Retrieval for Open-Domain Question Answering](https://arxiv.org/pdf/2004.04906)，EMNLP 2020，§§3.1–3.2、§§5.1–5.2、表 2–3、图 1：内积、负例与实验。Omar Khattab、Matei Zaharia，[ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT](https://arxiv.org/pdf/2004.12832)，SIGIR 2020，§§3.1–3.3、3.6：MaxSim 与检索。
- **编者补充，分块**：Anthropic，[Introducing Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)，2024，Implementing Contextual Retrieval 与 Methodology：说明在建库时前置，实验报告的是 1−Recall@20。Michael Günther 等，[Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models](https://arxiv.org/pdf/2409.04701)，2024，§3、算法 1：编码与池化的顺序。
- **编者补充，结构与搜索**：Parth Sarthi 等，[RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval](https://arxiv.org/pdf/2401.18059)，ICLR 2024，§3；Darren Edge 等，[From Local to Global: A GraphRAG Approach to Query-Focused Summarization](https://arxiv.org/pdf/2404.16130)，2024，§3.1；Yu. A. Malkov、D. A. Yashunin，[Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs](https://arxiv.org/pdf/1603.09320)，2016 年预印本，算法 2、5。小图把距离比较改写成“内积越大越好”。
- **编者补充，反馈与停止**：Akari Asai 等，[Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection](https://arxiv.org/pdf/2310.11511)，ICLR 2024，§§3.1–3.2、表 1、算法 1；Shi-Qi Yan 等，[Corrective Retrieval Augmented Generation](https://arxiv.org/pdf/2401.15884)，2024，§4、算法 1；Bowen Jin 等，[Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning](https://arxiv.org/pdf/2503.09516)，COLM 2025，§§3.2–3.4、算法 1。
