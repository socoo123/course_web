---
source: Percy Liang · Stanford CS336 Spring 2026 · Lecture 14: Data
video: Stanford Online · 5sxHosTLPF8 · 84:46
license: 渡船场景、图和推导为编者自拟。课堂和论文归各自作者；固定版本与范围见页底。
status: 用假设的库存和预算推算，不是训练结果。讲述区间按本片英文字幕定位，未核音。
---

# 只给时刻表两成预算，为什么同一班船要学十遍？

**旅客问：“我在西码头。八点十分那班船能坐吗？”**

模型答得很干脆：“能。”可那是东码头的船。翻开训练库，时刻表明明在，甚至是反复读过的材料。问题出在哪儿？

你有两类材料：旅客写的游记，和港口发布的指南。整理完，游记还剩 8 亿个 token，指南只剩 2,000 万。现在训练要读 10 亿个 token。你给指南的份额很克制，只给 20%。先猜：模型会把指南读几遍？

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

<form class="rag-reel" id="ferry-quota" tabindex="-1" aria-labelledby="ferry-quota-title">
<div class="rag-toolbar">
<strong id="ferry-quota-title">两成预算，够读几遍指南？</strong>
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
<figure class="diagram" id="ferry-quota-full" title="两成预算，够读几遍指南？"><img src="assets/diagrams/ferry-quota.svg" width="480" height="400" alt="指南下排每格是一遍，不是一篇。最上面按一亿分一格，下面改按一整库分一格。先看分到多少，再看要把各自的库绕几圈。两个库的内容都可能有用，却不能只凭权重判断会重复多少。" /></figure>
<p><strong>指南下排每格是一遍，不是一篇</strong>最上面按一亿分一格，下面改按一整库分一格。先看分到多少，再看要把各自的库绕几圈。两个库的内容都可能有用，却不能只凭权重判断会重复多少。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-quota-1" title="1 / 4　先把十亿分开"><img src="assets/diagrams/ferry-quota-1.svg" width="480" height="400" alt="先把十亿分开。一条预算带分十格，一格是一亿 token。八格给游记，两格给指南。两边加起来仍然是十亿。" /></figure>
<p><strong>先把十亿分开</strong>一条预算带分十格，一格是一亿 token。八格给游记，两格给指南。两边加起来仍然是十亿。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-quota-2" title="2 / 4　游记刚好读完"><img src="assets/diagrams/ferry-quota-2.svg" width="480" height="400" alt="游记刚好读完。游记分到八亿，库里也有八亿。若按一轮内不重复的方式读，读到末页便可停下。" /></figure>
<p><strong>游记刚好读完</strong>游记分到八亿，库里也有八亿。若按一轮内不重复的方式读，读到末页便可停下。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-quota-3" title="3 / 4　指南一遍就不够了"><img src="assets/diagrams/ferry-quota-3.svg" width="480" height="400" alt="指南一遍就不够了。第一遍只能供两千万，填了两个亿里的一小截。还差一亿八千万，从哪里来？" /></figure>
<p><strong>指南一遍就不够了</strong>第一遍只能供两千万，填了两个亿里的一小截。还差一亿八千万，从哪里来？</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-quota-4" title="4 / 4　回到开头，再走九遍"><img src="assets/diagrams/ferry-quota-4.svg" width="480" height="400" alt="回到开头，再走九遍。把同一份两千万的库存用足十遍，刚好填满两亿。没有多出九套新的发船时刻。" /></figure>
<p><strong>回到开头，再走九遍</strong>把同一份两千万的库存用足十遍，刚好填满两亿。没有多出九套新的发船时刻。</p>
</div>
</div>
</form>

**第一笔账是还剩什么，第二笔账是读了多少次。** 如果第一笔账里“西码头”已经跟错了时刻，第二笔账再漂亮，也只会把错误重复得更勤。先退回最早能发现它的地方。

## 1. 六个词都在，为什么答不出问题？

在这个自拟的港口网站上，正文只有两班船。先用手盖住下面一行，只读上面一行。你刚刚做了一次很重要的操作：**把同一行的三个格子当成一条记录**。

<form class="rag-reel" id="ferry-table" tabindex="-1" aria-labelledby="ferry-table-title">
<div class="rag-toolbar">
<strong id="ferry-table-title">表格有两条船，文本却只有一条线</strong>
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
<figure class="diagram" id="ferry-table-full" title="表格有两条船，文本却只有一条线"><img src="assets/diagrams/ferry-table.svg" width="480" height="400" alt="出发地和时间要一起走。东码头 08:10 去北岸，西码头 09:40 去南岸。表头和行界告诉你哪三个值属于同一趟。试试先读完整列再换列。" /></figure>
<p><strong>出发地和时间要一起走</strong>东码头 08:10 去北岸，西码头 09:40 去南岸。表头和行界告诉你哪三个值属于同一趟。试试先读完整列再换列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-table-1" title="1 / 4　找出旅客所在的行"><img src="assets/diagrams/ferry-table-1.svg" width="480" height="400" alt="找出旅客所在的行。问题里有“西码头”。在原表第二行，顺着这一行就能找到 09:40 和南岸。" /></figure>
<p><strong>找出旅客所在的行</strong>问题里有“西码头”。在原表第二行，顺着这一行就能找到 09:40 和南岸。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-table-2" title="2 / 4　按列把字抄下来"><img src="assets/diagrams/ferry-table-2.svg" width="480" height="400" alt="按列把字抄下来。先取两个码头，再取两个时刻，最后是两个目的地。六个值一个也没丢，但列与行的边界没有写进字串。" /></figure>
<p><strong>按列把字抄下来</strong>先取两个码头，再取两个时刻，最后是两个目的地。六个值一个也没丢，但列与行的边界没有写进字串。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-table-3" title="3 / 4　最近的时刻反而错了"><img src="assets/diagrams/ferry-table-3.svg" width="480" height="400" alt="最近的时刻反而错了。在线性文本里，西码头紧挨 08:10。如果后面的读者把相邻当成同一班，就会给出开头那个错误答案。" /></figure>
<p><strong>最近的时刻反而错了</strong>在线性文本里，西码头紧挨 08:10。如果后面的读者把相邻当成同一班，就会给出开头那个错误答案。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-table-4" title="4 / 4　按行写出完整记录"><img src="assets/diagrams/ferry-table-4.svg" width="480" height="400" alt="按行写出完整记录。改成逐行输出，用分隔符保留关系。西码头重新贴着 09:40；还能知道这一班的目的地是南岸。" /></figure>
<p><strong>按行写出完整记录</strong>改成逐行输出，用分隔符保留关系。西码头重新贴着 09:40；还能知道这一班的目的地是南岸。</p>
</div>
</div>
</form>

从 HTML、PDF 或仓库目录得到文本，叫**抽取**。网页包含树状层次，PDF 常把文字画在特定坐标，模型最终收到的却是一串有先后的 token。列序本身也能还原表格，前提是另有表头、尺寸和读取约定；把这些线索丢掉，才是上例的问题。

再想想“删除导航”这条好像无害的规则。做问答时，删掉每页都有的“登录、帮助”通常划算。要训练一个替人买票的网页助手，菜单里“退票”在哪儿，恰好是应该保留的线索。**先拿一道真实问题去验，再决定什么是正文。**

<details><summary>从原件到最终样本，抽看哪三处？</summary>

拿同一页并排看原件、抽取文本和最终留下的样本。

- **少了什么？** 代码缩进、公式、短答或表头可能不见了。后面的分类器还会把损坏的文本判成低质量，错误就藏得更深。
- **多了什么？** 菜单、广告和推荐栏随每一页重复，有时比正文还长。
- **谁跟错了谁？** 两栏 PDF 交错、脚注插到句子中间、表格错行，都可能不影响字面通顺。扫描件还要检查识别错误；只有半份文件时先处理截断问题。

这一关保留来源、抓取时间、版本和使用条件。不同日期的时刻表可以都抽对，却不能混着回答“今天几点开”。

</details>

[课堂 01:17–06:56 · 网页与 PDF](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=html)　[FineWeb §3.2–3.3 · WET 和 WARC 到底换了什么](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-english)　[DCLM 表 3 · 两列成绩选出不同赢家](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-extract)

## 2. 给文章打了 0.8 分，谁说它有八成可信？

想尽快从海量网页里捞出靠谱的出行说明。你搜集了一些满意的例子，主要来自正规港口的指南，又随机抓一批网页作对照。现在训练分类器，教它区分这两堆东西。

这道题的标准答案其实是“从哪一堆抽来的”。分类器可能盯住“敬请旅客注意”这套文风，却没有能力检查船今天到底开不开。这个用来代替真正目标的标签，叫**代理标签**。

假设某种写法在示范材料中出现的机会是普通网页的 4 倍。内容不改，只改训练分类器时两堆材料各抽多少，分数会不会变？

