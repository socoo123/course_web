---
source: MIT 6.824 Spring 2021 L15 两条官方录像英文字幕、2021 讲义／FAQ、SOSP 2015 FaRM 论文
license: 自主中文学习讲解与推导；课程自有文字 CC BY 3.0 US；两视频独立 CC Attribution 标签版本未明，论文全文翻译权未确认。
status: 2021 正片与续讲各从零计时，未核音。按 SOSP 2015 的保证范围推导；数字和布局用于手算，不是实测或 2026 实验接口。
---

# L15 FaRM：两次加一都读到零，能都说成功吗？

两个线程同时看到 `x=0`，各自在本地算出 1。甲先提交，乙晚了一步，发现锁已经空了。**现在让乙也把 1 写回，破坏的是持久性、原子提交，还是并发控制？**

如果两个成功的加一串行执行，最终必为 2。哪怕把错误的 1 完美复制到每台机器，也找不出能解释两个成功回执的顺序。FaRM 的做法是让计算先行，等乙要交卷才判它能否使用原来的读值。

## 1. 三份契约仍然独立

FaRM 的创新不是用一个 RDMA 操作替掉所有协议，而是把热路径拆到刚好需要的工作量。

| 契约 | 本讲机制 | 单独不保证的事 |
|---|---|---|
| 并发控制 | 版本、写锁、读验证，OCC | 不使已提交数据自动在故障后存活 |
| 原子提交 | coordinator 与跨 region 提交／恢复规则 | 不让任意混合读自动可串行化 |
| 复制与权威 | NVRAM primary-backup、CM、配置与恢复 | 不替应用表达跨 region 的业务原子性 |

