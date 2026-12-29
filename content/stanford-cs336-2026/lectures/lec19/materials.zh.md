---
source: 编者选读 · Together AI 的 CPD、Srivatsa 等的 Preble、Hazy Research 的 Megakernel、Prairie 等的 Parcae
video: Dan Fu · Stanford CS336 Spring 2026 第 19 讲的课外延伸
license: 独立中文讲解与自绘图，非论文译本。研究原作、软件的作者与许可分列于页底。
status: 对照研究团队文章、两篇论文的指定小节与 Parcae 固定版源代码；非课程指定阅读，未复现实验。
---

# 把“复用”拆开看：一份旧状态、一个空档、一组参数

同一份代码，三个人依次来问。第一个人让系统读完了文件，第二个人还要等它从远处搬回来，第三个人却在本机找到了它。**第二、第三次都叫命中，为什么要走不同的路？**

下面这些编者选读，分别追查三件事：服务端的请求交给谁，一张 GPU 上的工作何时能接手，一组训练过的权重是否值得多用几遍。先把原作者规定的条件找出来，再换小数字试一遍。图里的时间、算例和假设另有说明，均非课堂截图。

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

## 1. 同一段历史，三次用法

Together AI 的 **CPD** 把预填这件事又分了一层。原先称为 PD 的做法已经把预填和解码分开。它没有解决另一个拥堵：一条十万词元的新文件和一条只需接着算后缀的追问，仍会争同一批预填机器。

读团队报告的图 2，先找三种执行者。冷请求去专做新上下文的 **Pre-Prefill**；热请求去常规 **Prefill**；后续生成由 **Decode** 负责。不要把这三列读成每个请求都要顺次拜访的三站。再沿图 3 追踪同一个前缀。

<form class="rag-reel" id="cpd-path" tabindex="-1" aria-labelledby="cpd-path-title">
<div class="rag-toolbar">
<strong id="cpd-path-title">第二个人要搬，第三个人不用搬什么？</strong>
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
<figure class="diagram" id="cpd-path-full" title="第二个人要搬，第三个人不用搬什么？"><img src="assets/papers/cpd-path.svg" width="500" height="420" alt="A 是冷预填节点，B 是常规预填节点。下方是分布式缓存。为看清复用，只追文件前缀，不画每个人不同的问题和后续解码。" /></figure>
<p><strong>三次到达，追踪同一份文件</strong>A 是冷预填节点，B 是常规预填节点。下方是分布式缓存。为看清复用，只追文件前缀，不画每个人不同的问题和后续解码。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cpd-path-1" title="1 / 4　首次到达：A 算出状态"><img src="assets/papers/cpd-path-1.svg" width="500" height="420" alt="还没有这段前缀，路由到 A。完成预填后，A 手里有一份从文件算出的 KV。" /></figure>
<p><strong>首次到达：A 算出状态</strong>还没有这段前缀，路由到 A。完成预填后，A 手里有一份从文件算出的 KV。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cpd-path-2" title="2 / 4　写入可共享的位置"><img src="assets/papers/cpd-path-2.svg" width="500" height="420" alt="箭头从 A 指向分布式缓存，表示写入。写入可以异步进行；等可见以后，另一台机器才有可能命中。" /></figure>
<p><strong>写入可共享的位置</strong>箭头从 A 指向分布式缓存，表示写入。写入可以异步进行；等可见以后，另一台机器才有可能命中。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cpd-path-3" title="3 / 4　第二次：从远处取到 B"><img src="assets/papers/cpd-path-3.svg" width="500" height="420" alt="新请求可复用前缀，路由到 B。B 还没有它，要通过 RDMA 从共享层读回，再处理新的后缀。" /></figure>
<p><strong>第二次：从远处取到 B</strong>新请求可复用前缀，路由到 B。B 还没有它，要通过 RDMA 从共享层读回，再处理新的后缀。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cpd-path-4" title="4 / 4　第三次：在 B 附近找到"><img src="assets/papers/cpd-path-4.svg" width="500" height="420" alt="又路由到 B，而且状态还在本机。这次省掉的是跨节点传输；仍可能要从主机内存搬到 GPU，还要接着算新问题。" /></figure>
<p><strong>第三次：在 B 附近找到</strong>又路由到 B，而且状态还在本机。这次省掉的是跨节点传输；仍可能要从主机内存搬到 GPU，还要接着算新问题。</p>
</div>
</div>
</form>

这里的三级指 GPU 内存、主机 DRAM、经高速网络访问的集群分布式缓存。**就近复用需要两件事同时成立：路由再次落在这里，状态也没有被淘汰。** 不能把课堂另一个[显存、主存、SSD 的例子](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=tier)照抄成 CPD 的三级配置。图 3 中“完全匹配”说的是复用上下文，旁边仍画着延伸预填。

### 先订时延门槛，再看接住了多少请求

报告图 1 的主张是满足时延约束的**可持续请求率**最高改善约 35%–40%。问的是一秒可以持续服务多少请求，不是把某个请求的首词时间乘以 0.6。自己给两条服务定同一条规则，看看结论怎样冒出来。

<form class="rag-reel" id="cpd-load" tabindex="-1" aria-labelledby="cpd-load-title">
<div class="rag-toolbar">
<strong id="cpd-load-title">发得更多，未必算过关</strong>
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
<figure class="diagram" id="cpd-load-full" title="发得更多，未必算过关"><img src="assets/papers/cpd-load.svg" width="500" height="420" alt="这是编者构造的短窗口，不是报告测量。每格一条请求，实色是达标，斜线是超时。只在送入的档位之间选，不对中间作插值。" /></figure>
<p><strong>十秒一档，至少九成在一秒内回首词</strong>这是编者构造的短窗口，不是报告测量。每格一条请求，实色是达标，斜线是超时。只在送入的档位之间选，不对中间作插值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cpd-load-1" title="1 / 4　十秒发八条"><img src="assets/papers/cpd-load-1.svg" width="500" height="420" alt="两边都 8 条达标。至少九成意味着要向上取整到 8，少一条都不行。" /></figure>
<p><strong>十秒发八条</strong>两边都 8 条达标。至少九成意味着要向上取整到 8，少一条都不行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cpd-load-2" title="2 / 4　十秒发十条"><img src="assets/papers/cpd-load-2.svg" width="500" height="420" alt="甲 9 条，乙 10 条。两边都过。甲的最大合格档目前是每秒 1 条。" /></figure>
<p><strong>十秒发十条</strong>甲 9 条，乙 10 条。两边都过。甲的最大合格档目前是每秒 1 条。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cpd-load-3" title="3 / 4　十秒发十二条"><img src="assets/papers/cpd-load-3.svg" width="500" height="420" alt="至少要 11 条达标。甲只有 9 条，乙有 11 条。两边收到一样多，结论却不同。" /></figure>
<p><strong>十秒发十二条</strong>至少要 11 条达标。甲只有 9 条，乙有 11 条。两边收到一样多，结论却不同。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cpd-load-4" title="4 / 4　十秒发十四条"><img src="assets/papers/cpd-load-4.svg" width="500" height="420" alt="要有 13 条达标，甲 10 条，乙 12 条，都没过。已测合格上限是每秒 1.0 对 1.2，相对多了 20%。" /></figure>
<p><strong>十秒发十四条</strong>要有 13 条达标，甲 10 条，乙 12 条，都没过。已测合格上限是每秒 1.0 对 1.2，相对多了 20%。</p>
</div>
</div>
</form>

这个练习只演示**在约束下挑档**。真实容量还要看长期能否消化到达流量，不能靠十秒钟里把队列堆高蒙混过去。改掉时延门槛、分位数、冷热比例或统计单位，最大合格档都可能挪动。

<details><summary>回到报告图 1、图 4：哪四个坐标不能混读？</summary>

- 对照是常规 2P1D、2P2D 与 CPD-1D、CPD-2D。基线有两组预填节点；CPD 改成一组专做冷预填、一组常规预填。比较时先固定解码节点数为 1 或 2，不把增加机器的好处算给路由。
- 测试用 B200，预填每节点 4 卡张量并行，解码为 4 卡数据并行配注意力分片；最多在途 24 条。模拟多轮编程智能体，冷热混合，数据是合成的。目标 QPS 从 0.4 到 1.6，间隔 0.2，共 7 档；每档爬升 30 秒，稳态 600 秒。
- 图 4 横轴是**目标** QPS。上排是首词时间 p50 和 p90，纵轴是对数秒；下排左图是每 GPU 每分钟预填词元，右图是每 GPU 每秒生成词元。相同高度不表示相同速度，两个下图也不能直接相加。
- 在轻载下，首词时间中位数相近；高负载时常规方案的预填吞吐先到瓶颈。看左下图的 1D 对照，绿色虚线在高负载端回落，橙线还在上升。右下生成吞吐没有同幅、同方向的一致优势。小心尾部：在目标 1.0 QPS 附近，2D 对照里 CPD 的 p90 点甚至略高，不能读成每一档都降。
- 作者在正文把 2P1D 和 CPD 的饱和位置约述为 0.75–0.8 与 1.1–1.15 QPS/GPU；图 1 纵轴只写 QPS，图 4 又不是“实际完成 QPS 对目标 QPS”的直接作图。门槛细节和逐请求数据不足以由图独立重建精确提升率。因此保留团队的近似结论，不挑区间两端拼一个更大的百分比。

</details>

## 2. 分过冷热，还要不要追着某台 GPU 跑？

换一篇独立工作。Srivatsa 等人的 **Preble** 问的是，请求在多个模型副本间该落到哪里。它不是上面 CPD 的下一阶段，也不是 CPD 的公开源码。把两件事分开：CPD 先隔离不同预填负担；Preble 的 E² 算法还要在**复用已经放好的前缀**和**让负载分散开来**之间选择。

