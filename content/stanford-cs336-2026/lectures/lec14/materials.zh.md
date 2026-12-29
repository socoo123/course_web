---
title: FineWeb 与 DataComp-LM：指定核心章节完整中译
source: The FineWeb Datasets；DataComp-LM
source_version: FineWeb arXiv 2406.17557v2（2024-10-31）；DataComp-LM arXiv 2406.11794v4（2025-04-21）
license: 两篇论文均为CC BY 4.0；作者、固定版本、修改声明与第三方权利边界见页底。FineWeb数据许可另为ODC-By v1.0。
status: 指定核心正文、相关图注、表格和脚注已译；重要原PDF页已视觉核对；不是整篇论文全译，未复现实验。
---

# FineWeb 与 DataComp-LM：数据配方必须放进固定协议中比较

**手里两份旧网页，一份被保留，一份被删。拿同样多的 token 训练，哪份更好？** FineWeb 的作者真的把删掉的那一堆捡了回来，结果出乎意料。先在[快照里追一页反复出现的教程](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-snapshots)，或者直接看[他们拿哪两堆重做实验](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-slices)。

第二篇换了一个问题：都给同样的预算，拿三分之一网页去换书、代码和百科，能涨分吗？[把 DCLM 表 6 的两条基线交换一下](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-replace)，答案会反过来。

两篇按各自原节号阅读，译文中的“我们”指该篇作者。标有**编者图解**的部分是独立演示，例子和换算不冒充原实验。B 表示十亿，T 表示万亿；除非另注，token 数量、训练消耗和模型参数要分开看。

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

## 第一篇：The FineWeb Datasets

### §3 构建 FineWeb

FineWeb 的设计主要基于经验实验：我们进行了一系列“数据消融”实验，测试流水线每个阶段的不同方法。本节按顺序记录实验结果与设计选择。除非另有说明，所有消融都遵循迭代构建数据集的过程，即每个小节的基线模型只包含前面各小节的处理步骤。我们的结果可以使用 datatrove 仓库中的代码完整复现。

### §3.1 实验设置

我们通过训练数据消融模型，比较各阶段的流水线设计。模型除了训练数据之外完全相同：参数量和架构超参数相同，并从每个版本的数据中随机抽取相同数量的 token 进行训练。随后，在同一组下游任务基准上评测这些模型，具体基准见下文。为了尽量减少随机数据子集选择对评测分数的影响，我们为每个数据版本训练两个模型，分别使用不同但大小相同的随机子集，以及不同的初始化种子，然后比较平均分数。

所有训练均使用 nanotron 库。数据消融模型均有1.71B参数，包含 embedding 参数；采用 Llama 架构[2]，序列长度2048，全局 batch size 约200万 token，并使用 GPT-2 tokenizer[20]。在同一实验中，所有模型使用同样数量的数据、训练同样步数。过滤消融训练约28B token，这大致是该模型大小的 Chinchilla 最优训练数据量[1]；部分去重消融，以及确认每个过滤步骤累计相对收益的实验，则训练350B token。完整训练超参数见原附录D。我们在数据集仓库中公开全部消融模型。我们总共在内部集群训练了70多个模型，估计合计消耗80,000个 H100 GPU 小时。

评测使用 lighteval 库。我们希望选出的基准在相对较小的数据消融规模上仍能提供有效信号。具体而言，我们选择的基准满足：用同一数据集的不同随机样本训练时，模型分数的方差较小；在一次训练过程中，分数单调或近似单调上升；这种大小的模型得分高于随机基线。这些标准使数据子集上的分数能够代表整个数据集，并可靠地反映训练数据对模型性能的影响。最终选用了 CommonSense QA[42]、HellaSwag[43]、OpenBook QA[44]、PIQA[45]、SIQA[46]、WinoGrande[47]、ARC[11]和 MMLU[10]；较大的基准截取1000个样本，以便在训练过程中高效评测。我们的精确评测设置也已公开。

<form class="rag-reel" id="fw-trial" tabindex="-1" aria-labelledby="fw-trial-title">
<div class="rag-toolbar">
<strong id="fw-trial-title">编者图解 · 两份库存不同，训练量为什么要相同？</strong>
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
<figure class="diagram" id="fw-trial-full" title="两份库存不同，训练量为什么要相同？"><img src="assets/papers/fw-trial.svg" width="480" height="400" alt="把评测结果和原料多少分开。§3.1 比较同一实验里的数据版本。每个版本做两次等量抽取和训练，再取两次分数的平均。图里每个方块是一份训练预算，不代表网页库存。" /></figure>
<p><strong>把评测结果和原料多少分开</strong>§3.1 比较同一实验里的数据版本。每个版本做两次等量抽取和训练，再取两次分数的平均。图里每个方块是一份训练预算，不代表网页库存。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-trial-1" title="1 / 4　先锁定训练配置"><img src="assets/papers/fw-trial-1.svg" width="480" height="400" alt="先锁定训练配置。两个版本都交给 1.71B 参数的模型，架构、序列长度 2048、分词器相同。若一边连模型也换了，哪一项起作用就难分清。" /></figure>
<p><strong>先锁定训练配置</strong>两个版本都交给 1.71B 参数的模型，架构、序列长度 2048、分词器相同。若一边连模型也换了，哪一项起作用就难分清。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-trial-2" title="2 / 4　各取一份等量样本"><img src="assets/papers/fw-trial-2.svg" width="480" height="400" alt="各取一份等量样本。以过滤消融为例，每边抽约 28B token，训练步数也相同。两边都画同样长的条，因为比的是训练消费，不是哪个库大。" /></figure>
<p><strong>各取一份等量样本</strong>以过滤消融为例，每边抽约 28B token，训练步数也相同。两边都画同样长的条，因为比的是训练消费，不是哪个库大。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-trial-3" title="3 / 4　换子集，再换一次初始化"><img src="assets/papers/fw-trial-3.svg" width="480" height="400" alt="换子集，再换一次初始化。每个版本再独立抽同样多的材料，用不同初始化重复。总计四次训练，各版本各有两次得分，不是把两个子集合成一次长训练。" /></figure>
<p><strong>换子集，再换一次初始化</strong>每个版本再独立抽同样多的材料，用不同初始化重复。总计四次训练，各版本各有两次得分，不是把两个子集合成一次长训练。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-trial-4" title="4 / 4　每边先平均，再作比较"><img src="assets/papers/fw-trial-4.svg" width="480" height="400" alt="每边先平均，再作比较。同一版本的两个分数各占一半。部分去重和累计效果实验另用 350B，约为 28B 的 12.5 倍；不能把跨预算的差异全算给处理步骤。" /></figure>
<p><strong>每边先平均，再作比较</strong>同一版本的两个分数各占一半。部分去重和累计效果实验另用 350B，约为 28B 的 12.5 倍；不能把跨预算的差异全算给处理步骤。</p>
</div>
</div>
</form>

> **编者提问**　两次平均可以减弱偶然波动，但不会自动给出可靠的置信区间。对照[课堂 20:14–21:09 的追问](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-runs)，先辨认实验设计，再判断差异有多可信。

### §3.2 文本提取

Common Crawl 数据有 WARC 和 WET 两种格式。WARC，即 Web ARChive 格式，包含爬取的原始数据，包括完整页面 HTML 和请求元数据。WET，即 WARC Encapsulated Text，使用 htmlparser[48]提供被爬网站的纯文本版本。虽然创建数据集时经常以 WET 文件为起点，但与 Gao 等人[29]的观察类似，我们发现 WET 保留了过多模板文字和菜单文本。因此，我们尝试使用开源 trafilatura 库[49]从 WARC 中提取正文；从人工查看结果来看，与其他可用库相比，它的提取质量较好，保留的模板和菜单文字更少。

自定义文本提取成本相对较高，但会反映到模型性能上。图1比较了两类消融模型：一类使用 trafilatura 从 WARC 提取的文本，另一类使用 WET 数据；两者都只做了极少的额外过滤，即使用 fastText 语言识别保留英语为最高概率标签的样本，并且没有去重。WARC 经 trafilatura 提取的文本明显带来更好的模型，因此后续所有实验都采用基于 WARC 的数据。

**原图1图注译文：trafilatura 提取的 WARC 与 WET。** 28B token 消融实验。自定义文本提取优于默认 WET 数据。除 fastText 英语语言过滤外，没有应用任何过滤或去重。

**原图2图注译文：经过基础过滤的 WARC 与未过滤的 WARC。** 28B token 消融实验。基础过滤步骤显著提高性能。

> **编者读图注。** 图1、2横轴均为训练 token 数，以十亿计；纵轴为聚合准确率。此处§3.2的“英语是概率最高标签”不同于下一节的“英语得分至少0.65”，不能混写成同一实验条件。

### §3.3 基础过滤

我们首先采用 RefinedWeb[50]设置中的一部分作为基础过滤流水线。具体做法是：使用屏蔽列表[51]进行 URL 过滤，移除成人内容；使用 fastText 语言分类器[52,26]，只保留英语得分不低于0.65的文本；应用 MassiveText[41]的质量和重复过滤器，并沿用原始阈值。将这些过滤操作应用于撰写本文时可用的96个快照中、从 WARC 提取出的全部文本后，按 GPT-2 tokenizer 计量，得到约36T token。图2显示这些步骤提高了模型性能。

<form class="rag-reel" id="fw-english" tabindex="-1" aria-labelledby="fw-english-title">
<div class="rag-toolbar">
<strong id="fw-english-title">编者图解 · 英语排第一，和英语分数够高是一回事吗？</strong>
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
<figure class="diagram" id="fw-english-full" title="英语排第一，和英语分数够高是一回事吗？"><img src="assets/papers/fw-english.svg" width="480" height="400" alt="两次试验换了不同的开关。图 1 先比较文字从哪儿来，图 2 再比较整套基础过滤。下面用假设的语言得分 0.55、0.30、0.15，说明同一页为什么会有两个去向。" /></figure>
<p><strong>两次试验换了不同的开关</strong>图 1 先比较文字从哪儿来，图 2 再比较整套基础过滤。下面用假设的语言得分 0.55、0.30、0.15，说明同一页为什么会有两个去向。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-english-1" title="1 / 4　一页 HTML，两条提取路径"><img src="assets/papers/fw-english-1.svg" width="480" height="400" alt="一页 HTML，两条提取路径。从同一种网页档案出发，左边走默认 WET，右边走 WARC 加 trafilatura。图 1 的两组都只要求英语排首位，均不去重。" /></figure>
<p><strong>一页 HTML，两条提取路径</strong>从同一种网页档案出发，左边走默认 WET，右边走 WARC 加 trafilatura。图 1 的两组都只要求英语排首位，均不去重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-english-2" title="2 / 4　按第一名来判断"><img src="assets/papers/fw-english-2.svg" width="480" height="400" alt="按第一名来判断。假设这页英语得 0.55，另两种语言是 0.30、0.15。英语得分最高，即使没到 0.65，也能通过图 1 的语言条件。" /></figure>
<p><strong>按第一名来判断</strong>假设这页英语得 0.55，另两种语言是 0.30、0.15。英语得分最高，即使没到 0.65，也能通过图 1 的语言条件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-english-3" title="3 / 4　改成绝对门槛"><img src="assets/papers/fw-english-3.svg" width="480" height="400" alt="改成绝对门槛。§3.3 的基础过滤要求英语分数至少 0.65。同样的 0.55 就差 0.10，不能通过这一关。恰好 0.65 则能过语言关。" /></figure>
<p><strong>改成绝对门槛</strong>§3.3 的基础过滤要求英语分数至少 0.65。同样的 0.55 就差 0.10，不能通过这一关。恰好 0.65 则能过语言关。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-english-4" title="4 / 4　还有其他规则要过"><img src="assets/papers/fw-english-4.svg" width="480" height="400" alt="还有其他规则要过。图 2 的干预还包括 URL、质量和重复规则。只有关关通过才会保留，整组收益不能单独归给语言阈值。" /></figure>
<p><strong>还有其他规则要过</strong>图 2 的干预还包括 URL、质量和重复规则。只有关关通过才会保留，整组收益不能单独归给语言阈值。</p>
</div>
</div>
</form>

> **编者对读**　换一篇论文，统一的后续规则也变了。[DCLM 表 3](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-extract)给三个提取版本都再加 RefinedWeb 启发式过滤，不可跟图 1 拼成四个提取器的同场对决。

### §3.4 去重

网络上存在许多聚合站、镜像站、模板页面，以及分散在不同域名和网页上的其他重复内容。移除这些重复内容，即去重，与模型性能改善[5]以及对预训练数据记忆程度降低[53,54]有关。重复数据既有不同的识别方法，也有不同的定义。常见方法依赖哈希技术，或者后缀数组等高效数据结构[55]。方法可以是使用相似度度量的“模糊”方法，也可以是检查两个文本块完全相同的“精确”方法[56]。

参考 RefinedWeb[50]，我们尝试 MinHash。这是一种基于模糊哈希的去重技术，可以高效扩展到许多 CPU 节点；通过控制桶数及每桶哈希数，可以调整相似度阈值，通过控制 n-gram 大小，可以调整所考虑的子序列长度。我们使用英语分词器[57]收集每篇文档的5-gram，使用总计112个哈希函数计算 MinHash，分成14个桶，每桶8个哈希值，目标是找出相似度至少75%的文档。只要两个文档在任一桶中的8个 MinHash 值完全相同，就将它们视为重复。随后进行传递性聚类：如果A与C重复，B与C重复，那么A、B、C进入同一个重复簇，即使A与B之间不存在任何一个8个 MinHash 全匹配的桶。每个簇随机保留一篇文档，删除其余重复文档。附录E.1进一步讨论去重参数。

<form class="rag-reel" id="fw-cluster" tabindex="-1" aria-labelledby="fw-cluster-title">
<div class="rag-toolbar">
<strong id="fw-cluster-title">编者图解 · 两条碰撞边，为什么可以删掉两篇？</strong>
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
<figure class="diagram" id="fw-cluster-full" title="两条碰撞边，为什么可以删掉两篇？"><img src="assets/papers/fw-cluster.svg" width="480" height="400" alt="先看论文究竟在哪一步连边。示意只画 14 个桶里的两个。每个小格代表一个对应位置，八格全对才让那个桶命中。假定其余桶都没命中。这里按论文的碰撞规则连边，不另加精确复查。" /></figure>
<p><strong>先看论文究竟在哪一步连边</strong>示意只画 14 个桶里的两个。每个小格代表一个对应位置，八格全对才让那个桶命中。假定其余桶都没命中。这里按论文的碰撞规则连边，不另加精确复查。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-cluster-1" title="1 / 4　先比 A 和 C"><img src="assets/papers/fw-cluster-1.svg" width="480" height="400" alt="先比 A 和 C。第一桶八个位置全对，画出 A 到 C 的边。八个位置彼此不必相同，比较的始终是两个文档里的同一位置。" /></figure>
<p><strong>先比 A 和 C</strong>第一桶八个位置全对，画出 A 到 C 的边。八个位置彼此不必相同，比较的始终是两个文档里的同一位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-cluster-2" title="2 / 4　再比 B 和 C"><img src="assets/papers/fw-cluster-2.svg" width="480" height="400" alt="再比 B 和 C。第二桶八位全对，图上再多一条 B 到 C 的边。两条边没有必要来自同一个桶。" /></figure>
<p><strong>再比 B 和 C</strong>第二桶八位全对，图上再多一条 B 到 C 的边。两条边没有必要来自同一个桶。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-cluster-3" title="3 / 4　检查 A 和 B"><img src="assets/papers/fw-cluster-3.svg" width="480" height="400" alt="检查 A 和 B。两桶里各缺一位，其余也都不命中，A 和 B 没有直接边。沿着 C 仍可从 A 走到 B。" /></figure>
<p><strong>检查 A 和 B</strong>两桶里各缺一位，其余也都不命中，A 和 B 没有直接边。沿着 C 仍可从 A 走到 B。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-cluster-4" title="4 / 4　三篇一组，随机留一篇"><img src="assets/papers/fw-cluster-4.svg" width="480" height="400" alt="三篇一组，随机留一篇。示例这次抽中 A，B 和 C 都移除。B 被删并不证明它与 A 直接命中过，更没证明两者精确相似度达到了 75%。" /></figure>
<p><strong>三篇一组，随机留一篇</strong>示例这次抽中 A，B 和 C 都移除。B 被删并不证明它与 A 直接命中过，更没证明两者精确相似度达到了 75%。</p>
</div>
</div>
</form>

> **编者对读**　换成[笔记里要求复核 Jaccard 的例子](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-chain)，边的依据变了，但“连通不等于两两相似”仍然成立。

**原图3图注译文：全局 MinHash 去重研究。** 对整个数据集应用全局 MinHash 去重，只带来有限的性能提升；得到的模型仍远落后于在 RefinedWeb 上训练的模型。

**原图4图注译文：2013-48快照上的全局 MinHash 影响研究。** 全局去重提高了最后被去重的快照中低质量数据的相对占比，导致保留数据的性能差于被移除的数据。

我们的第一种方法是在整个数据集，即全部96个快照上，全局应用 MinHash 去重。具体采用迭代方式：从实验时最新的快照2023-50开始，按时间向更早的快照推进，直到最老的快照。对最老的快照应用该过程时，由于需要与大量其他快照去重，最多移除了原先基础过滤后数据的90%。以这种方式对整个数据集去重后，剩下4T token。然而，从中随机抽取350B token训练，消融模型相对于未去重数据训练的模型几乎没有提高，在我们的任务聚合指标上远低于 RefinedWeb，见图3。

