---
source: MIT 6.824 Spring 2021 L12；2021 英文字幕、讲义与 FAQ；Thekkath、Mann、Lee 的 Frangipani 论文（SOSP 1997）
license: 自主中文学习笔记；论文全文翻译授权未确认。视频独立元数据为 CC Attribution、具体版本未明；课程自有文字为 CC BY 3.0 US。
status: 完整字幕文本和 14 页论文已读，全部论文图表已看实际页面；译稿附原片定格；未核音。分组讨论不能恢复，论文租约迟到写漏洞保留，不把其原型表述成无条件正确的完整实现。未运行实验。
---

# Frangipani：文件已经改好，为什么磁盘上还是旧分数？

在工作站 A 把成绩文件 `f` 里的 80 改成 85，保存程序的普通 `write` 已返回，没有 `fsync`。换到图书馆的 B，马上运行 `cat f`。底层共享盘 Petal 里还是 **80**。如果中间没有故障，B 能把 80 打出来吗？如果这时 A 断电，答案会变吗？

## 1. 先查锁表，再查磁盘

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
</style>

<form class="rag-reel" id="sticky-owner" tabindex="-1" aria-labelledby="sticky-owner-title">
<div class="rag-toolbar">
<strong id="sticky-owner-title">A 已经 idle，B 还在等什么？</strong>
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
<figure class="diagram" id="sticky-owner-full" title="全图 · 读者等的是一次交接"><img src="assets/diagrams/sticky-owner.svg" width="456" height="406" alt="锁表最终归 B，A 已失效，B 从正式块读出 85。" /></figure>
<p><strong>读者等的是一次交接</strong>先让 A 把 85 写回并放锁，再把锁授给 B。两条竖箭头不是 A 到 B 的直接传输，而是经 Petal 的写与读。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sticky-owner-1" title="1 / 4　在本机修改"><img src="assets/diagrams/sticky-owner-1.svg" width="456" height="406" alt="A 为 busy，内容 85，盘上仍为 80。" /></figure>
<p><strong>在本机修改</strong>A 持独占锁，正在操作 f。只要权限仍有效，最新内容可以暂时只在 A。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sticky-owner-2" title="2 / 4　程序用完了，工作站没交锁"><img src="assets/diagrams/sticky-owner-2.svg" width="456" height="406" alt="A 为 idle，B 等待，锁服务仍记 A。" /></figure>
<p><strong>程序用完了，工作站没交锁</strong>A 标为 idle。B 来请求，锁服务向 A 发 revoke，而不是立即改 owner。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sticky-owner-3" title="3 / 4　数据先到共享盘"><img src="assets/diagrams/sticky-owner-3.svg" width="456" height="406" alt="A 写回 85，B 仍未获准使用缓存。" /></figure>
<p><strong>数据先到共享盘</strong>A 等本次操作完成，再写回脏数据，等确认后才能 release。这里暂时收起相关元数据的日志步骤。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sticky-owner-4" title="4 / 4　再交出权限"><img src="assets/diagrams/sticky-owner-4.svg" width="456" height="406" alt="锁归 B，B 读到盘上的 85。" /></figure>
<p><strong>再交出权限</strong>A 使旧缓存失效，锁服务收到 release 后把权限给 B。B 在 grant 之后从 Petal 读取。</p>
</div>
</div>
</form>

这是把[成绩文件与 cat 命令 · 16:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t0960)改成可复算的两个数。[两张锁表 · 21:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t1260)分别回答“工作站此刻在用吗”和“谁还握有权限”。回到[正常写回流程 · 27:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t1620)，试着只把 `grant` 提前到 Petal 确认之前：锁表仍可只有一个名字，读者却能读到 80。[完成的三列时序图](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s1812)把写 Petal、归还锁、再授锁挤在最底下一行，放大后沿箭头顺序读。

没有故障时，B 必须等到能读出 85；有故障时要先问：85 是普通文件字节，还是记录在日志里的元数据？下文另用目录项推一次崩溃，最后再回到这个分数。

## 2. 先把三种“完成”分开

