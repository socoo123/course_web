---
source: Common Crawl Foundation · CC-MAIN-2026-17、格式说明与勘误；IIPC · WARC 1.1；Rae 等 · Gopher，arXiv:2112.11446v2
license: 独立中文精读、编者复算和原创图解，非原文译本。文档、论文与存档中的作品各有其使用条件。
status: Common Crawl 发布页及 Gopher 论文见课堂线索；格式标准、索引和勘误是编者配读。原始发布数字与教学样例分列，未复现实验。
---

# 索引里找到了这篇文章，模型就读过它吗？

同一个土星词条，官方示例给了一份网页响应和一份抽好的纯文本。能不能把两份直接对齐，量出抽取器删了多少？先猜。翻到[两张记录卡](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=saturn)，只要比对两个字段，就能否掉这个实验。

另一道题方向相反。Gopher 的训练量只相当于总库存的约八分之一，按论文表格分预算，却有一库能分到超过自身库存的量。哪一库？[先看六行数](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=gopher-mix)。

这两道题贯穿两组独立阅读。前一组读公共网页存档，后一组读一套具体训练配方。**Gopher 的材料收集于 2020 年，不是拿 2026 年这批网页训练的。** 两组之间相通的是查证的方法，不是同一条实际生产线。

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

## 1. 四月发布表里的 21.9 亿，数的是什么？

Common Crawl 的 2026 年 4 月发布记录给出批号 **CC-MAIN-2026-17**，采集窗口为 4 月 10 日至 23 日。把标题里的大数往下读，会遇见四种对象。

| 项目 | 发布页数字 | 上游究竟数了什么 |
| --- | ---: | --- |
| 页面抓取 | 21.9 亿 | 这批中的页面，不是不同事实的数目 |
| 主机 | 4,320 万 | 提供这些页面的主机，例如不同子域可能各算一个 |
| 注册域 | 3,540 万 | 按注册域归并，不能直接当成组织或作者 |
| 新 URL | 6.605 亿 | 按项目口径，此前各批都未访问过的地址 |

<form class="rag-reel" id="april-count" tabindex="-1" aria-labelledby="april-count-title">
<div class="rag-toolbar">
<strong id="april-count-title">一个注册域、两个主机名、三次取得</strong>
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
<figure class="diagram" id="april-count-full" title="一个注册域、两个主机名、三次取得"><img src="assets/reading/april-count.svg" width="500" height="390" alt="编者示意：两个主机名归到一个注册域，三个地址中只有一个此前没访问过。下方换回真批次的量级。主机、地址、新内容不是同一个数。" /></figure>
<p><strong>从小图换回发布表</strong>编者示意：两个主机名归到一个注册域，三个地址中只有一个此前没访问过。下方换回真批次的量级。主机、地址、新内容不是同一个数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="april-count-1" title="1 / 4　从注册域出发"><img src="assets/reading/april-count-1.svg" width="500" height="390" alt="自拟域名下有两个主机。把它们按注册域归并，计数从二变一，却没有丢掉任何页面。" /></figure>
<p><strong>从注册域出发</strong>自拟域名下有两个主机。把它们按注册域归并，计数从二变一，却没有丢掉任何页面。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="april-count-2" title="2 / 4　加上三个地址"><img src="assets/reading/april-count-2.svg" width="500" height="390" alt="主机甲有两个地址，主机乙有一个。三次取得是三条记录，不能顺手写成三个域。" /></figure>
<p><strong>加上三个地址</strong>主机甲有两个地址，主机乙有一个。三次取得是三条记录，不能顺手写成三个域。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="april-count-3" title="3 / 4　把旧清单拿出来"><img src="assets/reading/april-count-3.svg" width="500" height="390" alt="历史清单里已有 A、C，只有 B 是新地址。哪怕 A 的内容改过，也不因此得到第二个新 URL。" /></figure>
<p><strong>把旧清单拿出来</strong>历史清单里已有 A、C，只有 B 是新地址。哪怕 A 的内容改过，也不因此得到第二个新 URL。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="april-count-4" title="4 / 4　换到四月的分母"><img src="assets/reading/april-count-4.svg" width="500" height="390" alt="发布页的 6.605 亿新 URL 除以 21.9 亿页面，约为每百次页面抓取对应 30.2 个新地址。图上三条只是示意，没有用它们估计全批。" /></figure>
<p><strong>换到四月的分母</strong>发布页的 6.605 亿新 URL 除以 21.9 亿页面，约为每百次页面抓取对应 30.2 个新地址。图上三条只是示意，没有用它们估计全批。</p>
</div>
</div>
</form>

新地址可能是旧文的转载；老地址可能刚换上全新的内容。发布表这两个数相除，只能得到一项按记录归一的量。尤其不能倒过来说「旧内容占 69.8%」，也不能当作「收到了全网三成的新文章」。还缺历史内容对应关系，以及全网那一侧的分母。

> **和课堂核对**　[33:23–33:41](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=april) 谈的是一次抓取的大致量级。正式发布页写 379.2 **TiB** 未压缩内容。讲义的 372.2 **TB** 不仅数字不同，单位也不同，不拿其中一个自动替换另一个。

### 要知道漏掉多少，得先有一份想找的清单

FAQ 对 CCBot 的描述里有几层选择：从抓取数据库选候选，按主机分发，先检查爬虫规则，再请求获准访问的页面。该说明写明当时不执行 JavaScript，也不使用 Cookie；站点地图可以提供线索，不保证整站归档。即使在一个站内抽样，也不能据此推出全网每个页面有相同的入样概率。

来做一次有标准答案的核查。五个应当收录的目标地址是 A、B、C、D、E。某次审查汇总了两批的五条可用响应，依次来自 A、A、B、C、X。**五对五，真能算全覆盖吗？**

<form class="rag-reel" id="coverage" tabindex="-1" aria-labelledby="coverage-title">
<div class="rag-toolbar">
<strong id="coverage-title">有五条记录，为什么只覆盖 60%？</strong>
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
<figure class="diagram" id="coverage-full" title="有五条记录，为什么只覆盖 60%？"><img src="assets/reading/coverage.svg" width="500" height="390" alt="重复的 A 只能填一个目标格；X 是清单以外的地址。三格对上，D、E 空着。换成以实际取得的不同地址为分母，又是另一个比率。" /></figure>
<p><strong>上排是目标，下排是实际取得</strong>重复的 A 只能填一个目标格；X 是清单以外的地址。三格对上，D、E 空着。换成以实际取得的不同地址为分母，又是另一个比率。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="coverage-1" title="1 / 4　先固定目标"><img src="assets/reading/coverage-1.svg" width="500" height="390" alt="目标清单里有五个不同的地址。在看抓取结果前选定它们，不能等看完再把没找到的从分母删掉。" /></figure>
<p><strong>先固定目标</strong>目标清单里有五个不同的地址。在看抓取结果前选定它们，不能等看完再把没找到的从分母删掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="coverage-2" title="2 / 4　放入两批记录"><img src="assets/reading/coverage-2.svg" width="500" height="390" alt="五个返回里，A 来了两次，X 不在目标里。记录条数正好五，只是一次巧合。" /></figure>
<p><strong>放入两批记录</strong>五个返回里，A 来了两次，X 不在目标里。记录条数正好五，只是一次巧合。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="coverage-3" title="3 / 4　按地址合并再连线"><img src="assets/reading/coverage-3.svg" width="500" height="390" alt="A 的两个版本共用一个地址，另外还有 B、C、X。不同地址四个，与清单相交的只有 A、B、C。" /></figure>
<p><strong>按地址合并再连线</strong>A 的两个版本共用一个地址，另外还有 B、C、X。不同地址四个，与清单相交的只有 A、B、C。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="coverage-4" title="4 / 4　把没接上的也数出来"><img src="assets/reading/coverage-4.svg" width="500" height="390" alt="目标命中 3 / 5 = 60%；已取得的四个不同地址中，3 / 4 = 75% 属于目标。后一个比例不能代替前一个。" /></figure>
<p><strong>把没接上的也数出来</strong>目标命中 3 / 5 = 60%；已取得的四个不同地址中，3 / 4 = 75% 属于目标。后一个比例不能代替前一个。</p>
</div>
</div>
</form>

这回答的是**地址曾命中**，不是「命中了要求的版本」或「正文能用」。要改问版本，把清单改成地址与时间窗的组合；要改问表格，把验收单元改成带列名的目标行。回看[十二批只得到 17 GB 的课堂例子](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=missing)，缺的是同一目标清单和同一处理口径，不是再做一次长除法。

## 2. 三列文件，为什么不能当成三份新数据？

同一次四月发布，文件清单里有下面三行。每一行都是十万个文件，压缩后的量却相差很大。先问任务：想重做 HTML 抽取、分析出站链接、直接读上游给的文本，分别从哪里看起？