<form class="rag-reel" id="fw-snapshots" tabindex="-1" aria-labelledby="fw-snapshots-title">
<div class="rag-toolbar">
<strong id="fw-snapshots-title">编者图解 · 新的先看，旧的还剩什么？</strong>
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
<figure class="diagram" id="fw-snapshots-full" title="新的先看，旧的还剩什么？"><img src="assets/papers/fw-snapshots.svg" width="480" height="400" alt="同样两批网页，改一处比较范围。编者用六张等长卡模拟次序。新快照有两份教程 A 和一篇 B，旧快照有两份相同的 A 和广告 C。这里只演示重复关系如何改写旧快照，不是原实验的六篇样本。" /></figure>
<p><strong>同样两批网页，改一处比较范围</strong>编者用六张等长卡模拟次序。新快照有两份教程 A 和一篇 B，旧快照有两份相同的 A 和广告 C。这里只演示重复关系如何改写旧快照，不是原实验的六篇样本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-snapshots-1" title="1 / 4　两批里都有 A"><img src="assets/papers/fw-snapshots-1.svg" width="480" height="400" alt="两批里都有 A。A 代表相同教程，B、C 各自不同。新、旧快照各三份，旧快照里两份 A 都是副本。假设相同字母一定匹配。" /></figure>
<p><strong>两批里都有 A</strong>A 代表相同教程，B、C 各自不同。新、旧快照各三份，旧快照里两份 A 都是副本。假设相同字母一定匹配。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-snapshots-2" title="2 / 4　两边各自去重"><img src="assets/papers/fw-snapshots-2.svg" width="480" height="400" alt="两边各自去重。每行各留一份 A。新行剩 A、B，旧行剩 A、C，两行合计四份。看旧行，广告现在占一半。" /></figure>
<p><strong>两边各自去重</strong>每行各留一份 A。新行剩 A、B，旧行剩 A、C，两行合计四份。看旧行，广告现在占一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-snapshots-3" title="3 / 4　全局比较，先处理新的一批"><img src="assets/papers/fw-snapshots-3.svg" width="480" height="400" alt="全局比较，先处理新的一批。另从原料开始。新的一批先去重，留下 A、B。把这份 A 当成已经见过的内容，再去查旧的三份。" /></figure>
<p><strong>全局比较，先处理新的一批</strong>另从原料开始。新的一批先去重，留下 A、B。把这份 A 当成已经见过的内容，再去查旧的三份。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-snapshots-4" title="4 / 4　旧批的 A 全被挡在外面"><img src="assets/papers/fw-snapshots-4.svg" width="480" height="400" alt="旧批的 A 全被挡在外面。旧批只剩 C，广告份额从逐批去重时的一半变为全部。全局总数少一份，却不等于旧批更好。若旧批先处理，旧批就能留下 A。" /></figure>
<p><strong>旧批的 A 全被挡在外面</strong>旧批只剩 C，广告份额从逐批去重时的一半变为全部。全局总数少一份，却不等于旧批更好。若旧批先处理，旧批就能留下 A。</p>
</div>
</div>
</form>

> **编者提示**　这个小例子把匹配固定、内容等长，比较的只是先后次序。实际论文用的是 MinHash，论文的 4T 和 20T 由全部 96 个快照产生，不能按小例子的 3 比 4 去推算。

这一结果挑战了我们最初的假设：全局去重必然带来更高的基准分数。因此，我们又做了一项实验，调查剩余数据的质量。我们从较老的2013-48快照构造两个数据切片并分别训练模型：（a）完整去重后保留下来的约31B token，称为“原先保留的数据”；（b）迭代去重过程中从该快照移除的约460B token，单独去重、不考虑其他快照后得到171B token，称为“原先移除的数据”。图4给出了结果。对这个旧快照单独考察时，原先保留的数据，即原数据的约10%，质量实际上比移除的约90%更差。人工查看也确认了这一点：与原先移除的数据相比，原先保留的数据包含更多广告、缺乏连贯性的关键词列表，以及总体格式较差的文本。

因此，我们尝试另一种方法：沿用此前参数，分别对每个快照独立去重，不考虑其他快照。这样得到了20T token。从这个数据集中随机采样，样本覆盖所有快照，训练后达到了与 RefinedWeb 相当的性能，见图5。

<form class="rag-reel" id="fw-slices" tabindex="-1" aria-labelledby="fw-slices-title">
<div class="rag-toolbar">
<strong id="fw-slices-title">编者图解 · 把被删掉的再捡回来，哪两份拿去训练？</strong>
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
<figure class="diagram" id="fw-slices-full" title="把被删掉的再捡回来，哪两份拿去训练？"><img src="assets/papers/fw-slices.svg" width="480" height="400" alt="31B 不该直接对 460B。图 4 比的是旧快照 2013-48 内的两个实验池。把原先移除的一侧单独去重后，才拿两边各自的等量样本训练。各行宽度按 token 量画。" /></figure>
<p><strong>31B 不该直接对 460B</strong>图 4 比的是旧快照 2013-48 内的两个实验池。把原先移除的一侧单独去重后，才拿两边各自的等量样本训练。各行宽度按 token 量画。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-slices-1" title="1 / 4　先找到留下的部分"><img src="assets/papers/fw-slices-1.svg" width="480" height="400" alt="先找到留下的部分。旧快照最后约 31B 留下。此前还移除了约 460B。两者是论文给的近似量，不拿它们硬凑正文概述的整十百分比。" /></figure>
<p><strong>先找到留下的部分</strong>旧快照最后约 31B 留下。此前还移除了约 460B。两者是论文给的近似量，不拿它们硬凑正文概述的整十百分比。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-slices-2" title="2 / 4　把 460B 单独拿出来"><img src="assets/papers/fw-slices-2.svg" width="480" height="400" alt="把 460B 单独拿出来。这一次不跟其他快照比，只在那堆原先被移除的网页内部去重。跨期重复的东西有机会重新出现。" /></figure>
<p><strong>把 460B 单独拿出来</strong>这一次不跟其他快照比，只在那堆原先被移除的网页内部去重。跨期重复的东西有机会重新出现。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-slices-3" title="3 / 4　右边真正的池是 171B"><img src="assets/papers/fw-slices-3.svg" width="480" height="400" alt="右边真正的池是 171B。单独处理后，原先移除的一侧变为约 171B。差额约 289B 是这次又去掉的重复量，不是给模型多读的训练量。" /></figure>
<p><strong>右边真正的池是 171B</strong>单独处理后，原先移除的一侧变为约 171B。差额约 289B 是这次又去掉的重复量，不是给模型多读的训练量。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-slices-4" title="4 / 4　比较同一段训练进度"><img src="assets/papers/fw-slices-4.svg" width="480" height="400" alt="比较同一段训练进度。在图 4 接近 28B 的位置比较，模型见过的 token 数相当。原先移除、再单独去重的那侧成绩反而更高。箭头只表高低，不虚构端点分数。" /></figure>
<p><strong>比较同一段训练进度</strong>在图 4 接近 28B 的位置比较，模型见过的 token 数相当。原先移除、再单独去重的那侧成绩反而更高。箭头只表高低，不虚构端点分数。</p>
</div>
</div>
</form>

我们的一个假设是，去重的主要收益来自移除所有快照中都存在的大型重复簇，这些簇包含数十万篇文档[50]；继续对重复数量较少的簇去重，例如重复少于约100次、与快照数量相近的簇，反而可能损害性能。对这部分数据，更有针对性地过滤质量长尾，可能比继续去重更合适。

为了改进逐快照独立去重，我们也尝试了更“轻量”的全局去重技术。最终，没有一种优于逐快照独立去重。原附录E.3完整描述了这些方法和结果。

**原图5图注译文：独立 MinHash 去重研究。** 与全局 MinHash 不同，逐快照独立去重提高了平均分数。

> **编者边界：75%不是硬门槛。** 上述“目标至少75%”是概率性的 LSH 工作区间，不是先计算精确 Jaccard 再按0.75截断。原论文的簇边由桶碰撞产生；不能把 A4 的“候选后验证真实 Jaccard”要求反套成 FineWeb 已执行的步骤。传递闭包也不保证同簇任意两篇文档都具有75%相似度。完整概率见本页附录E.1译文。

### §3.5 加入 C4 的过滤器

到这一步，通过基础过滤与独立 MinHash，我们已经达到了 RefinedWeb[50]的性能。不过，我们注意到 C4[15]虽然比 FineWeb 小，在评测套件中的某些基准上仍表现更好，特别是 HellaSwag[43]；它是聚合任务组中信噪比较高的基准之一。虽然 C4 是较早的大规模 LLM 训练数据集之一，但仍经常出现在 Llama 1[2]等较新模型的预训练混合数据中。我们于是研究额外过滤步骤，希望达到或超过 C4。自然的起点就是检查 C4 自身的处理过程。

C4 来自2019-18快照，构建时采用启发式过滤：删除末尾没有终止标点的行、提及 javascript 的行、包含“使用条款”或“cookie政策”声明的行；删除过短文档，以及包含“lorem ipsum”或左花括号的文档。我们以基础过滤并逐快照独立去重的2019-18快照为基线，尝试添加这些过滤器，同时与 C4 本身比较。

图6表明，应用全部过滤器，可以达到 C4 的 HellaSwag 性能。花括号过滤器和词长过滤器只带来小幅提高，分别移除2.8%和4.3%的 token。终止标点过滤器单独使用时，带来最大的单项收益，但会删除约30%的全部 token。`lorem_ipsum`、`javascript`和`policy`规则各自移除的训练 token 少于0.5%，因此没有单独为它们训练模型。“除终止标点外的所有过滤器”优于只使用终止标点过滤器，同时总体只删除约7%的数据。我们决定应用上面提到的所有 C4 过滤器，但不应用终止标点过滤器，因为它删除的数据量过大。

**原图6图注译文：比较 C4 过滤器对 HellaSwag 基准性能的影响。** 终止标点过滤器带来的性能提升最显著。

**原图7图注译文：FineWeb 自定义过滤器研究。** 组合过滤器优于基础过滤基线，也优于表现最好的 C4 单项过滤器，即终止标点过滤器，同时移除的数据更少。

> **编者校读。** 原图6图注的“最显著”指单项过滤器，不是说它胜过“所有过滤器”或“除终止标点外的组合”。两类组合与单项的区别在正文中保留。

<form class="rag-reel" id="fw-c4" tabindex="-1" aria-labelledby="fw-c4-title">
<div class="rag-toolbar">
<strong id="fw-c4-title">编者图解 · 单条规则最强，为什么最终没有用它？</strong>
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
<figure class="diagram" id="fw-c4-full" title="单条规则最强，为什么最终没有用它？"><img src="assets/papers/fw-c4.svg" width="480" height="400" alt="把成绩和删掉多少分开看。图 6 在 2019-18 快照上比较 HellaSwag。每条都从同一基线的 100 份 token 起步，长度按论文约数换算；成绩只标原文支持的相对关系。" /></figure>
<p><strong>把成绩和删掉多少分开看</strong>图 6 在 2019-18 快照上比较 HellaSwag。每条都从同一基线的 100 份 token 起步，长度按论文约数换算；成绩只标原文支持的相对关系。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-c4-1" title="1 / 4　先别把 C4 整包搬走"><img src="assets/papers/fw-c4-1.svg" width="480" height="400" alt="先别把 C4 整包搬走。基线已经过基础过滤和逐快照去重。每条候选路线都从这里开始，不是上一行删除后再删下一行。" /></figure>
<p><strong>先别把 C4 整包搬走</strong>基线已经过基础过滤和逐快照去重。每条候选路线都从这里开始，不是上一行删除后再删下一行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-c4-2" title="2 / 4　标点规则单独上场"><img src="assets/papers/fw-c4-2.svg" width="480" height="400" alt="标点规则单独上场。把没有终止标点的行拿掉，单项收益最大，却损失约三十份，只剩约七十份。这里删的是行。" /></figure>
<p><strong>标点规则单独上场</strong>把没有终止标点的行拿掉，单项收益最大，却损失约三十份，只剩约七十份。这里删的是行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-c4-3" title="3 / 4　把其余规则合在一起"><img src="assets/papers/fw-c4-3.svg" width="480" height="400" alt="把其余规则合在一起。不含终止标点的组合只损失约七份，留下约九十三份。它比单独用终止标点还好。" /></figure>
<p><strong>把其余规则合在一起</strong>不含终止标点的组合只损失约七份，留下约九十三份。它比单独用终止标点还好。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-c4-4" title="4 / 4　选择组合，保住额外的材料"><img src="assets/papers/fw-c4-4.svg" width="480" height="400" alt="选择组合，保住额外的材料。每百份大约多留二十三份。后面作者会把标点信息换成整篇文档的统计量，不是再把每一行都按原规则删掉。" /></figure>
<p><strong>选择组合，保住额外的材料</strong>每百份大约多留二十三份。后面作者会把标点信息换成整篇文档的统计量，不是再把每一行都按原规则删掉。</p>
</div>
</div>
</form>

### §3.6 开发额外的启发式过滤器

以往工作主要通过查看数据来开发启发式过滤器[15]。本研究设计了一个更系统的流程，用来选择过滤规则及调整阈值。我们先在一个高质量和一个低质量网页数据集上，收集50多种高层统计量：从文档级指标，例如行数、平均行长和词长，到受 MassiveText[1]启发的文档间重复指标。具体来说，我们把§3.4中提及的2013-48快照的独立去重版本和全局去重版本，分别作为“高质量”和“低质量”数据集。然后找出在两个数据集上分布显著不同的指标，查看两种分布的直方图，并根据经验选择阈值，针对低质量数据集频率高于对应高质量数据集的直方图区间进行过滤。

例如，图8绘制了“以标点结尾的行所占比例”的分布。可以看到，在该指标较大的区间，高质量数据集的文档密度通常更高；尤其在数值低于0.12时，低质量数据集的文档密度高得多。因此我们推断，以标点结尾的行占比低于0.12的文档，通常质量较低，并把这个值作为文档过滤的候选阈值。对所有指标重复这个流程，得到16组候选的“指标—阈值”。

<form class="rag-reel" id="fw-boundary" tabindex="-1" aria-labelledby="fw-boundary-title">
<div class="rag-toolbar">
<strong id="fw-boundary-title">编者图解 · 25 行里有 3 行带标点，到底删不删？</strong>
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
<figure class="diagram" id="fw-boundary-full" title="25 行里有 3 行带标点，到底删不删？"><img src="assets/papers/fw-boundary.svg" width="480" height="400" alt="把假设的文档放在边界上。每格一行，只有三个深色格以标点结尾。3/25 恰好是 0.12。候选描述与最终实现写出的不等号不同，恰好能用这一页分辨。" /></figure>
<p><strong>把假设的文档放在边界上</strong>每格一行，只有三个深色格以标点结尾。3/25 恰好是 0.12。候选描述与最终实现写出的不等号不同，恰好能用这一页分辨。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-boundary-1" title="1 / 4　先数分母里的行"><img src="assets/papers/fw-boundary-1.svg" width="480" height="400" alt="先数分母里的行。这份假设文档有 25 行。注意是行数，不是词数、字符数，也不是一行有没有任何标点。" /></figure>
<p><strong>先数分母里的行</strong>这份假设文档有 25 行。注意是行数，不是词数、字符数，也不是一行有没有任何标点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-boundary-2" title="2 / 4　圈出三行的末尾"><img src="assets/papers/fw-boundary-2.svg" width="480" height="400" alt="圈出三行的末尾。末尾带标点的恰有三行，比例为 12%。图 8 让作者注意到低比例区间，但不能单凭直方图判定这个例子的去留。" /></figure>
<p><strong>圈出三行的末尾</strong>末尾带标点的恰有三行，比例为 12%。图 8 让作者注意到低比例区间，但不能单凭直方图判定这个例子的去留。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-boundary-3" title="3 / 4　试候选描述的小于号"><img src="assets/papers/fw-boundary-3.svg" width="480" height="400" alt="试候选描述的小于号。按“小于 0.12 则删”，这篇恰好踩线，不满足删除条件，会通过这一项。" /></figure>
<p><strong>试候选描述的小于号</strong>按“小于 0.12 则删”，这篇恰好踩线，不满足删除条件，会通过这一项。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-boundary-4" title="4 / 4　再试最后写出的不高于"><img src="assets/papers/fw-boundary-4.svg" width="480" height="400" alt="再试最后写出的不高于。按最终的“小于等于 0.12 则删”，边界也被包括，这篇就被整篇移除。以下表格按原文保留三个规则的方向。" /></figure>
<p><strong>再试最后写出的不高于</strong>按最终的“小于等于 0.12 则删”，边界也被包括，这篇就被整篇移除。以下表格按原文保留三个规则的方向。</p>
</div>
</div>
</form>

随后，我们在2019-18快照上进行多次28B token消融训练，评估这16个新过滤器。完整实验细节见原附录E.4。在这些实验中，我们找出了对聚合基准分数提高最显著的三个过滤器，消融结果见图7。具体而言，删除满足以下一个或多个条件的文档：

| 文档删除条件 | 单独使用时移除的 token | 原文对照 |
| --- | ---: | --- |
| 以标点结尾的行占比不高于0.12 | 10.14% | 原 C4 终止标点过滤器约移除30% |
| 重复行中的字符占全部字符的比例不低于0.1 | 12.47% | MassiveText 原阈值为不低于0.2 |
| 短于30个字符的行占比不低于0.67 | 3.73% | 本文新选择的短行规则 |

三个过滤器一起应用时，约移除22%的 token，并在28B token消融中使聚合分数提高约1%。这些过滤器进一步提高了性能，尤其是在删除数据比例较小的情况下，超过了 C4 数据集的表现。

**原图8图注译文：去重方法对2013-48快照的影响。** 直方图显示，相对于独立 MinHash，全局 MinHash 得到的数据中，“以终止标点结尾的行占比很小”的文档出现得更频繁。图中也标出了选定的过滤阈值。

> **编者校读。** 原文在候选阈值讨论中写“小于0.12”，在最终过滤规则中写“不高于0.12”；这里分别保留，不静默统一。三个单项移除率不能相加当作联合移除率，因为命中的文档会重叠。原文“约1%”及图10“约2%”沿用其写法；纵轴是百分数准确率，不应据此声称已经报告相对百分比改善。