<form class="rag-reel" id="ferry-score" tabindex="-1" aria-labelledby="ferry-score-title">
<div class="rag-toolbar">
<strong id="ferry-score-title">同一句话，为什么从 0.8 变成 0.5？</strong>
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
<figure class="diagram" id="ferry-score-full" title="同一句话，为什么从 0.8 变成 0.5？"><img src="assets/diagrams/ferry-score.svg" width="480" height="400" alt="把两种抽法并排看。在示范堆里每十篇有四篇这样写，普通堆每十篇只有一篇。先验不同，遇到这种写法以后，两种出处的相对机会也不同。" /></figure>
<p><strong>把两种抽法并排看</strong>在示范堆里每十篇有四篇这样写，普通堆每十篇只有一篇。先验不同，遇到这种写法以后，两种出处的相对机会也不同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-score-1" title="1 / 4　两堆各拿十篇"><img src="assets/diagrams/ferry-score-1.svg" width="480" height="400" alt="两堆各拿十篇。示范和普通各十篇。标出的四篇和一篇，都有“敬请旅客注意”这种线索。两堆里的出现率相差四倍。" /></figure>
<p><strong>两堆各拿十篇</strong>示范和普通各十篇。标出的四篇和一篇，都有“敬请旅客注意”这种线索。两堆里的出现率相差四倍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-score-2" title="2 / 4　只看带线索的五篇"><img src="assets/diagrams/ferry-score-2.svg" width="480" height="400" alt="只看带线索的五篇。五篇里四篇来自示范堆。只用这条线索的理想分类器会报 4/5，也就是 0.8。并没有人去码头验船。" /></figure>
<p><strong>只看带线索的五篇</strong>五篇里四篇来自示范堆。只用这条线索的理想分类器会报 4/5，也就是 0.8。并没有人去码头验船。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-score-3" title="3 / 4　多抽三十篇普通网页"><img src="assets/diagrams/ferry-score-3.svg" width="480" height="400" alt="多抽三十篇普通网页。示范仍抽十篇，普通改抽四十篇。出现率不变，普通网页里符合线索的从一篇增至四篇。" /></figure>
<p><strong>多抽三十篇普通网页</strong>示范仍抽十篇，普通改抽四十篇。出现率不变，普通网页里符合线索的从一篇增至四篇。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-score-4" title="4 / 4　现在两边一样多"><img src="assets/diagrams/ferry-score-4.svg" width="480" height="400" alt="现在两边一样多。带线索的八篇中各占四篇。理想分数变成 4/8，也就是 0.5。把原先的 0.8 当统一及格线，就会误判。" /></figure>
<p><strong>现在两边一样多</strong>带线索的八篇中各占四篇。理想分数变成 4/8，也就是 0.5。把原先的 0.8 当统一及格线，就会误判。</p>
</div>
</div>
</form>

三种常见分数各回答一个问题：

- 在示范文本上训练语言模型，看新文本按长度归一后的困惑度。低，说明**写法容易预测**；固定广告词也很容易预测。
- 拿示范和原始样本训练来源分类器，看它像哪一组。fastText 适合做这种大规模的便宜判断。换正例，偏好就会变；用百科词条和用百科引用的站外网页是两件事。
- 专门标语言、数学内容或毒性，预测相应的标签。语言置信度不是词数占比，数学段落可能把题算错，讨论伤害事件也不等于在攻击某个人。

<details><summary>为什么改抽样比例就能改分数？从条件概率推一次</summary>

设示范分布为 $p_T$，原料分布为 $p_R$。训练时先以概率 $\pi$ 选择示范堆，再从选中的堆取文本。看到特征 $x$ 的理想来源后验是

$$
s(x)=\frac{\pi p_T(x)}{\pi p_T(x)+(1-\pi)p_R(x)}.
$$

分数的赔率是两个比值的乘积：

$$
\frac{s(x)}{1-s(x)}=\frac{\pi}{1-\pi}\frac{p_T(x)}{p_R(x)}.
$$

固定后面那个比值为 4，先验从 $1/2$ 改到 $1/5$，前面那个比值由 1 变成 $1/4$，赔率由 4 变成 1。真实模型还可能校准不佳。随机网页里本来就可能有好文章，负例不等于垃圾。

</details>

[课堂 06:56–11:27 · 示范和评分](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=target)　[14:27–16:32 · 从引用页到昂贵的教师标注](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=wiki)　[DCLM 表 5 · 换正例，不换保留率](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-positive)

### 十篇好文章能找到九篇，留下的就都好吗？

另外留出一份人工复核样本，不拿它当整库的来源比例。1,000 篇里只有 100 篇符合“能回答具体出行问题”。好的能找回九成，不符合的也有一成混进来。你猜最后保留的里面，真正合格的能有八成吗？

<form class="rag-reel" id="ferry-errors" tabindex="-1" aria-labelledby="ferry-errors-title">
<div class="rag-toolbar">
<strong id="ferry-errors-title">把“找回九成”和“只对一半”放进同一张图</strong>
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
<figure class="diagram" id="ferry-errors-full" title="把“找回九成”和“只对一半”放进同一张图"><img src="assets/diagrams/ferry-errors.svg" width="480" height="400" alt="先说清分母是哪一堆。每个方格代表十篇。示范审核里有一百篇合格、九百篇不合格。绿色表示合格且被保留，橙色是不合格却被保留。" /></figure>
<p><strong>先说清分母是哪一堆</strong>每个方格代表十篇。示范审核里有一百篇合格、九百篇不合格。绿色表示合格且被保留，橙色是不合格却被保留。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-errors-1" title="1 / 4　一小行，九大行"><img src="assets/diagrams/ferry-errors-1.svg" width="480" height="400" alt="一小行，九大行。按人工判定先分好：上面十格合格，下面九十格不合格。还没让分类器出手。" /></figure>
<p><strong>一小行，九大行</strong>按人工判定先分好：上面十格合格，下面九十格不合格。还没让分类器出手。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-errors-2" title="2 / 4　合格的九成留下"><img src="assets/diagrams/ferry-errors-2.svg" width="480" height="400" alt="合格的九成留下。十格里取九格。留下九十篇，误删十篇。问“原来的好文章找回来多少”，用一百作分母。" /></figure>
<p><strong>合格的九成留下</strong>十格里取九格。留下九十篇，误删十篇。问“原来的好文章找回来多少”，用一百作分母。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-errors-3" title="3 / 4　不合格的也漏进一成"><img src="assets/diagrams/ferry-errors-3.svg" width="480" height="400" alt="不合格的也漏进一成。下面九行，每行多带进一格。一共又来九十篇，因为不合格那一堆起初就有九百篇。" /></figure>
<p><strong>不合格的也漏进一成</strong>下面九行，每行多带进一格。一共又来九十篇，因为不合格那一堆起初就有九百篇。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-errors-4" title="4 / 4　把留下的集中起来"><img src="assets/diagrams/ferry-errors-4.svg" width="480" height="400" alt="把留下的集中起来。保留的九十篇好文和九十篇误留正好一样多。问“留下来的有多少合格”，分母换成一百八十。" /></figure>
<p><strong>把留下的集中起来</strong>保留的九十篇好文和九十篇误留正好一样多。问“留下来的有多少合格”，分母换成一百八十。</p>
</div>
</div>
</form>

前一个数叫**召回率**，90/100。后一个叫**精确率**，90/180。只报一个总体准确率也不够：90 篇选对加 810 篇拒对，能给出漂亮的 90%，却遮住了保留池里一半不合格。把误删和漏放再按来源、语言、长度、题材拆开，才能发现少数语言或罕见问法是否被系统性丢掉。

[课堂 11:27–17:25 · 两档数学阈值与分类目标](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=math)　[FineWeb §4 · 82% 的 F1 到底在和谁比](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-teacher)

## 3. 还没有设混合比例，游记怎么从八成掉到三分之一？

现在把镜头拉回全部原料。假设一共 1,000 万页，游记 800 万，指南 200 万。为方便复算，每页抽出恰好 1,000 个有效 token，两类按同一方式计量。过滤器喜欢正式指南，游记只留一成，指南留八成。