| 事件 | 此时可以断言什么 | 不能据此断言什么 |
|---|---|---|
| 本地系统调用完成 | 操作在本机缓存与锁保护下完成 | 修改已全部持久化 |
| 日志已经持久化 | 该记录描述的元数据变化可以恢复 | 正式数据块全部安装、用户文件内容全部落盘 |
| 脏块写回并完成交权 | 新持有者可从共享存储取得交接前状态 | 旧网络写绝不会迟到；这需要额外约束 |

这解释为什么系统可以在正常运行时提供强一致的访问，却仍允许崩溃时丢失未同步的最近操作。“线性一致的文件访问”不是自动承诺每次普通 `write` 返回都具有复制 KV 实验中提交成功的同样持久语义。

**本地 busy→idle** 也不属于跨机器交权。它只是当前系统调用不用锁了，工作站仍然持锁并保留缓存。真正交权要经过 release／grant。

## 3. 四条不变量，比记消息名字更重要

### 3.1 权限不变量：缓存使用受当前锁约束

共享读者可以有多个，写者必须独占。只有写锁持有者可以使自己的缓存不同于 Petal 正式状态。丢失相应权限后，旧缓存不能继续作为有效数据使用。

这里的“持有”还包括租约有效性，并要求协议已正确处理授权交接；不能只看内存中一个旧的 `owner=true`。

### 3.2 交接不变量：先完成写回，再交出写权限

对同一块 b，从旧持有者的日志到新持有者的第一次读，次序不能颠倒：

1. 旧持有者先把对应日志持久化，再完成脏块写回。
2. 写回完成才发出 `release`，锁服务随后才能发出新的 `grant`。
3. 新持有者取得锁后才从共享存储读入 b。

这串先后关系把“谁持锁”和“最新数据在哪里”连接起来。若把 grant 提到写回之前，即使锁表从未同时列两个 owner，新持有者也会读到旧数据。

读锁释放不需要重写干净数据，只需要失效；写锁降为读锁要先写回，但可以保留干净缓存。具体规则见课程资料 §4。

### 3.3 操作不变量：不把半个系统调用的中间状态交给别人

一个元数据操作可能涉及目录、inode、位图。需要的锁在执行时共同保护这些变化，revoke 不能把一个正在操作的对象从中途抢走。

<form class="rag-reel" id="one-directory" tabindex="-1" aria-labelledby="one-directory-title">
<div class="rag-toolbar">
<strong id="one-directory-title">创建 f 和 g 没有同名，为什么还会互相覆盖？</strong>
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
<figure class="diagram" id="one-directory-full" title="全图 · 锁要覆盖被共同修改的块"><img src="assets/diagrams/one-directory.svg" width="456" height="406" alt="两个分支从空目录出发；错误方式只剩 g，串行方式留下 f、g。" /></figure>
<p><strong>锁要覆盖被共同修改的块</strong>上半图两次计算都用空目录，后写把前写擦掉。底行让第二人在得锁后重读，两个名字才同时存在。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="one-directory-1" title="1 / 3　各改各的名字"><img src="assets/diagrams/one-directory-1.svg" width="456" height="406" alt="目录为空，A 加 f、B 加 g。" /></figure>
<p><strong>各改各的名字</strong>先抽掉目录锁。两台机器都取到同一个空目录块，分别往里加一个名字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="one-directory-2" title="2 / 3　看整块覆盖"><img src="assets/diagrams/one-directory-2.svg" width="456" height="406" alt="先写 f 的块，再用 g 的块覆盖。" /></figure>
<p><strong>看整块覆盖</strong>A 把含 f 的块写回，B 随后把只含 g 的块写回。单次写再原子，最后也只有 g。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="one-directory-3" title="3 / 3　改变第二次计算的输入"><img src="assets/diagrams/one-directory-3.svg" width="456" height="406" alt="下方顺序从 f 到重新读 f，最后写 f 和 g。" /></figure>
<p><strong>改变第二次计算的输入</strong>让 A 持有目录锁到写回完成；B 取得锁后读取已含 f 的目录，再加 g。</p>
</div>
</div>
</form>

[busy 时收到 revoke · 33:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t1980)说明为什么不能做到一半就交锁。[目录与文件的多把锁 · 36:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t2160)又引出两个不同的问题。

多锁固定排序解决死锁；查找后再取得锁时重验对象解决过期定位。两者不是同一问题。没有锁顺序，系统可能永远不完成；没有重验，系统可能很快完成错误对象上的操作。

### 3.4 恢复不变量：同一块最多只有一份日志含未完成更新