<form class="rag-reel" id="fw-union" tabindex="-1" aria-labelledby="fw-union-title">
<div class="rag-toolbar">
<strong id="fw-union-title">编者图解 · 三个单项移除率能不能相加？</strong>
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
<figure class="diagram" id="fw-union-full" title="三个单项移除率能不能相加？"><img src="assets/papers/fw-union.svg" width="480" height="400" alt="先数命中的集合，再数实际删除量。上面按论文列出 10.14%、12.47%、3.73% 三个单项比例。下方用自拟的四篇等长文章看重叠，A、B、C 是规则名，与论文的实际交集大小无关。" /></figure>
<p><strong>先数命中的集合，再数实际删除量</strong>上面按论文列出 10.14%、12.47%、3.73% 三个单项比例。下方用自拟的四篇等长文章看重叠，A、B、C 是规则名，与论文的实际交集大小无关。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-union-1" title="1 / 4　第一条覆盖两篇"><img src="assets/papers/fw-union-1.svg" width="480" height="400" alt="第一条覆盖两篇。标点规则单用移除 10.14% 的 token。下面的示例里，A 命中文档 1、2。每篇一格，蓝框表示 A。" /></figure>
<p><strong>第一条覆盖两篇</strong>标点规则单用移除 10.14% 的 token。下面的示例里，A 命中文档 1、2。每篇一格，蓝框表示 A。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-union-2" title="2 / 4　第二条也覆盖两篇"><img src="assets/papers/fw-union-2.svg" width="480" height="400" alt="第二条也覆盖两篇。重复行字符规则单用移除 12.47%。示例 B 命中 2、3，第二篇出现两次命中，但只能删掉一次。" /></figure>
<p><strong>第二条也覆盖两篇</strong>重复行字符规则单用移除 12.47%。示例 B 命中 2、3，第二篇出现两次命中，但只能删掉一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-union-3" title="3 / 4　第三条又命中第三篇"><img src="assets/papers/fw-union-3.svg" width="480" height="400" alt="第三条又命中第三篇。短行规则单用移除 3.73%。示例 C 也命中 3，三条规则共有五次命中，覆盖三篇。" /></figure>
<p><strong>第三条又命中第三篇</strong>短行规则单用移除 3.73%。示例 C 也命中 3，三条规则共有五次命中，覆盖三篇。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-union-4" title="4 / 4　联合删除只数一次"><img src="assets/papers/fw-union-4.svg" width="480" height="400" alt="联合删除只数一次。论文三个单项相加是 26.34%，联合却约 22%。不能由差额唯一还原各两两、三重交集。小例子里还有第 4 篇可留。" /></figure>
<p><strong>联合删除只数一次</strong>论文三个单项相加是 26.34%，联合却约 22%。不能由差额唯一还原各两两、三重交集。小例子里还有第 4 篇可留。</p>
</div>
</div>
</form>

### §3.7 最终的 FineWeb 数据集

综合前面各节的决策，并把所得流水线应用于96个 Common Crawl 快照，就得到了15T token的 FineWeb 数据集。具体步骤是：从 WARC 文件提取文本（§3.2），应用基础过滤（§3.3），逐快照独立做 MinHash 去重（§3.4），应用选定的 C4 过滤器（§3.5），最后应用自定义过滤器（§3.6）。图9表明，每一步都在我们的基准任务组上带来相对性能收益。对于公开发布的数据集，我们还进行了个人可识别信息（PII）移除，方法是匿名化电子邮件地址和公网 IP 地址。

图10将 FineWeb 与以下常用、公开可获取的网页规模数据集比较：RefinedWeb（500B token）[50]、C4（172B）[15]；Dolma 1.6（3T）和1.7（1.2T）的 Common Crawl 部分[58]；The Pile（340B）[29]；SlimPajama（627B）[35]；RedPajama2 的去重版本（20T）[34]；Matrix 的英语 Common Crawl 部分（1.3T）[59]；英语 CC-100（70B）[60]；以及 Colossal-OSCAR（850B）[61]。FineWeb 表现强劲，而下文详述的 FineWeb-Edu 在我们的聚合任务组上优于参与比较的其他所有开放数据集，进一步支持了这些设计选择。注意，训练这些模型时，我们从每个数据集中随机抽样350B token，没有对任何单个 Common Crawl 快照进行上采样。

**原脚注1译文。** RedPajama2 包含40多项质量注释，但实际只使用 CCNet 流水线[28]进行过滤。

**原图9图注译文：FineWeb 的每一个处理步骤都提高了性能。** 相对于基础过滤（§3.3），应用逐快照 MinHash 去重（§3.4）、C4 过滤器（§3.5）以及额外启发式过滤器（§3.6），每一步都能提高性能。

**原图10图注译文：FineWeb 系列与其他公开数据集的比较。** 基础 FineWeb 表现强劲；教育子集 FineWeb-Edu 超过其他所有被比较的公开数据集，并进一步使聚合分数提高约2%。

> **编者边界。** 这里的“PII移除”只有原文明确列出的邮箱与公网IP匿名化，不是“已证明没有个人信息”。“公开可获取”也不等于所有网页原文都具备相同再利用许可。上述数据集大小是论文在各自版本与计量口径下的报告，不可直接与另一篇的数字拼接成严格同口径排名。

<form class="rag-reel" id="fw-inventory" tabindex="-1" aria-labelledby="fw-inventory-title">
<div class="rag-toolbar">
<strong id="fw-inventory-title">编者图解 · 4T 在成品的哪一步？</strong>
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
<figure class="diagram" id="fw-inventory-full" title="4T 在成品的哪一步？"><img src="assets/papers/fw-inventory.svg" width="480" height="400" alt="最容易接错的一条箭头。从 96 个快照基础过滤后约 36T 开始。4T 和 20T 是两条备选路线，绝不是先从 36T 削到 4T，再增长到 20T。T 在这里指万亿 token。" /></figure>
<p><strong>最容易接错的一条箭头</strong>从 96 个快照基础过滤后约 36T 开始。4T 和 20T 是两条备选路线，绝不是先从 36T 削到 4T，再增长到 20T。T 在这里指万亿 token。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-inventory-1" title="1 / 4　先定共同起点"><img src="assets/papers/fw-inventory-1.svg" width="480" height="400" alt="先定共同起点。WARC 提取后做基础过滤，按 GPT-2 分词器计约 36T。这是库存，不是拿去训练某个模型的消费量。" /></figure>
<p><strong>先定共同起点</strong>WARC 提取后做基础过滤，按 GPT-2 分词器计约 36T。这是库存，不是拿去训练某个模型的消费量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-inventory-2" title="2 / 4　试过全局去重"><img src="assets/papers/fw-inventory-2.svg" width="480" height="400" alt="试过全局去重。新到旧跨快照处理，得到约 4T。只把它画成试验分支，因为作者后来没有沿它制作成品。" /></figure>
<p><strong>试过全局去重</strong>新到旧跨快照处理，得到约 4T。只把它画成试验分支，因为作者后来没有沿它制作成品。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-inventory-3" title="3 / 4　回到起点，改为各自去重"><img src="assets/papers/fw-inventory-3.svg" width="480" height="400" alt="回到起点，改为各自去重。同一批基础输入，改成每个快照独立去重，约 20T。这个数字是另一路库存，是 4T 的五倍。" /></figure>
<p><strong>回到起点，改为各自去重</strong>同一批基础输入，改成每个快照独立去重，约 20T。这个数字是另一路库存，是 4T 的五倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-inventory-4" title="4 / 4　沿逐快照路线继续"><img src="assets/papers/fw-inventory-4.svg" width="480" height="400" alt="沿逐快照路线继续。选择部分 C4 规则，再加自定规则，得到 15T 的 FineWeb。图 10 比模型时，从各版本抽 350B，远小于这里的 15T。" /></figure>
<p><strong>沿逐快照路线继续</strong>选择部分 C4 规则，再加自定规则，得到 15T 的 FineWeb。图 10 比模型时，从各版本抽 350B，远小于这里的 15T。</p>
</div>
</div>
</form>

### §4 FineWeb-Edu

最近出现了一种有趣的 LLM 训练数据过滤方法：利用合成数据开发识别教育内容的分类器。该技术已用于 Llama 3[6]和 Phi-3[8]等未公开的预训练数据集，但其对大规模网页数据过滤的影响还没有得到公开研究。我们把这项技术应用于 FineWeb：用 Llama-3-70B-Instruct[62]生成合成标注，再利用这些标注开发教育质量分类器，进而过滤 FineWeb。得到的 FineWeb-Edu 包含1.3T token。它专门针对教育内容优化，在 MMLU、ARC、OpenBookQA 等多项知识与推理密集型基准上，以明显优势超过所有公开可获取的网页数据集。

为了构建合成标注，我们使用 Llama-3-70B-Instruct，对从 FineWeb 的 CC-MAIN-2024-10快照中随机抽取的460,000个网页，按0至5分评定教育质量。我们探索了多种提示格式，希望自动提取教育评分，发现 Yuan 等人[63]使用的累加量表效果最好。它允许 LLM 逐项评估标准、逐步累积得分，不同于依据预定义类别直接给出固定分数的单次评分量表[64]。为了避免 LLM 偏爱 arXiv 摘要和投稿等高度技术化页面，我们在提示中要求它聚焦小学和初中层次的知识。合成标注提示见原附录F.1。

为了把过滤扩展到整个 FineWeb，我们在 Snowflake-arctic-embed-m embedding 模型[65]上训练了一个线性回归模型。用410,000条 Llama 3 合成标注，以学习率 $3\times10^{-4}$ 训练该线性回归器20个 epoch，同时冻结 embedding 和 encoder 层。在由剩余50,000个样本组成的留出验证集上，将 Llama 3 标注视为真值，选择 F1 最高的 checkpoint。训练后，将模型输出四舍五入为0至5的整数，再用固定阈值判断 FineWeb 中的文档是否具有教育性。我们研究了不同过滤阈值的影响，最终为 FineWeb-Edu 选择最低分数3，因为它在知识和推理密集型基准的性能与 HellaSwag[66]等其他基准的性能之间，提供了最好的折中。阈值为3时，模型在验证集上取得82%的 F1，显示出较强的高质量教育内容识别能力。

将这一分类器应用于 FineWeb 的15T token，花费了6,000个 H100 GPU 小时。

<form class="rag-reel" id="fw-teacher" tabindex="-1" aria-labelledby="fw-teacher-title">
<div class="rag-toolbar">
<strong id="fw-teacher-title">编者图解 · 谁给网页打分，又是谁在打分数？</strong>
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
<figure class="diagram" id="fw-teacher-full" title="谁给网页打分，又是谁在打分数？"><img src="assets/papers/fw-teacher.svg" width="480" height="400" alt="合成的是监督标签，不是整库网页。Llama 3 为 46 万页给出 0 到 5 的教育性标注。随后用小模型把这种判断扩大到 15T，最终取到 1.3T。图中的页数和 token 分开计。" /></figure>
<p><strong>合成的是监督标签，不是整库网页</strong>Llama 3 为 46 万页给出 0 到 5 的教育性标注。随后用小模型把这种判断扩大到 15T，最终取到 1.3T。图中的页数和 token 分开计。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-teacher-1" title="1 / 4　先抽一批真实网页"><img src="assets/papers/fw-teacher-1.svg" width="480" height="400" alt="先抽一批真实网页。46 万页来自 CC-MAIN-2024-10。让教师按可累加的标准评分，提示重视中小学知识。分数高不等于题材一定更专业。" /></figure>
<p><strong>先抽一批真实网页</strong>46 万页来自 CC-MAIN-2024-10。让教师按可累加的标准评分，提示重视中小学知识。分数高不等于题材一定更专业。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-teacher-2" title="2 / 4　把四十一万与五万分开"><img src="assets/papers/fw-teacher-2.svg" width="480" height="400" alt="把四十一万与五万分开。41 万个标签用于训练，5 万个留出。冻结表示和编码器，只调整线性回归头。用留出集挑选检查点，不拿整库逐页问教师。" /></figure>
<p><strong>把四十一万与五万分开</strong>41 万个标签用于训练，5 万个留出。冻结表示和编码器，只调整线性回归头。用留出集挑选检查点，不拿整库逐页问教师。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-teacher-3" title="3 / 4　看分数在哪一步取整"><img src="assets/papers/fw-teacher-3.svg" width="480" height="400" alt="看分数在哪一步取整。自拟两页，回归输出 2.4 和 2.6，先取整为 2 和 3，再过最低 3 分的线。82% F1 对照的是留出的教师标签。" /></figure>
<p><strong>看分数在哪一步取整</strong>自拟两页，回归输出 2.4 和 2.6，先取整为 2 和 3，再过最低 3 分的线。82% F1 对照的是留出的教师标签。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-teacher-4" title="4 / 4　把便宜的判断用到全库"><img src="assets/papers/fw-teacher-4.svg" width="480" height="400" alt="把便宜的判断用到全库。对 15T 应用分类器得到约 1.3T，按报告量约占 8.7%。这是 token 份额，不能拿它乘 46 万当成真实通过页数。" /></figure>
<p><strong>把便宜的判断用到全库</strong>对 15T 应用分类器得到约 1.3T，按报告量约占 8.7%。这是 token 份额，不能拿它乘 46 万当成真实通过页数。</p>
</div>
</div>
</form>

> **编者对读**　[课堂 15:05–16:32 的代码案例](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=phi-target)也把昂贵判断放在小批样本上；这里的监督信号、表示模型和最后一道取整门槛，都是 FineWeb 这篇自己的设置。

为了在更大规模上确认教育过滤的有效性，我们进行了更大的消融实验，类似前述 FineWeb 过滤消融，使用350B token训练一个1.71B模型。如图10、11所示，FineWeb-Edu 超过 FineWeb 及其他开放网页数据集，在 MMLU、ARC、OpenBookQA 等教育基准上的提高尤其显著。具体来说，MMLU 从33%提高到37%，相对提高约12%；ARC 从46%提高到57%，相对提高约24%。

在 MMLU 上，FineWeb-Edu 用接近十分之一的 token 就能达到 Matrix 的最终性能，说明用 LLM 标注训练分类器，可以有效支持大规模数据过滤。更多评测图见原附录F.2。

**原图11图注译文：MMLU 性能比较。** FineWeb-Edu 仅训练38B token，MMLU 准确率就达到33.6%，显著优于该指标上排名第二的 Matrix；后者训练到300B token才达到相近准确率。

> **编者解释。** 82%的F1是相对于留出的 **Llama 3合成标签**，不是相对于独立人工教育质量真值。33%到37%是增加4个百分点，相对增幅约12.1%；46%到57%是增加11个百分点，相对增幅约23.9%。图11具体比较的300B/38B约为7.9，而正文用了“接近10倍”的概括，两种原始说法均保留。FineWeb-Edu 的网页内容不是全部由 LLM 生成；这里的合成数据首先是**用于监督过滤器的标注**。

<form class="rag-reel" id="fw-gains" tabindex="-1" aria-labelledby="fw-gains-title">
<div class="rag-toolbar">
<strong id="fw-gains-title">编者图解 · 同一笔提升，为什么有两个答案？</strong>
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
<figure class="diagram" id="fw-gains-full" title="同一笔提升，为什么有两个答案？"><img src="assets/papers/fw-gains.svg" width="480" height="400" alt="百分点和相对增幅不是同一个单位。固定 1.71B 参数、350B 训练 token，看作者报告的两项准确率。灰色为 FineWeb，绿色为 FineWeb-Edu；条长用同一条百分比尺。" /></figure>
<p><strong>百分点和相对增幅不是同一个单位</strong>固定 1.71B 参数、350B 训练 token，看作者报告的两项准确率。灰色为 FineWeb，绿色为 FineWeb-Edu；条长用同一条百分比尺。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-gains-1" title="1 / 4　MMLU 先从 33% 起步"><img src="assets/papers/fw-gains-1.svg" width="480" height="400" alt="MMLU 先从 33% 起步。基础模型每一百份约答对三十三份。比较准确率先保留这个基数。" /></figure>
<p><strong>MMLU 先从 33% 起步</strong>基础模型每一百份约答对三十三份。比较准确率先保留这个基数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-gains-2" title="2 / 4　换到 37%"><img src="assets/papers/fw-gains-2.svg" width="480" height="400" alt="换到 37%。多四个百分点。以原来的 33 作分母，4 除以 33 约 12.1%，这才是相对提升。" /></figure>
<p><strong>换到 37%</strong>多四个百分点。以原来的 33 作分母，4 除以 33 约 12.1%，这才是相对提升。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-gains-3" title="3 / 4　ARC 另有自己的起点"><img src="assets/papers/fw-gains-3.svg" width="480" height="400" alt="ARC 另有自己的起点。第二项从 46% 到 57%，绝对差是十一个百分点。不要把第一行的 33 拿来作它的分母。" /></figure>
<p><strong>ARC 另有自己的起点</strong>第二项从 46% 到 57%，绝对差是十一个百分点。不要把第一行的 33 拿来作它的分母。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-gains-4" title="4 / 4　两项都用各自基数"><img src="assets/papers/fw-gains-4.svg" width="480" height="400" alt="两项都用各自基数。11 除以 46 约 23.9%。看知识题得到的结论，不能替其他领域也报一遍同样的提升。" /></figure>
<p><strong>两项都用各自基数</strong>11 除以 46 约 23.9%。看知识题得到的结论，不能替其他领域也报一遍同样的提升。</p>
</div>
</div>
</form>

### §4.1 主题分布

为了研究教育分类器会怎样使数据集偏向某些主题，我们分别从 FineWeb 和 FineWeb-Edu 抽取50,000个样本，使用 sentence-transformers[68]中的 all-MiniLM-L6-v2 模型进行嵌入[67]，然后使用 UMAP[69]投影到二维空间。最后，对两组数据的并集使用 DBSCAN[70]聚类，找出最密集的100个主题簇，并使用 Llama 3.1 70B[6]为其命名。

