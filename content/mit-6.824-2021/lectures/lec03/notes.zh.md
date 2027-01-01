---
source: MIT 6.824 Spring 2021 L3，Frans Kaashoek；2021 课表链接的 l-gfs.txt、GFS 论文、FAQ 与英文自动字幕
license: 本页为自主学习笔记与编者推导；课程自有资料沿用课程站 CC BY 3.0 US，外链论文不据此获得全文翻译许可。
status: 已读完整 2021 录像字幕、讲义、FAQ 与论文 15 页；图表已对照 PDF 页面。对照原片板书，未核音。数字微例为推演，非系统实测。
---

# L3：同一条记录，为什么能数出两种答案？

计算词频的作业追加一条 `a,1`。第一次收到错误，第二次成功。甲扫描后给 a 加了 2，乙只加了 1。两人都没读到半条记录，磁盘校验也全过了。**必须有一人读错了吗？**

先给自己加一道限制：不能说“最终它们会变一样”，除非能指出谁在什么时候修那几个字节。先从单机上不会发生的读数变化说起。

## 1. 先分清三个问题：放哪里、谁排序、读到什么

GFS 的关键不是“有三份数据”，而是三个层面的责任划分：

| 问题 | 负责者 | 得到的能力 |
|---|---|---|
| 文件由哪些 chunk 组成、当前副本在哪 | master | 统一命名、放置、恢复和调度 |
| 一个 chunk 的并发修改按什么顺序发生 | 获得 lease 的 primary | 在当前授权期内组织修改 |
| 客户端究竟能观察到哪些结果 | GFS 语义加应用记录层 | 接受可验证记录，处理重复、空洞与陈旧读取 |

**位置正确、领导者唯一，都还不是完整的一致性规格。** GFS 已经有这两类机制，却仍允许部分写入暴露、重试重复和短暂陈旧读取。这是本讲最值得带走的反例。

[先看单机上的四位客户](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s0557)。两笔写都已返回，后面再没有新写；若像一台顺序执行的服务器，C3、C4 可以都读 1，也可以都读 2，不能各得一个。把同样的请求复制给两台机器试试看。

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

<form class="rag-reel" id="last-writer" tabindex="-1" aria-labelledby="last-writer-title">
<div class="rag-toolbar">
<strong id="last-writer-title">消息都到了，为什么还要排序？</strong>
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
<figure class="diagram" id="last-writer-full" title="全图 · 看最后到的消息。"><img src="assets/diagrams/last-writer.svg" width="456" height="406" alt="S1 依次收到二、一；S2 依次收到一、二。两个读者答案不同。" /></figure>
<p><strong>看最后到的消息。</strong>朴素设计让客户端同时写两台，再任选一台读。假设两个写者都等到两边完成才返回。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-writer-1" title="1 / 3　先到两条。"><img src="assets/diagrams/last-writer-1.svg" width="456" height="406" alt="S1 暂为二，S2 暂为一。" /></figure>
<p><strong>先到两条。</strong>S1 先执行写 2，S2 先执行写 1。网络没有义务让不同发送者保持全局次序。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-writer-2" title="2 / 3　再补齐。"><img src="assets/diagrams/last-writer-2.svg" width="456" height="406" alt="S1 变为一，S2 变为二。" /></figure>
<p><strong>再补齐。</strong>每台都收到了所有写，最后留下的却不同。光多等两条确认不会改变执行次序。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-writer-3" title="3 / 3　读者才出场。"><img src="assets/diagrams/last-writer-3.svg" width="456" height="406" alt="两个读者在无新写时读到不同值。" /></figure>
<p><strong>读者才出场。</strong>C3 选 S1，C4 选 S2，观察到无写自变。它可以靠统一写入顺序避免；这还不是 GFS 全部问题。</p>
</div>
</div>
</form>

[课堂的红蓝交叉箭头](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s0858)不是 GFS 真正的协议。真实设计先把工作分开。假设文件有 130 MB，块大小 64 MB，从偏移 70 MB 起读 2 MB：索引是 ⌊70/64⌋ = 1，块内偏移 6 MB。问 master 的是文件名和索引，得到句柄与位置；真正承担读取的却是[下方的 chunkserver](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s1670)。若把起点换成 63 MB，就要跨两个块，各取 1 MB。

## 2. 五条机制约束，各自能证明什么

### 2.1 元数据承诺不能在重启后消失