证明很短：如果 WS1 的 b 更新尚未安装完成，它就不能释放保护 b 的写锁。WS2 不能取得冲突锁，就不能合法开始对 b 的下一次修改。因而不同机器的日志可以包含 b 的**历史**，但不能同时各有 b 的一个合法未完成交接。

这条性质是分散日志仍然容易恢复的根本原因。只把日志文件拆开而没有交接约束，恢复不会自动变简单。

用创建 `d/f` 做一次断电实验。只展开新 inode 和目录两个块，假定还需要的分配信息也按同一规则保护。目录初始版本 20，新 inode 所在块初始版本 7，两个计数完全独立。

<form class="rag-reel" id="repair-create" tabindex="-1" aria-labelledby="repair-create-title">
<div class="rag-toolbar">
<strong id="repair-create-title">日志已写好，只装完 inode 就断电，先补哪块？</strong>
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
<figure class="diagram" id="repair-create-full" title="全图 · 重放的是未完成的块更新"><img src="assets/diagrams/repair-create.svg" width="456" height="406" alt="日志目标 inode 8、目录 21，两个正式块最终都达到相应版本。" /></figure>
<p><strong>重放的是未完成的块更新</strong>共享日志记住两项。恢复者发现 inode 已为 8，只把目录从 20 推到 21，再完成交接。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="repair-create-1" title="1 / 4　先留在内存"><img src="assets/diagrams/repair-create-1.svg" width="456" height="406" alt="共享日志没有本次记录，正式块分别为 7 和 20。" /></figure>
<p><strong>先留在内存</strong>若此时断电，这条创建可能整个消失。磁盘尚未安装半条操作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="repair-create-2" title="2 / 4　保存可恢复的说明"><img src="assets/diagrams/repair-create-2.svg" width="456" height="406" alt="日志包含 inode 8 和目录 21，正式块仍为 7 和 20。" /></figure>
<p><strong>保存可恢复的说明</strong>假定包含两项的完整记录已在 Petal 持久化，再允许改正式结构。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="repair-create-3" title="3 / 4　在两次安装之间断电"><img src="assets/diagrams/repair-create-3.svg" width="456" height="406" alt="inode 到 8，目录仍是 20；写目录的箭头中断。" /></figure>
<p><strong>在两次安装之间断电</strong>目录还没指向新 inode。不能只删掉失联者的锁，否则其他人会看到未收尾状态。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="repair-create-4" title="4 / 4　恢复者收尾"><img src="assets/diagrams/repair-create-4.svg" width="456" height="406" alt="正式 inode 8 和目录 21 已一致，目录含 f。" /></figure>
<p><strong>恢复者收尾</strong>租约到期后，获授权的恢复者接管原锁，比较版本，跳过已安装项，只补目录。</p>
</div>
</div>
</form>

[为什么先写日志 · 39:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t2340)、[两步之间崩溃 · 42:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t2520)和[恢复以后才授锁 · 60:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t3600)合起来才解释了两件事：**能补**，还要保证**补之前没人读半成品**。这里的 7、8、20、21 都是演算值，不是课堂给出的磁盘布局。

## 4. 块版本是在保护历史顺序，不只是防重复

编者构造一个区别于课堂删除／创建的例子：目录块初始版本 20。

1. A 修改目录块，日志保存新版本 21；完成写回后交权。
2. B 取得锁，修改同一目录块，日志保存新版本 22，并写回。
3. A 随后崩溃；恢复者读 A 的旧日志。

若把 A 的修改简单重做，哪怕“同一写再执行一次”本身幂等，也会覆盖 B 的新结果。因此恢复规则是：

$$
\text{redo}(r,b)\quad\text{仅当}\quad v_r>v_b.
$$

| 磁盘块版本 | 日志版本 | 动作与理由 |
|---:|---:|---|
| 20 | 21 | 需要重做，旧操作尚未安装 |
| 21 | 21 | 跳过，已经完成 |
| 22 | 21 | 跳过，不能用旧历史覆盖后来修改 |

**这里是每个元数据块的版本，不是日志序号、租约编号、全局时间戳。** 日志序号用于找有效日志范围；租约标识用于授权；三种数字解决不同问题。