为了比较两个数据集，原图18绘制了各簇在 FineWeb-Edu 和 FineWeb 中的大小差异，簇大小以占整个数据集的百分比表示。教育分类器强烈偏爱“教育、学习、教学”和“历史、文化、政治”等主题，同时降低“商业、金融、法律”“娱乐、电影、戏剧”“地点、旅行、房地产”等主题的采样比例。

<form class="rag-reel" id="fw-topics" tabindex="-1" aria-labelledby="fw-topics-title">
<div class="rag-toolbar">
<strong id="fw-topics-title">编者图解 · 同一份主题地图上，谁变多了？</strong>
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
<figure class="diagram" id="fw-topics-full" title="同一份主题地图上，谁变多了？"><img src="assets/papers/fw-topics.svg" width="480" height="400" alt="同一个簇，分别占两组的多少。§4.1 从两库各抽五万份。图中每色只画 12 个自拟样本，方格按各自的 12 点计数。左簇里蓝点占全体蓝点的 2/12，绿点占全体绿点的 6/12；右簇正好相反。方向示意，不是论文比例。" /></figure>
<p><strong>同一个簇，分别占两组的多少</strong>§4.1 从两库各抽五万份。图中每色只画 12 个自拟样本，方格按各自的 12 点计数。左簇里蓝点占全体蓝点的 2/12，绿点占全体绿点的 6/12；右簇正好相反。方向示意，不是论文比例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-topics-1" title="1 / 4　同量抽两份样本"><img src="assets/papers/fw-topics-1.svg" width="480" height="400" alt="同量抽两份样本。FineWeb 抽五万，FineWeb-Edu 也抽五万。不能直接把 15T 和 1.3T 当成这两组样本的分母。" /></figure>
<p><strong>同量抽两份样本</strong>FineWeb 抽五万，FineWeb-Edu 也抽五万。不能直接把 15T 和 1.3T 当成这两组样本的分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-topics-2" title="2 / 4　放在同一个坐标系里"><img src="assets/papers/fw-topics-2.svg" width="480" height="400" alt="放在同一个坐标系里。用句向量表示文本，再投影到二维。图上把两种颜色的点摆到一起，是为了让两组的“同一簇”有可比的定义。" /></figure>
<p><strong>放在同一个坐标系里</strong>用句向量表示文本，再投影到二维。图上把两种颜色的点摆到一起，是为了让两组的“同一簇”有可比的定义。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-topics-3" title="3 / 4　在并集上找密集主题"><img src="assets/papers/fw-topics-3.svg" width="480" height="400" alt="在并集上找密集主题。对合在一起的样本聚类，选最密的 100 个簇，再由模型命名。不是两边各取一百个名字再强行配对。" /></figure>
<p><strong>在并集上找密集主题</strong>对合在一起的样本聚类，选最密的 100 个簇，再由模型命名。不是两边各取一百个名字再强行配对。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-topics-4" title="4 / 4　沿箭头比较同一簇的两种份额"><img src="assets/papers/fw-topics-4.svg" width="480" height="400" alt="沿箭头比较同一簇的两种份额。每排 12 格代表该颜色的全部样本。左簇从蓝色的 2/12 到绿色的 6/12，右簇从 6/12 到 2/12，中簇都是 4/12。这些数只演示方向。论文报告教育、历史等占比上升，商业、旅行等下降，不能据此推断全库绝对篇数。" /></figure>
<p><strong>沿箭头比较同一簇的两种份额</strong>每排 12 格代表该颜色的全部样本。左簇从蓝色的 2/12 到绿色的 6/12，右簇从 6/12 到 2/12，中簇都是 4/12。这些数只演示方向。论文报告教育、历史等占比上升，商业、旅行等下降，不能据此推断全库绝对篇数。</p>
</div>
</div>
</form>

### §4.2 领域匹配

我们在 Paloma[71]的各个领域上，评估 FineWeb 与 FineWeb-Edu 消融模型的六个 checkpoint 的宏平均困惑度。我们使用[71]提供的代码，但**有意不进行去污染**，目的是比较各数据集对不同领域的覆盖程度。结果见图12。FineWeb 模型在较广泛的网页来源上通常具有更低的困惑度，例如 C4、mC4、Falcon、Dolma V1.5、RedPajama 的 Common Crawl 子集；在 Twitter AAE、Manosphere、Gab、reddit 的100个 subreddit，以及4chan上也是如此。FineWeb-Edu 则倾向于更好地覆盖包含 Wikipedia 的来源，如 WikiText-103 和 M2D2 Wikipedia，以及学术内容较重的来源，如包含 Semantic Scholar 论文的 M2D2 S2ORC、RedPajama 的 arXiv 子集。FineWeb-Edu 对编程内容，即100 PLs的覆盖，似乎也优于 FineWeb。一些来源的细分子集结果见原附录F.4。

**原图12图注译文：FineWeb 与 FineWeb-Edu 对 Paloma 各领域的匹配。** FineWeb 在广泛网页来源上具有更低困惑度，而 FineWeb-Edu 更好地覆盖 Wikipedia 与编程内容。

> **编者读图与边界。** 原图12位于物理PDF p.10，虽然§4.2正文在p.9，本页仍已查看并纳入对应图注。图含16个领域面板，横轴为已见 token 数，单位十亿，纵轴为宏平均困惑度，越低越好。**未做去污染的领域匹配不是“无泄漏下游泛化”证据**；相同网页或文本是否出现过，可能影响困惑度。宏平均也不等于把全部领域 token 拼起来计算的单一困惑度。

### §5 偏差分析

语言模型会反映预训练数据中的偏差，这一点已有研究[72–77]。为了简要描绘 FineWeb 和 FineWeb-Edu 中的数据集偏差，我们聚焦于英语国家认为“敏感”或“受保护”的子群体。它们是历史上受到歧视的群体的一部分，也更容易成为刻板印象等负面社会规范的对象；这些现象会反映到数据集吸收的文本语言中。

我们发现，FineWeb 中体现主导性规范的词相对过度出现，例如“man”和“christian”；这些词已知在在线文本中被过度代表[72]。虽然所检查的性别、宗教和年龄子群体间的偏差并不强，但最偏斜的关联出现在宗教词与亲密关系之间，例如“christian dating”和“jewish singles”。与其教育定位相符，FineWeb-Edu 捕捉到的关联较少涉及亲密关系，更接近历史和健康教育内容中可以预期的关联，例如“man”与“king”关联，“woman”与“pregnancy”关联。更多细节见原附录G。

> **编者边界。** 这是作者在特定英语词表、特定子群体上的简要发现，并非“无偏见”证明；没有据此声称本页已经完整阅读或复核附录G的所有统计结果。

<form class="rag-reel" id="fw-domain" tabindex="-1" aria-labelledby="fw-domain-title">
<div class="rag-toolbar">
<strong id="fw-domain-title">编者图解 · 考试分数更高，读所有网站都更顺吗？</strong>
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
<figure class="diagram" id="fw-domain-full" title="考试分数更高，读所有网站都更顺吗？"><img src="assets/papers/fw-domain.svg" width="480" height="400" alt="把“覆盖”与“无偏”分开问。在图 12 的 Paloma 比较里，困惑度较低的一侧随领域改变。下图把领域移到相应模型一边，只表示主要方向，不代表重新测量的差距。" /></figure>
<p><strong>把“覆盖”与“无偏”分开问</strong>在图 12 的 Paloma 比较里，困惑度较低的一侧随领域改变。下图把领域移到相应模型一边，只表示主要方向，不代表重新测量的差距。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-domain-1" title="1 / 4　先挑广泛网页"><img src="assets/papers/fw-domain-1.svg" width="480" height="400" alt="先挑广泛网页。C4、mC4 等较广泛的网页，FineWeb 通常有较低的困惑度。这里不是在统计哪一边答对的题更多。" /></figure>
<p><strong>先挑广泛网页</strong>C4、mC4 等较广泛的网页，FineWeb 通常有较低的困惑度。这里不是在统计哪一边答对的题更多。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-domain-2" title="2 / 4　换成百科与学术材料"><img src="assets/papers/fw-domain-2.svg" width="480" height="400" alt="换成百科与学术材料。WikiText-103 和学术材料一侧，倾向换成 FineWeb-Edu。一个汇总值很难告诉你到底是哪一类读者得到了帮助。" /></figure>
<p><strong>换成百科与学术材料</strong>WikiText-103 和学术材料一侧，倾向换成 FineWeb-Edu。一个汇总值很难告诉你到底是哪一类读者得到了帮助。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-domain-3" title="3 / 4　再放入编程和论坛"><img src="assets/papers/fw-domain-3.svg" width="480" height="400" alt="再放入编程和论坛。100 PLs 也倾向教育子集；一些论坛或社交文本更偏向基础库。这项分析有意没有去污染，不能把“更顺”直接写成“对没见过的题泛化更好”。" /></figure>
<p><strong>再放入编程和论坛</strong>100 PLs 也倾向教育子集；一些论坛或社交文本更偏向基础库。这项分析有意没有去污染，不能把“更顺”直接写成“对没见过的题泛化更好”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-domain-4" title="4 / 4　换问题，换证据"><img src="assets/papers/fw-domain-4.svg" width="480" height="400" alt="换问题，换证据。词语共现是另一条线索。§5 中教育子集的部分关联更靠近历史和健康题材。这个结论只覆盖所查英语词表和群体，不是对全部偏差的检测。" /></figure>
<p><strong>换问题，换证据</strong>词语共现是另一条线索。§5 中教育子集的部分关联更靠近历史和健康题材。这个结论只覆盖所查英语词表和群体，不是对全部偏差的检测。</p>
</div>
</div>
</form>

### 附录B 许可与托管

FineWeb 系列数据集采用 Open Data Commons Attribution License，即 ODC-By v1.0 发布。使用数据集还受到 Common Crawl 使用条款约束；完整许可及条款链接见页底。

FineWeb 系列托管在 Hugging Face Hub，在可预见的未来将持续可用。我们计划随着新 Common Crawl 快照发布，定期更新数据集。

> **编者许可区分。** 上面是**数据集**许可的译文；本页所翻译的**论文**许可是 CC BY 4.0。二者不能互相替代，更不能自动覆盖网页作者、个人信息、商标以及其他第三方权利。上面的持续托管和更新是作者在固定版本中的计划，不是本站对未来服务可用性的保证。

### 附录E.1 去重参数

如§3.4所述，我们的 MinHash 去重使用5-gram和112个哈希函数。每个5-gram都由112个函数分别哈希；对每个哈希函数，取文档全部5-gram上的最小哈希值，得到一个文档签名。随后把112个 MinHash 值分成14个桶，每桶8个。如果两篇文档至少在其中一个桶上具有完全相同的8个 MinHash，就认为它们匹配。

在这些参数下，两篇文档的 n-gram 相似度 $s$ 分别为0.7、0.75、0.8和0.85时，被识别为重复的概率分别约为56%、77%、92%和98.8%。因此，这种分桶方案有较高概率匹配相似度至少75%的文档，而相似度达到85%及以上的文档几乎肯定会被匹配。计算这些数值时，依次考虑以下概率：一个哈希函数的值相同，概率为 $s$；一个桶的8个值不全部相同，概率为 $1-s^8$；14个桶都没有8个值全匹配，概率为 $(1-s^8)^{14}$；最后，至少一个桶的8个值全部匹配，概率为：

$$
P(\text{至少一桶匹配})=1-(1-s^8)^{14}.
$$

图13比较了我们的112个哈希值设置，与 RefinedWeb 的9000个哈希值设置；后者分为450个桶，每桶20个值。

虽然 RefinedWeb 的大量哈希函数使截断更陡峭、更明确，即阈值附近的文档对更可能得到正确识别，但它也需要明显更多的计算资源，因为每个哈希值都必须计算、存储，再与其他文档的哈希值比较。我们认为，计算与存储节省足以补偿阈值附近文档上增加的不确定性。

**原图13图注译文：FineWeb 与 RefinedWeb 的文档匹配概率比较。** 图内两条曲线分别为：

$$
\begin{aligned}
P_{\mathrm{FineWeb}}(s)&=1-(1-s^8)^{14},\\
P_{\mathrm{RefinedWeb}}(s)&=1-(1-s^{20})^{450}.
\end{aligned}
$$

> **编者解释。** 这里使用理想 MinHash 的 Jaccard 碰撞性质及独立性近似。$s=0.75$并不意味着100%召回，而约为77%；$s=0.70$也不是绝不入簇。这个概率既不是精确 Jaccard 验证结果，也不是整个传递聚类的任意两点相似度保证。

<form class="rag-reel" id="fw-chance" tabindex="-1" aria-labelledby="fw-chance-title">
<div class="rag-toolbar">
<strong id="fw-chance-title">编者图解 · 同样标着 75%，为什么还能漏掉近四分之一？</strong>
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
<figure class="diagram" id="fw-chance-full" title="同样标着 75%，为什么还能漏掉近四分之一？"><img src="assets/papers/fw-chance.svg" width="480" height="400" alt="先定一格，再定一桶，最后定十四桶。按附录 E.1 的理想独立模型计算。左边的 75% 是两文档的相似度，右边约 77.16% 才是被判匹配的概率。两条曲线用原式重算，不是实测召回。" /></figure>
<p><strong>先定一格，再定一桶，最后定十四桶</strong>按附录 E.1 的理想独立模型计算。左边的 75% 是两文档的相似度，右边约 77.16% 才是被判匹配的概率。两条曲线用原式重算，不是实测召回。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fw-chance-1" title="1 / 4　先把签名切成十四桶"><img src="assets/papers/fw-chance-1.svg" width="480" height="400" alt="先把签名切成十四桶。每个 5-gram 都经 112 个函数，各函数在同一文档内取最小值。签名排成 14 行、每行 8 格。格子表示位置，不是八个词。" /></figure>
<p><strong>先把签名切成十四桶</strong>每个 5-gram 都经 112 个函数，各函数在同一文档内取最小值。签名排成 14 行、每行 8 格。格子表示位置，不是八个词。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fw-chance-2" title="2 / 4　给一桶里的八格都加要求"><img src="assets/papers/fw-chance-2.svg" width="480" height="400" alt="给一桶里的八格都加要求。当 s 为 0.75，八个对应位置都相同的概率约 10.01%。不是每桶都能给出 75% 的命中机会。" /></figure>
<p><strong>给一桶里的八格都加要求</strong>当 s 为 0.75，八个对应位置都相同的概率约 10.01%。不是每桶都能给出 75% 的命中机会。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fw-chance-3" title="3 / 4　十四次都失手才算漏掉"><img src="assets/papers/fw-chance-3.svg" width="480" height="400" alt="十四次都失手才算漏掉。没有任何一桶全中的概率约 22.84%。反过来，至少有一桶全中约 77.16%。只要一次命中，论文这一步就建立碰撞关系。" /></figure>
<p><strong>十四次都失手才算漏掉</strong>没有任何一桶全中的概率约 22.84%。反过来，至少有一桶全中约 77.16%。只要一次命中，论文这一步就建立碰撞关系。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fw-chance-4" title="4 / 4　改用四百五十桶，每桶二十格"><img src="assets/papers/fw-chance-4.svg" width="480" height="400" alt="改用四百五十桶，每桶二十格。在 0.75 处两条曲线很近；到 0.8，112 位方案约 92.35%，9000 位方案约 99.46%。更陡的过渡要为计算、存储和比较付费。" /></figure>
<p><strong>改用四百五十桶，每桶二十格</strong>在 0.75 处两条曲线很近；到 0.8，112 位方案约 92.35%，9000 位方案约 99.46%。更陡的过渡要为计算、存储和比较付费。</p>
</div>
</div>
</form>

> **编者对照**　FineWeb v2 在图 13 写 RefinedWeb 为 450 桶、每桶 20 个；[课堂 46:38–48:10 的示例](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=turn)是 20 段、每段 450 个。两处按各自原文保留。[看段内全对、段间任一的推导](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-lsh)

## 第二篇：DataComp-LM

**编者导读**　从这里开始，“我们”换成 DataComp-LM 的作者。把表里的三个数字分开：允许从多大一堆里挑、真正要读多少、读完拿哪套题评。只要一个数字换了，就不一定还是同一次对照。

### §3 面向语言模型的 DataComp（DCLM）基准

本节介绍 DCLM 的主要组成部分。我们首先介绍支撑基准的原始文本语料 DCLM-POOL（§3.1），接着介绍图2展示的工作流程：选择竞赛规模（§3.2），通过过滤 DCLM-POOL 并可能加入其他来源来构建数据集（§3.3），使用固定超参数训练模型（§3.4），最后评测模型，为数据集评分（§3.5）。

**原图2图注译文：DCLM 工作流程。** （A）参赛者先选择一个规模，更大的规模意味着更多训练 token 或更多模型参数。（B）接着过滤一个数据池，即过滤赛道，或混合自己的数据，即混合赛道，构成数据集。（C）使用整理后的数据集，按标准化训练代码和特定规模的超参数训练语言模型。（D）随后在53个下游任务上评测，以判断数据集质量。

### §3.1 DCLM-POOL

DCLM-POOL 是一个未过滤的网页文本语料，包含2023年之前的全部 Common Crawl[45]数据。根据§4.2的结果，我们使用 resiliparse[20,21]从 HTML 重新提取文本，而不使用 Common Crawl 预先提取的文本。DCLM-POOL 包含200B篇文档，gzip压缩后为370TB，按 GPT-NeoX[24]计数共有240T token。其他细节见原附录E。

**去污染。** 测试集样本经常污染语言模型训练集[52,55,190]，不过，这类样本对下游性能的影响在很大程度上仍不明确[94,122,157]。为了让研究者更好地研究污染，我们发布去污染工具，而不直接对 DCLM-POOL 去污染。首先，我们为两个热门任务 MMLU 和 HellaSwag[78,195]实现了自己的去污染流程，§4.6使用了该流程。其次，我们提供基于 Lee 等人[94]的工具，用来检查数据集与全部测试集之间的重叠。我们要求所有提交披露去污染报告，并避免使用高度污染的数据。对于得分最高的提交，我们计划专门评估其污染情况。