如果 master 已确认文件创建或映射变更，那么恢复后必须保留这个事实。于是重要元数据变更须先持久化，再对外确认。日志解决可恢复性，checkpoint 缩短恢复所需的重放长度。

但“都在内存里查询”不等于“都只能靠磁盘恢复”：

- 文件名 → 有序 chunk 列表：是权威的文件结构，必须持久保存。
- chunk version：是拒绝历史倒退的依据，必须持久保存。
- chunk → 当前持有者：可从 chunkserver 报告重新收集；它本来就在持续变化。

判断持久化边界时，可以问：**若所有内存都消失，我还能从其他可靠事实唯一重建这个值吗？** “可能从还活着的机器猜出来”不够。

一台服务器报告“有 8 和 9 两块”，并不能区分文件是 `[8,9]` 还是 `[9,8]`，甚至不能告诉你文件名。先在[带问号的 version 栏](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s2061)停住，想想为什么它和位置也不同。

### 2.2 同一 chunk 的有效写授权不能重叠

令 $A(P,c)$ 表示 primary $P$ 对 chunk $c$ 的有效写授权区间，安全目标是：

$$
P_1\ne P_2 \Longrightarrow A(P_1,c)\cap A(P_2,c)=\varnothing.
$$

master 不能只因心跳超时就打破这个约束。旧 primary 可能只是与 master 分区，仍能服务客户端。旧 lease 结束前另发一份 lease，就会有两套独立的偏移分配和排序。

<form class="rag-reel" id="one-lease" tabindex="-1" aria-labelledby="one-lease-title">
<div class="rag-toolbar">
<strong id="one-lease-title">断了 20 秒，究竟是谁还有权写？</strong>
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
<figure class="diagram" id="one-lease-full" title="全图 · 比较区间是否相交。"><img src="assets/diagrams/one-lease.svg" width="456" height="406" alt="旧租约覆盖零到四十，二十秒发新租约会重叠二十秒。" /></figure>
<p><strong>比较区间是否相交。</strong>自拟时间，不是论文的租期参数。设所有时间可直接比较，40 秒为旧主停止排序的可靠边界，且已妥善处理在途操作。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-lease-1" title="1 / 3　只有失联证据。"><img src="assets/diagrams/one-lease-1.svg" width="456" height="406" alt="二十秒处的叉未截断第一条租约。" /></figure>
<p><strong>只有失联证据。</strong>P 仍可与部分写者通信；没有证据表明它已经停下。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-lease-2" title="2 / 3　过早切换。"><img src="assets/diagrams/one-lease-2.svg" width="456" height="406" alt="二十到四十秒重叠。" /></figure>
<p><strong>过早切换。</strong>红条标出的时间里 P 和 Q 都可能接收写；两人都把 125 当作空闲位置，就会冲突。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-lease-3" title="3 / 3　宁可暂时不换。"><img src="assets/diagrams/one-lease-3.svg" width="456" height="406" alt="旧授权结束才让新主开始。" /></figure>
<p><strong>宁可暂时不换。</strong>在本例假设下，到 40 秒再交给 Q。真实系统必须把时钟误差和未完成操作纳入边界。</p>
</div>
</div>
</form>

[板书：心跳断了，S2 仍在应答](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s3770)。抽象时间轴不说明如何选出握有正确历史的 Q，那是另一道题。

这条约束只解决“谁能排序”，不保证“各副本都执行了相同次数的 append”。租约还依赖到期判断正确；GFS 论文没有提供可直接抄成代码的时钟误差证明。不要把 Raft 的 term 误当成这个时间租约，也不要把“本地重启了”当作“其他机器上的授权已消失”。

### 2.3 同一授权期的副本服从 primary 的修改顺序

三个容易混淆的编号分别回答不同问题：

| 名称 | 解决的问题 | 不解决的问题 |
|---|---|---|
| chunk handle | 这是哪个数据块 | 哪份更新、谁有写权限 |
| chunk version | 是否参加当前的新 lease 时期 | 每条记录是否已写齐；每次写的顺序 |
| mutation serial number | 同一 lease 内修改怎样排序 | 跨 lease 的副本身份与陈旧性 |

新 lease 让 version 递增；primary 再为该时期的修改分配序号。**version 相同不意味着字节必然相同**：同一时期发生的失败追加，就可能只修改部分副本。

