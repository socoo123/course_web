---
source: MIT 6.824 Spring 2021 L17；完整英文课堂字幕、2021 讲义及 FAQ；Scaling Memcache at Facebook，NSDI 2013
license: 自主中文学习笔记；课程自有文本 CC BY 3.0 US。视频独立标注 CC Attribution 但版本未明，论文全文翻译许可未确认。
status: 从完整字幕与论文精读提炼；译稿附原片定格；未核音。系统是尽力而为的最终一致缓存，不是线性一致 KV；历史缓存机制不是固定 2026 实验 API。完整阅读与版本边界见课程资料、中文译稿及 p6-lec17/review.txt。
---

# Memcache：明明已经删掉旧值，刷新怎么还看见它？

你把头像从 1 换成 2。数据库提交了，缓存也回了 `delete` 成功。没有第二次修改，可十分钟后，同一个缓存里竟然又有 **1**。这次不怪网络丢了删除消息。**是谁把 1 放回去的？**

## 1. 找到最后一次改缓存的人

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="token-revoked" tabindex="-1" aria-labelledby="token-revoked-title">
<div class="rag-toolbar">
<strong id="token-revoked-title">缓存里没东西，为什么删除还得做事？</strong>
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
<figure class="diagram" id="token-revoked-full" title="全图 · 最后动手的可能是早先的读者"><img src="assets/diagrams/token-revoked.svg" width="456" height="406" alt="C1 带已撤销的 L 尝试填 1，缓存仍为空，数据库为 2。" /></figure>
<p><strong>最后动手的可能是早先的读者</strong>C1 在删除前拿到 1，却试图在删除之后回填。若不验证许可，这一笔就能让旧值长期留下；图中走拒绝路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="token-revoked-1" title="1 / 4　先让读者停一下"><img src="assets/diagrams/token-revoked-1.svg" width="456" height="406" alt="C1 持有 1，缓存为空但有发出的 L。" /></figure>
<p><strong>先让读者停一下</strong>C1 没命中，拿到键 k 的许可 L，读库得到 1，然后暂停。缓存中没有头像。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="token-revoked-2" title="2 / 4　换头像"><img src="assets/diagrams/token-revoked-2.svg" width="456" height="406" alt="数据库从 1 变为 2，L 还没有撤销。" /></figure>
<p><strong>换头像</strong>C2 把数据库写成 2。此时数据库提交了，缓存还不知道；这两处操作并不原子。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="token-revoked-3" title="3 / 4　把空键也删一次"><img src="assets/diagrams/token-revoked-3.svg" width="456" height="406" alt="C2 触发删除，缓存的 L 已撤销。" /></figure>
<p><strong>把空键也删一次</strong>C2 的 delete 到达。值本就不存在，却有一件实事可做：废掉已经发出的 L。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="token-revoked-4" title="4 / 4　再放行旧读者"><img src="assets/diagrams/token-revoked-4.svg" width="456" height="406" alt="回填箭头被拦，缓存仍空，下一轮才会重新查询。" /></figure>
<p><strong>再放行旧读者</strong>C1 带 1 和 L 来填，缓存拒绝。若允许它写，刚才那条 delete 已经用掉，不会为这次更新自动再来一次。</p>
</div>
</div>
</form>

这是把[第一次竞争 · 71:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4260)换成头像的例子，十分钟只是设定，不是测量。[散课前的最后一次追问 · 102:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t6120)解释为什么“旧”能留很久：不必先看见 2 再退回 1，也可能根本没有读者读到过 2。

如果见到右栏写的是 `put(k,2)`，不要按它推演到底。对照[最初那条时间线](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s4337)与[改成 delete 并画出绿色虚线的版本](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s4485)：授予在虚线上，回填在虚线下。

### 为什么让写者删，不索性让他填？

[旁路缓存 · 11:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t0660)把计算交给 Web 前端。它可能从几行 SQL 结果合成头像卡片；数据库知道行改了，未必知道卡片如何画。即使两个写者都能算出卡片，顺序仍会出错。