### §3.2 竞赛规模：支持不同计算约束的参与者

为了让具有不同计算约束的研究者都能参与 DCLM，并便于研究缩放趋势，我们设置了计算量跨度达三个数量级的不同竞赛规模，见表1。每个规模，即400M-1x、1B-1x、3B-1x、7B-1x、7B-2x，都指定模型参数量，例如7B，以及一个 Chinchilla 倍数，例如1x。每档训练 token 数等于：

$$
D=20\times N\times m,
$$

其中 $N$ 为参数量，$m$ 为 Chinchilla 倍数。因此1x对应 Hoffmann 等人[79]认为接近最优的计算分配。

**原表1及表注译文：DCLM竞赛规模。** DCLM包含五档竞赛规模，支持不同计算条件下的研究。每档指定模型大小 $N$、训练时见到的 token 数 $D$、可用于过滤的原始数据池大小。训练计算量按 $6ND$ 估算，H100小时数是使用 OpenLM[76]训练框架的估计。

| 规模 | 参数量 | 训练 token | 原始池 token |
| --- | ---: | ---: | ---: |
| 400M-1x | 412M | 8.2B | 469B |
| 1B-1x | 1.4B | 28.8B | 1.64T |
| 3B-1x | 2.8B | 55.9B | 3.18T |
| 7B-1x | 6.9B | 138B | 7.85T |
| 7B-2x | 6.9B | 276B | 15.7T |

| 同一规模 | 估计训练 FLOPs | 估计 H100 小时 |
| --- | ---: | ---: |
| 400M-1x | $2.0\times10^{19}$ | 26 |
| 1B-1x | $2.4\times10^{20}$ | 240 |
| 3B-1x | $9.4\times10^{20}$ | 740 |
| 7B-1x | $5.7\times10^{21}$ | 3,700 |
| 7B-2x | $1.1\times10^{22}$ | 7,300 |

<form class="rag-reel" id="dc-budget" tabindex="-1" aria-labelledby="dc-budget-title">
<div class="rag-toolbar">
<strong id="dc-budget-title">编者图解 · 同样叫 7B，为什么可以读两种量？</strong>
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
<figure class="diagram" id="dc-budget-full" title="同样叫 7B，为什么可以读两种量？"><img src="assets/papers/dc-budget.svg" width="480" height="400" alt="参数、原料、训练各用一把尺。表 1 的两个 7B 档都约有 6.9B 参数。从 1x 到 2x，训练预算和可过滤的原料池同时扩大。每组横条只在本组内比较。" /></figure>
<p><strong>参数、原料、训练各用一把尺</strong>表 1 的两个 7B 档都约有 6.9B 参数。从 1x 到 2x，训练预算和可过滤的原料池同时扩大。每组横条只在本组内比较。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-budget-1" title="1 / 4　固定住模型大小"><img src="assets/papers/dc-budget-1.svg" width="480" height="400" alt="固定住模型大小。两档显示的参数都是 6.9B。名字里的 7B 是规模标签，不是一条必须精确代入的等式。" /></figure>
<p><strong>固定住模型大小</strong>两档显示的参数都是 6.9B。名字里的 7B 是规模标签，不是一条必须精确代入的等式。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-budget-2" title="2 / 4　先填训练预算"><img src="assets/papers/dc-budget-2.svg" width="480" height="400" alt="先填训练预算。按表中 6.9B 的显示值，乘 20 得 138B。倍数改成 2，再乘二，得到 276B。后一个量不是从前一个模型继续训练的声明。" /></figure>
<p><strong>先填训练预算</strong>按表中 6.9B 的显示值，乘 20 得 138B。倍数改成 2，再乘二，得到 276B。后一个量不是从前一个模型继续训练的声明。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-budget-3" title="3 / 4　再填允许挑选的原料"><img src="assets/papers/dc-budget-3.svg" width="480" height="400" alt="再填允许挑选的原料。7B-1x 对应 7.85T，7B-2x 对应 15.7T。这两份池都远大于真正要消费的 token，不能把整池当训练量。" /></figure>
<p><strong>再填允许挑选的原料</strong>7B-1x 对应 7.85T，7B-2x 对应 15.7T。这两份池都远大于真正要消费的 token，不能把整池当训练量。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-budget-4" title="4 / 4　代入训练计算量估式"><img src="assets/papers/dc-budget-4.svg" width="480" height="400" alt="代入训练计算量估式。用六倍参数量乘训练量，约为 5.71 和 11.43 个十的二十一次方 FLOPs。表 1 的 3,700 与 7,300 个 H100 小时也是估计，不是本次测量。" /></figure>
<p><strong>代入训练计算量估式</strong>用六倍参数量乘训练量，约为 5.71 和 11.43 个十的二十一次方 FLOPs。表 1 的 3,700 与 7,300 个 H100 小时也是估计，不是本次测量。</p>
</div>
</div>
</form>

多规模设计的一个潜在问题是，随着计算规模提高，数据整理方法的排名可能改变。为了理解这一问题，图3将10种方法在7B-1x上的性能，绘制为它们在较小规模上的性能的函数。我们发现，400M-1x、1B-1x、3B-1x的结果与更大的7B-1x结果高度相关，Pearson相关系数分别为0.838、0.956、0.982。这表明，小规模上较好的整理策略可以迁移到更大规模。更多竞赛规模消融，包括表明数据集改善在很大程度上与训练超参数正交的实验，见原附录H。

**原图3图注译文：数据集在 DCLM 的不同竞赛规模上具有一致排名。** 这使得在小规模上迭代数据整理成为可能。

> **编者校读。** 原表1为便于手机阅读拆为两张表，没有删列。规模名称不是精确参数量，例如“1B”实际报告1.4B。表中数字经过舍入，因此不应拿展示的1.4B强行计算出28B、再把28.8B改掉。作者正文称“排名相关”，但明确报告的是 **Pearson $r$**，不是 Spearman 排名相关系数。相关性来自这10种方法和这些规模，不是任意配方扩展到任意规模的保证。H100小时数来自论文，不是本课程实测或可用额度。

<form class="rag-reel" id="dc-scale" tabindex="-1" aria-labelledby="dc-scale-title">
<div class="rag-toolbar">
<strong id="dc-scale-title">编者图解 · 小规模的结果能保送到大规模吗？</strong>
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
<figure class="diagram" id="dc-scale-full" title="小规模的结果能保送到大规模吗？"><img src="assets/papers/dc-scale.svg" width="480" height="400" alt="先认清参照列，再读相关系数。横向比较的是十种方法在不同规模上的成绩。三个小档分别对同一个 7B-1x 参照，条长表示原文 Pearson 相关系数，不是准确率或迁移成功率。" /></figure>
<p><strong>先认清参照列，再读相关系数</strong>横向比较的是十种方法在不同规模上的成绩。三个小档分别对同一个 7B-1x 参照，条长表示原文 Pearson 相关系数，不是准确率或迁移成功率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-scale-1" title="1 / 4　把比较对象配成对"><img src="assets/papers/dc-scale-1.svg" width="480" height="400" alt="把比较对象配成对。固定十种方法。每种在小档的 CORE 分，与同一种在 7B-1x 的分配对。图里每个圆表示一个方法，不伪造散点坐标。" /></figure>
<p><strong>把比较对象配成对</strong>固定十种方法。每种在小档的 CORE 分，与同一种在 7B-1x 的分配对。图里每个圆表示一个方法，不伪造散点坐标。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-scale-2" title="2 / 4　从 400M-1x 看过去"><img src="assets/papers/dc-scale-2.svg" width="480" height="400" alt="从 400M-1x 看过去。第一组相关系数是 0.838，显示有较一致的趋势，不代表十种方法中恰有 83.8% 保持原名次。" /></figure>
<p><strong>从 400M-1x 看过去</strong>第一组相关系数是 0.838，显示有较一致的趋势，不代表十种方法中恰有 83.8% 保持原名次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-scale-3" title="3 / 4　代理放大一档"><img src="assets/papers/dc-scale-3.svg" width="480" height="400" alt="代理放大一档。把左边换为 1B-1x，参照仍是 7B-1x。相关系数升至 0.956，做一次代理训练的预算也更大。" /></figure>
<p><strong>代理放大一档</strong>把左边换为 1B-1x，参照仍是 7B-1x。相关系数升至 0.956，做一次代理训练的预算也更大。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-scale-4" title="4 / 4　再看 3B-1x"><img src="assets/papers/dc-scale-4.svg" width="480" height="400" alt="再看 3B-1x。这一组为 0.982。三条都很高，仍然可能有临近的方法交换次序。若专挑预测最好的一个，还应在目标规模复查。" /></figure>
<p><strong>再看 3B-1x</strong>这一组为 0.982。三条都很高，仍然可能有临近的方法交换次序。若专挑预测最好的一个，还应在目标规模复查。</p>
</div>
</div>
</form>

> **编者对读**　试把[笔记中的搜索范围往外推](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-reg)。已试方法之间的相关性，不是在回答“从未试过的边缘配方能否迁移”。

### §3.3 基准赛道：过滤与混合

选择规模后，参与者从两个赛道中选一个。（i）在**过滤赛道**中，参与者提出算法，从候选池中选择训练数据。我们提供五个起始数据池，对应表1的五档规模，都是 DCLM-POOL 的随机文档子集。我们根据规模限制初始池大小，以鼓励可扩展的过滤策略，也反映实际下载与存储约束。（ii）在**混合赛道**中，一项提交可以把 DCLM-POOL 中的文档与任意外部来源，即 Common Crawl 以外的来源，组合起来。例如，可以直接从 StackExchange 和 Wikipedia 数据转储中整理文档，如 RPJ[168]的做法，也可以使用自行爬取的数据。原附录C给出更详细的赛道规则，原附录D介绍用于执行过滤和混合操作的可扩展开源工具。

### §3.4 训练

为了隔离数据集干预的影响，我们在每个规模固定一套训练配方。根据此前对模型架构与训练的消融研究[4,31,39,62,79,93,134,169,170,183]，我们采用 decoder-only Transformer，例如 GPT-2、Llama[134,169,173]，以 OpenLM[76]实现。我们还提供统一的数据处理工具。其他训练细节见原附录F。

### §3.5 评测

完整评测套件基于 LLM-Foundry[115]，包含53个适合基础模型评测，即不经过微调的下游任务：从问答到开放式生成格式，涉及数学、教科书知识、常识推理等不同领域。为了评估数据整理算法，我们重点关注三个主要性能指标。

第一，**MMLU 5-shot准确率**[78]，它被广泛用于比较 GPT-4[122]、Llama 3 70B[4]等先进模型。第二，提出 **CORE 中心化准确率**：在22个任务的子集上计算，包括 HellaSwag[195]和 ARC-E[43]等；这些任务即使在小规模上，也能提供低方差信号。每项任务的准确率被线性缩放，使0对应随机猜测，1对应完全正确。最后，报告 **EXTENDED 中心化准确率**，即全部53个任务的中心化性能的平均值。指标细节见原附录G。

> **编者解释与原创算例。** CORE不是“53项中的额外22项”，而是53项中的22项子集；EXTENDED包含全部53项。若某任务随机准确率为 $b$，观察准确率为 $a$，上述线性映射可写为 $(a-b)/(1-b)$。四选一任务若 $b=0.25$、$a=0.55$，中心化值为0.40，而不是0.55或0.30。先在各任务上归一化再取平均，不等于混合所有题目直接算准确率。负值也可能出现，表示低于随机基线。

<form class="rag-reel" id="dc-metric" tabindex="-1" aria-labelledby="dc-metric-title">
<div class="rag-toolbar">
<strong id="dc-metric-title">编者图解 · 同样答对 55%，在两道题里算一样好吗？</strong>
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
<figure class="diagram" id="dc-metric-full" title="同样答对 55%，在两道题里算一样好吗？"><img src="assets/papers/dc-metric.svg" width="480" height="400" alt="换到同一把尺，再取平均。§3.5 把随机水平映到 0，全对映到 1。沿彩色斜线看，原尺上同一个 55%，在两把新尺上分别落到 0.40 和 0.10。紫条是两个自拟任务的等权均值，不是论文成绩。" /></figure>
<p><strong>换到同一把尺，再取平均</strong>§3.5 把随机水平映到 0，全对映到 1。沿彩色斜线看，原尺上同一个 55%，在两把新尺上分别落到 0.40 和 0.10。紫条是两个自拟任务的等权均值，不是论文成绩。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-metric-1" title="1 / 4　四选一，先标出 25%"><img src="assets/papers/dc-metric-1.svg" width="480" height="400" alt="四选一，先标出 25%。假设随机猜每项机会均等。观察点 55% 高过随机线三十个百分点，随机到全对之间有七十五个百分点可走。" /></figure>
<p><strong>四选一，先标出 25%</strong>假设随机猜每项机会均等。观察点 55% 高过随机线三十个百分点，随机到全对之间有七十五个百分点可走。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-metric-2" title="2 / 4　把 25% 到 100% 展开成一整条"><img src="assets/papers/dc-metric-2.svg" width="480" height="400" alt="把 25% 到 100% 展开成一整条。两条虚线把随机线和满分线分别接到新尺的 0 和 1。蓝线把 55% 接到 0.40：超过随机的 30 个百分点，占剩余 75 个百分点的四成。" /></figure>
<p><strong>把 25% 到 100% 展开成一整条</strong>两条虚线把随机线和满分线分别接到新尺的 0 和 1。蓝线把 55% 接到 0.40：超过随机的 30 个百分点，占剩余 75 个百分点的四成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-metric-3" title="3 / 4　把 50% 到 100% 也展开成一整条"><img src="assets/papers/dc-metric-3.svg" width="480" height="400" alt="把 50% 到 100% 也展开成一整条。二选一的随机线在 50%。沿绿线看，同样的 55% 只超出 5 个百分点。用 5 除以 50，绿条只占新尺的一成，落在 0.10。" /></figure>
<p><strong>把 50% 到 100% 也展开成一整条</strong>二选一的随机线在 50%。沿绿线看，同样的 55% 只超出 5 个百分点。用 5 除以 50，绿条只占新尺的一成，落在 0.10。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-metric-4" title="4 / 4　在两个得分之间取中点"><img src="assets/papers/dc-metric-4.svg" width="480" height="400" alt="在两个得分之间取中点。紫条的终点在 0.10 与 0.40 正中间，等权均值为 0.25。论文 CORE 取 22 个任务，EXTENDED 取全部 53 个；这里只演示两个任务的算法。" /></figure>
<p><strong>在两个得分之间取中点</strong>紫条的终点在 0.10 与 0.40 正中间，等权均值为 0.25。论文 CORE 取 22 个任务，EXTENDED 取全部 53 个；这里只演示两个任务的算法。</p>
</div>
</div>
</form>

### §4 使用 DCLM 构建高质量训练数据集

我们现在说明 DCLM 工作流程如何产生高质量数据集，并量化数据整理方法的影响。本节描述把 Common Crawl 转换为 DCLM-BASELINE 的过程，见图4，并为各步骤提供消融实验。我们首先评估开源数据集作为起点（§4.1），然后比较数据构建中几个关键阶段的不同方案：文本提取（§4.2）、去重（§4.3）、基于模型的过滤（§4.4）。接着研究混入高质量来源（§4.5），并提供污染分析（§4.6）。在原§5，我们把这套方法扩大，用2T token训练一个7B模型。

**原图4图注译文：从 DCLM-POOL 构建 DCLM-BASELINE。** 在这条流水线之前，我们已使用 resiliparse 从 Common Crawl 提取 DCLM-POOL。百分比均以**原始文档总数**为分母。

原图中的流量标注转录如下，所有数值都是原始文档占比，并非 token 占比或当前步骤条件删除率：

| 步骤/去向 | 原图标注 |
| --- | ---: |
| URL过滤删除 | 0.8% |
| 英语过滤删除 | 50.8% |
| 其他规则删除，如词长、省略号数、停用词 | 9.0% |
| 页面长度过滤删除 | 7.9% |
| 重复内容过滤删除 | 9.6% |
| 词删除比例过滤删除 | 2.0% |
| 启发式清理后保留 | 19.9% |
| Bloom filter去重删除 | 6.2% |
| 去重后保留 | 13.7% |
| fastText过滤删除 | 12.3% |
| 最终 DCLM-BASELINE 保留 | 1.4% |

> **编者版本提示。** §4导语的“2T”是固定v4该处原文的说法。v4的后续扩展训练章节另有多阶段训练、cooldown及长上下文训练的计数；本页未翻译那些选读章节，不能把这里的导语当作对最终大模型全部训练 token 的完整核算。