<form class="rag-reel" id="two-routes" tabindex="-1" aria-labelledby="two-routes-title">
<div class="rag-toolbar">
<strong id="two-routes-title">S1 最先拿到数据，为什么不能分配偏移？</strong>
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
<figure class="diagram" id="two-routes-full" title="全图 · 看两条路线。"><img src="assets/diagrams/two-routes.svg" width="456" height="406" alt="数据经 S1、P、S2，P 再给两名跟随者指定偏移 125。" /></figure>
<p><strong>看两条路线。</strong>控制权由 master 授给 P，传输顺序却按网络距离选。图只画一次查询和决定偏移前后的主要消息。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-routes-1" title="1 / 3　先找最后一块。"><img src="assets/diagrams/two-routes-1.svg" width="456" height="406" alt="客户端与 master 交换位置消息。" /></figure>
<p><strong>先找最后一块。</strong>缓存未命中时，写者询问 master，得到本轮副本位置和角色。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-routes-2" title="2 / 3　推送数据。"><img src="assets/diagrams/two-routes-2.svg" width="456" height="406" alt="三份缓冲都有相同记录。" /></figure>
<p><strong>推送数据。</strong>蓝色粗箭头携带 x，S1 先收到也只能暂存。三个缓冲区都有 x，文件内容仍可以没变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-routes-3" title="3 / 3　再要求修改。"><img src="assets/diagrams/two-routes-3.svg" width="456" height="406" alt="三份副本按指定偏移完成写入。" /></figure>
<p><strong>再要求修改。</strong>写者等数据送达，再让 P 排序并检查空间。P 给出 125，S1、S2 不分别取自己的末尾。图省略回执。</p>
</div>
</div>
</form>

原片对照：[粗箭头从客户端出发](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s2810)，[细线才是追加和答复](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s2902)。如果客户端只做完推送就崩溃，缓存中有字节并不能证明发生过修改。

### 2.4 成功追加要有共同的完整记录位置

设一次 record append 在当前副本组 $R$ 上返回成功，记录为 $r$，偏移为 $o$。它依赖的关键后置条件是：

$$
\forall s\in R,\quad s[o:o+|r|]=r.
$$

成功那一份记录在组内副本的同一位置完整存在。这不要求所有其他位置也相同，不要求旧的失败尝试已回滚，更不保证重试只产生一份记录。

论文对 append-only 用法还有一个重要推理：成功后各副本的长度至少达到 $o+|r|$。以后即使换了 primary，继续追加也应选择不小于已有末尾的位置，因此不会用下一条 append 覆盖这份成功记录。这个结论依赖继续使用追加，而不是后来又发起覆盖写。

### 2.5 旧副本不能因为“最先回来”就成为权威

假设 master 持久记录版本为 15，重启后只收到一台版本 14 的服务器报告。不能把 14 选成最新版本，只因为它是“当前收到的最大值”。版本 15 的副本可能还在恢复，也可能暂时不可达。

正确的边界是：宁可暂时报告不可用，也不能把已确认的历史默默倒退。论文 §4.5 还处理相反方向：若副本报告的版本比 master 高，可能是 master 在新 lease 的持久化过程中失败，需要接纳这个更高的时期。两种规则并不矛盾：它们都在避免把已出现的新时期忘掉。

## 3. 一个故障表，区分原子记录与原子提交

回到开头。沿用[板书左边的 125](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s3021)，把 x 具体化为三个 ASCII 字节 `a,1`，暂不计记录头。起初 P、S1、S2 有相同的 125 字节前缀。假设主副本没换、仍在租期内、一次通信失误后恢复，且本块有空间。先用图推演，再把共同前缀省掉，令下表 `r` 表示同一个逻辑请求。

