---
source: Percy Liang · Stanford CS336 · Spring 2026 · Lecture 10: Inference
video: Stanford Online · EfM546A79aM · 85:30
license: 进站问答、图解和自拟数值例为本站原创。课程、讲义及引用论文归各自作者。
status: 以字幕时间定位课堂；公式与算例给出假设，未作硬件计时。讲义局部及课堂改口见中文译稿。
---

# 推理：每秒多答了二十多倍，为什么我反而等得更久？

车站的问路助手把 32 位乘客的问题放在一起答。后台每秒吐出的词，从约 **127 个涨到 3,277 个**。小林却说：“屏幕已经打出‘请’，等到‘走’反而比原来慢。”

两边都没看错。如果产品要求**开始出字以后，下一枚最迟 9 毫秒就得跟上**，你会不会同意把批量从 1 调到 32？先在图里找小林。每一轮里，不管周围有多少人，他只能拿到一个新词。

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

<form class="rag-reel" id="dispatch" tabindex="-1" aria-labelledby="dispatch-title">
<div class="rag-toolbar">
<strong id="dispatch-title">把小林放进两种批量</strong>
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
<figure class="diagram" id="dispatch-full" title="把小林放进两种批量"><img src="assets/diagrams/dispatch.svg" width="480" height="400" alt="上面按时间看小林要等多久，下面每格代表一个人这轮拿到的一个词。虚线是 9 毫秒。这里先假定所有人已经读完提示。" /></figure>
<p><strong>同一轮，两个读数</strong>上面按时间看小林要等多久，下面每格代表一个人这轮拿到的一个词。虚线是 9 毫秒。这里先假定所有人已经读完提示。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dispatch-1" title="1 / 3　只答小林"><img src="assets/diagrams/dispatch-1.svg" width="480" height="400" alt="整套权重只给他用。约 7.87 毫秒后，一个人拿到一个词，离 9 毫秒还有余量。" /></figure>
<p><strong>只答小林</strong>整套权重只给他用。约 7.87 毫秒后，一个人拿到一个词，离 9 毫秒还有余量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dispatch-2" title="2 / 3　让其余 31 人也来"><img src="assets/diagrams/dispatch-2.svg" width="480" height="400" alt="同一套权重能一起用，但每个人有自己的历史要读。绿色那一段拉长了，大家都要等这一轮读完。" /></figure>
<p><strong>让其余 31 人也来</strong>同一套权重能一起用，但每个人有自己的历史要读。绿色那一段拉长了，大家都要等这一轮读完。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dispatch-3" title="3 / 3　一起交出 32 个词"><img src="assets/diagrams/dispatch-3.svg" width="480" height="400" alt="约 9.77 毫秒，一起拿到结果。小林仍只有橙框里的一个词。他多等了约 1.89 毫秒，整台机器却一轮交了 32 个。" /></figure>
<p><strong>一起交出 32 个词</strong>约 9.77 毫秒，一起拿到结果。小林仍只有橙框里的一个词。他多等了约 1.89 毫秒，整台机器却一轮交了 32 个。</p>
</div>
</div>
</form>

这是一个故意做小的带宽算例，不是车站测速。先分清**这一轮出了多少词**和**一个人等了多少秒**。后面用同一组数找出最多能同时答多少人，再试试这个人数能不能一直维持。

## 1. “请”已经出来，为什么还没有它的缓存？

把站内规则和小林的问题拼成 512 个词元，简称 token。假设模型最后回答“请走东门”，为了好数，四个字各算一个 token。这里的“词”指一个 token，真实分词器未必这样切。

拿到提示时，512 个位置的输入都知道。每层可以并排处理这些位置，同时遵守因果遮挡，前面不能读后面。这次叫**预填**（prefill）。最后一个位置给出了下一词的分布，从中采到“请”。

<form class="rag-reel" id="reply" tabindex="-1" aria-labelledby="reply-title">
<div class="rag-toolbar">
<strong id="reply-title">数一数，四个字需要再跑几轮？</strong>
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
<figure class="diagram" id="reply-full" title="数一数，四个字需要再跑几轮？"><img src="assets/prefill-decode.svg" width="480" height="400" alt="上排是屏幕上的回答，下排是已经算好并留下的键和值，简称 KV。512 格提示压成一整条。下排总比上排少一个回答词。" /></figure>
<p><strong>谁已经当过输入？</strong>上排是屏幕上的回答，下排是已经算好并留下的键和值，简称 KV。512 格提示压成一整条。下排总比上排少一个回答词。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reply-1" title="1 / 4　预填结束"><img src="assets/diagrams/reply-1.svg" width="480" height="400" alt="规则和问题已经存好。最后位置的分布让我们选出“请”。它是这一轮的结果，还没当过输入，缓存长 512。" /></figure>
<p><strong>预填结束</strong>规则和问题已经存好。最后位置的分布让我们选出“请”。它是这一轮的结果，还没当过输入，缓存长 512。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reply-2" title="2 / 4　把“请”送回去"><img src="assets/diagrams/reply-2.svg" width="480" height="400" alt="以“请”为新输入，算它的 KV，读提示并考虑它自己，选出“走”。现在有 513 个位置的缓存。" /></figure>
<p><strong>把“请”送回去</strong>以“请”为新输入，算它的 KV，读提示并考虑它自己，选出“走”。现在有 513 个位置的缓存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reply-3" title="3 / 4　把“走”送回去"><img src="assets/diagrams/reply-3.svg" width="480" height="400" alt="这次只给“走”算新的 KV。早先的 513 个位置仍能用，更新后长 514，屏幕上又有了“东”。" /></figure>
<p><strong>把“走”送回去</strong>这次只给“走”算新的 KV。早先的 513 个位置仍能用，更新后长 514，屏幕上又有了“东”。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="reply-4" title="4 / 4　把“东”送回去"><img src="assets/diagrams/reply-4.svg" width="480" height="400" alt="缓存长 515，刚选出“门”。若约定到四个词就停，不用再为“门”做一次前向。若还要预测结束符，就还得走一步。" /></figure>
<p><strong>把“东”送回去</strong>缓存长 515，刚选出“门”。若约定到四个词就停，不用再为“门”做一次前向。若还要预测结束符，就还得走一步。</p>
</div>
</div>
</form>

后面每一轮叫**解码**（decode）。所以只要求四个输出，不另求结束符时，答案是一次预填加三次解码。**从某个位置的结果里采出一个词，和把这个词算进缓存，是相邻的两步。** 这也决定了需要在什么时候为它找新位置。[看课堂 20:27–25:22 的两种生成图](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=prefill) · [试着在最后一格用完时再写一次](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=extend)。

### 既然旧位置不变，为什么还得读？

过去的位置不知道右边会追加什么。在模型、位置和因果计算规则固定时，旧位置每层算出的**键**和**值**都能留用。键供新的问题去匹配，值是匹配后取走的信息。轮到“走”去预测方向时，它要问的问题和刚才不同，旧的查询、旧的分数都不能替它回答。双向可见或改写提示中间一段，就不能照搬这个复用理由。

<details>
<summary>不用缓存，究竟多算了哪些格？从三次方数回二次方</summary>

只看一个头的稠密因果注意力。长度为 n 的完整前向，允许的查询、键位置对有 $C(n)=n(n+1)/2$ 个。缓存不需要保存这张三角表，只要保留键和值。

- 本例预填有 131,328 对。接下来只算三行，分别有 513、514、515 对，共 1,542 对。合计 **132,870 对**。
- 如果每次都把已有前缀从头算到尾，要把 $C(512)$、$C(513)$、$C(514)$、$C(515)$ 全部相加，合计 **528,394 对**。同一片三角区域被画了好几遍。

