---
source: Dan Fu · Stanford CS336 · Spring 2026 · 第 19 讲，推理服务、GPU 内核与循环模型
video: Stanford Online · 9EEm4iMAF5s · 71:40
license: 阿岚的会话、图和小算例为本站原创。课堂和研究材料归各自作者。
status: 课堂时间按本片英文字幕定位。时长、带宽和容量算例用于分清依赖与单位，不是产品实测。
---

# 为什么缓存命中了 97%，还是重算更快？

阿岚让编程助手解释一段程序。第二轮她只追问：“那把这里改成空数组呢？”屏幕迟迟不动。

日志说，送来的 4,224 个词元里，**4,096 个已经算过**。把它们找回来要 127 毫秒，重新算只要 50 毫秒。你会按下“使用缓存”吗？

先别急着把缓存关了。换一条链路，刚才的 127 就变成了 33.25；如果她打开旧对话后还要打 40 毫秒的字，这次搬运甚至可以不让她等。要决定走哪条路，得把三个问题分开：**还欠哪些计算，数据到了没有，谁在等谁？**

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

## 1. 算过，指的是前面连续的一段

这次分词后，第一轮留下的完整历史正好占 4,096 格，新的追问连同格式标记占 128 格。每格叫一个词元（token）。把早先各层算出的键和值留下来，新的问题就能拿它们来比较、取信息。这份状态叫 **KV 缓存**。

假如阿岚把一句补充从末尾挪到文件开头，后面一大段仍是一字不差的代码。能沿用的格数一样吗？

<form class="rag-reel" id="prefix-cut" tabindex="-1" aria-labelledby="prefix-cut-title">
<div class="rag-toolbar">
<strong id="prefix-cut-title">同样一份代码，从哪里起要重算？</strong>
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
<figure class="diagram" id="prefix-cut-full" title="同样一份代码，从哪里起要重算？"><img src="assets/diagrams/prefix-cut.svg" width="500" height="420" alt="图中一小格装 128 个词元。青色表示仍可复用，橙色是本轮要算的位置。先猜：改在开头和添在末尾，差在哪？" /></figure>
<p><strong>把历史切成 32 小格</strong>图中一小格装 128 个词元。青色表示仍可复用，橙色是本轮要算的位置。先猜：改在开头和添在末尾，差在哪？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prefix-cut-1" title="1 / 4　先拿到完整历史"><img src="assets/diagrams/prefix-cut-1.svg" width="500" height="420" alt="初次没有可用缓存。32 格全要算，得到 4,096 个位置的状态。" /></figure>
<p><strong>先拿到完整历史</strong>初次没有可用缓存。32 格全要算，得到 4,096 个位置的状态。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prefix-cut-2" title="2 / 4　末尾添了一格"><img src="assets/diagrams/prefix-cut-2.svg" width="500" height="420" alt="前 32 格没变，再加 1 格。新来的 4,224 个位置里只需对 128 个位置做新的前向。" /></figure>
<p><strong>末尾添了一格</strong>前 32 格没变，再加 1 格。新来的 4,224 个位置里只需对 128 个位置做新的前向。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prefix-cut-3" title="3 / 4　把第 257 个词元换掉"><img src="assets/diagrams/prefix-cut-3.svg" width="500" height="420" alt="对照同样长的第二轮输入。从第三格开头起，后面的词即使相同，所见的过去也变了。现在只认前 256 个。" /></figure>
<p><strong>把第 257 个词元换掉</strong>对照同样长的第二轮输入。从第三格开头起，后面的词即使相同，所见的过去也变了。现在只认前 256 个。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prefix-cut-4" title="4 / 4　边界往左退，工作量反过来"><img src="assets/diagrams/prefix-cut-4.svg" width="500" height="420" alt="两种改法并排看：上面只算 1 格，下面算 31 格，也就是 3,968 个位置。不能把中间相同的几行重新贴回缓存。" /></figure>
<p><strong>边界往左退，工作量反过来</strong>两种改法并排看：上面只算 1 格，下面算 31 格，也就是 3,968 个位置。不能把中间相同的几行重新贴回缓存。</p>
</div>
</div>
</form>

取总长度 $P$，能安全复用的连续前缀长 $H$。新位置有 $U=P-H$ 个。**先找到第一个不同的位置，再做减法。** 还要保证模型权重、适配器、词元编号、位置与前向设置相容；共享权限也得允许。只看文件名或原始字符串相似度不够。

回到没有改旧代码的那条请求。命中率是 $4096/4224=32/33$，约 **96.97%**。新增 128 个位置是不是就跟从头处理 128 个位置一样便宜？

<form class="rag-reel" id="suffix-read" tabindex="-1" aria-labelledby="suffix-read-title">
<div class="rag-toolbar">
<strong id="suffix-read-title">只多写两行，为什么要读十一格？</strong>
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
<figure class="diagram" id="suffix-read-full" title="只多写两行，为什么要读十一格？"><img src="assets/diagrams/suffix-read.svg" width="500" height="420" alt="每行是一个新查询，每列是一个键的位置。只画因果注意力允许的配对。两条请求都新增两个位置。" /></figure>
<p><strong>把例子缩到四旧两新</strong>每行是一个新查询，每列是一个键的位置。只画因果注意力允许的配对。两条请求都新增两个位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="suffix-read-1" title="1 / 4　第一行要读五个位置"><img src="assets/diagrams/suffix-read-1.svg" width="500" height="420" alt="前四个位置的键已经在缓存里。第五个位置除了读它们，还可以跟自己比较。第六个在未来，不能读。" /></figure>
<p><strong>第一行要读五个位置</strong>前四个位置的键已经在缓存里。第五个位置除了读它们，还可以跟自己比较。第六个在未来，不能读。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="suffix-read-2" title="2 / 4　下一行再读六个"><img src="assets/diagrams/suffix-read-2.svg" width="500" height="420" alt="第六个位置这次能读到自己。上下两行合起来有 11 个允许配对，其中 8 个通向旧历史。" /></figure>
<p><strong>下一行再读六个</strong>第六个位置这次能读到自己。上下两行合起来有 11 个允许配对，其中 8 个通向旧历史。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="suffix-read-3" title="3 / 4　删掉历史再算"><img src="assets/diagrams/suffix-read-3.svg" width="500" height="420" alt="还是两个新位置，却只剩 1 加 2 共 3 对。蓝色的末端小三角没变，左边整块历史读取没有了。" /></figure>
<p><strong>删掉历史再算</strong>还是两个新位置，却只剩 1 加 2 共 3 对。蓝色的末端小三角没变，左边整块历史读取没有了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="suffix-read-4" title="4 / 4　差的是左边的长方形"><img src="assets/diagrams/suffix-read-4.svg" width="500" height="420" alt="两行各多读 4 个旧位置。缓存省掉了旧查询的重算，没有省掉新查询对旧键值的访问。" /></figure>
<p><strong>差的是左边的长方形</strong>两行各多读 4 个旧位置。缓存省掉了旧查询的重算，没有省掉新查询对旧键值的访问。</p>
</div>
</div>
</form>

<details><summary>复算 4,096 加 128：新位置要比较多少对？</summary>

固定一层、一个查询头，普通稠密因果注意力包含自身。第一条新查询看 $H+1$ 格，最后一条看 $H+U$ 格。把左边的矩形和右边的三角形分开数：

$$
\sum_{i=1}^{U}(H+i)=UH+\frac{U(U+1)}{2}.
$$

阿岚的追问有 $128\times4096=524\,288$ 对历史比较，后缀内部还有 $128\times129/2=8\,256$ 对，合计 **532,544 对**。只拿到一条全新的 128 词元短请求，只有后面那 8,256 对。