<form class="rag-reel" id="branches" tabindex="-1" aria-labelledby="branches-title">
<div class="rag-toolbar">
<strong id="branches-title">WARC 分出两种读法</strong>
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
<figure class="diagram" id="branches-full" title="WARC 分出两种读法"><img src="assets/reading/branches.svg" width="500" height="390" alt="WARC 里找响应，WAT 里找算出的元数据，WET 里找转换文本。两条支路都从归档材料出发，不是把纯文本再反推回原网页。" /></figure>
<p><strong>同一批抓取，三种制品</strong>WARC 里找响应，WAT 里找算出的元数据，WET 里找转换文本。两条支路都从归档材料出发，不是把纯文本再反推回原网页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="branches-1" title="1 / 4　从保存的记录开始"><img src="assets/reading/branches-1.svg" width="500" height="390" alt="四月发布表给 WARC 85.05 TiB 压缩量。一个文件装得下许多条记录，先找出自己关心的响应。" /></figure>
<p><strong>从保存的记录开始</strong>四月发布表给 WARC 85.05 TiB 压缩量。一个文件装得下许多条记录，先找出自己关心的响应。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="branches-2" title="2 / 4　向左取结构线索"><img src="assets/reading/branches-2.svg" width="500" height="390" alt="WAT 的 14.66 TiB 是计算所得的元数据。HTML 的标题、链接、链接类型等线索适合回答页面指向哪里。" /></figure>
<p><strong>向左取结构线索</strong>WAT 的 14.66 TiB 是计算所得的元数据。HTML 的标题、链接、链接类型等线索适合回答页面指向哪里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="branches-3" title="3 / 4　向右取纯文本"><img src="assets/reading/branches-3.svg" width="500" height="390" alt="WET 的 6.06 TiB 是抽出的纯文本连同记录头。它不是所有原始响应的等价替身，也不能保证每条都只有正文。" /></figure>
<p><strong>向右取纯文本</strong>WET 的 6.06 TiB 是抽出的纯文本连同记录头。它不是所有原始响应的等价替身，也不能保证每条都只有正文。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="branches-4" title="4 / 4　把文件体积相加"><img src="assets/reading/branches-4.svg" width="500" height="390" alt="仅这三类压缩文件合计约 105.77 TiB。加法可用于估存储空间，却不是 105.77 TiB 互不重复的训练文本。" /></figure>
<p><strong>把文件体积相加</strong>仅这三类压缩文件合计约 105.77 TiB。加法可用于估存储空间，却不是 105.77 TiB 互不重复的训练文本。</p>
</div>
</div>
</form>

| 需要的证据 | 优先读什么 | 还不能证明 |
| --- | --- | --- |
| 请求得到的状态、响应头和原始结构 | WARC 中的 `response` | 用户执行脚本以后也看到这一版，或实体一定完整 |
| HTML 的链接和头部元数据 | WAT 中的 JSON 结构 | 被链接的页面也在存档里 |
| 一份能直接分词的候选文本 | WET 中的 `conversion` | 已还原表格、清掉导航、筛过训练质量 |
| 一个地址在哪个文件、哪个位置 | URL Index 的记录定位字段 | 底层对象一定可读，或已被送进训练 |

**不要把 WARC → WAT → WET 当作必须串行通过的三道工序。** WAT 与 WET 回答不同问题。原站把压缩文件体积、未压缩内容和其他分区分别列出，也没有给出「训练 token / TiB」这种常数。

### 同叫 Content-Length，哪个长度才是正文？

IIPC 的 WARC 1.1 把文件定义成一条或多条记录串接。每条都有记录头，接着是内容块，末尾还有边界。对一个普通 HTTP 响应，内容块里还包着协议状态行、HTTP 头和实体。网页文本只是更里层的材料，有时还是编码或压缩过的。

<form class="rag-reel" id="block" tabindex="-1" aria-labelledby="block-title">
<div class="rag-toolbar">
<strong id="block-title">同一条响应，外面写 51，里面写 12</strong>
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
<figure class="diagram" id="block-full" title="同一条响应，外面写 51，里面写 12"><img src="assets/reading/block.svg" width="500" height="390" alt="自拟 ASCII 响应的内容块共有 51 字节。HTTP 头连同状态行和空行占 39，实体占 12。外层记录头和记录末尾分隔符都不在 51 之内。" /></figure>
<p><strong>先找字段属于哪一层</strong>自拟 ASCII 响应的内容块共有 51 字节。HTTP 头连同状态行和空行占 39，实体占 12。外层记录头和记录末尾分隔符都不在 51 之内。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="block-1" title="1 / 4　找到一条 WARC 记录"><img src="assets/reading/block-1.svg" width="500" height="390" alt="外框里有记录头、内容块和结束边界。先看类型是 response，再解释块里装着什么。" /></figure>
<p><strong>找到一条 WARC 记录</strong>外框里有记录头、内容块和结束边界。先看类型是 response，再解释块里装着什么。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="block-2" title="2 / 4　拆开内容块"><img src="assets/reading/block-2.svg" width="500" height="390" alt="外层长度 51，量的是整块。把块展开，就能看到协议部分和实体两个区域。" /></figure>
<p><strong>拆开内容块</strong>外层长度 51，量的是整块。把块展开，就能看到协议部分和实体两个区域。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="block-3" title="3 / 4　读里层长度"><img src="assets/reading/block-3.svg" width="500" height="390" alt="HTTP 头写实体长度 12，外面的 51 还包括 39 字节协议部分。这两项不矛盾。" /></figure>
<p><strong>读里层长度</strong>HTTP 头写实体长度 12，外面的 51 还包括 39 字节协议部分。这两项不矛盾。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="block-4" title="4 / 4　数两行实体"><img src="assets/reading/block-4.svg" width="500" height="390" alt="每行五个可见字符和一个换行，六字节。两行合计十二，仍不等于十二个 token，也不是索引里的压缩长度。" /></figure>
<p><strong>数两行实体</strong>每行五个可见字符和一个换行，六字节。两行合计十二，仍不等于十二个 token，也不是索引里的压缩长度。</p>
</div>
</div>
</form>

<details><summary>按字节复算 39 + 12；索引里的长度为什么还能是另一个数？</summary>

这里是编者构造的内容块。把 `\r` 和 `\n` 各换成对应的单字节控制符；排版换行不额外计数。

```text
HTTP/1.1 200 OK\r\n
Content-Length: 12\r\n
\r\n
20:21\n
40:43\n
```

状态行 17，HTTP 长度行 20，空行 2，合计 39；实体两个 6，合计 12，所以这条 WARC 记录的 `Content-Length` 是 51。例子省略了外层记录头，且没有内容编码、分块传输或截断，不能套用到所有响应。

Common Crawl 的 URL Index 还提供 `warc_filename`、`warc_record_offset`、`warc_record_length`，用来定位压缩文件里的记录。最后一个是压缩记录长度，不是正文长度。取到了多少个字符、多少个训练 token，还要经过解码、抽取和分词。

</details>

## 3. 土星词条的两份示例，为什么不能直接做减法？

回到开头。Common Crawl *Get Started* 的 WARC 示例和 WET 示例，都指向英语百科的 Saturn 条目。看上去正适合做一次受控对照。先盯住 `WARC-Record-ID`，再找转换记录的 `WARC-Refers-To`。

<form class="rag-reel" id="saturn" tabindex="-1" aria-labelledby="saturn-title">
<div class="rag-toolbar">
<strong id="saturn-title">相同 URL，连线却接不上</strong>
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
<figure class="diagram" id="saturn-full" title="相同 URL，连线却接不上"><img src="assets/reading/saturn.svg" width="500" height="390" alt="两个示例的地址相同，但 2023 年的转换指向编号 8007…，不是 2024 年那条 6fad…。示例各自在讲格式，不是一组配对样本。" /></figure>
<p><strong>转换记录究竟指向谁？</strong>两个示例的地址相同，但 2023 年的转换指向编号 8007…，不是 2024 年那条 6fad…。示例各自在讲格式，不是一组配对样本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="saturn-1" title="1 / 4　左边放原始响应"><img src="assets/reading/saturn-1.svg" width="500" height="390" alt="响应示例记的是 2024 年 11 月 30 日，记录号以 6fad 开头，目标是 Saturn 条目。" /></figure>
<p><strong>左边放原始响应</strong>响应示例记的是 2024 年 11 月 30 日，记录号以 6fad 开头，目标是 Saturn 条目。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="saturn-2" title="2 / 4　右边放转换文本"><img src="assets/reading/saturn-2.svg" width="500" height="390" alt="转换示例记的是 2023 年 9 月 29 日，自身编号以 df74 开头。两个地址相同，时间已经不同。" /></figure>
<p><strong>右边放转换文本</strong>转换示例记的是 2023 年 9 月 29 日，自身编号以 df74 开头。两个地址相同，时间已经不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="saturn-3" title="3 / 4　核对回指"><img src="assets/reading/saturn-3.svg" width="500" height="390" alt="WET 的回指以 8007 开头，和 6fad 不同。不能因为两页都谈土星，就把右边当作左边的抽取结果。" /></figure>
<p><strong>核对回指</strong>WET 的回指以 8007 开头，和 6fad 不同。不能因为两页都谈土星，就把右边当作左边的抽取结果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="saturn-4" title="4 / 4　改接真正的查找目标"><img src="assets/reading/saturn-4.svg" width="500" height="390" alt="把回指连到待查的 8007… 记录。这里只有标识，没有该条原始响应；不能算出该转换究竟丢掉了多少文字。" /></figure>
<p><strong>改接真正的查找目标</strong>把回指连到待查的 8007… 记录。这里只有标识，没有该条原始响应；不能算出该转换究竟丢掉了多少文字。</p>
</div>
</div>
</form>