<form class="rag-reel" id="dc-flow" tabindex="-1" aria-labelledby="dc-flow-title">
<div class="rag-toolbar">
<strong id="dc-flow-title">编者图解 · 保留前 10%，为何一千篇只剩十四篇？</strong>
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
<figure class="diagram" id="dc-flow-full" title="保留前 10%，为何一千篇只剩十四篇？"><img src="assets/papers/dc-flow.svg" width="480" height="400" alt="每一步都回到同一批原始文档。按图 4 的显示百分比折算成一千篇，示意不同去向。条长全用原始一千篇作分母；个位数为图示比例的缩算，不是重跑流水线的精确计数。" /></figure>
<p><strong>每一步都回到同一批原始文档</strong>按图 4 的显示百分比折算成一千篇，示意不同去向。条长全用原始一千篇作分母；个位数为图示比例的缩算，不是重跑流水线的精确计数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-flow-1" title="1 / 4　先看 URL 和英语"><img src="assets/papers/dc-flow-1.svg" width="480" height="400" alt="先看 URL 和英语。URL 删除约 8 篇，英语条件再删约 508 篇。原图这两条流都用最初的一千篇作分母，所以剩 484，不是把 50.8% 乘剩下的 992。" /></figure>
<p><strong>先看 URL 和英语</strong>URL 删除约 8 篇，英语条件再删约 508 篇。原图这两条流都用最初的一千篇作分母，所以剩 484，不是把 50.8% 乘剩下的 992。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-flow-2" title="2 / 4　四项清理再取走二百八十五篇"><img src="assets/papers/dc-flow-2.svg" width="480" height="400" alt="四项清理再取走二百八十五篇。其他规则 90、长度 79、重复内容 96、词删除比例 20，相加是 285。484 减 285，剩 199 篇。" /></figure>
<p><strong>四项清理再取走二百八十五篇</strong>其他规则 90、长度 79、重复内容 96、词删除比例 20，相加是 285。484 减 285，剩 199 篇。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-flow-3" title="3 / 4　再做跨文档去重"><img src="assets/papers/dc-flow-3.svg" width="480" height="400" alt="再做跨文档去重。Bloom 去重另去 62，剩 137。前一步的重复内容规则已经去掉 96，不代表跨文档的这一步也做完了。" /></figure>
<p><strong>再做跨文档去重</strong>Bloom 去重另去 62，剩 137。前一步的重复内容规则已经去掉 96，不代表跨文档的这一步也做完了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-flow-4" title="4 / 4　最后才轮到 fastText"><img src="assets/papers/dc-flow-4.svg" width="480" height="400" alt="最后才轮到 fastText。去掉 123 后剩约 14 篇，在当前的 137 篇中约占一成，在最初的一千篇中才占 1.4%。这是文档比例，不是 token 比例。" /></figure>
<p><strong>最后才轮到 fastText</strong>去掉 123 后剩约 14 篇，在当前的 137 篇中约占一成，在最初的一千篇中才占 1.4%。这是文档比例，不是 token 比例。</p>
</div>
</div>
</form>

> **编者提问**　如果最后 14 篇恰好都是长文，训练 token 份额会等于 1.4% 吗？[比较按文档和按序列抽样](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-batch)。

### §4.1 评估已有训练数据集

我们先在表2中评估几个知名开源数据集：C4[52,137]、RefinedWeb[128]、RedPajama[168]和 Dolma-V1[157]。虽然四者都使用各种启发式过滤器与数据清理步骤，但在7B-1x规模上，RefinedWeb 在 CORE 和 EXTENDED 上表现最好。它使用的流水线是：从 Common Crawl 提取文本，应用启发式选择规则，例如去除垃圾内容，再对重复内容去重。

有趣的是，RefinedWeb 完全通过过滤 Common Crawl 构成；RedPajama 和 Dolma-V1 则额外混入 Wikipedia 等经过整理的“高质量”来源。这个比较说明了过滤的相对优势，我们将在后续实验中继续研究。

**原文结论框译文。** 对 DCLM-BASELINE 和其他实验，我们采用 RefinedWeb 的启发式过滤器。

**原表2及表注译文：与已有数据集比较，7B-1x规模。** 虽然不像 Dolma-V1和 RedPajama 那样混入高质量来源，RefinedWeb 仍表现最好。

| 数据集 | CORE | EXTENDED |
| --- | ---: | ---: |
| C4 | 34.2 | 18.0 |
| Dolma-V1 | 35.0 | 18.4 |
| RedPajama | 35.3 | 18.2 |
| RefinedWeb | **36.9** | **19.8** |

<form class="rag-reel" id="dc-reference" tabindex="-1" aria-labelledby="dc-reference-title">
<div class="rag-toolbar">
<strong id="dc-reference-title">编者图解 · 先后换两套指标，榜首还相同吗？</strong>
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
<figure class="diagram" id="dc-reference-full" title="先后换两套指标，榜首还相同吗？"><img src="assets/papers/dc-reference.svg" width="480" height="400" alt="表 2 只在 7B-1x 内比较。跟着四个数据集的点从 CORE 走到 EXTENDED。各列按本列实际分数排序。对照能帮助选择起点，不能把差异都归到有没有混入百科。" /></figure>
<p><strong>表 2 只在 7B-1x 内比较</strong>跟着四个数据集的点从 CORE 走到 EXTENDED。各列按本列实际分数排序。对照能帮助选择起点，不能把差异都归到有没有混入百科。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-reference-1" title="1 / 4　先放 C4 和 Dolma-V1"><img src="assets/papers/dc-reference-1.svg" width="480" height="400" alt="先放 C4 和 Dolma-V1。CORE 分别是 34.2、35.0。当前只有这两项，Dolma-V1 靠前。" /></figure>
<p><strong>先放 C4 和 Dolma-V1</strong>CORE 分别是 34.2、35.0。当前只有这两项，Dolma-V1 靠前。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-reference-2" title="2 / 4　再放 RedPajama"><img src="assets/papers/dc-reference-2.svg" width="480" height="400" alt="再放 RedPajama。35.3 略高于 Dolma-V1 的 35.0。这里只交换数据集，不是固定其余条件、只加同一份外部资料的消融。" /></figure>
<p><strong>再放 RedPajama</strong>35.3 略高于 Dolma-V1 的 35.0。这里只交换数据集，不是固定其余条件、只加同一份外部资料的消融。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-reference-3" title="3 / 4　RefinedWeb 也上场"><img src="assets/papers/dc-reference-3.svg" width="480" height="400" alt="RefinedWeb 也上场。36.9 超过前面三项。它只来自过滤的 Common Crawl。作者接下来沿用它的启发式过滤器。" /></figure>
<p><strong>RefinedWeb 也上场</strong>36.9 超过前面三项。它只来自过滤的 Common Crawl。作者接下来沿用它的启发式过滤器。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-reference-4" title="4 / 4　换一列，第二名换了"><img src="assets/papers/dc-reference-4.svg" width="480" height="400" alt="换一列，第二名换了。EXTENDED 上 RefinedWeb 仍以 19.8 领先。Dolma-V1 的 18.4 超过 RedPajama 的 18.2。要隔离混合本身，转到表 6 的成对比较。" /></figure>
<p><strong>换一列，第二名换了</strong>EXTENDED 上 RefinedWeb 仍以 19.8 领先。Dolma-V1 的 18.4 超过 RedPajama 的 18.2。要隔离混合本身，转到表 6 的成对比较。</p>
</div>
</div>
</form>

### §4.2 文本提取

文本提取是关键的早期处理步骤，用来从原始 HTML 中取出内容。为了理解它的影响，我们比较三种方法：resiliparse、RefinedWeb 使用的 trafilatura，以及 Common Crawl 提供的、含预提取文本的 WET 文件。然后对每种提取结果应用 RefinedWeb 的启发式质量过滤器。表3中，resiliparse 与 trafilatura 相对 WET 提取都使 CORE 至少提高2.5分。这一点很重要，因为 C4、RedPajama、Dolma-V1等大多数开源数据集使用 WET 文件，这可能部分解释了它们在表2中的较差表现。

虽然 resiliparse 和 trafilatura 的下游性能相近，但 resiliparse 运行速度快8倍，因此更适合大规模处理。更多分析见原附录K。

**原文结论框译文。** DCLM-POOL 及其余实验使用 resiliparse 提取文本。

**原表3及表注译文：文本提取器比较，1B-1x规模。** 使用三种方法从 HTML 提取文本，随后用 RefinedWeb 启发式过滤器处理输出，再评估所得数据训练的模型。resiliparse、trafilatura 等更严格的提取器优于 Common Crawl 提供的 WET 文件。

| 提取方式 | CORE | EXTENDED |
| --- | ---: | ---: |
| resiliparse | 24.1 | **13.4** |
| trafilatura | **24.5** | 12.5 |
| WET文件 | 20.7 | 12.2 |

> **编者校读。** 正文“至少2.5分”是原文的保守描述；表3实际差值分别为3.4与3.8。提取器运行速度来自论文条件，不是“训练语言模型快8倍”。

<form class="rag-reel" id="dc-extract" tabindex="-1" aria-labelledby="dc-extract-title">
<div class="rag-toolbar">
<strong id="dc-extract-title">编者图解 · 得分最高的提取器，为何不是最后的选择？</strong>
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
<figure class="diagram" id="dc-extract-full" title="得分最高的提取器，为何不是最后的选择？"><img src="assets/papers/dc-extract.svg" width="480" height="400" alt="表 3 同在 1B-1x，先分清两列。三种文本都经过相同的 RefinedWeb 启发式处理。上半看 CORE，下半看 EXTENDED。分数是下游训练结果，不是抽取器本身的字词准确率。" /></figure>
<p><strong>表 3 同在 1B-1x，先分清两列</strong>三种文本都经过相同的 RefinedWeb 启发式处理。上半看 CORE，下半看 EXTENDED。分数是下游训练结果，不是抽取器本身的字词准确率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-extract-1" title="1 / 4　把 WET 放在两列起点"><img src="assets/papers/dc-extract-1.svg" width="480" height="400" alt="把 WET 放在两列起点。预提取的 WET 作参照，CORE 20.7、EXTENDED 12.2。两种改法都分别跟这条基线比。" /></figure>
<p><strong>把 WET 放在两列起点</strong>预提取的 WET 作参照，CORE 20.7、EXTENDED 12.2。两种改法都分别跟这条基线比。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-extract-2" title="2 / 4　先换成 trafilatura"><img src="assets/papers/dc-extract-2.svg" width="480" height="400" alt="先换成 trafilatura。CORE 到 24.5，高 3.8；EXTENDED 到 12.5，高 0.3。两种改善大小不同。" /></figure>
<p><strong>先换成 trafilatura</strong>CORE 到 24.5，高 3.8；EXTENDED 到 12.5，高 0.3。两种改善大小不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-extract-3" title="3 / 4　再试 resiliparse"><img src="assets/papers/dc-extract-3.svg" width="480" height="400" alt="再试 resiliparse。CORE 为 24.1，比 WET 高 3.4；EXTENDED 为 13.4，比 WET 高 1.2。CORE 的第一名不再是 EXTENDED 的第一名。" /></figure>
<p><strong>再试 resiliparse</strong>CORE 为 24.1，比 WET 高 3.4；EXTENDED 为 13.4，比 WET 高 1.2。CORE 的第一名不再是 EXTENDED 的第一名。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-extract-4" title="4 / 4　还有一笔提取成本"><img src="assets/papers/dc-extract-4.svg" width="480" height="400" alt="还有一笔提取成本。按论文的八倍速度，在相同输入量的理想折算下，前者用八份时间，resiliparse 用一份。这个比值不适用于整场训练。" /></figure>
<p><strong>还有一笔提取成本</strong>按论文的八倍速度，在相同输入量的理想折算下，前者用八份时间，resiliparse 用一份。这个比值不适用于整场训练。</p>
</div>
</div>
</form>

> **编者对读**　[课堂 03:10–04:20](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=wet)专门指的是 EXTENDED 一列。若想把这组数和 [FineWeb 图 1](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-english)放在一起，先指出语言筛选和后续处理的区别。

### §4.3 去重

网页爬取数据往往包含大量重复或近重复字符串。去重一方面通过降低记忆来改善性能[35,94]，另一方面增加数据多样性。我们研究了 MinHash[29]，将其作为后缀数组流水线[94,128]的一部分；也研究了近重复 Bloom filtering，它是对一种精确文档与段落去重方案[157]的修改。两种方法下游表现相近：7B-2x规模上的 CORE 相差不超过0.2个百分点。然而，我们修改后的 Bloom filter 更容易扩展到超过10TB的数据集。其他分析见原附录L。

**原文结论框译文。** DCLM-BASELINE 使用 Bloom filter，其他实验使用 MinHash。

<form class="rag-reel" id="dc-dedup" tabindex="-1" aria-labelledby="dc-dedup-title">
<div class="rag-toolbar">
<strong id="dc-dedup-title">编者图解 · 效果靠得很近，为什么不统一用一种去重？</strong>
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
<figure class="diagram" id="dc-dedup-full" title="效果靠得很近，为什么不统一用一种去重？"><img src="assets/papers/dc-dedup.svg" width="480" height="400" alt="固定 7B-2x 再看两条路线。§4.3 报告的是两法 CORE 的差不超过 0.2 个百分点，以及扩展到大库时的选择。图中不补两法的单独得分，也不猜谁高谁低。" /></figure>
<p><strong>固定 7B-2x 再看两条路线</strong>§4.3 报告的是两法 CORE 的差不超过 0.2 个百分点，以及扩展到大库时的选择。图中不补两法的单独得分，也不猜谁高谁低。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-dedup-1" title="1 / 4　先把相同问题分到两边"><img src="assets/papers/dc-dedup-1.svg" width="480" height="400" alt="先把相同问题分到两边。要减少重复与记忆、增加多样性。一侧是有 MinHash 的后缀数组流水线，另一侧改造了文档、段落级 Bloom 去重。" /></figure>
<p><strong>先把相同问题分到两边</strong>要减少重复与记忆、增加多样性。一侧是有 MinHash 的后缀数组流水线，另一侧改造了文档、段落级 Bloom 去重。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-dedup-2" title="2 / 4　先过成绩这一关"><img src="assets/papers/dc-dedup-2.svg" width="480" height="400" alt="先过成绩这一关。两条路线在同档评测里，CORE 相差至多 0.2 个百分点。这是差距上界，不能填成两者恰好差 0.2。" /></figure>
<p><strong>先过成绩这一关</strong>两条路线在同档评测里，CORE 相差至多 0.2 个百分点。这是差距上界，不能填成两者恰好差 0.2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-dedup-3" title="3 / 4　再过规模这一关"><img src="assets/papers/dc-dedup-3.svg" width="480" height="400" alt="再过规模这一关。当材料超过 10TB，作者认为改造的 Bloom 方案更易扩展。这里比较的是工程适用性，没有给出快几倍的数据。" /></figure>
<p><strong>再过规模这一关</strong>当材料超过 10TB，作者认为改造的 Bloom 方案更易扩展。这里比较的是工程适用性，没有给出快几倍的数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-dedup-4" title="4 / 4　把方法送回对应的实验"><img src="assets/papers/dc-dedup-4.svg" width="480" height="400" alt="把方法送回对应的实验。DCLM-BASELINE 用 Bloom，其他实验用 MinHash。若看到一次实验写了 MinHash，不应倒推最终发布的数据也一定采用它。" /></figure>
<p><strong>把方法送回对应的实验</strong>DCLM-BASELINE 用 Bloom，其他实验用 MinHash。若看到一次实验写了 MinHash，不应倒推最终发布的数据也一定采用它。</p>
</div>
</div>
</form>

### §4.4 基于模型的质量过滤

近期文献[28,59,157]表明，训练模型充当质量过滤器可以改善下游表现。本节研究不同的模型过滤方式。

**比较模型过滤方法。** 我们比较了多种策略：（1）PageRank得分过滤，根据文档被其他文档链接到的可能性保留文档；（2）语义去重 SemDedup，移除信息内容相似的文档[1]；（3）在预训练 BGE 文本 embedding[185]上拟合线性分类器；（4）AskLLM，通过提示语言模型判断文档是否有帮助[146]；（5）困惑度过滤，遵循 CCNet[178]，保留低困惑度序列；（6）top-k平均 logits，对文档所有词位置的前k个模型 logits 取平均，以衡量模型对“正确词处于k个合理候选之中”的信心；（7）fastText[87]二分类器，区分数据质量。

训练分类器时，我们使用约400,000篇文档，正负类别各占一半。我们尝试不同的正例数据，负例固定为从某个版本的 RefinedWeb 复现数据中随机抽样得到的文档。对于困惑度过滤和 top-k平均 logits，我们使用154M参数的因果 Transformer，在英语 Wikipedia、RedPajama-v1的书籍子集以及 peS2o 的混合数据上训练[156,168]，实现细节见原附录J。表4比较了这些方法，fastText 过滤优于其他方法。接下来，我们希望理解不同 fastText 训练配方如何影响其作为数据过滤网络的有效性[59]。

**原表4及表注译文：质量过滤比较，1B-1x规模。** 评估不同模型质量过滤器；训练 fastText 分类器进行过滤表现最好。

| 过滤器 | CORE | EXTENDED |
| --- | ---: | ---: |
| RefinedWeb复现基线 | 27.5 | 14.6 |
| PageRank前20% | 26.1 | 12.9 |
| SemDedup[1] | 27.1 | 13.8 |
| BGE特征上的分类器[185] | 27.2 | 14.0 |
| AskLLM[146] | 28.6 | 14.3 |
| 困惑度过滤 | 29.0 | 15.0 |
| top-k平均 logits | 29.2 | 14.7 |
| fastText[87]，OH-2.5 + ELI5 | **30.2** | **15.4** |