图 2 有两层调度。全局管理者看前缀树、缓存位置和近期负载，给整个请求选副本；每个副本的本地调度再决定每次迭代推进哪些请求。下面只看算法 1 的全局分支。假设树中匹配的是一个长度为 3 的节点，只有甲卡持有。乙卡空闲一些。

<form class="rag-reel" id="preble-branch" tabindex="-1" aria-labelledby="preble-branch-title">
<div class="rag-toolbar">
<strong id="preble-branch-title">把五个词改成六个，路由规则就变了？</strong>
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
<figure class="diagram" id="preble-branch-full" title="把五个词改成六个，路由规则就变了？"><img src="assets/papers/preble-branch.svg" width="500" height="420" alt="同样的前三格，甲有状态，乙没有。假定当前没有触发解码占比的优先规则。先别按“热”这个名字猜。" /></figure>
<p><strong>先数已经匹配的，再数没有匹配的</strong>同样的前三格，甲有状态，乙没有。假定当前没有触发解码占比的优先规则。先别按“热”这个名字猜。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="preble-branch-1" title="1 / 4　三个命中，两个新词"><img src="assets/papers/preble-branch-1.svg" width="500" height="420" alt="沿前缀树从头匹配，绿色 3 格，橙色 2 格。省掉的位置比新工作多。" /></figure>
<p><strong>三个命中，两个新词</strong>沿前缀树从头匹配，绿色 3 格，橙色 2 格。省掉的位置比新工作多。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="preble-branch-2" title="2 / 4　利用已经算过的前缀"><img src="assets/papers/preble-branch-2.svg" width="500" height="420" alt="因为 2 小于 3，先把候选限制到持有匹配路径上最长节点的设备。此例只剩甲，即使乙的近期负载更低。" /></figure>
<p><strong>利用已经算过的前缀</strong>因为 2 小于 3，先把候选限制到持有匹配路径上最长节点的设备。此例只剩甲，即使乙的近期负载更低。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="preble-branch-3" title="3 / 4　再添一格，变成三比三"><img src="assets/papers/preble-branch-3.svg" width="500" height="420" alt="共有 6 格。条件是严格小于，不是小于等于。这里走探索分支，乙重新进入候选。" /></figure>
<p><strong>再添一格，变成三比三</strong>共有 6 格。条件是严格小于，不是小于等于。这里走探索分支，乙重新进入候选。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="preble-branch-4" title="4 / 4　探索时还要先看阶段比例"><img src="assets/papers/preble-branch-4.svg" width="500" height="420" alt="如果某卡的解码占比过高，算法优先给占比最高的那张卡补预填工作；没有触发时才在全部候选中比较成本。" /></figure>
<p><strong>探索时还要先看阶段比例</strong>如果某卡的解码占比过高，算法优先给占比最高的那张卡补预填工作；没有触发时才在全部候选中比较成本。</p>
</div>
</div>
</form>

**恰好一半**是容易漏掉的情况。正文只举了长和短，平局要查算法 1 的 `else`。算法挑的是匹配路径中最长节点的持有者；这和永远把一个用户绑在一台机器上也不同。同一个节点有多个候选时，仍然要比较代价。

### 乙卡没缓存，为什么可能胜出？

仍用刚才三比三的请求，这回明确没有卡触发解码优先。按算法 2，为两台卡估算三笔开销。这里的数字是为了复算而设的时间单位，不是论文实测。

<form class="rag-reel" id="preble-cost" tabindex="-1" aria-labelledby="preble-cost-title">
<div class="rag-toolbar">
<strong id="preble-cost-title">三笔代价加在一起，哪台更轻？</strong>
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
<figure class="diagram" id="preble-cost-full" title="三笔代价加在一起，哪台更轻？"><img src="assets/papers/preble-cost.svg" width="500" height="420" alt="蓝色是近期工作量，橙色是淘汰带来的预期重算，紫色是当前请求的预填。先猜乙多算三格要不要紧。" /></figure>
<p><strong>长条从零开始加，短的优先</strong>蓝色是近期工作量，橙色是淘汰带来的预期重算，紫色是当前请求的预填。先猜乙多算三格要不要紧。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="preble-cost-1" title="1 / 4　先排近期负载"><img src="assets/papers/preble-cost-1.svg" width="500" height="420" alt="甲已有 7，乙只有 3。这里估的是一个时间窗口里的工作，不是某一瞬间排队的人数。" /></figure>
<p><strong>先排近期负载</strong>甲已有 7，乙只有 3。这里估的是一个时间窗口里的工作，不是某一瞬间排队的人数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="preble-cost-2" title="2 / 4　再算被挤出去的状态"><img src="assets/papers/preble-cost-2.svg" width="500" height="420" alt="甲要淘汰一段重算成本为 4、近期复用比例为一半的历史，记 2。乙对应 4 乘四分之一，记 1。小计变成 9 和 4。" /></figure>
<p><strong>再算被挤出去的状态</strong>甲要淘汰一段重算成本为 4、近期复用比例为一半的历史，记 2。乙对应 4 乘四分之一，记 1。小计变成 9 和 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="preble-cost-3" title="3 / 4　最后加新来的工作"><img src="assets/papers/preble-cost-3.svg" width="500" height="420" alt="甲有前缀只算 3，乙没前缀要算 6。总分甲 12、乙 10，乙胜出。三份命中没有抵过其他负担。" /></figure>
<p><strong>最后加新来的工作</strong>甲有前缀只算 3，乙没前缀要算 6。总分甲 12、乙 10，乙胜出。三份命中没有抵过其他负担。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="preble-cost-4" title="4 / 4　把甲的历史负载减四"><img src="assets/papers/preble-cost-4.svg" width="500" height="420" alt="只把甲的 7 改成 3。其他项不动，甲总分变成 8，乙仍是 10。这时又该回到有状态的甲。" /></figure>
<p><strong>把甲的历史负载减四</strong>只把甲的 7 改成 3。其他项不动，甲总分变成 8，乙仍是 10。这时又该回到有状态的甲。</p>
</div>
</div>
</form>

<details><summary>对照 §3.2：为什么没有再加一遍这次的解码？</summary>

用相同的 GPU 时间单位表示估计量。给卡 $i$ 的总分是 $L_i+M_i+P_i$：

1. $L_i$ 在历史窗口里累计预填和解码代价。论文默认 3 分钟；预填看各请求未命中长度，解码用窗口内平均输出长度估计。长度到时间的映射按设备离线拟合，不等于规定每个词元耗时相同。
2. $M_i=\sum_{j\in E_i}t_j q_j$。$E_i$ 是预计需要淘汰的节点，$t_j$ 是重新预填该节点的估计时间，$q_j$ 是窗口中该卡上共享节点的请求比例。不能把一段从此再也不会用的历史按必然重算计费。
3. $P_i$ 只算新请求在卡 $i$ 缺的前缀工作。在该文比较的设备间，新请求解码代价按相同处理，不影响排序。异构设备上应重新审视这个前提。

放置之后也会变。§3.2 还讨论把未来请求移向轻载 GPU，以及持续热门时复制前缀、按负载拆子树。算法 3 是本地队列的命中分组和有限额轮转，别把它当成这个分数的第四项。

</details>