把操作倒过来想：A 早已交锁，日志却还没回收。[课堂分组题 · 64:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t3840)令 WS1 删 `d/f`、WS2 同名重建，最后让 WS3 只看 WS1 的日志。先猜恢复后 `f` 在不在，再看[10 与 11 的比较 · 74:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t4440)。

<form class="rag-reel" id="dont-undelete" tabindex="-1" aria-labelledby="dont-undelete-title">
<div class="rag-toolbar">
<strong id="dont-undelete-title">WS3 看不见 WS2 的日志，怎么知道不该再删？</strong>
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
<figure class="diagram" id="dont-undelete-full" title="全图 · 查块，不查所有人的日志"><img src="assets/diagrams/dont-undelete.svg" width="456" height="406" alt="共享目录含新 f，版本 11；旧日志的删除 10 被划掉。" /></figure>
<p><strong>查块，不查所有人的日志</strong>目录里是后来重建的 f。WS3 把 WS1 记录的 10 与正式块的 11 比较就足够了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dont-undelete-1" title="1 / 4　把删除安装完"><img src="assets/diagrams/dont-undelete-1.svg" width="456" height="406" alt="左边日志为删除 10，盘上无 f，版本 10。" /></figure>
<p><strong>把删除安装完</strong>WS1 修改目录块，记录并安装版本 10。交锁后，旧记录暂时还在。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dont-undelete-2" title="2 / 4　重用名字，不重用历史"><img src="assets/diagrams/dont-undelete-2.svg" width="456" height="406" alt="右边日志记录创建 11，盘上为 11。" /></figure>
<p><strong>重用名字，不重用历史</strong>WS2 得锁，读到 10，把同名文件的目录项写入版本 11。横箭头表示交接，不是复制日志。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dont-undelete-3" title="3 / 4　恢复旧机器"><img src="assets/diagrams/dont-undelete-3.svg" width="456" height="406" alt="旧删除与正式版本比较，10 小于 11。" /></figure>
<p><strong>恢复旧机器</strong>WS1 此后才故障。WS3 读它的日志，发现 10 小于 11，跳过删除。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dont-undelete-4" title="4 / 4　改一下停顿位置"><img src="assets/diagrams/dont-undelete-4.svg" width="456" height="406" alt="盘上为 11 时保留新 f；旁注说明等于 10 也跳过。" /></figure>
<p><strong>改一下停顿位置</strong>若 WS2 的 11 还在内存，正式块也至少是 10；重放 10 仍然多余。不能声称 WS2 的内存修改已经持久。</p>
</div>
</div>
</form>

### 4.1 为什么不需要再抢一遍普通文件锁

恢复者继承故障服务器尚未释放的锁，并独占它的日志。若某更新尚未安装，对应锁原本就不该交给别人；若锁已经交出，旧更新必已写回，版本检查会把它跳过。

所以准确说法是“恢复沿用故障持有者的锁与恢复授权”，不是“恢复不需要同步”。恢复 daemon 本身的独占日志锁也受租约约束。

### 4.2 一个隐藏前提：不能随便重新解释版本字段

元数据块若后来改成普通文件数据，版本字段可能变成用户字节，大小比较就没有语义。因此论文规定释放的元数据块只能再作元数据。数据布局属于正确性证明的一部分，不只是空间优化。

## 5. 用故障位置推导，而不是背恢复结论

| 故障位置 | 恢复依据 | 结果边界 |
|---|---|---|
| 修改只在内存 | Petal 还没有这笔新记录 | 修改可能丢失，原有正式结构不受半写破坏 |
| 只有一批完整记录的前缀已持久化 | 有效日志前缀 | 恢复完整记录，未写出的后缀可能丢失 |
| 日志已持久化，正式元数据只写一部分 | redo 信息与块版本 | 补齐未完成部分，不能立即把锁给新访问者 |
| 正式块全写好，旧日志尚未回收 | 块版本已相等或更大 | 跳过旧更新，防止倒放历史 |
| 恢复者中途故障 | 共享日志仍在，恢复锁租约及版本 | 后继恢复者继续，已完成部分可跳过 |

表格默认日志有效性判定和单扇区写假设成立。论文没有交代清楚的跨扇区记录细节，不能由这个抽象表格推导为已经验证的实现。

