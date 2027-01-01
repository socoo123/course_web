---
source: MIT 6.824 Spring 2021 L9 字幕、2021 路径讲义与 FAQ、ZooKeeper ATC 2010 论文
license: 本页为自主学习提炼；视频独立元数据标注 CC Attribution，具体版本未明；课程自有讲义采用 CC BY 3.0 US，论文未确认全文翻译许可。
status: 2021 课堂与 2010 论文对读，译稿配有原片抽帧，未核音。自拟进度、世代与计数器数字非实测。锁配方见论文阅读；未运行 ZooKeeper 或实验。
---

# L9 学习笔记：允许陈旧以后，怎样仍然协调正确

**只发生一次写：把开关从 0 拨到 1。写者已收到成功，旁边的人再去看，却看见 0。** 这是上讲复制 KV 的反例。到了 ZooKeeper，如果换一个读者，答案也会换。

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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="two-read-paths" tabindex="-1" aria-labelledby="two-read-paths-title">
<div class="rag-toolbar">
<strong id="two-read-paths-title">A 写成了 1，B 随后读到 0，谁错了？</strong>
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
<figure class="diagram" id="two-read-paths-full" title="全图 · 先问读者是谁。"><img src="assets/diagrams/two-read-paths.svg" width="456" height="406" alt="主与从 1 已应用 1，B 从落后的从 2 读到 0" /></figure>
<p><strong>先问读者是谁。</strong>初值 0，只有 A 写了 1。B 是尚未见过这次写的新会话，可以在落后的从 2 读到 0。A 自己的后续读不可以。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-read-paths-1" title="1 / 3　写先排入共同顺序。"><img src="assets/diagrams/two-read-paths-1.svg" width="456" height="406" alt="初值相同，A 将写提交给主" /></figure>
<p><strong>写先排入共同顺序。</strong>图中 A 恰好连着主；写也能从其他副本转交主。所有副本按同一顺序应用这些更新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-read-paths-2" title="2 / 3　不等每一台都执行。"><img src="assets/diagrams/two-read-paths-2.svg" width="456" height="406" alt="从 2 仍为 0，另外两台是 1" /></figure>
<p><strong>不等每一台都执行。</strong>假设写已经成功，主和从 1 已应用，从 2 还未应用。写历史没有分叉，它只是落后。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-read-paths-3" title="3 / 3　普通读走本地。"><img src="assets/diagrams/two-read-paths-3.svg" width="456" height="406" alt="B 在从 2 本地读出旧值 0" /></figure>
<p><strong>普通读走本地。</strong>B 的观察下界允许旧状态，从 2 无须先找主就能回答。这个结果对要求完整线性一致性的 KV 服务却不合法。</p>
</div>
</div>
</form>

## 1. 哪个读者能看到旧值？

复制的三个目标要分开：**写历史不分叉、客户端观察有秩序、每次读取都足够新**。前两者并不自动推出第三者。

ZooKeeper 的设计重点是保留足够强的写与会话次序，让普通读可以不经过全局协调。应用不再享有“每个调用都像最新单机状态”的完整直觉，却得到本地读扩展性，以及能拼装协调协议的原语。

先用这个判别表检验直觉。假定没有再写回 0，B 全程使用同一有效会话。

| 事件次序 | 所有操作都线性一致的 KV | 论文中的 ZooKeeper 普通读 |
|---|---|---|
| A 写成功；B 第一次读得 0 | 不允许，写已经返回 | 可能，B 未必见过这次写 |
| A 写成功；A 自己读得 0 | 不允许 | 不允许，漏掉了自己的写 |
| B 已读得 1；B 换机后读得 0 | 不允许 | 不允许，退回较早前缀 |
| B 读得 1；另一个新会话 C 读得 0 | 不允许，前一次读已结束 | 可能，C 没有继承 B 的观察进度 |