<details><summary>字段核对：为什么不是比较两条记录自己的 ID？</summary>

| 示例 | 记录的自身 ID 前八位 | 指向的对象 | 记录日期（UTC） |
| --- | --- | --- | --- |
| 响应 | `6fad2bf3` | 本次取回的 Saturn 页面 | 2024-11-30 |
| 转换 | `df74c49c` | `WARC-Refers-To` 为 `8007e174…` | 2023-09-29 |

转换本来就应当有自己的记录 ID，不能要求 `df74…` 等于响应 ID。应查回指的完整标识，表里只为展示而缩写。`WARC-Date` 描述为建这条记录开始采集数据的时刻，不是文章创作日；一次捕获可能产生同时间的多条记录，单靠时间也不够。

两个示例自己的首行都是 WARC/1.0。这里用 IIPC 的 1.1 解释字段和关系，不把示例改称 1.1 记录。标准对转换记录的回指是有实际条件时应提供，不能假设凡是转换必有此字段。没有可核回指时，另找可靠配对证据，否则标成未配对。

</details>

即使配对正确，纯文本示例一开头就保留了主菜单、导航等字样。因此「是 WET」和「是期望的文章正文」仍然是两句话。真要比较两个抽取器，给它们**同一条可用响应**，按同一批目标字段核对，不要拿两个年份来替换算法。

### 有一条记录，长度却是零，能写“空网页”吗？

还有一种更容易漏掉的情况。`revisit` 表明又访问了一次。为了不重复保存，某些重访记录只留必要信息，原内容需要到先前记录寻找。解释它先看 `WARC-Profile` 指定的规则。

<form class="rag-reel" id="revisit" tabindex="-1" aria-labelledby="revisit-title">
<div class="rag-toolbar">
<strong id="revisit-title">存档少写一份，访问仍然发生了</strong>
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
<figure class="diagram" id="revisit-full" title="存档少写一份，访问仍然发生了"><img src="assets/reading/revisit.svg" width="500" height="390" alt="自拟旧响应 R 有一份正文。重访 V 按服务器未修改的约定记录，可不带内容块。沿已给的回指找到 R，才能知道这次沿用的内容。" /></figure>
<p><strong>空内容块不等于空作品</strong>自拟旧响应 R 有一份正文。重访 V 按服务器未修改的约定记录，可不带内容块。沿已给的回指找到 R，才能知道这次沿用的内容。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="revisit-1" title="1 / 4　首次保存"><img src="assets/reading/revisit-1.svg" width="500" height="390" alt="第一次记录 R，把实体存下来。现在有一次访问和一份保存的正文。" /></figure>
<p><strong>首次保存</strong>第一次记录 R，把实体存下来。现在有一次访问和一份保存的正文。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="revisit-2" title="2 / 4　同一资源又访问一次"><img src="assets/reading/revisit-2.svg" width="500" height="390" alt="第二次服务器表示未修改。V 是重访记录，本例用允许的空块表示，外层长度为零。" /></figure>
<p><strong>同一资源又访问一次</strong>第二次服务器表示未修改。V 是重访记录，本例用允许的空块表示，外层长度为零。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="revisit-3" title="3 / 4　先按配置解释"><img src="assets/reading/revisit-3.svg" width="500" height="390" alt="识别 server-not-modified 约定，再沿 V 的回指找到 R。若前件取不到，应报未解析，不能直接记成空文章。" /></figure>
<p><strong>先按配置解释</strong>识别 server-not-modified 约定，再沿 V 的回指找到 R。若前件取不到，应报未解析，不能直接记成空文章。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="revisit-4" title="4 / 4　分开计数"><img src="assets/reading/revisit-4.svg" width="500" height="390" alt="这里是两次访问、一份保存的正文。若重建时把它输出两遍，训练候选又可能是两份，取决于下游策略。" /></figure>
<p><strong>分开计数</strong>这里是两次访问、一份保存的正文。若重建时把它输出两遍，训练候选又可能是两份，取决于下游策略。</p>
</div>
</div>
</form>

IIPC 还列出按负载摘要相同判定的另一类重访，甚至不要求两个原始 URI 相同。两种配置都有各自的字段条件；不认识配置就不要猜。上图是标准允许的一个小例子，不是说某次 Common Crawl 所有重访都长这样。

## 4. 哪些缺失能从索引看出来？

先看同一份大材料怎样被截掉。Common Crawl 的 *Content is truncated* 勘误说明，抓取时要给单个对象设置上限，否则可能遇到没有尽头的数据流。自 2025 年 3 月的 **CC-MAIN-2025-13** 起，给出的阈值从 1 MiB 上调到 5 MiB。

<form class="rag-reel" id="truncation" tabindex="-1" aria-labelledby="truncation-title">
<div class="rag-toolbar">
<strong id="truncation-title">同一份 6 MiB 内容，两次能保留多少？</strong>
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
<figure class="diagram" id="truncation-full" title="同一份 6 MiB 内容，两次能保留多少？"><img src="assets/reading/truncation.svg" width="500" height="390" alt="纯粹按长度截断的自拟例子。旧规则留下第一格，新规则留下前五格；两份都看不到最后一格的结论。不是每份成功响应都完整。" /></figure>
<p><strong>先问这次抓取适用哪条上限</strong>纯粹按长度截断的自拟例子。旧规则留下第一格，新规则留下前五格；两份都看不到最后一格的结论。不是每份成功响应都完整。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="truncation-1" title="1 / 4　先把目标摆出来"><img src="assets/reading/truncation-1.svg" width="500" height="390" alt="六格各一 MiB，想核对的结论在第六格。暂且只考虑长度，不计连接中断或超时。" /></figure>
<p><strong>先把目标摆出来</strong>六格各一 MiB，想核对的结论在第六格。暂且只考虑长度，不计连接中断或超时。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="truncation-2" title="2 / 4　按旧阈值保存"><img src="assets/reading/truncation-2.svg" width="500" height="390" alt="旧上限 1 MiB，只保留第一格，尾部五格未保存。已保存的内容块仍然有自己的实际长度。" /></figure>
<p><strong>按旧阈值保存</strong>旧上限 1 MiB，只保留第一格，尾部五格未保存。已保存的内容块仍然有自己的实际长度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="truncation-3" title="3 / 4　改成新阈值"><img src="assets/reading/truncation-3.svg" width="500" height="390" alt="新上限 5 MiB。中间四格回来了，最后一格依然没有。新版本更长，不等于完整。" /></figure>
<p><strong>改成新阈值</strong>新上限 5 MiB。中间四格回来了，最后一格依然没有。新版本更长，不等于完整。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="truncation-4" title="4 / 4　对齐目标的位置"><img src="assets/reading/truncation-4.svg" width="500" height="390" alt="把第六格向下投影，两条留存带都没有覆盖它。换抽取器读同一残片不能补上这一格。" /></figure>
<p><strong>对齐目标的位置</strong>把第六格向下投影，两条留存带都没有覆盖它。换抽取器读同一残片不能补上这一格。</p>
</div>
</div>
</form>

标准中的 `WARC-Truncated` 可以区分长度、时间、断连和未指明原因。已知被截断的 HTTP 响应应标记；即使如此，WARC 的长度仍报告实际存下来的内容块长度，不承诺远端本来只有这么长。**规范要求和历史数据的实际质量，还隔着一份勘误。**

- 官方 *No Truncation Indicator in WARC Records* 记载，部分早期批次没有正确标出所有截断。恰好撞到当年的字节上限可以引起怀疑，但不是证明，超时或断连也不能靠这招排除。
- *Missing content_truncated flag in URL indexes* 说明，索引从 **CC-MAIN-2019-47** 才加入这一标志。对更早的批次，同名字段为空不能直接翻译成「未截断」。