设提示长 $P$，要 $G$ 个输出，$G\ge 1$，不额外生成结束符。用缓存和从头重算这两种做法，各自累计比较的位置对数量是

$$
\begin{aligned}
C_{\rm cache}&=C(P)+\sum_{j=1}^{G-1}(P+j)=C(P+G-1),\\
C_{\rm redo}&=\sum_{j=0}^{G-1} C(P+j).
\end{aligned}
$$

固定模型维度时，前者主项可写作 $O(P^2+PG+G^2)$。固定短提示，后者对输出长度是三次量级。缓存后**一步**随当前历史线性增长，不代表生成**整段**也只随长度线性增长。这里数的是可见位置对，不是实现实际发出的 GPU 指令，也没计投影和 MLP。

</details>

## 2. 打出“请”之前的 300 毫秒，算给谁？

换到乘客一侧。假设另一次请求从提交起，在第 300、340、420、460 毫秒收到“请、走、东、门”。这是自拟的**客户端记录**，包括软件与等待，不是把上图的硬件估算连乘。先猜：说“平均 53 毫秒一个”能解释那一下卡顿吗？

<form class="rag-reel" id="ticket-clock" tabindex="-1" aria-labelledby="ticket-clock-title">
<div class="rag-toolbar">
<strong id="ticket-clock-title">同一条回答，切出三段不同的等待</strong>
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
<figure class="diagram" id="ticket-clock-full" title="同一条回答，切出三段不同的等待"><img src="assets/diagrams/ticket-clock.svg" width="480" height="400" alt="上面保留从提交到收完的整段，下面把开始出字后的 160 毫秒放大。两把尺的比例不同，颜色标出各段。" /></figure>
<p><strong>先找到时钟起点</strong>上面保留从提交到收完的整段，下面把开始出字后的 160 毫秒放大。两把尺的比例不同，颜色标出各段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ticket-clock-1" title="1 / 4　首个词前"><img src="assets/diagrams/ticket-clock-1.svg" width="480" height="400" alt="从 0 到“请”的 300 毫秒是 TTFT。排队、分词、预填、采样和传输都可能在里面，不能只看解码一轮。" /></figure>
<p><strong>首个词前</strong>从 0 到“请”的 300 毫秒是 TTFT。排队、分词、预填、采样和传输都可能在里面，不能只看解码一轮。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ticket-clock-2" title="2 / 4　横着量相邻间隔"><img src="assets/diagrams/ticket-clock-2.svg" width="480" height="400" alt="“请”到“走”40 毫秒，“走”到“东”80 毫秒，“东”到“门”40 毫秒。这三个间隔就是这条请求的三个 ITL。" /></figure>
<p><strong>横着量相邻间隔</strong>“请”到“走”40 毫秒，“走”到“东”80 毫秒，“东”到“门”40 毫秒。这三个间隔就是这条请求的三个 ITL。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ticket-clock-3" title="3 / 4　把三个间隔摊平"><img src="assets/diagrams/ticket-clock-3.svg" width="480" height="400" alt="160 毫秒除以 3，平均约 53.33 毫秒，叫这里的 TPOT。橙色的 80 毫秒才是小林感觉停顿最明显的那一次。" /></figure>
<p><strong>把三个间隔摊平</strong>160 毫秒除以 3，平均约 53.33 毫秒，叫这里的 TPOT。橙色的 80 毫秒才是小林感觉停顿最明显的那一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ticket-clock-4" title="4 / 4　把第一段接回去"><img src="assets/diagrams/ticket-clock-4.svg" width="480" height="400" alt="300 加上后面三个间隔，最后是 460 毫秒。若把这段总时间除以四个输出，得到 115 毫秒，问的已经是另一个问题。" /></figure>
<p><strong>把第一段接回去</strong>300 加上后面三个间隔，最后是 460 毫秒。若把这段总时间除以四个输出，得到 115 毫秒，问的已经是另一个问题。</p>
</div>
</div>
</form>

**首词等待**看首次响应；**相邻间隔**看每一次出字；**总吞吐**数的是指定观察窗里所有人实际拿到的输出，除以窗口时长。只看最后一个数，甚至看不出有没有一位乘客一直没等到回答。[回到课堂 05:02–07:06](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=metrics) · [对比论文 §6.1 的分母](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=metric)。

<details>
<summary>正式定义、只输出一个词的情形，以及怎样报尾延迟</summary>

记 $a$ 为请求到达时刻，$t_j$ 为第 $j$ 枚响应到达同一观察点的时刻，共 $G$ 枚。这里的 TPOT 排除首枚。

$$
\begin{aligned}
\mathrm{TTFT}&=t_1-a,\\
\mathrm{ITL}_j&=t_j-t_{j-1}\quad(2\le j\le G),\\
\mathrm{TPOT}&=(t_G-t_1)/(G-1)\quad(G>1),\\
t_G-a&=\mathrm{TTFT}+(G-1)\,\mathrm{TPOT}\quad(G>1).
\end{aligned}
$$

只输出一个词时，完整响应时间就是 TTFT，根本没有相邻间隔，TPOT 不适用，不填 0。