[课堂先故意把任意本地读接到 Raft 上](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t1020)，连“先新后旧”都能出现。[介绍 ZooKeeper 时才加回同一客户的次序约束](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t1980)。把这两段当作同一个协议，就会误以为 ZooKeeper 允许一个会话任意倒退。

可沿问题跳到对应课堂：

| 想解决的问题 | 对应位置 |
| --- | --- |
| 为什么副本越多，读越快而写可能越慢 | [07:00–17:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t0420)；课程资料 §6 |
| 陈旧与倒退到底差在哪里 | [17:00–39:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t1020) |
| zxid 下界、换机与提交有什么关系 | [39:00–48:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t2340)；课程资料 §5.4 |
| 为什么一个 ready 布尔值还不够 | [50:00–63:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t3000) |
| 为什么条件写能保护陈旧读取后的更新 | [65:00–76:00](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t3900) |
| 锁、watch、故障恢复如何组合 | 课程资料 §3、§5 |

## 2. 用一个前缀模型记住四个不变量

设已确定的状态变化顺序为 $W_1,W_2,\ldots$，执行前 $k$ 个变化得到状态 $S_k$。这里的 $k$ 是用于推理的顺序位置，不是要求实现把 zxid 当连续数组下标。

1. **副本状态是合法前缀。** 一个正常对外读取的副本可以停在 $S_k$，不能漏掉 $W_2$ 却先应用依赖它的 $W_3$。
2. **会话观察下界不下降。** 同一会话先后两次观察的位置满足 $k_{i+1}\ge k_i$，即使中间换服务器。
3. **自己此前的写不能被后续读越过。** 若本会话此前写位于 $j$，后续读的状态至少覆盖它；但数据可能已被更后的写覆盖。
4. **条件写在写序上判定。** 读得到的版本只是一个提案前提，最终是否匹配要按当前有序更新状态决定，不能按客户端的旧副本决定。

没有的保证也要用一个准确的式子记住：对另一个客户端已经完成的所有写，并不总有“普通读位置大于等于它们的位置”。因此一个会话停在 40、另一个停在 47 可以合法共存。

<form class="rag-reel" id="session-floor" tabindex="-1" aria-labelledby="session-floor-title">
<div class="rag-toolbar">
<strong id="session-floor-title">同一会话从 46 换到 44，能先答再追吗？</strong>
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
<figure class="diagram" id="session-floor-full" title="全图 · 会话只给出下界。"><img src="assets/diagrams/session-floor.svg" width="456" height="406" alt="进度 44 在下界 46 左侧，47 已超过下界" /></figure>
<p><strong>会话只给出下界。</strong>图中数字是方便比较的顺序位置。接手的服务器只到 44 时不能让该会话倒退；追到 47 后也不必专门找一份 46 的快照。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="session-floor-1" title="1 / 3　只读也会推进下界。"><img src="assets/diagrams/session-floor-1.svg" width="456" height="406" alt="紫线标出已见位置 46" /></figure>
<p><strong>只读也会推进下界。</strong>设会话刚读到覆盖 46 的状态。即使那一条由别人写，它也已成为本会话的过去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="session-floor-2" title="2 / 3　新服务器落后。"><img src="assets/diagrams/session-floor-2.svg" width="456" height="406" alt="新机只到 44，低于 46" /></figure>
<p><strong>新服务器落后。</strong>连接中断但会话还有效。服务器可读状态只有 44，不能先给出这次旧结果再靠下次弥补。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="session-floor-3" title="3 / 3　越过下界也可以。"><img src="assets/diagrams/session-floor-3.svg" width="456" height="406" alt="接手服务器的进度已到 47" /></figure>
<p><strong>越过下界也可以。</strong>服务器追到 47，足以恢复；这次读可以包含 47。它也可能仍未看见另一会话刚完成的 48。</p>
</div>
</div>
</form>