<form class="rag-reel" id="ferry-mix" tabindex="-1" aria-labelledby="ferry-mix-title">
<div class="rag-toolbar">
<strong id="ferry-mix-title">同一个过滤器，悄悄改了一次来源权重</strong>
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
<figure class="diagram" id="ferry-mix-full" title="同一个过滤器，悄悄改了一次来源权重"><img src="assets/diagrams/ferry-mix.svg" width="480" height="400" alt="每格二十万页。游记和指南的原始数量是四比一。删完再把留下来的合在一起，新的比例变成一比二。这里还没开始消除重复。" /></figure>
<p><strong>每格二十万页</strong>游记和指南的原始数量是四比一。删完再把留下来的合在一起，新的比例变成一比二。这里还没开始消除重复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-mix-1" title="1 / 4　原来游记占八成"><img src="assets/diagrams/ferry-mix-1.svg" width="480" height="400" alt="原来游记占八成。游记四十格，指南十格。先看原始总数五十格，每格二十万页。" /></figure>
<p><strong>原来游记占八成</strong>游记四十格，指南十格。先看原始总数五十格，每格二十万页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-mix-2" title="2 / 4　游记只留下四格"><img src="assets/diagrams/ferry-mix-2.svg" width="480" height="400" alt="游记只留下四格。四十格乘 10%，八百万篇游记剩八十万篇。没有留下的三十六格变成空框。" /></figure>
<p><strong>游记只留下四格</strong>四十格乘 10%，八百万篇游记剩八十万篇。没有留下的三十六格变成空框。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-mix-3" title="3 / 4　指南留下八格"><img src="assets/diagrams/ferry-mix-3.svg" width="480" height="400" alt="指南留下八格。十格乘 80%，两百万份指南剩一百六十万份。现在指南数量反而是游记的两倍。" /></figure>
<p><strong>指南留下八格</strong>十格乘 80%，两百万份指南剩一百六十万份。现在指南数量反而是游记的两倍。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-mix-4" title="4 / 4　把十二格重新排队"><img src="assets/diagrams/ferry-mix-4.svg" width="480" height="400" alt="把十二格重新排队。新分母是二百四十万。游记只占 80/240，指南占 160/240。分母不再是一千万。" /></figure>
<p><strong>把十二格重新排队</strong>新分母是二百四十万。游记只占 80/240，指南占 160/240。分母不再是一千万。</p>
</div>
</div>
</form>

固定门槛是“一定留”或“一定删”。也可以让低分样本偶尔通过，给别的表达方式一点机会。后一种需要写明用什么概率函数、随机种子和抽样单位。**只说一个门槛，没说门槛前面是哪一池，重做不出同一份语料。**

<details><summary>用一个公式同时描述两种保留办法</summary>

用 $q(x)$ 记原来抽到 $x$ 的概率，$a(x)$ 记它被留下的概率。分母不为零时，给定“已留下”，它在新池中的份额是

$$
q_{\mathrm{keep}}(x)=\frac{q(x)a(x)}{Z},\qquad Z=\mathbb E_{x\sim q}[a(x)].
$$

硬门槛令 $a(x)=\mathbf{1}[s(x)\ge t]$。上面的来源按各自平均保留率算，未归一化的量是 $0.8\times0.1=0.08$ 和 $0.2\times0.8=0.16$；除以 0.24，得到三分之一和三分之二。若页面长短不一，还得另算 token 权重。

</details>

给你同一堆原料，短训练只需其中最好的几页。长训练保持同样严的门槛，可能很快就得回头读。重读还能学到一点，继续重读却可能开始记住样本、在新问题上反而变差。该比较的是**同样训练预算下**的选择：多一些不同材料，还是多读几遍精选内容？固定模型、分词器、训练和评测协议，再分别报原料、独特库存、消费量、重复量和不同随机抽样的波动。

[课堂 17:25–21:56 · 蓝线为何拐头](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=epochs)　[问答 · 单次训练有多稳](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-runs)　[DCLM 图 4 · 从 1,000 篇原文跟到最后 14 篇](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-flow)

## 4. 两份相同的时刻表，先删哪一份重要吗？

站点甲转载了一份时刻表，出处缺失。港口乙也有一份，正文完全一样，出处可查。你要求只用符合来源条件的记录。假设去重只认正文、遇到一组相同内容时保留先到的甲。现在先去重，再查资格，还能读到这班船吗？

<form class="rag-reel" id="ferry-order" tabindex="-1" aria-labelledby="ferry-order-title">
<div class="rag-toolbar">
<strong id="ferry-order-title">同一对记录，交换两步的先后</strong>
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
<figure class="diagram" id="ferry-order-full" title="同一对记录，交换两步的先后"><img src="assets/diagrams/ferry-order.svg" width="480" height="400" alt="看两条路最后剩下谁。甲、乙的正文相同，区别在正文外的元数据。上路先去重，下路先核资格。保留代表的办法没有变，最后却一个空、一个有。" /></figure>
<p><strong>看两条路最后剩下谁</strong>甲、乙的正文相同，区别在正文外的元数据。上路先去重，下路先核资格。保留代表的办法没有变，最后却一个空、一个有。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-order-1" title="1 / 4　把相同输入放进两条路"><img src="assets/diagrams/ferry-order-1.svg" width="480" height="400" alt="把相同输入放进两条路。两路都是甲先到，乙后到。甲的出处缺失，乙的出处可查，按例子约定只有乙合格。" /></figure>
<p><strong>把相同输入放进两条路</strong>两路都是甲先到，乙后到。甲的出处缺失，乙的出处可查，按例子约定只有乙合格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-order-2" title="2 / 4　上路先按正文合并"><img src="assets/diagrams/ferry-order-2.svg" width="480" height="400" alt="上路先按正文合并。同一组只留先到的甲。下路先按资格筛掉甲，乙仍在。此时两边各剩一份，看总数发现不了差别。" /></figure>
<p><strong>上路先按正文合并</strong>同一组只留先到的甲。下路先按资格筛掉甲，乙仍在。此时两边各剩一份，看总数发现不了差别。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-order-3" title="3 / 4　上路再核资格"><img src="assets/diagrams/ferry-order-3.svg" width="480" height="400" alt="上路再核资格。上路只剩不合格的甲，核完为空。乙已经删掉，这一步不会把它找回来。" /></figure>
<p><strong>上路再核资格</strong>上路只剩不合格的甲，核完为空。乙已经删掉，这一步不会把它找回来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-order-4" title="4 / 4　下路再按正文合并"><img src="assets/diagrams/ferry-order-4.svg" width="480" height="400" alt="下路再按正文合并。下路只有乙，不再有竞争者，所以留下一份可用的表。换个办法也行：先查资格，或让代表选择本身考虑资格。" /></figure>
<p><strong>下路再按正文合并</strong>下路只有乙，不再有竞争者，所以留下一份可用的表。换个办法也行：先查资格，或让代表选择本身考虑资格。</p>
</div>
</div>
</form>

如果只是对**不变的文本**分别问“是英语吗”和“长度够吗”，而且两道规则都是事先定好的逐篇判断，最后取交集，谁先谁后不改变结果，只可能改变成本。这跟图里不同：决定是否保留乙时，还要看甲在不在。

<details><summary>哪些操作会让后面的判断跟着变？</summary>

掩码会改文本和去重键，例如两个不同的标识符都变成同一个占位符。要说明在掩码前还是在掩码后比较，并控制访问；这不是保留原始隐私信息的理由。删除重复行后，文档长度、衔接和重复率也会变。按当前池的分位数切分或用中间结果重训分类器，门槛本身还会移动。

另外，许可证、代码接口、常见定义都可能合理重复。删掉三句话以后，检查下一句里的“上述条件”还能不能找到它指的东西。

</details>

[课堂 22:55–31:26 · 从镜像到三句片段](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=decide)　[FineWeb §3.4 · 新快照先来，旧快照剩下什么](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-snapshots)

### 去重过后，哪一边才是小库？

回到那 240 万页。假设 80 万篇游记互不相同，160 万份指南则来自 2 万种正文，每一种有 80 份镜像。这是一个刻意把重复放大的算例；不同版本或日期应当另行辨认，不能默认为镜像。

<form class="rag-reel" id="ferry-copies" tabindex="-1" aria-labelledby="ferry-copies-title">
<div class="rag-toolbar">
<strong id="ferry-copies-title">一个正文被八十个站点转载</strong>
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
<figure class="diagram" id="ferry-copies-full" title="一个正文被八十个站点转载"><img src="assets/diagrams/ferry-copies.svg" width="480" height="400" alt="从文档数走到独特内容量。游记八十万页不变。指南一百六十万页按正文合成两万组，每组只留一页。要算训练轮数，请用最后一行的库存。" /></figure>
<p><strong>从文档数走到独特内容量</strong>游记八十万页不变。指南一百六十万页按正文合成两万组，每组只留一页。要算训练轮数，请用最后一行的库存。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-copies-1" title="1 / 4　先挑一份指南追踪"><img src="assets/diagrams/ferry-copies-1.svg" width="480" height="400" alt="先挑一份指南追踪。画面里只有同一组的八十个副本，每格一页。这样的组共有两万个，合起来一百六十万页。" /></figure>
<p><strong>先挑一份指南追踪</strong>画面里只有同一组的八十个副本，每格一页。这样的组共有两万个，合起来一百六十万页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-copies-2" title="2 / 4　用短键把副本聚拢"><img src="assets/diagrams/ferry-copies-2.svg" width="480" height="400" alt="用短键把副本聚拢。先按正文的哈希值找到同桶记录，再比较实际的规范化内容。图里的八十份核实后确实一致。" /></figure>
<p><strong>用短键把副本聚拢</strong>先按正文的哈希值找到同桶记录，再比较实际的规范化内容。图里的八十份核实后确实一致。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-copies-3" title="3 / 4　每组留下一个代表"><img src="assets/diagrams/ferry-copies-3.svg" width="480" height="400" alt="每组留下一个代表。八十页只留一页，七十九页不再供训练。两万组就少了一百五十八万页，不是少了同样多种时刻表。" /></figure>
<p><strong>每组留下一个代表</strong>八十页只留一页，七十九页不再供训练。两万组就少了一百五十八万页，不是少了同样多种时刻表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-copies-4" title="4 / 4　按每页一千个 token 换算"><img src="assets/diagrams/ferry-copies-4.svg" width="480" height="400" alt="按每页一千个 token 换算。游记八十万页是八亿，指南两万页是两千万。最后的真实库存相差四十倍，正是开头那笔账的分母。" /></figure>
<p><strong>按每页一千个 token 换算</strong>游记八十万页是八亿，指南两万页是两千万。最后的真实库存相差四十倍，正是开头那笔账的分母。</p>
</div>
</div>
</form>