碰到“序号”时回看[原图里左上的 SN 与左下的 version #](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s4954)。若你比较的是两位写者各自的日志位置，就解释不了[为什么旧删除的 10 应该和盘上的 11 比](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s4592)。

还有一种“写了一半”容易读错。对照[f、g、h 三次创建 · 62:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t3720)和[一条记录内有多项修改 · 79:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t4740)：恢复 f、g 而不恢复 h，可能合法；只恢复 f 的目录项却缺失其 inode，不合法。前者在操作之间切开，后者在操作内部切开。

用户数据另算：元数据恢复成功，不意味着十块普通文件内容也以全有或全无方式完成。课堂的临时文件＋rename 例子说明命名切换，完整抗崩溃方案仍须考虑同步与文件系统承诺。

## 6. 租约推导中的最后一跳最容易漏

超时只说明没有收到消息，不证明持有者死了。租约让旧持有者在到期后停止使用权限，新侧等到过期并完成恢复才接手。

但考虑编者构造的故障序列：

1. A 检查租约有效，产生写请求 w。
2. w 在网络中滞留，A 的租约到期。
3. B 完成接管，写入新值。
4. w 才到 Petal，而 Petal 不检查旧租约。

此时旧写可以覆盖新值。锁服务在每个瞬间都可能只有一个合法 owner，仍不足以阻止已经离开旧 owner 的消息。

<form class="rag-reel" id="late-petal" tabindex="-1" aria-labelledby="late-petal-title">
<div class="rag-toolbar">
<strong id="late-petal-title">余量有 15 秒，发出时还剩 16 秒，够吗？</strong>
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
<figure class="diagram" id="late-petal-full" title="全图 · 旧请求不随租约消失"><img src="assets/diagrams/late-petal.svg" width="456" height="406" alt="14 秒发 85，30 秒过期，34 秒 B 写 86，36 秒迟到的 85 覆盖它。" /></figure>
<p><strong>旧请求不随租约消失</strong>借用 30 秒租约和 15 秒余量，另设一组示例时点。假定 A 不续租，旧写在途 22 秒，B 已经完成接管。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="late-petal-1" title="1 / 4　通过发送侧检查"><img src="assets/diagrams/late-petal-1.svg" width="456" height="406" alt="A 在第 14 秒检查租约。" /></figure>
<p><strong>通过发送侧检查</strong>把最后续租算作第 0 秒。到第 14 秒还剩 16 秒，比要求多 1 秒，A 发出 85。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="late-petal-2" title="2 / 4　到期后停止新动作"><img src="assets/diagrams/late-petal-2.svg" width="456" height="406" alt="红线标 30 秒到期。" /></figure>
<p><strong>到期后停止新动作</strong>A 与锁服务失联，不再续租。第 30 秒后它不能再发新写，先前发出的请求仍在路上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="late-petal-3" title="3 / 4　让接任者写新值"><img src="assets/diagrams/late-petal-3.svg" width="456" height="406" alt="B 在第 34 秒让 Petal 保存 86。" /></figure>
<p><strong>让接任者写新值</strong>假设有关恢复均已完成，B 已得锁，写入 86。这里只讨论一个正常数据块，不经过日志重做比较。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="late-petal-4" title="4 / 4　旧消息才到"><img src="assets/diagrams/late-petal-4.svg" width="456" height="406" alt="橙线绕过到期线，迟到旧写覆盖新值。" /></figure>
<p><strong>旧消息才到</strong>36 − 14 = 22 秒。Petal 若只按到达次序安装，结果是 85；危险来自接收端不查旧授权。</p>
</div>
</div>
</form>

[迟到写的最后追问 · 86:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t5160)区分了原型行为与论文提出的修补方向。

**有效的授权必须约束最终写入效果。** 论文提出让 Petal 检查请求到期时间或租约标识；原型只有 15 秒余量，承认无法绝对排除上述情况。见[课程资料 §6](#/c/mit-6.824-2021/lec/lec12?v=materials)与中文译稿最后一段。

不能用恢复版本号代替这个检查：版本比较描述的是恢复重放路径，普通 Petal 写没有自动因此变成条件更新。

## 7. 同样叫“交权”，谁约束谁？

| 已学主题 | 本讲可迁移的思考方式 | 不应混成同一种机制 |
|---|---|---|
| [P3 主备与 Raft](#/c/mit-6.824-2021/lec/lec04?v=notes) | 失联不等于死亡，接管必须排除旧权威 | Petal 的块复制不自动保证上层多块文件操作原子性 |
| [P4 ZooKeeper](#/c/mit-6.824-2021/lec/lec09?v=notes) | 锁／会话消失后仍要考虑旧客户端请求 | 临时节点删除或租约到期不自动撤回外部存储中的在途写 |
| [P5 分布式事务](#/c/mit-6.824-2021/lec/lec13?v=notes) | 写清持锁、日志和恢复责任 | Frangipani 把操作集中到持锁者，不是跨片 2PC 的另一名字 |
| [P5 Spanner](#/c/mit-6.824-2021/lec/lec14?v=notes) | 已持久化承诺必须能在故障后恢复 | 共享 Petal 日志与复制参与者／协调者是不同架构 |
| [分片迁移桥接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes) | 新服务权生效前，旧服务权与状态交接要有明确屏障 | 本讲 request／grant／revoke／release 不是实验 Freeze／Install／Delete 的替代 API |

本路线实验仍固定 **MIT 6.5840 Spring 2026，提交 `513cac0aef010750fc74688da8a395974a83cf7a`**。可以迁移不变量思维，不能把历史文件系统的 `fsync`、锁服务 clerk 或 Petal 接口塞进固定实验规格，也不因学了本讲就推导 Lab 5 A–C 必须实现跨分片事务。

## 8. 性能推理：看谁持有热点，而不只看多少机器

最好路径是工作站持续操作自己的文件，锁留在本地、数据命中缓存，多次写被合并。增加工作站增加处理能力，Petal 还可用多盘并行。

最坏路径之一是两个写者交替修改同一文件：每次短写都引发撤销、WAL 写回、正式数据写回、交权和重读。即使写者使用不同偏移，整文件锁仍会串行化它们。

<form class="rag-reel" id="lock-pingpong" tabindex="-1" aria-labelledby="lock-pingpong-title">
<div class="rag-toolbar">
<strong id="lock-pingpong-title">把四次写分给两台机器，省下了什么？</strong>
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
<figure class="diagram" id="lock-pingpong-full" title="全图 · 只统计写者之间的交接"><img src="assets/diagrams/lock-pingpong.svg" width="456" height="406" alt="四个 A 连续，下面 A、B 交替且有三支箭头。" /></figure>
<p><strong>只统计写者之间的交接</strong>假定同一文件每次都改脏，首次取得锁不算交接，忽略后台刷新与其他人。AAAA 没有冲突交接，ABAB 有三次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lock-pingpong-1" title="1 / 3　四次都在本地"><img src="assets/diagrams/lock-pingpong-1.svg" width="456" height="406" alt="A 连写四次，没有换人。" /></figure>
<p><strong>四次都在本地</strong>每次用完只设 idle。下一次沿用有效写锁和脏缓存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lock-pingpong-2" title="2 / 3　让写者交替"><img src="assets/diagrams/lock-pingpong-2.svg" width="456" height="406" alt="下行出现三处换人。" /></figure>
<p><strong>让写者交替</strong>A 到 B、B 到 A、A 再到 B，每次都要把脏状态送出去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lock-pingpong-3" title="3 / 3　把偏移分开试试"><img src="assets/diagrams/lock-pingpong-3.svg" width="456" height="406" alt="三支橙箭头各代表一次交接等待。" /></figure>
<p><strong>把偏移分开试试</strong>即使双方各写文件一半，只要锁仍按文件授予，这三处交接仍在。</p>
</div>
</div>
</form>

[两台机器反复共享写 · 30:00](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t1800)把工作负载假设说得最直接。

读前取也可能适得其反：数据刚预取到缓存，读锁就被撤销，未消费的内容必须丢弃。论文 Figures 8–9 的细节见课程资料 §8.5。优化要先问“这些预取内容能否在失效前用上”。

讲义还有磁盘布局、备份、锁服务器重配置和更详细性能讨论，课堂只轻触或没有展开；分别见课程资料 §2、§5、§7–8。它们属于课外精读，不补进课堂时间轴。

## 9. 自测

### 题 1：A 把锁设为 idle 后，B 能直接从 Petal 读取吗？

<details><summary>答案</summary>

不能。idle 只是 A 当前不执行本地操作，A 仍可能持有脏缓存和分布式锁。B 必须取得相应权限，促使 A 按顺序完成写回与交权。

</details>

### 题 2：锁服务器从没同时授予两个写者，为何仍可能读旧值？

<details><summary>答案</summary>

若 A 释放写锁时没有先写回，B 虽独占，却从 Petal 读到旧状态。互斥描述权限数量，缓存一致性还需要交接顺序与数据搬运规则。

</details>

### 题 3：重做日志操作本身幂等，为什么还要块版本？

<details><summary>答案</summary>

幂等只保证同一操作重复不继续累加，不保证重复旧操作不会覆盖别人的新操作。版本比较防止历史倒退，课堂删除后重建就是反例。

</details>

### 题 4：日志已落盘，可不可以先释放锁，再慢慢安装元数据？

<details><summary>答案</summary>

不可以。新持有者会从正式位置读到旧数据；还会破坏同一块至多一个日志含未完成更新的性质。共享日志可恢复不等于新读者会自动解释旧持有者的日志。

</details>

### 题 5：恢复者在写完一半元数据后又故障，会把已完成部分再覆盖一遍吗？

<details><summary>答案</summary>

新的合法恢复者比较块版本：相等或更新的跳过，尚未达到日志版本的补齐。还需要恢复日志锁和租约保证没有两个恢复者任意并发。

</details>

### 题 6：能否用“租约 30 秒＋15 秒余量”证明任意延迟下没有旧写？

<details><summary>答案</summary>

不能。请求可能延迟超过余量。只有限定延迟假设，或者存储端拒绝已失效授权的请求，才能建立相应保证；论文原型明确保留此风险。

</details>

### 题 7：把每个文件锁拆成每块锁，性能一定提高吗？

<details><summary>答案</summary>

不一定。不同区域并发访问可能受益，但一般整文件操作要获取更多锁，增加通信与内存开销；同一块热点仍然无法并行。锁粒度必须结合工作负载选择。

</details>

### 题 8：Figure 5 随机器数增加仍大致平坦，是否代表吞吐没有增加？

<details><summary>答案</summary>

不是。纵轴是每台完成独立基准的时间。更多机器同时以近似相同时间完成各自任务，意味着总工作量随并行度增加。不要把延迟图当成总吞吐图。

</details>

### 换个故障点：目录已经恢复，`cat f` 一定得到 85 吗？

<details><summary>把“能找到文件”和“能找到新字节”分开</summary>

不能。假设 f 原来存在，85 只改了原文件内容，正式数据块仍是 80；即使相关元数据记录已经持久，A 此刻断电，恢复者也没有日志里的 85 可以重放。没有其他写且这一块从未写回时，读出 80 并不与无故障交接时必须读到 85 矛盾。换成一次已按接口成功同步的写，前提才不同。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–16:00 | [文件系统搬到工作站以后](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t0000) |
| 16:00–39:00 | [锁和缓存能不能一起留在本地？](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t0960) |
| 39:00–57:00 | [用日志恢复操作，而不是只恢复几块数据](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t2340) |
| 57:00–64:00 | [租约何时到期，锁何时才能再发？](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t3420) |
| 64:00–79:00 | [重放一条旧删除，会抹去后来创建的文件吗？](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t3840) |
| 79:00–87:58 | [追问：日志原子性与迟到的写](#/c/mit-6.824-2021/lec/lec12?v=draft&section=t4740) |

## 引用与来源

- MIT 6.824 Spring 2021 L12：[讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-frangipani.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/frangipani-faq.txt)。课程自有文字 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。完整课堂见中文译稿；33 段覆盖可辨认讲授与课后问答，分组字幕稀疏处显式留缺口。
- Thekkath、Mann、Lee，[*Frangipani: A Scalable Distributed File System*](http://nil.csail.mit.edu/6.824/2021/papers/thekkath-frangipani.pdf)，SOSP 1997，重点 §4–6；全部 14 页和图表已读，页码及实际范围见课程资料底部。本文版本 20／21／22 算例、故障表和自测为编者推导，不声称来自课堂。
- 视频、论文与课程网站许可分别核验，未把课程网站许可套给论文。快照、SHA-256、时间间隙及版本疑点记录于 `sources/p6-lec12/manifest-fragment.json`、`review.txt`。
