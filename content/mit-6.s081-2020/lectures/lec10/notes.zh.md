---
source: 本讲英文 ASR、MIT 2020 官方提纲与板书、xv6 rev1 第 6 章及固定 2020 源码
video: Lecture 10 Multiprocessors and Locks · 92:56
status: 从两次归还空闲页推导锁的适用范围、实现、死锁与代价；时序图为机制推演，非运行记录
license: 课程提纲按 CC BY 3.0 US 署名改写；教材、源码与视频边界见页尾
---

# 第 10 讲 · 两次 kfree 都成功，空闲链却只长了一页

**初始有两个空闲页 H、T。两颗核各还一页，最后还能分配几页？** 先假设没有其他分配，也没有重复归还。课堂只删了 `kfree` 的锁，`kalloc` 的锁还在。要是你的理由是“头指针只有一个机器字，最后一次写总会写完整”，请沿图里的指针实际数一次。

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

<form class="rag-reel" id="free-overwrite" tabindex="-1" aria-labelledby="free-overwrite-title">
<div class="rag-toolbar">
<strong id="free-overwrite-title">kfree 两次都返回了，为什么只多了一页？</strong>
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
<figure class="diagram" id="free-overwrite-full" title="全图 · 只从 freelist 开始数"><img src="assets/diagrams/free-overwrite.svg" width="510" height="376" alt="两颗核各有一页要还，原来链上有 H、T。图中箭头代表内存中的指针；丢页以后，A 仍指向 H，但没有人再指向 A。" /></figure>
<p><strong>只从 freelist 开始数</strong>两颗核各有一页要还，原来链上有 H、T。图中箭头代表内存中的指针；丢页以后，A 仍指向 H，但没有人再指向 A。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="free-overwrite-1" title="1 / 4　CPU 0 先读旧头"><img src="assets/diagrams/free-overwrite-1.svg" width="510" height="376" alt="先假设删去 kfree 的锁。CPU 0 把 H 的地址写入 A 页开头的 next 字段，还没更新共享头。" /></figure>
<p><strong>CPU 0 先读旧头</strong>先假设删去 kfree 的锁。CPU 0 把 H 的地址写入 A 页开头的 next 字段，还没更新共享头。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="free-overwrite-2" title="2 / 4　CPU 1 插进来"><img src="assets/diagrams/free-overwrite-2.svg" width="510" height="376" alt="CPU 1 也读到了 H，而不是 A。给 B 写好后继后，即使剩下两次指针存储各自不可分割，也已经晚了。" /></figure>
<p><strong>CPU 1 插进来</strong>CPU 1 也读到了 H，而不是 A。给 B 写好后继后，即使剩下两次指针存储各自不可分割，也已经晚了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="free-overwrite-3" title="3 / 4　CPU 0 发布 A"><img src="assets/diagrams/free-overwrite-3.svg" width="510" height="376" alt="此刻沿共享头可以找到 A，归还 A 看似已经成功。观察一次中间结果不足以判断两次归还的整体效果。" /></figure>
<p><strong>CPU 0 发布 A</strong>此刻沿共享头可以找到 A，归还 A 看似已经成功。观察一次中间结果不足以判断两次归还的整体效果。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="free-overwrite-4" title="4 / 4　CPU 1 发布 B"><img src="assets/diagrams/free-overwrite-4.svg" width="510" height="376" alt="B.next 没有重新读取头指针。第二次发布令 A 不可达；如果两次发布的顺序反过来，丢的就是 B。" /></figure>
<p><strong>CPU 1 发布 B</strong>B.next 没有重新读取头指针。第二次发布令 A 不可达；如果两次发布的顺序反过来，丢的就是 B。</p>
</div>
</div>
</form>

原来能从头走到两页，结束后只能走到三页。即便每次写指针都完整，仍少了 `4 − 3 = 1` 页，也就是 4096 字节。**两个核写的是各自的 `next`，用来填写 `next` 的旧头却来自同一个地址。** 再把两次发布单独放进锁里仍然太迟：两边都已根据过时的头做好了决策。