<form class="rag-reel" id="reverse-writers" tabindex="-1" aria-labelledby="reverse-writers-title">
<div class="rag-toolbar">
<strong id="reverse-writers-title">如果写者都执行 set，谁会把 2 盖回 1？</strong>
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
<figure class="diagram" id="reverse-writers-full" title="全图 · 这一次根本没有读者"><img src="assets/diagrams/reverse-writers.svg" width="456" height="406" alt="C1 先提交 1 后暂停，C2 提交并缓存 2，C1 迟到覆盖为 1。" /></figure>
<p><strong>这一次根本没有读者</strong>看两列各自从上到下的次序。左边提交顺序正确，右边两次无条件 set 的顺序却反过来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="reverse-writers-1" title="1 / 3　先提交的先停下"><img src="assets/diagrams/reverse-writers-1.svg" width="456" height="406" alt="数据库先写 1，缓存侧 C1 暂停。" /></figure>
<p><strong>先提交的先停下</strong>C1 已把数据库写成 1，轮到更新缓存时暂停。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="reverse-writers-2" title="2 / 3　第二位两步都走完"><img src="assets/diagrams/reverse-writers-2.svg" width="456" height="406" alt="第二次数据库提交与缓存填 2 连成一行。" /></figure>
<p><strong>第二位两步都走完</strong>C2 写库为 2，并把 2 交给缓存。此刻两边看起来一致。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="reverse-writers-3" title="3 / 3　把第一位放回来"><img src="assets/diagrams/reverse-writers-3.svg" width="456" height="406" alt="虚线越过第二笔，缓存为 1 而数据库为 2。" /></figure>
<p><strong>把第一位放回来</strong>C1 迟到的 set 不知道另一条路径已经更新，便把 2 覆盖成 1。改用 delete，迟到删除至少不会写入旧值。</p>
</div>
</div>
</form>

对比[两个写者倒序 · 29:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t1740)：写者都删，消除了写者用旧值覆盖新值的风险；前面那张图又说明，**读者的回填**仍得单独处理。写者先删本集群，其他缓存副本则由[提交日志与失效管道 · 20:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t1200)通知，路径是日志 → mcsqueal → mcrouter → 各缓存实例。