### 再往前一步：索引、元数据都在，原文件却不在

这不是假设。官方 *Missing WARC File* 列出 **CC-MAIN-2017-26** 中一对缺失对象，编号尾部是 `00225`。对应 WAT 仍在，URL 索引中也还有那些条目。

<form class="rag-reel" id="missing-file" tabindex="-1" aria-labelledby="missing-file-title">
<div class="rag-toolbar">
<strong id="missing-file-title">有两份旁证，能不能恢复一份正文？</strong>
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
<figure class="diagram" id="missing-file-full" title="有两份旁证，能不能恢复一份正文？"><img src="assets/reading/missing-file.svg" width="500" height="390" alt="索引和 WAT 都在，但这组 WARC、WET 文件缺失。能定位和能取得是两道关。不能把不可恢复的记录当成零长度文章混进均值。" /></figure>
<p><strong>历史勘误留下的断点</strong>索引和 WAT 都在，但这组 WARC、WET 文件缺失。能定位和能取得是两道关。不能把不可恢复的记录当成零长度文章混进均值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="missing-file-1" title="1 / 4　先从索引定位"><img src="assets/reading/missing-file-1.svg" width="500" height="390" alt="按批次和分区找到记录，知道应到哪个 WARC 文件、哪个位置取。此时只拿到了地址簿。" /></figure>
<p><strong>先从索引定位</strong>按批次和分区找到记录，知道应到哪个 WARC 文件、哪个位置取。此时只拿到了地址簿。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="missing-file-2" title="2 / 4　查到旁边的 WAT"><img src="assets/reading/missing-file-2.svg" width="500" height="390" alt="相应元数据文件确实存在。它能支持一些结构分析，却不等于有一份可重新抽取的响应。" /></figure>
<p><strong>查到旁边的 WAT</strong>相应元数据文件确实存在。它能支持一些结构分析，却不等于有一份可重新抽取的响应。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="missing-file-3" title="3 / 4　回到记录所在文件"><img src="assets/reading/missing-file-3.svg" width="500" height="390" alt="官方列明这份 WARC 文件缺失。定位线到此断掉，现有索引条目不能变出响应。" /></figure>
<p><strong>回到记录所在文件</strong>官方列明这份 WARC 文件缺失。定位线到此断掉，现有索引条目不能变出响应。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="missing-file-4" title="4 / 4　检查另一条路"><img src="assets/reading/missing-file-4.svg" width="500" height="390" alt="对应 WET 文件也缺失。两条正文路径都断在文件层；把这一组列为取件失败，而不是低质量文本。" /></figure>
<p><strong>检查另一条路</strong>对应 WET 文件也缺失。两条正文路径都断在文件层；把这一组列为取件失败，而不是低质量文本。</p>
</div>
</div>
</form>

<details><summary>把缺失留在分母里：怎样回答“可用率是多少”？</summary>

另设一份教学抽查表，100 个目标，90 个能取到，取到的里面有 72 个保留目标表格。对取到的材料，结构保留率是 $72/90=80\%$。对原来 100 个目标，这条流程交出的可用率只有 $72/100=72\%$。不能把缺失的十个写成抽取器判坏的十个。

如果想估的是「全部取齐后，抽取器在全部目标上的通过率」，未见十个的结果还不知道。只限制每件为通过或不通过，最坏补零，最好补十，范围是 72% 到 82%。把已见者的 80% 原样推广到缺失者，需要额外假设。

</details>

[回笔记：从错答反查缺失在哪一层](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=frontier)

## 5. Gopher 的六道处理，真的每一库都走一遍吗？

换一份原文。Rae 等把 Gopher 所用的总集合叫作 **MassiveText**，其中自己整理的网页部分叫作 **MassiveWeb**。这一区分关系到怎样读附录 A 的流程图。若只看图 A1 标出的六个框，很容易误以为书、代码、百科都走过同样的筛选。

<form class="rag-reel" id="pipeline" tabindex="-1" aria-labelledby="pipeline-title">
<div class="rag-toolbar">
<strong id="pipeline-title">沿图 A1 走一遍，再把脚注 14 加回来</strong>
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
<figure class="diagram" id="pipeline-full" title="沿图 A1 走一遍，再把脚注 14 加回来"><img src="assets/reading/pipeline.svg" width="500" height="390" alt="网页走六步；书、新闻、C4 只走标出的三步；代码和百科还要扣掉文档去重。灰色空位是该步不适用，不是失败。" /></figure>
<p><strong>三条路径，三种处理范围</strong>网页走六步；书、新闻、C4 只走标出的三步；代码和百科还要扣掉文档去重。灰色空位是该步不适用，不是失败。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pipeline-1" title="1 / 4　先按顺序排出六列"><img src="assets/reading/pipeline-1.svg" width="500" height="390" alt="第一列做内容筛选，中间三列处理抽取、质量和文内重复，后两列分别看文档间重复与测试集相似。先不填哪些库参加。" /></figure>
<p><strong>先按顺序排出六列</strong>第一列做内容筛选，中间三列处理抽取、质量和文内重复，后两列分别看文档间重复与测试集相似。先不填哪些库参加。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pipeline-2" title="2 / 4　网页走完整条"><img src="assets/reading/pipeline-2.svg" width="500" height="390" alt="MassiveWeb 六格都经过。这一库的内容筛选还有额外检查，不能把它自动加到所有库。" /></figure>
<p><strong>网页走完整条</strong>MassiveWeb 六格都经过。这一库的内容筛选还有额外检查，不能把它自动加到所有库。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pipeline-3" title="3 / 4　读图注中的其余库"><img src="assets/reading/pipeline-3.svg" width="500" height="390" alt="照图注，其他库走第 1、5、6 列。但文档去重段的脚注还会给这条概括加例外。" /></figure>
<p><strong>读图注中的其余库</strong>照图注，其他库走第 1、5、6 列。但文档去重段的脚注还会给这条概括加例外。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pipeline-4" title="4 / 4　把脚注落实到两库"><img src="assets/reading/pipeline-4.svg" width="500" height="390" alt="Wikipedia 和 GitHub 不做这里所述的文档去重，去掉最下排第 5 格。第 6 格仍在；这不是把测试隔离也一起取消。" /></figure>
<p><strong>把脚注落实到两库</strong>Wikipedia 和 GitHub 不做这里所述的文档去重，去掉最下排第 5 格。第 6 格仍在；这不是把测试隔离也一起取消。</p>
</div>
</div>
</form>

按附录 A.1.1 的口径，内容筛选有英语条件，网页另用 SafeSearch 处理显式内容。网页还按 HTML 的树结构找处在相同层级、连贯成组的语义块，尽量保住缩进、换行和项目符号。这里的「只有网页执行抽取」指论文标出的这道特定 HTML 工序，不是其他来源从来没有转成过文本。

作者希望避免让百科或社区链接类的「金标准」把文体、方言和社会群体越筛越窄，所以网页质量用了容易检查的规则。可这不是无偏保证。看看其中的一条就明白了。

### 一张有用的数表，能不能过语言外观这道门？

附录要求至少 80% 的词含有字母。下面只把这一条拿出来测，其他条件先假设满足。一份英文说明有 50 个词，其中 40 个含字母。把一个 `seven` 写成 `7`，其他词不变。内容几乎一样，决定会变吗？

<form class="rag-reel" id="letter" tabindex="-1" aria-labelledby="letter-title">
<div class="rag-toolbar">
<strong id="letter-title">把一个数词换成数字，刚好跨线</strong>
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
<figure class="diagram" id="letter-full" title="把一个数词换成数字，刚好跨线"><img src="assets/reading/letter.svg" width="500" height="390" alt="深色格含字母，浅橙格不含。上面 40 格刚好占八成，下面只剩 39 格。换写法让这条规则的结果翻转，不是内容突然不再有用。" /></figure>
<p><strong>同样五十个词，改变一个写法</strong>深色格含字母，浅橙格不含。上面 40 格刚好占八成，下面只剩 39 格。换写法让这条规则的结果翻转，不是内容突然不再有用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="letter-1" title="1 / 4　把五十个位置排开"><img src="assets/reading/letter-1.svg" width="500" height="390" alt="每排十格。原例前四排都含字母，第五排不含。先数符合条件的词，不是去数字母总数。" /></figure>
<p><strong>把五十个位置排开</strong>每排十格。原例前四排都含字母，第五排不含。先数符合条件的词，不是去数字母总数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="letter-2" title="2 / 4　画出八成线"><img src="assets/reading/letter-2.svg" width="500" height="390" alt="五十乘八成等于四十，原例刚好到线。这一项通过，不代表已经通过整套筛选。" /></figure>
<p><strong>画出八成线</strong>五十乘八成等于四十，原例刚好到线。这一项通过，不代表已经通过整套筛选。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="letter-3" title="3 / 4　重写一个位置"><img src="assets/reading/letter-3.svg" width="500" height="390" alt="把第 40 个词从 seven 改成 7。总数仍是五十，分子从四十掉到三十九。" /></figure>
<p><strong>重写一个位置</strong>把第 40 个词从 seven 改成 7。总数仍是五十，分子从四十掉到三十九。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="letter-4" title="4 / 4　跟阈值比较"><img src="assets/reading/letter-4.svg" width="500" height="390" alt="39 / 50 = 78%，比门槛低两个百分点。检测到的是形式发生变化，不能替代人工读表判断用途。" /></figure>
<p><strong>跟阈值比较</strong>39 / 50 = 78%，比门槛低两个百分点。检测到的是形式发生变化，不能替代人工读表判断用途。</p>
</div>
</div>
</form>

