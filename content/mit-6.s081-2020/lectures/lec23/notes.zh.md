---
source: MIT 6.S081 Fall 2020 LEC23；指定 RCU 论文与 FAQ
video: Lecture 23 RCU · 88:06
license: 自主学习笔记；原始来源与版本关系见页底
status: 课堂链表与非抢占模型；图和数字交错为编者推演，非 Linux 跑分
---

# 第 23 讲 · 写者已经宣布更新完成，读者为什么还读到 1？

**初值是 1。读者取到节点地址，写者把表头改指向值为 2 的副本，打印“已发布”。读者这时才取值，得到 1。该加一道屏障，还是该报错？** 先别修。读者根本没有读那份新对象。若把“已发布”换成“摘除后，覆盖这位读者的同步等待已返回”，相同描述就不再成立。

这是[课堂 81:00 的追问](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t4860)。要判断两种情况，先得知道为什么不让读者干脆持锁、阻止写者更新。读论文时则跟着[精读 §2–5 的五种真实用法](#/c/mit-6.s081-2020/lec/lec23?v=materials)，逐个问“这次保护的究竟是什么”。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
.reading :not(pre) > code {overflow-wrap:anywhere}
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
.reading .rag-reel :is(.rag-frames,.rag-controls,.rag-toolbar) {overflow-wrap:anywhere}
.rag-frames img {display:block;width:100%;height:auto}
</style>

**RCU 要解决的不是“怎样让所有访问都不加锁”，而是“怎样让大量读者不必为了读数据而修改同一份共享状态”。** 它把负担放到版本构造、写者协调与延迟回收上，换取便宜且可并行的读取。

## 1. 四位读者能同时进场，为什么还会互相拖慢？

从[09:00 的单整数锁](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t0540)开始：`n = 0` 表示空闲，`n = −1` 表示一个写者持有，正数是读者数。读者保存一个非负的旧值 `x`，尝试在同一个原子动作里比较 `n == x` 并将它改成 `x + 1`。写者则只允许把 0 改成 −1。

**把时间停在读者刚读到 0 时。** 写者抢先把 0 改成 −1。如果读者只做一次无条件加一，结果将是 0，锁看起来空闲，写者却还在里面。CAS 比较的必须是当初检查过的那份 `x`；若临时又从共享位置取一遍，比较就未必对应那份判断。这里仅推演原子状态，不把伪代码当作含完整内存次序的生产锁。

<form class="rag-reel" id="cas-triangle" tabindex="-1" aria-labelledby="cas-triangle-title">
<div class="rag-toolbar">
<strong id="cas-triangle-title">四个核只读链表，为什么会做十次比较并交换？</strong>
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
<figure class="diagram" id="cas-triangle-full" title="全图 · 一行是一轮，不是一个时钟周期"><img src="assets/diagrams/cas-triangle.svg" width="480" height="360" alt="只数一种刻意对齐的交错：每轮所有未成功者先读到同一个 n，再分别 CAS；绿点成功，红叉失败。先不解锁。" /></figure>
<p><strong>一行是一轮，不是一个时钟周期</strong>只数一种刻意对齐的交错：每轮所有未成功者先读到同一个 n，再分别 CAS；绿点成功，红叉失败。先不解锁。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cas-triangle-1" title="1 / 4　四个预期都是零"><img src="assets/diagrams/cas-triangle-1.svg" width="480" height="360" alt="核 0 的 CAS 把 n 从 0 变 1。其他三个核再以 0 为预期就失败，不能直接把之前算好的 1 写回去。" /></figure>
<p><strong>四个预期都是零</strong>核 0 的 CAS 把 n 从 0 变 1。其他三个核再以 0 为预期就失败，不能直接把之前算好的 1 写回去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cas-triangle-2" title="2 / 4　三个核重读一"><img src="assets/diagrams/cas-triangle-2.svg" width="480" height="360" alt="本轮三个竞争者想写 2，只有核 1 成功。两次比较失败，必须再次读取共享状态。" /></figure>
<p><strong>三个核重读一</strong>本轮三个竞争者想写 2，只有核 1 成功。两次比较失败，必须再次读取共享状态。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cas-triangle-3" title="3 / 4　两个核重读二"><img src="assets/diagrams/cas-triangle-3.svg" width="480" height="360" alt="核 2 成功，核 3 预期的 2 已经过时。受保护的那条链表至今一个字节都没有改。" /></figure>
<p><strong>两个核重读二</strong>核 2 成功，核 3 预期的 2 已经过时。受保护的那条链表至今一个字节都没有改。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cas-triangle-4" title="4 / 4　最后一核进入"><img src="assets/diagrams/cas-triangle-4.svg" width="480" height="360" alt="核 3 终于把 3 改为 4。十次尝试中只有四次成功；真实缓存消息数和耗时不是由十这个数直接给出的。" /></figure>
<p><strong>最后一核进入</strong>核 3 终于把 3 改为 4。十次尝试中只有四次成功；真实缓存消息数和耗时不是由十这个数直接给出的。</p>
</div>
</div>
</form>

在这一次交错中，同时开始的 $N$ 个读者最多经历这里画出的 $N$ 轮（假定没有新竞争者、写者和释放，且每轮有人成功）。尝试数为 $N+(N-1)+\ldots+1=N(N+1)/2$，其中 $N(N-1)/2$ 次失败。若每核恰好错开读取和更新，四次成功也可能只用四次尝试。即使没有失败，**每次入场仍在写共享计数**，退出还要减回去。持续有读者补入时，`n` 还可能迟迟不到 0，让写者一直等。

应用看上去只做读，不代表硬件只做读。获取一个传统读写锁的读锁，需要修改共享读者计数；引用计数的增减同样如此。多个核反复写同一缓存行，会让它的所有权在核之间转移，冲掉原本可以利用的缓存局部性。

分析一个热点时，按以下顺序提问：

1. 数据本身需要更新吗，还是只有同步元数据在被写？
2. 每次读取是否都触碰同一计数器或锁？
3. 实际业务只要几十个周期时，同步是否反而成了主要成本？
4. 读写比例与一致性要求，是否允许读者继续使用一个完整旧版本？

回看[12:00 的 CAS](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t0720)、[15:00 的插入写者](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t0900)、[18:00 的公平性问题](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1080)和[24:00 的缓存通信推导](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1440)。其 `O(N²)` 是同时竞争模型中的累计工作推演，不是所有锁的通用复杂度结论。

## 2. 去掉读锁，会坏在哪三处？

给节点存一段 `CAT`。若写者原地按字节改成 `DOG`，在第一字节写好后读者可能拼出 `DAT`。若改用指针插入，却先让别人看见新入口，读者可能顺着未初始化的 `next` 走。若删除后立刻回收，另一个核保存在寄存器中的旧地址可能指向已经复用的空间。这三个失败绝不能由同一次“写指针是原子的”解释消除。参看[30:00 的三个反例](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1800)。

仅仅写下 `rcu_read_lock()` 并不构成正确性证明。对一个版本替换，必须同时回答三件不同的事：

| 义务 | 要证明什么 | 失败后会怎样 |
|---|---|---|
| 内容完整 | 读者不会看到正在被逐字段改写的半成品 | 新旧字段混合 |
| 发布有序 | 读到新入口时，其目标已经按要求初始化 | 指针有效，内容却未就绪 |
| 寿命足够 | 最后一个可能持有旧引用的读者结束前不回收 | use-after-free、内存复用 |

本课最直接的解决组合是：**构造新版本 → 正确发布入口 → 等宽限期 → 回收旧版本**。写者之间另用锁等机制协调；这不属于 RCU 自动提供的承诺。

注意“入口已切换”只能说明新查找不再沿该入口进入旧对象，不能说明旧对象没有读者。保存到另一个核局部变量里的指针，不会因共享表头改变就自动消失。

### 2.1 换一条边，谁能走进新对象？

<form class="rag-reel" id="rcu-fork" tabindex="-1" aria-labelledby="rcu-fork-title">
<div class="rag-toolbar">
<strong id="rcu-fork-title">入口切到 DOG，谁仍能读到 CAT？</strong>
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
<figure class="diagram" id="rcu-fork-full" title="全图 · 画出两条可走的路"><img src="assets/diagrams/rcu-fork.svg" width="480" height="360" alt="沿用课堂 E1、E2、E3，用两个三字母串示意。虚线是切换前的入口，实线是切换后的入口；一次取指针只选一条。" /></figure>
<p><strong>画出两条可走的路</strong>沿用课堂 E1、E2、E3，用两个三字母串示意。虚线是切换前的入口，实线是切换后的入口；一次取指针只选一条。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rcu-fork-1" title="1 / 4　读者先保存地址"><img src="assets/diagrams/rcu-fork-1.svg" width="480" height="360" alt="读者在保护范围内取到 E2，暂时还没读字符串。只要 p 没有失去保护，这份地址就必须能安全使用。" /></figure>
<p><strong>读者先保存地址</strong>读者在保护范围内取到 E2，暂时还没读字符串。只要 p 没有失去保护，这份地址就必须能安全使用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rcu-fork-2" title="2 / 4　写者私下构造副本"><img src="assets/diagrams/rcu-fork-2.svg" width="480" height="360" alt="写者彼此互斥，准备好 DOG 和正确的 next。此时从 E1 还走不到新对象；读者不必等写者逐字节改完。" /></figure>
<p><strong>写者私下构造副本</strong>写者彼此互斥，准备好 DOG 和正确的 next。此时从 E1 还走不到新对象；读者不必等写者逐字节改完。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rcu-fork-3" title="3 / 4　切换 E1 的后继"><img src="assets/diagrams/rcu-fork-3.svg" width="480" height="360" alt="新查找可以走下路。旧读者仍凭 p 看到 CAT，之后还能走向 E3。若马上破坏旧 next，遍历就会中断。" /></figure>
<p><strong>切换 E1 的后继</strong>新查找可以走下路。旧读者仍凭 p 看到 CAT，之后还能走向 E3。若马上破坏旧 next，遍历就会中断。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rcu-fork-4" title="4 / 4　最后再回收"><img src="assets/diagrams/rcu-fork-4.svg" width="480" height="360" alt="等到覆盖原有读者的宽限期结束，且没有其他长期持有者，才能回收旧 E2；共享的后继 E3 依然活着。" /></figure>
<p><strong>最后再回收</strong>等到覆盖原有读者的宽限期结束，且没有其他长期持有者，才能回收旧 E2；共享的后继 E3 依然活着。</p>
</div>
</div>
</form>

[36:00 的白板](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2160)里，提交点是 `E1->next` 的一次替换，不是申请空间，也不是最后的释放。把过程推广到树时，可复制要改的路径、共享未改子树，最后发布新根；回收时不能把仍共享的子树一起释放。双向链表若要求正反方向同时切换，改一条 `next` 并不能让另一头的 `prev` 也原子改变。参看[39:00 的数据结构选择](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2340)。

### 2.2 指针不撕裂，内容就一定就绪吗？

<form class="rag-reel" id="ordered-publication" tabindex="-1" aria-labelledby="ordered-publication-title">
<div class="rag-toolbar">
<strong id="ordered-publication-title">原子地写了一个指针，为什么还不够？</strong>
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
<figure class="diagram" id="ordered-publication-full" title="全图 · 只有读到这次发布，才接上这条链"><img src="assets/diagrams/ordered-publication.svg" width="480" height="360" alt="沿箭头而非纵向时间读。写者先初始化，读者按配对的取指针规则访问。这里谈新对象就绪，不谈旧对象什么时候释放。" /></figure>
<p><strong>只有读到这次发布，才接上这条链</strong>沿箭头而非纵向时间读。写者先初始化，读者按配对的取指针规则访问。这里谈新对象就绪，不谈旧对象什么时候释放。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ordered-publication-1" title="1 / 4　先构造一个错误的观察次序"><img src="assets/diagrams/ordered-publication-1.svg" width="480" height="360" alt="没有正确约束时，即使源码把初始化写在前面，也不能仅据源码假设另一核必然按此顺序观察。" /></figure>
<p><strong>先构造一个错误的观察次序</strong>没有正确约束时，即使源码把初始化写在前面，也不能仅据源码假设另一核必然按此顺序观察。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ordered-publication-2" title="2 / 4　合法地址也能指到半成品"><img src="assets/diagrams/ordered-publication-2.svg" width="480" height="360" alt="读者取得完整的地址，但它看到的 next 还没有按要求就绪。没有任何一位地址被撕裂，这个反例仍成立。" /></figure>
<p><strong>合法地址也能指到半成品</strong>读者取得完整的地址，但它看到的 next 还没有按要求就绪。没有任何一位地址被撕裂，这个反例仍成立。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ordered-publication-3" title="3 / 4　约束写侧的顺序"><img src="assets/diagrams/ordered-publication-3.svg" width="480" height="360" alt="用 rcu_assign_pointer 一类正式发布接口，确保新版本的初始化在发布前完成。这里不是让读者等待某个布尔标志。" /></figure>
<p><strong>约束写侧的顺序</strong>用 rcu_assign_pointer 一类正式发布接口，确保新版本的初始化在发布前完成。这里不是让读者等待某个布尔标志。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ordered-publication-4" title="4 / 4　把读侧接上"><img src="assets/diagrams/ordered-publication-4.svg" width="480" height="360" alt="用 rcu_dereference 等配套访问协议取入口并使用目标。具体编译器约束与硬件指令因平台而异，图中的箭头不是四条 fence。" /></figure>
<p><strong>把读侧接上</strong>用 rcu_dereference 等配套访问协议取入口并使用目标。具体编译器约束与硬件指令因平台而异，图中的箭头不是四条 fence。</p>
</div>
</div>
</form>

不要把 **“指针一次写完”**、**“初始化对得到该指针的读者可见”** 和 **“所有人立刻改用该指针”** 当成同一句话。前两条是这次完整发布的条件，最后一条不是 RCU 的承诺。编译器和机器都可能影响可见次序；[45:00 关于地址依赖的追问](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2700)没有在课堂上得到确定的机器案例。论文给出架构限定，见[精读 §2.3 的 DEC Alpha 与 FAQ 对照](#/c/mit-6.s081-2020/lec/lec23?v=materials)。

### 2.3 写者会不会丢掉别人的修改？

两个写者都从 CAT 构造副本，一个加字段 A，一个加字段 B，再依次替换入口。后发布的副本若仍来自旧基线，就会抹掉 A；两人还可能都打算回收同一个旧节点。读侧再便宜也不能解决它。课堂的写者在互斥下保存旧入口、基于它构造与发布新入口，解锁后才等待。[63:00 的表头伪代码](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3780)用 `e` 遍历却写了 `while(p)`，不宜照抄。论文中保护整页类型而非节点身份的例外见[精读 §3.3](#/c/mit-6.s081-2020/lec/lec23?v=materials)。

## 3. 不停有读者进入，凭什么敢回收？

<form class="rag-reel" id="quiescence-proof" tabindex="-1" aria-labelledby="quiescence-proof-title">
<div class="rag-toolbar">
<strong id="quiescence-proof-title">一直有人在读，宽限期还能结束吗？</strong>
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
<figure class="diagram" id="quiescence-proof-full" title="全图 · 看三颗核各自的切换点"><img src="assets/diagrams/quiescence-proof.svg" width="480" height="360" alt="红线把撤销入口和开始等待画在相邻时刻。蓝点是等待开始之后的切换。绿色虚线是取得全部证据后的一次回收机会。" /></figure>
<p><strong>看三颗核各自的切换点</strong>红线把撤销入口和开始等待画在相邻时刻。蓝点是等待开始之后的切换。绿色虚线是取得全部证据后的一次回收机会。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="quiescence-proof-1" title="1 / 4　甲和乙已经在读"><img src="assets/diagrams/quiescence-proof-1.svg" width="480" height="360" alt="假设读者不跨上下文切换持有这些裸指针。写者此刻刚要摘除旧入口；之前发生过几次切换都不够。" /></figure>
<p><strong>甲和乙已经在读</strong>假设读者不跨上下文切换持有这些裸指针。写者此刻刚要摘除旧入口；之前发生过几次切换都不够。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="quiescence-proof-2" title="2 / 4　出现第一份证据"><img src="assets/diagrams/quiescence-proof-2.svg" width="480" height="360" alt="摘除后，核 C 先经过切换。核 B 的乙已经结束，但这个简化实现还没见到 B 的下一次切换。" /></figure>
<p><strong>出现第一份证据</strong>摘除后，核 C 先经过切换。核 B 的乙已经结束，但这个简化实现还没见到 B 的下一次切换。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="quiescence-proof-3" title="3 / 4　新读者不用停"><img src="assets/diagrams/quiescence-proof-3.svg" width="480" height="360" alt="核 B 报告切换。核 C 又开始读新对象，甲仍在访问旧对象；写者还得等核 A。" /></figure>
<p><strong>新读者不用停</strong>核 B 报告切换。核 C 又开始读新对象，甲仍在访问旧对象；写者还得等核 A。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="quiescence-proof-4" title="4 / 4　最后一份证据到来"><img src="assets/diagrams/quiescence-proof-4.svg" width="480" height="360" alt="甲先退出，A 再切换。此时 A、B、C 的条件都已满足，丙还在运行也无妨，因为它只能从新入口进入。" /></figure>
<p><strong>最后一份证据到来</strong>甲先退出，A 再切换。此时 A、B、C 的条件都已满足，丙还在运行也无妨，因为它只能从新入口进入。</p>
</div>
</div>
</form>

考虑某个旧对象 `old`，时间点按以下顺序排列：

| 时刻 | 写者 | 可能的读者状态 |
|---|---|---|
| A | 尚未摘除 `old` | 有读者已经取得 `old` |
| B | 发布新入口，阻止通过该入口新取得 `old` | 原来的读者仍可使用 `old` |
| C | 等待覆盖这些旧读者的宽限期 | 新读者可以读取新版本，不必停止 |
| D | 等待返回，回收 `old` | 相关旧临界区已结束 |

本讲用“读侧不可跨上下文切换；摘除后所有核均经过切换”构造充分条件。关键是**事件必须发生在正确的起点之后**，不是看某核历史上“切换过很多次”。

这份证明依赖本课非抢占教学模型。`preempt_disable` 不是全面关闭中断；论文还讨论其他 RCU 变体，不能推出所有 Linux RCU 都不允许抢占或睡眠。具体限定见课程资料 §2.1。

**反证。** 假设等待返回后仍有一位受保护的旧读者。若它从已撤销的唯一入口取得旧对象，就必须在摘除前已取得地址。它在等待开始前已经存在，却一直保留保护到返回后，于是至少有一个核在这段读区间中跨过了被用作证明的上下文切换，和教学模型矛盾。若还有第二条公开路径能取到旧对象，或读者能睡眠、迁移且实现只看核切换，以上论证的前提就断了。对照[48:00 的回收难题](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2880)、[51:00 的切换证明](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3060)及[60:00 的读侧嵌套计数](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3600)。

`call_rcu` 只让调用者不必同步等在 C；对象仍要到 D 才能回收。`synchronize_rcu()` 则可能阻塞，不能拿着本不允许睡眠的自旋锁去等，更不能在同一类受保护读区间里同步等自己退出。

<form class="rag-reel" id="callback-debt" tabindex="-1" aria-labelledby="callback-debt-title">
<div class="rag-toolbar">
<strong id="callback-debt-title">写者不用等了，为什么内存却越用越多？</strong>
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
<figure class="diagram" id="callback-debt-full" title="全图 · 同一条队列的三种计数"><img src="assets/diagrams/callback-debt.svg" width="480" height="360" alt="自拟离散模型：每毫秒登记三件，前两毫秒没有可执行回调，从第三毫秒起每毫秒最多释放两件，且已有足够的到期对象。" /></figure>
<p><strong>同一条队列的三种计数</strong>自拟离散模型：每毫秒登记三件，前两毫秒没有可执行回调，从第三毫秒起每毫秒最多释放两件，且已有足够的到期对象。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="callback-debt-1" title="1 / 4　第一毫秒"><img src="assets/diagrams/callback-debt-1.svg" width="480" height="360" alt="假定旧版本已全部摘除。写者返回很快，三个旧对象仍在等待，相当于 12 KiB，尚不计回调自身开销。" /></figure>
<p><strong>第一毫秒</strong>假定旧版本已全部摘除。写者返回很快，三个旧对象仍在等待，相当于 12 KiB，尚不计回调自身开销。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="callback-debt-2" title="2 / 4　第二毫秒"><img src="assets/diagrams/callback-debt-2.svg" width="480" height="360" alt="又登记三件，相关宽限期尚未完成。积压增到六件；如果只测调用返回时间，就看不到这 24 KiB。" /></figure>
<p><strong>第二毫秒</strong>又登记三件，相关宽限期尚未完成。积压增到六件；如果只测调用返回时间，就看不到这 24 KiB。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="callback-debt-3" title="3 / 4　第三毫秒"><img src="assets/diagrams/callback-debt-3.svg" width="480" height="360" alt="先到的对象已可释放。回调释放了两件，同时增加三件，净积压又多一件。" /></figure>
<p><strong>第三毫秒</strong>先到的对象已可释放。回调释放了两件，同时增加三件，净积压又多一件。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="callback-debt-4" title="4 / 4　第四毫秒"><img src="assets/diagrams/callback-debt-4.svg" width="480" height="360" alt="累计登记十二件，已释放四件，仍有八件。只要每毫秒还多来一件，未回收内存就会继续增加。" /></figure>
<p><strong>第四毫秒</strong>累计登记十二件，已释放四件，仍有八件。只要每毫秒还多来一件，未回收内存就会继续增加。</p>
</div>
</div>
</form>

写入速率、宽限期和回调执行速率是三个参数。设平均每秒摘除 $r$ 个、每个 $s$ 字节，从摘除到实际回收的平均时间是 $W$ 秒。在**稳定、没有长期增长的积压**时，平均暂留字节量约为 $rsW$。例如每秒 2000 个、每个 4096 字节、平均 5 ms，约 10 个即 40 KiB。图中的到达率大于消化率，不能把这个稳态估计硬套进去。参看[54:00 的同步与回调](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3240)和[精读 §2.2 的批处理](#/c/mit-6.s081-2020/lec/lec23?v=materials)。

## 4. 旧值是允许的交错，还是接口错误？

回到开头。保留旧节点是有意的；在同一次重叠操作内，读者沿保存的旧指针取到 1，恰恰说明旧节点没有被破坏。若代码反复读取共享入口，就可能先选中旧版、再选中新版，不能把分别取得的字段拼成一次版本选择。[81:00 的问题](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t4860)说的是发布以后，不是所有旧读者退出以后。

RCU 首先让对象可安全访问，但可能仍需回答：

- **完整性：** 一个节点的多个字段是否来自同一版本？
- **新鲜度：** 接口是否允许操作期间继续使用旧配置？
- **跨对象一致性：** 连续查看两个节点，是否要求来自同一个全局快照？
- **业务资格：** 对象虽然尚未回收，是否已经逻辑删除、不能再用于新操作？

一次正确发布只能解决选定对象版本的可见性，不自动解决后面所有问题。论文据此提出增加间接层、obsolete 标志、版本检测与重试，见课程资料 §5。

同样，查找函数能返回什么取决于寿命契约：返回复制出的字符串通常可以；返回刚刚退出 RCU 临界区的节点内部地址则不可以。若确实需要长期持有，可由调用者维持保护范围，或在合法保护下转成独立的长期引用，但必须明确设计，不能默认裸指针永远有效。

<form class="rag-reel" id="borrowed-name" tabindex="-1" aria-labelledby="borrowed-name-title">
<div class="rag-toolbar">
<strong id="borrowed-name-title">函数返回的都是 char *，安全性一样吗？</strong>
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
<figure class="diagram" id="borrowed-name-full" title="全图 · 只比较两种寿命契约"><img src="assets/diagrams/borrowed-name.svg" width="480" height="360" alt="上路返回旧节点内部的地址，下路先复制字节再返回调用者拥有的存储。没有额外长期引用时，只有下路不依赖原节点。" /></figure>
<p><strong>只比较两种寿命契约</strong>上路返回旧节点内部的地址，下路先复制字节再返回调用者拥有的存储。没有额外长期引用时，只有下路不依赖原节点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="borrowed-name-1" title="1 / 4　先定位"><img src="assets/diagrams/borrowed-name-1.svg" width="480" height="360" alt="查找函数处于读侧临界区，指针 p 指向节点。可以查看它，也可以在这里复制其值。" /></figure>
<p><strong>先定位</strong>查找函数处于读侧临界区，指针 p 指向节点。可以查看它，也可以在这里复制其值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="borrowed-name-2" title="2 / 4　反例：只复制指针"><img src="assets/diagrams/borrowed-name-2.svg" width="480" height="360" alt="把 p 所指字符串的地址记进返回值，再退出读侧保护。此后写者可以合法地等待和回收，调用者却可能还没开始读。" /></figure>
<p><strong>反例：只复制指针</strong>把 p 所指字符串的地址记进返回值，再退出读侧保护。此后写者可以合法地等待和回收，调用者却可能还没开始读。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="borrowed-name-3" title="3 / 4　改为复制内容"><img src="assets/diagrams/borrowed-name-3.svg" width="480" height="360" alt="换一个接口，让调用者提供存储，在退出前复制字符并按约定处理长度和结尾。上路的悬空风险不再属于下路。" /></figure>
<p><strong>改为复制内容</strong>换一个接口，让调用者提供存储，在退出前复制字符并按约定处理长度和结尾。上路的悬空风险不再属于下路。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="borrowed-name-4" title="4 / 4　旧对象被回收"><img src="assets/diagrams/borrowed-name-4.svg" width="480" height="360" alt="设写者已摘除并等完相关读者。上路没有合法访问依据，下路持有的仍是自己的 CAT，不是新版本的实时视图。" /></figure>
<p><strong>旧对象被回收</strong>设写者已摘除并等完相关读者。上路没有合法访问依据，下路持有的仍是自己的 CAT，不是新版本的实时视图。</p>
</div>
</div>
</form>

把问题放进[66:00 的查找接口](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3960)：假定返回数组的地址指向 `node->name`，而不是复制后的独立存储。即使写者在查找函数返回一小时后才释放，程序也没有承诺调用者一定在一小时内用完。给裸指针设一个“应该够长”的延迟，不是生命周期证明。[精读 §3.2、§3.5](#/c/mit-6.s081-2020/lec/lec23?v=materials)分别展示 IP 选项复制和 PID 查找后保留长期引用。

## 5. 读多写少和写多读少，为什么方向相反？

| 访问形态 | 优先考虑的方向 | 成本移到哪里 |
|---|---|---|
| 读多写少、可容许完整旧版本 | RCU 与合适的发布/回收协议 | 构造、写者协调、宽限期与内存 |
| 写多读少的统计计数 | 每核计数，少见时全局汇总 | 读取总和与快照协调 |
| 频繁本地分配、偶尔跨核调剂 | 每核分区 | 缺货时的跨核协调 |
| 复杂原地更新、强互斥语义 | 先保留合适的锁，分析瓶颈再改 | 互斥等待，但证明相对直接 |

这不是性能排名。读路径长到业务工作占主导时，省下锁的收益也可能不大；写频繁时，复制与回收反而昂贵。论文的 6、89、6654 ns 是特定旧系统上的同步微基准，不是现代机器的常数；图 8 还有明确图文差异，见课程资料 §4。

本讲提到 locking 实验，是在对比每核分区思想。已有[实验说明](#/c/mit-6.s081-2020/lab/lock?v=zh)保持独立，本讲没有新增实验任务。

**换成每核计数试算。** 四个核各自计到 9、8、5、2，求和是 24。增加本地计数不必改同一共享整数；若业务需要“同一时刻的 24”，分四次无保护读却不一定给出快照。课堂举的做法是在统一次序下取齐相关锁再求和，宁肯让少有的读者付费。还须避免把不同核频繁写的槽挤进同一缓存行。对照[75:00 的分区思路](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t4500)。[84:00 的跨机追问](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t5040)另有一层通信成本，不是说在每台机器等一次核切换，就得到了分布式锁。

## 6. 易错点速查

- **“lock” 就会阻止写者？** `rcu_read_lock` 主要建立读侧保护范围，不能按普通互斥锁理解。
- **有屏障就能立即 free？** 屏障处理顺序，不能证明另一个核已放弃旧引用。
- **等待后再摘除也一样？** 不一样，等待期间仍可产生指向旧对象的新引用，证明起点错了。
- **加引用计数不会影响纯读性能？** 热点共享计数正是潜在的缓存行竞争来源。
- **看到旧值都是缓存没刷新？** 读者可能正合法访问被保留的旧对象，屏障不能把它变成新对象。
- **旧 slides 上的 API 拼法就能照抄？** 提纲与 slides 是教学材料；`rcu_synchronize` 等旧 slides 写法、课堂变量笔误不能替代实际 API 与代码核对。
- **所有 RCU 都必须“单指针提交”？** 这是本课最直接的版本替换模式；论文还组合其他机制，不是全部 RCU 使用方式的定义。

## 7. 自测：能给出反例，才算理解

<details><summary>新节点已经完整初始化，写者改完表头就 free(old)。还缺哪份证明？</summary>

缺旧对象寿命证明。读者可能在改表头之前已经保存 `old` 指针，随后继续访问。初始化正确与发布原子，都不能排除这位旧读者；必须先完成对应的宽限期或其他有效生命周期协议。

</details>

<details><summary>一个核持续进入新的读侧临界区，宽限期就永远结束不了吗？</summary>

不必如此。同步契约等待的是相应起点前已经存在的读者，不要求全系统同时没有读者。新读者按正确发布规则取得新对象，不妨碍旧对象的回收证明。具体实现仍需要各核或相关任务能够报告必要进展。

</details>

<details><summary>为什么普通“先检查 n≥0，再 n++”不能实现读锁？</summary>

在检查与更新之间，写者可能先把零改为 -1。无条件加一会破坏状态。CAS 必须用局部保存的预期值进行原子比较，若共享值变化就失败重试，而不是把几个独立读写误当成一次原子动作。

</details>

<details><summary>读者返回节点内的字符串指针，与返回复制出的字符串有什么本质区别？</summary>

前者继续依赖 RCU 节点的寿命，临界区退出后可能被回收；后者拥有独立存储，其寿命由副本自己的所有权规则决定。返回类型都是指针，不代表它们引用同一种生命周期。

</details>

<details><summary>用 RCU 保证信号量对象还没 free，是否足以允许操作它？</summary>

不够。它可能已被用户逻辑删除。内存存在性与对象是否仍有业务资格不同，论文的 obsolete 标志与相应并发协议就是为此引入的。见课程资料 §5.2。

</details>

<details><summary>异步回收越来越快地登记成功，为什么系统却可能更缺内存？</summary>

成功登记不代表回收完成。若登记速率长期超过宽限期与回调处理的消化能力，旧对象积压。必须把调用延迟、完成延迟和未回收内存分别测量，不能用其中一个替代其他两个。

</details>

<details><summary>本讲“禁止抢占”能改写成“RCU 关掉所有中断”吗？</summary>

不能。原片 61 分钟明确区分中断发生与由中断触发调度切换。这里只讨论一个不可抢占读侧教学模型，论文还提到允许抢占或睡眠的其他变体。

</details>

<details><summary>入口指向一份新对象，但另一张索引表还保留旧地址。等完一次宽限期足够吗？</summary>

不够。等待开始之后才从第二张表取得旧对象的读者，不在这次等待必须覆盖的集合中。先明确并撤销所有可能产生这种引用的路径，或让其他路径有独立的寿命协议。

</details>

<details><summary>旧读者进入后，写者先等待、再发布、随即 free。为什么等过也不行？</summary>

构造一位在第一次等待结束和发布之间进入的新读者即可。它仍可能获得旧指针，而且不受这次等待约束。对照[51:00 的切换论证](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3060)。

</details>

## 阅读定位与来源

| 想弄清的问题 | 去哪里读 |
|---|---|
| CAS 如何挡住插入的写者？ | [12:00–21:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t0720) |
| 只读访问为什么仍导致共享写？ | [21:00–30:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1260) |
| 三条 RCU 规则如何分别修复错误？ | [30:00–57:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1800) |
| 讲者对读者屏障有何未解决疑问？ | [45:00–48:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2700)；课程资料 §2.3 |
| 如何避免裸指针逃出保护范围？ | [63:00–69:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3780)；课程资料 §3.2、§3.5 |
| NMI、IP options、类型安全内存为何使用 RCU？ | 课程资料 §3 |
| 论文性能数据可信的范围是什么？ | 课程资料 §4 |
| 内存安全之外的语义如何处理？ | 课程资料 §5 |

主要来源为 Robert Morris 的 [2020 L23 提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-rcu.txt)、本讲 [88:06 视频](https://www.youtube.com/watch?v=KUwyCGMTeq8)，以及 McKenney、Boyd-Wickizer、Walpole 的[指定论文](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf)和 [FAQ](https://pdos.csail.mit.edu/6.S081/2020/lec/rcu-faq.txt)。按字幕与课堂画面整理，未逐句核听。示意图与算例为编者独立推演。课程提纲与 FAQ 依课程网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名改写；不据此推定外部论文及视频的翻译许可。

论文课表标签为 2013，FAQ 头写 2012，当前 PDF 含 2014/Linux 3.16 数据；原始版本差异保留在课程资料与来源清单中。2020 课表指定的 Adam Belay 2018 slides 仅用于核对，其中每核引用计数转换及可扩展交换律等未在本片完整讲授，未冒充课堂内容。本讲没有以共享 xv6 固定提交 `e23d53f` 作为录课工作树，也未运行实验或性能评测。