[课堂把 zxid 画成读时带去的一张凭据](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t2520)。论文 §4.4 讲得更具体：应答携带进度，改连时接手的服务器要比对。新机还没追上，就不能立即在这台机器上恢复该会话。只记自己的写不够，**别人写的、自己读到的**同样不能忘。

### 2.1 最小反例：全部日志相同，也不能证明本地读足够新

三台服务器的日志可能都已有写 47，但某台还不知道它已提交，或状态机只应用到 45。直接读取其内存仍可能漏掉 47。

推理时至少分清三件事：记录已收到、记录已确定可执行、记录已应用到读使用的状态。检查“有这个 zxid”若只检查日志存在，可能检查错层次。

### 2.2 “不倒退”不是“各字段都永远不变小”

单调的是观察位置，不是业务数值。后续合法写可以把计数器重置，也可以删除节点。客户端从值 9 读到值 3，不足以判断是否倒退；必须知道这两个值对应什么写历史。

反过来，即使每个数字都在变大，也可能混合两次配置发布。每次读取来自合法前缀，不等于多次读取共享一个快照。

## 3. 原子性存在于哪里，就在哪里完成证明

### 3.1 将两个正确调用串起来，不会自动得到新原子操作

`Put(master,A); Get(master)==A` 的两个调用各自都可以线性一致，A 仍可能刚通过检查，B 就写入并通过自己的检查。两个成功判断不矛盾，因为服务没有承诺整段程序互斥。

条件写补的是一个可检查的原子边界：在写序中，检查版本与修改状态属于同一次状态转移。试把[课堂计数器](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t4260)的初值和版本拆成两个不同的数，看哪里用了哪个。

<form class="rag-reel" id="guarded-increment" tabindex="-1" aria-labelledby="guarded-increment-title">
<div class="rag-toolbar">
<strong id="guarded-increment-title">两人都读得 8，谁能把第一个 9 写进去？</strong>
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
<figure class="diagram" id="guarded-increment-full" title="全图 · 有序写把检查和修改绑在一起。"><img src="assets/diagrams/guarded-increment.svg" width="456" height="406" alt="A 成功、B 明确冲突后重读，最终值 10 版本 6" /></figure>
<p><strong>有序写把检查和修改绑在一起。</strong>自拟例子：数据值从 8 开始，版本从 4 开始。两个人都加一次，若均已成功，值应是 10 而不是 9。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="guarded-increment-1" title="1 / 4　同读一个旧版本。"><img src="assets/diagrams/guarded-increment-1.svg" width="456" height="406" alt="A、B 都得到 8 和版本 4" /></figure>
<p><strong>同读一个旧版本。</strong>两个客户端都提出写入 9，前提为版本 4。此时还没有谁保留了一次更新的资格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="guarded-increment-2" title="2 / 4　先排序的先检查。"><img src="assets/diagrams/guarded-increment-2.svg" width="456" height="406" alt="A 匹配版本，写入 9 并提升到版本 5" /></figure>
<p><strong>先排序的先检查。</strong>让 A 排在前面，版本相符；新状态为值 9、版本 5。若让 B 先到，角色反过来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="guarded-increment-3" title="3 / 4　另一个条件失效。"><img src="assets/diagrams/guarded-increment-3.svg" width="456" height="406" alt="B 的第一次尝试被拒绝" /></figure>
<p><strong>另一个条件失效。</strong>B 的期望仍为 4，不能把数值 9 再写一次并返回成功。收到明确冲突后重读。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="guarded-increment-4" title="4 / 4　重算，不照抄旧提案。"><img src="assets/diagrams/guarded-increment-4.svg" width="456" height="406" alt="B 重新计算成功，值为 10" /></figure>
<p><strong>重算，不照抄旧提案。</strong>设 B 读到了 9 和版本 5，且没有旁人插队。它写 10，这次版本匹配，得到版本 6。</p>
</div>
</div>
</form>