<details><summary>原文还有哪些并列条件？为什么只测这一项？</summary>

见第 40 页 *Quality Filtering*。文档长度 50 至 100,000 个词，平均词长 3 至 10 个字符；井号、略号分别与词数比较，比例大于 0.1 会触发。项目符号开头的行超过九成或略号结尾的行超过三成也会触发。另要求出现给定常用英语词中的至少两个，以及上述字母条件。这里没有运行论文的分词或清洗软件，示例把词边界和其他条件预先固定。

这也解释了为什么不能把规则直接搬到中文、表格密集或代码密集的语料。论文数据卡明确提示此集合几乎全为英文，并不适合作为训练多语能力的现成方案。

</details>

### 同样叫重复，数的是行、字符，还是两篇文章？

表 A1 把按行数的重复和按字符的重复分开。设十行共 100 个字符，按教学约定不计换行；其中一行长 25，后来完整地又出现了一次，其他八行互不相同，合计 50。只看重复行占比，能放心让这篇通过吗？

<form class="rag-reel" id="repeat" tabindex="-1" aria-labelledby="repeat-title">
<div class="rag-toolbar">
<strong id="repeat-title">重复行不多，却占了很多字</strong>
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
<figure class="diagram" id="repeat-full" title="重复行不多，却占了很多字"><img src="assets/reading/repeat.svg" width="500" height="390" alt="上排每格一行，下排宽度按字符数。只把后出现的副本记作重复，得到 1 / 10 与 25 / 100。前者不过线，后者越过线。" /></figure>
<p><strong>同一处重复，两把不同的尺</strong>上排每格一行，下排宽度按字符数。只把后出现的副本记作重复，得到 1 / 10 与 25 / 100。前者不过线，后者越过线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="repeat-1" title="1 / 4　按出现顺序排十行"><img src="assets/reading/repeat-1.svg" width="500" height="390" alt="第一行与最后一行相同。把后出现的第十行记成副本，另外八行都不同。" /></figure>
<p><strong>按出现顺序排十行</strong>第一行与最后一行相同。把后出现的第十行记成副本，另外八行都不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="repeat-2" title="2 / 4　每行都算一票"><img src="assets/reading/repeat-2.svg" width="500" height="390" alt="只有一行算重复，比例 10%。表 A1 的重复行门槛是 30%，此项未触发。" /></figure>
<p><strong>每行都算一票</strong>只有一行算重复，比例 10%。表 A1 的重复行门槛是 30%，此项未触发。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="repeat-3" title="3 / 4　把同样十行按长度展开"><img src="assets/reading/repeat-3.svg" width="500" height="390" alt="相同的两行各有 25 字符，中间八行总计 50。末行在这把尺上变成四分之一。" /></figure>
<p><strong>把同样十行按长度展开</strong>相同的两行各有 25 字符，中间八行总计 50。末行在这把尺上变成四分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="repeat-4" title="4 / 4　比较另一条线"><img src="assets/reading/repeat-4.svg" width="500" height="390" alt="重复行包含的字符占 25%，超过 20% 的字符门槛。这一项足以淘汰，即使重复行数那一项通过了。" /></figure>
<p><strong>比较另一条线</strong>重复行包含的字符占 25%，超过 20% 的字符门槛。这一项足以淘汰，即使重复行数那一项通过了。</p>
</div>
</div>
</form>

「只算后出现的副本」是为把算例定义清楚而加的约定，不把它说成已查过未发布的实现。就算改成两次都计，仍是 2/10 没过 30% 的线，而 50/100 超过 20% 的线。**两种量纲会给不同结论**，这件事不依赖这里的计次选择。

附录还把 2–4 元片段中最常见的一项，和 5–10 元片段中所有重复项分开处理。后一类遇到重叠位置，字符不能重复收费。比如两次命中各覆盖五格，位置分别为 1–5、2–6，合起来只覆盖六格，不是十格。这里假设每格等长，说明的是并集而不是原论文的实际分词。

### 「大于 0.8」和「达到 0.8」只差一个符号吗？

接下来比较**两份文档**。论文用规范化后的 13 元片段集合，忽略标点、规范空白，借 MinHash 估计 Jaccard 相似程度。下图中每个字母代表一种不同片段，不是一个字符；为把边界讲清楚，直接手算集合，不模拟近似估计误差。

<form class="rag-reel" id="overlap" tabindex="-1" aria-labelledby="overlap-title">
<div class="rag-toolbar">
<strong id="overlap-title">同一张集合图，哪对刚好没越线？</strong>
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
<figure class="diagram" id="overlap-full" title="同一张集合图，哪对刚好没越线？"><img src="assets/reading/overlap.svg" width="500" height="390" alt="四个共有片段加一个单边片段，正好是 0.8。再给两边各加同一个新片段，变成五个共有、六个不同，才越过严格大于的门槛。" /></figure>
<p><strong>先算交集，再算并集</strong>四个共有片段加一个单边片段，正好是 0.8。再给两边各加同一个新片段，变成五个共有、六个不同，才越过严格大于的门槛。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="overlap-1" title="1 / 4　先对齐片段"><img src="assets/reading/overlap-1.svg" width="500" height="390" alt="甲有 A 到 E，乙只有 A 到 D。按名称放进同一列，空格表示这一边没有该片段。" /></figure>
<p><strong>先对齐片段</strong>甲有 A 到 E，乙只有 A 到 D。按名称放进同一列，空格表示这一边没有该片段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="overlap-2" title="2 / 4　算共有和全部"><img src="assets/reading/overlap-2.svg" width="500" height="390" alt="两边都有四个，并起来有五个。4 / 5 = 0.8，不是大于 0.8。按这条严格规则不触发。" /></figure>
<p><strong>算共有和全部</strong>两边都有四个，并起来有五个。4 / 5 = 0.8，不是大于 0.8。按这条严格规则不触发。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="overlap-3" title="3 / 4　两边各加一个 F"><img src="assets/reading/overlap-3.svg" width="500" height="390" alt="交集加一，并集也只加一。现在 5 / 6 约为 0.833，超过阈值。" /></figure>
<p><strong>两边各加一个 F</strong>交集加一，并集也只加一。现在 5 / 6 约为 0.833，超过阈值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="overlap-4" title="4 / 4　看第二份属于哪里"><img src="assets/reading/overlap-4.svg" width="500" height="390" alt="若乙在测试集，删除相似的训练件甲，保留测试件乙。若是训练库里的普通近重复对，论文描述的是随机移除一份。处理方向不同。" /></figure>
<p><strong>看第二份属于哪里</strong>若乙在测试集，删除相似的训练件甲，保留测试件乙。若是训练库里的普通近重复对，论文描述的是随机移除一份。处理方向不同。</p>
</div>
</div>
</form>

这是原文两个相邻段落的关键差别。文档去重旨在消除训练候选之间的重复；测试过滤要保护测试一侧。附录还单列了 Wikitext103 验证和测试用过的百科页面，因为同页后续修改可能逃过片段比较。作者也提醒，后来才建立的测试集合仍可能和训练集重合；数据卡承认文档去重后仍有大量段落和句子级冗余。

<details><summary>为什么不能用“相似度超过 0.8”兜住所有重叠？</summary>

若一份短文的四个不同片段都出现在一篇长文里，而长文共有二十种片段，则相似度只有 $4/20=0.2$。从短文一侧看，它却已被完整包含。这是分母不同，与是否使用近似算法无关。重复内容的发现率、发布范围以及跨阶段重用还要另外审计。

</details>

[课堂 58:05–59:40：为什么推荐看这篇](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=massive)　[笔记：换顺序后为什么真会少一份](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=switch)

## 6. 一篇文章进了库，开头怎么还会几乎看不见？