<form class="rag-reel" id="append-again" tabindex="-1" aria-labelledby="append-again-title">
<div class="rag-toolbar">
<strong id="append-again-title">三份都成功的那次，能擦掉前一次吗？</strong>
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
<figure class="diagram" id="append-again-full" title="全图 · 按列读，不要只数格子。"><img src="assets/diagrams/append-again.svg" width="456" height="406" alt="三行在偏移 128 都有 a,1，前两行在 125 还有一份。" /></figure>
<p><strong>按列读，不要只数格子。</strong>橙色是第一次的遗留，绿色才是重试成功的位置。这是一次允许的执行，不表示每次失败都会形成相同空洞。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="append-again-1" title="1 / 3　只写到两台。"><img src="assets/diagrams/append-again-1.svg" width="456" height="406" alt="P 和 S1 已写三个字节，S2 未写。" /></figure>
<p><strong>只写到两台。</strong>S2 未完成，不能答成功。P 已将末尾从 125 推进至 128。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="append-again-2" title="2 / 3　以新请求再追加。"><img src="assets/diagrams/append-again-2.svg" width="456" height="406" alt="三份副本都预定从 128 起写入。" /></figure>
<p><strong>以新请求再追加。</strong>仍由 P 选偏移，从 128 开始。S2 要服从同一偏移，不能自己把 x 放在 125。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="append-again-3" title="3 / 3　第二次成功。"><img src="assets/diagrams/append-again-3.svg" width="456" height="406" alt="后一次的公共区间为 128 至 130 字节。" /></figure>
<p><strong>第二次成功。</strong>三份末尾都至少是 131。扫描整段时 P 和 S1 各有两条有效记录，S2 只有一条。</p>
</div>
</div>
</form>

| 步骤 | P | S1 | S2 | 客户端知识 |
|---|---|---|---|---|
| 第一次在偏移 125 追加 | `r` | `r` | 未完成 | 得到错误或超时 |
| 在偏移 128 重试 | `r,r` | `r,r` | `空洞,r` | 这次得到成功 |
| 任取副本扫描 | 可能看见两份 `r` | 可能看见两份 `r` | 只见一份有效 `r` | 应用必须处理差异 |

这里有三种完全不同的“原子”：

1. **记录完整性**：成功的那份记录是连续完整的字节序列。
2. **副本提交原子性**：一次失败不会把部分效果暴露出来。GFS 并未一般性提供这一点。
3. **逻辑请求恰好一次**：重试不会形成重复效果。GFS record append 也不一般性提供这一点。