<form class="rag-reel" id="dc-filter" tabindex="-1" aria-labelledby="dc-filter-title">
<div class="rag-toolbar">
<strong id="dc-filter-title">编者图解 · 约四十万篇监督材料，怎样改变后面的选择？</strong>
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
<figure class="diagram" id="dc-filter-full" title="约四十万篇监督材料，怎样改变后面的选择？"><img src="assets/papers/dc-filter.svg" width="480" height="400" alt="分类器的训练量和语言模型的训练量不同。§4.4 先用带来源标签的文档训练分类器。表 4 再看把筛选结果拿去训练 1B-1x 模型的成绩。不要把 CORE 30.2 读成分类器准确率。" /></figure>
<p><strong>分类器的训练量和语言模型的训练量不同</strong>§4.4 先用带来源标签的文档训练分类器。表 4 再看把筛选结果拿去训练 1B-1x 模型的成绩。不要把 CORE 30.2 读成分类器准确率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-filter-1" title="1 / 4　先分出正例和负例"><img src="assets/papers/dc-filter-1.svg" width="480" height="400" alt="先分出正例和负例。约 40 万篇训练文档，正负各半，折成约 20 万对 20 万。负例从复现的 RefinedWeb 中抽取，并非人工确认的坏文章。" /></figure>
<p><strong>先分出正例和负例</strong>约 40 万篇训练文档，正负各半，折成约 20 万对 20 万。负例从复现的 RefinedWeb 中抽取，并非人工确认的坏文章。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-filter-2" title="2 / 4　用这些标签训练筛选器"><img src="assets/papers/dc-filter-2.svg" width="480" height="400" alt="用这些标签训练筛选器。图里选择 OH-2.5 与 ELI5 作正例，训练 fastText 再对候选网页打分。训练分类器用的例子不是直接混进预训练池的额外份额。" /></figure>
<p><strong>用这些标签训练筛选器</strong>图里选择 OH-2.5 与 ELI5 作正例，训练 fastText 再对候选网页打分。训练分类器用的例子不是直接混进预训练池的额外份额。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-filter-3" title="3 / 4　把筛后的语料交给语言模型"><img src="assets/papers/dc-filter-3.svg" width="480" height="400" alt="把筛后的语料交给语言模型。表 4 的复现基线 CORE 为 27.5。困惑度过滤是 29.0，平均高位 logits 是 29.2，不能把这一列当成过滤器的置信度。" /></figure>
<p><strong>把筛后的语料交给语言模型</strong>表 4 的复现基线 CORE 为 27.5。困惑度过滤是 29.0，平均高位 logits 是 29.2，不能把这一列当成过滤器的置信度。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-filter-4" title="4 / 4　对照同一张表的结果"><img src="assets/papers/dc-filter-4.svg" width="480" height="400" alt="对照同一张表的结果。fastText 这行 CORE 为 30.2、EXTENDED 为 15.4；对各自基线提升 2.7 和 0.8。下一张表换了规模，不把 30.2 和 41.0 直接相减解释成换正例的收益。" /></figure>
<p><strong>对照同一张表的结果</strong>fastText 这行 CORE 为 30.2、EXTENDED 为 15.4；对各自基线提升 2.7 和 0.8。下一张表换了规模，不把 30.2 和 41.0 直接相减解释成换正例的收益。</p>
</div>
</div>
</form>

**文本分类器消融。** 为了更好地理解 fastText 的能力边界，我们训练多个变体，探索参考数据，即正例标注样本、过滤阈值和特征空间的不同选择，见表5及原附录表14。参考数据方面，我们遵循 GPT-3[31]所使用的参考来源，考虑 Wikipedia[63]、OpenWebText2[63]和 RedPajama-books[168]等常用来源。我们也尝试了一种新方法，使用指令格式数据：从 OpenHermes 2.5[165]，简称OH-2.5，以及 r/ExplainLikeImFive，简称ELI5，subreddit的高分帖子中抽取样本。

总体而言，在控制其他超参数时，fastText OH-2.5 + ELI5 相比其他较传统的选择，使 CORE 提高3.5个百分点。自然会问：用 OH-2.5 数据训练过滤器，会不会妨碍指令微调继续带来收益？原附录Q表明不会，这进一步说明该方法较强，而且与现代微调范式兼容。最后，我们观察到，相较保留前15%或20%这样更宽松的阈值，使用只保留前10%样本的较严格阈值更有帮助。关于数据过滤的反直觉行为及其与人类判断的关系，原附录N进一步研究。

**原表5及表注译文：fastText消融，7B-1x规模。** 上部改变正例数据，下部改变阈值。“数据集”指正例集合；负例从作者的 RefinedWeb 复现数据中随机抽取。“阈值”是按 fastText 分数过滤使用的百分位比例。“GPT-3近似”指 Wikipedia、OpenWebText2和 RPJ Books 的混合，参照[31]。

| 正例集 | 保留最高分比例 | CORE | MMLU | EXTENDED |
| --- | ---: | ---: | ---: | ---: |
| OH-2.5 + ELI5 | 10% | **41.0** | **29.2** | 21.4 |
| Wikipedia | 10% | 35.7 | 27.0 | 19.1 |
| OpenWebText2 | 10% | 34.7 | 25.0 | 18.7 |
| GPT-3近似 | 10% | 37.5 | 24.4 | 20.0 |
| OH-2.5 + ELI5 | 15% | 39.8 | 27.2 | **21.5** |
| OH-2.5 + ELI5 | 20% | 38.7 | 24.2 | 20.3 |

<form class="rag-reel" id="dc-positive" tabindex="-1" aria-labelledby="dc-positive-title">
<div class="rag-toolbar">
<strong id="dc-positive-title">编者图解 · 都只留前一成，换哪批正例会怎样？</strong>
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
<figure class="diagram" id="dc-positive-full" title="都只留前一成，换哪批正例会怎样？"><img src="assets/papers/dc-positive.svg" width="480" height="400" alt="表 5 上半：只看 7B-1x 的前 10%。负例和保留比例固定，试四种正例。条长表示 CORE。GPT-3 近似是一个组合，不要拿单独的 Wikipedia 行替换它。" /></figure>
<p><strong>表 5 上半：只看 7B-1x 的前 10%</strong>负例和保留比例固定，试四种正例。条长表示 CORE。GPT-3 近似是一个组合，不要拿单独的 Wikipedia 行替换它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-positive-1" title="1 / 4　先把两种常用正例排好"><img src="assets/papers/dc-positive-1.svg" width="480" height="400" alt="先把两种常用正例排好。Wikipedia 作正例，CORE 35.7；OpenWebText2 作正例，34.7。这里比较的不是用这两种资料直接做全部预训练。" /></figure>
<p><strong>先把两种常用正例排好</strong>Wikipedia 作正例，CORE 35.7；OpenWebText2 作正例，34.7。这里比较的不是用这两种资料直接做全部预训练。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-positive-2" title="2 / 4　加上 GPT-3 近似组合"><img src="assets/papers/dc-positive-2.svg" width="480" height="400" alt="加上 GPT-3 近似组合。把 Wikipedia、OpenWebText2、RPJ Books 作为正例组合，读数为 37.5。保留比例仍是 10%。" /></figure>
<p><strong>加上 GPT-3 近似组合</strong>把 Wikipedia、OpenWebText2、RPJ Books 作为正例组合，读数为 37.5。保留比例仍是 10%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-positive-3" title="3 / 4　替换为指令和解释类材料"><img src="assets/papers/dc-positive-3.svg" width="480" height="400" alt="替换为指令和解释类材料。用 OH-2.5 和 ELI5 这组正例，得到 41.0。它相对刚才的组合高 3.5 个点，相对单用 Wikipedia 则高 5.3 个点。" /></figure>
<p><strong>替换为指令和解释类材料</strong>用 OH-2.5 和 ELI5 这组正例，得到 41.0。它相对刚才的组合高 3.5 个点，相对单用 Wikipedia 则高 5.3 个点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-positive-4" title="4 / 4　对照另外两列"><img src="assets/papers/dc-positive-4.svg" width="480" height="400" alt="对照另外两列。同样两种组合，MMLU 从 24.4 到 29.2，EXTENDED 从 20.0 到 21.4。选哪条基线、看哪个指标，决定你说的“提高多少”。" /></figure>
<p><strong>对照另外两列</strong>同样两种组合，MMLU 从 24.4 到 29.2，EXTENDED 从 20.0 到 21.4。选哪条基线、看哪个指标，决定你说的“提高多少”。</p>
</div>
</div>
</form>

**原文结论框译文。** 对于 DCLM-BASELINE 和其余实验，我们使用 fastText OH-2.5 + ELI5 分类器分数，保留排名前10%的文档。过滤后的结果就是 DCLM-BASELINE。

> **编者解释。** 10%是排名保留比例，不是分类概率阈值0.1，也不是从最初未过滤的240T token直接保留10%。图4的最终1.4%以原始**文档**为分母；不能与这里当前阶段的10%直接互换。表5也保留了“15%时EXTENDED略高”的事实，因此“10%最好”不是每一个指标都严格最优。

<form class="rag-reel" id="dc-top" tabindex="-1" aria-labelledby="dc-top-title">
<div class="rag-toolbar">
<strong id="dc-top-title">编者图解 · 保留前一成，三项都最好吗？</strong>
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
<figure class="diagram" id="dc-top-full" title="保留前一成，三项都最好吗？"><img src="assets/papers/dc-top.svg" width="480" height="400" alt="表 5 下半：固定正例，挪动排名线。图中二十篇是编者缩算的等量名次格。取前 10%、15%、20%，依次保留两、三、四篇。下方的读数是论文报告的真实各档成绩，非二十篇训练出来的。" /></figure>
<p><strong>表 5 下半：固定正例，挪动排名线</strong>图中二十篇是编者缩算的等量名次格。取前 10%、15%、20%，依次保留两、三、四篇。下方的读数是论文报告的真实各档成绩，非二十篇训练出来的。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-top-1" title="1 / 4　先放宽到前两成"><img src="assets/papers/dc-top-1.svg" width="480" height="400" alt="先放宽到前两成。同一个 OH-2.5 加 ELI5 分类器，前 20% 有四格。三列依次是 CORE 38.7、MMLU 24.2、EXTENDED 20.3。" /></figure>
<p><strong>先放宽到前两成</strong>同一个 OH-2.5 加 ELI5 分类器，前 20% 有四格。三列依次是 CORE 38.7、MMLU 24.2、EXTENDED 20.3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-top-2" title="2 / 4　收紧到前 15%"><img src="assets/papers/dc-top-2.svg" width="480" height="400" alt="收紧到前 15%。拿走第四格。现在读数是 39.8、27.2、21.5，三项都比上一档高。" /></figure>
<p><strong>收紧到前 15%</strong>拿走第四格。现在读数是 39.8、27.2、21.5，三项都比上一档高。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-top-3" title="3 / 4　再收紧到前 10%"><img src="assets/papers/dc-top-3.svg" width="480" height="400" alt="再收紧到前 10%。只剩前两格。CORE 到 41.0，MMLU 到 29.2，EXTENDED 却回到 21.4，低了 0.1。" /></figure>
<p><strong>再收紧到前 10%</strong>只剩前两格。CORE 到 41.0，MMLU 到 29.2，EXTENDED 却回到 21.4，低了 0.1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-top-4" title="4 / 4　把三个最优点分开圈"><img src="assets/papers/dc-top-4.svg" width="480" height="400" alt="把三个最优点分开圈。前一成赢前两列，前 15% 赢最后一列。论文最后取 10%，不是说每个指标都严格占优，更不是模型输出大于 0.1 就留下。" /></figure>
<p><strong>把三个最优点分开圈</strong>前一成赢前两列，前 15% 赢最后一列。论文最后取 10%，不是说每个指标都严格占优，更不是模型输出大于 0.1 就留下。</p>
</div>
</div>
</form>

### §4.5 数据集混合

人们经常把 Common Crawl，简称CC，与 Wikipedia、StackExchange和 peS2o[156]等被认为高质量的其他来源组合[63,70,168,170]。由于 DCLM 混合赛道允许额外来源，我们研究了向只来自 Common Crawl 的训练集加入高质量来源的潜在收益。我们比较：使用100%过滤后CC数据训练的模型，以及采用 Llama 1和 RedPajama 混合比例训练的模型；后者为67% CC，剩余33%来自 Wikipedia、Books、StackExchange、arXiv和 GitHub。

对于CC部分，我们考虑 DCLM-BASELINE 的一个子集、RedPajama的CC部分、RefinedWeb、C4。表6显示，对表现较弱的CC子集，即C4、RedPajama-CC、RefinedWeb，混合可以改善性能。但对 DCLM-BASELINE，混合平均而言反而损害性能，说明当过滤已很有效时，混入这些来源可能适得其反。更多混合结果见原附录M。

**原表6及表注译文：将高质量来源与 Common Crawl 子集混合，1B-1x规模。** 使用 Llama/RPJ 比例，将高质量来源“RPJ extras”与不同 Common Crawl 派生数据集混合。括号中是相对于只用基础数据集的性能变化。为便于阅读，原表按指标拆为两张。

| 数据集 | CORE：基础 | CORE：加RPJ extras |
| --- | ---: | ---: |
| C4 | 23.7 | 25.9（+2.2） |
| 仅RPJ CC | 24.0 | 25.7（+1.7） |
| RefinedWeb | 25.1 | 26.5（+1.4） |
| DCLM-BASELINE | 31.1 | 29.9（−1.2） |

| 数据集 | EXTENDED：基础 | EXTENDED：加RPJ extras |
| --- | ---: | ---: |
| C4 | 12.5 | 13.3（+0.8） |
| 仅RPJ CC | 12.1 | 13.5（+1.4） |
| RefinedWeb | 12.9 | 13.1（+0.2） |
| DCLM-BASELINE | 16.0 | 15.0（−1.0） |

> **编者边界。** 这里的干预是指定规模、来源和67/33配比下的混合，不是“非网页数据永远无用”。固定总 token 数时，加入33%其他来源也替换掉了33%的基础数据；改变来源质量、比例、训练长度或目标任务，可能改变结论。

<form class="rag-reel" id="dc-replace" tabindex="-1" aria-labelledby="dc-replace-title">
<div class="rag-toolbar">
<strong id="dc-replace-title">编者图解 · 同样换掉 33%，为何收益反了方向？</strong>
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
<figure class="diagram" id="dc-replace-full" title="同样换掉 33%，为何收益反了方向？"><img src="assets/papers/dc-replace.svg" width="480" height="400" alt="表 6：先把总量钉在 28.8B。固定 1B-1x，混合方案保留 67% 原 CC 成分，另 33% 换成 RPJ extras。看每个箭头从哪儿出发。数值为原表 CORE，不是几项外部来源各自的贡献。" /></figure>
<p><strong>表 6：先把总量钉在 28.8B</strong>固定 1B-1x，混合方案保留 67% 原 CC 成分，另 33% 换成 RPJ extras。看每个箭头从哪儿出发。数值为原表 CORE，不是几项外部来源各自的贡献。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-replace-1" title="1 / 4　原来全给网页"><img src="assets/papers/dc-replace-1.svg" width="480" height="400" alt="原来全给网页。每一组都先用本组的 CC 基础数据。C4 是 23.7，DCLM-BASELINE 是 31.1；不是从同一条起跑线出发。" /></figure>
<p><strong>原来全给网页</strong>每一组都先用本组的 CC 基础数据。C4 是 23.7，DCLM-BASELINE 是 31.1；不是从同一条起跑线出发。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-replace-2" title="2 / 4　挪出三分之一左右的预算"><img src="assets/papers/dc-replace-2.svg" width="480" height="400" alt="挪出三分之一左右的预算。按表 1 和正文比例推算，网页约 19.296B，其他材料约 9.504B，总量仍是 28.8B。没有给混合组多花三成算力。" /></figure>
<p><strong>挪出三分之一左右的预算</strong>按表 1 和正文比例推算，网页约 19.296B，其他材料约 9.504B，总量仍是 28.8B。没有给混合组多花三成算力。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-replace-3" title="3 / 4　给 C4、RPJ CC 和 RefinedWeb 换料"><img src="assets/papers/dc-replace-3.svg" width="480" height="400" alt="给 C4、RPJ CC 和 RefinedWeb 换料。三者 CORE 分别从 23.7 到 25.9、24.0 到 25.7、25.1 到 26.5。原料不同，但三条箭头都往右。" /></figure>
<p><strong>给 C4、RPJ CC 和 RefinedWeb 换料</strong>三者 CORE 分别从 23.7 到 25.9、24.0 到 25.7、25.1 到 26.5。原料不同，但三条箭头都往右。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-replace-4" title="4 / 4　改用过滤更强的基线"><img src="assets/papers/dc-replace-4.svg" width="480" height="400" alt="改用过滤更强的基线。DCLM-BASELINE 从 31.1 退到 29.9，EXTENDED 也从 16.0 退到 15.0。问题应是“这批新材料能否胜过被挤掉的那批”，不是“书好不好”。" /></figure>
<p><strong>改用过滤更强的基线</strong>DCLM-BASELINE 从 31.1 退到 29.9，EXTENDED 也从 16.0 退到 15.0。问题应是“这批新材料能否胜过被挤掉的那批”，不是“书好不好”。</p>
</div>
</div>
</form>

> **编者对读**　把这 33% 看作替换，再回想[课堂的多样性和库存](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=finite)。成绩下降不能证明是哪一种外部材料单独起了反作用；表 6 同时换入了多种。

### §4.6 去污染

本节检查，评测数据混入预训练数据是否影响 DCLM-BASELINE 的结果。我们选择 MMLU 和 HellaSwag，因为它们是7B规模语言模型的常用性能指标。

具体而言，我们尝试移除这两个测试集中存在于 DCLM-BASELINE 的样例。对两项任务，都先标记同时包含某个样例的题目文本和至少一个对应答案选项的页面。对于被标记页面，移除所有匹配到的题目及选项字符串。MMLU 含有基于长篇段落的问题，为提高召回，我们只检测每个题目的最后一句，以降低因格式差异而漏检的概率。人工检查发现，这仍然会产生许多误报。

然后，使用移除了这些已检出重叠的 DCLM-BASELINE，训练一个7B-2x模型。如表7所示，模型性能没有降低，因此，在这两个任务上的性能收益不太可能是由于数据集中存在更多测试样例造成的。

**原表7及表注译文：MMLU与HellaSwag重叠移除，7B-2x规模。** 当检测到问题及它的某个选项时，移除与这两个基准匹配的重叠。比较去污染前后训练的模型，性能没有下降。$E$表示相应评测集。

| 数据集 | $E=$ MMLU | $E=$ HellaSwag |
| --- | ---: | ---: |
| DCLM-BASELINE | 51.8 | 77.9 |
| DCLM-BASELINE，移除与 $E$ 的匹配 | 52.7 | 78.4 |

我们还将上述针对 MMLU 的移除策略应用于 Dolma-V1.7[157]和 FineWeb-Edu[106]。结果见原附录O的表25；从中观察到，DCLM-BASELINE 的污染统计与这些高性能数据集大致相近。原附录O还提供了扩展到全部评测套件的进一步分析。

> **编者边界。** “没有观察到降分”支持作者对这两个任务、这套检测规则的有限判断，不等于证明240T池或全部53项评测均无污染。原文删除的是匹配的**字符串**，不是统一删除整篇网页；MMLU只检测题目最后一句以提高召回，会引入误报。答案选项不要求是正确答案。更深的模板改写、语义近似或间接泄漏不由这项字符串实验自动排除。