只在每个站点内部查重，八十个站点各放一份，可能一篇都查不出来。还要定比较范围、单位、相等规则和动作。**相同哈希只是快速找到可能相等的记录**；若要求严格相等，再比实际内容。课堂演示直接按 MurmurHash 分组，不能据此保证任意大库都没有碰撞。

训练内部去重控制同一材料的权重。跨训练集和测试集查重则是防止提前见题，不能用前者代替后者。见[课堂 48:55–49:21](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=across)、[DCLM §4.6](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-overlap)和[污染审计](#/c/stanford-cs336-2026/lec/ext13?v=notes)。

## 5. 不把每两篇都读一遍，怎么找出“像”的？

把两个站点的说明拆成短片段，用字母代替各个片段。甲有 a、b、c，乙有 b、c、d。两边合起来有四种，重合两种，所以相似度是 2/4。这个“交集大小除以并集大小”叫 **Jaccard 相似度**。

每一对都这样核算，站点一多就太慢。能不能每页先独立做个小记号，让越相似的两页越容易拿到同一个记号？试试让所有片段参加同一场随机排队，每页只记自己最先到的那一个。

<form class="rag-reel" id="ferry-min" tabindex="-1" aria-labelledby="ferry-min-title">
<div class="rag-toolbar">
<strong id="ferry-min-title">打乱四个片段，谁先到？</strong>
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
<figure class="diagram" id="ferry-min-full" title="打乱四个片段，谁先到？"><img src="assets/diagrams/ferry-min.svg" width="480" height="400" alt="四种队首，一半会同时停下。甲有 a、b、c，乙有 b、c、d。并集里的四种片段做队首的机会相等。b 或 c 在最前，两边选到同一项；a 或 d 在最前，两边选到不同项。" /></figure>
<p><strong>四种队首，一半会同时停下</strong>甲有 a、b、c，乙有 b、c、d。并集里的四种片段做队首的机会相等。b 或 c 在最前，两边选到同一项；a 或 d 在最前，两边选到不同项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-min-1" title="1 / 4　先画出两张名单"><img src="assets/diagrams/ferry-min-1.svg" width="480" height="400" alt="先画出两张名单。每列是同一个片段。b 和 c 在两份说明中都出现；a 只属于甲，d 只属于乙。" /></figure>
<p><strong>先画出两张名单</strong>每列是同一个片段。b 和 c 在两份说明中都出现；a 只属于甲，d 只属于乙。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-min-2" title="2 / 4　同一把尺子，b 排第一"><img src="assets/diagrams/ferry-min-2.svg" width="480" height="400" alt="同一把尺子，b 排第一。共同顺序变成 b、d、a、c。两边在第一格同时停下，都选 b。这一位签名相同。" /></figure>
<p><strong>同一把尺子，b 排第一</strong>共同顺序变成 b、d、a、c。两边在第一格同时停下，都选 b。这一位签名相同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-min-3" title="3 / 4　换一次排列，让 d 排第一"><img src="assets/diagrams/ferry-min-3.svg" width="480" height="400" alt="换一次排列，让 d 排第一。顺序是 d、c、a、b。乙立刻停在 d，甲要走到第二格 c 才停。这一次没有匹配。" /></figure>
<p><strong>换一次排列，让 d 排第一</strong>顺序是 d、c、a、b。乙立刻停在 d，甲要走到第二格 c 才停。这一次没有匹配。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-min-4" title="4 / 4　把四种队首并排"><img src="assets/diagrams/ferry-min-4.svg" width="480" height="400" alt="把四种队首并排。只要队首来自交集，两边就停在同一格。看第一名就够了，后面三种片段怎么排都不影响是否一致。" /></figure>
<p><strong>把四种队首并排</strong>只要队首来自交集，两边就停在同一格。看第一名就够了，后面三种片段怎么排都不影响是否一致。</p>
</div>
</div>
</form>

这叫 **MinHash**。关键不是“最小”两个字，而是两边共用一份随机顺序。理想情况下，签名某一位相同的概率就是 Jaccard。换许多份独立顺序，拿相同位置占比估计相似度。

<details><summary>为什么等式成立？一百次就能精确到小数点后两位吗？</summary>

在不为空的两个集合上使用同一个均匀随机排列 $\pi$。看并集中最先出现的元素。若它属于交集，两边都取它；只属于一边，另一边取不到它。并集每个元素都等可能最先出现，因而

$$
\Pr[h_\pi(A)=h_\pi(B)]=\frac{|A\cap B|}{|A\cup B|}=J.
$$

四个不同片段共有 $4!=24$ 种排列，两个共同片段各有 $3!=6$ 种排在第一的办法，正好 12 次匹配。实际常用带种子的哈希近似随机排序，独立性与并列值要另看。

每一位是一次成功率为 $J$ 的独立试验。用 $k$ 位的匹配比例 $\widehat J$ 估计时，理想条件下

$$
\mathbb E[\widehat J]=J,\qquad \operatorname{Var}(\widehat J)=\frac{J(1-J)}{k}.
$$

换到课堂那一对集合，$J=0.6$，$k=100$，标准差约为 0.049。一次结果刚好 0.60，绝不是误差恒小于 0.01 的保证。

</details>

<details><summary>“片段”到底取多长？短到取不出一个怎么办？</summary>

通常先统一分词、规范化规则，再取连续的 n 个词或 token 作为一段，称作 n-gram。取集合之后，重复次数丢了，词序也只局部保留。删标点或统一大小写可能合并不同记录，改 n 还会改相似度本身。短文凑不出一个片段时，单独定义处理办法；空集没有最小元素，两边都空还会导致并集大小为零，不能拿一个共同空签名把所有短文并成一篇。

</details>

[课堂 31:26–37:29 · 五行矩阵和一百次演示](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=matrix)　[FineWeb 附录 E.1 · 5-gram、112 个函数](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-chance)

## 6. 有一段全对，能不能直接删？

现在不满足于估计一个数。目标是从一大批候选里先找出值得仔细比较的对。给每篇做 12 位签名，这次特意分成 **4 段，每段 3 位**。课堂起手例是 3 段、每段 4 位，注意别调换。这里每段叫一个 band。

先猜：甲乙两边都有 7、2、9，排列顺序不同，算不算整段命中？

<form class="rag-reel" id="ferry-bands" tabindex="-1" aria-labelledby="ferry-bands-title">
<div class="rag-toolbar">
<strong id="ferry-bands-title">十二个位置，哪一段给了通行证？</strong>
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
<figure class="diagram" id="ferry-bands-full" title="十二个位置，哪一段给了通行证？"><img src="assets/diagrams/ferry-bands.svg" width="480" height="400" alt="每行一段，左右按位置对读。左边是甲，右边是乙。只有第二段三个对应位置完全相等，因此两份说明进入候选。条件是段内全等、段间至少一段。" /></figure>
<p><strong>每行一段，左右按位置对读</strong>左边是甲，右边是乙。只有第二段三个对应位置完全相等，因此两份说明进入候选。条件是段内全等、段间至少一段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-bands-1" title="1 / 4　先看第一段的顺序"><img src="assets/diagrams/ferry-bands-1.svg" width="480" height="400" alt="先看第一段的顺序。甲是 7、2、9，乙是 2、7、9。虽然数字的集合一样，前两位调过顺序，所以这段不通过。" /></figure>
<p><strong>先看第一段的顺序</strong>甲是 7、2、9，乙是 2、7、9。虽然数字的集合一样，前两位调过顺序，所以这段不通过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-bands-2" title="2 / 4　第二段三对都相等"><img src="assets/diagrams/ferry-bands-2.svg" width="480" height="400" alt="第二段三对都相等。甲乙各是 4、8、1。比较的是左四对右四、左八对右八、左一对右一，不需要 4、8、1 彼此相等。" /></figure>
<p><strong>第二段三对都相等</strong>甲乙各是 4、8、1。比较的是左四对右四、左八对右八、左一对右一，不需要 4、8、1 彼此相等。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-bands-3" title="3 / 4　下面两段都不完整"><img src="assets/diagrams/ferry-bands-3.svg" width="480" height="400" alt="下面两段都不完整。第三段和第四段各差一个位置。它们没有贡献新的命中，但也不能推翻第二段。" /></figure>
<p><strong>下面两段都不完整</strong>第三段和第四段各差一个位置。它们没有贡献新的命中，但也不能推翻第二段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-bands-4" title="4 / 4　一段就可以送去复查"><img src="assets/diagrams/ferry-bands-4.svg" width="480" height="400" alt="一段就可以送去复查。汇总四段的结果：否、是、否、否。出现一个“是”就进入候选。下一步还要看你真正用什么条件判重复。" /></figure>
<p><strong>一段就可以送去复查</strong>汇总四段的结果：否、是、否、否。出现一个“是”就进入候选。下一步还要看你真正用什么条件判重复。</p>
</div>
</div>
</form>

这种用相似性来找候选的思路叫**局部敏感哈希**（LSH）。一段内每个位置都要对，能压低误撞。多给几段机会，又能捞回来一部分本来会错过的对。就像一道“与”套在一道“或”里面。

### 已知相似度是 0.8，能保证进候选吗？

<form class="rag-reel" id="ferry-lsh" tabindex="-1" aria-labelledby="ferry-lsh-title">
<div class="rag-toolbar">
<strong id="ferry-lsh-title">同一对文档，多给几次机会会怎样？</strong>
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
<figure class="diagram" id="ferry-lsh-full" title="同一对文档，多给几次机会会怎样？"><img src="assets/diagrams/ferry-lsh.svg" width="480" height="400" alt="横轴是真实相似度，纵轴是入选概率。蓝色曲线用四段、每段三位。相似度 0.5 和 0.8 的位置都还有不确定性。下方的细条把一次失败和四次都失败分开。" /></figure>
<p><strong>横轴是真实相似度，纵轴是入选概率</strong>蓝色曲线用四段、每段三位。相似度 0.5 和 0.8 的位置都还有不确定性。下方的细条把一次失败和四次都失败分开。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-lsh-1" title="1 / 4　一段三位，先连过三关"><img src="assets/diagrams/ferry-lsh-1.svg" width="480" height="400" alt="一段三位，先连过三关。在 0.8 处，每位相等的概率是八成。三位一起相等只有 0.512，一段没中的概率就是 0.488。" /></figure>
<p><strong>一段三位，先连过三关</strong>在 0.8 处，每位相等的概率是八成。三位一起相等只有 0.512，一段没中的概率就是 0.488。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-lsh-2" title="2 / 4　四次都不中才算漏掉"><img src="assets/diagrams/ferry-lsh-2.svg" width="480" height="400" alt="四次都不中才算漏掉。在独立假设下，四段都失手的概率约 0.0567。于是至少中一段约 0.9433，而不是百分之百。" /></figure>
<p><strong>四次都不中才算漏掉</strong>在独立假设下，四段都失手的概率约 0.0567。于是至少中一段约 0.9433，而不是百分之百。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-lsh-3" title="3 / 4　不太像也会进来"><img src="assets/diagrams/ferry-lsh-3.svg" width="480" height="400" alt="不太像也会进来。换成 0.5，一段全对的概率是 0.125。试四段，仍有约 0.414 的机会进候选。如果最终线是 0.6，这就是要排掉的误报。" /></figure>
<p><strong>不太像也会进来</strong>换成 0.5，一段全对的概率是 0.125。试四段，仍有约 0.414 的机会进候选。如果最终线是 0.6，这就是要排掉的误报。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-lsh-4" title="4 / 4　标出常说的转折位置"><img src="assets/diagrams/ferry-lsh-4.svg" width="480" height="400" alt="标出常说的转折位置。在约 0.630 处，单段命中为四分之一，四段至少中一次约 0.684。它既不是一道开关，也不是五成概率线。" /></figure>
<p><strong>标出常说的转折位置</strong>在约 0.630 处，单段命中为四分之一，四段至少中一次约 0.684。它既不是一道开关，也不是五成概率线。</p>
</div>
</div>
</form>

<details><summary>用失败的概率推导整条曲线；再看 9,000 位怎样分</summary>

令 $s$ 是真实相似度，$b$ 是段数，$r$ 是每段的行数，总位数 $k=br$。在理想独立假设下，一段命中概率为 $s^r$。把“一段都不中”扣掉，得到

$$
P(\text{入候选}\mid s)=1-(1-s^r)^b.
$$

固定段数加行，更难命中；固定行数加段，更容易命中。如果总位数不许变，两者并不能独立调。常说的转折位置 $s_*=(1/b)^{1/r}$ 来自令一段命中概率等于 $1/b$。在这个位置，总命中概率为 $1-(1-1/b)^b$，本例是 0.68359375，随段数增大趋近 $1-e^{-1}$。

| 口径 | 段数 | 每段行数 | 总位数 | 近似转折位置 |
| --- | ---: | ---: | ---: | ---: |
| 本页四段例子 | 4 | 3 | 12 | 0.6300 |
| 课堂最后的例子 | 20 | 450 | 9,000 | 0.9934 |
| FineWeb 图 13 所列 RefinedWeb | 450 | 20 | 9,000 | 0.7368 |
| FineWeb 自己 | 14 | 8 | 112 | 0.7190 |

两个 9,000 是不同的配置。把课堂举例时的指向与论文中列出的设置分开，不用一处的参数去纠正另一处的实验。再看实际代价：要算签名、存签名、在机器间搬桶。若一个桶挤了 $m$ 篇，展开所有候选就有 $m(m-1)/2$ 对；希望接近线性，不代表最坏情况也是线性。

</details>

[课堂 38:00–42:46 · “按位置相同”的改口](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=match)　[43:57–48:10 · 怎么调段数和行数](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ten)　[FineWeb 图 13 · 一道 75% 的软门槛](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-chance)

### 真相似度也验过了，为什么仍可能删掉不像的那一篇？

假设你的规则要求“候选还要核算真实相似度，达到 0.6 才连边”。在三份指南里，用 1、2、3 代表三个片段。先看 A 和 C，觉得它们应该合并吗？

<form class="rag-reel" id="ferry-chain" tabindex="-1" aria-labelledby="ferry-chain-title">
<div class="rag-toolbar">
<strong id="ferry-chain-title">两条合格边，能推出第三条边吗？</strong>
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
<figure class="diagram" id="ferry-chain-full" title="两条合格边，能推出第三条边吗？"><img src="assets/diagrams/ferry-chain.svg" width="480" height="400" alt="先看边，再看留下谁。A 只有 1、2；B 三种都有；C 只有 2、3。两条短边的相似度各是三分之二，两端却只有三分之一。选代表还会改变谁留下。" /></figure>
<p><strong>先看边，再看留下谁</strong>A 只有 1、2；B 三种都有；C 只有 2、3。两条短边的相似度各是三分之二，两端却只有三分之一。选代表还会改变谁留下。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-chain-1" title="1 / 4　把三份都送来验证"><img src="assets/diagrams/ferry-chain-1.svg" width="480" height="400" alt="把三份都送来验证。为了分清验证和聚类，假设三对全进了候选。虚线只表示待查，不是通过。" /></figure>
<p><strong>把三份都送来验证</strong>为了分清验证和聚类，假设三对全进了候选。虚线只表示待查，不是通过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-chain-2" title="2 / 4　沿两条短边算"><img src="assets/diagrams/ferry-chain-2.svg" width="480" height="400" alt="沿两条短边算。A、B 共有 1、2；B、C 共有 2、3。两对的并集都有三项，2/3 大于 0.6，两条边都能建。" /></figure>
<p><strong>沿两条短边算</strong>A、B 共有 1、2；B、C 共有 2、3。两对的并集都有三项，2/3 大于 0.6，两条边都能建。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-chain-3" title="3 / 4　单看两端却不够"><img src="assets/diagrams/ferry-chain-3.svg" width="480" height="400" alt="单看两端却不够。A、C 只共有 2，并集仍有三项。1/3 低于 0.6，这一对不连边。三点仍能通过 B 相通。" /></figure>
<p><strong>单看两端却不够</strong>A、C 只共有 2，并集仍有三项。1/3 低于 0.6，这一对不连边。三点仍能通过 B 相通。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-chain-4" title="4 / 4　若每个连通分量只留 A"><img src="assets/diagrams/ferry-chain-4.svg" width="480" height="400" alt="若每个连通分量只留 A。把经 B 能走到的都看作同一组，最后 C 也消失了。删 C 的依据是传递成组，不是它和 A 通过了直接比较。" /></figure>
<p><strong>若每个连通分量只留 A</strong>把经 B 能走到的都看作同一组，最后 C 也消失了。删 C 的依据是传递成组，不是它和 A 通过了直接比较。</p>
</div>
</div>
</form>

**候选、核验、成组、选代表，是四次不同的决定。** 核验能剔除入选的误报，找不回没进候选的对。就算核验精确，也只对所选的片段表示精确，并不保证语义等价。比如只改了发船时刻的新公告，绝大多数片段仍相同，却可能是最值得保留的一份。

<details><summary>把表示、候选、验证和保留连成一张检查表</summary>

<figure class="diagram" id="dedup-contract" title="按真实 Jaccard 复查的流程与连通反例"><img src="assets/dedup-contract.svg" width="640" height="930" alt="先确定片段表示，再按签名产生候选并以实际集合核验，最后成簇选代表；连通的两个端点可能只有三分之一相似。" /></figure>

至少留下规范化方式、片段长度、桶大小、候选数、实际通过的边、组件以及选择代表的理由。大桶要估算内存和跨机搬运。上图选择“核验后才建边”；若比较的方法直接按桶碰撞建边，记录也要换成对应口径。

</details>

[FineWeb §3.4 · 直接按碰撞成簇](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-cluster) 与 [A4 的验证要求](#/c/stanford-cs336-2026/lab/a4-data?v=guide)并不相同。别替论文加上它没有做的核验，也别把实验要求的核验省掉。

## 7. 用什么单位分那十亿份预算？

现在回到游记 8 亿、指南 2,000 万这两份库存。先别急着填 80% 和 20%。你说的“份”，究竟是文档、序列，还是 token？

<form class="rag-reel" id="ferry-batch" tabindex="-1" aria-labelledby="ferry-batch-title">
<div class="rag-toolbar">
<strong id="ferry-batch-title">每边抽一篇，就叫一半一半吗？</strong>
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
<figure class="diagram" id="ferry-batch-full" title="每边抽一篇，就叫一半一半吗？"><img src="assets/diagrams/ferry-batch.svg" width="480" height="400" alt="篇数相等，长度可能不同。另看一个不等长的批次：短指南一百个 token，长游记九百个。等篇数抽到的 token 是一比九。改按等长的序列计费，比例才跟序列数一致。" /></figure>
<p><strong>篇数相等，长度可能不同</strong>另看一个不等长的批次：短指南一百个 token，长游记九百个。等篇数抽到的 token 是一比九。改按等长的序列计费，比例才跟序列数一致。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-batch-1" title="1 / 4　两个位置，各拿一篇"><img src="assets/diagrams/ferry-batch-1.svg" width="480" height="400" alt="两个位置，各拿一篇。本例暂时取消每页等长的约定。第一篇来自指南，第二篇来自游记，文档数是一比一。" /></figure>
<p><strong>两个位置，各拿一篇</strong>本例暂时取消每页等长的约定。第一篇来自指南，第二篇来自游记，文档数是一比一。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-batch-2" title="2 / 4　把文档摊开成 token"><img src="assets/diagrams/ferry-batch-2.svg" width="480" height="400" alt="把文档摊开成 token。游记能排满九个百格，指南只能填一个。若每类长期各抽一半文档，且平均长度如此，指南只贡献一成 token。" /></figure>
<p><strong>把文档摊开成 token</strong>游记能排满九个百格，指南只能填一个。若每类长期各抽一半文档，且平均长度如此，指南只贡献一成 token。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-batch-3" title="3 / 4　把计量单位改成等长序列"><img src="assets/diagrams/ferry-batch-3.svg" width="480" height="400" alt="把计量单位改成等长序列。每个训练位置都要一百个有效 token。先各放一条序列，长文余下的内容留给后续，不是扔掉。" /></figure>
<p><strong>把计量单位改成等长序列</strong>每个训练位置都要一百个有效 token。先各放一条序列，长文余下的内容留给后续，不是扔掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-batch-4" title="4 / 4　这次才各贡献一半"><img src="assets/diagrams/ferry-batch-4.svg" width="480" height="400" alt="这次才各贡献一半。示例批次用了两条等长序列，每类一条、各一百个 token。真实抽样只在长期接近设定比例，不要求每批刚好一样。" /></figure>
<p><strong>这次才各贡献一半</strong>示例批次用了两条等长序列，每类一条、各一百个 token。真实抽样只在长期接近设定比例，不要求每批刚好一样。</p>
</div>
</div>
</form>

一般在 batch 里给每条序列选来源，不是每个 token 都换话题。若训练还要打包、截断、填充或屏蔽部分损失，得写清哪些位置计入预算。[课堂问答 57:10–58:25](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-batch)

按来源均匀分，指南会拿到 5 亿，读 **25 轮**。按库存比例分，两边都读约 **1.22 轮**，可指南只占约 2.44%。也可以把库存先开平方再按比例分，居于两者之间。哪种合适，取决于是否确实需要更多指南，以及重读的代价。

### 如果规定最多三轮，空出来的预算给谁？

<form class="rag-reel" id="ferry-limits" tabindex="-1" aria-labelledby="ferry-limits-title">
<div class="rag-toolbar">
<strong id="ferry-limits-title">把轮数上限换成 token 额度</strong>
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
<figure class="diagram" id="ferry-limits-full" title="把轮数上限换成 token 额度"><img src="assets/diagrams/ferry-limits.svg" width="480" height="400" alt="先看两成为什么装不下。仍训练十亿，指南每轮只能提供两千万。最多三轮时，它能承担六千万，余下九亿四千万要交给游记，或者重新考虑总预算。" /></figure>
<p><strong>先看两成为什么装不下</strong>仍训练十亿，指南每轮只能提供两千万。最多三轮时，它能承担六千万，余下九亿四千万要交给游记，或者重新考虑总预算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-limits-1" title="1 / 4　原配方先分出两亿"><img src="assets/diagrams/ferry-limits-1.svg" width="480" height="400" alt="原配方先分出两亿。指南这边要两亿。用两千万作一格，得占十格。游记的八亿另计。" /></figure>
<p><strong>原配方先分出两亿</strong>指南这边要两亿。用两千万作一格，得占十格。游记的八亿另计。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-limits-2" title="2 / 4　画出三轮的上限"><img src="assets/diagrams/ferry-limits-2.svg" width="480" height="400" alt="画出三轮的上限。只放得下三格，右边七格越线。把轮数乘以每轮两千万，才和横轴上的 token 对得上。" /></figure>
<p><strong>画出三轮的上限</strong>只放得下三格，右边七格越线。把轮数乘以每轮两千万，才和横轴上的 token 对得上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-limits-3" title="3 / 4　把多出的七格退回"><img src="assets/diagrams/ferry-limits-3.svg" width="480" height="400" alt="把多出的七格退回。退回一亿四千万，指南还占六千万，也就是总预算的 6%。这一步还没有把十亿全部分完。" /></figure>
<p><strong>把多出的七格退回</strong>退回一亿四千万，指南还占六千万，也就是总预算的 6%。这一步还没有把十亿全部分完。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-limits-4" title="4 / 4　把余额分给游记"><img src="assets/diagrams/ferry-limits-4.svg" width="480" height="400" alt="把余额分给游记。游记从八亿增到九亿四千万，约 1.175 轮；指南正好三轮。两边都不过线，预算才闭合。" /></figure>
<p><strong>把余额分给游记</strong>游记从八亿增到九亿四千万，约 1.175 轮；指南正好三轮。两边都不过线，预算才闭合。</p>
</div>
</div>
</form>

<details><summary>上限、可行性和温度式配比的式子</summary>

第 $s$ 个来源的可用库存为 $D_s$，按有效 token 计的份额为 $p_s$，总训练量为 $B$。各份额非负且总和为 1。有库存时，平均重复轮数为

$$
e_s=\frac{p_sB}{D_s},\qquad e_s\le C\iff p_sB\le CD_s.
$$

$C$ 是轮数，不能直接与请求的 token 数比较。若 $B>C\sum_s D_s$，就算所有库都读到上限也不够。比如本例若硬限一轮，两份库存合计只有 8.2 亿，短缺 1.8 亿，调权重无解。零库存不能承担正份额。

温度式平滑可写作 $p_s=D_s^\alpha/\sum_jD_j^\alpha$。对正库存，$\alpha=0$ 是来源均匀，$\alpha=1$ 是按量分配。UniMax 的思路更直接：尽量均匀，触顶的来源先封住，把剩余额度重新分配。三轮是本页假定的限制，绝不是实验发现的安全轮数。

**再换一份大库。** 若游记改成 50 亿，指南仍是 2,000 万，原配比下游记只用 $8/50=0.16$ 轮；指南照旧十轮。只看某份材料占总库存百分之几，仍然算不出重读多少次。

</details>

[课堂 53:39–57:10 · 五十轮不是建议](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=high)　[58:25–60:00 · 先把上限的单位对齐](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=unimax)　[DCLM 表 6 · 谁占用了谁的预算](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-replace)

## 8. 小实验拿第一的配方，放大还好吗？

假设你给小模型试了几种指南比例，拿每次训练的开发集损失拟合一条曲线。以后不用真训，给一个新比例就能估个分。沿曲线找到最低的地方，这叫**回归式混合**。先猜一个陷阱：大多数点都估得准，挑出的最低点就一定好吗？

<form class="rag-reel" id="ferry-reg" tabindex="-1" aria-labelledby="ferry-reg-title">
<div class="rag-toolbar">
<strong id="ferry-reg-title">最想用的那个点，可能恰好没测过</strong>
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
<figure class="diagram" id="ferry-reg-full" title="最想用的那个点，可能恰好没测过"><img src="assets/diagrams/ferry-reg.svg" width="480" height="400" alt="先找点，再看线。这是编者假设的四次小试验。横轴是指南份额，纵轴是开发损失，低一些好。虚线外推偏爱八成指南，补测点却高于已知最好点。" /></figure>
<p><strong>先找点，再看线</strong>这是编者假设的四次小试验。横轴是指南份额，纵轴是开发损失，低一些好。虚线外推偏爱八成指南，补测点却高于已知最好点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-reg-1" title="1 / 4　先试三个比例"><img src="assets/diagrams/ferry-reg-1.svg" width="480" height="400" alt="先试三个比例。指南 10%、20%、30%，假设损失为 3.2、3.0、2.8。三点都落在低配比区。" /></figure>
<p><strong>先试三个比例</strong>指南 10%、20%、30%，假设损失为 3.2、3.0、2.8。三点都落在低配比区。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-reg-2" title="2 / 4　用直线把它们连起来"><img src="assets/diagrams/ferry-reg-2.svg" width="480" height="400" alt="用直线把它们连起来。在试过的地方，份额每加十个百分点，假想损失都降 0.2。直线完全穿过三个点。" /></figure>
<p><strong>用直线把它们连起来</strong>在试过的地方，份额每加十个百分点，假想损失都降 0.2。直线完全穿过三个点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-reg-3" title="3 / 4　让拟合器在一成到八成之间选"><img src="assets/diagrams/ferry-reg-3.svg" width="480" height="400" alt="让拟合器在一成到八成之间选。直线一直往下，到 80% 报 1.8。它挑的是边界，那里离上一个试验点隔了五十个百分点。" /></figure>
<p><strong>让拟合器在一成到八成之间选</strong>直线一直往下，到 80% 报 1.8。它挑的是边界，那里离上一个试验点隔了五十个百分点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-reg-4" title="4 / 4　在推荐的配比补一次对照"><img src="assets/diagrams/ferry-reg-4.svg" width="480" height="400" alt="在推荐的配比补一次对照。假设补测损失是 3.6，反而比 30% 的 2.8 高。线在已有点上全对，仍可能把我们带到坏配方。" /></figure>
<p><strong>在推荐的配比补一次对照</strong>假设补测损失是 3.6，反而比 30% 的 2.8 高。线在已有点上全对，仍可能把我们带到坏配方。</p>
</div>
</div>
</form>

这还没谈换模型。先有**目标问题**：如果开发集全问开船时间，增加指南比例就很诱人；一旦改问“西码头雨天排队是什么体验”，游记反而重要。再有**搜索问题**：优化器专挑预测最漂亮的地方，正可能挑到缺少试验支撑的极端值。最后才是**规模问题**：小模型没重复，大模型可能在背书。

[课堂 60:00–66:24 · 最小值附近与跨规模的两次冒险](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=two-hopes)　[DCLM 图 3 · 高相关能保证每一名都不变吗](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-scale)

### 把小实验也置于缺货的条件下

把训练预算从 10 亿缩到 1,000 万，仍给指南 20%。原来需要指南 2 亿，现在只要 200 万。小模型如果照旧拿全库，连一遍都读不完。它根本没机会发现重读十遍的代价。

<form class="rag-reel" id="ferry-proxy" tabindex="-1" aria-labelledby="ferry-proxy-title">
<div class="rag-toolbar">
<strong id="ferry-proxy-title">缩小预算时，库存要不要一起缩？</strong>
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
<figure class="diagram" id="ferry-proxy-full" title="缩小预算时，库存要不要一起缩？"><img src="assets/diagrams/ferry-proxy.svg" width="480" height="400" alt="同样两成，三种读法。大训练读十轮，天真的小训练只读十分之一轮。把指南和游记的可用库存也按百分之一缩，小训练又遇到十轮的压力。" /></figure>
<p><strong>同样两成，三种读法</strong>大训练读十轮，天真的小训练只读十分之一轮。把指南和游记的可用库存也按百分之一缩，小训练又遇到十轮的压力。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-proxy-1" title="1 / 4　大训练先算指南这一侧"><img src="assets/diagrams/ferry-proxy-1.svg" width="480" height="400" alt="大训练先算指南这一侧。两亿请求，库存两千万。每圈代表一轮，十圈正好用完指南份额。" /></figure>
<p><strong>大训练先算指南这一侧</strong>两亿请求，库存两千万。每圈代表一轮，十圈正好用完指南份额。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-proxy-2" title="2 / 4　只缩训练预算"><img src="assets/diagrams/ferry-proxy-2.svg" width="480" height="400" alt="只缩训练预算。小训练只请求两百万，仍有两千万可用。第一圈也只走十分之一，后面九圈全空。" /></figure>
<p><strong>只缩训练预算</strong>小训练只请求两百万，仍有两千万可用。第一圈也只走十分之一，后面九圈全空。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-proxy-3" title="3 / 4　再把两类库存都缩到百分之一"><img src="assets/diagrams/ferry-proxy-3.svg" width="480" height="400" alt="再把两类库存都缩到百分之一。游记八亿缩到八百万，指南两千万缩到二十万。小训练要的两百万指南现在得反复取了。" /></figure>
<p><strong>再把两类库存都缩到百分之一</strong>游记八亿缩到八百万，指南两千万缩到二十万。小训练要的两百万指南现在得反复取了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-proxy-4" title="4 / 4　重读压力重新对齐"><img src="assets/diagrams/ferry-proxy-4.svg" width="480" height="400" alt="重读压力重新对齐。指南两百万除以二十万又是十轮。游记八百万除以八百万，仍是一轮。只对齐平均轮数，实际读到的句子已经不同。" /></figure>
<p><strong>重读压力重新对齐</strong>指南两百万除以二十万又是十轮。游记八百万除以八百万，仍是一轮。只对齐平均轮数，实际读到的句子已经不同。</p>
</div>
</div>
</form>

这叫**模拟轮次**。有个风险正好发生在最关心的地方：两万份不同时刻表按百分之一抽，只剩 200 份。若某条偏远航线只有一份说明，等概率不放回抽 200 份，错过它的概率高达 99%。要记录采样单位、随机种子、剩余量与主题覆盖。对稀有域规定最低暴露量时，也要承认它改变了抽样方案。

<details><summary>为什么轮数能对齐，能力却不保证相同？</summary>

预算和所有正库存都乘同一个比例 $\rho$，保持权重不动：

$$
e_s^{\mathrm{small}}=\frac{p_s\rho B}{\rho D_s}=\frac{p_sB}{D_s}.
$$

这个约分只证明平均量相等。模型大小、优化路径、取整和保留下来的具体内容都没出现在式子里。按主题与质量把同一来源切成格子，可以细调配比，也会让小格更容易被取整成零。用简单基线对照，给候选做实训确认，把最后的测试与挑配方的开发集分开。

</details>

[课堂 66:24–70:43 · 缩小两边的分母](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=simulated)　[70:43–71:43 · 小来源消失怎么办](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-small)　[71:43–72:56 · 同一份库内怎样配比](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-grid)

## 9. 再生成八个回答，算不算多了八道题？

想让模型学会回答旅客，不妨从时刻表造题。把“西码头能赶上 08:10 吗”交给教师八次，可能得到八种不同说法。要是其中七条用来训练，剩下一条当考试，看起来训练和验证没有一句重样。问题在哪儿？

<form class="rag-reel" id="ferry-split" tabindex="-1" aria-labelledby="ferry-split-title">
<div class="rag-toolbar">
<strong id="ferry-split-title">先按题分，还是先按回答分？</strong>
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
<figure class="diagram" id="ferry-split-full" title="先按题分，还是先按回答分？"><img src="assets/diagrams/ferry-split.svg" width="480" height="400" alt="数清提示组和回答条数。一百道题各取八个回答，得到八百条记录。换一种切法，同题的不同回答就可能同时落入训练和验证。图里放大其中两道题。" /></figure>
<p><strong>数清提示组和回答条数</strong>一百道题各取八个回答，得到八百条记录。换一种切法，同题的不同回答就可能同时落入训练和验证。图里放大其中两道题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ferry-split-1" title="1 / 4　先有两道不同的题"><img src="assets/diagrams/ferry-split-1.svg" width="480" height="400" alt="先有两道不同的题。甲问西码头，乙问东码头。它们是两个提示组；这里假定两组之间没有共同的派生关系。" /></figure>
<p><strong>先有两道不同的题</strong>甲问西码头，乙问东码头。它们是两个提示组；这里假定两组之间没有共同的派生关系。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ferry-split-2" title="2 / 4　每道题各生成八条回答"><img src="assets/diagrams/ferry-split-2.svg" width="480" height="400" alt="每道题各生成八条回答。每排八格，总共十六条。用同样的办法给一百个提示采样，得到八百条，不是八百道题。" /></figure>
<p><strong>每道题各生成八条回答</strong>每排八格，总共十六条。用同样的办法给一百个提示采样，得到八百条，不是八百道题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ferry-split-3" title="3 / 4　按回答切，题目穿过边界"><img src="assets/diagrams/ferry-split-3.svg" width="480" height="400" alt="按回答切，题目穿过边界。每排前七格训练，最后一格验证。两道题都出现在两边，连问法也不用换就能碰到见过的问题。" /></figure>
<p><strong>按回答切，题目穿过边界</strong>每排前七格训练，最后一格验证。两道题都出现在两边，连问法也不用换就能碰到见过的问题。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ferry-split-4" title="4 / 4　先按提示及派生关系归组"><img src="assets/diagrams/ferry-split-4.svg" width="480" height="400" alt="先按提示及派生关系归组。示意把甲组全给训练，乙组全给验证。若两题都从同一份公告变来，还应往上追，按公告或任务家族分组。" /></figure>
<p><strong>先按提示及派生关系归组</strong>示意把甲组全给训练，乙组全给验证。若两题都从同一份公告变来，还应往上追，按公告或任务家族分组。</p>
</div>
</div>
</form>

题、环境和响应是三层东西。你可以把航线、问题、回答全编出来；也可以拿真实港口网站，编一个旅客需求；还可以从真实咨询中抽问题，请教师另写答案。**合成的是哪一层，决定你缺哪一种证据。**

- 真实环境不保证编出的任务像用户需求。真实问题也不能保证教师给出了正确答案。
- 有时合成的是用来筛选文本的标签，网页本身仍是真人写的，见 [FineWeb-Edu](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-teacher)。
- 代码任务可以收集不依赖运行反馈的操作轨迹，省去逐个搭环境的费用。没执行过，就没有通过测试的证据。还得防止教师看见将来的修复提交。
- 教师自己更会做题，不保证它留下的过程更适合这个学生。只挑短的、容易验证的答案，也会改变任务难度和行为分布。

<details><summary>合成一批新材料，怎样判断有没有真的增加信息？</summary>

先列任务、环境和教师输出各自的使用条件，保留必要的来源与派生关系。分别数环境、独立任务和响应，写清教师能看到的版本；区别人工核验、外部事实、执行测试和未经验证。再看筛选前后，哪些难题被排除了。最后固定训练预算和隔离的评测，比较“加入新题”“同题多答”“重读原题”，才能分辨增益可能来自哪里。合成数据不会抹掉原有许可、隐私或泄漏风险。

</details>

[课堂 74:52–77:46 · 7.5 万题到 120 万条回答](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=answers)　[77:46–81:45 · 真实仓库和无执行反馈](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=execution)　[81:45–83:44 · 任务、PR、轨迹分别数](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=million)

## 10. 回答开头的旅客，先查哪里？

**不能在西码头坐到表里那班 08:10 的船。西码头这一班是 09:40，去南岸。** 回到那份错误回答，先看同一页抽取后是否还保留行界，再看正确版本是否被筛掉或并掉；都没问题，才值得追问重复、混合和评测。只看答案错了这一件事，还不能断定是哪一步。

<details><summary>用一张图沿流水线倒查</summary>

<figure class="diagram" id="pipeline-distribution" title="从训练预算倒着查到原始结构"><img src="assets/pipeline-distribution.svg" width="640" height="800" alt="保存原始来源，检查抽取关系、过滤偏好、去重代表和混合后的重复轮数。处理顺序可能改变结果。" /></figure>

</details>

<details><summary>英语分类分数为 0.95，是否说明 95% 的词是英语？</summary>

不是。它取决于标签、训练抽样和校准，通常不是词级计数。短句、混合语言和方言还可能使判断不可靠。[回到分数反例](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-score)

</details>

<details><summary>两道筛选换顺序，一定改变最后的文章吗？</summary>

不会。若是对不变文本的两个固定布尔条件，最后都是交集。引入依赖其他文档的代表选择、改写文本或重估门槛，结果才可能不同。[试试甲乙两份记录](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-order)

</details>

<details><summary>一段签名命中，为什么还要重算？同一组能保证两两相似吗？</summary>

若要求真实 Jaccard 达标，候选仍可能是假阳性，得核算。核算不能找回漏掉的对。即使每条实际存在的边都达标，沿边相连的两端也可能只有三分之一相似。[回看三点反例](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-chain)

</details>

<details><summary>指南只占库存的 1%，给它 20% 一定太多吗？</summary>

相对全库的平均暴露量放大了二十倍，但绝对轮数还要看总训练量。总库存若是预算的一百倍，指南只读 0.2 轮；总库存若恰等于预算，就得读二十轮。

</details>

<details><summary>小训练也读十轮，能认定放大仍最优吗？</summary>

不能。重复量对上了，模型、优化过程和稀有航线覆盖都可能不同。比例一缩，小类还可能直接消失。[看下采样](#/c/stanford-cs336-2026/lec/lec14?v=notes&section=ferry-proxy)

</details>

<details><summary>八百条记录意味着八百个独立任务吗？</summary>

一百题每题八答也有八百条。按提示分还不够时，再按共同的原始公告、仓库或任务祖先分。不同的回答未必代表不同的知识。

</details>

<details><summary>去重、脱敏、质量筛选都做过，能证明使用合规且没有污染吗？</summary>

不能。要分别看使用权限、隐私覆盖、评测隔离和检测范围。指定方法没有检出，不等于不存在。[回看两项测试的干预](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-overlap)　[第 12 讲 · 评测](#/c/stanford-cs336-2026/lec/lec12?v=notes)

</details>

## 按问题回到课堂

左列按本片英文字幕的主题起点向下取整到秒，链接指向附近的事件或问答。讲述时间不等于屏幕换行时刻。开头至 00:05.240、84:40.180 以后没有字幕；[精确边界与缺词](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=end)列在译稿最后。

| 讲述范围 | 课堂问题 |
| --- | --- |
| 00:00–01:17 | [服务、归档与加工后的材料](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=raw) |
| 01:17–06:56 | [什么是正文，为什么要重抓 PDF](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=pdf) |
| 06:56–11:27 | [目标、原料与评分](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=score) |
| 11:27–17:25 | [语种、数学、正例选择与毒性](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=language) |
| 17:25–22:55 | [训练长度、门槛和重复试验](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=epochs) |
| 22:55–31:26 | [为什么整篇、三句话、一个短键不是一回事](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=exact) |
| 31:26–37:29 | [MinHash 的第一名](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=matrix) |
| 37:29–43:57 | [按位置对读，怎样算至少中一段](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=any-band) |
| 43:57–49:21 | [改变段数、改变行数与跨库比较](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=turn) |
| 49:21–53:39 | [手调、均匀和按比例混合](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=baseline) |
| 53:39–58:25 | [五十轮和批次内的抽样](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-fifty) |
| 58:25–60:00 | [封顶时的单位](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=unimax) |
| 60:00–66:24 | [怎样找混合权重，为什么会过拟合目标](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=regression) |
| 66:24–70:43 | [小模型怎样经历大模型的短缺](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=simulated) |
| 70:43–72:56 | [小来源与库内主题、质量网格](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=ask-grid) |
| 72:56–77:46 | [教师、独立题数与回答数](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=teacher) |
| 77:46–81:45 | [给真实仓库造题，或收集不运行代码的轨迹](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=smith) |
| 81:45–83:44 | [扩大轨迹量级，哪些证据没有跟着增加](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=rebench) |
| 83:44–84:46 | [课堂总结、掌声标记与片尾](#/c/stanford-cs336-2026/lec/lec14?v=draft&section=close) |

## 来源与延伸阅读

- Percy Liang，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)，第 14 讲 Data，课表日期 2026 年 5 月 13 日。Stanford Online 于 5 月 27 日发布，5sxHosTLPF8，84:46；授课与上传日期分开。课堂讲述、预览、改口和疑词见[逐段译稿](#/c/stanford-cs336-2026/lec/lec14?v=draft)。
- [固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_14.py)：L39–142 抽取和过滤，L145–321 去重，L331–406 混合，L409–460 后训练材料。2026-09-12 的学期后版本；其中 MinHash 单次断言、LSH 转折位置和轮数上限的条件已在本页分开解释。
- 编者阅读：[FineWeb v2，§§3–5、附录 B 与 E.1](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-trial)；[DataComp-LM v4，§§3–4、附录 C](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-budget)。两篇的核心译文、版本、许可与完整署名集中在课程资料。不是 A4 额外指定阅读。
- 旅客问答、保留率、短片段、配比和损失线都是自拟例子或独立推算，不是课堂的原始样本、实际训练成绩或作业答案。