在[链复制](#/c/mit-6.824-2021/lec/lec11?v=notes)里，尾部统一安排可见顺序；在 [Frangipani](#/c/mit-6.824-2021/lec/lec12?v=notes) 里，拿不到锁就不能任意读缓存。这里没有一处把数据库提交、缓存失效和所有读取排成同一条队。这正是用吞吐换来的限制。

## 2. 为什么缓存故障会危及数据库

设总读到达率为 $Q$，缓存命中率为 $h$。暂时忽略一次 miss 触发多个 SQL 的情况，数据库读负载约为

$$
Q_{DB}=Q(1-h).
$$

若平时命中率 99%，数据库只承受 $0.01Q$。把一半流量转到一个完全空的 cluster 后，旧 cluster 那一半仍有 1% miss，新 cluster 那一半全部 miss：

$$
\begin{aligned}
Q'_{DB}&=0.5Q\times0.01+0.5Q\\
&=0.505Q,\\
\frac{Q'_{DB}}{Q_{DB}}&=\frac{0.505Q}{0.01Q}=50.5.
\end{aligned}
$$

这是编者在讲义“约五十倍”基础上的明确算例。实际系统有时间变化、批量化和不同查询成本，不能把它当作精确容量规划，但它解释了为什么**一个可丢弃的数据层也能成为可用性的关键依赖**。

<form class="rag-reel" id="cold-pressure" tabindex="-1" aria-labelledby="cold-pressure-title">
<div class="rag-toolbar">
<strong id="cold-pressure-title">用户一个没增加，数据库怎么突然忙了五十倍？</strong>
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
<figure class="diagram" id="cold-pressure-full" title="全图 · 别漏掉热集群自己的 miss"><img src="assets/diagrams/cold-pressure.svg" width="456" height="406" alt="原查库 100 次，分流后为 50 加 5000，放大 50.5 倍。" /></figure>
<p><strong>别漏掉热集群自己的 miss</strong>设每秒 10 000 次读取，原来热缓存未命中率 1%。分半后 5 000 次冷读全部回源，热侧还要查 50 次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cold-pressure-1" title="1 / 3　先算分母"><img src="assets/diagrams/cold-pressure-1.svg" width="456" height="406" alt="上行红色窄条表示 1% 未命中。" /></figure>
<p><strong>先算分母</strong>热端命中 99%，数据库只收到每秒 100 次，不是每秒 10 000 次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cold-pressure-2" title="2 / 3　再把读请求均分"><img src="assets/diagrams/cold-pressure-2.svg" width="456" height="406" alt="下行左半有 50 次未命中，右半全部未命中。" /></figure>
<p><strong>再把读请求均分</strong>旧集群每秒 5 000 次，漏过 1%；新集群每秒 5 000 次，漏过 100%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cold-pressure-3" title="3 / 3　只比较数据库负载"><img src="assets/diagrams/cold-pressure-3.svg" width="456" height="406" alt="两条负载的未命中部分相比为 50.5 倍。" /></figure>
<p><strong>只比较数据库负载</strong>5 050 ÷ 100 = 50.5。等缓存升温，这个瞬时模型会变；它解释为什么不能直接切一半请求过去。</p>
</div>
</div>
</form>

[切流时的回源峰值 · 52:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t3120)提出的办法是先向热集群借值；第 4 节再检查借到的是什么。

| 突发负载来自哪里 | 应对方法 | 增加的语义负担 |
|---|---|---|
| 热点键失效，大量读同时 miss | lease 发放限速，其他人稍后重试 | 回填资格与重新发放策略 |
| 冷 cluster 接管流量 | 从热 cluster 预热 | 热副本可能陈旧，需 hold-off/add |
| 少数缓存服务器失效 | Gutter 缓冲 | 快速过期但不常规失效，接受陈旧 |
| 同键请求超过单机能力 | 复制键或 cluster | 每份副本都需要失效 |
| 低热度对象被复制太多 | regional pool 共享 | 跨 cluster 网络与共享故障域 |

缓存数量越多，不只是失效消息更多，还会出现更多“可以读到旧值的来源”。每条捷径都应单独检查。

## 3. 最重要的不变量：delete 之后，旧的回填资格不能恢复

对一个缓存实例中的键 k，记 `grant(k,L)` 为发放许可，`delete(k)` 为收到失效，`fill(k,L,v)` 为提交回填。

如果这三个事件按以下顺序到达：

$$
\operatorname{grant}(k,L)\prec\operatorname{delete}(k)\prec\operatorname{fill}(k,L,v),
$$

**最后的 `fill` 必须被拒绝。** 令牌 $L$ 发在删除之前，不能再授权这次回填。

这里的先后是缓存服务器处理这些事件的顺序。它并没有说“数据库一提交，所有缓存瞬间知道”；传播窗口仍然存在。它只保证一旦本实例已经知道失效，就不能再次接受此前发出的旧回填许可。

### 3.1 为什么缓存为空时的 delete 也不能略过

假设 C1 正在查数据库，缓存里还没有值。此时写者修改数据库，delete 到达空缓存。若实现仅做“找不到值，什么也不用做”，C1 就可能稍后把旧结果放回来。

所以缓存条目为空，不等于没有需要清理的协议状态。value 可以不存在，未完成刷新对应的 token 仍然需要撤销。

### 3.2 三种容易混为一谈的量

| 机制 | 回答的问题 | 不能推出什么 |
|---|---|---|
| 64 位 key-bound token | 这次回填是否仍获当前缓存许可 | 数据库被锁住、跨键事务隔离 |
| 每键默认十秒的 token 发放限速 | miss 洪峰中允许多少刷新者去后端 | token 恰好十秒有效、十秒内值不变 |
| delete 撤销已发 token | 已知失效后能否接受更早的读取结果 | 任意远端副本都已追上 |

论文只给出了这些职责与关键步骤，不足以推出一个完整的崩溃恢复状态机。尤其不能把 lease 理解成“第一位读者取得十秒排他锁”。写者不会等待这个读者释放锁，而是正常修改数据库，再使旧 token 作废。

<form class="rag-reel" id="one-refresher" tabindex="-1" aria-labelledby="one-refresher-title">
<div class="rag-toolbar">
<strong id="one-refresher-title">同一把许可怎样减少惊群？</strong>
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
<figure class="diagram" id="one-refresher-full" title="全图 · 只放一个刷新者去数据库"><img src="assets/diagrams/one-refresher.svg" width="456" height="406" alt="六个读者等待同一键，成功回填后都可取用。" /></figure>
<p><strong>只放一个刷新者去数据库</strong>六位同时请求同一个热点键，假设第一次回填成功、重试时还没失效。只需一次后端查询，不是六次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-refresher-1" title="1 / 3　把同一个热点删掉"><img src="assets/diagrams/one-refresher-1.svg" width="456" height="406" alt="六支箭头一起指向同一空键。" /></figure>
<p><strong>把同一个热点删掉</strong>没有节流时，第一位还没填好，余下五位都可能独立查询。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-refresher-2" title="2 / 3　把两种 miss 分开"><img src="assets/diagrams/one-refresher-2.svg" width="456" height="406" alt="只有第一位向数据库查询，另五位暂缓。" /></figure>
<p><strong>把两种 miss 分开</strong>第一位拿到刷新许可，其余得到稍后重试的提示。写者仍能修改数据库。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-refresher-3" title="3 / 3　一次成功，多次命中"><img src="assets/diagrams/one-refresher-3.svg" width="456" height="406" alt="回填成功，六个请求分享一次刷新。" /></figure>
<p><strong>一次成功，多次命中</strong>刷新成功，其他五人重试命中。若第一位也失败，不能从这张图推导具体的再次发放算法。</p>
</div>
</div>
</form>

[lease 抑制惊群 · 57:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t3420)先问“多少人下到数据库”；回到开头的头像例子，才问“回来时还收不收”。

## 4. 一个正确的失效不变量，为什么还覆盖不了另外两种竞争

### 4.1 冷集群：新许可也可能配上旧数据

考虑 delete 已在冷 cluster 完成，C2 **此后**才 miss，并取得新的回填许可。C2 从未收到失效的热 cluster 读到 v1，再填回来。

第 3 节的不变量没有被违反，因为 C2 的许可在 delete 之后才发放。问题在**值的来源**，不是 token 太老。预热期的 hold-off 为热 cluster 的失效传播留出窗口，使用 add，失败后重新查数据库。

但窗口只有两秒；若失效被延迟更久，仍可能出问题。精确步骤见[课程资料 §5.3](#/c/mit-6.824-2021/lec/lec17?v=materials)。这项修复降低错误概率，不是异步网络下永远正确的证明。

<form class="rag-reel" id="warm-delay" tabindex="-1" aria-labelledby="warm-delay-title">
<div class="rag-toolbar">
<strong id="warm-delay-title">一秒后借到旧图和两秒半后借到，差在哪？</strong>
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
<figure class="diagram" id="warm-delay-full" title="全图 · 两次独立试验，冷端都从空开始"><img src="assets/diagrams/warm-delay.svg" width="456" height="406" alt="冷端 0 至 2 秒阻止 add，1 秒的旧值被拒，2.5 秒的可能越过窗口。" /></figure>
<p><strong>两次独立试验，冷端都从空开始</strong>假设冷集群在 0 秒收到删除，热端到第 3 秒才失效。上行在 1 秒尝试 add，下行改在 2.5 秒。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="warm-delay-1" title="1 / 4　让删除先到冷端"><img src="assets/diagrams/warm-delay-1.svg" width="456" height="406" alt="冷端为空，热端为 1，数据库是 2。" /></figure>
<p><strong>让删除先到冷端</strong>共享数据库已经是 2，热集群仍存 1。冷集群收到删除后启动两秒禁入期。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="warm-delay-2" title="2 / 4　在第 1 秒借值"><img src="assets/diagrams/warm-delay-2.svg" width="456" height="406" alt="1 秒标记落在拒绝区间内。" /></figure>
<p><strong>在第 1 秒借值</strong>冷端 miss，前端从热端取得 1。即使冷端没有值，add 仍会因为处于窗口内而失败。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="warm-delay-3" title="3 / 4　不要反复拿 1 重试"><img src="assets/diagrams/warm-delay-3.svg" width="456" height="406" alt="上行第 1 秒拒收 1 并回源读 2。" /></figure>
<p><strong>不要反复拿 1 重试</strong>按论文流程，add 失败后重新查数据库。假定没有并发写，就能取到 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="warm-delay-4" title="4 / 4　重置，改在 2.5 秒尝试"><img src="assets/diagrams/warm-delay-4.svg" width="456" height="406" alt="下行第 2.5 秒落在禁入期之外，可能重新存入旧值。" /></figure>
<p><strong>重置，改在 2.5 秒尝试</strong>若热端要到第 3 秒才失效，2.5 秒时借来的仍是 1，而冷端已不再拦。这里没有先前那次回填。</p>
</div>
</div>
</form>

[预热竞争 · 76:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4560)、[两秒缓冲 · 79:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4740)。时间点 1、2.5、3 是用于试边界的假设，具体接口按论文的 `add`，不是把每次普通 `set` 都关两秒。[课堂的绿色箭头](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s4849)从左栏 `delete(k)` 引出两秒，正好标清了从何时开始算。

### 4.2 跨地域：本地数据库本身可能是旧来源

把热 cluster 换成本地数据库副本，同一个问题又出现：miss 不等于从权威最新值刷新。为了保护读己之写，remote marker 使特定 miss 转向主数据库。

正常日志失效路径所需的顺序是：

$$
apply_{replica}(W)\prec invalidate_{local}(W).
$$

这让失效触发的回源有机会读到已应用的 W。副本地域写者还需 **先设 marker，再写主库，最后删本地缓存**，以覆盖自己的立即重读；marker 通过复制到达后的失效清理。

marker 被淘汰或被另一并发写提前清理时，这项保护仍可能失效。因此上式是识别正常路径责任的规则，不是宣称系统所有读取都具备线性一致性。

<form class="rag-reel" id="remote-route" tabindex="-1" aria-labelledby="remote-route-title">
<div class="rag-toolbar">
<strong id="remote-route-title">主库已经成功，副本地域的下一次 miss 该问谁？</strong>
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
<figure class="diagram" id="remote-route-full" title="全图 · 用另一枚键指路"><img src="assets/diagrams/remote-route.svg" width="456" height="406" alt="本地与主库最终均为 2，标记已清，本地读路径恢复。" /></figure>
<p><strong>用另一枚键指路</strong>rk 在副本地域的共享池。它在场时，缓存未命中的查询绕去主库；本地数据库追上、相应失效到达后才恢复就近读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remote-route-1" title="1 / 4　先留路标"><img src="assets/diagrams/remote-route-1.svg" width="456" height="406" alt="区域池有 rk，两个数据库仍为 1。" /></figure>
<p><strong>先留路标</strong>前端要写主库之前，先在本地域设置 rk。它与普通值 k 分开存放。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remote-route-2" title="2 / 4　再写主库，删本地 k"><img src="assets/diagrams/remote-route-2.svg" width="456" height="406" alt="主库为 2，本地数据库仍为 1，k 已空，rk 在。" /></figure>
<p><strong>再写主库，删本地 k</strong>主库把 2 写好，SQL 携带 k 和 rk 的失效信息。成功后写前端删除自己集群里的 k。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remote-route-3" title="3 / 4　未命中时查标记"><img src="assets/diagrams/remote-route-3.svg" width="456" height="406" alt="前端根据 rk 重定向主库，本地仍落后。" /></figure>
<p><strong>未命中时查标记</strong>k 不在，rk 在。多走一次跨地域查询拿到 2，而不是从本地数据库把 1 带回来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remote-route-4" title="4 / 4　追上后恢复就近读"><img src="assets/diagrams/remote-route-4.svg" width="456" height="406" alt="本地与主库均为 2，rk 消失，前端再次选择本地。" /></figure>
<p><strong>追上后恢复就近读</strong>复制把 2 装到本地，之后日志失效清理 k 和 rk。这次仅示意单写者、标记未遭淘汰的路径。</p>
</div>
</div>
</form>

把[学生提前提出的反例 · 40:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t2400)与[remote marker 答案 · 81:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4860)连起来看。这里按论文把“先设标记”单独画出来；[原板书里的 remote](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s5059)是数据库查询的路标，不是强制命中者也去主库。

### 4.3 两个检查缺一不可

一次缓存回填至少问两件事：

1. **资格检查：** 我拿到的许可有没有被后来的失效撤销？
2. **来源检查：** 我查询的数据源是否足够新，能够满足这次读的目标？

前者由本地 token 机制处理，后者涉及 warmup、数据库复制与 marker。把它们统称“加了 lease，就一致了”，会隐藏最关键的跨层问题。

## 5. 普通缓存值与协调元数据的可丢弃性不同

普通缓存值被淘汰：下一次 miss，重新算或查数据库；主要成本是延迟与后端负载。remote marker 被淘汰：下一次 miss 可能选择错误的数据源，读取尚未追上的副本。

所以“这是内存缓存，随时丢都没事”只适用于某些值，不自动适用于塞进同一缓存系统的协议元数据。数据结构名字相同，语义责任可以完全不同。

同样，Gutter 的定位是降低失败回源压力。短期过期意味着最终有机会刷新，但不等价于每次读都反映已完成写。不要因为主数据库有事务，就给旁边所有缓存路径都附加事务语义。

[部分缓存机器故障 · 60:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t3600)的顺序是原缓存超时 → Gutter → 必要时数据库。另一个常见误判是把 Gutter 当成也按普通路径接收所有删除的热备。[分组后的取舍 · 69:03](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4143)和[没有定论的并发回填 · 92:00](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t5520)恰好说明，不能给它附加论文没承诺的保证。

## 6. 这些权利由谁检查？

### Raft：复制正确，不等于任意本地读都新

[Raft 课程笔记](#/c/mit-6.824-2021/lec/lec05?v=notes)讨论如何让复制日志认同并提交命令。Memcache 没有让每个缓存读参与同一共识日志；数据库写可靠，也不能证明旁路缓存已收到失效。两者的共同方法是寻找完成点与可观察点之间缺失的前提，不是把缓存直接视为 Raft follower。

### ZooKeeper：名字叫“通知”，并不表示能建立任意跨系统原子性

[ZooKeeper 笔记 §3–5](#/c/mit-6.824-2021/lec/lec09?v=notes)区分原子操作、通知和外部资源的安全性。这里 delete 也只在收到它的缓存实例上产生作用；前端先写数据库再删缓存，并不会自动变成一个不可分割操作。

ZooKeeper 的会话顺序契约与本讲“尽力读己之写”强度不同，不能因为两者都允许部分旧读就认为等价。缓存 lease 更不等于应用取得 ZooKeeper 锁后对外部资源的排他权。

### 跨系统比较：服务权、事务锁、leader 租约与回填许可分别约束什么

| 机制 | 被约束的对象 |
|---|---|
| [事务两阶段锁](#/c/mit-6.824-2021/lec/lec13?v=notes) | 并发事务对记录的冲突访问 |
| [Spanner leader 租约](#/c/mit-6.824-2021/lec/lec14?v=materials) | 某段时间谁有领导权，如何证明租约不重叠 |
| [分片迁移的 Freeze/Install/Delete](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes) | 配置更换时哪一组有权服务该分片 |
| 本讲 cache lease | 某次数据库读取结果能否回填到指定缓存实例的键 |

可以迁移的思维方式是“旧权利在新边界之后还能否被使用”，不能直接迁移协议。Memcache 的 delete 只让缓存值失效；迁移里的 DeleteShard 是数据与服务权交接中的阶段，二者不是同一个接口。两秒 hold-off 也不能代替迁移的持久屏障。

固定 2026 实验继续使用既有版本化 Put、RSM、Freeze/Install/Delete；本讲不增加缓存、SQL、lease 或跨地域数据库事务的实验要求。

## 7. 自测：先找错的是资格、数据来路还是契约

### 题 1：缓存中没有 k，delete(k) 可以直接返回吗？

<details><summary>答案</summary>

如果还有 k 的回填 token，不能略过撤销。旧读者可能正在数据库查询途中，缓存为空只描述当前 value，不描述所有未完成刷新。

</details>

### 题 2：拿到 token 后不到十秒，为什么 set 仍可被拒绝？

<details><summary>答案</summary>

因为期间可能收到 delete，token 已撤销。十秒是论文中的默认发放限速参数，不是“这个客户端十秒内一定可以写”的承诺。

</details>

### 题 3：把所有 delete 都改成可靠 TCP，就能解决 stale set 吗？

<details><summary>答案</summary>

不能。即使 delete 可靠到达，早先数据库读的回填也可能在它之后到达。可靠传输不替代跨客户端、跨数据源的顺序判断；仍需 token 校验等机制。

</details>

### 题 4：冷 cluster 的新 token 完全有效，回填为何仍可能旧？

<details><summary>答案</summary>

因为它读的是尚未失效的热 cluster。资格有效不能证明数据来源新鲜。warmup 用 hold-off/add 缓冲传播，add 失败后回到数据库；两秒不是绝对传播上界。

</details>

### 题 5：副本数据库最终会更新，为什么不能提前删当地缓存？

<details><summary>答案</summary>

提前删会触发 miss；miss 若从旧副本回填，就把旧值重新保存。要使该更新对应的普通失效发生在本地数据库应用之后，写者的立即重读另由 marker 引导。仅说“最终数据库会一致”没有描述缓存里的旧结果如何清除。

</details>

### 题 6：两个并发写共用一个 remote marker 有什么风险？

<details><summary>答案</summary>

较早写的复制与失效可能清除 marker，而另一写仍在复制途中。此时 miss 误判本地副本可读。论文承认这个窗口，没有给 marker 计数或版本机制的完整修复，不能自行添加后再算作论文保证。

</details>

### 题 7：增加一倍分片，是否一定能把热门页面吞吐翻倍？

<details><summary>答案</summary>

不一定。单键热点仍落在一台服务器；若页面每次访问所有键，进一步分片还可能增加每请求扇出与包数。论文 §3.2.3 的 100 键算例说明，复制完整小数据集、把客户端分散到副本，反而可能更合适。

</details>

### 题 8：Figure 11 表明一秒内四个九，能称为“一秒有界陈旧”吗？

<details><summary>答案</summary>

不能。分位数或成功比例允许长尾，图里甚至有一天的尾部；监测对象还是抽样失效事件，而不是任意读取历史。一秒有界陈旧是不同强度的系统契约。

</details>

### 题 9：把缓存去掉，数据库继续运行，服务一定更安全吗？

<details><summary>答案</summary>

不一定。权威数据可能仍完整，但数据库可能被几十倍新增回源压垮。数据不丢失与服务有足够容量是两项独立要求。

</details>

### 迁移题：给头像读者一张全新的许可，三种旧值能挡住几种？

<details><summary>沿三条旧值来源判断</summary>

设普通许可只约束发放之后、回填之前有没有新的删除。原先 C1 持旧许可、跨过删除的回填会失败；但若读者在删除之后才拿新许可，随后取的是尚未失效的热缓存，或尚未追上的本地数据库，单查许可都挡不住。更不能把旧结果留着、拿一张新许可就重试。先搞清取值的来源，再把本次查询和对应的许可绑定。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–17:00 | [网站变大以后，瓶颈往哪里走？](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t0000) |
| 17:00–34:00 | [写完数据库，为什么删缓存而不是改缓存？](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t1020) |
| 34:00–52:00 | [区域、集群、分片和热点副本](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t2040) |
| 52:00–71:00 | [缓存冷启动和小范围故障](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t3120) |
| 71:00–86:00 | [三种竞争，三种不一样的旧数据](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t4260) |
| 86:00–104:15 | [课后追问：网络、回填和残留数据](#/c/mit-6.824-2021/lec/lec17?v=draft&section=t5160) |

## 引用与来源

- 课堂全流程与课后问答见[中文译稿](#/c/mit-6.824-2021/lec/lec17?v=draft)，包括分组缺口、Gutter 未决问答与 ASR 校注；本页负载公式、不变量表达与自测为编者推导，不冒充课堂原例。
- 原论文全部章节、图表和协议细节见[课程资料](#/c/mit-6.824-2021/lec/lec17?v=materials)。课堂未充分展开的客户端流控、池内复制、单机内存优化和运维测量集中在那里，不重复课堂提纲。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-memcached.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/memcache-faq.txt)，MIT 6.824，课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；Nishtala 等，[Scaling Memcache at Facebook](http://nil.csail.mit.edu/6.824/2021/papers/memcache-fb.pdf)，NSDI 2013，论文译权未确认。
- 快照、实际阅读范围、独立视频元数据与核验脚本均存于 `sources/p6-lec17/`。未运行实验测试，也未核对当前线上 Facebook、MySQL、memcached 或 mcrouter 的实现。