论文 A.1.2 不是「均匀抽一篇就从头读到尾」。它先从某一子集均匀选文档，再取一段 UTF-8 字节，之后才分词。假如只允许一个固定宽度的窗完整落在文内，能看见第一个字节的起点只有零。中部却有许多起点能盖住它。

<form class="rag-reel" id="window" tabindex="-1" aria-labelledby="window-title">
<div class="rag-toolbar">
<strong id="window-title">文档只有 120 字节，窗口宽 60</strong>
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
<figure class="diagram" id="window-full" title="文档只有 120 字节，窗口宽 60"><img src="assets/reading/window.svg" width="500" height="390" alt="取起点 −15，窗口右端在 45，实际取 0 到 45 之前；起点 30 得完整中段；起点 100 只剩末尾 20 字节。虚框是伸出文档的部分。" /></figure>
<p><strong>负数是窗口起点，不是负下标读文件</strong>取起点 −15，窗口右端在 45，实际取 0 到 45 之前；起点 30 得完整中段；起点 100 只剩末尾 20 字节。虚框是伸出文档的部分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="window-1" title="1 / 4　先试必须装得下的窗"><img src="assets/reading/window-1.svg" width="500" height="390" alt="若只抽 0 到 60 的整数起点，要读到第一个字节，窗口非从 0 开始不可。把窗向右挪一格就会错过。" /></figure>
<p><strong>先试必须装得下的窗</strong>若只抽 0 到 60 的整数起点，要读到第一个字节，窗口非从 0 开始不可。把窗向右挪一格就会错过。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="window-2" title="2 / 4　让起点向左出界"><img src="assets/reading/window-2.svg" width="500" height="390" alt="照论文范围允许从 −15 起。起点 −15 的名义窗口宽 60，实际只取前 45 字节，仍包含第一个字节。" /></figure>
<p><strong>让起点向左出界</strong>照论文范围允许从 −15 起。起点 −15 的名义窗口宽 60，实际只取前 45 字节，仍包含第一个字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="window-3" title="3 / 4　中部能装下全窗"><img src="assets/reading/window-3.svg" width="500" height="390" alt="起点 30，取到 90 之前。此时左右边都没出界，完整取到 60 字节。" /></figure>
<p><strong>中部能装下全窗</strong>起点 30，取到 90 之前。此时左右边都没出界，完整取到 60 字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="window-4" title="4 / 4　右边也要裁掉"><img src="assets/reading/window-4.svg" width="500" height="390" alt="起点 100 仍在允许范围内。100 加 60 超过 120，实际只留下最后 20 字节。接下来才分词。" /></figure>
<p><strong>右边也要裁掉</strong>起点 100 仍在允许范围内。100 加 60 超过 120，实际只留下最后 20 字节。接下来才分词。</p>
</div>
</div>
</form>

<details><summary>照第 42 页的式子复算起点范围，以及为什么这不等于均匀覆盖</summary>

记模型序列长度为 $n$，文档字节数为 $B$，候选窗口宽度为 $C=15n$ 字节。论文取起点 $s$ 的范围是 $[-C/4,\ B-C/4)$。按半开区间记，实际留下的是

$$
[\max(0,s),\ \min(B,s+C)).
$$

图中把 $n$ 缩成 4，故 $C=60$，$B=120$，允许 $-15\le s<105$。**若按整数起点均匀抽取**，从 −15 到 0 的 16 个起点都能看到首字节，概率 $16/120$；若限定完整窗，只有 $1/61$。第 60 号字节则可被起点 1 至 60 覆盖，概率 $60/120$。前端得到改善，但远没有各位置等概率。这里计的是字节，不是分词后首 token，一律假设示例为单字节文本。

真实 $n=2048$ 时，候选窗口宽 30,720 字节。原文给的是流程描述，不在这里替未发布的实现猜测多字节截断怎么修复。

</details>

### 先拼十段，再切定长，丢掉的究竟是什么？

作者给每段已分词的材料加上开头和结尾标记，拼十段，再切成每块 2,048 个位置。最后不够一块就丢掉，避免在填充上花计算。下面另做一个缩小的示范，**四段、每块八格**，两种长度都不是论文配置。

<form class="rag-reel" id="pack" tabindex="-1" aria-labelledby="pack-title">
<div class="rag-toolbar">
<strong id="pack-title">十九个位置，哪三个没有进训练？</strong>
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
<figure class="diagram" id="pack-full" title="十九个位置，哪三个没有进训练？"><img src="assets/reading/pack.svg" width="500" height="390" alt="四段连起来长 19；切出两个 8，余 3。B 段跨过第一道切口，D 段跨过第二道，最后三格被舍弃。首尾标记也占位置。" /></figure>
<p><strong>切口不一定在文档边界</strong>四段连起来长 19；切出两个 8，余 3。B 段跨过第一道切口，D 段跨过第二道，最后三格被舍弃。首尾标记也占位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pack-1" title="1 / 4　给四段各加首尾"><img src="assets/reading/pack-1.svg" width="500" height="390" alt="原有内容长度 2、3、1、5，各加两个标记，变为 4、5、3、7。白心小格表示边界标记。" /></figure>
<p><strong>给四段各加首尾</strong>原有内容长度 2、3、1、5，各加两个标记，变为 4、5、3、7。白心小格表示边界标记。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pack-2" title="2 / 4　先连成一条"><img src="assets/reading/pack-2.svg" width="500" height="390" alt="连成 19 格，保留各自颜色。用手指从头数八格，会停在 B 的结束标记前面。" /></figure>
<p><strong>先连成一条</strong>连成 19 格，保留各自颜色。用手指从头数八格，会停在 B 的结束标记前面。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pack-3" title="3 / 4　再按八格换行"><img src="assets/reading/pack-3.svg" width="500" height="390" alt="第一块有 A 的四格和 B 的前四格。第二块从 B 的结束标记开始，再放 C 的三格和 D 的前四格。" /></figure>
<p><strong>再按八格换行</strong>第一块有 A 的四格和 B 的前四格。第二块从 B 的结束标记开始，再放 C 的三格和 D 的前四格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pack-4" title="4 / 4　最后三格不足一块"><img src="assets/reading/pack-4.svg" width="500" height="390" alt="D 的末三格不再进入本次训练，留下两个完整块，共 16 个位置。不是只少了三个填充位，而是丢了真实的输入位置。" /></figure>
<p><strong>最后三格不足一块</strong>D 的末三格不再进入本次训练，留下两个完整块，共 16 个位置。不是只少了三个填充位，而是丢了真实的输入位置。</p>
</div>
</div>
</form>

若各段先各自切、各自丢尾，这四段最长才七格，能交出的完整块数是零。拼接确实减少浪费，但会创造跨文档邻接。边界标记说明这里换了材料；只凭该标记，不能推出实现必然隔断了跨文档的注意力，也不能推出所有位置都算同样的损失。

[笔记：每篇截短和改用定长块怎样改变库间份额](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=length)

## 7. 训练量不到总池的八分之一吗？

其实略多。六行库存的表列数加到 2,350B；八分之一是 293.75B。训练用了 300B，约占 **12.8%**。更大的误读藏在「占」这个字里：这是用两个总量作比，不是在逐项声明每个子集都遍历了 12.8%，也不是模型恰好接触了 12.8% 的不同文档。

下表按论文表 2 的 SentencePiece 库存和定长序列采样份额重新编排；最后一列是编者把表中百分比直接乘以 300B 得到的**名义预算**，不是读取训练日志。B 指十亿 token。

| 子集 | 库存（B） | 表 2 份额 | 名义消费（B） |
| --- | ---: | ---: | ---: |
| MassiveWeb | 506 | 48% | 144 |
| Books | 560 | 27% | 81 |
| C4 | 182 | 10% | 30 |
| News | 676 | 10% | 30 |
| GitHub | 422 | 3% | 9 |
| Wikipedia | 4 | 2% | 6 |
| 合计 | 2,350 | 100% | 300 |