[第 13 讲](#/c/mit-6.824-2021/lec/lec13?v=notes)已经解释 2PL 和 2PC 的分工；本讲用 OCC 改变隔离路径，并把原子提交与复制消息紧密组合。组合优化不等于三份证明变成一份。

[主备复制](#/c/mit-6.824-2021/lec/lec04?v=notes)留下的“谁是有效 primary、旧 primary 如何停下、接班者恢复什么”仍存在。RDMA 甚至让问题更尖锐：旧服务器 CPU 没机会逐次拒绝单边读，必须依靠 precise membership。实现细节集中在[课程资料 §4–5](#/c/mit-6.824-2021/lec/lec15?v=materials)。

从[正片 23:00 的单边读](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t1380)看到[29:00 的远端写日志](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t1740)，先记一句：网卡可以替你把字节放到日志里，却不能替你判断乙的旧计算还有没有资格提交。

## 2. OCC 的关键是找到一个所有读都成立的共同点

设事务 T 的读集合为 R、写集合为 W；FaRM 对写对象也取得版本，写入先放在本地缓冲。简化讨论忽略版本绕回，且以正确配置中的原子对象读为前提。

### 2.1 写对象：原子比较版本与加锁

对每个 $x\in W$，LOCK 必须同时确认：

$$
version(x)=v_T(x),\qquad locked(x)=0,
$$

再原子设置锁。把“先读版本、再普通写锁位”分开，会让两个提交者都通过检查。

只检查锁位也不够：别人可能已完成一次写并解锁，当前事务手中的计算仍建立在旧版本上。锁挡住进行中的修改，版本揭示已经发生过的修改。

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

<form class="rag-reel" id="compare-lock" tabindex="-1" aria-labelledby="compare-lock-title">
<div class="rag-toolbar">
<strong id="compare-lock-title">乙早来一拍、晚来一拍，各看见什么？</strong>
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
<figure class="diagram" id="compare-lock-full" title="全图 · 同一次 CAS 同时看锁与版本"><img src="assets/diagrams/compare-lock.svg" width="456" height="406" alt="甲占版本 7 后，乙要么遇到锁，要么遇到已解锁的新版本 8。" /></figure>
<p><strong>同一次 CAS 同时看锁与版本</strong>旧值为 0，版本号自拟为 7。左右两条是乙尝试获取写锁的两个互斥时机。无论哪个，都不能沿用刚才算出的 1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="compare-lock-1" title="1 / 3　两人都读到了 0"><img src="assets/diagrams/compare-lock-1.svg" width="456" height="406" alt="首行旧值为零，第二行 T1 已取得锁，拟写入一。" /></figure>
<p><strong>两人都读到了 0</strong>各自记住版本 7。T1 即甲先把空闲的版本 7 原子改为已锁，暂不公开新值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="compare-lock-2" title="2 / 3　T2 趁锁还在时来"><img src="assets/diagrams/compare-lock-2.svg" width="456" height="406" alt="左支版本相同但锁已被甲持有。" /></figure>
<p><strong>T2 趁锁还在时来</strong>如果只比版本，这一刻仍是 7。锁位不匹配，乙不能成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="compare-lock-3" title="3 / 3　改为解锁后才来"><img src="assets/diagrams/compare-lock-3.svg" width="456" height="406" alt="右支锁已空但版本不再是 7。" /></figure>
<p><strong>改为解锁后才来</strong>对象已是 1，版本升到 8。若只看空锁，乙会覆盖这次更新。它应该重读 1，再尝试写 2。</p>
</div>
</div>
</form>

看[LOCK 记录里带什么](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t2880)和[正片的两种失败路径](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t4500)。CAS 在 primary 上执行，不是协调者用一次普通 RDMA 写覆盖公开对象。

### 2.2 只读对象：验证不是加读锁

对 $x\in R\setminus W$，重新读版本／锁位，要求仍等于执行时版本且没有锁。这里不设置锁，不阻止验证之后的并发写。

正因它只读远端状态，正常情况下能用 one-sided RDMA，省掉服务器前台处理。不过“以后还能被修改”并不直接破坏事务语义；要证明的是**存在一个共同串行化点**，不是冻结世界直到回复。

### 2.3 成功读写事务的共同点 s

令 s 为全部写锁取得的时刻。对任意写对象，早先获得的锁一直持有到结果应用，保证其版本在 s 与执行时一致。

对任意只读对象 x，最初读发生于 $r_x$，验证发生于 $q_x$：

$$
r_x\le s\le q_x.
$$

若验证成功，版本没有跨这段发生提交更新，并且验证时不在修改中；结合写入先锁、更新时增版本再解锁，可知 T 读到的对象状态在 s 仍成立。

所以每个对象虽在不同时间读，成功事务可以统一解释成在 s 观察并执行。**验证在 s 之后，是对 s 的事后证明，不是把 s 移到最后一次验证。**

这里是论文成功执行的证明提炼，不是说一个失败事务的所有中间值也必须存在共同快照。

<form class="rag-reel" id="common-instant" tabindex="-1" aria-labelledby="common-instant-title">
<div class="rag-toolbar">
<strong id="common-instant-title">验证得更晚，为什么能证明更早的事？</strong>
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
<figure class="diagram" id="common-instant-full" title="全图 · 用三个区间夹出同一个 s"><img src="assets/diagrams/common-instant.svg" width="456" height="406" alt="锁 x、锁 y、读 z 到验证的区间都覆盖 s，稍后改 z 仍可排在该事务之后。" /></figure>
<p><strong>用三个区间夹出同一个 s</strong>蓝线是已取得的写锁，绿线是读 z 到验证 z 的证据区间，绿线本身不是锁。假设本次提交成功，版本不回绕。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="common-instant-1" title="1 / 4　先锁住 x"><img src="assets/diagrams/common-instant-1.svg" width="456" height="406" alt="上行蓝条已开始，z 只取了读样本。" /></figure>
<p><strong>先锁住 x</strong>事务已读过 x、y、z，只改 x 和 y。先锁 x 时还不能确认 y 的版本与锁位。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="common-instant-2" title="2 / 4　取齐写锁"><img src="assets/diagrams/common-instant-2.svg" width="456" height="406" alt="第二把锁从 s 开始，x 也在持锁区间内。" /></figure>
<p><strong>取齐写锁</strong>y 也在相符版本上加锁成功，竖线给出候选位置 s。要让整笔事务成立，还缺 z 的证据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="common-instant-3" title="3 / 4　从右边验证 z"><img src="assets/diagrams/common-instant-3.svg" width="456" height="406" alt="读与验分别在 s 两侧，绿色区间贯穿 s。" /></figure>
<p><strong>从右边验证 z</strong>读回相同版本且未锁。没有完成的更新夹在两次读取之间，故 z 的旧值在 s 成立。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="common-instant-4" title="4 / 4　把并发写放在验证后"><img src="assets/diagrams/common-instant-4.svg" width="456" height="406" alt="绿色证据区间的右边出现修改 z 的橙色叉号。" /></figure>
<p><strong>把并发写放在验证后</strong>另一事务这时改了 z，甚至可以先返回。只要没有相反依赖，它仍可以排在本事务之后。</p>
</div>
</div>
</form>

回到[正片 57:00 的只读项验证](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t3420)，再对照[69:00 没有立即答完的追问](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t4140)。这里的证明是按论文补的，不是把现场问答改成事先知道答案。

### 2.4 成功只读事务的共同点 s

没有写锁时，选 s 为执行阶段最后一次对象读取的时刻；所有对象的验证在读完后进行。同样，每个已读版本从自己的读时刻延续到验证时刻，因此在 s 全部成立。

论文的单对象 lock-free read 是特殊优化，可以利用单对象原子读直接完成；一般多对象只读事务不能因为“没有写”就删掉验证。

### 2.5 严格性来自操作区间，不来自全局版本排序

这些串行化点都位于事务开始与对外完成之间。若 A 已完成、B 才开始，B 的点必然在 A 之后；若二者重叠，可以选择符合依赖的顺序。

不同对象的版本 7 和版本 20 没有跨对象全局时钟意义。FaRM 不需要把它们按数值排成整库事务序列；版本负责检测某对象是否变化，串行化证明靠锁与验证区间。

## 3. 三个小反例，检验“省掉一步”是否正确

### 3.1 原子对象读仍会形成混合状态

编者设初始 `(x,y)=(0,0)`，写事务 W 原子地把二者改成 `(1,1)`。只读事务 R 先读 `x=0`，W 完成后再读 `y=1`。

每个单对象读都可以完全原子、只读已提交值；但 R 得到 `(0,1)`，既不在 W 前，也不在 W 后。R 的验证应发现 x 的版本变化并中止。

<form class="rag-reel" id="read-skew" tabindex="-1" aria-labelledby="read-skew-title">
<div class="rag-toolbar">
<strong id="read-skew-title">连续两次单对象原子读，能拼成一次多对象读吗？</strong>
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
<figure class="diagram" id="read-skew-full" title="全图 · 最后一次读完才有候选共同点"><img src="assets/diagrams/read-skew.svg" width="456" height="406" alt="R 读 x 等于零，W 把两项一起改成一，R 又读到 y 等于一；最后 x 的验证失败。" /></figure>
<p><strong>最后一次读完才有候选共同点</strong>R 执行中可以暂时碰到混合数据。对外报告之前，先前读到的 x 要经得起整个事务的验证。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-skew-1" title="1 / 4　先读 x"><img src="assets/diagrams/read-skew-1.svg" width="456" height="406" alt="R 单独读 x 为 0。" /></figure>
<p><strong>先读 x</strong>尚未发生写，返回旧值是正确的。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-skew-2" title="2 / 4　让 W 完整提交"><img src="assets/diagrams/read-skew-2.svg" width="456" height="406" alt="中间的 W 原子更新两个对象。" /></figure>
<p><strong>让 W 完整提交</strong>W 不与 R 争读锁，成功把两个值都改成 1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-skew-3" title="3 / 4　再读 y"><img src="assets/diagrams/read-skew-3.svg" width="456" height="406" alt="R 现在持有不可能同时出现的 0 和 1。" /></figure>
<p><strong>再读 y</strong>R 的第二个单对象读也正确。但它若在 W 之前，应该看见两个 0；若在之后，应该看见两个 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-skew-4" title="4 / 4　从最后一次读往回查"><img src="assets/diagrams/read-skew-4.svg" width="456" height="406" alt="x 的验证失败，R 中止，不对外发布混合结果。" /></figure>
<p><strong>从最后一次读往回查</strong>发现 x 的版本已经改变。即使刚读完 y 就立刻验证，也不能省掉对之前那个 x 的检查。</p>
</div>
</div>
</form>

这回答[续讲 14:00 的现场未决问题](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0840)：多对象读需要一次共同状态，不是每次读各有一次合法状态就足够。

### 3.2 执行期混合读不能用“以后会中止”抵消外部副作用

若 R 看到混合状态后立即向外部服务发出不可撤销通知，最后 `commit()` 失败并不能撤回通知。FaRM 只保证成功事务历史；应用应在确认提交之前，避免把投机结果当作最终结果发布。

这也不等于“读到任何非法内存都无所谓”。论文保证单对象读取原子和已提交，应用需要处理的是多对象组合暂时不一致。完整接口边界见课程资料 §1。

### 3.3 验证后的修改不必让先前验证失效

T1 已读 `z=0`，取得自己的写锁并验证 z；T2 随后写 `z=1` 并先返回；T1 最后返回。若 T1、T2 重叠，且没有其他依赖冲突，可以把 T1 排在 T2 前。

错误推理是“谁先返回，谁就一定在串行历史前面”。严格可串行化只强制不重叠事务的实时先后。从[正片 87:00 的嵌套时间线](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t5220)看到[92:00 的澄清](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t5520)，再看[续讲 16:00 的盲写问题](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0960)：业务不读旧值不等于协议能跳过写版本检查。

## 4. 读验证怎样打破写偏斜

[续讲 07:00](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0420)把条件改成交叉读取。原来 `x=y=0`，T1 仅在 x 为 0 时设 y 为 1，T2 仅在 y 为 0 时设 x 为 1。先算两个串行结果：`(0,1)` 或 `(1,0)`。两人若都按旧值写成 `(1,1)` 呢？

若 T1 读 x 写 y，T2 读 y 写 x，要两者都成功，T1 验证 x 必须早于 T2 锁 x，T2 验证 y 又必须早于 T1 锁 y。每笔事务自身必须先取得全部写锁再验证，于是要求：

$$
\begin{aligned}
L_y(T_1)&<V_x(T_1)<L_x(T_2),\\
L_x(T_2)&<V_y(T_2)<L_y(T_1).
\end{aligned}
$$

第一行要求先锁 y，第二行却要求先锁 x。把两行首尾接起来，就会要求 $L_y(T_1)<L_y(T_1)$，不可能成立。

<form class="rag-reel" id="skew-cycle" tabindex="-1" aria-labelledby="skew-cycle-title">
<div class="rag-toolbar">
<strong id="skew-cycle-title">只锁互不相同的写项，为什么也不能双赢？</strong>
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
<figure class="diagram" id="skew-cycle-full" title="全图 · 先锁后验使两条读依赖无法同时满足"><img src="assets/diagrams/skew-cycle.svg" width="456" height="406" alt="锁 y、验 x、锁 x、验 y 回到锁 y，时间不能构成严格有向环。" /></figure>
<p><strong>先锁后验使两条读依赖无法同时满足</strong>本图假设两笔都基于旧读成功，箭头表示必须更早发生。沿四边走一圈，矛盾出在最后一条边。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="skew-cycle-1" title="1 / 3　各自遵守协议"><img src="assets/diagrams/skew-cycle-1.svg" width="456" height="406" alt="上下两条箭头方向相反，表示各自的程序顺序。" /></figure>
<p><strong>各自遵守协议</strong>上面 T1 先锁 y 再验 x；下面 T2 从右往左，先锁 x 再验 y。两个锁本身并不冲突。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="skew-cycle-2" title="2 / 3　让 T1 成功"><img src="assets/diagrams/skew-cycle-2.svg" width="456" height="406" alt="右侧从验 x 指向锁 x 的向下箭头。" /></figure>
<p><strong>让 T1 成功</strong>要验证旧版本并且没有锁，T1 必须先于 T2 取 x 锁通过验证。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="skew-cycle-3" title="3 / 3　再强求 T2 成功"><img src="assets/diagrams/skew-cycle-3.svg" width="456" height="406" alt="最后一条从验 y 回到锁 y 的红箭头闭合全环。" /></figure>
<p><strong>再强求 T2 成功</strong>同理，T2 要早于 T1 锁 y 就验完 y。这恰好封成不可能的环。</p>
</div>
</div>
</form>

在[续讲 09:00 的具体交错](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0540)里，先通过的是 T1 的读验证，T2 验 y 时才发现冲突。

这是严格先后的环，不可能成立。某次验证必然看到锁或新版本，因此不能产生两笔相互依赖旧值的条件写都成功的结果。

**为什么顺序重要？** 如果允许先验证所有读、再各自加写锁，两笔都可能先看到旧状态，然后锁互不相同的写对象并提交。相同组件放错顺序，也不再是同一个正确协议。

## 5. 提交证明要同时保存“数据”和“决定证据”

### 5.1 不变量 A：任何公开写出现前，每个写 region 的数据可恢复

COMMIT-PRIMARY 可能触发原地更新和解锁。所以发送它之前，必须收齐全部 COMMIT-BACKUP ACK；这时每个写 region 的 primary 有 LOCK，新值也已到全部 backups。

在每 region 至多 f 份丢失的模型下，每份业务更新至少剩一份。某个 surviving backup 若没拿到数据，仅凭其他 region 的 commit ID 不能凭空重建该值。

### 5.2 不变量 B：向应用成功回复前，提交证据也必须能存活

全部 backups 有 COMMIT-BACKUP 还不够。如果 coordinator 和某些备份消失，只剩 primaries 的 LOCK，恢复者不知道只读验证是否成功；读集合没有复制，不能猜测提交。

因此至少一个 primary 还要收到 COMMIT-PRIMARY。该 region 的 f+1 个副本都有某种 commit 证据，至多 f 份丢失后至少剩一个。恢复再结合其他 region 的 LOCK／commit 数据完成整笔事务。

<form class="rag-reel" id="commit-witness" tabindex="-1" aria-labelledby="commit-witness-title">
<div class="rag-toolbar">
<strong id="commit-witness-title">每片都剩下一个新值，为什么仍需要一张提交证明？</strong>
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
<figure class="diagram" id="commit-witness-full" title="全图 · 证据可以散在不同的机器上"><img src="assets/diagrams/commit-witness.svg" width="456" height="406" alt="R1 的 B1 留下备提交，R2 的 P2 只剩 LOCK；合起来有提交依据和两片新值。" /></figure>
<p><strong>证据可以散在不同的机器上</strong>假定两片各一主一备，主提交指 COMMIT-PRIMARY，备提交指 COMMIT-BACKUP。红叉划掉 P1 和 B2，剩 B1 与 P2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="commit-witness-1" title="1 / 4　先锁两个 primary"><img src="assets/diagrams/commit-witness-1.svg" width="456" height="406" alt="左列两份 LOCK，右列没有本次更新。" /></figure>
<p><strong>先锁两个 primary</strong>两边的 LOCK 各带本片新值，但只读项验证可能还没有做。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="commit-witness-2" title="2 / 4　收齐备份确认"><img src="assets/diagrams/commit-witness-2.svg" width="456" height="406" alt="右列两个备提交都已记录，左列仍只有锁。" /></figure>
<p><strong>收齐备份确认</strong>验证成功后，两个 backup 的日志都收到新值和备提交。此刻若协调者和备份都丢失，只剩 LOCK，仍无法证明验证完成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="commit-witness-3" title="3 / 4　P1 再记主提交"><img src="assets/diagrams/commit-witness-3.svg" width="456" height="406" alt="P1 已有主提交，B1 有备提交，R1 这一行全绿。" /></figure>
<p><strong>P1 再记主提交</strong>R1 的两份副本都有提交依据，丢掉任意一份都有证据可查。P2 还没处理甚至还没收到，也不妨碍向应用报成功。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="commit-witness-4" title="4 / 4　挑最难恢复的两格"><img src="assets/diagrams/commit-witness-4.svg" width="456" height="406" alt="对角两格被删除，右上与左下仍各有数据。" /></figure>
<p><strong>挑最难恢复的两格</strong>让 P1、B2 的内容丢失。B1 的备提交配合 P2 的 LOCK，满足本例的恢复提交规则；还要按协议重建锁并传播结果。</p>
</div>
</div>
</form>

按[正片 60:00 写备份](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t3600)、[63:00 写主提交](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t3780)、[续讲 20:00 找最坏残留](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b1200)的顺序看。最后一幅图是存活证据的推演，并不保证这些机器在任意分区中马上能联络。

### 5.3 数据落入日志不等于对象已经可读

| 事件 | 已建立的事实 | 尚不能推导 |
|---|---|---|
| LOCK 的软件成功回复 | 正确版本上已加写锁，日志有新值 | 事务读验证成功 |
| 全部 backup 硬件 ACK | 备份日志含更新，且验证已先通过 | 全部对象已应用／解锁 |
| 至少一个 primary commit ACK | 成功回复所需持久证据到位 | 全部 primary 已处理 commit |
| 某 primary 应用并解锁 | 该对象的新版本可被读 | 所有备份对象区均已更新 |
| 全量数据重新复制结束 | 复制冗余恢复 | 此前服务一直不可用 |

不能把任意一行简称“完成”，然后用它代替下一行的前提。

### 5.4 可恢复不等于当前分区就能接单

假设五台数据机只存两个对象 X、Y，每个对象两份。把两份 Y 都放在少数侧；各台机器未必真的损坏，但大多数一侧也不能凭空推断 Y 的内容。下面最后一步切换到另一种**故障前的放置**，不在失联后搬数据。

<form class="rag-reel" id="availability-cut" tabindex="-1" aria-labelledby="availability-cut-title">
<div class="rag-toolbar">
<strong id="availability-cut-title">数据机多数加 ZooKeeper 多数，就够了吗？</strong>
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
<figure class="diagram" id="availability-cut-full" title="全图 · 逐个对象检查覆盖"><img src="assets/diagrams/availability-cut.svg" width="456" height="406" alt="左侧 A、B、C 有三台，右侧 D、E 两台；只有 Y 事先也在左侧才同时具备对象覆盖和多数。" /></figure>
<p><strong>逐个对象检查覆盖</strong>这是简化的网络切分。最后一步把故障前 Y 的放置从 D、E 换成 C、E。即使覆盖齐全，还要完成重配置、旧租约隔离和恢复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="availability-cut-1" title="1 / 3　先切开网络"><img src="assets/diagrams/availability-cut-1.svg" width="456" height="406" alt="左侧只有 X 副本，右侧只有 Y 副本。" /></figure>
<p><strong>先切开网络</strong>初始 X 在 A、B，Y 在 D、E。连通分区分别有三台与两台，数据本身还在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="availability-cut-2" title="2 / 3　给左侧配置服务多数"><img src="assets/diagrams/availability-cut-2.svg" width="456" height="406" alt="左侧满足两个多数，但所有 Y 都在右边。" /></figure>
<p><strong>给左侧配置服务多数</strong>它有数据机多数，也能联系 ZooKeeper 多数，却没有一份 Y。不能据此承诺整个数据库可用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="availability-cut-3" title="3 / 3　改故障前的放置"><img src="assets/diagrams/availability-cut-3.svg" width="456" height="406" alt="Y 在 C、E，X 在 A、B，左侧每个对象至少有一份。" /></figure>
<p><strong>改故障前的放置</strong>同样的分区，若 Y 原先放在 C 和 E，左侧就还有一份。配置和数据的恢复现在才有了基础。</p>
</div>
</div>
</form>

[续讲 23:00 的性能前提](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b1380)还包括小争用、数据常驻内存及单机房网络。故障域、时钟与成员协议的具体条件见论文阅读 §4。

## 6. 和 Spanner 的相同语义、不同成本

两者都要事务级严格可串行化，却面向不同瓶颈。

| 维度 | Spanner 课堂主线 | FaRM 论文主线 |
|---|---|---|
| 部署 | 广域、跨数据中心 | 单数据中心 |
| 读写并发控制 | 锁和复制 2PC | OCC、版本与短写锁 |
| 只读事务 | MVCC、统一时间戳、safe time | 读当前对象，事后验证 |
| 严格实时次序 | TrueTime 边界与 commit wait 等规则 | 操作区间内的串行化点及冲突检查 |
| 协调者故障 | 复制协调状态 | 从参与副本日志重建协调与决定 |
| 热路径持久化 | 复制存储系统 | NVRAM 日志与硬件 ACK |

Spanner 不重复读取来确认版本未变，长读可以继续读历史快照；FaRM 遇到变化可能中止重做。FaRM 没有 TrueTime，并不代表租约不依赖任何时钟假设：它仍需要有界漂移，参见课程资料 §4。

基础快照、2PC 和复制推导分别回到 [L14](#/c/mit-6.824-2021/lec/lec14?v=notes)、[L13](#/c/mit-6.824-2021/lec/lec13?v=notes) 与 [L5](#/c/mit-6.824-2021/lec/lec05?v=notes)，不把这些基础再展开一遍。

## 7. 性能判断与常见误读

- **one-sided ≠ 全程没有远端 CPU。** 读与前台备份日志写可以省掉它，LOCK 仍需要 primary 执行 CAS；日志应用和恢复也需要 CPU。
- **OCC ≠ 完全无锁。** 执行期读乐观，提交时写集合仍上锁。
- **不等待锁 ≠ 没有等待成本。** 中止和重试会消耗 CPU、网络与时间，热点可能让有用工作比例下降。
- **18 operations/µs ≠ 一次远程读延迟 1/18 µs。** 前者是吞吐；FAQ 的倒数表述须校正。
- **f+1 数据副本 ≠ 不需要多数权威。** 配置服务、成员协议、故障域约束仍在。
- **恢复吞吐 ≠ 恢复全量冗余。** 快速重建锁后可以开始服务，批量复制可能持续数十秒到数分钟。
- **严格可串行化 ≠ 所有投机执行都有快照。** 保证针对成功事务，单对象原子性与跨对象一致性要分别检查。

可用一个粗略成本模型理解 OCC 适用范围：若每次尝试成本为 C、成功概率近似 p，独立尝试下每次成功平均需要约 $1/p$ 次尝试、成本约 $C/p$。这只是直觉，真实热点重试相互相关，还受退避、排队和资源饱和影响；它说明“单次很快”不保证高冲突时成功吞吐高。

把重试也记进账：若每次都花 8 μs，p 从 0.8 降到 0.2，平均每次成功的尝试成本就从 10 μs 涨到 40 μs。它解释了为什么单次网卡操作更快，热点上的有效吞吐却不一定更高。

## 8. 自测

### 题 1：读到同一版本两次，是否必然可以提交？

<details><summary>答案</summary>

还要检查锁位、所有相关对象、正确的 LOCK→VALIDATE 顺序及成员有效性。单个对象版本未变不是整笔事务证明；读到被锁对象也应失败。

</details>

### 题 2：两笔事务都读 x=0，第一笔已解锁，第二笔能直接写 1 吗？

<details><summary>答案</summary>

不能。CAS 必须同时比较版本。第一笔提交已增加版本，第二笔虽然看到锁为空，也不能拿旧计算覆盖。重试要从新读开始。

</details>

### 题 3：两次原子读取分别返回 x=0、y=1，为什么仍可能中止？

<details><summary>答案</summary>

若唯一写事务把 `(0,0)` 改成 `(1,1)`，这个混合组合没有共同串行位置。原子单对象读不等于原子多对象读，后续验证会检测到变化。

</details>

### 题 4：验证通过后某个只读对象被修改，先前事务必须撤销吗？

<details><summary>答案</summary>

不一定。它可以排在并发写之前；写事务的读写依赖也必须允许这个排序。只读验证不加锁，协议证明的是已有共同点，不是禁止未来修改。

</details>

### 题 5：每个 region 都剩一份 LOCK，足够承认客户端已成功吗？

<details><summary>答案</summary>

只有数据，不足以证明读验证成功。正常协议在成功回复前还要求某个 primary 的 COMMIT-PRIMARY，配合该 region backups 的 commit 记录，保证至少一份提交证据存活。若恢复只看到 LOCK 且无其他提交证据，不能擅自宣布提交。

</details>

### 题 6：收到一个 primary 的 commit ACK，能马上删掉所有副本日志吗？

<details><summary>答案</summary>

不能。这只满足对应用报告成功的条件。正常截断要等全部 primaries 的 ACK，并保留恢复能辨认的截断身份；否则尚未收到 commit 的 primary 可能只剩不充分证据。

</details>

### 题 7：旧 primary 的租约过期，让其应用线程拒绝请求就够了吗？

<details><summary>答案</summary>

对 one-sided RDMA 不够，请求由 NIC 处理。新配置成员必须停止使用已移除机器的地址和结果，全部成员确认配置，并遵守旧租约及日志恢复屏障。

</details>

### 题 8：为何两个数据副本不与 Raft 的多数要求矛盾？

<details><summary>答案</summary>

职责位置不同。FaRM 正常数据复制用 primary-backup，配置由外部 ZooKeeper 和成员协议协调，且有存活／故障模型限制。它并未把任意分区下的共识或可用性成本消除。

</details>

### 题 9：论文标题能说明换 RDMA 网卡即可让实验 KV 每秒上亿事务吗？

<details><summary>答案</summary>

不能。还需要数据内存容量、NVRAM 契约、不同数据结构、协议、配置恢复、应用布置和适合的负载。论文高吞吐包含大量单对象优化读，不是现有 Go RPC 实验的测量承诺。

</details>

### 迁移题：值绕回了，版本没有绕回

T 的业务条件只问 `z == 0`。读完以后别人把 z 从 0 改到 1 又改回 0，两次都提交并解锁。T 现在取得了自己的全部写锁，能通过只读项验证吗？

<details><summary>按具体实现而不是按业务直觉作答</summary>

不能。两次提交让版本至少发生了两次改变，T 保存的旧版本已不匹配。即便能另找一个串行解释，FaRM 也没有义务接受每个可能安全的历史。若两个修改都发生在 T 对 z 的成功验证之后，则它们本身并不推翻 T 在 s 的证据。

</details>

## 按问题回到课堂

两条录像分别计时。「续讲」从 00:00 重新开始，不接在 94:37 后面。

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–19:00 | [正片 · 一个数据中心里的高性能事务](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t0000) |
| 19:00–37:00 | [正片 · 哪些工作可以交给网卡？](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t1140) |
| 37:00–57:00 | [正片 · 内存很快，跨对象的读怎样验证？](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t2220) |
| 57:00–69:00 | [正片 · 从验证到两轮提交证据](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t3420) |
| 69:00–78:00 | [正片 · 两笔同时加一的事务](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t4140) |
| 78:00–94:37 | [正片 · 完成顺序就是串行顺序吗？](#/c/mit-6.824-2021/lec/lec15?v=draft&section=t4680) |
| 00:00–07:00 | [续讲 · 从头重看提交协议](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0000) |
| 07:00–18:00 | [续讲 · 交叉条件写与只读验证](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b0420) |
| 18:00–27:57 | [续讲 · 丢掉一台机器，怎样判断事务的结果？](#/c/mit-6.824-2021/lec/lec15?v=draft&section=b1080) |

## 引用与来源

- 两段真实课堂分别见[中文译稿](#/c/mit-6.824-2021/lec/lec15?v=draft)：第一录像 94:37，含协议与课后严格可串行化追问；第二录像 27:57，含写偏斜、只读验证未决讨论及容错直觉。两条原片分开取样，未核音。
- 论文 §3 接口、§4 正确性、§5 恢复及全部图表定位见[课程资料](#/c/mit-6.824-2021/lec/lec15?v=materials)。本页区间证明、最小反例、成本直觉及自测为自主教学整理。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-farm.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/farm-faq.txt)，MIT 6.824；课程自有文字 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。
