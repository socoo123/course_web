---
source: MIT 6.S081 LEC15 Crash recovery；教材 rev1 §8.4–8.6；xv6-riscv e23d53f
license: 中文笔记与示意图为自主整理；讲义、教材、源码和视频的权利归属分列页底
status: 逐项复算课堂块写，区分假设掉电、正常安装与重启恢复，未在本地执行断电实验。
---

# 第 15 讲 · 写到第五块断电，文件里还有 hi 吗？

**新文件 x 已经建好；写 `hi` 的设备轨迹是 `3 4 5 2 45 595 33 2`。刚写完 45 就断电，重启后读到空文件、`h`，还是 `hi`？**

这是把一个假想的断电点放进[课堂 60:00–63:00 的真实轨迹](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3600)。先别看答案。5 次写里，一次写了位图，**一次都没把 `hi` 写到文件的数据块 595**。要回答这个问题，只需要查明重启时还可以从哪里取回数据，以及谁准许这么做。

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

## 1. 先改位图还是先改指针？

前置知识：能区分 inode、目录项、位图、数据块，以及缓存副本和磁盘副本。需要补习时先看[第14讲](#/c/mit-6.s081-2020/lec/lec14?v=notes)。

用“给文件增加一个数据块”作最小例子，设 inode 要引用块 `b`，位图要把 `b` 从空闲改成已占用。只把其中一个结构改到磁盘，会产生两种不同的错误：

| 崩溃后磁盘状态 | 后果 |
|---|---|
| 位图已占用，但没有 inode 引用 `b` | 泄漏：分配器不再使用它，文件也找不到它 |
| inode 已引用 `b`，位图仍为空闲 | 错误共享：以后可能再次分配 `b`，两个独立文件互相覆盖 |

<form class="rag-reel" id="alloc-half" tabindex="-1" aria-labelledby="alloc-half-title">
<div class="rag-toolbar">
<strong id="alloc-half-title">把写位图放在前面，崩溃就安全了吗？</strong>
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
<figure class="diagram" id="alloc-half-full" title="全图 · 分叉点是第一次落盘"><img src="assets/diagrams/alloc-half.svg" width="480" height="360" alt="文件 x 想追加一块。暂时只看两个元数据块，故意不用日志，分别在第一步后断电。" /></figure>
<p><strong>分叉点是第一次落盘</strong>文件 x 想追加一块。暂时只看两个元数据块，故意不用日志，分别在第一步后断电。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="alloc-half-1" title="1 / 4　还没有人用它"><img src="assets/diagrams/alloc-half-1.svg" width="480" height="360" alt="第 595 位是 0，x 和 y 都没有指向它。右侧只展开相邻三位，点号表示不关心。" /></figure>
<p><strong>还没有人用它</strong>第 595 位是 0，x 和 y 都没有指向它。右侧只展开相邻三位，点号表示不关心。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="alloc-half-2" title="2 / 4　先占位，丢了主人"><img src="assets/diagrams/alloc-half-2.svg" width="480" height="360" alt="位图已经是 1，x 的指针还没写。这一块没有文件能访问，分配器也会跳过它。" /></figure>
<p><strong>先占位，丢了主人</strong>位图已经是 1，x 的指针还没写。这一块没有文件能访问，分配器也会跳过它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="alloc-half-3" title="3 / 4　从旧状态改走另一条路"><img src="assets/diagrams/alloc-half-3.svg" width="480" height="360" alt="现在让指针先落盘、位图仍为 0。原文件已能找到这块，分配器却仍把它当空闲。" /></figure>
<p><strong>从旧状态改走另一条路</strong>现在让指针先落盘、位图仍为 0。原文件已能找到这块，分配器却仍把它当空闲。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="alloc-half-4" title="4 / 4　重启后 y 也拿到 595"><img src="assets/diagrams/alloc-half-4.svg" width="480" height="360" alt="两条独立指针指向同一内容块。此时再把位设成 1，已经无法告诉分配器谁才是原来的主人。" /></figure>
<p><strong>重启后 y 也拿到 595</strong>两条独立指针指向同一内容块。此时再把位设成 1，已经无法告诉分配器谁才是原来的主人。</p>
</div>
</div>
</form>

后者通常更危险。但仅把写入顺序反过来，不能得到“整次操作全部生效或全部不生效”的保证。想要的性质是：在恢复完成后，磁盘结构重新满足分配与引用之间的不变量。

这里的“一个块只属于一个文件”说的是独立文件的内容分配；合法硬链接是多个名字指向同一个 inode，并非这种错误共享。日志也不负责恢复已经烧毁的磁盘或重建丢失的进程内存。[课堂 15:00–21:00 用创建文件作例子](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t0900)；[21:00–27:00 转到位图与内容块](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t1260)。教材 §8.4 从反方向讲截断：把已占用的块还给分配器。

## 2. 日志保存新值，提交头决定是否采用

xv6 使用**物理重做日志**：记录修改后的完整块，以及每个块的正常磁盘位置。恢复时不重跑“分配一个 inode”“再追加一次”这样的高层动作，而是把确定的新字节复制到确定位置。

<form class="rag-reel" id="redo-cut" tabindex="-1" aria-labelledby="redo-cut-title">
<div class="rag-toolbar">
<strong id="redo-cut-title">把电源拔在第 5 次写之后</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="redo-cut-full" title="全图 · 恢复程序没有 RAM 线索"><img src="assets/diagrams/redo-cut.svg" width="480" height="360" alt="x 刚创建成功。下一笔给它写 hi，位图、数据块和 inode 是一个恢复单位。" /></figure>
<p><strong>恢复程序没有 RAM 线索</strong>x 刚创建成功。下一笔给它写 hi，位图、数据块和 inode 是一个恢复单位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="redo-cut-1" title="1 / 5　前三次：日志有了新字节"><img src="assets/diagrams/redo-cut-1.svg" width="480" height="360" alt="槽 3 到 5 是暂存地址。若此时重启，盘上 n 仍是 0，原位置也还是旧的。" /></figure>
<p><strong>前三次：日志有了新字节</strong>槽 3 到 5 是暂存地址。若此时重启，盘上 n 仍是 0，原位置也还是旧的。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="redo-cut-2" title="2 / 5　第四次：写出非零头"><img src="assets/diagrams/redo-cut-2.svg" width="480" height="360" alt="块 2 把三个槽与三个目的块配对。只要这次写已可靠完成，即使一个原位置也没动，结果也已决定。" /></figure>
<p><strong>第四次：写出非零头</strong>块 2 把三个槽与三个目的块配对。只要这次写已可靠完成，即使一个原位置也没动，结果也已决定。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="redo-cut-3" title="3 / 5　第五次：只装完第一块"><img src="assets/diagrams/redo-cut-3.svg" width="480" height="360" alt="现在位图已经改变，文件却还是空的。中间状态可以不一致，关键是重启时还有完整的修复依据。" /></figure>
<p><strong>第五次：只装完第一块</strong>现在位图已经改变，文件却还是空的。中间状态可以不一致，关键是重启时还有完整的修复依据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="redo-cut-4" title="4 / 5　恢复从第一槽开始"><img src="assets/diagrams/redo-cut-4.svg" width="480" height="360" alt="再写一次位图不会再分配一块；写的是整张位图的新映像。再断电仍从第一槽开始。" /></figure>
<p><strong>恢复从第一槽开始</strong>再写一次位图不会再分配一块；写的是整张位图的新映像。再断电仍从第一槽开始。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="redo-cut-5" title="5 / 5　原位置全新，才能写零"><img src="assets/diagrams/redo-cut-5.svg" width="480" height="360" alt="最后再写块 2。清的是有效数量，不必抹去 3、4、5 的字节。" /></figure>
<p><strong>原位置全新，才能写零</strong>最后再写块 2。清的是有效数量，不必抹去 3、4、5 的字节。</p>
</div>
</div>
</form>

**所以答案是 `hi`，还没有换行。** 3、4、5 是连续的日志槽，第四次写块 2 给出 `n = 3, block = [45,595,33]`。断电抹掉了缓存，不会抹掉这个映射。重启时把 3 送回 45，把 4 送到 595，把 5 送到 33。把断电点提前到第三次写后，答案就变成空文件。这里假设只执行图中的三笔，上一笔创建已经提交。

[回看 33:00–39:00：安装为何可中断](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t1980) · [48:00–54:00：write_log 和 write_head 的口头纠正](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t2880)。两个函数几乎同名，前者搬内容，后者才发布这张映射。

核心顺序可以写成：

$$
\text{全部日志数据持久化}
\prec \text{提交记录持久化}
\prec \text{任意原位置写入}
$$

最后还要满足：本事务的全部安装完成，才能持久化清零；清零完成，才能用同一个日志区写下一事务的数据。否则旧头可能指向新数据。

**内存里 `log.lh.n > 0` 不等于提交。** 它可能只是“本轮已经登记若干修改”。重启只读得到磁盘日志头，因此真正的提交点是 `write_head` 内的持久化写，而不是给字段赋值。[39:00–48:00 对照内存头、块缓存和磁盘头](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t2340)。

## 3. 用一张故障表证明全有或全无

以下推理依赖课堂的简化设备模型：提交决定原子写入，已完成写确实持久化，规定的顺序得到保证，不考虑静默损坏。

| 故障时刻 | 重启读到的头 | 为什么恢复正确 |
|---|---|---|
| 修改缓存时 | `n = 0` | 内存丢失；原位置仍是旧值 |
| 写了一部分或全部日志数据，但未提交 | `n = 0` | 忽略日志；原位置仍没改 |
| 非零头已持久化，尚未安装 | `n > 0` | 全部新数据已经在日志，完整重放 |
| 安装一半 | `n > 0` | 从头重放；已安装块写同样的内容 |
| 安装完成，清零前 | `n > 0` | 再安装一次仍是正确的新状态 |
| 清零后 | `n = 0` | 忽略旧日志数据；原位置已经全部更新 |

若恰好在写头时断电，原子写假设把状态归入写前或写后；不能出现半个可信提交决定。

反过来想：若设备先让非零头持久化，掉电却丢了日志槽 4，恢复会把那里的旧字节装入 595。`write_log` 先返回只是程序次序；得有设备的完成与排序保证，才能推出持久化次序。xv6 的课堂模型不处理这种设备违约。

幂等性的形式是，固定事务的安装函数 `R` 满足：

$$R(R(D)) = R(D)$$

这里的 `D` 是磁盘状态。它成立的原因是覆盖固定位置的新值，而不是执行次数被自动记住了。还要求恢复期间没有新文件系统修改插入；否则旧重放可能覆盖更新的值。反复在恢复途中崩溃，也只是不断尝试同一个 `R`。[54:00–60:00：为什么恢复时还可以断电](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3240)。

## 4. 两个字母和一次换行，为什么要写 22 块？

| 动作 | 改哪里 | 是否表示事务已持久化 |
|---|---|---|
| 修改 `bp->data` | RAM中的缓存内容 | 否 |
| `log_write(bp)` | RAM中的块号集合、pin引用 | 否 |
| `bwrite` | buffer对应的设备位置 | 取决于写的是日志数据、头还是原位置 |

<form class="rag-reel" id="echo-tape" tabindex="-1" aria-labelledby="echo-tape-title">
<div class="rag-toolbar">
<strong id="echo-tape-title">22 个块号里，为什么 2 出现六次？</strong>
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
<figure class="diagram" id="echo-tape-full" title="全图 · 先用两次写头切出一行"><img src="assets/diagrams/echo-tape.svg" width="480" height="360" alt="按课堂 62:30 的输出重排，每格一次块写，行尾数字是该行次数。蓝色写日志，绿色写原位，紫、橙两次都写块 2。" /></figure>
<p><strong>先用两次写头切出一行</strong>按课堂 62:30 的输出重排，每格一次块写，行尾数字是该行次数。蓝色写日志，绿色写原位，紫、橙两次都写块 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="echo-tape-1" title="1 / 3　第一行不是写 hi"><img src="assets/diagrams/echo-tape-1.svg" width="480" height="360" alt="创建新文件：33 是新文件 inode 所在块，46 是目录内容，32 是目录 inode 所在块。" /></figure>
<p><strong>第一行不是写 hi</strong>创建新文件：33 是新文件 inode 所在块，46 是目录内容，32 是目录 inode 所在块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="echo-tape-2" title="2 / 3　第二行只分配一次"><img src="assets/diagrams/echo-tape-2.svg" width="480" height="360" alt="45 是位图；595 先清零再装入 hi；33 更新文件指针和长度。两个字母属于一次 write。" /></figure>
<p><strong>第二行只分配一次</strong>45 是位图；595 先清零再装入 hi；33 更新文件指针和长度。两个字母属于一次 write。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="echo-tape-3" title="3 / 3　第三行少了两次块写"><img src="assets/diagrams/echo-tape-3.svg" width="480" height="360" alt="写换行仍用同一个数据块，长度要变，位图不用再改。少了一个日志副本和一次原位安装。" /></figure>
<p><strong>第三行少了两次块写</strong>写换行仍用同一个数据块，长度要变，位图不用再改。少了一个日志副本和一次原位安装。</p>
</div>
</div>
</form>

因此，`log_write` 的打印次数既不是实际磁盘写次数，也不是不同块数。设一组操作对相同 inode 块改了5次，只要都在同一事务里，**吸收后只占一个日志槽位，提交最终内容**。

在无并发、没有其他设备写的简化计数中，若事务涉及 `k` 个不同 home blocks，则一次正常非空提交的块写数量为：

$$k + 1 + k + 1 = 2k + 2$$

分别是日志数据、非零头、安装、清零。这个式子不计算磁盘读取、缓存命中、设备内部行为，也不是吞吐性能保证。把 `k = 3, 3, 2` 分别代入，得到 `8 + 8 + 6 = 22`。22 中有 6 次都是写头。`k = 0` 不能套公式，普通空组的 `commit()` 会直接跳过写入；启动恢复清头是另一条路径。

[63:00–66:00 的口头更正](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3780)很重要：`user/echo.c` 按参数调用 `write`，随后单独写空格或换行。`h` 与 `i` 不是两次字符写。打印的是 `bwrite`，所以也不能从第一行倒推出 `begin_op` 在哪一刻运行。

## 5. pin 不是锁，也不是“已经落盘”

对未提交的修改块，有两个不能做的动作：

1. 丢掉缓存副本：尚未写日志时，它可能是新数据的唯一副本。
2. 先写回原位置再淘汰：这绕过提交点，会把部分事务暴露给崩溃。

<form class="rag-reel" id="buffer-hold" tabindex="-1" aria-labelledby="buffer-hold-title">
<div class="rag-toolbar">
<strong id="buffer-hold-title">写一个新块，为什么只需要一次 pin？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="buffer-hold-full" title="全图 · 跟踪两种计数来源"><img src="assets/diagrams/buffer-hold.svg" width="480" height="360" alt="只画目标块 595，假设无其他引用。登记表属于内存；顶部的箭头代表实际持有的引用。" /></figure>
<p><strong>跟踪两种计数来源</strong>只画目标块 595，假设无其他引用。登记表属于内存；顶部的箭头代表实际持有的引用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="buffer-hold-1" title="1 / 5　先清零"><img src="assets/diagrams/buffer-hold-1.svg" width="480" height="360" alt="balloc 已登记位图 45，bzero 用 bread 取得新块并清零。此时只有调用者持有引用。" /></figure>
<p><strong>先清零</strong>balloc 已登记位图 45，bzero 用 bread 取得新块并清零。此时只有调用者持有引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="buffer-hold-2" title="2 / 5　log_write 记一次"><img src="assets/diagrams/buffer-hold-2.svg" width="480" height="360" alt="第一次在本组见到 595，增加槽和 pin。引用计数从 1 变 2。" /></figure>
<p><strong>log_write 记一次</strong>第一次在本组见到 595，增加槽和 pin。引用计数从 1 变 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="buffer-hold-3" title="3 / 5　brelse 后还剩一个"><img src="assets/diagrams/buffer-hold-3.svg" width="480" height="360" alt="清零函数返回，释放访问权。另一个操作能加锁访问同一块，但回收器不能拿走它。" /></figure>
<p><strong>brelse 后还剩一个</strong>清零函数返回，释放访问权。另一个操作能加锁访问同一块，但回收器不能拿走它。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="buffer-hold-4" title="4 / 5　把 hi 填回同一个块"><img src="assets/diagrams/buffer-hold-4.svg" width="480" height="360" alt="writei 重新取得它，引用回到 2。重复登记被吸收，计数不会变成 3；释放后又只剩 pin。" /></figure>
<p><strong>把 hi 填回同一个块</strong>writei 重新取得它，引用回到 2。重复登记被吸收，计数不会变成 3；释放后又只剩 pin。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="buffer-hold-5" title="5 / 5　正常安装时成对释放"><img src="assets/diagrams/buffer-hold-5.svg" width="480" height="360" alt="后来也登记了 33。提交期间临时访问会增减引用，安装 595 后解除 pin 并释放访问引用，计数归零。" /></figure>
<p><strong>正常安装时成对释放</strong>后来也登记了 33。提交期间临时访问会增减引用，安装 595 后解除 pin 并释放访问引用，计数归零。</p>
</div>
</div>
</form>

`bpin` 增加 buffer 的 `refcnt`，使原调用者 `brelse` 后它仍不能被回收；固定快照的 `bget` 只选择 `refcnt == 0` 的槽位。pin 保证的是**缓存对象的生存期**，buffer 的 sleep lock 负责对内容访问互斥，二者不能互相替代。

同一个块重复 `log_write` 只在第一次登记时 pin；否则吸收多次更新后仅解除一次 pin，会留下错误的引用计数。正常提交的安装路径在适当时刻 unpin。[课堂 66:00–72:00 的淘汰问题](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t3960)见 `bio.c` 与教材 §8.6。

> 版本提醒：参考提交 `e23d53f` 的 `install_trans(void)` 在恢复路径也会调用 `bunpin`；课堂51:00的画面已经显示 `install_trans(1)`。不能用旧快照的签名推断录课树完全相同，也不能把重启后“重新读取的buffer”说成仍持有上次运行的pin引用。[资料页](#/c/mit-6.s081-2020/lec/lec15?v=materials)按 `buf.h` 与 `bio.c` 逐次计算了这条旧路径的计数变化。

## 6. 预留的是完成能力，不是写满以后再想办法

单个操作开始后可能已改了一些共享结构。如果半途发现日志满了，不能提交半个操作，也不能简单返回错误而放任已有修改。因此必须先保证它有机会完成。

固定参考代码的入口检查为：

```c
log.lh.n + (log.outstanding + 1) * MAXOPBLOCKS > LOGSIZE
```

满足时，新操作睡眠。记当前不同块数为 `n`，已进入且未结束的操作数为 `o`，每项保守上界为 `M`，入口使用的容量界为 `L`，放行要求是：

$$n + (o+1)M \le L$$

<form class="rag-reel" id="log-credit" tabindex="-1" aria-labelledby="log-credit-title">
<div class="rag-toolbar">
<strong id="log-credit-title">明明只用了四槽，为什么还要睡眠？</strong>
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
<figure class="diagram" id="log-credit-full" title="全图 · 把上界也放上刻度"><img src="assets/diagrams/log-credit.svg" width="480" height="360" alt="深色是本组实际登记量，蓝色是旧操作的保守预留，紫色是待决申请。虚线是入口常量，不是磁盘最后一格。" /></figure>
<p><strong>把上界也放上刻度</strong>深色是本组实际登记量，蓝色是旧操作的保守预留，紫色是待决申请。虚线是入口常量，不是磁盘最后一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-credit-1" title="1 / 4　旧操作要能收尾"><img src="assets/diagrams/log-credit-1.svg" width="480" height="360" alt="设当前 n = 4，A、B 还在操作。入口算式对它们各计 10，不扣已经动过的块。" /></figure>
<p><strong>旧操作要能收尾</strong>设当前 n = 4，A、B 还在操作。入口算式对它们各计 10，不扣已经动过的块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-credit-2" title="2 / 4　C 想加入"><img src="assets/diagrams/log-credit-2.svg" width="480" height="360" alt="加 10 后估计达到 34，超过 30。若允许三个操作都先做一半，未必有办法完成任意一个。" /></figure>
<p><strong>C 想加入</strong>加 10 后估计达到 34，超过 30。若允许三个操作都先做一半，未必有办法完成任意一个。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-credit-3" title="3 / 4　B 不再修改，先结束"><img src="assets/diagrams/log-credit-3.svg" width="480" height="360" alt="A 仍在，所以没有提交。B 释放预留，唤醒等待者；已登记的块还属于本组。" /></figure>
<p><strong>B 不再修改，先结束</strong>A 仍在，所以没有提交。B 释放预留，唤醒等待者；已登记的块还属于本组。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="log-credit-4" title="4 / 4　C 醒来重新验算"><img src="assets/diagrams/log-credit-4.svg" width="480" height="360" alt="假定尚无别的新变化，也未在提交。4 加 A 和 C 各 10，共 24，通过入口检查。" /></figure>
<p><strong>C 醒来重新验算</strong>假定尚无别的新变化，也未在提交。4 加 A 和 C 各 10，共 24，通过入口检查。</p>
</div>
</div>
</form>

- `+1` 预留新操作的完整最坏需求。
- `oM` 给现有操作保留继续执行的空间；它并不精确减掉每项已经用过的配额，因此是保守估计。
- `n` 计算本轮已经登记的不同块，可能包含已结束但尚未组提交的操作留下的修改。
- 醒来后需要重新检查；被唤醒不等于条件必然满足。

课堂把日志简称为30块。实现还受物理日志大小减去头部的约束：`log_write` 检查 `log.size - 1`。`LOGSIZE=30`、`NBUF=30` 这两个相同的常量，也不是“任意并发负载绝不会耗尽buffer”的证明。课后问答实际确认了无空闲buffer会panic；不能据此宣称已有完善的资源不足处理。[84:00–90:00 的追问](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t5040)正好检验这个边界。

大 `write` 则先在 `filewrite` 中切成小事务。固定快照按 inode、间接块、分配位图及非对齐余量计算一段的上限；不是简单地把“日志能放多少数据块”全部给用户数据。无其他写者时，崩溃可能留下已完成的一段前缀，但每一段自己的结构更新仍要完整。按这个版本，每段最多 `(10−1−1−2)/2 × 1024 = 3072` 字节。对齐时覆盖三块；若从块尾开始写，就可能碰到四块。见[72:00–78:00 文件写入与并发容量](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t4320)，以及[资料页的 6400 字节算例](#/c/mit-6.s081-2020/lec/lec15?v=materials)。

## 7. 为什么等 outstanding 归零

`log.outstanding` 数的是进入 `begin_op`、尚未执行完 `end_op` 的操作，并不是“日志有多少块”。`end_op` 把它减为零时，说明没有操作还会继续修改当前事务涉及的缓存数据，这时才适合取最终块映像并提交。

<form class="rag-reel" id="last-end" tabindex="-1" aria-labelledby="last-end-title">
<div class="rag-toolbar">
<strong id="last-end-title">先返回的 A 能只把自己的 inode 写出去吗？</strong>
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
<figure class="diagram" id="last-end-full" title="全图 · 一次写出的单位是整块"><img src="assets/diagrams/last-end.svg" width="480" height="360" alt="A、B 各改一个 inode，却共享同一块。底部只展开块中的两个字段；时间从左至右。" /></figure>
<p><strong>一次写出的单位是整块</strong>A、B 各改一个 inode，却共享同一块。底部只展开块中的两个字段；时间从左至右。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="last-end-1" title="1 / 4　两个操作进入同一轮"><img src="assets/diagrams/last-end-1.svg" width="480" height="360" alt="它们可以在不同时间分别持锁改这块。B 改完乙的一部分，还需修改其他块。" /></figure>
<p><strong>两个操作进入同一轮</strong>它们可以在不同时间分别持锁改这块。B 改完乙的一部分，还需修改其他块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="last-end-2" title="2 / 4　A 先执行 end_op"><img src="assets/diagrams/last-end-2.svg" width="480" height="360" alt="在途数从 2 降到 1。若马上写整个块，会把 B 的部分修改也带到盘上。" /></figure>
<p><strong>A 先执行 end_op</strong>在途数从 2 降到 1。若马上写整个块，会把 B 的部分修改也带到盘上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="last-end-3" title="3 / 4　B 也结束才封住本轮"><img src="assets/diagrams/last-end-3.svg" width="480" height="360" alt="在途数变 0，B 负责提交。此时 C 即使有空间也要等，不能再修改这一批缓冲区。" /></figure>
<p><strong>B 也结束才封住本轮</strong>在途数变 0，B 负责提交。此时 C 即使有空间也要等，不能再修改这一批缓冲区。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="last-end-4" title="4 / 4　清头以后再接纳"><img src="assets/diagrams/last-end-4.svg" width="480" height="360" alt="提交者撤销 committing 并唤醒等待者。C 重查条件通过后进入，前一轮已不再依赖旧缓存。" /></figure>
<p><strong>清头以后再接纳</strong>提交者撤销 committing 并唤醒等待者。C 重查条件通过后进入，前一轮已不再依赖旧缓存。</p>
</div>
</div>
</form>

一个比“保持顺序”更具体的理解方法如下，属于编者依据源码的推导：

1. 两个并发调用修改不同 inode，但两个 inode 恰好位于同一个磁盘块。
2. buffer cache 对这个块只有一个副本，其中可能同时包含两个调用已做的部分修改。
3. 如果第一个调用结束就把整个块提交，也会把第二个尚未完成调用的一部分状态带到磁盘。
4. 若第二个调用的其他块没跟着提交，崩溃原子性就被破坏。

等待所有在途操作结束，再组提交整个块集合，是 xv6 对这个共享块问题的简单解法。提交时 `committing` 阻止新操作进入，保证取快照及安装期间没有新修改混入。最后一个 `end_op` 在 `log.lock` 下置标志，**释放自旋锁以后**才调用可能睡眠的 `commit`；返回后重新加锁，清标志、唤醒等待者。[81:00–84:00 的代码走读](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t4860)把这两个保护区间分得很清楚。

另一个层次是跨操作依赖：看到某个结果后才写“完成”标志，恢复不能只留下完成标志而丢掉结果。文本提纲用 `echo 99 > result ; echo done > status` 说明这一点。[课堂 78:00–81:00](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t4680)及片尾讲了顺序问题，但没有把上面的“共享inode块”例子完整展开；它是本笔记的源码推导，不冒充课堂问答。

组提交也意味着：某个非最后结束的调用可以先返回，而本组尚未持久化。**崩溃一致性、调用返回、应用级持久性保证不是同一个概念。** xv6这里也没有通用的运行中事务回滚接口；不能把redo恢复当成任何失败路径都能自动撤销。

## 8. 阅读与实验路线

重做一次断电推理时，先遮住故障表，分别在第 3、4、5、8 次块写后画出磁盘头和原位置。再把**第一处断电**改成恢复中断，检查第二次重启还能否从盘上确定同一个结果。

指定阅读全文见[本讲课程资料](#/c/mit-6.s081-2020/lec/lec15?v=materials)。其余第8章只链接[第14讲课程资料](#/c/mit-6.s081-2020/lec/lec14?v=materials)。

接着阅读[fs 实验说明](#/c/mit-6.s081-2020/lab/fs?v=zh)与[实验指导](#/c/mit-6.s081-2020/lab/fs?v=guide)。增加文件寻址能力时，需要继续思考新增间接块及位图修改怎样进入事务，不能把独立参考快照当成实验分支直接替换。公共工具与教材版本见[公共资料](#/c/mit-6.s081-2020)。

## 自测：给出原因，再展开答案

<details><summary>1. 日志数据已全部写盘，内存n也大于0，为什么事务仍可能被恢复程序忽略？</summary>

磁盘日志头还可能是0。恢复只能依据持久化的提交决定，不能知道断电前RAM里的n。此时原位置尚未改变，所以忽略准备好的日志数据是安全的。

</details>

<details><summary>2. 安装完一半后重启，为什么不需要在日志里保存“已安装到第几块”？</summary>

已提交日志保存确定的新块映像及其目的块号。再覆盖一次同样的位置，结果不变。重放必须先于正常文件系统活动，且只有全部安装完成后才能清零头。

</details>

<details><summary>3. 一个事务对同一块调用了10次log_write，会写10份日志数据吗？</summary>

不会。吸收只登记一次块号，保留缓存中的最终内容，并只为首次登记增加pin引用。若事务还修改其他块，仍需分别登记它们。

</details>

<details><summary>4. n=4、o=2、M=10、L=30时，入口是否允许再加入一个操作？若不允许，为什么不能先把已有4块安装掉？</summary>

不能放行，因为4+(2+1)×10=34大于30。已有操作可能还未结束，当前4块可能只是部分修改；提前安装会违反提交顺序。等待是为了让已获准的操作先完整结束，而不是把半个事务赶到磁盘。

</details>

<details><summary>5. 用大write写入整份数据库文件，成功调用一次就说明断电后整份文件全新或全旧吗？</summary>

不说明。xv6将大write切成多段事务，每段保证自己的结构一致性，整个调用可能留下已完成部分。应用需要的整体事务语义不能从这个日志机制自动推出。

</details>

<details><summary>6. 为什么brelse之后修改块仍应留在缓存？pin可以代替buffer锁吗？</summary>

日志持有额外pin引用，防止尚未提交的新数据被回收。pin不保证互斥；buffer锁负责安全访问内容，refcnt负责可否回收，作用不同。

</details>

<details><summary>7. 先清零日志头，再安装最后一个块，只有一行之差，为什么不安全？</summary>

在这两步之间崩溃，恢复读到0就忽略日志，而原位置仍只更新了一部分。必须先安装全部块，再持久化清零。反过来，先全部安装、还没清零就崩溃，重复安装安全。

</details>

<details><summary>8. 两个并发调用修改不同文件，为什么不能仅凭“不是同一个文件”就单独提交先结束者？</summary>

不同inode可能共享一个磁盘块，位图块也常共享；缓存的整个块可能混有另一个调用尚未完成的修改。此外还可能存在可观察的操作依赖。独立提交需要额外设计，xv6通过等在途操作归零再组提交简化推理。

</details>

<details><summary>9. 两次重启都读到 n = 0，为什么一次看到空文件，另一次却看到 hi？</summary>

`n = 0` 只说没有待重放的事务，不说明原位置是新是旧。写非零头之前，原位置未动；全部安装并清头之后，原位置已是新值。要判结果，必须结合断电点与原位置。

</details>

<details><summary>10. 假定把覆盖改成“把文件长度加二”，恢复到一半再断电，有什么新问题？</summary>

第二次恢复可能把同一次追加算两遍；长度从 0 到 2 再到 4。`长度 := 2` 与 `长度 += 2` 在第一次执行后看似相同，只有前者无需额外进度信息就能安全重复。

</details>

下一讲把“提交、安装、回收”拆到不同时间，追问允许新调用进入时怎样保存旧版本，见[第 16 讲](#/c/mit-6.s081-2020/lec/lec16?v=notes)。

## 来源与核对边界

- [MIT 6.S081 2020课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)：LEC15，Crash recovery，2020-10-28，Frans Kaashoek。
- 课堂时间定位依本讲 90:30 视频的原语言自动字幕和译稿；不是逐句核音。片尾学生仍在提问，不能补写教师未录到的回答。课堂来源与截图均放在[中文译稿](#/c/mit-6.s081-2020/lec/lec15?v=draft)。
- 教材 rev1 §8.4–8.6，已读全文并看84–87页，译文和MIT许可放在课程资料。
- [官方文本提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.txt)首行写2019 Lecture 13，作为2020课表链接资料辅助核对；[板书PDF](https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf)10页已查看。文本提纲另提到同步写、延迟安装、整块日志、`unlink`容量等权衡；其中`unlink`的指定阅读解释见资料§8.5，其他性能方向留待第16讲，不声称本片逐项讲完。
- 源码：[xv6-riscv固定提交e23d53f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)。已读`log.c`、`bio.c`，并核对相关调用、常量和echo。录课树的安装接口与此快照不同，未将快照当作实验分支。没有运行内核、故障注入或实验测试。
- 动画为编者自绘；块写编号取自课堂，拔电点、并发次序与数值推演不是故障实测。MIT 课程网页标示 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，不据此认定视频开放授权；教材与源码按各自 MIT 许可。