这些是允许交互的位置对，不是实测读内存次数或完整 FLOPs。共享键值、分块、滑动窗口和硬件执行会改变代价。命中 97% 更不能推出首词时间减少 97%。

</details>

课堂从问候语和一本书讲起：[18:02–19:00 的前缀树](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=prefix)。第一次接触预填、解码和首词延迟，可回看[第 10 讲](#/c/stanford-cs336-2026/lec/lec10?v=notes)。

## 2. 少数长请求，能让多少人等？

阿岚共问十轮。第一轮要处理 4,096 个新位置，之后每轮都接上已有历史，只添 128 个。假定已经生成的回复也有可复用状态，这里**只数预填需要新增的位置**，不把生成词元再算一次。

十轮一共新增 $4096+9\times128=5248$ 个位置。冷请求只占 **十分之一**，却占这些新位置的 **78.05%**。这还不是 GPU 时间占比。中途缓存被淘汰，后续请求也能重新变冷。

预填是为已有输入算出接着写所需的状态。让长预填和正在逐词解码的工作分开，仍有一个问题没解决：来一批长文档，把两条预填队伍都占满，阿岚的追问还得等。把其中一台只留给热请求会怎样？

<form class="rag-reel" id="pool-wait" tabindex="-1" aria-labelledby="pool-wait-title">
<div class="rag-toolbar">
<strong id="pool-wait-title">留一台给追问，谁会变慢？</strong>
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
<figure class="diagram" id="pool-wait-full" title="留一台给追问，谁会变慢？"><img src="assets/diagrams/pool-wait.svg" width="500" height="420" alt="时间从左到右，单位毫秒。两份冷文档在 0 到达，各占 20；两句热追问在 1 和 3 到达，各占 4。只比较预填结束，不中断已开始的任务。" /></figure>
<p><strong>同样两台，同样四条请求</strong>时间从左到右，单位毫秒。两份冷文档在 0 到达，各占 20；两句热追问在 1 和 3 到达，各占 4。只比较预填结束，不中断已开始的任务。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pool-wait-1" title="1 / 4　两台先被长文档占满"><img src="assets/diagrams/pool-wait-1.svg" width="500" height="420" alt="按到达顺序，两份冷文档都在 0 开工。阿岚在 1 到了，另一句在 3 到了，两边都得等到 20。" /></figure>
<p><strong>两台先被长文档占满</strong>按到达顺序，两份冷文档都在 0 开工。阿岚在 1 到了，另一句在 3 到了，两边都得等到 20。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pool-wait-2" title="2 / 4　空出两台时同时补位"><img src="assets/diagrams/pool-wait-2.svg" width="500" height="420" alt="两句追问都在 24 做完。阿岚在开工前等了 19，算自己的四毫秒反倒是小头。" /></figure>
<p><strong>空出两台时同时补位</strong>两句追问都在 24 做完。阿岚在开工前等了 19，算自己的四毫秒反倒是小头。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pool-wait-3" title="3 / 4　改为冷热各一台"><img src="assets/diagrams/pool-wait-3.svg" width="500" height="420" alt="一份冷文档先跑，另一份排到 20。阿岚到达就能开始，1 到 5 做完。第二句追问在 3 来，还要等她。" /></figure>
<p><strong>改为冷热各一台</strong>一份冷文档先跑，另一份排到 20。阿岚到达就能开始，1 到 5 做完。第二句追问在 3 来，还要等她。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pool-wait-4" title="4 / 4　追问赢了，第二份冷文档输了"><img src="assets/diagrams/pool-wait-4.svg" width="500" height="420" alt="第二句追问在 5 到 9 执行。两句完成时间从 24、24 提前到 5、9；第二份冷文档从 20 推迟到 40。" /></figure>
<p><strong>追问赢了，第二份冷文档输了</strong>第二句追问在 5 到 9 执行。两句完成时间从 24、24 提前到 5、9；第二份冷文档从 20 推迟到 40。</p>
</div>
</div>
</form>

这解释了为什么分池能改善一类等待，却不是把所有请求都变快。如果几乎全是冷文档，留给热请求的机器会闲着。图里是取整的独占服务时间，真实引擎还能连续补位、切分长预填；不要把示例当成某个引擎的排队实现。

只按命中率也会错。全新的 128 个词元命中率是零；另一条长 25,600、命中 99% 的输入，反而还剩 **256** 个新位置。要问两个层次的问题：先把哪类工作放在一起？具体交给哪台设备？

- [课堂 31:29–34:04](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=cpd)和[资料里的三次请求](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-path)：把冷、热工作分到两类预填资源，热请求通常还要算后缀。
- [资料里的同节点亲和](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=preble-branch)：如果缓存分散在各副本上，就要在找到状态和均衡负载之间作决定。

## 3. 命中还差最后一段路

假设阿岚的 4,096 个历史位置占 **512 MiB**，当前执行它的 GPU 上却没有。目录查得到叫**命中**，要等数据搬到能用的地方才叫**就绪**。如果重算这段历史要 50 毫秒，你愿意等它搬多久？

<form class="rag-reel" id="restore" tabindex="-1" aria-labelledby="restore-title">
<div class="rag-toolbar">
<strong id="restore-title">给这半 GiB 的缓存画一条截止线</strong>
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
<figure class="diagram" id="restore-full" title="给这半 GiB 的缓存画一条截止线"><img src="assets/diagrams/restore.svg" width="500" height="420" alt="用同一把毫秒尺。每次搬运先花 2 毫秒启动，后面才传数据；虚线表示重算结束。两边都要做的新后缀先不画。" /></figure>
<p><strong>先看恢复何时越过 50</strong>用同一把毫秒尺。每次搬运先花 2 毫秒启动，后面才传数据；虚线表示重算结束。两边都要做的新后缀先不画。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="restore-1" title="1 / 4　链路空闲，恢复较快"><img src="assets/diagrams/restore-1.svg" width="500" height="420" alt="16 GiB/s 搬 0.5 GiB 只花 31.25 毫秒。加启动共 33.25，比 50 少 16.75。" /></figure>
<p><strong>链路空闲，恢复较快</strong>16 GiB/s 搬 0.5 GiB 只花 31.25 毫秒。加启动共 33.25，比 50 少 16.75。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="restore-2" title="2 / 4　其他人也在用链路"><img src="assets/diagrams/restore-2.svg" width="500" height="420" alt="有效带宽降到 4 GiB/s，搬运段拉长到 125。加启动是 127，越过重算线 77 毫秒。" /></figure>
<p><strong>其他人也在用链路</strong>有效带宽降到 4 GiB/s，搬运段拉长到 125。加启动是 127，越过重算线 77 毫秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="restore-3" title="3 / 4　打开会话就开始预取"><img src="assets/diagrams/restore-3.svg" width="500" height="420" alt="把快链路的整段向左移 40 毫秒。到提交问题的零点，恢复已经结束了 6.75 毫秒，提交后不用再等它。" /></figure>
<p><strong>打开会话就开始预取</strong>把快链路的整段向左移 40 毫秒。到提交问题的零点，恢复已经结束了 6.75 毫秒，提交后不用再等它。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="restore-4" title="4 / 4　换回慢链路，提前也不够"><img src="assets/diagrams/restore-4.svg" width="500" height="420" alt="同样提前 40，慢链路到提交后 87 才完成。若此时能无争用地重算，50 仍更快。" /></figure>
<p><strong>换回慢链路，提前也不够</strong>同样提前 40，慢链路到提交后 87 才完成。若此时能无争用地重算，50 仍更快。</p>
</div>
</div>
</form>

所以开头的选择是有条件的。**别拿恢复时间跟零比，要跟另一条可行路径从现在到就绪的时间比。** 若命中的机器前面还有 24 毫秒不能重叠的排队，哪怕用快链路，$24+33.25=57.25$ 毫秒也可能输给空闲设备的 50 毫秒重算。

<details><summary>算清单位：带宽到多少才值得恢复？</summary>

设数据量 $S$，有效传输带宽 $\beta$，启动耗时 $\ell$，提前量 $a$。单位换成秒后，单次恢复成本是 $\ell+S/\beta$，理想情况下提交后还需等待 $\max(0,\ell+S/\beta-a)$。

不预取、不排队，带宽用 GiB/s，时间用毫秒。512 MiB 是 0.5 GiB，因此

$$
2+1000\times\frac{0.5}{\beta}<50
\quad\Longleftrightarrow\quad
\beta>\frac{500}{48}\approx10.4167.
$$

等号只是持平。这里暂不计缓存查找、其他传输和排队，也不假定已经发起的预取可以无代价取消。要是错猜用户会回来，带宽、显存和被挤出去的其他会话都要付代价。

</details>

[课堂 25:31–29:54](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=tier)用重开旧对话举例。最久没用先淘汰是经验规则，不是这里有“两倍性能保证”。还要确认旧状态没有被写坏、租户允许使用、搬运结束前不会被回收。更细的共享、写时复制和淘汰见[服务专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)。

### 拆两台机器后，第一枚词元什么时候能交出去？

只看第二轮，另做一张小时间表。把上面那段历史当成已经在预填端就绪。现在假设这套服务在**解码端**才给用户第一个词；先猜拆开以后会不会反而慢。

<form class="rag-reel" id="handoff" tabindex="-1" aria-labelledby="handoff-title">
<div class="rag-toolbar">
<strong id="handoff-title">少排八毫秒，够不够付交接费？</strong>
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
<figure class="diagram" id="handoff-full" title="少排八毫秒，够不够付交接费？"><img src="assets/diagrams/handoff.svg" width="500" height="420" alt="灰色是排队，蓝色是预填，橙色是传状态，紫色是解码端首步。各段暂不重叠，数值是另一组自拟时间。" /></figure>
<p><strong>从提交数到交回第一个词</strong>灰色是排队，蓝色是预填，橙色是传状态，紫色是解码端首步。各段暂不重叠，数值是另一组自拟时间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="handoff-1" title="1 / 4　同一台机器排得久"><img src="assets/diagrams/handoff-1.svg" width="500" height="420" alt="先排 10，算新后缀 4，再做首步 2。总共 16 毫秒，没有跨机交接。" /></figure>
<p><strong>同一台机器排得久</strong>先排 10，算新后缀 4，再做首步 2。总共 16 毫秒，没有跨机交接。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="handoff-2" title="2 / 4　分开后只等两毫秒"><img src="assets/diagrams/handoff-2.svg" width="500" height="420" alt="预填端排 2，工作 4，到第 6 毫秒就做好了。现在右边还拿不到这份状态，别在这里停表。" /></figure>
<p><strong>分开后只等两毫秒</strong>预填端排 2，工作 4，到第 6 毫秒就做好了。现在右边还拿不到这份状态，别在这里停表。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="handoff-3" title="3 / 4　多出交接和第二条队"><img src="assets/diagrams/handoff-3.svg" width="500" height="420" alt="传 6，到解码端又等 4，首步用 2。合计 18，比原来慢了 2 毫秒。" /></figure>
<p><strong>多出交接和第二条队</strong>传 6，到解码端又等 4，首步用 2。合计 18，比原来慢了 2 毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="handoff-4" title="4 / 4　只把交接缩到一毫秒"><img src="assets/diagrams/handoff-4.svg" width="500" height="420" alt="第二条队和计算耗时都不改，末端移到 13 毫秒。这时省下的排队才多过新增代价。" /></figure>
<p><strong>只把交接缩到一毫秒</strong>第二条队和计算耗时都不改，末端移到 13 毫秒。这时省下的排队才多过新增代价。</p>
</div>
</div>
</form>

有的引擎能在预填端直接取样第一词，交接可能影响的是**下一词的间隔**。还有的会重叠搬运和计算。测首词时间（TTFT）要先说明在哪一端停表；测后续词间隔或整段用时又是另一个问题。[课堂 19:58–21:52 的阶段分离](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=pd)并没有规定所有系统的采样协议。

## 4. 回答越写越长，先查它在等谁

阿岚的助手说“我要查一下函数的调用处”。它应该先停，外面的程序才能查代码，再把结果送回来。如果服务压根没让它停呢？

<form class="rag-reel" id="service-loop" tabindex="-1" aria-labelledby="service-loop-title">
<div class="rag-toolbar">
<strong id="service-loop-title">“去查代码”是文字，还是交接信号？</strong>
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
<figure class="diagram" id="service-loop-full" title="“去查代码”是文字，还是交接信号？"><img src="assets/diagrams/service-loop.svg" width="500" height="420" alt="模型只提出调用，真正检索的是外部程序。两条路径开头都能生成一模一样的请求。" /></figure>
<p><strong>找从模型通向工具的唯一路口</strong>模型只提出调用，真正检索的是外部程序。两条路径开头都能生成一模一样的请求。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="service-loop-1" title="1 / 4　先发出调用"><img src="assets/diagrams/service-loop-1.svg" width="500" height="420" alt="助手生成了查找要求。此刻还没有检索结果；要把这段输出交给识别工具协议的程序。" /></figure>
<p><strong>先发出调用</strong>助手生成了查找要求。此刻还没有检索结果；要把这段输出交给识别工具协议的程序。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="service-loop-2" title="2 / 4　正常路径让出控制"><img src="assets/diagrams/service-loop-2.svg" width="500" height="420" alt="程序识别出调用，结束这一段生成，转给检索工具。只有工具实际接手，结果才有机会回来。" /></figure>
<p><strong>正常路径让出控制</strong>程序识别出调用，结束这一段生成，转给检索工具。只有工具实际接手，结果才有机会回来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="service-loop-3" title="3 / 4　结果作为新输入返回"><img src="assets/diagrams/service-loop-3.svg" width="500" height="420" alt="程序把找到的调用处带回模型，下一轮才有新证据可用。这里多了一轮，但不是在重复原问题。" /></figure>
<p><strong>结果作为新输入返回</strong>程序把找到的调用处带回模型，下一轮才有新证据可用。这里多了一轮，但不是在重复原问题。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="service-loop-4" title="4 / 4　把交接那条边切断"><img src="assets/diagrams/service-loop-4.svg" width="500" height="420" alt="假设停止信号没被处理。控制回到了继续生成，工具旁边没有回传路径。再说十遍“去查”也没有新证据。" /></figure>
<p><strong>把交接那条边切断</strong>假设停止信号没被处理。控制回到了继续生成，工具旁边没有回传路径。再说十遍“去查”也没有新证据。</p>
</div>
</div>
</form>

相似的外观可以有不同根因。先看中间分数有没有 NaN，再看停止原因与工具记录，最后检查缓存的读写范围、初始化和生命周期。要能对照重放，还需固定模型与权重版本、精度、输入与位置、采样状态、批量和内核形状。[课堂 21:52–25:31](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=bugs)里重复词、异常长回答和突然换语言是三段事故叙述，不能用它们做一一对应的故障词典。

<details><summary>十万分之一的故障，十万次就一定遇到一次吗？</summary>

每个机会独立同分布，概率 $p=10^{-5}$，机会数 $N=100\,000$。预期故障数 $Np=1$，但一次都没有的概率是 $(1-p)^N$，所以至少一次的概率是

$$
1-(1-10^{-5})^{100000}\approx63.21\%.
$$

机会究竟是一次请求、一个词元还是一次内核执行，必须先定好。共享同一状态的请求可能一起失败，此时独立性就不成立。

</details>

## 5. 数据就在卡上了，为什么还在等？

终于轮到助手回答。每生成下一词，模型都要用新的**查询**去看历史。请先替 GPU 排个顺序：新查询还在算，旧的键和值能搬吗？注意力还没交结果，接下来的投影能做什么？

<form class="rag-reel" id="ready" tabindex="-1" aria-labelledby="ready-title">
<div class="rag-toolbar">
<strong id="ready-title">先把能搬的搬过来</strong>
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
<figure class="diagram" id="ready-full" title="先把能搬的搬过来"><img src="assets/diagrams/ready.svg" width="500" height="420" alt="蓝色准备新位置，青色搬旧历史，紫色准备输出投影权重。箭头指向使用者，空框表示结果还不存在。" /></figure>
<p><strong>沿箭头找两道汇合点</strong>蓝色准备新位置，青色搬旧历史，紫色准备输出投影权重。箭头指向使用者，空框表示结果还不存在。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ready-1" title="1 / 4　旧记录不依赖这次查询"><img src="assets/diagrams/ready-1.svg" width="500" height="420" alt="QKV 投影和位置旋转还在做，过去的 KV 已经可以开始往近处搬。两条线互不等候。" /></figure>
<p><strong>旧记录不依赖这次查询</strong>QKV 投影和位置旋转还在做，过去的 KV 已经可以开始往近处搬。两条线互不等候。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ready-2" title="2 / 4　还差最后一份输入"><img src="assets/diagrams/ready-2.svg" width="500" height="420" alt="历史先到了也不够。新查询和当前需要的新键值还没齐，不能拿旧查询代替。" /></figure>
<p><strong>还差最后一份输入</strong>历史先到了也不够。新查询和当前需要的新键值还没齐，不能拿旧查询代替。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ready-3" title="3 / 4　注意力开工，投影权重也上路"><img src="assets/diagrams/ready-3.svg" width="500" height="420" alt="两路都到齐才能完成相应的注意力。后面的权重却早已确定，能趁这段时间搬进来。" /></figure>
<p><strong>注意力开工，投影权重也上路</strong>两路都到齐才能完成相应的注意力。后面的权重却早已确定，能趁这段时间搬进来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ready-4" title="4 / 4　第二次汇合才做输出投影"><img src="assets/diagrams/ready-4.svg" width="500" height="420" alt="待投影的结果到了，权重也到了，这一块投影才具备全部输入。提前的是读取，不是凭空产生结果。" /></figure>
<p><strong>第二次汇合才做输出投影</strong>待投影的结果到了，权重也到了，这一块投影才具备全部输入。提前的是读取，不是凭空产生结果。</p>
</div>
</div>
</form>

**谁依赖谁，决定先后；谁占用同一条链路，决定能重叠多少。** 历史 KV 独立于这次新查询，但不能读还没写完的新位置。课堂两次局部放大分别在 [39:03–39:58](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=kv-overlap) 和 [39:58–40:15](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=o-overlap)。

<details><summary>把老的串行方案和两路准备画在一张图上</summary>

<figure class="diagram" id="dependency-overlap" title="两路准备可以并行，消费仍要等输入"><img src="assets/dependency-overlap.svg" width="640" height="330" alt="上排先做 QKV 与旋转再装入历史；下排把这两路分开，两条箭头汇入注意力，再交给输出投影。" /></figure>

这里省去输出权重的搬运，只看第一次汇合。图中箭头表示约束，不是执行时长。

</details>

### 去掉三次启动，和缩短关键路径，是两笔账

普通实现可以让一个内核管一个操作，等这一批都做完再开下一批。先完成的处理器有时只好空着。**Megakernel** 把多个操作纳入同一个 GPU 程序，允许用更细的“这一块已经好了”代替部分整批等待。它不要求把整个服务、甚至整个模型都塞进去。

<form class="rag-reel" id="critical" tabindex="-1" aria-labelledby="critical-title">
<div class="rag-toolbar">
<strong id="critical-title">25 微秒里，哪些空隙能拿回来？</strong>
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
<figure class="diagram" id="critical-full" title="25 微秒里，哪些空隙能拿回来？"><img src="assets/diagrams/critical.svg" width="500" height="420" alt="准备新位置 4、搬旧历史 6、注意力 8、输出投影 3，每次启动 1，单位都是微秒。下面只算这四项，投影权重已备好。" /></figure>
<p><strong>把一次小工作拆成四项</strong>准备新位置 4、搬旧历史 6、注意力 8、输出投影 3，每次启动 1，单位都是微秒。下面只算这四项，投影权重已备好。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="critical-1" title="1 / 4　四次启动，全部排成一行"><img src="assets/diagrams/critical-1.svg" width="500" height="420" alt="四段工作合计 21，加四个灰色启动格，一共 25。先记住最右端的位置。" /></figure>
<p><strong>四次启动，全部排成一行</strong>四段工作合计 21，加四个灰色启动格，一共 25。先记住最右端的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="critical-2" title="2 / 4　一次启动，还是依次做"><img src="assets/diagrams/critical-2.svg" width="500" height="420" alt="只去掉中间三次启动，工作顺序不变。末端退到 22，还没利用准备工作之间的独立性。" /></figure>
<p><strong>一次启动，还是依次做</strong>只去掉中间三次启动，工作顺序不变。末端退到 22，还没利用准备工作之间的独立性。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="critical-3" title="3 / 4　两路准备重叠"><img src="assets/diagrams/critical-3.svg" width="500" height="420" alt="启动后同时开始 4 和 6，等较慢的 6 完成，再做 8 和 3。末端退到 18。" /></figure>
<p><strong>两路准备重叠</strong>启动后同时开始 4 和 6，等较慢的 6 完成，再做 8 和 3。末端退到 18。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="critical-4" title="4 / 4　争带宽可能吃掉好处"><img src="assets/diagrams/critical-4.svg" width="500" height="420" alt="假设重叠时两路分别拖到 7 和 11。现在 1 加 11 加 8 加 3 是 23，甚至不如一次启动后串行做。" /></figure>
<p><strong>争带宽可能吃掉好处</strong>假设重叠时两路分别拖到 7 和 11。现在 1 加 11 加 8 加 3 是 23，甚至不如一次启动后串行做。</p>
</div>
</div>
</form>

从 25 到 18，耗时减少 **28%**，加速比约 **1.389 倍**。吞吐只有在工作量相同、没有别的瓶颈且用时能直接取倒数时才对应约 38.9% 的增幅。不要把局部省下的 7 微秒直接从每个用户的等待里成倍扣除。

<details><summary>为什么用了同一个内核，也可能慢甚至卡死？</summary>

- **可见性**：先写完数据并按正确顺序发布完成信号，消费者看到信号后才能读。计数值正确，不等于读到的数据一定是新的。
- **生命期**：缓冲区交给下一项工作之前，所有依赖原内容的消费者都得结束。预取还要有地方放。
- **活性**：若驻留的线程块全在等一个还没获得执行位置的生产者，等待可以永远不结束。安排依赖，也要安排能推进依赖的资源。
- **资源**：额外的寄存器和共享内存会影响每个 SM 能同时驻留多少工作。若两路争同一条 HBM 通道，理想值 $\max(4,6)$ 不一定能达到。

见[资料里的缓冲页](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=sm-pages)和[四个独立计数器](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=chunk-ready)。编写、调试和移植也花人力；[63:25–64:44 的回答](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=effort-qa)用批量从 16 换到 17 说明专门化成本。

</details>

### 再跨一张卡，能把通信一起藏起来吗？

现在让回答里的一项计算在两张卡上完成。甲卡产出一块数据，乙卡须等它到达才能合并。有一项本地工作不依赖远端，完全可以提前跑。先猜：它需要 4 微秒，够盖住 6 微秒的传输吗？

<form class="rag-reel" id="wire" tabindex="-1" aria-labelledby="wire-title">
<div class="rag-toolbar">
<strong id="wire-title">通信藏进计算，最后还要等多久？</strong>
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
<figure class="diagram" id="wire-full" title="通信藏进计算，最后还要等多久？"><img src="assets/diagrams/wire.svg" width="500" height="420" alt="先用 3 微秒产生数据，传输需 6，独立工作需 4，最终合并需 2。把一次通信整体简化成一段，忽略启动开销。" /></figure>
<p><strong>看最晚到达的那条箭头</strong>先用 3 微秒产生数据，传输需 6，独立工作需 4，最终合并需 2。把一次通信整体简化成一段，忽略启动开销。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wire-1" title="1 / 4　排成串行共十五"><img src="assets/diagrams/wire-1.svg" width="500" height="420" alt="按产生、传输、本地工作、合并的顺序做。串行基线没有利用两项工作的独立性。" /></figure>
<p><strong>排成串行共十五</strong>按产生、传输、本地工作、合并的顺序做。串行基线没有利用两项工作的独立性。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wire-2" title="2 / 4　把本地工作移到传输下方"><img src="assets/diagrams/wire-2.svg" width="500" height="420" alt="两项都从第 3 微秒开始。第 7 微秒本地已经做完，数据在第 9 微秒才到。" /></figure>
<p><strong>把本地工作移到传输下方</strong>两项都从第 3 微秒开始。第 7 微秒本地已经做完，数据在第 9 微秒才到。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wire-3" title="3 / 4　合并还要等两微秒"><img src="assets/diagrams/wire-3.svg" width="500" height="420" alt="空隙在 7 到 9。第 9 微秒才开始合并，第 11 微秒完工。最多盖住了 4 微秒通信。" /></figure>
<p><strong>合并还要等两微秒</strong>空隙在 7 到 9。第 9 微秒才开始合并，第 11 微秒完工。最多盖住了 4 微秒通信。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wire-4" title="4 / 4　链路变慢，尾巴又长出来"><img src="assets/diagrams/wire-4.svg" width="500" height="420" alt="只把传输改成 10，合并推迟到 13，结束在 15。和原来同样多的独立工作，藏不住多出的等待。" /></figure>
<p><strong>链路变慢，尾巴又长出来</strong>只把传输改成 10，合并推迟到 13，结束在 15。和原来同样多的独立工作，藏不住多出的等待。</p>
</div>
</div>
</form>

这不是某次 NCCL 的实测。集合通信还要考虑其他参与者什么时候到、拓扑和同步。局部融合、整模型融合适合的工作不同；**省掉调用边界不等于省掉链路时延**。见[最后一问 69:59–71:28](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=communication-qa)。

## 6. 把模型变小，就可以更快地回答阿岚吗？

试着给同一个助手换一套设计。前后两段一共 20 M 参数，中间一组层 30 M，M 表示百万。这组层要加工四次。你会给它买四套权重，还是让它用同一套？

<form class="rag-reel" id="shared" tabindex="-1" aria-labelledby="shared-title">
<div class="rag-toolbar">
<strong id="shared-title">四次加工，几份权重？</strong>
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
<figure class="diagram" id="shared-full" title="四次加工，几份权重？"><img src="assets/diagrams/shared.svg" width="500" height="420" alt="上面数权重，下面数本次前向。前后段合在一起算 20 M 和 2 单位工作，中间每次 30 M、3 单位。" /></figure>
<p><strong>看清“存了几份”和“经过几次”</strong>上面数权重，下面数本次前向。前后段合在一起算 20 M 和 2 单位工作，中间每次 30 M、3 单位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shared-1" title="1 / 4　只做一次"><img src="assets/diagrams/shared-1.svg" width="500" height="420" alt="一份前后段加一份中间层，合计 50 M。做一次中间变换，总工作量为 5。" /></figure>
<p><strong>只做一次</strong>一份前后段加一份中间层，合计 50 M。做一次中间变换，总工作量为 5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shared-2" title="2 / 4　四层分别学"><img src="assets/diagrams/shared-2.svg" width="500" height="420" alt="中间存四套不同的参数，连前后段共 140 M。四次变换都执行，总工作量为 14。" /></figure>
<p><strong>四层分别学</strong>中间存四套不同的参数，连前后段共 140 M。四次变换都执行，总工作量为 14。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shared-3" title="3 / 4　回到同一套权重"><img src="assets/diagrams/shared-3.svg" width="500" height="420" alt="四个位置改读同一份中间权重，常驻参数回到 50 M；表示仍要按顺序变换四次。" /></figure>
<p><strong>回到同一套权重</strong>四个位置改读同一份中间权重，常驻参数回到 50 M；表示仍要按顺序变换四次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shared-4" title="4 / 4　省的是三份存储"><img src="assets/diagrams/shared-4.svg" width="500" height="420" alt="普通四层与共享四轮都做了 14 单位的工作。共享少存 90 M 参数，却改变了四次变换可以分别学什么。" /></figure>
<p><strong>省的是三份存储</strong>普通四层与共享四轮都做了 14 单位的工作。共享少存 90 M 参数，却改变了四次变换可以分别学什么。</p>
</div>
</div>
</form>

重复的是**一次前向内部的深度**，不是阿岚多发了四轮消息，也不是助手生成四个词。第二次拿到的是第一次加工后的表示，所以即使权重相同，各轮的键值也未必相同。参考[43:29–44:44 的循环图](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=feedback)和[真实小模型的层数](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=loop-block)。

<details><summary>写出通式：哪一项要乘循环次数？</summary>

前后固定参数为 $P_0$，循环块参数为 $P_r$，循环 $r$ 次。忽略注入、投影等额外参数，设前后段的计算为 $F_0$，每次中间变换的计算为 $F_r$：

$$
P_{\rm shared}=P_0+P_r,\qquad P_{\rm separate}=P_0+rP_r,
$$
$$
F_{\rm token}\approx F_0+rF_r.
$$

维度和运算相同时，展开的执行次数可以一样，函数族却不同。共享块未必每次都能留在快存储里；它装不下，就仍可能每轮重新读。各轮 KV 要不要共享又是独立的架构决定，不能因权重共享就擅自共用。

</details>

### 给训练一笔不会变大的预算

换到训练。另作简化，假设**已经把前向、反向及更新都计入**，走一轮每词元花 5 个训练单位，走四轮花 14 个。为了便于心算，数值沿用上图，但不是拿前向 FLOPs 当完整训练费用。总共只有十四亿单位。

<form class="rag-reel" id="coins" tabindex="-1" aria-labelledby="coins-title">
<div class="rag-toolbar">
<strong id="coins-title">同样十四亿，能读多少词元？</strong>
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
<figure class="diagram" id="coins-full" title="同样十四亿，能读多少词元？"><img src="assets/diagrams/coins.svg" width="500" height="420" alt="一份按一百万词元计，预算按百万训练单位计。若参数量都保持 50 M，哪种方案可以保留 280 份数据？" /></figure>
<p><strong>先看每份价格，再看能买几份</strong>一份按一百万词元计，预算按百万训练单位计。若参数量都保持 50 M，哪种方案可以保留 280 份数据？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coins-1" title="1 / 4　一轮可以买二百八十份"><img src="assets/diagrams/coins-1.svg" width="500" height="420" alt="每份花 5，1,400 除以 5 得 280。条形表示用掉的预算，刚好填满。" /></figure>
<p><strong>一轮可以买二百八十份</strong>每份花 5，1,400 除以 5 得 280。条形表示用掉的预算，刚好填满。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coins-2" title="2 / 4　四轮还想读那么多"><img src="assets/diagrams/coins-2.svg" width="500" height="420" alt="每份涨到 14。若仍读 280 份，要花 3,920。超出预算的部分不能说成免费。" /></figure>
<p><strong>四轮还想读那么多</strong>每份涨到 14。若仍读 280 份，要花 3,920。超出预算的部分不能说成免费。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coins-3" title="3 / 4　固定预算，缩短数据条"><img src="assets/diagrams/coins-3.svg" width="500" height="420" alt="保留四轮，把份数改成 100。14 乘 100 回到 1,400，比一轮少看 180 M 词元。" /></figure>
<p><strong>固定预算，缩短数据条</strong>保留四轮，把份数改成 100。14 乘 100 回到 1,400，比一轮少看 180 M 词元。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="coins-4" title="4 / 4　把两个实验名贴对"><img src="assets/diagrams/coins-4.svg" width="500" height="420" alt="同样 1,400 对应 280 M 或 100 M。锁定相同数据就不再等算力，锁定相同算力就不再等数据。" /></figure>
<p><strong>把两个实验名贴对</strong>同样 1,400 对应 280 M 或 100 M。锁定相同数据就不再等算力，锁定相同算力就不再等数据。</p>
</div>
</div>
</form>

真实训练中，并非每次前向都带着同样的反向传播。读[研究组的计算估算](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=train-cost)，再回看[58:36–59:30 两个点的比较](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=same-budget)。不能从同样多训练计算直接推出推理费用相同。

### 容量门槛为什么会造成跳变？

阿岚常回到同一段代码。省下来的模型显存可以留给更多会话，也可能让模型少跨一台机器。再往芯片内部看，**一组权重能不能一直待在很快的存储里**，是另一个门槛。给中间层一块假想的 64 MB 空间看看。

<form class="rag-reel" id="residency" tabindex="-1" aria-labelledby="residency-title">
<div class="rag-toolbar">
<strong id="residency-title">60 MB 的权重，64 MB 怎么会放不下？</strong>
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
<figure class="diagram" id="residency-full" title="60 MB 的权重，64 MB 怎么会放不下？"><img src="assets/diagrams/residency.svg" width="500" height="420" alt="这次用十进制 MB，和前面的 MiB 不同。只算中间块，给它单独一块快存储，假定工作区另占 8 MB。" /></figure>
<p><strong>别忘了运行时的空位</strong>这次用十进制 MB，和前面的 MiB 不同。只算中间块，给它单独一块快存储，假定工作区另占 8 MB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="residency-1" title="1 / 4　只放权重，看似有余"><img src="assets/diagrams/residency-1.svg" width="500" height="420" alt="30 M 个参数，每个 2 字节，占 60 MB。64 减 60 还有 4 MB。" /></figure>
<p><strong>只放权重，看似有余</strong>30 M 个参数，每个 2 字节，占 60 MB。64 减 60 还有 4 MB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="residency-2" title="2 / 4　加上工作区，超了四兆"><img src="assets/diagrams/residency-2.svg" width="500" height="420" alt="还要放 8 MB 临时数据。总共 68，超过边界，不能同时整块常驻。" /></figure>
<p><strong>加上工作区，超了四兆</strong>还要放 8 MB 临时数据。总共 68，超过边界，不能同时整块常驻。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="residency-3" title="3 / 4　试一个更小的循环块"><img src="assets/diagrams/residency-3.svg" width="500" height="420" alt="若改成 28 M 参数，权重是 56 MB，加 8 恰好 64。这里没有给对齐或其他开销留余地。" /></figure>
<p><strong>试一个更小的循环块</strong>若改成 28 M 参数，权重是 56 MB，加 8 恰好 64。这里没有给对齐或其他开销留余地。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="residency-4" title="4 / 4　工作区一变就又越线"><img src="assets/diagrams/residency-4.svg" width="500" height="420" alt="同一份 56 MB 权重，工作区若要 10 MB，合起来 66。容量刚好够只对指定形状成立。" /></figure>
<p><strong>工作区一变就又越线</strong>同一份 56 MB 权重，工作区若要 10 MB，合起来 66。容量刚好够只对指定形状成立。</p>
</div>
</div>
</form>

这是一个假设的门槛，不是某张卡的片上容量。即使放得下，也要验证能不能驻留、有没有带宽竞争、改小后质量如何。讲者在 [61:58–63:25](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=memory-qa) 明说，当时还没把循环块做得足够小，没有展示这种常驻循环大内核的推理加速。

## 7. 反复走同一段，会不会越走越偏？

让阿岚的那道问题每次都提供同一份线索。只跟踪状态里的一个数：上一轮留下一部分，再加 1。先从 0 出发。**每次只加 1，最后一定会停下来吗？**

<form class="rag-reel" id="forcing" tabindex="-1" aria-labelledby="forcing-title">
<div class="rag-toolbar">
<strong id="forcing-title">每一轮都加一，第四轮差多少？</strong>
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
<figure class="diagram" id="forcing-full" title="每一轮都加一，第四轮差多少？"><img src="assets/diagrams/forcing.svg" width="500" height="420" alt="蓝线每轮保留一半，橙线全留，紫线保留 1.2 倍。再各加 1。三条线都从 0 起步。" /></figure>
<p><strong>看保留比例，不看输入大小</strong>蓝线每轮保留一半，橙线全留，紫线保留 1.2 倍。再各加 1。三条线都从 0 起步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="forcing-1" title="1 / 4　第一轮谁都看不出差别"><img src="assets/diagrams/forcing-1.svg" width="500" height="420" alt="原来是 0，乘什么都是 0。加完 1，三个点重合。" /></figure>
<p><strong>第一轮谁都看不出差别</strong>原来是 0，乘什么都是 0。加完 1，三个点重合。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="forcing-2" title="2 / 4　第二轮开始分开"><img src="assets/diagrams/forcing-2.svg" width="500" height="420" alt="同一个 1 分别剩下 0.5、1、1.2，再加 1。三个新点变成 1.5、2、2.2。" /></figure>
<p><strong>第二轮开始分开</strong>同一个 1 分别剩下 0.5、1、1.2，再加 1。三个新点变成 1.5、2、2.2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="forcing-3" title="3 / 4　第三轮追踪旧线索"><img src="assets/diagrams/forcing-3.svg" width="500" height="420" alt="蓝线到 1.75，橙线到 3，紫线到 3.64。前面轮次带进来的那份也在被反复相乘。" /></figure>
<p><strong>第三轮追踪旧线索</strong>蓝线到 1.75，橙线到 3，紫线到 3.64。前面轮次带进来的那份也在被反复相乘。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="forcing-4" title="4 / 4　第四轮最大值已接近最小值的三倍"><img src="assets/diagrams/forcing-4.svg" width="500" height="420" alt="蓝线到 1.875，越来越靠近 2；橙线到 4；紫线到 5.368，还在越长越快。" /></figure>
<p><strong>第四轮最大值已接近最小值的三倍</strong>蓝线到 1.875，越来越靠近 2；橙线到 4；紫线到 5.368，还在越长越快。</p>
</div>
</div>
</form>

把上一轮的状态记成 $x_k$，留下的比例叫 $a$。刚才是 $x_{k+1}=a x_k+1$。**等于 1 是个容易看错的边界**：它自己连乘并不变大，可每轮新加的 1 一次也没被忘掉。取走输入，结果又不同。

<details><summary>把标量换成矩阵：为什么要同时看初值和注入？</summary>

固定矩阵 $A,B$ 和输入 $u$，只研究离散线性代理，不等同于真实网络。此处 $A$ 对应论文带横线的离散量 $\bar A$。反复代入：

$$
\begin{aligned}
x_1&=Ax_0+Bu,\\
x_2&=A^2x_0+ABu+Bu,\\
x_n&=A^nx_0+\sum_{j=0}^{n-1}A^jBu.
\end{aligned}
$$

第一项是初值残留，第二项是历次注入。标量图用 $x_0=0,b=0.5,u=2$。当 $a\ne1$ 时，$x_n=(1-a^n)/(1-a)$；$a=0.5$ 的极限是 2。当 $a=1$ 时，$x_n=n$。没有输入时 $A=I$ 只会保留原值，不能把所有边界情形都说成爆炸。

线性齐次部分最终忘掉任意初值，当且仅当固定有限维离散矩阵的谱半径 $\rho(A)=\max_i|\lambda_i(A)|<1$。在这个条件下，恒定注入会把状态带向 $(I-A)^{-1}Bu$，不一定带到零。

</details>

### 最终会缩小，下一步却能放大八倍

想象状态有上下两格。每步两格各自减半，但下面那格还会把自己原值的八倍送到上面。先放一个 1 在下面，猜第一步最大的数是多少。

<form class="rag-reel" id="transient" tabindex="-1" aria-labelledby="transient-title">
<div class="rag-toolbar">
<strong id="transient-title">两格都减半，怎么冒出一个八？</strong>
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
<figure class="diagram" id="transient-full" title="两格都减半，怎么冒出一个八？"><img src="assets/diagrams/transient.svg" width="500" height="420" alt="上排除了自身减半，还收下旧下排的 8 倍。下排只有自身减半。两排同时更新，不能先改下排再读它。" /></figure>
<p><strong>注意从下排斜着上去的箭头</strong>上排除了自身减半，还收下旧下排的 8 倍。下排只有自身减半。两排同时更新，不能先改下排再读它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="transient-1" title="1 / 4　起点是零和一"><img src="assets/diagrams/transient-1.svg" width="500" height="420" alt="最长条长度为 1。下排这一个单位还没传上去；斜线标出即将发生的传递。" /></figure>
<p><strong>起点是零和一</strong>最长条长度为 1。下排这一个单位还没传上去；斜线标出即将发生的传递。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="transient-2" title="2 / 4　一步以后"><img src="assets/diagrams/transient-2.svg" width="500" height="420" alt="上排变成 8，下排变成 0.5。最大的数从 1 跳到 8，明明两个自己传给自己的系数都是 0.5。" /></figure>
<p><strong>一步以后</strong>上排变成 8，下排变成 0.5。最大的数从 1 跳到 8，明明两个自己传给自己的系数都是 0.5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="transient-3" title="3 / 4　第二步并不马上回落"><img src="assets/diagrams/transient-3.svg" width="500" height="420" alt="上排自己留下 4，又收到 8 乘 0.5，也就是 4。合起来还是 8。下排剩 0.25。" /></figure>
<p><strong>第二步并不马上回落</strong>上排自己留下 4，又收到 8 乘 0.5，也就是 4。合起来还是 8。下排剩 0.25。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="transient-4" title="4 / 4　再往后才看见衰减"><img src="assets/diagrams/transient-4.svg" width="500" height="420" alt="到第八步，上排是 0.5，下排是 1/256。长期判断没错，拿它预测头两步却会失手。" /></figure>
<p><strong>再往后才看见衰减</strong>到第八步，上排是 0.5，下排是 1/256。长期判断没错，拿它预测头两步却会失手。</p>
</div>
</div>
</form>

<details><summary>谱半径、矩阵范数、负对角为什么不能混说？</summary>

上图的更新为

$$
A=\begin{bmatrix}0.5&8\\0&0.5\end{bmatrix},\qquad x_0=\begin{bmatrix}0\\1\end{bmatrix}.
$$

三角矩阵的两个特征值都是 0.5，谱半径为 0.5。无穷范数是最大绝对行和，$\lVert A\rVert_\infty=8.5$。谱范数则是最大奇异值；这个矩阵仅作用到单位向量 $(0,1)^\top$ 上，二范数就已大于 8。一般不能把谱半径当作范数。对这个非正规矩阵，$n\ge1$ 时上格是 $8n(1/2)^{n-1}$，下格是 $(1/2)^n$，最终都趋于零。

**负号也不是离散稳定的判据。** 直接把 −2 当每轮乘子，四次就是 16。若 −2 是连续方程 $\dot x=-2x$ 的系数，取正步长 $\Delta$，离散乘子才是 $\exp(-2\Delta)$，在 0 和 1 之间。[资料给出 Parcae 实际采用的步长和映射。](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=parcae-decay)

</details>

### 把拿走的那一项放回来

刚才为了看清一条路，把复杂的注意力和前馈运算都暂时拿开了。假如旧状态只留一半，另一条支路却又写回原来数值的四分之三呢？

<form class="rag-reel" id="nonlinear" tabindex="-1" aria-labelledby="nonlinear-title">
<div class="rag-toolbar">
<strong id="nonlinear-title">控制住一条路，不等于控制住总和</strong>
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
<figure class="diagram" id="nonlinear-full" title="控制住一条路，不等于控制住总和"><img src="assets/diagrams/nonlinear.svg" width="500" height="420" alt="起点取 1。青色保留一半，橙色补回四分之三。为看清反例，拿一个线性函数代替其余分支；没有外部注入。" /></figure>
<p><strong>两支都从同一个旧值出发</strong>起点取 1。青色保留一半，橙色补回四分之三。为看清反例，拿一个线性函数代替其余分支；没有外部注入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="nonlinear-1" title="1 / 4　第一步已经超过一"><img src="assets/diagrams/nonlinear-1.svg" width="500" height="420" alt="旧值 1 分出 0.5 和 0.75。相加得到 1.25，而不是把两支相乘。" /></figure>
<p><strong>第一步已经超过一</strong>旧值 1 分出 0.5 和 0.75。相加得到 1.25，而不是把两支相乘。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="nonlinear-2" title="2 / 4　第二步继续放大"><img src="assets/diagrams/nonlinear-2.svg" width="500" height="420" alt="旧值换成 1.25。合并后是 1.5625。若完全去掉橙色支路，第二步本来只剩 0.25。" /></figure>
<p><strong>第二步继续放大</strong>旧值换成 1.25。合并后是 1.5625。若完全去掉橙色支路，第二步本来只剩 0.25。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="nonlinear-3" title="3 / 4　第三步靠近二"><img src="assets/diagrams/nonlinear-3.svg" width="500" height="420" alt="同样的两次写入，基数却已经变大。合并后等于 1.953125，单独的半衰路径只剩 0.125。" /></figure>
<p><strong>第三步靠近二</strong>同样的两次写入，基数却已经变大。合并后等于 1.953125，单独的半衰路径只剩 0.125。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="nonlinear-4" title="4 / 4　四步以后"><img src="assets/diagrams/nonlinear-4.svg" width="500" height="420" alt="完整更新得到 2.44140625，仅保留一半的对照只剩 0.0625。只看青色支路会下相反的判断。" /></figure>
<p><strong>四步以后</strong>完整更新得到 2.44140625，仅保留一半的对照只剩 0.0625。只看青色支路会下相反的判断。</p>
</div>
</div>
</form>

<details><summary>什么附加条件能推出整个更新收缩？</summary>

设 $x_{k+1}=Ax_k+Bu+g(x_k,u)$。在考虑的区域里，对固定输入 $u$，如果相容的诱导范数满足 $\|A\|\le a$，而 $g$ 对状态的 Lipschitz 常数不超过 $L_g$，则两条轨迹下一步的距离至多是原来的 $a+L_g$ 倍。$a+L_g<1$ 是收缩的充分条件；若要由此断言收敛到唯一不动点，还需映射保持在完备的讨论域内。

图里 $A=0.5$、$g(x)=0.75x$、$Bu=0$，总乘子是 1.25。这是最简单的反例，不是 Parcae 的非线性函数。真实模型里既不能用谱半径直接替代这个范数，也不能凭一次前向的渐近行为保证训练梯度或优化器都稳定。

</details>

[课堂 46:39–53:26](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=system)是在找一种能解释失稳的简化视角。作者还查了输入和训练深度，见[资料里的晚期失败](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=parcae-spike)。

## 8. 回到那句“改成空数组呢？”

阿岚想尽快看到助手有反应。负责系统的人给了三个数：服务“最高快四成”、注意力“快 30%–70%”、H100 “用了 72% 的带宽”。能据此算出她等多少毫秒吗？

| 先问哪一层 | 该看什么 | 不能直接推出什么 |
| --- | --- | --- |
| 请求如何分流 | 同样到达过程、冷热比例和延迟目标下，能持续接多少请求 | [接得更多](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-load)，不等于每人等得同样少 |
| 哪段内核更快 | [注意力局部的对照](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=thunder)，还是整次前向 | 局部加速不能乘到每个阶段 |
| 哪种资源用足了 | 必要搬运字节除以可用带宽，是理想搬运时间 | [带宽利用率](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=memory-limit)不是 FLOPs 利用率或相对加速比 |
| 模型能否更小 | 同质量下的权重、各深度 KV、循环次数、通信与工作区 | [同训练 FLOPs](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=core-flip)不保证推理更便宜 |

就开头给的条件而言，若只剩 4 GiB/s，又无法提前取回，重算赢。换回 16 GiB/s，先比队列，别让阿岚为了找回旧状态在另一台机器前多站 24 毫秒。再往后，就算缓存问题解决了，她仍要等新后缀、工具交接和一词一词的解码。

## 换个条件，先自己选

<details><summary>两个请求都是 4,224 个输入词元。为什么要把它们送去不同的预填资源？</summary>

一条可能只欠 128 个位置，另一条从第 257 格起变了，还欠 3,968 个位置。再看状态在哪台机器、队列、可用显存和服务目标。即使总长度和命中率都相同，也可能分到不同设备。

</details>

<details><summary>历史能提前取，就能在新查询出来之前把注意力算完吗？</summary>

不能。可先取历史，不能用旧查询代替新查询。用到当前位置时也必须等新 KV 写好。反过来，输出投影需要的权重可以在注意力还没结束时搬运。[重走两道汇合点。](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=ready)

</details>

<details><summary>恢复链路恰好达到临界带宽，是否一定优先恢复？如果用户早 40 毫秒打开对话呢？</summary>

不提前时，精确临界值 $500/48$ GiB/s 对应两边都是 50 毫秒。若真提前开始且无争用，提交后只剩 10 毫秒。不能把提前打开页面自动当成预取已经成功。

</details>

<details><summary>25 微秒降到 18 微秒，是省了 28% 的时间，还是吞吐提高了 28%？</summary>

省时 $7/25=28\%$。固定工作量取倒数，速度比 $25/18\approx1.389$。实际吞吐还可能受队列、并发和其他阶段限制。

</details>

<details><summary>共享四次，模型参数和计算都要乘四吗？同训练预算下验证损失更低，能直接替换线上版本吗？</summary>

中间块只存一份，却执行四次，前后段都只算一次。例子里是 50 M 参数和 14 个前向单位。不能直接替换；先对齐回答质量和请求分布，再测首词、词间隔、最大并发、KV、通信及每次回答成本。

</details>

<details><summary>从零开始每轮乘 0.5 再加 1，第四轮和极限各是多少？谱半径小于一能保证每步都缩吗？</summary>

依次为 1、1.5、1.75、1.875，极限 2。改成乘 1 再加 1，第四轮为 4，不再有有限极限。矩阵即使最终衰减也能[暂时放大](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=transient)；若额外支路写回太多，[总更新](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=nonlinear)还可能扩张。

</details>

## 按问题回到课堂

时间按英文字幕的主题起点向下取整。图下时刻是抽样画面，和讲述边界不同；[中文译稿](#/c/stanford-cs336-2026/lec/lec19?v=draft)页末保留空隙与缺词的毫秒定位。

| 讲述区间 | 对应问题 |
| --- | --- |
| 00:00–00:05 | 片头无字幕，首条从 00:05.200 起 |
| 00:05–07:34 | [从训练转向推理，为什么要看全栈？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=start) |
| 07:34–09:38 | [一条请求会去哪里？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=engine) |
| 09:38–13:45 | [用户隔多久回来，有什么关系？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=workloads) |
| 13:45–16:20 | [预填和解码各在等什么？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=request) |
| 16:20–18:02 | [短任务做完，谁能补进来？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=batch) |
| 18:02–19:58 | [共享的是哪段历史？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=prefix) [张量和专家各怎么切？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=parallel) |
| 19:58–21:52 | [为什么两阶段分开？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=pd) |
| 21:52–25:31 | [三个看着像模型变坏的故障](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=bugs) |
| 25:31–29:54 | [卸载、淘汰与预取问答](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=tier) |
| 29:54–31:29 | [一张卡坏了怎么办？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=failure) [百万上下文怎么分？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=long-context) |
| 31:29–34:04 | [冷热请求怎样分路？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=cpd) |
| 34:04–38:23 | [GPU 在哪里闲了下来？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=gaps) |
| 38:23–41:51 | [两处能提前的搬运和带宽数字](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=whole) |
| 41:51–45:38 | [同一组层为什么多走几遍？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=parcae) |
| 45:38–49:44 | [把哪个非线性项暂时拿掉？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=three-terms) |
| 49:44–53:26 | [连乘、输入归一化与损失尖峰](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=powers) |
| 53:26–54:13 | [跟 RDM 和普通 Transformer 分别比什么？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=quality-rdm) |
| 54:13–57:15 | [怎样读不同颜色的曲线？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=iso) |
| 57:15–59:30 | [三轴追问及同预算对照](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=three-axes) |
| 59:30–60:46 | [全栈总结与开放提问](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=thanks) |
| 60:46–63:25 | [现成模型能否循环？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=pretrained-qa) [显存和通信能省吗？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=memory-qa) |
| 63:25–66:17 | [写大内核的代价](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=effort-qa)与[按目标芯片设计模型](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=hardware-qa) |
| 66:17–69:59 | [训练最优与模型上限](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=compute-qa)、[智能体与批处理的分歧](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=workload-qa) |
| 69:59–71:35 | [多 GPU 通信能一起融合吗？](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=communication-qa) 随后致谢 |
| 71:35–71:40 | 末条结束于 71:35.860，此后无字幕 |

## 来源与延伸阅读

- Dan Fu，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/)第 19 讲，2026 年 6 月 3 日。[Stanford Online 单片](https://www.youtube.com/watch?v=9EEm4iMAF5s)英文字幕用于定位讲述与问答，未独立核音。标题、场景、时间表以外的计算示例、反例和图均为编者设计，非课堂测量。
- [编者选读的原始研究](#/c/stanford-cs336-2026/lec/lec19?v=materials)：CPD 与 Preble 的两种路由决定、Hazy Research 的 Llama-1B 执行细节、Parcae 的实际参数化与实验口径。论文版本、图表与研究组实现的定位在资料页底。
- 缓存分页、块共享与原论文实验见[第 10 讲 PagedAttention](#/c/stanford-cs336-2026/lec/lec10?v=materials)。本文用的“两格”递推是离散代理和反例，不是循环模型的完整方程。