由此再看[阿岚的追问](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=pool-wait)：分冷池、热池和选中某台机器回答的是两个不同问题。两项工作都不要求把每个逻辑缓存块怎样分页重讲一遍；那部分在[第 10 讲](#/c/stanford-cs336-2026/lec/lec10?v=materials)。

## 3. 四波工作，最后一波只填了不到一半

Hazy Research 的 Spector、Juravsky 等人把问题缩到一个极端：单卡上用 Llama-3.2-1B，BF16，一次只为一条序列生成。报告图 1 的提示长度为 32，生成 128 个词元，未用投机解码。这里要压低一次前向的延迟，不是在测许多用户的服务容量。

先看图 2 之后的一个例子：下投影要做 512 个线程块，设备有 148 个 SM。如果把执行理想化成一个 SM 每波只接一个块，最后一波会空几个？

<form class="rag-reel" id="tail-waves" tabindex="-1" aria-labelledby="tail-waves-title">
<div class="rag-toolbar">
<strong id="tail-waves-title">512 份活，148 个位置怎么排？</strong>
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
<figure class="diagram" id="tail-waves-full" title="512 份活，148 个位置怎么排？"><img src="assets/papers/tail-waves.svg" width="500" height="420" alt="每根槽最多 148 个。示意按等时整波分配，不是硬件占用率采样。最后一波必须等前面三波腾出位置。" /></figure>
<p><strong>横向看每波占了多少位置</strong>每根槽最多 148 个。示意按等时整波分配，不是硬件占用率采样。最后一波必须等前面三波腾出位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-waves-1" title="1 / 4　第一波填满"><img src="assets/papers/tail-waves-1.svg" width="500" height="420" alt="派 148 个块，余 364。还没有空位。" /></figure>
<p><strong>第一波填满</strong>派 148 个块，余 364。还没有空位。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-waves-2" title="2 / 4　第二波也填满"><img src="assets/papers/tail-waves-2.svg" width="500" height="420" alt="又派 148，累计 296，剩 216。" /></figure>
<p><strong>第二波也填满</strong>又派 148，累计 296，剩 216。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-waves-3" title="3 / 4　第三波结束只剩六十八个"><img src="assets/papers/tail-waves-3.svg" width="500" height="420" alt="三波合计 444。现在即使所有人同时回来，也只剩 68 份工作可发。" /></figure>
<p><strong>第三波结束只剩六十八个</strong>三波合计 444。现在即使所有人同时回来，也只剩 68 份工作可发。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tail-waves-4" title="4 / 4　第四波空八十个位置"><img src="assets/papers/tail-waves-4.svg" width="500" height="420" alt="最后一排只有 68，空 80。若下一项必须等整波完结，空位再多也不能抢先用。" /></figure>
<p><strong>第四波空八十个位置</strong>最后一排只有 68，空 80。若下一项必须等整波完结，空位再多也不能抢先用。</p>
</div>
</div>
</form>

只有在这个简化模型里，四波的占用比例才可写作 $512/(4\times148)\approx86.49\%$。真实硬件一个 SM 可能同时驻留多个块，块的耗时也不同。例子解释的是**整批结束的限制**，不是 B200 的固定利用率。

### 理想带宽很大，为什么一次次小停顿仍然要紧？

作者先以单张 H100 做一个极限估算。按 1.24B 权重、每个 2 字节、每次前向读一遍，先只算 2.48 GB。把 3.35 TB/s 都给它，理论上每秒能跑多少次？再让每次内核各多等 5 微秒。

<form class="rag-reel" id="memory-limit" tabindex="-1" aria-labelledby="memory-limit-title">
<div class="rag-toolbar">
<strong id="memory-limit-title">不到一毫秒，怎样被一百多道缝拉长？</strong>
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
<figure class="diagram" id="memory-limit-full" title="不到一毫秒，怎样被一百多道缝拉长？"><img src="assets/papers/memory-limit.svg" width="500" height="420" alt="按十进制 GB、TB 估计。青色是理想权重读取，橙色是不能隐藏的停顿。每层七次启动是作者的简化账本。" /></figure>
<p><strong>同一把尺，先估单次，再取倒数</strong>按十进制 GB、TB 估计。青色是理想权重读取，橙色是不能隐藏的停顿。每层七次启动是作者的简化账本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="memory-limit-1" title="1 / 4　先把权重装满带宽"><img src="assets/papers/memory-limit-1.svg" width="500" height="420" alt="2.48 GB 除以每秒 3,350 GB，约 740.3 微秒。只算这一项，约每秒 1,351 次前向。" /></figure>
<p><strong>先把权重装满带宽</strong>2.48 GB 除以每秒 3,350 GB，约 740.3 微秒。只算这一项，约每秒 1,351 次前向。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="memory-limit-2" title="2 / 4　一层的缝总计三十五"><img src="assets/papers/memory-limit-2.svg" width="500" height="420" alt="每层七个间隔，每个 5 微秒。这是启动、拖尾和访存延迟的合并假设，不是七次实测启动时延。" /></figure>
<p><strong>一层的缝总计三十五</strong>每层七个间隔，每个 5 微秒。这是启动、拖尾和访存延迟的合并假设，不是七次实测启动时延。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="memory-limit-3" title="3 / 4　十六层就是五百六十"><img src="assets/papers/memory-limit-3.svg" width="500" height="420" alt="16 乘 35 得 560 微秒。把散在各层、不能隐藏的部分集中画在右边，方便相加。" /></figure>
<p><strong>十六层就是五百六十</strong>16 乘 35 得 560 微秒。把散在各层、不能隐藏的部分集中画在右边，方便相加。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="memory-limit-4" title="4 / 4　加到同一次前向里"><img src="assets/papers/memory-limit-4.svg" width="500" height="420" alt="合计约 1,300.3 微秒，取倒数只剩每秒约 769 次。减少间隔和提高峰值带宽不是同一件事。" /></figure>
<p><strong>加到同一次前向里</strong>合计约 1,300.3 微秒，取倒数只剩每秒约 769 次。减少间隔和提高峰值带宽不是同一件事。</p>
</div>
</div>
</form>

报告还用一个很简单的空工作内核比较 H100 上的启动代价：普通流约 2.1 微秒，CUDA Graphs 约 1.3 微秒。**别把它们和上图的 5 微秒重复相加。** 图执行能省一部分调度开销，也不自动把一次整网格等待改成“我这个头已就绪”。

<details><summary>为什么原报告说 78%，课程画面写 72%，自己拿柱高除又不一样？</summary>

2025 年 5 月 27 日团队文章在正文报告 H100 上使用了 78% 的内存带宽。[课堂 41:00 的画面](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=bandwidth)与口述都是 72%。原报告图 1 纵轴为每秒前向次数，H100 的大内核柱约在 1,000 附近，柱子不是带宽计数器。

只用上面的粗略权重字节数，把每秒 1,000 次代进去，会得到 $1000\times2.48/3350\approx74.0\%$。这只是“假如恰好每秒 1,000 次，且只按这些权重字节算”的结果。实际读写、实现版本、峰值分母和测量口径都要对齐后才能比较，不能拿这个数去修正报告或课堂。它们也都不表示 FLOPs 利用率。

</details>

## 4. 去掉内核边界以后，谁发放缓冲区？

独立内核在同一条有序执行链里，一个结束，下一个才用结果。合在一起以后，得自己管理两件事：**数据放哪里，什么时候能读**。先看第一件。

报告在 “How to Megakernel” 里用指令组织工作。Python 侧预先给各个 SM 安排好序列，GPU 上有解释器来执行。一次“指令”可以包括归一化、QKV 和 RoPE 一起做，也可以是注意力归约、输出投影加残差等。这里的指令是作者定义的工作单位，不是一条硬件机器指令。

### 空出一部分，能否先搬下一项的权重？

团队把 H100 上一部分 SM 共享内存分成 13 页，每页 16 KiB，共 208 KiB，即 212,992 字节。其他空间还有存指令参数等用途。下面页数沿用原文，谁占几页是编者假设。

<form class="rag-reel" id="sm-pages" tabindex="-1" aria-labelledby="sm-pages-title">
<div class="rag-toolbar">
<strong id="sm-pages-title">同一块共享内存如何换手？</strong>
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
<figure class="diagram" id="sm-pages-full" title="同一块共享内存如何换手？"><img src="assets/papers/sm-pages.svg" width="500" height="420" alt="上排 7 页，下排 6 页。蓝色归旧工作，青色归下一个加载任务。接下来要一次申请 3 页。" /></figure>
<p><strong>看页的所有者，不看指令的名字</strong>上排 7 页，下排 6 页。蓝色归旧工作，青色归下一个加载任务。接下来要一次申请 3 页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sm-pages-1" title="1 / 4　十三页全被旧工作使用"><img src="assets/papers/sm-pages-1.svg" width="500" height="420" alt="下一项权重已经知道地址，但没有空页能接住它。提前发出读取还不够。" /></figure>
<p><strong>十三页全被旧工作使用</strong>下一项权重已经知道地址，但没有空页能接住它。提前发出读取还不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sm-pages-2" title="2 / 4　最后一位读者放开三页"><img src="assets/papers/sm-pages-2.svg" width="500" height="420" alt="第 11 到 13 页不再被旧工作使用，归还给解释器。其他 10 页仍由前一项持有。" /></figure>
<p><strong>最后一位读者放开三页</strong>第 11 到 13 页不再被旧工作使用，归还给解释器。其他 10 页仍由前一项持有。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sm-pages-3" title="3 / 4　新工作接过刚空出的页"><img src="assets/papers/sm-pages-3.svg" width="500" height="420" alt="三页共 48 KiB，可以先装一小片新权重。旧工作还没全部结束，读写已经能够交叠。" /></figure>
<p><strong>新工作接过刚空出的页</strong>三页共 48 KiB，可以先装一小片新权重。旧工作还没全部结束，读写已经能够交叠。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sm-pages-4" title="4 / 4　旧任务结束，继续分配"><img src="assets/papers/sm-pages-4.svg" width="500" height="420" alt="余下 10 页归还，新任务再申请 5 页。它现在占 8 页，还有 5 页空闲。任意一页同时只有一位所有者。" /></figure>
<p><strong>旧任务结束，继续分配</strong>余下 10 页归还，新任务再申请 5 页。它现在占 8 页，还有 5 页空闲。任意一页同时只有一位所有者。</p>
</div>
</div>
</form>

这里的页在**单个 SM 的片上共享内存**里，生命期以指令为单位，不是按会话缓存的 KV 页。若旧指令的最后一次读取没结束，擅自复用就可能得到错结果。[看课堂上的代码组织和缓冲示意。](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=instructions)

### 一块算好了，为什么不用等另一块？

再看报告的 “Synchronization”。解释器在全局内存放一批计数器，生产者完成一份工作就递增对应计数，消费者等到自己那一份达到目标。团队的 MLP 把中间状态分成四块，各有自己的计数。下面假设每块都等两份生产结果。

<form class="rag-reel" id="chunk-ready" tabindex="-1" aria-labelledby="chunk-ready-title">
<div class="rag-toolbar">
<strong id="chunk-ready-title">四个计数器，谁先给下投影放行？</strong>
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
<figure class="diagram" id="chunk-ready-full" title="四个计数器，谁先给下投影放行？"><img src="assets/papers/chunk-ready.svg" width="500" height="420" alt="绿箭头只表示这块能开始相应的部分乘法。最终输出仍要合并各块的贡献。计数初值全为零。" /></figure>
<p><strong>每列一块，两个小格代表两份生产结果</strong>绿箭头只表示这块能开始相应的部分乘法。最终输出仍要合并各块的贡献。计数初值全为零。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chunk-ready-1" title="1 / 4　第一批只交了一半"><img src="assets/papers/chunk-ready-1.svg" width="500" height="420" alt="甲、乙各交一份。两列都只有 1，不能拿半块输入当完整输入。" /></figure>
<p><strong>第一批只交了一半</strong>甲、乙各交一份。两列都只有 1，不能拿半块输入当完整输入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chunk-ready-2" title="2 / 4　甲先凑齐"><img src="assets/papers/chunk-ready-2.svg" width="500" height="420" alt="甲到 2，乙还在 1。甲对应的部分乘法开工，不用等乙，更不用等丙丁。" /></figure>
<p><strong>甲先凑齐</strong>甲到 2，乙还在 1。甲对应的部分乘法开工，不用等乙，更不用等丙丁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chunk-ready-3" title="3 / 4　丁比中间两块先到"><img src="assets/papers/chunk-ready-3.svg" width="500" height="420" alt="丁的两份都到了，丙只交了一份。甲和丁可以分别消费；不能用总计数猜哪一列已好。" /></figure>
<p><strong>丁比中间两块先到</strong>丁的两份都到了，丙只交了一份。甲和丁可以分别消费；不能用总计数猜哪一列已好。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="chunk-ready-4" title="4 / 4　最后两列各补一份"><img src="assets/papers/chunk-ready-4.svg" width="500" height="420" alt="四列都达到目标，现在每一块都可用。等各自的部分结果完成，才能把它们合起来。" /></figure>
<p><strong>最后两列各补一份</strong>四列都达到目标，现在每一块都可用。等各自的部分结果完成，才能把它们合起来。</p>
</div>
</div>
</form>

<details><summary>为什么能按输入块做下投影，却不能直接把第一块当最终结果？</summary>

设隐藏向量按行切成四段 $h_1,\ldots,h_4$，权重矩阵按对应的列切为 $W_1,\ldots,W_4$，则

$$
Wh=W_1h_1+W_2h_2+W_3h_3+W_4h_4.
$$

独立的是各段乘法；最后加法仍有依赖。计数器本身也不会自动保证可见性：要在数据发布后才让消费者通过，还要防止工作全在忙等、生产者反而没有驻留位置。这里没有把一张示意图当成完整的 GPU 同步协议。

</details>

### 搬权重最重要，为什么最后只等了 30 微秒？

“Putting It All Together” 里还给了一张 **B200** 的分项账。这不是刚才 H100 的理想估算。作者把一次前向约 600 微秒拆成五类。先猜，如果能把剩下的等权重时间全部抹掉，能快一倍吗？

<form class="rag-reel" id="time-cost" tabindex="-1" aria-labelledby="time-cost-title">
<div class="rag-toolbar">
<strong id="time-cost-title">600 微秒里，哪一段真的在等权重？</strong>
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
<figure class="diagram" id="time-cost-full" title="600 微秒里，哪一段真的在等权重？"><img src="assets/papers/time-cost.svg" width="500" height="420" alt="用同一个 600 微秒的框，按报告分项逐段装入。这是时间归类，不表示这些操作实际按图中的顺序串行。" /></figure>
<p><strong>只数和别的工作没重叠掉的时间</strong>用同一个 600 微秒的框，按报告分项逐段装入。这是时间归类，不表示这些操作实际按图中的顺序串行。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="time-cost-1" title="1 / 4　先放激活交接"><img src="assets/papers/time-cost-1.svg" width="500" height="420" alt="写激活、等一致性、读激活合计 250。传的数据不大，反复等数据和完成标记却花时间。" /></figure>
<p><strong>先放激活交接</strong>写激活、等一致性、读激活合计 250。传的数据不大，反复等数据和完成标记却花时间。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="time-cost-2" title="2 / 4　再放计算"><img src="assets/papers/time-cost-2.svg" width="500" height="420" alt="归一化和矩阵向量运算共 200。到这里已占 450，即四分之三。" /></figure>
<p><strong>再放计算</strong>归一化和矩阵向量运算共 200。到这里已占 450，即四分之三。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="time-cost-3" title="3 / 4　其余一百五十"><img src="assets/papers/time-cost-3.svg" width="500" height="420" alt="等待权重 30，线程束间同步 40，准备等其他工作 80。加完正好 600。等待权重只占 5%。" /></figure>
<p><strong>其余一百五十</strong>等待权重 30，线程束间同步 40，准备等其他工作 80。加完正好 600。等待权重只占 5%。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="time-cost-4" title="4 / 4　假设只消掉等待权重"><img src="assets/papers/time-cost-4.svg" width="500" height="420" alt="蓝色和紫色两段仍在，后两段前移 30，余 570。加速比至多约 1.053 倍，前提是其他项都不变。" /></figure>
<p><strong>假设只消掉等待权重</strong>蓝色和紫色两段仍在，后两段前移 30，余 570。加速比至多约 1.053 倍，前提是其他项都不变。</p>
</div>
</div>
</form>

权重一直在搬，**暴露在关键路径上的等待读取时间**却可以很短。这正是流水化希望看到的结果。不能从最后这 30 微秒倒推出搬运本身只需 30 微秒，也不能把单序列结论直接推到大批量和多 GPU 服务。

## 5. Parcae 到底把什么送了回来？

刚才复用的是设备上的空间。现在换成复用**同一组学到的参数**。Prairie 等人的 Parcae 把模型分成前段、循环段、收尾段。拿论文表 18 的小模型看，三段各有两层。若这一次循环八遍，表示经过的是六层、十六层，还是二十层？

<form class="rag-reel" id="loop-block" tabindex="-1" aria-labelledby="loop-block-title">
<div class="rag-toolbar">
<strong id="loop-block-title">看权重数到六，看执行数到二十</strong>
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
<figure class="diagram" id="loop-block-full" title="看权重数到六，看执行数到二十"><img src="assets/papers/loop-block.svg" width="500" height="420" alt="蓝色两层是前段 P，紫色两层是循环段 R，青色两层是收尾 C。下方每格是一次层调用，紫色每两格是同一组层又走了一遍。" /></figure>
<p><strong>前段和收尾各走一次</strong>蓝色两层是前段 P，紫色两层是循环段 R，青色两层是收尾 C。下方每格是一次层调用，紫色每两格是同一组层又走了一遍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="loop-block-1" title="1 / 4　前段先产生条件"><img src="assets/papers/loop-block-1.svg" width="500" height="420" alt="输入经过 P 的两层，得到这份输入的条件表示。先把它留在旁边，后面的每轮都还要用。" /></figure>
<p><strong>前段先产生条件</strong>输入经过 P 的两层，得到这份输入的条件表示。先把它留在旁边，后面的每轮都还要用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="loop-block-2" title="2 / 4　进入第一次循环"><img src="assets/papers/loop-block-2.svg" width="500" height="420" alt="当前状态和那份条件一起进入 R。前段 2 加循环段 2，至此执行了 4 次层变换。" /></figure>
<p><strong>进入第一次循环</strong>当前状态和那份条件一起进入 R。前段 2 加循环段 2，至此执行了 4 次层变换。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="loop-block-3" title="3 / 4　反复将新状态送回来"><img src="assets/papers/loop-block-3.svg" width="500" height="420" alt="如果本次共走 8 轮，紫色部分执行 16 次层变换。连前段是 18 次，仍只有一份循环段权重。" /></figure>
<p><strong>反复将新状态送回来</strong>如果本次共走 8 轮，紫色部分执行 16 次层变换。连前段是 18 次，仍只有一份循环段权重。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="loop-block-4" title="4 / 4　最后才交给收尾"><img src="assets/papers/loop-block-4.svg" width="500" height="420" alt="收尾再走 2 层，共 20 次。六层权重没有变成二十份。若只走一轮，就会回到 6 次层变换。" /></figure>
<p><strong>最后才交给收尾</strong>收尾再走 2 层，共 20 次。六层权重没有变成二十份。若只走一轮，就会回到 6 次层变换。</p>
</div>
</div>
</form>

这里数的是 Transformer 层的调用，不包含独立的前段归一化、注入、投影和词表打分。训练时配置里的 **8 是平均循环深度参数**，不是给每个样本强制八轮；推理时真正执行几轮，还得看所选的 $T$。

<details><summary>对照式 (1)、式 (3) 和实现：哪里是一整个块，哪里只是增量？</summary>

令输入是 $s$。前段 $\mathcal P$ 只算一次，在它的输出上归一化，得到 $e$。另有循环初态 $h_0$。把一次更新写成“先注入，再过一组 Transformer 层”：

$$
\begin{aligned}
e&=\mathrm{Norm}(\mathcal P(s)),\\
z_t&=\bar A h_t+\bar B e,\\
h_{t+1}&=F(z_t)=z_t+\bigl(F(z_t)-z_t\bigr).
\end{aligned}
$$

$F$ 是拿到注入结果后执行的整组层。括号里才是论文写作 $\overline{\mathcal R}(h_t,e)$ 的额外贡献。不能把整块输出再加一次直路。推完 $T$ 轮，还要经过线性输出投影 $C$ 和收尾块 $\mathcal C$。两种字体指不同东西。

附录 C 把相加视为两条恒等映射，把拼接后投影视为一张矩阵的两片。附录 E 算法 1 第 5 行在左边更新 $h_t$，右边非线性项也印了 $h_t$。按式 (3)、算法 2 和研究组 `core_block_forward` 的实际顺序，这里用**旧状态**计算新状态，不解一个含未知新状态的隐式方程。

</details>

## 6. “负对角”为什么不能直接连乘？

[课堂 51:10–51:55](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=negative)把“负对角”和“反复乘以后会衰减”放得很近。要还原中间一步，拿同一个 −2 做两次实验。一次把它当每轮实际乘的数，一次把它当连续时间中的变化率。初值都放在 1，不加输入。

<form class="rag-reel" id="parcae-decay" tabindex="-1" aria-labelledby="parcae-decay-title">
<div class="rag-toolbar">
<strong id="parcae-decay-title">同一个负二，两条轨迹朝相反的方向走</strong>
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
<figure class="diagram" id="parcae-decay-full" title="同一个负二，两条轨迹朝相反的方向走"><img src="assets/papers/parcae-decay.svg" width="500" height="420" alt="上排把 −2 直接当每轮乘子，下排用它决定单位时间怎样衰减。下排步长取 ln 2。每个小框记一步的状态，不把两排当同一种单位。" /></figure>
<p><strong>先看减号的位置</strong>上排把 −2 直接当每轮乘子，下排用它决定单位时间怎样衰减。下排步长取 ln 2。每个小框记一步的状态，不把两排当同一种单位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="parcae-decay-1" title="1 / 4　第一次更新就不同"><img src="assets/papers/parcae-decay-1.svg" width="500" height="420" alt="直接乘得到 −2；连续量先乘正步长，再取指数，变成正的 1/4。初值 1 因而保留四分之一。" /></figure>
<p><strong>第一次更新就不同</strong>直接乘得到 −2；连续量先乘正步长，再取指数，变成正的 1/4。初值 1 因而保留四分之一。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="parcae-decay-2" title="2 / 4　第二次一个变大、一个变小"><img src="assets/papers/parcae-decay-2.svg" width="500" height="420" alt="上排负负得正，到了 4；下排继续乘 1/4，只剩 1/16。" /></figure>
<p><strong>第二次一个变大、一个变小</strong>上排负负得正，到了 4；下排继续乘 1/4，只剩 1/16。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="parcae-decay-3" title="3 / 4　第三次又翻了方向"><img src="assets/papers/parcae-decay-3.svg" width="500" height="420" alt="上排到 −8，绝对值继续变大。下排到 1/64，仍在零的同一边。" /></figure>
<p><strong>第三次又翻了方向</strong>上排到 −8，绝对值继续变大。下排到 1/64，仍在零的同一边。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="parcae-decay-4" title="4 / 4　四次以后"><img src="assets/papers/parcae-decay-4.svg" width="500" height="420" alt="上排是 16，下排是 1/256。决定离散稳定性的是每轮真正反复乘的数，不是连续参数表里那个负号。" /></figure>
<p><strong>四次以后</strong>上排是 16，下排是 1/256。决定离散稳定性的是每轮真正反复乘的数，不是连续参数表里那个负号。</p>
</div>
</div>
</form>

原论文 §4.1 表示，负对角的是连续状态矩阵 $A$。横线标在 $\bar A$ 上，是提醒你**离散化已经做过了**。作者发布的 `DiagonalInjection` 还回答了一个正文没有展开的问题：学出来的步长怎么保证是正的？它把一个可学习数送进 softplus。

<details><summary>从参数到乘子：把附录符号和代码逐项对上</summary>

只看坐标 $i$，令可学的数为 $a_i,d_i$。按数学上的精确实数运算，

$$
\begin{aligned}
A_{ii}&=-\exp(a_i),\\
\Delta_i&=\operatorname{softplus}(d_i)=\ln(1+e^{d_i})>0,\\
\bar A_{ii}&=\exp(-\Delta_i\exp(a_i))\in(0,1),\\
(\bar B e)_i&=\Delta_i(Be)_i.
\end{aligned}
$$

上图取 `A_log` 为 $\ln 2$，`dt_bias` 为 0，所以 $\Delta=\ln 2$，$\exp(-2\ln 2)=1/4$。实现里局部变量 `A` 保存的是正的 $\exp(a_i)$，负号放在计算 `decay` 的指数里。不要把这个变量名当成论文连续矩阵的符号约定。

§2.2 给一般线性系统做背景介绍时列了零阶保持的两条公式。§4.1 真正用的是**混合写法**：状态传递走指数，输入项用 Euler 的 $\bar B=\operatorname{Diag}(\Delta)B$。B 可学习，并未被强制成负对角。精度有限时，指数和极小步长还可能舍入到边界，数学开区间不等于所有浮点运算都有可见的衰减余量。

</details>

### 谱半径和谱范数，这次为什么恰好相同？

谱半径是最大特征值模；谱范数是最大奇异值。这里的 $\bar A$ 为实对角矩阵，所以两者都等于最大的对角乘子，代码里直接取 `decay.max()`。若换成一般拼接投影，不能沿用这条捷径。论文 §2.2 的用词和图 3、团队文章在这两种量间有混用；讨论固定离散线性系统的渐近衰减，这里用谱半径。连续系统一般看特征值的实部；对负实对角，条件才简化成每个数都是负的。

[一步从 1 放到 8](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=transient)仍然可能发生在谱半径 0.5 的系统里。表 1 把自由拼接列为不稳定，应理解成这种参数化**允许**学到不稳定传递，并不是每一张自由矩阵都必然发散。

### B“只用一次”，输入怎么又每轮都在？

只看线性代理。把一次注入定为 1，保留比例定为 1/2，初态为零。这一次不追总数，给四次进入的同一份输入分别做记号。第四轮时，最早进来的那一份还剩多少？

<form class="rag-reel" id="repeat-input" tabindex="-1" aria-labelledby="repeat-input-title">
<div class="rag-toolbar">
<strong id="repeat-input-title">每份只过一次 B，却有四份贡献</strong>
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
<figure class="diagram" id="repeat-input-full" title="每份只过一次 B，却有四份贡献"><img src="assets/papers/repeat-input.svg" width="500" height="420" alt="每根横条对应一次注入。每次先把全部旧贡献减半，再送入一份新的 1。最老的一份始终在最上面。" /></figure>
<p><strong>把四轮的输入拆开记</strong>每根横条对应一次注入。每次先把全部旧贡献减半，再送入一份新的 1。最老的一份始终在最上面。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="repeat-input-1" title="1 / 4　第一份进入"><img src="assets/papers/repeat-input-1.svg" width="500" height="420" alt="这一轮只看到 1。B 决定它进来时有多大，尚未与状态乘子相乘。" /></figure>
<p><strong>第一份进入</strong>这一轮只看到 1。B 决定它进来时有多大，尚未与状态乘子相乘。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="repeat-input-2" title="2 / 4　第二份进来，第一份减半"><img src="assets/papers/repeat-input-2.svg" width="500" height="420" alt="第一份变成 1/2，第二份新到，仍是 1。不是第一份再去乘 B。" /></figure>
<p><strong>第二份进来，第一份减半</strong>第一份变成 1/2，第二份新到，仍是 1。不是第一份再去乘 B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="repeat-input-3" title="3 / 4　三份有不同年龄"><img src="assets/papers/repeat-input-3.svg" width="500" height="420" alt="从上到下是 1/4、1/2、1。状态更新中反复出现的是同一传递乘子。" /></figure>
<p><strong>三份有不同年龄</strong>从上到下是 1/4、1/2、1。状态更新中反复出现的是同一传递乘子。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="repeat-input-4" title="4 / 4　最早那份已经传了三次"><img src="assets/papers/repeat-input-4.svg" width="500" height="420" alt="从上到下是 1/8、1/4、1/2、1。最早的到最晚的相加是 15/8。若误以为只在第一轮注入，就只会得到 1/8。" /></figure>
<p><strong>最早那份已经传了三次</strong>从上到下是 1/8、1/4、1/2、1。最早的到最晚的相加是 15/8。若误以为只在第一轮注入，就只会得到 1/8。</p>
</div>
</div>
</form>

这是两种不同的“一次”：**条件可以预先算一次，同一个条件却会参与每一轮更新**。从每份贡献的传播路径看，没有 $B^4$；更不能由此断言 B 和输入的大小无关紧要。

## 7. 约束了衰减，为什么训练到后面还是会炸？

先看论文表 2。五档学习率从 $2\times10^{-4}$ 到 $10^{-3}$，基础 RDM 在一档收敛，加残差归一化的版本有两档，Parcae 是五档都收敛。再翻到附录 J，却能看到一次早期版本的 1.3B 训练在后段不稳定。这两处并不矛盾：架构大小和修正项不同。

如果只给你最后一层的异常，你会去查最后一轮，还是第一轮？

<form class="rag-reel" id="parcae-spike" tabindex="-1" aria-labelledby="parcae-spike-title">
<div class="rag-toolbar">
<strong id="parcae-spike-title">把一个晚期尖峰追到循环之前</strong>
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
<figure class="diagram" id="parcae-spike-full" title="把一个晚期尖峰追到循环之前"><img src="assets/papers/parcae-spike.svg" width="500" height="420" alt="横向箭头表示处理次序，橙色标出突然变大的位置。画的是定位过程，不从原图估计具体激活值。" /></figure>
<p><strong>按作者的排查顺序缩小范围</strong>横向箭头表示处理次序，橙色标出突然变大的位置。画的是定位过程，不从原图估计具体激活值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="parcae-spike-1" title="1 / 4　先看出口投影 C"><img src="assets/papers/parcae-spike-1.svg" width="500" height="420" alt="图 18 里 C 的最坏方向增益很大。但图 19 把验证样本送进去，实际放大比例没有跟着猛涨。先把检查范围移到循环内部。" /></figure>
<p><strong>先看出口投影 C</strong>图 18 里 C 的最坏方向增益很大。但图 19 把验证样本送进去，实际放大比例没有跟着猛涨。先把检查范围移到循环内部。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="parcae-spike-2" title="2 / 4　把二十四轮拆开"><img src="assets/papers/parcae-spike-2.svg" width="500" height="420" alt="图 20 的失败检查点在第一轮就突然抬高，后面许多轮相对平。不是每走一轮就再放大一个数量级。" /></figure>
<p><strong>把二十四轮拆开</strong>图 20 的失败检查点在第一轮就突然抬高，后面许多轮相对平。不是每走一轮就再放大一个数量级。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="parcae-spike-3" title="3 / 4　放大第一轮的入口"><img src="assets/papers/parcae-spike-3.svg" width="500" height="420" alt="图 21 按初态、注入、后续八层展开。跳变在注入处已经出现，不是八个块一路把它堆高。" /></figure>
<p><strong>放大第一轮的入口</strong>图 21 按初态、注入、后续八层展开。跳变在注入处已经出现，不是八个块一路把它堆高。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="parcae-spike-4" title="4 / 4　沿输入回溯前段"><img src="assets/papers/parcae-spike-4.svg" width="500" height="420" alt="图 22 再向前查，前段内部已有一次显著跃升。修正是在前段输出与 B 之间加归一化，而不是只在最后截小输出。" /></figure>
<p><strong>沿输入回溯前段</strong>图 22 再向前查，前段内部已有一次显著跃升。修正是在前段输出与 B 之间加归一化，而不是只在最后截小输出。</p>
</div>
</div>
</form>

这是一种比“看到损失上升就换学习率”更有用的读法。先区分**最坏方向和真实输入**，再找**第一次突然变大的位置**。作者报告这项改动使那次大配置能够稳定训练。附录 J 脚注还特意说明，对改善流回前段的梯度这一解释没有给出直接证明。

<details><summary>对照表 4：只约束传递，短循环时已经够好吗？</summary>

在改装的 140M 设置里，表 4 逐项累积改动，以下读验证损失，越小越好。行与行之间不是三次各自独立的单因素消融。

| 累积改动 | 测试 1 轮 | 测试 4 轮 | 测试 8 轮 |
| --- | ---: | ---: | ---: |
| 仅约束状态传递 | 8.99 | 3.15 | 2.97 |
| 再按序列采样深度 | 3.38 | 3.01 | 2.98 |
| 再给前段输出归一化 | 3.28 | 2.97 | 2.95 |

从第一行到第二行，测试一轮时降了 5.61，测试八轮却从 2.97 到 2.98。不能把“整体更稳”读成“每加一项，每一列都严格改善”。同表未改装的 RDM 标为训练发散，不是损失为零。

</details>

### 每条序列自己抽深度，同一批怎么算？

若每个小批只抽一个深度，这一批全都浅，下一批可能全都深。论文希望更好地平均不同深度下的训练目标，改为按序列抽样。可不同长度的循环要放到一起执行，哪些步骤会真正更新状态？

<form class="rag-reel" id="depth-mask" tabindex="-1" aria-labelledby="depth-mask-title">
<div class="rag-toolbar">
<strong id="depth-mask-title">同批抽到三轮和五轮，回传各几轮？</strong>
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
<figure class="diagram" id="depth-mask-full" title="同批抽到三轮和五轮，回传各几轮？"><img src="assets/papers/depth-mask.svg" width="500" height="420" alt="自拟两条序列，抽到 3 和 5，最多回传 2 轮。灰色不接纳新状态，蓝色只前向，紫色保留梯度。" /></figure>
<p><strong>分清占位、前向、带梯度前向</strong>自拟两条序列，抽到 3 和 5，最多回传 2 轮。灰色不接纳新状态，蓝色只前向，紫色保留梯度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="depth-mask-1" title="1 / 4　先按真实轮数排开"><img src="assets/papers/depth-mask-1.svg" width="500" height="420" alt="甲有 3 次更新，乙有 5 次。先不补齐，分别框出末尾两步。甲前面有 1 次只前向，乙有 3 次。" /></figure>
<p><strong>先按真实轮数排开</strong>甲有 3 次更新，乙有 5 次。先不补齐，分别框出末尾两步。甲前面有 1 次只前向，乙有 3 次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="depth-mask-2" title="2 / 4　按论文算法二，在前面补齐"><img src="assets/papers/depth-mask-2.svg" width="500" height="420" alt="甲先保留旧值两格，然后做一次只前向的更新。乙从头开始。最后两列一起保留梯度。" /></figure>
<p><strong>按论文算法二，在前面补齐</strong>甲先保留旧值两格，然后做一次只前向的更新。乙从头开始。最后两列一起保留梯度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="depth-mask-3" title="3 / 4　换成发布代码的两段掩码"><img src="assets/papers/depth-mask-3.svg" width="500" height="420" alt="只前向的三列里，甲先接纳一次，再保持两格；乙接纳三次。然后两条序列都做两次带梯度的更新。" /></figure>
<p><strong>换成发布代码的两段掩码</strong>只前向的三列里，甲先接纳一次，再保持两格；乙接纳三次。然后两条序列都做两次带梯度的更新。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="depth-mask-4" title="4 / 4　数更新，不要只数格子"><img src="assets/papers/depth-mask-4.svg" width="500" height="420" alt="两行共有 10 个批量时隙，真正采用的新状态有 8 个，其中 4 个保留梯度。标灰不代表 GPU 一定没算候选值。" /></figure>
<p><strong>数更新，不要只数格子</strong>两行共有 10 个批量时隙，真正采用的新状态有 8 个，其中 4 个保留梯度。标灰不代表 GPU 一定没算候选值。</p>
</div>
</div>
</form>

<details><summary>原论文和 5 月实现在哪一点画法不同？</summary>

附录 E 算法 2 以最大深度对齐，把短序列前面的差额当作不更新。这里选的两个样本都不短于回传窗口。作者实现的 `poisson-truncated-full` 路径则先得到总轮数 $T_i$，至少为 1，再令

$$
k_i=\min(T_i,s),\qquad n_i=T_i-k_i,
$$

其中 $s$ 是回传上限。先执行 $\max_i n_i$ 个不记梯度的时隙，再执行 $\max_i k_i$ 个记梯度的时隙。每段内部都从零开始比较 `step` 与各自的 $n_i$、$k_i$。在固定版本中是先算候选状态，再用 `torch.where` 决定是否接纳。若另一个样本只抽到 1 轮、上限 2，它会得到 $n=0,k=1$，不是硬做两个有效更新。

相同更新次数并不自动说明任意实现逐位等价，例如若更新依赖绝对时隙，掩码位置就可能有影响。图只比较这两种写法的排布和计数。附录 G 图 10、11 分别展示训练损失和状态、残差变化；作者在该实验里报告按序列采样增加约 1.8% 的预训练墙钟时间，这不是普遍的开销率。

</details>

## 8. 三份“公平比较”，固定的东西不同

先别读最醒目的分数。看表的第一件事是找出**允许哪一项变大**。

### 一次只前向，一次还要反传，能按同一个价格算吗？

论文附录 D 给出一个近似计算量账本。拿一块 10 M 参数的小积木，反复过四遍，只有最后两遍带反向。这里先不算前后段和注意力的额外开销，只复算这个块。

<form class="rag-reel" id="train-cost" tabindex="-1" aria-labelledby="train-cost-title">
<div class="rag-toolbar">
<strong id="train-cost-title">十兆参数，实际付几次训练费？</strong>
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
<figure class="diagram" id="train-cost-full" title="十兆参数，实际付几次训练费？"><img src="assets/papers/train-cost.svg" width="500" height="420" alt="以百万 FLOPs 为单位。近似把每个有效参数只前向记 2，带反向记 6。每一格都是同一个 10 M 块的调用。" /></figure>
<p><strong>每格是一次调用，长度表示计算量</strong>以百万 FLOPs 为单位。近似把每个有效参数只前向记 2，带反向记 6。每一格都是同一个 10 M 块的调用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="train-cost-1" title="1 / 4　只按存储量会漏账"><img src="assets/papers/train-cost-1.svg" width="500" height="420" alt="若拿 10 M 直接乘 6，只得到 60 M。那只够算一次带反向的调用。" /></figure>
<p><strong>只按存储量会漏账</strong>若拿 10 M 直接乘 6，只得到 60 M。那只够算一次带反向的调用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="train-cost-2" title="2 / 4　假如四次都反向"><img src="assets/papers/train-cost-2.svg" width="500" height="420" alt="每次 60 M，四次共 240 M。这是另一个极端，没考虑截断。" /></figure>
<p><strong>假如四次都反向</strong>每次 60 M，四次共 240 M。这是另一个极端，没考虑截断。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="train-cost-3" title="3 / 4　前两次只做前向"><img src="assets/papers/train-cost-3.svg" width="500" height="420" alt="前两格各降到 20 M，后两格仍各 60 M。合计 40 加 120，等于每词元 160 M。" /></figure>
<p><strong>前两次只做前向</strong>前两格各降到 20 M，后两格仍各 60 M。合计 40 加 120，等于每词元 160 M。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="train-cost-4" title="4 / 4　用同样一笔钱换训练词元"><img src="assets/papers/train-cost-4.svg" width="500" height="420" alt="给这块 1,600 万亿 FLOPs。按 160 M 可处理 10 M 词元；若按 240 M 算，只够约 6.67 M 词元。" /></figure>
<p><strong>用同样一笔钱换训练词元</strong>给这块 1,600 万亿 FLOPs。按 160 M 可处理 10 M 词元；若按 240 M 算，只够约 6.67 M 词元。</p>
</div>
</div>
</form>

<details><summary>还原附录 D 的记号和简化范围</summary>

$\hat N_1$ 数展开后只做前向的有效参数，$\hat N_2$ 数同时参与反传的有效参数，$D$ 是训练词元数。矩阵运算的主体估为

$$
C\approx(2\hat N_1+6\hat N_2)D.
$$

自拟例里两项各为 20 M，不是把 10 M 的独立参数分成两半。$D=10^7$ 时，主体为 $1.6\times10^{15}$ FLOPs。论文估计不含输入嵌入表，计入输出词表投影，并另加注意力运算估计。真实批量补齐、访存、同步和编译器行为还会改变实际耗时。不要拿这个式子直接换成 GPU 小时。

</details>

### 第一种比较：同参数档、同数据，质量怎样？

§5.1 先在一套与 RDM 对齐的设置里比较循环模型，再用另一套简化的 nanochat 设置对比普通 Transformer。训练集、结构和指标都换了，不把两张表的绝对困惑度混着排。

<form class="rag-reel" id="quality-match" tabindex="-1" aria-labelledby="quality-match-title">
<div class="rag-toolbar">
<strong id="quality-match-title">770M 的分数，真的“等于两倍大的模型”吗？</strong>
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
<figure class="diagram" id="quality-match-full" title="770M 的分数，真的“等于两倍大的模型”吗？"><img src="assets/papers/quality-match.svg" width="500" height="420" alt="这个指标越高越好。把两个 770M 档的点放在一起，再加上 1.3B 档的普通模型。点的位置按原表均值。" /></figure>
<p><strong>只读表五的 Core 一列</strong>这个指标越高越好。把两个 770M 档的点放在一起，再加上 1.3B 档的普通模型。点的位置按原表均值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="quality-match-1" title="1 / 4　先定小模型基线"><img src="assets/papers/quality-match-1.svg" width="500" height="420" alt="770M 档的普通 Transformer 得 22.42。它是算进步的起点。" /></figure>
<p><strong>先定小模型基线</strong>770M 档的普通 Transformer 得 22.42。它是算进步的起点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="quality-match-2" title="2 / 4　把中间部分改成循环"><img src="assets/papers/quality-match-2.svg" width="500" height="420" alt="同档 Parcae 得 25.07，进步 2.65 分。两者在本档都用 61.6B 训练词元，不能据此认为训练计算量也相同。" /></figure>
<p><strong>把中间部分改成循环</strong>同档 Parcae 得 25.07，进步 2.65 分。两者在本档都用 61.6B 训练词元，不能据此认为训练计算量也相同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="quality-match-3" title="3 / 4　再加上一档更大的参照"><img src="assets/papers/quality-match-3.svg" width="500" height="420" alt="1.3B 档普通模型得 25.45。小模型到大模型的差距原来是 3.03 分，现在还差 0.38 分。" /></figure>
<p><strong>再加上一档更大的参照</strong>1.3B 档普通模型得 25.45。小模型到大模型的差距原来是 3.03 分，现在还差 0.38 分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="quality-match-4" title="4 / 4　看填上了多少差距"><img src="assets/papers/quality-match-4.svg" width="500" height="420" alt="2.65 除以 3.03 约为 87.5%。这是填补差距的比例，不是 25.07 除以 25.45，更不是准确率达到 87.5%。" /></figure>
<p><strong>看填上了多少差距</strong>2.65 除以 3.03 约为 87.5%。这是填补差距的比例，不是 25.07 除以 25.45，更不是准确率达到 87.5%。</p>
</div>
</div>
</form>

表 19 中“同档”也不等于逐个参数相同。770M 对照实际为 773,375,040 与 776,655,680 个参数；Parcae 多约 0.42%。若跨档对比，表 21 的训练量还从 61.6B 变为 104B 词元。因此“接近更大模型”只说明该指标接近，不能改写成相同数据、相同计算下全面追平。

<details><summary>检查表 3、表 5：平均变好是否意味着每个单项都赢？</summary>

表 3 的 RDM 设置使用 Huginn 数据和分词器。350M 档、测试 8 轮，验证困惑度从 10.76 降到 10.09，按显示值算相对下降约 6.23%。摘要报“最高 6.3%”，§5.1 写 6.2%；不从四舍五入的表值推断更多精度。同组 BoolQ 却从 61.53 降到 60.73，平均分从 49.45 升到 50.12。

表 5 换成 FineWeb-Edu、简化 nanochat 配方，普通模型对比 Parcae。1.3B 档的 Core 从 25.45 到 28.44，提升 **2.99 分**；Core-Extended 从 15.90 到 17.08，提升 **1.18 分**。这是分数差，不是百分比。Core 是附录 M 表 15 中勾选的任务，扩展版覆盖全表。表中误差和任务组成也应一起看，不把接近的均值解释成统计等价。

</details>

### 第二种比较：同档模型、同训练 FLOPs，多循环还是多看数据？

§5.2 的动作**分两次**。先在一条等计算量曲线上找低点，这时多走一轮要挤掉一些词元。再另给一笔更大的预算，重新找低点，两边才可能一起增加。用一组自拟损失把这个容易读反的地方画出来。

<form class="rag-reel" id="iso-budget" tabindex="-1" aria-labelledby="iso-budget-title">
<div class="rag-toolbar">
<strong id="iso-budget-title">同一条线向右，和换一条线向右</strong>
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
<figure class="diagram" id="iso-budget-full" title="同一条线向右，和换一条线向右"><img src="assets/papers/iso-budget.svg" width="500" height="420" alt="只试深度 1、2、4。点下方标可买的训练份数，纵向越低越好。损失是假设值，横向三档等距排列。" /></figure>
<p><strong>每份价格等于 2 加 3 倍平均深度</strong>只试深度 1、2、4。点下方标可买的训练份数，纵向越低越好。损失是假设值，横向三档等距排列。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="iso-budget-1" title="1 / 4　预算二百八十，先看一轮"><img src="assets/papers/iso-budget-1.svg" width="500" height="420" alt="每份成本 5，可读 56 份。假设验证损失为 3.0。先在这笔预算里找最好的办法。" /></figure>
<p><strong>预算二百八十，先看一轮</strong>每份成本 5，可读 56 份。假设验证损失为 3.0。先在这笔预算里找最好的办法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="iso-budget-2" title="2 / 4　沿同一预算，数据越来越少"><img src="assets/papers/iso-budget-2.svg" width="500" height="420" alt="深度 2、4 可读 35、20 份。若损失是 2.8、2.9，最低点在 2 轮和 35 份，并非最右端。" /></figure>
<p><strong>沿同一预算，数据越来越少</strong>深度 2、4 可读 35、20 份。若损失是 2.8、2.9，最低点在 2 轮和 35 份，并非最右端。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="iso-budget-3" title="3 / 4　给四倍预算，重做选择"><img src="assets/papers/iso-budget-3.svg" width="500" height="420" alt="预算 1,120。三档能读 224、140、80 份，假设损失分别为 2.7、2.5、2.4。新低点是 4 轮和 80 份。" /></figure>
<p><strong>给四倍预算，重做选择</strong>预算 1,120。三档能读 224、140、80 份，假设损失分别为 2.7、2.5、2.4。新低点是 4 轮和 80 份。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="iso-budget-4" title="4 / 4　只连两档最低的点"><img src="assets/papers/iso-budget-4.svg" width="500" height="420" alt="最佳深度从 2 到 4，数据从 35 到 80。一起增加的是两份不同预算的选择，不是同一个预算内白送出来的数据。" /></figure>
<p><strong>只连两档最低的点</strong>最佳深度从 2 到 4，数据从 35 到 80。一起增加的是两份不同预算的选择，不是同一个预算内白送出来的数据。</p>
</div>
</div>
</form>

原文图 4 右侧在 **140M、370M 各自内部**画等 FLOPs 曲线。附录 O 给的平均循环深度是 2、4、6、8、10、12；两个规模各有 6 档和 3 档预算，即 36 和 18 个组合，另训平均深度 1 的参照。验证时取 $T=\mu_{\rm rec}$。图 4 的黑星标着拟合出的低点；图 5 把对应的深度和训练词元分别画出来。这不是精确找遍所有整数和所有模型。

<details><summary>图 5 的指数能不能拿去预测万亿参数模型？</summary>

分别在 140M、370M 档，作者给出的最优平均深度对预算的幂指数约 0.40、0.38，训练词元的指数约 0.77、0.78。它们各在自己的试验范围内拟合。计算成本还包括不循环的部分、截断、注意力等，不能要求这两个经验指数像简单乘积的指数那样相加必为 1。

原文 §6 仍把更大参数和计算规模、以及参数、数据、深度三项怎样同时选择列为待研究问题。这也解释了为什么[课堂联合缩放问答](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=three-axes)中的设想，不是一个已经验证到任意尺度的三维最优律。

</details>

### 一条损失曲线更低，会不会有的任务反而退步？

把图 6 的验证损失前沿和表 6 放在一起。表里的固定深度对照是平均深度 1 的 Parcae。这里不是再做表 5 的同数据比较。先看 140M 档；每一对数字都在同一训练 FLOPs 预算中比，纵向换行才是换预算。

<form class="rag-reel" id="core-flip" tabindex="-1" aria-labelledby="core-flip-title">
<div class="rag-toolbar">
<strong id="core-flip-title">预算变化，Core 的输赢会翻转</strong>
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
<figure class="diagram" id="core-flip-full" title="预算变化，Core 的输赢会翻转"><img src="assets/papers/core-flip.svg" width="500" height="420" alt="统一用“按损失选循环深度的分数减固定深度分数”。零线左边是循环落后，右边是领先。预算单位为 10 的 18 次方 FLOPs。" /></figure>
<p><strong>先定好谁减谁</strong>统一用“按损失选循环深度的分数减固定深度分数”。零线左边是循环落后，右边是领先。预算单位为 10 的 18 次方 FLOPs。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="core-flip-1" title="1 / 4　预算二，循环落后"><img src="assets/papers/core-flip-1.svg" width="500" height="420" alt="140M，平均深度 2。9.0 减 10.5 是 −1.5 分。验证损失的选择没有自动给出更好的下游分数。" /></figure>
<p><strong>预算二，循环落后</strong>140M，平均深度 2。9.0 减 10.5 是 −1.5 分。验证损失的选择没有自动给出更好的下游分数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="core-flip-2" title="2 / 4　预算四，方向翻转"><img src="assets/papers/core-flip-2.svg" width="500" height="420" alt="平均深度 4。11.2 对 10.7，差值变成 +0.5 分。" /></figure>
<p><strong>预算四，方向翻转</strong>平均深度 4。11.2 对 10.7，差值变成 +0.5 分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="core-flip-3" title="3 / 4　预算八，又落回左边"><img src="assets/papers/core-flip-3.svg" width="500" height="420" alt="平均深度 6。10.5 对 11.8，差 −1.3 分。同一行扩展指标却是 7.8 对 7.7，略高一点。" /></figure>
<p><strong>预算八，又落回左边</strong>平均深度 6。10.5 对 11.8，差 −1.3 分。同一行扩展指标却是 7.8 对 7.7，略高一点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="core-flip-4" title="4 / 4　预算十六，重新领先"><img src="assets/papers/core-flip-4.svg" width="500" height="420" alt="平均深度 8。14.6 对 13.0，领先 1.6 分。不能只摘最高的一行，也不能只摘最低的一行。" /></figure>
<p><strong>预算十六，重新领先</strong>平均深度 8。14.6 对 13.0，领先 1.6 分。不能只摘最高的一行，也不能只摘最低的一行。</p>
</div>
</div>
</form>

换到 370M 档，同样有反例。预算为 $64\times10^{18}$ 时，两边 Core 都是 18.1，Core-Extended 却是 11.6 对 12.1。到 $128\times10^{18}$，Core 才是 20.1 对 18.1。这些是表 6 的均值，误差见附录 N 表 16。**按验证损失挑参数，和保证每个预算的下游成绩都提高，是两件事。**

### 第三种比较：模型已经练完，再多跑一次有多少用？

§5.3 固定一份训练好的权重，改变测试时实际执行的轮数 $T$。图 7、8 的关键信息是收益往往越来越小。不要把训练时平均深度的幂律搬过来，当成测试时每多走一圈都会照样进步。

<form class="rag-reel" id="plateau" tabindex="-1" aria-labelledby="plateau-title">
<div class="rag-toolbar">
<strong id="plateau-title">把剩余差距每轮减半</strong>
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
<figure class="diagram" id="plateau-full" title="把剩余差距每轮减半"><img src="assets/papers/plateau.svg" width="500" height="420" alt="只借论文的饱和形式，系数为自拟。青色是超过地板的部分。每走一轮，剩余差距减半，单轮成本仍在。" /></figure>
<p><strong>假定地板是二，起初高出一</strong>只借论文的饱和形式，系数为自拟。青色是超过地板的部分。每走一轮，剩余差距减半，单轮成本仍在。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="plateau-1" title="1 / 4　走一轮"><img src="assets/papers/plateau-1.svg" width="500" height="420" alt="损失从假设起点 3 降到 2.5，超过地板 0.5。第一步省下 0.5。" /></figure>
<p><strong>走一轮</strong>损失从假设起点 3 降到 2.5，超过地板 0.5。第一步省下 0.5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="plateau-2" title="2 / 4　再走一轮"><img src="assets/papers/plateau-2.svg" width="500" height="420" alt="降到 2.25，仍高 0.25。付出一样的一轮，这次只省 0.25。" /></figure>
<p><strong>再走一轮</strong>降到 2.25，仍高 0.25。付出一样的一轮，这次只省 0.25。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="plateau-3" title="3 / 4　第三轮"><img src="assets/papers/plateau-3.svg" width="500" height="420" alt="到 2.125。新省下的是 0.125，不是再省 0.5。" /></figure>
<p><strong>第三轮</strong>到 2.125。新省下的是 0.125，不是再省 0.5。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="plateau-4" title="4 / 4　第四轮"><img src="assets/papers/plateau-4.svg" width="500" height="420" alt="到 2.0625，余差 0.0625。若等待时间已经超限，这一步即使有收益也未必值得。" /></figure>
<p><strong>第四轮</strong>到 2.0625，余差 0.0625。若等待时间已经超限，这一步即使有收益也未必值得。</p>
</div>
</div>
</form>

<details><summary>图 8 用什么函数？实验中固定了什么？</summary>

按 §5.3 正文而不是只看图题，逐模型的测试损失用饱和指数衰减拟合：

$$
L(T)=L_\infty+Z\exp(-zT).
$$

上图设 $L_\infty=2,Z=1,z=\ln 2$，从数学上的 $T=0$ 画起。论文附录 O 的一组实验是 140M、370M，训练数据均为 11.2B 词元，各试六档平均深度，测试 $T=1$ 到 24；另一组用表 5 的四档模型，平均深度 8，测试 1 到 16。作者观察到接近训练平均深度时收益趋缓，未证明所有任务都在某个固定轮数停止改善。

正文式 (4) 更进一步，用训练损失拟合给出地板，并让指数项随 $T/\mu_{\rm rec}$ 变化。在其设置下，训练得更深可能也得多走几步才能拿回相近质量。能早停、该怎样判断早停、能否只在少数样本上加深，仍要另测。

</details>

## 把三项工作放回同一条请求

<details><summary>甲说“同一段文件不必再算”，乙说“同一块共享内存可以再用”，丙说“同一组权重能用八次”。三句话各缺一个什么条件？</summary>

甲先验明前缀与权限，确认状态没被淘汰、搬回比重算划算。乙要确认旧数据没有读者，且新工作看到的是已完成的写入。丙必须让新的表示按顺序通过那组层，检查稳定性、验证质量和每步成本；一份权重不等于只执行一遍，更不意味着每轮的 KV 彼此相同。

三种“复用”分别省重算、减少执行空隙、节约独立参数。即使三件事都成立，也不能把三个百分比相乘，替代同一服务目标下的端到端测量。[回到阿岚的决定。](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=restore)

</details>

## 来源与版本

以下都是**编者延伸阅读**，不是第 19 讲指定作业、嘉宾课件或课堂逐字稿。图为重新设计的解释图，文中的小系统、分配过程与反例为教学构造；复核原表的数值分别注明表号。未复现作者训练、生产流量或 GPU 测量。

### 请求路由

- Jiejing Zhang、Yubo Wang、Yinghui Liu、Mourya Vangala Srinivasa、Chenxi Li、Jue Wang、Yineng Zhang、Shuaiwen Leon Song、Ce Zhang，Together AI，2026-03-04，[Cache-aware prefill–decode disaggregation (CPD) for up to 40% faster long-context LLM serving](https://www.together.ai/blog/cache-aware-disaggregated-inference)。读 “How CPD works”、三次请求和 “Evaluation” 至结果讨论，图 1–4。该报告对应课上的 CPD；作者列表不是按讲者推断的。
- Vikranth Srivatsa、Zijian He、Reyna Abhyankar、Dongming Li、Yiying Zhang，2024-10-03，[Preble: Efficient Distributed Prompt Scheduling for LLM Serving，arXiv:2407.00023v2](https://arxiv.org/abs/2407.00023v2)。[§§3.1–3.2、图 2](https://arxiv.org/pdf/2407.00023v2#page=4)看全局树、历史窗口和调负载；[算法 1–3](https://arxiv.org/pdf/2407.00023v2#page=20)核对严格不等式、调度优先级和成本。作为副本亲和的独立对照，未采用其性能数字。

### 低延迟内核

- Benjamin Spector、Jordan Juravsky、Stuart Sul、Owen Dugan、Dylan Lim、Dan Fu、Simran Arora、Chris Ré，Hazy Research，2025-05-27，[Look Ma, No Bubbles! Designing a Low-Latency Megakernel for Llama-1B](https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles)。图 1、图 2、独立内核开销、“How to Megakernel” 三项设计、“Putting It All Together” 的 B200 分项。适用范围为该报告的低延迟、单序列解码；不推广为全栈请求时延。

### 循环深度

- Hayden Prairie、Zachary Novack、Taylor Berg-Kirkpatrick、Daniel Y. Fu，2026-04-14，[Parcae: Scaling Laws For Stable Looped Language Models，arXiv:2604.12946v1](https://arxiv.org/abs/2604.12946v1)。[§§2–4](https://arxiv.org/pdf/2604.12946v1#page=3)及表 1、2、图 2、3 对照动力系统和注入；[§§5–6](https://arxiv.org/pdf/2604.12946v1#page=7)及表 3–6、图 4–8 读比较和边界；[附录 C–E](https://arxiv.org/pdf/2604.12946v1#page=22)看增量、FLOPs 与算法 1、2；[附录 G](https://arxiv.org/pdf/2604.12946v1#page=25)、[附录 J 图 17–22](https://arxiv.org/pdf/2604.12946v1#page=31)看采样和失稳；[附录 M–Q](https://arxiv.org/pdf/2604.12946v1#page=38)表 15–21 核对任务、预算、参数和训练词元。
- 同一团队，2026-04-15，[Parcae: Doing more with fewer parameters using stable looped models](https://www.together.ai/blog/parcae)，对照架构、离散化和质量表。其代码链接指向 Sandy Research。按 2026-05-17 固定版 `6e45195` 读 [DiagonalInjection](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/parcae_lm/modules/injection.py#L29-L53)、[140M 配置](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/parcae_lm/configs/parcae/parcae-small-140m.py#L19-L44)、[前段和收尾](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/parcae_lm/models/parcae/parcae.py#L158-L188)、[逐序列两段掩码与注入](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/parcae_lm/models/parcae/parcae.py#L317-L386)、[采样与截断](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/parcae_lm/models/parcae/parcae.py#L508-L535)。模型和训练机制已有实现，不等于[课堂设想的小块常驻 Megakernel](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=memory-qa)已经实现。

**许可和改写。** Preble v2 与 Parcae v1 的 arXiv 记录均链接 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本页改变组织次序、选取部分数据并增加推导、反例和自绘步骤，不是论文原图或全文翻译。Parcae 研究代码按其 [MIT 许可](https://github.com/sandyresearch/parcae/blob/6e4519556e5a9d444793c56aa9fd9ac2965f097b/LICENSE)署名 Hayden Prairie。团队博客未核实开放转载权，仅独立解说与链接；论文、代码的许可不延伸到博客或课堂画面。