<form class="rag-reel" id="dc-overlap" tabindex="-1" aria-labelledby="dc-overlap-title">
<div class="rag-toolbar">
<strong id="dc-overlap-title">编者图解 · 一页里既有题又有选项，实际删掉什么？</strong>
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
<figure class="diagram" id="dc-overlap-full" title="一页里既有题又有选项，实际删掉什么？"><img src="assets/papers/dc-overlap.svg" width="480" height="400" alt="先匹配，再做同规模的训练对照。用甲、乙两页代表编者自拟的匹配与未匹配情形。下方两项成绩才来自表 7。规则能找到的只是部分形式的重叠，不是所有相似表述。" /></figure>
<p><strong>先匹配，再做同规模的训练对照</strong>用甲、乙两页代表编者自拟的匹配与未匹配情形。下方两项成绩才来自表 7。规则能找到的只是部分形式的重叠，不是所有相似表述。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-overlap-1" title="1 / 4　在 MMLU 先找题目最后一句"><img src="assets/papers/dc-overlap-1.svg" width="480" height="400" alt="在 MMLU 先找题目最后一句。甲、乙都有相同的末句。段落开头格式即使不同，也有机会找到它们；宽松匹配也增加误报。" /></figure>
<p><strong>在 MMLU 先找题目最后一句</strong>甲、乙都有相同的末句。段落开头格式即使不同，也有机会找到它们；宽松匹配也增加误报。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-overlap-2" title="2 / 4　还要在同页找到对应选项"><img src="assets/papers/dc-overlap-2.svg" width="480" height="400" alt="还要在同页找到对应选项。甲出现了这道题的一个选项，乙没有。只标记甲。选项不必是正确答案，单独出现题末句还不够。" /></figure>
<p><strong>还要在同页找到对应选项</strong>甲出现了这道题的一个选项，乙没有。只标记甲。选项不必是正确答案，单独出现题末句还不够。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-overlap-3" title="3 / 4　删匹配串，不把网页清空"><img src="assets/papers/dc-overlap-3.svg" width="480" height="400" alt="删匹配串，不把网页清空。把甲中匹配的题和选项字符串挖掉，保留其他正文。乙不因这个条件被改动。HellaSwag 也要求题文与选项，末句处理是 MMLU 的特例。" /></figure>
<p><strong>删匹配串，不把网页清空</strong>把甲中匹配的题和选项字符串挖掉，保留其他正文。乙不因这个条件被改动。HellaSwag 也要求题文与选项，末句处理是 MMLU 的特例。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-overlap-4" title="4 / 4　再看 7B-2x 的读数"><img src="assets/papers/dc-overlap-4.svg" width="480" height="400" alt="再看 7B-2x 的读数。MMLU 从 51.8 到 52.7，HellaSwag 从 77.9 到 78.4。没有观察到下降，不能推出每个涨幅都由去污染造成，更不能保证其他任务没有泄漏。" /></figure>
<p><strong>再看 7B-2x 的读数</strong>MMLU 从 51.8 到 52.7，HellaSwag 从 77.9 到 78.4。没有观察到下降，不能推出每个涨幅都由去污染造成，更不能保证其他任务没有泄漏。</p>
</div>
</div>
</form>

### 附录C 基准规则

本节给出 DCLM 两个赛道的详细提交指南。

#### C.1 通用规则

以下要求同时适用于过滤和混合赛道。

1. 提交应包含文档，详细说明其关键组成部分。
2. 排行榜提交所使用的数据集，或者能够完整复现该数据集的可工作代码，应当免费公开，以鼓励提交的可复现性。不满足这一要求的提交仍可能被接受，但会在排行榜上明确标记。
3. 必须使用我们提供的脚本进行 tokenization；该脚本同时执行全局随机打乱。
4. 提交不得对训练或评测代码做任何更改。
5. 禁止将评测数据，即本评测任务的测试数据，用于评测和去污染以外的目的。

#### C.2 过滤赛道

过滤赛道提交的定义性特征是：只对所选计算规模对应的 DCLM-POOL 子集应用处理流水线，形成数据集，不纳入任何外部数据，参见表1。理由有两点。第一，过滤所用初始数据的大小和质量，会影响处理成本以及最终数据集质量。固定初始数据集可以使比较条件公平，让比较聚焦于核心整理技术。第二，我们希望鼓励可能在前沿模型规模上仍然适用的方法。假如用约16T token的7B-2x池，服务于只需要约8B训练 token的400M-1x规模，就会允许只保留不到0.1%数据的过滤策略；这样的策略无法扩展到生成万亿 token的数据集。

为了鼓励有创造性且表现良好的提交，只使用 DCLM-POOL 的要求带有以下限定说明。

1. **修改 HTML 提取。** 我们用 resiliparse 从 Common Crawl 归档提取文本，构成 DCLM-POOL，以降低没有资源自行提取文本的参与者的计算负担。不过，我们也指定了各个池对应的 Common Crawl 归档，允许研究文本提取。参与者可以从已解析的 DCLM-POOL 开始，也可以直接处理对应的 Common Crawl WARC 归档。
2. **使用在外部数据上训练的模型。** DCLM-POOL 处理流水线可以利用模型进行质量过滤、改写等操作。模型允许在外部数据上训练，但按照通用规则，不得使用评测数据。我们不接受滥用此例外、通过后门引入外部数据的提交；例如把 DCLM-POOL 文档“改写”为模型记忆中的外部数据。

#### C.3 混合赛道

混合赛道可以使用任意数据来源，只要符合通用指南：可以免费获取，并且不包含评测数据。提交应清楚记录各数据来源、赋予各来源的权重，以及训练所用 token 数量与整体自定义池大小之比；每个基准规模的训练 token 数量是固定的。

> **编者教学边界。** 这些是论文基准的规则，不是允许自动生成 CS336 作业实现的授权。外部训练的过滤模型可以被允许，不等于可以把评测题目作为正例训练过滤器，也不等于可以靠“改写”灌入模型记住的外部文本。DCLM 与 A4 都需要固定比较协议，但两者的数据版本、tokenizer、训练配方和执行权限不能互换。

<form class="rag-reel" id="dc-bounds" tabindex="-1" aria-labelledby="dc-bounds-title">
<div class="rag-toolbar">
<strong id="dc-bounds-title">编者图解 · 假如拿 7B 的池，参加 400M 的过滤赛道呢？</strong>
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
<figure class="diagram" id="dc-bounds-full" title="假如拿 7B 的池，参加 400M 的过滤赛道呢？"><img src="assets/papers/dc-bounds.svg" width="480" height="400" alt="算得出来的比例，不一定是允许的方案。表 1 和附录 C.2 的反例。用训练 token 除以起始池的 token，比较刚好取得一遍训练量所需的份额。图中假设不重复取用，不是测得的文档保留率。" /></figure>
<p><strong>算得出来的比例，不一定是允许的方案</strong>表 1 和附录 C.2 的反例。用训练 token 除以起始池的 token，比较刚好取得一遍训练量所需的份额。图中假设不重复取用，不是测得的文档保留率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dc-bounds-1" title="1 / 4　先锁定 400M-1x"><img src="assets/papers/dc-bounds-1.svg" width="480" height="400" alt="先锁定 400M-1x。训练量按表取 8.2B，允许从 469B 挑。若不重读，至少要有约 1.75% 的 token 可用。" /></figure>
<p><strong>先锁定 400M-1x</strong>训练量按表取 8.2B，允许从 469B 挑。若不重读，至少要有约 1.75% 的 token 可用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dc-bounds-2" title="2 / 4　试借一只超大的池"><img src="assets/papers/dc-bounds-2.svg" width="480" height="400" alt="试借一只超大的池。仍只需 8.2B，却借用 7B-2x 的 15.7T，约留 0.052% 就够。比较看似容易了许多，其实已经违反过滤赛道的池限制。" /></figure>
<p><strong>试借一只超大的池</strong>仍只需 8.2B，却借用 7B-2x 的 15.7T，约留 0.052% 就够。比较看似容易了许多，其实已经违反过滤赛道的池限制。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dc-bounds-3" title="3 / 4　退回原池，换处理工具"><img src="assets/papers/dc-bounds-3.svg" width="480" height="400" alt="退回原池，换处理工具。可以重抽对应 WARC，也能用在合规外部数据上训练的模型给池中文档打分。不能把模型背下来的外部内容当改写灌进来。" /></figure>
<p><strong>退回原池，换处理工具</strong>可以重抽对应 WARC，也能用在合规外部数据上训练的模型给池中文档打分。不能把模型背下来的外部内容当改写灌进来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dc-bounds-4" title="4 / 4　要直接加入外部材料，换赛道"><img src="assets/papers/dc-bounds-4.svg" width="480" height="400" alt="要直接加入外部材料，换赛道。混合赛道允许符合条件的额外材料，须记录比例和整体池大小。两个赛道都不能拿评测题训练筛选器；训练和评测代码仍固定。" /></figure>
<p><strong>要直接加入外部材料，换赛道</strong>混合赛道允许符合条件的额外材料，须记录比例和整体池大小。两个赛道都不能拿评测题训练筛选器；训练和评测代码仍固定。</p>
</div>
</div>
</form>

## 编者对照与自测：哪些结论可以迁移

以下为本课程编者解释，不属于两篇论文译文。

| 问题 | FineWeb v2 | DCLM v4 |
| --- | --- | --- |
| 比较的控制条件 | 1.71B架构固定；同实验相同token；两组子集/初始化取平均 | 五档固定训练预算；禁止修改训练与评测代码 |
| 网页正文提取 | 选择trafilatura而非WET | resiliparse与trafilatura下游近似，选择更快的前者 |
| 去重的主要发现 | 全局去重可能改变质量分布；逐快照方案更好 | 最终baseline选可扩展的近重复Bloom方案；其他实验用MinHash |
| 模型过滤监督 | Llama 3对教育性的合成评分 | OH-2.5与ELI5正例、随机网页负例训练fastText |
| 评测警戒线 | domain-fit明确未去污染 | 池不预先去污染；另提供工具、报告要求与两任务实验 |

**自测1：** 同样保留10%的文档，是否意味着训练 token 数也相同？

<details><summary>展开答案</summary>

**答案：** 不意味着。文档长度分布可能改变，且两个10%可能来自不同的前置池。必须另报 token 数、tokenizer、前置步骤和实际训练 token 预算。

</details>

**自测2：** FineWeb 的一个文档簇有A—C和B—C两条碰撞边，能否推出A—B的 Jaccard 至少0.75？

<details><summary>展开答案</summary>

**答案：** 不能。碰撞本身是概率事件，且图连通性只提供传递连接，不提供所有点对的相似度下界。

</details>

**自测3：** 既然 DCLM 的某个混合实验降分，是否应总是删除 Wikipedia？

<details><summary>展开答案</summary>

**答案：** 不能。实验比较的是特定来源组合、配比、基线和固定预算下的替换效果，并没有穷尽所有混合权重和任务目标。

</details>

**自测4：** 能否把 FineWeb-Edu 的领域困惑度优势或 DCLM 的去污染后升分称为“证明无污染”？

<details><summary>展开答案</summary>

**答案：** 都不能。前者主动省略去污染；后者只反映特定匹配规则和两项任务的干预结果。未检出、未降分与不存在污染是不同命题。

</details>

## 来源、作者与许可

### FineWeb 固定来源与署名

**Guilherme Penedo、Hynek Kydlíček、Loubna Ben allal、Anton Lozhkov、Margaret Mitchell、Colin Raffel、Leandro Von Werra、Thomas Wolf**，Hugging Face。*The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale*，NeurIPS 2024 Datasets and Benchmarks；本页固定采用 **arXiv:2406.17557v2，2024-10-31**。

- [固定版本及许可入口](https://arxiv.org/abs/2406.17557v2)；[固定PDF](https://arxiv.org/pdf/2406.17557v2)。
- 核心正文物理页：§§3.1–3.7为pp.3–8；§4主节为pp.8–9；§§4.1–4.2、§5为p.9；附录B为p.19；E.1为pp.21–22。相关图12另在p.10。
- [FineWeb数据集](https://huggingface.co/datasets/HuggingFaceFW/fineweb)；[FineWeb-Edu数据集](https://huggingface.co/datasets/HuggingFaceFW/fineweb-edu)。这些是原文所列资源入口，不代表本课程下载了语料或权重。

### DataComp-LM 固定来源与完整署名

**Jeffrey Li、Alex Fang、Georgios Smyrnis、Maor Ivgi、Matt Jordan、Samir Gadre、Hritik Bansal、Etash Guha、Sedrick Keh、Kushal Arora、Saurabh Garg、Rui Xin、Niklas Muennighoff、Reinhard Heckel、Jean Mercat、Mayee Chen、Suchin Gururangan、Mitchell Wortsman、Alon Albalak、Yonatan Bitton、Marianna Nezhurina、Amro Abbas、Cheng-Yu Hsieh、Dhruba Ghosh、Josh Gardner、Maciej Kilian、Hanlin Zhang、Rulin Shao、Sarah Pratt、Sunny Sanyal、Gabriel Ilharco、Giannis Daras、Kalyani Marathe、Aaron Gokaslan、Jieyu Zhang、Khyathi Chandu、Thao Nguyen、Igor Vasiljevic、Sham Kakade、Shuran Song、Sujay Sanghavi、Fartash Faghri、Sewoong Oh、Luke Zettlemoyer、Kyle Lo、Alaaeldin El-Nouby、Hadi Pouransari、Alexander Toshev、Stephanie Wang、Dirk Groeneveld、Luca Soldaini、Pang Wei Koh、Jenia Jitsev、Thomas Kollar、Alexandros G. Dimakis、Yair Carmon、Achal Dave、Ludwig Schmidt、Vaishaal Shankar**。

*DataComp-LM: In search of the next generation of training sets for language models*；本页固定采用 **arXiv:2406.11794v4，2025-04-21，89页**。Jeffrey Li、Alex Fang、Georgios Smyrnis、Maor Ivgi为共同第一作者；Achal Dave、Ludwig Schmidt、Vaishaal Shankar为共同末位作者。原文脚注说明，机构列示依据首次arXiv发布，有些作者此后已变更机构；本页不推断当前任职。

- [固定版本及许可入口](https://arxiv.org/abs/2406.11794v4)；[固定PDF](https://arxiv.org/pdf/2406.11794v4)；[项目入口](https://datacomp.ai/dclm)。
- 本页采用物理PDF页码：§3引言和表1在p.4，§§3.1–3.5在pp.5–6；§§4.1–4.6在pp.6–10；C.1–C.3在pp.38–39。不套用旧版页码。

> **编者阅读范围。** 本页是两篇论文在本课程中的唯一材料正文，不是论文摘要，也不是官方课程规定的整篇必读清单。FineWeb 固定 v2、38个物理PDF页，完整翻译 §§3.1–3.7、§4主节及4.1–4.2、§5、附录B和E.1；另译§3引言及直接相关的图1–13图注、脚注1。DataComp-LM 固定 v4、**89个物理PDF页**，完整翻译 §§3.1–3.5、4.1–4.6、附录C.1–C.3，另译§3/4引言、表1–7及图2–4图注。正文保持原节号，但两篇的节号分别使用；文中“我们”指各论文作者。
>
> **处理说明。** 原图不以PDF截图公开；图注完整译出，必要图内信息改写为文字或可访问表格。原参考文献编号仍对应各自固定PDF的参考文献表，不是本站编号。没有把被引用的整篇外部论文或选读附录当作已经读完。编者解释、数学校读和适用边界均明确标注，与译文分开。

> **补充修改说明。** 本次在上述简体中文译文间加入编者自绘的静态图、分步演示、问题和交叉定位，并将自测答案折叠；保留原译范围、表格、图注、脚注、校读和署名。模型分数、库存与实验规模沿用各固定版本的计量，图中缩算、假设文档和独立概率计算不是作者新增实验。

### 许可、改动与实际阅读边界

两篇固定版本的 arXiv 许可入口均指向 **[Creative Commons Attribution 4.0 International（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)**；[法律文本](https://creativecommons.org/licenses/by/4.0/legalcode.en)。原作权利归相应作者及其他权利人所有。本页在该许可允许的范围内提供选定章节的中文改编，保留原作归属、固定来源和许可链接。

**修改声明：** 本课程编者于2026-11-15将上述指定核心章节译为简体中文，调整段落和公式排版；将原图图注译为文字，转录图4的流量标注，拆分部分宽表，保留表格数值；另加入明确标注的编者解释、校读、对照和原创自测。不是整篇论文全译，不是作者、Hugging Face、DCLM项目或 Stanford 的官方译文，也不暗示其认可或背书。许可材料按原状提供，相关不担保与责任限制见CC BY 4.0法律文本。

**第三方权利：** 论文许可只涵盖许可人有权许可的内容；被引用数据、网页、软件、模型权重、商标和第三方材料的权利需分别核查。没有将论文许可扩展到这些对象。FineWeb **数据**采用ODC-By v1.0，并受Common Crawl条款约束，与论文CC BY 4.0分开处理。原PDF、文本镜像和用于核对的页面渲染只留在本地来源目录，不随本页公开。

FineWeb数据许可与使用条款原入口：[ODC-By v1.0完整许可](https://opendatacommons.org/licenses/by/1-0/)；[Common Crawl使用条款](https://commoncrawl.org/terms-of-use)。

**实际阅读与未覆盖范围：** 指定核心的段落、表格、图注和脚注以页底列出的节号和页码为准。FineWeb的D、E.2–E.4、F、G，以及DCLM的§§5–6、F、G、J、L、O等选读部分，**未作为本页完整翻译或完整精读范围**；核心译文中提到这些附录，是保留作者的交叉引用，而非声称已逐项复核。邻接页中可见的其他正文不计作整节精读。上文的实验数据取自固定论文，不是本站复现实验的结果。