这不是课堂 panic 的事后还原。[06:00 起，老师只删了 kfree 的锁](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t0360)；[09:00 起，系统能启动，随后 usertests 在 reparent2 处报 `uvmunmap: walk`](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t0540)；[12:00 起，板书推导一个足以证伪的时序](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t0720)。丢一页能证明程序不对，却不能凭这一条时序证实那次页表错误是怎样发生的。[对读 §6.1、图 6.1–6.2：逐项排出六种交错](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

## 1. 如果只锁最后一次写，谁会读到旧头？

把一把锁的职责写成下面四项，就能把零散的取锁调用变成可检查的设计：

| 要写清楚的事 | 对空闲页分配器的具体问题 |
|---|---|
| 共享对象 | 哪些路径读写 `kmem.freelist` 和链上的 `next`？ |
| 不变量 | 空闲页是否只出现一次，链是否有效，已经分配的页是否不在链中？ |
| 访问规则 | `kalloc` 和 `kfree` 是否都取得同一个 `kmem.lock`？ |
| 操作边界 | 获取旧头、接入或取出节点、发布新头，哪些步骤必须一起保护？ |

锁与数据没有硬件自动绑定关系。某个执行者拿着 `kmem.lock`，并不能阻止一个忘记取锁的执行者访问 `freelist`。互斥只对**遵守同一协议**的访问者成立。因此，“一个函数加锁了”不等于“这个数据结构已经受保护”。

可以用下面的证明骨架检查一次操作：

1. 取得锁后，依赖前一位持有者已经恢复的不变量。
2. 暂时修改结构；在此期间，其他遵守协议的操作无法进入。
3. 所有退出路径都恢复不变量，并正确释放锁。

注意第 3 项同时包含正常返回、失败返回。锁保证一次只进来一个，不会替临界区修复本身的逻辑错误。

换个方向再验一次。假设只有 `kalloc` 不守协议，两核都从 `H → T` 读出 H，又都在填充旧页之前把头设成 T。最终链表看起来完全正常，两个调用者却可能都拿到 H。**只检查链有没有环，查不出同一页被分配给两个人。** 比“每个指针都合法”更强的条件是：每一页在任一时刻都要有明确归属，分给某个调用者之后就不能还在空闲链里。

`kalloc.c` 还给出了反向提示。`kfree` 的填充在取得锁之前，`kalloc` 的填充在释放锁之后。使用者已经交出一页、分配器尚未把它接入共享链，或分配器刚把一页从链上摘走，这时整页可由当前操作独占；把长达 4096 字节的填充也放进锁里并非必需。**前提是没有双重释放或悬空写入。**

回到课堂：[18:00 起，临界区和大内核锁](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t1080)、[21:00 起，谁负责让数据与锁对应](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t1260)；[精读 §6.3：锁的粒度和保护对象](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

## 2. 两个目录各自加了锁，为什么还不够？

<form class="rag-reel" id="rename-gap" tabindex="-1" aria-labelledby="rename-gap-title">
<div class="rag-toolbar">
<strong id="rename-gap-title">两个目录各有锁，文件还会消失吗？</strong>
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
<figure class="diagram" id="rename-gap-full" title="全图 · 比较改名前和改名后"><img src="assets/diagrams/rename-gap.svg" width="504" height="365" alt="这是教学用的重命名语义，不是 xv6 的系统调用。左右画的是前后两个时刻，F 没有复制；观察者按约定同时保护两处再读。" /></figure>
<p><strong>比较改名前和改名后</strong>这是教学用的重命名语义，不是 xv6 的系统调用。左右画的是前后两个时刻，F 没有复制；观察者按约定同时保护两处再读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rename-gap-1" title="1 / 4　两个名字只用一个"><img src="assets/diagrams/rename-gap-1.svg" width="504" height="365" alt="把文件 F 从 d1/x 移到 d2/y。若 R 此时查看两个目录，应当只有旧名字能找到它。" /></figure>
<p><strong>两个名字只用一个</strong>把文件 F 从 d1/x 移到 d2/y。若 R 此时查看两个目录，应当只有旧名字能找到它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rename-gap-2" title="2 / 4　错误做法露出空档"><img src="assets/diagrams/rename-gap-2.svg" width="504" height="365" alt="先删 x 再释放 d1 的锁，还没添加 y。R 这时能同时锁住两处目录，得到一个不该被看见的快照。" /></figure>
<p><strong>错误做法露出空档</strong>先删 x 再释放 d1 的锁，还没添加 y。R 这时能同时锁住两处目录，得到一个不该被看见的快照。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rename-gap-3" title="3 / 4　重放一次，先锁住两处"><img src="assets/diagrams/rename-gap-3.svg" width="504" height="365" alt="写者按共同顺序取得两把锁，删掉 x 后暂不释放。虽然数据仍会经过空档，合规的 R 却无法进来。" /></figure>
<p><strong>重放一次，先锁住两处</strong>写者按共同顺序取得两把锁，删掉 x 后暂不释放。虽然数据仍会经过空档，合规的 R 却无法进来。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rename-gap-4" title="4 / 4　修改完再允许观察"><img src="assets/diagrams/rename-gap-4.svg" width="504" height="365" alt="写者加好 y，恢复约定后释放锁。R 再查看，得到的是完整的新状态。错误退出路径也要恢复约定。" /></figure>
<p><strong>修改完再允许观察</strong>写者加好 y，恢复约定后释放锁。R 再查看，得到的是完整的新状态。错误退出路径也要恢复约定。</p>
</div>
</div>
</form>

这里故意让读者 R 在同一个观察区间保护两处目录。若只是两次独立查找，之间允许发生改名，比如先查新名字、再查旧名字，两次都没找到也可能是正常的。**反例要先说清楚观察者有权要求什么。** 本例要排除的是一次合规的联合观察看见临时空档，并不承诺任意两次系统调用共享快照。

课堂的接口示例和“一开始拿齐所有锁”的追问见 [27:00 起，逐对象加锁](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t1620)、[30:00 起，隐藏中间状态](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t1800)、[33:00 起，锁的三种理解](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t1980)。[对读 §6.1、§6.4：从不变量走向锁顺序](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

三个常见误解需要分开：

- **临界区原子，不是指执行不能被任何东西打断。** 它首先是相对于采用同一同步协议的其他操作而言，不能观察到不完整更新。xv6 关闭本核中断是这套具体实现的额外安排。
- **锁不会回滚。** `release` 不提供事务撤销能力。临界区修改到一半遇到错误，需要代码自行恢复状态或完成有效的失败结果。
- **原子性不等于持久性。** 一次重命名在并发观察下不可分割，不代表机器断电后磁盘状态也自动完整；崩溃恢复是后续文件系统课程的另一个问题。

后两项是编者的概念区分，不是课堂额外演示。

## 3. acquire 为什么不能只做一次检查、一次写入？

先让两个核并排执行 `if (locked == 0) locked = 1`。时间顺序取“读 0、读 0、写 1、写 1”，最后锁字确实是 1，但有两人都认为自己成功了。把两行分别做成原子 load、原子 store 也不能排除这个顺序；要争的是**唯一一次把旧值 0 换成 1 的机会**。

<form class="rag-reel" id="swap-ledger" tabindex="-1" aria-labelledby="swap-ledger-title">
<div class="rag-toolbar">
<strong id="swap-ledger-title">两颗核写入的都是 1，谁知道自己赢了？</strong>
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
<figure class="diagram" id="swap-ledger-full" title="全图 · 锁的历史按地址排序"><img src="assets/diagrams/swap-ledger.svg" width="500" height="377" alt="把每次交换看作这个锁字历史上一个不可拆的动作。释放行只画锁字从 1 到 0，调用者不需要用返回值判胜负。" /></figure>
<p><strong>锁的历史按地址排序</strong>把每次交换看作这个锁字历史上一个不可拆的动作。释放行只画锁字从 1 到 0，调用者不需要用返回值判胜负。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="swap-ledger-1" title="1 / 4　核 0 换走 0"><img src="assets/diagrams/swap-ledger-1.svg" width="500" height="377" alt="交换前锁空闲。核 0 把 1 写入，拿回 0，跳出重试循环。胜负由读出的旧值决定。" /></figure>
<p><strong>核 0 换走 0</strong>交换前锁空闲。核 0 把 1 写入，拿回 0，跳出重试循环。胜负由读出的旧值决定。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="swap-ledger-2" title="2 / 4　核 1 换走 1"><img src="assets/diagrams/swap-ledger-2.svg" width="500" height="377" alt="即使核 1 刚才也发起了操作，在这条历史里它只能读到 1。写回同一个 1 没有把所有权转给它。" /></figure>
<p><strong>核 1 换走 1</strong>即使核 1 刚才也发起了操作，在这条历史里它只能读到 1。写回同一个 1 没有把所有权转给它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="swap-ledger-3" title="3 / 4　核 0 离开"><img src="assets/diagrams/swap-ledger-3.svg" width="500" height="377" alt="先清除调试用的持有者记录，满足释放顺序要求，再让锁字变回 0。" /></figure>
<p><strong>核 0 离开</strong>先清除调试用的持有者记录，满足释放顺序要求，再让锁字变回 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="swap-ledger-4" title="4 / 4　核 1 重试成功"><img src="assets/diagrams/swap-ledger-4.svg" width="500" height="377" alt="遇到 0 的这次交换才让核 1 进入。若还有别的核争抢，谁下次成功并没有先来先得的保证。" /></figure>
<p><strong>核 1 重试成功</strong>遇到 0 的这次交换才让核 1 进入。若还有别的核争抢，谁下次成功并没有先来先得的保证。</p>
</div>
</div>
</form>

对照固定快照 `spinlock.c` 注释的 `amoswap.w.aq a5, a5, (s1)`：`s1` 指向锁字，交换前 `a5` 给出 1，交换后 `a5` 带回旧值。只要锁字的历史中没有一次释放，第二个成功者就必须从一个早已变成 1 的字里再次取出 0，矛盾。这证明的是**互斥**，还不能证明等待时间有界。

![编者自绘：跨核互斥、同核中断与内存顺序](assets/lock-guarantees.svg)

图为编者依据 `spinlock.c` 与教材 §6.2、§6.5、§6.6 整理。三层各解决一类失败，不能互相替代。

| 层次 | 若去掉，会发生什么 | 不能用什么替代 |
|---|---|---|
| 原子获取锁字 | 两个核都读到 0，再都写 1，双双进入 | 只关闭本核中断，无法阻止另一个核 |
| 本核中断管理 | 中断打断持锁者，又等待同一锁，持锁者无法恢复执行 | 原子交换只能保证互斥，不能让被打断者继续运行 |
| 内存顺序约束 | 数据更新越过释放边界，下一位持有者看见未完成状态 | 锁字更新原子，不自动等于所有其他内存访问都有正确顺序 |

源码阅读时，应把获取和释放各看作一个序列：

**获取：** `push_off` → 检查是否已持有 → 原子交换循环 → 内存屏障 → 记录 CPU。

**释放：** 检查持有者 → 清除 CPU 记录 → 内存屏障 → 原子释放锁字 → `pop_off`。

`push_off` 必须在成功持锁之前；`pop_off` 必须在放锁之后。两处换位都会留下“已经持锁、却仍可被中断”的危险窗口。

回到课堂：[57:00 起，错误的 acquire](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t3420)、[60:00 起，把检查与置位合并](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t3600)、[66:00 起，实看汇编](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t3960)、[69:00 起，为什么要看旧值](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t4140)；[精读 §6.2：结构字段与交换指令](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

### 同核：中断会等谁？

<form class="rag-reel" id="irq-cycle" tabindex="-1" aria-labelledby="irq-cycle-title">
<div class="rag-toolbar">
<strong id="irq-cycle-title">只有一个 CPU，谁能跟 uartputc 抢同一把锁？</strong>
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
<figure class="diagram" id="irq-cycle-full" title="全图 · 把中断也画成一层执行"><img src="assets/diagrams/irq-cycle.svg" width="510" height="380" alt="L 表示 uart_tx_lock。图中假设原来允许中断，且由这个核处理下一次 UART 请求。橙线表示 S 级中断被屏蔽的区间。" /></figure>
<p><strong>把中断也画成一层执行</strong>L 表示 uart_tx_lock。图中假设原来允许中断，且由这个核处理下一次 UART 请求。橙线表示 S 级中断被屏蔽的区间。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="irq-cycle-1" title="1 / 4　故意留下一个窗口"><img src="assets/diagrams/irq-cycle-1.svg" width="510" height="380" alt="设想没有提前关本核中断。线程拿到锁后，UART 使这颗核跳到中断处理程序，原线程暂停。" /></figure>
<p><strong>故意留下一个窗口</strong>设想没有提前关本核中断。线程拿到锁后，UART 使这颗核跳到中断处理程序，原线程暂停。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="irq-cycle-2" title="2 / 4　等待自己的返回"><img src="assets/diagrams/irq-cycle-2.svg" width="510" height="380" alt="处理程序若自旋等 L，持有 L 的线程就无法恢复。这是去掉重入检查后的依赖环；固定实现若已记录本核为持有者，会先报错。" /></figure>
<p><strong>等待自己的返回</strong>处理程序若自旋等 L，持有 L 的线程就无法恢复。这是去掉重入检查后的依赖环；固定实现若已记录本核为持有者，会先报错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="irq-cycle-3" title="3 / 4　重新安排两条边界"><img src="assets/diagrams/irq-cycle-3.svg" width="510" height="380" alt="先 push_off，再尝试获取 L；释放锁字后才允许 pop_off 恢复中断。设备本身依然在工作，请求可以待决。" /></figure>
<p><strong>重新安排两条边界</strong>先 push_off，再尝试获取 L；释放锁字后才允许 pop_off 恢复中断。设备本身依然在工作，请求可以待决。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="irq-cycle-4" title="4 / 4　现在才允许接手"><img src="assets/diagrams/irq-cycle-4.svg" width="510" height="380" alt="若恢复后请求仍然有效，处理程序才进来。别核从未被这个 push_off 管住，跨核仍要靠原子取锁。" /></figure>
<p><strong>现在才允许接手</strong>若恢复后请求仍然有效，处理程序才进来。别核从未被这个 push_off 管住，跨核仍要靠原子取锁。</p>
</div>
</div>
</form>

违规重入有两种表现。若 `lk->cpu` 已经登记本核，固定实现的 `holding(lk)` 检查会触发 `panic("acquire")`；若所谓“先拿锁再关中断”的窗口落在锁字刚置 1、尚未登记持有者的缝隙，检查未必能识别，仍可能在交换循环里自旋。**调试字段不能代替抢占边界。**

这条反例只需一颗 CPU。反过来，另一核的 `uartintr` 同样可能进入 `uartstart`，所以即使关了本核中断，`uart_tx_lock` 仍要把检查 `LSR`、从软件队首取字节、推进读位置、通知等待者、写 `THR` 协调起来。固定快照的内核打印和回显走另一条同步路径，不能把这里的结论扩大成“它管了所有寄存器访问”。见 [51:00 起，UART 实例](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t3060)、[75:00 起，同核被打断](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t4500)和[第 9 讲的两条输出路径](#/c/mit-6.s081-2020/lec/lec09?v=notes)。

### 为什么恢复中断不能简单写成 intr_on？

这是**源码与教材补读**，课堂没有逐行展开嵌套计数。假设原来中断开启：

| 动作 | 当前 CPU 的 `noff` | 中断状态 |
|---|---:|---|
| 外层取得锁 A | 1 | 关闭，并保存进入前的开启状态 |
| 内层取得锁 B | 2 | 仍关闭 |
| 释放 B | 1 | 必须仍关闭，因为还持有 A |
| 释放 A | 0 | 恢复为进入最外层之前的状态 |

如果进入最外层前中断本来就关闭，最后也应继续关闭。`intena` 记录的是最外层之前的状态，不是要求每次 `release` 都打开中断。`noff` 更准确地说是 `push_off` 的嵌套计数，因为其他代码也可直接调用这一对接口。

这个“关”是本核 S 级中断屏蔽。2020 版 M 级 `timervec` 仍可短暂运行，但它只操作本核暂存区、计时器和软件中断标志等，不在 M 层去取 `tickslock`；真正调用 `clockintr` 的 S 层处理可以推迟。[精读 §6.5：对照 sys_sleep 与 clockintr](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

### 跨核：锁字已经正确，数据就一定正确吗？

设共享 `x = 7`，两名持有者各做一次加一，正确串行结果是 9。在一个**只有锁字原子、没有足够顺序保证的假想实现**中，甲先算好 8，写回还没对乙可见，清零锁字却先可见；乙取得锁也读到 7，算出 8。哪怕最终两次都写回，仍可能只有 8。这个反例讲的是别核能观察到什么，并非声称每台处理器一定按该次序发射指令。

固定实现通过 `__sync_synchronize()` 约束编译器和处理器在临界区两端的顺序。`__sync_*` 是编译器内建接口；不能只凭看到一条带 `.aq` 的指令，就把整段 C 代码对编译器、释放端与目标平台的要求都删掉。[78:00 起，重排](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t4680)、[84:00 起，aq/rl 追问](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t5040)、[87:00 起，编译器和硬件的区别](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t5220)并未给出可直接替换的实现。[精读 §6.6：表头已发布、后继却未初始化的另一种反例](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

## 4. 互斥都正确，为什么两边都走不动？

<form class="rag-reel" id="lock-cycle" tabindex="-1" aria-labelledby="lock-cycle-title">
<div class="rag-toolbar">
<strong id="lock-cycle-title">两把实现正确的锁，能不能一起卡死？</strong>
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
<figure class="diagram" id="lock-cycle-full" title="全图 · 沿环找释放者"><img src="assets/diagrams/lock-cycle.svg" width="500" height="376" alt="先读图例：锁指向持有它的人，线程指向它正在等的锁。甲要 B，B 在乙手上；乙要 A，A 在甲手上。" /></figure>
<p><strong>沿环找释放者</strong>先读图例：锁指向持有它的人，线程指向它正在等的锁。甲要 B，B 在乙手上；乙要 A，A 在甲手上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lock-cycle-1" title="1 / 4　先占住一端"><img src="assets/diagrams/lock-cycle-1.svg" width="500" height="376" alt="两个线程分别向相反方向移动文件，都需要同时持有两个目录的锁。甲先取得 A。" /></figure>
<p><strong>先占住一端</strong>两个线程分别向相反方向移动文件，都需要同时持有两个目录的锁。甲先取得 A。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lock-cycle-2" title="2 / 4　另一方从相反方向来"><img src="assets/diagrams/lock-cycle-2.svg" width="500" height="376" alt="乙先取得 B。当前没有谁在等待，但这次交错已经具备环的两个持有关系。" /></figure>
<p><strong>另一方从相反方向来</strong>乙先取得 B。当前没有谁在等待，但这次交错已经具备环的两个持有关系。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lock-cycle-3" title="3 / 4　两条等待边闭合"><img src="assets/diagrams/lock-cycle-3.svg" width="500" height="376" alt="若都坚持拿齐锁才做完操作并释放，谁也无法前进。取锁的原子性没有失效。" /></figure>
<p><strong>两条等待边闭合</strong>若都坚持拿齐锁才做完操作并释放，谁也无法前进。取锁的原子性没有失效。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lock-cycle-4" title="4 / 4　从头重放同一竞争"><img src="assets/diagrams/lock-cycle-4.svg" width="500" height="376" alt="要求二者都先 A 后 B。甲先得 A 时，乙只等 A，不能占住 B；甲可取 B，完成后再释放。" /></figure>
<p><strong>从头重放同一竞争</strong>要求二者都先 A 后 B。甲先得 A 时，乙只等 A，不能占住 B；甲可取 B，完成后再释放。</p>
</div>
</div>
</form>

“同一把锁至多一个持有者”是一种安全性质；“等待者最终能继续”是另一个问题。死锁中的每把锁完全可能都满足互斥，但所有参与者一起停住。

可以把取锁关系画成有向边：**持有 A 时还可能获取 B，就记 `A→B`**。如果另一路又建立 `B→A`，就存在形成循环等待的风险。全局一致的获取顺序，目的就是排除这样的环。

并不要求所有彼此无关的锁一定排进同一条总序。互不交叉的锁集合可以分别规定顺序；但不能只证明每个函数内部的两三行顺序正确，而忽略跨函数调用形成的新边。

审查一个持锁调用时，要补问：

- 被调用函数内部还会取得哪些锁？
- 这些锁与当前已经持有的锁是什么顺序？
- 被调用者会不会等待，而满足等待条件的执行者又需要当前这把锁？

不要把动画里的**现场等待图**与上面列规则的**锁顺序图**混用。前者有线程和锁，边表示这一次的占有与等待；后者只有锁，记录所有可能的嵌套获取。顺序图出现环是风险，不等于已经观测到某次死锁。反过来，若每个持有者只能申请严格更高顺位的锁，沿着假想的等待环顺位就要一路增加又回到原点，矛盾。这个证明排除的是这类嵌套取锁环，不保证没有其他等待依赖或饥饿。

[36:00 起，自我等待](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2160)、[39:00 起，两个目录反向取锁](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2340)、[42:00 起，M1 调 M2](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2520)、[45:00 起，总序和偏序](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2700)；[精读 §6.4：consoleintr 中隐藏的第二把锁](#/c/mit-6.s081-2020/lec/lec10?v=materials)。教学用的 `rename` 不是 xv6 已提供的系统调用。

## 5. 缩短持锁时间和减少共享，分别能省多少？

<form class="rag-reel" id="lock-cost" tabindex="-1" aria-labelledby="lock-cost-title">
<div class="rag-toolbar">
<strong id="lock-cost-title">把锁做得更快，能把 8 变成 4 吗？</strong>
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
<figure class="diagram" id="lock-cost-full" title="全图 · 先看持锁区的重叠"><img src="assets/diagrams/lock-cost.svg" width="502" height="376" alt="假定两颗核同时各归还一页，私有准备耗时 3，更新链表耗时 1，不计加解锁成本。黑线标持锁区，图中是分开链表的情形。" /></figure>
<p><strong>先看持锁区的重叠</strong>假定两颗核同时各归还一页，私有准备耗时 3，更新链表耗时 1，不计加解锁成本。黑线标持锁区，图中是分开链表的情形。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lock-cost-1" title="1 / 3　连准备也串行"><img src="assets/diagrams/lock-cost-1.svg" width="502" height="376" alt="如果准备与修改全在一把锁内，两核每次各用 4 个单位，第二次最早在 8 完成。" /></figure>
<p><strong>连准备也串行</strong>如果准备与修改全在一把锁内，两核每次各用 4 个单位，第二次最早在 8 完成。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lock-cost-2" title="2 / 3　缩短临界区"><img src="assets/diagrams/lock-cost-2.svg" width="502" height="376" alt="两核可以同时对私有页做准备。时刻 3 同时需要一把锁，只有一个能进；完工时刻降到 5。" /></figure>
<p><strong>缩短临界区</strong>两核可以同时对私有页做准备。时刻 3 同时需要一把锁，只有一个能进；完工时刻降到 5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lock-cost-3" title="3 / 3　再缩小共享范围"><img src="assets/diagrams/lock-cost-3.svg" width="502" height="376" alt="两核各自在独立链表上更新，时刻 4 都可完成。这是假设无跨链动作的一轮，不是实际加速比承诺。" /></figure>
<p><strong>再缩小共享范围</strong>两核各自在独立链表上更新，时刻 4 都可完成。这是假设无跨链动作的一轮，不是实际加速比承诺。</p>
</div>
</div>
</form>

图中不算取锁本身的开销，因而即使把原子指令加速到零耗时，也不能把一条共享链表头上的两次修改压成一次。对两次操作而言，单链从 8 降到 5 是把私有准备移出锁，双链从 5 降到 4 才是消除了这轮共享冲突。

减少几条取锁指令，与减少锁争用不是同一件事。若所有核仍需更新同一个共享链表头，换一把实现更快的锁，也不能让这些链表更新真正同时进行。

可以分三层考虑代价：

1. **临界区被串行化的时间。** 不相干的工作被放进锁里，也会延长别人等待的时间。
2. **等待方式。** 自旋会占用 CPU；临界区很长时，这种等待可能很浪费。
3. **共享数据的组织。** 将经常独立操作的数据拆开，才可能使多个核使用不同锁同时前进。

例如，把一条全局空闲链表改成每核链表，是改变共享结构；但本地链表耗尽后怎样从别处取得页，又会产生新的跨核协议。不能只宣布“每核一把锁，问题解决”。这些设计细节归[locking 实验指导](#/c/mit-6.s081-2020/lab/lock?v=guide)。

课堂建议的顺序是：先粗粒度保证正确 → 测量真实争用 → 针对瓶颈重构。见 [45:00 起，粒度取舍](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2700)、[48:00 起，先测量再拆分](#/c/mit-6.s081-2020/lec/lec10?v=draft&section=t2880)；[精读 §6.8：缓存行转移](#/c/mit-6.s081-2020/lec/lec10?v=materials)。不要把一次 `usertests` 通过当成无竞争证明，也不要把一次没有加速直接当成某把锁必有问题的证明。

## 6. 哪些内容需要继续读教材？

| 本讲没展开的细节 | 阅读位置 | 应抓住的问题 |
|---|---|---|
| 嵌套关闭中断与恢复原状态 | 课程资料 §6.5，`push_off/pop_off` | 为什么释放内层锁不能立刻开中断？ |
| 长操作与睡眠锁 | 课程资料 §6.7 | 等锁时谁让出 CPU？内部自旋锁何时释放？ |
| Pthreads 对内核的要求 | 课程资料 §6.8 | 一个线程阻塞或修改地址空间，其他线程怎么办？ |
| 缓存行转移与无锁代价 | 课程资料 §6.8 | 原子指令为何也可能很贵？无锁为何仍需顺序推理？ |
| 五道编程习题 | 课程资料 §6.9 | 去掉 kalloc/kfree 的锁各会造成什么？怎样测量并行性？ |

官方提纲列出过自旋等待、长临界区与 blocking locks，但视频主要讲到自旋锁实现、随后进入问答，没有逐段讲完睡眠锁实现。因此，睡眠锁的完整解释放在教材译文，不用提纲补造视频时间段。

**睡眠锁里包含一把自旋锁并不矛盾。** 内部自旋锁短暂保护“谁持有睡眠锁”等状态；等待者进入 `sleep` 时会释放它。持有睡眠锁的长期操作，并不是长期持有内部自旋锁。后续[线程切换](#/c/mit-6.s081-2020/lec/lec11?v=notes)与 [sleep/wakeup](#/c/mit-6.s081-2020/lec/lec13?v=notes)会进一步解释这条协议。

## 自测：先预测，再看答案

<details><summary>1. kfree 取 kmem.lock，kalloc 取另一把新锁，两个函数都有锁，够了吗？</summary>

不够。两把不同的锁不能互相排斥；双方仍会并发修改同一个 `freelist`。需要按共同的不变量使用同一协议，或真正重构数据与访问关系。

</details>

<details><summary>2. 给 locked 加 volatile，能修复“先检查 0、再写 1”的 acquire 吗？</summary>

不能。即使每次读取都实际发生，两个核仍可先后都读到 0，再各自写 1。缺少的是原子读改写，而不是“再读一次”的意愿。`volatile` 也不能替代跨线程同步所需的内存顺序。

</details>

<details><summary>3. acquire 先原子交换成功，再关闭中断，为什么不行？</summary>

两步之间锁已被持有，中断仍可发生。如果中断处理程序获取同一把锁，就会等待当前被它打断的代码；该代码无法恢复并释放锁。必须先关闭本核中断。

</details>

<details><summary>4. 一台机器只有一个 CPU，还会有并发问题吗？</summary>

会。中断与线程切换也能交错执行多个指令流。不存在多核同时执行，不等于多步骤更新天然不会被打断。具体使用关中断、调度约束还是锁，取决于执行环境；不能把内核的关中断方法直接搬到普通用户程序。

</details>

<details><summary>5. 所有锁都用原子指令实现，是否就不会死锁？</summary>

不会得到这个结论。原子指令保证单把锁的获取正确；多把正确的锁仍可形成循环等待。同核中断也可能等住被自己打断的持锁者。

</details>

<details><summary>6. 持锁者先清零 locked，再完成最后一次共享数据写入，会怎样？</summary>

下一位持有者可能已经进入，看到未完成状态，甚至和前一位的最后一次写入竞争。因此，数据更新必须在释放之前按同步语义完成；不能只看源代码排版，还要有编译器和硬件认可的顺序保证。

</details>

<details><summary>7. 为什么 UART 的锁不是只保护 uart_tx_w 一个变量？</summary>

队列内容、读写位置与发送推进存在共同关系。一个字符何时有效、哪个槽可复用、是否可以向 THR 写入，都必须一致协调。具体 `uartputc`/`uartintr` 路径见译稿 51:00–58:00；固定快照的同步输出路径另行区分。

</details>

<details><summary>8. 去锁后连续跑十次 usertests 都通过，可以宣布正确吗？</summary>

不可以。测试只检查那些实际发生的执行时序。课堂这次发生了 `uvmunmap: walk` panic，另一些时序可能仅丢页，也可能没有可见症状。需要访问协议、不变量推理与适当检测相结合。

</details>

<details><summary>9. 从外层进入前 SIE 已为 0。连续取 A、B，再依次释放 B、A。最后一次 pop_off 后能收 S 级中断吗？</summary>

仍不能。`noff` 经历 `0→1→2→1→0`，但最外层保存的 `intena` 是 0，最后不会调用 `intr_on()`。若进入前 SIE 为 1，则只有最后一次释放恢复它。

</details>

<details><summary>10. 甲持有 A 调用 f，f 内会拿 B；乙持有 B 调用 g，g 偶尔拿 C；丙持有 C 再拿 A。只看每个函数都没有重复取锁，能排除死锁吗？</summary>

不能。合并调用关系得到 `A→B→C→A`。若三个执行者先各持有一把，再同时尝试下一把，就有环路。要检查这些分支是否能一起发生，而不是只检查每个函数的直接调用。

</details>

## 来源与阅读边界

- **V10**：Frans Kaashoek，2020-10-07，视频 *6.S081 Fall 2020 Lecture 10: Multiprocessors and Locks*，`NGXu3vN7yAk`，92:56。课堂演示与校订见[中文译稿](#/c/mit-6.s081-2020/lec/lec10?v=draft)。依据英文自动字幕和既有校订，不声称逐句听音或复现课堂故障。
- MIT 课程材料按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名改写；不据此把许可延伸至视频。示例时序、联合观察、时间单位与动画为编者构造。
- **O10**：MIT 2020 [课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-lockv2.txt)与[板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-lock.pdf)，用于核对，不另行重复翻译。共享抓取件 Last-Modified 为 2025-09-05，不假定历史 URL 内容从录课以来未变。
- **B6**：Cox、Kaashoek、Morris，[*xv6* rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，第 6 章。全文、三幅图表、五道习题与 MIT 许可在[课程资料](#/c/mit-6.s081-2020/lec/lec10?v=materials)。
- **C20**：固定参考快照 [`e23d53f27f6e187732a92a2b4705639d1c260f05`](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，已读 `kernel/spinlock.h`、`spinlock.c`、`kalloc.c`、`uart.c`、`sleeplock.c`。另可直接核对 [kalloc.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/kalloc.c#L47-L82)、[spinlock.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/spinlock.c#L22-L112)、[uart.c](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/uart.c#L86-L196)、[kernelvec.S](https://github.com/mit-pdos/xv6-riscv/blob/e23d53f27f6e187732a92a2b4705639d1c260f05/kernel/kernelvec.S#L93-L126)；这些是教材核对树，不能用来认定录课工作树或任何实验分支。
- 自绘图仅为机制提炼，未使用课堂截图。关于 `volatile`、回滚与持久性的区分为编者补充；嵌套中断表依据已读教材与源码，不冒充课堂逐行演示。
- 源文件定位、哈希、页码、时间段对应见本讲 `sources/manifest.json` 和 `sources/coverage.json`。未运行 xv6、教材习题或实验；没有声称 lock 实验测试通过。