因此 `atomic record append` 中的 atomic，不能被扩读成“所有客户端都看到一个没有失败痕迹、没有重复的线性一致文件”。论文的 defined/consistent/inconsistent 精确区分见[课程资料 §2](#/c/mit-6.824-2021/lec/lec03?v=materials)。

还有一个更简单的重复来源：三份副本都写成了，只有成功回复丢失。客户端仍可能重试。**“我没收到成功”不等于“系统没产生效果”**，这与 [L2 的 RPC 边界](#/c/mit-6.824-2021/lec/lec02?v=notes)直接相连。

## 4. 版本检查为什么不能证明新鲜

最小反例只有四步：

1. 读者 C 缓存版本 10 和副本 S2。
2. S2 与 master 分区，没参加新 lease，仍为版本 10。
3. 新组进入版本 11，并成功写入新记录。
4. C 还能访问 S2，双方比较得到 `10 == 10`，却读不到新记录。

<form class="rag-reel" id="old-pair" tabindex="-1" aria-labelledby="old-pair-title">
<div class="rag-toolbar">
<strong id="old-pair-title">两边校验都过了，谁手里有新消息？</strong>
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
<figure class="diagram" id="old-pair-full" title="全图 · 从读者能到达的机器看。"><img src="assets/diagrams/old-pair.svg" width="456" height="406" alt="读者和 S2 均为版本十，活跃组已是十一。" /></figure>
<p><strong>从读者能到达的机器看。</strong>按课堂的读版本模型，假设旧授权已结束、接续授权安全完成，并且 C 尚未刷新缓存。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="old-pair-1" title="1 / 3　读者先来。"><img src="assets/diagrams/old-pair-1.svg" width="456" height="406" alt="C 缓存 v10，所有副本处于旧时期。" /></figure>
<p><strong>读者先来。</strong>master 告诉 C 可以去 S2。C 把这个答案留下来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="old-pair-2" title="2 / 3　出现分区。"><img src="assets/diagrams/old-pair-2.svg" width="456" height="406" alt="两份 v11 持有新记录，S2 仅有旧记录。" /></figure>
<p><strong>出现分区。</strong>假设 P 和 S1 进入新时期并接收新记录。红线只隔开 S2 与新组，没有隔开 C 和 S2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="old-pair-3" title="3 / 3　验证两个旧数字。"><img src="assets/diagrams/old-pair-3.svg" width="456" height="406" alt="旧组检查通过，仍可能提前读到结尾。" /></figure>
<p><strong>验证两个旧数字。</strong>C 再读 S2，双方都认 v10，新组刚做的修改可能看不到。</p>
</div>
</div>
</form>

比较能证明双方的标识相同，不能证明标识来自当前权威。要获得更强的读取语义，还需要让读路径知道当前领导者或有效授权，并处理缓存失效、分区和故障切换。

GFS 接受这个窗口，以减少对单 master 的查询。论文说缓存超时和再次 open 会刷新位置；对主要追加的文件，陈旧副本经常表现为过早的 chunk 结尾，而不是返回被覆盖的旧字节。这是针对工作负载的缓解，不是任意一次读取都有强一致保证。

对照[v10 与 v11 之间的波浪线](#/c/mit-6.824-2021/lec/lec03?v=draft&section=s3501)和[成员变更的追问](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t3530)。注意，GFS 并没有因此承诺失败遗留的不同字节最终自动变成一致；不能简单贴上“最终一致”标签就跳过规格。

## 5. 应用需要提供的是记录身份，不只是校验和

读取至少一次追加的文件时，需要区分三件事：

- **记录边界**：从哪里开始、长度多大，如何跳过 padding 或残片。
- **内容有效性**：记录是否完整，checksum 是否匹配。
- **逻辑身份**：这是不是之前已经处理过的那个事件，使用稳定的唯一 ID 判断。

一个内容相同的记录不一定是重复请求。例如两次独立网页访问可能字段完全相同；按内容或 checksum 去重会误删真正的第二次事件。反过来，同一次逻辑事件发生重试时必须继续使用同一个 ID，否则无法识别重复。

把开头的三字节记录换成带头的真实格式。若扫描得到 `(17,a,1)、(17,a,1)、(18,a,1)`，三条都完整，按行累加得 3，只按负载去重得 1，按稳定事件 ID 则得 **2**。回到[词频问题](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t3089)：发送者若重试时自造新 ID，第三种办法也救不了它。

过滤重复也不自动给出“恰好一次外部副作用”。如果读者先给用户发消息，再崩溃于保存已处理 ID 之前，重启后仍可能重复发消息。这里是编者给出的语义边界，不是要求本讲实现事务消息系统。

对于完整文件的单写者生成，还有另一种论文用法：写完后原子 rename，或给出已完成区域的 checkpoint。读者只处理被应用确认完整的部分。两种用法以及共享库的实际边界见[课程资料 §2.3](#/c/mit-6.824-2021/lec/lec03?v=materials)。

## 6. 性能选择有前提，不能只记“64 MB 好”

GFS 用大 chunk、大文件、客户端位置缓存以及控制流/数据流分离，换取较低的 master 负担。

令总逻辑数据量为 $D$，chunk 大小为 $C$，每个 chunk 的管理成本为 $m$。忽略文件名、末尾碎片等开销，有粗略关系：

$$
\text{master 的 chunk 管理内存}\approx m\frac{D}{C}.
$$

增大 $C$ 可以降低这一部分成本，也减少顺序扫描时的位置查询次数；但如果数据由海量很小的文件组成，成本更接近“每文件至少一项”，公式中的满 chunk 假设就失效。小文件还可能把大量读者集中到少数副本，失去分片并行性。

吞吐量也有两个不同问题：

- **许多客户端访问分散的 chunk**：有机会把多个磁盘、网卡的能力加起来。
- **许多客户端追着同一文件尾部追加**：仍然集中在最后一个 chunk 的副本组；加客户端不等于加存储并行度。

64 MB 是管理和放置粒度，不要求应用每次读满 64 MB，也不意味着一字节文件立即占用整整 64 MB。懒分配解决空间浪费，不能解决热点或 master 的文件项数量。更完整的测量推导见课程资料 §8。

## 7. 从 GFS 走向后续复制协议

读后续系统时，可以逐项问它比 GFS 多保证了什么：

1. **提交边界**：哪些已接收或已写盘的操作可以对读者可见？
2. **恢复边界**：新领导者如何知道此前哪些操作已完成，哪些只有部分效果？
3. **重复边界**：客户端重试时，如何识别同一个逻辑请求？
4. **读取边界**：一个可能落后的副本，凭什么回答“最新状态”？

这些问题不是“多加一个锁”能一次解决的。single master、primary、lease、日志分别承担不同职责；缺少任一层面的推理，都可能在故障路径暴露问题。

2021 讲义中还有课堂未逐项展开的 master 故障切换、全楼停电、重复制期间并发追加、更多性能数据，以及后来的工程访谈。相关论文机制见[课程资料 §3–§9](#/c/mit-6.824-2021/lec/lec03?v=materials)。访谈和 FAQ 链出的其他论文未独立通读，不能据此推断现代实现。

## 8. 自测

### primary 失联一秒，master 能否马上把另一台升为 primary？

<details><summary>展开答案</summary>

不能只靠失联判断。旧 lease 可能仍有效，旧 primary 仍能服务部分客户端。必须确保旧授权已经失效，才能授予不重叠的新授权。可用性暂时降低，是避免双主的一部分代价。

</details>

### 三份副本版本号完全相同，能否直接推断字节相同？

<details><summary>展开答案</summary>

不能。version 标识新 lease 时期，不是每次操作的内容摘要。同一时期中一次失败 append 可以只修改部分副本，后续重试还可能留下不同数量的重复记录。

</details>

### 追加返回错误以后，读者看到这条记录，是不是违反 GFS 规格？

<details><summary>展开答案</summary>

不一定。错误只表示未能确认所需副本全部完成，不承诺回滚。某些副本已经写入的完整记录或残片可以被读到。应用应按记录身份与有效性解释，而不是把失败等同于没有效果。

</details>

### master 重启后，只看见版本 8 的副本；磁盘日志记着版本 9。该选谁？

<details><summary>展开答案</summary>

不能把 8 当作当前版本。应等待或寻找版本 9 的有效副本；如果没有，就报告不可用，而非静默返回旧状态。在线副本集合不等于历史事实的全集。

</details>

### 把 chunk 从 64 MB 改成 128 MB，是否必然使吞吐量翻倍？

<details><summary>展开答案</summary>

不会。它可能减少元数据和查询开销，但磁盘、网卡、网络共享链路、热点和文件布局仍限制吞吐量。小文件还可能没有任何分片方面的收益。论文测量也区分不同文件并行写与同一文件尾部并发追加。

</details>

### “所有副本写入后才回复成功”为什么仍不够强？

<details><summary>展开答案</summary>

它约束成功条件，却未约束失败时的可见效果、回复丢失后的重试、旧客户端访问陈旧副本，以及换主后的历史恢复。强一致性是整个可观察执行的性质，不只是一条成功分支里的等待条件。

</details>

### 迁移：S2 曾漏写 125 的那份，成功重试后改由 S2 排序。它会覆盖 128 的记录吗？

<details><summary>展开推理</summary>

若它确实参加了成功重试、保留这段历史，且后面仍只做追加，则不会。它的本地末尾至少为 131，即便 125 处有洞也不能回填作为下一次追加。若用的是没参加成功写的旧副本，先要解释它凭什么有资格接管，这已不是同一个前提。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–14:35 | [复制文件以前，先规定什么叫读对](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t0000) |
| 14:35–24:04 | [搜索索引需要怎样的文件系统？](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t0875) |
| 24:04–40:15 | [问路和搬数据，为什么不走同一台机器？](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t1444) |
| 40:15–50:20 | [追加一条记录，谁来定位置？](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t2415) |
| 50:20–55:19 | [允许重复以后，应用要做什么？](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t3020) |
| 55:19–66:17 | [两个相等的版本也可能都过时吗？](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t3319) |

## 引用与来源

- MIT 6.824 Spring 2021 L3，[课表](http://nil.csail.mit.edu/6.824/2021/schedule.html)、[讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-gfs.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/gfs-faq.txt)。讲义内部标题仍标 2020，实际来源为 2021 课表所列 URL；全文已读。
- Sanjay Ghemawat、Howard Gobioff、Shun-Tak Leung，*The Google File System*，SOSP 2003，[指定论文](http://nil.csail.mit.edu/6.824/2021/papers/gfs.pdf)，全文 PDF 1–15 页；主要推理对应 §2.6–§2.7、§3.1–§3.3、§4.5。论文的 ACM 版权不等同于课程网站许可，本页采用自主解释。
- Frans Kaashoek，*Lecture 3: GFS*，2021-02-23，66:17，英文自动字幕 1860 条全部已读。时间定位与音画边界见[中文译稿](#/c/mit-6.824-2021/lec/lec03?v=draft)。
- [课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)适用于课程自有材料；未延伸到外链论文。本页表格、公式和故障表为编者重组及推导，不是课堂截图。未运行实验。