- TTFT 和每请求 TPOT 各以请求为单位；把所有 ITL 放到一起统计时，长回答会贡献更多间隔。分别给出 p50、p95、p99，注明单位、样本数与窗口。
- 把超时、失败、拒绝、取消和窗口结束时仍未完成的请求另列。只算跑完的快请求，会把排队最久的人从结果里删掉。
- 到达率不等于完成率。输入 token/s、输出 token/s、完成请求/s 也不能混算。长提示可能阻塞别人的解码，长回答可能长期占用缓存，让后来的人迟迟拿不到第一枚。见[服务与排队专题](#/c/stanford-cs336-2026/lec/ext10?v=notes)。

</details>

## 3. 加三位乘客，哪张表只用拿一次？

假设小林要去东门，另一位问的是西门。两人的**前馈层**用同一套权重处理各自的输入，所以可以把行拼在一起算。可要是小林的**注意力**去读另一个人的路线，答案就串了。先假设各人的历史不同，没有共享前缀。

<form class="rag-reel" id="share-work" tabindex="-1" aria-labelledby="share-work-title">
<div class="rag-toolbar">
<strong id="share-work-title">一张公用表，四份私人记录</strong>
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
<figure class="diagram" id="share-work-full" title="一张公用表，四份私人记录"><img src="assets/diagrams/share-work.svg" width="480" height="400" alt="紫色是前馈层的同一张表，绿色是各人要读的历史。图中按理想情况数一轮要拿几份，不表示大小相等。" /></figure>
<p><strong>先遮住下面那一排</strong>紫色是前馈层的同一张表，绿色是各人要读的历史。图中按理想情况数一轮要拿几份，不表示大小相等。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="share-work-1" title="1 / 4　一个新输入"><img src="assets/diagrams/share-work-1.svg" width="480" height="400" alt="小林算一行，要一张权重表和自己的一段历史。看起来两者都只读一份，暂时看不出区别。" /></figure>
<p><strong>一个新输入</strong>小林算一行，要一张权重表和自己的一段历史。看起来两者都只读一份，暂时看不出区别。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="share-work-2" title="2 / 4　再来一人"><img src="assets/diagrams/share-work-2.svg" width="480" height="400" alt="第二条输入也连到同一张紫表，却要去另一份绿记录。能共用模型，不代表能互看历史。" /></figure>
<p><strong>再来一人</strong>第二条输入也连到同一张紫表，却要去另一份绿记录。能共用模型，不代表能互看历史。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="share-work-3" title="3 / 4　变成四人"><img src="assets/diagrams/share-work-3.svg" width="480" height="400" alt="四行都要用这张表；在理想读法里，权重只拿一次。下面却有四段不同的 KV，读量跟人数一起长。" /></figure>
<p><strong>变成四人</strong>四行都要用这张表；在理想读法里，权重只拿一次。下面却有四段不同的 KV，读量跟人数一起长。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="share-work-4" title="4 / 4　换成一条已知的四词提示"><img src="assets/diagrams/share-work-4.svg" width="480" height="400" alt="前馈层仍能接四行，注意力却可以让后面的位置读前面的那段历史。图中下排现在属于同一个人，不再是四份互不相干的记录。" /></figure>
<p><strong>换成一条已知的四词提示</strong>前馈层仍能接四行，注意力却可以让后面的位置读前面的那段历史。图中下排现在属于同一个人，不再是四份互不相干的记录。</p>
</div>
</div>
</form>

问一份数据拿来以后能干多少活，正式叫**算术强度**：运算次数除以读写字节数。强度低时，算术单元可能在等数据。把前馈层要处理的行数做大，就有机会让读入的权重多干活。预填能靠一人交来的长提示，逐词生成通常只能靠并发的许多人。[课堂 25:22–29:18](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=mlp-reuse)。

<details>
<summary>从一个矩阵乘到有门的 MLP：为什么近似是 B 乘 T？</summary>

$B$ 是序列数，$T$ 是**本次处理的查询位置数**，$D$ 是模型宽度，$F$ 是前馈层中间宽度。先算每条一行的 $[B,D]$ 乘 $[D,F]$。一次乘加算两次操作，BF16 每数两字节，假定各输入只读一次、结果写一次。

$$
I=\frac{2BDF}{2BD+2DF+2BF}=\frac{BDF}{BD+DF+BF}.
$$

若三边一样长，边长为 $n$，得到 $n/3$。若 $B\ll D,F$，分母由权重那项主导，才有 $I\approx B$。当 B 增大到与另外两边可比，不能继续用这个近似。

有门的 MLP 把输入读一次，三张投影表各读一次，上投影和门各写一次，输出再写一次，按讲义的简化计数：

$$
\begin{aligned}
F_{\rm mlp}&=6BTDF,\\
Q_{\rm mlp}&=4BTD+4BTF+6DF,\\
I_{\rm mlp}&=F_{\rm mlp}/Q_{\rm mlp}\approx BT\quad(BT\ll D,F).
\end{aligned}
$$

没有逐笔计入未融合时对中间激活的重读、工作区、门控的逐元素计算和片上缓存行为。不能把上式当成测得的 HBM 流量。H100 的例子用标称 989 TFLOP/s 除以 3.35 TB/s 得约 295.22 FLOPs/byte，比较的是算力和搬运能力，不是保证批量一过 295 就跑满。[看 14:22–18:46 的热身](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=thin-limit) · [复习资源账本](#/c/stanford-cs336-2026/lec/ext04?v=notes)。

</details>

### 对注意力来说，四个新位置和四个新用户差在哪儿？

把 512 个位置缩成 4 个来数。只看一个头，行是查询，列是键。假如四个位置都已知，同一列能被多行比较；换成逐词生成，每段历史这次只接到一行查询。把人数翻倍，查询多了一行，另一个人那整段历史也来了。

<form class="rag-reel" id="pairs" tabindex="-1" aria-labelledby="pairs-title">
<div class="rag-toolbar">
<strong id="pairs-title">把一行查询放回方格里</strong>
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
<figure class="diagram" id="pairs-full" title="把一行查询放回方格里"><img src="assets/diagrams/pairs.svg" width="480" height="400" alt="上图是同段提示上的多个查询，下图是两条独立请求。着色是允许比较的位置，不是显存中的得分表。" /></figure>
<p><strong>同样的四列，有几行来用？</strong>上图是同段提示上的多个查询，下图是两条独立请求。着色是允许比较的位置，不是显存中的得分表。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pairs-1" title="1 / 3　预填有四行"><img src="assets/diagrams/pairs-1.svg" width="480" height="400" alt="四个位置已知，因果遮挡后，第一行看一格，第二行两格，一直到四格，一共十对。第一列有四次被使用的机会。" /></figure>
<p><strong>预填有四行</strong>四个位置已知，因果遮挡后，第一行看一格，第二行两格，一直到四格，一共十对。第一列有四次被使用的机会。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pairs-2" title="2 / 3　解码只算新的一行"><img src="assets/diagrams/pairs-2.svg" width="480" height="400" alt="这一次让键的总数仍是四个，包含当前格。旧三行已经算过，不重做。四份记录各只跟这一个新查询比较。" /></figure>
<p><strong>解码只算新的一行</strong>这一次让键的总数仍是四个，包含当前格。旧三行已经算过，不重做。四份记录各只跟这一个新查询比较。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pairs-3" title="3 / 3　多一位乘客"><img src="assets/diagrams/pairs-3.svg" width="480" height="400" alt="两条请求各有自己的四个位置。现在是八对，所需的键值也翻倍；蓝框外不存在跨乘客的比较。" /></figure>
<p><strong>多一位乘客</strong>两条请求各有自己的四个位置。现在是八对，所需的键值也翻倍；蓝框外不存在跨乘客的比较。</p>
</div>
</div>
</form>

**把一份数据反复用，和多拿几份不同数据，各用一次，是两回事。** 多条请求未必能提升这一项的算术强度，但仍可能填满空闲的执行单元，摊薄启动开销，改善实际吞吐。[课堂 29:18–35:07 的四格对照](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=four-cases)。

<details>
<summary>普通多头的强度推导：为什么 B 约掉，S 却留着？</summary>

这里 $S$ 按当前可访问的键位置总数计，$T$ 是本轮查询数。使用普通多头、各头合计宽度 $D$，按完整矩形计矩阵乘，忽略三角遮挡节省、softmax 辅助计算和把分数表写回显存。图数的是合法格，下面是讲义用的矩形近似，别把十格当十六格。

$$
\begin{aligned}
F_{\rm attn}&\approx 4BSTD,\\
Q_{\rm attn}&\approx 4BD(S+T),\\
I_{\rm attn}&\approx ST/(S+T).
\end{aligned}
$$

Q 和输出共占 $4BTD$ 字节，K 和 V 共占 $4BSD$ 字节。独立请求使两笔和运算量都正比于 B。预填时 $T=S$，强度约 $S/2$；逐词时 $T=1$，约 $S/(S+1)$，不到 1。即便 $S=512$，前者也只有 256，不能从“预填”这个名字推出一定受计算限制。

这是假定输入输出理想读写的模型。片上容量有限，FlashAttention 分块仍可能重读。GQA 会改变 KV 总宽度和重用机会，不能照搬普通多头的结果。[第 6 讲](#/c/stanford-cs336-2026/lec/lec06?v=notes)与[分块注意力专题](#/c/stanford-cs336-2026/lec/ext05?v=notes)讨论这两层区别。

</details>

## 4. 为什么正好放得下的批量，下一步就可能失败？

回到 512 词的乘客。假设模型有 32 层，每层留 8 组键和值。每组是 128 个键分量和 128 个值分量，每个数 2 字节。合起来，一个位置要留 **128 KiB**，512 个位置就是 **64 MiB**。这份账到回答结束才可以完全放下。

<form class="rag-reel" id="kv-heads" tabindex="-1" aria-labelledby="kv-heads-title">
<div class="rag-toolbar">
<strong id="kv-heads-title">查询头没少，少的是哪几份记录？</strong>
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
<figure class="diagram" id="kv-heads-full" title="查询头没少，少的是哪几份记录？"><img src="assets/diagrams/kv-heads.svg" width="480" height="400" alt="每个小圆点是一个查询头，小方格是一套 KV。对照上下两行：相同的 32 个查询，可以对应 32 套，也可以每 4 个共用一套。" /></figure>
<p><strong>32 个问题要几套记录？</strong>每个小圆点是一个查询头，小方格是一套 KV。对照上下两行：相同的 32 个查询，可以对应 32 套，也可以每 4 个共用一套。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-heads-1" title="1 / 3　先给一个位置算一组"><img src="assets/diagrams/kv-heads-1.svg" width="480" height="400" alt="每层一组 K、V，各有 128 个两字节的数。合上 32 层，一组跨层 16 KiB。方格现在只填亮第一组。" /></figure>
<p><strong>先给一个位置算一组</strong>每层一组 K、V，各有 128 个两字节的数。合上 32 层，一组跨层 16 KiB。方格现在只填亮第一组。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-heads-2" title="2 / 3　每个头一套"><img src="assets/diagrams/kv-heads-2.svg" width="480" height="400" alt="32 套各 16 KiB，一个位置占 512 KiB。保留 512 个位置，一人要 256 MiB。" /></figure>
<p><strong>每个头一套</strong>32 套各 16 KiB，一个位置占 512 KiB。保留 512 个位置，一人要 256 MiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-heads-3" title="3 / 3　每四个头共用一套"><img src="assets/diagrams/kv-heads-3.svg" width="480" height="400" alt="32 个查询保留，下面的方格减为 8 个。一个位置 128 KiB，512 个合计 64 MiB。四个头仍可各自分配不同权重。" /></figure>
<p><strong>每四个头共用一套</strong>32 个查询保留，下面的方格减为 8 个。一个位置 128 KiB，512 个合计 64 MiB。四个头仍可各自分配不同权重。</p>
</div>
</div>
</form>

这就是**分组查询**（GQA）。课堂改口后的 K 是组数，G 是每组几个查询头；这里 K 为 8，G 为 4。减到一组就是 MQA；每头独立是 MHA。缓存少到四分之一，不表示整机快四倍，更不能把一个已经训练好的多头模型随手删掉四分之三的记录。[18:46–20:27 的符号更正](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=group-question) · [46:56–51:33 的速度和质量对照](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=gqa-same)。

假设问路记录越来越长，每人有 4,096 个位置。权重、运行时和工作区另外扣清，给 KV 留 12 GiB。每人占 512 MiB，那就可以接 24 人，对吗？

<form class="rag-reel" id="room" tabindex="-1" aria-labelledby="room-title">
<div class="rag-toolbar">
<strong id="room-title">先给下一格找地方</strong>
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
<figure class="diagram" id="room-full" title="先给下一格找地方"><img src="assets/diagrams/room.svg" width="480" height="400" alt="大格每格代表一条 4,096 词记录，占 512 MiB。下面的细条把最后一份空间放大，检查下轮增长。这里先不算分页取整。" /></figure>
<p><strong>现在能装下，和接下来能写</strong>大格每格代表一条 4,096 词记录，占 512 MiB。下面的细条把最后一份空间放大，检查下轮增长。这里先不算分页取整。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="room-1" title="1 / 4　二十条独立记录"><img src="assets/diagrams/room-1.svg" width="480" height="400" alt="每人半 GiB，二十人用 10 GiB，还剩 2 GiB。若换回 32 个 KV 头，光这二十条就要 40 GiB。" /></figure>
<p><strong>二十条独立记录</strong>每人半 GiB，二十人用 10 GiB，还剩 2 GiB。若换回 32 个 KV 头，光这二十条就要 40 GiB。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="room-2" title="2 / 4　二十四人刚好装满"><img src="assets/diagrams/room-2.svg" width="480" height="400" alt="24 份都是半 GiB，12 GiB 全部用完。每人都还等着写下一个位置，原来标成空闲的大格已一格不剩。" /></figure>
<p><strong>二十四人刚好装满</strong>24 份都是半 GiB，12 GiB 全部用完。每人都还等着写下一个位置，原来标成空闲的大格已一格不剩。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="room-3" title="3 / 4　每人再加一格"><img src="assets/diagrams/room-3.svg" width="480" height="400" alt="24 份新 KV 各占 128 KiB，共 3 MiB。放大的是额外需求，不是池内本来就有的空位。没有人退出，就放不下。" /></figure>
<p><strong>每人再加一格</strong>24 份新 KV 各占 128 KiB，共 3 MiB。放大的是额外需求，不是池内本来就有的空位。没有人退出，就放不下。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="room-4" title="4 / 4　留出一个人的空间"><img src="assets/diagrams/room-4.svg" width="480" height="400" alt="改接 23 人，多留 512 MiB。下一轮 23 份共需 2.875 MiB，载荷有空间增长；这仍不保证跑到任意长度。" /></figure>
<p><strong>留出一个人的空间</strong>改接 23 人，多留 512 MiB。下一轮 23 份共需 2.875 MiB，载荷有空间增长；这仍不保证跑到任意长度。</p>
</div>
</div>
</form>

<details>
<summary>不等长、共用前缀、按整块分配，各该数哪些字节？</summary>

设有 $L$ 层，$H_{kv}$ 个 KV 头，每头宽 $d$，每元素 $b$ 字节。整套缓存用同一种形状和精度，每个位置的跨层载荷是

$$
k=2LH_{kv}db=2\times32\times8\times128\times2=131{,}072\ \mathrm{bytes}.
$$

最前面的 2 是键和值，末尾的 2 是每个数的字节。请求 $i$ 有 $s_i$ 个缓存位置，逻辑载荷是 $k\sum_i s_i$。互不共享、每块 $m$ 个位置时，按整块分配的载荷变为 $km\sum_i\lceil s_i/m\rceil$。共享时改数**唯一物理块**。对齐、页表、量化参数和工作区另计。下一轮碰到块边界时，即使只多一个位置也可能需要一整块。[论文 §4.2 的寻址过程](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=address)。

</details>

## 5. 小林的 9 毫秒，最多够几个人用？

现在把问题限定得很窄：所有人各有 **512 个已缓存位置**，新输入已备好，一起做一轮普通解码。假设每轮读 8 GiB 权重一次，每人读自己的旧缓存 64 MiB，带宽是每秒 1,024 GiB。忽略本轮新 KV 的小笔写入、其他访存、计算和通信。8 GiB 是自设读量，不是上面几个头数就能推出来的参数量。

9 毫秒能读 9.216 GiB。先扣掉 8 GiB 权重，余额 1.216 GiB。**每人占十六分之一 GiB**，能买下 19.456 份；只能选整数，所以最多 19 人。现在让他们多走几轮，试试 19 这个答案什么时候坏掉。

<form class="rag-reel" id="admission" tabindex="-1" aria-labelledby="admission-title">
<div class="rag-toolbar">
<strong id="admission-title">批量不动，为什么下一轮越线了？</strong>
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
<figure class="diagram" id="admission-full" title="批量不动，为什么下一轮越线了？"><img src="assets/diagrams/admission.svg" width="480" height="400" alt="上面是每轮固定的权重和留给历史的余额。下方只放大 9,400 个位置以后的用量，右边竖线是上限。缓存长度指本轮开始前的长度。" /></figure>
<p><strong>把最后一点余额放大</strong>上面是每轮固定的权重和留给历史的余额。下方只放大 9,400 个位置以后的用量，右边竖线是上限。缓存长度指本轮开始前的长度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="admission-1" title="1 / 4　十九条，每条 512"><img src="assets/diagrams/admission-1.svg" width="480" height="400" alt="历史合计 1.1875 GiB，约 8.972 毫秒。还能再加一条吗？二十条需要 1.25 GiB 历史，已经不够。" /></figure>
<p><strong>十九条，每条 512</strong>历史合计 1.1875 GiB，约 8.972 毫秒。还能再加一条吗？二十条需要 1.25 GiB 历史，已经不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="admission-2" title="2 / 4　同样十九条，长到 524"><img src="assets/diagrams/admission-2.svg" width="480" height="400" alt="把每一条都加长 12 格，合计 9,956 个历史位置。预算在权重之外最多容纳 9,961 个完整位置，只剩 5 个名额。" /></figure>
<p><strong>同样十九条，长到 524</strong>把每一条都加长 12 格，合计 9,956 个历史位置。预算在权重之外最多容纳 9,961 个完整位置，只剩 5 个名额。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="admission-3" title="3 / 4　下一轮开始前有 525"><img src="assets/diagrams/admission-3.svg" width="480" height="400" alt="上轮每人各增加一个，来到 9,975 个位置，超出 14 个完整位置。没多接一个人，仍然突破了 9 毫秒。" /></figure>
<p><strong>下一轮开始前有 525</strong>上轮每人各增加一个，来到 9,975 个位置，超出 14 个完整位置。没多接一个人，仍然突破了 9 毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="admission-4" title="4 / 4　若一条刚好完成"><img src="assets/diagrams/admission-4.svg" width="480" height="400" alt="在开始读之前让完成的一条退出，余下 18 条各 525 个位置，共 9,450 个，读量又落回预算内。没完成的人不能凭空消失。" /></figure>
<p><strong>若一条刚好完成</strong>在开始读之前让完成的一条退出，余下 18 条各 525 个位置，共 9,450 个，读量又落回预算内。没完成的人不能凭空消失。</p>
</div>
</div>
</form>

所以开头不能直接答应 32 人。**19 也只是这一刻的乐观上限**。真正的保证还要考虑排队、实际带宽、不同请求的长度和调度。不能按一个快照签服务承诺。

<details>
<summary>把 127、3,277 和上限逐个算出来</summary>

记共享的权重读量为 $W$，等长时每人的历史读量为 $K_{\rm bytes}$，带宽为 $\beta$，统一用 GiB 和秒。一次普通解码让每个活跃请求交出一个新 token：

$$
\begin{aligned}
t_{\rm step}&\approx (W+B K_{\rm bytes})/\beta,\\
R_{\rm out}&\approx B/t_{\rm step}=\beta/(W/B+K_{\rm bytes}).
\end{aligned}
$$

| 人数 | 一轮读量 | 每轮毫秒 | 总输出 token/s |
| ---: | ---: | ---: | ---: |
| 1 | 8.0625 GiB | 7.874 | 约 127.0 |
| 32 | 10 GiB | 9.766 | 3,276.8 |

在长度不变的想象里，批量无限增大，总吞吐也只会趋向 $\beta/K_{\rm bytes}=16{,}384$ token/s。现实先受容量、计算或延迟限制。不同长度时把 $BK_{\rm bytes}$ 换成每条独立读量的和。共享存储不保证执行时只读一次。

余下 1.216 GiB，每个缓存位置占 $1/8192$ GiB，最多存入这次的**读取预算**的是 $\lfloor1.216\times8192\rfloor=9{,}961$ 个位置。它和上一节能常驻多少字节是两道不同的约束。

</details>

<details>
<summary>对照课堂的 13B 模型：为什么 256 条有数字却不能说跑过？</summary>

换回课堂自己的例子，下面全用十进制 GB。模型宽度 5,120，前馈宽度 13,824，40 层，查询头 40，头宽 128，词表 32,000，条件长度 1,024。用 $N,K$ 数查询和键值头，$H$ 记头宽，$V$ 记词表大小。讲义把输入输出词表分开，忽略归一化等小项：

$$
\begin{aligned}
P_\theta&=2VD+L[3DF+2DH(N+K)],\\
M&=2P_\theta+4BSKHL.
\end{aligned}
$$

$P_\theta$ 是参数**个数**，不是字节。$K=40$ 时，一条增加 838,860,800 字节，固定参数占 26,030,899,200 字节。用每秒 $3.35\times10^{12}$ 字节估算：

| K | B | 参数加缓存，GB | 理想每步，毫秒 | 理想总 token/s |
| ---: | ---: | ---: | ---: | ---: |
| 40 | 1 | 26.87 | 8.02 | 124.68 |
| 40 | 64 | 79.72 | 23.80 | 2,689.48 |
| 40 | 256 | 240.78 | 71.87 | 3,561.77 |
| 8 | 64 | 33.41 | 9.97 | 6,416.69 |
| 8 | 256 | 65.63 | 19.59 | 13,068.16 |

第三行超过题设 80 GB，第二行也几乎没有余量。把 K 减到 8 还缩小了键值投影，参数降到 11,337,728,000 个，并非整机只变了一项缓存。相同 64 条时，延迟和吞吐一起改善；换到 256 条才重新出现取舍。见[35:07–45:47 的读量推算](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=affine)和[49:27 附近的原件冲突](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=gqa-same)。按标称带宽算的是乐观时间，不是最坏延迟，也不是 GPU 实测。

</details>

## 6. 把最早的记录扔掉，能不能守住时间？

车站通知的第一行写着“西门检修，改走东门”，后面却反复出现“西门”这个词。只读最近几格很省，但那个决定方向的“改”还在吗？把长提示缩成八格，第一格代表那条通知。每层窗口含当前格，一共三格。先猜两层够不够。

<form class="rag-reel" id="horizon" tabindex="-1" aria-labelledby="horizon-title">
<div class="rag-toolbar">
<strong id="horizon-title">从最后一格倒着找检修通知</strong>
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
<figure class="diagram" id="horizon-full" title="从最后一格倒着找检修通知"><img src="assets/diagrams/horizon.svg" width="480" height="400" alt="从第 8 格回头，实心格是可能影响它的输入。每次只往左延伸两格。紫色表示另换一层完整注意力时的通路。" /></figure>
<p><strong>能直接读，还是得隔几层传过来？</strong>从第 8 格回头，实心格是可能影响它的输入。每次只往左延伸两格。紫色表示另换一层完整注意力时的通路。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="horizon-1" title="1 / 4　一层只看近处"><img src="assets/diagrams/horizon-1.svg" width="480" height="400" alt="第 8 格能读 6、7、8。第 1 格的通知不在其中。哪怕它本来能得最高分，也没有直接参选的机会。" /></figure>
<p><strong>一层只看近处</strong>第 8 格能读 6、7、8。第 1 格的通知不在其中。哪怕它本来能得最高分，也没有直接参选的机会。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="horizon-2" title="2 / 4　再往前追一层"><img src="assets/diagrams/horizon-2.svg" width="480" height="400" alt="第 6 格自己还读过 4、5、6。合起来能追到第 4 格，仍然够不到第 1 格。" /></figure>
<p><strong>再往前追一层</strong>第 6 格自己还读过 4、5、6。合起来能追到第 4 格，仍然够不到第 1 格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="horizon-3" title="3 / 4　连续四层才有路"><img src="assets/diagrams/horizon-3.svg" width="480" height="400" alt="逐层回溯，最早位置从 8 到 6、4、2、1。能走通只表示可能传来，不保证沿路保留了“改走东门”这条细节。" /></figure>
<p><strong>连续四层才有路</strong>逐层回溯，最早位置从 8 到 6、4、2、1。能走通只表示可能传来，不保证沿路保留了“改走东门”这条细节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="horizon-4" title="4 / 4　把一层换成全局"><img src="assets/diagrams/horizon-4.svg" width="480" height="400" alt="最后一格现在能直接比较全部位置。但这层又得保留整段历史。其他局部层的缓存能封顶，不等于整套模型也能封顶。" /></figure>
<p><strong>把一层换成全局</strong>最后一格现在能直接比较全部位置。但这层又得保留整段历史。其他局部层的缓存能封顶，不等于整套模型也能封顶。</p>
</div>
</div>
</form>

**删掉记录、少留几套、给每套换一种压缩表示**，可能省下相同的字节，失去的却不是同样的信息。滑窗适合查附近细节；递推状态可以跨越更长的时间，却不保证任何旧通知都能精确还原。要比较就拿同一条改道通知，分别放在近处和很远处，并加一条干扰消息，再看答案。[课堂 56:53–62:18 的多轮追问](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=window)。

<details>
<summary>其他压缩方向，哪些会改变模型可表达的东西？</summary>

- 窗口宽 $w$ 包含自身，连续 $L$ 层最多回溯 $L(w-1)$ 步，还要截到开头。若每若干层仍保留全局层，那部分缓存仍随历史长度增长。按内容稀疏地选位置，又要考虑如何选、索引花费和漏选。[课堂 62:18–64:29](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=sparse)。
- 跨层注意力 CLA 让一些层复用前面层的 KV。仍有各层的查询和后续计算，不能给普通训练好的模型删掉隔层缓存就说结果等价。[课堂 55:30–56:53](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=cla)。
- 多头潜在注意力 MLA 缓存较窄的内容表示，并另处理旋转位置编码需要的部分。投影重建或吸收到别的矩阵里也要算成本。不能用普通的 KV 头数公式硬套，更不是把整个模型宽度都缩小。[课堂 51:33–55:30](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=mla) · [架构专题](#/c/stanford-cs336-2026/lec/lec04?v=notes)。
- 线性注意力和状态空间模型用递推状态保留过去的贡献。状态大小、更新法、能否复原任意位置，都得看具体架构；“只有最后几格”和“所有位置的信息都压在少量数里”不是一种删除策略。

</details>

### 一直都是 100 的数，有必要留下吗？

假设问路模型的某一层，有一路对每条样本都给出 100。根据“激活大就重要”，你可能不敢碰它。根据“它从不变化，没信息”，又可能顺手把它删掉。把下游那一步写出来，两种结论都太快了。

<form class="rag-reel" id="bias" tabindex="-1" aria-labelledby="bias-title">
<div class="rag-toolbar">
<strong id="bias-title">让一条恒定的支路消失</strong>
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
<figure class="diagram" id="bias-full" title="让一条恒定的支路消失"><img src="assets/diagrams/bias.svg" width="480" height="400" alt="一路输入分别为 2、5，另一路恒为 100。下游把变化的数乘 3、常数乘 2，再把两项加起来。比较同一列的结果。" /></figure>
<p><strong>用两个输入看输出是否不变</strong>一路输入分别为 2、5，另一路恒为 100。下游把变化的数乘 3、常数乘 2，再把两项加起来。比较同一列的结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bias-1" title="1 / 4　先算原值"><img src="assets/diagrams/bias-1.svg" width="480" height="400" alt="两条输入的变化项分别是 6 和 15，另一路一律贡献 200。两条结果是 206 和 215。" /></figure>
<p><strong>先算原值</strong>两条输入的变化项分别是 6 和 15，另一路一律贡献 200。两条结果是 206 和 215。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bias-2" title="2 / 4　直接删掉常数支路"><img src="assets/diagrams/bias-2.svg" width="480" height="400" alt="每条都少了 200，剩下 6 和 15。即使在这两条样本中方差为零，也不能把它当成没贡献。" /></figure>
<p><strong>直接删掉常数支路</strong>每条都少了 200，剩下 6 和 15。即使在这两条样本中方差为零，也不能把它当成没贡献。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bias-3" title="3 / 4　把 200 移到偏置"><img src="assets/diagrams/bias-3.svg" width="480" height="400" alt="假如这一路对所有输入恒为 100，且下一步就是线性相加，可以保留固定偏置 200。两条结果回到 206 和 215。" /></figure>
<p><strong>把 200 移到偏置</strong>假如这一路对所有输入恒为 100，且下一步就是线性相加，可以保留固定偏置 200。两条结果回到 206 和 215。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bias-4" title="4 / 4　来一条没见过的输入"><img src="assets/diagrams/bias-4.svg" width="480" height="400" alt="保持变化项是 15，另一路变成 90。原路径给 195，固定偏置却给 215。样本上恒定不保证换一条路线后还恒定。" /></figure>
<p><strong>来一条没见过的输入</strong>保持变化项是 15，另一路变成 90。原路径给 195，固定偏置却给 215。样本上恒定不保证换一条路线后还恒定。</p>
</div>
</div>
</form>

这是[69:54–71:43 那个“总是 100”的追问](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=constant-question)的自拟检验。**剪枝**真的拿掉一部分头、层或通道，常要再训练、蒸馏来修复；删掉一个前馈通道不一定减少历史 KV。**量化**则把数放到较粗的刻度上，不一定删掉任何通道。

<details>
<summary>改成每个权重 4 比特，怎么知道省了什么、损失了什么？</summary>

还看那条乘 2 的支路。假设权重在较粗刻度上偏了 0.05，同样的权重误差乘输入 100 会带来 5 的输出误差，乘 2 只带来 0.1。这就是为什么校准时不能只盯权重大小。但一次激活大、方差大、删去后对准确率影响大，是三个不同判断。

训练阶段就在前向中模拟量化和还原，叫 QAT；训练后再按校准样本处理，叫 PTQ。GPTQ 还用曲率信息补偿部分误差。课堂用少数通道保留高精度解释“保护重要权重”的直觉；[66:37–67:39 的图](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=awq)还展示量化前先缩放的另一种处理，不要把口头的混合精度例子当成 AWQ 的完整算法。

如果只把权重从 16 位改成 4 位，理想裸载荷是原来的四分之一。缩放因子、零点、打包对齐和反量化另计；权重低位不说明计算也以该位宽进行，亦不改变未量化的 KV。进一步看[量化专题](#/c/stanford-cs336-2026/lec/ext11?v=notes)。

</details>

## 7. 用小模型写草稿，怎样才不会偷偷换掉答案分布？

小林读到“请走”。为看清概率，只允许下一个词是“东”或“西”。假设小模型给“东”八成机会，大模型只给五成。这里故意让模型有可能答错，为的是检查一件更窄的事：**说自己在按大模型抽样，最后能不能真的一半东、一半西？** 这不保证路线事实正确。

<form class="rag-reel" id="mass" tabindex="-1" aria-labelledby="mass-title">
<div class="rag-toolbar">
<strong id="mass-title">把十份概率挪回正确的位置</strong>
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
<figure class="diagram" id="mass-full" title="把十份概率挪回正确的位置"><img src="assets/diagrams/mass.svg" width="480" height="400" alt="上排是小模型原来的分配，下面是要达到的五五开。先猜被拒绝的三格该给谁。先用小模型抽，再按候选逐个决定收不收。" /></figure>
<p><strong>每格是一成概率，不是十次抽样的记录</strong>上排是小模型原来的分配，下面是要达到的五五开。先猜被拒绝的三格该给谁。先用小模型抽，再按候选逐个决定收不收。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mass-1" title="1 / 3　小模型多给了东"><img src="assets/diagrams/mass-1.svg" width="480" height="400" alt="草稿把八格给东、两格给西。目标只要五格东。若照单全收，东会多出三格。" /></figure>
<p><strong>小模型多给了东</strong>草稿把八格给东、两格给西。目标只要五格东。若照单全收，东会多出三格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mass-2" title="2 / 3　从八格里接下五格"><img src="assets/diagrams/mass-2.svg" width="480" height="400" alt="抽到东时，以八分之五的概率收下。西本来就不够，抽到就收。现在已经交付五格东、两格西，还有三格待分。" /></figure>
<p><strong>从八格里接下五格</strong>抽到东时，以八分之五的概率收下。西本来就不够，抽到就收。现在已经交付五格东、两格西，还有三格待分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mass-3" title="3 / 3　只补缺少的方向"><img src="assets/diagrams/mass-3.svg" width="480" height="400" alt="三格都给西，刚好五格对五格。若拒绝后再按大模型五五开，三格里又会有一半流回东，东就成了六成半。" /></figure>
<p><strong>只补缺少的方向</strong>三格都给西，刚好五格对五格。若拒绝后再按大模型五五开，三格里又会有一半流回东，东就成了六成半。</p>
</div>
</div>
</form>

这叫**投机采样**。小模型按自己的概率提议，大模型检查。目标不缺的部分不再重复分配，缺的部分按缺口比例补足。[课堂 73:51–75:40](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=accept)在这里跳过了正式证明。

<details>
<summary>编者推导：任意词表怎样校正？两边概率相同或草稿概率为零怎么办？</summary>

固定同一条已经接受的前缀，令 $p$ 是草稿分布，$q$ 是目标分布。只对实际从 $p$ 抽出的 $x$ 计算接受概率

$$
\alpha(x)=\min\{1,q(x)/p(x)\}.
$$

直接接受贡献 $\min\{p(x),q(x)\}$。总拒绝概率等于所有缺口之和，记作 $Z$。若有拒绝，就从归一化的正残差 $r$ 抽一个修正词：

$$
\begin{aligned}
Z&=1-\sum_y\min\{p(y),q(y)\}=\sum_y [q(y)-p(y)]_+,\\
r(x)&=[q(x)-p(x)]_+/Z,\\
\Pr(\text{输出 }x)&=\min\{p(x),q(x)\}+Zr(x)=q(x).
\end{aligned}
$$

$[u]_+$ 表示只取大于零的部分。若两分布相同，$Z=0$，不会拒绝，不用除以零。若 $p(x)=0$，提议不会抽到它，不必算比值，但目标若给它正概率，仍可从残差补出。每一步按正确的条件分布走，才有整段的分布保证。它不要求相同随机种子给出逐位一样的文本，也不是贪心解码的规则。

</details>

### 大模型已经看完了整串，后半截为什么还要扔？

<form class="rag-reel" id="verify" tabindex="-1" aria-labelledby="verify-title">
<div class="rag-toolbar">
<strong id="verify-title">草稿写了“请走东门”</strong>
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
<figure class="diagram" id="verify-full" title="草稿写了“请走东门”"><img src="assets/diagrams/verify.svg" width="480" height="400" alt="下面每一格的目标分数都以它左边的草稿为条件。两条路径从同一份提示分开，一条中途拒绝，另一条全收。" /></figure>
<p><strong>第一次拒绝之后发生什么？</strong>下面每一格的目标分数都以它左边的草稿为条件。两条路径从同一份提示分开，一条中途拒绝，另一条全收。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-1" title="1 / 4　草稿按顺序写"><img src="assets/diagrams/verify-1.svg" width="480" height="400" alt="便宜的模型先提议“请、走、东、门”。这四个字对目标模型来说已经是已知输入，但还不是交付给乘客的文字。" /></figure>
<p><strong>草稿按顺序写</strong>便宜的模型先提议“请、走、东、门”。这四个字对目标模型来说已经是已知输入，但还不是交付给乘客的文字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-2" title="2 / 4　目标并行核验"><img src="assets/diagrams/verify-2.svg" width="480" height="400" alt="目标模型可同时算各位置的条件分数，另有整段之后的一份分布。遮挡不变，每个位置只依赖前面的草稿。" /></figure>
<p><strong>目标并行核验</strong>目标模型可同时算各位置的条件分数，另有整段之后的一份分布。遮挡不变，每个位置只依赖前面的草稿。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-3" title="3 / 4　第三个位置被拒绝"><img src="assets/diagrams/verify-3.svg" width="480" height="400" alt="假设前两个通过，第三个被拒并从残差补成西。原来“门”的分数用的是“请走东”，不是“请走西”。连同依赖错误前缀的状态一起作废。" /></figure>
<p><strong>第三个位置被拒绝</strong>假设前两个通过，第三个被拒并从残差补成西。原来“门”的分数用的是“请走东”，不是“请走西”。连同依赖错误前缀的状态一起作废。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-4" title="4 / 4　如果这次全部通过"><img src="assets/diagrams/verify-4.svg" width="480" height="400" alt="另一次核验若四个全收，且还没到停止条件，目标可用最后一份分布再采一个。模型不是每次都只前进一格，也不是每次都能前进五格。" /></figure>
<p><strong>如果这次全部通过</strong>另一次核验若四个全收，且还没到停止条件，目标可用最后一份分布再采一个。模型不是每次都只前进一格，也不是每次都能前进五格。</p>
</div>
</div>
</form>

前例中，草稿提议“东”时有八分之三的机会被拒绝，改采“西”。拒绝后即使下个词碰巧还是“门”，也得按新前缀重新决定。已写入的错误后缀不能留作有效缓存。

核验能快，是把昂贵模型的若干次串行调用变成一次处理多个已知位置。草稿自己要花钱，提前猜得太长还会浪费计算和缓存；原本设备已被大批请求用满时，也未必更快。[73:11 的演示与 75:40–76:55 的长度比较](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=lookahead)。

## 8. 有人答完了，能不能让后面的人先进来？

回到普通逐词生成。小林刚拿到最后一个词，另一位还有两轮才结束，新来的人正等着。既然下一轮要重新安排输入，能不能现在就换人？

<form class="rag-reel" id="turns" tabindex="-1" aria-labelledby="turns-title">
<div class="rag-toolbar">
<strong id="turns-title">批次换人，历史不能跟着座位走</strong>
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
<figure class="diagram" id="turns-full" title="批次换人，历史不能跟着座位走"><img src="assets/diagrams/turns.svg" width="480" height="400" alt="图里每列是一轮，甲是小林。乙走得久，丙在第一轮结束时到达。比较固定批次和每轮换人；每轮是调度边界，不表示等时。" /></figure>
<p><strong>两个执行位置，三位乘客</strong>图里每列是一轮，甲是小林。乙走得久，丙在第一轮结束时到达。比较固定批次和每轮换人；每轮是调度边界，不表示等时。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="turns-1" title="1 / 3　第一轮都在忙"><img src="assets/diagrams/turns-1.svg" width="480" height="400" alt="甲拿到最后一个词，乙还没结束。只有到这轮结束，调度器才知道甲的行可以退出。丙此时到达。" /></figure>
<p><strong>第一轮都在忙</strong>甲拿到最后一个词，乙还没结束。只有到这轮结束，调度器才知道甲的行可以退出。丙此时到达。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="turns-2" title="2 / 3　固定批让位置闲着"><img src="assets/diagrams/turns-2.svg" width="480" height="400" alt="第二轮乙在继续。上面的空位要等乙结束，下方则允许丙开始预填。丙的提示要用自己的位置和缓存。" /></figure>
<p><strong>固定批让位置闲着</strong>第二轮乙在继续。上面的空位要等乙结束，下方则允许丙开始预填。丙的提示要用自己的位置和缓存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="turns-3" title="3 / 3　下一轮继续"><img src="assets/diagrams/turns-3.svg" width="480" height="400" alt="第三轮乙结束，丙已在解码。假设资源足够，丙不必一直等到第四轮才开始处理，但长预填可能拉长乙等下一词的时间。" /></figure>
<p><strong>下一轮继续</strong>第三轮乙结束，丙已在解码。假设资源足够，丙不必一直等到第四轮才开始处理，但长预填可能拉长乙等下一词的时间。</p>
</div>
</div>
</form>

这叫**连续批处理**。决定换人的单位是一轮，不是一整个批次。能否把新乘客排进来，至少再看两件事：这一轮能不能及时做完，还有没有地方给新状态。把请求的输入行拼到一起做逐位置运算，不意味着注意力也可以越过各人的边界。[课堂 76:55–79:34](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=selective)。

如果每个人一来就按最长回答占一大片地方，光有换人的规则还不够。按块给 KV 找位置，写满再要下一块，结束就还给池子，是**分页**。有些站内说明可以共用一份，但一个人结束不代表这份说明立刻能删。看[论文的释放次序](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=refs)、[共享尾块写入](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=cow)和[满池时怎样抢占](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=evict)。

## 9. 再给那张 9 毫秒的工单签一次字

先写清楚约束：单个用户从什么时候等到什么时候，观察哪一档尾延迟，仍需答对哪些问题。接着看失败的是读不完，还是放不下。**不要因为每秒多出了很多词，就说每位乘客都更快了。**

<details>
<summary>1．历史翻倍到 1,024 格，19 人还能守住 9 毫秒吗？</summary>

每人读量变成 0.125 GiB，1.216 GiB 的剩余预算只够 9 个完整请求。因为少算的是过去的投影，不是本轮对过去的读取。[再量一次预算](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=admission)。

</details>

<details>
<summary>2．把 20 人的系统提示存成一份，单步就只读一遍吗？</summary>

不保证。共享可以减少预填和物理副本，各人的新查询仍各自要和它比较。跨请求能否复用一次实际读取，取决于执行方式和片上缓存。逻辑载荷、唯一物理块、分配池大小和整个进程显存都不是一个数。

</details>

<details>
<summary>3．有人建议把读量减半，就保证端到端时间减半。反例在哪里？</summary>

假如主要在等队列、跨设备传输，或者计算已经饱和，读量变小也不会按比例改善整段时长。原来一轮的时间如果主要在读权重，只把 KV 减半，连模型里的总读取也没有减半。[看论文 §7.1 的单核和整机对照](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=kernel)。

</details>

<details>
<summary>4．小模型很准，只让大模型挑最喜欢的词就行吗？</summary>

若承诺的是大模型的随机采样分布，不行。前面的十格例就会暴露概率不对。必须在每个已接受前缀上按目标分布校正，拒绝后不能沿旧草稿继续走。

</details>

<details>
<summary>5．四个词，460 毫秒，论文里的 115 毫秒是否就是 TPOT？</summary>

不是。115 包含第一段等待，分母是 4。这里的 TPOT 只取后面 160 毫秒，分母是 3；最长一次间隔又是 80 毫秒。更不能拿它们中的某一个代替所有用户的 p99。

</details>

<details>
<summary>6．如果只想让小林早点看见“请”，你会先量什么？</summary>

分别量到达、开始预填、首次采样、第一次送达。主要在排队就查到达率、准入及长任务阻塞；主要在预填才重点看提示长度、前缀复用与预填的批量。只改变后续逐词阶段可能完全不改变 TTFT。计时方法见[性能测量专题](#/c/stanford-cs336-2026/lec/ext06?v=notes)。

</details>

## 按问题回到课堂

按本片英文字幕起点向下取整到秒，问题合并相邻小节，不是切换画面的时刻。开头 00:00–00:05、结尾 85:24–85:30 和中间空档的毫秒边界见中文译稿末表。

| 讲述时间 | 定位与问题 |
| --- | --- |
| 00:05–05:02 | [应用、评测、强化学习，谁一直在生成？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=uses) |
| 05:02–08:56 | [三种快；训练多了一条能并行的轴](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=metrics) |
| 08:56–14:22 | [读图，收缩轴和批量轴怎么分？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=axes) |
| 14:22–18:46 | [小批量为什么退化到接近矩阵乘向量？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=matmul) |
| 18:46–20:27 | [一组到底有几个查询头？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=group-question) |
| 20:27–25:22 | [每次重来和缓存历史的差别](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=naive) |
| 25:22–29:18 | [MLP 哪些行可以拼在一起？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=mlp-io) |
| 29:18–35:07 | [逐词注意力的 B 为什么消失？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=attention-io) |
| 35:07–41:35 | [13B 配置和显存带宽估算](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=config) |
| 41:35–45:47 | [扩批、容量、复制和首词](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=bus) |
| 45:47–51:33 | [GQA：先改头数，再改批量](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=gqa) |
| 51:33–56:53 | [MLA、缩宽度的追问、跨层共享](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=mla) |
| 56:53–64:29 | [窗口、递推问答、压缩和稀疏筛选](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=window) |
| 64:29–67:39 | [量化训练、校准与重要通道](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=calibrate) |
| 67:39–71:43 | [剪枝、修复、恒为 100 的追问](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=prune) |
| 71:43–76:55 | [检查为什么能比生成便宜？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=check) |
| 76:55–79:34 | [每一轮都能重新组批吗？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=continuous) |
| 79:34–83:46 | [碎片、分块、共享前缀和写时复制](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=frag) |
| 83:46–85:24 | [为什么还想换架构？](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=outlook) |

## 来源与阅读边界

- Percy Liang，Stanford CS336 Spring 2026，4 月 29 日第 10 讲 *Inference*。Stanford Online [原片](https://www.youtube.com/watch?v=EfM546A79aM)，85:30。讲述定位依英文字幕，不是核音或精准换屏时间。[中文译稿](#/c/stanford-cs336-2026/lec/lec10?v=draft)保留问答、校读和画面出处。
- [固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_10.py)第 118–368 行的运算与字节模型、371–607 行的结构、量化、投机和服务方案；[单步讲义](https://cs336.stanford.edu/lectures/?trace=lecture_10)中的数值是符号求值，不是硬件 benchmark。固定版晚于上课日期。
- Kwon、Li、Zhuang、Sheng、Zheng、Yu、Gonzalez、Zhang、Stoica，2023，*Efficient Memory Management for Large Language Model Serving with PagedAttention*，[arXiv:2309.06180v1](https://arxiv.org/abs/2309.06180v1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。按编者安排在[课程资料](#/c/stanford-cs336-2026/lec/lec10?v=materials)读内存、调度与实验，不是课程要求通篇必读。
- 进站通知、人数预算、客户端时刻、常量支路、概率格和推导均为编者示例。读写预算只解释机制，不替代设备测量、实际质量评估或排队分析。