<form class="rag-reel" id="gopher-mix" tabindex="-1" aria-labelledby="gopher-mix-title">
<div class="rag-toolbar">
<strong id="gopher-mix-title">把表 2 的分配放到库存旁边</strong>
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
<figure class="diagram" id="gopher-mix-full" title="把表 2 的分配放到库存旁边"><img src="assets/reading/gopher-mix.svg" width="500" height="390" alt="看末行。百科库存 4B，名义消费 6B。其余大库的读入都短于库存。下方放大的是同一对 4 与 6，不另加到总量。" /></figure>
<p><strong>最小的库，最容易把平均数读错</strong>看末行。百科库存 4B，名义消费 6B。其余大库的读入都短于库存。下方放大的是同一对 4 与 6，不另加到总量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gopher-mix-1" title="1 / 4　量六库的库存"><img src="assets/reading/gopher-mix-1.svg" width="500" height="390" alt="同样用十亿 token 表示，新闻 676 最长，百科只有 4。浅条是库存，系统并不按条长分配训练份额。" /></figure>
<p><strong>量六库的库存</strong>同样用十亿 token 表示，新闻 676 最长，百科只有 4。浅条是库存，系统并不按条长分配训练份额。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gopher-mix-2" title="2 / 4　先分大头"><img src="assets/reading/gopher-mix-2.svg" width="500" height="390" alt="网页 48% 对应 144B，书 27% 对应 81B。两库先用掉 225B，还剩 75B。" /></figure>
<p><strong>先分大头</strong>网页 48% 对应 144B，书 27% 对应 81B。两库先用掉 225B，还剩 75B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gopher-mix-3" title="3 / 4　把剩下的也分完"><img src="assets/reading/gopher-mix-3.svg" width="500" height="390" alt="C4 和新闻各 30B，代码 9B，百科 6B，一共 75B。总账 300B，与库存之比约 12.8%。" /></figure>
<p><strong>把剩下的也分完</strong>C4 和新闻各 30B，代码 9B，百科 6B，一共 75B。总账 300B，与库存之比约 12.8%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gopher-mix-4" title="4 / 4　放大百科一行"><img src="assets/reading/gopher-mix-4.svg" width="500" height="390" alt="6 除以 4 是 1.5。按表值推算的使用强度能大于一，不代表每篇都读过一遍半，更不能当成实际轮数日志。" /></figure>
<p><strong>放大百科一行</strong>6 除以 4 是 1.5。按表值推算的使用强度能大于一，不代表每篇都读过一遍半，更不能当成实际轮数日志。</p>
</div>
</div>
</form>

论文 A.1.2 的第六步，是从不同子集的**定长训练序列**中按这些权重抽，再打乱、组批。块长相同，抽中某库的一块就贡献相同数目的位置，因而能这样估算份额。如果改成按不同长度的原始文档抽，不能沿用这个乘法解释消费量。

<details><summary>同是 10%，C4 和新闻哪一库使用得更密？</summary>

按表中数值，C4 是 $30/182\approx16.5\%$，新闻是 $30/676\approx4.44\%$。同样读 30B，前者相对库存的强度是后者的 $676/182\approx3.71$ 倍。

§3.4 另外说全体约有 23.5 亿篇文档和 10.5 TB 文本。这里的分母是 2,350B **token**，不是 23.5 亿**篇**。库存各项经过取整，生成定长块时还有额外标记、裁剪与丢尾，要从预算推到逐篇曝光，需要实际序列记录。

</details>

### 把附录配比乘回来，为什么和表 2 不完全相同？

A.3.1 先固定百科 2% 与 GitHub 3%，把其余四项放进剩下的 95% 里，试了七种组合。图 A4 的绿色配置在这四项内部按网页、书、C4、新闻 **50 : 30 : 10 : 10** 分。注意，「一半」是剩余池的一半。

<form class="rag-reel" id="weights" tabindex="-1" aria-labelledby="weights-title">
<div class="rag-toolbar">
<strong id="weights-title">同一篇论文的两种配比写法</strong>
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
<figure class="diagram" id="weights-full" title="同一篇论文的两种配比写法"><img src="assets/reading/weights.svg" width="500" height="390" alt="把 95% 乘回四个权重，得到网页 47.5%、书 28.5%、C4 与新闻各 9.5%。表 2 则列 48%、27%、10%、10%。两行都能加到 95，逐项却不相同。" /></figure>
<p><strong>先别改书籍一栏</strong>把 95% 乘回四个权重，得到网页 47.5%、书 28.5%、C4 与新闻各 9.5%。表 2 则列 48%、27%、10%、10%。两行都能加到 95，逐项却不相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="weights-1" title="1 / 4　先给两库留位"><img src="assets/reading/weights-1.svg" width="500" height="390" alt="总盘子一百份。Wikipedia 占 2，GitHub 占 3，还有 95 份等着分。" /></figure>
<p><strong>先给两库留位</strong>总盘子一百份。Wikipedia 占 2，GitHub 占 3，还有 95 份等着分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="weights-2" title="2 / 4　在小盘内分"><img src="assets/reading/weights-2.svg" width="500" height="390" alt="图 A4 的四项比例加到 100%，描述的是剩余小盘。网页一半、书三成、C4 与新闻各一成。" /></figure>
<p><strong>在小盘内分</strong>图 A4 的四项比例加到 100%，描述的是剩余小盘。网页一半、书三成、C4 与新闻各一成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="weights-3" title="3 / 4　换算成大盘份额"><img src="assets/reading/weights-3.svg" width="500" height="390" alt="把四项都乘 0.95。特别注意书籍：30% 乘 95% 等于 28.5%，不是 27%。" /></figure>
<p><strong>换算成大盘份额</strong>把四项都乘 0.95。特别注意书籍：30% 乘 95% 等于 28.5%，不是 27%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="weights-4" title="4 / 4　对照表 2"><img src="assets/reading/weights-4.svg" width="500" height="390" alt="两行都补回相同的 5%。书籍份额差 1.5 个百分点，按 300B 算相差 4.5B。不能暗改其中一行求一致。" /></figure>
<p><strong>对照表 2</strong>两行都补回相同的 5%。书籍份额差 1.5 个百分点，按 300B 算相差 4.5B。不能暗改其中一行求一致。</p>
</div>
</div>
</form>

这不是只把每一项四舍五入到整数就能无歧义解释的差异。尤其是 28.5% 和 27%。同段还说设置百科 2% 是想覆盖一整轮；用表中 4B、2% 和总消费 300B 直接算却是 1.5 倍。**目标、表里取整后的库存、名义用量和真正读过几遍要分开。** 仅凭论文没法判定当时作业实际执行了哪套精确配置。需要日志才能消除分歧。

## 8. 哪一个比较才支持“清理有帮助”？

图 A4 问的是怎么混。加大书籍比例对 LAMBADA 有利，提高 C4 比例对 C4 验证有利。作者选绿色组合，理由是各项表现较均衡且在 Curation Corpus 上表现最好，并不是每一项都数它最低。换了目标，最合适的混合也可能换掉。

图 A5 才把镜头转回处理方法。作者用 1.4B 参数模型，每套数据下采样到 **5 GB**，在 Wikitext103、Curation Corpus、LAMBADA 上比较验证损失。拿同一堆网页，逐层加质量筛选、精确去重、模糊去重，损失的方向怎样变？

<form class="rag-reel" id="ablation" tabindex="-1" aria-labelledby="ablation-title">
<div class="rag-toolbar">
<strong id="ablation-title">读图 A5：每加一环，拿谁作对照？</strong>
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
<figure class="diagram" id="ablation-full" title="读图 A5：每加一环，拿谁作对照？"><img src="assets/reading/ablation.svg" width="500" height="390" alt="每行单独画四种处理的相对次序；只保留图 A5 中同一网页路线的先后高低，不把格距当成分数差。三个验证集在这组实验中方向一致。" /></figure>
<p><strong>三行都是损失，向下更好</strong>每行单独画四种处理的相对次序；只保留图 A5 中同一网页路线的先后高低，不把格距当成分数差。三个验证集在这组实验中方向一致。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ablation-1" title="1 / 4　先放网页起点"><img src="assets/reading/ablation-1.svg" width="500" height="390" alt="三行分别是三个验证集。每行先落一个点，代表已抽取但没有后面几步清理的网页样本。不是对全网直接训练。" /></figure>
<p><strong>先放网页起点</strong>三行分别是三个验证集。每行先落一个点，代表已抽取但没有后面几步清理的网页样本。不是对全网直接训练。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ablation-2" title="2 / 4　加质量过滤"><img src="assets/reading/ablation-2.svg" width="500" height="390" alt="每一行把第二个点连回第一个，三个任务的验证损失都下降。这次比较还没把后续模糊去重算进去。" /></figure>
<p><strong>加质量过滤</strong>每一行把第二个点连回第一个，三个任务的验证损失都下降。这次比较还没把后续模糊去重算进去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ablation-3" title="3 / 4　再加精确去重"><img src="assets/reading/ablation-3.svg" width="500" height="390" alt="第三点在第二点之下。要看这一步的增量，应当从前一版开始比，不拿全流程变化都记给精确去重。" /></figure>
<p><strong>再加精确去重</strong>第三点在第二点之下。要看这一步的增量，应当从前一版开始比，不拿全流程变化都记给精确去重。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ablation-4" title="4 / 4　最后加模糊去重"><img src="assets/reading/ablation-4.svg" width="500" height="390" alt="第四点再下移。作者报告最终版在三项上也优于该图两条外部基线；这里只画内部四步的相对次序，没有恢复精确损失值。" /></figure>
<p><strong>最后加模糊去重</strong>第四点再下移。作者报告最终版在三项上也优于该图两条外部基线；这里只画内部四步的相对次序，没有恢复精确损失值。</p>
</div>
</div>
</form>