[原板书里的 getData 参数有误](#/c/mit-6.824-2021/lec/lec09?v=draft&section=s4305)：`getData(path, watch)` 返回数据和含版本的元信息，`setData(path, data, version)` 才接收预期版本。

两个成功的增量使值从 8 到 10，版本从 4 到 6。失败的那次没有再把版本加一。若 B 用旧前提收到的是明确版本冲突，可以重算；若只是网络超时，第一次也许已经成功，不能把超时一律当成冲突，再加一次。[课堂追问](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t4380)解决的是同时竞争，不是结果未知的恢复。

**不变量：** 对同一现存节点的同一版本，在版本递增且不回绕的讨论范围内，两个以它为前提的内容更新不能都成功。第一个成功更新已经使第二个的前提失效。

这保护“不会丢一次并发更新”，却不保证无穷竞争下每个客户端最终都获胜。安全性与进展性要分别论证。

### 3.2 版本、会话、事务编号解决不同问题

| 机制 | 保护对象 | 无法单独解决 |
| --- | --- | --- |
| 节点版本条件 | 这次更新依赖的节点状态是否仍有效 | 多个节点组成的业务事务 |
| session 与 ephemeral | 一个会话的登记／锁请求是否仍有效 | 失联进程是否物理停止执行 |
| zxid 观察下界 | 切换副本后是否退回较短历史 | 是否已看见其他客户端全部最新写 |
| sequential 名称 | 竞争请求之间的排队次序 | 数据内容是否刚被别人改写 |

不要用“都是递增数字”把它们合成一个概念。它们的比较范围、生命周期和用途都不同。

## 4. 通知是一条顺序约束，不是一份完整历史

`ready` 例子暴露两种不同的风险：观察到旧的完成标志；或者读到旧标志后，配置在两次读之间换代。[同学追问：旧标志不也为真吗？](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t3180) 先把发布者限制为一个，按“删除标志、写 f1、写 f2、重建标志”更新。若读者确认见到**本轮新建**的标志，又没有下一轮打断，FIFO 足以保证之后的读不会再退到本轮两次更新之前。仅有一个 true 却不能识别本轮。

<form class="rag-reel" id="two-ready-generations" tabindex="-1" aria-labelledby="two-ready-generations-title">
<div class="rag-toolbar">
<strong id="two-ready-generations-title">两次看见 ready 都为真，怎么还读错了？</strong>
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
<figure class="diagram" id="two-ready-generations-full" title="全图 · 同一个名字，可能跨过一次删除。"><img src="assets/diagrams/two-ready-generations.svg" width="456" height="406" alt="删除 ready 后先通知读者，再让其见到新状态，读者重新开始" /></figure>
<p><strong>同一个名字，可能跨过一次删除。</strong>读者先看见旧标志并读了旧 f1；删除通知必须先于后续新状态对该读者可见。失效后丢弃整组并重新检查。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-ready-generations-1" title="1 / 4　先读到旧的一代。"><img src="assets/diagrams/two-ready-generations-1.svg" width="456" height="406" alt="读者看到旧标志和旧 f1" /></figure>
<p><strong>先读到旧的一代。</strong>检查旧 ready 时一并注册 watch。第一项读到旧 f1，暂存在本地，不急着用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-ready-generations-2" title="2 / 4　假如不处理通知。"><img src="assets/diagrams/two-ready-generations-2.svg" width="456" height="406" alt="旧 f1 和新 f2 会混成一组，红叉表示不能使用" /></figure>
<p><strong>假如不处理通知。</strong>写方依次删除标志、更新两个文件、重建标志。若直接配上新 f2，两个读的位置都没后退，结果却混代。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-ready-generations-3" title="3 / 4　在客户端的可见顺序里插入通知。"><img src="assets/diagrams/two-ready-generations-3.svg" width="456" height="406" alt="删除通知先于新 f2 可见" /></figure>
<p><strong>在客户端的可见顺序里插入通知。</strong>触发的是删除旧 ready。它必须在读者看到其后的新状态之前被通知，不要求写者等所有读者应答。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-ready-generations-4" title="4 / 4　整组作废再重读。"><img src="assets/diagrams/two-ready-generations-4.svg" width="456" height="406" alt="丢弃旧 f1，重新读整套配置" /></figure>
<p><strong>整组作废再重读。</strong>重新检查 ready 并设置新的 watch；若标志缺失就等发布。不能只重读 f2，再同上次的 f1 拼接。</p>
</div>
</div>
</form>

[注意课堂最后补出的 visible](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t3480)：写方可以继续更新，约束的是读者在什么时候先收到什么。[沿板书大弧线回到起点，旧 f1 也要重读](#/c/mit-6.824-2021/lec/lec09?v=draft&section=s3765)。

watch 的核心不变量可以写成：若写 $D$ 使客户端注册的观察条件失效，则客户端看见 $D$ 之后的新状态以前，要先收到相应通知。

它让客户端知道何时必须丢弃正在拼装的结果，但不自动提供多节点事务。客户端要把“整组数据是否仍有效”作为自己的状态，通知到来时撤销旧组，重新读取；不能只更新恰好触发通知的一个字段。

watch 还是一次性的。收到一次事件后可能已经发生多次变化，所以适合“失效后取最新”，而不是“每条业务事件都必须逐一消费”。详细语义与重注册见课程资料 §2.3。

**另一个容易遗漏的边界：** A 写完后通过自己的 RPC 告诉 B“完成了”，B 的 ZooKeeper 会话进度并不会因这条 RPC 自动提高。跨通道传递的因果关系，要由应用额外同步；见课程资料 §5.4。

## 5. 故障自动清理，不等于外部操作自动安全

排队锁的安全性不能只靠“看到自己的编号最小”，还要知道自己会话仍有效、请求节点仍然代表自己。其顺序证明与无惊群机制见课程资料 §3.3。

更重要的反例是：A 拿到锁后被长时间暂停；会话过期，锁节点删除；B 拿到新锁；A 恢复并继续向外部存储写数据。ZooKeeper 中可以只有一个有效锁节点，外部却有两个进程在行动。

<form class="rag-reel" id="resource-epoch" tabindex="-1" aria-labelledby="resource-epoch-title">
<div class="rag-toolbar">
<strong id="resource-epoch-title">锁只剩一个，为什么还会有两个人在写？</strong>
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
<figure class="diagram" id="resource-epoch-full" title="全图 · 锁服务与外部存储隔着一道边界。"><img src="assets/diagrams/resource-epoch.svg" width="456" height="406" alt="接纳世代 11 后，外部存储拒绝迟到的 10" /></figure>
<p><strong>锁服务与外部存储隔着一道边界。</strong>自拟保护方案：每次接任取得递增世代，资源记住已经接受的最大有效世代，并拒绝更旧的请求。图中的 10、11 是业务世代。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="resource-epoch-1" title="1 / 3　让 A 暂停。"><img src="assets/diagrams/resource-epoch-1.svg" width="456" height="406" alt="A 持有世代 10 时暂停" /></figure>
<p><strong>让 A 暂停。</strong>进程 A 还握着自己的旧权限信息，无法及时看见会话的变化。暂停不等于退出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="resource-epoch-2" title="2 / 3　B 已向资源证明新身份。"><img src="assets/diagrams/resource-epoch-2.svg" width="456" height="406" alt="B 持有 11，资源已接受新世代" /></figure>
<p><strong>B 已向资源证明新身份。</strong>会话过期后，B 接任并带着世代 11 完成写入。资源也记住 11，而不只是锁服务知道。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="resource-epoch-3" title="3 / 3　A 醒来，送出旧请求。"><img src="assets/diagrams/resource-epoch-3.svg" width="456" height="406" alt="A 的旧写在资源端因世代过期被拒" /></figure>
<p><strong>A 醒来，送出旧请求。</strong>资源端比较 10 和 11，拒绝迟来的写。若没有这一步，锁服务中只有一个活节点也挡不住 A。</p>
</div>
</div>
</form>

**编者推论：** 若旧角色不能继续写是正确性条件，受保护资源必须能够拒绝过期角色的操作，或者业务协议另有防重／世代检查。只靠等待锁节点消失，不能证明旧进程已被停止。另一方面，持有者中途崩溃留下的半完成更新也不会自动回滚。

官方讲义中的简单锁、无惊群锁与“锁不提供业务原子性”在本片没有展开，见课程资料 §3；不能因为讲义写了，就把它们算进视频时间线。

## 6. 读性能与写性能要分别找成本

[课堂取网络往返 1 ms，主从各写盘 2 ms](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t0540)，依次相加为 5 ms。一条串行流每秒约完成 `1000 / 5 = 200` 次。换个教学假设：每批 20 个请求，恰能共用这 5 ms，且没有额外开销，饱和时一秒就能处理 `200 × 20 = 4000` 个请求。这里并没有把单次往返缩短到 0.25 ms，4000 也不是论文实测值。

一个简单的串行延迟估计 $1/L$，只在每次等上一次结束、没有并发时才近似代表吞吐。系统可以让许多请求同时在途，把一次落盘摊给一批事务，因此不能用“单请求 5 ms”直接断言总吞吐至多 200/s。

[看吞吐曲线旁两条不同的箭头](#/c/mit-6.824-2021/lec/lec09?v=draft&section=s1018)。普通读不进入广播，主要消耗连接服务器的内存／CPU；写仍消耗 leader、网络广播和稳定存储。加副本可能同时提高读容量、降低纯写吞吐、提高故障容忍度。这不是矛盾，而是三种不同指标。

论文完整实验条件与图表解释见课程资料 §6。尤其注意：

- 21,000 写／秒是论文饱和负载下的数据，不是 2026 实验验收目标。
- 异步不是“忽略顺序”；正因为保留 FIFO，客户端才敢流水线提交依赖更新。
- 降低每次操作成本，不代表屏障之类本来就要等待其他参与者的应用能把服务跑满。

## 7. 与 Raft、2026 实验怎样衔接

复制库负责确定安全历史，服务层负责解释命令、维护业务状态、在适当时刻回应，以及恢复业务状态。ZooKeeper 在这层边界上展示了两个可以独立选择的设计：客户 API 的条件操作，以及读请求究竟享有什么一致性。

Raft 的多数提交、持久化、快照、去重和免日志读统一见 [L5 课程资料 §4–8](#/c/mit-6.824-2021/lec/lec05?v=materials)。ZooKeeper 的 fuzzy snapshot 是服务将请求编译成可重复赋值事务后的专门设计，不能直接拿来替代 2026 实验要求的确定边界快照。

本路线 2026 的版本化 Put，与课堂 `setData` 有“基于旧版本尝试更新”的概念联系；但 ZooKeeper 的 session、watch、ephemeral、`sync` 都不是据此自动增加到实验中的功能要求。也不要把 ZooKeeper 普通读允许陈旧的语义移植到要求线性一致性的复制 KV 服务。

## 8. 自测：先指出违反了哪个条件

### 题 1：跨客户端读旧值

A 完成 `x=1`，B 随后普通读取得到 0；B 此前没有观察过这次写。能否据此断言 ZooKeeper 错误？

<details><summary>答案</summary>

不能。这会违反对全部操作的线性一致性，但普通 ZooKeeper 读允许相对另一客户端的已完成写陈旧。还需检查 B 的会话下界等条件。若 B 本会话此前已读到写 1，后来又从更旧前缀读到 0，才违反单调观察；若又有一条更新把值合法写成 0，则另当别论。

</details>

### 题 2：日志里有了，能回答吗

副本日志已有 zxid 60，状态机只执行到 58。客户端的观察下界是 60，可否直接从当前内存回答？

<details><summary>答案</summary>

不可以。返回结果来自状态机，必须等可读状态覆盖要求的历史。记录存在不等于已经应用；更不能把未确定的日志尾部直接执行。

</details>

### 题 3：读是旧的，条件写一定错吗

客户端读到版本 8，实际上节点已到版本 9，然后尝试 `setData(...,8)`。这次读取会不会直接造成丢更新？

<details><summary>答案</summary>

正确的条件写在有序更新状态处比较版本，会拒绝旧前提，所以不会直接覆盖版本 9。它造成额外失败和重试；不能保证高竞争下某个客户端不饥饿。

</details>

### 题 4：收到前驱删除通知，能进临界区吗

10 持锁，11 排队，12 观察 11。11 超时删除，12 收到通知。

<details><summary>答案</summary>

不能直接进入。12 需要重新读请求集合，发现 10 仍在，然后按新的前驱关系等待。事件只说明观察的节点变化，不说明所有更早请求已结束。

</details>

### 题 5：两个 Get 都合法，组合结果就合法的吗

读配置时先得到旧 `f1`，再得到新 `f2`，两次观察进度都向前。是否违反单调读？为什么应用仍不能使用？

<details><summary>答案</summary>

不违反单调读，但可能混合两代配置。需要额外发布／失效协议；在本讲 ready 配方中，watch 通知会要求客户端丢弃这组读取并从头重试。单调前缀不是多次读取共享快照。

</details>

### 题 6：fuzzy snapshot 已经有较新的值，还重放旧赋值吗

快照恰好记录了 `/foo=f3`，但恢复重放先遇到 `/foo=f2`，是否说明恢复算法一定错误？

<details><summary>答案</summary>

不一定。混合快照本来就不是可直接对外服务的一致状态；按照保留的完整事务序列重放，随后还会到达 `f3`。要检查重放的起点、完整性、顺序、事务表示和最终恢复边界，而不是要求恢复中的每个字段都单调前进。不能在修复途中暴露不一致状态。

</details>

### 迁移题：付费成功消息能代替一次同步吗？

A 在 ZooKeeper 把配置切到第 47 个变化，得到成功；再用自己的 RPC 通知 B“已生效”。B 同一会话只见过 46，新连接的服务器也只应用到 46。它读了旧配置，还拿着旧版本去改同一个 znode。哪些行为可能成功？

<details><summary>分别回答普通读、条件写与屏障</summary>

RPC 在 ZooKeeper 之外，不会自动把 B 的会话下界从 46 提到 47，普通读可能仍旧。若第 47 个变化修改了这个现存节点，版本未回绕，B 的老版本条件写会失败，检查发生在共同写序上。若业务必须看见通知之前那次发布，按 2010 论文的做法，B 可在收到通知后先完成 `sync` 再于同一会话读取；这仍不把多次读变成一份不可打断的快照。

</details>

## 引用与来源

- [L9 中文译稿](#/c/mit-6.824-2021/lec/lec09?v=draft)：2021 *Lecture 9: Zookeeper*，英文 ASR 2239 条全部顺序文本阅读，00:00.719–82:52.159；译稿已对照原片抽帧，未核音。课堂的同步粗算、ready 争论、版本参数及未展开锁配方均在译稿保留边界。
- [L9 课程资料](#/c/mit-6.824-2021/lec/lec09?v=materials)：Hunt 等，*ZooKeeper: Wait-free coordination for Internet-scale systems*，USENIX ATC 2010，PDF 1–14 全文、Figure 1–8、Table 1–3 已读／查看；论文未确认全译许可，采用自主精读。
- [2021 路径讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-zookeeper.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper-faq.txt)全文；讲义仍写 2020 Lecture 8，按 2021 课表链接与 2021 录像区分。课程自有文字依 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名。
- 本页的不变量、最小反例、外部资源旧角色情境与自测为编者整理，不冒充课堂原话。未读取 ZooKeeper 源码，未执行实验或基准测试。