**注意对照规模。** 图 A5 不是把 Gopher 主模型按每一种处理从头训了一遍，也不是承诺所有任务、所有规模都同样受益。原文还说，大库里可能有更多重复，小样本试验可能低估去重的影响。把 5 GB 固定住也不自动固定分词后的 token 量、语料多样性或训练覆盖。

<details><summary>论文的数据卡允许我们把结论推到哪里？</summary>

表 A3 把输入单位写成纯文本的 UTF-8 文档。MassiveWeb 和 GitHub 于 2020 年 11 月取得，Wikipedia 用同年 10 月快照，书籍时间跨度更早。GitHub 子集还规定了许可清单。作者没有发布这套预处理软件，也不打算把语料分发给第三方。即使步骤描述翔实，也不等于可以复原每一条训练样本。

数据卡提醒语料会陈旧、单篇以下仍有大量重复、部分内容可能冒犯或伤害读者。过滤显式内容不等于排除了所有有害内容；近乎全英文的材料也不能代表多语世界。

</details>

## 9. 最后一题：拿一张收据，从网页走到训练

给你一批**自拟**记录，独立于上面两项项目。只考虑一组，目标是 A、B、C、D、E 各一份。观察到 A 的两次相同响应、B 一次、C 一次、D 有索引却无对象、E 完全未见。合并 A 后，三份文本按 A、B、C 顺序分别得到 **6、4、5** 个位置，已含边界。每条训练序列八格，只保留完整块，再把能用的块读两轮。下列哪些数字相等：取到的响应数、取得的目标地址数、可用库存位置、消费位置？

<form class="rag-reel" id="receipt" tabindex="-1" aria-labelledby="receipt-title">
<div class="rag-toolbar">
<strong id="receipt-title">为什么收了四条响应，C 却一次都没读到？</strong>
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
<figure class="diagram" id="receipt-full" title="为什么收了四条响应，C 却一次都没读到？"><img src="assets/reading/receipt.svg" width="500" height="390" alt="四个响应只覆盖三个目标地址。A、B、C 共十五格，只够一块；留下 A 的六格和 B 的前两格。读两轮一共十六个位置，C 从未被读。" /></figure>
<p><strong>先看末尾落在哪个块</strong>四个响应只覆盖三个目标地址。A、B、C 共十五格，只够一块；留下 A 的六格和 B 的前两格。读两轮一共十六个位置，C 从未被读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="receipt-1" title="1 / 4　标出没有原件的目标"><img src="assets/reading/receipt-1.svg" width="500" height="390" alt="A 来两次，B、C 各一次，D 只有索引，E 没找到。实际取得四条响应，覆盖五个目标中的三个。" /></figure>
<p><strong>标出没有原件的目标</strong>A 来两次，B、C 各一次，D 只有索引，E 没找到。实际取得四条响应，覆盖五个目标中的三个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="receipt-2" title="2 / 4　去掉地址 A 的相同副本"><img src="assets/reading/receipt-2.svg" width="500" height="390" alt="保留一份 A，按顺序铺开 A 六格、B 四格、C 五格。现在有十五个候选位置。" /></figure>
<p><strong>去掉地址 A 的相同副本</strong>保留一份 A，按顺序铺开 A 六格、B 四格、C 五格。现在有十五个候选位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="receipt-3" title="3 / 4　只交付一个整块"><img src="assets/reading/receipt-3.svg" width="500" height="390" alt="第八格停在 B 中间。后面 B 的两格和 C 的五格凑不成第二块，按设定舍弃。可采样库存变成八格。" /></figure>
<p><strong>只交付一个整块</strong>第八格停在 B 中间。后面 B 的两格和 C 的五格凑不成第二块，按设定舍弃。可采样库存变成八格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="receipt-4" title="4 / 4　把留下的块读两遍"><img src="assets/reading/receipt-4.svg" width="500" height="390" alt="两行都只有 A 六格和 B 两格。总计十六个消费位置，A 十二、B 四、C 零。C 丢在切块，不是没抓到。" /></figure>
<p><strong>把留下的块读两遍</strong>两行都只有 A 六格和 B 两格。总计十六个消费位置，A 十二、B 四、C 零。C 丢在切块，不是没抓到。</p>
</div>
</div>
</form>

<details><summary>换一个条件：如果先把 C 放到最前面？</summary>

若顺序改为 C、A、B，第一块是 C 的五格和 A 的前三格。重复两轮，C 读十格，A 读六格，B 一次都没有。抓取数、地址覆盖、候选位置、完整块数、总消费量全没改。光看总量的收据，不足以证明某篇内容送到了模型。

这也解释了为什么前面反复要求保存回指。你想知道一条训练位置的来路，至少要保住「批次与记录 → 转换版本 → 库内文档与区间 → 块内位置 → 实际消费」这串对应关系。没有原件的地方单列缺失，不要替它填成空文章。

</details>

[回到维修助手的错答](#/c/stanford-cs336-2026/lec/lec13?v=notes&section=budget)　[回看课堂对数据流水线的总结](#/c/stanford-cs336-2026/lec/lec13?v=draft&section=chain)

## 来源、版本与阅读边界

**网页存档。** 课堂给了 Common Crawl 及四月发布页的线索；下列格式、索引、标准与勘误由编者选作配读，不是另加的课程必读清单。动态文档按 2026 年 12 月 30 日读到的相应部分说明，不用来推断录制当天的网页内容，也不赋予网页作品额外许可。

- Luca Foppiano、Michael Paris、Sebastian Nagel、Thom Vaughan、Hande Çelikkanat，Common Crawl Foundation，[April 2026 Crawl Archive Now Available](https://commoncrawl.org/blog/april-2026-crawl-archive-now-available)，2026-04-28。采集范围、新 URL、批次位置、压缩体积表和截断说明。未对该批语料做实测。
- Common Crawl Foundation，[Get Started](https://commoncrawl.org/get-started) 的 Data Types、WARC/WAT/WET 三个面板及 Saturn 示例；[FAQ](https://commoncrawl.org/faq) 的抓取、站点样本和请求方式；[URL Index](https://commoncrawl.org/url-index) 的表结构、分区、示例与历史列缺失说明。格式示例不是经过配对的训练材料。
- Common Crawl Foundation，勘误 [Missing WARC File](https://commoncrawl.org/errata/missing-warc-file)、[Content is truncated](https://commoncrawl.org/errata/content-is-truncated)、[No Truncation Indicator in WARC Records](https://commoncrawl.org/errata/no-truncation-indicator-in-warc-records)、[Missing content_truncated flag in URL indexes](https://commoncrawl.org/errata/missing-content-truncated-flag-in-url-indexes)。只把问题用于明确记载的字段、对象和历史范围。
- IIPC 发布的 [The WARC Format 1.1](https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/)，读记录、内容块与负载定义，[文件与记录模型](https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/#file-and-record-model)、第 5 节的必备字段、回指、目标、截断，以及第 6 节的 [response](https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/#response)、[revisit](https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/#revisit)、[conversion](https://iipc.github.io/warc-specifications/specifications/warc-format/warc-1.1/#conversion)。标准描述如何解释记录，不保证每个历史文件完全符合规范。

**训练消费。** 讲者在 58:20 左右推荐阅读 Gopher 的数据处理说明。下面选节和所有小例子是编者安排，不是作业要求。

- Jack W. Rae 等，DeepMind，[*Scaling Language Models: Methods, Analysis & Insights from Training Gopher*](https://arxiv.org/abs/2112.11446v2)，2021，v2 发布于 2022-01-21。[第 7 页 §3.4 与表 2](https://arxiv.org/pdf/2112.11446v2#page=7)、[第 39–42 页附录 A 开头与 A.1](https://arxiv.org/pdf/2112.11446v2#page=39)（图 A1、表 A1、脚注 14、构造序列七步）、[第 45–46 页 A.3](https://arxiv.org/pdf/2112.11446v2#page=45)（图 A4、A5）、[第 46–49 页 A.5 表 A3](https://arxiv.org/pdf/2112.11446v2#page=46)。限数据主题，不是整篇译本。论文标明版权保留，[arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)不等于允许公众全文翻译。
- 本页图为自主绘制，符号、微型记录和预算推算均为教学构造。未复制原论文图表；模型分数方向只限论文所报告的实验。[FineWeb 与 DataComp-LM 正文另在第 14 讲](#/c/stanford-cs336-2026/lec/lec14?v=materials)。
